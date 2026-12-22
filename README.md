# adnyazilim.com — ADN Yazılım kurumsal web sitesi

Statik Next.js sitesi (App Router, `output: "export"`). Veritabanı yok; ADN ERP'ye bağlanmaz. Tek sunucu tarafı parça, iletişim formunu alan `functions/api/talep.ts` (Cloudflare Pages Function).

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu (http://127.0.0.1:3000) |
| `npm run build` | Statik derleme → `out/` (RSC dosya düzleştirme + CSP meta ekleme dahil) |
| `npm run onizleme` | `out/` klasörünü yayındaki gibi sunar (http://127.0.0.1:4173) |
| `npm test` | Birim testleri (form doğrulama, hız sınırı) |
| `npm run test:site` | Derlenmiş site testleri (SEO, bağlantılar, CSP, iddia denetimi, kontrast) |
| `npm run verify` | Hepsi: tip + lint + test + derleme + site testleri |
| `npm run yayin-kontrol` | Yayın öncesi eksikler (engel varsa çıkış kodu 1) |
| `npm run brand` | Logo/simge/OG görsellerini yeniden üretir |
| `npm run images` | Ürün ekran görüntülerini AVIF/WebP olarak üretir |

## Klasörler

- `src/app/` sayfalar · `src/components/` bileşenler · `src/content/` metin verisi (hizmetler, sektörler, ERP kataloğu, makaleler) · `src/lib/` yardımcılar · `src/styles/` tasarım tokenları ve stiller · `src/fonts/` alt kümelenmiş Montserrat
- `functions/api/talep.ts` form ucu · `public/_headers`, `public/_redirects` barındırma kuralları
- `docs/` marka, içerik, SEO, mimari, yayın rehberi · `reports/` faz raporları · `tests/` testler

## İçerik kuralları (özet)

ADN ERP hakkında yalnız ürün kodunda doğrulanmış özellikler yazılır (`src/content/erp.ts`, kaynak: ERP lisans kataloğu). Müşteri, referans, sertifika, rakam ve “lider/en iyi” türü iddia yazılmaz; testler bunu denetler. Ayrıntı: `docs/CONTENT_GUIDELINES.md`.

Yayın: `docs/DEPLOYMENT_GUIDE.md`. Devam notları: `reports/PROJECT_CONTINUATION.md`.
