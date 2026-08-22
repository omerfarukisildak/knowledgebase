// pages/ana-sayfa.js — Ana Sayfa (özet panosu)
// Ç1 (onaylı, seçenek a): Referans görselde "Dasi" ve "Ana Sayfa" AYRI iki sidebar
// maddesi. Dasi = sohbet merkezli karşılama (görseldeki ekran); Ana Sayfa = özet
// panosu. İçerik hiçbir dokümanda tanımlı olmadığı için "bekleyen işlerim +
// son bülten + kısayollar" olarak kurgulandı ve NOTLAR.md'ye yazıldı (V17).
// Yeni veri türü UYDURULMADI — hepsi mevcut api-client fonksiyonlarından gelir.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur, mevcutKullanici, rolVar } from '../app-shell.js';
import {
  getSorular, getHavuz, getOnayKuyrugu, getFlagListesi, getBulten,
  getMetrikler, getKBKayitlari
} from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, kisalt, rozet, tarih, gecenSure, saatSure, guvenli,
  yukleniyor, bosDurum
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

function isKarti(ikonAd, sayi, ad, aciklama, yol, renk = 'mavi') {
  return `<a class="ds-satir" href="${yol}" style="display:block">
    <div class="ds-satir-ust" style="margin:0">
      <span class="ds-oneri-ikon ${renk}" style="width:40px;height:40px;flex:0 0 40px">${ikon(ikonAd)}</span>
      <span class="ds-satir-baslik">${kacir(ad)}
        <span class="ds-kucuk ds-soluk" style="display:block;font-weight:400">${kacir(aciklama)}</span>
      </span>
      <span class="ds-metrik-deger" style="font-size:26px">${sayi}</span>
    </div>
  </a>`;
}

function ciz(d) {
  const k = mevcutKullanici();
  const saat = new Date().getHours();
  const selam = saat < 6 ? 'İyi geceler' : saat < 12 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar';

  const uzman = rolVar('bilgi_uzmani');
  const admin = rolVar('admin');

  // Bekleyen işler — role göre
  const isler = [];
  if (uzman || admin) {
    isler.push(isKarti('inbox', d.havuz.length, 'Eskalasyon havuzu',
      d.havuz.length ? `En uzun bekleyen: ${saatSure(d.havuz[0]?.bekleme_saati)}` : 'Kuyruk temiz',
      'havuz.html', 'mavi'));
    isler.push(isKarti('verify', d.onay.length, 'Doğrulama kuyruğu',
      d.onay.length ? 'KB kaydı onay bekliyor' : 'Bekleyen kayıt yok',
      'dogrulama.html', 'yesil'));
    isler.push(isKarti('bell', d.flaglar.length, 'Raporlanan içerik',
      d.flaglar.some(f => f.oncelikli) ? 'Öncelikli (KVKK) rapor var' : 'Açık rapor',
      'raporlanan.html', 'turuncu'));
  }
  isler.push(isKarti('question', d.benimAcik.length, 'Cevap bekleyen sorum',
    d.benimAcik.length ? 'Değerlendirmeni bekliyor' : 'Bekleyen sorun yok',
    'sorular.html', 'mor'));

  const sonBulten = d.bulten.slice(0, 3);

  return `
    <div class="ds-sayfa-basligi ds-basliksatir">
      <div>
        <h1>${kacir(selam)}, ${kacir(k.ad.split(' ')[0])}</h1>
        <p>Bugünkü durum ve bekleyen işler.</p>
      </div>
      <div class="ds-satiraralik">
        <a class="ds-btn" href="yeni-soru.html">${ikon('plus')}Yeni soru</a>
        <a class="ds-btn birincil" href="dasi.html">${ikon('sparkle')}Dasi'ye sor</a>
      </div>
    </div>

    <h2 style="margin:0 0 12px">Bekleyen işler</h2>
    <div class="ds-liste" style="margin-bottom:30px">${isler.join('')}</div>

    <div class="ds-ikili">
      <div>
        <h2 style="margin:0 0 12px">Son bülten</h2>
        ${sonBulten.length
          ? `<div class="ds-liste">${sonBulten.map(b => `
              <a class="ds-satir" href="bulten.html" style="display:flex;gap:14px;align-items:flex-start">
                ${b.kapak_gorseli_url ? `<img src="${kacir(b.kapak_gorseli_url)}" alt=""
                  style="width:104px;height:64px;object-fit:cover;border-radius:9px;flex:0 0 104px" loading="lazy">` : ''}
                <span style="flex:1">
                  <span class="ds-kucuk ds-soluk" style="display:block;margin-bottom:3px">
                    ${kacir(tarih(b.tarih))}</span>
                  <span>${kacir(kisalt(b.ozet, 130))}</span>
                </span>
              </a>`).join('')}
             <div style="margin-top:12px"><a class="ds-btn" href="bulten.html">
               ${ikon('mail')}Tüm bülteni gör</a></div>`
          : bosDurum('Bülten kaydı yok')}

        <h2 style="margin:30px 0 12px">Son eklenen KB kayıtları</h2>
        ${d.kb.length
          ? `<div class="ds-liste">${d.kb.slice(0, 4).map(x => `
              <a class="ds-satir" href="bilgi-bankasi.html?kayit=${kacir(x.id)}" style="display:block">
                <div class="ds-satir-ust" style="margin:0">
                  <span class="ds-satir-baslik">${kacir(x.baslik)}</span>
                  ${rozet(x.durum)}
                </div>
                <div class="ds-satir-meta">
                  ${x.onaylayan ? `<span>${ikon('user')} ${kacir(x.onaylayan.ad)}</span>` : ''}
                  ${x.onay_tarihi ? `<span>${ikon('clock')} ${kacir(tarih(x.onay_tarihi))}</span>` : ''}
                </div>
              </a>`).join('')}</div>`
          : bosDurum('Yayında KB kaydı yok')}
      </div>

      <aside>
        <h2 style="margin:0 0 12px">Sistem özeti</h2>
        <div class="ds-metrikler" style="grid-template-columns:1fr 1fr">
          <div class="ds-metrik vurgu">
            <div class="ds-metrik-deger">%${d.metrik.genel.otomatik_cozum_orani}</div>
            <div class="ds-metrik-ad">İnsana ulaşmadan çözülen</div>
          </div>
          <div class="ds-metrik">
            <div class="ds-metrik-deger">${d.metrik.genel.soru_hacmi}</div>
            <div class="ds-metrik-ad">Toplam soru</div>
          </div>
          <div class="ds-metrik">
            <div class="ds-metrik-deger">${d.metrik.kb.yayinda}</div>
            <div class="ds-metrik-ad">Yayında KB kaydı</div>
          </div>
          <div class="ds-metrik">
            <div class="ds-metrik-deger">${d.metrik.genel.eskale}</div>
            <div class="ds-metrik-ad">Havuzda bekleyen</div>
          </div>
        </div>
        ${admin ? `<div style="margin-top:12px">
          <a class="ds-btn tamgenis" href="metrikler.html">${ikon('chart')}Metrik paneline git</a>
        </div>` : ''}

        <h2 style="margin:30px 0 12px">Kısayollar</h2>
        <div class="ds-yigin" style="gap:9px">
          <a class="ds-btn tamgenis" href="sorular.html">${ikon('doc')}Tüm sorular</a>
          <a class="ds-btn tamgenis" href="bilgi-bankasi.html">${ikon('book')}Bilgi Bankası</a>
          <a class="ds-btn tamgenis" href="sirketler.html">${ikon('building')}Şirketler</a>
          <a class="ds-btn tamgenis" href="know-how.html">${ikon('note')}Know-how notları</a>
        </div>
      </aside>
    </div>`;
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Ana Sayfa' });
  if (erisimYok) return;
  pwaKur();
  html('#ds-icerik', yukleniyor(3));
  koseDasiEkle();

  const d = await guvenli(async () => {
    const ben = mevcutKullanici();
    const uzmanVeya = rolVar('bilgi_uzmani', 'admin');
    const [sorular, havuz, onay, flaglar, bulten, metrik, kb] = await Promise.all([
      getSorular({ soran_id: ben.id }),
      uzmanVeya ? getHavuz() : Promise.resolve([]),
      uzmanVeya ? getOnayKuyrugu() : Promise.resolve([]),
      uzmanVeya ? getFlagListesi({ durum: 'acik' }) : Promise.resolve([]),
      getBulten(),
      getMetrikler(),
      getKBKayitlari({ durum: 'yayinda' })
    ]);
    return {
      havuz, onay, flaglar, bulten, metrik, kb,
      benimAcik: sorular.filter(s => ['acik', 'otomatik_cevaplandi'].includes(s.durum))
    };
  }, { hedef: '#ds-icerik', mesaj: 'Ana sayfa yüklenemedi.' });

  if (d) html('#ds-icerik', ciz(d));
})();
