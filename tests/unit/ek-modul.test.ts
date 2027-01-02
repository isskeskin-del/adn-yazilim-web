import { test } from "node:test";
import assert from "node:assert/strict";
import { birlikteGelen, ekDegistir, ekleriUyarla, kapanis } from "../../src/lib/ek-modul.ts";
import { LISANS_PAKETLERI } from "../../src/lib/lisans-katalogu.ts";

test("ek modül açılınca gerekenler de gelir, kapatılınca ona bağlı olanlar kalkar", () => {
  const s = ekDegistir("BASLANGIC", [], "SANTIYE_YONETIMI", true);
  assert.ok(s.includes("SANTIYE_YONETIMI") && s.includes("PROJE_YONETIMI"));
  assert.deepEqual(birlikteGelen("BASLANGIC", "SANTIYE_YONETIMI"), s.filter((k) => k !== "SANTIYE_YONETIMI"));
  assert.ok(!ekDegistir("BASLANGIC", s, "PROJE_YONETIMI", false).includes("SANTIYE_YONETIMI"));
});

test("her pakette seçilebilen her modül, gerekenleriyle birlikte pakete satılabilir", () => {
  for (const [kod, p] of Object.entries(LISANS_PAKETLERI)) for (const k of p.ekModuller) {
    const izinli = new Set([...p.moduller, ...p.ekModuller]);
    assert.ok([...kapanis([k])].every((m) => izinli.has(m)), `${kod} + ${k}`);
    assert.deepEqual(ekDegistir(kod, ekDegistir(kod, [], k, true), k, false).includes(k), false);
  }
});

test("paket yükselince pakete giren modül ek listesinden düşer", () => {
  const s = ekleriUyarla("BASLANGIC", LISANS_PAKETLERI.BASLANGIC!.ekModuller), y = ekleriUyarla("PROFESYONEL", s);
  assert.ok(y.length < s.length && y.every((k) => !LISANS_PAKETLERI.PROFESYONEL!.moduller.includes(k)));
  assert.deepEqual(ekleriUyarla("KURUMSAL", s), []);
});
