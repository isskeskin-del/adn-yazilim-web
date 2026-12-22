"use client";
// Yönetim paneli ortak arayüz parçaları: bildirim, onay penceresi, form alanları, tablo, durum rozetleri, veri kancası.
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ApiHatasi, al } from "./api";
import { Simge } from "./simgeler";

// ---------- Bildirim ----------
type Bildirim = { id: number; tur: "basari" | "hata" | "bilgi"; metin: string };
const BildirimBaglam = createContext<(tur: Bildirim["tur"], metin: string) => void>(() => {});
export const useBildir = () => useContext(BildirimBaglam);

export function BildirimSaglayici({ children }: { children: ReactNode }) {
  const [liste, setListe] = useState<Bildirim[]>([]);
  const bildir = useCallback((tur: Bildirim["tur"], metin: string) => {
    const id = Date.now() + Math.random();
    setListe((l) => [...l.slice(-3), { id, tur, metin }]);
    setTimeout(() => setListe((l) => l.filter((b) => b.id !== id)), tur === "hata" ? 9000 : 4500);
  }, []);
  return (
    <BildirimBaglam.Provider value={bildir}>
      {children}
      <div className="yp-bildirimler" role="status" aria-live="polite">
        {liste.map((b) => (
          <div key={b.id} className={`yp-bildirim yp-bildirim--${b.tur}`}>
            <Simge ad={b.tur === "basari" ? "tamam" : b.tur === "hata" ? "hata" : "bilgi"} />
            <span className="yp-bildirim__metin">{b.metin}</span>
            <button type="button" aria-label="Kapat" onClick={() => setListe((l) => l.filter((x) => x.id !== b.id))}><Simge ad="kapat" boyut={16} /></button>
          </div>
        ))}
      </div>
    </BildirimBaglam.Provider>
  );
}

/** Hata nesnesinden kullanıcıya gösterilecek metin. */
export const hataMetni = (e: unknown) => (e instanceof ApiHatasi || e instanceof Error ? e.message : "Beklenmeyen bir hata oluştu.");

// ---------- Veri kancası ----------
export function useVeri<T>(yol: string | null) {
  const [veri, setVeri] = useState<T | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [sayac, setSayac] = useState(0);
  useEffect(() => {
    if (!yol) return;
    let iptal = false;
    al<T>(yol).then((v) => { if (!iptal) { setVeri(v); setHata(null); } }, (e) => { if (!iptal) setHata(hataMetni(e)); }).finally(() => { if (!iptal) setYukleniyor(false); });
    return () => { iptal = true; };
  }, [yol, sayac]);
  return { veri, hata, yukleniyor, yenile: () => setSayac((s) => s + 1), setVeri };
}

// ---------- Düzen parçaları ----------
export function SayfaBasligi({ baslik, aciklama, eylemler, geri }: { baslik: string; aciklama?: ReactNode; eylemler?: ReactNode; geri?: { ad: string; yol: string } }) {
  return (
    <div className="yp-baslik">
      <div>
        {geri ? <a className="yp-geri" href={geri.yol}>← {geri.ad}</a> : null}
        <h1>{baslik}</h1>
        {aciklama ? <p className="yp-soluk">{aciklama}</p> : null}
      </div>
      {eylemler ? <div className="yp-eylemler">{eylemler}</div> : null}
    </div>
  );
}

export function Kart({ baslik, children, eylem, className = "" }: { baslik?: ReactNode; children: ReactNode; eylem?: ReactNode; className?: string }) {
  return (
    <section className={`yp-kart ${className}`}>
      {baslik || eylem ? <header className="yp-kart__bas">{baslik ? <h2>{baslik}</h2> : <span />}{eylem}</header> : null}
      {children}
    </section>
  );
}

export const Yukleniyor = ({ metin = "Yükleniyor…" }: { metin?: string }) => <p className="yp-soluk yp-yukleniyor">{metin}</p>;
export const HataKutusu = ({ metin }: { metin: string }) => <div className="yp-uyari yp-uyari--hata" role="alert">{metin}</div>;
export const BilgiKutusu = ({ children, tur = "bilgi" }: { children: ReactNode; tur?: "bilgi" | "uyari" | "basari" }) => <div className={`yp-uyari yp-uyari--${tur}`}>{children}</div>;
export const Bos = ({ children }: { children: ReactNode }) => <div className="yp-bos">{children}</div>;

// ---------- Düğme ----------
type DugmeProps = { children: ReactNode; onClick?: () => unknown; tur?: "birincil" | "ikincil" | "tehlike" | "hayalet"; tip?: "button" | "submit"; devreDisi?: boolean; kucuk?: boolean; title?: string };
export function Dugme({ children, onClick, tur = "ikincil", tip = "button", devreDisi, kucuk, title }: DugmeProps) {
  const [mesgul, setMesgul] = useState(false);
  return (
    <button type={tip} title={title} className={`yp-dugme yp-dugme--${tur}${kucuk ? " yp-dugme--kucuk" : ""}`} disabled={devreDisi || mesgul}
      onClick={onClick ? async () => { setMesgul(true); try { await onClick(); } finally { setMesgul(false); } } : undefined}>
      {children}
    </button>
  );
}

// ---------- Form alanları ----------
type AlanProps = { etiket: string; deger: string | number | undefined; degistir: (v: string) => void; hata?: string; ipucu?: ReactNode; azami?: number; tip?: string; zorunlu?: boolean; cokSatir?: number; yerTutucu?: string; otomatik?: string; salt?: boolean; genis?: boolean; sayac?: { ideal: [number, number] } };
export function Alan({ etiket, deger, degistir, hata, ipucu, azami, tip = "text", zorunlu, cokSatir, yerTutucu, otomatik, salt, genis, sayac }: AlanProps) {
  const id = useId();
  const v = deger ?? "";
  const uzunluk = String(v).length;
  const ortak = { id, value: v, onChange: (e: { target: { value: string } }) => degistir(e.target.value), maxLength: azami, required: zorunlu, placeholder: yerTutucu, autoComplete: otomatik, readOnly: salt, "aria-invalid": hata ? true : undefined, "aria-describedby": hata || ipucu ? `${id}-a` : undefined };
  return (
    <div className={`yp-alan${genis ? " yp-alan--genis" : ""}`}>
      <label htmlFor={id}>{etiket}{zorunlu ? <span aria-hidden="true"> *</span> : null}</label>
      {cokSatir ? <textarea rows={cokSatir} {...ortak} /> : <input type={tip} {...ortak} />}
      <div id={`${id}-a`} className="yp-alan__alt">
        {hata ? <span className="yp-alan__hata">{hata}</span> : ipucu ? <span className="yp-soluk">{ipucu}</span> : <span />}
        {sayac ? <span className={uzunluk && (uzunluk < sayac.ideal[0] || uzunluk > sayac.ideal[1]) ? "yp-sayac yp-sayac--uyari" : "yp-sayac"}>{uzunluk}{azami ? ` / ${azami}` : ""}</span> : null}
      </div>
    </div>
  );
}

export function Secim({ etiket, deger, degistir, secenekler, hata, ipucu, genis }: { etiket: string; deger: string; degistir: (v: string) => void; secenekler: { deger: string; ad: string }[]; hata?: string; ipucu?: ReactNode; genis?: boolean }) {
  const id = useId();
  return (
    <div className={`yp-alan${genis ? " yp-alan--genis" : ""}`}>
      <label htmlFor={id}>{etiket}</label>
      <select id={id} value={deger} onChange={(e) => degistir(e.target.value)} aria-invalid={hata ? true : undefined}>
        {secenekler.map((s) => <option key={s.deger} value={s.deger}>{s.ad}</option>)}
      </select>
      <div className="yp-alan__alt">{hata ? <span className="yp-alan__hata">{hata}</span> : ipucu ? <span className="yp-soluk">{ipucu}</span> : <span />}</div>
    </div>
  );
}

export function Onay({ etiket, deger, degistir, ipucu }: { etiket: string; deger: boolean; degistir: (v: boolean) => void; ipucu?: ReactNode }) {
  const id = useId();
  return (
    <div className="yp-onay">
      <input id={id} type="checkbox" checked={deger} onChange={(e) => degistir(e.target.checked)} />
      <label htmlFor={id}>{etiket}{ipucu ? <span className="yp-soluk"> — {ipucu}</span> : null}</label>
    </div>
  );
}

// ---------- Durum rozeti ----------
const DURUM_AD: Record<string, [string, string]> = {
  taslak: ["Taslak", "gri"], yayinda: ["Yayında", "yesil"], "yayindan-kaldirildi": ["Yayından kaldırıldı", "turuncu"],
  yeni: ["Yeni", "mavi"], inceleniyor: ["İnceleniyor", "turuncu"], "geri-donus-bekleniyor": ["Geri dönüş bekleniyor", "mor"], tamamlandi: ["Tamamlandı", "yesil"], arsiv: ["Arşivlendi", "gri"],
  yukleniyor: ["Yükleniyor", "turuncu"], yuklendi: ["Yüklendi — doğrulanmadı", "turuncu"], dogrulandi: ["Doğrulandı", "mavi"],
  gonderildi: ["Bildirim gönderildi", "yesil"], basarisiz: ["Bildirim başarısız", "kirmizi"], yapilandirilmamis: ["Bildirim kapalı", "gri"], beklemede: ["Bildirim bekliyor", "gri"],
};
export function Rozet({ durum, metin }: { durum: string; metin?: string }) {
  const [ad, renk] = DURUM_AD[durum] ?? [durum, "gri"];
  return <span className={`yp-rozet yp-rozet--${renk}`}>{metin ?? ad}</span>;
}
export const durumAdi = (d: string) => DURUM_AD[d]?.[0] ?? d;

// ---------- Onay penceresi ----------
type OnayIstegi = { baslik: string; metin: ReactNode; onayMetni?: string; tehlike?: boolean; yazilacak?: string };
const OnayBaglam = createContext<(i: OnayIstegi) => Promise<boolean>>(async () => false);
export const useOnayla = () => useContext(OnayBaglam);

export function OnaySaglayici({ children }: { children: ReactNode }) {
  const [istek, setIstek] = useState<(OnayIstegi & { coz: (v: boolean) => void }) | null>(null);
  const [yazi, setYazi] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const onayla = useCallback((i: OnayIstegi) => new Promise<boolean>((coz) => { setYazi(""); setIstek({ ...i, coz }); }), []);
  useEffect(() => { if (istek && ref.current && !ref.current.open) ref.current.showModal(); }, [istek]);
  const kapat = (v: boolean) => { istek?.coz(v); ref.current?.close(); setIstek(null); };
  return (
    <OnayBaglam.Provider value={onayla}>
      {children}
      <dialog ref={ref} className="yp-diyalog" onCancel={(e) => { e.preventDefault(); kapat(false); }}>
        {istek ? (
          <form method="dialog" onSubmit={(e) => { e.preventDefault(); if (!istek.yazilacak || yazi === istek.yazilacak) kapat(true); }}>
            <h2>{istek.baslik}</h2>
            <div className="yp-diyalog__metin">{istek.metin}</div>
            {istek.yazilacak ? (
              <label className="yp-alan">Onaylamak için <strong>{istek.yazilacak}</strong> yazın
                <input value={yazi} onChange={(e) => setYazi(e.target.value)} autoFocus />
              </label>
            ) : null}
            <div className="yp-eylemler">
              <button type="button" className="yp-dugme yp-dugme--ikincil" onClick={() => kapat(false)}>Vazgeç</button>
              <button type="submit" className={`yp-dugme yp-dugme--${istek.tehlike ? "tehlike" : "birincil"}`} disabled={Boolean(istek.yazilacak) && yazi !== istek.yazilacak}>{istek.onayMetni ?? "Onayla"}</button>
            </div>
          </form>
        ) : null}
      </dialog>
    </OnayBaglam.Provider>
  );
}

/** Kaydedilmemiş değişiklik varken sayfadan ayrılmayı uyarır. */
export function useAyrilmaUyarisi(kirli: boolean) {
  useEffect(() => {
    if (!kirli) return;
    const f = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    addEventListener("beforeunload", f);
    return () => removeEventListener("beforeunload", f);
  }, [kirli]);
}

/** Basit sekme çubuğu. */
export function Sekmeler<T extends string>({ secili, degistir, sekmeler }: { secili: T; degistir: (s: T) => void; sekmeler: { id: T; ad: string }[] }) {
  return (
    <div className="yp-sekmeler" role="tablist">
      {sekmeler.map((s) => <button key={s.id} type="button" role="tab" aria-selected={secili === s.id} onClick={() => degistir(s.id)}>{s.ad}</button>)}
    </div>
  );
}

// ---------- Adres parametresi ----------
const bosAbone = () => () => {};
/** ?ad= değeri. Statik ön işlemede (sunucu) undefined, tarayıcıda değer ya da null. Effect içinde setState gerektirmez. */
export function useSorgu(ad: string): string | null | undefined {
  return useSyncExternalStore(bosAbone, () => new URLSearchParams(location.search).get(ad), () => undefined);
}
