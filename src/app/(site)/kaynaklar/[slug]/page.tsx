/* eslint-disable @next/next/no-img-element -- statik dışa aktarım */
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kirinti } from "@/components/Kirinti";
import { CtaBant } from "@/components/CtaBant";
import { JsonLd } from "@/components/JsonLd";
import { ilgiliMakaleler, makaleBul, makaleler, tarihYaz } from "@/lib/kaynaklar";
import { articleLd, breadcrumbLd, ldGrafi, sayfaMeta } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() { return makaleler().map((m) => ({ slug: m.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const m = makaleBul((await params).slug);
  return m ? sayfaMeta({ baslik: m.baslik, aciklama: m.aciklama, yol: `/kaynaklar/${m.slug}/`, tur: "article", yayin: m.yayin, guncelleme: m.guncelleme, gorsel: m.kapak?.url, seo: m.seo }) : {};
}

export default async function MakaleSayfasi({ params }: { params: Promise<{ slug: string }> }) {
  const m = makaleBul((await params).slug);
  if (!m) notFound();
  const yol = `/kaynaklar/${m.slug}/`;
  const ilgili = ilgiliMakaleler(m);
  const kirinti = [{ ad: "Kaynak Merkezi", yol: "/kaynaklar/" }, { ad: m.kategori, yol: `/kaynaklar/kategori/${m.kategoriSlug}/` }, { ad: m.baslik, yol }];
  return (
    <>
      <Kirinti ogeler={kirinti} />
      <article className="kap" aria-labelledby="makale-baslik">
        <header className="sayfa-bas" style={{ paddingInline: 0 }}>
          <p className="etiket"><Link href={`/kaynaklar/kategori/${m.kategoriSlug}/`} style={{ color: "inherit" }}>{m.kategori}</Link></p>
          <h1 id="makale-baslik" className="baslik-1" style={{ maxWidth: "22em" }}>{m.baslik}</h1>
          <p className="giris ust-bosluk-5" style={{ maxWidth: "40em" }}>{m.aciklama}</p>
          <p className="kucuk ust-bosluk-5">{m.yazar} · <time dateTime={m.yayin}>{tarihYaz(m.yayin)}</time>{m.guncelleme ? <> · güncellendi <time dateTime={m.guncelleme}>{tarihYaz(m.guncelleme)}</time></> : null} · {m.okuma} dk okuma</p>
          {m.etiketler.length ? <p className="kucuk ust-bosluk-3">Etiketler: {m.etiketler.join(", ")}</p> : null}
        </header>
        {m.kapak ? <img className="ek-bloklar__kapak" src={m.kapak.url} alt={m.kapak.alt} width={m.kapak.genislik} height={m.kapak.yukseklik} decoding="async" /> : null}
        <div className="hizmet-duzen">
          {m.basliklar.length ? (
            <nav className="hizmet-duzen__yan" aria-label="İçindekiler">
              <p className="etiket etiket--duz">İçindekiler</p>
              <ol>{m.basliklar.map((b) => <li key={b.id}><a href={`#${b.id}`}>{b.metin}</a></li>)}</ol>
            </nav>
          ) : <div />}
          <div className="metin" dangerouslySetInnerHTML={{ __html: m.html }} />
        </div>
      </article>
      {ilgili.length ? (
        <section className="kap bolum--siki" aria-labelledby="ilgili-b">
          <h2 id="ilgili-b" className="etiket">İlgili yazılar</h2>
          <ul className="satirlar">{ilgili.map((x) => <li key={x.slug}><Link href={`/kaynaklar/${x.slug}/`}><span className="satirlar__ad">{x.baslik}</span><span className="satirlar__aciklama">{x.aciklama}</span><span className="satirlar__ok" aria-hidden="true">→</span></Link></li>)}</ul>
        </section>
      ) : null}
      <CtaBant />
      <JsonLd veri={ldGrafi(
        articleLd({ baslik: m.baslik, aciklama: m.aciklama, yol, yayin: m.yayin, guncelleme: m.guncelleme, gorsel: m.kapak?.url, etiketler: m.etiketler, kategori: m.kategori, yazar: m.yazar }),
        breadcrumbLd([{ ad: "Ana sayfa", yol: "/" }, ...kirinti]),
      )} />
    </>
  );
}
