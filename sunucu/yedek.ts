// İçerik yedeği (JSON) ve geri yükleme. Asıl felaket kurtarma D1 Time Travel'dır (ücretsiz planda 7 gün); bu dosya taşınabilir,
// insan tarafından okunabilir ikinci bir yedek sağlar. Kullanıcı hesapları, oturumlar ve denetim kaydı geri yüklemeyle DEĞİŞTİRİLMEZ.
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { Ortam } from "./tipler.ts";
import { IstekHatasi, json, simdi } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";
import { parolaYenidenDogrula } from "./kullanicilar.ts";
import { anahtarDenetle } from "./yayin.ts";
import { ikiAdimIste } from "./iki-adim.ts";

export const YEDEK_SURUMU = 1;
/** Geri yükleme sırası (yabancı anahtarlara göre: önce üst tablolar). */
export const YEDEK_TABLOLARI = ["kategoriler", "etiketler", "sayfalar", "makaleler", "revizyonlar", "yonlendirmeler", "ayarlar", "medya", "demo_surumleri", "basvurular", "basvuru_notlari"] as const;
/** Sonradan eklenen lisans tabloları: bunları içermeyen eski yedek geri yüklenirse mevcut lisans kayıtlarına DOKUNULMAZ. */
export const LISANS_TABLOLARI = ["musteriler", "lisanslar", "lisans_talepleri", "lisans_denemeleri", "lisans_olaylari", "kurulumlar", "kurulum_bilgisayarlari", "iptal_listesi"] as const;
/** 0006 ve 0007 ile gelenler: bunlardan önce alınmış yedekte yoktur; o zaman geri yükleme bu tabloları silmez (imzalı iptal listesi kaybolmaz; kurulumlar müşteriyle birlikte düşer). Kısa ömürlü etkinleştirme kodları yedeklenmez. */
const SONRADAN: readonly string[] = ["lisans_denemeleri", "kurulumlar", "kurulum_bilgisayarlari", "iptal_listesi"];
const TUM_TABLOLAR = [...YEDEK_TABLOLARI, ...LISANS_TABLOLARI] as const;
type Tablo = (typeof TUM_TABLOLAR)[number];

/** Yedek dosyası müşteri kayıtlarını da taşır: kayıt varsa lisans bölümüyle aynı koşul (iki adımlı doğrulama) aranır. */
async function musteriVerisiKapisi(c: YonetimIstegi) {
  if (!c.k.ikiAdim && (await c.ortam.DB.prepare("SELECT 1 FROM musteriler LIMIT 1").first())) ikiAdimIste(c);
}
/** Denetim kaydının dışa yedeğe giren en yeni satır sayısı (D1 yanıt boyutu için üst sınır). */
const DENETIM_YEDEK_SINIRI = 50_000;

export async function yedekOlustur(ortam: Ortam) {
  const sonuc = await ortam.DB.batch([...TUM_TABLOLAR.map((t) => ortam.DB.prepare(`SELECT * FROM ${t}`)), ortam.DB.prepare(`SELECT * FROM denetim ORDER BY zaman DESC LIMIT ${DENETIM_YEDEK_SINIRI}`)]);
  const tablolar = Object.fromEntries(TUM_TABLOLAR.map((t, i) => [t, sonuc[i]?.results ?? []])) as Record<Tablo, Record<string, unknown>[]>;
  // Denetim kaydı arşiv amaçlı dışa aktarılır; geri yüklemede UYGULANMAZ (kayıt değiştirilemez olmalı).
  const denetim = sonuc[TUM_TABLOLAR.length]?.results ?? [];
  return { tur: "adn-yazilim-icerik-yedegi", surum: YEDEK_SURUMU, olusturma: simdi(), tablolar, denetim, not: "R2'deki medya ve demo dosyaları bu yedeğe dahil değildir (npm run yedek: scripts/yedek-al.mjs). 'denetim' yalnız arşivdir, geri yüklenmez." };
}

const indirmeYaniti = (veri: unknown) => new Response(JSON.stringify(veri), {
  headers: { "content-type": "application/json; charset=utf-8", "content-disposition": `attachment; filename="adn-yazilim-yedek-${simdi().slice(0, 19).replace(/[:T]/g, "-")}.json"`, "cache-control": "no-store", "x-content-type-options": "nosniff" },
});

export async function yedekIndir(c: YonetimIstegi) {
  await musteriVerisiKapisi(c);
  const y = await yedekOlustur(c.ortam);
  await denetimYaz(c.ortam, c.istek, c.k, "yedek.indir", "yedek", undefined, Object.fromEntries(Object.entries(y.tablolar).map(([k, v]) => [k, v.length])));
  return indirmeYaniti(y);
}

/** Otomatik yedek betiği için (Bearer YEDEK_ANAHTARI). */
export async function yedekBetikUcu(c: AcikIstek) {
  anahtarDenetle(c.istek, c.ortam.YEDEK_ANAHTARI);
  const y = await yedekOlustur(c.ortam);
  await denetimYaz(c.ortam, c.istek, null, "yedek.betik", "yedek");
  return indirmeYaniti(y);
}

const PARCA = 700 * 1024; // D1: bağlı parametre/satır en çok 2 MB; güvenli pay

export async function yedekGeriYukle(c: YonetimIstegi) {
  await musteriVerisiKapisi(c);
  const tur = c.istek.headers.get("content-type") || "";
  if (!tur.startsWith("application/json")) throw new IstekHatasi(415, "tur", "JSON bekleniyor.");
  const ham = await c.istek.text();
  if (ham.length > 40 * 1024 * 1024) throw new IstekHatasi(413, "buyuk", "Yedek dosyası çok büyük.");
  let g: { parola?: unknown; onay?: unknown; yedek?: { tur?: string; surum?: number; tablolar?: Record<string, unknown> } };
  try { g = JSON.parse(ham); } catch { throw new IstekHatasi(400, "json", "Geçersiz JSON."); }
  await parolaYenidenDogrula(c.ortam, c.k.id, g.parola);
  if (g.onay !== "GERİ YÜKLE") throw new IstekHatasi(422, "onay", "Onay için “GERİ YÜKLE” yazın.", { onay: "“GERİ YÜKLE” yazın." });
  const y = g.yedek;
  if (!y || y.tur !== "adn-yazilim-icerik-yedegi" || y.surum !== YEDEK_SURUMU || !y.tablolar || typeof y.tablolar !== "object") throw new IstekHatasi(422, "yedek", "Bu dosya geçerli bir ADN Yazılım içerik yedeği değil.");

  // Sütunlar şemadan okunur; yedekteki bilinmeyen alanlar yok sayılır (SQL'e yalnız şemadaki sütun adları girer).
  const ifadeler = [];
  const sayilar: Record<string, number> = {};
  const lisansVar = LISANS_TABLOLARI.some((t) => y.tablolar![t] !== undefined);
  if (LISANS_TABLOLARI.some((t) => (y.tablolar![t] as unknown[] | undefined)?.length)) ikiAdimIste(c);
  const yuklenecek: readonly Tablo[] = (lisansVar ? TUM_TABLOLAR : YEDEK_TABLOLARI).filter((t) => !(SONRADAN.includes(t) && y.tablolar![t] === undefined));
  for (const t of [...yuklenecek].reverse()) ifadeler.push(c.ortam.DB.prepare(`DELETE FROM ${t}`));
  for (const t of yuklenecek) {
    const satirlar = y.tablolar[t];
    if (!Array.isArray(satirlar)) throw new IstekHatasi(422, "yedek", `Yedekte “${t}” tablosu yok.`);
    sayilar[t] = satirlar.length;
    if (!satirlar.length) continue;
    const sutunlar = (await c.ortam.DB.prepare(`SELECT name FROM pragma_table_info('${t}')`).all<{ name: string }>()).results.map((x) => x.name);
    const sql = `INSERT INTO ${t} (${sutunlar.join(", ")}) SELECT ${sutunlar.map((s) => `json_extract(value, '$.${s}')`).join(", ")} FROM json_each(?)`;
    let parca: unknown[] = [], boy = 0;
    for (const s of satirlar) {
      if (!s || typeof s !== "object") throw new IstekHatasi(422, "yedek", `“${t}” tablosunda geçersiz satır.`);
      const b = JSON.stringify(s).length;
      if (boy + b > PARCA && parca.length) { ifadeler.push(c.ortam.DB.prepare(sql).bind(JSON.stringify(parca))); parca = []; boy = 0; }
      parca.push(s); boy += b;
    }
    if (parca.length) ifadeler.push(c.ortam.DB.prepare(sql).bind(JSON.stringify(parca)));
  }
  // Önce mevcut durumun yedeği R2'ye (herkese açık sunulmayan _yedek/ önekiyle) yazılır: yanlış dosya yüklenirse geri dönülebilir.
  const once = await yedekOlustur(c.ortam);
  const onceAnahtar = `_yedek/geri-yukleme-oncesi-${simdi().replace(/[:.]/g, "-")}.json`;
  await c.ortam.MEDYA.put(onceAnahtar, JSON.stringify(once), { httpMetadata: { contentType: "application/json" } });
  // D1 batch tek işlem (transaction) olarak çalışır: bir ifade hata verirse hiçbiri uygulanmaz.
  try { await c.ortam.DB.batch(ifadeler); }
  catch (e) { throw new IstekHatasi(422, "geri-yukleme", `Geri yükleme uygulanamadı, veriler değişmedi. (${e instanceof Error ? e.message.slice(0, 120) : "hata"})`); }
  await c.ortam.DB.prepare("INSERT INTO yayin_olaylari (tur, zaman, ayrinti) VALUES ('degisiklik', ?, 'Yedekten geri yüklendi')").bind(simdi()).run();
  await denetimYaz(c.ortam, c.istek, c.k, "yedek.geri-yukle", "yedek", undefined, { sayilar, onceki: onceAnahtar });
  return json({ tamam: true, sayilar, oncekiDurumYedegi: onceAnahtar });
}

export async function yedekListe(c: YonetimIstegi) {
  const r = await c.ortam.MEDYA.list({ prefix: "_yedek/", limit: 50 });
  return json({ yedekler: r.objects.map((o) => ({ anahtar: o.key, boyut: o.size, zaman: o.uploaded })) });
}

export async function r2YedekIndir(c: YonetimIstegi) {
  await musteriVerisiKapisi(c);
  const anahtar = c.url.searchParams.get("anahtar") || "";
  if (!/^_yedek\/[A-Za-z0-9._-]+\.json$/.test(anahtar)) throw new IstekHatasi(400, "anahtar", "Geçersiz yedek.");
  const n = await c.ortam.MEDYA.get(anahtar);
  if (!n) throw new IstekHatasi(404, "yok", "Yedek bulunamadı.");
  await denetimYaz(c.ortam, c.istek, c.k, "yedek.r2-indir", "yedek", anahtar);
  return new Response(n.body, { headers: { "content-type": "application/json", "content-disposition": `attachment; filename="${anahtar.slice(7)}"`, "cache-control": "no-store", "x-content-type-options": "nosniff" } });
}
