import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { Satirlar } from "@/components/Satirlar";
import { CtaBant } from "@/components/CtaBant";
import { HIZMETLER } from "@/content/hizmetler";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Yazılım Hizmetleri", aciklama: "Özel yazılım, masaüstü ve web uygulamaları, yazılım entegrasyonu, veri aktarımı, süreç otomasyonu, veri analitiği ve yapay zekâ çözümleri.", yol: "/hizmetler/" });

export default function Hizmetler() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Hizmetler", yol: "/hizmetler/" }]} />
      <SayfaBasi yol="/hizmetler/" etiket="Hizmetler" baslik="Hazır yazılımın bittiği yerden başlıyoruz."
        giris={<p>Sekiz hizmet alanı, tek çalışma biçimi: önce kuralı yazılı hâle getirir, sonra küçük ve test edilmiş parçalarla teslim ederiz. İhtiyacınız hazır bir ürünle karşılanıyorsa bunu ilk görüşmede söyleriz.</p>} />
      <section className="kap bolum--siki"><Satirlar ogeler={HIZMETLER.map((h) => ({ ad: h.kisaAd, yol: `/hizmetler/${h.slug}/`, aciklama: h.ozet }))} /></section>
      <CtaBant />
    </>
  );
}
