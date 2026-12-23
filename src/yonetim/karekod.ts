// Karekod (QR, ISO 18004) üreteci: bayt kipi, M düzeyi hata düzeltme, sürüm 1–10. İki adımlı doğrulama anahtarı dış bir servise
// gönderilmesin diye tarayıcıda, bağımlılıksız üretilir. Doğruluk: tests/unit/karekod.test.ts (bağımsız üreteçle karşılaştırıldı).
const EC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOK = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];

const carp = (a: number, b: number) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((b >>> i) & 1) * a; } return z; };
function bolen(n: number) {
  const r = new Array<number>(n).fill(0); r[n - 1] = 1;
  for (let i = 0, kok = 1; i < n; i++, kok = carp(kok, 2)) for (let j = 0; j < n; j++) r[j] = carp(r[j]!, kok) ^ (r[j + 1] ?? 0);
  return r;
}
function kalan(veri: number[], b: number[]) {
  const r = b.map(() => 0);
  for (const x of veri) { const f = x ^ r.shift()!; r.push(0); b.forEach((k, i) => { r[i]! ^= carp(k, f); }); }
  return r;
}
const hamBayt = (s: number) => { let n = (16 * s + 128) * s + 64; if (s >= 2) { const h = Math.floor(s / 7) + 2; n -= (25 * h - 10) * h - 55; if (s >= 7) n -= 36; } return n >> 3; };

const MASKE: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0, (_, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** Kare matris; true = koyu modül. `maske` yalnız sınama içindir, verilmezse en dengeli desen seçilir. */
export function karekod(metin: string, maske?: number): boolean[][] {
  const veri = [...new TextEncoder().encode(metin)];
  let s = 1;
  const kapasite = () => hamBayt(s) - EC[s - 1]! * BLOK[s - 1]!;
  while (4 + (s < 10 ? 8 : 16) + veri.length * 8 > kapasite() * 8) if (++s > 10) throw new Error("Karekod için metin çok uzun.");

  // Veri bitleri + dolgu
  const bit: number[] = [];
  const ekle = (v: number, n: number) => { for (let i = n - 1; i >= 0; i--) bit.push((v >>> i) & 1); };
  ekle(4, 4); ekle(veri.length, s < 10 ? 8 : 16); for (const b of veri) ekle(b, 8);
  ekle(0, Math.min(4, kapasite() * 8 - bit.length)); ekle(0, (8 - (bit.length % 8)) % 8);
  for (let d = 0xec; bit.length < kapasite() * 8; d ^= 0xec ^ 0x11) ekle(d, 8);
  const bayt = Array.from({ length: bit.length / 8 }, (_, i) => bit.slice(i * 8, i * 8 + 8).reduce((a, b) => (a << 1) | b, 0));

  // Bloklara böl, hata düzeltme ekle, serpiştir
  const nb = BLOK[s - 1]!, ec = EC[s - 1]!, ham = hamBayt(s), kisaSayi = nb - (ham % nb), kisa = Math.floor(ham / nb) - ec, b = bolen(ec);
  const bloklar = Array.from({ length: nb }, (_, i) => { const n = kisa + (i < kisaSayi ? 0 : 1), bas = i * kisa + Math.max(0, i - kisaSayi); const v = bayt.slice(bas, bas + n); return { v, e: kalan(v, b) }; });
  const dizi: number[] = [];
  for (let i = 0; i <= kisa; i++) for (const x of bloklar) if (i < x.v.length) dizi.push(x.v[i]!);
  for (let i = 0; i < ec; i++) for (const x of bloklar) dizi.push(x.e[i]!);

  // İşlev desenleri
  const N = s * 4 + 17, m = Array.from({ length: N }, () => new Array<boolean>(N).fill(false)), sabit = m.map((r) => r.map(() => false));
  const koy = (x: number, y: number, v: boolean) => { if (x >= 0 && y >= 0 && x < N && y < N) { m[y]![x] = v; sabit[y]![x] = true; } };
  for (let i = 0; i < N; i++) { koy(6, i, i % 2 === 0); koy(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]] as const)
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const u = Math.max(Math.abs(dx), Math.abs(dy)); koy(cx + dx, cy + dy, u !== 2 && u !== 4); }
  if (s > 1) {
    const h = Math.floor(s / 7) + 2, adim = Math.ceil((s * 4 + 4) / (h * 2 - 2)) * 2, k = [6, ...Array.from({ length: h - 1 }, (_, i) => N - 7 - (h - 2 - i) * adim)];
    k.forEach((cx, i) => k.forEach((cy, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === h - 1) || (i === h - 1 && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) koy(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
  }
  if (s >= 7) {
    let r = s; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    for (let i = 0, v = (s << 12) | r; i < 18; i++) { const a = N - 11 + (i % 3), c = Math.floor(i / 3), d = ((v >>> i) & 1) === 1; koy(a, c, d); koy(c, a, d); }
  }
  const bicim = (mk: number) => {   // M düzeyi biçim biti 00
    let r = mk; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const v = ((mk << 10) | r) ^ 0x5412, al = (i: number) => ((v >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) koy(8, i, al(i));
    koy(8, 7, al(6)); koy(8, 8, al(7)); koy(7, 8, al(8));
    for (let i = 9; i < 15; i++) koy(14 - i, 8, al(i));
    for (let i = 0; i < 8; i++) koy(N - 1 - i, 8, al(i));
    for (let i = 8; i < 15; i++) koy(8, N - 15 + i, al(i));
    koy(8, N - 8, true);
  };
  bicim(0);

  // Veri modülleri (zikzak)
  let i = 0;
  for (let sag = N - 1; sag >= 1; sag -= 2) {
    if (sag === 6) sag = 5;
    for (let d = 0; d < N; d++) for (let j = 0; j < 2; j++) {
      const x = sag - j, y = ((sag + 1) & 2) === 0 ? N - 1 - d : d;
      if (!sabit[y]![x] && i < dizi.length * 8) { m[y]![x] = ((dizi[i >>> 3]! >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }
  const uygula = (mk: number) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!sabit[y]![x] && MASKE[mk]!(x, y)) m[y]![x] = !m[y]![x]; };
  // Desen seçimi yalnız okunma kolaylığını etkiler, kodun geçerliliğini değil: uzun tek renk şeritler ve 2×2 bloklar cezalandırılır.
  const ceza = () => {
    let c = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (x >= 4 && [1, 2, 3, 4].every((k) => m[y]![x - k] === m[y]![x])) c++;
      if (y >= 4 && [1, 2, 3, 4].every((k) => m[y - k]![x] === m[y]![x])) c++;
      if (x && y && m[y]![x] === m[y - 1]![x] && m[y]![x] === m[y]![x - 1] && m[y]![x] === m[y - 1]![x - 1]) c += 3;
    }
    return c;
  };
  let secilen = maske ?? 0;
  if (maske === undefined) { let en = Infinity; for (let k = 0; k < 8; k++) { uygula(k); bicim(k); const c = ceza(); if (c < en) { en = c; secilen = k; } uygula(k); } }
  uygula(secilen); bicim(secilen);
  return m;
}

/** 4 modül kenar boşluklu tek SVG yolu. */
export function karekodYolu(metin: string): { yol: string; kenar: number } {
  const m = karekod(metin);
  return { yol: m.flatMap((r, y) => r.map((v, x) => (v ? `M${x + 4},${y + 4}h1v1h-1z` : ""))).join(""), kenar: m.length + 8 };
}
