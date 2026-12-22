"use client";
// Makale düzenleyici: Markdown gövde (ham HTML kapalı), kategori/etiket, kapak, ilgili yazılar, SEO, önizleme, sürüm geçmişi.
import { useCallback, useEffect, useMemo, useState } from "react";
import type { MakaleIcerigi } from "@/lib/icerik-tipleri";
import { markdownIsle } from "@/lib/markdown";
import { ApiHatasi, al, gonder, guncelle, sil, tarihSaat } from "@/yonetim/api";
import { IzinGerekli, yayinDegisti } from "@/yonetim/Kabuk";
import { MarkdownAlani, MedyaSecici, SeoFormu, SurumGecmisi, useMedya, type Revizyon } from "@/yonetim/bilesenler";
import { Alan, BilgiKutusu, Dugme, HataKutusu, Kart, Rozet, SayfaBasligi, Secim, Sekmeler, Yukleniyor, hataMetni, useAyrilmaUyarisi, useBildir, useOnayla, useSorgu } from "@/yonetim/ui";

type Makale = { id: string; slug: string; baslik: string; durum: string; kategori_id: string | null; taslak: MakaleIcerigi; yayindaki: MakaleIcerigi | null; yayin_tarihi: string | null; guncelleme: string; guncelleyen: string | null; silindi: string | null; surum: string };
type Form = { baslik: string; slug: string; kategoriId: string; icerik: MakaleIcerigi };
type Taksonomi = { kategoriler: { id: string; ad: string }[]; etiketler: { id: string; ad: string }[] };

export default function MakaleDuzenle() { return <IzinGerekli izin="icerik"><Duzenleyici /></IzinGerekli>; }

function Duzenleyici() {
  const [m, setM] = useState<Makale | null>(null);
  const [rev, setRev] = useState<Revizyon[]>([]);
  const [f, setF] = useState<Form | null>(null);
  const [tax, setTax] = useState<Taksonomi>({ kategoriler: [], etiketler: [] });
  const [digerleri, setDigerleri] = useState<{ slug: string; baslik: string }[]>([]);
  const [kirli, setKirli] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const [sekme, setSekme] = useState<"icerik" | "seo" | "onizleme" | "gecmis">("icerik");
  const [silHedef, setSilHedef] = useState("/kaynaklar/");
  const bildir = useBildir(), onayla = useOnayla();
  const { liste: medya } = useMedya();
  useAyrilmaUyarisi(kirli);

  const yukle = useCallback((id: string) => al<{ makale: Makale; revizyonlar: Revizyon[] }>(`makaleler/${encodeURIComponent(id)}`).then((r) => {
    setM(r.makale); setRev(r.revizyonlar);
    setF({ baslik: r.makale.baslik, slug: r.makale.slug, kategoriId: r.makale.kategori_id ?? "", icerik: r.makale.taslak });
    setKirli(false); setAlanlar({});
  }, (e) => setHata(hataMetni(e))), []);
  const id = useSorgu("id");
  useEffect(() => {
    if (!id) return;
    yukle(id);
    al<Taksonomi>("taksonomi").then(setTax, () => undefined);
    al<{ makaleler: { id: string; slug: string; baslik: string }[] }>("makaleler").then((r) => setDigerleri(r.makaleler.filter((x) => x.id !== id)), () => undefined);
  }, [id, yukle]);

  const degis = (p: Partial<Form>) => { setF((x) => (x ? { ...x, ...p } : x)); setKirli(true); };
  const icerik = (p: Partial<MakaleIcerigi>) => degis({ icerik: { ...f!.icerik, ...p } });
  const onizleme = useMemo(() => (sekme === "onizleme" && f ? markdownIsle(f.icerik.govde) : null), [sekme, f]);

  const kaydet = async (sessiz = false) => {
    if (!m || !f) return false;
    setAlanlar({});
    try {
      await guncelle(`makaleler/${m.id}`, { surum: m.surum, baslik: f.baslik, slug: f.slug, kategoriId: f.kategoriId || null, icerik: f.icerik });
      if (!sessiz) bildir("basari", "Taslak kaydedildi.");
      await yukle(m.id); return true;
    } catch (e) { if (e instanceof ApiHatasi && Object.keys(e.alanlar).length) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); return false; }
  };
  const yayinla = async () => {
    if (!m || !f) return;
    if (!f.kategoriId) { bildir("hata", "Yayınlamadan önce bir kategori seçin."); return; }
    if (kirli && !(await kaydet(true))) return;
    const slugDegisti = m.durum === "yayinda" && m.yayindaki && f.slug !== m.slug;
    if (!(await onayla({ baslik: "Yayınla", metin: <p>Makale <code>/kaynaklar/{f.slug}/</code> adresinde yayınlanacak olarak işaretlenir.{slugDegisti ? " Eski adres otomatik 301 ile yönlendirilir." : ""} Siteye aktarmak için ardından “Siteyi güncelle”.</p>, onayMetni: "Yayınla" }))) return;
    try { await gonder(`makaleler/${m.id}/yayinla`); bildir("basari", "Yayınlandı."); yayinDegisti(); await yukle(m.id); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const kaldir = async () => {
    if (!m || !(await onayla({ baslik: "Yayından kaldır", metin: <p>Makale bir sonraki site güncellemesinde yayından kalkar.</p>, onayMetni: "Yayından kaldır" }))) return;
    try { await gonder(`makaleler/${m.id}/yayindan-kaldir`); bildir("basari", "Yayından kaldırıldı."); yayinDegisti(); await yukle(m.id); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const copeTasi = async () => {
    if (!m || !(await onayla({ baslik: "Çöp kutusuna taşı", metin: <p>Makale çöp kutusuna taşınır.{m.durum === "yayinda" ? <> Yayındaki adres <code>{silHedef}</code> adresine 301 ile yönlendirilir.</> : null}</p>, tehlike: true, onayMetni: "Taşı" }))) return;
    try { await sil(`makaleler/${m.id}?yonlendir=${encodeURIComponent(silHedef)}`); setKirli(false); yayinDegisti(); location.href = "/admin/makaleler/"; } catch (e) { bildir("hata", hataMetni(e)); }
  };

  if (id === null || hata) return <><SayfaBasligi baslik="Makale" geri={{ ad: "Kaynak Merkezi", yol: "/admin/makaleler/" }} /><HataKutusu metin={hata ?? "Makale kimliği eksik."} /></>;
  if (!m || !f) return <Yukleniyor />;
  const kapak = medya.find((x) => x.id === f.icerik.kapakGorsel);

  return (
    <>
      <SayfaBasligi baslik={f.baslik || "Adsız makale"} geri={{ ad: "Kaynak Merkezi", yol: "/admin/makaleler/" }}
        aciklama={<><Rozet durum={m.durum} /> <code>/kaynaklar/{m.slug}/</code> · son kayıt {tarihSaat(m.guncelleme)} ({m.guncelleyen})</>}
        eylemler={m.durum === "yayinda" ? <a className="yp-dugme yp-dugme--kucuk" href={`/kaynaklar/${m.slug}/`} target="_blank" rel="noopener">Sitede gör ↗</a> : undefined} />
      {m.silindi ? <BilgiKutusu tur="uyari">Bu makale çöp kutusunda.</BilgiKutusu> : null}
      <Sekmeler secili={sekme} degistir={setSekme} sekmeler={[{ id: "icerik", ad: "İçerik" }, { id: "seo", ad: "SEO" }, { id: "onizleme", ad: "Önizleme" }, { id: "gecmis", ad: `Sürüm geçmişi (${rev.length})` }]} />
      <div className="yp-iki">
        <div>
          {sekme === "icerik" ? (
            <>
              <Kart>
                <div className="yp-form">
                  <Alan genis etiket="Başlık (H1)" deger={f.baslik} degistir={(v) => degis({ baslik: v })} zorunlu azami={160} hata={alanlar.baslik} />
                  <Alan genis etiket="Özet / açıklama" cokSatir={2} deger={f.icerik.aciklama} degistir={(v) => icerik({ aciklama: v })} zorunlu azami={200} sayac={{ ideal: [70, 160] }} hata={alanlar.aciklama} ipucu="Listelerde ve (SEO açıklaması boşsa) arama sonuçlarında görünür." />
                  <MarkdownAlani etiket="Gövde" deger={f.icerik.govde} degistir={(v) => icerik({ govde: v })} hata={alanlar.govde} satir={22} />
                </div>
              </Kart>
              <Kart baslik="İç bağlantı önerisi">
                <p className="yp-soluk yp-kucuk">Diğer yazılara bağlantı vermek için gövdeye şu biçimde ekleyin (tıklayınca panoya kopyalanır):</p>
                <div className="yp-eylemler">{digerleri.slice(0, 12).map((d) => <button key={d.slug} type="button" className="yp-dugme yp-dugme--kucuk" onClick={() => { navigator.clipboard?.writeText(`[${d.baslik}](/kaynaklar/${d.slug}/)`); bildir("bilgi", "Bağlantı kopyalandı."); }}>{d.baslik}</button>)}</div>
              </Kart>
            </>
          ) : sekme === "seo" ? (
            <Kart baslik="Arama motoru ve sosyal paylaşım"><SeoFormu seo={f.icerik.seo} degistir={(seo) => icerik({ seo })} varsayilanBaslik={f.baslik} varsayilanAciklama={f.icerik.aciklama} yol={`/kaynaklar/${f.slug}/`} /></Kart>
          ) : sekme === "onizleme" ? (
            <div className="yp-onizleme">
              <p className="etiket">{tax.kategoriler.find((k) => k.id === f.kategoriId)?.ad ?? "Kategori yok"}</p>
              <h1 className="baslik-2">{f.baslik}</h1>
              <p className="giris ust-bosluk-4">{f.icerik.aciklama}</p>
              <p className="kucuk ust-bosluk-4">{f.icerik.yazar} · {f.icerik.okumaDk ?? Math.max(1, Math.round(f.icerik.govde.split(/\s+/).length / 200))} dk okuma</p>
              {kapak ? <img src={kapak.url} alt={kapak.alt_metin} style={{ margin: "1.5rem 0", borderRadius: 8 }} /> : null}
              <div className="metin ust-bosluk-5" dangerouslySetInnerHTML={{ __html: onizleme?.html ?? "" }} />
            </div>
          ) : (
            <Kart baslik="Sürüm geçmişi"><SurumGecmisi tur="makale" id={m.id} revizyonlar={rev} geriAlindi={() => yukle(m.id)} /></Kart>
          )}
        </div>
        <aside>
          <Kart baslik="Yayın">
            <dl className="yp-tanim">
              <dt>Durum</dt><dd><Rozet durum={m.durum} /></dd>
              <dt>Yayın tarihi</dt><dd>{tarihSaat(m.yayin_tarihi)}</dd>
              <dt>Taslak</dt><dd>{kirli ? "Kaydedilmemiş değişiklik var" : m.yayindaki && JSON.stringify(m.yayindaki) === JSON.stringify(m.taslak) ? "Yayındakiyle aynı" : "Yayındakinden farklı"}</dd>
            </dl>
            {!m.silindi ? <div className="yp-eylemler" style={{ marginTop: "1rem" }}><Dugme tur="birincil" onClick={yayinla}>{m.durum === "yayinda" ? "Değişiklikleri yayınla" : "Yayınla"}</Dugme>{m.durum === "yayinda" ? <Dugme onClick={kaldir}>Yayından kaldır</Dugme> : null}</div> : null}
          </Kart>
          <Kart baslik="Ayrıntılar">
            <div className="yp-form" style={{ gridTemplateColumns: "1fr" }}>
              <Alan etiket="Adres" deger={f.slug} degistir={(v) => degis({ slug: v })} azami={90} hata={alanlar.slug} ipucu="Yayındaki adres değişirse eski adres 301 ile yönlendirilir." />
              <Secim etiket="Kategori" deger={f.kategoriId} degistir={(v) => degis({ kategoriId: v })} hata={alanlar.kategoriId} secenekler={[{ deger: "", ad: "— seçin —" }, ...tax.kategoriler.map((k) => ({ deger: k.id, ad: k.ad }))]} />
              <Alan etiket="Yazar" deger={f.icerik.yazar} degistir={(v) => icerik({ yazar: v })} azami={100} hata={alanlar.yazar} />
              <Alan etiket="Okuma süresi (dk)" tip="number" deger={f.icerik.okumaDk ?? ""} degistir={(v) => icerik({ okumaDk: v ? Number(v) : undefined })} hata={alanlar.okumaDk} ipucu="Boşsa otomatik hesaplanır." />
              <MedyaSecici etiket="Kapak görseli" deger={f.icerik.kapakGorsel} degistir={(v) => icerik({ kapakGorsel: v })} />
              <fieldset className="yp-alan" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend style={{ fontWeight: 600, fontSize: "0.88rem" }}>Etiketler</legend>
                {tax.etiketler.length ? tax.etiketler.map((e) => (
                  <label key={e.id} className="yp-onay"><input type="checkbox" checked={f.icerik.etiketler.includes(e.id)} onChange={(x) => icerik({ etiketler: x.target.checked ? [...f.icerik.etiketler, e.id] : f.icerik.etiketler.filter((y) => y !== e.id) })} /> {e.ad}</label>
                )) : <span className="yp-soluk yp-kucuk">Etiket yok. <a href="/admin/makaleler/kategoriler/">Ekle</a></span>}
              </fieldset>
              <fieldset className="yp-alan" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend style={{ fontWeight: 600, fontSize: "0.88rem" }}>İlgili yazılar</legend>
                <span className="yp-soluk yp-kucuk">Seçilmezse aynı kategoriden en yeni yazılar gösterilir.</span>
                {digerleri.map((d) => (
                  <label key={d.slug} className="yp-onay"><input type="checkbox" checked={f.icerik.ilgili.includes(d.slug)} onChange={(x) => icerik({ ilgili: x.target.checked ? [...f.icerik.ilgili, d.slug] : f.icerik.ilgili.filter((y) => y !== d.slug) })} /> {d.baslik}</label>
                ))}
              </fieldset>
            </div>
          </Kart>
          {!m.silindi ? (
            <Kart baslik="Sil">
              {m.durum === "yayinda" ? <Alan etiket="Silinince yönlendirilecek adres" deger={silHedef} degistir={setSilHedef} azami={300} /> : null}
              <div style={{ marginTop: "0.75rem" }}><Dugme tur="tehlike" onClick={copeTasi}>Çöp kutusuna taşı</Dugme></div>
            </Kart>
          ) : null}
        </aside>
      </div>
      {!m.silindi ? (
        <div className="yp-kaydet-cubugu">
          <span className="yp-soluk">{kirli ? "Kaydedilmemiş değişiklikler var." : "Tüm değişiklikler kaydedildi."}</span>
          <Dugme onClick={() => yukle(m.id)} devreDisi={!kirli}>Vazgeç</Dugme>
          <Dugme tur="birincil" onClick={() => kaydet()} devreDisi={!kirli}>Taslağı kaydet</Dugme>
        </div>
      ) : null}
    </>
  );
}
