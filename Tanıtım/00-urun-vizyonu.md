# Ürün Vizyonu — Datassist Bilgi Bankası

## 1. Vizyon Cümlesi

Datassist'te hiçbir bilgi tek bir kişinin hafızasında ya da mailinde kilitli kalmaz. Mevzuat sorusu da, müşteriye özel operasyonel know-how da, doğru kişiye, doğru anda, güvenilir bir kaynaktan ulaşır — ve o kaynak her gün kendini günceller, her cevap bir insan tarafından onaylanmış olur.

## 2. Problem

Datassist'in operasyon, ürün ve yazılım ekiplerinde bilgi bugün üç şekilde kayboluyor:

- **Tek kişiye bağımlılık:** Belirli mevzuat veya süreç bilgisi, tek bir kişinin deneyiminde birikmiş durumda. O kişi izinli, hasta ya da işten ayrılmış olduğunda, ilgili süreç durma noktasına geliyor.
- **Dağınıklık:** Ürün bilgisi, süreç bilgisi ve mevzuat bilgisi farklı kanallara (mail, sohbet, kişisel notlar) yayılmış; standart bir arama/erişim yolu yok.
- **Tekrar eden emek:** Aynı sorular defalarca soruluyor, aynı cevaplar defalarca üretiliyor — bu hem zaman kaybı hem de bilgi sahibinin üzerindeki yükü büyütüyor.

Bu üç problem birlikte, şirketin büyümesiyle orantısız şekilde büyüyen bir kırılganlık yaratıyor: az sayıda kişi çok fazla bilgiye "sahip" oluyor, sistemin geri kalanı onlara bağımlı kalıyor.

## 3. Neden Şimdi?

- Datassist zaten agentic/AI yatırımı yapıyor (Agentic Payroll, Datassist Forecast) — bilgi yönetimini de bu vizyonla aynı çizgide kurmak doğru zamanlama.
- Bordro operasyonu, mevzuat değişikliklerine en hassas alanlardan biri; bilginin güncel ve doğru kalması doğrudan müşteri güvenini etkiliyor.
- Ekip büyüdükçe "tek kişiye sorma" modeli ölçeklenmiyor; bu, büyüme önündeki gizli bir darboğaz.

## 3.5. Olası Genişleme Yönü: İki Tema, Tek Uygulama

Ürünün ileride genişleyebileceği bir yön olarak, tek bir uygulama içinde iki temayı bir araya getirmesi değerlendirilmektedir (henüz kesinleşmiş bir taahhüt değil, keşfedilen bir olasılık):

- **Tema 1 — Genel Mevzuat ve Bilgi Bankası:** SGK, İş Kanunu, vergi mevzuatı gibi genele açık sorular; soru-cevap, eskalasyon, doğrulama akışlarıyla işler. (Bu, ürünün çekirdeği ve kesin kapsamıdır.)
- **Tema 2 — Şirket Özel İş Akışı Profili (olası genişleme):** Her müşteri şirketin operasyonel yapılandırması (firma profili, ödeme/kesinti kalemleri, puantaj kuralları, işten ayrılış hesaplamaları, iletişim bilgileri, atanmış MT/OGY [Operasyon Genel Yöneticisi] bilgisi vb.). Bu, bugün Datassist'in Processor sistemindeki "İş Akışı" dokümanlarına karşılık gelir.

Eğer bu yönde ilerlenirse, her iki tema da aynı sohbet arayüzünden sorgulanabilir hale getirilebilir ve şirket profili verisi mümkün olduğunda Dakika/Processor sistemlerinden otomatik senkronize edilebilir. Ancak bu, **ilk faz kesin kapsamının bir parçası değildir** — ayrı bir değerlendirme ve önceliklendirme gerektirir (bkz. Kapsam Dokümanı).

## 4. Kime Fayda Sağlıyor

- **Operasyon ekibi** — mevzuat ve süreç sorularına anında, güvenilir cevap
- **Bilgi uzmanları** — aynı soruyu tekrar tekrar cevaplamak yerine, bir kere yazıp KB'nin kalıcı parçası haline getirme
- **Yeni katılan/devralan personel** — bir şirketin/sürecin geçmişini tek ekrandan görebilme
- **Support Line** — müşteri desteğinde hazır, onaylı içerikle hızlı ve tutarlı yanıt
- **Yönetim** — bilgiye erişimin kişiye değil sisteme bağlı olması, operasyonel risk azalması

## 5. Başarı Tanımı (Kuzey Yıldızı)

Bir sorunun, hiçbir insana ulaşmadan, doğru ve güvenilir şekilde cevaplanma oranı — zaman içinde artan bir eğri. Bu oran arttıkça:
- Bilgi uzmanlarının zamanı tekrar eden sorulardan, yeni ve karmaşık konulara kayar
- Personel değişikliği artık bilgi kaybı riski taşımaz
- Mevzuat güncellemeleri operasyona otomatik, doğrulanmış şekilde yansır

## 6. Ürün İlkeleri (Her Kararda Geçerli)

1. **Asla uydurma cevap üretilmez.** Kaynak yoksa sistem bunu açıkça söyler.
2. **Her içerik bir insan tarafından onaylanır** — kaynağı ister bir uzmanın cevabı olsun, ister resmi bir mevzuat sitesinden otomatik çekilmiş olsun. Kaynağın otoriter olması, insan onayının yerini tutmaz; parse hatası, bağlam kaybı veya yanlış eşleştirme riski her zaman insan gözüyle son kez süzülür.
3. **Gizlilik tavizsizdir.** Bordro verisiyle çalışan bir sistemde kişisel veri koruması özellik değil, ön koşuldur.
4. **Tek kaynak, çok kanal.** Bilgi bir kere doğrulanır, web'den de mobilden de aynı güvenilirlikte erişilir.
5. **Devir teslim sorunsuz olmalı.** Herhangi bir kişi ayrıldığında, yerine gelen kişi aynı bağlamı kaybetmeden devam edebilmeli.

## 7. Bu Ürün Ne Değildir (Yüksek Seviye Sınır)

- Müşterilerin doğrudan erişebileceği bir portal değildir — Datassist iç kullanımı içindir. *(Not: Bu, Support Line ile entegrasyonu dışlamaz — hackathon kapsamındaki Support Line Implementasyonu projesiyle (Proje 5) entegrasyon noktaları ayrıca değerlendirilecektir; oradaki destek süreci Datassist içi kalmaya devam eder, sadece iki sistem birbirini besleyebilir.)*
- Bordro hesaplama motoruyla canlı entegre bir sistem değildir.
- İnsan onayını ortadan kaldıran, tamamen otonom bir otomasyon değildir — insan her zaman son karar vericidir.

(Detaylı kapsam sınırları ve faz bazlı önceliklendirme, Kapsam Dokümanı'nda ele alınacaktır.)

## 8. Uzun Vadeli Yol Haritası Görünümü (Yüksek Seviye)

1. **Temel:** Soru-cevap, eskalasyon, onay kademesi, KB, şirket sayfası, temel metrik paneli, haftalık mevzuat bülteni — **web ve mobil olarak eş zamanlı**
2. **Otomatik besleme:** Mevzuat kaynaklarından günlük, onay kademesinden geçen otomatik içerik akışı
3. **Proaktif bilgilendirme genişlemesi:** Bülten deneyiminin zenginleştirilmesi (kişiselleştirme, bildirim vb.)
4. **Akıllı cevaplama:** Semantik arama ve üretici yapay zeka destekli otomatik cevap üretimi ("Derin Araştırma" — soru tipine göre önceden tanımlı, güvenilir kaynaklara giderek araştırma yapma)
5. **Güven ve uyum katmanı:** KVKK/PII koruması, SSO, denetim kaydı
6. **Kalite döngüsü:** Kullanıcı geri bildirimiyle içeriğin kendi kendini iyileştirmesi

(Faz detayları ve efor tahminleri Yol Haritası dokümanında.)

## 9. Yüksek Seviye Riskler (Özet)

- Mevzuat kaynaklarından veri çekmenin hukuki/ToS boyutu netleştirilmeli
- Otomatik cevap kalitesi, onay kademesi olmadan güvenilir olmaz — bu yüzden insan onayı asla atlanmaz
- KVKK uyumu, üretime geçişte engelleyici bir gereksinim, sonradan eklenecek bir özellik değil

(Detaylı risk kaydı ve azaltma planları Risk Kaydı dokümanında.)
