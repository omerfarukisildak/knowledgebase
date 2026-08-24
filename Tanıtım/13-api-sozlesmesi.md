# API Sözleşmesi — Datassist Bilgi Bankası
**Bu doküman, arayüz (UI) ile backend arasındaki sözleşmedir. UI, bu endpoint'leri bir servis katmanı (`api-client.js`) üzerinden çağırır; prototip aşamasında bu katman mock veri döndürür, backend hazır olduğunda aynı fonksiyonlar gerçek HTTP isteklerine dönüştürülür — UI ekranlarında hiçbir değişiklik gerekmez.**

---

## 1. Mimari Prensip

```
UI Ekranları (operasyon.html, uzman.html, admin.html, sirket.html, bulten.html)
        ↓ (sadece fonksiyon çağırır, veriye hiç dokunmaz)
api-client.js  ← BURASI DEĞİŞECEK OLAN TEK YER
        ↓ (prototip: mock veri)         ↓ (üretim: gerçek fetch)
mock-data.js                    Gerçek Backend API
```

**Kural:** Hiçbir UI dosyası `mock-data.js`'i doğrudan import etmez veya değiştirmez. Her zaman `api-client.js` üzerinden geçer. Bu tek kural, backend bağlantısını "tek dosya değiştir" seviyesine indirger.

## 2. `api-client.js` Fonksiyon Listesi (=Backend Endpoint Listesi)

Her fonksiyon, backend'de karşılığı olacak bir REST endpoint'i temsil eder. Fonksiyonlar **async** yazılır (mock veri dönseler bile) — çünkü gerçek API çağrıları da async olacak, imzalar böylece baştan uyumlu olur.

| Fonksiyon | Karşılık Gelen Endpoint | Açıklama |
|---|---|---|
| `getSorular({sirket_id, durum})` | `GET /api/sorular` | Soruları filtreli listele |
| `getSoru(id)` | `GET /api/sorular/:id` | Tek soru + cevapları |
| `postSoru({metin, sirket_id, tag_id})` | `POST /api/sorular` | Yeni soru oluştur (otomatik cevap tetiklenir) |
| `degerlendirCevap(cevap_id, {yeterli: bool})` | `POST /api/cevaplar/:id/degerlendir` | Yeterli/yetersiz işaretle |
| `postDerinArastirma(soru_id)` | `POST /api/sorular/:id/derin-arastirma` | Derin Araştırma tetikle |
| `getHavuz()` | `GET /api/havuz` | Eskalasyon havuzundaki açık sorular |
| `cevaplaSoru(soru_id, {metin, ekler})` | `POST /api/sorular/:id/uzman-cevap` | Bilgi Uzmanı cevabı (verified otomatik olur) |
| `postGeribildirim({hedef_tip, hedef_id, deger})` | `POST /api/geribildirim` | Onay/red işareti |
| `getOnayKuyrugu()` | `GET /api/kb-kayitlari?durum=onay_bekliyor` | KB onay kuyruğu |
| `onaylaKBKaydi(id)` / `reddetKBKaydi(id)` | `POST /api/kb-kayitlari/:id/onayla` \| `/reddet` | Onay kademesi |
| `postFlag({hedef_tip, hedef_id, gerekce})` | `POST /api/flag` | Flag/rapor oluştur |
| `getFlagListesi({durum})` | `GET /api/flag` | Flag inceleme listesi (Bilgi Uzmanı) |
| `guncelleFlag(id, {durum, aciklama})` | `POST /api/flag/:id/guncelle` | Flag'i kapat/güncelle |
| `getSirketSayfasi(sirket_id)` | `GET /api/sirketler/:id` | Soru+cevap+etiket+know-how birleşik görünüm |
| `postKnowHow(sirket_id, {metin})` | `POST /api/sirketler/:id/know-how` | Know-how notu ekle |
| `getEtiketler()` | `GET /api/etiketler` | Tag listesi |
| `postEtiket({ad, kategori})` / `guncelleEtiket(id, {...})` | `POST` \| `PATCH /api/etiketler/:id` | Tag yönetimi (Admin) |
| `getMetrikler()` | `GET /api/metrikler` | Metrik paneli (genel + Bilgi Uzmanı bazlı) |
| `getBulten({tarih})` | `GET /api/bulten` | Haftalık Mevzuat Bülteni kayıtları |
| `getMevcutKullanici()` | `GET /api/me` | Oturum açan kullanıcı + rolü (SSO/mock login) |

## 2.0. Şirkete Özel İçerik Erişimi (Ç8 — tüm okuma/yazma uçlarını bağlar)

Aşağıdaki uçlar, çağıran kullanıcının kimliğine göre **sunucu tarafında** filtrelenir.
İstemci filtresi olarak uygulanması yeterli değildir:

| Uç | Kural |
|---|---|
| `GET /api/sorular` | `gizlilik_sinifi ∈ {sirkete_ozel, kisisel_veri}` olan kayıtlar yalnızca şirketin `mt_ids`/`ogy_id` üyelerine, Bilgi Uzmanı/Admin'e ve sorunun sahibine döner |
| `GET /api/sorular/:id` | Aynı kural; yetkisiz erişim **403** döner (liste dışı bırakmak yeterli değil) |
| `POST /api/sorular` | `sirket_id` yalnızca kullanıcının atandığı bir şirket olabilir, aksi hâlde **403** |
| `POST /api/sorular/:id/derin-arastirma` | Görülemeyen soru için tetiklenemez |
| `GET /api/sirketler` | Şirket kayıtları herkese döner; `soru_sayisi` / `know_how_sayisi` gibi hacim alanları erişilebilir içerikle sınırlıdır. Satır başına `erisim: boolean` döner |
| `GET /api/sirketler/:id` | Sayfa döner; `akis` ve `ozet` erişime göre daralır, yanıt kökünde `erisim: boolean` taşır |
| `GET /api/know-how` | Yalnızca kullanıcının atandığı şirketlerin notları |
| `POST /api/sirketler/:id/know-how` | Atanmamış şirkete yazma **403** |

Muafiyet: `bilgi_uzmani` ve `admin` rolleri tüm şirketleri görür — eskalasyon havuzu,
doğrulama kuyruğu ve flag akışı bu rollerin tam görüşü üzerine kuruludur.
Ayrıntı ve gerekçe: PRD §4.1, Mimari §8, KVKK §5 (FR-KVKK-6), NOTLAR.md §34.

## 2.1. Ek Fonksiyonlar (Vibe Coding Sürecinde Onaylanmıştır)

Prototip inşası sırasında Claude Code'un tespit ettiği sözleşme boşlukları — hepsi geriye uyumlu, mevcut fonksiyonları değiştirmez:

| Fonksiyon | Karşılık Gelen Endpoint | Açıklama |
|---|---|---|
| `getSirketler()` | `GET /api/sirketler` | Şirket listesi (dropdown ve Şirketler ekranı için — `getSirketSayfasi(id)` yalnızca tekil kayıt döner) |
| `getKBKayitlari({durum, tag_id, arama})` | `GET /api/kb-kayitlari` | Genel KB listesi (Bilgi Bankası ekranı); `getOnayKuyrugu()` bunun `durum=onay_bekliyor` özel hâli olarak kalır |
| `getKBKaydi(id)` | `GET /api/kb-kayitlari/:id` | Tekil KB kaydı (flag hedefi KB kaydıysa detay göstermek için) |
| `oneriEtiketler({metin})` | `POST /api/etiketler/oner` | Soru gönderilmeden önce tag önerisi — tagging motoru servis katmanında durur, UI'da değil (bkz. Mimari §4) |
| `postKBOnerisi({soru_id, baslik, icerik, tag_id})` | `POST /api/kb-kayitlari` | Çözülen sorunun KB'ye öneri olarak gönderilmesi (PRD §4.2) — bu olmadan onay kuyruğu hiç dolmaz |
| `getKullanicilar()` / `guncelleKullanici(id, {rol})` | `GET /api/kullanicilar` / `PATCH /api/kullanicilar/:id` | Kullanıcı ve Rol Yönetimi ekranı (FR-22) |
| `dogrulaCevap(cevap_id)` | `POST /api/cevaplar/:id/dogrula` | Bilgi Uzmanı'nın AI/Derin Araştırma cevabını verified'a yükseltmesi (PRD §4.4) — bilinçli olarak `postGeribildirim()`'den ayrı, gizli yan etkili endpoint olmasın diye |
| `birlestirSirket({kaynak_id, hedef_id})` | `POST /api/sirketler/birlestir` | Mükerrer şirket birleştirme — yalnızca Admin arayüzünde görünür aksiyon |

**`postSoru()` parametreleri genişletildi (geriye uyumlu):**
- `gizlilik_sinifi` — Genel / Şirkete Özel / Kişisel Veri İçerir (bkz. 04-KVKK §3)
- `kaynak_tercihi` — kullanıcının "Kaynak: Resmi Mevzuat" gibi bir tercih belirtmesi (bkz. Mimari §5 kaynak önceliği)

**Not — sidebar sayaçları (eskalasyon/onay/flag/bülten sayıları):** Şimdilik ayrı bir `getSayaclar()` fonksiyonu eklenmedi; sayaçlar mevcut `getHavuz()`, `getOnayKuyrugu()`, `getFlagListesi()`, `getBulten()` çağrılarının uzunluğundan türetiliyor. Gerçek backend'de bu 4 ayrı çağrı verimsiz olacağı için, üretim fazında tek bir `getSayaclar()` endpoint'i eklenmesi planlanmalıdır.

## 2.2. Ek Fonksiyonlar — İkinci Tur (Prototip İnşası Sırasında Onaylanmıştır)

Prototip inşa edilirken ortaya çıkan ve **ürün sahibi tarafından onaylanan** dört
endpoint. Hepsi geriye uyumludur, mevcut fonksiyonların imzasını değiştirmez.

| Fonksiyon | Karşılık Gelen Endpoint | Neden gerekli | Kullanan ekran |
|---|---|---|---|
| `guncelleKBKaydi(id, {baslik, icerik})` | `PATCH /api/kb-kayitlari/:id` | **PRD §4.6 adım 3** akışı zorunlu kılıyor: "Bilgi Uzmanı bilgiyi inceler, **günceller**". `05 §6` önceki sürümün saklanmasını istiyor. Bu fonksiyon olmadan flag akışı kapanmaz. Backend, güncellemede önceki sürümü `surum_gecmisi[]` olarak saklamalıdır (kim, ne zaman, eski içerik). | `raporlanan.html`, `bilgi-bankasi.html` |
| `getKnowHowNotlari({sirket_id, durum})` | `GET /api/know-how` | Sözleşmede `postKnowHow` (yazma) ve `getSirketSayfasi` (tek şirket) var; **tüm şirketleri kapsayan çapraz liste** yok. Know-how Notları ekranı bunu gerektiriyor. FR-10'un şirket-içi görünümü değişmez, bu onun üstüne gelen bir görünümdür. Ç8 ile birlikte yanıt, çağıran kullanıcının atanmış olduğu şirketlerle sınırlanır (Bilgi Uzmanı/Admin hariç). | `know-how.html` |
| `getGeribildirimOzeti({hedef_tip, hedef_id})` | `GET /api/geribildirim?hedef_tip=&hedef_id=` | Sözleşmede `postGeribildirim` (yazma) var, **okuma yok**. Bir cevabın/KB kaydının kaç onay-kaç red aldığını ve mevcut kullanıcının kendi işaretini göstermek için gerekli. Dönen şekil: `{onay: sayı, red: sayı, benim: 'onay'\|'red'\|null}`. | `bilgi-bankasi.html` |
| `getMevzuatKaynaklar()` | `GET /api/mevzuat-kaynaklar` | Ayarlar ekranında (FR-23) mevzuat kaynak kataloğunu salt-okur listelemek için. `MevzuatKaynak` kayıtlarını `oncelik` sırasıyla döndürür. | `ayarlar.html` |

**Prototipe özgü iki yardımcı (üretimde yer almaz):**
`setMevcutKullanici(id)` — mock login rol seçicisi; gerçek SSO geldiğinde kaldırılır,
`getMevcutKullanici()` token'dan okur (bkz. §5). `sifirlaPrototipVerisi()` — demo
provası için veriyi seed hâline döndürür; backend karşılığı yoktur.

**Not — sayfalama:** `getSorular()` ve `getKBKayitlari()` gerçek veri hacminde
`page`/`limit` parametrelerine ihtiyaç duyacaktır. Prototipte bilinçli olarak
eklenmedi (istemci tarafı filtre + artımlı yükleme kullanılıyor); üretim fazında
sözleşmeye eklenmesi gerekir.


## 3. Prototip Aşamasında `api-client.js` Nasıl Görünür

```javascript
// api-client.js — PROTOTİP SÜRÜMÜ
import { mockSorular, mockKB, mockSirketler } from './mock-data.js';

export async function getSorular({ sirket_id, durum } = {}) {
  // Gerçek sürümde: return fetch(`/api/sorular?...`).then(r => r.json());
  return mockSorular.filter(s =>
    (!sirket_id || s.sirket_id === sirket_id) &&
    (!durum || s.durum === durum)
  );
}

export async function postSoru({ metin, sirket_id, tag_id }) {
  // Gerçek sürümde: return fetch('/api/sorular', { method: 'POST', body: ... }).then(r => r.json());
  const yeni = { id: crypto.randomUUID(), metin, sirket_id, tag_id, durum: 'acik' };
  mockSorular.push(yeni);
  return yeni;
}
```

**Backend hazır olduğunda değişen tek şey:** Fonksiyon gövdeleri `fetch(...)` çağrısına dönüşür. Fonksiyon adı, parametreleri ve dönen veri şekli **aynı kalır** — bu yüzden `operasyon.html` içindeki `await getSorular()` çağrısı hiç değişmez.

## 4. Backend Developer'lar İçin Not

Bu tablo doğrudan bir **iş listesi** olarak kullanılabilir: her satır bir endpoint, her endpoint'in girdi/çıktısı veri modelinde (03-veri-modeli-ve-mimari.md §2) zaten tanımlı. Backend ekibi bu sözleşmeye uyduğu sürece, UI tarafı hiç beklemeden paralel ilerleyebilir.

## 5. Kimlik Doğrulama Notu

Prototipte `getMevcutKullanici()` sabit bir mock kullanıcı/rol döndürür (basit bir seçici ile değiştirilebilir — bkz. Prototip Notu §2, "Mock login"). Gerçek SSO entegrasyonu geldiğinde bu fonksiyon SSO token'ından kullanıcı/rol bilgisini çeker; diğer tüm fonksiyonlar zaten bu kullanıcı bağlamını (yetkilendirme header'ı vb.) kullanacak şekilde tasarlanmalıdır.
