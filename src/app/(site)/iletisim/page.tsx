import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { TalepFormu } from "@/components/TalepFormu";
import { SIRKET } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "İletişim", aciklama: "ADN Yazılım ile iletişime geçin: genel sorular, ürün ve hizmet bilgisi. Proje ve demo talepleri için ayrı formlar.", yol: "/iletisim/" });

export default function Iletisim() {
  const bilgiVar = SIRKET.eposta || SIRKET.telefon || SIRKET.adres;
  return (
    <>
      <Kirinti ogeler={[{ ad: "İletişim", yol: "/iletisim/" }]} />
      <SayfaBasi yol="/iletisim/" etiket="İletişim" baslik="Bize yazın." giris={<p>Genel sorularınız için bu formu kullanın. Bir proje ya da ADN ERP demosu için ayrı formlarımız ihtiyacınızı daha hızlı anlamamızı sağlar.</p>} />
      <section className="kap bolum--siki">
        <div className="form-duzen">
          <TalepFormu tur="genel" turSecimi={["genel", "isbirligi", "diger"]} />
          <aside className="form-duzen__yan" aria-label="Diğer yollar">
            <h2>Daha hızlı yanıt için</h2>
            <ul>
              <li><Link href="/proje-talebi/">Proje veya entegrasyon talebi</Link></li>
              <li><Link href="/adn-erp-demo/">ADN ERP demo talebi</Link></li>
            </ul>
            {bilgiVar ? (
              <>
                <h2>İletişim bilgileri</h2>
                {SIRKET.eposta ? <p><a href={`mailto:${SIRKET.eposta}`}>{SIRKET.eposta}</a></p> : null}
                {SIRKET.telefon ? <p><a href={`tel:${SIRKET.telefon.replace(/\s/g, "")}`}>{SIRKET.telefon}</a></p> : null}
                {SIRKET.adres ? <address style={{ fontStyle: "normal" }}>{SIRKET.adres}</address> : null}
              </>
            ) : null}
            <h2>Kişisel verileriniz</h2>
            <p>Formdaki bilgileri yalnız talebinizi yanıtlamak için kullanırız. Ayrıntılar <Link href="/kvkk-aydinlatma-metni/">aydınlatma metninde</Link>.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
