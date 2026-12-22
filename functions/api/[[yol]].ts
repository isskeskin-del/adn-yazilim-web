// Tüm /api/* istekleri tek yönlendiriciden geçer (sunucu/yonlendirici.ts).
import { apiIsle } from "../../sunucu/yonlendirici.ts";
import type { Ortam } from "../../sunucu/tipler.ts";

export const onRequest = (c: { request: Request; env: Ortam; waitUntil(p: Promise<unknown>): void }) =>
  apiIsle(c.request, c.env, { waitUntil: (p) => c.waitUntil(p) });
