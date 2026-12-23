import { UstBilgi } from "@/components/UstBilgi";
import { AltBilgi } from "@/components/AltBilgi";
import { Buyutec } from "@/components/Buyutec";
import { JsonLd } from "@/components/JsonLd";
import { ldGrafi, organizationLd, websiteLd } from "@/lib/seo";
import { menuOgeleri, seoGenel, medya, kurumsal } from "@/lib/icerik";

const YENILEMEDE_BASA = `try{var n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload"){history.scrollRestoration="manual";if(location.hash)history.replaceState(history.state,"",location.pathname+location.search);addEventListener("load",function(){scrollTo(0,0);setTimeout(function(){history.scrollRestoration="auto"},300)})}}catch(e){}`;

export default function SiteDuzeni({ children }: { children: React.ReactNode }) {
  const genel = seoGenel();
  const ld = [genel.organizasyonSemasi ? organizationLd() : null, genel.siteSemasi ? websiteLd() : null].filter((x): x is Record<string, unknown> => x !== null);
  return (
    <>
      {/* Yenilenen sayfa baştan başlar; geri/ileri gezinmede tarayıcının kaldığı yer korunur. CSP özeti derlemede eklenir. */}
      <script dangerouslySetInnerHTML={{ __html: YENILEMEDE_BASA }} />
      <a className="atla" href="#icerik">İçeriğe geç</a>
      <UstBilgi menu={menuOgeleri()} logo={medya(kurumsal().logo)} />
      <main id="icerik">{children}</main>
      <AltBilgi />
      <Buyutec />
      {ld.length ? <JsonLd veri={ldGrafi(...ld)} /> : null}
      {/* Çerezsiz Cloudflare Web Analytics: jeton panelden girilir. Google Analytics, çerez onay mekanizması olmadan EKLENMEZ. */}
      {genel.cloudflareAnalitikJetonu ? (
        <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: genel.cloudflareAnalitikJetonu })} />
      ) : null}
    </>
  );
}
