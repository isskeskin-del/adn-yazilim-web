// Gerçek ADN ERP ekranlarını (demo verisi) web için hazırlar: AVIF + WebP, 3 genişlik; boyut manifesti üretir.
// Kaynak: D:\ADN\site_onizleme_2026_12\ekranlar (uydurma demo verisi; gerçek müşteri verisi yok).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const KAYNAK = process.env.ADN_EKRAN_KAYNAK || "D:/ADN/site_onizleme_2026_12/ekranlar";
const HEDEF = path.join(KOK, "public", "images", "urun");
const GENISLIKLER = [640, 1024, 1600];
const YALNIZ_KIRPIM = process.argv.includes("--yalniz-kirpim"); // tam ekranlar değişmediyse yalnız kırpımları üretir

// ad -> [kaynak dosya, alt metin, başlık]
const SECIM = {
  "genel-bakis": ["genel-bakis.png", "ADN ERP Genel Bakış ekranı: kasa ve banka, alacak, borç, satış, brüt kâr ve stok değeri kartları; altında yapılacaklar ve sekiz haftalık nakit grafiği", "Genel Bakış"],
  "karlilik": ["karlilik.png", "ADN ERP Yönetici Özeti: seçili dönemin cirosu, maliyeti, brüt kârı ve kâr marjı; en çok satan ürünler ve en kârlı müşteriler", "Yönetici Özeti"],
  "cari": ["cari.png", "ADN ERP cari hesaplar listesi: müşteri bazında borç, alacak ve bakiye", "Cari hesaplar"],
  "satin-alma": ["satin-alma.png", "ADN ERP alış faturaları listesi: vade, KDV, genel toplam ve onay durumu", "Satın alma"],
  "stok": ["stok.png", "ADN ERP malzeme kartları: ürün grubu, güncel stok, ortalama maliyet ve stok değeri", "Malzeme kartları"],
  "abc-analizi": ["abc-analizi.png", "ADN ERP stok ABC analizi: stok değerinin ürünlere dağılımı ve sınıfları", "ABC analizi"],
  "satis": ["satis.png", "ADN ERP satış faturaları listesi: müşteri, vade ve tutar", "Satış faturaları"],
  "vade-takibi": ["vade-takibi.png", "ADN ERP müşteri alacak listesi: vade tarihi, tutar ve gecikme gün sayısı; geciken satırlar kırmızı", "Vade takibi"],
  "nakit-akisi": ["nakit-akisi.png", "ADN ERP 13 haftalık nakit akışı tahmini: haftalık tahsilat, ödeme ve kümülatif bakiye", "Nakit akışı"],
  "muhasebe": ["muhasebe.png", "ADN ERP muhasebe fişleri listesi: fiş tipi, borç-alacak eşitliği ve onay durumu", "Muhasebe fişleri"],
  "fiyat-analizi": ["fiyat-analizi.png", "ADN ERP fiyat analizi: alış sepeti fiyat endeksi, en çok artan ürünler ve ürün gruplarına göre değişim", "Fiyat analizi"],
  "uretim": ["uretim.png", "ADN ERP üretim emirleri: planlanan ve gerçekleşen miktar, birim maliyet ve seçili emrin tüketim satırları", "Üretim emirleri"],
  "ise-alim": ["ise-alim.png", "ADN ERP işe alım panosu: başvuru, ön eleme, mülakat ve teklif aşamalarındaki adaylar", "İşe alım"],
  "sgk-tesvik": ["sgk-tesvik.png", "ADN ERP SGK teşvikleri: çalışan bazında uygunluk durumu, kanun numarası, aylık ek kazanç ve kalan ay", "SGK teşvikleri"],
};

// Okunur kırpımlar: [sol, üst, genişlik, yükseklik] — kaynak PNG pikseli. "yakin" masaüstünde, "dar" (≤600 px) telefonda gösterilir.
// Yalnız kırpılır; ekrandaki hiçbir değer değiştirilmez. Kaynak görüntüler yenilenirse koordinatlar gözle doğrulanmalı.
const KIRPIM = {
  "genel-bakis": { yakin: [0, 60, 1920, 930], dar: [8, 220, 640, 205], alt: "ADN ERP Genel Bakış: kasa ve banka, müşteriden alacak, tedarikçiye borç, satış ve brüt kâr; altında yapılacaklar ve nakit grafiği" },
  "karlilik": { yakin: [0, 60, 1920, 930], dar: [14, 236, 744, 214], alt: "ADN ERP Yönetici Özeti: ciro, maliyet, brüt kâr ve kâr marjı" },
  "cari": { yakin: [0, 80, 1925, 640], dar: [240, 355, 930, 350], alt: "ADN ERP müşteri bakiyeleri: unvan, borç, alacak ve bakiye, altında toplam" },
  "satin-alma": { yakin: [0, 60, 1920, 780], dar: [1175, 290, 465, 370], alt: "ADN ERP alış faturaları: vade, ara toplam, KDV ve genel toplam" },
  "stok": { yakin: [0, 285, 1705, 760], dar: [255, 285, 1040, 560], alt: "ADN ERP malzeme kartları: ürün adı, grubu, birimi ve güncel stok" },
  "abc-analizi": { yakin: [0, 80, 1925, 1000], dar: [1010, 350, 830, 600], alt: "ADN ERP stok ABC analizi: stok değeri, kümülatif pay ve sınıf" },
  "vade-takibi": { yakin: [0, 100, 1925, 830], dar: [1180, 345, 700, 560], alt: "ADN ERP müşteri alacak listesi: vade tarihi, tutar ve kalan ya da geciken gün" },
  "nakit-akisi": { yakin: [0, 346, 1885, 430], dar: [215, 385, 715, 390], alt: "ADN ERP 13 haftalık nakit akışı tahmini: haftalık tahsilat, ödeme ve kümülatif bakiye" },
  "muhasebe": { yakin: [0, 80, 1925, 1000], dar: [485, 400, 645, 560], alt: "ADN ERP muhasebe fişleri: fiş tipi, toplam borç ve toplam alacak" },
  "fiyat-analizi": { yakin: [0, 80, 1925, 1035], dar: [18, 380, 525, 168], alt: "ADN ERP fiyat analizi: sepet fiyat değişimi kartları ve alış sepeti fiyat endeksi grafiği" },
  "uretim": { yakin: [0, 80, 1925, 1012], dar: [95, 545, 970, 190], alt: "ADN ERP üretim emirleri: reçete, tarih, miktar, durum ve birim maliyet" },
  "ise-alim": { yakin: [0, 85, 1925, 970], dar: [778, 372, 752, 545], alt: "ADN ERP işe alım panosu: aşamalara göre aday kartları, bekleme günü ve değerlendirme puanı" },
  "sgk-tesvik": { yakin: [0, 85, 1925, 850], dar: [1165, 380, 725, 420], alt: "ADN ERP SGK teşvikleri: çalışan bazında uygunluk, kanun numarası, aylık ek kazanç ve kalan ay" },
};

fs.mkdirSync(HEDEF, { recursive: true });
// Bu betiğin kaynağında olmayan, ayrı hazırlanan ekranlar (test veritabanından 2x çekim, 2026-12-28) korunur.
const ONCEKI = JSON.parse(fs.readFileSync(path.join(KOK, "src", "lib", "screenshots.json"), "utf8"));
const manifest = Object.fromEntries(["filo-yakit", "recete-studyosu", "parti-emirleri", "tebligat"].filter((k) => ONCEKI[k]).map((k) => [k, ONCEKI[k]])); // son üçü: ek-ekranlar.mjs
for (const [ad, [dosya, alt, baslik]] of Object.entries(SECIM)) {
  const kaynak = path.join(KAYNAK, dosya);
  if (!fs.existsSync(kaynak)) throw new Error(`Kaynak yok: ${kaynak}`);
  const ham = sharp(kaynak);
  const { width, height } = await ham.metadata();
  const kirp = { left: 0, top: 0, width, height };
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
