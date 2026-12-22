import { HukukSayfasi, Unvan } from "@/components/Hukuk";
import { SITE, hukukTamamMi } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Kullanım Şartları", aciklama: `${SITE.alanAdi} web sitesinin kullanım şartları: içeriğin niteliği, ekran görüntüleri, fikrî haklar ve bağlantılar.`, yol: "/kullanim-sartlari/", indekslenmesin: !hukukTamamMi() });

export default function Kullanim() {
  return (
    <HukukSayfasi baslik="Kullanım Şartları" yol="/kullanim-sartlari/" guncelleme="22 Aralık 2026">
      <p>{SITE.alanAdi} web sitesi <Unvan /> tarafından işletilir. Siteyi kullanarak aşağıdaki şartları kabul etmiş sayılırsınız.</p>
      <h2>İçeriğin niteliği</h2>
      <p>Sitedeki içerikler genel bilgilendirme amaçlıdır; hukuki, mali ya da vergisel danışmanlık yerine geçmez. Ürün özellikleri ve durum etiketleri yayın tarihindeki bilgiyi yansıtır; bağlayıcı kapsam yazılı teklif ve sözleşmeyle belirlenir.</p>
      <h2>Ekran görüntüleri</h2>
      <p>Ürün ekran görüntülerindeki firma, kişi ve tutar bilgileri demo verisidir; gerçek kişi veya kurumlarla ilgisi yoktur.</p>
      <h2>Fikrî haklar</h2>
      <p>Sitedeki metin, görsel, logo ve yazılım ekranları üzerindeki haklar saklıdır. Kaynak gösterilerek kısa alıntı yapılabilir.</p>
      <h2>Bağlantılar</h2>
      <p>Siteden verilen dış bağlantıların içeriğinden ilgili site sahipleri sorumludur.</p>
      <h2>Değişiklikler</h2>
      <p>Bu şartlar güncellenebilir; güncel metin bu sayfada yayımlanır.</p>
    </HukukSayfasi>
  );
}
