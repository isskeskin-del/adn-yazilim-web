"use client";
// Yönetim paneli kabuğu: oturum bilgisi, izne göre yan menü, üst çubuk ("Siteyi güncelle"), bildirim ve onay sağlayıcıları.
// Giriş/kurulum/parola sıfırlama sayfaları kabuksuz, ortalanmış kart içinde gösterilir.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { al, gonder } from "./api";
import { BildirimSaglayici, OnaySaglayici, hataMetni, useBildir, useOnayla } from "./ui";
import { Simge, type SimgeAdi } from "./simgeler";

export type Izin = "ozet" | "icerik" | "medya" | "basvuru" | "demo" | "ayar" | "kullanici" | "yedek" | "denetim" | "yayin" | "lisans";
export type Ben = { id: string; kullaniciAdi: string; ad: string; eposta: string | null; rol: "yonetici" | "editor"; ikiAdim: boolean; izinler: Izin[] };

const BenBaglam = createContext<Ben | null>(null);
export const useBen = () => useContext(BenBaglam);
export const izinli = (ben: Ben | null, izin: Izin) => Boolean(ben?.izinler.includes(izin));

type MenuOgesi = { ad: string; yol: string; izin: Izin; simge: SimgeAdi };
const MENU: { grup: string; ogeler: MenuOgesi[] }[] = [
  { grup: "", ogeler: [{ ad: "Genel bakış", yol: "/admin/", izin: "ozet", simge: "genel" }] },
  { grup: "İçerik", ogeler: [
    { ad: "Sayfalar", yol: "/admin/sayfalar/", izin: "icerik", simge: "sayfa" },
    { ad: "Kaynak Merkezi", yol: "/admin/makaleler/", izin: "icerik", simge: "makale" },
    { ad: "Medya", yol: "/admin/medya/", izin: "medya", simge: "medya" },
    { ad: "Ana sayfa", yol: "/admin/ana-sayfa/", izin: "ayar", simge: "ana" },
  ] },
  { grup: "İş", ogeler: [
    { ad: "Başvurular", yol: "/admin/basvurular/", izin: "basvuru", simge: "basvuru" },
    { ad: "Lisanslar", yol: "/admin/lisanslar/", izin: "lisans", simge: "lisans" },
    { ad: "ADN ERP demo", yol: "/admin/demo/", izin: "demo", simge: "demo" },
  ] },
  { grup: "Site", ogeler: [
    { ad: "SEO ve yönlendirme", yol: "/admin/seo/", izin: "icerik", simge: "seo" },
    { ad: "Kurumsal bilgiler", yol: "/admin/kurumsal/", izin: "ayar", simge: "kurumsal" },
    { ad: "Yayın", yol: "/admin/yayin/", izin: "yayin", simge: "yayin" },
  ] },
  { grup: "Yönetim", ogeler: [
    { ad: "Kullanıcılar", yol: "/admin/kullanicilar/", izin: "kullanici", simge: "kullanicilar" },
    { ad: "İşlem kayıtları", yol: "/admin/denetim/", izin: "denetim", simge: "denetim" },
    { ad: "Yedekleme", yol: "/admin/yedek/", izin: "yedek", simge: "yedek" },
  ] },
];
const EK_SAYFALAR: Record<string, string> = { "/admin/hesabim/": "Hesabım" };

/** Yan menüdeki logo: yerleşik koyu zemin sürümü (panelden yüklenen logo yalnız sitede kullanılır). */
const PanelLogosu = ({ koyu = true }: { koyu?: boolean }) => (
  <img src={koyu ? "/brand/adn-yazilim-logo-koyu-seffaf.svg" : "/brand/adn-yazilim-logo.svg"} alt="ADN Yazılım" height={30} width={89} />
);

const KABUKSUZ = ["/admin/giris", "/admin/kurulum", "/admin/sifre-sifirla"];

export function Kabuk({ children }: { children: ReactNode }) {
  const yol = usePathname() || "/admin/";
  const kabuksuz = KABUKSUZ.some((k) => yol.startsWith(k));
  return (
    <BildirimSaglayici>
      <OnaySaglayici>
        {kabuksuz ? (
          <main className="yp-giris">
            <section className="yp-giris__marka" aria-hidden="true">
              <PanelLogosu />
              <div>
                <p className="yp-giris__baslik">Web sitesi yönetimi</p>
                <p className="yp-giris__metin">Sayfalar, Kaynak Merkezi, başvurular ve ADN ERP demo sürümleri tek yerden.</p>
              </div>
              <p className="yp-giris__alt">adnyazilim.com</p>
            </section>
            <section className="yp-giris__form">
              <div className="yp-yalin__kart">
                <p className="yp-giris__mobil-logo"><PanelLogosu koyu={false} /></p>
                {children}
              </div>
            </section>
          </main>
        ) : <Oturumlu yol={yol}>{children}</Oturumlu>}
      </OnaySaglayici>
    </BildirimSaglayici>
  );
}

function Oturumlu({ yol, children }: { yol: string; children: ReactNode }) {
  const [ben, setBen] = useState<Ben | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  // Menü açıkken sayfa değişirse kendiliğinden kapanır: açık durumu açıldığı yola bağlıdır.
  const [menuYolu, setMenuYolu] = useState<string | null>(null);
  const menuAcik = menuYolu === yol;
  const setMenuAcik = (f: (m: boolean) => boolean) => setMenuYolu(f(menuAcik) ? yol : null);
  useEffect(() => { al<{ kullanici: Ben }>("ben").then((r) => setBen(r.kullanici), (e) => setHata(hataMetni(e))); }, []);

  if (hata) return <main className="yp-yalin"><div className="yp-yalin__kart"><p>{hata}</p><p><a href="/admin/giris/">Giriş sayfasına git</a></p></div></main>;
  if (!ben) return <main className="yp-yalin"><p className="yp-soluk">Oturum denetleniyor…</p></main>;

  const etkin = (y: string) => (y === "/admin/" ? yol === "/admin/" || yol === "/admin" : yol.startsWith(y));
  const bolum = MENU.flatMap((g) => g.ogeler.map((o) => ({ ...o, grup: g.grup }))).find((o) => etkin(o.yol));
  const bolumAdi = bolum?.ad ?? Object.entries(EK_SAYFALAR).find(([y]) => yol.startsWith(y))?.[1] ?? "";
  return (
    <BenBaglam.Provider value={ben}>
      <div className={`yp${menuAcik ? " yp--menu-acik" : ""}`}>
        <a className="yp-atla" href="#yp-icerik">İçeriğe geç</a>
        <aside className="yp-yan" aria-label="Yönetim menüsü">
          <a className="yp-marka" href="/admin/"><PanelLogosu /><span>Yönetim</span></a>
          <nav>
            {MENU.map((g) => {
              const ogeler = g.ogeler.filter((o) => izinli(ben, o.izin));
              if (!ogeler.length) return null;
              return (
                <div key={g.grup || "kok"} className="yp-yan__grup">
                  {g.grup ? <p>{g.grup}</p> : null}
                  <ul>{ogeler.map((o) => <li key={o.yol}><a href={o.yol} aria-current={etkin(o.yol) ? "page" : undefined}><Simge ad={o.simge} />{o.ad}</a></li>)}</ul>
                </div>
              );
            })}
          </nav>
          <a className="yp-yan__site" href="/" target="_blank" rel="noopener"><Simge ad="dis" boyut={16} />Siteyi görüntüle</a>
        </aside>
        <div className="yp-ana">
          <header className="yp-ust">
            <button type="button" className="yp-menu-dugme" aria-expanded={menuAcik} aria-label="Menü" onClick={() => setMenuAcik((m) => !m)}><Simge ad="menu" /></button>
            <nav className="yp-kirinti" aria-label="Konum">
              <a href="/admin/">Panel</a>
              {bolum?.grup ? <><span aria-hidden="true">/</span><span>{bolum.grup}</span></> : null}
              {bolumAdi && bolum?.yol !== "/admin/" ? <><span aria-hidden="true">/</span>{yol === bolum?.yol || !bolum ? <strong>{bolumAdi}</strong> : <a href={bolum.yol}>{bolumAdi}</a>}</> : null}
            </nav>
            <span className="yp-ust__bosluk" />
            {izinli(ben, "yayin") ? <YayinDugmesi /> : null}
            <KullaniciMenusu ben={ben} />
          </header>
          <main id="yp-icerik" className="yp-icerik" tabIndex={-1}>{children}</main>
        </div>
      </div>
    </BenBaglam.Provider>
  );
}

type YayinDurumu = { bekleyen: { zaman: string; ayrinti: string }[]; sonDerlemeIstegi: string | null; bugunkuDerleme: number; gunlukSinir: number; tetikYapilandirildi: boolean };
export function useYayinDurumu() {
  const [d, setD] = useState<YayinDurumu | null>(null);
  const yenile = useCallback(() => { al<YayinDurumu>("yayin").then(setD, () => undefined); }, []);
  useEffect(() => {
    yenile();
    const f = () => yenile();
    addEventListener("adn-yayin-degisti", f);
    return () => removeEventListener("adn-yayin-degisti", f);
  }, [yenile]);
  return { d, yenile };
}
/** İçerik yayınlandığında çağrılır: üst çubuktaki bekleyen değişiklik sayısı tazelenir. */
export const yayinDegisti = () => dispatchEvent(new Event("adn-yayin-degisti"));

export function YayinDugmesi({ buyuk = false }: { buyuk?: boolean }) {
  const { d, yenile } = useYayinDurumu();
  const bildir = useBildir(), onayla = useOnayla();
  const n = d?.bekleyen.length ?? 0;
  const tetikle = async () => {
    if (!d?.tetikYapilandirildi) { bildir("hata", "Site güncelleme bağlantısı (YAYIN_TETIK_URL) sunucuda tanımlı değil. Bkz. canlıya geçiş kılavuzu."); return; }
    const ok = await onayla({ baslik: "Siteyi güncelle", metin: <p>Yayınlanmış {n ? `${n} değişiklik` : "içerik"} siteye aktarılacak. Derleme birkaç dakika sürer; bu sürede site önceki hâliyle yayında kalır.</p>, onayMetni: "Güncellemeyi başlat" });
    if (!ok) return;
    try { const r = await gonder<{ mesaj: string }>("yayin"); bildir("basari", r.mesaj); yenile(); }
    catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <button type="button" className={`yp-dugme ${n ? "yp-dugme--birincil" : "yp-dugme--ikincil"}${buyuk ? "" : " yp-dugme--kucuk"}`} onClick={tetikle}
      title={n ? `${n} yayınlanmış değişiklik siteye henüz aktarılmadı` : "Bekleyen değişiklik yok"}>
      <Simge ad="yayin" boyut={16} />Siteyi güncelle{n ? <span className="yp-sayi">{n}</span> : null}
    </button>
  );
}

const basHarfler = (ad: string) => ad.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toLocaleUpperCase("tr")).join("") || "?";

function KullaniciMenusu({ ben }: { ben: Ben }) {
  const cikis = async () => { try { await gonder("cikis"); } finally { location.href = "/admin/giris/"; } };
  return (
    <details className="yp-kullanici">
      <summary>
        <span className="yp-avatar" aria-hidden="true">{basHarfler(ben.ad || ben.kullaniciAdi)}</span>
        <span className="yp-kullanici__ad"><strong>{ben.ad || ben.kullaniciAdi}</strong><span>{ben.rol === "yonetici" ? "Yönetici" : "Editör"}</span></span>
      </summary>
      <div className="yp-kullanici__menu">
        <p className="yp-kullanici__baslik"><strong>{ben.ad || ben.kullaniciAdi}</strong><span>@{ben.kullaniciAdi}</span></p>
        <a href="/admin/hesabim/"><Simge ad="hesap" boyut={16} />Hesabım ve parola</a>
        <button type="button" onClick={cikis}><Simge ad="cikis" boyut={16} />Çıkış yap</button>
      </div>
    </details>
  );
}

/** Sayfa izin bekçisi: izni olmayan kullanıcıya ekran içeriği gösterilmez (asıl denetim sunucuda). */
export function IzinGerekli({ izin, children }: { izin: Izin; children: ReactNode }) {
  const ben = useBen();
  if (!izinli(ben, izin)) return <div className="yp-uyari yp-uyari--hata" role="alert">Bu bölüm için yetkiniz yok.</div>;
  return <>{children}</>;
}
