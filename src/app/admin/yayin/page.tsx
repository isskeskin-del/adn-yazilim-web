"use client";
import { tarihSaat } from "@/yonetim/api";
import { IzinGerekli, YayinDugmesi, useYayinDurumu } from "@/yonetim/Kabuk";
import { BilgiKutusu, Kart, SayfaBasligi, Yukleniyor } from "@/yonetim/ui";

export default function Yayin() {
  return <IzinGerekli izin="yayin"><Icerik /></IzinGerekli>;
}

function Icerik() {
  const { d } = useYayinDurumu();
  if (!d) return <Yukleniyor />;
  return (
    <>
      <SayfaBasligi baslik="Yayın" aciklama="Site statik olarak üretilir: panelde “Yayınla” denen içerik, “Siteyi güncelle” ile yeniden derlenen siteye aktarılır. Derleme sırasında site önceki hâliyle yayında kalır; derleme başarısız olursa önceki sürüm değişmez." eylemler={<YayinDugmesi buyuk />} />
      {!d.tetikYapilandirildi ? <BilgiKutusu tur="uyari">Site güncelleme bağlantısı (<code>YAYIN_TETIK_URL</code>, Cloudflare Pages “deploy hook”) sunucuda tanımlı değil; “Siteyi güncelle” çalışmaz. Bkz. docs/YONETIM_CANLIYA_GECIS.md.</BilgiKutusu> : null}
      <div className="yp-iki">
        <Kart baslik={`Siteye aktarılmayı bekleyen değişiklikler (${d.bekleyen.length})`}>
          {d.bekleyen.length ? <ul className="yp-akis">{d.bekleyen.map((b, i) => <li key={i}><span>{b.ayrinti}</span><span className="yp-soluk yp-kucuk">{tarihSaat(b.zaman)}</span></li>)}</ul> : <p className="yp-soluk">Bekleyen değişiklik yok; site güncel.</p>}
        </Kart>
        <Kart baslik="Durum">
          <dl className="yp-tanim">
            <dt>Son güncelleme isteği</dt><dd>{tarihSaat(d.sonDerlemeIstegi)}</dd>
            <dt>Bugünkü istek</dt><dd>{d.bugunkuDerleme} / {d.gunlukSinir}</dd>
          </dl>
          <p className="yp-soluk yp-kucuk ust-bosluk-4">İki istek arasında en az 3 dakika beklenir; günlük sınır ücretsiz plandaki aylık 500 derleme hakkını korur. Derlemenin sonucunu Cloudflare Pages panelindeki “Deployments” listesinden izleyebilirsiniz.</p>
        </Kart>
      </div>
    </>
  );
}
