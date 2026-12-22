"use client";
import { useEffect, useState } from "react";
import { TALEP_TURU_AD } from "@/lib/talep";
import { gonder, indir, tarihSaat } from "@/yonetim/api";
import { IzinGerekli } from "@/yonetim/Kabuk";
import { BASVURU_DURUMLARI as DURUMLAR } from "@/yonetim/sabitler";
import { Alan, Bos, Dugme, HataKutusu, Kart, Rozet, SayfaBasligi, Yukleniyor, hataMetni, useBildir, useOnayla, useSorgu, useVeri } from "@/yonetim/ui";

type Satir = { id: string; kategori: string; durum: string; ad: string; sirket: string | null; eposta: string; konu: string | null; olusturma: string; guncelleme: string; bildirim_durumu: string; anonimlestirme: string | null };

export default function Basvurular() { return <IzinGerekli izin="basvuru"><Liste /></IzinGerekli>; }

function Liste() {
  const urlDurum = useSorgu("durum"), urlKategori = useSorgu("kategori");
  const [durumSecim, setDurum] = useState<string | null>(null), [kategoriSecim, setKategori] = useState<string | null>(null);
  const durum = durumSecim ?? urlDurum ?? "", kategori = kategoriSecim ?? urlKategori ?? "";
  const [ara, setAra] = useState(""), [araG, setAraG] = useState(""), [sayfa, setSayfa] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setAraG(ara); setSayfa(1); }, 300); return () => clearTimeout(t); }, [ara]);
  const q = new URLSearchParams({ sayfa: String(sayfa) });
  if (durum) q.set("durum", durum); if (kategori) q.set("kategori", kategori); if (araG) q.set("ara", araG);
  const { veri, hata, yenile } = useVeri<{ basvurular: Satir[]; toplam: number; boyut: number }>(`basvurular?${q}`);
  const bildir = useBildir();
  const csv = async () => {
    const c = new URLSearchParams(); if (durum && durum !== "acik") c.set("durum", durum); if (kategori) c.set("kategori", kategori);
    try { await indir(`basvurular.csv?${c}`, "basvurular.csv"); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const sayfaSayisi = veri ? Math.max(1, Math.ceil(veri.toplam / veri.boyut)) : 1;
  return (
    <>
      <SayfaBasligi baslik="Başvurular" aciklama="İletişim, proje, entegrasyon, iş birliği ve demo talepleri. Her başvuru önce kaydedilir; e-posta bildirimi başarısız olsa da kayıt kaybolmaz."
        eylemler={<Dugme onClick={csv}>CSV indir</Dugme>} />
      <div className="yp-suzgec">
        <input type="search" placeholder="Ad, e-posta, şirket, konu…" value={ara} onChange={(e) => setAra(e.target.value)} aria-label="Ara" />
        <select value={durum} onChange={(e) => { setDurum(e.target.value); setSayfa(1); }} aria-label="Durum">
          <option value="">Arşiv dışındakiler</option><option value="acik">Açık olanlar</option>{DURUMLAR.map((d) => <option key={d.deger} value={d.deger}>{d.ad}</option>)}
        </select>
        <select value={kategori} onChange={(e) => { setKategori(e.target.value); setSayfa(1); }} aria-label="Kategori">
          <option value="">Tüm kategoriler</option>{Object.entries(TALEP_TURU_AD).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {veri ? <span className="yp-soluk yp-kucuk">{veri.toplam} kayıt</span> : null}
      </div>
      {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !veri.basvurular.length ? <Bos>Bu süzgeçte başvuru yok.</Bos> : (
        <>
          <div className="yp-tablo-sar">
            <table className="yp-tablo yp-tablo--yigin">
              <thead><tr><th>Tarih</th><th>Kategori</th><th>Ad / şirket</th><th>Konu</th><th>Durum</th><th>Bildirim</th></tr></thead>
              <tbody>{veri.basvurular.map((b) => (
                <tr key={b.id}>
                  <td data-baslik="Tarih" className="yp-kucuk">{tarihSaat(b.olusturma)}</td>
                  <td data-baslik="Kategori">{TALEP_TURU_AD[b.kategori as keyof typeof TALEP_TURU_AD] ?? b.kategori}</td>
                  <td data-baslik="Ad"><a href={`/admin/basvurular/detay/?id=${encodeURIComponent(b.id)}`}>{b.ad}</a>{b.sirket ? <><br /><span className="yp-soluk yp-kucuk">{b.sirket}</span></> : null}</td>
                  <td data-baslik="Konu">{b.konu ?? <span className="yp-soluk">—</span>}</td>
                  <td data-baslik="Durum"><Rozet durum={b.durum} />{b.anonimlestirme ? <> <Rozet durum="x" metin="Anonim" /></> : null}</td>
                  <td data-baslik="Bildirim"><Rozet durum={b.bildirim_durumu} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          {sayfaSayisi > 1 ? <div className="yp-eylemler" style={{ marginTop: "1rem" }}><Dugme kucuk devreDisi={sayfa <= 1} onClick={() => setSayfa(sayfa - 1)}>← Önceki</Dugme><span className="yp-kucuk">{sayfa} / {sayfaSayisi}</span><Dugme kucuk devreDisi={sayfa >= sayfaSayisi} onClick={() => setSayfa(sayfa + 1)}>Sonraki →</Dugme></div> : null}
        </>
      )}
      <Saklama yenile={yenile} />
    </>
  );
}

function Saklama({ yenile }: { yenile: () => void }) {
  const [ay, setAy] = useState("24");
  const bildir = useBildir(), onayla = useOnayla();
  const calistir = async () => {
    if (!(await onayla({ baslik: "Saklama süresi dolanları anonimleştir", metin: <p>{ay} aydan eski başvuruların kişisel alanları (ad, e-posta, telefon, şirket, mesaj, notlar) kalıcı olarak silinir. Kategori ve tarih istatistik için kalır. Geri alınamaz.</p>, tehlike: true, onayMetni: "Anonimleştir", yazilacak: "ANONİMLEŞTİR" }))) return;
    try { const r = await gonder<{ anonimlestirilen: number }>("basvurular/saklama", { ay: Number(ay) }); bildir("basari", `${r.anonimlestirilen} başvuru anonimleştirildi.`); yenile(); }
    catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <Kart baslik="Kişisel veri saklama" className="ust-bosluk-6">
      <p className="yp-soluk yp-kucuk">Saklama süresini şirketinizin KVKK aydınlatma metnindeki süreyle uyumlu belirleyin; panel bu süreyi kendisi belirlemez ve hukuki uygunluk garantisi vermez. Tek bir kişinin silme talebi için başvuru ayrıntısındaki “Kişisel verileri sil” düğmesini kullanın.</p>
      <div className="yp-eylemler"><div style={{ width: "10rem" }}><Alan etiket="Saklama süresi (ay)" tip="number" deger={ay} degistir={setAy} /></div><Dugme tur="tehlike" onClick={calistir}>Süresi dolanları anonimleştir</Dugme></div>
    </Kart>
  );
}
