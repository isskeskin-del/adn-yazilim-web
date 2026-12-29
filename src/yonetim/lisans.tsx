"use client";
// Lisanslar bölümünün ortak parçaları: tablo, talep listesi, dosya yükleme, iki adımlı doğrulama kapısı.
import { useRef, type ReactNode } from "react";
import { LISANS_MODULLERI, LISANS_PAKETLERI, SINIRSIZ_BITIS } from "@/lib/lisans-katalogu";
import { gonder, indir, tarih, tarihSaat } from "./api";
import { IzinGerekli, useBen } from "./Kabuk";
import { BilgiKutusu, Bos, Dugme, Rozet, SayfaBasligi, hataMetni, useBildir, useOnayla } from "./ui";

export type LisansSatiri = { id: string; musteri_id: string; musteri_unvan?: string; firma_id: string; unvan: string; tur: string; paket_kodu: string; moduller: string[]; max_kullanici: number; baslangic: string; bitis: string; guncelleme_bitis: string | null; imza_zamani: string; durum: string; iptal_nedeni: string | null };
export type TalepSatiri = Omit<LisansSatiri, "imza_zamani" | "iptal_nedeni"> & { lisans_id: string; deneme: number | null; kaynak: string; aciklama: string | null; olusturan: string | null; olusturma: string };

export const musteriYolu = (id: string) => `/admin/lisanslar/musteri/?id=${encodeURIComponent(id)}`;
export const paketAdi = (kod: string) => LISANS_PAKETLERI[kod]?.ad ?? kod;
export const modulAdi = (kod: string) => LISANS_MODULLERI[kod]?.ad ?? kod;
export const bitisMetni = (b: string) => (b === SINIRSIZ_BITIS ? "Ömür boyu" : tarih(b));
const ekModuller = (l: { paket_kodu: string; moduller: string[] }) => l.moduller.filter((m) => LISANS_PAKETLERI[l.paket_kodu]?.ekModuller.includes(m));
const gunKaldi = (t: string) => Math.round((Date.parse(t) - Date.parse(new Date().toISOString().slice(0, 10))) / 86_400_000);

/** Bölüm yalnız iki adımlı doğrulaması açık hesaba gösterilir (asıl denetim sunucuda). */
export function LisansKapisi({ children }: { children: ReactNode }) {
  const ben = useBen();
  return (
    <IzinGerekli izin="lisans">
      {ben?.ikiAdim ? children : (
        <><SayfaBasligi baslik="Lisanslar" />
          <BilgiKutusu tur="uyari">Bu bölüm müşteri bilgilerini içerir. Açmak için önce hesabınızda iki adımlı doğrulamayı kurun: <a href="/admin/hesabim/">Hesabım ekranına git</a>.</BilgiKutusu></>
      )}
    </IzinGerekli>
  );
}

function Sure({ gun, ad }: { gun: string; ad: string }) {
  const k = gunKaldi(gun);
  return <>{tarih(gun)}{k < 0 ? <> <Rozet durum="arsiv" metin={`${ad} bitti`} /></> : k <= 30 ? <> <Rozet durum="inceleniyor" metin={k === 0 ? "Son gün" : `${k} gün kaldı`} /></> : null}</>;
}
const PaketHucresi = ({ l }: { l: { paket_kodu: string; moduller: string[]; max_kullanici: number } }) => {
  const ek = ekModuller(l);
  return <>{paketAdi(l.paket_kodu)}<br /><span className="yp-soluk yp-kucuk">{l.max_kullanici} kullanıcı{ek.length ? ` · + ${ek.map(modulAdi).join(", ")}` : ""}</span></>;
};

export function LisansTablosu({ liste, yenile, musteriGoster }: { liste: LisansSatiri[]; yenile: () => void; musteriGoster?: boolean }) {
  const bildir = useBildir(), onayla = useOnayla();
  if (!liste.length) return <Bos>Bu listede lisans yok.</Bos>;
  const dosya = async (id: string) => { try { await indir(`lisans/lisanslar/${id}/dosya`, `lisans-${id}.json`); } catch (e) { bildir("hata", hataMetni(e)); } };
  const iptal = async (l: LisansSatiri) => {
    const neden = { deger: "" };
    if (!(await onayla({ baslik: "Lisansı iptal et", tehlike: true, onayMetni: "İptal et", yazilacak: "İPTAL", metin: (
      <><p><strong>{l.unvan}</strong> lisansı panelde iptal edilmiş olarak işaretlenir. Program bununla hemen durmaz: iptal listesini Lisans Stüdyosu’nda imzalayıp gönderince, siteye bağlı program en geç bir hafta içinde salt okunura döner. Siteye bağlı olmayan program etkilenmez.</p>
        <label className="yp-alan">Neden<input maxLength={300} onChange={(e) => { neden.deger = e.target.value; }} /></label></>
    ) }))) return;
    try { await gonder(`lisans/lisanslar/${l.id}/iptal`, { neden: neden.deger }); bildir("basari", "Lisans iptal edildi."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <div className="yp-tablo-sar"><table className="yp-tablo yp-tablo--yigin">
      <thead><tr><th>{musteriGoster ? "Müşteri" : "Firma"}</th><th>Paket</th><th>Kullanım süresi</th><th>Ücretsiz güncelleme</th><th></th></tr></thead>
      <tbody>{liste.map((l) => (
        <tr key={l.id}>
          <td data-baslik="Müşteri"><div>{musteriGoster ? <a href={musteriYolu(l.musteri_id)}>{l.musteri_unvan}</a> : l.unvan}<br /><span className="yp-soluk yp-kucuk">{l.firma_id}</span></div></td>
          <td data-baslik="Paket"><div><PaketHucresi l={l} />{l.tur === "DENEME" ? <> <Rozet durum="x" metin="Deneme" /></> : null}</div></td>
          <td data-baslik="Kullanım süresi"><div>{l.bitis === SINIRSIZ_BITIS ? "Ömür boyu" : l.durum === "aktif" ? <Sure gun={l.bitis} ad="Süre" /> : tarih(l.bitis)}<br /><span className="yp-soluk yp-kucuk">{tarih(l.baslangic)} tarihinden beri</span></div></td>
          <td data-baslik="Güncelleme"><div>{!l.guncelleme_bitis ? "Sınır yok" : l.durum === "aktif" ? <Sure gun={l.guncelleme_bitis} ad="Hak" /> : tarih(l.guncelleme_bitis)}</div></td>
          <td className="yp-sag"><div className="yp-eylemler" style={{ justifyContent: "flex-end" }}>
            {l.durum !== "aktif" ? <span title={l.iptal_nedeni ?? undefined}><Rozet durum="arsiv" metin={l.durum === "iptal" ? "İptal" : "Yenisi var"} /></span> : null}
            <Dugme kucuk onClick={() => dosya(l.id)}>Dosyayı indir</Dugme>
            {l.durum === "aktif" ? <Dugme kucuk tur="hayalet" onClick={() => iptal(l)}>İptal et</Dugme> : null}
          </div></td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

export function TalepTablosu({ liste, yenile, musteriGoster }: { liste: TalepSatiri[]; yenile: () => void; musteriGoster?: boolean }) {
  const bildir = useBildir(), onayla = useOnayla();
  if (!liste.length) return <Bos>Bekleyen talep yok.</Bos>;
  const dosya = async (id: string) => { try { await indir(`lisans/talepler/${id}/dosya`, `lisans-talebi-${id}.json`); bildir("bilgi", "Dosyayı Lisans Stüdyosu'nda imzalayın, imzalı dosyayı buraya yükleyin."); } catch (e) { bildir("hata", hataMetni(e)); } };
  const iptal = async (t: TalepSatiri) => {
    if (!(await onayla({ baslik: "Talebi iptal et", metin: <p>{t.unvan} için bekleyen talep kapatılır. İmzalanmış olsa bile bu talebin lisansı panele kaydedilemez.</p>, tehlike: true, onayMetni: "Talebi iptal et" }))) return;
    try { await gonder(`lisans/talepler/${t.id}/iptal`); bildir("basari", "Talep iptal edildi."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <div className="yp-tablo-sar"><table className="yp-tablo yp-tablo--yigin">
      <thead><tr><th>{musteriGoster ? "Müşteri" : "Firma"}</th><th>Talep</th><th>Paket</th><th>Süre</th><th></th></tr></thead>
      <tbody>{liste.map((t) => (
        <tr key={t.id}>
          <td data-baslik="Müşteri"><div>{musteriGoster ? <a href={musteriYolu(t.musteri_id)}>{t.musteri_unvan}</a> : t.unvan}<br /><span className="yp-soluk yp-kucuk">{t.firma_id}</span></div></td>
          <td data-baslik="Talep"><div>{t.tur} <Rozet durum={t.durum === "bekliyor" ? "inceleniyor" : t.durum === "iptal" ? "arsiv" : t.durum} metin={t.durum === "bekliyor" ? "İmza bekliyor" : t.durum === "iptal" ? "İptal" : undefined} /><br />
            <span className="yp-soluk yp-kucuk">{t.kaynak === "dosya" ? "ERP dosyası" : "Panelden"} · {tarihSaat(t.olusturma)}{t.aciklama ? ` · ${t.aciklama}` : ""}</span></div></td>
          <td data-baslik="Paket"><div><PaketHucresi l={t} />{t.deneme ? <> <Rozet durum="x" metin="Deneme" /></> : null}</div></td>
          <td data-baslik="Süre"><div>{bitisMetni(t.bitis)}<br /><span className="yp-soluk yp-kucuk">{t.guncelleme_bitis ? `Güncelleme: ${tarih(t.guncelleme_bitis)}` : ""}</span></div></td>
          <td className="yp-sag">{t.durum === "bekliyor" ? <div className="yp-eylemler" style={{ justifyContent: "flex-end" }}><Dugme kucuk tur="birincil" onClick={() => dosya(t.id)}>İmza dosyasını indir</Dugme><Dugme kucuk tur="hayalet" onClick={() => iptal(t)}>İptal et</Dugme></div> : null}</td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

/** Tek düğme: ERP'den gelen talep dosyasını da Stüdyo'dan çıkan imzalı lisansı da tanır; kaydetmeden önce ne olduğunu gösterir. */
export function DosyaYukle({ musteri, bitti }: { musteri?: { id: string; unvan: string }; bitti: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const bildir = useBildir(), onayla = useOnayla();
  const sec = async (dosya: File | undefined) => {
    if (ref.current) ref.current.value = "";
    if (!dosya) return;
    try {
      if (dosya.size > 64 * 1024) throw new Error("Bu dosya bir lisans ya da talep dosyası için çok büyük.");
      const metin = await dosya.text();
      let d: Record<string, unknown>;
      try { d = JSON.parse(metin.replace(/^\uFEFF/, "")); } catch { throw new Error("Dosya okunamadı. ERP'nin talep dosyasını ya da Stüdyo'nun imzalı lisans dosyasını seçin."); }
      const imzali = Boolean(d?.imza), y = (imzali ? d.yuk : d) as Record<string, unknown> | undefined;
      if (!y?.lisans_id) throw new Error("Bu dosya bir lisans ya da lisans talebi değil.");
      const ok = await onayla({ baslik: imzali ? "İmzalı lisansı kaydet" : "Lisans talebini ekle", onayMetni: "Kaydet", metin: (
        <><dl className="yp-tanim"><dt>Dosyadaki unvan</dt><dd>{String(y.musteri ?? "—")}</dd><dt>Firma no</dt><dd>{String(y.firma_id ?? "—")}</dd><dt>Paket</dt><dd>{paketAdi(String(y.paket_kodu))}, {String(y.max_kullanici)} kullanıcı</dd><dt>Süre</dt><dd>{bitisMetni(String(y.bitis))}</dd></dl>
          {musteri ? <p style={{ marginTop: "1rem" }}><strong>{musteri.unvan}</strong> müşterisine kaydedilecek.</p> : null}</>
      ) });
      if (!ok) return;
      const r = await gonder<{ musteriId: string; talepTamamlandi?: boolean }>(imzali ? "lisans/lisanslar" : "lisans/talep-dosyasi", { dosya: metin, musteriId: musteri?.id });
      bildir("basari", !imzali ? "Talep eklendi." : r.talepTamamlandi ? "İmza doğrulandı, lisans kaydedildi ve talep tamamlandı." : "İmza doğrulandı, lisans kaydedildi.");
      bitti();
    } catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <>
      <input ref={ref} type="file" accept=".json,application/json" hidden aria-label="Lisans dosyası" onChange={(e) => sec(e.target.files?.[0])} />
      <Dugme onClick={() => ref.current?.click()}>Dosya yükle</Dugme>
    </>
  );
}
