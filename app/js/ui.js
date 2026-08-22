// ui.js — Paylaşılan UI yardımcıları
// Veriye ASLA dokunmaz; yalnızca api-client.js'ten gelen veriyi biçimlendirir.

import { DURUM_ETIKETLERI, ROL_ETIKETLERI, GIZLILIK_SINIFLARI } from './config.js';
import { ikon } from './ikonlar.js';
import { hata } from './log.js';

/* ── HTML kaçışı — kullanıcı girdisi her zaman kaçırılır ─────────────────── */
export function kacir(s) {
  if (s === null || s === undefined) return '';
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ── DOM kısayolları ─────────────────────────────────────────────────────── */
export const $  = (sec, kok = document) => kok.querySelector(sec);
export const $$ = (sec, kok = document) => [...kok.querySelectorAll(sec)];

export function html(hedef, icerik) {
  const el = typeof hedef === 'string' ? $(hedef) : hedef;
  if (el) el.innerHTML = icerik;
  return el;
}

/* ── Tarih biçimlendirme ─────────────────────────────────────────────────── */
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function tarih(s) {
  if (!s) return '—';
  const d = new Date(s.length <= 10 ? `${s}T09:00:00` : s);
  if (isNaN(d)) return kacir(s);
  return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
}

export function tarihSaat(s) {
  if (!s) return '—';
  const d = new Date(s.length <= 10 ? `${s}T09:00:00` : s);
  if (isNaN(d)) return kacir(s);
  const ss = String(d.getHours()).padStart(2, '0');
  const dd = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}, ${ss}:${dd}`;
}

export function gecenSure(s) {
  if (!s) return '—';
  const d = new Date(s.length <= 10 ? `${s}T09:00:00` : s);
  if (isNaN(d)) return '—';
  const dk = Math.floor((Date.now() - d.getTime()) / 60000);
  if (dk < 1) return 'şimdi';
  if (dk < 60) return `${dk} dk önce`;
  const sa = Math.floor(dk / 60);
  if (sa < 24) return `${sa} saat önce`;
  const gn = Math.floor(sa / 24);
  if (gn < 30) return `${gn} gün önce`;
  return tarih(s);
}

export function saatSure(saat) {
  if (saat === null || saat === undefined) return '—';
  if (saat < 1) return '< 1 saat';
  if (saat < 24) return `${Math.round(saat)} saat`;
  const g = Math.floor(saat / 24);
  return `${g} gün${saat % 24 >= 1 ? ` ${Math.round(saat % 24)} sa` : ''}`;
}

/* ── Rozet / etiket ──────────────────────────────────────────────────────── */
export function rozet(durum, ekSinif = '') {
  const d = DURUM_ETIKETLERI[durum] || { ad: durum, renk: 'notr' };
  return `<span class="ds-rozet ${d.renk} ${ekSinif}">${kacir(d.ad)}</span>`;
}

export function verifiedRozet(verified) {
  return verified
    ? `<span class="ds-rozet yesil">${ikon('verify')}Doğrulanmış</span>`
    : `<span class="ds-rozet cizgili">Doğrulanmamış</span>`;
}

export function etiketler(liste) {
  if (!liste || !liste.length) return '';
  return `<div class="ds-etiketler">${liste
    .map(e => `<span class="ds-etiket">${kacir(e.ad)}</span>`).join('')}</div>`;
}

export function rolAdi(rol) { return ROL_ETIKETLERI[rol] || rol; }

export function gizlilikRozet(sinif) {
  if (!sinif || sinif === 'genel') return '';
  const g = GIZLILIK_SINIFLARI.find(x => x.id === sinif);
  const renk = sinif === 'kisisel_veri' ? 'amber' : 'mor';
  return `<span class="ds-rozet ${renk}" title="${kacir(g?.aciklama || '')}">${ikon('shield')}${kacir(g?.ad || sinif)}</span>`;
}

/** 04-KVKK: maskelenmiş içerik olduğunu kullanıcıya açıkça bildirir (07 §4 dürüstlük). */
export function maskeliNot(maskeli) {
  if (!maskeli) return '';
  return `<div class="ds-maskeli-not">${ikon('shield')}Kişisel veri maskelenmiş olarak gösteriliyor (KVKK)</div>`;
}

export function bas(ad) { return (ad || '?').trim().slice(0, 2).toLocaleUpperCase('tr-TR'); }

/* ── Durum blokları ──────────────────────────────────────────────────────── */
export function bosDurum(baslik, aciklama = '', aksiyon = '') {
  return `<div class="ds-bos">
    <div class="ds-bos-baslik">${kacir(baslik)}</div>
    ${aciklama ? `<p>${kacir(aciklama)}</p>` : ''}
    ${aksiyon}
  </div>`;
}

export function yukleniyor(satir = 3) {
  return `<div class="ds-yigin">${Array.from({ length: satir }, () =>
    `<div class="ds-kart"><div class="ds-iskelet" style="width:62%"></div>
     <div class="ds-iskelet" style="width:88%;margin-top:10px"></div>
     <div class="ds-iskelet" style="width:38%;margin-top:10px"></div></div>`).join('')}</div>`;
}

export function hataKutu(mesaj) {
  return `<div class="ds-hata-kutu">${ikon('info')} ${kacir(mesaj)}</div>`;
}
export function bilgiKutu(mesaj) {
  return `<div class="ds-bilgi-kutu">${ikon('info')} ${kacir(mesaj)}</div>`;
}
export function uyariKutu(mesaj) {
  return `<div class="ds-uyari-kutu">${ikon('info')} ${kacir(mesaj)}</div>`;
}

/* ── Toast ───────────────────────────────────────────────────────────────── */
function toastAlan() {
  let el = $('.ds-toast-alan');
  if (!el) {
    el = document.createElement('div');
    el.className = 'ds-toast-alan';
    document.body.appendChild(el);
  }
  return el;
}

export function toast(mesaj, tip = 'bilgi') {
  const el = document.createElement('div');
  el.className = `ds-toast ${tip === 'olumlu' ? 'olumlu' : tip === 'hata' ? 'hata' : ''}`;
  el.textContent = mesaj;
  el.setAttribute('role', 'status');
  toastAlan().appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 260ms'; }, 3000);
  setTimeout(() => el.remove(), 3400);
}

/* ── Modal ───────────────────────────────────────────────────────────────── */
export function modal({ baslik, govde, altBtnlar = '', genislik = null }) {
  const perde = document.createElement('div');
  perde.className = 'ds-modal-perde';
  perde.innerHTML = `<div class="ds-modal" role="dialog" aria-modal="true"
      ${genislik ? `style="max-width:${genislik}"` : ''}>
    <div class="ds-modal-ust"><h3>${kacir(baslik)}</h3>
      <button class="ds-kapat" data-kapat aria-label="Kapat">×</button></div>
    <div class="ds-modal-govde">${govde}</div>
    ${altBtnlar ? `<div class="ds-modal-alt">${altBtnlar}</div>` : ''}
  </div>`;
  document.body.appendChild(perde);

  const kapat = () => { perde.remove(); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') kapat(); };
  document.addEventListener('keydown', esc);
  perde.addEventListener('click', e => {
    if (e.target === perde || e.target.closest('[data-kapat]')) kapat();
  });
  const ilk = perde.querySelector('textarea, input, select, button:not([data-kapat])');
  if (ilk) setTimeout(() => ilk.focus(), 40);
  return { el: perde, kapat };
}

/** Onay diyaloğu — Promise<boolean> */
export function onayla({ baslik, mesaj, onayMetni = 'Onayla', tehlikeli = false }) {
  return new Promise(resolve => {
    const m = modal({
      baslik,
      govde: `<p>${kacir(mesaj)}</p>`,
      altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
        <button class="ds-btn ${tehlikeli ? 'olumsuz' : 'birincil'}" data-onay>${kacir(onayMetni)}</button>`
    });
    m.el.addEventListener('click', e => {
      if (e.target.closest('[data-onay]')) { m.kapat(); resolve(true); }
      else if (e.target === m.el || e.target.closest('[data-kapat]')) resolve(false);
    });
  });
}

/** Metin girişli diyalog — Promise<string|null> */
export function metinSor({ baslik, aciklama = '', yerTutucu = '', onayMetni = 'Gönder', cokSatir = true }) {
  return new Promise(resolve => {
    const alan = cokSatir
      ? `<textarea class="ds-girdi" rows="4" placeholder="${kacir(yerTutucu)}"></textarea>`
      : `<input class="ds-girdi" type="text" placeholder="${kacir(yerTutucu)}">`;
    const m = modal({
      baslik,
      govde: `${aciklama ? `<p class="ds-soluk ds-kucuk">${kacir(aciklama)}</p>` : ''}
        <div class="ds-alan" style="margin:0">${alan}</div>
        <div class="ds-hata-kutu ds-gizle" data-uyari></div>`,
      altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
        <button class="ds-btn birincil" data-onay>${kacir(onayMetni)}</button>`
    });
    const girdi = m.el.querySelector('textarea, input');
    m.el.addEventListener('click', e => {
      if (e.target.closest('[data-onay]')) {
        const v = girdi.value.trim();
        if (!v) {
          const u = m.el.querySelector('[data-uyari]');
          u.textContent = 'Bu alan boş bırakılamaz.';
          u.classList.remove('ds-gizle');
          girdi.focus();
          return;
        }
        m.kapat(); resolve(v);
      } else if (e.target === m.el || e.target.closest('[data-kapat]')) {
        resolve(null);
      }
    });
  });
}

/* ── Async sarmalayıcı — sessizce kırılan akış olmasın (PRD §9) ──────────── */
export async function guvenli(isFn, { hedef, mesaj = 'İşlem tamamlanamadı.' } = {}) {
  try {
    return await isFn();
  } catch (e) {
    hata(mesaj, e);
    const metin = e?.message || mesaj;
    if (hedef) html(hedef, hataKutu(metin));
    else toast(metin, 'hata');
    return null;
  }
}

/** Butonu işlem süresince kilitler ve "..." gösterir. */
export async function butonlaCalis(btn, isFn) {
  if (!btn) return isFn();
  const eski = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="ds-yaziyor"><span></span><span></span><span></span></span>';
  try { return await isFn(); }
  finally { btn.disabled = false; btn.innerHTML = eski; }
}

/* ── URL parametresi ─────────────────────────────────────────────────────── */
export function param(ad) { return new URLSearchParams(location.search).get(ad); }

/* ── Metin kısaltma ──────────────────────────────────────────────────────── */
export function kisalt(s, n = 170) {
  if (!s) return '';
  return s.length > n ? `${s.slice(0, n).trimEnd()}…` : s;
}

/* ── "Daha fazla göster" — sayfalama yerine artımlı yükleme (V1) ─────────── */
export function artimliListe({ hedef, kayitlar, adim = 20, satirFn, bosFn }) {
  const el = typeof hedef === 'string' ? $(hedef) : hedef;
  if (!el) return;
  if (!kayitlar.length) { el.innerHTML = bosFn ? bosFn() : bosDurum('Kayıt yok'); return; }
  let gosterilen = adim;

  const ciz = () => {
    const dilim = kayitlar.slice(0, gosterilen);
    el.innerHTML = `<div class="ds-liste">${dilim.map(satirFn).join('')}</div>
      ${kayitlar.length > gosterilen ? `
        <div class="ds-orta" style="margin-top:18px">
          <button class="ds-btn" data-daha>Daha fazla göster
            (${kayitlar.length - gosterilen} kayıt daha)</button>
        </div>` : `
        <p class="ds-orta ds-soluk ds-kucuk" style="margin-top:16px">
          ${kayitlar.length} kaydın tamamı gösteriliyor.</p>`}`;
    const btn = el.querySelector('[data-daha]');
    if (btn) btn.addEventListener('click', () => { gosterilen += adim; ciz(); });
  };
  ciz();
}
