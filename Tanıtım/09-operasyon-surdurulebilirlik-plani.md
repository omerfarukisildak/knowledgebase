# Operasyon ve Sürdürülebilirlik Planı — Datassist Bilgi Bankası

## 1. Amaç

Ürün canlıya çıktıktan sonra kim neyi sürdürecek, içerik kim tarafından güncel tutulacak ve sistem sağlığı nasıl izlenecek sorularını netleştirir. Bir ürünün en büyük riski lansmandan sonra sahipsiz kalmasıdır — bu doküman bunu önler.

## 2. Sahiplik

| Alan | Sorumlu |
|---|---|
| Ürün kararları, kapsam, roadmap | Ürün Sahibi (PO) |
| Günlük içerik onayı, eskalasyon | Bilgi Uzmanı Havuzu |
| Tag taksonomisi, şirket kayıtları | Admin |
| Teknik altyapı, scraper sağlığı, deploy | Dev Ekibi |
| KVKK/güvenlik uyumu | PO + KVKK danışmanı (harici) |

## 3. Düzenli Operasyonel Faaliyetler

| Faaliyet | Sıklık | Sorumlu |
|---|---|---|
| Eskalasyon kuyruğu kontrolü | Günlük | Bilgi Uzmanı Havuzu |
| Flag inceleme | Günlük | Bilgi Uzmanı Havuzu |
| Scraper/günlük tarama sağlığı kontrolü | Günlük (otomatik uyarı + haftalık manuel gözden geçirme) | Dev Ekibi |
| Metrik panelinin gözden geçirilmesi | Haftalık | PO |
| Tag taksonomisi bakımı (birleştirme, temizlik) | Aylık | Admin |
| Risk kaydının gözden geçirilmesi | Aylık | PO |
| Mevzuat kaynak kataloğunun gözden geçirilmesi (yeni kaynak, pasif kaynak) | Üç aylık | PO + Bilgi Uzmanı Havuzu |
| KVKK/güvenlik uyum kontrolü | Üç aylık | PO + KVKK danışmanı |

## 4. Yeni Personel Devri (Onboarding)

Sistemin var olma sebeplerinden biri personel devrinde bilgi kaybını önlemektir (Vizyon, Problem Tanımı) — bu nedenle sistemin kendisi onboarding'in bir parçası olmalıdır:

- Yeni bir MT göreve başladığında, ilgili şirket sayfalarını incelemesi standart bir adım olmalı.
- Yeni bir Bilgi Uzmanı havuza katıldığında, geçmiş KB kayıtları ve etiketleme mantığı üzerinden bir tanışma yapılmalı.
- Yeni bir Admin, tag taksonomisi ve şirket kayıt yönetimi süreçlerine dair bu doküman setiyle (özellikle İçerik Yönetişim Politikası) yönlendirilmeli.

## 5. Ölçeklenme Noktaları (Ne Zaman Ne Yapılmalı)

| Sinyal | Aksiyon |
|---|---|
| Bilgi Uzmanı Havuzu'nun ortalama cevaplama süresi artıyor (PRD FR-14b) | Havuza yeni bir uzman eklenmesi değerlendirilmeli |
| Aynı konuda tekrar eden flag'ler artıyor | İlgili KB kaydı veya mevzuat kaynağı öncelikli gözden geçirilmeli |
| Otomatik çözüm oranı düşüyor | Tagging motoru veya KB içerik kalitesi incelenmeli |
| Belirli bir şirkette soru yoğunluğu artıyor | O şirket için know-how notu eklenmesi teşvik edilmeli |

## 6. Ürün Sahipliğinin Devri

PO değiştiğinde (örn. Ömer başka bir role geçerse), devir alan kişi en az şu dokümanları incelemelidir: Ürün Vizyonu, Personalar & Kapsam, PRD, Risk Kaydı ve bu doküman. Devir teslim, sistemin kendi savunduğu ilkeye (kişiye değil sisteme bağlı bilgi) sadık kalmalıdır.

## 7. Sürdürülebilirlik İlkesi

Bu ürün, "kurulan ama unutulan" bir hackathon çıktısı olmamalıdır. Sürdürülebilirliğin ölçütü: bir yıl sonra bu sistem hâlâ güncelleniyor, hâlâ kullanılıyor ve hâlâ birinin açıkça sahiplendiği bir ürün mü? Bu planın amacı bu sorunun cevabının her zaman "evet" olmasını sağlamaktır.
