import type { SoruCevap } from "@/components/Sss";
import type { EkranAdi } from "@/components/Ekran";

export type Imza =
  | { tur: "karsilastirma"; baslik: string; sutunlar: [string, string, string]; satirlar: [string, string, string][] }
  | { tur: "eslestirme"; baslik: string; aciklama: string; satirlar: { kaynak: string; hedef: string; kural: string }[] }
  | { tur: "akis"; baslik: string; aciklama: string; adimlar: { ad: string; not: string }[] }
  | { tur: "ekran"; baslik: string; aciklama: string; ekran: EkranAdi }
  | { tur: "oncesonra"; baslik: string; satirlar: { once: string; sonra: string }[] }
  | { tur: "sinirlar"; baslik: string; yapar: string[]; yapmaz: string[] };

export type Hizmet = {
  slug: string;
  ad: string;
  kisaAd: string;
  ozet: string;
  metaBaslik: string;
  metaAciklama: string;
  giris: string;
  sorun: { baslik: string; paragraflar: string[] };
  yaklasim: { baslik: string; maddeler: { baslik: string; metin: string }[] };
  neZaman: string[];
  surec: { baslik: string; metin: string }[];
  teknik: { ad: string; metin: string }[];
  deger: string[];
  imza: Imza;
  ilgili: string[];
  sektorler: string[];
  kaynaklar: string[];
  sss: SoruCevap[];
};

export const HIZMETLER: Hizmet[] = [
  {
    slug: "ozel-yazilim-gelistirme",
    ad: "İşletmenize özel yazılım geliştirme",
    kisaAd: "Özel yazılım geliştirme",
    ozet: "Hazır paketlerin karşılamadığı iş süreçleri için, sahibi siz olduğunuz yazılım.",
    metaBaslik: "Özel Yazılım Geliştirme — İşletmeye Özel Yazılım",
    metaAciklama: "Hazır yazılımın karşılamadığı süreçler için işletmenize özel yazılım: ihtiyaç analizi, ölçülebilir kapsam, test edilmiş teslim ve kaynak kod devri seçeneği.",
    giris:
      "Her işletmenin bir yerinde, hiçbir hazır programa sığmayan bir süreç vardır: kendine özgü bir fiyatlandırma kuralı, sahadan gelen bir veri akışı, ya da yıllardır Excel'de yaşayan bir hesap. Özel yazılım, bu süreci olduğu gibi yazılıma çevirmek içindir; süreci programa uydurmak için değil.",
    sorun: {
      baslik: "Hazır yazılım nerede yetmez?",
      paragraflar: [
        "Hazır paketler ortalama işletme için tasarlanır. İşiniz ortalamadan ayrıldığı noktada iki seçenek kalır: ya ekibiniz sürecini programa göre değiştirir, ya da program dışında paralel bir düzen (Excel dosyaları, kâğıt formlar, e-posta zincirleri) kurulur. İkincisi zamanla asıl sistemin yerini alır ve verinin tek doğrusu kaybolur.",
        "Sorun çoğu zaman yazılımın eksikliği değil, kuralın kimsede yazılı olmamasıdır. Bu yüzden özel yazılım projesi koddan önce kuralın ortaya çıkarılmasıyla başlar.",
      ],
    },
    yaklasim: {
      baslik: "Nasıl çalışıyoruz",
      maddeler: [
        { baslik: "Önce kural, sonra ekran", metin: "Sürecin kim tarafından, hangi sırayla, hangi istisnalarla yürüdüğünü yazılı hâle getiririz. Ekran tasarımı bu belgenin sonucudur." },
        { baslik: "Küçük ve çalışan parçalar", metin: "Projeyi kullanılabilir dilimlere böleriz. Her dilimin sonunda gerçek veriyle denenebilen bir sürüm olur; geri bildirim kod biterken değil, ilerlerken gelir." },
        { baslik: "Kalıcı kalite", metin: "Otomatik testler, yetki ayrımı, işlem kaydı (kim, ne zaman, ne yaptı) ve geri alınabilir veritabanı geçişleri baştan yapılır. ADN ERP'yi geliştirirken kullandığımız standart budur." },
        { baslik: "Sahiplik sizde", metin: "Kaynak kodun teslimi, belgelendirme ve sizin ya da başka bir ekibin devralabileceği yapı sözleşmede baştan konuşulur." },
      ],
    },
    neZaman: [
      "Sürecinizin rekabet avantajı tam da onu farklı yapmanızdaysa",
      "Hazır paketi uyarlamanın maliyeti, sıfırdan yazmaya yaklaşıyorsa",
      "Birden çok programın arasında elle veri taşıyorsanız",
      "Excel dosyalarınız birden fazla kişinin aynı anda çalıştığı bir \"sisteme\" dönüştüyse",
      "Sahadan, makineden ya da müşteriden gelen veriyi yapılandırılmış biçimde toplamanız gerekiyorsa",
    ],
    surec: [
      { baslik: "Keşif görüşmesi", metin: "İhtiyacı ve kısıtları dinleriz; hazır ürünün yeterli olduğu durumda bunu açıkça söyleriz." },
      { baslik: "Süreç ve kapsam belgesi", metin: "Kurallar, roller, ekranlar ve kapsam dışı bırakılanlar yazılı hâle gelir." },
      { baslik: "Dilim dilim geliştirme", metin: "Her dilim test edilmiş, denenebilir bir sürümle biter." },
      { baslik: "Kabul ve geçiş", metin: "Gerçek veriyle kabul testi, veri aktarımı, kullanıcı eğitimi." },
      { baslik: "Bakım ve gelişim", metin: "Hata düzeltme, güncelleme ve yeni ihtiyaçlar için sürdürülebilir bir düzen." },
    ],
    teknik: [
      { ad: "Uygulama türü", metin: "İhtiyaca göre masaüstü (Windows), web uygulaması ya da ikisinin birlikte çalıştığı yapı." },
      { ad: "Veri", metin: "PostgreSQL gibi açık kaynak ve olgun veritabanları; çok şirketli yapılarda satır düzeyi güvenlik." },
      { ad: "Kalite", metin: "Otomatik test, kod incelemesi, işlem kaydı, yedek ve geri yükleme provası." },
      { ad: "Teslim", metin: "Kurulum paketi ya da sunucu dağıtımı, kullanım kılavuzu, teknik belge." },
    ],
    deger: [
      "Süreç programa göre değil, program sürece göre şekillenir.",
      "Paralel Excel düzeni ortadan kalkar; verinin tek doğrusu olur.",
      "Kural yazılı hâle geldiği için kişiye bağımlılık azalır.",
      "Yazılım işletmenizle birlikte büyüyebilecek şekilde kurulur.",
    ],
    imza: {
      tur: "karsilastirma",
      baslik: "Hazır yazılım mı, özel yazılım mı?",
      sutunlar: ["Konu", "Hazır paket", "Özel yazılım"],
      satirlar: [
        ["Başlangıç süresi", "Kısa; kurulum ve tanımlama", "Daha uzun; analiz ve geliştirme gerekir"],
        ["Süreç uyumu", "Süreç paketin akışına uyar", "Yazılım sürecin kendisine göre kurulur"],
        ["İlk maliyet", "Genellikle düşük", "Genellikle daha yüksek"],
        ["Uyarlama", "Paketin izin verdiği kadar", "İhtiyaç kadar; sınırı mimari belirler"],
        ["Sahiplik", "Lisans; kaynak kod üreticide", "Sözleşmeye göre kaynak kod sizde olabilir"],
        ["En doğru olduğu durum", "Süreç sektör standardına yakınsa", "Süreç sizi farklı kılıyorsa ya da paketler arasında boşluk varsa"],
      ],
    },
    ilgili: ["yazilim-entegrasyonu", "masaustu-yazilim-gelistirme", "web-uygulama-gelistirme"],
    sektorler: ["uretim", "hizmet-isletmeleri"],
    kaynaklar: ["ozel-yazilim-ne-zaman-gerekir"],
    sss: [
      { soru: "Özel yazılımın maliyeti nasıl belirlenir?", cevap: "Kapsam belgesi çıktıktan sonra. Kapsamı belirsiz bir iş için verilen sabit fiyat, ya projeyi ya da kaliteyi riske atar. Keşif aşamasından sonra dilim bazında ve yazılı kapsamla fiyat çıkarırız." },
      { soru: "Kaynak kod bize teslim edilir mi?", cevap: "Bu sözleşmede baştan kararlaştırılır. Kaynak kodun size devredildiği, ortak kullanıldığı ya da lisanslandığı modeller mümkündür; her birinin bakım sorumluluğu farklıdır ve bunu açıkça yazarız." },
      { soru: "Projeyi küçük başlatabilir miyiz?", cevap: "Evet ve önerdiğimiz yol budur. En çok zaman kaybettiren tek süreçle başlayıp çalışan bir ilk sürüm çıkarmak, büyük bir planı bir kerede yazmaktan daha güvenlidir." },
      { soru: "Mevcut programımızla birlikte çalışabilir mi?", cevap: "Çoğu durumda evet. Mevcut sistemin dışa veri verme imkânlarına (API, dosya, veritabanı görünümü) göre entegrasyon kurulur; bkz. yazılım entegrasyonu hizmeti." },
    ],
  },
  {
    slug: "masaustu-yazilim-gelistirme",
    ad: "Masaüstü yazılım geliştirme",
    kisaAd: "Masaüstü yazılım",
    ozet: "Yoğun veri girişi, yerel donanım ve ağ kesintisine dayanıklılık gereken işler için Windows uygulamaları.",
    metaBaslik: "Masaüstü Yazılım Geliştirme — Windows Uygulamaları",
    metaAciklama: "Yoğun veri girişi, yerel donanım bağlantısı ve kurum içi ağ için Windows masaüstü uygulamaları. Kanıtımız: masaüstünde çalışan kendi ERP ürünümüz ADN ERP.",
    giris:
      "Web her işin cevabı değildir. Günde yüzlerce fiş giren bir muhasebe ekibi, barkod okuyucu ve etiket yazıcıyla çalışan bir depo, internet kesildiğinde durmaması gereken bir üretim hattı için masaüstü uygulama hâlâ en hızlı ve en sağlam araçtır.",
    sorun: {
      baslik: "Masaüstü ne zaman doğru seçimdir?",
      paragraflar: [
        "Tarayıcıda çalışan bir uygulama her yerden erişilebilir, ancak klavye yoğun veri girişinde, çok pencereli çalışmada ve yerel cihazlarla (yazıcı, terazi, okuyucu) konuşmada sınırlara takılır. Kurum içi ağda çalışan işletmelerde verinin dışarı çıkmaması da sıkça bir gerekliliktir.",
        "Masaüstü yazılımın kötü ünü çoğunlukla eski teknolojilerden gelir: kurulumu zor, güncellemesi elle, görünümü eskimiş programlar. Bugün bu üçü de doğru mimariyle çözülür.",
      ],
    },
    yaklasim: {
      baslik: "Yaklaşımımız",
      maddeler: [
        { baslik: "Klavye önce", metin: "Sık yapılan işlemler kısayolla, tablo içi düzenleme ve hızlı arama ile yapılır. Fare kullanmadan fiş kesilebilen ekranlar hedeflenir." },
        { baslik: "Güvenli kurulum ve güncelleme", metin: "İmzalı güncelleme paketi, güncellemeden önce otomatik yedek ve sorun çıkarsa geri dönüş. Veritabanı şeması kontrollü geçişlerle güncellenir." },
        { baslik: "Merkezi veri, yerel hız", metin: "Uygulama yerel ağdaki ya da sunucudaki merkezi veritabanına bağlanır; birden çok kullanıcı ve şirket aynı veride güvenle çalışır." },
        { baslik: "Modern arayüz", metin: "Açık/koyu tema, ölçeklenebilir yazı, erişilebilir renk kontrastı ve küçük ekranlara uyum." },
      ],
    },
    neZaman: [
      "Ekibiniz gün boyu yoğun veri girişi yapıyorsa",
      "Barkod okuyucu, etiket yazıcı, terazi gibi cihazlarla çalışmanız gerekiyorsa",
      "Verinin kurum ağı dışına çıkmaması isteniyorsa",
      "İnternet kesintisinde işin durmaması kritikse",
      "Mevcut eski bir masaüstü programın modern bir sürümüne ihtiyacınız varsa",
    ],
    surec: [
      { baslik: "Kullanım gözlemi", metin: "Ekranın başında çalışan kişiyi izler, en sık tekrarlanan işlemleri çıkarırız." },
      { baslik: "Ekran ve akış taslağı", metin: "Gerçek veri örnekleriyle ekran akışları üzerinde anlaşırız." },
      { baslik: "Geliştirme ve test", metin: "Otomatik testler ve farklı ekran çözünürlüklerinde görsel kontrol." },
      { baslik: "Paketleme", metin: "Kurulum sihirbazı, imzalı güncelleme altyapısı, yedekleme." },
      { baslik: "Yaygınlaştırma", metin: "Pilot kullanıcılar, eğitim, tüm ekibe geçiş." },
    ],
    teknik: [
      { ad: "Platform", metin: "Windows 10/11; Python + Qt (PySide6) gibi olgun ve açık kaynaklı arayüz teknolojileri." },
      { ad: "Veritabanı", metin: "PostgreSQL; çok şirketli yapıda satır düzeyi güvenlik (RLS) ile şirket verileri birbirinden ayrılır." },
      { ad: "Güvenlik", metin: "Parolalar tek yönlü özetlenir; makinede saklanan sırlar işletim sisteminin şifreleme hizmetiyle korunur." },
      { ad: "Güncelleme", metin: "İmzalı paket, otomatik yedek, başarısızlıkta geri alma." },
    ],
    deger: [
      "Veri giriş süresi kısalır, hata azalır.",
      "Yerel cihazlar doğrudan kullanılır.",
      "Kurulum ve güncelleme ekibinizin üzerinden bir yük olmaktan çıkar.",
      "Eski bir programdan kontrollü bir geçiş mümkün olur.",
    ],
    imza: {
      tur: "ekran",
      baslik: "Kanıt: kendi masaüstü ürünümüz",
      aciklama: "ADN ERP, bu yaklaşımla geliştirdiğimiz masaüstü ERP uygulamasıdır. Aşağıdaki ekran demo verisiyle alınmış gerçek bir görüntüdür; mockup değildir.",
      ekran: "muhasebe",
    },
    ilgili: ["ozel-yazilim-gelistirme", "veri-aktarimi", "web-uygulama-gelistirme"],
    sektorler: ["toptan-ticaret", "uretim"],
    kaynaklar: ["ozel-yazilim-ne-zaman-gerekir"],
    sss: [
      { soru: "Masaüstü uygulama uzaktan kullanılabilir mi?", cevap: "Uygulama merkezi bir veritabanına bağlandığı için şubeler arasında güvenli ağ bağlantısıyla (VPN) ya da uzak masaüstü çözümleriyle kullanılabilir. Uzaktan erişim yoğunsa web bileşeni eklemeyi birlikte değerlendiririz." },
      { soru: "Mac veya Linux'ta çalışır mı?", cevap: "Varsayılan hedefimiz Windows'tur. Kullandığımız arayüz teknolojisi başka platformları da destekler; ancak her platform ayrıca test edilip paketlenmelidir, bunu kapsamda açıkça belirtiriz." },
      { soru: "Eski programımızın verileri ne olacak?", cevap: "Veri aktarımı projenin parçası olarak planlanır: eşleştirme, temizlik, deneme aktarımı ve mutabakat. Ayrıntılar veri aktarımı hizmet sayfasında." },
    ],
  },
  {
    slug: "web-uygulama-gelistirme",
    ad: "Web uygulaması geliştirme",
    kisaAd: "Web uygulaması",
    ozet: "Müşterinin, bayinin ya da sahadaki ekibin tarayıcıdan kullandığı, güvenli ve ölçeklenebilir uygulamalar.",
    metaBaslik: "Web Uygulaması Geliştirme — Portal ve İş Uygulamaları",
    metaAciklama: "Müşteri ve bayi portalları, saha formları ve iş akışı uygulamaları: güvenli kimlik doğrulama, yetki ayrımı, mevcut sistemlerle entegrasyon ve düşük işletme maliyeti.",
    giris:
      "Bir web uygulaması, şirket dışındaki insanların da sisteminize güvenle dokunabilmesini sağlar: siparişini takip eden müşteri, stok soran bayi, sahadan fotoğraflı rapor gönderen teknisyen. Doğru kurulduğunda, telefonla ve e-postayla yürüyen bir işi kendi kendine işleyen bir akışa çevirir.",
    sorun: {
      baslik: "Hangi işler web'e taşınmalı?",
      paragraflar: [
        "Şirket içinde iyi işleyen bir sistem, dışarıyla bağlantı noktalarında tıkanır. Müşteri bilgi almak için arar, biri sisteme bakıp cevap verir; bayi sipariş için e-posta atar, biri onu sisteme yeniden girer. Her yeniden giriş hem zaman hem hata kaynağıdır.",
        "Web uygulaması bu kapıları açar, ama kapının güvenliği iç sistemin güvenliğinden daha önemlidir: internete açık her uç nokta, kötü niyetli denemelerle karşılaşır.",
      ],
    },
    yaklasim: {
      baslik: "Yaklaşımımız",
      maddeler: [
        { baslik: "İç sistemi doğrudan açmamak", metin: "Kurumsal veritabanınız internete açılmaz. Web uygulaması, yalnız izin verilen veriyi taşıyan ayrı ve sınırlı bir servis katmanı üzerinden konuşur." },
        { baslik: "Kimlik ve yetki", metin: "Her kullanıcı yalnız kendi verisini görür; roller ve kapsamlar sunucuda denetlenir, arayüzde değil." },
        { baslik: "Hız ve erişilebilirlik", metin: "Mobil öncelikli tasarım, hızlı ilk açılış, klavye ve ekran okuyucuyla kullanılabilirlik." },
        { baslik: "Düşük işletme maliyeti", metin: "Statik içerik ve sunucusuz bileşenlerle başlayan, yük arttıkça büyüyen mimari; gereksiz abonelik yok." },
      ],
    },
    neZaman: [
      "Müşteri ya da bayilerinizin sipariş, durum veya belgeye kendileri ulaşması gerekiyorsa",
      "Sahadaki ekip kâğıt formla çalışıyorsa",
      "Şubeler ve uzak çalışanlar aynı akışı kullanmalıysa",
      "Kurulum gerektirmeyen bir araç gerekiyorsa",
    ],
    surec: [
      { baslik: "Kullanıcı ve senaryolar", metin: "Kimin, hangi cihazdan, neyi yapacağını belirleriz." },
      { baslik: "Güvenlik modeli", metin: "Kimlik doğrulama, yetki, veri sınırları ve kayıt politikası." },
      { baslik: "Arayüz ve servis", metin: "Ekranlar ile arka plandaki servis katmanı birlikte geliştirilir." },
      { baslik: "Test ve güvenlik denetimi", metin: "Otomatik testler, giriş doğrulama, hız ve erişilebilirlik ölçümü." },
      { baslik: "Yayın ve izleme", metin: "Kademeli yayın, hata izleme, yedek." },
    ],
    teknik: [
      { ad: "Arayüz", metin: "TypeScript, React tabanlı çerçeveler; sunucu tarafında üretilen sayfalar." },
      { ad: "Servis", metin: "Sınırlı yetkili API; giriş doğrulama, hız sınırlama, işlem kaydı." },
      { ad: "Barındırma", metin: "İhtiyaca göre statik barındırma + sunucusuz fonksiyonlar ya da yönetilen sunucu." },
      { ad: "Gizlilik", metin: "Gereğinden fazla kişisel veri toplanmaz; saklama süresi ve aydınlatma metni süreç başında belirlenir." },
    ],
    deger: [
      "Telefon ve e-postayla yürüyen işler kendi kendine işleyen akışa dönüşür.",
      "Yeniden veri girişi ve onun hataları ortadan kalkar.",
      "Müşteri ve bayi deneyimi ölçülebilir biçimde iyileştirilebilir.",
    ],
    imza: {
      tur: "akis",
      baslik: "İç sistem internete açılmadan web'e nasıl bağlanır?",
      aciklama: "Önerdiğimiz katmanlı yapı: dışarıdaki kullanıcı yalnız web uygulamasını görür; kurumsal veriye giden yol, sınırlı yetkili servis katmanından geçer.",
      adimlar: [
        { ad: "Kullanıcı (müşteri, bayi, saha)", not: "Tarayıcı ya da telefon" },
        { ad: "Web uygulaması", not: "Kimlik doğrulama, giriş denetimi" },
        { ad: "Servis katmanı (API)", not: "Kapsamlı yetki, hız sınırı, işlem kaydı" },
        { ad: "Kurumsal sistem", not: "ERP / veritabanı — internete kapalı" },
      ],
    },
    ilgili: ["yazilim-entegrasyonu", "ozel-yazilim-gelistirme", "is-surecleri-otomasyonu"],
    sektorler: ["toptan-ticaret", "hizmet-isletmeleri"],
    kaynaklar: ["ozel-yazilim-ne-zaman-gerekir"],
    sss: [
      { soru: "Web uygulaması ile web sitesi arasındaki fark nedir?", cevap: "Web sitesi bilgi verir; web uygulaması iş yaptırır: kullanıcı giriş yapar, veri girer, işlem başlatır. Güvenlik, yetki ve veri bütünlüğü gereksinimleri bu yüzden çok daha yüksektir." },
      { soru: "Mobil uygulama gerekir mi?", cevap: "Çoğu iş uygulaması için telefona uyumlu bir web uygulaması yeterlidir ve mağaza onayı, iki ayrı kod tabanı gibi yükleri yoktur. Kamera, çevrim dışı çalışma gibi özel ihtiyaçlarda seçenekleri birlikte değerlendiririz." },
      { soru: "ADN ERP ile bağlanabilir mi?", cevap: "ADN ERP'nin yerel API'si ve imzalı webhook altyapısı vardır; bir web uygulaması bu katman üzerinden, kapsamı sınırlı anahtarlarla bağlanabilir. Bağlantı kurulum projesinde yapılandırılır." },
    ],
  },
  {
    slug: "yazilim-entegrasyonu",
    ad: "Yazılım entegrasyonu",
    kisaAd: "Yazılım entegrasyonu",
    ozet: "Birbirini tanımayan programlarınızı, veriyi elle taşımaya gerek bırakmadan konuşturmak.",
    metaBaslik: "Yazılım Entegrasyonu ve API Entegrasyonu",
    metaAciklama: "ERP, muhasebe, e-ticaret, banka ve sahadaki sistemleriniz arasında API, dosya ve veritabanı entegrasyonu: hata yönetimi, tekrar önleme ve izlenebilir veri akışı.",
    giris:
      "Çoğu işletmede veri bir programdan diğerine bir insanın elleriyle taşınır: siparişler pazaryerinden indirilip yeniden girilir, banka hareketleri tek tek eşleştirilir. Entegrasyon bu taşımayı makineye bırakır; ama iyi bir entegrasyonun asıl işi, bir şeyler ters gittiğinde ne olacağını bilmektir.",
    sorun: {
      baslik: "Entegrasyonlar neden bozulur?",
      paragraflar: [
        "Entegrasyonlar genelde 'mutlu yol' için yazılır: veri doğru gelir, karşı sistem ayaktadır. Gerçekte bağlantı kopar, aynı kayıt iki kez gelir, karşı taraf alan biçimini değiştirir. Bunlar düşünülmemişse sonuç mükerrer fatura, eksik stok ya da kimsenin fark etmediği sessiz bir kopukluktur.",
        "Bu yüzden entegrasyon projesinde asıl iş, veri sözleşmesini, hata senaryolarını ve izlemeyi tasarlamaktır.",
      ],
    },
    yaklasim: {
      baslik: "Yaklaşımımız",
      maddeler: [
        { baslik: "Veri sözleşmesi", metin: "Hangi alan nereden gelir, hangi kurala göre dönüşür, hangi sistem 'doğru'nun sahibidir: yazılı hâle getiririz." },
        { baslik: "Tekrara dayanıklılık", metin: "Aynı mesajın iki kez işlenmesi aynı sonucu verir (idempotency); mükerrer kayıt oluşmaz." },
        { baslik: "Hata kuyruğu ve görünürlük", metin: "İşlenemeyen kayıt kaybolmaz; nedeniyle birlikte bir kuyrukta bekler ve düzeltilip yeniden işlenebilir." },
        { baslik: "Güvenli bağlantı", metin: "Kapsamı sınırlı anahtarlar, imzalı bildirimler (webhook), kısa ömürlü belirteçler; sırlar kodda değil, güvenli depoda." },
      ],
    },
    neZaman: [
      "Aynı veriyi iki ya da daha fazla programa elle giriyorsanız",
      "Pazaryeri, e-ticaret veya bayi siparişleri ERP'ye elle aktarılıyorsa",
      "Banka hareketlerini cari hesaplarla tek tek eşleştiriyorsanız",
      "Bir sistemdeki değişiklikten diğerinin haberi olmuyorsa",
    ],
    surec: [
      { baslik: "Sistem haritası", metin: "Hangi programlar var, hangi veriyi tutuyorlar, nasıl dışa veri veriyorlar." },
      { baslik: "Veri sözleşmesi", metin: "Alan eşleştirmeleri, dönüşüm kuralları, sahiplik." },
      { baslik: "Bağlantı ve deneme", metin: "Test ortamında gerçek örnek veriyle uçtan uca deneme." },
      { baslik: "Hata senaryoları", metin: "Kopma, tekrar, biçim değişikliği ve geç gelen veri için davranış." },
      { baslik: "İzleme ve devreye alma", metin: "Hata kuyruğu, uyarılar, kademeli geçiş." },
    ],
    teknik: [
      { ad: "Yöntemler", metin: "REST/SOAP API, imzalı webhook, dosya (XML, CSV, Excel) alışverişi, kontrollü veritabanı görünümleri." },
      { ad: "Güvenilirlik", metin: "Tekrar önleme anahtarları, yeniden deneme politikası, hata kuyruğu, işlem kaydı." },
      { ad: "Güvenlik", metin: "Kapsamlı API anahtarları, kısa ömürlü belirteçler, sırların şifreli saklanması." },
      { ad: "Belgeleme", metin: "Veri sözleşmesi ve işletim kılavuzu: bir entegrasyon durursa ne yapılacağı." },
    ],
    deger: [
      "Elle veri taşıma ve onun hataları ortadan kalkar.",
      "Sistemler arasında tutarsızlık, oluştuğu anda görünür olur.",
      "Yeni bir sistem eklemek, mevcut düzeni bozmadan mümkün olur.",
    ],
    imza: {
      tur: "akis",
      baslik: "Bir siparişin güvenli yolculuğu",
      aciklama: "Örnek akış: dış kanaldan gelen bir sipariş ERP'ye ulaşana kadar hangi denetimlerden geçer.",
      adimlar: [
        { ad: "Dış kanal", not: "Pazaryeri / bayi portalı siparişi bildirir" },
        { ad: "Doğrulama", not: "İmza, biçim, zorunlu alanlar" },
        { ad: "Tekrar denetimi", not: "Bu sipariş daha önce işlendi mi?" },
        { ad: "Dönüşüm", not: "Ürün kodu, cari, fiyat eşleştirmesi" },
        { ad: "ERP kaydı", not: "Taslak sipariş; onay iş akışına girer" },
        { ad: "Hata kuyruğu", not: "Eşleşmeyen kayıt nedeniyle bekler" },
      ],
    },
    ilgili: ["veri-aktarimi", "is-surecleri-otomasyonu", "web-uygulama-gelistirme"],
    sektorler: ["toptan-ticaret", "perakende"],
    kaynaklar: ["erp-gecis-sureci"],
    sss: [
      { soru: "Her programla entegrasyon kurulabilir mi?", cevap: "Karşı sistemin veri verme imkânına bağlıdır. API varsa en sağlıklı yol odur; yoksa dosya alışverişi ya da üreticinin izin verdiği veritabanı erişimi değerlendirilir. Programın lisans koşullarını da birlikte kontrol ederiz." },
      { soru: "e-Fatura entegrasyonu yapıyor musunuz?", cevap: "ADN ERP'de e-Dönüşüm belge altyapısı (UBL-TR) ve entegratör bağlantı katmanı bulunur. Canlı gönderim için yetkili bir özel entegratörle sözleşmeniz gerekir; bağlantı kurulum projesinde o entegratöre göre yapılandırılır ve gerçek hesapla doğrulanır." },
      { soru: "Entegrasyon çökerse ne olur?", cevap: "İyi tasarlanmış bir entegrasyonda veri kaybolmaz: işlenemeyen kayıtlar kuyrukta bekler, uyarı üretilir ve bağlantı düzelince kaldığı yerden devam edilir. Bu davranışı projenin başında tanımlarız." },
    ],
  },
  {
    slug: "veri-aktarimi",
    ad: "Veri aktarımı ve sistem geçişi",
    kisaAd: "Veri aktarımı",
    ozet: "Eski programdan ya da Excel'den yeni sisteme, açılış bakiyeleri tutarak ve mutabakatla geçiş.",
    metaBaslik: "Veri Aktarımı — Eski Programdan ve Excel'den Geçiş",
    metaAciklama: "Eski muhasebe/ERP programından ya da Excel'den yeni sisteme veri aktarımı: alan eşleştirme, veri temizliği, deneme aktarımı ve bakiye mutabakatı ile kontrollü geçiş.",
    giris:
      "Yeni bir sisteme geçişte en riskli gün, eski verinin taşındığı gündür. Cari bakiyeler tutmazsa, stok miktarları kayarsa, yeni sisteme olan güven ilk haftada kaybolur. Veri aktarımını bir 'kopyala-yapıştır' işi değil, ayrı bir proje olarak ele alıyoruz.",
    sorun: {
      baslik: "Geçişlerde en sık ne bozulur?",
      paragraflar: [
        "Eski sistemlerde yıllar içinde biriken tekrarlı kartlar, farklı yazılmış aynı cari, kullanılmayan stok kodları ve açıklama alanına yazılmış kritik bilgiler bulunur. Bunlar olduğu gibi taşınırsa yeni sistem ilk günden kirli başlar.",
        "İkinci sorun açılış bakiyeleridir: eski sistemdeki bakiye ile yeni sistemdeki açılışın kuruşu kuruşuna tutması gerekir. Tutmazsa fark nerede oluştu sorusu haftalarca sürebilir.",
      ],
    },
    yaklasim: {
      baslik: "Yaklaşımımız",
      maddeler: [
        { baslik: "Önce envanter", metin: "Hangi veri taşınacak, hangisi arşivde kalacak: cari, stok, açık belgeler, bakiyeler ve geçmiş hareketler ayrı ayrı kararlaştırılır." },
        { baslik: "Eşleştirme ve temizlik", metin: "Mükerrer kartlar birleştirilir, kodlar standartlaşır, zorunlu alanlar tamamlanır. Her karar kayıt altına alınır." },
        { baslik: "Deneme aktarımı", metin: "Gerçek veriyle, ama ayrı bir ortamda en az bir deneme yapılır; hata listesi düzeltilip yeniden denenir." },
        { baslik: "Mutabakat", metin: "Cari, kasa, banka ve stok bakiyeleri eski sistemle karşılaştırılır; fark sıfırlanmadan geçiş günü ilan edilmez." },
      ],
    },
    neZaman: [
      "Eski muhasebe ya da ERP programınızdan çıkıyorsanız",
      "İşletmeniz Excel dosyalarıyla yönetiliyor ve bir sisteme geçmek istiyorsanız",
      "Şirket birleşmesi ya da yeni şirket kuruluşunda veriler tek sistemde toplanacaksa",
      "Mevcut sistemdeki kirli veriyi temizlemek istiyorsanız",
    ],
    surec: [
      { baslik: "Veri envanteri", metin: "Kaynak sistemler, tablolar, dosyalar ve kapsam." },
      { baslik: "Eşleştirme belgesi", metin: "Her kaynak alanın hedefteki karşılığı ve dönüşüm kuralı." },
      { baslik: "Temizlik", metin: "Mükerrer, eksik ve hatalı kayıtların düzeltilmesi." },
      { baslik: "Deneme aktarımı", metin: "Ayrı ortamda, hata raporu ile; gerektiği kadar tekrarlanır." },
      { baslik: "Geçiş ve mutabakat", metin: "Kesim tarihi, son aktarım, bakiye karşılaştırması ve onay." },
    ],
    teknik: [
      { ad: "Kaynaklar", metin: "Excel/CSV şablonları, eski programların dışa aktarımları (ör. XML), doğrudan veritabanı okuma (izinle)." },
      { ad: "Doğrulama", metin: "Satır bazında hata raporu; hiçbir hatalı satır sessizce atlanmaz." },
      { ad: "İzlenebilirlik", metin: "Her aktarılan kaydın kaynağı ve aktarım oturumu saklanır; gerekirse geri alınır." },
      { ad: "Mutabakat", metin: "Bakiye ve miktar karşılaştırma raporları." },
    ],
    deger: [
      "Yeni sistem temiz veriyle başlar.",
      "Açılış bakiyeleri tutar; güven ilk günden kurulur.",
      "Geçiş günü, kesin ve geri dönüşü planlanmış bir olaydır.",
    ],
    imza: {
      tur: "eslestirme",
      baslik: "Bir eşleştirme belgesinden örnek",
      aciklama: "Aktarımdan önce her alan için yazılı bir karar verilir. Aşağıdaki satırlar örnek niteliğindedir.",
      satirlar: [
        { kaynak: "CARI_KOD (eski program)", hedef: "Cari kodu", kural: "Boşluklar silinir, büyük harfe çevrilir; çakışmada sonek eklenir ve raporlanır" },
        { kaynak: "UNVAN + YETKILI", hedef: "Unvan, yetkili kişi", kural: "Aynı vergi numaralı kayıtlar tek kartta birleştirilir" },
        { kaynak: "BAKIYE (31.12)", hedef: "Açılış fişi", kural: "Borç/alacak ayrımı korunur; toplam eski sistemle karşılaştırılır" },
        { kaynak: "STOK_MIKTAR", hedef: "Depo bazında açılış", kural: "Negatif miktar aktarılmaz; listeye alınır" },
        { kaynak: "ACIKLAMA (serbest metin)", hedef: "Not / ilgili alan", kural: "İçinde vade, iskonto gibi kural varsa ayrı alana taşınır" },
      ],
    },
    ilgili: ["yazilim-entegrasyonu", "ozel-yazilim-gelistirme", "masaustu-yazilim-gelistirme"],
    sektorler: ["toptan-ticaret", "insaat"],
    kaynaklar: ["excelden-erpye-gecis", "erp-gecis-sureci"],
    sss: [
      { soru: "Geçmiş yılların hareketleri de taşınmalı mı?", cevap: "Çoğu zaman gerekmez. Açılış bakiyeleri ve açık belgeler taşınır; geçmiş hareketler okunabilir bir arşivde (eski sistem ya da dışa aktarılmış rapor) kalır. Yasal saklama süreleri ve raporlama ihtiyacına göre birlikte karar veririz." },
      { soru: "Geçiş sırasında işimiz durur mu?", cevap: "Planlı bir kesim tarihiyle duraklama en aza indirilir. Genellikle eski sistemde son işlemler kapatılır, son aktarım yapılır, mutabakat tutunca yeni sistemde devam edilir." },
      { soru: "Hangi programlardan aktarım yapabiliyorsunuz?", cevap: "Programın dışa verdiği biçime bağlıdır. Excel/CSV her zaman mümkündür; XML gibi yapılandırılmış dışa aktarımlar için örnek dosya üzerinde çalışırız. ADN ERP'de Excel şablonlu aktarım bulunur, yaygın bir ticari programın XML dışa aktarımından şu an yalnız kasa hareketleri alınabiliyor; diğer kayıt türleri için örnek dosya gerekir." },
    ],
  },
  {
    slug: "is-surecleri-otomasyonu",
    ad: "İş süreçleri otomasyonu",
    kisaAd: "Süreç otomasyonu",
    ozet: "Onay zincirleri, tekrar eden hesaplar ve hatırlatmalar: insanın karar verdiği, makinenin yürüttüğü süreçler.",
    metaBaslik: "İş Süreçleri Otomasyonu — Onay, Kural ve Uyarı Akışları",
    metaAciklama: "Tekrar eden işleri, onay zincirlerini ve kural tabanlı kontrolleri otomatikleştirme: insanın karar verdiği, sistemin yürüttüğü, her adımı kayıtlı süreçler.",
    giris:
      "Otomasyon insanı işten çıkarmak değil, insanı tekrar eden işten çıkarmaktır. Bir satın alma talebinin doğru kişiye gitmesi, vadesi yaklaşan alacağın hatırlatılması, limiti aşan bir indirimin onaya düşmesi: bunlar bir kez doğru tanımlanırsa her seferinde aynı doğrulukla yürür.",
    sorun: {
      baslik: "Süreçler nerede tıkanır?",
      paragraflar: [
        "Tıkanma çoğunlukla bir işin kimin masasında beklediğinin bilinmemesinden kaynaklanır. Onay e-postayla istenir, cevap gecikir, kimse takip etmez. Ya da kural kişinin aklındadır: 'şu tutarın üstünü müdür onaylar' bilinir ama sistem bilmez.",
        "Yanlış otomasyon da risklidir: kuralı belirsiz bir işi otomatikleştirmek, hatayı hızlandırmaktır.",
      ],
    },
    yaklasim: {
      baslik: "Yaklaşımımız",
      maddeler: [
        { baslik: "Kuralı açık hâle getirmek", metin: "Hangi koşulda, kim, neyi onaylar; istisnalar nelerdir. Kural yazılmadan otomasyon yazılmaz." },
        { baslik: "Dört göz ilkesi", metin: "Kritik işlemlerde kaydı oluşturan ile onaylayan farklı kişidir; sistem bunu zorlar." },
        { baslik: "Öneri ve karar ayrımı", metin: "Sistem hesaplar ve önerir; mali etkisi olan adımı insan onaylar. Otomatik olarak muhasebe kaydı üretmek gibi geri dönüşü zor işlemler varsayılan olarak kapalıdır." },
        { baslik: "Her adım kayıtlı", metin: "Kim, ne zaman, hangi gerekçeyle: denetim izi otomasyonun ayrılmaz parçasıdır." },
      ],
    },
    neZaman: [
      "Onaylar e-posta ve telefonla takip ediliyorsa",
      "Aynı hesap ya da rapor her hafta elle hazırlanıyorsa",
      "Vade, stok, sözleşme bitişi gibi tarihler kaçırılıyorsa",
      "Limit ve yetki kuralları sistemde değil kişilerin aklındaysa",
    ],
    surec: [
      { baslik: "Süreç haritası", metin: "Mevcut akış, bekleme noktaları ve istisnalar." },
      { baslik: "Kural tablosu", metin: "Koşullar, eşikler, onaylayan roller." },
      { baslik: "Uygulama", metin: "İş akışı, bildirimler, uyarı ve öneri motoru." },
      { baslik: "Paralel çalışma", metin: "Bir süre eski yöntemle birlikte; sonuçlar karşılaştırılır." },
      { baslik: "Ölçüm", metin: "Bekleme süreleri ve istisnalar izlenir, kural iyileştirilir." },
    ],
    teknik: [
      { ad: "İş akışı", metin: "Durum makinesi tabanlı onay zincirleri; rol ve tutar eşiklerine göre yönlendirme." },
      { ad: "Zamanlanmış işler", metin: "Hatırlatma, periyodik hesap ve rapor üretimi; başarısızlıkta uyarı." },
      { ad: "Yetki", metin: "İşlem bazlı yetki, kullanıcı limitleri, dört göz denetimi." },
      { ad: "Kayıt", metin: "Her otomatik adımın gerekçesiyle birlikte denetim izi." },
    ],
    deger: [
      "İşin kimde beklediği her an görünür.",
      "Kurallar kişilere değil sisteme bağlı olur.",
      "Tekrar eden işin süresi ekibinize geri döner.",
    ],
    imza: {
      tur: "oncesonra",
      baslik: "Öncesi ve sonrası: bir satın alma talebi",
      satirlar: [
        { once: "Talep WhatsApp'tan iletilir, kayıt yoktur", sonra: "Talep sistemde açılır; talep eden, gerekçe ve tutar kayıtlıdır" },
        { once: "Kimin onaylayacağı kişiye göre değişir", sonra: "Tutar eşiğine göre doğru role otomatik düşer" },
        { once: "Onay gecikir, kimse fark etmez", sonra: "Bekleyen onaylar ekranda ve bildirimde görünür" },
        { once: "Teklifler e-postalarda dağınıktır", sonra: "Teklifler talebe bağlanır, karşılaştırma tablosu çıkar" },
        { once: "Siparişe dönüşürken bilgiler yeniden yazılır", sonra: "Onaylanan teklif taslak siparişe dönüşür" },
      ],
    },
    ilgili: ["yazilim-entegrasyonu", "veri-analitigi", "yapay-zeka-cozumleri"],
    sektorler: ["uretim", "insaat"],
    kaynaklar: ["erp-ve-muhasebe-programi-farki"],
    sss: [
      { soru: "Otomasyon hata yaparsa ne olur?", cevap: "Mali etkisi olan adımlarda sistem öneri üretir, kararı insan verir. Otomatik yürüyen adımlar kayıt altındadır ve geri alma yolu tanımlanır. Bu yüzden otomasyonu kademeli devreye alırız." },
      { soru: "Mevcut ERP'mizde otomasyon yapılabilir mi?", cevap: "ERP'nizin iş akışı ve API imkânlarına bağlıdır. Yetersizse, ERP'nin yanında çalışan ve onunla entegre olan ince bir iş akışı katmanı kurulabilir." },
    ],
  },
  {
    slug: "veri-analitigi",
    ad: "Veri analitiği ve karar destek",
    kisaAd: "Veri analitiği",
    ozet: "Rapor yığını yerine, bir yöneticinin sabah bakıp karar verebileceği birkaç doğru gösterge.",
    metaBaslik: "Veri Analitiği ve Karar Destek Sistemleri",
    metaAciklama: "İşletme verinizden karar destek raporları: doğru tanımlanmış göstergeler, kaynağına kadar izlenebilir rakamlar, fiyat ve maliyet analizi, nakit akışı tahmini.",
    giris:
      "Çoğu işletmede veri eksik değildir, fazladır. Eksik olan, aynı soruya her seferinde aynı cevabı veren bir tanımdır: 'Ciro' kimin raporunda iadeler düşülmüş, kimin raporunda düşülmemiş? Analitik çalışması bu tanımlarla başlar.",
    sorun: {
      baslik: "Raporlar neden güven vermez?",
      paragraflar: [
        "Farklı kişilerin hazırladığı raporlar aynı dönem için farklı rakamlar gösterir, çünkü her biri farklı bir kuralla hesaplanmıştır. Toplantılar rakamların hangisinin doğru olduğunu tartışmakla geçer.",
        "İkinci sorun, rakamın arkasına inilememesidir: bir gösterge kötüye gittiğinde hangi müşteri, hangi ürün, hangi belge yüzünden olduğunu görmek mümkün olmalıdır.",
      ],
    },
    yaklasim: {
      baslik: "Yaklaşımımız",
      maddeler: [
        { baslik: "Gösterge sözlüğü", metin: "Her göstergenin tanımı, formülü ve kaynağı yazılır: brüt kâr neyi kapsar, iade nasıl düşülür." },
        { baslik: "Kaynağa inen rakamlar", metin: "Her toplamdan, onu oluşturan belgelere kadar inilebilir." },
        { baslik: "Az ama doğru", metin: "Önce karar verilecek beş-on gösterge; ancak sonra ayrıntı raporları." },
        { baslik: "Tahmin ile gerçeği ayırmak", metin: "Nakit akışı gibi tahminler 'tahmin' olarak etiketlenir, varsayımları görünür olur." },
      ],
    },
    neZaman: [
      "Aynı dönem için farklı raporlar farklı rakam gösteriyorsa",
      "Yönetim raporu her ay elle, Excel'de hazırlanıyorsa",
      "Alış fiyatlarındaki değişimin kârlılığa etkisini görmek istiyorsanız",
      "Önümüzdeki haftaların nakit durumunu öngörmeniz gerekiyorsa",
    ],
    surec: [
      { baslik: "Karar soruları", metin: "Yöneticinin her hafta cevaplaması gereken sorular." },
      { baslik: "Gösterge sözlüğü", metin: "Tanımlar, formüller, veri kaynakları." },
      { baslik: "Veri hazırlığı", metin: "Kaynak sistemlerden doğrulanmış veri akışı." },
      { baslik: "Panolar ve raporlar", metin: "Ekranlar, dışa aktarım ve zamanlanmış gönderim." },
      { baslik: "Doğrulama", metin: "Rakamlar muhasebe ve stok kayıtlarıyla mutabık mı?" },
    ],
    teknik: [
      { ad: "Kaynak", metin: "ERP ve diğer sistemlerden doğrudan; elle Excel birleştirme yerine tekrar üretilebilir sorgular." },
      { ad: "Çıktılar", metin: "Uygulama içi panolar, Excel/PDF dışa aktarım; gerekirse BI araçlarına (ör. Power BI) veri sağlama." },
      { ad: "Tutarlılık", metin: "Göstergeler tek bir tanım katmanından hesaplanır; farklı ekranlar aynı rakamı gösterir." },
    ],
    deger: [
      "Toplantılar rakam tartışmasından karara geçer.",
      "Bir sapmanın nedeni dakikalar içinde bulunur.",
      "Fiyat ve maliyet değişimleri kârlılığa yansımadan görülür.",
    ],
    imza: {
      tur: "ekran",
      baslik: "Gerçek bir örnek: alış fiyatı analizi",
      aciklama: "ADN ERP'nin fiyat analizi ekranı alış sepetinin fiyat endeksini, en çok artan ürünleri ve fiyat farkının maliyete etkisini gösterir. Ekran demo verisiyle alınmıştır.",
      ekran: "fiyat-analizi",
    },
    ilgili: ["yapay-zeka-cozumleri", "yazilim-entegrasyonu", "is-surecleri-otomasyonu"],
    sektorler: ["gida-uretim", "toptan-ticaret"],
    kaynaklar: ["erp-nedir"],
    sss: [
      { soru: "Power BI gibi araçlarla çalışıyor musunuz?", cevap: "Evet; ihtiyaca göre uygulama içi raporlar ya da BI araçlarına düzenli veri sağlama kurulabilir. Önemli olan, göstergenin tanımının tek bir yerde durmasıdır." },
      { soru: "Tahminler ne kadar güvenilir?", cevap: "Tahmin, varsayımları kadar güvenilirdir. Bu yüzden nakit akışı gibi tahminlerde hangi açık belgelerin ve varsayımların kullanıldığını ekranda gösteririz; tahmini gerçekleşmiş rakam gibi sunmayız." },
    ],
  },
  {
    slug: "yapay-zeka-cozumleri",
    ad: "Uygulanabilir yapay zekâ çözümleri",
    kisaAd: "Yapay zekâ çözümleri",
    ozet: "Belge okuma, sınıflandırma ve öneri gibi ölçülebilir işler için, verinizi koruyan yapay zekâ kullanımı.",
    metaBaslik: "İşletmeler İçin Yapay Zekâ Çözümleri",
    metaAciklama: "Belge okuma, eşleştirme ve öneri gibi ölçülebilir işlerde yapay zekâ: yerel model seçeneği, veri paylaşım onayı, insan onayı ve sınırları açıkça belirtilmiş kullanım.",
    giris:
      "Yapay zekâ, işletmede ancak ölçülebilir bir işi daha iyi yaptığında değer üretir: bir faturayı okumak, bir ürünü doğru kategoriye koymak, bir sohbetten doğru rapora ulaşmak. Bizim yaklaşımımız gösterişli bir sohbet penceresi değil, belirli bir işte ölçülmüş bir iyileşme aramaktır.",
    sorun: {
      baslik: "Yapay zekâ projeleri neden hayal kırıklığı yaratır?",
      paragraflar: [
        "Hedef belirsizdir ('yapay zekâ kullanalım'), başarı ölçütü yoktur ve veri gizliliği sonradan düşünülür. Sonuç, denemede etkileyici görünen ama günlük işte güvenilmeyen bir araçtır.",
        "Dil modelleri ikna edici biçimde yanlış cevap üretebilir. İşletme verisi üzerinde çalışan bir sistem, cevabının kaynağını göstermeli ve mali etkisi olan bir kararı tek başına vermemelidir.",
      ],
    },
    yaklasim: {
      baslik: "Yaklaşımımız",
      maddeler: [
        { baslik: "Tek iş, tek ölçüt", metin: "Örneğin 'gelen faturaların satırlarını doğru stok kartına eşleştirme oranı'. Önce elle yapılan işin ölçümü alınır, sonra iyileşme ölçülür." },
        { baslik: "Veri yerinde kalır", metin: "Mümkün olduğunda yerel çalışan modeller tercih edilir. Bulut modeli kullanılacaksa veri paylaşımı varsayılan olarak kapalıdır ve şirket bazında açık onay gerekir." },
        { baslik: "Kaynak gösteren cevap", metin: "Sistem verdiği cevabın hangi kayıtlara dayandığını gösterir; dayanağı olmayan sayı üretmez." },
        { baslik: "İnsan onayı", metin: "Öneri ile karar ayrıdır: sistem önerir, kullanıcı onaylar; onaylanan öneriden sistem öğrenir." },
      ],
    },
    neZaman: [
      "Belgelerden (fatura, irsaliye, sipariş) elle veri aktarıyorsanız",
      "Binlerce kalemi sınıflandırmanız veya eşleştirmeniz gerekiyorsa",
      "Kullanıcılarınız rapora menülerle değil soruyla ulaşmak istiyorsa",
      "Geçmiş veriden öneri (ölçü, miktar, tedarikçi) çıkarmak istiyorsanız",
    ],
    surec: [
      { baslik: "Kullanım durumu seçimi", metin: "Ölçülebilir, tekrarlı ve değerli tek bir iş." },
      { baslik: "Temel ölçüm", metin: "Bugün bu iş ne kadar sürede, hangi doğrulukla yapılıyor?" },
      { baslik: "Model ve veri politikası", metin: "Yerel mi bulut mu, hangi veri, hangi onayla." },
      { baslik: "Deneme", metin: "Gerçek örneklerle doğruluk ölçümü; hatalı sonuçların incelenmesi." },
      { baslik: "Kontrollü kullanım", metin: "Öneri-onay akışı, izleme, geri bildirimle iyileştirme." },
    ],
    teknik: [
      { ad: "Modeller", metin: "Yerel (ör. Ollama ile çalışan açık modeller) ya da onaylı bulut sağlayıcılar." },
      { ad: "Araç kullanımı", metin: "Model veriye doğrudan değil, yetkiye göre filtrelenmiş araçlar üzerinden erişir; kullanıcının göremediği veriyi model de göremez." },
      { ad: "Doğrulama", metin: "Sayısal cevaplar kaynak kayıtlarla karşılaştırılır; tutmayan cevap gösterilmez." },
      { ad: "Gizlilik", metin: "Şirket bazında bulut paylaşım onayı, kişisel verinin ayıklanması, kayıt politikası." },
    ],
    deger: [
      "Belirli bir işte ölçülmüş zaman tasarrufu ve hata azalması.",
      "Verinin nereye gittiği bilinir ve denetlenir.",
      "Kullanıcı sisteme güvenir çünkü cevabın kaynağını görür.",
    ],
    imza: {
      tur: "sinirlar",
      baslik: "Ne yapar, ne yapmaz",
      yapar: [
        "Belge satırlarını okuyup eşleştirme önerir",
        "Kayıtları sınıflandırır, benzerleri bulur",
        "Soruya, kaynağını göstererek rapor verisiyle cevap verir",
        "Geçmiş onaylı kararlardan öneri çıkarır",
      ],
      yapmaz: [
        "Mali etkisi olan kaydı insan onayı olmadan oluşturmaz",
        "Kullanıcının yetkisi dışındaki veriye erişmez",
        "Onay verilmeden şirket verisini buluta göndermez",
        "Dayanağı olmayan bir rakamı kesinmiş gibi sunmaz",
      ],
    },
    ilgili: ["veri-analitigi", "is-surecleri-otomasyonu", "yazilim-entegrasyonu"],
    sektorler: ["gida-uretim", "uretim"],
    kaynaklar: ["erp-nedir"],
    sss: [
      { soru: "Verilerimiz yapay zekâ şirketlerine gider mi?", cevap: "Varsayılan olarak hayır. Yerel model kullanıldığında veri bilgisayarınızdan ya da sunucunuzdan çıkmaz. Bulut modeli kullanılacaksa şirket bazında açık onay gerekir ve hangi verinin gönderileceği sınırlandırılır." },
      { soru: "Yapay zekâ çalışanlarımızın yerini alır mı?", cevap: "Hedeflediğimiz kullanım tekrar eden okuma, eşleştirme ve arama işlerini azaltmaktır. Karar ve onay insanda kalır." },
      { soru: "Ne kadar doğru çalışır?", cevap: "Bunu sizin verinizle, projenin başında ölçeriz. Genel bir doğruluk oranı vaat etmiyoruz; deneme aşamasının çıktısı tam olarak bu ölçümdür." },
    ],
  },
];

export const hizmetBul = (slug: string) => HIZMETLER.find((h) => h.slug === slug);
