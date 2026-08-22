# Sunum Planı — Datassist Bilgi Bankası

## Sunumun Omurgası (Hackathon dökümanındaki 4 zorunlu başlık + jüri etkisi için ekstra 2 nokta)

1. Problem tanımı ve kapsam
2. Canlı demo (deploy edilmiş ortam üzerinden)
3. Hedeflere ulaşma durumu ve somut kazanım
4. Üretime alma yol haritası ve efor tahmini
5. *(ekstra)* Bilinçli kapsam kararları — neden bunu, neden şimdi değil
6. *(ekstra)* Kapanış — net bir çağrı/istek

---

## 1. Açılış — Problem (60-90 saniye)

**Anlatı iskeleti:**
"Şirketimizde belirli konularda bilgi tek bir kişide toplanmış durumda. O kişi izne çıktığında ya da işten ayrıldığında, ilgili süreç kilitleniyor, herkes ona mail atmak zorunda kalıyor. Bu hem yavaş hem de kırılgan bir sistem — bir kişiye bu kadar bağımlı olmak, büyüyen bir şirket için sürdürülebilir değil."

Somut örnek (gerçek yaşanmış vaka varsa isim vermeden anlatılır — jüri gerçek hikayeye daha çok inanır).

## 2. Canlı Demo Akışı (3-4 dakika)

Senaryo — üç rol üzerinden akan tek bir hikaye:

1. **Operasyon Uzmanı (Ayşe)** ekranı açılır → örnek bir mevzuat sorusu girilir → sistem tag önerir → otomatik cevap (Dasi konuşur) gösterilir, kaynağı referans gösterir
2. Aynı ekranda **daha zor bir soru** girilir → sistem "bu konuda bilgi yok" der (uydurmadığını göstermek önemli) → yetersiz işaretlenir → eskale edilir
3. **Bilgi Uzmanı** ekranına geçilir → eskale edilen soru görülür → cevaplanır → KB'ye öneri olarak gönderilir → onaylanır → yayına girer
4. **Şirket sayfası** açılır → o şirkete ait geçmiş sorular ve know-how notu tek ekranda gösterilir ("yeni gelen biri burayı açtığında tüm geçmişi görür")
5. **Admin ekranı** hızlıca gösterilir → tag yönetimi + metrik paneli (kaç soru otomatik çözüldü, kaç eskale oldu)
6. *(varsa vakit)* Mobilde (PWA) aynı deneyim — "ana ekrana eklenmiş" hâliyle gösterilir

**Kritik demo kuralı:** Her adım gerçek, deploy edilmiş ortamda yapılmalı — slayt üzerinden anlatılmamalı.

## 3. Hedeflere Ulaşma / Somut Kazanım (60 saniye)

- Kaç örnek soru-cevap ile KB'nin dolu geldiği
- Otomatik çözüm oranı (demo verisi üzerinden gösterilecek bir sayı)
- Gerçek çalışan scraper job'u — "bu bir demo düzeneği değil, gerçekten mevzuat sitesinden veri çekiyor"
- "Önce/sonra" cümlesi: "Önceden bu soru için X kişiye mail atılıyordu, şimdi Y saniyede cevap alınıyor"

## 4. Bilinçli Kapsam Kararları (30-45 saniye — jüriye "biz ciddiyiz" mesajı verir)

- "Native mobil yerine PWA seçtik çünkü 3 günde gerçekten deploy edebileceğimiz, gerçek bir teknik karar buydu — roadmap'te native değerlendirmesi var"
- "Otomatik cevabı şu an keyword eşleşmesiyle gösteriyoruz; gerçek semantic search/LLM entegrasyonu bir sonraki fazda — bunu şimdiden mimariye uygun kurduk"
- "KVKK/PII maskeleme bordro verisiyle çalıştığımız için üretime geçmeden önce zorunlu — bunu bilerek roadmap'e yazdık, atlamadık"

## 5. Üretime Alma Yol Haritası (30-45 saniye)

Kısa, net, tabloyla (PRD §10'daki tablo kullanılabilir):
- Faz 2: Gerçek RAG/LLM entegrasyonu
- Faz 3: KVKK/PII maskeleme
- Faz 4: SSO, audit log, geri bildirim mekanizması
- Efor tahminleri hafta bazında verilir

## 6. Kapanış

Net, kısa bir cümleyle bitirilir: "Bu ürün, bir kişiye değil, bir sisteme güvenen bir Datassist için ilk adım." (veya ekip kendi cümlesini oluşturabilir)

---

## Jüri Dikkatini Çekecek Noktalar (Sunum Sırasında Vurgulanmalı)

- Demo'nun gerçekten deploy edilmiş ortamda çalışması (dökümanın en kritik şartı)
- "Bulunamadı" durumunda sistemin uydurma cevap vermemesi — güvenilirlik mesajı
- Scraper'ın gerçekten çalışması (mock değil)
- Kapsam kararlarının bilinçli, gerekçeli olması — acemi değil, olgun bir ürün ekibi izlenimi
- Roadmap'in net efor tahminleriyle sunulması

## Prova Kontrol Listesi (Çarşamba Öğlen)

- [ ] Demo senaryosu 2-3 kez baştan sona provalandı
- [ ] Süre ölçüldü (toplam sunum + demo hedef süreyi aşmıyor)
- [ ] Olası jüri sorularına hazırlıklı olunan noktalar: "Neden PWA?", "KVKK'yı nasıl çözeceksiniz?", "Bu gerçekten mi çalışıyor yoksa mock mu?"
- [ ] İnternet/demo ortamı bağlantısı önceden test edildi (canlı demo riski #1 nedendir)
