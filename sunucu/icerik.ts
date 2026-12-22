// Sayfa, makale, kategori, etiket, yönlendirme ve ayar yönetimi; revizyon geçmişi ve çöp kutusu.
import type { YonetimIstegi } from "./baglam.ts";
import type { Ortam } from "./tipler.ts";
import { IstekHatasi, govdeJson, json, metin, simdi, yeniId } from "./yanit.ts";
import { denetimYaz, yayinDegisikligiYaz } from "./denetim.ts";
import { izinVarMi } from "./kimlik.ts";
import {
  BOS_SAYFA, DogrulamaHatasi, SLUG_DESENI, VARSAYILAN_ANA_SAYFA, VARSAYILAN_KURUMSAL, VARSAYILAN_SEO,
  anaSayfaDogrula, kurumsalDogrula, makaleIcerigiDogrula, ozelYolDogrula, sayfaIcerigiDogrula, seoGenelDogrula, slugla,
} from "../src/lib/icerik-tipleri.ts";
import { SISTEM_ONEKLERI, SISTEM_YOLLARI } from "../src/lib/sistem-sayfalari.ts";

const coz = <T>(s: unknown, v: T): T => { try { return s ? (JSON.parse(String(s)) as T) : v; } catch { return v; } };
function dogrula<T>(f: () => T): T {
  try { return f(); } catch (e) { if (e instanceof DogrulamaHatasi) throw new IstekHatasi(422, "dogrulama", e.message, e.alanlar); throw e; }
}

const REVIZYON_SAKLA = 50;
export async function revizyonYaz(ortam: Ortam, tur: string, id: string, islem: string, veri: unknown, kullaniciAdi: string) {
  await ortam.DB.batch([
    ortam.DB.prepare("INSERT INTO revizyonlar (varlik_tur, varlik_id, islem, veri, zaman, kullanici_adi) VALUES (?,?,?,?,?,?)").bind(tur, id, islem, JSON.stringify(veri), simdi(), kullaniciAdi),
    ortam.DB.prepare(`DELETE FROM revizyonlar WHERE varlik_tur = ? AND varlik_id = ? AND id NOT IN
      (SELECT id FROM revizyonlar WHERE varlik_tur = ? AND varlik_id = ? ORDER BY id DESC LIMIT ${REVIZYON_SAKLA})`).bind(tur, id, tur, id),
  ]);
}
async function revizyonlar(ortam: Ortam, tur: string, id: string) {
  return (await ortam.DB.prepare("SELECT id, islem, zaman, kullanici_adi FROM revizyonlar WHERE varlik_tur = ? AND varlik_id = ? ORDER BY id DESC LIMIT 30").bind(tur, id).all()).results;
}

/** Eşzamanlı düzenleme koruması: istemci okuduğu `surum` (guncelleme zamanı) ile kaydeder. */
function surumDenetle(gelen: unknown, mevcut: string) {
  if (typeof gelen === "string" && gelen !== mevcut) throw new IstekHatasi(409, "cakisma", "Bu kayıt siz açtıktan sonra başka biri tarafından değiştirildi. Sayfayı yenileyip değişikliklerinizi yeniden uygulayın.");
}

async function yonlendirmeEkle(ortam: Ortam, kaynak: string, hedef: string, not: string) {
  if (kaynak === hedef) return;
  await ortam.DB.batch([
    ortam.DB.prepare(`INSERT INTO yonlendirmeler (id, kaynak, hedef, kod, not_metni, otomatik, olusturma) VALUES (?,?,?,301,?,1,?)
      ON CONFLICT(kaynak) DO UPDATE SET hedef = excluded.hedef, not_metni = excluded.not_metni`).bind(yeniId(), kaynak, hedef, not, simdi()),
    // Zincirleri kısalt: eski hedefe gidenler yeni hedefe gitsin; yeni yola eskiden kalmış bir yönlendirme varsa kaldır.
    ortam.DB.prepare("UPDATE yonlendirmeler SET hedef = ? WHERE hedef = ?").bind(hedef, kaynak),
    ortam.DB.prepare("DELETE FROM yonlendirmeler WHERE kaynak = ?").bind(hedef),
  ]);
}

// ======================= SAYFALAR =======================
type SayfaSatiri = { id: string; tur: "sistem" | "ozel"; yol: string; baslik: string; durum: string; menude: number; sira: number; taslak: string; yayindaki: string | null; yayin_tarihi: string | null; olusturma: string; guncelleme: string; guncelleyen: string | null; silindi: string | null };

async function sayfaBul(ortam: Ortam, id: string): Promise<SayfaSatiri> {
  const s = await ortam.DB.prepare("SELECT * FROM sayfalar WHERE id = ?").bind(id).first<SayfaSatiri>();
  if (!s) throw new IstekHatasi(404, "yok", "Sayfa bulunamadı.");
  return s;
}

export async function sayfaListe(c: YonetimIstegi) {
  const silinen = c.url.searchParams.get("silinen") === "1";
  const durum = c.url.searchParams.get("durum");
  const kosul = [silinen ? "silindi IS NOT NULL" : "silindi IS NULL"], deg: unknown[] = [];
  if (durum && ["taslak", "yayinda", "yayindan-kaldirildi"].includes(durum)) { kosul.push("durum = ?"); deg.push(durum); }
  const r = await c.ortam.DB.prepare(`SELECT id, tur, yol, baslik, durum, menude, sira, yayin_tarihi, guncelleme, guncelleyen, silindi,
      (yayindaki IS NULL OR json_extract(taslak, '$') <> json_extract(yayindaki, '$.icerik')) AS bekleyen
      FROM sayfalar WHERE ${kosul.join(" AND ")} ORDER BY tur DESC, sira, yol`).bind(...deg).all();
  return json({ sayfalar: r.results });
}

export async function sayfaGetir(c: YonetimIstegi) {
  const s = await sayfaBul(c.ortam, c.p.id!);
  const yayin = coz<{ icerik?: unknown } | null>(s.yayindaki, null);
  return json({ sayfa: { ...s, taslak: coz(s.taslak, BOS_SAYFA), yayindaki: yayin?.icerik ?? null, surum: s.guncelleme }, revizyonlar: await revizyonlar(c.ortam, "sayfa", s.id) });
}

export async function sayfaOlustur(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  const baslik = metin(g.baslik, 160, "baslik", true);
  const yol = typeof g.yol === "string" && g.yol ? g.yol : `/${slugla(baslik)}/`;
  const hata = ozelYolDogrula(yol, [...SISTEM_YOLLARI, ...SISTEM_ONEKLERI]);
  if (hata) throw new IstekHatasi(422, "dogrulama", hata, { yol: hata });
  const id = yeniId(), z = simdi();
  try {
    await c.ortam.DB.prepare("INSERT INTO sayfalar (id, tur, yol, baslik, durum, taslak, olusturma, guncelleme, guncelleyen) VALUES (?, 'ozel', ?, ?, 'taslak', ?, ?, ?, ?)")
      .bind(id, yol, baslik, JSON.stringify(BOS_SAYFA), z, z, c.k.kullaniciAdi).run();
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu yolda başka bir sayfa var.", { yol: "Bu yol kullanılıyor." }); throw e; }
  await revizyonYaz(c.ortam, "sayfa", id, "olustur", BOS_SAYFA, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "sayfa.olustur", "sayfa", id, { yol, baslik });
  return json({ id, yol }, 201);
}

export async function sayfaKaydet(c: YonetimIstegi) {
  const s = await sayfaBul(c.ortam, c.p.id!);
  if (s.silindi) throw new IstekHatasi(409, "silinmis", "Silinmiş sayfa düzenlenemez; önce geri yükleyin.");
  const g = await govdeJson(c.istek, 1024 * 1024);
  surumDenetle(g.surum, s.guncelleme);
  const icerik = dogrula(() => sayfaIcerigiDogrula(g.icerik));
  const baslik = metin(g.baslik ?? s.baslik, 160, "baslik", true);
  let yol = s.yol;
  if (s.tur === "ozel" && typeof g.yol === "string" && g.yol !== s.yol) {
    const hata = ozelYolDogrula(g.yol, [...SISTEM_YOLLARI, ...SISTEM_ONEKLERI]);
    if (hata) throw new IstekHatasi(422, "dogrulama", hata, { yol: hata });
    yol = g.yol;
  }
  const menude = g.menude === true || g.menude === 1 ? 1 : 0;
  const sira = Number.isInteger(g.sira) ? Math.max(0, Math.min(9999, Number(g.sira))) : s.sira;
  const z = simdi();
  try {
    const g2 = await c.ortam.DB.prepare("UPDATE sayfalar SET baslik = ?, yol = ?, menude = ?, sira = ?, taslak = ?, guncelleme = ?, guncelleyen = ? WHERE id = ? AND guncelleme = ?")
      .bind(baslik, yol, menude, sira, JSON.stringify(icerik), z, c.k.kullaniciAdi, s.id, s.guncelleme).run();
    if (!g2.meta.changes) throw new IstekHatasi(409, "cakisma", "Bu kayıt siz açtıktan sonra başka biri tarafından değiştirildi. Sayfayı yenileyin.");
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu yolda başka bir sayfa var.", { yol: "Bu yol kullanılıyor." }); throw e; }
  await revizyonYaz(c.ortam, "sayfa", s.id, "kaydet", { baslik, yol, menude, sira, icerik }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "sayfa.kaydet", "sayfa", s.id, { yol });
  return json({ tamam: true, surum: z });
}

export async function sayfaYayinla(c: YonetimIstegi) {
  const s = await sayfaBul(c.ortam, c.p.id!);
  if (s.silindi) throw new IstekHatasi(409, "silinmis", "Silinmiş sayfa yayınlanamaz.");
  const icerik = dogrula(() => sayfaIcerigiDogrula(coz(s.taslak, BOS_SAYFA)));
  const onceki = coz<{ yol?: string } | null>(s.yayindaki, null);
  const z = simdi();
  await c.ortam.DB.prepare("UPDATE sayfalar SET durum = 'yayinda', yayindaki = ?, yayin_tarihi = COALESCE(yayin_tarihi, ?), guncelleme = ?, guncelleyen = ? WHERE id = ?")
    .bind(JSON.stringify({ yol: s.yol, baslik: s.baslik, icerik }), z, z, c.k.kullaniciAdi, s.id).run();
  if (onceki?.yol && onceki.yol !== s.yol) await yonlendirmeEkle(c.ortam, onceki.yol, s.yol, "Sayfa yolu değişti");
  await revizyonYaz(c.ortam, "sayfa", s.id, "yayinla", { baslik: s.baslik, yol: s.yol, menude: s.menude, sira: s.sira, icerik }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "sayfa.yayinla", "sayfa", s.id, { yol: s.yol });
  await yayinDegisikligiYaz(c.ortam, `Sayfa yayınlandı: ${s.yol}`);
  return json({ tamam: true, surum: z });
}

export async function sayfaYayindanKaldir(c: YonetimIstegi) {
  const s = await sayfaBul(c.ortam, c.p.id!);
  if (s.tur === "sistem") throw new IstekHatasi(422, "sistem", "Sistem sayfaları yayından kaldırılamaz; arama motorlarından gizlemek için SEO bölümünde “noindex” seçin.");
  const z = simdi();
  await c.ortam.DB.prepare("UPDATE sayfalar SET durum = 'yayindan-kaldirildi', guncelleme = ?, guncelleyen = ? WHERE id = ?").bind(z, c.k.kullaniciAdi, s.id).run();
  await denetimYaz(c.ortam, c.istek, c.k, "sayfa.yayindan-kaldir", "sayfa", s.id, { yol: s.yol });
  await yayinDegisikligiYaz(c.ortam, `Sayfa yayından kaldırıldı: ${s.yol}`);
  return json({ tamam: true, surum: z });
}

export async function sayfaSil(c: YonetimIstegi) {
  const s = await sayfaBul(c.ortam, c.p.id!);
  if (s.tur === "sistem") throw new IstekHatasi(422, "sistem", "Sistem sayfaları silinemez.");
  if (s.silindi) throw new IstekHatasi(409, "silinmis", "Sayfa zaten çöp kutusunda.");
  const hedef = c.url.searchParams.get("yonlendir") || "/";
  await c.ortam.DB.prepare("UPDATE sayfalar SET silindi = ?, guncelleyen = ? WHERE id = ?").bind(simdi(), c.k.kullaniciAdi, s.id).run();
  if (s.durum === "yayinda" && /^\/(?!\/)/.test(hedef)) await yonlendirmeEkle(c.ortam, s.yol, hedef, "Sayfa silindi");
  await denetimYaz(c.ortam, c.istek, c.k, "sayfa.sil", "sayfa", s.id, { yol: s.yol, yonlendirme: s.durum === "yayinda" ? hedef : null });
  if (s.durum === "yayinda") await yayinDegisikligiYaz(c.ortam, `Sayfa silindi: ${s.yol}`);
  return json({ tamam: true });
}

export async function sayfaGeriYukle(c: YonetimIstegi) {
  const s = await sayfaBul(c.ortam, c.p.id!);
  if (!s.silindi) throw new IstekHatasi(409, "silinmemis", "Sayfa çöp kutusunda değil.");
  try {
    await c.ortam.DB.prepare("UPDATE sayfalar SET silindi = NULL, durum = 'taslak', guncelleme = ?, guncelleyen = ? WHERE id = ?").bind(simdi(), c.k.kullaniciAdi, s.id).run();
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu yolda şimdi başka bir sayfa var; geri yüklemeden önce yolu boşaltın."); throw e; }
  await denetimYaz(c.ortam, c.istek, c.k, "sayfa.geri-yukle", "sayfa", s.id, { yol: s.yol });
  return json({ tamam: true });
}

export async function sayfaKaliciSil(c: YonetimIstegi) {
  if (!izinVarMi(c.k.rol, "ayar")) throw new IstekHatasi(403, "yetki", "Kalıcı silme yalnız yöneticiye açıktır.");
  const s = await sayfaBul(c.ortam, c.p.id!);
  if (!s.silindi) throw new IstekHatasi(409, "silinmemis", "Kalıcı silmeden önce sayfayı çöp kutusuna taşıyın.");
  await c.ortam.DB.batch([
    c.ortam.DB.prepare("DELETE FROM sayfalar WHERE id = ?").bind(s.id),
    c.ortam.DB.prepare("DELETE FROM revizyonlar WHERE varlik_tur = 'sayfa' AND varlik_id = ?").bind(s.id),
  ]);
  await denetimYaz(c.ortam, c.istek, c.k, "sayfa.kalici-sil", "sayfa", s.id, { yol: s.yol, baslik: s.baslik });
  return json({ tamam: true });
}

// ======================= MAKALELER =======================
type MakaleSatiri = { id: string; slug: string; baslik: string; durum: string; kategori_id: string | null; taslak: string; yayindaki: string | null; yayin_tarihi: string | null; olusturma: string; guncelleme: string; guncelleyen: string | null; silindi: string | null };
const BOS_MAKALE = { aciklama: "", govde: "", yazar: "ADN Yazılım", etiketler: [], ilgili: [], seo: {} };
const makaleYolu = (slug: string) => `/kaynaklar/${slug}/`;
const AYRILMIS_MAKALE_SLUG = ["sozluk", "kategori"];

async function makaleBul(ortam: Ortam, id: string): Promise<MakaleSatiri> {
  const m = await ortam.DB.prepare("SELECT * FROM makaleler WHERE id = ?").bind(id).first<MakaleSatiri>();
  if (!m) throw new IstekHatasi(404, "yok", "Makale bulunamadı.");
  return m;
}
function slugDenetle(slug: unknown): string {
  if (typeof slug !== "string" || !SLUG_DESENI.test(slug) || slug.length > 90) throw new IstekHatasi(422, "dogrulama", "Adres (slug) küçük harf, rakam ve tire içerebilir.", { slug: "Geçersiz adres." });
  if (AYRILMIS_MAKALE_SLUG.includes(slug)) throw new IstekHatasi(422, "dogrulama", "Bu adres sistem tarafından kullanılıyor.", { slug: "Ayrılmış adres." });
  return slug;
}

export async function makaleListe(c: YonetimIstegi) {
  const silinen = c.url.searchParams.get("silinen") === "1";
  const r = await c.ortam.DB.prepare(`SELECT m.id, m.slug, m.baslik, m.durum, m.yayin_tarihi, m.guncelleme, m.guncelleyen, m.silindi, k.ad AS kategori
      FROM makaleler m LEFT JOIN kategoriler k ON k.id = m.kategori_id WHERE ${silinen ? "m.silindi IS NOT NULL" : "m.silindi IS NULL"} ORDER BY m.guncelleme DESC`).all();
  return json({ makaleler: r.results });
}

export async function makaleGetir(c: YonetimIstegi) {
  const m = await makaleBul(c.ortam, c.p.id!);
  const yayin = coz<{ icerik?: unknown } | null>(m.yayindaki, null);
  return json({ makale: { ...m, taslak: coz(m.taslak, BOS_MAKALE), yayindaki: yayin?.icerik ?? null, surum: m.guncelleme }, revizyonlar: await revizyonlar(c.ortam, "makale", m.id) });
}

export async function makaleOlustur(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  const baslik = metin(g.baslik, 160, "baslik", true);
  const slug = slugDenetle(typeof g.slug === "string" && g.slug ? g.slug : slugla(baslik));
  const id = yeniId(), z = simdi();
  try {
    await c.ortam.DB.prepare("INSERT INTO makaleler (id, slug, baslik, durum, taslak, olusturma, guncelleme, guncelleyen) VALUES (?,?,?, 'taslak', ?, ?, ?, ?)")
      .bind(id, slug, baslik, JSON.stringify(BOS_MAKALE), z, z, c.k.kullaniciAdi).run();
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu adreste başka bir makale var.", { slug: "Bu adres kullanılıyor." }); throw e; }
  await revizyonYaz(c.ortam, "makale", id, "olustur", BOS_MAKALE, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "makale.olustur", "makale", id, { slug, baslik });
  return json({ id, slug }, 201);
}

export async function makaleKaydet(c: YonetimIstegi) {
  const m = await makaleBul(c.ortam, c.p.id!);
  if (m.silindi) throw new IstekHatasi(409, "silinmis", "Silinmiş makale düzenlenemez; önce geri yükleyin.");
  const g = await govdeJson(c.istek, 1024 * 1024);
  surumDenetle(g.surum, m.guncelleme);
  const icerik = dogrula(() => makaleIcerigiDogrula(g.icerik));
  const baslik = metin(g.baslik ?? m.baslik, 160, "baslik", true);
  const slug = g.slug === undefined ? m.slug : slugDenetle(g.slug);
  let kategori: string | null = null;
  if (typeof g.kategoriId === "string" && g.kategoriId) {
    if (!(await c.ortam.DB.prepare("SELECT 1 FROM kategoriler WHERE id = ?").bind(g.kategoriId).first())) throw new IstekHatasi(422, "dogrulama", "Kategori bulunamadı.", { kategoriId: "Geçersiz kategori." });
    kategori = g.kategoriId;
  }
  const z = simdi();
  try {
    const g2 = await c.ortam.DB.prepare("UPDATE makaleler SET baslik = ?, slug = ?, kategori_id = ?, taslak = ?, guncelleme = ?, guncelleyen = ? WHERE id = ? AND guncelleme = ?")
      .bind(baslik, slug, kategori, JSON.stringify(icerik), z, c.k.kullaniciAdi, m.id, m.guncelleme).run();
    if (!g2.meta.changes) throw new IstekHatasi(409, "cakisma", "Bu kayıt siz açtıktan sonra başka biri tarafından değiştirildi. Sayfayı yenileyin.");
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu adreste başka bir makale var.", { slug: "Bu adres kullanılıyor." }); throw e; }
  await revizyonYaz(c.ortam, "makale", m.id, "kaydet", { baslik, slug, kategoriId: kategori, icerik }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "makale.kaydet", "makale", m.id, { slug });
  return json({ tamam: true, surum: z });
}

export async function makaleYayinla(c: YonetimIstegi) {
  const m = await makaleBul(c.ortam, c.p.id!);
  if (m.silindi) throw new IstekHatasi(409, "silinmis", "Silinmiş makale yayınlanamaz.");
  const icerik = dogrula(() => makaleIcerigiDogrula(coz(m.taslak, BOS_MAKALE)));
  const onceki = coz<{ slug?: string } | null>(m.yayindaki, null);
  const z = simdi();
  await c.ortam.DB.prepare("UPDATE makaleler SET durum = 'yayinda', yayindaki = ?, yayin_tarihi = COALESCE(yayin_tarihi, ?), guncelleme = ?, guncelleyen = ? WHERE id = ?")
    .bind(JSON.stringify({ slug: m.slug, baslik: m.baslik, kategoriId: m.kategori_id, icerik, guncelleme: z }), z, z, c.k.kullaniciAdi, m.id).run();
  if (onceki?.slug && onceki.slug !== m.slug) await yonlendirmeEkle(c.ortam, makaleYolu(onceki.slug), makaleYolu(m.slug), "Makale adresi değişti");
  await revizyonYaz(c.ortam, "makale", m.id, "yayinla", { baslik: m.baslik, slug: m.slug, kategoriId: m.kategori_id, icerik }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "makale.yayinla", "makale", m.id, { slug: m.slug });
  await yayinDegisikligiYaz(c.ortam, `Makale yayınlandı: ${m.slug}`);
  return json({ tamam: true, surum: z });
}

export async function makaleYayindanKaldir(c: YonetimIstegi) {
  const m = await makaleBul(c.ortam, c.p.id!);
  const z = simdi();
  await c.ortam.DB.prepare("UPDATE makaleler SET durum = 'yayindan-kaldirildi', guncelleme = ?, guncelleyen = ? WHERE id = ?").bind(z, c.k.kullaniciAdi, m.id).run();
  await denetimYaz(c.ortam, c.istek, c.k, "makale.yayindan-kaldir", "makale", m.id, { slug: m.slug });
  await yayinDegisikligiYaz(c.ortam, `Makale yayından kaldırıldı: ${m.slug}`);
  return json({ tamam: true, surum: z });
}

export async function makaleSil(c: YonetimIstegi) {
  const m = await makaleBul(c.ortam, c.p.id!);
  if (m.silindi) throw new IstekHatasi(409, "silinmis", "Makale zaten çöp kutusunda.");
  const hedef = c.url.searchParams.get("yonlendir") || "/kaynaklar/";
  await c.ortam.DB.prepare("UPDATE makaleler SET silindi = ?, guncelleyen = ? WHERE id = ?").bind(simdi(), c.k.kullaniciAdi, m.id).run();
  if (m.durum === "yayinda" && /^\/(?!\/)/.test(hedef)) await yonlendirmeEkle(c.ortam, makaleYolu(m.slug), hedef, "Makale silindi");
  await denetimYaz(c.ortam, c.istek, c.k, "makale.sil", "makale", m.id, { slug: m.slug });
  if (m.durum === "yayinda") await yayinDegisikligiYaz(c.ortam, `Makale silindi: ${m.slug}`);
  return json({ tamam: true });
}

export async function makaleGeriYukle(c: YonetimIstegi) {
  const m = await makaleBul(c.ortam, c.p.id!);
  if (!m.silindi) throw new IstekHatasi(409, "silinmemis", "Makale çöp kutusunda değil.");
  try {
    await c.ortam.DB.prepare("UPDATE makaleler SET silindi = NULL, durum = 'taslak', guncelleme = ?, guncelleyen = ? WHERE id = ?").bind(simdi(), c.k.kullaniciAdi, m.id).run();
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu adreste şimdi başka bir makale var."); throw e; }
  await denetimYaz(c.ortam, c.istek, c.k, "makale.geri-yukle", "makale", m.id, { slug: m.slug });
  return json({ tamam: true });
}

export async function makaleKaliciSil(c: YonetimIstegi) {
  if (!izinVarMi(c.k.rol, "ayar")) throw new IstekHatasi(403, "yetki", "Kalıcı silme yalnız yöneticiye açıktır.");
  const m = await makaleBul(c.ortam, c.p.id!);
  if (!m.silindi) throw new IstekHatasi(409, "silinmemis", "Kalıcı silmeden önce makaleyi çöp kutusuna taşıyın.");
  await c.ortam.DB.batch([
    c.ortam.DB.prepare("DELETE FROM makaleler WHERE id = ?").bind(m.id),
    c.ortam.DB.prepare("DELETE FROM revizyonlar WHERE varlik_tur = 'makale' AND varlik_id = ?").bind(m.id),
  ]);
  await denetimYaz(c.ortam, c.istek, c.k, "makale.kalici-sil", "makale", m.id, { slug: m.slug, baslik: m.baslik });
  return json({ tamam: true });
}

/** Geçmişten geri al: revizyondaki içerik taslağa yazılır (yayına alınmaz). */
export async function revizyonGeriAl(c: YonetimIstegi) {
  const tur = c.p.tur === "makale" ? "makale" : "sayfa";
  const rev = await c.ortam.DB.prepare("SELECT veri FROM revizyonlar WHERE id = ? AND varlik_tur = ? AND varlik_id = ?").bind(Number(c.p.rid), tur, c.p.id).first<{ veri: string }>();
  if (!rev) throw new IstekHatasi(404, "yok", "Revizyon bulunamadı.");
  const v = coz<Record<string, unknown>>(rev.veri, {});
  const z = simdi();
  if (tur === "sayfa") {
    const icerik = dogrula(() => sayfaIcerigiDogrula(v.icerik ?? v));
    await c.ortam.DB.prepare("UPDATE sayfalar SET taslak = ?, guncelleme = ?, guncelleyen = ? WHERE id = ?").bind(JSON.stringify(icerik), z, c.k.kullaniciAdi, c.p.id).run();
    await revizyonYaz(c.ortam, "sayfa", c.p.id!, "geri-al", { ...v, icerik }, c.k.kullaniciAdi);
  } else {
    const icerik = dogrula(() => makaleIcerigiDogrula(v.icerik ?? v));
    await c.ortam.DB.prepare("UPDATE makaleler SET taslak = ?, guncelleme = ?, guncelleyen = ? WHERE id = ?").bind(JSON.stringify(icerik), z, c.k.kullaniciAdi, c.p.id).run();
    await revizyonYaz(c.ortam, "makale", c.p.id!, "geri-al", { ...v, icerik }, c.k.kullaniciAdi);
  }
  await denetimYaz(c.ortam, c.istek, c.k, `${tur}.geri-al`, tur, c.p.id, { revizyon: Number(c.p.rid) });
  return json({ tamam: true, surum: z });
}

export async function revizyonGetir(c: YonetimIstegi) {
  const rev = await c.ortam.DB.prepare("SELECT id, islem, zaman, kullanici_adi, veri FROM revizyonlar WHERE id = ? AND varlik_tur = ? AND varlik_id = ?")
    .bind(Number(c.p.rid), c.p.tur === "makale" ? "makale" : "sayfa", c.p.id).first<{ veri: string }>();
  if (!rev) throw new IstekHatasi(404, "yok", "Revizyon bulunamadı.");
  return json({ revizyon: { ...rev, veri: coz(rev.veri, {}) } });
}

// ======================= KATEGORİ / ETİKET =======================
export async function kategoriListe(c: YonetimIstegi) {
  const k = await c.ortam.DB.prepare(`SELECT k.*, (SELECT COUNT(*) FROM makaleler m WHERE m.kategori_id = k.id AND m.silindi IS NULL) AS makale_sayisi FROM kategoriler k ORDER BY sira, ad`).all();
  const e = await c.ortam.DB.prepare(`SELECT e.*, (SELECT COUNT(*) FROM makaleler m WHERE m.silindi IS NULL AND m.taslak LIKE '%' || e.id || '%') AS makale_sayisi FROM etiketler e ORDER BY ad`).all();
  return json({ kategoriler: k.results, etiketler: e.results });
}

export async function taksonomiKaydet(c: YonetimIstegi) {
  const tablo = c.p.tur === "etiket" ? "etiketler" : "kategoriler";
  const g = await govdeJson(c.istek);
  const ad = metin(g.ad, 60, "ad", true);
  const slug = typeof g.slug === "string" && g.slug ? g.slug : slugla(ad);
  if (!SLUG_DESENI.test(slug)) throw new IstekHatasi(422, "dogrulama", "Geçersiz adres.", { slug: "Geçersiz adres." });
  const aciklama = tablo === "kategoriler" ? metin(g.aciklama, 300, "aciklama") : "";
  const id = c.p.id || yeniId();
  try {
    if (tablo === "kategoriler") {
      await c.ortam.DB.prepare(`INSERT INTO kategoriler (id, slug, ad, aciklama, sira) VALUES (?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, ad = excluded.ad, aciklama = excluded.aciklama, sira = excluded.sira`)
        .bind(id, slug, ad, aciklama, Number.isInteger(g.sira) ? g.sira : 100).run();
    } else {
      await c.ortam.DB.prepare("INSERT INTO etiketler (id, slug, ad) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET slug = excluded.slug, ad = excluded.ad").bind(id, slug, ad).run();
    }
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu adres zaten kullanılıyor.", { slug: "Kullanılıyor." }); throw e; }
  await denetimYaz(c.ortam, c.istek, c.k, `${tablo}.kaydet`, tablo, id, { ad, slug });
  await yayinDegisikligiYaz(c.ortam, `${tablo === "kategoriler" ? "Kategori" : "Etiket"} güncellendi: ${ad}`);
  return json({ id }, c.p.id ? 200 : 201);
}

export async function taksonomiSil(c: YonetimIstegi) {
  const tablo = c.p.tur === "etiket" ? "etiketler" : "kategoriler";
  const r = await c.ortam.DB.prepare(`DELETE FROM ${tablo} WHERE id = ?`).bind(c.p.id).run();
  if (!r.meta.changes) throw new IstekHatasi(404, "yok", "Kayıt bulunamadı.");
  await denetimYaz(c.ortam, c.istek, c.k, `${tablo}.sil`, tablo, c.p.id);
  await yayinDegisikligiYaz(c.ortam, `${tablo === "kategoriler" ? "Kategori" : "Etiket"} silindi`);
  return json({ tamam: true });
}

// ======================= YÖNLENDİRMELER =======================
export async function yonlendirmeListe(c: YonetimIstegi) {
  return json({ yonlendirmeler: (await c.ortam.DB.prepare("SELECT * FROM yonlendirmeler ORDER BY olusturma DESC").all()).results });
}

export async function yonlendirmeKaydet(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  const kaynak = metin(g.kaynak, 300, "kaynak", true), hedef = metin(g.hedef, 300, "hedef", true);
  const h: Record<string, string> = {};
  if (!/^\/[A-Za-z0-9/_.~%-]*$/.test(kaynak)) h.kaynak = "Kaynak / ile başlayan bir yol olmalı.";
  if (!/^(\/(?!\/)[A-Za-z0-9/_.~%#?=&-]*|https:\/\/[^\s]+)$/.test(hedef)) h.hedef = "Hedef / ile başlayan yol ya da https:// adresi olmalı.";
  if (kaynak === hedef) h.hedef = "Kaynak ve hedef aynı olamaz.";
  if (/^\/(admin|api|medya|m|_next)(\/|$)/.test(kaynak)) h.kaynak = "Sistem yolları yönlendirilemez.";
  if (SISTEM_YOLLARI.includes(kaynak)) h.kaynak = "Yayında olan bir site sayfası yönlendirilemez.";
  if (Object.keys(h).length) throw new IstekHatasi(422, "dogrulama", Object.values(h)[0]!, h);
  const dongu = await c.ortam.DB.prepare("SELECT 1 FROM yonlendirmeler WHERE kaynak = ? AND hedef = ?").bind(hedef, kaynak).first();
  if (dongu) throw new IstekHatasi(422, "dogrulama", "Bu yönlendirme bir döngü oluşturur.", { hedef: "Döngü." });
  const sayi = (await c.ortam.DB.prepare("SELECT COUNT(*) AS n FROM yonlendirmeler").first<{ n: number }>())?.n ?? 0;
  if (sayi >= 1900) throw new IstekHatasi(422, "sinir", "Yönlendirme sınırına yaklaşıldı (Pages _redirects: 2.000 statik kural).");
  const kod = g.kod === 302 ? 302 : 301;
  const id = yeniId();
  await c.ortam.DB.prepare(`INSERT INTO yonlendirmeler (id, kaynak, hedef, kod, not_metni, otomatik, olusturma) VALUES (?,?,?,?,?,0,?)
    ON CONFLICT(kaynak) DO UPDATE SET hedef = excluded.hedef, kod = excluded.kod, not_metni = excluded.not_metni`).bind(id, kaynak, hedef, kod, metin(g.not, 200, "not"), simdi()).run();
  await denetimYaz(c.ortam, c.istek, c.k, "yonlendirme.kaydet", "yonlendirme", kaynak, { hedef, kod });
  await yayinDegisikligiYaz(c.ortam, `Yönlendirme: ${kaynak} → ${hedef}`);
  return json({ tamam: true }, 201);
}

export async function yonlendirmeSil(c: YonetimIstegi) {
  const r = await c.ortam.DB.prepare("DELETE FROM yonlendirmeler WHERE id = ?").bind(c.p.id).run();
  if (!r.meta.changes) throw new IstekHatasi(404, "yok", "Yönlendirme bulunamadı.");
  await denetimYaz(c.ortam, c.istek, c.k, "yonlendirme.sil", "yonlendirme", c.p.id);
  await yayinDegisikligiYaz(c.ortam, "Yönlendirme silindi");
  return json({ tamam: true });
}

// ======================= AYARLAR =======================
const AYAR_TANIM = {
  "kurumsal": { varsayilan: VARSAYILAN_KURUMSAL, dogrula: kurumsalDogrula },
  "ana-sayfa": { varsayilan: VARSAYILAN_ANA_SAYFA, dogrula: anaSayfaDogrula },
  "seo": { varsayilan: VARSAYILAN_SEO, dogrula: seoGenelDogrula },
} as const;
type AyarAnahtari = keyof typeof AYAR_TANIM;
function ayarAnahtari(a: string | undefined): AyarAnahtari {
  if (!a || !(a in AYAR_TANIM)) throw new IstekHatasi(404, "yok", "Ayar bulunamadı.");
  return a as AyarAnahtari;
}

export async function ayarGetir(c: YonetimIstegi) {
  const a = ayarAnahtari(c.p.anahtar);
  const r = await c.ortam.DB.prepare("SELECT * FROM ayarlar WHERE anahtar = ?").bind(a).first<{ taslak: string; yayindaki: string | null; guncelleme: string; guncelleyen: string }>();
  return json({ anahtar: a, taslak: coz(r?.taslak, AYAR_TANIM[a].varsayilan), yayindaki: coz(r?.yayindaki, null), surum: r?.guncelleme ?? null, guncelleyen: r?.guncelleyen ?? null, revizyonlar: await revizyonlar(c.ortam, "ayar", a) });
}

export async function ayarKaydet(c: YonetimIstegi) {
  const a = ayarAnahtari(c.p.anahtar);
  const g = await govdeJson(c.istek);
  const mevcut = await c.ortam.DB.prepare("SELECT guncelleme FROM ayarlar WHERE anahtar = ?").bind(a).first<{ guncelleme: string }>();
  if (mevcut) surumDenetle(g.surum, mevcut.guncelleme);
  const deger = dogrula(() => AYAR_TANIM[a].dogrula(g.deger));
  const z = simdi();
  await c.ortam.DB.prepare(`INSERT INTO ayarlar (anahtar, taslak, guncelleme, guncelleyen) VALUES (?,?,?,?)
    ON CONFLICT(anahtar) DO UPDATE SET taslak = excluded.taslak, guncelleme = excluded.guncelleme, guncelleyen = excluded.guncelleyen`).bind(a, JSON.stringify(deger), z, c.k.kullaniciAdi).run();
  await revizyonYaz(c.ortam, "ayar", a, "kaydet", deger, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "ayar.kaydet", "ayar", a);
  return json({ tamam: true, surum: z });
}

export async function ayarYayinla(c: YonetimIstegi) {
  const a = ayarAnahtari(c.p.anahtar);
  const r = await c.ortam.DB.prepare("SELECT taslak FROM ayarlar WHERE anahtar = ?").bind(a).first<{ taslak: string }>();
  if (!r) throw new IstekHatasi(409, "bos", "Önce ayarları kaydedin.");
  const deger = dogrula(() => AYAR_TANIM[a].dogrula(coz(r.taslak, {})));
  const z = simdi();
  await c.ortam.DB.prepare("UPDATE ayarlar SET yayindaki = ?, guncelleme = ?, guncelleyen = ? WHERE anahtar = ?").bind(JSON.stringify(deger), z, c.k.kullaniciAdi, a).run();
  await revizyonYaz(c.ortam, "ayar", a, "yayinla", deger, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "ayar.yayinla", "ayar", a);
  await yayinDegisikligiYaz(c.ortam, `Ayar yayınlandı: ${a}`);
  return json({ tamam: true, surum: z });
}
