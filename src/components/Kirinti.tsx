import Link from "next/link";
import { GeriCubugu } from "./GeriCubugu";
import { JsonLd } from "./JsonLd";
import { breadcrumbLd, ldGrafi } from "@/lib/seo";

export type KirintiOgesi = { ad: string; yol: string };

export function Kirinti({ ogeler }: { ogeler: KirintiOgesi[] }) {
  const tam = [{ ad: "Ana Sayfa", yol: "/" }, ...ogeler];
  const ust = tam[tam.length - 2] ?? tam[0]!;
  return (
    <>
      <nav aria-label="Sayfa konumu" className="kirinti kap">
        <Link className="kirinti__geri" href={ust.yol} aria-label={`Geri dön: ${ust.ad}`}><span aria-hidden="true">←</span> {ust.ad}</Link>
        <ol>
          {tam.map((o, i) => (
            <li key={o.yol}>{i === tam.length - 1 ? <span aria-current="page">{o.ad}</span> : <Link href={o.yol}>{o.ad}</Link>}</li>
          ))}
        </ol>
      </nav>
      <GeriCubugu ad={ust.ad} yol={ust.yol} />
      <JsonLd veri={ldGrafi(breadcrumbLd(tam))} />
    </>
  );
}
