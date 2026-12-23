// Beklenen özetler, aynı matrislerin bağımsız bir üreteçle (Python reportlab qrencoder; 80 örnek, sürüm 1–10, 8 maske) birebir karşılaştırılmasından sonra sabitlendi.
import { it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { karekod, karekodYolu } from "../../src/yonetim/karekod.ts";

const ozet = (m: string, k: number) => createHash("sha256").update(karekod(m, k).map((r) => r.map(Number).join("")).join("|")).digest("hex");

it("karekod matrisleri doğrulanmış örneklerle aynıdır", () => {
  assert.equal(ozet("merhaba dünya", 3), "e9c73f048f4f75dbc187cd3de5394d34f18a50f6500c4bbc23aa5dc7cc06a65e");
  assert.equal(ozet("k".repeat(120), 5), "b616e94db3dfcf1f811ea800cdff38e20dca1dbe5957d36076918ff8983192da");
  assert.equal(ozet("v".repeat(213), 7), "9d0c0fed786e6ef400ece6c73dd73629e5e64ac1db16275ae03dd7dddb02e8d4");
});
it("sığmayan metin reddedilir; SVG kenar boşluğu bırakır", () => {
  assert.throws(() => karekod("x".repeat(214)), /uzun/);
  assert.equal(karekodYolu("a").kenar, 21 + 8);
});
