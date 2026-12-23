// Kimlik doğrulama: parola özeti (PBKDF2-SHA256), oturumlar, giriş deneme sınırı, CSRF denetimi, parola sıfırlama, ilk kurulum.
import type { Izin, OturumKullanicisi, Ortam, Rol } from "./tipler.ts";
import { IstekHatasi, esitMi, ipOzeti, sha256Hex, simdi, yeniId } from "./yanit.ts";

// Workers Web Crypto PBKDF2 en çok 100.000 yinelemeye izin verir; daha yükseği reddedilir.
export const PBKDF2_YINELEME = 100_000;
export const CEREZ_ADI = "__Host-adn_yonetim";

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b)));
const b64Coz = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (b: Uint8Array) => b64(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function pbkdf2(parola: string, tuz: Uint8Array<ArrayBuffer>, yineleme: number): Promise<Uint8Array> {
  const anahtar = await crypto.subtle.importKey("raw", new TextEncoder().encode(parola), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: tuz, iterations: yineleme }, anahtar, 256));
}

export async function parolaOzeti(parola: string): Promise<string> {
  const tuz = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2-sha256$${PBKDF2_YINELEME}$${b64(tuz)}$${b64(await pbkdf2(parola, tuz, PBKDF2_YINELEME))}`;
}

// Kullanıcı yokken de aynı işi yapıp süreyi eşitlemek için sahte özet.
const SAHTE_OZET = `pbkdf2-sha256$${PBKDF2_YINELEME}$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=`;

export async function parolaDogrula(parola: string, ozet: string | null): Promise<boolean> {
  const [alg, yin, tuz, deger] = (ozet || SAHTE_OZET).split("$");
  if (alg !== "pbkdf2-sha256" || !yin || !tuz || !deger) return false;
  const hesap = await pbkdf2(parola, b64Coz(tuz), Math.min(Number(yin), PBKDF2_YINELEME));
  return Boolean(ozet) && esitMi(b64(hesap), deger);
}

const YAYGIN = ["123456789012", "password1234", "qwertyuiop12", "parola123456", "adnyazilim123", "adnyazilim2026", "yonetici1234", "admin1234567", "111111111111", "sifre1234567"];
const REZERVE = ["admin", "administrator", "root", "yonetici", "sistem", "system", "test", "destek", "adn", "kullanici", "user", "guest", "misafir"];

export function kullaniciAdiDogrula(ad: string): string {
  const t = ad.trim().toLocaleLowerCase("tr-TR");
  if (!/^[a-z0-9._-]{3,40}$/.test(t)) throw new IstekHatasi(422, "dogrulama", "Kullanıcı adı 3–40 karakter; küçük harf, rakam, nokta, tire ve alt çizgi içerebilir.", { kullaniciAdi: "Geçersiz kullanıcı adı." });
  if (REZERVE.includes(t)) throw new IstekHatasi(422, "dogrulama", "Bu kullanıcı adı tahmin edilmesi kolay olduğu için kullanılamaz.", { kullaniciAdi: "Tahmin edilebilir ad kullanılamaz." });
  return t;
}

export function parolaKuraliDenetle(parola: unknown, kullaniciAdi = ""): string {
  if (typeof parola !== "string") throw new IstekHatasi(422, "dogrulama", "Parola gerekli.", { parola: "Parola gerekli." });
  const hata = (m: string) => new IstekHatasi(422, "dogrulama", m, { parola: m });
  if (parola.length < 12) throw hata("Parola en az 12 karakter olmalı.");
  if (parola.length > 128) throw hata("Parola en fazla 128 karakter olabilir.");
  if (/^(.)\1+$/.test(parola)) throw hata("Parola tek bir karakterin tekrarı olamaz.");
  const kucuk = parola.toLocaleLowerCase("tr-TR");
  if (YAYGIN.includes(kucuk)) throw hata("Bu parola çok yaygın; başka bir parola seçin.");
  if (kullaniciAdi && kucuk.includes(kullaniciAdi.toLocaleLowerCase("tr-TR"))) throw hata("Parola kullanıcı adını içeremez.");
  return parola;
}

// ---------- Yetki ----------
const ROL_IZINLERI: Record<Rol, Izin[]> = {
  yonetici: ["ozet", "icerik", "medya", "basvuru", "demo", "ayar", "kullanici", "yedek", "denetim", "yayin", "lisans"],
  editor: ["ozet", "icerik", "medya", "yayin"],
};
export const izinVarMi = (rol: Rol, izin: Izin) => ROL_IZINLERI[rol]?.includes(izin) ?? false;
export const rolIzinleri = (rol: Rol) => ROL_IZINLERI[rol] ?? [];

// ---------- Oturum ----------
function cerezOku(istek: Request, ad: string): string | null {
  for (const parca of (istek.headers.get("cookie") || "").split(";")) {
    const i = parca.indexOf("=");
    if (i > 0 && parca.slice(0, i).trim() === ad) return parca.slice(i + 1).trim();
  }
  return null;
}

export const oturumCerezi = (belirtec: string, saniye: number) =>
  `${CEREZ_ADI}=${belirtec}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${saniye}`;
export const oturumCereziSil = () => `${CEREZ_ADI}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`;

const bostaMs = (o: Ortam) => Number(o.OTURUM_BOSTA_DK || 120) * 60_000;
const azamiMs = (o: Ortam) => Number(o.OTURUM_AZAMI_SAAT || 12) * 3_600_000;

export async function oturumAc(ortam: Ortam, istek: Request, kullaniciId: string): Promise<string> {
  const belirtec = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const t = Date.now();
  await ortam.DB.prepare("INSERT INTO oturumlar (ozet, kullanici_id, olusturma, son_etkinlik, bitis, ip_ozet, tarayici) VALUES (?,?,?,?,?,?,?)")
    .bind(await sha256Hex(belirtec), kullaniciId, new Date(t).toISOString(), new Date(t).toISOString(), new Date(t + azamiMs(ortam)).toISOString(),
      await ipOzeti(istek, ortam.IP_TUZU), (istek.headers.get("user-agent") || "").slice(0, 160)).run();
  return oturumCerezi(belirtec, Math.floor(azamiMs(ortam) / 1000));
}

export async function oturumGetir(ortam: Ortam, istek: Request): Promise<OturumKullanicisi | null> {
  const belirtec = cerezOku(istek, CEREZ_ADI);
  if (!belirtec || belirtec.length > 100) return null;
  const ozet = await sha256Hex(belirtec);
  const s = await ortam.DB.prepare(
    `SELECT o.ozet, o.son_etkinlik, o.bitis, k.id, k.kullanici_adi, k.ad, k.eposta, k.rol, k.etkin, i.etkin AS iki_adim
       FROM oturumlar o JOIN kullanicilar k ON k.id = o.kullanici_id LEFT JOIN iki_adim i ON i.kullanici_id = k.id WHERE o.ozet = ?`).bind(ozet).first<Record<string, string | number>>();
  if (!s) return null;
  const t = Date.now();
  if (!s.etkin || Date.parse(String(s.bitis)) < t || Date.parse(String(s.son_etkinlik)) + bostaMs(ortam) < t) {
    await ortam.DB.prepare("DELETE FROM oturumlar WHERE ozet = ?").bind(ozet).run();
    return null;
  }
  // Yazma sayısını azaltmak için son etkinlik en çok dakikada bir güncellenir (D1 ücretsiz yazma kotası).
  if (Date.parse(String(s.son_etkinlik)) + 60_000 < t) await ortam.DB.prepare("UPDATE oturumlar SET son_etkinlik = ? WHERE ozet = ?").bind(new Date(t).toISOString(), ozet).run();
  return { id: String(s.id), kullaniciAdi: String(s.kullanici_adi), ad: String(s.ad), eposta: (s.eposta as string) || null, rol: s.rol as Rol, oturumOzet: ozet, ikiAdim: Boolean(s.iki_adim) };
}

export async function oturumKapat(ortam: Ortam, ozet: string) { await ortam.DB.prepare("DELETE FROM oturumlar WHERE ozet = ?").bind(ozet).run(); }
export async function tumOturumlariKapat(ortam: Ortam, kullaniciId: string, haric?: string) {
  if (haric) await ortam.DB.prepare("DELETE FROM oturumlar WHERE kullanici_id = ? AND ozet <> ?").bind(kullaniciId, haric).run();
  else await ortam.DB.prepare("DELETE FROM oturumlar WHERE kullanici_id = ?").bind(kullaniciId).run();
}

// ---------- CSRF: durum değiştiren her yönetim isteği ----------
export function csrfDenetle(istek: Request, ortam: Ortam) {
  if (istek.method === "GET" || istek.method === "HEAD") return;
  if (istek.headers.get("x-adn-yonetim") !== "1") throw new IstekHatasi(403, "csrf", "İstek reddedildi.");
  const koken = istek.headers.get("origin");
  const izinli = [new URL(istek.url).origin, ...(ortam.IZINLI_KOKENLER || "").split(",").map((s) => s.trim()).filter(Boolean)];
  if (!koken || !izinli.includes(koken)) throw new IstekHatasi(403, "csrf", "İstek reddedildi.");
  const site = istek.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") throw new IstekHatasi(403, "csrf", "İstek reddedildi.");
}

// ---------- Giriş deneme sınırı ----------
const PENCERE_MS = 15 * 60_000;
export const SINIR_KULLANICI = 5;
export const SINIR_IP = 20;

export async function girisSiniriDenetle(ortam: Ortam, ipAnahtar: string, adAnahtar: string) {
  const esik = new Date(Date.now() - PENCERE_MS).toISOString();
  const r = await ortam.DB.prepare(
    `SELECT SUM(anahtar = ?) AS ad, SUM(anahtar = ?) AS ip FROM giris_denemeleri WHERE zaman > ? AND anahtar IN (?, ?)`)
    .bind(adAnahtar, ipAnahtar, esik, adAnahtar, ipAnahtar).first<{ ad: number | null; ip: number | null }>();
  if ((r?.ad ?? 0) >= SINIR_KULLANICI || (r?.ip ?? 0) >= SINIR_IP)
    throw new IstekHatasi(429, "kilitli", "Çok fazla başarısız deneme. 15 dakika sonra yeniden deneyin.");
}
export async function basarisizGirisYaz(ortam: Ortam, ipAnahtar: string, adAnahtar: string) {
  const z = simdi();
  await ortam.DB.batch([
    ortam.DB.prepare("INSERT INTO giris_denemeleri (anahtar, zaman) VALUES (?, ?)").bind(ipAnahtar, z),
    ortam.DB.prepare("INSERT INTO giris_denemeleri (anahtar, zaman) VALUES (?, ?)").bind(adAnahtar, z),
    ortam.DB.prepare("DELETE FROM giris_denemeleri WHERE zaman < ?").bind(new Date(Date.now() - 24 * 3_600_000).toISOString()),
  ]);
}

// ---------- Parola sıfırlama belirteci ----------
export async function sifirlamaBelirteciOlustur(ortam: Ortam, kullaniciId: string, gecerlilikDk = 60): Promise<string> {
  const belirtec = b64url(crypto.getRandomValues(new Uint8Array(32)));
  await ortam.DB.batch([
    ortam.DB.prepare("DELETE FROM sifirlama_belirtecleri WHERE kullanici_id = ? AND kullanildi IS NULL").bind(kullaniciId),
    ortam.DB.prepare("INSERT INTO sifirlama_belirtecleri (ozet, kullanici_id, olusturma, bitis) VALUES (?,?,?,?)")
      .bind(await sha256Hex(belirtec), kullaniciId, simdi(), new Date(Date.now() + gecerlilikDk * 60_000).toISOString()),
  ]);
  return belirtec;
}

export async function sifirlamaBelirteciKullan(ortam: Ortam, belirtec: string): Promise<string> {
  if (typeof belirtec !== "string" || belirtec.length < 20 || belirtec.length > 100) throw new IstekHatasi(400, "belirtec", "Bağlantı geçersiz ya da süresi dolmuş.");
  const ozet = await sha256Hex(belirtec);
  const r = await ortam.DB.prepare("SELECT kullanici_id, bitis, kullanildi FROM sifirlama_belirtecleri WHERE ozet = ?").bind(ozet).first<{ kullanici_id: string; bitis: string; kullanildi: string | null }>();
  if (!r || r.kullanildi || Date.parse(r.bitis) < Date.now()) throw new IstekHatasi(400, "belirtec", "Bağlantı geçersiz ya da süresi dolmuş.");
  // Tek kullanımlık: koşullu güncelleme ile yarış durumunda ikinci kullanım engellenir.
  const g = await ortam.DB.prepare("UPDATE sifirlama_belirtecleri SET kullanildi = ? WHERE ozet = ? AND kullanildi IS NULL").bind(simdi(), ozet).run();
  if (!g.meta.changes) throw new IstekHatasi(400, "belirtec", "Bağlantı geçersiz ya da süresi dolmuş.");
  return r.kullanici_id;
}

export async function kullaniciSayisi(ortam: Ortam): Promise<number> {
  return (await ortam.DB.prepare("SELECT COUNT(*) AS n FROM kullanicilar").first<{ n: number }>())?.n ?? 0;
}

export async function kullaniciOlustur(ortam: Ortam, v: { kullaniciAdi: string; ad: string; eposta: string | null; rol: Rol; parola?: string }) {
  const id = yeniId();
  const ad = kullaniciAdiDogrula(v.kullaniciAdi);
  const ozet = v.parola ? await parolaOzeti(parolaKuraliDenetle(v.parola, ad)) : null;
  try {
    await ortam.DB.prepare("INSERT INTO kullanicilar (id, kullanici_adi, ad, eposta, rol, parola_ozeti, parola_degisim, olusturma) VALUES (?,?,?,?,?,?,?,?)")
      .bind(id, ad, v.ad, v.eposta, v.rol, ozet, ozet ? simdi() : null, simdi()).run();
  } catch (e) {
    if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu kullanıcı adı ya da e-posta zaten kayıtlı.");
    throw e;
  }
  return id;
}
