"use client";
import { useState } from "react";
import type { SeoGenelAyarlari } from "@/lib/icerik-tipleri";
import { ApiHatasi, gonder, sil, tarihSaat } from "@/yonetim/api";
import { AyarDuzenleyici } from "@/yonetim/ayar";
import { IzinGerekli, yayinDegisti } from "@/yonetim/Kabuk";
import { MedyaSecici } from "@/yonetim/bilesenler";
import { Alan, BilgiKutusu, Bos, Dugme, HataKutusu, Kart, Onay, SayfaBasligi, Secim, Sekmeler, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "@/yonetim/ui";

export default function Seo() {
  const [sekme, setSekme] = useState<"genel" | "yonlendirme" | "teknik">("genel");
  return (
    <IzinGerekli izin="icerik">
      <SayfaBasligi baslik="SEO ve yönlendirme" aciklama="Sitenin geneline ait arama motoru ayarları, doğrulama kodları ve 301/302 yönlendirmeleri. Sayfa bazlı SEO, her sayfanın düzenleyicisindeki “SEO” sekmesindedir." />
      <Sekmeler secili={sekme} degistir={setSekme} sekmeler={[{ id: "genel", ad: "Genel SEO" }, { id: "yonlendirme", ad: "Yönlendirmeler" }, { id: "teknik", ad: "Site haritası ve robots" }]} />
      {sekme === "genel" ? <Genel /> : sekme === "yonlendirme" ? <Yonlendirmeler /> : <Teknik />}
    </IzinGerekli>
  );
}

function Genel() {
  return (
    <AyarDuzenleyici<SeoGenelAyarlari> anahtar="seo" ad="Genel SEO">
      {(d, deg, h) => (
        <>
          <Kart baslik="Varsayılanlar">
            <div className="yp-form">
              <Alan genis etiket="Varsayılan meta açıklama" cokSatir={2} deger={d.varsayilanAciklama} degistir={(v) => deg({ varsayilanAciklama: v || undefined })} azami={200} sayac={{ ideal: [70, 160] }} hata={h.varsayilanAciklama} />
              <MedyaSecici etiket="Varsayılan sosyal paylaşım görseli" deger={d.varsayilanOgGorsel} degistir={(v) => deg({ varsayilanOgGorsel: v })} ipucu="1200×630 önerilir. Boşsa yerleşik ADN Yazılım görseli." />
              <Onay etiket="Organization (kuruluş) yapılandırılmış verisi" deger={d.organizasyonSemasi} degistir={(v) => deg({ organizasyonSemasi: v })} />
              <Onay etiket="WebSite yapılandırılmış verisi" deger={d.siteSemasi} degistir={(v) => deg({ siteSemasi: v })} />
            </div>
          </Kart>
          <Kart baslik="Doğrulama ve analiz">
            <div className="yp-form">
              <Alan etiket="Google Search Console doğrulama kodu" deger={d.googleDogrulama} degistir={(v) => deg({ googleDogrulama: v || undefined })} azami={120} hata={h.googleDogrulama} ipucu="“HTML etiketi” yöntemindeki content değeri." />
              <Alan etiket="Bing Webmaster doğrulama kodu" deger={d.bingDogrulama} degistir={(v) => deg({ bingDogrulama: v || undefined })} azami={120} hata={h.bingDogrulama} />
              <Alan etiket="Cloudflare Web Analytics jetonu" deger={d.cloudflareAnalitikJetonu} degistir={(v) => deg({ cloudflareAnalitikJetonu: v || undefined })} azami={120} hata={h.cloudflareAnalitikJetonu} ipucu="Çerezsiz ölçüm; girildiğinde sitede ölçüm betiği etkinleşir." />
              <Alan etiket="Google Analytics ölçüm kimliği" deger={d.googleAnalitikKimligi} degistir={(v) => deg({ googleAnalitikKimligi: v || undefined })} azami={120} hata={h.googleAnalitikKimligi} yerTutucu="G-XXXXXXX" />
            </div>
            <BilgiKutusu tur="uyari">Google Analytics çerez kullanır; çerez onayı mekanizması kurulmadan siteye eklenmez. Kimlik yalnız kayıtlı tutulur. Sıralama/trafik verileri bu panelde üretilmez.</BilgiKutusu>
          </Kart>
        </>
      )}
    </AyarDuzenleyici>
  );
}

type Yon = { id: string; kaynak: string; hedef: string; kod: number; not_metni: string | null; otomatik: number; olusturma: string };
function Yonlendirmeler() {
  const { veri, hata, yenile } = useVeri<{ yonlendirmeler: Yon[] }>("yonlendirmeler");
  const [f, setF] = useState({ kaynak: "", hedef: "", kod: "301", not: "" }), [alanlar, setAlanlar] = useState<Record<string, string>>({}), [ara, setAra] = useState("");
  const bildir = useBildir(), onayla = useOnayla();
  const ekle = async () => {
    setAlanlar({});
    try { await gonder("yonlendirmeler", { ...f, kod: Number(f.kod) }); bildir("basari", "Yönlendirme kaydedildi."); setF({ kaynak: "", hedef: "", kod: "301", not: "" }); yayinDegisti(); yenile(); }
    catch (e) { if (e instanceof ApiHatasi) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); }
  };
  const kaldir = async (y: Yon) => {
    if (!(await onayla({ baslik: "Yönlendirmeyi sil", metin: <p><code>{y.kaynak}</code> → <code>{y.hedef}</code> silinecek; eski adres 404 dönebilir.</p>, tehlike: true, onayMetni: "Sil" }))) return;
    try { await sil(`yonlendirmeler/${y.id}`); yayinDegisti(); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const liste = (veri?.yonlendirmeler ?? []).filter((y) => !ara || `${y.kaynak} ${y.hedef}`.includes(ara));
  return (
    <>
      <Kart baslik="Yeni yönlendirme">
        <div className="yp-form">
          <Alan etiket="Eski adres (kaynak)" deger={f.kaynak} degistir={(v) => setF({ ...f, kaynak: v })} azami={300} yerTutucu="/eski-sayfa/" hata={alanlar.kaynak} />
          <Alan etiket="Yeni adres (hedef)" deger={f.hedef} degistir={(v) => setF({ ...f, hedef: v })} azami={300} yerTutucu="/yeni-sayfa/" hata={alanlar.hedef} />
          <Secim etiket="Tür" deger={f.kod} degistir={(v) => setF({ ...f, kod: v })} secenekler={[{ deger: "301", ad: "301 — kalıcı (SEO değeri aktarılır)" }, { deger: "302", ad: "302 — geçici" }]} />
          <Alan etiket="Not" deger={f.not} degistir={(v) => setF({ ...f, not: v })} azami={200} />
        </div>
        <div className="ust-bosluk-4"><Dugme tur="birincil" onClick={ekle} devreDisi={!f.kaynak || !f.hedef}>Kaydet</Dugme></div>
        <p className="yp-soluk yp-kucuk ust-bosluk-4">Sayfa/makale adresi değiştiğinde ya da silindiğinde yönlendirme otomatik eklenir. Sınır: 1.900 kural (Cloudflare Pages statik yönlendirme sınırı 2.000).</p>
      </Kart>
      <div className="yp-suzgec"><input type="search" placeholder="Adres ara…" value={ara} onChange={(e) => setAra(e.target.value)} aria-label="Yönlendirme ara" />{veri ? <span className="yp-soluk yp-kucuk">{veri.yonlendirmeler.length} kural</span> : null}</div>
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !liste.length ? <Bos>Yönlendirme yok.</Bos> : (
        <div className="yp-tablo-sar">
          <table className="yp-tablo yp-tablo--yigin">
            <thead><tr><th>Kaynak</th><th>Hedef</th><th>Tür</th><th>Not</th><th>Eklenme</th><th></th></tr></thead>
            <tbody>{liste.map((y) => (
              <tr key={y.id}>
                <td data-baslik="Kaynak"><code>{y.kaynak}</code></td><td data-baslik="Hedef"><code>{y.hedef}</code></td><td data-baslik="Tür">{y.kod}</td>
                <td data-baslik="Not" className="yp-kucuk">{y.not_metni}{y.otomatik ? <span className="yp-soluk"> (otomatik)</span> : null}</td>
                <td data-baslik="Eklenme" className="yp-kucuk">{tarihSaat(y.olusturma)}</td>
                <td className="yp-sag"><Dugme kucuk tur="tehlike" onClick={() => kaldir(y)}>Sil</Dugme></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

function Teknik() {
  return (
    <Kart baslik="Otomatik üretilen dosyalar">
      <ul className="yp-akis">
        <li><a href="/sitemap.xml" target="_blank" rel="noopener">/sitemap.xml ↗</a><span className="yp-soluk yp-kucuk">Her site güncellemesinde yeniden üretilir. Yayındaki sayfalar, makaleler, kategoriler ve özel sayfalar; “noindex” işaretliler hariç.</span></li>
        <li><a href="/robots.txt" target="_blank" rel="noopener">/robots.txt ↗</a><span className="yp-soluk yp-kucuk">/admin/, /api/ ve /medya/ taranmaz; site haritası belirtilir.</span></li>
        <li><span>404 sayfası</span><span className="yp-soluk yp-kucuk">Bulunamayan adreslerde site menüsüyle birlikte gösterilir.</span></li>
        <li><span>Yapılandırılmış veri</span><span className="yp-soluk yp-kucuk">Organization, WebSite, SoftwareApplication (ADN ERP), Article (makaleler), BreadcrumbList (alt sayfalar).</span></li>
      </ul>
    </Kart>
  );
}
