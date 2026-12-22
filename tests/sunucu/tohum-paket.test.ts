// Tohum verisi (0002) + yayın paketi: depodaki içerik panele eksiksiz aktarılır, panel düzenlemesi pakete yansır, tohum tekrar çalıştırılınca düzenleme ezilmez.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Istemci, YAYIN_OKUMA_ANAHTARI, ortamKur, sqlUygula, type TestOrtami, yoneticiKur } from "./yardimci.ts";
import { SISTEM_SAYFALARI } from "../../src/lib/sistem-sayfalari.ts";

let t: TestOrtami;
before(async () => { t = await ortamKur(); await sqlUygula(t.ortam, "migrations-d1/0002_tohum.sql"); });
after(async () => { await t.kapat(); });
const paket = () => new Istemci(t.ortam).get("/api/yayin/paket", { basliklar: { authorization: `Bearer ${YAYIN_OKUMA_ANAHTARI}` } });

describe("tohum verisi ve yayın paketi", () => {
  it("tüm sistem sayfaları ve depodaki makaleler pakette", async () => {
    const p = (await paket()).govde;
    assert.equal(p.sayfalar.length, SISTEM_SAYFALARI.length);
    const md = fs.readdirSync("src/content/kaynaklar").filter((f) => f.endsWith(".md")).length;
    assert.equal(p.makaleler.length, md);
    assert.ok(p.makaleler.every((m: { kategoriId: string; icerik: { govde: string } }) => m.kategoriId && m.icerik.govde.length > 200));
    assert.deepEqual(p.sayfalar.filter((s: { menude: boolean }) => s.menude).map((s: { yol: string }) => s.yol).sort(), SISTEM_SAYFALARI.filter((s) => s.menu).map((s) => s.yol).sort());
  });

  it("sistem sayfasının SEO'su panelden düzenlenip yayınlanır; tohum tekrar çalışınca ezilmez", async () => {
    const y = await yoneticiKur(t.ortam);
    const l = (await y.get("/api/yonetim/sayfalar")).govde.sayfalar.find((s: { yol: string }) => s.yol === "/hakkimizda/");
    const g = await y.get(`/api/yonetim/sayfalar/${l.id}`);
    const k = await y.put(`/api/yonetim/sayfalar/${l.id}`, { surum: g.govde.sayfa.surum, menude: false, sira: 60, icerik: { ...g.govde.sayfa.taslak, seo: { baslik: "ADN Yazılım hakkında", aciklama: "Panelden girilen açıklama." } } });
    assert.equal(k.durum, 200, k.metin);
    assert.equal((await y.post(`/api/yonetim/sayfalar/${l.id}/yayinla`)).durum, 200);
    await sqlUygula(t.ortam, "migrations-d1/0002_tohum.sql");
    const s = (await paket()).govde.sayfalar.find((x: { yol: string }) => x.yol === "/hakkimizda/");
    assert.equal(s.icerik.seo.baslik, "ADN Yazılım hakkında");
    assert.equal(s.menude, false);
    // Sistem sayfasının yolu değiştirilemez
    const g2 = await y.get(`/api/yonetim/sayfalar/${l.id}`);
    await y.put(`/api/yonetim/sayfalar/${l.id}`, { surum: g2.govde.sayfa.surum, yol: "/biz/", icerik: g2.govde.sayfa.taslak });
    assert.equal((await y.get(`/api/yonetim/sayfalar/${l.id}`)).govde.sayfa.yol, "/hakkimizda/");
  });
});
