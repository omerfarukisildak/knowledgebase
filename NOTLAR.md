# NOTLAR — Varsayımlar, Belirsizlikler ve Bilinçli Kararlar

**Datassist Bilgi Bankası prototipi.** Bu dosya, inşa sırasında yapılan her yorumu ve
dokümanlarda net olmayan her noktayı kaydeder. Amaç: hangi kararın dokümandan,
hangisinin benim yorumumdan geldiğinin ayırt edilebilir kalması.

Onaylanmış kararlar (Ç1–Ç4, V2, V11, sözleşme eklemeleri, font) burada gerekçesiyle
tekrar edilir; **yeni ve henüz onaylanmamış** olanlar ⚠️ ile işaretlidir.

---

## 0. Onaylanmış kararlar (referans)

| # | Karar | Nasıl uygulandı |
|---|---|---|
| Ç1 | Dasi ve Ana Sayfa ayrı iki ekran | `dasi.html` sohbet merkezli karşılama (referans görselin birebir karşılığı), `ana-sayfa.html` özet panosu |
| Ç2 | Know-how hem şirket sayfasında hem ayrı ekranda | `sirket.html` içinde kronolojik akışta (FR-10 korunur) + `know-how.html` çapraz liste |
| Ç3 | Kullanıcılar ve Roller ayrı iki ekran | `kullanicilar.html` kişi+rol ataması, `roller.html` salt-okur yetki matrisi |
| Ç8 | Şirkete özel içerik erişimi atanmış ekiple sınırlı | Şirket kaydı/sayfası herkese açık; şirkete özel sorular ve know-how notları yalnızca `mt_ids` + `ogy_id` + Bilgi Uzmanı/Admin'e görünür. Kapı `api-client.js`'te tek noktada (`sirketErisimVar`, `soruGorunur`). **FR-10'un görünürlük cümlesi bu kararla değişti** — bkz. §34 |
| Ç4 | Menü adı "Sorular" (FR-24'e uyum) | Referans görseldeki "Sorularım" yerine "Sorular"; varsayılan herkesin soruları, "Sadece Benimkiler" onay kutusu |
| V2 | `sessionStorage` yalnızca `api-client.js` içinde | UI hiç görmez; `denetim.sh` maddesi 5 bunu her koşuda doğrular |
| V11 | Admin soru sorabilir | Referans görselde Admin sidebar'ında "Yeni Soru Sor" var; menüye eklendi |
| — | 13 §2.1'deki 9 fonksiyon + 2 parametre | Hepsi `api-client.js`'te uygulandı |
| — | Font: Figtree, self-hosted woff2 | `assets/fonts/` (30 KB, 2 dosya); harici istek sıfır — tarayıcıda doğrulandı |

---

## 1. Sayfalama — Sorular ve diğer listeler
**Varsayım:** Numaralı sayfalama yok. Üstte filtre çubuğu + altta "Daha fazla göster"
ile 20'li (KB'de 15'li) artımlı yükleme.

**Neden:** Sözleşmedeki `getSorular({sirket_id, durum})` ve `getKBKayitlari({durum, tag_id, arama})`
imzalarında `page`/`limit` parametresi yok. Numaralı sayfalama eklemek sözleşmeyi
genişletmeyi gerektirirdi ve prototip veri hacminde (10–16 kayıt) hiçbir işlevsel
karşılığı olmazdı.

**Backend'e not:** Gerçek veri hacminde `getSorular` ve `getKBKayitlari`'ya `page`/`limit`
eklenmesi gerekecek. UI tarafı `artimliListe()` yardımcısını (`js/ui.js`) sunucu
sayfalamasına çevirecek şekilde tek noktadan değiştirilebilir.

## 2. Ekran dosya adları — 12'deki klasör önerisinden sapma
**Ne yapıldı:** `12-build-plani.md`'nin klasör önerisi `operasyon.html`, `uzman.html`,
`admin.html` diyordu. Referans görseldeki sidebar bunları daha granüler maddelere
böldüğü (ve Ç1–Ç3 onaylandığı) için dosyalar şöyle:

| 12'deki öneri | Gerçekleşen |
|---|---|
| `operasyon.html` | `dasi.html` + `yeni-soru.html` |
| `uzman.html` | `havuz.html` + `dogrulama.html` + `raporlanan.html` |
| `admin.html` | `etiketler.html` + `metrikler.html` |
| — | `ana-sayfa.html`, `sorular.html`, `bilgi-bankasi.html`, `sirketler.html`, `know-how.html`, `kullanicilar.html`, `roller.html`, `ayarlar.html` |

**Neden:** Sidebar'da ayrı satır = ayrı route. `12`'nin klasör bölümü zaten
"Klasör Yapısı **Önerisi**" başlığını taşıyor; aşama sırası (Aşama 0→8) ise
hiç değiştirilmedi.

## 3. KVKK maskeleme — otomatik tespit yok, sınıf elle seçilir
**Varsayım:** Otomatik PII tespiti uygulanmadı. Yerine soru formunda `gizlilik_sinifi`
elle seçilir (Genel / Şirkete Özel / Kişisel Veri İçerir; varsayılan Genel).
"Kişisel Veri İçerir" işaretli kayıtlarda basit kalıp maskelemesi uygulanır:
ad-soyad (`Ahmet Korkmaz` → `A*** K***`), 11 haneli TCKN, IBAN.

**Neden:** `11 §2` KVKK/PII'yi açıkça "gösterilmez / basitleştirilmiş — gerçek otomatik
tespit yok" olarak işaretliyor ve `11 §5` bu dosyanın PRD'yi **daralttığını** söylüyor.
FR-24'ün "maskeleme kuralı burada da geçerlidir" vurgusu ise maskeleme *davranışının*
görünür olmasını gerektiriyor — ikisi bu şekilde birlikte karşılanıyor.

**Kapsanmayan:** Telefon, e-posta, doğum tarihi, adres, sağlık bilgisi, maaş tutarı
kalıpları maskelenmiyor. Ham PII erişim kontrolü ve audit log (04-KVKK §5-6) yok.
Bunlar Faz 3 kapsamı.

## 4. `sirket.html?id=...` — path parametresi yerine query
**Varsayım:** `03 §8`'deki `/sirket/:id` route'u statik dosya yapısında
`sirket.html?id=s2` olarak uygulandı.

**Neden:** Framework ve sunucu tarafı yönlendirme yok (`11`: framework yok). Path
parametresi bir rewrite kuralı gerektirir. Sözleşme etkilenmedi —
`getSirketSayfasi(id)` aynı şekilde çağrılıyor.

## 5. `mock-data.js`'te kırık referanslar giderildi — `mockMevzuatIcerik` eklendi
**Ne yapıldı:** `mockKBKayitlari[].kaynak_mevzuat_id` ve
`mockBulten[].ilgili_mevzuat_icerik_id` alanları `mk1`…`mk8`'e işaret ediyordu ama
bu dizi dosyada yoktu — kırık referanslar. `03 §2` şemasına uygun (yeni `gorsel_url`
alanı dahil) `mockMevzuatIcerik` ve `mockMevzuatKaynaklar` dizileri eklendi.

**Neden:** Bu referanslar olmadan Bülten ekranı `07 §3`'ün istediği "kaynağa
tıklanabilir referans"ı üretemez. `15 §4` veri setinin genişletilmesine açıkça izin
veriyor. Bu bir **veri** eklemesidir, sözleşme değişikliği değil.

## 6. Eksik mock koleksiyonlar eklendi
`mockFlaglar` ve `mockGeribildirimler` dizileri dosyada yoktu; `03 §2` şemasına uygun
eklendi ve birer örnek kayıtla dolduruldu (Raporlanan İçerikler ekranı ilk açılışta
boş görünmesin diye).

## 7. Onay kuyruğu için seed kayıtlar eklendi
Hiçbir KB kaydı `onay_bekliyor` durumunda değildi. Üç kayıt eklendi: biri uzman
girdisi (`kb12`), ikisi mevzuat taramasından (`kb13`, `kb14`) türeyen.
V25'te üçü de bir mevzuat kaynağına bağlandı ve `kb12` genelleştirildi — bkz. V25.

**Neden:** `05 §2`'nin "kaynak türü onay ihtiyacını değiştirmez" ilkesini demoda
göstermenin tek yolu, kuyrukta iki farklı kaynak türünün yan yana durması.
Ayrıca bir de `reddedildi` durumlu kayıt (`kb15`) eklendi ki durum makinesinin
her dalı görünür olsun.

## 8. Uzman bazlı istatistik (FR-14b) için zaman verisi eklendi
**Sorun:** Orijinal seed'de `created_at` alanları tarih-only (`"2026-08-18"`) ve
`tip:"uzman"` hiç cevap yoktu → FR-14b'nin "ortalama cevaplama süresi" metriği
boş çıkıyordu.

**Ne yapıldı:** Yeni kayıtlarda ISO datetime (`"2026-08-18T14:30:00"`) kullanıldı,
`u3`/`u4` için `tip:"uzman"` cevaplar eklendi. Tarih-only kayıtlarda **saat 09:00
varsayılır** (`api-client.js` → `zaman()`).

**Neden:** FR-14b Must Have. Hesaplanabilir veri olmadan panelde uydurma sabit sayı
göstermek gerekirdi — bu da `07 §4`'ün dürüstlük ilkesine aykırı olurdu.

## 9. Veri seti genişletildi
Sorular 2 → 10, etiketler 9 → 15, kullanıcılar 5 → 7, şirketler 3 → 5,
know-how notları 2 → 5, bülten kayıtları 3 → 8, KB kayıtları 8 → 15.

**Neden:** `hackathon-sprint-plani.md` Pazartesi maddesi açıkça "10-15 tag" ve
"gerçekçi 15-20 örnek soru-cevap" istiyor; `15 §4` genişletmeye izin veriyor.
**Orijinal kayıtların hiçbiri değiştirilmedi**, yalnızca üzerine eklendi —
eklenen her blok `// GENİŞLETME` yorumuyla işaretli.

## 10. Ayarlar ekranı (FR-23) — salt okunur
**Varsayım:** Yazma yapan hiçbir ayar uydurulmadı. Ekran, config ve dokümanlardan
okunan gerçek değerleri gösterir (uygulama sürümü, bülten tarama saati, KVKK
durum tablosu, mevzuat kaynak kataloğu). Tek yazma aksiyonu prototipe özgü
"veriyi seed hâline sıfırla".

**Neden:** PRD'nin kendisi FR-23 için "kapsamı henüz netleşmemiş, ilerleyen fazda
tanımlanacak" diyor. Tanımlanmamış bir gereksinimi doldurmak, onu sessizce
tanımlamak olurdu. Ekranın altında "ileride tanımlanabilecekler" listesi öneri
olarak duruyor — taahhüt değil.

## 11. Rol bazlı erişim — Admin'in kuyruk ekranları salt görüntüleme ⚠️
**Varsayım:** Admin, Eskalasyon Havuzu / Doğrulama Kuyruğu / Raporlanan İçerikler
ekranlarını **görür ama aksiyon alamaz** (`config.js` → `saltOkur: ['admin']`).

**Neden:** Referans görseldeki Admin sidebar'ında bu üç madde var, yani görünmeleri
gerekiyor. Ama PRD §3 cevaplama/onaylama/flag-kapatma yetkisini yalnızca Bilgi
Uzmanı Havuzu'na veriyor ve RACI'de Admin bu satırlarda **I** (Informed). İkisini
birlikte karşılamanın yolu: görünür + salt okunur. Ekranlarda bunu açıkça belirten
bir uyarı kutusu var.

**Aksini isterseniz:** `js/config.js` içindeki ilgili üç maddeden `saltOkur` alanını
silmek yeterli — başka hiçbir yerde değişiklik gerekmez.

## 12. Dasi asset'leri — şimdilik 9 state aynı görsel
**Ne yapıldı:** `Dasi-idle2.png` kırpılıp 512×512'ye ölçeklendi ve
`assets/dasi/dasi-{idle,welcome,listening,thinking,answering,success,not-found,expert-help,error}.png`
olarak **9 ayrı dosya** hâlinde kaydedildi (hepsi şimdilik aynı görsel).

**State makinesi gerçek:** `14 §5`'teki tüm geçişler (`IDLE→WELCOME→LISTENING→THINKING→
ANSWERING→SUCCESS` + `NOT_FOUND`/`EXPERT_HELP`/`ERROR` dalları) kurulu ve çalışıyor;
tanımsız geçiş konsola uyarı yazar. `14 §2`'deki mesaj metinleri `config.js`'te.

**GIF'leri eklerken:** Yalnızca `js/config.js` → `DASI_ASSETLERI` tablosundaki 9 yolu
GIF dosyalarınıza çevirin. Başka hiçbir dosya değişmez. Geçici CSS ipuçları
(thinking'de nabız, error'da hafif solukluk) `css/styles.css` içinde
`.ds-dasi[data-dasi-state=...]` seçicileriyle işaretli — GIF gelince kaldırılabilir.

## 13. Bülten kapak görselleri üretildi ⚠️
**Ne yapıldı:** `mock-data.js`'teki `kapak_gorseli_url` alanları
`assets/bulten/*.jpg` yollarına işaret ediyordu ama dosyalar yoktu. 8 adet
960×540 soyut gradient JPEG üretildi (metin yok, marka iddiası yok, toplam 128 KB).

**Neden:** `07 §3` "her kayıt bir blog yazısı gibi kapak görseliyle gösterilir"
diyor; dosya olmadan kartlar kırık görsel gösterirdi. Bunlar **yer tutucudur** —
gerçek görseller geldiğinde aynı dosya adlarıyla değiştirilmesi yeterli,
`mock-data.js` değişmez.

## 14. Derin Araştırma kaynak listesi ve etiket haritası
`03 §5`'in A–K kataloğu (150+ kaynak) dokümanda tablo başlıkları hâlinde olduğu için,
temsili 8 gerçek resmi kaynak `mockMevzuatKaynaklar`'a eklendi (Resmî Gazete,
mevzuat.gov.tr, SGK, GİB, ÇSGB, Yargıtay, KVKK, iskanunu.com) ve `mockDerinArastirmaHaritasi`
ile etiketlere bağlandı.

**Uygulanan K kuralları:** K-1 kaynak önceliği (1 resmi → 2 kurum duyurusu →
3 içtihat → 4 özel), K-3 içtihat uyarısı, K-7 özel kaynak uyarısı — cevabın
altında görünür şekilde. `11 §2`: bu bir **simülasyon**, gerçek tarama yok.

## 15. Cevap ekleri — dosya adı, gerçek yükleme yok
`cevaplaSoru(soru_id, {metin, ekler})` içindeki `ekler`, virgülle girilen dosya
adlarının listesi olarak tutulur. Gerçek yükleme yok (`11`'in mock sınırı).

## 16. Service worker — network-first, cache-first değil
**Varsayım:** Sürümlü cache adı (`ds-kb-v1`) + network-first, çevrimdışında cache'e düşme.

**Neden:** Cache-first bir prototipte kod değişikliklerinin görünmemesine yol açar.
"Sessizce eski sürüm sunmak" da PRD §9'un "sessizce kırılan akış kabul edilmez"
ilkesinin bir ihlali sayılır.

## 17. Ana Sayfa içeriği ⚠️ — hiçbir dokümanda tanımlı değil
**Varsayım:** "Bekleyen işlerim" (role göre: havuz / doğrulama / raporlanan /
cevap bekleyen sorum) + son bülten + son KB kayıtları + sistem özeti + kısayollar.

**Neden:** Ç1 ile ekran onaylandı ama içeriği hiçbir dokümanda tanımlı değil.
**Yeni veri türü uydurulmadı** — her blok mevcut `api-client.js` fonksiyonlarından
besleniyor. İçeriği değiştirmek isterseniz yalnızca `js/pages/ana-sayfa.js` değişir.

## 18. Sidebar sayaçları ve bildirim zili ⚠️
**Sayaçlar:** `13 §2.1` notuna uygun olarak ayrı `getSayaclar()` endpoint'i
**eklenmedi**; sayaçlar mevcut dört fonksiyonun uzunluğundan türetiliyor
(`api-client.js` içinde tek yerde toplandı). Gerçek backend'de bu dört ayrı çağrı
verimsiz olacağı için tek endpoint'e indirilmesi gerekecek — sözleşmede not düşüldü.

**Zil:** Referans görselde bir bildirim zili ve mavi nokta var. Dokümanlarda
bildirim varlığı tanımlı olmadığı için **ayrı bildirim kaydı tutulmadı** — zil,
aynı dört sayacın toplamını gösterir ve tıklanınca ilgili kuyruğa götüren bir
özet listesi açar. Gerçek bildirim sistemi (okundu/okunmadı, kişiselleştirme)
Vizyon §8 Faz 3 kapsamında.

## 19. Hızlı aksiyon chip'leri ⚠️ — V27'de kaldırıldı, aşağıya bkz.
Referans görseldeki 5 chip (`Mevzuat sor`, `Şirket hakkında sor`, `Nasıl yapılır?`,
`Mevzuat bülteni`, `Derin araştırma`) birebir uygulandı. Davranışları dokümanlarda
tanımlı olmadığı için şöyle yorumlandı: ilk üçü soru alanına odaklanır/ön ek yazar,
"Mevzuat bülteni" `bulten.html`'e gider, "Derin araştırma" açık sorunun üzerinde
Derin Araştırma tetikler (açık soru yoksa uyarır).

**Chip satırı V27'de tamamen kaldırıldı** — altı chip'in aynı formda dört farklı
iş yapması kullanılabilirlik sorunuydu; yerine konan "başlatıcı soru" kartları da
tutulmadı. Gerekçe ve son durum: madde 29.

## 20. Dört göz ilkesi uygulanmadı
PRD §11 ve 04-KVKK §12'de **açık soru** olarak duruyor (KVKK danışmanıyla teyit
edilecek). Prototipte aynı Bilgi Uzmanı hem cevaplayıp hem onaylayabilir.
`roller.html`'de "henüz uygulanmayan yetki kuralları" bölümünde açıkça yazılı.

## 21. Rol bazlı erişim istemci tarafında
Yetki kontrolü iki katmanda: (a) sidebar/ekran görünürlüğü `app-shell.js`,
(b) fonksiyon çağrısı reddi `api-client.js` (`cevaplaSoru`, `onaylaKBKaydi`,
`reddetKBKaydi`, `guncelleKBKaydi`, `guncelleFlag`, `dogrulaCevap`, `birlestirSirket`,
`guncelleKullanici`, `postEtiket`, `guncelleEtiket`).

**Sınır:** İkisi de istemci tarafı — prototipte gerçek güvenlik sınırı değildir.
Üretimde yetkilendirme sunucu tarafında ve SSO kimliğine bağlı olmalıdır (Mimari §11).

## 22. Arşiv durumu kısmi
`05 §6` "güncelliğini yitiren kayıtlar arşivlenir; arşiv kayıtları otomatik
cevaplarda kaynak olarak kullanılmaz ama aranabilir kalır" diyor. `api-client.js`
otomatik cevap motoru yalnızca `durum === 'yayinda'` kayıtları kullanıyor (yani
arşiv zaten dışlanmış), ama **arşive alma aksiyonu UI'da yok** — hiçbir dokümanda
bu aksiyonun hangi ekranda duracağı yazmıyor. Reddetme (`reddedildi`) var, arşivleme yok.

## 24. ✅ Sözleşmeye eklenen 4 fonksiyon — ONAYLANDI

İnşa sırasında, `13 §2` + `§2.1`'de karşılığı olmayan dört fonksiyona ihtiyaç doğdu ve
bunları **onay istemeden ekledim** — süreç hatası bendeydi. Sonradan bildirildi ve
onaylandı; dördü de artık `13-api-sozlesmesi.md §2.2`'ye işlendi, koddaki işaretler
`13 §2.2 — İKİNCİ TUR EK FONKSİYON (onaylandı)` olarak güncellendi. Yani sözleşme ile
kod tekrar birebir örtüşüyor ve backend ekibi bu dört endpoint'i iş listesinde görüyor.

| Fonksiyon | Neden gerekti | Endpoint | Kullanan ekran |
|---|---|---|---|
| `guncelleKBKaydi(id, {baslik, icerik})` | **PRD §4.6 adım 3** akışı zorunlu kılıyor: "Bilgi Uzmanı bilgiyi inceler, **günceller**". `05 §6` de sürüm geçmişi istiyor. Sözleşmede KB kaydı güncelleme yok — flag akışı onsuz kapanmıyor. | `PATCH /api/kb-kayitlari/:id` | `raporlanan.html`, `bilgi-bankasi.html` |
| `getKnowHowNotlari({sirket_id, durum})` | Sözleşmede `postKnowHow` (yazma) ve `getSirketSayfasi` (tek şirket) var; tüm şirketleri kapsayan çapraz liste yok. Ç2 ile onayladığınız ekran bunu gerektiriyor. | `GET /api/know-how` | `know-how.html` |
| `getGeribildirimOzeti({hedef_tip, hedef_id})` | Sözleşmede `postGeribildirim` (yazma) var, okuma yok. Bir kaydın kaç onay/red aldığını ve kullanıcının kendi işaretini göstermek için gerekti. | `GET /api/geribildirim` | `bilgi-bankasi.html` |
| `getMevzuatKaynaklar()` | Ayarlar ekranında (FR-23) mevzuat kaynak kataloğunu salt-okur göstermek için. | `GET /api/mevzuat-kaynaklar` | `ayarlar.html` |

**Ayrıca iki prototip yardımcısı** (bunlar ürün fonksiyonu değil, gerçek SSO/backend
gelince kalkar — `13 §5` mock login'e zaten izin veriyor):
`setMevcutKullanici(id)` (rol seçici) ve `sifirlaPrototipVerisi()` (demo provası).

Bir de yazdığım ama hiç kullanılmayan `getBultenTarihleri()` fonksiyonunu
gereksiz yüzey olduğu için **kaldırdım**.

## 26. Dasi ekranı fonksiyonel denetimi — bulunan ve düzeltilen hatalar

Kullanıcı isteğiyle Dasi ekranı uçtan uca test edildi. Bulunan **4 gerçek hata +
2 eksik**, hepsi düzeltildi.

### H1 — Etiket tek başına alakasız cevap üretiyordu ⛔ (en kritik)
**Belirti:** "Mars kolonisinde çalışan personelin vergi matrahı nasıl hesaplanır?"
sorusuna, kullanıcı `fazla-mesai` etiketi seçtiği için **fazla mesai cevabı**
güvenle sunuluyordu.

**Kök neden:** `kbEslesmesiBul()`'da tek etiket eşleşmesi 5 puan, nitelendirme eşiği 4.
Yani metin örtüşmesi **sıfır** olsa bile kayıt "cevap" sayılıyordu. Bu, Vizyon
İlke #1'in ("asla uydurma cevap üretilmez") doğrudan ihlaliydi.

**Düzeltme (iki aşamalı):**
1. Skor ikiye ayrıldı: `metinSkoru` (gerçek sözcük örtüşmesi) nitelendirir,
   `baglamSkoru` (etiket + şirket) yalnızca **sıralamayı** iyileştirir.
   Etiket/şirket artık tek başına cevap üretemez.
2. İlk düzeltme yetmedi — `çalışan`, `nasıl`, `hesaplanır` gibi soru-kalıbı ve
   alan-geneli sözcükler neredeyse her kayıtta geçtiği için hâlâ puan üretiyordu.
   `mockEslesmeDisiSozcukler` listesi eklendi (60 sözcük); alan terimleri
   (ücret, izin, vergi, matrah, prim, tavan, bordro, mesai…) bilinçli olarak
   listede **değil** — onlar ayırt edici sinyaldir.

**Doğrulama:** 3 anlamsız soru → "bulunamadı"; 8 meşru sorunun tamamı doğru
KB kaydına eşleşiyor (kb2, kb8, kb5, kb3, kb7, kb9, kb6, kb4).

**Kalan sınır:** Anahtar kelime motorunun hassasiyeti sınırlıdır — Mars sorusu
"vergi matrahı" içerdiği için kb7'ye (SGK tavanı/vergi matrahı) düşüyor.
Konusal olarak savunulabilir bir eşleşme, ama gerçek çözüm `11 §4` uyarınca
Faz 2'deki semantik arama/embedding.

### H2 — Sohbet geçmişi siliniyordu ⛔
**Belirti:** İki soru sorup birine "Yeterli" basınca **önceki soru sohbetten
kayboluyordu.**

**Kök neden:** `soruyuYenidenCiz()` `sohbet.innerHTML`'i tümüyle yeniden yazıyordu.

**Düzeltme:** Her soru artık kendi `<div class="ds-sohbet-blok" data-soru-blok="…">`
bloğunda. Güncelleme yalnızca ilgili bloğu yeniden çizer. Eskalasyon mesajı,
Derin Araştırma balonu ve "yazıyor" göstergesi de sohbetin sonuna değil kendi
bloğuna yazılır. Doğrulandı: iki blok, iki kullanıcı mesajı, "Yeterli" sonrası
ikisi de yerinde.

### H3 — "Mevzuat sor" chip'i hiçbir şey yapmıyordu ⛔
`metin: ''` tanımlıydı, yalnızca textarea'ya odak veriyordu — kullanıcıya
hiçbir görünür etki yoktu. Artık `"Mevzuat sorusu: "` ön ekini yazıyor,
imleci sona alıyor ve ipucu toast'ı gösteriyor.

### H4 — "Şirket hakkında sor" chip'i şirket seçicisini açmıyordu ⛔
`$('#soru-sirket').focus()` çağrılıyor, ama hemen ardından gelen
`metinEl.focus()` odağı geri alıyordu. Chip "şirket seç" diyor ama seçiciyi
göstermiyordu. Artık odağı çalmıyor, `showPicker()` ile listeyi açıyor ve
seçiciyi 1,6 saniye görsel olarak vurguluyor (`.ds-secici.vurgu`).

### E1 — Geribildirim görsel dönüş vermiyordu (eksik)
Onay/red butonuna basınca yalnızca toast çıkıyordu; sayaç ve "benim işaretim"
görünmüyordu. Artık cevap balonunda onay/red sayısı ve kullanıcının kendi
işareti (yeşil/kırmızı buton) gösteriliyor, işaretten sonra blok yenileniyor.

### E2 — Dasi cevap sonrası `answering`de kalıyordu (eksik)
`14 §5` state makinesi cevap sonrası dinlemeye dönmeyi öngörüyor. 2,2 saniye
sonra `listening`e dönüş eklendi.

### Ayrıca: chip satırı düzeni
Referans tasarımdaki 5 chip satırı doldurmuyordu — sağda **204px boşluk** vardı.
6. kart eklendi (**Bilgi Bankası** → `bilgi-bankasi.html`, FR-21) ve chip'ler
`flex: 1 1 auto` ile satırı tam dolduruyor: satır genişliği = soru kutusu
genişliği (1082px), sol/sağ hizalama sapması **0**, hiçbir etiket kesilmiyor.
1240px altındaki içerik genişliklerinde yatay kaydırmaya dönüyor.

⚠️ **6. kartın içeriği benim seçimim** — "bir kart ekle" dendi, ne olacağı
belirtilmedi. FR-21'e (Bilgi Bankası ekranı) yönlendirdim çünkü alttaki öneri
kartları da "Doğrulanmış cevabı aç" diyor, yani aynı hedefe işaret ediyor.
Adı/hedefi değiştirmek için `js/pages/dasi.js` → `HIZLI_AKSIYONLAR` dizisindeki
son satır yeterli.

## 28. Header/footer sabitleme — üç turda çözülen hata

Kullanıcı üst üste üç kez "header ve footer scroll'da hareket ediyor" dedi.
Her turda ölçümlerim "sabit" gösterdi ama kullanıcı haklıydı. Ders: **layout
ölçümü (`getBoundingClientRect`) doğru olsa bile kullanıcı hareket görebilir.**

### Tur 1 — yanlış teşhis
Sayfa scroll'unu (`window.scrollY`) ölçtüm, "sabit" raporladım. Ölçtüğüm şey
kullanıcının şikayet ettiği şey değildi.

### Tur 2 — asıl sebep: nav'ın iç kaydırması
`.ds-nav`'da `overflow-y: auto` vardı. Fare sidebar üzerindeyken tekerlek
**menü listesini kendi içinde** kaydırıyordu. Düzeltme: `overflow: hidden` +
16 maddenin her yükseklikte sığması için yükseklik kırılma noktaları (V26 öncesi).

### Tur 3 — iki gerçek sebep daha
**(a) `backdrop-filter` + `position: sticky`.** Topbar'a yarı saydam zemin +
`backdrop-filter: blur(12px)` koymuştum. İki sorun: Chrome'da sticky/fixed ile
backdrop-filter birlikte kaydırmada titreme üretiyor; ve altından akan **bulanık
içerik, barın kendisi hareket ediyormuş izlenimi** veriyor. Kaldırıldı — artık
tam opak zemin (`--ds-bg`) + ince alt ayırıcı. Barın sabit olduğu tartışmasız.

**(b) `padding` kısayolu `padding-top`'u eziyordu — kendi hatam.**
Topbar'ı `fixed` yapıp içeriğe `padding-top` verdim, ama ayrı bir kural olarak
yazdım:
```
.ds-icerik { padding-top: calc(var(--ds-topbar-h) + 4px); }   /* satır 265 */
.ds-icerik { flex: 1; padding: 0 30px 60px; }                  /* satır 284 — EZDİ */
```
Sonraki kısayol `padding-top`'u 0'a düşürüyordu; sayfa başlığı topbar'ın altına
kayıyordu. İkisi tek kuralda birleştirildi.

### Son durum
| Mekanizma | Önce | Sonra |
|---|---|---|
| Sidebar | `position: fixed` | `position: fixed` (değişmedi) |
| Topbar | `position: sticky` + blur | **`position: fixed`**, opak, blur yok |
| Nav | `overflow-y: auto` | `overflow: hidden` |
| İçerik üst boşluğu | topbar akışta | `padding-top: var(--ds-topbar-h) + 4px` |

Projede artık **hiç `position: sticky` yok** (0 adet); `backdrop-filter` yalnızca
modal perdesinde kaldı — scroll'la ilgisi olmayan tam ekran katman.

**Doğrulama** (925px viewport, `bilgi-bankasi.html`, scrollY 0 → 700 → 1576 → 0):
sidebar 0, logo 0, footer 857, topbar 0 — dördü de **hiç değişmedi**; ilk kart
260 → −440 → −1315 (içerik kaydı); H1 86 > topbar alt 68 (başlık bar altında
kalmıyor). Dasi ekranı hâlâ taşmasız (son öneri kartı 843 ≤ 925).

**Ölçüm aracı notu:** Bu otomasyon tarayıcısı scroll olayı, IntersectionObserver
callback'i ve CSS geçişi üretmiyor; ekran görüntüleri de gerçek durumun
gerisinde kalıyor. Bu yüzden bu turda doğrulamayı yalnızca layout ölçümüne
dayandırdım ve kırılgan (JS/geçiş/blur bağımlı) mekanizmaların tamamını
kaldırdım — doğrulayamadığım bir mekanizmayı kodda bırakmamak için.

## 27. Prototip veri sınırı
Veri `sessionStorage`'da tutulduğu için **sekme bazlıdır**: iki farklı sekmede iki
farklı durum olur, sekme kapanınca sıfırlanır. Çok kullanıcılı eşzamanlı senaryo
(iki uzmanın aynı havuzu paylaşması) tek tarayıcıda rol değiştirerek denenir,
gerçek eşzamanlılık yok.

---

## 25. Bilgi Bankası = kaynağa dayalı GENEL bilgi (V25)

Bilgi Bankası üç farklı şeyi birbirine karıştırıyordu: kaynağa dayanan genel
mevzuat bilgisi, şirkete özel operasyonel not ve kaynağı olmayan uzman notu.
Ekranda `Işıldak Lojistik puantaj gönderim takvimi` bir KB kaydı olarak duruyordu;
`kb9` ve `kb10` ise "doğrulanmış" görünmesine rağmen hiçbir kaynağa bağlı değildi.

**Karar — iki bozulmaz kural:**

1. Yayındaki her KB kaydı bir mevzuat içeriğine (`kaynak_mevzuat_id`) bağlıdır.
2. Bilgi Bankası genel bilgi tutar; şirkete özel içerik buraya girmez.

Kural veri temizliğiyle değil, `api-client.js` → `onaylaKBKaydi` içinde
**uygulanarak** korunuyor: koşullar sağlanmadıkça kayıt yayına alınamaz.
`getOnayKuyrugu` her kayıt için `eksikler` alanı döndürür, Doğrulama Kuyruğu bunu
satırda gösterir ve onay butonunu "Yayına hazırla ve onayla" hâline getirir.

**Yeni fonksiyonlar** (13 §2.2 kapsamında, PRD §4.6 adım 3'ün karşılığı):

| Fonksiyon | İş |
|---|---|
| `hazirlaKBKaydi(id, {...})` | Onay öncesi: kaynağa bağla, şirket bilgisinden arındır, içeriği düzelt |
| `getMevzuatIcerikleri({durum})` | Kaynak seçim listesi (mevzuat içerik kataloğu) |

**Veri değişikliği:**

| Kayıt | Ne oldu |
|---|---|
| `kb11` (Işıldak puantaj takvimi) | Kaldırıldı — şirkete özel; aynı bilgi zaten `kh1` know-how notu olarak şirket sayfasında |
| `kb12` (doğum izni SGK kodu) | Genelleştirildi (`sirket_id: null`, `gizlilik: genel`), `mk11`'e bağlandı |
| `kb9`, `kb10` | Sırasıyla `mk12` (1475 m.14) ve `mk13` (4857 m.17) kaynaklarına bağlandı |
| `mk11`–`mk13` | Yeni mevzuat içerikleri — yukarıdaki kayıtların dayanağı |
| `kb15` | `red_gerekcesi` açıkça yazıldı: kaynak referansı yok |

**Kural iki katmanda:** yazma anında `onaylaKBKaydi` engelliyor, **okuma anında**
`getKBKayitlari` şirkete özel kaydı hiç döndürmüyor. İkincisi olmadan elde kalmış
bir kayıt (eski oturum, elle eklenmiş veri) ekranda görünmeye devam ediyordu.
Sözleşmedeki `getKBKayitlari({sirket_id})` filtresi bu yüzden kaldırıldı — şirket
bazlı KB listesi diye bir şey artık yok. `STORE_KEY` de `v2`'ye çıkarıldı ki açık
prototip sekmeleri eski seed'i taşımaya devam etmesin.

**Şirkete özel bilgi nereye gidiyor:** sorunun kendisine (Sorular), şirket
sayfasının kronolojik akışına ve know-how notlarına. Şirket sayfasındaki KB
bölümü artık `sirket_id` ile değil **köken** ile çalışıyor: o şirketin bir
sorusundan doğup genelleştirilerek yayına alınmış kayıtları gösteriyor
(`kaynak_soru_id` → sorunun şirketi).

**Akış tarayıcıda doğrulandı:** şirket sorusu → uzman cevabı → KB önerisi
(şirkete özel, kaynaksız) → kuyrukta "Yayına alınmaya hazır değil" → uzman
kaynağa bağlayıp genelleştirir → kayıt genel + kaynaklı olarak yayına girer ve
şirket sayfasında "Bu sorudan doğan KB kaydı" olarak görünür.

---

## 26. Bilgi Bankası iskanunu.com içeriğiyle dolduruldu (V26)

Bilgi Bankası 10 yayındaki kayıtla demo için inceydi. `iskanunu.com`
**Sizin Sorduklarınız** köşesinden (Datassist'in kendi mevzuat yayını) 18 gerçek
soru daha alındı: 94 sayfalık arşivin ilk üç sayfası taranıp, KB'de karşılığı
olmayan başlıklar seçildi ve her makale okunup **kendi cümlelerimizle**
özetlendi. Birebir kopya yok — dosya başlığındaki kural korunuyor.

| | Önce | Sonra |
|---|---|---|
| Yayındaki KB kaydı | 10 | **28** |
| Mevzuat içeriği | 13 | **31** (`mk14`–`mk31`) |
| Etiket | 15 | **27** |

Yeni kayıtların konuları: 1 Mayıs/Cumartesi genel tatil çakışması · işyerinde
ChatGPT kullanımı ve fesih · zam döneminde eşitlik ilkesi · işe iade
arabuluculuğunda AYM iptali · kısmi süreliden tam süreliye geçiş bildirimleri ·
izin türleri · sağlık sebebiyle fesih · TES · resmî tatil–hafta tatili çakışması ·
sıcak havada fazla mesai · işten çıkış kodu düzeltmesi · kümülatif vergi matrahı ·
çalışmadı bildirimi · Şubat bordrosu · çocuk ve genç işçi · fazla mesai oranları ·
bayram yardımlarında ayni/nakdî ayrımı · dijital çalışan takibi.

12 yeni etiket eklendi: `fesih`, `is-sagligi-guvenligi`, `yapay-zeka`,
`esitlik-ilkesi`, `arabuluculuk`, `kismi-zamanli-calisma`, `gelir-vergisi`,
`istirahat-raporu`, `genc-isci`, `bayram-yardimi`, `isten-cikis-kodu`,
`hafta-tatili`. Bu, V9'daki "10-15 tag" hedefini aşıyor — etiket taksonomisi
ekranı artık daha gerçekçi bir hacimde.

**V25 kuralına uyum doğrulandı:** 28 yayındaki kaydın tamamı bir mevzuat
içeriğine bağlı, hiçbirinde şirket bağı yok, kırık kaynak/etiket referansı yok,
mükerrer id yok.

---

## 28. Şirketler ekranı tablo görünümüne geçti (V27)

Ekran kart listesiydi: her şirket için bir `.ds-satir`, altında meta satırı ve üç
buton. Sorular ve Bilgi Bankası ekranları tablo düzenine geçtikten sonra
Şirketler tek başına eski dilde kaldı.

**Yaklaşım:** yeni bir tasarım dili icat edilmedi — mevcut panel bileşenleri
(`.ds-soru-panel`, `.ds-soru-araclar`, `.ds-gorunum-secici`, `.ds-filtreler`,
`.ds-soru-altbar`, `.ds-soru-sayfalama`, `.ds-kullanici-foto`) olduğu gibi
yeniden kullanıldı. CSS'e yalnızca tablo ızgarası ve şirkete özgü hücreler
eklendi; blok dosyanın sonuna, `body[data-sayfa="sirketler"]` altına yazıldı.

**Tablo — 6 kolon:**

| Kolon | İçerik |
|---|---|
| Şirket | Baş harf plakası + ad + know-how/KB özeti |
| Sorumlular | Müşteri temsilcisi ve operasyon yöneticisi, avatarlı iki satır |
| Soru hacmi | Toplam soru + çözülme oranı barı |
| Son hareket | Son soru veya know-how notunun görece tarihi |
| Durum | Onaylı / Onay bekliyor rozeti |
| Aksiyon | Şirket sayfası · soru sor · (Admin) birleştir — ikon butonlar |

Satırın tamamı tıklanabilir (Enter/Space ile de) ve şirket sayfasına gider;
ikon butonlar kendi işini yapar. Topbar'a `⌘K` ile odaklanan arama eklendi
(şirket adı + sorumlu adında arıyor). Filtreler: durum, müşteri temsilcisi,
sıralama (ad / en çok soru / en son hareket). Sayfa başına 10 kayıt.

**Yeni türetilen alanlar** — `getSirketler` üç alan daha döndürüyor:
`cozulen_sayisi`, `kb_sayisi` (V25 kuralına uygun: köken üzerinden) ve
`son_hareket`. Hepsi mevcut koleksiyonlardan hesaplanıyor, yeni koleksiyon yok.

`03 §8` kuralı korundu: ekran tüm rollerde aynı bileşen, birleştirme aksiyonu
yalnızca Admin'de görünüyor (Bilgi Uzmanı rolünde 2, Admin'de 3 ikon buton).

---

## 30. Seed verisi değişikliği ve STORE_KEY sürümü (V28)

`Yılmaz Tekstil` → `Ergene Tekstil` ve `Ahmet Yılmaz` → `Ahmet Korkmaz` olarak
değiştirildi. Kişi adı `q5`'te KVKK maskeleme demosu için duruyor; maskeleme
kalıbı ad-soyad eşleştiği için ekranda `A*** K***` olarak görünüyor.

**Ders:** ilk isim değişikliğinde `STORE_KEY` yükseltilmedi ve değişiklik açık
sekmelerde görünmedi. Veri `sessionStorage`'da tutulduğu için (V27 "Prototip veri
sınırı") **seed içeriğinin her değişiminde `STORE_KEY` sürümü artırılmalıdır** —
aksi hâlde sekme eski kopyayı taşımaya devam eder ve yenilemek işe yaramaz.
Şu anki sürüm: `ds-kb-store-v3`.

---

## 31. Bülten günlükten haftalığa geçti (V29)

Ürün kararı: bülten **her Pazartesi** yayımlanacak, günlük değil. Tarama günlük
kalabilir — biriken içerik haftalık tek sayı olarak yayımlanıyor.

**Uygulama:**

| Katman | Değişiklik |
|---|---|
| `config.js` | `bultenPeriyodu: 'haftalik'`, `bultenGonderimGunu: 1`, `bultenGonderimGunuAdi: 'Pazartesi'` eklendi; hızlı aksiyon "Bu haftanın mevzuat bülteni" oldu |
| `mock-data.js` | 11 bülten kaydı 4 haftalık sayıya dağıtıldı; **tüm `tarih` alanları Pazartesi** (2026-07-27, 08-03, 08-10, 08-17) |
| `bulten.js` | Başlık "Haftalık Mevzuat Bülteni"; gruplama gün yerine **haftalık sayı**; en yeni sayıda "Bu haftanın sayısı" rozeti; filtre "Tüm haftalar" |
| `ayarlar.js` | Yayım periyodu ve yayım günü satırları eklendi |
| `api-client.js` | `STORE_KEY` → `v4` (seed tarihleri değişti, V28 dersi uygulandı) |

Doküman paketindeki terminoloji de güncellendi (README + `Tanıtım/` altındaki 12
dosya): "Günlük Mevzuat Bülteni" → "Haftalık Mevzuat Bülteni", PRD §4.7 akışı ve
sözlük maddesi haftalık yayımı anlatacak şekilde yeniden yazıldı. Bölüm ve
gereksinim numaraları korundu (§4.7, FR-15) — çapraz referanslar kırılmadı.

**Bilinçli olarak günlük bırakılan:** kaynak **tarama** sıklığı (FR-13,
"Günlük Tarama Servisi"). Tarama günlük çalışıp bulguları haftalık sayıda
toplamak, bülteni günlüğe çevirmeden güncelliği koruyor. Yayım haftalık, tarama
günlük — mimari diyagramda da bu ayrım görünüyor.

---

## 32. Bülten kaydı modaldan kendi sayfasına taşındı (V30)

Bülten kartına tıklamak bir modal açıyordu. Modal, ilgili mevzuat içerikleri
uzadığında kendi içinde kaydırma yaratıyor ve okumayı bozuyordu; ayrıca kaydın
paylaşılabilir bir adresi yoktu.

**Yeni ekran:** `bulten-detay.html?id=…` → `js/pages/bulten-detay.js`.
07 §3'ün "her kayıt bir blog yazısı gibi" ifadesinin karşılığı tamamlandı: liste
kartı yazı kartı, bu ekran da o yazının okuma sayfası.

Sayfa düzeni: kırıntı yolu (Bülten → sayı → kaçıncı kayıt) · kaynak/durum
rozetleri · manşet olarak **en yetkili kaynağın** içerik başlığı (öncelik 1 =
resmî mevzuat; bülten kaydının kendi başlık alanı yok, `ozet` giriş paragrafı
olarak kullanılıyor) · geniş kapak görseli · giriş paragrafı · PRD §4.7 bilgi
kutusu · ilgili mevzuat içerikleri kaynak kartları hâlinde ("Kaynağa git") ·
"Bu sayının diğer kayıtları" · önceki/sonraki kayıt gezinmesi · alt aksiyonlar.

**Değişiklikler:**

| Katman | Ne |
|---|---|
| `api-client.js` | `getBultenKaydi(id)` — kayıt + aynı sayıdaki diğer kayıtlar + önceki/sonraki, tek çağrıda (13 §2.2 ek fonksiyon) |
| `bulten.js` | Kart artık `<article>` değil gerçek bir `<a>`; `detayAc` modalı ve tıklama dinleyicisi kaldırıldı; `?hafta=` parametresiyle gelindiğinde o sayı seçili açılıyor |
| `bulten-detay.html` | Yeni sayfa; yetkisi Bülten ile aynı (`iskeletKur({ yol: 'bulten.html' })`, sirket.js kalıbı) |
| `styles.css` | `body[data-sayfa="bulten-detay"]` altında okuma sayfası bloğu; içerik genişliği 860px |
| `service-worker.js` | Yeni sayfa önbellek listesine eklendi |

Kart bir link olduğu için orta tıklama/yeni sekmede açma ve kaydın adresini
paylaşma artık çalışıyor — modalda ikisi de mümkün değildi.

---

## 29. Dasi karşılama satırı kaldırıldı (V27)

**Son durum: hızlı aksiyon satırı yok.** Hero'nun altında doğrudan soru kutusu
var. Satırdan hayatta kalan tek öğe Derin Araştırma; o da chip değil, kutunun
araç çubuğunda bir mod toggle'ı.

### Tur 1 — altı chip, dört farklı vaat
Karşılama satırındaki altı chip görsel olarak birbirinin aynısıydı ama dört ayrı
davranış tipini taşıyordu:

| Chip | Gerçekte yaptığı | Tip |
|---|---|---|
| Mevzuat sor | kutuya `"Mevzuat sorusu: "` yazıyor | metin ön eki |
| Nasıl yapılır? | kutuya `"Nasıl yapılır: "` yazıyor | metin ön eki |
| Şirket hakkında sor | alttaki şirket seçicisini açıyor | parametre |
| Mevzuat bülteni | `bulten.html` | **navigasyon** |
| Bilgi Bankası | `bilgi-bankasi.html` | **navigasyon** |
| Derin araştırma | açık soru yoksa hata toast'u | **mod** |

Dört sonucu vardı:
1. Kullanıcı ilk chip'te "kutuya metin geliyor" öğrenip dördüncüde sayfadan
   çıkıyordu. Soru yazmaya hazırlanan birinin yanında navigasyon riskli.
2. Bilgi Bankası ve Bülten zaten sidebar'da (`config.js` → `SIDEBAR`). Altı
   chip'in ikisi tekrardı.
3. Derin araştırma çıkmaz sokaktı: boş ekranda ilk tıklanabilecek yerdeydi ama
   koşulu "önce soru sor"du.
4. Ön ekler boş sayfa problemini çözmüyordu — `"Mevzuat sorusu: "` yazıldıktan
   sonra kullanıcı hâlâ ne yazacağını bilmiyor. Etiketleme ritüeli, yardım değil.

Ayrıca 1240px altında satır yatay kaydırıcıya dönüyor, kartlar iki kenardan
kesiliyordu — kaydırma ipucu (fade/snap) olmadığı için bozuk görünüyordu.

### Tur 2 — üç "başlatıcı soru" (denendi, tutulmadı)
İlk çözüm satırı homojenleştirmekti: altı karışık chip yerine üç kart, hepsi
aynı işi yapan tam soru başlatıcıları (kendi son sorun + sistemdeki şirketten
bağımsız gerçek sorular + yedek havuz). Çalışıyordu ama **ürüne oturmadı**:

- Önerilen soru kalıbı genel amaçlı asistanlarda işe yarar; kullanıcı ne
  sorabileceğini bilmediği için. **Dasi'nin kullanıcısı kafasında zaten
  spesifik bir soruyla geliyor** — müşteri telefonda, kıdem tazminatı tavanını
  soruyor. Önerilen sorunun isabet ihtimali düşük.
- Kart faydasız olmakla kalmıyor, **her ziyarette vergi alıyordu**: selamlama
  ile soru kutusu arasına ~30 kelimelik alakasız hukuk metni giriyor, göz onu
  atlamak zorunda kalıyordu. İlk ziyarette belki fayda, sonraki her ziyarette
  maliyet.
- Keşif işini kutunun **altındaki** öneri kartları (doğrulanmış KB cevapları)
  zaten yapıyor, hem de doğru yerde.

### Tur 3 — son karar: işlevine göre üç ayrı yer
1. **Karşılama satırı yok.** Hero → soru kutusu, arada hiçbir şey. `.ds-chipler`
   ve `.ds-baslatici` CSS blokları silindi. Hero'nun altındaki nefes payı
   (`--hero-ara`) chip satırından `#soru-form`a taşındı.
2. **Derin Araştırma, kutunun araç çubuğunda toggle.** Mod olduğu için kapsam
   seçicilerinin (şirket/etiket/kaynak) yanında, durumu görünür. Sorudan ÖNCE
   açılabiliyor; açıkken gönderilen soruda hızlı cevabın ardından derin
   araştırma aynı bloğa zincirleniyor. "Önce bir soru sor" hatası bitti. Mod tek
   seferlik — pahalı işlem, sonraki soruda farkında olmadan tetiklenmemeli.
3. **Navigasyon, öneri kartlarının altında keşif bağlantısı.** Bilinçli olarak
   pill DEĞİL, oklu düz bağlantı: kullanıcı sayfa değiştireceğini formundan
   anlasın. (`config.js` → `KESIF_BAGLANTILARI`)

**"Şirket hakkında sor" geri getirilmedi.** Gerekçe: 40px altında zaten görünen
bir açılır listeyi açıyordu. Ekranda duran bir kontrolü açmak için ikinci bir
kontrol, bulunabilirliği artırmıyor. Şirket seçici olduğu gibi bırakıldı.

**Hero alt metni değişti.** "Hadi kaldığın yerden devam et." → "Mevzuat, bordro
ve şirket süreçlerine dair sorunu yaz." Eski cümlenin bir karşılığı yoktu
(hiçbir şey "devam" ettirmiyordu); yenisi Dasi'nin kapsamını tek satırda
söylüyor, dikey yer harcamadan.

### Yol üstünde çıkan iki hata
- **Derin Araştırma butonu tekrarı.** `cevapBalonu` "Derin Araştırma yap"ı
  yalnızca `bulunamadi` koşuluna bakarak basıyordu; araştırma yapıldıktan sonra
  blok yeniden çizilince buton geri geliyor ve aynı araştırma tekrar
  koşturulabiliyordu. Artık soruda `derin_arastirma` tipli cevap varsa teklif
  gösterilmiyor.
- **Mobilde araç çubuğu dört satıra çıktı.** Toggle eklenince kırılma erkene
  geldi. `.ds-giris-ayirici` ≤640px'te gizlendi, mod butonu sıkıştırıldı —
  çubuk üç satırda kalıyor.

### Gömülü panel
`data-dasi-gomulu` panelinde toggle gizli: araç çubuğu o dar ızgarada üçüncü
satıra taşıyordu ve derin araştırma uzun süren bir işlem — panel hızlı soru
için. Cevap balonundaki butonla erişilebilir kalıyor.

---

## 33. Eskalasyon Havuzu operasyon konsoluna geçti (V33)

Havuz, Sorular ve Bilgi Bankası ile aynı dili konuşuyordu: açık zemin, kart
listesi, satır içi butonlar. Ama bu üç ekran aynı işi yapmıyor. Sorular ve Bilgi
Bankası **arşiv** ekranı — sakin, tarama için tablo. Havuz ise **nöbet** ekranı:
süre işler, SLA aşılır ve kayıt kimseye atanmadığı için "kim neyi ne zamandır
bekletiyor" kararı ekranın kendisinden okunmalı (07 §3).

Bu yüzden havuz ayrı bir dile geçti — koyu operasyon konsolu:

- **Konsol başlığı:** canlı SLA panosu — kuyrukta kaç soru, kaçı SLA dışında, en
  uzun ve ortalama bekleme, altında kademe dağılım şeridi. Sayıların hepsi
  kuyruktan hesaplanır, sabit metin yok.
- **İki sütun:** solda triyaj kuyruğu (SLA halkası + kademe + süre), sağda
  seçili kaydın tam dosyası. Sayfa kaydırması yok; iki sütun kendi içinde kayar.
- **"Neden havuzda?" zaman çizelgesi:** soruldu → otomatik cevap bulunamadı →
  havuza eskale edildi. Tamamen kayıttan türetiliyor.
- **Cevap modal'da değil:** dosyanın dibinde sabit cevap çubuğu. Kapalıyken tek
  satır, tıklanınca açılır; kayıt ekranda kalırken cevap yazılır.
- **Taslak korunur:** kuyrukta gezinirken yazılan metin kaybolmaz, kartta
  "taslak" işareti çıkar (yalnızca bellekte — 11 §2).
- **Klavye:** ↑ ↓ ile kuyrukta gezinme, ⌘/Ctrl + ↵ ile gönderme, Esc ile çubuğu
  kapatma. Süreler dakikada bir kendini tazeler.

SLA eşikleri önceki rozet mantığıyla aynı bırakıldı: **24 saat hedef, 48 saat
aşım.** Yeni bir ürün kuralı icat edilmedi, var olan eşik görünür kıldı.

**Tema kapsamı:** tüm kurallar `body[data-sayfa="havuz"]` altında. Buton, rozet,
girdi ve modal gibi paylaşılan bileşenler kopyalanmadı — token'lar (`--ds-bg`,
`--ds-surface-solid`, `--ds-text`…) sayfa kökünde koyu değere çekildi, bileşenler
kendiliğinden koyu temaya döndü. Başka ekran etkilenmiyor.

### Yol üstünde çıkan üç şey

**1. Eskale sorularda "neden havuzda?" verisi yoktu.** `q1`, `q4`, `q9` kayıtlarında
hiç cevap yoktu; oysa havuza düşmenin tanımı otomatik cevabın yetersiz kalması
(PRD §4.3). Zaman çizelgesini uydurmak yerine seed'e eksik olan kayıtlar eklendi:
üç soruya `bulunamadi: true` otomatik deneme kaydı ve `eskalasyon_tarihi`. Bekleme
süresi artık sorulma anından değil havuza düşme anından ölçülüyor.

**2. Kuyrukta tek kademe vardı.** Üç kaydın üçü de 48 saati aşmıştı; "uyarı" ve
"süresinde" kademeleri hiç görünmüyordu. Kademelerin üçü de demo edilebilsin diye
iki taze eskalasyon eklendi (`q11` ~31 sa, `q12` ~6 sa). Seed değiştiği için
`STORE_KEY` v4 → **v5**'e yükseltildi (V28 dersi).

**3. Köşedeki Dasi balonu gönder düğmesini kapatıyordu.** 62px'lik sabit balon
sağ altta, cevap çubuğunun düğmesi de öyle. Dipteki barlara `padding-right`
ile balon payı ayrıldı — balonu taşımak yerine, çünkü sağ alt köşe tüm ekranlarda
onun yeri.

---

## 34. Şirkete özel içerik erişimi atanmış ekiple sınırlandı (Ç8)

**Karar:** Şirket kaydı ve şirket sayfası herkese açık kalır; **şirkete özel
içerik** açık kalmaz. Erişim kümesi:

| İçerik | Kim görür |
|---|---|
| `gizlilik_sinifi: genel` sorular (şirketli olsa da) | Herkes |
| `gizlilik_sinifi: sirkete_ozel` / `kisisel_veri` sorular | O şirketin `mt_ids` üyeleri + `ogy_id` + Bilgi Uzmanı + Admin + soruyu soran kişi |
| Know-how notları (tanımı gereği şirkete özel) | O şirketin `mt_ids` üyeleri + `ogy_id` + Bilgi Uzmanı + Admin |
| Şirket kaydı, MT/OGY ekibi, şirket sayfasının kendisi | Herkes |

**Neden bu ayrım:** Bir kişi birden fazla şirkette MT/OGY olabilir (`mt_ids`
zaten çoğul, 03 §2). Erişim kişiye değil **atamaya** bağlandığı için devir teslim
senaryosu korunur: MT değiştiğinde yeni kişi `mt_ids`'e girer ve o şirketin **tüm
geçmişini** görür — eski MT'nin yazdığı notlar dahil. Know-how "yazanına özel"
DEĞİLDİR; aynı şirketin diğer MT'leri de görür (Vizyon İlke #5: bilgi kişiye
değil şirkete bağlı kalır).

**Bilgi Uzmanı ve Admin muaf:** Cevaplayan/onaylayan taraf oldukları için
kısıtlanırlarsa eskalasyon havuzu, doğrulama kuyruğu ve flag akışı çalışmaz.

**Doküman etkisi (bilinçli sapma):** FR-10, PRD §4.1, 01 §Persona 6, 03 §8 ve
10 §2 "erişim atanmış MT ile sınırlı değildir" diyordu. Ç8 bu cümleyi **şirket
sayfası ve şirket kaydı** için korur, **şirkete özel içerik** için değiştirir.
İlgili dokümanlar Ç8 notuyla güncellendi. Break-glass (gerekçeli geçici erişim)
seçeneği değerlendirilip **alınmadı** — istenirse 04 §5-6'daki audit log
altyapısının üstüne eklenebilir.

**Nerede uygulandı:** `api-client.js` — `sirketErisimVar()` ve `soruGorunur()`
tek kapı; `getSorular`, `getSoru`, `postSoru`, `postDerinArastirma`,
`getSirketler`, `getSirketSayfasi`, `getKnowHowNotlari`, `postKnowHow` bu kapıdan
geçer. Ekran filtresi DEĞİL — Dasi, arama ve doğrudan bağlantı aynı kuralı miras
alır. Sayaçlar da daraltıldı (görülemeyen kayıt hacmi sızmaz).

**Yan etki — `sorular.js` kozmetik doldurma kaldırıldı:** Ekran, tabloyu dolu
göstermek için soran ve şirket alanlarını dönüşümlü atıyordu. Erişim kuralı tam
bu iki alana bağlı olduğu için doldurma, erişilemeyen bir şirketin adını satıra
basıyordu. Artık gerçek `soran_id`/`sirket_id` gösteriliyor; şirketsiz sorular
"Genel mevzuat" olarak işaretleniyor. Etiket doldurma (erişimle ilgisiz) kaldı.

---

## 35. Flag durum makinesi sadeleşti: karar inceleme aşamasında (V40)

**Sorun:** Raporlanan İçerikler ekranında "Bilgiyi güncelle" ve "Değişiklik
gerekmedi" butonları **Açık** aşamasında da görünüyordu. Uzman raporu incelemeye
almadan karar verebiliyordu; "İnceleniyor" durumu pratikte atlanabilir bir ara
adıma dönüşmüştü. Ayrıca "Güncellendi" ayrı bir DURUM olduğu için filtre şeridi
dört durum gösteriyor, kapanmış raporlar iki ayrı sekmeye bölünüyordu.

**Yeni akış:** `acik → inceleniyor → kapandi`
- **Açık** aşamasında tek aksiyon: "İncelemeye al".
- **İnceleniyor** aşamasında karar: "Bilgiyi güncelle" veya "Değişiklik gerekmedi".
- Her iki karar da **Kapandı**'ya taşır; hangi kararla kapandığı `sonuc`
  alanında durur (`guncellendi` | `degisiklik_gerekmedi`) ve kapanmış kartta
  durum rozetinin yanında ikinci bir rozet olarak görünür.
- Filtre şeridi: Açık · İnceleniyor · Kapandı · Tümü.

`guncelleFlag` eski `durum: 'guncellendi'` çağrısını geriye uyumlu olarak kabul
eder ve `kapandi + sonuc: 'guncellendi'` şeklinde çevirir. Kapatma çağrısı sonuç
belirtmezse hata döner — sonucu olmayan kapanış mümkün değil.

KB kaydına bağlı olmayan raporlarda (cevap/soru) içerik bu ekrandan
düzenlenemediği için "Bilgiyi güncelle" uzmandan bir güncelleme notu ister;
rapor yine "Kapandı · Güncellendi" olur, not karta işlenir.

**Dokümanlar:** PRD §4.6 ve §4.8, Mimari §2 (Flag şeması) ve §6 güncellendi.

---

## 36. Sorular ekranı: veri hacmi ve durum tutarlılığı (V41)

**Üç sayfalık veri.** Seed 12 sorudan 33'e, 13 cevaptan 35'e çıktı. Sorular
ekranı (açık + eskale + uzman cevabı olanlar) tam **30 kayıt = 3 sayfa**
gösteriyor. Yeni kayıtların kuralları:
- Soran her zaman Müşteri Temsilcisi ya da Admin'dir; **Bilgi Uzmanı soru
  sormaz** — o cevaplayan taraftır.
- Şirkete özel soruyu yalnızca o şirketin MT'si sorar (Ç8 erişim kuralıyla
  tutarlı; `postSoru` de aynı kuralı uyguluyor).
- Soran çeşitliliği için bir MT eklendi: **u8 Merve Aksoy** (Ergene Tekstil +
  Kaya Otomotiv MT'si). Avatar sprite'ının 8. gözü boş olduğu için bu kullanıcı
  baş harfleriyle gösteriliyor; sprite'a yüz eklenirse CSS bloğu kaldırılabilir.

**"Uzman bekliyor ama cevap var" çelişkisi.** Üç ayrı sebebi vardı, üçü de
düzeltildi:
1. `sorular.js → cevapBlogu()` cevabın `tip` ve `cevaplayan_id` alanlarını **yok
   sayıyor**, her kaydı iki Bilgi Uzmanına dağıtıp "doğrulanmış uzman" tiki
   basıyordu. Bu yüzden Dasi'nin sonuçsuz denemesi, uzman cevabı gibi
   görünüyordu. Artık cevabın sahibi veriden okunuyor; otomatik kayıtlar Dasi
   kimliğiyle, doğrulama tiki yalnızca `verified: true` olanlarda görünüyor.
2. `bulunamadi: true` denemeler cevap sayısına dahil ediliyordu ("Uzman bekliyor
   · 1 cevap"). `getSorular` artık `gercek_cevap_sayisi` ve `deneme_sayisi`
   döndürüyor; liste "cevap yok · uzman bekliyor" yazıyor, detay modalında
   deneme ayrı ve ikincil bir blok olarak duruyor.
3. Seed'de iki tutarsızlık vardı: `c2`/`c5` "bilgi bulunamadı" metnine sahipti
   ama `bulunamadi` bayrağı yoktu; `q6` tek kaydı sonuçsuz deneme olmasına
   rağmen "Dasi çözdü" durumundaydı. 03 §3'e göre eşleşme yoksa soru havuza
   düşer — `q6` eskale edildi. (Havuz 5 → 10 kayıt.)

**Kozmetik doldurmanın kaldırılması (Ç8 ile başlamıştı, burada tamamlandı):**
ekran artık soran/şirket/cevap sahibi alanlarının hiçbirini uydurmuyor. Tabloda
şirketsiz sorular "Genel mevzuat" olarak işaretleniyor.

---

## 37. Şirket dokümanları: yükleme, önizleme, indirme + Dasi'nin okuması (V42)

**Ne eklendi:** Şirket sayfasına üçüncü bir sekme — **Dokümanlar**. Şirket dosyasına
belge yüklenir (sürükle-bırak veya dosya seç), belge modalda **önizlenir**, istenirse
**indirilir**, yetkiliyse **kaldırılır**. Dasi bu belgeleri okur: sorunun bağlandığı
şirketin belgeleri, Bilgi Bankası kayıtlarıyla birlikte kaynak olarak taranır ve
cevabın altında "Şirket dosyasındaki belgeler" başlığıyla, **belge + bölüm** olarak
gösterilir. Bağlantı `sirket.html?id=…&dokuman=…&bolum=…` önizlemeyi açar ve Dasi'nin
kullandığı bölümü vurgular.

**Neden ayrı bir koleksiyon (belge ≠ know-how ≠ KB kaydı):**
- KB kaydı **genel** bilgidir ve şirkete bağlanmaz (V25). Belge tanımı gereği şirkete özeldir.
- Know-how notu **yazılı olmayan** bilgidir; belge zaten yazılı bir kaynaktır ve
  sürüm/dosya/boyut gibi kimliği vardır.
- Bu yüzden `sirketDokumanlari` ayrı koleksiyon, ayrı sözleşme fonksiyonları:
  `getSirketDokumanlari`, `getDokuman`, `postDokuman`, `silDokuman`
  (13 §2.2 ikinci tur eklemesi — backend'de `/api/sirketler/:id/dokumanlar`).

**Erişim (Ç8'in devamı):** belge, know-how notlarıyla aynı kapıdan geçer
(`sirketErisimVar`). Atanmamış kullanıcı belge listesini görmez, sayaçta hacim
sızmaz, doğrudan bağlantı da açılmaz — deep link erişim yoksa hata mesajı döndürür.
Kapı yalnızca `api-client.js`'te; Dasi de aynı fonksiyonlardan geçtiği için
"göremediğin belgeden cevap üretilmez" kuralını miras alır.

**Dürüstlük kuralının belge tarafı (03 §3 / Vizyon İlke #1):** Dasi yalnızca metni
çıkarılmış (`dasi_indeksli: true`, `durum: 'hazir'`) belgeleri kaynak olarak
kullanır. Metni olmayan belge listede "İndekslenmedi" rozetiyle görünür — kullanıcı
o belgenin cevapta çıkmayacağını ekranda görür. Seed'deki `dok5` bilinçli olarak bu
durumdadır.

**Eşleşme motoru:** `dokumanEslesmesiBul` bölüm bazında çalışır ve KB eşleşmesiyle
aynı kuralı uygular — nitelendirme yalnızca gerçek metin örtüşmesine bakar, etiket
sadece sıralamayı iyileştirir. Ek olarak **şirket şartı** vardır: soruda şirket
seçilmemişse belge hiç okunmaz (şirkete özel bir belgeden gelen cevabın başka bir
şirkete verilmesi hem yanlış hem Ç8 ihlali olurdu). Belge ve KB birlikte eşleştiğinde
cevap iki blok hâlinde döner; metin örtüşmesi daha yüksek olan blok başa yazılır.

**⚠️ Prototip sınırı — dosya baytları:** gerçek dosya deposu (S3/Blob) yok.
Oturum içinde yüklenen dosyanın veri URL'i `api-client.js`'teki bellek deposunda
(`dosyaDepo`, 4 MB üstü dosyada hiç tutulmaz) durur; sekme kapanınca kaybolur ve
`sessionStorage`'a yazılmaz (kota). Bu yüzden:
- Oturum içinde yüklenen PDF gerçek dosya olarak önizlenir ve indirilir.
- Seed belgelerinde ve önceki oturumların belgelerinde önizleme, çıkarılan
  bölümlerden "kâğıt" görünümüyle üretilir; indirme belge metnini `.txt` olarak verir
  ve kullanıcıya bunun neden böyle olduğu toast ile söylenir.
- Metin çıkarımı prototipte yalnızca düz metin türlerinde (`txt/md/csv/eml`) otomatik.
  PDF/Word'de metin alanı kullanıcıya bırakılır; boş bırakılırsa belge yüklenir ama
  indekslenmez. Gerçek ortamda bu iş sunucudaki çıkarım/OCR servisine geçer —
  `postDokuman` imzası aynı kalır.

**Yan düzeltme:** şirket profilindeki etiket çipleri `# # fesih` görünüyordu; '#'
işaretini hem metin hem `.ds-etiket::before` basıyordu. Metindeki kopya kaldırıldı.

---

## 38. Doğrulama Kuyruğu kaldırıldı, KB kaydından onay alanları çıktı (V44)

**Karar (kullanıcı):** Bilgi Bankası'na kayıt girmek için onay kademesi olmayacak.
`dogrulama.html` ekranı tamamen kaldırıldı; KB kaydında **durum**, **onaylayan** ve
**onay tarihi** alanları yok.

**Ne değişti:**

| Alan | Önce | Sonra |
|---|---|---|
| Ekran | `dogrulama.html` (onay kuyruğu) | yok — dosya, sidebar maddesi, sayaç ve bildirim satırı silindi |
| Servis | `getOnayKuyrugu`, `hazirlaKBKaydi`, `onaylaKBKaydi`, `reddetKBKaydi`, `postKBOnerisi` | tek fonksiyon: `postKBKaydi` (doğrudan yazar) |
| KB kaydı | `durum` + `verified` + `onaylayan_id` + `onay_tarihi` | `verified` + `tarih` (kayıt tarihi) |
| Soru bağı | `q.kb_onerisi_id` | `q.kb_kayit_id` |
| Sayaçlar | `sayaclar.dogrulama` | kaldırıldı |
| Metrikler | KB: yayında / onay bekliyor / reddedildi; uzman: onayladığı KB | KB: kayıt / kaynağa bağlı / sürümlenen; uzman satırından onay kolonu çıktı |
| Bilgi Bankası tablosu | 6 kolon (… Onaylayan · Onay tarihi · Durum) | 3 kolon: Bilgi kaydı · Etiketler · Kaynak |
| KB detayı | durum rozeti + onaylayan şeridi + red gerekçesi | yalnız içerik, etiketler, kaynak, sürüm geçmişi |

**Seed:** `kb12`, `kb13`, `kb14` onay kuyruğunu doldurmak için `onay_bekliyor`
durumundaydı — artık doğrudan yayında (`verified: true`, `tarih` verildi).
`reddedildi` durumlu örnek kayıt `kb15` **silindi**: red diye bir hâl kalmadı.
`c19` cevabının ona işaret eden referansı `kb8`'e çevrildi (kırık referans kalmasın).
KB kayıt sayısı 32 → 31.

**Onayla birlikte kaybolabilecek iki kural yazma anına taşındı** (`postKBKaydi`):
1. **Genel bilgi kuralı (V25):** şirkete özel içerik KB'ye giremez. Kayıt
   `sirket_id: null` ile yazılır ve `gizlilik_sinifi: 'sirkete_ozel'` gelirse
   hata döner. Havuz ekranındaki "Bilgi Bankası kaydı oluştur" formu bu yüzden
   artık bir onay diyaloğu değil, **düzenlenebilir başlık/içerik formu**: şirkete
   bağlı sorularda uzmanı içeriği genelleştirmeye açıkça çağırıyor.
2. **Kaynak yalnızca uzman cevabı:** AI / Derin Araştırma cevabı doğrudan kalıcı
   bilgiye dönüşemez (03 §3, Vizyon İlke #1).

**⚠️ Bilinçli olarak zayıflayan kural — kaynağa dayalılık (05 §3):** eskiden
"kaynağa bağlanmamış kayıt yayına alınamaz" onay anında zorlanıyordu. Onay
kademesi kalkınca `kaynak_mevzuat_id` **opsiyonel** hâle geldi; kayıt kaynaksız
da eklenebiliyor ve ekranda kaynak hücresi "—" gösteriyor (kaynak varmış gibi
gösterilmiyor). İstenirse havuz formuna mevzuat içeriği seçici eklenip kural
tekrar zorunlu hâle getirilebilir — bu bir sonraki turun kararı.

**⚠️ `verified` alanı ne anlama geliyor:** KB kaydındaki `verified` eskiden "uzman
onayı tamamlandı" demekti. Onay kalkınca yeni kayıtlar `verified: true` ile
yazılıyor (yazan zaten Bilgi Uzmanı) ve seed'deki tüm kayıtlar da `true` — yani
alan artık ayırt edici bilgi taşımıyor. Bilgi Bankası UI'ı yenilenirken bu alanın
kalıp kalmayacağına karar verilmeli.

**Dört göz ilkesi:** PRD §11'de zaten açık soruydu; artık prototipte ikinci göz
hiç yok. Kalite kontrolü **sonradan** işliyor: rapor (flag) akışı + sürümleme.
`roller.html`'deki "Henüz uygulanmayan yetki kuralları" bloğu bunu söylüyor.

---

## Doğrulanmış ürün ilkeleri

İnşa sonunda tarayıcıda test edilip doğrulanan davranışlar:

| İlke | Kaynak | Doğrulama |
|---|---|---|
| Uydurma cevap üretilmez | Vizyon İlke #1 | Eşleşmeyen soru → "Bu konuda kayıtlı bilgi bulunamadı.", referans listesi boş |
| ~~Kaynak türü onay ihtiyacını değiştirmez~~ | Vizyon İlke #2, 05 §2 | V44: onay kademesi kaldırıldı, doğrulama kuyruğu yok — bu ilkenin ekran karşılığı kalmadı (bkz. §38) |
| Havuz kişiye atanmaz | PRD §3 | `getHavuz()` atama alanı taşımıyor; iki uzman da aynı listeyi görüyor |
| Uzman cevabı otomatik verified | FR-5 | `cevaplaSoru` → `verified: true`, `verified_by` dolu |
| Verified olmak kalite kontrolünden muaf değil | FR-6 | Her cevapta onay/red geribildirimi, verified olsun olmasın |
| AI cevabı verified'a yükseltilebilir | FR-7 | `dogrulaCevap()` — yalnızca Bilgi Uzmanı, ayrı endpoint |
| Yazılan kayıt hemen kaynak olur | Aşama 3 çıktısı, V44 | Havuzda cevaplanan `q1`'den oluşturulan kayıt, aynı oturumda yeni bir soruda referans olarak döndü |
| KB kaydı kaynağa dayanır | 05 §3, V25 | V44'ten sonra zorunlu değil: kaynaksız kayıt tabloda "—", detayda "kaynağa bağlanmamış" uyarısıyla görünür (bkz. §38) |
| Rapor kararı inceleme aşamasında verilir | V40 | Açık kartta tek aksiyon "İncelemeye al"; güncelle/gerekmedi yalnızca İnceleniyor aşamasında görünüyor |
| Kapanan rapor hangi kararla kapandığını taşır | V40 | Kapandı sekmesinde 4 kayıt: 2 "Güncellendi", 2 "Değişiklik gerekmedi" rozetiyle |
| Eskale soruda uzman cevabı yoktur | V41 | 10 havuz kaydının hiçbirinde `tip:"uzman"` cevap yok; detayda Dasi'nin sonuçsuz denemesi görünüyor |
| Bilgi Uzmanı soru sormaz | V41 | 33 sorunun sorabildiği roller: yalnızca operasyon + admin |
| Şirkete özel içerik atanmış ekibe açık | Ç8 | Ecmel (MT: s1, s2, s4, s5) know-how listesinde 4 not görüyor; Kaya Otomotiv notu ve sorusu hem listede hem şirket sayfasında yok, `postKnowHow('s3')` hata döndürüyor |
| Know-how yazanına değil şirkete bağlı | Ç8, Vizyon İlke #5 | Ecmel, aynı şirketlerdeki Ayşe ve Selin'in notlarını görüyor |
| KB şirkete özel bilgi tutmaz | V25 | Şirket sorusundan doğan öneri, genelleştirilmeden yayına alınamıyor |
| Flag havuza döner | PRD §4.6 | `postFlag` bildiren dışında kimseye atanmıyor |
| PII gerekçeli flag öncelikli ve kaynak dışı | 05 §5 | Öncelikli flag listede üstte; flag'li `kb9` otomatik cevapta kaynak olarak kullanılmadı |
| Şirket sayfası kim sorduğuna göre filtrelenmez | FR-10 | Işıldak Lojistik sayfasında Ecmel'in ve Ayşe'nin soruları birlikte |
| Bülten onay gerektirmez | PRD §4.7 | Bülten kayıtları doğrudan gösteriliyor, onay kuyruğuna girmiyor |
| Kaynak önceliği sırası | 03 §5, K-1 | Derin Araştırma kaynakları `[1, 1, 2]` sırasıyla döndü |
| İçtihat uyarısı | 03 §5, K-3 | İçtihat kaynağı taranan cevapta uyarı görünüyor |
| Maskeleme | 04-KVKK §4 | `kisisel_veri` sınıfında `A*** Y***`; `genel` sınıfta maskeleme yok |
| Şirket belgesi atanmış ekibe açık | Ç8, V42 | Ecmel (s3'e atanmamış) Kaya Otomotiv'de belge listesi yerine "Belgeler gizli" görüyor; `sirket.html?id=s3&dokuman=dok6` bağlantısı erişim hatası döndürüyor |
| Dasi yalnızca indekslenmiş belgeyi okur | 03 §3, V42 | `dok5` "İndekslenmedi" rozetiyle listede duruyor, cevaplarda kaynak olarak çıkmıyor |
| Belge kaynağı bölüm düzeyinde izlenir | V42 | Puantaj sorusunda cevap `dok1 · 1. Puantaj kapanışı` bloğuyla döndü; kaynak bağlantısı o bölümü vurgulayarak açtı |
| Harici istek yok | 04-KVKK §7 | `performance.getEntriesByType('resource')` → sıfır harici kaynak |

---

## Sonraki tur için açık noktalar

1. **Ana Sayfa içeriği** (V17) — bu kurgu uygun mu?
2. **Admin'in kuyruk ekranlarında salt-okur olması** (V11) — doğru mu?
3. **Bildirim zili** (V18) — gerçek bildirim kaydı gerekli mi, sayaç özeti yeterli mi?
4. **Bülten kapak görselleri** (V13) — gerçek görseller kim üretecek?
5. **Arşivleme aksiyonu** (V22) — hangi ekranda durmalı?
6. **Dasi GIF'leri** — `DASI_ASSETLERI` tablosu hazır, dosyalar bekleniyor.
