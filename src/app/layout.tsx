// Kök düzen: yalnız <html>/<body> ve ortak stiller. Site düzeni "(site)/layout.tsx", yönetim paneli "admin/layout.tsx".
import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { SITE } from "@/lib/site";
import { kurumsal, medya, seoGenel } from "@/lib/icerik";

const genel = seoGenel();
// Panelden favicon yüklendiyse o kullanılır; yoksa src/app/ altındaki yerleşik simgeler.
const favicon = medya(kurumsal().favicon);
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.ad, template: `%s | ${SITE.ad}` },
  description: genel.varsayilanAciklama || SITE.aciklama,
  applicationName: SITE.ad,
  formatDetection: { telephone: false, email: false, address: false },
  ...(favicon ? { icons: { icon: [{ url: favicon.url }] } } : {}),
  // Search Console / Bing doğrulama etiketleri panelden girilir (SEO → Genel). Sıralama verisi panelde üretilmez.
  ...(genel.googleDogrulama || genel.bingDogrulama
    ? { verification: { ...(genel.googleDogrulama ? { google: genel.googleDogrulama } : {}), ...(genel.bingDogrulama ? { other: { "msvalidate.01": genel.bingDogrulama } } : {}) } }
    : {}),
};
export const viewport: Viewport = { themeColor: "#0B1F44", width: "device-width", initialScale: 1 };

export default function KokDuzen({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
