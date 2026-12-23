---
baslik: Üretim maliyeti nasıl hesaplanır? Adım adım örnek
aciklama: Üretim maliyeti nasıl hesaplanır? Hammadde, işçilik, genel üretim gideri ve fireyi 1.000 adetlik bir parti üzerinde adım adım, rakamlarla gösteriyoruz.
kategori: Maliyet ve stok
yayin: 2026-12-23
okuma: 6
ilgili: stok-takibi-nasil-yapilir, erp-nedir, excelden-erpye-gecis
---

Üretim maliyeti, bir partiyi üretmek için harcanan **direkt hammadde, direkt işçilik ve genel üretim giderinin** toplamıdır. Birim maliyet ise bu toplamın üretilen **sağlam** ürün sayısına bölünmesiyle bulunur:

**Birim üretim maliyeti = (Hammadde + İşçilik + Genel üretim gideri) ÷ Sağlam ürün adedi**

Formül kısadır; zor olan, üç kalemi doğru toplamaktır. Aşağıda uydurma ama gerçekçi rakamlarla bir partiyi baştan sona hesaplıyoruz.

## Maliyeti oluşturan üç kalem

- **Direkt hammadde ve malzeme:** ürünün içine giren, partiye doğrudan yazılabilen malzeme. Ambalaj da çoğu üründe buradadır.
- **Direkt işçilik:** o parti üzerinde çalışılan sürenin, işverene toplam maliyetiyle (yalnız net ücretle değil) çarpımı.
- **Genel üretim gideri:** elektrik, bakım, amortisman, üretim şefinin ücreti gibi, üretim için yapılan ama tek bir ürüne doğrudan yazılamayan giderler.

Pazarlama, satış ve genel yönetim giderleri üretim maliyetine girmez; dönem gideridir. İndirebildiğiniz KDV de maliyetin parçası değildir.

## Örnek: 1.000 adetlik parti

Reçeteye göre bir üründe 0,50 kg hammadde var, kilosu 80 TL. Adet başına 3 TL ambalaj kullanılıyor.

### 1. Hammadde: reçete değil, gerçek tüketim

Reçete 1.000 adet için 500 kg der. Depodan çıkan miktar ise 520 kg'dır; 20 kg ayar ve kesim kaybına gitmiştir.

- Hammadde: 520 kg × 80 TL = **41.600 TL**
- Ambalaj: 1.000 × 3 TL = **3.000 TL**

### 2. İşçilik: süre × saat maliyeti

Partide toplam 60 saat çalışıldı. İşçiliğin saatlik işveren maliyeti 250 TL.

- İşçilik: 60 × 250 TL = **15.000 TL**

### 3. Genel üretim gideri: bir dağıtım ölçüsü seçin

Aylık genel üretim gideri 300.000 TL, aynı ayda çalışılan makine süresi 1.500 saat. Saat başına yük 300.000 ÷ 1.500 = 200 TL eder. Bu parti makinede 40 saat kaldı.

- Genel üretim gideri: 40 × 200 TL = **8.000 TL**

### 4. Toplam ve birim maliyet

| Kalem | Tutar |
|---|---|
| Hammadde | 41.600 TL |
| Ambalaj | 3.000 TL |
| İşçilik | 15.000 TL |
| Genel üretim gideri | 8.000 TL |
| **Toplam** | **67.600 TL** |

1.000 adedin 20'si kalite kontrolden geçemedi. Satılabilir ürün 980 adet:

**67.600 ÷ 980 = 68,98 TL**

Toplam 1.000'e bölünseydi 67,60 TL çıkacaktı. Aradaki 1,38 TL küçük görünür; ayda 50.000 adet üreten bir işletmede ise yaklaşık 69.000 TL'dir.

## Yalnız reçeteye bakarsanız ne olur?

Aynı ürünün reçete maliyeti 0,50 × 80 + 3 = **43 TL** görünür. Satış fiyatını bu rakama göre belirleyen bir işletme, gerçek maliyetin 26 TL altında bir tabandan yola çıkmış olur. Üretimde "satıyoruz ama kazanmıyoruz" cümlesinin arkasında çoğu zaman bu fark vardır.

## Hangi dağıtım ölçüsü doğru?

Tek bir doğru yoktur; ölçü, gideri asıl neyin doğurduğuna bakılarak seçilir:

- Makine ağırlıklı üretimde **makine saati**,
- El emeği ağırlıklı işte **işçilik saati**,
- Birbirine çok benzeyen ürünlerde **üretim miktarı**.

Önemli olan, ölçüyü yazılı hâle getirmek ve her ay aynı kuralı uygulamaktır. Kural her ay değişirse ürünlerin maliyetini birbiriyle karşılaştıramazsınız.

Üretimin çok düştüğü bir ayda sabit giderlerin tamamını az sayıda ürüne yüklemek de birim maliyeti yapay biçimde şişirir. Stok değerlemesinde bu durum için normal kapasite esas alınır; uygulamayı mali müşavirinizle birlikte belirleyin.

## Muhasebede karşılığı

Tekdüzen hesap planında 7/A seçeneğini kullanan bir işletmede kalemler şu hesaplarda toplanır:

- 710 Direkt ilk madde ve malzeme giderleri
- 720 Direkt işçilik giderleri
- 730 Genel üretim giderleri

Üretim sürerken maliyet 151 Yarı mamuller, tamamlanınca 152 Mamuller hesabında izlenir. Ürün satıldığında maliyeti 620 Satılan mamuller maliyeti hesabına geçer.

## En sık yapılan beş hata

1. **Fireyi yazmamak.** Kayıp, stok sayımında fark olarak ortaya çıkar; hangi partide oluştuğu artık bulunamaz.
2. **Eski alış fiyatını kullanmak.** Reçete bir kez hesaplanıp bırakılır, hammaddeye gelen zam maliyete yansımaz.
3. **İşçiliği net ücretle hesaplamak.** İşveren payları ve yan haklar dışarıda kalır.
4. **Genel gideri hiç dağıtmamak.** Bütün ürünler olduğundan kârlı görünür.
5. **Üretilen adede bölmek.** Hatalı ürün satılmaz; maliyetini sağlam ürünler taşır.

## Excel ne zaman yetmez?

Birkaç ürün ve ayda birkaç parti için iyi kurulmuş bir tablo yeterlidir. Ürün sayısı arttığında sorun formül değil **veri** olur: tüketim depoda, süre atölyede, fatura muhasebededir. Bu üçü aynı üretim emrine bağlanmadıkça maliyet ay sonunda tahminle çıkar.

Üretim emri, gerçek sarf, fire ve maliyet kapanışının tek zincirde nasıl yürüdüğünü [üretim takip sayfamızda](/sektorler/uretim/), gramaj ve porsiyonla çalışan işletmeler için [gıda üretimi sayfamızda](/sektorler/gida-uretim/) anlatıyoruz.

*Bu yazı genel bilgilendirme içindir; örnekteki rakamlar varsayımdır. Kendi maliyet yönteminizi mali müşavirinizle belirleyin.*
