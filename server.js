// server.js — Yalnızca yerel geliştirme/önizleme için basit statik sunucu.
// Prototipin kendisi bu dosyaya bağlı DEĞİLDİR; app/ klasörü herhangi bir
// statik sunucudan (veya bir CDN'den) olduğu gibi servis edilebilir.
const http = require('http');
const fs = require('fs');
const path = require('path');

const KOK = path.join(__dirname, 'app');
const PORT = process.env.PORT || 8765;
const TIPLER = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json'
};

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const dosya = path.join(KOK, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
  if (!dosya.startsWith(KOK)) { res.writeHead(403).end('Forbidden'); return; }
  fs.readFile(dosya, (err, veri) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bulunamadı: ' + p); return; }
    res.writeHead(200, { 'Content-Type': TIPLER[path.extname(dosya)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(veri);
  });
}).listen(PORT, () => console.log(`Bilgi Bankası prototipi: http://localhost:${PORT}`));
