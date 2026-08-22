# User Flow Akışları — Datassist Bilgi Bankası
**Bu doküman, PRD (02) ve Veri Modeli/Mimari (03) dokümanlarında tanımlanan akışları, üç ana persona üzerinden uçtan uca kullanıcı yolculukları hâlinde birleştirir.**

---

## 1. Operasyon Uzmanı Yolculuğu (En Sık Kullanılan Yol)

```
Soru sor
   ↓
Cevap üretilir (Otomatik veya Derin Araştırma)
   ↓                              ↓
 yeterli                       yetersiz
   ↓                              ↓
Çözüldü, KB'ye önerilir     Ortak havuza eskale edilir
```

- Kullanıcı soruyu girer, isterse bir şirketle ilişkilendirir (bkz. §3).
- Sistem önce KB içinde otomatik cevap arar; bulamazsa veya kullanıcı isterse Derin Araştırma tetiklenir.
- **Yeterli:** Soru çözüldü olur, isteğe bağlı olarak KB'ye kalıcı kayıt önerilebilir.
- **Yetersiz:** Soru, Bilgi Uzmanı Havuzu'nun ortak kuyruğuna düşer (bkz. §2).

## 2. Bilgi Uzmanı Havuzu Yolculuğu

```
Ortak havuz (eskalasyon + flag bildirimleri)
   ↓
Öge seçilir (kim uygunsa alır)
   ↓                    ↓
 soru                  flag
   ↓                    ↓
Soruyu cevapla        Flag incele
Verified + KB onayı   Bilgiyi güncelle
```

- Havuz kişiye atanmaz — Göksel Bey ve Tuğçe Kulaksız aynı kuyruğu paylaşır.
- **Soru dalı:** Cevaplanan soru otomatik olarak verified statüsü alır, KB'ye kalıcı kayıt olarak önerilebilir.
- **Flag dalı:** Güncelliğini yitirmiş bir içerik bildirildiğinde, havuzdaki uzman inceler ve bilgiyi günceller; güncellenmiş içerik sistemde gösterilir.

## 3. Şirket Sayfası / Devir Teslim Yolculuğu

```
MT / kullanıcı
   ↓
Şirket seç (örn. Işıldak Lojistik)
   ↓
Şirket sayfası açılır — soru, cevap, etiket, know-how
   ↓
Yeni soru sorulursa → otomatik sayfaya eklenir, herkes görür
```

- Bir kullanıcı bir şirketle ilişkili soru sorduğunda, bu soru + cevap + etiketler otomatik olarak o şirketin sayfasına yansır.
- Bu görünürlük **kim sorduğuna bakılmaksızın** geçerlidir — yeni bir MT, eski MT'nin sorduğu soruları da görür (devir teslim senaryosu); Işıldak Lojistik hakkında soru soran biri, sonradan o sayfayı açan herkes tarafından görülebilir.
- Kişisel veri içeren içerik, şirket sayfasında da maskelenmiş gösterilir (bkz. KVKK dokümanı §5).

## 4. Ek Akışlar (Metinsel Özet)

**Derin Araştırma (PRD §4.5):** Soru etiketine göre önceden tanımlı, güvenilir kaynaklara AI gider, referanslı bir cevap üretir → kullanıcı onay/red işaretler → Bilgi Uzmanı onaylarsa verified'a yükselir.

**Günlük Mevzuat Bülteni (PRD §4.7):** Her gün belirli bir saatte sistem kaynakları tarar → yeni/değişen içerik Bülten'e eklenir → kullanıcı soru sormadan da güncel kalır (onay kademesi gerekmez, haber niteliğinde).

**Admin Yolculuğu:** Tag taksonomisi yönetimi (ekleme/birleştirme/pasife alma), şirket kayıtlarının yönetimi, metrik panelinin (genel + Bilgi Uzmanı bazlı istatistikler) izlenmesi.

## 5. Akışlar Arası Bağlantı

Bu üç ana yolculuk birbirinden bağımsız değildir — aynı `Soru` ve `Cevap` varlıkları üzerinde işler (bkz. Veri Modeli, 03):
- Operasyon Uzmanı'nın sorduğu bir soru, yetersizse Bilgi Uzmanı Havuzu'na düşer (Akış 1 → Akış 2).
- Bilgi Uzmanı'nın cevapladığı soru, şirketle ilişkiliyse otomatik olarak o şirketin sayfasına yansır (Akış 2 → Akış 3).
- Böylece tek bir soru, sorulduğu andan itibaren tüm sistemde (eskalasyon, onay, şirket sayfası) tutarlı şekilde iz bırakır.
