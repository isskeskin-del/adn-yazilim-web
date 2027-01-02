// Kabul (ADN 185): kod yalnız doğrulanmış e-postanın sahibine ve bir kez gösterilir; kayıtlı/kayıtsız ayırt edilemez; denemeler sınırlı; açık kod ve adres saklanmaz.
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { Istemci, ortamKur, type TestOrtami } from "./yardimci.ts";
import { istekCoz } from "../../sunucu/parola.ts";

const H = "0123456789ABCDEFGHJKMNPQRSTVWXYZ", AD = "ayse@firma.test";
let t: TestOrtami, sira = 0, no = 0, kutu: { to: string[]; subject: string; text: string }[] = [], bozuk = false;
const asil = globalThis.fetch;
const kisi = () => new Istemci(t.ortam, `198.51.100.${++sira}`);
const istekKodu = (k: string, s: number) => { const g = `${k}${s}`; return g + H[[...g].reduce((a, h, i) => a + (i + 1) * H.indexOf(h), 0) % 31]; };
const yeni = (eposta = AD) => ({ kayitNo: `KAYT${String(++no).padStart(6, "0")}`, eposta, kodlar: Array.from({ length: 10 }, (_, i) => `ABCDEFGH1234567${i}`), belirtec: "b".repeat(43), urun: "ADN İK" });
const sonKod = () => /\b(\d{6})\b/.exec(kutu.at(-1)!.text)![1]!;
const sonBelirtec = () => /#b=([\w-]+)/.exec(kutu.at(-1)!.text)![1]!;
async function kayitli(eposta = `k${no}@firma.test`) {
  const k = yeni(eposta), r = await kisi().post("/api/parola/kayit", k); assert.equal(r.durum, 200, r.metin);
  const o = await kisi().post("/api/parola/kayit-onay", { kayitNo: k.kayitNo, kod: sonKod() }); assert.equal(o.durum, 200, o.metin);
  return k;
}
before(async () => {
  t = await ortamKur({ PAROLA_ANAHTARI: "test-parola-anahtari-0123456789abcdef", RESEND_API_KEY: "test", TALEP_GONDEREN: "test@test.local" });
  globalThis.fetch = (async (u: string | URL | Request, s?: RequestInit) => {
    if (String(u) !== "https://api.resend.com/emails") return asil(u, s);
    if (bozuk) return new Response("", { status: 500 });
    kutu.push(JSON.parse(String(s!.body))); return new Response("{}", { status: 200 });
  }) as typeof fetch;
});
after(async () => { globalThis.fetch = asil; await t.kapat(); });

it("uçtan uca: doğrulanan adrese bağlantı gider, kod bir kez gösterilir", async () => {
  const k = await kayitli(AD);
  kutu = [];
  const r = await kisi().post("/api/parola/iste", { kod: istekKodu(k.kayitNo, 3).toLowerCase().replace(/(.{4})/g, "$1-"), eposta: " Ayse@Firma.test " });
  assert.equal(r.durum, 200, r.metin); assert.equal(kutu.length, 1); assert.deepEqual(kutu[0]!.to, [AD]);
  const b = sonBelirtec(), g = await kisi().post("/api/parola/goster", { belirtec: b });
  assert.equal(g.govde.kod, "ABCD-EFGH-1234-5673"); assert.equal(g.govde.urun, "ADN İK");
  assert.equal((await kisi().post("/api/parola/goster", { belirtec: b })).durum, 410);
});

it("yanlış adres, olmayan kayıt ve doğrulanmamış kayıt aynı yanıtı alır, e-posta gitmez", async () => {
  const k = await kayitli(), d = yeni("bekleyen@firma.test");
  await kisi().post("/api/parola/kayit", d); kutu = [];
  const y = [await kisi().post("/api/parola/iste", { kod: istekKodu(k.kayitNo, 0), eposta: "baska@firma.test" }), await kisi().post("/api/parola/iste", { kod: istekKodu("ZZZZZZZZZZ", 0), eposta: AD }), await kisi().post("/api/parola/iste", { kod: istekKodu(d.kayitNo, 0), eposta: d.eposta })];
  for (const r of y) { assert.equal(r.durum, 200); assert.equal(r.metin, y[0]!.metin); }
  assert.equal(kutu.length, 0);
});

it("süresi geçen bağlantı ve yenilenen istekten önceki bağlantı geçmez", async () => {
  const k = await kayitli("sure@firma.test"), iste = () => kisi().post("/api/parola/iste", { kod: istekKodu(k.kayitNo, 0), eposta: k.eposta });
  await iste(); const eski = sonBelirtec(); await iste(); const son = sonBelirtec();
  assert.equal((await kisi().post("/api/parola/goster", { belirtec: eski })).durum, 410);
  await t.ortam.DB.prepare("UPDATE parola_istekleri SET bitis = '2020-01-01T00:00:00.000Z'").run();
  assert.equal((await kisi().post("/api/parola/goster", { belirtec: son })).durum, 410);
});

it("doğrulama kodu beş denemeden sonra doğru olsa da geçmez", async () => {
  const k = yeni("deneme@firma.test"); await kisi().post("/api/parola/kayit", k);
  const dogru = sonKod(), yanlis = dogru === "000000" ? "000001" : "000000";
  for (let i = 0; i < 5; i++) assert.equal((await kisi().post("/api/parola/kayit-onay", { kayitNo: k.kayitNo, kod: yanlis })).durum, 422);
  assert.equal((await kisi().post("/api/parola/kayit-onay", { kayitNo: k.kayitNo, kod: dogru })).durum, 410);
});

it("aynı kayıt ve aynı adres için istek sayısı sınırlıdır", async () => {
  for (let i = 0; i < 5; i++) assert.equal((await kisi().post("/api/parola/iste", { kod: istekKodu("YYYYYYYYYY", 0), eposta: AD })).durum, 200);
  assert.equal((await kisi().post("/api/parola/iste", { kod: istekKodu("YYYYYYYYYY", 0), eposta: AD })).durum, 429);
  for (let i = 0; i < 5; i++) assert.equal((await kisi().post("/api/parola/kayit", yeni("cok@firma.test"))).durum, 200);
  assert.equal((await kisi().post("/api/parola/kayit", yeni("cok@firma.test"))).durum, 429);
});

it("veritabanında açık adres, kod ve belirteç yoktur; kayıt yalnız kendi belirteciyle silinir", async () => {
  const k = await kayitli("gizli@firma.test");
  await kisi().post("/api/parola/iste", { kod: istekKodu(k.kayitNo, 1), eposta: k.eposta });
  const ham = JSON.stringify([(await t.ortam.DB.prepare("SELECT * FROM parola_kayitlari").all()).results, (await t.ortam.DB.prepare("SELECT * FROM parola_istekleri").all()).results]);
  for (const x of ["gizli@", k.kodlar[1]!, k.belirtec, sonBelirtec()]) assert.ok(!ham.includes(x), x);
  const kalan = async () => (await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM parola_kayitlari WHERE kayit_no = ?").bind(k.kayitNo).first<{ n: number }>())!.n;
  assert.equal((await kisi().post("/api/parola/kaldir", { kayitNo: k.kayitNo, belirtec: "x".repeat(43) })).durum, 200); assert.equal(await kalan(), 1);
  await kisi().post("/api/parola/kaldir", { kayitNo: k.kayitNo, belirtec: k.belirtec }); assert.equal(await kalan(), 0);
});

it("bozuk girişler, çakışan kayıt, gönderilemeyen e-posta ve kapalı hizmet", async () => {
  const k = await kayitli("cakisma@firma.test");
  assert.equal((await kisi().post("/api/parola/kayit", { ...yeni("x@firma.test"), kayitNo: k.kayitNo })).durum, 409);
  assert.equal((await kisi().post("/api/parola/kayit", { ...yeni(), kodlar: ["A"] })).durum, 422);
  assert.equal((await kisi().post("/api/parola/iste", { kod: "AAAA-AAAA-AAAA", eposta: AD })).durum, 422);
  assert.equal(istekCoz("7K2MABCDEF3"), null);
  bozuk = true; const y = yeni("hata@firma.test");
  try { assert.equal((await kisi().post("/api/parola/kayit", y)).durum, 502); } finally { bozuk = false; }
  assert.equal(await t.ortam.DB.prepare("SELECT 1 FROM parola_kayitlari WHERE kayit_no = ?").bind(y.kayitNo).first(), null);
  const kapali = new Istemci({ ...t.ortam, PAROLA_ANAHTARI: undefined }, "192.0.2.9");
  assert.equal((await kapali.post("/api/parola/kayit", yeni())).durum, 503);
});
