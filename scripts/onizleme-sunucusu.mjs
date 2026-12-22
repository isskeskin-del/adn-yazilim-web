// YALNIZ YEREL: derlenmiş out/ klasörünü yayındaki gibi sunar (sonda / yönlendirmesi, _headers güvenlik başlıkları, 404)
// ve /api/talep ucunu Cloudflare fonksiyonuyla AYNI doğrulama koduyla taklit eder (talepler .data/talepler.jsonl'e yazılır).
//   npm run build && node --experimental-strip-types scripts/onizleme-sunucusu.mjs   → http://127.0.0.1:4173
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { hizSiniriOlustur, talepDogrula } from "../src/lib/talep.ts";

const OUT = path.resolve("out"), PORT = Number(process.env.PORT || 4173), KOKEN = `http://127.0.0.1:${PORT}`;
const TUR = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml" };
const BASLIK = {};
for (const satir of fs.readFileSync(path.join(OUT, "_headers"), "utf8").split("\n").slice(0)) { const m = satir.match(/^\s{2}([\w-]+):\s*(.+)$/); if (m && !("Cache-Control" === m[1])) BASLIK[m[1]] ??= m[2]; }
delete BASLIK["Strict-Transport-Security"];
const sinir = hizSiniriOlustur(5, 10 * 60 * 1000);
const KAYIT = path.resolve(".data", "talepler.jsonl");

http.createServer((req, res) => {
  const url = new URL(req.url, KOKEN);
  if (url.pathname === "/api/talep") {
    const json = (d, g) => { res.writeHead(d, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }); res.end(JSON.stringify(g)); };
    if (req.method !== "POST") return json(405, { hata: "yontem" });
    if (req.headers.origin !== KOKEN) return json(403, { hata: "koken" });
    if (req.headers["x-adn-talep"] !== "1") return json(403, { hata: "baslik" });
    if (!String(req.headers["content-type"]).startsWith("application/json")) return json(415, { hata: "tur" });
    let g = ""; req.on("data", (c) => { g += c; if (g.length > 16384) req.destroy(); });
    return req.on("end", () => {
      if (!sinir(req.socket.remoteAddress || "")) return json(429, { hata: "cok-fazla", mesaj: "Kısa sürede çok fazla talep gönderildi." });
      let v; try { v = JSON.parse(g); } catch { return json(400, { hata: "json" }); }
      const s = talepDogrula(v);
      if (!s.gecerli) return json(422, { hata: "dogrulama", alanlar: s.hatalar });
      if (!s.bot) { fs.mkdirSync(path.dirname(KAYIT), { recursive: true }); fs.appendFileSync(KAYIT, JSON.stringify({ zaman: new Date().toISOString(), ...s.veri }) + "\n"); }
      json(200, { tamam: true });
    });
  }
  let p = decodeURIComponent(url.pathname);
  let dosya = path.join(OUT, p);
  if (!dosya.startsWith(OUT)) { res.writeHead(400); return res.end(); }
  if (fs.existsSync(dosya) && fs.statSync(dosya).isDirectory()) {
    if (!p.endsWith("/")) { res.writeHead(308, { location: p + "/" + url.search }); return res.end(); }
    dosya = path.join(dosya, "index.html");
  } else if (!fs.existsSync(dosya) && fs.existsSync(path.join(OUT, p, "index.html"))) { res.writeHead(308, { location: p + "/" }); return res.end(); }
  let durum = 200;
  if (!fs.existsSync(dosya)) { dosya = path.join(OUT, "404.html"); durum = 404; }
  const tur = TUR[path.extname(dosya)] || "application/octet-stream";
  // Cloudflare gibi: metin türlerini brotli ile sıkıştır (gerçekçi ölçüm için)
  const sikistir = /text|javascript|json|xml|svg/.test(tur) && /\bbr\b/.test(String(req.headers["accept-encoding"]));
  res.writeHead(durum, { "content-type": tur, ...BASLIK, ...(sikistir ? { "content-encoding": "br", vary: "accept-encoding" } : {}) });
  const akis = fs.createReadStream(dosya);
  (sikistir ? akis.pipe(zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })) : akis).pipe(res);
}).listen(PORT, "127.0.0.1", () => console.log(`Önizleme: ${KOKEN}/`));
