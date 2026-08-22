// pages/dasi.js — Dasi: sohbet merkezli karşılama ekranı
// Referans: ornek-tasarim.png (bu ekranın birebir karşılığı)
// Aşama 1 (12-build-plani) + 03 §10 (Dasi arayüzü) + 14 (durum makinesi)
// Veri erişimi: SADECE api-client.js (Kural 1)

import { iskeletKur, sayaclariYenile, pwaKur, mevcutKullanici } from '../app-shell.js';
import {
  getEtiketler, getSirketler, oneriEtiketler, postSoru, getSoru,
  degerlendirCevap, postDerinArastirma, postGeribildirim, postFlag,
  getKBKayitlari, postKBOnerisi, dogrulaCevap
} from '../api-client.js';
import { Dasi, medyaYaz } from '../dasi.js';
import { GIZLILIK_SINIFLARI, UYGULAMA, DASI_ASSETLERI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, kisalt, rozet, verifiedRozet, etiketler as etiketlerHTML,
  gizlilikRozet, maskeliNot, toast, guvenli, butonlaCalis, metinSor, onayla, modal,
  tarihSaat, bilgiKutu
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

// Hızlı aksiyon chip'leri — referans tasarımdaki 5 chip + 6. kart (Bilgi Bankası).
// Her chip'in GÖRÜNÜR bir etkisi olmalı; yalnızca odak veren chip "çalışmıyor"
// izlenimi verir (denetimde tespit edildi, bkz. NOTLAR.md V26).
const HIZLI_AKSIYONLAR = [
  { ad: 'Mevzuat sor',         ikon: 'scale',    renk: 'i-mavi',
    metin: 'Mevzuat sorusu: ', ipucu: 'Genel mevzuat sorusu yaz — şirket seçmene gerek yok.' },
  { ad: 'Şirket hakkında sor', ikon: 'building', renk: 'i-yesil',
    metin: '', sirketAc: true, ipucu: 'Önce şirketi seç, sonra sorunu yaz.' },
  { ad: 'Nasıl yapılır?',      ikon: 'bolt',     renk: 'i-mor',
    metin: 'Nasıl yapılır: ',  ipucu: 'Süreç/operasyon sorusu.' },
  { ad: 'Mevzuat bülteni',     ikon: 'receipt',  renk: 'i-turuncu', yol: 'bulten.html' },
  { ad: 'Derin araştırma',     ikon: 'search',   renk: 'i-mavi',    derin: true },
  { ad: 'Bilgi Bankası',       ikon: 'book',     renk: 'i-yesil',   yol: 'bilgi-bankasi.html' }
];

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

function girisHTML() {
  // Etiket bir <span>'e sarılır: chip'ler satırı eşit bölüştüğünde uzun
  // etiketlerin taşmadan kısaltılabilmesi için gerekli.
  const chipler = HIZLI_AKSIYONLAR.map((a, i) => {
    const ic = `${ikon(a.ikon)}<span class="ds-chip-ad">${kacir(a.ad)}</span>`;
    const baslik = kacir(a.ipucu || a.ad);
    return a.yol
      ? `<a class="ds-chip ${a.renk}" href="${a.yol}" title="${baslik}">${ic}</a>`
      : `<button class="ds-chip ${a.renk}" data-hizli="${i}" title="${baslik}">${ic}</button>`;
  }).join('');

  return `<div class="ds-chipler">${chipler}</div>
  <form class="ds-giris" id="soru-form" autocomplete="off">
    <textarea class="ds-giris-alan" id="soru-metin" rows="3"
      placeholder="${kacir(UYGULAMA.asistanAdi)}'ye bir şey sor..."
      aria-label="Sorunuz"></textarea>
    <div class="ds-giris-alt">
      <button type="button" class="ds-ekle-btn" data-gizlilik
        title="Gizlilik sınıfı seç (KVKK)">${ikon('plus')}</button>

      <label class="ds-secici" id="sec-sirket">
        ${ikon('building')}
        <select id="soru-sirket" aria-label="Şirket seç">
          <option value="">Şirket Seç</option>
        </select>
      </label>

      <label class="ds-secici" id="sec-etiket">
        ${ikon('tag')}
        <select id="soru-etiket" aria-label="Etiket seç">
          <option value="">Etiket Seç</option>
        </select>
      </label>

      <span class="ds-giris-ayirici" aria-hidden="true"></span>

      <label class="ds-secici" id="sec-kaynak">
        ${ikon('shield')}
        <select id="soru-kaynak" aria-label="Kaynak tercihi">
          <option value="resmi_mevzuat">Kaynak: Resmi Mevzuat</option>
          <option value="kurum_duyurusu">Kaynak: Kurum Duyurusu</option>
          <option value="ictihat">Kaynak: İçtihat</option>
          <option value="tum_kaynaklar">Kaynak: Tüm Kaynaklar</option>
        </select>
      </label>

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

function dasiMesaji(icerik, { sinif = '', id = '', buyukAvatar = false } = {}) {
  return `<div class="ds-mesaj ds-mesaj-dasi" ${id ? `id="${id}"` : ''}>
    <div class="ds-mesaj-avatar ${buyukAvatar ? 'ds-avatar-buyuk' : ''}">
      <img src="${dasi.gorsel()}" alt="Dasi"></div>
    <div class="ds-balon ${sinif}">${icerik}</div>
  </div>`;
}

function yaziyorMesaji() {
  return dasiMesaji('<span class="ds-yaziyor"><span></span><span></span><span></span></span>',
    { id: 'yaziyor', buyukAvatar: true });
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
function cevapAvatariCanlandir(blok, durum) {
  const avatarlar = blok.querySelectorAll('.ds-mesaj-dasi .ds-mesaj-avatar');
  const avatar = avatarlar[avatarlar.length - 1];
  if (avatar) medyaYaz(avatar, DASI_ASSETLERI[durum], durum);
}

function yaziyorAvatariCanlandir(kap, durum) {
  const avatar = kap.querySelector('#yaziyor .ds-mesaj-avatar');
  if (!avatar) return;
  medyaYaz(avatar, DASI_ASSETLERI[durum], durum);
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
  const aksiyonlar = [];
  if (bulunamadi) {
    aksiyonlar.push(`<button class="ds-btn birincil kucuk" data-derin="${soru.id}">${ikon('search')}Derin Araştırma yap</button>`);
    aksiyonlar.push(`<button class="ds-btn kucuk" data-eskale="${cevap.id}">${ikon('inbox')}Uzmana yönlendir</button>`);
  } else if (!cevap.degerlendirme) {
    aksiyonlar.push(`<button class="ds-btn olumlu kucuk" data-yeterli="${cevap.id}">${ikon('check')}Yeterli</button>`);
    aksiyonlar.push(`<button class="ds-btn olumsuz kucuk" data-yetersiz="${cevap.id}">${ikon('x')}Yetersiz</button>`);
  }
  // PRD §4.4: verified olsun olmasın her cevaba onay/red
  // Geribildirim sayaçları ve kullanıcının kendi işareti görünür olmalı —
  // yalnızca toast göstermek "kaydedildi mi?" sorusunu havada bırakıyordu.
  const gb = cevap.geribildirimler || [];
  const gbOnay = gb.filter(g => g.deger === 'onay').length;
  const gbRed = gb.filter(g => g.deger === 'red').length;
  const benimId = mevcutKullanici()?.id;
  const benim = gb.find(g => g.kullanici_id === benimId)?.deger || null;
  aksiyonlar.push(`<button class="ds-btn kucuk ${benim === 'onay' ? 'olumlu' : 'sade'}"
    data-gb-onay="${cevap.id}" title="Cevabı onayla">${ikon('thumbup')}${gbOnay || ''}</button>`);
  aksiyonlar.push(`<button class="ds-btn kucuk ${benim === 'red' ? 'olumsuz' : 'sade'}"
    data-gb-red="${cevap.id}" title="Cevabı reddet">${ikon('thumbdown')}${gbRed || ''}</button>`);
  // FR-7: Bilgi Uzmanı AI cevabını verified'a yükseltir
  if (!cevap.verified && !uzman && mevcutKullanici()?.rol === 'bilgi_uzmani') {
    aksiyonlar.push(`<button class="ds-btn kucuk" data-dogrula="${cevap.id}">${ikon('verify')}Doğrulanmış yap</button>`);
  }
  aksiyonlar.push(`<button class="ds-btn sade kucuk" data-flag-cevap="${cevap.id}" title="Bu bilgiyi raporla">${ikon('flag')}</button>`);

  return dasiMesaji(`
    <div class="ds-satiraralik" style="margin-bottom:8px">
      ${tipRozet}${verifiedRozet(cevap.verified)}
      ${cevap.degerlendirme ? rozet(cevap.degerlendirme === 'yeterli' ? 'cozuldu' : 'eskale_edildi') : ''}
    </div>
    <div class="ds-balon-metin">${kacir(cevap.metin)}</div>
    ${maskeliNot(cevap.maskeli)}
    ${kaynaklar}${uyarilar}
    <div class="ds-satir-aksiyon">${aksiyonlar.join('')}</div>`,
    { sinif: bulunamadi ? 'uyari' : '', buyukAvatar: true });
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
  gecici.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  const sonuc = await guvenli(() => postSoru({
    metin,
    sirket_id: sirketId,
    tag_id: etiketIdleri,
    gizlilik_sinifi: gizlilik,
    kaynak_tercihi: kaynak
  }), { mesaj: 'Soru gönderilemedi.' });

  gecici.querySelector('#yaziyor')?.remove();

  if (!sonuc) {
    dasi.gec('error');
    gecici.insertAdjacentHTML('beforeend',
      dasiMesaji(`<div class="ds-balon-metin">${kacir(dasi.mesaj('error'))}</div>`, { sinif: 'hata' }));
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
  gecici.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  sayaclariYenile();
  // 14 §5: cevap sunulduktan sonra Dasi yeniden dinlemeye döner
  setTimeout(() => { if (dasi.durum === 'answering') dasi.gec('listening', { mesaj: null }); }, 2200);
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
  blok.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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

  // Tüm delege edilmiş tıklamalar
  document.addEventListener('click', async e => {
    const t = e.target;

    // Hızlı aksiyon chip'i
    const hizli = t.closest('[data-hizli]');
    if (hizli) {
      const a = HIZLI_AKSIYONLAR[+hizli.dataset.hizli];

      if (a.derin) {
        if (!aktifSoru) {
          toast('Derin Araştırma için önce bir soru sor.', 'hata');
          metinEl.focus({ preventScroll: true });
          return;
        }
        return derinArastirmaYap(aktifSoru.id, hizli);
      }

      // "Şirket hakkında sor": şirket seçicisini gerçekten aç. Önceki hâlde
      // odak hemen textarea'ya geri alınıyordu, yani chip hiçbir şey yapmıyordu.
      if (a.sirketAc) {
        const sel = $('#soru-sirket');
        sel.focus();
        // Chrome/Edge: açılır listeyi programatik olarak aç
        if (typeof sel.showPicker === 'function') {
          try { sel.showPicker(); } catch (e) { /* desteklenmiyorsa odak yeterli */ }
        }
        $('#sec-sirket').classList.add('vurgu');
        setTimeout(() => $('#sec-sirket')?.classList.remove('vurgu'), 1600);
        toast(a.ipucu);
        return;   // odağı textarea'ya ÇALMA
      }

      if (a.metin) {
        metinEl.value = a.metin;
        metinEl.focus({ preventScroll: true });
        metinEl.setSelectionRange(a.metin.length, a.metin.length);
        metinEl.dispatchEvent(new Event('input', { bubbles: true }));
        if (a.ipucu) toast(a.ipucu);
      }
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
      toast('Soru çözüldü olarak işaretlendi.', 'olumlu');
      await soruyuYenidenCiz(r.soru.id);
      kbOnerisiSor(r.soru, r.cevap);
      sayaclariYenile();
    });

    // Yetersiz → eskalasyon
    const yetersiz = t.closest('[data-yetersiz]') || t.closest('[data-eskale]');
    if (yetersiz) return butonlaCalis(yetersiz, async () => {
      const cid = yetersiz.dataset.yetersiz || yetersiz.dataset.eskale;
      const r = await guvenli(() => degerlendirCevap(cid, { yeterli: false }),
        { mesaj: 'Eskalasyon yapılamadı.' });
      if (!r) return;
      dasi.gec('expert-help');
      await soruyuYenidenCiz(r.soru.id);
      const blok = soruBlokGetir(r.soru.id);
      blok.insertAdjacentHTML('beforeend', dasiMesaji(
        `<div class="ds-balon-metin">${kacir(dasi.mesaj('expert-help'))} Soru ortak eskalasyon havuzuna düştü — havuzdaki uzmanlardan biri (kişiye atanmadan) devralacak.</div>
         <div class="ds-satir-aksiyon"><a class="ds-btn kucuk" href="havuz.html">${ikon('inbox')}Havuzu gör</a></div>`));
      blok.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      sayaclariYenile();
    });

    // Derin Araştırma
    const derin = t.closest('[data-derin]');
    if (derin) return derinArastirmaYap(derin.dataset.derin, derin);

    // Geribildirim onay/red
    const gbOnay = t.closest('[data-gb-onay]');
    const gbRed = t.closest('[data-gb-red]');
    if (gbOnay || gbRed) {
      const btn = gbOnay || gbRed;
      return butonlaCalis(btn, async () => {
        const r = await guvenli(() => postGeribildirim({
          hedef_tip: 'cevap',
          hedef_id: btn.dataset.gbOnay || btn.dataset.gbRed,
          deger: gbOnay ? 'onay' : 'red'
        }), { mesaj: 'Geribildirim kaydedilemedi.' });
        if (!r) return;
        toast(gbOnay ? 'Onay işareti kaydedildi.' : 'Red işareti kaydedildi.', 'olumlu');
        // Sayaç ve aktif durum görünsün diye bloğu yeniden çiz
        const blk = btn.closest('[data-soru-blok]');
        if (blk) await soruyuYenidenCiz(blk.dataset.soruBlok);
      });
    }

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

    // Flag
    const flag = t.closest('[data-flag-cevap]');
    if (flag) {
      const gerekce = await metinSor({
        baslik: 'Bu bilgiyi raporla',
        aciklama: 'Bilginin güncelliğini yitirdiğini veya hatalı olduğunu düşünüyorsan gerekçeni yaz. Rapor, Bilgi Uzmanı havuzuna gider (kişiye değil).',
        yerTutucu: 'Örn: SGK tavan tutarı 2026 için güncellenmiş olabilir.'
      });
      if (!gerekce) return;
      const r = await guvenli(() => postFlag({
        hedef_tip: 'cevap', hedef_id: flag.dataset.flagCevap, gerekce
      }), { mesaj: 'Rapor oluşturulamadı.' });
      if (r) {
        toast('Rapor Bilgi Uzmanı havuzuna iletildi.', 'olumlu');
        sayaclariYenile();
      }
      return;
    }
  });
}

async function derinArastirmaYap(soruId, btn) {
  const blok = soruBlokGetir(soruId);
  dasi.gec('deep-research');
  blok.insertAdjacentHTML('beforeend', dasiMesaji(
    `<div class="ds-balon-metin">${kacir(dasi.mesaj('deep-research'))}</div>
     <span class="ds-yaziyor"><span></span><span></span><span></span></span>`, { id: 'yaziyor' }));
  yaziyorAvatariCanlandir(blok, 'deep-research');
  blok.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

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

/** PRD §4.2 — çözülen sorunun KB'ye isteğe bağlı öneri olarak gönderilmesi */
async function kbOnerisiSor(soru, cevap) {
  const onay = await onayla({
    baslik: 'Bilgi Bankası\'na eklensin mi?',
    mesaj: 'Bu soru-cevabı kalıcı bir KB kaydı olarak önerebilirsin. Öneri, Bilgi Uzmanı havuzunun onay kuyruğuna gider — onaylanırsa sonraki sorularda kaynak olarak kullanılır.',
    onayMetni: 'Öneri olarak gönder'
  });
  if (!onay) return;

  const m = modal({
    baslik: 'KB kaydı önerisi',
    govde: `
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="kb-baslik">Başlık</label>
        <input class="ds-girdi" id="kb-baslik" value="${kacir(soru.metin)}">
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="kb-icerik">İçerik</label>
        <textarea class="ds-girdi" id="kb-icerik" rows="6">${kacir(cevap.metin)}</textarea>
        <div class="ds-ipucu">Kişisel veri içeren içerik, kalıcı kayda maskelenmiş olarak yazılır (KVKK FR-KVKK-4).</div>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn birincil" data-kb-gonder>Onay kuyruğuna gönder</button>`
  });

  m.el.addEventListener('click', async e => {
    if (!e.target.closest('[data-kb-gonder]')) return;
    const r = await guvenli(() => postKBOnerisi({
      soru_id: soru.id,
      baslik: $('#kb-baslik', m.el).value,
      icerik: $('#kb-icerik', m.el).value,
      tag_id: soru.tag_id || [],
      sirket_id: soru.sirket_id || null,
      gizlilik_sinifi: soru.gizlilik_sinifi || 'genel'
    }), { mesaj: 'KB önerisi gönderilemedi.' });
    if (r) {
      m.kapat();
      toast('Öneri onay kuyruğuna gönderildi.', 'olumlu');
      sayaclariYenile();
    }
  });
}

/* ═══ Başlangıç ═══════════════════════════════════════════════════════════ */

(async function baslat() {
  const { kullanici, erisimYok } = await iskeletKur({ sayfaAdi: 'Dasi' });
  if (erisimYok) return;
  pwaKur();

  // Bu ekran viewport'a sığdırılır (ilk açılışta kaydırma yok).
  // Ölçekleme CSS'te body[data-sayfa="dasi"] altındaki yükseklik kırılma
  // noktalarıyla yapılır — JS yalnızca işareti koyar.
  document.body.dataset.sayfa = 'dasi';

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

    html('#oneri-alani', await onerilerHTML());
  }, { mesaj: 'Sayfa verileri yüklenemedi.' });

  olaylariBagla();
  $('#soru-metin').focus({ preventScroll: true });
})();
