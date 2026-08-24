# Prototip Notu — Datassist Bilgi Bankası
**Bu doküman, vibe coding ile ilk prototipi üretirken hangi kısımların gerçek, hangilerinin basitleştirilmiş (mock) olacağını netleştirir. Diğer ürün dokümanları (00-10) hedef ürünü tarif eder — bu doküman sadece "ilk kodlama turunda ne yapılır, ne ertelenir" sorusuna cevap verir. Kodlama ajanı bu dosyayı diğer dokümanlarla birlikte, sınır çizen referans olarak kullanmalıdır.**

---

## 1. Genel İlke

Ürün dokümanlarındaki hiçbir fonksiyonel gereksinim veya akış **yanlış** değil — hepsi gerçek hedefi anlatıyor. Ama ilk prototip turunda bazı parçaların **arkasında gerçek bir motor olmadan**, sahte/basit bir versiyonla gösterilmesi gerekiyor. Aşağıdaki tablo hangisinin hangi kategoride olduğunu netleştirir.

## 2. Gerçek vs Mock Tablosu

| Özellik | İlk Prototipte | Neden |
|---|---|---|
| Soru sorma, tag önerisi | Gerçek (JS ile çalışan form) | Basit, backend gerektirmez |
| Otomatik cevap | **Mock** — küçük bir örnek KB verisi (JS içinde sabit dizi) üzerinde basit metin/etiket eşleşmesi | Gerçek semantik arama/embedding ayrı bir mühendislik işi |
| Derin Araştırma | **Mock** — sabit bir kaynak listesinden "bulunmuş gibi" bir cevap simülasyonu | Gerçek LLM+kaynak entegrasyonu sonraki adım |
| Eskalasyon (ortak havuz) | Gerçek akış, mock veri üzerinde | Havuz mantığı UI/state olarak tam kurulabilir |
| Onay kademesi | Gerçek akış, mock veri üzerinde | Aynı şekilde |
| Verified işaretleme, (onay)/(red) geri bildirim | Gerçek | Basit state değişimi |
| Rapor/Flag akışı | Gerçek akış, mock veri üzerinde | Basit state değişimi |
| Şirket sayfası | Gerçek akış, mock 2-3 örnek şirket verisiyle | UI ve filtreleme mantığı tam kurulabilir |
| Haftalık Mevzuat Bülteni | **Mock** — sabit, önceden yazılmış birkaç haftalık bülten sayısı; gerçek zamanlanmış (haftalık) tarama yok | Gerçek scraper ayrı bir servis gerektirir |
| Mevzuat kaynak taraması (scraper) | **Yok / gösterilmez** | Bu bir arka plan servisi; ilk UI prototipinin kapsamı dışında |
| Tag yönetimi (Admin) | Gerçek, mock veri üzerinde | Basit CRUD |
| Metrik paneli | **Mock** — sabit/hesaplanmış örnek sayılar | Gerçek veri birikimi zamanla oluşur |
| KVKK/PII maskeleme | **Gösterilmez / basitleştirilmiş** — gerçek otomatik tespit yok | Ayrı, ciddi bir mühendislik ve hukuki konu (bkz. KVKK dokümanı) |
| SSO | **Mock login** (basit bir kullanıcı/rol seçici) | Gerçek SSO entegrasyonu altyapı gerektirir |
| Web + Mobil (PWA) | Gerçek — responsive tasarım + PWA manifest ilk turdan itibaren kurulabilir | Ek maliyeti düşük, erken kurulması doğru |
| Dasi maskotu | Basit bir görsel/ikon + sohbet formatı | Tam görsel kimlik ayrı bir tasarım işi |

## 3. Veri Katmanı ve Servis Mimarisi

**Kritik kural: UI ekranları veriye asla doğrudan dokunmaz.** Tüm veri erişimi `api-client.js` adlı tek bir servis dosyası üzerinden yapılır — bu dosyanın fonksiyon listesi ve sözleşmesi `13-api-sozlesmesi.md`'de tanımlıdır.

- İlk prototipte `api-client.js`'in içindeki fonksiyonlar mock veriden (`mock-data.js`) okur/yazar, ama **async** yazılır (gerçek API çağrılarıyla aynı imzayı taşımaları için).
- `localStorage`/`sessionStorage` **UI kodunda** kullanılmaz. **İstisna (vibe coding sürecinde netleşti):** çok sayfalı yapıda (her ekran ayrı `.html`) sayfa geçişlerinde state korunması gerektiğinden, `sessionStorage` yalnızca **`api-client.js`'in içinde, tamamen gizli** şekilde kullanılabilir — hiçbir ekran bunu doğrudan görmez veya çağırmaz. Sekme kapanınca veri sıfırlanır, `mock-data.js` seed kaynağı olarak kalır. Bu istisna kuralın **lafzını değil amacını** korur: UI veriye hâlâ hiç dokunmuyor, backend'e geçişte hâlâ tek dosya (`api-client.js`) değişiyor.
- Backend hazır olduğunda, sadece `api-client.js` içindeki fonksiyon gövdeleri gerçek `fetch()` çağrılarına dönüştürülür — UI kodunda (operasyon.html, uzman.html vb.) **hiçbir değişiklik gerekmez**.

Bu ayrım, UI ve backend geliştirmenin paralel ilerleyebilmesini sağlar: biri hafta sonu arayüzü `api-client.js`'in mock sürümüne karşı yazar, backend ekibi aynı sözleşmeye göre gerçek endpoint'leri geliştirir; birleşme anında tek dosya değişir.

## 4. Ne Zaman "Mock"tan "Gerçek"e Geçilir

Bu, Roadmap dokümanındaki (Vizyon §8, PRD §10-11) fazlarla birebir örtüşür:
- Faz 2: Otomatik cevap ve Derin Araştırma gerçek bir arama/LLM motoruna bağlanır.
- Faz 2: Scraper gerçek bir zamanlanmış servis olarak kurulur, Bülten gerçek veriyle beslenir.
- Faz 3: KVKK/PII gerçek tespit ve maskeleme devreye girer.
- Faz 4: SSO, gerçek kimlik doğrulama.

## 5. Kodlama Ajanına Not

Bu dosya, diğer ürün dokümanlarıyla (özellikle PRD ve Veri Modeli/Mimari) çelişmez — onları **daraltır**. Bir özellik için PRD'de "gerçek X" yazıyorsa ama bu dosyada "mock" olarak işaretliyse, ilk kodlama turunda mock versiyonu uygulanır; X'in gerçek hâli sonraki bir iterasyona bırakılır.
