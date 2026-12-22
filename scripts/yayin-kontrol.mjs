// Yayın öncesi denetim: eksik şirket bilgileri, kaldırılması gereken sayfalar, ortam ayarları. Eksik varsa çıkış kodu 1.
import fs from "node:fs";

const site = fs.readFileSync("src/lib/site.ts", "utf8");
const blok = site.slice(site.indexOf("export const SIRKET"), site.indexOf("export const hukukTamamMi"));
const eksik = [...blok.matchAll(/^\s+(\w+): null,/gm)].map((m) => m[1]);
const engel = [], uyari = [];

if (eksik.length) engel.push(`SIRKET alanları boş (src/lib/site.ts): ${eksik.join(", ")} — hukuki sayfalar noindex ve taslak uyarılı kalır.`);
if (!process.env.NEXT_PUBLIC_SITE_URL) uyari.push(`Site adresi: ${site.match(/VARSAYILAN_URL = "([^"]+)"/)?.[1]} (src/lib/site.ts → VARSAYILAN_URL). Alan adı bağlandıysa güncelleyin.`);
uyari.push("Form teslimi barındırma ortam değişkenleriyle yapılır (TALEP_WEBHOOK_URL ya da RESEND_API_KEY+TALEP_ALICI+TALEP_GONDEREN); yoksa form 503 döner. Bkz. docs/DEPLOYMENT_GUIDE.md");
uyari.push("KVKK metnindeki sağlayıcılar/yurt dışı aktarım ve saklama süresi alanları doldurulmalı; metin hukukçuya inceletilmeli.");
uyari.push("Marka tescil (TÜRKPATENT) benzerlik araştırması yapılmadı.");

console.log("YAYIN ÖNCESİ KONTROL\n");
for (const e of engel) console.log("  ENGEL  " + e);
for (const u of uyari) console.log("  UYARI  " + u);
console.log(`\n${engel.length} engel, ${uyari.length} uyarı.`);
process.exit(engel.length ? 1 : 0);
