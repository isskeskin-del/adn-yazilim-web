# FAZ 3 — UI/UX Tasarım Sistemi

**Durum: PASS** (2026-12-22)

## Kararlar
- Kimlik: Seçenek A “Yörünge” (kullanıcı seçimi). Lacivert #0B1F44, mavi #0066FF, turkuaz #00B4DB yalnız koyu zeminde, açık gri #F1F5F9. Ayrıntı `docs/BRAND_GUIDELINES.md` §0.
- Tipografi: tek aile Montserrat (değişken, 400–700 kullanılıyor). Kod/etiket için sistem eş aralıklı yazı tipi (indirme yok).
- Bileşenler: `UstBilgi` (yapışkan, mobilde açılır menü, Esc ve yol değişiminde kapanır), `AltBilgi`, `Kirinti` (+BreadcrumbList), `SayfaBasi`, `CtaBant`, `Ekran` (AVIF/WebP `<picture>`, “Demo verisi” notu), `ModulTablosu`, `Durum` (Mevcut/Geliştiriliyor/Dış hizmet), `Sss`, `TalepFormu`, `Hukuk`.
- Düzen: 12 sütunlu ızgara, 1200 px içerik genişliği, 8 px tabanlı boşluk ölçeği, hap düğmeler, ince çizgili bölüm ayırıcılar; dekoratif görsel yerine gerçek ekran görüntüsü.
- Erişilebilirlik tasarımda: “İçeriğe geç” bağlantısı, görünür odak halkası, `prefers-reduced-motion`, form hata özeti + `aria-invalid` + `aria-describedby`, dokunma hedefleri Lighthouse “target-size” denetiminden (WCAG 2.2 AA, ≥24 px) geçiyor.

## Kanıt
| Kontrol | Sonuç |
|---|---|
| Kontrast (tokens.css, 12 metin/zemin çifti, otomatik test) | Hepsi ≥ 4.5:1 (en düşük: mavi düğme/beyaz 4.83) |
| Lighthouse Erişilebilirlik (8 sayfa, mobil) | 100 / 100 |
| 390 px gerçek mobil (CDP cihaz öykünmesi, 4 sayfa) | `scrollWidth` = 390, yatay taşma yok |
| Masaüstü 1440 px görsel kontrol (4 sayfa) | Düzgün; ekran görüntüleri `.preview/masaustu-ozet.png` |
| Mobil menü (CDP ile tıklama) | Açılıyor (`data-acik=true`) |
| CLS (8 sayfa) | 0 — ölçü eşitlenmiş yedek yazı tipi sayesinde |
