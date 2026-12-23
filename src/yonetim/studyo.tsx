"use client";
import { useState } from "react";
import { gonder, sil, tarih, tarihSaat } from "./api";
import { Alan, BilgiKutusu, Bos, Dugme, HataKutusu, Kart, Yukleniyor, hataMetni, useBildir, useOnayla, useVeri } from "./ui";

type Baglanti = { id: string; ad: string; olusturma: string; bitis: string; son_kullanim: string | null; kullanici_adi: string };

/** Lisans Stüdyosu'nun talepleri doğrudan alıp imzalı lisansı geri göndermesi için bağlantı anahtarı. */
export function StudyoBaglantisi() {
  const { veri, hata, yenile } = useVeri<{ baglantilar: Baglanti[] }>("lisans/studyo");
  const [f, setF] = useState({ ad: "ADN bilgisayarı", parola: "" }), [anahtar, setAnahtar] = useState<string | null>(null);
  const bildir = useBildir(), onayla = useOnayla();
  const olustur = async () => {
    try { const r = await gonder<{ anahtar: string }>("lisans/studyo", f); setAnahtar(r.anahtar); setF({ ...f, parola: "" }); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  const kopyala = async () => { try { await navigator.clipboard.writeText(anahtar!); bildir("basari", "Anahtar kopyalandı. Stüdyo'ya yapıştırın."); } catch { bildir("hata", "Kopyalanamadı; elle seçip kopyalayın."); } };
  const kaldir = async (b: Baglanti) => {
    if (!(await onayla({ baslik: "Bağlantıyı kaldır", tehlike: true, onayMetni: "Kaldır", metin: <p><strong>{b.ad}</strong> bağlantısı hemen geçersiz olur. Stüdyo&apos;yu yeniden bağlamak için yeni anahtar gerekir.</p> }))) return;
    try { await sil(`lisans/studyo/${b.id}`); bildir("basari", "Bağlantı kaldırıldı."); yenile(); } catch (e) { bildir("hata", hataMetni(e)); }
  };
  return (
    <div className="yp-iki">
      <Kart baslik="Açık bağlantılar">
        {hata ? <HataKutusu metin={hata} /> : !veri ? <Yukleniyor /> : !veri.baglantilar.length ? <Bos>Henüz bağlı Stüdyo yok.</Bos> : (
          <ul className="yp-akis">{veri.baglantilar.map((b) => (
            <li key={b.id}><span><strong>{b.ad}</strong> · {b.kullanici_adi}</span>
              <span className="yp-soluk yp-kucuk">Son kullanım {tarihSaat(b.son_kullanim)} · {new Date(b.bitis) < new Date() ? "Süresi doldu" : `${tarih(b.bitis)} tarihine kadar geçerli`}</span>
              <span><Dugme kucuk tur="tehlike" onClick={() => kaldir(b)}>Kaldır</Dugme></span></li>
          ))}</ul>
        )}
        <p className="yp-soluk yp-kucuk" style={{ marginTop: "1rem" }}>Bağlı Stüdyo yalnız bekleyen talepleri görür ve onların imzalı lisansını kaydeder. Lisansları imzalayan özel anahtar bilgisayarınızda kalır, siteye gönderilmez.</p>
      </Kart>
      <Kart baslik="Yeni bağlantı">
        {anahtar ? (
          <>
            <BilgiKutusu tur="uyari">Bu anahtar bir daha gösterilmez. Lisans Stüdyosu → <strong>8 · Site Talepleri</strong> → “Bağlantı anahtarını gir” ile yapıştırın.</BilgiKutusu>
            <pre className="yp-kod" style={{ whiteSpace: "pre-wrap", wordBreak: "break-all" }}>{anahtar}</pre>
            <div className="yp-eylemler ust-bosluk-4"><Dugme onClick={kopyala}>Kopyala</Dugme><Dugme tur="birincil" onClick={() => setAnahtar(null)}>Tamam</Dugme></div>
          </>
        ) : (
          <>
            <Alan etiket="Bağlantının adı" deger={f.ad} degistir={(ad) => setF({ ...f, ad })} azami={60} />
            <Alan etiket="Panel parolanız" tip="password" deger={f.parola} degistir={(parola) => setF({ ...f, parola })} otomatik="current-password" />
            <div className="ust-bosluk-4"><Dugme tur="birincil" onClick={olustur} devreDisi={!f.ad.trim() || !f.parola}>Bağlantı anahtarı oluştur</Dugme></div>
          </>
        )}
      </Kart>
    </div>
  );
}
