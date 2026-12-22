// ARŞİV (2026-12-22): Seçenek B "Sinyal çubuğu" üreticisi. Kullanıcı Seçenek A (Yörünge) seçti. ÇALIŞTIRMAYIN: çıktı yolları birincil marka dosyalarının üzerine yazar.
// ADN Software kurumsal kimlik varlıklarını üretir: SVG (kaynak) + PNG + favicon (ICO) + sosyal profil + varsayılan OG görseli.
// Çalıştırma: npm run brand   (çıktı: public/brand/, src/app/ simgeleri)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import opentype from "opentype.js";
import { H, harfA, monogram } from "../geometry.mjs";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const CIKTI = path.join(KOK, "public", "brand");
fs.mkdirSync(CIKTI, { recursive: true });

export const RENK = {
  murekkep: "#14202B",   // ana metin / koyu zemin
  kagit: "#F3F1EC",      // açık zemin
  sinyal: "#0E7C86",     // vurgu (açık zeminde)
  sinyalAcik: "#3BB7BF", // vurgu (koyu zeminde)
  grafit: "#4A5561",
};

const font = (dosya) => {
  const b = fs.readFileSync(path.join(KOK, "node_modules/@fontsource/ibm-plex-sans/files", dosya));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const plex500 = font("ibm-plex-sans-latin-500-normal.woff");
const plex600 = font("ibm-plex-sans-latin-600-normal.woff");

/** Metni, büyük harf yüksekliği `capH` olacak boyutta yola çevirir; taban çizgisi y=baseline. */
function metinYolu(f, metin, x, baseline, capH, izleme = 0) {
  const capOran = (f.tables.os2.sCapHeight || f.unitsPerEm * 0.7) / f.unitsPerEm;
  const boyut = capH / capOran;
  let imlec = x, d = "";
  for (const ch of metin) {
    const g = f.charToGlyph(ch);
    d += g.getPath(imlec, baseline, boyut).toPathData(3);
    imlec += (g.advanceWidth / f.unitsPerEm) * boyut + izleme;
  }
  return { d, genislik: imlec - x - izleme };
}

const svgSar = (vb, icerik, baslik) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" role="img" aria-labelledby="t"><title id="t">${baslik}</title>${icerik}</svg>\n`;
const renkler = (tur) =>
  tur === "koyu" ? { m: RENK.kagit, s: RENK.sinyalAcik, a: "#B9C2CB" }
  : tur === "tek" ? { m: RENK.murekkep, s: RENK.murekkep, a: RENK.murekkep }
  : tur === "tek-beyaz" ? { m: "#FFFFFF", s: "#FFFFFF", a: "#FFFFFF" }
  : { m: RENK.murekkep, s: RENK.sinyal, a: RENK.grafit };

// --- 1) Yatay ana logo: ADN + Software (taban çizgisi ortak)
function yatay(tur) {
  const r = renkler(tur);
  const m = monogram(0);
  const bosluk = 7.2;
  const yazi = metinYolu(plex500, "Software", m.W + bosluk, H, 13.2, 0.15);
  const W = m.W + bosluk + yazi.genislik;
  const pad = 2;
  return svgSar([-pad, -pad, +(W + 2 * pad).toFixed(2), H + 2 * pad],
    `<path d="${m.govde}" fill="${r.m}"/><path d="${m.tas.d}" fill="${r.s}"/><path d="${yazi.d}" fill="${r.a}"/>`, "ADN Software");
}

// --- 2) Dikey / kompakt: ADN üstte, SOFTWARE altta (ADN genişliğine yayılır)
function dikey(tur) {
  const r = renkler(tur);
  const m = monogram(0);
  const capH = 5.2, harf = "SOFTWARE";
  const ham = metinYolu(plex600, harf, 0, 0, capH, 0).genislik;
  const izleme = (m.W - ham) / (harf.length - 1);
  const yazi = metinYolu(plex600, harf, 0, H + 6 + capH, capH, izleme);
  const pad = 2, Ht = H + 6 + capH;
  return svgSar([-pad, -pad, +(m.W + 2 * pad).toFixed(2), +(Ht + 2 * pad).toFixed(2)],
    `<path d="${m.govde}" fill="${r.m}"/><path d="${m.tas.d}" fill="${r.s}"/><path d="${yazi.d}" fill="${r.a}"/>`, "ADN Software");
}

// --- 3) Amblem: sinyal çubuklu A (zeminsiz ya da kare karo)
function amblem(tur, karo = false) {
  const r = renkler(tur);
  const a = harfA(0);
  if (!karo) {
    const pad = 1;
    return svgSar([-pad, -pad, a.W + 2 * pad, H + 2 * pad], `<path d="${a.govde}" fill="${r.m}"/><path d="${a.tas.d}" fill="${r.s}"/>`, "ADN Software amblemi");
  }
  // Karo: 40×40, köşe yarıçapı 6; A optik olarak ortalanır (taban hafif aşağıda).
  const S = 40, olcek = 0.98, gx = (S - a.W * olcek) / 2, gy = (S - H * olcek) / 2 + 0.6;
  const zemin = tur === "koyu" ? RENK.murekkep : tur === "acik" ? RENK.kagit : RENK.murekkep;
  const harfRenk = tur === "acik" ? RENK.murekkep : RENK.kagit;
  const cubuk = tur === "acik" ? RENK.sinyal : RENK.sinyalAcik;
  return svgSar([0, 0, S, S],
    `<rect width="${S}" height="${S}" rx="6" fill="${zemin}"/><g transform="translate(${gx.toFixed(3)} ${gy.toFixed(3)}) scale(${olcek})"><path d="${a.govde}" fill="${harfRenk}"/><path d="${a.tas.d}" fill="${cubuk}"/></g>`,
    "ADN Software");
}

const dosyalar = {
  "adn-software-logo.svg": yatay("acik"),
  "adn-software-logo-koyu-zemin.svg": yatay("koyu"),
  "adn-software-logo-tek-renk.svg": yatay("tek"),
  "adn-software-logo-tek-renk-beyaz.svg": yatay("tek-beyaz"),
  "adn-software-logo-dikey.svg": dikey("acik"),
  "adn-software-logo-dikey-koyu-zemin.svg": dikey("koyu"),
  "adn-software-amblem.svg": amblem("acik"),
  "adn-software-amblem-koyu-zemin.svg": amblem("koyu"),
  "adn-software-amblem-tek-renk.svg": amblem("tek"),
  "adn-software-amblem-karo.svg": amblem("koyu", true),
  "adn-software-amblem-karo-acik.svg": amblem("acik", true),
};
for (const [ad, icerik] of Object.entries(dosyalar)) fs.writeFileSync(path.join(CIKTI, ad), icerik);

// --- Raster çıktılar
const png = (svg, genislik, hedef, zemin) => {
  let s = sharp(Buffer.from(svg), { density: 600 }).resize({ width: genislik });
  if (zemin) s = s.flatten({ background: zemin });
  return s.png({ compressionLevel: 9 }).toFile(hedef);
};
await png(dosyalar["adn-software-logo.svg"], 1200, path.join(CIKTI, "adn-software-logo.png"));
await png(dosyalar["adn-software-logo-koyu-zemin.svg"], 1200, path.join(CIKTI, "adn-software-logo-koyu-zemin.png"), RENK.murekkep);
await png(dosyalar["adn-software-logo-dikey.svg"], 800, path.join(CIKTI, "adn-software-logo-dikey.png"));
await png(dosyalar["adn-software-amblem-karo.svg"], 512, path.join(CIKTI, "adn-software-amblem-512.png"));

// Sosyal medya profil görseli (800×800): karo amblem + kâğıt kenar boşluğu yok (platformlar daireye kırpar → amblem ortada ve %62).
const sosyal = svgSar([0, 0, 800, 800],
  `<rect width="800" height="800" fill="${RENK.murekkep}"/><g transform="translate(${(800 - 22 * 20.5) / 2} ${(800 - 24 * 20.5) / 2 + 12}) scale(20.5)"><path d="${harfA(0).govde}" fill="${RENK.kagit}"/><path d="${harfA(0).tas.d}" fill="${RENK.sinyalAcik}"/></g>`, "ADN Software");
fs.writeFileSync(path.join(CIKTI, "adn-software-sosyal-profil.svg"), sosyal);
await png(sosyal, 800, path.join(CIKTI, "adn-software-sosyal-profil.png"));

// Favicon/uygulama simgeleri (Next.js dosya kuralları: src/app/icon.png, apple-icon.png, favicon.ico)
const APP = path.join(KOK, "src", "app");
fs.mkdirSync(APP, { recursive: true });
fs.writeFileSync(path.join(APP, "icon.svg"), dosyalar["adn-software-amblem-karo.svg"]);
await png(dosyalar["adn-software-amblem-karo.svg"], 180, path.join(APP, "apple-icon.png"));
// ICO: 16, 32, 48 PNG gömülü (Vista+ PNG-in-ICO biçimi)
const boyutlar = [16, 32, 48];
const pngler = await Promise.all(boyutlar.map((b) => sharp(Buffer.from(dosyalar["adn-software-amblem-karo.svg"]), { density: 600 }).resize(b, b).png().toBuffer()));
const baslik = Buffer.alloc(6 + 16 * boyutlar.length);
baslik.writeUInt16LE(0, 0); baslik.writeUInt16LE(1, 2); baslik.writeUInt16LE(boyutlar.length, 4);
let ofset = baslik.length;
boyutlar.forEach((b, i) => {
  const o = 6 + 16 * i;
  baslik.writeUInt8(b, o); baslik.writeUInt8(b, o + 1); baslik.writeUInt8(0, o + 2); baslik.writeUInt8(0, o + 3);
  baslik.writeUInt16LE(1, o + 4); baslik.writeUInt16LE(32, o + 6);
  baslik.writeUInt32LE(pngler[i].length, o + 8); baslik.writeUInt32LE(ofset, o + 12);
  ofset += pngler[i].length;
});
fs.writeFileSync(path.join(APP, "favicon.ico"), Buffer.concat([baslik, ...pngler]));

// Bileşenlerde kullanılacak yol verisi (React logosu aynı geometriden beslenir → tek kaynak)
const m = monogram(0), a = harfA(0);
const yazi = metinYolu(plex500, "Software", m.W + 7.2, H, 13.2, 0.15);
const veri = { H, monogram: { d: m.govde, sinyal: m.tas.d, W: m.W }, amblem: { d: a.govde, sinyal: a.tas.d, W: a.W }, software: { d: yazi.d, W: m.W + 7.2 + yazi.genislik } };
fs.writeFileSync(path.join(KOK, "src", "lib", "brand-geometry.json"), JSON.stringify(veri, null, 1) + "\n");
console.log("Marka varlıkları üretildi:", Object.keys(dosyalar).length, "SVG +", "PNG/ICO");
