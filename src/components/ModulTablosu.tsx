import { Durum } from "./Durum";
import { MODULLER, type Modul } from "@/content/erp";

export function ModulTablosu({ kodlar, paketSutunu = true }: { kodlar?: string[]; paketSutunu?: boolean }) {
  const liste: Modul[] = kodlar ? kodlar.map((k) => MODULLER.find((m) => m.kod === k)).filter((m): m is Modul => Boolean(m)) : MODULLER;
  return (
    <div className="tablo-kap">
      <table className="tablo">
        <thead>
          <tr><th scope="col">Modül</th><th scope="col">Ne yapar</th>{paketSutunu ? <th scope="col">Paket</th> : null}<th scope="col">Durum</th></tr>
        </thead>
        <tbody>
          {liste.map((m) => (
            <tr key={m.kod}>
              <th scope="row">{m.ad}</th>
              <td>{m.aciklama}{m.not ? <span className="tablo__not">{m.not}</span> : null}</td>
              {paketSutunu ? <td className="tablo__paket">{m.paketler[0]}{m.paketler.length > 1 ? " ve üstü" : ""}{m.ekPaketler ? <span className="tablo__not">{m.ekPaketler.join(" ve ")} {m.ekPaketler.length > 1 ? "paketlerine" : "paketine"} eklenebilir</span> : null}</td> : null}
              <td><Durum kod={m.durum} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
