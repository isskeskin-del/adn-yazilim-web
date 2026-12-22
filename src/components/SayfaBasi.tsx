import type { ReactNode } from "react";
import { sistemSayfasi } from "@/lib/icerik";
import { EkBloklar } from "./EkBloklar";

type Props = { etiket: string; baslik: string; giris?: ReactNode; yan?: ReactNode; children?: ReactNode; yol?: string };

/** İç sayfa başlığı: solda büyük başlık, sağda isteğe bağlı kısa bilgi sütunu.
 *  `yol` verilirse yönetim panelinde yayınlanmış başlık düzenlemeleri ve ek bloklar uygulanır. */
export function SayfaBasi({ etiket, baslik, giris, yan, children, yol }: Props) {
  const hero = yol ? sistemSayfasi(yol)?.icerik.hero : undefined;
  const girisSon = hero?.aciklama ? <p>{hero.aciklama}</p> : giris;
  return (
    <>
      <header className="sayfa-bas kap">
        <div className="izgara">
          <div className="sayfa-bas__baslik">
            <p className="etiket">{hero?.etiket || etiket}</p>
            <h1 className="baslik-1">{hero?.baslik || baslik}</h1>
          </div>
          {girisSon ? <div className="sayfa-bas__giris giris">{girisSon}</div> : null}
          {yan ? <aside className="sayfa-bas__yan kucuk">{yan}</aside> : null}
        </div>
        {children}
      </header>
      {yol ? <EkBloklar yol={yol} /> : null}
    </>
  );
}
