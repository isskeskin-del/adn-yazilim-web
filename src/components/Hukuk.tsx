import type { ReactNode } from "react";
import { Kirinti } from "./Kirinti";
import { SIRKET, hukukTamamMi } from "@/lib/site";

/** Bilinmeyen şirket bilgisi uydurulmaz: görünür bir "doldurulacak" işaretiyle gösterilir. */
export function Bos({ ad }: { ad: string }) {
  return <mark className="doldurulacak">[{ad} — yayın öncesi doldurulacak]</mark>;
}
export const Unvan = () => (SIRKET.unvan ? <>{SIRKET.unvan}</> : <Bos ad="Şirket unvanı" />);
export const Adres = () => (SIRKET.adres ? <>{SIRKET.adres}</> : <Bos ad="Adres" />);
export const KvkkEposta = () => (SIRKET.kvkkBasvuruEposta ? <a href={`mailto:${SIRKET.kvkkBasvuruEposta}`}>{SIRKET.kvkkBasvuruEposta}</a> : <Bos ad="Başvuru e-posta adresi" />);

export function HukukSayfasi({ baslik, yol, guncelleme, children }: { baslik: string; yol: string; guncelleme: string; children: ReactNode }) {
  return (
    <>
      <Kirinti ogeler={[{ ad: baslik, yol }]} />
      <article className="kap bolum--siki">
        <h1 className="baslik-1">{baslik}</h1>
        <p className="kucuk ust-bosluk-5">Son güncelleme: {guncelleme}</p>
        {!hukukTamamMi() ? (
          <div className="uyari-kutu ust-bosluk-6" role="note">
            <p><strong>Taslak metin.</strong> Bu metin şirket bilgileri tamamlanmadan ve bir hukuk danışmanı tarafından incelenmeden yayınlanmamalıdır. Metin, mevzuata uygunluk iddiası taşımaz.</p>
          </div>
        ) : null}
        <div className="metin ust-bosluk-6">{children}</div>
      </article>
    </>
  );
}
