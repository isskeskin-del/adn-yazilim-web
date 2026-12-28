import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { Satirlar } from "@/components/Satirlar";
import { CtaBant } from "@/components/CtaBant";
import { SEKTORLER } from "@/content/sektorler";
import { MODULLER } from "@/content/erp";
import { CTA } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "ADN ERP Sektörel Çözümler", aciklama: "ADN ERP'nin üretim, gıda, toptan ticaret, perakende, inşaat, filo ve hizmet işletmelerinde hangi modüllerle kullanıldığı.", yol: "/urunler/adn-erp/sektorel-cozumler/" });

export default function SektorelCozumler() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Ürünler", yol: "/urunler/" }, { ad: "ADN ERP", yol: "/urunler/adn-erp/" }, { ad: "Sektörel çözümler", yol: "/urunler/adn-erp/sektorel-cozumler/" }]} />
      <SayfaBasi yol="/urunler/adn-erp/sektorel-cozumler/" etiket="ADN ERP" baslik="Aynı ürün, sektöre göre farklı modül seti."
        giris={<p>ADN ERP kurulurken firmanın sektörüne ve iş modeline göre modüller açılır, menü buna göre sadeleşir. Aşağıda her sektör için tipik başlangıç seti var; ayrıntısı sektör sayfasında.</p>} />
      <section className="kap bolum--siki">
        <Satirlar ogeler={SEKTORLER.map((s) => ({
          ad: s.ad,
          yol: `/sektorler/${s.slug}/`,
          aciklama: s.moduller.map((k) => MODULLER.find((m) => m.kod === k)?.ad).filter(Boolean).join(" · "),
        }))} />
      </section>
      <CtaBant baslik="Sektörünüz listede yoksa da konuşalım." birincil={CTA.demo} ikincil={{ ad: "Özel yazılım", yol: "/hizmetler/ozel-yazilim-gelistirme/" }} />
    </>
  );
}
