# İçerik Yönetişim Politikası — Datassist Bilgi Bankası

## 1. Amaç

Bilgi Bankası'ndaki içeriğin doğruluğunu, güncelliğini ve tutarlılığını korumak için kim içerik önerebilir, kim onaylar, hangi sıklıkla gözden geçirilir ve nasıl arşivlenir sorularını netleştirir.

## 2. İçerik Kaynakları ve Sahiplik

| Kaynak | Kim Önerir | Kim Onaylar |
|---|---|---|
| Kullanıcı soru-cevabı | Soruyu soran + cevaplayan | Bilgi Uzmanı Havuzu |
| Bilgi Uzmanı'nın doğrudan girdiği içerik | Bilgi Uzmanı | Bilgi Uzmanı Havuzu'ndan bir diğeri (öz-onay istisnası için bkz. PRD Açık Sorular) |
| Günlük scraper (mevzuat kaynakları) | Sistem (otomatik) | Bilgi Uzmanı Havuzu |
| Derin Araştırma sonucu | Sistem (AI) | Bilgi Uzmanı Havuzu |
| Haftalık Bülten | Sistem (otomatik) | Onay gerekmez (haber niteliğinde, PRD §4.7) |

**Temel ilke (Vizyon, İlke #2):** Kaynağın türü onay ihtiyacını değiştirmez — Bülten dışında her içerik aynı onay kapısından geçer.

## 3. Onay Kriterleri

Bir Bilgi Uzmanı bir içeriği onaylarken şunları kontrol eder:
- İçerik doğru mu, güncel mi?
- Doğru şirketle/etiketle ilişkilendirilmiş mi?
- Kişisel veri varsa doğru maskelenmiş mi (bkz. KVKK dokümanı §4)?
- Kaynak (varsa) güvenilir ve doğru referanslanmış mı?

Reddedilen içerik KB'ye girmez; kaynağı (soru, scraper vb.) "reddedildi" durumuna geçer ve gerekirse gerekçe kaydedilir.

## 4. Gözden Geçirme Sıklığı

| İçerik Türü | Önerilen Gözden Geçirme Sıklığı |
|---|---|
| Parametre bazlı mevzuat (asgari ücret, kıdem tavanı vb.) | Yıllık/dönemsel — parametre güncellik kuralına bağlı (bkz. Mimari §5) |
| Genel mevzuat içeriği | Değişiklik bazlı (scraper yeni/değişen içeriği yakaladığında) |
| Şirkete özel know-how | Yıllık gözden geçirme + flag geldiğinde anlık |
| Kullanıcı soru-cevapları | Flag geldiğinde anlık; aksi hâlde pasif (kullanım azaldıkça doğal olarak öne çıkmaz) |

## 5. Flag/Rapor Yönetişimi

Flag süreci PRD §4.6'da tanımlanmıştır. Yönetişim açısından netleşmesi gerekenler:
- Açık flag sayısı ve ortalama kapanma süresi, metrik panelinde izlenir (bkz. PRD §5, FR-14).
- "PII içeriyor / maskeleme eksik" gerekçeli flag'ler **öncelikli** işaretlenmeli ve inceleme sonuçlanana kadar ilgili içerik otomatik cevaplarda kaynak olarak kullanılmamalıdır (KVKK dokümanı ile tutarlı).

## 6. Versiyonlama ve Arşivleme

- Yayındaki bir kayıt güncellendiğinde, önceki sürüm saklanır (sürüm geçmişi) — kim, ne zaman değiştirdi izlenebilir olmalıdır.
- Güncelliğini yitiren kayıtlar arşivlenir; arşiv kayıtları otomatik cevaplarda kaynak olarak kullanılmaz ama aranabilir kalır.

## 7. Yeni Mevzuat Kaynağı Ekleme Süreci

Kataloğa (A-K, bkz. Mimari §5) yeni bir kaynak eklenmek istendiğinde:
1. Kaynağın türü (resmi/kurum duyurusu/içtihat/özel) ve önceliği belirlenir.
2. `config/mevzuat-kaynaklari.json`'a eklenir (kod değişikliği gerekmez — config koddan ayrık, bkz. Mimari §13).
3. İlk tarama sonrası çekilen içerik normal onay kademesinden geçer.

## 8. Sorumluluk

Bu politikanın güncel tutulması ve gerektiğinde revize edilmesi Ürün Sahibi (PO) sorumluluğundadır; günlük uygulanması Bilgi Uzmanı Havuzu'na aittir.
