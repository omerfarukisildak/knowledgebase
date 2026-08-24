// pages/raporlanan.js — Raporlanan İçerikler / Flag inceleme (Aşama 5)
// PRD §4.6: Flag, o içeriği cevaplayan/onaylayan Bilgi Uzmanı HAVUZUNA döner
//           (kişiye özel değil). Uzman inceler, günceller, flag kapanır.
// PRD §4.8 (V40 ile sadeleşti): Açık → İnceleniyor → Kapandı.
//   · Açık aşamada tek aksiyon: "İncelemeye al" (karar aşaması başlar).
//   · İnceleniyor aşamasında karar verilir: "Bilgiyi güncelle" veya
//     "Değişiklik gerekmedi". İkisi de raporu KAPANDI'ya taşır; hangi kararla
//     kapandığı `sonuc` alanında (guncellendi | degisiklik_gerekmedi) durur.
// 05 §5: PII/maskeleme gerekçeli flag'ler ÖNCELİKLİ ve inceleme bitene kadar
//        ilgili içerik otomatik cevaplarda kaynak olarak kullanılmaz.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, saltOkurMu } from '../app-shell.js';
import { getFlagListesi, guncelleFlag, guncelleKBKaydi, getKBKaydi } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, kisalt, tarihSaat, gecenSure, toast, guvenli,
  butonlaCalis, modal, bosDurum, yukleniyor, uyariKutu, bilgiKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let saltOkur = false;
const filtre = { durum: 'acik' };

const HEDEF_ETIKET = {
  kb_kaydi: { ad: 'KB kaydı', ikon: 'book' },
  cevap:    { ad: 'Cevap',    ikon: 'doc' },
  soru:     { ad: 'Soru',     ikon: 'question' }
};

const DURUM_ETIKET = {
  acik:        { ad: 'Açık', sinif: 'acik' },
  inceleniyor: { ad: 'İnceleniyor', sinif: 'inceleniyor' },
  kapandi:     { ad: 'Kapandı', sinif: 'kapandi' }
};

// Kapanış sonucu — durumun yerine geçmez, yanında görünür.
const SONUC_ETIKET = {
  guncellendi:          { ad: 'Güncellendi', sinif: 'guncellendi', ikon: 'verify' },
  degisiklik_gerekmedi: { ad: 'Değişiklik gerekmedi', sinif: 'gerekmedi', ikon: 'check' }
};

function kullaniciUnvani(kullanici) {
  return ({
    operasyon: 'Müşteri Temsilcisi',
    bilgi_uzmani: 'Bilgi Uzmanı',
    admin: 'Yönetici'
  })[kullanici?.rol] || 'Kullanıcı';
}

function kullaniciKimligi(kullanici, altMetin, ekSinif = '') {
  const id = kullanici?.id || 'u1';
  const ad = kullanici?.ad || 'Bilinmeyen kullanıcı';
  return `<div class="ds-rp-kisi ${ekSinif}">
    <span class="ds-kullanici-foto" data-avatar="${kacir(id)}" role="img"
      aria-label="${kacir(ad)} profil fotoğrafı"></span>
    <span><strong>${kacir(ad)}</strong><small>${kacir(altMetin)}</small></span>
  </div>`;
}

function guvenliKaynakURL(url) {
  const deger = String(url || '').trim();
  return /^https?:\/\//i.test(deger) ? kacir(deger) : '';
}

function satir(f) {
  const h = HEDEF_ETIKET[f.hedef_tip] || HEDEF_ETIKET.cevap;
  const d = DURUM_ETIKET[f.durum] || { ad: f.durum, sinif: 'kapandi' };
  const sonuc = f.durum === 'kapandi' ? SONUC_ETIKET[f.sonuc] : null;
  return `<article class="ds-rp-kart${f.oncelikli ? ' oncelikli' : ''}" data-id="${kacir(f.id)}">
    <header class="ds-rp-kart-ust">
      <span class="ds-rp-tur-ikon ${kacir(f.hedef_tip)}">${ikon(h.ikon)}</span>
      <div class="ds-rp-kart-baslik">
        <span>${kacir(h.ad)}</span>
        <h3>${kacir(kisalt(f.hedef_baslik, 150))}</h3>
      </div>
      <div class="ds-rp-rozetler">
        ${f.oncelikli ? `<span class="ds-rp-oncelik">${ikon('shield')}KVKK öncelikli</span>` : ''}
        <span class="ds-rp-durum ${d.sinif}">${kacir(d.ad)}</span>
        ${sonuc ? `<span class="ds-rp-durum ${sonuc.sinif}">${ikon(sonuc.ikon)}${kacir(sonuc.ad)}</span>` : ''}
      </div>
    </header>
    <div class="ds-rp-gerekce">
      <span>${ikon('flag')}</span>
      <div><small>Rapor gerekçesi</small><p>${kacir(f.gerekce)}</p></div>
    </div>
    <div class="ds-rp-meta">
      ${kullaniciKimligi(f.bildiren, `${kullaniciUnvani(f.bildiren)} · Bildiren`)}
      <span class="ds-rp-meta-zaman">${ikon('clock')}${kacir(gecenSure(f.tarih))}</span>
      ${f.durum === 'inceleniyor' && f.guncelleyen
        ? kullaniciKimligi(f.guncelleyen, `${kullaniciUnvani(f.guncelleyen)} · İnceliyor`, 'inceleyen') : ''}
    </div>
    ${f.sonuc === 'guncellendi' && f.hedef_tip === 'kb_kaydi' && f.hedef ? `<section class="ds-rp-guncellenen-bilgi">
      <header>${kullaniciKimligi(f.guncelleyen, `${kullaniciUnvani(f.guncelleyen)} · Güncelledi`)}
        <span>${ikon('verify')}Güncellenmiş bilgi</span></header>
      <div><h4>${kacir(f.hedef.baslik)}</h4><p>${kacir(f.hedef.icerik)}</p></div>
      ${f.aciklama ? `<footer><small>Uzman notu</small><p>${kacir(f.aciklama)}</p></footer>` : ''}
    </section>` : f.uzman_yaniti ? `<section class="ds-rp-uzman-yaniti">
      <header>${kullaniciKimligi(f.yanitlayan || f.guncelleyen, 'Bilgi Uzmanı · Yanıtladı')}
        <span>${ikon('verify')}Uzman yanıtı</span></header>
      <p>${kacir(f.uzman_yaniti)}</p>
      ${guvenliKaynakURL(f.yanit_kaynak?.url) ? `<a href="${guvenliKaynakURL(f.yanit_kaynak.url)}" target="_blank" rel="noopener noreferrer">
        ${ikon('external')}${kacir(f.yanit_kaynak.baslik || 'Dayanak kaynağı')}</a>` : ''}
    </section>` : f.aciklama ? `<div class="ds-rp-uzman-notu"><small>Uzman notu</small><p>${kacir(f.aciklama)}</p></div>` : ''}
    ${f.yeniden_inceleme_aciklama && f.bildiren_onayi === 'yeniden_inceleme' ? `<section class="ds-rp-yeniden">
      <small>${ikon('refresh')}Yeniden inceleme istendi</small><p>${kacir(f.yeniden_inceleme_aciklama)}</p></section>` : ''}
    <footer class="ds-rp-kart-alt">
      <button class="ds-rp-icerik-btn" data-icerik="${kacir(f.id)}">${ikon('eye')}İçeriği görüntüle</button>
      ${saltOkur
        ? `<span class="ds-rp-salt">${ikon('lock')}Salt görüntüleme</span>`
        : `<div class="ds-rp-islemler">
           ${f.durum === 'acik' ? `<button class="ds-rp-btn incele" data-durum="inceleniyor:${kacir(f.id)}">
              ${ikon('search')}İncelemeye al</button>` : ''}
           ${f.durum === 'inceleniyor' ? `
             <button class="ds-rp-btn duzenle" data-guncelle="${kacir(f.id)}">
               ${ikon('pencil')}Bilgiyi güncelle</button>
             <button class="ds-rp-btn gerekmedi" data-gerekmedi="${kacir(f.id)}">
               ${ikon('x')}Değişiklik gerekmedi</button>` : ''}
          </div>`}
    </footer>
  </article>`;
}

async function icerikAc(f) {
  let icerik = '';
  if (f.hedef_tip === 'kb_kaydi' && f.hedef) {
    icerik = `<h4>${kacir(f.hedef.baslik)}</h4>
      <div class="ds-rp-detay-metin">${kacir(f.hedef.icerik)}</div>
      <div class="ds-rp-detay-aksiyon">
        <a class="ds-btn kucuk" href="bilgi-bankasi.html?kayit=${kacir(f.hedef.id)}">
          ${ikon('external')}Bilgi Bankası'nda aç</a></div>`;
  } else if (f.hedef_tip === 'cevap' && f.hedef) {
    icerik = `${f.hedef.soru ? `<h4>${kacir(f.hedef.soru.metin)}</h4>` : ''}
      <div class="ds-rp-detay-metin">${kacir(f.hedef.metin)}</div>
      ${f.hedef.soru ? `<div class="ds-rp-detay-aksiyon">
        <a class="ds-btn kucuk" href="sorular.html?soru=${kacir(f.hedef.soru.id)}">
          ${ikon('external')}Soruyu aç</a></div>` : ''}`;
  } else if (f.hedef_tip === 'soru' && f.hedef) {
    icerik = `<h4>${kacir(f.hedef.metin)}</h4>
      <div class="ds-rp-detay-aksiyon">
        <a class="ds-btn kucuk" href="sorular.html?soru=${kacir(f.hedef.id)}">
          ${ikon('external')}Soruyu aç</a></div>`;
  } else {
    icerik = `<p class="ds-soluk">Raporlanan içerik bulunamadı — silinmiş veya birleştirilmiş olabilir.</p>`;
  }
  modal({
    baslik: 'Raporlanan içerik', sinif: 'ds-rp-detay-modal', genislik: '700px',
    govde: `<div class="ds-rp-detay">
      <section class="ds-rp-detay-gerekce"><span>${ikon('flag')}</span><div><small>İnceleme nedeni</small><p>${kacir(f.gerekce)}</p></div></section>
      <section class="ds-rp-detay-icerik"><small>Raporlanan kayıt</small>${icerik}</section>
    </div>`
  });
}

async function guncelleAc(f, yenileFn) {
  const k = await guvenli(() => getKBKaydi(f.hedef_id), { mesaj: 'Kayıt yüklenemedi.' });
  if (!k) { toast('Bu rapor bir KB kaydına bağlı değil.', 'hata'); return; }

  const m = modal({
    baslik: 'Bilgiyi güncelle ve raporu kapat',
    sinif: 'ds-rp-guncelle-modal',
    govde: `${bilgiKutu('Güncelleme sonrası önceki sürüm saklanır (05 §6) ve rapor "Kapandı · Güncellendi" olarak kapanır. Dasi, değişikliği kullanıcıya "Bu bilgi güncellendi" şeklinde bildirir (07 §2).')}
      <div class="ds-uyari-kutu"><strong>Rapor gerekçesi:</strong> ${kacir(f.gerekce)}</div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="g-baslik">Başlık</label>
        <input class="ds-girdi" id="g-baslik" value="${kacir(k.baslik)}">
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="g-icerik">Güncellenmiş içerik</label>
        <textarea class="ds-girdi" id="g-icerik" rows="9">${kacir(k.icerik)}</textarea>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="g-not">Uzman notu (raporu bildirene görünür)</label>
        <input class="ds-girdi" id="g-not" placeholder="Örn: 2026 tavan tutarı eklendi, dönem bilgisi netleştirildi.">
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn olumlu" data-kaydet>${ikon('check')}Güncelle ve kapat</button>`,
    genislik: '680px'
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kaydet]');
    if (!btn) return;
    await butonlaCalis(btn, async () => {
      const r1 = await guvenli(() => guncelleKBKaydi(k.id, {
        baslik: $('#g-baslik', m.el).value, icerik: $('#g-icerik', m.el).value
      }), { mesaj: 'Kayıt güncellenemedi.' });
      if (!r1) return;
      const r2 = await guvenli(() => guncelleFlag(f.id, {
        durum: 'kapandi', sonuc: 'guncellendi', aciklama: $('#g-not', m.el).value.trim()
      }), { mesaj: 'Rapor kapatılamadı.' });
      if (!r2) return;
      m.kapat();
      toast('Bilgi güncellendi, rapor kapandı.', 'olumlu');
      sayaclariYenile();
      await yenileFn();
    });
  });
}

/**
 * KB kaydı olmayan hedefler (cevap/soru) prototipte bu ekrandan düzenlenemez;
 * uzman neyi düzelttiğini not olarak bırakır, rapor "Güncellendi" ile kapanır.
 */
function guncellemeNotuAc(f, yenileFn) {
  const m = modal({
    baslik: 'Bilgiyi güncelle ve raporu kapat',
    genislik: '640px',
    govde: `${bilgiKutu('Bu rapor bir Bilgi Bankası kaydına bağlı değil; içerik doğrudan buradan düzenlenemez. Yaptığın düzeltmeyi not olarak bırak — rapor "Kapandı · Güncellendi" olarak kayıt altına alınır.')}
      <div class="ds-uyari-kutu"><strong>Rapor gerekçesi:</strong> ${kacir(f.gerekce)}</div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="gn-not">Ne güncellendi? <b>Zorunlu</b></label>
        <textarea class="ds-girdi" id="gn-not" rows="5"
          placeholder="Örn: Cevaba yan hakların dahil edilmediği bilgisi eklendi."></textarea>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn olumlu" data-kaydet>${ikon('check')}Güncelle ve kapat</button>`
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kaydet]');
    if (!btn) return;
    const aciklama = $('#gn-not', m.el).value.trim();
    if (!aciklama) { toast('Ne güncellendiğini yazmalısın.', 'hata'); return; }
    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => guncelleFlag(f.id, {
        durum: 'kapandi', sonuc: 'guncellendi', aciklama
      }), { mesaj: 'Rapor kapatılamadı.' });
      if (!r) return;
      m.kapat();
      toast('Rapor "Güncellendi" olarak kapandı.', 'olumlu');
      sayaclariYenile();
      await yenileFn();
    });
  });
}

function uzmanYanitiAc(f, yenileFn) {
  const m = modal({
    baslik: 'Değişiklik gerekmedi — gerekçeyi bildir',
    sinif: 'ds-rp-yanit-modal',
    genislik: '660px',
    govde: `<div class="ds-rp-yanit-ozet">
        <span>${ikon('flag')}</span><div><small>MT'nin rapor gerekçesi</small><p>${kacir(f.gerekce)}</p></div>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="rp-yanit">Neden değişiklik gerekmedi? <b>Zorunlu</b></label>
        <textarea class="ds-girdi" id="rp-yanit" rows="5"
          placeholder="Bilginin neden güncel ve doğru olduğunu açık, yönlendirici bir dille yaz."></textarea>
        <small class="ds-rp-alan-notu">Bu yanıt raporu oluşturan müşteri temsilcisine bildirim olarak iletilir.</small>
      </div>
      <div class="ds-rp-kaynak-alanlari">
        <div class="ds-alan"><label class="ds-etiket-yazi" for="rp-kaynak-baslik">Kaynak adı</label>
          <input class="ds-girdi" id="rp-kaynak-baslik" placeholder="Örn: SGK — 2026 Prime Esas Kazanç Tutarları"></div>
        <div class="ds-alan"><label class="ds-etiket-yazi" for="rp-kaynak-url">Kaynak bağlantısı</label>
          <input class="ds-girdi" id="rp-kaynak-url" type="url" placeholder="https://..."></div>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn olumlu" data-uzman-yaniti>${ikon('send')}Değişiklik gerekmedi, kapat</button>`
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-uzman-yaniti]');
    if (!btn) return;
    const aciklama = $('#rp-yanit', m.el).value.trim();
    const kaynak_url = $('#rp-kaynak-url', m.el).value.trim();
    const kaynak_baslik = $('#rp-kaynak-baslik', m.el).value.trim();
    if (!aciklama) { toast('MT\'ye iletilecek uzman yanıtını yazmalısın.', 'hata'); return; }
    if (kaynak_url && !/^https?:\/\//i.test(kaynak_url)) { toast('Kaynak bağlantısı http:// veya https:// ile başlamalı.', 'hata'); return; }
    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => guncelleFlag(f.id, {
        durum: 'kapandi', sonuc: 'degisiklik_gerekmedi', aciklama, kaynak_url, kaynak_baslik
      }), { mesaj: 'Uzman yanıtı gönderilemedi.' });
      if (!r) return;
      m.kapat();
      toast('Gerekçe MT\'ye iletildi, rapor "Değişiklik gerekmedi" ile kapandı.', 'olumlu');
      sayaclariYenile();
      await yenileFn();
    });
  });
}

(async function baslat() {
  document.body.dataset.sayfa = 'raporlanan';
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Raporlanan İçerikler' });
  if (erisimYok) return;
  pwaKur();
  saltOkur = saltOkurMu('raporlanan.html');

  html('#ds-icerik', `<div class="ds-rp">
    <section class="ds-rp-hero">
      <span class="ds-rp-hero-ikon">${ikon('flag')}</span>
      <div class="ds-rp-hero-metin">
        <span>İçerik kalite kontrolü</span>
        <h1>Raporlanan İçerikler</h1>
        <p>Güncelliği veya doğruluğu bildirilen kayıtları incele, gerekli düzeltmeyi yap ve sonucu kayıt altına al.</p>
      </div>
      <div class="ds-rp-hero-sayac"><b id="rp-aktif">—</b><span>Aktif rapor</span><small>Açık ve incelenen</small></div>
    </section>
    ${saltOkur ? uyariKutu('Bu ekranı salt görüntülüyorsun. Rapor inceleme ve güncelleme yetkisi Bilgi Uzmanı Havuzu\'ndadır.') : ''}
    <section class="ds-rp-panel" aria-label="Rapor inceleme kuyruğu">
      <header class="ds-rp-panel-ust">
        <div><span>İnceleme kuyruğu</span><small id="f-ozet">Raporlar yükleniyor</small></div>
        <nav class="ds-rp-filtreler" aria-label="Rapor durumu">
          <button class="aktif" data-rp-filtre="acik">Açık <b data-rp-sayi="acik">0</b></button>
          <button data-rp-filtre="inceleniyor">İnceleniyor <b data-rp-sayi="inceleniyor">0</b></button>
          <button data-rp-filtre="kapandi">Kapandı <b data-rp-sayi="kapandi">0</b></button>
          <button data-rp-filtre="">Tümü <b data-rp-sayi="tum">0</b></button>
        </nav>
      </header>
      <div id="liste">${yukleniyor(2)}</div>
    </section>
  </div>`);
  koseDasiEkle();

  let mevcutListe = [];

  const yenile = async () => {
    const tumKayitlar = await guvenli(() => getFlagListesi(),
      { hedef: '#liste', mesaj: 'Rapor listesi yüklenemedi.' });
    if (!tumKayitlar) return;
    const sayilar = ['acik', 'inceleniyor', 'kapandi'].reduce((t, durum) => {
      t[durum] = tumKayitlar.filter(k => k.durum === durum).length; return t;
    }, {});
    $$('[data-rp-sayi]').forEach(el => {
      el.textContent = el.dataset.rpSayi === 'tum' ? tumKayitlar.length : (sayilar[el.dataset.rpSayi] || 0);
    });
    $('#rp-aktif').textContent = sayilar.acik + sayilar.inceleniyor;
    const kayitlar = filtre.durum ? tumKayitlar.filter(k => k.durum === filtre.durum) : tumKayitlar;
    mevcutListe = kayitlar;
    $('#f-ozet').textContent = `${kayitlar.length} kayıt gösteriliyor`;
    html('#liste', kayitlar.length
      ? `<div class="ds-rp-liste">${kayitlar.map(satir).join('')}</div>`
      : bosDurum(
          filtre.durum === 'acik' ? 'Açık rapor yok' : 'Bu durumda rapor yok',
          filtre.durum === 'acik'
            ? 'Güncelliğini yitirdiği bildirilen bir içerik yok. Kuyruk temiz.'
            : 'Filtreyi değiştirerek diğer raporlara bakabilirsin.'));
  };

  await yenile();

  $('.ds-rp-filtreler').addEventListener('click', e => {
    const btn = e.target.closest('[data-rp-filtre]');
    if (!btn) return;
    filtre.durum = btn.dataset.rpFiltre;
    $$('[data-rp-filtre]').forEach(b => b.classList.toggle('aktif', b === btn));
    yenile();
  });

  $('#liste').addEventListener('click', async e => {
    const g = e.target.closest('[data-icerik]');
    if (g) {
      const f = mevcutListe.find(x => x.id === g.dataset.icerik);
      if (f) icerikAc(f);
      return;
    }
    const gm = e.target.closest('[data-gerekmedi]');
    if (gm) {
      const f = mevcutListe.find(x => x.id === gm.dataset.gerekmedi);
      if (f) uzmanYanitiAc(f, yenile);
      return;
    }
    const d = e.target.closest('[data-durum]');
    if (d) {
      const [durum, id] = d.dataset.durum.split(':');
      return butonlaCalis(d, async () => {
        const r = await guvenli(() => guncelleFlag(id, { durum }),
          { mesaj: 'Rapor güncellenemedi.' });
        if (!r) return;
        toast('Rapor incelemeye alındı — kararı bu aşamada ver.', 'olumlu');
        sayaclariYenile();
        await yenile();
      });
    }
    const u = e.target.closest('[data-guncelle]');
    if (u) {
      const f = mevcutListe.find(x => x.id === u.dataset.guncelle);
      // KB kaydı düzenlenebilir; diğer hedeflerde uzman güncelleme notu bırakır.
      if (f) (f.hedef_tip === 'kb_kaydi' ? guncelleAc : guncellemeNotuAc)(f, yenile);
    }
  });
})();
