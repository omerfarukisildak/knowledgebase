# Datassist Bilgi Bankası — Prototip

Mevzuat ve operasyonel know-how'a tek kaynaktan, doğrulanmış erişim sağlayan iç bilgi
bankası. Bu depo, ürün doküman paketinden (`Tanıtım/00`–`15`) türetilmiş **çalışan UI
prototipini** içerir.

Framework yok · sade HTML/CSS/JS (native ES modules) · responsive + PWA · derleme adımı yok.

---

## Çalıştırma

ES modülleri `file://` üzerinden çalışmadığı için basit bir statik sunucu gerekir:

```bash
node server.js
```

Ardından <http://localhost:8765> adresini açın. Alternatif olarak `app/` klasörünü
herhangi bir statik sunucudan servis edebilirsiniz:

```bash
cd app && python3 -m http.server 8765
```

**Giriş:** `index.html` bir rol seçici sunar (mock login). Rolü her ekrandan
sol alttaki kullanıcı kartına tıklayarak da değiştirebilirsiniz.

---

## Klasör yapısı

```
app/
├── index.html              → Rol seçici / giriş (mock login)
├── dasi.html               → Dasi: sohbet merkezli karşılama
├── ana-sayfa.html          → Özet panosu
├── yeni-soru.html          → Yapılandırılmış soru formu
├── sorular.html            → Tüm sorular + "Sadece Benimkiler" filtresi
├── havuz.html              → Eskalasyon havuzu (ortak kuyruk)
├── raporlanan.html         → Flag inceleme
├── bilgi-bankasi.html      → Yayındaki KB kayıtları (kaynağa dayalı genel bilgi)
├── etiketler.html          → Tag taksonomisi
├── sirketler.html          → Şirket listesi
├── sirket.html?id=…        → Şirket sayfası (kayıtlar · operasyon notu · dokümanlar)
├── know-how.html           → Know-how notları (atandığın şirketler; çapraz liste)
├── bulten.html             → Haftalık Mevzuat Bülteni (her Pazartesi bir sayı)
├── bulten-detay.html?id=…  → Bülten kaydının okuma sayfası
├── kullanicilar.html       → Kullanıcı + rol yönetimi
├── roller.html             → Rol/yetki matrisi (salt okunur)
├── ayarlar.html            → Sistem konfigürasyonu (salt okunur)
├── metrikler.html          → Metrik paneli
│
├── css/styles.css          → Tasarım sistemi (renk token'ları en üstte)
├── js/
│   ├── mock-data.js        → Prototip verisi — SADECE api-client.js okur
│   ├── api-client.js       → ★ TEK SERVİS KATMANI — backend'e geçişte değişen tek dosya
│   ├── config.js           → Sidebar yapısı, sabitler, Dasi asset tablosu
│   ├── app-shell.js        → Rol bazlı sidebar + topbar (tek paylaşılan bileşen)
│   ├── dasi.js             → Dasi durum makinesi
│   ├── ui.js               → Paylaşılan UI yardımcıları
│   ├── ikonlar.js          → Inline SVG ikon seti (harici paket yok)
│   ├── log.js              → Hata yönetimi ve loglama
│   └── pages/*.js          → Sayfa başına bir script
├── assets/
│   ├── dasi/               → 9 state görseli (bkz. NOTLAR.md V12)
│   ├── bulten/             → Bülten kapak görselleri (yer tutucu)
│   ├── fonts/              → Figtree woff2 (self-hosted, CDN yok)
│   └── icons/              → PWA ikonları
├── manifest.json           → PWA manifest
├── service-worker.js       → Önbellekleme (network-first, sürümlü)
└── denetim.sh              → Mimari kural denetimi
```

---

## Bozulmayacak dört kural ve nasıl korunuyor

### 1. Hiçbir ekran `mock-data.js`'e dokunmaz
Tüm veri erişimi `js/api-client.js` üzerinden geçer. Her `.html` dosyası yalnızca kendi
`js/pages/*.js` dosyasını yükler; o da veriye sadece `api-client.js`'ten import ettiği
fonksiyonlarla erişir.

```bash
cd app && ./denetim.sh
```

Bu betik beş şeyi doğrular: `mock-data.js`'i kimin import ettiği, HTML'lerin yüklediği
script'ler, sayfa script'lerinin bağımlılıkları ve `sessionStorage` kullanımının
`api-client.js` ile sınırlı kalması.

### 1b. Bilgi Bankası GENEL bilgi tutar, onay kademesi yoktur (V44)
Bilgi Bankası kayıtlarının **durumu, onaylayanı ve onay tarihi yoktur**: uzman
cevabı doğrudan kalıcı bilgiye dönüşür, ayrı bir doğrulama kuyruğu yok. Kayıtta
şirkete özel bilgi bulunmaz — kural `api-client.js` → `postKBKaydi` içinde,
kaydın yazıldığı anda uygulanır. Şirkete özel soru–cevap Sorular ekranında,
şirket sayfasının akışında ve operasyon notlarında durur; şirket sorusundan
doğan kayıt, Eskalasyon Havuzu'ndaki "Bilgi Bankası kaydı oluştur" formunda
şirket bilgisinden arındırılarak eklenir. Kaynak bağı (05 §3) korunur ama artık
zorunlu değil; kaynağı olmayan kayıt ekranda dürüstçe "—" olarak görünür.
Ayrıntı: NOTLAR.md V25 ve §38.

### 1b-2. Şirkete özel içerik atanmış ekibe açıktır (Ç8)
Şirket kaydı ve şirket sayfası herkese açık; **şirkete özel içerik** değil.
`gizlilik_sinifi` değeri `sirkete_ozel`/`kisisel_veri` olan sorular ve tüm
know-how notları yalnızca o şirketin atanmış MT'leri (`mt_ids`), OGY'si ve
Bilgi Uzmanı/Admin'e görünür — genel mevzuat soruları herkese açık kalır.
Kural kişiye değil **atamaya** bağlıdır: aynı şirketin MT'leri birbirinin
notlarını görür (devir teslim), farklı şirketin ekibi görmez. Kapı tek noktada,
`api-client.js` → `sirketErisimVar()` / `soruGorunur()` içinde; liste, arama,
Dasi cevabı ve doğrudan bağlantı aynı kuralı miras alır. Ayrıntı: NOTLAR.md §34.

### 1c. Prototip verisinin kaynağı
KB kayıtları `iskanunu.com` **Sizin Sorduklarınız** köşesindeki gerçek sorulardan
türetilmiştir (Datassist'in kendi mevzuat yayını). İçerikler okunup kendi
cümlelerimizle özetlenmiştir; birebir kopya yoktur. Her kayıt, dayandığı makaleye
`mockMevzuatIcerik` üzerinden bağlıdır ve ekranda kaynak linki olarak görünür.

### 2. `11-prototip-notu.md` mock/gerçek sınırı

| Özellik | Durum |
|---|---|
| Soru sorma, tag önerisi | **Gerçek** |
| Otomatik cevap | **Mock** — etiket/anahtar kelime skorlaması, `mockKBKayitlari` üzerinde |
| Derin Araştırma | **Mock** — sabit kaynak listesinden simülasyon |
| Eskalasyon, kalıcı bilgi kaydı, verified, onay/red geribildirimi, flag | **Gerçek akış**, mock veri üzerinde |
| Şirket sayfası, tag yönetimi | **Gerçek**, mock veri üzerinde |
| Haftalık Bülten | **Mock** — sabit haftalık sayılar, zamanlanmış tarama yok |
| Scraper | **Yok** — hiçbir ekranda gösterilmiyor |
| Metrik paneli | Mock veriden **hesaplanır** (sabit uydurma sayı değil) |
| KVKK/PII | **Basitleştirilmiş** — otomatik tespit yok, sınıf elle seçilir |
| SSO | **Mock login** — rol seçici |
| Web + PWA | **Gerçek** |
| Dasi | State makinesi **gerçek**, görsel kalite geçici |

`api-client.js`'in tüm fonksiyonları `async` — gerçek `fetch()` çağrılarıyla imza uyumlu.

Tek bilinçli sapma: `sessionStorage`, `11 §3`'ün onaylanan istisnasına uygun olarak
yalnızca `api-client.js` içinde, UI'dan tamamen gizli şekilde kullanılıyor.

### 3. Framework yok, sade HTML/CSS/JS, responsive + PWA
Derleme adımı, `npm`, CDN, harici font/ikon paketi yok. İkonlar inline SVG, font
self-hosted. Kırılma noktaları: ≥1180px tam sidebar · 901–1180px ikon şeridi ·
<901px drawer. PWA: manifest + service worker + yüklenebilir.

Doğrulandı: sayfa yüklenirken **hiçbir harici kaynağa istek gitmiyor**.

### 4. `03 §8` rol bazlı yapı
Sidebar tek paylaşılan bileşendir (`app-shell.js`) ve yapısını `config.js` →
`SIDEBAR` sabitinden okur. Madde listesi ve gruplama referans tasarımdan birebir,
rol filtresi `03 §8` + PRD §3 + RACI'den. `§8`'in hiçbir route'u silinmedi veya
yeniden adlandırılmadı — yalnızca ayrı satırlara bölündü (bkz. NOTLAR.md V2).

`roller.html` ekranındaki "Ekran erişim matrisi" bu sabitten canlı olarak üretilir.

---

## Backend'e geçiş

`js/api-client.js` içindeki fonksiyon gövdelerini `fetch()` çağrılarına çevirin.
Fonksiyon adları, parametreleri ve dönen veri şekli aynı kalır → **hiçbir ekran
dosyasında değişiklik gerekmez.** Endpoint listesi `Tanıtım/13-api-sozlesmesi.md`.

Uygulanan fonksiyonlar: `13 §2`'deki 20 fonksiyon + `13 §2.1`'deki 9 ek fonksiyon
+ `postSoru`'nun iki yeni parametresi (`gizlilik_sinifi`, `kaynak_tercihi`)
+ V25'in iki ek fonksiyonu (`hazirlaKBKaydi`, `getMevzuatIcerikleri`).

---

## Klavye kısayolları

| Kısayol | İşlev |
|---|---|
| `Ctrl/Cmd + Alt + L` | Uygulama günlüğü panelini aç/kapa |
| `Ctrl/Cmd + Enter` | Dasi ekranında soruyu gönder |
| `Esc` | Açık diyaloğu kapat |

---

## Demo senaryosu

`Tanıtım/hackathon-sunum-plani.md §2`'deki akış:

1. **Ayşe** (operasyon) → `dasi.html` → mevzuat sorusu sor → Dasi kaynak göstererek cevaplar
2. Aynı ekranda **zor bir soru** sor → "kayıtlı bilgi bulunamadı" (uydurmuyor) →
   Derin Araştırma dene → "Uzmana yönlendir"
3. **Göksel Bey** (bilgi uzmanı) rolüne geç → `havuz.html` → soruyu cevapla →
   "Bilgi Bankası kaydı oluştur" formunda içeriği genelleştir → kayıt anında
   `bilgi-bankasi.html`'de ve Dasi'nin kaynak havuzunda
4. `sirket.html?id=s2` → Işıldak Lojistik'in tüm geçmişi tek ekranda (devir teslim)
   → **Dokümanlar** sekmesi: şirket dosyasındaki belgeler; satırdan önizleme/indirme,
   sürükle-bırak ile yeni belge yükleme
5. `dasi.html` → şirket olarak Ergene Tekstil seç → "Puantaj kapanışı hangi gün?" →
   Dasi cevabı şirket belgesinden kurar, "Şirket belgesinden" rozetiyle işaretler;
   kaynak bağlantısı belgenin ilgili bölümünü vurgulayarak açar
6. **Ömer** (admin) rolüne geç → `etiketler.html` + `metrikler.html`
7. Mobil görünüm / PWA "ana ekrana ekle"

Veriyi başa döndürmek için: `ayarlar.html` → "Veriyi seed hâline sıfırla".

---

## Bilinen sınırlar

Tüm varsayımlar, belirsizlikler ve bilinçli kararlar → **[NOTLAR.md](NOTLAR.md)**

Özet: otomatik PII tespiti yok · gerçek scraper yok · gerçek LLM yok · SSO yok ·
gerçek dosya deposu yok (yüklenen belgenin baytları yalnızca o sekmede tutulur; seed
belgeleri metin olarak indirilir) · PDF/Word'de metin çıkarımı yok (metin elle girilir) ·
audit log yok · veri sekme bazlı (yenilemede korunur, sekme kapanınca sıfırlanır) ·
dört göz ilkesi uygulanmadı (PRD §11 açık sorusu) · Dasi state'leri şimdilik aynı görsel.
