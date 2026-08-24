// pages/sirketler.js — Şirketler (Aşama 4)
// 03 §8 notu: "«Şirketler» ekranı tüm rollerde AYNI BİLEŞENDİR, ama aksiyonlar
// role göre değişir: mükerrer şirket birleştirme aksiyonu YALNIZCA Admin'de görünür"
// (RACI: "Şirket kaydı yönetimi/birleştirme" → Admin R/A).
//
// V27: ekran kart listesinden tablo görünümüne geçti — Sorular ve Bilgi Bankası
// ekranlarıyla aynı panel/araç çubuğu/filtre/sayfalama düzenini paylaşır.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur, rolVar } from '../app-shell.js';
import { getSirketler, birlestirSirket } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, kisalt, toast, guvenli,
  butonlaCalis, modal, bosDurum, yukleniyor, uyariKutu, onayla, param
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumSirketler = [];
let adminMi = false;
let filtrelenmis = [];
const filtre = { arama: '' };
const SAYFA_BOYUTU = 10;
let aktifSayfa = 1;

/* ── Hücre parçaları ─────────────────────────────────────────────────────── */

function kisiSatiriHTML(kullanici, etiket) {
  if (!kullanici) {
    return `<span class="ds-sirket-kisi-bos">${kacir(etiket)}: atanmamış</span>`;
  }
  return `<span class="ds-sirket-kisi">
    <span class="ds-kullanici-foto ds-kullanici-foto-kucuk" data-avatar="${kacir(kullanici.id)}"
      role="img" aria-label="${kacir(kullanici.ad)} profil fotoğrafı"></span>
    <span>
      <strong>${kacir(kullanici.ad)}</strong>
      <small>${kacir(etiket)}</small>
    </span>
  </span>`;
}

function musteriTemsilcileriHTML(c) {
  const temsilciler = c.mts || (c.mt ? [c.mt] : []);
  if (!temsilciler.length) return '<span class="ds-sirket-kisi-bos">Müşteri temsilcisi atanmamış</span>';
  return `<div class="ds-sirket-mts">
    <span class="ds-sirket-avatar-yigin" aria-hidden="true">
      ${temsilciler.slice(0, 3).map(k => `<span class="ds-kullanici-foto ds-kullanici-foto-kucuk"
        data-avatar="${kacir(k.id)}"></span>`).join('')}
    </span>
    <span class="ds-sirket-mt-adlar">
      <strong>${temsilciler.map(k => kacir(k.ad)).join(', ')}</strong>
      <small>${temsilciler.length} müşteri temsilcisi</small>
    </span>
  </div>`;
}

function soruOzetiHTML(c) {
  const toplam = c.soru_sayisi || 0;
  const acik = Math.max(0, toplam - (c.cozulen_sayisi || 0));
  // Ç8: atanmadığın şirkette "soru yok" demek yanlış olur — kayıt olabilir,
  // görünmüyor. Şirket kaydı listede kalır, içeriği kapalıdır.
  if (c.erisim === false) {
    return `<div class="ds-sirket-soru-durum bos" aria-label="Şirkete özel içerik gizli">
      <span class="ds-sirket-soru-ikon">${ikon('shield')}</span>
      <span><strong>Erişim yok</strong><small>Atanmış MT/OGY ekibine özel</small></span>
    </div>`;
  }
  if (!toplam) {
    return `<div class="ds-sirket-soru-durum bos" aria-label="Henüz soru yok">
      <span class="ds-sirket-soru-ikon">${ikon('question')}</span>
      <span><strong>Henüz soru yok</strong><small>Soru kaydı bulunmuyor</small></span>
    </div>`;
  }
  if (!acik) {
    return `<div class="ds-sirket-soru-durum tamam" aria-label="${toplam} sorunun tümü cevaplandı">
      <span class="ds-sirket-soru-ikon">${ikon('verify')}</span>
      <span><strong>Tümü cevaplandı</strong><small>${toplam} soru tamamlandı</small></span>
    </div>`;
  }
  return `<div class="ds-sirket-soru-durum bekliyor" aria-label="${toplam} toplam, ${acik} cevap bekleyen soru">
    <span class="ds-sirket-soru-ikon">${ikon('clock')}</span>
    <span><strong>${acik} cevap bekliyor</strong><small>${toplam} toplam soru</small></span>
  </div>`;
}

function satir(c) {
  return `<article class="ds-satir ds-sirket-satiri" data-id="${kacir(c.id)}" tabindex="0">
    <div class="ds-sirket-ad" data-kolon="Şirket">
      <span>
        <strong title="${kacir(c.ad)}">${kacir(kisalt(c.ad, 40))}</strong>
      </span>
    </div>
    <div data-kolon="Müşteri temsilcileri">${musteriTemsilcileriHTML(c)}</div>
    <div class="ds-sirket-ekip" data-kolon="Operasyon grup yöneticisi">
      ${kisiSatiriHTML(c.ogy, 'Operasyon Grup Yöneticisi')}
    </div>
    <div data-kolon="Sorular">${soruOzetiHTML(c)}</div>
    <div class="ds-sirket-aksiyon" data-kolon="Aksiyon">
      <a class="ds-sirket-satir-ok" href="sirket.html?id=${kacir(c.id)}"
        title="Şirket detayına git" aria-label="${kacir(c.ad)} şirket detayına git">${ikon('arrow')}</a>
    </div>
  </article>`;
}

/* ── Panel iskeleti ──────────────────────────────────────────────────────── */

function panelHTML() {
  return `<section class="ds-soru-panel ds-sirket-panel" aria-label="Şirket listesi">
    <div class="ds-soru-araclar">
      <label class="ds-sirket-panel-arama">
        ${ikon('search')}
        <input id="f-arama" type="search" placeholder="Şirket adıyla ara"
          autocomplete="off" aria-label="Şirket adıyla ara">
      </label>
      <div class="ds-soru-araclar-sag">
        <a class="ds-btn birincil" href="yeni-soru.html">${ikon('plus')} Yeni soru</a>
      </div>
    </div>
    <div id="liste">${yukleniyor(3)}</div>
  </section>`;
}

function sayfalamaHTML(toplamSayfa) {
  const gorunenler = new Set([1, toplamSayfa, aktifSayfa - 1, aktifSayfa, aktifSayfa + 1]);
  const sayfalar = [...gorunenler].filter(s => s >= 1 && s <= toplamSayfa).sort((a, b) => a - b);
  const parcalar = [];
  let onceki = 0;
  for (const sayfa of sayfalar) {
    if (onceki && sayfa - onceki > 1) parcalar.push('<span class="ds-sayfa-ucnokta">…</span>');
    parcalar.push(`<button type="button" data-sayfa="${sayfa}" class="${sayfa === aktifSayfa ? 'aktif' : ''}"
      ${sayfa === aktifSayfa ? 'aria-current="page"' : ''}>${sayfa}</button>`);
    onceki = sayfa;
  }
  return `<nav class="ds-soru-sayfalama" aria-label="Şirket sayfaları">
    <button type="button" data-sayfa="${aktifSayfa - 1}" aria-label="Önceki sayfa" ${aktifSayfa === 1 ? 'disabled' : ''}>‹</button>
    ${parcalar.join('')}
    <button type="button" data-sayfa="${aktifSayfa + 1}" aria-label="Sonraki sayfa" ${aktifSayfa === toplamSayfa ? 'disabled' : ''}>›</button>
  </nav>`;
}

function listeyiCiz() {
  const hedef = $('#liste');
  if (!filtrelenmis.length) {
    hedef.innerHTML = bosDurum('Bu filtrelerle şirket bulunamadı',
      'Arama terimini veya seçili filtreleri değiştirmeyi dene.');
    return;
  }
  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmis.length / SAYFA_BOYUTU));
  aktifSayfa = Math.min(aktifSayfa, toplamSayfa);
  const baslangic = (aktifSayfa - 1) * SAYFA_BOYUTU;
  const bitis = Math.min(baslangic + SAYFA_BOYUTU, filtrelenmis.length);
  const dilim = filtrelenmis.slice(baslangic, bitis);

  hedef.innerHTML = `<div class="ds-sirket-tablo" role="table" aria-label="Şirketler">
    <div class="ds-sirket-tablo-baslik" role="row">
      <span>Şirket</span><span>Müşteri temsilcileri</span><span>Operasyon grup yöneticisi</span>
      <span>Sorular</span><span></span>
    </div>
    <div class="ds-liste">${dilim.map(satir).join('')}</div>
  </div>
  <div class="ds-soru-altbar">
    <span><strong>${baslangic + 1}–${bitis}</strong> / ${filtrelenmis.length} şirket</span>
    ${toplamSayfa > 1 ? sayfalamaHTML(toplamSayfa) : ''}
  </div>`;

  hedef.querySelectorAll('[data-sayfa]').forEach(btn => btn.addEventListener('click', () => {
    aktifSayfa = Number(btn.dataset.sayfa);
    listeyiCiz();
    $('.ds-sirket-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}

function uygula() {
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  filtrelenmis = tumSirketler
    .filter(c => !q || c.ad.toLocaleLowerCase('tr-TR').includes(q))
    .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));

  aktifSayfa = 1;
  listeyiCiz();
}

function ozetiYenile() {
  const soru = tumSirketler.reduce((t, c) => t + (c.soru_sayisi || 0), 0);
  const cozulen = tumSirketler.reduce((t, c) => t + (c.cozulen_sayisi || 0), 0);
  const acik = Math.max(0, soru - cozulen);

  html('#portfoy-ozeti', `<section class="ds-sirket-metrikler" aria-label="Portföy özeti">
    <article class="ds-sirket-metrik">
      <span class="ds-sirket-metrik-ikon mavi">${ikon('building')}</span>
      <div><span>Toplam portföy</span><strong>${tumSirketler.length}</strong><small>tanımlı müşteri hesabı</small></div>
    </article>
    <article class="ds-sirket-metrik">
      <span class="ds-sirket-metrik-ikon mavi">${ikon('question')}</span>
      <div><span>Toplam soru</span><strong>${soru}</strong><small>${
        tumSirketler.every(c => c.erisim !== false) ? 'tüm şirketlerde' : 'erişimindeki şirketlerde'
      }</small></div>
    </article>
    <article class="ds-sirket-metrik">
      <span class="ds-sirket-metrik-ikon amber">${ikon('inbox')}</span>
      <div><span>Açık soru</span><strong>${acik}</strong><small>yanıt bekleyen kayıt</small></div>
    </article>
  </section>`);

}

/* ── Birleştirme (yalnızca Admin) ────────────────────────────────────────── */

function birlestirAc(kaynakId, yenileFn) {
  const kaynak = tumSirketler.find(c => c.id === kaynakId);
  const digerleri = tumSirketler.filter(c => c.id !== kaynakId);
  if (!digerleri.length) { toast('Birleştirilecek başka şirket yok.', 'hata'); return; }

  const m = modal({
    baslik: 'Mükerrer şirket kaydını birleştir',
    govde: `${uyariKutu('Bu işlem geri alınamaz. Kaynak şirketin tüm soruları ve know-how notları hedef şirkete taşınır, kaynak kayıt silinir.')}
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

/* ── Başlat ──────────────────────────────────────────────────────────────── */

(async function baslat() {
  document.body.dataset.sayfa = 'sirketler';
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Şirketler' });
  if (erisimYok) return;
  pwaKur();
  adminMi = rolVar('admin');

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi ds-sirket-baslik">
      <h1>Şirketler</h1>
      <p>Her şirketin sayfası, o şirketle ilişkilendirilmiş tüm soru, cevap, etiket ve
         know-how notunu bir arada gösterir — <strong>kim sorduğuna bakılmaksızın</strong>.</p>
    </div>
    <div id="portfoy-ozeti" aria-live="polite"></div>
    ${panelHTML()}`);
  koseDasiEkle();

  const yenile = async () => {
    const kayitlar = await guvenli(() => getSirketler(),
      { hedef: '#liste', mesaj: 'Şirketler yüklenemedi.' });
    if (!kayitlar) return;
    tumSirketler = kayitlar;
    ozetiYenile();

    uygula();
  };

  await yenile();

  const ilkArama = param('arama');
  if (ilkArama) {
    filtre.arama = ilkArama;
    $('#f-arama').value = ilkArama;
    uygula();
  }

  $('#f-arama')?.addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });

  const acSirket = id => { window.location.href = `sirket.html?id=${encodeURIComponent(id)}`; };

  $('#liste').addEventListener('click', e => {
    const b = e.target.closest('[data-birlestir]');
    if (b) { birlestirAc(b.dataset.birlestir, yenile); return; }
    if (e.target.closest('a')) return;              // ikon linkleri kendi işini yapar
    const kart = e.target.closest('[data-id]');
    if (kart) acSirket(kart.dataset.id);
  });
  $('#liste').addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-id]')) {
      e.preventDefault();
      acSirket(e.target.dataset.id);
    }
  });
})();
