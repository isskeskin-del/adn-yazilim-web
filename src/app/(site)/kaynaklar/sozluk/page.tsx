import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { JsonLd } from "@/components/JsonLd";
import { SOZLUK } from "@/content/sozluk";
import { slugla } from "@/lib/kaynaklar";
import { ldGrafi, sayfaMeta } from "@/lib/seo";
import { mutlak } from "@/lib/site";

export const metadata = sayfaMeta({ baslik: "Yazılım ve ERP Sözlüğü", aciklama: "ERP, e-Dönüşüm, muhasebe ve yazılım entegrasyonu terimlerinin sade Türkçe açıklamaları.", yol: "/kaynaklar/sozluk/" });

export default function Sozluk() {
  const liste = [...SOZLUK].sort((a, b) => a.terim.localeCompare(b.terim, "tr"));
  return (
    <>
      <Kirinti ogeler={[{ ad: "Kaynak Merkezi", yol: "/kaynaklar/" }, { ad: "Sözlük", yol: "/kaynaklar/sozluk/" }]} />
      <SayfaBasi yol="/kaynaklar/sozluk/" etiket="Kaynak Merkezi" baslik="Yazılım ve ERP sözlüğü" giris={<p>Sitede ve görüşmelerde geçen terimlerin kısa, sade açıklamaları.</p>} />
      <section className="kap bolum--siki">
        <dl className="tanim">
          {liste.map((t) => [
            <dt key={`t-${t.terim}`} id={slugla(t.terim)}>{t.terim}</dt>,
            <dd key={`d-${t.terim}`}>{t.tanim}{t.bkz ? <> <Link href={t.bkz.yol}>{t.bkz.ad} →</Link></> : null}</dd>,
          ])}
        </dl>
      </section>
      <JsonLd veri={ldGrafi({
        "@type": "DefinedTermSet", "@id": mutlak("/kaynaklar/sozluk/#sozluk"), name: "Yazılım ve ERP sözlüğü", inLanguage: "tr-TR",
        hasDefinedTerm: liste.map((t) => ({ "@type": "DefinedTerm", name: t.terim, description: t.tanim, url: mutlak(`/kaynaklar/sozluk/#${slugla(t.terim)}`) })),
      })} />
    </>
  );
}
