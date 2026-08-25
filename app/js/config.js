// config.js — Uygulama konfigürasyonu
// PRD §9 / Mimari §13: "Config koddan ayrıştırılır (hard-coded değer/ortam bilgisi yok)"
// Gerçek ortamda bu değerler .env'den/derleme zamanı enjeksiyonla gelir.

export const UYGULAMA = {
  ad: 'datassist',
  altAd: 'Bilgi Bankası',
  surum: '0.1.0-prototip',
  ortam: 'prototip',
  // PRD §4.7 — bülten HAFTALIK yayımlanır: her Pazartesi. Prototipte mock;
  // gerçek zamanlanmış görev Faz 2'de devreye girer (11 §2).
  bultenPeriyodu: 'haftalik',
  bultenGonderimGunu: 1,           // 0=Pazar … 1=Pazartesi
  bultenGonderimGunuAdi: 'Pazartesi',
  bultenTaramaSaati: '09:00',
  asistanAdi: 'Dasi'
};

// ═══════════════════════════════════════════════════════════════════════════
// SIDEBAR YAPISI
//
// Kaynak: ornek-tasarim.png referans görselindeki sidebar birebir + rol filtresi
// 03-veri-modeli-ve-mimari.md §8'den. §8'in hiçbir route'u silinmedi/yeniden
// adlandırılmadı — yalnızca görseldeki gruplamaya göre ayrı satırlara bölündü.
//
// roller: bu maddeyi görecek roller (03 §8 + PRD §3 + 06-raci-matrisi)
// saltOkur: maddeyi görür ama aksiyon alamaz (sayfa içinde uygulanır)
// ═══════════════════════════════════════════════════════════════════════════

export const SIDEBAR = [
  {
    // Herkesin gördüğü çekirdek. "Yeni Soru Sor" kaldırıldı: soru sorma
    // deneyimi zaten Dasi üzerinden yürüyor, ikinci bir giriş kapısı menüyü
    // şişiriyordu (yeni-soru.html duruyor, doğrudan bağlantıyla erişilebilir).
    baslik: 'Ana',
    maddeler: [
      { ad: 'Dasi',      yol: 'dasi.html',      ikon: 'sparkle', roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Ana Sayfa', yol: 'ana-sayfa.html', ikon: 'home',    roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Sorular',   yol: 'sorular.html',   ikon: 'doc',     roller: ['operasyon', 'bilgi_uzmani', 'admin'] }
    ]
  },
  {
    // Uzman/admin iş kuyrukları. Operasyon kullanıcısında bu grup hiç
    // görünmez, dolayısıyla onun menüsü "Ana" ve "Bilgi"den ibaret kalır.
    // V44: "Doğrulama Kuyruğu" kaldırıldı — Bilgi Bankası'na kayıt girmek için
    // onay kademesi yok, uzman cevabı doğrudan kalıcı bilgiye dönüşüyor.
    baslik: 'İş Akışı',
    maddeler: [
      { ad: 'Eskalasyon Havuzu',    yol: 'havuz.html',      ikon: 'inbox',  roller: ['bilgi_uzmani', 'admin'], sayac: 'havuz',      saltOkur: ['admin'] },
      { ad: 'Raporlanan İçerikler', yol: 'raporlanan.html', ikon: 'bell',   roller: ['bilgi_uzmani', 'admin'], sayac: 'raporlanan', saltOkur: ['admin'] }
    ]
  },
  {
    baslik: 'Bilgi',
    maddeler: [
      { ad: 'Bilgi Bankası', yol: 'bilgi-bankasi.html', ikon: 'book',     roller: ['operasyon', 'bilgi_uzmani', 'admin'], saltOkur: ['operasyon'] },
      { ad: 'Şirketler',     yol: 'sirketler.html',     ikon: 'building', roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Operasyon Notları', yol: 'know-how.html',  ikon: 'note',     roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Bülten',        yol: 'bulten.html',        ikon: 'mail',     roller: ['operasyon', 'bilgi_uzmani', 'admin'], sayac: 'bulten' },
      { ad: 'Etiketler',     yol: 'etiketler.html',     ikon: 'tag',      roller: ['bilgi_uzmani', 'admin'] }
    ]
  },
  {
    baslik: 'Yönetim',
    maddeler: [
      { ad: 'Kullanıcılar',       yol: 'kullanicilar.html', ikon: 'user',  roller: ['admin'] },
      { ad: 'Roller ve Yetkiler', yol: 'roller.html',       ikon: 'roles', roller: ['admin'] },
      { ad: 'Ayarlar',            yol: 'ayarlar.html',      ikon: 'gear',  roller: ['admin'] },
      { ad: 'Metrikler',          yol: 'metrikler.html',    ikon: 'chart', roller: ['admin'] }
    ]
  }
];

export const ROL_ETIKETLERI = {
  operasyon: 'Operasyon Uzmanı',
  bilgi_uzmani: 'Bilgi Uzmanı',
  admin: 'Admin'
};

export const DURUM_ETIKETLERI = {
  // Soru durumları (03 §2)
  // V43: soruda 'acik' ara durumu yok. Kayıt oluşur oluşmaz ya Dasi cevaplar
  // ('otomatik_cevaplandi' — yalnızca Dasi ekranında görünür) ya da ortak
  // havuza düşer ('eskale_edildi'). Sorular ekranı yalnızca
  // 'eskale_edildi' + 'cozuldu' gösterir.
  otomatik_cevaplandi: { ad: 'Dasi çözdü', renk: 'mavi' },
  cozuldu: { ad: 'Çözüldü', renk: 'yesil' },
  eskale_edildi: { ad: 'Uzman bekliyor', renk: 'amber' },
  // KB kaydı durumları
  oneri: { ad: 'Öneri', renk: 'notr' },
  onay_bekliyor: { ad: 'Onay bekliyor', renk: 'mavi' },
  yayinda: { ad: 'Yayında', renk: 'yesil' },
  reddedildi: { ad: 'Reddedildi', renk: 'kirmizi' },
  // Flag durumları ('acik' yalnızca raporlanan içerik akışında kullanılır)
  acik: { ad: 'Açık', renk: 'notr' },
  inceleniyor: { ad: 'İnceleniyor', renk: 'mavi' },
  guncellendi: { ad: 'Güncellendi', renk: 'yesil' },
  kapandi: { ad: 'Kapandı', renk: 'notr' },
  // Şirket durumları
  onayli: { ad: 'Onaylı', renk: 'yesil' },
  // Etiket/genel
  aktif: { ad: 'Aktif', renk: 'yesil' },
  pasif: { ad: 'Pasif', renk: 'notr' },
  taslak: { ad: 'Taslak', renk: 'notr' },
  onaylandi: { ad: 'Onaylandı', renk: 'yesil' },
  arsiv: { ad: 'Arşiv', renk: 'notr' }
};

// 04-KVKK §3 — gizlilik sınıfları
export const GIZLILIK_SINIFLARI = [
  { id: 'genel',        ad: 'Genel',                  aciklama: 'Genele açık mevzuat bilgisi, kişi/şirket bilgisi içermez' },
  { id: 'sirkete_ozel', ad: 'Şirkete Özel',           aciklama: 'Belirli bir müşteri şirketle ilgili, kişisel veri içermez' },
  { id: 'kisisel_veri', ad: 'Kişisel Veri İçerir',    aciklama: 'TC kimlik no, ad-soyad, maaş vb. içerir — referanslarken maskelenir' }
];

// Kaynak tercihi — 03-veri-modeli-ve-mimari.md §4.
// Oradaki öncelik kuralı: önce resmi mevzuat (A-B-D-E), sonra kurum duyurusu,
// sonra içtihat (H), en son özel kaynak (J). Açıklamalar kullanıcıya bu sırayı
// ve her kaynağın ne olduğunu anlatmak için burada tutuluyor — seçim ekranında
// çıplak etiketler ("İçtihat") tek başına bir şey ifade etmiyordu.
export const KAYNAK_TERCIHLERI = [
  { id: 'resmi_mevzuat',  ad: 'Resmi Mevzuat',  ikon: 'scale',
    aciklama: 'Kanun, yönetmelik ve tebliğ metinleri. En yüksek öncelik.' },
  { id: 'kurum_duyurusu', ad: 'Kurum Duyurusu', ikon: 'bell',
    aciklama: 'SGK, GİB gibi kurumların güncel duyuru ve genelgeleri.' },
  { id: 'ictihat',        ad: 'İçtihat',        ikon: 'book',
    aciklama: 'Yargı kararları. Yorum gerektiren durumlar için.' },
  { id: 'tum_kaynaklar',  ad: 'Tüm Kaynaklar',  ikon: 'filter',
    aciklama: 'Hepsi öncelik sırasıyla taranır: mevzuat → duyuru → içtihat.' }
];

// ═══════════════════════════════════════════════════════════════════════════
// ŞİRKET DOKÜMANLARI (V42)
//
// Şirket dosyasına yüklenen belgelerin tür tablosu. Renk/ikon eşlemesi TEK
// YERDE: yeni bir dosya türü desteklenecekse yalnızca bu tabloya satır düşülür.
// `mime` alanı yükleme kutusundaki accept listesini de besler.
// ═══════════════════════════════════════════════════════════════════════════

export const DOKUMAN_TURLERI = {
  pdf:  { ad: 'PDF',          ikon: 'doc',  renk: 'kirmizi', uzanti: '.pdf',  mime: 'application/pdf' },
  docx: { ad: 'Word',         ikon: 'doc',  renk: 'mavi',    uzanti: '.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  xlsx: { ad: 'Excel',        ikon: 'calc', renk: 'yesil',   uzanti: '.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  pptx: { ad: 'PowerPoint',   ikon: 'chart',renk: 'turuncu', uzanti: '.pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' },
  txt:  { ad: 'Metin',        ikon: 'note', renk: 'notr',    uzanti: '.txt',  mime: 'text/plain' },
  md:   { ad: 'Markdown',     ikon: 'note', renk: 'notr',    uzanti: '.md',   mime: 'text/markdown' },
  csv:  { ad: 'CSV',          ikon: 'calc', renk: 'yesil',   uzanti: '.csv',  mime: 'text/csv' },
  eml:  { ad: 'E-posta',      ikon: 'mail', renk: 'mor',     uzanti: '.eml',  mime: 'message/rfc822' }
};

export const DOKUMAN_YUKLEME = {
  // Prototip sınırı: yüklenen dosya oturum belleğinde tutulduğu için büyük
  // dosyalar bilinçli olarak reddedilir. Gerçek ortamda bu sınır dosya
  // deposunun (S3/Blob) sınırıdır ve sunucu tarafında da doğrulanır.
  enBuyukBoyut: 10 * 1024 * 1024,
  // Metin çıkarımı prototipte yalnızca düz metin türlerinde çalışır; diğer
  // türlerde belgeyi Dasi'ye okutmak için özet/not alanı kullanılır.
  metinTurleri: ['txt', 'md', 'csv', 'eml']
};

// Karşılama ekranının altındaki keşif bağlantıları. Sidebar'da zaten var olan
// hedefler; burada pill/chip değil DÜZ BAĞLANTI olarak durur ki soru kutusunun
// yanındaki aksiyonlarla karışmasın (bkz. NOTLAR.md — chip hiyerarşisi).
export const KESIF_BAGLANTILARI = [
  { ad: 'Bilgi Bankası\'nın tamamı', yol: 'bilgi-bankasi.html', ikon: 'book' },
  { ad: 'Bu haftanın mevzuat bülteni', yol: 'bulten.html',      ikon: 'receipt' }
];

// Dasi durum makinesi — 14-dasi-etkilesim-sistemi.md §2 ve §6
// Asset yolları TEK YERDE: yeni animasyonlar geldiğinde yalnızca bu tablo değişir.
//
// Alanlar:
//   gorsel — statik PNG. Her zaman zorunlu: video'nun poster'ı, video yoksa da
//            gösterilen hâli, prefers-reduced-motion açıkken de bu kullanılır.
//            Tek seferlik animasyon bittiğinde de buna dönülür — son video
//            karesinde donup kalmaz. Tüm state'ler şimdilik aynı nötr görseli
//            paylaşıyor; state'e özel görseller geldikçe ayrıştırılır.
//   video  — opsiyonel. Dosya varsa oynatılır; yoksa veya açılamazsa sessizce
//            gorsel'e düşülür (bkz. dasi.js → medyaYaz). Yani bir state'e video
//            eklemek için tek yapılacak: dosyayı koyup buraya satırı yazmak.
//   anahtar— 'siyah': videonun zemini siyah kaydedilmiş, çalışma anında taşma
//            dolgusuyla saydamlaştırılır (bkz. dasi.js → siyahZeminiAyir).
//            Alpha kanallı bir sürüm geldiğinde bu alan kaldırılmalı.
//   dongu  — true: sürekli loop (idle/listening/thinking/deep-research — 14 §3).
//            false/yok: 1 kez oynar, son karede durur (welcome/success/error…).
//   sonra  — tek seferlik animasyon bitince otomatik geçilecek durum.
//            Örn. welcome intro'su bitince idle loop'una devretmek için.
export const DASI_ASSETLERI = {
  // idle / welcome / listening AYNI video dosyasını paylaşıyor. Bunlar Dasi'nin
  // "nötr bekleme" hâlleri; ayrı animasyonları gelene kadar idle loop'u üçü için
  // de doğru görüntü. Aynı dosyayı göstermelerinin ikinci bir faydası var:
  // medyaYaz aynı kaynağı görünce <video>'yu yeniden kurmuyor, dolayısıyla
  // açılıştaki idle→welcome→listening zinciri loop'u baştan başlatmadan,
  // kesintisiz akıyor. Yalnızca alttaki durum yazısı değişiyor.
  idle:         { gorsel: 'assets/dasi/dasi-genel.png',      video: 'assets/dasi/dasi-idle.mp4', dongu: true, anahtar: 'siyah', mesaj: null },
  welcome:      { gorsel: 'assets/dasi/dasi-genel.png',   video: 'assets/dasi/dasi-idle.mp4', dongu: true, anahtar: 'siyah', mesaj: 'Merhaba, sana nasıl yardımcı olabilirim?' },
  listening:    { gorsel: 'assets/dasi/dasi-genel.png', video: 'assets/dasi/dasi-idle.mp4', dongu: true, anahtar: 'siyah', mesaj: null },
  thinking:     { gorsel: 'assets/dasi/dasi-genel.png', video: 'assets/dasi/dasi-thinking.mp4', dongu: true, anahtar: 'siyah', mesaj: 'Kaynakları kontrol ediyorum…' },
  // dongu YOK: 14 §3 gereği answering tek seferlik geçiş animasyonu — bir kez
  // oynar, son karede kalır. Cevap balonunun avatarında gösterilir.
  answering:    { gorsel: 'assets/dasi/dasi-genel.png', video: 'assets/dasi/dasi-answering.mp4', anahtar: 'siyah', mesaj: null },
  // dongu YOK: tek sefer oynar, sonra nötr görsele döner.
  success:      { gorsel: 'assets/dasi/dasi-genel.png', video: 'assets/dasi/dasi-success.mp4', anahtar: 'siyah', mesaj: 'Tamamdır, bunu çözdük.' },
  'not-found':  { gorsel: 'assets/dasi/dasi-genel.png',    mesaj: 'Bu konuda doğrulanmış bir bilgi bulamadım.' },
  // dongu AÇIK: bu animasyon yönlendirme işlenirken yazıyor göstergesinde
  // gösteriliyor (thinking gibi bir bekleme hâli), süre değişken olabildiği
  // için loop gerekiyor. Metin işlem bitince ayrı balonda geliyor.
  'expert-help':{ gorsel: 'assets/dasi/dasi-genel.png', video: 'assets/dasi/dasi-expert-help.mp4', dongu: true, anahtar: 'siyah', mesaj: 'Sorunu uzman ekibe yönlendiriyorum.' },
  // dongu YOK: tek sefer oynar, sonra nötr görsele döner.
  error:        { gorsel: 'assets/dasi/dasi-error.png', video: 'assets/dasi/dasi-error.mp4', anahtar: 'siyah', mesaj: 'Şu anda işlemi tamamlayamadım. Lütfen tekrar dene.' },
  'deep-research': { gorsel: 'assets/dasi/dasi-genel.png', video: 'assets/dasi/dasi-thinking.mp4', dongu: true, anahtar: 'siyah', mesaj: 'Güvenilir kaynaklarda daha detaylı araştırıyorum…' }
};
