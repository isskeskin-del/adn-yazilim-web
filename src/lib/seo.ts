import type { Metadata } from "next";
import { KURUCU, SITE, SIRKET, mutlak } from "./site";
import { kurumsal, medya, seoGenel, sistemSayfasi } from "./icerik";
import type { SeoAlanlari } from "./icerik-tipleri";

type SayfaMeta = {
  baslik: string;            // marka eki otomatik eklenir (ana sayfa hariç)
  aciklama: string;          // 120–160 karakter hedef
  yol: string;               // "/hizmetler/veri-aktarimi/"
  gorsel?: string;           // /og/... (yoksa varsayılan)
  indekslenmesin?: boolean;
  tur?: "website" | "article";
  yayin?: string;
  guncelleme?: string;
  seo?: SeoAlanlari;          // panelde girilen sayfa/makale SEO alanları
};

export const VARSAYILAN_OG = "/og/varsayilan.png";

/** Sayfa meta verisi. Sistem sayfalarında yönetim panelinde yayınlanmış SEO alanları koddaki değerlerin önüne geçer. */
export function sayfaMeta(kod: SayfaMeta): Metadata {
  const o = kod.seo ?? sistemSayfasi(kod.yol)?.icerik.seo;
  const genel = seoGenel();
  const m: SayfaMeta = {
    ...kod,
    baslik: o?.baslik || kod.baslik,
    aciklama: o?.aciklama || kod.aciklama,
    indekslenmesin: kod.indekslenmesin || o?.robots === "noindex",
  };
  const tamBaslik = m.yol === "/" ? `${SITE.ad} — ${m.baslik}` : `${m.baslik} | ${SITE.ad}`;
  const gorsel = medya(o?.ogGorsel)?.url ?? m.gorsel ?? medya(genel.varsayilanOgGorsel)?.url ?? VARSAYILAN_OG;
  const kanonik = o?.canonical ? (o.canonical.startsWith("/") ? mutlak(o.canonical) : o.canonical) : mutlak(m.yol);
  const ogBaslik = o?.ogBaslik || tamBaslik, ogAciklama = o?.ogAciklama || m.aciklama;
  return {
    title: { absolute: tamBaslik },
    description: m.aciklama,
    alternates: { canonical: kanonik },
    robots: m.indekslenmesin ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: m.tur ?? "website",
      locale: SITE.yerel,
      siteName: SITE.ad,
      url: kanonik,
      title: ogBaslik,
      description: ogAciklama,
      images: [{ url: mutlak(gorsel), width: 1200, height: 630, alt: `${SITE.ad} — ${m.baslik}` }],
      ...(m.tur === "article" ? { publishedTime: m.yayin, modifiedTime: m.guncelleme ?? m.yayin } : {}),
    },
    twitter: { card: "summary_large_image", title: ogBaslik, description: ogAciklama, images: [mutlak(gorsel)] },
  };
}

// ---------- Yapılandırılmış veri (schema.org). Yalnız gerçek ve sayfa içeriğiyle uyumlu alanlar; puan/yorum YOK. ----------
export const orgId = () => `${SITE.url}/#organizasyon`;

export const kurucuLd = () => ({ "@type": "Person", "@id": `${SITE.url}/hakkimizda/#kurucu`, name: KURUCU.ad, jobTitle: KURUCU.unvan, url: mutlak("/hakkimizda/") });

export function organizationLd() {
  const ld: Record<string, unknown> = {
    "@type": "Organization",
    "@id": orgId(),
    name: SITE.ad,
    url: SITE.url + "/",
    logo: { "@type": "ImageObject", url: mutlak("/brand/adn-yazilim-logo.png"), width: 1200 },
    description: SITE.aciklama,
  };
  const ozelLogo = medya(kurumsal().logo);
  if (ozelLogo) ld.logo = { "@type": "ImageObject", url: mutlak(ozelLogo.url), ...(ozelLogo.genislik ? { width: ozelLogo.genislik } : {}) };
  ld.founder = kurucuLd();
  if (SIRKET.unvan) ld.legalName = SIRKET.unvan;
  const k = kurumsal();
  if (k.eposta || SIRKET.eposta) ld.email = k.eposta || SIRKET.eposta;
  if (k.telefon || SIRKET.telefon) ld.telephone = k.telefon || SIRKET.telefon;
  if (k.sosyal.length) ld.sameAs = k.sosyal.map((s) => s.url);
  if (SIRKET.adres) ld.address = { "@type": "PostalAddress", streetAddress: SIRKET.adres, addressLocality: SIRKET.il ?? undefined, addressCountry: "TR" };
  return ld;
}

export function websiteLd() {
  return { "@type": "WebSite", "@id": `${SITE.url}/#site`, url: SITE.url + "/", name: SITE.ad, inLanguage: "tr-TR", publisher: { "@id": orgId() } };
}

export function breadcrumbLd(ogeler: { ad: string; yol: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: ogeler.map((o, i) => ({ "@type": "ListItem", position: i + 1, name: o.ad, item: mutlak(o.yol) })),
  };
}

export function serviceLd(ad: string, aciklama: string, yol: string) {
  return { "@type": "Service", name: ad, description: aciklama, url: mutlak(yol), provider: { "@id": orgId() }, areaServed: { "@type": "Country", name: "Türkiye" }, inLanguage: "tr-TR" };
}

export function softwareLd() {
  return {
    "@type": "SoftwareApplication",
    name: "ADN ERP",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Windows",
    url: mutlak("/urunler/adn-erp/"),
    description: "Çok firmalı, modüler kurumsal kaynak planlama (ERP) yazılımı: finans, muhasebe, stok, satın alma, satış, üretim, proje ve şantiye, insan kaynakları.",
    publisher: { "@id": orgId() },
    inLanguage: "tr-TR",
  };
}

export function articleLd(a: { baslik: string; aciklama: string; yol: string; yayin: string; guncelleme?: string; gorsel?: string; etiketler?: string[]; kategori?: string; yazar?: string }) {
  return {
    "@type": "Article",
    headline: a.baslik,
    description: a.aciklama,
    url: mutlak(a.yol),
    mainEntityOfPage: mutlak(a.yol),
    datePublished: a.yayin,
    dateModified: a.guncelleme ?? a.yayin,
    inLanguage: "tr-TR",
    author: a.yazar === KURUCU.ad ? { ...kurucuLd(), worksFor: { "@id": orgId() } } : a.yazar && a.yazar !== SITE.ad ? { "@type": "Person", name: a.yazar, url: mutlak("/hakkimizda/"), worksFor: { "@id": orgId() } } : { "@id": orgId() },
    publisher: { "@id": orgId() },
    image: mutlak(a.gorsel ?? VARSAYILAN_OG),
    ...(a.kategori ? { articleSection: a.kategori } : {}),
    ...(a.etiketler?.length ? { keywords: a.etiketler.join(", ") } : {}),
  };
}

export function ldGrafi(...ogeler: Record<string, unknown>[]) {
  return { "@context": "https://schema.org", "@graph": ogeler };
}
