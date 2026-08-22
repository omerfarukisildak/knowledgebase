// mock-data.js — Datassist Bilgi Bankası, prototip örnek veri seti
// Kaynak: iskanunu.com (Datassist'in kendi mevzuat yayını) — içerikler kendi
// cümlelerimizle özetlenmiştir, birebir kopya değildir.
//
// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  BU DOSYA SADECE api-client.js TARAFINDAN OKUNUR/YAZILIR.                ║
// ║  Hiçbir .html veya sayfa script'i bu dosyayı import ETMEZ.               ║
// ║  (bkz. 13-api-sozlesmesi.md §1 "Kural", 12-build-plani.md "Kritik kural")║
// ╚══════════════════════════════════════════════════════════════════════════╝
//
// Veri modeli: 03-veri-modeli-ve-mimari.md §2 ile birebir uyumlu.
// Orijinal veri seti (15-ornek-veri-seti.md) korunmuştur; 15 §4'ün izin verdiği
// genişletmeler "GENİŞLETME" notuyla işaretlidir.

// ---------- KULLANICILAR ----------
export const mockKullanicilar = [
  { id: "u1", ad: "Ayşe Demir", email: "ayse.demir@datassist.com.tr", rol: "operasyon", ekip: "operasyon", aktif: true },
  { id: "u2", ad: "Ecmel Kaya", email: "ecmel.kaya@datassist.com.tr", rol: "operasyon", ekip: "operasyon", aktif: true },
  { id: "u3", ad: "Göksel Bey", email: "goksel@datassist.com.tr", rol: "bilgi_uzmani", ekip: "operasyon", aktif: true },
  { id: "u4", ad: "Tuğçe Kulaksız", email: "tugce.kulaksiz@datassist.com.tr", rol: "bilgi_uzmani", ekip: "operasyon", aktif: true },
  { id: "u5", ad: "Ömer", email: "omer@datassist.com.tr", rol: "admin", ekip: "urun", aktif: true },
  // GENİŞLETME (V9): Kullanıcılar ekranının (FR-22) dolu görünmesi için
  { id: "u6", ad: "Selin Aydın", email: "selin.aydin@datassist.com.tr", rol: "operasyon", ekip: "urun", aktif: true },
  { id: "u7", ad: "Burak Şen", email: "burak.sen@datassist.com.tr", rol: "operasyon", ekip: "yazilim", aktif: false }
];

// ---------- ŞİRKETLER ----------
export const mockSirketler = [
  { id: "s1", ad: "Yılmaz Tekstil", mt_id: "u1", ogy_id: "u5", durum: "onayli" },
  { id: "s2", ad: "Işıldak Lojistik", mt_id: "u2", ogy_id: "u5", durum: "onayli" },
  { id: "s3", ad: "Kaya Otomotiv", mt_id: "u1", ogy_id: "u5", durum: "onayli" },
  // GENİŞLETME (V9): Admin'in "birleştir" aksiyonunu (birlestirSirket) demo
  // edebilmesi için bilinçli olarak mükerrer görünümlü bir kayıt + onay bekleyen bir kayıt
  { id: "s4", ad: "Işıldak Lojistik A.Ş.", mt_id: "u2", ogy_id: "u5", durum: "onay_bekliyor" },
  { id: "s5", ad: "Demir İnşaat", mt_id: "u6", ogy_id: "u5", durum: "onayli" }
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
  { id: "t9", ad: "puantaj", kategori: "surec", durum: "aktif" },
  // GENİŞLETME (V9): hackathon-sprint-plani.md "10-15 tag" hedefi
  { id: "t10", ad: "kidem-tazminati", kategori: "mevzuat", durum: "aktif" },
  { id: "t11", ad: "ihbar-oneli", kategori: "mevzuat", durum: "aktif" },
  { id: "t12", ad: "asgari-ucret", kategori: "mevzuat", durum: "aktif" },
  { id: "t13", ad: "dogum-izni", kategori: "mevzuat", durum: "aktif" },
  { id: "t14", ad: "bordro-kontrol", kategori: "surec", durum: "aktif" },
  { id: "t15", ad: "destek-talebi", kategori: "destek", durum: "pasif" }
];

// ---------- MEVZUAT KAYNAKLARI ----------
// GENİŞLETME (V14): 03-veri-modeli-ve-mimari.md §5'teki A-K kataloğundan
// temsili bir alt küme. Derin Araştırma'nın (mock) "taradığı" sabit liste.
// oncelik: 1=resmi mevzuat, 2=kurum duyurusu, 3=içtihat, 4=özel kaynak (§5, K kuralı 1)
export const mockMevzuatKaynaklar = [
  { id: "mkay1", ad: "Resmî Gazete", url: "https://www.resmigazete.gov.tr", bolum: "A", tur: "resmi", oncelik: 1, guncelleme_sikligi: "gunluk", aktif: true },
  { id: "mkay2", ad: "Mevzuat Bilgi Sistemi", url: "https://www.mevzuat.gov.tr", bolum: "A", tur: "resmi", oncelik: 1, guncelleme_sikligi: "gunluk", aktif: true },
  { id: "mkay3", ad: "Sosyal Güvenlik Kurumu (SGK)", url: "https://www.sgk.gov.tr", bolum: "D", tur: "kurum_duyurusu", oncelik: 2, guncelleme_sikligi: "gunluk", aktif: true },
  { id: "mkay4", ad: "Gelir İdaresi Başkanlığı (GİB)", url: "https://www.gib.gov.tr", bolum: "E", tur: "kurum_duyurusu", oncelik: 2, guncelleme_sikligi: "gunluk", aktif: true },
  { id: "mkay5", ad: "Çalışma ve Sosyal Güvenlik Bakanlığı", url: "https://www.csgb.gov.tr", bolum: "A", tur: "kurum_duyurusu", oncelik: 2, guncelleme_sikligi: "haftalik", aktif: true },
  { id: "mkay6", ad: "Yargıtay Karar Arama", url: "https://karararama.yargitay.gov.tr", bolum: "H", tur: "ictihat", oncelik: 3, guncelleme_sikligi: "haftalik", aktif: true },
  { id: "mkay7", ad: "KVKK", url: "https://www.kvkk.gov.tr", bolum: "I", tur: "kurum_duyurusu", oncelik: 2, guncelleme_sikligi: "haftalik", aktif: true },
  { id: "mkay8", ad: "iskanunu.com", url: "https://www.iskanunu.com", bolum: "J", tur: "ozel_kaynak", oncelik: 4, guncelleme_sikligi: "gunluk", aktif: true }
];

// ---------- MEVZUAT İÇERİKLERİ ----------
// GENİŞLETME (V5): mockKBKayitlari.kaynak_mevzuat_id ve mockBulten.ilgili_mevzuat_icerik_id
// alanları mk1..mk8'e işaret ediyordu ama bu dizi dosyada yoktu — kırık referanslar.
// Şema: 03-veri-modeli-ve-mimari.md §2 (gorsel_url alanı dahil).
export const mockMevzuatIcerik = [
  { id: "mk1", kaynak_id: "mkay3", baslik: "İşyeri kapanışında SGK bildirim yükümlülükleri", icerik: "İşyeri dosyasının kapatılması sürecinde işten ayrılış bildirgeleri ve son aya ait aylık prim/hizmet belgesinin zamanında verilmesi esastır.", url: "https://www.iskanunu.com/sizin-sorduklariniz/isyeri-kapanisinda-sgk-bildirimi", gorsel_url: "assets/bulten/sgk-tavan.jpg", erisim_tarihi: "2025-11-11", yayim_degisiklik_tarihi: "2025-11-11", versiyon: "1", durum: "onaylandi" },
  { id: "mk2", kaynak_id: "mkay2", baslik: "İş Kanunu m.47 — ulusal bayram ve genel tatil ücreti", icerik: "Çalışılmayan genel tatil gününde günlük ücret tam ödenir; çalışılması hâlinde bir günlük ücret daha ödenir.", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4857", gorsel_url: "assets/bulten/yillik-izin.jpg", erisim_tarihi: "2025-10-27", yayim_degisiklik_tarihi: "2025-10-27", versiyon: "1", durum: "onaylandi" },
  { id: "mk3", kaynak_id: "mkay8", baslik: "Fazla mesainin ücret niteliği ve bordro riski", icerik: "Fazla mesainin bordroda ayrı kalem olarak gösterilmemesi, işçilik alacağı davalarında işveren aleyhine risk oluşturur.", url: "https://www.iskanunu.com/fazla-mesai-ucret-niteligi", gorsel_url: "assets/bulten/fazla-mesai.jpg", erisim_tarihi: "2026-07-27", yayim_degisiklik_tarihi: "2026-07-27", versiyon: "1", durum: "onaylandi" },
  { id: "mk4", kaynak_id: "mkay6", baslik: "Arabuluculuk tutanağı ve işe iade davası", icerik: "Arabuluculukta tutanağa bağlanan anlaşma taraflar için bağlayıcıdır; işe iade konulu anlaşmadan sonra yeniden dava açılması kural olarak mümkün değildir.", url: "https://karararama.yargitay.gov.tr", gorsel_url: "assets/bulten/ise-iade.jpg", erisim_tarihi: "2026-07-27", yayim_degisiklik_tarihi: "2026-07-27", versiyon: "1", durum: "onaylandi" },
  { id: "mk5", kaynak_id: "mkay7", baslik: "İşyerinde güvenlik kamerası — KVKK uyarıları", icerik: "Kamera görüntüleri kişisel veridir; kayıt alanı orantılı belirlenmeli, çalışanlar aydınlatma metniyle bilgilendirilmelidir.", url: "https://www.kvkk.gov.tr", gorsel_url: "assets/bulten/guvenlik-kamerasi.jpg", erisim_tarihi: "2026-07-27", yayim_degisiklik_tarihi: "2026-07-27", versiyon: "1", durum: "onaylandi" },
  { id: "mk6", kaynak_id: "mkay3", baslik: "Otomatik BES ve 18 yaş altı sigortalılar", icerik: "Otomatik BES belirli yaş aralığındaki çalışanlara uygulanır; 18 yaş altı sigortalılar kapsam dışındadır.", url: "https://www.sgk.gov.tr", gorsel_url: "assets/bulten/bes-otomatik.jpg", erisim_tarihi: "2025-10-08", yayim_degisiklik_tarihi: "2025-10-08", versiyon: "1", durum: "onaylandi" },
  { id: "mk7", kaynak_id: "mkay3", baslik: "SGK prime esas kazanç tavanı uygulaması", icerik: "Tavanı aşan kısım için SGK primi kesilmez, gelir vergisi matrahına dahil edilmeye devam eder.", url: "https://www.sgk.gov.tr", gorsel_url: "assets/bulten/sgk-tavan.jpg", erisim_tarihi: "2025-09-23", yayim_degisiklik_tarihi: "2025-09-23", versiyon: "1", durum: "onaylandi" },
  { id: "mk8", kaynak_id: "mkay2", baslik: "Yıllık ücretli izin — asgari süreler ve kayıt", icerik: "İzin, kıdeme göre belirlenen asgari sürelerin altında kullandırılamaz; izin kaydı tutulması zorunludur.", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4857", gorsel_url: "assets/bulten/yillik-izin.jpg", erisim_tarihi: "2025-07-07", yayim_degisiklik_tarihi: "2025-07-07", versiyon: "1", durum: "onaylandi" },
  { id: "mk9", kaynak_id: "mkay1", baslik: "2026 yılı asgari ücret tespit kararı", icerik: "Asgari Ücret Tespit Komisyonu kararı Resmî Gazete'de yayımlandı; brüt ve net tutarlar ile işveren maliyeti güncellendi.", url: "https://www.resmigazete.gov.tr", gorsel_url: "assets/bulten/asgari-ucret.jpg", erisim_tarihi: "2026-08-20", yayim_degisiklik_tarihi: "2026-08-20", versiyon: "1", durum: "taslak" },
  { id: "mk10", kaynak_id: "mkay7", baslik: "Çalışan verilerinin işlenmesinde aydınlatma yükümlülüğü", icerik: "İşveren, çalışan kişisel verilerinin işlenme amacını ve saklama süresini aydınlatma metninde açıkça belirtmelidir.", url: "https://www.kvkk.gov.tr", gorsel_url: "assets/bulten/kvkk-genel.jpg", erisim_tarihi: "2026-08-21", yayim_degisiklik_tarihi: "2026-08-21", versiyon: "1", durum: "taslak" }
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
    onay_tarihi: "2025-11-12",
    gizlilik_sinifi: "genel"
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
    onay_tarihi: "2025-10-28",
    gizlilik_sinifi: "genel"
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
    onay_tarihi: "2026-07-28",
    gizlilik_sinifi: "genel"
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
    onay_tarihi: "2026-07-28",
    gizlilik_sinifi: "genel"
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
    onay_tarihi: "2026-07-28",
    gizlilik_sinifi: "genel"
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
    onay_tarihi: "2025-10-09",
    gizlilik_sinifi: "genel"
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
    onay_tarihi: "2025-09-24",
    gizlilik_sinifi: "genel"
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
    onay_tarihi: "2025-07-08",
    gizlilik_sinifi: "genel"
  },
  // GENİŞLETME (V9): Bilgi Bankası ekranının (FR-21) dolu görünmesi için
  {
    id: "kb9",
    baslik: "Kıdem tazminatı hesabında hangi ödemeler dikkate alınır?",
    icerik: "Kıdem tazminatı, giydirilmiş brüt ücret üzerinden hesaplanır: çıplak ücrete ek olarak süreklilik arz eden yol, yemek, ikramiye gibi ödemeler de dahil edilir. Arızi nitelikteki ödemeler hesaba katılmaz. Hesaplanan tutar, ilgili dönemin kıdem tazminatı tavanı ile sınırlıdır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: null,
    sirket_id: null,
    tag_id: ["t10"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u3",
    onay_tarihi: "2026-06-15",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb10",
    baslik: "İhbar öneli süreleri kıdeme göre nasıl belirlenir?",
    icerik: "İş Kanunu m.17 uyarınca ihbar öneli kıdeme bağlıdır: 6 aya kadar 2 hafta, 6 ay–1,5 yıl arası 4 hafta, 1,5–3 yıl arası 6 hafta, 3 yıldan fazla kıdemde 8 haftadır. Bu süreler asgari olup sözleşmeyle artırılabilir, azaltılamaz.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: null,
    sirket_id: null,
    tag_id: ["t11"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u4",
    onay_tarihi: "2026-05-20",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb11",
    baslik: "Işıldak Lojistik puantaj gönderim takvimi ve gecikme prosedürü",
    icerik: "Şirket puantajını her ayın 25'inde iletir. 25'i geçtiğinde bordro kapanışı riske girdiği için muhasebe sorumlusuna doğrudan ulaşılması, ulaşılamazsa MT üzerinden eskalasyon yapılması gerekir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: null,
    sirket_id: "s2",
    tag_id: ["t9", "t14"],
    durum: "yayinda",
    verified: true,
    onaylayan_id: "u3",
    onay_tarihi: "2026-08-01",
    gizlilik_sinifi: "sirkete_ozel"
  },
  // GENİŞLETME (V7): onay kuyruğunun (Doğrulama Kuyruğu ekranı) ilk açılışta
  // dolu gelmesi + 05 §2'nin "kaynak türü onay ihtiyacını değiştirmez" ilkesinin
  // demo edilebilmesi için: biri kullanıcı sorusundan, ikisi scraper'dan türeyen.
  {
    id: "kb12",
    baslik: "Doğum izni sonrası SGK eksik gün kodu nasıl seçilir?",
    icerik: "Doğum izni (analık hâli) nedeniyle çalışılmayan günlerde eksik gün gerekçesi olarak ilgili istirahat/analık kodu bildirilir. Kodun yanlış seçilmesi teşvik kaybına ve idari para cezasına yol açabileceği için, rapor tarihleriyle puantajın birebir örtüşmesi kontrol edilmelidir.",
    kaynak_soru_id: "q1",
    kaynak_mevzuat_id: null,
    sirket_id: "s2",
    tag_id: ["t1", "t13"],
    durum: "onay_bekliyor",
    verified: false,
    onaylayan_id: null,
    onay_tarihi: null,
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "kb13",
    baslik: "2026 yılı asgari ücret tutarları",
    icerik: "Asgari Ücret Tespit Komisyonu kararıyla belirlenen brüt/net asgari ücret ve işveren maliyeti tutarları yayımlandı. Parametre bazlı bir içerik olduğu için dönem/yıl bilgisiyle birlikte versiyonlanmalıdır (bkz. Mimari §5, K kuralı 5).",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk9",
    sirket_id: null,
    tag_id: ["t12"],
    durum: "onay_bekliyor",
    verified: false,
    onaylayan_id: null,
    onay_tarihi: null,
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb14",
    baslik: "Çalışan verilerinde aydınlatma metni yükümlülüğü",
    icerik: "İşveren, çalışan kişisel verilerinin hangi amaçla işlendiğini, kimlere aktarılabileceğini ve saklama süresini aydınlatma metninde açıkça belirtmek zorundadır. Metnin çalışana tebliğ edildiğinin kayıtla ispatlanabilir olması önerilir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk10",
    sirket_id: null,
    tag_id: ["t5"],
    durum: "onay_bekliyor",
    verified: false,
    onaylayan_id: null,
    onay_tarihi: null,
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb15",
    baslik: "Yıllık izin devri sınırsız mıdır?",
    icerik: "Reddedilmiş örnek kayıt — içerik yeterince kaynaklandırılmadığı için onaydan geçmedi.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: null,
    sirket_id: null,
    tag_id: ["t8"],
    durum: "reddedildi",
    verified: false,
    onaylayan_id: "u3",
    onay_tarihi: "2026-08-10",
    gizlilik_sinifi: "genel"
  }
];

// ---------- ÖRNEK SORULAR (farklı durumlarda, demo akışı için) ----------
// NOT (V8): Orijinal iki kaydın tarihleri tarih-only idi; FR-14b (uzman bazlı
// ortalama cevaplama süresi) hesaplanabilsin diye yeni kayıtlar ISO datetime
// kullanır. Tarih-only kayıtlarda saat 09:00 varsayılır (bkz. api-client.js).
export const mockSorular = [
  {
    id: "q1",
    metin: "Işıldak Lojistik'te bir çalışanın doğum izni sonrası bordrosunda SGK eksik gün kodu ne olmalı?",
    soran_id: "u2",
    sirket_id: "s2",
    tag_id: ["t1"],
    durum: "eskale_edildi", // demo: ortak havuzda bekliyor
    created_at: "2026-08-18",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q2",
    metin: "Yılmaz Tekstil'de 29 Ekim'de çalışan mavi yaka personele nasıl ücret ödeyeceğiz?",
    soran_id: "u1",
    sirket_id: "s1",
    tag_id: ["t2"],
    durum: "cozuldu", // demo: otomatik cevapla çözüldü
    created_at: "2026-08-15",
    gizlilik_sinifi: "sirkete_ozel"
  },
  // GENİŞLETME (V9): Sorular ekranı (FR-24) ve metriklerin anlamlı olması için
  {
    id: "q3",
    metin: "Kıdem tazminatı hesabında yol ve yemek yardımı dikkate alınır mı?",
    soran_id: "u1",
    sirket_id: null,
    tag_id: ["t10"],
    durum: "cozuldu",
    created_at: "2026-08-12T10:15:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q4",
    metin: "Kaya Otomotiv'de vardiyalı çalışanın fazla mesai üst sınırı nasıl takip edilmeli?",
    soran_id: "u1",
    sirket_id: "s3",
    tag_id: ["t3", "t9"],
    durum: "eskale_edildi",
    created_at: "2026-08-19T14:40:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q5",
    metin: "Ahmet Yılmaz'ın maaş bordrosunda SGK tavanı aşımı görünüyor, nasıl düzeltilir?",
    soran_id: "u2",
    sirket_id: "s1",
    tag_id: ["t7", "t14"],
    durum: "cozuldu",
    created_at: "2026-08-13T09:20:00",
    gizlilik_sinifi: "kisisel_veri" // V3: maskeleme demo edilebilsin diye bilinçli
  },
  {
    id: "q6",
    metin: "Yeni işe alınan yabancı uyruklu çalışan için çalışma izni süreci nasıl işliyor?",
    soran_id: "u6",
    sirket_id: null,
    tag_id: [],
    durum: "otomatik_cevaplandi",
    created_at: "2026-08-20T11:05:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q7",
    metin: "Demir İnşaat için puantaj şablonu hangi formatta gönderiliyor?",
    soran_id: "u6",
    sirket_id: "s5",
    tag_id: ["t9"],
    durum: "acik",
    created_at: "2026-08-21T16:30:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q8",
    metin: "İhbar öneli içinde yıllık izin kullandırılabilir mi?",
    soran_id: "u1",
    sirket_id: null,
    tag_id: ["t11", "t8"],
    durum: "cozuldu",
    created_at: "2026-08-11T13:00:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q9",
    metin: "Işıldak Lojistik'te asgari ücret desteği hangi aylarda uygulanacak?",
    soran_id: "u2",
    sirket_id: "s2",
    tag_id: ["t12"],
    durum: "eskale_edildi",
    created_at: "2026-08-21T09:45:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q10",
    metin: "Güvenlik kamerası kayıtlarını ne kadar süre saklayabiliriz?",
    soran_id: "u6",
    sirket_id: null,
    tag_id: ["t5"],
    durum: "cozuldu",
    created_at: "2026-08-14T15:10:00",
    gizlilik_sinifi: "genel"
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
  },
  // GENİŞLETME (V8): FR-14b uzman bazlı istatistik hesaplanabilsin diye
  // tip:"uzman" cevaplar, ISO datetime ve cevaplayan_id ile.
  {
    id: "c2",
    soru_id: "q3",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    verified: false,
    verified_by: null,
    created_at: "2026-08-12T10:15:30"
  },
  {
    id: "c3",
    soru_id: "q3",
    tip: "uzman",
    metin: "Kıdem tazminatı giydirilmiş brüt ücret üzerinden hesaplanır. Süreklilik arz eden yol ve yemek yardımı hesaba dahil edilir; arızi ödemeler dahil edilmez. Hesaplanan tutar dönemin kıdem tazminatı tavanını aşamaz.",
    cevaplayan_id: "u3",
    referanslar: ["kb9"],
    ekler: [],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-12T12:05:00"
  },
  {
    id: "c4",
    soru_id: "q5",
    tip: "uzman",
    metin: "Tavanı aşan kısımdan SGK primi kesilmemesi, ancak gelir vergisi matrahına dahil edilmesi gerekir. Bordroda brüt ücretin tavan üstü kısmı ayrıştırılarak düzeltme yapılmalı, ilgili ay için ek bildirge değerlendirilmelidir.",
    cevaplayan_id: "u4",
    referanslar: ["kb7"],
    ekler: ["tavan-kontrol-listesi.xlsx"],
    verified: true,
    verified_by: "u4",
    created_at: "2026-08-13T11:50:00"
  },
  {
    id: "c5",
    soru_id: "q6",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    verified: false,
    verified_by: null,
    created_at: "2026-08-20T11:05:20"
  },
  {
    id: "c6",
    soru_id: "q8",
    tip: "uzman",
    metin: "İhbar öneli içinde yıllık izin kullandırılamaz; ihbar öneli ile yıllık izin süreleri iç içe geçemez. İzin ihbar önelinin dışında kullandırılmalı ya da ücrete dönüştürülmelidir.",
    cevaplayan_id: "u3",
    referanslar: ["kb10", "kb8"],
    ekler: [],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-11T14:30:00"
  },
  {
    id: "c7",
    soru_id: "q10",
    tip: "otomatik",
    metin: "kb5 numaralı KB kaydına göre: saklama süresi ve erişim yetkisi net tanımlanmalıdır; süre, işleme amacıyla orantılı ve gerekli olandan uzun olmamalıdır.",
    cevaplayan_id: null,
    referanslar: ["kb5"],
    ekler: [],
    verified: false,
    verified_by: null,
    created_at: "2026-08-14T15:10:25"
  },
  {
    id: "c8",
    soru_id: "q10",
    tip: "derin_arastirma",
    metin: "KVKK kaynaklarına göre kamera kayıtları için genel kabul gören uygulama, işleme amacının ortadan kalkmasıyla birlikte kaydın silinmesidir. Sektörel uygulamada 1-2 aylık saklama sürelerinin orantılı kabul edildiği görülmektedir; süre şirket bazlı saklama politikasında yazılı olmalıdır.",
    cevaplayan_id: null,
    referanslar: ["mkay7", "mkay2"],
    ekler: [],
    verified: true,
    verified_by: "u4", // Bilgi Uzmanı AI cevabını verified'a yükseltti (FR-7)
    created_at: "2026-08-14T15:12:00"
  }
];

// ---------- GERİBİLDİRİMLER (onay/red işaretleri) ----------
// GENİŞLETME (V6): Şema 03 §2. Orijinal dosyada bu dizi yoktu.
export const mockGeribildirimler = [
  { id: "g1", hedef_tip: "cevap", hedef_id: "c3", kullanici_id: "u1", deger: "onay", tarih: "2026-08-12T13:00:00" },
  { id: "g2", hedef_tip: "cevap", hedef_id: "c8", kullanici_id: "u6", deger: "onay", tarih: "2026-08-14T15:20:00" },
  { id: "g3", hedef_tip: "cevap", hedef_id: "c7", kullanici_id: "u6", deger: "red", tarih: "2026-08-14T15:11:00" },
  { id: "g4", hedef_tip: "kb_kaydi", hedef_id: "kb3", kullanici_id: "u2", deger: "onay", tarih: "2026-08-05T10:00:00" }
];

// ---------- FLAG / RAPOR KAYITLARI ----------
// GENİŞLETME (V6): Şema 03 §2. Raporlanan İçerikler ekranı ilk açılışta dolu gelsin.
export const mockFlaglar = [
  {
    id: "f1",
    hedef_tip: "kb_kaydi",
    hedef_id: "kb7",
    bildiren_id: "u2",
    gerekce: "SGK tavan tutarı 2026 için güncellenmiş olabilir; kayıt hangi döneme ait olduğunu belirtmiyor.",
    durum: "acik",
    guncelleyen_id: null,
    tarih: "2026-08-20T09:30:00"
  },
  {
    id: "f2",
    hedef_tip: "cevap",
    hedef_id: "c1",
    bildiren_id: "u1",
    gerekce: "Cevap yan hakların dahil edilmediğini yazmıyor, eksik kalıyor.",
    durum: "inceleniyor",
    guncelleyen_id: "u3",
    tarih: "2026-08-19T11:00:00"
  },
  {
    id: "f3",
    hedef_tip: "kb_kaydi",
    hedef_id: "kb6",
    bildiren_id: "u6",
    gerekce: "Yaş aralığının tam olarak kaç olduğu yazılmamış.",
    durum: "guncellendi",
    guncelleyen_id: "u4",
    tarih: "2026-08-08T14:00:00"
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
    metin: "Yılmaz Tekstil'de mavi yaka personel için ihbar öneli, standart sürelerden farklı olarak firma dosyasında ayrıca kayıtlıdır.",
    yazan_id: "u1",
    durum: "yayinda"
  },
  // GENİŞLETME (V9): Know-how Notları ekranının (Ç2) çapraz listesi için
  {
    id: "kh3",
    sirket_id: "s3",
    metin: "Kaya Otomotiv vardiya planını ayın 20'sinde kilitler; sonrasında gelen değişiklikler bir sonraki döneme yazılır.",
    yazan_id: "u1",
    durum: "yayinda"
  },
  {
    id: "kh4",
    sirket_id: "s2",
    metin: "Işıldak Lojistik'in İzmir şubesi için ayrı SGK işyeri dosyası var — bildirimler şube bazında ayrı yapılmalı.",
    yazan_id: "u2",
    durum: "yayinda"
  },
  {
    id: "kh5",
    sirket_id: "s5",
    metin: "Demir İnşaat taşeron çalışanlarını ayrı listede iletiyor; bordro öncesi iki listenin birleştirildiği teyit edilmeli.",
    yazan_id: "u6",
    durum: "oneri"
  }
];

// ---------- GÜNLÜK BÜLTEN (mock — gerçek scraper yerine sabit örnek) ----------
export const mockBulten = [
  { id: "b1", tarih: "2026-07-27", ozet: "Fazla mesainin ücret niteliği ve işveren açısından bordro riski üzerine yeni bir değerlendirme yayınlandı.", kapak_gorseli_url: "assets/bulten/fazla-mesai.jpg", ilgili_mevzuat_icerik_id: ["mk3"], gonderim_saati: "09:00" },
  { id: "b2", tarih: "2026-07-27", ozet: "Arabuluculuk tutanağı sonrası işe iade davası açılabilirliği netleşti.", kapak_gorseli_url: "assets/bulten/ise-iade.jpg", ilgili_mevzuat_icerik_id: ["mk4"], gonderim_saati: "09:00" },
  { id: "b3", tarih: "2026-07-27", ozet: "İşyerlerinde güvenlik kamerası kullanımına dair KVKK uyarıları güncellendi.", kapak_gorseli_url: "assets/bulten/guvenlik-kamerasi.jpg", ilgili_mevzuat_icerik_id: ["mk5"], gonderim_saati: "09:00" },
  // GENİŞLETME (V9): Bülten ekranı blog/akış formatında olduğu için (07 §3)
  // en az iki farklı gün ve birkaç kayıt gerekiyor.
  { id: "b4", tarih: "2026-08-20", ozet: "2026 yılı asgari ücret tespit kararı Resmî Gazete'de yayımlandı; brüt/net tutarlar ve işveren maliyeti güncellendi.", kapak_gorseli_url: "assets/bulten/asgari-ucret.jpg", ilgili_mevzuat_icerik_id: ["mk9"], gonderim_saati: "09:00" },
  { id: "b5", tarih: "2026-08-21", ozet: "Çalışan kişisel verilerinde aydınlatma yükümlülüğüne dair KVKK açıklaması yayımlandı.", kapak_gorseli_url: "assets/bulten/kvkk-genel.jpg", ilgili_mevzuat_icerik_id: ["mk10"], gonderim_saati: "09:00" },
  { id: "b6", tarih: "2026-08-22", ozet: "SGK prime esas kazanç tavanının dönemsel takibine dair kurum duyurusu güncellendi.", kapak_gorseli_url: "assets/bulten/sgk-tavan.jpg", ilgili_mevzuat_icerik_id: ["mk7"], gonderim_saati: "09:00" },
  { id: "b7", tarih: "2026-08-22", ozet: "Otomatik BES kapsamındaki yaş aralığına ilişkin uygulama notu yenilendi.", kapak_gorseli_url: "assets/bulten/bes-otomatik.jpg", ilgili_mevzuat_icerik_id: ["mk6"], gonderim_saati: "09:00" },
  { id: "b8", tarih: "2026-08-22", ozet: "Yıllık ücretli izin kayıtlarının tutulmasına dair rehber içerik güncellendi.", kapak_gorseli_url: "assets/bulten/yillik-izin.jpg", ilgili_mevzuat_icerik_id: ["mk8"], gonderim_saati: "09:00" }
];

// ---------- DERİN ARAŞTIRMA — ETİKET → KAYNAK HARİTASI ----------
// GENİŞLETME (V14): 11-prototip-notu §2 "Derin Araştırma: Mock — sabit bir
// kaynak listesinden bulunmuş gibi cevap simülasyonu". RACI'de "Derin Araştırma
// kaynak haritası (etiket → kaynak eşlemesi)" ayrı bir aktivite olarak tanımlı.
export const mockDerinArastirmaHaritasi = {
  t1: ["mkay3", "mkay2", "mkay1"],
  t2: ["mkay2", "mkay1", "mkay8"],
  t3: ["mkay2", "mkay6", "mkay8"],
  t4: ["mkay6", "mkay2"],
  t5: ["mkay7", "mkay2"],
  t6: ["mkay3", "mkay1"],
  t7: ["mkay3", "mkay4"],
  t8: ["mkay2", "mkay5"],
  t10: ["mkay2", "mkay6"],
  t11: ["mkay2", "mkay6"],
  t12: ["mkay1", "mkay5", "mkay3"],
  t13: ["mkay3", "mkay5"],
  _varsayilan: ["mkay1", "mkay2", "mkay5"]
};

// ---------- TAGGING SÖZLÜĞÜ ----------
// 03-veri-modeli-ve-mimari.md §4: "Başlangıç yaklaşımı: anahtar kelime sözlüğü
// tabanlı eşleştirme". Hedef mimaride embedding ile değiştirilebilir olmalı —
// bu yüzden sözlük veri olarak burada, motor api-client.js'te soyutlanmıştır.
// ---------- EŞLEŞTİRMEDE SAYILMAYAN SÖZCÜKLER ----------
// Soru kalıbı ve alan-geneli sözcükler. Bunlar KB kayıtlarının neredeyse
// tamamında geçtiği için "konu aynı mı" sorusuna hiçbir kanıt sunmuyor;
// sayıldıklarında alakasız kayıtlar eşleşmiş gibi görünüyordu (bkz. NOTLAR.md V26).
// Alan terimleri (ücret, izin, vergi, matrah, prim, tavan, bordro, mesai...)
// bilinçli olarak BURADA DEĞİL — onlar ayırt edici sinyaldir.
export const mockEslesmeDisiSozcukler = [
  // soru kalıbı
  'nasıl', 'nedir', 'nelere', 'neler', 'hangi', 'kimler', 'neden', 'niçin',
  'midir', 'mıdır', 'mudur', 'müdür', 'mümkün', 'gerekir', 'gerekli', 'gereken',
  'edilir', 'edilmeli', 'edilmesi', 'yapılır', 'yapılmalı', 'yapılması',
  'olmalı', 'olması', 'hesaplanır', 'hesaplanması', 'gösterilir', 'gösterilmesi',
  'uygulanır', 'uygulanması', 'dikkat', 'durumda', 'durumunda', 'konusunda',
  'hakkında', 'açısından', 'sonrası', 'sonra', 'önce', 'için', 'ancak', 'ayrıca',
  'veya', 'yoksa', 'varsa', 'olan', 'olur',
  // alan geneli (her kayıtta geçer)
  'çalışan', 'çalışanın', 'çalışanlar', 'çalışanların', 'çalışma',
  'personel', 'personelin', 'personele', 'işçi', 'işçinin', 'işveren',
  'şirket', 'şirketin', 'şirkette', 'firma', 'firmanın'
];

export const mockTagSozlugu = {
  t1: ["sgk", "bildirim", "bildirge", "eksik gün", "prim hizmet", "işten ayrılış"],
  t2: ["resmi tatil", "ulusal bayram", "29 ekim", "genel tatil", "bayram ücreti", "tatil ücreti"],
  t3: ["fazla mesai", "fazla çalışma", "mesai", "overtime", "vardiya"],
  t4: ["işe iade", "arabuluculuk", "dava", "tutanak"],
  t5: ["kvkk", "kişisel veri", "kamera", "aydınlatma", "mahremiyet", "gizlilik"],
  t6: ["bes", "bireysel emeklilik", "otomatik katılım"],
  t7: ["tavan", "prime esas kazanç", "pek", "sgk tavanı"],
  t8: ["yıllık izin", "izin", "ücretli izin", "izin devri"],
  t9: ["puantaj", "devam", "çalışma günü", "vardiya planı"],
  t10: ["kıdem", "kıdem tazminatı", "tazminat", "giydirilmiş"],
  t11: ["ihbar", "ihbar öneli", "önel", "bildirim süresi"],
  t12: ["asgari ücret", "asgari", "ücret desteği"],
  t13: ["doğum izni", "analık", "süt izni", "istirahat"],
  t14: ["bordro", "bordro kontrol", "maaş hesabı", "matrah"]
};
