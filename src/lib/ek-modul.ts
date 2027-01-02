// Pakete ayrıca satılan modüllerin seçimi (ERP: erp_app/licensing/ek_secim.py ile aynı kural): modülün çalışması için gereken modüller de seçilir.
import { LISANS_MODULLERI, LISANS_PAKETLERI } from "./lisans-katalogu.ts";

/** Verilen modüller ve onların gerektirdiği bütün modüller. */
export function kapanis(kodlar: Iterable<string>): Set<string> {
  const k = new Set<string>(), sira = [...kodlar];
  for (let m = sira.pop(); m !== undefined; m = sira.pop()) {
    if (k.has(m)) continue;
    k.add(m);
    sira.push(...(LISANS_MODULLERI[m]?.bagimli ?? []), ...(LISANS_MODULLERI[m]?.birlikte ?? []));
  }
  return k;
}

/** Paket değişince: yeni paketle ayrıca satılabilenler kalır, eksik gerekenler tamamlanır. */
export const ekleriUyarla = (paketKodu: string, secili: string[]): string[] => {
  const satilan = new Set(LISANS_PAKETLERI[paketKodu]!.ekModuller);
  return [...kapanis(secili.filter((k) => satilan.has(k)))].filter((k) => satilan.has(k)).sort();
};

/** Açınca gerekenler de seçilir; kapatınca o modül olmadan çalışmayanlar da kalkar. */
export const ekDegistir = (paketKodu: string, secili: string[], kod: string, acik: boolean): string[] =>
  acik ? ekleriUyarla(paketKodu, [...secili, kod]) : secili.filter((k) => !kapanis([k]).has(kod));

/** Pakette olmayıp bu modülle birlikte gelecek modüller. */
export const birlikteGelen = (paketKodu: string, kod: string): string[] => ekleriUyarla(paketKodu, [kod]).filter((k) => k !== kod);
