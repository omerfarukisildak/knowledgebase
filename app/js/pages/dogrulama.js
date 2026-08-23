// pages/dogrulama.js — Doğrulama Kuyruğu / KB onay kademesi (Aşama 3)
// PRD §4.8: KB Kaydı: Öneri → Onay bekliyor → { Yayında (verified) | Reddedildi }
// Kuyruğa düşen içerik: mevzuat taraması (scraper) veya uzman girdisi.
//        AI cevaplarından KB önerisi üretilmez — bkz. api-client.js postKBOnerisi.
// 05 §3: Onay kriterleri kontrol listesi olarak gösterilir.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, saltOkurMu } from '../app-shell.js';
import { getOnayKuyrugu, onaylaKBKaydi, reddetKBKaydi } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, rozet, gizlilikRozet, maskeliNot, tarih, tarihSaat,
  etiketler as etiketlerHTML, toast, guvenli, butonlaCalis, modal, bosDurum,
  yukleniyor, uyariKutu, bilgiKutu, metinSor
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let saltOkur = false;

// Kuyruğa yalnızca mevzuat taraması ve uzman içeriği düşer.
// AI / Derin Araştırma cevapları KB önerisine dönüşmez (api-client.js postKBOnerisi).
const KAYNAK_ETIKET = {
  mevzuat_taramasi: { ad: 'Mevzuat taramasından', renk: 'mor', ikon: 'search' },
  uzman_girdisi:    { ad: 'Uzman girdisi', renk: 'yesil', ikon: 'user' }
};

const ONAY_KRITERLERI = [
  'İçerik doğru ve güncel mi?',
  'Doğru şirketle / etiketle ilişkilendirilmiş mi?',
  'Kişisel veri varsa doğru maskelenmiş mi?',
  'Kaynak (varsa) güvenilir ve doğru referanslanmış mı?'
];

function satir(k) {
  const kt = KAYNAK_ETIKET[k.kaynak_turu] || KAYNAK_ETIKET.uzman_girdisi;
  return `<article class="ds-satir" data-id="${kacir(k.id)}">
    <div class="ds-satir-ust">
      <div class="ds-satir-baslik">${kacir(k.baslik)}</div>
      <span class="ds-rozet ${kt.renk}">${ikon(kt.ikon)}${kacir(kt.ad)}</span>
    </div>
    <div class="ds-satir-govde" style="white-space:pre-wrap">${kacir(k.icerik)}</div>
    ${maskeliNot(k.maskeli)}
    <div class="ds-satir-meta">
      ${k.sirket ? `<span>${ikon('building')} ${kacir(k.sirket.ad)}</span>` : '<span class="ds-soluk">Genel içerik</span>'}
      ${k.kaynak_mevzuat ? `<span>${ikon('link')}
        <a href="${kacir(k.kaynak_mevzuat.url)}" target="_blank" rel="noopener noreferrer">${kacir(k.kaynak_mevzuat.baslik)}</a></span>` : ''}
      ${k.kaynak_soru ? `<span>${ikon('question')} ${kacir(k.kaynak_soru.metin.slice(0, 60))}…</span>` : ''}
      ${gizlilikRozet(k.gizlilik_sinifi)}
      ${k.olusturma_tarihi ? `<span>${ikon('clock')} ${kacir(tarihSaat(k.olusturma_tarihi))}</span>` : ''}
    </div>
    ${(k.etiketler || []).length ? `<div style="margin-top:9px">${etiketlerHTML(k.etiketler)}</div>` : ''}
    <div class="ds-satir-aksiyon">
      ${saltOkur
        ? `<span class="ds-rozet cizgili">${ikon('lock')}Salt görüntüleme — onay yetkisi Bilgi Uzmanı Havuzu'ndadır</span>`
        : `<button class="ds-btn olumlu kucuk" data-onayla="${kacir(k.id)}">${ikon('check')}Onayla ve yayına al</button>
           <button class="ds-btn olumsuz kucuk" data-reddet="${kacir(k.id)}">${ikon('x')}Reddet</button>
           <button class="ds-btn kucuk" data-kriter="${kacir(k.id)}">${ikon('verify')}Onay kriterleri</button>`}
    </div>
  </article>`;
}

function kriterlerAc(id, onaylaFn) {
  const m = modal({
    baslik: 'Onay kriterleri',
    govde: `${bilgiKutu('05-İçerik Yönetişim Politikası §3 — bir Bilgi Uzmanı içerik onaylarken bunları kontrol eder.')}
      <div class="ds-yigin" style="gap:9px">
        ${ONAY_KRITERLERI.map((k, i) => `
          <label class="ds-onay-satir"><input type="checkbox" data-kriter-kutu="${i}">
            <span>${kacir(k)}</span></label>`).join('')}
      </div>
      <div class="ds-ipucu" style="margin-top:12px">Bu kontrol listesi prototipte
        bağlayıcı değildir — onay butonunu engellemez, hatırlatma amaçlıdır.</div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Kapat</button>
      <button class="ds-btn olumlu" data-onayla-modal>${ikon('check')}Kriterler tamam, onayla</button>`
  });
  m.el.addEventListener('click', e => {
    if (e.target.closest('[data-onayla-modal]')) { m.kapat(); onaylaFn(id); }
  });
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Doğrulama Kuyruğu' });
  if (erisimYok) return;
  pwaKur();
  saltOkur = saltOkurMu('dogrulama.html');

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi">
      <h1>Doğrulama Kuyruğu</h1>
      <p>Bilgi Bankası'na girmeyi bekleyen kayıtlar. Kuyruğa yalnızca <strong>mevzuat
         taramasından</strong> gelen ve <strong>uzman girdisi</strong> olan içerik düşer —
         AI cevapları KB kaydına dönüşmez.</p>
    </div>
    ${saltOkur ? uyariKutu('Bu ekranı salt görüntülüyorsun. KB onay/red yetkisi Bilgi Uzmanı Havuzu\'ndadır (RACI).') : ''}
    <div id="liste">${yukleniyor(2)}</div>`);
  koseDasiEkle();

  const yenile = async () => {
    const kayitlar = await guvenli(() => getOnayKuyrugu(),
      { hedef: '#liste', mesaj: 'Onay kuyruğu yüklenemedi.' });
    if (!kayitlar) return;
    html('#liste', kayitlar.length
      ? `<p class="ds-kucuk ds-soluk" style="margin-bottom:12px">${kayitlar.length} kayıt onay bekliyor.</p>
         <div class="ds-liste">${kayitlar.map(satir).join('')}</div>`
      : bosDurum('Onay kuyruğu boş', 'Bekleyen KB kaydı önerisi yok.',
          `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
            <a class="ds-btn" href="bilgi-bankasi.html">${ikon('book')}Bilgi Bankası'na git</a></div>`));
  };

  const onayEt = async (id, btn = null) => {
    const is = async () => {
      const r = await guvenli(() => onaylaKBKaydi(id), { mesaj: 'Onaylanamadı.' });
      if (!r) return;
      toast('Kayıt yayına alındı ve doğrulanmış olarak işaretlendi.', 'olumlu');
      sayaclariYenile();
      await yenile();
    };
    return btn ? butonlaCalis(btn, is) : is();
  };

  await yenile();

  $('#liste').addEventListener('click', async e => {
    const o = e.target.closest('[data-onayla]');
    if (o) return onayEt(o.dataset.onayla, o);

    const r = e.target.closest('[data-reddet]');
    if (r) {
      const gerekce = await metinSor({
        baslik: 'Kaydı reddet',
        aciklama: 'Reddedilen içerik Bilgi Bankası\'na girmez. Gerekçe kaydedilir (05 §3).',
        yerTutucu: 'Örn: Kaynak yetersiz, hangi döneme ait olduğu belirsiz.',
        onayMetni: 'Reddet'
      });
      if (!gerekce) return;
      return butonlaCalis(r, async () => {
        const sonuc = await guvenli(() => reddetKBKaydi(r.dataset.reddet, { gerekce }),
          { mesaj: 'Reddedilemedi.' });
        if (!sonuc) return;
        toast('Kayıt reddedildi.', 'olumlu');
        sayaclariYenile();
        await yenile();
      });
    }

    const k = e.target.closest('[data-kriter]');
    if (k) return kriterlerAc(k.dataset.kriter, id => onayEt(id));
  });
})();
