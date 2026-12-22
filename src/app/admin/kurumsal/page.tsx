"use client";
import type { KurumsalAyarlar } from "@/lib/icerik-tipleri";
import { AyarDuzenleyici } from "@/yonetim/ayar";
import { MedyaSecici } from "@/yonetim/bilesenler";
import { Alan, Dugme, Kart, Onay, SayfaBasligi } from "@/yonetim/ui";

export default function Kurumsal() {
  return (
    <>
      <SayfaBasligi baslik="Kurumsal bilgiler" aciklama="Marka, logo, iletişim bilgileri, sosyal bağlantılar ve alt bilgi. Yalnız gerçek ve doğrulanmış bilgileri girin; boş alanlar sitede gösterilmez." />
      <AyarDuzenleyici<KurumsalAyarlar> anahtar="kurumsal" ad="Kurumsal bilgiler">
        {(d, deg, h) => (
          <>
            <Kart baslik="Marka">
              <div className="yp-form">
                <Alan etiket="Marka adı" deger={d.markaAdi} degistir={(v) => deg({ markaAdi: v })} azami={60} hata={h.markaAdi} ipucu="Şirket markası “ADN Yazılım”; ürün markası “ADN ERP”." />
                <div />
                <MedyaSecici etiket="Logo" deger={d.logo} degistir={(v) => deg({ logo: v })} ipucu="Boşsa sitenin yerleşik ADN Yazılım logosu kullanılır. SVG ya da PNG önerilir." />
                <MedyaSecici etiket="Favicon" deger={d.favicon} degistir={(v) => deg({ favicon: v })} ipucu="Kare PNG/ICO. Boşsa yerleşik simge kullanılır." />
              </div>
            </Kart>
            <Kart baslik="İletişim">
              <div className="yp-form">
                <Alan etiket="E-posta" tip="email" deger={d.eposta} degistir={(v) => deg({ eposta: v || undefined })} azami={160} hata={h.eposta} />
                <Alan etiket="Telefon" deger={d.telefon} degistir={(v) => deg({ telefon: v || undefined })} azami={30} hata={h.telefon} yerTutucu="+90 …" />
                <Alan genis etiket="Alt bilgi metni" cokSatir={2} deger={d.altBilgiMetni} degistir={(v) => deg({ altBilgiMetni: v || undefined })} azami={300} hata={h.altBilgiMetni} />
                <Onay etiket="Alt bilgide gizlilik politikası bağlantısı" deger={d.gizlilikBaglantisi} degistir={(v) => deg({ gizlilikBaglantisi: v })} />
                <Onay etiket="Alt bilgide KVKK aydınlatma metni bağlantısı" deger={d.kvkkBaglantisi} degistir={(v) => deg({ kvkkBaglantisi: v })} />
              </div>
            </Kart>
            <Kart baslik="Sosyal medya">
              {d.sosyal.map((s, i) => (
                <div key={i} className="yp-form" style={{ marginBottom: "0.75rem" }}>
                  <Alan etiket="Ad" deger={s.ad} degistir={(v) => deg({ sosyal: d.sosyal.map((x, j) => (j === i ? { ...x, ad: v } : x)) })} azami={40} yerTutucu="LinkedIn" hata={h[`sosyal.${i}.ad`]} />
                  <Alan etiket="Adres" deger={s.url} degistir={(v) => deg({ sosyal: d.sosyal.map((x, j) => (j === i ? { ...x, url: v } : x)) })} azami={300} yerTutucu="https://…" hata={h[`sosyal.${i}.url`]} />
                  <div className="yp-tam"><Dugme kucuk tur="hayalet" onClick={() => deg({ sosyal: d.sosyal.filter((_, j) => j !== i) })}>Kaldır</Dugme></div>
                </div>
              ))}
              <Dugme kucuk onClick={() => deg({ sosyal: [...d.sosyal, { ad: "", url: "" }] })} devreDisi={d.sosyal.length >= 10}>+ Bağlantı ekle</Dugme>
            </Kart>
          </>
        )}
      </AyarDuzenleyici>
    </>
  );
}
