# Örnek Veri Seti — Datassist Bilgi Bankası
**Bu doküman, `mock-data.js` dosyasının kaynağını ve nasıl kullanılacağını açıklar. Dosyanın kendisi kod deposuna (`/js/mock-data.js`) doğrudan konulabilir.**

---

## 1. Kaynak

Örnek soru-cevap içerikleri, **iskanunu.com**'dan (Datassist'in kendi mevzuat yayını) esinlenilmiştir. İçerikler birebir kopyalanmamış, kendi cümlelerimizle özetlenmiştir. Kaynak makaleler:

- İşyeri Kapanışında SGK Bildirimi Gerekli Mi? (11 Kasım 2025)
- 29 Ekim Resmî Tatil Çalışmaları Nasıl Bordrolaştırılır? (27 Ekim 2025)
- Fazla Mesainin Ücret Niteliği ve İşveren Açısından Bordro Riski (27 Temmuz 2026)
- Arabuluculuk Tutanağına Rağmen İşe İade Davası Açılabilir mi? (27 Temmuz 2026)
- İşyerlerinde Güvenlik Kamerası Kullanımı: KVKK'dan İşverenlere Önemli Uyarılar (27 Temmuz 2026)
- 18 Yaş Altı Sigortalı Çalışanlar Otomatik BES Sistemine Dahil Edilir mi? (8 Ekim 2025)
- SGK Tavanını Aşan Ödemelerin Bordroya Yansıtılması (23 Eylül 2025)
- Yıllık İzin Kullanımında Nelere Dikkat Etmek Gerekir? (7 Temmuz 2025)

Bu, aynı zamanda gerçek mevzuat kaynak entegrasyonunun (bkz. 03-veri-modeli-ve-mimari.md §5) nasıl bir içerik ürettiğinin somut bir örneğidir — iskanunu.com, gerçek üründe kaynak kataloğuna eklenebilecek bir kaynaktır.

## 2. İçerik Yapısı

`mock-data.js` şu veri setlerini içerir (veri modeliyle birebir uyumlu, bkz. 03-veri-modeli-ve-mimari.md §2):

- **5 kullanıcı** — Ayşe (operasyon/MT), Ecmel (operasyon/MT), Göksel Bey ve Tuğçe Kulaksız (Bilgi Uzmanı Havuzu), Ömer (Admin/PO)
- **3 şirket** — Ergene Tekstil, Işıldak Lojistik, Kaya Otomotiv
- **9 etiket** — gerçek mevzuat konularına göre (sgk-bildirimi, resmi-tatil-ucreti, fazla-mesai, kvkk vb.)
- **8 KB kaydı** — yayında, verified, yukarıdaki kaynaklardan özetlenmiş
- **2 örnek soru** — biri eskale durumda (ortak havuzda bekliyor), biri otomatik cevapla çözülmüş — demo akışı için iki farklı durumu gösterir
- **2 know-how notu** — Işıldak Lojistik ve Ergene Tekstil için örnek şirket-özel bilgi (devir teslim senaryosunu demo etmek için)
- **Haftalık bülten sayıları** — Haftalık Mevzuat Bülteni ekranını doldurmak için (her sayı bir Pazartesi)

## 3. Kullanım

`mock-data.js`, yalnızca `api-client.js` tarafından import edilir (bkz. 13-api-sozlesmesi.md §3, "Kritik kural"). Hiçbir `.html` dosyası bu dosyayı doğrudan import etmemelidir.

## 4. Genişletme

Demo sırasında daha fazla örneğe ihtiyaç duyulursa, aynı yapıda (soru + kaynak + tag) yeni kayıtlar eklenebilir — iskanunu.com'un "Sizin Sorduklarınız" arşivinde 900'den fazla başlık var, ihtiyaç oldukça oradan yeni örnekler kendi cümlelerimizle özetlenerek eklenebilir.
