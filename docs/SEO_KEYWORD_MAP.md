# SEO Anahtar Kelime Haritası (v1, 2026-12-22)

**Veri notu.**
- Gerçek arama hacmi ve zorluk verisine (Google Ads Anahtar Kelime Planlayıcı, Ahrefs, Semrush vb.) erişim YOK; aşağıda **hiçbir sayı yoktur**.
- Öncelik sütunu, arama niyeti ve sonuç sayfası (SERP) yapısının nitel incelemesine dayalı bir tahmindir.
- Yayından sonra Search Console verisiyle güncellenmelidir (FAZ 8).

**Kural.** Her kelime kümesinin TEK sahibi sayfa vardır (yamyamlık önleme). Diğer sayfalar o kümeye yalnız iç bağlantıyla destek verir.

| Küme | Birincil kelime(ler) | Niyet | Sahip sayfa | Destekleyenler | Öncelik |
|---|---|---|---|---|---|
| Marka | ADN Yazılım, ADN Yazılım ERP | Gezinme | `/` | `/hakkimizda/` | Yüksek (sahiplenilmeli) |
| Ürün markası | ADN ERP | Gezinme | `/urunler/adn-erp/` | `/urunler/` | Yüksek |
| ERP ürün | ERP programı, ERP yazılımı, işletme yönetim yazılımı | Ticari araştırma | `/urunler/adn-erp/` | `/urunler/adn-erp/moduller/`, `/kaynaklar/erp-nedir/` | Orta (çok rekabetçi; büyük markalar) |
| ERP tanım | ERP nedir, kurumsal kaynak planlama | Bilgi | `/kaynaklar/erp-nedir/` | `/urunler/adn-erp/` | Orta |
| ERP vs muhasebe | ERP ve muhasebe programı farkı | Bilgi → ticari | `/kaynaklar/erp-ve-muhasebe-programi-farki/` | ürün sayfası | Orta |
| ERP modülleri | ERP modülleri, stok cari muhasebe üretim modülü | Ticari araştırma | `/urunler/adn-erp/moduller/` | sektör sayfaları | Orta |
| ERP demo | ERP demo, ERP deneme talebi | İşlem | `/urunler/adn-erp/demo/` | `/adn-erp-demo/` (form) | Orta |
| Özel yazılım | özel yazılım geliştirme, işletmeye özel yazılım | Ticari / işlem | `/hizmetler/ozel-yazilim-gelistirme/` | `/hizmetler/`, `/kaynaklar/ozel-yazilim-ne-zaman-gerekir/` | Yüksek |
| Kurumsal yazılım | kurumsal yazılım geliştirme | Ticari | `/hizmetler/` (merkez) | özel yazılım sayfası | Orta |
| Masaüstü | masaüstü yazılım geliştirme, masaüstü uygulama | Ticari | `/hizmetler/masaustu-yazilim-gelistirme/` | ADN ERP (kanıt) | Yüksek (görece az rekabet, gerçek yetkinlik) |
| Web uygulaması | web uygulaması geliştirme | Ticari | `/hizmetler/web-uygulama-gelistirme/` | — | Orta |
| Entegrasyon | yazılım entegrasyonu, API entegrasyonu, ERP entegrasyonu | Ticari | `/hizmetler/yazilim-entegrasyonu/` | `/teknoloji/` | Yüksek |
| Veri aktarımı | veri aktarımı, eski programdan veri aktarımı, ERP geçişi | Ticari / problem | `/hizmetler/veri-aktarimi/` | `/kaynaklar/erp-gecis-sureci/` | Yüksek (problem odaklı, niş) |
| Otomasyon | iş süreçleri otomasyonu, süreç otomasyonu | Ticari | `/hizmetler/is-surecleri-otomasyonu/` | — | Orta |
| Analitik | veri analitiği, karar destek sistemi, yönetim raporları | Ticari | `/hizmetler/veri-analitigi/` | — | Orta |
| YZ | işletmeler için yapay zekâ çözümleri | Ticari / bilgi | `/hizmetler/yapay-zeka-cozumleri/` | `/teknoloji/` | Düşük-orta (abartı riski; ölçülü içerik) |
| Üretim | üretim takip programı, üretim planlama yazılımı, reçete ve ürün ağacı | Ticari | `/sektorler/uretim/` | `/kaynaklar/...`, modüller | Yüksek |
| Gıda üretim | gıda üretim programı, reçete maliyeti, parti takibi | Ticari | `/sektorler/gida-uretim/` | üretim sayfası (ayrı içerik) | Yüksek |
| Toptan | toptan ticaret programı, stok takip yazılımı | Ticari | `/sektorler/toptan-ticaret/` | perakende (ayrı) | Orta |
| Perakende | perakende stok ve satış yönetimi | Ticari | `/sektorler/perakende/` | — | Düşük-orta |
| İnşaat | şantiye yönetim programı, hakediş takibi, inşaat yönetim yazılımı | Ticari | `/sektorler/insaat/` | — | Yüksek (Türkçe çözüm az) |
| Hizmet | hizmet işletmesi yönetim yazılımı, proje bazlı maliyet | Ticari | `/sektorler/hizmet-isletmeleri/` | — | Düşük |
| Problem: Excel | Excel ile işletme yönetimi, Excel'den programa geçiş | Bilgi / problem | `/kaynaklar/excelden-erpye-gecis/` | veri aktarımı hizmeti | Yüksek |
| Problem: geçiş | ERP programına geçiş, ERP geçiş süreci | Bilgi | `/kaynaklar/erp-gecis-sureci/` | veri aktarımı | Orta |
| Uzman görüşü | muhasebeci gözüyle ERP seçimi, ay sonu kapanış listesi | Bilgi → güven | `/kaynaklar/muhasebe-masasindan-erpye/` | `/hakkimizda/`, ana sayfa | Orta |
| Problem: maliyet | üretim maliyeti nasıl hesaplanır, birim maliyet | Bilgi | `/kaynaklar/uretim-maliyeti-nasil-hesaplanir/` | üretim, gıda | Yüksek |
| Problem: stok | stok takibi nasıl yapılır, stok neden tutmaz | Bilgi | `/kaynaklar/stok-takibi-nasil-yapilir/` | toptan, perakende | Yüksek |
| Problem: hakediş | hakediş nasıl hesaplanır, şantiye maliyeti | Bilgi | `/kaynaklar/santiye-maliyeti-ve-hakedis-takibi/` | inşaat | Yüksek |

## Yerel

- "Batman yazılım firması", "Batman özel yazılım" gibi yerel kelimeler gerçek bir adres/ekip bilgisiyle desteklenmeden hedeflenmez.
- Adres doğrulanınca (kullanıcı kararı) `/iletisim/` sayfasına ve Organization şemasına `address` eklenir. Gerekirse TEK bir "Batman ve çevresi" hizmet bölgesi bölümü açılır.
- Şehir sayfası çoğaltılmaz.

## İngilizce (ileride)

- "custom software development Turkey", "ERP software Turkey", "desktop application development" → `/en/` altında yalnız gerçek çeviri hazır olunca.
