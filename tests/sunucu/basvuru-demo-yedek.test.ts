// Kabul: iletişim formu kaydı (bildirim başarısız olsa da kayıt kalır), durum/not/CSV/KVKK; demo yükleme, SHA-256, yayın, güncel, arşiv, geri alma;
// yedek alma ve geri yükleme; hata durumunda veri kaybı olmaması.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { GUCLU_PAROLA, Istemci, KOKEN, YEDEK_ANAHTARI, kullaniciEkleVeGir, ortamKur, talepGonder, talepGovdesi, type TestOrtami, yoneticiKur } from "./yardimci.ts";
import { PARCA_BOYUTU } from "../../sunucu/demo.ts";
import { csvHucre } from "../../sunucu/basvuru.ts";

let t: TestOrtami, y: Istemci;
before(async () => { t = await ortamKur(); y = await yoneticiKur(t.ortam); });
after(async () => { await t.kapat(); });

describe("başvurular", () => {
  it("bildirim yapılandırılmamış olsa da başvuru kaydedilir", async () => {
    const z = new Istemci(t.ortam, "192.0.2.1");
    const r = await talepGonder(z, talepGovdesi({ kaynakSayfa: "/iletisim/" }));
    assert.equal(r.durum, 200, r.metin);
    const l = await y.get("/api/yonetim/basvurular");
    assert.equal(l.govde.toplam, 1);
    assert.equal(l.govde.basvurular[0].bildirim_durumu, "yapilandirilmamis");
    const ip = await t.ortam.DB.prepare("SELECT ip_ozet FROM basvurular").first<{ ip_ozet: string }>();
    assert.ok(ip!.ip_ozet && !ip!.ip_ozet.includes("192.0.2.1"), "ham IP saklanmaz");
  });

  it("e-posta/webhook hatasında kayıt kaybolmaz, hata işaretlenir ve yeniden gönderilebilir", async () => {
    const asil = globalThis.fetch;
    (t.ortam as { TALEP_WEBHOOK_URL?: string }).TALEP_WEBHOOK_URL = "https://ornek.invalid/webhook";
    let basarili = false;
    globalThis.fetch = (async () => (basarili ? new Response("{}") : new Response("hata", { status: 500 }))) as typeof fetch;
    try {
      const z = new Istemci(t.ortam, "192.0.2.2");
      const r = await talepGonder(z, talepGovdesi({ tur: "demo", sirket: "Örnek Üretim", sektor: "Üretim", kullanici: "6–25", mesaj: "" }));
      assert.equal(r.durum, 200);
      const l = await y.get("/api/yonetim/basvurular?kategori=demo");
      assert.equal(l.govde.basvurular.length, 1);
      const b = l.govde.basvurular[0];
      assert.equal(b.bildirim_durumu, "basarisiz");
      basarili = true;
      const yeniden = await y.post(`/api/yonetim/basvurular/${b.id}/bildirim`);
      assert.equal(yeniden.govde.durum, "gonderildi");
    } finally { globalThis.fetch = asil; delete (t.ortam as { TALEP_WEBHOOK_URL?: string }).TALEP_WEBHOOK_URL; }
  });

  it("6 kategori kabul edilir; bot, geçersiz alan, yabancı köken ve fazla istek reddedilir", async () => {
    for (const [i, tur] of ["proje", "isbirligi", "entegrasyon", "diger"].entries()) {
      const r = await talepGonder(new Istemci(t.ortam, `192.0.2.${10 + i}`), talepGovdesi({ tur, hizmet: "Özel yazılım" }));
      assert.equal(r.durum, 200, `${tur}: ${r.metin}`);
    }
    const tk = await talepGonder(new Istemci(t.ortam, "192.0.2.40"), talepGovdesi({ tur: "teklif", paket: "Profesyonel", sektor: "Üretim", kullanici: "6–25", mesaj: "" }));
    assert.equal(tk.durum, 200, tk.metin);
    const teklifler = (await y.get("/api/yonetim/basvurular?kategori=teklif")).govde.basvurular;
    assert.equal(teklifler.length, 1);
    assert.equal(teklifler[0].konu, "Fiyat teklifi: Profesyonel");
    const once = (await y.get("/api/yonetim/basvurular")).govde.toplam;
    const z = new Istemci(t.ortam, "192.0.2.50");
    assert.equal((await talepGonder(z, talepGovdesi({ web_sitesi: "http://spam" }))).durum, 200, "bot başarı görür");
    assert.equal((await talepGonder(z, talepGovdesi({ baslangic: Date.now() }))).durum, 200, "çok hızlı doldurma");
    assert.equal((await y.get("/api/yonetim/basvurular")).govde.toplam, once, "bot kaydı yok");
    assert.equal((await talepGonder(z, talepGovdesi({ eposta: "gecersiz" }))).durum, 422);
    assert.equal((await talepGonder(z, talepGovdesi({ tur: "yonetici" }))).durum, 422);
    assert.equal((await talepGonder(z, talepGovdesi({ kvkk: false }))).durum, 422);
    assert.equal((await z.post("/api/talep", talepGovdesi(), { csrf: false, koken: "https://kotu.example", basliklar: { "x-adn-talep": "1" } })).durum, 403);
    const s = new Istemci(t.ortam, "192.0.2.60");
    const sonuclar = [];
    for (let i = 0; i < 6; i++) sonuclar.push((await talepGonder(s, talepGovdesi())).durum);
    assert.deepEqual(sonuclar, [200, 200, 200, 200, 200, 429]);
  });

  it("durum değişir, iç not eklenir, arşivlenir, aranır", async () => {
    const l = await y.get("/api/yonetim/basvurular?kategori=genel");
    const id = l.govde.basvurular[0].id;
    for (const d of ["inceleniyor", "geri-donus-bekleniyor", "tamamlandi"]) assert.equal((await y.post(`/api/yonetim/basvurular/${id}/durum`, { durum: d })).durum, 200);
    assert.equal((await y.post(`/api/yonetim/basvurular/${id}/durum`, { durum: "silindi" })).durum, 422);
    assert.equal((await y.post(`/api/yonetim/basvurular/${id}/not`, { metin: "Pazartesi aranacak." })).durum, 201);
    const d = await y.get(`/api/yonetim/basvurular/${id}`);
    assert.equal(d.govde.basvuru.durum, "tamamlandi");
    assert.equal(d.govde.notlar[0].metin, "Pazartesi aranacak.");
    await y.post(`/api/yonetim/basvurular/${id}/durum`, { durum: "arsiv" });
    assert.ok(!(await y.get("/api/yonetim/basvurular")).govde.basvurular.some((b: { id: string }) => b.id === id), "arşiv varsayılan listede yok");
    assert.equal((await y.get("/api/yonetim/basvurular?durum=arsiv")).govde.basvurular.length, 1);
    assert.ok((await y.get("/api/yonetim/basvurular?ara=Deneme")).govde.toplam >= 1);
  });

  it("CSV dışa aktarımı formül enjeksiyonuna karşı korunur", async () => {
    await talepGonder(new Istemci(t.ortam, "192.0.2.70"), talepGovdesi({ ad: "=HYPERLINK(\"http://x\")", konu: "+SUM(1)" }));
    const r = await y.get("/api/yonetim/basvurular.csv");
    assert.equal(r.durum, 200);
    assert.match(r.basliklar.get("content-type")!, /text\/csv/);
    assert.ok(r.metin.includes(`"'=HYPERLINK(""http://x"")"`));
    assert.ok(!/;"=/.test(r.metin));
    assert.equal(csvHucre("-1+2"), `"'-1+2"`);
  });

  it("KVKK: anonimleştirme kişisel alanları siler, saklama süresi temizliği çalışır", async () => {
    const id = (await y.get("/api/yonetim/basvurular?kategori=proje")).govde.basvurular[0].id;
    await y.post(`/api/yonetim/basvurular/${id}/not`, { metin: "Kişisel not" });
    assert.equal((await y.post(`/api/yonetim/basvurular/${id}/anonimlestir`)).durum, 200);
    const d = (await y.get(`/api/yonetim/basvurular/${id}`)).govde;
    assert.equal(d.basvuru.eposta, "[silindi]");
    assert.equal(d.basvuru.mesaj, null);
    assert.equal(d.notlar.length, 0);
    await t.ortam.DB.prepare("UPDATE basvurular SET olusturma = '2020-01-01T00:00:00.000Z' WHERE kategori = 'isbirligi'").run();
    const s = await y.post("/api/yonetim/basvurular/saklama", { ay: 24 });
    assert.equal(s.govde.anonimlestirilen, 1);
  });
});

// ---------------- DEMO ----------------
function dosyaUret(boyut: number) {
  const b = new Uint8Array(boyut);
  for (let i = 0; i < boyut; i += 4096) b[i] = (i / 4096) % 251;
  b[0] = 0x4d; b[1] = 0x5a; // "MZ"
  return b;
}
const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

async function demoYukle(surum: string, dosya: Uint8Array, beyan = sha(dosya)) {
  const o = await y.post("/api/yonetim/demo", { surum, surumTarihi: "2026-12-22", aciklama: `ADN ERP ${surum}`, degisiklikNotlari: "- Yeni: yönetim paneli" });
  assert.equal(o.durum, 201, o.metin);
  const id = o.govde.id;
  const b = await y.post(`/api/yonetim/demo/${id}/yukleme`, { dosyaAdi: `ADN_ERP_Kurulum_${surum}.exe`, boyut: dosya.byteLength, sha256: beyan });
  assert.equal(b.durum, 200, b.metin);
  const parcalar = [];
  for (let no = 1; no <= b.govde.parcaSayisi; no++) {
    const p = await y.istek("PUT", `/api/yonetim/demo/${id}/yukleme?no=${no}`, undefined, { ham: dosya.slice((no - 1) * PARCA_BOYUTU, no * PARCA_BOYUTU), basliklar: { "content-type": "application/octet-stream" } });
    assert.equal(p.durum, 200, p.metin);
    parcalar.push({ no, etag: p.govde.etag });
  }
  const tm = await y.post(`/api/yonetim/demo/${id}/yukleme/tamamla`, { parcalar });
  assert.equal(tm.durum, 200, tm.metin);
  return id as string;
}

describe("ADN ERP demo sürümleri", () => {
  let v1 = "", v2 = "";
  const dosya1 = dosyaUret(PARCA_BOYUTU + 1234567); // 2 parça: çok parçalı yükleme gerçekten sınanır

  it("sürüm oluşturulur, dosya parça parça yüklenir; doğrulanmadan yayınlanamaz", async () => {
    v1 = await demoYukle("18.0.0", dosya1);
    const s = (await y.get(`/api/yonetim/demo/${v1}`)).govde.surum;
    assert.equal(s.durum, "yuklendi");
    assert.equal(s.boyut, dosya1.byteLength);
    assert.equal((await y.post(`/api/yonetim/demo/${v1}/yayinla`)).durum, 409);
    assert.equal((await new Istemci(t.ortam).get("/api/demo/guncel")).govde.guncel, null);
  });

  it("SHA-256 uyuşmazlığı reddedilir; geri indirilen dosyanın özeti beyanla eşleşince doğrulanır", async () => {
    // Panel bu dosyayı /dosya ucundan geri indirip özetler; testte aynı bayt akışı doğrudan R2 bağlamasından okunur.
    assert.equal((await y.get(`/api/yonetim/demo/${v1}/dosya`)).durum, 200);
    const nesne = await t.ortam.DEMO.get((await t.ortam.DB.prepare("SELECT dosya_anahtari FROM demo_surumleri WHERE id = ?").bind(v1).first<{ dosya_anahtari: string }>())!.dosya_anahtari);
    const geriOzet = createHash("sha256").update(new Uint8Array(await nesne!.arrayBuffer())).digest("hex");
    assert.equal(geriOzet, sha(dosya1), "R2'deki dosya bit düzeyinde aynı");
    assert.equal((await y.post(`/api/yonetim/demo/${v1}/dogrula`, { sha256: "0".repeat(64) })).durum, 422);
    assert.equal((await y.get(`/api/yonetim/demo/${v1}`)).govde.surum.durum, "yuklendi");
    const d = await y.post(`/api/yonetim/demo/${v1}/dogrula`, { sha256: geriOzet });
    assert.equal(d.durum, 200, d.metin);
    assert.equal(d.govde.yontem, "tarayici-geri-indirme");
  });

  it("sunucu tarafı doğrulama (SUNUCU_SHA_DOGRULA=1) R2 nesnesini akışla özetler", async () => {
    (t.ortam as { SUNUCU_SHA_DOGRULA?: string }).SUNUCU_SHA_DOGRULA = "1";
    try {
      const kucuk = dosyaUret(300_000);
      const id = await demoYukle("17.9.0", kucuk);
      const d = await y.post(`/api/yonetim/demo/${id}/dogrula`, {});
      assert.equal(d.durum, 200, d.metin);
      assert.equal(d.govde.sha256, sha(kucuk));
      assert.equal(d.govde.yontem, "sunucu");
      const bozuk = await demoYukle("17.9.1", kucuk, "a".repeat(64));
      assert.equal((await y.post(`/api/yonetim/demo/${bozuk}/dogrula`, {})).durum, 422, "beyan edilen özetle uyuşmayan dosya");
      assert.equal((await y.sil(`/api/yonetim/demo/${bozuk}`)).durum, 200, "yayınlanmamış sürüm silinebilir");
    } finally { delete (t.ortam as { SUNUCU_SHA_DOGRULA?: string }).SUNUCU_SHA_DOGRULA; }
  });

  it("yayınlanır, güncel olur; herkese açık indirme yok, sürüm bilgisi açık", async () => {
    assert.equal((await y.post(`/api/yonetim/demo/${v1}/yayinla`, {})).durum, 200);
    const z = new Istemci(t.ortam, "192.0.2.90");
    const g = await z.get("/api/demo/guncel");
    assert.equal(g.govde.guncel.surum, "18.0.0");
    assert.equal(g.govde.guncel.sha256, sha(dosya1));
    assert.equal(g.govde.guncel.dosyaAdi, "ADN_ERP_Kurulum_18.0.0.exe");
    assert.ok(!JSON.stringify(g.govde).includes("demo/18.0.0/"), "R2 anahtarı açıklanmaz");
    assert.ok(!JSON.stringify(g.govde).includes("/api/demo/"), "herkese açık indirme adresi verilmez");
    assert.equal((await z.get("/api/demo/indir/guncel")).durum, 404, "eski herkese açık indirme ucu yok");
    assert.equal((await z.get(`/api/demo/indir/${v1}`)).durum, 404);
    assert.equal((await y.istek("PUT", `/api/yonetim/demo/${v1}`, { surum: "18.0.1" })).durum, 409, "yayınlanmış sürüm numarası değişmez");
    assert.equal((await y.sil(`/api/yonetim/demo/${v1}`)).durum, 409, "yayınlanmış sürüm silinmez");
  });

  const demoTalebi = (ip: string, ek: Record<string, unknown> = {}) =>
    talepGonder(new Istemci(t.ortam, ip), talepGovdesi({ tur: "demo", sirket: "Örnek Üretim", sektor: "Üretim", kullanici: "6–25", mesaj: "", ...ek }));
  const yol = (url: string) => { assert.ok(url.startsWith(`${KOKEN}/api/demo/baglanti/`), url); return url.slice(KOKEN.length); };

  it("demo formu kişiye özel, süreli bağlantı verir; indirme çalışır ve sayılır (HEAD sayılmaz)", async () => {
    const r = await demoTalebi("192.0.2.101", { eposta: "talep.bir@ornek.test" });
    assert.equal(r.durum, 200, r.metin);
    const d = r.govde.demo;
    assert.equal(d.surum, "18.0.0");
    assert.equal(d.eposta, false, "e-posta yapılandırılmamış");
    assert.equal(d.azamiIndirme, 5);
    assert.ok(Date.parse(d.sonGecerlilik) - Date.now() > 6.9 * 86_400_000, "7 gün geçerli");
    const z = new Istemci(t.ortam, "198.51.100.7");
    const bas = await z.istek("HEAD", yol(d.url));
    assert.equal(bas.durum, 200);
    const i = await z.get(yol(d.url));
    assert.equal(i.durum, 200);
    assert.match(i.basliklar.get("content-disposition")!, /attachment; filename="ADN_ERP_Kurulum_18.0.0.exe"/);
    assert.equal(i.basliklar.get("x-adn-sha256"), sha(dosya1));
    assert.equal(Number(i.basliklar.get("content-length")), dosya1.byteLength);
    assert.equal((await y.get(`/api/yonetim/demo/${v1}`)).govde.surum.indirme_sayisi, 1, "HEAD sayılmaz");
    const bid = (await t.ortam.DB.prepare("SELECT id FROM basvurular WHERE eposta = 'talep.bir@ornek.test'").first<{ id: string }>())!.id;
    const l = await y.get(`/api/yonetim/basvurular/${bid}/demo-baglantilari`);
    assert.equal(l.govde.baglantilar.length, 1);
    assert.equal(l.govde.baglantilar[0].indirme_sayisi, 1);
    assert.equal(l.govde.baglantilar[0].olusturan, "form");
    assert.equal(l.govde.baglantilar[0].durum, "gecerli");
    assert.ok(!JSON.stringify(l.govde).includes(d.url.split("/").pop()) && !l.metin.includes("belirtec_ozet"), "belirteç ve özeti listede yok");
    const ozet = await t.ortam.DB.prepare("SELECT belirtec_ozet FROM demo_baglantilari WHERE basvuru_id = ?").bind(bid).first<{ belirtec_ozet: string }>();
    assert.notEqual(ozet!.belirtec_ozet, d.url.split("/").pop(), "belirteç düz metin saklanmaz");
  });

  it("geçersiz, süresi dolmuş, sınırı dolmuş ve iptal edilmiş bağlantı indirmez", async () => {
    const z = new Istemci(t.ortam, "198.51.100.8");
    assert.equal((await z.get("/api/demo/baglanti/olmayan")).durum, 404);
    assert.equal((await z.get(`/api/demo/baglanti/${"A".repeat(43)}`)).durum, 404);
    const d = (await demoTalebi("192.0.2.102", { eposta: "talep.iki@ornek.test" })).govde.demo;
    const bid = (await t.ortam.DB.prepare("SELECT id FROM basvurular WHERE eposta = 'talep.iki@ornek.test'").first<{ id: string }>())!.id;
    await t.ortam.DB.prepare("UPDATE demo_baglantilari SET son_gecerlilik = ? WHERE basvuru_id = ?").bind(new Date(Date.now() - 1000).toISOString(), bid).run();
    const s = await z.get(yol(d.url));
    assert.equal(s.durum, 410, "süresi dolmuş");
    assert.match(s.basliklar.get("content-type")!, /text\/html/);
    assert.match(s.metin, /süresi doldu/);
    await t.ortam.DB.prepare("UPDATE demo_baglantilari SET son_gecerlilik = ?, indirme_sayisi = azami_indirme WHERE basvuru_id = ?").bind(new Date(Date.now() + 86_400_000).toISOString(), bid).run();
    assert.equal((await z.get(yol(d.url))).durum, 410, "indirme sınırı dolmuş");
    await t.ortam.DB.prepare("UPDATE demo_baglantilari SET indirme_sayisi = 0 WHERE basvuru_id = ?").bind(bid).run();
    assert.equal((await z.get(yol(d.url))).durum, 200);
    const l = (await y.get(`/api/yonetim/basvurular/${bid}/demo-baglantilari`)).govde.baglantilar;
    assert.equal((await y.post(`/api/yonetim/demo-baglantilari/${l[0].id}/iptal`)).durum, 200);
    assert.equal((await z.get(yol(d.url))).durum, 410, "iptal edilmiş");
    assert.equal((await y.post(`/api/yonetim/demo-baglantilari/${l[0].id}/iptal`)).durum, 404, "iki kez iptal edilmez");
  });

  it("panelden yeni bağlantı üretilir; KVKK silmesi bağlantıları iptal eder; editör de üretebilir, yetkisiz üretemez", async () => {
    await demoTalebi("192.0.2.103", { eposta: "talep.uc@ornek.test" });
    const bid = (await t.ortam.DB.prepare("SELECT id FROM basvurular WHERE eposta = 'talep.uc@ornek.test'").first<{ id: string }>())!.id;
    const u = await y.post(`/api/yonetim/basvurular/${bid}/demo-baglantilari`, {});
    assert.equal(u.durum, 201, u.metin);
    assert.equal(u.govde.eposta, "gonderilmedi");
    const z = new Istemci(t.ortam, "198.51.100.9");
    assert.equal((await z.get(yol(u.govde.url))).durum, 200);
    assert.equal((await z.post(`/api/yonetim/basvurular/${bid}/demo-baglantilari`, {})).durum, 401, "oturumsuz üretilemez");
    const denetim = await t.ortam.DB.prepare("SELECT ayrinti FROM denetim WHERE islem = 'demo-baglanti.olustur' AND hedef_id = ?").bind(bid).first<{ ayrinti: string }>();
    assert.ok(denetim && !denetim.ayrinti.includes(u.govde.url.split("/").pop()), "denetim kaydında belirteç yok");
    assert.equal((await y.post(`/api/yonetim/basvurular/${bid}/anonimlestir`)).durum, 200);
    const acik = await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM demo_baglantilari WHERE basvuru_id = ? AND iptal IS NULL").bind(bid).first<{ n: number }>();
    assert.equal(acik!.n, 0, "KVKK silmesinde bağlantılar iptal");
    assert.equal((await z.get(yol(u.govde.url))).durum, 410);
    assert.equal((await y.post(`/api/yonetim/basvurular/${bid}/demo-baglantilari`, {})).durum, 409, "anonim başvuruya bağlantı yok");
  });

  it("e-posta yapılandırılmışsa bağlantı başvuru sahibine gönderilir; hata kaydı kaybettirmez", async () => {
    const o = t.ortam as { RESEND_API_KEY?: string; TALEP_GONDEREN?: string };
    o.RESEND_API_KEY = "test-anahtar"; o.TALEP_GONDEREN = "ADN Yazılım <bildirim@test.local>";
    const asil = globalThis.fetch;
    const giden: { to: string[]; subject: string; text: string }[] = [];
    let basarisiz = false;
    globalThis.fetch = (async (_u: unknown, i?: RequestInit) => { if (basarisiz) return new Response("hata", { status: 500 }); giden.push(JSON.parse(String(i?.body))); return new Response("{}"); }) as typeof fetch;
    try {
      const r = await demoTalebi("192.0.2.104", { eposta: "talep.dort@ornek.test", ad: "Ayşe Deneme" });
      assert.equal(r.govde.demo.eposta, true);
      assert.equal(giden.length, 1);
      assert.deepEqual(giden[0]!.to, ["talep.dort@ornek.test"]);
      assert.ok(giden[0]!.text.includes(r.govde.demo.url) && giden[0]!.text.includes("Ayşe Deneme"));
      assert.match(giden[0]!.text, /kullanıcı adı demo, parola demo/, "giriş bilgisi e-postada");
      assert.match(giden[0]!.subject, /18\.0\.0/);
      basarisiz = true;
      const r2 = await demoTalebi("192.0.2.105", { eposta: "talep.bes@ornek.test" });
      assert.equal(r2.durum, 200, "e-posta hatası formu bozmaz");
      const b = await t.ortam.DB.prepare("SELECT eposta_durumu FROM demo_baglantilari WHERE basvuru_id = (SELECT id FROM basvurular WHERE eposta = 'talep.bes@ornek.test')").first<{ eposta_durumu: string }>();
      assert.equal(b!.eposta_durumu, "basarisiz");
    } finally { globalThis.fetch = asil; delete o.RESEND_API_KEY; delete o.TALEP_GONDEREN; }
  });

  it("yeni sürüm güncel olunca bağlantılar güncel sürümü indirir; arşivlenen sürüm sunulmaz; geri alınır", async () => {
    v2 = await demoYukle("18.1.0", dosyaUret(500_000));
    const nesne = await t.ortam.DEMO.get((await t.ortam.DB.prepare("SELECT dosya_anahtari FROM demo_surumleri WHERE id = ?").bind(v2).first<{ dosya_anahtari: string }>())!.dosya_anahtari);
    await y.post(`/api/yonetim/demo/${v2}/dogrula`, { sha256: createHash("sha256").update(new Uint8Array(await nesne!.arrayBuffer())).digest("hex") });
    assert.equal((await y.post(`/api/yonetim/demo/${v2}/yayinla`, {})).durum, 200);
    const z = new Istemci(t.ortam, "192.0.2.91");
    assert.equal((await z.get("/api/demo/guncel")).govde.guncel.surum, "18.1.0");
    assert.equal((await y.post(`/api/yonetim/demo/${v1}/arsivle`)).durum, 200);
    const d = (await demoTalebi("192.0.2.106", { eposta: "talep.alti@ornek.test" })).govde.demo;
    assert.equal(d.surum, "18.1.0");
    assert.match((await z.get(yol(d.url))).basliklar.get("content-disposition")!, /18\.1\.0/, "bağlantı güncel sürümü verir");
    // Geri dönüş (rollback): eski sürümü yeniden yayına al ve güncel yap
    assert.equal((await y.post(`/api/yonetim/demo/${v1}/geri-al`, { guncel: true })).durum, 200);
    assert.equal((await z.get("/api/demo/guncel")).govde.guncel.surum, "18.0.0");
    const tek = await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM demo_surumleri WHERE guncel = 1").first<{ n: number }>();
    assert.equal(tek!.n, 1, "tek güncel sürüm");
  });

  it("gıda sektörü seçen kişiye yayındaki gıda demosu verilir; diğerlerine genel demo; gıda demosu yoksa genel demoya düşer", async () => {
    const once = (await demoTalebi("192.0.2.110", { eposta: "gida.bir@ornek.test", sektor: "Gıda üretimi" })).govde.demo;
    assert.equal(once.surum, "18.0.0", "gıda demosu yayında değilken genel demo");
    const dosya = dosyaUret(400_000);
    const id = await demoYukle("18.0.0-gida", dosya);
    const taslakken = (await demoTalebi("192.0.2.111", { eposta: "gida.iki@ornek.test", sektor: "Gıda üretimi" })).govde.demo;
    assert.equal(taslakken.surum, "18.0.0", "yayınlanmamış gıda demosu verilmez");
    assert.equal((await y.post(`/api/yonetim/demo/${id}/dogrula`, { sha256: sha(dosya) })).durum, 200);
    assert.equal((await y.post(`/api/yonetim/demo/${id}/yayinla`, { guncel: false })).durum, 200);
    const z = new Istemci(t.ortam, "192.0.2.112");
    assert.equal((await z.get("/api/demo/guncel")).govde.guncel.surum, "18.0.0", "genel demo güncel kalır");
    const g = (await demoTalebi("192.0.2.113", { eposta: "gida.uc@ornek.test", sektor: "Gıda üretimi" })).govde.demo;
    assert.equal(g.surum, "18.0.0-gida");
    assert.equal((await z.get(yol(g.url))).basliklar.get("x-adn-sha256"), sha(dosya), "bağlantı gıda dosyasını indirir");
    const bid = (await t.ortam.DB.prepare("SELECT id FROM basvurular WHERE eposta = 'gida.uc@ornek.test'").first<{ id: string }>())!.id;
    assert.equal((await y.get(`/api/yonetim/basvurular/${bid}/demo-baglantilari`)).govde.guncelDemo, "18.0.0-gida", "panel de aynı demoyu gösterir");
    const u = (await demoTalebi("192.0.2.114", { eposta: "insaat@ornek.test", sektor: "İnşaat" })).govde.demo;
    assert.equal(u.surum, "18.0.0");
    assert.equal((await z.get(yol(u.url))).basliklar.get("x-adn-sha256"), sha(dosya1));
  });

  it("yanlış boyutta parça ve eksik parça listesi reddedilir", async () => {
    const o = await y.post("/api/yonetim/demo", { surum: "19.0.0-beta.1", surumTarihi: "2026-12-22" });
    const id = o.govde.id;
    const d = dosyaUret(PARCA_BOYUTU + 10);
    await y.post(`/api/yonetim/demo/${id}/yukleme`, { dosyaAdi: "ADN.exe", boyut: d.byteLength, sha256: sha(d) });
    const kotu = await y.istek("PUT", `/api/yonetim/demo/${id}/yukleme?no=1`, undefined, { ham: d.slice(0, 1000), basliklar: { "content-type": "application/octet-stream" } });
    assert.equal(kotu.durum, 422);
    assert.equal((await y.post(`/api/yonetim/demo/${id}/yukleme/tamamla`, { parcalar: [] })).durum, 422);
    assert.equal((await y.sil(`/api/yonetim/demo/${id}/yukleme`)).durum, 200, "yükleme iptal edilebilir");
    assert.equal((await y.post("/api/yonetim/demo", { surum: "v18", surumTarihi: "2026-12-22" })).durum, 422, "sürüm biçimi");
    assert.equal((await y.post(`/api/yonetim/demo/${id}/yukleme`, { dosyaAdi: "kotu.bat", boyut: 10, sha256: "0".repeat(64) })).durum, 422, "uzantı");
  });

  it("editör demo sürümlerini yönetemez", async () => {
    const e = await kullaniciEkleVeGir(y, "editor.demo", "editor", "192.0.2.95");
    assert.equal((await e.post(`/api/yonetim/demo/${v1}/arsivle`)).durum, 403);
  });
});

describe("yedek ve geri yükleme", () => {
  let yedek: Record<string, unknown>;
  it("yedek alınır (panelden ve anahtarlı betikten)", async () => {
    await y.post("/api/yonetim/sayfalar", { baslik: "Yedek Öncesi Sayfa" });
    const r = await y.get("/api/yonetim/yedek");
    assert.equal(r.durum, 200);
    assert.match(r.basliklar.get("content-disposition")!, /attachment/);
    yedek = JSON.parse(r.metin);
    assert.equal(yedek.tur, "adn-yazilim-icerik-yedegi");
    assert.ok((yedek.tablolar as Record<string, unknown[]>).sayfalar!.length >= 1);
    assert.ok(!r.metin.includes("parola_ozeti"), "kullanıcı parolaları yedekte yok");
    const denetim = yedek.denetim as { islem: string }[];
    assert.ok(Array.isArray(denetim) && denetim.some((k) => k.islem === "kurulum.ilk-yonetici"), "denetim kaydı arşiv olarak yedekte");
    const b = await new Istemci(t.ortam).get("/api/yedek/betik", { basliklar: { authorization: `Bearer ${YEDEK_ANAHTARI}` } });
    assert.equal(b.durum, 200);
    assert.equal((await new Istemci(t.ortam).get("/api/yedek/betik")).durum, 401);
  });

  it("parola ve onay metni olmadan geri yükleme yapılmaz", async () => {
    assert.equal((await y.post("/api/yonetim/yedek/geri-yukle", { parola: "yanlis-parola-1234", onay: "GERİ YÜKLE", yedek })).durum, 403);
    assert.equal((await y.post("/api/yonetim/yedek/geri-yukle", { parola: GUCLU_PAROLA, onay: "evet", yedek })).durum, 422);
  });

  it("bozuk yedek hiçbir veriyi değiştirmez (tek işlem)", async () => {
    const once = (await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM sayfalar").first<{ n: number }>())!.n;
    const bozuk = structuredClone(yedek) as { tablolar: Record<string, Record<string, unknown>[]> };
    bozuk.tablolar.sayfalar!.push({ id: "bozuk", tur: "gecersiz-tur", yol: "/x/", baslik: "x", olusturma: "x", guncelleme: "x" }); // CHECK kısıtını bozar
    const r = await y.post("/api/yonetim/yedek/geri-yukle", { parola: GUCLU_PAROLA, onay: "GERİ YÜKLE", yedek: bozuk });
    assert.equal(r.durum, 422);
    assert.equal((await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM sayfalar").first<{ n: number }>())!.n, once, "veri değişmedi");
    assert.ok((await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM basvurular").first<{ n: number }>())!.n > 0, "başvurular silinmedi");
  });

  it("geri yükleme yedekteki duruma döner ve önceki durumu R2'ye saklar", async () => {
    await y.post("/api/yonetim/sayfalar", { baslik: "Yedekten Sonra Eklenen" });
    const r = await y.post("/api/yonetim/yedek/geri-yukle", { parola: GUCLU_PAROLA, onay: "GERİ YÜKLE", yedek });
    assert.equal(r.durum, 200, r.metin);
    const yollar = (await y.get("/api/yonetim/sayfalar")).govde.sayfalar.map((s: { yol: string }) => s.yol);
    assert.ok(yollar.includes("/yedek-oncesi-sayfa/"));
    assert.ok(!yollar.includes("/yedekten-sonra-eklenen/"));
    const l = await y.get("/api/yonetim/yedek/liste");
    assert.ok(l.govde.yedekler.some((x: { anahtar: string }) => x.anahtar === r.govde.oncekiDurumYedegi));
    const onceki = await y.get(`/api/yonetim/yedek/r2?anahtar=${encodeURIComponent(r.govde.oncekiDurumYedegi)}`);
    assert.ok(onceki.metin.includes("/yedekten-sonra-eklenen/"), "geri yükleme öncesi durum kurtarılabilir");
    // Kullanıcılar ve denetim kaydı geri yüklemeden etkilenmez
    assert.equal((await y.get("/api/yonetim/ben")).durum, 200);
    const d = (await y.get("/api/yonetim/denetim?islem=yedek")).govde.kayitlar.map((k: { islem: string }) => k.islem);
    assert.ok(d.includes("yedek.geri-yukle"));
    // Yedekteki eski denetim kopyası geri yüklenmez: yedekten sonra yazılan kayıtlar silinmedi
    const sonra = (await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM denetim").first<{ n: number }>())!.n;
    assert.ok(sonra > (yedek.denetim as unknown[]).length);
  });
});
