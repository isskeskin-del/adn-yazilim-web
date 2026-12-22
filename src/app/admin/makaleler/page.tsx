"use client";
import { useState } from "react";
import { ApiHatasi, gonder, sil, tarihSaat } from "@/yonetim/api";
import { IzinGerekli, useBen, yayinDegisti } from "@/yonetim/Kabuk";
import { Alan, Bos, Dugme, HataKutusu, Rozet, SayfaBasligi, Sekmeler, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "@/yonetim/ui";

type Satir = { id: string; slug: string; baslik: string; durum: string; yayin_tarihi: string | null; guncelleme: string; guncelleyen: string | null; silindi: string | null; kategori: string | null };

export default function Makaleler() { return <IzinGerekli izin="icerik"><Liste /></IzinGerekli>; }

function Liste() {
  const [sekme, setSekme] = useState<"tum" | "cop">("tum");
  const [ara, setAra] = useState(""), [durum, setDurum] = useState("");
  const { veri, hata, yenile } = useVeri<{ makaleler: Satir[] }>(`makaleler${sekme === "cop" ? "?silinen=1" : ""}`);
  const [yeni, setYeni] = useState(false);
  const bildir = useBildir(), onayla = useOnayla(), ben = useBen();
  const liste = (veri?.makaleler ?? []).filter((m) => (!durum || m.durum === durum) && (!ara || `${m.baslik} ${m.slug}`.toLocaleLowerCase("tr").includes(ara.toLocaleLowerCase("tr"))));
  const geriYukle = async (m: Satir) => { try { await gonder(`makaleler/${m.id}/geri-yukle`); bildir("basari", "Makale geri yüklendi (taslak)."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); } };
  const kaliciSil = async (m: Satir) => {
    if (!(await onayla({ baslik: "Kalıcı olarak sil", metin: <p>“{m.baslik}” ve sürüm geçmişi kalıcı olarak silinecek.</p>, tehlike: true, onayMetni: "Kalıcı sil", yazilacak: "SİL" }))) return;
    try { await sil(`makaleler/${m.id}/kalici`); bildir("basari", "Makale kalıcı olarak silindi."); yenile(); yayinDegisti(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <>
      <SayfaBasligi baslik="Kaynak Merkezi" aciklama="Rehber yazıları, kategoriler ve etiketler."
        eylemler={<><a className="yp-dugme" href="/admin/makaleler/kategoriler/">Kategoriler ve etiketler</a><Dugme tur="birincil" onClick={() => setYeni(true)}>+ Yeni makale</Dugme></>} />
      {yeni ? <YeniMakale kapat={() => setYeni(false)} /> : null}
      <Sekmeler secili={sekme} degistir={setSekme} sekmeler={[{ id: "tum", ad: "Makaleler" }, { id: "cop", ad: "Çöp kutusu" }]} />
      <div className="yp-suzgec">
        <input type="search" placeholder="Başlık ya da adres ara…" value={ara} onChange={(e) => setAra(e.target.value)} aria-label="Ara" />
        {sekme === "tum" ? <select value={durum} onChange={(e) => setDurum(e.target.value)} aria-label="Durum"><option value="">Tüm durumlar</option><option value="yayinda">Yayında</option><option value="taslak">Taslak</option><option value="yayindan-kaldirildi">Yayından kaldırıldı</option></select> : null}
      </div>
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !liste.length ? <Bos>{sekme === "cop" ? "Çöp kutusu boş." : "Makale yok."}</Bos> : (
        <div className="yp-tablo-sar">
          <table className="yp-tablo yp-tablo--yigin">
            <thead><tr><th>Başlık</th><th>Kategori</th><th>Durum</th><th>Yayın</th><th>Son değişiklik</th><th></th></tr></thead>
            <tbody>{liste.map((m) => (
              <tr key={m.id}>
                <td data-baslik="Başlık">{sekme === "cop" ? m.baslik : <a href={`/admin/makaleler/duzenle/?id=${encodeURIComponent(m.id)}`}>{m.baslik}</a>}<br /><code className="yp-soluk">/kaynaklar/{m.slug}/</code></td>
                <td data-baslik="Kategori">{m.kategori ?? <span className="yp-soluk">—</span>}</td>
                <td data-baslik="Durum"><Rozet durum={m.durum} /></td>
                <td data-baslik="Yayın" className="yp-kucuk">{tarihSaat(m.yayin_tarihi)}</td>
                <td data-baslik="Son değişiklik" className="yp-kucuk">{tarihSaat(m.guncelleme)}<br /><span className="yp-soluk">{m.guncelleyen}</span></td>
                <td className="yp-sag">{sekme === "cop" ? (
                  <div className="yp-eylemler" style={{ justifyContent: "flex-end" }}><Dugme kucuk onClick={() => geriYukle(m)}>Geri yükle</Dugme>{ben?.rol === "yonetici" ? <Dugme kucuk tur="tehlike" onClick={() => kaliciSil(m)}>Kalıcı sil</Dugme> : null}</div>
                ) : m.durum === "yayinda" ? <a className="yp-kucuk" href={`/kaynaklar/${m.slug}/`} target="_blank" rel="noopener">Sitede gör ↗</a> : null}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

function YeniMakale({ kapat }: { kapat: () => void }) {
  const [baslik, setBaslik] = useState(""), [slug, setSlug] = useState(""), [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const bildir = useBildir();
  const olustur = async () => {
    try { const r = await gonder<{ id: string }>("makaleler", { baslik, slug: slug || undefined }); location.href = `/admin/makaleler/duzenle/?id=${encodeURIComponent(r.id)}`; }
    catch (e) { if (e instanceof ApiHatasi && Object.keys(e.alanlar).length) setAlanlar(e.alanlar); else bildir("hata", hataMetni(e)); }
  };
  return (
    <div className="yp-kart">
      <div className="yp-form">
        <Alan etiket="Başlık" deger={baslik} degistir={setBaslik} zorunlu azami={160} hata={alanlar.baslik} />
        <Alan etiket="Adres (isteğe bağlı)" deger={slug} degistir={setSlug} azami={90} yerTutucu="erp-secim-rehberi" hata={alanlar.slug} ipucu="Boşsa başlıktan üretilir; /kaynaklar/<adres>/" />
      </div>
      <div className="yp-eylemler" style={{ marginTop: "1rem" }}><Dugme tur="birincil" onClick={olustur} devreDisi={!baslik.trim()}>Taslak oluştur</Dugme><Dugme onClick={kapat}>Vazgeç</Dugme></div>
    </div>
  );
}
