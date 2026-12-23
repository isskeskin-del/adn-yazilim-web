import Link from "next/link";
import { KOSULLAR, TEKLIF_CTA } from "@/content/fiyat";

export function Kosullar() {
  return <ul className="kosullar">{KOSULLAR.map((k) => <li key={k.baslik}><p className="kosullar__ust">{k.ust}</p><h3>{k.baslik}</h3><p>{k.metin}</p></li>)}</ul>;
}

/** Satış koşullarının özeti + teklif düğmesi (ana sayfa, ürün, demo süreci). */
export function LansmanBandi({ id = "lansman-b" }: { id?: string }) {
  return (
    <section className="bolum kap" aria-labelledby={id}>
      <div className="bolum-bas"><div><p className="etiket">Lisans ve fiyat</p><h2 id={id} className="baslik-2">Tek seferlik satın alma, ömür boyu kullanım.</h2></div><p>Lansman döneminde ADN ERP’yi alan işletmeler, paketlerinin kapsamındaki 1 yıllık güncelleme ve geliştirmeleri ücretsiz alır.</p></div>
      <Kosullar />
      <div className="dugmeler ust-bosluk-6"><Link className="dugme" href={TEKLIF_CTA.yol}>{TEKLIF_CTA.ad}</Link></div>
    </section>
  );
}
