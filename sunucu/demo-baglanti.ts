// Kişiye özel, süreli ADN ERP demo indirme bağlantıları.
// Demo dosyası herkese açık indirilmez: demo talep formunu dolduran kişiye (ya da panelden yöneticinin ürettiği) bir bağlantı verilir.
// Belirteç 32 rastgele bayttır; veritabanında yalnız SHA-256 özeti tutulur. Bağlantı süre, indirme sayısı ve iptalle sınırlıdır.
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { Ortam } from "./tipler.ts";
import { GUVENLIK_BASLIKLARI, IstekHatasi, govdeJson, json, sha256Hex, simdi, yeniId } from "./yanit.ts";
import { denetimYaz } from "./denetim.ts";

export const GECERLILIK_GUN = 7;
export const AZAMI_INDIRME = 5;

type GuncelSurum = { id: string; surum: string; dosya_anahtari: string | null; dosya_adi: string | null; boyut: number | null; sha256_dogrulanan: string | null };
type Baglanti = {
  id: string; belirtec_ozet: string; basvuru_id: string; olusturan: string; olusturma: string; son_gecerlilik: string; azami_indirme: number;
  indirme_sayisi: number; ilk_indirme: string | null; son_indirme: string | null; iptal: string | null; eposta_durumu: string; eposta_hata: string | null; eposta_zamani: string | null;
};

const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const BELIRTEC = /^[A-Za-z0-9_-]{43}$/;

export async function guncelDemo(ortam: Ortam): Promise<GuncelSurum | null> {
  const s = await ortam.DB.prepare("SELECT id, surum, dosya_anahtari, dosya_adi, boyut, sha256_dogrulanan FROM demo_surumleri WHERE guncel = 1 AND durum = 'yayinda'").first<GuncelSurum>();
  return s && s.dosya_anahtari ? s : null;
}

/** Sektöre özel demo: formda bu sektörü seçen kişiye, sürüm numarası bu ekle biten YAYINDAKİ sürüm verilir (ör. 18.0.0-gida). */
export const SEKTOR_DEMOLARI: Record<string, string> = { "Gıda üretimi": "-gida" };

/** Başvuruya uygun demo: sektörün kendi demosu yayındaysa o, değilse güncel (genel) demo. */
export async function basvuruDemosu(ortam: Ortam, basvuruId: string): Promise<GuncelSurum | null> {
  const b = await ortam.DB.prepare("SELECT ek FROM basvurular WHERE id = ?").bind(basvuruId).first<{ ek: string | null }>();
  let sektor: unknown;
  try { sektor = JSON.parse(b?.ek || "{}")?.sektor; } catch { sektor = undefined; }
  const son = typeof sektor === "string" && Object.hasOwn(SEKTOR_DEMOLARI, sektor) ? SEKTOR_DEMOLARI[sektor] : undefined;
  if (son) {
    const s = await ortam.DB.prepare("SELECT id, surum, dosya_anahtari, dosya_adi, boyut, sha256_dogrulanan FROM demo_surumleri WHERE durum = 'yayinda' AND dosya_anahtari IS NOT NULL AND surum LIKE ? ORDER BY yayin_tarihi DESC LIMIT 1").bind(`%${son}`).first<GuncelSurum>();
    if (s) return s;
  }
  return guncelDemo(ortam);
}

export const baglantiAdresi = (koken: string, belirtec: string) => `${koken.replace(/\/$/, "")}/api/demo/baglanti/${belirtec}`;

/** Yeni bağlantı üretir (başvurunun sektörüne uygun demoyla). Yayında demo yoksa null (bağlantı vermenin anlamı yok). */
export async function baglantiOlustur(ortam: Ortam, basvuruId: string, olusturan: string, koken: string) {
  const surum = await basvuruDemosu(ortam, basvuruId);
  if (!surum) return null;
  const belirtec = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const id = yeniId(), z = new Date();
  const son = new Date(z.getTime() + GECERLILIK_GUN * 86_400_000).toISOString();
  await ortam.DB.prepare("INSERT INTO demo_baglantilari (id, belirtec_ozet, basvuru_id, olusturan, olusturma, son_gecerlilik, azami_indirme) VALUES (?,?,?,?,?,?,?)")
    .bind(id, await sha256Hex(belirtec), basvuruId, olusturan, z.toISOString(), son, AZAMI_INDIRME).run();
  return { id, url: baglantiAdresi(koken, belirtec), sonGecerlilik: son, azamiIndirme: AZAMI_INDIRME, surum: surum.surum, dosyaAdi: surum.dosya_adi, boyut: surum.boyut, sha256: surum.sha256_dogrulanan };
}

type BaglantiBilgisi = NonNullable<Awaited<ReturnType<typeof baglantiOlustur>>>;

const tarihTr = (iso: string) => new Date(iso).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "long", timeStyle: "short" });

/** Bağlantıyı başvuru sahibine e-postayla gönderir (Resend). Sonuç bağlantı satırına yazılır; kişisel veri günlüğe yazılmaz. */
export async function baglantiEpostala(ortam: Ortam, b: BaglantiBilgisi, alici: { ad: string; eposta: string }): Promise<string> {
  let durum = "gonderildi", hata: string | null = null;
  if (!ortam.RESEND_API_KEY || !ortam.TALEP_GONDEREN) durum = "yapilandirilmamis";
  else {
    const metin = [
      `Merhaba ${alici.ad},`,
      "",
      "ADN ERP demo talebiniz için teşekkür ederiz. Demo kurulum dosyasını aşağıdaki size özel bağlantıdan indirebilirsiniz:",
      "",
      b.url,
      "",
      `Sürüm: ADN ERP ${b.surum}${b.dosyaAdi ? ` (${b.dosyaAdi})` : ""}`,
      `Bağlantı ${tarihTr(b.sonGecerlilik)} tarihine kadar ve en fazla ${b.azamiIndirme} indirme için geçerlidir.`,
      "",
      "Kurulumdan sonra giriş: kullanıcı adı demo, parola demo",
      ...(b.sha256 ? ["", `Dosya bütünlüğü (SHA-256): ${b.sha256}`, "Windows'ta doğrulamak için: certutil -hashfile <dosya> SHA256"] : []),
      "",
      "Bağlantıyı başkalarıyla paylaşmayın. Bu e-postayı siz istemediyseniz dikkate almayın.",
      "",
      "ADN Yazılım",
    ].join("\n");
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${ortam.RESEND_API_KEY}` },
        body: JSON.stringify({ from: ortam.TALEP_GONDEREN, to: [alici.eposta], subject: `ADN ERP ${b.surum} demo indirme bağlantınız`, text: metin, ...(ortam.TALEP_ALICI ? { reply_to: ortam.TALEP_ALICI } : {}) }),
      });
      if (!r.ok) throw new Error(`eposta ${r.status}`);
    } catch (e) {
      durum = "basarisiz"; hata = e instanceof Error ? e.message.slice(0, 120) : "bilinmiyor";
      console.error(`[demo-baglanti] ${b.id.slice(0, 8)}: ${hata}`);
    }
  }
  await ortam.DB.prepare("UPDATE demo_baglantilari SET eposta_durumu = ?, eposta_hata = ?, eposta_zamani = ? WHERE id = ?").bind(durum, hata, simdi(), b.id).run();
  return durum;
}

export const epostaYapilandirildi = (ortam: Ortam) => Boolean(ortam.RESEND_API_KEY && ortam.TALEP_GONDEREN);

/** Ziyaretçiye gösterilen sade hata sayfası (bağlantı e-postadan açıldığında JSON yerine). */
function hataSayfasi(baslik: string, aciklama: string, durum: number) {
  const kac = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${kac(baslik)} — ADN Yazılım</title>
<style>body{font-family:system-ui,"Segoe UI",sans-serif;background:#f5f7fb;color:#0b1f44;margin:0;display:grid;place-items:center;min-height:100vh}main{background:#fff;max-width:30rem;margin:1rem;padding:2rem;border-radius:12px;box-shadow:0 4px 24px rgba(11,31,68,.08)}h1{font-size:1.3rem;margin:0 0 .75rem}p{line-height:1.55;color:#33415c}a{display:inline-block;margin-top:1rem;background:#0066ff;color:#fff;padding:.6rem 1rem;border-radius:8px;text-decoration:none}</style></head>
<body><main><h1>${kac(baslik)}</h1><p>${kac(aciklama)}</p><a href="/adn-erp-demo/">Yeni demo bağlantısı iste</a></main></body></html>`;
  return new Response(html, { status: durum, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'", "x-robots-tag": "noindex", ...GUVENLIK_BASLIKLARI } });
}

/** GET /api/demo/baglanti/:belirtec (herkese açık, belirteçle). HEAD sayılmaz. */
export async function baglantiIndir(c: AcikIstek) {
  const belirtec = c.p.belirtec || "";
  if (!BELIRTEC.test(belirtec)) return hataSayfasi("Bağlantı geçersiz", "Bu indirme bağlantısı tanınmadı. Bağlantıyı eksiksiz kopyaladığınızdan emin olun.", 404);
  const b = await c.ortam.DB.prepare("SELECT * FROM demo_baglantilari WHERE belirtec_ozet = ?").bind(await sha256Hex(belirtec)).first<Baglanti>();
  if (!b) return hataSayfasi("Bağlantı geçersiz", "Bu indirme bağlantısı tanınmadı. Bağlantıyı eksiksiz kopyaladığınızdan emin olun.", 404);
  if (b.iptal) return hataSayfasi("Bağlantı kullanım dışı", "Bu indirme bağlantısı iptal edildi.", 410);
  if (Date.parse(b.son_gecerlilik) < Date.now()) return hataSayfasi("Bağlantının süresi doldu", "Bu indirme bağlantısının geçerlilik süresi sona erdi. Demo talep formundan yeni bir bağlantı isteyebilirsiniz.", 410);
  if (b.indirme_sayisi >= b.azami_indirme) return hataSayfasi("İndirme sınırına ulaşıldı", "Bu bağlantı izin verilen sayıda kullanıldı. Demo talep formundan yeni bir bağlantı isteyebilirsiniz.", 410);
  const s = await basvuruDemosu(c.ortam, b.basvuru_id);
  if (!s) return hataSayfasi("Demo şu anda indirilemiyor", "Demo sürümü güncelleniyor. Lütfen biraz sonra yeniden deneyin.", 503);
  const n = await c.ortam.DEMO.get(s.dosya_anahtari!);
  if (!n) return hataSayfasi("Demo şu anda indirilemiyor", "Dosya şu anda kullanılamıyor. Lütfen biraz sonra yeniden deneyin.", 503);
  if (c.istek.method === "GET") {
    const z = simdi();
    c.ctx.waitUntil(c.ortam.DB.batch([
      c.ortam.DB.prepare("UPDATE demo_baglantilari SET indirme_sayisi = indirme_sayisi + 1, ilk_indirme = COALESCE(ilk_indirme, ?), son_indirme = ? WHERE id = ?").bind(z, z, b.id),
      c.ortam.DB.prepare("UPDATE demo_surumleri SET indirme_sayisi = indirme_sayisi + 1 WHERE id = ?").bind(s.id),
    ]));
  }
  const ad = (s.dosya_adi || "adn-erp-demo.exe").replace(/[^A-Za-z0-9._-]/g, "_");
  return new Response(c.istek.method === "HEAD" ? null : n.body, {
    headers: {
      ...GUVENLIK_BASLIKLARI,
      "content-type": "application/octet-stream",
      "content-length": String(n.size),
      "content-disposition": `attachment; filename="${ad}"`,
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex",
      ...(s.sha256_dogrulanan ? { "x-adn-sha256": s.sha256_dogrulanan } : {}),
    },
  });
}

// ---------- Yönetim ----------
const kamusal = (b: Baglanti) => {
  const { belirtec_ozet: _ozet, ...geri } = b; void _ozet;
  const durum = b.iptal ? "iptal" : Date.parse(b.son_gecerlilik) < Date.now() ? "suresi-doldu" : b.indirme_sayisi >= b.azami_indirme ? "tukendi" : "gecerli";
  return { ...geri, durum };
};

/** GET /api/yonetim/basvurular/:id/demo-baglantilari */
export async function baglantiListe(c: YonetimIstegi) {
  const l = await c.ortam.DB.prepare("SELECT * FROM demo_baglantilari WHERE basvuru_id = ? ORDER BY olusturma DESC").bind(c.p.id).all<Baglanti>();
  const s = await basvuruDemosu(c.ortam, c.p.id!);
  return json({ baglantilar: l.results.map(kamusal), guncelDemo: s ? s.surum : null, eposta: epostaYapilandirildi(c.ortam), gecerlilikGun: GECERLILIK_GUN, azamiIndirme: AZAMI_INDIRME });
}

/** POST /api/yonetim/basvurular/:id/demo-baglantilari {eposta?: boolean} — bağlantı adresi YALNIZ bu yanıtta görünür. */
export async function baglantiUret(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  const b = await c.ortam.DB.prepare("SELECT id, ad, eposta, anonimlestirme FROM basvurular WHERE id = ?").bind(c.p.id).first<{ id: string; ad: string; eposta: string; anonimlestirme: string | null }>();
  if (!b) throw new IstekHatasi(404, "yok", "Başvuru bulunamadı.");
  if (b.anonimlestirme) throw new IstekHatasi(409, "anonim", "Kişisel verileri silinmiş başvuru için bağlantı üretilemez.");
  const yeni = await baglantiOlustur(c.ortam, b.id, c.k.kullaniciAdi, new URL(c.istek.url).origin);
  if (!yeni) throw new IstekHatasi(409, "demo-yok", "Yayında güncel bir demo sürümü yok. Önce ADN ERP demo ekranından bir sürüm yayınlayın.");
  const eposta = g.eposta === true ? await baglantiEpostala(c.ortam, yeni, b) : "gonderilmedi";
  await denetimYaz(c.ortam, c.istek, c.k, "demo-baglanti.olustur", "basvuru", b.id, { baglanti: yeni.id, eposta });
  return json({ url: yeni.url, sonGecerlilik: yeni.sonGecerlilik, eposta }, 201);
}

/** POST /api/yonetim/demo-baglantilari/:id/iptal */
export async function baglantiIptal(c: YonetimIstegi) {
  const r = await c.ortam.DB.prepare("UPDATE demo_baglantilari SET iptal = ? WHERE id = ? AND iptal IS NULL").bind(simdi(), c.p.id).run();
  if (!r.meta.changes) throw new IstekHatasi(404, "yok", "Bağlantı bulunamadı ya da zaten iptal edilmiş.");
  const b = await c.ortam.DB.prepare("SELECT basvuru_id FROM demo_baglantilari WHERE id = ?").bind(c.p.id).first<{ basvuru_id: string }>();
  await denetimYaz(c.ortam, c.istek, c.k, "demo-baglanti.iptal", "basvuru", b?.basvuru_id, { baglanti: c.p.id });
  return json({ tamam: true });
}
