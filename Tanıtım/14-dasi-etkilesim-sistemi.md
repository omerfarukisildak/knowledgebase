# Dasi — Etkileşim ve Duygu Sistemi
**Bu doküman, UX/Tasarım Rehberi'nde (07) tanıtılan Dasi karakterinin durum bazlı görsel davranışını detaylandırır. Kodlama ajanı, Dasi bileşenini oluştururken bu dokümanı referans almalıdır.**

---

## 1. Temel İlke

Dasi statik bir chatbot avatarı değildir — kullanıcının o an sistemle nerede olduğunu (bekliyor mu, arıyor mu, cevap mı buldu) görsel olarak yansıtan bir durum makinesidir. Animasyonlar dekoratif değildir; her görsel durum, kullanıcının sistemin ne yaptığını daha hızlı anlamasını desteklemelidir (Vizyon, İlke #1 — dürüstlük ve şeffaflık ile tutarlı: Dasi asla olduğundan emin görünmez).

## 2. Durum Tablosu

| Sistem Durumu | Dasi Görünümü / Davranışı | Kullanıcıya Verilen Mesaj |
|---|---|---|
| Chat Kapalı / Idle | Sağ alt köşede yalnızca Dasi'nin kafası görünür; hafif göz kırpma/küçük hareketler | Dasi'ye her an ulaşılabilir hissi |
| Chat Açılıyor / Welcome | Pozitif karşılama animasyonu | "Merhaba, sana nasıl yardımcı olabilirim?" |
| Hazır / Listening | Nötr, sıcak, dikkatli ifade | Kullanıcının soru yazmasını bekler |
| Araştırıyor / Thinking | Göz/kafa hareketi, kısa loop | "Kaynakları kontrol ediyorum…" |
| Cevap Bulundu / Answering | Pozitif, güvenli ifade | Kaynaklarıyla cevabı sunar |
| Derin Araştırma / Deep Research | Thinking'den daha odaklı animasyon | "Güvenilir kaynaklarda daha detaylı araştırıyorum…" |
| Başarılı / Resolved | Gülümseme / kısa başarı animasyonu | "Tamamdır, bunu çözdük." |
| Bilgi Bulunamadı / Not Found | Hafif mahcup ama sakin | "Bu konuda doğrulanmış bir bilgi bulamadım." |
| Eskalasyon / Expert Help | Yönlendiren, güven veren ifade | "Sorunu uzman ekibe yönlendiriyorum." |
| Hata / Error | Üzgün ama dramatik olmayan | "Şu anda işlemi tamamlayamadım. Lütfen tekrar dene." |
| Bekleme / Loading | Sade, kesintisiz loop | Sistem işlemeye devam ediyor |

## 3. Görsel Kullanım Kuralları

- Chatbot kapalıyken yalnızca Dasi'nin kafa/avatar versiyonu kullanılır.
- Chat açıldığında Dasi daha büyük görünümle/üst gövdesiyle gösterilebilir.
- Temel tasarım (kafa formu, renkler, yüz ekranı, karakter oranları) tüm durumlarda **aynı kalır** — sadece ifade, küçük hareketler ve gerektiğinde poz değişir.
- Animasyonlar kısa ve akıcı olmalı, kullanıcının işini engellememelidir.
- Idle ve Thinking gibi uzun sürebilecek durumlar loop desteklemelidir.
- Welcome, Success ve Error gibi durumlar kısa geçiş animasyonlarıdır.

## 4. Davranış İlkeleri

- Dasi bilmediği bir konuda kendinden emin görünmez.
- Cevap bulunamadığında üzgün/mahcup olabilir ama kullanıcıda hata veya güvensizlik hissi yaratacak kadar dramatik olmaz.
- Başarı animasyonu pozitiftir ama profesyonel deneyimin önüne geçmez.
- Mevzuat, bordro ve KVKK gibi ciddi konularda Dasi her zaman güven veren ve kontrollü bir karakter olarak kalır (UX Rehberi §2 ile tutarlı).

## 5. Teknik Kullanım — State Makinesi

```
IDLE → WELCOME → LISTENING → THINKING → ANSWERING → SUCCESS
```

Alternatif akışlar:
```
THINKING → NOT_FOUND → EXPERT_HELP
THINKING → ERROR
```

## 6. Asset Yapısı

```
dasi-idle
dasi-welcome
dasi-listening
dasi-thinking
dasi-answering
dasi-success
dasi-not-found
dasi-expert-help
dasi-error
```

Bu asset'ler `/assets/dasi/` altında tutulur (bkz. Build Planı, 12). Her state için ayrı statik görsel veya kısa animasyon/video dosyası tanımlanabilir. Web ve mobil (PWA) aynı asset setini ve aynı state mantığını kullanır — davranış sistemi platform bağımsızdır.

## 7. Prototip Notu ile İlişki

İlk prototip turunda (bkz. 11-prototip-notu.md) Dasi "basit bir görsel/ikon + sohbet formatı" olarak işaretlenmişti. Bu doküman geldiğinde bu not güncellenir: **state makinesinin kendisi** (IDLE/THINKING/ANSWERING vb. geçişleri) ilk turda da gerçek olarak kurulabilir — sadece her state'in görsel/animasyon kalitesi (taslak ikon vs. tam tasarlanmış animasyon) prototip ile üretim arasında farklılaşır. State mantığı ile görsel kaliteyi ayrı eksenler olarak düşünmek gerekir.
