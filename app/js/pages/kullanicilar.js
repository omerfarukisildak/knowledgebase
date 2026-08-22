// pages/kullanicilar.js — Kullanıcı ve Rol Yönetimi (FR-22, Aşama 6)
// FR-22: "SSO entegrasyonu tamamlanana kadar mock/basit bir yönetim ekranı olarak kalır."
// PRD §3: Rol atama yetkisi yalnızca Admin'de.
// Ç3 (onaylı): FR-22 iki ekrana bölündü — burada kişi listesi + rol ataması,
//              roller.html'de rol→yetki matrisi (salt-okur).
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur, mevcutKullanici } from '../app-shell.js';
import { getKullanicilar, guncelleKullanici } from '../api-client.js';
import { ROL_ETIKETLERI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, rozet, bas, rolAdi, toast, guvenli, butonlaCalis,
  modal, bosDurum, yukleniyor, uyariKutu, onayla
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

const EKIPLER = [
  { id: 'operasyon', ad: 'Operasyon' },
  { id: 'urun', ad: 'Ürün' },
  { id: 'yazilim', ad: 'Yazılım' }
];

let tumKullanicilar = [];
const filtre = { arama: '', rol: '' };

const ROL_RENK = { admin: 'mor', bilgi_uzmani: 'yesil', operasyon: 'mavi' };

function satir(u) {
  const ben = mevcutKullanici();
  const kendisi = u.id === ben?.id;
  return `<tr data-id="${kacir(u.id)}">
    <td>
      <div class="ds-satiraralik" style="gap:10px">
        <span class="ds-avatar-kare" style="width:32px;height:32px;flex:0 0 32px;border-radius:8px;background:#e7ebf5;color:#4b5675;font-size:11px">${kacir(bas(u.ad))}</span>
        <span>
          <strong>${kacir(u.ad)}</strong>${kendisi ? ' <span class="ds-rozet mavi">sen</span>' : ''}
          <span class="ds-kucuk ds-soluk" style="display:block">${kacir(u.email)}</span>
        </span>
      </div>
    </td>
    <td><span class="ds-rozet ${ROL_RENK[u.rol] || 'notr'}">${kacir(rolAdi(u.rol))}</span></td>
    <td>${kacir(EKIPLER.find(e => e.id === u.ekip)?.ad || u.ekip)}</td>
    <td>${u.aktif ? rozet('aktif') : rozet('pasif')}</td>
    <td class="sag">${u.soru_sayisi}</td>
    <td class="sag">${u.cevap_sayisi}</td>
    <td>${(u.mt_oldugu_sirketler || []).length
      ? u.mt_oldugu_sirketler.map(s => `<span class="ds-rozet notr">${kacir(s)}</span>`).join(' ')
      : '<span class="ds-soluk">—</span>'}</td>
    <td class="sag">
      <button class="ds-btn sade kucuk" data-duzenle="${kacir(u.id)}" title="Rol/ekip düzenle">
        ${ikon('pencil')}</button>
    </td>
  </tr>`;
}

function uygula() {
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  const liste = tumKullanicilar.filter(u =>
    (!filtre.rol || u.rol === filtre.rol) &&
    (!q || `${u.ad} ${u.email}`.toLocaleLowerCase('tr-TR').includes(q))
  );
  $('#f-ozet').textContent = `${liste.length} / ${tumKullanicilar.length} kullanıcı`;
  html('#liste', liste.length
    ? `<div class="ds-tablo-sarici"><table class="ds-tablo" style="min-width:940px">
        <thead><tr><th>Kullanıcı</th><th>Rol</th><th>Ekip</th><th>Durum</th>
          <th class="sag">Soru</th><th class="sag">Cevap</th><th>MT olduğu şirketler</th>
          <th class="sag">Aksiyon</th></tr></thead>
        <tbody>${liste.map(satir).join('')}</tbody></table></div>`
    : bosDurum('Bu filtrelerle kullanıcı bulunamadı'));
}

function duzenleAc(u, yenileFn) {
  const ben = mevcutKullanici();
  const kendisi = u.id === ben?.id;
  const m = modal({
    baslik: `${u.ad} — rol ve ekip`,
    govde: `
      ${kendisi ? uyariKutu('Kendi rolünü değiştiriyorsun. Admin yetkisini kaldırırsan bu ekrana erişimini kaybedersin (prototipte rol seçiciden geri dönebilirsin).') : ''}
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="k-rol">Rol</label>
        <select class="ds-girdi" id="k-rol">
          ${Object.entries(ROL_ETIKETLERI).map(([id, ad]) =>
            `<option value="${id}" ${u.rol === id ? 'selected' : ''}>${kacir(ad)}</option>`).join('')}
        </select>
        <div class="ds-ipucu">Gerçek sistemde rol SSO'dan gelen kimlikle eşleştirilir
          (04-KVKK §10); bu ekran SSO tamamlanana kadar geçici yönetim aracıdır (FR-22).</div>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="k-ekip">Ekip</label>
        <select class="ds-girdi" id="k-ekip">
          ${EKIPLER.map(e => `<option value="${e.id}" ${u.ekip === e.id ? 'selected' : ''}>${kacir(e.ad)}</option>`).join('')}
        </select>
      </div>
      <div class="ds-alan">
        <label class="ds-onay-satir">
          <input type="checkbox" id="k-aktif" ${u.aktif ? 'checked' : ''}> Kullanıcı aktif
        </label>
        <div class="ds-ipucu">Pasif kullanıcı sistemde kalır ama oturum açamaz.</div>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn birincil" data-kaydet>${ikon('check')}Kaydet</button>`
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-kaydet]');
    if (!btn) return;
    const rol = $('#k-rol', m.el).value;
    const ekip = $('#k-ekip', m.el).value;
    const aktif = $('#k-aktif', m.el).checked;

    if (rol !== u.rol) {
      const emin = await onayla({
        baslik: 'Rol değişikliğini onayla',
        mesaj: `${u.ad} → ${ROL_ETIKETLERI[rol]}. Bu, kullanıcının görebileceği ekranları ve alabileceği aksiyonları değiştirir.`,
        onayMetni: 'Rolü değiştir'
      });
      if (!emin) return;
    }

    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => guncelleKullanici(u.id, { rol, ekip, aktif }),
        { mesaj: 'Kullanıcı güncellenemedi.' });
      if (!r) return;
      m.kapat();
      toast('Kullanıcı güncellendi.', 'olumlu');
      await yenileFn();
      // Kendi rolünü değiştirdiyse sidebar'ın yenilenmesi gerekir
      if (u.id === ben?.id && rol !== ben.rol) {
        toast('Kendi rolün değişti, sayfa yenileniyor…');
        setTimeout(() => location.reload(), 700);
      }
    });
  });
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Kullanıcılar' });
  if (erisimYok) return;
  pwaKur();

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi">
      <h1>Kullanıcılar</h1>
      <p>Kullanıcı listesi ve rol ataması. Rol→yetki eşlemesini görmek için
         <a href="roller.html">Roller ve Yetkiler</a> ekranına bak.</p>
    </div>
    ${uyariKutu('Bu ekran, SSO entegrasyonu tamamlanana kadar geçici bir yönetim aracıdır (FR-22). Gerçek sistemde kullanıcılar ve roller kurumsal dizinden gelir; burada elle kullanıcı oluşturma bilinçli olarak yoktur.')}
    <div class="ds-filtreler">
      <input class="ds-girdi" id="f-arama" type="search" placeholder="Ad veya e-posta ara…">
      <select class="ds-girdi" id="f-rol">
        <option value="">Tüm roller</option>
        ${Object.entries(ROL_ETIKETLERI).map(([id, ad]) =>
          `<option value="${id}">${kacir(ad)}</option>`).join('')}
      </select>
      <span class="ds-filtre-ozet" id="f-ozet"></span>
    </div>
    <div id="liste">${yukleniyor(2)}</div>`);
  koseDasiEkle();

  const yenile = async () => {
    const kayitlar = await guvenli(() => getKullanicilar(),
      { hedef: '#liste', mesaj: 'Kullanıcılar yüklenemedi.' });
    if (kayitlar) { tumKullanicilar = kayitlar; uygula(); }
  };

  await yenile();

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-rol').addEventListener('change', e => { filtre.rol = e.target.value; uygula(); });

  $('#liste').addEventListener('click', e => {
    const d = e.target.closest('[data-duzenle]');
    if (!d) return;
    const u = tumKullanicilar.find(x => x.id === d.dataset.duzenle);
    if (u) duzenleAc(u, yenile);
  });
})();
