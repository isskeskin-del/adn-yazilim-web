import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { Satirlar } from "@/components/Satirlar";
import { CtaBant } from "@/components/CtaBant";
import { SEKTORLER } from "@/content/sektorler";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Sektörler", aciklama: "Üretim, gıda üretimi, toptan ticaret, perakende, inşaat ve hizmet işletmeleri için yazılım ve ERP çözümleri.", yol: "/sektorler/" });

export default function Sektorler() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Sektörler", yol: "/sektorler/" }]} />
      <SayfaBasi yol="/sektorler/" etiket="Sektörler" baslik="Her sektörün tıkandığı yer farklıdır."
        giris={<p>Aynı ERP modülü bir üreticide maliyet sorusuna, bir toptancıda vade sorusuna cevap verir. Sektör sayfalarında önce sorunu, sonra o sorunu karşılayan modülleri ve durumlarını yazdık.</p>} />
      <section className="kap bolum--siki"><Satirlar ogeler={SEKTORLER.map((s) => ({ ad: s.ad, yol: `/sektorler/${s.slug}/`, aciklama: s.ozet }))} /></section>
      <CtaBant />
    </>
  );
}
