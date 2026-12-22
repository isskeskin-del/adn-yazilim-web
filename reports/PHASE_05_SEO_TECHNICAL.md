# FAZ 5 — Teknik SEO

**Durum: KOŞULLU PASS** — teknik taraf tamam; arama hacmi verisi ve Search Console kaydı yayına bağlı (kullanıcı hesabı gerekir).

## Uygulananlar
- Her sayfada benzersiz `<title>` (15–75 karakter) ve açıklama (50–175), mutlak canonical (sonda `/`), `lang="tr"`, Open Graph + Twitter kartı, 1200×630 varsayılan OG görseli.
- Yapılandırılmış veri: Organization + WebSite (ana sayfa), SoftwareApplication (ADN ERP; `offers`/puan YOK), Service (hizmetler), Article (makaleler), DefinedTermSet (sözlük), BreadcrumbList. AggregateRating/Review/FAQPage **kullanılmadı** (sahte puan riski; FAQ zengin sonuçları zaten kısıtlı).
- `sitemap.xml`: yalnız dizinlenebilir sayfalar (hukuki sayfalar şirket bilgisi dolana kadar hariç ve noindex). `robots.txt`: yalnız `/api/` kapalı.
- 301 yönlendirmeleri (`_redirects`), özel 404, iç bağlantı ağı (hizmet ↔ sektör ↔ modül ↔ makale).

## Performans (Core Web Vitals, laboratuvar)
Lighthouse 12, mobil öykünme (yavaş 4G, 4× CPU), yerel önizleme sunucusu + brotli. Sıra: Performans/Erişilebilirlik/En iyi uygulamalar/SEO.

| Sayfa | Puanlar | LCP | CLS | TBT |
|---|---|---|---|---|
| / | 98/100/100/100 | 2.4 s | 0 | 20 ms |
| /urunler/adn-erp/ | 98/100/100/100 | 2.4 s | 0 | 20 ms |
| /urunler/adn-erp/moduller/ | 99/100/100/100 | 2.1 s | 0 | 30 ms |
| /hizmetler/veri-aktarimi/ | 99/100/100/100 | 2.1 s | 0 | 50 ms |
| /sektorler/insaat/ | 98/100/100/100 | 2.3 s | 0 | 40 ms |
| /kaynaklar/erp-nedir/ | 99/100/100/100 | 2.1 s | 0 | 50 ms |
| /iletisim/ | 98/100/100/100 | 2.3 s | 0 | 30 ms |
| /adn-erp-demo/ | 98/100/100/100 | 2.3 s | 0 | 50 ms |

İlk ölçüm (iyileştirme öncesi) ana sayfa: Performans 75, LCP 5.6 s. Yapılanlar ve ölçülen etkisi:
1. Statik 4 ağırlık × 2 alt küme (8 dosya, ~234 KB) → değişken Montserrat.
2. latin-ext (70 KB, 632 harf) yerine yalnız Türkçe ek harfler Ğ ğ İ ı Ş ş (5 KB, `pyftsubset`; ayrıntı `src/fonts/README.md`). Yazı tipi yükü 234 → 43 KB.
3. Ölçüleri Montserrat'a eşitlenmiş yerel yedek yazı tipi (`size-adjust` 113.23 %, opentype ile hesaplandı) → CLS 0.116 → 0.
4. İki yazı tipi dosyası önyükleniyor (kapatıldığında CLS'in geri geldiği ölçüldü).
5. IBM Plex Mono kaldırıldı (sistem eş aralıklı yazı tipi).

Not: Laboratuvar değerleridir; gerçek kullanıcı verisi (CrUX) yayından sonra oluşur. Sayfa başına toplam aktarım ~210–360 KB.
