// pages/bilgi-bankasi.js — Bilgi Bankası (FR-21)
// Onaylı/yayındaki tüm KB kayıtlarının merkezi, aranabilir listesi.
// Operasyon Uzmanı salt görüntüler; Bilgi Uzmanı ve Admin düzenleyebilir.
// 05 §6: yayındaki kayıt güncellendiğinde önceki sürüm saklanır (sürüm geçmişi).
// Aşama 3 eki. Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, saltOkurMu, mevcutKullanici } from '../app-shell.js';
import {
  getKBKayitlari, getKBKaydi, getEtiketler, postGeribildirim, postFlag,
  guncelleKBKaydi, getGeribildirimOzeti
} from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, kisalt, rozet, maskeliNot,
  etiketler as etiketlerHTML, tarih, tarihSaat, toast, guvenli, butonlaCalis,
  modal, bosDurum, yukleniyor, param, metinSor, bilgiKutu, uyariKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumKayitlar = [];
let etiketHavuzu = [];
let saltOkur = false;
const filtre = { arama: '', durum: 'yayinda', tag_id: '' };
let filtrelenmisKayitlar = [];
const SAYFA_BOYUTU = 10;
let aktifSayfa = 1;

// Bilgi Bankası'na yalnızca uzman onayından geçmiş kayıt girer. Onay bekleyen /
// reddedilen kayıtlar Doğrulama Kuyruğu'nun işi; burada yalnızca Bilgi Uzmanı görebilir.
function onayGorebilir() {
  return mevcutKullanici()?.rol === 'bilgi_uzmani';
}

function filtreHTML() {
  return `<section class="ds-soru-panel ds-kb-panel" aria-label="Bilgi Bankası kayıtları">
    <div class="ds-soru-araclar">
      <div class="ds-gorunum-secici" aria-label="Görünüm">
        <span class="aktif">${ikon('book')} Kayıtlar</span>
      </div>
      <div class="ds-soru-araclar-sag">
        <button class="ds-btn ds-filtre-ac" type="button" data-filtre-ac aria-expanded="false">
          ${ikon('filter')} Filtreler
        </button>
        ${onayGorebilir()
          ? `<a class="ds-btn birincil" href="dogrulama.html">${ikon('verify')} Doğrulama kuyruğu</a>`
          : ''}
      </div>
    </div>
    <div class="ds-filtreler" id="kb-filtreleri" hidden>
      <select class="ds-girdi" id="f-durum" aria-label="Duruma göre filtrele">
        <option value="yayinda">Yayındaki kayıtlar</option>
        ${onayGorebilir() ? `<option value="onay_bekliyor">Onay bekleyenler</option>
        <option value="reddedildi">Reddedilenler</option>
        <option value="">Tüm durumlar</option>` : ''}
      </select>
      <select class="ds-girdi" id="f-etiket" aria-label="Etikete göre filtrele">
        <option value="">Tüm etiketler</option>
      </select>
      <span class="ds-filtre-ozet" id="f-ozet"></span>
    </div>
    <div id="liste">${yukleniyor(3)}</div>
  </section>`;
}

function etiketlerTabloHTML(liste) {
  if (!liste?.length) return '<span class="ds-kb-yok">Etiket yok</span>';
  return `<div class="ds-etiketler">${liste.slice(0, 2).map(etiket => {
    const sira = Math.max(0, etiketHavuzu.findIndex(e => e.id === etiket.id));
    return `<span class="ds-etiket ds-etiket-renk-${sira % 8}">${kacir(etiket.ad)}</span>`;
  }).join('')}</div>`;
}

function uzmanAvatarHTML(kullanici) {
  if (!kullanici) return '<span class="ds-kb-yok">—</span>';
  return `<span class="ds-kullanici-foto ds-kullanici-foto-kucuk" data-avatar="${kacir(kullanici.id)}"
    role="img" aria-label="${kacir(kullanici.ad)} profil fotoğrafı"></span>`;
}

// Bilgi Bankası kaynağa dayalı genel bilgi tutar (api-client.js onaylaKBKaydi):
// her yayındaki kayıt bir mevzuat kaynağına bağlı olduğu için tabloda "Kapsam"
// yerine kaydın dayanağı gösteriliyor.
// Yayındaki her kayıtta kaynak vardır — kural onaylaKBKaydi'da uygulanıyor.
// Kaynaksız kalabilecek tek durum reddedilmiş kayıt; orada da tabloda "kaynak yok"
// yazmak yerine diğer boş hücreler gibi tire gösteriliyor.
function kaynakHTML(k) {
  const km = k.kaynak_mevzuat;
  if (!km) return `<span class="ds-kb-yok">—</span>`;
  const ad = km.kaynak?.ad || km.baslik;
  return `${ikon('link')}<a href="${kacir(km.url)}" target="_blank" rel="noopener noreferrer"
    title="${kacir(km.baslik)}" data-kaynak>${kacir(kisalt(ad, 21))}</a>`;
}

function satir(k) {
  return `<article class="ds-satir ds-kb-satiri" data-id="${kacir(k.id)}" tabindex="0">
    <div class="ds-kb-konu" data-kolon="Bilgi kaydı">
      <span class="ds-kb-belge-ikon">${ikon('doc')}</span>
      <span>
        <strong title="${kacir(k.baslik)}">${kacir(kisalt(k.baslik, 88))}</strong>
        <small>${kacir(kisalt(k.icerik, 92))}${k.flag_sayisi ? ` · ${k.flag_sayisi} açık rapor` : ''}</small>
      </span>
    </div>
    <div class="ds-kb-etiket" data-kolon="Etiketler">${etiketlerTabloHTML(k.etiketler)}</div>
    <div class="ds-kb-kapsam" data-kolon="Kaynak">
      ${kaynakHTML(k)}
    </div>
    <div class="ds-kb-uzman" data-kolon="Onaylayan">
      ${uzmanAvatarHTML(k.onaylayan)}<span>${kacir(k.onaylayan?.ad || '—')}</span>
    </div>
    <div class="ds-kb-tarih" data-kolon="Onay tarihi">
      ${ikon('clock')}<span>${k.onay_tarihi ? kacir(tarih(k.onay_tarihi)) : '—'}</span>
    </div>
    <div class="ds-kb-durum" data-kolon="Durum">${rozet(k.durum)}</div>
  </article>`;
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
  return `<nav class="ds-soru-sayfalama" aria-label="Bilgi Bankası sayfaları">
    <button type="button" data-sayfa="${aktifSayfa - 1}" aria-label="Önceki sayfa" ${aktifSayfa === 1 ? 'disabled' : ''}>‹</button>
    ${parcalar.join('')}
    <button type="button" data-sayfa="${aktifSayfa + 1}" aria-label="Sonraki sayfa" ${aktifSayfa === toplamSayfa ? 'disabled' : ''}>›</button>
  </nav>`;
}

function listeyiCiz() {
  const hedef = $('#liste');
  if (!filtrelenmisKayitlar.length) {
    hedef.innerHTML = bosDurum('Bu filtrelerle kayıt bulunamadı',
      'Arama terimini veya seçili filtreleri değiştirmeyi dene.');
    return;
  }
  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmisKayitlar.length / SAYFA_BOYUTU));
  aktifSayfa = Math.min(aktifSayfa, toplamSayfa);
  const baslangic = (aktifSayfa - 1) * SAYFA_BOYUTU;
  const bitis = Math.min(baslangic + SAYFA_BOYUTU, filtrelenmisKayitlar.length);
  const dilim = filtrelenmisKayitlar.slice(baslangic, bitis);
  hedef.innerHTML = `<div class="ds-kb-tablo" role="table" aria-label="Bilgi Bankası kayıtları">
    <div class="ds-kb-tablo-baslik" role="row">
      <span>Bilgi kaydı</span><span>Etiketler</span><span>Kaynak</span><span>Onaylayan</span><span>Onay tarihi</span><span>Durum</span>
    </div>
    <div class="ds-liste">${dilim.map(satir).join('')}</div>
  </div>
  <div class="ds-soru-altbar">
    <span><strong>${baslangic + 1}–${bitis}</strong> / ${filtrelenmisKayitlar.length} kayıt</span>
    ${sayfalamaHTML(toplamSayfa)}
  </div>`;
  hedef.querySelectorAll('[data-sayfa]').forEach(btn => btn.addEventListener('click', () => {
    aktifSayfa = Number(btn.dataset.sayfa);
    listeyiCiz();
    $('.ds-kb-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}

function uygula() {
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  const durum = onayGorebilir() ? filtre.durum : 'yayinda';
  filtrelenmisKayitlar = tumKayitlar.filter(k =>
    (!durum || k.durum === durum) &&
    (!filtre.tag_id || (k.tag_id || []).includes(filtre.tag_id)) &&
    (!q || `${k.baslik} ${k.icerik}`.toLocaleLowerCase('tr-TR').includes(q))
  );
  aktifSayfa = 1;
  $('#f-ozet').textContent = `${filtrelenmisKayitlar.length} / ${tumKayitlar.length} kayıt`;
  listeyiCiz();
}

async function detayAc(id) {
  const k = await guvenli(() => getKBKaydi(id), { mesaj: 'Kayıt yüklenemedi.' });
  if (!k) return;
  const gb = await getGeribildirimOzeti({ hedef_tip: 'kb_kaydi', hedef_id: id });
  const duzenleyebilir = !saltOkur && mevcutKullanici()?.rol === 'bilgi_uzmani' && k.durum === 'yayinda';
  const kaynak = k.kaynak_mevzuat;
  const kaynakKurumu = kaynak?.kaynak?.ad || 'Mevzuat kaynağı';

  const govde = `
    <section class="ds-kb-detay-bolum ds-kb-detay-ana">
      <div class="ds-soru-detay-bolum-baslik">
        <h3>Bilgi kaydı</h3>
        <span>${kacir(k.id.toLocaleUpperCase('tr-TR'))}</span>
      </div>
      <article class="ds-kb-detay-kart ds-kb-belge-kart">
        <div class="ds-kb-detay-kart-ust ds-kb-belge-ust">
          <div class="ds-kb-belge-turu">
            <span class="ds-kb-belge-buyuk-ikon">${ikon('book')}</span>
            <span>
              <strong>${k.verified ? 'Doğrulanmış bilgi' : 'Bilgi kaydı'}</strong>
              <small>Datassist Bilgi Bankası</small>
            </span>
          </div>
          <div class="ds-kb-detay-kart-durum">
            ${rozet(k.durum)}
          </div>
        </div>

        <div class="ds-kb-detay-kart-govde">
          <h2>${kacir(k.baslik)}</h2>
          <div class="ds-kb-detay-metin">${kacir(k.icerik)}</div>
          ${maskeliNot(k.maskeli)}
        </div>

        <div class="ds-kb-detay-kart-bilgiler">
          <div class="ds-soru-ana-bilgi">${ikon('tag')}
            ${(k.etiketler || []).length ? etiketlerHTML(k.etiketler) : '<span>Etiket yok</span>'}
          </div>
          <div class="ds-soru-ana-bilgi">${ikon('unlock')}<span>Genel bilgi</span></div>
          <div class="ds-soru-ana-bilgi ds-kb-kart-onaylayan">
            ${k.onaylayan ? `<span class="ds-kullanici-foto ds-kb-kart-onaylayan-foto"
              data-avatar="${kacir(k.onaylayan.id)}" role="img"
              aria-label="${kacir(k.onaylayan.ad)} profil fotoğrafı"></span>` :
              `<span class="ds-kb-kart-onaylayan-foto ds-kb-kart-onaylayan-foto-bos">${ikon('user')}</span>`}
            <span>
              <strong>${kacir(k.onaylayan?.ad || 'Bilgi Uzmanı')}</strong>
              <small>Bilgi Uzmanı</small>
            </span>
            ${k.verified ? `<span class="ds-uzman-dogrulama" role="img"
              aria-label="Uzman onayı tamamlandı" title="Uzman onayı tamamlandı">${ikon('check')}</span>` : ''}
          </div>
          ${k.flag_sayisi ? `<div class="ds-soru-ana-bilgi ds-kb-detay-rapor">
            ${ikon('flag')}<span>${k.flag_sayisi} açık rapor</span></div>` : ''}
        </div>
      </article>
    </section>

    <section class="ds-kb-detay-bolum ds-kb-dayanak-bolum">
      <div class="ds-soru-detay-bolum-baslik">
        <h3>Kaynak</h3>
        ${kaynak ? `<span>Son erişim: ${kacir(tarih(kaynak.erisim_tarihi))}</span>` : '<span>Kaynak bulunamadı</span>'}
      </div>
      ${kaynak ? `<div class="ds-kb-kaynak-basit">
        <span class="ds-kb-kaynak-basit-ikon">${ikon('link')}</span>
        <div>
          <span>${kacir(kaynakKurumu)} · Sürüm ${kacir(kaynak.versiyon)}</span>
          <a href="${kacir(kaynak.url)}" target="_blank" rel="noopener noreferrer">
            ${kacir(kaynak.baslik)} ${ikon('external')}
          </a>
        </div>
        <span class="ds-kb-kaynak-dogrulandi">${ikon('check')} Doğrulandı</span>
      </div>` : uyariKutu('Bu kayıt henüz bir mevzuat kaynağına bağlanmamış. Yayına alınmadan önce kaynak doğrulaması tamamlanmalıdır.')}
      ${k.red_gerekcesi ? `<div class="ds-kb-detay-red">${uyariKutu(`Red gerekçesi: ${k.red_gerekcesi}`)}</div>` : ''}
    </section>

    ${(k.surum_gecmisi || []).length ? `<section class="ds-kb-detay-bolum">
      <details class="ds-kb-surumler">
        <summary>
          <span>${ikon('refresh')} Sürüm geçmişi</span>
          <small>${k.surum_gecmisi.length} önceki sürüm</small>
        </summary>
        <div class="ds-kb-surum-liste">${k.surum_gecmisi.map((s, i) => `<div class="ds-kb-surum">
          <div><strong>Sürüm ${i + 1}</strong><span>${kacir(tarihSaat(s.tarih))}</span></div>
          <p>${kacir(s.icerik)}</p>
        </div>`).join('')}</div>
      </details>
    </section>` : ''}

    <div class="ds-kb-detay-alt">
      <div class="ds-kb-detay-aksiyonlar">
        <button class="ds-btn kucuk ${gb.benim === 'onay' ? 'birincil' : ''}" data-gb="onay">
          ${ikon('thumbup')}Onay${gb.onay ? ` (${gb.onay})` : ''}</button>
        <button class="ds-btn kucuk ${gb.benim === 'red' ? 'olumsuz' : ''}" data-gb="red">
          ${ikon('thumbdown')}Red${gb.red ? ` (${gb.red})` : ''}</button>
        <button class="ds-btn sade kucuk" data-flag>${ikon('flag')}Raporla</button>
        ${duzenleyebilir ? `<button class="ds-btn kucuk ds-kb-guncelle" data-duzenle>
          ${ikon('pencil')}Güncelle</button>` : ''}
      </div>
      ${saltOkur ? `<div class="ds-kb-detay-yetki">${ikon('lock')}
        <span>Bu kaydı salt görüntülüyorsun. Düzenleme yetkisi Bilgi Uzmanı Havuzu ve Admin'dedir.</span>
      </div>` : ''}
    </div>`;

  const m = modal({
    baslik: 'Bilgi Kaydı Detayı', govde, genislik: '860px',
    sinif: 'ds-soru-detay-modal ds-kb-detay-modal'
  });

  // Genel modal yardımcısı ilk aksiyona odaklanırken içeriği aşağı kaydırmasın.
  setTimeout(() => {
    const modalEl = m.el.querySelector('.ds-kb-detay-modal');
    if (modalEl) {
      modalEl.scrollTop = 0;
      modalEl.tabIndex = -1;
      modalEl.focus({ preventScroll: true });
    }
  }, 60);

  m.el.addEventListener('click', async e => {
    const g = e.target.closest('[data-gb]');
    if (g) return butonlaCalis(g, async () => {
      const r = await guvenli(() => postGeribildirim({
        hedef_tip: 'kb_kaydi', hedef_id: id, deger: g.dataset.gb
      }), { mesaj: 'Geribildirim kaydedilemedi.' });
      if (r) { toast('Geribildirim kaydedildi.', 'olumlu'); m.kapat(); detayAc(id); }
    });

    if (e.target.closest('[data-flag]')) {
      const gerekce = await metinSor({
        baslik: 'Bu KB kaydını raporla',
        aciklama: 'Rapor Bilgi Uzmanı havuzuna gider. Kişisel veri/maskeleme gerekçeli raporlar öncelikli işaretlenir ve kayıt otomatik cevaplarda kaynak olarak kullanılmaz (05 §5).',
        yerTutucu: 'Örn: Tutar 2026 için güncellenmiş olabilir, hangi döneme ait belirtilmemiş.'
      });
      if (!gerekce) return;
      const r = await guvenli(() => postFlag({ hedef_tip: 'kb_kaydi', hedef_id: id, gerekce }),
        { mesaj: 'Rapor oluşturulamadı.' });
      if (r) { toast('Rapor iletildi.', 'olumlu'); sayaclariYenile(); m.kapat(); yenile(); }
      return;
    }

    if (e.target.closest('[data-duzenle]')) {
      m.kapat();
      duzenleAc(k);
    }
  });
}

function duzenleAc(k) {
  const m = modal({
    baslik: 'KB kaydını güncelle',
    govde: `${bilgiKutu('Güncelleme sonrası önceki sürüm saklanır; kim ne zaman değiştirdi izlenebilir (05 §6).')}
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="d-baslik">Başlık</label>
        <input class="ds-girdi" id="d-baslik" value="${kacir(k.baslik)}">
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="d-icerik">İçerik</label>
        <textarea class="ds-girdi" id="d-icerik" rows="9">${kacir(k.icerik)}</textarea>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn birincil" data-kaydet>${ikon('check')}Kaydet</button>`,
    genislik: '660px'
  });
  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kaydet]');
    if (!btn) return;
    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => guncelleKBKaydi(k.id, {
        baslik: $('#d-baslik', m.el).value, icerik: $('#d-icerik', m.el).value
      }), { mesaj: 'Güncellenemedi.' });
      if (r) { m.kapat(); toast('Kayıt güncellendi, önceki sürüm saklandı.', 'olumlu'); yenile(); }
    });
  });
}

async function yenile() {
  const kayitlar = await guvenli(() => getKBKayitlari(),
    { hedef: '#liste', mesaj: 'Bilgi Bankası yüklenemedi.' });
  if (kayitlar) { tumKayitlar = kayitlar; uygula(); }
}

(async function baslat() {
  document.body.dataset.sayfa = 'bilgi-bankasi';
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Bilgi Bankası' });
  if (erisimYok) return;
  pwaKur();
  saltOkur = saltOkurMu('bilgi-bankasi.html');

  const topbar = $('.ds-topbar');
  const zil = $('.ds-zil');
  if (topbar && zil) {
    zil.insertAdjacentHTML('beforebegin', `<label class="ds-soru-top-arama">
      ${ikon('search')}
      <input id="f-arama" type="search" placeholder="Bilgi Bankası'nda ara" autocomplete="off"
        aria-label="Bilgi Bankası'nda ara">
      <kbd>⌘ K</kbd>
    </label>`);
  }

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi ds-basliksatir ds-kb-baslik">
      <div>
        <h1>Bilgi Bankası</h1>
        <p>Kaynağa dayanan, uzman onayından geçmiş genel mevzuat bilgisi. Şirkete özel
           soru–cevap burada değil, <a href="sorular.html">Sorular</a> ve şirket sayfalarında
           tutulur. Otomatik cevaplar bu havuzdan üretilir.</p>
      </div>
      ${saltOkur ? `<span class="ds-rozet cizgili">${ikon('lock')}Salt görüntüleme</span>` : ''}
    </div>
    ${filtreHTML()}`);
  koseDasiEkle();

  await guvenli(async () => {
    etiketHavuzu = await getEtiketler();
    const eSel = $('#f-etiket');
    for (const t of etiketHavuzu) eSel.insertAdjacentHTML('beforeend',
      `<option value="${kacir(t.id)}">${kacir(t.ad)}</option>`);
  }, { mesaj: 'Etiketler yüklenemedi.' });

  await yenile();

  const ilkArama = param('arama');
  if (ilkArama) {
    filtre.arama = ilkArama;
    $('#f-arama').value = ilkArama;
    uygula();
  }

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-durum').addEventListener('change', e => { filtre.durum = e.target.value; uygula(); });
  $('#f-etiket').addEventListener('change', e => { filtre.tag_id = e.target.value; uygula(); });

  $('[data-filtre-ac]').addEventListener('click', e => {
    const btn = e.currentTarget;
    const panel = $('#kb-filtreleri');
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
    if (e.target.closest('[data-kaynak]')) return;   // kaynak linki dışa açılır
    const kart = e.target.closest('[data-id]');
    if (kart) detayAc(kart.dataset.id);
  });
  $('#liste').addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-id]')) {
      e.preventDefault();
      detayAc(e.target.dataset.id);
    }
  });

  const hedef = param('kayit');
  if (hedef) detayAc(hedef);
})();
