// Yönetim panelinde oluşturulan özel sayfalar (yalnız yayınlanmış olanlar derlenir). İçerik blok tabanlıdır; ham HTML/betik yoktur.
/* eslint-disable @next/next/no-img-element -- statik dışa aktarım */
import { notFound } from "next/navigation";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { IcerikBloklari } from "@/components/IcerikBloklari";
import { JsonLd } from "@/components/JsonLd";
import { medya, ozelSayfalar } from "@/lib/icerik";
import { breadcrumbLd, ldGrafi, sayfaMeta } from "@/lib/seo";

// Statik dışa aktarım boş parametre listesini kabul etmediği için, hiç özel sayfa yokken tek bir yer tutucu üretilir;
// scripts/rsc-duzle.mjs derleme sonrasında bu yer tutucuyu out/ klasöründen siler.
export const YER_TUTUCU = "__ozel-sayfa-yok";
export const dynamicParams = false;
export function generateStaticParams() {
  const liste = ozelSayfalar().map((s) => ({ ozel: s.yol.split("/").filter(Boolean) }));
  return liste.length ? liste : [{ ozel: [YER_TUTUCU] }];
}
const bul = (parcalar: string[]) => ozelSayfalar().find((s) => s.yol === `/${parcalar.join("/")}/`);

export async function generateMetadata({ params }: { params: Promise<{ ozel: string[] }> }) {
  const s = bul((await params).ozel);
  if (!s) return { robots: { index: false, follow: false } };
  return sayfaMeta({ baslik: s.icerik.seo.baslik || s.baslik, aciklama: s.icerik.seo.aciklama || s.icerik.hero.aciklama || s.baslik, yol: s.yol, seo: s.icerik.seo, gorsel: medya(s.icerik.kapakGorsel)?.url });
}

export default async function OzelSayfa({ params }: { params: Promise<{ ozel: string[] }> }) {
  const s = bul((await params).ozel);
  if (!s) notFound();
  const kapak = medya(s.icerik.kapakGorsel);
  const kirinti = [{ ad: s.baslik, yol: s.yol }];
  return (
    <>
      <Kirinti ogeler={kirinti} />
      <SayfaBasi etiket={s.icerik.hero.etiket || "ADN Yazılım"} baslik={s.icerik.hero.baslik || s.baslik} giris={s.icerik.hero.aciklama ? <p>{s.icerik.hero.aciklama}</p> : undefined} />
      <div className="kap ek-bloklar">
        {kapak ? <img className="ek-bloklar__kapak" src={kapak.url} alt={kapak.alt} width={kapak.genislik} height={kapak.yukseklik} decoding="async" /> : null}
        <IcerikBloklari bloklar={s.icerik.bloklar} medyaCoz={medya} />
      </div>
      {s.icerik.seo.yapilandirilmisVeri !== false ? <JsonLd veri={ldGrafi(breadcrumbLd([{ ad: "Ana sayfa", yol: "/" }, ...kirinti]))} /> : null}
    </>
  );
}
