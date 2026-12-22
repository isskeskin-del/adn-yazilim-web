// Site genel ayarları. Şirket/iletişim alanları BİLİNMEDİĞİ için null; uydurulmaz.
// Yayın öncesi doldurulması gerekenler `npm run yayin-kontrol` ile listelenir (scripts/yayin-kontrol.mjs).

export const SITE = {
  ad: "ADN Yazılım",
  alanAdi: "adnyazilim.com",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://adnyazilim.com").replace(/\/$/, ""),
  dil: "tr",
  yerel: "tr_TR",
  // Gelecekte "en" eklenince hreflang ve dil bazlı sitemap üretimi açılır (lib/seo.ts). İçerik hazır olmadan eklenmez.
  diller: ["tr"] as const,
  aciklama:
    "ADN Yazılım; işletmeler için kendi yazılım ürünlerini geliştiren ve işletmeye özel yazılım, entegrasyon, veri aktarımı ve otomasyon çözümleri üreten yazılım şirketi. Amiral gemisi ürün: ADN ERP.",
  imza: "İşinizi anlayan yazılım.",
} as const;

/** Yayın öncesi kullanıcı tarafından doldurulacak şirket bilgileri. null olan alan sitede GÖSTERİLMEZ. */
export const SIRKET: {
  unvan: string | null;
  vergiDairesiNo: string | null;
  mersis: string | null;
  adres: string | null;
  il: string | null;
  eposta: string | null;
  telefon: string | null;
  kvkkBasvuruEposta: string | null;
} = {
  unvan: null,
  vergiDairesiNo: null,
  mersis: null,
  adres: null,
  il: null,
  eposta: null,
  telefon: null,
  kvkkBasvuruEposta: null,
};

export const hukukTamamMi = () => Boolean(SIRKET.unvan && SIRKET.adres && SIRKET.kvkkBasvuruEposta);

export type NavOgesi = { ad: string; yol: string };
export const ANA_MENU: NavOgesi[] = [
  { ad: "Ürünler", yol: "/urunler/" },
  { ad: "Hizmetler", yol: "/hizmetler/" },
  { ad: "Sektörler", yol: "/sektorler/" },
  { ad: "Teknoloji", yol: "/teknoloji/" },
  { ad: "Kaynak Merkezi", yol: "/kaynaklar/" },
  { ad: "Hakkımızda", yol: "/hakkimizda/" },
  { ad: "İletişim", yol: "/iletisim/" },
];

export const CTA = {
  birincil: { ad: "Projenizi Konuşalım", yol: "/proje-talebi/" },
  ikincil: { ad: "ADN ERP'yi Keşfedin", yol: "/urunler/adn-erp/" },
  demo: { ad: "Demo talep edin", yol: "/adn-erp-demo/" },
} as const;

export const mutlak = (yol: string) => `${SITE.url}${yol.startsWith("/") ? yol : `/${yol}`}`;
