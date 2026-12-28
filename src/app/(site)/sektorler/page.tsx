import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { SektorGorseli } from "@/components/SektorGorseli";
import { CtaBant } from "@/components/CtaBant";
import { SEKTORLER } from "@/content/sektorler";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Sektöre Göre ERP Programı Çözümleri", aciklama: "Üretim, gıda, toptan ticaret, perakende, inşaat, filo ve hizmet işletmeleri için ERP programı: her sektörün sorunu, iş akışı ve kullandığı modüller.", yol: "/sektorler/" });

export default function Sektorler() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Sektörler", yol: "/sektorler/" }]} />
      <SayfaBasi yol="/sektorler/" etiket="Sektörler" baslik="Her sektörün tıkandığı yer farklıdır."
        giris={<p>Aynı ERP modülü bir üreticide maliyet sorusuna, bir toptancıda vade sorusuna cevap verir. Sektör sayfalarında önce sorunu, sonra o sorunu karşılayan modülleri ve durumlarını yazdık.</p>} />
      <section className="kap bolum--siki"><ul className="kartlar">{SEKTORLER.map((s) => (
        <li key={s.slug}><Link href={`/sektorler/${s.slug}/`}><SektorGorseli slug={s.slug} /><h2 className="kartlar__ad">{s.ad}</h2><span className="kartlar__aciklama">{s.ozet}</span><span className="kartlar__ok" aria-hidden="true">→</span></Link></li>
      ))}</ul></section>
      <CtaBant />
    </>
  );
}
