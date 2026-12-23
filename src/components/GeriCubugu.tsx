"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Aşağı kaydırıldığında beliren küçük çubuk: bir üst menüye dönüş ve sayfa başı. */
export function GeriCubugu({ ad, yol }: { ad: string; yol: string }) {
  const [gorunur, setGorunur] = useState(false);
  useEffect(() => {
    const bak = () => setGorunur(window.scrollY > 600);
    bak();
    window.addEventListener("scroll", bak, { passive: true });
    return () => window.removeEventListener("scroll", bak);
  }, []);
  return (
    <div className="geri-cubugu" data-gorunur={gorunur} inert={!gorunur}>
      <Link href={yol}><span aria-hidden="true">←</span> {ad}</Link>
      <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}><span aria-hidden="true">↑</span> Sayfa başı</button>
    </div>
  );
}
