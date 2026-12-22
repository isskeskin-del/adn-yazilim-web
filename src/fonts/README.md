# Yazı tipleri

- `montserrat-latin-wght.woff2` — @fontsource-variable/montserrat latin alt kümesi (değişmeden kopyalandı).
- `montserrat-tr-ek-wght.woff2` — aynı paketin latin-ext dosyasından yalnız Türkçe ek harfler (Ğ ğ İ ı Ş ş) alınarak üretildi:
  `pyftsubset montserrat-latin-ext-wght-normal.woff2 --unicodes="U+011E,U+011F,U+0130,U+0131,U+015E,U+015F" --flavor=woff2 --layout-features='*'`
  (fonttools + brotli). Neden: latin-ext 70 KB / 632 harf; Türkçe için 6 harf gerekiyor → 5 KB. Ölçüm: PHASE_05 raporu.
- Lisans: SIL Open Font License 1.1 (`OFL-Montserrat.txt`).
