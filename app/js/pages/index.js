// pages/index.js — Rol seçici / giriş noktası (mock login)
// 12-build-plani Aşama 8 + 11-prototip-notu §2 ("Mock login: basit bir kullanıcı/rol seçici")
// 13 §5: Gerçek SSO geldiğinde bu ekran kaldırılır, getMevcutKullanici() token'dan okur.
// Bu sayfa app-shell kullanmaz — sidebar öncesi giriş kapısıdır.

import { getKullanicilar, setMevcutKullanici, getMevcutKullanici } from '../api-client.js';
import { UYGULAMA, ROL_ETIKETLERI } from '../config.js';
import { DASI_ASSETLERI } from '../config.js';
import { ikon } from '../ikonlar.js';
import { $, $$, html, kacir, bas, rolAdi, guvenli, toast } from '../ui.js';
import { pwaKur } from '../app-shell.js';

const ROL_ACIKLAMA = {
  operasyon: 'Soru sorar, cevabı değerlendirir, eskale eder, flag gönderir.',
  bilgi_uzmani: 'Operasyon yetkilerinin tümü + ortak havuzdan cevaplama, Bilgi Bankası kaydı yazma, flag inceleme.',
  admin: 'Tag taksonomisi, kullanıcı/rol yönetimi, metrik paneli, şirket birleştirme.'
};

const ROL_SIRA = ['operasyon', 'bilgi_uzmani', 'admin'];

function girisEkrani(kullanicilar, mevcut) {
  const gruplu = ROL_SIRA.map(rol => ({
    rol,
    kisiler: kullanicilar.filter(u => u.rol === rol)
  })).filter(g => g.kisiler.length);

  return `<div style="min-height:100vh;display:grid;place-items:center;padding:32px 20px">
    <div style="max-width:760px;width:100%">

      <div class="ds-orta" style="margin-bottom:28px">
        <div style="width:104px;height:104px;margin:0 auto 14px">
          <img src="${DASI_ASSETLERI.welcome.gorsel}" alt="Dasi" style="width:100%;height:100%;object-fit:contain">
        </div>
        <div class="ds-satiraralik" style="justify-content:center;gap:9px;margin-bottom:4px">
          <span class="ds-logo-mark"></span>
          <span style="font-size:27px;font-weight:700;color:var(--ds-logo);letter-spacing:-.03em">${kacir(UYGULAMA.ad)}</span>
        </div>
        <h1 style="font-size:23px;margin-bottom:6px">${kacir(UYGULAMA.altAd)}</h1>
        <p class="ds-soluk">Devam etmek için bir kullanıcı seç.</p>
      </div>

      <div class="ds-uyari-kutu">
        ${ikon('info')} <strong>Prototip mock login.</strong> Gerçek sistemde giriş kurumsal
        SSO üzerinden tek noktadan yapılır ve rol kimlik sağlayıcıdan türetilir
        (04-KVKK §10, PRD FR-18). Burada rol seçimi yalnızca ekranları denemek içindir.
      </div>

      ${gruplu.map(g => `
        <div style="margin-bottom:22px">
          <div class="ds-nav-baslik" style="color:var(--ds-text-mute);padding:0 0 10px">
            ${kacir(rolAdi(g.rol).toLocaleUpperCase('tr-TR'))}</div>
          <p class="ds-kucuk ds-soluk" style="margin:-4px 0 12px">${kacir(ROL_ACIKLAMA[g.rol])}</p>
          <div class="ds-oneriler" style="margin:0;grid-template-columns:repeat(auto-fit,minmax(198px,1fr))">
            ${g.kisiler.map(u => `
              <button class="ds-oneri" data-giris="${kacir(u.id)}" style="cursor:pointer;border:1px solid ${u.id === mevcut?.id ? 'var(--ds-primary)' : 'var(--ds-border-soft)'}">
                <span class="ds-avatar-kare" style="margin:0 auto;background:#e7ebf5;color:#4b5675">${kacir(bas(u.ad))}</span>
                <span class="ds-oneri-baslik" style="font-weight:500">${kacir(u.ad)}
                  <span class="ds-kucuk ds-soluk" style="display:block;font-weight:400;margin-top:3px">
                    ${kacir(u.ekip)} ekibi${u.aktif ? '' : ' · pasif'}</span>
                </span>
                <span class="ds-oneri-link">${u.id === mevcut?.id ? 'Oturuma devam et' : 'Bu kullanıcı ile gir'} ${ikon('arrow')}</span>
              </button>`).join('')}
          </div>
        </div>`).join('')}

      <p class="ds-orta ds-kucuk ds-soluk" style="margin-top:24px">
        ${kacir(UYGULAMA.ad)} ${kacir(UYGULAMA.altAd)} · sürüm ${kacir(UYGULAMA.surum)} ·
        veri: prototip mock (sekme kapanınca sıfırlanır)
      </p>
    </div>
  </div>`;
}

(async function baslat() {
  pwaKur();
  document.title = `Giriş · ${UYGULAMA.ad} ${UYGULAMA.altAd}`;

  await guvenli(async () => {
    const [kullanicilar, mevcut] = await Promise.all([getKullanicilar(), getMevcutKullanici()]);
    html('#ds-kok', girisEkrani(kullanicilar, mevcut));

    $$('[data-giris]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await guvenli(async () => {
          const k = await setMevcutKullanici(btn.dataset.giris);
          toast(`${k.ad} olarak giriliyor…`, 'olumlu');
          setTimeout(() => { location.href = 'dasi.html'; }, 260);
        }, { mesaj: 'Giriş yapılamadı.' });
      });
    });
  }, { hedef: '#ds-kok', mesaj: 'Kullanıcı listesi yüklenemedi.' });
})();
