"use client";
import { useEffect, useRef, useState } from "react";

type Acik = { src: string; alt: string; baslik: string };

/** Görsel büyütme penceresi. <a data-buyut> bağlantılarını yakalar; betik çalışmazsa bağlantı görseli olduğu gibi açar.
 *  <dialog>: ESC, telefonda geri tuşu ve odak geri dönüşü tarayıcıdan gelir. Dışına tıklamak da kapatır. */
export function Buyutec() {
  const ref = useRef<HTMLDialogElement>(null);
  const [acik, setAcik] = useState<Acik | null>(null);
  useEffect(() => {
    const tikla = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[data-buyut]");
      if (!a) return;
      e.preventDefault();
      setAcik({ src: a.href, alt: a.querySelector("img")?.alt ?? "", baslik: a.dataset.buyut ?? "" });
    };
    document.addEventListener("click", tikla);
    return () => document.removeEventListener("click", tikla);
  }, []);
  useEffect(() => {
    const d = ref.current;
    if (!acik || !d) return;
    if (!d.open) d.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [acik]);
  const kapat = () => ref.current?.close();
  return (
    <dialog ref={ref} className="buyut" aria-label={acik?.baslik || "Büyütülmüş görsel"} onClose={() => setAcik(null)} onClick={(e) => { if (!(e.target as Element).closest("img, .buyut__ust")) kapat(); }}>
      <div className="buyut__ust">
        <p>{acik?.baslik}<span className="buyut__ipucu"> · ESC ile kapanır</span></p>
        <button type="button" onClick={kapat}>Kapat <span aria-hidden="true">✕</span></button>
      </div>
      <div className="buyut__alan">
        {/* eslint-disable-next-line @next/next/no-img-element -- statik dışa aktarım */}
        {acik ? <img src={acik.src} alt={acik.alt} /> : null}
      </div>
    </dialog>
  );
}
