import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { CtaBant } from "@/components/CtaBant";
import { kategoriler, makaleler, tarihYaz } from "@/lib/kaynaklar";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "ERP, Stok ve Maliyet Rehberleri", aciklama: "ERP seçimi, stok takibi, üretim maliyeti, hakediş ve veri aktarımı üzerine rakamlı örneklerle sade, uygulanabilir rehberler ve yazılım sözlüğü.", yol: "/kaynaklar/" });

export default function Kaynaklar() {
  const liste = makaleler();
  const katlar = kategoriler();
  return (
    <>
      <Kirinti ogeler={[{ ad: "Kaynak Merkezi", yol: "/kaynaklar/" }]} />
      <SayfaBasi yol="/kaynaklar/" etiket="Kaynak Merkezi" baslik="Karar vermeden önce okunacaklar."
        giris={<p>Yazılım seçimi, ERP geçişi ve veri aktarımı üzerine, satış broşürü dilinden uzak, uygulanabilir rehberler.</p>}
        yan={<p><Link className="ok-baglanti" href="/kaynaklar/sozluk/">Yazılım sözlüğü</Link></p>} />
      {katlar.map((k) => (
        <section key={k.slug} className="kap bolum--siki" aria-labelledby={`k-${k.slug}`}>
          <h2 id={`k-${k.slug}`} className="etiket"><Link href={`/kaynaklar/kategori/${k.slug}/`} style={{ color: "inherit" }}>{k.ad}</Link></h2>
          <ul className="satirlar">
            {liste.filter((m) => m.kategoriSlug === k.slug).map((m) => (
              <li key={m.slug}>
                <Link href={`/kaynaklar/${m.slug}/`}>
                  <span className="satirlar__ad">{m.baslik}</span>
                  <span className="satirlar__aciklama">{m.aciklama}<br /><span className="kucuk">{tarihYaz(m.yayin)} · {m.okuma} dk okuma</span></span>
                  <span className="satirlar__ok" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <CtaBant koyu={false} />
    </>
  );
}
