import Link from "next/link";
import { Satirlar } from "@/components/Satirlar";
import { UstBilgi } from "@/components/UstBilgi";
import { AltBilgi } from "@/components/AltBilgi";
import { menuOgeleri, medya, kurumsal } from "@/lib/icerik";

export const metadata = { title: "Sayfa bulunamadı", robots: { index: false, follow: true } };

export default function BulunamadiSayfasi() {
  return (
    <>
    <UstBilgi menu={menuOgeleri()} logo={medya(kurumsal().logo)} />
    <main id="icerik">
    <section className="kap bolum">
      <p className="etiket">404</p>
      <h1 className="baslik-1">Aradığınız sayfa burada değil.</h1>
      <p className="giris ust-bosluk-5" style={{ maxWidth: "36em" }}>Bağlantı eskimiş ya da adres yanlış yazılmış olabilir. Aşağıdaki sayfalardan devam edebilirsiniz.</p>
      <div className="ust-bosluk-7" style={{ maxWidth: "48rem" }}>
        <Satirlar ogeler={[
          { ad: "Ana sayfa", yol: "/" },
          { ad: "ADN ERP", yol: "/urunler/adn-erp/" },
          { ad: "Hizmetler", yol: "/hizmetler/" },
          { ad: "Kaynak Merkezi", yol: "/kaynaklar/" },
          { ad: "İletişim", yol: "/iletisim/" },
        ]} />
      </div>
      <p className="ust-bosluk-6"><Link className="dugme" href="/">Ana sayfaya dön</Link></p>
    </section>
    </main>
    <AltBilgi />
    </>
  );
}
