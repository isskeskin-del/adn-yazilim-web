"use client";
import { useState } from "react";
import { ApiHatasi, api, sil } from "@/yonetim/api";
import { IzinGerekli } from "@/yonetim/Kabuk";
import { Alan, Dugme, HataKutusu, Kart, SayfaBasligi, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "@/yonetim/ui";

type Kat = { id: string; slug: string; ad: string; aciklama: string; sira: number; makale_sayisi: number };
type Etk = { id: string; slug: string; ad: string; makale_sayisi: number };

export default function Taksonomi() { return <IzinGerekli izin="icerik"><Icerik /></IzinGerekli>; }

function Icerik() {
  const { veri, hata, yenile } = useVeri<{ kategoriler: Kat[]; etiketler: Etk[] }>("taksonomi");
  if (hata) return <HataKutusu metin={hata} />;
  if (!veri) return <Yukleniyor />;
  return (
    <>
      <SayfaBasligi baslik="Kategoriler ve etiketler" geri={{ ad: "Kaynak Merkezi", yol: "/admin/makaleler/" }} aciklama="Kategori sayfaları sitede /kaynaklar/kategori/<adres>/ olarak yayınlanır (yalnız makalesi olan kategoriler)." />
      <div className="yp-iki">
        <Kart baslik="Kategoriler">
          <Tablo tur="kategori" satirlar={veri.kategoriler} yenile={yenile} />
          <Duzenle tur="kategori" yenile={yenile} />
        </Kart>
        <Kart baslik="Etiketler">
          <Tablo tur="etiket" satirlar={veri.etiketler} yenile={yenile} />
          <Duzenle tur="etiket" yenile={yenile} />
        </Kart>
      </div>
    </>
  );
}

function Tablo({ tur, satirlar, yenile }: { tur: "kategori" | "etiket"; satirlar: (Kat | Etk)[]; yenile: () => void }) {
  const [duzenlenen, setDuzenlenen] = useState<string | null>(null);
  const onayla = useOnayla(), bildir = useBildir();
  const kaldir = async (x: Kat | Etk) => {
    if (x.makale_sayisi > 0 && tur === "kategori") { bildir("hata", "Bu kategoride makale var; önce makalelerin kategorisini değiştirin."); return; }
    if (!(await onayla({ baslik: "Sil", metin: <p>“{x.ad}” silinecek.{tur === "etiket" && x.makale_sayisi ? ` ${x.makale_sayisi} makaleden kaldırılacak.` : ""}</p>, tehlike: true, onayMetni: "Sil" }))) return;
    try { await sil(`taksonomi/${tur}/${x.id}`); bildir("basari", "Silindi."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  if (!satirlar.length) return <p className="yp-soluk">Kayıt yok.</p>;
  return (
    <div className="yp-tablo-sar" style={{ marginBottom: "1rem" }}>
      <table className="yp-tablo">
        <thead><tr><th>Ad</th><th>Adres</th><th className="yp-sag">Makale</th><th></th></tr></thead>
        <tbody>{satirlar.map((x) => duzenlenen === x.id ? (
          <tr key={x.id}><td colSpan={4}><Duzenle tur={tur} kayit={x} yenile={() => { setDuzenlenen(null); yenile(); }} vazgec={() => setDuzenlenen(null)} /></td></tr>
        ) : (
          <tr key={x.id}><td>{x.ad}</td><td><code>{x.slug}</code></td><td className="yp-sag">{x.makale_sayisi}</td>
            <td className="yp-sag"><div className="yp-eylemler" style={{ justifyContent: "flex-end" }}><Dugme kucuk onClick={() => setDuzenlenen(x.id)}>Düzenle</Dugme><Dugme kucuk tur="tehlike" onClick={() => kaldir(x)}>Sil</Dugme></div></td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function Duzenle({ tur, kayit, yenile, vazgec }: { tur: "kategori" | "etiket"; kayit?: Kat | Etk; yenile: () => void; vazgec?: () => void }) {
  const [ad, setAd] = useState(kayit?.ad ?? ""), [slug, setSlug] = useState(kayit?.slug ?? "");
  const [aciklama, setAciklama] = useState((kayit as Kat | undefined)?.aciklama ?? ""), [sira, setSira] = useState(String((kayit as Kat | undefined)?.sira ?? 100));
  const [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const bildir = useBildir();
  const kaydet = async () => {
    setAlanlar({});
    try {
      await api(kayit ? "PUT" : "POST", `taksonomi/${tur}${kayit ? `/${kayit.id}` : ""}`, { ad, slug: slug || undefined, ...(tur === "kategori" ? { aciklama, sira: Number(sira) || 100 } : {}) });
      bildir("basari", "Kaydedildi."); if (!kayit) { setAd(""); setSlug(""); setAciklama(""); } yenile();
    } catch (e) { if (e instanceof ApiHatasi && Object.keys(e.alanlar).length) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); }
  };
  return (
    <div className="yp-form">
      <Alan etiket={kayit ? "Ad" : `Yeni ${tur}`} deger={ad} degistir={setAd} azami={60} hata={alanlar.ad} />
      <Alan etiket="Adres" deger={slug} degistir={setSlug} azami={90} yerTutucu="adından üretilir" hata={alanlar.slug} />
      {tur === "kategori" ? <><Alan genis etiket="Açıklama (kategori sayfası meta açıklaması)" deger={aciklama} degistir={setAciklama} azami={300} cokSatir={2} sayac={{ ideal: [70, 160] }} /><Alan etiket="Sıra" tip="number" deger={sira} degistir={setSira} /></> : null}
      <div className="yp-tam yp-eylemler"><Dugme tur="birincil" kucuk onClick={kaydet} devreDisi={!ad.trim()}>{kayit ? "Kaydet" : "Ekle"}</Dugme>{vazgec ? <Dugme kucuk onClick={vazgec}>Vazgeç</Dugme> : null}</div>
    </div>
  );
}
