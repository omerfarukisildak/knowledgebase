// pages/ana-sayfa.js — Rol bazlı günlük çalışma panosu.
// Yalnızca api-client.js tarafından sağlanan mevcut verileri bir araya getirir.

import { iskeletKur, pwaKur, mevcutKullanici, rolVar } from '../app-shell.js';
import {
  getSorular, getHavuz, getOnayKuyrugu, getFlagListesi, getBulten,
  getKBKayitlari
} from '../api-client.js';
import { ikon } from '../ikonlar.js';
import { html, kacir, kisalt, tarih, guvenli, yukleniyor, bosDurum } from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

function etiketHTML(etiketler = []) {
  return etiketler.slice(0, 2).map((etiket, i) =>
    `<span class="ds-etiket ds-etiket-renk-${i % 8}">${kacir(etiket.ad)}</span>`
  ).join('');
}

function metrikKarti({ ikonAd, renk, sayi, ad, aciklama, yol }) {
  return `<a class="ds-pano-metrik ${renk}" href="${yol}">
    <span class="ds-pano-metrik-ikon ${renk}">${ikon(ikonAd)}</span>
    <span class="ds-pano-metrik-icerik">
      <span class="ds-pano-metrik-ad">${kacir(ad)}</span>
      <span class="ds-pano-metrik-deger">
        <strong>${sayi}</strong>
        <small>${kacir(aciklama)}</small>
      </span>
    </span>
    ${ikon('arrow')}
  </a>`;
}

function bilgiSatiri(k) {
  return `<a class="ds-pano-bilgi" href="bilgi-bankasi.html?kayit=${encodeURIComponent(k.id)}">
    <span class="ds-pano-dogrulandi">${ikon('verify')}</span>
    <span class="ds-pano-bilgi-ana">
      <strong>${kacir(kisalt(k.baslik, 82))}</strong>
      <small>${kacir(kisalt(k.icerik, 105))}</small>
    </span>
    <span class="ds-pano-bilgi-etiket">${etiketHTML(k.etiketler)}</span>
    <span class="ds-pano-bilgi-tarih">${kacir(tarih(k.onay_tarihi))}</span>
    ${ikon('arrow')}
  </a>`;
}

function bultenSatiri(b) {
  const icerik = b.icerikler?.[0];
  const baslik = icerik?.baslik || b.ozet;
  const kaynak = icerik?.kaynak?.ad || 'Mevzuat bülteni';
  return `<a class="ds-pano-bulten-satir" href="bulten.html">
    <span class="ds-pano-bulten-gorsel">
      ${b.kapak_gorseli_url
        ? `<img src="${kacir(b.kapak_gorseli_url)}" alt="" loading="lazy">`
        : ikon('book')}
    </span>
    <span class="ds-pano-bulten-metin">
      <strong>${kacir(kisalt(baslik, 66))}</strong>
      <small>${kacir(kaynak)}</small>
    </span>
    <span class="ds-pano-bulten-zaman">${kacir(tarih(b.tarih))}</span>
  </a>`;
}

function bekleyenSatiri({ ikonAd, renk, sayi, ad, yol }) {
  return `<a class="ds-pano-bekleyen" href="${yol}">
    <span class="ds-pano-bekleyen-ikon ${renk}">${ikon(ikonAd)}</span>
    <span>${kacir(ad)}</span>
    <strong>${sayi}</strong>
    ${ikon('arrow')}
  </a>`;
}

function ciz(d) {
  const uzmanVeyaAdmin = rolVar('bilgi_uzmani', 'admin');
  const sonGun = d.bulten[0]?.tarih;
  const bugununGelis = sonGun ? d.bulten.filter(x => x.tarih === sonGun) : [];

  const metrikler = [
    {
      ikonAd: 'mail', renk: 'mavi', sayi: bugununGelis.length,
      ad: 'Yeni gelişme', aciklama: 'Haftalık mevzuat bülteni', yol: 'bulten.html'
    },
    uzmanVeyaAdmin
      ? {
          ikonAd: 'inbox', renk: 'mor', sayi: d.havuz.length,
          ad: 'Eskalasyon', aciklama: 'Uzman yanıtı bekliyor', yol: 'havuz.html'
        }
      : {
          ikonAd: 'book', renk: 'mor', sayi: d.kb.length,
          ad: 'Doğrulanmış bilgi', aciklama: 'Yayındaki kayıtlar', yol: 'bilgi-bankasi.html'
        },
    uzmanVeyaAdmin
      ? {
          ikonAd: 'verify', renk: 'yesil', sayi: d.onay.length,
          ad: 'Doğrulama', aciklama: 'İnceleme bekliyor', yol: 'dogrulama.html'
        }
      : {
          ikonAd: 'verify', renk: 'yesil', sayi: d.kb.slice(0, 5).length,
          ad: 'Yeni bilgi', aciklama: 'Son doğrulananlar', yol: 'bilgi-bankasi.html'
        },
    {
      ikonAd: 'question', renk: 'turuncu', sayi: d.benimAcik.length,
      ad: 'Açık sorum', aciklama: 'Yanıt bekleyen sorular', yol: 'sorular.html'
    }
  ];

  const bekleyenler = uzmanVeyaAdmin ? [
    { ikonAd: 'inbox', renk: 'mavi', sayi: d.havuz.length, ad: 'Eskalasyon havuzu', yol: 'havuz.html' },
    { ikonAd: 'verify', renk: 'yesil', sayi: d.onay.length, ad: 'Doğrulama kuyruğu', yol: 'dogrulama.html' },
    { ikonAd: 'bell', renk: 'turuncu', sayi: d.flaglar.length, ad: 'Raporlanan içerikler', yol: 'raporlanan.html' }
  ] : [
    { ikonAd: 'question', renk: 'mavi', sayi: d.benimAcik.length, ad: 'Yanıt bekleyen sorularım', yol: 'sorular.html' },
    { ikonAd: 'book', renk: 'yesil', sayi: d.kb.slice(0, 5).length, ad: 'Yeni doğrulanan bilgiler', yol: 'bilgi-bankasi.html' }
  ];

  return `<div class="ds-pano">
    <div class="ds-pano-grid">
      <div class="ds-pano-sol">
        <section class="ds-pano-kart ds-pano-genel">
          <div class="ds-pano-kart-baslik">
            <div>
              <span class="ds-pano-ust-etiket">Günlük çalışma alanı</span>
              <h2>Genel bakış</h2>
            </div>
            <span class="ds-rozet mavi">Bugün</span>
          </div>

          <div class="ds-pano-metrikler">
            ${metrikler.map(metrikKarti).join('')}
          </div>
        </section>

        <section class="ds-pano-kart ds-pano-bilgiler">
          <div class="ds-pano-kart-baslik">
            <div>
              <span class="ds-pano-ust-etiket">Bilgi Bankası</span>
              <h2>Son doğrulanan bilgiler</h2>
            </div>
            <a class="ds-pano-tum-link" href="bilgi-bankasi.html">Tümünü gör ${ikon('arrow')}</a>
          </div>
          <div class="ds-pano-bilgi-baslik">
            <span>Bilgi</span><span>Etiketler</span><span>Güncellendi</span><span></span>
          </div>
          <div class="ds-pano-bilgi-listesi">
            ${d.kb.length ? d.kb.slice(0, 6).map(bilgiSatiri).join('') : bosDurum('Henüz doğrulanmış bilgi yok')}
          </div>
        </section>
      </div>

      <aside class="ds-pano-sag">
        <section class="ds-pano-kart ds-pano-bulten">
          <div class="ds-pano-kart-baslik">
            <div>
              <span class="ds-pano-ust-etiket">Güncel mevzuat</span>
              <h2>Bülten</h2>
            </div>
            <span class="ds-rozet yesil">${bugununGelis.length} yeni</span>
          </div>
          <div class="ds-pano-bulten-listesi">
            ${d.bulten.length ? d.bulten.slice(0, 5).map(bultenSatiri).join('') : bosDurum('Bülten kaydı yok')}
          </div>
          <a class="ds-pano-tum-btn" href="bulten.html">Tüm bülteni görüntüle ${ikon('arrow')}</a>
        </section>

        <section class="ds-pano-kart ds-pano-bekleyenler">
          <div class="ds-pano-kart-baslik">
            <div>
              <span class="ds-pano-ust-etiket">İş akışı</span>
              <h2>Seni bekleyenler</h2>
            </div>
          </div>
          <div>${bekleyenler.map(bekleyenSatiri).join('')}</div>
        </section>
      </aside>
    </div>
  </div>`;
}

(async function baslat() {
  document.body.dataset.sayfa = 'ana-sayfa';
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Ana Sayfa' });
  if (erisimYok) return;
  pwaKur();
  html('#ds-icerik', yukleniyor(3));
  koseDasiEkle();

  const d = await guvenli(async () => {
    const ben = mevcutKullanici();
    const uzmanVeyaAdmin = rolVar('bilgi_uzmani', 'admin');
    const [sorular, havuz, onay, flaglar, bulten, kb] = await Promise.all([
      getSorular({ soran_id: ben.id }),
      uzmanVeyaAdmin ? getHavuz() : Promise.resolve([]),
      uzmanVeyaAdmin ? getOnayKuyrugu() : Promise.resolve([]),
      uzmanVeyaAdmin ? getFlagListesi({ durum: 'acik' }) : Promise.resolve([]),
      getBulten(),
      getKBKayitlari({ durum: 'yayinda' })
    ]);
    return {
      havuz, onay, flaglar, bulten, kb,
      benimAcik: sorular.filter(s => ['acik', 'eskale_edildi'].includes(s.durum))
    };
  }, { hedef: '#ds-icerik', mesaj: 'Ana sayfa yüklenemedi.' });

  if (!d) return;
  html('#ds-icerik', ciz(d));
})();
