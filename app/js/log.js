// log.js — Temel hata yönetimi ve loglama
// PRD §9 / Mimari §13: "Temel hata yönetimi ve loglama bulunur — sessizce
// kırılan akış kabul edilmez." 12-build-plani Aşama 8: "konsola/basit bir log alanına".

const KAYITLAR = [];
const SINIR = 200;

function ekle(seviye, mesaj, detay) {
  const kayit = {
    seviye,
    mesaj,
    detay: detay ? (detay.message || String(detay)) : null,
    zaman: new Date().toISOString().slice(11, 19)
  };
  KAYITLAR.push(kayit);
  if (KAYITLAR.length > SINIR) KAYITLAR.shift();
  const yazici = seviye === 'hata' ? console.error : console.info;
  yazici(`[DS-KB ${kayit.zaman}] ${mesaj}`, detay || '');
  document.dispatchEvent(new CustomEvent('ds-log', { detail: kayit }));
  return kayit;
}

export function log(mesaj, detay) { return ekle('bilgi', mesaj, detay); }
export function hata(mesaj, detay) { return ekle('hata', mesaj, detay); }
export function logKayitlari() { return KAYITLAR.slice(); }

// Yakalanmayan hatalar da sessizce kaybolmasın
window.addEventListener('error', e => ekle('hata', 'Yakalanmayan hata', e.error || e.message));
window.addEventListener('unhandledrejection', e => ekle('hata', 'İşlenmeyen promise reddi', e.reason));
