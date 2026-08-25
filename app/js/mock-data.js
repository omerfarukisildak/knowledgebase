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
  { id: "u7", ad: "Burak Şen", email: "burak.sen@datassist.com.tr", rol: "operasyon", ekip: "yazilim", aktif: false },
  // GENİŞLETME (V41): Sorular ekranı üç sayfalık veriyle çalışırken soran
  // çeşitliliği gerekiyordu. Avatar sprite'ının boş kalan 8. gözü bu kullanıcıya.
  { id: "u8", ad: "Merve Aksoy", email: "merve.aksoy@datassist.com.tr", rol: "operasyon", ekip: "operasyon", aktif: true }
];

// ---------- ŞİRKETLER ----------
export const mockSirketler = [
  { id: "s1", ad: "Ergene Tekstil", mt_id: "u1", mt_ids: ["u1", "u2", "u8"], ogy_id: "u5", durum: "onayli" },
  { id: "s2", ad: "Işıldak Lojistik", mt_id: "u2", mt_ids: ["u2", "u6", "u1"], ogy_id: "u5", durum: "onayli" },
  { id: "s3", ad: "Kaya Otomotiv", mt_id: "u1", mt_ids: ["u1", "u6", "u8"], ogy_id: "u5", durum: "onayli" },
  // GENİŞLETME (V9): Admin'in "birleştir" aksiyonunu (birlestirSirket) demo
  // edebilmesi için bilinçli olarak mükerrer görünümlü bir kayıt + onay bekleyen bir kayıt
  { id: "s4", ad: "Işıldak Lojistik A.Ş.", mt_id: "u2", mt_ids: ["u2", "u6"], ogy_id: "u5", durum: "onay_bekliyor" },
  { id: "s5", ad: "Demir İnşaat", mt_id: "u6", mt_ids: ["u6", "u1", "u2"], ogy_id: "u5", durum: "onayli" }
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
  { id: "t15", ad: "destek-talebi", kategori: "destek", durum: "pasif" },
  // GENİŞLETME (V26): iskanunu.com "Sizin Sorduklarınız" içeriklerinden gelen
  // 18 yeni KB kaydının konu başlıkları
  { id: "t16", ad: "fesih", kategori: "mevzuat", durum: "aktif" },
  { id: "t17", ad: "is-sagligi-guvenligi", kategori: "mevzuat", durum: "aktif" },
  { id: "t18", ad: "yapay-zeka", kategori: "mevzuat", durum: "aktif" },
  { id: "t19", ad: "esitlik-ilkesi", kategori: "mevzuat", durum: "aktif" },
  { id: "t20", ad: "arabuluculuk", kategori: "mevzuat", durum: "aktif" },
  { id: "t21", ad: "kismi-zamanli-calisma", kategori: "mevzuat", durum: "aktif" },
  { id: "t22", ad: "gelir-vergisi", kategori: "mevzuat", durum: "aktif" },
  { id: "t23", ad: "istirahat-raporu", kategori: "mevzuat", durum: "aktif" },
  { id: "t24", ad: "genc-isci", kategori: "mevzuat", durum: "aktif" },
  { id: "t25", ad: "bayram-yardimi", kategori: "mevzuat", durum: "aktif" },
  { id: "t26", ad: "isten-cikis-kodu", kategori: "surec", durum: "aktif" },
  { id: "t27", ad: "hafta-tatili", kategori: "mevzuat", durum: "aktif" }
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
  { id: "mk10", kaynak_id: "mkay7", baslik: "Çalışan verilerinin işlenmesinde aydınlatma yükümlülüğü", icerik: "İşveren, çalışan kişisel verilerinin işlenme amacını ve saklama süresini aydınlatma metninde açıkça belirtmelidir.", url: "https://www.kvkk.gov.tr", gorsel_url: "assets/bulten/kvkk-genel.jpg", erisim_tarihi: "2026-08-21", yayim_degisiklik_tarihi: "2026-08-21", versiyon: "1", durum: "taslak" },
  // GENİŞLETME (V25): Bilgi Bankası kayıtları kaynağa dayanır. Kaynağı olmayan
  // üç KB kaydının dayanağı olarak eklendi.
  { id: "mk11", kaynak_id: "mkay3", baslik: "Analık hâli ve eksik gün gerekçe kodları", icerik: "Analık hâli nedeniyle çalışılmayan günler, aylık prim/hizmet belgesinde ilgili istirahat/analık eksik gün koduyla bildirilir; kodun rapor tarihleriyle örtüşmesi esastır.", url: "https://www.sgk.gov.tr", gorsel_url: "assets/bulten/sgk-tavan.jpg", erisim_tarihi: "2026-08-19", yayim_degisiklik_tarihi: "2026-08-19", versiyon: "1", durum: "taslak" },
  { id: "mk12", kaynak_id: "mkay2", baslik: "1475 sayılı Kanun m.14 — kıdem tazminatı ve giydirilmiş ücret", icerik: "Kıdem tazminatı, çıplak ücrete süreklilik arz eden yan hakların eklenmesiyle bulunan giydirilmiş brüt ücret üzerinden hesaplanır; tutar dönemin kıdem tazminatı tavanıyla sınırlıdır.", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=1475", gorsel_url: "assets/bulten/asgari-ucret.jpg", erisim_tarihi: "2026-06-14", yayim_degisiklik_tarihi: "2026-06-14", versiyon: "1", durum: "onaylandi" },
  { id: "mk13", kaynak_id: "mkay2", baslik: "İş Kanunu m.17 — ihbar öneli süreleri", icerik: "Bildirim süreleri kıdeme göre iki, dört, altı ve sekiz hafta olarak belirlenmiştir; bu süreler asgari olup sözleşmeyle artırılabilir, azaltılamaz.", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4857", gorsel_url: "assets/bulten/yillik-izin.jpg", erisim_tarihi: "2026-05-19", yayim_degisiklik_tarihi: "2026-05-19", versiyon: "1", durum: "onaylandi" },
  // GENİŞLETME (V26): iskanunu.com "Sizin Sorduklarınız" köşesinden alınan içerikler.
  // Özetler kendi cümlelerimizle yazılmıştır, birebir kopya değildir (bkz. dosya başlığı).
  { id: "mk14", kaynak_id: "mkay8", baslik: "1 Mayıs Cuma gününe denk geldiğinde takip eden Cumartesi", icerik: "2429 sayılı Kanun, Cuma akşamı sona eren genel tatili takip eden Cumartesi gününün tatil yapılacağını düzenler; hükmün amacı, Cumartesi öğlene kadar çalışılan dönemde kesintisiz dinlenme sağlamaktı.", url: "https://iskanunu.com/sizin-sorduklariniz/1-mayis-2026-cuma-gunune-denk-geliyor-2-mayis-cumartesi-genel-tatil-sayilir-mi/", gorsel_url: "assets/bulten/yillik-izin.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2026-04-29", versiyon: "1", durum: "onaylandi" },
  { id: "mk15", kaynak_id: "mkay8", baslik: "İşyerinde üretken yapay zekâ kullanımı ve KVKK rehberleri", icerik: "KVKK, üretken yapay zekâ sistemlerinin kullanım alanları ve kişisel veri işleme boyutuna ilişkin rehberler yayımladı; işyerinde bu araçların kullanımı verimlilik sağlarken gizlilik ve kişisel veri riskleri doğurur.", url: "https://iskanunu.com/sizin-sorduklariniz/calisanin-chatgpt-kullanmasi-isten-cikarma-nedeni-olur-mu/", gorsel_url: "assets/bulten/kvkk-genel.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2026-04-09", versiyon: "1", durum: "onaylandi" },
  { id: "mk16", kaynak_id: "mkay8", baslik: "İş Kanunu m.5 — işverenin eşit davranma borcu", icerik: "İş ilişkisinde dil, ırk, cinsiyet, siyasi düşünce, felsefi inanç ve din gibi sebeplere dayanarak ayrım yapılamaz; benzer nitelikte iş yapan çalışanlar arasında geçerli bir sebep olmadan farklı uygulama, eşit davranma borcunun ihlali sayılabilir.", url: "https://iskanunu.com/sizin-sorduklariniz/butce-doneminde-esitlik-ilkesine-dikkat/", gorsel_url: "assets/bulten/asgari-ucret.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-11-04", versiyon: "1", durum: "onaylandi" },
  { id: "mk17", kaynak_id: "mkay8", baslik: "AYM kararı — işe iade arabuluculuğunda birlikte katılım şartının iptali", icerik: "7036 sayılı Kanun m.3/15'te yer alan, işe iade arabuluculuğunda asıl ve alt işverenin birlikte katılması ve iradelerinin uyuşması şartı Anayasa Mahkemesi kararıyla iptal edildi; karar 17 Ekim 2025 tarihli Resmî Gazete'de yayımlandı.", url: "https://iskanunu.com/sizin-sorduklariniz/ise-iade-talebinde-asil-isveren-ve-alt-isveren-sorumlulugu/", gorsel_url: "assets/bulten/ise-iade.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-11-04", versiyon: "1", durum: "onaylandi" },
  { id: "mk18", kaynak_id: "mkay8", baslik: "Kısmi süreliden tam süreliye geçişte SGK bildirim güncellemesi", icerik: "Geçişte işten çıkış ve yeniden giriş işlemi yapılmaz; SGK işe giriş bildirgesi güncelleme ekranından kısmi süreli çalışma işareti kaldırılarak bildirge güncellenir.", url: "https://iskanunu.com/sizin-sorduklariniz/kismi-zamanli-calismadan-tam-zamanli-calismaya-geciste-yasal-bildirimler/", gorsel_url: "assets/bulten/sgk-tavan.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-10-27", versiyon: "1", durum: "onaylandi" },
  { id: "mk19", kaynak_id: "mkay8", baslik: "İş Kanunu m.53 — yıllık ücretli izin süreleri ve diğer izin türleri", icerik: "Yıllık ücretli izin, bir yıllık kıdemi tamamlayan işçiye kıdemine göre 14, 20 ve 26 gün olarak verilir; bu süreler asgari olup sözleşmeyle artırılabilir.", url: "https://iskanunu.com/sizin-sorduklariniz/ucretli-ve-ucretsiz-izin-turleri-nelerdir/", gorsel_url: "assets/bulten/yillik-izin.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-10-14", versiyon: "1", durum: "onaylandi" },
  { id: "mk20", kaynak_id: "mkay8", baslik: "İş Kanunu m.25/I-b — sağlık sebebiyle haklı nedenle fesih", icerik: "İşçinin hastalık, kaza veya gebelik nedeniyle devamsızlığı, kıdemine göre belirlenen ihbar süresini altı hafta aştığında işverene bildirimsiz fesih hakkı doğar.", url: "https://iskanunu.com/sizin-sorduklariniz/isveren-saglik-sebebiyle-isciyi-isten-cikartabilir-mi/", gorsel_url: "assets/bulten/yillik-izin.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-10-08", versiyon: "1", durum: "onaylandi" },
  { id: "mk21", kaynak_id: "mkay8", baslik: "Orta Vadeli Program ve Tamamlayıcı Emeklilik Sistemi (TES)", icerik: "TES, Orta Vadeli Programda yol haritası olarak yer aldı; henüz yasal düzenleme yapılmadığı için katkı oranları ve işleyişe dair ayrıntılar beklenti düzeyindedir.", url: "https://iskanunu.com/sizin-sorduklariniz/tamamlayici-emeklilik-sistemi-neleri-degistirecek/", gorsel_url: "assets/bulten/bes-otomatik.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-09-23", versiyon: "1", durum: "onaylandi" },
  { id: "mk22", kaynak_id: "mkay8", baslik: "Genel tatilin hafta tatiline denk geldiği fazla çalışmada ücret", icerik: "Hafta tatiline denk gelen ulusal bayram ve genel tatilde çalışıldığında, Yargıtay kararları doğrultusunda bir günlük ek ücretin yanında fazla çalışılan saat için yüzde elli zamlı ücret ödenir.", url: "https://iskanunu.com/sizin-sorduklariniz/30-agustos-calismasi-nasil-bordrolastirilir/", gorsel_url: "assets/bulten/fazla-mesai.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-08-26", versiyon: "1", durum: "onaylandi" },
  { id: "mk23", kaynak_id: "mkay8", baslik: "6331 sayılı Kanun — aşırı sıcakta çalışma ve fazla mesai riski", icerik: "İşveren, iş sağlığı ve güvenliği mevzuatı gereği çalışma ortamındaki termal riskleri değerlendirmek ve gerekli önlemleri almakla yükümlüdür; aşırı sıcakla birleşen fazla mesai iş kazası riskini yükseltir.", url: "https://iskanunu.com/sizin-sorduklariniz/hava-durumuna-gore-fazla-mesai-yapilabilir-mi/", gorsel_url: "assets/bulten/fazla-mesai.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-08-19", versiyon: "1", durum: "onaylandi" },
  { id: "mk24", kaynak_id: "mkay8", baslik: "İşten ayrılış bildirgesi ve çıkış kodu düzeltmesi", icerik: "İşten ayrılış bildirgesi, ayrılış tarihini takip eden on gün içinde SGK'ya verilir; aynı süre içinde sistem üzerinden düzeltilebilir veya iptal edilebilir, süre geçtiğinde dilekçeyle değişiklik talep edilir.", url: "https://iskanunu.com/sizin-sorduklariniz/isten-cikis-kodu-hangi-durumlarda-ve-nasil-degistirilir/", gorsel_url: "assets/bulten/sgk-tavan.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-03-25", versiyon: "1", durum: "onaylandi" },
  { id: "mk25", kaynak_id: "mkay8", baslik: "Kümülatif gelir vergisi matrahı ve iş değişikliğinde aktarım", icerik: "Kümülatif matrah, yıl içinde oluşan aylık gelir vergisi matrahlarının toplamıdır; iş değiştiren çalışan talep ederse matrahını yeni işverenine aktarabilir.", url: "https://iskanunu.com/sizin-sorduklariniz/is-degistirenler-icin-vergi-matrahi-tuzak-mi/", gorsel_url: "assets/bulten/asgari-ucret.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-03-18", versiyon: "1", durum: "onaylandi" },
  { id: "mk26", kaynak_id: "mkay8", baslik: "Geçici iş göremezlik ve çalışmadı bildirimi yükümlülüğü", icerik: "Çalışmadı bildirimi, SGK'dan iş göremezlik ödeneği alan çalışan için Muhtasar ve Prim Hizmet Beyannamesi yoluyla yapılır; zorunlu olduğu hâlde yapılmazsa idari para cezası uygulanır.", url: "https://iskanunu.com/sizin-sorduklariniz/istirahat-suresine-iliskin-calismadi-bildirimi-gerekli-mi/", gorsel_url: "assets/bulten/sgk-tavan.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-03-11", versiyon: "1", durum: "onaylandi" },
  { id: "mk27", kaynak_id: "mkay8", baslik: "Şubat ayında bordro hesabı ve prim günü bildirimi", icerik: "Aylık maktu ücretle çalışanda Şubat 28 veya 29 gün olsa da 30 günlük ücret ödenir ve eksik gün yoksa prim 30 gün bildirilir; günlük ücretle çalışanda ödeme fiilî gün sayısına göre yapılır.", url: "https://iskanunu.com/sizin-sorduklariniz/subat-ayi-bordrosu-nasil-hazirlanir/", gorsel_url: "assets/bulten/sgk-tavan.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-02-18", versiyon: "1", durum: "onaylandi" },
  { id: "mk28", kaynak_id: "mkay8", baslik: "Çocuk ve genç işçi çalıştırma usulleri", icerik: "On dört yaşını doldurmuş ve zorunlu ilköğretimi tamamlamış çocuklar hafif işlerde çalıştırılabilir; on beş yaşını doldurmuş ve on sekizini tamamlamamış işçi genç işçi sayılır ve çalışma koşulları ayrıca düzenlenmiştir.", url: "https://iskanunu.com/sizin-sorduklariniz/cocuk-ve-genc-isci-calistirma-usulleri/", gorsel_url: "assets/bulten/yillik-izin.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-05-21", versiyon: "1", durum: "onaylandi" },
  { id: "mk29", kaynak_id: "mkay8", baslik: "Fazla çalışma oranları ve haftalık çalışma süresi", icerik: "Haftalık çalışma süresi en fazla 45 saattir; 45 saati aşan her saat için yüzde elli zamlı ücret ödenir, sözleşmeyle 45 saatin altında süre belirlenen işyerlerinde 45 saate kadarki fazla çalışma için yüzde yirmi beş zam uygulanır.", url: "https://iskanunu.com/sizin-sorduklariniz/fazla-mesailerin-cakismasi-mumkun-mu/", gorsel_url: "assets/bulten/fazla-mesai.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-04-08", versiyon: "1", durum: "onaylandi" },
  { id: "mk30", kaynak_id: "mkay8", baslik: "Bayram yardımlarının bordroda gösterilmesi — ayni ve nakdî ayrımı", icerik: "Bayram yardımı sözleşmede öngörülmedikçe zorunlu değildir; nakdî yardımlar tüm yasal kesintilere tabidir, ayni yardımlarda ise farklı istisnalar uygulanır.", url: "https://iskanunu.com/sizin-sorduklariniz/kurban-bayrami-yardimlari-nasil-bordrolastirilir/", gorsel_url: "assets/bulten/asgari-ucret.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-06-16", versiyon: "1", durum: "onaylandi" },
  { id: "mk31", kaynak_id: "mkay8", baslik: "İşyerinde dijital takip — KVKK ilkeleri ve sınırlar", icerik: "KVKK, kişisel verilerin işlenmesinde ölçülülük, amaçla bağlantılılık ve veri minimizasyonu ilkelerini öngörür; işverenin izleme uygulamaları bu ilkelerle ve çalışanın özel hayatının gizliliğiyle sınırlıdır.", url: "https://iskanunu.com/sizin-sorduklariniz/isvereniniz-sizi-takip-ediyor-olabilir/", gorsel_url: "assets/bulten/guvenlik-kamerasi.jpg", erisim_tarihi: "2026-08-23", yayim_degisiklik_tarihi: "2025-10-21", versiyon: "1", durum: "onaylandi" }
];

// ---------- KB KAYITLARI (onaylı, yayında, verified) ----------
// Gerçek mevzuat sorularından esinlenilmiş, kendi cümlelerimizle özetlenmiş içerik.
//
// KURAL (V25): Bilgi Bankası = kaynağa dayalı GENEL mevzuat bilgisi.
//   · Yayındaki her kayıt bir mevzuat içeriğine (`kaynak_mevzuat_id`) bağlıdır.
//   · Şirkete özel bilgi KB'ye girmez — yeri Sorular / şirket sayfası / know-how.
//   · Şirket sorusundan doğan kayıt, şirket bilgisinden arındırıldıktan sonra
//     KB'ye alınır (V44: onay kademesi kaldırıldı, kural yazma anında uygulanır).
// Kural api-client.js `postKBKaydi` içinde uygulanır.
export const mockKBKayitlari = [
  {
    id: "kb1",
    baslik: "İşyeri kapanışında SGK bildirimi gerekli mi?",
    icerik: "SGK mevzuatında özel bir \"kapanış bildirgesi\" zorunlu değildir. Ancak çalışanların işten ayrılış bildirgeleri ve son aya ait aylık prim/hizmet belgesi zamanında ve eksiksiz gönderilmelidir. İşyeri dosyası, borç veya eksik bildirim varsa otomatik kapanmaz; kapanış öncesi borç sorgulaması yapılması ve ilgili sosyal güvenlik merkezine bilgilendirme dilekçesi verilmesi önerilir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk1",
    sirket_id: null,
    tag_id: ["t1"],
    verified: true,
    tarih: "2025-11-12",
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
    verified: true,
    tarih: "2025-10-28",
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
    verified: true,
    tarih: "2026-07-28",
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
    verified: true,
    tarih: "2026-07-28",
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
    verified: true,
    tarih: "2026-07-28",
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
    verified: true,
    tarih: "2025-10-09",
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
    verified: true,
    tarih: "2025-09-24",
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
    verified: true,
    tarih: "2025-07-08",
    gizlilik_sinifi: "genel"
  },
  // GENİŞLETME (V9): Bilgi Bankası ekranının (FR-21) dolu görünmesi için
  {
    id: "kb9",
    baslik: "Kıdem tazminatı hesabında hangi ödemeler dikkate alınır?",
    icerik: "Kıdem tazminatı, giydirilmiş brüt ücret üzerinden hesaplanır: çıplak ücrete ek olarak süreklilik arz eden yol, yemek, ikramiye gibi ödemeler de dahil edilir. Arızi nitelikteki ödemeler hesaba katılmaz. Hesaplanan tutar, ilgili dönemin kıdem tazminatı tavanı ile sınırlıdır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk12",
    sirket_id: null,
    tag_id: ["t10"],
    verified: true,
    tarih: "2026-06-15",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb10",
    baslik: "İhbar öneli süreleri kıdeme göre nasıl belirlenir?",
    icerik: "İş Kanunu m.17 uyarınca ihbar öneli kıdeme bağlıdır: 6 aya kadar 2 hafta, 6 ay–1,5 yıl arası 4 hafta, 1,5–3 yıl arası 6 hafta, 3 yıldan fazla kıdemde 8 haftadır. Bu süreler asgari olup sözleşmeyle artırılabilir, azaltılamaz.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk13",
    sirket_id: null,
    tag_id: ["t11"],
    verified: true,
    tarih: "2026-05-20",
    gizlilik_sinifi: "genel"
  },
  // NOT (V25): "Işıldak Lojistik puantaj gönderim takvimi" kaydı buradan kaldırıldı.
  // Şirkete özel operasyonel bilgi Bilgi Bankası'na girmez; aynı bilgi zaten
  // `kh1` know-how notu olarak şirket sayfasının akışında duruyor.
  // V44: Bu üç kayıt eskiden onay kuyruğunu doldurmak için 'onay_bekliyor'
  // durumundaydı. Onay kademesi kaldırıldığında doğrudan yayına alındılar.
  // biri uzman girdisi, ikisi scraper (mevzuat taraması) kaynaklı.
  // AI cevaplarından türeyen kayıt kuyruğa düşmez.
  {
    id: "kb12",
    baslik: "Doğum izni sonrası SGK eksik gün kodu nasıl seçilir?",
    icerik: "Doğum izni (analık hâli) nedeniyle çalışılmayan günlerde eksik gün gerekçesi olarak ilgili istirahat/analık kodu bildirilir. Kodun yanlış seçilmesi teşvik kaybına ve idari para cezasına yol açabileceği için, rapor tarihleriyle puantajın birebir örtüşmesi kontrol edilmelidir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk11",
    kaynak_turu: "uzman_girdisi",
    // V25: kayıt bir şirket sorusundan doğdu ama KB'ye şirket bilgisinden
    // arındırılmış hâlde giriyor — genel mevzuat bilgisi olarak.
    sirket_id: null,
    tag_id: ["t1", "t13"],
    verified: true,
    tarih: "2026-08-19",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb13",
    baslik: "2026 yılı asgari ücret tutarları",
    icerik: "Asgari Ücret Tespit Komisyonu kararıyla belirlenen brüt/net asgari ücret ve işveren maliyeti tutarları yayımlandı. Parametre bazlı bir içerik olduğu için dönem/yıl bilgisiyle birlikte versiyonlanmalıdır (bkz. Mimari §5, K kuralı 5).",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk9",
    sirket_id: null,
    tag_id: ["t12"],
    verified: true,
    tarih: "2026-08-17",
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
    verified: true,
    tarih: "2026-08-14",
    gizlilik_sinifi: "genel"
  },
  // GENİŞLETME (V26): iskanunu.com "Sizin Sorduklarınız" köşesindeki gerçek
  // sorulardan türeyen 18 kayıt. Her biri mk14–mk31 mevzuat içeriklerine bağlı;
  // içerikler kendi cümlelerimizle özetlenmiştir (bkz. dosya başlığı).
  {
    id: "kb16",
    baslik: "1 Mayıs Cuma gününe denk gelirse takip eden Cumartesi genel tatil sayılır mı?",
    icerik: "1 Mayıs, 2429 sayılı Kanun kapsamında genel tatildir: çalışılmazsa günlük ücret tam ödenir, çalışılırsa bir günlük ücret daha eklenir. Takip eden Cumartesi için 2429 sayılı Kanun'da yer alan hüküm, Cumartesi öğlene kadar çalışılan döneme aitti ve amacı genel tatil ile hafta tatili arasında kesintisiz dinlenme sağlamaktı. Bugün haftada beş gün çalışılan işyerlerinde Cumartesi zaten çalışma günü olmadığı için ayrı bir genel tatil ücreti doğmaz; altı gün çalışılan işyerlerinde ise Cumartesi gününün nasıl değerlendirileceği işyerinin çalışma düzenine göre belirlenir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk14",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t2", "t27"],
    verified: true,
    tarih: "2026-04-30",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb17",
    baslik: "Çalışanın işyerinde ChatGPT kullanması işten çıkarma nedeni olur mu?",
    icerik: "Tek başına otomatik bir fesih nedeni değildir. Belirleyici olan, sisteme girilen verinin niteliğidir: kişisel veri, müşteri bilgisi, bordro verisi veya ticari sır girilmesi, işverenin açık talimatına aykırı davranılması, çalışanın pozisyonu ve gizlilik yükümlülüğü somut olayda ciddi iş hukuku sonuçları doğurabilir. Değerlendirme, işçinin özen ve sadakat borcu ile işverenin haklı menfaatlerinin korunması ilkeleri çerçevesinde yapılır. İşyerinde yapay zekâ kullanımına dair yazılı bir politika bulunması ve çalışanların bilgilendirilmesi riski belirgin şekilde azaltır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk15",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t5", "t18", "t16"],
    verified: true,
    tarih: "2026-04-10",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb18",
    baslik: "Zam oranları belirlenirken eşitlik ilkesi nasıl uygulanır?",
    icerik: "Eşitlik ilkesi, herkese aynı oranda zam yapılması anlamına gelmez. İş Kanunu m.5, benzer nitelikte iş yapan ve benzer performans gösteren çalışanlar arasında geçerli ve objektif bir sebep olmadan farklı oran uygulanmasını yasaklar; böyle bir uygulama eşit davranma borcunun ihlali sayılabilir. Performans, kıdem ve görev farkı gibi ölçülebilir kriterlere dayanan farklılaştırma ise meşrudur. Kriterleri yazılı ve önceden belli olan bir zam politikası hem ihlal riskini hem de çalışan itirazlarını azaltır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk16",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t19"],
    verified: true,
    tarih: "2025-11-06",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb19",
    baslik: "İşe iade arabuluculuğunda asıl işveren ve alt işverenin birlikte katılması zorunlu mu?",
    icerik: "Artık zorunlu değil. 7036 sayılı Kanun m.3/15, asıl işveren-alt işveren ilişkisinde işe iade arabuluculuğunun ancak iki işverenin birlikte katılması ve iradelerinin birbirine uygun olmasıyla sonuçlanabileceğini öngörüyordu. Anayasa Mahkemesi bu şartı ölçülülük ilkesine aykırı bularak iptal etti; karar 17 Ekim 2025 tarihli Resmî Gazete'de yayımlandı. Gerekçe, arabuluculuğun tarafların serbest iradesine dayanması ve birlikte katılım zorunluluğunun süreci fiilen tıkamasıydı.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk17",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t4", "t20"],
    verified: true,
    tarih: "2025-11-06",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb20",
    baslik: "Kısmi zamanlı çalışan tam zamanlıya geçerken hangi bildirimler yapılır?",
    icerik: "Önce sözleşme tarafı düzeltilir: mevcut sözleşmeye ek protokol yapılır veya sözleşme yeniden düzenlenir ve yeni çalışma koşulları açıkça yazılır. SGK tarafında işten çıkış ve yeniden giriş işlemi yapılmaz; işe giriş bildirgesi güncelleme ekranından kısmi süreli çalışmayı gösteren seçenek Hayır olarak güncellenir ve çalışılacak gün sayısı boş bırakılır. Kısmi süreli çalışanın haftalık süresi tam süreli çalışanın üçte ikisini, yani 30 saati aşamaz ve kısmi süreli çalışana fazla mesai yaptırılamaz. Bu nedenle bildirim güncellenmezse fazla mesai kaydı denetimde mevzuata aykırı çalışma gibi görünür ve idari para cezası riski doğar.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk18",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t1", "t21"],
    verified: true,
    tarih: "2025-10-29",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb21",
    baslik: "Ücretli ve ücretsiz izin türleri nelerdir?",
    icerik: "Ücretli izinlerin başında yıllık ücretli izin, doğum izinleri ve mazeret izinleri gelir. Yıllık izin, aynı işverene bağlı bir yıllık kıdemin tamamlanmasıyla doğar ve İş Kanunu m.53 uyarınca 1-5 yıl kıdem için 14 gün, 5 yıldan fazla ve 15 yıldan az kıdem için 20 gün, 15 yıl ve üzeri için 26 gündür. Bu süreler asgaridir ve sözleşmeyle artırılabilir; yer altında çalışanlara dörder gün eklenir, 18 yaş ve altı ile 50 yaş ve üzeri işçilerde izin 20 günden az olamaz. Doğum izni doğumdan önce ve sonra sekiz hafta olarak kullanılır, çoğul gebelikte öncesine iki hafta eklenir; doğuma üç hafta kalana dek çalışılması hâlinde kullanılmayan süre doğum sonrasına aktarılır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk19",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t8", "t13"],
    verified: true,
    tarih: "2025-10-16",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb22",
    baslik: "İşveren sağlık sebebiyle işçiyi işten çıkarabilir mi?",
    icerik: "Çıkarabilir, ancak keyfî olamaz. İş Kanunu m.25/I-b, sağlık durumunun işe devamı imkânsız kıldığı hâllerde işverene haklı nedenle fesih hakkı verir. Bunun için durumun yetkili sağlık kurulu raporuyla belgelenmesi ve işverenin öncelikle çalışanı aynı şirkette başka bir göreve yerleştirme imkânını araştırması beklenir. Uzun süreli raporlarda, devamsızlığın işçinin kıdemine göre belirlenen ihbar süresini altı hafta aşması hâlinde bildirimsiz fesih hakkı doğar; doğumda bu süre doğum izinlerinin bitiminden sonra işlemeye başlar. Sık sık kısa rapor alınması gibi hâllerde de aynı belgeleme ve alternatif görev araştırması adımları izlenmelidir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk20",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t16", "t23"],
    verified: true,
    tarih: "2025-10-10",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb23",
    baslik: "Tamamlayıcı Emeklilik Sistemi (TES) neleri değiştirecek?",
    icerik: "TES henüz yasalaşmadı; Orta Vadeli Programda tavsiye ve yol haritası niteliğinde yer alıyor, dolayısıyla aşağıdaki başlıklar beklenti düzeyindedir. Kurgu, otomatik katılım kapsamındaki 4/A ve 4/C statüsündeki çalışanları kapsıyor, 4/B kapsam dışında. Çalışan ve işverenden yüzde üç oranında kesinti ile fona aktarım, toplam katkının yüzde otuzu oranında da devlet desteği bekleniyor. BES'ten temel farkı daha zorunlu bir yapı olması: cayma hakkı öngörülmüyor, sistemden tam çıkış emeklilik döneminin sona ermesi, ölüm veya maluliyet hâllerine bağlı. Fon seçimi ve birikimin fonlar arasındaki dağılımı çalışanda olacak.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk21",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t6"],
    verified: true,
    tarih: "2025-09-25",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb24",
    baslik: "Resmî tatil hafta tatiline denk geldiğinde çalışma nasıl bordrolaştırılır?",
    icerik: "Resmî tatilde çalışılmazsa işçi o günün ücretine çalışma karşılığı olmaksızın hak kazanır. Çalışılırsa yasa gereği yüzde yüz zamlı ödeme yapılır: maaş içindeki günlük ücretin yanına bir günlük ücret daha eklenir. Sık karıştırılan nokta, tatil gününde bir saat bile çalışılsa bir günlük ek ücretin doğmasıdır. Resmî tatil hafta tatiline denk geldiğinde çakışma oluşur; İş Kanunu'nda açık hüküm bulunmamakla birlikte Yargıtay kararları, bir günlük ek ücretin yanında fazla çalışılan saat için yüzde elli zamlı ücret ödenerek toplamda iki buçuk katı ücrete ulaşılması yönündedir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk22",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t2", "t3"],
    verified: true,
    tarih: "2025-08-28",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb25",
    baslik: "Aşırı sıcak havada fazla mesai yaptırılabilir mi?",
    icerik: "Fazla mesai kendiliğinden yasak değildir, ancak aşırı sıcak ortamda iş sağlığı ve güvenliği yükümlülükleri öne geçer. Yüksek sıcaklık dehidrasyon, ısı çarpması ve dikkat dağınıklığı yoluyla iş kazası riskini artırır; fazla çalışmayla birleştiğinde yorgunluk hızlanır, hata ve kaza oranı yükselir. 6331 sayılı Kanun kapsamında işveren risk değerlendirmesini termal koşulları da kapsayacak şekilde güncellemek, çalışma saatlerini günün en sıcak dilimlerinden kaydırmak, dinlenme ve sıvı erişimi sağlamak ve özellikle dış mekân işlerinde fazla çalışmayı sınırlamakla yükümlüdür.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk23",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t3", "t17"],
    verified: true,
    tarih: "2025-08-21",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb26",
    baslik: "İşten çıkış kodu hangi durumlarda ve nasıl değiştirilir?",
    icerik: "İşten ayrılış bildirgesi, ayrılış tarihini takip eden on günlük süre içinde SGK'ya verilir ve aynı süre içinde sistem üzerinden düzeltilebilir veya iptal edilebilir. Süre geçtiyse SGK'ya dilekçe ile çıkış kodu değişikliği talep edilir. Düzeltme, aylık prim ve hizmet belgesiyle uyumlu olmalıdır. Kodun doğruluğu iş mahkemelerinde belirleyicidir: çıkış kodu hem fesih nedeniyle hem de yapılan çıkış ödemeleriyle uyumlu olmalıdır. Örneğin istifa koduyla çıkış verilip kıdem tazminatı ödenmesi çelişki yaratır; kıdem tazminatı ödenecekse kod mutlaka revize edilmelidir. İşe iade davası ve arabuluculuk sonrası değişen fesih nedenlerinde de kodun güncellenmesi gerekir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk24",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t26", "t1"],
    verified: true,
    tarih: "2025-03-27",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb27",
    baslik: "Yıl içinde iş değiştirende kümülatif vergi matrahı nasıl işler?",
    icerik: "Kümülatif gelir vergisi matrahı, çalışanın yıl boyunca oluşan aylık matrahlarının toplamıdır; toplam büyüdükçe uygulanan vergi dilimi yükselir ve net ücret düşer. Yıl içinde iş değiştiren çalışan talep ederse matrahını yeni işverenine aktarabilir; bu durumda yeni işveren vergiyi önceki işyerinde oluşan matrahı da dikkate alarak hesaplar, dolayısıyla aylık kesinti artar. Sık yapılan hata, aktarımın beyanname yükümlülüğünü ortadan kaldırdığını düşünmektir: yıl içinde birden fazla işverenden ücret geliri elde eden çalışan, toplam belirli bir sınırı aştığında yıllık gelir vergisi beyannamesi vermek zorundadır. Matrah taşınmadığında ise fark beyanname aşamasında ortaya çıkar.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk25",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t22", "t14"],
    verified: true,
    tarih: "2025-03-20",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb28",
    baslik: "İstirahat süresi için çalışmadı bildirimi gerekli mi?",
    icerik: "Gerekli olduğu hâller: çalışanın SGK'dan geçici iş göremezlik raporu alması, rapor süresinin en az üç gün olması, raporun iş kazası, meslek hastalığı veya hastalık nedeniyle alınmış olması ve kadın çalışanların doğum öncesi ile sonrası izinlerini kapsayan raporlar. Gerekmediği hâller: iki günü aşmayan kısa süreli raporlar, özel sağlık kuruluşundan alınıp SGK sistemine işlenmeyen raporlar, çalışanın raporlu süre boyunca fiilen çalışmaya devam ettiği durumlar ve ücretsiz izne denk gelen raporlar. Bildirim, Muhtasar ve Prim Hizmet Beyannamesi ile yapılır; zorunlu olduğu hâlde yapılmazsa aylık asgari ücretin onda biri oranında idari para cezası uygulanır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk26",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t1", "t23"],
    verified: true,
    tarih: "2025-03-13",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb29",
    baslik: "Şubat ayı bordrosu nasıl hazırlanır?",
    icerik: "Aylık maktu ücretle çalışan ve eksik günü olmayan işçiye, Şubat 28 veya 29 gün sürse de 30 günlük ücret ödenir ve SGK'ya prim günü 30 gün bildirilir. Günlük ücretle çalışanda ödeme fiilî gün sayısına göre yapılır: 28 gün çalıştıysa 28, 29 gün çalıştıysa 29 günlük ücret. Ancak eksik günü yoksa prim günü yine 30 gün bildirilir. Bu durumda 28 veya 29 günlük ücret 30 günlük asgari ücretin altında kalıyorsa, prime esas kazanç 30 günlük asgari ücrete tamamlanarak bildirilir ve eklenen farkın işçi ile işveren payı hesaba katılır. Hastalık izni, ücretsiz izin, ay ortasında işe giriş veya nakil gibi hâllerde hesap değişir; bu kalemler ayrıca kontrol edilmelidir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk27",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t14", "t9"],
    verified: true,
    tarih: "2025-02-20",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb30",
    baslik: "Çocuk ve genç işçi çalıştırmanın koşulları nelerdir?",
    icerik: "Temel eğitimini tamamlamış, 14 yaşını bitirmiş ve 15 yaşını doldurmamış işçi çocuk işçi; 15 yaşını doldurmuş ve 18 yaşını tamamlamamış işçi genç işçi sayılır. On beş yaşını doldurmamış çocukların çalıştırılması kural olarak yasaktır; on dört yaşını doldurmuş ve zorunlu ilköğretim çağını tamamlamış çocuklar, bedensel, zihinsel, sosyal ve ahlaki gelişimlerine ve okula devamlarına engel olmayan hafif işlerde çalıştırılabilir. On dört yaşını doldurmamış çocuklar ise yalnızca sanat, kültür ve reklam faaliyetlerinde, yazılı sözleşme yapılması ve her faaliyet için ayrı izin alınması şartıyla çalıştırılabilir. Çocuk ve genç işçilerin çalışma saatleri, çalıştırılabilecekleri işler ve bazı hakları diğer sigortalılardan farklı düzenlenmiştir; işe alınmadan önce sağlık raporu alınması zorunludur.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk28",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t24"],
    verified: true,
    tarih: "2025-05-23",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb31",
    baslik: "Fazla mesai oranları nasıl hesaplanır, fazla mesailer çakışabilir mi?",
    icerik: "Haftalık çalışma süresi en fazla 45 saattir, sözleşmeyle daha düşük belirlenebilir. Haftalık süresini tamamlayan işçiye kesintisiz 24 saat hafta tatili verilmesi esastır. Haftalık süresi 45 saat olan işyerinde, hafta içi veya hafta tatilinde 45 saati aşan her saat için saatlik ücretin yüzde elli zamlı hâli ödenir. Sözleşmeyle haftalık süre 45 saatin altında belirlenmişse, 45 saate kadar olan fazla çalışmalar için yüzde yirmi beş, 45 saati aşan kısım için yüzde elli zam uygulanır. Kanundaki oranlar asgari olup sözleşmeyle daha yüksek belirlenebilir. Ulusal bayram ve genel tatil çalışmaları da ayrıca zamlı ödendiği için bu günlerde yapılan fazla çalışmada iki kalem birlikte hesaplanır.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk29",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t3", "t27"],
    verified: true,
    tarih: "2025-04-10",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb32",
    baslik: "Bayram yardımları bordroda nasıl gösterilir?",
    icerik: "Bayram yardımı bir ek menfaattir; iş sözleşmesinde veya toplu sözleşmede yer almadıkça zorunlu değildir, yer alıyorsa zorunlu hâle gelir. Yardımın bordroya eklenmesi gerekir ve vergi ile prim sonucu, yardımın ayni mi nakdî mi olduğuna göre değişir. Nakdî yardım, ücrete ek olarak banka hesabı üzerinden ödenen tutardır ve tüm yasal kesintilere tabidir, istisnası yoktur; kurban kesmesi için nakit verilen tutar da bu kapsamdadır. Ayni yardım ise hediye çeki, market çeki veya gıda paketi gibi çalışanın nakde dönüştüremeyeceği menfaatlerdir ve farklı istisnalara tabidir. Bu nedenle yardımın türü bordroda doğru ayrıştırılarak gösterilmelidir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk30",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t25", "t14"],
    verified: true,
    tarih: "2025-06-18",
    gizlilik_sinifi: "genel"
  },
  {
    id: "kb33",
    baslik: "İşveren çalışanı dijital olarak takip edebilir mi?",
    icerik: "İşverenin yönetim hakkı, çalışanın özel hayatının gizliliği, haberleşme özgürlüğü ve kişisel verilerin korunmasına ilişkin hükümlerle sınırlıdır. E-posta, konum verisi ve dijital giriş-çıkış kaydı gibi verilerin işlenmesi KVKK kapsamındadır ve ölçülülük, amaçla bağlantılılık ile veri minimizasyonu ilkelerine uymak zorundadır: izlenen veri amaçla sınırlı ve gereken ölçüde olmalı, daha az müdahaleci bir yöntem varsa o tercih edilmelidir. Uygulamada çalışanların önceden aydınlatılması, izleme kapsamının ve saklama süresinin yazılı olarak belirlenmesi ve erişim yetkisinin sınırlandırılması beklenir.",
    kaynak_soru_id: null,
    kaynak_mevzuat_id: "mk31",
    kaynak_turu: "mevzuat_taramasi",
    sirket_id: null,
    tag_id: ["t5"],
    verified: true,
    tarih: "2025-10-23",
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
    // GENİŞLETME (V33): Havuz konsolu bekleme süresini eskalasyon anından
    // ölçer (api-client getHavuz). Önceden yoktu ve created_at'e düşülüyordu.
    eskalasyon_tarihi: "2026-08-18T09:35:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q2",
    metin: "Ergene Tekstil'de 29 Ekim'de çalışan mavi yaka personele nasıl ücret ödeyeceğiz?",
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
    // V41: soran u3 (Göksel Bey) idi — Bilgi Uzmanı cevaplayan taraf olduğu için
    // soru sahibi bir Müşteri Temsilcisine çevrildi.
    soran_id: "u2",
    sirket_id: null,
    tag_id: ["t10"],
    durum: "cozuldu",
    created_at: "2026-08-12T10:15:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q4",
    metin: "Kaya Otomotiv'de vardiyalı çalışanın fazla mesai üst sınırı nasıl takip edilmeli?",
    // V41: soran u4 (Tuğçe Kulaksız) idi — Bilgi Uzmanı. Kaya Otomotiv'in MT'si.
    soran_id: "u6",
    sirket_id: "s3",
    tag_id: ["t3", "t9"],
    durum: "eskale_edildi",
    created_at: "2026-08-19T14:40:00",
    eskalasyon_tarihi: "2026-08-19T15:02:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q5",
    metin: "Ahmet Korkmaz'ın maaş bordrosunda SGK tavanı aşımı görünüyor, nasıl düzeltilir?",
    soran_id: "u5",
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
    // V41: durum "otomatik_cevaplandi" idi ama tek cevap kaydı "bilgi
    // bulunamadı" denemesiydi — 03 §3'e göre eşleşme yoksa soru havuza düşer.
    durum: "eskale_edildi",
    created_at: "2026-08-20T11:05:00",
    eskalasyon_tarihi: "2026-08-20T11:12:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q7",
    metin: "Demir İnşaat için puantaj şablonu hangi formatta gönderiliyor?",
    soran_id: "u7",
    sirket_id: "s5",
    tag_id: ["t9"],
    durum: "eskale_edildi",
    created_at: "2026-08-21T16:30:00",
    eskalasyon_tarihi: "2026-08-21T16:52:00",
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
    eskalasyon_tarihi: "2026-08-21T10:10:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q10",
    metin: "Güvenlik kamerası kayıtlarını ne kadar süre saklayabiliriz?",
    soran_id: "u1",   // V41: soran u3 (Bilgi Uzmanı) idi
    sirket_id: null,
    tag_id: ["t5"],
    durum: "cozuldu",
    created_at: "2026-08-14T15:10:00",
    gizlilik_sinifi: "genel"
  },
  // GENİŞLETME (V33): Havuz konsolunda SLA kademelerinin (zamanında / uyarı /
  // kritik) üçü birden görünebilsin diye kuyruğa iki taze eskalasyon.
  {
    id: "q11",
    metin: "Ergene Tekstil'de kısmi süreli çalışanın yıllık izin hakkı tam süreli çalışan gibi mi hesaplanıyor?",
    soran_id: "u1",
    sirket_id: "s1",
    tag_id: ["t21", "t8"],
    durum: "eskale_edildi",
    created_at: "2026-08-22T16:30:00",
    eskalasyon_tarihi: "2026-08-22T16:47:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q12",
    metin: "İstirahat raporu biten çalışanın işe dönüş gününde SGK'ya ayrı bir bildirim yapılıyor mu?",
    soran_id: "u6",
    sirket_id: null,
    tag_id: ["t23", "t1"],
    durum: "eskale_edildi",
    created_at: "2026-08-23T17:20:00",
    eskalasyon_tarihi: "2026-08-23T17:41:00",
    gizlilik_sinifi: "genel"
  },
  // ═══ GENİŞLETME (V41) — Sorular ekranı üç sayfalık gerçekçi hacimle çalışsın
  // diye 21 kayıt. Kurallar: (a) soran her zaman bir Müşteri Temsilcisi ya da
  // Admin'dir, Bilgi Uzmanı DEĞİLDİR — uzman cevaplayan taraftır; (b) şirkete
  // özel soruyu yalnızca o şirketin MT'si sorar (Ç8 erişim kuralıyla tutarlı);
  // (c) "eskale_edildi" kayıtların uzman cevabı YOKTUR — yalnızca Dasi'nin
  // sonuçsuz denemesi vardır (bulunamadi: true).

  // ── Uzman havuzunda bekleyenler ──
  {
    id: "q13",
    metin: "Ergene Tekstil'de mavi yaka personele verilen bayram ikramiyesi bordroda hangi kalemde gösterilecek?",
    soran_id: "u8",
    sirket_id: "s1",
    tag_id: ["t25", "t14"],
    durum: "eskale_edildi",
    created_at: "2026-08-22T10:20:00",
    eskalasyon_tarihi: "2026-08-22T10:44:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q14",
    metin: "İşten çıkış kodu 34 ile 04 arasındaki fark işsizlik ödeneğini nasıl etkiliyor?",
    soran_id: "u6",
    sirket_id: null,
    tag_id: ["t26", "t16"],
    durum: "eskale_edildi",
    created_at: "2026-08-23T11:05:00",
    eskalasyon_tarihi: "2026-08-23T11:26:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q15",
    metin: "Kaya Otomotiv'de genç işçi statüsündeki çalışan gece vardiyasında çalıştırılabilir mi?",
    soran_id: "u1",
    sirket_id: "s3",
    tag_id: ["t24", "t9"],
    durum: "eskale_edildi",
    created_at: "2026-08-20T09:15:00",
    eskalasyon_tarihi: "2026-08-20T09:38:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q16",
    metin: "Işıldak Lojistik'te şoförlerin hafta tatili, yolda geçen süre nedeniyle nasıl hesaplanıyor?",
    soran_id: "u2",
    sirket_id: "s2",
    tag_id: ["t27", "t9"],
    durum: "eskale_edildi",
    created_at: "2026-08-21T15:40:00",
    eskalasyon_tarihi: "2026-08-21T16:02:00",
    gizlilik_sinifi: "sirkete_ozel"
  },

  // ── V43: "Açık" ara durumu kaldırıldı. Yeni soru oluşturulduğunda kayıt
  //   doğrudan ortak uzman havuzuna düşer; bu blok da eskale_edildi olarak durur.
  {
    id: "q17",
    metin: "Yıllık izin ücretinin bordroda ayrı kalem olarak gösterilmesi zorunlu mu?",
    soran_id: "u1",
    sirket_id: null,
    tag_id: ["t8", "t14"],
    durum: "eskale_edildi",
    created_at: "2026-08-24T09:05:00",
    eskalasyon_tarihi: "2026-08-24T09:27:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q18",
    metin: "Demir İnşaat'ta taşeron çalışanların İSG eğitim kayıtları bizim dosyamızda mı tutulacak?",
    soran_id: "u6",
    sirket_id: "s5",
    tag_id: ["t17"],
    durum: "eskale_edildi",
    created_at: "2026-08-23T14:30:00",
    eskalasyon_tarihi: "2026-08-23T14:51:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q19",
    metin: "Kısmi süreli çalışanda hafta tatili ücreti nasıl hesaplanır?",
    soran_id: "u8",
    sirket_id: null,
    tag_id: ["t21", "t27"],
    // Dasi'nin KB eşleşmesiyle çözdüğü örnek: uzman havuzuna hiç uğramadı
    // (Kuzey Yıldızı metriği bu tür kayıtlardan hesaplanır).
    durum: "otomatik_cevaplandi",
    created_at: "2026-08-24T08:20:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q20",
    metin: "Işıldak Lojistik A.Ş. için ayrı işyeri dosyası açıldığında eski dosyadaki teşvikler devam eder mi?",
    soran_id: "u2",
    sirket_id: "s4",
    tag_id: ["t1", "t12"],
    durum: "eskale_edildi",
    created_at: "2026-08-22T17:10:00",
    eskalasyon_tarihi: "2026-08-22T17:33:00",
    gizlilik_sinifi: "sirkete_ozel"
  },

  // ── Uzman cevabıyla çözülmüş sorular ──
  {
    id: "q21",
    metin: "Doğum izni sonrası süt izni saatleri puantaja nasıl işlenir?",
    soran_id: "u2",
    sirket_id: null,
    tag_id: ["t13", "t9"],
    durum: "cozuldu",
    created_at: "2026-08-19T10:05:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q22",
    metin: "Ergene Tekstil'de kullanılmayan yıllık izin kaç güne kadar devredilebilir?",
    soran_id: "u1",
    sirket_id: "s1",
    tag_id: ["t8"],
    durum: "cozuldu",
    created_at: "2026-08-17T11:40:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q23",
    metin: "İhbar tazminatı brüt ücret üzerinden mi hesaplanır?",
    soran_id: "u6",
    sirket_id: null,
    tag_id: ["t11", "t10"],
    durum: "cozuldu",
    created_at: "2026-08-16T09:30:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q24",
    metin: "Işıldak Lojistik'te fazla mesai ücreti yerine serbest zaman kullandırılabilir mi?",
    soran_id: "u6",
    sirket_id: "s2",
    tag_id: ["t3"],
    durum: "cozuldu",
    created_at: "2026-08-15T13:15:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q25",
    metin: "Asgari ücret desteği hangi işyerlerine ve hangi koşullarla uygulanıyor?",
    soran_id: "u8",
    sirket_id: null,
    tag_id: ["t12"],
    durum: "cozuldu",
    created_at: "2026-08-14T10:50:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q26",
    metin: "Kaya Otomotiv'de vardiya primi SGK'ya bildirilirken hangi kaleme yazılıyor?",
    soran_id: "u6",
    sirket_id: "s3",
    tag_id: ["t7", "t14"],
    durum: "cozuldu",
    created_at: "2026-08-13T14:05:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q27",
    metin: "İşe iade davası kazanıldığında boşta geçen süre ücreti SGK'ya nasıl bildirilir?",
    soran_id: "u1",
    sirket_id: null,
    tag_id: ["t4", "t1"],
    durum: "cozuldu",
    created_at: "2026-08-12T15:25:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q28",
    metin: "Demir İnşaat'ta ay içinde işe giren çalışanın eksik gün kodu ne olmalı?",
    soran_id: "u2",
    sirket_id: "s5",
    tag_id: ["t1", "t26"],
    durum: "cozuldu",
    created_at: "2026-08-10T09:45:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q29",
    metin: "BES otomatik katılımda cayma süresi kaç gündür?",
    soran_id: "u2",
    sirket_id: null,
    tag_id: ["t6"],
    durum: "cozuldu",
    created_at: "2026-08-09T11:20:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q30",
    metin: "Ergene Tekstil'de kısmi süreli çalışanın SGK gün sayısı nasıl bildiriliyor?",
    soran_id: "u8",
    sirket_id: "s1",
    tag_id: ["t21", "t1"],
    durum: "cozuldu",
    created_at: "2026-08-08T16:00:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q31",
    metin: "Gelir vergisi istisnası asgari ücret üzerinden nasıl uygulanıyor?",
    soran_id: "u6",
    sirket_id: null,
    tag_id: ["t22", "t12"],
    durum: "cozuldu",
    created_at: "2026-08-07T10:10:00",
    gizlilik_sinifi: "genel"
  },
  {
    id: "q32",
    metin: "Işıldak Lojistik'te istirahatli çalışanın eksik gün bildirimi hangi kodla yapılıyor?",
    soran_id: "u1",
    sirket_id: "s2",
    tag_id: ["t23", "t1"],
    durum: "cozuldu",
    created_at: "2026-08-06T14:35:00",
    gizlilik_sinifi: "sirkete_ozel"
  },
  {
    id: "q33",
    metin: "Fazla çalışma onayı her yıl yeniden alınmak zorunda mı?",
    soran_id: "u5",
    sirket_id: null,
    tag_id: ["t3", "t16"],
    durum: "cozuldu",
    created_at: "2026-08-05T09:55:00",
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
    bulunamadi: true,   // V41: bayrak eksikti, deneme cevap gibi görünüyordu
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
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'çalışma izni' konusunda doğrulanmış bir KB kaydı yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,   // V41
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
  },
  // GENİŞLETME (V33): Eskale edilmiş sorularda otomatik deneme kaydı yoktu;
  // PRD §4.3'e göre havuza düşmenin sebebi tam olarak bu denemenin yetersiz
  // kalmasıdır. Havuz konsolu "neden havuzda?" zaman çizelgesini bu kayıttan
  // üretir — uydurmadan, veriden.
  {
    id: "c9",
    soru_id: "q1",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'sgk-bildirimi' etiketli kayıtlar tarandı; doğum izni sonrası eksik gün kodu için doğrulanmış bir kayıt yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-18T09:12:00"
  },
  {
    id: "c10",
    soru_id: "q4",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'fazla-mesai' ve 'puantaj' etiketli kayıtlar yıllık üst sınırı açıklıyor; vardiyalı çalışmada takip yöntemine ilişkin doğrulanmış kayıt yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-19T14:51:00"
  },
  {
    id: "c11",
    soru_id: "q9",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'asgari-ucret' etiketli kayıtlar destek tutarını içeriyor; yürürlük ayları şirket bazlı olduğu için otomatik cevap üretilemedi.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-21T09:58:00"
  },
  {
    id: "c12",
    soru_id: "q11",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'kismi-zamanli-calisma' ve 'yillik-izin' etiketli kayıtlar tam süreli çalışmayı esas alıyor.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-22T16:39:00"
  },
  {
    id: "c13",
    soru_id: "q12",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'istirahat-raporu' etiketli kayıtlar rapor süresince bildirimi açıklıyor; işe dönüş günü bildirimi için doğrulanmış kayıt yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-23T17:32:00"
  },
  // ═══ GENİŞLETME (V41) — yeni soruların cevap kayıtları.
  // Kural: eskale edilmiş sorularda YALNIZCA bulunamadi:true otomatik deneme
  // vardır (uzman cevabı yok). Çözülmüş sorularda tip:"uzman", cevaplayan_id
  // dolu ve verified:true — cevaplayanlar yalnızca Bilgi Uzmanı Havuzu (u3/u4).

  // ── Havuza düşme gerekçeleri (cevap değil, sonuçsuz tarama) ──
  {
    id: "c14",
    soru_id: "q13",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'bayram-yardimi' etiketli kayıtlar bordroda gösterimi genel olarak açıklıyor; mavi yaka ikramiyesinin şirket bazlı kalem karşılığı için doğrulanmış kayıt yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-22T10:32:00"
  },
  {
    id: "c15",
    soru_id: "q14",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'isten-cikis-kodu' etiketli kayıt kod değişikliği sürecini açıklıyor; iki kodun işsizlik ödeneğine etkisi karşılaştırmalı olarak kayıtlı değil.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-23T11:17:00"
  },
  {
    id: "c16",
    soru_id: "q15",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'genc-isci' etiketli kayıt çalıştırma koşullarını içeriyor; vardiya düzeni için doğrulanmış kayıt yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-20T09:27:00"
  },
  {
    id: "c17",
    soru_id: "q16",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'hafta-tatili' etiketli kayıtlar genel hesabı açıklıyor; yolda geçen sürenin çalışma süresine sayılması şirket bazlı olduğu için otomatik cevap üretilemedi.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-21T15:52:00"
  },

  // ── Uzman cevapları ──
  {
    id: "c18",
    soru_id: "q21",
    tip: "uzman",
    metin: "Süt izni çalışma süresi sayılır ve ücretli izin olarak puantaja işlenir; devamsızlık ya da eksik gün olarak gösterilmez. Günlük 1,5 saatlik süre, taraflar anlaşırsa toplu olarak da kullandırılabilir — bu durumda kullandırılan gün/saat puantaj notunda belirtilmelidir.",
    cevaplayan_id: "u4",
    referanslar: ["kb12", "kb21"],
    ekler: [],
    verified: true,
    verified_by: "u4",
    created_at: "2026-08-19T12:40:00"
  },
  {
    id: "c19",
    soru_id: "q22",
    tip: "uzman",
    metin: "Yıllık izin devri sınırsız değildir: izin, hak kazanıldığı yılı takip eden bir yıl içinde kullandırılmalıdır. Devredilen izinlerin yıl bazında ayrı takip edilmesi ve izin defterine işlenmesi gerekir. Ergene Tekstil'de devir bakiyesi bordro dönemiyle birlikte kontrol ediliyor.",
    cevaplayan_id: "u3",
    referanslar: ["kb8"],
    ekler: ["izin-devir-takip.xlsx"],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-17T14:20:00"
  },
  {
    id: "c20",
    soru_id: "q23",
    tip: "uzman",
    metin: "İhbar tazminatı giydirilmiş brüt ücret üzerinden hesaplanır; hesaplanan tutardan yalnızca gelir vergisi ve damga vergisi kesilir, SGK primi kesilmez. Kıdem tazminatından farkı budur.",
    cevaplayan_id: "u3",
    referanslar: ["kb10"],
    ekler: [],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-16T11:05:00"
  },
  {
    id: "c21",
    soru_id: "q24",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'fazla-mesai' etiketli kayıtlar oran hesabını açıklıyor; serbest zaman kullandırımı için doğrulanmış kayıt yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-15T13:22:00"
  },
  {
    id: "c22",
    soru_id: "q24",
    tip: "uzman",
    metin: "Çalışan talep ederse fazla çalıştığı her saat karşılığında bir saat otuz dakika serbest zaman kullanabilir. Serbest zaman, çalışanın talebinden itibaren altı ay içinde iş günlerinde ve kesintisiz olarak kullandırılır. Işıldak Lojistik'te bu tercih puantaj notunda ayrıca işaretleniyor.",
    cevaplayan_id: "u4",
    referanslar: ["kb31"],
    ekler: [],
    verified: true,
    verified_by: "u4",
    created_at: "2026-08-15T16:10:00"
  },
  {
    id: "c23",
    soru_id: "q25",
    tip: "uzman",
    metin: "Asgari ücret desteği, ilgili yıl için belirlenen tutar üzerinden ve aylık prim/hizmet belgesini yasal süresinde veren işyerlerine uygulanır. Destekten yararlanmak için prim borcu bulunmaması ve kayıt dışı çalışan tespiti olmaması gerekir. Tutar ve yürürlük ayları her yıl kararla belirlenir.",
    cevaplayan_id: "u4",
    referanslar: ["kb13"],
    ekler: [],
    verified: true,
    verified_by: "u4",
    created_at: "2026-08-14T13:30:00"
  },
  {
    id: "c24",
    soru_id: "q26",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'sgk-tavan' etiketli kayıt tavan aşımını açıklıyor; vardiya priminin bildirim kalemi şirket bazlı.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-13T14:12:00"
  },
  {
    id: "c25",
    soru_id: "q26",
    tip: "uzman",
    metin: "Vardiya primi ücretin eki niteliğinde olduğu için prime esas kazanca dahil edilir ve brüt ücretle birlikte bildirilir; ayrı bir istisna kalemi değildir. Tavanı aşan kısımdan prim kesilmez, ancak gelir vergisi matrahına dahil edilir.",
    cevaplayan_id: "u3",
    referanslar: ["kb7"],
    ekler: [],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-13T16:45:00"
  },
  {
    id: "c26",
    soru_id: "q27",
    tip: "uzman",
    metin: "İşe başlatılmayan çalışan için boşta geçen en çok dört aylık ücret, ilgili aylara mal edilerek SGK'ya bildirilir; bildirim, kararın kesinleşmesini takip eden ayın sonuna kadar yapılmalıdır. Bu süre hizmet süresine de eklenir.",
    cevaplayan_id: "u3",
    referanslar: ["kb19"],
    ekler: [],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-12T17:05:00"
  },
  {
    id: "c27",
    soru_id: "q28",
    tip: "uzman",
    metin: "Ay içinde işe giren çalışanda eksik gün gerekçesi \"işe giriş\" olarak bildirilir; ayrı bir istirahat veya izin kodu kullanılmaz. Eksik gün sayısı, işe giriş tarihinden ayın sonuna kadar geçen gün sayısına göre hesaplanır.",
    cevaplayan_id: "u4",
    referanslar: ["kb12", "kb26"],
    ekler: [],
    verified: true,
    verified_by: "u4",
    created_at: "2026-08-10T11:35:00"
  },
  {
    id: "c28",
    soru_id: "q29",
    tip: "uzman",
    metin: "Otomatik katılımda çalışan, sisteme dahil edildiğinin kendisine bildirildiği tarihten itibaren iki ay içinde cayma hakkını kullanabilir. Cayma hâlinde ödenen katkı payları varsa getirisiyle birlikte iade edilir.",
    cevaplayan_id: "u4",
    referanslar: ["kb6"],
    ekler: [],
    verified: true,
    verified_by: "u4",
    created_at: "2026-08-09T13:15:00"
  },
  {
    id: "c29",
    soru_id: "q30",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'kismi-zamanli-calisma' etiketli kayıt tam zamanlıya geçişi açıklıyor; gün sayısı bildirimi için doğrulanmış kayıt yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-08T16:09:00"
  },
  {
    id: "c30",
    soru_id: "q30",
    tip: "uzman",
    metin: "Kısmi süreli çalışanda SGK gün sayısı, ay içinde fiilen çalışılan saatlerin günlük 7,5 saate bölünmesiyle bulunur; küsurat tama tamamlanır. Kalan günler için eksik gün gerekçesi \"kısmi süreli çalışma\" olarak bildirilir.",
    cevaplayan_id: "u3",
    referanslar: ["kb20"],
    ekler: [],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-08T18:20:00"
  },
  {
    id: "c31",
    soru_id: "q31",
    tip: "uzman",
    metin: "Gelir vergisi istisnası, asgari ücretin vergi matrahına isabet eden kısmı üzerinden hesaplanır ve tüm çalışanlara uygulanır. İstisna tutarı bordroda ayrı satırda gösterilmeli; kümülatif matrah hesabında istisna sonrası tutar dikkate alınmalıdır.",
    cevaplayan_id: "u3",
    referanslar: ["kb27", "kb13"],
    ekler: [],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-07T12:25:00"
  },
  {
    id: "c32",
    soru_id: "q32",
    tip: "otomatik",
    metin: "Bu konuda kayıtlı bilgi bulunamadı. 'istirahat-raporu' etiketli kayıt çalışmadı bildirimini açıklıyor; eksik gün kodu eşleşmesi doğrulanmış kayıtta yok.",
    cevaplayan_id: null,
    referanslar: [],
    ekler: [],
    bulunamadi: true,
    verified: false,
    verified_by: null,
    created_at: "2026-08-06T14:42:00"
  },
  {
    id: "c33",
    soru_id: "q32",
    tip: "uzman",
    metin: "İstirahatli günler için eksik gün gerekçesi \"istirahat\" olarak bildirilir ve ayrıca çalışmadı bildirimi yapılır. Çalışmadı bildiriminin eksikliği idari para cezasına yol açar; rapor bitiş tarihini takip eden ilk iş günü kontrol edilmelidir.",
    cevaplayan_id: "u4",
    referanslar: ["kb28"],
    ekler: [],
    verified: true,
    verified_by: "u4",
    created_at: "2026-08-06T17:00:00"
  },
  {
    id: "c35",
    soru_id: "q19",
    tip: "otomatik",
    metin: "kb24 numaralı KB kaydına göre: kısmi süreli çalışanda hafta tatili ücreti, çalışılan süreyle orantılı olarak hesaplanır; tam süreli çalışan gibi tam gün ücreti ödenmez.",
    cevaplayan_id: null,
    referanslar: ["kb24", "kb20"],
    ekler: [],
    verified: false,
    verified_by: null,
    created_at: "2026-08-24T08:20:25"
  },
  {
    id: "c34",
    soru_id: "q33",
    tip: "uzman",
    metin: "Fazla çalışma için işçinin yazılı onayı gerekir. Onayın her yıl başında yenilenmesi zorunlu değildir; sözleşmede süresiz verilmiş bir onay geçerlidir. Ancak uygulamada onayın yıllık yenilenmesi ispat kolaylığı sağladığı için tavsiye edilir.",
    cevaplayan_id: "u3",
    referanslar: ["kb31"],
    ekler: [],
    verified: true,
    verified_by: "u3",
    created_at: "2026-08-05T11:40:00"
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
  // V40: "guncellendi" artık ayrı bir durum değil, kapanışın sonucu.
  {
    id: "f3",
    hedef_tip: "kb_kaydi",
    hedef_id: "kb6",
    bildiren_id: "u6",
    gerekce: "Yaş aralığının tam olarak kaç olduğu yazılmamış.",
    durum: "kapandi",
    sonuc: "guncellendi",
    aciklama: "Otomatik BES yaş aralığı (18–45) kayda eklendi, dönem bilgisi netleştirildi.",
    guncelleyen_id: "u4",
    tarih: "2026-08-08T14:00:00",
    guncelleme_tarihi: "2026-08-09T10:20:00"
  },
  // V40: Kapandı sekmesinde iki sonucun yan yana görünmesi için ikinci örnek.
  {
    id: "f5",
    hedef_tip: "cevap",
    hedef_id: "c3",
    bildiren_id: "u1",
    gerekce: "Kıdem tazminatı tavanının bu cevapta eski tutarla anlatıldığını düşünüyorum.",
    durum: "kapandi",
    sonuc: "degisiklik_gerekmedi",
    aciklama: "Cevapta verilen tavan tutarı, sorunun ilgili olduğu dönem için doğru. Yürürlükteki tutar cevabın sonunda ayrıca belirtiliyor, güncelleme gerekmedi.",
    uzman_yaniti: "Cevapta verilen tavan tutarı, sorunun ilgili olduğu dönem için doğru. Yürürlükteki tutar cevabın sonunda ayrıca belirtiliyor, güncelleme gerekmedi.",
    yanitlayan_id: "u3",
    yanit_kaynak: { url: "https://www.sgk.gov.tr", baslik: "SGK — Prime esas kazanç tutarları" },
    bildiren_onayi: "anladi",
    guncelleyen_id: "u3",
    tarih: "2026-08-11T09:15:00",
    guncelleme_tarihi: "2026-08-12T16:40:00"
  },
  {
    id: "f4",
    hedef_tip: "kb_kaydi",
    hedef_id: "kb9",
    bildiren_id: "u1",
    gerekce: "Yemek kartı ödemesinin kıdem tazminatı hesabına her durumda dahil edildiğini düşünüyorum; kayıtta süreklilik şartı yazdığı için bilgi eksik veya hatalı olabilir.",
    durum: "acik",
    guncelleyen_id: null,
    tarih: "2026-08-23T15:40:00"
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

// ---------- ŞİRKET DOKÜMANLARI (V42 — şirket dosyasına yüklenen belgeler) ----------
// Şirkete özel, tanımı gereği gizli belgeler: puantaj takvimi, prosedür, talimat.
// `bolumler` yalnızca bir önizleme metni değil, Dasi'nin OKUDUĞU birimdir:
// otomatik cevap eşleşmesi bölüm bazında yapılır ve cevabın kaynağı olarak
// "belge + bölüm" gösterilir (bkz. api-client.js → dokumanEslesmesiBul).
// Prototipte gerçek dosya baytları yok; oturum içinde yüklenen dosyaların
// içeriği api-client.js'teki bellek deposunda tutulur (bkz. dosyaDepo).
export const mockSirketDokumanlari = [
  {
    id: "dok1",
    sirket_id: "s1",
    ad: "Ergene Tekstil Puantaj ve Bordro Takvimi 2026",
    dosya_adi: "ergene-puantaj-bordro-takvimi-2026.pdf",
    tur: "pdf",
    boyut: 412_000,
    yukleyen_id: "u1",
    tarih: "2026-03-02T10:24:00",
    gizlilik_sinifi: "sirkete_ozel",
    tag_id: ["t9", "t14"],
    durum: "hazir",
    dasi_indeksli: true,
    surum: "2026-1",
    ozet: "Aylık puantaj kapanışı, fazla mesai onay akışı ve eksik gün bildirim takvimi.",
    bolumler: [
      {
        baslik: "1. Puantaj kapanışı",
        metin: "Ergene Tekstil puantajı her ayın 24'ünde saat 17:00'de kapanır. 24'ü hafta sonuna denk gelirse kapanış önceki iş gününe çekilir. Kapanıştan sonra gelen devamsızlık ve vardiya değişiklikleri bir sonraki dönemin puantajına yazılır; geriye dönük düzeltme yalnızca Operasyon Grup Yöneticisi onayıyla yapılır."
      },
      {
        baslik: "2. Fazla mesai onay akışı",
        metin: "Fazla mesai, vardiya sorumlusunun onayıyla puantaj sistemine girilir ve ay içinde 30 saati aşan taleplerde İnsan Kaynakları'nın ikinci onayı aranır. Onaysız girilen fazla mesai bordroya yansıtılmaz, bir sonraki dönemde düzeltme kaydı olarak işlenir. Fazla mesai yerine serbest zaman tercih edilecekse talep aynı ay içinde yazılı olarak bildirilir."
      },
      {
        baslik: "3. Eksik gün bildirimi",
        metin: "Eksik gün gerekçe kodları puantaj kapanışıyla birlikte bordro ekibine iletilir. Raporlu günler, istirahat kâğıdının sisteme yüklenmiş olması koşuluyla eksik gün olarak bildirilir. Kod ile rapor tarihlerinin örtüşmediği kayıtlar bordro öncesi kontrol listesine düşer."
      }
    ]
  },
  {
    id: "dok2",
    sirket_id: "s1",
    ad: "Mavi Yaka İhbar Öneli ve Fesih Prosedürü",
    dosya_adi: "ergene-ihbar-oneli-fesih-proseduru.docx",
    tur: "docx",
    boyut: 96_400,
    yukleyen_id: "u2",
    tarih: "2026-05-19T14:05:00",
    gizlilik_sinifi: "sirkete_ozel",
    tag_id: ["t11", "t16"],
    durum: "hazir",
    dasi_indeksli: true,
    surum: "3",
    ozet: "Mavi yaka kadroda ihbar öneli süreleri ve fesih dosyası hazırlık adımları.",
    bolumler: [
      {
        baslik: "1. İhbar öneli süreleri",
        metin: "Mavi yaka kadroda ihbar öneli, kanuni sürelerin üzerinde uygulanır: kıdemi 6 aya kadar olanda 4 hafta, 6 ay–1,5 yıl arasında 6 hafta, 1,5–3 yıl arasında 8 hafta, 3 yıldan fazla olanda 10 hafta. Toplu iş sözleşmesinden gelen bu artırım yalnızca üretim kadrosu için geçerlidir; beyaz yaka kadroda kanuni süreler uygulanır."
      },
      {
        baslik: "2. Fesih dosyası hazırlığı",
        metin: "Fesih bildirimi öncesinde savunma yazısı, devamsızlık tutanakları ve varsa disiplin kurulu kararı tek dosyada toplanır. Çıkış kodu, fesih nedeni ve yapılan ödemelerle uyumlu seçilir; kıdem tazminatı ödenecekse istifa kodu kullanılmaz. Dosya, çıkış bildirgesinden önce Müşteri Temsilcisi tarafından kontrol edilir."
      }
    ]
  },
  {
    id: "dok3",
    sirket_id: "s1",
    ad: "Yıllık İzin Devir ve Kullanım Talimatı",
    dosya_adi: "ergene-yillik-izin-talimati.pdf",
    tur: "pdf",
    boyut: 188_200,
    yukleyen_id: "u1",
    tarih: "2026-01-15T09:40:00",
    gizlilik_sinifi: "sirkete_ozel",
    tag_id: ["t8"],
    durum: "hazir",
    dasi_indeksli: true,
    surum: "2026-1",
    ozet: "İzin taleplerinin akışı, devir sınırı ve üretim duruş dönemlerinde toplu izin.",
    bolumler: [
      {
        baslik: "1. İzin talebi ve onay",
        metin: "Yıllık izin talebi en az 10 gün önce sisteme girilir; vardiya sorumlusu ve bölüm yöneticisi onayından sonra izin kartına işlenir. Üretimin durduğu Temmuz'un ilk iki haftasında toplu izin uygulanır ve bu dönem herkesin izin bakiyesinden düşülür."
      },
      {
        baslik: "2. Devir ve bakiye takibi",
        metin: "Devreden izin bakiyesi en fazla 10 gün olarak taşınır; aşan kısım bir sonraki yılın ilk çeyreğinde kullandırılır. İzin bakiyesi bordro ekibine her çeyrek sonunda izin devir takip dosyasıyla iletilir. İşten ayrılışta kullanılmayan izin, ayrılış tarihindeki giydirilmiş brüt ücret üzerinden ödenir."
      }
    ]
  },
  {
    id: "dok4",
    sirket_id: "s2",
    ad: "Şube Bazlı SGK Bildirim Rehberi",
    dosya_adi: "isildak-sube-sgk-bildirim-rehberi.pdf",
    tur: "pdf",
    boyut: 341_800,
    yukleyen_id: "u2",
    tarih: "2026-04-08T11:15:00",
    gizlilik_sinifi: "sirkete_ozel",
    tag_id: ["t1"],
    durum: "hazir",
    dasi_indeksli: true,
    surum: "2",
    ozet: "İzmir ve Mersin şubelerinin ayrı işyeri dosyaları üzerinden bildirim akışı.",
    bolumler: [
      {
        baslik: "1. İşyeri dosyaları",
        metin: "Işıldak Lojistik'in İstanbul merkez, İzmir ve Mersin şubeleri için üç ayrı SGK işyeri dosyası vardır. İşe giriş, işten ayrılış ve aylık prim/hizmet belgesi bildirimleri çalışanın fiilen çalıştığı şubenin dosyası üzerinden yapılır. Şubeler arası görevlendirmede nakil bildirimi yapılmadan puantaj aktarılmaz."
      },
      {
        baslik: "2. Teşvik takibi",
        metin: "Teşvikler işyeri dosyası bazında izlenir; yeni açılan dosyaya eski dosyanın teşvik hakları otomatik taşınmaz. Dosya bazında borç sorgusu her ayın 20'sinde yapılır, borç görünen dosyada teşvik uygulanmadan önce Müşteri Temsilcisi bilgilendirilir."
      },
      {
        baslik: "3. Bildirim takvimi",
        metin: "İşe giriş bildirgesi çalışma başlangıcından önce, işten ayrılış bildirgesi ayrılışı takip eden 10 gün içinde verilir. Aylık prim ve hizmet belgesi, takip eden ayın 26'sına kadar gönderilir; şube listeleri merkez tarafından 22'sinde kilitlenir."
      }
    ]
  },
  {
    id: "dok5",
    sirket_id: "s2",
    ad: "Puantaj Gönderim Kontrol Listesi",
    dosya_adi: "isildak-puantaj-kontrol-listesi.xlsx",
    tur: "xlsx",
    boyut: 54_600,
    yukleyen_id: "u6",
    tarih: "2026-08-20T16:32:00",
    gizlilik_sinifi: "sirkete_ozel",
    tag_id: ["t9", "t14"],
    // Yeni yüklenen belge: metin çıkarımı ve indeksleme sürüyor. Bu durumdaki
    // belge listede görünür ve indirilebilir ama Dasi kaynak olarak kullanmaz.
    durum: "isleniyor",
    dasi_indeksli: false,
    surum: "1",
    ozet: "Puantaj gönderimi öncesi kontrol adımları (indeksleme sürüyor).",
    bolumler: []
  },
  {
    id: "dok6",
    sirket_id: "s3",
    ad: "Vardiya Planı Kilitleme Prosedürü",
    dosya_adi: "kaya-vardiya-kilitleme-proseduru.docx",
    tur: "docx",
    boyut: 74_900,
    yukleyen_id: "u1",
    tarih: "2026-02-11T13:50:00",
    gizlilik_sinifi: "sirkete_ozel",
    tag_id: ["t9"],
    durum: "hazir",
    dasi_indeksli: true,
    surum: "1",
    ozet: "Vardiya planının ayın 20'sinde kilitlenmesi ve sonraki döneme aktarım.",
    bolumler: [
      {
        baslik: "1. Kilitleme takvimi",
        metin: "Kaya Otomotiv vardiya planı her ayın 20'sinde kilitlenir. Kilitlemeden sonra gelen vardiya değişiklikleri bir sonraki döneme yazılır, cari dönem puantajına işlenmez. İstisnai değişiklikler yalnızca üretim müdürünün yazılı talebiyle açılır."
      }
    ]
  },
  {
    id: "dok7",
    sirket_id: "s5",
    ad: "Taşeron İSG Eğitim Kayıt Talimatı",
    dosya_adi: "demir-taseron-isg-egitim-talimati.pdf",
    tur: "pdf",
    boyut: 268_400,
    yukleyen_id: "u6",
    tarih: "2026-06-24T15:10:00",
    gizlilik_sinifi: "sirkete_ozel",
    tag_id: ["t17"],
    durum: "hazir",
    dasi_indeksli: true,
    surum: "2",
    ozet: "Taşeron çalışanların İSG eğitim kayıtlarının hangi dosyada tutulacağı.",
    bolumler: [
      {
        baslik: "1. Kayıtların tutulduğu dosya",
        metin: "Taşeron çalışanların İSG eğitim kayıtları, eğitimi kim verdiyse onun dosyasında saklanır: eğitim asıl işveren organizasyonunda verildiyse kayıt Demir İnşaat'ın İSG dosyasına, taşeron kendi programıyla verdiyse taşeronun dosyasına işlenir. Her iki hâlde de eğitim katılım tutanağının bir kopyası saha giriş dosyasına eklenir."
      },
      {
        baslik: "2. Saha girişi ve denetim",
        metin: "Eğitim kaydı olmayan taşeron çalışanına saha kartı verilmez. Denetimde ibraz edilmek üzere katılım tutanakları, eğitim içeriği ve eğiticinin belgesi birlikte arşivlenir; arşiv süresi çalışanın sahadan ayrılışından itibaren beş yıldır."
      }
    ]
  },
  {
    id: "dok8",
    sirket_id: "s5",
    ad: "Bordro Teslim ve Ücret Zarfı Politikası",
    dosya_adi: "demir-bordro-teslim-politikasi.pdf",
    tur: "pdf",
    boyut: 205_700,
    yukleyen_id: "u6",
    tarih: "2026-07-07T10:02:00",
    gizlilik_sinifi: "sirkete_ozel",
    tag_id: ["t14"],
    durum: "hazir",
    dasi_indeksli: true,
    surum: "1",
    ozet: "Bordro ve ücret hesap pusulasının teslim yöntemi, imza ve arşiv kuralları.",
    bolumler: [
      {
        baslik: "1. Teslim yöntemi",
        metin: "Ücret hesap pusulası, ödeme gününden en geç iki iş günü sonra çalışanın kurumsal e-posta adresine şifreli olarak iletilir. Kurumsal e-postası olmayan saha çalışanlarına basılı pusula, şantiye şefi aracılığıyla imza karşılığı teslim edilir."
      },
      {
        baslik: "2. İmza ve arşiv",
        metin: "İmzalı pusula nüshaları şantiye bazında toplanır ve ay sonunda merkez insan kaynaklarına iletilir. Elektronik teslimde e-posta gönderim kaydı ispat belgesi olarak saklanır. Pusula arşivi en az beş yıl saklanır; taşeron çalışanların pusulaları bu arşive dahil edilmez."
      }
    ]
  }
];

// ---------- HAFTALIK BÜLTEN (mock — gerçek scraper yerine sabit örnek) ----------
export const mockBulten = [
  // V29: Bülten GÜNLÜK değil HAFTALIK — her Pazartesi bir sayı yayımlanır
  // (config.js UYGULAMA.bultenGonderimGunu). Bu yüzden tüm `tarih` alanları
  // Pazartesi gününe denk gelir; ekran kayıtları haftalık sayı olarak gruplar.
  // Doğrulanabilir: 2026-07-27, 08-03, 08-10, 08-17 → hepsi Pazartesi.

  // ── 17 Ağustos 2026 · bu haftanın sayısı ──
  { id: "b1", tarih: "2026-08-17", ozet: "2026 yılı asgari ücret tespit kararı Resmî Gazete'de yayımlandı; brüt/net tutarlar ve işveren maliyeti güncellendi.", kapak_gorseli_url: "assets/bulten/asgari-ucret.jpg", ilgili_mevzuat_icerik_id: ["mk9"], gonderim_saati: "09:00" },
  { id: "b2", tarih: "2026-08-17", ozet: "Çalışan kişisel verilerinde aydınlatma yükümlülüğüne dair KVKK açıklaması yayımlandı.", kapak_gorseli_url: "assets/bulten/kvkk-genel.jpg", ilgili_mevzuat_icerik_id: ["mk10"], gonderim_saati: "09:00" },
  { id: "b3", tarih: "2026-08-17", ozet: "SGK prime esas kazanç tavanının dönemsel takibine dair kurum duyurusu güncellendi.", kapak_gorseli_url: "assets/bulten/sgk-tavan.jpg", ilgili_mevzuat_icerik_id: ["mk7"], gonderim_saati: "09:00" },

  // ── 10 Ağustos 2026 ──
  { id: "b4", tarih: "2026-08-10", ozet: "Otomatik BES kapsamındaki yaş aralığına ilişkin uygulama notu yenilendi.", kapak_gorseli_url: "assets/bulten/bes-otomatik.jpg", ilgili_mevzuat_icerik_id: ["mk6"], gonderim_saati: "09:00" },
  { id: "b5", tarih: "2026-08-10", ozet: "Yıllık ücretli izin kayıtlarının tutulmasına dair rehber içerik güncellendi.", kapak_gorseli_url: "assets/bulten/yillik-izin.jpg", ilgili_mevzuat_icerik_id: ["mk8"], gonderim_saati: "09:00" },
  { id: "b6", tarih: "2026-08-10", ozet: "İşyerinde dijital çalışan takibinde ölçülülük ve veri minimizasyonu ilkeleri hatırlatıldı.", kapak_gorseli_url: "assets/bulten/guvenlik-kamerasi.jpg", ilgili_mevzuat_icerik_id: ["mk31"], gonderim_saati: "09:00" },

  // ── 3 Ağustos 2026 ──
  { id: "b7", tarih: "2026-08-03", ozet: "Geçici iş göremezlikte çalışmadı bildirimi yükümlülüğü ve idari para cezası riski özetlendi.", kapak_gorseli_url: "assets/bulten/sgk-tavan.jpg", ilgili_mevzuat_icerik_id: ["mk26"], gonderim_saati: "09:00" },
  { id: "b8", tarih: "2026-08-03", ozet: "İşe iade arabuluculuğunda asıl/alt işverenin birlikte katılım şartı Anayasa Mahkemesi kararıyla iptal edildi.", kapak_gorseli_url: "assets/bulten/ise-iade.jpg", ilgili_mevzuat_icerik_id: ["mk17"], gonderim_saati: "09:00" },

  // ── 27 Temmuz 2026 ──
  { id: "b9", tarih: "2026-07-27", ozet: "Fazla mesainin ücret niteliği ve işveren açısından bordro riski üzerine yeni bir değerlendirme yayınlandı.", kapak_gorseli_url: "assets/bulten/fazla-mesai.jpg", ilgili_mevzuat_icerik_id: ["mk3"], gonderim_saati: "09:00" },
  { id: "b10", tarih: "2026-07-27", ozet: "Arabuluculuk tutanağı sonrası işe iade davası açılabilirliği netleşti.", kapak_gorseli_url: "assets/bulten/ise-iade.jpg", ilgili_mevzuat_icerik_id: ["mk4"], gonderim_saati: "09:00" },
  { id: "b11", tarih: "2026-07-27", ozet: "İşyerlerinde güvenlik kamerası kullanımına dair KVKK uyarıları güncellendi.", kapak_gorseli_url: "assets/bulten/guvenlik-kamerasi.jpg", ilgili_mevzuat_icerik_id: ["mk5"], gonderim_saati: "09:00" }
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
