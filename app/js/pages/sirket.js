// pages/sirket.js — Şirket Sayfası (FR-10, Aşama 4)
// 07 §3: "Kronolojik bir akış (soru/cevap/know-how notu karışık, tarih sıralı) —
//        «bu şirkette neler oldu» sorusuna tek bakışta cevap vermeli."
// FR-10 / 03 §8: Görünüm KİM SORDUĞUNA GÖRE FİLTRELENMEZ — devir teslim senaryosu.
// V4: statik dosyada path parametresi olmadığı için sirket.html?id=... kullanılır.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getSirketSayfasi, getEtiketler, postKnowHow } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, rozet, verifiedRozet, gizlilikRozet, maskeliNot,
  tarih, tarihSaat, toast, guvenli,
  modal, bosDurum, yukleniyor, param, metinSor
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let sirketId = null;
let aktifSirketVerisi = null;
let profilEtiketHavuzu = [];

function profilEtiketleriHTML(liste) {
  if (!liste?.length) return '';
  return `<div class="ds-etiketler">${liste.map(etiket => {
    const sira = Math.max(0, profilEtiketHavuzu.findIndex(e => e.id === etiket.id));
    return `<span class="ds-etiket ds-etiket-renk-${sira % 8}"># ${kacir(etiket.ad)}</span>`;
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
            ${d.erisim === false ? '' : `<button class="ds-btn" data-not-ekle>${ikon('note')}Operasyon notu ekle</button>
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
        </section>
      </div>
    </div>`;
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
    const sonuc = await guvenli(() => Promise.all([getSirketSayfasi(sirketId), getEtiketler()]),
      { hedef: '#ds-icerik', mesaj: 'Şirket sayfası yüklenemedi.' });
    if (sonuc === null) return;
    const [d, etiketler] = sonuc;
    if (!d) {
      html('#ds-icerik', bosDurum('Şirket bulunamadı',
        `"${sirketId}" kimliğine sahip bir şirket kaydı yok. Kayıt birleştirilmiş olabilir.`,
        `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
          <a class="ds-btn birincil" href="sirketler.html">${ikon('building')}Şirket listesine git</a></div>`));
      return;
    }
    profilEtiketHavuzu = etiketler;
    aktifSirketVerisi = d;
    html('#ds-icerik', ciz(d));
    document.title = `${d.sirket.ad} · datassist Bilgi Bankası`;
  };

  await yenile();

  $('#ds-icerik').addEventListener('click', async e => {
    if (e.target.closest('[data-not-ekle]')) return notEkleAc(yenile);

    const sekme = e.target.closest('[data-profil-sekme]');
    if (sekme) {
      const hedef = sekme.dataset.profilSekme;
      document.querySelectorAll('[data-profil-sekme]').forEach(btn => {
        const aktif = btn.dataset.profilSekme === hedef;
        btn.classList.toggle('aktif', aktif);
        btn.setAttribute('aria-selected', String(aktif));
        btn.tabIndex = aktif ? 0 : -1;
      });
      document.querySelectorAll('.ds-profil-sekme-panel').forEach(panel => {
        panel.hidden = panel.id !== `profil-${hedef === 'soru' ? 'sorular' : 'know-how'}`;
      });
      const etiketFiltreleri = $('#profil-soru-filtreleri');
      if (etiketFiltreleri) etiketFiltreleri.hidden = hedef !== 'soru';
      return;
    }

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
    }
  });
})();
