# 3 Günlük Sprint Planı — Datassist Bilgi Bankası
**Pazartesi başlangıç — Çarşamba akşam sunum. Ekip: 5 kişi.**

## Roller (varsayılan dağılım — ekip kendi içinde netleştirebilir)

| Kişi | Sorumluluk |
|---|---|
| Product Owner (Ömer) | Kapsam netliği, karar verme, jüri sunumu, gün sonu demo kontrolü |
| Dev 1 | Frontend — Operasyon Uzmanı ekranı, Dasi chatbot arayüzü |
| Dev 2 | Frontend — Bilgi Uzmanı + Admin ekranları, şirket sayfası |
| Dev 3 | Backend/veri — mock KB, tagging motoru, otomatik cevap mantığı |
| QA/Destek | Scraper job'u, deploy/config/loglama, test senaryoları, sunum dry-run |

Not: Frontend/backend ayrımı ekip yetkinliğine göre esnetilebilir — önemli olan her gün sonunda **çalışan, deploy edilmiş bir artış** olması.

---

## Pazartesi — Temel + İskelet

**Sabah**
- PRD ve teknik mimari dokümanının tüm ekiple birlikte hızlı okunması, soru-cevap (30 dk)
- Kapsam netliği: MVP'de ne var, ne yok (PRD §5) — herkes aynı sayfada olsun
- Proje iskeleti kurulumu: klasör yapısı, repo, deploy pipeline'ın ilk hâli (boş bir "hello world" bile olsa gün sonunda deploy edilmiş olmalı)

**Öğlen–Akşam**
- Veri modelinin JSON olarak hayata geçirilmesi (KBKaydi, Soru, Tag, Sirket)
- Tag sözlüğünün ilk versiyonu (10-15 tag, gerçek mevzuat terimleriyle)
- Mock KB verisinin doldurulması (gerçekçi 15-20 örnek soru-cevap)
- Scraper job'unun ilk denemesi: 1 gerçek kaynaktan veri çekme

**Gün sonu checkpoint:** Boş ama deploy edilmiş bir iskelet + veri modeli hazır + en az 1 gerçek scraper denemesi çalışıyor.

---

## Salı — Özellik Geliştirme

**Sabah**
- Operasyon Uzmanı ekranı: soru sorma formu, tag önerisi, otomatik cevap gösterimi
- Dasi chatbot arayüzünün ilk görsel hâli entegre edilir

**Öğlen**
- Bilgi Uzmanı ekranı: eskalasyon kuyruğu, onay kuyruğu
- Admin ekranı: tag yönetimi, temel metrik paneli

**Akşam**
- Şirket sayfası (know-how + geçmiş sorular)
- Scraper job'u genişletilir (2-3 kaynağa çıkarılır), tagging motoruyla bağlanır
- PWA manifest + responsive test (mobilde açılış kontrolü)

**Gün sonu checkpoint:** Üç rol ekranı da çalışıyor, uçtan uca bir senaryo (soru → otomatik cevap veya eskalasyon → onay → yayın) baştan sona demo edilebiliyor.

---

## Çarşamba — Cilalama, Deploy, Sunum

**Sabah**
- Bug fix, hata yönetimi/loglama kontrolü (deploy kriteri)
- Uçtan uca demo senaryosunun 2-3 kez prova edilmesi
- Config/hard-code taraması (deploy kriteri: config koddan ayrık mı)

**Öğlen**
- Son deploy — sunumda gösterilecek sürüm kesinleşir, bir daha kod değişmez
- Sunum dosyasının hazırlanması (bkz. 04-sunum-plani.md)
- Dry-run: PO sunumu yapar, ekip zamanlar ve soru sorar

**Akşam**
- Jüri sunumu

## Genel Kurallar (Her Gün Geçerli)

- Gün sonunda **her zaman deploy edilmiş, çalışan bir versiyon** olmalı — hackathonun temel beklentisi budur, son güne bırakılmaz.
- Kapsam artışı (scope creep) riskine dikkat: yeni fikir gelirse önce PO'ya (Ömer) sorulur, MVP listesine eklenmeden önce "bu olmadan demo çöker mi?" testi yapılır.
- Her akşam 15 dakikalık kısa bir retro: ne çalıştı, ne risk oluşturdu, yarın öncelik ne.
