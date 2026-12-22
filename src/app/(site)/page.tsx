import Link from "next/link";
import { Ekran } from "@/components/Ekran";
import { CtaBant } from "@/components/CtaBant";
import { HIZMETLER } from "@/content/hizmetler";
import { SEKTORLER } from "@/content/sektorler";
import { CTA } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";
import { anaSayfa, medya } from "@/lib/icerik";
import { makaleler } from "@/lib/kaynaklar";
import { EkBloklar } from "@/components/EkBloklar";

export const metadata = sayfaMeta({
  baslik: "İşinizi anlayan yazılım",
  aciklama: "ADN Yazılım kendi yazılım ürünlerini geliştirir ve işletmenize özel yazılım, entegrasyon, veri aktarımı ve otomasyon çözümleri kurar. Amiral gemisi ürün: ADN ERP.",
  yol: "/",
});

const ALANLAR = [
  { no: "01", ad: "ADN ERP", yol: "/urunler/adn-erp/", metin: "Finanstan üretime, şantiyeden insan kaynaklarına; çok firmalı, modüler ERP ürünümüz." },
  { no: "02", ad: "Özel yazılım", yol: "/hizmetler/ozel-yazilim-gelistirme/", metin: "Hazır paketlerin karşılamadığı süreçler için, sahibi siz olduğunuz masaüstü ve web uygulamaları." },
  { no: "03", ad: "Entegrasyon ve otomasyon", yol: "/hizmetler/yazilim-entegrasyonu/", metin: "Programlarınızı konuşturan, veriyi elle taşımaya son veren ve onayları yürüten akışlar." },
  { no: "04", ad: "Veri ve yapay zekâ", yol: "/hizmetler/veri-analitigi/", metin: "Kaynağına kadar inilebilen göstergeler ve ölçülebilir işlerde, verinizi koruyan yapay zekâ." },
];

export default function AnaSayfa() {
  // Panelde (Ayarlar → Ana sayfa) yayınlanmış alanlar; boş bırakılan alan koddaki metni kullanır.
  const a = anaSayfa();
  const gorsel = medya(a.anaGorsel);
  const birincil = a.ctaBirincil ?? CTA.birincil, ikincil = a.ctaIkincil ?? CTA.ikincil;
  const oneCikan = a.oneCikanMakaleler.map((sl) => makaleler().find((m) => m.slug === sl)).filter((m): m is NonNullable<typeof m> => Boolean(m));
  return (
    <>
      <section className="kahraman kap" aria-labelledby="ana-baslik">
        <div className="izgara">
          <div className="kahraman__baslik">
            <p className="etiket">{a.heroEtiket || "ADN Yazılım — yazılım ürünleri ve özel çözümler"}</p>
            <h1 id="ana-baslik" className="baslik-dev">{a.heroBaslik || "İşinizi anlayan yazılım."} <em>{a.heroVurgu || "Önce süreciniz, sonra kodunuz."}</em></h1>
          </div>
          <aside className="kahraman__yan" aria-label="Çalışma alanlarımız">
            <ol>
              {ALANLAR.map((a) => <li key={a.no}><Link href={a.yol}>{a.ad}</Link></li>)}
            </ol>
          </aside>
          <p className="kahraman__giris giris">
            {a.heroAciklama || `Muhasebe, stok, üretim ve şantiye gibi zor alanları kendi ürünümüz ADN ERP’de çözdük. Aynı mühendislik standardıyla işletmenize özel yazılımı, entegrasyonu ve geçişi kuruyoruz: yazılı kurallar, test edilmiş teslimler, açıkça söylenen sınırlar.`}
          </p>
          <div className="kahraman__dugmeler dugmeler">
            <Link className="dugme" href={birincil.yol}>{birincil.ad}</Link>
            <Link className="dugme dugme--ikincil dugme--oksuz" href={ikincil.yol}>{ikincil.ad}</Link>
          </div>
        </div>
      </section>

      <section className="vitrin kap" aria-label="ADN ERP ekranı">
        <div className="izgara">
          <div style={{ gridColumn: "3 / -1" }} className="vitrin__ekran">
            {gorsel ? (
              // eslint-disable-next-line @next/next/no-img-element -- statik dışa aktarım
              <img src={gorsel.url} alt={gorsel.alt} width={gorsel.genislik} height={gorsel.yukseklik} fetchPriority="high" style={{ width: "100%", height: "auto" }} />
            ) : <Ekran ad="genel-bakis" oncelikli boyutlar="(max-width: 900px) 100vw, 75vw" aciklama="ADN ERP — Genel Bakış: kasa, alacak, borç ve stok değeri tek ekranda" />}
          </div>
        </div>
      </section>

      <section className="bolum kap" aria-labelledby="ne-yapiyoruz">
        <div className="iki-sutun">
          <div>
            <p className="etiket">01 — Ne yapıyoruz</p>
            <h2 id="ne-yapiyoruz" className="baslik-2">Bir ürün, üç hizmet alanı, tek standart.</h2>
          </div>
          <ol className="dizin">
            {ALANLAR.map((a) => (
              <li key={a.no}>
                <span className="dizin__no">{a.no}</span>
                <div>
                  <h3 className="baslik-3"><Link href={a.yol} style={{ color: "inherit", textDecoration: "none" }}>{a.ad}</Link></h3>
                  <p className="kucuk" style={{ fontSize: "1rem" }}>{a.metin}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bolum koyu" aria-labelledby="erp-baslik">
        <div className="kap">
          <div className="erp-bant__ust">
            <div>
              <p className="etiket">02 — Amiral gemisi ürün</p>
              <h2 id="erp-baslik" className="baslik-2">{a.urunBaslik || "ADN ERP: işletmenin tamamı, tek veritabanında."}</h2>
              <p className="giris ust-bosluk-5">{a.urunAciklama || "Cari, kasa-banka, muhasebe, stok, satın alma, satış, üretim, proje ve şantiye, insan kaynakları. Her firma verisi veritabanı düzeyinde ayrılır; her işlem kim, ne zaman, ne yaptı diye kayıt altındadır."}</p>
              <div className="rakamlar">
                <div><strong>25</strong><span>lisanslanabilir modül</span></div>
                <div><strong>7</strong><span>hazır rol, işlem bazlı yetki</span></div>
                <div><strong>3</strong><span>paket: Başlangıç, Profesyonel, Kurumsal</span></div>
              </div>
              <div className="dugmeler ust-bosluk-6">
                <Link className="dugme" href="/urunler/adn-erp/">ADN ERP’yi inceleyin</Link>
                <Link className="ok-baglanti" href="/urunler/adn-erp/moduller/">Modüller ve durumları</Link>
              </div>
            </div>
            <Ekran ad="fiyat-analizi" boyutlar="(max-width: 900px) 100vw, 55vw" />
          </div>
        </div>
      </section>

      <section className="bolum kap" aria-labelledby="hizmetler-baslik">
        <div className="iki-sutun">
          <div>
            <p className="etiket">03 — Hizmetler</p>
            <h2 id="hizmetler-baslik" className="baslik-2">{a.hizmetBaslik || "Hazır yazılımın bittiği yerden başlıyoruz."}</h2>
            <p className="kucuk ust-bosluk-5" style={{ fontSize: "1rem" }}>{a.hizmetAciklama || "İhtiyacınız hazır bir ürünle karşılanıyorsa bunu ilk görüşmede söyleriz."}</p>
          </div>
          <ul className="satirlar">
            {HIZMETLER.map((h) => (
              <li key={h.slug}>
                <Link href={`/hizmetler/${h.slug}/`}>
                  <span className="satirlar__ad">{h.kisaAd}</span>
                  <span className="satirlar__aciklama">{h.ozet}</span>
                  <span className="satirlar__ok" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bolum kemik" aria-labelledby="sektor-baslik">
        <div className="kap">
          <p className="etiket">04 — Sektörler</p>
          <h2 id="sektor-baslik" className="baslik-2 alt-bosluk-7" style={{ maxWidth: "20em" }}>{a.sektorBaslik || "Her sektörün tıkandığı yer farklıdır."}</h2>
          <ul className="satirlar">
            {SEKTORLER.map((s) => (
              <li key={s.slug}>
                <Link href={`/sektorler/${s.slug}/`}>
                  <span className="satirlar__ad">{s.ad}</span>
                  <span className="satirlar__aciklama">{s.ozet}</span>
                  <span className="satirlar__ok" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bolum kap" aria-labelledby="surec-baslik">
        <p className="etiket">05 — Çalışma biçimi</p>
        <h2 id="surec-baslik" className="baslik-2 alt-bosluk-7" style={{ maxWidth: "22em" }}>Kod yazmadan önce kuralı yazıyoruz.</h2>
        <ol className="adimlar">
          <li><h3>Dinleme</h3><p>İhtiyacı, kısıtları ve bugün işin nasıl yürüdüğünü anlarız.</p></li>
          <li><h3>Yazılı kapsam</h3><p>Kurallar, roller ve kapsam dışı kalanlar belgeye dökülür.</p></li>
          <li><h3>Dilim dilim teslim</h3><p>Her dilim gerçek veriyle denenebilen, test edilmiş bir sürümdür.</p></li>
          <li><h3>Kontrollü geçiş</h3><p>Veri aktarımı, bakiye mutabakatı, eğitim.</p></li>
          <li><h3>Sürdürme</h3><p>Güncelleme, destek ve yeni ihtiyaçlar için kalıcı düzen.</p></li>
        </ol>
      </section>

      {oneCikan.length ? (
        <section className="bolum kap" aria-labelledby="one-cikan-baslik">
          <p className="etiket">Kaynak Merkezi</p>
          <h2 id="one-cikan-baslik" className="baslik-2 alt-bosluk-7">Öne çıkan yazılar</h2>
          <ul className="satirlar">
            {oneCikan.map((m) => (
              <li key={m.slug}><Link href={`/kaynaklar/${m.slug}/`}><span className="satirlar__ad">{m.baslik}</span><span className="satirlar__aciklama">{m.aciklama}</span><span className="satirlar__ok" aria-hidden="true">→</span></Link></li>
            ))}
          </ul>
        </section>
      ) : null}

      <EkBloklar yol="/" />

      <CtaBant {...(a.iletisimBaslik ? { baslik: a.iletisimBaslik } : {})} {...(a.iletisimMetni ? { metin: a.iletisimMetni } : {})} />
    </>
  );
}
