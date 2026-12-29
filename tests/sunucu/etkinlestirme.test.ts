// Kabul: kod tek kullanımlık, süreli ve deneme sınırlı; ERP yalnız kendi firmasının imzalı lisansını alır; kopya yalnız uyarıdır; iptal listesi ancak Stüdyo imzasıyla kaydolur.
import { after, before, it } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { GUCLU_PAROLA, Istemci, ortamKur, yoneticiKur, type TestOrtami } from "./yardimci.ts";
import { kodDuzelt } from "../../sunucu/etkinlestirme.ts";
import { kanonik } from "../../sunucu/lisans-belge.ts";

const cift = generateKeyPairSync("ed25519"), L = "/api/yonetim/lisans";
let t: TestOrtami, y: Istemci, m: string, m2: string, anahtar: string, sira = 0;
const erp = () => new Istemci(t.ortam, `198.51.100.${++sira}`);
const belirtecUret = () => `adnk_${randomBytes(32).toString("base64url")}`, makine = (n: number) => String(n).repeat(32).slice(0, 32);
const program = (ek: object = {}) => ({ surum: "18.0.0", kullaniciSayisi: 2, makine: makine(1), sunucu: true, ...ek });
const dis = (h?: string) => ({ csrf: false, koken: null, basliklar: (h ? { authorization: `Bearer ${h}` } : {}) as Record<string, string> });
const kodUret = async (ek: object = {}, musteri = m) => { const r = await y.post(`${L}/musteriler/${musteri}/kodlar`, { paketKodu: "PROFESYONEL", ekModuller: ["E_DONUSUM"], maxKullanici: 5, omurBoyu: true, ...ek }); assert.equal(r.durum, 201, r.metin); return r.govde as { id: string; kod: string }; };
const etkinlestir = (kod: string, firmaId: string, belirtec: string, ek: object = {}, i = erp()) => i.post("/api/erp/etkinlestir", { kod, firmaId, unvan: "Şişli Gıda A.Ş.", belirtec, ...program(), ...ek }, dis());
const durum = (belirtec: string, ek: object = {}) => erp().post("/api/erp/durum", { ...program(), ...ek }, dis(belirtec));
const imzali = (yuk: object) => JSON.stringify({ yuk, imza: sign(null, Buffer.from(kanonik(yuk)), cift.privateKey).toString("base64") });
const studyo = () => { const s = erp(); return { al: (u: string) => s.get(u, dis(anahtar)), gonder: (u: string, dosya: string) => s.post(u, { dosya }, dis(anahtar)) }; };
async function hepsiniImzala() {
  const s = studyo();
  for (const x of (await s.al("/api/studyo/talepler")).govde.talepler) {
    const d = JSON.parse(x.dosya); for (const k of ["talep_surumu", "talep_id", "tur"]) delete d[k];
    const r = await s.gonder("/api/studyo/lisans", imzali({ ...d, surum: 1, paket_surumu: 5, olusturma: new Date().toISOString() })); assert.equal(r.durum, 201, r.metin);
  }
}
before(async () => {
  t = await ortamKur({ LISANS_GENEL_ANAHTAR: cift.publicKey.export({ type: "spki", format: "pem" }) as string });
  y = await yoneticiKur(t.ortam);
  await t.ortam.DB.prepare("INSERT INTO iki_adim (kullanici_id, gizli, etkin, olusturma) SELECT id, 'x', 'x', 'x' FROM kullanicilar").run();
  m = (await y.post(`${L}/musteriler`, { unvan: "Şişli Gıda", notlar: "özel not", telefon: "0312 999 88 77" })).govde.id;
  m2 = (await y.post(`${L}/musteriler`, { unvan: "Rakip Ltd" })).govde.id;
  anahtar = (await y.post(`${L}/studyo`, { ad: "Ofis", parola: GUCLU_PAROLA })).govde.anahtar;
});
after(async () => { await t.kapat(); });

it("kod yazımı bağışlayıcıdır, geçersiz biçim boş döner", () => {
  for (const s of ["ADN-AB1D-0F2H-JK34", "adn ab1d 0f2h jk34", "AB1D0F2HJK34", "adn-abıd-of2h-jk34", "ADN-ABLD-OF2H-JK34"]) assert.equal(kodDuzelt(s), "AB1D0F2HJK34", s);
  for (const s of ["", "ADN", "ADN-AB1D-0F2H-JK3", "ADN-AB1D-0F2H-JK345", "UUUUUUUUUUUU", null, 5, "A".repeat(100)]) assert.equal(kodDuzelt(s), "");
});

const b1 = belirtecUret();
it("uçtan uca: kod, talep, Stüdyo imzası, ERP kendi lisansını alır; kod ve belirteç düz metin saklanmaz", async () => {
  const k = await kodUret({ aciklama: "Peşin" }), r = await etkinlestir(k.kod.toLowerCase(), "FRM-aaaa1111", b1);
  assert.equal(r.durum, 200, r.metin); assert.deepEqual(r.govde, { durum: "bekliyor", lisans: null, iptalListesi: null });
  const talep = (await studyo().al("/api/studyo/talepler")).govde.talepler[0], d = JSON.parse(talep.dosya);
  assert.equal(d.firma_id, "FRM-aaaa1111"); assert.equal(d.max_kullanici, 5); assert.ok(d.moduller.includes("E_DONUSUM")); assert.match(talep.aciklama, /Kodla etkinleştirme.*Peşin/);
  assert.equal((await etkinlestir(k.kod, "FRM-aaaa1111", b1)).govde.durum, "bekliyor", "yanıtı kaybolan istek yinelenebilir");
  assert.equal((await studyo().al("/api/studyo/talepler")).govde.talepler.length, 1);
  await hepsiniImzala();
  const h = await durum(b1); assert.equal(h.govde.durum, "hazir"); assert.equal(JSON.parse(h.govde.lisans).yuk.firma_id, "FRM-aaaa1111");
  assert.equal((await durum(b1, { lisansId: JSON.parse(h.govde.lisans).yuk.lisans_id })).govde.durum, "guncel");
  for (const gizli of ["özel not", "0312 999"]) assert.ok(!h.metin.includes(gizli));
  const tablolar = await Promise.all(["etkinlestirme_kodlari", "kurulumlar", "denetim", "lisans_olaylari"].map((x) => t.ortam.DB.prepare(`SELECT * FROM ${x}`).all()));
  const hepsi = JSON.stringify(tablolar.map((x) => x.results)) + (await y.get(`${L}/musteriler/${m}`)).metin;
  for (const gizli of [k.kod, k.kod.replace(/^ADN|-/g, ""), b1]) assert.ok(!hepsi.includes(gizli));
});

it("kullanılmış, iptal, süresi dolmuş ve uydurma kod aynı yanıtı alır; pasif müşterinin kodu işlemez", async () => {
  const kullanilmis = (await kodUret()), iptal = await kodUret(), eski = await kodUret(), pasif = await kodUret({}, m2);
  await etkinlestir(kullanilmis.kod, "FRM-bbbb2222", belirtecUret());
  assert.equal((await y.post(`${L}/kodlar/${iptal.id}/iptal`)).durum, 200); assert.equal((await y.post(`${L}/kodlar/${kullanilmis.id}/iptal`)).durum, 409);
  await t.ortam.DB.prepare("UPDATE etkinlestirme_kodlari SET son_kullanma = '2020-01-01' WHERE id = ?").bind(eski.id).run();
  await t.ortam.DB.prepare("UPDATE musteriler SET durum = 'pasif' WHERE id = ?").bind(m2).run();
  const yanitlar = new Set<string>();
  for (const k of [kullanilmis.kod, iptal.kod, eski.kod, pasif.kod, "ADN-0000-0000-0000", "x"]) { const r = await etkinlestir(k, "FRM-cccc3333", belirtecUret()); assert.equal(r.durum, 422); yanitlar.add(r.metin); }
  assert.equal(yanitlar.size, 1);
  await t.ortam.DB.prepare("UPDATE musteriler SET durum = 'aday' WHERE id = ?").bind(m2).run();
});

it("eş zamanlı iki istekte kod bir kez kullanılır", async () => {
  const k = await kodUret(), r = await Promise.all([1, 2, 3].map((n) => etkinlestir(k.kod, `FRM-yaris${n}`, belirtecUret())));
  assert.equal(r.filter((x) => x.durum === 200).length, 1, r.map((x) => x.metin).join("\n"));
  assert.equal((await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM lisans_talepleri WHERE firma_id LIKE 'FRM-yaris%'").first<{ n: number }>())!.n, 1);
});

it("yanlış denemeler sınırlanır; sınır panel girişini etkilemez", async () => {
  const s = erp();
  for (let i = 0; i < 5; i++) assert.equal((await etkinlestir("ADN-1111-1111-1111", "FRM-x1", belirtecUret(), {}, s)).durum, 422);
  assert.equal((await etkinlestir((await kodUret()).kod, "FRM-x1", belirtecUret(), {}, s)).durum, 429, "doğru kod da beklemeli");
  const p = new Istemci(t.ortam, s.ip); assert.notEqual((await p.post("/api/yonetim/giris", { kullaniciAdi: "olmayan", parola: "yanlis-parola-1" })).durum, 429);
});

it("başkasının firması, lisansı olan firma ve fazla kullanıcı reddedilir; kod yanmaz ve kimlik sızmaz", async () => {
  const yabanci = await kodUret({}, m2), r = await etkinlestir(yabanci.kod, "FRM-aaaa1111", belirtecUret());
  assert.equal(r.govde.hata, "firma"); assert.ok(!r.metin.includes("Şişli"));
  const k = await kodUret();
  assert.equal((await etkinlestir(k.kod, "FRM-aaaa1111", belirtecUret())).govde.hata, "lisans-var");
  assert.equal((await etkinlestir(k.kod, "FRM-dddd4444", belirtecUret(), { kullaniciSayisi: 6 })).govde.hata, "kullanici");
  for (const ek of [{ belirtec: "kisa" }, { makine: "PC-ADI" }, { sunucu: 1 }, { surum: "<b>" }, { kullaniciSayisi: -1 }, { firmaId: "../x" }, { unvan: "" }]) assert.equal((await etkinlestir(k.kod, "FRM-dddd4444", belirtecUret(), ek)).durum, 422, JSON.stringify(ek));
  assert.equal((await etkinlestir(k.kod, "FRM-dddd4444", belirtecUret())).durum, 200);
});

const b2 = belirtecUret();
it("bağlantı kodu yeni talep açmadan mevcut lisansı verir ve yalnız o firmada çalışır", async () => {
  assert.equal((await y.post(`${L}/musteriler/${m2}/kodlar`, { tur: "baglanti", firmaId: "FRM-aaaa1111" })).durum, 409, "başka müşterinin lisansı");
  const k = await kodUret({ tur: "baglanti", firmaId: "FRM-aaaa1111" }), once = (await studyo().al("/api/studyo/talepler")).govde.talepler.length;
  assert.equal((await etkinlestir(k.kod, "FRM-baska", b2)).govde.hata, "firma");
  const r = await etkinlestir(k.kod, "FRM-aaaa1111", b2); assert.equal(r.govde.durum, "hazir", r.metin);
  assert.equal((await studyo().al("/api/studyo/talepler")).govde.talepler.length, once);
});

it("kopya yalnız uyarı üretir; taraflar çalışmaya devam eder", async () => {
  const satir = async () => (await y.get(`${L}/kurulumlar`)).govde.kurulumlar.find((x: { firma_id: string }) => x.firma_id === "FRM-aaaa1111");
  assert.equal((await satir()).uyari, null);
  await durum(b1, { makine: makine(2), sunucu: false }); assert.equal((await satir()).uyari, null, "istemci bilgisayarı kopya sayılmaz"); assert.equal((await satir()).bilgisayar_sayisi, 2);
  await durum(b2, { makine: makine(3), sunucu: true });
  assert.equal((await satir()).uyari, "kopya"); assert.equal((await y.get(`${L}/ozet`)).govde.ozet.kurulum_uyari, 2);
  assert.equal((await durum(b1)).govde.durum, "hazir");
  await t.ortam.DB.prepare("UPDATE kurulum_bilgisayarlari SET son = '2020-01-01' WHERE makine = ?").bind(makine(3)).run(); assert.equal((await satir()).uyari, null, "eski kayıt uyarı üretmez");
});

it("reddedilen talep bildirilir; belirteçsiz ve kaldırılmış kurulum 401 alır", async () => {
  const b = belirtecUret(); await etkinlestir((await kodUret()).kod, "FRM-ret", b);
  const id = (await y.get(`${L}/talepler`)).govde.talepler.find((x: { firma_id: string }) => x.firma_id === "FRM-ret").id;
  await y.post(`${L}/talepler/${id}/iptal`); assert.equal((await durum(b)).govde.durum, "reddedildi");
  const k = (await y.get(`${L}/kurulumlar`)).govde.kurulumlar.find((x: { firma_id: string }) => x.firma_id === "FRM-ret");
  assert.equal((await y.sil(`${L}/kurulumlar/${k.id}`)).durum, 200); assert.equal((await durum(b)).durum, 401);
  for (const h of ["", "x", belirtecUret(), anahtar]) assert.equal((await durum(h)).durum, 401);
  assert.equal((await erp().get(`${L}/kurulumlar`, dis(b1))).durum, 401, "ERP belirteci paneli açmaz"); assert.equal((await erp().get("/api/studyo/iptaller", dis(b1))).durum, 401);
});

it("iptal listesi: yalnız Stüdyo imzasıyla, geçerli lisansı içermeden ve küçülmeden kaydolur; ERP'ye gider", async () => {
  await hepsiniImzala();
  const lisanslar = (await y.get(`${L}/lisanslar`)).govde.lisanslar as { id: string; firma_id: string }[], a = lisanslar.find((x) => x.firma_id === "FRM-aaaa1111")!, d = lisanslar.find((x) => x.firma_id === "FRM-dddd4444")!;
  await y.post(`${L}/lisanslar/${a.id}/iptal`, { neden: "İade" });
  assert.equal((await y.get(`${L}/ozet`)).govde.ozet.iptal_bekleyen, 1);
  const s = studyo(), i = (await s.al("/api/studyo/iptaller")).govde; assert.deepEqual(i.bekleyen.map((x: { lisansId: string }) => x.lisansId), [a.id]); assert.equal(i.liste, null);
  assert.equal((await durum(b1)).govde.iptalListesi, null, "imzalanmadan ERP'ye gitmez");
  const liste = (idler: string[], z = new Date().toISOString(), ek = {}) => imzali({ surum: 1, tur: "LISANS_IPTAL_LISTESI", iptal_lisans_idleri: idler, taban_olusturma: null, olusturma: z, ...ek });
  const yolla = (x: string) => s.gonder("/api/studyo/iptal-listesi", x), iyi = liste([a.id]);
  assert.equal((await yolla(iyi.replace(a.id, d.id))).durum, 422); assert.equal((await yolla(liste([a.id], undefined, { tur: "X" }))).durum, 422); assert.equal((await yolla("{")).durum, 422);
  assert.equal((await yolla(liste([a.id, d.id]))).govde.hata, "gecerli-lisans");
  assert.equal((await erp().post("/api/studyo/iptal-listesi", { dosya: iyi }, dis())).durum, 401);
  assert.equal((await yolla(iyi)).durum, 201); assert.equal((await yolla(iyi)).durum, 200);
  assert.equal((await yolla(liste([]))).govde.hata, "eski"); assert.equal((await yolla(liste([a.id], "2020-01-01T00:00:00Z"))).govde.hata, "eski");
  const r = await durum(b1); assert.equal(r.govde.durum, "yok"); assert.deepEqual(JSON.parse(r.govde.iptalListesi), JSON.parse(iyi));
  assert.equal((await y.get(`${L}/ozet`)).govde.ozet.iptal_bekleyen, 0);
});

it("yedek kurulumları taşır, kodları taşımaz; 0007 ve 0006 öncesi yedek de geri yüklenir", async () => {
  const yedek = (await y.get("/api/yonetim/yedek")).govde; assert.ok(yedek.tablolar.kurulumlar.length && yedek.tablolar.iptal_listesi.length); assert.ok(!yedek.tablolar.etkinlestirme_kodlari);
  const yukle = (g: unknown) => y.post("/api/yonetim/yedek/geri-yukle", { parola: GUCLU_PAROLA, onay: "GERİ YÜKLE", yedek: g });
  let r = await yukle(yedek); assert.equal(r.durum, 200, r.metin); assert.notEqual((await durum(b1)).durum, 401, "bağlı program bağlı kalır");
  delete yedek.tablolar.lisans_denemeleri; r = await yukle(yedek); assert.equal(r.durum, 200, r.metin); assert.notEqual((await durum(b1)).durum, 401);
  for (const x of ["kurulumlar", "kurulum_bilgisayarlari", "iptal_listesi"]) delete yedek.tablolar[x];
  r = await yukle(yedek); assert.equal(r.durum, 200, r.metin);
  assert.ok(await t.ortam.DB.prepare("SELECT 1 FROM iptal_listesi").first(), "imzalı iptal listesi eski yedekle silinmez"); assert.equal((await durum(b1)).durum, 401);
});

it("30 günlük deneme: süre kodun kullanıldığı gün başlar, tür Stüdyo'ya ve imzalı lisansa taşınır, sonra ticari lisansa geçilir", async () => {
  const gun = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10), f = "FRM-deneme01", b = belirtecUret(), s = studyo();
  for (const ek of [{ omurBoyu: true }, { omurBoyu: false, bitis: gun(90) }]) assert.equal((await y.post(`${L}/musteriler/${m}/kodlar`, { paketKodu: "PROFESYONEL", maxKullanici: 5, deneme: true, ...ek })).durum, 422);
  const k = await kodUret({ omurBoyu: false, deneme: true });
  await t.ortam.DB.prepare("UPDATE etkinlestirme_kodlari SET olusturma = ? WHERE id = ?").bind(new Date(Date.now() - 10 * 86_400_000).toISOString(), k.id).run();   // 10 gün önce üretilmiş kod
  const satir = (await y.get(`${L}/musteriler/${m}`)).govde.kodlar.find((x: { id: string }) => x.id === k.id); assert.equal(satir.deneme, 30); assert.equal(satir.bitis, null);
  assert.equal((await etkinlestir(k.kod, f, b)).govde.durum, "bekliyor");
  const talep = (await s.al("/api/studyo/talepler")).govde.talepler.find((x: { dosya: string }) => JSON.parse(x.dosya).firma_id === f), d = JSON.parse(talep.dosya);
  assert.equal(talep.tur, "Yeni (30 günlük deneme)"); assert.equal(d.talep_surumu, 2, "eski Stüdyo bu biçimi imzalamaz"); assert.equal(d.lisans_turu, "DENEME"); assert.ok(!("guncelleme_bitis" in d));
  assert.equal((Date.parse(d.bitis) - Date.parse(d.baslangic)) / 86_400_000, 30);
  for (const x of ["talep_surumu", "talep_id", "tur", "lisans_turu"]) delete d[x];
  const yuk = { ...d, surum: 1, paket_surumu: 5, olusturma: new Date().toISOString() };
  assert.equal((await s.gonder("/api/studyo/lisans", imzali(yuk))).govde.hata, "tur", "standart imzalanan deneme kaydedilmez");
  assert.equal((await s.gonder("/api/studyo/lisans", imzali({ ...yuk, tur: "DENEME" }))).durum, 201);
  assert.equal(JSON.parse((await durum(b)).govde.lisans).yuk.tur, "DENEME");
  const satis = await y.post(`${L}/talepler`, { musteriId: m, firmaId: f, paketKodu: "PROFESYONEL", maxKullanici: 5, baslangic: gun(0), omurBoyu: true }); assert.equal(satis.durum, 201, satis.metin);
  const t2 = (await s.al("/api/studyo/talepler")).govde.talepler.find((x: { dosya: string }) => JSON.parse(x.dosya).firma_id === f), d2 = JSON.parse(t2.dosya);
  assert.equal(d2.talep_surumu, 1); assert.ok(!("lisans_turu" in d2)); for (const x of ["talep_surumu", "talep_id", "tur"]) delete d2[x];
  const yuk2 = { ...d2, surum: 1, paket_surumu: 5, olusturma: new Date(Date.now() + 1000).toISOString() };
  assert.equal((await s.gonder("/api/studyo/lisans", imzali({ ...yuk2, bitis: gun(30), tur: "DENEME" }))).durum, 409); assert.equal((await s.gonder("/api/studyo/lisans", imzali(yuk2))).durum, 201);
  assert.ok(!("tur" in JSON.parse((await durum(b, { lisansId: d.lisans_id })).govde.lisans).yuk));
});

it("eski yedekle süresi kaybolan deneme kodu sınırsız lisansa dönüşmez", async () => {
  const k = await kodUret({ omurBoyu: false, deneme: true });
  await t.ortam.DB.prepare("DELETE FROM lisans_denemeleri WHERE nesne_id = ?").bind(k.id).run();
  assert.equal((await etkinlestir(k.kod, "FRM-deneme02", belirtecUret())).govde.hata, "kod");
});
