// D1 tohum verisi üreteci → migrations-d1/0002_tohum.sql
// Sistem sayfaları (kodda tanımlı sayfaların panel kayıtları) ve depodaki Kaynak Merkezi makaleleri (src/content/kaynaklar/*.md)
// panele aktarılır. Kullanıcı/parola/ayar TOHUMLANMAZ (ilk yönetici /admin/kurulum ile açılır). INSERT OR IGNORE: tekrar çalıştırılabilir,
// panelde yapılmış düzenlemelerin üzerine YAZMAZ. Çalıştırma: npm run d1:tohum
import fs from "node:fs";
import path from "node:path";
import { SISTEM_SAYFALARI } from "../src/lib/sistem-sayfalari.ts";
import { BOS_SAYFA, makaleIcerigiDogrula, slugla } from "../src/lib/icerik-tipleri.ts";

const KLASOR = path.resolve("src", "content", "kaynaklar");
const q = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const ZAMAN = "2026-12-22T00:00:00.000Z";
const satirlar = ["-- OTOMATİK ÜRETİLDİ: scripts/d1-tohum.mjs (elle düzenlemeyin). Tekrar çalıştırılabilir.", ""];

const sayfaId = (yol) => `sistem-${yol === "/" ? "ana-sayfa" : yol.replace(/^\/|\/$/g, "").replace(/\//g, "--")}`;
for (const s of SISTEM_SAYFALARI) {
  const icerik = JSON.stringify(BOS_SAYFA);
  satirlar.push(`INSERT OR IGNORE INTO sayfalar (id, tur, yol, baslik, durum, menude, sira, taslak, yayindaki, yayin_tarihi, olusturma, guncelleme, guncelleyen) VALUES (${[
    sayfaId(s.yol), "sistem", s.yol, s.baslik, "yayinda", s.menu ? 1 : 0, s.menu?.sira ?? 100, icerik, JSON.stringify({ yol: s.yol, baslik: s.baslik, icerik: BOS_SAYFA }), ZAMAN, ZAMAN, ZAMAN, "tohum",
  ].map(q).join(", ")});`);
}
satirlar.push("");

const kategoriler = new Map();
for (const dosya of fs.readdirSync(KLASOR).filter((f) => f.endsWith(".md")).sort()) {
  const ham = fs.readFileSync(path.join(KLASOR, dosya), "utf8").replace(/\r\n/g, "\n");
  const m = ham.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`Frontmatter yok: ${dosya}`);
  const on = {};
  for (const satir of m[1].split("\n")) { const i = satir.indexOf(":"); if (i > 0) on[satir.slice(0, i).trim()] = satir.slice(i + 1).trim(); }
  const slug = dosya.replace(/\.md$/, "");
  const kSlug = slugla(on.kategori);
  if (!kategoriler.has(kSlug)) kategoriler.set(kSlug, { id: `kategori-${kSlug}`, ad: on.kategori, sira: (kategoriler.size + 1) * 10 });
  const icerik = makaleIcerigiDogrula({
    aciklama: on.aciklama, govde: m[2].trim(), yazar: on.yazar || "ADN Yazılım", okumaDk: on.okuma ? Number(on.okuma) : undefined, etiketler: [],
    ilgili: (on.ilgili || "").split(",").map((x) => x.trim()).filter(Boolean), seo: {},
  });
  const yayin = `${on.yayin}T09:00:00.000Z`, guncelleme = on.guncelleme ? `${on.guncelleme}T09:00:00.000Z` : yayin;
  const kategoriId = kategoriler.get(kSlug).id;
  satirlar.push(`INSERT OR IGNORE INTO makaleler (id, slug, baslik, durum, kategori_id, taslak, yayindaki, yayin_tarihi, olusturma, guncelleme, guncelleyen) VALUES (${[
    `makale-${slug}`, slug, on.baslik, "yayinda", kategoriId, JSON.stringify(icerik), JSON.stringify({ slug, baslik: on.baslik, kategoriId, icerik, guncelleme }), yayin, yayin, guncelleme, "tohum",
  ].map(q).join(", ")});`);
}
const katSatir = [...kategoriler].map(([slug, k]) => `INSERT OR IGNORE INTO kategoriler (id, slug, ad, aciklama, sira) VALUES (${[k.id, slug, k.ad, "", k.sira].map(q).join(", ")});`);
const cikti = [...satirlar.slice(0, 2), ...katSatir, "", ...satirlar.slice(2)].join("\n") + "\n";
fs.writeFileSync(path.resolve("migrations-d1", "0002_tohum.sql"), cikti);
console.log(`0002_tohum.sql: ${SISTEM_SAYFALARI.length} sistem sayfası, ${kategoriler.size} kategori, ${satirlar.filter((s) => s.includes("INTO makaleler")).length} makale.`);
