// config.js — Uygulama konfigürasyonu
// PRD §9 / Mimari §13: "Config koddan ayrıştırılır (hard-coded değer/ortam bilgisi yok)"
// Gerçek ortamda bu değerler .env'den/derleme zamanı enjeksiyonla gelir.

export const UYGULAMA = {
  ad: 'datassist',
  altAd: 'Bilgi Bankası',
  surum: '0.1.0-prototip',
  ortam: 'prototip',
  bultenTaramaSaati: '09:00',    // PRD §4.7 — mock, gerçek zamanlanmış görev yok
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
    baslik: 'ANA MENÜ',
    maddeler: [
      { ad: 'Dasi',                 yol: 'dasi.html',          ikon: 'sparkle',  roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Ana Sayfa',            yol: 'ana-sayfa.html',     ikon: 'home',     roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Yeni Soru Sor',        yol: 'yeni-soru.html',     ikon: 'question', roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Sorular',              yol: 'sorular.html',       ikon: 'doc',      roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Eskalasyon Havuzu',    yol: 'havuz.html',         ikon: 'inbox',    roller: ['bilgi_uzmani', 'admin'], sayac: 'havuz',      saltOkur: ['admin'] },
      { ad: 'Doğrulama Kuyruğu',    yol: 'dogrulama.html',     ikon: 'verify',   roller: ['bilgi_uzmani', 'admin'], sayac: 'dogrulama',  saltOkur: ['admin'] },
      { ad: 'Raporlanan İçerikler', yol: 'raporlanan.html',    ikon: 'bell',     roller: ['bilgi_uzmani', 'admin'], sayac: 'raporlanan', saltOkur: ['admin'] }
    ]
  },
  {
    baslik: 'İÇERİK YÖNETİMİ',
    maddeler: [
      { ad: 'Bilgi Bankası',    yol: 'bilgi-bankasi.html', ikon: 'book',     roller: ['operasyon', 'bilgi_uzmani', 'admin'], saltOkur: ['operasyon'] },
      { ad: 'Etiketler',        yol: 'etiketler.html',     ikon: 'tag',      roller: ['bilgi_uzmani', 'admin'] },
      { ad: 'Şirketler',        yol: 'sirketler.html',     ikon: 'building', roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Know-how Notları', yol: 'know-how.html',      ikon: 'note',     roller: ['operasyon', 'bilgi_uzmani', 'admin'] },
      { ad: 'Bülten',           yol: 'bulten.html',        ikon: 'mail',     roller: ['operasyon', 'bilgi_uzmani', 'admin'], sayac: 'bulten' }
    ]
  },
  {
    baslik: 'YÖNETİM',
    maddeler: [
      { ad: 'Kullanıcılar',      yol: 'kullanicilar.html', ikon: 'user',   roller: ['admin'] },
      { ad: 'Roller ve Yetkiler', yol: 'roller.html',      ikon: 'roles',  roller: ['admin'] },
      { ad: 'Ayarlar',           yol: 'ayarlar.html',      ikon: 'gear',   roller: ['admin'] },
      { ad: 'Metrikler',         yol: 'metrikler.html',    ikon: 'chart',  roller: ['admin'] }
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
  acik: { ad: 'Açık', renk: 'notr' },
  otomatik_cevaplandi: { ad: 'Otomatik cevaplandı', renk: 'mavi' },
  cozuldu: { ad: 'Çözüldü', renk: 'yesil' },
  eskale_edildi: { ad: 'Eskale edildi', renk: 'amber' },
  // KB kaydı durumları
  oneri: { ad: 'Öneri', renk: 'notr' },
  onay_bekliyor: { ad: 'Onay bekliyor', renk: 'mavi' },
  yayinda: { ad: 'Yayında', renk: 'yesil' },
  reddedildi: { ad: 'Reddedildi', renk: 'kirmizi' },
  // Flag durumları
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

// Dasi durum makinesi — 14-dasi-etkilesim-sistemi.md §2 ve §6
// Asset yolları TEK YERDE: yeni animasyonlar geldiğinde yalnızca bu tablo değişir.
//
// Alanlar:
//   gorsel — statik PNG. Her zaman zorunlu: video'nun poster'ı, video yoksa da
//            gösterilen hâli, prefers-reduced-motion açıkken de bu kullanılır.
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
  idle:         { gorsel: 'assets/dasi/dasi-idle.png',      video: 'assets/dasi/dasi-idle.mp4', dongu: true, anahtar: 'siyah', mesaj: null },
  welcome:      { gorsel: 'assets/dasi/dasi-welcome.png',   video: 'assets/dasi/dasi-idle.mp4', dongu: true, anahtar: 'siyah', mesaj: 'Merhaba, sana nasıl yardımcı olabilirim?' },
  listening:    { gorsel: 'assets/dasi/dasi-listening.png', video: 'assets/dasi/dasi-idle.mp4', dongu: true, anahtar: 'siyah', mesaj: null },
  thinking:     { gorsel: 'assets/dasi/dasi-thinking.png', video: 'assets/dasi/dasi-thinking.mp4', dongu: true, anahtar: 'siyah', mesaj: 'Kaynakları kontrol ediyorum…' },
  // dongu YOK: 14 §3 gereği answering tek seferlik geçiş animasyonu — bir kez
  // oynar, son karede kalır. Cevap balonunun avatarında gösterilir.
  answering:    { gorsel: 'assets/dasi/dasi-answering.png', video: 'assets/dasi/dasi-answering.mp4', anahtar: 'siyah', mesaj: null },
  success:      { gorsel: 'assets/dasi/dasi-success.png',      mesaj: 'Tamamdır, bunu çözdük.' },
  'not-found':  { gorsel: 'assets/dasi/dasi-not-found.png',    mesaj: 'Bu konuda doğrulanmış bir bilgi bulamadım.' },
  'expert-help':{ gorsel: 'assets/dasi/dasi-expert-help.png',  mesaj: 'Sorunu uzman ekibe yönlendiriyorum.' },
  error:        { gorsel: 'assets/dasi/dasi-error.png',        mesaj: 'Şu anda işlemi tamamlayamadım. Lütfen tekrar dene.' },
  'deep-research': { gorsel: 'assets/dasi/dasi-thinking.png', video: 'assets/dasi/dasi-thinking.mp4', dongu: true, anahtar: 'siyah', mesaj: 'Güvenilir kaynaklarda daha detaylı araştırıyorum…' }
};
