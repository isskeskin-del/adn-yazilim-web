---
baslik: Muhasebe masasından ERP’ye: 13 yılda öğrendiklerim
aciklama: 13 yıllık muhasebe ve finans tecrübesiyle: stok neden tutmaz, kâr neden yanlış görünür, vade ve onay neden kaçar, ERP seçerken hangi sorular sorulmalı?
kategori: Karar rehberi
yazar: İsmail Keskin
yayin: 2026-12-22
ilgili: erp-ve-muhasebe-programi-farki, excelden-erpye-gecis, erp-gecis-sureci
---

Ben yazılıma muhasebe masasından geldim. 13 yıldır muhasebe ve finansın içindeyim. Bu süre boyunca satın alma, idari işler ve bilgi işlem desteği tarafında da çalıştım; inşaat, gıda, akaryakıt ve sağlık gibi birbirine pek benzemeyen sektörlerin kayıt düzenini içeriden gördüm.

Sektör değişiyor ama soru değişmiyor: **“Bu rakam doğru mu?”** ADN ERP’yi bu soruya daha kısa sürede cevap verebilmek için yapmaya başladık. Bu yazıda, yazılım almayı düşünen bir işletme sahibine ya da muhasebe sorumlusuna anlatmak istediğim dersleri topladım. Bir kısmı yazılımla ilgili; çoğu değil.

## 1. Muhasebede görülen hata çoğu zaman muhasebede doğmaz

Mizanda bir fark çıktığında ilk bakılan yer muhasebedir. Oysa muhasebe, zincirin son halkasıdır. Fark genellikle daha önce, kayda giren bilginin eksik ya da geç geldiği yerde oluşur:

- Mal depoya girmiş, irsaliyesi muhasebeye üç gün sonra ulaşmıştır.
- Tahsilat yapılmış, hangi faturaya karşılık alındığı yazılmamıştır.
- Fiyat telefonda değişmiş, siparişte eski hâliyle kalmıştır.
- Aynı tedarikçi iki ayrı kartla açılmış, borç ikiye bölünmüştür.

Bu yüzden yalnız muhasebe programını değiştirmek sorunu çözmeyebilir. Bilginin **doğduğu yerde ve bir kez** kaydedilmesi gerekir. ERP ile muhasebe programı arasındaki asıl fark da budur; ayrıntısını [ERP ile muhasebe programı arasındaki fark](/kaynaklar/erp-ve-muhasebe-programi-farki/) yazımızda anlattık.

## 2. Ciro kâr değildir; kâr da nakit değildir

Üç kavram günlük konuşmada birbirinin yerine kullanılır, ama üç ayrı soruya cevap verir:

| Kavram | Cevapladığı soru | Nereden izlenir? |
|---|---|---|
| Ciro | Ne kadar sattık? | Satış faturaları |
| Kâr | Sattığımızdan ne kazandık? | Satış eksi maliyet ve giderler |
| Nakit | Bugün ödeme yapabilir miyiz? | Kasa, banka ve vadeler |

Basit bir örnek: 70.000 TL’ye aldığınız malı 100.000 TL’ye sattınız. Tedarikçiye 30 gün sonra ödeme yapacaksınız, müşteriye ise 90 gün vade verdiniz. Kâğıt üzerinde 30.000 TL brüt kârınız var. Ama 30. gün 70.000 TL ödeyecek, müşterinin parasını 90. gün alacaksınız. Aradaki **60 günü sizin finanse etmeniz gerekir.** Satış büyüdükçe bu boşluk da büyür; kârlı bir işletme bu yüzden nakit sıkıntısına düşebilir.

Yöneticinin önünde bu nedenle iki ayrı ekran olmalıdır: biri kârlılığı, diğeri önümüzdeki haftaların nakit akışını göstermeli. ADN ERP’de 13 haftalık nakit akışı tahmini bu düşünceyle yer alıyor: açık faturaların, çeklerin ve kredi taksitlerinin vadesinden, hangi hafta ne girip ne çıkacağını hesaplıyor.

## 3. Maliyeti yanlış bilen, kârını da yanlış bilir

Fiyatların sık değiştiği dönemlerde en pahalı alışkanlık, maliyeti eski alış fiyatıyla düşünmektir. Küçük bir hesap yapalım (KDV hariç):

- İlk alış: 100 kg, kilosu 50 TL
- İkinci alış: 100 kg, kilosu 60 TL
- Satış: 120 kg, kilosu 70 TL

Satış tutarı 8.400 TL’dir. Maliyeti nasıl hesapladığınıza göre sonuç değişir:

| Maliyet varsayımı | Satılan malın maliyeti | Brüt kâr |
|---|---|---|
| Eski fiyat (50 TL) | 6.000 TL | 2.400 TL |
| Ağırlıklı ortalama (55 TL) | 6.600 TL | 1.800 TL |

Tek bir satışta kâr 600 TL fazla görünüyor; yani gerçekte olduğundan üçte bir daha yüksek. Bunu yüzlerce kaleme yaydığınızda, zarar ettiren bir ürünü aylarca kârlı sanmanız mümkündür.

Üretim yapıyorsanız tablo daha da karışır. Reçetedeki miktar ile gerçekte harcanan miktar arasındaki fark, yani **fire**, ayrı izlenmezse maliyetin içinde kaybolur. Gıdada gramaj, inşaatta malzeme sarfı aynı sorunun iki farklı görünümüdür.

## 4. Stok, sayım günü değil her gün tutmalı

Yılda bir sayım yapıp farkı düzeltmek, sorunu çözmez; yalnız üzerini kapatır. Asıl soru farkın ne kadar olduğu değil, **nereden geldiğidir**. Sık görülen kaynaklar:

1. Çıkış kaydı açılmadan depodan mal verilmesi
2. Birim karmaşası: koli alınıp adet satılması, kilogram alınıp porsiyon tüketilmesi
3. İadelerin yalnız cari hesaba işlenip stoğa işlenmemesi
4. Fire ve numune çıkışlarının hiç yazılmaması

Pratik önerim, bütün depoyu yılda bir saymak yerine değeri yüksek kalemleri daha sık saymaktır. Stok değerinin büyük bölümü genellikle az sayıda üründe toplanır; ABC analizi tam olarak bu ürünleri bulmaya yarar. Fark küçükken ve hatırlanabilir durumdayken nedeni bulunur; on iki ay sonra yalnızca tahmin edilir.

## 5. Cari mutabakat ertelendikçe pahalılaşır

Bir müşterinin bakiyesi sizde 52.000 TL, onda 47.000 TL görünüyorsa fark tek bir belgeden kaynaklanabilir. Bir ay sonra bakarsanız on belgeyi, bir yıl sonra bakarsanız yüzlerce belgeyi karşılaştırırsınız. Üstelik o tarihte işlemi yapan kişi artık orada olmayabilir.

Düzenli mutabakat için üç alışkanlık yeterlidir:

- **Tahsilatı faturaya bağlayın.** “Hesaba mahsuben” yazılıp bırakılan her tahsilat, ileride bir araştırma konusudur.
- **Vadeyi karta değil belgeye yazın.** Müşterinin genel vadesi değişse de kesilmiş faturanın vadesi bellidir.
- **Geciken alacağa gün sayısıyla bakın.** Toplam alacağın büyüklüğü tek başına bir şey anlatmaz; ne kadarının kaç gün geciktiği anlatır.

Banka tarafında da aynı kural geçerlidir. Ekstre ile kayıtlar düzenli karşılaştırılmazsa işlenmemiş masraflar, iki kez girilmiş ödemeler ve tarihi kaymış havaleler birikir.

## 6. Excel iyi bir araç, kötü bir hafızadır

Excel’e karşı değilim. Hızlı bir analiz ya da tek seferlik bir hesap için ondan pratik araç azdır. Sorun, Excel’in işletmenin **resmî hafızasına** dönüşmesidir. O noktada şu soruların cevabı kaybolur:

- Hangi dosya güncel: “son”, “son2”, yoksa “son_düzeltilmiş” mi?
- Bu hücreyi kim, ne zaman değiştirdi?
- Formül bozulduysa ne zamandan beri bozuk?
- Dosyayı hazırlayan kişi izindeyse raporu kim çıkaracak?

Son soru en önemlisidir. Bir rapor yalnız bir kişinin bilgisayarında ve bilgisinde yaşıyorsa, o rapor işletmenin değil o kişinindir. Taşımaya karar verdiğinizde nereden başlayacağınızı [Excel’den ERP’ye geçiş](/kaynaklar/excelden-erpye-gecis/) yazımızda adım adım bulabilirsiniz.

## 7. Onay, güvensizlik değil düzendir

Küçük bir ekipte “biz birbirimize güveniyoruz” cümlesi doğaldır. Ama onay düzeni kimseyi suçlamak için kurulmaz; aksine, işi yapanı korur. Satın alma talebini açanla onaylayan, ödemeyi hazırlayanla gönderen ayrı kişiler olduğunda, bir hata çıktığında tartışma “kim yaptı?” değil “hangi adımda kaçtı?” olur.

İyi bir onay düzeni kısa ve yazılıdır:

1. Hangi tutarın üstü onay gerektirir?
2. Kim onaylar, o yoksa kim onaylar?
3. Onaydan sonra belge değişebilir mi?

Üçüncü soru çoğu zaman unutulur. Onaylanmış bir belgenin sessizce değiştirilebildiği bir sistemde onayın anlamı kalmaz. ADN ERP’de onaylı fişlerin silinmemesi, düzeltme kaydıyla netlenmesi bu yüzdendir.

## 8. Düzeltme yapılabilmeli, ama iz bırakmalı

Muhasebeci hata yapabilir; iyi sistem bunu kabul eder. Kötü olan hata değil, **izsiz düzeltmedir.** Geçen ayın raporunu bugün yeniden aldığınızda farklı bir rakam çıkıyorsa ve kimse nedenini söyleyemiyorsa, o sistemdeki hiçbir rapora güvenemezsiniz.

Bir programda şunları arayın:

- **Dönem kilidi:** Kapanan aya kayıt girilmesi engellenebiliyor mu?
- **Ters kayıt:** Düzeltme, eski kaydı silmeden mi yapılıyor?
- **Denetim izi:** Kimin, neyi, ne zaman değiştirdiği görülebiliyor mu?

Bu üçü gösterişli özellikler değildir ve sunumlarda pek anlatılmaz. Ama yıl sonunda size en çok zaman kazandıracak olanlar bunlardır.

## 9. Ay sonu kapanışı bir gün değil, bir listedir

Ay sonunun yoğun geçmesi kaçınılmaz görünür; oysa yoğunluğun bir kısmı, ay içinde yapılabilecek işlerin son güne kalmasındandır. Kapanışı kişinin hafızasından çıkarıp listeye dökmek, tek başına büyük fark yaratır. Başlangıç için kullanabileceğiniz bir liste:

1. Kasa sayımı kayıtla karşılaştırıldı.
2. Banka hesaplarının ekstre bakiyeleri kayıtla eşleşti.
3. Faturası gelmemiş irsaliyeler listelendi.
4. Negatif stok kalmadı.
5. Büyük carilerle mutabakat yapıldı.
6. Çek ve senetlerin vadeleri kontrol edildi.
7. Tekrarlayan giderler (kira, abonelik, sigorta) işlendi.
8. Personel giderleri muhasebeye aktarıldı.
9. Mizan ile alt hesaplar (cari, stok, kasa, banka) karşılaştırıldı.
10. Dönem kilitlendi.

Her maddenin yanına bir sorumlu ve bir gün yazın. İkinci ay, hangi maddenin sürekli geciktiğini göreceksiniz. Yazılımla çözülecek asıl yer çoğunlukla orasıdır. Beyan ve bildirim yükümlülükleriniz için takvimi mali müşavirinizle ayrıca netleştirin.

## 10. Program seçerken gösterilene değil, sorduğunuza bakın

Demo sunumları her zaman iyi giden senaryoyu gösterir. Siz kötü giden senaryoyu sorun. Masanın muhasebe tarafında oturan biri olarak ben şu soruları sorardım:

- Yanlış kesilmiş ve onaylanmış bir faturayı şimdi, önümde düzeltir misiniz?
- Bu mizandaki rakamdan, onu oluşturan belgeye kadar inebilir miyim?
- Kapanmış bir döneme kayıt girmeye çalışırsam ne olur?
- Depo görevlisi alış fiyatlarını görebilir mi, bunu kapatabilir miyim?
- Verimi dışarı alabilir miyim; hangi biçimde?
- Program neyi **yapmıyor**?

Son soruya verilen cevap, firma hakkında en çok şey anlatan cevaptır. Biz ADN ERP’de her modülün durumunu [modül listesinde](/urunler/adn-erp/moduller/) açıkça yazıyoruz. Örneğin bankalarla canlı bağlantımız yok, hareketler dosyayla alınıyor; e-Fatura gönderimi için de yetkili bir özel entegratörle anlaşmanız gerekiyor. Bunu satıştan sonra değil, önce bilmelisiniz.

## Hemen yazılım almalı mısınız?

Belki hayır. Yukarıdaki on maddenin çoğu, bugün elinizdeki araçlarla da başlatılabilir. Benim önerdiğim sıra şu:

1. **Bir hafta:** Aynı bilginin kaç yere girildiğini yazın.
2. **Bir ay sonu:** Kapanış listesini kullanın, geciken maddeleri işaretleyin.
3. **Sonra karar:** Gecikmelerin nedeni kişiler arası bilgi taşımaksa, yazılımı konuşma zamanı gelmiştir.

Stoklu çalışmıyor, az sayıda belge kesiyor ve rakamlarınızı zamanında alıyorsanız, mevcut muhasebe programınız yeterli olabilir. Bunu da açıkça söyleriz.

## Kısa özet

- Hatayı mizanda değil, bilginin doğduğu yerde arayın.
- Ciroyu, kârı ve nakdi ayrı ayrı izleyin.
- Maliyeti güncel alışlarla hesaplayın, fireyi ayrı görün.
- Mutabakatı ve sayımı küçük parçalara bölüp sıklaştırın.
- Onay, dönem kilidi ve denetim izi olmayan sistemde rapora güvenmeyin.
- Satıcıya programın neyi yapmadığını sorun.

Kendi işletmenizde hangi maddenin takıldığını konuşmak isterseniz [bize yazın](/iletisim/) ya da [ADN ERP demosu isteyin](/adn-erp-demo/). Sohbete ekran göstererek değil, ay sonunuzun nasıl geçtiğini sorarak başlarız.

*Bu yazı genel bilgilendirme amaçlıdır; işletmenize özel vergi ve muhasebe kararları için mali müşavirinize danışın.*
