// Yönetim paneli ana ekranı: yalnız veritabanında gerçekten olan sayılar. Trafik/performans için dış araç bağlantıları verilir; uydurma metrik yok.
import type { YonetimIstegi } from "./baglam.ts";
import { json } from "./yanit.ts";
import { izinVarMi } from "./kimlik.ts";

export async function ozet(c: YonetimIstegi) {
  const db = c.ortam.DB;
  const sorgular = [
    db.prepare(`SELECT
        SUM(durum = 'yayinda' AND silindi IS NULL) AS yayinda,
        SUM(durum <> 'yayinda' AND silindi IS NULL) AS taslak,
        SUM(silindi IS NOT NULL) AS cop FROM sayfalar`),
    db.prepare(`SELECT SUM(durum = 'yayinda' AND silindi IS NULL) AS yayinda, SUM(durum <> 'yayinda' AND silindi IS NULL) AS taslak FROM makaleler`),
    db.prepare("SELECT tur, zaman, ayrinti FROM yayin_olaylari WHERE tur = 'degisiklik' ORDER BY id DESC LIMIT 8"),
    db.prepare("SELECT (SELECT COUNT(*) FROM yayin_olaylari WHERE tur = 'degisiklik' AND zaman > COALESCE((SELECT MAX(zaman) FROM yayin_olaylari WHERE tur = 'derleme-istegi'), '')) AS bekleyen"),
  ];
  const basvuruIzni = izinVarMi(c.k.rol, "basvuru"), demoIzni = izinVarMi(c.k.rol, "demo"), denetimIzni = izinVarMi(c.k.rol, "denetim");
  if (basvuruIzni) sorgular.push(db.prepare(`SELECT
      SUM(durum IN ('yeni','inceleniyor','geri-donus-bekleniyor') AND kategori <> 'demo') AS iletisim,
      SUM(durum IN ('yeni','inceleniyor','geri-donus-bekleniyor') AND kategori = 'demo') AS demo,
      SUM(durum = 'yeni') AS yeni,
      SUM(bildirim_durumu = 'basarisiz') AS bildirim_hatasi FROM basvurular`));
  if (demoIzni) sorgular.push(db.prepare("SELECT surum, surum_tarihi, indirme_sayisi, yayin_tarihi FROM demo_surumleri WHERE guncel = 1 AND durum = 'yayinda'"));
  if (denetimIzni) sorgular.push(db.prepare("SELECT zaman, kullanici_adi, islem, hedef_tur FROM denetim WHERE islem NOT IN ('basvuru.goruntule') ORDER BY id DESC LIMIT 10"));
  const s = await db.batch(sorgular);
  let i = 4;
  const ilk = <T>(x: { results: unknown[] } | undefined) => (x?.results[0] ?? null) as T | null;
  return json({
    sayfalar: ilk(s[0]), makaleler: ilk(s[1]), sonDegisiklikler: s[2]?.results ?? [], bekleyenDegisiklik: (ilk<{ bekleyen: number }>(s[3]))?.bekleyen ?? 0,
    basvurular: basvuruIzni ? ilk(s[i++]) : null,
    guncelDemo: demoIzni ? ilk(s[i++]) : null,
    sonIslemler: denetimIzni ? s[i++]?.results ?? [] : null,
    analitik: {
      // Gerçek trafik verisi panelde üretilmez; yapılandırılmış dış araçlara bağlantı verilir.
      cloudflare: "https://dash.cloudflare.com/?to=/:account/web-analytics",
      searchConsole: "https://search.google.com/search-console",
      pageSpeed: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(c.ortam.SITE_URL || new URL(c.istek.url).origin)}`,
    },
  });
}

export async function denetimListe(c: YonetimIstegi) {
  const q = c.url.searchParams, kosul: string[] = [], deg: unknown[] = [];
  const islem = (q.get("islem") || "").slice(0, 60), kullanici = (q.get("kullanici") || "").slice(0, 60);
  if (islem) { kosul.push("islem LIKE ?"); deg.push(`${islem}%`); }
  if (kullanici) { kosul.push("kullanici_adi = ?"); deg.push(kullanici); }
  const sayfa = Math.max(1, Number(q.get("sayfa")) || 1);
  const r = await c.ortam.DB.prepare(`SELECT id, zaman, kullanici_adi, islem, hedef_tur, hedef_id, ayrinti FROM denetim ${kosul.length ? "WHERE " + kosul.join(" AND ") : ""} ORDER BY id DESC LIMIT 100 OFFSET ${(sayfa - 1) * 100}`).bind(...deg).all();
  return json({ kayitlar: r.results, sayfa });
}
