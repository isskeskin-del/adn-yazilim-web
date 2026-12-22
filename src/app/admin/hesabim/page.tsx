"use client";
import { useState } from "react";
import { ApiHatasi, gonder, tarihSaat } from "@/yonetim/api";
import { useBen } from "@/yonetim/Kabuk";
import { Alan, Dugme, Kart, SayfaBasligi, Yukleniyor, hataMetni, useBildir, useVeri } from "@/yonetim/ui";

type Oturum = { olusturma: string; son_etkinlik: string; tarayici: string | null; bu: boolean };

export default function Hesabim() {
  const ben = useBen();
  const { veri, yenile } = useVeri<{ oturumlar: Oturum[] }>("oturumlar");
  const [f, setF] = useState({ mevcut: "", yeni: "", yeni2: "" }), [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const bildir = useBildir();
  const degistir = async () => {
    setAlanlar({});
    if (f.yeni !== f.yeni2) { setAlanlar({ yeni2: "Parolalar aynı değil." }); return; }
    try { await gonder("parola", { mevcut: f.mevcut, yeni: f.yeni }); setF({ mevcut: "", yeni: "", yeni2: "" }); bildir("basari", "Parola değiştirildi; diğer oturumlarınız kapatıldı."); yenile(); }
    catch (e) { if (e instanceof ApiHatasi) setAlanlar(e.alanlar.parola ? { yeni: e.alanlar.parola, ...e.alanlar } : e.alanlar); bildir("hata", hataMetni(e)); }
  };
  const digerleri = async () => { try { await gonder("oturumlar/digerlerini-kapat"); bildir("basari", "Diğer oturumlar kapatıldı."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); } };
  if (!ben) return <Yukleniyor />;
  return (
    <>
      <SayfaBasligi baslik="Hesabım" aciklama={`${ben.kullaniciAdi} · ${ben.rol === "yonetici" ? "Yönetici" : "Editör"}${ben.eposta ? ` · ${ben.eposta}` : ""}`} />
      <div className="yp-iki">
        <Kart baslik="Parola değiştir">
          <div className="yp-form" style={{ gridTemplateColumns: "1fr" }}>
            <Alan etiket="Mevcut parola" tip="password" deger={f.mevcut} degistir={(v) => setF({ ...f, mevcut: v })} otomatik="current-password" hata={alanlar.mevcut} />
            <Alan etiket="Yeni parola" tip="password" deger={f.yeni} degistir={(v) => setF({ ...f, yeni: v })} otomatik="new-password" hata={alanlar.yeni} ipucu="En az 12 karakter; kullanıcı adınızı içeremez." />
            <Alan etiket="Yeni parola (tekrar)" tip="password" deger={f.yeni2} degistir={(v) => setF({ ...f, yeni2: v })} otomatik="new-password" hata={alanlar.yeni2} />
          </div>
          <div className="ust-bosluk-4"><Dugme tur="birincil" onClick={degistir} devreDisi={!f.mevcut || !f.yeni}>Parolayı değiştir</Dugme></div>
        </Kart>
        <Kart baslik="Açık oturumlar" eylem={veri && veri.oturumlar.length > 1 ? <Dugme kucuk onClick={digerleri}>Diğerlerini kapat</Dugme> : undefined}>
          {!veri ? <Yukleniyor /> : <ul className="yp-akis">{veri.oturumlar.map((o, i) => <li key={i}><span>{o.tarayici ?? "Bilinmeyen tarayıcı"}{o.bu ? <strong> · bu oturum</strong> : null}</span><span className="yp-soluk yp-kucuk">Açılış {tarihSaat(o.olusturma)} · son etkinlik {tarihSaat(o.son_etkinlik)}</span></li>)}</ul>}
          <p className="yp-soluk yp-kucuk ust-bosluk-4">Oturum, 2 saat işlem yapılmazsa ya da en geç 12 saat sonra kendiliğinden kapanır.</p>
        </Kart>
      </div>
    </>
  );
}
