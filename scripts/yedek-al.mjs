// Dışa yedek: içerik veritabanını (D1) ve yayındaki medya dosyalarını yerel bir klasöre indirir.
// Görev zamanlayıcı (Windows) ya da cron ile günlük çalıştırılabilir. Sitede /admin/yedek ekranının otomatik karşılığıdır.
//   YEDEK_KAYNAK_URL  örn. https://adnyazilim.com
//   YEDEK_ANAHTARI    sunucudaki aynı adlı gizli değişken (yalnız bu uç noktayı açar)
//   YEDEK_KLASORU     varsayılan ./yedekler (depoya EKLENMEZ: .gitignore)
// Demo kurulum dosyaları (büyük) indirilmez; anahtarları listelenir. Özgün kurulum dosyalarınızı ayrıca saklayın.
import fs from "node:fs";
import path from "node:path";

const KAYNAK = (process.env.YEDEK_KAYNAK_URL || "").replace(/\/$/, "");
const ANAHTAR = process.env.YEDEK_ANAHTARI || "";
const KOK = path.resolve(process.env.YEDEK_KLASORU || "yedekler");
if (!KAYNAK || ANAHTAR.length < 24) { console.error("YEDEK_KAYNAK_URL ve YEDEK_ANAHTARI (≥24 karakter) gerekli."); process.exit(1); }

const zaman = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const klasor = path.join(KOK, zaman);
fs.mkdirSync(path.join(klasor, "medya"), { recursive: true });

const r = await fetch(`${KAYNAK}/api/yedek/betik`, { headers: { authorization: `Bearer ${ANAHTAR}` }, signal: AbortSignal.timeout(120_000) });
if (!r.ok) { console.error(`Yedek alınamadı: HTTP ${r.status}`); process.exit(1); }
const metin = await r.text();
const yedek = JSON.parse(metin);
if (yedek.tur !== "adn-yazilim-icerik-yedegi") { console.error("Beklenmeyen yanıt."); process.exit(1); }
fs.writeFileSync(path.join(klasor, "icerik.json"), metin);

let medya = 0, hata = 0;
for (const m of yedek.tablolar.medya ?? []) {
  if (m.silindi || !/^[0-9]{4}\/[0-9]{2}\/[a-z0-9-]+\.[a-z0-9]+$/.test(m.anahtar)) continue;
  try {
    const y = await fetch(`${KAYNAK}/medya/${m.anahtar}`, { signal: AbortSignal.timeout(60_000) });
    if (!y.ok) throw new Error(`HTTP ${y.status}`);
    const hedef = path.join(klasor, "medya", ...m.anahtar.split("/"));
    fs.mkdirSync(path.dirname(hedef), { recursive: true });
    fs.writeFileSync(hedef, Buffer.from(await y.arrayBuffer()));
    medya++;
  } catch (e) { hata++; console.error(`Medya indirilemedi: ${m.anahtar} (${e.message})`); }
}
const demolar = (yedek.tablolar.demo_surumleri ?? []).filter((d) => d.dosya_anahtari).map((d) => `${d.surum}\t${d.durum}\t${d.sha256_dogrulanan ?? d.sha256_beyan ?? ""}\t${d.dosya_anahtari}`);
fs.writeFileSync(path.join(klasor, "demo-dosyalari.tsv"), `surum\tdurum\tsha256\tr2_anahtari\n${demolar.join("\n")}\n`);
const sayilar = Object.entries(yedek.tablolar).map(([t, v]) => `${t}=${v.length}`).join(" ");
console.log(`Yedek: ${klasor}\n  ${sayilar}\n  medya dosyası: ${medya}${hata ? `, HATA: ${hata}` : ""}\n  demo kaydı: ${demolar.length} (dosyalar indirilmedi)`);
process.exit(hata ? 2 : 0);
