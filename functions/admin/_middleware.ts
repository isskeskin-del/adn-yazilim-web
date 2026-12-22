// /admin/* statik sayfaları oturumsuz ziyaretçiye gösterilmez (asıl koruma API'dedir; bu katman ekranları da gizler).
import { yonetimSayfaKapisi } from "../../sunucu/yonlendirici.ts";
import type { Ortam } from "../../sunucu/tipler.ts";

export const onRequest = (c: { request: Request; env: Ortam; next(): Promise<Response> }) => yonetimSayfaKapisi(c.request, c.env, () => c.next());
