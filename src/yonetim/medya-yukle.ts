// Panelde görsel yükleme: büyük PNG/JPEG görseller tarayıcıda küçültülüp WebP'ye çevrilir (sunucuda işlem yok → ücretsiz plan CPU
// sınırına takılmaz, depolama ve sayfa ağırlığı düşer). SVG/GIF/ICO/PDF olduğu gibi gönderilir; güvenlik denetimi sunucudadır.
import { api } from "./api";

export const AZAMI_GENISLIK = 2000;
const IYILESTIRILEBILIR = ["image/png", "image/jpeg"];

async function boyutlar(dosya: Blob): Promise<{ g: number; y: number } | null> {
  try { const b = await createImageBitmap(dosya); const s = { g: b.width, y: b.height }; b.close(); return s; } catch { return null; }
}

export async function gorselIyilestir(dosya: File): Promise<{ dosya: File; genislik?: number; yukseklik?: number; not?: string }> {
  const olcu = dosya.type.startsWith("image/") && dosya.type !== "image/svg+xml" ? await boyutlar(dosya) : null;
  if (!olcu || !IYILESTIRILEBILIR.includes(dosya.type)) return { dosya, genislik: olcu?.g, yukseklik: olcu?.y };
  if (olcu.g <= AZAMI_GENISLIK && dosya.size <= 400 * 1024) return { dosya, genislik: olcu.g, yukseklik: olcu.y };
  const oran = Math.min(1, AZAMI_GENISLIK / olcu.g);
  const g = Math.round(olcu.g * oran), y = Math.round(olcu.y * oran);
  const bmp = await createImageBitmap(dosya, { resizeWidth: g, resizeHeight: y, resizeQuality: "high" });
  const tuval = new OffscreenCanvas(g, y);
  tuval.getContext("2d")!.drawImage(bmp, 0, 0);
  bmp.close();
  const webp = await tuval.convertToBlob({ type: "image/webp", quality: 0.85 });
  // Tarayıcı WebP üretemezse (eski Safari) ya da sonuç büyürse özgün dosya kullanılır.
  if (webp.type !== "image/webp" || webp.size >= dosya.size) return { dosya, genislik: olcu.g, yukseklik: olcu.y };
  const ad = dosya.name.replace(/\.[^.]+$/, "") + ".webp";
  return { dosya: new File([webp], ad, { type: "image/webp" }), genislik: g, yukseklik: y, not: `${Math.round(dosya.size / 1024)} KB → ${Math.round(webp.size / 1024)} KB (WebP, ${g}×${y})` };
}

export type YuklenenMedya = { id: string; anahtar: string; url: string; not?: string };

export async function medyaYukle(dosya: File, alt = "", aciklama = ""): Promise<YuklenenMedya> {
  const h = await gorselIyilestir(dosya);
  const form = new FormData();
  form.set("dosya", h.dosya);
  form.set("alt", alt);
  form.set("aciklama", aciklama);
  if (h.genislik) form.set("genislik", String(h.genislik));
  if (h.yukseklik) form.set("yukseklik", String(h.yukseklik));
  const r = await api<YuklenenMedya>("POST", "medya", undefined, { ham: form });
  return { ...r, not: h.not };
}
