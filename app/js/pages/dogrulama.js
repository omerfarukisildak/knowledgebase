// pages/dogrulama.js — Doğrulama Kuyruğu / KB onay kademesi (Aşama 3)
// PRD §4.8: KB Kaydı: Öneri → Onay bekliyor → { Yayında (verified) | Reddedildi }
// Kuyruğa düşen içerik: mevzuat taraması (scraper) veya uzman girdisi.
//        AI cevaplarından KB önerisi üretilmez — bkz. api-client.js postKBOnerisi.
// 05 §3: Onay kriterleri kontrol listesi olarak gösterilir.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, saltOkurMu } from '../app-shell.js';
import {
  getOnayKuyrugu, onaylaKBKaydi, reddetKBKaydi, hazirlaKBKaydi, getMevzuatIcerikleri
} from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, kisalt, gizlilikRozet, maskeliNot, tarihSaat,
  toast, guvenli, butonlaCalis, modal, bosDurum,
  yukleniyor, uyariKutu, bilgiKutu, metinSor
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let saltOkur = false;
let mevzuatHavuzu = [];   // kaynak seçimi için mevzuat içerik kataloğu
let kuyruk = [];          // son yüklenen kuyruk — satır aksiyonları kaydı buradan bulur

// Kuyruğa yalnızca mevzuat taraması ve uzman içeriği düşer.
// AI / Derin Araştırma cevapları KB önerisine dönüşmez (api-client.js postKBOnerisi).
const KAYNAK_ETIKET = {
  mevzuat_taramasi: { ad: 'Mevzuat taramasından', renk: 'mor', ikon: 'search' },
  uzman_girdisi:    { ad: 'Uzman girdisi', renk: 'yesil', ikon: 'user' }
};

const ONAY_KRITERLERI = [
  'İçerik doğru ve güncel mi?',
  'Bir mevzuat kaynağına bağlı mı? (zorunlu — kaynağı olmayan kayıt yayına alınmaz)',
  'Şirkete özel bilgi arındırıldı mı? (Bilgi Bankası genel bilgi tutar)',
  'Doğru etiketle ilişkilendirilmiş mi?',
  'Kişisel veri varsa doğru maskelenmiş mi?'
];

// onaylaKBKaydi'nın döndürdüğü eksik kodlarının insan diline çevrimi
const EKSIK_METNI = {
  kaynak: 'Mevzuat kaynağı bağlı değil',
  sirkete_ozel: 'Şirkete özel — genelleştirilmesi gerekiyor'
};

function etiketlerHTML(liste = []) {
  if (!liste.length) return '<span class="ds-dg-yok">Etiket yok</span>';
  return `<div class="ds-dg-etiketler">${liste.slice(0, 3).map(e => {
    const renk = [...String(e.id || e.ad)].reduce((t, h) => t + h.charCodeAt(0), 0) % 8;
    return `<span class="ds-etiket ds-etiket-renk-${renk}">${kacir(e.ad)}</span>`;
  }).join('')}</div>`;
}

function kaynakHTML(k) {
  if (!k.kaynak_mevzuat) return `<span class="ds-dg-kaynak-yok">${ikon('link')}Mevzuat kaynağı eklenmeli</span>`;
  return `<a href="${kacir(k.kaynak_mevzuat.url)}" target="_blank" rel="noopener noreferrer"
    title="${kacir(k.kaynak_mevzuat.baslik)}">${ikon('link')}${kacir(kisalt(k.kaynak_mevzuat.baslik, 48))}</a>`;
}

function satir(k) {
  const kt = KAYNAK_ETIKET[k.kaynak_turu] || KAYNAK_ETIKET.uzman_girdisi;
  const eksik = k.eksikler || [];
  const hazir = !eksik.length;
  return `<article class="ds-dg-satir ${hazir ? 'hazir' : 'hazirlanmali'}" data-id="${kacir(k.id)}"
      role="row" tabindex="0" aria-label="${kacir(k.baslik)} kaydını incele">
    <div class="ds-dg-kayit" data-kolon="Bilgi kaydı">
      <span class="ds-dg-belge-ikon ${k.kaynak_turu === 'mevzuat_taramasi' ? 'tarama' : 'uzman'}">${ikon('doc')}</span>
      <span class="ds-dg-kayit-metin">
        <strong title="${kacir(k.baslik)}">${kacir(k.baslik)}</strong>
        <small>${kacir(kisalt(k.icerik, 145))}</small>
        <span class="ds-dg-kayit-alt">
          ${etiketlerHTML(k.etiketler)}
          ${gizlilikRozet(k.gizlilik_sinifi)}
          ${k.olusturma_tarihi ? `<time>${ikon('clock')}${kacir(tarihSaat(k.olusturma_tarihi))}</time>` : ''}
        </span>
        ${maskeliNot(k.maskeli)}
      </span>
    </div>
    <div class="ds-dg-kaynak" data-kolon="Kaynak">
      <span class="ds-dg-kaynak-turu ${k.kaynak_turu === 'mevzuat_taramasi' ? 'tarama' : 'uzman'}">
        ${ikon(kt.ikon)}${kacir(kt.ad)}</span>
      ${kaynakHTML(k)}
    </div>
    <div class="ds-dg-kontrol" data-kolon="Ön kontrol">
      <span class="ds-dg-hazirlik ${hazir ? 'hazir' : 'eksik'}">${ikon(hazir ? 'verify' : 'clock')}${hazir ? 'Temel kontrol geçti' : 'Hazırlanmalı'}</span>
      <small>${hazir ? 'Kaynak bağlı · genel kapsam' : eksik.map(e => EKSIK_METNI[e] || e).join(' · ')}</small>
    </div>
    <div class="ds-dg-aksiyon" data-kolon="Aksiyon">
      ${saltOkur
        ? `<span class="ds-dg-salt">${ikon('lock')}Salt görüntüleme</span>`
        : `<span class="ds-dg-aksiyon-grup" role="group" aria-label="Kayıt işlemleri">
             <button class="ds-dg-karar-btn onay" data-onayla="${kacir(k.id)}"
               title="Onay şartlarını kontrol et" aria-label="Onay şartlarını kontrol et">${ikon('verify')}</button>
             <button class="ds-dg-karar-btn red" data-reddet="${kacir(k.id)}"
               title="Kaydı reddet" aria-label="Kaydı reddet">${ikon('x')}</button>
           </span>`}
    </div>
  </article>`;
}

function listeHTML(kayitlar) {
  if (!kayitlar.length) return bosDurum('Doğrulama kuyruğu boş', 'Bekleyen bilgi kaydı önerisi yok.',
    `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
      <a class="ds-btn" href="bilgi-bankasi.html">${ikon('book')}Bilgi Bankası'na git</a></div>`);
  return `<div class="ds-dg-tablo" role="table" aria-label="Doğrulama bekleyen kayıtlar">
    <div class="ds-dg-tablo-baslik" role="row">
      <span>Bilgi kaydı</span><span>Kaynak</span><span>Ön kontrol</span><span>Aksiyon</span>
    </div>
    <div class="ds-liste">${kayitlar.map(satir).join('')}</div>
  </div>
  <footer class="ds-dg-altbar"><span><strong>${kayitlar.length}</strong> kayıt onay bekliyor</span>
    <span>Otomatik kontrol yalnızca kaynak bağlantısını ve genel kapsamı denetler.</span></footer>`;
}

function kaynakSecenekleriHTML(seciliId) {
  return mevzuatHavuzu.map(mi => `<option value="${kacir(mi.id)}"${mi.id === seciliId ? ' selected' : ''}>
    ${kacir(mi.kaynak?.ad || 'Kaynak yok')} · ${kacir(mi.baslik)}</option>`).join('');
}

/**
 * Yayına hazırlama adımı — PRD §4.6 adım 3 ("Bilgi Uzmanı bilgiyi inceler, GÜNCELLER").
 * Bilgi Bankası kaynağa dayalı GENEL bilgi tuttuğu için, onaya basmadan önce
 * eksik iki koşul burada kapatılır: kaynağa bağlama + şirket bilgisinden arındırma.
 */
function hazirlaAc(k, sonra) {
  const sirketeOzel = (k.eksikler || []).includes('sirkete_ozel');
  const m = modal({
    baslik: 'Yayına hazırla',
    govde: `${bilgiKutu('Bilgi Bankası kaynağa dayalı genel bilgi tutar: her kayıt bir mevzuat kaynağına bağlıdır ve şirkete özel bilgi içermez (05 §3).')}
      ${sirketeOzel ? uyariKutu(`Bu kayıt ${k.sirket ? kacir(k.sirket.ad) + ' ' : ''}şirketine bağlı.
        Onaylandığında şirket bağı kaldırılır ve kayıt genel bilgiye dönüşür — şirkete özel
        hâli sorunun kendisinde ve şirket sayfasının akışında kalmaya devam eder.`) : ''}
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="h-kaynak">Dayandığı mevzuat kaynağı *</label>
        <select class="ds-girdi" id="h-kaynak">
          <option value="">— kaynak seç —</option>
          ${kaynakSecenekleriHTML(k.kaynak_mevzuat?.id)}
        </select>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="h-baslik">Başlık</label>
        <input class="ds-girdi" id="h-baslik" value="${kacir(k.baslik)}">
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="h-icerik">İçerik — şirket adı veya kişiye özgü bilgi kalmamalı</label>
        <textarea class="ds-girdi" id="h-icerik" rows="8">${kacir(k.icerik)}</textarea>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn olumlu" data-hazirla>${ikon('check')}Kaynağa bağla ve onayla</button>`,
    genislik: '680px'
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-hazirla]');
    if (!btn) return;
    const kaynak_mevzuat_id = $('#h-kaynak', m.el).value;
    if (!kaynak_mevzuat_id) {
      toast('Kaynak seçilmeden kayıt yayına alınamaz.', 'hata');
      return;
    }
    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => hazirlaKBKaydi(k.id, {
        baslik: $('#h-baslik', m.el).value,
        icerik: $('#h-icerik', m.el).value,
        kaynak_mevzuat_id,
        genellestir: sirketeOzel
      }), { mesaj: 'Kayıt hazırlanamadı.' });
      if (!r) return;
      m.kapat();
      await sonra(k.id);
    });
  });
}

function kriterlerAc(id, onaylaFn) {
  const kayit = kuyruk.find(k => k.id === id);
  const m = modal({
    baslik: 'Yayın öncesi kontrol',
    sinif: 'ds-dg-kriter-modal',
    genislik: '640px',
    govde: `<div class="ds-dg-kriter-kayit">
        <span>${ikon('doc')}</span><div><small>Bilgi Bankası adayı</small><strong>${kacir(kayit?.baslik || 'Bilgi kaydı')}</strong></div>
        <b data-kriter-sayac>0/${ONAY_KRITERLERI.length}</b>
      </div>
      <div class="ds-dg-kriter-ilerleme">
        <span><strong>Kontrol listesi</strong><small data-kriter-durum>Henüz başlanmadı</small></span>
        <i><b data-kriter-ilerleme></b></i>
      </div>
      <div class="ds-dg-kriter-listesi">
        ${ONAY_KRITERLERI.map((k, i) => `
          <label class="ds-onay-satir"><input type="checkbox" data-kriter-kutu="${i}">
            <span>${kacir(k)}</span></label>`).join('')}
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn olumlu" data-onayla-modal disabled>${ikon('check')}Bilgi Bankası'na aktar</button>`
  });
  const kutular = [...m.el.querySelectorAll('[data-kriter-kutu]')];
  const onayBtn = m.el.querySelector('[data-onayla-modal]');
  const sayac = m.el.querySelector('[data-kriter-sayac]');
  const durum = m.el.querySelector('[data-kriter-durum]');
  const ilerleme = m.el.querySelector('[data-kriter-ilerleme]');
  const guncelle = () => {
    const tamam = kutular.filter(k => k.checked).length;
    sayac.textContent = `${tamam}/${kutular.length}`;
    durum.textContent = tamam === kutular.length ? 'Tüm kontroller tamam' : tamam ? `${tamam} kontrol tamamlandı` : 'Henüz başlanmadı';
    ilerleme.style.width = `${(tamam / kutular.length) * 100}%`;
    onayBtn.disabled = tamam !== kutular.length;
  };
  m.el.addEventListener('change', e => {
    if (e.target.matches('[data-kriter-kutu]')) guncelle();
  });
  m.el.addEventListener('click', e => {
    const btn = e.target.closest('[data-onayla-modal]');
    if (btn && !btn.disabled) { m.kapat(); onaylaFn(id, kutular.map(k => k.checked)); }
  });
}

(async function baslat() {
  document.body.dataset.sayfa = 'dogrulama';
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Doğrulama Kuyruğu' });
  if (erisimYok) return;
  pwaKur();
  saltOkur = saltOkurMu('dogrulama.html');

  html('#ds-icerik', `<div class="ds-dg">
    <section class="ds-dg-hero">
      <div class="ds-dg-hero-metin">
        <span class="ds-dg-eyebrow">${ikon('verify')}Bilgi yönetişimi</span>
        <h1>Doğrulama Kuyruğu</h1>
        <p>Bilgi Bankası'na alınacak kayıtların kaynağını ve kapsamını kontrol et;
          uygun içerikleri doğrulanmış bilgi olarak yayınla.</p>
      </div>
      <div class="ds-dg-ozet" aria-label="Kuyruk özeti">
        <span class="ds-dg-ozet-bekleyen">
          <i aria-hidden="true">${ikon('inbox')}</i>
          <span><small>Bekleyen kayıt</small><b id="dg-bekleyen">—</b></span>
        </span>
      </div>
    </section>
    ${saltOkur ? uyariKutu('Bu ekranı salt görüntülüyorsun. KB onay/red yetkisi Bilgi Uzmanı Havuzu\'ndadır (RACI).') : ''}
    <section class="ds-dg-panel" aria-label="Doğrulama kayıtları">
      <header class="ds-dg-araclar">
        <div class="ds-gorunum-secici"><span class="aktif">${ikon('verify')} Onay bekleyenler <b id="dg-sayi">0</b></span></div>
        <div class="ds-dg-kaynak-ozet">
          <span>${ikon('search')}<b id="dg-tarama">0</b> mevzuat taraması</span>
          <span>${ikon('user')}<b id="dg-uzman">0</b> uzman girdisi</span>
        </div>
      </header>
      <div id="liste">${yukleniyor(3)}</div>
    </section>
  </div>`);
  koseDasiEkle();

  const yenile = async () => {
    const kayitlar = await guvenli(() => getOnayKuyrugu(),
      { hedef: '#liste', mesaj: 'Onay kuyruğu yüklenemedi.' });
    if (!kayitlar) return;
    kuyruk = kayitlar;
    const tarama = kayitlar.filter(k => k.kaynak_turu === 'mevzuat_taramasi').length;
    $('#dg-bekleyen').textContent = kayitlar.length;
    $('#dg-sayi').textContent = kayitlar.length;
    $('#dg-tarama').textContent = tarama;
    $('#dg-uzman').textContent = kayitlar.length - tarama;
    html('#liste', listeHTML(kayitlar));
  };

  const onayEt = async (id, kriterler = [], btn = null) => {
    const is = async () => {
      const r = await guvenli(() => onaylaKBKaydi(id, { kriterler }), { mesaj: 'Onaylanamadı.' });
      if (!r) return;
      toast('Kayıt yayına alındı ve doğrulanmış olarak işaretlendi.', 'olumlu');
      sayaclariYenile();
      await yenile();
    };
    return btn ? butonlaCalis(btn, is) : is();
  };

  await guvenli(async () => { mevzuatHavuzu = await getMevzuatIcerikleri(); },
    { mesaj: 'Mevzuat kaynak kataloğu yüklenemedi.' });

  await yenile();

  // Eksiği olan kayıt doğrudan onaylanmaz: önce hazırlama adımı açılır.
  const onaylamayaGit = id => {
    const k = kuyruk.find(x => x.id === id);
    if (k && (k.eksikler || []).length) {
      return hazirlaAc(k, async hedef => {
        await yenile();
        kriterlerAc(hedef, onayEt);
      });
    }
    return kriterlerAc(id, onayEt);
  };

  const reddetmeyeGit = async (id, btn = null) => {
    const gerekce = await metinSor({
      baslik: 'Kaydı reddet',
      aciklama: 'Reddedilen içerik Bilgi Bankası\'na girmez. Gerekçe kaydedilir (05 §3).',
      yerTutucu: 'Örn: Kaynak yetersiz, hangi döneme ait olduğu belirsiz.',
      onayMetni: 'Reddet'
    });
    if (!gerekce) return;
    const is = async () => {
      const sonuc = await guvenli(() => reddetKBKaydi(id, { gerekce }), { mesaj: 'Reddedilemedi.' });
      if (!sonuc) return;
      toast('Kayıt reddedildi.', 'olumlu');
      sayaclariYenile();
      await yenile();
    };
    return btn ? butonlaCalis(btn, is) : is();
  };

  const detayAc = id => {
    const k = kuyruk.find(x => x.id === id);
    if (!k) return;
    const kt = KAYNAK_ETIKET[k.kaynak_turu] || KAYNAK_ETIKET.uzman_girdisi;
    const eksik = k.eksikler || [];
    const hazir = !eksik.length;
    const m = modal({
      baslik: 'Bilgi Kaydı İncelemesi',
      sinif: 'ds-dg-detay-modal',
      genislik: '880px',
      govde: `<div class="ds-dg-detay">
        <section class="ds-dg-detay-kart">
          <header class="ds-dg-detay-kart-ust">
            <span class="ds-dg-belge-ikon ${k.kaynak_turu === 'mevzuat_taramasi' ? 'tarama' : 'uzman'}">${ikon('doc')}</span>
            <span><strong>Bilgi Bankası adayı</strong><small>${kacir(kt.ad)}</small></span>
            <span class="ds-dg-hazirlik ${hazir ? 'hazir' : 'eksik'}">${ikon(hazir ? 'verify' : 'clock')}${hazir ? 'Temel kontrol geçti' : 'Hazırlanmalı'}</span>
          </header>
          <div class="ds-dg-detay-kart-govde">
            <h2>${kacir(k.baslik)}</h2>
            <p>${kacir(k.icerik)}</p>
            ${maskeliNot(k.maskeli)}
          </div>
          <footer class="ds-dg-detay-meta">
            ${etiketlerHTML(k.etiketler)}
            ${gizlilikRozet(k.gizlilik_sinifi)}
            ${k.olusturma_tarihi ? `<time>${ikon('clock')}${kacir(tarihSaat(k.olusturma_tarihi))}</time>` : ''}
          </footer>
        </section>
        <div class="ds-dg-detay-alt-grid">
          <section class="ds-dg-detay-bolum">
            <span class="ds-dg-detay-bolum-ikon kaynak">${ikon('link')}</span>
            <div><small>Mevzuat kaynağı</small>${kaynakHTML(k)}</div>
          </section>
          <section class="ds-dg-detay-bolum">
            <span class="ds-dg-detay-bolum-ikon ${hazir ? 'uygun' : 'uyari'}">${ikon(hazir ? 'verify' : 'info')}</span>
            <div><small>Otomatik ön kontrol</small><strong>${hazir ? 'Kaynak ve kapsam kontrolleri geçti' : 'Yayından önce hazırlanmalı'}</strong>
              <p>${hazir
                ? 'Mevzuat kaynağı bağlı ve kayıt şirkete özel olarak işaretlenmemiş. İçerik doğruluğu, güncelliği, etiketleri ve KVKK uygunluğu uzman tarafından değerlendirilmelidir.'
                : eksik.map(e => EKSIK_METNI[e] || e).join(' · ')}</p></div>
          </section>
        </div>
      </div>`,
      altBtnlar: saltOkur
        ? `<button class="ds-btn" data-kapat>Kapat</button>`
        : `<button class="ds-btn olumsuz" data-modal-reddet>${ikon('x')}Reddet</button>
           <button class="ds-btn birincil" data-modal-onay>${ikon(hazir ? 'verify' : 'pencil')}${hazir ? 'Onay kriterleri' : 'Hazırla ve incele'}</button>`
    });
    m.el.addEventListener('click', e => {
      if (e.target.closest('[data-modal-onay]')) { m.kapat(); onaylamayaGit(id); }
      if (e.target.closest('[data-modal-reddet]')) { m.kapat(); reddetmeyeGit(id); }
    });
  };

  $('#liste').addEventListener('click', async e => {
    const o = e.target.closest('[data-onayla]');
    if (o) return onaylamayaGit(o.dataset.onayla);

    const r = e.target.closest('[data-reddet]');
    if (r) return reddetmeyeGit(r.dataset.reddet, r);

    const satir = e.target.closest('[data-id]');
    if (satir && !e.target.closest('a, button')) return detayAc(satir.dataset.id);
  });

  $('#liste').addEventListener('keydown', e => {
    const satir = e.target.closest('[data-id]');
    if (satir && ['Enter', ' '].includes(e.key) && !e.target.closest('a, button')) {
      e.preventDefault();
      detayAc(satir.dataset.id);
    }
  });
})();
