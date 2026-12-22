# İçerik Kuralları

## Doğruluk

1. ADN ERP özelliği yazmadan önce kaynağı kontrol et:
   - `docs/ticari/modul_katalogu.md` ve `docs/ticari/sektor_*.md` (ERP deposu);
   - sitedeki tek kaynak `src/content/erp.ts`.
2. Durum etiketleri yalnız üç tane:
   - **Mevcut** (sürümde var, koddan doğrulanmış; sitede “Mevcut” etiketi);
   - **Geliştirildi** (kodu ve testleri tamam, henüz sürüm paketine/canlıya alınmadı);
   - **Planlı**.
   - "Dış entegrasyon gerekir" olanlar ayrıca belirtilir.
3. Asla:
   - sahte müşteri, logo, yorum, puan, rakam ("%40 verim");
   - "lider", "en iyi", "kusursuz", "devrim";
   - sertifika/uyum iddiası (KVKK uyumlu, ISO vb.).
4. Resmî e-Dönüşüm entegratörü bağlantısı ve ödeme kuruluşu bağlantısı ürün kataloğuna göre YOK. Yazılacak ifade: "e-Dönüşüm belge altyapısı (UBL-TR) ve entegratör bağlantı katmanı; canlı entegratör bağlantısı kurulum projesinde yapılandırılır".

## Üslup

- Sen değil "siz"; kısa cümle; önce problem, sonra yaklaşım.
- Terimi ilk geçtiği yerde açıkla (ERP, API, RLS…).
- Her sayfa farklı bir soruya cevap verir; sektör adını değiştirip aynı metni kullanmak yasak.
- Başlıklar bilgi verir ("Reçeteden maliyete tek zincir"), slogan yığını değildir.

## Kaynak merkezi iş akışı

- Dosya: `src/content/kaynaklar/<slug>.md`. Ön bilgi alanları:
  - `baslik`, `aciklama` (meta, 150–160 karakter), `kategori`, `etiketler`;
  - `durum`: `taslak`, `yayinda` ya da `planli`;
  - `yayin` (YYYY-AA-GG), `guncelleme`;
  - `yazar` (isteğe bağlı; yoksa “ADN Yazılım”. Kişi adı yazılırsa Article şemasında yazar Person olur);
  - `gorsel` + `gorselAlt` (isteğe bağlı), `ilgili` (slug listesi).
- `taslak` yayına girmez.
- `planli` + `yayin` tarihi gelecekteyse derleme anında yayına girmez; tarih gelince bir sonraki derlemede girer. Barındırmada günlük yeniden derleme önerilir (FAZ 8).
- Her makale bir insan editörün okumasından geçmeden `yayinda` yapılmaz. Bu sürümdeki makaleler bu oturumda yazıldı; **yayın öncesi kullanıcı okuması gerekir** (FAZ 7 raporu).
