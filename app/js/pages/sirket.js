// pages/sirket.js — Şirket Sayfası (FR-10, Aşama 4)
// 07 §3: "Kronolojik bir akış (soru/cevap/know-how notu karışık, tarih sıralı) —
//        «bu şirkette neler oldu» sorusuna tek bakışta cevap vermeli."
// FR-10 / 03 §8: Görünüm KİM SORDUĞUNA GÖRE FİLTRELENMEZ — devir teslim senaryosu.
// V4: statik dosyada path parametresi olmadığı için sirket.html?id=... kullanılır.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur, mevcutKullanici } from '../app-shell.js';
import {
  getSirketSayfasi, getEtiketler, postKnowHow,
  getSirketDokumanlari, getDokuman, postDokuman, silDokuman
} from '../api-client.js';
import { DOKUMAN_TURLERI, DOKUMAN_YUKLEME, GIZLILIK_SINIFLARI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, rozet, verifiedRozet, gizlilikRozet, maskeliNot,
  tarih, tarihSaat, toast, guvenli, onayla, butonlaCalis,
  modal, bosDurum, yukleniyor, param, metinSor
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let sirketId = null;
let aktifSirketVerisi = null;
let aktifDokumanlar = [];
let profilEtiketHavuzu = [];

// Sekme adı → panel id. Tek yerde durur ki yeni sekme eklemek tek satır olsun.
const SEKME_PANELLERI = {
  soru: 'profil-sorular',
  'know-how': 'profil-know-how',
  dokuman: 'profil-dokumanlar'
};

function profilEtiketleriHTML(liste) {
  if (!liste?.length) return '';
  return `<div class="ds-etiketler">${liste.map(etiket => {
    const sira = Math.max(0, profilEtiketHavuzu.findIndex(e => e.id === etiket.id));
    // '#' işaretini .ds-etiket::before zaten basıyor; metne bir kez daha
    // eklendiği için etiketler "# # fesih" görünüyordu.
    return `<span class="ds-etiket ds-etiket-renk-${sira % 8}">${kacir(etiket.ad)}</span>`;
  }).join('')}</div>`;
}

function ozetHTML(d) {
  const acik = Math.max(0, d.ozet.soru - d.ozet.cozuldu);
  const tamamlanma = d.ozet.soru ? Math.round((d.ozet.cozuldu / d.ozet.soru) * 100) : 0;
  // Ç8: erişimi olmayan kullanıcıya "henüz soru yok" demek yanlış — kayıt var,
  // görünmüyor. Özet metni bu ayrımı korur.
  const soruDurumu = d.erisim === false
    ? 'Şirkete özel kayıtlar gizli'
    : !d.ozet.soru
    ? 'Henüz soru bulunmuyor'
    : acik
      ? `${acik} soru cevap bekliyor`
      : 'Tüm sorular cevaplandı';
  const durumSinifi = !d.ozet.soru ? 'bos' : acik ? 'bekliyor' : 'tamamlandi';
  const durumIkonu = !d.ozet.soru ? 'question' : acik ? 'clock' : 'check';
  return `<section class="ds-profil-ozet" aria-label="Şirket kayıt özeti">
    <div class="ds-profil-ozet-baslik">
      <small>Kayıt özeti</small>
      <span>Güncel hesap durumu</span>
    </div>
    <div class="ds-profil-soru-durumu ${durumSinifi}">
      <span class="ds-profil-ozet-ikon">${ikon(durumIkonu)}</span>
      <div class="ds-profil-soru-durumu-metin">
        <strong>${soruDurumu}</strong>
        <span>${d.erisim === false
          ? 'Atanmış ekip dışında görüntülenemez'
          : `${d.ozet.soru} toplam soru · ${d.ozet.cozuldu} cevaplandı`}</span>
      </div>
      <div class="ds-profil-soru-ilerleme" aria-label="Soruların yüzde ${tamamlanma} kadarı cevaplandı">
        <span><i style="width:${tamamlanma}%"></i></span><b>%${tamamlanma}</b>
      </div>
    </div>
    <div class="ds-profil-ozet-metrik">
      <span class="ds-profil-ozet-ikon mor">${ikon('note')}</span>
      <div><small>Operasyon notu</small><strong>${d.erisim === false ? '—' : d.ozet.know_how}</strong>
        <span>${d.erisim === false ? 'gizli' : 'operasyon notu'}</span></div>
    </div>
    <div class="ds-profil-ozet-metrik">
      <span class="ds-profil-ozet-ikon mavi">${ikon('doc')}</span>
      <div><small>Belge</small><strong>${d.erisim === false ? '—' : (d.ozet.dokuman ?? 0)}</strong>
        <span>${d.erisim === false ? 'gizli' : 'şirket dosyası'}</span></div>
    </div>
  </section>`;
}

function soruOgesi(o) {
  const etiketIdleri = o.etiketler.map(e => e.id).join(' ');
  return `<article class="ds-profil-liste-satiri ds-profil-soru-satiri" data-profil-soru="${kacir(o.soru.id)}"
    data-profil-kayit-etiketleri="${kacir(etiketIdleri)}" tabindex="0">
    <div class="ds-profil-liste-kisi">
      ${ekipKisisiHTML(o.soran, '')}
    </div>
    <div class="ds-profil-liste-konu">
      <strong>${kacir(o.soru.metin)}</strong>
      <small>${o.cevaplar.length} cevap · ${kacir(tarih(o.tarih))}</small>
    </div>
    <div class="ds-profil-liste-durum">${rozet(o.soru.durum)}</div>
    <div class="ds-profil-liste-etiketler">
      ${o.etiketler.length ? profilEtiketleriHTML(o.etiketler.slice(0, 2)) : '<span class="ds-profil-etiket-yok">Etiket yok</span>'}
    </div>
    <span class="ds-profil-liste-ok" aria-hidden="true">${ikon('arrow')}</span>
  </article>`;
}

function knowHowOgesi(o) {
  return `<article class="ds-profil-liste-satiri ds-profil-knowhow-satiri">
    <div class="ds-profil-liste-kisi">${ekipKisisiHTML(o.yazan, '')}</div>
    <div class="ds-profil-liste-konu">
      <strong>${kacir(o.not.metin)}</strong>
      <small>Operasyon notu · ${kacir(tarih(o.tarih))}</small>
    </div>
  </article>`;
}

function kbOgesi(o) {
  const etiketIdleri = o.etiketler.map(e => e.id).join(' ');
  return `<a class="ds-profil-liste-satiri ds-profil-kb-satiri" href="bilgi-bankasi.html?kayit=${kacir(o.kayit.id)}"
    data-profil-kayit-etiketleri="${kacir(etiketIdleri)}">
    <div class="ds-profil-liste-tur yesil">${ikon('book')}</div>
    <div class="ds-profil-liste-konu">
      <strong>${kacir(o.kayit.baslik)}</strong>
      <small>Bu sorulardan doğan Bilgi Bankası kaydı · ${kacir(tarih(o.tarih))}</small>
    </div>
    <div class="ds-profil-liste-durum">${verifiedRozet(o.kayit.verified)}</div>
    <div class="ds-profil-liste-etiketler">${o.etiketler.length ? profilEtiketleriHTML(o.etiketler.slice(0, 2)) : ''}</div>
    <span class="ds-profil-liste-ok" aria-hidden="true">${ikon('arrow')}</span>
  </a>`;
}

function ekipKisisiHTML(kisi, rol) {
  if (!kisi) return `<div class="ds-profil-ekip-kisi bos"><span class="ds-profil-avatar">${ikon('user')}</span>
    <span><strong>Atanmamış</strong><small>${kacir(rol)}</small></span></div>`;
  return `<div class="ds-profil-ekip-kisi">
    <span class="ds-kullanici-foto" data-avatar="${kacir(kisi.id)}" role="img"
      aria-label="${kacir(kisi.ad)} profil fotoğrafı"></span>
    <span><strong>${kacir(kisi.ad)}</strong>${rol ? `<small>${kacir(rol)}</small>` : ''}</span>
  </div>`;
}

function kullaniciUnvani(kullanici) {
  return ({
    operasyon: 'Müşteri Temsilcisi',
    bilgi_uzmani: 'Bilgi Uzmanı',
    admin: 'Yönetici'
  })[kullanici?.rol] || 'Kullanıcı';
}

function soruCevabiHTML(c) {
  const cevaplayan = c.cevaplayan;
  return `<div class="ds-cevap-blok ds-soru-cevap-kart">
    <div class="ds-soru-cevap-ust">
      <div class="ds-soru-cevap-uzman">
        <span class="ds-kullanici-foto ds-soru-cevap-avatar" data-avatar="${kacir(cevaplayan?.id || 'u3')}"
          role="img" aria-label="${kacir(cevaplayan?.ad || 'Bilgi Uzmanı')} profil fotoğrafı"></span>
        <span>
          <span class="ds-kisi-ad-satir"><strong>${kacir(cevaplayan?.ad || 'Bilgi Uzmanı')}</strong>
            ${c.verified ? `<span class="ds-uzman-dogrulama" title="Doğrulanmış uzman">${ikon('check')}</span>` : ''}
          </span>
          <small class="ds-kisi-unvan">${kacir(kullaniciUnvani(cevaplayan))}</small>
        </span>
      </div>
      <span class="ds-soru-cevap-tarih">${ikon('clock')} ${kacir(tarihSaat(c.created_at))}</span>
    </div>
    <div class="ds-soru-cevap-govde">
      <div class="ds-soru-cevap-metin">${kacir(c.metin || 'Cevap metni bulunamadı.')}</div>
      ${maskeliNot(c.maskeli)}
      ${(c.ekler || []).length ? `<div class="ds-profil-ekler">
        ${c.ekler.map(a => `<span class="ds-rozet notr">${ikon('link')}${kacir(a)}</span>`).join('')}</div>` : ''}
      ${(c.dokuman_referanslari || []).length ? `<div class="ds-kaynaklar ds-belge-kaynaklar">
        ${c.dokuman_referanslari.map(r => `<div class="ds-kaynak-satir">
          <span class="ds-belge-kaynak-ikon">${ikon('doc')}</span>
          <a href="sirket.html?id=${encodeURIComponent(r.sirket_id)}&dokuman=${encodeURIComponent(r.dokuman_id)}&bolum=${encodeURIComponent(r.bolum_no)}">${kacir(r.ad)}</a>
          <span class="ds-belge-kaynak-bolum">${kacir(r.bolum_baslik)}</span></div>`).join('')}</div>` : ''}
    </div>
  </div>`;
}

function soruDetayAc(id) {
  const o = aktifSirketVerisi?.akis.find(k => k.tip === 'soru' && k.soru.id === id);
  if (!o) return;
  const s = aktifSirketVerisi.sirket;
  const govde = `
    <section class="ds-soru-detay-bolum ds-soru-soru">
      <div class="ds-soru-detay-bolum-baslik"><h3>Soru</h3></div>
      <div class="ds-soru-ana-kart">
        <div class="ds-soru-ana-ust">
          <div class="ds-soru-ana-soran">
            <span class="ds-kullanici-foto ds-soru-ana-avatar" data-avatar="${kacir(o.soran?.id || 'u1')}"
              role="img" aria-label="${kacir(o.soran?.ad || 'Kullanıcı')} profil fotoğrafı"></span>
            <span><strong>${kacir(o.soran?.ad || '—')}</strong>
              <small class="ds-kisi-unvan">${kacir(kullaniciUnvani(o.soran))}</small></span>
            ${rozet(o.soru.durum)}
          </div>
          <span class="ds-soru-ana-tarih">${ikon('clock')} ${kacir(tarihSaat(o.soru.created_at))}</span>
        </div>
        <div class="ds-soru-ana-govde"><h2>${kacir(o.soru.metin)}</h2>${maskeliNot(o.soru.maskeli)}</div>
        <div class="ds-soru-ana-bilgiler">
          <div class="ds-soru-ana-bilgi">${ikon('building')}<span>${kacir(s.ad)}</span></div>
          <div class="ds-soru-ana-bilgi">${ikon('shield')}${gizlilikRozet(o.soru.gizlilik_sinifi)}</div>
          <div class="ds-soru-ana-bilgi ds-soru-ana-etiketler">${ikon('tag')}
            ${o.etiketler.length ? profilEtiketleriHTML(o.etiketler) : '<span>Etiket yok</span>'}</div>
        </div>
      </div>
    </section>
    ${o.cevaplar.length ? `<section class="ds-soru-detay-bolum ds-soru-cevaplar">
      <div class="ds-soru-detay-bolum-baslik"><h3>Cevaplar</h3><span>${o.cevaplar.length} kayıt</span></div>
      ${o.cevaplar.map(soruCevabiHTML).join('')}
    </section>` : ''}`;

  const m = modal({ baslik: 'Soru Detayı', govde, genislik: '860px', sinif: 'ds-soru-detay-modal' });
  setTimeout(() => {
    const modalEl = m.el.querySelector('.ds-soru-detay-modal');
    if (!modalEl) return;
    modalEl.scrollTop = 0;
    modalEl.tabIndex = -1;
    modalEl.focus({ preventScroll: true });
  }, 60);
}

// Ç8 — şirkete özel içerik erişimi: sayfa herkese açık, şirkete özel sorular
// ve operasyon notları atanmış MT/OGY + Bilgi Uzmanı/Admin'e açık. Kapı
// api-client.js'te; buradaki blok kullanıcıya listenin neden boş olduğunu söyler
// (aksi hâlde "hiç kayıt yok" gibi görünüp hata sanılır).
function erisimUyarisiHTML(d) {
  if (d.erisim !== false) return '';
  const ekip = [...(d.sirket.mts || []), d.sirket.ogy].filter(Boolean).map(k => k.ad);
  return `<div class="ds-uyari-kutu ds-profil-erisim-uyari">
    ${ikon('shield')}
    <div>
      <strong>Şirkete özel içerik gizli</strong>
      <span>Bu şirketin Müşteri Temsilcisi veya Operasyon Grup Yöneticisi değilsin;
      şirkete özel sorular ve operasyon notları görünmüyor. Genel mevzuat içeriği
      açıktır.${ekip.length ? ` Erişim için: ${kacir(ekip.join(', '))}.` : ''}</span>
    </div>
  </div>`;
}

function ciz(d) {
  const s = d.sirket;
  const temsilciler = s.mts || (s.mt ? [s.mt] : []);
  const soruKayitlari = d.akis.filter(o => o.tip === 'soru' || o.tip === 'kb_kaydi');
  const knowHowKayitlari = d.akis.filter(o => o.tip === 'know_how');
  const soruEtiketleri = [...new Map(soruKayitlari.flatMap(o => o.etiketler || [])
    .map(e => [e.id, e])).values()];
  const soruAktif = soruKayitlari.length > 0 || !knowHowKayitlari.length;
  return `
    <div class="ds-sirket-profil">
      <section class="ds-sirket-profil-kapak">
        <nav class="ds-profil-yol" aria-label="Sayfa yolu">
          <a href="sirketler.html">${ikon('arrow')} Şirketler</a><span>/</span><span>Müşteri profili</span>
        </nav>
        <div class="ds-profil-kapak-ana">
          <div class="ds-profil-kimlik">
            <span class="ds-profil-eyebrow">Müşteri hesabı</span>
            <div class="ds-profil-baslik-satiri"><h1>${kacir(s.ad)}</h1>${rozet(s.durum)}</div>
            <p>Şirkete ait sorular, operasyon notları ve kurumsal bilgi geçmişi tek görünümde.</p>
          </div>
          <div class="ds-profil-aksiyonlar">
            ${d.erisim === false ? '' : `<button class="ds-btn" data-dokuman-sec>${ikon('upload')}Belge yükle</button>
            <button class="ds-btn" data-not-ekle>${ikon('note')}Operasyon notu ekle</button>
            <a class="ds-btn birincil" href="yeni-soru.html?sirket=${kacir(s.id)}">${ikon('question')}Soru sor</a>`}
          </div>
        </div>
        <div class="ds-profil-ekip-seridi">
          <div class="ds-profil-ekip-grup">
            <span class="ds-profil-ekip-baslik">Müşteri temsilcileri</span>
            <div class="ds-profil-ekip-kisiler">
              ${temsilciler.length
                ? temsilciler.map(k => ekipKisisiHTML(k, 'Müşteri Temsilcisi')).join('')
                : ekipKisisiHTML(null, 'Müşteri Temsilcisi')}
            </div>
          </div>
          <div class="ds-profil-ekip-ayrac"></div>
          <div class="ds-profil-ekip-grup yonetici">
            <span class="ds-profil-ekip-baslik">Operasyon Grup Yöneticisi</span>
            <div class="ds-profil-ekip-kisiler">${ekipKisisiHTML(s.ogy, '')}</div>
          </div>
        </div>
      </section>

      ${erisimUyarisiHTML(d)}
      ${ozetHTML(d)}

      <div class="ds-sirket-profil-grid">
        <section class="ds-profil-panel ds-profil-akis-panel">
          <header class="ds-profil-akis-baslik">
            <div><span class="ds-profil-eyebrow">Hesap geçmişi</span><h2>Şirket kayıtları</h2></div>
            <div class="ds-profil-sekmeler" role="tablist" aria-label="Kayıt türü">
              <button type="button" role="tab" id="profil-tab-sorular" aria-controls="profil-sorular"
                aria-selected="${soruAktif}" tabindex="${soruAktif ? '0' : '-1'}"
                class="${soruAktif ? 'aktif' : ''}" data-profil-sekme="soru">
                ${ikon('question')}<span>Sorular</span><b>${d.ozet.soru}</b>
              </button>
              <button type="button" role="tab" id="profil-tab-know-how" aria-controls="profil-know-how"
                aria-selected="${!soruAktif}" tabindex="${!soruAktif ? '0' : '-1'}"
                class="${!soruAktif ? 'aktif' : ''}" data-profil-sekme="know-how">
                ${ikon('note')}<span>Operasyon notu</span><b>${knowHowKayitlari.length}</b>
              </button>
              <button type="button" role="tab" id="profil-tab-dokumanlar" aria-controls="profil-dokumanlar"
                aria-selected="false" tabindex="-1" data-profil-sekme="dokuman">
                ${ikon('doc')}<span>Dokümanlar</span><b>${aktifDokumanlar.length}</b>
              </button>
            </div>
          </header>
          ${soruEtiketleri.length ? `<div class="ds-profil-soru-filtreleri" id="profil-soru-filtreleri"
            ${soruAktif ? '' : 'hidden'}>
            <span>Etikete göre</span>
            ${soruEtiketleri.map(e => {
              const sira = Math.max(0, profilEtiketHavuzu.findIndex(t => t.id === e.id));
              return `<button type="button" class="ds-etiket-renk-${sira % 8}"
                data-profil-etiket="${kacir(e.id)}" aria-pressed="false"># ${kacir(e.ad)}</button>`;
            }).join('')}
          </div>` : ''}
          <div class="ds-profil-sekme-panel" id="profil-sorular" role="tabpanel"
            aria-labelledby="profil-tab-sorular" ${soruAktif ? '' : 'hidden'}>
            ${soruKayitlari.length
              ? `<div class="ds-profil-liste-baslik" aria-hidden="true">
                  <span>Kaynak</span><span>Kayıt</span><span>Durum</span><span>Etiketler</span><span></span>
                </div><div class="ds-profil-akis">${soruKayitlari.map(o =>
                    o.tip === 'soru' ? soruOgesi(o) : kbOgesi(o)).join('')}</div>`
              : `<div class="ds-profil-sekme-bos">${ikon('question')}
                  <strong>${d.erisim === false ? 'Görüntülenebilir soru yok' : 'Henüz soru yok'}</strong>
                  <span>${d.erisim === false
                    ? 'Bu şirketin şirkete özel soruları atanmış ekibine açıktır.'
                    : 'Bu şirket için ilk soruyu sorarak başlayabilirsin.'}</span></div>`}
          </div>
          <div class="ds-profil-sekme-panel" id="profil-know-how" role="tabpanel"
            aria-labelledby="profil-tab-know-how" ${soruAktif ? 'hidden' : ''}>
            ${knowHowKayitlari.length
              ? `<div class="ds-profil-liste-baslik ds-profil-knowhow-baslik" aria-hidden="true">
                  <span>Ekleyen</span><span>Operasyon notu</span>
                </div><div class="ds-profil-akis">${knowHowKayitlari.map(knowHowOgesi).join('')}</div>`
              : `<div class="ds-profil-sekme-bos">${ikon('note')}
                  <strong>${d.erisim === false ? 'Operasyon notları gizli' : 'Henüz operasyon notu yok'}</strong>
                  <span>${d.erisim === false
                    ? 'Operasyon notları yalnızca atanmış MT/OGY ve Bilgi Uzmanı ekibine görünür.'
                    : 'Bu hesaba özel ilk operasyon notunu ekleyebilirsin.'}</span></div>`}
          </div>
          <div class="ds-profil-sekme-panel" id="profil-dokumanlar" role="tabpanel"
            aria-labelledby="profil-tab-dokumanlar" hidden>
            ${dokumanPanelHTML(d, aktifDokumanlar)}
          </div>
        </section>
      </div>
    </div>`;
}

/* ═══ Şirket dokümanları (V42) ═════════════════════════════════════════════
   Şirket dosyasına yüklenen belgeler: liste + önizleme + indirme + yükleme.
   Belge, Dasi'nin okuduğu kaynaklardan biri olduğu için satırda "Dasi okuyor"
   durumu da gösterilir — indekslenmemiş bir belgenin cevapta çıkmayacağı
   ekranda görünür olsun (03 §3 dürüstlük kuralı).
   ══════════════════════════════════════════════════════════════════════════ */

// Yüklenen dosyanın baytları prototipte bellekte tutulduğu için veri URL'i
// yalnızca makul boyutta üretilir; büyük dosyada önizleme metne düşer.
const VERI_URL_SINIRI = 4 * 1024 * 1024;

function boyutMetni(bayt) {
  if (!bayt) return 'boyut yok';
  const mb = bayt / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bayt / 1024))} KB`;
}

function turBilgisi(tur) {
  return DOKUMAN_TURLERI[tur]
    || { ad: (tur || 'dosya').toUpperCase(), ikon: 'doc', renk: 'notr', uzanti: '' };
}

function indeksRozet(d) {
  return d.dasi_indeksli && d.durum === 'hazir'
    ? `<span class="ds-rozet mavi" title="Dasi bu belgeyi cevaplarında kaynak olarak kullanır">
        ${ikon('sparkles')}Dasi okuyor</span>`
    : `<span class="ds-rozet notr" title="Belge metni çıkarılamadı; Dasi bunu kaynak olarak kullanmaz">
        ${ikon('clock')}İndekslenmedi</span>`;
}

function dokumanSatiri(d) {
  const t = turBilgisi(d.tur);
  const etiketIdleri = (d.etiketler || []).map(e => e.id).join(' ');
  return `<article class="ds-profil-liste-satiri ds-dokuman-satiri" data-dokuman="${kacir(d.id)}"
    data-profil-kayit-etiketleri="${kacir(etiketIdleri)}" tabindex="0"
    aria-label="${kacir(d.ad)} — önizlemek için aç">
    <div class="ds-profil-liste-tur ${t.renk}">${ikon(t.ikon)}</div>
    <div class="ds-profil-liste-konu">
      <strong>${kacir(d.ad)}</strong>
      <small>${kacir(d.dosya_adi)} · ${kacir(t.ad)} · ${kacir(boyutMetni(d.boyut))}
        · ${d.sayfa ? `${d.sayfa} bölüm` : 'metin yok'} · ${kacir(tarih(d.tarih))}</small>
    </div>
    <div class="ds-profil-liste-durum ds-dokuman-durum">
      ${gizlilikRozet(d.gizlilik_sinifi)}${indeksRozet(d)}
    </div>
    <div class="ds-profil-liste-kisi">${ekipKisisiHTML(d.yukleyen, '')}</div>
    <div class="ds-dokuman-aksiyonlar">
      <button type="button" class="ds-profil-liste-aksiyon" data-dokuman-onizle="${kacir(d.id)}"
        title="Önizle" aria-label="${kacir(d.ad)} belgesini önizle">${ikon('eye')}</button>
      <button type="button" class="ds-profil-liste-aksiyon" data-dokuman-indir="${kacir(d.id)}"
        title="İndir" aria-label="${kacir(d.ad)} belgesini indir">${ikon('download')}</button>
    </div>
  </article>`;
}

function dokumanPanelHTML(d, dokumanlar) {
  const acik = d.erisim !== false;
  const kabul = Object.values(DOKUMAN_TURLERI).map(t => t.uzanti).join(',');
  const yukleyici = acik ? `<div class="ds-dokuman-yukle" data-dokuman-birak>
      <span class="ds-dokuman-yukle-ikon">${ikon('upload')}</span>
      <div class="ds-dokuman-yukle-metin">
        <strong>Belgeyi buraya bırak ya da dosya seç</strong>
        <span>PDF, Word, Excel, metin · en fazla
          ${Math.round(DOKUMAN_YUKLEME.enBuyukBoyut / (1024 * 1024))} MB.
          Yüklenen belge yalnızca bu şirketin ekibine görünür ve Dasi'nin
          cevaplarında kaynak olarak kullanılır.</span>
      </div>
      <button type="button" class="ds-btn birincil" data-dokuman-sec>${ikon('plus')}Dosya seç</button>
      <input type="file" id="dokuman-dosya" accept="${kacir(kabul)}" hidden>
    </div>` : '';

  if (!dokumanlar.length) {
    return `${yukleyici}
      <div class="ds-profil-sekme-bos">${ikon('doc')}
        <strong>${acik ? 'Şirket dosyasında belge yok' : 'Belgeler gizli'}</strong>
        <span>${acik
          ? 'Sözleşme, prosedür, talimat ya da takvim yükle; Dasi bu belgeleri okuyup bu şirketin sorularında kaynak olarak kullanır.'
          : 'Şirket belgeleri yalnızca atanmış MT/OGY ve Bilgi Uzmanı ekibine görünür.'}</span>
      </div>`;
  }

  return `${yukleyici}
    <div class="ds-profil-liste-baslik ds-dokuman-baslik" aria-hidden="true">
      <span></span><span>Belge</span><span>Sınıf / Dasi</span><span>Yükleyen</span><span>İşlem</span>
    </div>
    <div class="ds-profil-akis">${dokumanlar.map(dokumanSatiri).join('')}</div>`;
}

/** Önizleme gövdesi: özgün dosya varsa gömülür, yoksa çıkarılan metin sayfalanır. */
function belgeGovdesiHTML(d, vurguBolum) {
  if (d.veri_url && d.tur === 'pdf') {
    return `<iframe class="ds-belge-gomulu" src="${kacir(d.veri_url)}"
      title="${kacir(d.ad)} önizlemesi"></iframe>`;
  }
  if (!(d.bolumler || []).length) {
    return `<div class="ds-profil-modal-bos">
      Bu belgenin metni henüz çıkarılamadı. Belge indirilebilir, ancak Dasi
      kaynak olarak kullanmaz. Metin çıkarımı tamamlandığında bölümler burada görünür.
    </div>`;
  }
  const toplam = d.bolumler.length;
  return `<div class="ds-belge-kagit">
    ${d.bolumler.map((b, i) => `<article class="ds-belge-sayfa${vurguBolum === i + 1 ? ' vurgulu' : ''}"
      id="belge-bolum-${i + 1}">
      <header><span>Bölüm ${i + 1} / ${toplam}</span>
        ${vurguBolum === i + 1 ? `<span class="ds-rozet mavi">${ikon('sparkles')}Dasi bu bölümü kullandı</span>` : ''}
      </header>
      <h4>${kacir(b.baslik)}</h4>
      <p>${kacir(b.metin)}</p>
    </article>`).join('')}
  </div>`;
}

/** Belgeyi indirir. Özgün bayt yoksa çıkarılan metni .txt olarak verir. */
function dokumanIndir(d) {
  const a = document.createElement('a');
  let nesneUrl = null;
  if (d.veri_url) {
    a.href = d.veri_url;
    a.download = d.dosya_adi;
  } else {
    const govde = [
      d.ad,
      `${d.dosya_adi} · ${turBilgisi(d.tur).ad} · ${boyutMetni(d.boyut)} · sürüm ${d.surum || '1'}`,
      d.ozet ? `\nÖzet: ${d.ozet}` : '',
      ...(d.bolumler || []).map(b => `\n${b.baslik}\n${'-'.repeat(b.baslik.length)}\n${b.metin}`)
    ].filter(Boolean).join('\n');
    nesneUrl = URL.createObjectURL(new Blob([govde], { type: 'text/plain;charset=utf-8' }));
    a.href = nesneUrl;
    a.download = `${d.dosya_adi.replace(/\.[^.]+$/, '')}.txt`;
  }
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (nesneUrl) {
    setTimeout(() => URL.revokeObjectURL(nesneUrl), 4000);
    toast('Prototipte özgün dosya baytları saklanmıyor; belge metni .txt olarak indirildi.');
  }
}

/**
 * Belge önizleme modalı. Dasi'nin cevabından gelen bağlantı `bolum` parametresi
 * taşır; o bölüm vurgulanıp görünüme kaydırılır.
 */
async function dokumanOnizlemeAc(id, { bolum = null, yenileFn = null } = {}) {
  const d = await guvenli(() => getDokuman(id), { mesaj: 'Belge açılamadı.' });
  if (!d) return;
  const t = turBilgisi(d.tur);
  const kullanici = mevcutKullanici();
  const silebilir = kullanici && (kullanici.rol === 'admin' || kullanici.rol === 'bilgi_uzmani'
    || d.yukleyen_id === kullanici.id);
  const vurguBolum = Number(bolum) || null;

  const govde = `
    <div class="ds-belge-ust">
      <span class="ds-belge-tur ${t.renk}">${ikon(t.ikon)}<b>${kacir(t.ad)}</b></span>
      <div class="ds-belge-kimlik">
        <strong>${kacir(d.ad)}</strong>
        <small>${kacir(d.dosya_adi)} · ${kacir(boyutMetni(d.boyut))} · sürüm ${kacir(d.surum || '1')}</small>
      </div>
      <div class="ds-belge-rozetler">${gizlilikRozet(d.gizlilik_sinifi)}${indeksRozet(d)}</div>
    </div>
    <div class="ds-belge-meta">
      <span>${ikon('building')}${kacir(d.sirket?.ad || '')}</span>
      <span>${ikon('user')}${kacir(d.yukleyen?.ad || 'Bilinmiyor')}</span>
      <span>${ikon('clock')}${kacir(tarihSaat(d.tarih))}</span>
      ${(d.etiketler || []).length ? profilEtiketleriHTML(d.etiketler) : ''}
    </div>
    ${d.ozet ? `<p class="ds-belge-ozet">${kacir(d.ozet)}</p>` : ''}
    ${belgeGovdesiHTML(d, vurguBolum)}`;

  const m = modal({
    baslik: 'Belge önizleme',
    govde,
    genislik: '880px',
    sinif: 'ds-belge-modal',
    altBtnlar: `${silebilir ? `<button class="ds-btn olumsuz" data-belge-sil>${ikon('x')}Kaldır</button>` : ''}
      <button class="ds-btn" data-kapat>Kapat</button>
      <button class="ds-btn birincil" data-belge-indir>${ikon('download')}İndir</button>`
  });

  m.el.addEventListener('click', async e => {
    if (e.target.closest('[data-belge-indir]')) { dokumanIndir(d); return; }
    const silBtn = e.target.closest('[data-belge-sil]');
    if (silBtn) {
      const onay = await onayla({
        baslik: 'Belgeyi kaldır',
        mesaj: `"${d.ad}" şirket dosyasından kaldırılacak. Dasi de bu belgeyi artık kaynak olarak kullanmaz.`,
        onayMetni: 'Kaldır',
        tehlikeli: true
      });
      if (!onay) return;
      const r = await butonlaCalis(silBtn, () => guvenli(() => silDokuman(d.id),
        { mesaj: 'Belge kaldırılamadı.' }));
      if (!r) return;
      m.kapat();
      toast('Belge kaldırıldı.', 'olumlu');
      if (yenileFn) await yenileFn();
    }
  });

  if (vurguBolum) {
    setTimeout(() => m.el.querySelector(`#belge-bolum-${vurguBolum}`)
      ?.scrollIntoView({ block: 'center' }), 80);
  }
}

function dosyaOkuMetin(dosya) {
  return new Promise((coz, kir) => {
    const okuyucu = new FileReader();
    okuyucu.onload = () => coz(String(okuyucu.result || ''));
    okuyucu.onerror = () => kir(new Error('Dosya okunamadı.'));
    okuyucu.readAsText(dosya);
  });
}

function dosyaOkuVeriUrl(dosya) {
  return new Promise((coz, kir) => {
    const okuyucu = new FileReader();
    okuyucu.onload = () => coz(String(okuyucu.result || ''));
    okuyucu.onerror = () => kir(new Error('Dosya okunamadı.'));
    okuyucu.readAsDataURL(dosya);
  });
}

/**
 * Yükleme formu. Metin türlerinde belge içeriği otomatik okunur; PDF/Word gibi
 * türlerde prototipte çıkarım yapılamadığı için metin alanı kullanıcıya
 * bırakılır — Dasi yalnızca burada duran metni okuyabilir, bu yüzden alan boş
 * bırakılırsa belge "indekslenmedi" olarak kaydedilir (uydurma yapılmaz).
 */
function yuklemeModaliAc({ dosya, metin, veriUrl, metinTuru }, yenileFn) {
  const uzanti = (dosya.name.split('.').pop() || '').toLowerCase();
  const t = turBilgisi(uzanti === 'doc' ? 'docx' : uzanti === 'xls' ? 'xlsx' : uzanti);
  const varsayilanAd = dosya.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();

  const m = modal({
    baslik: 'Şirket dosyasına belge yükle',
    genislik: '720px',
    sinif: 'ds-belge-yukle-modal',
    govde: `
      <div class="ds-belge-dosya-ozet">
        <span class="ds-belge-tur ${t.renk}">${ikon(t.ikon)}<b>${kacir(t.ad)}</b></span>
        <div><strong>${kacir(dosya.name)}</strong>
          <small>${kacir(boyutMetni(dosya.size))}${veriUrl ? ' · önizleme hazır' : ''}</small></div>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="belge-ad">Belge adı *</label>
        <input class="ds-girdi" id="belge-ad" type="text" value="${kacir(varsayilanAd)}">
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="belge-ozet">Kısa açıklama</label>
        <input class="ds-girdi" id="belge-ozet" type="text"
          placeholder="Örn: Aylık puantaj kapanış takvimi ve fazla mesai onay akışı">
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="belge-gizlilik">Gizlilik sınıfı (KVKK)</label>
        <select class="ds-girdi" id="belge-gizlilik">
          ${GIZLILIK_SINIFLARI.map(g => `<option value="${g.id}"
            ${g.id === 'sirkete_ozel' ? 'selected' : ''}>${kacir(g.ad)}</option>`).join('')}
        </select>
        <div class="ds-ipucu">Şirket belgeleri varsayılan olarak şirkete özeldir; yalnızca
          atanmış ekip ve Bilgi Uzmanı/Admin görür.</div>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="belge-etiket">Etiket (opsiyonel)</label>
        <select class="ds-girdi" id="belge-etiket">
          <option value="">Etiket seçme</option>
          ${profilEtiketHavuzu.map(e => `<option value="${kacir(e.id)}">${kacir(e.ad)}</option>`).join('')}
        </select>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="belge-metin">Dasi'nin okuyacağı metin</label>
        <textarea class="ds-girdi" id="belge-metin" rows="7"
          placeholder="Belgenin metnini yapıştır. Numaralı satırlar (1. Kapsam) bölüm başlığı sayılır.">${kacir(metin || '')}</textarea>
        <div class="ds-ipucu">${metinTuru
          ? 'Metin dosyadan otomatik okundu; düzeltebilirsin.'
          : `${t.ad} dosyalarında metin çıkarımı gerçek ortamda sunucuda yapılır.
             Prototipte bu alan boş kalırsa belge yüklenir ama Dasi kaynak olarak kullanmaz.`}</div>
      </div>
      <div class="ds-hata-kutu ds-gizle" data-uyari></div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn birincil" data-belge-yukle>${ikon('upload')}Yükle</button>`
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-belge-yukle]');
    if (!btn) return;
    const ad = m.el.querySelector('#belge-ad').value.trim();
    if (!ad) {
      const u = m.el.querySelector('[data-uyari]');
      u.textContent = 'Belge adı boş bırakılamaz.';
      u.classList.remove('ds-gizle');
      return;
    }
    const etiket = m.el.querySelector('#belge-etiket').value;
    const sonuc = await butonlaCalis(btn, () => guvenli(() => postDokuman(sirketId, {
      ad,
      dosya_adi: dosya.name,
      boyut: dosya.size,
      ozet: m.el.querySelector('#belge-ozet').value,
      metin: m.el.querySelector('#belge-metin').value,
      gizlilik_sinifi: m.el.querySelector('#belge-gizlilik').value,
      tag_id: etiket ? [etiket] : [],
      veri_url: veriUrl
    }), { mesaj: 'Belge yüklenemedi.' }));
    if (!sonuc) return;
    m.kapat();
    toast(sonuc.dasi_indeksli
      ? `Belge yüklendi; Dasi ${sonuc.sayfa} bölümü okudu.`
      : 'Belge yüklendi. Metin girilmediği için Dasi kaynak olarak kullanmayacak.',
      'olumlu');
    await yenileFn();
    sekmeSec('dokuman');
  });
}

/** Seçilen/bırakılan dosyayı doğrular, okur ve yükleme formunu açar. */
async function dosyaSecildi(dosya, yenileFn) {
  if (!dosya) return;
  if (dosya.size > DOKUMAN_YUKLEME.enBuyukBoyut) {
    toast(`Dosya çok büyük (en fazla ${Math.round(DOKUMAN_YUKLEME.enBuyukBoyut / (1024 * 1024))} MB).`, 'hata');
    return;
  }
  const uzanti = (dosya.name.split('.').pop() || '').toLowerCase();
  const metinTuru = DOKUMAN_YUKLEME.metinTurleri.includes(uzanti);
  const metin = metinTuru
    ? (await guvenli(() => dosyaOkuMetin(dosya), { mesaj: 'Dosya okunamadı.' })) || ''
    : '';
  // Önizleme/indirme için baytlar: yalnızca sınırın altında ve yalnızca bu oturumda.
  const veriUrl = dosya.size <= VERI_URL_SINIRI
    ? await dosyaOkuVeriUrl(dosya).catch(() => null)
    : null;
  yuklemeModaliAc({ dosya, metin, veriUrl, metinTuru }, yenileFn);
}

/** Sekme seçimi — hem tıklamada hem yükleme sonrası programatik olarak kullanılır. */
function sekmeSec(hedef) {
  document.querySelectorAll('[data-profil-sekme]').forEach(btn => {
    const aktif = btn.dataset.profilSekme === hedef;
    btn.classList.toggle('aktif', aktif);
    btn.setAttribute('aria-selected', String(aktif));
    btn.tabIndex = aktif ? 0 : -1;
  });
  document.querySelectorAll('.ds-profil-sekme-panel').forEach(panel => {
    panel.hidden = panel.id !== SEKME_PANELLERI[hedef];
  });
  const etiketFiltreleri = $('#profil-soru-filtreleri');
  if (etiketFiltreleri) etiketFiltreleri.hidden = hedef !== 'soru';
}

async function notEkleAc(yenileFn) {
  const metin = await metinSor({
    baslik: 'Operasyon notu ekle',
    aciklama: 'Bu şirkete özel, hiçbir yerde yazılı olmayan operasyonel bilgi. Devir teslimde en çok işe yarayan şey budur.',
    yerTutucu: 'Örn: Puantajı her ayın 25\'inde gönderir; gecikirse muhasebe sorumlusu aranmalı.',
    onayMetni: 'Notu ekle'
  });
  if (!metin) return;
  const r = await guvenli(() => postKnowHow(sirketId, { metin }),
    { mesaj: 'Not eklenemedi.' });
  if (r) { toast('Operasyon notu eklendi.', 'olumlu'); await yenileFn(); }
}

(async function baslat() {
  document.body.dataset.sayfa = 'sirket-profili';
  sirketId = param('id');
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Şirket Profili', yol: 'sirketler.html' });
  if (erisimYok) return;
  pwaKur();
  koseDasiEkle();

  if (!sirketId) {
    html('#ds-icerik', bosDurum('Şirket seçilmedi',
      'Bu sayfa bir şirket kimliği ile açılır.',
      `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
        <a class="ds-btn birincil" href="sirketler.html">${ikon('building')}Şirket listesine git</a></div>`));
    return;
  }

  html('#ds-icerik', yukleniyor(3));

  const yenile = async () => {
    const sonuc = await guvenli(() => Promise.all([
      getSirketSayfasi(sirketId), getEtiketler(), getSirketDokumanlari({ sirket_id: sirketId })
    ]), { hedef: '#ds-icerik', mesaj: 'Şirket sayfası yüklenemedi.' });
    if (sonuc === null) return;
    const [d, etiketler, dokumanlar] = sonuc;
    if (!d) {
      html('#ds-icerik', bosDurum('Şirket bulunamadı',
        `"${sirketId}" kimliğine sahip bir şirket kaydı yok. Kayıt birleştirilmiş olabilir.`,
        `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
          <a class="ds-btn birincil" href="sirketler.html">${ikon('building')}Şirket listesine git</a></div>`));
      return;
    }
    profilEtiketHavuzu = etiketler;
    aktifSirketVerisi = d;
    aktifDokumanlar = dokumanlar || [];
    html('#ds-icerik', ciz(d));
    document.title = `${d.sirket.ad} · datassist Bilgi Bankası`;
  };

  await yenile();

  // Dasi'nin cevabındaki kaynak bağlantısı (sirket.html?id=…&dokuman=…&bolum=…)
  // doğrudan belgeyi açar; sekme de doküman sekmesine getirilir.
  const dokumanParam = param('dokuman');
  if (dokumanParam) {
    sekmeSec('dokuman');
    dokumanOnizlemeAc(dokumanParam, { bolum: param('bolum'), yenileFn: yenile });
  }

  $('#ds-icerik').addEventListener('click', async e => {
    if (e.target.closest('[data-not-ekle]')) return notEkleAc(yenile);

    if (e.target.closest('[data-dokuman-sec]')) {
      sekmeSec('dokuman');
      $('#dokuman-dosya')?.click();
      return;
    }

    const indir = e.target.closest('[data-dokuman-indir]');
    if (indir) {
      const d = aktifDokumanlar.find(x => x.id === indir.dataset.dokumanIndir);
      if (d) dokumanIndir(d);
      return;
    }

    const onizle = e.target.closest('[data-dokuman-onizle]');
    if (onizle) {
      dokumanOnizlemeAc(onizle.dataset.dokumanOnizle, { yenileFn: yenile });
      return;
    }

    const dokumanSatir = e.target.closest('[data-dokuman]');
    if (dokumanSatir) {
      dokumanOnizlemeAc(dokumanSatir.dataset.dokuman, { yenileFn: yenile });
      return;
    }

    const sekme = e.target.closest('[data-profil-sekme]');
    if (sekme) { sekmeSec(sekme.dataset.profilSekme); return; }

    const etiket = e.target.closest('[data-profil-etiket]');
    if (etiket) {
      const secili = etiket.classList.contains('aktif') ? '' : etiket.dataset.profilEtiket;
      document.querySelectorAll('[data-profil-etiket]').forEach(btn => {
        const aktif = Boolean(secili) && btn.dataset.profilEtiket === secili;
        btn.classList.toggle('aktif', aktif);
        btn.setAttribute('aria-pressed', String(aktif));
      });
      document.querySelectorAll('[data-profil-kayit-etiketleri]').forEach(kayit => {
        kayit.hidden = Boolean(secili) && !kayit.dataset.profilKayitEtiketleri.split(' ').includes(secili);
      });
      return;
    }

    const soru = e.target.closest('[data-profil-soru]');
    if (soru) { soruDetayAc(soru.dataset.profilSoru); return; }

  });

  $('#ds-icerik').addEventListener('keydown', e => {
    const sekme = e.target.closest('[data-profil-sekme]');
    if (sekme && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const sekmeler = [...document.querySelectorAll('[data-profil-sekme]')];
      const yon = e.key === 'ArrowRight' ? 1 : -1;
      const sonraki = sekmeler[(sekmeler.indexOf(sekme) + yon + sekmeler.length) % sekmeler.length];
      sonraki.click();
      sonraki.focus();
      return;
    }
    const soru = e.target.closest('[data-profil-soru]');
    if (soru && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      soruDetayAc(soru.dataset.profilSoru);
      return;
    }
    const belge = e.target.closest('[data-dokuman]');
    if (belge && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      dokumanOnizlemeAc(belge.dataset.dokuman, { yenileFn: yenile });
    }
  });

  // Dosya seçimi ve sürükle-bırak. Panel her yenilemede yeniden çizildiği için
  // dinleyiciler #ds-icerik üzerinde delege edilir.
  $('#ds-icerik').addEventListener('change', e => {
    const girdi = e.target.closest('#dokuman-dosya');
    if (!girdi) return;
    const dosya = girdi.files?.[0];
    girdi.value = '';                       // aynı dosya tekrar seçilebilsin
    dosyaSecildi(dosya, yenile);
  });

  for (const olay of ['dragenter', 'dragover']) {
    $('#ds-icerik').addEventListener(olay, e => {
      const alan = e.target.closest('[data-dokuman-birak]');
      if (!alan) return;
      e.preventDefault();
      alan.classList.add('uzerinde');
    });
  }
  $('#ds-icerik').addEventListener('dragleave', e => {
    const alan = e.target.closest('[data-dokuman-birak]');
    if (alan && !alan.contains(e.relatedTarget)) alan.classList.remove('uzerinde');
  });
  $('#ds-icerik').addEventListener('drop', e => {
    const alan = e.target.closest('[data-dokuman-birak]');
    if (!alan) return;
    e.preventDefault();
    alan.classList.remove('uzerinde');
    dosyaSecildi(e.dataTransfer?.files?.[0], yenile);
  });
})();
