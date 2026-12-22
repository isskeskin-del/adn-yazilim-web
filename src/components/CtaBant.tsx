import Link from "next/link";
import { CTA } from "@/lib/site";

type Props = { baslik?: string; metin?: string; birincil?: { ad: string; yol: string }; ikincil?: { ad: string; yol: string } | null; koyu?: boolean };

export function CtaBant({
  baslik = "Elinizdeki iş süreci yazılıma nasıl dönüşür? Birlikte bakalım.",
  metin = "İlk görüşmede ihtiyacınızı dinleriz; hazır bir ürünün mü yoksa özel bir çözümün mü daha doğru olduğunu açıkça söyleriz. Görüşme bir taahhüt doğurmaz.",
  birincil = CTA.birincil,
  ikincil = CTA.ikincil,
  koyu = true,
}: Props) {
  return (
    <section className={`cta-bant ${koyu ? "koyu" : "kemik"}`} aria-labelledby="cta-baslik">
      <div className="kap cta-bant__ic">
        <div>
          <p className="etiket">Sonraki adım</p>
          <h2 id="cta-baslik" className="baslik-2">{baslik}</h2>
        </div>
        <div>
          <p className="giris">{metin}</p>
          <div className="dugmeler ust-bosluk-5">
            <Link className="dugme" href={birincil.yol}>{birincil.ad}</Link>
            {ikincil ? <Link className="ok-baglanti" href={ikincil.yol}>{ikincil.ad}</Link> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
