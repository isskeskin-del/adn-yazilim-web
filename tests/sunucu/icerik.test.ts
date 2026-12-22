// Kabul: sayfa oluştur/taslak/yayınla/düzenle, makale, SEO alanları, 301, çöp kutusu, eşzamanlı düzenleme, medya yükleme ve güvenliği, yayın paketi.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { Istemci, PNG_1x1, YAYIN_OKUMA_ANAHTARI, medyaYukle, ortamKur, type TestOrtami, yoneticiKur } from "./yardimci.ts";
import { markdownIsle } from "../../src/lib/markdown.ts";
import { svgSorunu } from "../../sunucu/medya.ts";

let t: TestOrtami, y: Istemci;
before(async () => { t = await ortamKur(); y = await yoneticiKur(t.ortam); });
after(async () => { await t.kapat(); });

const paket = async () => {
  const c = new Istemci(t.ortam);
  return c.get("/api/yayin/paket", { basliklar: { authorization: `Bearer ${YAYIN_OKUMA_ANAHTARI}` } });
};
const icerik = (baslik: string, ek: Record<string, unknown> = {}) => ({
  seo: { baslik: `${baslik} | ADN Yazılım`, aciklama: "Sayfa açıklaması.", ogBaslik: "OG başlık", robots: "index" },
  hero: { etiket: "Etiket", baslik, aciklama: "Giriş metni." },
  bloklar: [{ tur: "metin", markdown: "Merhaba **dünya**." }, { tur: "cta", baslik: "Görüşelim", metin: "Bize yazın.", dugme: "İletişim", baglanti: "/iletisim/" }],
  ...ek,
});

describe("sayfalar", () => {
  let id = "", surum = "";
  it("taslak oluşturulur ve yayın paketinde görünmez", async () => {
    const r = await y.post("/api/yonetim/sayfalar", { baslik: "Kurumsal Çözümler" });
    assert.equal(r.durum, 201);
    assert.equal(r.govde.yol, "/kurumsal-cozumler/");
    id = r.govde.id;
    const g = await y.get(`/api/yonetim/sayfalar/${id}`);
    surum = g.govde.sayfa.surum;
    const k = await y.put(`/api/yonetim/sayfalar/${id}`, { surum, baslik: "Kurumsal Çözümler", icerik: icerik("Kurumsal Çözümler"), menude: true, sira: 15 });
    assert.equal(k.durum, 200, k.metin);
    surum = k.govde.surum;
    const p = await paket();
    assert.equal(p.durum, 200);
    assert.ok(!p.govde.sayfalar.some((s: { id: string }) => s.id === id), "taslak yayında değil");
  });

  it("SEO alanları kaydedilir, geçersiz alanlar reddedilir", async () => {
    const kotu = await y.put(`/api/yonetim/sayfalar/${id}`, { surum, icerik: icerik("X", { seo: { baslik: "x".repeat(200), canonical: "javascript:alert(1)" } }) });
    assert.equal(kotu.durum, 422);
    assert.ok(kotu.govde.alanlar["seo.baslik"]);
    assert.ok(kotu.govde.alanlar["seo.canonical"]);
    const g = await y.get(`/api/yonetim/sayfalar/${id}`);
    assert.equal(g.govde.sayfa.taslak.seo.baslik, "Kurumsal Çözümler | ADN Yazılım");
    assert.equal(g.govde.sayfa.taslak.seo.ogBaslik, "OG başlık");
  });

  it("ham HTML/betik bloğu kabul edilmez", async () => {
    const r = await y.put(`/api/yonetim/sayfalar/${id}`, { surum, icerik: icerik("X", { bloklar: [{ tur: "html", icerik: "<script>alert(1)</script>" }] }) });
    assert.equal(r.durum, 422);
    const l = await y.put(`/api/yonetim/sayfalar/${id}`, { surum, icerik: icerik("X", { bloklar: [{ tur: "cta", baslik: "a", dugme: "b", baglanti: "javascript:alert(1)" }] }) });
    assert.equal(l.durum, 422);
  });

  it("yayınlanır; sonraki düzenleme yayına alınana kadar yayındaki sürüm değişmez", async () => {
    assert.equal((await y.post(`/api/yonetim/sayfalar/${id}/yayinla`)).durum, 200);
    let p = await paket();
    const s = p.govde.sayfalar.find((x: { id: string }) => x.id === id);
    assert.equal(s.icerik.hero.baslik, "Kurumsal Çözümler");
    assert.equal(s.menude, true);
    const g = await y.get(`/api/yonetim/sayfalar/${id}`);
    const k = await y.put(`/api/yonetim/sayfalar/${id}`, { surum: g.govde.sayfa.surum, icerik: icerik("Kurumsal Çözümler 2") });
    assert.equal(k.durum, 200);
    p = await paket();
    assert.equal(p.govde.sayfalar.find((x: { id: string }) => x.id === id).icerik.hero.baslik, "Kurumsal Çözümler", "yayındaki sürüm korunur");
    surum = k.govde.surum;
  });

  it("eşzamanlı düzenleme: eski sürümle kaydetme reddedilir, veri ezilmez", async () => {
    const eski = surum;
    const k1 = await y.put(`/api/yonetim/sayfalar/${id}`, { surum: eski, icerik: icerik("Birinci") });
    assert.equal(k1.durum, 200);
    const k2 = await y.put(`/api/yonetim/sayfalar/${id}`, { surum: eski, icerik: icerik("İkinci") });
    assert.equal(k2.durum, 409);
    const g = await y.get(`/api/yonetim/sayfalar/${id}`);
    assert.equal(g.govde.sayfa.taslak.hero.baslik, "Birinci");
    surum = g.govde.sayfa.surum;
  });

  it("geçmişten geri alınır", async () => {
    const g = await y.get(`/api/yonetim/sayfalar/${id}`);
    const rev = g.govde.revizyonlar.find((r: { islem: string }) => r.islem === "yayinla");
    assert.ok(rev);
    assert.equal((await y.post(`/api/yonetim/revizyon/sayfa/${id}/${rev.id}/geri-al`)).durum, 200);
    const s = await y.get(`/api/yonetim/sayfalar/${id}`);
    assert.equal(s.govde.sayfa.taslak.hero.baslik, "Kurumsal Çözümler");
  });

  it("yol değişince 301 eklenir; silinince çöp kutusuna gider ve yönlendirilir; geri yüklenir", async () => {
    const g = await y.get(`/api/yonetim/sayfalar/${id}`);
    assert.equal((await y.put(`/api/yonetim/sayfalar/${id}`, { surum: g.govde.sayfa.surum, yol: "/cozumler/", icerik: g.govde.sayfa.taslak })).durum, 200);
    await y.post(`/api/yonetim/sayfalar/${id}/yayinla`);
    let yl = (await y.get("/api/yonetim/yonlendirmeler")).govde.yonlendirmeler;
    assert.ok(yl.some((r: { kaynak: string; hedef: string; kod: number }) => r.kaynak === "/kurumsal-cozumler/" && r.hedef === "/cozumler/" && r.kod === 301));
    assert.equal((await y.sil(`/api/yonetim/sayfalar/${id}?yonlendir=/hizmetler/`)).durum, 200);
    yl = (await y.get("/api/yonetim/yonlendirmeler")).govde.yonlendirmeler;
    assert.ok(yl.some((r: { kaynak: string; hedef: string }) => r.kaynak === "/cozumler/" && r.hedef === "/hizmetler/"));
    assert.ok(yl.some((r: { kaynak: string; hedef: string }) => r.kaynak === "/kurumsal-cozumler/" && r.hedef === "/hizmetler/"), "zincir kısaltıldı");
    assert.ok(!(await paket()).govde.sayfalar.some((x: { id: string }) => x.id === id));
    assert.equal((await y.sil(`/api/yonetim/sayfalar/${id}/kalici`)).durum, 200 /* çöp kutusundaysa */);
  });

  it("sistem yolları ve ayrılmış önekler özel sayfaya verilemez; sistem sayfası silinemez", async () => {
    for (const yol of ["/hakkimizda/", "/admin/x/", "/api/x/", "/urunler/yeni/"]) {
      const r = await y.post("/api/yonetim/sayfalar", { baslik: "Deneme", yol });
      assert.equal(r.durum, 422, yol);
    }
    const sid = "sistem-test";
    await t.ortam.DB.prepare("INSERT INTO sayfalar (id, tur, yol, baslik, durum, olusturma, guncelleme) VALUES (?, 'sistem', '/hakkimizda/', 'Hakkımızda', 'yayinda', ?, ?)").bind(sid, new Date().toISOString(), new Date().toISOString()).run();
    assert.equal((await y.sil(`/api/yonetim/sayfalar/${sid}`)).durum, 422);
    assert.equal((await y.post(`/api/yonetim/sayfalar/${sid}/yayindan-kaldir`)).durum, 422);
  });
});

describe("makaleler", () => {
  let id = "";
  it("kategori ve etiketle makale oluşturulur, SEO alanları yayın paketine taşınır", async () => {
    const k = await y.post("/api/yonetim/taksonomi/kategori", { ad: "ERP Rehberleri", aciklama: "ERP seçimi ve kurulumu." });
    assert.equal(k.durum, 201);
    const e = await y.post("/api/yonetim/taksonomi/etiket", { ad: "Stok Yönetimi" });
    const m = await y.post("/api/yonetim/makaleler", { baslik: "ERP Seçerken Sorulacak 10 Soru" });
    assert.equal(m.durum, 201);
    assert.equal(m.govde.slug, "erp-secerken-sorulacak-10-soru");
    id = m.govde.id;
    const g = await y.get(`/api/yonetim/makaleler/${id}`);
    const kaydet = await y.put(`/api/yonetim/makaleler/${id}`, {
      surum: g.govde.makale.surum, kategoriId: k.govde.id,
      icerik: { aciklama: "ERP seçiminde dikkat edilecekler.", govde: "## Giriş\n\nMetin <script>alert(1)</script> burada.", yazar: "ADN Yazılım", etiketler: [e.govde.id], ilgili: [],
        seo: { baslik: "ERP Seçimi Rehberi", aciklama: "ERP seçerken sorulacak sorular.", canonical: "https://adnyazilim.com/kaynaklar/erp-secimi/" } },
    });
    assert.equal(kaydet.durum, 200, kaydet.metin);
    assert.equal((await y.post(`/api/yonetim/makaleler/${id}/yayinla`)).durum, 200);
    const p = await paket();
    const mk = p.govde.makaleler.find((x: { id: string }) => x.id === id);
    assert.equal(mk.icerik.seo.baslik, "ERP Seçimi Rehberi");
    assert.equal(mk.kategoriId, k.govde.id);
    assert.ok(p.govde.kategoriler.some((x: { slug: string }) => x.slug === "erp-rehberleri"));
    // Gövde yayınlanırken ham HTML çalışmaz
    const html = markdownIsle(mk.icerik.govde).html;
    assert.ok(!html.includes("<script>") && html.includes("&lt;script&gt;"));
  });
  it("adres değişince 301 eklenir, ayrılmış adres reddedilir", async () => {
    const g = await y.get(`/api/yonetim/makaleler/${id}`);
    assert.equal((await y.put(`/api/yonetim/makaleler/${id}`, { surum: g.govde.makale.surum, slug: "sozluk", icerik: g.govde.makale.taslak })).durum, 422);
    assert.equal((await y.put(`/api/yonetim/makaleler/${id}`, { surum: g.govde.makale.surum, slug: "erp-secimi", icerik: g.govde.makale.taslak })).durum, 200);
    await y.post(`/api/yonetim/makaleler/${id}/yayinla`);
    const yl = (await y.get("/api/yonetim/yonlendirmeler")).govde.yonlendirmeler;
    assert.ok(yl.some((r: { kaynak: string; hedef: string }) => r.kaynak === "/kaynaklar/erp-secerken-sorulacak-10-soru/" && r.hedef === "/kaynaklar/erp-secimi/"));
  });
  it("yönlendirme döngüsü ve sistem yolu reddedilir", async () => {
    assert.equal((await y.post("/api/yonetim/yonlendirmeler", { kaynak: "/kaynaklar/erp-secimi/", hedef: "/kaynaklar/erp-secerken-sorulacak-10-soru/" })).durum, 422);
    assert.equal((await y.post("/api/yonetim/yonlendirmeler", { kaynak: "/admin/", hedef: "/" })).durum, 422);
    assert.equal((await y.post("/api/yonetim/yonlendirmeler", { kaynak: "/eski-urun/", hedef: "//kotu.example" })).durum, 422);
    assert.equal((await y.post("/api/yonetim/yonlendirmeler", { kaynak: "/eski-urun/", hedef: "/urunler/" })).durum, 201);
  });
});

describe("markdown güvenliği", () => {
  it("betik, olay ve javascript bağlantıları üretmez", () => {
    const { html } = markdownIsle('<img src=x onerror=alert(1)> [tık](javascript:alert(1)) ![x](https://kotu.example/a.png) <iframe src="//x"></iframe>');
    assert.ok(!/<img[^>]*onerror|href="javascript|<iframe|src="https:\/\/kotu/i.test(html), html);
  });
});

describe("medya", () => {
  let gorselId = "";
  it("PNG yüklenir, alt metin kaydedilir, /medya ile güvenli başlıklarla sunulur", async () => {
    const r = await medyaYukle(y, new Blob([PNG_1x1], { type: "image/png" }), "Kapak Görseli.png", { alt: "Kapak", genislik: "1", yukseklik: "1" });
    assert.equal(r.durum, 201, r.metin);
    gorselId = r.govde.id;
    assert.match(r.govde.anahtar, /^\d{4}\/\d{2}\/[a-f0-9]{8}-kapak-gorseli\.png$/);
    const { medyaSun } = await import("../../sunucu/medya.ts");
    const s = await medyaSun({ ortam: t.ortam, istek: new Request("https://x/medya/" + r.govde.anahtar), url: new URL("https://x"), p: { yol: r.govde.anahtar }, ctx: { waitUntil() {} } });
    assert.equal(s.status, 200);
    assert.equal(s.headers.get("content-type"), "image/png");
    assert.equal(s.headers.get("x-content-type-options"), "nosniff");
    assert.match(s.headers.get("content-security-policy")!, /sandbox/);
    const g = await y.put(`/api/yonetim/medya/${gorselId}`, { dosyaAdi: "Yeni ad.png", alt: "Ürün ekranı", aciklama: "Açıklama" });
    assert.equal(g.durum, 200);
    const l = await y.get("/api/yonetim/medya?ara=Ürün");
    assert.equal(l.govde.medya.length, 1);
  });
  it("içeriği türüyle uyuşmayan, desteklenmeyen ya da betikli dosyalar reddedilir", async () => {
    assert.equal((await medyaYukle(y, new Blob(["<html>"], { type: "image/png" }), "sahte.png")).durum, 415);
    assert.equal((await medyaYukle(y, new Blob(["MZ"], { type: "application/x-msdownload" }), "a.exe")).durum, 415);
    const svg = (s: string) => medyaYukle(y, new Blob([s], { type: "image/svg+xml" }), "logo.svg");
    assert.equal((await svg('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')).durum, 422);
    assert.equal((await svg('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>')).durum, 422);
    assert.equal((await svg('<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"/></svg>')).durum, 422);
    assert.equal((await svg('<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" fill="#14213d"/></svg>')).durum, 201);
    assert.equal(svgSorunu('<svg><image href="https://kotu.example/x.png"/></svg>'), "dış kaynağa bağlantı içeriyor");
  });
  it("kullanılan dosya silinemez; kullanılmayanlar listelenir; çöp kutusundan kalıcı silinir", async () => {
    const m = await y.post("/api/yonetim/sayfalar", { baslik: "Görselli Sayfa" });
    const g = await y.get(`/api/yonetim/sayfalar/${m.govde.id}`);
    await y.put(`/api/yonetim/sayfalar/${m.govde.id}`, { surum: g.govde.sayfa.surum, icerik: icerik("Görselli", { kapakGorsel: gorselId, bloklar: [{ tur: "gorsel", medyaId: gorselId, alt: "Ürün ekranı" }] }) });
    const d = await y.get(`/api/yonetim/medya/${gorselId}`);
    assert.equal(d.govde.kullanim.length, 1);
    assert.equal((await y.sil(`/api/yonetim/medya/${gorselId}`)).durum, 409);
    const kul = await y.get("/api/yonetim/medya?kullanilmayan=1");
    assert.ok(!kul.govde.medya.some((x: { id: string }) => x.id === gorselId));
    const svgId = kul.govde.medya[0].id;
    assert.equal((await y.sil(`/api/yonetim/medya/${svgId}`)).durum, 200);
    assert.equal((await y.post(`/api/yonetim/medya/${svgId}/geri-yukle`)).durum, 200);
    await y.sil(`/api/yonetim/medya/${svgId}`);
    const anahtar = (await t.ortam.DB.prepare("SELECT anahtar FROM medya WHERE id = ?").bind(svgId).first<{ anahtar: string }>())!.anahtar;
    assert.equal((await y.sil(`/api/yonetim/medya/${svgId}?kalici=1`)).durum, 200);
    assert.equal(await t.ortam.MEDYA.head(anahtar), null, "R2'den de silindi");
  });
});

describe("ayarlar ve yayın", () => {
  it("kurumsal ayarlar doğrulanır, taslak/yayın ayrıdır", async () => {
    assert.equal((await y.put("/api/yonetim/ayarlar/kurumsal", { deger: { markaAdi: "ADN Software", sosyal: [], gizlilikBaglantisi: true, kvkkBaglantisi: true } })).durum, 422);
    const r = await y.put("/api/yonetim/ayarlar/kurumsal", { deger: { markaAdi: "ADN Yazılım", eposta: "bilgi@adnyazilim.com", sosyal: [{ ad: "LinkedIn", url: "https://www.linkedin.com/company/ornek" }], gizlilikBaglantisi: true, kvkkBaglantisi: true } });
    assert.equal(r.durum, 200, r.metin);
    assert.equal((await paket()).govde.ayarlar.kurumsal, undefined, "yayınlanmadan pakette yok");
    assert.equal((await y.post("/api/yonetim/ayarlar/kurumsal/yayinla")).durum, 200);
    assert.equal((await paket()).govde.ayarlar.kurumsal.eposta, "bilgi@adnyazilim.com");
  });
  it("yayın paketi anahtarsız okunamaz; derleme kancası tanımsızsa açık hata verir", async () => {
    const c = new Istemci(t.ortam);
    assert.equal((await c.get("/api/yayin/paket")).durum, 401);
    assert.equal((await c.get("/api/yayin/paket", { basliklar: { authorization: "Bearer yanlis-anahtar-0123456789-abcdef" } })).durum, 401);
    const d = await y.get("/api/yonetim/yayin");
    assert.ok(d.govde.bekleyen.length > 0, "bekleyen değişiklikler listelenir");
    assert.equal((await y.post("/api/yonetim/yayin")).durum, 503);
  });
  it("derleme kancası çağrılır ve sık tetikleme engellenir", async () => {
    const asil = globalThis.fetch;
    const cagrilar: string[] = [];
    globalThis.fetch = (async (u: string) => { cagrilar.push(String(u)); return new Response("{}", { status: 200 }); }) as typeof fetch;
    (t.ortam as { YAYIN_TETIK_URL?: string }).YAYIN_TETIK_URL = "https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/test";
    try {
      assert.equal((await y.post("/api/yonetim/yayin")).durum, 200);
      assert.equal((await y.post("/api/yonetim/yayin")).durum, 429);
      assert.equal(cagrilar.length, 1);
      assert.equal((await y.get("/api/yonetim/yayin")).govde.bekleyen.length, 0);
    } finally { globalThis.fetch = asil; delete (t.ortam as { YAYIN_TETIK_URL?: string }).YAYIN_TETIK_URL; }
  });
  it("özet ekranı gerçek sayıları döndürür", async () => {
    const o = await y.get("/api/yonetim/ozet");
    assert.equal(o.durum, 200);
    assert.ok(o.govde.sayfalar.yayinda >= 1);
    assert.ok(o.govde.makaleler.yayinda >= 1);
    assert.equal(o.govde.guncelDemo, null);
  });
});
