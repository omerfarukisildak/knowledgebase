# Veri Modeli ve Sistem Mimarisi — Datassist Bilgi Bankası
**Bu doküman, PRD'de (02) tanımlanan gereksinimlerin nasıl bir veri modeli ve mimariyle karşılanacağını anlatır. Prototip/demo için yapılacak basitleştirmeler ayrı bir "Prototip Notu" dokümanında tutulacaktır — burası hedef mimariyi tarif eder.**

---

## 1. Genel Mimari

```
Mevzuat Kaynakları (A-K katalog)
        ↓
Günlük Tarama Servisi ──────────────┐
        ↓                           │
Tagging / Anlamsal Eşleştirme Motoru│
        ↓                           ↓
        Bilgi Bankası (KB) ←── Bilgi Uzmanı Havuzu (onay/eskalasyon)
        ↓            ↓
Otomatik Cevap    Derin Araştırma
        ↓            ↓
        Web + Mobil + Dasi Arayüzü ←── Haftalık Bülten Servisi
```

Sistemin kalbi **Bilgi Bankası**dır — üç kaynaktan beslenir (kullanıcı soru-cevapları, Bilgi Uzmanı'nın doğrudan girdiği içerik, günlük scraper'ın çektiği mevzuat içeriği) ve tek bir arayüzden (web/mobil, aynı deneyim) tüketilir. Onay kademesi, kaynağı ne olursa olsun her içerik için aynı kapıdan geçer.

## 2. Veri Modeli

```
Kullanici       { id, ad, email, rol: operasyon|bilgi_uzmani|admin,
                  ekip: operasyon|urun|yazilim, aktif }

Sirket          { id, ad, mt_ids[]?, mt_id?, ogy_id?, durum: onayli|onay_bekliyor }
// mt_ids bir şirketin birden fazla Müşteri Temsilcisini taşır.
// mt_id, eski istemciler için birincil temsilci alanı olarak korunur.

MevzuatKaynak   { id, ad, url, bolum: A|B|C|D|E|F|G|H|I|J,
                  tur: resmi|kurum_duyurusu|ictihat|ozel_kaynak,
                  oncelik: 1-4, guncelleme_sikligi, aktif }

MevzuatIcerik   { id, kaynak_id, baslik, icerik, url, gorsel_url,
                  erisim_tarihi, yayim_degisiklik_tarihi, versiyon,
                  durum: taslak|onaylandi|arsiv }

Tag             { id, ad, kategori: mevzuat|urun|surec|destek, durum: aktif|pasif }

Soru            { id, metin, soran_id, sirket_id?, tag_id[],
                  durum: acik|otomatik_cevaplandi|cozuldu|eskale_edildi,
                  created_at }

Cevap           { id, soru_id, tip: otomatik|derin_arastirma|uzman,
                  metin, cevaplayan_id?, referanslar[], ekler[],
                  verified: bool, verified_by?, created_at }

Geribildirim    { id, hedef_tip: cevap|kb_kaydi, hedef_id,
                  kullanici_id, deger: onay|red, tarih }

KBKaydi         { id, baslik, icerik, kaynak_soru_id?, kaynak_mevzuat_id?,
                  sirket_id?, tag_id[], durum: oneri|onay_bekliyor|yayinda|reddedildi,
                  verified: bool, onaylayan_id?, onay_tarihi }

Flag            { id, hedef_tip: soru|cevap|kb_kaydi, hedef_id,
                  bildiren_id, gerekce, durum: acik|inceleniyor|kapandi,
                  sonuc?: guncellendi|degisiklik_gerekmedi,   // yalnızca durum=kapandi iken
                  guncelleyen_id?, tarih, guncelleme_tarihi? }

Bulten          { id, tarih, ozet, kapak_gorseli_url, ilgili_mevzuat_icerik_id[], gonderim_saati }

KnowHowNotu     { id, sirket_id, metin, yazan_id, durum: oneri|yayinda }
```

**Not:** `Cevap.verified` alanı hem "Bilgi Uzmanı cevapladı" hem de "Bilgi Uzmanı AI cevabını onayladı" durumlarını kapsar — `verified_by` her iki durumda da hangi Bilgi Uzmanının doğruladığını tutar. `Geribildirim`, verified olsun olmasın her cevaba uygulanabilir (PRD §4.4).

## 3. Otomatik Cevap ve Derin Araştırma Motoru

**Otomatik Cevap (KB içi arama):**
1. Soru + tag'ler alınır.
2. Onaylı `KBKaydi` içinde anlamsal/etiket eşleşmesi yapılır (hedef: embedding tabanlı anlamsal arama; başlangıç noktası basit tag/metin eşleşmesi olabilir, motor değiştirilebilir şekilde tasarlanmalı).
3. En iyi eşleşen kayıt(lar) referans gösterilerek özetlenmiş cevap üretilir.
4. Eşleşme yoksa "bu konuda kayıtlı bilgi bulunamadı" — asla üretilmez/uydurulmaz.

**Derin Araştırma:**
1. Soru etiketine göre `MevzuatKaynak` tablosundan ilgili kaynaklar seçilir.
2. Kaynak önceliği kuralına göre sıralı olarak taranır (önce resmi mevzuat/A-B-D-E, sonra kurum duyurusu, sonra içtihat/H, en son özel kaynak/J).
3. LLM tabanlı bir araştırma katmanı, bu kaynaklardan çektiği içerikle referanslı bir cevap üretir.
4. Sonuç `Cevap` olarak `tip: derin_arastirma` ile kaydedilir, `verified: false` başlar.
5. Bir Bilgi Uzmanı incelerse `verified: true` olur ve `Geribildirim` ile kalite sinyali toplanmaya devam eder.

## 4. Tagging Motoru

Başlangıç yaklaşımı: anahtar kelime sözlüğü tabanlı eşleştirme (`{ "sgk-tesvik": ["sgk", "teşvik", "prim"], ... }`), kullanıcı önerilen tag'leri düzenleyebilir. Hedef mimari, bunu **embedding tabanlı anlamsal benzerlik** ile değiştirmeye izin verecek şekilde soyutlanmalıdır (tagging motoru bir arayüz/interface olarak tasarlanmalı, altındaki algoritma değiştirilebilir olmalı).

## 5. Mevzuat Kaynak Entegrasyonu

Gerçek kaynak kataloğu ("Bordro ve Çalışma Hayatı Mevzuatı Kaynak Haritası v5") A'dan K'ya kategorize, 150+ kaynak içerir:

| Bölüm | İçerik |
|---|---|
| A | Çekirdek resmi portallar (Resmî Gazete, Mevzuat Bilgi Sistemi, ÇSGB, SGK, GİB, İŞKUR vb.) |
| B | Ana kanunlar |
| C | İş hukuku, çalışma süreleri, İSG alt mevzuatı |
| D | SGK ana/alt mevzuatı, genelgeler, tebliğler |
| E | Vergi ana/alt mevzuatı, tebliğler, sirküler, özelgeler |
| F | Yabancı çalışan ve uluslararası işgücü kaynakları |
| G | Canlı parametre kaynakları (asgari ücret, PEK, TÜİK, TCMB vb.) |
| H | Yargı ve idari karar kaynakları |
| I | KVKK, BES, sendika, kamu ve sektörel mevzuat |
| J | Resmi olmayan ama yararlı ikincil kaynaklar |
| K | AI için izleme, öncelik ve kalite kontrol kuralları |

**K bölümündeki kurallar sistemin uyacağı zorunlu kurallardır** ve `MevzuatKaynak`/`MevzuatIcerik` alanlarına yansır:
1. Kaynak önceliği: resmi → kurum duyurusu → içtihat → özel kaynak
2. SGK/Vergi dinamik izleme: tek kanun yeterli değil, genelge+duyuru+sistem notu birlikte taranmalı
3. İçtihat uyarısı: tek karar genellenmez
4. Özelge uyarısı: özelgeler yalnız talep eden mükellefi bağlar, genel görüş gibi sunulmaz
5. Parametre güncellik: asgari ücret, kıdem tavanı gibi değerler yıl/dönem bazında versiyonlanır
6. URL/versiyon kaydı zorunlu metadata'dır
7. Özel kaynaklar sadece destek amaçlı; çelişkide resmi kaynak esas alınır

**Tarama akışı:** Günlük tarama servisi öncelik sırasına göre kaynakları ziyaret eder → içerik normalize edilir, metadata eklenir → `MevzuatIcerik` olarak `taslak` kaydedilir → tag önerilir → Bilgi Uzmanı Havuzu onaylar → `KBKaydi` olarak yayına girer. Kaynağın resmiliği onay ihtiyacını ortadan kaldırmaz (Vizyon, İlke #2).

## 6. Eskalasyon ve Onay İş Akışı

```
Soru:      Açık → Otomatik cevaplandı → { Çözüldü | Eskale edildi }
                                          Eskale edildi → Havuzdan Uzman Cevapladı → Çözüldü (verified)
KB Kaydı:  Öneri → Onay bekliyor → { Yayında (verified) | Reddedildi }
Flag:      Açık → İnceleniyor → Kapandı { sonuc: Güncellendi | Değişiklik gerekmedi }
```

Eskalasyon havuzu kişiye atanmaz — Bilgi Uzmanı Havuzu'ndaki herkes (örn. Göksel Bey, Tuğçe Kulaksız) aynı kuyruğu görür.

## 7. Haftalık Bülten Servisi

1. Zamanlanmış görev (örn. her gün 09:00) tüm aktif `MevzuatKaynak` kayıtlarını öncelik sırasına göre tarar.
2. Önceki taramayla karşılaştırılır, yeni/değişen `MevzuatIcerik` tespit edilir.
3. Bir `Bulten` kaydı oluşturulur, ilgili içerikler bağlanır.
4. Bülten içeriği **onay kademesi gerektirmeden** doğrudan gösterilir (haber niteliğinde); ekip isterse bu davranışı değiştirip onaydan geçirmeyi tercih edebilir (PRD §4.7).

## 8. Roller, Erişim ve Ekran Yapısı

```
/operasyon   → Soru sor, otomatik cevap / Derin Araştırma, yeterli-yetersiz, flag
/sorular     → Herkesin sorduğu sorular (varsayılan) + "Sadece Benimkiler" filtresi
/uzman       → Ortak eskalasyon kuyruğu + onay kuyruğu + flag inceleme
/admin       → Tag yönetimi, metrik paneli (genel + Bilgi Uzmanı bazlı istatistikler)
/sirket/:id  → Şirket sayfası (geçmiş soru + know-how notları)
/bulten      → Haftalık Mevzuat Bülteni
```

**Şirket sayfası görünümü:** `Soru` tablosunda `sirket_id` alanı dolu olan tüm kayıtlar (ve bağlı `Cevap`, `tag_id[]`) + `KnowHowNotu` tablosunda o `sirket_id`'ye ait kayıtlar birleştirilerek gösterilir. Bu görünüm **kim sorduğuna göre filtrelenmez** — Işıldak Lojistik hakkında bir MT'nin sorduğu soru, o şirkete atanmış diğer MT'ler tarafından da görülür (devir teslim gereği).

**Erişim kontrolü (Ç8):** Şirket kaydı ve şirket sayfası rol bazlı erişimle (Operasyon Uzmanı ve üzeri) herkese açıktır. **Şirkete özel içerik** ise şirketin atanmış ekibiyle sınırlıdır:

| Görünen | Koşul |
|---|---|
| `Soru.gizlilik_sinifi = genel` | Koşulsuz |
| `Soru.gizlilik_sinifi = sirkete_ozel \| kisisel_veri` | `kullanici.id ∈ Sirket.mt_ids` ∨ `kullanici.id = Sirket.ogy_id` ∨ `rol ∈ {bilgi_uzmani, admin}` ∨ `kullanici.id = Soru.soran_id` |
| `KnowHowNotu` | `kullanici.id ∈ Sirket.mt_ids` ∨ `kullanici.id = Sirket.ogy_id` ∨ `rol ∈ {bilgi_uzmani, admin}` |

Kural **tek noktada, servis katmanında** uygulanır (prototipte `api-client.js` →
`sirketErisimVar()` / `soruGorunur()`; hedef mimaride API katmanı). Ekran filtresi
olarak uygulanmaz — liste, arama, asistan cevabı ve doğrudan kayıt erişimi
(`GET /api/sorular/:id`) aynı kapıdan geçer. Yazma tarafı da aynı kurala tabidir:
atanmadığın şirkete know-how notu eklenemez, o şirketle soru ilişkilendirilemez.
Görülemeyen kayıtlar sayaç ve özet rakamlarına da girmez.

Rol bazlı erişim, hedef mimaride SSO üzerinden gelen kimlikle eşleştirilir (bkz. §11).

**Not — rol bazlı aksiyon farkı:** "Şirketler" ekranı tüm rollerde aynı bileşendir, ama aksiyonlar role göre değişir: Operasyon Uzmanı/Bilgi Uzmanı görüntüleme + know-how notu ekleme yapabilir; **mükerrer şirket birleştirme aksiyonu yalnızca Admin'de görünür** (RACI, "Şirket kaydı yönetimi/birleştirme" satırıyla uyumlu).

## 9. Web ve Mobil Mimarisi

**Karar verildi:** Tek kod tabanı, responsive + PWA (Progressive Web App). Web ve "yüklenebilir" mobil deneyim aynı kod tabanından sunulur — hızlı teslim, tek bakım noktası. İlk prototip HTML/CSS/JS ile (framework yok) gerçekleştirilir; veri katmanı önce tarayıcı belleğinde (in-memory JS state) tutulur, ardından gerçek bir backend/API'ye bağlanır. Arayüz bu geçişte değişmez — veri kaynağı değişir.

Native mobil (iOS/Android) değerlendirmesi, kullanım verisine ve push bildirim gibi ihtiyaçlara göre ileride ayrıca ele alınabilir; bu, ilk fazın bir parçası değildir.

## 10. Dasi — Asistan Arayüzü

- Soru sorma ekranında sabit bir "Dasi" avatarı/ikonu bulunur; otomatik cevap ve Derin Araştırma sonuçları Dasi'nin konuştuğu bir sohbet formatında sunulur.
- "Bulunamadı" durumunda da Dasi konuşur ve kullanıcıyı yönlendirir (ör. eskalasyon/flag seçeneklerine).
- Görsel kimlik ayrı bir UX/Tasarım Rehberi dokümanında detaylandırılacaktır.

## 11. KVKK/Güvenlik ve SSO — Mimari Notları

Detaylı gereksinimler ayrı bir KVKK/Güvenlik dokümanında ele alınacaktır. Mimari düzeyde şimdiden kesinleşen yön: PII tespiti ve maskeleme, KB'ye yazma anında uygulanmalı (yayına giren içerik ham PII barındırmamalı); SSO, kimlik doğrulamanın tek girişi olmalı ve rol bilgisi buradan türetilmelidir.

## 12. Olası Genişleme: Şirket Özel İş Akışı Profili (Tema 2) ve Entegrasyon Noktaları

Vizyon §3.5 ve Kapsam dokümanında belirtildiği gibi, bu **henüz kesinleşmemiş** bir genişleme yönüdür. Hayata geçerse mimari olarak şunlar gerekecektir:
- `SirketProfili` varlığı (firma profili, ödeme/kesinti kalemleri, puantaj kuralları vb. — tam şema operasyon ekibiyle netleştirilecek)
- Dakika ve Processor sistemleriyle entegrasyon (firma profili temel bilgileri, MT/OGY ataması için)
- Support Line (Proje 5) ile entegrasyon noktaları — ortak içerik havuzu ihtimali

Bu bölüm, ileride ayrı bir mimari eki olarak genişletilecektir.

## 13. Deploy ve Ortam Gereksinimleri

- Kurulum/konfigürasyon adımları dokümante edilir; ortam değişkenleri (.env) ile config koddan ayrıştırılır — hard-code yok
- Temel hata yönetimi ve loglama her serviste (özellikle günlük tarama servisinde) bulunur — sessizce kırılan akış kabul edilmez
- SSO ile kimlik doğrulama tek giriş noktasıdır
