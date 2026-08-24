# Kullanıcı Personaları ve Kapsam Dokümanı — Datassist Bilgi Bankası

## 1. Personalar

### Persona 1 — Operasyon Uzmanı (örnek: Ayşe)
- **Kim:** Bordro operasyonu, ürün veya yazılım ekiplerinden, günlük işinde sık sık mevzuat veya süreç sorusuyla karşılaşan herhangi bir çalışan.
- **Hedefi:** Sorusuna hızlı, güvenilir bir cevap bulmak; müşterisine/işine geri dönmek.
- **Sıkıntısı:** Cevabı bilen kişiye ulaşamıyor ya da o kişi meşgul/izinli; mail atıp bekliyor.
- **Sistemden beklentisi:** Soru sor, ya anında cevap al ya da net şekilde "uzmana yönlendirildi" bilgisi al.

### Persona 2 — Bilgi Uzmanı (Göksel Bey ve Tuğçe Kulaksız)
- **Kim:** Şirkette derin mevzuat/süreç bilgisine sahip iki kişi. Eskale edilen sorular ikisinin de eriştiği **ortak bir havuza** düşer; kim önce alırsa o cevaplar — belirli bir soru belirli bir kişiye atanmaz.
- **Hedefi:** Aynı soruyu tekrar tekrar cevaplamak yerine, bir kere yazıp kalıcı hale getirmek; kendisi olmadığında da sistemin sağlıklı işlemesini sağlamak (bu ürünün var olma sebeplerinden biri de bu iki kişiye olan bağımlılığı azaltmak).
- **Sıkıntısı:** Bilgisi kişisel hafızasında/notlarında; onu paylaşmanın standart bir yolu yok; sürekli kesintiye uğruyor.
- **Sistemden beklentisi:** Net bir ortak kuyruk (eskalasyon + onay), cevapladığında cevabın otomatik "Doğrulanmış (Verified)" işaretlenmesi, AI'ın ürettiği cevapları inceleyip onaylayarak verified statüsüne yükseltebilme, güncelliğini yitirmiş cevaplara gelen rapor/flag bildirimlerini görüp güncelleyebilme.

### Persona 3 — Admin
- **Kim:** Sistemin taksonomisini, şirket kayıtlarını ve genel sağlığını yöneten kişi.
- **Hedefi:** Sistemin düzenli, tutarlı ve ölçülebilir kalması.
- **Sıkıntısı:** Etiket kirliliği, mükerrer şirket kaydı, sistemin ne kadar işe yaradığını gösteren bir görünürlük eksikliği.
- **Sistemden beklentisi:** Tag yönetimi, şirket birleştirme, temel metrik paneli.

### Persona 4 — Devralan Personel (örnek: Mehmet)
- **Kim:** Bir çalışanın yerine geçen, o kişinin bildiği şirket/süreç bağlamını devralması gereken kişi.
- **Hedefi:** Geçmişi kaybetmeden devam edebilmek.
- **Sıkıntısı:** Eski çalışanın bilgisi genelde hiçbir yerde yazılı değil.
- **Sistemden beklentisi:** İlgili şirketin/sürecin sayfasını açtığında tüm geçmişi tek ekranda görmek.

### Persona 5 — Support Line Çalışanı
- **Kim:** Müşteri destek taleplerini karşılayan kişi.
- **Hedefi:** Tutarlı, hızlı ve doğru yanıt vermek.
- **Sıkıntısı:** Bilgi bankası ile destek süreci ayrı işliyor, aynı soruyu iki farklı yerde iki farklı şekilde cevaplama riski var.
- **Sistemden beklentisi:** KB içeriğine destek akışından da erişim, ortak içerik havuzu.

### Persona 6 — Müşteri Temsilcisi (MT)
- **Kim:** Belirli müşteri şirketlerden sorumlu, o şirketlere özel operasyonel/mevzuat bilgisiyle ilgilenen operasyon çalışanı.
- **Hedefi:** Şirkete özel bilgiye (iş akışı profili, geçmiş sorular, know-how) kolayca ulaşmak; kendisi ayrıldığında/değiştiğinde bu bilginin kaybolmadan devredilmesini sağlamak.
- **Sıkıntısı:** Şirkete özel bilgi genelde MT'nin kişisel deneyiminde birikiyor; MT değiştiğinde (örn. Ayşe ayrılıp yerine yeni biri geldiğinde) bu bilgi resmi olarak hiçbir yerde yazılı değil.
- **Sistemden beklentisi:** Şirketin iş akışı profiline ve geçmiş soru/cevaplarına erişebilmek, chat üzerinden bu bilgiye dayanarak soru sorabilmek.
- **Önemli not (Ç8 ile güncellendi):** Erişim, o an atanmış **tek** kişiyle sınırlı değildir — bir şirkete birden fazla MT atanabilir (`mt_ids` çoğuldur) ve bir kişi birden fazla şirkette MT/OGY olabilir. Aynı şirkete atanmış tüm MT'ler, o şirketin OGY'si ve Bilgi Uzmanı/Admin, notu kim yazmış olursa olsun aynı şirket-özel bilgiyi görür — devir teslim böyle çalışır. **Ancak** şirkete özel içerik (sirkete_ozel/kisisel_veri sorular + know-how notları) atanmamış çalışanlara açık değildir: şirket sayfası ve şirket kaydı herkese görünür, içeriği atanmış ekibe özeldir. Destek amaçlı geçici erişim için gerekçeli "break-glass" seçeneği değerlendirildi, bu turda alınmadı (bkz. NOTLAR.md §34).

## 2. Kapsam — MoSCoW

### Must Have (Faz 1'de kesinlikle olacak)
- Serbest metin soru girişi + tag önerisi
- Otomatik cevap üretimi (KB'deki onaylı kayıtlar üzerinden, kaynak referanslı)
- "Yeterli / Yetersiz" işaretleme
- **Ortak eskalasyon havuzu** — birden fazla Bilgi Uzmanı (Göksel Bey, Tuğçe Kulaksız) aynı kuyruğu paylaşır, soru kişiye atanmaz
- **Doğrulanmış (Verified) işaretleme** — Bilgi Uzmanı bir soruyu cevapladığında cevap otomatik verified statüsüne geçer
- **Verified ve AI cevaplarına (onay)/(red) işaretleme** — doğrulanmış olmak sürekli kalite kontrolünden muaf tutmaz, tam izlenebilirlik sağlar
- **Bilgi Uzmanı'nın AI cevabını inceleyip verified'a yükseltmesi**
- Onay kademesi (tüm içerik için — kullanıcı üretimi ve otomatik çekilen mevzuat içeriği dahil, tek tip onay süreci)
- **Rapor/Flag mekanizması** — bir soruyu/cevabı gören herhangi biri (örn. bir MT), bilginin güncelliğini yitirdiğini fark ederse "flag" ile bildirebilir. Bu bildirim, o soruyu cevaplayan/onaylayan Bilgi Uzmanı havuzuna (Göksel Bey, Tuğçe Kulaksız) geri döner; onlar bilgiyi inceleyip günceller, güncellenmiş cevap sistemde gösterilir.
- Şirket sayfası — o şirketle ilişkilendirilmiş tüm soru/cevap/etiketler (kim sorduğuna bakılmaksızın) + know-how notları; sayfa herkese açık, **şirkete özel içerik** atanmış MT/OGY + Bilgi Uzmanı/Admin ile sınırlı (Ç8)
- Tag yönetimi (Admin)
- Rol bazlı erişim (Operasyon Uzmanı / Bilgi Uzmanı / Admin)
- Mevzuat kaynaklarından günlük otomatik veri çekme (gerçek kaynak kataloğu mevcut — bkz. Teknik Mimari)
- **Temel metrik paneli** (soru hacmi, çözüm oranı, eskalasyon oranı)
- **Haftalık Mevzuat Bülteni** — her Pazartesi belirli bir saatte (örn. 09:00) bir haftanın kaynak taraması toplanır, yeni/değişen içerik bir bülten sayısında yayımlanır; kullanıcılar soru sormadan da güncel kalabilir (isim henüz belirlenmedi)
- **Mobil** — ürün web ile eş zamanlı, mobil olarak da geliştirilecek (aynı deneyim, çok kanallı erişim)

### Should Have (Faz 1 sonrası, yakın öncelik)
- KVKK/PII otomatik tespit ve maskeleme
- SSO entegrasyonu
- Support Line ile ortak içerik entegrasyonu (Proje 5 ile entegrasyon noktaları ayrıca değerlendirilecek)
- **Derin Araştırma butonu** — soru etiketine göre önceden tanımlı, güvenilir kaynaklara giden AI destekli araştırma; kaynak bazlı cevap üretir

### Could Have (değerli ama ertelenebilir / henüz netleşmemiş)
- Dört göz ilkesi (cevaplayan ile onaylayan farklı kişi zorunluluğu)
- **Şirket özel iş akışı profili (Tema 2)** — firma profili, ödeme/kesinti kalemleri, puantaj kuralları, iletişim bilgileri gibi şirkete özel operasyonel bilginin tek sayfada tutulması ve chat üzerinden sorgulanabilmesi; henüz kesinleşmemiş, ayrı değerlendirme gerektiren bir genişleme yönü (bkz. Vizyon §3.5)
- **Şirket özelinde soru sorma deneyiminin genişletilmesi (Tema 2)** — Tema 2 hayata geçerse, şirket sayfasının sadece soru/cevap geçmişini değil, tam iş akışı profilini (firma profili, ödeme kalemleri vb.) de göstermesi
- Firma profili temel bilgilerinin Dakika/Processor'dan otomatik senkronizasyonu
- MT/OGY atama bilgisinin otomatik güncel tutulması

### Won't Have (bu ürünün kapsamında hiç olmayacak)
- Müşterilerin doğrudan sisteme erişimi
- Bordro hesaplama motoruyla canlı entegrasyon
- İnsan onayını tamamen ortadan kaldıran otonom yayınlama

## 3. Kapsam Dışı Gerekçeleri

- **Müşteri erişimi yok:** Sistem, Datassist'in iç bilgi yönetimi içindir; müşteriye açık bir kanal değildir.
- **Canlı bordro entegrasyonu yok:** Bu, ayrı ve çok daha riskli bir entegrasyon projesidir; KB'nin amacı bilgiye erişim, hesaplama motoruna müdahale değildir.
- **Tam otonom yayınlama yok:** Ürün ilkesi gereği (Vizyon Dokümanı §6), her içerik bir insan onayından geçer — bu kapsam dışı değil, kalıcı bir ilkedir.
