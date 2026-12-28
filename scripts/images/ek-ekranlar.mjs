// 28.12.2026'da ayrı çekilen ekranlar (uydurma gıda demosu verisi). Yalnız kendi kayıtlarını ekler, diğer ekranlara dokunmaz.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const KAYNAK = process.env.ADN_EK_EKRAN_KAYNAK || path.resolve(KOK, "../ekranlar");
const HEDEF = path.join(KOK, "public", "images", "urun");
const EKRANLAR = {
  "recete-studyosu": { dosya: "recete-studyosu.png", baslik: "Reçete Stüdyosu", dar: [445, 445, 980, 425],
    alt: "ADN ERP Reçete Stüdyosu: malzeme listesi, reçete satırları, fire oranı ve anında hesaplanan birim maliyet" },
  "parti-emirleri": { dosya: "sektorel-uretim.png", baslik: "Gıdada parti emirleri", dar: [30, 400, 1000, 285],
    alt: "ADN ERP gıda üretimi ekranı: parti emirleri, planlanan ve gerçekleşen miktar, birim maliyet ve seçili partinin tüketimi" },
  "tebligat": { dosya: "tebligat.png", baslik: "Tebligat Takip Merkezi", dar: [18, 197, 910, 160],
    alt: "ADN ERP Tebligat Takip Merkezi: GİB, SGK ve UETS tebligatları, son gün ve kalan süre" },
};
const YOL = path.join(KOK, "src", "lib", "screenshots.json");
const manifest = JSON.parse(fs.readFileSync(YOL, "utf8"));
for (const [ad, e] of Object.entries(EKRANLAR)) {
  const kaynak = path.join(KAYNAK, e.dosya);
  const { width, height } = await sharp(kaynak).metadata();
  const yaz = async (t, isim) => { await t.clone().avif({ quality: 60, effort: 6 }).toFile(path.join(HEDEF, `${isim}.avif`)); await t.clone().webp({ quality: 82 }).toFile(path.join(HEDEF, `${isim}.webp`)); };
  for (const g of [640, 1024, 1600]) await yaz(sharp(kaynak).resize({ width: g }), `${ad}-${g}`);
  const [left, top, w, h] = e.dar;
  for (const g of [400, w]) await yaz(sharp(kaynak).extract({ left, top, width: w, height: h }).resize({ width: g }), `${ad}-dar-${g}`);
  manifest[ad] = { alt: e.alt, baslik: e.baslik, genislik: width, yukseklik: height, genislikler: [640, 1024, 1600], dar: { alt: e.alt, genislik: w, yukseklik: h, genislikler: [400, w] } };
  console.log(ad, width, height);
}
fs.writeFileSync(YOL, JSON.stringify(manifest, null, 1) + "\n");
