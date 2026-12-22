/* eslint-disable @next/next/no-img-element -- statik dışa aktarımda SVG logo doğrudan <img> ile verilir */
// Seçilen kimlik: Seçenek A "Yörünge". Kaynak dosyalar scripts/brand/build-brand.mjs ile üretilir.
type Props = { zemin?: "acik" | "koyu"; baslik?: string; className?: string; yukseklik?: number; ozel?: { url: string; genislik?: number; yukseklik?: number } | null };

const ORAN = 2.96; // yatay logonun en/boy oranı (viewBox 272.3×92)

export function Logo({ zemin = "acik", baslik = "ADN Yazılım", className, yukseklik = 40, ozel }: Props) {
  // Panelden yüklenen logo (Kurumsal bilgiler) varsa açık zeminde o kullanılır; koyu zemin için yerleşik sürüm kalır.
  if (ozel && zemin === "acik") {
    const oran = ozel.genislik && ozel.yukseklik ? ozel.genislik / ozel.yukseklik : ORAN;
    return <img src={ozel.url} alt={baslik} className={className} height={yukseklik} width={Math.round(yukseklik * oran)} decoding="async" />;
  }
  const kaynak = zemin === "koyu" ? "/brand/adn-yazilim-logo-koyu-zemin.svg" : "/brand/adn-yazilim-logo.svg";
  return <img src={kaynak} alt={baslik} className={className} height={yukseklik} width={Math.round(yukseklik * ORAN)} decoding="async" />;
}
