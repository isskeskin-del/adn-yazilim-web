"use client";
import { Fragment, useCallback, useEffect, useState } from "react";
import { TALEP_TURU_AD } from "@/lib/talep";
import { al, gonder, tarihSaat } from "@/yonetim/api";
import { IzinGerekli, izinli, useBen } from "@/yonetim/Kabuk";
import { Alan, BilgiKutusu, Dugme, HataKutusu, Kart, Rozet, SayfaBasligi, Secim, Yukleniyor, hataMetni, useBildir, useOnayla, useSorgu } from "@/yonetim/ui";
import { BASVURU_DURUMLARI as DURUMLAR } from "@/yonetim/sabitler";

type Basvuru = Record<string, unknown> & { id: string; kategori: string; durum: string; ad: string; eposta: string; telefon: string | null; sirket: string | null; konu: string | null; mesaj: string | null; ek: Record<string, unknown>; pazarlama_izni: number; kvkk_metin_surumu: string | null; kaynak_sayfa: string | null; olusturma: string; guncelleme: string; bildirim_durumu: string; anonimlestirme: string | null };
type Not = { id: number; metin: string; kullanici_adi: string; zaman: string };
type DemoBaglanti = { id: string; olusturan: string; olusturma: string; son_gecerlilik: string; azami_indirme: number; indirme_sayisi: number; ilk_indirme: string | null; son_indirme: string | null; iptal: string | null; eposta_durumu: string; durum: string };
type BaglantiListesi = { baglantilar: DemoBaglanti[]; guncelDemo: string | null; eposta: boolean; gecerlilikGun: number; azamiIndirme: number };
const BAGLANTI_DURUM: Record<string, [string, string]> = { gecerli: ["Geçerli", "yayinda"], "suresi-doldu": ["Süresi doldu", "arsiv"], tukendi: ["İndirme sınırı doldu", "arsiv"], iptal: ["İptal edildi", "basarisiz"] };
const EPOSTA_DURUM: Record<string, string> = { gonderildi: "E-postayla gönderildi", basarisiz: "E-posta gönderilemedi", yapilandirilmamis: "E-posta yapılandırılmamış", gonderilmedi: "E-postayla gönderilmedi" };

function DemoBaglantilari({ basvuruId, kapali }: { basvuruId: string; kapali: boolean }) {
  const [v, setV] = useState<BaglantiListesi | null>(null), [hata, setHata] = useState<string | null>(null), [yeni, setYeni] = useState<string | null>(null);
  const bildir = useBildir(), onayla = useOnayla();
  const yukle = useCallback(() => { al<BaglantiListesi>(`basvurular/${encodeURIComponent(basvuruId)}/demo-baglantilari`).then(setV, (e) => setHata(hataMetni(e))); }, [basvuruId]);
  useEffect(() => { yukle(); }, [yukle]);
  const uret = async (eposta: boolean) => {
    try {
      const r = await gonder<{ url: string; eposta: string }>(`basvurular/${basvuruId}/demo-baglantilari`, { eposta });
      setYeni(r.url);
      bildir(eposta && r.eposta !== "gonderildi" ? "hata" : "basari", eposta ? (r.eposta === "gonderildi" ? "Bağlantı üretildi ve e-postayla gönderildi." : `Bağlantı üretildi; ${EPOSTA_DURUM[r.eposta]?.toLowerCase() ?? "e-posta gönderilemedi"}.`) : "Bağlantı üretildi. Kopyalayıp kişiye iletin.");
      yukle();
    } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const kopyala = async () => { if (!yeni) return; try { await navigator.clipboard.writeText(yeni); bildir("basari", "Bağlantı kopyalandı."); } catch { bildir("hata", "Kopyalanamadı; bağlantıyı seçip elle kopyalayın."); } };
  const iptal = async (id: string) => {
    if (!(await onayla({ baslik: "Bağlantıyı iptal et", metin: <p>Bu bağlantıyla artık indirme yapılamaz. Gerekirse yeni bağlantı üretebilirsiniz.</p>, tehlike: true, onayMetni: "İptal et" }))) return;
    try { await gonder(`demo-baglantilari/${id}/iptal`); bildir("basari", "Bağlantı iptal edildi."); yukle(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  if (hata) return <Kart baslik="Demo indirme bağlantıları"><HataKutusu metin={hata} /></Kart>;
  if (!v) return <Kart baslik="Demo indirme bağlantıları"><Yukleniyor /></Kart>;
  return (
    <Kart baslik={`Demo indirme bağlantıları (${v.baglantilar.length})`}>
      <p className="yp-soluk yp-kucuk">Kişiye özel bağlantı {v.gecerlilikGun} gün ve en fazla {v.azamiIndirme} indirme için geçerlidir. Adres yalnız üretildiği anda görünür; sonradan yeniden gösterilemez.</p>
      {v.baglantilar.length ? (
        <ul className="yp-akis ust-bosluk-3">{v.baglantilar.map((b) => (
          <li key={b.id}>
            <span><Rozet durum={BAGLANTI_DURUM[b.durum]?.[1] ?? b.durum} metin={BAGLANTI_DURUM[b.durum]?.[0] ?? b.durum} /> {b.indirme_sayisi}/{b.azami_indirme} indirme{b.son_indirme ? ` · son: ${tarihSaat(b.son_indirme)}` : ""}</span>
            <span className="yp-soluk yp-kucuk">{b.olusturan === "form" ? "Form" : b.olusturan} · {tarihSaat(b.olusturma)} → {tarihSaat(b.son_gecerlilik)} · {EPOSTA_DURUM[b.eposta_durumu] ?? b.eposta_durumu}</span>
            {b.durum === "gecerli" ? <span><button type="button" className="yp-baglanti-dugme" onClick={() => iptal(b.id)}>İptal et</button></span> : null}
          </li>
        ))}</ul>
      ) : <p className="yp-soluk ust-bosluk-3">Bu başvuru için henüz bağlantı yok.</p>}
      {yeni ? (
        <div className="ust-bosluk-4">
          <Alan etiket="Yeni bağlantı (yalnız şimdi görünür)" deger={yeni} degistir={() => undefined} salt />
          <div className="ust-bosluk-3"><Dugme kucuk onClick={kopyala}>Kopyala</Dugme></div>
        </div>
      ) : null}
      {kapali ? null : !v.guncelDemo ? <BilgiKutusu tur="uyari">Yayında güncel demo sürümü yok; bağlantı üretmek için önce ADN ERP demo ekranından bir sürüm yayınlayın.</BilgiKutusu> : (
        <div className="yp-eylemler ust-bosluk-4">
          <Dugme tur="birincil" kucuk onClick={() => uret(false)}>Yeni bağlantı üret</Dugme>
          {v.eposta ? <Dugme kucuk onClick={() => uret(true)}>Üret ve e-postayla gönder</Dugme> : null}
        </div>
      )}
      {!v.eposta && !kapali ? <p className="yp-soluk yp-kucuk ust-bosluk-3">E-posta gönderimi yapılandırılmamış; bağlantıyı kopyalayıp kişiye kendiniz iletin.</p> : null}
    </Kart>
  );
}
const EK_AD: Record<string, string> = { paket: "Paket", hizmet: "Hizmet türü", zaman: "Zamanlama", mevcutSistem: "Mevcut sistem", sektor: "Sektör", kullanici: "Kullanıcı sayısı" };

export default function Detay() { return <IzinGerekli izin="basvuru"><Icerik /></IzinGerekli>; }

function Icerik() {
  const [b, setB] = useState<Basvuru | null>(null), [notlar, setNotlar] = useState<Not[]>([]), [hata, setHata] = useState<string | null>(null);
  const [not, setNot] = useState(""), ben = useBen();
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
    if (!(await onayla({ baslik: "Kişisel verileri sil", metin: <p>Bu başvurudaki ad, e-posta, telefon, şirket, konu, mesaj, ek alanlar ve iç notlar kalıcı olarak silinir (ilgili kişinin silme talebi için). Müşteriye çevrildiyse Lisanslar bölümündeki müşteri kaydı ayrıca düzenlenmelidir. Kategori ve tarih kalır. Geri alınamaz.</p>, tehlike: true, onayMetni: "Kalıcı olarak sil", yazilacak: "SİL" }))) return;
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
          {!b.anonimlestirme && izinli(ben, "lisans") ? <Kart baslik="Müşteri"><p className="yp-soluk yp-kucuk">Satışa dönüştüyse müşteri kaydı açın; bilgiler başvurudan alınır.</p><a className="yp-dugme yp-dugme--ikincil" href={`/admin/lisanslar/musteri/?basvuru=${encodeURIComponent(b.id)}`}>Müşteriye çevir</a></Kart> : null}
          {b.kategori === "demo" ? <DemoBaglantilari basvuruId={b.id} kapali={Boolean(b.anonimlestirme)} /> : null}
          {!b.anonimlestirme ? <Kart baslik="Kişisel veri"><p className="yp-soluk yp-kucuk">İlgili kişi verilerinin silinmesini isterse kullanın.</p><Dugme tur="tehlike" onClick={anonim}>Kişisel verileri sil</Dugme></Kart> : null}
        </aside>
      </div>
    </>
  );
}
