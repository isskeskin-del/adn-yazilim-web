// Yönetim panelinde düzenlenen içeriğin tipleri ve doğrulaması.
// Aynı dosya hem sunucuda (Pages Functions), hem panelde (tarayıcı), hem site derlemesinde kullanılır: bağımlılıksız kalmalı.

export type Durum = "taslak" | "yayinda" | "yayindan-kaldirildi";

export type SeoAlanlari = {
  baslik?: string;          // <title> (marka eki otomatik)
  aciklama?: string;        // meta description
  canonical?: string;       // boşsa sayfanın kendi adresi
  robots?: "index" | "noindex";
  ogBaslik?: string;
  ogAciklama?: string;
  ogGorsel?: string;        // medya kimliği
  yapilandirilmisVeri?: boolean; // sayfa türüne uygun schema.org verisi eklensin mi
};

export type Blok =
  | { tur: "baslik"; metin: string; duzey: 2 | 3 }
  | { tur: "metin"; markdown: string }
  | { tur: "liste"; ogeler: string[]; sirali?: boolean }
  | { tur: "gorsel"; medyaId: string; alt?: string; aciklama?: string }
  | { tur: "alinti"; metin: string; kaynak?: string }
  | { tur: "cta"; baslik: string; metin?: string; dugme: string; baglanti: string }
  | { tur: "sss"; ogeler: { soru: string; cevap: string }[] };

export type SayfaIcerigi = {
  seo: SeoAlanlari;
  hero: { etiket?: string; baslik?: string; aciklama?: string };
  kapakGorsel?: string;
  bloklar: Blok[];
};

export type MakaleIcerigi = {
  aciklama: string;
  govde: string;            // Markdown (ham HTML kapalı)
  kapakGorsel?: string;
  yazar: string;
  okumaDk?: number;
  etiketler: string[];      // etiket kimlikleri
  ilgili: string[];         // makale slug'ları
  seo: SeoAlanlari;
};

export type KurumsalAyarlar = {
  markaAdi: string;
  logo?: string;            // medya kimliği (boşsa marka logosu)
  favicon?: string;         // medya kimliği (PNG/ICO)
  eposta?: string;
  telefon?: string;
  sosyal: { ad: string; url: string }[];
  altBilgiMetni?: string;
  gizlilikBaglantisi: boolean;
  kvkkBaglantisi: boolean;
};

export type AnaSayfaAyarlari = {
  heroEtiket?: string;
  heroBaslik?: string;
  heroVurgu?: string;
  heroAciklama?: string;
  anaGorsel?: string;       // medya kimliği; boşsa ürün ekranı
  ctaBirincil?: { ad: string; yol: string };
  ctaIkincil?: { ad: string; yol: string };
  urunBaslik?: string;
  urunAciklama?: string;
  hizmetBaslik?: string;
  hizmetAciklama?: string;
  sektorBaslik?: string;
  oneCikanMakaleler: string[]; // slug
  iletisimBaslik?: string;
  iletisimMetni?: string;
};

export type SeoGenelAyarlari = {
  varsayilanAciklama?: string;
  varsayilanOgGorsel?: string;
  googleDogrulama?: string;       // Search Console meta etiketi içeriği
  bingDogrulama?: string;
  cloudflareAnalitikJetonu?: string; // çerezsiz Cloudflare Web Analytics
  googleAnalitikKimligi?: string;    // kayıtlı tutulur; çerez onayı mekanizması kurulmadan siteye EKLENMEZ
  organizasyonSemasi: boolean;
  siteSemasi: boolean;
};

export const VARSAYILAN_KURUMSAL: KurumsalAyarlar = { markaAdi: "ADN Yazılım", sosyal: [], gizlilikBaglantisi: true, kvkkBaglantisi: true };
export const VARSAYILAN_ANA_SAYFA: AnaSayfaAyarlari = { oneCikanMakaleler: [] };
export const VARSAYILAN_SEO: SeoGenelAyarlari = { organizasyonSemasi: true, siteSemasi: true };
export const BOS_SAYFA: SayfaIcerigi = { seo: {}, hero: {}, bloklar: [] };

// ---------- Doğrulama ----------
export class DogrulamaHatasi extends Error {
  alanlar: Record<string, string>;
  constructor(alanlar: Record<string, string>) { super(Object.values(alanlar)[0] || "Geçersiz içerik."); this.alanlar = alanlar; }
}

type Ham = Record<string, unknown>;
const nesne = (v: unknown): Ham => (v && typeof v === "object" && !Array.isArray(v) ? (v as Ham) : {});

function yazi(h: Record<string, string>, alan: string, v: unknown, azami: number, zorunlu = false): string | undefined {
  if (v === undefined || v === null || v === "") { if (zorunlu) h[alan] = "Zorunlu alan."; return undefined; }
  if (typeof v !== "string") { h[alan] = "Metin olmalı."; return undefined; }
  const t = v.trim();
  if (t.length > azami) { h[alan] = `En fazla ${azami} karakter.`; return undefined; }
  if (zorunlu && !t) { h[alan] = "Zorunlu alan."; return undefined; }
  return t || undefined;
}

/** Bağlantı yalnız site içi yol, #çapa, https/http, mailto ya da tel olabilir (javascript: vb. reddedilir). */
export function guvenliBaglanti(u: string): boolean {
  if (/[\u0000-\u001f\s]/.test(u)) return false;
  return /^\/(?!\/)/.test(u) || u.startsWith("#") || /^https?:\/\/[^\s/]+/i.test(u) || /^mailto:[^\s@]+@[^\s@]+$/i.test(u) || /^tel:\+?[0-9 ()-]{5,20}$/.test(u);
}
const medyaKimligi = (h: Record<string, string>, alan: string, v: unknown) => {
  if (v === undefined || v === null || v === "") return undefined;
  if (typeof v !== "string" || !/^[0-9a-f-]{36}$/.test(v)) { h[alan] = "Geçersiz medya seçimi."; return undefined; }
  return v;
};

export function seoDogrula(ham: unknown, h: Record<string, string>, on = "seo."): SeoAlanlari {
  const s = nesne(ham);
  const sonuc: SeoAlanlari = {
    baslik: yazi(h, on + "baslik", s.baslik, 70),
    aciklama: yazi(h, on + "aciklama", s.aciklama, 170),
    canonical: yazi(h, on + "canonical", s.canonical, 300),
    ogBaslik: yazi(h, on + "ogBaslik", s.ogBaslik, 90),
    ogAciklama: yazi(h, on + "ogAciklama", s.ogAciklama, 200),
    ogGorsel: medyaKimligi(h, on + "ogGorsel", s.ogGorsel),
    robots: s.robots === "noindex" ? "noindex" : "index",
    yapilandirilmisVeri: s.yapilandirilmisVeri !== false,
  };
  if (sonuc.canonical && !/^(\/(?!\/)|https:\/\/)/.test(sonuc.canonical)) h[on + "canonical"] = "Canonical / ile başlayan yol ya da https:// adresi olmalı.";
  return sonuc;
}

export function blokDogrula(ham: unknown, i: number, h: Record<string, string>): Blok | null {
  const b = nesne(ham), on = `bloklar.${i}.`;
  switch (b.tur) {
    case "baslik": return { tur: "baslik", metin: yazi(h, on + "metin", b.metin, 160, true) ?? "", duzey: b.duzey === 3 ? 3 : 2 };
    case "metin": return { tur: "metin", markdown: yazi(h, on + "markdown", b.markdown, 20000, true) ?? "" };
    case "liste": {
      const ogeler = Array.isArray(b.ogeler) ? b.ogeler.slice(0, 50).map((o, j) => yazi(h, `${on}ogeler.${j}`, o, 500) ?? "").filter(Boolean) : [];
      if (!ogeler.length) h[on + "ogeler"] = "En az bir madde gerekli.";
      return { tur: "liste", ogeler, sirali: b.sirali === true };
    }
    case "gorsel": {
      const medyaId = medyaKimligi(h, on + "medyaId", b.medyaId);
      if (!medyaId) h[on + "medyaId"] ??= "Görsel seçin.";
      return { tur: "gorsel", medyaId: medyaId ?? "", alt: yazi(h, on + "alt", b.alt, 200), aciklama: yazi(h, on + "aciklama", b.aciklama, 300) };
    }
    case "alinti": return { tur: "alinti", metin: yazi(h, on + "metin", b.metin, 1000, true) ?? "", kaynak: yazi(h, on + "kaynak", b.kaynak, 160) };
    case "cta": {
      const baglanti = yazi(h, on + "baglanti", b.baglanti, 300, true) ?? "";
      if (baglanti && !guvenliBaglanti(baglanti)) h[on + "baglanti"] = "Bağlantı / ile başlamalı ya da https:// adresi olmalı.";
      return { tur: "cta", baslik: yazi(h, on + "baslik", b.baslik, 160, true) ?? "", metin: yazi(h, on + "metin", b.metin, 500), dugme: yazi(h, on + "dugme", b.dugme, 40, true) ?? "", baglanti };
    }
    case "sss": {
      const ogeler = Array.isArray(b.ogeler) ? b.ogeler.slice(0, 30).map((o, j) => { const x = nesne(o); return { soru: yazi(h, `${on}ogeler.${j}.soru`, x.soru, 300, true) ?? "", cevap: yazi(h, `${on}ogeler.${j}.cevap`, x.cevap, 2000, true) ?? "" }; }) : [];
      if (!ogeler.length) h[on + "ogeler"] = "En az bir soru gerekli.";
      return { tur: "sss", ogeler };
    }
    default: h[on + "tur"] = "Bilinmeyen blok türü."; return null;
  }
}

export function sayfaIcerigiDogrula(ham: unknown): SayfaIcerigi {
  const s = nesne(ham), h: Record<string, string> = {};
  const hero = nesne(s.hero);
  const bloklarHam = Array.isArray(s.bloklar) ? s.bloklar : [];
  if (bloklarHam.length > 80) h.bloklar = "En fazla 80 blok eklenebilir.";
  const sonuc: SayfaIcerigi = {
    seo: seoDogrula(s.seo, h),
    hero: { etiket: yazi(h, "hero.etiket", hero.etiket, 80), baslik: yazi(h, "hero.baslik", hero.baslik, 160), aciklama: yazi(h, "hero.aciklama", hero.aciklama, 600) },
    kapakGorsel: medyaKimligi(h, "kapakGorsel", s.kapakGorsel),
    bloklar: bloklarHam.slice(0, 80).map((b, i) => blokDogrula(b, i, h)).filter((b): b is Blok => b !== null),
  };
  if (Object.keys(h).length) throw new DogrulamaHatasi(h);
  return sonuc;
}

export function makaleIcerigiDogrula(ham: unknown): MakaleIcerigi {
  const s = nesne(ham), h: Record<string, string> = {};
  const okuma = s.okumaDk === undefined || s.okumaDk === null || s.okumaDk === "" ? undefined : Number(s.okumaDk);
  if (okuma !== undefined && (!Number.isInteger(okuma) || okuma < 1 || okuma > 120)) h.okumaDk = "1–120 arası tam sayı.";
  const dizi = (v: unknown, alan: string, desen: RegExp) => {
    const d = Array.isArray(v) ? v : [];
    if (d.length > 30) h[alan] = "En fazla 30 öğe.";
    return d.slice(0, 30).filter((x): x is string => typeof x === "string" && desen.test(x));
  };
  const sonuc: MakaleIcerigi = {
    aciklama: yazi(h, "aciklama", s.aciklama, 200, true) ?? "",
    govde: yazi(h, "govde", s.govde, 100000, true) ?? "",
    kapakGorsel: medyaKimligi(h, "kapakGorsel", s.kapakGorsel),
    yazar: yazi(h, "yazar", s.yazar, 100) ?? "ADN Yazılım",
    okumaDk: okuma,
    etiketler: dizi(s.etiketler, "etiketler", /^[0-9a-f-]{36}$/),
    ilgili: dizi(s.ilgili, "ilgili", /^[a-z0-9]+(-[a-z0-9]+)*$/),
    seo: seoDogrula(s.seo, h),
  };
  if (Object.keys(h).length) throw new DogrulamaHatasi(h);
  return sonuc;
}

export const SLUG_DESENI = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const slugla = (s: string) =>
  s.toLocaleLowerCase("tr-TR").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

/** Özel sayfa yolu: /tek-seviye/ ya da /iki/seviye/. Sistem yolları ve teknik önekler ayrılmıştır. */
export const AYRILMIS_ONEKLER = ["admin", "api", "medya", "m", "_next", "brand", "images", "og", "fonts"];
export function ozelYolDogrula(yol: string, sistemYollari: string[]): string | null {
  if (!/^\/[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)?\/$/.test(yol)) return "Yol /ornek-sayfa/ biçiminde olmalı (küçük harf, rakam, tire; en çok iki seviye).";
  const ilk = yol.split("/")[1] ?? "";
  if (AYRILMIS_ONEKLER.includes(ilk)) return "Bu yol sistem tarafından kullanılıyor.";
  if (sistemYollari.some((s) => s === yol || (s !== "/" && yol.startsWith(s)))) return "Bu yol mevcut bir site sayfasıyla çakışıyor.";
  return null;
}

export function kurumsalDogrula(ham: unknown): KurumsalAyarlar {
  const s = nesne(ham), h: Record<string, string> = {};
  const eposta = yazi(h, "eposta", s.eposta, 160);
  if (eposta && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(eposta)) h.eposta = "Geçerli bir e-posta adresi girin.";
  const telefon = yazi(h, "telefon", s.telefon, 30);
  if (telefon && !/^\+?[0-9 ()-]{7,20}$/.test(telefon)) h.telefon = "Geçerli bir telefon girin.";
  const sosyalHam = Array.isArray(s.sosyal) ? s.sosyal.slice(0, 10) : [];
  const sosyal = sosyalHam.map((o, i) => {
    const x = nesne(o);
    const url = yazi(h, `sosyal.${i}.url`, x.url, 300, true) ?? "";
    if (url && !/^https:\/\//.test(url)) h[`sosyal.${i}.url`] = "https:// ile başlamalı.";
    return { ad: yazi(h, `sosyal.${i}.ad`, x.ad, 40, true) ?? "", url };
  });
  const sonuc: KurumsalAyarlar = {
    markaAdi: yazi(h, "markaAdi", s.markaAdi, 60, true) ?? "ADN Yazılım",
    logo: medyaKimligi(h, "logo", s.logo), favicon: medyaKimligi(h, "favicon", s.favicon),
    eposta, telefon, sosyal,
    altBilgiMetni: yazi(h, "altBilgiMetni", s.altBilgiMetni, 300),
    gizlilikBaglantisi: s.gizlilikBaglantisi !== false, kvkkBaglantisi: s.kvkkBaglantisi !== false,
  };
  if (sonuc.markaAdi && /ADN\s*Software/i.test(sonuc.markaAdi)) h.markaAdi = "Marka adı “ADN Yazılım” olmalı.";
  if (Object.keys(h).length) throw new DogrulamaHatasi(h);
  return sonuc;
}

export function anaSayfaDogrula(ham: unknown): AnaSayfaAyarlari {
  const s = nesne(ham), h: Record<string, string> = {};
  const cta = (v: unknown, alan: string) => {
    const x = nesne(v); if (!x.ad && !x.yol) return undefined;
    const ad = yazi(h, alan + ".ad", x.ad, 40, true) ?? "", yol = yazi(h, alan + ".yol", x.yol, 300, true) ?? "";
    if (yol && !guvenliBaglanti(yol)) h[alan + ".yol"] = "Geçersiz bağlantı.";
    return { ad, yol };
  };
  const sonuc: AnaSayfaAyarlari = {
    heroEtiket: yazi(h, "heroEtiket", s.heroEtiket, 100), heroBaslik: yazi(h, "heroBaslik", s.heroBaslik, 120), heroVurgu: yazi(h, "heroVurgu", s.heroVurgu, 120),
    heroAciklama: yazi(h, "heroAciklama", s.heroAciklama, 600), anaGorsel: medyaKimligi(h, "anaGorsel", s.anaGorsel),
    ctaBirincil: cta(s.ctaBirincil, "ctaBirincil"), ctaIkincil: cta(s.ctaIkincil, "ctaIkincil"),
    urunBaslik: yazi(h, "urunBaslik", s.urunBaslik, 160), urunAciklama: yazi(h, "urunAciklama", s.urunAciklama, 600),
    hizmetBaslik: yazi(h, "hizmetBaslik", s.hizmetBaslik, 160), hizmetAciklama: yazi(h, "hizmetAciklama", s.hizmetAciklama, 400),
    sektorBaslik: yazi(h, "sektorBaslik", s.sektorBaslik, 160),
    oneCikanMakaleler: (Array.isArray(s.oneCikanMakaleler) ? s.oneCikanMakaleler : []).filter((x): x is string => typeof x === "string" && SLUG_DESENI.test(x)).slice(0, 6),
    iletisimBaslik: yazi(h, "iletisimBaslik", s.iletisimBaslik, 160), iletisimMetni: yazi(h, "iletisimMetni", s.iletisimMetni, 600),
  };
  if (Object.keys(h).length) throw new DogrulamaHatasi(h);
  return sonuc;
}

export function seoGenelDogrula(ham: unknown): SeoGenelAyarlari {
  const s = nesne(ham), h: Record<string, string> = {};
  const desen = (alan: string, v: unknown, re: RegExp, mesaj: string) => { const t = yazi(h, alan, v, 120); if (t && !re.test(t)) h[alan] = mesaj; return t; };
  const sonuc: SeoGenelAyarlari = {
    varsayilanAciklama: yazi(h, "varsayilanAciklama", s.varsayilanAciklama, 170),
    varsayilanOgGorsel: medyaKimligi(h, "varsayilanOgGorsel", s.varsayilanOgGorsel),
    googleDogrulama: desen("googleDogrulama", s.googleDogrulama, /^[A-Za-z0-9_-]{10,100}$/, "Yalnız content değerini girin."),
    bingDogrulama: desen("bingDogrulama", s.bingDogrulama, /^[A-Fa-f0-9]{16,64}$/, "Yalnız content değerini girin."),
    cloudflareAnalitikJetonu: desen("cloudflareAnalitikJetonu", s.cloudflareAnalitikJetonu, /^[a-f0-9]{32}$/, "32 karakterlik jeton."),
    googleAnalitikKimligi: desen("googleAnalitikKimligi", s.googleAnalitikKimligi, /^G-[A-Z0-9]{4,12}$/, "G-XXXXXXX biçiminde."),
    organizasyonSemasi: s.organizasyonSemasi !== false, siteSemasi: s.siteSemasi !== false,
  };
  if (Object.keys(h).length) throw new DogrulamaHatasi(h);
  return sonuc;
}

/** İçerikte geçen medya kimlikleri (kullanım takibi ve derlemede indirilecek dosyalar için). */
export function medyaKimlikleri(veri: unknown): string[] {
  const s = JSON.stringify(veri ?? null);
  return [...new Set(s.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) ?? [])];
}

export const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]{1,20})?$/;
