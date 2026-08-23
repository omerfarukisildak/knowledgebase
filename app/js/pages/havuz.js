// pages/havuz.js — Eskalasyon Havuzu (Aşama 2)
// PRD §3/§4.3: Havuz KİŞİYE ATANMAZ — Göksel Bey ve Tuğçe Kulaksız aynı kuyruğu
// görür, kim uygunsa alır. 07 §3: "kimin ne zamandır beklediği şeffaf olmalı".
// Admin bu ekranı salt görüntüler (config.js saltOkur).
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, saltOkurMu, mevcutKullanici } from '../app-shell.js';
import { getHavuz, cevaplaSoru, getSoru, postKBOnerisi } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, rozet, gizlilikRozet, maskeliNot, tarihSaat, gecenSure,
  saatSure, toast, guvenli, butonlaCalis, modal, bosDurum, yukleniyor, bilgiKutu,
  uyariKutu, onayla
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let saltOkur = false;

function bekleyenRozet(saat) {
  if (saat === null) return '';
  const renk = saat >= 48 ? 'kirmizi' : saat >= 24 ? 'amber' : 'notr';
  return `<span class="ds-rozet ${renk}">${ikon('clock')}${kacir(saatSure(saat))} bekliyor</span>`;
}

function satir(q) {
  const oncekiBulunamadi = (q.onceki_cevaplar || [])
    .some(c => c.bulunamadi || /bulunamadı/i.test(c.metin));

  return `<article class="ds-satir" data-id="${kacir(q.id)}">
    <div class="ds-satir-ust">
      <div class="ds-satir-baslik">${kacir(q.metin)}</div>
      ${bekleyenRozet(q.bekleme_saati)}
    </div>
    ${q.maskeli ? maskeliNot(true) : ''}
    <div class="ds-satir-meta">
      <span>${ikon('user')} ${kacir(q.soran?.ad || '—')}</span>
      ${q.sirket ? `<span>${ikon('building')} <a href="sirket.html?id=${kacir(q.sirket.id)}">${kacir(q.sirket.ad)}</a></span>` : '<span class="ds-soluk">Genel mevzuat sorusu</span>'}
      <span>${ikon('clock')} ${kacir(gecenSure(q.created_at))} soruldu</span>
      ${gizlilikRozet(q.gizlilik_sinifi)}
      ${oncekiBulunamadi ? `<span class="ds-rozet amber">${ikon('info')}Otomatik cevap bulunamadı</span>` : ''}
    </div>
    <div class="ds-satir-aksiyon">
      ${saltOkur
        ? `<span class="ds-rozet cizgili">${ikon('lock')}Salt görüntüleme — cevaplama yetkisi Bilgi Uzmanı Havuzu'ndadır</span>`
        : `<button class="ds-btn birincil kucuk" data-cevapla="${kacir(q.id)}">${ikon('pencil')}Bu soruyu cevapla</button>`}
      <button class="ds-btn kucuk" data-detay="${kacir(q.id)}">${ikon('eye')}Geçmişi gör</button>
    </div>
  </article>`;
}

async function detayAc(id) {
  const q = await guvenli(() => getSoru(id), { mesaj: 'Soru yüklenemedi.' });
  if (!q) return;
  modal({
    baslik: 'Sorunun önceki cevapları',
    govde: `<p style="font-weight:500">${kacir(q.metin)}</p>
      ${maskeliNot(q.maskeli)}
      <div class="ds-satiraralik" style="margin:10px 0">${rozet(q.durum)}${gizlilikRozet(q.gizlilik_sinifi)}</div>
      ${q.cevaplar.length
        ? q.cevaplar.map(c => `<div class="ds-cevap-blok">
            <div class="ds-satiraralik" style="margin-bottom:6px">
              <span class="ds-rozet ${c.tip === 'uzman' ? 'yesil' : c.tip === 'derin_arastirma' ? 'mor' : 'mavi'}">
                ${kacir(c.tip === 'uzman' ? 'Uzman' : c.tip === 'derin_arastirma' ? 'Derin Araştırma' : 'Otomatik')}</span>
              <span class="ds-kucuk ds-soluk">${kacir(tarihSaat(c.created_at))}</span>
            </div>
            <div style="white-space:pre-wrap">${kacir(c.metin)}</div></div>`).join('')
        : '<p class="ds-soluk">Önceki cevap yok.</p>'}`,
    genislik: '620px'
  });
}

async function cevaplaAc(id, yenileFn) {
  const q = await guvenli(() => getSoru(id), { mesaj: 'Soru yüklenemedi.' });
  if (!q) return;

  const m = modal({
    baslik: 'Eskale edilen soruyu cevapla',
    govde: `
      ${bilgiKutu('Bu havuz kişiye atanmaz. Cevapladığın anda soru senin adına çözülür ve cevap otomatik olarak doğrulanmış (verified) statüsü alır.')}
      <p style="font-weight:500">${kacir(q.metin)}</p>
      ${maskeliNot(q.maskeli)}
      ${q.cevaplar.length ? `<details style="margin:12px 0">
        <summary class="ds-kucuk ds-soluk" style="cursor:pointer">Önceki ${q.cevaplar.length} cevabı göster</summary>
        ${q.cevaplar.map(c => `<div class="ds-cevap-blok"><div style="white-space:pre-wrap">${kacir(c.metin)}</div></div>`).join('')}
      </details>` : ''}
      <div class="ds-alan" style="margin-top:14px">
        <label class="ds-etiket-yazi" for="uzman-cevap">Cevabın *</label>
        <textarea class="ds-girdi" id="uzman-cevap" rows="7"
          placeholder="Mevzuat dayanağını da belirterek net bir cevap yaz…"></textarea>
      </div>
      <div class="ds-alan">
        <label class="ds-etiket-yazi" for="ekler">Ek dosya adları (virgülle)</label>
        <input class="ds-girdi" id="ekler" placeholder="ornek-tablo.xlsx, genelge.pdf">
        <div class="ds-ipucu">Prototipte gerçek dosya yükleme yoktur — yalnızca dosya adı
          kaydedilir (11 §2 mock sınırı).</div>
      </div>`,
    altBtnlar: `<button class="ds-btn" data-kapat>Vazgeç</button>
      <button class="ds-btn birincil" data-gonder>${ikon('check')}Cevapla ve doğrula</button>`,
    genislik: '660px'
  });

  m.el.addEventListener('click', async e => {
    const btn = e.target.closest('[data-gonder]');
    if (!btn) return;
    const metin = $('#uzman-cevap', m.el).value.trim();
    if (!metin) { toast('Cevap metni boş olamaz.', 'hata'); return; }
    const ekler = $('#ekler', m.el).value.split(',').map(s => s.trim()).filter(Boolean);

    await butonlaCalis(btn, async () => {
      const r = await guvenli(() => cevaplaSoru(id, { metin, ekler }),
        { mesaj: 'Cevap kaydedilemedi.' });
      if (!r) return;
      m.kapat();
      toast('Soru cevaplandı ve doğrulanmış olarak işaretlendi.', 'olumlu');
      sayaclariYenile();
      await yenileFn();

      // PRD §4.2 — KB'ye öneri
      const oner = await onayla({
        baslik: 'Bilgi Bankası\'na eklensin mi?',
        mesaj: 'Bu cevabı kalıcı bir KB kaydı olarak önerebilirsin. Öneri, onay kuyruğuna düşer.',
        onayMetni: 'Öneri olarak gönder'
      });
      if (!oner) return;
      const kb = await guvenli(() => postKBOnerisi({
        soru_id: id, baslik: q.metin, icerik: metin,
        tag_id: q.tag_id || [], sirket_id: q.sirket_id || null,
        gizlilik_sinifi: q.gizlilik_sinifi || 'genel'
      }), { mesaj: 'KB önerisi gönderilemedi.' });
      if (kb) { toast('Öneri doğrulama kuyruğuna gönderildi.', 'olumlu'); sayaclariYenile(); }
    });
  });
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Eskalasyon Havuzu' });
  if (erisimYok) return;
  pwaKur();
  saltOkur = saltOkurMu('havuz.html');

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi">
      <h1>Eskalasyon Havuzu</h1>
      <p>Otomatik cevabı yetersiz bulunan sorular. <strong>Havuz kişiye atanmaz</strong> —
         Bilgi Uzmanı Havuzu'ndaki herkes aynı kuyruğu görür, kim uygunsa alır.</p>
    </div>
    ${saltOkur ? uyariKutu('Bu ekranı salt görüntülüyorsun. Eskalasyon cevaplama yetkisi Bilgi Uzmanı Havuzu\'ndadır (PRD §3, RACI).') : ''}
    <div id="liste">${yukleniyor(2)}</div>`);
  koseDasiEkle();

  const yenile = async () => {
    const kayitlar = await guvenli(() => getHavuz(), { hedef: '#liste', mesaj: 'Havuz yüklenemedi.' });
    if (!kayitlar) return;
    html('#liste', kayitlar.length
      ? `<p class="ds-kucuk ds-soluk" style="margin-bottom:12px">
           ${kayitlar.length} soru bekliyor — en uzun bekleyen üstte.</p>
         <div class="ds-liste">${kayitlar.map(satir).join('')}</div>`
      : bosDurum('Havuz boş', 'Şu anda uzman yanıtı bekleyen bir soru yok. Tebrikler — kuyruk temiz.',
          `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
            <a class="ds-btn" href="sorular.html">${ikon('doc')}Tüm sorulara git</a></div>`));
  };

  await yenile();

  $('#liste').addEventListener('click', e => {
    const c = e.target.closest('[data-cevapla]');
    if (c) return cevaplaAc(c.dataset.cevapla, yenile);
    const d = e.target.closest('[data-detay]');
    if (d) return detayAc(d.dataset.detay);
  });
})();
