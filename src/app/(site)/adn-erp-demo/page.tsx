import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { DemoSurumu } from "@/components/DemoSurumu";
import { TalepFormu } from "@/components/TalepFormu";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "ADN ERP Demo Talebi", aciklama: "ADN ERP'yi sektörünüze uygun modüllerle, demo verisi üzerinde canlı görün. Gerçek veri paylaşmanız gerekmez.", yol: "/adn-erp-demo/" });

export default function ErpDemo() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "ADN ERP", yol: "/urunler/adn-erp/" }, { ad: "Demo talebi", yol: "/adn-erp-demo/" }]} />
      <SayfaBasi yol="/adn-erp-demo/" etiket="ADN ERP" baslik="Demo talep edin." giris={<p>Sektörünüzü ve kullanıcı sayınızı paylaşın; demo ortamını size uygun modüllerle hazırlayıp canlı gösterim için zaman önerelim.</p>} />
      <DemoSurumu formAyniSayfada />
      <section className="kap bolum--siki" id="demo-formu">
        <div className="form-duzen">
          <TalepFormu tur="demo" />
          <aside className="form-duzen__yan" aria-label="Demo hakkında">
            <h2>Demoda neler olur?</h2>
            <ul>
              <li>Sizin tipik bir gününüz üzerinden canlı gösterim</li>
              <li>Sorularınıza ekran üzerinde yanıt</li>
              <li>Karşılanan ve karşılanmayan ihtiyaçların açık listesi</li>
            </ul>
            <h2>Satın alma koşulları</h2>
            <p>Tek seferlik satın alma, ömür boyu kullanım. Lansmana özel, paketinizin kapsamındaki 1 yıllık güncelleme ve geliştirme ücretsiz. <Link href="/fiyat-teklifi/">Fiyat ve teklif</Link></p>
            <h2>Verileriniz</h2>
            <p>Demo, demo verisiyle yapılır; gerçek verinizi paylaşmanız gerekmez.</p>
            <p><Link href="/urunler/adn-erp/demo/">Demo süreci hakkında</Link></p>
          </aside>
        </div>
      </section>
    </>
  );
}
