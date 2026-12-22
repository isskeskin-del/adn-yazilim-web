"use client";
// ADN ERP demo sürümleri: liste + yeni sürüm. Ayrıntı/yükleme/doğrulama/yayın "Sürüm" ekranındadır.
import { useState } from "react";
import { ApiHatasi, boyut, gonder, tarih } from "@/yonetim/api";
import { IzinGerekli } from "@/yonetim/Kabuk";
import type { DemoSurum } from "@/yonetim/sabitler";
import { Alan, Bos, Dugme, HataKutusu, Rozet, SayfaBasligi, Yukleniyor, hataMetni, useBildir, useVeri } from "@/yonetim/ui";


export default function Demo() { return <IzinGerekli izin="demo"><Liste /></IzinGerekli>; }

function Liste() {
  const { veri, hata } = useVeri<{ surumler: DemoSurum[] }>("demo");
  const [yeni, setYeni] = useState(false);
  const guncel = veri?.surumler.find((s) => s.guncel && s.durum === "yayinda");
  return (
    <>
      <SayfaBasligi baslik="ADN ERP demo sürümleri" aciklama="Sürüm oluştur → dosyayı yükle → SHA-256 doğrula → yayınla. Doğrulanmamış dosya yayınlanamaz; yayınlanmış sürüm silinmez, arşivlenir."
        eylemler={<Dugme tur="birincil" onClick={() => setYeni(true)}>+ Yeni sürüm</Dugme>} />
      {guncel ? <div className="yp-uyari yp-uyari--basari">Sitede gösterilen güncel sürüm: <strong>{guncel.surum}</strong> ({tarih(guncel.surum_tarihi)}) · {guncel.indirme_sayisi} indirme</div> : veri ? <div className="yp-uyari yp-uyari--bilgi">Sitede gösterilen bir demo sürümü yok; demo sayfaları yalnız talep formunu gösterir.</div> : null}
      {yeni ? <YeniSurum kapat={() => setYeni(false)} /> : null}
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !veri.surumler.length ? <Bos>Henüz sürüm yok.</Bos> : (
        <div className="yp-tablo-sar">
          <table className="yp-tablo yp-tablo--yigin">
            <thead><tr><th>Sürüm</th><th>Tarih</th><th>Durum</th><th>Dosya</th><th className="yp-sag">İndirme</th></tr></thead>
            <tbody>{veri.surumler.map((s) => (
              <tr key={s.id}>
                <td data-baslik="Sürüm"><a href={`/admin/demo/surum/?id=${encodeURIComponent(s.id)}`}>{s.surum}</a>{s.guncel ? <> <Rozet durum="x" metin="Güncel" /></> : null}</td>
                <td data-baslik="Tarih">{tarih(s.surum_tarihi)}</td>
                <td data-baslik="Durum"><Rozet durum={s.durum} /></td>
                <td data-baslik="Dosya" className="yp-kucuk">{s.dosya_adi ? `${s.dosya_adi} (${boyut(s.boyut)})` : <span className="yp-soluk">—</span>}</td>
                <td data-baslik="İndirme" className="yp-sag">{s.indirme_sayisi}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </>
  );
}

function YeniSurum({ kapat }: { kapat: () => void }) {
  const [f, setF] = useState({ surum: "", surumTarihi: new Date().toISOString().slice(0, 10), aciklama: "" });
  const [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const bildir = useBildir();
  const olustur = async () => {
    try { const r = await gonder<{ id: string }>("demo", f); location.href = `/admin/demo/surum/?id=${encodeURIComponent(r.id)}`; }
    catch (e) { if (e instanceof ApiHatasi && Object.keys(e.alanlar).length) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); }
  };
  return (
    <div className="yp-kart">
      <div className="yp-form">
        <Alan etiket="Sürüm numarası" deger={f.surum} degistir={(v) => setF({ ...f, surum: v })} zorunlu azami={40} yerTutucu="18.0.0" hata={alanlar.surum} />
        <Alan etiket="Sürüm tarihi" tip="date" deger={f.surumTarihi} degistir={(v) => setF({ ...f, surumTarihi: v })} zorunlu hata={alanlar.surumTarihi} />
        <Alan genis etiket="Kısa açıklama" cokSatir={2} deger={f.aciklama} degistir={(v) => setF({ ...f, aciklama: v })} azami={600} />
      </div>
      <div className="yp-eylemler" style={{ marginTop: "1rem" }}><Dugme tur="birincil" onClick={olustur} devreDisi={!f.surum.trim()}>Sürümü oluştur</Dugme><Dugme onClick={kapat}>Vazgeç</Dugme></div>
    </div>
  );
}
