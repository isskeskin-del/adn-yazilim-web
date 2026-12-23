// Kabul: Stüdyo bağlantı anahtarı yalnız bekleyen talebi okur ve o talebin imzalı lisansını yazar; panel yetkisi vermez; kaldırılınca ya da sahibi yetkisini yitirince ölür.
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { GUCLU_PAROLA, Istemci, ortamKur, yoneticiKur, type TestOrtami } from "./yardimci.ts";
import { ROTALAR } from "../../sunucu/yonlendirici.ts";
import { kanonik } from "../../sunucu/lisans-belge.ts";

const cift = generateKeyPairSync("ed25519"), BUGUN = new Date().toISOString().slice(0, 10), L = "/api/yonetim/lisans";
let t: TestOrtami, y: Istemci, s: Istemci, anahtar: string, m: string;
const b = (a = anahtar) => ({ csrf: false, koken: null, basliklar: { authorization: `Bearer ${a}` } });
const talepAc = async (firmaId: string) => { const r = await y.post(`${L}/talepler`, { musteriId: m, firmaId, paketKodu: "BASLANGIC", maxKullanici: 3, baslangic: BUGUN, omurBoyu: true, aciklama: "Peşin ödendi" }); assert.equal(r.durum, 201, r.metin); return r.govde.id as string; };
function imzala(dosya: string, ek: Record<string, unknown> = {}, saat = "10:00:00") {
  const d = JSON.parse(dosya) as Record<string, unknown>; for (const k of ["talep_surumu", "talep_id", "tur"]) delete d[k];
  const yuk = { ...d, surum: 1, paket_surumu: 5, olusturma: `${BUGUN}T${saat}Z`, ...ek };
  return JSON.stringify({ yuk, imza: sign(null, Buffer.from(kanonik(yuk)), cift.privateKey).toString("base64") });
}
before(async () => {
  t = await ortamKur({ LISANS_GENEL_ANAHTAR: cift.publicKey.export({ type: "spki", format: "pem" }) as string });
  y = await yoneticiKur(t.ortam); s = new Istemci(t.ortam, "198.51.100.90");
  await t.ortam.DB.prepare("INSERT INTO iki_adim (kullanici_id, gizli, etkin, olusturma) SELECT id, 'x', 'x', 'x' FROM kullanicilar").run();
  m = (await y.post(`${L}/musteriler`, { unvan: "Örnek Gıda", telefon: "0312 111 22 33", eposta: "gizli@ornek.test", notlar: "özel not" })).govde.id;
});
after(async () => { await t.kapat(); });

it("anahtar parola ister, bir kez gösterilir, düz metin saklanmaz", async () => {
  assert.equal((await y.post(`${L}/studyo`, { ad: "Ofis", parola: "yanlis-parola-1" })).durum, 403);
  const r = await y.post(`${L}/studyo`, { ad: "Ofis", parola: GUCLU_PAROLA });
  assert.equal(r.durum, 201, r.metin); anahtar = r.govde.anahtar;
  const db = JSON.stringify([(await t.ortam.DB.prepare("SELECT * FROM studyo_baglantilari").all()).results, (await t.ortam.DB.prepare("SELECT * FROM denetim").all()).results, (await y.get(`${L}/studyo`)).govde]);
  assert.ok(!db.includes(anahtar)); assert.ok(!(await y.get("/api/yonetim/yedek")).metin.includes("studyo_baglantilari"));
});

it("talepler yalnız geçerli anahtarla okunur; iletişim bilgisi ve not gitmez", async () => {
  await talepAc("FRM-bir");
  for (const a of ["", "x", "adns_" + "A".repeat(43)]) assert.equal((await s.get("/api/studyo/talepler", b(a))).durum, 401);
  assert.equal((await y.get("/api/studyo/talepler")).durum, 401, "panel oturumu yetmez");
  const r = await s.get("/api/studyo/talepler", b());
  assert.equal(r.durum, 200, r.metin); assert.equal(r.govde.talepler.length, 1); assert.match(r.govde.anahtarParmakIzi, /^[0-9A-F-]{19}$/);
  for (const gizli of ["0312 111", "gizli@", "özel not"]) assert.ok(!r.metin.includes(gizli));
});

it("bağlantı anahtarı hiçbir panel ucunu açmaz", async () => {
  for (const r of ROTALAR) if ("izin" in r) for (const yon of r.y) assert.equal((await s.istek(yon, r.yol.replace(/:[a-z]+/g, "x1234"), yon === "POST" || yon === "PUT" ? {} : undefined, { basliklar: { authorization: `Bearer ${anahtar}` } })).durum, 401, r.yol);
});

it("yalnız bekleyen talebin değiştirilmemiş lisansı kaydedilir; yinelenen gönderim zararsızdır", async () => {
  const dosya = (await s.get("/api/studyo/talepler", b())).govde.talepler[0].dosya as string, lisans = imzala(dosya);
  const gonder = (d: string) => s.post("/api/studyo/lisans", { dosya: d }, b());
  assert.equal((await gonder(imzala(dosya, { lisans_id: "LIC-taleptedeyok" }))).govde.hata, "talep-yok");
  assert.equal((await gonder(imzala(dosya, { max_kullanici: 5 }))).govde.hata, "uyusmaz");
  assert.equal((await gonder(lisans.replace('"max_kullanici":3', '"max_kullanici":5'))).durum, 422);
  assert.equal((await s.post("/api/studyo/lisans", { dosya: lisans })).durum, 401);
  const r = await gonder(lisans);
  assert.equal(r.durum, 201, r.metin); assert.equal(r.govde.talepTamamlandi, true);
  const iki = await gonder(lisans); assert.equal(iki.durum, 200); assert.equal(iki.govde.oncedenKayitli, true);
  assert.equal((await gonder(imzala(dosya, {}, "11:00:00"))).govde.hata, "kayitli", "aynı numarayla başka belge yazılamaz");
  assert.equal((await s.get("/api/studyo/talepler", b())).govde.talepler.length, 0);
  assert.match(JSON.stringify((await y.get(`${L}/musteriler/${m}`)).govde.olaylar), /\(Stüdyo\)/);
});

it("iptal edilen talebin lisansı kaydedilmez", async () => {
  const id = await talepAc("FRM-iki"), dosya = (await s.get("/api/studyo/talepler", b())).govde.talepler[0].dosya as string;
  await y.post(`${L}/talepler/${id}/iptal`);
  assert.equal((await s.post("/api/studyo/lisans", { dosya: imzala(dosya) }, b())).govde.hata, "kapali");
});

it("sahibi yetkisini ya da iki adımlı doğrulamasını yitirince, süre dolunca ve kaldırılınca bağlantı ölür", async () => {
  const durum = async () => (await s.get("/api/studyo/talepler", b())).durum, calistir = (q: string) => t.ortam.DB.prepare(q).run();
  assert.equal(await durum(), 200);
  for (const [boz, onar] of [["UPDATE kullanicilar SET etkin = 0", "UPDATE kullanicilar SET etkin = 1"], ["UPDATE kullanicilar SET rol = 'editor'", "UPDATE kullanicilar SET rol = 'yonetici'"],
    ["UPDATE iki_adim SET etkin = NULL", "UPDATE iki_adim SET etkin = 'x'"], ["UPDATE studyo_baglantilari SET bitis = '2020-01-01'", "UPDATE studyo_baglantilari SET bitis = '2999-01-01'"]] as const) {
    await calistir(boz); assert.equal(await durum(), 401, boz); await calistir(onar); assert.equal(await durum(), 200);
  }
  const id = (await y.get(`${L}/studyo`)).govde.baglantilar[0].id;
  assert.equal((await y.sil(`${L}/studyo/${id}`)).durum, 200); assert.equal(await durum(), 401);
  assert.equal((await y.sil(`${L}/studyo/${id}`)).durum, 404);
});
