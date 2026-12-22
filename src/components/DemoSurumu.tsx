// Yönetim panelinde yayınlanmış güncel ADN ERP demo sürümü. Panelde güncel sürüm yoksa hiçbir şey göstermez.
// Sitede herkese açık indirme bağlantısı YOKTUR: dosya, demo talep formunu dolduran kişiye verilen kişiye özel, süreli bağlantıyla indirilir.
import { boyutYaz, demoSurumleri, guncelDemo } from "@/lib/icerik";
import { tarihYaz } from "@/lib/kaynaklar";
import { markdownIsle } from "@/lib/markdown";

export function DemoSurumu({ formAyniSayfada = false }: { formAyniSayfada?: boolean }) {
  const d = guncelDemo();
  if (!d || !d.indirilebilir) return null;
  const gida = demoSurumleri().find((x) => x.surum.endsWith("-gida") && x.durum === "yayinda");
  const eski = demoSurumleri().filter((x) => x.surum !== d.surum && !x.surum.endsWith("-gida")).slice(0, 5);
  return (
    <section className="kap bolum--siki" aria-labelledby="demo-surum-b">
      <div className="demo-surum">
        <p className="etiket">İndirilebilir demo</p>
        <h2 id="demo-surum-b" className="baslik-3">ADN ERP {d.surum}</h2>
        {d.aciklama ? <p>{d.aciklama}</p> : null}
        <dl>
          <dt>Sürüm tarihi</dt><dd><time dateTime={d.surumTarihi}>{tarihYaz(d.surumTarihi)}</time></dd>
          {d.dosyaAdi ? <><dt>Dosya</dt><dd>{d.dosyaAdi}{d.boyut ? ` (${boyutYaz(d.boyut)})` : ""}</dd></> : null}
          {d.sha256 ? <><dt>SHA-256</dt><dd><code>{d.sha256}</code></dd></> : null}
        </dl>
        <p>Demo talep formunu doldurduğunuzda size özel indirme bağlantısı hemen gösterilir. Bağlantı sınırlı süre ve sınırlı sayıda indirme için geçerlidir.</p>
        <p>Kurulumdan sonra giriş: kullanıcı adı <strong>demo</strong>, parola <strong>demo</strong>.</p>
        {gida ? <p>Gıda üreticileri için ayrı bir demo hazırladık: formda sektör olarak “Gıda üretimi” seçerseniz örnek gıda fabrikası verileriyle gelen sürümü alırsınız.</p> : null}
        <p className="kucuk">İndirdiğiniz dosyanın bütünlüğünü Windows’ta <code>certutil -hashfile dosya.exe SHA256</code> komutuyla yukarıdaki değerle karşılaştırarak doğrulayabilirsiniz.</p>
        <div className="dugmeler"><a className="dugme" href={formAyniSayfada ? "#demo-formu" : "/adn-erp-demo/#demo-formu"}>Demo indirme bağlantısı al</a></div>
        {d.degisiklikNotlari ? (
          <details>
            <summary>Bu sürümdeki değişiklikler</summary>
            <div className="metin ust-bosluk-3" dangerouslySetInnerHTML={{ __html: markdownIsle(d.degisiklikNotlari, { basliklar: false }).html }} />
          </details>
        ) : null}
        {eski.length ? (
          <details>
            <summary>Önceki sürümler</summary>
            <ul className="ust-bosluk-3">{eski.map((x) => <li key={x.surum}>{x.surum} — {tarihYaz(x.surumTarihi)}{x.durum === "arsiv" ? " (arşiv)" : ""}</li>)}</ul>
          </details>
        ) : null}
      </div>
    </section>
  );
}
