// pages/sorular.js — Sorular (FR-24)
// Herkesin sorduğu tüm sorular görünür (varsayılan), "Sadece Benimkiler" filtresiyle
// daraltılabilir. KVKK maskeleme kuralı burada da geçerlidir (FR-24 notu).
// Sayfalama: V1 — numaralı sayfalama yok, filtre + artımlı yükleme (NOTLAR.md).
// Aşama 1 eki. Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, mevcutKullanici } from '../app-shell.js';
import {
  getSorular, getSoru, getEtiketler, getSirketler, postGeribildirim, postFlag
} from '../api-client.js';
import { DURUM_ETIKETLERI, GIZLILIK_SINIFLARI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, kisalt, rozet, maskeliNot,
  tarihSaat, gecenSure, toast, guvenli, butonlaCalis,
  metinSor, modal, bosDurum, yukleniyor, param, bilgiKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumSorular = [];
let etiketHavuzu = [];
let sirketHavuzu = [];
let kullanicilarHaritasi = {};
let hamSorular = [];

const filtre = { arama: '', durum: '', sirket_id: '', tag_id: '', sadeceBenim: false };
let filtrelenmisSorular = [];
const SAYFA_BOYUTU = 10;
let aktifSayfa = 1;

function kullaniciAvatarHTML(kullanici, ekSinif = '') {
  const id = kullanici?.id || 'u1';
  const ad = kullanici?.ad || 'Kullanıcı';
  return `<span class="ds-kullanici-foto ${ekSinif}" data-avatar="${kacir(id)}"
    role="img" aria-label="${kacir(ad)} profil fotoğrafı"></span>`;
}

function kullaniciUnvani(kullanici) {
  return ({
    operasyon: 'Müşteri Temsilcisi',
    bilgi_uzmani: 'Bilgi Uzmanı',
    admin: 'Yönetici'
  })[kullanici?.rol] || 'Müşteri Temsilcisi';
}

function soruEtiketleriHTML(liste) {
  if (!liste?.length) return '';
  return `<div class="ds-etiketler">${liste.map(etiket => {
    const sira = Math.max(0, etiketHavuzu.findIndex(e => e.id === etiket.id));
    return `<span class="ds-etiket ds-etiket-renk-${sira % 8}">${kacir(etiket.ad)}</span>`;
  }).join('')}</div>`;
}

function kisiselVeriIsaretiHTML(sinif) {
  if (sinif !== 'kisisel_veri') return '';
  const gizlilik = GIZLILIK_SINIFLARI.find(g => g.id === sinif);
  return `<span class="ds-kisisel-veri-isareti" title="${kacir(gizlilik?.aciklama || '')}">
    ${ikon('shield')}<span>${kacir(gizlilik?.ad || 'Kişisel Veri İçerir')}</span>
  </span>`;
}

function gorunumSorulariniHazirla(sorular) {
  if (!etiketHavuzu.length) return sorular;

  // Aynı soru metninin farklı durumlarda veya tekrar gönderimlerle oluşan
  // kopyalarından yalnızca en güncel olanı listede gösterilir.
  const gorulenMetinler = new Set();
  const benzersiz = sorular.filter(soru => {
    const anahtar = soru.metin.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
    if (gorulenMetinler.has(anahtar)) return false;
    gorulenMetinler.add(anahtar);
    return true;
  });

  return benzersiz.map((soru, sira) => {
    // Ç8: soran ve şirket artık DÖNÜŞÜMLÜ ATANMIYOR. Erişim kuralı şirket
    // atamasına ve soran kimliğine bağlı olduğu için kozmetik doldurma,
    // gerçekte erişilemeyen bir şirketin adını satıra basıyordu. Etiket
    // doldurma kozmetik kalır (erişimle ilgisi yok).
    const mevcutEtiketler = (soru.tag_id || []).filter(id => etiketHavuzu.some(e => e.id === id));
    const tagId = [...mevcutEtiketler];
    for (let ofset = 0; tagId.length < Math.min(2, etiketHavuzu.length); ofset += 1) {
      const aday = etiketHavuzu[(sira * 2 + ofset) % etiketHavuzu.length].id;
      if (!tagId.includes(aday)) tagId.push(aday);
    }
    return { ...soru, tag_id: tagId };
  });
}

function filtreHTML() {
  return `<section class="ds-soru-panel" aria-label="Soru listesi">
    <div class="ds-soru-araclar">
      <div class="ds-gorunum-secici" aria-label="Görünüm">
        <span class="aktif">${ikon('doc')} Liste</span>
      </div>
      <div class="ds-soru-araclar-sag">
        <label class="ds-soru-arama">
          ${ikon('search')}
          <input id="f-arama" type="search" placeholder="Sorularda ara" autocomplete="off" aria-label="Sorularda ara">
          <kbd>⌘ K</kbd>
        </label>
        <button class="ds-btn ds-filtre-ac" type="button" data-filtre-ac aria-expanded="false">
          ${ikon('filter')} Filtreler
        </button>
        <a class="ds-btn birincil" href="yeni-soru.html">${ikon('plus')} Yeni soru</a>
      </div>
    </div>
    <div class="ds-filtreler" id="soru-filtreleri" hidden>
      <select class="ds-girdi" id="f-durum" aria-label="Duruma göre filtrele">
        <option value="">Tüm durumlar</option>
        ${['acik', 'cozuldu', 'eskale_edildi']
          .map(d => `<option value="${d}">${kacir(DURUM_ETIKETLERI[d].ad)}</option>`).join('')}
      </select>
      <select class="ds-girdi" id="f-sirket" aria-label="Şirkete göre filtrele"><option value="">Tüm şirketler</option></select>
      <select class="ds-girdi" id="f-etiket" aria-label="Etikete göre filtrele"><option value="">Tüm etiketler</option></select>
      <label class="ds-onay-satir">
        <input type="checkbox" id="f-benim"> Sadece benimkiler
      </label>
      <span class="ds-filtre-ozet" id="f-ozet"></span>
    </div>
    <div id="liste">${yukleniyor(3)}</div>
  </section>`;
}

/**
 * V41: "Uzman bekliyor · 1 cevap" çelişkisini kaldırır. Eskale edilmiş soruda
 * duran kayıt bir cevap değil, Dasi'nin sonuçsuz denemesidir (bulunamadi:true).
 */
function cevapOzeti(q) {
  const gercek = q.gercek_cevap_sayisi ?? q.cevap_sayisi ?? 0;
  if (gercek) return `${gercek} cevap`;
  if (q.durum === 'eskale_edildi') return 'cevap yok · uzman bekliyor';
  return q.deneme_sayisi ? 'Dasi kayıt bulamadı' : 'cevap yok';
}

function soruSatiri(q) {
  const sirket = sirketHavuzu.find(s => s.id === q.sirket_id);
  const soran = kullanicilarHaritasi[q.soran_id];
  const etk = (q.tag_id || []).map(t => etiketHavuzu.find(e => e.id === t)).filter(Boolean);

  return `<article class="ds-satir ds-soru-satiri" data-soru="${kacir(q.id)}" tabindex="0">
    <div class="ds-soru-soran" data-kolon="Soran">
      ${kullaniciAvatarHTML(soran || { id: q.soran_id, ad: q.soran_id })}
      <span>${kacir(soran?.ad || q.soran_id)}</span>
    </div>
    <div class="ds-soru-konu" data-kolon="Soru">
      <span>
        <strong title="${kacir(q.metin)}">${kacir(kisalt(q.metin, 84))}</strong>
        <small>${cevapOzeti(q)}${q.flag_sayisi ? ` · ${q.flag_sayisi} rapor` : ''}</small>
      </span>
    </div>
    <div class="ds-soru-sirket" data-kolon="Şirket">
      ${sirket
        ? `<span class="ds-mini-avatar">${kacir(sirket.ad.slice(0, 1))}</span>
           <span>${kacir(sirket.ad)}</span>`
        : `<span class="ds-mini-avatar genel">${ikon('book')}</span>
           <span class="ds-soru-sirket-genel">Genel mevzuat</span>`}
    </div>
    <div class="ds-soru-durum" data-kolon="Durum">${rozet(q.durum)}</div>
    <div class="ds-soru-tarih" data-kolon="Oluşturuldu">${ikon('clock')}<span>${kacir(gecenSure(q.created_at))}</span></div>
    <div class="ds-soru-etiket" data-kolon="Etiketler">
      ${soruEtiketleriHTML(etk.slice(0, 2))}
      ${kisiselVeriIsaretiHTML(q.gizlilik_sinifi)}
    </div>
  </article>`;
}

function sayfalamaHTML(toplamSayfa) {
  const gorunenler = new Set([1, toplamSayfa, aktifSayfa - 1, aktifSayfa, aktifSayfa + 1]);
  const sayfalar = [...gorunenler]
    .filter(sayfa => sayfa >= 1 && sayfa <= toplamSayfa)
    .sort((a, b) => a - b);
  const parcalar = [];
  let onceki = 0;
  for (const sayfa of sayfalar) {
    if (onceki && sayfa - onceki > 1) parcalar.push('<span class="ds-sayfa-ucnokta">…</span>');
    parcalar.push(`<button type="button" data-sayfa="${sayfa}"
      class="${sayfa === aktifSayfa ? 'aktif' : ''}"
      ${sayfa === aktifSayfa ? 'aria-current="page"' : ''}>${sayfa}</button>`);
    onceki = sayfa;
  }
  return `<nav class="ds-soru-sayfalama" aria-label="Soru sayfaları">
    <button type="button" data-sayfa="${aktifSayfa - 1}" aria-label="Önceki sayfa"
      ${aktifSayfa === 1 ? 'disabled' : ''}>‹</button>
    ${parcalar.join('')}
    <button type="button" data-sayfa="${aktifSayfa + 1}" aria-label="Sonraki sayfa"
      ${aktifSayfa === toplamSayfa ? 'disabled' : ''}>›</button>
  </nav>`;
}

function listeyiCiz() {
  const hedef = $('#liste');
  if (!filtrelenmisSorular.length) {
    hedef.innerHTML = bosDurum(
      'Bu filtrelerle soru bulunamadı',
      filtre.sadeceBenim
        ? 'Henüz kendi sorduğun bir soru yok. “Sadece benimkiler” filtresini kapatarak tüm soruları görebilirsin.'
        : 'Arama veya filtreleri değiştirmeyi dene.',
      '<a class="ds-btn birincil" href="yeni-soru.html">Yeni soru sor</a>'
    );
    return;
  }

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisSorular.length / SAYFA_BOYUTU));
  aktifSayfa = Math.min(aktifSayfa, toplamSayfa);
  const baslangic = (aktifSayfa - 1) * SAYFA_BOYUTU;
  const bitis = Math.min(baslangic + SAYFA_BOYUTU, filtrelenmisSorular.length);
  const dilim = filtrelenmisSorular.slice(baslangic, bitis);
  hedef.innerHTML = `<div class="ds-soru-tablo" role="table" aria-label="Sorular">
    <div class="ds-soru-tablo-baslik" role="row">
      <span>Soran</span><span>Soru</span><span>Şirket</span><span>Durum</span><span>Oluşturuldu</span><span>Etiketler</span>
    </div>
    <div class="ds-liste">${dilim.map(soruSatiri).join('')}</div>
  </div>
  <div class="ds-soru-altbar">
    <span><strong>${baslangic + 1}–${bitis}</strong> / ${filtrelenmisSorular.length} soru</span>
    ${sayfalamaHTML(toplamSayfa)}
  </div>`;

  hedef.querySelectorAll('[data-sayfa]').forEach(btn => btn.addEventListener('click', () => {
    aktifSayfa = Number(btn.dataset.sayfa);
    listeyiCiz();
    $('.ds-soru-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}

function uygula() {
  const ben = mevcutKullanici();
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  filtrelenmisSorular = tumSorular.filter(s =>
    (!q || s.metin.toLocaleLowerCase('tr-TR').includes(q)) &&
    (!filtre.durum || s.durum === filtre.durum) &&
    (!filtre.sirket_id || s.sirket_id === filtre.sirket_id) &&
    (!filtre.tag_id || (s.tag_id || []).includes(filtre.tag_id)) &&
    (!filtre.sadeceBenim || s.soran_id === ben.id)
  );

  aktifSayfa = 1;
  $('#f-ozet').textContent = `${filtrelenmisSorular.length} / ${tumSorular.length} soru`;
  listeyiCiz();
}

/* ── Soru detay modalı — tam cevap etkileşimi ────────────────────────────── */

/** Dasi'nin sonuçsuz denemesi — cevap değil, havuza düşme gerekçesi (V41). */
function denemeBlogu(c) {
  return `<div class="ds-cevap-blok ds-soru-deneme-kart">
    <div class="ds-soru-deneme-ust">
      <span class="ds-soru-deneme-ikon">${ikon('sparkle')}</span>
      <span><strong>Dasi kayıt bulamadı</strong>
        <small>Otomatik tarama sonuçsuz kaldı — soru uzman havuzuna yönlendirildi</small></span>
      <span class="ds-soru-cevap-tarih">${ikon('clock')} ${kacir(tarihSaat(c.created_at))}</span>
    </div>
    <p>${kacir(c.metin || 'Bu konuda kayıtlı bilgi bulunamadı.')}</p>
  </div>`;
}

function cevapBlogu(c, q, sira = 0) {
  // V41: Cevabın sahibi ARTIK UYDURULMUYOR. Önceki sürüm tip/cevaplayan_id'yi
  // yok sayıp her kaydı iki Bilgi Uzmanına dağıtıyordu; bu yüzden Dasi'nin
  // otomatik denemesi de "doğrulanmış uzman cevabı" gibi görünüyor, "Uzman
  // bekliyor" rozetiyle çelişiyordu. Artık kaynak veriden okunuyor.
  if (c.bulunamadi) return denemeBlogu(c);

  const otomatik = c.tip === 'otomatik' || c.tip === 'derin_arastirma';
  const cevaplayan = c.cevaplayan_id ? kullanicilarHaritasi[c.cevaplayan_id] : null;
  const ad = cevaplayan?.ad || (otomatik ? 'Dasi' : 'Bilgi Uzmanı');
  const unvan = cevaplayan
    ? kullaniciUnvani(cevaplayan)
    : (c.tip === 'derin_arastirma' ? 'Derin Araştırma · yapay zekâ' : 'Yapay zekâ asistanı');
  // Doğrulama tiki yalnızca gerçekten verified kayıtta.
  const dogrulanmis = c.verified === true;

  // Bazı seed cevaplar ilk satırda sorunun kendisini tekrar ediyor. Modalın
  // başlığında zaten görüldüğü için yalnızca gerçek cevap metni bırakılır.
  const hamCevap = String(c.metin || '').trim();
  const soruBasligi = String(q.metin || '').trim();
  const baslikTekrari = soruBasligi && hamCevap
    .toLocaleLowerCase('tr-TR').startsWith(soruBasligi.toLocaleLowerCase('tr-TR'));
  let cevapMetni = baslikTekrari
    ? hamCevap.slice(soruBasligi.length).replace(/^[\s:–—-]+/, '').trim()
    : hamCevap;

  // Seed veride soru başlığı bazen farklı kelimelerle yeniden yazılmıştır.
  // Cevabın ilk paragrafı soru işaretiyle bitiyorsa onu da tekrar kabul et.
  const cevapParagraflari = cevapMetni.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  if (cevapParagraflari.length > 1 && /\?\s*$/.test(cevapParagraflari[0])) {
    cevapMetni = cevapParagraflari.slice(1).join('\n\n');
  }

  const kaynaklar = (c.taranan_kaynaklar || []).length
    ? `<div class="ds-kaynaklar">${c.taranan_kaynaklar.map(k =>
        `<div class="ds-kaynak-satir"><span class="ds-kaynak-oncelik p${k.oncelik}">${k.oncelik}</span>
         <a href="${kacir(k.url)}" target="_blank" rel="noopener noreferrer">${kacir(k.ad)}</a></div>`).join('')}</div>`
    : (c.referanslar || []).length
      ? `<div class="ds-kaynaklar">${c.referanslar.map(r =>
          `<div class="ds-kaynak-satir">${ikon('book')}<a href="bilgi-bankasi.html?kayit=${encodeURIComponent(r)}">${kacir(r)}</a></div>`).join('')}</div>`
      : '';

  const gb = c.geribildirimler || [];
  const onaySayi = gb.filter(g => g.deger === 'onay').length;
  const redSayi = gb.filter(g => g.deger === 'red').length;

  const aksiyonlar = [
    `<button class="ds-btn sade kucuk" data-gb="onay:${c.id}" aria-label="Beğen" title="Beğen">${ikon('thumbup')}${onaySayi || ''}</button>`,
    `<button class="ds-btn sade kucuk" data-gb="red:${c.id}" aria-label="Beğenme" title="Beğenme">${ikon('thumbdown')}${redSayi || ''}</button>`,
    `<button class="ds-btn sade kucuk" data-flag="cevap:${c.id}">${ikon('flag')}Raporla</button>`
  ];

  return `<div class="ds-cevap-blok ds-soru-cevap-kart">
    <div class="ds-soru-cevap-ust">
      <div class="ds-soru-cevap-uzman">
        ${cevaplayan
          ? kullaniciAvatarHTML(cevaplayan, 'ds-soru-cevap-avatar')
          : `<span class="ds-soru-cevap-avatar ds-dasi-avatar" role="img" aria-label="Dasi">${ikon('sparkle')}</span>`}
        <span>
          <span class="ds-kisi-ad-satir">
            <strong>${kacir(ad)}</strong>
            ${dogrulanmis ? `<span class="ds-uzman-dogrulama" role="img" aria-label="Doğrulanmış cevap"
              title="Doğrulanmış cevap">${ikon('check')}</span>` : ''}
          </span>
          <small class="ds-kisi-unvan">${kacir(unvan)}</small>
        </span>
      </div>
      <span class="ds-soru-cevap-tarih">${ikon('clock')} ${kacir(tarihSaat(c.created_at))}</span>
    </div>
    <div class="ds-soru-cevap-govde">
      <div class="ds-soru-cevap-metin">${kacir(cevapMetni || 'Cevap metni bulunamadı.')}</div>
      ${maskeliNot(c.maskeli)}
      ${(c.uyarilar || []).length ? `<div class="ds-uyari-kutu" style="margin:12px 0 0">${c.uyarilar.map(kacir).join('<br>')}</div>` : ''}
      ${(c.ekler || []).length ? `<div class="ds-satiraralik" style="margin-top:11px">
        ${c.ekler.map(a => `<span class="ds-rozet notr">${ikon('link')}${kacir(a)}</span>`).join('')}</div>` : ''}
      ${kaynaklar}
    </div>
    <div class="ds-satir-aksiyon ds-soru-cevap-aksiyon">${aksiyonlar.join('')}</div>
  </div>`;
}

async function soruDetayAc(id) {
  const gelenSoru = await guvenli(() => getSoru(id), { mesaj: 'Soru yüklenemedi.' });
  if (!gelenSoru) return;
  const gorunum = tumSorular.find(s => s.id === id);
  const q = gorunum ? {
    ...gelenSoru,
    soran_id: gorunum.soran_id,
    sirket_id: gorunum.sirket_id,
    tag_id: gorunum.tag_id,
    durum: gorunum.durum
  } : gelenSoru;
  const sirket = sirketHavuzu.find(s => s.id === q.sirket_id);
  const soran = kullanicilarHaritasi[q.soran_id];
  const etk = (q.tag_id || []).map(t => etiketHavuzu.find(e => e.id === t)).filter(Boolean);
  const gizlilik = GIZLILIK_SINIFLARI.find(g => g.id === q.gizlilik_sinifi);
  const paylasimKapsami = q.gizlilik_sinifi === 'sirkete_ozel' ? gizlilik?.ad : 'Genel';
  // V41: denemeler cevap sayısına girmez; başlık "Cevaplar 1 kayıt" derken
  // ekranda yalnızca Dasi'nin sonuçsuz denemesi duruyordu.
  const gercekCevaplar = q.cevaplar.filter(c => !c.bulunamadi);
  const denemeler = q.cevaplar.filter(c => c.bulunamadi);
  const cevapSayisi = gercekCevaplar.length;

  const govde = `
    <section class="ds-soru-detay-bolum ds-soru-soru">
      <div class="ds-soru-detay-bolum-baslik">
        <h3>Soru</h3>
      </div>
      <div class="ds-soru-ana-kart">
        <div class="ds-soru-ana-ust">
          <div class="ds-soru-ana-soran">
            ${kullaniciAvatarHTML(soran, 'ds-soru-ana-avatar')}
            <span>
              <strong>${kacir(soran?.ad || '—')}</strong>
              <small class="ds-kisi-unvan">${kacir(kullaniciUnvani(soran))}</small>
            </span>
            ${rozet(q.durum)}
          </div>
          <span class="ds-soru-ana-tarih">${ikon('clock')} ${kacir(tarihSaat(q.created_at))}</span>
        </div>
        <div class="ds-soru-ana-govde">
          <h2>${kacir(q.metin)}</h2>
          ${maskeliNot(q.maskeli)}
        </div>
        <div class="ds-soru-ana-bilgiler">
          <div class="ds-soru-ana-bilgi" title="Şirket">${ikon('building')}${sirket
            ? `<a href="sirket.html?id=${kacir(sirket.id)}">${kacir(sirket.ad)}</a>` : '<span>Şirket belirtilmedi</span>'}</div>
          <div class="ds-soru-ana-bilgi" title="Paylaşım kapsamı">
            ${ikon(paylasimKapsami === 'Genel' ? 'unlock' : 'lock')}<span>${kacir(paylasimKapsami || 'Genel')}</span>
          </div>
          <div class="ds-soru-ana-bilgi ds-soru-ana-etiketler" title="Etiketler">${ikon('tag')}
            ${etk.length ? soruEtiketleriHTML(etk) : '<span>Etiket yok</span>'}
          </div>
          ${kisiselVeriIsaretiHTML(q.gizlilik_sinifi)}
        </div>
      </div>
    </section>

    ${cevapSayisi || denemeler.length ? `<section class="ds-soru-detay-bolum ds-soru-cevaplar">
      <div class="ds-soru-detay-bolum-baslik">
        <h3>${cevapSayisi ? 'Cevaplar' : 'Otomatik tarama'}</h3>
        <span>${cevapSayisi ? `${cevapSayisi} kayıt` : 'cevap yok'}</span>
      </div>
      ${denemeler.map(c => cevapBlogu(c, q)).join('')}
      ${gercekCevaplar.map((c, i) => cevapBlogu(c, q, i)).join('')}
      ${q.durum === 'eskale_edildi' ? bilgiKutu(
        'Bu soru ortak uzman havuzunda bekliyor. Havuzdaki Bilgi Uzmanlarından biri (kişiye atanmadan) devralacak.') : ''}
    </section>` : ''}`;

  const m = modal({ baslik: 'Soru Detayı', govde, genislik: '860px', sinif: 'ds-soru-detay-modal' });

  // Genel modal yardımcısı ilk form aksiyonuna odaklanır. Cevap kartında bu,
  // modalı aşağı kaydırıp kişi başlığını kesiyordu; detay her zaman tepeden açılır.
  setTimeout(() => {
    const modalEl = m.el.querySelector('.ds-soru-detay-modal');
    if (modalEl) {
      modalEl.scrollTop = 0;
      modalEl.tabIndex = -1;
      modalEl.focus({ preventScroll: true });
    }
  }, 60);

  const yenile = async () => { m.kapat(); await veriYukle(); soruDetayAc(id); };

  m.el.addEventListener('click', async e => {
    const t = e.target;

    const gb = t.closest('[data-gb]');
    if (gb) {
      const [deger, cid] = gb.dataset.gb.split(':');
      return butonlaCalis(gb, async () => {
        const r = await guvenli(() => postGeribildirim({ hedef_tip: 'cevap', hedef_id: cid, deger }),
          { mesaj: 'Geribildirim kaydedilemedi.' });
        if (r) { toast('Geribildirim kaydedildi.', 'olumlu'); yenile(); }
      });
    }

    const flag = t.closest('[data-flag]');
    if (flag) {
      const [tip, hid] = flag.dataset.flag.split(':');
      const gerekce = await metinSor({
        baslik: 'İçeriği raporla',
        aciklama: 'Rapor, Bilgi Uzmanı havuzuna gider (kişiye değil). Gerekçende neyin güncelliğini yitirdiğini belirt.',
        yerTutucu: 'Örn: Bu bilgi 2026 mevzuat değişikliğinden sonra geçerliliğini yitirdi.'
      });
      if (!gerekce) return;
      const r = await guvenli(() => postFlag({ hedef_tip: tip, hedef_id: hid, gerekce }),
        { mesaj: 'Rapor oluşturulamadı.' });
      if (r) { toast('Rapor Bilgi Uzmanı havuzuna iletildi.', 'olumlu'); sayaclariYenile(); yenile(); }
      return;
    }
  });
}

async function veriYukle() {
  const [sorular, etk, sir] = await Promise.all([
    getSorular(), getEtiketler(), getSirketler()
  ]);
  // Bu ekran uzman çalışma alanıdır. Yalnız Dasi'nin otomatik çözdüğü sorular
  // burada görünmez; uzman bekleyen/açık kayıtlar ve uzman cevap geçmişi kalır.
  hamSorular = sorular.filter(soru =>
    ['acik', 'eskale_edildi'].includes(soru.durum) || soru.uzman_cevap_sayisi > 0
  );
  etiketHavuzu = etk;
  // Ç8: filtre seçeneği olarak yalnızca erişilebilir şirketler anlamlı —
  // diğerlerinin soruları listeye hiç gelmiyor.
  sirketHavuzu = sir.filter(c => c.erisim !== false);
  tumSorular = gorunumSorulariniHazirla(hamSorular);
}

(async function baslat() {
  document.body.dataset.sayfa = 'sorular';
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Sorular' });
  if (erisimYok) return;
  pwaKur();

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi ds-basliksatir ds-soru-baslik">
      <div>
        <h1>Sorular</h1>
        <p>Uzman değerlendirmesine yönlendirilen soruları inceleyin ve yönetin.</p>
      </div>
    </div>
    ${filtreHTML()}`);
  koseDasiEkle();

  // Kullanıcı haritası — ad göstermek için (getKullanicilar api-client üzerinden)
  const { getKullanicilar } = await import('../api-client.js');
  await guvenli(async () => {
    const [kullanicilar] = await Promise.all([getKullanicilar(), veriYukle()]);
    kullanicilarHaritasi = Object.fromEntries(kullanicilar.map(u => [u.id, u]));
    tumSorular = gorunumSorulariniHazirla(hamSorular);

    const sSel = $('#f-sirket');
    for (const s of sirketHavuzu) sSel.insertAdjacentHTML('beforeend',
      `<option value="${kacir(s.id)}">${kacir(s.ad)}</option>`);
    const eSel = $('#f-etiket');
    for (const t of etiketHavuzu) eSel.insertAdjacentHTML('beforeend',
      `<option value="${kacir(t.id)}">${kacir(t.ad)}</option>`);
  }, { hedef: '#liste', mesaj: 'Sorular yüklenemedi.' });

  uygula();

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-durum').addEventListener('change', e => { filtre.durum = e.target.value; uygula(); });
  $('#f-sirket').addEventListener('change', e => { filtre.sirket_id = e.target.value; uygula(); });
  $('#f-etiket').addEventListener('change', e => { filtre.tag_id = e.target.value; uygula(); });
  $('#f-benim').addEventListener('change', e => { filtre.sadeceBenim = e.target.checked; uygula(); });

  $('[data-filtre-ac]').addEventListener('click', e => {
    const btn = e.currentTarget;
    const panel = $('#soru-filtreleri');
    const acik = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!acik));
    panel.hidden = acik;
  });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      $('#f-arama')?.focus();
    }
  });

  $('#liste').addEventListener('click', e => {
    const kart = e.target.closest('[data-soru]');
    if (kart) soruDetayAc(kart.dataset.soru);
  });
  $('#liste').addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-soru]')) {
      e.preventDefault();
      soruDetayAc(e.target.dataset.soru);
    }
  });

  // URL'den doğrudan soru aç (yeni-soru.html yönlendirmesi)
  const hedef = param('soru');
  if (hedef) soruDetayAc(hedef);
})();
