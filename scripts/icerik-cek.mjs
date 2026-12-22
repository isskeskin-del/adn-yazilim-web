// Derleme öncesi: yönetim panelinde YAYINLANMIŞ içeriği (.icerik/paket.json) ve içerikte kullanılan medya dosyalarını (public/m/)
// indirir. Ortam değişkenleri (Cloudflare Pages → derleme değişkenleri):
//   ICERIK_KAYNAK_URL      örn. https://adnyazilim.com (paneli barındıran site)
//   YAYIN_OKUMA_ANAHTARI   panel sunucusundaki aynı adlı gizli anahtar (yalnız okuma; paket ucunu açar)
// Tanımlı değilse: mevcut .icerik/paket.json kullanılır (yerel deneme), o da yoksa site depodaki içerikle derlenir.
// Kaynak tanımlıyken indirme BAŞARISIZ olursa derleme durur: eksik içerikli bir site yayına çıkmaz, önceki sürüm yayında kalır.
import fs from "node:fs";
import path from "node:path";

const KAYNAK = (process.env.ICERIK_KAYNAK_URL || "").replace(/\/$/, "");
const ANAHTAR = process.env.YAYIN_OKUMA_ANAHTARI || "";
const KLASOR = path.resolve(".icerik"), PAKET = path.join(KLASOR, "paket.json"), MEDYA = path.resolve("public", "m");
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;

async function getir(url, sec = {}) {
  const r = await fetch(url, { ...sec, signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`${url.replace(KAYNAK, "")} → HTTP ${r.status}`);
  return r;
}

async function main() {
  if (!KAYNAK) {
    console.log(fs.existsSync(PAKET) ? "İçerik kaynağı tanımsız: mevcut .icerik/paket.json kullanılacak." : "İçerik kaynağı tanımsız: site depodaki içerikle derlenecek.");
    return;
  }
  if (!/^https:\/\//.test(KAYNAK) && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(KAYNAK)) throw new Error("ICERIK_KAYNAK_URL https:// olmalı.");
  if (ANAHTAR.length < 24) throw new Error("YAYIN_OKUMA_ANAHTARI tanımsız ya da kısa.");
  const paket = await (await getir(`${KAYNAK}/api/yayin/paket`, { headers: { authorization: `Bearer ${ANAHTAR}` } })).json();
  if (paket?.surum !== 1 || !Array.isArray(paket.sayfalar) || !Array.isArray(paket.makaleler)) throw new Error("Paket biçimi tanınmadı.");

  // Yalnız yayındaki içerikte geçen medya indirilir (taslaktaki görseller yayına sızmaz).
  const kullanilan = new Set(JSON.stringify([paket.sayfalar, paket.makaleler, paket.ayarlar]).match(UUID) ?? []);
  const indirilecek = paket.medya.filter((m) => kullanilan.has(m.id));
  paket.medya = indirilecek;
  fs.rmSync(MEDYA, { recursive: true, force: true });
  let toplam = 0;
  for (const m of indirilecek) {
    if (!/^[0-9]{4}\/[0-9]{2}\/[a-z0-9-]+\.[a-z0-9]+$/.test(m.anahtar)) throw new Error(`Geçersiz medya anahtarı: ${m.anahtar}`);
    const veri = Buffer.from(await (await getir(`${KAYNAK}/medya/${m.anahtar}`)).arrayBuffer());
    const hedef = path.join(MEDYA, ...m.anahtar.split("/"));
    fs.mkdirSync(path.dirname(hedef), { recursive: true });
    fs.writeFileSync(hedef, veri);
    toplam += veri.length;
  }
  fs.mkdirSync(KLASOR, { recursive: true });
  fs.writeFileSync(PAKET, JSON.stringify(paket));
  console.log(`İçerik paketi alındı: ${paket.sayfalar.length} sayfa, ${paket.makaleler.length} makale, ${paket.yonlendirmeler.length} yönlendirme, ${indirilecek.length} medya (${(toplam / 1048576).toFixed(1)} MB).`);
}

main().catch((e) => { console.error("İÇERİK ALINAMADI:", e.message); process.exit(1); });
