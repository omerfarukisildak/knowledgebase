// pages/sorular.js — Sorular (FR-24)
// Herkesin sorduğu tüm sorular görünür (varsayılan), "Sadece Benimkiler" filtresiyle
// daraltılabilir. KVKK maskeleme kuralı burada da geçerlidir (FR-24 notu).
// Sayfalama: V1 — numaralı sayfalama yok, filtre + artımlı yükleme (NOTLAR.md).
// Aşama 1 eki. Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, mevcutKullanici } from '../app-shell.js';
import {
  getSorular, getSoru, getEtiketler, getSirketler, degerlendirCevap,
  postDerinArastirma, postGeribildirim, postFlag, dogrulaCevap, postKBOnerisi
} from '../api-client.js';
import { DURUM_ETIKETLERI } from '../config.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, kisalt, rozet, verifiedRozet, gizlilikRozet, maskeliNot,
  etiketler as etiketlerHTML, tarihSaat, gecenSure, toast, guvenli, butonlaCalis,
  metinSor, modal, bosDurum, yukleniyor, artimliListe, param, bilgiKutu
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let tumSorular = [];
let etiketHavuzu = [];
let sirketHavuzu = [];
let kullanicilarHaritasi = {};

const filtre = { arama: '', durum: '', sirket_id: '', tag_id: '', sadeceBenim: false };

function filtreHTML() {
  return `<div class="ds-filtreler">
    <input class="ds-girdi" id="f-arama" type="search" placeholder="Soru metninde ara…">
    <select class="ds-girdi" id="f-durum">
      <option value="">Tüm durumlar</option>
      ${['acik', 'otomatik_cevaplandi', 'cozuldu', 'eskale_edildi']
        .map(d => `<option value="${d}">${kacir(DURUM_ETIKETLERI[d].ad)}</option>`).join('')}
    </select>
    <select class="ds-girdi" id="f-sirket"><option value="">Tüm şirketler</option></select>
    <select class="ds-girdi" id="f-etiket"><option value="">Tüm etiketler</option></select>
    <label class="ds-onay-satir">
      <input type="checkbox" id="f-benim"> Sadece Benimkiler
    </label>
    <span class="ds-filtre-ozet" id="f-ozet"></span>
  </div>`;
}

function soruSatiri(q) {
  const sirket = sirketHavuzu.find(s => s.id === q.sirket_id);
  const soran = kullanicilarHaritasi[q.soran_id];
  const etk = (q.tag_id || []).map(t => etiketHavuzu.find(e => e.id === t)).filter(Boolean);

  return `<article class="ds-satir" data-soru="${kacir(q.id)}" style="cursor:pointer">
    <div class="ds-satir-ust">
      <div class="ds-satir-baslik">${kacir(q.metin)}</div>
      ${rozet(q.durum)}
    </div>
    ${q.maskeli ? maskeliNot(true) : ''}
    <div class="ds-satir-meta">
      <span>${ikon('user')} ${kacir(soran?.ad || q.soran_id)}</span>
      ${sirket ? `<span>${ikon('building')} ${kacir(sirket.ad)}</span>` : ''}
      <span>${ikon('clock')} ${kacir(gecenSure(q.created_at))}</span>
      ${q.cevap_sayisi ? `<span>${ikon('doc')} ${q.cevap_sayisi} cevap</span>` : ''}
      ${q.flag_sayisi ? `<span style="color:var(--ds-kirmizi)">${ikon('flag')} ${q.flag_sayisi} rapor</span>` : ''}
      ${gizlilikRozet(q.gizlilik_sinifi)}
    </div>
    ${etk.length ? `<div style="margin-top:9px">${etiketlerHTML(etk)}</div>` : ''}
  </article>`;
}

function uygula() {
  const ben = mevcutKullanici();
  const q = filtre.arama.toLocaleLowerCase('tr-TR');
  const liste = tumSorular.filter(s =>
    (!q || s.metin.toLocaleLowerCase('tr-TR').includes(q)) &&
    (!filtre.durum || s.durum === filtre.durum) &&
    (!filtre.sirket_id || s.sirket_id === filtre.sirket_id) &&
    (!filtre.tag_id || (s.tag_id || []).includes(filtre.tag_id)) &&
    (!filtre.sadeceBenim || s.soran_id === ben.id)
  );

  $('#f-ozet').textContent = `${liste.length} / ${tumSorular.length} soru`;
  artimliListe({
    hedef: '#liste',
    kayitlar: liste,
    adim: 20,
    satirFn: soruSatiri,
    bosFn: () => bosDurum(
      'Bu filtrelerle soru bulunamadı',
      filtre.sadeceBenim
        ? 'Henüz kendi sorduğun bir soru yok. "Sadece Benimkiler" filtresini kaldırarak herkesin sorularını görebilirsin.'
        : 'Filtreleri gevşetmeyi dene.',
      `<div class="ds-satiraralik" style="justify-content:center;margin-top:14px">
        <a class="ds-btn birincil" href="yeni-soru.html">${ikon('plus')}Yeni soru sor</a></div>`)
  });
}

/* ── Soru detay modalı — tam cevap etkileşimi ────────────────────────────── */

function cevapBlogu(c, q) {
  const bulunamadi = c.bulunamadi || /bulunamadı/i.test(c.metin);
  const tip = c.tip === 'uzman'
    ? `<span class="ds-rozet yesil">${ikon('verify')}Uzman cevabı</span>`
    : c.tip === 'derin_arastirma'
      ? `<span class="ds-rozet mor">${ikon('search')}Derin Araştırma</span>`
      : `<span class="ds-rozet mavi">${ikon('sparkles')}Otomatik cevap</span>`;
  const cevaplayan = kullanicilarHaritasi[c.cevaplayan_id];

  const kaynaklar = (c.taranan_kaynaklar || []).length
    ? `<div class="ds-kaynaklar">${c.taranan_kaynaklar.map(k =>
        `<div class="ds-kaynak-satir"><span class="ds-kaynak-oncelik p${k.oncelik}">${k.oncelik}</span>
         <a href="${kacir(k.url)}" target="_blank" rel="noopener noreferrer">${kacir(k.ad)}</a></div>`).join('')}</div>`
    : (c.referanslar || []).length
      ? `<div class="ds-kaynaklar">${c.referanslar.map(r =>
          `<div class="ds-kaynak-satir">${ikon('book')}<a href="bilgi-bankasi.html?kayit=${encodeURIComponent(r)}">${kacir(r)}</a></div>`).join('')}</div>`
      : '';

  const gb = c.geribildirimler || [];
  const onaySayi = gb.filter(g => g.deger === 'onay').length;
  const redSayi = gb.filter(g => g.deger === 'red').length;

  const aksiyonlar = [];
  if (!c.degerlendirme && !bulunamadi) {
    aksiyonlar.push(`<button class="ds-btn olumlu kucuk" data-yeterli="${c.id}">${ikon('check')}Yeterli</button>`);
    aksiyonlar.push(`<button class="ds-btn olumsuz kucuk" data-yetersiz="${c.id}">${ikon('x')}Yetersiz</button>`);
  }
  if (bulunamadi) {
    aksiyonlar.push(`<button class="ds-btn birincil kucuk" data-derin="${q.id}">${ikon('search')}Derin Araştırma</button>`);
    if (q.durum !== 'eskale_edildi') {
      aksiyonlar.push(`<button class="ds-btn kucuk" data-yetersiz="${c.id}">${ikon('inbox')}Uzmana yönlendir</button>`);
    }
  }
  aksiyonlar.push(`<button class="ds-btn sade kucuk" data-gb="onay:${c.id}">${ikon('thumbup')}${onaySayi || ''}</button>`);
  aksiyonlar.push(`<button class="ds-btn sade kucuk" data-gb="red:${c.id}">${ikon('thumbdown')}${redSayi || ''}</button>`);
  if (!c.verified && c.tip !== 'uzman' && mevcutKullanici()?.rol === 'bilgi_uzmani') {
    aksiyonlar.push(`<button class="ds-btn kucuk" data-dogrula="${c.id}">${ikon('verify')}Doğrulanmış yap</button>`);
  }
  aksiyonlar.push(`<button class="ds-btn sade kucuk" data-flag="cevap:${c.id}">${ikon('flag')}Raporla</button>`);

  return `<div class="ds-cevap-blok">
    <div class="ds-satiraralik" style="margin-bottom:7px">
      ${tip}${verifiedRozet(c.verified)}
      ${c.degerlendirme ? rozet(c.degerlendirme === 'yeterli' ? 'cozuldu' : 'eskale_edildi') : ''}
    </div>
    <div style="white-space:pre-wrap">${kacir(c.metin)}</div>
    ${maskeliNot(c.maskeli)}
    ${(c.uyarilar || []).length ? `<div class="ds-uyari-kutu" style="margin:10px 0 0">${c.uyarilar.map(kacir).join('<br>')}</div>` : ''}
    ${(c.ekler || []).length ? `<div class="ds-satiraralik" style="margin-top:9px">
      ${c.ekler.map(a => `<span class="ds-rozet notr">${ikon('link')}${kacir(a)}</span>`).join('')}</div>` : ''}
    ${kaynaklar}
    <div class="ds-satir-meta">
      ${cevaplayan ? `<span>${ikon('user')} ${kacir(cevaplayan.ad)}</span>` : ''}
      <span>${ikon('clock')} ${kacir(tarihSaat(c.created_at))}</span>
    </div>
    <div class="ds-satir-aksiyon">${aksiyonlar.join('')}</div>
  </div>`;
}

async function soruDetayAc(id) {
  const q = await guvenli(() => getSoru(id), { mesaj: 'Soru yüklenemedi.' });
  if (!q) return;
  const sirket = sirketHavuzu.find(s => s.id === q.sirket_id);
  const soran = kullanicilarHaritasi[q.soran_id];
  const etk = (q.tag_id || []).map(t => etiketHavuzu.find(e => e.id === t)).filter(Boolean);

  const govde = `
    <div class="ds-satiraralik" style="margin-bottom:10px">
      ${rozet(q.durum)}${gizlilikRozet(q.gizlilik_sinifi)}
    </div>
    <p style="font-size:16px;font-weight:500;white-space:pre-wrap">${kacir(q.metin)}</p>
    ${maskeliNot(q.maskeli)}
    <div class="ds-satir-meta">
      <span>${ikon('user')} ${kacir(soran?.ad || '—')}</span>
      ${sirket ? `<span>${ikon('building')} <a href="sirket.html?id=${kacir(sirket.id)}">${kacir(sirket.ad)}</a></span>` : ''}
      <span>${ikon('clock')} ${kacir(tarihSaat(q.created_at))}</span>
    </div>
    ${etk.length ? `<div style="margin-top:10px">${etiketlerHTML(etk)}</div>` : ''}
    <h4 style="margin:20px 0 4px">Cevaplar (${q.cevaplar.length})</h4>
    ${q.cevaplar.length ? q.cevaplar.map(c => cevapBlogu(c, q)).join('')
      : '<p class="ds-soluk ds-kucuk">Bu soruya henüz cevap yok.</p>'}
    ${q.durum === 'eskale_edildi' ? bilgiKutu(
      'Bu soru ortak eskalasyon havuzunda bekliyor. Havuzdaki Bilgi Uzmanlarından biri (kişiye atanmadan) devralacak.') : ''}
    ${q.durum === 'cozuldu' && !q.kb_onerisi_id ? `
      <div class="ds-satiraralik" style="margin-top:14px">
        <button class="ds-btn kucuk" data-kb-oner="${q.id}">${ikon('book')}Bilgi Bankası'na öner</button>
      </div>` : ''}
    ${q.kb_onerisi_id ? bilgiKutu('Bu soru için bir KB kaydı önerisi zaten oluşturulmuş.') : ''}
    <div class="ds-satiraralik" style="margin-top:14px">
      <button class="ds-btn sade kucuk" data-flag="soru:${q.id}">${ikon('flag')}Soruyu raporla</button>
    </div>`;

  const m = modal({ baslik: 'Soru detayı', govde, genislik: '680px' });

  const yenile = async () => { m.kapat(); await veriYukle(); soruDetayAc(id); };

  m.el.addEventListener('click', async e => {
    const t = e.target;

    const yeterli = t.closest('[data-yeterli]');
    if (yeterli) return butonlaCalis(yeterli, async () => {
      const r = await guvenli(() => degerlendirCevap(yeterli.dataset.yeterli, { yeterli: true }),
        { mesaj: 'Değerlendirme kaydedilemedi.' });
      if (r) { toast('Soru çözüldü olarak işaretlendi.', 'olumlu'); sayaclariYenile(); yenile(); }
    });

    const yetersiz = t.closest('[data-yetersiz]');
    if (yetersiz) return butonlaCalis(yetersiz, async () => {
      const r = await guvenli(() => degerlendirCevap(yetersiz.dataset.yetersiz, { yeterli: false }),
        { mesaj: 'Eskalasyon yapılamadı.' });
      if (r) { toast('Soru ortak eskalasyon havuzuna gönderildi.', 'olumlu'); sayaclariYenile(); yenile(); }
    });

    const derin = t.closest('[data-derin]');
    if (derin) return butonlaCalis(derin, async () => {
      const r = await guvenli(() => postDerinArastirma(derin.dataset.derin),
        { mesaj: 'Derin Araştırma tamamlanamadı.' });
      if (r) { toast('Derin Araştırma tamamlandı (doğrulanmamış).', 'olumlu'); yenile(); }
    });

    const gb = t.closest('[data-gb]');
    if (gb) {
      const [deger, cid] = gb.dataset.gb.split(':');
      return butonlaCalis(gb, async () => {
        const r = await guvenli(() => postGeribildirim({ hedef_tip: 'cevap', hedef_id: cid, deger }),
          { mesaj: 'Geribildirim kaydedilemedi.' });
        if (r) { toast('Geribildirim kaydedildi.', 'olumlu'); yenile(); }
      });
    }

    const dogrula = t.closest('[data-dogrula]');
    if (dogrula) return butonlaCalis(dogrula, async () => {
      const r = await guvenli(() => dogrulaCevap(dogrula.dataset.dogrula),
        { mesaj: 'Doğrulama yapılamadı.' });
      if (r) { toast('Cevap doğrulanmış statüsüne yükseltildi.', 'olumlu'); yenile(); }
    });

    const flag = t.closest('[data-flag]');
    if (flag) {
      const [tip, hid] = flag.dataset.flag.split(':');
      const gerekce = await metinSor({
        baslik: 'İçeriği raporla',
        aciklama: 'Rapor, Bilgi Uzmanı havuzuna gider (kişiye değil). Gerekçende neyin güncelliğini yitirdiğini belirt.',
        yerTutucu: 'Örn: Bu bilgi 2026 mevzuat değişikliğinden sonra geçerliliğini yitirdi.'
      });
      if (!gerekce) return;
      const r = await guvenli(() => postFlag({ hedef_tip: tip, hedef_id: hid, gerekce }),
        { mesaj: 'Rapor oluşturulamadı.' });
      if (r) { toast('Rapor Bilgi Uzmanı havuzuna iletildi.', 'olumlu'); sayaclariYenile(); yenile(); }
      return;
    }

    const kbOner = t.closest('[data-kb-oner]');
    if (kbOner) {
      const soruId = kbOner.dataset.kbOner;
      const tam = await getSoru(soruId);
      const enIyi = tam.cevaplar.slice().reverse().find(c => !/bulunamadı/i.test(c.metin));
      if (!enIyi) { toast('Önerilecek bir cevap yok.', 'hata'); return; }
      const r = await guvenli(() => postKBOnerisi({
        soru_id: soruId,
        baslik: tam.metin,
        icerik: enIyi.metin,
        tag_id: tam.tag_id || [],
        sirket_id: tam.sirket_id || null,
        gizlilik_sinifi: tam.gizlilik_sinifi || 'genel'
      }), { mesaj: 'KB önerisi gönderilemedi.' });
      if (r) { toast('Öneri onay kuyruğuna gönderildi.', 'olumlu'); sayaclariYenile(); yenile(); }
      return;
    }
  });
}

async function veriYukle() {
  const [sorular, etk, sir] = await Promise.all([
    getSorular(), getEtiketler(), getSirketler()
  ]);
  tumSorular = sorular;
  etiketHavuzu = etk;
  sirketHavuzu = sir;
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Sorular' });
  if (erisimYok) return;
  pwaKur();

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi ds-basliksatir">
      <div>
        <h1>Sorular</h1>
        <p>Herkesin sorduğu tüm sorular. Kişisel veri içeren kayıtlar maskeli gösterilir (KVKK).</p>
      </div>
      <a class="ds-btn birincil" href="yeni-soru.html">${ikon('plus')}Yeni soru</a>
    </div>
    ${filtreHTML()}
    <div id="liste">${yukleniyor(3)}</div>`);
  koseDasiEkle();

  // Kullanıcı haritası — ad göstermek için (getKullanicilar api-client üzerinden)
  const { getKullanicilar } = await import('../api-client.js');
  await guvenli(async () => {
    const [kullanicilar] = await Promise.all([getKullanicilar(), veriYukle()]);
    kullanicilarHaritasi = Object.fromEntries(kullanicilar.map(u => [u.id, u]));

    const sSel = $('#f-sirket');
    for (const s of sirketHavuzu) sSel.insertAdjacentHTML('beforeend',
      `<option value="${kacir(s.id)}">${kacir(s.ad)}</option>`);
    const eSel = $('#f-etiket');
    for (const t of etiketHavuzu) eSel.insertAdjacentHTML('beforeend',
      `<option value="${kacir(t.id)}">${kacir(t.ad)}</option>`);
  }, { hedef: '#liste', mesaj: 'Sorular yüklenemedi.' });

  uygula();

  $('#f-arama').addEventListener('input', e => { filtre.arama = e.target.value; uygula(); });
  $('#f-durum').addEventListener('change', e => { filtre.durum = e.target.value; uygula(); });
  $('#f-sirket').addEventListener('change', e => { filtre.sirket_id = e.target.value; uygula(); });
  $('#f-etiket').addEventListener('change', e => { filtre.tag_id = e.target.value; uygula(); });
  $('#f-benim').addEventListener('change', e => { filtre.sadeceBenim = e.target.checked; uygula(); });

  $('#liste').addEventListener('click', e => {
    const kart = e.target.closest('[data-soru]');
    if (kart) soruDetayAc(kart.dataset.soru);
  });

  // URL'den doğrudan soru aç (yeni-soru.html yönlendirmesi)
  const hedef = param('soru');
  if (hedef) soruDetayAc(hedef);
})();
