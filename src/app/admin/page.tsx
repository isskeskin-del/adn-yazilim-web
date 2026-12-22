"use client";
// Genel bakış: yalnız veritabanında gerçekten olan sayılar. Trafik/performans verisi panelde üretilmez; dış araçlara bağlantı verilir.
import { tarih, tarihSaat } from "@/yonetim/api";
import { izinli, useBen, YayinDugmesi } from "@/yonetim/Kabuk";
import { HataKutusu, Kart, SayfaBasligi, Yukleniyor, useVeri } from "@/yonetim/ui";
import { Simge, type SimgeAdi } from "@/yonetim/simgeler";
import { islemAdi } from "@/yonetim/sabitler";

type Ozet = {
  sayfalar: { yayinda: number; taslak: number; cop: number } | null;
  makaleler: { yayinda: number; taslak: number } | null;
  sonDegisiklikler: { zaman: string; ayrinti: string }[];
  bekleyenDegisiklik: number;
  basvurular: { iletisim: number; demo: number; yeni: number; bildirim_hatasi: number } | null;
  guncelDemo: { surum: string; surum_tarihi: string; indirme_sayisi: number; yayin_tarihi: string } | null;
  sonIslemler: { zaman: string; kullanici_adi: string; islem: string; hedef_tur: string }[] | null;
  analitik: { cloudflare: string; searchConsole: string; pageSpeed: string };
};

const SayacKart = ({ sayi, etiket, ad, yol, simge }: { sayi: number | string; etiket: string; ad: string; yol: string; simge: SimgeAdi }) => (
  <a className="yp-sayac-kart" href={yol}>
    <span className="yp-sayac-kart__ust"><span>{etiket}</span><span className="yp-sayac-kart__simge"><Simge ad={simge} /></span></span>
    <strong>{sayi}</strong>
    <span>{ad}</span>
  </a>
);

export default function GenelBakis() {
  const ben = useBen();
  const { veri: o, hata } = useVeri<Ozet>("ozet");
  if (hata) return <HataKutusu metin={hata} />;
  if (!o) return <Yukleniyor />;
  const n = (x: number | null | undefined) => x ?? 0;
  return (
    <>
      <SayfaBasligi baslik={`Merhaba${ben?.ad ? `, ${ben.ad.split(" ")[0]}` : ""}`} aciklama="Sitenin içerik, başvuru ve demo durumu." />
      {o.bekleyenDegisiklik > 0 && izinli(ben, "yayin") ? (
        <div className="yp-uyari yp-uyari--bilgi yp-uyari--eylemli">
          <span><strong>{o.bekleyenDegisiklik}</strong> yayınlanmış değişiklik siteye henüz aktarılmadı.</span>
          <YayinDugmesi buyuk />
        </div>
      ) : null}
      {o.basvurular && o.basvurular.bildirim_hatasi > 0 ? <div className="yp-uyari yp-uyari--uyari"><strong>{o.basvurular.bildirim_hatasi}</strong> başvurunun e-posta bildirimi gönderilemedi (başvurular kayıtlı). <a href="/admin/basvurular/">Başvurulara git</a></div> : null}

      <div className="yp-izgara yp-izgara--sayac">
        <SayacKart etiket="Sayfalar" simge="sayfa" sayi={n(o.sayfalar?.yayinda)} ad={`yayında · ${n(o.sayfalar?.taslak)} taslak`} yol="/admin/sayfalar/" />
        <SayacKart etiket="Kaynak Merkezi" simge="makale" sayi={n(o.makaleler?.yayinda)} ad={`yayında makale · ${n(o.makaleler?.taslak)} taslak`} yol="/admin/makaleler/" />
        {o.basvurular ? <SayacKart etiket="Açık başvurular" simge="basvuru" sayi={n(o.basvurular.iletisim)} ad={`iletişim ve proje · ${n(o.basvurular.yeni)} yeni`} yol="/admin/basvurular/?durum=acik" /> : null}
        {o.basvurular ? <SayacKart etiket="Demo talepleri" simge="basvuru" sayi={n(o.basvurular.demo)} ad="açık talep" yol="/admin/basvurular/?durum=acik&kategori=demo" /> : null}
        {izinli(ben, "demo") ? <SayacKart etiket="ADN ERP demo" simge="demo" sayi={o.guncelDemo?.surum ?? "—"} ad={o.guncelDemo ? `${tarih(o.guncelDemo.surum_tarihi)} · ${o.guncelDemo.indirme_sayisi} indirme` : "yayında sürüm yok"} yol="/admin/demo/" /> : null}
      </div>

      <div className="yp-iki">
        <div>
          <Kart baslik="Son içerik değişiklikleri">
            {o.sonDegisiklikler.length ? (
              <ul className="yp-akis">{o.sonDegisiklikler.map((d, i) => <li key={i}><span>{d.ayrinti}</span><span className="yp-soluk yp-kucuk">{tarihSaat(d.zaman)}</span></li>)}</ul>
            ) : <p className="yp-soluk">Henüz değişiklik yok.</p>}
          </Kart>
          {o.sonIslemler ? (
            <Kart baslik="Son yönetim işlemleri" eylem={<a href="/admin/denetim/" className="yp-kucuk">Tümü</a>}>
              {o.sonIslemler.length ? (
                <ul className="yp-akis">{o.sonIslemler.map((d, i) => <li key={i}><span><strong>{d.kullanici_adi || "Sistem"}</strong> <span className="yp-soluk">·</span> {islemAdi(d.islem)}</span><span className="yp-soluk yp-kucuk">{tarihSaat(d.zaman)}</span></li>)}</ul>
              ) : <p className="yp-soluk">Kayıt yok.</p>}
            </Kart>
          ) : null}
        </div>
        <Kart baslik="Trafik ve performans" eylem={<Simge ad="analitik" />}>
          <p className="yp-soluk yp-kucuk">Ziyaretçi, arama ve hız verileri bu panelde üretilmez; ilgili araçlarda görüntülenir.</p>
          <ul className="yp-akis">
            <li><a href={o.analitik.cloudflare} target="_blank" rel="noopener noreferrer">Cloudflare Web Analytics<Simge ad="dis" boyut={14} /></a><span className="yp-soluk yp-kucuk">Ziyaret ve sayfa görüntüleme (çerezsiz)</span></li>
            <li><a href={o.analitik.searchConsole} target="_blank" rel="noopener noreferrer">Google Search Console<Simge ad="dis" boyut={14} /></a><span className="yp-soluk yp-kucuk">Arama görünürlüğü; doğrulama kodu SEO ayarlarından girilir</span></li>
            <li><a href={o.analitik.pageSpeed} target="_blank" rel="noopener noreferrer">PageSpeed Insights<Simge ad="dis" boyut={14} /></a><span className="yp-soluk yp-kucuk">Sayfa hızı ve Core Web Vitals ölçümü</span></li>
          </ul>
        </Kart>
      </div>
    </>
  );
}
