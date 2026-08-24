// mock-data.js — Datassist Bilgi Bankası, prototip örnek veri seti
// Kaynak: iskanunu.com (Datassist'in kendi mevzuat yayını) — içerikler kendi
// cümlelerimizle özetlenmiştir, birebir kopya değildir.
// Bu dosya SADECE api-client.js tarafından okunur/yazılır (bkz. 13-api-sozlesmesi.md).

// ---------- KULLANICILAR ----------
export const mockKullanicilar = [
  { id: "u1", ad: "Ayşe Demir", email: "ayse.demir@datassist.com.tr", rol: "operasyon", ekip: "operasyon", aktif: true },
  { id: "u2", ad: "Ecmel Kaya", email: "ecmel.kaya@datassist.com.tr", rol: "operasyon", ekip: "operasyon", aktif: true },
  { id: "u3", ad: "Göksel Bey", email: "goksel@datassist.com.tr", rol: "bilgi_uzmani", ekip: "operasyon", aktif: true },
  { id: "u4", ad: "Tuğçe Kulaksız", email: "tugce.kulaksiz@datassist.com.tr", rol: "bilgi_uzmani", ekip: "operasyon", aktif: true },
  { id: "u5", ad: "Ömer", email: "omer@datassist.com.tr", rol: "admin", ekip: "urun", aktif: true }
];

// ---------- ŞİRKETLER ----------
export const mockSirketler = [
  { id: "s1", ad: "Ergene Tekstil", mt_id: "u1", ogy_id: "u5", durum: "onayli" },
  { id: "s2", ad: "Işıldak Lojistik", mt_id: "u2", ogy_id: "u5", durum: "onayli" },
  { id: "s3", ad: "Kaya Otomotiv", mt_id: "u1", ogy_id: "u5", durum: "onayli" }
];

// ---------- ETİKETLER ----------
export const mockEtiketler = [
  { id: "t1", ad: "sgk-bildirimi", kategori: "mevzuat", durum: "aktif" },
  { id: "t2", ad: "resmi-tatil-ucreti", kategori: "mevzuat", durum: "aktif" },
  { id: "t3", ad: "fazla-mesai", kategori: "mevzuat", durum: "aktif" },
  { id: "t4", ad: "ise-iade", kategori: "mevzuat", durum: "aktif" },
  { id: "t5", ad: "kvkk", kategori: "mevzuat", durum: "aktif" },
  { id: "t6", ad: "bes", kategori: "mevzuat", durum: "aktif" },
  { id: "t7", ad: "sgk-tavan", kategori: "mevzuat", durum: "aktif" },
  { id: "t8", ad: "yillik-izin", kategori: "mevzuat", durum: "aktif" },
  { id: "t9", ad: "puantaj", kategori: "surec", durum: "aktif" }
];

// ---------- KB KAYITLARI (onaylı, yayında, verified) ----------
// Gerçek mevzuat sorularından esinlenilmiş, kendi cümlelerimizle özetlenmiş içerik.
export const mockKBKayitlari = [
  {
    id: "kb1",
    baslik: "İşyeri kapanışında SGK bildirimi gerekli mi?",
    icerik: "SGK mevzuatında özel bir \"kapanış bildirgesi\" zorunlu değildir. Ancak çalışanların işten ayrılış bildirgeleri ve son aya ait aylık prim/hizmet belgesi zamanında ve eksiksiz gönderilmelidir. İşyeri dosyası, borç veya eksik bildirim varsa otomatik kapanmaz; kapanış öncesi borç sorgulaması yapılması ve ilgili sosyal güvenlik merkezine bilgilendirme dilekçesi verilmesi önerilir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk1",
    sirket_id: null,
    tag_id: ["t1"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u3",
    onay_tarihi: "2025-11-12"
  },
  {
    id: "kb2",
    baslik: "29 Ekim gibi ulusal bayram günlerinde çalışana ücret nasıl hesaplanır?",
    icerik: "İş Kanunu'nun 47. maddesine göre çalışılmayan ulusal bayram/genel tatil gününde normal günlük ücret tam ödenir. Çalışılırsa buna ek olarak bir günlük ücret daha ödenir — yani toplam iki günlük ücret. Hesaplamada yalnızca çıplak ücret esas alınır, yol/yemek/prim gibi yan haklar dahil edilmez. Sözleşmede hüküm yoksa çalışmak için işçinin onayı gerekir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk2",
    sirket_id: null,
    tag_id: ["t2"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u4",
    onay_tarihi: "2025-10-28"
  },
  {
    id: "kb3",
    baslik: "Fazla mesainin bordroda yanlış gösterilmesi ne gibi bir risk oluşturur?",
    icerik: "Fazla mesainin ücretin asli unsuru gibi değerlendirilmesi ya da bordroya hiç yansıtılmaması, sonradan açılan işçilik alacağı davalarında işveren aleyhine ciddi bir risk oluşturur. Fazla mesai bedelinin bordroda ayrı bir kalem olarak, dönemsel ve tutarlı şekilde gösterilmesi gerekir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk3",
    sirket_id: null,
    tag_id: ["t3"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u3",
    onay_tarihi: "2026-07-28"
  },
  {
    id: "kb4",
    baslik: "Arabuluculuk tutanağına rağmen işe iade davası açılabilir mi?",
    icerik: "Kural olarak arabuluculukta varılan ve tutanağa bağlanan anlaşma taraflar için bağlayıcıdır; konusu işe iade olan bir anlaşmadan sonra yeniden dava açılması genellikle mümkün değildir. İrade sakatlığı gibi istisnai durumlar somut olay bazında ayrıca değerlendirilmelidir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk4",
    sirket_id: null,
    tag_id: ["t4"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u4",
    onay_tarihi: "2026-07-28"
  },
  {
    id: "kb5",
    baslik: "İşyerinde güvenlik kamerası kullanımı KVKK açısından nelere dikkat edilmeli?",
    icerik: "Kamera görüntüleri kişisel veri sayılır. Kayıt alanı orantılı belirlenmeli (dinlenme alanı gibi mahremiyet gerektiren yerler dışında tutulmalı), çalışanlar bilgilendirilmeli ve aydınlatma metni sağlanmalıdır. Görüntülerin saklama süresi ve erişim yetkisi de net tanımlanmalıdır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk5",
    sirket_id: null,
    tag_id: ["t5"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u3",
    onay_tarihi: "2026-07-28"
  },
  {
    id: "kb6",
    baslik: "18 yaşından küçük sigortalı çalışanlar otomatik BES'e dahil edilir mi?",
    icerik: "Otomatik BES sistemi belirli bir yaş aralığındaki çalışanlar için işverence uygulanır; 18 yaşından küçük sigortalılar bu kapsamın dışındadır, sisteme dahil edilmeleri gerekmez.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk6",
    sirket_id: null,
    tag_id: ["t6"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u4",
    onay_tarihi: "2025-10-09"
  },
  {
    id: "kb7",
    baslik: "SGK prime esas kazanç tavanını aşan ödemeler bordroya nasıl yansıtılmalı?",
    icerik: "Tavanı aşan kısım için SGK primi kesilmez, ancak gelir vergisi matrahına dahil edilmeye devam eder. Bordroda brüt ücretin tavanı aşan kısmı ayrıştırılarak, prim ve vergi matrahlarının doğru hesaplandığından emin olunmalıdır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk7",
    sirket_id: null,
    tag_id: ["t7"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u3",
    onay_tarihi: "2025-09-24"
  },
  {
    id: "kb8",
    baslik: "Yıllık izin kullanımında nelere dikkat edilmeli?",
    icerik: "İzin, çalışanın kıdemine göre belirlenen asgari sürelerin altında kullandırılamaz. İzin talebi yazılı alınmalı, izin kaydı tutulmalı; iş sözleşmesi sona erdiğinde kullanılmayan izin ücrete dönüştürülmelidir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk8",
    sirket_id: null,
    tag_id: ["t8"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u4",
    onay_tarihi: "2025-07-08"
  }
];

// ---------- ÖRNEK SORULAR (farklı durumlarda, demo akışı için) ----------
export const mockSorular = [
  {
    id: "q1",
    metin: "Işıldak Lojistik'te bir çalışanın doğum izni sonrası bordrosunda SGK eksik gün kodu ne olmalı?",
    soran_id: "u2",
    sirket_id: "s2",
    tag_id: ["t1"],
    durum: "eskale_edildi", // demo: ortak havuzda bekliyor
    created_at: "2026-08-18"
  },
  {
    id: "q2",
    metin: "Ergene Tekstil'de 29 Ekim'de çalışan mavi yaka personele nasıl ücret ödeyeceğiz?",
    soran_id: "u1",
    sirket_id: "s1",
    tag_id: ["t2"],
    durum: "cozuldu", // demo: otomatik cevapla çözüldü
    created_at: "2026-08-15"
  }
];

export const mockCevaplar = [
  {
    id: "c1",
    soru_id: "q2",
    tip: "otomatik",
    metin: "kb2 numaralı KB kaydına göre: normal günlük ücrete ek bir günlük ücret daha ödenir (toplam 2 günlük ücret).",
    cevaplayan_id: null,
    referanslar: ["kb2"],
    ekler: [],
    verified: true,
    verified_by: null,
    created_at: "2026-08-15"
  }
];

// ---------- KNOW-HOW NOTLARI (şirket özel, tribal knowledge örneği) ----------
export const mockKnowHowNotlari = [
  {
    id: "kh1",
    sirket_id: "s2",
    metin: "Işıldak Lojistik puantajını her ayın 25'inde gönderir. Gecikme olursa muhasebe sorumlusu Merve Hanım aranmalı.",
    yazan_id: "u2",
    durum: "yayinda"
  },
  {
    id: "kh2",
    sirket_id: "s1",
    metin: "Ergene Tekstil'de mavi yaka personel için ihbar öneli, standart sürelerden farklı olarak firma dosyasında ayrıca kayıtlıdır.",
    yazan_id: "u1",
    durum: "yayinda"
  }
];

// ---------- HAFTALIK BÜLTEN (mock — gerçek scraper yerine sabit örnek) ----------
export const mockBulten = [
  { id: "b1", tarih: "2026-07-27", ozet: "Fazla mesainin ücret niteliği ve işveren açısından bordro riski üzerine yeni bir değerlendirme yayınlandı.", kapak_gorseli_url: "/assets/bulten/fazla-mesai.jpg", ilgili_mevzuat_icerik_id: ["mk3"] },
  { id: "b2", tarih: "2026-07-27", ozet: "Arabuluculuk tutanağı sonrası işe iade davası açılabilirliği netleşti.", kapak_gorseli_url: "/assets/bulten/ise-iade.jpg", ilgili_mevzuat_icerik_id: ["mk4"] },
  { id: "b3", tarih: "2026-07-27", ozet: "İşyerlerinde güvenlik kamerası kullanımına dair KVKK uyarıları güncellendi.", kapak_gorseli_url: "/assets/bulten/guvenlik-kamerasi.jpg", ilgili_mevzuat_icerik_id: ["mk5"] }
];
