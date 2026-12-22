# ADN Yazılım — Marka Kılavuzu (sürüm 2.1, 2026-12-22)

> **KARAR (2026-12-22): Seçenek A “Yörünge” seçildi; marka adı “ADN Yazılım”.** Kullanıcı kendi referans görselini (webreferans.png) verdi; üç seçenek karşılaştırıldı. Karşılaştırma sayfası (`/marka-secenekleri/`) kullanıcı talebiyle kaldırıldı; seçenek dosyaları `docs/arsiv/marka-secenekleri/`, “ADN Software” adlı eski logo dosyaları `docs/arsiv/marka-eski-ad/` altında arşivdedir (yayınlanmaz). Aşağıdaki §0 bağlayıcıdır; §1 ve sonrası B dönemine aittir ve **arşiv** niteliğindedir.

## 0. Geçerli kimlik — Seçenek A “Yörünge”

**Logo:** Sivri tepeli, çapraz çubuksuz “A” amblemi + önünden geçen, uçları incelen yörünge (A gövdesinde yörüngenin çevresinde ince boşluk). Yanında ince ayraç, “ADN” (A özel çizim, D-N Montserrat SemiBold) ve altında aynı genişliğe yayılmış “YAZILIM”. Üretici: `npm run brand` (`scripts/brand/build-brand.mjs`). Elle SVG düzenlemeyin.

| Varyant | Dosya |
|---|---|
| Yatay (açık zemin) | `public/brand/adn-yazilim-logo.svg` / `.png` |
| Yatay (koyu zemin, lacivert kutulu) | `adn-yazilim-logo-koyu-zemin.svg` / `.png` |
| Dikey | `adn-yazilim-logo-dikey.svg`, `-dikey-koyu-zemin.svg`, `-dikey.png` |
| Tek renk | `adn-yazilim-logo-tek-renk.svg` (lacivert), `-tek-renk-beyaz.svg` |
| Amblem | `adn-yazilim-amblem.svg`, `-amblem-tek-renk.svg` |
| Uygulama simgesi / sosyal profil | `adn-yazilim-uygulama-simgesi.svg`, `-512.png`, `adn-yazilim-sosyal-profil.png` (800) |
| Küçük simge (≤32 px, degradesiz, geniş yörünge boşluğu) | `adn-yazilim-simge-kucuk.svg` → `src/app/icon.svg`, `favicon.ico` 16/32 |
| Paylaşım görseli | `public/og/varsayilan.png` (1200×630) |

**Kurallar:** Degrade yalnız logoda/amblemde kullanılır; sitenin arayüzünde (zemin, düğme, kart) degrade, neon, cam efekti kullanılmaz. Logo en az 24 px yükseklikte (yatay); daha küçükte amblem/küçük simge. Koyu zeminde koyu-zemin dosyası. Logo eğilmez, gölgelenmez, renkleri değiştirilmez.

**Renkler** (kontrast `scripts/brand/contrast.mjs` ile ölçüldü):

| Ad | HEX | Kullanım |
|---|---|---|
| Lacivert | #0B1F44 | Metin (beyazda 16.2:1), koyu bölümler, footer |
| Teknoloji mavisi | #0066FF | Birincil düğme zemini (beyaz metin 4.83:1), grafik vurgu |
| Bağlantı mavisi | #0052CC | Bağlantı ve küçük vurgulu metin (beyazda 6.8:1, açık gride 6.2:1) |
| Turkuaz | #00B4DB | Koyu zeminde vurgu (lacivertte 6.6:1); açık zeminde metin için KULLANILMAZ |
| Gri | #64748B | Yalnız grafik/çizgi; ikincil metin için #475569 (7.6:1) |
| Açık gri | #F1F5F9 | Bölüm zemini |

**Yazı:** Montserrat 400/500/600/700 (OFL, kendi sunucumuzda; Türkçe karakterler latin-ext alt kümesinde). Etiket/kod: IBM Plex Mono 500.
**Düğmeler:** Hap biçimli (tam yuvarlak); birincil mavi zemin + beyaz yazı, ikincil lacivert çerçeve.
**Ad:** Bağlayıcı ad **“ADN Yazılım”** (yönetim paneli görevi, 2026-12-22). Sitede, belgelerde ve logoda “ADN Software” KULLANILMAZ; panelde kurumsal ayarlar bu adı reddeder. Ürün markası: **ADN ERP**.
**Bilinen risk (kullanıcı bilerek seçti):** yörünge/swoosh motifi teknoloji logolarında yaygın; ADN ERP ürün logosu (halkalı A) ile benzerlik; TÜRKPATENT araştırması yapılmadı.

---

# ARŞİV — Seçenek B dönemi kılavuzu (sürüm 1.0)

Bu kılavuz ADN Yazılım çatı markası içindir. ADN ERP ürün logosu (halkalı "A") ayrı bir ürün kimliğidir; çatı kimliğe uyarlanması ayrı karardır (bkz. `reports/PHASE_01_BRAND_IDENTITY.md` §5).

## 1. Logo sistemi

| Varyant | Dosya | Kullanım |
|---|---|---|
| Yatay ana logo | `public/brand/adn-software-logo.svg` (+ `.png`) | Site üst bilgisi, belgeler, sunum kapakları |
| Yatay — koyu zemin | `adn-software-logo-koyu-zemin.svg` (+ `.png`) | Mürekkep zemin, footer, koyu sunum |
| Dikey / kompakt | `adn-software-logo-dikey.svg`, `-dikey-koyu-zemin.svg` | Kare alanlar, kartvizit, etkinlik |
| Amblem | `adn-software-amblem.svg`, `-koyu-zemin.svg`, `-tek-renk.svg` | Logo yazısının zaten okunduğu yerler, filigran |
| Amblem karo | `adn-software-amblem-karo.svg` (+ `-acik`), `adn-software-amblem-512.png` | Uygulama simgesi, favicon kaynağı |
| Tek renk | `adn-software-logo-tek-renk.svg`, `-tek-renk-beyaz.svg` | Baskı, kabartma, faks/fotokopi, tek renk zemin |
| Favicon | `src/app/favicon.ico` (16/32/48), `icon.svg`, `apple-icon.png` (180) | Tarayıcı, yer imi |
| Sosyal profil | `adn-software-sosyal-profil.png` (800×800) | Sosyal medya profilleri (daire kırpmaya uygun) |

**Yapı.** "ADN" harfleri özel çizimdir (yazı tipi değildir); kaynağı `scripts/brand/geometry.mjs`. Büyük harf yüksekliği 24 birimlik ızgaraya oturur.
- A düz tepelidir; çapraz çubuk bacaklara değmez. Bu çubuk turkuaz **sinyal çubuğu**dur, markanın tek renk vurgusu ve imzası.
- D ve N eş kalınlıkta (5 birim) gövdeler taşır.
- "Software" IBM Plex Sans Medium ile dizilmiş ve yola çevrilmiştir; taban çizgisi ADN ile ortaktır.

**Anlam.** Sinyal çubuğu, karmaşık bir yapının (iş süreçleri) ortasında taşıyıcı ve görünür kalan tek parçayı anlatır: işi anlayan, yükü taşıyan yazılım. Robot, beyin, devre ya da DNA sarmalı gibi klişe semboller bilinçli olarak kullanılmadı.

### Ölçüler
- **Güvenli boşluk:** Logonun her yanında en az bir "D gövde kalınlığı" kadar boşluk bırakılır (5 birim; yatay logoda yazı yüksekliğinin ~%21'i). Pratikte: logo yüksekliğinin ¼'ü.
- **En küçük boyut:**
  - yatay logo: ekranda 96 px genişlik, baskıda 25 mm;
  - dikey logo: 56 px / 15 mm;
  - amblem: 16 px / 5 mm. Sinyal çubuğu 24 px altında seçilmez; bu kabul edilir, amblem yine "A" olarak okunur.

### Yapılmayacaklar
- Harfleri esnetmek, eğmek, gölge, degrade ya da parlama eklemek.
- Sinyal çubuğunu başka renge boyamak (tek renk varyantı dışında) veya kaldırmak.
- "Software" yazısını başka yazı tipiyle yeniden dizmek.
- Logoyu fotoğraf üzerinde yetersiz kontrastla kullanmak (gerekirse koyu/açık zemin varyantı).
- Marka adını “ADN Software”, “Adn Yazılım” ya da “ADN YAZILIM” (logo dışında) yazmak. Doğru yazım: **ADN Yazılım**.

## 2. Renk

| Ad | HEX | Rol | Kontrast (WCAG) |
|---|---|---|---|
| Mürekkep | `#14202B` | Ana metin, koyu zemin | Kâğıt üzerinde 14.6:1 |
| Gece | `#0C141C` | En koyu yüzey (footer) | — |
| Kâğıt | `#F3F1EC` | Ana açık zemin (sıcak, "editoryal kâğıt") | — |
| Beyaz | `#FFFFFF` | Form alanları, ekran görüntüsü çerçevesi | — |
| Kemik | `#E8E4DB` | İkincil açık yüzey, ayraç bantları | Mürekkep 13.0:1 |
| Çizgi | `#D3CEC3` | İnce çizgiler, tablo ayraçları | (dekoratif) |
| Grafit | `#4A5561` | İkincil metin | Kâğıt 6.7:1 |
| Sis | `#596470` | Açıklama/üst bilgi metni | Kâğıt 5.3:1 |
| Sinyal | `#0E7C86` | Logodaki çubuk, grafik vurgular, ince çizgiler | Grafik öğe 3:1 üstü (metin için kullanılmaz) |
| Sinyal metin | `#0B6E78` | Bağlantı, küçük vurgulu metin | Kâğıt 5.3:1 · Kemik 4.7:1 |
| Sinyal açık | `#3BB7BF` | Koyu zeminde vurgu/bağlantı | Mürekkep 6.9:1 |

**Kural:**
- Sayfaların ~%80'i kâğıt/beyaz, %15'i mürekkep (koyu bantlar), %5'ten azı sinyal rengidir.
- Degrade, neon ve cam efekti kullanılmaz.
- Sinyal rengi bir sayfada "bir yere dikkat" demek içindir; her başlığa sürülmez.

## 3. Tipografi (tamamı açık lisanslı — SIL OFL, kendi sunucumuzdan servis edilir)

| Rol | Yazı tipi | Ayar |
|---|---|---|
| Başlık (display) | Source Serif 4 (değişken, opsz) | 600–650 ağırlık; büyük başlıkta optik boyut yüksek, satır aralığı 1.05–1.15, harf aralığı −0.01em |
| Gövde / arayüz | IBM Plex Sans | 400 gövde, 500 ara başlık, 600 buton; gövde 17–18 px, satır aralığı 1.6 |
| Etiket / veri | IBM Plex Mono | 500, büyük harf, +0.08em aralık; bölüm etiketleri, numaralar, teknik notlar |

Neden: Serif başlık + grotesk gövde bileşimi "editoryal kurumsal teknoloji" dilini verir ve tipik yapay zekâ şablonu görünümünden (her yerde aynı sans-serif) ayrışır. Üç ailenin hepsi Türkçe karakterleri (ğ, ı, İ, ş, ç, ö, ü) eksiksiz taşır.

Ölçek (masaüstü / mobil):
- H1 64/40;
- H2 40/30;
- H3 24/21;
- gövde 18/17;
- küçük 15;
- etiket 12.5 (mono, büyük harf).

## 4. Butonlar ve bağlantılar

- **Birincil buton:** mürekkep zemin, kâğıt yazı, köşe 2 px (keskin, kurumsal), 600 ağırlık, sağda ince ok (→). Üzerine gelince sinyal rengine geçer. Odakta 2 px sinyal rengi dış çizgi, 3 px boşluklu.
- **İkincil buton:** saydam zemin, 1.5 px mürekkep çerçeve.
- **Metin bağlantısı:** sinyal-metin rengi, alt çizgi 1 px ve 0.2em aşağıda; üzerine gelince kalınlaşır.
- Sayfa başına en fazla bir birincil CTA görünür kümede ("Projenizi Konuşalım"); ikincil CTA "ADN ERP'yi Keşfedin". Ana sayfa girişinde (2026-12-22): birincil "Demo talep edin", ikincil "Projenizi Konuşalım".

## 5. İkon ve görsel dil

- **İkon:** 1.5 px çizgi, köşeli uçlar, 24 px ızgara. Yalnız işlev bildiren yerlerde (ok, indirme, menü, kapat, onay). Hizmetleri ikonlu kutularla anlatmak yasaktır.
- **Görsel:**
  - Öncelik gerçek ADN ERP ekranlarıdır; demo verisiyle ve "Demo verisi" notuyla, ince çerçeveli, gölgesiz ya da tek yumuşak gölgeli.
  - Hayalî dashboard, stok fotoğraf, robot/beyin/devre görseli kullanılmaz.
  - İllüstrasyon gerekiyorsa ince çizgili teknik şema dili kullanılır (akış, katman, tablo); sinyal çubuğu motifi süreç adımlarında tekrar edebilir.
- **Kompozisyon:**
  - 12 sütun ızgara;
  - asimetrik bölünmeler (5/7, 4/8);
  - bölüm başlarında mono etiket + ince çizgi ("01 — Ne yapıyoruz");
  - kart yığını yerine çizgili liste, tablo ve numaralı akış.

## 6. Açık ve koyu zemin

- **Açık zemin (kâğıt/beyaz):** mürekkep logo, sinyal çubuk.
- **Koyu zemin (mürekkep/gece):** kâğıt logo, sinyal-açık çubuk. Koyu bantlar sayfada ritim için 1–2 kez kullanılır, sürekli değil.
- **Fotoğraf/ekran görüntüsü üstü:** logo konmaz; gerekiyorsa düz zemin bandı içinde.

## 7. Ses tonu (kısa)

- Açık, sakin, kanıta dayalı.
- "Türkiye'nin en iyisi", "sektör lideri", "kusursuz", "devrim" yok.
- Sayı ve iddia yalnız doğrulanabiliyorsa.
- ADN ERP özellikleri durum etiketiyle anlatılır: Kullanımda · Geliştirildi (yayına hazırlanıyor) · Planlı.
