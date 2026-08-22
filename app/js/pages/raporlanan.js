// pages/raporlanan.js — Raporlanan İçerikler / Flag inceleme (Aşama 5)
// PRD §4.6: Flag, o içeriği cevaplayan/onaylayan Bilgi Uzmanı HAVUZUNA döner
//           (kişiye özel değil). Uzman inceler, günceller, flag kapanır.
// PRD §4.8: Flag: Açık → İnceleniyor → Güncellendi / Kapandı
// 05 §5: PII/maskeleme gerekçeli flag'ler ÖNCELİKLİ ve inceleme bitene kadar
//        ilgili içerik otomatik cevaplarda kaynak olarak kullanılmaz.
// Veri erişimi: SADECE api-client.js.

import { iskeletKur, sayaclariYenile, pwaKur, saltOkurMu } from '../app-shell.js';
import { getFlagListesi, guncelleFlag, guncelleKBKaydi, getKBKaydi } from '../api-client.js';
import { ikon } from '../ikonlar.js';
import {
  $, $$, html, kacir, kisalt, rozet, tarihSaat, gecenSure, toast, guvenli,
  butonlaCalis, modal, bosDurum, yukleniyor, uyariKutu, bilgiKutu, metinSor
} from '../ui.js';
import { koseDasiEkle } from '../dasi.js';

let saltOkur = false;
const filtre = { durum: 'acik' };

const HEDEF_ETIKET = {
  kb_kaydi: { ad: 'KB kaydı', ikon: 'book' },
  cevap:    { ad: 'Cevap',    ikon: 'doc' },
  soru:     { ad: 'Soru',     ikon: 'question' }
};

function satir(f) {
  const h = HEDEF_ETIKET[f.hedef_tip] || HEDEF_ETIKET.cevap;
  return `<article class="ds-satir" data-id="${kacir(f.id)}"
      style="${f.oncelikli ? 'border-color:#f0cdc4;background:#fffbfa' : ''}">
    <div class="ds-satir-ust">
      <div class="ds-satir-baslik">${kacir(kisalt(f.hedef_baslik, 130))}</div>
      ${f.oncelikli ? `<span class="ds-rozet kirmizi">${ikon('shield')}Öncelikli (KVKK)</span>` : ''}
      ${rozet(f.durum)}
    </div>
    <div class="ds-uyari-kutu" style="margin:10px 0">
      <strong>Rapor gerekçesi:</strong> ${kacir(f.gerekce)}
    </div>
    <div class="ds-satir-meta">
      <span class="ds-rozet notr">${ikon(h.ikon)}${kacir(h.ad)}</span>
      <span>${ikon('user')} ${kacir(f.bildiren?.ad || '—')} bildirdi</span>
      <span>${ikon('clock')} ${kacir(gecenSure(f.tarih))}</span>
      ${f.guncelleyen ? `<span>${ikon('pencil')} ${kacir(f.guncelleyen.ad)} işliyor</span>` : ''}
    </div>
    ${f.aciklama ? `<div class="ds-satir-govde" style="margin-top:9px">
      <strong>Uzman notu:</strong> ${kacir(f.aciklama)}</div>` : ''}
    <div class="ds-satir-aksiyon">
      <button class="ds-btn kucuk" data-icerik="${kacir(f.id)}">${ikon('eye')}Raporlanan içeriği gör</button>
      ${saltOkur
        ? `<span class="ds-rozet cizgili">${ikon('lock')}Salt görüntüleme</span>`
        : `${f.durum === 'acik' ? `<button class="ds-btn kucuk" data-durum="inceleniyor:${kacir(f.id)}">
              ${ikon('search')}İncelemeye al</button>` : ''}
           ${f.hedef_tip === 'kb_kaydi' && f.durum !== 'kapandi' ? `
             <button class="ds-btn birincil kucuk" data-guncelle="${kacir(f.id)}">
               ${ikon('pencil')}Bilgiyi güncelle</button>` : ''}
           ${['acik', 'inceleniyor'].includes(f.durum) ? `
             <button class="ds-btn olumlu kucuk" data-durum="guncellendi:${kacir(f.id)}">
               ${ikon('check')}Güncellendi olarak kapat</button>
             <button class="ds-btn kucuk" data-durum="kapandi:${kacir(f.id)}">
               ${ikon('x')}Değişiklik gerekmedi</button>` : ''}`}
    </div>
  </article>`;
}

async function icerikAc(f) {
  let govde = `<div class="ds-uyari-kutu"><strong>Rapor gerekçesi:</strong> ${kacir(f.gerekce)}</div>`;
  if (f.hedef_tip === 'kb_kaydi' && f.hedef) {
    govde += `<h4>${kacir(f.hedef.baslik)}</h4>
      <div style="white-space:pre-wrap">${kacir(f.hedef.icerik)}</div>
      <div class="ds-satir-aksiyon">
        <a class="ds-btn kucuk" href="bilgi-bankasi.html?kayit=${kacir(f.hedef.id)}">
          ${ikon('external')}Bilgi Bankası'nda aç</a></div>`;
  } else if (f.hedef_tip === 'cevap' && f.hedef) {
    govde += `${f.hedef.soru ? `<p style="font-weight:500">${kacir(f.hedef.soru.metin)}</p>` : ''}
      <div class="ds-cevap-blok"><div style="white-space:pre-wrap">${kacir(f.hedef.metin)}</div></div>
      ${f.hedef.soru ? `<div class="ds-satir-aksiyon">
        <a class="ds-btn kucuk" href="sorular.html?soru=${kacir(f.hedef.soru.id)}">
          ${ikon('external')}Soruyu aç</a></div>` : ''}`;
  } else if (f.hedef_tip === 'soru' && f.hedef) {
    govde += `<p style="font-weight:500">${kacir(f.hedef.metin)}</p>
      <div class="ds-satir-aksiyon">
        <a class="ds-btn kucuk" href="sorular.html?soru=${kacir(f.hedef.id)}">
          ${ikon('external')}Soruyu aç</a></div>`;
  } else {
    govde += `<p class="ds-soluk">Raporlanan içerik bulunamadı — silinmiş veya birleştirilmiş olabilir.</p>`;
  }
  modal({ baslik: 'Raporlanan içerik', govde, genislik: '640px' });
}

async function guncelleAc(f, yenileFn) {
  const k = await guvenli(() => getKBKaydi(f.hedef_id), { mesaj: 'Kayıt yüklenemedi.' });
  if (!k) { toast('Bu rapor bir KB kaydına bağlı değil.', 'hata'); return; }

  const m = modal({
    baslik: 'Bilgiyi güncelle ve raporu kapat',
    govde: `${bilgiKutu('Güncelleme sonrası önceki sürüm saklanır (05 §6) ve rapor "Güncellendi" olarak kapanır. Dasi, değişikliği kullanıcıya "Bu bilgi güncellendi" şeklinde bildirir (07 §2).')}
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
      <button class="ds-btn birincil" data-kaydet>${ikon('check')}Güncelle ve kapat</button>`,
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
        durum: 'guncellendi', aciklama: $('#g-not', m.el).value.trim()
      }), { mesaj: 'Rapor kapatılamadı.' });
      if (!r2) return;
      m.kapat();
      toast('Bilgi güncellendi, rapor kapandı.', 'olumlu');
      sayaclariYenile();
      await yenileFn();
    });
  });
}

(async function baslat() {
  const { erisimYok } = await iskeletKur({ sayfaAdi: 'Raporlanan İçerikler' });
  if (erisimYok) return;
  pwaKur();
  saltOkur = saltOkurMu('raporlanan.html');

  html('#ds-icerik', `
    <div class="ds-sayfa-basligi">
      <h1>Raporlanan İçerikler</h1>
      <p>Güncelliğini yitirdiği bildirilen içerikler. Raporlar <strong>kişiye değil
         havuza</strong> gelir. KVKK/maskeleme gerekçeli raporlar öncelikli işaretlenir.</p>
    </div>
    ${saltOkur ? uyariKutu('Bu ekranı salt görüntülüyorsun. Flag inceleme/güncelleme yetkisi Bilgi Uzmanı Havuzu\'ndadır (RACI).') : ''}
    <div class="ds-filtreler">
      <select class="ds-girdi" id="f-durum">
        <option value="acik">Açık</option>
        <option value="inceleniyor">İnceleniyor</option>
        <option value="guncellendi">Güncellendi</option>
        <option value="kapandi">Kapandı</option>
        <option value="">Tümü</option>
      </select>
      <span class="ds-filtre-ozet" id="f-ozet"></span>
    </div>
    <div id="liste">${yukleniyor(2)}</div>`);
  koseDasiEkle();

  let mevcutListe = [];

  const yenile = async () => {
    const kayitlar = await guvenli(() => getFlagListesi(
      filtre.durum ? { durum: filtre.durum } : {}),
      { hedef: '#liste', mesaj: 'Rapor listesi yüklenemedi.' });
    if (!kayitlar) return;
    mevcutListe = kayitlar;
    $('#f-ozet').textContent = `${kayitlar.length} rapor`;
    html('#liste', kayitlar.length
      ? `<div class="ds-liste">${kayitlar.map(satir).join('')}</div>`
      : bosDurum(
          filtre.durum === 'acik' ? 'Açık rapor yok' : 'Bu durumda rapor yok',
          filtre.durum === 'acik'
            ? 'Güncelliğini yitirdiği bildirilen bir içerik yok. Kuyruk temiz.'
            : 'Filtreyi değiştirerek diğer raporlara bakabilirsin.'));
  };

  await yenile();

  $('#f-durum').addEventListener('change', e => { filtre.durum = e.target.value; yenile(); });

  $('#liste').addEventListener('click', async e => {
    const g = e.target.closest('[data-icerik]');
    if (g) {
      const f = mevcutListe.find(x => x.id === g.dataset.icerik);
      if (f) icerikAc(f);
      return;
    }
    const d = e.target.closest('[data-durum]');
    if (d) {
      const [durum, id] = d.dataset.durum.split(':');
      let aciklama = '';
      if (durum === 'kapandi') {
        aciklama = await metinSor({
          baslik: 'Değişiklik gerekmedi',
          aciklama: 'Raporu neden değişiklik yapmadan kapattığını yaz — raporu bildirene görünür.',
          yerTutucu: 'Örn: Bilgi hâlâ geçerli; dönem bilgisi zaten kayıtta mevcut.',
          onayMetni: 'Raporu kapat'
        });
        if (!aciklama) return;
      }
      return butonlaCalis(d, async () => {
        const r = await guvenli(() => guncelleFlag(id, { durum, aciklama }),
          { mesaj: 'Rapor güncellenemedi.' });
        if (!r) return;
        toast(durum === 'inceleniyor' ? 'Rapor incelemeye alındı.' : 'Rapor kapatıldı.', 'olumlu');
        sayaclariYenile();
        await yenile();
      });
    }
    const u = e.target.closest('[data-guncelle]');
    if (u) {
      const f = mevcutListe.find(x => x.id === u.dataset.guncelle);
      if (f) guncelleAc(f, yenile);
    }
  });
})();
