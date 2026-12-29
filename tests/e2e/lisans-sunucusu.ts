// Yalnız yerel deneme: gerçek sunucu kodunu 127.0.0.1'de açar (bellekte D1). Kullanım: node --experimental-strip-types tests/e2e/lisans-sunucusu.ts <açık anahtar.pem>
// İlk satırda bağlantı bilgisini yazar; stdin kapanınca durur. POST /_panel/<yol> yönetici oturumuyla paneli çağırır.
import http from "node:http";
import fs from "node:fs";
import { GUCLU_PAROLA, Istemci, ortamKur, yoneticiKur } from "../sunucu/yardimci.ts";

const t = await ortamKur({ LISANS_GENEL_ANAHTAR: fs.readFileSync(process.argv[2]!, "utf8") }), y = await yoneticiKur(t.ortam), L = "/api/yonetim/lisans";
await t.ortam.DB.prepare("INSERT INTO iki_adim (kullanici_id, gizli, etkin, olusturma) SELECT id, 'x', 'x', 'x' FROM kullanicilar").run();
const musteri = (await y.post(`${L}/musteriler`, { unvan: "Deneme Gıda Ltd. Şti." })).govde.id, studyo = (await y.post(`${L}/studyo`, { ad: "Yerel", parola: GUCLU_PAROLA })).govde.anahtar;
const s = http.createServer(async (q, r) => {
  let g = ""; for await (const p of q) g += p;
  const panel = q.url!.startsWith("/_panel/"), i = panel ? y : new Istemci(t.ortam, "198.51.100.7"), a = q.headers.authorization;
  const v = await i.istek(q.method!, panel ? `${L}/${q.url!.slice(8)}` : q.url!, g ? JSON.parse(g) : undefined, panel ? {} : { csrf: false, koken: null, basliklar: a ? { authorization: a } : {} });
  r.writeHead(v.durum, { "content-type": "application/json" }).end(v.metin);
});
s.listen(0, "127.0.0.1", () => console.log(JSON.stringify({ adres: `http://127.0.0.1:${(s.address() as { port: number }).port}`, musteri, studyo })));
process.stdin.resume().on("end", async () => { s.close(); await t.kapat(); process.exit(0); });
