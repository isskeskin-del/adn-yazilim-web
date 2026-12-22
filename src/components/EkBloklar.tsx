// Kodda tanımlı bir sayfaya panelden eklenen kapak görseli ve içerik blokları (yayınlanmışsa).
/* eslint-disable @next/next/no-img-element -- statik dışa aktarım */
import { medya, sistemSayfasi } from "@/lib/icerik";
import { IcerikBloklari } from "./IcerikBloklari";

export function EkBloklar({ yol }: { yol: string }) {
  const s = sistemSayfasi(yol);
  if (!s) return null;
  const kapak = medya(s.icerik.kapakGorsel);
  if (!kapak && !s.icerik.bloklar.length) return null;
  return (
    <div className="kap ek-bloklar">
      {kapak ? <img className="ek-bloklar__kapak" src={kapak.url} alt={kapak.alt} width={kapak.genislik} height={kapak.yukseklik} decoding="async" /> : null}
      <IcerikBloklari bloklar={s.icerik.bloklar} medyaCoz={medya} />
    </div>
  );
}
