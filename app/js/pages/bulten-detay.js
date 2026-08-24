// pages/bulten-detay.js — Bülten kaydının kendi sayfası (FR-15, Aşama 7)
//
// V30: kayıt artık modalda değil KENDİ SAYFASINDA açılıyor. 07 §3 "her kayıt bir
// blog yazısı gibi" ifadesinin karşılığı: liste kartı bir yazı kartı, bu ekran da
// o yazının okuma sayfası. Modal, kaynak listesi uzadığında kendi içinde
// kaydırma yaratıp okumayı bozuyordu.
//
// PRD §4.7: Bülten onay kademesinden geçmez, doğrudan gösterilir (haber niteliğinde).
// Yetki: Bülten ekranıyla aynı — iskeletKur'a `yol: 'bulten.html'` verilir.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getBultenKaydi } from '../api-client.js';
import { UYGULAMA } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, kisalt, rozet, tarih, guvenli, bosDurum, yukleniyor, param, bilgiKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

const TUR_RENK = { resmi: 'yesil', kurum_duyurusu: 'mavi', ictihat: 'amber', ozel_kaynak: 'notr' };

// Kaydın manşeti: en yetkili kaynağın (öncelik 1 = resmî mevzuat) içerik başlığı.
// Bülten kaydının kendi başlık alanı yok, `ozet` giriş paragrafı olarak kullanılır.
function enYetkiliIcerik(k) {
  return (k.icerikler || [])
    .slice()
    .sort((a, b) => (a.kaynak?.oncelik || 9) - (b.kaynak?.oncelik || 9))[0] || null;
}

function ustBilgiHTML(k) {
  const ana = enYetkiliIcerik(k);
  return `<nav class="ds-yazi-yol" aria-label="Konum">
    <a href="bulten.html">${ikon('mail')} Bülten</a>
    ${ikon('arrow')}
    <a href="bulten.html?hafta=${kacir(k.tarih)}">${kacir(UYGULAMA.bultenGonderimGunuAdi)}, ${kacir(tarih(k.tarih))}</a>
    ${ikon('arrow')}
    <span>${k.sayidakiSira}. kayıt</span>
  </nav>

  <header class="ds-yazi-basligi">
    <div class="ds-yazi-rozetler">
      ${ana?.kaynak ? `<span class="ds-rozet ${TUR_RENK[ana.kaynak.tur] || 'notr'}">
        <span class="ds-kaynak-oncelik p${ana.kaynak.oncelik}"
          style="width:16px;height:16px;font-size:10px">${ana.kaynak.oncelik}</span>
        ${kacir(ana.kaynak.ad)}</span>` : ''}
      <span class="ds-rozet cizgili">${ikon('calendar')}Haftalık bülten</span>
      ${ana ? rozet(ana.durum) : ''}
    </div>
    <h1>${kacir(ana?.baslik || kisalt(k.ozet, 90))}</h1>
    <div class="ds-yazi-meta">
      <span>${ikon('calendar')} ${kacir(UYGULAMA.bultenGonderimGunuAdi)}, ${kacir(tarih(k.tarih))}</span>
      ${k.gonderim_saati ? `<span>${ikon('clock')} ${kacir(k.gonderim_saati)}</span>` : ''}
      <span>${ikon('mail')} Sayının ${k.sayidakiSira}. kaydı / ${k.sayidakiToplam}</span>
    </div>
  </header>`;
}

function kaynakKartiHTML(i) {
  return `<article class="ds-yazi-kaynak-kart">
    <div class="ds-yazi-kaynak-ust">
      ${i.kaynak ? `<span class="ds-rozet ${TUR_RENK[i.kaynak.tur] || 'notr'}">
        <span class="ds-kaynak-oncelik p${i.kaynak.oncelik}"
          style="width:16px;height:16px;font-size:10px">${i.kaynak.oncelik}</span>
        ${kacir(i.kaynak.ad)}</span>` : ''}
      ${rozet(i.durum)}
    </div>
    <h3>${kacir(i.baslik)}</h3>
    <p>${kacir(i.icerik)}</p>
    <div class="ds-yazi-kaynak-alt">
      <span class="ds-kucuk ds-soluk">${ikon('clock')} Erişim: ${kacir(tarih(i.erisim_tarihi))}
        · sürüm ${kacir(i.versiyon)}</span>
      <a class="ds-btn kucuk" href="${kacir(i.url)}" target="_blank" rel="noopener noreferrer">
        ${ikon('external')}Kaynağa git</a>
    </div>
  </article>`;
}

function ayniSayiHTML(k) {
  if (!k.ayniSayi?.length) return '';
  return `<section class="ds-yazi-bolum">
    <h2>Bu sayının diğer kayıtları</h2>
    <div class="ds-yazi-komsu-grid">
      ${k.ayniSayi.map(b => `<a class="ds-yazi-komsu" href="bulten-detay.html?id=${kacir(b.id)}">
        ${b.kapak_gorseli_url
          ? `<span class="ds-yazi-komsu-kapak"><img src="${kacir(b.kapak_gorseli_url)}" alt="" loading="lazy"></span>`
          : `<span class="ds-yazi-komsu-kapak">${ikon('mail')}</span>`}
        <span class="ds-yazi-komsu-metin">${kacir(kisalt(b.ozet, 120))}</span>
      </a>`).join('')}
    </div>
  </section>`;
}

function gezinmeHTML(k) {
  if (!k.onceki && !k.sonraki) return '';
  return `<nav class="ds-yazi-gezinme" aria-label="Bülten kayıtları arasında gezinme">
    ${k.onceki
      ? `<a class="ds-yazi-gezinme-oge" href="bulten-detay.html?id=${kacir(k.onceki.id)}">
          <span class="ds-kucuk ds-soluk">${ikon('arrow')} Daha yeni kayıt</span>
          <strong>${kacir(kisalt(k.onceki.ozet, 78))}</strong>
          <small>${kacir(tarih(k.onceki.tarih))}</small>
        </a>`
      : '<span></span>'}
    ${k.sonraki
      ? `<a class="ds-yazi-gezinme-oge sag" href="bulten-detay.html?id=${kacir(k.sonraki.id)}">
          <span class="ds-kucuk ds-soluk">Daha eski kayıt ${ikon('arrow')}</span>
          <strong>${kacir(kisalt(k.sonraki.ozet, 78))}</strong>
          <small>${kacir(tarih(k.sonraki.tarih))}</small>
        </a>`
      : '<span></span>'}
  </nav>`;
}

function ciz(k) {
  const kapak = k.kapak_gorseli_url || enYetkiliIcerik(k)?.gorsel_url;
  return `<article class="ds-yazi">
    ${ustBilgiHTML(k)}

    ${kapak ? `<figure class="ds-yazi-kapak"><img src="${kacir(kapak)}" alt=""></figure>` : ''}

    <p class="ds-yazi-giris">${kacir(k.ozet)}</p>

    ${bilgiKutu('Bülten içeriği haber niteliğindedir ve onay kademesinden geçmeden gösterilir (PRD §4.7). Kalıcı referans için Bilgi Bankası kayıtlarına bakılmalıdır.')}

    <section class="ds-yazi-bolum">
      <h2>İlgili mevzuat içerikleri</h2>
      ${(k.icerikler || []).length
        ? `<div class="ds-yazi-kaynaklar">${k.icerikler.map(kaynakKartiHTML).join('')}</div>`
        : '<p class="ds-soluk">Bu bültene bağlı mevzuat içeriği kaydı yok.</p>'}
    </section>

    ${ayniSayiHTML(k)}
    ${gezinmeHTML(k)}

    <div class="ds-yazi-alt-aksiyon">
      <a class="ds-btn" href="bulten.html">${ikon('mail')}Tüm bültene dön</a>
      <a class="ds-btn sade" href="bilgi-bankasi.html">${ikon('book')}Bilgi Bankası'nda ara</a>
    </div>
  </article>`;
}

(async function baslat() {
  document.body.dataset.sayfa = 'bulten-detay';
  // Yetki Bülten ekranıyla aynı: sidebar'da kendi maddesi yok (bkz. sirket.js).
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Bülten', yol: 'bulten.html' });
  if (erisimYok) return;
  pwaKur();
  koseDasiEkle();

  const id = param('id');
  if (!id) {
    html('#ds-icerik', bosDurum('Bülten kaydı seçilmedi',
      'Bu sayfa bir bülten kaydı kimliği ile açılır.',
      `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
        <a class="ds-btn birincil" href="bulten.html">${ikon('mail')}Bültene git</a></div>`));
    return;
  }

  html('#ds-icerik', yukleniyor(3));
  const k = await guvenli(() => getBultenKaydi(id),
    { hedef: '#ds-icerik', mesaj: 'Bülten kaydı yüklenemedi.' });
  if (k === null) return;
  if (!k) {
    html('#ds-icerik', bosDurum('Bülten kaydı bulunamadı',
      `"${id}" kimliğine sahip bir bülten kaydı yok.`,
      `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
        <a class="ds-btn birincil" href="bulten.html">${ikon('mail')}Bültene git</a></div>`));
    return;
  }

  html('#ds-icerik', ciz(k));
  const ana = enYetkiliIcerik(k);
  document.title = `${ana?.baslik || 'Bülten kaydı'} · datassist Bilgi Bankası`;
})();
