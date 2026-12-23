import Link from "next/link";
import { Kirinti } from "@/components/Kirinti";
import { SayfaBasi } from "@/components/SayfaBasi";
import { CtaBant } from "@/components/CtaBant";
import { KURUCU, SIRKET } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";
import { makaleYolu } from "@/lib/kaynaklar";

export const metadata = sayfaMeta({ baslik: "Hakkımızda: Kurucumuz İsmail Keskin", aciklama: "ADN Yazılım, 13 yıllık muhasebe ve finans tecrübesine sahip İsmail Keskin tarafından kuruldu. Kendi ERP ürününü ve işletmelere özel yazılım geliştirir.", yol: "/hakkimizda/" });

export default function Hakkimizda() {
  const kurucuYazisi = makaleYolu(KURUCU.makaleSlug);
  return (
    <>
      <Kirinti ogeler={[{ ad: "Hakkımızda", yol: "/hakkimizda/" }]} />
      <SayfaBasi yol="/hakkimizda/" etiket="Hakkımızda" baslik="Önce bir ürün yaptık. Zor yoldan öğrendik."
        giris={<p>ADN Yazılım, işletmelerin günlük işini yürüten yazılımlar geliştirir. Bunu söylemek kolay; biz önce kendi ürünümüz ADN ERP’yi yaparak kanıtlamayı seçtik.</p>} />
      <section className="kap bolum--siki">
        <div className="metin">
          <h2 id="kurucu">Kim kurdu?</h2>
          <p><strong>{KURUCU.ad}, {KURUCU.unvan.toLocaleLowerCase("tr")}.</strong> 13 yıllık muhasebe ve finans tecrübesine sahip. Batman Üniversitesi Muhasebe ve Vergi Uygulamaları mezunu. Kariyeri boyunca muhasebenin yanında satın alma, idari işler ve bilgi işlem desteği görevlerinde de çalıştı; inşaat, gıda, akaryakıt ve sağlık sektörlerinin kayıt düzenini içeriden gördü.</p>
          <p>ADN Yazılım bu birikimin sonucu: yazılımı kullanan tarafın sorununu bilen birinin kurduğu bir yazılım firması.{kurucuYazisi ? <> Bu yıllardan çıkan dersleri <Link href={kurucuYazisi}>Muhasebe masasından ERP’ye</Link> yazısında topladık.</> : null}</p>
          <h2>Neden bir ERP ile başladık?</h2>
          <p>Bir işletmenin yazılımında en zor yerler muhasebe, stok ve maliyettir: kuruşun tutması, bir düzeltmenin geçmişi bozmaması, iki kullanıcının aynı anda aynı kaydı değiştirmemesi. Bu zorlukları başkasının projesinde değil, kendi ürünümüzde, kendi sorumluluğumuzla çözdük.</p>
          <p>Bugün ADN ERP; muhasebe, finans, stok, satın alma, satış, üretim, maliyet, proje-şantiye ve insan kaynakları alanlarında 25 lisanslanabilir modülden oluşuyor ve binlerce otomatik testle korunuyor.</p>
          <h2>Neye inanıyoruz?</h2>
          <ul>
            <li><strong>Süreç önce gelir.</strong> Kod, yazılı hâle gelmiş bir kuralın sonucudur.</li>
            <li><strong>Sınırı söylemek dürüstlüktür.</strong> Ürünümüzün yapmadığı şeyi “yapar” diye sunmayız; sitedeki her modülün yanında durumu yazar.</li>
            <li><strong>Veri müşterinindir.</strong> Varsayılan olarak veriniz sizin sunucunuzda kalır; bulut kullanımı açık onayla olur.</li>
            <li><strong>Küçük ve çalışan, büyük ve yarımdan iyidir.</strong></li>
          </ul>
          <h2>Ne yapıyoruz?</h2>
          <p>İki şey: kendi ürünlerimizi geliştiriyoruz ve işletmelere özel yazılım, entegrasyon, veri aktarımı ve otomasyon projeleri yapıyoruz. Ayrıntılar <Link href="/urunler/">ürünler</Link> ve <Link href="/hizmetler/">hizmetler</Link> sayfalarında; nasıl çalıştığımız <Link href="/calisma-yaklasimimiz/">çalışma yaklaşımımız</Link> sayfasında.</p>
          {SIRKET.unvan ? <><h2>Şirket bilgileri</h2><p>{SIRKET.unvan}{SIRKET.il ? ` — ${SIRKET.il}` : ""}</p></> : null}
        </div>
      </section>
      <CtaBant />
    </>
  );
}
