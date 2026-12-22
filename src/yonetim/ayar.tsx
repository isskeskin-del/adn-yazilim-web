"use client";
// Site ayarları (kurumsal, ana sayfa, genel SEO) için ortak taslak → kaydet → yayınla düzeni.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ApiHatasi, al, gonder, guncelle, tarihSaat } from "./api";
import { izinli, useBen, yayinDegisti } from "./Kabuk";
import { SurumGecmisi, type Revizyon } from "./bilesenler";
import { BilgiKutusu, Dugme, HataKutusu, Kart, Yukleniyor, hataMetni, useAyrilmaUyarisi, useBildir, useOnayla } from "./ui";

type Yanit<T> = { taslak: T; yayindaki: T | null; surum: string | null; guncelleyen: string | null; revizyonlar: Revizyon[] };

export function AyarDuzenleyici<T>({ anahtar, ad, children }: { anahtar: "kurumsal" | "ana-sayfa" | "seo"; ad: string; children: (deger: T, degistir: (p: Partial<T>) => void, hatalar: Record<string, string>) => ReactNode }) {
  const [v, setV] = useState<Yanit<T> | null>(null), [d, setD] = useState<T | null>(null), [kirli, setKirli] = useState(false);
  const [hata, setHata] = useState<string | null>(null), [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const bildir = useBildir(), onayla = useOnayla(), ben = useBen();
  const yazabilir = izinli(ben, "ayar");
  useAyrilmaUyarisi(kirli);
  const yukle = useCallback(() => al<Yanit<T>>(`ayarlar/${anahtar}`).then((r) => { setV(r); setD(r.taslak); setKirli(false); setAlanlar({}); }, (e) => setHata(hataMetni(e))), [anahtar]);
  useEffect(() => { yukle(); }, [yukle]);
  if (hata) return <HataKutusu metin={hata} />;
  if (!v || !d) return <Yukleniyor />;

  const kaydet = async (sessiz = false) => {
    setAlanlar({});
    try { await guncelle(`ayarlar/${anahtar}`, { surum: v.surum, deger: d }); if (!sessiz) bildir("basari", "Taslak kaydedildi."); await yukle(); return true; }
    catch (e) { if (e instanceof ApiHatasi) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); return false; }
  };
  const yayinla = async () => {
    if (kirli && !(await kaydet(true))) return;
    if (!(await onayla({ baslik: `${ad} — yayınla`, metin: <p>Kaydedilmiş ayarlar yayınlanacak. Siteye aktarmak için ardından “Siteyi güncelle”.</p>, onayMetni: "Yayınla" }))) return;
    try { await gonder(`ayarlar/${anahtar}/yayinla`); bildir("basari", "Yayınlandı."); yayinDegisti(); yukle(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const farkli = JSON.stringify(v.taslak) !== JSON.stringify(v.yayindaki);
  return (
    <>
      {!yazabilir ? <BilgiKutusu tur="uyari">Bu ayarları görüntüleyebilirsiniz; değiştirmek için yönetici yetkisi gerekir.</BilgiKutusu> : null}
      {v.yayindaki === null ? <BilgiKutusu>Bu ayarlar henüz hiç yayınlanmadı; sitede koddaki varsayılan metinler kullanılıyor.</BilgiKutusu> : farkli && !kirli ? <BilgiKutusu>Kaydedilmiş ama yayınlanmamış değişiklikler var.</BilgiKutusu> : null}
      <fieldset disabled={!yazabilir} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        {children(d, (p) => { setD({ ...d, ...p }); setKirli(true); }, alanlar)}
      </fieldset>
      <Kart baslik="Sürüm geçmişi"><SurumGecmisi tur="ayar" id={anahtar} revizyonlar={v.revizyonlar} geriAlindi={yukle} /></Kart>
      {yazabilir ? (
        <div className="yp-kaydet-cubugu">
          <span className="yp-soluk">{kirli ? "Kaydedilmemiş değişiklikler var." : v.surum ? `Son kayıt ${tarihSaat(v.surum)} (${v.guncelleyen})` : "Henüz kaydedilmedi."}</span>
          <Dugme onClick={yukle} devreDisi={!kirli}>Vazgeç</Dugme>
          <Dugme onClick={() => kaydet()} devreDisi={!kirli}>Taslağı kaydet</Dugme>
          <Dugme tur="birincil" onClick={yayinla} devreDisi={!kirli && !farkli}>Yayınla</Dugme>
        </div>
      ) : null}
    </>
  );
}
