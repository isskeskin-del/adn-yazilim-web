---
baslik: Stok takibi nasıl yapılır? Depoda tutan bir düzen
aciklama: Stok takibi nasıl yapılır, stok neden tutmaz? Ürün kartı, hareket kaydı, ortalama maliyet, yeniden sipariş noktası ve sayımı örneklerle anlatıyoruz.
kategori: Maliyet ve stok
yayin: 2026-12-23
okuma: 6
ilgili: uretim-maliyeti-nasil-hesaplanir, excelden-erpye-gecis, erp-ve-muhasebe-programi-farki
---

Stok takibi, bir ürünün depoya **girişini, depolar arasında yer değiştirmesini ve çıkışını** kaydederek elde ne kadar kaldığını her an bilmektir. Düzenin tamamı tek bir kurala dayanır: **kaydı olmayan ürün hareket etmez.**

**Eldeki stok = Açılış + Girişler − Çıkışlar**

Bu eşitlik sayımla tutmuyorsa sorun genellikle programda değil, aşağıdaki beş adımdan birindedir.

## 1. Ürün kartını düzene sokun

Her ürünün **tek kartı** olmalıdır. Aynı malzeme "Boru 20'lik", "20 mm boru" ve "PVC boru 20" adlarıyla üç kez açılmışsa stok da üçe bölünür.

Bir kartta en az şunlar bulunmalı:

- Değişmeyen bir stok kodu,
- Kurala göre yazılmış ad (tür, ölçü, özellik),
- Ana birim ve çevrim katsayısı (1 koli = 24 adet gibi),
- Varsa barkod,
- Asgari stok miktarı.

Birim çevrimi en sık atlanan alandır. Koliyle alınıp adetle satılan üründe katsayı yanlışsa her satış stoku biraz daha bozar.

## 2. Her hareketi olduğu anda yazın

Stoku değiştiren beş hareket vardır: alış, satış, depolar arası transfer, üretime sarf ve iade. Bunlara fire ile sayım farkını ekleyin. Hepsinin bir belgesi ve bir sorumlusu olmalıdır.

Mal geldiği gün depoya alınıp faturası üç gün sonra kaydediliyorsa, o üç gün boyunca ekrandaki rakam yanlıştır. Çözüm, girişi faturaya değil **mal kabule** bağlamaktır; fatura gelince irsaliyeyle eşleştirilir.

## 3. Maliyeti doğru yürütün

Aynı ürünü farklı tarihlerde farklı fiyata alırsınız. Ağırlıklı ortalamada her alış, eldeki stokun birim maliyetini yeniden hesaplar:

| Hareket | Miktar | Birim fiyat | Tutar |
|---|---|---|---|
| İlk alış | 100 | 50,00 TL | 5.000 TL |
| İkinci alış | 50 | 62,00 TL | 3.100 TL |
| **Eldeki stok** | **150** | **54,00 TL** | **8.100 TL** |

Bu noktada 40 adet satarsanız satışın maliyeti 40 × 54 = 2.160 TL olur. Son alış fiyatı 62 TL olduğu için, satış fiyatını yalnız ortalamaya bakarak belirlemek de yanıltabilir: rafı yeniden doldurmanın bedeli artık 62 TL'dir.

## 4. Yeniden sipariş noktasını hesaplayın

"Bitince sipariş veririz" demek, tedarik süresi boyunca satış kaybetmek demektir. Basit bir hesap yeterlidir:

**Sipariş noktası = Günlük ortalama tüketim × Tedarik süresi + Emniyet stoku**

Günde 12 adet satılan, tedarikçiden 7 günde gelen ve 30 adet emniyet stoku tutulan bir üründe:

12 × 7 + 30 = **114 adet**

Stok 114'e indiğinde sipariş verilir. Mevsimlik ürünlerde günlük ortalamayı yılın tamamından değil, yaklaşan dönemden alın.

## 5. Yılda bir değil, sürekli sayın

Yıl sonunda bütün depoyu saymak farkı gösterir ama **nedenini** göstermez. Döngüsel sayımda her hafta az sayıda ürün sayılır; önemli olanlar daha sık.

Hangi ürünün önemli olduğunu ABC analizi söyler. Ürünler yıllık tutara göre sıralanır:

- **A grubu:** az sayıda ürün, tutarın büyük bölümü. Ayda bir sayın.
- **B grubu:** orta sıradakiler. Üç ayda bir sayın.
- **C grubu:** çok sayıda ürün, küçük tutar. Yılda bir ya da iki kez yeter.

Sıklıkları kendi işinize göre ayarlayın; önemli olan takvimin yazılı olmasıdır.

Fark çıktığında önce nedenini araştırın, sonra düzeltin. Tekdüzen hesap planında nedeni henüz bilinmeyen noksanlar 197, fazlalar 397 numaralı hesapta geçici olarak izlenir. Nedeni bulunmadan yapılan düzeltme, aynı farkın gelecek ay yeniden çıkmasına yol açar.

## Stok neden tutmaz? Hızlı kontrol listesi

- Aynı ürünün birden fazla kartı var mı?
- Transferde çıkış yazılıp giriş unutulmuş mu?
- İadeler doğru depoya dönmüş mü?
- Üretime çıkan malzeme gerçek miktarla mı, reçeteyle mi düşülüyor?
- Numune, fire ve iç kullanım kaydediliyor mu?
- Eksiye düşen ürün var mı? Eksi stok, girişi yazılmamış bir hareketin işaretidir.

## Excel'den ne zaman çıkmalı?

Tek depo, az ürün ve tek kullanıcı varsa Excel iş görür. İkinci depo açıldığında, iki kişi aynı dosyaya yazmaya başladığında ya da satış ile stok ayrı dosyalarda tutulduğunda bir programa geçme zamanı gelmiştir. Geçişte nelere dikkat edileceğini [Excel'den ERP'ye geçiş](/kaynaklar/excelden-erpye-gecis/) yazımızda topladık.

ADN ERP'nin çok depolu stok, fiyat ve vade takibini [toptan ticaret](/sektorler/toptan-ticaret/), mağaza ve depo düzenini [perakende](/sektorler/perakende/) sayfasında görebilirsiniz.

*Bu yazı genel bilgilendirme içindir; örnekteki rakamlar varsayımdır.*
