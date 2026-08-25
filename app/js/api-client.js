// api-client.js — Datassist Bilgi Bankası
// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  BURASI DEĞİŞECEK OLAN TEK YER (13-api-sozlesmesi.md §1)                 ║
// ║                                                                          ║
// ║  Backend hazır olduğunda yalnızca bu dosyadaki fonksiyon GÖVDELERİ        ║
// ║  fetch() çağrılarına dönüşür. Fonksiyon adları, parametreleri ve dönen    ║
// ║  veri şekli aynı kalır — hiçbir ekran dosyasında değişiklik gerekmez.     ║
// ║                                                                          ║
// ║  Her fonksiyon async'tir (mock veri dönse bile) — gerçek API çağrılarıyla ║
// ║  imza uyumu için (13 §2).                                                ║
// ╚══════════════════════════════════════════════════════════════════════════╝

import * as seed from './mock-data.js';
import { DOKUMAN_TURLERI, DOKUMAN_YUKLEME } from './config.js';
import { log, hata } from './log.js';

// ═══════════════════════════════════════════════════════════════════════════
// STORE — sayfa geçişlerinde state korunması
//
// 11-prototip-notu.md §3 istisnası: çok sayfalı yapıda (her ekran ayrı .html)
// sayfa geçişlerinde state korunması gerektiğinden sessionStorage YALNIZCA
// burada, tamamen gizli şekilde kullanılır. Hiçbir ekran bunu görmez veya
// çağırmaz. Sekme kapanınca sıfırlanır, mock-data.js seed kaynağı olarak kalır.
// ═══════════════════════════════════════════════════════════════════════════

const STORE_KEY = 'ds-kb-store-v10';  // V44: KB onay kademesi kaldırıldı (durum/onaylayan/onay_tarihi alanları gitti). Seed her değiştiğinde bu sürüm artırılır.
const OTURUM_KEY = 'ds-kb-oturum-v1';

const KOLEKSIYONLAR = [
  'kullanicilar', 'sirketler', 'etiketler', 'mevzuatKaynaklar', 'mevzuatIcerik',
  'kbKayitlari', 'sorular', 'cevaplar', 'geribildirimler', 'flaglar',
  'knowHowNotlari', 'bulten', 'sirketDokumanlari'
];

function tazeSeed() {
  // Derin kopya — seed dizileri asla mutasyona uğramaz.
  return {
    kullanicilar: yapKopya(seed.mockKullanicilar),
    sirketler: yapKopya(seed.mockSirketler),
    etiketler: yapKopya(seed.mockEtiketler),
    mevzuatKaynaklar: yapKopya(seed.mockMevzuatKaynaklar),
    mevzuatIcerik: yapKopya(seed.mockMevzuatIcerik),
    kbKayitlari: yapKopya(seed.mockKBKayitlari),
    sorular: yapKopya(seed.mockSorular),
    cevaplar: yapKopya(seed.mockCevaplar),
    geribildirimler: yapKopya(seed.mockGeribildirimler),
    flaglar: yapKopya(seed.mockFlaglar),
    knowHowNotlari: yapKopya(seed.mockKnowHowNotlari),
    bulten: yapKopya(seed.mockBulten),
    sirketDokumanlari: yapKopya(seed.mockSirketDokumanlari)
  };
}

function yapKopya(x) {
  return typeof structuredClone === 'function'
    ? structuredClone(x)
    : JSON.parse(JSON.stringify(x));
}

// Çoklu müşteri temsilcisi alanı, açık eski prototip oturumlarında mt_id ile
// geriye uyumlu çalışır; seed'deki yeni mt_ids dağılımı kaybolmaz.
function sirketMtIdleri(sirket) {
  const seedSirket = seed.mockSirketler.find(c => c.id === sirket.id);
  return sirket.mt_ids || seedSirket?.mt_ids || (sirket.mt_id ? [sirket.mt_id] : []);
}

let _store = null;

function store() {
  if (_store) return _store;
  try {
    const kayitli = sessionStorage.getItem(STORE_KEY);
    if (kayitli) {
      const parsed = JSON.parse(kayitli);
      // Eksik koleksiyon varsa (şema genişlemesi) seed'den tamamla
      const temel = tazeSeed();
      _store = { ...temel, ...parsed };
      for (const k of KOLEKSIYONLAR) if (!Array.isArray(_store[k])) _store[k] = temel[k];

      // Örnek soru sahipleri güncellendiğinde açık prototip sekmeleri de yeni
      // dağılımı görsün. Yalnızca seed'de bulunan q1… kayıtları eşleştirilir;
      // kullanıcının sonradan oluşturduğu sorulara dokunulmaz.
      const seedSoranlari = new Map(seed.mockSorular.map(q => [q.id, q.soran_id]));
      let soruSahibiGuncellendi = false;
      for (const q of _store.sorular) {
        const yeniSoran = seedSoranlari.get(q.id);
        if (yeniSoran && q.soran_id !== yeniSoran) {
          q.soran_id = yeniSoran;
          soruSahibiGuncellendi = true;
        }
      }
      // Seed'e yeni test raporu eklendiğinde açık oturum verisini sıfırlamadan
      // yalnızca eksik örnek kayıtları tamamla; kullanıcının işlediği raporlar korunur.
      const flagIdleri = new Set(_store.flaglar.map(f => f.id));
      let flagSeedGuncellendi = false;
      for (const f of seed.mockFlaglar) {
        if (!flagIdleri.has(f.id)) {
          _store.flaglar.push(yapKopya(f));
          flagSeedGuncellendi = true;
        }
      }
      if (soruSahibiGuncellendi || flagSeedGuncellendi) yaz();
      return _store;
    }
  } catch (e) {
    hata('Oturum verisi okunamadı, seed veriye dönülüyor.', e);
  }
  _store = tazeSeed();
  yaz();
  return _store;
}

function yaz() {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(_store));
  } catch (e) {
    // Kota dolabilir — prototipte kritik değil, akış bellek üzerinden sürer.
    hata('Oturum verisi yazılamadı; veri yalnızca bu sayfada geçerli olacak.', e);
  }
}

/** Prototip yardımcısı: tüm veriyi seed hâline döndürür (Ayarlar ekranı kullanır). */
export async function sifirlaPrototipVerisi() {
  _store = tazeSeed();
  yaz();
  log('Prototip verisi seed hâline sıfırlandı.');
  return { ok: true };
}

// ═══════════════════════════════════════════════════════════════════════════
// YARDIMCILAR (dışa açılmaz)
// ═══════════════════════════════════════════════════════════════════════════

const gecikme = (ms = 120) => new Promise(r => setTimeout(r, ms));

function yeniId(onek) {
  const rastgele = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${onek}_${rastgele}`;
}

function simdi() {
  return new Date().toISOString().slice(0, 19);
}

/** V8: tarih-only kayıtlarda saat 09:00 varsayılır. */
function zaman(s) {
  if (!s) return null;
  return s.length <= 10 ? new Date(`${s}T09:00:00`) : new Date(s);
}

function trLower(s) {
  return (s || '').toLocaleLowerCase('tr-TR');
}

/**
 * V3 / 04-KVKK §4: Prototipte otomatik PII TESPİTİ YOKTUR (11 §2 "basitleştirilmiş").
 * Maskeleme yalnızca gizlilik_sinifi === 'kisisel_veri' olarak İŞARETLENMİŞ
 * kayıtlarda, basit ad-soyad kalıbı üzerinde uygulanır.
 * Gerçek tespit motoru Faz 3'te devreye girer (11 §4).
 */
function maskeleMetin(metin, gizlilikSinifi) {
  if (gizlilikSinifi !== 'kisisel_veri' || !metin) return metin;
  return metin
    // Ad Soyad kalıbı (iki büyük harfle başlayan ardışık kelime)
    .replace(/\b([A-ZÇĞİÖŞÜ])[a-zçğıöşü]+\s+([A-ZÇĞİÖŞÜ])[a-zçğıöşü]+\b/g, '$1*** $2***')
    // TCKN
    .replace(/\b\d{11}\b/g, '***********')
    // IBAN
    .replace(/\bTR\d{2}[\dA-Z ]{10,}\b/gi, 'TR** **** **** ****');
}

function maskeliSoru(s) {
  if (!s) return s;
  return { ...s, metin: maskeleMetin(s.metin, s.gizlilik_sinifi), maskeli: s.gizlilik_sinifi === 'kisisel_veri' };
}

function maskeliKB(k) {
  if (!k) return k;
  return {
    ...k,
    baslik: maskeleMetin(k.baslik, k.gizlilik_sinifi),
    icerik: maskeleMetin(k.icerik, k.gizlilik_sinifi),
    maskeli: k.gizlilik_sinifi === 'kisisel_veri'
  };
}

function maskeliCevap(c, gizlilikSinifi) {
  if (!c) return c;
  return { ...c, metin: maskeleMetin(c.metin, gizlilikSinifi), maskeli: gizlilikSinifi === 'kisisel_veri' };
}

// ═══════════════════════════════════════════════════════════════════════════
// ŞİRKETE ÖZEL İÇERİK ERİŞİMİ (Ç8 — 04-kvkk-guvenlik.md §5)
//
// Kural: şirket KAYDI ve şirket sayfası herkese açıktır; şirkete ÖZEL içerik
// değildir. Erişim, şirketin atanmış ekibiyle sınırlıdır:
//   · o şirketin mt_ids listesindeki Müşteri Temsilcileri
//   · o şirketin ogy_id'si (Operasyon Genel Yöneticisi)
//   · Bilgi Uzmanı ve Admin (muaf — cevaplayan/onaylayan taraf oldukları için
//     kısıtlanırlarsa eskalasyon havuzu ve doğrulama kuyruğu çalışmaz)
//   · soruyu soran kişi, kendi sorusunu her durumda görür
//
// Kapsam: gizlilik_sinifi 'sirkete_ozel' veya 'kisisel_veri' olan sorular +
// tüm know-how notları (tanımı gereği şirkete özel). 'genel' sınıfındaki
// mevzuat soruları şirketle ilişkili olsa da herkese açık kalır.
//
// Bu kapı SADECE burada, servis katmanında uygulanır — ekran filtresi değildir.
// Dasi ve arama da bu fonksiyonlardan geçtiği için aynı kuralı miras alır.
// ═══════════════════════════════════════════════════════════════════════════

/** Bu kullanıcı, bu şirketin şirkete özel içeriğini görebilir mi? */
function sirketErisimVar(s, kullanici, sirket_id) {
  if (!sirket_id) return true;                     // şirketsiz genel içerik
  if (!kullanici) return false;
  if (kullanici.rol === 'bilgi_uzmani' || kullanici.rol === 'admin') return true;
  const c = s.sirketler.find(x => x.id === sirket_id);
  if (!c) return false;
  return sirketMtIdleri(c).includes(kullanici.id) || c.ogy_id === kullanici.id;
}

/** Bir sorunun bu kullanıcıya görünürlüğü — gizlilik sınıfı + atama birlikte. */
function soruGorunur(s, kullanici, q) {
  if (!q) return false;
  if (kullanici && q.soran_id === kullanici.id) return true;
  if (!q.sirket_id || q.gizlilik_sinifi === 'genel') return true;
  return sirketErisimVar(s, kullanici, q.sirket_id);
}

// ═══════════════════════════════════════════════════════════════════════════
// 13 §5 — KİMLİK (mock login)
// ═══════════════════════════════════════════════════════════════════════════

/** GET /api/me — Oturum açan kullanıcı + rolü (SSO/mock login) */
export async function getMevcutKullanici() {
  await gecikme(40);
  const s = store();
  let id = null;
  try { id = sessionStorage.getItem(OTURUM_KEY); } catch (e) { /* yoksay */ }
  const k = s.kullanicilar.find(u => u.id === id);
  // Varsayılan: mock veride Admin olan Ömer (13 §5 "sabit bir mock kullanıcı")
  return k || s.kullanicilar.find(u => u.id === 'u5') || s.kullanicilar[0];
}

/**
 * Prototip yardımcısı — mock login rol seçicisi (11 §2 "Mock login").
 * Gerçek SSO geldiğinde bu fonksiyon kaldırılır; getMevcutKullanici() token'dan okur.
 */
export async function setMevcutKullanici(kullanici_id) {
  const s = store();
  const k = s.kullanicilar.find(u => u.id === kullanici_id);
  if (!k) throw new Error(`Kullanıcı bulunamadı: ${kullanici_id}`);
  try { sessionStorage.setItem(OTURUM_KEY, kullanici_id); } catch (e) { hata('Oturum yazılamadı', e); }
  log(`Oturum değişti: ${k.ad} (${k.rol})`);
  return k;
}

// ═══════════════════════════════════════════════════════════════════════════
// SORULAR
// ═══════════════════════════════════════════════════════════════════════════

/** GET /api/sorular — Soruları filtreli listele */
export async function getSorular({ sirket_id, durum, soran_id } = {}) {
  await gecikme();
  const s = store();
  const kullanici = await getMevcutKullanici();
  return s.sorular
    .filter(q =>
      (!sirket_id || q.sirket_id === sirket_id) &&
      (!durum || q.durum === durum) &&
      (!soran_id || q.soran_id === soran_id) &&
      soruGorunur(s, kullanici, q)          // Ç8 — şirkete özel içerik kapısı
    )
    .map(q => {
      const cevaplar = s.cevaplar.filter(c => c.soru_id === q.id);
      return {
        ...maskeliSoru(q),
        cevap_sayisi: cevaplar.length,
        uzman_cevap_sayisi: cevaplar.filter(c => c.tip === 'uzman').length,
        // V41: "kayıt bulunamadı" otomatik denemesi bir CEVAP değildir — sorunun
        // havuza neden düştüğünün kaydıdır. Listeler bu ikisini ayırt edebilsin
        // diye ayrı sayılıyor (aksi hâlde "Uzman bekliyor · 1 cevap" çelişkisi).
        gercek_cevap_sayisi: cevaplar.filter(c => !c.bulunamadi).length,
        deneme_sayisi: cevaplar.filter(c => c.bulunamadi).length,
        flag_sayisi: s.flaglar.filter(f => f.hedef_tip === 'soru' && f.hedef_id === q.id && f.durum !== 'kapandi').length
      };
    })
    .sort((a, b) => (zaman(b.created_at) - zaman(a.created_at)));
}

/** GET /api/sorular/:id — Tek soru + cevapları */
export async function getSoru(id) {
  await gecikme(80);
  const s = store();
  const kullanici = await getMevcutKullanici();
  const q = s.sorular.find(x => x.id === id);
  if (!q) return null;
  // Ç8: doğrudan bağlantıyla da erişilemez — kapı listede değil kayıtta.
  if (!soruGorunur(s, kullanici, q)) {
    throw new Error('Bu soru, ilgili şirkete atanmış Müşteri Temsilcisi/OGY ve Bilgi Uzmanı ekibiyle sınırlıdır.');
  }
  const cevaplar = s.cevaplar
    .filter(c => c.soru_id === id)
    .map(c => ({
      ...maskeliCevap(c, q.gizlilik_sinifi),
      geribildirimler: s.geribildirimler.filter(g => g.hedef_tip === 'cevap' && g.hedef_id === c.id)
    }))
    .sort((a, b) => zaman(a.created_at) - zaman(b.created_at));
  return { ...maskeliSoru(q), cevaplar };
}

/**
 * POST /api/sorular — Yeni soru oluştur
 * Parametreler (13 §2.1 ile genişletildi): gizlilik_sinifi, kaynak_tercihi
 * V43: `otomatik_cevap` — Dasi sohbetinde true (KB/belge taraması yapılır),
 *   "Yeni Soru Sor" formunda false. Form, uzmana soru sorma yoludur; kayıt
 *   tarama yapılmadan doğrudan ortak havuza düşer.
 */
export async function postSoru({ metin, sirket_id = null, tag_id = [], gizlilik_sinifi = 'genel', kaynak_tercihi = 'resmi_mevzuat', otomatik_cevap = true } = {}) {
  if (!metin || !metin.trim()) throw new Error('Soru metni boş olamaz.');
  // Dasi bu süre boyunca THINKING state'inde kalır (14 §2). Başlangıçta 240 ms
  // vardı: gerçek bir RAG sorgusu saniyeler sürdüğü için hem thinking animasyonu
  // görünmüyor hem de "anında cevap" hissi sistemin gerçekten araştırdığı
  // izlenimini zayıflatıyordu. thinking videosu 2,1 sn olduğundan loop en az bir
  // tam tur atsın diye bunun üzerinde tutuluyor.
  await gecikme(3400);
  const s = store();
  const kullanici = await getMevcutKullanici();
  // Ç8: atanmadığın bir şirket adına soru açılamaz — açılsa soru anında
  // kendi görüş alanının dışına düşerdi.
  if (sirket_id && !sirketErisimVar(s, kullanici, sirket_id)) {
    throw new Error('Bu şirkete atanmış değilsin; soruyu bu şirketle ilişkilendiremezsin.');
  }

  const soru = {
    id: yeniId('q'),
    metin: metin.trim(),
    soran_id: kullanici.id,
    sirket_id: sirket_id || null,
    tag_id: Array.isArray(tag_id) ? tag_id : [],
    // V43: soru yaşam döngüsünde 'acik' ara durumu yok. Kayıt ya Dasi'nin
    // cevabıyla 'otomatik_cevaplandi' olur ya da ortak havuzda 'eskale_edildi'
    // olarak bekler — kullanıcıya asla durumsuz/boş bir satır görünmez.
    durum: 'eskale_edildi',
    eskalasyon_tarihi: simdi(),
    created_at: simdi(),
    gizlilik_sinifi,
    kaynak_tercihi
  };
  s.sorular.push(soru);

  // ─── Otomatik cevap motoru ───
  // 11 §2: MOCK — basit metin/etiket eşleşmesi. 03 §3: eşleşme yoksa asla uydurulmaz.
  const eslesme = otomatik_cevap ? kbEslesmesiBul(s, soru) : [];
  // V42: Dasi, Bilgi Bankası'nın yanında sorunun bağlandığı ŞİRKETİN
  // dosyasındaki belgeleri de okur. Belge, o şirkete özel operasyonel gerçeği
  // taşıdığı için mevzuat kaydından daha spesifik cevap verebilir; bu yüzden
  // metin örtüşmesi daha yüksekse cevabın gövdesini belge bölümü kurar.
  const belgeEslesme = otomatik_cevap ? dokumanEslesmesiBul(s, kullanici, soru) : [];
  let cevap = null;
  if (eslesme.length || belgeEslesme.length) {
    const en_iyi = eslesme[0] || null;
    const belge = belgeEslesme[0] || null;
    const belgeOnce = Boolean(belge) && (!en_iyi || belge._metinSkoru >= en_iyi._metinSkoru);
    const kbGovde = en_iyi ? `${en_iyi.baslik}\n\n${en_iyi.icerik}` : '';
    const belgeGovde = belge
      ? `${belge.dokuman.ad} · ${belge.bolum.baslik}\n\n${belge.bolum.metin}`
      : '';
    const govde = belgeOnce
      ? [belgeGovde, kbGovde].filter(Boolean)
      : [kbGovde, belgeGovde].filter(Boolean);
    cevap = {
      id: yeniId('c'),
      soru_id: soru.id,
      tip: 'otomatik',
      // İki kaynak birlikte döndüğünde ayrı bloklar hâlinde verilir; hangi
      // bölümün nereden geldiği kaynak listesinde birebir görünür.
      metin: govde.join('\n\n———\n\n'),
      cevaplayan_id: null,
      referanslar: eslesme.slice(0, 3).map(k => k.id),
      // Belge kaynakları ayrı alanda: KB kaydı değil, şirket dosyasındaki belge.
      dokuman_referanslari: belgeEslesme.slice(0, 3).map(b => ({
        dokuman_id: b.dokuman.id,
        ad: b.dokuman.ad,
        dosya_adi: b.dokuman.dosya_adi,
        tur: b.dokuman.tur,
        sirket_id: b.dokuman.sirket_id,
        bolum_no: b.bolum_no,
        bolum_baslik: b.bolum.baslik
      })),
      ekler: [],
      verified: false,
      verified_by: null,
      created_at: simdi()
    };
    soru.durum = 'otomatik_cevaplandi';
    soru.eskalasyon_tarihi = null;
    s.cevaplar.push(cevap);
  }
  // else: Dasi doğrulanmış bir kaynak bulamadığında sahte/boş bir cevap kaydı
  // üretmez. Soru, oluşturulurken atanan 'eskale_edildi' durumunda kalır.
  yaz();
  log(`Soru oluşturuldu: ${soru.id} — ${eslesme.length} KB eşleşmesi, ${belgeEslesme.length} belge bölümü eşleşmesi`);
  return {
    ...maskeliSoru(soru),
    cevaplar: cevap ? [maskeliCevap(cevap, soru.gizlilik_sinifi)] : [],
    uzmana_yonlendirildi: !cevap
  };
}

/**
 * Otomatik cevap eşleştirme — 03 §3.
 * MOCK motor: etiket + anahtar kelime skorlaması. Gerçek mimaride bu blok
 * embedding tabanlı anlamsal aramayla değiştirilir; imza aynı kalır.
 * ARŞİV kayıtları kaynak olarak kullanılmaz (05 §6).
 */
function kbEslesmesiBul(s, soru) {
  const metin = trLower(soru.metin);
  const disi = new Set(seed.mockEslesmeDisiSozcukler.map(trLower));
  // Soru kalıbı ve alan-geneli sözcükler ayıklanır: bunlar hemen her kayıtta
  // geçtiği için eşleşme kanıtı sayılamaz (bkz. NOTLAR.md V26).
  const kelimeler = metin
    .split(/[^\p{L}\p{N}]+/u)
    .filter(w => w.length > 3 && !disi.has(w));

  return s.kbKayitlari
    // V44: onay kademesi kaldığında "yayında" diye bir alt küme kalmadı —
    // Bilgi Bankası'ndaki her kayıt yayındadır ve kaynak olarak kullanılabilir.
    // 05 §5: PII/maskeleme gerekçeli açık flag varsa kaynak olarak kullanılmaz
    .filter(k => !s.flaglar.some(f =>
      f.hedef_tip === 'kb_kaydi' && f.hedef_id === k.id &&
      f.durum === 'acik' && /pii|maskele|kişisel veri/i.test(f.gerekce)
    ))
    .map(k => {
      // ── METİN SKORU: sorunun sözcükleriyle gerçek örtüşme ──
      // Bu, "konu gerçekten aynı mı" sorusunun tek dürüst kanıtıdır.
      let metinSkoru = 0;
      const havuz = trLower(`${k.baslik} ${k.icerik}`);
      for (const w of kelimeler) if (havuz.includes(w)) metinSkoru += 1;
      // Etiket sözlüğü üzerinden dolaylı eşleşme (03 §4 tagging motoru)
      for (const t of (k.tag_id || [])) {
        for (const kk of (seed.mockTagSozlugu[t] || [])) {
          if (metin.includes(trLower(kk))) metinSkoru += 2;
        }
      }

      // ── BAĞLAM SKORU: yalnızca SIRALAMA için, nitelendirme için değil ──
      const ortakTag = (k.tag_id || []).filter(t => (soru.tag_id || []).includes(t));
      let baglamSkoru = ortakTag.length * 5;
      if (soru.sirket_id && k.sirket_id === soru.sirket_id) baglamSkoru += 3;

      return { ...k, _metinSkoru: metinSkoru, _skor: metinSkoru + baglamSkoru };
    })
    // KRİTİK KURAL (Vizyon İlke #1 — "asla uydurma cevap üretilmez"):
    // Etiket veya şirket eşleşmesi TEK BAŞINA cevap üretmeye yetmez. Kullanıcı
    // alakasız bir etiket seçtiğinde (ya da eski seçim kaldığında) sistem
    // konuyla ilgisiz bir kaydı "cevap" diye sunardı. Nitelendirme yalnızca
    // metin örtüşmesine bakar; etiket/şirket sadece sıralamayı iyileştirir.
    .filter(k => k._metinSkoru >= 2)
    .sort((a, b) => b._skor - a._skor)
    .map(maskeliKB);
}

/** POST /api/cevaplar/:id/degerlendir — Yeterli/yetersiz işaretle */
export async function degerlendirCevap(cevap_id, { yeterli } = {}) {
  await gecikme(160);
  const s = store();
  const c = s.cevaplar.find(x => x.id === cevap_id);
  if (!c) throw new Error(`Cevap bulunamadı: ${cevap_id}`);
  const q = s.sorular.find(x => x.id === c.soru_id);
  if (!q) throw new Error(`Soru bulunamadı: ${c.soru_id}`);

  c.degerlendirme = yeterli ? 'yeterli' : 'yetersiz';
  if (yeterli) {
    q.durum = 'cozuldu';
    q.cozum_tarihi = simdi();
  } else {
    // PRD §4.3 — ortak havuza düşer, kişiye ATANMAZ
    q.durum = 'eskale_edildi';
    q.eskalasyon_tarihi = simdi();
  }
  yaz();
  log(`Cevap değerlendirildi: ${cevap_id} → ${c.degerlendirme}; soru ${q.id} → ${q.durum}`);
  return { soru: maskeliSoru(q), cevap: maskeliCevap(c, q.gizlilik_sinifi) };
}

/**
 * POST /api/sorular/:id/derin-arastirma — Derin Araştırma tetikle
 * 11 §2: MOCK — sabit kaynak listesinden "bulunmuş gibi" cevap simülasyonu.
 * 03 §3: kaynak önceliği sırasıyla taranır (resmi → kurum duyurusu → içtihat → özel).
 */
export async function postDerinArastirma(soru_id) {
  await gecikme(900); // araştırma hissi — Dasi THINKING state'inde kalır
  const s = store();
  const q = s.sorular.find(x => x.id === soru_id);
  if (!q) throw new Error(`Soru bulunamadı: ${soru_id}`);
  // Ç8: göremediğin bir soru için araştırma tetiklenemez.
  if (!soruGorunur(s, await getMevcutKullanici(), q)) {
    throw new Error('Bu soru, ilgili şirkete atanmış ekiple sınırlıdır.');
  }

  const harita = seed.mockDerinArastirmaHaritasi;
  const kaynakIdler = new Set();
  for (const t of (q.tag_id || [])) (harita[t] || []).forEach(k => kaynakIdler.add(k));
  if (!kaynakIdler.size) harita._varsayilan.forEach(k => kaynakIdler.add(k));

  const kaynaklar = s.mevzuatKaynaklar
    .filter(k => kaynakIdler.has(k.id) && k.aktif)
    .sort((a, b) => a.oncelik - b.oncelik);

  // İlgili mevzuat içeriğinden özet kur — uydurma yok, mevcut içerikten türetilir
  const icerikler = s.mevzuatIcerik.filter(mi => kaynaklar.some(k => k.id === mi.kaynak_id));
  const govde = icerikler.length
    ? icerikler.slice(0, 2).map(mi => `• ${mi.baslik}: ${mi.icerik}`).join('\n')
    : 'Taranan kaynaklarda bu soruya doğrudan karşılık gelen bir içerik bulunamadı.';

  // K kuralı 3 ve 4 (03 §5) — içtihat/özelge uyarıları
  const uyarilar = [];
  if (kaynaklar.some(k => k.tur === 'ictihat')) uyarilar.push('Tek bir yargı kararı genel kural olarak sunulamaz (kaynak kuralı K-3).');
  if (kaynaklar.some(k => k.tur === 'ozel_kaynak')) uyarilar.push('Özel kaynaklar yalnızca destek amaçlıdır; çelişki hâlinde resmi kaynak esas alınır (K-7).');

  const cevap = {
    id: yeniId('c'),
    soru_id,
    tip: 'derin_arastirma',
    metin: govde,
    cevaplayan_id: null,
    referanslar: kaynaklar.map(k => k.id),
    ekler: [],
    verified: false,      // 03 §3: verified:false başlar
    verified_by: null,
    created_at: simdi(),
    taranan_kaynaklar: kaynaklar.map(k => ({ id: k.id, ad: k.ad, url: k.url, tur: k.tur, oncelik: k.oncelik })),
    uyarilar
  };
  s.cevaplar.push(cevap);
  // V43: 'acik' ara durumu kaldırıldığı için burada durum yükseltmesi yok.
  // Havuzda bekleyen soru, derin araştırma cevabı gelse de uzman onayına
  // kadar 'eskale_edildi' kalır; çözülmüş sayılmaz.
  yaz();
  log(`Derin Araştırma: ${soru_id} — ${kaynaklar.length} kaynak tarandı (mock)`);
  return maskeliCevap(cevap, q.gizlilik_sinifi);
}

// ═══════════════════════════════════════════════════════════════════════════
// ESKALASYON HAVUZU (ortak — kişiye atanmaz, PRD §3)
// ═══════════════════════════════════════════════════════════════════════════

/** GET /api/havuz — Eskalasyon havuzundaki açık sorular */
export async function getHavuz() {
  await gecikme();
  const s = store();
  return s.sorular
    .filter(q => q.durum === 'eskale_edildi')
    .map(q => {
      const bas = zaman(q.eskalasyon_tarihi || q.created_at);
      return {
        ...maskeliSoru(q),
        soran: s.kullanicilar.find(u => u.id === q.soran_id) || null,
        sirket: s.sirketler.find(c => c.id === q.sirket_id) || null,
        bekleme_saati: bas ? Math.max(0, Math.round((Date.now() - bas.getTime()) / 36e5)) : null,
        onceki_cevaplar: s.cevaplar.filter(c => c.soru_id === q.id).map(c => maskeliCevap(c, q.gizlilik_sinifi))
      };
    })
    .sort((a, b) => (b.bekleme_saati ?? 0) - (a.bekleme_saati ?? 0)); // en uzun bekleyen üstte (07 §3)
}

/** POST /api/sorular/:id/uzman-cevap — Bilgi Uzmanı cevabı (verified otomatik olur) */
export async function cevaplaSoru(soru_id, { metin, ekler = [] } = {}) {
  if (!metin || !metin.trim()) throw new Error('Cevap metni boş olamaz.');
  await gecikme(220);
  const s = store();
  const q = s.sorular.find(x => x.id === soru_id);
  if (!q) throw new Error(`Soru bulunamadı: ${soru_id}`);
  const kullanici = await getMevcutKullanici();
  if (kullanici.rol !== 'bilgi_uzmani') {
    throw new Error('Bu işlem için Bilgi Uzmanı yetkisi gerekir (PRD §3).');
  }

  const cevap = {
    id: yeniId('c'),
    soru_id,
    tip: 'uzman',
    metin: metin.trim(),
    cevaplayan_id: kullanici.id,
    referanslar: [],
    ekler: Array.isArray(ekler) ? ekler : [],
    verified: true,            // PRD §4.3 / FR-5: otomatik verified
    verified_by: kullanici.id,
    created_at: simdi()
  };
  s.cevaplar.push(cevap);
  q.durum = 'cozuldu';
  q.cozum_tarihi = simdi();
  yaz();
  log(`Uzman cevabı: ${soru_id} ← ${kullanici.ad} (verified)`);
  return { soru: maskeliSoru(q), cevap: maskeliCevap(cevap, q.gizlilik_sinifi) };
}

// ═══════════════════════════════════════════════════════════════════════════
// GERİBİLDİRİM VE DOĞRULAMA
// ═══════════════════════════════════════════════════════════════════════════

/** POST /api/geribildirim — Onay/red işareti (verified olsun olmasın her cevaba, PRD §4.4) */
export async function postGeribildirim({ hedef_tip, hedef_id, deger } = {}) {
  if (!['cevap', 'kb_kaydi'].includes(hedef_tip)) throw new Error(`Geçersiz hedef_tip: ${hedef_tip}`);
  if (!['onay', 'red'].includes(deger)) throw new Error(`Geçersiz deger: ${deger}`);
  await gecikme(130);
  const s = store();
  const kullanici = await getMevcutKullanici();

  // Aynı kullanıcının aynı hedefe önceki işaretini günceller
  const mevcut = s.geribildirimler.find(g =>
    g.hedef_tip === hedef_tip && g.hedef_id === hedef_id && g.kullanici_id === kullanici.id
  );
  if (mevcut) {
    mevcut.deger = deger;
    mevcut.tarih = simdi();
    yaz();
    return mevcut;
  }
  const g = { id: yeniId('g'), hedef_tip, hedef_id, kullanici_id: kullanici.id, deger, tarih: simdi() };
  s.geribildirimler.push(g);
  yaz();
  log(`Geribildirim: ${hedef_tip}/${hedef_id} → ${deger}`);
  return g;
}

/**
 * 13 §2.2 — İKİNCİ TUR EK FONKSİYON (onaylandı, bkz. NOTLAR.md V24)
 * Sözleşmede `postGeribildirim` (yazma) var ama okuma yok; Bilgi Bankası ekranında
 * bir kaydın onay/red sayısını ve kullanıcının kendi işaretini göstermek için gerekti.
 * Backend'de karşılığı: GET /api/geribildirim?hedef_tip=&hedef_id=
 */
/** GET — bir hedefin geribildirim özeti (onay/red sayısı + mevcut kullanıcının işareti) */
export async function getGeribildirimOzeti({ hedef_tip, hedef_id } = {}) {
  await gecikme(30);
  const s = store();
  const kullanici = await getMevcutKullanici();
  const liste = s.geribildirimler.filter(g => g.hedef_tip === hedef_tip && g.hedef_id === hedef_id);
  return {
    onay: liste.filter(g => g.deger === 'onay').length,
    red: liste.filter(g => g.deger === 'red').length,
    benim: liste.find(g => g.kullanici_id === kullanici.id)?.deger || null
  };
}

/**
 * POST /api/cevaplar/:id/dogrula — 13 §2.1
 * FR-7: Bilgi Uzmanı'nın AI/Derin Araştırma cevabını verified'a yükseltmesi.
 * Bilinçli olarak postGeribildirim()'den ayrı — gizli yan etkili endpoint olmasın.
 */
export async function dogrulaCevap(cevap_id) {
  await gecikme(150);
  const s = store();
  const c = s.cevaplar.find(x => x.id === cevap_id);
  if (!c) throw new Error(`Cevap bulunamadı: ${cevap_id}`);
  const kullanici = await getMevcutKullanici();
  if (kullanici.rol !== 'bilgi_uzmani') {
    throw new Error('Doğrulama yetkisi yalnızca Bilgi Uzmanı Havuzu\'na aittir (RACI: Verified statüsü verme).');
  }
  c.verified = true;
  c.verified_by = kullanici.id;
  c.dogrulama_tarihi = simdi();
  yaz();
  log(`Cevap verified'a yükseltildi: ${cevap_id} ← ${kullanici.ad}`);
  return c;
}

// ═══════════════════════════════════════════════════════════════════════════
// KB KAYITLARI VE ONAY KADEMESİ
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Bir KB kaydının dayandığı mevzuat içeriğini, içeriğin kaynak sitesiyle birlikte
 * döndürür. Ekranlar kaynağı "SGK · İşyeri kapanışında..." biçiminde gösterebilsin.
 */
function kaynakBagi(s, kaynak_mevzuat_id) {
  const mi = s.mevzuatIcerik.find(x => x.id === kaynak_mevzuat_id);
  if (!mi) return null;
  return { ...mi, kaynak: s.mevzuatKaynaklar.find(k => k.id === mi.kaynak_id) || null };
}

/**
 * GET /api/kb-kayitlari — 13 §2.1 (Bilgi Bankası ekranı)
 *
 * V25: Bilgi Bankası kaynağa dayalı GENEL bilgi tutar. Şirkete özel kayıt
 * buradan HİÇ dönmez — kural yazma anında (postKBKaydi) uygulanır, okuma
 * anında da tekrar süzülür ki eski/elde kalmış bir kayıt ekranda görünmesin.
 * Sözleşmedeki `sirket_id` filtresi bu yüzden kaldırıldı: şirket bazlı KB
 * listesi diye bir şey artık yok, şirket sayfası köken üzerinden çalışıyor
 * (bkz. getSirketSayfasi).
 *
 * V44: `durum` parametresi kaldırıldı. Onay kademesi olmadığı için kayıtlar
 * "onay bekliyor / yayında / reddedildi" gibi hâllere ayrılmıyor; Bilgi
 * Bankası'ndaki her kayıt yayındadır.
 */
export async function getKBKayitlari({ tag_id, arama } = {}) {
  await gecikme();
  const s = store();
  const q = trLower(arama || '');
  return s.kbKayitlari
    .filter(k =>
      !k.sirket_id && k.gizlilik_sinifi !== 'sirkete_ozel' &&
      (!tag_id || (k.tag_id || []).includes(tag_id)) &&
      (!q || trLower(`${k.baslik} ${k.icerik}`).includes(q))
    )
    .map(k => ({
      ...maskeliKB(k),
      etiketler: (k.tag_id || []).map(t => s.etiketler.find(e => e.id === t)).filter(Boolean),
      sirket: s.sirketler.find(c => c.id === k.sirket_id) || null,
      // KB kaydının dayandığı kaynak listede de görünür — 05 §3 "kaynağa dayalılık"
      kaynak_mevzuat: kaynakBagi(s, k.kaynak_mevzuat_id),
      flag_sayisi: s.flaglar.filter(f => f.hedef_tip === 'kb_kaydi' && f.hedef_id === k.id && f.durum !== 'kapandi').length
    }))
    .sort((a, b) => String(b.guncelleme_tarihi || b.tarih || '').localeCompare(String(a.guncelleme_tarihi || a.tarih || '')));
}

/** GET /api/kb-kayitlari/:id — 13 §2.1 */
export async function getKBKaydi(id) {
  await gecikme(60);
  const s = store();
  const k = s.kbKayitlari.find(x => x.id === id);
  if (!k) return null;
  return {
    ...maskeliKB(k),
    etiketler: (k.tag_id || []).map(t => s.etiketler.find(e => e.id === t)).filter(Boolean),
    sirket: s.sirketler.find(c => c.id === k.sirket_id) || null,
    kaynak_mevzuat: kaynakBagi(s, k.kaynak_mevzuat_id),
    kaynak_soru: k.kaynak_soru_id ? maskeliSoru(s.sorular.find(q => q.id === k.kaynak_soru_id)) : null,
    surum_gecmisi: k.surum_gecmisi || []   // 05 §6 versiyonlama
  };
}

/**
 * POST /api/kb-kayitlari — 13 §2.1
 *
 * V44: ONAY KADEMESİ KALDIRILDI. Eskiden bu fonksiyon "öneri" üretir, kayıt
 * Doğrulama Kuyruğu'nda uzman onayını beklerdi (postKBOnerisi → onaylaKBKaydi).
 * Artık uzman cevabı doğrudan Bilgi Bankası kaydı olur; kayıtların durum,
 * onaylayan ve onay tarihi alanları yoktur.
 *
 * Onayla birlikte kaybolmaması gereken iki kural yazma anına taşındı:
 *   1. Bilgi Bankası GENEL bilgi tutar — şirkete özel içerik giremez (V25).
 *      Şirket sorusundan doğan kayıt, önce şirket bilgisinden arındırılır.
 *   2. Kayıt yalnızca UZMAN cevabından üretilir; AI/Derin Araştırma cevabı
 *      doğrudan kalıcı bilgiye dönüşmez (03 §3, Vizyon İlke #1).
 * `kaynak_mevzuat_id` opsiyoneldir: bağlanmışsa 05 §3 "kaynağa dayalılık"
 * ekranda görünür, bağlanmamış kayıt "kaynak yok" olarak dürüstçe işaretlenir.
 *
 * 04-KVKK FR-KVKK-4: PII içeren içerik KB'ye maskelenmiş olarak yazılır.
 */
export async function postKBKaydi({ soru_id = null, cevap_id = null, baslik, icerik,
  tag_id = [], kaynak_mevzuat_id = null, gizlilik_sinifi = 'genel' } = {}) {
  if (!baslik || !baslik.trim()) throw new Error('KB kaydı başlığı boş olamaz.');
  if (!icerik || !icerik.trim()) throw new Error('KB kaydı içeriği boş olamaz.');
  if (gizlilik_sinifi === 'sirkete_ozel') {
    throw new Error('Şirkete özel içerik Bilgi Bankası\'na alınamaz. Kayıt önce şirket bilgisinden arındırılmalı; şirkete özel hâli sorunun kendisinde ve şirket sayfasında kalır.');
  }
  await gecikme(200);
  const s = store();

  if (soru_id) {
    const kaynakCevap = cevap_id
      ? s.cevaplar.find(c => c.id === cevap_id)
      : s.cevaplar.filter(c => c.soru_id === soru_id && c.tip === 'uzman').pop();
    if (!kaynakCevap || kaynakCevap.tip !== 'uzman') {
      throw new Error('Bilgi Bankası kaydı yalnızca uzman cevabından oluşturulabilir; AI cevapları doğrudan kalıcı bilgiye dönüşmez.');
    }
  }
  if (kaynak_mevzuat_id && !s.mevzuatIcerik.some(mi => mi.id === kaynak_mevzuat_id)) {
    throw new Error(`Mevzuat içeriği bulunamadı: ${kaynak_mevzuat_id}`);
  }

  const kayit = {
    id: yeniId('kb'),
    // FR-KVKK-4: kalıcı kayda maskelenmiş hâl yazılır
    baslik: maskeleMetin(baslik.trim(), gizlilik_sinifi),
    icerik: maskeleMetin(icerik.trim(), gizlilik_sinifi),
    kaynak_soru_id: soru_id,
    kaynak_cevap_id: cevap_id,
    kaynak_mevzuat_id,
    kaynak_turu: 'uzman_girdisi',
    // V25: KB kaydı şirkete bağlanmaz. Şirket izi, kaydın doğduğu SORUDA durur.
    sirket_id: null,
    tag_id: Array.isArray(tag_id) ? tag_id : [],
    verified: true,
    gizlilik_sinifi,
    tarih: simdi().slice(0, 10),
    olusturma_tarihi: simdi()
  };
  s.kbKayitlari.push(kayit);
  if (soru_id) {
    const q = s.sorular.find(x => x.id === soru_id);
    if (q) q.kb_kayit_id = kayit.id;
  }
  // Taramadan gelen mevzuat içeriği, kalıcı bilgiye dönüştüğü anda taslak
  // olmaktan çıkar (eskiden bu geçiş onay anında yapılıyordu).
  if (kaynak_mevzuat_id) {
    const mi = s.mevzuatIcerik.find(x => x.id === kaynak_mevzuat_id);
    if (mi) mi.durum = 'onaylandi';
  }
  yaz();
  log(`Bilgi Bankası kaydı eklendi: ${kayit.id}`);
  return kayit;
}

/**
 * 13 §2.2 — İKİNCİ TUR EK FONKSİYON (onaylandı, bkz. NOTLAR.md V24)
 * PRD §4.6 adım 3 ("Bilgi Uzmanı bilgiyi inceler, GÜNCELLER") ve 05 §6 (sürüm geçmişi)
 * bu işlemi zorunlu kılıyor ama sözleşmede karşılığı yok — flag akışı onsuz kapanmıyor.
 * Backend'de karşılığı: PATCH /api/kb-kayitlari/:id
 */
/** KB kaydı içerik güncelleme — 05 §6 versiyonlama (flag akışı kullanır) */
export async function guncelleKBKaydi(id, { baslik, icerik } = {}) {
  await gecikme(180);
  const s = store();
  const k = s.kbKayitlari.find(x => x.id === id);
  if (!k) throw new Error(`KB kaydı bulunamadı: ${id}`);
  const kullanici = await getMevcutKullanici();
  if (kullanici.rol !== 'bilgi_uzmani') {
    throw new Error('KB güncellemesi yalnızca Bilgi Uzmanı Havuzu tarafından yapılabilir (RACI).');
  }
  // 05 §6: önceki sürüm saklanır, kim ne zaman değiştirdi izlenebilir
  k.surum_gecmisi = k.surum_gecmisi || [];
  k.surum_gecmisi.push({
    baslik: k.baslik, icerik: k.icerik,
    degistiren_id: kullanici.id, tarih: simdi()
  });
  if (baslik) k.baslik = maskeleMetin(baslik.trim(), k.gizlilik_sinifi);
  if (icerik) k.icerik = maskeleMetin(icerik.trim(), k.gizlilik_sinifi);
  k.guncelleme_tarihi = simdi();
  yaz();
  log(`KB kaydı güncellendi: ${id} (sürüm ${k.surum_gecmisi.length + 1})`);
  return k;
}

// ═══════════════════════════════════════════════════════════════════════════
// FLAG / RAPOR
// ═══════════════════════════════════════════════════════════════════════════

/** POST /api/flag — Flag/rapor oluştur */
export async function postFlag({ hedef_tip, hedef_id, gerekce } = {}) {
  if (!['soru', 'cevap', 'kb_kaydi'].includes(hedef_tip)) throw new Error(`Geçersiz hedef_tip: ${hedef_tip}`);
  if (!gerekce || !gerekce.trim()) throw new Error('Flag gerekçesi zorunludur.');
  await gecikme(180);
  const s = store();
  const kullanici = await getMevcutKullanici();
  const f = {
    id: yeniId('f'),
    hedef_tip, hedef_id,
    bildiren_id: kullanici.id,
    gerekce: gerekce.trim(),
    durum: 'acik',              // PRD §4.8: Açık → İnceleniyor → Güncellendi/Kapandı
    guncelleyen_id: null,
    tarih: simdi(),
    // 05 §5: PII gerekçeli flag'ler öncelikli
    oncelikli: /pii|maskele|kişisel veri|tckn|kimlik no/i.test(gerekce)
  };
  s.flaglar.push(f);
  yaz();
  log(`Flag oluşturuldu: ${f.id} → ${hedef_tip}/${hedef_id}${f.oncelikli ? ' [ÖNCELİKLİ]' : ''}`);
  return f;
}

/** GET /api/flag — Flag inceleme listesi (Bilgi Uzmanı) */
export async function getFlagListesi({ durum } = {}) {
  await gecikme();
  const s = store();
  return s.flaglar
    .filter(f => !durum || f.durum === durum)
    .map(f => {
      let hedef = null, hedef_baslik = '(bulunamadı)';
      if (f.hedef_tip === 'kb_kaydi') {
        const k = s.kbKayitlari.find(x => x.id === f.hedef_id);
        if (k) { hedef = maskeliKB(k); hedef_baslik = hedef.baslik; }
      } else if (f.hedef_tip === 'cevap') {
        const c = s.cevaplar.find(x => x.id === f.hedef_id);
        if (c) {
          const q = s.sorular.find(x => x.id === c.soru_id);
          hedef = maskeliCevap(c, q?.gizlilik_sinifi);
          hedef.soru = q ? maskeliSoru(q) : null;
          hedef_baslik = hedef.soru?.metin || 'Cevap';
        }
      } else if (f.hedef_tip === 'soru') {
        const q = s.sorular.find(x => x.id === f.hedef_id);
        if (q) { hedef = maskeliSoru(q); hedef_baslik = hedef.metin; }
      }
      return {
        ...f,
        hedef, hedef_baslik,
        bildiren: s.kullanicilar.find(u => u.id === f.bildiren_id) || null,
        guncelleyen: s.kullanicilar.find(u => u.id === f.guncelleyen_id) || null,
        yanitlayan: s.kullanicilar.find(u => u.id === f.yanitlayan_id) || null
      };
    })
    // 05 §5: öncelikli flag'ler üstte, sonra en yeni
    .sort((a, b) => (b.oncelikli === true) - (a.oncelikli === true) || String(b.tarih).localeCompare(String(a.tarih)));
}

/**
 * POST /api/flag/:id/guncelle — Flag'i kapat/güncelle
 *
 * V40: Durum makinesi üç adıma indi — `acik → inceleniyor → kapandi`.
 * "Güncellendi" artık ayrı bir DURUM değil, kapanışın SONUCU:
 * `sonuc: 'guncellendi' | 'degisiklik_gerekmedi'`. Böylece karar her zaman
 * inceleme aşamasında veriliyor ve kapanmış kayıtlarda iki sonuç ayrı ayrı
 * okunabiliyor (PRD §4.8 akışı korunur, ara durum sayısı azalır).
 * Eski 'guncellendi' durumu geriye uyumlu olarak kabul edilir ve çevrilir.
 */
export async function guncelleFlag(id, { durum, sonuc = null, aciklama = '', kaynak_url = '', kaynak_baslik = '' } = {}) {
  let hedefDurum = durum;
  let hedefSonuc = sonuc;
  if (durum === 'guncellendi') { hedefDurum = 'kapandi'; hedefSonuc = hedefSonuc || 'guncellendi'; }
  const gecerli = ['acik', 'inceleniyor', 'kapandi'];
  if (!gecerli.includes(hedefDurum)) throw new Error(`Geçersiz flag durumu: ${durum}`);
  if (hedefDurum === 'kapandi' && !['guncellendi', 'degisiklik_gerekmedi'].includes(hedefSonuc)) {
    throw new Error('Kapatılan rapor için sonuç belirtilmeli: guncellendi | degisiklik_gerekmedi.');
  }
  await gecikme(160);
  const s = store();
  const f = s.flaglar.find(x => x.id === id);
  if (!f) throw new Error(`Flag bulunamadı: ${id}`);
  const kullanici = await getMevcutKullanici();
  if (kullanici.rol !== 'bilgi_uzmani') {
    throw new Error('Flag inceleme/güncelleme yalnızca Bilgi Uzmanı Havuzu yetkisindedir (RACI).');
  }
  f.durum = hedefDurum;
  f.sonuc = hedefDurum === 'kapandi' ? hedefSonuc : null;
  f.guncelleyen_id = kullanici.id;
  f.aciklama = aciklama;
  // Uzman yanıtı = "değişiklik gerekmedi" kararının MT'ye gerekçeli dönüşü.
  if (hedefDurum === 'kapandi' && hedefSonuc === 'degisiklik_gerekmedi' && aciklama.trim()) {
    f.uzman_yaniti = aciklama.trim();
    f.yanitlayan_id = kullanici.id;
    f.yanit_kaynak = kaynak_url.trim()
      ? { url: kaynak_url.trim(), baslik: kaynak_baslik.trim() || 'Dayanak kaynağı' }
      : null;
    f.bildiren_onayi = 'bekliyor';
  }
  f.guncelleme_tarihi = simdi();
  yaz();
  log(`Flag güncellendi: ${id} → ${hedefDurum}${f.sonuc ? ` (${f.sonuc})` : ''}`);
  return f;
}

/** GET — raporu oluşturan kullanıcının uzman yanıtı bekleyen bildirimleri. */
export async function getFlagBildirimleri() {
  await gecikme(60);
  const s = store();
  const kullanici = await getMevcutKullanici();
  return s.flaglar
    .filter(f => f.bildiren_id === kullanici.id && f.uzman_yaniti && f.bildiren_onayi === 'bekliyor')
    .map(f => {
      let hedef_baslik = 'Raporlanan içerik';
      if (f.hedef_tip === 'kb_kaydi') hedef_baslik = s.kbKayitlari.find(k => k.id === f.hedef_id)?.baslik || hedef_baslik;
      if (f.hedef_tip === 'soru') hedef_baslik = s.sorular.find(q => q.id === f.hedef_id)?.metin || hedef_baslik;
      if (f.hedef_tip === 'cevap') {
        const cevap = s.cevaplar.find(c => c.id === f.hedef_id);
        hedef_baslik = s.sorular.find(q => q.id === cevap?.soru_id)?.metin || hedef_baslik;
      }
      return {
        ...f, hedef_baslik,
        guncelleyen: s.kullanicilar.find(u => u.id === f.guncelleyen_id) || null
      };
    })
    .sort((a, b) => String(b.guncelleme_tarihi || '').localeCompare(String(a.guncelleme_tarihi || '')));
}

/** POST — MT uzman yanıtını kabul eder veya raporu tek gerekçeli adımla yeniden açar. */
export async function yanitlaFlagBildirimi(id, { aksiyon, aciklama = '' } = {}) {
  if (!['anladim', 'yeniden_incele'].includes(aksiyon)) throw new Error('Geçersiz bildirim aksiyonu.');
  await gecikme(120);
  const s = store();
  const kullanici = await getMevcutKullanici();
  const f = s.flaglar.find(x => x.id === id);
  if (!f || f.bildiren_id !== kullanici.id) throw new Error('Bu rapor bildirimi sana ait değil.');
  if (aksiyon === 'yeniden_incele' && !aciklama.trim()) throw new Error('Yeniden inceleme gerekçesi zorunludur.');
  f.bildiren_onayi = aksiyon === 'anladim' ? 'anladi' : 'yeniden_inceleme';
  f.bildiren_yanit_tarihi = simdi();
  if (aksiyon === 'yeniden_incele') {
    f.durum = 'acik';
    f.sonuc = null;
    f.yeniden_inceleme_aciklama = aciklama.trim();
    f.guncelleyen_id = null;
  }
  yaz();
  log(`Flag bildirimi yanıtlandı: ${id} → ${aksiyon}`);
  return f;
}

// ═══════════════════════════════════════════════════════════════════════════
// ŞİRKETLER
// ═══════════════════════════════════════════════════════════════════════════

/** GET /api/sirketler — 13 §2.1 (dropdown ve Şirketler ekranı) */
export async function getSirketler({ durum } = {}) {
  await gecikme(80);
  const s = store();
  const kullanici = await getMevcutKullanici();
  return s.sirketler
    .filter(c => !durum || c.durum === durum)
    .map(c => {
      // Ç8: şirket KAYDI herkese görünür, hacim rakamları erişime göre daralır —
      // görülemeyen içerik sayaçta da sayılmaz (aksi hâlde hacim sızar).
      const erisim = sirketErisimVar(s, kullanici, c.id);
      const sorular = s.sorular.filter(q => q.sirket_id === c.id && soruGorunur(s, kullanici, q));
      const notlar = erisim ? s.knowHowNotlari.filter(n => n.sirket_id === c.id) : [];
      const belgeler = erisim ? s.sirketDokumanlari.filter(d => d.sirket_id === c.id) : [];
      const mtIdleri = sirketMtIdleri(c);
      // V27: Şirketler ekranı tablo görünümüne geçti; satır başına hacim ve
      // son hareket bilgisi gerekiyor. Türetilen alanlar, mevcut koleksiyonlardan
      // hesaplanır — yeni bir koleksiyon eklenmedi.
      const soruIdleri = new Set(sorular.map(q => q.id));
      const tarihler = [
        ...sorular.map(q => q.created_at),
        ...notlar.map(n => n.tarih),
        ...belgeler.map(d => d.tarih)
      ].filter(Boolean).sort((a, b) => zaman(b) - zaman(a));
      return {
        ...c,
        erisim,
        mt_ids: mtIdleri,
        mts: mtIdleri.map(id => s.kullanicilar.find(u => u.id === id)).filter(Boolean),
        mt: s.kullanicilar.find(u => u.id === c.mt_id) || null,
        ogy: s.kullanicilar.find(u => u.id === c.ogy_id) || null,
        soru_sayisi: sorular.length,
        cozulen_sayisi: sorular.filter(q => q.durum === 'cozuldu' || q.durum === 'otomatik_cevaplandi').length,
        know_how_sayisi: notlar.length,
        dokuman_sayisi: belgeler.length,
        // V25 kuralı: KB kaydı şirkete bağlanmaz, şirketin sorusundan doğar
        kb_sayisi: s.kbKayitlari.filter(k => !k.sirket_id
          && soruIdleri.has(k.kaynak_soru_id)).length,
        son_hareket: tarihler[0] || null
      };
    })
    .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

/**
 * GET /api/sirketler/:id — Soru+cevap+etiket+know-how birleşik görünüm
 * FR-10 / 03 §8: kim sorduğuna göre FİLTRELENMEZ. 07 §3: kronolojik akış.
 */
export async function getSirketSayfasi(sirket_id) {
  await gecikme(140);
  const s = store();
  const kullanici = await getMevcutKullanici();
  const sirket = s.sirketler.find(c => c.id === sirket_id);
  if (!sirket) return null;
  const mtIdleri = sirketMtIdleri(sirket);
  // Ç8: sayfa herkese açık, şirkete özel içerik atanmış ekibe açık.
  const erisim = sirketErisimVar(s, kullanici, sirket_id);
  const gorunurSorular = s.sorular.filter(x => x.sirket_id === sirket_id
    && soruGorunur(s, kullanici, x));

  const akis = [];

  for (const q of gorunurSorular) {
    akis.push({
      tip: 'soru',
      id: q.id,
      tarih: q.created_at,
      soru: maskeliSoru(q),
      soran: s.kullanicilar.find(u => u.id === q.soran_id) || null,
      etiketler: (q.tag_id || []).map(t => s.etiketler.find(e => e.id === t)).filter(Boolean),
      cevaplar: s.cevaplar.filter(c => c.soru_id === q.id).map(c => ({
        ...maskeliCevap(c, q.gizlilik_sinifi),
        cevaplayan: s.kullanicilar.find(u => u.id === c.cevaplayan_id) || null
      }))
    });
  }
  for (const n of (erisim ? s.knowHowNotlari.filter(x => x.sirket_id === sirket_id) : [])) {
    akis.push({
      tip: 'know_how',
      id: n.id,
      tarih: n.tarih || '2026-08-01',
      not: n,
      yazan: s.kullanicilar.find(u => u.id === n.yazan_id) || null
    });
  }
  // V25: Bilgi Bankası şirkete özel kayıt tutmaz (bkz. postKBKaydi). Şirket
  // sayfasında görünen KB kayıtları, bu şirketin bir SORUSUNDAN doğup
  // genelleştirilerek Bilgi Bankası'na alınmış kayıtlardır — izlenebilirlik için.
  const sirketSorulari = new Set(gorunurSorular.map(x => x.id));
  const sirketKB = s.kbKayitlari.filter(k =>
    !k.sirket_id && sirketSorulari.has(k.kaynak_soru_id));
  for (const k of sirketKB) {
    akis.push({
      tip: 'kb_kaydi',
      id: k.id,
      tarih: k.tarih,
      kayit: maskeliKB(k),
      kaynak_mevzuat: kaynakBagi(s, k.kaynak_mevzuat_id),
      etiketler: (k.tag_id || []).map(t => s.etiketler.find(e => e.id === t)).filter(Boolean)
    });
  }

  akis.sort((a, b) => zaman(b.tarih) - zaman(a.tarih)); // en yeni üstte

  const tumEtiketler = new Map();
  for (const q of gorunurSorular) {
    for (const t of (q.tag_id || [])) {
      const e = s.etiketler.find(x => x.id === t);
      if (e) tumEtiketler.set(e.id, e);
    }
  }

  return {
    erisim,
    sirket: {
      ...sirket,
      erisim,
      mt_ids: mtIdleri,
      mts: mtIdleri.map(id => s.kullanicilar.find(u => u.id === id)).filter(Boolean),
      mt: s.kullanicilar.find(u => u.id === sirket.mt_id) || null,
      ogy: s.kullanicilar.find(u => u.id === sirket.ogy_id) || null
    },
    akis,
    etiketler: [...tumEtiketler.values()],
    ozet: {
      soru: gorunurSorular.length,
      cozuldu: gorunurSorular.filter(x => x.durum === 'cozuldu').length,
      know_how: erisim ? s.knowHowNotlari.filter(x => x.sirket_id === sirket_id).length : 0,
      kb: sirketKB.length,
      // V42: belgeler de tanımı gereği şirkete özeldir — erişim yoksa sayaçta
      // da görünmez (aksi hâlde hacim sızar, bkz. Ç8 gerekçesi).
      dokuman: erisim ? s.sirketDokumanlari.filter(x => x.sirket_id === sirket_id).length : 0
    }
  };
}

/** POST /api/sirketler/:id/know-how — Know-how notu ekle */
export async function postKnowHow(sirket_id, { metin } = {}) {
  if (!metin || !metin.trim()) throw new Error('Know-how notu boş olamaz.');
  await gecikme(180);
  const s = store();
  if (!s.sirketler.some(c => c.id === sirket_id)) throw new Error(`Şirket bulunamadı: ${sirket_id}`);
  const kullanici = await getMevcutKullanici();
  // Ç8: göremediğin bir şirkete not yazamazsın.
  if (!sirketErisimVar(s, kullanici, sirket_id)) {
    throw new Error('Bu şirkete atanmış Müşteri Temsilcisi/OGY değilsin; know-how notu ekleyemezsin.');
  }
  const n = {
    id: yeniId('kh'),
    sirket_id,
    metin: metin.trim(),
    yazan_id: kullanici.id,
    durum: 'yayinda',
    tarih: simdi()
  };
  s.knowHowNotlari.push(n);
  yaz();
  log(`Know-how notu eklendi: ${n.id} → ${sirket_id}`);
  return n;
}

/**
 * 13 §2.2 — İKİNCİ TUR EK FONKSİYON (onaylandı, bkz. NOTLAR.md V24)
 * Sözleşmede `postKnowHow` (yazma) ve `getSirketSayfasi` (tek şirket) var; tüm
 * şirketleri kapsayan çapraz liste yok. Ç2 ile onaylanan know-how.html ekranı için gerekti.
 * Backend'de karşılığı: GET /api/know-how?sirket_id=&durum=
 */
/** Know-how notlarının çapraz listesi — Know-how Notları ekranı (Ç2) */
export async function getKnowHowNotlari({ sirket_id, durum } = {}) {
  await gecikme();
  const s = store();
  const kullanici = await getMevcutKullanici();
  // Ç8: know-how tanımı gereği şirkete özeldir — çapraz liste, kullanıcının
  // MT/OGY olarak atandığı şirketlerle sınırlıdır (Bilgi Uzmanı/Admin muaf).
  return s.knowHowNotlari
    .filter(n => (!sirket_id || n.sirket_id === sirket_id) && (!durum || n.durum === durum)
      && sirketErisimVar(s, kullanici, n.sirket_id))
    .map(n => ({
      ...n,
      sirket: s.sirketler.find(c => c.id === n.sirket_id) || null,
      yazan: s.kullanicilar.find(u => u.id === n.yazan_id) || null
    }))
    .sort((a, b) => String(b.tarih || '').localeCompare(String(a.tarih || '')));
}

// ═══════════════════════════════════════════════════════════════════════════
// ŞİRKET DOKÜMANLARI (V42)
//
// 13 §2.2 — İKİNCİ TUR EK FONKSİYONLAR. Sözleşmede belge yönetimi yoktu;
// şirket dosyasına yüklenen belgelerin listelenmesi, önizlenmesi, indirilmesi
// ve Dasi tarafından kaynak olarak kullanılması için eklendi.
// Backend'deki karşılıkları:
//   GET    /api/sirketler/:id/dokumanlar
//   GET    /api/dokumanlar/:id
//   POST   /api/sirketler/:id/dokumanlar        (multipart/form-data)
//   DELETE /api/dokumanlar/:id
//
// Erişim: belge tanımı gereği şirkete özeldir — know-how notlarıyla aynı kapıdan
// (sirketErisimVar) geçer. Dasi de bu fonksiyonları kullandığı için aynı kuralı
// miras alır: göremediğin belgeden cevap üretilmez.
//
// PROTOTİP SINIRI: gerçek dosya baytları bir dosya deposunda tutulur. Burada
// yalnızca OTURUM İÇİNDE yüklenen dosyaların veri URL'i bellekte saklanır
// (dosyaDepo) — sekme kapanınca kaybolur, sessionStorage'a yazılmaz (kota).
// Seed belgelerinde bayt yoktur; önizleme ve indirme `bolumler` metninden
// üretilir. Gerçek ortamda tek değişecek şey: veri URL'i yerine imzalı dosya
// URL'i dönmek.
// ═══════════════════════════════════════════════════════════════════════════

const dosyaDepo = new Map();   // dokuman_id → data URL (yalnızca bu oturum)

/** Belgeyi ekranların beklediği şekle getirir (yükleyen + etiketler + sayfa). */
function dokumanGorunumu(s, d) {
  return {
    ...d,
    sayfa: (d.bolumler || []).length,
    veri_url: dosyaDepo.get(d.id) || null,
    yukleyen: s.kullanicilar.find(u => u.id === d.yukleyen_id) || null,
    sirket: s.sirketler.find(c => c.id === d.sirket_id) || null,
    etiketler: (d.tag_id || []).map(t => s.etiketler.find(e => e.id === t)).filter(Boolean)
  };
}

/** GET /api/sirketler/:id/dokumanlar — Şirket dosyasındaki belgeler (yeni → eski) */
export async function getSirketDokumanlari({ sirket_id, arama } = {}) {
  await gecikme(120);
  const s = store();
  const kullanici = await getMevcutKullanici();
  const q = trLower(arama || '');
  return s.sirketDokumanlari
    .filter(d => (!sirket_id || d.sirket_id === sirket_id)
      && sirketErisimVar(s, kullanici, d.sirket_id))
    .filter(d => !q || trLower(`${d.ad} ${d.dosya_adi} ${d.ozet || ''}`).includes(q))
    .map(d => dokumanGorunumu(s, d))
    .sort((a, b) => zaman(b.tarih) - zaman(a.tarih));
}

/** GET /api/dokumanlar/:id — Tek belge + önizleme bölümleri */
export async function getDokuman(id) {
  await gecikme(90);
  const s = store();
  const kullanici = await getMevcutKullanici();
  const d = s.sirketDokumanlari.find(x => x.id === id);
  if (!d) return null;
  // Kapı listede değil kayıtta: doğrudan bağlantıyla da açılamaz.
  if (!sirketErisimVar(s, kullanici, d.sirket_id)) {
    throw new Error('Bu belge, ilgili şirkete atanmış Müşteri Temsilcisi/OGY ve Bilgi Uzmanı ekibiyle sınırlıdır.');
  }
  return dokumanGorunumu(s, d);
}

/**
 * POST /api/sirketler/:id/dokumanlar — Belge yükle
 *
 * @param {string} sirket_id
 * @param {object} p
 * @param {string} p.ad          Görünen belge adı
 * @param {string} p.dosya_adi   Özgün dosya adı (uzantı türü belirler)
 * @param {number} p.boyut       Bayt
 * @param {string} [p.ozet]      Kısa açıklama
 * @param {string} [p.metin]     Belgeden çıkarılan/elle girilen metin — Dasi bunu okur
 * @param {string} [p.veri_url]  Dosyanın data URL'i (oturum içi önizleme/indirme)
 * @param {string[]} [p.tag_id]
 */
export async function postDokuman(sirket_id, {
  ad, dosya_adi, boyut = 0, ozet = '', metin = '', veri_url = null,
  tag_id = [], gizlilik_sinifi = 'sirkete_ozel'
} = {}) {
  if (!dosya_adi || !dosya_adi.trim()) throw new Error('Dosya adı boş olamaz.');
  if (boyut > 0 && boyut > DOKUMAN_YUKLEME.enBuyukBoyut) {
    throw new Error(`Dosya çok büyük (en fazla ${Math.round(DOKUMAN_YUKLEME.enBuyukBoyut / (1024 * 1024))} MB).`);
  }
  await gecikme(520);              // yükleme + metin çıkarımı hissi
  const s = store();
  if (!s.sirketler.some(c => c.id === sirket_id)) throw new Error(`Şirket bulunamadı: ${sirket_id}`);
  const kullanici = await getMevcutKullanici();
  // Ç8: göremediğin bir şirketin dosyasına belge yükleyemezsin.
  if (!sirketErisimVar(s, kullanici, sirket_id)) {
    throw new Error('Bu şirkete atanmış Müşteri Temsilcisi/OGY değilsin; belge yükleyemezsin.');
  }

  const tur = dokumanTuru(dosya_adi);
  const bolumler = metinBolumlere(metin);
  const d = {
    id: yeniId('dok'),
    sirket_id,
    ad: (ad || dosya_adi).trim(),
    dosya_adi: dosya_adi.trim(),
    tur,
    boyut,
    yukleyen_id: kullanici.id,
    tarih: simdi(),
    gizlilik_sinifi,
    tag_id: Array.isArray(tag_id) ? tag_id : [],
    // 03 §3 dürüstlük kuralının belge tarafı: metni çıkarılamamış belge
    // "indeksli" görünmez, Dasi de onu kaynak olarak kullanmaz.
    durum: bolumler.length ? 'hazir' : 'isleniyor',
    dasi_indeksli: bolumler.length > 0,
    surum: '1',
    ozet: ozet.trim(),
    bolumler
  };
  s.sirketDokumanlari.push(d);
  if (veri_url) dosyaDepo.set(d.id, veri_url);
  yaz();
  log(`Belge yüklendi: ${d.id} → ${sirket_id} (${tur}, ${bolumler.length} bölüm indekslendi)`);
  return dokumanGorunumu(s, d);
}

/** DELETE /api/dokumanlar/:id — Belgeyi şirket dosyasından kaldır */
export async function silDokuman(id) {
  await gecikme(240);
  const s = store();
  const kullanici = await getMevcutKullanici();
  const i = s.sirketDokumanlari.findIndex(x => x.id === id);
  if (i < 0) throw new Error(`Belge bulunamadı: ${id}`);
  const d = s.sirketDokumanlari[i];
  const yetkili = kullanici.rol === 'admin' || kullanici.rol === 'bilgi_uzmani'
    || d.yukleyen_id === kullanici.id;
  if (!yetkili) throw new Error('Belgeyi yalnızca yükleyen kişi, Bilgi Uzmanı veya Admin kaldırabilir.');
  s.sirketDokumanlari.splice(i, 1);
  dosyaDepo.delete(id);
  yaz();
  log(`Belge kaldırıldı: ${id}`);
  return { ok: true };
}

/** Uzantıdan tür — tanınmayan uzantı 'txt' sayılmaz, olduğu gibi tutulur. */
function dokumanTuru(dosyaAdi) {
  const uzanti = (dosyaAdi.split('.').pop() || '').toLowerCase();
  if (uzanti === 'doc') return 'docx';
  if (uzanti === 'xls') return 'xlsx';
  if (uzanti === 'ppt') return 'pptx';
  if (uzanti === 'markdown') return 'md';
  return Object.prototype.hasOwnProperty.call(DOKUMAN_TURLERI, uzanti) ? uzanti : 'txt';
}

/**
 * Düz metni önizleme/indeksleme bölümlerine ayırır.
 * Kural: "1." / "1)" / "Madde 3" gibi numaralı satırlar ya da Markdown başlıkları
 * bölüm başlangıcı sayılır; hiçbiri yoksa boş satırla ayrılmış paragraf blokları
 * kullanılır. Gerçek ortamda bu işi belge çıkarım servisi (OCR/parse) yapar.
 */
function metinBolumlere(metin) {
  const temiz = (metin || '').replace(/\r\n/g, '\n').trim();
  if (!temiz) return [];
  const satirlar = temiz.split('\n');
  const baslikKalibi = /^(#{1,6}\s+.+|\d+[.)]\s+.+|madde\s+\d+.*|[A-ZÇĞİÖŞÜ0-9][^a-zçğıöşü]{0,60}:)\s*$/i;
  const bolumler = [];
  let aktif = null;
  for (const satir of satirlar) {
    const t = satir.trim();
    if (baslikKalibi.test(t)) {
      if (aktif) bolumler.push(aktif);
      aktif = { baslik: t.replace(/^#+\s*/, '').replace(/:$/, ''), metin: '' };
      continue;
    }
    if (!aktif) aktif = { baslik: 'Belge metni', metin: '' };
    aktif.metin += (aktif.metin ? '\n' : '') + satir;
  }
  if (aktif) bolumler.push(aktif);
  return bolumler
    .map(b => ({ baslik: b.baslik.slice(0, 120), metin: b.metin.trim() }))
    .filter(b => b.metin || b.baslik);
}

/**
 * Dasi'nin şirket belgelerini okuması — 03 §3'ün belge tarafı.
 *
 * Kural KB eşleşmesiyle AYNI: nitelendirme yalnızca gerçek metin örtüşmesine
 * bakar, etiket/şirket sadece sıralamayı iyileştirir. Belge kapsamı sorunun
 * bağlandığı ŞİRKETLE sınırlıdır — soruda şirket seçilmemişse belge okunmaz,
 * çünkü şirkete özel bir belgeden gelen cevabın başka bir şirkete verilmesi
 * hem yanlış hem de Ç8 ihlali olur.
 * Gerçek mimaride bu blok belge parçalarının embedding aramasıyla değişir.
 */
function dokumanEslesmesiBul(s, kullanici, soru) {
  if (!soru.sirket_id) return [];
  if (!sirketErisimVar(s, kullanici, soru.sirket_id)) return [];
  const metin = trLower(soru.metin);
  const disi = new Set(seed.mockEslesmeDisiSozcukler.map(trLower));
  const kelimeler = metin
    .split(/[^\p{L}\p{N}]+/u)
    .filter(w => w.length > 3 && !disi.has(w));

  const bulgular = [];
  for (const d of s.sirketDokumanlari) {
    if (d.sirket_id !== soru.sirket_id) continue;
    // İndekslenmemiş belge (metni çıkarılamamış/işleniyor) kaynak olmaz.
    if (!d.dasi_indeksli || d.durum !== 'hazir') continue;
    for (const [i, b] of (d.bolumler || []).entries()) {
      const havuz = trLower(`${b.baslik} ${b.metin}`);
      let skor = 0;
      for (const w of kelimeler) if (havuz.includes(w)) skor += 1;
      for (const t of (d.tag_id || [])) {
        for (const kk of (seed.mockTagSozlugu[t] || [])) {
          if (metin.includes(trLower(kk))) skor += 2;
        }
      }
      if (skor < 2) continue;
      bulgular.push({
        dokuman: d,
        bolum: b,
        bolum_no: i + 1,
        _metinSkoru: skor,
        // Şirket eşleşmesi zaten şart; ortak etiket yalnızca sıralamaya etki eder.
        _skor: skor + (d.tag_id || []).filter(t => (soru.tag_id || []).includes(t)).length * 3
      });
    }
  }
  return bulgular.sort((a, b) => b._skor - a._skor);
}

/** POST /api/sirketler/birlestir — 13 §2.1 (yalnızca Admin arayüzünde görünür) */
export async function birlestirSirket({ kaynak_id, hedef_id } = {}) {
  await gecikme(260);
  const s = store();
  const kullanici = await getMevcutKullanici();
  if (kullanici.rol !== 'admin') {
    throw new Error('Şirket birleştirme yalnızca Admin yetkisindedir (RACI: Şirket kaydı yönetimi/birleştirme).');
  }
  if (kaynak_id === hedef_id) throw new Error('Kaynak ve hedef şirket aynı olamaz.');
  const kaynak = s.sirketler.find(c => c.id === kaynak_id);
  const hedef = s.sirketler.find(c => c.id === hedef_id);
  if (!kaynak) throw new Error(`Kaynak şirket bulunamadı: ${kaynak_id}`);
  if (!hedef) throw new Error(`Hedef şirket bulunamadı: ${hedef_id}`);

  let tasinan = 0;
  for (const q of s.sorular) if (q.sirket_id === kaynak_id) { q.sirket_id = hedef_id; tasinan++; }
  for (const n of s.knowHowNotlari) if (n.sirket_id === kaynak_id) { n.sirket_id = hedef_id; tasinan++; }
  for (const k of s.kbKayitlari) if (k.sirket_id === kaynak_id) { k.sirket_id = hedef_id; tasinan++; }
  s.sirketler = s.sirketler.filter(c => c.id !== kaynak_id);
  yaz();
  log(`Şirket birleştirildi: ${kaynak.ad} → ${hedef.ad} (${tasinan} kayıt taşındı)`);
  return { hedef, tasinan_kayit: tasinan, silinen: kaynak.ad };
}

// ═══════════════════════════════════════════════════════════════════════════
// ETİKETLER VE TAGGING MOTORU
// ═══════════════════════════════════════════════════════════════════════════

/** GET /api/etiketler — Tag listesi */
export async function getEtiketler({ durum, kategori } = {}) {
  await gecikme(60);
  const s = store();
  return s.etiketler
    .filter(e => (!durum || e.durum === durum) && (!kategori || e.kategori === kategori))
    .map(e => ({
      ...e,
      kullanim: s.sorular.filter(q => (q.tag_id || []).includes(e.id)).length +
                s.kbKayitlari.filter(k => (k.tag_id || []).includes(e.id)).length
    }))
    .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

/** POST /api/etiketler — Tag ekleme (Admin) */
export async function postEtiket({ ad, kategori = 'mevzuat' } = {}) {
  if (!ad || !ad.trim()) throw new Error('Etiket adı boş olamaz.');
  await gecikme(150);
  const s = store();
  const kullanici = await getMevcutKullanici();
  if (!['admin', 'bilgi_uzmani'].includes(kullanici.rol)) {
    throw new Error('Tag taksonomisi yönetimi Bilgi Uzmanı Havuzu ve Admin yetkisindedir (RACI).');
  }
  const normal = ad.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, '-');
  if (s.etiketler.some(e => e.ad === normal)) throw new Error(`Bu etiket zaten var: ${normal}`);
  const e = { id: yeniId('t'), ad: normal, kategori, durum: 'aktif' };
  s.etiketler.push(e);
  yaz();
  log(`Etiket eklendi: ${normal} (${kategori})`);
  return e;
}

/** PATCH /api/etiketler/:id — Tag güncelleme (Admin) */
export async function guncelleEtiket(id, { ad, kategori, durum } = {}) {
  await gecikme(150);
  const s = store();
  const kullanici = await getMevcutKullanici();
  if (!['admin', 'bilgi_uzmani'].includes(kullanici.rol)) {
    throw new Error('Tag taksonomisi yönetimi Bilgi Uzmanı Havuzu ve Admin yetkisindedir (RACI).');
  }
  const e = s.etiketler.find(x => x.id === id);
  if (!e) throw new Error(`Etiket bulunamadı: ${id}`);
  if (ad) e.ad = ad.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, '-');
  if (kategori) e.kategori = kategori;
  if (durum) e.durum = durum;
  yaz();
  log(`Etiket güncellendi: ${e.ad} → ${e.durum}`);
  return e;
}

/**
 * POST /api/etiketler/oner — 13 §2.1
 * Tagging motoru — 03 §4: anahtar kelime sözlüğü tabanlı eşleştirme.
 * Motor bilinçli olarak servis katmanında (UI'da değil) ve tek fonksiyona
 * kapsüllenmiş; hedef mimaride gövdesi embedding tabanlı benzerlikle
 * değiştirilecek, imza ve dönen şekil aynı kalacak.
 */
export async function oneriEtiketler({ metin } = {}) {
  await gecikme(160);
  const s = store();
  if (!metin || !metin.trim()) return [];
  const m = trLower(metin);

  const skorlar = [];
  for (const [tagId, kelimeler] of Object.entries(seed.mockTagSozlugu)) {
    const etiket = s.etiketler.find(e => e.id === tagId && e.durum === 'aktif');
    if (!etiket) continue;
    let skor = 0;
    for (const k of kelimeler) if (m.includes(trLower(k))) skor += 1;
    if (skor > 0) skorlar.push({ ...etiket, skor });
  }
  return skorlar.sort((a, b) => b.skor - a.skor).slice(0, 4);
}

// ═══════════════════════════════════════════════════════════════════════════
// KULLANICILAR VE ROLLER
// ═══════════════════════════════════════════════════════════════════════════

/** GET /api/kullanicilar — 13 §2.1 (FR-22) */
export async function getKullanicilar({ rol, aktif } = {}) {
  await gecikme(80);
  const s = store();
  return s.kullanicilar
    .filter(u => (!rol || u.rol === rol) && (aktif === undefined || u.aktif === aktif))
    .map(u => ({
      ...u,
      soru_sayisi: s.sorular.filter(q => q.soran_id === u.id).length,
      cevap_sayisi: s.cevaplar.filter(c => c.cevaplayan_id === u.id).length,
      mt_oldugu_sirketler: s.sirketler
        .filter(c => sirketMtIdleri(c).includes(u.id)).map(c => c.ad)
    }))
    .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

/** PATCH /api/kullanicilar/:id — 13 §2.1 (FR-22 rol ataması) */
export async function guncelleKullanici(id, { rol, aktif, ekip } = {}) {
  await gecikme(170);
  const s = store();
  const kullanici = await getMevcutKullanici();
  if (kullanici.rol !== 'admin') {
    throw new Error('Rol atama yalnızca Admin yetkisindedir (PRD §3).');
  }
  const u = s.kullanicilar.find(x => x.id === id);
  if (!u) throw new Error(`Kullanıcı bulunamadı: ${id}`);
  if (rol && !['operasyon', 'bilgi_uzmani', 'admin'].includes(rol)) throw new Error(`Geçersiz rol: ${rol}`);
  if (rol) u.rol = rol;
  if (ekip) u.ekip = ekip;
  if (aktif !== undefined) u.aktif = aktif;
  yaz();
  log(`Kullanıcı güncellendi: ${u.ad} → ${u.rol}${u.aktif ? '' : ' (pasif)'}`);
  return u;
}

// ═══════════════════════════════════════════════════════════════════════════
// BÜLTEN
// ═══════════════════════════════════════════════════════════════════════════

/**
 * GET /api/bulten — Haftalık Mevzuat Bülteni kayıtları
 * V29: bülten haftalıktır; her kaydın `tarih` alanı sayının yayımlandığı Pazartesi.
 * 11 §2: MOCK — sabit kayıtlar, gerçek zamanlanmış tarama yok.
 * PRD §4.7: Bülten onay kademesinden geçmez, doğrudan gösterilir.
 * 03 §2 / 07 §3: her kayıt kapak görseliyle (kapak_gorseli_url) gösterilir.
 */
export async function getBulten({ tarih } = {}) {
  await gecikme(110);
  const s = store();
  return s.bulten
    .filter(b => !tarih || b.tarih === tarih)
    .map(b => ({
      ...b,
      icerikler: (b.ilgili_mevzuat_icerik_id || [])
        .map(id => s.mevzuatIcerik.find(mi => mi.id === id))
        .filter(Boolean)
        .map(mi => ({ ...mi, kaynak: s.mevzuatKaynaklar.find(k => k.id === mi.kaynak_id) || null }))
    }))
    .sort((a, b) => String(b.tarih).localeCompare(String(a.tarih))); // 07 §3: en yeni üstte
}

/**
 * 13 §2.2 — EK FONKSİYON (V30)
 * Bülten kaydı artık modal değil KENDİ SAYFASINDA açılıyor (bulten-detay.html).
 * Sayfa; kaydı, aynı haftalık sayıdaki diğer kayıtları ve önceki/sonraki
 * kayıt bağlarını tek çağrıda alır.
 * Backend'de karşılığı: GET /api/bulten/:id
 */
export async function getBultenKaydi(id) {
  await gecikme(90);
  const s = store();
  // Ekranla aynı sıralama: en yeni sayı üstte, sayı içinde giriş sırası korunur.
  const sirali = s.bulten.slice().sort((a, b) =>
    String(b.tarih).localeCompare(String(a.tarih)) || String(a.id).localeCompare(String(b.id)));
  const sira = sirali.findIndex(b => b.id === id);
  if (sira === -1) return null;

  const zenginlestir = b => ({
    ...b,
    icerikler: (b.ilgili_mevzuat_icerik_id || [])
      .map(mid => s.mevzuatIcerik.find(mi => mi.id === mid))
      .filter(Boolean)
      .map(mi => ({ ...mi, kaynak: s.mevzuatKaynaklar.find(k => k.id === mi.kaynak_id) || null }))
  });
  const ozet = b => ({ id: b.id, tarih: b.tarih, ozet: b.ozet, kapak_gorseli_url: b.kapak_gorseli_url });

  const kayit = sirali[sira];
  return {
    ...zenginlestir(kayit),
    // Aynı Pazartesi sayısındaki diğer kayıtlar
    ayniSayi: sirali.filter(b => b.tarih === kayit.tarih && b.id !== kayit.id).map(ozet),
    sayidakiSira: sirali.filter(b => b.tarih === kayit.tarih).findIndex(b => b.id === id) + 1,
    sayidakiToplam: sirali.filter(b => b.tarih === kayit.tarih).length,
    onceki: sira > 0 ? ozet(sirali[sira - 1]) : null,
    sonraki: sira < sirali.length - 1 ? ozet(sirali[sira + 1]) : null
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// METRİKLER
// ═══════════════════════════════════════════════════════════════════════════

/**
 * GET /api/metrikler — Metrik paneli (genel + Bilgi Uzmanı bazlı)
 * 11 §2: MOCK — ama sabit uydurma sayı DEĞİL, mevcut veriden hesaplanır.
 * FR-14: soru hacmi, çözüm oranı, eskalasyon oranı.
 * FR-14b: Bilgi Uzmanı bazlı ortalama cevaplama süresi ve cevap sayısı.
 */
export async function getMetrikler() {
  await gecikme(150);
  const s = store();
  const sorular = s.sorular;
  const toplam = sorular.length;
  const cozuldu = sorular.filter(q => ['cozuldu', 'otomatik_cevaplandi'].includes(q.durum)).length;
  const eskale = sorular.filter(q => q.durum === 'eskale_edildi').length;

  // Kuzey Yıldızı (Vizyon §5): hiçbir insana ulaşmadan çözülen oran.
  // = otomatik/derin araştırma cevabıyla çözülmüş, uzman cevabı olmayan sorular
  const insansizCozuldu = sorular.filter(q => {
    if (!['cozuldu', 'otomatik_cevaplandi'].includes(q.durum)) return false;
    const cevaplar = s.cevaplar.filter(c => c.soru_id === q.id);
    return cevaplar.length > 0 && !cevaplar.some(c => c.tip === 'uzman');
  }).length;

  // FR-14b — uzman bazlı istatistik
  const uzmanlar = s.kullanicilar.filter(u => u.rol === 'bilgi_uzmani').map(u => {
    const cevaplari = s.cevaplar.filter(c => c.cevaplayan_id === u.id && c.tip === 'uzman');
    const sureler = [];
    for (const c of cevaplari) {
      const q = sorular.find(x => x.id === c.soru_id);
      if (!q) continue;
      const bas = zaman(q.eskalasyon_tarihi || q.created_at);
      const bit = zaman(c.created_at);
      if (bas && bit && bit > bas) sureler.push((bit - bas) / 36e5);
    }
    return {
      id: u.id,
      ad: u.ad,
      cevap_sayisi: cevaplari.length,
      ortalama_cevaplama_saati: sureler.length
        ? Math.round((sureler.reduce((a, b) => a + b, 0) / sureler.length) * 10) / 10
        : null,
      dogruladigi_cevap: s.cevaplar.filter(c => c.verified_by === u.id).length
    };
  });

  // Flag kapanma süresi (05 §5)
  const kapananFlaglar = s.flaglar.filter(f => ['guncellendi', 'kapandi'].includes(f.durum) && f.guncelleme_tarihi);
  const flagSureleri = kapananFlaglar.map(f => (zaman(f.guncelleme_tarihi) - zaman(f.tarih)) / 36e5).filter(x => x > 0);

  const oran = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);

  return {
    genel: {
      soru_hacmi: toplam,
      cozuldu, eskale,
      // V43: 'acik' sayacı kaldırıldı — soru artık ya çözülmüş sayılır
      // (Dasi veya uzman cevabıyla) ya da havuzda bekler. cozuldu + eskale
      // = soru_hacmi olduğu için ayrı bir üçüncü sayaç kalmadı.
      cozum_orani: oran(cozuldu, toplam),
      eskalasyon_orani: oran(eskale, toplam),
      otomatik_cozum_orani: oran(insansizCozuldu, toplam)   // Kuzey Yıldızı
    },
    // V44: onay kademesi kalktığı için "onay bekliyor / reddedildi" sayaçları da
    // kalktı. Bilgi Bankası'ndaki her kayıt yayında; anlamlı ikinci sayaç,
    // kaynağa bağlı kayıt oranı.
    kb: {
      kayit: s.kbKayitlari.length,
      kaynakli: s.kbKayitlari.filter(k => k.kaynak_mevzuat_id).length,
      surumlenen: s.kbKayitlari.filter(k => (k.surum_gecmisi || []).length).length
    },
    flag: {
      acik: s.flaglar.filter(f => f.durum === 'acik').length,
      inceleniyor: s.flaglar.filter(f => f.durum === 'inceleniyor').length,
      kapandi: kapananFlaglar.length,
      ortalama_kapanma_saati: flagSureleri.length
        ? Math.round((flagSureleri.reduce((a, b) => a + b, 0) / flagSureleri.length) * 10) / 10
        : null
    },
    bulten: {
      kayit_sayisi: s.bulten.length,
      gun_sayisi: new Set(s.bulten.map(b => b.tarih)).size
    },
    uzmanlar,
    etiket_dagilimi: s.etiketler
      .map(e => ({
        ad: e.ad,
        sayi: sorular.filter(q => (q.tag_id || []).includes(e.id)).length +
              s.kbKayitlari.filter(k => (k.tag_id || []).includes(e.id)).length
      }))
      .filter(x => x.sayi > 0)
      .sort((a, b) => b.sayi - a.sayi)
      .slice(0, 8),
    // 11 §2 dürüstlük notu — panelde görünür şekilde gösterilir
    _not: 'Sayılar prototip mock verisinden hesaplanmıştır; gerçek kullanım verisi değildir.'
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// MEVZUAT KAYNAKLARI (Ayarlar ekranı — salt okunur)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 13 §2.2 — İKİNCİ TUR EK FONKSİYON (onaylandı, bkz. NOTLAR.md V24)
 * Ayarlar ekranında (FR-23) mevzuat kaynak kataloğunu salt-okur göstermek için gerekti.
 * Backend'de karşılığı: GET /api/mevzuat-kaynaklar
 */
export async function getMevzuatKaynaklar() {
  await gecikme(60);
  const s = store();
  return s.mevzuatKaynaklar.slice().sort((a, b) => a.oncelik - b.oncelik || a.ad.localeCompare(b.ad, 'tr'));
}

/**
 * 13 §2.2 — EK FONKSİYON (V25)
 * KB kaydı bir mevzuat İÇERİĞİNE bağlanabilir (bkz. postKBKaydi).
 * Seçim listesi için içerik kataloğu gerekli.
 * Backend'de karşılığı: GET /api/mevzuat-icerik?durum=
 */
export async function getMevzuatIcerikleri({ durum } = {}) {
  await gecikme(60);
  const s = store();
  return s.mevzuatIcerik
    .filter(mi => !durum || mi.durum === durum)
    .map(mi => ({ ...mi, kaynak: s.mevzuatKaynaklar.find(k => k.id === mi.kaynak_id) || null }))
    .sort((a, b) => String(b.yayim_degisiklik_tarihi || '').localeCompare(String(a.yayim_degisiklik_tarihi || '')));
}

// ═══════════════════════════════════════════════════════════════════════════
// SIDEBAR SAYAÇLARI
// 13 §2.1 notu: ayrı getSayaclar() endpoint'i EKLENMEDİ — mevcut fonksiyonların
// uzunluğundan türetilir. Gerçek backend'de tek endpoint'e indirilmelidir.
// ═══════════════════════════════════════════════════════════════════════════

export async function getSayaclar() {
  // V44: 'dogrulama' sayacı kaldırıldı — onay kuyruğu diye bir ekran yok.
  const [havuz, flaglar, bulten] = await Promise.all([
    getHavuz(), getFlagListesi({ durum: 'acik' }), getBulten()
  ]);
  const bugun = bulten.length ? bulten[0].tarih : null;
  return {
    havuz: havuz.length,
    raporlanan: flaglar.length,
    bulten: bugun ? bulten.filter(b => b.tarih === bugun).length : 0
  };
}
