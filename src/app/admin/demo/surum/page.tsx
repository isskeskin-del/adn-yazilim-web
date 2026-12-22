"use client";
// Demo sürümü: bilgiler, dosya yükleme (SHA-256 tarayıcıda), doğrulama, yayınlama, güncel yapma, arşivleme, geri alma.
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiHatasi, al, boyut, gonder, guncelle, sil, tarih, tarihSaat } from "@/yonetim/api";
import { IzinGerekli, yayinDegisti } from "@/yonetim/Kabuk";
import { MarkdownAlani } from "@/yonetim/bilesenler";
import { dogrula, dosyaOzeti, parcaliYukle } from "@/yonetim/demo-yukle";
import type { DemoSurum } from "@/yonetim/sabitler";
import { Alan, BilgiKutusu, Dugme, HataKutusu, Kart, Onay, Rozet, SayfaBasligi, Yukleniyor, hataMetni, useAyrilmaUyarisi, useBildir, useOnayla, useSorgu } from "@/yonetim/ui";

export default function Surum() { return <IzinGerekli izin="demo"><Icerik /></IzinGerekli>; }

type Islem = { ad: string; oran: number } | null;

function Icerik() {
  const [s, setS] = useState<DemoSurum | null>(null), [sunucuDogrulama, setSunucuDogrulama] = useState(false), [hata, setHata] = useState<string | null>(null);
  const [f, setF] = useState({ surum: "", surumTarihi: "", aciklama: "", degisiklikNotlari: "" }), [kirli, setKirli] = useState(false), [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const [islem, setIslem] = useState<Islem>(null);
  const [guncelYap, setGuncelYap] = useState(true);
  const iptalRef = useRef<AbortController | null>(null);
  const bildir = useBildir(), onayla = useOnayla();
  useAyrilmaUyarisi(kirli || Boolean(islem));

  const id = useSorgu("id");
  const yukle = useCallback(() => (id ? al<{ surum: DemoSurum; sunucuDogrulama: boolean }>(`demo/${encodeURIComponent(id)}`).then((r) => {
    setS(r.surum); setSunucuDogrulama(r.sunucuDogrulama);
    setF({ surum: r.surum.surum, surumTarihi: r.surum.surum_tarihi, aciklama: r.surum.aciklama ?? "", degisiklikNotlari: r.surum.degisiklik_notlari ?? "" });
    setKirli(false);
  }, (e) => setHata(hataMetni(e))) : Promise.resolve()), [id]);
  useEffect(() => { yukle(); }, [yukle]);

  if (id === null || hata) return <><SayfaBasligi baslik="Demo sürümü" geri={{ ad: "Demo sürümleri", yol: "/admin/demo/" }} /><HataKutusu metin={hata ?? "Sürüm kimliği eksik."} /></>;
  if (!s) return <Yukleniyor />;
  const yayinlanmis = s.durum === "yayinda" || s.durum === "arsiv";

  const bilgiKaydet = async () => {
    setAlanlar({});
    try { await guncelle(`demo/${s.id}`, f); bildir("basari", "Sürüm bilgileri kaydedildi."); if (s.durum === "yayinda") yayinDegisti(); yukle(); }
    catch (e) { if (e instanceof ApiHatasi) setAlanlar(e.alanlar); bildir("hata", hataMetni(e)); }
  };

  const dosyaSec = async (dosya: File | undefined) => {
    if (!dosya) return;
    if (!/\.(exe|msi|zip|7z)$/i.test(dosya.name)) { bildir("hata", "Kurulum dosyası .exe, .msi, .zip ya da .7z olmalı."); return; }
    if (s.dosya_adi && !(await onayla({ baslik: "Dosyayı değiştir", metin: <p>Mevcut dosya ({s.dosya_adi}) silinip yenisi yüklenecek.</p>, onayMetni: "Değiştir" }))) return;
    const iptal = new AbortController(); iptalRef.current = iptal;
    try {
      setIslem({ ad: "SHA-256 hesaplanıyor", oran: 0 });
      const sha = await dosyaOzeti(dosya, (o) => setIslem({ ad: "SHA-256 hesaplanıyor", oran: o }), iptal.signal);
      setIslem({ ad: "Yükleniyor", oran: 0 });
      await parcaliYukle(s.id, dosya, sha, (o) => setIslem({ ad: "Yükleniyor", oran: o }), iptal.signal);
      bildir("basari", "Dosya yüklendi. Şimdi doğrulayın.");
      await yukle();
      await dogrulaCalistir();
    } catch (e) {
      if ((e as Error).name === "AbortError") { await sil(`demo/${s.id}/yukleme`).catch(() => undefined); bildir("bilgi", "Yükleme iptal edildi."); }
      else bildir("hata", hataMetni(e));
      yukle();
    } finally { setIslem(null); iptalRef.current = null; }
  };

  async function dogrulaCalistir() {
    const iptal = new AbortController(); iptalRef.current = iptal;
    try {
      setIslem({ ad: sunucuDogrulama ? "Sunucuda doğrulanıyor" : "Depodan geri indirilip doğrulanıyor", oran: 0 });
      const r = await dogrula(s!.id, sunucuDogrulama, (o) => setIslem({ ad: "Depodan geri indirilip doğrulanıyor", oran: o }), iptal.signal);
      bildir("basari", `SHA-256 doğrulandı (${r.yontem === "sunucu" ? "sunucu" : "geri indirme"}).`);
    } catch (e) { if ((e as Error).name !== "AbortError") bildir("hata", hataMetni(e)); }
    finally { setIslem(null); iptalRef.current = null; yukle(); }
  }

  const eylem = async (yol: string, govde: unknown, mesaj: string, onay?: { baslik: string; metin: React.ReactNode; tehlike?: boolean; onayMetni: string }) => {
    if (onay && !(await onayla(onay))) return;
    try { await gonder(`demo/${s.id}/${yol}`, govde); bildir("basari", mesaj); yayinDegisti(); yukle(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const surumSil = async () => {
    if (!(await onayla({ baslik: "Sürümü sil", metin: <p>{s.surum} sürümü ve yüklenmiş dosyası silinecek.</p>, tehlike: true, onayMetni: "Sil", yazilacak: s.surum }))) return;
    try { await sil(`demo/${s.id}`); location.href = "/admin/demo/"; } catch (e) { bildir("hata", hataMetni(e)); }
  };

  const adim = (tamam: boolean, simdi: boolean) => (tamam ? "tamam" : simdi ? "simdi" : undefined);
  const yuklendi = ["yuklendi", "dogrulandi", "yayinda", "arsiv"].includes(s.durum);
  const dogrulandi = ["dogrulandi", "yayinda", "arsiv"].includes(s.durum);

  return (
    <>
      <SayfaBasligi baslik={`ADN ERP ${s.surum}`} geri={{ ad: "Demo sürümleri", yol: "/admin/demo/" }}
        aciklama={<><Rozet durum={s.durum} />{s.guncel ? <> <Rozet durum="x" metin="Sitede güncel sürüm" /></> : null} · {tarih(s.surum_tarihi)} · {s.indirme_sayisi} indirme</>} />
      <div className="yp-iki">
        <div>
          <Kart baslik="Yayın adımları">
            <ol className="yp-adimlar">
              <li data-durum={adim(true, false)}>Sürüm oluşturuldu</li>
              <li data-durum={adim(yuklendi, s.durum === "taslak" || s.durum === "yukleniyor")}>Kurulum dosyası yüklendi</li>
              <li data-durum={adim(dogrulandi, s.durum === "yuklendi")}>SHA-256 doğrulandı</li>
              <li data-durum={adim(yayinlanmis, s.durum === "dogrulandi")}>Yayınlandı</li>
            </ol>
          </Kart>

          <Kart baslik="Kurulum dosyası">
            {islem ? (
              <div>
                <p>{islem.ad}… %{Math.round(islem.oran * 100)}</p>
                <div className="yp-ilerleme" role="progressbar" aria-valuenow={Math.round(islem.oran * 100)} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${islem.oran * 100}%` }} /></div>
                <p className="yp-soluk yp-kucuk ust-bosluk-3">Bu sekmeyi kapatmayın.</p>
                <Dugme kucuk onClick={() => iptalRef.current?.abort()}>İptal</Dugme>
              </div>
            ) : (
              <>
                <dl className="yp-tanim">
                  <dt>Dosya</dt><dd>{s.dosya_adi ? `${s.dosya_adi} (${boyut(s.boyut)})` : <span className="yp-soluk">Yüklenmedi</span>}</dd>
                  <dt>SHA-256 (yüklenen)</dt><dd>{s.sha256_beyan ? <code>{s.sha256_beyan}</code> : "—"}</dd>
                  <dt>Doğrulama</dt><dd>{s.dogrulama_zamani ? <>{s.sha256_dogrulanan === s.sha256_beyan ? <Rozet durum="x" metin="Eşleşti" /> : <Rozet durum="basarisiz" metin="Uyuşmadı" />} · {s.dogrulama_yontemi === "sunucu" ? "sunucuda" : "depodan geri indirilerek"} · {tarihSaat(s.dogrulama_zamani)}</> : "Yapılmadı"}</dd>
                </dl>
                {s.durum === "yukleniyor" ? <BilgiKutusu tur="uyari">Yarım kalmış bir yükleme var. Dosyayı yeniden seçin ya da <button type="button" className="yp-baglanti-dugme" onClick={async () => { await sil(`demo/${s.id}/yukleme`).catch(() => undefined); yukle(); }}>yüklemeyi iptal edin</button>.</BilgiKutusu> : null}
                <div className="yp-eylemler ust-bosluk-4">
                  {!yayinlanmis ? <label className="yp-dugme yp-dugme--birincil">{s.dosya_adi ? "Dosyayı değiştir" : "Kurulum dosyası seç"}<input type="file" hidden accept=".exe,.msi,.zip,.7z" onChange={(e) => { dosyaSec(e.target.files?.[0]); e.target.value = ""; }} /></label> : null}
                  {s.durum === "yuklendi" || s.durum === "dogrulandi" ? <Dugme onClick={dogrulaCalistir}>{s.durum === "dogrulandi" ? "Yeniden doğrula" : "SHA-256 doğrula"}</Dugme> : null}
                </div>
                <p className="yp-soluk yp-kucuk ust-bosluk-4">En fazla 4 GiB. Özet tarayıcıda hesaplanır, dosya 20 MB’lık parçalarla yüklenir. {sunucuDogrulama ? "Doğrulama sunucuda yapılır." : "Doğrulama için dosya depodan geri indirilip yeniden özetlenir (ücretsiz planda sunucu büyük dosyayı özetleyemez)."}</p>
              </>
            )}
          </Kart>

          <Kart baslik="Sürüm bilgileri">
            <div className="yp-form">
              <Alan etiket="Sürüm numarası" deger={f.surum} degistir={(v) => { setF({ ...f, surum: v }); setKirli(true); }} salt={yayinlanmis} azami={40} hata={alanlar.surum} ipucu={yayinlanmis ? "Yayınlanmış sürümün numarası değiştirilemez." : undefined} />
              <Alan etiket="Sürüm tarihi" tip="date" deger={f.surumTarihi} degistir={(v) => { setF({ ...f, surumTarihi: v }); setKirli(true); }} hata={alanlar.surumTarihi} />
              <Alan genis etiket="Kısa açıklama" cokSatir={2} deger={f.aciklama} degistir={(v) => { setF({ ...f, aciklama: v }); setKirli(true); }} azami={600} />
              <MarkdownAlani etiket="Değişiklik notları (changelog)" deger={f.degisiklikNotlari} degistir={(v) => { setF({ ...f, degisiklikNotlari: v }); setKirli(true); }} satir={10} hata={alanlar.degisiklikNotlari} />
            </div>
            <div className="yp-eylemler ust-bosluk-4"><Dugme tur="birincil" onClick={bilgiKaydet} devreDisi={!kirli}>Kaydet</Dugme><Dugme onClick={yukle} devreDisi={!kirli}>Vazgeç</Dugme></div>
          </Kart>
        </div>

        <aside>
          <Kart baslik="Yayın">
            {s.durum === "dogrulandi" ? (
              <>
                <Onay etiket="Sitede güncel sürüm olarak göster" deger={guncelYap} degistir={setGuncelYap} />
                <div className="ust-bosluk-4"><Dugme tur="birincil" onClick={() => eylem("yayinla", { guncel: guncelYap }, "Sürüm yayınlandı.", { baslik: "Yayınla", metin: <p>{s.surum} indirilebilir olur{guncelYap ? " ve sitede güncel sürüm olarak gösterilir" : ""}. Sitede görünmesi için ardından “Siteyi güncelle”.</p>, onayMetni: "Yayınla" })}>Yayınla</Dugme></div>
              </>
            ) : s.durum === "yayinda" ? (
              <div className="yp-eylemler">
                {!s.guncel ? <Dugme tur="birincil" onClick={() => eylem("guncel", {}, "Güncel sürüm değiştirildi.")}>Güncel sürüm yap</Dugme> : null}
                <Dugme onClick={() => eylem("arsivle", {}, "Sürüm arşivlendi.", { baslik: "Arşivle", metin: <p>{s.surum} indirilemez hâle gelir.{s.guncel ? " Bu sürüm güncel olduğu için sitede güncel sürüm kalmaz; önce başka bir sürümü güncel yapmanız önerilir." : ""} Dosya silinmez; geri alınabilir.</p>, onayMetni: "Arşivle", tehlike: Boolean(s.guncel) })}>Arşivle</Dugme>
              </div>
            ) : s.durum === "arsiv" ? (
              <>
                <p className="yp-soluk yp-kucuk">Arşivdeki sürüm indirilemez. Geri alarak yeniden yayınlayabilirsiniz (ör. yeni sürümde sorun çıkarsa).</p>
                <div className="yp-eylemler">
                  <Dugme tur="birincil" onClick={() => eylem("geri-al", { guncel: true }, "Sürüm geri alındı ve güncel yapıldı.", { baslik: "Geri al", metin: <p>{s.surum} yeniden yayınlanır ve sitede güncel sürüm olur.</p>, onayMetni: "Geri al" })}>Geri al ve güncel yap</Dugme>
                  <Dugme onClick={() => eylem("geri-al", { guncel: false }, "Sürüm geri alındı.")}>Yalnız geri al</Dugme>
                </div>
              </>
            ) : <p className="yp-soluk">Yayınlamak için önce dosyayı yükleyip SHA-256’yı doğrulayın.</p>}
            {s.yayin_tarihi ? <p className="yp-soluk yp-kucuk ust-bosluk-4">İlk yayın: {tarihSaat(s.yayin_tarihi)}</p> : null}
          </Kart>
          {s.durum === "yayinda" ? (
            <Kart baslik="İndirme bağlantısı">
              <p className="yp-soluk yp-kucuk">Sitede herkese açık indirme bağlantısı yoktur. {s.guncel ? "Bu güncel sürüm," : "Güncel sürüm,"} demo talep formunu dolduran kişiye verilen kişiye özel, süreli bağlantıyla indirilir. Bağlantılar başvuru ekranından görülür, üretilir ve iptal edilir.</p>
              <p className="yp-soluk yp-kucuk">Dosya sunucu üzerinden akar; depolama anahtarı ya da kalıcı depolama adresi paylaşılmaz.</p>
            </Kart>
          ) : null}
          {!s.yayin_tarihi && !yayinlanmis ? <Kart baslik="Sil"><Dugme tur="tehlike" onClick={surumSil}>Sürümü sil</Dugme></Kart> : null}
        </aside>
      </div>
    </>
  );
}
