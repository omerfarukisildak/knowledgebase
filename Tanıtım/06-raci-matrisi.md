# Roller ve Yetki Matrisi (RACI) — Datassist Bilgi Bankası

**R** = Responsible (işi yapan) · **A** = Accountable (nihai sorumlu) · **C** = Consulted (görüşü alınan) · **I** = Informed (bilgilendirilen)

| Aktivite | Operasyon Uzmanı | Bilgi Uzmanı Havuzu | Admin | Ürün Sahibi (PO) | Dev Ekibi |
|---|---|---|---|---|---|
| Soru sorma | R/A | I | I | I | — |
| Otomatik cevap değerlendirme (yeterli/yetersiz) | R/A | I | — | — | — |
| Eskalasyon cevaplama | C | R/A | I | I | — |
| KB kaydı onay/red | C | R/A | I | — | — |
| Verified statüsü verme | — | R/A | — | — | — |
| Flag/rapor oluşturma | R/A | I | I | — | — |
| Flag inceleme ve güncelleme | I | R/A | I | I | — |
| Tag taksonomisi yönetimi | C | R/A | C | I | — |
| Şirket kaydı yönetimi/birleştirme | C | C | R/A | I | — |
| Mevzuat kaynak kataloğu güncelleme (yeni kaynak ekleme) | — | C | R | A | C |
| Günlük tarama servisinin sağlığı (hata, kesinti) | I | I | I | A | R |
| Haftalık Bülten içeriği | I | C | I | A | R |
| Derin Araştırma kaynak haritası (etiket → kaynak eşlemesi) | C | R | C | A | R |
| KVKK/PII kuralları tanımlama | I | C | C | A | R |
| SSO entegrasyonu | I | I | I | A | R |
| Metrik paneli tanımlama/yorumlama | I | C | R | A | C |
| Kapsam kararları (Must/Should/Could Have) | C | C | C | R/A | C |
| Roadmap ve faz kararları | I | C | I | R/A | C |
| Risk kaydı güncelleme | I | C | C | A | R |
| Üretime geçiş onayı | I | C | C | A | R |

## Notlar

- **Bilgi Uzmanı Havuzu** ortak bir kuyruk paylaştığı için (Göksel Bey, Tuğçe Kulaksız), R/A satırlarında "havuz" kastedilir — belirli bir soru belirli bir kişiye atanmaz (PRD §3).
- **Admin**, Faz 1'de operasyonel/taksonomi yönetiminden sorumludur; KVKK ve SSO gibi teknik-uyum konularında C (görüşü alınan) rolündedir, A (nihai sorumlu) Ürün Sahibi'dir.
- **Dev Ekibi**, teknik uygulamadan (R) sorumludur; kapsam ve önceliklendirme kararlarında C rolündedir.
- Bu matris, ekip büyüdükçe veya roller (örn. ayrı bir Admin kişisi atandığında) netleştikçe güncellenmelidir.
