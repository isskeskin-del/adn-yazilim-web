// Medya kütüphanesi: R2'de saklanır. Görseller tarayıcıda boyutlandırılıp WebP'ye çevrilerek gelir (Workers'ta görüntü işleme yok);
// sunucu dosya imzasını (magic number), türünü ve boyutunu denetler. SVG yalnız betik/olay/dış kaynak içermiyorsa kabul edilir.
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { Ortam } from "./tipler.ts";
import { GUVENLIK_BASLIKLARI, IstekHatasi, govdeJson, json, metin, simdi, yeniId } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";

export const MEDYA_AZAMI = 10 * 1024 * 1024;
const TURLER: Record<string, { uzanti: string; imza: (b: Uint8Array) => boolean }> = {
  "image/png": { uzanti: "png", imza: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  "image/jpeg": { uzanti: "jpg", imza: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/webp": { uzanti: "webp", imza: (b) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP" },
  "image/avif": { uzanti: "avif", imza: (b) => String.fromCharCode(...b.slice(4, 8)) === "ftyp" && /avi[fs]/.test(String.fromCharCode(...b.slice(8, 12))) },
  "image/gif": { uzanti: "gif", imza: (b) => String.fromCharCode(...b.slice(0, 4)) === "GIF8" },
  "image/x-icon": { uzanti: "ico", imza: (b) => b[0] === 0 && b[1] === 0 && b[2] === 1 && b[3] === 0 },
  "image/svg+xml": { uzanti: "svg", imza: (b) => /<svg[\s>]/i.test(new TextDecoder().decode(b.slice(0, 2048))) },
  "application/pdf": { uzanti: "pdf", imza: (b) => String.fromCharCode(...b.slice(0, 5)) === "%PDF-" },
};

/** SVG güvenlik denetimi: tehlikeli bir yapı bulunursa nedenini döndürür (temizlemek yerine REDDEDİLİR). */
export function svgSorunu(svg: string): string | null {
  const s = svg.replace(/\s+/g, " ");
  const kurallar: [RegExp, string][] = [
    [/<script[\s>]/i, "betik (script) içeriyor"],
    [/\son[a-z]+\s*=/i, "olay işleyicisi (on…) içeriyor"],
    [/javascript\s*:/i, "javascript: bağlantısı içeriyor"],
    [/<foreignObject[\s>]/i, "foreignObject içeriyor"],
    [/<(iframe|embed|object|audio|video|meta|link|base|form|input)[\s>]/i, "izin verilmeyen öğe içeriyor"],
    [/<!ENTITY|<!DOCTYPE/i, "DTD/varlık tanımı içeriyor"],
    [/(xlink:)?href\s*=\s*["']\s*(?!#)[a-z]+:/i, "dış kaynağa bağlantı içeriyor"],
    [/@import|url\(\s*["']?\s*(?!#)[a-z]+:/i, "dış kaynak yükleyen stil içeriyor"],
    [/<\?xml-stylesheet/i, "dış stil sayfası içeriyor"],
  ];
  for (const [re, neden] of kurallar) if (re.test(s)) return neden;
  return null;
}

const guvenliAd = (ad: string) => ad.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase()
  .replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "dosya";

export async function medyaYukle(c: YonetimIstegi) {
  const tur = c.istek.headers.get("content-type") || "";
  if (!tur.startsWith("multipart/form-data")) throw new IstekHatasi(415, "tur", "Dosya yükleme bekleniyor.");
  const uzunluk = Number(c.istek.headers.get("content-length") || 0);
  if (uzunluk > MEDYA_AZAMI + 64 * 1024) throw new IstekHatasi(413, "buyuk", "Dosya en fazla 10 MB olabilir.");
  const form = await c.istek.formData();
  const dosya = form.get("dosya");
  if (!dosya || typeof dosya === "string") throw new IstekHatasi(422, "dogrulama", "Dosya seçin.", { dosya: "Dosya seçin." });
  const blob = dosya as File;
  if (blob.size === 0) throw new IstekHatasi(422, "dogrulama", "Dosya boş.", { dosya: "Dosya boş." });
  if (blob.size > MEDYA_AZAMI) throw new IstekHatasi(413, "buyuk", "Dosya en fazla 10 MB olabilir.");
  const mime = blob.type.toLowerCase();
  const tanim = TURLER[mime];
  if (!tanim) throw new IstekHatasi(415, "tur", "Desteklenen türler: PNG, JPEG, WebP, AVIF, GIF, ICO, SVG, PDF.", { dosya: "Desteklenmeyen dosya türü." });
  const bayt = new Uint8Array(await blob.arrayBuffer());
  if (!tanim.imza(bayt)) throw new IstekHatasi(415, "imza", "Dosya içeriği bildirilen türle uyuşmuyor.", { dosya: "Dosya içeriği türüyle uyuşmuyor." });
  if (mime === "image/svg+xml") {
    const sorun = svgSorunu(new TextDecoder().decode(bayt));
    if (sorun) throw new IstekHatasi(422, "svg", `SVG güvenli değil: ${sorun}.`, { dosya: `SVG reddedildi: ${sorun}.` });
  }
  const id = yeniId(), z = simdi();
  const anahtar = `${z.slice(0, 7).replace("-", "/")}/${id.slice(0, 8)}-${guvenliAd(blob.name)}.${tanim.uzanti}`;
  const sayi = (n: FormDataEntryValue | null) => { const v = Number(n); return Number.isInteger(v) && v > 0 && v < 20000 ? v : null; };
  const alt = metin(form.get("alt") ?? "", 200, "alt"), aciklama = metin(form.get("aciklama") ?? "", 300, "aciklama");
  await c.ortam.MEDYA.put(anahtar, bayt, { httpMetadata: { contentType: mime } });
  await c.ortam.DB.prepare("INSERT INTO medya (id, anahtar, dosya_adi, tur, boyut, genislik, yukseklik, alt_metin, aciklama, yukleyen, olusturma) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
    .bind(id, anahtar, blob.name.slice(0, 120), mime, bayt.byteLength, sayi(form.get("genislik")), sayi(form.get("yukseklik")), alt, aciklama, c.k.kullaniciAdi, z).run();
  await denetimYaz(c.ortam, c.istek, c.k, "medya.yukle", "medya", id, { dosyaAdi: blob.name, tur: mime, boyut: bayt.byteLength });
  return json({ id, anahtar, url: `/medya/${anahtar}` }, 201);
}

/** Kullanım: sayfa/makale taslak+yayın içerikleri ve ayarlar içinde kimlik geçiyor mu. */
async function kullanimlar(ortam: Ortam, id: string) {
  const desen = `%${id}%`;
  const [s, m, a] = await ortam.DB.batch([
    ortam.DB.prepare("SELECT id, yol AS ad, 'sayfa' AS tur FROM sayfalar WHERE silindi IS NULL AND (taslak LIKE ? OR yayindaki LIKE ?)").bind(desen, desen),
    ortam.DB.prepare("SELECT id, slug AS ad, 'makale' AS tur FROM makaleler WHERE silindi IS NULL AND (taslak LIKE ? OR yayindaki LIKE ?)").bind(desen, desen),
    ortam.DB.prepare("SELECT anahtar AS id, anahtar AS ad, 'ayar' AS tur FROM ayarlar WHERE taslak LIKE ? OR yayindaki LIKE ?").bind(desen, desen),
  ]);
  return [...(s?.results ?? []), ...(m?.results ?? []), ...(a?.results ?? [])];
}

export async function medyaListe(c: YonetimIstegi) {
  const ara = (c.url.searchParams.get("ara") || "").slice(0, 80);
  const silinen = c.url.searchParams.get("silinen") === "1";
  const kosul = [silinen ? "silindi IS NOT NULL" : "silindi IS NULL"], deg: unknown[] = [];
  if (ara) { kosul.push("(dosya_adi LIKE ? OR alt_metin LIKE ? OR aciklama LIKE ?)"); deg.push(`%${ara}%`, `%${ara}%`, `%${ara}%`); }
  const r = await c.ortam.DB.prepare(`SELECT * FROM medya WHERE ${kosul.join(" AND ")} ORDER BY olusturma DESC LIMIT 500`).bind(...deg).all<{ id: string }>();
  let liste = r.results.map((m) => ({ ...m, url: `/medya/${(m as unknown as { anahtar: string }).anahtar}` }));
  if (c.url.searchParams.get("kullanilmayan") === "1") {
    // Tek sorguda tüm içerik metni alınır, kimlikler bellekte aranır (dosya başına sorgu yerine).
    const tum = await c.ortam.DB.batch([
      c.ortam.DB.prepare("SELECT taslak || COALESCE(yayindaki,'') AS t FROM sayfalar WHERE silindi IS NULL"),
      c.ortam.DB.prepare("SELECT taslak || COALESCE(yayindaki,'') AS t FROM makaleler WHERE silindi IS NULL"),
      c.ortam.DB.prepare("SELECT taslak || COALESCE(yayindaki,'') AS t FROM ayarlar"),
    ]);
    const metinler = tum.flatMap((x) => x.results.map((y) => String((y as { t: string }).t))).join("\n");
    liste = liste.filter((m) => !metinler.includes(m.id));
  }
  return json({ medya: liste });
}

export async function medyaGetir(c: YonetimIstegi) {
  const m = await c.ortam.DB.prepare("SELECT * FROM medya WHERE id = ?").bind(c.p.id).first<{ anahtar: string }>();
  if (!m) throw new IstekHatasi(404, "yok", "Dosya bulunamadı.");
  return json({ medya: { ...m, url: `/medya/${m.anahtar}` }, kullanim: await kullanimlar(c.ortam, c.p.id!) });
}

export async function medyaGuncelle(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  const dosyaAdi = metin(g.dosyaAdi, 120, "dosyaAdi", true), alt = metin(g.alt, 200, "alt"), aciklama = metin(g.aciklama, 300, "aciklama");
  const r = await c.ortam.DB.prepare("UPDATE medya SET dosya_adi = ?, alt_metin = ?, aciklama = ? WHERE id = ? AND silindi IS NULL").bind(dosyaAdi, alt, aciklama, c.p.id).run();
  if (!r.meta.changes) throw new IstekHatasi(404, "yok", "Dosya bulunamadı.");
  await denetimYaz(c.ortam, c.istek, c.k, "medya.guncelle", "medya", c.p.id, { dosyaAdi });
  return json({ tamam: true });
}

/** Silme iki aşamalı: önce çöp kutusu (geri alınabilir), sonra kalıcı (R2'den kaldırılır). Kullanımdaki dosya silinmez. */
export async function medyaSil(c: YonetimIstegi) {
  const m = await c.ortam.DB.prepare("SELECT * FROM medya WHERE id = ?").bind(c.p.id).first<{ id: string; anahtar: string; silindi: string | null; dosya_adi: string }>();
  if (!m) throw new IstekHatasi(404, "yok", "Dosya bulunamadı.");
  const kalici = c.url.searchParams.get("kalici") === "1";
  if (!m.silindi) {
    const k = await kullanimlar(c.ortam, m.id);
    if (k.length) throw new IstekHatasi(409, "kullanimda", `Bu dosya ${k.length} yerde kullanılıyor; önce oradan kaldırın.`, { kullanim: k.map((x) => `${(x as { tur: string }).tur}: ${(x as { ad: string }).ad}`).join(", ") });
    if (kalici) throw new IstekHatasi(409, "once-cop", "Kalıcı silmeden önce dosyayı çöp kutusuna taşıyın.");
    await c.ortam.DB.prepare("UPDATE medya SET silindi = ? WHERE id = ?").bind(simdi(), m.id).run();
    await denetimYaz(c.ortam, c.istek, c.k, "medya.cop", "medya", m.id, { dosyaAdi: m.dosya_adi });
    return json({ tamam: true });
  }
  if (!kalici) throw new IstekHatasi(409, "silinmis", "Dosya zaten çöp kutusunda.");
  await c.ortam.MEDYA.delete(m.anahtar);
  await c.ortam.DB.prepare("DELETE FROM medya WHERE id = ?").bind(m.id).run();
  await denetimYaz(c.ortam, c.istek, c.k, "medya.kalici-sil", "medya", m.id, { dosyaAdi: m.dosya_adi, anahtar: m.anahtar });
  return json({ tamam: true });
}

export async function medyaGeriYukle(c: YonetimIstegi) {
  const r = await c.ortam.DB.prepare("UPDATE medya SET silindi = NULL WHERE id = ? AND silindi IS NOT NULL").bind(c.p.id).run();
  if (!r.meta.changes) throw new IstekHatasi(404, "yok", "Çöp kutusunda böyle bir dosya yok.");
  await denetimYaz(c.ortam, c.istek, c.k, "medya.geri-yukle", "medya", c.p.id);
  return json({ tamam: true });
}

/** /medya/<anahtar>: yalnız kayıtlı ve silinmemiş dosyalar sunulur. SVG ayrıca betik çalıştırmayan CSP ile gönderilir. */
export async function medyaSun(c: AcikIstek) {
  const anahtar = decodeURIComponent(c.p.yol || "");
  if (!/^[0-9]{4}\/[0-9]{2}\/[a-z0-9-]+\.[a-z0-9]+$/.test(anahtar)) return new Response("Bulunamadı", { status: 404 });
  const kayit = await c.ortam.DB.prepare("SELECT tur, dosya_adi FROM medya WHERE anahtar = ? AND silindi IS NULL").bind(anahtar).first<{ tur: string; dosya_adi: string }>();
  if (!kayit) return new Response("Bulunamadı", { status: 404 });
  const nesne = await c.ortam.MEDYA.get(anahtar);
  if (!nesne) return new Response("Bulunamadı", { status: 404 });
  const basliklar: Record<string, string> = {
    ...GUVENLIK_BASLIKLARI,
    "content-type": kayit.tur,
    "cache-control": "public, max-age=3600",
    "etag": nesne.etag,
    "content-security-policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
    "cross-origin-resource-policy": "same-origin",
  };
  if (kayit.tur === "application/pdf") basliklar["content-disposition"] = `inline; filename="${kayit.dosya_adi.replace(/[^A-Za-z0-9._-]/g, "_")}"`;
  return new Response(nesne.body, { headers: basliklar });
}
