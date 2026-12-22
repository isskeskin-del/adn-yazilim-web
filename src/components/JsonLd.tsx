/** Yapılandırılmış veri. JSON içinde "<" kaçırılır (script kapanışı enjeksiyonuna karşı). */
export function JsonLd({ veri }: { veri: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(veri).replace(/</g, "\\u003c") }} />;
}
