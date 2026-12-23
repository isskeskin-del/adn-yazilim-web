// İki adımlı doğrulama (TOTP, RFC 6238: SHA-1, 6 hane, 30 sn). Gizli anahtar veritabanında IKI_ADIM_ANAHTARI ile şifreli durur;
// kurtarma kodlarının yalnız özeti saklanır. Etkin hesapta her oturum açılışı kod ister, bu yüzden "etkin" = "bu oturum doğrulandı".
import type { YonetimIstegi } from "./baglam.ts";
import type { Ortam } from "./tipler.ts";
import { IstekHatasi, govdeJson, ipOzeti, json, sha256Hex, simdi } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";
import { basarisizGirisYaz, girisSiniriDenetle, tumOturumlariKapat } from "./kimlik.ts";
import { parolaYenidenDogrula } from "./kullanicilar.ts";

const ADIM_SN = 30, KURTARMA_SAYISI = 8;
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32(b: Uint8Array): string {
  let bit = 0, deger = 0, s = "";
  for (const x of b) { deger = (deger << 8) | x; bit += 8; while (bit >= 5) { s += B32[(deger >>> (bit - 5)) & 31]; bit -= 5; } deger &= (1 << bit) - 1; }
  return bit ? s + B32[(deger << (5 - bit)) & 31] : s;
}

export async function hotp(gizli: Uint8Array<ArrayBuffer>, sayac: number): Promise<string> {
  const k = await crypto.subtle.importKey("raw", gizli, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const veri = new DataView(new ArrayBuffer(8));
  veri.setBigUint64(0, BigInt(sayac));
  const h = new DataView(await crypto.subtle.sign("HMAC", k, veri.buffer));
  return String((h.getUint32(h.getUint8(19) & 15) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
export const zamanAdimi = (t = Date.now()) => Math.floor(t / 1000 / ADIM_SN);

/** Eşleşen zaman adımı (saat kayması için ±1) ya da null. */
async function kodAdimi(gizli: Uint8Array<ArrayBuffer>, kod: string): Promise<number | null> {
  const n = zamanAdimi();
  for (const a of [n, n - 1, n + 1]) if ((await hotp(gizli, a)) === kod) return a;
  return null;
}

const anahtarTanimli = (o: Ortam) => (o.IKI_ADIM_ANAHTARI?.length ?? 0) >= 32;
async function sifreAnahtari(o: Ortam) {
  if (!anahtarTanimli(o)) throw new IstekHatasi(503, "iki-adim-kapali", "İki adımlı doğrulama anahtarı (IKI_ADIM_ANAHTARI) sunucuda tanımlı değil.");
  return crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", new TextEncoder().encode(o.IKI_ADIM_ANAHTARI)), "AES-GCM", false, ["encrypt", "decrypt"]);
}
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const coz64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
/** Şifreli metin kullanıcıya bağlıdır: satır başka hesaba kopyalanırsa çözülmez. */
const ek = (kullaniciId: string) => new TextEncoder().encode(`iki-adim:${kullaniciId}`);
async function sifrele(o: Ortam, kullaniciId: string, veri: Uint8Array<ArrayBuffer>) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const s = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: ek(kullaniciId) }, await sifreAnahtari(o), veri);
  return `${b64(iv)}.${b64(new Uint8Array(s))}`;
}
async function sifreCoz(o: Ortam, kullaniciId: string, metin: string) {
  const [iv, s] = metin.split(".");
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: coz64(iv!), additionalData: ek(kullaniciId) }, await sifreAnahtari(o), coz64(s!)));
}

const kurtarmaOzeti = (kullaniciId: string, kod: string) => sha256Hex(`${kullaniciId}|${kod}`);
type Kayit = { gizli: string; etkin: string | null; son_adim: number };
const kayitGetir = (o: Ortam, id: string) => o.DB.prepare("SELECT gizli, etkin, son_adim FROM iki_adim WHERE kullanici_id = ?").bind(id).first<Kayit>();

export const ikiAdimEtkinMi = async (o: Ortam, id: string) => Boolean((await kayitGetir(o, id))?.etkin);

/** Uygulama kodu ya da kurtarma kodu. İkisi de tek kullanımlıktır; koşullu güncelleme aynı anda gelen ikinci isteği de eler. */
export async function ikinciAdimDogrula(o: Ortam, kullaniciId: string, ham: unknown): Promise<boolean> {
  const kod = typeof ham === "string" ? ham.toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
  if (/^\d{6}$/.test(kod)) {
    const k = await kayitGetir(o, kullaniciId);
    if (!k) return false;
    const adim = await kodAdimi(await sifreCoz(o, kullaniciId, k.gizli), kod);
    if (adim === null) return false;
    return Boolean((await o.DB.prepare("UPDATE iki_adim SET son_adim = ? WHERE kullanici_id = ? AND son_adim < ?").bind(adim, kullaniciId, adim).run()).meta.changes);
  }
  if (!/^[A-Z2-7]{10}$/.test(kod)) return false;
  return Boolean((await o.DB.prepare("UPDATE iki_adim_kurtarma SET kullanildi = ? WHERE ozet = ? AND kullanici_id = ? AND kullanildi IS NULL")
    .bind(simdi(), await kurtarmaOzeti(kullaniciId, kod), kullaniciId).run()).meta.changes);
}

/** Parola/kod denemelerini girişle aynı pencerede sınırlar; hatalı deneme sayılır. */
async function sinirli<T>(c: YonetimIstegi, f: () => Promise<T>): Promise<T> {
  const ip = `ip:${await ipOzeti(c.istek, c.ortam.IP_TUZU)}`, ad = `iki:${c.k.id}`;
  await girisSiniriDenetle(c.ortam, ip, ad);
  try { return await f(); }
  catch (e) { if (e instanceof IstekHatasi && (e.kod === "parola" || e.kod === "kod")) await basarisizGirisYaz(c.ortam, ip, ad); throw e; }
}
const kodHatasi = () => new IstekHatasi(403, "kod", "Kod hatalı ya da süresi geçmiş.", { kod: "Kod doğrulanamadı." });

export async function ikiAdimDurum(c: YonetimIstegi) {
  const kalan = await c.ortam.DB.prepare("SELECT COUNT(*) AS n FROM iki_adim_kurtarma WHERE kullanici_id = ? AND kullanildi IS NULL").bind(c.k.id).first<{ n: number }>();
  return json({ etkin: c.k.ikiAdim, kurulabilir: anahtarTanimli(c.ortam), kalanKurtarma: c.k.ikiAdim ? kalan?.n ?? 0 : 0 });
}

export async function ikiAdimBaslat(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 4096);
  if (c.k.ikiAdim) throw new IstekHatasi(409, "etkin", "İki adımlı doğrulama zaten açık.");
  await sinirli(c, () => parolaYenidenDogrula(c.ortam, c.k.id, g.parola));
  const gizli = crypto.getRandomValues(new Uint8Array(20));
  const sifreli = await sifrele(c.ortam, c.k.id, gizli);
  await c.ortam.DB.prepare(`INSERT INTO iki_adim (kullanici_id, gizli, olusturma) VALUES (?,?,?)
      ON CONFLICT (kullanici_id) DO UPDATE SET gizli = excluded.gizli, son_adim = 0, olusturma = excluded.olusturma WHERE iki_adim.etkin IS NULL`).bind(c.k.id, sifreli, simdi()).run();
  const s = base32(gizli);
  return json({ gizli: s, uri: `otpauth://totp/ADN%20Yazilim:${encodeURIComponent(c.k.kullaniciAdi)}?secret=${s}&issuer=ADN%20Yazilim` });
}

export async function ikiAdimEtkinlestir(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 4096);
  if (c.k.ikiAdim) throw new IstekHatasi(409, "etkin", "İki adımlı doğrulama zaten açık.");
  if (!(await kayitGetir(c.ortam, c.k.id))) throw new IstekHatasi(409, "baslamadi", "Önce kurulumu başlatın.");
  await sinirli(c, async () => { if (!/^\s*\d{3}\s*\d{3}\s*$/.test(String(g.kod ?? "")) || !(await ikinciAdimDogrula(c.ortam, c.k.id, g.kod))) throw kodHatasi(); });
  const kodlar = Array.from({ length: KURTARMA_SAYISI }, () => base32(crypto.getRandomValues(new Uint8Array(7))).slice(0, 10));
  const ozetler = await Promise.all(kodlar.map((k) => kurtarmaOzeti(c.k.id, k)));
  await c.ortam.DB.batch([
    c.ortam.DB.prepare("DELETE FROM iki_adim_kurtarma WHERE kullanici_id = ?").bind(c.k.id),
    ...ozetler.map((o) => c.ortam.DB.prepare("INSERT INTO iki_adim_kurtarma (ozet, kullanici_id) VALUES (?,?)").bind(o, c.k.id)),
    c.ortam.DB.prepare("UPDATE iki_adim SET etkin = ? WHERE kullanici_id = ?").bind(simdi(), c.k.id),
  ]);
  await tumOturumlariKapat(c.ortam, c.k.id, c.k.oturumOzet);
  await denetimYaz(c.ortam, c.istek, c.k, "iki-adim.ac", "kullanici", c.k.id);
  return json({ tamam: true, kurtarmaKodlari: kodlar.map((k) => `${k.slice(0, 5)}-${k.slice(5)}`) });
}

const kaldir = (o: Ortam, id: string) => o.DB.batch([
  o.DB.prepare("DELETE FROM iki_adim WHERE kullanici_id = ?").bind(id), o.DB.prepare("DELETE FROM iki_adim_kurtarma WHERE kullanici_id = ?").bind(id),
]);

export async function ikiAdimKapat(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 4096);
  if (!c.k.ikiAdim) throw new IstekHatasi(409, "kapali", "İki adımlı doğrulama zaten kapalı.");
  await sinirli(c, async () => {
    await parolaYenidenDogrula(c.ortam, c.k.id, g.parola);
    if (!(await ikinciAdimDogrula(c.ortam, c.k.id, g.kod))) throw kodHatasi();
  });
  await kaldir(c.ortam, c.k.id);
  await denetimYaz(c.ortam, c.istek, c.k, "iki-adim.kapat", "kullanici", c.k.id);
  return json({ tamam: true });
}

/** Telefonunu ve kurtarma kodlarını kaybeden BAŞKA bir kullanıcı için. İşlemi yapanın kendi iki adımlı doğrulaması açık olmalıdır. */
export async function ikiAdimSifirla(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 4096);
  ikiAdimIste(c);
  if (c.p.id === c.k.id) throw new IstekHatasi(409, "kendi", "Kendi hesabınız için Hesabım ekranını kullanın.");
  await sinirli(c, () => parolaYenidenDogrula(c.ortam, c.k.id, g.parola));
  if (!(await ikiAdimEtkinMi(c.ortam, c.p.id!))) throw new IstekHatasi(409, "kapali", "Bu kullanıcıda iki adımlı doğrulama açık değil.");
  await kaldir(c.ortam, c.p.id!);
  await tumOturumlariKapat(c.ortam, c.p.id!);
  await denetimYaz(c.ortam, c.istek, c.k, "iki-adim.sifirla", "kullanici", c.p.id);
  return json({ tamam: true });
}

export function ikiAdimIste(c: Pick<YonetimIstegi, "k">) {
  if (!c.k.ikiAdim) throw new IstekHatasi(403, "iki-adim-gerekli", "Bu bölüm müşteri verisi içerir. Önce Hesabım ekranından iki adımlı doğrulamayı açın.");
}
