"use client";
import { MODULLER } from "@/content/erp";
import { birlikteGelen, ekDegistir } from "@/lib/ek-modul";
import { LISANS_PAKETLERI } from "@/lib/lisans-katalogu";
import { modulAdi } from "./lisans";
import { Onay } from "./ui";

const KATEGORI = new Map(MODULLER.map((m) => [m.kod, m.kategori]));

/** Pakete ayrıca satılan modüller: konusuna göre gruplu; gereken modül kendiliğinden seçilir. */
export function EkModulSecimi({ paketKodu, secili, degistir }: { paketKodu: string; secili: string[]; degistir: (v: string[]) => void }) {
  const paket = LISANS_PAKETLERI[paketKodu]!, gruplar = [...new Set(paket.ekModuller.map((k) => KATEGORI.get(k) ?? "Diğer"))];
  if (!paket.ekModuller.length) return <div className="yp-alan yp-alan--genis"><span className="yp-soluk yp-kucuk">Ek modüller</span><p>{paket.ad} paketinde tüm modüller var.</p></div>;
  return (
    <div className="yp-alan yp-alan--genis">
      <span className="yp-soluk yp-kucuk">Ek modüller</span>
      {gruplar.map((g) => (
        <fieldset key={g} style={{ border: 0, padding: 0, margin: "0 0 .75rem" }}>
          <legend className="yp-kucuk"><strong>{g}</strong></legend>
          {paket.ekModuller.filter((k) => (KATEGORI.get(k) ?? "Diğer") === g).map((k) => {
            const gelen = birlikteGelen(paketKodu, k);
            return <Onay key={k} etiket={modulAdi(k)} ipucu={gelen.length ? `birlikte: ${gelen.map(modulAdi).join(", ")}` : undefined} deger={secili.includes(k)} degistir={(v) => degistir(ekDegistir(paketKodu, secili, k, v))} />;
          })}
        </fieldset>
      ))}
      <p className="yp-kucuk" role="status">{secili.length ? `Satılan: ${paket.ad} + ${secili.map(modulAdi).join(", ")}` : `Satılan: ${paket.ad}`}</p>
    </div>
  );
}
