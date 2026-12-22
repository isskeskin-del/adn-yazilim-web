import { UstBilgi } from "@/components/UstBilgi";
import { AltBilgi } from "@/components/AltBilgi";
import { JsonLd } from "@/components/JsonLd";
import { ldGrafi, organizationLd, websiteLd } from "@/lib/seo";
import { menuOgeleri, seoGenel, medya, kurumsal } from "@/lib/icerik";

export default function SiteDuzeni({ children }: { children: React.ReactNode }) {
  const genel = seoGenel();
  const ld = [genel.organizasyonSemasi ? organizationLd() : null, genel.siteSemasi ? websiteLd() : null].filter((x): x is Record<string, unknown> => x !== null);
  return (
    <>
      <a className="atla" href="#icerik">İçeriğe geç</a>
      <UstBilgi menu={menuOgeleri()} logo={medya(kurumsal().logo)} />
      <main id="icerik">{children}</main>
      <AltBilgi />
      {ld.length ? <JsonLd veri={ldGrafi(...ld)} /> : null}
      {/* Çerezsiz Cloudflare Web Analytics: jeton panelden girilir. Google Analytics, çerez onay mekanizması olmadan EKLENMEZ. */}
      {genel.cloudflareAnalitikJetonu ? (
        <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: genel.cloudflareAnalitikJetonu })} />
      ) : null}
    </>
  );
}
