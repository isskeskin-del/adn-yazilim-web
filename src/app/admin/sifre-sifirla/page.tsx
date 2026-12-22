"use client";
// Belirteç adresin # kısmında gelir: sunucu günlüklerine, Referer başlığına ve analitiğe düşmez.
import { useEffect, useState, useSyncExternalStore } from "react";
import { ApiHatasi, gonder } from "@/yonetim/api";
import { Alan, BilgiKutusu, HataKutusu } from "@/yonetim/ui";

// Belirteç ilk okumada saklanır; adres çubuğundan silindikten sonra da aynı değer kullanılır.
let ilkBelirtec: string | undefined;
const belirtecOku = () => (ilkBelirtec ??= location.hash.slice(1));
const abone = () => () => {};

export default function SifreSifirla() {
  const belirtec = useSyncExternalStore(abone, belirtecOku, () => null);
  const [p1, setP1] = useState(""), [p2, setP2] = useState("");
  const [hata, setHata] = useState<string | null>(null), [mesgul, setMesgul] = useState(false), [tamam, setTamam] = useState(false);
  // Belirteç adres çubuğundan ve tarayıcı geçmişinden kaldırılır.
  useEffect(() => { if (belirtec) history.replaceState(null, "", location.pathname); }, [belirtec]);
  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault(); setHata(null);
    if (p1 !== p2) { setHata("Parolalar aynı değil."); return; }
    setMesgul(true);
    try { await gonder("sifirla", { belirtec, parola: p1 }); setTamam(true); }
    catch (er) { setHata(er instanceof ApiHatasi ? er.message : "Parola kaydedilemedi."); }
    finally { setMesgul(false); }
  };
  if (tamam) return <><h1>Parola kaydedildi</h1><BilgiKutusu tur="basari">Yeni parolanızla giriş yapabilirsiniz. Diğer tüm oturumlar kapatıldı.</BilgiKutusu><a className="yp-dugme yp-dugme--birincil" href="/admin/giris/">Giriş yap</a></>;
  if (belirtec === null) return <p className="yp-soluk">Yükleniyor…</p>;
  if (!belirtec) return <><h1>Parola belirleme</h1><HataKutusu metin="Bağlantı eksik ya da hatalı. Size gönderilen bağlantıyı tam olarak açın veya yöneticinizden yeni bir bağlantı isteyin." /></>;
  return (
    <>
      <h1>Yeni parola belirleyin</h1>
      <form onSubmit={kaydet}>
        {hata ? <HataKutusu metin={hata} /> : null}
        <Alan etiket="Yeni parola" tip="password" deger={p1} degistir={setP1} zorunlu otomatik="new-password" ipucu="En az 12 karakter." />
        <Alan etiket="Yeni parola (tekrar)" tip="password" deger={p2} degistir={setP2} zorunlu otomatik="new-password" />
        <button className="yp-dugme yp-dugme--birincil" disabled={mesgul}>Parolayı kaydet</button>
      </form>
    </>
  );
}
