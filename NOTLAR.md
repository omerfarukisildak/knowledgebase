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
ad-soyad (`Ahmet Yılmaz` → `A*** Y***`), 11 haneli TCKN, IBAN.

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
Hiçbir KB kaydı `onay_bekliyor` durumunda değildi. Üç kayıt eklendi: biri kullanıcı
sorusundan (`kb12`), ikisi mevzuat taramasından (`kb13`, `kb14`) türeyen.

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

## Doğrulanmış ürün ilkeleri

İnşa sonunda tarayıcıda test edilip doğrulanan davranışlar:

| İlke | Kaynak | Doğrulama |
|---|---|---|
| Uydurma cevap üretilmez | Vizyon İlke #1 | Eşleşmeyen soru → "Bu konuda kayıtlı bilgi bulunamadı.", referans listesi boş |
| Kaynak türü onay ihtiyacını değiştirmez | Vizyon İlke #2, 05 §2 | Doğrulama kuyruğunda kullanıcı sorusundan ve mevzuat taramasından gelen kayıtlar yan yana, rozetle ayrılmış |
| Havuz kişiye atanmaz | PRD §3 | `getHavuz()` atama alanı taşımıyor; iki uzman da aynı listeyi görüyor |
| Uzman cevabı otomatik verified | FR-5 | `cevaplaSoru` → `verified: true`, `verified_by` dolu |
| Verified olmak kalite kontrolünden muaf değil | FR-6 | Her cevapta onay/red butonu, verified olsun olmasın |
| AI cevabı verified'a yükseltilebilir | FR-7 | `dogrulaCevap()` — yalnızca Bilgi Uzmanı, ayrı endpoint |
| Onaylanan kayıt hemen kaynak olur | Aşama 3 çıktısı | `kb12` onaylandıktan sonra yeni soruda referans olarak döndü |
| Flag havuza döner | PRD §4.6 | `postFlag` bildiren dışında kimseye atanmıyor |
| PII gerekçeli flag öncelikli ve kaynak dışı | 05 §5 | Öncelikli flag listede üstte; flag'li `kb9` otomatik cevapta kaynak olarak kullanılmadı |
| Şirket sayfası kim sorduğuna göre filtrelenmez | FR-10 | Işıldak Lojistik sayfasında Ecmel'in ve Ayşe'nin soruları birlikte |
| Bülten onay gerektirmez | PRD §4.7 | Bülten kayıtları doğrudan gösteriliyor, onay kuyruğuna girmiyor |
| Kaynak önceliği sırası | 03 §5, K-1 | Derin Araştırma kaynakları `[1, 1, 2]` sırasıyla döndü |
| İçtihat uyarısı | 03 §5, K-3 | İçtihat kaynağı taranan cevapta uyarı görünüyor |
| Maskeleme | 04-KVKK §4 | `kisisel_veri` sınıfında `A*** Y***`; `genel` sınıfta maskeleme yok |
| Harici istek yok | 04-KVKK §7 | `performance.getEntriesByType('resource')` → sıfır harici kaynak |

---

## Sonraki tur için açık noktalar

1. **Ana Sayfa içeriği** (V17) — bu kurgu uygun mu?
2. **Admin'in kuyruk ekranlarında salt-okur olması** (V11) — doğru mu?
3. **Bildirim zili** (V18) — gerçek bildirim kaydı gerekli mi, sayaç özeti yeterli mi?
4. **Bülten kapak görselleri** (V13) — gerçek görseller kim üretecek?
5. **Arşivleme aksiyonu** (V22) — hangi ekranda durmalı?
6. **Dasi GIF'leri** — `DASI_ASSETLERI` tablosu hazır, dosyalar bekleniyor.
