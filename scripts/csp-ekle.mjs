// Derleme sonrası: out/**/*.html içindeki her satır içi <script> için sha256 özeti hesaplar ve sayfaya <meta> CSP ekler.
// Statik dışa aktarımda nonce üretilemediği için özet (hash) yöntemi kullanılır. 'unsafe-inline' betik YOKTUR.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const OUT = path.resolve("out");
if (!fs.existsSync(OUT)) { console.error("out/ yok: önce next build"); process.exit(1); }
const turnstile = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
const talepUrl = process.env.NEXT_PUBLIC_TALEP_URL;
const talepKoken = talepUrl && /^https?:\/\//.test(talepUrl) ? new URL(talepUrl).origin : null;
// Panelden Cloudflare Web Analytics jetonu girildiyse işaretçi betiğine izin verilir (çerezsiz).
let analitik = false;
try { analitik = Boolean(JSON.parse(fs.readFileSync(path.resolve(".icerik", "paket.json"), "utf8")).ayarlar?.seo?.cloudflareAnalitikJetonu); } catch { /* paket yok */ }

function* htmller(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) yield* htmller(p); else if (e.name.endsWith(".html")) yield p; } }

// Kritik yazı tipleri (Türkçe metin her sayfada latin + latin-ext ister) önceden yüklenir.
const MEDYA = path.join(OUT, "_next", "static", "media");
const ONYUKLE_ACIK = process.env.YAZI_ONYUKLE !== "0"; // ölçüm 2026-12-22: önyükleme kapalıyken CLS geri geliyor; varsayılan açık
const onyukle = ONYUKLE_ACIK && fs.existsSync(MEDYA) ? fs.readdirSync(MEDYA).filter((f) => /^montserrat-(latin|tr-ek)-wght\..*\.woff2$/.test(f)) : [];
const onyukleHtml = onyukle.map((f) => `<link rel="preload" href="/_next/static/media/${f}" as="font" type="font/woff2" crossorigin="">`).join("");
let sayfa = 0, ozetSayisi = 0;
for (const dosya of htmller(OUT)) {
  let html = fs.readFileSync(dosya, "utf8");
  if (html.includes('http-equiv="Content-Security-Policy"')) continue;
  const yonetim = path.relative(OUT, dosya).split(path.sep)[0] === "admin";
  const ozetler = new Set();
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/type="application\/ld\+json"/.test(m[1])) continue; // yürütülmez; CSP kapsamında değil
    ozetler.add(`'sha256-${crypto.createHash("sha256").update(m[2], "utf8").digest("base64")}'`);
  }
  ozetSayisi += ozetler.size;
  const yonergeler = [
    "default-src 'self'",
    `script-src 'self' ${[...ozetler].join(" ")}${turnstile && !yonetim ? " https://challenges.cloudflare.com" : ""}${analitik && !yonetim ? " https://static.cloudflareinsights.com" : ""}`.trim(),
    "style-src 'self' 'unsafe-inline'", // React style={{}} öznitelikleri için; betik değil
    // Panel: yüklemeden önce yerel önizleme (blob:) gösterilir.
    yonetim ? "img-src 'self' data: blob:" : "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${talepKoken && !yonetim ? ` ${talepKoken}` : ""}${analitik && !yonetim ? " https://cloudflareinsights.com" : ""}`,
    `frame-src ${turnstile ? "https://challenges.cloudflare.com" : "'none'"}`,
    "object-src 'none'",
    "base-uri 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
  html = html.replace(/<head>/, `<head><meta http-equiv="Content-Security-Policy" content="${yonergeler}">${onyukleHtml}`);
  fs.writeFileSync(dosya, html);
  sayfa++;
}
console.log(`CSP eklendi: ${sayfa} sayfa, ${ozetSayisi} satır içi betik özeti; önyüklenen yazı tipi: ${onyukle.length}.`);
