# FAZ 7 — Performans ve Erişilebilirlik

**Durum: PASS** (laboratuvar ölçümleri; yayın sonrası gerçek kullanıcı verisiyle yeniden bakılmalı)

Ölçüm tablosu ve yapılan iyileştirmeler: `PHASE_05_SEO_TECHNICAL.md` “Performans” bölümü (8 sayfa, mobil, Lighthouse 12).

| Hedef (master prompt) | Ölçülen |
|---|---|
| Performans ≥ 90 | 98–99 (8/8 sayfa) |
| Erişilebilirlik ≥ 95 | 100 (8/8) |
| En iyi uygulamalar ≥ 95 | 100 (8/8) |
| SEO ≥ 95 | 100 (8/8) |
| LCP ≤ 2.5 s | 2.1–2.4 s |
| CLS ≤ 0.1 | 0 |
| TBT / INP | TBT 20–50 ms |

## Erişilebilirlik ayrıntıları
- Otomatik: kontrast testi (12 çift), her sayfada tek h1, tüm görsellerde alt, `lang="tr"`.
- Elle/CDP: klavyeyle form gönderimi, hata özetine odak, mobil menü, 390 px taşma yok.
- Yapılmadı: ekran okuyucu (NVDA) ile elle tur — önerilir.

## Görseller
Ürün ekran görüntüleri AVIF + WebP, 3 genişlik, `srcset/sizes`, ilk görsel `fetchpriority=high`, diğerleri tembel; her birinde “Demo verisi” notu (testle denetlenir).
