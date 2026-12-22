// Yayın: site statik derlenir. Panel değişiklikleri D1'de "yayında" işaretlenir; "Siteyi güncelle" Pages derleme kancasını tetikler,
// derleme sırasında scripts/icerik-cek.mjs bu paketi okur. Her kayıtta otomatik derleme YOK (ücretsiz plan: ayda 500 derleme).
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { Ortam } from "./tipler.ts";
import { IstekHatasi, esitMi, json, simdi } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";
import { demoKamusal } from "./demo.ts";

const coz = (s: unknown) => { try { return s ? JSON.parse(String(s)) : null; } catch { return null; } };
export const DERLEME_ARALIGI_DK = 3;
export const GUNLUK_DERLEME_SINIRI = 15; // 500/ay ÷ 31 ≈ 16; elle derlemelere pay bırakılır

/** Bearer anahtarıyla korunan uçlar (derleme betiği, yedek betiği). */
export function anahtarDenetle(istek: Request, beklenen: string | undefined) {
  const v = (istek.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!beklenen || beklenen.length < 24 || !v || !esitMi(v, beklenen)) throw new IstekHatasi(401, "anahtar", "Yetkisiz.");
}

export async function yayinPaketi(ortam: Ortam) {
  const [sayfalar, makaleler, kategoriler, etiketler, yonlendirmeler, ayarlar, medya, demolar] = await ortam.DB.batch([
    ortam.DB.prepare("SELECT id, tur, yol, baslik, menude, sira, yayindaki, yayin_tarihi, guncelleme FROM sayfalar WHERE silindi IS NULL AND durum = 'yayinda' AND yayindaki IS NOT NULL ORDER BY sira, yol"),
    ortam.DB.prepare("SELECT id, slug, kategori_id, yayindaki, yayin_tarihi FROM makaleler WHERE silindi IS NULL AND durum = 'yayinda' AND yayindaki IS NOT NULL ORDER BY yayin_tarihi DESC"),
    ortam.DB.prepare("SELECT id, slug, ad, aciklama, sira FROM kategoriler ORDER BY sira, ad"),
    ortam.DB.prepare("SELECT id, slug, ad FROM etiketler ORDER BY ad"),
    ortam.DB.prepare("SELECT kaynak, hedef, kod FROM yonlendirmeler ORDER BY kaynak"),
    ortam.DB.prepare("SELECT anahtar, yayindaki FROM ayarlar WHERE yayindaki IS NOT NULL"),
    ortam.DB.prepare("SELECT id, anahtar, tur, genislik, yukseklik, alt_metin FROM medya WHERE silindi IS NULL"),
    ortam.DB.prepare("SELECT * FROM demo_surumleri WHERE durum IN ('yayinda', 'arsiv') ORDER BY surum_tarihi DESC"),
  ]);
  const r = <T>(x: { results: unknown[] } | undefined) => (x?.results ?? []) as T[];
  return {
    surum: 1,
    olusturma: simdi(),
    sayfalar: r<Record<string, unknown>>(sayfalar).map((s) => {
      const y = coz(s.yayindaki) ?? {};
      return { id: s.id, tur: s.tur, yol: y.yol ?? s.yol, baslik: y.baslik ?? s.baslik, menude: Boolean(s.menude), sira: s.sira, icerik: y.icerik, yayinTarihi: s.yayin_tarihi, guncelleme: s.guncelleme };
    }),
    makaleler: r<Record<string, unknown>>(makaleler).map((m) => {
      const y = coz(m.yayindaki) ?? {};
      return { id: m.id, slug: y.slug ?? m.slug, baslik: y.baslik, kategoriId: y.kategoriId ?? null, icerik: y.icerik, yayinTarihi: m.yayin_tarihi, guncelleme: y.guncelleme ?? m.yayin_tarihi };
    }),
    kategoriler: r(kategoriler),
    etiketler: r(etiketler),
    yonlendirmeler: r(yonlendirmeler),
    ayarlar: Object.fromEntries(r<{ anahtar: string; yayindaki: string }>(ayarlar).map((a) => [a.anahtar, coz(a.yayindaki)])),
    medya: r(medya),
    // Sitede indirme bağlantısı yoktur: demo dosyası yalnız kişiye özel, süreli bağlantıyla (demo talep formu) indirilir.
    demo: r<Parameters<typeof demoKamusal>[0]>(demolar).map((d) => ({ ...demoKamusal(d), durum: d.durum, indirilebilir: d.durum === "yayinda" && Boolean(d.dosya_anahtari) })),
  };
}

export async function paketUcu(c: AcikIstek) {
  anahtarDenetle(c.istek, c.ortam.YAYIN_OKUMA_ANAHTARI);
  const paket = await yayinPaketi(c.ortam);
  await c.ortam.DB.prepare("INSERT INTO yayin_olaylari (tur, zaman, ayrinti) VALUES ('paket-alindi', ?, ?)").bind(simdi(), `${paket.sayfalar.length} sayfa, ${paket.makaleler.length} makale`).run();
  return json(paket);
}

async function bekleyenler(ortam: Ortam) {
  const son = await ortam.DB.prepare("SELECT zaman FROM yayin_olaylari WHERE tur = 'derleme-istegi' ORDER BY id DESC LIMIT 1").first<{ zaman: string }>();
  const r = await ortam.DB.prepare("SELECT zaman, ayrinti FROM yayin_olaylari WHERE tur = 'degisiklik' AND zaman > ? ORDER BY id DESC LIMIT 50").bind(son?.zaman ?? "").all<{ zaman: string; ayrinti: string }>();
  return { sonDerlemeIstegi: son?.zaman ?? null, bekleyen: r.results };
}

export async function yayinDurumu(c: YonetimIstegi) {
  const b = await bekleyenler(c.ortam);
  const sonPaket = await c.ortam.DB.prepare("SELECT zaman, ayrinti FROM yayin_olaylari WHERE tur = 'paket-alindi' ORDER BY id DESC LIMIT 1").first();
  const bugun = (await c.ortam.DB.prepare("SELECT COUNT(*) AS n FROM yayin_olaylari WHERE tur = 'derleme-istegi' AND zaman > ?").bind(simdi().slice(0, 10)).first<{ n: number }>())?.n ?? 0;
  return json({ ...b, sonPaket, bugunkuDerleme: bugun, gunlukSinir: GUNLUK_DERLEME_SINIRI, tetikYapilandirildi: Boolean(c.ortam.YAYIN_TETIK_URL) });
}

export async function yayinTetikle(c: YonetimIstegi) {
  if (!c.ortam.YAYIN_TETIK_URL) throw new IstekHatasi(503, "yapilandirilmamis", "Derleme kancası (YAYIN_TETIK_URL) tanımlı değil. Canlıya geçiş belgesine bakın.");
  const son = await c.ortam.DB.prepare("SELECT zaman FROM yayin_olaylari WHERE tur = 'derleme-istegi' ORDER BY id DESC LIMIT 1").first<{ zaman: string }>();
  if (son && Date.parse(son.zaman) + DERLEME_ARALIGI_DK * 60_000 > Date.now()) throw new IstekHatasi(429, "erken", `Son güncelleme isteğinin üzerinden ${DERLEME_ARALIGI_DK} dakika geçmeden yeni istek gönderilemez.`);
  const bugun = (await c.ortam.DB.prepare("SELECT COUNT(*) AS n FROM yayin_olaylari WHERE tur = 'derleme-istegi' AND zaman > ?").bind(simdi().slice(0, 10)).first<{ n: number }>())?.n ?? 0;
  if (bugun >= GUNLUK_DERLEME_SINIRI) throw new IstekHatasi(429, "gunluk-sinir", `Günlük ${GUNLUK_DERLEME_SINIRI} site güncellemesi sınırına ulaşıldı (ücretsiz plan aylık derleme kotasını korumak için).`);
  const r = await fetch(c.ortam.YAYIN_TETIK_URL, { method: "POST" });
  if (!r.ok) throw new IstekHatasi(502, "tetik", `Derleme başlatılamadı (HTTP ${r.status}).`);
  await c.ortam.DB.prepare("INSERT INTO yayin_olaylari (tur, zaman, ayrinti) VALUES ('derleme-istegi', ?, ?)").bind(simdi(), c.k.kullaniciAdi).run();
  await denetimYaz(c.ortam, c.istek, c.k, "yayin.tetikle", "yayin");
  return json({ tamam: true, mesaj: "Site güncellemesi başlatıldı. Derleme genellikle birkaç dakika sürer." });
}
