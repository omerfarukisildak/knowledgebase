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
export function modal({ baslik, govde, altBtnlar = '', genislik = null, sinif = '' }) {
  const perde = document.createElement('div');
  perde.className = 'ds-modal-perde';
  perde.innerHTML = `<div class="ds-modal ${sinif}" role="dialog" aria-modal="true"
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

/* ═══ Özel açılır liste ════════════════════════════════════════════════════
   Native <select> DOM'da KALIR ve tek doğru kaynak olmayı sürdürür: değerini
   okuyan/yazan, sonradan <option> ekleyen ve 'change' dinleyen mevcut kodun
   hiçbiri değişmez. Aşağıdaki katman yalnızca görsel bir ayna.

   İki kip var:
     'panel' — tetiğin altına açılan küçük liste. Az ve sabit seçenek için
               (ör. kaynak tercihi: 4 seçenek).
     'modal' — ortada açılan, arama kutulu tam liste. Şirket/etiket gibi
               sayısı zamanla büyüyecek listeler için; 100 kayıtta tetiğin
               altına sıkışan bir panel kullanılmaz hâle geliyor. */

/** Açık olan tek açılır liste — ikincisi açılınca ilki kapanır. */
let acikAcilir = null;

export function acilirYap(select, { kip = 'panel', filtreEsigi = 8, baslik = '',
                                    rozet = 'bas', zenginSatir = false, acFn = null } = {}) {
  if (!select || select.dsAcilir) return select?.dsAcilir;

  const kap = select.closest('.ds-secici') || select.parentElement;
  kap.classList.add('ds-acilir-kap');
  select.classList.add('ds-acilir-kaynak');
  select.setAttribute('tabindex', '-1');
  select.setAttribute('aria-hidden', 'true');

  const etiketAdi = baslik || select.getAttribute('aria-label') || 'Seç';

  const tetik = document.createElement('button');
  tetik.type = 'button';
  tetik.className = 'ds-acilir-tetik';
  tetik.setAttribute('aria-haspopup', kip === 'modal' ? 'dialog' : 'listbox');
  tetik.setAttribute('aria-expanded', 'false');
  tetik.setAttribute('aria-label', etiketAdi);
  tetik.innerHTML = `<span class="ds-acilir-etiket"></span>
    <svg class="ds-acilir-ok" viewBox="0 0 24 24" fill="none" aria-hidden="true"
      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="m6 9 6 6 6-6"/></svg>`;
  select.after(tetik);

  /* ── Ortak parçalar ── */

  function etiketiYaz() {
    const secili = select.options[select.selectedIndex];
    tetik.querySelector('.ds-acilir-etiket').textContent = secili ? secili.textContent : '';
    tetik.classList.toggle('ds-acilir-bos', !select.value);
  }

  const TIK_SVG = `<svg class="ds-acilir-tik" viewBox="0 0 24 24" fill="none" aria-hidden="true"
    stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 6 9 17l-5-5"/></svg>`;

  /**
   * Filtreye uyan option'lar.
   * @param {object} opt — { zengin: satırda rozet göster }
   *
   * Rozet tipi listeye göre: şirketlerde baş harfler ("Demir İnşaat" → DE)
   * taramayı hızlandırıyor; etiketlerde kayıtlar zaten slug ("kvkk") olduğu
   * için baş harf anlamsız, orada "#" işareti kullanılıyor.
   *
   * value'su boş olan option (yer tutucu: "Şirket Seç") listeden ÇIKARILIR.
   * O bir kayıt değil, "henüz seçilmedi" hâli; listede seçilebilir bir satır
   * gibi durup üstelik tikli görünmesi yanlıştı. Seçimi kaldırma işi alttaki
   * "Seçimi temizle" düğmesinde.
   */
  function satirlarHTML(filtre = '', { zengin = false } = {}) {
    const q = filtre.trim().toLocaleLowerCase('tr-TR');
    const satirlar = [...select.options]
      .filter(o => o.value !== '')
      .filter(o => !q || o.textContent.toLocaleLowerCase('tr-TR').includes(q))
      .map(o => {
        const secili = o.value === select.value;
        // data-kisa: tetikte uzun etiket ("Kaynak: İçtihat") dursun ama listede
        // tekrar eden ön ek görünmesin. data-aciklama/data-ikon varsa satır
        // iki satırlı zengin biçime geçer.
        const ad = o.dataset.kisa || o.textContent;
        const aciklama = o.dataset.aciklama || '';
        const ikonAdi = o.dataset.ikon || '';
        const simge = ikonAdi
          ? `<span class="ds-secim-simge ds-simge-ikon" aria-hidden="true">${ikon(ikonAdi)}</span>`
          : (zengin ? `<span class="ds-secim-simge${rozet === 'etiket' ? ' ds-simge-etiket' : ''}"
              aria-hidden="true">${rozet === 'etiket' ? '#' : kacir(bas(ad))}</span>` : '');
        return `<div class="ds-acilir-satir${secili ? ' secili' : ''}${aciklama ? ' ds-satir-genis' : ''}"
          role="option" aria-selected="${secili}" data-deger="${kacir(o.value)}" tabindex="-1">
          ${simge}
          <span class="ds-secim-govde">
            <span class="ds-secim-ad">${kacir(ad)}</span>
            ${aciklama ? `<span class="ds-secim-aciklama">${kacir(aciklama)}</span>` : ''}
          </span>
          ${TIK_SVG}
        </div>`;
      }).join('');
    if (satirlar) return satirlar;
    return `<div class="ds-secim-bos">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor"
        stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <p>Eşleşen kayıt yok</p>
      <span>Arama terimini kısaltmayı dene.</span>
    </div>`;
  }

  /** Listede kaç gerçek kayıt var (yer tutucu hariç). */
  function kayitSayisi() {
    return [...select.options].filter(o => o.value !== '').length;
  }

  /** Değeri yazar ve mevcut dinleyicileri tetikler. Kapatma çağırana ait. */
  function sec(deger) {
    if (select.value !== deger) {
      select.value = deger;
      // Programatik değer ataması 'change' üretmez; mevcut dinleyiciler için elle.
      select.dispatchEvent(new Event('change', { bubbles: true }));
      etiketiYaz();
    }
  }

  /** Liste kapsayıcısına ok/Enter/Esc davranışı bağlar. */
  function klavyeBagla(kapsayici, listeEl, aramaEl, kapatFn) {
    kapsayici.addEventListener('keydown', e => {
      const satirlar = [...listeEl.querySelectorAll('.ds-acilir-satir')];
      const simdi = satirlar.indexOf(document.activeElement);
      if (e.key === 'Escape')         { e.preventDefault(); kapatFn(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); (satirlar[simdi + 1] || satirlar[0])?.focus(); }
      else if (e.key === 'ArrowUp')   { e.preventDefault(); (satirlar[simdi - 1] || satirlar.at(-1))?.focus(); }
      else if (e.key === 'Enter') {
        // Aramadayken Enter ilk sonucu seçer — yazıp hemen onaylamak için.
        const hedef = simdi >= 0 ? satirlar[simdi] : (document.activeElement === aramaEl ? satirlar[0] : null);
        if (hedef) { e.preventDefault(); sec(hedef.dataset.deger); kapatFn(); }
      }
    });
  }

  let api;

  /* ── Kip: modal ── */

  let acikModal = null;

  function acModal() {
    if (acikModal) return;
    acikAcilir?.kapat();
    const m = modal({
      baslik: etiketAdi,
      genislik: '540px',
      sinif: 'ds-modal-secim',
      govde: `<div class="ds-secim-arama">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor"
                  stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                <input class="ds-secim-ara" type="text" autocomplete="off"
                  placeholder="${kacir(etiketAdi)}…" aria-label="${kacir(etiketAdi)} içinde ara">
              </div>
              <div class="ds-secim-sayac" aria-live="polite"></div>
              <div class="ds-secim-liste" role="listbox"></div>`,
    });
    acikModal = m;
    tetik.setAttribute('aria-expanded', 'true');

    const ara   = m.el.querySelector('.ds-secim-ara');
    const liste = m.el.querySelector('.ds-secim-liste');
    const sayac = m.el.querySelector('.ds-secim-sayac');

    const ciz = () => {
      liste.innerHTML = satirlarHTML(ara.value, { zengin: true });
      const n = liste.querySelectorAll('.ds-acilir-satir').length;
      const toplam = kayitSayisi();
      sayac.textContent = ara.value.trim()
        ? `${n} / ${toplam} kayıt eşleşti`
        : `${toplam} kayıt`;
    };
    ciz();

    liste.querySelector('.secili')?.scrollIntoView({ block: 'nearest' });

    ara.addEventListener('input', ciz);
    liste.addEventListener('click', e => {
      const satir = e.target.closest('.ds-acilir-satir');
      if (!satir) return;
      const deger = satir.dataset.deger;
      // Seçili satıra tekrar tıklamak seçimi kaldırır. Ayrı bir "temizle"
      // düğmesi yok: listenin kendisi hem seçme hem bırakma yolu.
      sec(deger === select.value ? '' : deger);
      kapat();
    });
    klavyeBagla(m.el, liste, ara, () => kapat());

    // modal() kendi perdesine/Esc'ine sahip; oradan kapanınca da temizlenmeli.
    const gozlemci = new MutationObserver(() => {
      if (!m.el.isConnected) { gozlemci.disconnect(); acikModal = null; temizle(); }
    });
    gozlemci.observe(document.body, { childList: true });

    function temizle() {
      tetik.setAttribute('aria-expanded', 'false');
      if (acikAcilir === api) acikAcilir = null;
    }
    acikAcilir = api;
  }

  /* ── Kip: panel ── */

  let panel = null, filtreEl = null, listeEl = null;

  if (kip === 'panel') {
    panel = document.createElement('div');
    panel.className = 'ds-acilir-panel';
    panel.hidden = true;
    panel.innerHTML = `${baslik ? `<div class="ds-acilir-baslik">${kacir(baslik)}</div>` : ''}
      <input class="ds-acilir-filtre" type="text" placeholder="Ara…" hidden>
      <div class="ds-acilir-liste" role="listbox" tabindex="-1"></div>`;
    tetik.after(panel);
    filtreEl = panel.querySelector('.ds-acilir-filtre');
    listeEl  = panel.querySelector('.ds-acilir-liste');

    filtreEl.addEventListener('input', () => {
      listeEl.innerHTML = satirlarHTML(filtreEl.value, { zengin: zenginSatir });
    });
    listeEl.addEventListener('click', e => {
      const satir = e.target.closest('.ds-acilir-satir');
      if (satir) { sec(satir.dataset.deger); kapat({ odak: true }); }
    });
    klavyeBagla(panel, listeEl, filtreEl, () => kapat({ odak: true }));
    panel.addEventListener('keydown', e => { if (e.key === 'Tab') kapat(); });
  }

  function acPanel() {
    if (!panel.hidden) return;
    acikAcilir?.kapat();
    listeEl.innerHTML = satirlarHTML('', { zengin: zenginSatir });
    const cokSecenek = select.options.length > filtreEsigi;
    filtreEl.hidden = !cokSecenek;
    filtreEl.value = '';
    panel.hidden = false;
    tetik.setAttribute('aria-expanded', 'true');
    kap.classList.add('acik');
    yonBelirle();
    acikAcilir = api;
    (cokSecenek ? filtreEl : listeEl).focus();
    listeEl.querySelector('.secili')?.scrollIntoView({ block: 'nearest' });
  }

  /** Alta sığmıyorsa yukarı doğru açılır — giriş kutusu ekranın altında. */
  function yonBelirle() {
    kap.classList.remove('ds-acilir-yukari');
    const t = tetik.getBoundingClientRect();
    const gerekli = Math.min(panel.scrollHeight || 280, 320);
    const altBosluk = window.innerHeight - t.bottom;
    if (altBosluk < gerekli + 12 && t.top > altBosluk) kap.classList.add('ds-acilir-yukari');
  }

  /* ── Ortak aç/kapat ── */

  // kip 'ozel': tetiğin görünümü buradan gelir ama açılışı çağıran taraf
  // üstlenir. Çoklu seçim gibi bu bileşenin modeline (tek değer) sığmayan
  // durumlar için kaçış kapısı.
  function ac() {
    if (kip === 'ozel') { acFn?.(); return; }
    kip === 'modal' ? acModal() : acPanel();
  }

  function kapat({ odak = false } = {}) {
    if (kip === 'ozel') { if (odak) tetik.focus(); return; }
    if (kip === 'modal') {
      acikModal?.kapat();
      acikModal = null;
      tetik.setAttribute('aria-expanded', 'false');
      if (acikAcilir === api) acikAcilir = null;
      if (odak) tetik.focus();
      return;
    }
    if (panel.hidden) return;
    panel.hidden = true;
    tetik.setAttribute('aria-expanded', 'false');
    kap.classList.remove('acik', 'ds-acilir-yukari');
    if (acikAcilir === api) acikAcilir = null;
    if (odak) tetik.focus();
  }

  function guncelle() {
    etiketiYaz();
    if (kip === 'panel' && panel && !panel.hidden) {
      listeEl.innerHTML = satirlarHTML(filtreEl.value, { zengin: zenginSatir });
    }
  }

  tetik.addEventListener('click', e => {
    e.preventDefault();
    if (kip === 'ozel') { ac(); return; }
    const acikMi = kip === 'modal' ? !!acikModal : !panel.hidden;
    acikMi ? kapat() : ac();
  });
  tetik.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(); }
  });

  if (kip === 'panel') {
    document.addEventListener('pointerdown', e => { if (!kap.contains(e.target)) kapat(); });
  }

  // select dışarıdan değiştiğinde ayna güncellensin: 'change' kullanıcı
  // etkileşimini, gözlemci ise sonradan eklenen option'ları ve option
  // metni değişikliklerini (ör. "3 etiket seçili") yakalar.
  select.addEventListener('change', guncelle);
  new MutationObserver(guncelle)
    .observe(select, { childList: true, subtree: true, characterData: true, attributes: true });

  api = { ac, kapat, guncelle, tetik };
  select.dsAcilir = api;
  etiketiYaz();
  return api;
}

/**
 * Metni daktilo gibi kademeli açar. Süre SABİT tutulur, karakter hızı metne
 * göre ayarlanır — uzun cevaplarda okuma dakikalarca sürmesin diye.
 * Hareket azaltma tercihinde hiç animasyon yok, metin anında görünür.
 */
export function daktilo(el, { sure = 600 } = {}) {
  if (!el) return;
  const tam = el.textContent;
  if (!tam) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  el.textContent = '';
  el.classList.add('ds-daktilo');
  const bas = performance.now();
  let bitti = false;

  const tamamla = () => {
    if (bitti) return;
    bitti = true;
    el.textContent = tam;
    el.classList.remove('ds-daktilo');
  };

  const adim = () => {
    if (bitti) return;
    const oran = Math.min(1, (performance.now() - bas) / sure);
    el.textContent = tam.slice(0, Math.ceil(tam.length * oran));
    if (oran < 1) requestAnimationFrame(adim);
    else tamamla();
  };
  requestAnimationFrame(adim);

  // Emniyet kemeri: sekme arka plandayken requestAnimationFrame duruyor ve
  // metin boş kalıyor. setTimeout arka planda da (kısılmış olsa bile) işlediği
  // için metnin ekranda kalmamasını garanti eder.
  setTimeout(tamamla, sure + 400);
}
