// Panelden gelen markdown'ın siteye güvenli dönüştürülmesi ve sistem sayfası listesinin tutarlılığı.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { markdownIsle } from "../../src/lib/markdown.ts";
import { SISTEM_SAYFALARI, SISTEM_YOLLARI } from "../../src/lib/sistem-sayfalari.ts";

test("markdown: ham HTML ve betik bağlantıları etkisizleşir", () => {
  const { html } = markdownIsle([
    "<script>alert(1)</script>",
    "<img src=x onerror=alert(1)>",
    "[a](javascript:alert(1)) [b](JAVASCRIPT:alert(1)) [c](data:text/html;base64,PHNjcmlwdD4=) [d](vbscript:x)",
    "![g](javascript:alert(1))",
    "<iframe src=//kotu.example></iframe>",
  ].join("\n\n"));
  assert.doesNotMatch(html, /<script|<img[^>]*onerror|<iframe/i);
  assert.doesNotMatch(html, /href="\s*(javascript|data|vbscript):/i);
  assert.doesNotMatch(html, /src="\s*javascript:/i);
});

test("markdown: dış bağlantılar güvenli rel ile, iç bağlantılar olduğu gibi", () => {
  const { html } = markdownIsle("[iç](/kaynaklar/erp-nedir/) [dış](https://ornek.example/)");
  assert.match(html, /href="\/kaynaklar\/erp-nedir\/"/);
  assert.match(html, /href="https:\/\/ornek\.example\/"[^>]*rel="[^"]*noopener/);
});

test("markdown: başlıklara bağlantı kimliği verilir ve içindekiler çıkar", () => {
  const { html, basliklar } = markdownIsle("## Giriş\n\nmetin\n\n## Sonuç", { basliklar: true });
  assert.equal(basliklar.length, 2);
  assert.match(html, /<h2 id="[^"]+">Giriş/);
});

test("sistem sayfaları: yollar benzersiz, eğik çizgiyle başlar ve biter, tohumda hepsi var", () => {
  assert.equal(new Set(SISTEM_YOLLARI).size, SISTEM_YOLLARI.length);
  for (const s of SISTEM_SAYFALARI) assert.match(s.yol, /^\/([a-z0-9-]+\/)*$/, s.yol);
  const tohum = fs.readFileSync("migrations-d1/0002_tohum.sql", "utf8");
  for (const y of SISTEM_YOLLARI) assert.ok(tohum.includes(`'${y}'`), `tohumda yok: ${y}`);
});
