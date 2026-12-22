"use client";
// Sayfa düzenleyici: taslak kaydı → önizleme → yayınla. Yayınlanan içerik siteye "Siteyi güncelle" ile aktarılır.
// Serbest HTML/betik alanı yoktur; içerik yapılandırılmış bloklardan oluşur.
import { useCallback, useEffect, useState } from "react";
import type { SayfaIcerigi } from "@/lib/icerik-tipleri";
import { IcerikBloklari } from "@/components/IcerikBloklari";
import { ApiHatasi, al, gonder, guncelle, sil, tarihSaat } from "@/yonetim/api";
import { IzinGerekli, yayinDegisti } from "@/yonetim/Kabuk";
import { BlokDuzenleyici, MedyaSecici, SeoFormu, SurumGecmisi, medyaCozucu, useMedya, type Revizyon } from "@/yonetim/bilesenler";
import { Alan, BilgiKutusu, Dugme, HataKutusu, Kart, Onay, Rozet, SayfaBasligi, Sekmeler, Yukleniyor, hataMetni, useAyrilmaUyarisi, useBildir, useOnayla, useSorgu } from "@/yonetim/ui";

type Sayfa = { id: string; tur: "sistem" | "ozel"; yol: string; baslik: string; durum: string; menude: number; sira: number; taslak: SayfaIcerigi; yayindaki: SayfaIcerigi | null; yayin_tarihi: string | null; guncelleme: string; guncelleyen: string | null; silindi: string | null; surum: string };
type Form = { baslik: string; yol: string; menude: boolean; sira: number; icerik: SayfaIcerigi };

export default function SayfaDuzenle() {
  return <IzinGerekli izin="icerik"><Duzenleyici /></IzinGerekli>;
}

function Duzenleyici() {
  const id = useSorgu("id");
  const [s, setS] = useState<Sayfa | null>(null);
  const [rev, setRev] = useState<Revizyon[]>([]);
  const [f, setF] = useState<Form | null>(null);
  const [kirli, setKirli] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [alanlar, setAlanlar] = useState<Record<string, string>>({});
  const [sekme, setSekme] = useState<"icerik" | "seo" | "onizleme" | "gecmis">("icerik");
  const [silHedef, setSilHedef] = useState("/");
  const bildir = useBildir(), onayla = useOnayla();
  const { liste: medya } = useMedya();
  useAyrilmaUyarisi(kirli);

  // Durum yalnız yanıt geldikten sonra (söz zinciri içinde) güncellenir.
  const yukle = useCallback((kimlik: string) => al<{ sayfa: Sayfa; revizyonlar: Revizyon[] }>(`sayfalar/${encodeURIComponent(kimlik)}`).then((r) => {
    setS(r.sayfa); setRev(r.revizyonlar);
    setF({ baslik: r.sayfa.baslik, yol: r.sayfa.yol, menude: Boolean(r.sayfa.menude), sira: r.sayfa.sira, icerik: r.sayfa.taslak });
    setKirli(false); setAlanlar({});
  }, (e) => setHata(hataMetni(e))), []);
  useEffect(() => { if (id) yukle(id); }, [id, yukle]);

  const degis = (p: Partial<Form>) => { setF((x) => (x ? { ...x, ...p } : x)); setKirli(true); };
  const icerik = (p: Partial<SayfaIcerigi>) => degis({ icerik: { ...f!.icerik, ...p } });

  const kaydet = async (sessiz = false): Promise<boolean> => {
    if (!s || !f) return false;
    setAlanlar({});
    try {
      await guncelle(`sayfalar/${s.id}`, { surum: s.surum, baslik: f.baslik, yol: s.tur === "ozel" ? f.yol : undefined, menude: f.menude, sira: Number(f.sira) || 0, icerik: f.icerik });
      if (!sessiz) bildir("basari", "Taslak kaydedildi.");
      await yukle(s.id);
      return true;
    } catch (e) {
      if (e instanceof ApiHatasi && Object.keys(e.alanlar).length) setAlanlar(e.alanlar);
      bildir("hata", hataMetni(e));
      return false;
    }
  };
  const yayinla = async () => {
    if (!s) return;
    if (kirli && !(await kaydet(true))) return;
    if (!(await onayla({ baslik: "Yayınla", metin: <p>Taslak, <code>{f?.yol}</code> adresinde yayınlanacak içerik olarak işaretlenecek. Siteye aktarmak için ardından “Siteyi güncelle”yi kullanın.</p>, onayMetni: "Yayınla" }))) return;
    try { await gonder(`sayfalar/${s.id}/yayinla`); bildir("basari", "Yayınlandı. Siteye aktarmak için “Siteyi güncelle”."); yayinDegisti(); await yukle(s.id); }
    catch (e) { bildir("hata", hataMetni(e)); }
  };
  const kaldir = async () => {
    if (!s || !(await onayla({ baslik: "Yayından kaldır", metin: <p>Sayfa, site bir sonraki güncellemede yayından kalkar (adres 404 döner). Yönlendirme isterseniz silme ya da SEO → Yönlendirmeler’i kullanın.</p>, onayMetni: "Yayından kaldır" }))) return;
    try { await gonder(`sayfalar/${s.id}/yayindan-kaldir`); bildir("basari", "Yayından kaldırıldı."); yayinDegisti(); await yukle(s.id); }
    catch (e) { bildir("hata", hataMetni(e)); }
  };
  const copeTasi = async () => {
    if (!s || !(await onayla({ baslik: "Çöp kutusuna taşı", metin: <p>Sayfa çöp kutusuna taşınır; oradan geri yüklenebilir.{s.durum === "yayinda" ? <> Yayındaki adres <code>{s.yol}</code>, <code>{silHedef}</code> adresine kalıcı (301) yönlendirilir.</> : null}</p>, tehlike: true, onayMetni: "Taşı" }))) return;
    try { await sil(`sayfalar/${s.id}?yonlendir=${encodeURIComponent(silHedef)}`); setKirli(false); bildir("basari", "Sayfa çöp kutusuna taşındı."); yayinDegisti(); location.href = "/admin/sayfalar/"; }
    catch (e) { bildir("hata", hataMetni(e)); }
  };

  if (id === null || hata) return <><SayfaBasligi baslik="Sayfa" geri={{ ad: "Sayfalar", yol: "/admin/sayfalar/" }} /><HataKutusu metin={hata ?? "Sayfa kimliği eksik."} /></>;
  if (!s || !f || !id) return <Yukleniyor />;
  const sistem = s.tur === "sistem";
  const yayindakiFarkli = s.yayindaki ? JSON.stringify(s.yayindaki) !== JSON.stringify(s.taslak) : true;

  return (
    <>
      <SayfaBasligi baslik={f.baslik || "Adsız sayfa"} geri={{ ad: "Sayfalar", yol: "/admin/sayfalar/" }}
        aciklama={<><Rozet durum={s.durum} /> <code>{s.yol}</code>{sistem ? " · sistem sayfası" : ""} · son kayıt {tarihSaat(s.guncelleme)} ({s.guncelleyen})</>}
        eylemler={s.durum === "yayinda" ? <a className="yp-dugme yp-dugme--kucuk" href={s.yol} target="_blank" rel="noopener">Sitede gör ↗</a> : undefined} />
      {s.silindi ? <BilgiKutusu tur="uyari">Bu sayfa çöp kutusunda. Düzenlemek için Sayfalar → Çöp kutusu’ndan geri yükleyin.</BilgiKutusu> : null}
      {sistem ? <BilgiKutusu>Sistem sayfasının ana içeriği sitenin kodundadır. Buradan <strong>başlık alanını</strong> (etiket, başlık, giriş metni), sayfanın sonuna eklenecek <strong>ek içerik bloklarını</strong> ve <strong>SEO</strong> alanlarını yönetirsiniz. Boş bırakılan alanlarda koddaki metin kullanılır.</BilgiKutusu> : null}
      <Sekmeler secili={sekme} degistir={setSekme} sekmeler={[{ id: "icerik", ad: "İçerik" }, { id: "seo", ad: "SEO" }, { id: "onizleme", ad: "Önizleme" }, { id: "gecmis", ad: `Sürüm geçmişi (${rev.length})` }]} />

      <div className="yp-iki">
        <div>
          {sekme === "icerik" ? (
            <>
              <Kart baslik="Sayfa bilgileri">
                <div className="yp-form">
                  <Alan etiket="Sayfa adı (panelde ve menüde)" deger={f.baslik} degistir={(v) => degis({ baslik: v })} zorunlu azami={160} hata={alanlar.baslik} />
                  <Alan etiket="Adres" deger={f.yol} degistir={(v) => degis({ yol: v })} salt={sistem} azami={200} hata={alanlar.yol} ipucu={sistem ? "Sistem sayfasının adresi değiştirilemez." : "Yayındaki adres değişirse eski adres otomatik 301 ile yeni adrese yönlendirilir."} />
                  <Onay etiket="Üst menüde göster" deger={f.menude} degistir={(v) => degis({ menude: v })} />
                  <Alan etiket="Menü sırası" tip="number" deger={f.sira} degistir={(v) => degis({ sira: Number(v) })} ipucu="Küçük sayı önce gelir." />
                </div>
              </Kart>
              <Kart baslik="Başlık alanı (hero)">
                <div className="yp-form">
                  <Alan etiket="Üst etiket" deger={f.icerik.hero.etiket} degistir={(v) => icerik({ hero: { ...f.icerik.hero, etiket: v || undefined } })} azami={60} hata={alanlar["hero.etiket"]} />
                  <Alan etiket="Başlık (H1)" deger={f.icerik.hero.baslik} degistir={(v) => icerik({ hero: { ...f.icerik.hero, baslik: v || undefined } })} azami={160} yerTutucu={sistem ? "Boşsa koddaki başlık" : f.baslik} hata={alanlar["hero.baslik"]} />
                  <Alan genis etiket="Giriş metni" cokSatir={3} deger={f.icerik.hero.aciklama} degistir={(v) => icerik({ hero: { ...f.icerik.hero, aciklama: v || undefined } })} azami={600} hata={alanlar["hero.aciklama"]} />
                  <MedyaSecici etiket="Kapak görseli" deger={f.icerik.kapakGorsel} degistir={(v) => icerik({ kapakGorsel: v })} ipucu="Başlık alanının altında gösterilir; sosyal paylaşımda da kullanılır." />
                </div>
              </Kart>
              <Kart baslik={sistem ? "Ek içerik blokları (sayfanın sonuna)" : "İçerik blokları"}>
                <BlokDuzenleyici bloklar={f.icerik.bloklar} degistir={(b) => icerik({ bloklar: b })} hatalar={alanlar} />
              </Kart>
            </>
          ) : sekme === "seo" ? (
            <Kart baslik="Arama motoru ve sosyal paylaşım">
              <SeoFormu seo={f.icerik.seo} degistir={(seo) => icerik({ seo })} varsayilanBaslik={f.icerik.hero.baslik || f.baslik} varsayilanAciklama={f.icerik.hero.aciklama} yol={f.yol} />
            </Kart>
          ) : sekme === "onizleme" ? (
            <div className="yp-onizleme">
              <p className="yp-soluk yp-kucuk">Taslak önizlemesi (kaydedilmemiş değişiklikler dahil). Sitedeki yazı tipi ve düzen yayında birebir uygulanır.</p>
              {f.icerik.hero.etiket ? <p className="etiket">{f.icerik.hero.etiket}</p> : null}
              <h1 className="baslik-2">{f.icerik.hero.baslik || f.baslik}</h1>
              {f.icerik.hero.aciklama ? <p className="giris ust-bosluk-4">{f.icerik.hero.aciklama}</p> : null}
              {sistem ? <p className="yp-uyari yp-uyari--bilgi ust-bosluk-5">… sayfanın koddaki içeriği …</p> : null}
              <div className="ek-bloklar ust-bosluk-5"><IcerikBloklari bloklar={f.icerik.bloklar} medyaCoz={medyaCozucu(medya)} onek="onizleme" /></div>
            </div>
          ) : (
            <Kart baslik="Sürüm geçmişi"><SurumGecmisi tur="sayfa" id={s.id} revizyonlar={rev} geriAlindi={() => yukle(s.id)} /></Kart>
          )}
        </div>

        <aside>
          <Kart baslik="Yayın">
            <dl className="yp-tanim">
              <dt>Durum</dt><dd><Rozet durum={s.durum} /></dd>
              <dt>İlk yayın</dt><dd>{tarihSaat(s.yayin_tarihi)}</dd>
              <dt>Taslak</dt><dd>{kirli ? "Kaydedilmemiş değişiklik var" : s.durum === "yayinda" && yayindakiFarkli ? "Yayındakinden farklı" : "Kayıtlı"}</dd>
            </dl>
            {!s.silindi ? (
              <div className="yp-eylemler" style={{ marginTop: "1rem" }}>
                <Dugme tur="birincil" onClick={yayinla}>{s.durum === "yayinda" ? "Değişiklikleri yayınla" : "Yayınla"}</Dugme>
                {s.durum === "yayinda" && !sistem ? <Dugme onClick={kaldir}>Yayından kaldır</Dugme> : null}
              </div>
            ) : null}
          </Kart>
          {!sistem && !s.silindi ? (
            <Kart baslik="Sil">
              {s.durum === "yayinda" ? <Alan etiket="Silinince yönlendirilecek adres" deger={silHedef} degistir={setSilHedef} azami={300} ipucu="Ziyaretçiler ve arama motorları 301 ile buraya gider." /> : null}
              <div style={{ marginTop: "0.75rem" }}><Dugme tur="tehlike" onClick={copeTasi}>Çöp kutusuna taşı</Dugme></div>
            </Kart>
          ) : null}
        </aside>
      </div>

      {!s.silindi ? (
        <div className="yp-kaydet-cubugu">
          <span className="yp-soluk">{kirli ? "Kaydedilmemiş değişiklikler var." : "Tüm değişiklikler kaydedildi."}</span>
          <Dugme onClick={() => yukle(s.id)} devreDisi={!kirli}>Vazgeç</Dugme>
          <Dugme tur="birincil" onClick={() => kaydet()} devreDisi={!kirli}>Taslağı kaydet</Dugme>
        </div>
      ) : null}
    </>
  );
}
