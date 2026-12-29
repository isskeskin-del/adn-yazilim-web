// Lisans belgesi: imza, biçim ve katalog denetimi (veritabanı yok). ERP'deki licensing/validator.py ile aynı kurallar.
// Yalnız AÇIK anahtar kullanılır; imzalama kodu ve özel anahtar bu projede YOKTUR.
import { LISANS_MODULLERI, LISANS_PAKETLERI, SINIRSIZ_BITIS } from "../src/lib/lisans-katalogu.ts";
import { IstekHatasi, hex } from "./yanit.ts";

export const TALEP_TURLERI = ["Yeni", "Yenileme", "Paket değişikliği"] as const;
export type LisansAlanlari = { lisansId: string; firmaId: string; unvan: string; paketKodu: string; moduller: string[]; maxKullanici: number; baslangic: string; bitis: string; guncellemeBitis: string | null };
export type LisansBelgesi = LisansAlanlari & { paketSurumu: number; tur: string; imzaZamani: string; metin: string };
/** `denemeGun`: süreli deneme lisansı talebi; yoksa standart lisans. */
export type TalepDosyasi = LisansAlanlari & { talepId: string; tur: string; denemeGun?: number | null };
/** Panelden verilen denemenin süresi (lisansın başladığı günden). */
export const DENEME_GUN = 30;

export const belgeHatasi = (m: string) => new IstekHatasi(422, "belge", m);
export const KIMLIK = /^[A-Za-z0-9._-]{3,80}$/;
const AZAMI = 64 * 1024;

/** Python json.dumps(sort_keys=True, separators=(",", ":"), ensure_ascii=True) ile bayt bayt aynı çıktı (imzalanan metin). */
export function kanonik(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(kanonik).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v).sort().map((k) => `${kanonik(k)}:${kanonik((v as Record<string, unknown>)[k])}`).join(",")}}`;
  return JSON.stringify(v).replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

const b64Coz = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function acikAnahtar(pem: string | undefined) {
  if (!pem) throw new IstekHatasi(503, "anahtar-yok", "Lisans doğrulama anahtarı (LISANS_GENEL_ANAHTAR) sunucuda tanımlı değil; lisans kaydedilemez.");
  try { return await crypto.subtle.importKey("spki", b64Coz(pem.replace(/-----[^-]+-----|\\n|\s/g, "")), { name: "Ed25519" }, true, ["verify"]); }
  catch { throw new IstekHatasi(503, "anahtar-bozuk", "LISANS_GENEL_ANAHTAR geçerli bir Ed25519 açık anahtarı değil."); }
}
/** Lisans Stüdyosu'nun gösterdiği parmak iziyle aynı biçim; anahtar yoksa ya da bozuksa null. */
export async function parmakIzi(pem: string | undefined): Promise<string | null> {
  try {
    const ham = (await crypto.subtle.exportKey("raw", await acikAnahtar(pem))) as ArrayBuffer;
    return hex(await crypto.subtle.digest("SHA-256", ham)).slice(0, 16).toUpperCase().match(/.{4}/g)!.join("-");
  } catch { return null; }
}

export function tarihDenetle(v: unknown, ad: string): string {
  const d = typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00Z`) : null;
  if (!d || Number.isNaN(+d) || d.toISOString().slice(0, 10) !== v) throw belgeHatasi(`${ad} geçersiz bir tarih.`);
  return v as string;
}
export function birYilSonra(gun: string): string {
  const yil = String(Number(gun.slice(0, 4)) + 1), ay = gun.slice(4);
  return ay === "-02-29" ? `${yil}-02-28` : yil + ay;
}

function jsonOku(metin: unknown, ad: string): Record<string, unknown> {
  if (typeof metin !== "string" || !metin.trim()) throw belgeHatasi(`${ad} boş.`);
  if (metin.length > AZAMI) throw belgeHatasi(`${ad} çok büyük.`);
  let v: unknown;
  try { v = JSON.parse(metin.replace(/^\uFEFF/, "")); } catch { throw belgeHatasi(`${ad} okunamadı (JSON değil).`); }
  if (!v || typeof v !== "object" || Array.isArray(v)) throw belgeHatasi(`${ad} beklenen biçimde değil.`);
  return v as Record<string, unknown>;
}

/** Paket/modül/kullanıcı/tarih kuralları. `yeni`: henüz imzalanmamış talep; birlikte çalışması gereken modüller de aranır (Stüdyo aynı kuralla imzalar). */
export function katalogDenetle(a: LisansAlanlari, yeni: boolean, paketSurumu?: number) {
  const p = Object.hasOwn(LISANS_PAKETLERI, a.paketKodu) ? LISANS_PAKETLERI[a.paketKodu]! : null;
  if (!p) throw belgeHatasi(`Paket katalogda yok: ${a.paketKodu}`);
  if (paketSurumu !== undefined && paketSurumu !== p.surum && !p.eskiSurumler.includes(paketSurumu)) throw belgeHatasi(`Desteklenmeyen paket sürümü: ${paketSurumu}. Site kataloğu güncel olmayabilir.`);
  const kume = new Set(a.moduller);
  const fazla = [...kume].filter((m) => !p.moduller.includes(m) && !p.ekModuller.includes(m));
  if (fazla.length) throw belgeHatasi(`${p.ad} paketinde bulunamayacak modül: ${fazla.join(", ")}`);
  const eksik = new Set([...kume].flatMap((m) => [...LISANS_MODULLERI[m]!.bagimli, ...(yeni ? LISANS_MODULLERI[m]!.birlikte : [])]).filter((m) => !kume.has(m)));
  if (!kume.size || eksik.size) throw belgeHatasi(kume.size ? `Bağımlı modül eksik: ${[...eksik].join(", ")}` : "Modül listesi boş.");
  if (a.maxKullanici > p.kullaniciUstSiniri) throw belgeHatasi(`${p.ad} paketinde en fazla ${p.kullaniciUstSiniri} kullanıcı olabilir.`);
  if (a.bitis < a.baslangic) throw belgeHatasi("Bitiş tarihi başlangıçtan önce olamaz.");
  if (a.guncellemeBitis && a.guncellemeBitis < a.baslangic) throw belgeHatasi("Güncelleme hakkının bitişi lisans başlangıcından önce olamaz.");
}

export function kimlikDenetle(v: unknown, ad: string): string {
  if (typeof v !== "string" || !KIMLIK.test(v)) throw belgeHatasi(`${ad} geçersiz.`);
  return v;
}
function alanlar(d: Record<string, unknown>): LisansAlanlari {
  const unvan = typeof d.musteri === "string" ? d.musteri.trim() : "";
  if (!unvan || unvan.length > 300) throw belgeHatasi("Müşteri unvanı eksik ya da çok uzun.");
  if (!Array.isArray(d.moduller) || !d.moduller.every((m) => typeof m === "string")) throw belgeHatasi("Modül listesi geçersiz.");
  if (!Number.isInteger(d.max_kullanici) || (d.max_kullanici as number) <= 0) throw belgeHatasi("Kullanıcı sayısı geçersiz.");
  return {
    lisansId: kimlikDenetle(d.lisans_id, "Lisans numarası"), firmaId: kimlikDenetle(d.firma_id, "Firma numarası"), unvan, paketKodu: String(d.paket_kodu),
    moduller: [...new Set(d.moduller as string[])].sort(), maxKullanici: d.max_kullanici as number,
    baslangic: tarihDenetle(d.baslangic, "Başlangıç"), bitis: tarihDenetle(d.bitis, "Bitiş"),
    guncellemeBitis: d.guncelleme_bitis === undefined || d.guncelleme_bitis === null ? null : tarihDenetle(d.guncelleme_bitis, "Güncelleme hakkı bitişi"),
  };
}

const imzaGecerli = async (anahtar: CryptoKey, yuk: unknown, imza: string) => {
  try { return await crypto.subtle.verify({ name: "Ed25519" }, anahtar, b64Coz(imza), new TextEncoder().encode(kanonik(yuk))); } catch { return false; }
};

/** Lisans Stüdyosu'nun imzaladığı iptal listesi (ERP'de licensing/iptal_listesi.py ile aynı biçim). */
export async function iptalListesiDogrula(metin: unknown, genelAnahtar: string | undefined) {
  const anahtar = await acikAnahtar(genelAnahtar), d = typeof metin === "string" && metin.length <= 256 * 1024 ? (() => { try { return JSON.parse(metin); } catch { return null; } })() : null;
  const y = d?.yuk;
  if (!y || typeof y !== "object" || typeof d.imza !== "string" || !(await imzaGecerli(anahtar, y, d.imza))) throw belgeHatasi("İptal listesinin imzası geçersiz.");
  if (y.surum !== 1 || y.tur !== "LISANS_IPTAL_LISTESI" || !Array.isArray(y.iptal_lisans_idleri) || !y.iptal_lisans_idleri.every((x: unknown) => typeof x === "string") || typeof y.olusturma !== "string") throw belgeHatasi("Bu dosya imzalı bir iptal listesi değil.");
  return { idler: y.iptal_lisans_idleri as string[], imzaZamani: y.olusturma as string, metin: JSON.stringify({ yuk: y, imza: d.imza }) };
}

export async function belgeDogrula(metin: unknown, genelAnahtar: string | undefined): Promise<LisansBelgesi> {
  const anahtar = await acikAnahtar(genelAnahtar);
  const d = jsonOku(metin, "Lisans dosyası");
  const yuk = d.yuk as Record<string, unknown>;
  if (!yuk || typeof yuk !== "object" || Array.isArray(yuk) || typeof d.imza !== "string") throw belgeHatasi("Bu dosya imzalı bir lisans değil.");
  if (!(await imzaGecerli(anahtar, yuk, d.imza))) throw belgeHatasi("Lisans imzası geçersiz: dosya değiştirilmiş ya da ADN anahtarıyla imzalanmamış.");
  if (yuk.surum !== 1) throw belgeHatasi("Desteklenmeyen lisans belge sürümü ya da türü.");
  const tur = yuk.tur ?? "STANDART", surum = yuk.paket_surumu ?? 1;
  if (tur !== "STANDART" && tur !== "DENEME") throw belgeHatasi("Bu imzalı dosya bir müşteri lisansı değil.");
  if (!Number.isInteger(surum) || typeof yuk.olusturma !== "string" || yuk.olusturma.length > 40) throw belgeHatasi("Lisans belgesinde zorunlu alan eksik.");
  const a = alanlar(yuk);
  if (tur === "DENEME" && a.bitis === SINIRSIZ_BITIS) throw belgeHatasi("Deneme lisansı ömür boyu olamaz.");
  katalogDenetle(a, false, surum as number);
  return { ...a, paketSurumu: surum as number, tur, imzaZamani: yuk.olusturma, metin: JSON.stringify({ yuk, imza: d.imza }, null, 2) };
}

/** ERP'nin ürettiği (imzasız) talep dosyası. */
export function talepOku(metin: unknown): TalepDosyasi {
  const d = jsonOku(metin, "Talep dosyası");
  if (d.talep_surumu !== 1) throw belgeHatasi("Bu dosya ADN ERP lisans talebi değil ya da sürümü desteklenmiyor.");
  if (!(TALEP_TURLERI as readonly unknown[]).includes(d.tur)) throw belgeHatasi("Talep türü geçersiz.");
  const a = alanlar(d);
  katalogDenetle(a, true);
  return { ...a, talepId: kimlikDenetle(d.talep_id, "Talep numarası"), tur: d.tur as string };
}

/** Stüdyo'nun `talep-imzala` adımına verilen dosya: ERP'ninkiyle aynı alanlar. Deneme talebi 2. biçimdedir: türü tanımayan eski Stüdyo onu standart lisans diye imzalamaz, reddeder. */
export const talepMetni = (t: TalepDosyasi) => JSON.stringify({
  ...(t.denemeGun ? { talep_surumu: 2, lisans_turu: "DENEME" } : { talep_surumu: 1 }), talep_id: t.talepId, lisans_id: t.lisansId, firma_id: t.firmaId, musteri: t.unvan, urun: "ADN ERP", tur: t.tur, paket_kodu: t.paketKodu,
  moduller: t.moduller, max_kullanici: t.maxKullanici, baslangic: t.baslangic, bitis: t.bitis, ...(t.guncellemeBitis ? { guncelleme_bitis: t.guncellemeBitis } : {}),
}, null, 2);
