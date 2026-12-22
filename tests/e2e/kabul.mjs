// Uçtan uca kabul testi: gerçek Chrome (CDP, başsız) + yerel Cloudflare ortamı (wrangler pages dev: D1 + R2 emülasyonu).
// Canlı sisteme, gerçek e-postaya ya da ücretli servise dokunmaz. Gerçek kişi verisi kullanılmaz (adlar ve adresler kurgusaldır).
//
// Ön koşul (ayrı terminalde):
//   npx wrangler d1 migrations apply DB --local   (boş yerel veritabanı)
//   npx wrangler pages dev out --port 8788 --ip 127.0.0.1
// Çalıştırma: node tests/e2e/kabul.mjs   (ADN_E2E_URL, CHROME_YOLU isteğe bağlı)
// Çıktı: .preview/e2e/sonuc.json + ekran görüntüleri. Kurulum anahtarı .dev.vars'tan okunur, hiçbir yere yazılmaz.
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import WebSocket from "ws";

const URL_ = process.env.ADN_E2E_URL || "http://127.0.0.1:8788";
const CIKTI = path.resolve(".preview/e2e");
fs.mkdirSync(CIKTI, { recursive: true });
const ortamDegeri = (ad) => fs.readFileSync(".dev.vars", "utf8").match(new RegExp(`^${ad}=(.*)$`, "m"))?.[1]?.trim();
const KURULUM = ortamDegeri("KURULUM_ANAHTARI");
const YAYIN_OKUMA = ortamDegeri("YAYIN_OKUMA_ANAHTARI");
// ADN_E2E_PAROLA verilirse (yerel gösterim için) yönetici parolası o olur; yoksa rastgele üretilir ve hiçbir yere yazılmaz.
const YONETICI = { ad: "e2e.yonetici", parola: process.env.ADN_E2E_PAROLA || `Kabul-${crypto.randomBytes(9).toString("base64url")}` };
const sonuclar = [];
const kaydet = (no, ad, durum, kanit) => { sonuclar.push({ no, ad, durum, kanit }); console.log(`${durum.padEnd(8)} S${String(no).padStart(2, "0")} ${ad}${kanit ? ` — ${kanit}` : ""}`); };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Chrome ----------
const CHROME = process.env.CHROME_YOLU || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profil = fs.mkdtempSync(path.join(os.tmpdir(), "adn-e2e-"));
const PORT = 9333;
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profil}`, "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--window-size=1366,900", "about:blank"], { stdio: "ignore" });
let hedef;
for (let i = 0; i < 40 && !hedef; i++) { await bekle(250); try { hedef = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* bekle */ } }
if (!hedef) { console.error("Chrome başlatılamadı"); process.exit(1); }
const ws = new WebSocket(hedef.webSocketDebuggerUrl, { perMessageDeflate: false });
await new Promise((r) => ws.once("open", r));
let sayac = 0;
const bekleyen = new Map(), olayDinleyici = new Set();
ws.on("message", (m) => {
  const v = JSON.parse(m);
  if (v.id && bekleyen.has(v.id)) { const { coz, red } = bekleyen.get(v.id); bekleyen.delete(v.id); if (v.error) red(new Error(v.error.message)); else coz(v.result); }
  else if (v.method) for (const d of olayDinleyici) d(v);
});
const cdp = (method, params = {}) => new Promise((coz, red) => { const id = ++sayac; bekleyen.set(id, { coz, red }); ws.send(JSON.stringify({ id, method, params })); });
const konsolHatalari = [];
olayDinleyici.add((v) => {
  if (v.method === "Runtime.exceptionThrown") konsolHatalari.push(v.params.exceptionDetails.exception?.description ?? v.params.exceptionDetails.text);
  if (v.method === "Log.entryAdded" && v.params.entry.level === "error" && !/Failed to load resource/.test(v.params.entry.text)) konsolHatalari.push(v.params.entry.text);
  if (v.method === "Page.javascriptDialogOpening") cdp("Page.handleJavaScriptDialog", { accept: true });
});
await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Log.enable"); await cdp("DOM.enable"); await cdp("Network.enable");
await cdp("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: CIKTI }).catch(() => undefined);

const degerlendir = async (ifade) => {
  const r = await cdp("Runtime.evaluate", { expression: ifade, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
async function git(yol) {
  const yuklendi = new Promise((r) => { const d = (v) => { if (v.method === "Page.loadEventFired") { olayDinleyici.delete(d); r(); } }; olayDinleyici.add(d); });
  await cdp("Page.navigate", { url: URL_ + yol });
  await Promise.race([yuklendi, bekle(15000)]);
  await bekle(400);
}
async function bekleKosul(ifade, ms = 15000, aciklama = ifade) {
  const son = Date.now() + ms;
  while (Date.now() < son) { try { if (await degerlendir(ifade)) return true; } catch { /* sayfa geçişi */ } await bekle(200); }
  throw new Error(`Zaman aşımı: ${aciklama}`);
}
const metinVar = (m, ms) => bekleKosul(`document.body && document.body.innerText.includes(${JSON.stringify(m)})`, ms, `metin "${m}"`);
const yolBu = (y, ms) => bekleKosul(`location.pathname === ${JSON.stringify(y)}`, ms, `yol ${y}`);
const EKRAN = `
  window.__e = {
    gorunur: (e) => !!(e && (e.offsetWidth || e.offsetHeight || e.getClientRects().length)),
    alan(etiket, kok = document) {
      const l = [...kok.querySelectorAll("label")].find((x) => x.textContent.replace(/\\s+/g, " ").trim().startsWith(etiket) && __e.gorunur(x));
      if (!l) throw new Error("etiket yok: " + etiket);
      return l.htmlFor ? document.getElementById(l.htmlFor) : l.querySelector("input,textarea,select");
    },
    yaz(e, v) {
      const p = e instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : e instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(p, "value").set.call(e, v);
      e.dispatchEvent(new Event(e instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
      if (e instanceof HTMLSelectElement) e.dispatchEvent(new Event("input", { bubbles: true }));
    },
    dugme(metin, kok = document) {
      const metni = (x) => x.textContent.replace(/\\s+/g, " ").trim();
      const hepsi = [...kok.querySelectorAll("[role=tab], button, a, label.yp-dugme, summary")].filter((x) => __e.gorunur(x) && !x.disabled);
      const aday = hepsi.find((x) => metni(x) === metin) ?? hepsi.find((x) => metni(x).startsWith(metin));
      if (!aday) throw new Error("düğme yok: " + metin);
      return aday;
    },
  };`;
const hazirla = () => degerlendir(EKRAN);
const doldur = async (etiket, deger) => { await hazirla(); await degerlendir(`__e.yaz(__e.alan(${JSON.stringify(etiket)}), ${JSON.stringify(deger)})`); };
// Düğme durum güncellemesinden hemen sonra çizilebilir: 5 sn'ye kadar görünmesi beklenir.
const tikla = async (metin) => {
  await hazirla();
  await bekleKosul(`(() => { try { return !!__e.dugme(${JSON.stringify(metin)}); } catch { return false; } })()`, 5000, `düğme "${metin}"`).catch(() => undefined);
  await degerlendir(`__e.dugme(${JSON.stringify(metin)}).click()`); await bekle(300);
};
const diyalogOnayla = async (metin, yazilacak) => {
  await bekleKosul(`!!document.querySelector("dialog[open]")`, 5000, "onay penceresi");
  await hazirla();
  if (yazilacak) await degerlendir(`__e.yaz(document.querySelector("dialog[open] input"), ${JSON.stringify(yazilacak)})`);
  await degerlendir(`__e.dugme(${JSON.stringify(metin)}, document.querySelector("dialog[open]")).click()`);
  await bekle(500);
};
const bildirimBekle = (m, ms = 20000) => bekleKosul(`[...document.querySelectorAll(".yp-bildirim")].some((b) => b.textContent.includes(${JSON.stringify(m)}))`, ms, `bildirim "${m}"`);
async function dosyaSec(secici, dosya) {
  const { root } = await cdp("DOM.getDocument", { depth: -1, pierce: true });
  const { nodeId } = await cdp("DOM.querySelector", { nodeId: root.nodeId, selector: secici });
  if (!nodeId) throw new Error("dosya alanı yok: " + secici);
  await cdp("DOM.setFileInputFiles", { nodeId, files: [dosya] });
}
async function ekran(ad, mobil = false) {
  await cdp("Emulation.setDeviceMetricsOverride", mobil ? { width: 390, height: 844, deviceScaleFactor: 2, mobile: true } : { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await bekle(500);
  const { data } = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  fs.writeFileSync(path.join(CIKTI, `${ad}.png`), Buffer.from(data, "base64"));
  if (mobil) await cdp("Emulation.setDeviceMetricsOverride", { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  return `.preview/e2e/${ad}.png`;
}
async function cerezler() { return (await cdp("Network.getCookies", { urls: [URL_] })).cookies.map((c) => `${c.name}=${c.value}`).join("; "); }
async function api(yontem, yol, govde, cerez, ek = {}) {
  const r = await fetch(URL_ + yol, { method: yontem, headers: { origin: URL_, "x-adn-yonetim": "1", ...(govde ? { "content-type": "application/json" } : {}), ...(cerez ? { cookie: cerez } : {}), ...ek }, body: govde ? JSON.stringify(govde) : undefined, redirect: "manual" });
  let j = null; try { j = await r.clone().json(); } catch { /* json değil */ }
  return { durum: r.status, j, r };
}
async function adim(no, ad, f) {
  try { const kanit = await f(); kaydet(no, ad, "PASS", kanit); }
  catch (e) { kaydet(no, ad, "FAIL", e.message.slice(0, 300)); await ekran(`HATA-S${no}`).catch(() => undefined); }
}

// Test dosyaları (kurgusal)
const PNG = path.join(profil, "e2e-gorsel.png");
fs.writeFileSync(PNG, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNk+M/AwMDAxMDAwMDAAAANHQEDK+mmyAAAAABJRU5ErkJggg==", "base64"));
const DEMO = path.join(profil, "adn-erp-demo-18.0.0.zip");
const demoVeri = Buffer.concat([Buffer.from("PK\u0003\u0004"), crypto.randomBytes(25 * 1024 * 1024)]); // 25 MB → 2 parça
fs.writeFileSync(DEMO, demoVeri);
const demoSha = crypto.createHash("sha256").update(demoVeri).digest("hex");
const DEMO2 = path.join(profil, "adn-erp-demo-18.0.1.zip");
fs.writeFileSync(DEMO2, Buffer.concat([Buffer.from("PK\u0003\u0004"), crypto.randomBytes(1024 * 1024)]));

console.log(`Kabul testi: ${URL_}\n`);

// ================= SENARYOLAR =================
// Demo formundaki iki seçim kutusu (sektör, kullanıcı sayısı) ilk gerçek seçenekle doldurulur; KVKK onayı işaretlenir.
const DEMO_SECIMLERI = `(() => {
  for (const ad of ["sektor", "kullanici"]) {
    const s = document.querySelector('select[name="' + ad + '"]');
    s.value = s.options[1].value;
    s.dispatchEvent(new Event("change", { bubbles: true }));
  }
  const k = document.querySelector('input[name="kvkk"]');
  if (!k.checked) k.click();
})()`;
await adim(1, "Yetkisiz kullanıcı yönetim ekranına giremez", async () => {
  await git("/admin/");
  await yolBu("/admin/giris/");
  const r = await fetch(URL_ + "/admin/sayfalar/", { redirect: "manual" });
  if (r.status !== 302) throw new Error(`/admin/sayfalar/ → ${r.status}`);
  return `/admin/ → ${await degerlendir("location.pathname + location.search")}; doğrudan istek 302`;
});

await adim(2, "Yönetim API'leri oturumsuz kapalı (her uç)", async () => {
  const uclar = ["ozet", "sayfalar", "makaleler", "medya", "basvurular", "basvurular.csv", "demo", "kullanicilar", "denetim", "yedek", "yayin", "ayarlar/kurumsal"];
  const kodlar = await Promise.all(uclar.map(async (u) => (await fetch(`${URL_}/api/yonetim/${u}`)).status));
  if (kodlar.some((k) => k !== 401)) throw new Error(uclar.map((u, i) => `${u}:${kodlar[i]}`).join(" "));
  const paket = await fetch(`${URL_}/api/yayin/paket`);
  const yanlis = await fetch(`${URL_}/api/yayin/paket`, { headers: { authorization: "Bearer yanlis-anahtar-yanlis-anahtar-yanlis" } });
  if (paket.status !== 401 || yanlis.status !== 401) throw new Error(`paket ${paket.status}/${yanlis.status}`);
  return `${uclar.length} uç 401; yayın paketi anahtarsız/yanlış anahtarla 401`;
});

await adim(3, "Güvenli ilk yönetici kurulumu (anahtarsız/yanlış anahtar reddedilir, admin adı yasak)", async () => {
  const yanlis = await api("POST", "/api/yonetim/kurulum", { kurulumAnahtari: "x".repeat(30), kullaniciAdi: "deneme.kisi", ad: "Deneme", parola: YONETICI.parola });
  if (yanlis.durum !== 403) throw new Error(`yanlış anahtar → ${yanlis.durum}`);
  const admin = await api("POST", "/api/yonetim/kurulum", { kurulumAnahtari: KURULUM, kullaniciAdi: "admin", ad: "Deneme", parola: YONETICI.parola });
  if (admin.durum !== 422) throw new Error(`admin adı → ${admin.durum}`);
  await git("/admin/kurulum/");
  await metinVar("İlk yönetici hesabı");
  await doldur("Kurulum anahtarı", KURULUM);
  await doldur("Kullanıcı adı", YONETICI.ad);
  await doldur("Ad soyad", "Kabul Testi Yöneticisi");
  await doldur("Parola", YONETICI.parola);
  await doldur("Parola (tekrar)", YONETICI.parola);
  await tikla("Hesabı oluştur");
  await metinVar("Kurulum tamamlandı");
  const ikinci = await api("POST", "/api/yonetim/kurulum", { kurulumAnahtari: KURULUM, kullaniciAdi: "ikinci.kisi", ad: "İkinci", parola: YONETICI.parola });
  if (ikinci.durum !== 409) throw new Error(`ikinci kurulum → ${ikinci.durum}`);
  return "yanlış anahtar 403, 'admin' 422, kurulum tamam, ikinci kurulum 409";
});

await adim(4, "Admin girişi (yanlış parola reddi + doğru giriş + güvenli çerez)", async () => {
  await git("/admin/giris/");
  await doldur("Kullanıcı adı", YONETICI.ad); await doldur("Parola", "yanlis-parola-12345");
  await tikla("Giriş yap");
  await metinVar("Kullanıcı adı ya da parola hatalı");
  await doldur("Parola", YONETICI.parola);
  await tikla("Giriş yap");
  await yolBu("/admin/");
  await metinVar("Merhaba");
  const c = (await cdp("Network.getCookies", { urls: [URL_] })).cookies.find((x) => x.name.includes("adn_yonetim"));
  if (!c?.httpOnly || c.sameSite !== "Strict") throw new Error(`çerez: ${JSON.stringify({ httpOnly: c?.httpOnly, sameSite: c?.sameSite })}`);
  return `${await ekran("01-genel-bakis")}; çerez HttpOnly, SameSite=Strict${c.secure ? ", Secure" : " (yerel http: Secure tarayıcıca düşürülmüş olabilir)"}`;
});

let SAYFA_ID;
await adim(5, "Sayfa oluşturma, taslak kaydı, SEO alanları", async () => {
  await git("/admin/sayfalar/");
  await tikla("+ Yeni sayfa");
  await doldur("Sayfa başlığı", "Kabul Testi Sayfası");
  await doldur("Adres (isteğe bağlı)", "/kabul-testi/");
  await tikla("Taslak oluştur");
  await yolBu("/admin/sayfalar/duzenle/");
  SAYFA_ID = await degerlendir(`new URLSearchParams(location.search).get("id")`);
  await metinVar("Başlık alanı (hero)");
  await doldur("Başlık (H1)", "Kabul testi için oluşturulan sayfa");
  await doldur("Giriş metni", "Bu sayfa uçtan uca kabul testinde oluşturuldu ve test sonunda silinir.");
  await tikla("+ Blok ekle");
  await doldur("Metin", "## Ara başlık\n\nBu bir **deneme** paragrafıdır. <script>alert(1)</script> [kötü](javascript:alert(1))");
  await tikla("SEO");
  await doldur("SEO başlığı", "Kabul testi sayfası SEO başlığı");
  await doldur("Meta açıklama", "Kabul testinde girilen meta açıklama: uzunluğu yetmiş karakterin üzerinde olan bir açıklama metni.");
  await tikla("Taslağı kaydet");
  await bildirimBekle("Taslak kaydedildi");
  const g = await api("GET", `/api/yonetim/sayfalar/${SAYFA_ID}`, null, await cerezler());
  const seo = g.j.sayfa.taslak.seo;
  if (seo.baslik !== "Kabul testi sayfası SEO başlığı" || !seo.aciklama?.startsWith("Kabul testinde")) throw new Error("SEO kaydedilmedi");
  if (g.j.sayfa.durum !== "taslak") throw new Error("durum " + g.j.sayfa.durum);
  await tikla("Önizleme");
  await metinVar("Bu bir deneme paragrafıdır");
  const xss = await degerlendir(`({ betik: !!document.querySelector(".yp-onizleme script"), js: [...document.querySelectorAll(".yp-onizleme a")].some((a) => a.getAttribute("href")?.startsWith("javascript")) })`);
  if (xss.betik || xss.js) throw new Error("önizlemede betik/javascript: bağlantısı var");
  return `${await ekran("02-sayfa-onizleme")}; durum taslak; SEO başlık/açıklama kayıtlı; <script> ve javascript: bağlantısı etkisiz`;
});

await adim(6, "Sayfa yayınlama, düzenleme ve yayından kaldırma", async () => {
  await tikla("İçerik");
  await tikla("Yayınla"); await diyalogOnayla("Yayınla");
  await bildirimBekle("Yayınlandı");
  await doldur("Başlık (H1)", "Kabul testi sayfası (düzenlendi)");
  await tikla("Taslağı kaydet"); await bildirimBekle("Taslak kaydedildi");
  let g = await api("GET", `/api/yonetim/sayfalar/${SAYFA_ID}`, null, await cerezler());
  if (g.j.sayfa.durum !== "yayinda" || g.j.sayfa.yayindaki.hero.baslik !== "Kabul testi için oluşturulan sayfa" || g.j.sayfa.taslak.hero.baslik !== "Kabul testi sayfası (düzenlendi)") throw new Error("yayın/taslak ayrımı bozuk");
  await tikla("Değişiklikleri yayınla"); await diyalogOnayla("Yayınla"); await bildirimBekle("Yayınlandı");
  g = await api("GET", `/api/yonetim/sayfalar/${SAYFA_ID}`, null, await cerezler());
  if (g.j.sayfa.yayindaki.hero.baslik !== "Kabul testi sayfası (düzenlendi)") throw new Error("düzenleme yayınlanmadı");
  return "yayınla → yayındaki içerik sabit, taslak ayrı düzenlendi → değişiklikler yayınlandı";
});

let MAKALE_SLUG = "kabul-testi-makalesi";
await adim(7, "Kaynak Merkezi makalesi oluşturma ve yayınlama", async () => {
  await git("/admin/makaleler/");
  await tikla("+ Yeni makale");
  await doldur("Başlık", "Kabul testi makalesi");
  await doldur("Adres (isteğe bağlı)", MAKALE_SLUG);
  await tikla("Taslak oluştur");
  await yolBu("/admin/makaleler/duzenle/");
  await metinVar("Özet / açıklama");
  await doldur("Özet / açıklama", "Kabul testinde yazılan makale özeti; listelerde ve arama sonuçlarında görünecek metin.");
  await doldur("Gövde", "## Giriş\n\nKabul testi makale gövdesi. [ERP nedir](/kaynaklar/erp-nedir/)\n\n## Sonuç\n\nBitti.");
  await bekleKosul(`[...document.querySelectorAll("select option")].some((o) => o.textContent === "Temel kavramlar")`);
  await hazirla();
  await degerlendir(`(() => { const s = __e.alan("Kategori"); const o = [...s.options].find((x) => x.textContent === "Temel kavramlar"); __e.yaz(s, o.value); })()`);
  await tikla("Taslağı kaydet"); await bildirimBekle("Taslak kaydedildi");
  await tikla("Yayınla"); await diyalogOnayla("Yayınla"); await bildirimBekle("Yayınlandı");
  const l = await api("GET", "/api/yonetim/makaleler", null, await cerezler());
  const m = l.j.makaleler.find((x) => x.slug === MAKALE_SLUG);
  if (m?.durum !== "yayinda" || m.kategori !== "Temel kavramlar") throw new Error(JSON.stringify(m));
  return `${await ekran("03-makale")}; yayında, kategori Temel kavramlar`;
});

let MEDYA_ID;
await adim(8, "Görsel yükleme, alt metin, kullanım yeri ve silme koruması", async () => {
  await git("/admin/medya/");
  await metinVar("Henüz dosya yok");
  await dosyaSec('input[type="file"]', PNG);
  await bildirimBekle("1 dosya yüklendi");
  await bekleKosul(`!!document.querySelector(".yp-onizleme-gorsel")`);
  await doldur("Alt metin", "Kabul testi görseli");
  await tikla("Kaydet"); await bildirimBekle("Kaydedildi");
  const l = await api("GET", "/api/yonetim/medya", null, await cerezler());
  MEDYA_ID = l.j.medya[0].id;
  if (l.j.medya[0].alt_metin !== "Kabul testi görseli") throw new Error("alt metin");
  const sunum = await fetch(URL_ + l.j.medya[0].url);
  if (sunum.status !== 200 || !(sunum.headers.get("content-security-policy") || "").includes("sandbox")) throw new Error(`sunum ${sunum.status}`);
  // Kapak olarak kullan → silme engellenir
  const c = await cerezler();
  const g = await api("GET", `/api/yonetim/sayfalar/${SAYFA_ID}`, null, c);
  await api("PUT", `/api/yonetim/sayfalar/${SAYFA_ID}`, { surum: g.j.sayfa.surum, baslik: g.j.sayfa.baslik, menude: false, sira: 100, icerik: { ...g.j.sayfa.taslak, kapakGorsel: MEDYA_ID } }, c);
  const sil = await api("DELETE", `/api/yonetim/medya/${MEDYA_ID}`, null, c);
  if (sil.durum !== 409) throw new Error(`kullanımdaki dosya silme → ${sil.durum}`);
  const svg = new FormData(); svg.set("dosya", new Blob(['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'], { type: "image/svg+xml" }), "kotu.svg");
  const sv = await fetch(`${URL_}/api/yonetim/medya`, { method: "POST", headers: { origin: URL_, "x-adn-yonetim": "1", cookie: c }, body: svg });
  const sahte = new FormData(); sahte.set("dosya", new Blob(["MZ sahte exe"], { type: "image/png" }), "sahte.png");
  const sh = await fetch(`${URL_}/api/yonetim/medya`, { method: "POST", headers: { origin: URL_, "x-adn-yonetim": "1", cookie: c }, body: sahte });
  if (sv.status !== 422 || sh.status !== 415) throw new Error(`betikli SVG ${sv.status}, sahte PNG ${sh.status}`);
  return `${await ekran("04-medya")}; sunum CSP sandbox; kullanımdaki dosya silme 409; betikli SVG 422; içerik/tür uyuşmazlığı 415`;
});

await adim(9, "İletişim formu kaydı (sitede gönder → panelde gör)", async () => {
  await git("/iletisim/");
  await bekle(3500); // form bot tuzağı: çok hızlı gönderim reddedilir
  await doldur("Ad soyad", "Deneme Kişisi");
  await doldur("E-posta", "deneme.kisi@example.com");
  await doldur("Konu", "Kabul testi başvurusu");
  await doldur("Mesajınız", "Bu bir kabul testi mesajıdır; gerçek bir başvuru değildir.");
  await degerlendir(`(() => { const k = document.querySelector('input[name="kvkk"]'); if (!k.checked) k.click(); })()`);
  await hazirla();
  await degerlendir(`[...document.querySelectorAll("form button[type=submit], form button:not([type])")].find((b) => __e.gorunur(b)).click()`);
  await bekleKosul(`/Talebiniz|alındı|teşekkür/i.test(document.body.innerText) && !document.querySelector("form [aria-invalid=true]")`, 15000, "form başarı mesajı");
  await git("/admin/basvurular/");
  await metinVar("Deneme Kişisi");
  return `${await ekran("05-basvurular")}; başvuru listede; bildirim yapılandırılmamış olsa da kayıt var`;
});

await adim(10, "Başvuru durum değiştirme, iç not, CSV", async () => {
  await tikla("Deneme Kişisi");
  await yolBu("/admin/basvurular/detay/");
  await metinVar("Kabul testi başvurusu");
  await hazirla();
  await degerlendir(`__e.yaz(__e.alan("Başvuru durumu"), "inceleniyor")`);
  await bildirimBekle("Durum güncellendi");
  await doldur("Not ekle (yalnız panelde görünür)", "Kabul testi iç notu");
  await tikla("Notu kaydet");
  await metinVar("Kabul testi iç notu");
  const id = await degerlendir(`new URLSearchParams(location.search).get("id")`);
  const c = await cerezler();
  const g = await api("GET", `/api/yonetim/basvurular/${id}`, null, c);
  if (g.j.basvuru.durum !== "inceleniyor" || g.j.basvuru.kaynak_sayfa !== "/iletisim/") throw new Error(JSON.stringify({ d: g.j.basvuru.durum, k: g.j.basvuru.kaynak_sayfa }));
  const csv = await fetch(`${URL_}/api/yonetim/basvurular.csv`, { headers: { cookie: c, "x-adn-yonetim": "1" } });
  const metin = await csv.text();
  if (!metin.includes("Deneme Kişisi")) throw new Error("CSV");
  return `${await ekran("06-basvuru-detay")}; durum İnceleniyor, not kayıtlı, kaynak sayfa /iletisim/, CSV ${metin.split("\n").length - 1} satır`;
});

let DEMO_ID;
await adim(11, "ADN ERP demo sürümü oluşturma ve dosya yükleme (çok parçalı)", async () => {
  await git("/admin/demo/");
  await tikla("+ Yeni sürüm");
  await doldur("Sürüm numarası", "18.0.0");
  await doldur("Kısa açıklama", "Kabul testi demo sürümü");
  await tikla("Sürümü oluştur");
  await yolBu("/admin/demo/surum/");
  DEMO_ID = await degerlendir(`new URLSearchParams(location.search).get("id")`);
  await metinVar("Kurulum dosyası seç");
  await dosyaSec('input[type="file"]', DEMO);
  await bildirimBekle("SHA-256 doğrulandı", 120000);
  const g = await api("GET", `/api/yonetim/demo/${DEMO_ID}`, null, await cerezler());
  if (g.j.surum.boyut !== demoVeri.length) throw new Error("boyut");
  return `25 MB dosya 2 parça hâlinde yüklendi; durum ${g.j.surum.durum}`;
});

await adim(12, "SHA-256 doğrulama (tarayıcı özeti = bağımsız hesap = depodan geri indirme)", async () => {
  const g = await api("GET", `/api/yonetim/demo/${DEMO_ID}`, null, await cerezler());
  const s = g.j.surum;
  if (s.durum !== "dogrulandi" || s.sha256_beyan !== demoSha || s.sha256_dogrulanan !== demoSha) throw new Error(JSON.stringify({ durum: s.durum, beyan: s.sha256_beyan?.slice(0, 12), dogru: s.sha256_dogrulanan?.slice(0, 12) }));
  // Doğrulanmamış sürüm yayınlanamaz
  const c = await cerezler();
  const yeni = await api("POST", "/api/yonetim/demo", { surum: "18.0.9", surumTarihi: "2026-12-22" }, c);
  const yay = await api("POST", `/api/yonetim/demo/${yeni.j.id}/yayinla`, {}, c);
  if (yay.durum !== 409) throw new Error(`doğrulanmamış yayın → ${yay.durum}`);
  await api("DELETE", `/api/yonetim/demo/${yeni.j.id}`, null, c);
  return `${await ekran("07-demo-dogrulandi")}; SHA-256 ${demoSha.slice(0, 16)}… (Node ile bağımsız hesaplandı) eşleşti, yöntem ${s.dogrulama_yontemi}; doğrulanmamış sürüm yayını 409`;
});

await adim(13, "Demo yayınlama; demo formu kişiye özel bağlantı verir (indirme + SHA başlığı + sayaç)", async () => {
  await git(`/admin/demo/surum/?id=${DEMO_ID}`);
  await metinVar("Sitede güncel sürüm olarak göster");
  await tikla("Yayınla"); await diyalogOnayla("Yayınla"); await bildirimBekle("Sürüm yayınlandı");
  const g = await (await fetch(`${URL_}/api/demo/guncel`)).json();
  if (g.guncel?.surum !== "18.0.0") throw new Error(JSON.stringify(g));
  if ((await fetch(`${URL_}/api/demo/indir/guncel`)).status !== 404) throw new Error("herkese açık indirme ucu açık");
  // Ziyaretçi: demo talep formu → ekranda kişiye özel bağlantı
  await git("/adn-erp-demo/");
  await bekle(3500); // form bot tuzağı: çok hızlı gönderim reddedilir
  await doldur("Ad soyad", "Demo Deneme");
  await doldur("E-posta", "demo.deneme@example.com");
  await doldur("Şirket", "Kabul Testi Ltd.");
  await degerlendir(DEMO_SECIMLERI);
  await hazirla();
  await degerlendir(`[...document.querySelectorAll("form button[type=submit], form button:not([type])")].find((b) => __e.gorunur(b)).click()`);
  await bekleKosul(`/Demo indirme bağlantınız hazır/.test(document.body.innerText)`, 15000, "demo bağlantısı");
  const baglanti = await degerlendir(`[...document.querySelectorAll("a")].find((a) => a.textContent.trim() === "Demoyu indir")?.href`);
  if (!/\/api\/demo\/baglanti\/[A-Za-z0-9_-]{43}$/.test(baglanti || "")) throw new Error(`bağlantı: ${baglanti}`);
  const gorsel = await ekran("07b-demo-baglantisi");
  const ind = await fetch(baglanti);
  const veri = Buffer.from(await ind.arrayBuffer());
  const sha = crypto.createHash("sha256").update(veri).digest("hex");
  if (sha !== demoSha || ind.headers.get("x-adn-sha256") !== demoSha) throw new Error("indirilen dosya özeti uyuşmuyor");
  await bekle(800);
  const s = await api("GET", `/api/yonetim/demo/${DEMO_ID}`, null, await cerezler());
  if (s.j.surum.indirme_sayisi !== 1) throw new Error(`sayaç ${s.j.surum.indirme_sayisi}`);
  return `${gorsel}; /api/demo/guncel → 18.0.0; herkese açık indirme 404; formdan kişiye özel bağlantı; indirilen dosyanın SHA-256'sı eşleşti; indirme sayacı 1`;
});

await adim(14, "Eski sürüm arşivleme ve geri alma (rollback)", async () => {
  const c = await cerezler();
  const yeni = await api("POST", "/api/yonetim/demo", { surum: "18.0.1", surumTarihi: "2026-12-22", aciklama: "Kabul testi ikinci sürüm" }, c);
  await git(`/admin/demo/surum/?id=${yeni.j.id}`);
  await metinVar("Kurulum dosyası seç");
  await dosyaSec('input[type="file"]', DEMO2);
  await bildirimBekle("SHA-256 doğrulandı", 60000);
  await tikla("Yayınla"); await diyalogOnayla("Yayınla"); await bildirimBekle("Sürüm yayınlandı");
  if ((await (await fetch(`${URL_}/api/demo/guncel`)).json()).guncel?.surum !== "18.0.1") throw new Error("güncel 18.0.1 olmadı");
  await git(`/admin/demo/surum/?id=${DEMO_ID}`);
  await tikla("Arşivle"); await diyalogOnayla("Arşivle"); await bildirimBekle("Sürüm arşivlendi");
  if ((await (await fetch(`${URL_}/api/demo/guncel`)).json()).guncel?.surum !== "18.0.1") throw new Error("arşivlenen sürüm güncel kaldı");
  // Rollback: yeni sürüm sorunlu → arşivden geri al ve güncel yap
  await tikla("Geri al ve güncel yap"); await diyalogOnayla("Geri al"); await bildirimBekle("geri alındı");
  if ((await (await fetch(`${URL_}/api/demo/guncel`)).json()).guncel?.surum !== "18.0.0") throw new Error("rollback başarısız");
  await git("/admin/demo/");
  return `${await ekran("08-demo-liste")}; 18.0.1 güncel → 18.0.0 arşiv (sunulmaz) → geri alındı, güncel 18.0.0`;
});

await adim(15, "Mobil görünüm (panel ve site)", async () => {
  await git("/admin/");
  const a = await ekran("09-mobil-genel-bakis", true);
  await git("/admin/basvurular/");
  const b = await ekran("10-mobil-basvurular", true);
  await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await git("/admin/");
  const tasma = await degerlendir("document.documentElement.scrollWidth > window.innerWidth + 1");
  await degerlendir(`document.querySelector(".yp-menu-dugme").click()`); await bekle(400);
  const menu = await degerlendir(`getComputedStyle(document.querySelector(".yp-yan")).transform === "none"`);
  const c = await ekran("11-mobil-menu", true);
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  if (tasma) throw new Error("yatay taşma var");
  if (!menu) throw new Error("mobil menü açılmadı");
  return `${a}, ${b}, ${c}; yatay taşma yok; mobil menü açılıyor`;
});

await adim(16, "Rol yetkisi: editör başvuru/demo/kullanıcı/yedek uçlarına erişemez", async () => {
  const c = await cerezler();
  const k = await api("POST", "/api/yonetim/kullanicilar", { kullaniciAdi: "e2e.editor", ad: "Kabul Editörü", rol: "editor" }, c);
  const belirtec = k.j.baglanti.split("#")[1];
  const parola = `Editor-${crypto.randomBytes(9).toString("base64url")}`;
  const s = await api("POST", "/api/yonetim/sifirla", { belirtec, parola });
  if (s.durum !== 200) throw new Error(`parola belirleme ${s.durum}`);
  const g = await api("POST", "/api/yonetim/giris", { kullaniciAdi: "e2e.editor", parola });
  const ec = g.r.headers.get("set-cookie").split(";")[0];
  const kodlar = {};
  for (const u of ["basvurular", "demo", "kullanicilar", "yedek", "denetim"]) kodlar[u] = (await api("GET", `/api/yonetim/${u}`, null, ec)).durum;
  kodlar["ayar-kaydet"] = (await api("PUT", "/api/yonetim/ayarlar/kurumsal", { deger: { markaAdi: "X", sosyal: [], gizlilikBaglantisi: true, kvkkBaglantisi: true } }, ec)).durum;
  const izinli = (await api("GET", "/api/yonetim/sayfalar", null, ec)).durum;
  if (Object.values(kodlar).some((x) => x !== 403) || izinli !== 200) throw new Error(JSON.stringify({ ...kodlar, sayfalar: izinli }));
  const tekrar = await api("POST", "/api/yonetim/sifirla", { belirtec, parola: parola + "x" });
  if (tekrar.durum === 200) throw new Error("belirteç ikinci kez kullanıldı");
  return `editör: ${Object.entries(kodlar).map(([a, b]) => `${a} ${b}`).join(", ")}; sayfalar 200; sıfırlama bağlantısı tek kullanımlık`;
});

await adim(17, "CSRF ve kaba kuvvet koruması", async () => {
  const c = await cerezler();
  const baslik = await fetch(`${URL_}/api/yonetim/sayfalar`, { method: "POST", headers: { origin: URL_, cookie: c, "content-type": "application/json" }, body: JSON.stringify({ baslik: "csrf" }) });
  const koken = await fetch(`${URL_}/api/yonetim/sayfalar`, { method: "POST", headers: { origin: "https://kotu.example", "x-adn-yonetim": "1", cookie: c, "content-type": "application/json" }, body: JSON.stringify({ baslik: "csrf" }) });
  if (baslik.status !== 403 || koken.status !== 403) throw new Error(`başlıksız ${baslik.status}, yabancı köken ${koken.status}`);
  const kodlar = [];
  for (let i = 0; i < 7; i++) kodlar.push((await api("POST", "/api/yonetim/giris", { kullaniciAdi: "e2e.editor", parola: "yanlis-parola-0000" })).durum);
  if (!kodlar.includes(429)) throw new Error(kodlar.join(","));
  return `başlıksız 403, yabancı köken 403; ardışık yanlış giriş: ${kodlar.join(",")}`;
});

await adim(18, "Yedek alma ve geri yükleme (önceki durum yedeği ile)", async () => {
  const c = await cerezler();
  const y = await fetch(`${URL_}/api/yonetim/yedek`, { headers: { cookie: c, "x-adn-yonetim": "1" } });
  const yedek = await y.json();
  fs.writeFileSync(path.join(profil, "yedek.json"), JSON.stringify(yedek));
  const once = yedek.tablolar.sayfalar.length;
  // Yedekten sonra bir değişiklik yap, sonra yedeği geri yükle → değişiklik geri alınmalı
  await api("POST", "/api/yonetim/sayfalar", { baslik: "Yedekten sonra eklenen", yol: "/yedek-sonrasi/" }, c);
  await git("/admin/yedek/");
  await metinVar("Yedekten geri yükle");
  await dosyaSec('input[type="file"]', path.join(profil, "yedek.json"));
  await metinVar("Yedek tarihi");
  await doldur("Parolanız (yeniden doğrulama)", YONETICI.parola);
  await doldur("Onay için GERİ YÜKLE yazın", "GERİ YÜKLE");
  await tikla("Geri yükle"); await diyalogOnayla("Geri yükle");
  await bildirimBekle("Yedek geri yüklendi", 30000);
  const l = await api("GET", "/api/yonetim/sayfalar", null, c);
  if (l.j.sayfalar.some((s) => s.yol === "/yedek-sonrasi/") || l.j.sayfalar.length !== once) throw new Error(`sayfa sayısı ${l.j.sayfalar.length} / ${once}`);
  const liste = await api("GET", "/api/yonetim/yedek/liste", null, c);
  if (!liste.j.yedekler.length) throw new Error("önceki durum yedeği yok");
  return `${await ekran("12-yedek")}; yedek (${Object.values(yedek.tablolar).reduce((a, b) => a + b.length, 0)} satır) geri yüklendi, sonradan eklenen sayfa kalktı, önceki durum yedeği R2'de`;
});

await adim(19, "Hatalı işlemde veri kaybı yok (eşzamanlı düzenleme, geçersiz içerik, bildirim hatası)", async () => {
  const c = await cerezler();
  const g = await api("GET", `/api/yonetim/sayfalar/${SAYFA_ID}`, null, c);
  const eski = g.j.sayfa.surum;
  const bir = await api("PUT", `/api/yonetim/sayfalar/${SAYFA_ID}`, { surum: eski, baslik: "Birinci kullanıcı", menude: false, sira: 100, icerik: g.j.sayfa.taslak }, c);
  const iki = await api("PUT", `/api/yonetim/sayfalar/${SAYFA_ID}`, { surum: eski, baslik: "İkinci kullanıcı", menude: false, sira: 100, icerik: g.j.sayfa.taslak }, c);
  const gecersiz = await api("PUT", `/api/yonetim/sayfalar/${SAYFA_ID}`, { surum: bir.j.surum, baslik: "x", icerik: { ...g.j.sayfa.taslak, bloklar: [{ tur: "html", metin: "<b>" }] } }, c);
  const son = await api("GET", `/api/yonetim/sayfalar/${SAYFA_ID}`, null, c);
  if (bir.durum !== 200 || iki.durum !== 409 || gecersiz.durum !== 422 || son.j.sayfa.baslik !== "Birinci kullanıcı") throw new Error(JSON.stringify({ bir: bir.durum, iki: iki.durum, gecersiz: gecersiz.durum, baslik: son.j.sayfa.baslik }));
  const b = await api("GET", "/api/yonetim/basvurular", null, c);
  const durum = b.j.basvurular[0]?.bildirim_durumu;
  return `eski sürümle kayıt 409 (üzerine yazılmadı), geçersiz blok 422 (kayıt değişmedi); e-posta yapılandırılmamışken başvuru kayıtlı (bildirim: ${durum})`;
});

await adim(20, "Yayın paketi: yalnız yayındaki içerik, anahtarla okunur", async () => {
  const p = await fetch(`${URL_}/api/yayin/paket`, { headers: { authorization: `Bearer ${YAYIN_OKUMA}` } });
  const j = await p.json();
  const sayfa = j.sayfalar.find((s) => s.yol === "/kabul-testi/");
  const makale = j.makaleler.find((m) => m.slug === MAKALE_SLUG);
  const taslakSizdi = j.sayfalar.some((s) => s.yol === "/yedek-sonrasi/");
  const guncel = j.demo.find((d) => d.guncel && d.indirilebilir)?.surum;
  if (JSON.stringify(j.demo).includes("/api/demo/")) throw new Error("pakette indirme adresi var");
  if (!sayfa || !makale || taslakSizdi || guncel !== "18.0.0") throw new Error(JSON.stringify({ sayfa: !!sayfa, makale: !!makale, taslakSizdi, demo: guncel }));
  fs.writeFileSync(path.join(CIKTI, "paket-ozet.json"), JSON.stringify({ sayfa: j.sayfalar.length, makale: j.makaleler.length, medya: j.medya.length, yonlendirme: j.yonlendirmeler.length, demo: j.demo.map((d) => `${d.surum}:${d.durum}`) }, null, 2));
  return `paket: ${j.sayfalar.length} sayfa, ${j.makaleler.length} makale, ${j.medya.length} medya, indirilebilir demo ${guncel}; taslak içerik pakette yok`;
});

await adim(21, "Panel konsol hatası yok", async () => {
  // Chrome'un "beforeunload ... user gesture" notu uygulama hatası değildir: kaydedilmemiş değişiklik uyarısı betikle gezinmede tarayıcıca bastırılır.
  const gercek = konsolHatalari.filter((h) => !/status of (401|403|404|409|415|422|429)/.test(h) && !/beforeunload/.test(h));
  if (gercek.length) throw new Error(gercek.slice(0, 3).join(" | "));
  return `${konsolHatalari.length} beklenen ağ hatası dışında konsol hatası yok`;
});

fs.writeFileSync(path.join(CIKTI, "sonuc.json"), JSON.stringify({ zaman: new Date().toISOString(), url: URL_, sonuclar }, null, 2));
const basarisiz = sonuclar.filter((s) => s.durum !== "PASS").length;
console.log(`\n${sonuclar.length - basarisiz}/${sonuclar.length} PASS`);
ws.close(); chrome.kill();
await bekle(500);
try { fs.rmSync(profil, { recursive: true, force: true }); } catch { /* Chrome dosyayı tutuyor olabilir */ }
process.exit(basarisiz ? 1 : 0);
