// pages/sirket.js — Şirket Sayfası (FR-10, Aşama 4)
// 07 §3: "Kronolojik bir akış (soru/cevap/know-how notu karışık, tarih sıralı) —
//        «bu şirkette neler oldu» sorusuna tek bakışta cevap vermeli."
// FR-10 / 03 §8: Görünüm KİM SORDUĞUNA GÖRE FİLTRELENMEZ — devir teslim senaryosu.
// V4: statik dosyada path parametresi olmadığı için sirket.html?id=... kullanılır.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, pwaKur } from '../app-shell.js';
import { getSirketSayfasi, postKnowHow, postFlag } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, rozet, verifiedRozet, gizlilikRozet, maskeliNot,
  etiketler as etiketlerHTML, tarih, tarihSaat, gecenSure, toast, guvenli,
  butonlaCalis, bosDurum, yukleniyor, param, bilgiKutu, metinSor
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let sirketId = null;

function ozetHTML(d) {
  return `<div class="ds-metrikler" style="margin-bottom:22px">
    <div class="ds-metrik"><div class="ds-metrik-deger">${d.ozet.soru}</div>
      <div class="ds-metrik-ad">Soru</div></div>
    <div class="ds-metrik"><div class="ds-metrik-deger">${d.ozet.cozuldu}</div>
      <div class="ds-metrik-ad">Çözülen soru</div></div>
    <div class="ds-metrik"><div class="ds-metrik-deger">${d.ozet.know_how}</div>
      <div class="ds-metrik-ad">Know-how notu</div></div>
    <div class="ds-metrik"><div class="ds-metrik-deger">${d.ozet.kb}</div>
      <div class="ds-metrik-ad">KB kaydı</div></div>
  </div>`;
}

function soruOgesi(o) {
  return `<div class="ds-akis-oge tip-soru">
    <article class="ds-satir">
      <div class="ds-satir-ust">
        <span class="ds-rozet mavi">${ikon('question')}Soru</span>
        ${rozet(o.soru.durum)}
        <span class="ds-kucuk ds-soluk" style="margin-left:auto">${kacir(tarih(o.tarih))}</span>
      </div>
      <div class="ds-satir-baslik" style="margin:8px 0">${kacir(o.soru.metin)}</div>
      ${maskeliNot(o.soru.maskeli)}
      <div class="ds-satir-meta">
        <span>${ikon('user')} ${kacir(o.soran?.ad || '—')}</span>
        ${gizlilikRozet(o.soru.gizlilik_sinifi)}
      </div>
      ${o.etiketler.length ? `<div style="margin-top:9px">${etiketlerHTML(o.etiketler)}</div>` : ''}
      ${o.cevaplar.map(c => `
        <div class="ds-cevap-blok">
          <div class="ds-satiraralik" style="margin-bottom:6px">
            <span class="ds-rozet ${c.tip === 'uzman' ? 'yesil' : c.tip === 'derin_arastirma' ? 'mor' : 'mavi'}">
              ${kacir(c.tip === 'uzman' ? 'Uzman cevabı' : c.tip === 'derin_arastirma' ? 'Derin Araştırma' : 'Otomatik cevap')}</span>
            ${verifiedRozet(c.verified)}
            ${c.cevaplayan ? `<span class="ds-kucuk ds-soluk">${kacir(c.cevaplayan.ad)}</span>` : ''}
          </div>
          <div style="white-space:pre-wrap">${kacir(c.metin)}</div>
          ${(c.ekler || []).length ? `<div class="ds-satiraralik" style="margin-top:8px">
            ${c.ekler.map(a => `<span class="ds-rozet notr">${ikon('link')}${kacir(a)}</span>`).join('')}</div>` : ''}
        </div>`).join('')}
      <div class="ds-satir-aksiyon">
        <a class="ds-btn sade kucuk" href="sorular.html?soru=${kacir(o.soru.id)}">${ikon('external')}Soruyu aç</a>
      </div>
    </article>
  </div>`;
}

function knowHowOgesi(o) {
  return `<div class="ds-akis-oge tip-know_how">
    <article class="ds-satir">
      <div class="ds-satir-ust">
        <span class="ds-rozet mor">${ikon('note')}Know-how notu</span>
        ${o.not.durum !== 'yayinda' ? rozet(o.not.durum) : ''}
        <span class="ds-kucuk ds-soluk" style="margin-left:auto">${kacir(tarih(o.tarih))}</span>
      </div>
      <div style="margin:8px 0;white-space:pre-wrap">${kacir(o.not.metin)}</div>
      <div class="ds-satir-meta">
        <span>${ikon('user')} ${kacir(o.yazan?.ad || '—')}</span>
      </div>
      <div class="ds-satir-aksiyon">
        <button class="ds-btn sade kucuk" data-flag="kb_kaydi:${kacir(o.not.id)}">${ikon('flag')}Raporla</button>
      </div>
    </article>
  </div>`;
}

function kbOgesi(o) {
  return `<div class="ds-akis-oge tip-kb_kaydi">
    <article class="ds-satir">
      <div class="ds-satir-ust">
        <span class="ds-rozet yesil">${ikon('book')}KB kaydı</span>
        ${verifiedRozet(o.kayit.verified)}
        <span class="ds-kucuk ds-soluk" style="margin-left:auto">${kacir(tarih(o.tarih))}</span>
      </div>
      <div class="ds-satir-baslik" style="margin:8px 0">${kacir(o.kayit.baslik)}</div>
      <div class="ds-satir-govde" style="white-space:pre-wrap">${kacir(o.kayit.icerik)}</div>
      ${maskeliNot(o.kayit.maskeli)}
      ${o.etiketler.length ? `<div style="margin-top:9px">${etiketlerHTML(o.etiketler)}</div>` : ''}
      <div class="ds-satir-aksiyon">
        <a class="ds-btn sade kucuk" href="bilgi-bankasi.html?kayit=${kacir(o.kayit.id)}">${ikon('external')}Kaydı aç</a>
      </div>
    </article>
  </div>`;
}

function ciz(d) {
  const s = d.sirket;
  return `
    <div class="ds-sayfa-basligi ds-basliksatir">
      <div>
        <div class="ds-satiraralik" style="margin-bottom:6px">
          <a class="ds-btn sade kucuk" href="sirketler.html">${ikon('arrow')}Şirketler</a>
          ${rozet(s.durum)}
        </div>
        <h1>${kacir(s.ad)}</h1>
        <p>MT: ${kacir(s.mt?.ad || 'atanmamış')} · OGY: ${kacir(s.ogy?.ad || 'atanmamış')}</p>
      </div>
      <div class="ds-satiraralik">
        <button class="ds-btn" data-not-ekle>${ikon('note')}Know-how notu ekle</button>
        <a class="ds-btn birincil" href="yeni-soru.html?sirket=${kacir(s.id)}">${ikon('question')}Soru sor</a>
      </div>
    </div>

    ${bilgiKutu('Bu sayfadaki her şey, kim sorduğuna bakılmaksızın görünür. Devir teslimde yeni gelen kişi tüm geçmişi buradan okur (Vizyon İlke #5).')}

    ${ozetHTML(d)}

    ${d.etiketler.length ? `<div class="ds-kart" style="margin-bottom:20px">
      <div class="ds-kart-baslik">${ikon('tag')}<h3>Bu şirkette geçen etiketler</h3></div>
      ${etiketlerHTML(d.etiketler)}
    </div>` : ''}

    <h2 style="margin:0 0 16px">Zaman akışı</h2>
    ${d.akis.length
      ? `<div class="ds-akis">${d.akis.map(o =>
          o.tip === 'soru' ? soruOgesi(o) :
          o.tip === 'know_how' ? knowHowOgesi(o) : kbOgesi(o)).join('')}</div>`
      : bosDurum('Bu şirket için henüz kayıt yok',
          'İlk soruyu sorarak veya bir know-how notu ekleyerek başla.')}`;
}

async function notEkleAc(yenileFn) {
  const metin = await metinSor({
    baslik: 'Know-how notu ekle',
    aciklama: 'Bu şirkete özel, hiçbir yerde yazılı olmayan operasyonel bilgi. Devir teslimde en çok işe yarayan şey budur.',
    yerTutucu: 'Örn: Puantajı her ayın 25\'inde gönderir; gecikirse muhasebe sorumlusu aranmalı.',
    onayMetni: 'Notu ekle'
  });
  if (!metin) return;
  const r = await guvenli(() => postKnowHow(sirketId, { metin }),
    { mesaj: 'Not eklenemedi.' });
  if (r) { toast('Know-how notu eklendi.', 'olumlu'); await yenileFn(); }
}

(async function baslat() {
  sirketId = param('id');
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Şirket Sayfası', yol: 'sirketler.html' });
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
    const d = await guvenli(() => getSirketSayfasi(sirketId),
      { hedef: '#ds-icerik', mesaj: 'Şirket sayfası yüklenemedi.' });
    if (d === null) return;
    if (!d) {
      html('#ds-icerik', bosDurum('Şirket bulunamadı',
        `"${sirketId}" kimliğine sahip bir şirket kaydı yok. Kayıt birleştirilmiş olabilir.`,
        `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
          <a class="ds-btn birincil" href="sirketler.html">${ikon('building')}Şirket listesine git</a></div>`));
      return;
    }
    html('#ds-icerik', ciz(d));
    document.title = `${d.sirket.ad} · datassist Bilgi Bankası`;
  };

  await yenile();

  $('#ds-icerik').addEventListener('click', async e => {
    if (e.target.closest('[data-not-ekle]')) return notEkleAc(yenile);

    const flag = e.target.closest('[data-flag]');
    if (flag) {
      const [tip, hid] = flag.dataset.flag.split(':');
      const gerekce = await metinSor({
        baslik: 'İçeriği raporla',
        aciklama: 'Rapor Bilgi Uzmanı havuzuna gider.',
        yerTutucu: 'Örn: Bu bilgi artık geçerli değil, iletişim kişisi değişti.'
      });
      if (!gerekce) return;
      const r = await guvenli(() => postFlag({ hedef_tip: tip, hedef_id: hid, gerekce }),
        { mesaj: 'Rapor oluşturulamadı.' });
      if (r) toast('Rapor Bilgi Uzmanı havuzuna iletildi.', 'olumlu');
    }
  });
})();
