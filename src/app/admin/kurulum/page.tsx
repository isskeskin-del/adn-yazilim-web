"use client";
// İlk yönetici kurulumu: yalnız hiç kullanıcı yokken ve sunucudaki KURULUM_ANAHTARI (gizli ortam değişkeni) bilinerek yapılabilir.
import { useEffect, useState } from "react";
import { ApiHatasi, al, gonder } from "@/yonetim/api";
import { Alan, BilgiKutusu, HataKutusu } from "@/yonetim/ui";

export default function Kurulum() {
  const [durum, setDurum] = useState<{ gerekli: boolean; anahtarTanimli: boolean } | null>(null);
  const [f, setF] = useState({ kurulumAnahtari: "", kullaniciAdi: "", ad: "", eposta: "", parola: "", parola2: "" });
  const [hata, setHata] = useState<string | null>(null), [alanlar, setAlanlar] = useState<Record<string, string>>({}), [mesgul, setMesgul] = useState(false), [tamam, setTamam] = useState(false);
  useEffect(() => { al<{ gerekli: boolean; anahtarTanimli: boolean }>("kurulum").then(setDurum, (e) => setHata(e.message)); }, []);
  const d = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  const kur = async (e: React.FormEvent) => {
    e.preventDefault(); setHata(null); setAlanlar({});
    if (f.parola !== f.parola2) { setAlanlar({ parola2: "Parolalar aynı değil." }); return; }
    setMesgul(true);
    try { await gonder("kurulum", { kurulumAnahtari: f.kurulumAnahtari, kullaniciAdi: f.kullaniciAdi, ad: f.ad, eposta: f.eposta || undefined, parola: f.parola }); setTamam(true); }
    catch (er) { if (er instanceof ApiHatasi) { setHata(er.message); setAlanlar(er.alanlar); } else setHata("Kurulum yapılamadı."); }
    finally { setMesgul(false); }
  };

  if (tamam) return <><h1>Kurulum tamamlandı</h1><BilgiKutusu tur="basari">Yönetici hesabı oluşturuldu.</BilgiKutusu><a className="yp-dugme yp-dugme--birincil" href="/admin/giris/">Giriş yap</a></>;
  if (!durum) return hata ? <HataKutusu metin={hata} /> : <p className="yp-soluk">Denetleniyor…</p>;
  if (!durum.gerekli) return <><h1>Kurulum yapılmış</h1><p>Bu sitede yönetici hesabı zaten var.</p><a href="/admin/giris/">Giriş sayfası</a></>;
  if (!durum.anahtarTanimli) return <><h1>İlk kurulum</h1><BilgiKutusu tur="uyari">Sunucuda <code>KURULUM_ANAHTARI</code> gizli değişkeni tanımlı değil (en az 24 karakter). Cloudflare panelinden ekleyip yeniden deneyin.</BilgiKutusu></>;
  return (
    <>
      <h1>İlk yönetici hesabı</h1>
      <p className="yp-soluk">Kurulum anahtarı, sitenin barındırma ayarlarına gizli değişken olarak girilen değerdir. Kurulum bir kez yapılır.</p>
      <form onSubmit={kur}>
        {hata ? <HataKutusu metin={hata} /> : null}
        <Alan etiket="Kurulum anahtarı" tip="password" deger={f.kurulumAnahtari} degistir={d("kurulumAnahtari")} zorunlu otomatik="off" hata={alanlar.kurulumAnahtari} />
        <Alan etiket="Kullanıcı adı" deger={f.kullaniciAdi} degistir={d("kullaniciAdi")} zorunlu otomatik="username" azami={40} hata={alanlar.kullaniciAdi} ipucu="Küçük harf, rakam, nokta, tire. “admin” gibi tahmin edilebilir adlar kabul edilmez." />
        <Alan etiket="Ad soyad" deger={f.ad} degistir={d("ad")} zorunlu azami={100} hata={alanlar.ad} />
        <Alan etiket="E-posta (parola sıfırlama için)" tip="email" deger={f.eposta} degistir={d("eposta")} otomatik="email" hata={alanlar.eposta} />
        <Alan etiket="Parola" tip="password" deger={f.parola} degistir={d("parola")} zorunlu otomatik="new-password" hata={alanlar.parola} ipucu="En az 12 karakter; yaygın parolalar ve kullanıcı adını içeren parolalar reddedilir." />
        <Alan etiket="Parola (tekrar)" tip="password" deger={f.parola2} degistir={d("parola2")} zorunlu otomatik="new-password" hata={alanlar.parola2} />
        <button className="yp-dugme yp-dugme--birincil" disabled={mesgul}>Hesabı oluştur</button>
      </form>
    </>
  );
}
