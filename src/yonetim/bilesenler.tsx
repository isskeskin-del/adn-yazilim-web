"use client";
// İçerik düzenleyicilerinin ortak parçaları: medya seçici, SEO alanları, blok düzenleyici, sürüm geçmişi.
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Blok, SeoAlanlari } from "@/lib/icerik-tipleri";
import { al, boyut, gonder, tarihSaat } from "./api";
import { medyaYukle } from "./medya-yukle";
import { Alan, Dugme, Onay, Secim, hataMetni, useBildir, useOnayla } from "./ui";

export type MedyaKaydi = { id: string; anahtar: string; url: string; dosya_adi: string; tur: string; boyut: number; genislik: number | null; yukseklik: number | null; alt_metin: string; aciklama: string; olusturma: string; silindi?: string | null };

/** Bir kez yüklenen medya listesi (önizleme ve seçici için). */
let medyaOnbellek: Promise<MedyaKaydi[]> | null = null;
export function medyaListesi(yenile = false) {
  if (!medyaOnbellek || yenile) medyaOnbellek = al<{ medya: MedyaKaydi[] }>("medya").then((r) => r.medya, () => []);
  return medyaOnbellek;
}
export function useMedya() {
  const [liste, setListe] = useState<MedyaKaydi[]>([]);
  useEffect(() => { medyaListesi().then(setListe); }, []);
  return { liste, yenile: () => medyaListesi(true).then(setListe) };
}
export const gorselMi = (tur: string) => tur.startsWith("image/");

// ---------- Medya seçici ----------
export function MedyaSecici({ etiket, deger, degistir, ipucu, yalnizGorsel = true }: { etiket: string; deger?: string; degistir: (id: string | undefined) => void; ipucu?: ReactNode; yalnizGorsel?: boolean }) {
  const { liste, yenile } = useMedya();
  const ref = useRef<HTMLDialogElement>(null);
  const [ara, setAra] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const bildir = useBildir();
  const secili = liste.find((m) => m.id === deger);
  const suzulmus = liste.filter((m) => (!yalnizGorsel || gorselMi(m.tur)) && (!ara || `${m.dosya_adi} ${m.alt_metin}`.toLocaleLowerCase("tr").includes(ara.toLocaleLowerCase("tr"))));
  const yukle = async (f: File | undefined) => {
    if (!f) return;
    setYukleniyor(true);
    try { const r = await medyaYukle(f); await yenile(); degistir(r.id); ref.current?.close(); bildir("basari", r.not ? `Yüklendi: ${r.not}` : "Dosya yüklendi. Alt metnini Medya bölümünden ekleyin."); }
    catch (e) { bildir("hata", hataMetni(e)); }
    finally { setYukleniyor(false); }
  };
  return (
    <div className="yp-alan yp-alan--genis">
      <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{etiket}</span>
      <div className="yp-secili-medya">
        {secili ? (gorselMi(secili.tur) ? <img src={secili.url} alt="" /> : <code>{secili.dosya_adi}</code>) : <span className="yp-soluk">Seçilmedi</span>}
        {secili ? <span className="yp-kucuk">{secili.dosya_adi}{secili.alt_metin ? "" : <span className="yp-alan__hata"> · alt metin yok</span>}</span> : null}
        <Dugme kucuk onClick={() => { ref.current?.showModal(); }}>{secili ? "Değiştir" : "Seç"}</Dugme>
        {secili ? <Dugme kucuk tur="hayalet" onClick={() => degistir(undefined)}>Kaldır</Dugme> : null}
      </div>
      {ipucu ? <span className="yp-soluk yp-kucuk">{ipucu}</span> : null}
      <dialog ref={ref} className="yp-diyalog yp-diyalog--genis">
        <div className="yp-diyalog__govde">
          <h2>{etiket}</h2>
          <div className="yp-suzgec">
            <input type="search" placeholder="Ara…" value={ara} onChange={(e) => setAra(e.target.value)} aria-label="Medyada ara" />
            <label className="yp-dugme yp-dugme--kucuk">{yukleniyor ? "Yükleniyor…" : "Yeni dosya yükle"}<input type="file" hidden accept={yalnizGorsel ? "image/*" : "image/*,application/pdf"} disabled={yukleniyor} onChange={(e) => yukle(e.target.files?.[0])} /></label>
          </div>
          <div className="yp-medya-izgara" style={{ maxHeight: "55vh", overflowY: "auto" }}>
            {suzulmus.map((m) => (
              <button key={m.id} type="button" className="yp-medya-oge" aria-pressed={m.id === deger} onClick={() => { degistir(m.id); ref.current?.close(); }}>
                <span className="yp-medya-oge__gorsel">{gorselMi(m.tur) ? <img src={m.url} alt="" loading="lazy" /> : <span>{m.tur.split("/")[1]?.toUpperCase()}</span>}</span>
                <span className="yp-medya-oge__ad">{m.dosya_adi}</span>
              </button>
            ))}
          </div>
          {!suzulmus.length ? <p className="yp-soluk">Dosya yok.</p> : null}
          <div className="yp-eylemler"><button type="button" className="yp-dugme" onClick={() => ref.current?.close()}>Kapat</button></div>
        </div>
      </dialog>
    </div>
  );
}

// ---------- SEO alanları ----------
export function SeoFormu({ seo, degistir, varsayilanBaslik, varsayilanAciklama, yol }: { seo: SeoAlanlari; degistir: (s: SeoAlanlari) => void; varsayilanBaslik: string; varsayilanAciklama?: string; yol: string }) {
  const d = <K extends keyof SeoAlanlari>(k: K) => (v: SeoAlanlari[K]) => degistir({ ...seo, [k]: v === "" ? undefined : v });
  const baslik = seo.baslik || varsayilanBaslik;
  const aciklama = seo.aciklama || varsayilanAciklama || "";
  return (
    <div className="yp-form">
      <div className="yp-tam yp-onizleme" style={{ padding: "1rem" }} aria-label="Arama sonucu önizlemesi">
        <p className="yp-kucuk yp-soluk" style={{ margin: 0 }}>adnyazilim.com{yol}</p>
        <p style={{ margin: "0.15rem 0", color: "#1a0dab", fontSize: "1.1rem" }}>{baslik} | ADN Yazılım</p>
        <p className="yp-kucuk" style={{ margin: 0 }}>{aciklama || <span className="yp-alan__hata">Açıklama yok</span>}</p>
      </div>
      <Alan etiket="SEO başlığı" deger={seo.baslik} degistir={d("baslik")} azami={70} sayac={{ ideal: [20, 60] }} yerTutucu={varsayilanBaslik} ipucu="Boşsa sayfa başlığı kullanılır. “| ADN Yazılım” eki otomatik." />
      <Secim etiket="Arama motorları" deger={seo.robots ?? "index"} degistir={(v) => d("robots")(v as "index" | "noindex")} secenekler={[{ deger: "index", ad: "Dizine eklensin (index)" }, { deger: "noindex", ad: "Dizine eklenmesin (noindex, site haritasından çıkar)" }]} />
      <Alan genis etiket="Meta açıklama" deger={seo.aciklama} degistir={d("aciklama")} azami={200} cokSatir={2} sayac={{ ideal: [70, 160] }} yerTutucu={varsayilanAciklama} />
      <Alan genis etiket="Canonical adres" deger={seo.canonical} degistir={d("canonical")} azami={300} yerTutucu={`https://adnyazilim.com${yol}`} ipucu="Yalnız içerik başka bir adreste de yayımlanıyorsa doldurun; boşsa sayfanın kendi adresi." />
      <Alan etiket="Sosyal paylaşım başlığı (OG)" deger={seo.ogBaslik} degistir={d("ogBaslik")} azami={100} yerTutucu={baslik} />
      <Alan etiket="Sosyal paylaşım açıklaması (OG)" deger={seo.ogAciklama} degistir={d("ogAciklama")} azami={200} yerTutucu={aciklama} />
      <MedyaSecici etiket="Sosyal paylaşım görseli (OG)" deger={seo.ogGorsel} degistir={d("ogGorsel")} ipucu="Önerilen 1200×630. Boşsa kapak görseli, o da yoksa sitenin varsayılan görseli kullanılır." />
      <Onay etiket="Yapılandırılmış veri (schema.org) eklensin" deger={seo.yapilandirilmisVeri !== false} degistir={(v) => degistir({ ...seo, yapilandirilmisVeri: v ? undefined : false })} ipucu="Sayfa türüne göre BreadcrumbList / Article" />
    </div>
  );
}

// ---------- Blok düzenleyici ----------
const BLOK_TURLERI: { tur: Blok["tur"]; ad: string; bos: () => Blok }[] = [
  { tur: "baslik", ad: "Ara başlık", bos: () => ({ tur: "baslik", metin: "", duzey: 2 }) },
  { tur: "metin", ad: "Metin (Markdown)", bos: () => ({ tur: "metin", markdown: "" }) },
  { tur: "liste", ad: "Liste", bos: () => ({ tur: "liste", ogeler: [""] }) },
  { tur: "gorsel", ad: "Görsel", bos: () => ({ tur: "gorsel", medyaId: "" }) },
  { tur: "alinti", ad: "Alıntı", bos: () => ({ tur: "alinti", metin: "" }) },
  { tur: "cta", ad: "Eylem çağrısı", bos: () => ({ tur: "cta", baslik: "", dugme: "", baglanti: "/iletisim/" }) },
  { tur: "sss", ad: "Sık sorulan sorular", bos: () => ({ tur: "sss", ogeler: [{ soru: "", cevap: "" }] }) },
];
const blokAdi = (t: Blok["tur"]) => BLOK_TURLERI.find((b) => b.tur === t)?.ad ?? t;

export function BlokDuzenleyici({ bloklar, degistir, hatalar = {} }: { bloklar: Blok[]; degistir: (b: Blok[]) => void; hatalar?: Record<string, string> }) {
  const [eklenecek, setEklenecek] = useState<Blok["tur"]>("metin");
  const guncelle = (i: number, b: Blok) => degistir(bloklar.map((x, j) => (j === i ? b : x)));
  const tasi = (i: number, y: number) => { const k = [...bloklar]; const [o] = k.splice(i, 1); k.splice(i + y, 0, o!); degistir(k); };
  const h = (i: number, alan: string) => hatalar[`bloklar.${i}.${alan}`];
  return (
    <div>
      {bloklar.length ? null : <p className="yp-soluk">Henüz içerik bloğu yok. Aşağıdan ekleyin.</p>}
      {bloklar.map((b, i) => (
        <div key={i} className="yp-blok">
          <div className="yp-blok__bas">
            <strong>{i + 1}. {blokAdi(b.tur)}</strong>
            <Dugme kucuk tur="hayalet" devreDisi={i === 0} onClick={() => tasi(i, -1)} title="Yukarı taşı">↑</Dugme>
            <Dugme kucuk tur="hayalet" devreDisi={i === bloklar.length - 1} onClick={() => tasi(i, 1)} title="Aşağı taşı">↓</Dugme>
            <Dugme kucuk tur="hayalet" onClick={() => degistir(bloklar.filter((_, j) => j !== i))} title="Bloğu sil">Sil</Dugme>
          </div>
          <div className="yp-blok__govde">
            {b.tur === "baslik" ? (
              <div className="yp-form">
                <Alan etiket="Başlık" deger={b.metin} degistir={(v) => guncelle(i, { ...b, metin: v })} azami={160} hata={h(i, "metin")} />
                <Secim etiket="Düzey" deger={String(b.duzey)} degistir={(v) => guncelle(i, { ...b, duzey: v === "3" ? 3 : 2 })} secenekler={[{ deger: "2", ad: "Bölüm başlığı (H2)" }, { deger: "3", ad: "Alt başlık (H3)" }]} />
              </div>
            ) : b.tur === "metin" ? (
              <MarkdownAlani etiket="Metin" deger={b.markdown} degistir={(v) => guncelle(i, { ...b, markdown: v })} hata={h(i, "markdown")} satir={8} />
            ) : b.tur === "liste" ? (
              <>
                <Alan etiket="Maddeler (her satıra bir madde)" cokSatir={5} deger={b.ogeler.join("\n")} degistir={(v) => guncelle(i, { ...b, ogeler: v.split("\n") })} hata={h(i, "ogeler")} />
                <Onay etiket="Numaralı liste" deger={Boolean(b.sirali)} degistir={(v) => guncelle(i, { ...b, sirali: v || undefined })} />
              </>
            ) : b.tur === "gorsel" ? (
              <div className="yp-form">
                <MedyaSecici etiket="Görsel" deger={b.medyaId || undefined} degistir={(v) => guncelle(i, { ...b, medyaId: v ?? "" })} />
                <Alan etiket="Alt metin (bu kullanım için)" deger={b.alt} degistir={(v) => guncelle(i, { ...b, alt: v || undefined })} azami={200} ipucu="Boşsa medyadaki alt metin kullanılır." hata={h(i, "alt")} />
                <Alan etiket="Görsel açıklaması" deger={b.aciklama} degistir={(v) => guncelle(i, { ...b, aciklama: v || undefined })} azami={300} />
              </div>
            ) : b.tur === "alinti" ? (
              <div className="yp-form">
                <Alan genis etiket="Alıntı" cokSatir={3} deger={b.metin} degistir={(v) => guncelle(i, { ...b, metin: v })} azami={1000} hata={h(i, "metin")} />
                <Alan etiket="Kaynak" deger={b.kaynak} degistir={(v) => guncelle(i, { ...b, kaynak: v || undefined })} azami={160} />
              </div>
            ) : b.tur === "cta" ? (
              <div className="yp-form">
                <Alan etiket="Başlık" deger={b.baslik} degistir={(v) => guncelle(i, { ...b, baslik: v })} azami={160} hata={h(i, "baslik")} />
                <Alan etiket="Açıklama" deger={b.metin} degistir={(v) => guncelle(i, { ...b, metin: v || undefined })} azami={400} />
                <Alan etiket="Düğme metni" deger={b.dugme} degistir={(v) => guncelle(i, { ...b, dugme: v })} azami={60} hata={h(i, "dugme")} />
                <Alan etiket="Bağlantı" deger={b.baglanti} degistir={(v) => guncelle(i, { ...b, baglanti: v })} azami={300} hata={h(i, "baglanti")} ipucu="Site içi yol (/iletisim/) ya da https:// adres" />
              </div>
            ) : b.tur === "sss" ? (
              <>
                {b.ogeler.map((o, j) => (
                  <div key={j} className="yp-form" style={{ borderBottom: "1px solid #edf1f6", paddingBottom: "0.75rem" }}>
                    <Alan genis etiket={`Soru ${j + 1}`} deger={o.soru} degistir={(v) => guncelle(i, { ...b, ogeler: b.ogeler.map((x, k) => (k === j ? { ...x, soru: v } : x)) })} azami={300} hata={h(i, `ogeler.${j}.soru`)} />
                    <Alan genis etiket="Cevap" cokSatir={3} deger={o.cevap} degistir={(v) => guncelle(i, { ...b, ogeler: b.ogeler.map((x, k) => (k === j ? { ...x, cevap: v } : x)) })} azami={2000} hata={h(i, `ogeler.${j}.cevap`)} />
                    <div className="yp-tam"><Dugme kucuk tur="hayalet" devreDisi={b.ogeler.length < 2} onClick={() => guncelle(i, { ...b, ogeler: b.ogeler.filter((_, k) => k !== j) })}>Bu soruyu sil</Dugme></div>
                  </div>
                ))}
                <div><Dugme kucuk onClick={() => guncelle(i, { ...b, ogeler: [...b.ogeler, { soru: "", cevap: "" }] })}>+ Soru ekle</Dugme></div>
              </>
            ) : null}
            {h(i, "tur") ? <span className="yp-alan__hata">{h(i, "tur")}</span> : null}
          </div>
        </div>
      ))}
      <div className="yp-eylemler">
        <select value={eklenecek} onChange={(e) => setEklenecek(e.target.value as Blok["tur"])} aria-label="Eklenecek blok türü" style={{ width: "auto" }}>
          {BLOK_TURLERI.map((b) => <option key={b.tur} value={b.tur}>{b.ad}</option>)}
        </select>
        <Dugme onClick={() => degistir([...bloklar, BLOK_TURLERI.find((b) => b.tur === eklenecek)!.bos()])}>+ Blok ekle</Dugme>
      </div>
    </div>
  );
}

/** Markdown metin alanı: kısa yazım rehberi ile. Ham HTML kabul edilmez (sitede düz metin olarak gösterilir). */
export function MarkdownAlani({ etiket, deger, degistir, hata, satir = 16 }: { etiket: string; deger: string; degistir: (v: string) => void; hata?: string; satir?: number }) {
  return (
    <div className="yp-alan yp-alan--genis">
      <label>{etiket}
        <textarea className="yp-kod" rows={satir} value={deger} onChange={(e) => degistir(e.target.value)} aria-invalid={hata ? true : undefined} spellCheck />
      </label>
      <div className="yp-alan__alt">
        {hata ? <span className="yp-alan__hata">{hata}</span> : <span className="yp-soluk">## Başlık · **kalın** · *eğik* · [bağlantı](/yol/) · - madde · 1. sıralı · &gt; alıntı. HTML ve betik kabul edilmez.</span>}
        <span className="yp-sayac">{deger.length}</span>
      </div>
    </div>
  );
}

// ---------- Sürüm geçmişi ----------
export type Revizyon = { id: number; islem: string; kullanici_adi: string; zaman: string };
export function SurumGecmisi({ tur, id, revizyonlar, geriAlindi }: { tur: "sayfa" | "makale" | "ayar"; id: string; revizyonlar: Revizyon[]; geriAlindi: () => void }) {
  const onayla = useOnayla(), bildir = useBildir();
  const ISLEM: Record<string, string> = { olustur: "Oluşturuldu", kaydet: "Kaydedildi", yayinla: "Yayınlandı", "yayindan-kaldir": "Yayından kaldırıldı", "geri-al": "Önceki sürüme dönüldü", sil: "Silindi", "geri-yukle": "Geri yüklendi" };
  const geriAl = async (r: Revizyon) => {
    if (!(await onayla({ baslik: "Bu sürüme dön", metin: <p>{tarihSaat(r.zaman)} tarihli içerik taslağa geri yüklenecek. Yayındaki sayfa siz yeniden yayınlayana kadar değişmez. Kaydedilmemiş değişiklikleriniz kaybolur.</p>, onayMetni: "Taslağa geri yükle" }))) return;
    try { await gonder(`revizyon/${tur}/${encodeURIComponent(id)}/${r.id}/geri-al`); bildir("basari", "Sürüm taslağa geri yüklendi."); geriAlindi(); }
    catch (e) { bildir("hata", hataMetni(e)); }
  };
  if (!revizyonlar.length) return <p className="yp-soluk">Kayıtlı sürüm yok.</p>;
  return (
    <ul className="yp-akis">
      {revizyonlar.map((r) => (
        <li key={r.id} style={{ gridTemplateColumns: "1fr auto", alignItems: "center", display: "grid" }}>
          <span><strong>{ISLEM[r.islem] ?? r.islem}</strong><br /><span className="yp-soluk yp-kucuk">{tarihSaat(r.zaman)} · {r.kullanici_adi}</span></span>
          {tur !== "ayar" && ["kaydet", "yayinla", "olustur", "geri-al"].includes(r.islem) ? <Dugme kucuk tur="hayalet" onClick={() => geriAl(r)}>Bu sürüme dön</Dugme> : <span />}
        </li>
      ))}
    </ul>
  );
}

export const dosyaBoyutu = boyut;

/** Önizleme için medya çözücü (sitedeki IcerikBloklari ile aynı imza). */
export const medyaCozucu = (liste: MedyaKaydi[]) => (id: string) => {
  const m = liste.find((x) => x.id === id);
  return m ? { url: m.url, alt: m.alt_metin, genislik: m.genislik ?? undefined, yukseklik: m.yukseklik ?? undefined } : null;
};
