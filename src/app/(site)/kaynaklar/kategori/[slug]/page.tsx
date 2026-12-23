import Link from "next/link";
import { notFound } from "next/navigation";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { CtaBant } from "@/components/CtaBant";
import { JsonLd } from "@/components/JsonLd";
import { kategoriler, makaleler, tarihYaz } from "@/lib/kaynaklar";
import { breadcrumbLd, ldGrafi, sayfaMeta } from "@/lib/seo";

// Panelde kategori açıklaması boşsa kullanılır (her kategori sayfasının kendi açıklaması olsun).
const ACIKLAMA: Record<string, string> = {
  "maliyet-ve-stok": "Üretim maliyeti hesaplama, stok takibi, şantiye maliyeti ve hakediş: rakamlı örneklerle adım adım hesaplama ve takip rehberleri.",
  "gecis-ve-veri": "ERP'ye ve yeni programa geçiş rehberleri: Excel'den ve eski programdan veri taşıma, hazırlık, deneme aktarımı ve canlıya alma adımları.",
  "temel-kavramlar": "ERP nedir, muhasebe programından farkı ne? İşletme yazılımlarının temel kavramlarını teknik terime boğmadan, örneklerle anlatan yazılar.",
  "karar-rehberi": "Hazır paket mi, özel yazılım mı; ERP seçerken neye bakmalı? Yazılım kararı vermeden önce sorulacak sorular ve uygulamadan dersler.",
};
export const dynamicParams = false;
export function generateStaticParams() { return kategoriler().map((k) => ({ slug: k.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const k = kategoriler().find((x) => x.slug === slug);
  return k ? sayfaMeta({ baslik: `${k.ad} Yazıları`, aciklama: k.aciklama && k.aciklama.length >= 70 ? k.aciklama : ACIKLAMA[k.slug] ?? `${k.ad}: ERP, yazılım seçimi ve veri aktarımı üzerine ADN Yazılım Kaynak Merkezi’nden sade ve uygulanabilir rehber yazılar.`, yol: `/kaynaklar/kategori/${k.slug}/` }) : {};
}

export default async function KategoriSayfasi({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const k = kategoriler().find((x) => x.slug === slug);
  if (!k) notFound();
  const yol = `/kaynaklar/kategori/${k.slug}/`;
  const liste = makaleler().filter((m) => m.kategoriSlug === k.slug);
  const kirinti = [{ ad: "Kaynak Merkezi", yol: "/kaynaklar/" }, { ad: k.ad, yol }];
  return (
    <>
      <Kirinti ogeler={kirinti} />
      <SayfaBasi etiket="Kategori" baslik={k.ad} giris={k.aciklama || ACIKLAMA[k.slug] ? <p>{k.aciklama || ACIKLAMA[k.slug]}</p> : undefined} />
      <section className="kap bolum--siki" aria-label={`${k.ad} yazıları`}>
        <ul className="satirlar">
          {liste.map((m) => (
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
      <CtaBant koyu={false} />
      <JsonLd veri={ldGrafi(breadcrumbLd([{ ad: "Ana sayfa", yol: "/" }, ...kirinti]))} />
    </>
  );
}
