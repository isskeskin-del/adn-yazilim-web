import type { EkranAdi } from "@/components/Ekran";
import type { SoruCevap } from "@/components/Sss";

export type Sektor = {
  slug: string;
  ad: string;
  h1: string;           // aranan ifade: anahtar kelime haritasındaki birincil kelime
  okumalar: string[];   // Kaynak Merkezi makaleleri (yayında olmayan kendiliğinden atlanır)
  ozet: string;
  metaBaslik: string;
  metaAciklama: string;
  giris: string;
  sorunlar: { baslik: string; metin: string }[];
  akis: { ad: string; not: string }[];
  moduller: string[]; // erp.ts MODULLER.kod
  yetenekler?: string[]; // erp.ts ONE_CIKAN_YETENEKLER.ad
  hizmetler: string[];
  ekran: EkranAdi;
  sss: SoruCevap[];
};

export const SEKTORLER: Sektor[] = [
  {
    slug: "uretim",
    ad: "Üretim",
    h1: "Üretim takip programı",
    okumalar: ["uretim-maliyeti-nasil-hesaplanir", "stok-takibi-nasil-yapilir", "erp-nedir"],
    ozet: "Reçeteden maliyete: üretim emri, sarf, fire ve maliyet kapanışı tek zincirde.",
    metaBaslik: "Üretim Takip Programı: Reçete, MRP, Maliyet",
    metaAciklama: "Üretim takip programı ADN ERP ile reçete, üretim emri, malzeme ihtiyaç planlaması (MRP), fire, kalite ve gerçek birim maliyet tek zincirde.",
    giris: "Üretimde kârı belirleyen rakam çoğu zaman ay sonunda ortaya çıkar: reçetede yazan ile gerçekte tüketilen arasındaki fark. Bu farkı ay sonunda değil, üretim emri kapanırken görmek gerekir.",
    sorunlar: [
      { baslik: "Reçete ile gerçek tüketim ayrışıyor", metin: "Reçetede 10 kg görünen hammadde sahada 11 kg harcanıyor; fark fire mi, ölçü hatası mı, kayıt eksikliği mi bilinmiyor." },
      { baslik: "Maliyet ay sonunda, tahminle hesaplanıyor", metin: "İşçilik, makine saati ve genel giderler ürüne dağıtılamadığı için birim maliyet Excel'de, varsayımla çıkarılıyor." },
      { baslik: "Malzeme ihtiyacı son anda fark ediliyor", metin: "Sipariş, stok ve reçete birlikte okunmadığı için eksik malzeme üretim başlarken ortaya çıkıyor." },
      { baslik: "Kalite kayıtları ayrı yaşıyor", metin: "Girdi ve son ürün kontrolleri kâğıtta kalıyor; uygunsuzluğun hangi partiye ve tedarikçiye ait olduğu izlenemiyor." },
    ],
    akis: [
      { ad: "Sipariş", not: "Müşteri siparişi ya da stok hedefi" },
      { ad: "MRP", not: "Reçete × miktar − stok = ihtiyaç; satın alma önerisi" },
      { ad: "Üretim emri", not: "Malzeme çıkışı, işçilik, makine saati" },
      { ad: "Fire ve kalite", not: "Gerçek tüketim, uygunsuzluk kaydı" },
      { ad: "Maliyet kapanışı", not: "Gerçek birim maliyet, muhasebe kaydı" },
    ],
    moduller: ["RECETE_BOM", "MRP_PLANLAMA", "URETIM_YONETIMI", "MALIYET_MUHASEBESI", "KALITE_KONTROL", "STOK_YONETIMI", "SATINALMA"],
    yetenekler: ["Reçete Stüdyosu", "Sektöre göre üretim ekranları"],
    hizmetler: ["ozel-yazilim-gelistirme", "is-surecleri-otomasyonu", "veri-analitigi"],
    ekran: "stok",
    sss: [
      { soru: "Fason üretim takip edilebilir mi?", cevap: "Fasona gönderilen malzeme depo transferi ve üretim emriyle izlenebilir. Fason sürecinizin ayrıntısına göre ek ekran ya da rapor gerekip gerekmediğini demo görüşmesinde birlikte değerlendiririz." },
      { soru: "Makinelerden otomatik veri alınabilir mi?", cevap: "ADN ERP'de makine saati kaydı vardır; makineden otomatik veri toplama hazır değildir ve makinenin veri verme imkânına göre ayrı bir entegrasyon projesi gerektirir." },
    ],
  },
  {
    slug: "gida-uretim",
    ad: "Gıda üretimi",
    h1: "Gıda üretim ve reçete maliyet programı",
    okumalar: ["uretim-maliyeti-nasil-hesaplanir", "stok-takibi-nasil-yapilir", "excelden-erpye-gecis"],
    ozet: "Gramaj, porsiyon ve fire; reçete maliyeti gerçek alış fiyatıyla.",
    metaBaslik: "Gıda Üretim Programı: Reçete Maliyeti, Fire",
    metaAciklama: "Gıda üretimi ve toplu yemek işletmeleri için üretim programı: gramaj bazlı reçete, güncel alış fiyatıyla porsiyon maliyeti, fire ve stok takibi.",
    giris: "Gıdada marj ince, fiyat hareketli. Bir hafta içinde yağın ya da etin fiyatı değiştiğinde, satış fiyatına dokunmadan önce porsiyon maliyetinin ne olduğunu bilmek gerekir.",
    sorunlar: [
      { baslik: "Alış fiyatı değişiyor, reçete maliyeti eski kalıyor", metin: "Reçete maliyeti bir kez hesaplanıp bırakılıyor; son alış fiyatlarıyla güncellenmediği için kâr marjı fark edilmeden eriyor." },
      { baslik: "Gramaj ve birim karmaşası", metin: "Kiloyla alınan, gramla reçeteye giren, adetle satılan ürünlerde birim çevirisi hatası doğrudan maliyete yansıyor." },
      { baslik: "Fire görünmüyor", metin: "Ayıklama, pişirme ve artan yemek kayıpları kayda geçmediği için gerçek tüketim stok sayımında sürpriz olarak çıkıyor." },
    ],
    akis: [
      { ad: "Alış", not: "Fatura satırları, güncel birim fiyat" },
      { ad: "Reçete", not: "Gramaj, birim seti, porsiyon" },
      { ad: "Üretim / servis", not: "Planlanan porsiyon, gerçek tüketim" },
      { ad: "Fire", not: "Ayıklama, pişirme, artan" },
      { ad: "Maliyet ve fiyat analizi", not: "Porsiyon maliyeti, fiyat endeksi" },
    ],
    moduller: ["RECETE_BOM", "STOK_YONETIMI", "SATINALMA", "URETIM_YONETIMI", "MALIYET_MUHASEBESI", "RAPORLAMA_ANALITIK"],
    yetenekler: ["Reçete Stüdyosu", "Sektöre göre üretim ekranları"],
    hizmetler: ["veri-analitigi", "yapay-zeka-cozumleri", "veri-aktarimi"],
    ekran: "parti-emirleri",
    sss: [
      { soru: "Lot ve son kullanma tarihi takibi var mı?", cevap: "Fiş satırlarında lot/seri bilgisi tutulabilir. Son kullanma tarihine göre uyarı ve raporlama ihtiyacınızı sizin ürün ve akışınız üzerinden demo görüşmesinde gösteririz; karşılanmayan bir kısım varsa açıkça söyleriz." },
      { soru: "Toplu yemek (catering) işletmeleri için uygun mu?", cevap: "Reçete, porsiyon ve maliyet tarafı uygundur; insan kaynakları modülünde toplu yemek iş gücü planlamasına yönelik kayıtlar da bulunur." },
    ],
  },
  {
    slug: "toptan-ticaret",
    ad: "Toptan ticaret",
    h1: "Toptan ticaret ve stok takip programı",
    okumalar: ["stok-takibi-nasil-yapilir", "erp-ve-muhasebe-programi-farki", "excelden-erpye-gecis"],
    ozet: "Çok depolu stok, müşteriye özel fiyat, vade ve risk takibi.",
    metaBaslik: "Toptan Ticaret Programı: Stok, Fiyat, Vade",
    metaAciklama: "Toptancı ve distribütörler için toptan ticaret programı: çok depolu stok takibi, müşteriye özel fiyat, vade ve risk takibi, alış fiyatı analizi.",
    giris: "Toptan ticarette kâr, binlerce küçük karardan oluşur: hangi müşteriye hangi fiyat, hangi vade, ne kadar risk. Bu kararlar kişilerin hafızasında değil sistemde durmalıdır.",
    sorunlar: [
      { baslik: "Fiyat kişiye göre değişiyor", metin: "Müşteriye özel iskonto ve fiyatlar temsilcinin defterinde; aynı ürün iki müşteriye farklı kurallarla satılıyor." },
      { baslik: "Vade ve risk geç fark ediliyor", metin: "Vadesi geçen alacak, yeni sipariş kesildikten sonra görülüyor." },
      { baslik: "Depolar arası stok belirsiz", metin: "Ürün başka depoda var ama görünmüyor; transferler kayda geç giriyor." },
      { baslik: "Alış fiyatı artışı satışa yansımıyor", metin: "Tedarikçi zammı fark edilmeden eski fiyattan satış sürüyor." },
    ],
    akis: [
      { ad: "Sipariş", not: "Müşteriye özel fiyat" },
      { ad: "Depo", not: "Toplama, paketleme, transfer" },
      { ad: "Sevk ve fatura", not: "İrsaliye, fatura" },
      { ad: "Tahsilat", not: "Vade, yaşlandırma, çek/senet" },
      { ad: "Analiz", not: "Kârlılık, fiyat endeksi" },
    ],
    moduller: ["SATIS_FATURALAMA", "CARI", "STOK_YONETIMI", "DEPO_YONETIMI", "CEK_SENET", "KASA_BANKA", "RAPORLAMA_ANALITIK"],
    hizmetler: ["yazilim-entegrasyonu", "veri-aktarimi", "veri-analitigi"],
    ekran: "vade-takibi",
    sss: [
      { soru: "Pazaryeri ya da B2B portal bağlantısı var mı?", cevap: "Hazır bir pazaryeri bağlantısı yoktur. ADN ERP'nin yerel API'si ve imzalı webhook altyapısı üzerinden, ihtiyacınıza özel bir entegrasyon projesiyle kurulabilir." },
      { soru: "Satış temsilcisi bazında rapor alınabilir mi?", cevap: "Satışlar temsilciye bağlanabilir ve temsilci bazında raporlanabilir. Temsilci analizinde satış, hedef ve önceki döneme göre değişim birlikte görülür." },
    ],
  },
  {
    slug: "perakende",
    ad: "Perakende",
    h1: "Perakende stok ve tedarik programı",
    okumalar: ["stok-takibi-nasil-yapilir", "excelden-erpye-gecis", "erp-ve-muhasebe-programi-farki"],
    ozet: "Mağaza ve depo stoku, ürün kartı düzeni, tedarik.",
    metaBaslik: "Perakende Stok Takip ve Tedarik Programı",
    metaAciklama: "Mağazalı perakende işletmeleri için stok takip programı: ürün kartları, mağaza ve depo stoku, tedarik, ABC analizi ve fiyat değişimi takibi (arka ofis).",
    giris: "Perakendede kasadaki satış hızlıdır; arka ofis yavaş kalırsa raf boşalır ya da depo şişer. Stok, tedarik ve fiyatın tek yerde görülmesi gerekir.",
    sorunlar: [
      { baslik: "Mağaza ve depo stoku senkron değil", metin: "Hangi mağazada ne kadar kaldığı gün sonunda bile kesin bilinmiyor." },
      { baslik: "Ürün kartı karmaşası", metin: "Aynı ürün farklı barkod ve adlarla açılıyor; raporlar bölünüyor." },
      { baslik: "Sipariş miktarı tahminle", metin: "Satış hızı ve minimum stok birlikte okunmadığı için sipariş deneyime göre veriliyor." },
    ],
    akis: [
      { ad: "Ürün kartı", not: "Barkod, birim, fiyat" },
      { ad: "Tedarik", not: "Talep, sipariş, mal kabul" },
      { ad: "Mağaza / depo", not: "Transfer, sayım" },
      { ad: "Satış verisi", not: "Kasa sisteminden aktarım" },
      { ad: "Analiz", not: "ABC, devir hızı" },
    ],
    moduller: ["STOK_YONETIMI", "DEPO_YONETIMI", "SATINALMA", "SATIS_FATURALAMA", "RAPORLAMA_ANALITIK"],
    hizmetler: ["yazilim-entegrasyonu", "web-uygulama-gelistirme", "veri-analitigi"],
    ekran: "abc-analizi",
    sss: [
      { soru: "ADN ERP kasa (POS) yazılımı mı?", cevap: "Hayır. ADN ERP arka ofis yazılımıdır; kasa/POS işlevi içermez. Kullandığınız kasa sistemiyle satış verisinin aktarılması entegrasyon projesi olarak planlanır." },
      { soru: "Barkod kullanılabiliyor mu?", cevap: "Ürün kartlarında barkod alanı bulunur. Etiket yazıcısı ve okuyucu kullanımını cihaz modelinize göre kurulumda birlikte deneriz." },
    ],
  },
  {
    slug: "insaat",
    ad: "İnşaat",
    h1: "Şantiye ve inşaat yönetim programı",
    okumalar: ["santiye-maliyeti-ve-hakedis-takibi", "stok-takibi-nasil-yapilir", "muhasebe-masasindan-erpye"],
    ozet: "Proje ve şantiye bazında maliyet, hakediş ve malzeme tüketimi.",
    metaBaslik: "Şantiye Yönetim Programı: Hakediş, Maliyet",
    metaAciklama: "İnşaat firmaları için şantiye yönetim programı: proje bazında maliyet, hakediş takibi, malzeme tüketimi ve genel giderin projelere dağıtımı.",
    giris: "İnşaatta bir projenin kâr ettiği çoğu zaman proje bittikten aylar sonra anlaşılır. Malzeme, makine, yakıt, nakliye ve işçilik her gün şantiyede harcanır; maliyetin de o gün projeye yazılması gerekir.",
    sorunlar: [
      { baslik: "Maliyet projeye geç yazılıyor", metin: "Fatura merkeze geldiğinde hangi projeye ait olduğu belirsiz; maliyet ay sonunda dağıtılıyor." },
      { baslik: "Şantiye stoku görünmüyor", metin: "Şantiyeye gönderilen malzemenin ne kadarının kullanıldığı, ne kadarının sahada beklediği bilinmiyor." },
      { baslik: "Hakediş ve maliyet ayrı dosyalarda", metin: "Hakediş Excel'de, maliyet muhasebede; proje kârlılığı iki dosyanın elle birleştirilmesine kalıyor." },
      { baslik: "Genel gider dağıtılmıyor", metin: "Merkez giderleri projelere yüklenmediği için projeler olduğundan kârlı görünüyor." },
    ],
    akis: [
      { ad: "Proje", not: "Bütçe, maliyet kodları" },
      { ad: "Şantiye", not: "Malzeme, yakıt, makine, puantaj" },
      { ad: "Hakediş", not: "İlerleme ve tahakkuk" },
      { ad: "Genel gider", not: "Projelere dağıtım" },
      { ad: "Proje sonucu", not: "Kârlılık, nakit akışı" },
    ],
    moduller: ["PROJE_YONETIMI", "SANTIYE_YONETIMI", "STOK_YONETIMI", "SATINALMA", "GENEL_MUHASEBE", "INSAN_KAYNAKLARI"],
    yetenekler: ["Filo ve Makine Yönetimi"],
    hizmetler: ["veri-aktarimi", "is-surecleri-otomasyonu", "ozel-yazilim-gelistirme"],
    ekran: "nakit-akisi",
    sss: [
      { soru: "Şantiye şefleri sistemi kullanabilir mi?", cevap: "Rol ve yetki yapısıyla şantiye ekibine yalnız ilgili ekranlar açılabilir. Şantiye Şefi ve İnşaat Mühendisi rolleri hazır gelir; şantiye günlüğü, puantaj, yakıt ve nakliye kayıtları bu ekranlardan tutulur." },
      { soru: "Kamu ihale hakediş formatları destekleniyor mu?", cevap: "Hakediş kaydı ve takibi vardır. Belirli bir resmî formatta çıktı ihtiyacınızı örnek belgeyle birlikte değerlendirmemiz gerekir; mevcut çıktı karşılamıyorsa bunu açıkça söyleriz." },
    ],
  },
  {
    slug: "filo-is-makinesi",
    ad: "Filo ve iş makinesi",
    h1: "Filo ve iş makinesi takip programı",
    okumalar: ["santiye-maliyeti-ve-hakedis-takibi", "muhasebe-masasindan-erpye"],
    ozet: "Yakıt, bakım, puantaj ve kira: her aracın ve makinenin kazancı ayrı ayrı.",
    metaBaslik: "Filo ve İş Makinesi Takip Programı: Yakıt",
    metaAciklama: "Araç ve iş makineleri için takip programı: yakıt incelemesi, bakım ve arıza, evrak takvimi, puantaj, kira hakedişi ve makine bazında kârlılık.",
    giris: "Bir makinenin çok çalışması, kazandırdığı anlamına gelmez. Yakıtı, tamiri, bekleme saati ve faturaya dönmeyen çalışması aynı yerde görünmediğinde zarar eden makine kendini belli etmez.",
    sorunlar: [
      { baslik: "Yakıt fişi var, sorusu yok", metin: "Aynı gün iki kez dolan ya da araç hiç hareket etmemişken yapılan dolum, fişler tek tek bakılmadıkça fark edilmiyor." },
      { baslik: "Hangi makine kazandırıyor bilinmiyor", metin: "Kira geliri faturada, yakıt ve tamir gideri başka dosyada; makine başına kâr hiçbir yerde yazmıyor." },
      { baslik: "Çalışma faturaya dönmüyor", metin: "Sahada tutulan saat ile kesilen fatura karşılaştırılmadığı için faturalanmamış çalışma gözden kaçıyor." },
      { baslik: "Muayene ve sigorta son gün hatırlanıyor", metin: "Evrak tarihleri ajandada ya da birinin aklında; süresi geçen belge ancak sorun çıkınca görülüyor." },
    ],
    akis: [
      { ad: "Varlık kartı", not: "Araç, makine, zimmet, evrak" },
      { ad: "Yakıt ve bakım", not: "Dolum, sayaç, iş emri, parça" },
      { ad: "Puantaj", not: "Çalışma, bekleme, arıza saati" },
      { ad: "Hakediş", not: "Kira sözleşmesi, taslak fatura" },
      { ad: "Kârlılık", not: "Makine başına gelir, gider, kâr" },
    ],
    moduller: ["FILO_YONETIMI", "LOJISTIK_SEVKIYAT", "SANTIYE_YONETIMI", "PROJE_YONETIMI", "STOK_YONETIMI", "SATIS_FATURALAMA", "GENEL_MUHASEBE"],
    yetenekler: ["Filo ve Makine Yönetimi"],
    hizmetler: ["veri-aktarimi", "is-surecleri-otomasyonu", "ozel-yazilim-gelistirme"],
    ekran: "filo-yakit",
    sss: [
      { soru: "Araç takip cihazımızla çalışır mı?", cevap: "Takip firmanızın günlük raporu Excel ya da CSV dosyasıyla alınabilir; firma uygun bir web servisi veriyorsa bağlantı kurulabilir. Cihazınızın verdiği rapora demo öncesinde birlikte bakarız. Konum ve güzergâh saklanmaz." },
      { soru: "Şüpheli dolumda program ne yapar?", cevap: "Dolumu listeler ve nedenini yazar; kimseyi suçlamaz, kaydı silmez. Kararı yetkili kişi not yazarak verir." },
    ],
  },
  {
    slug: "hizmet-isletmeleri",
    ad: "Hizmet işletmeleri",
    h1: "Hizmet işletmeleri için proje ve gider takip programı",
    okumalar: ["muhasebe-masasindan-erpye", "erp-ve-muhasebe-programi-farki", "ozel-yazilim-ne-zaman-gerekir"],
    ozet: "Proje bazlı takip, hizmet faturası ve tekrar eden giderler.",
    metaBaslik: "Hizmet İşletmeleri İçin Proje Takip Programı",
    metaAciklama: "Danışmanlık, teknik servis ve hizmet firmaları için proje takip programı: gelir-gider, hizmet faturası, tevkifat, tahsilat ve kârlılık takibi.",
    giris: "Hizmet işletmesinin stoku zamandır. Hangi müşteriye, hangi işte ne kadar emek harcandığı ve bunun faturaya dönüşüp dönüşmediği görülmezse, yoğun çalışan bir ekip kâr etmeden yorulur.",
    sorunlar: [
      { baslik: "Hangi iş kâr ediyor, belli değil", metin: "Gelir müşteriye, gider genel hesaba yazılıyor; iş bazında kâr görülemiyor." },
      { baslik: "Faturalanmayan iş kalıyor", metin: "Tamamlanan iş faturaya dönüşmeden unutuluyor; ay sonu kontrolü elle yapılıyor." },
      { baslik: "Tekrar eden gider ve sözleşmeler", metin: "Kira, abonelik ve bakım sözleşmelerinin tarihleri takvimde değil kişilerin aklında." },
    ],
    akis: [
      { ad: "Teklif / sözleşme", not: "Kapsam, fiyat" },
      { ad: "Proje", not: "Gelir ve gider kodu" },
      { ad: "Hizmet faturası", not: "Kalem sınıflaması, tevkifat" },
      { ad: "Tahsilat", not: "Vade, takip" },
      { ad: "Analiz", not: "İş bazında kârlılık" },
    ],
    moduller: ["PROJE_YONETIMI", "SATIS_FATURALAMA", "CARI", "KASA_BANKA", "GENEL_MUHASEBE", "RAPORLAMA_ANALITIK"],
    hizmetler: ["is-surecleri-otomasyonu", "web-uygulama-gelistirme", "ozel-yazilim-gelistirme"],
    ekran: "karlilik",
    sss: [
      { soru: "Saat bazlı çalışma takibi var mı?", cevap: "Proje bazlı gelir-gider takibi vardır; çalışan bazında saat girişi (timesheet) ihtiyacınızın ayrıntısına göre ek geliştirme gerekebilir." },
      { soru: "Tevkifatlı hizmet faturaları destekleniyor mu?", cevap: "Hizmet faturalarında KDV tevkifatı ve kalem sınıflaması desteklenir. Mevzuat değişikliklerinin parametrelere yansıtılması bakım kapsamındadır." },
    ],
  },
];

export const sektorBul = (slug: string) => SEKTORLER.find((s) => s.slug === slug);
