// Sitedeki paket tablosu, ERP kodundan üretilen lisans kataloğuyla aynı olmalı (Çek/Senet bir kez eski pakette kalmıştı).
import { test } from "node:test";
import assert from "node:assert/strict";
import { MODULLER, type Paket } from "../../src/content/erp.ts";
import { LISANS_PAKETLERI } from "../../src/lib/lisans-katalogu.ts";

const PAKET: [string, Paket][] = [["BASLANGIC", "Başlangıç"], ["PROFESYONEL", "Profesyonel"], ["KURUMSAL", "Kurumsal"]];

test("paketlere dahil ve eklenebilir modüller lisans kataloğuyla aynı", () => {
  for (const [kod, ad] of PAKET) {
    const l = LISANS_PAKETLERI[kod]!;
    assert.deepEqual(MODULLER.filter((m) => m.paketler.includes(ad)).map((m) => m.kod).sort(), [...l.moduller].sort(), `${ad}: dahil modüller`);
    assert.deepEqual(MODULLER.filter((m) => m.ekPaketler?.includes(ad)).map((m) => m.kod).sort(), [...l.ekModuller].sort(), `${ad}: eklenebilir modüller`);
  }
});
