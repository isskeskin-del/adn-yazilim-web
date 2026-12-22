// Kaynak Merkezi makaleleri. Yayın paketi (.icerik/paket.json, yönetim panelinden) varsa makaleler OLDUĞU GİBİ oradan gelir;
// yoksa depodaki src/content/kaynaklar/*.md dosyaları kullanılır (panelin ilk tohum verisi de bu dosyalardan üretilir).
// Her iki kaynakta da gövde aynı güvenli Markdown işleyicisinden geçer (ham HTML kapalı). Yalnız derleme zamanında okunur.
import fs from "node:fs";
import path from "node:path";
import { markdownIsle } from "./markdown";
import { medya, paket } from "./icerik";
import { slugla as tumSlugla, type SeoAlanlari } from "./icerik-tipleri";

export type Makale = {
  slug: string; baslik: string; aciklama: string; kategori: string; kategoriSlug: string; yayin: string; guncelleme?: string;
  okuma: number; ilgili: string[]; html: string; basliklar: { id: string; metin: string }[];
  yazar: string; etiketler: string[]; kapak?: { url: string; alt: string; genislik?: number; yukseklik?: number }; seo?: SeoAlanlari;
};
export type Kategori = { slug: string; ad: string; aciklama: string };

const KLASOR = path.join(process.cwd(), "src", "content", "kaynaklar");

export const slugla = tumSlugla;
const okumaSuresi = (metin: string) => Math.max(1, Math.round(metin.split(/\s+/).length / 200));

export function mdAyristir(dosya: string) {
  const ham = fs.readFileSync(path.join(KLASOR, dosya), "utf8").replace(/\r\n/g, "\n");
  const m = ham.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`Frontmatter yok: ${dosya}`);
  const on: Record<string, string> = {};
  const [, onMetin = "", govde = ""] = m;
  for (const satir of onMetin.split("\n")) { const i = satir.indexOf(":"); if (i > 0) on[satir.slice(0, i).trim()] = satir.slice(i + 1).trim(); }
  for (const z of ["baslik", "aciklama", "kategori", "yayin"]) if (!on[z]) throw new Error(`${dosya}: '${z}' eksik`);
  return { slug: dosya.replace(/\.md$/, ""), on, govde };
}

function depodan(): Makale[] {
  return fs.readdirSync(KLASOR).filter((f) => f.endsWith(".md")).map((f) => {
    const { slug, on, govde } = mdAyristir(f);
    const { html, basliklar } = markdownIsle(govde);
    return {
      slug, baslik: on.baslik!, aciklama: on.aciklama!, kategori: on.kategori!, kategoriSlug: slugla(on.kategori!), yayin: on.yayin!, guncelleme: on.guncelleme,
      okuma: Number(on.okuma || okumaSuresi(govde)), ilgili: (on.ilgili || "").split(",").map((s) => s.trim()).filter(Boolean), html, basliklar,
      yazar: on.yazar || "ADN Yazılım", etiketler: [],
    };
  });
}

function paketten(): Makale[] {
  const p = paket()!;
  return p.makaleler.map((m) => {
    const k = p.kategoriler.find((x) => x.id === m.kategoriId);
    const { html, basliklar } = markdownIsle(m.icerik.govde);
    const yayin = (m.yayinTarihi || m.guncelleme).slice(0, 10), guncelleme = m.guncelleme?.slice(0, 10);
    return {
      slug: m.slug, baslik: m.baslik, aciklama: m.icerik.aciklama, kategori: k?.ad ?? "Genel", kategoriSlug: k?.slug ?? "genel",
      yayin, guncelleme: guncelleme && guncelleme !== yayin ? guncelleme : undefined,
      okuma: m.icerik.okumaDk ?? okumaSuresi(m.icerik.govde), ilgili: m.icerik.ilgili, html, basliklar,
      yazar: m.icerik.yazar || "ADN Yazılım",
      etiketler: m.icerik.etiketler.map((id) => p.etiketler.find((e) => e.id === id)?.ad).filter((x): x is string => Boolean(x)),
      kapak: medya(m.icerik.kapakGorsel) ?? undefined,
      seo: m.icerik.seo,
    };
  });
}

let onbellek: Makale[] | null = null;
export function makaleler(): Makale[] {
  if (!onbellek) onbellek = (paket() ? paketten() : depodan()).sort((a, b) => b.yayin.localeCompare(a.yayin) || a.baslik.localeCompare(b.baslik, "tr"));
  return onbellek;
}
export const makaleBul = (slug: string) => makaleler().find((m) => m.slug === slug);
/** Koddan verilen makale bağlantısı: makale panelde yoksa/yayından kalktıysa null (kırık bağlantı çıkmaz). */
export const makaleYolu = (slug: string) => (makaleBul(slug) ? `/kaynaklar/${slug}/` : null);

/** İlgili yazılar: elle seçilenler, yoksa aynı kategoriden en yeniler (iç bağlantı). */
export function ilgiliMakaleler(m: Makale, adet = 3): Makale[] {
  const secili = m.ilgili.map(makaleBul).filter((x): x is Makale => Boolean(x) && x!.slug !== m.slug);
  if (secili.length) return secili.slice(0, adet);
  return makaleler().filter((x) => x.slug !== m.slug && x.kategoriSlug === m.kategoriSlug).slice(0, adet);
}

export function kategoriler(): Kategori[] {
  const p = paket();
  const kullanilan = new Set(makaleler().map((m) => m.kategoriSlug));
  const liste: Kategori[] = p
    ? p.kategoriler.map((k) => ({ slug: k.slug, ad: k.ad, aciklama: k.aciklama ?? "" }))
    : [...new Map(makaleler().map((m) => [m.kategoriSlug, { slug: m.kategoriSlug, ad: m.kategori, aciklama: "" }])).values()];
  return liste.filter((k) => kullanilan.has(k.slug));
}

export const tarihYaz = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
