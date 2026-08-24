// pages/know-how.js — Know-how Notları (çapraz liste)
// Ç2 (onaylı): FR-10 know-how'ı şirket sayfasının İÇİNDE tutar — bu ekran onu
// bozmaz, üstüne tüm şirketleri kapsayan çapraz bir liste ekler. Referans
// görselde "Know-how Notları" ayrı bir sidebar maddesi olarak yer alıyor.
// Aşama 4 eki. Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur, rolVar } from '../app-shell.js?v=20260824-operasyon-notlari';
import { getKnowHowNotlari, getSirketler, postKnowHow } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, tarih, gecenSure, toast, guvenli, butonlaCalis,
  modal, bosDurum, yukleniyor, artimliListe
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumNotlar = [];
let sirketHavuzu = [];
const filtre = { arama: '', sirket_id: '' };

// Ç8 — şirkete özel içerik erişimi: know-how, MT/OGY olarak atandığın
// şirketlerle sınırlıdır. Kapı api-client.js'te; buradaki metin yalnızca
// kullanıcıya listenin neden kısa olduğunu açıklar.
function erisimNotu() {
  return rolVar('bilgi_uzmani', 'admin')
    ? 'Bilgi Uzmanı/Admin rolünde tüm şirketlerin notları listelenir. Bu ekran şirket sayfasındaki operasyon notu bölümünün yerine geçmez — onu tamamlayan çapraz bir görünümdür.'
    : 'Yalnızca MT/OGY olarak atandığın şirketlerin notları listelenir. Diğer şirketlerin notu, o şirketin ekibine özeldir.';
}

function kullaniciUnvani(kullanici) {
  return ({ operasyon: 'Müşteri Temsilcisi', bilgi_uzmani: 'Bilgi Uzmanı', admin: 'Yönetici' })[kullanici?.rol] || 'Kullanıcı';
}

function satir(n) {
  const yazar = n.yazan || { id: 'u1', ad: 'Bilinmeyen kullanıcı' };
  return `<article class="ds-kh-satir" data-id="${kacir(n.id)}">
    <div class="ds-kh-yazar" data-kolon="Ekleyen">
      <span class="ds-kullanici-foto" data-avatar="${kacir(yazar.id)}" role="img"
        aria-label="${kacir(yazar.ad)} profil fotoğrafı"></span>
      <span><strong>${kacir(yazar.ad)}</strong><small>${kacir(kullaniciUnvani(yazar))}</small></span>
    </div>
    <div class="ds-kh-sirket" data-kolon="Şirket">
      ${n.sirket ? `<a href="sirket.html?id=${kacir(n.sirket.id)}">${kacir(n.sirket.ad)}</a>` : '<strong>Şirket bulunamadı</strong>'}
      <small>${ikon('lock')}Şirkete özel</small>
    </div>
    <div class="ds-kh-not" data-kolon="Operasyon notu">
      <p>${kacir(n.metin)}</p>
      ${n.tarih ? `<time title="${kacir(tarih(n.tarih))}">${ikon('clock')}${kacir(gecenSure(n.tarih))}</time>` : ''}
    </div>
    <div class="ds-kh-aksiyon" data-kolon="Aksiyon">
      ${n.sirket ? `<a href="sirket.html?id=${kacir(n.sirket.id)}" title="Şirket sayfasına git" aria-label="${kacir(n.sirket.ad)} şirket sayfasına git">
        ${ikon('arrow')}</a>` : ''}
    </div>
  </article>`;
}

function uygula() {
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  const liste = tumNotlar.filter(n =>
    (!filtre.sirket_id || n.sirket_id === filtre.sirket_id) &&
    (!q || n.metin.toLocaleLowerCase('tr-TR').includes(q))
  );
  $('#f-ozet').textContent = `${liste.length} / ${tumNotlar.length} not`;
  $('#kh-toplam').textContent = tumNotlar.length;
  artimliListe({
    hedef: '#liste', kayitlar: liste, adim: 20, satirFn: satir,
    bosFn: () => bosDurum('Bu filtrelerle not bulunamadı',
      rolVar('bilgi_uzmani', 'admin')
        ? 'Operasyon notları şirket sayfalarından da eklenebilir.'
        : 'Burada yalnızca MT/OGY olarak atandığın şirketlerin notları listelenir.')
  });
}

async function notEkleAc(yenileFn) {
  if (!sirketHavuzu.length) {
    toast('Not ekleyebileceğin bir şirket yok — MT/OGY ataması gerekiyor.', 'hata');
    return;
  }
  const m = modal({
    baslik: 'Operasyon notu ekle',
    sinif: 'ds-kh-ekle-modal',
    genislik: '640px',
    govde: `<div class="ds-kh-modal-bilgi">${ikon('lock')}<span><strong>Şirkete özel operasyon bilgisi</strong>
        <small>Bu not yalnızca ilgili şirketin erişim kapsamındaki ekiplerle paylaşılır.</small></span></div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="n-sirket">Şirket *</label>
        <select class="ds-girdi" id="n-sirket">
          <option value="">Şirket seç…</option>
          ${sirketHavuzu.map(c => `<option value="${kacir(c.id)}">${kacir(c.ad)}</option>`).join('')}
        </select>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="n-metin">Not *</label>
        <textarea class="ds-girdi" id="n-metin" rows="5"
          placeholder="Bu şirkete özel, hiçbir yerde yazılı olmayan operasyonel bilgi…"></textarea>
        <div class="ds-ipucu">Kişiye bağlı kalan süreç, istisna ve iletişim bilgisini kısa ve uygulanabilir biçimde yaz.</div>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn olumlu" data-kaydet>${ikon('check')}Notu ekle</button>`
  });
  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kaydet]');
    if (!btn) return;
    const sid = $('#n-sirket', m.el).value;
    const metin = $('#n-metin', m.el).value.trim();
    if (!sid) { toast('Şirket seç.', 'hata'); return; }
    if (!metin) { toast('Not metni boş olamaz.', 'hata'); return; }
    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => postKnowHow(sid, { metin }), { mesaj: 'Not eklenemedi.' });
      if (r) { m.kapat(); toast('Operasyon notu eklendi.', 'olumlu'); await yenileFn(); }
    });
  });
}

(async function baslat() {
  document.body.dataset.sayfa = 'know-how';
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Operasyon Notları' });
  if (erisimYok) return;
  pwaKur();

  html('#ds-icerik', `<div class="ds-kh">
    <section class="ds-kh-hero">
      <span class="ds-kh-hero-ikon">${ikon('note')}</span>
      <div class="ds-kh-hero-metin">
        <span>Operasyonel kurumsal hafıza</span>
        <h1>Operasyon Notları</h1>
        <p>Şirketlere özgü süreç, istisna ve devir teslim bilgisini erişim kapsamına göre tek görünümde yönet.</p>
      </div>
      <div class="ds-kh-hero-aksiyon">
        <span class="ds-kh-sayac"><b id="kh-toplam">—</b><small>Erişilebilir not</small></span>
        <button class="ds-kh-ekle-btn" data-not-ekle>${ikon('plus')}Yeni not</button>
      </div>
    </section>
    <div class="ds-kh-kapsam">${ikon('shield')}<span>${kacir(erisimNotu())}</span></div>
    <section class="ds-kh-panel" aria-label="Operasyon notları">
      <header class="ds-kh-araclar">
        <label class="ds-kh-arama" for="f-arama">${ikon('search')}
          <input id="f-arama" type="search" placeholder="Not içeriğinde ara…" autocomplete="off"></label>
        <select class="ds-kh-secim" id="f-sirket" aria-label="Şirkete göre filtrele"><option value="">${rolVar('bilgi_uzmani', 'admin') ? 'Tüm şirketler' : 'Şirketlerim'}</option></select>
        <span class="ds-kh-sonuc" id="f-ozet">—</span>
      </header>
      <div class="ds-kh-tablo-baslik" role="row">
        <span>Ekleyen</span><span>Şirket</span><span>Operasyon notu</span><span aria-label="Şirket sayfası"></span>
      </div>
      <div id="liste">${yukleniyor(3)}</div>
    </section>
  </div>`);
  koseDasiEkle();

  const yenile = async () => {
    const [notlar, sirketler] = await Promise.all([
      guvenli(() => getKnowHowNotlari(), { hedef: '#liste', mesaj: 'Notlar yüklenemedi.' }),
      guvenli(() => getSirketler(), { mesaj: 'Şirketler yüklenemedi.' })
    ]);
    if (!notlar) return;
    tumNotlar = notlar;
    // Ç8: not yazılabilecek/filtrelenebilecek şirketler erişim alanıyla sınırlı.
    sirketHavuzu = (sirketler || []).filter(c => c.erisim !== false);
    const sSel = $('#f-sirket');
    if (sSel.options.length <= 1) {
      for (const c of sirketHavuzu) sSel.insertAdjacentHTML('beforeend',
        `<option value="${kacir(c.id)}">${kacir(c.ad)}</option>`);
    }
    uygula();
  };

  await yenile();

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-sirket').addEventListener('change', e => { filtre.sirket_id = e.target.value; uygula(); });

  $('#ds-icerik').addEventListener('click', e => {
    if (e.target.closest('[data-not-ekle]')) return notEkleAc(yenile);
  });
})();
