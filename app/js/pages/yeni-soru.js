// pages/yeni-soru.js — Yeni Soru Sor (yapılandırılmış form)
// Referans görselde "Yeni Soru Sor" ayrı bir sidebar maddesi; Dasi ekranı sohbet
// merkezliyken bu ekran form merkezlidir (07 §3: "soru sorma tek ekranda, en
// fazla birkaç alanla tamamlanmalı").
// Aşama 1. Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur } from '../app-shell.js';
import {
  getEtiketler, getSirketler, oneriEtiketler, postSoru
} from '../api-client.js';
import { GIZLILIK_SINIFLARI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, toast, guvenli, butonlaCalis, bilgiKutu, param
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumEtiketler = [];
let tumSirketler = [];
let seciliEtiketler = [];
let oneriZamanlayici = null;

function formHTML() {
  return `<div class="ds-sayfa-basligi">
    <h1>Yeni Soru Sor</h1>
    <p>Sorunu yaz, sistem etiket önerir. İstersen bir şirketle ilişkilendir —
       o şirketin sayfasında herkes tarafından görülebilir olur.</p>
  </div>

  <div class="ds-ikili">
    <div>
      <form class="ds-kart" id="form" autocomplete="off">
        <div class="ds-alan">
          <label class="ds-etiket-yazi" for="metin">Sorun *</label>
          <textarea class="ds-girdi" id="metin" rows="5" required
            placeholder="Örn: Doğum izni sonrası dönen çalışanın SGK eksik gün kodu ne olmalı?"></textarea>
          <div class="ds-ipucu">Serbest metin. Yazdıkça sistem etiket önerir (FR-1).</div>
        </div>

        <div class="ds-alan">
          <label class="ds-etiket-yazi">Etiketler</label>
          <div id="oneriler" class="ds-satiraralik"></div>
          <div id="secili" class="ds-satiraralik" style="margin-top:9px"></div>
          <div class="ds-satiraralik" style="margin-top:9px">
            <select class="ds-girdi" id="etiket-sec" style="width:auto;min-width:210px">
              <option value="">Listeden etiket ekle…</option>
            </select>
          </div>
        </div>

        <div class="ds-alan">
          <label class="ds-etiket-yazi" for="sirket">Şirket (opsiyonel)</label>
          <select class="ds-girdi" id="sirket">
            <option value="">Genel mevzuat sorusu — şirketle ilişkilendirme</option>
          </select>
          <div class="ds-ipucu">Şirket seçersen soru, cevabı ve etiketleri o şirketin
            sayfasına otomatik yansır — kim sorduğuna bakılmaksızın herkes görebilir (FR-10).</div>
        </div>

        <div class="ds-alan">
          <label class="ds-etiket-yazi">Gizlilik sınıfı (KVKK)</label>
          <div class="ds-satiraralik" id="gizlilik">
            ${GIZLILIK_SINIFLARI.map((g, i) => `
              <button type="button" class="ds-btn kucuk ${i === 0 ? 'birincil' : ''}"
                data-gizlilik="${g.id}" title="${kacir(g.aciklama)}">${kacir(g.ad)}</button>`).join('')}
          </div>
          <div class="ds-ipucu" id="gizlilik-aciklama">${kacir(GIZLILIK_SINIFLARI[0].aciklama)}</div>
        </div>

        <div class="ds-alan">
          <label class="ds-etiket-yazi" for="kaynak">Kaynak tercihi</label>
          <select class="ds-girdi" id="kaynak">
            <option value="resmi_mevzuat">Resmi mevzuat (önerilen)</option>
            <option value="kurum_duyurusu">Kurum duyurusu</option>
            <option value="ictihat">İçtihat / yargı kararı</option>
            <option value="tum_kaynaklar">Tüm kaynaklar</option>
          </select>
          <div class="ds-ipucu">Derin Araştırma tetiklenirse hangi kaynak grubunun
            önceliklendirileceğini belirler (Mimari §5 kaynak önceliği).</div>
        </div>

        <div class="ds-satiraralik" style="margin-top:20px">
          <button type="submit" class="ds-btn birincil" id="gonder" disabled>
            ${ikon('send')}Soruyu gönder</button>
          <a class="ds-btn" href="dasi.html">${ikon('sparkle')}Dasi ile sohbet ederek sor</a>
        </div>
      </form>
    </div>

    <aside>
      <div class="ds-kart">
        <div class="ds-kart-baslik">${ikon('info')}<h3>Ne olacak?</h3></div>
        <ol class="ds-kucuk ds-soluk" style="padding-left:18px;margin:0;line-height:1.9">
          <li>Soru <strong>ortak Bilgi Uzmanı havuzuna</strong> düşer — kişiye atanmaz.</li>
          <li>Sorular ekranında <strong>"Uzman bekliyor"</strong> olarak görünür.</li>
          <li>Havuzdaki uzmanlardan biri devralıp cevaplar.</li>
          <li>Cevap geldiğinde soru <strong>"Çözüldü"</strong> olur.</li>
          <li>Önce Dasi'nin kayıtlı bilgiden cevaplamasını istiyorsan
              <a href="dasi.html">Dasi ile sohbet</a> yolunu kullan.</li>
        </ol>
      </div>
      <div class="ds-kart">
        <div class="ds-kart-baslik">${ikon('shield')}<h3>Kişisel veri</h3></div>
        <p class="ds-kucuk ds-soluk" style="margin:0">Soruda ad-soyad, TCKN, maaş gibi
        kişisel veri varsa gizlilik sınıfını <strong>"Kişisel Veri İçerir"</strong> seç.
        Bu kayıt listelerde ve referanslarda maskeli gösterilir.</p>
        <p class="ds-kucuk" style="color:var(--ds-amber);margin:9px 0 0">
        Prototipte otomatik PII tespiti yoktur; sınıf elle seçilir (11 §2).</p>
      </div>
    </aside>
  </div>`;
}

function seciliCiz() {
  const el = $('#secili');
  el.innerHTML = seciliEtiketler.length
    ? seciliEtiketler.map(t => `<button type="button" class="ds-btn kucuk birincil" data-kaldir="${t.id}">
        ${kacir(t.ad)} ${ikon('x')}</button>`).join('')
    : '<span class="ds-kucuk ds-soluk">Henüz etiket seçilmedi.</span>';
}

async function onerileriCiz(metin) {
  const el = $('#oneriler');
  if (metin.trim().length < 8) {
    el.innerHTML = '<span class="ds-kucuk ds-soluk">Soruyu yazdıkça etiket önerileri burada görünür.</span>';
    return;
  }
  const oneriler = await oneriEtiketler({ metin });
  if (!oneriler.length) {
    el.innerHTML = '<span class="ds-kucuk ds-soluk">Bu metin için etiket önerisi bulunamadı — listeden elle ekleyebilirsin.</span>';
    return;
  }
  el.innerHTML = `<span class="ds-kucuk ds-soluk">${ikon('sparkles')}Öneri:</span>` +
    oneriler.map(t => {
      const secili = seciliEtiketler.some(x => x.id === t.id);
      return `<button type="button" class="ds-btn kucuk ${secili ? 'birincil' : ''}" data-oneri="${t.id}">
        ${secili ? ikon('check') : ikon('plus')}${kacir(t.ad)}</button>`;
    }).join('');
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Yeni Soru Sor' });
  if (erisimYok) return;
  pwaKur();
  html('#ds-icerik', formHTML());
  koseDasiEkle();

  await guvenli(async () => {
    [tumEtiketler, tumSirketler] = await Promise.all([
      getEtiketler({ durum: 'aktif' }), getSirketler()
    ]);
    // Ç8: yalnızca atandığın şirketler seçilebilir (postSoru da doğrular).
    tumSirketler = tumSirketler.filter(c => c.erisim !== false);
    const sSel = $('#sirket');
    for (const s of tumSirketler) {
      sSel.insertAdjacentHTML('beforeend', `<option value="${kacir(s.id)}">${kacir(s.ad)}</option>`);
    }
    const eSel = $('#etiket-sec');
    for (const t of tumEtiketler) {
      eSel.insertAdjacentHTML('beforeend', `<option value="${kacir(t.id)}">${kacir(t.ad)}</option>`);
    }
    // URL'den ön seçim (şirket sayfasından "bu şirket için soru sor" ile gelinirse)
    const onSirket = param('sirket');
    if (onSirket && tumSirketler.some(s => s.id === onSirket)) sSel.value = onSirket;
  }, { mesaj: 'Form verileri yüklenemedi.' });

  seciliCiz();
  onerileriCiz('');

  const metinEl = $('#metin');
  const gonderBtn = $('#gonder');

  metinEl.addEventListener('input', () => {
    gonderBtn.disabled = !metinEl.value.trim();
    clearTimeout(oneriZamanlayici);
    oneriZamanlayici = setTimeout(() => onerileriCiz(metinEl.value), 420);
  });

  $('#etiket-sec').addEventListener('change', e => {
    const t = tumEtiketler.find(x => x.id === e.target.value);
    if (t && !seciliEtiketler.some(x => x.id === t.id)) seciliEtiketler.push(t);
    e.target.value = '';
    seciliCiz();
    onerileriCiz(metinEl.value);
  });

  $('#ds-icerik').addEventListener('click', e => {
    const oneri = e.target.closest('[data-oneri]');
    if (oneri) {
      const id = oneri.dataset.oneri;
      const i = seciliEtiketler.findIndex(x => x.id === id);
      if (i >= 0) seciliEtiketler.splice(i, 1);
      else {
        const t = tumEtiketler.find(x => x.id === id);
        if (t) seciliEtiketler.push(t);
      }
      seciliCiz(); onerileriCiz(metinEl.value);
      return;
    }
    const kaldir = e.target.closest('[data-kaldir]');
    if (kaldir) {
      seciliEtiketler = seciliEtiketler.filter(x => x.id !== kaldir.dataset.kaldir);
      seciliCiz(); onerileriCiz(metinEl.value);
      return;
    }
    const gz = e.target.closest('[data-gizlilik]');
    if (gz) {
      $$('#gizlilik [data-gizlilik]').forEach(b => b.classList.remove('birincil'));
      gz.classList.add('birincil');
      $('#form').dataset.gizlilik = gz.dataset.gizlilik;
      const g = GIZLILIK_SINIFLARI.find(x => x.id === gz.dataset.gizlilik);
      $('#gizlilik-aciklama').textContent = g.aciklama;
    }
  });

  $('#form').addEventListener('submit', async e => {
    e.preventDefault();
    const metin = metinEl.value.trim();
    if (!metin) return;
    await butonlaCalis(gonderBtn, async () => {
      const sonuc = await guvenli(() => postSoru({
        metin,
        sirket_id: $('#sirket').value || null,
        tag_id: seciliEtiketler.map(t => t.id),
        gizlilik_sinifi: $('#form').dataset.gizlilik || 'genel',
        kaynak_tercihi: $('#kaynak').value,
        // V43: form doğrudan uzmana sorma yoludur — Dasi taraması yapılmaz,
        // kayıt "Uzman bekliyor" olarak havuza düşer.
        otomatik_cevap: false
      }), { mesaj: 'Soru gönderilemedi.' });
      if (!sonuc) return;
      toast('Soru uzman havuzuna iletildi.', 'olumlu');
      sayaclariYenile();
      setTimeout(() => { location.href = `sorular.html?soru=${encodeURIComponent(sonuc.id)}`; }, 400);
    });
  });

  metinEl.focus({ preventScroll: true });
})();
