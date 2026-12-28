import Link from "next/link";
import { notFound } from "next/navigation";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { Ekran } from "@/components/Ekran";
import { Sss } from "@/components/Sss";
import { Satirlar } from "@/components/Satirlar";
import { ModulTablosu } from "@/components/ModulTablosu";
import { Durum } from "@/components/Durum";
import { CtaBant } from "@/components/CtaBant";
import { SEKTORLER, sektorBul } from "@/content/sektorler";
import { HIZMETLER } from "@/content/hizmetler";
import { ONE_CIKAN_YETENEKLER } from "@/content/erp";
import { CTA } from "@/lib/site";
import { SektorGorseli } from "@/components/SektorGorseli";
import { OkumaListesi } from "@/components/OkumaListesi";
import { sayfaMeta } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() { return SEKTORLER.map((s) => ({ slug: s.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = sektorBul((await params).slug);
  return s ? sayfaMeta({ baslik: s.metaBaslik, aciklama: s.metaAciklama, yol: `/sektorler/${s.slug}/` }) : {};
}

export default async function SektorSayfasi({ params }: { params: Promise<{ slug: string }> }) {
  const s = sektorBul((await params).slug);
  if (!s) notFound();
  const yol = `/sektorler/${s.slug}/`;
  const gel = ONE_CIKAN_YETENEKLER.filter((g) => s.yetenekler?.includes(g.ad));
  return (
    <>
      <Kirinti ogeler={[{ ad: "Sektörler", yol: "/sektorler/" }, { ad: s.ad, yol }]} />
      <SayfaBasi yol={yol} etiket={`Sektör: ${s.ad}`} baslik={s.h1} giris={<p>{s.giris}</p>} yan={<SektorGorseli slug={s.slug} buyuk />} />
      <section className="kap bolum--siki" aria-labelledby="sorun-b">
        <h2 id="sorun-b" className="baslik-2 alt-bosluk-6">Sık karşılaştığımız sorunlar</h2>
        <div className="maddeler-iki">{s.sorunlar.map((x) => <div key={x.baslik}><h3>{x.baslik}</h3><p>{x.metin}</p></div>)}</div>
      </section>
      <section className="bolum kemik" aria-labelledby="akis-b">
        <div className="kap">
          <h2 id="akis-b" className="baslik-2 alt-bosluk-6">Uçtan uca akış</h2>
          <ol className="akis">{s.akis.map((a) => <li key={a.ad}><strong>{a.ad}</strong><span>{a.not}</span></li>)}</ol>
          <div className="ust-bosluk-7"><Ekran ad={s.ekran} boyutlar="(max-width: 900px) 100vw, 1100px" /></div>
        </div>
      </section>
      <section className="kap bolum" aria-labelledby="modul-b">
        <div className="bolum-bas"><div><p className="etiket">ADN ERP</p><h2 id="modul-b" className="baslik-2">Bu akışı karşılayan modüller</h2></div><p>Durum etiketleri ürünün kendi kataloğundan gelir. Tüm liste: <Link href="/urunler/adn-erp/moduller/">modüller sayfası</Link>.</p></div>
        <ModulTablosu kodlar={s.moduller} />
        {gel.length ? (
          <ul className="satirlar ust-bosluk-6">{gel.map((g) => <li key={g.ad} style={{ padding: "1rem 0", display: "grid", gap: ".4rem" }}><span><strong>{g.ad}</strong> <Durum kod="mevcut" /></span><span className="kucuk">{g.aciklama}</span></li>)}</ul>
        ) : null}
      </section>
      <section className="kap bolum--siki" aria-labelledby="hizmet-b">
        <h2 id="hizmet-b" className="baslik-3 alt-bosluk-5">Ürünün yetmediği yerde</h2>
        <Satirlar ogeler={s.hizmetler.map((k) => HIZMETLER.find((h) => h.slug === k)).filter((h): h is NonNullable<typeof h> => Boolean(h)).map((h) => ({ ad: h.kisaAd, yol: `/hizmetler/${h.slug}/`, aciklama: h.ozet }))} />
      </section>
      <section className="kap bolum--siki" aria-labelledby="sss-b">
        <h2 id="sss-b" className="baslik-2 alt-bosluk-6">Sık sorulan sorular</h2>
        <Sss sorular={s.sss} />
      </section>
      <OkumaListesi sluglar={s.okumalar} />
      <CtaBant baslik={`${s.ad} akışınızı ADN ERP üzerinde görün.`} birincil={CTA.demo} ikincil={CTA.birincil} />
    </>
  );
}
