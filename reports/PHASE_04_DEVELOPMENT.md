# FAZ 4 — Geliştirme

**Durum: PASS** (2026-12-22)

## Kapsam
43 HTML sayfa (statik): ana sayfa; Ürünler, ADN ERP, Modüller, Sektörel çözümler, Demo; 8 hizmet; 6 sektör; Teknoloji; Hakkımızda; Çalışma yaklaşımımız; Kaynak Merkezi + 5 makale + Sözlük (20 terim); İletişim, Proje talebi, ADN ERP demo talebi; 4 hukuki sayfa; 404; sitemap.xml; robots.txt. Ayrıca `/marka-secenekleri/` (noindex karar kaydı — yayından önce silinecek).

## Teknik
- Next.js 16.5.3 (App Router, statik dışa aktarım), React 19.3.1, TypeScript 6.0.3, `marked` (makaleler Markdown'dan).
- İçerik veriden: `src/content/{hizmetler,sektorler,erp,sozluk}.ts`, `src/content/kaynaklar/*.md`.
- ADN ERP içeriği koddan doğrulandı: 25 lisanslanabilir modül + paket ayrımı (Başlangıç/Profesyonel/Kurumsal) ERP lisans kataloğundan; e-Dönüşüm “dış hizmet (entegratör)” olarak işaretli.
- Form: istemci doğrulaması + aynı modülle sunucu doğrulaması (`src/lib/talep.ts`), Cloudflare Pages Function `functions/api/talep.ts`.
- Derleme sonrası iki adım: `scripts/rsc-duzle.mjs` (Next 16 statik çıktısındaki segment önyükleme dosyaları için 404'leri kapatır — tarayıcıda ölçüldü, 40 kopya) ve `scripts/csp-ekle.mjs` (sayfa başına SHA-256 özetli CSP).
- Yerel yayına benzer önizleme: `npm run onizleme` (başlıklar, 308, 404, brotli, form ucu taklidi).

## Kanıt
| Kontrol | Sonuç |
|---|---|
| `tsc --noEmit` | 0 hata |
| `eslint .` | 0 sorun |
| `npm test` (birim: doğrulama, bot, CRLF enjeksiyonu, hız sınırı, tür bazlı zorunlu alanlar) | 12/12 |
| `npm run test:site` (derlenmiş çıktı) | 15/15 |
| `npm run build` | 43 HTML, CSP 43 sayfaya eklendi |
| Uçtan uca form (Chrome DevTools Protocol, yerel önizleme) | Boş gönderim → hata özeti odaklandı, 5 alan `aria-invalid`; dolu gönderim → “Talebiniz bize ulaştı.”, kayıt `.data/talepler.jsonl`'e düştü (sonra silindi) |
| Tarayıcı konsolu (3 sayfa) | CSP ihlali 0; tek uyarı (`interest-cohort`) giderildi |
| `npm audit --omit=dev` | 0 açık |

## Düzeltilen bulgular
- Test bulguları metin düzeltmesiyle kapatıldı (test gevşetilmedi): 2 kısa meta açıklama, 2 uzun başlık, bir makalede “en iyi” ifadesi.
- `hizmetler.ts` veri aktarımı SSS'i: XML aktarımı iddiası gerçek kapsama indirildi (“şu an yalnız kasa hareketleri”).
