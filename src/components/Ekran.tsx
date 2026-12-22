import manifest from "@/lib/screenshots.json";

type EkranAdi = keyof typeof manifest;
type Props = { ad: EkranAdi; boyutlar?: string; oncelikli?: boolean; aciklama?: string; className?: string };

/** Gerçek ADN ERP ekranı (demo verisi). AVIF → WebP, duyarlı genişlikler, sabit en-boy (CLS önlenir). */
export function Ekran({ ad, boyutlar = "(max-width: 900px) 100vw, 60vw", oncelikli = false, aciklama, className }: Props) {
  const m = manifest[ad];
  const set = (uzanti: string) => m.genislikler.map((g) => `/images/urun/${ad}-${g}.${uzanti} ${g}w`).join(", ");
  const enBuyuk = m.genislikler[m.genislikler.length - 1];
  return (
    <figure className={`ekran ${className ?? ""}`}>
      <div className="ekran__cerceve">
        <picture>
          <source type="image/avif" srcSet={set("avif")} sizes={boyutlar} />
          <source type="image/webp" srcSet={set("webp")} sizes={boyutlar} />
          <img
            src={`/images/urun/${ad}-${enBuyuk}.webp`}
            alt={m.alt}
            width={m.genislik}
            height={m.yukseklik}
            loading={oncelikli ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={oncelikli ? "high" : "auto"}
          />
        </picture>
      </div>
      <figcaption>
        <span>{aciklama ?? `ADN ERP — ${m.baslik}`}</span>
        <span className="ekran__not">Demo verisi</span>
      </figcaption>
    </figure>
  );
}
export type { EkranAdi };
