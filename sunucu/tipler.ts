// Cloudflare bağlamaları için ihtiyaç duyulan en küçük tip kümesi (DOM tipleriyle çakışmamak için @cloudflare/workers-types globalleri yerine).

export interface D1Sonuc<T = Record<string, unknown>> { results: T[]; success: boolean; meta: { changes?: number; rows_read?: number; rows_written?: number; last_row_id?: number } }
export interface D1Hazir {
  bind(...degerler: unknown[]): D1Hazir;
  first<T = Record<string, unknown>>(sutun?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Sonuc<T>>;
  run(): Promise<D1Sonuc>;
}
export interface D1Veritabani {
  prepare(sql: string): D1Hazir;
  batch(ifadeler: D1Hazir[]): Promise<D1Sonuc[]>;
  exec(sql: string): Promise<unknown>;
}

export interface R2Nesne {
  key: string; size: number; etag: string; uploaded: Date;
  httpMetadata?: { contentType?: string; contentDisposition?: string };
  customMetadata?: Record<string, string>;
}
export interface R2Govde extends R2Nesne { body: ReadableStream<Uint8Array>; arrayBuffer(): Promise<ArrayBuffer>; text(): Promise<string> }
export interface R2CokParcali {
  key: string; uploadId: string;
  uploadPart(no: number, veri: ArrayBuffer | Uint8Array | ReadableStream | string): Promise<{ partNumber: number; etag: string }>;
  complete(parcalar: { partNumber: number; etag: string }[]): Promise<R2Nesne>;
  abort(): Promise<void>;
}
export interface R2Kova {
  head(anahtar: string): Promise<R2Nesne | null>;
  get(anahtar: string, sec?: { range?: { offset: number; length?: number } }): Promise<R2Govde | null>;
  put(anahtar: string, veri: ArrayBuffer | Uint8Array | ReadableStream | string, sec?: { httpMetadata?: { contentType?: string; contentDisposition?: string }; customMetadata?: Record<string, string>; sha256?: string }): Promise<R2Nesne | null>;
  delete(anahtar: string | string[]): Promise<void>;
  list(sec?: { prefix?: string; cursor?: string; limit?: number }): Promise<{ objects: R2Nesne[]; truncated: boolean; cursor?: string }>;
  createMultipartUpload(anahtar: string, sec?: { httpMetadata?: { contentType?: string; contentDisposition?: string } }): Promise<R2CokParcali>;
  resumeMultipartUpload(anahtar: string, yuklemeKimligi: string): R2CokParcali;
}

export interface Ortam {
  DB: D1Veritabani;
  MEDYA: R2Kova;
  DEMO: R2Kova;
  SITE_URL?: string;
  OTURUM_BOSTA_DK?: string;
  OTURUM_AZAMI_SAAT?: string;
  LISANS_GENEL_ANAHTAR?: string;  // Lisans Stüdyosu'nun AÇIK anahtarı (PEM); yalnız imza doğrular
  // ---- gizli (secret) ----
  KURULUM_ANAHTARI?: string;      // ilk yönetici hesabı yalnız bu anahtarla açılır
  YAYIN_OKUMA_ANAHTARI?: string;  // derleme sırasında içerik paketini okumak için
  YEDEK_ANAHTARI?: string;        // otomatik yedek betiği için salt okunur erişim
  YAYIN_TETIK_URL?: string;       // Pages "deploy hook" adresi
  IKI_ADIM_ANAHTARI?: string;     // iki adımlı doğrulama gizli anahtarlarını şifreler (en az 32 karakter); değişirse herkes yeniden kurar
  PAROLA_ANAHTARI?: string;       // program parola kurtarma kodlarını şifreler (en az 32 karakter); değişirse kullanıcılar e-postasını yeniden bağlar
  IP_TUZU?: string;               // IP özetleri için tuz
  IZINLI_KOKENLER?: string;
  TURNSTILE_SECRET?: string;
  TALEP_WEBHOOK_URL?: string;
  TALEP_WEBHOOK_ANAHTAR?: string;
  RESEND_API_KEY?: string;
  TALEP_ALICI?: string;
  TALEP_GONDEREN?: string;
  SUNUCU_SHA_DOGRULA?: string;    // "1": demo dosyasının SHA-256'sı sunucuda hesaplanır (Workers Paid gerekir; büyük dosyada ücretsiz plan CPU sınırını aşar)
}

export interface Baglam { waitUntil(p: Promise<unknown>): void }

export type Rol = "yonetici" | "editor";
export type Izin = "ozet" | "icerik" | "medya" | "basvuru" | "demo" | "ayar" | "kullanici" | "yedek" | "denetim" | "yayin" | "lisans";

export interface OturumKullanicisi { id: string; kullaniciAdi: string; ad: string; eposta: string | null; rol: Rol; oturumOzet: string; ikiAdim: boolean }
