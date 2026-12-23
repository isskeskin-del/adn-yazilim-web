import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { Ekran } from "@/components/Ekran";
import { Sss } from "@/components/Sss";
import { CtaBant } from "@/components/CtaBant";
import { JsonLd } from "@/components/JsonLd";
import { HIZMETLER, hizmetBul, type Imza } from "@/content/hizmetler";
import { SEKTORLER } from "@/content/sektorler";
import { OkumaListesi } from "@/components/OkumaListesi";
import { ldGrafi, sayfaMeta, serviceLd } from "@/lib/seo";

const OKUMALAR: Record<string, string[]> = {
  "ozel-yazilim-gelistirme": ["ozel-yazilim-ne-zaman-gerekir", "erp-ve-muhasebe-programi-farki"],
  "masaustu-yazilim-gelistirme": ["ozel-yazilim-ne-zaman-gerekir", "erp-nedir"],
  "web-uygulama-gelistirme": ["ozel-yazilim-ne-zaman-gerekir", "santiye-maliyeti-ve-hakedis-takibi"],
  "yazilim-entegrasyonu": ["erp-ve-muhasebe-programi-farki", "stok-takibi-nasil-yapilir"],
  "veri-aktarimi": ["excelden-erpye-gecis", "erp-gecis-sureci"],
  "is-surecleri-otomasyonu": ["muhasebe-masasindan-erpye", "santiye-maliyeti-ve-hakedis-takibi"],
  "veri-analitigi": ["uretim-maliyeti-nasil-hesaplanir", "stok-takibi-nasil-yapilir"],
  "yapay-zeka-cozumleri": ["ozel-yazilim-ne-zaman-gerekir", "muhasebe-masasindan-erpye"],
};

export const dynamicParams = false;
export function generateStaticParams() { return HIZMETLER.map((h) => ({ slug: h.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const h = hizmetBul((await params).slug);
  return h ? sayfaMeta({ baslik: h.metaBaslik, aciklama: h.metaAciklama, yol: `/hizmetler/${h.slug}/` }) : {};
}

function ImzaBolumu({ imza }: { imza: Imza }) {
  switch (imza.tur) {
    case "karsilastirma":
      return (
        <div className="tablo-kap"><table className="tablo"><thead><tr>{imza.sutunlar.map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead>
          <tbody>{imza.satirlar.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table></div>
      );
    case "eslestirme":
      return (
        <>
          <p className="kucuk alt-bosluk-6" style={{ fontSize: "1rem" }}>{imza.aciklama}</p>
          <div className="tablo-kap"><table className="tablo"><thead><tr><th scope="col">Kaynak alan</th><th scope="col">Hedef</th><th scope="col">Kural</th></tr></thead>
            <tbody>{imza.satirlar.map((r) => <tr key={r.kaynak}><td><code style={{ fontFamily: "var(--f-mono)", fontSize: "0.88rem" }}>{r.kaynak}</code></td><td>{r.hedef}</td><td>{r.kural}</td></tr>)}</tbody></table></div>
        </>
      );
    case "akis":
      return (
        <>
          <p className="kucuk alt-bosluk-6" style={{ fontSize: "1rem" }}>{imza.aciklama}</p>
          <ol className="akis">{imza.adimlar.map((a) => <li key={a.ad}><strong>{a.ad}</strong><span>{a.not}</span></li>)}</ol>
        </>
      );
    case "ekran":
      return (<><p className="kucuk alt-bosluk-6" style={{ fontSize: "1rem" }}>{imza.aciklama}</p><Ekran ad={imza.ekran} boyutlar="(max-width: 900px) 100vw, 70vw" /></>);
    case "oncesonra":
      return (
        <div className="tablo-kap"><table className="tablo"><thead><tr><th scope="col">Bugün</th><th scope="col">Otomasyonla</th></tr></thead>
          <tbody>{imza.satirlar.map((r) => <tr key={r.once}><td>{r.once}</td><td>{r.sonra}</td></tr>)}</tbody></table></div>
      );
    case "sinirlar":
      return (
        <div className="iki-liste">
          <div><h3>Yapar</h3><ul>{imza.yapar.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div><h3>Yapmaz</h3><ul>{imza.yapmaz.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
      );
  }
}

export default async function HizmetSayfasi({ params }: { params: Promise<{ slug: string }> }) {
  const h = hizmetBul((await params).slug);
  if (!h) notFound();
  const yol = `/hizmetler/${h.slug}/`;
  const ilgili = h.ilgili.map(hizmetBul).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const sektorler = SEKTORLER.filter((s) => h.sektorler.includes(s.slug));
  const bolumler = [
    ["sorun", h.sorun.baslik], ["yaklasim", h.yaklasim.baslik], ["ne-zaman", "Hangi durumlarda gerekir?"], ["imza", h.imza.baslik],
    ["surec", "Proje süreci"], ["teknik", "Teknik yaklaşım"], ["deger", "Beklenen iş değeri"], ["sss", "Sık sorulan sorular"],
  ] as const;
  return (
    <>
      <Kirinti ogeler={[{ ad: "Hizmetler", yol: "/hizmetler/" }, { ad: h.kisaAd, yol }]} />
      <SayfaBasi yol={yol} etiket="Hizmet" baslik={h.ad} giris={<p>{h.giris}</p>} />
      <div className="kap bolum--siki" style={{ paddingTop: 0 }}>
        <div className="hizmet-duzen">
          <nav className="hizmet-duzen__yan" aria-label="Bu sayfada">
            <p className="etiket etiket--duz">Bu sayfada</p>
            <ol>{bolumler.map(([id, ad]) => <li key={id}><a href={`#${id}`}>{ad}</a></li>)}</ol>
          </nav>
          <div>
            <section id="sorun" className="hizmet-blok" aria-labelledby="sorun-b">
              <h2 id="sorun-b" className="baslik-2 alt-bosluk-6">{h.sorun.baslik}</h2>
              <p className="sorun-alinti">{h.sorun.paragraflar[0]}</p>
              {h.sorun.paragraflar.slice(1).map((p) => <p key={p} className="metin ust-bosluk-5">{p}</p>)}
            </section>
            <section id="yaklasim" className="hizmet-blok" aria-labelledby="yaklasim-b">
              <h2 id="yaklasim-b" className="baslik-2 alt-bosluk-6">{h.yaklasim.baslik}</h2>
              <div className="maddeler-iki">{h.yaklasim.maddeler.map((m) => <div key={m.baslik}><h3>{m.baslik}</h3><p>{m.metin}</p></div>)}</div>
            </section>
            <section id="ne-zaman" className="hizmet-blok" aria-labelledby="nz-b">
              <h2 id="nz-b" className="baslik-2 alt-bosluk-6">Hangi durumlarda gerekir?</h2>
              <ul className="onay-liste">{h.neZaman.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
            <section id="imza" className="hizmet-blok" aria-labelledby="imza-b">
              <h2 id="imza-b" className="baslik-2 alt-bosluk-6">{h.imza.baslik}</h2>
              <ImzaBolumu imza={h.imza} />
            </section>
            <section id="surec" className="hizmet-blok" aria-labelledby="surec-b">
              <h2 id="surec-b" className="baslik-2 alt-bosluk-7">Proje süreci</h2>
              <ol className="adimlar" style={{ ["--adim" as string]: h.surec.length }}>{h.surec.map((s) => <li key={s.baslik}><h3>{s.baslik}</h3><p>{s.metin}</p></li>)}</ol>
            </section>
            <section id="teknik" className="hizmet-blok" aria-labelledby="teknik-b">
              <h2 id="teknik-b" className="baslik-2 alt-bosluk-6">Teknik yaklaşım</h2>
              <dl className="tanim">{h.teknik.map((t) => <Fragment key={t.ad}><dt>{t.ad}</dt><dd>{t.metin}</dd></Fragment>)}</dl>
            </section>
            <section id="deger" className="hizmet-blok" aria-labelledby="deger-b">
              <h2 id="deger-b" className="baslik-2 alt-bosluk-6">Beklenen iş değeri</h2>
              <ul className="onay-liste">{h.deger.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
            <section id="sss" className="hizmet-blok" aria-labelledby="sss-b">
              <h2 id="sss-b" className="baslik-2 alt-bosluk-6">Sık sorulan sorular</h2>
              <Sss sorular={h.sss} />
            </section>
            <section className="hizmet-blok" aria-labelledby="ilgili-b">
              <h2 id="ilgili-b" className="etiket">İlgili hizmetler ve sektörler</h2>
              <ul className="satirlar">
                {ilgili.map((x) => <li key={x.slug}><Link href={`/hizmetler/${x.slug}/`}><span className="satirlar__ad">{x.kisaAd}</span><span className="satirlar__aciklama">{x.ozet}</span><span className="satirlar__ok" aria-hidden="true">→</span></Link></li>)}
                {sektorler.map((s) => <li key={s.slug}><Link href={`/sektorler/${s.slug}/`}><span className="satirlar__ad">Sektör: {s.ad}</span><span className="satirlar__aciklama">{s.ozet}</span><span className="satirlar__ok" aria-hidden="true">→</span></Link></li>)}
              </ul>
            </section>
          </div>
        </div>
      </div>
      <OkumaListesi sluglar={OKUMALAR[h.slug] ?? []} />
      <CtaBant baslik={`${h.kisaAd} için ihtiyacınızı konuşalım.`} />
      <JsonLd veri={ldGrafi(serviceLd(h.ad, h.metaAciklama, yol))} />
    </>
  );
}
