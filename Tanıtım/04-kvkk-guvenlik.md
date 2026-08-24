# KVKK ve Güvenlik Gereksinimleri — Datassist Bilgi Bankası
**Bu doküman, PRD'de (02) "Should Have" olarak işaretlenen KVKK/PII gereksinimlerini detaylandırır. Should Have önceliği zaman planlamasıyla ilgilidir — Vizyon Dokümanı'nda (00, Ürün İlkesi #3) belirtildiği gibi, bu gereksinimler bordro verisiyle çalışan bir sistem için üretime geçmeden önce zorunlu bir ön koşuldur, ertelenebilir bir özellik değildir.**

---

## 1. Amaç ve Kapsam

Sistem, bordro operasyonları bağlamında çalıştığı için soru-cevap akışının içinden kişisel veri geçme ihtimali yüksektir (örnek: "Ahmet Korkmaz'ın doğum izni bordrosunda..."). Bu doküman, bu tür verinin nasıl tespit edileceğini, sınıflandırılacağını, maskeleneceğini ve korunacağını tanımlar.

## 2. Kişisel Veri Kategorileri (Asgari Kapsam)

Sistem en az aşağıdaki veri türlerini kişisel veri (PII) olarak tanımalıdır:

- TC kimlik numarası
- Ad-soyad
- Telefon numarası
- E-posta adresi
- IBAN / banka hesap bilgisi
- Maaş / ücret tutarı
- Doğum tarihi
- Adres
- Sağlık bilgisi (özel nitelikli kişisel veri — ayrı ve daha katı işlem gerektirir)

## 3. Gizlilik Sınıflandırması

Her `Soru` ve `KBKaydi`, üç sınıftan birine sahip olmalıdır:

| Sınıf | Açıklama |
|---|---|
| **Genel** | Genele açık mevzuat bilgisi, kişi/şirket bilgisi içermez |
| **Şirkete Özel** | Belirli bir müşteri şirketle ilgili, ama kişisel veri içermez (örn. "X şirketi puantajı ayın 25'inde gönderir") |
| **Kişisel Veri İçerir** | TC kimlik no, ad-soyad, maaş vb. içerir |

Sistem sınıfı **otomatik önerir**; soruyu soran kullanıcı ve onaylayan Bilgi Uzmanı bu sınıfı değiştirebilir. Veri modelinde bu, `Soru` ve `KBKaydi` tablolarına eklenecek bir `gizlilik_sinifi` alanıyla karşılanır (bkz. Veri Modeli dokümanı, 03).

## 4. PII Tespiti ve Maskeleme Kuralları

- **FR-KVKK-1:** Sistem, soru ve cevap metinlerinde §2'de listelenen PII türlerini otomatik taramalıdır.
- **FR-KVKK-2:** Bir soru/cevap referans olarak başka bir soruya gösterildiğinde (otomatik cevap üretimi veya Derin Araştırma sırasında), içindeki PII **maskelenmiş olarak** gösterilir (örn. "A*** Y***", "TCKN: ***********"). Maskeleme, referanslamada **varsayılan ve zorunludur** — bu bir tercih değildir.
- **FR-KVKK-3:** "Şirkete Özel" sınıfındaki bir kayıt, **farklı bir şirket bağlamındaki** bir soruya referans olarak gösterilirken şirket adı da maskelenmelidir (örn. "X şirketi" → "bir müşteri firması").
- **FR-KVKK-4:** Bir PII içeren içerik KB'ye kalıcı kayıt olarak kaydedilirken, onaylayan Bilgi Uzmanı'na maskelenmiş hâli gösterilir. Onaylayıcı, kalıcı kayıtta PII'nin **tamamen çıkarılmasını (redaksiyon)** tercih edebilir. Varsayılan davranış: KB kaydına PII maskelenmiş olarak yazılır; ham hâli yalnızca orijinal soru kaydında ve erişim kontrolü altında tutulur.
- **FR-KVKK-5:** Derin Araştırma veya harici bir LLM servisi kullanılacaksa, **maskeleme, veri servise gönderilmeden önce uygulanmalıdır** (bkz. §7).

## 5. Erişim Kontrolü

- Ham (maskesiz) PII'ye erişim, rol bazlı kısıtlanır — sadece gerekli rol/yetkiye sahip kullanıcılar görebilir.
- Ham PII'ye her erişim ayrıca **audit log**'a yazılır (bkz. §6) — "kim, ne zaman, hangi kaydın maskesiz hâlini gördü" izlenebilir olmalıdır.
- Şirket sayfasının kendisi genele açık olsa da (bkz. PRD §4.1, Mimari §8), bu görünürlük **maskelenmiş** içerik üzerinden çalışır — kişisel veri içeren bir soru şirket sayfasında da maskeli görünür.
- **FR-KVKK-6 (Ç8) — şirket bazlı yetkilendirme:** Maskeleme tek başına yeterli değildir; şirkete özel içerik ayrıca **şirketin atanmış ekibiyle** sınırlıdır. `gizlilik_sinifi` değeri `sirkete_ozel` veya `kisisel_veri` olan sorular ve tüm know-how notları yalnızca o şirketin atanmış MT'leri (`Sirket.mt_ids`), OGY'si (`Sirket.ogy_id`), Bilgi Uzmanı ve Admin tarafından görülebilir. Kural veri erişim katmanında uygulanır; liste, arama, asistan cevabı ve doğrudan kayıt erişimi aynı kapıdan geçer (Mimari §8).
- Bu kısıt **kişi bazlı değil atama bazlıdır**: aynı şirkete atanmış tüm MT'ler birbirlerinin notlarını görür (devir teslim gereği, Vizyon İlke #5), farklı şirketin ekibi görmez. Bir kişi birden fazla şirkette MT/OGY olabilir.
- Atanmamış bir kullanıcının şirkete özel içeriğe gerekçeli geçici erişimi ("break-glass") bu turda **kapsam dışı** bırakıldı. Eklenmesi hâlinde erişim §6'daki audit log'a maskesiz PII erişimiyle aynı ayrıntıda yazılmalıdır.

## 6. Denetim Kaydı (Audit Log)

Aşağıdaki olaylar kim-ne zaman-ne bilgisiyle kaydedilmelidir:
- Soru oluşturma, cevaplama, eskalasyon
- KB kaydı onay/red/güncelleme
- Flag oluşturma, inceleme, kapatma
- **Maskesiz veri görüntüleme** (özellikle kritik)
- Veri silme

## 7. Veri Yerleşimi ve Yurt Dışı Aktarım

- Tüm veriler **yurt içinde (Türkiye)** barındırılmalıdır — KVKK'nın yurt dışına veri aktarımı hükümleri gözetilmelidir.
- Otomatik cevaplama veya Derin Araştırma için harici bir LLM servisi kullanılacaksa, bu servisin veri yerleşimi ve sözleşme şartları KVKK uyumluluğu açısından ayrıca değerlendirilmelidir; PII, servise gönderilmeden önce maskelenmelidir (FR-KVKK-5).

## 8. Veri Saklama ve İmha

- Soru ve KB kayıtları için bir saklama süresi politikası tanımlanmalıdır.
- Admin, veri sahibinin talebi hâlinde ilgili kişisel veriyi kalıcı olarak silebilmelidir.
- Arşivlenen (güncelliğini yitirmiş) kayıtlar otomatik cevaplarda kaynak olarak kullanılmaz, ama aranabilir kalabilir (bkz. PRD).

## 9. Şifreleme

- Aktarım sırasında (TLS) ve durağan hâlde (at-rest encryption) şifreleme uygulanmalıdır.

## 10. Kimlik Doğrulama (SSO)

- Kurumsal SSO, kimlik doğrulamanın **tek girişi** olmalıdır (PRD, Should Have — FR-18).
- Rol bilgisi (Operasyon Uzmanı / Bilgi Uzmanı / Admin) SSO'dan gelen kimlikle eşleştirilmelidir.
- Datassist'in mevcut SSO/dizin altyapısının netleştirilmesi gerekiyor (bkz. §12, Açık Sorular).

## 11. Üretime Geçiş Ön Koşulları

Aşağıdakiler tamamlanmadan sistem canlıya alınmamalıdır — bunlar "sonra eklenir" değil, üretime geçişin **kapı koşuludur**:

- [ ] PII otomatik tespiti çalışır durumda
- [ ] Referanslamada maskeleme zorunlu ve test edilmiş
- [ ] Rol bazlı erişim + audit log aktif
- [ ] Veri yurt içinde barındırılıyor
- [ ] Şifreleme (transit + at-rest) uygulanmış
- [ ] SSO entegrasyonu tamamlanmış
- [ ] Saklama/imha politikası tanımlanmış

## 12. Açık Sorular

- Datassist'in mevcut SSO/dizin altyapısı nedir? (Bu, teknik entegrasyon şeklini belirleyecek.)
- Dört göz ilkesi (cevaplayan ile onaylayan farklı kişi zorunluluğu) uygulanacak mı? Bu, KVKK danışmanıyla teyit edilmesi gereken bir konudur (PRD §11'de de açık soru olarak not edilmiştir).
- Derin Araştırma için kullanılacak LLM servisinin veri yerleşimi/sözleşme şartları netleşmeli.
- Sağlık bilgisi gibi özel nitelikli kişisel veri için, genel PII kurallarına ek olarak daha katı bir işlem politikası gerekip gerekmediği ayrıca değerlendirilmelidir.
