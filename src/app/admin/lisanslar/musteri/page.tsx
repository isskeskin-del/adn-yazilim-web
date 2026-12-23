"use client";
import { useEffect, useState } from "react";
import { LISANS_PAKETLERI, SINIRSIZ_BITIS } from "@/lib/lisans-katalogu";
import { ApiHatasi, al, gonder, guncelle, sil, tarihSaat } from "@/yonetim/api";
import { KodFormu, KodListesi, KurulumTablosu, type KodSatiri, type KurulumSatiri } from "@/yonetim/etkinlestirme";
import { DosyaYukle, LisansKapisi, LisansTablosu, TalepTablosu, modulAdi, musteriYolu, type LisansSatiri, type TalepSatiri } from "@/yonetim/lisans";
import { Alan, Dugme, HataKutusu, Kart, Onay, SayfaBasligi, Secim, Yukleniyor, hataMetni, useBildir, useOnayla, useSorgu, useVeri } from "@/yonetim/ui";

type Musteri = { id: string; unvan: string; yetkili: string | null; eposta: string | null; telefon: string | null; vergi_no: string | null; sehir: string | null; notlar: string | null; durum: string; basvuru_id: string | null; olusturma: string };
type Olay = { id: number; lisans_id: string | null; olay: string; kullanici_adi: string | null; zaman: string };
type Detay = { musteri: Musteri; lisanslar: LisansSatiri[]; talepler: TalepSatiri[]; olaylar: Olay[]; kodlar: KodSatiri[]; kurulumlar: KurulumSatiri[] };
type Form = { unvan: string; yetkili: string; eposta: string; telefon: string; vergiNo: string; sehir: string; notlar: string; durum: string };
const BOS: Form = { unvan: "", yetkili: "", eposta: "", telefon: "", vergiNo: "", sehir: "", notlar: "", durum: "aday" };
const GERI = { ad: "Lisanslar", yol: "/admin/lisanslar/" };
const bugun = () => new Date().toISOString().slice(0, 10);

export default function MusteriSayfasi() { return <LisansKapisi><Yonlendir /></LisansKapisi>; }

function Yonlendir() {
  const id = useSorgu("id"), basvuru = useSorgu("basvuru");
  if (id === undefined) return <Yukleniyor />;
  return id ? <Ayrinti id={id} /> : <Yeni basvuruId={basvuru ?? null} />;
}

function Yeni({ basvuruId }: { basvuruId: string | null }) {
  const [ilk, setIlk] = useState<Form | null>(basvuruId ? null : BOS), [hata, setHata] = useState<string | null>(null);
  useEffect(() => {
    if (!basvuruId) return;
    al<{ basvuru: { ad: string; sirket: string | null; eposta: string; telefon: string | null } }>(`basvurular/${encodeURIComponent(basvuruId)}`)
      .then(({ basvuru: b }) => setIlk({ ...BOS, unvan: b.sirket || b.ad, yetkili: b.ad, eposta: b.eposta, telefon: b.telefon ?? "" }), (e) => setHata(hataMetni(e)));
  }, [basvuruId]);
  return (
    <>
      <SayfaBasligi baslik="Yeni müşteri" geri={GERI} aciklama={basvuruId ? "Bilgiler başvurudan alındı; unvanı ve eksikleri kontrol edip kaydedin." : undefined} />
      {hata ? <HataKutusu metin={hata} /> : !ilk ? <Yukleniyor /> : (
        <Kart><MusteriFormu ilk={ilk} dugme="Müşteriyi kaydet" kaydet={async (f) => { const r = await gonder<{ id: string }>("lisans/musteriler", { ...f, basvuruId: basvuruId ?? undefined }); location.href = musteriYolu(r.id); }} /></Kart>
      )}
    </>
  );
}

function MusteriFormu({ ilk, dugme, kaydet }: { ilk: Form; dugme: string; kaydet: (f: Form) => Promise<void> }) {
  const [f, setF] = useState(ilk), [h, setH] = useState<Record<string, string>>({});
  const bildir = useBildir();
  const alan = (k: keyof Form) => ({ deger: f[k], degistir: (v: string) => setF({ ...f, [k]: v }), hata: h[k] });
  const gonderFormu = async () => { setH({}); try { await kaydet(f); } catch (e) { if (e instanceof ApiHatasi) setH(e.alanlar); bildir("hata", hataMetni(e)); } };
  return (
    <>
      <div className="yp-form">
        <Alan etiket="Unvan" zorunlu azami={200} {...alan("unvan")} />
        <Alan etiket="Yetkili kişi" azami={120} {...alan("yetkili")} />
        <Alan etiket="Telefon" tip="tel" azami={40} {...alan("telefon")} />
        <Alan etiket="E-posta" tip="email" azami={160} {...alan("eposta")} />
        <Alan etiket="Vergi no" azami={11} {...alan("vergiNo")} />
        <Alan etiket="Şehir" azami={60} {...alan("sehir")} />
        <Secim etiket="Durum" secenekler={[{ deger: "aday", ad: "Aday" }, { deger: "aktif", ad: "Aktif" }, { deger: "pasif", ad: "Pasif" }]} {...alan("durum")} />
        <Alan etiket="Notlar" genis cokSatir={3} azami={2000} {...alan("notlar")} />
      </div>
      <div className="ust-bosluk-4"><Dugme tur="birincil" onClick={gonderFormu} devreDisi={!f.unvan.trim()}>{dugme}</Dugme></div>
    </>
  );
}

function Ayrinti({ id }: { id: string }) {
  const { veri, hata, yenile } = useVeri<Detay>(`lisans/musteriler/${encodeURIComponent(id)}`);
  const [acik, setAcik] = useState<"talep" | "kod" | null>(null);
  const bildir = useBildir(), onayla = useOnayla();
  if (hata) return <><SayfaBasligi baslik="Müşteri" geri={GERI} /><HataKutusu metin={hata} /></>;
  if (!veri) return <Yukleniyor />;
  const m = veri.musteri;
  const kaldir = async () => {
    if (!(await onayla({ baslik: "Müşteriyi sil", metin: <p><strong>{m.unvan}</strong> kaydı kalıcı olarak silinir. Geri alınamaz.</p>, tehlike: true, onayMetni: "Kalıcı olarak sil", yazilacak: "SİL" }))) return;
    try { await sil(`lisans/musteriler/${m.id}`); location.href = GERI.yol; } catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <>
      <SayfaBasligi baslik={m.unvan} geri={GERI} aciklama={`Kayıt: ${tarihSaat(m.olusturma)}`} eylemler={<><DosyaYukle musteri={m} bitti={yenile} /><Dugme onClick={() => setAcik("talep")}>+ Lisans talebi</Dugme><Dugme tur="birincil" onClick={() => setAcik("kod")}>Etkinleştirme kodu üret</Dugme></>} />
      {acik === "kod" ? <KodFormu musteriId={m.id} lisanslar={veri.lisanslar.filter((l) => l.durum === "aktif")} kapat={() => setAcik(null)} olustu={yenile} /> : null}
      {acik === "talep" ? <TalepFormu musteri={m} lisanslar={veri.lisanslar.filter((l) => l.durum === "aktif")} kapat={() => setAcik(null)} olustu={() => { setAcik(null); yenile(); }} /> : null}
      <Kart baslik="Lisanslar"><LisansTablosu liste={veri.lisanslar} yenile={yenile} /></Kart>
      <Kart baslik="Talepler"><TalepTablosu liste={veri.talepler} yenile={yenile} /></Kart>
      <Kart baslik="Siteye bağlı programlar"><KurulumTablosu liste={veri.kurulumlar} yenile={yenile} /></Kart>
      <div className="yp-iki">
        <Kart baslik="Müşteri bilgileri">
          <MusteriFormu key={`${m.id}-${m.durum}`} dugme="Değişiklikleri kaydet" ilk={{ unvan: m.unvan, yetkili: m.yetkili ?? "", eposta: m.eposta ?? "", telefon: m.telefon ?? "", vergiNo: m.vergi_no ?? "", sehir: m.sehir ?? "", notlar: m.notlar ?? "", durum: m.durum }}
            kaydet={async (f) => { await guncelle(`lisans/musteriler/${m.id}`, f); bildir("basari", "Müşteri bilgileri kaydedildi."); yenile(); }} />
        </Kart>
        <aside>
          <Kart baslik="Etkinleştirme kodları"><KodListesi liste={veri.kodlar} yenile={yenile} /></Kart>
          <Kart baslik="Geçmiş"><ul className="yp-akis">{veri.olaylar.map((o) => <li key={o.id}><span>{o.olay}</span><span className="yp-soluk yp-kucuk">{o.kullanici_adi} · {tarihSaat(o.zaman)}</span></li>)}</ul></Kart>
          {m.basvuru_id ? <Kart baslik="Başvuru"><a href={`/admin/basvurular/detay/?id=${encodeURIComponent(m.basvuru_id)}`}>Bu müşterinin başvurusunu aç</a></Kart> : null}
          {!veri.lisanslar.length && !veri.talepler.length ? <Kart baslik="Kaydı sil"><p className="yp-soluk yp-kucuk">Lisansı ya da talebi olan müşteri silinmez, pasife alınır.</p><Dugme tur="tehlike" onClick={kaldir}>Müşteriyi sil</Dugme></Kart> : null}
        </aside>
      </div>
    </>
  );
}

function TalepFormu({ musteri, lisanslar, kapat, olustu }: { musteri: Musteri; lisanslar: LisansSatiri[]; kapat: () => void; olustu: () => void }) {
  const doldur = (l?: LisansSatiri) => ({
    firmaId: l?.firma_id ?? "", unvan: l?.unvan ?? musteri.unvan, paketKodu: l?.paket_kodu ?? "BASLANGIC", maxKullanici: String(l?.max_kullanici ?? LISANS_PAKETLERI.BASLANGIC!.kullaniciUstSiniri),
    ekModuller: l ? l.moduller.filter((k) => LISANS_PAKETLERI[l.paket_kodu]?.ekModuller.includes(k)) : [] as string[],
    baslangic: l?.baslangic ?? bugun(), omurBoyu: !l || l.bitis === SINIRSIZ_BITIS, bitis: l && l.bitis !== SINIRSIZ_BITIS ? l.bitis : "", guncellemeBitis: "", aciklama: "",
  });
  const [f, setF] = useState(() => doldur(lisanslar[0])), [secim, setSecim] = useState(lisanslar[0]?.firma_id ?? "");
  const bildir = useBildir(), paket = LISANS_PAKETLERI[f.paketKodu]!, mevcut = lisanslar.find((l) => l.firma_id === secim);
  const kaydet = async () => {
    try { await gonder("lisans/talepler", { ...f, musteriId: musteri.id, maxKullanici: Number(f.maxKullanici) }); bildir("basari", "Talep oluşturuldu. İmza dosyasını indirip Lisans Stüdyosu'nda imzalayın."); olustu(); }
    catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <Kart baslik={mevcut ? "Lisans değişikliği talebi" : "Yeni lisans talebi"}>
      <div className="yp-form">
        {lisanslar.length ? <Secim genis etiket="Hangi firma için" deger={secim} degistir={(v) => { setSecim(v); setF(doldur(lisanslar.find((l) => l.firma_id === v))); }}
          secenekler={[...lisanslar.map((l) => ({ deger: l.firma_id, ad: `${l.unvan} (${l.firma_id})` })), { deger: "", ad: "Başka bir firma" }]} /> : null}
        <Alan etiket="Firma no" zorunlu salt={Boolean(mevcut)} azami={80} yerTutucu="FRM-…" deger={f.firmaId} degistir={(v) => setF({ ...f, firmaId: v })} ipucu="Müşterinin ERP'sinden gelen talep dosyasında yazar. Dosya varsa “Dosya yükle” daha kolaydır." />
        <Alan etiket="Lisanstaki unvan" zorunlu azami={200} deger={f.unvan} degistir={(v) => setF({ ...f, unvan: v })} />
        <Secim etiket="Paket" deger={f.paketKodu} degistir={(v) => setF({ ...f, paketKodu: v, ekModuller: f.ekModuller.filter((k) => LISANS_PAKETLERI[v]!.ekModuller.includes(k)) })}
          secenekler={Object.entries(LISANS_PAKETLERI).map(([k, p]) => ({ deger: k, ad: `${p.ad} (en fazla ${p.kullaniciUstSiniri} kullanıcı)` }))} />
        <Alan etiket="Kullanıcı sayısı" tip="number" zorunlu deger={f.maxKullanici} degistir={(v) => setF({ ...f, maxKullanici: v })} />
        <div className="yp-alan yp-alan--genis"><span className="yp-soluk yp-kucuk">Ek modüller</span>
          {paket.ekModuller.length ? paket.ekModuller.map((k) => <Onay key={k} etiket={modulAdi(k)} deger={f.ekModuller.includes(k)} degistir={(v) => setF({ ...f, ekModuller: v ? [...f.ekModuller, k] : f.ekModuller.filter((x) => x !== k) })} />) : <p>{paket.ad} paketinde tüm modüller var.</p>}</div>
        <Alan etiket="Başlangıç" tip="date" zorunlu deger={f.baslangic} degistir={(v) => setF({ ...f, baslangic: v })} />
        <div className="yp-alan"><Onay etiket="Ömür boyu kullanım" ipucu="tek seferlik satış" deger={f.omurBoyu} degistir={(v) => setF({ ...f, omurBoyu: v })} /></div>
        {!f.omurBoyu ? <Alan etiket="Bitiş" tip="date" zorunlu deger={f.bitis} degistir={(v) => setF({ ...f, bitis: v })} /> : null}
        <Alan etiket="Ücretsiz güncelleme hakkının son günü" tip="date" deger={f.guncellemeBitis} degistir={(v) => setF({ ...f, guncellemeBitis: v })}
          ipucu={mevcut?.bitis === SINIRSIZ_BITIS ? "Boş bırakılırsa mevcut tarih korunur; kullanıcı ya da modül eklemek süreyi uzatmaz." : "Boş bırakılırsa ömür boyu satışta ilk 1 yıl yazılır."} />
        <Alan genis etiket="Açıklama" azami={500} deger={f.aciklama} degistir={(v) => setF({ ...f, aciklama: v })} />
      </div>
      <div className="yp-eylemler ust-bosluk-4"><Dugme tur="birincil" onClick={kaydet} devreDisi={!f.firmaId.trim() || !f.unvan.trim() || (!f.omurBoyu && !f.bitis)}>Talebi oluştur</Dugme><Dugme onClick={kapat}>Vazgeç</Dugme></div>
    </Kart>
  );
}
