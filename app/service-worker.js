// service-worker.js — Temel önbellekleme (12-build-plani Aşama 0/8)
//
// Strateji: app-shell için NETWORK-FIRST, çevrimdışıyken cache'e düşer.
// Cache-first bilinçli olarak SEÇİLMEDİ — prototipte kod değişikliklerinin
// görünmemesine yol açardı; "sessizce eski sürüm sunmak" da PRD §9'un
// "sessizce kırılan akış kabul edilmez" ilkesine aykırıdır (bkz. NOTLAR.md V16).

const CACHE = 'ds-kb-v3-operasyon-notlari';

const KABUK = [
  'index.html', 'dasi.html', 'ana-sayfa.html', 'yeni-soru.html', 'sorular.html',
  'havuz.html', 'dogrulama.html', 'raporlanan.html', 'bilgi-bankasi.html',
  'etiketler.html', 'sirketler.html', 'sirket.html', 'know-how.html',
  'bulten.html', 'bulten-detay.html', 'kullanicilar.html', 'roller.html', 'ayarlar.html', 'metrikler.html',
  'css/styles.css',
  'js/config.js', 'js/log.js', 'js/ikonlar.js', 'js/ui.js',
  'js/api-client.js', 'js/mock-data.js', 'js/app-shell.js', 'js/dasi.js',
  'assets/fonts/figtree-latin.woff2', 'assets/fonts/figtree-latin-ext.woff2',
  'assets/dakika-logo.png',
  'assets/avatars/kullanici-avatar-sprite.png',
  'assets/dasi/dasi-genel.png', 'assets/dasi/dasi-avatar.png',
  'assets/dasi/dasi-error.png',
  // Dasi animasyonları. Henüz konmamış dosyalar allSettled sayesinde kurulumu
  // çökertmez; video eklendikçe bu listeye de bir satır düşülmeli.
  'assets/dasi/dasi-idle.mp4', 'assets/dasi/dasi-thinking.mp4',
  'assets/dasi/dasi-answering.mp4', 'assets/dasi/dasi-expert-help.mp4',
  'assets/dasi/dasi-success.mp4', 'assets/dasi/dasi-error.mp4',
  'manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      // Tek bir dosya eksikse tüm kurulum çökmesin
      .then(c => Promise.allSettled(KABUK.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(adlar => Promise.all(adlar.filter(a => a !== CACHE).map(a => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const istek = e.request;
  if (istek.method !== 'GET') return;
  if (new URL(istek.url).origin !== location.origin) return;

  e.respondWith(
    fetch(istek)
      .then(yanit => {
        if (yanit && yanit.ok) {
          const kopya = yanit.clone();
          caches.open(CACHE).then(c => c.put(istek, kopya)).catch(() => {});
        }
        return yanit;
      })
      .catch(() => caches.match(istek).then(m => m || caches.match('dasi.html')))
  );
});
