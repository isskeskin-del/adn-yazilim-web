import Link from "next/link";

export type SatirOgesi = { ad: string; yol: string; aciklama?: string };

/** Çizgili bağlantı listesi (kart yığını yerine). */
export function Satirlar({ ogeler }: { ogeler: SatirOgesi[] }) {
  return (
    <ul className="satirlar">
      {ogeler.map((o) => (
        <li key={o.yol}>
          <Link href={o.yol}>
            <span className="satirlar__ad">{o.ad}</span>
            {o.aciklama ? <span className="satirlar__aciklama">{o.aciklama}</span> : null}
            <span className="satirlar__ok" aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
