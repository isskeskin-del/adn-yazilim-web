// Derleme sonrası: Next 16 statik dışa aktarımı segment önyükleme dosyalarını "__next.a/b/__PAGE__.txt" klasör yapısında yazar,
// istemci ise "__next.a.b.__PAGE__.txt" düz adıyla ister. Statik barındırmada 404 olmaması için düz adlı kopyalar üretilir.
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
let sayi = 0;
function dolas(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (!e.isDirectory()) continue;
    if (e.name.startsWith("__next.")) duzle(p, d, e.name);
    else dolas(p);
  }
}
function duzle(klasor, ust, onek) {
  for (const e of fs.readdirSync(klasor, { withFileTypes: true })) {
    const p = path.join(klasor, e.name);
    const ad = `${onek}.${e.name}`;
    if (e.isDirectory()) duzle(p, ust, ad);
    else { const hedef = path.join(ust, ad); if (!fs.existsSync(hedef)) { fs.copyFileSync(p, hedef); sayi++; } }
  }
}
dolas(OUT);
console.log(`RSC önyükleme dosyaları düzleştirildi: ${sayi} kopya.`);

// Panelde hiç özel sayfa yokken üretilen yer tutucu ("[...ozel]" rotası) yayına çıkmaz.
for (const ad of fs.readdirSync(OUT)) {
  if (ad === "__ozel-sayfa-yok" || ad.startsWith("__ozel-sayfa-yok.")) { fs.rmSync(path.join(OUT, ad), { recursive: true, force: true }); console.log("Yer tutucu kaldırıldı:", ad); }
}
