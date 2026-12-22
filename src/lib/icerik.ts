// Derleme zamanı içerik katmanı. Yönetim panelinde YAYINLANMIŞ içerik, derleme başında scripts/icerik-cek.mjs ile
// .icerik/paket.json dosyasına indirilir. Paket yoksa site depodaki içerikle (src/content) aynen derlenir: panel kurulmadan
// da site çalışır. Bu dosya yalnız sunucu bileşenlerinde / derlemede kullanılır (node:fs).
import fs from "node:fs";
import path from "node:path";
import {
  VARSAYILAN_ANA_SAYFA, VARSAYILAN_KURUMSAL, VARSAYILAN_SEO,
  type AnaSayfaAyarlari, type KurumsalAyarlar, type MakaleIcerigi, type SayfaIcerigi, type SeoGenelAyarlari,
} from "./icerik-tipleri.ts";
import { SISTEM_SAYFALARI } from "./sistem-sayfalari.ts";

export type PaketSayfa = { id: string; tur: "sistem" | "ozel"; yol: string; baslik: string; menude: boolean; sira: number; icerik: SayfaIcerigi; yayinTarihi: string | null; guncelleme: string };
export type PaketMakale = { id: string; slug: string; baslik: string; kategoriId: string | null; icerik: MakaleIcerigi; yayinTarihi: string; guncelleme: string };
export type PaketMedya = { id: string; anahtar: string; tur: string; genislik: number | null; yukseklik: number | null; alt_metin: string };
export type PaketDemo = {
  surum: string; surumTarihi: string; aciklama: string; degisiklikNotlari: string; dosyaAdi: string | null; boyut: number | null;
  sha256: string | null; guncel: boolean; yayinTarihi: string | null; indirmeUrl: string | null; durum: "yayinda" | "arsiv";
};
export type Paket = {
  surum: number; olusturma: string;
  sayfalar: PaketSayfa[]; makaleler: PaketMakale[];
  kategoriler: { id: string; slug: string; ad: string; aciklama: string | null; sira: number }[];
  etiketler: { id: string; slug: string; ad: string }[];
  yonlendirmeler: { kaynak: string; hedef: string; kod: number }[];
  ayarlar: { kurumsal?: KurumsalAyarlar; "ana-sayfa"?: AnaSayfaAyarlari; seo?: SeoGenelAyarlari };
  medya: PaketMedya[];
  demo: PaketDemo[];
};

export const PAKET_YOLU = path.join(process.cwd(), ".icerik", "paket.json");
let onbellek: Paket | null | undefined;

/** Yayın paketi (yoksa null). */
export function paket(): Paket | null {
  if (onbellek !== undefined) return onbellek;
  try { onbellek = JSON.parse(fs.readFileSync(PAKET_YOLU, "utf8")) as Paket; }
  catch { onbellek = null; }
  return onbellek;
}

export const kurumsal = (): KurumsalAyarlar => ({ ...VARSAYILAN_KURUMSAL, ...(paket()?.ayarlar.kurumsal ?? {}) });
export const anaSayfa = (): AnaSayfaAyarlari => ({ ...VARSAYILAN_ANA_SAYFA, ...(paket()?.ayarlar["ana-sayfa"] ?? {}) });
export const seoGenel = (): SeoGenelAyarlari => ({ ...VARSAYILAN_SEO, ...(paket()?.ayarlar.seo ?? {}) });

/** Medya kimliği → derlemede /m/ altına kopyalanan dosya. */
export function medya(id: string | undefined | null): { url: string; alt: string; genislik?: number; yukseklik?: number; tur: string } | null {
  if (!id) return null;
  const m = paket()?.medya.find((x) => x.id === id);
  if (!m) return null;
  return { url: `/m/${m.anahtar}`, alt: m.alt_metin, genislik: m.genislik ?? undefined, yukseklik: m.yukseklik ?? undefined, tur: m.tur };
}

/** Kodda tanımlı (sistem) sayfanın panelde yayınlanmış düzenlemeleri. */
export function sistemSayfasi(yol: string): PaketSayfa | null {
  return paket()?.sayfalar.find((s) => s.tur === "sistem" && s.yol === yol) ?? null;
}
export const ozelSayfalar = (): PaketSayfa[] => paket()?.sayfalar.filter((s) => s.tur === "ozel") ?? [];

export function demoSurumleri(): PaketDemo[] { return paket()?.demo ?? []; }
export const guncelDemo = (): PaketDemo | null => demoSurumleri().find((d) => d.guncel && d.durum === "yayinda") ?? null;

export function boyutYaz(b: number | null | undefined) {
  if (!b) return "";
  return b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(2)} GB` : `${(b / 1024 ** 2).toFixed(1)} MB`;
}

/** Ana menü: panelden menü görünürlüğü/sırası değiştirilebilir; özel sayfalar da menüye eklenebilir. Paket yoksa kod varsayılanı. */
export function menuOgeleri(): { ad: string; yol: string }[] {
  const p = paket();
  const ogeler: { ad: string; yol: string; sira: number }[] = [];
  for (const s of SISTEM_SAYFALARI) {
    const k = p?.sayfalar.find((x) => x.tur === "sistem" && x.yol === s.yol);
    const menude = k ? k.menude : Boolean(s.menu);
    if (menude) ogeler.push({ ad: s.menu?.ad ?? s.baslik, yol: s.yol, sira: k ? k.sira : s.menu?.sira ?? 100 });
  }
  for (const o of ozelSayfalar()) if (o.menude) ogeler.push({ ad: o.baslik, yol: o.yol, sira: o.sira });
  return ogeler.sort((a, b) => a.sira - b.sira || a.ad.localeCompare(b.ad, "tr")).slice(0, 9).map(({ ad, yol }) => ({ ad, yol }));
}
