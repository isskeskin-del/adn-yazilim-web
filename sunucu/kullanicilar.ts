// Giriş/çıkış, ilk kurulum, parola sıfırlama ve kullanıcı yönetimi.
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { Ortam, Rol } from "./tipler.ts";
import { IstekHatasi, esitMi, govdeJson, ipOzeti, json, metin, simdi } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";
import {
  basarisizGirisYaz, girisSiniriDenetle, kullaniciAdiDogrula, kullaniciOlustur, kullaniciSayisi, oturumAc, oturumCereziSil, oturumGetir,
  oturumKapat, parolaDogrula, parolaKuraliDenetle, parolaOzeti, rolIzinleri, sifirlamaBelirteciKullan, sifirlamaBelirteciOlustur, tumOturumlariKapat,
} from "./kimlik.ts";
import { ikiAdimEtkinMi, ikinciAdimDogrula } from "./iki-adim.ts";

const EPOSTA = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const rolDenetle = (r: unknown): Rol => { if (r !== "yonetici" && r !== "editor") throw new IstekHatasi(422, "dogrulama", "Geçersiz rol.", { rol: "Geçersiz rol." }); return r; };
export const epostaDenetle = (v: unknown) => { const e = metin(v, 160, "eposta"); if (e && !EPOSTA.test(e)) throw new IstekHatasi(422, "dogrulama", "Geçerli bir e-posta girin.", { eposta: "Geçersiz e-posta." }); return e ? e.toLowerCase() : null; };

/** Kurulum yalnız hiç kullanıcı yokken ve sunucuda tanımlı KURULUM_ANAHTARI ile yapılabilir. */
export async function kurulumDurumu(c: AcikIstek) {
  return json({ gerekli: (await kullaniciSayisi(c.ortam)) === 0, anahtarTanimli: Boolean(c.ortam.KURULUM_ANAHTARI) });
}

export async function kurulum(c: AcikIstek) {
  if (!c.ortam.KURULUM_ANAHTARI || c.ortam.KURULUM_ANAHTARI.length < 24) throw new IstekHatasi(503, "kurulum-kapali", "Kurulum anahtarı sunucuda tanımlı değil (en az 24 karakter).");
  if ((await kullaniciSayisi(c.ortam)) > 0) throw new IstekHatasi(409, "kurulu", "Kurulum zaten tamamlanmış.");
  const g = await govdeJson(c.istek);
  const ip = `ip:${await ipOzeti(c.istek, c.ortam.IP_TUZU)}`;
  await girisSiniriDenetle(c.ortam, ip, "kurulum");
  if (typeof g.kurulumAnahtari !== "string" || !esitMi(g.kurulumAnahtari, c.ortam.KURULUM_ANAHTARI)) {
    await basarisizGirisYaz(c.ortam, ip, "kurulum");
    throw new IstekHatasi(403, "anahtar", "Kurulum anahtarı hatalı.");
  }
  const id = await kullaniciOlustur(c.ortam, { kullaniciAdi: String(g.kullaniciAdi ?? ""), ad: metin(g.ad, 100, "ad", true), eposta: epostaDenetle(g.eposta), rol: "yonetici", parola: String(g.parola ?? "") });
  // Yarış: iki kurulum isteği aynı anda gelirse ikincisini geri al.
  if ((await kullaniciSayisi(c.ortam)) > 1) { await c.ortam.DB.prepare("DELETE FROM kullanicilar WHERE id = ?").bind(id).run(); throw new IstekHatasi(409, "kurulu", "Kurulum zaten tamamlanmış."); }
  await denetimYaz(c.ortam, c.istek, { id, kullaniciAdi: String(g.kullaniciAdi) }, "kurulum.ilk-yonetici", "kullanici", id);
  return json({ tamam: true }, 201);
}

export async function giris(c: AcikIstek) {
  const g = await govdeJson(c.istek, 4096);
  const ad = typeof g.kullaniciAdi === "string" ? g.kullaniciAdi.trim().toLocaleLowerCase("tr-TR").slice(0, 60) : "";
  const ip = `ip:${await ipOzeti(c.istek, c.ortam.IP_TUZU)}`, adAnahtar = `ad:${ad}`;
  await girisSiniriDenetle(c.ortam, ip, adAnahtar);
  const k = ad ? await c.ortam.DB.prepare("SELECT id, kullanici_adi, parola_ozeti, etkin FROM kullanicilar WHERE kullanici_adi = ?").bind(ad).first<{ id: string; kullanici_adi: string; parola_ozeti: string | null; etkin: number }>() : null;
  // Kullanıcı yoksa da sahte özetle doğrulama yapılır: yanıt süresi kullanıcının varlığını ele vermez.
  const dogru = await parolaDogrula(typeof g.parola === "string" ? g.parola.slice(0, 200) : "", k?.parola_ozeti ?? null);
  if (!k || !dogru || !k.etkin) {
    await basarisizGirisYaz(c.ortam, ip, adAnahtar);
    if (k) await denetimYaz(c.ortam, c.istek, { id: k.id, kullaniciAdi: k.kullanici_adi }, "giris.basarisiz", "kullanici", k.id);
    throw new IstekHatasi(401, "giris", "Kullanıcı adı ya da parola hatalı.");
  }
  if (await ikiAdimEtkinMi(c.ortam, k.id)) {
    if (!g.kod) return json({ tamam: false, ikiAdim: true });   // parola doğru, oturum AÇILMADI: ekran kodu ister
    if (!(await ikinciAdimDogrula(c.ortam, k.id, g.kod))) {
      await basarisizGirisYaz(c.ortam, ip, adAnahtar);
      await denetimYaz(c.ortam, c.istek, { id: k.id, kullaniciAdi: k.kullanici_adi }, "giris.kod-hatali", "kullanici", k.id);
      throw new IstekHatasi(401, "kod", "Doğrulama kodu hatalı ya da süresi geçmiş.");
    }
  }
  const cerez = await oturumAc(c.ortam, c.istek, k.id);
  await c.ortam.DB.prepare("UPDATE kullanicilar SET son_giris = ? WHERE id = ?").bind(simdi(), k.id).run();
  await denetimYaz(c.ortam, c.istek, { id: k.id, kullaniciAdi: k.kullanici_adi }, "giris", "kullanici", k.id);
  return json({ tamam: true }, 200, { "set-cookie": cerez });
}

export async function cikis(c: AcikIstek) {
  const k = await oturumGetir(c.ortam, c.istek);
  if (k) { await oturumKapat(c.ortam, k.oturumOzet); await denetimYaz(c.ortam, c.istek, k, "cikis", "kullanici", k.id); }
  return json({ tamam: true }, 200, { "set-cookie": oturumCereziSil() });
}

export async function ben(c: YonetimIstegi) {
  return json({ kullanici: { id: c.k.id, kullaniciAdi: c.k.kullaniciAdi, ad: c.k.ad, eposta: c.k.eposta, rol: c.k.rol, ikiAdim: c.k.ikiAdim, izinler: rolIzinleri(c.k.rol) } });
}

/** Sıfırlama isteği: kullanıcının varlığı ele verilmez; e-posta yapılandırılmamışsa bağlantı yalnız yönetici tarafından üretilebilir. */
export async function sifirlamaIste(c: AcikIstek) {
  const g = await govdeJson(c.istek, 4096);
  const ip = `ip:${await ipOzeti(c.istek, c.ortam.IP_TUZU)}`;
  await girisSiniriDenetle(c.ortam, ip, "sifirlama");
  await basarisizGirisYaz(c.ortam, ip, "sifirlama"); // her istek sayılır (kötüye kullanım sınırı)
  const eposta = typeof g.eposta === "string" ? g.eposta.trim().toLowerCase().slice(0, 160) : "";
  const mesaj = "Bu e-posta adresi kayıtlıysa sıfırlama bağlantısı gönderildi. E-posta gelmezse yöneticinizden bağlantı isteyin.";
  if (!eposta || !c.ortam.RESEND_API_KEY || !c.ortam.TALEP_GONDEREN) return json({ tamam: true, mesaj });
  const k = await c.ortam.DB.prepare("SELECT id, kullanici_adi FROM kullanicilar WHERE eposta = ? AND etkin = 1").bind(eposta).first<{ id: string; kullanici_adi: string }>();
  if (k) {
    const belirtec = await sifirlamaBelirteciOlustur(c.ortam, k.id, 60);
    const site = c.ortam.SITE_URL || new URL(c.istek.url).origin;
    c.ctx.waitUntil(fetch("https://api.resend.com/emails", {
      method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${c.ortam.RESEND_API_KEY}` },
      body: JSON.stringify({ from: c.ortam.TALEP_GONDEREN, to: [eposta], subject: "ADN Yazılım yönetim paneli — parola sıfırlama",
        text: `Parolanızı sıfırlamak için bağlantı (60 dakika geçerli, tek kullanımlık):\n${site}/admin/sifre-sifirla/#${belirtec}\n\nBu isteği siz yapmadıysanız bu e-postayı yok sayın.` }),
    }).then(() => undefined, () => undefined));
    await denetimYaz(c.ortam, c.istek, { id: k.id, kullaniciAdi: k.kullanici_adi }, "parola.sifirlama-iste", "kullanici", k.id);
  }
  return json({ tamam: true, mesaj });
}

export async function sifirla(c: AcikIstek) {
  const g = await govdeJson(c.istek, 4096);
  const ip = `ip:${await ipOzeti(c.istek, c.ortam.IP_TUZU)}`;
  await girisSiniriDenetle(c.ortam, ip, "sifirla");
  let kullaniciId: string;
  try { kullaniciId = await sifirlamaBelirteciKullan(c.ortam, String(g.belirtec ?? "")); }
  catch (e) { await basarisizGirisYaz(c.ortam, ip, "sifirla"); throw e; }
  const k = await c.ortam.DB.prepare("SELECT kullanici_adi FROM kullanicilar WHERE id = ? AND etkin = 1").bind(kullaniciId).first<{ kullanici_adi: string }>();
  if (!k) throw new IstekHatasi(400, "belirtec", "Bağlantı geçersiz ya da süresi dolmuş.");
  const ozet = await parolaOzeti(parolaKuraliDenetle(g.parola, k.kullanici_adi));
  await c.ortam.DB.prepare("UPDATE kullanicilar SET parola_ozeti = ?, parola_degisim = ? WHERE id = ?").bind(ozet, simdi(), kullaniciId).run();
  await tumOturumlariKapat(c.ortam, kullaniciId);
  await denetimYaz(c.ortam, c.istek, { id: kullaniciId, kullaniciAdi: k.kullanici_adi }, "parola.sifirlandi", "kullanici", kullaniciId);
  return json({ tamam: true });
}

export async function parolaDegistir(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 4096);
  const r = await c.ortam.DB.prepare("SELECT parola_ozeti FROM kullanicilar WHERE id = ?").bind(c.k.id).first<{ parola_ozeti: string | null }>();
  if (!(await parolaDogrula(String(g.mevcut ?? ""), r?.parola_ozeti ?? null))) throw new IstekHatasi(422, "dogrulama", "Mevcut parola hatalı.", { mevcut: "Hatalı parola." });
  const ozet = await parolaOzeti(parolaKuraliDenetle(g.yeni, c.k.kullaniciAdi));
  await c.ortam.DB.prepare("UPDATE kullanicilar SET parola_ozeti = ?, parola_degisim = ? WHERE id = ?").bind(ozet, simdi(), c.k.id).run();
  await tumOturumlariKapat(c.ortam, c.k.id, c.k.oturumOzet);
  await denetimYaz(c.ortam, c.istek, c.k, "parola.degisti", "kullanici", c.k.id);
  return json({ tamam: true });
}

/** Kritik işlemler (yedekten geri yükleme vb.) için parola yeniden doğrulaması. */
export async function parolaYenidenDogrula(ortam: Ortam, kullaniciId: string, parola: unknown) {
  const r = await ortam.DB.prepare("SELECT parola_ozeti FROM kullanicilar WHERE id = ?").bind(kullaniciId).first<{ parola_ozeti: string | null }>();
  if (!(await parolaDogrula(typeof parola === "string" ? parola : "", r?.parola_ozeti ?? null))) throw new IstekHatasi(403, "parola", "Parola doğrulanamadı.", { parola: "Hatalı parola." });
}

export async function oturumlarim(c: YonetimIstegi) {
  const r = await c.ortam.DB.prepare("SELECT ozet, olusturma, son_etkinlik, tarayici FROM oturumlar WHERE kullanici_id = ? ORDER BY son_etkinlik DESC").bind(c.k.id).all<{ ozet: string }>();
  return json({ oturumlar: r.results.map(({ ozet, ...o }) => ({ ...o, bu: ozet === c.k.oturumOzet })) });
}
export async function digerOturumlariKapat(c: YonetimIstegi) {
  await tumOturumlariKapat(c.ortam, c.k.id, c.k.oturumOzet);
  await denetimYaz(c.ortam, c.istek, c.k, "oturum.digerlerini-kapat", "kullanici", c.k.id);
  return json({ tamam: true });
}

// ---------- Yönetici: kullanıcılar ----------
export async function kullaniciListe(c: YonetimIstegi) {
  const r = await c.ortam.DB.prepare(`SELECT id, kullanici_adi, ad, eposta, rol, etkin, son_giris, olusturma, parola_ozeti IS NOT NULL AS parola_var,
      EXISTS (SELECT 1 FROM iki_adim i WHERE i.kullanici_id = k.id AND i.etkin IS NOT NULL) AS iki_adim,
      (SELECT COUNT(*) FROM oturumlar o WHERE o.kullanici_id = k.id) AS oturum_sayisi FROM kullanicilar k ORDER BY kullanici_adi`).all();
  return json({ kullanicilar: r.results });
}

export async function kullaniciEkle(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 4096);
  const id = await kullaniciOlustur(c.ortam, { kullaniciAdi: String(g.kullaniciAdi ?? ""), ad: metin(g.ad, 100, "ad", true), eposta: epostaDenetle(g.eposta), rol: rolDenetle(g.rol) });
  // Parola yöneticiye söylenmez: yeni kullanıcı tek kullanımlık bağlantıyla kendi parolasını belirler (72 saat).
  const belirtec = await sifirlamaBelirteciOlustur(c.ortam, id, 72 * 60);
  await denetimYaz(c.ortam, c.istek, c.k, "kullanici.ekle", "kullanici", id, { kullaniciAdi: g.kullaniciAdi, rol: g.rol });
  return json({ id, baglanti: `/admin/sifre-sifirla/#${belirtec}`, gecerlilikSaat: 72 }, 201);
}

async function sonYoneticiKorumasi(ortam: Ortam, id: string) {
  const n = (await ortam.DB.prepare("SELECT COUNT(*) AS n FROM kullanicilar WHERE rol = 'yonetici' AND etkin = 1 AND id <> ?").bind(id).first<{ n: number }>())?.n ?? 0;
  if (n === 0) throw new IstekHatasi(409, "son-yonetici", "Son etkin yöneticinin yetkisi kaldırılamaz ya da hesabı kapatılamaz.");
}

export async function kullaniciGuncelle(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 4096);
  const k = await c.ortam.DB.prepare("SELECT * FROM kullanicilar WHERE id = ?").bind(c.p.id).first<{ id: string; kullanici_adi: string; rol: Rol; etkin: number }>();
  if (!k) throw new IstekHatasi(404, "yok", "Kullanıcı bulunamadı.");
  const rol = g.rol === undefined ? k.rol : rolDenetle(g.rol);
  const etkin = g.etkin === undefined ? k.etkin : g.etkin ? 1 : 0;
  if ((k.rol === "yonetici" && rol !== "yonetici") || (k.etkin && !etkin)) await sonYoneticiKorumasi(c.ortam, k.id);
  const ad = g.ad === undefined ? undefined : metin(g.ad, 100, "ad", true);
  const eposta = g.eposta === undefined ? undefined : epostaDenetle(g.eposta);
  try {
    await c.ortam.DB.prepare("UPDATE kullanicilar SET rol = ?, etkin = ?, ad = COALESCE(?, ad), eposta = CASE WHEN ? THEN ? ELSE eposta END WHERE id = ?")
      .bind(rol, etkin, ad ?? null, eposta !== undefined ? 1 : 0, eposta ?? null, k.id).run();
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu e-posta başka bir kullanıcıda kayıtlı."); throw e; }
  if (!etkin || rol !== k.rol) await tumOturumlariKapat(c.ortam, k.id);
  await denetimYaz(c.ortam, c.istek, c.k, "kullanici.guncelle", "kullanici", k.id, { rol, etkin });
  return json({ tamam: true });
}

export async function kullaniciSifirlamaBaglantisi(c: YonetimIstegi) {
  const k = await c.ortam.DB.prepare("SELECT id, etkin FROM kullanicilar WHERE id = ?").bind(c.p.id).first<{ id: string; etkin: number }>();
  if (!k) throw new IstekHatasi(404, "yok", "Kullanıcı bulunamadı.");
  if (!k.etkin) throw new IstekHatasi(409, "pasif", "Kapalı hesap için bağlantı üretilemez.");
  const belirtec = await sifirlamaBelirteciOlustur(c.ortam, k.id, 60);
  await denetimYaz(c.ortam, c.istek, c.k, "kullanici.sifirlama-baglantisi", "kullanici", k.id);
  return json({ baglanti: `/admin/sifre-sifirla/#${belirtec}`, gecerlilikDk: 60 });
}

export async function kullaniciOturumlariniKapat(c: YonetimIstegi) {
  await tumOturumlariKapat(c.ortam, c.p.id!, c.p.id === c.k.id ? c.k.oturumOzet : undefined);
  await denetimYaz(c.ortam, c.istek, c.k, "kullanici.oturumlari-kapat", "kullanici", c.p.id);
  return json({ tamam: true });
}

export { kullaniciAdiDogrula };
