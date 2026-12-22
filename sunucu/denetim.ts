// Yönetici işlem kaydı. Ayrıntıya parola, belirteç, anahtar gibi alanlar YAZILMAZ.
import type { OturumKullanicisi, Ortam } from "./tipler.ts";
import { ipOzeti, simdi } from "./yanit.ts";

const HASSAS = /parola|sifre|belirtec|token|anahtar|secret|ozet|cookie/i;

function temizle(v: unknown, derinlik = 0): unknown {
  if (derinlik > 3) return "…";
  if (Array.isArray(v)) return v.slice(0, 20).map((x) => temizle(x, derinlik + 1));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).filter(([k]) => !HASSAS.test(k)).map(([k, x]) => [k, temizle(x, derinlik + 1)]));
  if (typeof v === "string") return v.length > 200 ? v.slice(0, 200) + "…" : v;
  return v;
}

export async function denetimYaz(ortam: Ortam, istek: Request | null, kullanici: Pick<OturumKullanicisi, "id" | "kullaniciAdi"> | null, islem: string, hedefTur?: string, hedefId?: string, ayrinti?: unknown) {
  await ortam.DB.prepare("INSERT INTO denetim (zaman, kullanici_id, kullanici_adi, islem, hedef_tur, hedef_id, ayrinti, ip_ozet) VALUES (?,?,?,?,?,?,?,?)")
    .bind(simdi(), kullanici?.id ?? null, kullanici?.kullaniciAdi ?? null, islem, hedefTur ?? null, hedefId ?? null,
      ayrinti === undefined ? null : JSON.stringify(temizle(ayrinti)), istek ? await ipOzeti(istek, ortam.IP_TUZU) : null).run();
}

export async function yayinDegisikligiYaz(ortam: Ortam, ayrinti: string) {
  await ortam.DB.prepare("INSERT INTO yayin_olaylari (tur, zaman, ayrinti) VALUES ('degisiklik', ?, ?)").bind(simdi(), ayrinti).run();
}
