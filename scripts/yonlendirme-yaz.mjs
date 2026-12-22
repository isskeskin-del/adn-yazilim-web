// Derleme sonrası: paneldeki 301/302 yönlendirmelerini out/_redirects dosyasının SONUNA ekler (elle yazılanlar korunur).
// Cloudflare Pages sınırı: 2.000 statik kural (panel 1.900'de durdurur).
import fs from "node:fs";
import path from "node:path";

const PAKET = path.resolve(".icerik", "paket.json"), HEDEF = path.resolve("out", "_redirects");
if (!fs.existsSync(PAKET) || !fs.existsSync(HEDEF)) { console.log("Panel yönlendirmesi yok."); process.exit(0); }
const { yonlendirmeler = [] } = JSON.parse(fs.readFileSync(PAKET, "utf8"));
const mevcut = fs.readFileSync(HEDEF, "utf8");
const kaynaklar = new Set(mevcut.split("\n").map((s) => s.trim().split(/\s+/)[0]).filter(Boolean));
const satirlar = [];
for (const y of yonlendirmeler) {
  // Boşluk/kontrol karakteri içeren kural dosyayı bozabileceği için atlanır (panel zaten reddeder).
  if (/\s/.test(y.kaynak + y.hedef) || ![301, 302].includes(y.kod) || kaynaklar.has(y.kaynak)) continue;
  satirlar.push(`${y.kaynak}   ${y.hedef}   ${y.kod}`);
  // Sonda eğik çizgisiz biçim de yönlendirilir.
  if (y.kaynak.endsWith("/") && y.kaynak.length > 1 && !kaynaklar.has(y.kaynak.slice(0, -1))) satirlar.push(`${y.kaynak.slice(0, -1)}   ${y.hedef}   ${y.kod}`);
}
if (satirlar.length) fs.writeFileSync(HEDEF, `${mevcut.trimEnd()}\n# --- Yönetim panelinden (otomatik) ---\n${satirlar.join("\n")}\n`);
console.log(`Panel yönlendirmeleri eklendi: ${satirlar.length} satır.`);
