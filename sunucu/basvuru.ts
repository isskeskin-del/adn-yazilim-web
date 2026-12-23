// Web sitesi formlarından gelen başvurular: önce D1'e kaydedilir, sonra (yapılandırılmışsa) bildirim gönderilir.
// Bildirim başarısız olsa da kayıt kaybolmaz; panelden yeniden denenebilir. KVKK: saklama süresi, anonimleştirme, CSV'de formül enjeksiyonu koruması.
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { Ortam } from "./tipler.ts";
import { IstekHatasi, govdeJson, ipOzeti, json, metin, simdi, yeniId } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";
import { TALEP_TURU_AD, talepDogrula, talepOzeti, type TalepGirdisi } from "../src/lib/talep.ts";
import { baglantiEpostala, baglantiOlustur, epostaYapilandirildi } from "./demo-baglanti.ts";

export const KVKK_METIN_SURUMU = "2026-12-22";
export const BASVURU_DURUMLARI = ["yeni", "inceleniyor", "geri-donus-bekleniyor", "tamamlandi", "arsiv"] as const;
const TEKLIF_KONUSU = "Fiyat teklifi";
const FORM_SINIRI = 5, FORM_PENCERE_MS = 10 * 60_000;

async function turnstileDogrula(gizli: string, belirtec: unknown, ip: string) {
  if (typeof belirtec !== "string" || !belirtec || belirtec.length > 2048) return false;
  const f = new FormData();
  f.append("secret", gizli); f.append("response", belirtec); if (ip) f.append("remoteip", ip);
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: f });
  return ((await r.json().catch(() => ({}))) as { success?: boolean }).success === true;
}

/** Bildirim: webhook ya da Resend. Sonuç başvuru satırına yazılır; kişisel veri günlüğe yazılmaz. */
export async function bildirimGonder(ortam: Ortam, id: string, v: TalepGirdisi, zaman: Date): Promise<string> {
  const konu = `[adnyazilim.com] ${TALEP_TURU_AD[v.tur]} — ${v.ad}`;
  const metinOzet = talepOzeti(v, zaman) + `\nPanel: /admin/basvurular/detay/?id=${id}\n`;
  let durum = "gonderildi", hata: string | null = null;
  try {
    if (ortam.TALEP_WEBHOOK_URL) {
      const r = await fetch(ortam.TALEP_WEBHOOK_URL, {
        method: "POST",
        headers: { "content-type": "application/json", ...(ortam.TALEP_WEBHOOK_ANAHTAR ? { authorization: `Bearer ${ortam.TALEP_WEBHOOK_ANAHTAR}` } : {}) },
        body: JSON.stringify({ konu, metin: metinOzet, basvuruId: id, talep: v }),
      });
      if (!r.ok) throw new Error(`webhook ${r.status}`);
    } else if (ortam.RESEND_API_KEY && ortam.TALEP_ALICI && ortam.TALEP_GONDEREN) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${ortam.RESEND_API_KEY}` },
        body: JSON.stringify({ from: ortam.TALEP_GONDEREN, to: [ortam.TALEP_ALICI], reply_to: v.eposta, subject: konu, text: metinOzet }),
      });
      if (!r.ok) throw new Error(`eposta ${r.status}`);
    } else durum = "yapilandirilmamis";
  } catch (e) {
    durum = "basarisiz"; hata = e instanceof Error ? e.message.slice(0, 120) : "bilinmiyor";
    console.error(`[bildirim] başvuru ${id.slice(0, 8)}: ${hata}`);
  }
  await ortam.DB.prepare("UPDATE basvurular SET bildirim_durumu = ?, bildirim_hata = ? WHERE id = ?").bind(durum, hata, id).run();
  return durum;
}

/** POST /api/talep (herkese açık). */
export async function basvuruAl(c: AcikIstek) {
  const { istek, ortam } = c;
  const izinli = [new URL(istek.url).origin, ...(ortam.IZINLI_KOKENLER || "").split(",").map((s) => s.trim()).filter(Boolean)];
  const origin = istek.headers.get("origin");
  if (!origin || !izinli.includes(origin)) return json({ hata: "koken" }, 403);
  if (istek.headers.get("x-adn-talep") !== "1") return json({ hata: "baslik" }, 403);
  if (!(istek.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) return json({ hata: "tur" }, 415);
  const ham = await istek.text();
  if (ham.length > 16 * 1024) return json({ hata: "boyut" }, 413);
  let govde: unknown;
  try { govde = JSON.parse(ham); } catch { return json({ hata: "json" }, 400); }

  // Hız sınırı D1'de tutulur (sunucusuz örnekler arasında paylaşılır). Ham IP saklanmaz.
  const ip = await ipOzeti(istek, ortam.IP_TUZU);
  const esik = new Date(Date.now() - FORM_PENCERE_MS).toISOString();
  const sayi = (await ortam.DB.prepare("SELECT COUNT(*) AS n FROM form_sayaclari WHERE anahtar = ? AND zaman > ?").bind(`talep:${ip}`, esik).first<{ n: number }>())?.n ?? 0;
  if (sayi >= FORM_SINIRI) return json({ hata: "cok-fazla", mesaj: "Kısa sürede çok fazla talep gönderildi. Lütfen biraz sonra tekrar deneyin." }, 429);
  await ortam.DB.batch([
    ortam.DB.prepare("INSERT INTO form_sayaclari (anahtar, zaman) VALUES (?, ?)").bind(`talep:${ip}`, simdi()),
    ortam.DB.prepare("DELETE FROM form_sayaclari WHERE zaman < ?").bind(new Date(Date.now() - 86_400_000).toISOString()),
  ]);

  const sonuc = talepDogrula(govde);
  if (!sonuc.gecerli) return json({ hata: "dogrulama", alanlar: sonuc.hatalar }, 422);
  if (sonuc.bot) return json({ tamam: true }); // botlara başarı görünür; kaydedilmez
  if (ortam.TURNSTILE_SECRET) {
    const ok = await turnstileDogrula(ortam.TURNSTILE_SECRET, (govde as Record<string, unknown>)["cf-turnstile-response"], istek.headers.get("cf-connecting-ip") || "");
    if (!ok) return json({ hata: "dogrulama-testi", mesaj: "Güvenlik doğrulaması başarısız oldu. Sayfayı yenileyip tekrar deneyin." }, 403);
  }

  const v = sonuc.veri, id = yeniId(), z = new Date();
  const ek = { hizmet: v.hizmet, zaman: v.zaman, mevcutSistem: v.mevcutSistem, sektor: v.sektor, kullanici: v.kullanici, paket: v.paket };
  // Fiyat teklifi tabloda "genel" kategorisiyle, sabit konu önekiyle tutulur (kategori CHECK kısıtı için şema geçişi gerekmesin).
  const kategori = v.tur === "teklif" ? "genel" : v.tur;
  const konu = v.tur === "teklif" ? `${TEKLIF_KONUSU}: ${v.paket}` : v.konu ?? null;
  // 1) Kayıt (asıl teslim). Başarısız olursa kullanıcıya hata döner; sessiz kayıp yok.
  await ortam.DB.prepare(`INSERT INTO basvurular (id, kategori, durum, ad, sirket, eposta, telefon, konu, mesaj, ek, kvkk_onay, kvkk_metin_surumu, pazarlama_izni, kaynak_sayfa, ip_ozet, olusturma, guncelleme)
      VALUES (?, ?, 'yeni', ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)`)
    .bind(id, kategori, v.ad, v.sirket ?? null, v.eposta, v.telefon ?? null, konu, v.mesaj || null, JSON.stringify(ek), KVKK_METIN_SURUMU, v.pazarlama ? 1 : 0, v.kaynakSayfa ?? null, ip, z.toISOString(), z.toISOString()).run();
  // 2) Bildirim yanıtı geciktirmesin: arka planda.
  c.ctx.waitUntil(bildirimGonder(ortam, id, v, z));
  // 3) Demo talebi: yayında güncel demo varsa kişiye özel, süreli indirme bağlantısı hemen verilir (ve yapılandırılmışsa e-postalanır).
  if (v.tur === "demo") {
    const b = await baglantiOlustur(ortam, id, "form", new URL(istek.url).origin);
    if (b) {
      if (epostaYapilandirildi(ortam)) c.ctx.waitUntil(baglantiEpostala(ortam, b, { ad: v.ad, eposta: v.eposta }));
      return json({ tamam: true, demo: { url: b.url, sonGecerlilik: b.sonGecerlilik, azamiIndirme: b.azamiIndirme, surum: b.surum, dosyaAdi: b.dosyaAdi, boyut: b.boyut, sha256: b.sha256, eposta: epostaYapilandirildi(ortam) } });
    }
  }
  return json({ tamam: true });
}

// ---------- Yönetim ----------
type Satir = Record<string, unknown> & { id: string; ek: string | null };

export async function basvuruListe(c: YonetimIstegi) {
  const q = c.url.searchParams;
  const kosul: string[] = [], deg: unknown[] = [];
  const durum = q.get("durum"), kategori = q.get("kategori"), ara = (q.get("ara") || "").slice(0, 80);
  if (durum === "acik") kosul.push("durum IN ('yeni','inceleniyor','geri-donus-bekleniyor')");
  else if (durum && (BASVURU_DURUMLARI as readonly string[]).includes(durum)) { kosul.push("durum = ?"); deg.push(durum); }
  else kosul.push("durum <> 'arsiv'");
  if (kategori === "teklif") { kosul.push("konu LIKE ?"); deg.push(`${TEKLIF_KONUSU}:%`); }
  else if (kategori && Object.keys(TALEP_TURU_AD).includes(kategori)) { kosul.push("kategori = ?"); deg.push(kategori); }
  if (ara) { kosul.push("(ad LIKE ? OR eposta LIKE ? OR sirket LIKE ? OR konu LIKE ?)"); deg.push(...Array(4).fill(`%${ara}%`)); }
  const sayfa = Math.max(1, Number(q.get("sayfa")) || 1), boyut = 50;
  const nerede = kosul.length ? `WHERE ${kosul.join(" AND ")}` : "";
  const [liste, toplam] = await c.ortam.DB.batch([
    c.ortam.DB.prepare(`SELECT id, kategori, durum, ad, sirket, eposta, konu, olusturma, guncelleme, bildirim_durumu, anonimlestirme FROM basvurular ${nerede} ORDER BY olusturma DESC LIMIT ${boyut} OFFSET ${(sayfa - 1) * boyut}`).bind(...deg),
    c.ortam.DB.prepare(`SELECT COUNT(*) AS n FROM basvurular ${nerede}`).bind(...deg),
  ]);
  return json({ basvurular: liste!.results, toplam: (toplam!.results[0] as { n: number }).n, sayfa, boyut });
}

export async function basvuruGetir(c: YonetimIstegi) {
  const b = await c.ortam.DB.prepare("SELECT * FROM basvurular WHERE id = ?").bind(c.p.id).first<Satir>();
  if (!b) throw new IstekHatasi(404, "yok", "Başvuru bulunamadı.");
  const notlar = (await c.ortam.DB.prepare("SELECT id, metin, kullanici_adi, zaman FROM basvuru_notlari WHERE basvuru_id = ? ORDER BY id").bind(b.id).all()).results;
  await denetimYaz(c.ortam, c.istek, c.k, "basvuru.goruntule", "basvuru", b.id);
  return json({ basvuru: { ...b, ek: b.ek ? JSON.parse(b.ek) : {} }, notlar });
}

export async function basvuruDurum(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  if (typeof g.durum !== "string" || !(BASVURU_DURUMLARI as readonly string[]).includes(g.durum)) throw new IstekHatasi(422, "dogrulama", "Geçersiz durum.", { durum: "Geçersiz durum." });
  const r = await c.ortam.DB.prepare("UPDATE basvurular SET durum = ?, guncelleme = ? WHERE id = ?").bind(g.durum, simdi(), c.p.id).run();
  if (!r.meta.changes) throw new IstekHatasi(404, "yok", "Başvuru bulunamadı.");
  await denetimYaz(c.ortam, c.istek, c.k, "basvuru.durum", "basvuru", c.p.id, { durum: g.durum });
  return json({ tamam: true });
}

export async function basvuruNot(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  const not = metin(g.metin, 2000, "metin", true);
  if (!(await c.ortam.DB.prepare("SELECT 1 FROM basvurular WHERE id = ?").bind(c.p.id).first())) throw new IstekHatasi(404, "yok", "Başvuru bulunamadı.");
  await c.ortam.DB.batch([
    c.ortam.DB.prepare("INSERT INTO basvuru_notlari (basvuru_id, metin, kullanici_adi, zaman) VALUES (?,?,?,?)").bind(c.p.id, not, c.k.kullaniciAdi, simdi()),
    c.ortam.DB.prepare("UPDATE basvurular SET guncelleme = ? WHERE id = ?").bind(simdi(), c.p.id),
  ]);
  await denetimYaz(c.ortam, c.istek, c.k, "basvuru.not", "basvuru", c.p.id);
  return json({ tamam: true }, 201);
}

const ANONIM = "UPDATE basvurular SET ad = '[silindi]', sirket = NULL, eposta = '[silindi]', telefon = NULL, konu = NULL, mesaj = NULL, ek = NULL, ip_ozet = NULL, anonimlestirme = ?, guncelleme = ? WHERE id = ?";

/** KVKK silme/anonimleştirme talebi: kişisel alanlar kaldırılır; istatistik için kategori/tarih kalır. Notlar da silinir. */
export async function basvuruAnonimlestir(c: YonetimIstegi) {
  const z = simdi();
  const [r] = await c.ortam.DB.batch([
    c.ortam.DB.prepare(ANONIM).bind(z, z, c.p.id),
    c.ortam.DB.prepare("DELETE FROM basvuru_notlari WHERE basvuru_id = ?").bind(c.p.id),
    c.ortam.DB.prepare("UPDATE demo_baglantilari SET iptal = COALESCE(iptal, ?) WHERE basvuru_id = ?").bind(z, c.p.id),
  ]);
  if (!r?.meta.changes) throw new IstekHatasi(404, "yok", "Başvuru bulunamadı.");
  await denetimYaz(c.ortam, c.istek, c.k, "basvuru.anonimlestir", "basvuru", c.p.id);
  return json({ tamam: true });
}

/** Saklama süresi dolmuş başvuruları anonimleştirir (ay cinsinden, varsayılan 24). */
export async function saklamaTemizle(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  const ay = Number(g.ay ?? 24);
  if (!Number.isInteger(ay) || ay < 1 || ay > 120) throw new IstekHatasi(422, "dogrulama", "Saklama süresi 1–120 ay olmalı.", { ay: "1–120 ay." });
  const esik = new Date(Date.now() - ay * 30 * 86_400_000).toISOString();
  // Tek ifadeyle (D1 ücretsiz planda çağrı başına sorgu sayısı sınırlı): önce notlar, sonra kişisel alanlar.
  const z = simdi();
  const [, , r] = await c.ortam.DB.batch([
    c.ortam.DB.prepare("DELETE FROM basvuru_notlari WHERE basvuru_id IN (SELECT id FROM basvurular WHERE olusturma < ? AND anonimlestirme IS NULL)").bind(esik),
    c.ortam.DB.prepare("UPDATE demo_baglantilari SET iptal = COALESCE(iptal, ?) WHERE basvuru_id IN (SELECT id FROM basvurular WHERE olusturma < ? AND anonimlestirme IS NULL)").bind(z, esik),
    c.ortam.DB.prepare(ANONIM.replace("WHERE id = ?", "WHERE olusturma < ? AND anonimlestirme IS NULL")).bind(z, z, esik),
  ]);
  const ids = { length: r?.meta.changes ?? 0 };
  await denetimYaz(c.ortam, c.istek, c.k, "basvuru.saklama-temizle", "basvuru", undefined, { ay, sayi: ids.length });
  return json({ tamam: true, anonimlestirilen: ids.length });
}

export async function bildirimYeniden(c: YonetimIstegi) {
  const b = await c.ortam.DB.prepare("SELECT * FROM basvurular WHERE id = ?").bind(c.p.id).first<Satir>();
  if (!b) throw new IstekHatasi(404, "yok", "Başvuru bulunamadı.");
  if (b.anonimlestirme) throw new IstekHatasi(409, "anonim", "Anonimleştirilmiş başvuru için bildirim gönderilemez.");
  const ek = b.ek ? JSON.parse(b.ek) : {};
  const v: TalepGirdisi = { tur: b.kategori as TalepGirdisi["tur"], ad: String(b.ad), eposta: String(b.eposta), telefon: (b.telefon as string) || undefined, sirket: (b.sirket as string) || undefined,
    konu: (b.konu as string) || undefined, mesaj: (b.mesaj as string) || "", ...ek, kvkk: true, pazarlama: Boolean(b.pazarlama_izni) };
  const durum = await bildirimGonder(c.ortam, b.id, v, new Date(String(b.olusturma)));
  await denetimYaz(c.ortam, c.istek, c.k, "basvuru.bildirim-yeniden", "basvuru", b.id, { durum });
  return json({ tamam: durum === "gonderildi", durum });
}

/** CSV: Excel'de formül olarak çalışmasın diye =, +, -, @ ile başlayan hücreler kaçırılır. UTF-8 BOM ile. */
export function csvHucre(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function basvuruCsv(c: YonetimIstegi) {
  const q = c.url.searchParams, kosul: string[] = [], deg: unknown[] = [];
  const durum = q.get("durum"), kategori = q.get("kategori");
  if (durum && (BASVURU_DURUMLARI as readonly string[]).includes(durum)) { kosul.push("durum = ?"); deg.push(durum); }
  if (kategori === "teklif") { kosul.push("konu LIKE ?"); deg.push(`${TEKLIF_KONUSU}:%`); }
  else if (kategori && Object.keys(TALEP_TURU_AD).includes(kategori)) { kosul.push("kategori = ?"); deg.push(kategori); }
  const r = await c.ortam.DB.prepare(`SELECT * FROM basvurular ${kosul.length ? "WHERE " + kosul.join(" AND ") : ""} ORDER BY olusturma DESC LIMIT 5000`).bind(...deg).all<Satir>();
  const sutunlar = ["olusturma", "kategori", "durum", "ad", "sirket", "eposta", "telefon", "konu", "mesaj", "pazarlama_izni", "kvkk_metin_surumu", "kaynak_sayfa"];
  const satirlar = [sutunlar.join(";"), ...r.results.map((b) => sutunlar.map((s) => csvHucre(b[s])).join(";"))];
  await denetimYaz(c.ortam, c.istek, c.k, "basvuru.csv", "basvuru", undefined, { sayi: r.results.length, durum, kategori });
  return new Response("\uFEFF" + satirlar.join("\r\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="basvurular-${simdi().slice(0, 10)}.csv"`, "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}
