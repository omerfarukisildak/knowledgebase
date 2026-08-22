// dasi.js — Dasi durum makinesi
//
// 14-dasi-etkilesim-sistemi.md §5:
//   IDLE → WELCOME → LISTENING → THINKING → ANSWERING → SUCCESS
//   THINKING → NOT_FOUND → EXPERT_HELP
//   THINKING → ERROR
//
// 14 §7: State MANTIĞI ilk turda da GERÇEK kurulur; farklılaşan tek şey her
// state'in görsel kalitesidir. Asset yolları config.js'teki DASI_ASSETLERI
// tablosunda — duruma göre GIF'ler geldiğinde YALNIZCA o tablo değişir,
// bu dosyada ve sayfalarda hiçbir değişiklik gerekmez.

import { DASI_ASSETLERI } from './config.js';
import { kacir } from './ui.js';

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

export class Dasi {
  /**
   * @param {HTMLElement} el  — data-dasi-state taşıyacak kapsayıcı
   * @param {object} opt      — { durumYazisi: HTMLElement|null, baslangic: string }
   */
  constructor(el, { durumYazisi = null, baslangic = 'idle' } = {}) {
    this.el = el;
    this.durumYazisi = durumYazisi;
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
      const img = this.el.querySelector('img');
      if (img) {
        img.src = cfg.gorsel;
        img.alt = `Dasi — ${yeni}`;
      } else {
        this.el.innerHTML = `<img src="${cfg.gorsel}" alt="Dasi — ${yeni}">`;
      }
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

/** Sağ alt köşe Dasi düğmesi — 14 §3 "chatbot kapalıyken yalnızca kafa". */
export function koseDasiEkle({ hedefYol = 'dasi.html', baslik = 'Dasi\'ye sor' } = {}) {
  if (document.querySelector('.ds-dasi-kose')) return;
  const btn = document.createElement('a');
  btn.className = 'ds-dasi-kose ds-dasi';
  btn.href = hedefYol;
  btn.title = baslik;
  btn.setAttribute('aria-label', baslik);
  btn.dataset.dasiState = 'idle';
  btn.innerHTML = `<img src="${DASI_ASSETLERI.idle.gorsel}" alt="Dasi">`;
  document.body.appendChild(btn);
  return btn;
}
