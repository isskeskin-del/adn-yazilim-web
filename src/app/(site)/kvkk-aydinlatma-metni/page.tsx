import { Adres, HukukSayfasi, KvkkEposta, Unvan } from "@/components/Hukuk";
import { SITE, hukukTamamMi } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "KVKK Aydınlatma Metni", aciklama: "ADN Yazılım web sitesi formları aracılığıyla işlenen kişisel veriler hakkında aydınlatma metni.", yol: "/kvkk-aydinlatma-metni/", indekslenmesin: !hukukTamamMi() });

export default function KvkkAydinlatma() {
  return (
    <HukukSayfasi baslik="KVKK Aydınlatma Metni" yol="/kvkk-aydinlatma-metni/" guncelleme="2 Ocak 2027">
      <p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu’nun 10. maddesi kapsamında, <Unvan /> (“Şirket”) tarafından <strong>{SITE.alanAdi}</strong> web sitesindeki formlar aracılığıyla işlenen kişisel veriler hakkında sizi bilgilendirmek amacıyla hazırlanmıştır.</p>
      <h2>Veri sorumlusu</h2>
      <p><Unvan />, <Adres />.</p>
      <h2>İşlenen kişisel veriler</h2>
      <ul>
        <li><strong>Kimlik ve iletişim:</strong> ad soyad, e-posta adresi, (verirseniz) telefon numarası.</li>
        <li><strong>Mesleki bilgi:</strong> (verirseniz) şirket adı, sektör, kullanıcı sayısı, kullandığınız sistemler.</li>
        <li><strong>Talep içeriği:</strong> mesaj alanına yazdıklarınız. Lütfen bu alana gereğinden fazla kişisel veri yazmayınız.</li>
        <li><strong>İşlem güvenliği:</strong> kötüye kullanımı önlemek için IP adresinin tek yönlü özeti kısa süreli olarak bellekte tutulur; ham IP adresi saklanmaz.</li>
      </ul>
      <h2>İşleme amaçları ve hukuki sebepler</h2>
      <ul>
        <li>Talebinizin alınması, değerlendirilmesi ve size dönüş yapılması — bir sözleşmenin kurulmasıyla doğrudan ilgili olması ve meşru menfaat (KVKK m.5/2-c, m.5/2-f).</li>
        <li>Form güvenliğinin sağlanması ve kötüye kullanımın önlenmesi — meşru menfaat (KVKK m.5/2-f).</li>
        <li>Ürün ve hizmetlerimizle ilgili bilgilendirme e-postaları — <strong>yalnız ayrıca izin verdiyseniz</strong>, açık rıza ve ticari ileti onayı. Bu izni vermemeniz talebinizin yanıtlanmasını etkilemez; izninizi her zaman geri alabilirsiniz.</li>
      </ul>
      <h2>ADN ERP programının siteyle bağlantısı</h2>
      <p>Programda etkinleştirme kodu girilirse lisansın teslimi ve denetimi için şu bilgiler gönderilir: etkinleştirme kodu, programdaki firma numarası ve unvanı, program sürümü, yüklü lisans numarası, etkin kullanıcı sayısı, bilgisayarın tek yönlü özeti ve veritabanının o bilgisayarda olup olmadığı. Bağlantı kurulduktan sonra program haftada bir denetim yapar. Cari hesap, fatura, personel, bordro, muhasebe verisi ve parola <strong>gönderilmez</strong>. Hukuki sebep, sözleşmenin ifası (KVKK m.5/2-c) ve lisansın korunmasındaki meşru menfaattir (KVKK m.5/2-f).</p>
      <p>Bir kullanıcı ADN ERP ya da ADN İK programında kendi isteğiyle kurtarma e-postası eklerse e-posta adresi ve programın ürettiği tek kullanımlık kurtarma kodları gönderilir. Adres, doğrulama ve sıfırlama e-postası için kullanılır; sitede yalnız tek yönlü özeti saklanır, kodlar şifreli tutulur. <strong>Parola siteye gönderilmez.</strong> Kayıt programdan her an silinebilir. Hukuki sebep, sözleşmenin ifası ve hesap güvenliğindeki meşru menfaattir (KVKK m.5/2-c, m.5/2-f).</p>
      <h2>Aktarım</h2>
      <p>Form verileri, sitenin barındırma ve e-posta iletim hizmetlerini sağlayan altyapı sağlayıcıları üzerinden iletilir. Bu sağlayıcıların bir kısmı yurt dışında bulunabilir. Kullanılan sağlayıcılar ve yurt dışı aktarımın dayanağı yayın öncesi bu bölümde belirtilecektir: <mark className="doldurulacak">[Sağlayıcılar ve aktarım dayanağı — yayın öncesi doldurulacak]</mark></p>
      <h2>Saklama süresi</h2>
      <p>Talep kayıtları, talebin sonuçlanmasından itibaren <mark className="doldurulacak">[süre — yayın öncesi belirlenecek]</mark> süreyle saklanır, ardından silinir veya anonim hâle getirilir.</p>
      <h2>Haklarınız</h2>
      <p>KVKK’nın 11. maddesi uyarınca kişisel verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, itiraz etme ve zararın giderilmesini talep etme haklarına sahipsiniz. Başvurularınızı <KvkkEposta /> adresine iletebilirsiniz.</p>
    </HukukSayfasi>
  );
}
