// Kabul: iki adımlı doğrulama, lisans bölümünün yetki kapısı, imza doğrulama (gerçek ERP aracıyla üretilmiş örnekle), talep → imza → lisans akışı, yedek.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { generateKeyPairSync, sign } from "node:crypto";
import { GUCLU_PAROLA, Istemci, KULLANICI_PAROLASI, kullaniciEkleVeGir, ortamKur, talepGonder, talepGovdesi, yoneticiKur, type TestOrtami } from "./yardimci.ts";
import { ROTALAR } from "../../sunucu/yonlendirici.ts";
import { base32, hotp, zamanAdimi } from "../../sunucu/iki-adim.ts";
import { birYilSonra, kanonik } from "../../sunucu/lisans-belge.ts";
import { LISANS_PAKETLERI, SINIRSIZ_BITIS } from "../../src/lib/lisans-katalogu.ts";

const ORNEK = JSON.parse(fs.readFileSync("tests/sunucu/erp-lisans-ornegi.json", "utf8")) as { genelAnahtar: string; parmakIzi: string; omurBoyu: string; saticiYetkisi: string };
const cift = generateKeyPairSync("ed25519");
const PEM = cift.publicKey.export({ type: "spki", format: "pem" }) as string;
const BUGUN = new Date().toISOString().slice(0, 10);
const L = "/api/yonetim/lisans";

let t: TestOrtami, y: Istemci, gizli: Uint8Array<ArrayBuffer>, kurtarma: string[];
const b32Coz = (s: string) => { let b = ""; for (const c of s) b += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0"); return Uint8Array.from(b.match(/.{8}/g)!, (x) => parseInt(x, 2)); };
/** Aynı 30 sn içinde art arda kod gerektiğinde "kullanılmış" sayacı sıfırlanır (tek kullanım kuralı ayrıca sınanır). */
const yeniKod = async () => { await t.ortam.DB.prepare("UPDATE iki_adim SET son_adim = 0").run(); return hotp(gizli, zamanAdimi()); };
async function ikiAdimAc(c: Istemci, parola: string) {
  const b = await c.post("/api/yonetim/iki-adim/baslat", { parola });
  assert.equal(b.durum, 200, b.metin);
  const g = b32Coz(b.govde.gizli);
  const e = await c.post("/api/yonetim/iki-adim/etkinlestir", { kod: await hotp(g, zamanAdimi()) });
  assert.equal(e.durum, 200, e.metin);
  return { gizli: g, kurtarma: e.govde.kurtarmaKodlari as string[], gizliMetin: b.govde.gizli as string };
}
function imzala(ek: Record<string, unknown>): string {
  const yuk = { surum: 1, lisans_id: `LIC-${crypto.randomUUID().slice(0, 13)}`, firma_id: "FRM-test0001", musteri: "Ölçü Gıda A.Ş.", urun: "ADN ERP", paket_kodu: "BASLANGIC", paket_surumu: 5,
    moduller: LISANS_PAKETLERI.BASLANGIC!.moduller, max_kullanici: 5, baslangic: BUGUN, bitis: SINIRSIZ_BITIS, olusturma: new Date().toISOString().slice(0, 19) + "Z", guncelleme_bitis: birYilSonra(BUGUN), ...ek };
  return JSON.stringify({ yuk, imza: sign(null, Buffer.from(kanonik(yuk)), cift.privateKey).toString("base64") });
}
const taleptenImzala = (metin: string, ek: Record<string, unknown> = {}) => { const d = JSON.parse(metin) as Record<string, unknown>; for (const k of ["talep_surumu", "talep_id", "tur"]) delete d[k]; return imzala({ ...d, ...ek }); };

before(async () => {
  t = await ortamKur({ IKI_ADIM_ANAHTARI: "test-iki-adim-anahtari-0123456789abcdef", LISANS_GENEL_ANAHTAR: PEM });
  y = await yoneticiKur(t.ortam);
});
after(async () => { await t.kapat(); });

describe("iki adımlı doğrulama", () => {
  it("RFC 4226 / RFC 4648 örnek değerleri", async () => {
    const k = new TextEncoder().encode("12345678901234567890");
    assert.deepEqual(await Promise.all([0, 1, 9].map((n) => hotp(k, n))), ["755224", "287082", "520489"]);
    assert.equal(base32(new TextEncoder().encode("foobar")), "MZXW6YTBOI");
  });

  it("açılmadan lisans bölümünün hiçbir ucuna girilemez; editör hiç giremez", async () => {
    const e = await kullaniciEkleVeGir(y, "editor.lisans", "editor");
    let n = 0;
    for (const r of ROTALAR) if (r.yol.startsWith(L)) for (const yontem of r.y) {
      const yol = r.yol.replace(/:[a-z]+/g, "x1234"), govde = yontem === "GET" || yontem === "DELETE" ? undefined : {};
      const a = await y.istek(yontem, yol, govde);
      assert.equal(a.durum, 403, yol); assert.equal(a.govde.hata, "iki-adim-gerekli");
      assert.equal((await e.istek(yontem, yol, govde)).govde.hata, "yetki");
      n++;
    }
    assert.ok(n >= 15, `${n} uç`);
  });

  it("parola ve doğru kodla açılır; gizli anahtar ve kurtarma kodu düz metin saklanmaz", async () => {
    assert.equal((await y.post("/api/yonetim/iki-adim/baslat", { parola: "yanlis-parola-1" })).durum, 403);
    assert.equal((await y.post("/api/yonetim/iki-adim/etkinlestir", { kod: "123456" })).durum, 409);
    const r = await ikiAdimAc(y, GUCLU_PAROLA);
    gizli = r.gizli; kurtarma = r.kurtarma;
    assert.equal(kurtarma.length, 8);
    const db = JSON.stringify([(await t.ortam.DB.prepare("SELECT * FROM iki_adim").all()).results, (await t.ortam.DB.prepare("SELECT * FROM iki_adim_kurtarma").all()).results]);
    assert.ok(!db.includes(r.gizliMetin) && !kurtarma.some((k) => db.includes(k.replace("-", ""))));
    assert.equal((await y.get(`${L}/ozet`)).durum, 200);
  });

  it("girişte kod istenir; yanlış kod, kullanılmış kod ve kullanılmış kurtarma kodu reddedilir", async () => {
    const c = new Istemci(t.ortam, "198.51.100.50"), g = { kullaniciAdi: "ismail.yonetim", parola: GUCLU_PAROLA };
    const ilk = await c.post("/api/yonetim/giris", g);
    assert.equal(ilk.govde.ikiAdim, true); assert.equal(c.cerez, "", "kod girilmeden oturum açılmaz");
    const kod = await yeniKod();
    assert.equal((await c.post("/api/yonetim/giris", { ...g, parola: "yanlis-parola-1", kod })).durum, 401);
    assert.equal((await c.post("/api/yonetim/giris", { ...g, kod: kod === "000000" ? "000001" : "000000" })).govde.hata, "kod");
    assert.equal((await c.post("/api/yonetim/giris", { ...g, kod })).durum, 200);
    assert.equal((await c.post("/api/yonetim/giris", { ...g, kod })).durum, 401, "aynı kod ikinci kez geçmez");
    assert.equal((await c.post("/api/yonetim/giris", { ...g, kod: kurtarma[0]!.toLowerCase() })).durum, 200);
    assert.equal((await c.post("/api/yonetim/giris", { ...g, kod: kurtarma[0] })).durum, 401);
    assert.equal((await c.post("/api/yonetim/giris", { ...g, kod: "111111" })).durum, 401);
    assert.equal((await c.post("/api/yonetim/giris", { ...g, kod: await yeniKod() })).durum, 429, "5 hatadan sonra doğru kod da kilitli");
    await t.ortam.DB.prepare("DELETE FROM giris_denemeleri").run();
  });

  it("başkasınınkini yalnız kendi doğrulaması açık yönetici sıfırlar; kapatmak parola ve kod ister", async () => {
    const d = await kullaniciEkleVeGir(y, "ikinci.yonetim", "yonetici", "198.51.100.51");
    const ben = (await y.get("/api/yonetim/ben")).govde.kullanici.id, dId = (await d.get("/api/yonetim/ben")).govde.kullanici.id;
    assert.equal((await d.post(`/api/yonetim/kullanicilar/${ben}/iki-adim-sifirla`, { parola: KULLANICI_PAROLASI })).govde.hata, "iki-adim-gerekli");
    await ikiAdimAc(d, KULLANICI_PAROLASI);
    assert.equal((await y.post(`/api/yonetim/kullanicilar/${dId}/iki-adim-sifirla`, { parola: "yanlis-parola-1" })).durum, 403);
    assert.equal((await y.post(`/api/yonetim/kullanicilar/${dId}/iki-adim-sifirla`, { parola: GUCLU_PAROLA })).durum, 200);
    assert.equal((await d.get("/api/yonetim/ben")).durum, 401, "sıfırlananın oturumu kapanır");
    assert.equal((await y.post("/api/yonetim/iki-adim/kapat", { parola: GUCLU_PAROLA })).govde.hata, "kod");
    assert.equal((await y.get("/api/yonetim/ben")).govde.kullanici.ikiAdim, true);
  });
});

describe("müşteri ve talep", () => {
  let m: string, basvuru: string;
  it("başvuru müşteriye bir kez çevrilir; Türkçe harfle aranır", async () => {
    await talepGonder(new Istemci(t.ortam, "198.51.100.60"), talepGovdesi());
    basvuru = (await y.get("/api/yonetim/basvurular")).govde.basvurular[0].id;
    const r = await y.post(`${L}/musteriler`, { unvan: "IŞIK Gıda Sanayi", eposta: "yetkili@ornek.test", basvuruId: basvuru });
    assert.equal(r.durum, 201, r.metin); m = r.govde.id;
    assert.equal((await y.post(`${L}/musteriler`, { unvan: "Aynı", basvuruId: basvuru })).durum, 409);
    assert.equal((await y.post(`${L}/musteriler`, { unvan: "X", vergiNo: "12" })).durum, 422);
    assert.equal((await y.get(`${L}/musteriler?ara=${encodeURIComponent("ışık")}`)).govde.musteriler.length, 1);
  });

  it("panel talebi ERP kurallarını uygular: ömür boyu + ilk yıl güncelleme", async () => {
    const g = { musteriId: m, firmaId: "FRM-test0001", paketKodu: "BASLANGIC", ekModuller: ["E_DONUSUM"], maxKullanici: 5, baslangic: BUGUN, omurBoyu: true };
    for (const [ek, neden] of [[{ maxKullanici: 6 }, "kullanıcı sınırı"], [{ ekModuller: ["OLMAYAN_MODUL"] }, "satılmayan modül"], [{ ekModuller: ["SANTIYE_YONETIMI"] }, "gereken modülü eksik"], [{ baslangic: "2999-01-01" }, "gelecek başlangıç"], [{ baslangic: "2026-02-30" }, "olmayan gün"], [{ firmaId: "a b" }, "firma no"], [{ omurBoyu: false, bitis: "2020-01-01" }, "ters tarih"]] as const)
      assert.equal((await y.post(`${L}/talepler`, { ...g, ...ek })).durum, 422, neden);
    const r = await y.post(`${L}/talepler`, g);
    assert.equal(r.durum, 201, r.metin);
    assert.equal((await y.post(`${L}/talepler`, g)).durum, 409, "firma başına tek açık talep");
    const d = JSON.parse((await y.get(`${L}/talepler/${r.govde.id}/dosya`)).metin);
    assert.equal(d.tur, "Yeni"); assert.equal(d.bitis, SINIRSIZ_BITIS); assert.equal(d.guncelleme_bitis, birYilSonra(BUGUN)); assert.ok(d.moduller.includes("E_DONUSUM"));
    if (process.env.TALEP_CIKTI) fs.writeFileSync(process.env.TALEP_CIKTI, JSON.stringify(d, null, 2));
  });

  it("imzası bozuk, değiştirilmiş, talebe uymayan ya da lisans olmayan dosya kaydedilmez", async () => {
    const id = (await y.get(`${L}/talepler`)).govde.talepler[0].id, talep = (await y.get(`${L}/talepler/${id}/dosya`)).metin;
    const iyi = JSON.parse(taleptenImzala(talep));
    const yanlis = [JSON.stringify({ ...iyi, yuk: { ...iyi.yuk, max_kullanici: 4 } }), JSON.stringify({ ...iyi, imza: "AAAA" }), JSON.stringify({ yuk: iyi.yuk }), talep, "{", ORNEK.omurBoyu,
      imzala({ tur: "SATICI_YETKISI" }), imzala({ paket_kodu: "constructor" }), imzala({ paket_surumu: 99 }), imzala({ max_kullanici: 6 }), imzala({ tur: "DENEME" })];
    for (const dosya of yanlis) assert.equal((await y.post(`${L}/lisanslar`, { dosya, musteriId: m })).durum, 422, dosya.slice(0, 80));
    assert.equal((await y.post(`${L}/lisanslar`, { dosya: taleptenImzala(talep, { max_kullanici: 4 }) })).govde.hata, "uyusmaz");
    assert.equal((await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM lisanslar").first<{ n: number }>())!.n, 0);
  });

  it("doğru imzalı lisans talebi kapatır, müşteriyi etkinleştirir; dosya yeniden indirilebilir", async () => {
    const id = (await y.get(`${L}/talepler`)).govde.talepler[0].id, belge = taleptenImzala((await y.get(`${L}/talepler/${id}/dosya`)).metin);
    const r = await y.post(`${L}/lisanslar`, { dosya: belge });
    assert.equal(r.durum, 201, r.metin); assert.equal(r.govde.talepTamamlandi, true);
    assert.equal((await y.post(`${L}/lisanslar`, { dosya: belge })).durum, 409, "ikinci kez kaydedilmez");
    assert.deepEqual(JSON.parse((await y.get(`${L}/lisanslar/${r.govde.id}/dosya`)).metin), JSON.parse(belge));
    const d = (await y.get(`${L}/musteriler/${m}`)).govde;
    assert.equal(d.musteri.durum, "aktif"); assert.equal(d.talepler[0].durum, "tamamlandi");
    assert.equal((await y.sil(`${L}/musteriler/${m}`)).durum, 409, "lisanslı müşteri silinmez");
  });

  it("değişiklik talebi hakkı uzatmaz, ömür boyu lisansı süreliye çevirmez; yeni lisans eskisinin yerini alır", async () => {
    const g = { musteriId: m, firmaId: "FRM-test0001", paketKodu: "PROFESYONEL", ekModuller: [], maxKullanici: 10, baslangic: BUGUN };
    assert.equal((await y.post(`${L}/talepler`, { ...g, omurBoyu: false, bitis: "2027-12-31" })).durum, 422);
    assert.equal((await y.post(`${L}/talepler`, { ...g, omurBoyu: true, guncellemeBitis: BUGUN })).durum, 422, "hak kısaltılamaz");
    const r = await y.post(`${L}/talepler`, { ...g, omurBoyu: true });
    const dosya = (await y.get(`${L}/talepler/${r.govde.id}/dosya`)).metin;
    assert.equal(JSON.parse(dosya).tur, "Paket değişikliği"); assert.equal(JSON.parse(dosya).guncelleme_bitis, birYilSonra(BUGUN));
    const yeni = await y.post(`${L}/lisanslar`, { dosya: taleptenImzala(dosya) });
    assert.equal(yeni.durum, 201, yeni.metin);
    const l = (await y.get(`${L}/musteriler/${m}`)).govde.lisanslar;
    assert.deepEqual(l.map((x: { durum: string }) => x.durum), ["aktif", "degistirildi"]);
    assert.equal((await y.post(`${L}/lisanslar`, { dosya: imzala({ olusturma: "2026-01-01T00:00:00Z" }) })).govde.hata, "eski");
    assert.equal((await y.get(`${L}/lisanslar?ara=LIC-`)).govde.lisanslar.length, 1);
  });

  it("firma numarası başka müşteriye bağlanamaz; sahipsiz dosya müşteri ister", async () => {
    const baska = (await y.post(`${L}/musteriler`, { unvan: "Başka Firma" })).govde.id;
    assert.equal((await y.post(`${L}/lisanslar`, { dosya: imzala({}), musteriId: baska })).govde.hata, "firma");
    assert.equal((await y.post(`${L}/lisanslar`, { dosya: imzala({ firma_id: "FRM-sahipsiz" }) })).govde.hata, "musteri");
    assert.equal((await y.sil(`${L}/musteriler/${baska}`)).durum, 200);
  });

  it("süzgeçler: güncelleme hakkı bitmek üzere / bitmiş; iptal neden ister", async () => {
    const gun = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
    for (const [f, h] of [["FRM-yakin", gun(10)], ["FRM-bitti", gun(-1)]] as const) assert.equal((await y.post(`${L}/lisanslar`, { dosya: imzala({ firma_id: f, baslangic: "2025-01-01", guncelleme_bitis: h }), musteriId: m })).durum, 201);
    const liste = async (s: string) => (await y.get(`${L}/lisanslar?suzgec=${s}`)).govde.lisanslar as { id: string; firma_id: string }[];
    assert.deepEqual((await liste("hak-yaklasan")).map((x) => x.firma_id), ["FRM-yakin"]);
    const bitti = await liste("hak-bitti"); assert.deepEqual(bitti.map((x) => x.firma_id), ["FRM-bitti"]);
    const o = (await y.get(`${L}/ozet`)).govde.ozet;
    assert.deepEqual([o.aktif, o.hak_yaklasan, o.hak_bitti, o.sure_yaklasan, o.bekleyen], [3, 1, 1, 0, 0]);
    assert.equal((await y.post(`${L}/lisanslar/${bitti[0]!.id}/iptal`, { neden: "" })).durum, 422);
    assert.equal((await y.post(`${L}/lisanslar/${bitti[0]!.id}/iptal`, { neden: "İade" })).durum, 200);
    assert.equal((await liste("hak-bitti")).length, 0);
  });
});

describe("ERP ile imza uyumu", () => {
  it("ERP aracının imzaladığı lisans kabul edilir; aynı anahtarla imzalı satıcı yetkisi lisans sayılmaz", async () => {
    const eski = t.ortam.LISANS_GENEL_ANAHTAR;
    t.ortam.LISANS_GENEL_ANAHTAR = ORNEK.genelAnahtar.replace(/\n/g, "\\n");
    try {
      const o = (await y.get(`${L}/ozet`)).govde;
      assert.equal(o.anahtarParmakIzi, ORNEK.parmakIzi);
      const m = (await y.post(`${L}/musteriler`, { unvan: "ERP örneği" })).govde.id;
      assert.equal((await y.post(`${L}/lisanslar`, { dosya: ORNEK.saticiYetkisi, musteriId: m })).durum, 422);
      const r = await y.post(`${L}/lisanslar`, { dosya: ORNEK.omurBoyu, musteriId: m });
      assert.equal(r.durum, 201, r.metin);
    } finally { t.ortam.LISANS_GENEL_ANAHTAR = eski; }
  });
  it("anahtar tanımlı değilse hiçbir lisans kaydedilmez", async () => {
    const eski = t.ortam.LISANS_GENEL_ANAHTAR;
    t.ortam.LISANS_GENEL_ANAHTAR = undefined;
    try { assert.equal((await y.post(`${L}/lisanslar`, { dosya: imzala({}) })).durum, 503); } finally { t.ortam.LISANS_GENEL_ANAHTAR = eski; }
  });
});

describe("yedek", () => {
  it("müşteri kaydı varken yedek, iki adımlı doğrulaması olmayan yöneticiye kapalıdır", async () => {
    const d = new Istemci(t.ortam, "198.51.100.51");
    assert.equal((await d.post("/api/yonetim/giris", { kullaniciAdi: "ikinci.yonetim", parola: KULLANICI_PAROLASI })).durum, 200);
    for (const yol of ["/api/yonetim/yedek", "/api/yonetim/yedek/r2?anahtar=_yedek/a.json"]) assert.equal((await d.get(yol)).govde.hata, "iki-adim-gerekli");
    assert.equal((await d.post("/api/yonetim/yedek/geri-yukle", {})).govde.hata, "iki-adim-gerekli");
  });
  it("lisanslar yedekten döner; lisans tablosu olmayan eski yedek mevcut lisanslara dokunmaz", async () => {
    const say = async () => (await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM lisanslar").first<{ n: number }>())!.n;
    const yedek = JSON.parse((await y.get("/api/yonetim/yedek")).metin), n = await say();
    assert.ok(n >= 5);
    const geri = (v: unknown) => y.post("/api/yonetim/yedek/geri-yukle", { parola: GUCLU_PAROLA, onay: "GERİ YÜKLE", yedek: v });
    const eski = structuredClone(yedek);
    for (const k of ["musteriler", "lisanslar", "lisans_talepleri", "lisans_denemeleri", "lisans_olaylari", "kurulumlar", "kurulum_bilgisayarlari", "iptal_listesi"]) delete eski.tablolar[k];
    assert.equal((await geri(eski)).durum, 200); assert.equal(await say(), n);
    await t.ortam.DB.prepare("DELETE FROM lisanslar").run();
    const r = await geri(yedek);
    assert.equal(r.durum, 200, r.metin); assert.equal(await say(), n);
  });
});
