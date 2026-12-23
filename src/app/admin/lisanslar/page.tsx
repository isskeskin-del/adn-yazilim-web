"use client";
import { useEffect, useState } from "react";
import { tarih } from "@/yonetim/api";
import { DosyaYukle, LisansKapisi, LisansTablosu, TalepTablosu, musteriYolu, type LisansSatiri, type TalepSatiri } from "@/yonetim/lisans";
import { StudyoBaglantisi } from "@/yonetim/studyo";
import { KurulumListesi } from "@/yonetim/etkinlestirme";
import { BilgiKutusu, Bos, HataKutusu, Rozet, SayfaBasligi, Sekmeler, Yukleniyor, useVeri } from "@/yonetim/ui";

type Ozet = { ozet: { musteri: number; bekleyen: number; aktif: number; hak_yaklasan: number; hak_bitti: number; sure_yaklasan: number; iptal_bekleyen: number; kurulum: number; kurulum_uyari: number }; yaklasanGun: number; anahtarParmakIzi: string | null };
type MusteriSatiri = { id: string; unvan: string; yetkili: string | null; eposta: string | null; telefon: string | null; sehir: string | null; durum: string; olusturma: string; lisans_sayisi: number; bekleyen_talep: number };
type Sekme = "lisanslar" | "talepler" | "musteriler" | "kurulumlar" | "studyo";
const MUSTERI_DURUM: Record<string, [string, string]> = { aday: ["Aday", "yeni"], aktif: ["Aktif", "yayinda"], pasif: ["Pasif", "arsiv"] };

export default function Lisanslar() { return <LisansKapisi><Icerik /></LisansKapisi>; }

function Icerik() {
  const [sekme, setSekme] = useState<Sekme>("lisanslar"), [suzgec, setSuzgec] = useState(""), [sayac, setSayac] = useState(0);
  const { veri: o, hata, yenile } = useVeri<Ozet>("lisans/ozet");
  const tazele = () => { yenile(); setSayac((s) => s + 1); };
  const s = o?.ozet;
  const git = (sk: Sekme, sz = "") => { setSekme(sk); setSuzgec(sz); };
  const sayilar: [string, number | undefined, () => void][] = [
    ["Geçerli lisans", s?.aktif, () => git("lisanslar")], ["İmza bekleyen talep", s?.bekleyen, () => git("talepler")],
    [`Güncelleme hakkı ${o?.yaklasanGun ?? 30} günde bitecek`, s?.hak_yaklasan, () => git("lisanslar", "hak-yaklasan")], ["Güncelleme hakkı bitmiş", s?.hak_bitti, () => git("lisanslar", "hak-bitti")],
  ];
  return (
    <>
      <SayfaBasligi baslik="Lisanslar" aciklama="Müşteriler, lisans talepleri ve imzalı lisanslar. Lisans sitede üretilmez: Lisans Stüdyosu'nda imzalanır, panel imzası doğrulanan dosyayı kaydeder."
        eylemler={<><DosyaYukle bitti={tazele} /><a className="yp-dugme yp-dugme--birincil" href="/admin/lisanslar/musteri/">+ Müşteri ekle</a></>} />
      {hata ? <HataKutusu metin={hata} /> : null}
      {o && !o.anahtarParmakIzi ? <BilgiKutusu tur="uyari">Lisans doğrulama anahtarı sunucuda tanımlı değil. Müşteri ve talep ekleyebilirsiniz; imzalı lisans, anahtar tanımlanana kadar kaydedilemez.</BilgiKutusu> : null}
      {s?.iptal_bekleyen ? <BilgiKutusu tur="uyari">{s.iptal_bekleyen} iptal, Lisans Stüdyosu’nda imza bekliyor. İptal listesi imzalanıp gönderilene kadar müşterinin programı çalışmaya devam eder.</BilgiKutusu> : null}
      <div className="yp-izgara yp-izgara--sayac">{sayilar.map(([ad, n, f]) => (
        <button key={ad} type="button" className="yp-sayac-kart" onClick={f}><span className="yp-sayac-kart__ust">{ad}</span><strong>{n ?? "—"}</strong></button>
      ))}</div>
      <Sekmeler<Sekme> secili={sekme} degistir={(x) => git(x)} sekmeler={[{ id: "lisanslar", ad: "Lisanslar" }, { id: "talepler", ad: `Talepler${s?.bekleyen ? ` (${s.bekleyen})` : ""}` }, { id: "musteriler", ad: "Müşteriler" }, { id: "kurulumlar", ad: `Kurulumlar${s?.kurulum_uyari ? ` (${s.kurulum_uyari} uyarı)` : ""}` }, { id: "studyo", ad: "Stüdyo bağlantısı" }]} />
      {sekme === "lisanslar" ? <LisansListesi key={sayac} suzgec={suzgec} setSuzgec={setSuzgec} yenile={tazele} /> : sekme === "talepler" ? <TalepListesi key={sayac} yenile={tazele} /> : sekme === "kurulumlar" ? <KurulumListesi key={sayac} yenile={tazele} /> : sekme === "studyo" ? <StudyoBaglantisi /> : <MusteriListesi key={sayac} />}
      {o?.anahtarParmakIzi ? <p className="yp-soluk yp-kucuk ust-bosluk-6">Doğrulama anahtarının parmak izi: <code>{o.anahtarParmakIzi}</code> (Lisans Stüdyosu&apos;ndakiyle aynı olmalı)</p> : null}
    </>
  );
}

function useGecikmeli(v: string) {
  const [g, setG] = useState(v);
  useEffect(() => { const t = setTimeout(() => setG(v), 300); return () => clearTimeout(t); }, [v]);
  return g;
}

function LisansListesi({ suzgec, setSuzgec, yenile }: { suzgec: string; setSuzgec: (s: string) => void; yenile: () => void }) {
  const [ara, setAra] = useState(""), g = useGecikmeli(ara);
  const { veri, hata } = useVeri<{ lisanslar: LisansSatiri[] }>(`lisans/lisanslar?${new URLSearchParams({ suzgec, ara: g })}`);
  return (
    <>
      <div className="yp-suzgec">
        <input type="search" placeholder="Müşteri, firma no, lisans no…" value={ara} onChange={(e) => setAra(e.target.value)} aria-label="Lisans ara" />
        <select value={suzgec} onChange={(e) => setSuzgec(e.target.value)} aria-label="Süzgeç">
          <option value="">Geçerli lisanslar</option><option value="hak-yaklasan">Güncelleme hakkı bitmek üzere</option><option value="hak-bitti">Güncelleme hakkı bitmiş</option>
          <option value="sure-yaklasan">Kullanım süresi biten / bitmek üzere</option><option value="gecmis">Geçmiş (yenilenen, iptal)</option>
        </select>
      </div>
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : <LisansTablosu liste={veri.lisanslar} yenile={yenile} musteriGoster />}
    </>
  );
}

function TalepListesi({ yenile }: { yenile: () => void }) {
  const [durum, setDurum] = useState("bekliyor");
  const { veri, hata } = useVeri<{ talepler: TalepSatiri[] }>(`lisans/talepler?durum=${durum}`);
  return (
    <>
      <div className="yp-suzgec"><select value={durum} onChange={(e) => setDurum(e.target.value)} aria-label="Talep durumu"><option value="bekliyor">İmza bekleyenler</option><option value="tumu">Tümü</option></select></div>
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : <TalepTablosu liste={veri.talepler} yenile={yenile} musteriGoster />}
    </>
  );
}

function MusteriListesi() {
  const [ara, setAra] = useState(""), [durum, setDurum] = useState(""), g = useGecikmeli(ara);
  const { veri, hata } = useVeri<{ musteriler: MusteriSatiri[] }>(`lisans/musteriler?${new URLSearchParams({ ara: g, durum })}`);
  return (
    <>
      <div className="yp-suzgec">
        <input type="search" placeholder="Unvan, yetkili, telefon, şehir…" value={ara} onChange={(e) => setAra(e.target.value)} aria-label="Müşteri ara" />
        <select value={durum} onChange={(e) => setDurum(e.target.value)} aria-label="Müşteri durumu"><option value="">Tüm müşteriler</option>{Object.entries(MUSTERI_DURUM).map(([k, [ad]]) => <option key={k} value={k}>{ad}</option>)}</select>
      </div>
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !veri.musteriler.length ? <Bos>Bu listede müşteri yok.</Bos> : (
        <div className="yp-tablo-sar"><table className="yp-tablo yp-tablo--yigin">
          <thead><tr><th>Müşteri</th><th>İletişim</th><th>Durum</th><th>Lisans</th><th>Kayıt</th></tr></thead>
          <tbody>{veri.musteriler.map((m) => (
            <tr key={m.id}>
              <td data-baslik="Müşteri"><div><a href={musteriYolu(m.id)}>{m.unvan}</a><br /><span className="yp-soluk yp-kucuk">{[m.yetkili, m.sehir].filter(Boolean).join(" · ")}</span></div></td>
              <td data-baslik="İletişim" className="yp-kucuk"><div>{[m.telefon, m.eposta].filter(Boolean).join(" · ") || "—"}</div></td>
              <td data-baslik="Durum"><div><Rozet durum={MUSTERI_DURUM[m.durum]?.[1] ?? m.durum} metin={MUSTERI_DURUM[m.durum]?.[0]} /></div></td>
              <td data-baslik="Lisans"><div>{m.lisans_sayisi || "—"}{m.bekleyen_talep ? <> <Rozet durum="inceleniyor" metin="Talep bekliyor" /></> : null}</div></td>
              <td data-baslik="Kayıt" className="yp-kucuk"><div>{tarih(m.olusturma)}</div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
