// ADN Yazılım kurumsal kimlik üreticisi — SEÇİLEN KİMLİK: Seçenek A "Yörünge" (kullanıcı kararı 2026-12-22).
// Çıktılar: public/brand/*.svg|png (birincil), src/app/icon.svg|apple-icon.png|favicon.ico, public/og/varsayilan.png,
// (Marka seçenekleri karşılaştırması 2026-12-22 kapatıldı; eski seçenek dosyaları docs/arsiv/marka-secenekleri/ altında.)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import opentype from "opentype.js";
import { H, harfA, monogram } from "./geometry.mjs";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const REF = { lacivert: "#0B1F44", mavi: "#0066FF", turkuaz: "#00B4DB", gri: "#64748B", acikGri: "#F1F5F9" };
const f3 = (n) => Number(n.toFixed(3));

const yukle = (paket, dosya) => {
  const b = fs.readFileSync(path.join(KOK, "node_modules/@fontsource", paket, "files", dosya));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const mont600 = yukle("montserrat", "montserrat-latin-600-normal.woff");
const mont500 = yukle("montserrat", "montserrat-latin-500-normal.woff");
// Türkçe harfler (İ, ş, ğ…) latin-ext alt kümesinde: eksik glif oradan alınır.
const EK = new Map([[mont600, yukle("montserrat", "montserrat-latin-ext-600-normal.woff")], [mont500, yukle("montserrat", "montserrat-latin-ext-500-normal.woff")]]);
const glif = (font, ch) => { const g = font.charToGlyph(ch); return g.index === 0 && EK.has(font) ? [EK.get(font), EK.get(font).charToGlyph(ch)] : [font, g]; };

function metin(font, s, x, taban, capH, izleme = 0) {
  const boyut = capH / ((font.tables.os2.sCapHeight || font.unitsPerEm * 0.7) / font.unitsPerEm);
  let imlec = x, d = "";
  for (const ch of s) {
    const [f, g] = glif(font, ch);
    d += g.getPath(imlec, taban, boyut).toPathData(3);
    imlec += (g.advanceWidth / f.unitsPerEm) * boyut + izleme;
  }
  return { d, w: imlec - x - izleme, boyut };
}
/** Metni hedef genişliğe yayar (harf aralığı ile). */
function yayilmis(font, s, x, taban, capH, hedefW) {
  const ham = metin(font, s, 0, 0, capH).w;
  return metin(font, s, x, taban, capH, (hedefW - ham) / (s.length - 1));
}

// ---------------------------------------------------------------- A: Yörünge (referans uyarlaması)
// Amblem 100×100 kutuda: sivri tepeli A (çapraz çubuksuz) + soldan sağa yükselen, uçları incelen yörünge.
const YA = {
  govde: "M4 92L39 8H57L94 92H70L48 39L27 92Z",
  yorunge: "M18 90C34 66 62 50 104 45C66 56 44 70 30 95Z",
  // Yörüngenin önünden geçtiği yerde A'dan açılan boşluk (zemin renginde kontur yerine maske ile).
};
function yorungeAmblem({ zemin = null, govde = "url(#gA)", yorunge = "url(#gY)", duz = false, id = "a" } = {}) {
  const tanim = duz ? "" : `<defs><linearGradient id="gA-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A86FF"/><stop offset="1" stop-color="#0047C2"/></linearGradient><linearGradient id="gY-${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0066FF"/><stop offset="1" stop-color="${REF.turkuaz}"/></linearGradient></defs>`;
  const g = duz ? govde : `url(#gA-${id})`, y = duz ? yorunge : `url(#gY-${id})`;
  const maske = `<mask id="m-${id}"><rect x="-10" y="-10" width="130" height="120" fill="#fff"/><path d="${YA.yorunge}" fill="none" stroke="#000" stroke-width="7" stroke-linejoin="round"/><path d="${YA.yorunge}" fill="#000"/></mask>`;
  return { tanim: tanim + `<defs>${maske}</defs>`, govde: `<path d="${YA.govde}" fill="${g}" mask="url(#m-${id})"/><path d="${YA.yorunge}" fill="${y}"/>`, zemin };
}
// Yazı markası: ADN — A sivri tepeli özel çizim (referanstaki gibi çubuksuz), D ve N Montserrat SemiBold.
function yorungeYazi(x, taban, capH, alt = "YAZILIM", renk = REF.lacivert, altRenk = REF.lacivert) {
  const dn = metin(mont600, "DN", 0, 0, capH);
  const stem = capH * 0.165;
  const aW = capH * 1.02;
  const ic = (aW / 2 - stem * 1.05) * 2;
  const a = `M${f3(x)} ${f3(taban)}L${f3(x + aW / 2 - capH * 0.04)} ${f3(taban - capH)}H${f3(x + aW / 2 + capH * 0.04)}L${f3(x + aW)} ${f3(taban)}H${f3(x + aW - stem * 1.08)}L${f3(x + aW / 2)} ${f3(taban - capH + stem * 2.2)}L${f3(x + stem * 1.08)} ${f3(taban)}Z`;
  void ic;
  const bosluk = capH * 0.1;
  const dnYol = metin(mont600, "DN", x + aW + bosluk, taban, capH, capH * 0.05);
  const W = aW + bosluk + dnYol.w;
  const altCap = capH * 0.3;
  const altYol = yayilmis(mont500, alt, x + capH * 0.04, taban + capH * 0.36 + altCap, altCap, W - capH * 0.08);
  void dn;
  return { svg: `<path d="${a}" fill="${renk}"/><path d="${dnYol.d}" fill="${renk}"/><path d="${altYol.d}" fill="${altRenk}"/>`, W, Ht: capH * 1.36 + altCap };
}

function svg(vb, ic, baslik) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f3).join(" ")}" role="img" aria-label="${baslik}">${ic}</svg>\n`;
}

function secenekA(tur = "acik", alt = "YAZILIM") {
  const koyu = tur === "koyu";
  const am = yorungeAmblem({ id: `${tur}-${alt}` });
  const yaziRenk = koyu ? "#FFFFFF" : REF.lacivert;
  // Yatay: amblem (100 birim → 76 yükseklik) | ince ayraç | ADN / SOFTWARE
  const olcek = 0.76;
  const yazi = yorungeYazi(112, 52, 40, alt, yaziRenk, yaziRenk);
  const W = 112 + yazi.W + 4;
  const zemin = koyu ? `<rect x="-8" y="-6" width="${W + 16}" height="92" fill="${REF.lacivert}"/>` : "";
  return svg([-8, -6, W + 16, 92],
    `${am.tanim}${zemin}<g transform="translate(0 2) scale(${olcek})">${am.govde}</g><rect x="92" y="8" width="1.4" height="64" fill="${koyu ? "#3B5B8F" : "#C9D3E3"}"/>${yazi.svg}`, "ADN Yazılım");
}
function secenekAIkon() {
  const am = yorungeAmblem({ id: "ikon" });
  return svg([0, 0, 120, 120], `${am.tanim}<rect width="120" height="120" rx="24" fill="${REF.lacivert}"/><g transform="translate(16 18) scale(0.82)">${am.govde}</g>`, "ADN Yazılım");
}
function secenekADikey(tur = "acik") {
  const koyu = tur === "koyu";
  const am = yorungeAmblem({ id: `dikey-${tur}` });
  const yaziRenk = koyu ? "#FFFFFF" : REF.lacivert;
  const yazi = yorungeYazi(0, 150, 46, "YAZILIM", yaziRenk, yaziRenk);
  const W = yazi.W;
  return svg([-14, -10, W + 28, 202], `${am.tanim}${koyu ? `<rect x="-14" y="-10" width="${W + 28}" height="202" fill="${REF.lacivert}"/>` : ""}<g transform="translate(${(W - 92) / 2} 0) scale(0.92)">${am.govde}</g>${yazi.svg}`, "ADN Yazılım");
}

// ---------------------------------------------------------------- C: Birleşim
function secenekC(tur = "acik") {
  const koyu = tur === "koyu";
  const m = monogram(0);
  const harf = koyu ? "#FFFFFF" : REF.lacivert;
  const cubuk = koyu ? REF.turkuaz : REF.mavi;
  // ADN (24 yükseklik) altında SOFTWARE (Montserrat 500, ADN genişliğine yayılmış)
  const altCap = 5.4;
  const alt = yayilmis(mont500, "YAZILIM", 0.3, H + 5.5 + altCap, altCap, m.W - 0.6);
  // Solda karo amblem
  const a = harfA(0);
  const S = 36, ox = -(S + 9);
  const karo = `<rect x="${ox}" y="${(H + 5.5 + altCap - S) / 2}" width="${S}" height="${S}" rx="6" fill="${koyu ? "#14315F" : REF.lacivert}"/><g transform="translate(${ox + (S - a.W * 0.92) / 2} ${(H + 5.5 + altCap - S) / 2 + (S - H * 0.92) / 2 + 0.5}) scale(0.92)"><path d="${a.govde}" fill="#FFFFFF"/><path d="${a.tas.d}" fill="${REF.turkuaz}"/></g>`;
  const Ht = H + 5.5 + altCap;
  const zemin = koyu ? `<rect x="${ox - 6}" y="-6" width="${m.W - ox + 12}" height="${Ht + 12}" fill="${REF.lacivert}"/>` : "";
  return svg([ox - 6, -6, m.W - ox + 12, Ht + 12], `${zemin}${karo}<path d="${m.govde}" fill="${harf}"/><path d="${m.tas.d}" fill="${cubuk}"/><path d="${alt.d}" fill="${koyu ? "#B9C6DA" : REF.gri}"/>`, "ADN Yazılım");
}
function secenekCIkon() {
  const a = harfA(0);
  return svg([0, 0, 40, 40], `<rect width="40" height="40" rx="8" fill="${REF.lacivert}"/><g transform="translate(${(40 - a.W) / 2} ${(40 - H) / 2 + 0.6})"><path d="${a.govde}" fill="#FFFFFF"/><path d="${a.tas.d}" fill="${REF.turkuaz}"/></g>`, "ADN Yazılım");
}

// Seçim süreci tamamlandı (Seçenek A, 2026-12-22); marka seçenekleri sayfası kaldırıldı — yalnız seçilen kimlik üretilir.
// B/C seçeneklerinin çizim kodu tarihçe için dosyada kalır (scripts/brand/arsiv).
void secenekC; void secenekCIkon;
const dosyalar = {
  "a-yorunge-yatay.svg": secenekA("acik"),
  "a-yorunge-yatay-koyu.svg": secenekA("koyu"),
  "a-yorunge-dikey.svg": secenekADikey("acik"),
  "a-yorunge-dikey-koyu.svg": secenekADikey("koyu"),
  "a-yorunge-ikon.svg": secenekAIkon(),
};

// ================================================================ BİRİNCİL KİMLİK (Seçenek A)
const MARKA = path.join(KOK, "public", "brand");
const APP = path.join(KOK, "src", "app");
function tekRenk(renk, ad) {
  const am = yorungeAmblem({ duz: true, govde: renk, yorunge: renk, id: `tek-${ad}` });
  const yazi = yorungeYazi(112, 52, 40, "YAZILIM", renk, renk);
  const W = 112 + yazi.W + 4;
  return svg([-8, -6, W + 16, 92], `${am.tanim}<g transform="translate(0 2) scale(0.76)">${am.govde}</g><rect x="92" y="8" width="1.4" height="64" fill="${renk}"/>${yazi.svg}`, "ADN Yazılım");
}
function amblemSvg(tur) {
  const am = yorungeAmblem({ id: `amblem-${tur}`, ...(tur === "tek" ? { duz: true, govde: REF.lacivert, yorunge: REF.lacivert } : {}) });
  return svg([0, 0, 106, 100], `${am.tanim}${am.govde}`, "ADN Yazılım amblemi");
}
/** Küçük boyut (≤32 px) simgesi: degradesiz, yörünge boşluğu daha geniş — 16 px'te okunurluk için. */
function kucukIkon() {
  const id = "kucuk";
  const maske = `<defs><mask id="m-${id}"><rect x="-10" y="-10" width="130" height="120" fill="#fff"/><path d="${YA.yorunge}" fill="none" stroke="#000" stroke-width="12" stroke-linejoin="round"/></mask></defs>`;
  return svg([0, 0, 120, 120], `${maske}<rect width="120" height="120" rx="24" fill="${REF.lacivert}"/><g transform="translate(14 16) scale(0.84)"><path d="${YA.govde}" fill="#2F86FF" mask="url(#m-${id})"/><path d="${YA.yorunge}" fill="${REF.turkuaz}"/></g>`, "ADN Yazılım");
}
/** viewBox'ı tamamen kaplayan zemin dikdörtgenini kaldırır. */
function zeminsiz(s) { return s.replace(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="[\d.]+" height="[\d.]+" fill="#0B1F44"\/>/, ""); }
const birincil = {
  "adn-yazilim-logo.svg": dosyalar["a-yorunge-yatay.svg"],
  "adn-yazilim-logo-koyu-zemin.svg": dosyalar["a-yorunge-yatay-koyu.svg"],
  // Zemin dikdörtgeni olmayan koyu sürüm: degrade/koyu yüzeylerde (yönetim paneli) kutu görünmesin.
  "adn-yazilim-logo-koyu-seffaf.svg": zeminsiz(dosyalar["a-yorunge-yatay-koyu.svg"]),
  "adn-yazilim-logo-dikey.svg": dosyalar["a-yorunge-dikey.svg"],
  "adn-yazilim-logo-dikey-koyu-zemin.svg": dosyalar["a-yorunge-dikey-koyu.svg"],
  "adn-yazilim-logo-tek-renk.svg": tekRenk(REF.lacivert, "lacivert"),
  "adn-yazilim-logo-tek-renk-beyaz.svg": tekRenk("#FFFFFF", "beyaz"),
  "adn-yazilim-amblem.svg": amblemSvg("renkli"),
  "adn-yazilim-amblem-tek-renk.svg": amblemSvg("tek"),
  "adn-yazilim-uygulama-simgesi.svg": dosyalar["a-yorunge-ikon.svg"],
  "adn-yazilim-simge-kucuk.svg": kucukIkon(),
};
for (const [ad, s] of Object.entries(birincil)) fs.writeFileSync(path.join(MARKA, ad), s);
const pngYaz = (s, w, hedef, zemin) => {
  let p = sharp(Buffer.from(s), { density: 600 }).resize({ width: w });
  if (zemin) p = p.flatten({ background: zemin });
  return p.png({ compressionLevel: 9 }).toFile(hedef);
};
await pngYaz(birincil["adn-yazilim-logo.svg"], 1200, path.join(MARKA, "adn-yazilim-logo.png"));
await pngYaz(birincil["adn-yazilim-logo-koyu-zemin.svg"], 1200, path.join(MARKA, "adn-yazilim-logo-koyu-zemin.png"));
await pngYaz(birincil["adn-yazilim-logo-dikey.svg"], 800, path.join(MARKA, "adn-yazilim-logo-dikey.png"));
await pngYaz(birincil["adn-yazilim-uygulama-simgesi.svg"], 512, path.join(MARKA, "adn-yazilim-uygulama-simgesi-512.png"));
await pngYaz(birincil["adn-yazilim-uygulama-simgesi.svg"], 800, path.join(MARKA, "adn-yazilim-sosyal-profil.png"));

// Favicon ve uygulama simgeleri (Next.js dosya kuralları)
fs.writeFileSync(path.join(APP, "icon.svg"), birincil["adn-yazilim-simge-kucuk.svg"]);
await pngYaz(birincil["adn-yazilim-uygulama-simgesi.svg"], 180, path.join(APP, "apple-icon.png"));
const boyutlar = [16, 32, 48];
const icoPng = await Promise.all(boyutlar.map((b) => sharp(Buffer.from(b <= 32 ? birincil["adn-yazilim-simge-kucuk.svg"] : birincil["adn-yazilim-uygulama-simgesi.svg"]), { density: 600 }).resize(b, b).png().toBuffer()));
const bas = Buffer.alloc(6 + 16 * boyutlar.length);
bas.writeUInt16LE(0, 0); bas.writeUInt16LE(1, 2); bas.writeUInt16LE(boyutlar.length, 4);
let ofs = bas.length;
boyutlar.forEach((b, i) => { const o = 6 + 16 * i; bas.writeUInt8(b, o); bas.writeUInt8(b, o + 1); bas.writeUInt16LE(1, o + 4); bas.writeUInt16LE(32, o + 6); bas.writeUInt32LE(icoPng[i].length, o + 8); bas.writeUInt32LE(ofs, o + 12); ofs += icoPng[i].length; });
fs.writeFileSync(path.join(APP, "favicon.ico"), Buffer.concat([bas, ...icoPng]));

// Varsayılan paylaşım görseli (Open Graph, 1200×630) — sahte metrik/iddia yok; yalnız marka + slogan.
{
  const am = yorungeAmblem({ id: "og" });
  const yazi = yorungeYazi(0, 0, 1, "YAZILIM", "#fff", "#fff"); void yazi;
  const sl1 = metin(mont600, "İşinizi anlayan yazılım.", 96, 430, 44);
  const sl2 = metin(mont500, "Ürünler · Özel yazılım · Entegrasyon · Veri aktarımı", 96, 500, 22);
  const logo = `<g transform="translate(96 120) scale(1.9)">${am.govde}</g>`;
  const ad = yorungeYazi(330, 250, 92, "YAZILIM", "#FFFFFF", "#FFFFFF");
  const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">${am.tanim}<rect width="1200" height="630" fill="${REF.lacivert}"/><rect y="600" width="1200" height="30" fill="${REF.mavi}"/>${logo}<rect x="300" y="138" width="2" height="150" fill="#3B5B8F"/>${ad.svg}<path d="${sl1.d}" fill="#FFFFFF"/><path d="${sl2.d}" fill="#9FB3D1"/></svg>`;
  fs.mkdirSync(path.join(KOK, "public", "og"), { recursive: true });
  await sharp(Buffer.from(og), { density: 150 }).resize(1200, 630).png({ compressionLevel: 9 }).toFile(path.join(KOK, "public", "og", "varsayilan.png"));
}
console.log("Birincil kimlik (A) üretildi:", Object.keys(birincil).length, "SVG + PNG/ICO/OG");
