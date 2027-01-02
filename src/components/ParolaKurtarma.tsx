"use client";
// İstek kodu ve e-postadaki belirteç adresin # kısmında gelir: sunucu günlüğüne, Referer başlığına ve analitiğe düşmez.
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";

let ilkParca: string | undefined;
const parcaOku = () => (ilkParca ??= location.hash.slice(1));
const abone = () => () => {};

async function gonder(uc: string, govde: object) {
  let r: Response;
  try { r = await fetch(`/api/parola/${uc}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(govde) }); }
  catch { throw new Error("Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin."); }
  const j = (await r.json().catch(() => ({}))) as { tamam?: boolean; mesaj?: string; kod?: string; urun?: string };
  if (!r.ok || !j.tamam) throw new Error(j.mesaj || "İşlem tamamlanamadı; biraz sonra yeniden deneyin.");
  return j;
}

export function ParolaKurtarma() {
  const parca = useSyncExternalStore(abone, parcaOku, () => null);
  useEffect(() => { if (parca) history.replaceState(null, "", location.pathname); }, [parca]);
  if (parca === null) return <p>Yükleniyor…</p>;
  return parca.startsWith("b=") ? <KodGoster belirtec={parca.slice(2)} /> : <Iste ilkKod={/^[0-9A-Za-z-]{12,16}$/.test(parca) ? parca : ""} />;
}

function useIslem() {
  const [mesgul, setMesgul] = useState(false), [hata, setHata] = useState("");
  const calistir = async (f: () => Promise<void>) => {
    setMesgul(true); setHata("");
    try { await f(); } catch (e) { setHata(e instanceof Error ? e.message : "İşlem tamamlanamadı."); } finally { setMesgul(false); }
  };
  return { mesgul, hata: hata ? <div className="form__ozet" role="alert"><p>{hata}</p></div> : null, calistir };
}

function Iste({ ilkKod }: { ilkKod: string }) {
  const [kod, setKod] = useState(ilkKod), [eposta, setEposta] = useState(""), [tamam, setTamam] = useState(false);
  const { mesgul, hata, calistir } = useIslem();
  if (tamam) return (
    <div className="form__sonuc" role="status">
      <h2 className="baslik-3">E-postanıza bakın.</h2>
      <p>Bilgiler kayıtla eşleşiyorsa birkaç dakika içinde bir bağlantı göndereceğiz. Bağlantı 15 dakika geçerlidir; programdaki pencereyi açık bırakın.</p>
      <p>E-posta gelmezse istenmeyen posta klasörüne bakın. Kurtarma e-postanız kayıtlı değilse parolanızı firmanızdaki yönetici sıfırlayabilir.</p>
      <button type="button" className="dugme dugme--ikincil dugme--oksuz ust-bosluk-5" onClick={() => setTamam(false)}>Yeniden dene</button>
    </div>
  );
  return (
    <form className="form" onSubmit={(e: FormEvent) => { e.preventDefault(); void calistir(async () => { await gonder("iste", { kod, eposta }); setTamam(true); }); }}>
      {hata}
      <div className="form__izgara">
        <div className="form__alan">
          <label htmlFor="istek-kodu">İstek kodu</label>
          <input id="istek-kodu" value={kod} onChange={(e) => setKod(e.target.value)} placeholder="XXXX-XXXX-XXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} required maxLength={40} />
        </div>
        <div className="form__alan">
          <label htmlFor="kurtarma-eposta">Kurtarma e-postanız</label>
          <input id="kurtarma-eposta" type="email" value={eposta} onChange={(e) => setEposta(e.target.value)} autoComplete="email" required maxLength={200} />
        </div>
      </div>
      <button className="dugme ust-bosluk-5" disabled={mesgul}>{mesgul ? "Gönderiliyor…" : "Bağlantı gönder"}</button>
    </form>
  );
}

function KodGoster({ belirtec }: { belirtec: string }) {
  const [sonuc, setSonuc] = useState<{ kod?: string; urun?: string } | null>(null);
  const { mesgul, hata, calistir } = useIslem();
  if (sonuc) return (
    <div className="form__sonuc" role="status">
      <h2 className="baslik-3">Sıfırlama kodunuz</h2>
      <p style={{ fontSize: "clamp(1.3rem, 5.5vw, 2rem)", fontWeight: 700, letterSpacing: ".04em", whiteSpace: "nowrap" }}>{sonuc.kod}</p>
      <p>Bu kodu {sonuc.urun} programında açık duran “Parolamı unuttum” penceresine yazıp yeni parolanızı belirleyin. Kodu kimseyle paylaşmayın; bu sayfayı kapatınca bir daha gösterilmez.</p>
    </div>
  );
  return (
    <div className="form">
      {hata}
      <p>Kod yalnız bir kez gösterilir. Programın başındayken devam edin.</p>
      <button type="button" className="dugme ust-bosluk-5" disabled={mesgul} onClick={() => void calistir(async () => setSonuc(await gonder("goster", { belirtec })))}>{mesgul ? "Açılıyor…" : "Sıfırlama kodumu göster"}</button>
    </div>
  );
}
