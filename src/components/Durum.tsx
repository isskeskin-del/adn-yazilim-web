export type DurumKodu = "mevcut" | "planli" | "dis";
export const DURUM_AD: Record<DurumKodu, string> = {
  mevcut: "Mevcut",
  planli: "Planlı",
  dis: "Dış entegrasyon gerekir",
};
export function Durum({ kod }: { kod: DurumKodu }) {
  return <span className={`durum durum--${kod}`}>{DURUM_AD[kod]}</span>;
}
export function DurumAciklama() {
  return (
    <dl className="durum-aciklama">
      <div><dt><Durum kod="mevcut" /></dt><dd>Güncel sürümde var; koddan üretilen ürün kataloğuyla doğrulanır.</dd></div>
      <div><dt><Durum kod="planli" /></dt><dd>Yol haritasında; bugün üründe yok.</dd></div>
      <div><dt><Durum kod="dis" /></dt><dd>Özellik ürün içinde hazırlanır; çalışması için dış hizmet (entegratör, lisans) sözleşmesi gerekir.</dd></div>
    </dl>
  );
}
