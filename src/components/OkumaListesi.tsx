import Link from "next/link";
import { makaleBul } from "@/lib/kaynaklar";

/** Ürün/hizmet/sektör sayfasından Kaynak Merkezi'ne iç bağlantı. Yayında olmayan makale atlanır; hiçbiri yoksa bölüm çıkmaz. */
export function OkumaListesi({ sluglar, id = "okuma-b" }: { sluglar: string[]; id?: string }) {
  const liste = sluglar.map(makaleBul).filter((m): m is NonNullable<typeof m> => Boolean(m));
  if (!liste.length) return null;
  return (
    <section className="kap bolum--siki" aria-labelledby={id}>
      <h2 id={id} className="baslik-3 alt-bosluk-5">Konuyla ilgili rehberler</h2>
      <ul className="satirlar">{liste.map((m) => <li key={m.slug}><Link href={`/kaynaklar/${m.slug}/`}><span className="satirlar__ad">{m.baslik}</span><span className="satirlar__aciklama">{m.aciklama}</span><span className="satirlar__ok" aria-hidden="true">→</span></Link></li>)}</ul>
    </section>
  );
}
