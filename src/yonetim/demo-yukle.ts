// ADN ERP demo dosyası yükleme ve doğrulama (tarayıcı tarafı).
// 1) Seçilen dosyanın SHA-256'sı tarayıcıda parça parça hesaplanır (dosya belleğe bütün alınmaz).
// 2) Dosya 20 MB'lık parçalar hâlinde R2'ye çok parçalı yüklenir (R2 anahtarları tarayıcıya gitmez; parçalar API'den geçer).
// 3) Doğrulama: sunucu doğrulaması açık değilse dosya R2'den GERİ indirilip bağımsız özetlenir ve sunucuya bildirilir;
//    sunucu beyan edilen özetle karşılaştırır. Uyuşmazsa yayınlama kapalı kalır.
import { sha256 } from "@noble/hashes/sha2.js";
import { API, ApiHatasi, api } from "./api";

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const OKUMA = 8 * 1024 * 1024;

export async function dosyaOzeti(dosya: Blob, ilerleme: (oran: number) => void, iptal?: AbortSignal): Promise<string> {
  const h = sha256.create();
  for (let i = 0; i < dosya.size; i += OKUMA) {
    if (iptal?.aborted) throw new DOMException("İptal edildi", "AbortError");
    h.update(new Uint8Array(await dosya.slice(i, i + OKUMA).arrayBuffer()));
    ilerleme(Math.min(1, (i + OKUMA) / dosya.size));
  }
  return hex(h.digest());
}

export async function parcaliYukle(id: string, dosya: File, sha: string, ilerleme: (oran: number) => void, iptal?: AbortSignal) {
  const b = await api<{ parcaBoyutu: number; parcaSayisi: number }>("POST", `demo/${id}/yukleme`, { dosyaAdi: dosya.name, boyut: dosya.size, sha256: sha });
  const parcalar: { no: number; etag: string }[] = [];
  for (let no = 1; no <= b.parcaSayisi; no++) {
    if (iptal?.aborted) throw new DOMException("İptal edildi", "AbortError");
    const parca = dosya.slice((no - 1) * b.parcaBoyutu, no * b.parcaBoyutu);
    let son: unknown;
    // Geçici ağ hatalarında parça 3 kez denenir.
    for (let deneme = 1; deneme <= 3; deneme++) {
      try {
        const r = await api<{ no: number; etag: string }>("PUT", `demo/${id}/yukleme?no=${no}`, undefined, { ham: parca, basliklar: { "content-type": "application/octet-stream" } });
        parcalar.push({ no, etag: r.etag }); son = null; break;
      } catch (e) { son = e; if (e instanceof ApiHatasi && e.durum >= 400 && e.durum < 500) break; await new Promise((r) => setTimeout(r, 1500 * deneme)); }
    }
    if (son) throw son;
    ilerleme(no / b.parcaSayisi);
  }
  return api<{ boyut: number }>("POST", `demo/${id}/yukleme/tamamla`, { parcalar });
}

/** Depodaki dosyayı geri indirip SHA-256'sını hesaplar (yükleme → depolama → indirme zincirini uçtan uca doğrular). */
export async function geriIndirOzet(id: string, ilerleme: (oran: number) => void, iptal?: AbortSignal): Promise<string> {
  const r = await fetch(`${API}/demo/${id}/dosya`, { headers: { "x-adn-yonetim": "1" }, credentials: "same-origin", signal: iptal });
  if (!r.ok || !r.body) throw new ApiHatasi(r.status, "indir", "Dosya depodan okunamadı.");
  const toplam = Number(r.headers.get("content-length") || 0);
  const h = sha256.create();
  const okuyucu = r.body.getReader();
  let okunan = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    h.update(value); okunan += value.byteLength;
    if (toplam) ilerleme(okunan / toplam);
  }
  return hex(h.digest());
}

export async function dogrula(id: string, sunucuDogrulama: boolean, ilerleme: (oran: number) => void, iptal?: AbortSignal) {
  if (sunucuDogrulama) return api<{ sha256: string; yontem: string }>("POST", `demo/${id}/dogrula`, {});
  const sha = await geriIndirOzet(id, ilerleme, iptal);
  return api<{ sha256: string; yontem: string }>("POST", `demo/${id}/dogrula`, { sha256: sha });
}
