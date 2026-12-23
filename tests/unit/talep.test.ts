import { test } from "node:test";
import assert from "node:assert/strict";
import { hizSiniriOlustur, talepDogrula, talepOzeti, SINIR } from "../../src/lib/talep.ts";

const SIMDI = 1_800_000_000_000;
const temel = (ek: Record<string, unknown> = {}) => ({
  tur: "genel", ad: "Ayşe Yılmaz", eposta: "Ayse@Ornek.com.tr", konu: "Bilgi", mesaj: "Ürünleriniz hakkında bilgi almak istiyorum.",
  kvkk: true, pazarlama: false, baslangic: SIMDI - 20_000, ...ek,
});

test("geçerli genel talep kabul edilir, e-posta küçük harfe çevrilir, bot değildir", () => {
  const s = talepDogrula(temel(), SIMDI);
  assert.equal(s.gecerli, true);
  if (s.gecerli) { assert.equal(s.veri.eposta, "ayse@ornek.com.tr"); assert.equal(s.bot, false); assert.equal(s.veri.pazarlama, false); }
});

test("geçersiz tür reddedilir", () => {
  const s = talepDogrula(temel({ tur: "admin" }), SIMDI);
  assert.equal(s.gecerli, false);
});

test("zorunlu alanlar ve KVKK onayı denetlenir", () => {
  const s = talepDogrula({ tur: "genel", baslangic: SIMDI - 20_000 }, SIMDI);
  assert.equal(s.gecerli, false);
  if (!s.gecerli) for (const a of ["ad", "eposta", "konu", "mesaj", "kvkk"]) assert.ok(a in s.hatalar, `${a} hatası bekleniyordu`);
});

test("pazarlama izni KVKK onayından bağımsızdır", () => {
  const s1 = talepDogrula(temel({ pazarlama: true }), SIMDI);
  assert.ok(s1.gecerli && s1.veri.pazarlama === true);
  const s2 = talepDogrula(temel({ kvkk: false, pazarlama: true }), SIMDI);
  assert.equal(s2.gecerli, false, "pazarlama izni KVKK onayının yerine geçmemeli");
});

test("geçersiz e-posta ve telefon reddedilir", () => {
  for (const eposta of ["a@b", "a b@c.com", "<x>@y.com", "ayse@ornek"]) {
    const s = talepDogrula(temel({ eposta }), SIMDI);
    assert.ok(!s.gecerli && s.hatalar.eposta, eposta);
  }
  const t = talepDogrula(temel({ telefon: "05xx; DROP" }), SIMDI);
  assert.ok(!t.gecerli && t.hatalar.telefon);
});

test("tek satırlık alanlarda satır sonu (başlık enjeksiyonu) reddedilir", () => {
  const s = talepDogrula(temel({ ad: "Ayşe\r\nBcc: kurban@ornek.com" }), SIMDI);
  assert.ok(!s.gecerli && s.hatalar.ad);
});

test("uzunluk sınırları uygulanır", () => {
  const s = talepDogrula(temel({ mesaj: "x".repeat(SINIR.mesaj + 1) }), SIMDI);
  assert.ok(!s.gecerli && s.hatalar.mesaj);
  const k = talepDogrula(temel({ mesaj: "kısa" }), SIMDI);
  assert.ok(!k.gecerli && k.hatalar.mesaj);
});

test("seçim alanları yalnız tanımlı değerleri kabul eder", () => {
  const s = talepDogrula(temel({ tur: "proje", hizmet: "Hack" }), SIMDI);
  assert.ok(!s.gecerli && s.hatalar.hizmet);
  const ok = talepDogrula(temel({ tur: "proje", hizmet: "Veri aktarımı" }), SIMDI);
  assert.equal(ok.gecerli, true);
});

test("demo talebinde şirket, sektör ve kullanıcı sayısı zorunlu, mesaj isteğe bağlı", () => {
  const s = talepDogrula(temel({ tur: "demo", mesaj: "" }), SIMDI);
  assert.ok(!s.gecerli && s.hatalar.sirket && s.hatalar.sektor && s.hatalar.kullanici && !s.hatalar.mesaj);
  const ok = talepDogrula(temel({ tur: "demo", mesaj: "", sirket: "Örnek A.Ş.", sektor: "Üretim", kullanici: "6–25" }), SIMDI);
  assert.equal(ok.gecerli, true);
});

test("bal küpü dolu, çok hızlı ya da çok eski form bot sayılır", () => {
  for (const ek of [{ web_sitesi: "http://spam" }, { baslangic: SIMDI - 500 }, { baslangic: SIMDI - SINIR.maxYas - 1 }, { baslangic: undefined }]) {
    const s = talepDogrula(temel(ek), SIMDI);
    assert.ok(s.gecerli && s.bot, JSON.stringify(ek));
  }
});

test("özet düz metindir ve pazarlama iznini açıkça belirtir", () => {
  const s = talepDogrula(temel({ pazarlama: true }), SIMDI);
  assert.ok(s.gecerli);
  if (s.gecerli) {
    const o = talepOzeti(s.veri, new Date(SIMDI));
    assert.match(o, /Ticari ileti izni: VERİLDİ/);
    assert.doesNotMatch(o, /<[a-z]/i);
  }
});

test("hız sınırı pencere içinde limiti aşınca reddeder, pencere geçince açar", () => {
  const sinir = hizSiniriOlustur(2, 1000);
  assert.equal(sinir("a", 0), true);
  assert.equal(sinir("a", 10), true);
  assert.equal(sinir("a", 20), false);
  assert.equal(sinir("b", 20), true);
  assert.equal(sinir("a", 1500), true);
});

test("fiyat teklifinde paket, sektör ve kullanıcı sayısı zorunlu, mesaj isteğe bağlı", () => {
  const s = talepDogrula(temel({ tur: "teklif", mesaj: "" }), SIMDI);
  assert.ok(!s.gecerli && s.hatalar.paket && s.hatalar.sektor && s.hatalar.kullanici && !s.hatalar.mesaj && !s.hatalar.sirket);
  const ok = talepDogrula(temel({ tur: "teklif", mesaj: "", paket: "Profesyonel", sektor: "Üretim", kullanici: "6–25" }), SIMDI);
  assert.ok(ok.gecerli && ok.veri.paket === "Profesyonel");
});
