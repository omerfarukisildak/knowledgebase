// dasi.js — Dasi durum makinesi
//
// 14-dasi-etkilesim-sistemi.md §5:
//   IDLE → WELCOME → LISTENING → THINKING → ANSWERING → SUCCESS
//   THINKING → NOT_FOUND → EXPERT_HELP
//   THINKING → ERROR
//
// 14 §7: State MANTIĞI ilk turda da GERÇEK kurulur; farklılaşan tek şey her
// state'in görsel kalitesidir. Asset yolları config.js'teki DASI_ASSETLERI
// tablosunda — animasyonlar geldiğinde YALNIZCA o tablo değişir, bu dosyada
// ve sayfalarda hiçbir değişiklik gerekmez.
//
// Görsel katmanı iki kademeli: bir state'in video'su varsa <video>, yoksa
// <img> basılır. Video 404 verirse veya kullanıcı hareket azaltma istiyorsa
// otomatik olarak statik görsele düşülür — state mantığı hiçbir hâlde bozulmaz.

import { DASI_ASSETLERI } from './config.js';
import { $, kacir } from './ui.js';

export const DURUMLAR = Object.keys(DASI_ASSETLERI);

/** Geçerli geçişler — 14 §5. Tanımsız geçiş sessizce yoksayılmaz, loglanır. */
const GECISLER = {
  idle:            ['welcome', 'listening', 'thinking', 'error'],
  welcome:         ['listening', 'idle', 'thinking'],
  listening:       ['thinking', 'deep-research', 'idle', 'error'],
  thinking:        ['answering', 'not-found', 'error', 'deep-research'],
  'deep-research': ['answering', 'not-found', 'error'],
  answering:       ['success', 'listening', 'idle', 'thinking', 'expert-help'],
  success:         ['listening', 'idle'],
  'not-found':     ['expert-help', 'deep-research', 'listening', 'idle'],
  'expert-help':   ['idle', 'listening', 'success'],
  error:           ['listening', 'idle', 'thinking']
};

/**
 * Hareket azaltma tercihi — 07 §4. Video yerine poster gösterilir.
 * Kullanıcı tercihi oturum ortasında değişebildiği için her seferinde okunur.
 */
function hareketAzalt() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** Açılamayan video yolları — bir kez başarısız olan bir daha denenmez. */
const bozukVideolar = new Set();

/* ── Siyah zemin ayırma ────────────────────────────────────────────────────
   Bazı Dasi videoları arka planı kaldırılmış hâlde geliyor ama MP4/H.264 alpha
   kanalı taşımadığı için zemin SİYAH olarak kaydediliyor. Düz bir luma eşiği
   burada işe yaramaz: Dasi'nin yüz ekranı da siyah, eşikle silinince yüzünde
   delik açılıyor.

   Çözüm kenarlardan taşma dolgusu (flood fill): yalnızca kareye kenardan
   bağlı siyah bölge saydamlaştırılır. Yüz ekranı parlak kabuğun içine kapanmış
   olduğu için kenara bağlı değil, dolayısıyla korunur.

   Kare kare işlem gerektirdiği için <video> yerine <canvas> basılır; video
   gizli tutulup kaynak olarak kullanılır. */

const SIYAH_ESIGI = 42;      // bu lumanın altı zemin sayılır

/**
 * İşleme çözünürlüğü hedef boyuta göre seçilir. Taşma dolgusu kare kare
 * çalıştığı için maliyet piksel sayısıyla doğru orantılı: 46px'lik köşe
 * düğmesine 320² dolgu çalıştırmak, her sayfada boşa giden CPU demek.
 * Retina için hedefin iki katı yeterli.
 */
function ayirmaOlcusu(el) {
  const en = Math.max(el?.clientWidth || 0, el?.clientHeight || 0);
  if (!en)      return 256;
  if (en <= 64) return 128;   // köşe düğmesi / sohbet avatarı
  if (en <= 128) return 192;
  return 320;                 // hero
}

function siyahZeminiAyir(x, S) {
  const im = x.getImageData(0, 0, S, S), d = im.data;
  const gorulen = new Uint8Array(S * S);
  const kuyruk = [];
  // Dört kenarın tamamı tohum olarak eklenir
  for (let i = 0; i < S; i++) kuyruk.push(i, (S - 1) * S + i, i * S, i * S + S - 1);

  while (kuyruk.length) {
    const p = kuyruk.pop();
    if (gorulen[p]) continue;
    const k = p * 4;
    if (0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2] >= SIYAH_ESIGI) continue;
    gorulen[p] = 1;
    const px = p % S, py = (p - px) / S;
    if (px > 0)     kuyruk.push(p - 1);
    if (px < S - 1) kuyruk.push(p + 1);
    if (py > 0)     kuyruk.push(p - S);
    if (py < S - 1) kuyruk.push(p + S);
  }
  for (let p = 0; p < S * S; p++) if (gorulen[p]) d[p * 4 + 3] = 0;
  x.putImageData(im, 0, 0);
}

/**
 * Siyah zeminli videoyu saydamlaştırarak <canvas> üzerinde oynatır.
 * @returns {HTMLCanvasElement}
 */
function ayirmaliOynatici(cfg, durum, { bitince = null, hata = null, olcu = 256 } = {}) {
  const S = olcu;
  const tuval = document.createElement('canvas');
  tuval.width = tuval.height = S;
  tuval.dataset.kaynak = cfg.video;
  tuval.setAttribute('role', 'img');
  tuval.setAttribute('aria-label', `Dasi — ${durum}`);
  const x = tuval.getContext('2d', { willReadFrequently: true });

  const v = document.createElement('video');
  // Süresini dışarıdan okuyabilmek için tuvale iliştiriliyor (bkz. birTurBekle):
  // akışlar "bir tur oynasın" diye beklerken sabit sayı yerine bunu kullanıyor.
  tuval.dsVideo = v;
  v.src = cfg.video;
  v.loop = !!cfg.dongu;
  v.muted = true;
  v.autoplay = true;
  v.playsInline = true;
  v.preload = 'auto';

  v.addEventListener('error', () => {
    bozukVideolar.add(cfg.video);
    console.warn(`[Dasi] Video açılamadı, statik görsele dönülüyor: ${cfg.video}`);
    hata?.();
  }, { once: true });

  if (!cfg.dongu && bitince) v.addEventListener('ended', bitince, { once: true });

  let calisiyor = true;
  const ciz = () => {
    // Tuval DOM'dan çıkarıldığında döngü kendini kapatır — aksi hâlde her
    // state geçişinde bir rAF döngüsü arkada birikirdi.
    if (!calisiyor || !tuval.isConnected) { calisiyor = false; v.pause(); return; }
    if (v.readyState >= 2) {
      x.clearRect(0, 0, S, S);
      x.drawImage(v, 0, 0, S, S);
      siyahZeminiAyir(x, S);
    }
    // requestVideoFrameCallback varsa yalnızca gerçek karelerde çalışır;
    // yoksa rAF'e düşer (aynı kareyi iki kez işleme riski, kabul edilebilir).
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(ciz);
    else requestAnimationFrame(ciz);
  };

  v.addEventListener('loadeddata', () => {
    v.play?.().catch(() => {});
    ciz();
  }, { once: true });
  v.load();

  return tuval;
}


/**
 * Bir state'in görselini kapsayıcıya basar: video varsa <video>, yoksa <img>.
 * @param {HTMLElement} el
 * @param {object} cfg      — DASI_ASSETLERI[durum]
 * @param {string} durum
 * @param {object} opt      — { bitince: tek seferlik video bittiğinde çağrılır }
 */
export function medyaYaz(el, cfg, durum, { bitince = null } = {}) {
  if (!el) return;
  const videoKullan = cfg.video && !bozukVideolar.has(cfg.video) && !hareketAzalt();
  const mevcut = el.firstElementChild;

  if (!videoKullan) {
    // Statik yol. Mevcut <img> varsa yeniden yaratmayıp src'sini değiştiriyoruz;
    // aksi hâlde her state geçişinde görsel bir kare boyunca boş kalıyor.
    if (mevcut?.tagName === 'IMG') {
      mevcut.src = cfg.gorsel;
      mevcut.alt = `Dasi — ${durum}`;
      return mevcut;
    }
    const img = Object.assign(document.createElement('img'), {
      src: cfg.gorsel, alt: `Dasi — ${durum}`
    });
    el.replaceChildren(img);
    return img;
  }

  // Aynı kaynak zaten oynuyorsa dokunma — yoksa idle→idle gibi çağrılarda
  // loop sürekli baştan başlar ve animasyon takılıyormuş gibi görünür.
  if (mevcut && mevcut.dataset.kaynak === cfg.video) return mevcut;

  // Tek seferlik animasyon bitince nötr görsele dönülür. Son video karesinde
  // donup kalmak, Dasi'yi o ifadede kilitli bırakıyordu; sohbet ilerledikçe
  // eski bir tepkinin ekranda kalması yanlış bir sinyal veriyor.
  const bittiginde = () => {
    bitince?.();
    if (!cfg.dongu) medyaYaz(el, { ...cfg, video: null }, durum);
  };

  // Zemini siyah kaydedilmiş videolar tuval üzerinden saydamlaştırılır.
  if (cfg.anahtar === 'siyah') {
    const tuval = ayirmaliOynatici(cfg, durum, {
      bitince: bittiginde,
      olcu: ayirmaOlcusu(el),
      hata: () => medyaYaz(el, { ...cfg, video: null }, durum, { bitince })
    });
    el.replaceChildren(tuval);
    return tuval;
  }

  const v = document.createElement('video');
  v.dataset.kaynak = cfg.video;
  v.src = cfg.video;
  v.poster = cfg.gorsel;      // video inene kadar görünen kare
  v.loop = !!cfg.dongu;       // 14 §3: idle/thinking loop, welcome/success tek sefer
  v.muted = true;             // autoplay'in ön koşulu (sessiz olmayan video engellenir)
  v.autoplay = true;
  v.playsInline = true;       // iOS'ta tam ekrana kaçmasın — PWA için şart
  v.preload = 'auto';
  v.setAttribute('aria-label', `Dasi — ${durum}`);

  // Dosya yok / codec desteklenmiyor → statik görsele dön ve bir daha deneme.
  v.addEventListener('error', () => {
    bozukVideolar.add(cfg.video);
    console.warn(`[Dasi] Video açılamadı, statik görsele dönülüyor: ${cfg.video}`);
    medyaYaz(el, cfg, durum, { bitince });
  }, { once: true });

  // Tek seferlik animasyon bittiğinde son kare ekranda kalır (loop=false varsayılanı).
  // cfg.sonra tanımlıysa devir teslim burada olur: ör. welcome intro → idle loop.
  if (!cfg.dongu) v.addEventListener('ended', bittiginde, { once: true });

  el.replaceChildren(v);
  // autoplay özniteliği bazı tarayıcılarda tek başına yetmiyor. Reddedilirse
  // poster ekranda kalır, kırık bir şey görünmez — bu yüzden hata yutuluyor.
  v.play?.().catch(() => {});
  return v;
}

/**
 * Verilen medya düğümünün BİR TUR oynamasını bekler.
 *
 * Sabit süre yazmak kırılgandı: klipler yeniden üretildikçe uzuyor (expert-help
 * 2,03 → 3,20 sn oldu) ve animasyon yarıda kesilip statik görsele dönüyordu.
 * Süre artık videonun kendisinden okunuyor; video yoksa enAz kadar beklenir.
 */
export function birTurBekle(dugum, { enAz = 900 } = {}) {
  const v = dugum?.dsVideo || (dugum?.tagName === 'VIDEO' ? dugum : null);
  if (!v) return new Promise(cz => setTimeout(cz, enAz));
  const hazir = v.readyState >= 1
    ? Promise.resolve()
    : new Promise(cz => {
        v.addEventListener('loadedmetadata', cz, { once: true });
        setTimeout(cz, 2500);          // metadata hiç gelmezse takılı kalma
      });
  // +150ms: son kare ekranda bir an dursun, geçiş ani olmasın.
  return hazir.then(() => new Promise(cz =>
    setTimeout(cz, Math.max(enAz, (v.duration || 0) * 1000 + 150))));
}

export class Dasi {
  /**
   * @param {HTMLElement} el  — data-dasi-state taşıyacak kapsayıcı
   * @param {object} opt      — { durumYazisi, baslangic, videoDurumlari }
   *
   * videoDurumlari: bu yüzeyin hangi state'lerde video oynatacağı. null = hepsi.
   * Sohbet ekranında hero yalnızca Dasi'nin "orada olma" hâlini temsil ediyor;
   * araştırma/cevaplama gibi işlem animasyonları sohbet akışındaki avatarda
   * gösteriliyor. Hero listesi bu yüzden nötr state'lerle sınırlanabiliyor —
   * kısıtlanan state'lerde statik görsele düşülür, state mantığı değişmez.
   */
  constructor(el, { durumYazisi = null, baslangic = 'idle', videoDurumlari = null } = {}) {
    this.el = el;
    this.durumYazisi = durumYazisi;
    this.videoDurumlari = videoDurumlari;
    this.durum = null;
    this.gecmis = [];
    if (this.el) this.el.classList.add('ds-dasi');
    this.gec(baslangic, { zorla: true });
  }

  /**
   * Durum değiştirir.
   * @param {string} yeni
   * @param {object} opt — { mesaj: özel mesaj, zorla: geçiş kuralını atla }
   */
  gec(yeni, { mesaj = null, zorla = false } = {}) {
    if (!DASI_ASSETLERI[yeni]) {
      console.warn(`[Dasi] Tanımsız durum: ${yeni}`);
      return this.durum;
    }
    if (!zorla && this.durum && !(GECISLER[this.durum] || []).includes(yeni)) {
      // Tanımsız geçiş — 07 §4 gereği sessizce geçiştirilmez, konsola yazılır.
      console.warn(`[Dasi] Tanımsız geçiş: ${this.durum} → ${yeni} (yine de uygulanıyor)`);
    }
    this.gecmis.push({ durum: yeni, zaman: Date.now() });
    this.durum = yeni;
    const cfg = DASI_ASSETLERI[yeni];

    if (this.el) {
      this.el.dataset.dasiState = yeni;
      // Bu yüzey bu state'te video oynatmıyorsa video alanını düşürüp gönderiyoruz.
      const yuzeyCfg = (!this.videoDurumlari || this.videoDurumlari.includes(yeni))
        ? cfg
        : { ...cfg, video: null };
      medyaYaz(this.el, yuzeyCfg, yeni, {
        // Tek seferlik video bitti: state hâlâ aynıysa cfg.sonra'ya devret.
        // "hâlâ aynıysa" şartı, video oynarken gelen bir geçişin (ör. kullanıcı
        // yazmaya başladı → listening) geriye sarılmasını engelliyor.
        bitince: cfg.sonra ? () => { if (this.durum === yeni) this.gec(cfg.sonra); } : null
      });
    }

    const yazi = mesaj !== null ? mesaj : cfg.mesaj;
    if (this.durumYazisi) {
      if (yazi) {
        const nabizli = ['thinking', 'deep-research'].includes(yeni);
        this.durumYazisi.innerHTML =
          `${nabizli ? '<span class="ds-nokta"></span>' : ''}<span>${kacir(yazi)}</span>`;
        this.durumYazisi.classList.remove('ds-gizle');
      } else {
        this.durumYazisi.classList.add('ds-gizle');
      }
    }
    return yeni;
  }

  /** 14 §2 tablosundaki mesajı döndürür (sohbet balonu için). */
  mesaj(durum = this.durum) { return DASI_ASSETLERI[durum]?.mesaj || null; }
  gorsel(durum = this.durum) { return DASI_ASSETLERI[durum]?.gorsel || DASI_ASSETLERI.idle.gorsel; }
}

/**
 * Sağ alt köşe Dasi düğmesi — 14 §3 "chatbot kapalıyken yalnızca kafa".
 *
 * Sohbet ayrı bir kopya olarak burada yeniden kurulmaz. Dasi ekranının gömülü
 * kipi çekmece içinde açılır; böylece mesajlaşma, durum makinesi ve videolar
 * ana Dasi ekranıyla aynı kod yolunu kullanır.
 */
export function koseDasiEkle({ hedefYol = 'dasi.html?gomulu=1', baslik = 'Dasi\'ye sor' } = {}) {
  if (document.querySelector('.ds-dasi-kose')) return;
  const btn = document.createElement('button');
  btn.className = 'ds-dasi-kose ds-dasi';
  btn.type = 'button';
  btn.title = baslik;
  btn.setAttribute('aria-label', baslik);
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', 'dasi-sohbet-paneli');
  btn.dataset.dasiState = 'idle';

  const kabuk = document.createElement('div');
  kabuk.className = 'ds-dasi-widget';
  kabuk.id = 'dasi-sohbet-paneli';
  kabuk.setAttribute('aria-hidden', 'true');
  kabuk.innerHTML = `<button class="ds-dasi-widget-perde" type="button" tabindex="-1"
      aria-label="Dasi sohbetini kapat"></button>
    <section class="ds-dasi-widget-panel" role="dialog" aria-modal="true" aria-label="Dasi sohbeti">
      <header class="ds-dasi-widget-ust">
        <span><strong>Dasi</strong><small>Bilgi asistanı</small></span>
        <button class="ds-dasi-widget-kapat" type="button" aria-label="Sohbeti kapat">×</button>
      </header>
      <div class="ds-dasi-widget-icerik" data-dasi-widget-icerik></div>
    </section>`;

  // Önce DOM'a eklenir, sonra medya basılır: ayirmaOlcusu düğümün gerçek
  // boyutunu okuyor, eklenmeden çağrılırsa clientWidth 0 gelip gereksiz
  // yüksek çözünürlükte işleme yapılıyor.
  document.body.appendChild(kabuk);
  document.body.appendChild(btn);
  medyaYaz(btn, DASI_ASSETLERI.idle, 'idle');

  let iframe = null;
  const ac = () => {
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.className = 'ds-dasi-widget-frame';
      iframe.src = hedefYol;
      iframe.title = 'Dasi sohbeti';
      iframe.setAttribute('allow', 'autoplay');
      $('[data-dasi-widget-icerik]', kabuk)?.appendChild(iframe);
    }
    kabuk.classList.add('acik');
    kabuk.setAttribute('aria-hidden', 'false');
    btn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('ds-dasi-widget-acik');
    kabuk.querySelector('.ds-dasi-widget-kapat')?.focus();
  };
  const kapat = () => {
    kabuk.classList.remove('acik');
    kabuk.setAttribute('aria-hidden', 'true');
    btn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('ds-dasi-widget-acik');
    btn.focus();
  };

  btn.addEventListener('click', () => kabuk.classList.contains('acik') ? kapat() : ac());
  kabuk.querySelector('.ds-dasi-widget-kapat')?.addEventListener('click', kapat);
  kabuk.querySelector('.ds-dasi-widget-perde')?.addEventListener('click', kapat);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && kabuk.classList.contains('acik')) kapat();
  });
  return btn;
}
