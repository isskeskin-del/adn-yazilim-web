// Yönetim paneli API istemcisi. Her durum değiştiren isteğe CSRF başlığı eklenir; oturum çerezi HttpOnly'dir (JS okuyamaz).
// Yetki denetimi SUNUCUDADIR; panel yalnız kullanıcıya uygun ekranları gösterir.

export class ApiHatasi extends Error {
  durum: number; kod: string; alanlar: Record<string, string>;
  constructor(durum: number, kod: string, mesaj: string, alanlar: Record<string, string> = {}) { super(mesaj); this.durum = durum; this.kod = kod; this.alanlar = alanlar; }
}

export const API = "/api/yonetim";

export async function api<T = Record<string, unknown>>(yontem: "GET" | "POST" | "PUT" | "DELETE", yol: string, govde?: unknown, sec: { ham?: BodyInit; basliklar?: Record<string, string>; yonlendirme?: boolean } = {}): Promise<T> {
  const h: Record<string, string> = { "x-adn-yonetim": "1", ...(sec.basliklar ?? {}) };
  let body: BodyInit | undefined = sec.ham;
  if (govde !== undefined) { h["content-type"] = "application/json"; body = JSON.stringify(govde); }
  let r: Response;
  try { r = await fetch(yol.startsWith("/") ? yol : `${API}/${yol}`, { method: yontem, headers: h, body, credentials: "same-origin" }); }
  catch { throw new ApiHatasi(0, "ag", "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin."); }
  const metin = await r.text();
  let j: Record<string, unknown> = {};
  try { j = metin ? JSON.parse(metin) : {}; } catch { /* JSON değil */ }
  if (r.status === 401 && sec.yonlendirme !== false && !location.pathname.startsWith("/admin/giris")) {
    location.href = `/admin/giris/?donus=${encodeURIComponent(location.pathname + location.search)}`;
  }
  if (!r.ok) throw new ApiHatasi(r.status, String(j.hata ?? "hata"), String(j.mesaj ?? `İşlem başarısız (HTTP ${r.status}).`), (j.alanlar as Record<string, string>) ?? {});
  return j as T;
}

export const al = <T = Record<string, unknown>>(yol: string) => api<T>("GET", yol);
export const gonder = <T = Record<string, unknown>>(yol: string, govde: unknown = {}) => api<T>("POST", yol, govde);
export const guncelle = <T = Record<string, unknown>>(yol: string, govde: unknown = {}) => api<T>("PUT", yol, govde);
export const sil = <T = Record<string, unknown>>(yol: string) => api<T>("DELETE", yol);

/** Adres çubuğundaki ?id= değeri (statik dışa aktarımda dinamik segment yerine sorgu parametresi kullanılır). */
export const sorgu = (ad: string) => (typeof location === "undefined" ? null : new URLSearchParams(location.search).get(ad));

export const tarihSaat = (iso?: string | null) => (iso ? new Date(iso).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" }) : "—");
export const tarih = (iso?: string | null) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString("tr-TR", { dateStyle: "medium" }) : "—");
export const boyut = (b?: number | null) => (!b ? "—" : b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(2)} GB` : b >= 1024 ** 2 ? `${(b / 1024 ** 2).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Kimlik doğrulamalı dosya indirme (CSV, yedek): yanıt bir Blob olarak alınıp kaydedilir. */
export async function indir(yol: string, varsayilanAd: string) {
  const r = await fetch(yol.startsWith("/") ? yol : `${API}/${yol}`, { headers: { "x-adn-yonetim": "1" }, credentials: "same-origin" });
  if (!r.ok) {
    let mesaj = `İndirme başarısız (HTTP ${r.status}).`;
    try { mesaj = String((await r.json()).mesaj ?? mesaj); } catch { /* JSON değil */ }
    throw new ApiHatasi(r.status, "indir", mesaj);
  }
  const ad = /filename="?([^";]+)"?/.exec(r.headers.get("content-disposition") || "")?.[1] || varsayilanAd;
  const url = URL.createObjectURL(await r.blob());
  const a = Object.assign(document.createElement("a"), { href: url, download: ad });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
