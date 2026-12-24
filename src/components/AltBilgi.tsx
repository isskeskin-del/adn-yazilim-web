import Link from "next/link";
import { Logo } from "./Logo";
import { KATALOG } from "./KatalogBandi";
import { SIRKET, SITE } from "@/lib/site";
import { kurumsal } from "@/lib/icerik";
import { HIZMETLER } from "@/content/hizmetler";
import { SEKTORLER } from "@/content/sektorler";

export function AltBilgi() {
  const yil = new Date().getFullYear();
  const k = kurumsal();
  const eposta = k.eposta || SIRKET.eposta, telefon = k.telefon || SIRKET.telefon;
  return (
    <footer className="alt">
      <div className="kap">
        <div className="alt__ust">
          <div className="alt__marka">
            <Link href="/" className="alt__logo" aria-label="ADN Yazılım ana sayfa"><Logo zemin="koyu" /></Link>
            <p className="ust-bosluk-5" style={{ maxWidth: "22rem" }}>{k.altBilgiMetni || `${SITE.imza} Kendi ürünlerimizi geliştirir, işletmenize özel yazılımı aynı mühendislik standardıyla kurarız.`}</p>
            {eposta ? <p><a href={`mailto:${eposta}`}>{eposta}</a></p> : null}
            {telefon ? <p><a href={`tel:${telefon.replace(/\s/g, "")}`}>{telefon}</a></p> : null}
            {SIRKET.whatsapp ? <p><a href={`https://wa.me/${SIRKET.whatsapp}`} rel="noopener noreferrer">WhatsApp’tan yazın</a></p> : null}
            {k.sosyal.length ? <ul className="alt__sosyal">{k.sosyal.map((s) => <li key={s.url}><a href={s.url} rel="noopener noreferrer me">{s.ad}</a></li>)}</ul> : null}
          </div>
          <div>
            <h2>Ürünler</h2>
            <ul>
              <li><Link href="/urunler/adn-erp/">ADN ERP</Link></li>
              <li><Link href="/urunler/adn-erp/moduller/">Modüller</Link></li>
              <li><Link href="/urunler/adn-erp/sektorel-cozumler/">Sektörel çözümler</Link></li>
              <li><a href={KATALOG.yol}>Ürün kataloğu (PDF)</a></li>
              <li><Link href="/fiyat-teklifi/">Fiyat ve teklif</Link></li>
              <li><Link href="/adn-erp-demo/">Demo talebi</Link></li>
            </ul>
          </div>
          <div>
            <h2>Hizmetler</h2>
            <ul>{HIZMETLER.map((h) => <li key={h.slug}><Link href={`/hizmetler/${h.slug}/`}>{h.kisaAd}</Link></li>)}</ul>
          </div>
          <div>
            <h2>Sektörler</h2>
            <ul>{SEKTORLER.map((s) => <li key={s.slug}><Link href={`/sektorler/${s.slug}/`}>{s.ad}</Link></li>)}</ul>
          </div>
          <div>
            <h2>Kurumsal</h2>
            <ul>
              <li><Link href="/hakkimizda/">Hakkımızda</Link></li>
              <li><Link href="/calisma-yaklasimimiz/">Çalışma yaklaşımımız</Link></li>
              <li><Link href="/teknoloji/">Teknoloji</Link></li>
              <li><Link href="/kaynaklar/">Kaynak Merkezi</Link></li>
              <li><Link href="/iletisim/">İletişim</Link></li>
              <li><Link href="/proje-talebi/">Proje talebi</Link></li>
            </ul>
          </div>
        </div>
        <div className="alt__taban">
          <p>© {yil} {SIRKET.unvan ?? SITE.ad}</p>
          <ul>
            {k.gizlilikBaglantisi ? <li><Link href="/gizlilik-politikasi/">Gizlilik</Link></li> : null}
            {k.kvkkBaglantisi ? <li><Link href="/kvkk-aydinlatma-metni/">KVKK Aydınlatma</Link></li> : null}
            <li><Link href="/cerez-politikasi/">Çerez politikası</Link></li>
            <li><Link href="/kullanim-sartlari/">Kullanım şartları</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
