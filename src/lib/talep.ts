// Form talebi şeması ve doğrulaması — TEK KAYNAK. Tarayıcı (ön kontrol) ve sunucu (functions/api/talep.ts, asıl kontrol) aynı kodu kullanır.
// Bu dosya Cloudflare Pages Functions tarafından da derlendiği için yalnız göreli içe aktarım ve platformdan bağımsız kod içerir.

export const TALEP_TURLERI = ["genel", "proje", "entegrasyon", "demo", "teklif", "isbirligi", "diger"] as const;
export type TalepTuru = (typeof TALEP_TURLERI)[number];

export const TALEP_TURU_AD: Record<TalepTuru, string> = {
  genel: "Genel iletişim",
  proje: "Özel yazılım projesi",
  entegrasyon: "Entegrasyon / veri aktarımı",
  demo: "ADN ERP demo talebi",
  teklif: "Fiyat teklifi",
  isbirligi: "İş birliği",
  diger: "Diğer",
};

/** Genel iletişim formunda kullanıcının seçebildiği konu kategorileri. */
export const ILETISIM_KATEGORILERI: TalepTuru[] = ["genel", "isbirligi", "diger"];

export const SINIR = { ad: 100, eposta: 160, telefon: 30, sirket: 140, kisa: 160, mesaj: 4000, minDolum: 3000, maxYas: 1000 * 60 * 60 * 6 } as const;

export const SECENEKLER = {
  hizmet: ["Özel yazılım", "Masaüstü uygulama", "Web uygulaması", "Yazılım entegrasyonu", "Veri aktarımı", "Süreç otomasyonu", "Veri analitiği", "Yapay zekâ", "Henüz emin değilim"],
  zaman: ["Hemen", "1–3 ay içinde", "3–6 ay içinde", "Araştırma aşamasındayım"],
  sektor: ["Üretim", "Gıda üretimi", "Toptan ticaret", "Perakende", "İnşaat", "Hizmet", "Diğer"],
  kullanici: ["1–5", "6–25", "26–100", "100+"],
  paket: ["Başlangıç", "Profesyonel", "Kurumsal", "Henüz emin değilim"],
} as const;

export type TalepGirdisi = {
  tur: TalepTuru;
  ad: string; eposta: string; telefon?: string; sirket?: string;
  konu?: string; mesaj: string;
  hizmet?: string; zaman?: string; mevcutSistem?: string;
  sektor?: string; kullanici?: string; paket?: string;
  kvkk: boolean;          // aydınlatma metni okundu (zorunlu)
  pazarlama: boolean;     // ayrı, isteğe bağlı ticari ileti izni
  // bot önlemleri
  kaynakSayfa?: string;   // formun gönderildiği sayfa (yalnız site içi yol)
  web_sitesi?: string;    // bal küpü: insan doldurmaz
  baslangic?: number;     // form açılış zamanı (ms)
};

export type Hatalar = Partial<Record<keyof TalepGirdisi | "genel", string>>;
export type DogrulamaSonucu = { gecerli: true; veri: TalepGirdisi; bot: boolean } | { gecerli: false; hatalar: Hatalar };

const EPOSTA = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const TELEFON = /^[+0-9 ()-]{7,30}$/;
// Kontrol karakterleri ve başlık enjeksiyonu (CR/LF) tek satırlık alanlarda yasak.
const KONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
const SATIR_SONU = /[\r\n]/;

const metin = (v: unknown) => (typeof v === "string" ? v.normalize("NFC").trim() : "");

function tekSatir(v: unknown, alan: keyof TalepGirdisi, max: number, h: Hatalar, zorunlu = false, ad = "Bu alan") {
  const s = metin(v);
  if (!s) { if (zorunlu) h[alan] = `${ad} zorunludur.`; return undefined; }
  if (s.length > max) h[alan] = `${ad} en fazla ${max} karakter olabilir.`;
  else if (KONTROL.test(s) || SATIR_SONU.test(s)) h[alan] = `${ad} geçersiz karakter içeriyor.`;
  return s;
}
function secenek<T extends readonly string[]>(v: unknown, liste: T, alan: keyof TalepGirdisi, h: Hatalar, zorunlu: boolean, ad: string) {
  const s = metin(v);
  if (!s) { if (zorunlu) h[alan] = `${ad} seçiniz.`; return undefined; }
  if (!(liste as readonly string[]).includes(s)) { h[alan] = `${ad} geçersiz.`; return undefined; }
  return s;
}

/** Ham girdiyi (JSON gövdesi ya da form verisi) doğrular. `simdi` test için verilebilir. */
export function talepDogrula(ham: unknown, simdi = Date.now()): DogrulamaSonucu {
  const g = (ham && typeof ham === "object" ? ham : {}) as Record<string, unknown>;
  const h: Hatalar = {};
  const tur = metin(g.tur) as TalepTuru;
  if (!TALEP_TURLERI.includes(tur)) return { gecerli: false, hatalar: { genel: "Geçersiz form türü." } };

  const ad = tekSatir(g.ad, "ad", SINIR.ad, h, true, "Ad soyad");
  const eposta = tekSatir(g.eposta, "eposta", SINIR.eposta, h, true, "E-posta");
  if (eposta && !h.eposta && !EPOSTA.test(eposta)) h.eposta = "Geçerli bir e-posta adresi giriniz.";
  const telefon = tekSatir(g.telefon, "telefon", SINIR.telefon, h, false, "Telefon");
  if (telefon && !h.telefon && !TELEFON.test(telefon)) h.telefon = "Telefon yalnız rakam, boşluk, +, -, ( ) içerebilir.";
  const sirket = tekSatir(g.sirket, "sirket", SINIR.sirket, h, tur === "demo", "Şirket adı");
  const konu = tekSatir(g.konu, "konu", SINIR.kisa, h, tur === "genel" || tur === "isbirligi" || tur === "diger", "Konu");
  const mevcutSistem = tekSatir(g.mevcutSistem, "mevcutSistem", SINIR.kisa, h, false, "Mevcut sistem");

  const mesajIstege = tur === "demo" || tur === "teklif";
  const mesajHam = typeof g.mesaj === "string" ? g.mesaj.normalize("NFC").replace(/\r\n/g, "\n").trim() : "";
  let mesaj = mesajHam;
  if (!mesaj) { if (!mesajIstege) h.mesaj = "Mesaj zorunludur."; }
  else if (mesaj.length > SINIR.mesaj) h.mesaj = `Mesaj en fazla ${SINIR.mesaj} karakter olabilir.`;
  else if (KONTROL.test(mesaj)) h.mesaj = "Mesaj geçersiz karakter içeriyor.";
  else if (!mesajIstege && mesaj.length < 10) h.mesaj = "Lütfen ihtiyacınızı birkaç cümleyle anlatın.";
  if (!mesaj) mesaj = "";

  const hizmet = secenek(g.hizmet, SECENEKLER.hizmet, "hizmet", h, tur === "proje", "Hizmet türü");
  const zaman = secenek(g.zaman, SECENEKLER.zaman, "zaman", h, false, "Zamanlama");
  const sektor = secenek(g.sektor, SECENEKLER.sektor, "sektor", h, mesajIstege, "Sektör");
  const kullanici = secenek(g.kullanici, SECENEKLER.kullanici, "kullanici", h, mesajIstege, "Kullanıcı sayısı");
  const paket = secenek(g.paket, SECENEKLER.paket, "paket", h, tur === "teklif", "Paket");

  const kvkk = g.kvkk === true || g.kvkk === "on" || g.kvkk === "true";
  if (!kvkk) h.kvkk = "Devam etmek için aydınlatma metnini okuduğunuzu onaylayınız.";
  const pazarlama = g.pazarlama === true || g.pazarlama === "on" || g.pazarlama === "true";
  const kaynakHam = metin(g.kaynakSayfa);
  const kaynakSayfa = /^\/[a-z0-9/-]{0,120}$/.test(kaynakHam) ? kaynakHam : undefined;

  // Bot işaretleri: hata olarak GÖSTERİLMEZ (botlara ipucu vermemek için); çağıran sessizce yutar.
  const balKupu = metin(g.web_sitesi);
  const baslangic = Number(g.baslangic);
  const sure = Number.isFinite(baslangic) ? simdi - baslangic : -1;
  const bot = Boolean(balKupu) || sure < SINIR.minDolum || sure > SINIR.maxYas;

  if (Object.keys(h).length) return { gecerli: false, hatalar: h };
  return {
    gecerli: true,
    bot,
    veri: { tur, ad: ad!, eposta: eposta!.toLowerCase(), telefon, sirket, konu, mesaj, hizmet, zaman, mevcutSistem, sektor, kullanici, paket, kvkk, pazarlama, kaynakSayfa },
  };
}

/** Bildirim e-postası/kayıt için düz metin özet (HTML değil: enjeksiyon yüzeyi yok). */
export function talepOzeti(v: TalepGirdisi, zaman: Date): string {
  const s = (ad: string, d?: string) => (d ? `${ad}: ${d}\n` : "");
  return (
    `Yeni talep — ${TALEP_TURU_AD[v.tur]}\n` +
    `Zaman: ${zaman.toISOString()}\n\n` +
    s("Ad soyad", v.ad) + s("E-posta", v.eposta) + s("Telefon", v.telefon) + s("Şirket", v.sirket) +
    s("Konu", v.konu) + s("Hizmet", v.hizmet) + s("Sektör", v.sektor) + s("Kullanıcı sayısı", v.kullanici) + s("Paket", v.paket) +
    s("Zamanlama", v.zaman) + s("Mevcut sistem", v.mevcutSistem) +
    `Aydınlatma metni okundu: evet\nTicari ileti izni: ${v.pazarlama ? "VERİLDİ" : "verilmedi"}\n\n` +
    (v.mesaj ? `Mesaj:\n${v.mesaj}\n` : "")
  );
}

/** Basit kayan pencere hız sınırı. Not: sunucusuz ortamda her örneğin kendi belleği vardır; asıl sınır barındırma katmanındaki kuralla verilir (DEPLOYMENT_GUIDE). */
export function hizSiniriOlustur(limit = 5, pencereMs = 10 * 60 * 1000) {
  const kayit = new Map<string, number[]>();
  return (anahtar: string, simdi = Date.now()) => {
    const liste = (kayit.get(anahtar) ?? []).filter((t) => simdi - t < pencereMs);
    if (liste.length >= limit) { kayit.set(anahtar, liste); return false; }
    liste.push(simdi); kayit.set(anahtar, liste);
    if (kayit.size > 5000) for (const [k, v] of kayit) if (!v.some((t) => simdi - t < pencereMs)) kayit.delete(k);
    return true;
  };
}
