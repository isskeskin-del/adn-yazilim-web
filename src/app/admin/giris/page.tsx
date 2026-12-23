"use client";
import { useEffect, useState } from "react";
import { ApiHatasi, al, gonder } from "@/yonetim/api";
import { Alan, BilgiKutusu, HataKutusu } from "@/yonetim/ui";

/** Yalnız panel içine dönüş: dış adrese yönlendirme (açık yönlendirme) engellenir. */
const guvenliDonus = (d: string | null) => (d && /^\/admin\/[A-Za-z0-9/_\-?=&.%]*$/.test(d) && !d.startsWith("//") ? d : "/admin/");

export default function Giris() {
  const [ad, setAd] = useState(""), [parola, setParola] = useState("");
  const [hata, setHata] = useState<string | null>(null), [mesgul, setMesgul] = useState(false);
  const [kodAdimi, setKodAdimi] = useState(false), [kod, setKod] = useState("");
  const [kurulum, setKurulum] = useState(false), [unuttum, setUnuttum] = useState(false), [eposta, setEposta] = useState(""), [bilgi, setBilgi] = useState<string | null>(null);
  useEffect(() => { al<{ gerekli: boolean }>("kurulum").then((r) => setKurulum(r.gerekli), () => undefined); }, []);

  const gir = async (e: React.FormEvent) => {
    e.preventDefault(); setHata(null); setMesgul(true);
    try {
      const r = await gonder<{ ikiAdim?: boolean }>("giris", { kullaniciAdi: ad, parola, kod: kodAdimi ? kod : undefined });
      if (r.ikiAdim) { setKodAdimi(true); setMesgul(false); return; }
      location.href = guvenliDonus(new URLSearchParams(location.search).get("donus"));
    } catch (er) {
      setHata(er instanceof ApiHatasi ? er.message : "Giriş yapılamadı.");
      if (!(er instanceof ApiHatasi && er.kod === "kod")) { setParola(""); setKodAdimi(false); }
      setKod(""); setMesgul(false);
    }
  };
  const sifirlamaIste = async (e: React.FormEvent) => {
    e.preventDefault(); setHata(null); setMesgul(true);
    try { const r = await gonder<{ mesaj: string }>("sifirlama-iste", { eposta }); setBilgi(r.mesaj); }
    catch (er) { setHata(er instanceof ApiHatasi ? er.message : "İstek gönderilemedi."); }
    finally { setMesgul(false); }
  };

  if (unuttum) return (
    <>
      <h1>Parolamı unuttum</h1>
      <p className="yp-soluk">Hesabınıza kayıtlı e-posta adresini yazın. Adres kayıtlıysa bir sıfırlama bağlantısı gönderilir (60 dakika geçerli).</p>
      {bilgi ? <BilgiKutusu tur="basari">{bilgi}</BilgiKutusu> : (
        <form onSubmit={sifirlamaIste}>
          {hata ? <HataKutusu metin={hata} /> : null}
          <Alan etiket="E-posta" tip="email" deger={eposta} degistir={setEposta} zorunlu otomatik="email" />
          <button className="yp-dugme yp-dugme--birincil" disabled={mesgul}>Bağlantı gönder</button>
        </form>
      )}
      <p className="ust-bosluk-5"><button type="button" className="yp-baglanti-dugme" onClick={() => { setUnuttum(false); setBilgi(null); setHata(null); }}>← Girişe dön</button></p>
      <p className="yp-soluk yp-kucuk">E-posta gönderimi yapılandırılmamışsa sistem yöneticinizden yeni bir sıfırlama bağlantısı isteyin.</p>
    </>
  );

  if (kodAdimi) return (
    <>
      <h1>Doğrulama kodu</h1>
      <p className="yp-soluk">Telefonunuzdaki doğrulama uygulamasında görünen 6 haneli kodu yazın.</p>
      <form onSubmit={gir}>
        {hata ? <HataKutusu metin={hata} /> : null}
        <Alan etiket="Kod" deger={kod} degistir={setKod} zorunlu otomatik="one-time-code" azami={16} ipucu="Telefonunuz yanınızda değilse kurtarma kodlarınızdan birini yazın." />
        <button className="yp-dugme yp-dugme--birincil" disabled={mesgul}>{mesgul ? "Giriş yapılıyor…" : "Doğrula ve gir"}</button>
      </form>
      <p className="ust-bosluk-5"><button type="button" className="yp-baglanti-dugme" onClick={() => { setKodAdimi(false); setKod(""); setParola(""); setHata(null); }}>← Girişe dön</button></p>
    </>
  );

  return (
    <>
      <h1>Giriş</h1>
      <p className="yp-soluk">Yönetim paneline hesabınızla giriş yapın.</p>
      {kurulum ? <BilgiKutusu>Henüz yönetici hesabı yok. <a href="/admin/kurulum/">İlk kurulumu yapın</a>.</BilgiKutusu> : null}
      <form onSubmit={gir}>
        {hata ? <HataKutusu metin={hata} /> : null}
        <Alan etiket="Kullanıcı adı" deger={ad} degistir={setAd} zorunlu otomatik="username" azami={60} />
        <Alan etiket="Parola" tip="password" deger={parola} degistir={setParola} zorunlu otomatik="current-password" azami={200} />
        <button className="yp-dugme yp-dugme--birincil" disabled={mesgul}>{mesgul ? "Giriş yapılıyor…" : "Giriş yap"}</button>
      </form>
      <p className="ust-bosluk-5"><button type="button" className="yp-baglanti-dugme" onClick={() => setUnuttum(true)}>Parolamı unuttum</button></p>
    </>
  );
}
