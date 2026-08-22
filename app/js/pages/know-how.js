// pages/know-how.js — Know-how Notları (çapraz liste)
// Ç2 (onaylı): FR-10 know-how'ı şirket sayfasının İÇİNDE tutar — bu ekran onu
// bozmaz, üstüne tüm şirketleri kapsayan çapraz bir liste ekler. Referans
// görselde "Know-how Notları" ayrı bir sidebar maddesi olarak yer alıyor.
// Aşama 4 eki. Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getKnowHowNotlari, getSirketler, postKnowHow, postFlag } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, rozet, tarih, gecenSure, toast, guvenli, butonlaCalis,
  modal, bosDurum, yukleniyor, artimliListe, bilgiKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumNotlar = [];
let sirketHavuzu = [];
const filtre = { arama: '', sirket_id: '', durum: '' };

function satir(n) {
  return `<article class="ds-satir">
    <div class="ds-satir-ust">
      <div class="ds-satir-baslik" style="font-weight:400;white-space:pre-wrap">${kacir(n.metin)}</div>
      ${n.durum !== 'yayinda' ? rozet(n.durum) : ''}
    </div>
    <div class="ds-satir-meta">
      ${n.sirket ? `<span>${ikon('building')}
        <a href="sirket.html?id=${kacir(n.sirket.id)}">${kacir(n.sirket.ad)}</a></span>` : ''}
      <span>${ikon('user')} ${kacir(n.yazan?.ad || '—')}</span>
      ${n.tarih ? `<span>${ikon('clock')} ${kacir(gecenSure(n.tarih))}</span>` : ''}
    </div>
    <div class="ds-satir-aksiyon">
      ${n.sirket ? `<a class="ds-btn sade kucuk" href="sirket.html?id=${kacir(n.sirket.id)}">
        ${ikon('external')}Şirket sayfası</a>` : ''}
      <button class="ds-btn sade kucuk" data-flag="${kacir(n.id)}">${ikon('flag')}Raporla</button>
    </div>
  </article>`;
}

function uygula() {
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  const liste = tumNotlar.filter(n =>
    (!filtre.sirket_id || n.sirket_id === filtre.sirket_id) &&
    (!filtre.durum || n.durum === filtre.durum) &&
    (!q || n.metin.toLocaleLowerCase('tr-TR').includes(q))
  );
  $('#f-ozet').textContent = `${liste.length} / ${tumNotlar.length} not`;
  artimliListe({
    hedef: '#liste', kayitlar: liste, adim: 20, satirFn: satir,
    bosFn: () => bosDurum('Bu filtrelerle not bulunamadı',
      'Know-how notları şirket sayfalarından da eklenebilir.')
  });
}

async function notEkleAc(yenileFn) {
  const m = modal({
    baslik: 'Know-how notu ekle',
    govde: `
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
        <div class="ds-ipucu">Devir teslimde en çok işe yarayan bilgi türü budur (Vizyon İlke #5).</div>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn birincil" data-kaydet>${ikon('check')}Notu ekle</button>`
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
      if (r) { m.kapat(); toast('Know-how notu eklendi.', 'olumlu'); await yenileFn(); }
    });
  });
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Know-how Notları' });
  if (erisimYok) return;
  pwaKur();

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi ds-basliksatir">
      <div>
        <h1>Know-how Notları</h1>
        <p>Tüm şirketlerin şirket-özel operasyonel bilgisi tek listede.
           Şirket bazlı görünüm için ilgili şirket sayfasına git.</p>
      </div>
      <button class="ds-btn birincil" data-not-ekle>${ikon('plus')}Not ekle</button>
    </div>
    ${bilgiKutu('Bu ekran, şirket sayfasındaki know-how bölümünün yerine geçmez — onu tamamlayan çapraz bir görünümdür (FR-10 korunur).')}
    <div class="ds-filtreler">
      <input class="ds-girdi" id="f-arama" type="search" placeholder="Not içinde ara…">
      <select class="ds-girdi" id="f-sirket"><option value="">Tüm şirketler</option></select>
      <select class="ds-girdi" id="f-durum">
        <option value="">Tüm durumlar</option>
        <option value="yayinda">Yayında</option>
        <option value="oneri">Öneri</option>
      </select>
      <span class="ds-filtre-ozet" id="f-ozet"></span>
    </div>
    <div id="liste">${yukleniyor(3)}</div>`);
  koseDasiEkle();

  const yenile = async () => {
    const [notlar, sirketler] = await Promise.all([
      guvenli(() => getKnowHowNotlari(), { hedef: '#liste', mesaj: 'Notlar yüklenemedi.' }),
      guvenli(() => getSirketler(), { mesaj: 'Şirketler yüklenemedi.' })
    ]);
    if (!notlar) return;
    tumNotlar = notlar;
    sirketHavuzu = sirketler || [];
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
  $('#f-durum').addEventListener('change', e => { filtre.durum = e.target.value; uygula(); });

  $('#ds-icerik').addEventListener('click', async e => {
    if (e.target.closest('[data-not-ekle]')) return notEkleAc(yenile);
    const flag = e.target.closest('[data-flag]');
    if (flag) {
      const { metinSor } = await import('../ui.js');
      const gerekce = await metinSor({
        baslik: 'Notu raporla',
        aciklama: 'Rapor Bilgi Uzmanı havuzuna gider.',
        yerTutucu: 'Örn: İletişim kişisi değişti, not güncel değil.'
      });
      if (!gerekce) return;
      const r = await guvenli(() => postFlag({
        hedef_tip: 'kb_kaydi', hedef_id: flag.dataset.flag, gerekce
      }), { mesaj: 'Rapor oluşturulamadı.' });
      if (r) toast('Rapor iletildi.', 'olumlu');
    }
  });
})();
