import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { DemoSurumu } from "@/components/DemoSurumu";
import { LansmanBandi } from "@/components/LansmanBandi";
import { CTA } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "ADN ERP Demo Süreci", aciklama: "ADN ERP demosu nasıl işler: ön görüşme, demo verisiyle canlı gösterim, sorular ve teklif. Gerçek veri paylaşmanız gerekmez.", yol: "/urunler/adn-erp/demo/" });

export default function DemoBilgi() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Ürünler", yol: "/urunler/" }, { ad: "ADN ERP", yol: "/urunler/adn-erp/" }, { ad: "Demo", yol: "/urunler/adn-erp/demo/" }]} />
      <SayfaBasi yol="/urunler/adn-erp/demo/" etiket="ADN ERP" baslik="Demo nasıl işler?" giris={<p>Demo bir tanıtım videosu değil, sizin sorularınıza göre yürüyen canlı bir gösterimdir.</p>} />
      <DemoSurumu />
      <section className="kap bolum--siki">
        <ol className="adimlar">
          <li><h3>Kısa ön görüşme</h3><p>Sektörünüz, kullanıcı sayınız, bugün kullandığınız program ve sizi en çok zorlayan süreç.</p></li>
          <li><h3>Hazırlık</h3><p>Demo ortamını sektörünüze uygun modüllerle ve demo verisiyle hazırlarız.</p></li>
          <li><h3>Canlı gösterim</h3><p>Sizin tipik bir gününüz üzerinden: fiş, stok, tahsilat, rapor. Sorular gösterim sırasında.</p></li>
          <li><h3>Açık değerlendirme</h3><p>Karşılanan ve karşılanmayan ihtiyaçlar yazılı olarak; gerekirse aktarım ve uyarlama kapsamı.</p></li>
          <li><h3>Teklif</h3><p>Paket, kullanıcı sayısı, kurulum ve aktarım kapsamına göre; tek seferlik satın alma, ömür boyu kullanım.</p></li>
        </ol>
        <div className="uyari-kutu ust-bosluk-7"><p><strong>Verileriniz:</strong> Demo için gerçek veri paylaşmanız gerekmez. Paylaşmak isterseniz bunu ayrı ve yazılı bir onayla, yalnız demo süresince yaparız.</p></div>
        <div className="dugmeler ust-bosluk-6"><Link className="dugme" href={CTA.demo.yol}>{CTA.demo.ad}</Link></div>
      </section>
      <LansmanBandi />
    </>
  );
}
