// Lisans Stüdyosu bağlantısı. İmza anahtarı ADN bilgisayarında kalır; site yalnız bekleyen talebi verir, imzalanmış lisansı doğrulayıp kaydeder.
// Bağlantı anahtarı panel oturumu yerine GEÇMEZ. Oluşturan hesap kapanır, yöneticiliği ya da iki adımlı doğrulaması kalkarsa kendiliğinden geçersiz olur.
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { OturumKullanicisi } from "./tipler.ts";
import { IstekHatasi, govdeJson, ipOzeti, json, metin, sha256Hex, simdi, yeniId } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";
import { basarisizGirisYaz, girisSiniriDenetle } from "./kimlik.ts";
import { parolaYenidenDogrula } from "./kullanicilar.ts";
import { bekleyenTalepDosyalari, lisansKaydet } from "./lisans.ts";
import { iptalDurumu, iptalListesiKaydet } from "./etkinlestirme.ts";
import { parmakIzi } from "./lisans-belge.ts";

const ON_EK = "adns_", GECERLILIK_GUN = 365, AZAMI_BAGLANTI = 5;
const BICIM = /^adns_[A-Za-z0-9_-]{43}$/;

// ---------- Panel ----------
export async function baglantiListe(c: YonetimIstegi) {
  const r = await c.ortam.DB.prepare(`SELECT b.id, b.ad, b.olusturma, b.bitis, b.son_kullanim, k.kullanici_adi FROM studyo_baglantilari b JOIN kullanicilar k ON k.id = b.kullanici_id
      WHERE b.iptal IS NULL ORDER BY b.olusturma DESC`).all();
  return json({ baglantilar: r.results });
}

export async function baglantiOlustur(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 4096), ad = metin(g.ad, 60, "ad", true);
  const ip = `ip:${await ipOzeti(c.istek, c.ortam.IP_TUZU)}`, kim = `studyo:${c.k.id}`;
  await girisSiniriDenetle(c.ortam, ip, kim);
  try { await parolaYenidenDogrula(c.ortam, c.k.id, g.parola); } catch (e) { await basarisizGirisYaz(c.ortam, ip, kim); throw e; }
  const n = await c.ortam.DB.prepare("SELECT COUNT(*) AS n FROM studyo_baglantilari WHERE iptal IS NULL AND bitis > ?").bind(simdi()).first<{ n: number }>();
  if ((n?.n ?? 0) >= AZAMI_BAGLANTI) throw new IstekHatasi(409, "sinir", `En fazla ${AZAMI_BAGLANTI} bağlantı açık olabilir; kullanılmayanı kaldırın.`);
  const ham = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const anahtar = ON_EK + ham, id = yeniId(), bitis = new Date(Date.now() + GECERLILIK_GUN * 86_400_000).toISOString();
  await c.ortam.DB.prepare("INSERT INTO studyo_baglantilari (id, ad, ozet, kullanici_id, olusturma, bitis) VALUES (?,?,?,?,?,?)").bind(id, ad, await sha256Hex(anahtar), c.k.id, simdi(), bitis).run();
  await denetimYaz(c.ortam, c.istek, c.k, "studyo.baglanti-ac", "studyo", id, { ad });
  return json({ id, anahtar, bitis }, 201);
}

export async function baglantiKaldir(c: YonetimIstegi) {
  const r = await c.ortam.DB.prepare("UPDATE studyo_baglantilari SET iptal = ? WHERE id = ? AND iptal IS NULL").bind(simdi(), c.p.id).run();
  if (!r.meta.changes) throw new IstekHatasi(404, "yok", "Bağlantı bulunamadı.");
  await denetimYaz(c.ortam, c.istek, c.k, "studyo.baglanti-kaldir", "studyo", c.p.id);
  return json({ tamam: true });
}

// ---------- Stüdyo ----------
async function studyoIstegi(c: AcikIstek): Promise<YonetimIstegi> {
  const anahtar = /^Bearer (\S+)$/.exec(c.istek.headers.get("authorization") || "")?.[1] ?? "";
  const b = !BICIM.test(anahtar) ? null : await c.ortam.DB.prepare(`SELECT b.id, k.id AS kid, k.kullanici_adi, k.ad, k.eposta FROM studyo_baglantilari b
      JOIN kullanicilar k ON k.id = b.kullanici_id JOIN iki_adim i ON i.kullanici_id = k.id AND i.etkin IS NOT NULL
      WHERE b.ozet = ? AND b.iptal IS NULL AND b.bitis > ? AND k.etkin = 1 AND k.rol = 'yonetici'`).bind(await sha256Hex(anahtar), simdi())
    .first<{ id: string; kid: string; kullanici_adi: string; ad: string; eposta: string | null }>();
  if (!b) throw new IstekHatasi(401, "baglanti", "Stüdyo bağlantısı geçersiz, süresi dolmuş ya da kaldırılmış. Panelden yeni bağlantı oluşturun.");
  await c.ortam.DB.prepare("UPDATE studyo_baglantilari SET son_kullanim = ? WHERE id = ?").bind(simdi(), b.id).run();
  const k: OturumKullanicisi = { id: b.kid, kullaniciAdi: `${b.kullanici_adi} (Stüdyo)`, ad: b.ad, eposta: b.eposta, rol: "yonetici", oturumOzet: "", ikiAdim: true };
  return { ...c, k };
}

export async function studyoTalepler(c: AcikIstek) {
  const s = await studyoIstegi(c);
  return json({ anahtarParmakIzi: await parmakIzi(c.ortam.LISANS_GENEL_ANAHTAR), talepler: await bekleyenTalepDosyalari(s) });
}
export async function studyoLisans(c: AcikIstek) { return lisansKaydet(await studyoIstegi(c), true); }
export async function studyoIptaller(c: AcikIstek) {
  const s = await studyoIstegi(c), d = await iptalDurumu(s.ortam.DB);
  return json({ anahtarParmakIzi: await parmakIzi(c.ortam.LISANS_GENEL_ANAHTAR), liste: d.liste, bekleyen: d.bekleyen.map((x) => ({ lisansId: x.id, unvan: x.unvan, firmaId: x.firma_id, neden: x.iptal_nedeni })) });
}
export async function studyoIptalListesi(c: AcikIstek) { return iptalListesiKaydet(await studyoIstegi(c)); }
