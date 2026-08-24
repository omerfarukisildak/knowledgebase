# PRD — Datassist Bilgi Bankası
**Bu doküman, Ürün Vizyonu (00) ve Personalar & Kapsam (01) dokümanlarında netleşen kararları fonksiyonel gereksinimlere dönüştürür. Bu üçü birlikte okunmalıdır.**

---

## 1. Amaç ve Kapsam

Datassist çalışanlarının mevzuat sorularına ve şirkete özel operasyonel know-how'a hızlı, güvenilir ve tek bir kaynaktan erişebilmesini sağlayan bir bilgi bankası. Kapsamın tam gerekçesi Vizyon Dokümanı'nda, önceliklendirmesi Kapsam Dokümanı'ndadır; bu PRD, Faz 1 (Must Have) ve yakın öncelikli (Should Have) gereksinimleri detaylandırır.

## 2. Tanımlar

| Terim | Açıklama |
|---|---|
| Soru | Kullanıcının sisteme girdiği mevzuat veya operasyon sorusu |
| Otomatik Cevap | Sistemin, onaylı KB kayıtları üzerinden referans göstererek ürettiği yanıt |
| Derin Araştırma | Kullanıcının tetiklediği, soru etiketine göre önceden tanımlı güvenilir kaynaklara giderek AI'ın araştırma yapıp cevap ürettiği özellik |
| Eskalasyon | Otomatik cevabın yetersiz bulunması hâlinde sorunun Bilgi Uzmanı ortak havuzuna düşmesi |
| Doğrulanmış (Verified) | Bir Bilgi Uzmanı tarafından cevaplanmış ya da onaylanmış içeriğin taşıdığı statü |
| KB Kaydı | Onay kademesinden geçmiş, arama ve referanslamada kaynak olarak kullanılan kalıcı bilgi birimi |
| Tag | Soru ve KB kayıtlarını sınıflandıran etiket |
| Bülten | Otomatik tarama sonucunda tespit edilen yeni/değişen mevzuat içeriğinin **haftalık sayı** hâlinde toplandığı ekran (her Pazartesi) |
| MT | Müşteri Temsilcisi — belirli müşteri şirketlerle ilgilenen operasyon çalışanı |
| OGY | Operasyon Genel Yöneticisi |

## 3. Roller ve Yetkiler

| Rol | Yetkiler |
|---|---|
| **Operasyon Uzmanı** | Soru sorar, otomatik cevabı/Derin Araştırma sonucunu değerlendirir, tag düzenler, soruyu resolve eder veya eskale eder, flag/rapor gönderir |
| **Bilgi Uzmanı Havuzu** (Göksel Bey, Tuğçe Kulaksız) | Operasyon Uzmanı'nın tüm yetkileri + **ortak eskalasyon kuyruğundan** soru cevaplar, KB'ye kayıt onayı/reddi verir, AI cevaplarını inceleyip verified'a yükseltir, flag edilen içerikleri günceller |
| **Admin** | Tag taksonomisi yönetimi, rol atama, temel metrik paneline erişim |

Not: Eskalasyon havuzu **kişiye atanmaz** — Göksel Bey ve Tuğçe Kulaksız aynı kuyruğu paylaşır, kim uygunsa o cevaplar. Bu, tek kişiye bağımlılığı azaltma ilkesinin (Vizyon §6) doğrudan uygulamasıdır.

## 4. Ana Akışlar

### 4.1 Soru Sorma ve Otomatik Cevap
1. Kullanıcı soruyu serbest metin girer; sistem tag önerir, kullanıcı düzenleyebilir.
2. Kullanıcı isterse soruyu bir **şirketle ilişkilendirebilir** (örn. bir MT, Işıldak Lojistik ile ilgili bir soru sorarken şirketi seçer). Şirketsiz genel mevzuat soruları da sorulabilir.
3. Sistem, onaylı KB kayıtları üzerinden eşleşme arar; eşleşme varsa referans göstererek cevap üretir.
4. Eşleşme yoksa: **"Bu konuda kayıtlı bilgi bulunamadı"** — uydurma cevap üretilmez.
5. Kullanıcı isterse bu noktada **Derin Araştırma**'yı tetikleyebilir (bkz. §4.5).

**Şirket özelinde görünürlük:** Bir soru şirketle ilişkilendirilmişse, bu soru — etiketleri ve cevabıyla birlikte — otomatik olarak o şirketin **Şirket Sayfası**na yansır. Bu görünürlük soruyu **soran kişiyle** sınırlı değildir: bilgi kişiye değil şirkete bağlı kalır (Vizyon, Ürün İlkesi #5 — devir teslim sorunsuz olmalı). Örneğin bir MT Işıldak Lojistik hakkında soru sorduğunda, o şirkete sonradan atanan yeni bir MT bu soruyu, cevabını ve etiketlerini görür.

**Görünürlük, şirketin atanmış ekibiyle sınırlıdır (Ç8):** Şirket kaydı ve şirket sayfası herkese açıktır; **şirkete özel içerik** açık değildir. `gizlilik_sinifi: sirkete_ozel` veya `kisisel_veri` olarak işaretlenmiş sorular ve know-how notları yalnızca o şirketin **atanmış MT'leri (`mt_ids`, çoğul — bir kişi birden fazla şirkette MT olabilir), OGY'si, Bilgi Uzmanı ve Admin** tarafından görülür; soruyu soran kişi kendi sorusunu her durumda görür. `gizlilik_sinifi: genel` mevzuat soruları şirketle ilişkili olsa da herkese açık kalır. Bilgi Uzmanı/Admin muafiyeti zorunludur: cevaplayan ve onaylayan taraf oldukları için kısıtlanırlarsa eskalasyon havuzu ve doğrulama kuyruğu işlemez.

### 4.2 Cevap Yeterli → Resolve ve KB Kaydı
Kullanıcı cevabı yeterli işaretler → soru çözüldü olur → isteğe bağlı olarak KB'ye öneri gönderilir → Bilgi Uzmanı havuzundan biri onaylar/reddeder → onaylanan kayıt yayına girer ve **verified** statüsü taşır.

### 4.3 Cevap Yetersiz → Eskalasyon
Kullanıcı cevabı yetersiz işaretler → soru **ortak havuza** düşer → havuzdan bir Bilgi Uzmanı cevaplar (kaynak/dosya/link ekleyebilir) → soru çözüldü olur, cevap otomatik **verified** statüsü alır → KB onay kademesinden geçebilir.

### 4.4 Doğrulama ve Geri Bildirim
- Bir Bilgi Uzmanı bir soruyu cevapladığında, cevap otomatik olarak **verified** işaretlenir.
- **Verified cevaplara da, AI/Derin Araştırma cevaplarına da** onay/red ((onay)/(red) karşılığı) işaretleme yapılabilir — verified olmak sürekli kalite kontrolünden muafiyet anlamına gelmez.
- Bir Bilgi Uzmanı, AI/Derin Araştırma tarafından üretilmiş bir cevabı inceleyip onaylarsa, o cevap da **verified** statüsüne yükselir.

### 4.5 Derin Araştırma
1. Kullanıcı, otomatik cevap yetersiz kaldığında veya doğrudan "Derin Araştırma" butonuna basar.
2. Sistem, sorunun etiketine göre önceden tanımlanmış kaynak haritasına (bkz. Teknik Mimari — A-K kategorili gerçek mevzuat kaynak kataloğu) bakar.
3. İlgili kaynaklara gidilir, kaynak önceliği kuralına uyularak (önce resmi mevzuat, sonra kurum duyurusu, sonra içtihat, en son özel kaynak) bir cevap üretilir, kaynaklar referans gösterilir.
4. Kullanıcı sonucu onay/red ile işaretler (bkz. §4.4).
5. Bir Bilgi Uzmanı bu cevabı incelerse ve onaylarsa, verified statüsüne yükselir ve KB'ye kalıcı kayıt olarak eklenebilir.

### 4.6 Rapor / Flag Akışı
1. Herhangi bir kullanıcı (örn. bir MT), daha önce cevaplanmış bir sorunun **güncelliğini yitirdiğini** fark ederse "flag" ile bildirir.
2. Bu bildirim, o soruyu cevaplayan/onaylayan **Bilgi Uzmanı havuzuna** geri döner (kişiye özel değil, havuz geneline).
3. Havuzdaki bir Bilgi Uzmanı raporu **incelemeye alır** — bu aşamada rapor "İnceleniyor" olur ve kimin incelediği görünür.
4. Uzman inceleme aşamasında iki karardan birini verir:
   - **Bilgiyi güncelle** → içerik düzeltilir (KB kaydında önceki sürüm saklanır), rapor "Kapandı · Güncellendi" olur.
   - **Değişiklik gerekmedi** → uzman gerekçesini (ve varsa dayanak kaynağını) yazar, raporu bildiren MT'ye bildirim olarak iletilir, rapor "Kapandı · Değişiklik gerekmedi" olur.
5. Her iki karar da raporu kapatır; hangi kararla kapandığı kapanmış kayıtta ayrı ayrı okunabilir.

### 4.7 Haftalık Mevzuat Bülteni
1. Sistem, öncelik sırasına göre mevzuat kaynaklarını düzenli olarak tarar.
2. Önceki taramayla karşılaştırılır; yeni veya değişen içerik tespit edilir.
3. Tespit edilen içerik birikir ve **her Pazartesi** belirli bir saatte (örn. 09:00) tek bir **haftalık bülten sayısı** olarak yayımlanır (kaynak, tarih, özet ile).
4. Kullanıcılar soru sormadan da Bülten'i açarak güncel kalabilir.
5. Bülten içeriği haber niteliğindedir; **onay kademesinden geçmesi gerekmez** — doğrudan gösterilir. (Bu, KB'ye kalıcı kayıt akışından farklıdır: Bülten "bu hafta şunlar değişti" bilgisini toplu hâlde iletir, KB ise onaylanmış kalıcı referans kaynağıdır.) İstenirse ekip bu davranışı değiştirip Bülten içeriğini de onaydan geçirmeyi tercih edebilir — bu bir zorunluluk değil, bir tasarım tercihidir.

### 4.8 Durum Makinesi
```
Soru:      Açık → Otomatik cevaplandı → { Çözüldü | Eskale edildi }
                                          Eskale edildi → Havuzdan Uzman Cevapladı → Çözüldü (verified)
KB Kaydı:  Öneri (taslak) → Onay bekliyor → { Yayında (verified) | Reddedildi }
Flag:      Açık → Bilgi Uzmanı İnceliyor → Kapandı { sonuç: Güncellendi | Değişiklik gerekmedi }
           · "İncelemeye al" Açık aşamasının tek aksiyonudur; karar İnceleniyor aşamasında verilir.
           · Kapanış sonucu ayrı bir alanda (`sonuc`) saklanır, kapanmış kayıtta durumun yanında gösterilir.
```

## 5. Fonksiyonel Gereksinimler

**Must Have (Faz 1):**
- FR-1: Serbest metin soru girişi + tag önerisi
- FR-2: Otomatik cevap üretimi (kaynak referanslı, uydurmaz)
- FR-3: "Yeterli/Yetersiz" işaretleme
- FR-4: Ortak eskalasyon havuzu (birden fazla Bilgi Uzmanı, kişiye atama yok)
- FR-5: Verified işaretleme (otomatik, Bilgi Uzmanı cevapladığında)
- FR-6: Verified ve AI cevaplarına onay/red işaretleme
- FR-7: Bilgi Uzmanı'nın AI cevabını verified'a yükseltmesi
- FR-8: Onay kademesi — tüm içerik için tek tip (kullanıcı üretimi + otomatik çekilen mevzuat içeriği dahil)
- FR-9: Rapor/Flag mekanizması (havuza döner, §4.6)
- FR-10: Şirket sayfası — **o şirketle ilişkilendirilmiş tüm sorular, cevaplar ve etiketler** (kim sorduğuna bakılmaksızın) + know-how notları tek ekranda. Sayfanın kendisi ve şirket kaydı herhangi bir kullanıcıya açıktır; **şirkete özel içerik** (sirkete_ozel/kisisel_veri sorular + know-how notları) o şirketin atanmış MT'leri, OGY'si ve Bilgi Uzmanı/Admin ile sınırlıdır (Ç8, bkz. §4.1). Kısıt "kim sordu" değil, "şirkete kim atanmış" üzerinden çalışır — MT değişiminde yeni MT tüm geçmişi görür
- FR-11: Tag yönetimi (Admin)
- FR-12: Rol bazlı erişim (Operasyon Uzmanı / Bilgi Uzmanı / Admin)
- FR-13: Mevzuat kaynaklarından günlük otomatik veri çekme
- FR-14: Temel metrik paneli (soru hacmi, çözüm oranı, eskalasyon oranı)
- FR-14b: **Bilgi Uzmanı bazlı istatistikler** — havuzdaki her uzmanın (örn. Göksel Bey, Tuğçe Kulaksız) ortalama cevaplama süresi, cevapladığı soru sayısı gibi kişi bazlı performans verisi tutulur ve metrik panelinde görülebilir
- FR-15: Haftalık Mevzuat Bülteni
- FR-16: Mobil deneyim (web ile eş zamanlı, aynı işlevsellik)
- FR-21: Bilgi Bankası ekranı — onaylı/yayındaki tüm KB kayıtlarının merkezi, aranabilir listesi (Operasyon Uzmanı salt görüntüler; Bilgi Uzmanı Havuzu ve Admin ekleyip düzenleyebilir)
- FR-24: **Sorular ekranı** — herkesin sorduğu tüm sorular (onay bekleyenler dahil) görünür, "Sadece Benimkiler" filtresiyle kişiye özel daraltılabilir. **KVKK maskeleme kuralı burada da geçerlidir** (bkz. 04-KVKK §4) — ham soru/cevapta kişisel veri varsa maskeli gösterilir, bu ekranın herkese açık olması maskelemeyi devre dışı bırakmaz.
- FR-22: Kullanıcı ve Rol Yönetimi ekranı (Admin) — kullanıcı listesi, rol ataması; SSO entegrasyonu tamamlanana kadar mock/basit bir yönetim ekranı olarak kalır
- FR-23: Ayarlar ekranı (Admin) — kapsamı henüz netleşmemiş, ilerleyen fazda tanımlanacak

**Should Have (Faz 1 sonrası, yakın öncelik):**
- FR-17: KVKK/PII otomatik tespit ve maskeleme
- FR-18: SSO entegrasyonu
- FR-19: Support Line ile ortak içerik entegrasyonu (Proje 5 ile entegrasyon noktaları ayrıca değerlendirilecek)
- FR-20: Derin Araştırma butonu (§4.5)

**Could Have (henüz netleşmemiş, ayrı değerlendirme gerektirir):**
- Dört göz ilkesi
- Şirket özel iş akışı profili (Tema 2) — bkz. Vizyon §3.5
- Şirket özelinde soru sorma/görüntüleme (Tema 2'ye bağlı)
- Firma profili ve MT/OGY atama bilgisinin Dakika/Processor'dan otomatik senkronizasyonu

## 6. Mevzuat Kaynak Entegrasyonu (Özet)

Gerçek ve kapsamlı bir kaynak kataloğu mevcuttur (A'dan K'ya kategorize, 150+ kaynak — resmi portallar, ana kanunlar, SGK/vergi alt mevzuatı, yargı kararları, ikincil kaynaklar, ve AI için kalite kontrol kuralları). Tam katalog ve kaynak önceliği/güncellik kuralları **Teknik Mimari** dokümanında detaylandırılmıştır. Bu PRD açısından önemli olan: her içerik, kaynağı ne olursa olsun (resmi site veya kullanıcı üretimi), aynı onay kademesinden geçer.

## 7. Etiket / Taksonomi

Üç boyutlu etiketleme: **Kategori** (Mevzuat, Ürün, Süreç/Operasyon, Destek/SSS), **Etiket** (serbest, çoklu — örn. sgk-tesvik, kidem-tazminati), **Hedef kitle/kaynak ekip** (Operasyon, Ürün, Yazılım, Tüm şirket).

## 8. KVKK ve Gizlilik Gereksinimleri (Özet)

Bordro verisiyle çalışan bir sistem için KVKK uyumu Should Have listesinde olsa da **üretime geçmeden önce zorunlu bir ön koşuldur** (Vizyon §6, ürün ilkesi #3). Detaylı gereksinimler ayrı bir KVKK/Güvenlik dokümanında ele alınacaktır.

## 9. Deploy ve Konfigürasyon Gereksinimleri

- Kurulum/konfigürasyon adımları dokümante edilir, ortam bağımlılıkları netleştirilir
- Config koddan ayrıştırılır (hard-coded değer/ortam bilgisi yok)
- Temel hata yönetimi ve loglama bulunur — sessizce kırılan akış kabul edilmez
- SSO ile kimlik doğrulama (Should Have, ama üretim hedefi)

## 10. Başarı Metrikleri

- Bir sorunun hiçbir insana ulaşmadan doğru cevaplanma oranı (Kuzey Yıldızı — Vizyon §5)
- Eskale edilen soruların çözülme süresi
- **Bilgi Uzmanı bazlı ortalama cevaplama süresi** (örn. "Göksel Bey ortalama 2 saatte cevap veriyor") — havuzun işleyişini ve iş yükü dağılımını görünür kılar
- Yayınlanan/verified KB kaydı sayısı
- Flag edilen içeriğin güncellenme süresi
- Bülten aracılığıyla proaktif olarak yakalanan mevzuat değişikliği sayısı

## 11. Açık Sorular

- Eskalasyon yönlendirme: havuz içi öncelik/atama mantığı olacak mı, yoksa tamamen ilk-gelen-alır mı?
- Dört göz ilkesi: cevaplayan ile onaylayan aynı kişi olabilir mi? (KVKK danışmanıyla teyit edilecek)
- Derin Araştırma için LLM barındırma: bulut mu, yurt içi/lokal model mi?
- Tema 2 (Şirket Özel İş Akışı Profili): ayrı bir değerlendirme ve önceliklendirme gerektiriyor — Faz 1 kapsamına dahil değil

## 12. İlgili Dokümanlar

- Ürün Vizyonu (00) — problem, ilkeler, uzun vadeli yön
- Personalar & Kapsam (01) — MoSCoW önceliklendirme, persona detayları
- Teknik Mimari (02) — veri modeli, mevzuat kaynak kataloğu, scraper/tagging detayları
