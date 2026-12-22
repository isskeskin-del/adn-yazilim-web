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
const YALNIZ_KIRPIM = process.argv.includes("--yalniz-kirpim"); // tam ekranlar değişmediyse yalnız kırpımları üretir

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

// Okunur kırpımlar: [sol, üst, genişlik, yükseklik] — kaynak PNG (1920×1080) pikseli. "yakin" masaüstünde, "dar" (≤600 px) telefonda gösterilir.
// Yalnız kırpılır; ekrandaki hiçbir değer değiştirilmez. Kaynak görüntüler yenilenirse koordinatlar gözle doğrulanmalı.
const KIRPIM = {
  "genel-bakis": { yakin: [314, 116, 1588, 470], dar: [314, 226, 400, 362], alt: "ADN ERP Genel Bakış kartları: kasa-banka bakiyesi, müşteri alacakları, tedarikçi borçları, stok değeri, bu ayın satışı ve satın alması" },
  "karlilik": { yakin: [314, 116, 1588, 900], dar: [328, 650, 618, 366], alt: "ADN ERP Yönetici Özeti: kasa, alacak, borç ve stok kartları; altında ciro, maliyet, brüt kâr ve kâr marjı" },
  "cari": { yakin: [330, 494, 1116, 368], dar: [510, 570, 608, 292], alt: "ADN ERP müşteri bakiyeleri tablosu: unvan, borç, alacak ve bakiye, altında toplam satırı" },
  "satin-alma": { yakin: [320, 640, 1288, 386], dar: [920, 722, 690, 304], alt: "ADN ERP alış faturaları tablosu: tedarikçi, fatura no, vade, ara toplam, KDV ve genel toplam" },
  "stok": { yakin: [320, 552, 1574, 392], dar: [420, 552, 676, 392], alt: "ADN ERP stok tablosu: malzeme bazında miktar, ortalama maliyet, son alış fiyatı ve stok değeri" },
  "vade-takibi": { yakin: [344, 353, 1118, 329], dar: [538, 353, 670, 329], alt: "ADN ERP müşteri alacak listesi: vade tarihi, tutar ve gecikme gün sayısı; geciken satırlar kırmızı" },
  "nakit-akisi": { yakin: [332, 304, 1096, 372], dar: [452, 384, 668, 292], alt: "ADN ERP 13 haftalık nakit akışı tahmini: haftalık tahsilat, ödeme, net ve kümülatif bakiye" },
  "muhasebe": { yakin: [332, 454, 1250, 420], dar: [690, 504, 558, 370], alt: "ADN ERP muhasebe fişleri tablosu: fiş tipi, toplam borç, toplam alacak ve borç-alacak eşitliği" },
  "fiyat-analizi": { yakin: [320, 384, 1574, 552], dar: [320, 384, 634, 128], alt: "ADN ERP fiyat analizi: sepet fiyat değişimi kartları ve alış sepeti fiyat endeksi grafiği" },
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
  if (!YALNIZ_KIRPIM) for (const g of GENISLIKLER) {
    const t = sharp(kaynak).extract(kirp).resize({ width: g });
    await t.clone().avif({ quality: 55, effort: 6 }).toFile(path.join(HEDEF, `${ad}-${g}.avif`));
    await t.clone().webp({ quality: 78 }).toFile(path.join(HEDEF, `${ad}-${g}.webp`));
  }
  manifest[ad] = { alt, baslik, genislik: kirp.width, yukseklik: kirp.height, genislikler: GENISLIKLER };
  const k = KIRPIM[ad];
  for (const tur of k ? ["yakin", "dar"] : []) {
    const [left, top, w, h] = k[tur];
    const genislikler = [...(tur === "dar" ? [400] : [640, 1024]).filter((g) => g < w), w]; // büyütme yok: en büyük = kaynak genişliği
    for (const g of genislikler) {
      const t = sharp(kaynak).extract({ left, top, width: w, height: h }).resize({ width: g });
      await t.clone().avif({ quality: 60, effort: 6 }).toFile(path.join(HEDEF, `${ad}-${tur}-${g}.avif`));
      await t.clone().webp({ quality: 82 }).toFile(path.join(HEDEF, `${ad}-${tur}-${g}.webp`));
    }
    manifest[ad][tur] = { alt: k.alt, genislik: w, yukseklik: h, genislikler };
  }
}
fs.writeFileSync(path.join(KOK, "src", "lib", "screenshots.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log("Ekran görüntüleri hazır:", Object.keys(manifest).length);
