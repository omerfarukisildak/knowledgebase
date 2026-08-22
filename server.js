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
  '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.gif': 'image/gif'
};

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const dosya = path.join(KOK, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
  if (!dosya.startsWith(KOK)) { res.writeHead(403).end('Forbidden'); return; }
  fs.readFile(dosya, (err, veri) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Bulunamadı: ' + p); return; }
    const tip = TIPLER[path.extname(dosya)] || 'application/octet-stream';

    // Safari <video> için Range yanıtı ZORUNLU: 206 alamazsa videoyu hiç
    // oynatmaz. Chrome tolere ettiği için bu eksik kolayca gözden kaçıyor.
    const araliq = req.headers.range;
    if (araliq && tip.startsWith('video/')) {
      const m = /bytes=(\d*)-(\d*)/.exec(araliq);
      const bas = m && m[1] ? parseInt(m[1], 10) : 0;
      const son = m && m[2] ? parseInt(m[2], 10) : veri.length - 1;
      if (bas >= veri.length || son >= veri.length || bas > son) {
        res.writeHead(416, { 'Content-Range': `bytes */${veri.length}` }).end();
        return;
      }
      res.writeHead(206, {
        'Content-Type': tip,
        'Content-Range': `bytes ${bas}-${son}/${veri.length}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': son - bas + 1,
        'Cache-Control': 'no-store'
      });
      res.end(veri.subarray(bas, son + 1));
      return;
    }

    res.writeHead(200, { 'Content-Type': tip, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
    res.end(veri);
  });
}).listen(PORT, () => console.log(`Bilgi Bankası prototipi: http://localhost:${PORT}`));
