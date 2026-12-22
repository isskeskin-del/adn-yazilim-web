"use client";
import { useState } from "react";
import { ApiHatasi, gonder, sil, tarihSaat } from "@/yonetim/api";
import { IzinGerekli, useBen, yayinDegisti } from "@/yonetim/Kabuk";
import { Alan, Bos, Dugme, HataKutusu, Rozet, SayfaBasligi, Sekmeler, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "@/yonetim/ui";

type Satir = { id: string; tur: "sistem" | "ozel"; yol: string; baslik: string; durum: string; menude: number; sira: number; yayin_tarihi: string | null; guncelleme: string; guncelleyen: string | null; silindi: string | null; bekleyen: number };

export default function Sayfalar() {
  return <IzinGerekli izin="icerik"><SayfaListesi /></IzinGerekli>;
}

function SayfaListesi() {
  const [sekme, setSekme] = useState<"tum" | "ozel" | "sistem" | "cop">("tum");
  const [durum, setDurum] = useState("");
  const { veri, hata, yenile } = useVeri<{ sayfalar: Satir[] }>(`sayfalar?${sekme === "cop" ? "silinen=1" : durum ? `durum=${durum}` : ""}`);
  const [yeniAcik, setYeniAcik] = useState(false);
  const bildir = useBildir(), onayla = useOnayla(), ben = useBen();
  const liste = (veri?.sayfalar ?? []).filter((s) => sekme === "tum" || sekme === "cop" || s.tur === sekme);

  const geriYukle = async (s: Satir) => { try { await gonder(`sayfalar/${s.id}/geri-yukle`); bildir("basari", "Sayfa geri yüklendi (taslak)."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); } };
  const kaliciSil = async (s: Satir) => {
    if (!(await onayla({ baslik: "Kalıcı olarak sil", metin: <p><code>{s.yol}</code> ve tüm sürüm geçmişi kalıcı olarak silinecek. Bu işlem geri alınamaz.</p>, tehlike: true, onayMetni: "Kalıcı sil", yazilacak: "SİL" }))) return;
    try { await sil(`sayfalar/${s.id}/kalici`); bildir("basari", "Sayfa kalıcı olarak silindi."); yenile(); yayinDegisti(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <>
      <SayfaBasligi baslik="Sayfalar" aciklama="Sistem sayfalarının başlık alanı, ek içerik blokları ve SEO’su; özel sayfaların tüm içeriği buradan yönetilir."
        eylemler={<Dugme tur="birincil" onClick={() => setYeniAcik(true)}>+ Yeni sayfa</Dugme>} />
      {yeniAcik ? <YeniSayfa kapat={() => setYeniAcik(false)} /> : null}
      <Sekmeler secili={sekme} degistir={setSekme} sekmeler={[{ id: "tum", ad: "Tümü" }, { id: "ozel", ad: "Özel sayfalar" }, { id: "sistem", ad: "Sistem sayfaları" }, { id: "cop", ad: "Çöp kutusu" }]} />
      {sekme !== "cop" ? (
        <div className="yp-suzgec">
          <select value={durum} onChange={(e) => setDurum(e.target.value)} aria-label="Duruma göre süz">
            <option value="">Tüm durumlar</option><option value="yayinda">Yayında</option><option value="taslak">Taslak</option><option value="yayindan-kaldirildi">Yayından kaldırıldı</option>
          </select>
        </div>
      ) : null}
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !liste.length ? <Bos>{sekme === "cop" ? "Çöp kutusu boş." : "Sayfa yok."}</Bos> : (
        <div className="yp-tablo-sar">
          <table className="yp-tablo yp-tablo--yigin">
            <thead><tr><th>Başlık</th><th>Adres</th><th>Durum</th><th>Menü</th><th>Son değişiklik</th><th></th></tr></thead>
            <tbody>
              {liste.map((s) => (
                <tr key={s.id}>
                  <td data-baslik="Başlık">{sekme === "cop" ? s.baslik : <a href={`/admin/sayfalar/duzenle/?id=${encodeURIComponent(s.id)}`}>{s.baslik}</a>}{s.tur === "sistem" ? <span className="yp-soluk yp-kucuk"> · sistem</span> : null}</td>
                  <td data-baslik="Adres"><code>{s.yol}</code></td>
                  <td data-baslik="Durum"><Rozet durum={s.durum} />{s.bekleyen && s.durum === "yayinda" ? <> <Rozet durum="x" metin="Yayınlanmamış değişiklik" /></> : null}</td>
                  <td data-baslik="Menü">{s.menude ? `Evet (${s.sira})` : "—"}</td>
                  <td data-baslik="Son değişiklik" className="yp-kucuk">{tarihSaat(s.guncelleme)}<br /><span className="yp-soluk">{s.guncelleyen}</span></td>
                  <td className="yp-sag">
                    {sekme === "cop" ? (
                      <div className="yp-eylemler" style={{ justifyContent: "flex-end" }}>
                        <Dugme kucuk onClick={() => geriYukle(s)}>Geri yükle</Dugme>
                        {ben?.rol === "yonetici" ? <Dugme kucuk tur="tehlike" onClick={() => kaliciSil(s)}>Kalıcı sil</Dugme> : null}
                      </div>
                    ) : s.durum === "yayinda" ? <a className="yp-kucuk" href={s.yol} target="_blank" rel="noopener">Sitede gör ↗</a> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function YeniSayfa({ kapat }: { kapat: () => void }) {
  const [baslik, setBaslik] = useState(""), [yol, setYol] = useState("");
  const [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const bildir = useBildir();
  const olustur = async () => {
    setAlanlar({});
    try { const r = await gonder<{ id: string }>("sayfalar", { baslik, yol: yol || undefined }); location.href = `/admin/sayfalar/duzenle/?id=${encodeURIComponent(r.id)}`; }
    catch (e) { if (e instanceof ApiHatasi && Object.keys(e.alanlar).length) setAlanlar(e.alanlar); else bildir("hata", hataMetni(e)); }
  };
  return (
    <div className="yp-kart">
      <div className="yp-form">
        <Alan etiket="Sayfa başlığı" deger={baslik} degistir={setBaslik} zorunlu azami={160} hata={alanlar.baslik} />
        <Alan etiket="Adres (isteğe bağlı)" deger={yol} degistir={setYol} azami={200} yerTutucu="/ornek-sayfa/" hata={alanlar.yol} ipucu="Boşsa başlıktan üretilir. Küçük harf, rakam ve tire; / ile başlar ve biter." />
      </div>
      <div className="yp-eylemler" style={{ marginTop: "1rem" }}><Dugme tur="birincil" onClick={olustur} devreDisi={!baslik.trim()}>Taslak oluştur</Dugme><Dugme onClick={kapat}>Vazgeç</Dugme></div>
    </div>
  );
}
