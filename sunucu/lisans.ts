// Lisanslar bölümü: müşteriler, talepler, imzalı lisanslar. Site lisans ÜRETMEZ: talep Lisans Stüdyosu'nda imzalanır, imzası doğrulanan dosya kaydedilir.
// "İptal" panel kaydıdır; siteye bağlı ERP'ye ancak Stüdyo'da imzalanan iptal listesiyle ulaşır.
import type { YonetimIstegi } from "./baglam.ts";
import type { D1Hazir } from "./tipler.ts";
import { LISANS_PAKETLERI, SINIRSIZ_BITIS } from "../src/lib/lisans-katalogu.ts";
import { IstekHatasi, govdeJson, json, metin, simdi, yeniId } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";
import { epostaDenetle } from "./kullanicilar.ts";
import { iptalDurumu, kurulumlariOku } from "./etkinlestirme.ts";
import { belgeDogrula, belgeHatasi, birYilSonra, katalogDenetle, kimlikDenetle, parmakIzi, talepMetni, talepOku, tarihDenetle, type TalepDosyasi } from "./lisans-belge.ts";

export const YAKLASAN_GUN = 30;
const MUSTERI_DURUMLARI = ["aday", "aktif", "pasif"];
export const bugun = () => simdi().slice(0, 10);
export const gunSonra = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
export const kisaId = (on: string, n: number) => `${on}-${crypto.randomUUID().replace(/-/g, "").slice(0, n)}`;
const kucuk = (s: string) => s.toLocaleLowerCase("tr-TR");
const yok = (ne: string) => new IstekHatasi(404, "yok", `${ne} bulunamadı.`);

type Musteri = { id: string; unvan: string; durum: string };
type Lisans = { id: string; musteri_id: string; firma_id: string; unvan: string; paket_kodu: string; moduller: string; max_kullanici: number; baslangic: string; bitis: string; guncelleme_bitis: string | null; imza_zamani: string; belge: string; durum: string };
type Talep = Omit<Lisans, "imza_zamani" | "belge"> & { lisans_id: string; tur: string; deneme: number | null };

const LISANS_SUTUN = "l.id, l.musteri_id, l.firma_id, l.unvan, l.tur, l.paket_kodu, l.moduller, l.max_kullanici, l.baslangic, l.bitis, l.guncelleme_bitis, l.imza_zamani, l.durum, l.iptal_nedeni, l.olusturma";
const cozumle = (r: Record<string, unknown>[]) => r.map((x) => ({ ...x, moduller: JSON.parse(String(x.moduller)) as string[] }));

export async function musteriGetirZorunlu(c: YonetimIstegi, id: unknown): Promise<Musteri> {
  const m = await c.ortam.DB.prepare("SELECT id, unvan, durum FROM musteriler WHERE id = ?").bind(String(id ?? "")).first<Musteri>();
  if (!m) throw yok("Müşteri");
  return m;
}
export const olay = (c: YonetimIstegi, musteriId: string, lisansId: string | null, metni: string): D1Hazir =>
  c.ortam.DB.prepare("INSERT INTO lisans_olaylari (musteri_id, lisans_id, olay, kullanici_adi, zaman) VALUES (?,?,?,?,?)").bind(musteriId, lisansId, metni, c.k.kullaniciAdi, simdi());

/** Bir ERP firması tek müşteriye aittir (bir müşterinin birden çok firması olabilir). İptal edilen talep bağ kurmaz. */
export async function firmaSahibi(db: YonetimIstegi["ortam"]["DB"], firmaId: string): Promise<string | null> {
  return (await db.prepare(`SELECT musteri_id FROM lisanslar WHERE firma_id = ?1
      UNION SELECT musteri_id FROM lisans_talepleri WHERE firma_id = ?1 AND durum <> 'iptal' LIMIT 1`).bind(firmaId).first<{ musteri_id: string }>())?.musteri_id ?? null;
}
async function musteriCoz(c: YonetimIstegi, firmaId: string, istenen: unknown): Promise<Musteri> {
  const sahip = await firmaSahibi(c.ortam.DB, firmaId);
  if (sahip && istenen && sahip !== istenen) {
    const m = await musteriGetirZorunlu(c, sahip);
    throw new IstekHatasi(409, "firma", `Bu firma numarası “${m.unvan}” müşterisine kayıtlı.`);
  }
  if (!sahip && !istenen) throw new IstekHatasi(422, "musteri", "Bu firma henüz bir müşteriye bağlı değil. Önce müşteriyi açın, dosyayı müşterinin sayfasından yükleyin.");
  return musteriGetirZorunlu(c, sahip ?? istenen);
}

// ---------- Özet ----------
export async function lisansOzet(c: YonetimIstegi) {
  const s = await c.ortam.DB.prepare(`SELECT (SELECT COUNT(*) FROM musteriler WHERE durum <> 'pasif') AS musteri, (SELECT COUNT(*) FROM lisans_talepleri WHERE durum = 'bekliyor') AS bekleyen,
      COUNT(*) AS aktif, COALESCE(SUM(guncelleme_bitis BETWEEN ?1 AND ?2), 0) AS hak_yaklasan, COALESCE(SUM(guncelleme_bitis < ?1), 0) AS hak_bitti,
      COALESCE(SUM(bitis <= ?2), 0) AS sure_yaklasan FROM lisanslar WHERE durum = 'aktif'`).bind(bugun(), gunSonra(YAKLASAN_GUN)).first();
  const iptal = await iptalDurumu(c.ortam.DB), kurulum = await kurulumlariOku(c.ortam.DB);
  return json({ ozet: { ...s, iptal_bekleyen: iptal.bekleyen.length, kurulum: kurulum.length, kurulum_uyari: kurulum.filter((k) => k.uyari).length }, yaklasanGun: YAKLASAN_GUN, anahtarParmakIzi: await parmakIzi(c.ortam.LISANS_GENEL_ANAHTAR) });
}

// ---------- Müşteriler ----------
export async function musteriListe(c: YonetimIstegi) {
  const q = c.url.searchParams, kosul: string[] = [], deg: unknown[] = [];
  const ara = kucuk((q.get("ara") || "").trim().slice(0, 80)), durum = q.get("durum") || "";
  if (ara) { kosul.push("instr(m.arama, ?) > 0"); deg.push(ara); }
  if (MUSTERI_DURUMLARI.includes(durum)) { kosul.push("m.durum = ?"); deg.push(durum); }
  const r = await c.ortam.DB.prepare(`SELECT m.id, m.unvan, m.yetkili, m.eposta, m.telefon, m.sehir, m.durum, m.olusturma,
      (SELECT COUNT(*) FROM lisanslar l WHERE l.musteri_id = m.id AND l.durum = 'aktif') AS lisans_sayisi,
      (SELECT COUNT(*) FROM lisans_talepleri t WHERE t.musteri_id = m.id AND t.durum = 'bekliyor') AS bekleyen_talep
      FROM musteriler m ${kosul.length ? `WHERE ${kosul.join(" AND ")}` : ""} ORDER BY m.olusturma DESC LIMIT 500`).bind(...deg).all();
  return json({ musteriler: r.results });
}

function musteriAlanlari(g: Record<string, unknown>) {
  const durum = g.durum === undefined ? "aday" : String(g.durum);
  if (!MUSTERI_DURUMLARI.includes(durum)) throw new IstekHatasi(422, "dogrulama", "Geçersiz müşteri durumu.", { durum: "Geçersiz durum." });
  const a = {
    unvan: metin(g.unvan, 200, "unvan", true), yetkili: metin(g.yetkili, 120, "yetkili"), eposta: epostaDenetle(g.eposta) ?? "", telefon: metin(g.telefon, 40, "telefon"),
    vergiNo: metin(g.vergiNo, 11, "vergiNo"), sehir: metin(g.sehir, 60, "sehir"), notlar: metin(g.notlar, 2000, "notlar"), durum,
  };
  if (a.vergiNo && !/^\d{10,11}$/.test(a.vergiNo)) throw new IstekHatasi(422, "dogrulama", "Vergi no 10, T.C. kimlik no 11 haneli olmalı.", { vergiNo: "10 ya da 11 rakam." });
  return { ...a, arama: kucuk([a.unvan, a.yetkili, a.eposta, a.telefon, a.vergiNo, a.sehir].join(" ")) };
}

export async function musteriEkle(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 16_384), a = musteriAlanlari(g), id = yeniId(), z = simdi();
  const basvuru = g.basvuruId ? String(g.basvuruId) : null;
  if (basvuru) {
    const var_ = await c.ortam.DB.prepare("SELECT id, unvan FROM musteriler WHERE basvuru_id = ?").bind(basvuru).first<Musteri>();
    if (var_) throw new IstekHatasi(409, "kayitli", `Bu başvuru zaten “${var_.unvan}” müşterisine çevrilmiş.`);
    if (!(await c.ortam.DB.prepare("SELECT 1 FROM basvurular WHERE id = ? AND anonimlestirme IS NULL").bind(basvuru).first())) throw yok("Başvuru");
  }
  await c.ortam.DB.batch([
    c.ortam.DB.prepare(`INSERT INTO musteriler (id, unvan, yetkili, eposta, telefon, vergi_no, sehir, notlar, durum, basvuru_id, arama, olusturma, guncelleme) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(id, a.unvan, a.yetkili || null, a.eposta || null, a.telefon || null, a.vergiNo || null, a.sehir || null, a.notlar || null, a.durum, basvuru, a.arama, z, z),
    olay(c, id, null, basvuru ? "Müşteri başvurudan oluşturuldu" : "Müşteri oluşturuldu"),
  ]);
  await denetimYaz(c.ortam, c.istek, c.k, "musteri.ekle", "musteri", id);
  return json({ id }, 201);
}

export async function musteriGetir(c: YonetimIstegi) {
  const id = c.p.id!, db = c.ortam.DB;
  const [m, l, t, o, k] = await db.batch([
    db.prepare("SELECT id, unvan, yetkili, eposta, telefon, vergi_no, sehir, notlar, durum, basvuru_id, olusturma FROM musteriler WHERE id = ?").bind(id),
    db.prepare(`SELECT ${LISANS_SUTUN} FROM lisanslar l WHERE l.musteri_id = ? ORDER BY l.durum = 'aktif' DESC, l.imza_zamani DESC`).bind(id),
    db.prepare(`SELECT t.*, ${TALEP_DENEME} FROM lisans_talepleri t WHERE t.musteri_id = ? ORDER BY t.olusturma DESC LIMIT 100`).bind(id),
    db.prepare("SELECT id, lisans_id, olay, kullanici_adi, zaman FROM lisans_olaylari WHERE musteri_id = ? ORDER BY id DESC LIMIT 200").bind(id),
    db.prepare("SELECT id, ipucu, tur, firma_id, paket_kodu, max_kullanici, bitis, aciklama, olusturan, olusturma, son_kullanma, kullanildi, iptal, (SELECT gun FROM lisans_denemeleri d WHERE d.nesne_id = etkinlestirme_kodlari.id) AS deneme FROM etkinlestirme_kodlari WHERE musteri_id = ? ORDER BY olusturma DESC LIMIT 50").bind(id),
  ]);
  if (!m!.results[0]) throw yok("Müşteri");
  await denetimYaz(c.ortam, c.istek, c.k, "musteri.goruntule", "musteri", id);
  return json({ musteri: m!.results[0], lisanslar: cozumle(l!.results), talepler: cozumle(t!.results), olaylar: o!.results, kodlar: k!.results, kurulumlar: await kurulumlariOku(db, id) });
}

export async function musteriGuncelle(c: YonetimIstegi) {
  const a = musteriAlanlari(await govdeJson(c.istek, 16_384));
  await musteriGetirZorunlu(c, c.p.id);
  await c.ortam.DB.prepare(`UPDATE musteriler SET unvan = ?, yetkili = ?, eposta = ?, telefon = ?, vergi_no = ?, sehir = ?, notlar = ?, durum = ?, arama = ?, guncelleme = ? WHERE id = ?`)
    .bind(a.unvan, a.yetkili || null, a.eposta || null, a.telefon || null, a.vergiNo || null, a.sehir || null, a.notlar || null, a.durum, a.arama, simdi(), c.p.id).run();
  await denetimYaz(c.ortam, c.istek, c.k, "musteri.guncelle", "musteri", c.p.id);
  return json({ tamam: true });
}

/** Lisansı ya da talebi olan müşteri silinmez (satış kaydı); "pasif" yapılır. */
export async function musteriSil(c: YonetimIstegi) {
  await musteriGetirZorunlu(c, c.p.id);
  const r = await c.ortam.DB.prepare(`DELETE FROM musteriler WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM lisanslar WHERE musteri_id = ?1)
      AND NOT EXISTS (SELECT 1 FROM lisans_talepleri WHERE musteri_id = ?1)`).bind(c.p.id).run();
  if (!r.meta.changes) throw new IstekHatasi(409, "bagli", "Lisansı ya da talebi olan müşteri silinemez; durumunu “Pasif” yapın.");
  await denetimYaz(c.ortam, c.istek, c.k, "musteri.sil", "musteri", c.p.id);
  return json({ tamam: true });
}

// ---------- Talepler ----------
const TALEP_DENEME = "(SELECT gun FROM lisans_denemeleri d WHERE d.nesne_id = t.id) AS deneme";
export async function talepListe(c: YonetimIstegi) {
  const durum = c.url.searchParams.get("durum") === "tumu" ? "" : "WHERE t.durum = 'bekliyor'";
  const r = await c.ortam.DB.prepare(`SELECT t.*, ${TALEP_DENEME}, m.unvan AS musteri_unvan FROM lisans_talepleri t JOIN musteriler m ON m.id = t.musteri_id ${durum} ORDER BY t.olusturma DESC LIMIT 300`).all();
  return json({ talepler: cozumle(r.results) });
}

/** `ek`: talep ile aynı işlemde yazılacaklar (biri başarısız olursa hiçbiri yazılmaz). */
export async function talepYaz(c: YonetimIstegi, m: { id: string }, t: TalepDosyasi, kaynak: "panel" | "dosya", aciklama: string, ek: D1Hazir[] = []) {
  const db = c.ortam.DB, z = simdi();
  if (await db.prepare("SELECT 1 FROM lisanslar WHERE id = ?").bind(t.lisansId).first()) throw new IstekHatasi(409, "kayitli", "Bu talebin lisansı zaten imzalanıp kaydedilmiş.");
  try {
    await db.batch([
      db.prepare(`INSERT INTO lisans_talepleri (id, lisans_id, musteri_id, firma_id, unvan, tur, paket_kodu, moduller, max_kullanici, baslangic, bitis, guncelleme_bitis, kaynak, aciklama, olusturan, olusturma, guncelleme)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(t.talepId, t.lisansId, m.id, t.firmaId, t.unvan, t.tur, t.paketKodu, JSON.stringify(t.moduller), t.maxKullanici, t.baslangic, t.bitis, t.guncellemeBitis,
        kaynak, aciklama || null, c.k.kullaniciAdi, z, z),
      ...(t.denemeGun ? [db.prepare("INSERT INTO lisans_denemeleri (nesne_id, gun) VALUES (?, ?)").bind(t.talepId, t.denemeGun)] : []),
      olay(c, m.id, t.lisansId, `Lisans talebi (${t.tur}${t.denemeGun ? `, ${t.denemeGun} günlük deneme` : ""}): ${LISANS_PAKETLERI[t.paketKodu]!.ad}, ${t.maxKullanici} kullanıcı`), ...ek,
    ]);
  } catch (e) {
    if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "acik-talep", "Bu firma için bekleyen bir talep var ya da bu talep daha önce yüklenmiş.");
    throw e;
  }
  await denetimYaz(c.ortam, c.istek, c.k, "lisans-talep.ekle", "lisans-talep", t.talepId, { firma: t.firmaId, paket: t.paketKodu, kaynak });
  return json({ id: t.talepId, musteriId: m.id }, 201);
}

/** Müşterinin ERP'sinden gelen talep dosyası. */
export async function talepDosyaYukle(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 128 * 1024), t = talepOku(g.dosya);
  return talepYaz(c, await musteriCoz(c, t.firmaId, g.musteriId), t, "dosya", "");
}

/** Panelden hazırlanan talep. Tür, firmanın kayıtlı lisansından çıkarılır; kurallar ERP'dekiyle aynıdır. */
export async function talepOlustur(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 16_384);
  const firmaId = kimlikDenetle(typeof g.firmaId === "string" ? g.firmaId.trim() : "", "Firma numarası");
  if (!g.musteriId) throw new IstekHatasi(422, "musteri", "Müşteri seçilmedi.");
  const m = await musteriCoz(c, firmaId, g.musteriId);
  const paket = LISANS_PAKETLERI[String(g.paketKodu)];
  if (!paket) throw belgeHatasi("Paket seçilmedi.");
  const ekler = Array.isArray(g.ekModuller) ? g.ekModuller.map(String) : [];
  if (ekler.some((e) => !paket.ekModuller.includes(e))) throw belgeHatasi("Seçilen ek modül bu pakete satılamaz.");
  const mevcut = await c.ortam.DB.prepare("SELECT * FROM lisanslar WHERE firma_id = ? AND durum = 'aktif'").bind(firmaId).first<Lisans>();
  const baslangic = tarihDenetle(g.baslangic, "Başlangıç"), bitis = g.omurBoyu ? SINIRSIZ_BITIS : tarihDenetle(g.bitis, "Bitiş");
  if (baslangic > bugun()) throw belgeHatasi("Başlangıç bugünden sonra olamaz; ERP başlamamış lisansı etkinleştirmez.");
  if (mevcut && bitis < mevcut.bitis) throw belgeHatasi(mevcut.bitis === SINIRSIZ_BITIS ? "Mevcut lisans ömür boyu; süreli lisansa çevrilemez." : `Yeni bitiş mevcut bitişten (${mevcut.bitis}) önce olamaz.`);
  let hak = g.guncellemeBitis ? tarihDenetle(g.guncellemeBitis, "Güncelleme hakkı bitişi") : null;
  if (mevcut?.bitis === SINIRSIZ_BITIS) {   // kullanıcı/modül/paket değişikliği hakkı uzatmaz; yazılı hak kısaltılamaz
    if (hak && (!mevcut.guncelleme_bitis || hak < mevcut.guncelleme_bitis)) throw belgeHatasi("Mevcut güncelleme hakkı kısaltılamaz.");
    if (!hak && !mevcut.guncelleme_bitis) throw belgeHatasi("Bu lisansta güncelleme hakkı sınırsız; talebi ERP'den oluşturup dosyasını yükleyin.");
    hak ??= mevcut.guncelleme_bitis;
  } else if (bitis === SINIRSIZ_BITIS) hak ??= birYilSonra(mevcut ? bugun() : baslangic);
  const kullanici = Number(g.maxKullanici);
  if (!Number.isInteger(kullanici) || kullanici <= 0) throw belgeHatasi("Kullanıcı sayısı pozitif tam sayı olmalı.");
  const t: TalepDosyasi = {
    talepId: kisaId("TLP", 12), lisansId: kisaId("LIC", 16), firmaId, unvan: metin(g.unvan, 200, "unvan") || m.unvan, tur: !mevcut ? "Yeni" : mevcut.paket_kodu === g.paketKodu ? "Yenileme" : "Paket değişikliği",
    paketKodu: String(g.paketKodu), moduller: [...paket.moduller, ...new Set(ekler)].sort(), maxKullanici: kullanici, baslangic, bitis, guncellemeBitis: hak,
  };
  katalogDenetle(t, true);
  return talepYaz(c, m, t, "panel", metin(g.aciklama, 500, "aciklama"));
}

const talepGetir = async (c: YonetimIstegi) => {
  const t = await c.ortam.DB.prepare(`SELECT t.*, ${TALEP_DENEME} FROM lisans_talepleri t WHERE t.id = ?`).bind(c.p.id).first<Talep>();
  if (!t) throw yok("Talep");
  return t;
};
const dosyaYaniti = (metni: string, ad: string) => new Response(metni, {
  headers: { "content-type": "application/json; charset=utf-8", "content-disposition": `attachment; filename="${ad}.json"`, "cache-control": "no-store", "x-content-type-options": "nosniff" },
});

const talepDosyasi = (t: Talep) => talepMetni({ talepId: t.id, lisansId: t.lisans_id, firmaId: t.firma_id, unvan: t.unvan, tur: t.tur, paketKodu: t.paket_kodu, moduller: JSON.parse(t.moduller),
  maxKullanici: t.max_kullanici, baslangic: t.baslangic, bitis: t.bitis, guncellemeBitis: t.guncelleme_bitis, denemeGun: t.deneme });

/** Lisans Stüdyosu için: imza bekleyen talepler, imzaya verilecek dosya metniyle. Müşterinin iletişim bilgisi ve notları GÖNDERİLMEZ. */
export async function bekleyenTalepDosyalari(c: YonetimIstegi) {
  const r = await c.ortam.DB.prepare(`SELECT t.*, ${TALEP_DENEME}, m.unvan AS musteri_unvan FROM lisans_talepleri t JOIN musteriler m ON m.id = t.musteri_id WHERE t.durum = 'bekliyor' ORDER BY t.olusturma LIMIT 200`)
    .all<Talep & { musteri_unvan: string; kaynak: string; aciklama: string | null; olusturma: string }>();
  return r.results.map((t) => ({ lisansId: t.lisans_id, musteri: t.musteri_unvan, tur: t.deneme ? `${t.tur} (${t.deneme} günlük deneme)` : t.tur, kaynak: t.kaynak, aciklama: t.aciklama, olusturma: t.olusturma, dosya: talepDosyasi(t) }));
}

export async function talepDosyaIndir(c: YonetimIstegi) {
  const t = await talepGetir(c);
  if (t.durum !== "bekliyor") throw new IstekHatasi(409, "kapali", "Yalnız bekleyen talep imzaya gönderilir.");
  await denetimYaz(c.ortam, c.istek, c.k, "lisans-talep.indir", "lisans-talep", t.id);
  return dosyaYaniti(talepDosyasi(t), `lisans-talebi-${t.id}`);
}

export async function talepIptal(c: YonetimIstegi) {
  const t = await talepGetir(c);
  const r = await c.ortam.DB.prepare("UPDATE lisans_talepleri SET durum = 'iptal', guncelleme = ? WHERE id = ? AND durum = 'bekliyor'").bind(simdi(), t.id).run();
  if (!r.meta.changes) throw new IstekHatasi(409, "kapali", "Bu talep zaten kapanmış.");
  await olay(c, t.musteri_id, t.lisans_id, "Lisans talebi iptal edildi").run();
  await denetimYaz(c.ortam, c.istek, c.k, "lisans-talep.iptal", "lisans-talep", t.id);
  return json({ tamam: true });
}

// ---------- Lisanslar ----------
export async function lisansListe(c: YonetimIstegi) {
  const q = c.url.searchParams, kosul: string[] = [], deg: unknown[] = [], b = bugun(), son = gunSonra(YAKLASAN_GUN);
  const suzgec = q.get("suzgec") || "", ara = kucuk((q.get("ara") || "").trim().slice(0, 80));
  if (suzgec === "gecmis") kosul.push("l.durum <> 'aktif'"); else kosul.push("l.durum = 'aktif'");
  if (suzgec === "hak-yaklasan") { kosul.push("l.guncelleme_bitis BETWEEN ? AND ?"); deg.push(b, son); }
  if (suzgec === "hak-bitti") { kosul.push("l.guncelleme_bitis < ?"); deg.push(b); }
  if (suzgec === "sure-yaklasan") { kosul.push("l.bitis <= ?"); deg.push(son); }
  if (ara) { kosul.push("(instr(m.arama, ?) > 0 OR instr(lower(l.firma_id || ' ' || l.id), ?) > 0)"); deg.push(ara, ara.replace(/ı/g, "i")); }
  const r = await c.ortam.DB.prepare(`SELECT ${LISANS_SUTUN}, m.unvan AS musteri_unvan FROM lisanslar l JOIN musteriler m ON m.id = l.musteri_id WHERE ${kosul.join(" AND ")}
      ORDER BY MIN(l.bitis, COALESCE(l.guncelleme_bitis, l.bitis)), l.olusturma DESC LIMIT 500`).bind(...deg).all();
  return json({ lisanslar: cozumle(r.results) });
}

export const lisansYukle = (c: YonetimIstegi) => lisansKaydet(c, false);

/** `studyo`: istek Stüdyo bağlantısından geldi; yalnız bekleyen bir talebin lisansı yazılabilir ve yanıtı kaybolan aynı gönderim yinelenebilir. */
export async function lisansKaydet(c: YonetimIstegi, studyo: boolean) {
  const g = await govdeJson(c.istek, 128 * 1024), db = c.ortam.DB, z = simdi();
  const l = await belgeDogrula(g.dosya, c.ortam.LISANS_GENEL_ANAHTAR);
  const kayitli = await db.prepare("SELECT belge, musteri_id FROM lisanslar WHERE id = ?").bind(l.lisansId).first<{ belge: string; musteri_id: string }>();
  if (kayitli && studyo && kayitli.belge === l.metin) return json({ id: l.lisansId, talepTamamlandi: true, oncedenKayitli: true });
  if (kayitli) throw new IstekHatasi(409, "kayitli", "Bu lisans zaten kayıtlı.");
  const t = await db.prepare(`SELECT t.*, ${TALEP_DENEME} FROM lisans_talepleri t WHERE t.lisans_id = ?`).bind(l.lisansId).first<Talep>();
  if (!t && studyo) throw new IstekHatasi(409, "talep-yok", "Bu lisansın sitede bekleyen talebi yok; kaydedilmedi. Dosyayı panelden, müşterinin sayfasından yükleyin.");
  if (t) {
    if (t.durum !== "bekliyor") throw new IstekHatasi(409, "kapali", "Bu lisansın talebi iptal edilmiş; lisans kaydedilmedi.");
    if ((l.tur === "DENEME") !== Boolean(t.deneme)) throw new IstekHatasi(409, "tur", t.deneme ? "Bu talep deneme lisansı için; imzalanan dosya deneme değil. Kaydedilmedi. Lisans Stüdyosu'nu güncelleyin." : "Bu talep standart lisans için; imzalanan dosya deneme lisansı. Kaydedilmedi.");
    const hakUyar = l.guncellemeBitis === t.guncelleme_bitis || (!t.guncelleme_bitis && l.bitis === SINIRSIZ_BITIS); // eski ERP'nin hakkı yazmadığı talepte Stüdyo ilk yılı kendisi ekler
    if (l.firmaId !== t.firma_id || l.paketKodu !== t.paket_kodu || JSON.stringify(l.moduller) !== t.moduller || l.maxKullanici !== t.max_kullanici || l.baslangic !== t.baslangic || l.bitis !== t.bitis || !hakUyar)
      throw new IstekHatasi(409, "uyusmaz", "İmzalı lisans, bekleyen taleple aynı değil (firma, paket, modül, kullanıcı ya da tarih farklı). Kaydedilmedi.");
  }
  const m = await musteriCoz(c, l.firmaId, studyo ? undefined : g.musteriId);
  const mevcut = await db.prepare("SELECT id, imza_zamani FROM lisanslar WHERE firma_id = ? AND durum = 'aktif'").bind(l.firmaId).first<{ id: string; imza_zamani: string }>();
  if (mevcut && mevcut.imza_zamani > l.imzaZamani) throw new IstekHatasi(409, "eski", "Bu firmanın daha yeni imzalanmış bir lisansı kayıtlı; eski dosya kaydedilmedi.");
  try {
    await db.batch([
      db.prepare("UPDATE lisanslar SET durum = 'degistirildi', guncelleme = ? WHERE firma_id = ? AND durum = 'aktif'").bind(z, l.firmaId),
      db.prepare(`INSERT INTO lisanslar (id, musteri_id, firma_id, unvan, tur, paket_kodu, paket_surumu, moduller, max_kullanici, baslangic, bitis, guncelleme_bitis, imza_zamani, belge, yukleyen, olusturma, guncelleme)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(l.lisansId, m.id, l.firmaId, l.unvan, l.tur, l.paketKodu, l.paketSurumu, JSON.stringify(l.moduller), l.maxKullanici, l.baslangic, l.bitis,
        l.guncellemeBitis, l.imzaZamani, l.metin, c.k.kullaniciAdi, z, z),
      db.prepare("UPDATE lisans_talepleri SET durum = 'tamamlandi', guncelleme = ? WHERE lisans_id = ?").bind(z, l.lisansId),
      db.prepare("UPDATE musteriler SET durum = 'aktif', guncelleme = ? WHERE id = ? AND durum = 'aday'").bind(z, m.id),
      olay(c, m.id, l.lisansId, `İmzalı lisans kaydedildi${mevcut ? ` (${mevcut.id} yerine)` : ""}`),
    ]);
  } catch (e) {
    if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "kayitli", "Bu lisans ya da firma için aynı anda başka bir kayıt yapıldı; sayfayı yenileyin.");
    throw e;
  }
  await denetimYaz(c.ortam, c.istek, c.k, "lisans.kaydet", "lisans", l.lisansId, { firma: l.firmaId, paket: l.paketKodu });
  return json({ id: l.lisansId, musteriId: m.id, talepTamamlandi: Boolean(t) }, 201);
}

const lisansGetir = async (c: YonetimIstegi) => {
  const l = await c.ortam.DB.prepare("SELECT * FROM lisanslar WHERE id = ?").bind(c.p.id).first<Lisans>();
  if (!l) throw yok("Lisans");
  return l;
};

export async function lisansDosyaIndir(c: YonetimIstegi) {
  const l = await lisansGetir(c);
  await denetimYaz(c.ortam, c.istek, c.k, "lisans.indir", "lisans", l.id);
  return dosyaYaniti(l.belge, `lisans-${l.id}`);
}

export async function lisansIptal(c: YonetimIstegi) {
  const neden = metin((await govdeJson(c.istek, 4096)).neden, 300, "neden", true), l = await lisansGetir(c);
  const r = await c.ortam.DB.prepare("UPDATE lisanslar SET durum = 'iptal', iptal_nedeni = ?, guncelleme = ? WHERE id = ? AND durum = 'aktif'").bind(neden, simdi(), l.id).run();
  if (!r.meta.changes) throw new IstekHatasi(409, "kapali", "Yalnız geçerli lisans iptal edilir.");
  await olay(c, l.musteri_id, l.id, `Lisans iptal edildi: ${neden}`).run();
  await denetimYaz(c.ortam, c.istek, c.k, "lisans.iptal", "lisans", l.id);
  return json({ tamam: true });
}
