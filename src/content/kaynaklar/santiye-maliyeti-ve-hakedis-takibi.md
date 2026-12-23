---
baslik: Şantiye maliyeti ve hakediş takibi nasıl yapılır?
aciklama: Hakediş nasıl hesaplanır, şantiye maliyeti nasıl izlenir? Avans mahsubu, teminat kesintisi ve bütçe sapmasını tek bir proje örneğiyle anlatıyoruz.
kategori: Maliyet ve stok
yayin: 2026-12-23
okuma: 6
ilgili: uretim-maliyeti-nasil-hesaplanir, ozel-yazilim-ne-zaman-gerekir, erp-gecis-sureci
---

Hakediş, yüklenicinin belli bir tarihe kadar **tamamladığı işin bedelidir**. Dönem hakedişi, bugüne kadar yapılan işin toplamından önceki hakedişlerin çıkarılmasıyla bulunur:

**Bu dönem hakedişi = Kümülatif iş bedeli − Önceki hakedişler toplamı**

Hakediş size ne kadar **alacağınızı** söyler. Projenin kâr edip etmediğini görmek için yanına şantiyede ne **harcandığını** koymanız gerekir. Bu yazıda ikisini aynı örnek üzerinde birleştiriyoruz.

## Hakediş hesabı: örnek

Sözleşme bedeli 10.000.000 TL. İşveren işe başlarken %10 avans vermiş, sözleşmede her hakedişten %5 teminat kesintisi öngörülmüş. İşin %30'u tamamlandı, önceki hakedişlerin toplamı 2.200.000 TL.

| Satır | Hesap | Tutar |
|---|---|---|
| Kümülatif iş bedeli | 10.000.000 × %30 | 3.000.000 TL |
| Önceki hakedişler | | −2.200.000 TL |
| **Bu dönem hakedişi** | | **800.000 TL** |
| Avans mahsubu | 800.000 × %10 | −80.000 TL |
| Teminat kesintisi | 800.000 × %5 | −40.000 TL |
| **Vergilerden önce ödenecek** | | **680.000 TL** |

KDV, KDV tevkifatı, gelir ya da kurumlar vergisi stopajı ve damga vergisi bu tabloya dahil değildir. Oranlar ve uygulanıp uygulanmayacakları işin türüne, süresine ve işverenin kim olduğuna göre değişir; her sözleşme için mali müşavirinizle belirleyin.

Teminat kesintisi gider değildir. İş kabul edildiğinde geri alınacak bir **alacaktır** ve ayrı izlenmezse kolayca unutulur.

## Şantiye maliyetini neye göre izlemeli?

Maliyetin bir projeye yazılması yetmez; projenin **hangi işine** ait olduğu da bilinmelidir. Bunun için her projede kısa bir maliyet kodu listesi kullanılır:

- Malzeme (demir, beton, tesisat gibi alt başlıklarla)
- İşçilik ve puantaj
- Taşeron
- Makine ve yakıt
- Nakliye
- Şantiye genel gideri
- Merkezden dağıtılan genel gider

Kodları az tutun. Sahadaki ekip on beş koddan doğru olanı seçer; yüz elli koddan rastgele birini seçer.

## Bütçe sapmasını iş bitmeden görmek

Aynı projenin toplam maliyet bütçesi 8.500.000 TL olsun. İşin %30'u bittiğine göre bugüne kadar harcanmış olması beklenen tutar:

8.500.000 × %30 = **2.550.000 TL**

Gerçekleşen maliyet ise 2.780.000 TL. Fark:

2.780.000 − 2.550.000 = **230.000 TL aşım (yaklaşık %9)**

Bu karşılaştırmanın değeri zamanlamasındadır. Aynı oran sürerse proje sonunda aşım yaklaşık 767.000 TL'ye ulaşır. İşin %30'unda fark edilen sapma için taşeronla konuşulabilir, malzeme tüketimi incelenebilir; iş bittikten sonra yalnız kaydedilebilir.

Yalnız harcanan paraya bakmak yanıltır. "Bütçenin üçte birini harcadık" cümlesi, işin ne kadarının bittiğini söylemeden bir anlam taşımaz.

## Malzemede asıl kaçak nerede?

Şantiyeye gönderilen malzeme ile imalatta kullanılan malzeme aynı şey değildir. Üç rakamı ayrı izleyin:

1. **Gönderilen:** depo çıkışı ya da doğrudan şantiyeye teslim.
2. **Kullanılan:** yapılan imalatın gerektirdiği miktar.
3. **Sahada bekleyen:** sayımla doğrulanan miktar.

Gönderilen, diğer ikisinin toplamından fazlaysa fark ya fire ya kayıptır. Aylık kısa bir saha sayımı bu farkı iş bitmeden gösterir.

## Haftalık düzen önerisi

- **Her gün:** puantaj, yakıt, malzeme girişi ve taşeron ilerlemesi şantiyede kaydedilir.
- **Her hafta:** merkez, projeye bağlanmamış faturaları kapatır.
- **Her ay:** ilerleme yüzdesi, hakediş ve gerçekleşen maliyet aynı tabloda karşılaştırılır.

Bu düzen Excel ile de kurulabilir. Proje sayısı arttığında zorlaşan kısım, şantiyeden gelen veriyle muhasebedeki faturayı her ay elle birleştirmektir.

ADN ERP'de proje bütçesi, şantiye gideri, hakediş kaydı ve genel gider dağıtımının nasıl bir araya geldiğini [şantiye ve inşaat yönetimi](/sektorler/insaat/) sayfasında anlatıyoruz.

*Bu yazı genel bilgilendirme içindir; örnekteki rakamlar varsayımdır. Sözleşme ve vergi hükümleri için uzman görüşü alın.*
