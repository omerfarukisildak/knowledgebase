// pages/etiketler.js — Tag yönetimi (FR-11, Aşama 6)
// RACI: "Tag taksonomisi yönetimi" → Bilgi Uzmanı Havuzu R/A, Admin C.
// Bu yüzden ekran hem bilgi_uzmani hem admin rolüne açık (config.js SIDEBAR).
// 09 §3: "Tag taksonomisi bakımı (birleştirme, temizlik) — Aylık, Admin".
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getEtiketler, postEtiket, guncelleEtiket } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, rozet, toast, guvenli, butonlaCalis, modal,
  bosDurum, yukleniyor, bilgiKutu, onayla
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

const KATEGORILER = [
  { id: 'mevzuat', ad: 'Mevzuat' },
  { id: 'urun', ad: 'Ürün' },
  { id: 'surec', ad: 'Süreç / Operasyon' },
  { id: 'destek', ad: 'Destek / SSS' }
];

let tumEtiketler = [];
const filtre = { arama: '', kategori: '', durum: '' };

function satir(t) {
  const kat = KATEGORILER.find(k => k.id === t.kategori);
  return `<tr data-id="${kacir(t.id)}">
    <td><span class="ds-etiket">${kacir(t.ad)}</span></td>
    <td>${kacir(kat?.ad || t.kategori)}</td>
    <td>${rozet(t.durum)}</td>
    <td class="sag">${t.kullanim}</td>
    <td class="sag">
      <button class="ds-btn sade kucuk" data-duzenle="${kacir(t.id)}"
        title="Düzenle">${ikon('pencil')}</button>
      <button class="ds-btn sade kucuk" data-durum="${kacir(t.id)}"
        title="${t.durum === 'aktif' ? 'Pasife al' : 'Aktifleştir'}">
        ${t.durum === 'aktif' ? ikon('eyeoff') : ikon('eye')}</button>
    </td>
  </tr>`;
}

function uygula() {
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  const liste = tumEtiketler.filter(t =>
    (!filtre.kategori || t.kategori === filtre.kategori) &&
    (!filtre.durum || t.durum === filtre.durum) &&
    (!q || t.ad.includes(q))
  );
  $('#f-ozet').textContent = `${liste.length} / ${tumEtiketler.length} etiket`;
  html('#liste', liste.length
    ? `<div class="ds-tablo-sarici"><table class="ds-tablo">
        <thead><tr><th>Etiket</th><th>Kategori</th><th>Durum</th>
          <th class="sag">Kullanım</th><th class="sag">Aksiyon</th></tr></thead>
        <tbody>${liste.map(satir).join('')}</tbody></table></div>`
    : bosDurum('Bu filtrelerle etiket bulunamadı'));
}

function ekleAc(yenileFn, mevcut = null) {
  const m = modal({
    baslik: mevcut ? 'Etiketi düzenle' : 'Yeni etiket',
    govde: `
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="e-ad">Etiket adı *</label>
        <input class="ds-girdi" id="e-ad" value="${kacir(mevcut?.ad || '')}"
          placeholder="Örn: kidem-tazminati">
        <div class="ds-ipucu">Küçük harfe çevrilir, boşluklar tire olur.</div>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="e-kategori">Kategori *</label>
        <select class="ds-girdi" id="e-kategori">
          ${KATEGORILER.map(k => `<option value="${k.id}"
            ${mevcut?.kategori === k.id ? 'selected' : ''}>${kacir(k.ad)}</option>`).join('')}
        </select>
        <div class="ds-ipucu">PRD §7: üç boyutlu etiketleme — Kategori / Etiket / Hedef kitle.</div>
      </div>
      ${mevcut ? `<div class="ds-alan">
        <label class="ds-etiket-yazi" for="e-durum">Durum</label>
        <select class="ds-girdi" id="e-durum">
          <option value="aktif" ${mevcut.durum === 'aktif' ? 'selected' : ''}>Aktif</option>
          <option value="pasif" ${mevcut.durum === 'pasif' ? 'selected' : ''}>Pasif</option>
        </select>
      </div>` : ''}`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn birincil" data-kaydet>${ikon('check')}${mevcut ? 'Kaydet' : 'Ekle'}</button>`
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kaydet]');
    if (!btn) return;
    const ad = $('#e-ad', m.el).value.trim();
    const kategori = $('#e-kategori', m.el).value;
    if (!ad) { toast('Etiket adı boş olamaz.', 'hata'); return; }
    await butonlaCalis(btn, async () => {
      const r = mevcut
        ? await guvenli(() => guncelleEtiket(mevcut.id, {
            ad, kategori, durum: $('#e-durum', m.el)?.value
          }), { mesaj: 'Etiket güncellenemedi.' })
        : await guvenli(() => postEtiket({ ad, kategori }), { mesaj: 'Etiket eklenemedi.' });
      if (r) { m.kapat(); toast(mevcut ? 'Etiket güncellendi.' : 'Etiket eklendi.', 'olumlu'); await yenileFn(); }
    });
  });
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Etiketler' });
  if (erisimYok) return;
  pwaKur();

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi ds-basliksatir">
      <div>
        <h1>Etiketler</h1>
        <p>Tag taksonomisi. Etiketler otomatik cevap eşleştirmesinin ve
           Derin Araştırma kaynak haritasının temelidir.</p>
      </div>
      <button class="ds-btn birincil" data-ekle>${ikon('plus')}Yeni etiket</button>
    </div>
    ${bilgiKutu('Kullanımda olan bir etiket silinmez, pasife alınır — geçmiş kayıtların etiketleri bozulmasın (09 §3 taksonomi bakımı).')}
    <div class="ds-filtreler">
      <input class="ds-girdi" id="f-arama" type="search" placeholder="Etiket ara…">
      <select class="ds-girdi" id="f-kategori">
        <option value="">Tüm kategoriler</option>
        ${KATEGORILER.map(k => `<option value="${k.id}">${kacir(k.ad)}</option>`).join('')}
      </select>
      <select class="ds-girdi" id="f-durum">
        <option value="">Tüm durumlar</option>
        <option value="aktif">Aktif</option>
        <option value="pasif">Pasif</option>
      </select>
      <span class="ds-filtre-ozet" id="f-ozet"></span>
    </div>
    <div id="liste">${yukleniyor(2)}</div>`);
  koseDasiEkle();

  const yenile = async () => {
    const kayitlar = await guvenli(() => getEtiketler(),
      { hedef: '#liste', mesaj: 'Etiketler yüklenemedi.' });
    if (kayitlar) { tumEtiketler = kayitlar; uygula(); }
  };

  await yenile();

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-kategori').addEventListener('change', e => { filtre.kategori = e.target.value; uygula(); });
  $('#f-durum').addEventListener('change', e => { filtre.durum = e.target.value; uygula(); });

  $('#ds-icerik').addEventListener('click', async e => {
    if (e.target.closest('[data-ekle]')) return ekleAc(yenile);

    const d = e.target.closest('[data-duzenle]');
    if (d) {
      const t = tumEtiketler.find(x => x.id === d.dataset.duzenle);
      if (t) ekleAc(yenile, t);
      return;
    }

    const s = e.target.closest('[data-durum]');
    if (s) {
      const t = tumEtiketler.find(x => x.id === s.dataset.durum);
      if (!t) return;
      const yeni = t.durum === 'aktif' ? 'pasif' : 'aktif';
      if (yeni === 'pasif' && t.kullanim > 0) {
        const emin = await onayla({
          baslik: 'Etiketi pasife al',
          mesaj: `"${t.ad}" etiketi ${t.kullanim} kayıtta kullanılıyor. Pasife alınırsa yeni sorularda önerilmez ama mevcut kayıtlarda kalır.`,
          onayMetni: 'Pasife al'
        });
        if (!emin) return;
      }
      return butonlaCalis(s, async () => {
        const r = await guvenli(() => guncelleEtiket(t.id, { durum: yeni }),
          { mesaj: 'Durum değiştirilemedi.' });
        if (r) { toast(`Etiket ${yeni} yapıldı.`, 'olumlu'); await yenile(); }
      });
    }
  });
})();
