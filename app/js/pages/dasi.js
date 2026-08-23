// pages/dasi.js — Dasi: sohbet merkezli karşılama ekranı
// Referans: ornek-tasarim.png (bu ekranın birebir karşılığı)
// Aşama 1 (12-build-plani) + 03 §10 (Dasi arayüzü) + 14 (durum makinesi)
// Veri erişimi: SADECE api-client.js (Kural 1)

import { iskeletKur, sayaclariYenile, pwaKur, mevcutKullanici } from '../app-shell.js';
import {
  getEtiketler, getSirketler, oneriEtiketler, postSoru, getSoru,
  degerlendirCevap, postDerinArastirma,
  getKBKayitlari, dogrulaCevap, getSorular
} from '../api-client.js';
import { Dasi, medyaYaz, birTurBekle } from '../dasi.js';
import { GIZLILIK_SINIFLARI, UYGULAMA, DASI_ASSETLERI, KAYNAK_TERCIHLERI,
         BASLANGIC_SORULARI, KESIF_BAGLANTILARI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, kisalt, rozet, verifiedRozet, etiketler as etiketlerHTML,
  gizlilikRozet, maskeliNot, toast, guvenli, butonlaCalis, onayla, modal,
  tarihSaat, bilgiKutu, acilirYap, daktilo
} from '../ui.js';

let dasi;
let tumEtiketler = [];
let tumSirketler = [];
let seciliEtiketler = [];
let aktifSoru = null;      // { id, ... } — açık sohbetteki soru
let oneriZamanlayici = null;
// Etiket önerisi isteklerinin nesil sayacı. Öneri getirme async olduğu için
// soru gönderildikten SONRA dönen bir yanıt, gizlenmiş öneri satırını tekrar
// açıp giriş kutusunu büyütüyordu — sohbet alanı bir anda daralıp cevap
// gelince düzeliyordu. Nesil değiştiyse geç gelen yanıt yazılmaz.
let oneriNesli = 0;

// Karşılama satırı — V27'de yeniden kurgulandı.
//
// ÖNCEKİ HÂL: aynı görünen 6 chip, dört farklı iş yapıyordu — ikisi kutuya ön ek
// yazıyor ("Mevzuat sorusu: "), biri şirket seçicisini açıyor, ikisi SAYFA
// DEĞİŞTİRİYOR (sidebar'da zaten var olan hedeflere), biri de soru yoksa hata
// toast'u atan bir MOD'du. Aynı form aynı vaadi verir; kullanıcı ilk chip'te
// "kutuya metin geliyor" öğrenip dördüncüde sayfadan çıkıyordu.
//
// YENİ HÂL — işleve göre üç ayrı yer:
//   1. Bu satır: yalnızca TAM SORU başlatıcıları (hepsi aynı şeyi yapar).
//   2. Soru kutusu araç çubuğu: Derin Araştırma artık bir TOGGLE (aşağıda).
//      Şirket/etiket/kaynak seçicileri zaten orada — "Şirket hakkında sor"
//      chip'i o seçicinin tekrarı olduğu için kaldırıldı.
//   3. Öneri kartlarının altı: navigasyon, chip değil DÜZ BAĞLANTI.
//
// Başlatıcı ikonları sıraya göre dağıtılır; metin gerçek sorudan gelir.
const BASLATICI_IKONLARI = [
  { ikon: 'scale',  renk: 'i-mavi' },
  { ikon: 'bolt',   renk: 'i-mor' },
  { ikon: 'shield', renk: 'i-yesil' }
];
const BASLATICI_SAYISI = 3;

/** Derin Araştırma modu açık mı — gönder'e basılınca cevaba zincirlenir. */
let derinMod = false;
/** Karşılama satırındaki başlatıcı soruların metinleri (tıklamada okunur). */
let baslaticilar = [];

const ONERI_IKONLARI = ['mavi', 'yesil', 'mor', 'turuncu'];
const ONERI_SVG = ['calc', 'calendar', 'receipt', 'umbrella'];

/* ═══ Görünüm ═════════════════════════════════════════════════════════════ */

function heroHTML(kullanici) {
  const saat = new Date().getHours();
  const selam = saat < 6 ? 'İyi geceler' : saat < 12 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar';
  const yildizlar = [
    [18, 22], [30, 58], [72, 18], [82, 52], [26, 76], [67, 72], [11, 44], [90, 30]
  ].map(([l, t]) => `<span class="ds-yildiz" style="left:${l}%;top:${t}%;animation-delay:${(l % 7) * .4}s"></span>`).join('');

  return `<section class="ds-hero">
    <div class="ds-hero-yildizlar" aria-hidden="true">${yildizlar}</div>
    <div class="ds-dasi-hero" id="dasi-gorsel"></div>
    <h1>${kacir(selam)}, ${kacir(kullanici.ad.split(' ')[0])}!</h1>
    <p class="ds-hero-alt">Hadi kaldığın yerden devam et.</p>
    <div style="margin-top:12px"><span class="ds-dasi-durum ds-gizle" id="dasi-durum"></span></div>
  </section>`;
}

/**
 * Başlatıcı soruları toplar. Sıra kasıtlı:
 *   1. Kullanıcının EN SON kendi sorusu. Hero'da "Hadi kaldığın yerden devam
 *      et" yazıyor ama bugüne kadar bunu karşılayan hiçbir şey yoktu.
 *   2. Şirketten bağımsız (herkese uyan) gerçek sorular — sistemde varsa.
 *   3. Yetmezse config'teki yedek havuz.
 * Metinler tekilleştirilir; aynı soru iki slotta görünmez. Veri gelmezse satır
 * sessizce yedek havuza düşer — karşılama ekranı hata toast'u atmamalı.
 */
async function baslaticiGetir() {
  const secim = [];
  const gorulen = new Set();
  const ekle = (metin, tip) => {
    const t = (metin || '').trim();
    const anahtar = t.toLocaleLowerCase('tr');
    if (!t || gorulen.has(anahtar) || secim.length >= BASLATICI_SAYISI) return;
    gorulen.add(anahtar);
    secim.push({ metin: t, tip });
  };

  try {
    const ben = mevcutKullanici();
    const [benimkiler, hepsi] = await Promise.all([
      ben ? getSorular({ soran_id: ben.id }) : [],
      getSorular()
    ]);
    // En son sorulan başa: liste tarih sırasını garanti etmiyor, kendimiz sıralarız.
    const yeniden = l => [...l].sort((a, b) =>
      String(b.created_at || '').localeCompare(String(a.created_at || '')));

    const sonum = yeniden(benimkiler)[0];
    if (sonum) ekle(sonum.metin, 'devam');
    // Şirkete bağlı sorular başlatıcı olamaz: tıklayan kullanıcı o şirketi
    // seçmemiş olabilir, soru bağlamsız kalır.
    for (const q of yeniden(hepsi).filter(q => !q.sirket_id)) ekle(q.metin, 'sik');
  } catch { /* yedek havuz aşağıda devreye giriyor */ }

  for (const q of BASLANGIC_SORULARI) ekle(q, 'havuz');
  return secim;
}

/**
 * Karşılama satırı: hepsi AYNI şeyi yapan başlatıcılar. Tıklanınca soru
 * kutusuna tam soru düşer — ön ek değil. Metin iki satıra kırpılır, tamamı
 * title'da durur.
 */
function baslaticilarHTML(liste) {
  return liste.map((b, i) => {
    const g = BASLATICI_IKONLARI[i % BASLATICI_IKONLARI.length];
    const etiket = b.tip === 'devam' ? 'Kaldığın yerden' : 'Bunu sor';
    const ikonAdi = b.tip === 'devam' ? 'refresh' : g.ikon;
    return `<button class="ds-baslatici ${g.renk}" data-baslatici="${i}"
      title="${kacir(b.metin)}">
      <span class="ds-baslatici-ikon">${ikon(ikonAdi)}</span>
      <span class="ds-baslatici-govde">
        <span class="ds-baslatici-etiket">${kacir(etiket)}</span>
        <span class="ds-baslatici-metin">${kacir(b.metin)}</span>
      </span>
    </button>`;
  }).join('');
}

function kesifHTML() {
  return `<nav class="ds-kesif" aria-label="Keşfet">
    ${KESIF_BAGLANTILARI.map(k => `<a class="ds-kesif-bag" href="${k.yol}">
      ${ikon(k.ikon)}<span>${kacir(k.ad)}</span>${ikon('arrow')}</a>`).join('')}
  </nav>`;
}

function girisHTML() {
  // Satır async doluyor (gerçek sorular servisten geliyor); yer tutucu boş
  // kalıyor ki hero ile kutu arasındaki boşluk oynamasın.
  return `<div class="ds-chipler" id="baslatici-satiri"></div>
  <form class="ds-giris" id="soru-form" autocomplete="off">
    <textarea class="ds-giris-alan" id="soru-metin" rows="3"
      placeholder="${kacir(UYGULAMA.asistanAdi)}'ye bir şey sor..."
      aria-label="Sorunuz"></textarea>
    <div class="ds-giris-alt">
      <button type="button" class="ds-ekle-btn" data-gizlilik
        title="Gizlilik sınıfı seç (KVKK)">${ikon('plus')}</button>

      <div class="ds-secici" id="sec-sirket">
        ${ikon('building')}
        <select id="soru-sirket" aria-label="Şirket seç">
          <option value="">Şirket Seç</option>
        </select>
      </div>

      <div class="ds-secici" id="sec-etiket">
        ${ikon('tag')}
        <select id="soru-etiket" aria-label="Etiket seç">
          <option value="">Etiket Seç</option>
        </select>
      </div>

      <span class="ds-giris-ayirici" aria-hidden="true"></span>

      <!-- Derin Araştırma bir MOD, aksiyon değil: kapsam seçicilerinin yanında,
           durumu görünür bir toggle olarak duruyor. Eskiden karşılama satırında
           bir chip'ti ve soru sorulmadan tıklanınca yalnızca hata veriyordu. -->
      <button type="button" class="ds-mod-btn" id="derin-mod"
        aria-pressed="false"
        title="Açıkken sorun güvenilir kaynaklarda derinlemesine araştırılır — cevap daha uzun sürer.">
        ${ikon('search')}<span>Derin araştırma</span></button>

      <div class="ds-secici" id="sec-kaynak">
        ${ikon('shield')}
        <select id="soru-kaynak" aria-label="Kaynak tercihi">
          ${KAYNAK_TERCIHLERI.map(k => `<option value="${k.id}"
            data-kisa="${kacir(k.ad)}" data-aciklama="${kacir(k.aciklama)}"
            data-ikon="${k.ikon}">Kaynak: ${kacir(k.ad)}</option>`).join('')}
        </select>
      </div>

      <button type="submit" class="ds-giris-gonder" id="gonder-btn"
        aria-label="Soruyu gönder" disabled>${ikon('send')}</button>
    </div>
  </form>
  <div id="etiket-onerileri" class="ds-satiraralik ds-gizle" style="margin-top:12px"></div>
  <div id="gizlilik-secim" class="ds-gizle" style="margin-top:10px"></div>`;
}

async function onerilerHTML() {
  const kayitlar = await getKBKayitlari({ durum: 'yayinda' });
  const secim = kayitlar.filter(k => !k.sirket_id).slice(0, 4);
  if (!secim.length) return '';
  return `<div class="ds-oneriler">${secim.map((k, i) => `
    <a class="ds-oneri" href="bilgi-bankasi.html?kayit=${encodeURIComponent(k.id)}">
      <span class="ds-oneri-ikon ${ONERI_IKONLARI[i % 4]}">${ikon(ONERI_SVG[i % 4])}</span>
      <span class="ds-oneri-baslik">${kacir(kisalt(k.baslik, 62))}</span>
      <span class="ds-oneri-link">Doğrulanmış cevabı aç ${ikon('arrow')}</span>
    </a>`).join('')}</div>`;
}

/* ═══ Sohbet ══════════════════════════════════════════════════════════════ */

/**
 * İlk mesajla birlikte karşılama ekranını kapatır: hero, hızlı aksiyon
 * chip'leri ve öneri kartları katlanarak kaybolur, geriye sohbet ile giriş
 * kutusu kalır. Tek yönlüdür — sohbet başladıktan sonra karşılama geri gelmez,
 * sayfa yenilenince doğal olarak sıfırlanır.
 *
 * Yükseklik burada ölçülüp piksel olarak sabitleniyor; CSS'e 0'a inişi
 * bırakıyoruz. Sabit bir max-height tahminiyle yapılsaydı gerçek yükseklik
 * tahminden küçük olduğunda animasyonun ilk yarısı boşa geçerdi.
 */
function sohbetModunaGec() {
  if (document.body.dataset.sohbetModu === 'acik') return;
  document.body.dataset.sohbetModu = 'acik';

  const azalt = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  ['.ds-hero', '.ds-chipler', '#oneri-alani'].forEach(secici => {
    const el = document.querySelector(secici);
    if (!el) return;
    el.setAttribute('aria-hidden', 'true');

    if (azalt) { el.style.display = 'none'; return; }

    el.style.height = `${el.offsetHeight}px`;
    void el.offsetHeight;                       // ölçülen yüksekliği uygula, sonra kapat
    el.classList.add('ds-kapan');
    // Kapanma bitince akıştan tamamen çıkar; height:0 kalsaydı öğe ekran
    // okuyucu ve sekme sırasında görünmeye devam ederdi.
    el.addEventListener('transitionend', function bitti(e) {
      if (e.propertyName !== 'height') return;
      el.removeEventListener('transitionend', bitti);
      el.style.display = 'none';
    });
  });
}

function sohbetAlaniGetir() {
  let el = $('#sohbet');
  if (!el) {
    el = document.createElement('section');
    el.className = 'ds-sohbet';
    el.id = 'sohbet';
    el.setAttribute('aria-live', 'polite');
    $('#soru-form').before(el);
  }
  return el;
}

/**
 * Yeni gelen balonun ÜST kenarını sohbet görünümünün başlangıcına taşır.
 * `block: nearest` uzun cevaplarda yalnızca balonun sonunu görünür yapıyor ve
 * kullanıcı cevabı okumak için yukarı dönmek zorunda kalıyordu.
 */
function mesajBasinaKaydir(el) {
  if (!el) return;
  requestAnimationFrame(() => el.scrollIntoView({
    behavior: 'smooth', block: 'start', inline: 'nearest'
  }));
}

/**
 * Her soru kendi bloğunda tutulur. Bir cevap güncellendiğinde YALNIZCA o blok
 * yeniden çizilir — önceki sorular sohbette kalır.
 * (Önceki hâlde tüm sohbet siliniyordu, bkz. NOTLAR.md V26.)
 */
function soruBlokGetir(soruId) {
  const sohbet = sohbetAlaniGetir();
  let blok = sohbet.querySelector(`[data-soru-blok="${soruId}"]`);
  if (!blok) {
    blok = document.createElement('div');
    blok.className = 'ds-sohbet-blok';
    blok.dataset.soruBlok = soruId;
    sohbet.appendChild(blok);
  }
  return blok;
}

function kullaniciMesaji(metin, meta = '') {
  return `<div class="ds-mesaj ds-mesaj-kullanici">
    <div class="ds-balon"><div class="ds-balon-metin">${kacir(metin)}</div>
      ${meta ? `<div class="ds-kucuk" style="opacity:.8;margin-top:6px">${meta}</div>` : ''}
    </div></div>`;
}

function dasiMesaji(icerik, { sinif = '', id = '' } = {}) {
  return `<div class="ds-mesaj ds-mesaj-dasi" ${id ? `id="${id}"` : ''}>
    <div class="ds-mesaj-avatar"><img src="${dasi.gorsel()}" alt="Dasi"></div>
    <div class="ds-balon ${sinif}">${icerik}</div>
  </div>`;
}

function yaziyorMesaji() {
  return dasiMesaji('<span class="ds-yaziyor"><span></span><span></span><span></span></span>',
    { id: 'yaziyor' });
}

/**
 * Yazıyor göstergesinin avatarına o anki araştırma animasyonunu basar.
 * HTML string olarak değil sonradan DOM üzerinden yapılıyor ki medyaYaz'ın
 * yedekleme mantığı (video yoksa PNG, hareket azaltma tercihi) devrede kalsın.
 */
/**
 * Cevap balonunun avatarında o state'in animasyonunu oynatır. answering
 * dongu'suz tanımlı olduğu için video BİR KEZ oynar ve son karede kalır.
 *
 * Blok içindeki SON Dasi avatarı hedef alınır: not-found akışında cevaptan
 * önce bir uyarı balonu ekleniyor, animasyonun cevabın kendisine binmesi gerek.
 * Videosu olmayan state'lerde medyaYaz sessizce PNG'ye düşer.
 */
/** Bloktaki SON Dasi balonunun metnini daktiloyla açar. */
function sonBalonuDaktiloEt(blok) {
  const metinler = blok.querySelectorAll('.ds-mesaj-dasi .ds-balon-metin');
  daktilo(metinler[metinler.length - 1]);
}

function cevapAvatariCanlandir(blok, durum) {
  const avatarlar = blok.querySelectorAll('.ds-mesaj-dasi .ds-mesaj-avatar');
  const avatar = avatarlar[avatarlar.length - 1];
  if (avatar) medyaYaz(avatar, DASI_ASSETLERI[durum], durum);
}

function yaziyorAvatariCanlandir(kap, durum) {
  const avatar = kap.querySelector('#yaziyor .ds-mesaj-avatar');
  if (!avatar) return null;
  return medyaYaz(avatar, DASI_ASSETLERI[durum], durum);
}

/** Bir cevabı sohbet balonu olarak çizer — aksiyon butonlarıyla. */
function cevapBalonu(cevap, soru) {
  const bulunamadi = cevap.bulunamadi || /bulunamadı/i.test(cevap.metin);
  const uzman = cevap.tip === 'uzman';
  const derin = cevap.tip === 'derin_arastirma';

  const tipRozet = uzman
    ? `<span class="ds-rozet yesil">${ikon('verify')}Uzman cevabı</span>`
    : derin
      ? `<span class="ds-rozet mor">${ikon('search')}Derin Araştırma</span>`
      : `<span class="ds-rozet mavi">${ikon('sparkles')}Otomatik cevap</span>`;

  const kaynaklar = (cevap.taranan_kaynaklar || []).length
    ? `<div class="ds-kaynaklar">
        <div class="ds-kucuk ds-soluk" style="margin-bottom:4px">Taranan kaynaklar (öncelik sırasıyla):</div>
        ${cevap.taranan_kaynaklar.map(k => `
          <div class="ds-kaynak-satir">
            <span class="ds-kaynak-oncelik p${k.oncelik}" title="Öncelik ${k.oncelik}">${k.oncelik}</span>
            <a href="${kacir(k.url)}" target="_blank" rel="noopener noreferrer">${kacir(k.ad)}</a>
            ${ikon('external')}
          </div>`).join('')}
       </div>`
    : (cevap.referanslar || []).length && !derin
      ? `<div class="ds-kaynaklar">
          <div class="ds-kucuk ds-soluk" style="margin-bottom:4px">Kaynak KB kayıtları:</div>
          ${cevap.referanslar.map(r => `<div class="ds-kaynak-satir">${ikon('book')}
            <a href="bilgi-bankasi.html?kayit=${encodeURIComponent(r)}">${kacir(r)}</a></div>`).join('')}
         </div>`
      : '';

  const uyarilar = (cevap.uyarilar || []).length
    ? `<div class="ds-uyari-kutu" style="margin:12px 0 0">${cevap.uyarilar.map(kacir).join('<br>')}</div>`
    : '';

  // Aksiyonlar
  // Sohbette YALNIZCA akışı ilerleten eylemler durur. Beğeni/beğenmeme ve
  // raporlama içerik yönetişimi işleri — onların yeri Sorular ekranı; burada
  // her cevabın altına altı düğme koymak asıl kararı (çözüldü mü?) boğuyordu.
  const aksiyonlar = [];
  if (bulunamadi) {
    aksiyonlar.push(`<button class="ds-btn birincil kucuk" data-derin="${soru.id}">${ikon('search')}Derin Araştırma yap</button>`);
    aksiyonlar.push(`<button class="ds-btn kucuk" data-eskale="${cevap.id}">${ikon('inbox')}Uzmana sor</button>`);
  }
  // FR-7: Bilgi Uzmanı AI cevabını verified'a yükseltir
  if (!cevap.verified && !uzman && mevcutKullanici()?.rol === 'bilgi_uzmani') {
    aksiyonlar.push(`<button class="ds-btn kucuk" data-dogrula="${cevap.id}">${ikon('verify')}Doğrulanmış yap</button>`);
  }

  /* Değerlendirme bloğu — cevabın kalitesini puanlatmak yerine kullanıcıya ne
     olacağını soruyor:
       "Yeterli"  → "Çözüldü"    : sonucu söylüyor, üstelik uygulamanın kendi
                                   durum diliyle aynı (soru 'cozuldu' oluyor,
                                   rozet de "Çözüldü" yazıyor).
       "Yetersiz" → "Uzmana sor" : Dasi'ye not vermek yerine sıradaki adımı
                                   söylüyor; zaten yaptığı iş de bu. */
  const degerlendirme = (!bulunamadi && !cevap.degerlendirme) ? `
    <div class="ds-cevap-karar">
      <span class="ds-cevap-karar-soru">Bu cevap işini gördü mü?</span>
      <span class="ds-cevap-karar-btnler">
        <button class="ds-karar-btn olumlu" data-yeterli="${cevap.id}">${ikon('check')}Çözüldü</button>
        <button class="ds-karar-btn" data-yetersiz="${cevap.id}">${ikon('inbox')}Uzmana sor</button>
      </span>
    </div>` : '';

  return dasiMesaji(`
    <div class="ds-satiraralik" style="margin-bottom:8px">
      ${tipRozet}${verifiedRozet(cevap.verified)}
      ${cevap.degerlendirme ? rozet(cevap.degerlendirme === 'yeterli' ? 'cozuldu' : 'eskale_edildi') : ''}
    </div>
    <div class="ds-balon-metin">${kacir(cevap.metin)}</div>
    ${maskeliNot(cevap.maskeli)}
    ${kaynaklar}${uyarilar}
    ${aksiyonlar.length ? `<div class="ds-satir-aksiyon">${aksiyonlar.join('')}</div>` : ''}
    ${degerlendirme}`,
    { sinif: bulunamadi ? 'uyari' : '' });
}

/* ═══ Akış ════════════════════════════════════════════════════════════════ */

async function soruGonder(metin) {
  sohbetModunaGec();
  const sohbet = sohbetAlaniGetir();
  const sirketId = $('#soru-sirket').value || null;
  const sirket = tumSirketler.find(s => s.id === sirketId);
  const kaynak = $('#soru-kaynak').value;
  const gizlilik = $('#soru-form').dataset.gizlilik || 'genel';

  // Etiketler formu SIFIRLAMADAN ÖNCE kopyalanır: kutu artık soru gönderilir
  // gönderilmez boşaltıldığı için seciliEtiketler o noktada temizlenmiş oluyor.
  const etiketIdleri = seciliEtiketler.map(t => t.id);

  const metaParcalari = [];
  if (sirket) metaParcalari.push(kacir(sirket.ad));
  if (seciliEtiketler.length) metaParcalari.push(seciliEtiketler.map(t => `#${kacir(t.ad)}`).join(' '));

  // Geçici blok: soru id'si henüz yok, cevap gelince gerçek id'ye taşınır.
  const gecici = document.createElement('div');
  gecici.className = 'ds-sohbet-blok';
  gecici.innerHTML = kullaniciMesaji(metin, metaParcalari.join(' · ')) + yaziyorMesaji();
  sohbet.appendChild(gecici);
  dasi.gec('thinking');
  yaziyorAvatariCanlandir(gecici, 'thinking');
  // Kutu ve etiket önerisi satırı BURADA temizlenir, cevap geldiğinde değil.
  // Cevaba bırakılınca giriş kutusu araştırma boyunca dolu ve yüksek kalıyor,
  // cevap gelince bir anda kısalıp sohbet alanını sıçratıyordu.
  formSifirla();
  mesajBasinaKaydir(gecici.firstElementChild);

  // Mock servis ağa hiç çıkmadığı için çevrimdışıyken de başarılı dönüyordu;
  // gerçek davranışı taklit etmek üzere bağlantı burada kontrol ediliyor.
  // Gerçek API'ye geçildiğinde bu kontrol zararsız bir ön eleme olarak kalır.
  const sonuc = navigator.onLine
    ? await guvenli(() => postSoru({
        metin,
        sirket_id: sirketId,
        tag_id: etiketIdleri,
        gizlilik_sinifi: gizlilik,
        kaynak_tercihi: kaynak
      }), { mesaj: 'Soru gönderilemedi.' })
    : null;

  gecici.querySelector('#yaziyor')?.remove();

  if (!sonuc) {
    // Ağ sorunu ile sunucu hatasını ayırıyoruz: "tekrar dene" demek yerine
    // kullanıcıya neyi kontrol edeceğini söylemek gerekiyor.
    const hataMetni = navigator.onLine
      ? dasi.mesaj('error')
      : 'Bağlantı kurulamadı. İnternet bağlantını kontrol edip tekrar dene.';
    dasi.gec('error', { mesaj: hataMetni });

    // Diğer akışlardaki ritim: önce Dasi'nin tepkisi görülür, sonra sözü gelir.
    gecici.insertAdjacentHTML('beforeend', yaziyorMesaji());
    const hataMedya = yaziyorAvatariCanlandir(gecici, 'error');
    mesajBasinaKaydir(gecici.lastElementChild);
    await birTurBekle(hataMedya);
    gecici.querySelector('#yaziyor')?.remove();

    gecici.insertAdjacentHTML('beforeend', dasiMesaji(
      `<div class="ds-balon-metin">${kacir(hataMetni)}</div>
       <div class="ds-satir-aksiyon">
         <button class="ds-btn kucuk" data-tekrar-dene="${kacir(metin)}">${ikon('refresh')}Tekrar dene</button>
       </div>`, { sinif: 'hata' }));
    sonBalonuDaktiloEt(gecici);
    mesajBasinaKaydir(gecici.lastElementChild);
    return;
  }

  aktifSoru = sonuc;
  gecici.dataset.soruBlok = sonuc.id;      // blok artık bu soruya bağlı
  const cevap = sonuc.cevaplar[0];
  const bulunamadi = cevap.bulunamadi;
  dasi.gec(bulunamadi ? 'not-found' : 'answering');

  if (bulunamadi) {
    // 14 §2 / Vizyon İlke #1 — uydurmaz, dürüstçe söyler ve yönlendirir
    gecici.insertAdjacentHTML('beforeend', dasiMesaji(
      `<div class="ds-balon-metin">${kacir(dasi.mesaj('not-found'))} İstersen güvenilir kaynaklarda derin araştırma yapabilirim ya da soruyu uzman havuzuna yönlendirebilirim.</div>`,
      { sinif: 'uyari' }));
  }
  gecici.insertAdjacentHTML('beforeend', cevapBalonu(cevap, sonuc));
  cevapAvatariCanlandir(gecici, bulunamadi ? 'not-found' : 'answering');
  sonBalonuDaktiloEt(gecici);
  mesajBasinaKaydir(gecici.lastElementChild);
  sayaclariYenile();

  // Derin araştırma modu açıksa cevaba zincirlenir: hızlı cevap gösterilir,
  // hemen ardından derin araştırma aynı bloğa eklenir. Mod tek seferliktir —
  // pahalı bir işlem, kullanıcı bir sonraki soruda farkında olmadan tetiklememeli.
  if (derinMod) {
    derinModuKapat();
    await derinArastirmaYap(sonuc.id, null);
    return;
  }

  // 14 §5: cevap sunulduktan sonra Dasi yeniden dinlemeye döner
  setTimeout(() => { if (dasi.durum === 'answering') dasi.gec('listening', { mesaj: null }); }, 2200);
}

function derinModuKapat() {
  derinMod = false;
  const btn = $('#derin-mod');
  if (!btn) return;
  btn.classList.remove('acik');
  btn.setAttribute('aria-pressed', 'false');
}

/**
 * Yalnızca ilgili sorunun bloğunu yeniden çizer — sohbetin geri kalanı korunur.
 * @param {string} [soruId] varsayılan: aktif soru
 */
async function soruyuYenidenCiz(soruId = aktifSoru?.id) {
  if (!soruId) return;
  const guncel = await getSoru(soruId);
  if (!guncel) return;
  if (aktifSoru?.id === soruId) aktifSoru = guncel;

  const blok = soruBlokGetir(soruId);
  blok.innerHTML = kullaniciMesaji(guncel.metin) +
    guncel.cevaplar.map(c => cevapBalonu(c, guncel)).join('');
  mesajBasinaKaydir(blok.lastElementChild);
}

function formSifirla() {
  $('#soru-metin').value = '';
  $('#gonder-btn').disabled = true;
  seciliEtiketler = [];
  $('#soru-etiket').value = '';
  // Bekleyen ve uçmakta olan öneri isteklerini iptal et — ikisi de sıfırlamadan
  // sonra öneri satırını geri açıp kutunun yüksekliğini oynatıyor.
  clearTimeout(oneriZamanlayici);
  oneriNesli++;
  $('#etiket-onerileri').classList.add('ds-gizle');
  etiketSeciciGuncelle();
}

/**
 * Etiket seçme modalı — çoklu seçim, renkli ızgara.
 *
 * Neden ayrı: acilirYap tek değerli bir <select> aynası; etiketlerde ise
 * birden fazla seçim var ve seçim durumu sayfadaki seciliEtiketler dizisinde
 * duruyor. Bileşeni çoklu seçime zorlamak yerine tetiği ondan alıp ('ozel'
 * kipi) listeyi burada kuruyoruz.
 *
 * Renkler Sorular ekranıyla AYNI kuraldan geliyor: etiketin havuzdaki sırası
 * mod 8. Böylece bir etiket uygulamanın her yerinde aynı renkte görünüyor.
 */
function etiketModaliAc() {
  const m = modal({
    baslik: 'Etiket seç',
    genislik: '820px',
    sinif: 'ds-modal-secim ds-modal-etiket',
    govde: `<div class="ds-secim-arama">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
              <input class="ds-secim-ara" type="text" autocomplete="off"
                placeholder="Etiket ara…" aria-label="Etiket ara">
            </div>
            <div class="ds-secim-sayac" aria-live="polite"></div>
            <div class="ds-etiket-izgara" role="listbox" aria-multiselectable="true"></div>`
  });

  const ara   = m.el.querySelector('.ds-secim-ara');
  const sayac = m.el.querySelector('.ds-secim-sayac');
  const izgara = m.el.querySelector('.ds-etiket-izgara');

  const ciz = () => {
    const q = ara.value.trim().toLocaleLowerCase('tr-TR');
    const liste = tumEtiketler.filter(t => !q || t.ad.toLocaleLowerCase('tr-TR').includes(q));
    izgara.innerHTML = liste.length ? liste.map(t => {
      const sira = Math.max(0, tumEtiketler.findIndex(x => x.id === t.id));
      const secili = seciliEtiketler.some(x => x.id === t.id);
      return `<button type="button" role="option" aria-selected="${secili}"
        class="ds-etiket-sec ds-etiket-renk-${sira % 8}${secili ? ' secili' : ''}"
        data-etiket="${kacir(t.id)}">
        <span>${kacir(t.ad)}</span>
        ${secili ? ikon('check') : ''}
      </button>`;
    }).join('') : `<div class="ds-secim-bos">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <p>Eşleşen etiket yok</p><span>Arama terimini kısaltmayı dene.</span>
      </div>`;
    sayac.textContent = seciliEtiketler.length ? `${seciliEtiketler.length} seçili` : '';
    sayac.hidden = !seciliEtiketler.length;
  };
  ciz();

  ara.addEventListener('input', ciz);

  // Modal AÇIK KALIR: çoklu seçimde her tıklamada kapanmak akışı bozuyor.
  izgara.addEventListener('click', e => {
    const btn = e.target.closest('[data-etiket]');
    if (!btn) return;
    const id = btn.dataset.etiket;
    const idx = seciliEtiketler.findIndex(x => x.id === id);
    if (idx >= 0) seciliEtiketler.splice(idx, 1);
    else {
      const t = tumEtiketler.find(x => x.id === id);
      if (t) seciliEtiketler.push(t);
    }
    etiketSeciciGuncelle();
    etiketOnerileriniGoster($('#soru-metin').value);   // öneri satırındaki tikler de güncellensin
    ciz();
  });

  return m;
}

function etiketSeciciGuncelle() {
  const el = $('#sec-etiket');
  el.classList.toggle('dolu', seciliEtiketler.length > 0);
  const sel = $('#soru-etiket');
  sel.options[0].textContent = seciliEtiketler.length
    ? `${seciliEtiketler.length} etiket seçili`
    : 'Etiket Seç';
}

/** Tag önerisi — FR-1. Motor api-client.js'te (oneriEtiketler), UI'da değil. */
async function etiketOnerileriniGoster(metin) {
  const kutu = $('#etiket-onerileri');
  const nesil = ++oneriNesli;
  if (metin.trim().length < 8) { kutu.classList.add('ds-gizle'); return; }
  const oneriler = await oneriEtiketler({ metin });
  if (nesil !== oneriNesli) return;                 // form sıfırlandı / yeni istek geldi
  if (!oneriler.length) { kutu.classList.add('ds-gizle'); return; }
  kutu.innerHTML = `<span class="ds-kucuk ds-soluk">${ikon('sparkles')} Önerilen etiketler:</span>
    ${oneriler.map(t => {
      const secili = seciliEtiketler.some(x => x.id === t.id);
      return `<button class="ds-btn kucuk ${secili ? 'birincil' : ''}" data-oneri="${t.id}">
        ${secili ? ikon('check') : ikon('plus')}${kacir(t.ad)}</button>`;
    }).join('')}
    <span class="ds-kucuk ds-soluk">— düzenleyebilirsin</span>`;
  kutu.classList.remove('ds-gizle');
}

function gizlilikSecimiAc() {
  const kutu = $('#gizlilik-secim');
  const mevcut = $('#soru-form').dataset.gizlilik || 'genel';
  kutu.innerHTML = `<div class="ds-kart" style="padding:14px">
    <div class="ds-kucuk ds-soluk" style="margin-bottom:9px">
      ${ikon('shield')} Gizlilik sınıfı (04-KVKK §3) — sistem otomatik önerir, sen değiştirebilirsin.
      <strong>Prototipte otomatik PII tespiti yoktur</strong>, sınıf elle seçilir.</div>
    <div class="ds-satiraralik">
      ${GIZLILIK_SINIFLARI.map(g => `
        <button class="ds-btn kucuk ${g.id === mevcut ? 'birincil' : ''}" data-gizlilik-sec="${g.id}"
          title="${kacir(g.aciklama)}">${kacir(g.ad)}</button>`).join('')}
    </div></div>`;
  kutu.classList.toggle('ds-gizle');
}

/* ═══ Olay bağlama ════════════════════════════════════════════════════════ */

function olaylariBagla() {
  const metinEl = $('#soru-metin');
  const gonderBtn = $('#gonder-btn');

  metinEl.addEventListener('input', () => {
    gonderBtn.disabled = !metinEl.value.trim();
    if (metinEl.value.trim()) dasi.gec('listening', { mesaj: null });
    clearTimeout(oneriZamanlayici);
    oneriZamanlayici = setTimeout(() => etiketOnerileriniGoster(metinEl.value), 420);
  });

  metinEl.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && metinEl.value.trim()) {
      e.preventDefault();
      $('#soru-form').requestSubmit();
    }
  });

  $('#soru-form').addEventListener('submit', async e => {
    e.preventDefault();
    const metin = metinEl.value.trim();
    if (!metin) return;
    await butonlaCalis(gonderBtn, () => soruGonder(metin));
  });

  $('#soru-sirket').addEventListener('change', e => {
    $('#sec-sirket').classList.toggle('dolu', !!e.target.value);
  });

  $('#soru-etiket').addEventListener('change', e => {
    const id = e.target.value;
    if (!id) return;
    const t = tumEtiketler.find(x => x.id === id);
    if (t && !seciliEtiketler.some(x => x.id === id)) seciliEtiketler.push(t);
    e.target.value = '';
    etiketSeciciGuncelle();
    etiketOnerileriniGoster(metinEl.value);
  });

  $('[data-gizlilik]').addEventListener('click', gizlilikSecimiAc);

  // Derin Araştırma modu. Sorudan ÖNCE açılabilir — eski chip'in "önce bir soru
  // sor" hatası böylece tamamen ortadan kalkıyor.
  const derinBtn = $('#derin-mod');
  derinBtn.addEventListener('click', () => {
    derinMod = !derinMod;
    derinBtn.classList.toggle('acik', derinMod);
    derinBtn.setAttribute('aria-pressed', String(derinMod));
    toast(derinMod
      ? 'Derin araştırma açık — cevap güvenilir kaynaklarda ayrıca araştırılacak.'
      : 'Derin araştırma kapandı.');
    metinEl.focus({ preventScroll: true });
  });

  // Tüm delege edilmiş tıklamalar
  document.addEventListener('click', async e => {
    const t = e.target;

    // Başlatıcı soru: kutuya TAM soru düşer, imleç sonda, gönder butonu açılır.
    // Kullanıcı ya olduğu gibi gönderir ya da üzerine yazarak düzenler.
    const bas = t.closest('[data-baslatici]');
    if (bas) {
      const secilen = baslaticilar[+bas.dataset.baslatici];
      if (!secilen) return;
      metinEl.value = secilen.metin;
      metinEl.focus({ preventScroll: true });
      metinEl.setSelectionRange(secilen.metin.length, secilen.metin.length);
      metinEl.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    // Etiket önerisi seç/kaldır
    const oneri = t.closest('[data-oneri]');
    if (oneri) {
      const id = oneri.dataset.oneri;
      const idx = seciliEtiketler.findIndex(x => x.id === id);
      if (idx >= 0) seciliEtiketler.splice(idx, 1);
      else {
        const tag = tumEtiketler.find(x => x.id === id);
        if (tag) seciliEtiketler.push(tag);
      }
      etiketSeciciGuncelle();
      return etiketOnerileriniGoster(metinEl.value);
    }

    // Gizlilik sınıfı
    const gs = t.closest('[data-gizlilik-sec]');
    if (gs) {
      $('#soru-form').dataset.gizlilik = gs.dataset.gizlilikSec;
      gizlilikSecimiAc();
      const g = GIZLILIK_SINIFLARI.find(x => x.id === gs.dataset.gizlilikSec);
      toast(`Gizlilik sınıfı: ${g.ad}`);
      return;
    }

    // Yeterli
    const yeterli = t.closest('[data-yeterli]');
    if (yeterli) return butonlaCalis(yeterli, async () => {
      const r = await guvenli(() => degerlendirCevap(yeterli.dataset.yeterli, { yeterli: true }),
        { mesaj: 'Değerlendirme kaydedilemedi.' });
      if (!r) return;
      dasi.gec('success');
      sayaclariYenile();
      // Önce blok yeniden çizilir (karar düğmeleri kalkar, "Çözüldü" rozeti
      // gelir); kapanış mesajı ondan SONRA eklenir, yoksa yeniden çizim onu siler.
      await soruyuYenidenCiz(r.soru.id);

      // Eskalasyondaki ritmin aynısı: önce Dasi'nin tepki verdiği görülür,
      // sonra sözü gelir. Toast kaldırıldı — aynı bilgiyi hem baloncukta hem
      // köşede söylemek gereksiz tekrardı.
      const blok = soruBlokGetir(r.soru.id);
      blok.insertAdjacentHTML('beforeend', yaziyorMesaji());
      const basariMedya = yaziyorAvatariCanlandir(blok, 'success');
      mesajBasinaKaydir(blok.lastElementChild);
      await birTurBekle(basariMedya);
      blok.querySelector('#yaziyor')?.remove();

      blok.insertAdjacentHTML('beforeend', dasiMesaji(
        `<div class="ds-balon-metin">${kacir(dasi.mesaj('success'))} Başka bir konuda yardımcı olabilir miyim?</div>
         <div class="ds-satir-aksiyon">
           <button class="ds-btn kucuk" data-yeni-soru>${ikon('sparkle')}Yeni soru sor</button>
         </div>`));
      sonBalonuDaktiloEt(blok);
      mesajBasinaKaydir(blok.lastElementChild);
    });

    // Hata mesajındaki tekrar deneme: soruyu kutuya geri koyar. Doğrudan
    // yeniden göndermiyoruz — gönderim sırasında şirket/etiket seçimi de
    // temizlendiği için sessizce eksik bir istek gitmiş olurdu.
    const tekrar = t.closest('[data-tekrar-dene]');
    if (tekrar) {
      const metinEl = $('#soru-metin');
      metinEl.value = tekrar.dataset.tekrarDene;
      metinEl.dispatchEvent(new Event('input', { bubbles: true }));
      metinEl.focus();
      metinEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    // Kapanış mesajındaki davet: giriş kutusuna odaklan, kullanıcı aşağı
    // inip kutuyu aramasın.
    if (t.closest('[data-yeni-soru]')) {
      const metin = $('#soru-metin');
      metin.focus();
      metin.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    // Yetersiz → eskalasyon
    const yetersiz = t.closest('[data-yetersiz]') || t.closest('[data-eskale]');
    if (yetersiz) return butonlaCalis(yetersiz, async () => {
      const cid = yetersiz.dataset.yetersiz || yetersiz.dataset.eskale;

      // Yönlendirme anında önce Dasi'nin çalıştığı gösterilir, sonuç sonra
      // söylenir — soru akışındaki thinking→cevap ritminin aynısı. Yazıyor
      // göstergesi mevcut bloğa basılır; soru id'si henüz elimizde yok, o
      // yüzden blok butonun kendisinden bulunuyor.
      const calismaBlogu = yetersiz.closest('.ds-sohbet-blok');
      dasi.gec('expert-help');
      let eskalasyonMedya = null;
      if (calismaBlogu) {
        calismaBlogu.insertAdjacentHTML('beforeend', yaziyorMesaji());
        eskalasyonMedya = yaziyorAvatariCanlandir(calismaBlogu, 'expert-help');
        mesajBasinaKaydir(calismaBlogu.lastElementChild);
      }

      // API 160 ms'de dönüyor; animasyon en az bir tam tur atsın diye beklemeyi
      // UI tarafında uzatıyoruz. Süre klibin kendisinden okunuyor — sabit sayı
      // yazınca video yenilendiğinde yarıda kesiliyordu. degerlendirCevap
      // "Çözüldü" için de kullanıldığından gecikmeyi servise koymak yanlış olurdu.
      const [r] = await Promise.all([
        guvenli(() => degerlendirCevap(cid, { yeterli: false }),
          { mesaj: 'Eskalasyon yapılamadı.' }),
        birTurBekle(eskalasyonMedya)
      ]);
      calismaBlogu?.querySelector('#yaziyor')?.remove();
      if (!r) return;
      await soruyuYenidenCiz(r.soru.id);
      const blok = soruBlokGetir(r.soru.id);
      blok.insertAdjacentHTML('beforeend', dasiMesaji(
        `<div class="ds-balon-metin">${kacir(dasi.mesaj('expert-help'))} Soru ortak eskalasyon havuzuna düştü — havuzdaki uzmanlardan biri (kişiye atanmadan) devralacak.</div>
         <div class="ds-satir-aksiyon"><a class="ds-btn kucuk" href="havuz.html">${ikon('inbox')}Havuzu gör</a></div>`));
      sonBalonuDaktiloEt(blok);
      mesajBasinaKaydir(blok.lastElementChild);
      sayaclariYenile();
    });

    // Derin Araştırma
    const derin = t.closest('[data-derin]');
    if (derin) return derinArastirmaYap(derin.dataset.derin, derin);

    // FR-7 doğrulama
    const dogrula = t.closest('[data-dogrula]');
    if (dogrula) return butonlaCalis(dogrula, async () => {
      const r = await guvenli(() => dogrulaCevap(dogrula.dataset.dogrula),
        { mesaj: 'Doğrulama yapılamadı.' });
      if (!r) return;
      toast('Cevap doğrulanmış (verified) statüsüne yükseltildi.', 'olumlu');
      const blk = dogrula.closest('[data-soru-blok]');
      await soruyuYenidenCiz(blk?.dataset.soruBlok);
    });
  });
}

async function derinArastirmaYap(soruId, btn) {
  const blok = soruBlokGetir(soruId);
  dasi.gec('deep-research');
  blok.insertAdjacentHTML('beforeend', dasiMesaji(
    `<div class="ds-balon-metin">${kacir(dasi.mesaj('deep-research'))}</div>
     <span class="ds-yaziyor"><span></span><span></span><span></span></span>`, { id: 'yaziyor' }));
  yaziyorAvatariCanlandir(blok, 'deep-research');
  mesajBasinaKaydir(blok.lastElementChild);

  const cevap = await butonlaCalis(btn, () => guvenli(() => postDerinArastirma(soruId),
    { mesaj: 'Derin Araştırma tamamlanamadı.' }));
  blok.querySelector('#yaziyor')?.remove();

  if (!cevap) { dasi.gec('error'); return; }
  dasi.gec('answering');
  await soruyuYenidenCiz(soruId);
  cevapAvatariCanlandir(soruBlokGetir(soruId), 'answering');
  soruBlokGetir(soruId).insertAdjacentHTML('beforeend', bilgiKutu(
    'Derin Araştırma sonucu doğrulanmamış (verified: false) olarak kaydedildi. Bir Bilgi Uzmanı inceleyip onaylarsa doğrulanmış statüsüne yükselir.'));
  sayaclariYenile();
}

/* ═══ Başlangıç ═══════════════════════════════════════════════════════════ */

(async function baslat() {
  const gomulu = new URLSearchParams(location.search).get('gomulu') === '1';
  document.body.dataset.sayfa = 'dasi';
  if (gomulu) document.body.dataset.dasiGomulu = '1';

  const { kullanici, erisimYok } = await iskeletKur({ sayfaAdi: 'Dasi' });
  if (erisimYok) return;
  pwaKur();

  // Bu ekran viewport'a sığdırılır (ilk açılışta kaydırma yok).
  // Ölçekleme CSS'te body[data-sayfa="dasi"] altındaki yükseklik kırılma
  // noktalarıyla yapılır — JS yalnızca işareti koyar.
  html('#ds-icerik', heroHTML(kullanici) + girisHTML() +
    '<div id="oneri-alani" style="margin-top:8px"></div>');

  dasi = new Dasi($('#dasi-gorsel'), {
    durumYazisi: $('#dasi-durum'),
    baslangic: 'idle',
    // Hero yalnızca "Dasi burada" hissini veren nötr loop'u oynatır. Araştırma
    // animasyonu sohbetteki yazıyor göstergesinin avatarında — kullanıcı soru
    // sorduğunda gözü orada oluyor, hero zaten yukarı kayıp görünmez oluyor.
    videoDurumlari: ['idle', 'welcome', 'listening']
  });

  // Option'lar aşağıda ASYNC ekleniyor; bileşen select'i gözlemlediği için
  // sonradan gelenler kendiliğinden listeye düşüyor, sıralama derdi yok.
  //
  // Şirket ve etiket modal kipinde: bu listeler zamanla yüzlerce kayda çıkacak,
  // tetiğin altına açılan panel o boyutta kullanılmaz. Kaynak tercihi ise 4
  // sabit seçenek — onun için modal fazla ağır kaçar, panel kalıyor.
  acilirYap($('#soru-sirket'), { kip: 'modal', baslik: 'Şirket seç' });
  acilirYap($('#soru-etiket'), { kip: 'ozel', acFn: etiketModaliAc });
  acilirYap($('#soru-kaynak'), {
    baslik: 'Cevap hangi kaynaklardan üretilsin?',
    zenginSatir: true
  });

  // 14 §5: IDLE → WELCOME
  setTimeout(() => dasi.gec('welcome'), 400);
  setTimeout(() => dasi.gec('listening', { mesaj: 'Sorunu yazmanı bekliyorum.' }), 2600);

  await guvenli(async () => {
    [tumEtiketler, tumSirketler] = await Promise.all([
      getEtiketler({ durum: 'aktif' }), getSirketler()
    ]);

    const sSel = $('#soru-sirket');
    for (const s of tumSirketler) {
      sSel.insertAdjacentHTML('beforeend',
        `<option value="${kacir(s.id)}">${kacir(s.ad)}</option>`);
    }
    const eSel = $('#soru-etiket');
    for (const t of tumEtiketler) {
      eSel.insertAdjacentHTML('beforeend',
        `<option value="${kacir(t.id)}">${kacir(t.ad)}</option>`);
    }

    html('#oneri-alani', await onerilerHTML() + kesifHTML());
  }, { mesaj: 'Sayfa verileri yüklenemedi.' });

  // Başlatıcılar ayrı yükleniyor: gerçek sorular servisten geliyor ama satırın
  // boş kalması karşılamayı bozmaz, o yüzden ana veri yüklemesini bekletmiyor.
  baslaticilar = await baslaticiGetir();
  html('#baslatici-satiri', baslaticilarHTML(baslaticilar));

  olaylariBagla();
  // Gömülü sohbetten başka bir uygulama ekranı açılırsa küçük iframe içinde
  // gezinmek yerine asıl pencere o ekrana geçer.
  if (gomulu) {
    document.addEventListener('click', e => {
      const bag = e.target.closest('a[href]');
      if (!bag || bag.target === '_blank') return;
      const url = new URL(bag.href, location.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      window.parent.location.href = url.href;
    });
  }
  $('#soru-metin').focus({ preventScroll: true });
})();
