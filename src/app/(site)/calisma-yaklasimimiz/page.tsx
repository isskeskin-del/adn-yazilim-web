import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { CtaBant } from "@/components/CtaBant";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Çalışma Yaklaşımımız", aciklama: "Bir yazılım projesini nasıl yürütüyoruz: keşif, yazılı kapsam, dilim dilim teslim, kabul ve geçiş, bakım. Sorumluluklar ve teslimler.", yol: "/calisma-yaklasimimiz/" });

const ASAMALAR = [
  { ad: "Keşif", sure: "Kısa", teslim: "İhtiyaç notu; hazır ürün yeterliyse bu açıkça söylenir", sizden: "Süreci bilen kişiyle bir görüşme" },
  { ad: "Kapsam belgesi", sure: "Projeye göre", teslim: "Kurallar, roller, ekran listesi, kapsam dışı bırakılanlar, dilim planı, teklif", sizden: "Örnek belgeler, kural onayları" },
  { ad: "Dilim dilim geliştirme", sure: "Dilim başına kısa döngüler", teslim: "Her dilim sonunda denenebilir, test edilmiş sürüm", sizden: "Dilim sonunda deneme ve geri bildirim" },
  { ad: "Kabul ve geçiş", sure: "Projeye göre", teslim: "Gerçek veriyle kabul testi, veri aktarımı ve mutabakat, eğitim", sizden: "Kabul testine katılım, geçiş günü kararı" },
  { ad: "Bakım ve gelişim", sure: "Sürekli", teslim: "Hata düzeltme, güncelleme, yeni ihtiyaç değerlendirmesi", sizden: "Sorun bildirimleri" },
];

export default function CalismaYaklasimi() {
  return (
    <>
      <Kirinti ogeler={[{ ad: "Çalışma yaklaşımımız", yol: "/calisma-yaklasimimiz/" }]} />
      <SayfaBasi yol="/calisma-yaklasimimiz/" etiket="Kurumsal" baslik="Kod yazmadan önce kuralı yazıyoruz."
        giris={<p>Yazılım projelerinin çoğu kod yüzünden değil, kimin neyi beklediği yazılı olmadığı için zorlanır. Bu yüzden her aşamanın teslimini ve sizden beklediğimizi baştan söylüyoruz.</p>} />
      <section className="kap bolum--siki">
        <div className="tablo-kap"><table className="tablo">
          <thead><tr><th scope="col">Aşama</th><th scope="col">Süre</th><th scope="col">Teslim</th><th scope="col">Sizden beklenen</th></tr></thead>
          <tbody>{ASAMALAR.map((a) => <tr key={a.ad}><th scope="row">{a.ad}</th><td>{a.sure}</td><td>{a.teslim}</td><td>{a.sizden}</td></tr>)}</tbody>
        </table></div>
        <div className="metin ust-bosluk-7">
          <h2>Değişiklik nasıl yönetilir?</h2>
          <p>Proje ilerledikçe yeni ihtiyaçlar çıkar; bu normaldir. Yeni bir ihtiyaç kapsam belgesine yazılır, etkisi (süre ve maliyet) söylenir, onayınızdan sonra bir sonraki dilime alınır. Sözlü “bunu da ekleyelim” ile kapsam büyümez.</p>
          <h2>Kalite nasıl güvence altına alınır?</h2>
          <p>Otomatik testler, kod incelemesi, ayrı test ortamı ve geri alınabilir veritabanı geçişleri her projede standarttır. Canlı ortamınıza müdahale yalnız sizin onayınızla ve yedek alındıktan sonra yapılır.</p>
        </div>
      </section>
      <CtaBant />
    </>
  );
}
