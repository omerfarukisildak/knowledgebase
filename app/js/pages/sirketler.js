// pages/sirketler.js — Şirketler (Aşama 4)
// 03 §8 notu: "«Şirketler» ekranı tüm rollerde AYNI BİLEŞENDİR, ama aksiyonlar
// role göre değişir: mükerrer şirket birleştirme aksiyonu YALNIZCA Admin'de görünür"
// (RACI: "Şirket kaydı yönetimi/birleştirme" → Admin R/A).
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur, rolVar } from '../app-shell.js';
import { getSirketler, birlestirSirket } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, rozet, toast, guvenli, butonlaCalis, modal,
  bosDurum, yukleniyor, bilgiKutu, uyariKutu, onayla
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumSirketler = [];
let adminMi = false;

function kart(c) {
  return `<article class="ds-satir">
    <div class="ds-satir-ust">
      <div class="ds-satir-baslik">
        <a href="sirket.html?id=${kacir(c.id)}">${kacir(c.ad)}</a>
      </div>
      ${rozet(c.durum)}
    </div>
    <div class="ds-satir-meta">
      <span>${ikon('user')} MT: ${kacir(c.mt?.ad || 'atanmamış')}</span>
      <span>${ikon('roles')} OGY: ${kacir(c.ogy?.ad || 'atanmamış')}</span>
      <span>${ikon('question')} ${c.soru_sayisi} soru</span>
      <span>${ikon('note')} ${c.know_how_sayisi} know-how notu</span>
    </div>
    <div class="ds-satir-aksiyon">
      <a class="ds-btn kucuk" href="sirket.html?id=${kacir(c.id)}">${ikon('eye')}Şirket sayfası</a>
      <a class="ds-btn kucuk" href="yeni-soru.html?sirket=${kacir(c.id)}">${ikon('question')}Bu şirket için soru sor</a>
      ${adminMi ? `<button class="ds-btn kucuk" data-birlestir="${kacir(c.id)}">${ikon('merge')}Birleştir</button>` : ''}
    </div>
  </article>`;
}

function birlestirAc(kaynakId, yenileFn) {
  const kaynak = tumSirketler.find(c => c.id === kaynakId);
  const digerleri = tumSirketler.filter(c => c.id !== kaynakId);
  if (!digerleri.length) { toast('Birleştirilecek başka şirket yok.', 'hata'); return; }

  const m = modal({
    baslik: 'Mükerrer şirket kaydını birleştir',
    govde: `${uyariKutu('Bu işlem geri alınamaz. Kaynak şirketin tüm soruları, know-how notları ve KB kayıtları hedef şirkete taşınır, kaynak kayıt silinir.')}
      <div class="ds-alan">
        <label class="ds-etiket-yazi">Kaynak (silinecek)</label>
        <input class="ds-girdi" value="${kacir(kaynak.ad)}" readonly>
        <div class="ds-ipucu">${kaynak.soru_sayisi} soru · ${kaynak.know_how_sayisi} know-how notu taşınacak.</div>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="hedef">Hedef (kalacak) *</label>
        <select class="ds-girdi" id="hedef">
          <option value="">Hedef şirket seç…</option>
          ${digerleri.map(c => `<option value="${kacir(c.id)}">${kacir(c.ad)}</option>`).join('')}
        </select>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn olumsuz" data-onay>${ikon('merge')}Birleştir</button>`
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-onay]');
    if (!btn) return;
    const hedefId = $('#hedef', m.el).value;
    if (!hedefId) { toast('Hedef şirket seç.', 'hata'); return; }
    const hedef = tumSirketler.find(c => c.id === hedefId);
    const emin = await onayla({
      baslik: 'Emin misin?',
      mesaj: `"${kaynak.ad}" kaydı silinecek ve tüm içeriği "${hedef.ad}" altına taşınacak.`,
      onayMetni: 'Evet, birleştir', tehlikeli: true
    });
    if (!emin) return;
    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => birlestirSirket({ kaynak_id: kaynakId, hedef_id: hedefId }),
        { mesaj: 'Birleştirme yapılamadı.' });
      if (!r) return;
      m.kapat();
      toast(`${r.silinen} → ${r.hedef.ad} birleştirildi (${r.tasinan_kayit} kayıt taşındı).`, 'olumlu');
      await yenileFn();
    });
  });
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Şirketler' });
  if (erisimYok) return;
  pwaKur();
  adminMi = rolVar('admin');

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi">
      <h1>Şirketler</h1>
      <p>Her şirketin sayfası, o şirketle ilişkilendirilmiş tüm soru, cevap, etiket ve
         know-how notunu bir arada gösterir — <strong>kim sorduğuna bakılmaksızın</strong>.</p>
    </div>
    ${adminMi
      ? bilgiKutu('Admin rolündesin: mükerrer kayıtları birleştirme aksiyonu görünür (RACI: Şirket kaydı yönetimi/birleştirme → Admin).')
      : ''}
    <div id="liste">${yukleniyor(3)}</div>`);
  koseDasiEkle();

  const yenile = async () => {
    const kayitlar = await guvenli(() => getSirketler(),
      { hedef: '#liste', mesaj: 'Şirketler yüklenemedi.' });
    if (!kayitlar) return;
    tumSirketler = kayitlar;
    html('#liste', kayitlar.length
      ? `<div class="ds-liste">${kayitlar.map(kart).join('')}</div>`
      : bosDurum('Kayıtlı şirket yok'));
  };

  await yenile();

  $('#liste').addEventListener('click', e => {
    const b = e.target.closest('[data-birlestir]');
    if (b) birlestirAc(b.dataset.birlestir, yenile);
  });
})();
