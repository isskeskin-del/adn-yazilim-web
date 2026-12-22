"use client";
import { useEffect, useState } from "react";
import { tarihSaat } from "@/yonetim/api";
import { IzinGerekli } from "@/yonetim/Kabuk";
import { Bos, Dugme, HataKutusu, SayfaBasligi, Yukleniyor, useVeri } from "@/yonetim/ui";
import { islemAdi } from "@/yonetim/sabitler";

type Kayit = { id: number; zaman: string; kullanici_adi: string | null; islem: string; hedef_tur: string | null; hedef_id: string | null; ayrinti: string | null };

export default function Denetim() { return <IzinGerekli izin="denetim"><Icerik /></IzinGerekli>; }

function Icerik() {
  const [islem, setIslem] = useState(""), [kullanici, setKullanici] = useState(""), [q, setQ] = useState({ islem: "", kullanici: "" }), [sayfa, setSayfa] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setQ({ islem, kullanici }); setSayfa(1); }, 300); return () => clearTimeout(t); }, [islem, kullanici]);
  const p = new URLSearchParams({ sayfa: String(sayfa) }); if (q.islem) p.set("islem", q.islem); if (q.kullanici) p.set("kullanici", q.kullanici);
  const { veri, hata } = useVeri<{ kayitlar: Kayit[] }>(`denetim?${p}`);
  return (
    <>
      <SayfaBasligi baslik="İşlem kayıtları" aciklama="Girişler, içerik/ayar değişiklikleri, başvuru görüntüleme, demo ve kullanıcı işlemleri. Kayıtlar panelden silinemez ve yedekten geri yüklenmez. Parola, belirteç ve başvuru içeriği kayda yazılmaz; IP yalnız tuzlanmış özet olarak tutulur." />
      <div className="yp-suzgec">
        <input type="search" placeholder="İşlem (ör. giris, sayfa., demo.)" value={islem} onChange={(e) => setIslem(e.target.value)} aria-label="İşlem" />
        <input type="search" placeholder="Kullanıcı adı" value={kullanici} onChange={(e) => setKullanici(e.target.value)} aria-label="Kullanıcı" />
      </div>
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !veri.kayitlar.length ? <Bos>Kayıt yok.</Bos> : (
        <>
          <div className="yp-tablo-sar">
            <table className="yp-tablo yp-tablo--yigin">
              <thead><tr><th>Zaman</th><th>Kullanıcı</th><th>İşlem</th><th>Hedef</th><th>Ayrıntı</th></tr></thead>
              <tbody>{veri.kayitlar.map((k) => (
                <tr key={k.id}>
                  <td data-baslik="Zaman" className="yp-kucuk">{tarihSaat(k.zaman)}</td>
                  <td data-baslik="Kullanıcı">{k.kullanici_adi ?? "—"}</td>
                  <td data-baslik="İşlem">{islemAdi(k.islem)}{islemAdi(k.islem) !== k.islem ? <><br /><code className="yp-kucuk">{k.islem}</code></> : null}</td>
                  <td data-baslik="Hedef" className="yp-kucuk">{k.hedef_tur ? `${k.hedef_tur}${k.hedef_id ? ` · ${k.hedef_id.slice(0, 40)}` : ""}` : "—"}</td>
                  <td data-baslik="Ayrıntı" className="yp-kucuk"><code>{k.ayrinti && k.ayrinti !== "{}" ? k.ayrinti.slice(0, 200) : ""}</code></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <div className="yp-eylemler" style={{ marginTop: "1rem" }}><Dugme kucuk devreDisi={sayfa <= 1} onClick={() => setSayfa(sayfa - 1)}>← Daha yeni</Dugme><span className="yp-kucuk">Sayfa {sayfa}</span><Dugme kucuk devreDisi={veri.kayitlar.length < 100} onClick={() => setSayfa(sayfa + 1)}>Daha eski →</Dugme></div>
        </>
      )}
    </>
  );
}
