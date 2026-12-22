import type { MetadataRoute } from "next";
import { haritaSayfalari } from "@/lib/sayfalar";
import { mutlak } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return haritaSayfalari().map((s) => ({
    url: mutlak(s.yol),
    changeFrequency: s.degisim,
    priority: s.oncelik,
    ...(s.guncelleme ? { lastModified: s.guncelleme } : {}),
  }));
}
