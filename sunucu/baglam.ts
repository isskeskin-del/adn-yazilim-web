import type { Baglam, OturumKullanicisi, Ortam } from "./tipler.ts";

/** Yönetim uç noktalarına giden bağlam: oturum doğrulanmış, CSRF denetlenmiş. */
export type YonetimIstegi = { ortam: Ortam; istek: Request; url: URL; p: Record<string, string>; k: OturumKullanicisi; ctx: Baglam };
/** Herkese açık uç noktalar. */
export type AcikIstek = { ortam: Ortam; istek: Request; url: URL; p: Record<string, string>; ctx: Baglam };
