// Site haritasına girecek dizinlenebilir sayfalar (tek liste). Hukuki sayfalar şirket bilgileri tamamlanana kadar dışarıda kalır.
import { HIZMETLER } from "@/content/hizmetler";
import { SEKTORLER } from "@/content/sektorler";
import { kategoriler, makaleler } from "@/lib/kaynaklar";
import { ozelSayfalar, sistemSayfasi } from "@/lib/icerik";
import { hukukTamamMi } from "@/lib/site";

export type HaritaSayfasi = { yol: string; oncelik: number; degisim: "weekly" | "monthly" | "yearly"; guncelleme?: string };

export function haritaSayfalari(): HaritaSayfasi[] {
  const sabit: HaritaSayfasi[] = [
    { yol: "/", oncelik: 1, degisim: "weekly" },
    { yol: "/urunler/", oncelik: 0.8, degisim: "monthly" },
    { yol: "/urunler/adn-erp/", oncelik: 0.9, degisim: "monthly" },
    { yol: "/urunler/adn-erp/moduller/", oncelik: 0.8, degisim: "monthly" },
    { yol: "/urunler/adn-erp/sektorel-cozumler/", oncelik: 0.6, degisim: "monthly" },
    { yol: "/urunler/adn-erp/demo/", oncelik: 0.5, degisim: "yearly" },
    { yol: "/hizmetler/", oncelik: 0.8, degisim: "monthly" },
    { yol: "/sektorler/", oncelik: 0.7, degisim: "monthly" },
    { yol: "/fiyat-teklifi/", oncelik: 0.9, degisim: "monthly" },
    { yol: "/teknoloji/", oncelik: 0.5, degisim: "yearly" },
    { yol: "/kaynaklar/", oncelik: 0.7, degisim: "weekly" },
    { yol: "/kaynaklar/sozluk/", oncelik: 0.5, degisim: "monthly" },
    { yol: "/hakkimizda/", oncelik: 0.5, degisim: "yearly" },
    { yol: "/calisma-yaklasimimiz/", oncelik: 0.5, degisim: "yearly" },
    { yol: "/iletisim/", oncelik: 0.6, degisim: "yearly" },
    { yol: "/proje-talebi/", oncelik: 0.7, degisim: "yearly" },
    { yol: "/adn-erp-demo/", oncelik: 0.7, degisim: "yearly" },
  ];
  const hukuk: HaritaSayfasi[] = hukukTamamMi()
    ? ["/gizlilik-politikasi/", "/kvkk-aydinlatma-metni/", "/cerez-politikasi/", "/kullanim-sartlari/"].map((yol) => ({ yol, oncelik: 0.2, degisim: "yearly" as const }))
    : [];
  const tum: HaritaSayfasi[] = [
    ...sabit,
    ...HIZMETLER.map((h) => ({ yol: `/hizmetler/${h.slug}/`, oncelik: 0.8, degisim: "monthly" as const })),
    ...SEKTORLER.map((s) => ({ yol: `/sektorler/${s.slug}/`, oncelik: 0.7, degisim: "monthly" as const })),
    ...makaleler().map((m) => ({ yol: `/kaynaklar/${m.slug}/`, oncelik: 0.6, degisim: "monthly" as const, guncelleme: m.guncelleme ?? m.yayin })),
    ...kategoriler().map((k) => ({ yol: `/kaynaklar/kategori/${k.slug}/`, oncelik: 0.5, degisim: "weekly" as const })),
    ...ozelSayfalar().filter((o) => o.icerik.seo.robots !== "noindex").map((o) => ({ yol: o.yol, oncelik: 0.5, degisim: "monthly" as const, guncelleme: o.guncelleme.slice(0, 10) })),
    ...hukuk,
  ];
  // Panelde "noindex" işaretlenen sistem sayfaları ve makaleler haritaya girmez.
  const noindexMakale = new Set(makaleler().filter((m) => m.seo?.robots === "noindex").map((m) => `/kaynaklar/${m.slug}/`));
  return tum.filter((s) => sistemSayfasi(s.yol)?.icerik.seo.robots !== "noindex" && !noindexMakale.has(s.yol));
}
