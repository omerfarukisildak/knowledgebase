// pages/bulten.js — Haftalık Mevzuat Bülteni (FR-15, Aşama 7)
// V29: bülten GÜNLÜK değil HAFTALIK — her Pazartesi bir sayı yayımlanır
//      (config.js UYGULAMA.bultenPeriyodu / bultenGonderimGunuAdi).
//      Kayıtlar gün yerine HAFTALIK SAYI olarak gruplanır.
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
  $, html, kacir, kisalt, tarih, guvenli,
  bosDurum, yukleniyor, uyariKutu, param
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

  return `<a class="ds-bulten-kart" href="bulten-detay.html?id=${kacir(b.id)}"
    aria-label="${kacir(kisalt(b.ozet, 90))} — kaydı aç">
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
        <span class="ds-oneri-link">Kaydı aç ${ikon('arrow')}</span>
      </div>
    </div>
  </a>`;
}

// Bir haftalık sayının başlığı. Tarih zaten Pazartesi olduğu için gün adı
// doğrudan yazılabilir; en yeni sayı "Bu haftanın sayısı" olarak işaretlenir.
function sayiGrubu(pazartesi, kayitlar, enYeniMi) {
  return `<section class="ds-bulten-gun">
    <div class="ds-bulten-gun-baslik">
      ${ikon('calendar')}<span>${kacir(UYGULAMA.bultenGonderimGunuAdi)}, ${kacir(tarih(pazartesi))}</span>
      ${enYeniMi ? `<span class="ds-rozet yesil">Bu haftanın sayısı</span>` : ''}
      <span class="ds-rozet notr">${kayitlar.length} kayıt</span>
    </div>
    <div class="ds-bulten-grid">${kayitlar.map(kart).join('')}</div>
  </section>`;
}

// V30: kayıt detayı artık modalda değil, kendi sayfasında açılıyor —
// bulten-detay.html?id=… (bkz. js/pages/bulten-detay.js). Kart doğrudan link.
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
      'Hafta filtresini "Tüm haftalar" yapmayı dene.'));
    return;
  }
  // Haftalık sayı bazlı grupla, en yeni sayı üstte (07 §3)
  const haftalar = [...new Set(liste.map(b => b.tarih))].sort().reverse();
  const enYeni = [...new Set(tumKayitlar.map(b => b.tarih))].sort().reverse()[0];
  html('#liste', haftalar.map(h =>
    sayiGrubu(h, liste.filter(b => b.tarih === h), h === enYeni)).join(''));
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Bülten' });
  if (erisimYok) return;
  pwaKur();

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi">
      <h1>Haftalık Mevzuat Bülteni</h1>
      <p>Her ${kacir(UYGULAMA.bultenGonderimGunuAdi)} ${kacir(UYGULAMA.bultenTaramaSaati)}'da
         yayımlanır: bir hafta boyunca taranan kaynaklarda tespit edilen yeni ve değişen
         içerik tek sayıda toplanır. Soru sormadan da güncel kalmak için.</p>
    </div>
    ${uyariKutu(`Prototipte bülten kayıtları sabittir — her ${UYGULAMA.bultenGonderimGunuAdi} çalışan gerçek zamanlanmış tarama servisi Faz 2'de devreye girer (11 §2). Bülten içeriği haber niteliğindedir, onay kademesinden geçmez (PRD §4.7).`)}
    <div class="ds-filtreler">
      <input class="ds-girdi" id="f-arama" type="search" placeholder="Bültende ara…">
      <select class="ds-girdi" id="f-tarih"><option value="">Tüm haftalar</option></select>
      <span class="ds-filtre-ozet" id="f-ozet"></span>
    </div>
    <div id="liste">${yukleniyor(2)}</div>`);
  koseDasiEkle();

  await guvenli(async () => {
    tumKayitlar = await getBulten();
    const haftalar = [...new Set(tumKayitlar.map(b => b.tarih))].sort().reverse();
    const sel = $('#f-tarih');
    for (const h of haftalar) {
      sel.insertAdjacentHTML('beforeend',
        `<option value="${kacir(h)}">${kacir(UYGULAMA.bultenGonderimGunuAdi)}, ${kacir(tarih(h))}</option>`);
    }
  }, { hedef: '#liste', mesaj: 'Bülten yüklenemedi.' });

  const ilkHafta = param('hafta');
  if (ilkHafta && [...$('#f-tarih').options].some(o => o.value === ilkHafta)) {
    filtre.tarih = ilkHafta;
    $('#f-tarih').value = ilkHafta;
  }

  uygula();

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-tarih').addEventListener('change', e => { filtre.tarih = e.target.value; uygula(); });

})();
