// Site genel ayarları. Şirket/iletişim alanları BİLİNMEDİĞİ için null; uydurulmaz.
// Yayın öncesi doldurulması gerekenler `npm run yayin-kontrol` ile listelenir (scripts/yayin-kontrol.mjs).

/** SİTENİN ADRESİ — tek değişecek yer (alan adı 2026-12-23 Cloudflare Pages projesine bağlandı).
 *  Canonical, site haritası, paylaşım görselleri ve hukuki metinlerdeki adres buradan gelir. */
export const VARSAYILAN_URL = "https://adnyazilim.com";
const url = (process.env.NEXT_PUBLIC_SITE_URL || VARSAYILAN_URL).replace(/\/$/, "");

export const SITE = {
  ad: "ADN Yazılım",
  alanAdi: url.replace(/^https?:\/\//, ""),
  url,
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
  /** wa.me numarası: ülke koduyla, yalnız rakam. */
  whatsapp: string | null;
  kvkkBasvuruEposta: string | null;
} = {
  unvan: "ADN Yazılım - İsmail Keskin", // geçici (kullanıcı, 2026-12-22): resmî unvan kesinleşince güncellenecek
  vergiDairesiNo: null,
  mersis: null,
  adres: null,
  il: null,
  eposta: null,
  telefon: "+90 505 971 05 94",
  whatsapp: "905059710594",
  kvkkBasvuruEposta: null,
};

/** Kurucu bilgisi: Hakkımızda, ana sayfa ve makale yazar satırı buradan beslenir. */
export const KURUCU = { ad: "İsmail Keskin", unvan: "Kurucu", yol: "/hakkimizda/#kurucu", makaleSlug: "muhasebe-masasindan-erpye" } as const;

export const hukukTamamMi = () => Boolean(SIRKET.unvan && SIRKET.adres && SIRKET.kvkkBasvuruEposta);

export type NavOgesi = { ad: string; yol: string };
export const ANA_MENU: NavOgesi[] = [
  { ad: "Ürünler", yol: "/urunler/" },
  { ad: "Hizmetler", yol: "/hizmetler/" },
  { ad: "Sektörler", yol: "/sektorler/" },
  { ad: "Fiyatlar", yol: "/fiyat-teklifi/" },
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
