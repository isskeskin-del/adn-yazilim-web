"use client";
import { useState } from "react";
import { LISANS_PAKETLERI, SINIRSIZ_BITIS } from "@/lib/lisans-katalogu";
import { gonder, sil, tarih, tarihSaat } from "./api";
import { bitisMetni, modulAdi, musteriYolu, paketAdi, type LisansSatiri } from "./lisans";
import { Alan, BilgiKutusu, Bos, Dugme, HataKutusu, Kart, Onay, Rozet, Secim, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "./ui";

export type KodSatiri = { id: string; ipucu: string; tur: string; firma_id: string | null; paket_kodu: string | null; max_kullanici: number | null; bitis: string | null; deneme: number | null; aciklama: string | null; olusturan: string; olusturma: string; son_kullanma: string; kullanildi: string | null; iptal: string | null };
export type KurulumSatiri = { id: string; musteri_id: string; musteri_unvan: string; firma_id: string; unvan: string; surum: string; kullanici_sayisi: number; yuklu_lisans_id: string | null; ilk: string; son: string; lisans_id: string | null; max_kullanici: number | null; bilgisayar_sayisi: number; sunucu_sayisi: number; uyari: "kopya" | "bilgisayar" | null };

type Sure = "omur" | "deneme" | "tarih";
/** Müşterinin ERP'ye yazacağı tek kullanımlık kod. Kod yalnız bir kez gösterilir. */
export function KodFormu({ musteriId, lisanslar, kapat, olustu }: { musteriId: string; lisanslar: LisansSatiri[]; kapat: () => void; olustu: () => void }) {
  const [f, setF] = useState({ firmaId: lisanslar[0]?.firma_id ?? "", paketKodu: "BASLANGIC", ekModuller: [] as string[], maxKullanici: String(LISANS_PAKETLERI.BASLANGIC!.kullaniciUstSiniri), sure: "omur" as Sure, bitis: "", aciklama: "" });
  const [kod, setKod] = useState<{ kod: string; sonKullanma: string } | null>(null);
  const bildir = useBildir(), paket = LISANS_PAKETLERI[f.paketKodu]!, baglanti = Boolean(f.firmaId);
  const uret = async () => {
    try { setKod(await gonder(`lisans/musteriler/${musteriId}/kodlar`, { ...f, omurBoyu: f.sure === "omur", deneme: f.sure === "deneme", bitis: f.sure === "tarih" ? f.bitis : "", tur: baglanti ? "baglanti" : "yeni", maxKullanici: Number(f.maxKullanici) })); olustu(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const metni = kod ? `ADN ERP etkinleştirme kodunuz: ${kod.kod}\nProgramda Firma > Lisans Yönetimi > Kodla Etkinleştir ekranına yazın. Kod tek kullanımlıktır, son gün: ${tarih(kod.sonKullanma)}.` : "";
  const kopyala = async () => { try { await navigator.clipboard.writeText(metni); bildir("basari", "Müşteriye gönderilecek metin kopyalandı."); } catch { bildir("hata", "Kopyalanamadı; elle seçip kopyalayın."); } };
  if (kod) return (
    <Kart baslik="Etkinleştirme kodu hazır">
      <BilgiKutusu tur="uyari">Kod bir daha gösterilmez. Şimdi kopyalayıp müşteriye iletin.</BilgiKutusu>
      <pre className="yp-kod" style={{ whiteSpace: "pre-wrap" }}>{metni}</pre>
      <div className="yp-eylemler ust-bosluk-4"><Dugme tur="birincil" onClick={kopyala}>Metni kopyala</Dugme><Dugme onClick={kapat}>Tamam</Dugme></div>
    </Kart>
  );
  return (
    <Kart baslik="Etkinleştirme kodu üret">
      <div className="yp-form">
        {lisanslar.length ? <Secim genis etiket="Ne için" deger={f.firmaId} degistir={(firmaId) => setF({ ...f, firmaId })}
          secenekler={[...lisanslar.map((l) => ({ deger: l.firma_id, ad: `Mevcut lisansı programa bağla: ${l.unvan} (${l.firma_id})` })), { deger: "", ad: "Yeni bir firma için lisans" }]} /> : null}
        {!baglanti ? (
          <>
            <Secim etiket="Paket" deger={f.paketKodu} degistir={(v) => setF({ ...f, paketKodu: v, ekModuller: f.ekModuller.filter((k) => LISANS_PAKETLERI[v]!.ekModuller.includes(k)) })}
              secenekler={Object.entries(LISANS_PAKETLERI).map(([k, p]) => ({ deger: k, ad: `${p.ad} (en fazla ${p.kullaniciUstSiniri} kullanıcı)` }))} />
            <Alan etiket="Kullanıcı sayısı" tip="number" zorunlu deger={f.maxKullanici} degistir={(maxKullanici) => setF({ ...f, maxKullanici })} />
            <div className="yp-alan yp-alan--genis"><span className="yp-soluk yp-kucuk">Ek modüller</span>
              {paket.ekModuller.length ? paket.ekModuller.map((k) => <Onay key={k} etiket={modulAdi(k)} deger={f.ekModuller.includes(k)} degistir={(v) => setF({ ...f, ekModuller: v ? [...f.ekModuller, k] : f.ekModuller.filter((x) => x !== k) })} />) : <p>{paket.ad} paketinde tüm modüller var.</p>}</div>
            <Secim etiket="Kullanım süresi" deger={f.sure} degistir={(v) => setF({ ...f, sure: v as Sure })}
              secenekler={[{ deger: "omur", ad: "Ömür boyu (satış)" }, { deger: "deneme", ad: "30 günlük deneme" }, { deger: "tarih", ad: "Belirli bir tarihe kadar" }]} />
            <p className="yp-soluk yp-kucuk yp-alan--genis">{f.sure === "deneme" ? "30 gün, müşteri kodu programa yazdığı gün başlar. Satın alırsa aynı veriyle devam eder." : f.sure === "omur" ? "Tek seferlik satış. İlk yılın güncelleme hakkı, kodun programa yazıldığı gün başlar." : "Lisans seçtiğiniz günün sonunda biter."}</p>
            {f.sure === "tarih" ? <Alan etiket="Bitiş" tip="date" zorunlu deger={f.bitis} degistir={(bitis) => setF({ ...f, bitis })} /> : null}
            <Alan genis etiket="Açıklama" azami={300} deger={f.aciklama} degistir={(aciklama) => setF({ ...f, aciklama })} />
          </>
        ) : <p className="yp-alan--genis">Program yeniden kurulduysa ya da lisans dosyayla yüklenmişse kullanılır. Yeni talep açılmaz; program mevcut lisansı indirir.</p>}
      </div>
      <div className="yp-eylemler ust-bosluk-4"><Dugme tur="birincil" onClick={uret} devreDisi={!baglanti && f.sure === "tarih" && !f.bitis}>Kodu üret</Dugme><Dugme onClick={kapat}>Vazgeç</Dugme></div>
    </Kart>
  );
}

export function KodListesi({ liste, yenile }: { liste: KodSatiri[]; yenile: () => void }) {
  const bildir = useBildir(), onayla = useOnayla(), simdi = new Date().toISOString();
  const iptal = async (k: KodSatiri) => {
    if (!(await onayla({ baslik: "Kodu iptal et", tehlike: true, onayMetni: "Kodu iptal et", metin: <p>…{k.ipucu} ile biten kod kullanılamaz olur.</p> }))) return;
    try { await gonder(`lisans/kodlar/${k.id}/iptal`); bildir("basari", "Kod iptal edildi."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  if (!liste.length) return <Bos>Henüz kod üretilmedi.</Bos>;
  return (
    <ul className="yp-akis">{liste.map((k) => {
      const acik = !k.kullanildi && !k.iptal && k.son_kullanma > simdi;
      return (
        <li key={k.id}>
          <span><strong>…{k.ipucu}</strong> · {k.tur === "baglanti" ? `Bağlantı kodu, ${k.firma_id}` : `${paketAdi(k.paket_kodu!)}, ${k.max_kullanici} kullanıcı, ${k.deneme ? `${k.deneme} günlük deneme` : k.bitis === SINIRSIZ_BITIS ? "ömür boyu" : `${bitisMetni(k.bitis!)} tarihine kadar`}`}{" "}
            <Rozet durum={acik ? "yeni" : k.kullanildi ? "yayinda" : "arsiv"} metin={acik ? "Açık" : k.kullanildi ? "Kullanıldı" : k.iptal ? "İptal" : "Süresi doldu"} /></span>
          <span className="yp-soluk yp-kucuk">{k.olusturan} · {k.kullanildi ? `kullanıldı ${tarihSaat(k.kullanildi)}` : `son gün ${tarih(k.son_kullanma)}`}{k.aciklama ? ` · ${k.aciklama}` : ""}</span>
          {acik ? <span><Dugme kucuk tur="hayalet" onClick={() => iptal(k)}>Kodu iptal et</Dugme></span> : null}
        </li>
      );
    })}</ul>
  );
}

export function KurulumTablosu({ liste, yenile, musteriGoster }: { liste: KurulumSatiri[]; yenile: () => void; musteriGoster?: boolean }) {
  const bildir = useBildir(), onayla = useOnayla();
  const kaldir = async (k: KurulumSatiri) => {
    if (!(await onayla({ baslik: "Bağlantıyı kaldır", tehlike: true, onayMetni: "Kaldır", metin: <p><strong>{k.unvan}</strong> programı artık siteden lisans alamaz. Yüklü lisansı çalışmaya devam eder. Yeniden bağlamak için yeni kod gerekir.</p> }))) return;
    try { await sil(`lisans/kurulumlar/${k.id}`); bildir("basari", "Bağlantı kaldırıldı."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  if (!liste.length) return <Bos>Siteye bağlı program yok.</Bos>;
  return (
    <div className="yp-tablo-sar"><table className="yp-tablo yp-tablo--yigin">
      <thead><tr><th>{musteriGoster ? "Müşteri" : "Firma"}</th><th>Program</th><th>Bilgisayar</th><th>Son görülme</th><th></th></tr></thead>
      <tbody>{liste.map((k) => (
        <tr key={k.id}>
          <td data-baslik="Müşteri"><div>{musteriGoster ? <a href={musteriYolu(k.musteri_id)}>{k.musteri_unvan}</a> : k.unvan}<br /><span className="yp-soluk yp-kucuk">{k.firma_id}</span></div></td>
          <td data-baslik="Program"><div>Sürüm {k.surum}<br /><span className="yp-soluk yp-kucuk">{k.kullanici_sayisi} kullanıcı{k.max_kullanici ? ` / ${k.max_kullanici}` : ""} · {!k.lisans_id ? "lisans bekliyor" : k.yuklu_lisans_id === k.lisans_id ? "lisans yüklü" : "lisans henüz yüklenmedi"}</span></div></td>
          <td data-baslik="Bilgisayar"><div>{k.bilgisayar_sayisi || "—"}{k.uyari ? <><br /><Rozet durum="basarisiz" metin={k.uyari === "kopya" ? `Veritabanı ${k.sunucu_sayisi} bilgisayarda` : "Lisanstan çok bilgisayar"} /></> : null}</div></td>
          <td data-baslik="Son görülme" className="yp-kucuk"><div>{tarihSaat(k.son)}</div></td>
          <td className="yp-sag"><Dugme kucuk tur="hayalet" onClick={() => kaldir(k)}>Bağlantıyı kaldır</Dugme></td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

export function KurulumListesi({ yenile }: { yenile: () => void }) {
  const { veri, hata } = useVeri<{ kurulumlar: KurulumSatiri[]; gun: number }>("lisans/kurulumlar");
  if (hata) return <HataKutusu metin={hata} />;
  if (!veri) return <Yukleniyor />;
  return <><KurulumTablosu liste={veri.kurulumlar} yenile={yenile} musteriGoster />
    <p className="yp-soluk yp-kucuk ust-bosluk-4">Bilgisayar sayısı son {veri.gun} günü kapsar. “Veritabanı 2 bilgisayarda” uyarısı kopyalama ya da sunucu değişikliği olabilir; program kendiliğinden kilitlenmez, müşteriyi arayıp sorun.</p></>;
}
