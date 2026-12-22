// Kabul: yönetici girişi, yetkisiz erişim engeli, CSRF, kaba kuvvet sınırı, oturum, rol, parola sıfırlama, son yönetici koruması.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { GUCLU_PAROLA, Istemci, KURULUM_ANAHTARI, kullaniciEkleVeGir, ortamKur, sayfaKapisi, type TestOrtami } from "./yardimci.ts";
import { ROTALAR } from "../../sunucu/yonlendirici.ts";

let t: TestOrtami;
before(async () => { t = await ortamKur(); });
after(async () => { await t.kapat(); });

describe("ilk kurulum", () => {
  it("kurulum anahtarı yoksa kapalıdır", async () => {
    const o = await ortamKur({ KURULUM_ANAHTARI: undefined });
    try {
      const r = await new Istemci(o.ortam).post("/api/yonetim/kurulum", { kurulumAnahtari: "x", kullaniciAdi: "yonetici1", ad: "A", parola: GUCLU_PAROLA });
      assert.equal(r.durum, 503);
    } finally { await o.kapat(); }
  });
  it("yanlış anahtar, tahmin edilebilir ad ve zayıf parola reddedilir; doğrusu bir kez çalışır", async () => {
    const c = new Istemci(t.ortam, "198.51.100.1");
    assert.equal((await c.get("/api/yonetim/kurulum")).govde.gerekli, true);
    assert.equal((await c.post("/api/yonetim/kurulum", { kurulumAnahtari: "yanlis-anahtar", kullaniciAdi: "yonetici1", ad: "A", parola: GUCLU_PAROLA })).durum, 403);
    for (const ad of ["admin", "ADMIN", "root", "administrator"]) {
      const r = await c.post("/api/yonetim/kurulum", { kurulumAnahtari: KURULUM_ANAHTARI, kullaniciAdi: ad, ad: "A", parola: GUCLU_PAROLA });
      assert.equal(r.durum, 422, ad);
    }
    for (const parola of ["kisa", "admin1234567", "aaaaaaaaaaaaaaaa", "yonetici1-uzun-parola"]) {
      const r = await c.post("/api/yonetim/kurulum", { kurulumAnahtari: KURULUM_ANAHTARI, kullaniciAdi: "yonetici1", ad: "A", parola });
      assert.equal(r.durum, 422, parola);
    }
    const ok = await c.post("/api/yonetim/kurulum", { kurulumAnahtari: KURULUM_ANAHTARI, kullaniciAdi: "yonetici1", ad: "İlk Yönetici", parola: GUCLU_PAROLA });
    assert.equal(ok.durum, 201);
    assert.equal((await c.post("/api/yonetim/kurulum", { kurulumAnahtari: KURULUM_ANAHTARI, kullaniciAdi: "yonetici2", ad: "B", parola: GUCLU_PAROLA })).durum, 409);
    // Parola düz metin saklanmaz
    const k = await t.ortam.DB.prepare("SELECT parola_ozeti FROM kullanicilar WHERE kullanici_adi = 'yonetici1'").first<{ parola_ozeti: string }>();
    assert.match(k!.parola_ozeti, /^pbkdf2-sha256\$100000\$/);
    assert.ok(!k!.parola_ozeti.includes(GUCLU_PAROLA));
  });
});

describe("giriş ve oturum", () => {
  it("doğru bilgilerle giriş yapılır, güvenli çerez verilir, çıkışta oturum biter", async () => {
    const c = new Istemci(t.ortam, "198.51.100.2");
    const r = await c.post("/api/yonetim/giris", { kullaniciAdi: "yonetici1", parola: GUCLU_PAROLA });
    assert.equal(r.durum, 200);
    const cerez = r.basliklar.get("set-cookie")!;
    assert.match(cerez, /^__Host-adn_yonetim=/);
    for (const b of ["Secure", "HttpOnly", "SameSite=Strict", "Path=/"]) assert.ok(cerez.includes(b), b);
    const ben = await c.get("/api/yonetim/ben");
    assert.equal(ben.durum, 200);
    assert.equal(ben.govde.kullanici.rol, "yonetici");
    assert.equal(ben.govde.kullanici.parola_ozeti, undefined);
    const eski = c.cerez;
    await c.post("/api/yonetim/cikis");
    c.cerez = eski;
    assert.equal((await c.get("/api/yonetim/ben")).durum, 401, "çıkıştan sonra eski çerez geçersiz");
  });

  it("yanlış parola genel mesaj döner; 5 başarısız denemeden sonra hesap kilitlenir", async () => {
    const c = new Istemci(t.ortam, "198.51.100.3");
    const yok = await c.post("/api/yonetim/giris", { kullaniciAdi: "olmayan.kisi", parola: "Yanlis-parola-123" });
    assert.equal(yok.durum, 401);
    for (let i = 0; i < 5; i++) {
      const r = await c.post("/api/yonetim/giris", { kullaniciAdi: "yonetici1", parola: "Yanlis-parola-123" });
      assert.equal(r.durum, 401);
      assert.equal(r.govde.mesaj, yok.govde.mesaj, "kullanıcının varlığı ele verilmez");
    }
    const kilit = await new Istemci(t.ortam, "198.51.100.4").post("/api/yonetim/giris", { kullaniciAdi: "yonetici1", parola: GUCLU_PAROLA });
    assert.equal(kilit.durum, 429, "doğru parola bile kilit süresince reddedilir");
    await t.ortam.DB.prepare("DELETE FROM giris_denemeleri").run();
  });

  it("boşta kalma süresi dolan oturum geçersizdir", async () => {
    const c = new Istemci(t.ortam, "198.51.100.5");
    await c.post("/api/yonetim/giris", { kullaniciAdi: "yonetici1", parola: GUCLU_PAROLA });
    await t.ortam.DB.prepare("UPDATE oturumlar SET son_etkinlik = ?").bind(new Date(Date.now() - 3 * 3_600_000).toISOString()).run();
    assert.equal((await c.get("/api/yonetim/ben")).durum, 401);
  });
});

describe("yetkisiz erişim", () => {
  it("oturumsuz hiçbir yönetim ucu veri döndürmez", async () => {
    const c = new Istemci(t.ortam, "198.51.100.6");
    let sayi = 0;
    for (const r of ROTALAR) {
      if (!("izin" in r)) continue;
      const yol = r.yol.replace(/:[a-z]+/g, "00000000-0000-4000-8000-000000000000");
      for (const y of r.y) {
        const s = await c.istek(y, yol, y === "GET" || y === "DELETE" ? undefined : {});
        assert.equal(s.durum, 401, `${y} ${yol}`);
        sayi++;
      }
    }
    assert.ok(sayi > 70, `${sayi} uç denendi`);
  });

  it("oturumsuz /admin sayfaları girişe yönlenir; giriş ekranı açıktır", async () => {
    for (const yol of ["/admin/", "/admin/sayfalar/", "/admin/basvurular/detay/", "/admin/index.txt"]) {
      const r = await sayfaKapisi(t.ortam, yol);
      assert.equal(r.status, 302, yol);
      assert.match(r.headers.get("location")!, /^\/admin\/giris\//);
    }
    const g = await sayfaKapisi(t.ortam, "/admin/giris/");
    assert.equal(g.status, 200);
    assert.equal(g.headers.get("x-robots-tag"), "noindex, nofollow");
  });

  it("CSRF: başlıksız, yabancı kökenli ya da çapraz site istekleri reddedilir", async () => {
    const c = await (async () => { const x = new Istemci(t.ortam, "198.51.100.7"); await x.post("/api/yonetim/giris", { kullaniciAdi: "yonetici1", parola: GUCLU_PAROLA }); return x; })();
    assert.equal((await c.post("/api/yonetim/sayfalar", { baslik: "CSRF" }, { csrf: false })).durum, 403);
    assert.equal((await c.post("/api/yonetim/sayfalar", { baslik: "CSRF" }, { koken: "https://kotu.example" })).durum, 403);
    assert.equal((await c.post("/api/yonetim/sayfalar", { baslik: "CSRF" }, { koken: null })).durum, 403);
    assert.equal((await c.post("/api/yonetim/sayfalar", { baslik: "CSRF" }, { basliklar: { "sec-fetch-site": "cross-site" } })).durum, 403);
    assert.equal((await c.post("/api/yonetim/giris", { kullaniciAdi: "yonetici1", parola: GUCLU_PAROLA }, { koken: "https://kotu.example" })).durum, 403, "giriş de korunur");
    assert.equal((await c.post("/api/yonetim/sayfalar", { baslik: "CSRF Değil" })).durum, 201);
  });

  it("editör rolü başvurulara, demoya, kullanıcılara, yedeğe ve denetime erişemez", async () => {
    const y = await yoneticiKurVarsa();
    const e = await kullaniciEkleVeGir(y, "editor.bir", "editor");
    for (const yol of ["/api/yonetim/basvurular", "/api/yonetim/demo", "/api/yonetim/kullanicilar", "/api/yonetim/yedek", "/api/yonetim/denetim"]) {
      assert.equal((await e.get(yol)).durum, 403, yol);
    }
    assert.equal((await e.put("/api/yonetim/ayarlar/kurumsal", { deger: {} })).durum, 403);
    assert.equal((await e.get("/api/yonetim/sayfalar")).durum, 200);
    const oz = await e.get("/api/yonetim/ozet");
    assert.equal(oz.durum, 200);
    assert.equal(oz.govde.basvurular, null, "özet ekranı da yetkiye göre süzülür");
  });
});

async function yoneticiKurVarsa() {
  const c = new Istemci(t.ortam, "198.51.100.8");
  const r = await c.post("/api/yonetim/giris", { kullaniciAdi: "yonetici1", parola: GUCLU_PAROLA });
  assert.equal(r.durum, 200);
  return c;
}

describe("kullanıcı yönetimi", () => {
  it("sıfırlama bağlantısı tek kullanımlıktır ve eski oturumları kapatır", async () => {
    const y = await yoneticiKurVarsa();
    const e = await kullaniciEkleVeGir(y, "editor.iki", "editor", "198.51.100.9");
    const kid = (await e.get("/api/yonetim/ben")).govde.kullanici.id;
    const b = await y.post(`/api/yonetim/kullanicilar/${kid}/sifirlama`);
    const belirtec = String(b.govde.baglanti).split("#")[1];
    const anon = new Istemci(t.ortam, "198.51.100.10");
    assert.equal((await anon.post("/api/yonetim/sifirla", { belirtec, parola: "Yeni-Guclu-Parola-77" })).durum, 200);
    assert.equal((await anon.post("/api/yonetim/sifirla", { belirtec, parola: "Baska-Guclu-Parola-88" })).durum, 400, "ikinci kullanım");
    assert.equal((await e.get("/api/yonetim/ben")).durum, 401, "eski oturum kapandı");
    // Belirteç veritabanında düz saklanmaz
    const sayi = await t.ortam.DB.prepare("SELECT COUNT(*) AS n FROM sifirlama_belirtecleri WHERE ozet = ?").bind(belirtec).first<{ n: number }>();
    assert.equal(sayi!.n, 0);
  });

  it("son yönetici pasifleştirilemez ya da editöre düşürülemez; pasif kullanıcının oturumu biter", async () => {
    const y = await yoneticiKurVarsa();
    const ben = (await y.get("/api/yonetim/ben")).govde.kullanici;
    assert.equal((await y.put(`/api/yonetim/kullanicilar/${ben.id}`, { rol: "editor" })).durum, 409);
    assert.equal((await y.put(`/api/yonetim/kullanicilar/${ben.id}`, { etkin: false })).durum, 409);
    const e = await kullaniciEkleVeGir(y, "editor.uc", "editor", "198.51.100.11");
    const eid = (await e.get("/api/yonetim/ben")).govde.kullanici.id;
    assert.equal((await y.put(`/api/yonetim/kullanicilar/${eid}`, { etkin: false })).durum, 200);
    assert.equal((await e.get("/api/yonetim/ben")).durum, 401);
  });

  it("denetim kaydı tutulur ve parola/belirteç içermez", async () => {
    const y = await yoneticiKurVarsa();
    const d = await y.get("/api/yonetim/denetim");
    assert.equal(d.durum, 200);
    const islemler = d.govde.kayitlar.map((k: { islem: string }) => k.islem);
    for (const i of ["kurulum.ilk-yonetici", "giris", "giris.basarisiz", "kullanici.ekle", "parola.sifirlandi", "kullanici.guncelle"]) assert.ok(islemler.includes(i), i);
    const hepsi = JSON.stringify(d.govde);
    assert.ok(!hepsi.includes(GUCLU_PAROLA) && !/belirtec"|parola"/.test(hepsi));
  });
});
