// ADN ERP / ADN İK "parolamı unuttum" (ADN_ERP_185). Site parola görmez ve programa bağlanmaz: yalnız kayıtlı e-postanın sahibine,
// programın kendi ürettiği tek kullanımlık kurtarma kodunu gösterir. Kayıtlı olan ve olmayan adrese aynı yanıt verilir.
import type { AcikIstek } from "./baglam.ts";
import type { Ortam } from "./tipler.ts";
import { IstekHatasi, esitMi, govdeJson, ipOzeti, json, metin, sha256Hex, simdi } from "./yanit.ts";
import { basarisizGirisYaz, girisSiniriDenetle } from "./kimlik.ts";

const HARFLER = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const ONAY_DK = 30, ISTEK_DK = 15, AZAMI_ONAY = 5, GUNLUK = 15;
const KOD = /^[0-9A-HJKMNP-TV-Z]{16}$/, KAYIT = /^[0-9A-HJKMNP-TV-Z]{10}$/;

const duzelt = (v: string) => v.replace(/[ıİi]/g, "I").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/[IL]/g, "1").replace(/O/g, "0");
const gruplu = (s: string) => s.match(/.{1,4}/g)!.join("-");

/** İstek kodu: 10 hane kayıt + 1 hane sıra + denetim harfi (programdaki `_denetim_harfi` ile aynı). */
export function istekCoz(ham: string): { kayitNo: string; sira: number } | null {
  const s = duzelt(ham), g = s.slice(0, 11);
  if (!/^[0-9A-HJKMNP-TV-Z]{10}\d[0-9A-Z]$/.test(s)) return null;
  const t = [...g].reduce((a, h, i) => a + (i + 1) * HARFLER.indexOf(h), 0);
  return HARFLER[t % 31] === s[11] ? { kayitNo: g.slice(0, 10), sira: Number(g[10]) } : null;
}

const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const coz64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function anahtar(o: Ortam) {
  if ((o.PAROLA_ANAHTARI?.length ?? 0) < 32 || !o.RESEND_API_KEY || !o.TALEP_GONDEREN) throw new IstekHatasi(503, "kapali", "Parola kurtarma hizmeti şu anda kapalı; daha sonra yeniden deneyin.");
  return crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", new TextEncoder().encode(o.PAROLA_ANAHTARI)), "AES-GCM", false, ["encrypt", "decrypt"]);
}
/** Şifreli metin kayda bağlıdır: satır başka kayda kopyalanırsa çözülmez. */
const ek = (kayitNo: string) => new TextEncoder().encode(`parola:${kayitNo}`);
async function sifrele(o: Ortam, kayitNo: string, v: string[]) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return `${b64(iv)}.${b64(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: ek(kayitNo) }, await anahtar(o), new TextEncoder().encode(JSON.stringify(v)))))}`;
}
async function coz(o: Ortam, kayitNo: string, s: string): Promise<string[]> {
  const [iv, v] = s.split(".");
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: coz64(iv!), additionalData: ek(kayitNo) }, await anahtar(o), coz64(v!))));
}

const epostaOzeti = (o: Ortam, e: string) => sha256Hex(`parola|${o.PAROLA_ANAHTARI}|${e}`);
const onayOzeti = (o: Ortam, kayitNo: string, kod: string) => sha256Hex(`onay|${o.PAROLA_ANAHTARI}|${kayitNo}|${kod}`);

function epostaAl(v: unknown): string {
  const e = metin(v, 200, "eposta", true).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(e)) throw new IstekHatasi(422, "dogrulama", "Geçerli bir e-posta adresi yazın.");
  return e;
}

/** Her istek sayılır (başarılı olan da): 15 dakikada hedef başına 5, IP başına 20; aynı hedefe günde en fazla 15. */
async function sinirla(c: AcikIstek, hedef: string) {
  const ip = `parola-ip|${await ipOzeti(c.istek, c.ortam.IP_TUZU)}`, h = `parola|${hedef}`;
  await girisSiniriDenetle(c.ortam, ip, h);
  const g = await c.ortam.DB.prepare("SELECT COUNT(*) AS n FROM giris_denemeleri WHERE anahtar = ? AND zaman > ?").bind(h, new Date(Date.now() - 86_400_000).toISOString()).first<{ n: number }>();
  if ((g?.n ?? 0) >= GUNLUK) throw new IstekHatasi(429, "kilitli", "Bugün çok fazla istek yapıldı. Yarın yeniden deneyin.");
  await basarisizGirisYaz(c.ortam, ip, h);
}

async function epostaGonder(o: Ortam, kime: string, konu: string, satirlar: string[]) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${o.RESEND_API_KEY}` },
    body: JSON.stringify({ from: o.TALEP_GONDEREN, to: [kime], subject: konu, text: [...satirlar, "", "ADN Yazılım"].join("\n") }),
  });
  if (!r.ok) throw new Error(`eposta ${r.status}`);
}

/** POST /api/parola/kayit — program, kullanıcının e-postasını ve kurtarma kodlarını gönderir; e-posta doğrulanana kadar kullanılamaz. */
export async function parolaKayit(c: AcikIstek): Promise<Response> {
  const g = await govdeJson(c.istek, 4096), o = c.ortam;
  const kayitNo = metin(g.kayitNo, 10, "kayitNo", true), belirtec = metin(g.belirtec, 64, "belirtec", true), eposta = epostaAl(g.eposta);
  const urun = g.urun === "ADN İK" ? "ADN İK" : "ADN ERP", kodlar = g.kodlar;
  if (!KAYIT.test(kayitNo) || belirtec.length < 40 || !Array.isArray(kodlar) || kodlar.length !== 10 || !kodlar.every((k) => typeof k === "string" && KOD.test(k))) throw new IstekHatasi(422, "dogrulama", "Kayıt bilgisi geçersiz.");
  const sifreli = await sifrele(o, kayitNo, kodlar), ozet = await epostaOzeti(o, eposta);
  await sinirla(c, ozet);
  const kod = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000).padStart(6, "0");
  await o.DB.prepare("DELETE FROM parola_kayitlari WHERE onay IS NULL AND olusturma < ?").bind(new Date(Date.now() - 86_400_000).toISOString()).run();
  const y = await o.DB.prepare("INSERT OR IGNORE INTO parola_kayitlari (kayit_no, eposta_ozet, kodlar, silme_ozet, urun, onay_ozet, olusturma) VALUES (?,?,?,?,?,?,?)")
    .bind(kayitNo, ozet, sifreli, await sha256Hex(belirtec), urun, await onayOzeti(o, kayitNo, kod), simdi()).run();
  if (!y.meta.changes) throw new IstekHatasi(409, "var", "Bu kayıt numarası kullanılmış; yeniden deneyin.");
  try {
    await epostaGonder(o, eposta, `${urun} doğrulama kodunuz: ${kod}`, [`${urun} programında bu adresi parola kurtarma e-postası olarak eklemek için doğrulama kodunuz:`, "", kod, "", `Kod ${ONAY_DK} dakika geçerlidir. Bu isteği siz yapmadıysanız bu e-postayı dikkate almayın; adresiniz eklenmez.`]);
  } catch {
    await o.DB.prepare("DELETE FROM parola_kayitlari WHERE kayit_no = ?").bind(kayitNo).run();
    throw new IstekHatasi(502, "eposta", "Doğrulama e-postası gönderilemedi; adresi denetleyip yeniden deneyin.");
  }
  return json({ tamam: true });
}

/** POST /api/parola/kayit-onay */
export async function parolaKayitOnay(c: AcikIstek): Promise<Response> {
  const g = await govdeJson(c.istek, 1024), o = c.ortam;
  const kayitNo = metin(g.kayitNo, 10, "kayitNo", true), kod = metin(g.kod, 6, "kod", true);
  await anahtar(o);
  // Deneme, karşılaştırmadan ÖNCE ve koşullu sayılır: aynı anda gelen istekler sınırı aşamaz.
  const k = await o.DB.prepare("UPDATE parola_kayitlari SET onay_denemesi = onay_denemesi + 1 WHERE kayit_no = ? AND onay IS NULL AND onay_denemesi < ? AND olusturma > ? RETURNING onay_ozet")
    .bind(kayitNo, AZAMI_ONAY, new Date(Date.now() - ONAY_DK * 60_000).toISOString()).first<{ onay_ozet: string }>();
  if (!k) throw new IstekHatasi(410, "gecersiz", "Doğrulama kodunun süresi dolmuş ya da çok fazla deneme yapılmış. Yeni kod isteyin.");
  if (!esitMi(k.onay_ozet, await onayOzeti(o, kayitNo, kod))) throw new IstekHatasi(422, "kod", "Doğrulama kodu hatalı.");
  await o.DB.prepare("UPDATE parola_kayitlari SET onay = ?, onay_ozet = NULL WHERE kayit_no = ?").bind(simdi(), kayitNo).run();
  return json({ tamam: true });
}

/** POST /api/parola/kaldir — yalnız kaydı açan programın elindeki belirteçle. Kayıt yoksa da aynı yanıt. */
export async function parolaKaldir(c: AcikIstek): Promise<Response> {
  const g = await govdeJson(c.istek, 1024);
  const kayitNo = metin(g.kayitNo, 10, "kayitNo", true), ozet = await sha256Hex(metin(g.belirtec, 64, "belirtec", true));
  await c.ortam.DB.batch([
    c.ortam.DB.prepare("DELETE FROM parola_istekleri WHERE kayit_no IN (SELECT kayit_no FROM parola_kayitlari WHERE kayit_no = ? AND silme_ozet = ?)").bind(kayitNo, ozet),
    c.ortam.DB.prepare("DELETE FROM parola_kayitlari WHERE kayit_no = ? AND silme_ozet = ?").bind(kayitNo, ozet),
  ]);
  return json({ tamam: true });
}

/** POST /api/parola/iste — istek kodu + e-posta. Eşleşme olup olmadığı yanıttan ve yanıt süresinden anlaşılmaz. */
export async function parolaIste(c: AcikIstek): Promise<Response> {
  const g = await govdeJson(c.istek, 1024), o = c.ortam;
  const eposta = epostaAl(g.eposta), i = istekCoz(metin(g.kod, 40, "kod", true));
  if (!i) throw new IstekHatasi(422, "dogrulama", "İstek kodu hatalı. Programdaki kodu eksiksiz yazın.");
  await anahtar(o);
  await sinirla(c, i.kayitNo);
  c.ctx.waitUntil((async () => {
    try {
      const k = await o.DB.prepare("SELECT eposta_ozet, urun FROM parola_kayitlari WHERE kayit_no = ? AND onay IS NOT NULL").bind(i.kayitNo).first<{ eposta_ozet: string; urun: string }>();
      if (!k || !esitMi(k.eposta_ozet, await epostaOzeti(o, eposta))) return;
      const belirtec = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
      await o.DB.batch([
        o.DB.prepare("DELETE FROM parola_istekleri WHERE kayit_no = ? OR bitis < ?").bind(i.kayitNo, simdi()),
        o.DB.prepare("INSERT INTO parola_istekleri (ozet, kayit_no, sira, bitis) VALUES (?,?,?,?)").bind(await sha256Hex(belirtec), i.kayitNo, i.sira, new Date(Date.now() + ISTEK_DK * 60_000).toISOString()),
      ]);
      await epostaGonder(o, eposta, `${k.urun} parola sıfırlama`, [`${k.urun} parolanızı sıfırlamak için bir istek aldık. Sıfırlama kodunuzu görmek için bağlantıyı açın:`, "", `${(o.SITE_URL || c.url.origin).replace(/\/$/, "")}/parola/#b=${belirtec}`, "", `Bağlantı ${ISTEK_DK} dakika ve bir kez geçerlidir. Kodu kimseyle paylaşmayın; ADN Yazılım sizden bu kodu istemez.`, "Bu isteği siz yapmadıysanız bir şey yapmanız gerekmez; parolanız değişmez."]);
    } catch (e) {
      console.error(`[parola] istek: ${e instanceof Error ? e.message.slice(0, 80) : "hata"}`);   // adres ve kod yazılmaz
    }
  })());
  return json({ tamam: true });
}

/** POST /api/parola/goster — e-postadaki belirteç bir kez geçer. Kullanıcı düğmeye basınca çağrılır (posta tarayıcıları bağlantıyı tüketmesin). */
export async function parolaGoster(c: AcikIstek): Promise<Response> {
  const g = await govdeJson(c.istek, 1024), o = c.ortam;
  await anahtar(o);
  const i = await o.DB.prepare("UPDATE parola_istekleri SET kullanildi = ? WHERE ozet = ? AND kullanildi IS NULL AND bitis > ? RETURNING kayit_no, sira")
    .bind(simdi(), await sha256Hex(metin(g.belirtec, 64, "belirtec", true)), simdi()).first<{ kayit_no: string; sira: number }>();
  const k = i && (await o.DB.prepare("SELECT kodlar, urun FROM parola_kayitlari WHERE kayit_no = ?").bind(i.kayit_no).first<{ kodlar: string; urun: string }>());
  if (!i || !k) throw new IstekHatasi(410, "gecersiz", "Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Programdan yeni istek kodu alın.");
  return json({ tamam: true, kod: gruplu((await coz(o, i.kayit_no, k.kodlar))[i.sira]!), urun: k.urun });
}
