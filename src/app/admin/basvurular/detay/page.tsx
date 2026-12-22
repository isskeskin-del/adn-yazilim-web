"use client";
import { Fragment, useCallback, useEffect, useState } from "react";
import { TALEP_TURU_AD } from "@/lib/talep";
import { al, gonder, tarihSaat } from "@/yonetim/api";
import { IzinGerekli } from "@/yonetim/Kabuk";
import { Alan, BilgiKutusu, Dugme, HataKutusu, Kart, Rozet, SayfaBasligi, Secim, Yukleniyor, hataMetni, useBildir, useOnayla, useSorgu } from "@/yonetim/ui";
import { BASVURU_DURUMLARI as DURUMLAR } from "@/yonetim/sabitler";

type Basvuru = Record<string, unknown> & { id: string; kategori: string; durum: string; ad: string; eposta: string; telefon: string | null; sirket: string | null; konu: string | null; mesaj: string | null; ek: Record<string, unknown>; pazarlama_izni: number; kvkk_metin_surumu: string | null; kaynak_sayfa: string | null; olusturma: string; guncelleme: string; bildirim_durumu: string; anonimlestirme: string | null };
type Not = { id: number; metin: string; kullanici_adi: string; zaman: string };
const EK_AD: Record<string, string> = { hizmet: "Hizmet türü", zaman: "Zamanlama", mevcutSistem: "Mevcut sistem", sektor: "Sektör", kullanici: "Kullanıcı sayısı" };

export default function Detay() { return <IzinGerekli izin="basvuru"><Icerik /></IzinGerekli>; }

function Icerik() {
  const [b, setB] = useState<Basvuru | null>(null), [notlar, setNotlar] = useState<Not[]>([]), [hata, setHata] = useState<string | null>(null);
  const [not, setNot] = useState("");
  const bildir = useBildir(), onayla = useOnayla();
  const id = useSorgu("id");
  const yukle = useCallback(() => {
    if (!id) return;
    al<{ basvuru: Basvuru; notlar: Not[] }>(`basvurular/${encodeURIComponent(id)}`).then((r) => { setB(r.basvuru); setNotlar(r.notlar); }, (e) => setHata(hataMetni(e)));
  }, [id]);
  useEffect(() => { yukle(); }, [yukle]);
  if (id === null || hata) return <><SayfaBasligi baslik="Başvuru" geri={{ ad: "Başvurular", yol: "/admin/basvurular/" }} /><HataKutusu metin={hata ?? "Başvuru kimliği eksik."} /></>;
  if (!b) return <Yukleniyor />;

  const durumDegistir = async (d: string) => { try { await gonder(`basvurular/${b.id}/durum`, { durum: d }); bildir("basari", "Durum güncellendi."); yukle(); } catch (e) { bildir("hata", hataMetni(e)); } };
  const notEkle = async () => { try { await gonder(`basvurular/${b.id}/not`, { metin: not }); setNot(""); yukle(); } catch (e) { bildir("hata", hataMetni(e)); } };
  const bildirimYeniden = async () => { try { const r = await gonder<{ durum: string }>(`basvurular/${b.id}/bildirim`); bildir(r.durum === "gonderildi" ? "basari" : "hata", r.durum === "gonderildi" ? "Bildirim gönderildi." : r.durum === "yapilandirilmamis" ? "E-posta bildirimi yapılandırılmamış." : "Bildirim yine gönderilemedi."); yukle(); } catch (e) { bildir("hata", hataMetni(e)); } };
  const anonim = async () => {
    if (!(await onayla({ baslik: "Kişisel verileri sil", metin: <p>Bu başvurudaki ad, e-posta, telefon, şirket, konu, mesaj, ek alanlar ve iç notlar kalıcı olarak silinir (ilgili kişinin silme talebi için). Kategori ve tarih kalır. Geri alınamaz.</p>, tehlike: true, onayMetni: "Kalıcı olarak sil", yazilacak: "SİL" }))) return;
    try { await gonder(`basvurular/${b.id}/anonimlestir`); bildir("basari", "Kişisel veriler silindi."); yukle(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const ekler = Object.entries(b.ek ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== "");
  return (
    <>
      <SayfaBasligi baslik={b.ad} geri={{ ad: "Başvurular", yol: "/admin/basvurular/" }} aciklama={<>{TALEP_TURU_AD[b.kategori as keyof typeof TALEP_TURU_AD] ?? b.kategori} · {tarihSaat(b.olusturma)} · <Rozet durum={b.durum} /></>} />
      {b.anonimlestirme ? <BilgiKutusu tur="uyari">Bu başvurunun kişisel verileri {tarihSaat(b.anonimlestirme)} tarihinde silindi.</BilgiKutusu> : null}
      {b.bildirim_durumu === "basarisiz" ? <BilgiKutusu tur="uyari">E-posta bildirimi gönderilemedi; başvuru kayıtlı. <button type="button" className="yp-baglanti-dugme" onClick={bildirimYeniden}>Yeniden dene</button></BilgiKutusu> : null}
      <div className="yp-iki">
        <div>
          <Kart baslik="Başvuru">
            <dl className="yp-tanim">
              <dt>Ad soyad</dt><dd>{b.ad}</dd>
              <dt>E-posta</dt><dd>{b.anonimlestirme ? b.eposta : <a href={`mailto:${b.eposta}`}>{b.eposta}</a>}</dd>
              {b.telefon ? <><dt>Telefon</dt><dd><a href={`tel:${b.telefon}`}>{b.telefon}</a></dd></> : null}
              {b.sirket ? <><dt>Şirket</dt><dd>{b.sirket}</dd></> : null}
              {b.konu ? <><dt>Konu</dt><dd>{b.konu}</dd></> : null}
              {ekler.map(([k, v]) => <Fragment key={k}><dt>{EK_AD[k] ?? k}</dt><dd>{String(v)}</dd></Fragment>)}
              <dt>Kaynak sayfa</dt><dd>{b.kaynak_sayfa ?? "—"}</dd>
              <dt>Pazarlama izni</dt><dd>{b.pazarlama_izni ? "Var" : "Yok"}</dd>
              <dt>KVKK metni sürümü</dt><dd>{b.kvkk_metin_surumu ?? "—"}</dd>
            </dl>
            {b.mesaj ? <><h3 className="ust-bosluk-5" style={{ fontSize: "0.95rem" }}>Mesaj</h3><p style={{ whiteSpace: "pre-wrap" }}>{b.mesaj}</p></> : null}
          </Kart>
          <Kart baslik={`İç notlar (${notlar.length})`}>
            {notlar.length ? <ul className="yp-akis">{notlar.map((n) => <li key={n.id}><span style={{ whiteSpace: "pre-wrap" }}>{n.metin}</span><span className="yp-soluk yp-kucuk">{n.kullanici_adi} · {tarihSaat(n.zaman)}</span></li>)}</ul> : <p className="yp-soluk">Not yok.</p>}
            {!b.anonimlestirme ? <div className="ust-bosluk-5"><Alan etiket="Not ekle (yalnız panelde görünür)" cokSatir={3} deger={not} degistir={setNot} azami={2000} /><div className="ust-bosluk-3"><Dugme tur="birincil" kucuk onClick={notEkle} devreDisi={!not.trim()}>Notu kaydet</Dugme></div></div> : null}
          </Kart>
        </div>
        <aside>
          <Kart baslik="Durum">
            <Secim etiket="Başvuru durumu" deger={b.durum} degistir={durumDegistir} secenekler={DURUMLAR} />
            <dl className="yp-tanim ust-bosluk-4"><dt>Son değişiklik</dt><dd>{tarihSaat(b.guncelleme)}</dd><dt>Bildirim</dt><dd><Rozet durum={b.bildirim_durumu} /></dd></dl>
            {b.bildirim_durumu !== "gonderildi" && !b.anonimlestirme ? <div className="ust-bosluk-4"><Dugme kucuk onClick={bildirimYeniden}>Bildirimi yeniden gönder</Dugme></div> : null}
          </Kart>
          {!b.anonimlestirme ? <Kart baslik="Kişisel veri"><p className="yp-soluk yp-kucuk">İlgili kişi verilerinin silinmesini isterse kullanın.</p><Dugme tur="tehlike" onClick={anonim}>Kişisel verileri sil</Dugme></Kart> : null}
        </aside>
      </div>
    </>
  );
}
