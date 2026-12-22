// /medya/<anahtar>: panelde yüklenen dosyalar (R2). Yayındaki site derlemede dosyaları /m/ altına kopyalar; bu uç önizleme ve panel içindir.
import { medyaSun } from "../../sunucu/medya.ts";
import { hataYaniti } from "../../sunucu/yanit.ts";
import type { Ortam } from "../../sunucu/tipler.ts";

export const onRequestGet = async (c: { request: Request; env: Ortam; params: { yol?: string | string[] }; waitUntil(p: Promise<unknown>): void }) => {
  try {
    const yol = Array.isArray(c.params.yol) ? c.params.yol.join("/") : c.params.yol ?? "";
    return await medyaSun({ ortam: c.env, istek: c.request, url: new URL(c.request.url), p: { yol }, ctx: { waitUntil: (p) => c.waitUntil(p) } });
  } catch (e) { return hataYaniti(e); }
};
