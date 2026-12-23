import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { TalepFormu } from "@/components/TalepFormu";
import { SIRKET } from "@/lib/site";
import { kurumsal } from "@/lib/icerik";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "İletişim", aciklama: "ADN Yazılım telefon, WhatsApp ve e-posta bilgileri. ADN ERP, özel yazılım ve demo talepleriniz için bize yazın ya da arayın.", yol: "/iletisim/" });

export default function Iletisim() {
  // Panelde (Ayarlar → Kurumsal) girilen bilgi koddakinin önüne geçer; alt bilgiyle aynı kural.
  const k = kurumsal();
  const eposta = k.eposta || SIRKET.eposta, telefon = k.telefon || SIRKET.telefon;
  const bilgiVar = eposta || telefon || SIRKET.whatsapp || SIRKET.adres;
  return (
    <>
      <Kirinti ogeler={[{ ad: "İletişim", yol: "/iletisim/" }]} />
      <SayfaBasi yol="/iletisim/" etiket="İletişim" baslik="Bize yazın ya da arayın." giris={<p>Genel sorularınız için formu, telefonu ya da WhatsApp’ı kullanabilirsiniz. Bir proje ya da ADN ERP demosu için ayrı formlarımız ihtiyacınızı daha hızlı anlamamızı sağlar.</p>} />
      <section className="kap bolum--siki">
        <div className="form-duzen">
          <TalepFormu tur="genel" turSecimi={["genel", "isbirligi", "diger"]} />
          <aside className="form-duzen__yan" aria-label="Diğer yollar">
            {bilgiVar ? (
              <>
                <h2>Doğrudan ulaşın</h2>
                {telefon ? <p>Telefon: <a href={`tel:${telefon.replace(/\s/g, "")}`}>{telefon}</a></p> : null}
                {SIRKET.whatsapp ? <p><a href={`https://wa.me/${SIRKET.whatsapp}`} rel="noopener noreferrer">WhatsApp’tan yazın</a></p> : null}
                {eposta ? <p>E-posta: <a href={`mailto:${eposta}`}>{eposta}</a></p> : null}
                {SIRKET.adres ? <address style={{ fontStyle: "normal" }}>{SIRKET.adres}</address> : null}
              </>
            ) : null}
            <h2>Proje ve demo için</h2>
            <ul>
              <li><Link href="/proje-talebi/">Proje veya entegrasyon talebi</Link></li>
              <li><Link href="/adn-erp-demo/">ADN ERP demo talebi</Link></li>
            </ul>
            <h2>Kişisel verileriniz</h2>
            <p>Formdaki bilgileri yalnız talebinizi yanıtlamak için kullanırız. Ayrıntılar <Link href="/kvkk-aydinlatma-metni/">aydınlatma metninde</Link>.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
