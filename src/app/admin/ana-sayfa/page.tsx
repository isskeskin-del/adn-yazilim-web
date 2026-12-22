"use client";
import { useEffect, useState } from "react";
import type { AnaSayfaAyarlari } from "@/lib/icerik-tipleri";
import { al } from "@/yonetim/api";
import { AyarDuzenleyici } from "@/yonetim/ayar";
import { MedyaSecici } from "@/yonetim/bilesenler";
import { Alan, Kart, SayfaBasligi } from "@/yonetim/ui";

export default function AnaSayfa() {
  const [makaleler, setMakaleler] = useState<{ slug: string; baslik: string; durum: string }[]>([]);
  useEffect(() => { al<{ makaleler: { slug: string; baslik: string; durum: string }[] }>("makaleler").then((r) => setMakaleler(r.makaleler.filter((m) => m.durum === "yayinda")), () => undefined); }, []);
  return (
    <>
      <SayfaBasligi baslik="Ana sayfa" aciklama="Ana sayfanın panelden değiştirilebilen metinleri, görseli, eylem düğmeleri ve öne çıkan yazıları. Boş alanlarda sitedeki varsayılan metin kullanılır." />
      <AyarDuzenleyici<AnaSayfaAyarlari> anahtar="ana-sayfa" ad="Ana sayfa">
        {(d, deg, h) => (
          <>
            <Kart baslik="Karşılama alanı (hero)">
              <div className="yp-form">
                <Alan etiket="Üst etiket" deger={d.heroEtiket} degistir={(v) => deg({ heroEtiket: v || undefined })} azami={60} hata={h.heroEtiket} />
                <Alan etiket="Başlık" deger={d.heroBaslik} degistir={(v) => deg({ heroBaslik: v || undefined })} azami={120} hata={h.heroBaslik} />
                <Alan etiket="Vurgulu kısım (başlığın renkli ikinci satırı)" deger={d.heroVurgu} degistir={(v) => deg({ heroVurgu: v || undefined })} azami={80} hata={h.heroVurgu} />
                <div />
                <Alan genis etiket="Açıklama" cokSatir={3} deger={d.heroAciklama} degistir={(v) => deg({ heroAciklama: v || undefined })} azami={400} hata={h.heroAciklama} />
                <MedyaSecici etiket="Ana görsel" deger={d.anaGorsel} degistir={(v) => deg({ anaGorsel: v })} ipucu="Boşsa ADN ERP ürün ekranı çizimi gösterilir. Yalnız gerçek ekran görüntüsü kullanın." />
              </div>
            </Kart>
            <Kart baslik="Eylem düğmeleri">
              <div className="yp-form">
                <Alan etiket="Birincil düğme metni" deger={d.ctaBirincil?.ad} degistir={(v) => deg({ ctaBirincil: v || d.ctaBirincil?.yol ? { ad: v, yol: d.ctaBirincil?.yol ?? "" } : undefined })} azami={40} hata={h["ctaBirincil.ad"]} />
                <Alan etiket="Birincil düğme bağlantısı" deger={d.ctaBirincil?.yol} degistir={(v) => deg({ ctaBirincil: v || d.ctaBirincil?.ad ? { ad: d.ctaBirincil?.ad ?? "", yol: v } : undefined })} azami={300} yerTutucu="/adn-erp-demo/" hata={h["ctaBirincil.yol"]} />
                <Alan etiket="İkincil düğme metni" deger={d.ctaIkincil?.ad} degistir={(v) => deg({ ctaIkincil: v || d.ctaIkincil?.yol ? { ad: v, yol: d.ctaIkincil?.yol ?? "" } : undefined })} azami={40} hata={h["ctaIkincil.ad"]} />
                <Alan etiket="İkincil düğme bağlantısı" deger={d.ctaIkincil?.yol} degistir={(v) => deg({ ctaIkincil: v || d.ctaIkincil?.ad ? { ad: d.ctaIkincil?.ad ?? "", yol: v } : undefined })} azami={300} yerTutucu="/proje-talebi/" hata={h["ctaIkincil.yol"]} />
              </div>
            </Kart>
            <Kart baslik="Bölümler">
              <div className="yp-form">
                <Alan etiket="Ürün bölümü başlığı" deger={d.urunBaslik} degistir={(v) => deg({ urunBaslik: v || undefined })} azami={120} hata={h.urunBaslik} />
                <Alan etiket="Ürün bölümü açıklaması" deger={d.urunAciklama} degistir={(v) => deg({ urunAciklama: v || undefined })} azami={400} hata={h.urunAciklama} />
                <Alan etiket="Hizmetler başlığı" deger={d.hizmetBaslik} degistir={(v) => deg({ hizmetBaslik: v || undefined })} azami={120} hata={h.hizmetBaslik} />
                <Alan etiket="Hizmetler açıklaması" deger={d.hizmetAciklama} degistir={(v) => deg({ hizmetAciklama: v || undefined })} azami={400} hata={h.hizmetAciklama} />
                <Alan etiket="Sektörler başlığı" deger={d.sektorBaslik} degistir={(v) => deg({ sektorBaslik: v || undefined })} azami={120} hata={h.sektorBaslik} />
                <div />
                <Alan etiket="İletişim çağrısı başlığı" deger={d.iletisimBaslik} degistir={(v) => deg({ iletisimBaslik: v || undefined })} azami={120} hata={h.iletisimBaslik} />
                <Alan etiket="İletişim çağrısı metni" deger={d.iletisimMetni} degistir={(v) => deg({ iletisimMetni: v || undefined })} azami={400} hata={h.iletisimMetni} />
              </div>
            </Kart>
            <Kart baslik="Öne çıkan yazılar">
              <p className="yp-soluk yp-kucuk">En fazla 3 yazı seçin. Seçilmezse en yeni yazılar gösterilir. Yalnız yayındaki yazılar listelenir.</p>
              {makaleler.map((m) => (
                <label key={m.slug} className="yp-onay"><input type="checkbox" checked={d.oneCikanMakaleler.includes(m.slug)} disabled={!d.oneCikanMakaleler.includes(m.slug) && d.oneCikanMakaleler.length >= 3}
                  onChange={(e) => deg({ oneCikanMakaleler: e.target.checked ? [...d.oneCikanMakaleler, m.slug] : d.oneCikanMakaleler.filter((x) => x !== m.slug) })} /> {m.baslik}</label>
              ))}
              {h.oneCikanMakaleler ? <p className="yp-alan__hata">{h.oneCikanMakaleler}</p> : null}
            </Kart>
          </>
        )}
      </AyarDuzenleyici>
    </>
  );
}
