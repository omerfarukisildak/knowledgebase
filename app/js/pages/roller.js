// pages/roller.js — Roller ve Yetkiler (salt-okur matris)
// Ç3 (onaylı): FR-22'nin ikinci yarısı. İçerik uydurulmadı — doğrudan
// PRD §3 (Roller ve Yetkiler tablosu), 06-raci-matrisi.md ve config.js'teki
// SIDEBAR rol filtresinden TÜRETİLİR. Bu yüzden salt-okurdur: kaynağı
// dokümanlar ve kod, bu ekran değil.
// Veri erişimi: SADECE api-client.js (kullanıcı sayıları için).

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getKullanicilar } from '../api-client.js';
import { SIDEBAR, ROL_ETIKETLERI } from '../config.js';
import { ikon } from '../ikonlar.js';
import { $, html, kacir, rolAdi, guvenli, yukleniyor, bilgiKutu } from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

const ROLLER = ['operasyon', 'bilgi_uzmani', 'admin'];

// PRD §3 "Roller ve Yetkiler" tablosundan birebir
const YETKILER = [
  { ad: 'Soru sorma', operasyon: 'tam', bilgi_uzmani: 'tam', admin: 'tam',
    not: 'Admin için referans tasarımdaki sidebar temel alındı (bkz. NOTLAR.md V11).' },
  { ad: 'Otomatik cevabı değerlendirme (yeterli/yetersiz)', operasyon: 'tam', bilgi_uzmani: 'tam', admin: 'tam' },
  { ad: 'Etiket düzenleme (soru üzerinde)', operasyon: 'tam', bilgi_uzmani: 'tam', admin: 'tam' },
  { ad: 'Soruyu eskale etme', operasyon: 'tam', bilgi_uzmani: 'tam', admin: 'tam' },
  { ad: 'Flag / rapor gönderme', operasyon: 'tam', bilgi_uzmani: 'tam', admin: 'tam' },
  { ad: 'Derin Araştırma tetikleme', operasyon: 'tam', bilgi_uzmani: 'tam', admin: 'tam' },
  { ad: 'Know-how notu ekleme', operasyon: 'tam', bilgi_uzmani: 'tam', admin: 'tam',
    not: 'Ç8: Operasyon Uzmanı yalnızca MT/OGY olarak atandığı şirketlere not ekleyebilir.' },
  { ad: 'Şirkete özel içerik görme (know-how + şirkete özel soru)', operasyon: 'kismi', bilgi_uzmani: 'tam', admin: 'tam',
    not: 'Ç8: Operasyon Uzmanı yalnızca atandığı şirketlerde (mt_ids / ogy_id) görür. Şirket kaydı ve şirket sayfası herkese açıktır; içerik atanmış ekibe özeldir. Bilgi Uzmanı/Admin muaf — cevaplayan ve onaylayan taraf.' },
  { ad: 'Eskalasyon havuzundan soru cevaplama', operasyon: 'yok', bilgi_uzmani: 'tam', admin: 'okur',
    not: 'Havuz kişiye atanmaz — havuzdaki herkes aynı kuyruğu görür (PRD §3).' },
  { ad: 'Verified statüsü verme', operasyon: 'yok', bilgi_uzmani: 'tam', admin: 'yok',
    not: 'RACI: yalnızca Bilgi Uzmanı Havuzu R/A.' },
  { ad: 'AI cevabını verified\'a yükseltme', operasyon: 'yok', bilgi_uzmani: 'tam', admin: 'yok' },
  { ad: 'Cevabı Bilgi Bankası kaydına dönüştürme', operasyon: 'yok', bilgi_uzmani: 'tam', admin: 'okur',
    not: 'V44: onay kademesi kaldırıldı. Uzman cevabı doğrudan kalıcı bilgiye dönüşür; şirkete özel içeriğin genelleştirilmesi kaydı yazma anında zorunlu.' },
  { ad: 'KB kaydı güncelleme (sürümleme)', operasyon: 'yok', bilgi_uzmani: 'tam', admin: 'yok' },
  { ad: 'Flag inceleme ve kapatma', operasyon: 'yok', bilgi_uzmani: 'tam', admin: 'okur' },
  { ad: 'Tag taksonomisi yönetimi', operasyon: 'yok', bilgi_uzmani: 'tam', admin: 'tam',
    not: 'RACI: Bilgi Uzmanı Havuzu R/A, Admin C — ikisi de yönetebilir.' },
  { ad: 'Şirket kaydı birleştirme', operasyon: 'yok', bilgi_uzmani: 'yok', admin: 'tam',
    not: 'RACI: Admin R/A. 03 §8: aksiyon yalnızca Admin arayüzünde görünür.' },
  { ad: 'Kullanıcı ve rol yönetimi', operasyon: 'yok', bilgi_uzmani: 'yok', admin: 'tam' },
  { ad: 'Metrik paneline erişim', operasyon: 'yok', bilgi_uzmani: 'yok', admin: 'tam' },
  { ad: 'Ayarlar', operasyon: 'yok', bilgi_uzmani: 'yok', admin: 'tam' }
];

const ISARET = {
  tam:   `<span class="ds-rozet yesil">${ikon('check')}Yapabilir</span>`,
  okur:  `<span class="ds-rozet mavi">${ikon('eye')}Salt görüntüler</span>`,
  // Ç8: erişim rolden değil şirket atamasından geliyor — üçüncü bir durum gerekti.
  kismi: `<span class="ds-rozet amber">${ikon('shield')}Atandığı şirketlerde</span>`,
  yok:   `<span class="ds-rozet notr">—</span>`
};

function yetkiTablosu() {
  return `<div class="ds-tablo-sarici"><table class="ds-tablo" style="min-width:860px">
    <thead><tr><th>Yetki</th>
      ${ROLLER.map(r => `<th>${kacir(rolAdi(r))}</th>`).join('')}
    </tr></thead>
    <tbody>${YETKILER.map(y => `<tr>
      <td><strong>${kacir(y.ad)}</strong>
        ${y.not ? `<span class="ds-kucuk ds-soluk" style="display:block;font-weight:400;margin-top:3px">${kacir(y.not)}</span>` : ''}</td>
      ${ROLLER.map(r => `<td>${ISARET[y[r]] || ISARET.yok}</td>`).join('')}
    </tr>`).join('')}</tbody></table></div>`;
}

function ekranTablosu() {
  const maddeler = SIDEBAR.flatMap(g => g.maddeler.map(m => ({ ...m, grup: g.baslik })));
  return `<div class="ds-tablo-sarici"><table class="ds-tablo" style="min-width:780px">
    <thead><tr><th>Ekran</th><th>Grup</th>
      ${ROLLER.map(r => `<th>${kacir(rolAdi(r))}</th>`).join('')}
    </tr></thead>
    <tbody>${maddeler.map(m => `<tr>
      <td><strong>${kacir(m.ad)}</strong>
        <span class="ds-kucuk ds-soluk ds-mono" style="display:block">${kacir(m.yol)}</span></td>
      <td class="ds-kucuk ds-soluk">${kacir(m.grup)}</td>
      ${ROLLER.map(r => {
        if (!(m.roller || []).includes(r)) return `<td>${ISARET.yok}</td>`;
        return `<td>${(m.saltOkur || []).includes(r) ? ISARET.okur : ISARET.tam}</td>`;
      }).join('')}
    </tr>`).join('')}</tbody></table></div>`;
}

function rolOzeti(kullanicilar) {
  return `<div class="ds-metrikler" style="margin-bottom:24px">
    ${ROLLER.map(r => {
      const sayi = kullanicilar.filter(u => u.rol === r).length;
      const aktif = kullanicilar.filter(u => u.rol === r && u.aktif).length;
      return `<div class="ds-metrik">
        <div class="ds-metrik-deger">${sayi}</div>
        <div class="ds-metrik-ad">${kacir(rolAdi(r))}</div>
        <div class="ds-metrik-alt">${aktif} aktif</div>
      </div>`;
    }).join('')}
  </div>`;
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Roller ve Yetkiler' });
  if (erisimYok) return;
  pwaKur();
  html('#ds-icerik', yukleniyor(2));
  koseDasiEkle();

  const kullanicilar = await guvenli(() => getKullanicilar(),
    { hedef: '#ds-icerik', mesaj: 'Kullanıcılar yüklenemedi.' });
  if (!kullanicilar) return;

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi">
      <h1>Roller ve Yetkiler</h1>
      <p>Hangi rol neyi yapabilir. Kişi bazlı rol ataması için
         <a href="kullanicilar.html">Kullanıcılar</a> ekranına git.</p>
    </div>

    ${bilgiKutu('Bu ekran salt görüntülemedir. Matris uydurulmamıştır — PRD §3, 06-RACI matrisi ve uygulamanın sidebar rol filtresinden türetilir. Yetki değişikliği doküman + kod değişikliği gerektirir.')}

    ${rolOzeti(kullanicilar)}

    <h2 style="margin:0 0 12px">Yetki matrisi</h2>
    <p class="ds-kucuk ds-soluk" style="margin:-6px 0 14px">Kaynak: PRD §3 + 06-raci-matrisi.md</p>
    ${yetkiTablosu()}

    <h2 style="margin:30px 0 12px">Ekran erişim matrisi</h2>
    <p class="ds-kucuk ds-soluk" style="margin:-6px 0 14px">
      Kaynak: 03-veri-modeli-ve-mimari.md §8 + referans tasarımdaki sidebar yapısı.
      Bu tablo canlı olarak <span class="ds-mono">js/config.js → SIDEBAR</span>'dan okunur —
      sidebar'a bir madde eklendiğinde burada da otomatik görünür.</p>
    ${ekranTablosu()}

    <div class="ds-kart" style="margin-top:24px">
      <div class="ds-kart-baslik">${ikon('info')}<h3>Henüz uygulanmayan yetki kuralları</h3></div>
      <ul class="ds-kucuk ds-soluk" style="padding-left:18px;margin:0;line-height:1.9">
        <li><strong>Dört göz ilkesi</strong> (cevaplayan ≠ onaylayan) — PRD §11 ve
            04-KVKK §12'de açık soru. V44 ile KB onay kademesi kaldırıldığı için
            prototipte ikinci bir göz hiç yok: uzman cevabı doğrudan kalıcı bilgi
            oluyor. Kalite kontrolü sonradan işliyor (rapor/flag akışı + sürümleme).</li>
        <li><strong>SSO tabanlı rol türetme</strong> — 04-KVKK §10; prototipte rol
            mock login ile seçilir.</li>
        <li><strong>Ham PII görüntüleme yetkisi ve audit log</strong> — 04-KVKK §5-6;
            prototipte ham PII saklanmadığı için ayrı yetki katmanı yok.</li>
      </ul>
    </div>`);
})();
