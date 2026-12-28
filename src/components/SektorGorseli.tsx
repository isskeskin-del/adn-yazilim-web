/* eslint-disable @next/next/no-img-element -- statik dışa aktarım, SVG */
const ALT: Record<string, string> = {
  "uretim": "Üretim: fabrika, üretim bandı ve robot kol çizimi",
  "gida-uretim": "Gıda üretimi: kazan, terazi ve malzeme kavanozları çizimi",
  "toptan-ticaret": "Toptan ticaret: depo rafları ve forklift çizimi",
  "perakende": "Perakende: mağaza vitrini, raf ve barkod çizimi",
  "insaat": "İnşaat: kule vinç, yükselen bina ve kamyon çizimi",
  "filo-is-makinesi": "Filo ve iş makinesi: damperli kamyon, ekskavatör ve yakıt göstergesi çizimi",
  "hizmet-isletmeleri": "Hizmet işletmeleri: takvim, iş listesi ve grafik çizimi",
};
/** Sektör çizimi: public/images/sektor/<slug>.svg (kendi çizimimiz). */
export function SektorGorseli({ slug, buyuk = false }: { slug: string; buyuk?: boolean }) {
  return <img className={buyuk ? "sektor-gorseli sektor-gorseli--buyuk" : "sektor-gorseli"} src={`/images/sektor/${slug}.svg`} alt={ALT[slug] ?? ""} width={640} height={360} loading={buyuk ? "eager" : "lazy"} decoding="async" />;
}
