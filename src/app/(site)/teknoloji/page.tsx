import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { CtaBant } from "@/components/CtaBant";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Teknoloji ve Mühendislik Yaklaşımı", aciklama: "ADN Yazılım'ın kullandığı teknolojiler ve mühendislik ilkeleri: PostgreSQL ve satır düzeyi güvenlik, otomatik test, kontrollü veritabanı geçişleri, yerel yapay zekâ.", yol: "/teknoloji/" });

const KATMANLAR = [
  { ad: "Masaüstü uygulamalar", metin: "Python ve Qt (PySide6). Klavye öncelikli ekranlar, açık/koyu tema, ölçeklenebilir arayüz." },
  { ad: "Web", metin: "TypeScript, React tabanlı çerçeveler, statik üretim ve sunucusuz fonksiyonlar. Bu site de böyle çalışır." },
  { ad: "Veritabanı", metin: "PostgreSQL. Çok firmalı yapılarda satır düzeyi güvenlik (RLS): firma ayrımı uygulama koduna değil veritabanına dayanır." },
  { ad: "Entegrasyon", metin: "REST/SOAP API, imzalı webhook, XML/CSV/Excel dosya alışverişi; tekrar önleme ve hata kuyruğu." },
  { ad: "Yapay zekâ", metin: "Varsayılan yerel model (Ollama); bulut sağlayıcı yalnız firma onayıyla. Model veriye yetki filtreli araçlar üzerinden erişir." },
  { ad: "Belgeler", metin: "e-Dönüşüm için UBL-TR belge üretimi ve doğrulama; PDF ve Excel çıktıları." },
];
const ILKELER = [
  { ad: "Önce test", metin: "ADN ERP'nin otomatik test paketi binlerce testten oluşur ve her değişiklikte ilgili bölüm, sürümden önce tamamı çalıştırılır." },
  { ad: "Geri alınabilir değişiklik", metin: "Veritabanı değişiklikleri numaralı geçiş dosyalarıyla yapılır; güncelleme öncesi yedek alınır, yönetici onayı olmadan uygulanmaz." },
  { ad: "Kayıt silinmez, düzeltilir", metin: "Onaylı mali belgeler silinmez; düzeltme kaydıyla netlenir. Kim, ne zaman, ne yaptı izlenir." },
  { ad: "Sırlar kodda durmaz", metin: "Parolalar tek yönlü özetlenir; makinede saklanan sırlar işletim sisteminin şifreleme hizmetiyle korunur." },
  { ad: "Açık kaynak temel", metin: "Lisans maliyeti ve tedarikçi bağımlılığı yaratmayan, olgun açık kaynak bileşenler." },
  { ad: "Sınırı söylemek", metin: "Bir özelliğin olmadığı ya da dış hizmet gerektirdiği yerde bunu ürün sayfasında açıkça yazarız." },
];

export default function Teknoloji() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Teknoloji", yol: "/teknoloji/" }]} />
      <SayfaBasi yol="/teknoloji/" etiket="Teknoloji" baslik="Sıkıcı derecede sağlam teknoloji, dikkatli mühendislik."
        giris={<p>Moda olan teknolojiyi değil, on yıl sonra da bakımı yapılabilecek olanı seçiyoruz. Asıl fark, teknolojiden çok onu kullanma disiplininde.</p>} />
      <section className="kap bolum--siki" aria-labelledby="katman-b">
        <h2 id="katman-b" className="baslik-2 alt-bosluk-6">Kullandığımız teknolojiler</h2>
        <dl className="tanim">{KATMANLAR.map((k) => [<dt key={`t${k.ad}`}>{k.ad}</dt>, <dd key={`d${k.ad}`}>{k.metin}</dd>])}</dl>
      </section>
      <section className="bolum koyu" aria-labelledby="ilke-b">
        <div className="kap">
          <h2 id="ilke-b" className="baslik-2 alt-bosluk-7">Mühendislik ilkeleri</h2>
          <div className="ozellik-izgara">{ILKELER.map((i) => <div key={i.ad}><h3>{i.ad}</h3><p>{i.metin}</p></div>)}</div>
        </div>
      </section>
      <CtaBant koyu={false} />
    </>
  );
}
