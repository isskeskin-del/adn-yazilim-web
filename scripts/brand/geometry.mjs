// ADN Yazılım amblemi — geometrik harf çizimi (kaynak: bu dosya). Birim ızgara: büyük harf yüksekliği H=24.
export const H = 24;
const f = (n) => Number(n.toFixed(3));
const poly = (pts) => "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";

// A: düz tepeli şerit (chevron). İç boşluk bacaklara paralel. Çapraz çubuk yerine taban üstünde "kilit taşı" (vurgu rengi).
export function harfA(x0 = 0) {
  const W = 22, tepe = 6, ayak = 5.6;               // tepe genişliği, bacak yatay kalınlığı
  const tl = (W - tepe) / 2;                       // 8
  const egim = tl / H;                             // x / y
  const icY = H - (W / 2 - ayak) / egim;           // iç tepenin y'si
  const dis = [[0, H], [tl, 0], [tl + tepe, 0], [W, H]];
  const ic = [[W - ayak, H], [W / 2, icY], [ayak, H]];
  const govde = "M" + [...dis, ...ic].map(([x, y]) => `${f(x + x0)} ${f(y)}`).join("L") + "Z";
  // Çapraz çubuk: bacaklara değmeyen, vurgu renkli "sinyal çubuğu" (boşluk g). Bacak iç kenarlarından hesaplanır.
  const y1 = 15.2, y2 = 18.6, g = 1.3;
  const icSol = (y) => ayak + (H - y) * egim, icSag = (y) => W - ayak - (H - y) * egim;
  const tas = { d: poly([[icSol(y1) + g, y1], [icSag(y1) - g, y1], [icSag(y2) - g, y2], [icSol(y2) + g, y2]].map(([x, y]) => [x + x0, y])) };
  return { govde, tas, W };
}

// D: dikey gövde + yarım daire; iç boşluk eş kalınlıkta.
export function harfD(x0 = 0) {
  const s = 5, R = H / 2, c = 6;                   // gövde, dış yarıçap, düz kısım
  const r = R - s;
  const d = `M${x0} 0H${x0 + c}A${R} ${R} 0 0 1 ${x0 + c} ${H}H${x0}Z` +
            `M${x0 + s} ${s}V${H - s}H${x0 + c}A${r} ${r} 0 0 0 ${x0 + c} ${s}Z`;
  return { govde: d, W: c + R };
}

// N: iki gövde + çapraz.
export function harfN(x0 = 0) {
  const W = 18, s = 5, k = 6.4;
  const d = poly([[x0, 0], [x0 + s, 0], [x0 + s, H], [x0, H]]) +
            poly([[x0 + W - s, 0], [x0 + W, 0], [x0 + W, H], [x0 + W - s, H]]) +
            poly([[x0, 0], [x0 + k, 0], [x0 + W, H], [x0 + W - k, H]]);
  return { govde: d, W };
}

export const ARALIK = [2.4, 2.6];
export function monogram(x0 = 0) {
  const a = harfA(x0);
  const d = harfD(x0 + a.W + ARALIK[0]);
  const n = harfN(x0 + a.W + ARALIK[0] + d.W + ARALIK[1]);
  return { govde: a.govde + d.govde + n.govde, tas: a.tas, W: a.W + ARALIK[0] + d.W + ARALIK[1] + n.W };
}
