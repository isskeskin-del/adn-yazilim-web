export type SoruCevap = { soru: string; cevap: string };
export function Sss({ sorular, baslikId }: { sorular: SoruCevap[]; baslikId?: string }) {
  return (
    <div className="sss" aria-labelledby={baslikId}>
      {sorular.map((s) => (
        <details key={s.soru}>
          <summary>{s.soru}</summary>
          <div><p>{s.cevap}</p></div>
        </details>
      ))}
    </div>
  );
}
