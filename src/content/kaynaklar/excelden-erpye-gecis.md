---
baslik: Excel'den ERP'ye geçiş: ne taşınır, ne bırakılır?
aciklama: Excel ile yönetilen bir işletme ERP'ye geçerken hangi veriler taşınır, nasıl temizlenir, hangi hatalar en sık yapılır? Uygulamalı kontrol listesi.
kategori: Geçiş ve veri
yayin: 2026-12-22
okuma: 7
ilgili: erp-gecis-sureci, erp-nedir
---

Excel kötü bir araç değildir; aksine, çoğu işletmenin ilk “sistemi” Excel'dir ve iyi iş görür. Sorun, dosya sayısı ve dosyayı kullanan kişi sayısı arttığında başlar: hangi dosyanın güncel olduğu, kimin neyi değiştirdiği, formülün nerede bozulduğu bilinmez olur.

## Neyi taşımalı?

Geçişte her şeyi taşımak hem gereksiz hem risklidir. Tipik karar tablosu:

| Veri | Taşınır mı? | Not |
|---|---|---|
| Cari kartlar (müşteri, tedarikçi) | Evet | Mükerrerler birleştirilir |
| Stok kartları | Evet | Kod ve birim standartlaştırılır |
| Açılış bakiyeleri (cari, kasa, banka) | Evet | Eski kayıtla karşılaştırılır |
| Stok açılış miktarları | Evet | Sayım sonrası değer |
| Açık siparişler ve faturalar | Evet | Kesim tarihindeki durum |
| Geçmiş yılların hareketleri | Genellikle hayır | Arşiv olarak saklanır |

## Temizlik: en çok zaman alan ama en çok kazandıran adım

Excel'de yıllar içinde biriken tipik sorunlar:

- **Aynı müşteri, farklı yazım:** “ABC Ltd.”, “ABC LTD ŞTİ”, “A.B.C. Limited”. Vergi numarası üzerinden birleştirilir.
- **Birim karmaşası:** Bir satırda “kg”, diğerinde “KG”, bir başkasında “kilo”.
- **Açıklama alanına yazılmış kurallar:** “Bu müşteriye %5 iskonto, 60 gün vade” gibi bilgiler ayrı alanlara taşınmalıdır.
- **Negatif stok:** Kayıt eksikliğinin işaretidir; aktarılmaz, sayımla düzeltilir.

## Deneme aktarımı şart

Gerçek veriyle, ama ayrı bir ortamda en az bir deneme yapın. Aktarım aracı hiçbir hatalı satırı sessizce atlamamalı; her hata satır numarasıyla raporlanmalıdır. ADN ERP'nin Excel şablonlu aktarımında da hatalar satır satır listelenir.

## Mutabakat olmadan geçiş günü yok

Cari, kasa, banka ve stok toplamları eski kayıtla karşılaştırılır. Fark varsa nedeni bulunur ve düzeltilir. “Sonra düzeltiriz” denilen her fark, yeni sistemin ilk ayında güveni zedeler.

## Kısa kontrol listesi

1. Hangi dosyalar “resmî” kaynak? Listeleyin.
2. Taşınacak veri türlerini ve kesim tarihini belirleyin.
3. Kod, birim ve ad standartlarını yazın.
4. Mükerrerleri birleştirin, eksik zorunlu alanları tamamlayın.
5. Deneme aktarımı yapın, hata raporunu düzeltin, tekrarlayın.
6. Kesim tarihinde son aktarımı yapın ve mutabakatı imzalayın.

Bu süreci sizin yerinize ya da sizinle birlikte yürütmemizi isterseniz [veri aktarımı hizmetimize](/hizmetler/veri-aktarimi/) göz atın.
