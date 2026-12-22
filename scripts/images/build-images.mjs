// Gerçek ADN ERP ekranlarını (demo verisi) web için hazırlar: AVIF + WebP, 3 genişlik; boyut manifesti üretir.
// Kaynak: D:\ADN\tanitim\demo_turu\sahne_temiz (uydurma demo verisi; gerçek müşteri verisi yok).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const KAYNAK = process.env.ADN_EKRAN_KAYNAK || "D:/ADN/tanitim/demo_turu/sahne_temiz";
const HEDEF = path.join(KOK, "public", "images", "urun");
const GENISLIKLER = [640, 1024, 1600];

// ad -> [kaynak dosya, alt metin, başlık]
const SECIM = {
  "genel-bakis": ["02_Genel.png", "ADN ERP Genel Bakış ekranı: kasa-banka bakiyesi, müşteri alacakları, tedarikçi borçları ve stok değeri kartları, altında altı aylık ciro ve maliyet grafiği", "Genel Bakış"],
  "karlilik": ["03_Kârlılık.png", "ADN ERP kârlılık ekranı: seçili dönemin cirosu, satılan malın maliyeti ve brüt kâr", "Kâr ve maliyet"],
  "cari": ["04_Cari.png", "ADN ERP cari hesaplar listesi: müşteri ve tedarikçi bakiyeleri", "Cari hesaplar"],
  "satin-alma": ["05_Satın_alma.png", "ADN ERP alış faturaları listesi: vade ve durum bilgisiyle", "Satın alma"],
  "stok": ["06_Stok.png", "ADN ERP stok durumu: ürün bazında miktar, ortalama maliyet ve stok değeri", "Stok durumu"],
  "abc-analizi": ["07_Stok.png", "ADN ERP stok ABC analizi: stok değerinin ürünlere dağılımı", "ABC analizi"],
  "satis": ["08_Satış.png", "ADN ERP satış faturaları listesi: müşteri, vade ve tutar", "Satış faturaları"],
  "vade-takibi": ["09_Tahsilat.png", "ADN ERP vade takibi: geciken alacaklar ve gecikme gün sayısı", "Vade takibi"],
  "nakit-akisi": ["10_Nakit.png", "ADN ERP 13 haftalık nakit akışı tahmini: haftalık giriş, çıkış ve kümülatif bakiye", "Nakit akışı"],
  "muhasebe": ["12_Muhasebe.png", "ADN ERP muhasebe fişleri listesi: fiş tipi ve borç-alacak dengesi", "Muhasebe fişleri"],
  "fiyat-analizi": ["13_Analiz.png", "ADN ERP fiyat analizi: alış sepeti fiyat endeksi, en çok artan ürünler ve ürün gruplarına göre değişim", "Fiyat analizi"],
  "veri-aktarimi": ["14_Geçiş.png", "ADN ERP veri aktarımı ekranı: kartların ve açılış bakiyelerinin Excel şablonuyla aktarılması", "Veri aktarımı"],
};

fs.mkdirSync(HEDEF, { recursive: true });
const manifest = {};
for (const [ad, [dosya, alt, baslik]] of Object.entries(SECIM)) {
  const kaynak = path.join(KAYNAK, dosya);
  if (!fs.existsSync(kaynak)) throw new Error(`Kaynak yok: ${kaynak}`);
  // Uygulamanın en üst menü şeridi (işletim sistemi menüsü, 40 px) kırpılır; ekran ürünün kendisiyle başlar.
  const ham = sharp(kaynak);
  const { width, height } = await ham.metadata();
  const kirp = { left: 0, top: 40, width, height: height - 40 };
  for (const g of GENISLIKLER) {
    const t = sharp(kaynak).extract(kirp).resize({ width: g });
    await t.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(HEDEF, `${ad}-${g}.avif`));
    await t.clone().webp({ quality: 78 }).toFile(path.join(HEDEF, `${ad}-${g}.webp`));
  }
  manifest[ad] = { alt, baslik, genislik: kirp.width, yukseklik: kirp.height, genislikler: GENISLIKLER };
}
fs.writeFileSync(path.join(KOK, "src", "lib", "screenshots.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log("Ekran görüntüleri hazır:", Object.keys(manifest).length);
