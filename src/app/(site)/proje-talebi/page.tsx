import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { TalepFormu } from "@/components/TalepFormu";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Özel Yazılım Proje Talebi", aciklama: "Özel yazılım, entegrasyon ya da veri aktarımı ihtiyacınızı anlatın; ilk görüşmede hazır ürünün mü özel çözümün mü daha doğru olduğunu açıkça söyleyelim.", yol: "/proje-talebi/" });

export default function ProjeTalebi() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Proje talebi", yol: "/proje-talebi/" }]} />
      <SayfaBasi yol="/proje-talebi/" etiket="Proje talebi" baslik="Projenizi konuşalım." giris={<p>Ne yapmak istediğinizi birkaç cümleyle anlatın. Teknik terim bilmeniz gerekmez; bugün işin nasıl yürüdüğünü anlatmanız yeterli.</p>} />
      <section className="kap bolum--siki">
        <div className="form-duzen">
          <TalepFormu tur="proje" turSecimi={["proje", "entegrasyon"]} />
          <aside className="form-duzen__yan" aria-label="Sonrasında ne olur?">
            <h2>Sonrasında ne olur?</h2>
            <ol>
              <li>Talebinizi okuyup gerekirse birkaç netleştirici soru sorarız.</li>
              <li>Kısa bir görüşmede ihtiyacı ve kısıtları dinleriz.</li>
              <li>Hazır bir ürün yeterliyse bunu söyleriz; değilse yazılı kapsam ve teklif hazırlarız.</li>
            </ol>
            <h2>Görüşme taahhüt doğurmaz</h2>
            <p>İlk görüşme ve kapsam değerlendirmesi sizi hiçbir sözleşmeye bağlamaz.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
