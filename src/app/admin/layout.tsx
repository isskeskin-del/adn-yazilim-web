// Yönetim paneli düzeni. Arama motorlarına kapalıdır; ekranlar oturumsuz ziyaretçiye ara katmanda (functions/admin/_middleware.ts)
// hiç sunulmaz, veri uçları ise her istekte sunucuda yetki denetler. Bu düzen yalnız görünümdür, güvenlik sınırı değildir.
import type { Metadata } from "next";
import "@/yonetim/yonetim.css";
import { Kabuk } from "@/yonetim/Kabuk";

export const metadata: Metadata = {
  title: { default: "Yönetim", template: "%s | ADN Yazılım Yönetim" },
  robots: { index: false, follow: false, nocache: true },
  referrer: "same-origin",
};

export default function YonetimDuzeni({ children }: { children: React.ReactNode }) {
  return <Kabuk>{children}</Kabuk>;
}
