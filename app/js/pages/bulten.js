// pages/bulten.js — Günlük Mevzuat Bülteni (FR-15, Aşama 7)
// PRD §4.7: Bülten onay kademesinden geçmez, doğrudan gösterilir (haber niteliğinde).
// 07 §3 (güncel): "Gazete/akış formatında, en yeni üstte, HER KAYIT BİR BLOG YAZISI
//                  GİBİ KAPAK GÖRSELİYLE gösterilir (kapak_gorseli_url/gorsel_url),
//                  kaynağa tıklanabilir referans."
// 03 §2 (güncel): Bulten.kapak_gorseli_url, MevzuatIcerik.gorsel_url
// 11 §2: MOCK — sabit kayıtlar, gerçek zamanlanmış tarama yok.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getBulten } from '../api-client.js';
import { UYGULAMA } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, kisalt, rozet, tarih, gecenSure, guvenli, modal,
  bosDurum, yukleniyor, uyariKutu, bilgiKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumKayitlar = [];
const filtre = { arama: '', tarih: '' };

const TUR_RENK = { resmi: 'yesil', kurum_duyurusu: 'mavi', ictihat: 'amber', ozel_kaynak: 'notr' };

function kart(b) {
  const kaynakAdlari = [...new Set((b.icerikler || [])
    .map(i => i.kaynak?.ad).filter(Boolean))];
  const enOnemli = (b.icerikler || [])
    .slice().sort((a, x) => (a.kaynak?.oncelik || 9) - (x.kaynak?.oncelik || 9))[0];
  const kapak = b.kapak_gorseli_url || enOnemli?.gorsel_url;

  return `<article class="ds-bulten-kart" data-id="${kacir(b.id)}" style="cursor:pointer">
    ${kapak ? `<div class="ds-bulten-kapak">
        <img src="${kacir(kapak)}" alt="" loading="lazy">
        ${enOnemli?.kaynak ? `<span class="ds-bulten-kapak-rozet ds-rozet ${TUR_RENK[enOnemli.kaynak.tur] || 'notr'}">
          ${kacir(enOnemli.kaynak.ad)}</span>` : ''}
      </div>`
      : `<div class="ds-bulten-kapak" style="display:grid;place-items:center;color:var(--ds-text-mute)">
          ${ikon('mail')}</div>`}
    <div class="ds-bulten-govde">
      <div class="ds-satiraralik ds-kucuk ds-soluk">
        ${ikon('clock')}<span>${kacir(tarih(b.tarih))}</span>
        ${b.gonderim_saati ? `<span class="ds-ayrac">·</span><span>${kacir(b.gonderim_saati)}</span>` : ''}
      </div>
      <div class="ds-bulten-ozet">${kacir(b.ozet)}</div>
      ${kaynakAdlari.length ? `<div class="ds-bulten-kaynaklar">
        ${(b.icerikler || []).slice(0, 2).map(i => `
          <div class="ds-bulten-kaynak">${ikon('link')}
            <span>${kacir(kisalt(i.baslik, 78))}</span></div>`).join('')}
      </div>` : ''}
      <div class="ds-satiraralik" style="margin-top:auto;padding-top:6px">
        <span class="ds-oneri-link">Detayı aç ${ikon('arrow')}</span>
      </div>
    </div>
  </article>`;
}

function gunGrubu(gun, kayitlar) {
  return `<section class="ds-bulten-gun">
    <div class="ds-bulten-gun-baslik">
      ${ikon('calendar')}<span>${kacir(tarih(gun))}</span>
      <span class="ds-rozet notr">${kayitlar.length} kayıt</span>
    </div>
    <div class="ds-bulten-grid">${kayitlar.map(kart).join('')}</div>
  </section>`;
}

function detayAc(b) {
  const kapak = b.kapak_gorseli_url;
  modal({
    baslik: `Bülten · ${tarih(b.tarih)}`,
    govde: `
      ${kapak ? `<img src="${kacir(kapak)}" alt=""
        style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px;margin-bottom:14px">` : ''}
      <p style="font-size:16px">${kacir(b.ozet)}</p>
      ${bilgiKutu('Bülten içeriği haber niteliğindedir ve onay kademesinden geçmeden gösterilir (PRD §4.7). Kalıcı referans için Bilgi Bankası kayıtlarına bakılmalıdır.')}
      <h4 style="margin:18px 0 8px">İlgili mevzuat içerikleri</h4>
      ${(b.icerikler || []).length
        ? b.icerikler.map(i => `
          <div class="ds-cevap-blok">
            <div class="ds-satiraralik" style="margin-bottom:6px">
              ${i.kaynak ? `<span class="ds-rozet ${TUR_RENK[i.kaynak.tur] || 'notr'}">
                <span class="ds-kaynak-oncelik p${i.kaynak.oncelik}" style="width:16px;height:16px;font-size:10px">${i.kaynak.oncelik}</span>
                ${kacir(i.kaynak.ad)}</span>` : ''}
              ${rozet(i.durum)}
            </div>
            <strong>${kacir(i.baslik)}</strong>
            <p style="margin:6px 0">${kacir(i.icerik)}</p>
            <div class="ds-satir-meta">
              <span>${ikon('clock')} Erişim: ${kacir(tarih(i.erisim_tarihi))}</span>
              <span>sürüm ${kacir(i.versiyon)}</span>
            </div>
            <div class="ds-satir-aksiyon">
              <a class="ds-btn kucuk" href="${kacir(i.url)}" target="_blank" rel="noopener noreferrer">
                ${ikon('external')}Kaynağa git</a>
            </div>
          </div>`).join('')
        : '<p class="ds-soluk">Bu bültene bağlı mevzuat içeriği kaydı yok.</p>'}`,
    genislik: '700px'
  });
}

function uygula() {
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  const liste = tumKayitlar.filter(b =>
    (!filtre.tarih || b.tarih === filtre.tarih) &&
    (!q || `${b.ozet} ${(b.icerikler || []).map(i => i.baslik).join(' ')}`
      .toLocaleLowerCase('tr-TR').includes(q))
  );
  $('#f-ozet').textContent = `${liste.length} / ${tumKayitlar.length} kayıt`;

  if (!liste.length) {
    html('#liste', bosDurum('Bu filtrelerle bülten kaydı bulunamadı',
      'Tarih filtresini "Tüm günler" yapmayı dene.'));
    return;
  }
  // Gün bazlı grupla, en yeni gün üstte (07 §3)
  const gunler = [...new Set(liste.map(b => b.tarih))].sort().reverse();
  html('#liste', gunler.map(g => gunGrubu(g, liste.filter(b => b.tarih === g))).join(''));
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Bülten' });
  if (erisimYok) return;
  pwaKur();

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi">
      <h1>Günlük Mevzuat Bülteni</h1>
      <p>Her gün ${kacir(UYGULAMA.bultenTaramaSaati)}'da taranan kaynaklarda tespit edilen
         yeni ve değişen içerik. Soru sormadan da güncel kalmak için.</p>
    </div>
    ${uyariKutu('Prototipte bülten kayıtları sabittir — gerçek zamanlanmış tarama servisi Faz 2\'de devreye girer (11 §2). Bülten içeriği haber niteliğindedir, onay kademesinden geçmez (PRD §4.7).')}
    <div class="ds-filtreler">
      <input class="ds-girdi" id="f-arama" type="search" placeholder="Bültende ara…">
      <select class="ds-girdi" id="f-tarih"><option value="">Tüm günler</option></select>
      <span class="ds-filtre-ozet" id="f-ozet"></span>
    </div>
    <div id="liste">${yukleniyor(2)}</div>`);
  koseDasiEkle();

  await guvenli(async () => {
    tumKayitlar = await getBulten();
    const gunler = [...new Set(tumKayitlar.map(b => b.tarih))].sort().reverse();
    const sel = $('#f-tarih');
    for (const g of gunler) {
      sel.insertAdjacentHTML('beforeend', `<option value="${kacir(g)}">${kacir(tarih(g))}</option>`);
    }
  }, { hedef: '#liste', mesaj: 'Bülten yüklenemedi.' });

  uygula();

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-tarih').addEventListener('change', e => { filtre.tarih = e.target.value; uygula(); });

  $('#liste').addEventListener('click', e => {
    const kart = e.target.closest('[data-id]');
    if (!kart) return;
    if (e.target.closest('a')) return; // kaynak linkine tıklandıysa modal açma
    const b = tumKayitlar.find(x => x.id === kart.dataset.id);
    if (b) detayAc(b);
  });
})();
