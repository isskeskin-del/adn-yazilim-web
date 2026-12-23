"use client";
import { useState } from "react";
import { ApiHatasi, gonder, guncelle, tarihSaat } from "@/yonetim/api";
import { IzinGerekli, useBen } from "@/yonetim/Kabuk";
import { Alan, BilgiKutusu, Dugme, HataKutusu, Kart, Rozet, SayfaBasligi, Secim, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "@/yonetim/ui";

type K = { id: string; kullanici_adi: string; ad: string; eposta: string | null; rol: "yonetici" | "editor"; etkin: number; son_giris: string | null; olusturma: string; parola_var: number; iki_adim: number; oturum_sayisi: number };
const ROLLER = [{ deger: "editor", ad: "Editör — içerik, medya, yayın" }, { deger: "yonetici", ad: "Yönetici — tüm yetkiler" }];

export default function Kullanicilar() { return <IzinGerekli izin="kullanici"><Icerik /></IzinGerekli>; }

function Icerik() {
  const { veri, hata, yenile } = useVeri<{ kullanicilar: K[] }>("kullanicilar");
  const [baglanti, setBaglanti] = useState<{ ad: string; url: string; sure: string } | null>(null);
  const [yeni, setYeni] = useState(false), [kodSifirla, setKodSifirla] = useState<K | null>(null);
  const ben = useBen(), bildir = useBildir(), onayla = useOnayla();
  const tamUrl = (yol: string) => `${location.origin}${yol}`;

  const rolDegis = async (k: K, rol: string) => {
    if (!(await onayla({ baslik: "Rolü değiştir", metin: <p>{k.kullanici_adi} kullanıcısının rolü değişecek; açık oturumları kapatılır.</p>, onayMetni: "Değiştir" }))) return;
    try { await guncelle(`kullanicilar/${k.id}`, { rol }); bildir("basari", "Rol güncellendi."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const etkinlik = async (k: K) => {
    if (!(await onayla({ baslik: k.etkin ? "Hesabı devre dışı bırak" : "Hesabı etkinleştir", metin: <p>{k.etkin ? "Kullanıcı giriş yapamaz; açık oturumları kapatılır." : "Kullanıcı yeniden giriş yapabilir."}</p>, tehlike: Boolean(k.etkin), onayMetni: k.etkin ? "Devre dışı bırak" : "Etkinleştir" }))) return;
    try { await guncelle(`kullanicilar/${k.id}`, { etkin: !k.etkin }); bildir("basari", "Güncellendi."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const sifirlama = async (k: K) => {
    try { const r = await gonder<{ baglanti: string; gecerlilikDk: number }>(`kullanicilar/${k.id}/sifirlama`); setBaglanti({ ad: k.kullanici_adi, url: tamUrl(r.baglanti), sure: `${r.gecerlilikDk} dakika` }); }
    catch (e) { bildir("hata", hataMetni(e)); }
  };
  const oturumKapat = async (k: K) => { try { await gonder(`kullanicilar/${k.id}/oturumlari-kapat`); bildir("basari", "Oturumlar kapatıldı."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); } };

  return (
    <>
      <SayfaBasligi baslik="Kullanıcılar" aciklama="Yeni kullanıcılar parolalarını tek kullanımlık bir bağlantıyla kendileri belirler; parolalar yöneticiye gösterilmez." eylemler={<Dugme tur="birincil" onClick={() => setYeni(true)}>+ Kullanıcı ekle</Dugme>} />
      {baglanti ? (
        <BilgiKutusu tur="basari">
          <strong>{baglanti.ad}</strong> için parola belirleme bağlantısı ({baglanti.sure} geçerli, tek kullanımlık). Kişiye güvenli bir kanaldan iletin; bu ekrandan ayrılınca bir daha gösterilmez:
          <p className="ust-bosluk-3"><code>{baglanti.url}</code> <button type="button" className="yp-baglanti-dugme" onClick={() => { navigator.clipboard?.writeText(baglanti.url); bildir("bilgi", "Kopyalandı."); }}>Kopyala</button> · <button type="button" className="yp-baglanti-dugme" onClick={() => setBaglanti(null)}>Gizle</button></p>
        </BilgiKutusu>
      ) : null}
      {yeni ? <YeniKullanici kapat={() => setYeni(false)} olustu={(ad, url) => { setYeni(false); setBaglanti({ ad, url: tamUrl(url), sure: "72 saat" }); yenile(); }} /> : null}
      {kodSifirla ? <IkiAdimSifirla k={kodSifirla} kapat={() => { setKodSifirla(null); yenile(); }} /> : null}
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : (
        <div className="yp-tablo-sar">
          <table className="yp-tablo yp-tablo--yigin">
            <thead><tr><th>Kullanıcı</th><th>Rol</th><th>Durum</th><th>Son giriş</th><th></th></tr></thead>
            <tbody>{veri.kullanicilar.map((k) => (
              <tr key={k.id}>
                <td data-baslik="Kullanıcı"><strong>{k.kullanici_adi}</strong>{k.id === ben?.id ? <span className="yp-soluk"> (siz)</span> : null}<br /><span className="yp-soluk yp-kucuk">{k.ad}{k.eposta ? ` · ${k.eposta}` : ""}</span></td>
                <td data-baslik="Rol">{k.id === ben?.id ? (k.rol === "yonetici" ? "Yönetici" : "Editör") : <select value={k.rol} onChange={(e) => rolDegis(k, e.target.value)} aria-label="Rol" style={{ width: "auto" }}>{ROLLER.map((r) => <option key={r.deger} value={r.deger}>{r.deger === "yonetici" ? "Yönetici" : "Editör"}</option>)}</select>}</td>
                <td data-baslik="Durum">{k.etkin ? <Rozet durum="x" metin="Etkin" /> : <Rozet durum="arsiv" metin="Devre dışı" />}{!k.parola_var ? <> <Rozet durum="yukleniyor" metin="Parola belirlenmedi" /></> : null}{k.iki_adim ? <> <Rozet durum="dogrulandi" metin="İki adımlı" /></> : null}<br /><span className="yp-soluk yp-kucuk">{k.oturum_sayisi} açık oturum</span></td>
                <td data-baslik="Son giriş" className="yp-kucuk">{tarihSaat(k.son_giris)}</td>
                <td className="yp-sag">{k.id !== ben?.id ? (
                  <div className="yp-eylemler" style={{ justifyContent: "flex-end" }}>
                    <Dugme kucuk onClick={() => sifirlama(k)}>Parola bağlantısı</Dugme>
                    {k.iki_adim && ben?.ikiAdim ? <Dugme kucuk onClick={() => setKodSifirla(k)}>İki adımı sıfırla</Dugme> : null}
                    {k.oturum_sayisi ? <Dugme kucuk onClick={() => oturumKapat(k)}>Oturumları kapat</Dugme> : null}
                    <Dugme kucuk tur={k.etkin ? "tehlike" : "ikincil"} onClick={() => etkinlik(k)}>{k.etkin ? "Devre dışı bırak" : "Etkinleştir"}</Dugme>
                  </div>
                ) : <a className="yp-kucuk" href="/admin/hesabim/">Hesabım</a>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <Kart baslik="Roller" className="ust-bosluk-6">
        <dl className="yp-tanim"><dt>Yönetici</dt><dd>Tüm bölümler: başvurular, lisanslar (iki adımlı doğrulama açıksa), demo sürümleri, kullanıcılar, ayarlar, işlem kayıtları, yedekleme.</dd><dt>Editör</dt><dd>Sayfalar, Kaynak Merkezi, medya, SEO yönlendirmeleri ve siteyi güncelleme. Başvurulara (kişisel veri), demo dosyalarına ve ayarlara erişemez.</dd></dl>
      </Kart>
    </>
  );
}

function YeniKullanici({ kapat, olustu }: { kapat: () => void; olustu: (ad: string, url: string) => void }) {
  const [f, setF] = useState({ kullaniciAdi: "", ad: "", eposta: "", rol: "editor" }), [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const bildir = useBildir();
  const ekle = async () => {
    setAlanlar({});
    try { const r = await gonder<{ baglanti: string }>("kullanicilar", { ...f, eposta: f.eposta || undefined }); olustu(f.kullaniciAdi, r.baglanti); }
    catch (e) { if (e instanceof ApiHatasi) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); }
  };
  return (
    <Kart baslik="Yeni kullanıcı">
      <div className="yp-form">
        <Alan etiket="Kullanıcı adı" deger={f.kullaniciAdi} degistir={(v) => setF({ ...f, kullaniciAdi: v.toLocaleLowerCase("tr") })} azami={40} hata={alanlar.kullaniciAdi} ipucu="Küçük harf, rakam, nokta, tire, alt çizgi." />
        <Alan etiket="Ad soyad" deger={f.ad} degistir={(v) => setF({ ...f, ad: v })} azami={100} hata={alanlar.ad} />
        <Alan etiket="E-posta" tip="email" deger={f.eposta} degistir={(v) => setF({ ...f, eposta: v })} azami={160} hata={alanlar.eposta} ipucu="Parola sıfırlama için." />
        <Secim etiket="Rol" deger={f.rol} degistir={(v) => setF({ ...f, rol: v })} secenekler={ROLLER} hata={alanlar.rol} />
      </div>
      <div className="yp-eylemler ust-bosluk-4"><Dugme tur="birincil" onClick={ekle} devreDisi={!f.kullaniciAdi || !f.ad}>Oluştur ve bağlantı üret</Dugme><Dugme onClick={kapat}>Vazgeç</Dugme></div>
    </Kart>
  );
}

function IkiAdimSifirla({ k, kapat }: { k: K; kapat: () => void }) {
  const [parola, setParola] = useState("");
  const bildir = useBildir();
  const sifirla = async () => { try { await gonder(`kullanicilar/${k.id}/iki-adim-sifirla`, { parola }); bildir("basari", "İki adımlı doğrulama sıfırlandı; kullanıcı yeniden kurabilir."); kapat(); } catch (e) { bildir("hata", hataMetni(e)); } };
  return (
    <Kart baslik={`${k.kullanici_adi}: iki adımlı doğrulamayı sıfırla`}>
      <p className="yp-soluk">Telefonunu ve kurtarma kodlarını kaybeden kullanıcı için. Bundan sonra yalnız parolasıyla girer. İsteğin gerçekten ondan geldiğinden emin olun.</p>
      <Alan etiket="Kendi parolanız" tip="password" deger={parola} degistir={setParola} otomatik="current-password" />
      <div className="yp-eylemler ust-bosluk-4"><Dugme tur="tehlike" onClick={sifirla} devreDisi={!parola}>Sıfırla</Dugme><Dugme onClick={kapat}>Vazgeç</Dugme></div>
    </Kart>
  );
}
