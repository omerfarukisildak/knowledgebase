// pages/metrikler.js — Metrik paneli (FR-14, FR-14b, Aşama 6)
// FR-14:  soru hacmi, çözüm oranı, eskalasyon oranı
// FR-14b: Bilgi Uzmanı bazlı istatistik (ortalama cevaplama süresi, cevap sayısı)
// Vizyon §5: Kuzey Yıldızı — "hiçbir insana ulaşmadan doğru cevaplanma oranı"
// 07 §3: "Admin ekranı fonksiyonel, sade — dekoratif öğe yok."
// 11 §2: Sayılar mock veriden HESAPLANIR; sabit uydurma sayı değil — panelde
//        bunun prototip verisi olduğu açıkça yazar (07 §4 dürüstlük).
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getMetrikler } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, html, kacir, saatSure, guvenli, yukleniyor, uyariKutu, bosDurum
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

function metrik(deger, ad, alt = '', vurgu = false) {
  return `<div class="ds-metrik ${vurgu ? 'vurgu' : ''}">
    <div class="ds-metrik-deger">${kacir(String(deger))}</div>
    <div class="ds-metrik-ad">${kacir(ad)}</div>
    ${alt ? `<div class="ds-metrik-alt">${kacir(alt)}</div>` : ''}
  </div>`;
}

function cubuk(ad, deger, enBuyuk) {
  const yuzde = enBuyuk ? Math.round((deger / enBuyuk) * 100) : 0;
  return `<div class="ds-cubuk-satir">
    <span class="ds-cubuk-ad" title="${kacir(ad)}">${kacir(ad)}</span>
    <span class="ds-cubuk-kanal"><span class="ds-cubuk-dolgu" style="width:${yuzde}%"></span></span>
    <span class="ds-cubuk-deger">${deger}</span>
  </div>`;
}

function ciz(m) {
  const enBuyukEtiket = Math.max(1, ...m.etiket_dagilimi.map(e => e.sayi));

  return `
    <div class="ds-sayfa-basligi">
      <h1>Metrikler</h1>
      <p>Sistemin ne kadar işe yaradığını gösteren temel görünüm.</p>
    </div>

    ${uyariKutu(m._not)}

    <h2 style="margin:0 0 12px">Kuzey Yıldızı</h2>
    <div class="ds-metrikler" style="margin-bottom:8px">
      ${metrik(`%${m.genel.otomatik_cozum_orani}`, 'İnsana ulaşmadan çözülen soru oranı',
        'Vizyon §5 — zaman içinde artması hedeflenen eğri', true)}
      ${metrik(`%${m.genel.cozum_orani}`, 'Genel çözüm oranı',
        `${m.genel.cozuldu} / ${m.genel.soru_hacmi} soru`)}
      ${metrik(`%${m.genel.eskalasyon_orani}`, 'Eskalasyon oranı',
        `${m.genel.eskale} soru havuzda`)}
    </div>

    <h2 style="margin:26px 0 12px">Soru hacmi</h2>
    <div class="ds-metrikler">
      ${metrik(m.genel.soru_hacmi, 'Toplam soru')}
      ${metrik(m.genel.cozuldu, 'Çözüldü')}
      ${metrik(m.genel.eskale, 'Uzman bekliyor')}
      ${metrik(m.genel.acik, 'Açık / cevap bekliyor')}
    </div>

    <h2 style="margin:26px 0 12px">Bilgi Bankası</h2>
    <div class="ds-metrikler">
      ${metrik(m.kb.yayinda, 'Yayında')}
      ${metrik(m.kb.verified, 'Doğrulanmış (verified)')}
      ${metrik(m.kb.onay_bekliyor, 'Onay bekliyor')}
      ${metrik(m.kb.reddedildi, 'Reddedildi')}
    </div>

    <h2 style="margin:26px 0 12px">Bilgi Uzmanı Havuzu</h2>
    <p class="ds-kucuk ds-soluk" style="margin:-6px 0 14px">
      FR-14b — kişi bazlı yük görünürlüğü. 08-Risk Kaydı #4: havuz iki kişiden
      oluştuğu için darboğazın erken tespiti bu tabloya bağlı.</p>
    ${m.uzmanlar.length
      ? `<div class="ds-tablo-sarici"><table class="ds-tablo">
          <thead><tr><th>Uzman</th><th class="sag">Cevapladığı soru</th>
            <th class="sag">Ortalama cevaplama süresi</th>
            <th class="sag">Onayladığı KB kaydı</th>
            <th class="sag">Doğruladığı cevap</th></tr></thead>
          <tbody>${m.uzmanlar.map(u => `<tr>
            <td>${kacir(u.ad)}</td>
            <td class="sag">${u.cevap_sayisi}</td>
            <td class="sag">${u.ortalama_cevaplama_saati === null
              ? '<span class="ds-soluk">veri yok</span>'
              : kacir(saatSure(u.ortalama_cevaplama_saati))}</td>
            <td class="sag">${u.onayladigi_kb}</td>
            <td class="sag">${u.dogruladigi_cevap}</td>
          </tr>`).join('')}</tbody></table></div>`
      : bosDurum('Havuzda kayıtlı Bilgi Uzmanı yok')}

    <h2 style="margin:26px 0 12px">Raporlanan içerik</h2>
    <div class="ds-metrikler">
      ${metrik(m.flag.acik, 'Açık rapor')}
      ${metrik(m.flag.inceleniyor, 'İnceleniyor')}
      ${metrik(m.flag.kapandi, 'Kapandı')}
      ${metrik(m.flag.ortalama_kapanma_saati === null ? '—' : saatSure(m.flag.ortalama_kapanma_saati),
        'Ortalama kapanma süresi', '05 §5 — izlenmesi gereken metrik')}
    </div>

    <h2 style="margin:26px 0 12px">Bülten</h2>
    <div class="ds-metrikler">
      ${metrik(m.bulten.kayit_sayisi, 'Bülten kaydı')}
      ${metrik(m.bulten.gun_sayisi, 'Yayın günü')}
    </div>

    <h2 style="margin:26px 0 12px">En çok kullanılan etiketler</h2>
    ${m.etiket_dagilimi.length
      ? `<div class="ds-kart">${m.etiket_dagilimi.map(e =>
          cubuk(e.ad, e.sayi, enBuyukEtiket)).join('')}</div>`
      : bosDurum('Henüz etiket kullanımı yok')}

    <div class="ds-kart" style="margin-top:24px">
      <div class="ds-kart-baslik">${ikon('info')}<h3>Bu panelde henüz olmayanlar</h3></div>
      <ul class="ds-kucuk ds-soluk" style="padding-left:18px;margin:0;line-height:1.9">
        <li>Eskale edilen soruların çözülme süresi dağılımı (PRD §10) — veri birikimi gerekiyor.</li>
        <li>Bülten aracılığıyla proaktif yakalanan mevzuat değişikliği sayısı (PRD §10) —
            gerçek scraper Faz 2'de devreye girince ölçülebilir.</li>
        <li>Zaman serisi grafikleri — prototipte tek anlık görünüm var, tarihsel seri yok.</li>
      </ul>
    </div>`;
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Metrikler' });
  if (erisimYok) return;
  pwaKur();
  html('#ds-icerik', yukleniyor(3));
  koseDasiEkle();

  const m = await guvenli(() => getMetrikler(),
    { hedef: '#ds-icerik', mesaj: 'Metrikler yüklenemedi.' });
  if (m) html('#ds-icerik', ciz(m));
})();
