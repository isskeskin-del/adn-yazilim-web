// Ürün kataloğu (PDF). Dosya D:\\ADN\\KATALOG_2026_12_28 kaynağından üretilir; yenilenince aynı adla değiştirilir, sayfa, boyut ve ?s= tarihi (önbelleği aşar) burada güncellenir.
export const KATALOG = { yol: "/belgeler/adn-erp-urun-katalogu.pdf?s=20261228", sayfa: 36, boyut: "8 MB", surum: "Aralık 2026" } as const;

export function KatalogBandi() {
  return (
    <section className="bolum kemik" aria-labelledby="katalog-b">
      <div className="kap katalog-bandi">
        <a className="katalog-bandi__kapak" href={KATALOG.yol} tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/urun/katalog-kapak-2026-12-28.webp" width={640} height={905} alt="" loading="lazy" decoding="async" />
        </a>
        <div>
          <p className="etiket">Ürün kataloğu</p>
          <h2 id="katalog-b" className="baslik-2">ADN ERP’yi baştan sona inceleyin.</h2>
          <p className="ust-bosluk-5">Modüller, gerçek ekran görüntüleri, sektör çözümleri, paket karşılaştırması, lisans modeli ve geçiş adımları tek dosyada. Form doldurmanız gerekmez.</p>
          <div className="dugmeler ust-bosluk-6">
            <a className="dugme dugme--oksuz" href={KATALOG.yol}>Kataloğu açın (PDF)</a>
            <a className="dugme dugme--ikincil dugme--oksuz" href={KATALOG.yol} download="ADN-ERP-Urun-Katalogu.pdf">Bilgisayara indirin</a>
          </div>
          <p className="kucuk ust-bosluk-5">{KATALOG.sayfa} sayfa, {KATALOG.boyut}, {KATALOG.surum}. Ekranlardaki firma, kişi ve tutarlar temsilîdir.</p>
        </div>
      </div>
    </section>
  );
}
