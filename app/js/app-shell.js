// app-shell.js — Rol bazlı sidebar + topbar
//
// Sidebar yapısı config.js'teki SIDEBAR sabitinden gelir; o da ornek-tasarim.png
// referans görselinden birebir + 03-veri-modeli-ve-mimari.md §8 rol filtresiyle.
// Bu dosya TEK paylaşılan bileşendir — hiçbir sayfa kendi sidebar'ını çizmez.
//
// Veriye yalnızca api-client.js üzerinden erişir (Kural 1).

import { SIDEBAR, UYGULAMA, ROL_ETIKETLERI } from './config.js';
import { getMevcutKullanici, getSayaclar, setMevcutKullanici, getKullanicilar } from './api-client.js';
import { ikon } from './ikonlar.js';
import { $, $$, kacir, rolAdi, modal, toast, guvenli } from './ui.js';
import { logKayitlari } from './log.js';

let _kullanici = null;
export const mevcutKullanici = () => _kullanici;

/** Sayfanın hangi sidebar maddesine karşılık geldiği (dosya adı). */
function aktifYol() {
  const dosya = location.pathname.split('/').pop() || 'dasi.html';
  return dosya === '' ? 'dasi.html' : dosya;
}

/** Bu rolün bu maddede aksiyon alıp alamayacağı — sayfalar bunu kullanır. */
export function saltOkurMu(yol) {
  if (!_kullanici) return true;
  for (const grup of SIDEBAR) {
    const m = grup.maddeler.find(x => x.yol === yol);
    if (m) return (m.saltOkur || []).includes(_kullanici.rol);
  }
  return false;
}

export function rolVar(...roller) {
  return _kullanici ? roller.includes(_kullanici.rol) : false;
}

/**
 * Yetki kapısı: sayfa bu rolde görünmüyorsa erişimi engeller.
 * Rol bazlı erişim (FR-12) — prototipte istemci tarafı; gerçek sistemde
 * SSO + sunucu tarafı yetkilendirme (Mimari §11).
 */
function erisimVarMi(yol) {
  for (const grup of SIDEBAR) {
    const m = grup.maddeler.find(x => x.yol === yol);
    if (m) return (m.roller || []).includes(_kullanici.rol);
  }
  return true; // sidebar'da olmayan sayfalar (sirket.html detay) serbest
}

function navMaddesi(m, aktif, sayaclar) {
  const gorunur = (m.roller || []).includes(_kullanici.rol);
  if (!gorunur) return '';
  const sayi = m.sayac ? (sayaclar?.[m.sayac] ?? null) : null;
  const uyari = m.sayac === 'raporlanan';
  const kilitli = (m.saltOkur || []).includes(_kullanici.rol);
  return `<a class="ds-nav-madde ${aktif === m.yol ? 'aktif' : ''}" href="${m.yol}"
      ${aktif === m.yol ? 'aria-current="page"' : ''} title="${kacir(m.ad)}${kilitli ? ' (salt görüntüleme)' : ''}">
    ${ikon(m.ikon)}
    <span class="ds-nav-ad">${kacir(m.ad)}</span>
    ${sayi ? `<span class="ds-nav-sayac ${uyari ? 'uyari' : ''}">${sayi}</span>` : ''}
  </a>`;
}

function sidebarHTML(aktif, sayaclar) {
  const gruplar = SIDEBAR.map(g => {
    const maddeler = g.maddeler.map(m => navMaddesi(m, aktif, sayaclar)).join('');
    if (!maddeler.trim()) return '';
    return `<div class="ds-nav-grup">
      <div class="ds-nav-baslik">${kacir(g.baslik)}</div>${maddeler}</div>`;
  }).join('');

  return `<aside class="ds-sidebar" id="ds-sidebar">
    <div class="ds-logo">
      <a class="ds-logo-satir" href="dasi.html" aria-label="${kacir(UYGULAMA.ad)} ana sayfa">
        <img class="ds-logo-gorsel" src="assets/dakika-logo.png" alt="${kacir(UYGULAMA.ad)}">
      </a>
      <div class="ds-logo-alt">${kacir(UYGULAMA.altAd)}</div>
    </div>
    <nav class="ds-nav" aria-label="Ana menü">${gruplar}</nav>
    <div class="ds-sidebar-alt">
      <button class="ds-kullanici-kart" data-rol-sec
        title="${kacir(_kullanici.ad)} — rol değiştir">
        <span class="ds-avatar-kare ds-kullanici-foto" data-avatar="${kacir(_kullanici.id)}"
          role="img" aria-label="${kacir(_kullanici.ad)} profil fotoğrafı"></span>
        <span class="ds-kullanici-bilgi">
          <span class="ds-kullanici-ad">${kacir(_kullanici.ad)}</span>
          <span class="ds-kullanici-rol">${kacir(rolAdi(_kullanici.rol))}</span>
        </span>
      </button>
    </div>
  </aside>`;
}

function topbarHTML(sayfaAdi, sayaclar) {
  const toplam = Object.values(sayaclar || {}).reduce((a, b) => a + (b || 0), 0);
  return `<header class="ds-topbar">
    <div class="ds-topbar-sol">
      <button class="ds-hamburger" data-menu aria-label="Menüyü aç">${ikon('menu')}</button>
      <span class="ds-sayfa-adi">${kacir(sayfaAdi || '')}</span>
    </div>
    <button class="ds-zil" data-bildirim aria-label="Bildirimler">
      ${ikon('bell')}${toplam ? '<span class="ds-zil-nokta"></span>' : ''}
    </button>
    <button class="ds-topbar-kullanici" data-rol-sec
      title="${kacir(_kullanici.ad)} — rol değiştir" aria-label="${kacir(_kullanici.ad)} — rol değiştir">
      <span class="ds-avatar-yuvarlak ds-kullanici-foto" data-avatar="${kacir(_kullanici.id)}"
        role="img" aria-label="${kacir(_kullanici.ad)} profil fotoğrafı"></span>
      ${ikon('roles')}
    </button>
  </header>`;
}

/* ── Rol seçici (mock login — 11 §2) ─────────────────────────────────────── */
async function rolSeciciAc() {
  const kullanicilar = await getKullanicilar();
  const govde = `
    <p class="ds-soluk ds-kucuk">Prototip mock login (11-prototip-notu §2). Gerçek SSO
    entegrasyonunda bu seçici kaldırılır, kullanıcı ve rol kimlik sağlayıcıdan gelir.</p>
    <div class="ds-liste" style="margin-top:14px">
      ${kullanicilar.map(u => `
        <button class="ds-satir" data-kullanici="${u.id}"
          style="text-align:left;cursor:pointer;border:1px solid ${u.id === _kullanici.id ? 'var(--ds-primary)' : 'var(--ds-border-soft)'};background:var(--ds-surface-solid);width:100%">
          <div class="ds-satir-ust" style="margin:0">
            <span class="ds-avatar-kare ds-kullanici-foto" data-avatar="${kacir(u.id)}"
              role="img" aria-label="${kacir(u.ad)} profil fotoğrafı"></span>
            <span class="ds-satir-baslik">${kacir(u.ad)}
              <span class="ds-soluk ds-kucuk" style="display:block;font-weight:400">
                ${kacir(rolAdi(u.rol))} · ${kacir(u.ekip)}${u.aktif ? '' : ' · pasif'}</span>
            </span>
            ${u.id === _kullanici.id ? '<span class="ds-rozet mavi">Aktif oturum</span>' : ''}
          </div>
        </button>`).join('')}
    </div>`;

  const m = modal({ baslik: 'Kullanıcı / rol değiştir', govde });
  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kullanici]');
    if (!btn) return;
    const id = btn.dataset.kullanici;
    await guvenli(async () => {
      const k = await setMevcutKullanici(id);
      toast(`${k.ad} olarak devam ediliyor.`, 'olumlu');
      m.kapat();
      location.reload();
    }, { mesaj: 'Rol değiştirilemedi.' });
  });
}

/* ── Bildirim (sayaç özeti) ──────────────────────────────────────────────── */
function bildirimAc(sayaclar) {
  const satir = (ad, sayi, yol) => sayi
    ? `<a class="ds-satir" href="${yol}" style="display:block">
         <div class="ds-satir-ust" style="margin:0">
           <span class="ds-satir-baslik">${kacir(ad)}</span>
           <span class="ds-rozet mavi">${sayi}</span></div></a>`
    : '';
  const icerik = [
    satir('Eskalasyon havuzunda bekleyen soru', sayaclar.havuz, 'havuz.html'),
    satir('Doğrulama kuyruğunda bekleyen KB kaydı', sayaclar.dogrulama, 'dogrulama.html'),
    satir('Açık raporlanan içerik', sayaclar.raporlanan, 'raporlanan.html'),
    satir('Bugünün bülten kaydı', sayaclar.bulten, 'bulten.html')
  ].filter(Boolean).join('');

  modal({
    baslik: 'Bildirimler',
    govde: icerik
      ? `<div class="ds-liste">${icerik}</div>
         <p class="ds-soluk ds-kucuk" style="margin-top:14px">Bu liste mevcut kuyruk
         sayaçlarından türetilmiştir; prototipte ayrı bir bildirim kaydı tutulmaz.</p>`
      : `<p class="ds-soluk">Bekleyen bir iş yok.</p>`
  });
}

/* ── Log paneli (Aşama 8 — hata yönetimi görünürlüğü) ────────────────────── */
function logPaneliniAcKapa() {
  const mevcut = $('.ds-log-panel');
  if (mevcut) { mevcut.remove(); return; }
  const panel = document.createElement('div');
  panel.className = 'ds-log-panel';
  const ciz = () => {
    const kayitlar = logKayitlari().slice(-60).reverse();
    panel.innerHTML = `<div class="ds-log-ust">Uygulama günlüğü (${kayitlar.length})
      <button data-log-kapat aria-label="Kapat">×</button></div>
      <div class="ds-log-liste">${kayitlar.length
        ? kayitlar.map(k => `<div class="ds-log-satir ${k.seviye === 'hata' ? 'hata' : ''}">
            <span class="ds-log-zaman">${k.zaman}</span>${kacir(k.mesaj)}${k.detay ? ` — ${kacir(k.detay)}` : ''}</div>`).join('')
        : '<div class="ds-log-satir">Kayıt yok.</div>'}</div>`;
  };
  ciz();
  panel.addEventListener('click', e => { if (e.target.closest('[data-log-kapat]')) panel.remove(); });
  document.addEventListener('ds-log', ciz);
  document.body.appendChild(panel);
}

/* ── Ana kurulum ─────────────────────────────────────────────────────────── */

/**
 * Her sayfa başında çağrılır. Sidebar + topbar'ı basar, kullanıcıyı döndürür.
 * @returns {Promise<{kullanici, saltOkur:boolean}>}
 */
export async function iskeletKur({ sayfaAdi = '', yol = null } = {}) {
  _kullanici = await getMevcutKullanici();
  const aktif = yol || aktifYol();
  const gomuluDasi = aktif === 'dasi.html' && new URLSearchParams(location.search).get('gomulu') === '1';

  // Yetki kapısı — FR-12
  if (!erisimVarMi(aktif)) {
    document.body.innerHTML = `<div class="ds-uygulama"><div class="ds-ana">
      <div class="ds-icerik"><div class="ds-icerik-govde" style="padding-top:60px">
        <div class="ds-bos">
          <div class="ds-bos-baslik">Bu ekrana erişim yetkiniz yok</div>
          <p><strong>${kacir(_kullanici.ad)}</strong> (${kacir(rolAdi(_kullanici.rol))})
             rolü bu ekranı görüntüleyemez.</p>
          <div class="ds-satiraralik" style="justify-content:center;margin-top:16px">
            <a class="ds-btn birincil" href="dasi.html">Dasi'ye dön</a>
            <a class="ds-btn" href="index.html">Rol değiştir</a>
          </div>
        </div></div></div></div></div>`;
    return { kullanici: _kullanici, saltOkur: true, erisimYok: true };
  }

  // Köşe sohbeti ana Dasi ekranını iframe içinde kullanır. Bu kipte sidebar ve
  // topbar çizilmez; içerik mevcut #ds-icerik kökünde bırakılır.
  if (gomuluDasi) {
    document.title = `Dasi · ${UYGULAMA.ad} ${UYGULAMA.altAd}`;
    return { kullanici: _kullanici, saltOkur: false, gomulu: true };
  }

  let sayaclar = {};
  try { sayaclar = await getSayaclar(); } catch (e) { /* sayaç kritik değil */ }

  const kok = document.getElementById('ds-kok') || document.body;
  const icerikEl = document.getElementById('ds-icerik');
  const icerikHTML = icerikEl ? icerikEl.innerHTML : '';
  const genis = icerikEl?.dataset?.genis === '1';

  kok.innerHTML = `<div class="ds-uygulama">
    ${sidebarHTML(aktif, sayaclar)}
    <div class="ds-ana">
      ${topbarHTML(sayfaAdi, sayaclar)}
      <main class="ds-icerik">
        <div class="ds-icerik-govde ${genis ? 'ds-icerik-genis' : ''}" id="ds-icerik">${icerikHTML}</div>
      </main>
    </div>
  </div>`;

  // Rol seçici
  $$('[data-rol-sec]').forEach(b => b.addEventListener('click', rolSeciciAc));
  // Bildirim
  const zil = $('[data-bildirim]');
  if (zil) zil.addEventListener('click', () => bildirimAc(sayaclar));

  // Mobil drawer
  const menuBtn = $('[data-menu]');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const sb = $('#ds-sidebar');
      sb.classList.add('acik');
      const perde = document.createElement('div');
      perde.className = 'ds-perde';
      perde.addEventListener('click', () => { sb.classList.remove('acik'); perde.remove(); });
      document.body.appendChild(perde);
    });
  }

  // NOT: Sidebar ve topbar tamamen CSS ile sabitlendi (position: fixed / sticky).
  // Sabitleme için JS YOK — scroll dinleyicisi veya IntersectionObserver
  // gerekmiyor. Topbar'ın içerikten ayrışması yarı saydam zemin + backdrop-filter
  // ile sağlanıyor; içerik altından akarken bar okunur kalıyor.

  // Ctrl/Cmd + Alt + L → log paneli
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'l') {
      e.preventDefault(); logPaneliniAcKapa();
    }
  });

  document.title = `${sayfaAdi ? `${sayfaAdi} · ` : ''}${UYGULAMA.ad} ${UYGULAMA.altAd}`;
  return { kullanici: _kullanici, saltOkur: saltOkurMu(aktif) };
}

/** Sayaçları yeniden yükleyip sidebar rozetlerini günceller. */
export async function sayaclariYenile() {
  try {
    const s = await getSayaclar();
    for (const grup of SIDEBAR) {
      for (const m of grup.maddeler) {
        if (!m.sayac) continue;
        const link = $(`.ds-nav-madde[href="${m.yol}"]`);
        if (!link) continue;
        let el = link.querySelector('.ds-nav-sayac');
        const sayi = s[m.sayac] ?? 0;
        if (!sayi) { el?.remove(); continue; }
        if (!el) {
          el = document.createElement('span');
          el.className = `ds-nav-sayac ${m.sayac === 'raporlanan' ? 'uyari' : ''}`;
          link.appendChild(el);
        }
        el.textContent = sayi;
      }
    }
  } catch (e) { /* sessiz — sayaç kritik değil */ }
}

/** Service worker kaydı — PWA (03 §9) */
export function pwaKur() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol === 'file:') return; // file:// üzerinde SW çalışmaz
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(() => { /* sessiz */ });
  });
}
