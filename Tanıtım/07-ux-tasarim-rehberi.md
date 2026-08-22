# UX / Tasarım Rehberi — Datassist Bilgi Bankası

## 1. Amaç

Ürünün görsel ve konuşma dilini, özellikle Dasi asistan kimliğini, tutarlı şekilde tanımlar. Ekranların pixel-perfect tasarımı yerine, ürünün "hissini" ve ilkelerini belirler.

## 2. Dasi — Asistan Kimliği

**Kim:** Dasi (Datassist + Assistant), kullanıcının sistemle etkileşiminde karşılaştığı asistan karakteri. Soru sorma ekranında sabit bir avatar/ikon olarak bulunur; otomatik cevap ve Derin Araştırma sonuçları Dasi'nin "konuştuğu" bir sohbet formatında sunulur.

**Kişilik ve ton:**
- Yardımsever ama abartısız — bir iş arkadaşı gibi, bir maskot şovu gibi değil
- Kısa ve net konuşur, gereksiz nezaket cümleleriyle vakit kaybettirmez
- **"Bilmiyorum" demekten çekinmez** — bu, ürünün "asla uydurma cevap üretmez" ilkesinin (Vizyon, İlke #1) doğrudan karakter yansımasıdır
- Ciddi bir alanda (mevzuat, bordro) çalıştığının farkında; esprili değil ama sıcak

**Örnek konuşma kalıpları:**
- Cevap bulunduğunda: kaynağı net gösterir, gereksiz uzatmaz
- Cevap bulunamadığında: "Bu konuda elimde kayıtlı bilgi yok, seni bir uzmana yönlendiriyorum" gibi dürüst ve yönlendirici
- Flag/rapor sonrası güncelleme geldiğinde: değişikliği net şekilde belirtir ("Bu bilgi güncellendi: ...")

**Görsel kimlik:** Sade, sıcak, profesyonel bir maskot. Aşırı çocuksu ya da eğlenceli bir görsel dil, ürünün ciddi çalışma bağlamıyla (bordro, mevzuat, KVKK) çelişebileceğinden kaçınılmalıdır. Kesin görsel tasarım (renk, form) ayrı bir görsel tasarım çalışmasıyla netleştirilecektir.

**Detaylı durum/animasyon sistemi (Idle, Thinking, Answering, Error vb. geçişler) için bkz. 14-dasi-etkilesim-sistemi.md** — Dasi bileşeni kodlanırken bu doküman referans alınmalıdır.

## 3. Ekran Akışları — Tasarım İlkeleri

- **Operasyon Uzmanı ekranı:** Soru sorma tek ekranda, en fazla birkaç alanla tamamlanmalı (soru metni, opsiyonel şirket, tag). Otomatik cevap/Derin Araştırma sonucu ve Dasi'nin sohbet formatı bu ekranın merkezinde olmalı.
- **Bilgi Uzmanı ekranı:** Ortak havuz net görülmeli — kimin ne zamandır beklediği, kimin cevapladığı şeffaf olmalı (kişiye atama yok ama şeffaflık var).
- **Şirket sayfası:** Kronolojik bir akış (soru/cevap/know-how notu karışık, tarih sıralı) — "bu şirkette neler oldu" sorusuna tek bakışta cevap vermeli.
- **Bülten ekranı:** Gazete/akış formatında, en yeni üstte, **her kayıt bir blog yazısı gibi kapak görseliyle gösterilir** (`kapak_gorseli_url`/`gorsel_url`), kaynağa tıklanabilir referans.
- **Admin ekranı:** Fonksiyonel, sade — metrik ve yönetim odaklı, dekoratif öğe yok.

## 4. Marka Dili — Genel İlkeler

- Türkçe, sade, doğrudan dil — hukuki/mevzuat jargonu gerektiğinde açıklanır, gereksiz yere ağırlaştırılmaz.
- Güven verici ama abartısız ton — "kesin doğru" iddiası yerine kaynağını gösteren, şeffaf bir dil.
- Hata ve belirsizlik durumları (bulunamadı, eskalasyona düştü, flag açıldı) her zaman **açık ve dürüst** şekilde iletilir — sessizce geçiştirilmez (Deploy ilkesiyle de tutarlı: sessizce kırılan akış kabul edilmez).

## 5. Sonraki Adım

Bu doküman ilkeleri tanımlar; somut ekran mockup'ları ve Dasi'nin görsel tasarımı, prototip geliştirme aşamasında ayrıca üretilecektir.
