"use client";
import { useState } from "react";
import { ApiHatasi, gonder, tarihSaat } from "@/yonetim/api";
import { karekodYolu } from "@/yonetim/karekod";
import { useBen } from "@/yonetim/Kabuk";
import { Alan, BilgiKutusu, Dugme, Kart, SayfaBasligi, Yukleniyor, hataMetni, useBildir, useVeri } from "@/yonetim/ui";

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
        <aside>
        <IkiAdim />
        <Kart baslik="Açık oturumlar" eylem={veri && veri.oturumlar.length > 1 ? <Dugme kucuk onClick={digerleri}>Diğerlerini kapat</Dugme> : undefined}>
          {!veri ? <Yukleniyor /> : <ul className="yp-akis">{veri.oturumlar.map((o, i) => <li key={i}><span>{o.tarayici ?? "Bilinmeyen tarayıcı"}{o.bu ? <strong> · bu oturum</strong> : null}</span><span className="yp-soluk yp-kucuk">Açılış {tarihSaat(o.olusturma)} · son etkinlik {tarihSaat(o.son_etkinlik)}</span></li>)}</ul>}
          <p className="yp-soluk yp-kucuk ust-bosluk-4">Oturum, 2 saat işlem yapılmazsa ya da en geç 12 saat sonra kendiliğinden kapanır.</p>
        </Kart>
        </aside>
      </div>
    </>
  );
}

type Durum = { etkin: boolean; kurulabilir: boolean; kalanKurtarma: number };

function IkiAdim() {
  const { veri, yenile } = useVeri<Durum>("iki-adim");
  const [parola, setParola] = useState(""), [kod, setKod] = useState(""), [kurulum, setKurulum] = useState<{ gizli: string; uri: string } | null>(null), [kodlar, setKodlar] = useState<string[] | null>(null);
  const bildir = useBildir();
  const dene = async (f: () => Promise<void>) => { try { await f(); } catch (e) { bildir("hata", hataMetni(e)); setKod(""); } };
  const baslat = () => dene(async () => { setKurulum(await gonder("iki-adim/baslat", { parola })); setParola(""); });
  const etkinlestir = () => dene(async () => { const r = await gonder<{ kurtarmaKodlari: string[] }>("iki-adim/etkinlestir", { kod }); setKodlar(r.kurtarmaKodlari); setKurulum(null); setKod(""); yenile(); });
  const kapat = () => dene(async () => { await gonder("iki-adim/kapat", { parola, kod }); location.reload(); });
  const qr = kurulum ? karekodYolu(kurulum.uri) : null;
  return (
    <Kart baslik="İki adımlı doğrulama">
      {!veri ? <Yukleniyor /> : kodlar ? (
        <>
          <BilgiKutusu tur="uyari">Bu kurtarma kodlarını şimdi yazdırın ya da güvenli bir yere kaydedin; bir daha gösterilmez. Telefonunuzu kaybederseniz her biriyle bir kez giriş yapabilirsiniz.</BilgiKutusu>
          <pre className="yp-kod">{kodlar.join("\n")}</pre>
          <div className="yp-eylemler ust-bosluk-4"><Dugme onClick={async () => { try { await navigator.clipboard.writeText(kodlar.join("\n")); bildir("basari", "Kodlar kopyalandı."); } catch { bildir("hata", "Kopyalanamadı; elle seçip kopyalayın."); } }}>Kopyala</Dugme><Dugme tur="birincil" onClick={() => location.reload()}>Kaydettim</Dugme></div>
        </>
      ) : kurulum && qr ? (
        <>
          <p>1. Telefonunuzdaki doğrulama uygulamasıyla (Google Authenticator, Microsoft Authenticator vb.) bu karekodu okutun.</p>
          <svg viewBox={`0 0 ${qr.kenar} ${qr.kenar}`} width={208} height={208} role="img" aria-label="Doğrulama uygulaması karekodu" shapeRendering="crispEdges" style={{ background: "#fff" }}><path d={qr.yol} fill="#000" /></svg>
          <p className="yp-soluk yp-kucuk">Okutamıyorsanız anahtarı elle girin: <code>{kurulum.gizli.match(/.{1,4}/g)!.join(" ")}</code></p>
          <Alan etiket="2. Uygulamada görünen 6 haneli kod" deger={kod} degistir={setKod} otomatik="one-time-code" azami={7} />
          <div className="ust-bosluk-4"><Dugme tur="birincil" onClick={etkinlestir} devreDisi={kod.replace(/\s/g, "").length !== 6}>Doğrula ve aç</Dugme></div>
        </>
      ) : !veri.kurulabilir && !veri.etkin ? <BilgiKutusu tur="uyari">Sunucuda IKI_ADIM_ANAHTARI tanımlı olmadığı için kurulamıyor.</BilgiKutusu> : (
        <>
          <p>{veri.etkin ? `Açık. Girişte parolanın yanında telefonunuzdaki kod da istenir. Kalan kurtarma kodu: ${veri.kalanKurtarma}.` : "Kapalı. Lisanslar bölümünü açmak için gereklidir; parolanız ele geçse bile telefonunuz olmadan giriş yapılamaz."}</p>
          <div className="yp-form" style={{ gridTemplateColumns: "1fr" }}>
            <Alan etiket="Parolanız" tip="password" deger={parola} degistir={setParola} otomatik="current-password" />
            {veri.etkin ? <Alan etiket="Doğrulama kodu" deger={kod} degistir={setKod} otomatik="one-time-code" azami={16} /> : null}
          </div>
          <div className="ust-bosluk-4">{veri.etkin ? <Dugme tur="tehlike" onClick={kapat} devreDisi={!parola || !kod}>Kapat</Dugme> : <Dugme tur="birincil" onClick={baslat} devreDisi={!parola}>Kurulumu başlat</Dugme>}</div>
        </>
      )}
    </Kart>
  );
}
