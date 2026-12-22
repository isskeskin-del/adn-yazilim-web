// Sunucu testleri için yerel Cloudflare emülasyonu (wrangler getPlatformProxy → workerd içinde D1 + R2, kalıcı değil).
// Gerçek Cloudflare hesabına, canlı veritabanına ya da dış servise BAĞLANMAZ.
import fs from "node:fs";
import { getPlatformProxy } from "wrangler";
import { apiIsle, yonetimSayfaKapisi } from "../../sunucu/yonlendirici.ts";
import type { Ortam } from "../../sunucu/tipler.ts";

export const KOKEN = "https://test.adnyazilim.local";
export const KURULUM_ANAHTARI = "test-kurulum-anahtari-0123456789abcdef";
export const YAYIN_OKUMA_ANAHTARI = "test-yayin-okuma-anahtari-0123456789";
export const YEDEK_ANAHTARI = "test-yedek-anahtari-0123456789abcdefgh";

export type TestOrtami = { ortam: Ortam; kapat: () => Promise<void> };

export async function ortamKur(ek: Partial<Ortam> = {}): Promise<TestOrtami> {
  const { env, dispose } = await getPlatformProxy<Record<string, unknown>>({ configPath: "wrangler.toml", persist: false });
  const ortam = { ...env, SITE_URL: KOKEN, KURULUM_ANAHTARI, YAYIN_OKUMA_ANAHTARI, YEDEK_ANAHTARI, IP_TUZU: "test-tuz", ...ek } as unknown as Ortam;
  // Şema geçişleri sırayla (tohum verisi 0002 hariç: onu gereken testler sqlUygula ile yükler).
  for (const dosya of fs.readdirSync("migrations-d1").filter((f) => /^\d{4}_.*\.sql$/.test(f) && !f.includes("tohum")).sort()) {
    const sql = fs.readFileSync(`migrations-d1/${dosya}`, "utf8").replace(/--.*$/gm, "").replace(/\s*\n\s*/g, " ");
    await ortam.DB.exec(sql);
  }
  // Önceki testlerden kalan R2 nesneleri (persist:false ama aynı süreçte) temizlenir.
  for (const kova of [ortam.MEDYA, ortam.DEMO]) {
    const l = await kova.list({ limit: 1000 });
    if (l.objects.length) await kova.delete(l.objects.map((o) => o.key));
  }
  return { ortam, kapat: dispose };
}

/** Satır başına bir ifade içeren SQL dosyasını uygular (tohum verisi gibi; metin içindeki "--" korunur). */
export async function sqlUygula(ortam: Ortam, dosya: string) {
  const ifadeler = fs.readFileSync(dosya, "utf8").split("\n").map((s) => s.trim()).filter((s) => s && !s.startsWith("--"));
  for (const s of ifadeler) await ortam.DB.prepare(s).run();
  return ifadeler.length;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- testlerde yanıt gövdesi serbest biçimli JSON
export type Yanit = { durum: number; govde: any; basliklar: Headers; metin: string; ham: Response };

export class Istemci {
  cerez = "";
  bekleyen: Promise<unknown>[] = [];
  ortam: Ortam; ip: string;
  constructor(ortam: Ortam, ip = "203.0.113.10") { this.ortam = ortam; this.ip = ip; }

  async istek(yontem: string, yol: string, govde?: unknown, sec: { csrf?: boolean; koken?: string | null; basliklar?: Record<string, string>; ham?: BodyInit } = {}): Promise<Yanit> {
    const h: Record<string, string> = { "cf-connecting-ip": this.ip, "user-agent": "test" };
    if (this.cerez) h.cookie = this.cerez;
    if (sec.koken !== null) h.origin = sec.koken ?? KOKEN;
    if (sec.csrf !== false) { h["x-adn-yonetim"] = "1"; h["sec-fetch-site"] = "same-origin"; }
    Object.assign(h, sec.basliklar ?? {});
    let body: BodyInit | undefined = sec.ham;
    if (govde !== undefined) { body = JSON.stringify(govde); h["content-type"] = "application/json"; }
    const r = await apiIsle(new Request(KOKEN + yol, { method: yontem, headers: h, body }), this.ortam, { waitUntil: (p) => this.bekleyen.push(p) });
    await Promise.allSettled(this.bekleyen.splice(0));
    const cerez = r.headers.get("set-cookie");
    if (cerez) { const v = cerez.split(";")[0]!; this.cerez = v.endsWith("=") ? "" : v; }
    const metin = await r.text();
    let j: unknown = null;
    try { j = JSON.parse(metin); } catch { /* json değil */ }
    return { durum: r.status, govde: j, basliklar: r.headers, metin, ham: r };
  }
  get = (yol: string, sec?: Parameters<Istemci["istek"]>[3]) => this.istek("GET", yol, undefined, sec);
  post = (yol: string, g: unknown = {}, sec?: Parameters<Istemci["istek"]>[3]) => this.istek("POST", yol, g, sec);
  put = (yol: string, g: unknown = {}, sec?: Parameters<Istemci["istek"]>[3]) => this.istek("PUT", yol, g, sec);
  sil = (yol: string, sec?: Parameters<Istemci["istek"]>[3]) => this.istek("DELETE", yol, undefined, sec);
}

export const GUCLU_PAROLA = "Mavi-Kuzgun-Testte-41#";
export const KULLANICI_PAROLASI = "Lacivert-Kalem-4471";

export async function yoneticiKur(ortam: Ortam, kullaniciAdi = "ismail.yonetim"): Promise<Istemci> {
  const c = new Istemci(ortam);
  const k = await c.post("/api/yonetim/kurulum", { kurulumAnahtari: KURULUM_ANAHTARI, kullaniciAdi, ad: "Test Yönetici", eposta: "yonetici@test.local", parola: GUCLU_PAROLA });
  if (k.durum !== 201) throw new Error(`kurulum ${k.durum} ${k.metin}`);
  const g = await c.post("/api/yonetim/giris", { kullaniciAdi, parola: GUCLU_PAROLA });
  if (g.durum !== 200) throw new Error(`giris ${g.durum} ${g.metin}`);
  return c;
}

/** Yeni kullanıcı ekler, sıfırlama bağlantısıyla parolasını belirler, giriş yapmış istemci döndürür. */
export async function kullaniciEkleVeGir(yonetici: Istemci, kullaniciAdi: string, rol: "editor" | "yonetici", ip = "203.0.113.20"): Promise<Istemci> {
  const e = await yonetici.post("/api/yonetim/kullanicilar", { kullaniciAdi, ad: kullaniciAdi, eposta: `${kullaniciAdi}@test.local`, rol });
  if (e.durum !== 201) throw new Error(`kullanici ekle ${e.durum} ${e.metin}`);
  const belirtec = String(e.govde.baglanti).split("#")[1];
  const c = new Istemci(yonetici.ortam, ip);
  const s = await c.post("/api/yonetim/sifirla", { belirtec, parola: KULLANICI_PAROLASI });
  if (s.durum !== 200) throw new Error(`sifirla ${s.durum} ${s.metin}`);
  const g = await c.post("/api/yonetim/giris", { kullaniciAdi, parola: KULLANICI_PAROLASI });
  if (g.durum !== 200) throw new Error(`giris ${g.durum} ${g.metin}`);
  return c;
}

export async function sayfaKapisi(ortam: Ortam, yol: string, cerez = "") {
  return yonetimSayfaKapisi(new Request(KOKEN + yol, { headers: cerez ? { cookie: cerez } : {} }), ortam, async () => new Response("<html>panel</html>", { headers: { "content-type": "text/html" } }));
}

export const PNG_1x1 = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));

export function formVerisi(alanlar: Record<string, string | Blob>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(alanlar)) f.append(k, v);
  return f;
}

export async function medyaYukle(c: Istemci, dosya: Blob, ad: string, ek: Record<string, string> = {}) {
  const f = formVerisi({ ...ek, dosya: new File([dosya], ad, { type: dosya.type }) });
  return c.istek("POST", "/api/yonetim/medya", undefined, { ham: f });
}

export const talepGovdesi = (ek: Record<string, unknown> = {}) => ({
  tur: "genel", ad: "Deneme Kişi", eposta: "deneme@ornek.test", konu: "Bilgi almak istiyorum", mesaj: "Merhaba, ürünleriniz hakkında bilgi almak istiyorum.",
  kvkk: true, pazarlama: false, baslangic: Date.now() - 10_000, ...ek,
});
export const talepGonder = (c: Istemci, g: unknown) => c.post("/api/talep", g, { csrf: false, basliklar: { "x-adn-talep": "1" } });
