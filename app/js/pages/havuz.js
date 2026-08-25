// pages/havuz.js — Eskalasyon Havuzu · Operasyon Konsolu (Aşama 2)
//
// PRD §3/§4.3: Havuz KİŞİYE ATANMAZ — Göksel Bey ve Tuğçe Kulaksız aynı kuyruğu
// görür, kim uygunsa alır. 07 §3: "kimin ne zamandır beklediği şeffaf olmalı".
// Admin bu ekranı salt görüntüler (config.js saltOkur).
// Veri erişimi: SADECE api-client.js.
//
// TASARIM NOTU (V41) — kuyruk kartı + cevap modalı.
// Havuz nöbet ekranıdır: süre işler, SLA aşılır, kayıt kimseye atanmadığı için
// "en uzun bekleyen" kararı ekranın kendisinden okunmalıdır. Kuyruk kartları
// yalnızca triyaj yüzeyidir; cevaplama Sorular ekranındaki soru detay modalıyla
// aynı dilde bir modalda yapılır:
//   · SLA renkleri yalnızca durum ve öncelik vurgusudur,
//   · üstte canlı SLA panosu (bekleyen / aşım / en uzun / ortalama + dağılım),
//   · altta kart tabanlı tek kuyruk; kart tıklanınca cevap modalı açılır,
//   · modal soruyu, kayıttaki diğer cevapları ve kompozitörü birlikte gösterir,
//   · süreler dakikada bir kendini tazeler; klavye ile kuyrukta gezinilir.
// Ekranın gösterdiği her sayı veriden türetilir — sabit metin yoktur.

import { iskeletKur, sayaclariYenile, pwaKur, saltOkurMu, mevcutKullanici } from '../app-shell.js';
import {
  getHavuz, cevaplaSoru, postKBKaydi, getEtiketler, getKullanicilar
} from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, gizlilikRozet, maskeliNot, tarihSaat, guvenli,
  butonlaCalis, toast, yukleniyor, modal, bilgiKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

/* ── SLA eşikleri ─────────────────────────────────────────────────────────
   Rozet mantığı: 24 saat hedef, 48 saat kritik aşım. */
const SLA_HEDEF  = 24;
const SLA_ASIM   = 48;

let saltOkur = false;
let kayitlar = [];          // havuz kuyruğu (en uzun bekleyen üstte)
let etiketAdlari = new Map();
let uzmanlar = [];
let tazeleyici = null;
let acikModal = null;       // aynı anda tek cevap modalı
/* Kayıt bazında cevap taslağı: kuyrukta gezinirken yazılan metin kaybolmaz.
   Yalnızca bellekte tutulur (11 §2 — prototipte kalıcı taslak servisi yok). */
const taslaklar = new Map();

/* ── Süre yardımcıları ───────────────────────────────────────────────────── */

/** ui.js ile aynı kural: tarih-only kayıtlarda saat 09:00 varsayılır. */
function ms(s) {
  if (!s) return null;
  const d = new Date(s.length <= 10 ? `${s}T09:00:00` : s);
  return isNaN(d) ? null : d.getTime();
}

/** Bekleme başlangıcı: havuza düştüğü an; yoksa sorulduğu an (api-client ile aynı). */
function baslangic(q) { return ms(q.eskalasyon_tarihi) ?? ms(q.created_at); }

function gecenSaat(q) {
  const b = baslangic(q);
  return b === null ? 0 : Math.max(0, (Date.now() - b) / 36e5);
}

function sureBirimleri(saat) {
  const toplamDakika = Math.max(1, Math.round(saat * 60));
  if (toplamDakika >= 24 * 60) {
    const gun = Math.floor(toplamDakika / (24 * 60));
    const saatKalan = Math.floor((toplamDakika % (24 * 60)) / 60);
    return [[gun, 'gün'], ...(saatKalan ? [[saatKalan, 'saat']] : [])];
  }
  if (toplamDakika >= 60) {
    const saatTam = Math.floor(toplamDakika / 60);
    const dakika = toplamDakika % 60;
    return [[saatTam, 'saat'], ...(dakika ? [[dakika, 'dk']] : [])];
  }
  return [[toplamDakika, 'dk']];
}

/** Süreyi kısaltma yerine okunabilir birim gruplarıyla gösterir. */
function sureMetrikHTML(saat) {
  return sureBirimleri(saat).map(([deger, birim], i) =>
    `${i ? '<i aria-hidden="true">·</i>' : ''}<span class="ds-hv-zaman-birim"><b>${deger}</b><small>${birim}</small></span>`
  ).join('');
}

function sureAcikMetin(saat) {
  return sureBirimleri(saat).map(([deger, birim]) => `${deger} ${birim}`).join(' ');
}

function seviye(saat) { return saat >= SLA_ASIM ? 'kritik' : saat >= SLA_HEDEF ? 'uyari' : 'normal'; }
const SEVIYE_ADI = { kritik: 'SLA aşıldı', uyari: 'Hedef aşıldı', normal: 'Süresinde' };
const SEVIYE_ACIKLAMA = {
  kritik: `${SLA_ASIM} saat eşiği aşıldı`,
  uyari: `${SLA_HEDEF} saat hedefi aşıldı`,
  normal: `${SLA_HEDEF} saat hedefi içinde`
};

/* ── ① Konsol başlığı ────────────────────────────────────────────────────── */

function konsolHTML() {
  const saatler = kayitlar.map(gecenSaat);
  const asan   = saatler.filter(s => s >= SLA_ASIM).length;
  const uyaran = saatler.filter(s => s >= SLA_HEDEF && s < SLA_ASIM).length;
  const taze   = saatler.filter(s => s < SLA_HEDEF).length;
  const enUzun = saatler.length ? Math.max(...saatler) : 0;
  const ort    = saatler.length ? saatler.reduce((a, b) => a + b, 0) / saatler.length : 0;
  const toplam = saatler.length || 1;

  const segment = (sinif, adet, ad) => adet
    ? `<span class="${sinif}" style="flex:${adet}" aria-label="${adet} ${ad}">
        <b>${adet}</b><small>${kacir(ad)}</small>
      </span>` : '';

  return `<header class="ds-hv-konsol">
    <div class="ds-hv-konsol-ana">
      <div class="ds-hv-kimlik">
        <span class="ds-hv-eyebrow"><i class="ds-hv-nabiz"></i>Operasyon · canlı kuyruk</span>
        <h1>Eskalasyon Havuzu</h1>
        <p>Otomatik cevabı yetersiz bulunan sorular tek kuyrukta bekler. Kuyruk
           <strong>bekleme süresine göre</strong> sıralanır; en uzun bekleyen üstte.</p>
      </div>
      <div class="ds-hv-havuz">
        <span class="ds-hv-mini-baslik">Bilgi Uzmanı Havuzu</span>
        <div class="ds-hv-avatarlar">${uzmanlar.map(u => `
          <span class="ds-kullanici-foto" data-avatar="${kacir(u.id)}" title="${kacir(u.ad)}"
            role="img" aria-label="${kacir(u.ad)}"></span>`).join('')}</div>
        <span class="ds-hv-havuz-not"><b>${uzmanlar.length} uzman</b> aynı kuyruğu görüyor</span>
      </div>
    </div>

    <div class="ds-hv-metrikler">
      <div class="ds-hv-metrik">
        <span class="ds-hv-metrik-ikon">${ikon('inbox')}</span>
        <span class="ds-hv-metrik-icerik"><span class="ds-hv-metrik-ad">Kuyrukta</span>
          <span class="ds-hv-metrik-deger">${kayitlar.length}<small>soru</small></span>
          <span class="ds-hv-metrik-alt">Uzman yanıtı bekliyor</span></span>
      </div>
      <div class="ds-hv-metrik ${asan ? 'kritik' : ''}">
        <span class="ds-hv-metrik-ikon">${ikon('bolt')}</span>
        <span class="ds-hv-metrik-icerik"><span class="ds-hv-metrik-ad">SLA aşımı</span>
          <span class="ds-hv-metrik-deger">${asan}<small>/ ${kayitlar.length}</small></span>
          <span class="ds-hv-metrik-alt">${SLA_ASIM} saati geçen kayıt</span></span>
      </div>
      <div class="ds-hv-metrik">
        <span class="ds-hv-metrik-ikon">${ikon('clock')}</span>
        <span class="ds-hv-metrik-icerik"><span class="ds-hv-metrik-ad">En uzun bekleme</span>
          <span class="ds-hv-metrik-deger ds-hv-metrik-zaman" data-canli="enuzun">${
            kayitlar.length ? sureMetrikHTML(enUzun) : '—'}</span>
          <span class="ds-hv-metrik-alt">Kuyruğun tepesindeki kayıt</span></span>
      </div>
      <div class="ds-hv-metrik">
        <span class="ds-hv-metrik-ikon">${ikon('chart')}</span>
        <span class="ds-hv-metrik-icerik"><span class="ds-hv-metrik-ad">Ortalama bekleme</span>
          <span class="ds-hv-metrik-deger ds-hv-metrik-zaman" data-canli="ortalama">${
            kayitlar.length ? sureMetrikHTML(ort) : '—'}</span>
          <span class="ds-hv-metrik-alt">Hedef ${SLA_HEDEF} saat</span></span>
      </div>
    </div>

    <div class="ds-hv-serit">
      <div class="ds-hv-serit-kanal" role="img"
        aria-label="${asan} kritik, ${uyaran} uyarı, ${taze} süresinde">
        ${segment('kritik', asan, 'kritik')}${segment('uyari', uyaran, 'uyarı')}${segment('normal', taze, 'süresinde')}
        ${kayitlar.length ? '' : `<span class="bos" style="flex:${toplam}"></span>`}
      </div>
      <div class="ds-hv-lejant">
        <span><i class="kritik"></i><b>${asan}</b> kritik · ${SLA_ASIM} sa üzeri</span>
        <span><i class="uyari"></i><b>${uyaran}</b> uyarı · ${SLA_HEDEF}–${SLA_ASIM} sa</span>
        <span><i class="normal"></i><b>${taze}</b> süresinde · ${SLA_HEDEF} sa altı</span>
      </div>
    </div>
  </header>`;
}

/* ── ② Kuyruk kartları ───────────────────────────────────────────────────── */

function taslakVarMi(id) {
  const t = taslaklar.get(id);
  return Boolean(t && (t.metin.trim() || t.ekler.trim()));
}

function etiketleriGetir(q) {
  return (q.tag_id || []).map(id => etiketAdlari.get(id)).filter(Boolean);
}

function slaKimlikHTML(sev, aciklama) {
  return `<span class="ds-hv-sla-kimlik ${sev}">
    <i>${ikon('clock')}</i>
    <span><strong>${kacir(SEVIYE_ADI[sev])}</strong><small>${kacir(aciklama)}</small></span>
  </span>`;
}

function kartHTML(q) {
  const saat = gecenSaat(q);
  const sev = seviye(saat);
  const etiketler = etiketleriGetir(q);

  return `<article class="ds-hv-kart ds-hv-soru-kart ${sev}"
      role="button" aria-haspopup="dialog" data-sec="${kacir(q.id)}" tabindex="0"
      aria-label="${kacir(q.metin)} — cevapla">
    <div class="ds-hv-gecikme-seridi">
      <span class="ds-hv-gecikme-deger">${ikon('clock')}
        <strong data-sure="${kacir(q.id)}">${sureMetrikHTML(saat)}</strong>
        <em>${sev === 'normal' ? 'süresinde' : 'gecikme'}</em>
      </span>
      ${taslakVarMi(q.id) ? '<span class="ds-hv-kart-taslak">taslak</span>' : ''}
    </div>
    <div class="ds-hv-soru-kart-govde">
      <div class="ds-hv-soru-kart-soran">
        <span class="ds-kullanici-foto" data-avatar="${kacir(q.soran?.id || '')}" role="img"
          aria-label="${kacir(q.soran?.ad || '')}"></span>
        <span><strong>${kacir(q.soran?.ad || '—')}</strong><small>Müşteri Temsilcisi</small></span>
      </div>
      <h2>${kacir(q.metin)}</h2>
      ${maskeliNot(q.maskeli)}
      <div class="ds-hv-soru-kart-etiketler">
        ${q.gizlilik_sinifi && q.gizlilik_sinifi !== 'genel'
          ? `<span class="ds-hv-meta-etiket">${gizlilikRozet(q.gizlilik_sinifi)}</span>` : ''}
        ${etiketler.map(e => `<span class="ds-etiket ds-etiket-renk-${e.sira % 8}">${kacir(e.ad)}</span>`).join('')}
      </div>
    </div>
    <footer class="ds-hv-soru-kart-alt">
      <span>${ikon(q.sirket ? 'building' : 'scale')}${q.sirket ? kacir(q.sirket.ad) : 'Genel mevzuat'}</span>
      <span>${ikon('clock')}${kacir(tarihSaat(q.created_at))}</span>
      <span class="ds-hv-soru-kart-ac">${saltOkur ? 'Görüntüle' : 'Cevapla'}${ikon('arrow')}</span>
    </footer>
  </article>`;
}

function kartlarHTML() {
  return `<section class="ds-hv-kartlar-panel">
    <header class="ds-hv-kartlar-ust">
      <div class="ds-hv-kartlar-baslik">
        <span class="ds-hv-eyebrow">Triyaj kuyruğu</span>
        <div class="ds-hv-kartlar-baslik-satir">
          <h2>Uzman yanıtı bekleyen sorular</h2>
        </div>
      </div>
      <small>En uzun bekleyen önce · karta tıklayarak cevapla</small>
    </header>
    <div class="ds-hv-kart-grid" role="list" aria-label="Eskalasyon kuyruğu">
      ${kayitlar.map(kartHTML).join('')}
    </div>
  </section>`;
}

/* ── ③ Cevap modalı — Sorular ekranındaki detay modalıyla aynı dil ───────── */

function modalSoruHTML(q) {
  const saat = gecenSaat(q);
  const sev = seviye(saat);
  const etiketler = etiketleriGetir(q);

  return `<section class="ds-soru-detay-bolum ds-soru-soru">
    <div class="ds-soru-detay-bolum-baslik">
      <h3>Soru</h3>
      ${slaKimlikHTML(sev, `${sureAcikMetin(saat)} bekliyor`)}
    </div>
    <div class="ds-soru-ana-kart">
      <div class="ds-soru-ana-ust">
        <div class="ds-soru-ana-soran">
          <span class="ds-kullanici-foto ds-soru-ana-avatar" data-avatar="${kacir(q.soran?.id || '')}"
            role="img" aria-label="${kacir(q.soran?.ad || '')} profil fotoğrafı"></span>
          <span>
            <strong>${kacir(q.soran?.ad || '—')}</strong>
            <small class="ds-kisi-unvan">Müşteri Temsilcisi</small>
          </span>
        </div>
        <span class="ds-soru-ana-tarih">${ikon('clock')} ${kacir(tarihSaat(q.created_at))}</span>
      </div>
      <div class="ds-soru-ana-govde">
        <h2>${kacir(q.metin)}</h2>
        ${maskeliNot(q.maskeli)}
      </div>
      <div class="ds-soru-ana-bilgiler">
        <div class="ds-soru-ana-bilgi" title="Şirket">${ikon(q.sirket ? 'building' : 'scale')}${q.sirket
          ? `<a href="sirket.html?id=${kacir(q.sirket.id)}">${kacir(q.sirket.ad)}</a>`
          : '<span>Genel mevzuat</span>'}</div>
        <div class="ds-soru-ana-bilgi" title="Paylaşım kapsamı">
          ${ikon(q.gizlilik_sinifi === 'sirkete_ozel' ? 'lock' : 'unlock')}
          <span>${kacir(q.gizlilik_sinifi === 'sirkete_ozel' ? 'Şirkete Özel' : 'Genel')}</span>
        </div>
        <div class="ds-soru-ana-bilgi ds-soru-ana-etiketler" title="Etiketler">${ikon('tag')}
          ${etiketler.length
            ? `<div class="ds-etiketler">${etiketler.map(e =>
                `<span class="ds-etiket ds-etiket-renk-${e.sira % 8}">${kacir(e.ad)}</span>`).join('')}</div>`
            : '<span>Etiket yok</span>'}
        </div>
        ${q.gizlilik_sinifi === 'kisisel_veri'
          ? `<span class="ds-kisisel-veri-isareti">${ikon('shield')}<span>Kişisel Veri İçerir</span></span>`
          : ''}
      </div>
    </div>
  </section>`;
}

function modalCevaplarHTML(q) {
  const digerleri = (q.onceki_cevaplar || []).filter(c => c.tip !== 'otomatik');
  if (!digerleri.length) return '';
  return `<section class="ds-soru-detay-bolum">
    <div class="ds-soru-detay-bolum-baslik">
      <h3>Kayıttaki diğer cevaplar</h3><span>${digerleri.length} kayıt</span>
    </div>
    ${digerleri.map(c => `<div class="ds-hv-cevap">
      <div class="ds-hv-cevap-ust">
        <span class="ds-rozet ${c.tip === 'uzman' ? 'yesil' : 'mor'}">${
          kacir(c.tip === 'uzman' ? 'Uzman' : 'Derin Araştırma')}</span>
        <span class="ds-rozet">${kacir(tarihSaat(c.created_at))}</span>
      </div>
      <p>${kacir(c.metin)}</p>
    </div>`).join('')}
  </section>`;
}

function modalKompozitorHTML(q) {
  if (saltOkur) {
    return `<section class="ds-soru-detay-bolum">
      <div class="ds-hv-kilit">${ikon('lock')}
        <b>Salt görüntüleme</b>
        <p>Eskalasyon cevaplama yetkisi Bilgi Uzmanı Havuzu'ndadır (PRD §3, RACI) —
           kuyruğu izleyebilirsin, cevap yazamazsın.</p></div>
    </section>`;
  }
  const t = taslaklar.get(q.id) || { metin: '', ekler: '' };
  const taslakVar = Boolean(t.metin.trim() || t.ekler.trim());
  const uzman = mevcutKullanici() || uzmanlar[0] || null;

  return `<section class="ds-soru-detay-bolum">
    <div class="ds-soru-detay-bolum-baslik"><h3>Uzman cevabı</h3>
      <span>Gönderildiğinde doğrulanmış cevap olarak kaydedilir</span></div>
    <div class="ds-hv-kompozitor ds-hv-mesaj-kompozitor">
      <div class="ds-hv-mesaj-avatar">
        ${uzman ? `<span class="ds-kullanici-foto" data-avatar="${kacir(uzman.id)}" role="img"
          aria-label="${kacir(uzman.ad)} profil fotoğrafı"></span>`
          : `<span class="ds-profil-avatar">${ikon('user')}</span>`}
        <i aria-hidden="true"></i>
      </div>
      <div class="ds-hv-mesaj-alani">
        <div class="ds-hv-mesaj-kimlik">
          <strong>${kacir(uzman?.ad || 'Bilgi Uzmanı')}</strong><span>Bilgi Uzmanı</span>
          ${taslakVar ? '<em>Taslak</em>' : ''}
        </div>
        <label class="ds-sr-only" for="hv-cevap">Uzman cevabı</label>
        <textarea id="hv-cevap" rows="4"
          placeholder="Mevzuat dayanağını da belirterek cevabını yaz…">${kacir(t.metin)}</textarea>
        <input id="hv-ekler" type="hidden" value="${kacir(t.ekler)}">
        <div class="ds-hv-mesaj-alt">
          <span class="ds-hv-kisayol"><kbd>⌘</kbd><kbd>↵</kbd> ile gönder</span>
          <button class="ds-btn" data-kapat type="button">Vazgeç</button>
          <button class="ds-btn birincil" data-gonder type="button">${ikon('send')}Gönder</button>
        </div>
      </div>
    </div>
  </section>`;
}

/** Kartın cevap modalını açar; taslak modal kapanırken kayıt bazında saklanır. */
function cevapModalAc(id) {
  const q = kayitlar.find(x => x.id === id);
  if (!q || acikModal) return;

  const m = modal({
    baslik: saltOkur ? 'Eskalasyon Kaydı' : 'Eskalasyonu Cevapla',
    govde: `${modalSoruHTML(q)}${modalCevaplarHTML(q)}${modalKompozitorHTML(q)}`,
    genislik: '840px',
    sinif: 'ds-soru-detay-modal ds-hv-cevap-modal'
  });
  acikModal = m;

  // Genel modal yardımcısı ilk alana odaklanırken kutuyu aşağı kaydırıyor;
  // cevap modalı her zaman sorunun tepesinden açılmalı.
  setTimeout(() => {
    const kutu = m.el.querySelector('.ds-hv-cevap-modal');
    if (kutu) kutu.scrollTop = 0;
    m.el.querySelector('#hv-cevap')?.focus({ preventScroll: true });
  }, 60);

  /** Kapanış: hangi yoldan olursa olsun taslak saklanır, kartlar tazelenir. */
  const kapandi = () => {
    if (acikModal !== m) return;
    acikModal = null;
    taslagiSakla(q.id, m.el);
    document.removeEventListener('keydown', escIzle);
    kartlariTazele();
    $(`[data-sec="${q.id}"]`)?.focus({ preventScroll: true });
  };
  const escIzle = e => { if (e.key === 'Escape') kapandi(); };
  document.addEventListener('keydown', escIzle);

  m.el.addEventListener('click', e => {
    const gonderBtn = e.target.closest('[data-gonder]');
    if (gonderBtn) { gonder(gonderBtn, q, m); return; }
    if (e.target === m.el || e.target.closest('[data-kapat]')) kapandi();
  });

  m.el.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      const btn = m.el.querySelector('[data-gonder]');
      if (btn) { e.preventDefault(); gonder(btn, q, m); }
    }
  });

  return m;
}

/* ── Kuyruk boş ──────────────────────────────────────────────────────────── */

function temizHTML() {
  return `<div class="ds-hv-temiz">
    <span class="ds-hv-temiz-ikon">${ikon('check')}</span>
    <h2>Kuyruk temiz</h2>
    <p>Şu anda uzman yanıtı bekleyen eskalasyon yok. Yeni bir soru otomatik cevapla
       çözülemezse buraya düşer ve süre saymaya başlar.</p>
    <div class="ds-satiraralik" style="justify-content:center">
      <a class="ds-btn" href="sorular.html">${ikon('doc')}Tüm sorulara git</a>
      <a class="ds-btn" href="metrikler.html">${ikon('chart')}Metrikler</a>
    </div>
  </div>`;
}

/* ── Çizim ───────────────────────────────────────────────────────────────── */

function ciz() {
  html('#ds-icerik', `<div class="ds-hv">
    ${konsolHTML()}
    ${kayitlar.length
      ? kartlarHTML()
      : temizHTML()}
  </div>`);
  koseDasiEkle();
}

function kartlariTazele() {
  const izgara = $('.ds-hv-kart-grid');
  if (izgara) izgara.innerHTML = kayitlar.map(kartHTML).join('');
}

/** Yalnızca canlı süre metinleri tazelenir — açık modal etkilenmez. */
function sureleriTazele() {
  if (!kayitlar.length) return;
  const saatler = [];
  for (const q of kayitlar) {
    const saat = gecenSaat(q);
    saatler.push(saat);
    $$(`[data-sure="${q.id}"]`).forEach(el => { el.innerHTML = sureMetrikHTML(saat); });
  }
  const enUzun = $('[data-canli="enuzun"]');
  if (enUzun) enUzun.innerHTML = sureMetrikHTML(Math.max(...saatler));
  const ort = $('[data-canli="ortalama"]');
  if (ort) ort.innerHTML = sureMetrikHTML(saatler.reduce((a, b) => a + b, 0) / saatler.length);
}

/** Modaldeki metni o kaydın taslağı olarak saklar. */
function taslagiSakla(id, kok) {
  if (saltOkur || !id || !kok) return;
  const metin = kok.querySelector('#hv-cevap')?.value ?? '';
  const ekler = kok.querySelector('#hv-ekler')?.value ?? '';
  if (metin.trim() || ekler.trim()) taslaklar.set(id, { metin, ekler });
  else taslaklar.delete(id);
}

/** Kuyrukta klavyeyle gezinme — odak bir sonraki/önceki karta taşınır. */
function komsuOdak(yon) {
  const kartlar = $$('.ds-hv-kart-grid [data-sec]');
  if (!kartlar.length) return;
  const i = kartlar.findIndex(el => el === document.activeElement);
  const hedef = kartlar[Math.min(kartlar.length - 1, Math.max(0, (i < 0 ? 0 : i + yon)))];
  hedef?.focus();
  hedef?.scrollIntoView({ block: 'nearest' });
}

/* ── Cevaptan kalıcı bilgi kaydı (V44) ───────────────────────────────────── */

/**
 * Uzman cevabını Bilgi Bankası kaydına dönüştürme formu.
 * Onay kademesi kalktığı için "genelleştirme" adımı buraya taşındı: şirkete
 * özel bir sorudan gelen kayıt, şirket adı ve kişiye özel detaylardan
 * arındırılmadan Bilgi Bankası'na alınmaz (V25 / api-client.js postKBKaydi).
 */
async function kbKaydiAc(q, cevapMetni) {
  const sirketeOzel = Boolean(q.sirket_id) || q.gizlilik_sinifi === 'sirkete_ozel';
  const m = modal({
    baslik: 'Bilgi Bankası kaydı oluştur',
    genislik: '680px',
    govde: `
      ${bilgiKutu(sirketeOzel
        ? 'Bu soru bir şirkete bağlı. Bilgi Bankası genel bilgi tutar: şirket adını ve kişiye özel detayları çıkar, kayıt genel mevzuat bilgisi olarak girsin. Şirkete özel hâli sorunun kendisinde ve şirket sayfasında kalır.'
        : 'Kayıt onay kuyruğuna düşmez, doğrudan Bilgi Bankası\'na girer. Başlık ve içeriği kalıcı hâliyle gözden geçir.')}
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="kb-baslik">Başlık</label>
        <input class="ds-girdi" id="kb-baslik" value="${kacir(q.metin)}">
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="kb-icerik">İçerik</label>
        <textarea class="ds-girdi" id="kb-icerik" rows="8">${kacir(cevapMetni)}</textarea>
      </div>
      <div class="ds-hata-kutu ds-gizle" data-uyari></div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Şimdi değil</button>
      <button class="ds-btn birincil" data-kb-ekle>${ikon('book')}Bilgi Bankası'na ekle</button>`
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kb-ekle]');
    if (!btn) return;
    const baslik = m.el.querySelector('#kb-baslik').value.trim();
    const icerik = m.el.querySelector('#kb-icerik').value.trim();
    if (!baslik || !icerik) {
      const u = m.el.querySelector('[data-uyari]');
      u.textContent = 'Başlık ve içerik boş bırakılamaz.';
      u.classList.remove('ds-gizle');
      return;
    }
    const kb = await butonlaCalis(btn, () => guvenli(() => postKBKaydi({
      soru_id: q.id, baslik, icerik, tag_id: q.tag_id || []
    }), { mesaj: 'Bilgi Bankası kaydı oluşturulamadı.' }));
    if (!kb) return;
    m.kapat();
    toast('Kayıt Bilgi Bankası\'na eklendi.', 'olumlu');
    sayaclariYenile();
  });
}

/* ── Cevaplama ───────────────────────────────────────────────────────────── */

async function gonder(btn, q, m) {
  const alan = m.el.querySelector('#hv-cevap');
  if (!alan) return;
  const metin = alan.value.trim();
  if (!metin) { toast('Cevap metni boş olamaz.', 'hata'); alan.focus(); return; }
  const ekler = (m.el.querySelector('#hv-ekler')?.value || '')
    .split(',').map(s => s.trim()).filter(Boolean);

  await butonlaCalis(btn, async () => {
    const r = await guvenli(() => cevaplaSoru(q.id, { metin, ekler }),
      { mesaj: 'Cevap kaydedilemedi.' });
    if (!r) return;
    taslaklar.delete(q.id);
    acikModal = null;
    m.kapat();
    toast('Soru cevaplandı ve doğrulanmış olarak işaretlendi.', 'olumlu');
    sayaclariYenile();

    // PRD §4.2 — cevabı kalıcı bilgiye dönüştürme.
    // V44: onay kademesi yok; kayıt doğrudan Bilgi Bankası'na girer. Bu yüzden
    // onayla() yerine düzenlenebilir bir form açılıyor: uzman, kalıcı kayda
    // girecek başlık/içeriği son hâliyle görüp şirket izini burada temizler
    // (V25: Bilgi Bankası genel bilgi tutar).
    await kbKaydiAc(q, metin);
    await yenile();
  });
}

/* ── Veri ────────────────────────────────────────────────────────────────── */

async function yenile() {
  const yeni = await guvenli(() => getHavuz(), { mesaj: 'Havuz yüklenemedi.' });
  if (!yeni) return;
  kayitlar = yeni;
  ciz();
}

/* ── Başlat ──────────────────────────────────────────────────────────────── */

(async function baslat() {
  document.body.dataset.sayfa = 'havuz';
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Eskalasyon Havuzu' });
  if (erisimYok) return;
  pwaKur();
  saltOkur = saltOkurMu('havuz.html');

  html('#ds-icerik', `<div class="ds-hv">${yukleniyor(2)}</div>`);

  // Konsol başlığındaki uzman havuzu ve detaydaki etiket adları için referanslar
  await Promise.all([
    guvenli(async () => {
      const etiketler = await getEtiketler();
      etiketAdlari = new Map(etiketler.map((t, sira) => [t.id, { ad: t.ad, sira }]));
    }, { mesaj: 'Etiketler yüklenemedi.' }),
    guvenli(async () => {
      uzmanlar = await getKullanicilar({ rol: 'bilgi_uzmani', aktif: true });
    }, { mesaj: 'Bilgi Uzmanı havuzu yüklenemedi.' })
  ]);

  await yenile();

  // Süreler dakikada bir tazelenir — ekran açık kaldıkça SLA canlı kalır.
  tazeleyici = setInterval(sureleriTazele, 60000);
  window.addEventListener('beforeunload', () => clearInterval(tazeleyici));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sureleriTazele();
  });

  const kok = $('#ds-icerik');

  kok.addEventListener('click', e => {
    if (e.target.closest('a, textarea, input, button')) return;
    const kart = e.target.closest('[data-sec]');
    if (kart) cevapModalAc(kart.dataset.sec);
  });

  kok.addEventListener('keydown', e => {
    // Kuyrukta gezinme
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      komsuOdak(e.key === 'ArrowDown' ? 1 : -1);
      return;
    }
    const kart = e.target.closest('[data-sec]');
    if (kart && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      cevapModalAc(kart.dataset.sec);
    }
  });
})();
