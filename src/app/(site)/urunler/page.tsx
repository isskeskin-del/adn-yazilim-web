import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { Ekran } from "@/components/Ekran";
import { Satirlar } from "@/components/Satirlar";
import { CtaBant } from "@/components/CtaBant";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Yazılım Ürünlerimiz: ADN ERP", aciklama: "ADN Yazılım ürünleri: muhasebe, stok, üretim ve proje takibini tek veritabanında toplayan çok firmalı, modüler masaüstü ERP programı ADN ERP.", yol: "/urunler/" });

export default function Urunler() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Ürünler", yol: "/urunler/" }]} />
      <SayfaBasi yol="/urunler/" etiket="Ürünler" baslik="Kendi ürünümüzü geliştiriyor, her gün kullanılır hâlde tutuyoruz."
        giris={<p>Bugün tek bir ürünümüz var ve onu derinlemesine geliştiriyoruz: ADN ERP. Hizmet projelerimizdeki deneyim ürüne, üründeki mühendislik standardı hizmet projelerine taşınır.</p>} />
      <section className="bolum--siki kap" aria-labelledby="erp-b">
        <div className="erp-bant__ust">
          <div>
            <p className="etiket">Amiral gemisi</p>
            <h2 id="erp-b" className="baslik-2">ADN ERP</h2>
            <p className="giris ust-bosluk-5">Muhasebeden üretime, şantiyeden insan kaynaklarına 25 lisanslanabilir modül; her firmanın verisi veritabanı düzeyinde ayrılır.</p>
            <div className="ust-bosluk-6">
              <Satirlar ogeler={[
                { ad: "Ürüne genel bakış", yol: "/urunler/adn-erp/" },
                { ad: "Modüller ve durumları", yol: "/urunler/adn-erp/moduller/" },
                { ad: "Sektörel çözümler", yol: "/urunler/adn-erp/sektorel-cozumler/" },
                { ad: "Demo nasıl işler?", yol: "/urunler/adn-erp/demo/" },
              ]} />
            </div>
          </div>
          <Ekran ad="genel-bakis" boyutlar="(max-width: 900px) 100vw, 55vw" />
        </div>
      </section>
      <CtaBant baslik="ADN ERP'yi kendi akışınız üzerinde görün." birincil={{ ad: "Demo talep edin", yol: "/adn-erp-demo/" }} ikincil={{ ad: "Özel yazılım mı gerekiyor?", yol: "/hizmetler/ozel-yazilim-gelistirme/" }} />
    </>
  );
}
