import Link from "next/link";
import { Ekran } from "@/components/Ekran";
import { LansmanBandi } from "@/components/LansmanBandi";
import { SektorGorseli } from "@/components/SektorGorseli";
import { CtaBant } from "@/components/CtaBant";
import { HIZMETLER } from "@/content/hizmetler";
import { SEKTORLER } from "@/content/sektorler";
import { CTA, KURUCU } from "@/lib/site";
import { sayfaMeta } from "@/lib/seo";
import { anaSayfa, medya } from "@/lib/icerik";
import { makaleler, makaleYolu } from "@/lib/kaynaklar";
import { EkBloklar } from "@/components/EkBloklar";

export const metadata = sayfaMeta({
  baslik: "ERP Programı ve Özel Yazılım Geliştirme",
  aciklama: "ADN Yazılım; üretim, ticaret ve inşaat işletmeleri için ADN ERP programını ve işletmenize özel yazılım, entegrasyon ve veri aktarımı çözümlerini geliştirir.",
  yol: "/",
});

const ALANLAR = [
  { no: "01", ad: "ADN ERP", yol: "/urunler/adn-erp/" },
  { no: "02", ad: "Özel yazılım", yol: "/hizmetler/ozel-yazilim-gelistirme/" },
  { no: "03", ad: "Entegrasyon ve otomasyon", yol: "/hizmetler/yazilim-entegrasyonu/" },
  { no: "04", ad: "Veri ve yapay zekâ", yol: "/hizmetler/veri-analitigi/" },
];

export default function AnaSayfa() {
  // Panelde (Ayarlar → Ana sayfa) yayınlanmış alanlar; boş bırakılan alan koddaki metni kullanır.
  const a = anaSayfa();
  const kurucuYazisi = makaleYolu(KURUCU.makaleSlug);
  const gorsel = medya(a.anaGorsel);
  const birincil = a.ctaBirincil ?? CTA.demo, ikincil = a.ctaIkincil ?? CTA.birincil;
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
            ) : <Ekran ad="genel-bakis" oncelikli boyutlar="(max-width: 900px) 100vw, 75vw" aciklama="ADN ERP — Genel Bakış: para durumu, bugün yapılacaklar ve önümüzdeki 8 haftanın nakdi" />}
          </div>
        </div>
      </section>

      <section className="bolum koyu" aria-labelledby="erp-baslik">
        <div className="kap">
          <div className="erp-bant__ust">
            <div>
              <p className="etiket">01 — Amiral gemisi ürün</p>
              <h2 id="erp-baslik" className="baslik-2">{a.urunBaslik || "ADN ERP: işletmenin tamamı, tek veritabanında."}</h2>
              <p className="giris ust-bosluk-5">{a.urunAciklama || "Cari, kasa-banka, muhasebe, stok, satın alma, satış, üretim, proje ve şantiye, işe alımdan bordroya insan kaynakları. Her firma verisi veritabanı düzeyinde ayrılır; her işlem kim, ne zaman, ne yaptı diye kayıt altındadır."}</p>
              <div className="rakamlar">
                <div><strong>26</strong><span>lisanslanabilir modül</span></div>
                <div><strong>10</strong><span>hazır rol, işlem bazlı yetki</span></div>
                <div><strong>3</strong><span>paket: Başlangıç, Profesyonel, Kurumsal</span></div>
              </div>
              <div className="dugmeler ust-bosluk-6">
                <Link className="dugme" href="/urunler/adn-erp/">ADN ERP’yi inceleyin</Link>
                <Link className="ok-baglanti" href="/urunler/adn-erp/moduller/">Modüller ve durumları</Link>
              </div>
            </div>
            <div className="erp-bant__ekranlar">
              <Ekran ad="vade-takibi" boyutlar="(max-width: 900px) 100vw, 55vw" aciklama="Vade takibi: geciken ve yaklaşan alacaklar" />
              <Ekran ad="nakit-akisi" boyutlar="(max-width: 900px) 100vw, 55vw" aciklama="13 haftalık nakit akışı tahmini" />
            </div>
          </div>
        </div>
      </section>

      <LansmanBandi />

      <section className="kurucu-bant kap" aria-labelledby="kurucu-baslik">
        <div className="iki-sutun">
          <div>
            <p className="etiket">Arkasındaki deneyim</p>
            <p className="kurucu-bant__rakam"><strong>13 yıl</strong><span>muhasebe ve finans</span></p>
          </div>
          <div>
            <h2 id="kurucu-baslik" className="baslik-2">Mizanı tutturmanın ne demek olduğunu biliyoruz.</h2>
            <p className="giris ust-bosluk-5">Kurucumuz {KURUCU.ad}, muhasebe ve finansın içinden geliyor. ADN ERP’nin kuralları; ay sonu kapatan, cari mutabakatı yapan ve vade kovalayan birinin gözüyle yazıldı.</p>
            <p className="ust-bosluk-5">{kurucuYazisi ? <Link className="ok-baglanti" href={kurucuYazisi}>13 yılda öğrendiklerini okuyun</Link> : <Link className="ok-baglanti" href={KURUCU.yol}>Kurucumuzu tanıyın</Link>}</p>
          </div>
        </div>
      </section>

      <section className="bolum kap" aria-labelledby="hizmetler-baslik">
        <div className="iki-sutun">
          <div>
            <p className="etiket">02 — Hizmetler</p>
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
          <p className="etiket">03 — Sektörler</p>
          <h2 id="sektor-baslik" className="baslik-2 alt-bosluk-7" style={{ maxWidth: "20em" }}>{a.sektorBaslik || "Her sektörün tıkandığı yer farklıdır."}</h2>
          <ul className="kartlar">
            {SEKTORLER.map((s) => (
              <li key={s.slug}>
                <Link href={`/sektorler/${s.slug}/`}>
                  <SektorGorseli slug={s.slug} />
                  <span className="kartlar__ad">{s.ad}</span>
                  <span className="kartlar__aciklama">{s.ozet}</span>
                  <span className="kartlar__ok" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bolum kap" aria-labelledby="surec-baslik">
        <p className="etiket">04 — Çalışma biçimi</p>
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
