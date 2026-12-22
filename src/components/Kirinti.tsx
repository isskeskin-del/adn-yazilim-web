import Link from "next/link";
import { JsonLd } from "./JsonLd";
import { breadcrumbLd, ldGrafi } from "@/lib/seo";

export type KirintiOgesi = { ad: string; yol: string };

export function Kirinti({ ogeler }: { ogeler: KirintiOgesi[] }) {
  const tam = [{ ad: "Ana Sayfa", yol: "/" }, ...ogeler];
  return (
    <>
      <nav aria-label="Sayfa konumu" className="kirinti kap">
        <ol>
          {tam.map((o, i) => (
            <li key={o.yol}>{i === tam.length - 1 ? <span aria-current="page">{o.ad}</span> : <Link href={o.yol}>{o.ad}</Link>}</li>
          ))}
        </ol>
      </nav>
      <JsonLd veri={ldGrafi(breadcrumbLd(tam))} />
    </>
  );
}
