"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { ANA_MENU, CTA, type NavOgesi } from "@/lib/site";

export function UstBilgi({ menu = ANA_MENU, logo }: { menu?: NavOgesi[]; logo?: { url: string; genislik?: number; yukseklik?: number } | null }) {
  const yol = usePathname() || "/";
  // Menü açıldığı sayfaya bağlıdır: sayfa değişince kendiliğinden kapanır (effect içinde setState yok).
  const [acikYol, setAcikYol] = useState<string | null>(null);
  const acik = acikYol === yol;
  const setAcik = (d: boolean) => setAcikYol(d ? yol : null);
  useEffect(() => {
    if (!acik) return;
    const kapat = (e: KeyboardEvent) => { if (e.key === "Escape") setAcikYol(null); };
    document.addEventListener("keydown", kapat);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", kapat); document.body.style.overflow = ""; };
  }, [acik]);

  return (
    <header className="ust" data-acik={acik}>
      <div className="kap ust__ic">
        <Link href="/" className="ust__logo" aria-label="ADN Yazılım ana sayfa">
          <Logo ozel={logo} />
        </Link>
        <button type="button" className="ust__menu-dugme" aria-expanded={acik} aria-controls="ana-menu" onClick={() => setAcik(!acik)}>
          {acik ? "Kapat" : "Menü"}
        </button>
        <nav id="ana-menu" className="ust__nav" aria-label="Ana menü">
          <ul className="ust__liste">
            {menu.map((o) => {
              const tam = yol === o.yol;
              const bolum = !tam && o.yol !== "/" && yol.startsWith(o.yol);
              return (
                <li key={o.yol}>
                  <Link href={o.yol} aria-current={tam ? "page" : undefined} data-bolum={bolum}>{o.ad}</Link>
                </li>
              );
            })}
          </ul>
          <div className="ust__mobil-cta dugmeler">
            <Link className="dugme" href={CTA.birincil.yol}>{CTA.birincil.ad}</Link>
          </div>
        </nav>
        <Link className="dugme ust__cta" href={CTA.birincil.yol}>{CTA.birincil.ad}</Link>
      </div>
    </header>
  );
}
