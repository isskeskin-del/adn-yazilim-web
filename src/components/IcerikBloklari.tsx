/* eslint-disable @next/next/no-img-element -- statik dışa aktarımda panel görselleri doğrudan <img> ile verilir */
// Panelde düzenlenen içerik bloklarını çizer. Kanca (hook) kullanmaz: hem derlemede (sunucu bileşeni) hem panel önizlemesinde
// (istemci) AYNI bileşen kullanılır. Ham HTML yoktur; metin blokları güvenli Markdown işleyicisinden geçer.
import type { Blok } from "@/lib/icerik-tipleri";
import { markdownIsle } from "@/lib/markdown";

export type MedyaCozucu = (id: string) => { url: string; alt: string; genislik?: number; yukseklik?: number } | null;

export function IcerikBloklari({ bloklar, medyaCoz, onek = "blok" }: { bloklar: Blok[]; medyaCoz: MedyaCozucu; onek?: string }) {
  if (!bloklar.length) return null;
  return (
    <div className="icerik-bloklari">
      {bloklar.map((b, i) => {
        const k = `${onek}-${i}`;
        switch (b.tur) {
          case "baslik": return b.duzey === 3 ? <h3 key={k} className="baslik-3">{b.metin}</h3> : <h2 key={k} className="baslik-2">{b.metin}</h2>;
          case "metin": return <div key={k} className="metin" dangerouslySetInnerHTML={{ __html: markdownIsle(b.markdown, { basliklar: false }).html }} />;
          case "liste": {
            const ic = b.ogeler.map((o, j) => <li key={j}>{o}</li>);
            return <div key={k} className="metin">{b.sirali ? <ol>{ic}</ol> : <ul>{ic}</ul>}</div>;
          }
          case "gorsel": {
            const m = medyaCoz(b.medyaId);
            if (!m) return null;
            return (
              <figure key={k} className="icerik-gorsel">
                <a href={m.url} data-buyut={b.aciklama ?? b.alt ?? m.alt ?? ""}><img src={m.url} alt={b.alt ?? m.alt ?? ""} width={m.genislik} height={m.yukseklik} loading="lazy" decoding="async" /></a>
                {b.aciklama ? <figcaption className="kucuk">{b.aciklama}</figcaption> : null}
              </figure>
            );
          }
          case "alinti": return <blockquote key={k} className="icerik-alinti"><p>{b.metin}</p>{b.kaynak ? <footer className="kucuk">— {b.kaynak}</footer> : null}</blockquote>;
          case "cta": return (
            <div key={k} className="icerik-cta">
              <div><h2 className="baslik-3">{b.baslik}</h2>{b.metin ? <p className="ust-bosluk-3">{b.metin}</p> : null}</div>
              <a className="dugme" href={b.baglanti} {...(/^https?:/.test(b.baglanti) ? { rel: "noopener noreferrer" } : {})}>{b.dugme}</a>
            </div>
          );
          case "sss": return (
            <div key={k} className="sss">
              {b.ogeler.map((o, j) => <details key={j}><summary>{o.soru}</summary><div><p>{o.cevap}</p></div></details>)}
            </div>
          );
          default: return null;
        }
      })}
    </div>
  );
}
