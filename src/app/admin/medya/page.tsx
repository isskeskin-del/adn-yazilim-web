"use client";
// Medya kütüphanesi: yükleme (büyük görseller tarayıcıda WebP'ye küçültülür), arama, kullanılmayan dosyalar, nerede kullanıldığı,
// yeniden adlandırma, alt metin, çöp kutusu. Kullanımdaki dosya silinemez.
import { useEffect, useState } from "react";
import { ApiHatasi, al, boyut, gonder, guncelle, sil, tarihSaat } from "@/yonetim/api";
import { IzinGerekli } from "@/yonetim/Kabuk";
import { gorselMi, medyaListesi, type MedyaKaydi } from "@/yonetim/bilesenler";
import { medyaYukle } from "@/yonetim/medya-yukle";
import { Alan, Bos, Dugme, HataKutusu, Kart, SayfaBasligi, Sekmeler, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "@/yonetim/ui";

type Kullanim = { id: string; ad: string; tur: "sayfa" | "makale" | "ayar" };

export default function Medya() { return <IzinGerekli izin="medya"><Kutuphane /></IzinGerekli>; }

function Kutuphane() {
  const [sekme, setSekme] = useState<"tum" | "kullanilmayan" | "cop">("tum");
  const [ara, setAra] = useState(""), [araGecikmeli, setAraGecikmeli] = useState("");
  useEffect(() => { const t = setTimeout(() => setAraGecikmeli(ara), 300); return () => clearTimeout(t); }, [ara]);
  const q = new URLSearchParams();
  if (araGecikmeli) q.set("ara", araGecikmeli);
  if (sekme === "kullanilmayan") q.set("kullanilmayan", "1");
  if (sekme === "cop") q.set("silinen", "1");
  const { veri, hata, yenile } = useVeri<{ medya: MedyaKaydi[] }>(`medya?${q}`);
  const [secili, setSecili] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState<string | null>(null);
  const bildir = useBildir();

  const yukle = async (dosyalar: FileList | File[] | null) => {
    if (!dosyalar?.length) return;
    const liste = Array.from(dosyalar);
    let basarili = 0;
    for (const [i, d] of liste.entries()) {
      setYukleniyor(`${i + 1}/${liste.length}: ${d.name}`);
      try { const r = await medyaYukle(d); basarili++; if (r.not) bildir("bilgi", `${d.name}: ${r.not}`); if (liste.length === 1) setSecili(r.id); }
      catch (e) { bildir("hata", `${d.name}: ${hataMetni(e)}`); }
    }
    setYukleniyor(null);
    if (basarili) { bildir("basari", `${basarili} dosya yüklendi.`); medyaListesi(true); yenile(); }
  };

  return (
    <>
      <SayfaBasligi baslik="Medya" aciklama="PNG, JPEG, WebP, AVIF, GIF, ICO, SVG (betiksiz) ve PDF; en fazla 10 MB. 2000 pikselden geniş PNG/JPEG görseller yüklenirken WebP’ye küçültülür."
        eylemler={<label className="yp-dugme yp-dugme--birincil">{yukleniyor ? `Yükleniyor ${yukleniyor}` : "+ Dosya yükle"}<input type="file" hidden multiple accept="image/*,application/pdf,.ico" disabled={Boolean(yukleniyor)} onChange={(e) => { yukle(e.target.files); e.target.value = ""; }} /></label>} />
      <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); yukle(e.dataTransfer.files); }}>
        <Sekmeler secili={sekme} degistir={(s) => { setSekme(s); setSecili(null); }} sekmeler={[{ id: "tum", ad: "Tüm dosyalar" }, { id: "kullanilmayan", ad: "Kullanılmayanlar" }, { id: "cop", ad: "Çöp kutusu" }]} />
        <div className="yp-suzgec"><input type="search" placeholder="Ad, alt metin ya da açıklama ara…" value={ara} onChange={(e) => setAra(e.target.value)} aria-label="Medyada ara" /><span className="yp-soluk yp-kucuk">Dosyaları bu alana sürükleyip bırakabilirsiniz.</span></div>
        <div className="yp-iki">
          <div>
            {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !veri.medya.length ? <Bos>{sekme === "kullanilmayan" ? "Kullanılmayan dosya yok." : sekme === "cop" ? "Çöp kutusu boş." : "Henüz dosya yok."}</Bos> : (
              <div className="yp-medya-izgara">
                {veri.medya.map((m) => (
                  <button key={m.id} type="button" className="yp-medya-oge" aria-pressed={secili === m.id} onClick={() => setSecili(m.id)}>
                    <span className="yp-medya-oge__gorsel">{gorselMi(m.tur) && sekme !== "cop" ? <img src={m.url} alt="" loading="lazy" /> : <span className="yp-soluk">{m.tur.split("/")[1]?.toUpperCase()}</span>}</span>
                    <span className="yp-medya-oge__ad">{m.dosya_adi}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <aside>{secili ? <Ayrinti key={secili} id={secili} kapat={() => setSecili(null)} yenile={() => { medyaListesi(true); yenile(); }} /> : <Kart><p className="yp-soluk">Ayrıntıları görmek için bir dosya seçin.</p></Kart>}</aside>
        </div>
      </div>
    </>
  );
}

function Ayrinti({ id, kapat, yenile }: { id: string; kapat: () => void; yenile: () => void }) {
  const [m, setM] = useState<MedyaKaydi | null>(null), [kullanim, setKullanim] = useState<Kullanim[]>([]);
  const [f, setF] = useState({ dosyaAdi: "", alt: "", aciklama: "" }), [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const bildir = useBildir(), onayla = useOnayla();
  const getir = () => al<{ medya: MedyaKaydi; kullanim: Kullanim[] }>(`medya/${id}`).then((r) => { setM(r.medya); setKullanim(r.kullanim); setF({ dosyaAdi: r.medya.dosya_adi, alt: r.medya.alt_metin ?? "", aciklama: r.medya.aciklama ?? "" }); }, (e) => bildir("hata", hataMetni(e)));
  useEffect(() => { getir(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <Kart><Yukleniyor /></Kart>;
  const kaydet = async () => {
    setAlanlar({});
    try { await guncelle(`medya/${id}`, f); bildir("basari", "Kaydedildi."); yenile(); getir(); }
    catch (e) { if (e instanceof ApiHatasi) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); }
  };
  const cop = async () => {
    if (!(await onayla({ baslik: "Çöp kutusuna taşı", metin: <p>“{m.dosya_adi}” çöp kutusuna taşınır; oradan geri alınabilir.</p>, tehlike: true, onayMetni: "Taşı" }))) return;
    try { await sil(`medya/${id}`); bildir("basari", "Çöp kutusuna taşındı."); kapat(); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const kalici = async () => {
    if (!(await onayla({ baslik: "Kalıcı olarak sil", metin: <p>Dosya depodan kalıcı olarak silinecek. Bu işlem geri alınamaz.</p>, tehlike: true, onayMetni: "Kalıcı sil", yazilacak: "SİL" }))) return;
    try { await sil(`medya/${id}?kalici=1`); bildir("basari", "Kalıcı olarak silindi."); kapat(); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const geriAl = async () => { try { await gonder(`medya/${id}/geri-yukle`); bildir("basari", "Geri yüklendi."); kapat(); yenile(); } catch (e) { bildir("hata", hataMetni(e)); } };
  const tamUrl = typeof location !== "undefined" ? `${location.origin}${m.url}` : m.url;
  return (
    <Kart baslik="Dosya ayrıntısı" eylem={<Dugme kucuk tur="hayalet" onClick={kapat}>Kapat</Dugme>}>
      {gorselMi(m.tur) && !m.silindi ? <img className="yp-onizleme-gorsel" src={m.url} alt={m.alt_metin} /> : null}
      <dl className="yp-tanim" style={{ margin: "1rem 0" }}>
        <dt>Tür</dt><dd>{m.tur}</dd>
        <dt>Boyut</dt><dd>{boyut(m.boyut)}{m.genislik ? ` · ${m.genislik}×${m.yukseklik}` : ""}</dd>
        <dt>Yüklenme</dt><dd>{tarihSaat(m.olusturma)}</dd>
        {!m.silindi ? <><dt>Adres</dt><dd><code>{m.url}</code> <button type="button" className="yp-baglanti-dugme yp-kucuk" onClick={() => { navigator.clipboard?.writeText(tamUrl); bildir("bilgi", "Adres kopyalandı."); }}>Kopyala</button></dd></> : null}
        <dt>Kullanıldığı yer</dt><dd>{kullanim.length ? <ul style={{ paddingLeft: "1rem" }}>{kullanim.map((k) => <li key={`${k.tur}-${k.id}`}>{k.tur === "sayfa" ? <a href={`/admin/sayfalar/duzenle/?id=${k.id}`}>Sayfa {k.ad}</a> : k.tur === "makale" ? <a href={`/admin/makaleler/duzenle/?id=${k.id}`}>Makale {k.ad}</a> : <>Ayar: {k.ad}</>}</li>)}</ul> : <span className="yp-soluk">Hiçbir yerde kullanılmıyor</span>}</dd>
      </dl>
      {m.silindi ? (
        <div className="yp-eylemler"><Dugme onClick={geriAl}>Geri yükle</Dugme><Dugme tur="tehlike" onClick={kalici}>Kalıcı sil</Dugme></div>
      ) : (
        <>
          <div className="yp-form" style={{ gridTemplateColumns: "1fr" }}>
            <Alan etiket="Dosya adı" deger={f.dosyaAdi} degistir={(v) => setF({ ...f, dosyaAdi: v })} azami={120} hata={alanlar.dosyaAdi} ipucu="Panelde görünen ad; dosyanın adresi değişmez." />
            <Alan etiket="Alt metin" deger={f.alt} degistir={(v) => setF({ ...f, alt: v })} azami={200} hata={alanlar.alt} ipucu="Görseli görmeyenler ve arama motorları için kısa betimleme. Süs görsellerinde boş bırakın." />
            <Alan etiket="Açıklama (iç not)" deger={f.aciklama} degistir={(v) => setF({ ...f, aciklama: v })} azami={300} cokSatir={2} />
          </div>
          <div className="yp-eylemler" style={{ marginTop: "1rem" }}>
            <Dugme tur="birincil" onClick={kaydet}>Kaydet</Dugme>
            <Dugme tur="tehlike" onClick={cop} devreDisi={kullanim.length > 0} title={kullanim.length ? "Kullanımdaki dosya silinemez" : undefined}>Çöp kutusuna taşı</Dugme>
          </div>
        </>
      )}
    </Kart>
  );
}
