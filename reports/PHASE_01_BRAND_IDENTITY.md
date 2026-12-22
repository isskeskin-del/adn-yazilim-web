# FAZ 1 — Marka Stratejisi ve Kurumsal Kimlik

Tarih: 2026-12-22 · Durum: **KOŞULLU PASS** — kimlik kararı verildi (Seçenek A “Yörünge”); marka tescil araştırması kullanıcıda

> **Güncelleme (2026-12-22):** Kullanıcı referans görsel verdi. A (referans uyarlaması), B (ilk öneri, bu raporun aşağısındaki kimlik), C (birleşim) üretildi ve karşılaştırıldı; **kullanıcı A’yı seçti.** Site, favicon, OG görseli ve kılavuz (docs/BRAND_GUIDELINES.md §0) A’ya geçirildi. Aşağıdaki §4 çıktıları B dönemine aittir ve arşivlendi. Kanıt: §6.

## 1. Konumlandırma

ADN Software, işletmelerin gerçek iş süreçlerini yazılıma çeviren bir yazılım evidir. İki şeyi birlikte yapar:
1. Kendi ürünlerini geliştirir.
2. İşletmeye özel yazılım kurar.

ADN ERP amiral gemisi üründür ve aynı zamanda kabiliyetin kanıtıdır. Kanıtı: 25 lisanslanabilir modül, çok firmalı PostgreSQL mimarisi, satır düzeyi güvenlik, imzalı lisans/güncelleme. Bunlar koddan üretilen katalogla doğrulanabilir (`docs/ticari/modul_katalogu.md`, ERP deposu).

**Farklılaştırıcı (iddia değil, kanıtlanabilir yaklaşım):**
- Muhasebe, stok ve üretim gibi zor alanları kendi ürününde çözmüş ekip.
- Özel projelerde aynı mühendislik standartları uygulanır: test, denetim izi, yetki ayrımı, geri alınabilir geçiş.
- Özellikler durum etiketiyle anlatılır; yapılmayan "var" denmez.

## 2. Marka mimarisi

- **ADN Software** (çatı marka). Altında:
  - ADN ERP: ürün;
  - Özel Yazılım: hizmet;
  - Entegrasyon ve Otomasyon: hizmet;
  - Veri ve Yapay Zekâ: hizmet.
- Sitede bu dört alan "Ürünler" ve "Hizmetler" menülerinde yaşar; her birinin kendi URL kökü vardır (`/urunler/adn-erp/`, `/hizmetler/...`).
- İleride bağımsız ürün markasına dönüşecek alan, kendi alt alan adına ya da köküne taşınabilir. Logo sistemi buna hazırdır: amblem + ürün adı kilitlenmesi (örn. "ADN ERP") aynı geometriyle üretilebilir.

## 3. Slogan değerlendirmesi

Önerilen slogan: "İşinizi anlayan yazılım. Geleceğe hazır çözümler."
- **Birinci cümle güçlü ve özgün;** markanın vaadini (önce iş, sonra yazılım) tek başına taşıyor.
- **İkinci cümle ("geleceğe hazır çözümler") sektörde çok yaygın** ve doğrulanması zor bir ifade; birinci cümlenin etkisini zayıflatıyor.
- **Öneri:** ana imza "**İşinizi anlayan yazılım.**" olarak kullanılsın. İkinci satır gerekiyorsa somut bir alternatif: "**Önce süreciniz, sonra kodunuz.**" İngilizce karşılık: "Software that understands your business."
- Sitede birinci cümle başlık metni olarak kullanıldı. **Resmî/tescilli slogan olarak sunulmadı; kesinleştirme kullanıcı kararıdır.**

## 4. Kimlik çıktıları (kanıt)

| Çıktı | Dosya |
|---|---|
| Geometri kaynağı (özel çizim harfler) | `scripts/brand/geometry.mjs` |
| Üretici (SVG, PNG, ICO, sosyal) | `scripts/brand/build-brand.mjs` → `npm run brand` |
| Yatay, dikey, amblem, karo, açık/koyu/tek renk SVG'ler | `public/brand/*.svg` (11 dosya) |
| Raster | `public/brand/adn-software-logo.png`, `-koyu-zemin.png`, `-dikey.png`, `-amblem-512.png`, `-sosyal-profil.png` |
| Favicon / uygulama simgesi | `src/app/favicon.ico` (16/32/48), `src/app/icon.svg`, `src/app/apple-icon.png` |
| Marka kılavuzu | `docs/BRAND_GUIDELINES.md` |
| Renk ve tipografi tokenları | `src/styles/tokens.css` |
| Kontrast hesabı | `scripts/brand/contrast.mjs` (değerler kılavuz §2'de; FAZ 7'de otomatik test) |

Görsel denetim yapıldı: logo 1200 px'ten 16 px favicon'a kadar ölçeklenerek önizlendi.
- 60 px'te "ADN" okunuyor.
- 16 px'te amblem "A" olarak okunuyor; sinyal çubuğu 24 px altında kayboluyor ve bu kabul edildi.

## 5. Kullanıcı kararı gerekenler

1. **Marka tescil:** "ADN Software" ve amblem için TÜRKPATENT benzerlik araştırması YAPILMADI. "ADN" kısaltması başka firmalarca da kullanılıyor olabilir; yayın öncesi araştırma önerilir.
2. **Slogan** kesinleştirmesi (§3).
3. **ADN ERP ürün logosu:** mevcut halkalı "A" logosu degrade ve yörünge halkası kullanıyor; yeni çatı kimlikle görsel dil farklı. Öneri: ürün logosu, ADN amblemi + "ERP" kilitlenmesine taşınsın. Bu iş ERP uygulamasının giriş ekranını ve paketleri etkilediği için ayrı onayla yapılmalı. Sitede ürün adı şimdilik yazıyla ("ADN ERP") gösterildi.


## 6. Seçenek A uygulaması (kanıt)

- Üretici: `scripts/brand/build-brand.mjs` → 10 SVG + PNG + ICO (16/32/48) + `public/og/varsayilan.png`; çalıştırma çıktısı: “Birincil kimlik (A) üretildi: 10 SVG + PNG/ICO/OG”.
- Türkçe glif hatası bulundu ve düzeltildi: OG görselinde “İş” çıkmıyordu (Montserrat latin alt kümesinde İ/ş yok) → latin-ext yedek yazı tipi eklendi; yeniden üretilen görsel gözle doğrulandı.
- 16 px favicon’da degradeli amblem okunmuyordu → degradesiz, yörünge boşluğu geniş ayrı küçük simge üretildi (16/32), 48 ve üzeri tam amblem.
- Kontrast (WCAG AA): tüm metin/zemin çiftleri ≥4.5 (en düşük: beyaz yazı/mavi düğme 4.83). Turkuaz açık zeminde metin olarak kullanılmaz.
- Site: Montserrat 400–700, lacivert/mavi palet, hap düğmeler; masaüstü (1440) ve gerçek 390 px (iframe) ekran görüntüleriyle kontrol edildi. Not: headless Chrome pencereyi en az 500 px çizer; 390 px kontrolü iframe ile yapılmalı.
- `tsc --noEmit` ve `eslint .`: 0 hata, 0 uyarı.
- Açık: TÜRKPATENT benzerlik araştırması; ADN ERP ürün logosunun çatı kimlikle ilişkisi (ayrı karar); `/marka-secenekleri/` yayından önce kaldırılacak.
