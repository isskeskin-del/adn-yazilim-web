// JSON yanıtları, güvenli hata dönüşü ve ortak yardımcılar.

export class IstekHatasi extends Error {
  durum: number; kod: string; alanlar?: Record<string, string>;
  constructor(durum: number, kod: string, mesaj: string, alanlar?: Record<string, string>) {
    super(mesaj); this.durum = durum; this.kod = kod; this.alanlar = alanlar;
  }
}

export const GUVENLIK_BASLIKLARI: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
};

export function json(veri: unknown, durum = 200, ek: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(veri), {
    status: durum,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...GUVENLIK_BASLIKLARI, ...ek },
  });
}

export function hataYaniti(e: unknown): Response {
  if (e instanceof IstekHatasi) return json({ hata: e.kod, mesaj: e.message, ...(e.alanlar ? { alanlar: e.alanlar } : {}) }, e.durum);
  // Beklenmeyen hata: ayrıntı istemciye verilmez; günlüğe yalnız tür + kısa mesaj + iz numarası yazılır (istek gövdesi YAZILMAZ).
  const iz = crypto.randomUUID().slice(0, 8);
  const ad = e instanceof Error ? e.name : "Hata";
  const mesaj = e instanceof Error ? e.message.slice(0, 200) : "";
  console.error(`[sunucu-hatasi ${iz}] ${ad}: ${mesaj}`);
  return json({ hata: "sunucu", mesaj: `Beklenmeyen bir hata oluştu. (iz: ${iz})` }, 500);
}

export const simdi = () => new Date().toISOString();
export const yeniId = () => crypto.randomUUID();

export async function govdeJson<T = Record<string, unknown>>(istek: Request, azami = 512 * 1024): Promise<T> {
  if (!(istek.headers.get("content-type") || "").startsWith("application/json")) throw new IstekHatasi(415, "tur", "JSON gövde bekleniyor.");
  const metin = await istek.text();
  if (metin.length > azami) throw new IstekHatasi(413, "buyuk", "İstek gövdesi çok büyük.");
  try {
    const v = JSON.parse(metin);
    if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error();
    return v as T;
  } catch { throw new IstekHatasi(400, "json", "Geçersiz JSON."); }
}

const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
export async function sha256Hex(metin: string | Uint8Array<ArrayBuffer>): Promise<string> {
  const veri = typeof metin === "string" ? new TextEncoder().encode(metin) : metin;
  return hex(await crypto.subtle.digest("SHA-256", veri));
}
export { hex };

/** Sabit süreli karşılaştırma (zamanlama yan kanalına karşı). */
export function esitMi(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let fark = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) fark |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return fark === 0;
}

export async function ipOzeti(istek: Request, tuz = ""): Promise<string> {
  const ip = istek.headers.get("cf-connecting-ip") || istek.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "yerel";
  return (await sha256Hex(`${tuz}|${ip}`)).slice(0, 32);
}

export const metin = (v: unknown, azami: number, ad: string, zorunlu = false): string => {
  if (v === undefined || v === null || v === "") { if (zorunlu) throw new IstekHatasi(422, "dogrulama", `${ad} zorunlu.`, { [ad]: "Zorunlu alan." }); return ""; }
  if (typeof v !== "string") throw new IstekHatasi(422, "dogrulama", `${ad} metin olmalı.`, { [ad]: "Geçersiz değer." });
  const t = v.trim();
  if (t.length > azami) throw new IstekHatasi(422, "dogrulama", `${ad} en fazla ${azami} karakter olabilir.`, { [ad]: `En fazla ${azami} karakter.` });
  if (zorunlu && !t) throw new IstekHatasi(422, "dogrulama", `${ad} zorunlu.`, { [ad]: "Zorunlu alan." });
  return t;
};
