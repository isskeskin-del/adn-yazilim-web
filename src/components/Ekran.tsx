import manifest from "@/lib/screenshots.json";

type EkranAdi = keyof typeof manifest;
type Kirpim = { alt?: string; genislik: number; yukseklik: number; genislikler: number[] };
type Kayit = { alt: string; baslik: string; genislik: number; yukseklik: number; genislikler: number[]; yakin?: Kirpim; dar?: Kirpim };
type Props = { ad: EkranAdi; boyutlar?: string; oncelikli?: boolean; aciklama?: string; className?: string };

/** Gerçek ADN ERP ekranı (demo verisi). AVIF → WebP, duyarlı genişlikler, sabit en-boy (CLS önlenir).
 *  Kırpımı tanımlı ekranlarda masaüstünde "yakin", telefonda "dar" kırpım gösterilir (yazılar okunur kalır); görsele tıklayınca tamamı büyüteçte açılır (Buyutec.tsx). */
export function Ekran({ ad, boyutlar = "(max-width: 900px) 100vw, 60vw", oncelikli = false, aciklama, className }: Props) {
  const m: Kayit = manifest[ad];
  const ana: Kirpim = m.yakin ?? m;
  const anaAd = m.yakin ? `${ad}-yakin` : ad;
  const set = (dosya: string, k: Kirpim, uzanti: string) => k.genislikler.map((g) => `/images/urun/${dosya}-${g}.${uzanti} ${g}w`).join(", ");
  const enBuyuk = ana.genislikler[ana.genislikler.length - 1];
  const DAR = "(max-width: 600px)";
  return (
    <figure className={`ekran ${className ?? ""}`}>
      <a className="ekran__cerceve" href={`/images/urun/${ad}-1600.webp`} data-buyut={`ADN ERP — ${m.baslik}`}>
        <picture>
          {m.dar ? <>
            <source media={DAR} type="image/avif" srcSet={set(`${ad}-dar`, m.dar, "avif")} sizes="100vw" width={m.dar.genislik} height={m.dar.yukseklik} />
            <source media={DAR} type="image/webp" srcSet={set(`${ad}-dar`, m.dar, "webp")} sizes="100vw" width={m.dar.genislik} height={m.dar.yukseklik} />
          </> : null}
          <source type="image/avif" srcSet={set(anaAd, ana, "avif")} sizes={boyutlar} />
          <source type="image/webp" srcSet={set(anaAd, ana, "webp")} sizes={boyutlar} />
          <img
            src={`/images/urun/${anaAd}-${enBuyuk}.webp`}
            alt={ana.alt ?? m.alt}
            width={ana.genislik}
            height={ana.yukseklik}
            loading={oncelikli ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={oncelikli ? "high" : "auto"}
          />
        </picture>
        <span className="ekran__buyut"><span aria-hidden="true">⤢</span> Büyüt</span>
      </a>
      <figcaption>
        <span>{aciklama ?? `ADN ERP — ${m.baslik}`}</span>
        <span className="ekran__not">Demo verisi</span>
      </figcaption>
    </figure>
  );
}
export type { EkranAdi };
