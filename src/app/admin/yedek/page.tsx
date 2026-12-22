"use client";
import { useState } from "react";
import { ApiHatasi, api, boyut, indir, tarihSaat } from "@/yonetim/api";
import { IzinGerekli } from "@/yonetim/Kabuk";
import { Alan, BilgiKutusu, Dugme, HataKutusu, Kart, SayfaBasligi, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "@/yonetim/ui";

export default function Yedek() { return <IzinGerekli izin="yedek"><Icerik /></IzinGerekli>; }

type Ozet = { tur: string; surum: number; olusturma: string; tablolar: Record<string, unknown[]> };

function Icerik() {
  const { veri, hata, yenile } = useVeri<{ yedekler: { anahtar: string; boyut: number; zaman: string }[] }>("yedek/liste");
  const [dosya, setDosya] = useState<{ ad: string; yedek: Ozet } | null>(null), [okumaHatasi, setOkumaHatasi] = useState<string | null>(null);
  const [parola, setParola] = useState(""), [onay, setOnay] = useState(""), [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const [sonuc, setSonuc] = useState<{ sayilar: Record<string, number>; oncekiDurumYedegi: string } | null>(null);
  const bildir = useBildir(), onayla = useOnayla();

  const sec = async (f: File | undefined) => {
    setDosya(null); setOkumaHatasi(null); setSonuc(null);
    if (!f) return;
    if (f.size > 40 * 1024 * 1024) { setOkumaHatasi("Dosya çok büyük (en fazla 40 MB)."); return; }
    try {
      const y = JSON.parse(await f.text()) as Ozet;
      if (y.tur !== "adn-yazilim-icerik-yedegi" || !y.tablolar) throw new Error("Bu dosya bir ADN Yazılım içerik yedeği değil.");
      setDosya({ ad: f.name, yedek: y });
    } catch (e) { setOkumaHatasi(e instanceof SyntaxError ? "Dosya okunamadı (geçerli JSON değil)." : hataMetni(e)); }
  };
  const geriYukle = async () => {
    if (!dosya) return;
    setAlanlar({});
    if (!(await onayla({ baslik: "Yedeği geri yükle", metin: <p>Sitedeki tüm içerik (sayfalar, makaleler, ayarlar, medya kayıtları, demo sürüm kayıtları, başvurular) bu yedekteki hâliyle <strong>değiştirilecek</strong>. Geri yüklemeden hemen önce mevcut durumun yedeği otomatik alınır. Kullanıcılar ve işlem kayıtları değişmez.</p>, tehlike: true, onayMetni: "Geri yükle" }))) return;
    try {
      const r = await api<{ sayilar: Record<string, number>; oncekiDurumYedegi: string }>("POST", "yedek/geri-yukle", { parola, onay, yedek: dosya.yedek });
      setSonuc(r); setParola(""); setOnay(""); setDosya(null); bildir("basari", "Yedek geri yüklendi."); yenile();
    } catch (e) { if (e instanceof ApiHatasi) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); }
  };
  const tamIndir = async () => { try { await indir("yedek", "adn-yazilim-yedek.json"); } catch (e) { bildir("hata", hataMetni(e)); } };

  return (
    <>
      <SayfaBasligi baslik="Yedekleme" aciklama="İçerik veritabanının (D1) yedeğini indirin ve gerektiğinde geri yükleyin." />
      <div className="yp-iki">
        <div>
          <Kart baslik="Yedek indir">
            <p>Sayfalar, makaleler, sürüm geçmişi, kategoriler, yönlendirmeler, ayarlar, medya kayıtları, demo sürüm kayıtları ve başvurular tek bir JSON dosyasında indirilir.</p>
            <BilgiKutusu tur="uyari">Dosya başvuru sahiplerinin kişisel verilerini içerir: şifreli bir konumda saklayın, e-postayla göndermeyin. Medya ve demo dosyalarının kendisi (R2) bu yedekte yoktur; bkz. <code>npm run yedek</code> (docs/YEDEKLEME_VE_GERI_YUKLEME.md).</BilgiKutusu>
            <Dugme tur="birincil" onClick={tamIndir}>Yedeği indir</Dugme>
          </Kart>
          <Kart baslik="Yedekten geri yükle">
            <label className="yp-dugme">Yedek dosyası seç (.json)<input type="file" hidden accept="application/json,.json" onChange={(e) => { sec(e.target.files?.[0]); e.target.value = ""; }} /></label>
            {okumaHatasi ? <div className="ust-bosluk-4"><HataKutusu metin={okumaHatasi} /></div> : null}
            {dosya ? (
              <div className="ust-bosluk-4">
                <dl className="yp-tanim">
                  <dt>Dosya</dt><dd>{dosya.ad}</dd>
                  <dt>Yedek tarihi</dt><dd>{tarihSaat(dosya.yedek.olusturma)}</dd>
                  <dt>İçerik</dt><dd>{Object.entries(dosya.yedek.tablolar).map(([t, v]) => `${t}: ${Array.isArray(v) ? v.length : 0}`).join(" · ")}</dd>
                </dl>
                <div className="yp-form ust-bosluk-4">
                  <Alan etiket="Parolanız (yeniden doğrulama)" tip="password" deger={parola} degistir={setParola} otomatik="current-password" hata={alanlar.parola} />
                  <Alan etiket="Onay için GERİ YÜKLE yazın" deger={onay} degistir={setOnay} hata={alanlar.onay} />
                </div>
                <div className="ust-bosluk-4"><Dugme tur="tehlike" onClick={geriYukle} devreDisi={!parola || onay !== "GERİ YÜKLE"}>Geri yükle</Dugme></div>
              </div>
            ) : null}
            {sonuc ? <div className="ust-bosluk-4"><BilgiKutusu tur="basari">Geri yüklendi: {Object.entries(sonuc.sayilar).map(([t, n]) => `${t} ${n}`).join(", ")}. Önceki durumun yedeği: <code>{sonuc.oncekiDurumYedegi}</code>. Siteye yansıması için “Siteyi güncelle”.</BilgiKutusu></div> : null}
          </Kart>
        </div>
        <Kart baslik="Otomatik alınan yedekler">
          <p className="yp-soluk yp-kucuk">Her geri yüklemeden önce alınan “önceki durum” yedekleri (R2, herkese kapalı).</p>
          {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !veri.yedekler.length ? <p className="yp-soluk">Yok.</p> : (
            <ul className="yp-akis">{veri.yedekler.map((y) => (
              <li key={y.anahtar}><span><code>{y.anahtar.slice(7)}</code></span><span className="yp-soluk yp-kucuk">{tarihSaat(y.zaman)} · {boyut(y.boyut)} · <button type="button" className="yp-baglanti-dugme" onClick={() => indir(`yedek/r2?anahtar=${encodeURIComponent(y.anahtar)}`, y.anahtar.slice(7)).catch((e) => bildir("hata", hataMetni(e)))}>İndir</button></span></li>
            ))}</ul>
          )}
          <p className="yp-soluk yp-kucuk ust-bosluk-4">Ayrıca Cloudflare D1 “Time Travel” son 7 günün herhangi bir dakikasına geri dönmeyi sağlar (ücretsiz planda 7 gün).</p>
        </Kart>
      </div>
    </>
  );
}
