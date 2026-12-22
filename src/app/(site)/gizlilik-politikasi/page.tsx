import Link from "next/link";
import { HukukSayfasi, KvkkEposta, Unvan } from "@/components/Hukuk";
import { SITE, hukukTamamMi } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Gizlilik Politikası", aciklama: `${SITE.alanAdi} web sitesinde hangi verilerin toplandığı, nasıl kullanıldığı ve nasıl korunduğu.`, yol: "/gizlilik-politikasi/", indekslenmesin: !hukukTamamMi() });

export default function Gizlilik() {
  return (
    <HukukSayfasi baslik="Gizlilik Politikası" yol="/gizlilik-politikasi/" guncelleme="22 Aralık 2026">
      <p>Bu politika, <Unvan /> tarafından işletilen {SITE.alanAdi} web sitesinin ziyaretçi verilerini nasıl ele aldığını açıklar.</p>
      <h2>Sitede neyi toplamıyoruz?</h2>
      <p>Site şu anda ziyaretçi takibi, reklam ya da analiz amaçlı çerez ve üçüncü taraf takip kodu kullanmamaktadır. Yazı tipleri ve görseller kendi sunucumuzdan yüklenir; sayfayı açtığınızda üçüncü taraf bir servise istek gönderilmez.</p>
      <h2>Formlar</h2>
      <p>Formlara yazdığınız bilgiler yalnız talebinizi yanıtlamak için kullanılır. Hangi verilerin, hangi amaçla ve ne kadar süre işlendiği <Link href="/kvkk-aydinlatma-metni/">KVKK aydınlatma metninde</Link> açıklanmıştır. Bilgilendirme e-postaları yalnız formda ayrıca izin verirseniz gönderilir.</p>
      <h2>Güvenlik</h2>
      <p>Site HTTPS üzerinden sunulur. Form verileri sunucu tarafında doğrulanır; kötüye kullanımı önlemek için hız sınırı ve otomatik gönderim önlemleri uygulanır. Sunucu günlüklerine form içeriği yazılmaz.</p>
      <h2>Sunucu kayıtları</h2>
      <p>Barındırma sağlayıcısı, hizmetin güvenliği ve işletimi için teknik erişim kayıtları (ör. IP adresi, tarayıcı bilgisi, istek zamanı) tutabilir. Bu kayıtlar sağlayıcının kendi politikasına tabidir.</p>
      <h2>İletişim</h2>
      <p>Gizlilikle ilgili sorularınız için: <KvkkEposta /></p>
    </HukukSayfasi>
  );
}
