// /api/* yönlendiricisi. Her yönetim ucu: oturum + rol izni + (durum değiştiren isteklerde) CSRF denetimi — SUNUCU tarafında.
// Panelin gizli bir adreste olması güvenlik sayılmaz; yetkisiz istekler burada reddedilir.
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { Baglam, Izin, Ortam } from "./tipler.ts";
import { IstekHatasi, hataYaniti, json } from "./yanit.ts";
import { csrfDenetle, izinVarMi, oturumGetir } from "./kimlik.ts";
import * as I from "./icerik.ts";
import * as M from "./medya.ts";
import * as B from "./basvuru.ts";
import * as D from "./demo.ts";
import * as DB from "./demo-baglanti.ts";
import * as K from "./kullanicilar.ts";
import * as Y from "./yayin.ts";
import * as O from "./ozet.ts";
import * as YD from "./yedek.ts";
import * as IA from "./iki-adim.ts";
import * as L from "./lisans.ts";
import * as ST from "./studyo.ts";
import * as E from "./etkinlestirme.ts";
import * as PK from "./parola.ts";

type Yontem = "GET" | "POST" | "PUT" | "DELETE";
type Rota =
  | { y: Yontem[]; yol: string; acik: (c: AcikIstek) => Promise<Response> }
  | { y: Yontem[]; yol: string; izin: Izin | "oturum"; f: (c: YonetimIstegi) => Promise<Response> };

const G: Yontem[] = ["GET"], P: Yontem[] = ["POST"], U: Yontem[] = ["PUT"], S: Yontem[] = ["DELETE"];

export const ROTALAR: Rota[] = [
  // ---- herkese açık ----
  { y: P, yol: "/api/talep", acik: B.basvuruAl },
  { y: G, yol: "/api/demo/guncel", acik: D.demoGuncelAcik },
  { y: G, yol: "/api/demo/baglanti/:belirtec", acik: DB.baglantiIndir }, // kişiye özel, süreli; herkese açık indirme yok
  { y: G, yol: "/api/yayin/paket", acik: Y.paketUcu },          // Bearer YAYIN_OKUMA_ANAHTARI
  { y: G, yol: "/api/yedek/betik", acik: YD.yedekBetikUcu },     // Bearer YEDEK_ANAHTARI
  { y: G, yol: "/api/studyo/talepler", acik: ST.studyoTalepler }, // Bearer: panelden oluşturulan Stüdyo bağlantısı
  { y: P, yol: "/api/studyo/lisans", acik: ST.studyoLisans },
  { y: G, yol: "/api/studyo/iptaller", acik: ST.studyoIptaller },
  { y: P, yol: "/api/studyo/iptal-listesi", acik: ST.studyoIptalListesi },
  { y: P, yol: "/api/erp/etkinlestir", acik: E.etkinlestir },     // tek kullanımlık kod; deneme sayısı sınırlı
  { y: P, yol: "/api/erp/durum", acik: E.kurulumDurumu },         // Bearer: kurulumun kendi belirteci
  { y: P, yol: "/api/parola/kayit", acik: PK.parolaKayit },       // ADN ERP / ADN İK "parolamı unuttum"; deneme sayısı sınırlı
  { y: P, yol: "/api/parola/kayit-onay", acik: PK.parolaKayitOnay },
  { y: P, yol: "/api/parola/kaldir", acik: PK.parolaKaldir },
  { y: P, yol: "/api/parola/iste", acik: PK.parolaIste },
  { y: P, yol: "/api/parola/goster", acik: PK.parolaGoster },
  { y: G, yol: "/api/yonetim/kurulum", acik: K.kurulumDurumu },
  { y: P, yol: "/api/yonetim/kurulum", acik: K.kurulum },
  { y: P, yol: "/api/yonetim/giris", acik: K.giris },
  { y: P, yol: "/api/yonetim/cikis", acik: K.cikis },
  { y: P, yol: "/api/yonetim/sifirlama-iste", acik: K.sifirlamaIste },
  { y: P, yol: "/api/yonetim/sifirla", acik: K.sifirla },

  // ---- oturum ----
  { y: G, yol: "/api/yonetim/ben", izin: "oturum", f: K.ben },
  { y: P, yol: "/api/yonetim/parola", izin: "oturum", f: K.parolaDegistir },
  { y: G, yol: "/api/yonetim/oturumlar", izin: "oturum", f: K.oturumlarim },
  { y: P, yol: "/api/yonetim/oturumlar/digerlerini-kapat", izin: "oturum", f: K.digerOturumlariKapat },
  { y: G, yol: "/api/yonetim/iki-adim", izin: "oturum", f: IA.ikiAdimDurum },
  { y: P, yol: "/api/yonetim/iki-adim/baslat", izin: "oturum", f: IA.ikiAdimBaslat },
  { y: P, yol: "/api/yonetim/iki-adim/etkinlestir", izin: "oturum", f: IA.ikiAdimEtkinlestir },
  { y: P, yol: "/api/yonetim/iki-adim/kapat", izin: "oturum", f: IA.ikiAdimKapat },
  { y: G, yol: "/api/yonetim/ozet", izin: "ozet", f: O.ozet },

  // ---- içerik ----
  { y: G, yol: "/api/yonetim/sayfalar", izin: "icerik", f: I.sayfaListe },
  { y: P, yol: "/api/yonetim/sayfalar", izin: "icerik", f: I.sayfaOlustur },
  { y: G, yol: "/api/yonetim/sayfalar/:id", izin: "icerik", f: I.sayfaGetir },
  { y: U, yol: "/api/yonetim/sayfalar/:id", izin: "icerik", f: I.sayfaKaydet },
  { y: S, yol: "/api/yonetim/sayfalar/:id", izin: "icerik", f: I.sayfaSil },
  { y: P, yol: "/api/yonetim/sayfalar/:id/yayinla", izin: "icerik", f: I.sayfaYayinla },
  { y: P, yol: "/api/yonetim/sayfalar/:id/yayindan-kaldir", izin: "icerik", f: I.sayfaYayindanKaldir },
  { y: P, yol: "/api/yonetim/sayfalar/:id/geri-yukle", izin: "icerik", f: I.sayfaGeriYukle },
  { y: S, yol: "/api/yonetim/sayfalar/:id/kalici", izin: "icerik", f: I.sayfaKaliciSil },
  { y: G, yol: "/api/yonetim/makaleler", izin: "icerik", f: I.makaleListe },
  { y: P, yol: "/api/yonetim/makaleler", izin: "icerik", f: I.makaleOlustur },
  { y: G, yol: "/api/yonetim/makaleler/:id", izin: "icerik", f: I.makaleGetir },
  { y: U, yol: "/api/yonetim/makaleler/:id", izin: "icerik", f: I.makaleKaydet },
  { y: S, yol: "/api/yonetim/makaleler/:id", izin: "icerik", f: I.makaleSil },
  { y: P, yol: "/api/yonetim/makaleler/:id/yayinla", izin: "icerik", f: I.makaleYayinla },
  { y: P, yol: "/api/yonetim/makaleler/:id/yayindan-kaldir", izin: "icerik", f: I.makaleYayindanKaldir },
  { y: P, yol: "/api/yonetim/makaleler/:id/geri-yukle", izin: "icerik", f: I.makaleGeriYukle },
  { y: S, yol: "/api/yonetim/makaleler/:id/kalici", izin: "icerik", f: I.makaleKaliciSil },
  { y: G, yol: "/api/yonetim/revizyon/:tur/:id/:rid", izin: "icerik", f: I.revizyonGetir },
  { y: P, yol: "/api/yonetim/revizyon/:tur/:id/:rid/geri-al", izin: "icerik", f: I.revizyonGeriAl },
  { y: G, yol: "/api/yonetim/taksonomi", izin: "icerik", f: I.kategoriListe },
  { y: P, yol: "/api/yonetim/taksonomi/:tur", izin: "icerik", f: I.taksonomiKaydet },
  { y: U, yol: "/api/yonetim/taksonomi/:tur/:id", izin: "icerik", f: I.taksonomiKaydet },
  { y: S, yol: "/api/yonetim/taksonomi/:tur/:id", izin: "icerik", f: I.taksonomiSil },
  { y: G, yol: "/api/yonetim/yonlendirmeler", izin: "icerik", f: I.yonlendirmeListe },
  { y: P, yol: "/api/yonetim/yonlendirmeler", izin: "icerik", f: I.yonlendirmeKaydet },
  { y: S, yol: "/api/yonetim/yonlendirmeler/:id", izin: "icerik", f: I.yonlendirmeSil },
  { y: G, yol: "/api/yonetim/ayarlar/:anahtar", izin: "icerik", f: I.ayarGetir },
  { y: U, yol: "/api/yonetim/ayarlar/:anahtar", izin: "ayar", f: I.ayarKaydet },
  { y: P, yol: "/api/yonetim/ayarlar/:anahtar/yayinla", izin: "ayar", f: I.ayarYayinla },

  // ---- medya ----
  { y: G, yol: "/api/yonetim/medya", izin: "medya", f: M.medyaListe },
  { y: P, yol: "/api/yonetim/medya", izin: "medya", f: M.medyaYukle },
  { y: G, yol: "/api/yonetim/medya/:id", izin: "medya", f: M.medyaGetir },
  { y: U, yol: "/api/yonetim/medya/:id", izin: "medya", f: M.medyaGuncelle },
  { y: S, yol: "/api/yonetim/medya/:id", izin: "medya", f: M.medyaSil },
  { y: P, yol: "/api/yonetim/medya/:id/geri-yukle", izin: "medya", f: M.medyaGeriYukle },

  // ---- başvurular ----
  { y: G, yol: "/api/yonetim/basvurular", izin: "basvuru", f: B.basvuruListe },
  { y: G, yol: "/api/yonetim/basvurular.csv", izin: "basvuru", f: B.basvuruCsv },
  { y: P, yol: "/api/yonetim/basvurular/saklama", izin: "basvuru", f: B.saklamaTemizle },
  { y: G, yol: "/api/yonetim/basvurular/:id", izin: "basvuru", f: B.basvuruGetir },
  { y: P, yol: "/api/yonetim/basvurular/:id/durum", izin: "basvuru", f: B.basvuruDurum },
  { y: P, yol: "/api/yonetim/basvurular/:id/not", izin: "basvuru", f: B.basvuruNot },
  { y: P, yol: "/api/yonetim/basvurular/:id/anonimlestir", izin: "basvuru", f: B.basvuruAnonimlestir },
  { y: P, yol: "/api/yonetim/basvurular/:id/bildirim", izin: "basvuru", f: B.bildirimYeniden },
  { y: G, yol: "/api/yonetim/basvurular/:id/demo-baglantilari", izin: "basvuru", f: DB.baglantiListe },
  { y: P, yol: "/api/yonetim/basvurular/:id/demo-baglantilari", izin: "basvuru", f: DB.baglantiUret },
  { y: P, yol: "/api/yonetim/demo-baglantilari/:id/iptal", izin: "basvuru", f: DB.baglantiIptal },

  // ---- lisanslar ("lisans" izni ayrıca iki adımlı doğrulama ister) ----
  { y: G, yol: "/api/yonetim/lisans/ozet", izin: "lisans", f: L.lisansOzet },
  { y: G, yol: "/api/yonetim/lisans/musteriler", izin: "lisans", f: L.musteriListe },
  { y: P, yol: "/api/yonetim/lisans/musteriler", izin: "lisans", f: L.musteriEkle },
  { y: G, yol: "/api/yonetim/lisans/musteriler/:id", izin: "lisans", f: L.musteriGetir },
  { y: U, yol: "/api/yonetim/lisans/musteriler/:id", izin: "lisans", f: L.musteriGuncelle },
  { y: S, yol: "/api/yonetim/lisans/musteriler/:id", izin: "lisans", f: L.musteriSil },
  { y: G, yol: "/api/yonetim/lisans/talepler", izin: "lisans", f: L.talepListe },
  { y: P, yol: "/api/yonetim/lisans/talepler", izin: "lisans", f: L.talepOlustur },
  { y: P, yol: "/api/yonetim/lisans/talep-dosyasi", izin: "lisans", f: L.talepDosyaYukle },
  { y: G, yol: "/api/yonetim/lisans/talepler/:id/dosya", izin: "lisans", f: L.talepDosyaIndir },
  { y: P, yol: "/api/yonetim/lisans/talepler/:id/iptal", izin: "lisans", f: L.talepIptal },
  { y: G, yol: "/api/yonetim/lisans/lisanslar", izin: "lisans", f: L.lisansListe },
  { y: P, yol: "/api/yonetim/lisans/lisanslar", izin: "lisans", f: L.lisansYukle },
  { y: G, yol: "/api/yonetim/lisans/lisanslar/:id/dosya", izin: "lisans", f: L.lisansDosyaIndir },
  { y: P, yol: "/api/yonetim/lisans/lisanslar/:id/iptal", izin: "lisans", f: L.lisansIptal },
  { y: G, yol: "/api/yonetim/lisans/studyo", izin: "lisans", f: ST.baglantiListe },
  { y: P, yol: "/api/yonetim/lisans/studyo", izin: "lisans", f: ST.baglantiOlustur },
  { y: S, yol: "/api/yonetim/lisans/studyo/:id", izin: "lisans", f: ST.baglantiKaldir },
  { y: P, yol: "/api/yonetim/lisans/musteriler/:id/kodlar", izin: "lisans", f: E.kodUret },
  { y: P, yol: "/api/yonetim/lisans/kodlar/:id/iptal", izin: "lisans", f: E.kodIptal },
  { y: G, yol: "/api/yonetim/lisans/kurulumlar", izin: "lisans", f: E.kurulumListe },
  { y: S, yol: "/api/yonetim/lisans/kurulumlar/:id", izin: "lisans", f: E.kurulumKaldir },

  // ---- demo ----
  { y: G, yol: "/api/yonetim/demo", izin: "demo", f: D.demoListe },
  { y: P, yol: "/api/yonetim/demo", izin: "demo", f: D.demoOlustur },
  { y: G, yol: "/api/yonetim/demo/:id", izin: "demo", f: D.demoGetir },
  { y: U, yol: "/api/yonetim/demo/:id", izin: "demo", f: D.demoBilgiGuncelle },
  { y: S, yol: "/api/yonetim/demo/:id", izin: "demo", f: D.demoSil },
  { y: P, yol: "/api/yonetim/demo/:id/yukleme", izin: "demo", f: D.yuklemeBaslat },
  { y: U, yol: "/api/yonetim/demo/:id/yukleme", izin: "demo", f: D.yuklemeParca },
  { y: P, yol: "/api/yonetim/demo/:id/yukleme/tamamla", izin: "demo", f: D.yuklemeTamamla },
  { y: S, yol: "/api/yonetim/demo/:id/yukleme", izin: "demo", f: D.yuklemeIptal },
  { y: G, yol: "/api/yonetim/demo/:id/dosya", izin: "demo", f: D.demoDosyaYonetim },
  { y: P, yol: "/api/yonetim/demo/:id/dogrula", izin: "demo", f: D.demoDogrula },
  { y: P, yol: "/api/yonetim/demo/:id/yayinla", izin: "demo", f: D.demoYayinla },
  { y: P, yol: "/api/yonetim/demo/:id/guncel", izin: "demo", f: D.demoGuncelYap },
  { y: P, yol: "/api/yonetim/demo/:id/arsivle", izin: "demo", f: D.demoArsivle },
  { y: P, yol: "/api/yonetim/demo/:id/geri-al", izin: "demo", f: D.demoGeriAl },

  // ---- yayın ----
  { y: G, yol: "/api/yonetim/yayin", izin: "yayin", f: Y.yayinDurumu },
  { y: P, yol: "/api/yonetim/yayin", izin: "yayin", f: Y.yayinTetikle },

  // ---- yönetici ----
  { y: G, yol: "/api/yonetim/kullanicilar", izin: "kullanici", f: K.kullaniciListe },
  { y: P, yol: "/api/yonetim/kullanicilar", izin: "kullanici", f: K.kullaniciEkle },
  { y: U, yol: "/api/yonetim/kullanicilar/:id", izin: "kullanici", f: K.kullaniciGuncelle },
  { y: P, yol: "/api/yonetim/kullanicilar/:id/sifirlama", izin: "kullanici", f: K.kullaniciSifirlamaBaglantisi },
  { y: P, yol: "/api/yonetim/kullanicilar/:id/oturumlari-kapat", izin: "kullanici", f: K.kullaniciOturumlariniKapat },
  { y: P, yol: "/api/yonetim/kullanicilar/:id/iki-adim-sifirla", izin: "kullanici", f: IA.ikiAdimSifirla },
  { y: G, yol: "/api/yonetim/denetim", izin: "denetim", f: O.denetimListe },
  { y: G, yol: "/api/yonetim/yedek", izin: "yedek", f: YD.yedekIndir },
  { y: G, yol: "/api/yonetim/yedek/liste", izin: "yedek", f: YD.yedekListe },
  { y: G, yol: "/api/yonetim/yedek/r2", izin: "yedek", f: YD.r2YedekIndir },
  { y: P, yol: "/api/yonetim/yedek/geri-yukle", izin: "yedek", f: YD.yedekGeriYukle },
];

function eslestir(desen: string, yol: string): Record<string, string> | null {
  const a = desen.split("/"), b = yol.replace(/\/+$/, "").split("/");
  if (a.length !== b.length) return null;
  const p: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    const d = a[i]!, v = b[i]!;
    if (d.startsWith(":")) { if (!v || v.length > 80 || !/^[A-Za-z0-9._-]+$/.test(v)) return null; p[d.slice(1)] = v; }
    else if (d !== v) return null;
  }
  return p;
}

export async function apiIsle(istek: Request, ortam: Ortam, ctx: Baglam): Promise<Response> {
  try {
    const url = new URL(istek.url);
    const yontem = istek.method === "HEAD" ? "GET" : istek.method;
    let yolVar = false;
    for (const r of ROTALAR) {
      const p = eslestir(r.yol, url.pathname);
      if (!p) continue;
      yolVar = true;
      if (!r.y.includes(yontem as Yontem)) continue;
      if ("acik" in r) {
        // Açık uçlarda da durum değiştiren yönetim istekleri (giriş, kurulum, sıfırlama) CSRF denetiminden geçer.
        if (url.pathname.startsWith("/api/yonetim/")) csrfDenetle(istek, ortam);
        return await r.acik({ ortam, istek, url, p, ctx });
      }
      const k = await oturumGetir(ortam, istek);
      if (!k) throw new IstekHatasi(401, "oturum", "Oturum açmanız gerekiyor.");
      if (r.izin !== "oturum" && !izinVarMi(k.rol, r.izin)) throw new IstekHatasi(403, "yetki", "Bu işlem için yetkiniz yok.");
      csrfDenetle(istek, ortam);
      if (r.izin === "lisans") IA.ikiAdimIste({ k });
      return await r.f({ ortam, istek, url, p, k, ctx });
    }
    return yolVar ? json({ hata: "yontem", mesaj: "Bu yöntem desteklenmiyor." }, 405) : json({ hata: "yok", mesaj: "Bulunamadı." }, 404);
  } catch (e) {
    return hataYaniti(e);
  }
}

/** /admin/* sayfaları: oturum yoksa giriş ekranına yönlendirilir (giriş/kurulum/sıfırlama ekranları hariç). */
export const ACIK_YONETIM_SAYFALARI = ["/admin/giris/", "/admin/kurulum/", "/admin/sifre-sifirla/"];
export async function yonetimSayfaKapisi(istek: Request, ortam: Ortam, sonraki: () => Promise<Response>): Promise<Response> {
  const url = new URL(istek.url);
  const yol = url.pathname.endsWith("/") || url.pathname.includes(".") ? url.pathname : url.pathname + "/";
  const statik = /\.(js|css|woff2|png|svg|ico|txt|json)$/.test(url.pathname) && !url.pathname.endsWith(".txt");
  if (statik || ACIK_YONETIM_SAYFALARI.some((a) => yol.startsWith(a))) return ekBasliklar(await sonraki());
  const k = await oturumGetir(ortam, istek).catch(() => null);
  if (!k) return new Response(null, { status: 302, headers: { location: `/admin/giris/?donus=${encodeURIComponent(url.pathname)}`, "cache-control": "no-store" } });
  return ekBasliklar(await sonraki());
}
function ekBasliklar(r: Response): Response {
  const y = new Response(r.body, r);
  y.headers.set("cache-control", "no-store");
  y.headers.set("x-robots-tag", "noindex, nofollow");
  y.headers.set("x-frame-options", "DENY");
  y.headers.set("referrer-policy", "same-origin");
  return y;
}
