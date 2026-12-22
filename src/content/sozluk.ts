export type Terim = { terim: string; tanim: string; bkz?: { ad: string; yol: string } };

export const SOZLUK: Terim[] = [
  { terim: "API", tanim: "İki yazılımın birbirine veri sorup vermesini sağlayan, kuralları belirlenmiş bağlantı noktası.", bkz: { ad: "Yazılım entegrasyonu", yol: "/hizmetler/yazilim-entegrasyonu/" } },
  { terim: "BOM (reçete)", tanim: "Bir ürünü üretmek için gereken malzeme ve miktarların listesi (Bill of Materials)." },
  { terim: "Cari hesap", tanim: "Bir müşteri ya da tedarikçiyle olan borç-alacak ilişkisinin tutulduğu hesap." },
  { terim: "Dört göz ilkesi", tanim: "Kritik bir işlemi kaydeden kişi ile onaylayan kişinin farklı olması kuralı.", bkz: { ad: "Süreç otomasyonu", yol: "/hizmetler/is-surecleri-otomasyonu/" } },
  { terim: "e-Arşiv fatura", tanim: "e-Fatura kullanıcısı olmayan alıcılara düzenlenen, elektronik ortamda oluşturulup saklanan fatura." },
  { terim: "e-Fatura", tanim: "e-Fatura sistemine kayıtlı taraflar arasında, GİB'in belirlediği UBL-TR biçiminde elektronik olarak düzenlenen fatura." },
  { terim: "Entegratör (özel entegratör)", tanim: "e-Belgelerin gönderimi ve alımı için GİB'den izin almış aracı hizmet sağlayıcı." },
  { terim: "ERP", tanim: "Kurumsal kaynak planlama: işletmenin satış, satın alma, stok, üretim, muhasebe gibi süreçlerini tek veritabanında yürüten yazılım.", bkz: { ad: "ERP nedir?", yol: "/kaynaklar/erp-nedir/" } },
  { terim: "Fire", tanim: "Üretim, depolama ya da hazırlık sırasında oluşan malzeme kaybı." },
  { terim: "Hakediş", tanim: "İnşaat ve taahhüt işlerinde, yapılan iş miktarına göre dönemsel olarak hesaplanan alacak." },
  { terim: "Idempotency (tekrar güvenliği)", tanim: "Aynı isteğin birden fazla işlenmesinin tek işlenmesiyle aynı sonucu vermesi; mükerrer kaydı önler." },
  { terim: "Mizan", tanim: "Belirli bir tarihte tüm hesapların borç, alacak ve bakiyelerini gösteren kontrol tablosu." },
  { terim: "MRP", tanim: "Malzeme ihtiyaç planlaması: reçete, sipariş ve stoktan hareketle ne zaman ne kadar malzeme gerektiğini hesaplama." },
  { terim: "Mutabakat", tanim: "İki kaydın (ör. eski ve yeni sistem, cari ve karşı taraf) karşılaştırılıp farkların açıklanması." },
  { terim: "Puantaj", tanim: "Personelin çalıştığı gün ve saatlerin kaydı; bordronun temel girdisi." },
  { terim: "RLS (satır düzeyi güvenlik)", tanim: "Veritabanının, her kullanıcıya yalnız görmeye yetkili olduğu satırları göstermesi; çok firmalı yapılarda veri ayrımını sağlar.", bkz: { ad: "Teknoloji", yol: "/teknoloji/" } },
  { terim: "Tevkifat", tanim: "KDV'nin bir kısmının alıcı tarafından satıcı adına beyan edilip ödenmesi." },
  { terim: "UBL-TR", tanim: "Türkiye'de e-Belgeler için kullanılan, uluslararası UBL standardına dayalı XML biçimi." },
  { terim: "Webhook", tanim: "Bir sistemde olay gerçekleştiğinde diğer sisteme otomatik gönderilen bildirim." },
  { terim: "Yaşlandırma", tanim: "Alacak ve borçların vadesine göre gruplanması (ör. 0–30, 31–60, 60+ gün)." },
];
