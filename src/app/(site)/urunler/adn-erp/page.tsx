import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { Ekran } from "@/components/Ekran";
import { Sss } from "@/components/Sss";
import { CtaBant } from "@/components/CtaBant";
import { JsonLd } from "@/components/JsonLd";
import { KatalogBandi } from "@/components/KatalogBandi";
import { LansmanBandi } from "@/components/LansmanBandi";
import { Satirlar } from "@/components/Satirlar";
import { ERP_OZELLIKLER, ERP_SSS, MODULLER, PAKET_ACIKLAMA, type Paket } from "@/content/erp";
import { SEKTORLER } from "@/content/sektorler";
import { CTA } from "@/lib/site";
import { ldGrafi, sayfaMeta, softwareLd } from "@/lib/seo";

export const metadata = sayfaMeta({
  baslik: "ADN ERP — Çok Firmalı, Modüler ERP Programı",
  aciklama: "ADN ERP; muhasebe, cari, stok, satış, üretim, maliyet, şantiye, işe alım ve bordroyu tek veritabanında toplayan çok firmalı, modüler ERP programıdır.",
  yol: "/urunler/adn-erp/",
});

const PAKETLER: Paket[] = ["Başlangıç", "Profesyonel", "Kurumsal"];
const EKRANLAR = [
  { ad: "muhasebe", baslik: "Muhasebe", metin: "Satış, alış, tahsilat ve üretim kendi fişini üretir; borç ve alacağın eşitliği listede görünür." },
  { ad: "nakit-akisi", baslik: "Nakit akışı", metin: "Açık kalemlerin vadesinden 13 haftalık tahmin: hangi hafta ne girer, ne çıkar, elde ne kalır." },
  { ad: "uretim", baslik: "Üretim", metin: "Üretim emrinin planı, gerçekleşeni ve birim maliyeti; altında hangi malzemeden ne kadar tüketildiği." },
  { ad: "ise-alim", baslik: "İşe alım", metin: "Başvurudan teklife kadar her aday bir panoda. Değerlendirme puanı ve bekleme günü kartın üstünde." },
  { ad: "sgk-tesvik", baslik: "SGK teşvikleri", metin: "Çalışan bazında uygun teşvikler, eksik bilgiler ve kalan ay; neden uygun olmadığı da yazar." },
  { ad: "satin-alma", baslik: "Satın alma", metin: "Alış faturaları; vade, KDV, genel toplam ve onay durumuyla tek listede." },
] as const;

export default function AdnErp() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Ürünler", yol: "/urunler/" }, { ad: "ADN ERP", yol: "/urunler/adn-erp/" }]} />
      <SayfaBasi yol="/urunler/adn-erp/" etiket="Ürün" baslik="ADN ERP: işletmenin tamamı, tek veritabanında."
        giris={<p>Türkiye’deki işletmeler için geliştirilmiş, Windows üzerinde çalışan, çok firmalı ve modüler bir ERP. İhtiyacınız olan modülleri açarsınız; veriniz sizin sunucunuzda kalır.</p>}
        yan={<><p><strong>Platform:</strong> Windows masaüstü</p><p><strong>Veritabanı:</strong> PostgreSQL (sizin sunucunuzda)</p><p><strong>Modül:</strong> 26 lisanslanabilir</p></>}>
        <div className="dugmeler kap ust-bosluk-6" style={{ paddingInline: 0 }}>
          <Link className="dugme" href={CTA.demo.yol}>{CTA.demo.ad}</Link>
          <Link className="dugme dugme--ikincil dugme--oksuz" href="/urunler/adn-erp/moduller/">Tüm modüller</Link>
        </div>
      </SayfaBasi>

      <section className="kap" aria-label="Genel bakış ekranı"><Ekran ad="genel-bakis" oncelikli boyutlar="(max-width: 900px) 100vw, 1200px" aciklama="Genel Bakış: para durumu, bugün yapılacaklar ve önümüzdeki 8 haftanın nakdi" /></section>

      <section className="bolum kap" aria-labelledby="temel-b">
        <div className="bolum-bas"><div><p className="etiket">01 — Temel</p><h2 id="temel-b" className="baslik-2">Görünmeyen yerde sağlam.</h2></div><p>Bir ERP’nin değeri ekranlarından önce verisinin doğruluğundadır. Aşağıdakiler ürünün bugünkü sürümünde vardır.</p></div>
        <div className="ozellik-izgara">{ERP_OZELLIKLER.map((o) => <div key={o.baslik}><h3>{o.baslik}</h3><p>{o.metin}</p></div>)}</div>
      </section>

      <section className="bolum kemik" aria-labelledby="ekran-b">
        <div className="kap">
          <div className="bolum-bas"><div><p className="etiket">02 — Ekranlar</p><h2 id="ekran-b" className="baslik-2">Gerçek ekranlar, demo verisiyle.</h2></div><p>Aşağıdaki görüntüler uygulamanın kendisinden alınmıştır; içindeki firma, kişi ve tutarlar demo verisidir.</p></div>
          <div className="ekran-satirlari">{EKRANLAR.map((e) => <div key={e.ad}><div><h3 className="baslik-3">{e.baslik}</h3><p>{e.metin}</p></div><Ekran ad={e.ad} boyutlar="(max-width: 900px) 100vw, 860px" /></div>)}</div>
        </div>
      </section>

      <section className="bolum kap" aria-labelledby="paket-b">
        <div className="bolum-bas"><div><p className="etiket">03 — Paketler</p><h2 id="paket-b" className="baslik-2">Üç paket, açılıp kapanan modüller.</h2></div><p>Fiyat; paket, kullanıcı sayısı ve kurulum/aktarım kapsamına göre teklifle belirlenir.</p></div>
        <div className="paketler">
          {PAKETLER.map((p) => (
            <div key={p}>
              <h3>{p}</h3>
              <p>{PAKET_ACIKLAMA[p]}</p>
              <p className="kucuk">{MODULLER.filter((m) => m.paketler.includes(p)).length} modül</p>
            </div>
          ))}
        </div>
        <p className="ust-bosluk-5"><Link className="ok-baglanti" href="/urunler/adn-erp/moduller/">Modül modül karşılaştırma ve durumlar</Link></p>
      </section>

      <KatalogBandi />

      <LansmanBandi />

      <section className="bolum kemik" aria-labelledby="sektor-b">
        <div className="kap iki-sutun">
          <div><p className="etiket">04 — Sektörler</p><h2 id="sektor-b" className="baslik-2">Sektörünüzün akışıyla.</h2></div>
          <Satirlar ogeler={SEKTORLER.map((s) => ({ ad: s.ad, yol: `/sektorler/${s.slug}/`, aciklama: s.ozet }))} />
        </div>
      </section>

      <section className="bolum kap" aria-labelledby="sss-b">
        <div className="iki-sutun"><div><p className="etiket">05 — Sorular</p><h2 id="sss-b" className="baslik-2">Sık sorulanlar</h2></div><Sss sorular={ERP_SSS} /></div>
      </section>

      <CtaBant baslik="ADN ERP'yi kendi akışınız üzerinde görün." metin="Demo verisiyle, sektörünüzdeki tipik bir gün üzerinden canlı gösterim yaparız. Gerçek verinizi paylaşmanız gerekmez." birincil={CTA.demo} ikincil={{ ad: "Modülleri inceleyin", yol: "/urunler/adn-erp/moduller/" }} />
      <JsonLd veri={ldGrafi(softwareLd())} />
    </>
  );
}
