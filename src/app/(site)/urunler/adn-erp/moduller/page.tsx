import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { DurumAciklama, Durum } from "@/components/Durum";
import { ModulTablosu } from "@/components/ModulTablosu";
import { CtaBant } from "@/components/CtaBant";
import { GELISTIRILEN, MODULLER } from "@/content/erp";
import { CTA } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({
  baslik: "ERP Modülleri: Stok, Muhasebe, Üretim, Satış",
  aciklama: "ADN ERP'nin 25 lisanslanabilir modülü: ne yaptıkları, hangi pakette oldukları ve durumları (mevcut, geliştirildi, planlı, dış entegrasyon gerekir).",
  yol: "/urunler/adn-erp/moduller/",
});

export default function Moduller() {
  const kategoriler = Array.from(new Set(MODULLER.map((m) => m.kategori)));
  return (
    <>
      <Kirinti ogeler={[{ ad: "Ürünler", yol: "/urunler/" }, { ad: "ADN ERP", yol: "/urunler/adn-erp/" }, { ad: "Modüller", yol: "/urunler/adn-erp/moduller/" }]} />
      <SayfaBasi yol="/urunler/adn-erp/moduller/" etiket="ADN ERP" baslik="ERP modülleri ve durumları"
        giris={<p>Bu liste ürünün kendi modül kaydından (lisans kataloğu) çıkarılmıştır. Her satırın yanında bugünkü durumu yazar; bir özelliğin olmadığı yerde “var” demiyoruz.</p>} />
      <section className="kap bolum--siki" aria-labelledby="durum-b">
        <h2 id="durum-b" className="etiket">Durum etiketleri</h2>
        <DurumAciklama />
      </section>
      {kategoriler.map((k) => (
        <section key={k} className="kap bolum--siki" aria-labelledby={`k-${k}`}>
          <h2 id={`k-${k}`} className="baslik-3 alt-bosluk-5">{k}</h2>
          <ModulTablosu kodlar={MODULLER.filter((m) => m.kategori === k).map((m) => m.kod)} />
        </section>
      ))}
      <section className="kap bolum" aria-labelledby="gel-b">
        <h2 id="gel-b" className="baslik-2 alt-bosluk-5">Geliştirildi, yayına hazırlanıyor</h2>
        <p className="metin alt-bosluk-6">Aşağıdaki yetenekler geliştirildi ve testleri geçti; güncel sürüm paketine ve kurulumlara henüz alınmadı. Demo görüşmesinde durumunu ve tarihini birlikte konuşuruz.</p>
        <div className="tablo-kap"><table className="tablo"><thead><tr><th scope="col">Yetenek</th><th scope="col">Kapsam</th><th scope="col">Durum</th></tr></thead>
          <tbody>{GELISTIRILEN.map((g) => <tr key={g.ad}><th scope="row">{g.ad}</th><td>{g.aciklama}</td><td><Durum kod="gelistirildi" /></td></tr>)}</tbody></table></div>
        <p className="kucuk ust-bosluk-6">Ürün içinde bulunmayanlar: bankalarla canlı bağlantı, ödeme sağlayıcı bağlantısı, kasa (POS) yazılımı, mobil uygulama. Bunlar ihtiyaç hâlinde ayrı entegrasyon projesi olarak değerlendirilir.</p>
      </section>
      <CtaBant baslik="Hangi modüllere ihtiyacınız olduğunu birlikte çıkaralım." birincil={CTA.demo} ikincil={{ ad: "ADN ERP genel bakış", yol: "/urunler/adn-erp/" }} />
    </>
  );
}
