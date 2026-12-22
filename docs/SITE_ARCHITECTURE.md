# Site Mimarisi (v1)

## Sayfa ağacı

```
/                                   Ana sayfa (Organization + WebSite şeması)
/urunler/                           Ürünler merkezi
  /urunler/adn-erp/                 ADN ERP (SoftwareApplication — puan/yorum YOK)
    /urunler/adn-erp/moduller/      Modüller (durum etiketli, koddan doğrulanmış katalog)
    /urunler/adn-erp/sektorel-cozumler/
    /urunler/adn-erp/demo/          Demo nasıl işler (bilgi) → /adn-erp-demo/ formuna
/hizmetler/                         Hizmetler merkezi
  /hizmetler/ozel-yazilim-gelistirme/
  /hizmetler/masaustu-yazilim-gelistirme/
  /hizmetler/web-uygulama-gelistirme/
  /hizmetler/yazilim-entegrasyonu/
  /hizmetler/veri-aktarimi/
  /hizmetler/is-surecleri-otomasyonu/
  /hizmetler/veri-analitigi/
  /hizmetler/yapay-zeka-cozumleri/      (Service şeması her biri için)
/sektorler/
  /sektorler/uretim/ · /toptan-ticaret/ · /perakende/ · /insaat/ · /gida-uretim/ · /hizmet-isletmeleri/
/teknoloji/
/kaynaklar/                         Kaynak merkezi (Article; kategori: /kaynaklar/kategori/<slug>/)
  /kaynaklar/<makale-slug>/
  /kaynaklar/sozluk/                Yazılım sözlüğü (DefinedTermSet)
/hakkimizda/ · /calisma-yaklasimimiz/ · /teknoloji-yaklasimimiz/
/iletisim/ · /proje-talebi/ · /adn-erp-demo/      (formlar: genel / proje + entegrasyon / demo)
/gizlilik-politikasi/ · /kvkk-aydinlatma-metni/ · /cerez-politikasi/ · /kullanim-sartlari/
/404 (özel)
/sitemap.xml · /robots.txt
```

## Kurallar

- Tüm URL'ler küçük harf, Türkçe karaktersiz, sonda `/` (trailingSlash). Canonical mutlak URL: `https://adnyazilim.com/<yol>/`.
- `www` → çıplak alan adına 301; `http` → `https` 301 (barındırma katmanında, FAZ 8).
- Breadcrumb her alt sayfada görünür + BreadcrumbList şeması.
- Hukuki sayfalar, şirket bilgileri doldurulana kadar `noindex` ve sayfada "yayın öncesi tamamlanacak" uyarısı taşır (FAZ 6).
- `/en/` kökü ayrılmıştır; içerik hazır olana kadar oluşturulmaz (boş/otomatik çeviri sayfa yok). `hreflang` ve dil bazlı sitemap, `src/lib/site.ts` içindeki `locales` dizisine ikinci dil eklenince otomatik üretilecek şekilde tasarlanmıştır.

## İç bağlantı planı

- Her hizmet sayfası: 2–3 ilgili hizmet + 1 ilgili sektör + ilgili kaynak makalesi.
- Her sektör sayfası: ADN ERP modülleri (durum etiketli) + ilgili hizmet (örn. inşaat → veri aktarımı) + demo/proje formu.
- Kaynak makaleleri: ilgili hizmet/ürün sayfasına bağlam içi bağlantı (makale başına en az 2) + ilgili makaleler.
- Ana sayfa: tüm merkezlere (ürün, hizmet, sektör, kaynak) tek bağlantı; derin sayfalara seçili bağlantılar.

## Şema planı

| Sayfa türü | Şema |
|---|---|
| Tüm sayfalar | Organization (yalnız doğrulanmış alanlar: ad, url, logo; adres/telefon kullanıcı doldurunca), WebSite |
| ADN ERP | SoftwareApplication (applicationCategory BusinessApplication, operatingSystem Windows; offers/rating YOK) |
| Hizmetler | Service (provider = Organization, areaServed = Türkiye) |
| Makaleler | Article (datePublished, dateModified, author = Organization) |
| Sözlük | DefinedTermSet |
| Alt sayfalar | BreadcrumbList |
| SSS bölümleri | FAQPage KULLANILMAZ (Google 2023'ten beri yalnız yetkili kurum sitelerinde gösteriyor; sayfa içi SSS HTML olarak kalır) |
