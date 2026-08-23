// pages/bilgi-bankasi.js — Bilgi Bankası (FR-21)
// Onaylı/yayındaki tüm KB kayıtlarının merkezi, aranabilir listesi.
// Operasyon Uzmanı salt görüntüler; Bilgi Uzmanı ve Admin düzenleyebilir.
// 05 §6: yayındaki kayıt güncellendiğinde önceki sürüm saklanır (sürüm geçmişi).
// Aşama 3 eki. Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, saltOkurMu, mevcutKullanici } from '../app-shell.js';
import {
  getKBKayitlari, getKBKaydi, getEtiketler, postGeribildirim, postFlag,
  guncelleKBKaydi, getGeribildirimOzeti
} from '../api-client.js';
import { DURUM_ETIKETLERI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, kisalt, rozet, verifiedRozet, gizlilikRozet, maskeliNot,
  etiketler as etiketlerHTML, tarih, tarihSaat, toast, guvenli, butonlaCalis,
  modal, bosDurum, yukleniyor, artimliListe, param, metinSor, bilgiKutu, uyariKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumKayitlar = [];
let etiketHavuzu = [];
let saltOkur = false;
const filtre = { arama: '', durum: 'yayinda', tag_id: '' };

// Bilgi Bankası'na yalnızca uzman onayından geçmiş kayıt girer. Onay bekleyen /
// reddedilen kayıtlar Doğrulama Kuyruğu'nun işi; burada yalnızca Bilgi Uzmanı görebilir.
function onayGorebilir() {
  return mevcutKullanici()?.rol === 'bilgi_uzmani';
}

function filtreHTML() {
  return `<div class="ds-filtreler">
    <input class="ds-girdi" id="f-arama" type="search" placeholder="Başlık veya içerikte ara…">
    <select class="ds-girdi" id="f-durum">
      <option value="yayinda">Yayında</option>
      ${onayGorebilir() ? `<option value="onay_bekliyor">Onay bekliyor</option>
      <option value="reddedildi">Reddedildi</option>
      <option value="">Tüm durumlar</option>` : ''}
    </select>
    <select class="ds-girdi" id="f-etiket"><option value="">Tüm etiketler</option></select>
    <span class="ds-filtre-ozet" id="f-ozet"></span>
  </div>`;
}

function satir(k) {
  return `<article class="ds-satir" data-id="${kacir(k.id)}" style="cursor:pointer">
    <div class="ds-satir-ust">
      <div class="ds-satir-baslik">${kacir(k.baslik)}</div>
      ${rozet(k.durum)}
    </div>
    <div class="ds-satir-govde">${kacir(kisalt(k.icerik, 210))}</div>
    ${maskeliNot(k.maskeli)}
    <div class="ds-satir-meta">
      ${verifiedRozet(k.verified)}
      ${k.onaylayan ? `<span>${ikon('user')} ${kacir(k.onaylayan.ad)} onayladı</span>` : ''}
      ${k.onay_tarihi ? `<span>${ikon('clock')} ${kacir(tarih(k.onay_tarihi))}</span>` : ''}
      ${k.sirket ? `<span>${ikon('building')} ${kacir(k.sirket.ad)}</span>` : ''}
      ${gizlilikRozet(k.gizlilik_sinifi)}
      ${k.flag_sayisi ? `<span style="color:var(--ds-kirmizi)">${ikon('flag')} ${k.flag_sayisi} açık rapor</span>` : ''}
    </div>
    ${(k.etiketler || []).length ? `<div style="margin-top:9px">${etiketlerHTML(k.etiketler)}</div>` : ''}
  </article>`;
}

function uygula() {
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  const durum = onayGorebilir() ? filtre.durum : 'yayinda';
  const liste = tumKayitlar.filter(k =>
    (!durum || k.durum === durum) &&
    (!filtre.tag_id || (k.tag_id || []).includes(filtre.tag_id)) &&
    (!q || `${k.baslik} ${k.icerik}`.toLocaleLowerCase('tr-TR').includes(q))
  );
  $('#f-ozet').textContent = `${liste.length} / ${tumKayitlar.length} kayıt`;
  artimliListe({
    hedef: '#liste', kayitlar: liste, adim: 15, satirFn: satir,
    bosFn: () => bosDurum('Bu filtrelerle kayıt bulunamadı',
      'Arama terimini değiştirmeyi veya durum filtresini gevşetmeyi dene.')
  });
}

async function detayAc(id) {
  const k = await guvenli(() => getKBKaydi(id), { mesaj: 'Kayıt yüklenemedi.' });
  if (!k) return;
  const gb = await getGeribildirimOzeti({ hedef_tip: 'kb_kaydi', hedef_id: id });
  const duzenleyebilir = !saltOkur && mevcutKullanici()?.rol === 'bilgi_uzmani' && k.durum === 'yayinda';

  const govde = `
    <div class="ds-satiraralik" style="margin-bottom:12px">
      ${rozet(k.durum)}${verifiedRozet(k.verified)}${gizlilikRozet(k.gizlilik_sinifi)}
    </div>
    <div style="white-space:pre-wrap;font-size:15px">${kacir(k.icerik)}</div>
    ${maskeliNot(k.maskeli)}
    ${(k.etiketler || []).length ? `<div style="margin-top:14px">${etiketlerHTML(k.etiketler)}</div>` : ''}

    <div class="ds-satir-meta" style="margin-top:14px">
      ${k.onaylayan ? `<span>${ikon('user')} ${kacir(k.onaylayan.ad)} onayladı</span>` : ''}
      ${k.onay_tarihi ? `<span>${ikon('clock')} ${kacir(tarih(k.onay_tarihi))}</span>` : ''}
      ${k.sirket ? `<span>${ikon('building')} <a href="sirket.html?id=${kacir(k.sirket.id)}">${kacir(k.sirket.ad)}</a></span>` : ''}
    </div>

    ${k.kaynak_mevzuat ? `<div class="ds-kaynaklar">
      <div class="ds-kucuk ds-soluk">Kaynak mevzuat içeriği:</div>
      <div class="ds-kaynak-satir">${ikon('link')}
        <a href="${kacir(k.kaynak_mevzuat.url)}" target="_blank" rel="noopener noreferrer">
          ${kacir(k.kaynak_mevzuat.baslik)}</a>${ikon('external')}</div>
      <div class="ds-kucuk ds-soluk">Erişim: ${kacir(tarih(k.kaynak_mevzuat.erisim_tarihi))} ·
        sürüm ${kacir(k.kaynak_mevzuat.versiyon)}</div>
    </div>` : ''}

    ${k.red_gerekcesi ? uyariKutu(`Red gerekçesi: ${k.red_gerekcesi}`) : ''}

    ${(k.surum_gecmisi || []).length ? `<details style="margin-top:14px">
      <summary class="ds-kucuk ds-soluk" style="cursor:pointer">
        Sürüm geçmişi (${k.surum_gecmisi.length} önceki sürüm)</summary>
      ${k.surum_gecmisi.map((s, i) => `<div class="ds-cevap-blok">
        <div class="ds-kucuk ds-soluk">Sürüm ${i + 1} · ${kacir(tarihSaat(s.tarih))}</div>
        <div style="white-space:pre-wrap">${kacir(s.icerik)}</div></div>`).join('')}
    </details>` : ''}

    <div class="ds-satir-aksiyon" style="border-top:1px solid var(--ds-border-soft);padding-top:14px;margin-top:16px">
      <button class="ds-btn kucuk ${gb.benim === 'onay' ? 'birincil' : ''}" data-gb="onay">
        ${ikon('thumbup')}Onay${gb.onay ? ` (${gb.onay})` : ''}</button>
      <button class="ds-btn kucuk ${gb.benim === 'red' ? 'olumsuz' : ''}" data-gb="red">
        ${ikon('thumbdown')}Red${gb.red ? ` (${gb.red})` : ''}</button>
      <button class="ds-btn sade kucuk" data-flag>${ikon('flag')}Raporla</button>
      ${duzenleyebilir ? `<button class="ds-btn kucuk" data-duzenle>${ikon('pencil')}Güncelle</button>` : ''}
    </div>
    ${saltOkur ? `<div class="ds-ipucu">${ikon('lock')} Bu kaydı salt görüntülüyorsun —
      düzenleme yetkisi Bilgi Uzmanı Havuzu ve Admin'dedir.</div>` : ''}`;

  const m = modal({ baslik: k.baslik, govde, genislik: '700px' });

  m.el.addEventListener('click', async e => {
    const g = e.target.closest('[data-gb]');
    if (g) return butonlaCalis(g, async () => {
      const r = await guvenli(() => postGeribildirim({
        hedef_tip: 'kb_kaydi', hedef_id: id, deger: g.dataset.gb
      }), { mesaj: 'Geribildirim kaydedilemedi.' });
      if (r) { toast('Geribildirim kaydedildi.', 'olumlu'); m.kapat(); detayAc(id); }
    });

    if (e.target.closest('[data-flag]')) {
      const gerekce = await metinSor({
        baslik: 'Bu KB kaydını raporla',
        aciklama: 'Rapor Bilgi Uzmanı havuzuna gider. Kişisel veri/maskeleme gerekçeli raporlar öncelikli işaretlenir ve kayıt otomatik cevaplarda kaynak olarak kullanılmaz (05 §5).',
        yerTutucu: 'Örn: Tutar 2026 için güncellenmiş olabilir, hangi döneme ait belirtilmemiş.'
      });
      if (!gerekce) return;
      const r = await guvenli(() => postFlag({ hedef_tip: 'kb_kaydi', hedef_id: id, gerekce }),
        { mesaj: 'Rapor oluşturulamadı.' });
      if (r) { toast('Rapor iletildi.', 'olumlu'); sayaclariYenile(); m.kapat(); yenile(); }
      return;
    }

    if (e.target.closest('[data-duzenle]')) {
      m.kapat();
      duzenleAc(k);
    }
  });
}

function duzenleAc(k) {
  const m = modal({
    baslik: 'KB kaydını güncelle',
    govde: `${bilgiKutu('Güncelleme sonrası önceki sürüm saklanır; kim ne zaman değiştirdi izlenebilir (05 §6).')}
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="d-baslik">Başlık</label>
        <input class="ds-girdi" id="d-baslik" value="${kacir(k.baslik)}">
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="d-icerik">İçerik</label>
        <textarea class="ds-girdi" id="d-icerik" rows="9">${kacir(k.icerik)}</textarea>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn birincil" data-kaydet>${ikon('check')}Kaydet</button>`,
    genislik: '660px'
  });
  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kaydet]');
    if (!btn) return;
    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => guncelleKBKaydi(k.id, {
        baslik: $('#d-baslik', m.el).value, icerik: $('#d-icerik', m.el).value
      }), { mesaj: 'Güncellenemedi.' });
      if (r) { m.kapat(); toast('Kayıt güncellendi, önceki sürüm saklandı.', 'olumlu'); yenile(); }
    });
  });
}

async function yenile() {
  const kayitlar = await guvenli(() => getKBKayitlari(),
    { hedef: '#liste', mesaj: 'Bilgi Bankası yüklenemedi.' });
  if (kayitlar) { tumKayitlar = kayitlar; uygula(); }
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Bilgi Bankası' });
  if (erisimYok) return;
  pwaKur();
  saltOkur = saltOkurMu('bilgi-bankasi.html');

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi ds-basliksatir">
      <div>
        <h1>Bilgi Bankası</h1>
        <p>Onaydan geçmiş, doğrulanmış kalıcı kayıtlar. Otomatik cevaplar bu havuzdan üretilir.</p>
      </div>
      ${saltOkur ? `<span class="ds-rozet cizgili">${ikon('lock')}Salt görüntüleme</span>` : ''}
    </div>
    ${filtreHTML()}
    <div id="liste">${yukleniyor(3)}</div>`);
  koseDasiEkle();

  await guvenli(async () => {
    etiketHavuzu = await getEtiketler();
    const eSel = $('#f-etiket');
    for (const t of etiketHavuzu) eSel.insertAdjacentHTML('beforeend',
      `<option value="${kacir(t.id)}">${kacir(t.ad)}</option>`);
  }, { mesaj: 'Etiketler yüklenemedi.' });

  await yenile();

  const ilkArama = param('arama');
  if (ilkArama) {
    filtre.arama = ilkArama;
    $('#f-arama').value = ilkArama;
    uygula();
  }

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-durum').addEventListener('change', e => { filtre.durum = e.target.value; uygula(); });
  $('#f-etiket').addEventListener('change', e => { filtre.tag_id = e.target.value; uygula(); });

  $('#liste').addEventListener('click', e => {
    const kart = e.target.closest('[data-id]');
    if (kart) detayAc(kart.dataset.id);
  });

  const hedef = param('kayit');
  if (hedef) detayAc(hedef);
})();
