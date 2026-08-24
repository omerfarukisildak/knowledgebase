# Uygulama (Build) Planı — Datassist Bilgi Bankası
**Bu doküman, vibe coding sürecinde neyin hangi sırayla inşa edileceğini tanımlar. Her aşama, bir öncekinin üzerine çalışır durumda eklenir — yani her aşama sonunda tarayıcıda açılıp denenebilir bir şey olmalıdır.**

---

## Aşama 0 — İskelet ve Veri Modeli

- Proje klasör yapısı kurulur (bkz. aşağıdaki öneri)
- Veri modelinin (03-veri-modeli-ve-mimari.md §2) JS nesneleri olarak tanımlanması + birkaç örnek veri (mock KB kaydı, mock şirket, mock kullanıcı)
- PWA manifest dosyasının temel hâli

**Çıktı:** Boş ama açılan, PWA olarak yüklenebilen bir sayfa.

## Aşama 1 — Operasyon Uzmanı: Soru Sorma ve Otomatik Cevap

- Soru girme formu (metin + opsiyonel şirket seçimi + tag önerisi)
- Mock KB verisi üzerinde basit eşleşme → otomatik cevap veya "bulunamadı"
- Dasi'nin sohbet formatında cevabı sunması (basit görsel + konuşma balonu)
- "Yeterli / Yetersiz" işaretleme

**Çıktı:** Bir kullanıcı soru sorup mock bir cevap alabiliyor.

## Aşama 2 — Eskalasyon ve Bilgi Uzmanı Havuzu

- Yetersiz işaretlenen sorunun ortak havuza düşmesi
- Bilgi Uzmanı ekranı: havuzdaki soruları listeleme, cevaplama
- Cevaplanan sorunun "verified" statüsü alması

**Çıktı:** Uçtan uca bir soru, otomatik cevap yetersiz kalırsa havuza düşüp oradan cevaplanabiliyor.

## Aşama 3 — Onay Kademesi

- Çözülen sorunun KB'ye "öneri" olarak gönderilmesi
- Bilgi Uzmanı ekranında onay kuyruğu (onayla/reddet)
- Onaylanan kaydın mock KB verisine eklenmesi (böylece sonraki sorular bu kaydı da kullanabilir)

**Çıktı:** Tam döngü çalışıyor — soru, cevap, onay, KB'ye kalıcı kayıt.

## Aşama 4 — Şirket Sayfası

- Şirket seçimi ile soru sorma
- Şirket sayfası: o şirkete bağlı tüm soru/cevap/etiketlerin listelenmesi (kim sorduğuna bakılmaksızın)
- Know-how notu ekleme (basit form)

**Çıktı:** Işıldak Lojistik örneğindeki gibi devir teslim senaryosu denenebiliyor.

## Aşama 5 — Rapor/Flag Akışı

- Bir soru/cevap üzerinde "flag" butonu
- Bilgi Uzmanı ekranında flag inceleme listesi
- Flag kapatıldığında ilgili cevabın güncellenmesi

**Çıktı:** Güncelliğini yitiren bilginin düzeltilme akışı çalışıyor.

## Aşama 6 — Admin: Tag Yönetimi ve Metrik Paneli

- Tag listesi, ekleme/pasife alma
- Mock/hesaplanan temel metrikler (soru hacmi, çözüm oranı, Bilgi Uzmanı bazlı istatistik)

**Çıktı:** Admin ekranı temel yönetim ve görünürlük sağlıyor.

## Aşama 7 — Derin Araştırma ve Haftalık Bülten (Mock)

- Derin Araştırma butonu — sabit bir kaynak listesinden simüle edilmiş cevap
- Bülten ekranı — sabit, önceden yazılmış birkaç örnek kayıt

**Çıktı:** Ürünün gelecekteki AI destekli yönü demo edilebiliyor (gerçek entegrasyon değil, ama akış ve UI tam).

## Aşama 8 — Cila: Responsive/PWA, Mock Login, Hata Yönetimi

- Mobil breakpoint kontrolü
- Basit rol seçici (mock SSO/login)
- Temel hata yönetimi ve loglama (konsola/basit bir log alanına)

**Çıktı:** Deploy edilebilir, sunulabilir bir prototip.

## Klasör Yapısı Önerisi

```
/index.html          → Rol seçici / giriş noktası
/operasyon.html       → Operasyon Uzmanı ekranı
/uzman.html           → Bilgi Uzmanı Havuzu ekranı
/admin.html           → Admin ekranı
/sirket.html          → Şirket sayfası
/bulten.html          → Haftalık Mevzuat Bülteni
/assets/dasi/       → Dasi state asset'leri (dasi-idle, dasi-thinking, dasi-answering vb. — bkz. 14-dasi-etkilesim-sistemi.md)
/js/api-client.js     → TEK servis katmanı — backend bağlanırken sadece bu dosya değişir (bkz. 13-api-sozlesmesi.md)
/js/mock-data.js      → Prototip verisi — sadece api-client.js tarafından okunur
/manifest.json        → PWA manifest
/service-worker.js    → Temel önbellekleme
```

**Kritik kural:** Hiçbir `.html` dosyası `mock-data.js`'i doğrudan import etmez. Her ekran, veriye sadece `api-client.js`'deki fonksiyonlar üzerinden erişir (bkz. 13-api-sozlesmesi.md §3).

## Notlar

- Her aşama sonunda "çalışan bir şey" olması kritik — aşamalar arasında büyük boşluk bırakmamak, ilerlemeyi sürekli görünür kılar.
- `js/api-client.js`'in tek servis katmanı olması, ileride gerçek bir backend'e geçişi "tek dosya değiştir" seviyesine indirger — ekranlar veriye asla doğrudan değil, her zaman bu katman üzerinden erişir (bkz. 13-api-sozlesmesi.md).
