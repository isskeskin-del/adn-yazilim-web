import { SayfaBasi } from "@/components/SayfaBasi";
import { ParolaKurtarma } from "@/components/ParolaKurtarma";
import { sayfaMeta } from "@/lib/seo";

export const metadata = sayfaMeta({ baslik: "Program parolasını sıfırlama", aciklama: "ADN ERP ve ADN İK kullanıcıları, kayıtlı kurtarma e-postasıyla program parolasını buradan sıfırlar.", yol: "/parola/", indekslenmesin: true });

export default function Parola() {
  return (
    <>
      <SayfaBasi yol="/parola/" etiket="ADN ERP ve ADN İK" baslik="Parolanızı sıfırlayın." giris={<p>Programdaki “Parolamı unuttum” penceresinde görünen istek kodunu ve kayıtlı kurtarma e-postanızı kullanın.</p>} />
      <section className="kap bolum--siki"><ParolaKurtarma /></section>
    </>
  );
}
