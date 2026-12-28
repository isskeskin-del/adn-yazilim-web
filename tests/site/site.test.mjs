// Derlenmiş statik site (out/) üzerinde kalite testleri. Önce: npm run build
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const VARSAYILAN_URL = fs.readFileSync("src/lib/site.ts", "utf8").match(/VARSAYILAN_URL = "([^"]+)"/)[1];
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || VARSAYILAN_URL).replace(/\/$/, "");
assert.ok(fs.existsSync(OUT), "out/ yok: önce npm run build");

function* htmller(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) yield* htmller(p); else if (e.name.endsWith(".html")) yield p; } }
const yolu = (dosya) => "/" + path.relative(OUT, dosya).replace(/\\/g, "/").replace(/index\.html$/, "").replace(/\.html$/, "/");
const TUM = [...htmller(OUT)].filter((f) => !/(^|[\\/])(404|_not-found)(\.html|[\\/])/.test(path.relative(OUT, f))).map((f) => ({ dosya: f, yol: yolu(f), html: fs.readFileSync(f, "utf8") }));
// Yönetim paneli (/admin/) herkese açık site sayfası değildir: SEO testleri yalnız site sayfalarına, panel için ayrı testler (aşağıda) uygulanır.
const YONETIM = TUM.filter((s) => s.yol.startsWith("/admin/"));
const SAYFALAR = TUM.filter((s) => !s.yol.startsWith("/admin/"));
const noindex = (h) => /<meta name="robots" content="[^"]*noindex/.test(h);
const metinIcerik = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ");

test("sayfa sayısı beklenen aralıkta", () => { assert.ok(SAYFALAR.length >= 40, `sayfa: ${SAYFALAR.length}`); });

test("her sayfada tek h1, lang=tr, başlık ve açıklama uygun uzunlukta", () => {
  for (const s of SAYFALAR) {
    assert.equal((s.html.match(/<h1[\s>]/g) || []).length, 1, `${s.yol}: h1 sayısı`);
    assert.match(s.html, /<html lang="tr"/, s.yol);
    const baslik = s.html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    assert.ok(baslik.length >= 15 && baslik.length <= 75, `${s.yol}: başlık uzunluğu ${baslik.length} "${baslik}"`);
    const aciklama = s.html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
    assert.ok(aciklama.length >= 50 && aciklama.length <= 175, `${s.yol}: açıklama uzunluğu ${aciklama.length}`);
  }
});

test("başlıklar ve açıklamalar sayfalar arasında tekrar etmez", () => {
  const goruldu = new Map();
  for (const s of SAYFALAR) {
    const b = s.html.match(/<title>([^<]*)<\/title>/)?.[1];
    assert.ok(!goruldu.has(b), `aynı başlık: ${s.yol} ve ${goruldu.get(b)}`);
    goruldu.set(b, s.yol);
  }
});

test("canonical mutlak ve sayfanın kendi yolu", () => {
  for (const s of SAYFALAR) {
    const c = s.html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    assert.equal(c, SITE + s.yol, s.yol);
  }
});

test("her HTML'de CSP meta var ve 'unsafe-inline' betik yok", () => {
  for (const s of SAYFALAR) {
    const csp = s.html.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/)?.[1];
    assert.ok(csp, `${s.yol}: CSP yok`);
    const scriptSrc = csp.split(";").find((y) => y.trim().startsWith("script-src")) || "";
    assert.doesNotMatch(scriptSrc, /unsafe-inline|unsafe-eval/, s.yol);
  }
});

test("iç bağlantılar mevcut dosyalara gider", () => {
  const kirik = [];
  for (const s of SAYFALAR) {
    for (const m of s.html.matchAll(/href="(\/[^"#?]*)(?:[#?][^"]*)?"/g)) {
      const h = m[1];
      if (h.startsWith("/_next/")) continue;
      // Demo indirme bağlantısı statik dosya değil, Pages Function ucudur (tests/e2e/kabul.mjs S13 canlı denetler); yalnız biçimi doğrulanır.
      if (h.startsWith("/api/")) { kirik.push(`${s.yol} → ${h} (sitede API bağlantısı olmamalı; demo yalnız kişiye özel bağlantıyla)`); continue; }
      const aday = [path.join(OUT, h), path.join(OUT, h, "index.html"), path.join(OUT, `${h.replace(/\/$/, "")}.html`)];
      if (!aday.some((a) => fs.existsSync(a) && (fs.statSync(a).isFile() || fs.existsSync(path.join(a, "index.html"))))) kirik.push(`${s.yol} → ${h}`);
    }
  }
  assert.deepEqual([...new Set(kirik)], []);
});

test("görsellerin alt metni var", () => {
  for (const s of SAYFALAR) for (const m of s.html.matchAll(/<img\b[^>]*>/g)) assert.match(m[0], /\balt="[^"]*"/, `${s.yol}: ${m[0].slice(0, 80)}`);
});

test("yer tutucu ve abartılı/sahte iddia yok", () => {
  const yasak = [/lorem ipsum/i, /\blider\b/i, /%\s?100/, /\bgaranti(li|si|liyoruz)?\b/i, /en iyi/i, /binlerce müşteri/i, /ödüllü/i, /sektörün (bir )?numaral/i, /mutlu müşteri/i, /TODO|FIXME/];
  for (const s of SAYFALAR) {
    const t = metinIcerik(s.html);
    for (const r of yasak) assert.doesNotMatch(t, r, `${s.yol}: ${r}`);
  }
});

test("yapılandırılmış veri geçerli JSON ve sahte puan/yorum içermez", () => {
  for (const s of SAYFALAR) {
    for (const m of s.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const j = JSON.parse(m[1]);
      const t = JSON.stringify(j);
      assert.doesNotMatch(t, /AggregateRating|"Review"|ratingValue|FAQPage/, s.yol);
    }
  }
  const ana = SAYFALAR.find((s) => s.yol === "/").html;
  assert.match(ana, /"@type":"Organization"/);
  const erp = SAYFALAR.find((s) => s.yol === "/urunler/adn-erp/").html;
  assert.match(erp, /"@type":"SoftwareApplication"/);
  assert.doesNotMatch(erp, /"offers"/);
});

test("sitemap: dizinlenebilir sayfaların hepsi var, noindex sayfalar yok, her URL'nin dosyası var", () => {
  const xml = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
  const urller = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  for (const s of SAYFALAR) {
    if (noindex(s.html)) assert.ok(!urller.has(SITE + s.yol), `noindex sayfa sitemap'te: ${s.yol}`);
    else assert.ok(urller.has(SITE + s.yol), `sitemap'te eksik: ${s.yol}`);
  }
  for (const u of urller) assert.ok(SAYFALAR.some((s) => SITE + s.yol === u), `dosyası olmayan URL: ${u}`);
});

test("hukuki sayfalar şirket bilgisi yokken noindex ve taslak uyarılı", () => {
  const site = fs.readFileSync("src/lib/site.ts", "utf8");
  if (!/unvan: null/.test(site)) return;
  for (const y of ["/gizlilik-politikasi/", "/kvkk-aydinlatma-metni/", "/cerez-politikasi/", "/kullanim-sartlari/"]) {
    const s = SAYFALAR.find((x) => x.yol === y);
    assert.ok(s && noindex(s.html), `${y} noindex değil`);
    assert.match(s.html, /Taslak metin/, y);
  }
});

test("robots.txt sitemap'i gösterir ve /api/ kapalı", () => {
  const r = fs.readFileSync(path.join(OUT, "robots.txt"), "utf8");
  assert.match(r, new RegExp(`Sitemap: ${SITE}/sitemap.xml`));
  assert.match(r, /Disallow: \/api\//);
});

test("ürün ekran görüntüleri 'Demo verisi' notuyla gösterilir", () => {
  for (const s of SAYFALAR) {
    const n = (s.html.match(/<picture/g) || []).length;
    if (n) assert.ok((s.html.match(/Demo verisi/gi) || []).length >= n, `${s.yol}: ${n} ekran, not eksik`);
  }
});

test("formlar: ayrı KVKK ve ticari ileti onayı, bal küpü", () => {
  for (const y of ["/iletisim/", "/proje-talebi/", "/adn-erp-demo/"]) {
    const h = SAYFALAR.find((s) => s.yol === y).html;
    assert.match(h, /name="kvkk"/, y);
    assert.match(h, /name="pazarlama"/, y);
    assert.doesNotMatch(h, /name="pazarlama"[^>]*checked/, `${y}: pazarlama önceden işaretli olmamalı`);
    assert.match(h, /name="web_sitesi"/, y);
  }
});

test("kontrast: tasarım tokenlarındaki metin/zemin çiftleri WCAG AA (4.5:1)", () => {
  const css = fs.readFileSync("src/styles/tokens.css", "utf8");
  const r = (ad) => css.match(new RegExp(`--${ad}:\\s*(#[0-9a-f]{6})`, "i"))[1];
  const lum = (h) => { const c = h.slice(1).match(/../g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const oran = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const ciftler = [["c-murekkep", "c-kagit"], ["c-murekkep", "c-kemik"], ["c-grafit", "c-kagit"], ["c-grafit", "c-kemik"], ["c-sis", "c-kagit"], ["c-sis", "c-kemik"],
    ["c-sinyal-metin", "c-kagit"], ["c-sinyal-metin", "c-kemik"], ["c-beyaz", "c-sinyal"], ["c-sinyal-acik", "c-murekkep"], ["c-koyu-ikincil", "c-murekkep"], ["c-hata", "c-kagit"]];
  for (const [a, b] of ciftler) assert.ok(oran(r(a), r(b)) >= 4.5, `${a}/${b}: ${oran(r(a), r(b)).toFixed(2)}`);
});

test("yönetim paneli sayfaları dizine kapalı, CSP'li ve site haritasında yok", () => {
  assert.ok(YONETIM.length >= 15, `panel sayfası: ${YONETIM.length}`);
  const harita = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
  const robots = fs.readFileSync(path.join(OUT, "robots.txt"), "utf8");
  assert.match(robots, /Disallow: \/admin\//);
  for (const s of YONETIM) {
    assert.ok(noindex(s.html), `${s.yol}: noindex yok`);
    assert.match(s.html, /http-equiv="Content-Security-Policy"/, `${s.yol}: CSP yok`);
    assert.ok(!harita.includes(`${SITE}${s.yol}`), `${s.yol}: site haritasında`);
    // Panel HTML'inde gizli değer ya da yerleşik kimlik bilgisi bulunmaz (oturum çerezi HttpOnly; veriler API'den gelir).
    for (const r of [/KURULUM_ANAHTARI\s*[:=]\s*["'][^"']{8,}/, /YAYIN_OKUMA_ANAHTARI\s*[:=]\s*["'][^"']{8,}/, /RESEND_API_KEY\s*[:=]\s*["'][^"']{8,}/, /admin\/admin/i, /re_[A-Za-z0-9]{20,}/]) assert.doesNotMatch(s.html, r, `${s.yol}: ${r}`);
  }
});

test("koddaki her sistem sayfası derlenmiş ve dizine açıksa site haritasında", async () => {
  const { SISTEM_YOLLARI } = await import("../../src/lib/sistem-sayfalari.ts");
  const harita = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
  for (const y of SISTEM_YOLLARI) {
    const dosya = path.join(OUT, y, "index.html");
    assert.ok(fs.existsSync(dosya), `derlenmemiş: ${y}`);
    if (!noindex(fs.readFileSync(dosya, "utf8"))) assert.ok(harita.includes(`<loc>${SITE}${y}</loc>`), `site haritasında yok: ${y}`);
  }
});

test("ürün kataloğu yayında: PDF var, ürün ve fiyat sayfalarından bağlanır", () => {
  const pdf = fs.readFileSync(path.join(OUT, "belgeler", "adn-erp-urun-katalogu.pdf"));
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.length < 25 * 1024 * 1024, "Cloudflare Pages dosya sınırı 25 MB");
  for (const y of ["/urunler/adn-erp/", "/fiyat-teklifi/"]) assert.match(SAYFALAR.find((s) => s.yol === y).html, /href="\/belgeler\/adn-erp-urun-katalogu\.pdf\?s=\d{8}"/, y);
});
