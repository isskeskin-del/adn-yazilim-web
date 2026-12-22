// YALNIZ YEREL GELİŞTİRME: /api/talep için yerel alıcı. Cloudflare fonksiyonunun aynı doğrulama kodunu kullanır,
// talepleri .data/talepler.jsonl dosyasına yazar (dışarı hiçbir şey göndermez). Kullanım:
//   node --experimental-strip-types scripts/dev-talep-sunucusu.mjs   (port 8788)
//   NEXT_PUBLIC_TALEP_URL=http://127.0.0.1:8788/api/talep npx next dev
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { talepDogrula, talepOzeti } from "../src/lib/talep.ts";

const PORT = Number(process.env.PORT || 8788);
const IZINLI = new Set(["http://127.0.0.1:3000", "http://localhost:3000"]);
const KAYIT = path.resolve(".data", "talepler.jsonl");
fs.mkdirSync(path.dirname(KAYIT), { recursive: true });

http.createServer((req, res) => {
  const origin = req.headers.origin || "";
  const cors = IZINLI.has(origin) ? { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type, x-adn-talep", "access-control-allow-methods": "POST" } : {};
  if (req.method === "OPTIONS") { res.writeHead(IZINLI.has(origin) ? 204 : 403, cors); return res.end(); }
  const json = (d, g) => { res.writeHead(d, { "content-type": "application/json; charset=utf-8", ...cors }); res.end(JSON.stringify(g)); };
  if (req.method !== "POST" || req.url !== "/api/talep") return json(404, { hata: "yok" });
  if (!IZINLI.has(origin)) return json(403, { hata: "koken" });
  if (req.headers["x-adn-talep"] !== "1") return json(403, { hata: "baslik" });
  let govde = "";
  req.on("data", (c) => { govde += c; if (govde.length > 16384) req.destroy(); });
  req.on("end", () => {
    let veri; try { veri = JSON.parse(govde); } catch { return json(400, { hata: "json" }); }
    const s = talepDogrula(veri);
    if (!s.gecerli) return json(422, { hata: "dogrulama", alanlar: s.hatalar });
    if (s.bot) return json(200, { tamam: true });
    fs.appendFileSync(KAYIT, JSON.stringify({ zaman: new Date().toISOString(), ...s.veri }) + "\n");
    console.log(talepOzeti(s.veri, new Date()).split("\n")[0]);
    json(200, { tamam: true });
  });
}).listen(PORT, "127.0.0.1", () => console.log(`Yerel talep alıcısı: http://127.0.0.1:${PORT}/api/talep → ${KAYIT}`));
