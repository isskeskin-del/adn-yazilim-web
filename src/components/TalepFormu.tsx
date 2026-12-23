"use client";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { SECENEKLER, SINIR, TALEP_TURU_AD, talepDogrula, type Hatalar, type TalepTuru } from "@/lib/talep";

const TALEP_URL = process.env.NEXT_PUBLIC_TALEP_URL || "/api/talep";
const TURNSTILE = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

type DemoBaglantisi = { url: string; sonGecerlilik: string; azamiIndirme: number; surum: string; dosyaAdi: string | null; boyut: number | null; sha256: string | null; eposta: boolean };
type Durum = { tur: "bos" } | { tur: "gonderiliyor" } | { tur: "basarili"; demo?: DemoBaglantisi } | { tur: "hata"; mesaj: string };
const boyutYaz = (b: number) => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(2)} GB` : `${Math.max(1, Math.round(b / 1024 ** 2))} MB`);
type Props = { tur: TalepTuru; turSecimi?: TalepTuru[]; varsayilanHizmet?: string };

export function TalepFormu({ tur: ilkTur, turSecimi, varsayilanHizmet }: Props) {
  const kimlik = useId();
  const [tur, setTur] = useState<TalepTuru>(ilkTur);
  const [hatalar, setHatalar] = useState<Hatalar>({});
  const [durum, setDurum] = useState<Durum>({ tur: "bos" });
  const baslangic = useRef(0);
  const ozetRef = useRef<HTMLDivElement>(null);
  const durumRef = useRef<HTMLDivElement>(null);
  useEffect(() => { baslangic.current = Date.now(); }, []);

  const id = (ad: string) => `${kimlik}-${ad}`;
  const alanOz = (ad: keyof Hatalar) => (hatalar[ad] ? { "aria-invalid": true, "aria-describedby": id(`${ad}-hata`) } : {});
  const hataMetni = (ad: keyof Hatalar) => (hatalar[ad] ? <p className="form__hata" id={id(`${ad}-hata`)}>{hatalar[ad]}</p> : null);

  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const veri: Record<string, unknown> = Object.fromEntries(f.entries());
    veri.tur = tur;
    veri.kaynakSayfa = window.location.pathname;
    veri.kvkk = f.get("kvkk") === "on";
    veri.pazarlama = f.get("pazarlama") === "on";
    veri.baslangic = baslangic.current;
    const on = talepDogrula(veri);
    if (!on.gecerli) {
      setHatalar(on.hatalar);
      setDurum({ tur: "bos" });
      requestAnimationFrame(() => ozetRef.current?.focus());
      return;
    }
    setHatalar({});
    setDurum({ tur: "gonderiliyor" });
    try {
      const r = await fetch(TALEP_URL, { method: "POST", headers: { "content-type": "application/json", "x-adn-talep": "1" }, body: JSON.stringify(veri) });
      const j = (await r.json().catch(() => ({}))) as { tamam?: boolean; alanlar?: Hatalar; mesaj?: string; demo?: DemoBaglantisi };
      if (r.ok && j.tamam) { setDurum({ tur: "basarili", demo: j.demo }); (e.target as HTMLFormElement).reset(); }
      else if (r.status === 422 && j.alanlar) { setHatalar(j.alanlar); setDurum({ tur: "bos" }); requestAnimationFrame(() => ozetRef.current?.focus()); }
      else setDurum({ tur: "hata", mesaj: j.mesaj || "Talebiniz iletilemedi. Lütfen biraz sonra tekrar deneyin." });
    } catch {
      setDurum({ tur: "hata", mesaj: "Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin." });
    }
    requestAnimationFrame(() => durumRef.current?.focus());
  }

  if (durum.tur === "basarili" && durum.demo) {
    const d = durum.demo;
    const son = new Date(d.sonGecerlilik).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short" });
    return (
      <div className="form__sonuc" role="status" tabIndex={-1} ref={durumRef}>
        <h2 className="baslik-3">Demo indirme bağlantınız hazır.</h2>
        <p>ADN ERP {d.surum}{d.dosyaAdi ? ` — ${d.dosyaAdi}` : ""}{d.boyut ? ` (${boyutYaz(d.boyut)})` : ""}</p>
        <div className="dugmeler ust-bosluk-4"><a className="dugme" href={d.url} rel="nofollow noopener">Demoyu indir</a></div>
        <p className="ust-bosluk-4">Kurulumdan sonra giriş: kullanıcı adı <strong>demo</strong>, parola <strong>demo</strong>.</p>
        <p className="kucuk ust-bosluk-4">Bu bağlantı size özeldir; {son} tarihine kadar ve en fazla {d.azamiIndirme} indirme için geçerlidir. Lütfen başkalarıyla paylaşmayın.{d.eposta ? " Aynı bağlantı e-posta adresinize de gönderildi." : ""}</p>
        {d.sha256 ? <p className="kucuk">SHA-256: <code style={{ wordBreak: "break-all" }}>{d.sha256}</code></p> : null}
        <p>Talebiniz de bize ulaştı; dilerseniz canlı gösterim için size döneceğiz.</p>
      </div>
    );
  }
  if (durum.tur === "basarili") {
    return (
      <div className="form__sonuc" role="status" tabIndex={-1} ref={durumRef}>
        <h2 className="baslik-3">Talebiniz bize ulaştı.</h2>
        <p>Teşekkür ederiz. İhtiyacınızı inceleyip verdiğiniz iletişim bilgisi üzerinden size döneceğiz.</p>
        <button type="button" className="dugme dugme--ikincil dugme--oksuz ust-bosluk-5" onClick={() => setDurum({ tur: "bos" })}>Yeni talep</button>
      </div>
    );
  }

  const hataListesi = Object.entries(hatalar);
  return (
    <form className="form" noValidate onSubmit={gonder} aria-describedby={id("not")}>
      {hataListesi.length ? (
        <div className="form__ozet" role="alert" tabIndex={-1} ref={ozetRef}>
          <p><strong>Formda düzeltilmesi gereken {hataListesi.length} alan var:</strong></p>
          <ul>{hataListesi.map(([k, v]) => <li key={k}>{k === "genel" ? v : <a href={`#${id(k)}`}>{v}</a>}</li>)}</ul>
        </div>
      ) : null}

      {turSecimi ? (
        <fieldset className="form__grup">
          <legend>Talep türü</legend>
          <div className="form__secim">
            {turSecimi.map((t) => (
              <label key={t}><input type="radio" name="_tur" value={t} checked={tur === t} onChange={() => setTur(t)} /> {TALEP_TURU_AD[t]}</label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="form__izgara">
        <div className="form__alan">
          <label htmlFor={id("ad")}>Ad soyad <span aria-hidden="true">*</span></label>
          <input id={id("ad")} name="ad" autoComplete="name" required maxLength={SINIR.ad} {...alanOz("ad")} />
          {hataMetni("ad")}
        </div>
        <div className="form__alan">
          <label htmlFor={id("eposta")}>E-posta <span aria-hidden="true">*</span></label>
          <input id={id("eposta")} name="eposta" type="email" autoComplete="email" required maxLength={SINIR.eposta} {...alanOz("eposta")} />
          {hataMetni("eposta")}
        </div>
        <div className="form__alan">
          <label htmlFor={id("telefon")}>Telefon <span className="form__ist">(isteğe bağlı)</span></label>
          <input id={id("telefon")} name="telefon" type="tel" autoComplete="tel" maxLength={SINIR.telefon} {...alanOz("telefon")} />
          {hataMetni("telefon")}
        </div>
        <div className="form__alan">
          <label htmlFor={id("sirket")}>Şirket {tur === "demo" ? <span aria-hidden="true">*</span> : <span className="form__ist">(isteğe bağlı)</span>}</label>
          <input id={id("sirket")} name="sirket" autoComplete="organization" maxLength={SINIR.sirket} required={tur === "demo"} {...alanOz("sirket")} />
          {hataMetni("sirket")}
        </div>

        {tur === "genel" || tur === "isbirligi" || tur === "diger" ? (
          <div className="form__alan form__alan--genis">
            <label htmlFor={id("konu")}>Konu <span aria-hidden="true">*</span></label>
            <input id={id("konu")} name="konu" required maxLength={SINIR.kisa} {...alanOz("konu")} />
            {hataMetni("konu")}
          </div>
        ) : null}

        {tur === "proje" || tur === "entegrasyon" ? (
          <>
            <div className="form__alan">
              <label htmlFor={id("hizmet")}>Hizmet türü {tur === "proje" ? <span aria-hidden="true">*</span> : <span className="form__ist">(isteğe bağlı)</span>}</label>
              <select id={id("hizmet")} name="hizmet" defaultValue={varsayilanHizmet ?? (tur === "entegrasyon" ? "Yazılım entegrasyonu" : "")} {...alanOz("hizmet")}>
                <option value="">Seçiniz</option>
                {SECENEKLER.hizmet.map((s) => <option key={s}>{s}</option>)}
              </select>
              {hataMetni("hizmet")}
            </div>
            <div className="form__alan">
              <label htmlFor={id("zaman")}>Ne zaman başlamak istersiniz? <span className="form__ist">(isteğe bağlı)</span></label>
              <select id={id("zaman")} name="zaman" defaultValue="" {...alanOz("zaman")}>
                <option value="">Seçiniz</option>
                {SECENEKLER.zaman.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </>
        ) : null}

        {tur === "teklif" ? (
          <div className="form__alan form__alan--genis">
            <label htmlFor={id("paket")}>Düşündüğünüz paket <span aria-hidden="true">*</span></label>
            <select id={id("paket")} name="paket" defaultValue="" {...alanOz("paket")}>
              <option value="">Seçiniz</option>
              {SECENEKLER.paket.map((s) => <option key={s}>{s}</option>)}
            </select>
            {hataMetni("paket")}
          </div>
        ) : null}

        {tur === "demo" || tur === "teklif" ? (
          <>
            <div className="form__alan">
              <label htmlFor={id("sektor")}>Sektör <span aria-hidden="true">*</span></label>
              <select id={id("sektor")} name="sektor" defaultValue="" {...alanOz("sektor")}>
                <option value="">Seçiniz</option>
                {SECENEKLER.sektor.map((s) => <option key={s}>{s}</option>)}
              </select>
              {hataMetni("sektor")}
            </div>
            <div className="form__alan">
              <label htmlFor={id("kullanici")}>Kullanıcı sayısı <span aria-hidden="true">*</span></label>
              <select id={id("kullanici")} name="kullanici" defaultValue="" {...alanOz("kullanici")}>
                <option value="">Seçiniz</option>
                {SECENEKLER.kullanici.map((s) => <option key={s}>{s}</option>)}
              </select>
              {hataMetni("kullanici")}
            </div>
          </>
        ) : null}

        {tur === "proje" || tur === "entegrasyon" || tur === "demo" || tur === "teklif" ? (
          <div className="form__alan form__alan--genis">
            <label htmlFor={id("mevcutSistem")}>Bugün kullandığınız program / sistem <span className="form__ist">(isteğe bağlı)</span></label>
            <input id={id("mevcutSistem")} name="mevcutSistem" maxLength={SINIR.kisa} placeholder={tur === "entegrasyon" ? "Örn. muhasebe programı + e-ticaret altyapısı" : "Örn. Excel, bir muhasebe programı"} {...alanOz("mevcutSistem")} />
            {hataMetni("mevcutSistem")}
          </div>
        ) : null}

        <div className="form__alan form__alan--genis">
          <label htmlFor={id("mesaj")}>
            {tur === "teklif" ? <>Teklife eklenmesini istedikleriniz: modül geliştirme, veri aktarımı, entegrasyon <span className="form__ist">(isteğe bağlı)</span></> : tur === "demo" ? <>Demoda özellikle görmek istedikleriniz <span className="form__ist">(isteğe bağlı)</span></> : tur === "entegrasyon" ? <>Hangi sistemler, hangi veri? <span aria-hidden="true">*</span></> : tur === "proje" ? <>İhtiyacınızı kısaca anlatın <span aria-hidden="true">*</span></> : <>Mesajınız <span aria-hidden="true">*</span></>}
          </label>
          <textarea id={id("mesaj")} name="mesaj" rows={6} maxLength={SINIR.mesaj} required={tur !== "demo" && tur !== "teklif"} {...alanOz("mesaj")} />
          {hataMetni("mesaj")}
        </div>
      </div>

      {/* Bal küpü: ekran okuyuculardan ve klavyeden gizli; insan doldurmaz. */}
      <div className="form__bal" aria-hidden="true">
        <label htmlFor={id("web_sitesi")}>Web siteniz</label>
        <input id={id("web_sitesi")} name="web_sitesi" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form__onaylar">
        <div className="form__onay">
          <input id={id("kvkk")} type="checkbox" name="kvkk" required {...alanOz("kvkk")} />
          <label htmlFor={id("kvkk")}><Link href="/kvkk-aydinlatma-metni/" target="_blank" rel="noopener">KVKK aydınlatma metnini</Link> okudum; talebimin yanıtlanması için iletişim bilgilerimin işlenmesini anladım. <span aria-hidden="true">*</span></label>
        </div>
        {hataMetni("kvkk")}
        <div className="form__onay">
          <input id={id("pazarlama")} type="checkbox" name="pazarlama" />
          <label htmlFor={id("pazarlama")}>ADN Yazılım’ın ürün ve hizmetleriyle ilgili bilgilendirme e-postaları göndermesine izin veriyorum. <span className="form__ist">(isteğe bağlı; talebinizin yanıtlanması bu izne bağlı değildir)</span></label>
        </div>
      </div>

      {TURNSTILE ? (<><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" /><div className="cf-turnstile" data-sitekey={TURNSTILE} data-language="tr" /></>) : null}

      <div className="form__alt">
        <button type="submit" className="dugme" disabled={durum.tur === "gonderiliyor"}>{durum.tur === "gonderiliyor" ? "Gönderiliyor…" : "Gönder"}</button>
        <p className="kucuk" id={id("not")}><span aria-hidden="true">*</span> işaretli alanlar zorunludur.</p>
      </div>
      <div ref={durumRef} tabIndex={-1} aria-live="polite">
        {durum.tur === "hata" ? <p className="form__ozet" role="alert">{durum.mesaj}</p> : null}
      </div>
    </form>
  );
}
