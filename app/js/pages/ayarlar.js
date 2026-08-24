// pages/ayarlar.js — Ayarlar (FR-23)
// FR-23: "kapsamı henüz netleşmemiş, ilerleyen fazda tanımlanacak."
// V10 kararı: Tanımlanmamış bir gereksinimi sessizce tanımlamamak için bu ekran
// SALT OKUNURDUR — yazma yapan ayar UYDURULMADI. Gösterilenler mevcut
// dokümanlardan/config'ten okunan gerçek değerlerdir. Tek yazma aksiyonu,
// prototipe özgü "veriyi sıfırla" (demo için gerekli, ürün ayarı değil).
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getMevzuatKaynaklar, sifirlaPrototipVerisi } from '../api-client.js';
import { UYGULAMA, GIZLILIK_SINIFLARI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, rozet, toast, guvenli, butonlaCalis, yukleniyor,
  uyariKutu, bilgiKutu, onayla
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

const TUR_ADI = {
  resmi: 'Resmi mevzuat', kurum_duyurusu: 'Kurum duyurusu',
  ictihat: 'İçtihat', ozel_kaynak: 'Özel kaynak'
};

function kaynakTablosu(kaynaklar) {
  return `<div class="ds-tablo-sarici"><table class="ds-tablo" style="min-width:760px">
    <thead><tr><th class="sag">Öncelik</th><th>Kaynak</th><th>Bölüm</th>
      <th>Tür</th><th>Güncelleme</th><th>Durum</th></tr></thead>
    <tbody>${kaynaklar.map(k => `<tr>
      <td class="sag"><span class="ds-kaynak-oncelik p${k.oncelik}">${k.oncelik}</span></td>
      <td><a href="${kacir(k.url)}" target="_blank" rel="noopener noreferrer">${kacir(k.ad)}</a>
        ${ikon('external')}</td>
      <td class="ds-mono">${kacir(k.bolum)}</td>
      <td>${kacir(TUR_ADI[k.tur] || k.tur)}</td>
      <td class="ds-kucuk ds-soluk">${kacir(k.guncelleme_sikligi)}</td>
      <td>${k.aktif ? rozet('aktif') : rozet('pasif')}</td>
    </tr>`).join('')}</tbody></table></div>`;
}

function ciz(kaynaklar) {
  return `
    <div class="ds-sayfa-basligi">
      <h1>Ayarlar</h1>
      <p>Sistem konfigürasyonunun mevcut hâli.</p>
    </div>

    ${uyariKutu('Bu ekranın kapsamı PRD\'de henüz tanımlanmamıştır (FR-23: "kapsamı henüz netleşmemiş, ilerleyen fazda tanımlanacak"). Tanımlanmamış bir gereksinimi doldurmuş gibi görünmemek için ekran bilinçli olarak SALT OKUNUR tutuldu — hangi ayarların yazılabilir olacağı ürün kararıdır.')}

    <div class="ds-kart">
      <div class="ds-kart-baslik">${ikon('info')}<h3>Uygulama</h3></div>
      <div class="ds-tablo-sarici"><table class="ds-tablo">
        <tbody>
          <tr><td>Uygulama</td><td><strong>${kacir(UYGULAMA.ad)} ${kacir(UYGULAMA.altAd)}</strong></td></tr>
          <tr><td>Sürüm</td><td class="ds-mono">${kacir(UYGULAMA.surum)}</td></tr>
          <tr><td>Ortam</td><td>${rozet('taslak')} ${kacir(UYGULAMA.ortam)}</td></tr>
          <tr><td>Asistan adı</td><td>${kacir(UYGULAMA.asistanAdi)}</td></tr>
          <tr><td>Veri katmanı</td><td>Mock (<span class="ds-mono">js/mock-data.js</span>) —
            sekme kapanınca sıfırlanır</td></tr>
          <tr><td>Servis katmanı</td><td class="ds-mono">js/api-client.js</td></tr>
        </tbody></table></div>
      <div class="ds-ipucu">Bu değerler <span class="ds-mono">js/config.js</span>'ten okunur —
        PRD §9 gereği config koddan ayrıktır, hard-code edilmemiştir.</div>
    </div>

    <div class="ds-kart">
      <div class="ds-kart-baslik">${ikon('mail')}<h3>Haftalık Mevzuat Bülteni</h3></div>
      <div class="ds-tablo-sarici"><table class="ds-tablo">
        <tbody>
          <tr><td>Yayım periyodu</td><td class="ds-mono">Haftalık</td></tr>
          <tr><td>Yayım günü</td><td class="ds-mono">${kacir(UYGULAMA.bultenGonderimGunuAdi)}</td></tr>
          <tr><td>Tarama saati</td><td class="ds-mono">${kacir(UYGULAMA.bultenTaramaSaati)}</td></tr>
          <tr><td>Onay kademesi</td><td>${rozet('kapandi')} Gerekmez —
            bülten haber niteliğindedir (PRD §4.7)</td></tr>
          <tr><td>Zamanlanmış görev</td><td>
            <span class="ds-rozet amber">${ikon('info')}Prototipte yok</span>
            <span class="ds-kucuk ds-soluk" style="display:block">Gerçek scraper Faz 2'de
              devreye girer (11 §4); bülten kayıtları şimdilik sabittir.</span></td></tr>
        </tbody></table></div>
    </div>

    <div class="ds-kart">
      <div class="ds-kart-baslik">${ikon('shield')}<h3>KVKK ve gizlilik</h3></div>
      <div class="ds-tablo-sarici"><table class="ds-tablo">
        <tbody>
          <tr><td>Gizlilik sınıfları</td><td>${GIZLILIK_SINIFLARI.map(g =>
            `<span class="ds-rozet notr">${kacir(g.ad)}</span>`).join(' ')}</td></tr>
          <tr><td>Otomatik PII tespiti</td><td>
            <span class="ds-rozet amber">Yok</span>
            <span class="ds-kucuk ds-soluk" style="display:block">Sınıf elle seçilir;
              gerçek tespit Faz 3'te (11 §2, 11 §4).</span></td></tr>
          <tr><td>Referanslamada maskeleme</td><td>
            <span class="ds-rozet yesil">${ikon('check')}Aktif (basitleştirilmiş)</span>
            <span class="ds-kucuk ds-soluk" style="display:block">"Kişisel Veri İçerir"
              işaretli kayıtlarda ad-soyad / TCKN / IBAN kalıpları maskelenir.</span></td></tr>
          <tr><td>Audit log</td><td>
            <span class="ds-rozet amber">Yok</span>
            <span class="ds-kucuk ds-soluk" style="display:block">04-KVKK §6 — üretime
              geçiş ön koşulu; prototipte yalnızca konsol günlüğü var
              (<span class="ds-mono">Ctrl/Cmd + Alt + L</span>).</span></td></tr>
          <tr><td>SSO</td><td>
            <span class="ds-rozet amber">Mock login</span>
            <span class="ds-kucuk ds-soluk" style="display:block">04-KVKK §10 — üretime
              geçiş ön koşulu.</span></td></tr>
          <tr><td>Veri yerleşimi</td><td>
            <span class="ds-kucuk ds-soluk">Prototip tarayıcı belleğinde çalışır;
              sunucuya veri gitmez. Üretimde veriler Türkiye'de barındırılmalıdır
              (04-KVKK §7).</span></td></tr>
        </tbody></table></div>
    </div>

    <div class="ds-kart">
      <div class="ds-kart-baslik">${ikon('search')}<h3>Mevzuat kaynak kataloğu</h3></div>
      <p class="ds-kucuk ds-soluk" style="margin:-6px 0 12px">
        Gerçek katalog A–K bölümlerinde 150+ kaynak içerir (03 §5). Aşağıdaki liste,
        prototipte Derin Araştırma simülasyonunun kullandığı temsili alt kümedir.
        Yeni kaynak ekleme kod değişikliği gerektirmez —
        <span class="ds-mono">config/mevzuat-kaynaklari.json</span> üzerinden yapılır (05 §7).</p>
      ${kaynakTablosu(kaynaklar)}
      <div class="ds-ipucu">Öncelik kuralı (03 §5, K-1):
        <strong>1</strong> resmi mevzuat → <strong>2</strong> kurum duyurusu →
        <strong>3</strong> içtihat → <strong>4</strong> özel kaynak.
        Çelişki hâlinde düşük numaralı kaynak esas alınır.</div>
    </div>

    <div class="ds-kart">
      <div class="ds-kart-baslik">${ikon('refresh')}<h3>Prototip verisi</h3></div>
      ${bilgiKutu('Bu bölüm prototipe özgüdür, bir ürün ayarı değildir. Demo provası sırasında veriyi başlangıç hâline döndürmek için kullanılır.')}
      <div class="ds-satiraralik">
        <button class="ds-btn olumsuz" data-sifirla>${ikon('refresh')}Veriyi seed hâline sıfırla</button>
        <span class="ds-kucuk ds-soluk">Oluşturduğun tüm soru, cevap, KB kaydı ve rapor silinir.</span>
      </div>
    </div>

    <div class="ds-kart">
      <div class="ds-kart-baslik">${ikon('gear')}<h3>Bu ekranda ileride tanımlanabilecekler</h3></div>
      <ul class="ds-kucuk ds-soluk" style="padding-left:18px;margin:0;line-height:1.9">
        <li>Bülten tarama saatinin ve bildirim tercihlerinin yönetimi</li>
        <li>Mevzuat kaynağı ekleme/pasife alma arayüzü (05 §7 süreci)</li>
        <li>Saklama/imha süresi politikası (04-KVKK §8)</li>
        <li>Dört göz ilkesinin açılıp kapatılması (PRD §11 açık sorusu)</li>
        <li>Etiket → Derin Araştırma kaynak haritası düzenleme (RACI'de ayrı aktivite)</li>
      </ul>
      <div class="ds-ipucu">Bunlar öneridir, taahhüt değil — FR-23 kapsamı ürün sahibi tarafından tanımlanacak.</div>
    </div>`;
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Ayarlar' });
  if (erisimYok) return;
  pwaKur();
  html('#ds-icerik', yukleniyor(3));
  koseDasiEkle();

  const kaynaklar = await guvenli(() => getMevzuatKaynaklar(),
    { hedef: '#ds-icerik', mesaj: 'Kaynak kataloğu yüklenemedi.' });
  if (!kaynaklar) return;
  html('#ds-icerik', ciz(kaynaklar));

  $('#ds-icerik').addEventListener('click', async e => {
    const btn = e.target.closest('[data-sifirla]');
    if (!btn) return;
    const emin = await onayla({
      baslik: 'Prototip verisini sıfırla',
      mesaj: 'Bu oturumda oluşturduğun tüm soru, cevap, KB kaydı ve rapor silinir; veri mock-data.js\'teki başlangıç hâline döner. Geri alınamaz.',
      onayMetni: 'Sıfırla', tehlikeli: true
    });
    if (!emin) return;
    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => sifirlaPrototipVerisi(), { mesaj: 'Sıfırlanamadı.' });
      if (r) {
        toast('Veri seed hâline sıfırlandı, sayfa yenileniyor…', 'olumlu');
        setTimeout(() => location.reload(), 700);
      }
    });
  });
})();
