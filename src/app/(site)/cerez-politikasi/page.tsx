import { HukukSayfasi } from "@/components/Hukuk";
import { SITE, hukukTamamMi } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Çerez Politikası", aciklama: `${SITE.alanAdi} web sitesinin çerez kullanımı: hangi çerezlerin kullanıldığı ve ileride eklenebilecek hizmetler.`, yol: "/cerez-politikasi/", indekslenmesin: !hukukTamamMi() });

export default function Cerez() {
  return (
    <HukukSayfasi baslik="Çerez Politikası" yol="/cerez-politikasi/" guncelleme="22 Aralık 2026">
      <h2>Bu site çerez kullanıyor mu?</h2>
      <p>Hayır. Site şu anda ne zorunlu ne de analiz, reklam veya kişiselleştirme amaçlı çerez kullanmaktadır. Bu nedenle bir çerez onay penceresi gösterilmez.</p>
      <h2>Form güvenlik doğrulaması</h2>
      <p>Formlarda otomatik gönderimleri engellemek için ileride bir güvenlik doğrulama hizmeti (Cloudflare Turnstile) etkinleştirilebilir. Etkinleştirilirse bu hizmetin kullandığı teknik veriler ve varsa çerezler bu sayfada listelenecektir.</p>
      <h2>Değişiklikler</h2>
      <p>Analiz aracı gibi çerez kullanan bir hizmet eklenirse, bu politika güncellenir ve gerekli durumlarda önceden onayınız alınır.</p>
    </HukukSayfasi>
  );
}
