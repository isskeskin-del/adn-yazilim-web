import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { KatalogBandi } from "@/components/KatalogBandi";
import { Kosullar } from "@/components/LansmanBandi";
import { Sss } from "@/components/Sss";
import { TalepFormu } from "@/components/TalepFormu";
import { MODULLER, PAKET_ACIKLAMA, type Paket } from "@/content/erp";
import { AYRI, DAHIL, FIYAT_SSS, FIYAT_YOLU } from "@/content/fiyat";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "ERP Programı Fiyatı: Tek Seferlik Lisans", aciklama: "ADN ERP fiyat teklifi: tek seferlik satın alma, ömür boyu kullanım. Lansmana özel, paketinizin kapsamındaki 1 yıllık güncelleme ve geliştirme ücretsiz.", yol: FIYAT_YOLU });

const PAKETLER: Paket[] = ["Başlangıç", "Profesyonel", "Kurumsal"];

export default function FiyatTeklifi() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Fiyat ve teklif", yol: FIYAT_YOLU }]} />
      <SayfaBasi yol={FIYAT_YOLU} etiket="Fiyat ve teklif" baslik="ERP’nizi bir kez alın, ömür boyu kullanın."
        giris={<p>ADN ERP abonelikle değil, tek seferlik lisansla satılır. Neyin fiyata dahil olduğunu, neyin ayrıca fiyatlandığını satın almadan önce yazılı olarak görürsünüz.</p>}>
        <div className="dugmeler ust-bosluk-6"><a className="dugme" href="#teklif-formu">Fiyat teklifi alın</a><Link className="dugme dugme--ikincil dugme--oksuz" href="/adn-erp-demo/">Önce demoyu görün</Link></div>
      </SayfaBasi>
      <section className="kap bolum--siki" aria-labelledby="kosul-b" style={{ paddingTop: 0 }}><h2 id="kosul-b" className="ekran-okuyucu">Satış koşulları</h2><Kosullar /></section>
      <section className="bolum kemik" aria-labelledby="dahil-b">
        <div className="kap">
          <h2 id="dahil-b" className="baslik-2 alt-bosluk-7">Fiyata ne dahil, ne değil?</h2>
          <div className="iki-liste"><div><h3>Lansman lisansına dahil</h3><ul>{DAHIL.map((x) => <li key={x}>{x}</li>)}</ul></div><div><h3>İsterseniz ayrıca fiyatlanır</h3><ul>{AYRI.map((x) => <li key={x}>{x}</li>)}</ul></div></div>
          <p className="kucuk ust-bosluk-6">Kurulum, eğitim ve destek kapsamı işletmenize göre değişir ve teklifinizde ayrı satır olarak yazılır.</p>
        </div>
      </section>
      <section className="kap bolum" aria-labelledby="paket-b">
        <div className="bolum-bas"><div><p className="etiket">Paketler</p><h2 id="paket-b" className="baslik-2">Size uygun paketi seçin.</h2></div><p>Kararsızsanız formda “Henüz emin değilim” deyin; iş akışınıza göre birlikte belirleriz. <Link href="/urunler/adn-erp/moduller/">Modül modül karşılaştırma</Link></p></div>
        <div className="paketler">{PAKETLER.map((p) => <div key={p}><h3>{p}</h3><p>{PAKET_ACIKLAMA[p]}</p><p className="kucuk">{MODULLER.filter((m) => m.paketler.includes(p)).length} modül</p></div>)}</div>
      </section>
      <KatalogBandi />
      <section className="kap bolum--siki" id="teklif-formu" aria-labelledby="form-b">
        <h2 id="form-b" className="baslik-2 alt-bosluk-7">Fiyat teklifi isteyin</h2>
        <div className="form-duzen">
          <TalepFormu tur="teklif" />
          <aside className="form-duzen__yan" aria-label="Teklif süreci">
            <h2>Sonra ne olur?</h2>
            <ol><li>İhtiyacınızı netleştirmek için size döneriz.</li><li>İsterseniz programı demo verisiyle canlı gösteririz.</li><li>Paket, kullanıcı sayısı ve ek hizmetleri ayrı satırlarda gösteren yazılı teklif göndeririz.</li></ol>
            <h2>Yükümlülük yok</h2><p>Teklif ve ön görüşme ücretsizdir, satın alma taahhüdü doğurmaz.</p>
          </aside>
        </div>
      </section>
      <section className="kap bolum" aria-labelledby="sss-b"><div className="iki-sutun"><div><p className="etiket">Sorular</p><h2 id="sss-b" className="baslik-2">Satın almadan önce</h2></div><Sss sorular={FIYAT_SSS} /></div></section>
    </>
  );
}
