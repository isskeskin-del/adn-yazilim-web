// ADN ERP demo sürümleri: oluştur → R2'ye çok parçalı yükle → SHA-256 doğrula → yayınla → güncel yap → arşivle/geri al.
// Yükleme ve yayınlama ayrı adımlardır; doğrulanmamış dosya yayınlanamaz. R2 anahtarları tarayıcıya hiç gitmez:
// dosya yalnız bu uç noktalar üzerinden akar.
import { sha256 } from "@noble/hashes/sha2.js";
import type { AcikIstek, YonetimIstegi } from "./baglam.ts";
import type { Ortam, R2Kova } from "./tipler.ts";
import { GUVENLIK_BASLIKLARI, IstekHatasi, govdeJson, hex, json, metin, simdi, yeniId } from "./yanit.ts";
import { denetimYaz, yayinDegisikligiYaz } from "./denetim.ts";
import { SEMVER } from "../src/lib/icerik-tipleri.ts";

export const PARCA_BOYUTU = 20 * 1024 * 1024;   // R2: son parça hariç parçalar eşit ve ≥ 5 MiB olmalı; istek gövdesi sınırı 100 MB
export const DEMO_AZAMI = 4 * 1024 * 1024 * 1024; // 4 GiB
const UZANTILAR = /\.(exe|msi|zip|7z)$/i;

type Surum = {
  id: string; surum: string; surum_tarihi: string; aciklama: string; degisiklik_notlari: string; durum: string; guncel: number;
  dosya_anahtari: string | null; dosya_adi: string | null; boyut: number | null; sha256_beyan: string | null; sha256_dogrulanan: string | null;
  dogrulama_yontemi: string | null; dogrulama_zamani: string | null; yukleme_kimligi: string | null; indirme_sayisi: number; yayin_tarihi: string | null;
  olusturma: string; guncelleme: string; guncelleyen: string | null;
};

async function bul(ortam: Ortam, id: string): Promise<Surum> {
  const s = await ortam.DB.prepare("SELECT * FROM demo_surumleri WHERE id = ?").bind(id).first<Surum>();
  if (!s) throw new IstekHatasi(404, "yok", "Sürüm bulunamadı.");
  return s;
}
const gerekDurum = (s: Surum, izinli: string[], mesaj: string) => { if (!izinli.includes(s.durum)) throw new IstekHatasi(409, "durum", mesaj); };
const tarihDenetle = (t: unknown) => {
  if (typeof t !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(t) || Number.isNaN(Date.parse(t))) throw new IstekHatasi(422, "dogrulama", "Sürüm tarihi YYYY-AA-GG olmalı.", { surumTarihi: "Geçersiz tarih." });
  return t;
};
const guncelle = (ortam: Ortam, id: string, alanlar: Record<string, unknown>, kullanici: string) => {
  const anahtar = Object.keys(alanlar);
  return ortam.DB.prepare(`UPDATE demo_surumleri SET ${anahtar.map((a) => `${a} = ?`).join(", ")}, guncelleme = ?, guncelleyen = ? WHERE id = ?`)
    .bind(...Object.values(alanlar), simdi(), kullanici, id).run();
};

export async function demoListe(c: YonetimIstegi) {
  return json({ surumler: (await c.ortam.DB.prepare("SELECT * FROM demo_surumleri ORDER BY surum_tarihi DESC, olusturma DESC").all()).results, parcaBoyutu: PARCA_BOYUTU, sunucuDogrulama: c.ortam.SUNUCU_SHA_DOGRULA === "1" });
}
export async function demoGetir(c: YonetimIstegi) { return json({ surum: await bul(c.ortam, c.p.id!), parcaBoyutu: PARCA_BOYUTU, sunucuDogrulama: c.ortam.SUNUCU_SHA_DOGRULA === "1" }); }

export async function demoOlustur(c: YonetimIstegi) {
  const g = await govdeJson(c.istek);
  const surum = metin(g.surum, 40, "surum", true);
  if (!SEMVER.test(surum)) throw new IstekHatasi(422, "dogrulama", "Sürüm numarası 18.0.0 biçiminde olmalı.", { surum: "Örnek: 18.0.0" });
  const id = yeniId(), z = simdi();
  try {
    await c.ortam.DB.prepare("INSERT INTO demo_surumleri (id, surum, surum_tarihi, aciklama, degisiklik_notlari, olusturma, guncelleme, guncelleyen) VALUES (?,?,?,?,?,?,?,?)")
      .bind(id, surum, tarihDenetle(g.surumTarihi), metin(g.aciklama, 600, "aciklama"), metin(g.degisiklikNotlari, 20000, "degisiklikNotlari"), z, z, c.k.kullaniciAdi).run();
  } catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu sürüm numarası zaten var.", { surum: "Zaten var." }); throw e; }
  await denetimYaz(c.ortam, c.istek, c.k, "demo.olustur", "demo", id, { surum });
  return json({ id }, 201);
}

export async function demoBilgiGuncelle(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  const g = await govdeJson(c.istek);
  const alanlar: Record<string, unknown> = {
    surum_tarihi: tarihDenetle(g.surumTarihi ?? s.surum_tarihi),
    aciklama: metin(g.aciklama ?? s.aciklama, 600, "aciklama"),
    degisiklik_notlari: metin(g.degisiklikNotlari ?? s.degisiklik_notlari, 20000, "degisiklikNotlari"),
  };
  if (g.surum !== undefined && g.surum !== s.surum) {
    if (s.durum === "yayinda" || s.durum === "arsiv") throw new IstekHatasi(409, "durum", "Yayınlanmış sürümün numarası değiştirilemez.");
    const yeni = metin(g.surum, 40, "surum", true);
    if (!SEMVER.test(yeni)) throw new IstekHatasi(422, "dogrulama", "Sürüm numarası 18.0.0 biçiminde olmalı.", { surum: "Örnek: 18.0.0" });
    alanlar.surum = yeni;
  }
  try { await guncelle(c.ortam, s.id, alanlar, c.k.kullaniciAdi); }
  catch (e) { if (String(e).includes("UNIQUE")) throw new IstekHatasi(409, "cakisma", "Bu sürüm numarası zaten var."); throw e; }
  await denetimYaz(c.ortam, c.istek, c.k, "demo.bilgi", "demo", s.id);
  if (s.durum === "yayinda") await yayinDegisikligiYaz(c.ortam, `Demo sürüm bilgisi: ${s.surum}`);
  return json({ tamam: true });
}

export async function yuklemeBaslat(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["taslak", "yukleniyor", "yuklendi", "dogrulandi"], "Yayınlanmış ya da arşivlenmiş sürüme dosya yüklenemez; yeni sürüm oluşturun.");
  const g = await govdeJson(c.istek);
  const dosyaAdi = metin(g.dosyaAdi, 120, "dosyaAdi", true);
  if (!UZANTILAR.test(dosyaAdi) || /[\\/:*?"<>|\u0000-\u001f]/.test(dosyaAdi)) throw new IstekHatasi(422, "dogrulama", "Kurulum dosyası .exe, .msi, .zip ya da .7z olmalı.", { dosya: "Geçersiz dosya." });
  const boyut = Number(g.boyut);
  if (!Number.isInteger(boyut) || boyut <= 0 || boyut > DEMO_AZAMI) throw new IstekHatasi(422, "dogrulama", "Dosya boyutu geçersiz (en fazla 4 GiB).", { dosya: "Geçersiz boyut." });
  const beyan = String(g.sha256 || "").toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(beyan)) throw new IstekHatasi(422, "dogrulama", "SHA-256 özeti 64 karakterlik onaltılık değer olmalı.", { sha256: "Geçersiz özet." });
  // Önceki yarım/eski yükleme temizlenir.
  if (s.yukleme_kimligi && s.dosya_anahtari) await c.ortam.DEMO.resumeMultipartUpload(s.dosya_anahtari, s.yukleme_kimligi).abort().catch(() => undefined);
  if (s.dosya_anahtari) await c.ortam.DEMO.delete(s.dosya_anahtari);
  const anahtar = `demo/${s.surum}/${yeniId().slice(0, 8)}-${dosyaAdi.replace(/[^A-Za-z0-9._-]/g, "_")}`;
  const cp = await c.ortam.DEMO.createMultipartUpload(anahtar, { httpMetadata: { contentType: "application/octet-stream" } });
  await guncelle(c.ortam, s.id, { durum: "yukleniyor", dosya_anahtari: anahtar, dosya_adi: dosyaAdi, boyut, sha256_beyan: beyan, sha256_dogrulanan: null, dogrulama_yontemi: null, dogrulama_zamani: null, yukleme_kimligi: cp.uploadId }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "demo.yukleme-baslat", "demo", s.id, { dosyaAdi, boyut });
  return json({ parcaBoyutu: PARCA_BOYUTU, parcaSayisi: Math.ceil(boyut / PARCA_BOYUTU) });
}

export async function yuklemeParca(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["yukleniyor"], "Önce yüklemeyi başlatın.");
  const no = Number(c.url.searchParams.get("no"));
  const toplam = Math.ceil((s.boyut ?? 0) / PARCA_BOYUTU);
  if (!Number.isInteger(no) || no < 1 || no > toplam) throw new IstekHatasi(422, "dogrulama", "Geçersiz parça numarası.");
  const beklenen = no < toplam ? PARCA_BOYUTU : (s.boyut ?? 0) - PARCA_BOYUTU * (toplam - 1);
  const veri = new Uint8Array(await c.istek.arrayBuffer());
  if (veri.byteLength !== beklenen) throw new IstekHatasi(422, "dogrulama", `Parça ${no} boyutu beklenenle uyuşmuyor.`);
  const p = await c.ortam.DEMO.resumeMultipartUpload(s.dosya_anahtari!, s.yukleme_kimligi!).uploadPart(no, veri);
  return json({ no, etag: p.etag });
}

export async function yuklemeTamamla(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["yukleniyor"], "Tamamlanacak yükleme yok.");
  const g = await govdeJson(c.istek);
  const toplam = Math.ceil((s.boyut ?? 0) / PARCA_BOYUTU);
  const parcalar = (Array.isArray(g.parcalar) ? g.parcalar : []).map((x) => ({ partNumber: Number((x as { no: unknown }).no), etag: String((x as { etag: unknown }).etag) }))
    .sort((a, b) => a.partNumber - b.partNumber);
  if (parcalar.length !== toplam || parcalar.some((x, i) => x.partNumber !== i + 1)) throw new IstekHatasi(422, "dogrulama", "Parça listesi eksik.");
  await c.ortam.DEMO.resumeMultipartUpload(s.dosya_anahtari!, s.yukleme_kimligi!).complete(parcalar);
  const bas = await c.ortam.DEMO.head(s.dosya_anahtari!);
  if (!bas || bas.size !== s.boyut) {
    await c.ortam.DEMO.delete(s.dosya_anahtari!);
    await guncelle(c.ortam, s.id, { durum: "taslak", dosya_anahtari: null, yukleme_kimligi: null }, c.k.kullaniciAdi);
    throw new IstekHatasi(422, "boyut", "Yüklenen dosyanın boyutu beyan edilenle uyuşmuyor; dosya silindi, yeniden yükleyin.");
  }
  await guncelle(c.ortam, s.id, { durum: "yuklendi", yukleme_kimligi: null }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "demo.yukleme-tamam", "demo", s.id, { boyut: bas.size });
  return json({ tamam: true, boyut: bas.size });
}

export async function yuklemeIptal(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["yukleniyor"], "İptal edilecek yükleme yok.");
  if (s.yukleme_kimligi && s.dosya_anahtari) await c.ortam.DEMO.resumeMultipartUpload(s.dosya_anahtari, s.yukleme_kimligi).abort().catch(() => undefined);
  await guncelle(c.ortam, s.id, { durum: "taslak", dosya_anahtari: null, yukleme_kimligi: null, boyut: null, sha256_beyan: null }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "demo.yukleme-iptal", "demo", s.id);
  return json({ tamam: true });
}

/** R2 nesnesinin SHA-256'sını akış hâlinde hesaplar. Workers'ta DigestStream, Node testlerinde artımlı özet. */
export async function nesneOzeti(kova: R2Kova, anahtar: string): Promise<string | null> {
  const n = await kova.get(anahtar);
  if (!n) return null;
  const DS = (crypto as unknown as { DigestStream?: new (alg: string) => WritableStream & { digest: Promise<ArrayBuffer> } }).DigestStream;
  if (DS) { const ds = new DS("SHA-256"); await n.body.pipeTo(ds); return hex(await ds.digest); }
  const h = sha256.create();
  const okuyucu = n.body.getReader();
  for (;;) { const { done, value } = await okuyucu.read(); if (done) break; h.update(value); }
  return hex(h.digest());
}

export async function demoDogrula(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["yuklendi", "dogrulandi"], "Doğrulanacak yüklenmiş dosya yok.");
  const g = await govdeJson(c.istek);
  let ozet: string | null, yontem: string;
  if (c.ortam.SUNUCU_SHA_DOGRULA === "1") { ozet = await nesneOzeti(c.ortam.DEMO, s.dosya_anahtari!); yontem = "sunucu"; }
  else {
    // Ücretsiz planda (10 ms CPU) büyük dosya sunucuda özetlenemez: panel dosyayı R2'den GERİ İNDİRİP bağımsız hesaplar.
    // Bu, yükleme → depolama → indirme zincirinin tamamını uçtan uca doğrular.
    ozet = typeof g.sha256 === "string" ? g.sha256.toLowerCase() : null; yontem = "tarayici-geri-indirme";
    if (!ozet || !/^[0-9a-f]{64}$/.test(ozet)) throw new IstekHatasi(422, "dogrulama", "Geri indirilen dosyanın SHA-256 özeti gerekli.");
  }
  if (!ozet || ozet !== s.sha256_beyan) {
    await guncelle(c.ortam, s.id, { durum: "yuklendi", sha256_dogrulanan: ozet, dogrulama_yontemi: yontem, dogrulama_zamani: simdi() }, c.k.kullaniciAdi);
    await denetimYaz(c.ortam, c.istek, c.k, "demo.dogrulama-basarisiz", "demo", s.id, { yontem });
    throw new IstekHatasi(422, "uyusmazlik", "SHA-256 uyuşmuyor: dosya bozulmuş ya da eksik yüklenmiş olabilir. Dosyayı yeniden yükleyin.");
  }
  await guncelle(c.ortam, s.id, { durum: "dogrulandi", sha256_dogrulanan: ozet, dogrulama_yontemi: yontem, dogrulama_zamani: simdi() }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "demo.dogrulandi", "demo", s.id, { yontem });
  return json({ tamam: true, sha256: ozet, yontem });
}

export async function demoYayinla(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["dogrulandi"], "Yalnız SHA-256'sı doğrulanmış sürüm yayınlanabilir.");
  if (!(await c.ortam.DEMO.head(s.dosya_anahtari!))) throw new IstekHatasi(409, "dosya", "Dosya depoda bulunamadı; yeniden yükleyin.");
  const g = await govdeJson(c.istek);
  const z = simdi();
  const ifadeler = [c.ortam.DB.prepare("UPDATE demo_surumleri SET durum = 'yayinda', yayin_tarihi = ?, guncelleme = ?, guncelleyen = ? WHERE id = ?").bind(z, z, c.k.kullaniciAdi, s.id)];
  if (g.guncel !== false) ifadeler.push(c.ortam.DB.prepare("UPDATE demo_surumleri SET guncel = 0 WHERE guncel = 1"), c.ortam.DB.prepare("UPDATE demo_surumleri SET guncel = 1 WHERE id = ?").bind(s.id));
  await c.ortam.DB.batch(ifadeler);
  await denetimYaz(c.ortam, c.istek, c.k, "demo.yayinla", "demo", s.id, { surum: s.surum, guncel: g.guncel !== false });
  await yayinDegisikligiYaz(c.ortam, `Demo sürümü yayınlandı: ${s.surum}`);
  return json({ tamam: true });
}

export async function demoGuncelYap(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["yayinda"], "Yalnız yayındaki sürüm güncel yapılabilir.");
  await c.ortam.DB.batch([c.ortam.DB.prepare("UPDATE demo_surumleri SET guncel = 0 WHERE guncel = 1"), c.ortam.DB.prepare("UPDATE demo_surumleri SET guncel = 1, guncelleme = ? WHERE id = ?").bind(simdi(), s.id)]);
  await denetimYaz(c.ortam, c.istek, c.k, "demo.guncel", "demo", s.id, { surum: s.surum });
  await yayinDegisikligiYaz(c.ortam, `Güncel demo: ${s.surum}`);
  return json({ tamam: true });
}

export async function demoArsivle(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["yayinda"], "Yalnız yayındaki sürüm arşivlenebilir.");
  await guncelle(c.ortam, s.id, { durum: "arsiv", guncel: 0 }, c.k.kullaniciAdi);
  await denetimYaz(c.ortam, c.istek, c.k, "demo.arsivle", "demo", s.id, { surum: s.surum, guncelDi: Boolean(s.guncel) });
  await yayinDegisikligiYaz(c.ortam, `Demo sürümü arşivlendi: ${s.surum}`);
  return json({ tamam: true, guncelKalmadi: Boolean(s.guncel) });
}

export async function demoGeriAl(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  gerekDurum(s, ["arsiv"], "Yalnız arşivdeki sürüm geri alınabilir.");
  if (!(await c.ortam.DEMO.head(s.dosya_anahtari!))) throw new IstekHatasi(409, "dosya", "Arşivdeki sürümün dosyası depoda yok.");
  const g = await govdeJson(c.istek);
  const ifadeler = [c.ortam.DB.prepare("UPDATE demo_surumleri SET durum = 'yayinda', guncelleme = ?, guncelleyen = ? WHERE id = ?").bind(simdi(), c.k.kullaniciAdi, s.id)];
  if (g.guncel === true) ifadeler.push(c.ortam.DB.prepare("UPDATE demo_surumleri SET guncel = 0 WHERE guncel = 1"), c.ortam.DB.prepare("UPDATE demo_surumleri SET guncel = 1 WHERE id = ?").bind(s.id));
  await c.ortam.DB.batch(ifadeler);
  await denetimYaz(c.ortam, c.istek, c.k, "demo.geri-al", "demo", s.id, { surum: s.surum, guncel: g.guncel === true });
  await yayinDegisikligiYaz(c.ortam, `Demo sürümü geri alındı: ${s.surum}`);
  return json({ tamam: true });
}

/** Hiç yayınlanmamış sürüm silinebilir; yayınlanmış olan yalnız arşivlenir (indirme geçmişi ve geri dönüş için). */
export async function demoSil(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  if (s.yayin_tarihi || ["yayinda", "arsiv"].includes(s.durum)) throw new IstekHatasi(409, "durum", "Yayınlanmış sürüm silinemez; arşivleyin.");
  if (s.yukleme_kimligi && s.dosya_anahtari) await c.ortam.DEMO.resumeMultipartUpload(s.dosya_anahtari, s.yukleme_kimligi).abort().catch(() => undefined);
  if (s.dosya_anahtari) await c.ortam.DEMO.delete(s.dosya_anahtari);
  await c.ortam.DB.prepare("DELETE FROM demo_surumleri WHERE id = ?").bind(s.id).run();
  await denetimYaz(c.ortam, c.istek, c.k, "demo.sil", "demo", s.id, { surum: s.surum });
  return json({ tamam: true });
}

/** Panelin geri indirme doğrulaması için dosya akışı (yalnız oturumlu yönetici/editör değil: 'demo' izni). */
export async function demoDosyaYonetim(c: YonetimIstegi) {
  const s = await bul(c.ortam, c.p.id!);
  if (!s.dosya_anahtari || ["taslak", "yukleniyor"].includes(s.durum)) throw new IstekHatasi(404, "yok", "Dosya yok.");
  const n = await c.ortam.DEMO.get(s.dosya_anahtari);
  if (!n) throw new IstekHatasi(404, "yok", "Dosya depoda bulunamadı.");
  return new Response(n.body, { headers: { ...GUVENLIK_BASLIKLARI, "content-type": "application/octet-stream", "content-length": String(n.size), "cache-control": "no-store" } });
}

// ---------- Herkese açık ----------
export const demoKamusal = (s: Surum) => ({
  surum: s.surum, surumTarihi: s.surum_tarihi, aciklama: s.aciklama, degisiklikNotlari: s.degisiklik_notlari,
  dosyaAdi: s.dosya_adi, boyut: s.boyut, sha256: s.sha256_dogrulanan, guncel: Boolean(s.guncel), yayinTarihi: s.yayin_tarihi,
  indirmeUrl: `/api/demo/indir/${s.id}`,
});

export async function demoGuncelAcik(c: AcikIstek) {
  const s = await c.ortam.DB.prepare("SELECT * FROM demo_surumleri WHERE guncel = 1 AND durum = 'yayinda'").first<Surum>();
  return json({ guncel: s ? demoKamusal(s) : null }, 200, { "cache-control": "public, max-age=60" });
}

export async function demoIndir(c: AcikIstek) {
  const id = c.p.id;
  const s = id === "guncel"
    ? await c.ortam.DB.prepare("SELECT * FROM demo_surumleri WHERE guncel = 1 AND durum = 'yayinda'").first<Surum>()
    : await c.ortam.DB.prepare("SELECT * FROM demo_surumleri WHERE id = ? AND durum = 'yayinda'").bind(id).first<Surum>();
  if (!s || !s.dosya_anahtari) return json({ hata: "yok", mesaj: "İndirilebilir sürüm bulunamadı." }, 404);
  const n = await c.ortam.DEMO.get(s.dosya_anahtari);
  if (!n) return json({ hata: "yok", mesaj: "Dosya şu anda kullanılamıyor." }, 404);
  if (c.istek.method === "GET") c.ctx.waitUntil(c.ortam.DB.prepare("UPDATE demo_surumleri SET indirme_sayisi = indirme_sayisi + 1 WHERE id = ?").bind(s.id).run());
  const ad = (s.dosya_adi || "adn-erp-demo.exe").replace(/[^A-Za-z0-9._-]/g, "_");
  return new Response(c.istek.method === "HEAD" ? null : n.body, {
    headers: {
      ...GUVENLIK_BASLIKLARI,
      "content-type": "application/octet-stream",
      "content-length": String(n.size),
      "content-disposition": `attachment; filename="${ad}"`,
      "cache-control": "private, no-store",
      ...(s.sha256_dogrulanan ? { "x-adn-sha256": s.sha256_dogrulanan } : {}),
    },
  });
}
