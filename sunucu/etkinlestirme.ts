// Kodla etkinleştirme: panelde üretilen tek kullanımlık kodu ERP kullanır; sitede imza bekleyen talep açılır, imzalı lisansı ERP kendi belirteciyle indirir.
// Site ERP'ye hiçbir hak VERMEZ: ERP yalnız Lisans Stüdyosu'nun imzasına bakar. Buraya cari, fatura, personel ya da muhasebe verisi gelmez.
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { D1Hazir, OturumKullanicisi } from "./tipler.ts";
import { LISANS_PAKETLERI, SINIRSIZ_BITIS } from "../src/lib/lisans-katalogu.ts";
import { IstekHatasi, govdeJson, ipOzeti, json, metin, sha256Hex, simdi, yeniId } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";
import { basarisizGirisYaz, girisSiniriDenetle } from "./kimlik.ts";
import { bugun, firmaSahibi, gunSonra, kisaId, musteriGetirZorunlu, olay, talepYaz } from "./lisans.ts";
import { DENEME_GUN, belgeHatasi, birYilSonra, iptalListesiDogrula, katalogDenetle, kimlikDenetle, tarihDenetle, type TalepDosyasi } from "./lisans-belge.ts";

const GECERLILIK_GUN = 14, AZAMI_ACIK_KOD = 10, AZAMI_BILGISAYAR = 300;
/** Kopya şüphesi için bakılan süre; ERP haftada bir sorar. */
export const GORULME_GUN = 30;
const HARFLER = "0123456789ABCDEFGHJKMNPQRSTVWXYZ", BELIRTEC = /^adnk_[A-Za-z0-9_-]{43}$/;

type Kod = { id: string; musteri_id: string; tur: "yeni" | "baglanti"; ipucu: string; firma_id: string | null; paket_kodu: string; moduller: string; max_kullanici: number; bitis: string | null; deneme: number | null; aciklama: string | null; kullanici_id: string; son_kullanma: string; iptal: string | null };
type Kurulum = { id: string; musteri_id: string; firma_id: string; talep_lisans_id: string | null };

/** Boşluk, tire ve küçük harf fark etmez; karışan harfler (I/L→1, O→0) düzeltilir. Geçersizse "". */
export function kodDuzelt(v: unknown): string {
  if (typeof v !== "string" || v.length > 60) return "";
  const s = v.replace(/[ıİi]/g, "I").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^ADN(?=.{12}$)/, "").replace(/[IL]/g, "1").replace(/O/g, "0");
  return s.length === 12 && [...s].every((h) => HARFLER.includes(h)) ? s : "";
}

// ---------- Panel ----------
export async function kodUret(c: YonetimIstegi) {
  const g = await govdeJson(c.istek, 8192), db = c.ortam.DB, m = await musteriGetirZorunlu(c, c.p.id);
  if (m.durum === "pasif") throw new IstekHatasi(409, "pasif", "Pasif müşteriye kod üretilmez; önce durumunu değiştirin.");
  const deneme = g.deneme === true && g.tur !== "baglanti";
  let firmaId: string | null = null, icerik: { paket: string; moduller: string[]; kullanici: number; bitis: string } | null = null;
  if (g.tur === "baglanti") {
    firmaId = kimlikDenetle(g.firmaId, "Firma numarası");
    if (!(await db.prepare("SELECT 1 FROM lisanslar WHERE firma_id = ? AND musteri_id = ? AND durum = 'aktif'").bind(firmaId, m.id).first())) throw new IstekHatasi(409, "lisans-yok", "Bu firmanın geçerli lisansı yok.");
  } else {
    const paket = LISANS_PAKETLERI[String(g.paketKodu)], ekler = Array.isArray(g.ekModuller) ? g.ekModuller.map(String) : [], kullanici = Number(g.maxKullanici);
    if (!paket) throw belgeHatasi("Paket seçilmedi.");
    if (deneme && (g.omurBoyu || g.bitis)) throw belgeHatasi(`Deneme ${DENEME_GUN} gündür; ömür boyu ya da bitiş tarihiyle birlikte seçilemez.`);
    if (ekler.some((e) => !paket.ekModuller.includes(e))) throw belgeHatasi("Seçilen ek modül bu pakete satılamaz.");
    if (!Number.isInteger(kullanici) || kullanici <= 0) throw belgeHatasi("Kullanıcı sayısı pozitif tam sayı olmalı.");
    icerik = { paket: String(g.paketKodu), moduller: [...paket.moduller, ...new Set(ekler)].sort(), kullanici, bitis: deneme ? gunSonra(DENEME_GUN) : g.omurBoyu ? SINIRSIZ_BITIS : tarihDenetle(g.bitis, "Bitiş") };
    if (icerik.bitis <= gunSonra(GECERLILIK_GUN)) throw belgeHatasi("Lisansın bitişi, kodun geçerlilik süresinden sonra olmalı.");
    katalogDenetle({ lisansId: "", firmaId: "", unvan: m.unvan, paketKodu: icerik.paket, moduller: icerik.moduller, maxKullanici: kullanici, baslangic: bugun(), bitis: icerik.bitis, guncellemeBitis: null }, true);
  }
  const acik = await db.prepare("SELECT COUNT(*) AS n FROM etkinlestirme_kodlari WHERE musteri_id = ? AND kullanildi IS NULL AND iptal IS NULL AND son_kullanma > ?").bind(m.id, simdi()).first<{ n: number }>();
  if ((acik?.n ?? 0) >= AZAMI_ACIK_KOD) throw new IstekHatasi(409, "sinir", `Bu müşterinin ${AZAMI_ACIK_KOD} açık kodu var; kullanılmayanı iptal edin.`);
  const ham = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => HARFLER[b & 31]!).join(""), id = yeniId(), z = simdi();
  const sonKullanma = new Date(Date.now() + GECERLILIK_GUN * 86_400_000).toISOString();
  await db.batch([
    db.prepare(`INSERT INTO etkinlestirme_kodlari (id, musteri_id, ozet, ipucu, tur, firma_id, paket_kodu, moduller, max_kullanici, bitis, aciklama, kullanici_id, olusturan, olusturma, son_kullanma) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(id, m.id, await sha256Hex(ham), ham.slice(8), firmaId ? "baglanti" : "yeni", firmaId, icerik?.paket ?? null, icerik ? JSON.stringify(icerik.moduller) : null, icerik?.kullanici ?? null, deneme ? null : icerik?.bitis ?? null,
        metin(g.aciklama, 300, "aciklama") || null, c.k.id, c.k.kullaniciAdi, z, sonKullanma),
    ...(deneme ? [db.prepare("INSERT INTO lisans_denemeleri (nesne_id, gun) VALUES (?, ?)").bind(id, DENEME_GUN)] : []),   // bitiş, kod kullanılınca hesaplanır
    olay(c, m.id, null, firmaId ? `Bağlantı kodu üretildi (…${ham.slice(8)}, ${firmaId})` : `${deneme ? `${DENEME_GUN} günlük deneme` : "Etkinleştirme"} kodu üretildi (…${ham.slice(8)}): ${LISANS_PAKETLERI[icerik!.paket]!.ad}, ${icerik!.kullanici} kullanıcı`),
  ]);
  await denetimYaz(c.ortam, c.istek, c.k, "etkinlestirme.kod-uret", "etkinlestirme-kodu", id, { musteri: m.id, tur: firmaId ? "baglanti" : "yeni" });
  return json({ id, kod: `ADN-${ham.slice(0, 4)}-${ham.slice(4, 8)}-${ham.slice(8)}`, sonKullanma }, 201);
}

export async function kodIptal(c: YonetimIstegi) {
  const k = await c.ortam.DB.prepare("UPDATE etkinlestirme_kodlari SET iptal = ? WHERE id = ? AND kullanildi IS NULL AND iptal IS NULL RETURNING musteri_id, ipucu").bind(simdi(), c.p.id).first<{ musteri_id: string; ipucu: string }>();
  if (!k) throw new IstekHatasi(409, "kapali", "Kod kullanılmış ya da zaten iptal edilmiş.");
  await olay(c, k.musteri_id, null, `Kod iptal edildi (…${k.ipucu})`).run();
  await denetimYaz(c.ortam, c.istek, c.k, "etkinlestirme.kod-iptal", "etkinlestirme-kodu", c.p.id);
  return json({ tamam: true });
}

/** `sunucu_sayisi` > 1: aynı firmanın veritabanı son günlerde birden çok bilgisayarda görülmüş (kopya ya da taşınma). Yalnız uyarıdır, hiçbir şeyi kilitlemez. */
export async function kurulumlariOku(db: YonetimIstegi["ortam"]["DB"], musteriId?: string) {
  const r = await db.prepare(`SELECT k.id, k.musteri_id, m.unvan AS musteri_unvan, k.firma_id, k.unvan, k.surum, k.kullanici_sayisi, k.yuklu_lisans_id, k.ilk, k.son,
      l.id AS lisans_id, l.max_kullanici,
      (SELECT COUNT(DISTINCT b.makine) FROM kurulum_bilgisayarlari b JOIN kurulumlar x ON x.id = b.kurulum_id WHERE x.firma_id = k.firma_id AND b.son > ?1) AS bilgisayar_sayisi,
      (SELECT COUNT(DISTINCT b.makine) FROM kurulum_bilgisayarlari b JOIN kurulumlar x ON x.id = b.kurulum_id WHERE x.firma_id = k.firma_id AND b.sunucu = 1 AND b.son > ?1) AS sunucu_sayisi
      FROM kurulumlar k JOIN musteriler m ON m.id = k.musteri_id LEFT JOIN lisanslar l ON l.firma_id = k.firma_id AND l.durum = 'aktif'
      WHERE k.iptal IS NULL ${musteriId ? "AND k.musteri_id = ?2" : ""} ORDER BY k.son DESC LIMIT 500`)
    .bind(new Date(Date.now() - GORULME_GUN * 86_400_000).toISOString(), ...(musteriId ? [musteriId] : [])).all<Record<string, unknown> & { max_kullanici: number | null; bilgisayar_sayisi: number; sunucu_sayisi: number }>();
  return r.results.map((k) => ({ ...k, uyari: k.sunucu_sayisi > 1 ? "kopya" : k.max_kullanici !== null && k.bilgisayar_sayisi > k.max_kullanici ? "bilgisayar" : null }));
}
export async function kurulumListe(c: YonetimIstegi) { return json({ kurulumlar: await kurulumlariOku(c.ortam.DB), gun: GORULME_GUN }); }

export async function kurulumKaldir(c: YonetimIstegi) {
  const k = await c.ortam.DB.prepare("UPDATE kurulumlar SET iptal = ? WHERE id = ? AND iptal IS NULL RETURNING musteri_id, firma_id").bind(simdi(), c.p.id).first<{ musteri_id: string; firma_id: string }>();
  if (!k) throw new IstekHatasi(404, "yok", "Kurulum bulunamadı.");
  await olay(c, k.musteri_id, null, `Programın site bağlantısı kaldırıldı (${k.firma_id})`).run();
  await denetimYaz(c.ortam, c.istek, c.k, "kurulum.kaldir", "kurulum", c.p.id);
  return json({ tamam: true });
}

// ---------- ERP ----------
function programBilgisi(g: Record<string, unknown>) {
  const surum = metin(g.surum, 30, "surum", true), n = g.kullaniciSayisi, makine = metin(g.makine, 64, "makine");
  if (!/^[0-9A-Za-z.+-]+$/.test(surum) || !Number.isInteger(n) || (n as number) < 0 || (n as number) > 100_000 || (makine && !/^[0-9a-f]{32}$/.test(makine)) || typeof g.sunucu !== "boolean") throw new IstekHatasi(422, "dogrulama", "Program bilgisi geçersiz.");
  return { surum, kullanici: n as number, makine, sunucu: g.sunucu };
}
type Bilgi = ReturnType<typeof programBilgisi>;

const bilgisayarYaz = (c: AcikIstek, kurulumId: string, b: Bilgi): D1Hazir[] => !b.makine ? [] : [
  c.ortam.DB.prepare(`INSERT INTO kurulum_bilgisayarlari (kurulum_id, makine, sunucu, ilk, son) SELECT ?1, ?2, ?3, ?4, ?4 WHERE (SELECT COUNT(*) FROM kurulum_bilgisayarlari WHERE kurulum_id = ?1) < ${AZAMI_BILGISAYAR}
      ON CONFLICT (kurulum_id, makine) DO UPDATE SET son = excluded.son, sunucu = excluded.sunucu`).bind(kurulumId, b.makine, b.sunucu ? 1 : 0, simdi())];

/** Kurulumun kendi firmasının lisans durumu. Başka firmanın bilgisi hiçbir koşulda dönmez. */
async function durumYaniti(c: AcikIstek, k: Kurulum, yukluLisans: string | null) {
  const db = c.ortam.DB;
  const l = await db.prepare("SELECT id, belge FROM lisanslar WHERE firma_id = ? AND musteri_id = ? AND durum = 'aktif'").bind(k.firma_id, k.musteri_id).first<{ id: string; belge: string }>();
  const t = l || !k.talep_lisans_id ? null : await db.prepare("SELECT durum FROM lisans_talepleri WHERE lisans_id = ?").bind(k.talep_lisans_id).first<{ durum: string }>();
  const durum = l ? (l.id === yukluLisans ? "guncel" : "hazir") : t?.durum === "bekliyor" ? "bekliyor" : t?.durum === "iptal" ? "reddedildi" : "yok";
  const liste = await db.prepare("SELECT belge FROM iptal_listesi WHERE id = 1").first<{ belge: string }>();
  return json({ durum, lisans: durum === "hazir" ? l!.belge : null, iptalListesi: liste?.belge ?? null });
}

export async function etkinlestir(c: AcikIstek) {
  const g = await govdeJson(c.istek, 4096), db = c.ortam.DB, ip = await ipOzeti(c.istek, c.ortam.IP_TUZU), ad1 = `kod-ip:${ip}`, ad2 = `kod:${ip}`;
  await girisSiniriDenetle(c.ortam, ad1, ad2);
  const bilgi = programBilgisi(g), firmaId = kimlikDenetle(g.firmaId, "Firma numarası"), unvan = metin(g.unvan, 200, "unvan", true), belirtec = String(g.belirtec);
  if (!BELIRTEC.test(belirtec)) throw new IstekHatasi(422, "dogrulama", "Program bilgisi geçersiz.");
  const ozet = await sha256Hex(belirtec), kodu = kodDuzelt(g.kod);
  const k = kodu ? await db.prepare("SELECT k.*, d.gun AS deneme FROM etkinlestirme_kodlari k LEFT JOIN lisans_denemeleri d ON d.nesne_id = k.id JOIN musteriler m ON m.id = k.musteri_id AND m.durum <> 'pasif' WHERE k.ozet = ?").bind(await sha256Hex(kodu)).first<Kod>() : null;
  const kullanan = k ? await db.prepare("SELECT id, musteri_id, firma_id, talep_lisans_id, belirtec_ozet, iptal FROM kurulumlar WHERE kod_id = ?").bind(k.id).first<Kurulum & { belirtec_ozet: string; iptal: string | null }>() : null;
  if (kullanan && kullanan.belirtec_ozet === ozet && kullanan.firma_id === firmaId && !kullanan.iptal) return durumYaniti(c, kullanan, null);   // yanıtı kaybolan aynı istek
  if (!k || kullanan || k.iptal || k.son_kullanma <= simdi() || (k.tur === "yeni" && !k.deneme && !k.bitis)) {   // son koşul: eski yedek geri yüklenince süresi bilinmeyen deneme kodu
    await basarisizGirisYaz(c.ortam, ad1, ad2);
    throw new IstekHatasi(422, "kod", "Kod geçersiz, süresi dolmuş ya da daha önce kullanılmış. Kodu denetleyin; olmazsa ADN Yazılım'dan yeni kod isteyin.");
  }
  const sahip = await firmaSahibi(db, firmaId);
  if ((sahip && sahip !== k.musteri_id) || (k.tur === "baglanti" && k.firma_id !== firmaId)) throw new IstekHatasi(409, "firma", "Bu kod, programda açık olan firma için düzenlenmemiş. Doğru firmada olduğunuzu denetleyin ya da ADN Yazılım'la görüşün.");
  const kurulumId = yeniId(), z = simdi(), kim: OturumKullanicisi = { id: k.kullanici_id, kullaniciAdi: `ERP (kod …${k.ipucu})`, ad: "ERP", eposta: null, rol: "yonetici", oturumOzet: "", ikiAdim: false };
  const s: YonetimIstegi = { ...c, k: kim };
  const kayit = (lisansId: string | null) => [
    db.prepare("INSERT INTO kurulumlar (id, musteri_id, firma_id, kod_id, belirtec_ozet, talep_lisans_id, unvan, surum, kullanici_sayisi, ilk, son) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
      .bind(kurulumId, k.musteri_id, firmaId, k.id, ozet, lisansId, unvan, bilgi.surum, bilgi.kullanici, z, z),
    ...bilgisayarYaz(c, kurulumId, bilgi),
    db.prepare("UPDATE etkinlestirme_kodlari SET kullanildi = ? WHERE id = ?").bind(z, k.id),
    olay(s, k.musteri_id, lisansId, `Program siteye bağlandı: ${unvan} (${firmaId}), sürüm ${bilgi.surum}`),
  ];
  let lisansId: string | null = null;
  if (k.tur === "yeni") {
    if (await db.prepare("SELECT 1 FROM lisanslar WHERE firma_id = ? AND durum = 'aktif'").bind(firmaId).first()) throw new IstekHatasi(409, "lisans-var", "Bu firmanın geçerli lisansı zaten var. ADN Yazılım'dan mevcut lisans için bağlantı kodu isteyin.");
    if (bilgi.kullanici > k.max_kullanici) throw new IstekHatasi(409, "kullanici", `Lisans ${k.max_kullanici} kullanıcı için; programda ${bilgi.kullanici} etkin kullanıcı var. Fazla kullanıcıları pasif yapıp yeniden deneyin ya da ADN Yazılım'la görüşün.`);
    const bitis = k.deneme ? gunSonra(k.deneme) : k.bitis!;
    lisansId = kisaId("LIC", 16);
    const t: TalepDosyasi = { talepId: kisaId("TLP", 12), lisansId, firmaId, unvan, tur: "Yeni", paketKodu: k.paket_kodu, moduller: JSON.parse(k.moduller), maxKullanici: k.max_kullanici,
      baslangic: bugun(), bitis, guncellemeBitis: bitis === SINIRSIZ_BITIS ? birYilSonra(bugun()) : null, denemeGun: k.deneme };
    katalogDenetle(t, true);
    await talepYaz(s, { id: k.musteri_id }, t, "panel", [`Kodla etkinleştirme (…${k.ipucu})`, k.aciklama].filter(Boolean).join(" · "), kayit(lisansId));
  } else {
    try { await db.batch(kayit(null)); } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "kod", "Kod şu anda başka bir istekte kullanıldı; yeniden deneyin."); throw e; }
    await denetimYaz(c.ortam, c.istek, kim, "kurulum.baglan", "kurulum", kurulumId, { firma: firmaId });
  }
  return durumYaniti(c, { id: kurulumId, musteri_id: k.musteri_id, firma_id: firmaId, talep_lisans_id: lisansId }, null);
}

export async function kurulumDurumu(c: AcikIstek) {
  const belirtec = /^Bearer (\S+)$/.exec(c.istek.headers.get("authorization") || "")?.[1] ?? "", db = c.ortam.DB;
  const k = BELIRTEC.test(belirtec) ? await db.prepare("SELECT id, musteri_id, firma_id, talep_lisans_id FROM kurulumlar WHERE belirtec_ozet = ? AND iptal IS NULL").bind(await sha256Hex(belirtec)).first<Kurulum>() : null;
  if (!k) throw new IstekHatasi(401, "baglanti", "Programın site bağlantısı kaldırılmış. Yeniden bağlamak için ADN Yazılım'dan kod isteyin.");
  const g = await govdeJson(c.istek, 4096), b = programBilgisi(g), yuklu = g.lisansId ? kimlikDenetle(g.lisansId, "Lisans numarası") : null;
  await db.batch([
    db.prepare("UPDATE kurulumlar SET surum = ?, kullanici_sayisi = ?, yuklu_lisans_id = ?, son = ? WHERE id = ?").bind(b.surum, b.kullanici, yuklu, simdi(), k.id), ...bilgisayarYaz(c, k.id, b),
  ]);
  return durumYaniti(c, k, yuklu);
}

// ---------- İptal listesi (Stüdyo imzalar, ERP doğrular) ----------
export async function iptalDurumu(db: YonetimIstegi["ortam"]["DB"]) {
  const [liste, r] = await Promise.all([
    db.prepare("SELECT belge FROM iptal_listesi WHERE id = 1").first<{ belge: string }>(),
    db.prepare("SELECT l.id, l.unvan, l.firma_id, l.iptal_nedeni FROM lisanslar l WHERE l.durum = 'iptal' ORDER BY l.guncelleme").all<{ id: string; unvan: string; firma_id: string; iptal_nedeni: string | null }>(),
  ]);
  const listede = new Set<string>(liste ? JSON.parse(liste.belge).yuk.iptal_lisans_idleri : []);
  return { liste: liste?.belge ?? null, bekleyen: r.results.filter((x) => !listede.has(x.id)) };
}

export async function iptalListesiKaydet(s: YonetimIstegi) {
  const db = s.ortam.DB, l = await iptalListesiDogrula((await govdeJson(s.istek, 512 * 1024)).dosya, s.ortam.LISANS_GENEL_ANAHTAR), onceki = await iptalDurumu(db);
  if (onceki.liste === l.metin) return json({ adet: l.idler.length, oncedenKayitli: true });
  if (onceki.liste) {
    const y = JSON.parse(onceki.liste).yuk as { iptal_lisans_idleri: string[]; olusturma: string };
    if (y.olusturma > l.imzaZamani || y.iptal_lisans_idleri.some((x) => !l.idler.includes(x))) throw new IstekHatasi(409, "eski", "Sitede daha yeni ya da daha geniş bir iptal listesi var; bu liste kaydedilmedi.");
  }
  const gecerli = await db.prepare("SELECT id FROM lisanslar WHERE durum <> 'iptal' AND id IN (SELECT value FROM json_each(?)) LIMIT 1").bind(JSON.stringify(l.idler)).first<{ id: string }>();
  if (gecerli) throw new IstekHatasi(409, "gecerli-lisans", `${gecerli.id} panelde iptal edilmemiş; liste kaydedilmedi. Önce panelden iptal edin.`);
  await db.prepare("INSERT INTO iptal_listesi (id, belge, imza_zamani, olusturma) VALUES (1, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET belge = excluded.belge, imza_zamani = excluded.imza_zamani, olusturma = excluded.olusturma").bind(l.metin, l.imzaZamani, simdi()).run();
  await denetimYaz(s.ortam, s.istek, s.k, "lisans.iptal-listesi", "iptal-listesi", undefined, { adet: l.idler.length });
  return json({ adet: l.idler.length }, 201);
}
