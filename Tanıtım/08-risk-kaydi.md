# Risk Kaydı — Datassist Bilgi Bankası

| # | Risk | Olasılık | Etki | Azaltma |
|---|---|---|---|---|
| 1 | Mevzuat kaynaklarından otomatik veri çekmenin hukuki/ToS boyutu netleşmemiş olabilir | Orta | Orta | Kaynak kataloğundaki (A-K) her kaynağın kullanım şartları gözden geçirilmeli; öncelik resmi/kamu kaynaklarına verilmeli (zaten K bölümü kuralı) |
| 2 | Otomatik cevap veya Derin Araştırma yanlış/güncel olmayan bilgi üretir | Orta | Yüksek | İnsan onayı asla atlanmaz (Vizyon İlke #2); "bulunamadı" durumunda uydurma cevap üretilmez; kaynak önceliği kuralı (resmi > özel) |
| 3 | KVKK/PII maskeleme eksik veya hatalı çalışır | Düşük-Orta | Çok Yüksek | Maskeleme referanslamada zorunlu ve varsayılan (KVKK dokümanı §4); üretime geçiş ön koşulları tamamlanmadan canlıya alınmaz |
| 4 | Bilgi Uzmanı Havuzu'nun (Göksel Bey, Tuğçe Kulaksız) sadece iki kişiden oluşması — havuz yine de dar bir kaynağa bağımlı kalabilir | Orta | Orta | Havuzun genişletilmesi zaman içinde değerlendirilmeli; metrik panelinde kişi bazlı yük görünür olduğu için (PRD FR-14b) darboğaz erken tespit edilir |
| 5 | Scraper'ın parse hatası nedeniyle yanlış/eksik içerik çekmesi | Orta | Orta | Onay kademesi tüm otomatik çekilen içerik için de zorunlu (Vizyon İlke #2); hata yönetimi ve loglama deploy kriteri |
| 6 | SSO entegrasyonu gecikirse erişim kontrolü zayıf kalır | Orta | Yüksek | SSO, üretime geçiş ön koşulu (KVKK dokümanı §11); entegrasyon tamamlanana kadar geçici erişim kontrolü net tanımlanmalı |
| 7 | Tema 2 (Şirket Özel İş Akışı Profili) kapsamı erken genişletilirse Faz 1 gecikir | Orta | Orta | Tema 2 bilinçli olarak Could Have'de tutuluyor (Kapsam dokümanı); ayrı değerlendirme olmadan kapsama alınmaz |
| 8 | Kullanıcı benimsemesi düşük kalırsa (eski alışkanlık — direkt mail atma devam eder) | Orta | Yüksek | Bülten gibi proaktif özellikler farkındalık yaratır; ilk içerik setinin (mevzuat + en az bir örnek know-how) gerçekten değerli olması kritik |
| 9 | Derin Araştırma için kullanılacak LLM servisinin veri yerleşimi KVKK'ya uygun olmayabilir | Orta | Yüksek | Servis seçimi öncesi KVKK değerlendirmesi zorunlu (KVKK dokümanı §7, Açık Sorular) |
| 10 | Dört göz ilkesinin uygulanmaması (cevaplayan = onaylayan) kalite riskine yol açabilir | Düşük | Orta | KVKK danışmanıyla teyit edilecek açık bir karar (PRD §11, KVKK §12); gerekirse ileride zorunlu hâle getirilebilir |

## Gözden Geçirme

Bu risk kaydı, PO tarafından düzenli aralıklarla (önerilen: aylık, ya da her faz geçişinde) gözden geçirilmeli; yeni riskler eklenmeli, azaltılan riskler kapatılmalıdır.
