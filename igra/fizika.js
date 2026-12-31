// Fizika naleganja: vsak kos ima višinsko karto spodnje in zgornje ploskve, iz dveh kart se izračuna, kako globoko lahko sede.
// Enote: mm, v kartah mikrometri. Mreža 0,025 mm.
const PX = .025, NIC_LO = 32767, NIC_HI = -32767;

class Karta {
  constructor(i0, j0, w, h) { this.i0 = i0; this.j0 = j0; this.w = w; this.h = h; this.lo = new Int16Array(w * h).fill(NIC_LO); this.hi = new Int16Array(w * h).fill(NIC_HI); }
  // raster trikotnikov: [Float32Array položajev, matrika 4×4 (po stolpcih)]
  static izMrez(l) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const T = [];
    for (const [p, m, ix] of l) {
      const n = p.length / 3, q = new Float32Array(p.length);
      for (let i = 0; i < n; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13]; q[i * 3] = X; q[i * 3 + 1] = Y; q[i * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > d) d = Y; }
      T.push([q, ix]);
    }
    const i0 = Math.floor(a / PX) - 1, j0 = Math.floor(b / PX) - 1, K = new Karta(i0, j0, Math.ceil(c / PX) - i0 + 2, Math.ceil(d / PX) - j0 + 2);
    for (const [q, ix] of T) { const n = ix ? ix.length : q.length / 3; for (let i = 0; i < n; i += 3) { const u = ix ? ix[i] * 3 : i * 3, v = ix ? ix[i + 1] * 3 : i * 3 + 3, w = ix ? ix[i + 2] * 3 : i * 3 + 6; K.tri(q[u], q[u + 1], q[u + 2], q[v], q[v + 1], q[v + 2], q[w], q[w + 1], q[w + 2]); } }
    return K;
  }
  tri(x0, y0, z0, x1, y1, z1, x2, y2, z2) {
    const s = 1 / PX, ox = this.i0 + .5, oy = this.j0 + .5; x0 = x0 * s - ox; x1 = x1 * s - ox; x2 = x2 * s - ox; y0 = y0 * s - oy; y1 = y1 * s - oy; y2 = y2 * s - oy;
    const D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(D) < 1e-9) return; const w = this.w, lo = this.lo, hi = this.hi;
    const ja = Math.max(0, Math.ceil(Math.min(y0, y1, y2))), jb = Math.min(this.h - 1, Math.floor(Math.max(y0, y1, y2))), ia = Math.max(0, Math.ceil(Math.min(x0, x1, x2))), ib = Math.min(w - 1, Math.floor(Math.max(x0, x1, x2)));
    if (ib < ia || jb < ja) return; const bx = (y2 - y0) / D, by = -(x2 - x0) / D, cx = -(y1 - y0) / D, cy = (x1 - x0) / D, e = 1e-6;
    for (let j = ja; j <= jb; j++) { let u = (ia - x0) * bx + (j - y0) * by, v = (ia - x0) * cx + (j - y0) * cy, k = j * w + ia; for (let i = ia; i <= ib; i++, u += bx, v += cx, k++) if (u >= -e && v >= -e && u + v <= 1 + e) { const z = Math.round((z0 + (z1 - z0) * u + (z2 - z0) * v) * 1000); if (z < lo[k]) lo[k] = z; if (z > hi[k]) hi[k] = z; } }
  }
  // zloženka več kart; lega = {x, y, z, c, s, nx, ny} glede na skupni okvir (nx, ny: naklon v mm/mm)
  static zlozi(l) {
    if (l.length === 1 && l[0][1].nic && !l[0][1].z) return l[0][0];
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const E = l.map(([k, p]) => { if (p.nic) { a = Math.min(a, k.i0); b = Math.min(b, k.j0); c = Math.max(c, k.i0 + k.w); d = Math.max(d, k.j0 + k.h); return; } for (const [i, j] of [[0, 0], [k.w, 0], [0, k.h], [k.w, k.h]]) { const x = (k.i0 + i) * PX - p.ox, y = (k.j0 + j) * PX - p.oy, X = (p.c * x - p.s * y + p.ox + p.x) / PX, Y = (p.s * x + p.c * y + p.oy + p.y) / PX; a = Math.min(a, Math.floor(X)); c = Math.max(c, Math.ceil(X)); b = Math.min(b, Math.floor(Y)); d = Math.max(d, Math.ceil(Y)); } });
    const K = new Karta(a - 1, b - 1, c - a + 2, d - b + 2);
    for (const [k, p] of l) K.dodaj(k, p); return K;
  }
  dodaj(k, p) {
    const lo = this.lo, hi = this.hi;
    if (p.nic) { const z = Math.round((p.z || 0) * 1000); for (let j = 0; j < k.h; j++) { let a = j * k.w, b = (j + k.j0 - this.j0) * this.w + k.i0 - this.i0; for (let i = 0; i < k.w; i++, a++, b++) { if (k.hi[a] === NIC_HI) continue; if (k.lo[a] + z < lo[b]) lo[b] = k.lo[a] + z; if (k.hi[a] + z > hi[b]) hi[b] = k.hi[a] + z; } } return; }
    // obratna preslikava
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [i, j] of [[0, 0], [k.w, 0], [0, k.h], [k.w, k.h]]) { const x = (k.i0 + i) * PX - p.ox, y = (k.j0 + j) * PX - p.oy, X = (p.c * x - p.s * y + p.ox + p.x) / PX, Y = (p.s * x + p.c * y + p.oy + p.y) / PX; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y); }
    const ia = Math.max(0, Math.floor(a) - this.i0), ib = Math.min(this.w - 1, Math.ceil(c) - this.i0), ja = Math.max(0, Math.floor(b) - this.j0), jb = Math.min(this.h - 1, Math.ceil(d) - this.j0), dz = Math.round(p.z * 1000);
    for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) { const X = (i + this.i0 + .5) * PX - p.ox - p.x, Y = (j + this.j0 + .5) * PX - p.oy - p.y, x = p.c * X + p.s * Y + p.ox, y = -p.s * X + p.c * Y + p.oy, u = Math.floor(x / PX) - k.i0, v = Math.floor(y / PX) - k.j0; if (u < 0 || v < 0 || u >= k.w || v >= k.h) continue; const q = v * k.w + u; if (k.hi[q] === NIC_HI) continue; const t = dz + (p.nx || p.ny ? Math.round((p.nx * (x - p.ox) + p.ny * (y - p.oy)) * 1000) : 0), g = j * this.w + i; if (k.lo[q] + t < lo[g]) lo[g] = k.lo[q] + t; if (k.hi[q] + t > hi[g]) hi[g] = k.hi[q] + t; }
  }
  get obseg() { if (this._o) return this._o; let a = NIC_LO, b = NIC_HI, sx = 0, sy = 0, n = 0; for (let k = 0; k < this.lo.length; k++) if (this.hi[k] !== NIC_HI) { if (this.lo[k] < a) a = this.lo[k]; if (this.hi[k] > b) b = this.hi[k]; sx += k % this.w; sy += Math.floor(k / this.w); n++; } return this._o = { z0: a / 1000, z1: b / 1000, tx: (this.i0 + sx / n + .5) * PX, ty: (this.j0 + sy / n + .5) * PX, n }; }
  // vzorci spodnje ploskve, gledano s strani f (1: z gor, -1: z dol). Rob je zožen za eno piko: to je zračnost čepa v ležaju.
  vzorci(f) {
    this._v ||= {}; if (this._v[f]) return this._v[f]; const { w, h } = this, Z = f > 0 ? this.lo : this.hi, N = f > 0 ? NIC_LO : NIC_HI, x = [], y = [], z = [];
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i, v = Z[k]; if (v === N) continue; const a = Z[k - 1], b = Z[k + 1], c = Z[k - w], d = Z[k + w]; if (a === N || b === N || c === N || d === N) continue; const g = Math.abs(a - v) > 40 || Math.abs(b - v) > 40 || Math.abs(c - v) > 40 || Math.abs(d - v) > 40; let zz = f > 0 ? v : -v; if (g) { const m = f > 0 ? Math.max(v, a, b, c, d) : Math.min(v, a, b, c, d); zz = f > 0 ? m : -m; } else if (i % 2 || j % 2) { if (!((i + j) % 2) || w * h < 12000) ; else continue; if (w * h >= 12000 && (i % 2)) continue; } x.push((this.i0 + i + .5) * PX); y.push(f * (this.j0 + j + .5) * PX); z.push(zz / 1000); }
    if (x.length > 16000) { const s = Math.ceil(x.length / 16000), r = a => a.filter((_, i) => i % s === 0); return this._v[f] = { x: new Float32Array(r(x)), y: new Float32Array(r(y)), z: new Float32Array(r(z)), n: Math.ceil(x.length / s) }; }
    return this._v[f] = { x: new Float32Array(x), y: new Float32Array(y), z: new Float32Array(z), n: x.length };
  }
  // zgornja višina na mestu (x, y), gledano s strani f
  vrh(x, y, f = 1) { const i = Math.floor(x / PX) - this.i0, j = Math.floor(f * y / PX) - this.j0; if (i < 0 || j < 0 || i >= this.w || j >= this.h) return -1e3; const k = j * this.w + i; return f > 0 ? (this.hi[k] === NIC_HI ? -1e3 : this.hi[k] / 1000) : (this.lo[k] === NIC_LO ? -1e3 : -this.lo[k] / 1000); }
}

// Najnižja lega kosa z vzorci V nad sestavom A (gledanim s strani fA). Lega: premik x, y, zasuk (c, s) okrog (ox, oy).
// Vrne višino, pod katero kos ne more, in vzorec, ki se je dotaknil.
function dvig(V, A, fA, p, pod = -1e3) {
  const { x, y, z, n } = V, { i0, j0, w, h } = A, H = fA > 0 ? A.hi : A.lo, N = fA > 0 ? NIC_HI : NIC_LO, r = 1 / PX, sg = fA / 1000; let m = pod, mi = -1;
  for (let i = 0; i < n; i++) { const X = x[i] - p.ox, Y = y[i] - p.oy, a = Math.floor((p.c * X - p.s * Y + p.ox + p.x) * r) - i0, b = Math.floor(fA * (p.s * X + p.c * Y + p.oy + p.y) * r) - j0; if (a < 0 || b < 0 || a >= w || b >= h) continue; const v = H[b * w + a]; if (v === N) continue; const d = v * sg - z[i]; if (d > m) { m = d; mi = i; } }
  return [m, mi];
}
const lega = (x = 0, y = 0, fi = 0, ox = 0, oy = 0) => ({ x, y, z: 0, c: Math.cos(fi), s: Math.sin(fi), fi, ox, oy, nx: 0, ny: 0, nic: !x && !y && !fi });
// Mirna lega: kos se nasloni na prvi dotik in se prevesi do naslednjih, dokler ni težišče podprto.
function mirna(V, A, fA, p, tx, ty, mat) {
  const n = V.n, X = new Float32Array(n), Y = new Float32Array(n), G = new Float32Array(n); let h = -1e9;
  const { i0, j0, w, h: hh } = A || {}, H = A && (fA > 0 ? A.hi : A.lo), N = fA > 0 ? NIC_HI : NIC_LO, r = 1 / PX;
  for (let i = 0; i < n; i++) { const a = V.x[i] - p.ox, b = V.y[i] - p.oy, x = p.c * a - p.s * b + p.ox + p.x, y = p.s * a + p.c * b + p.oy + p.y; X[i] = x; Y[i] = y; let g = mat; if (A) { const u = Math.floor(x * r) - i0, v = Math.floor(fA * y * r) - j0; if (u >= 0 && v >= 0 && u < w && v < hh) { const q = H[v * w + u]; if (q !== N) g = Math.max(g, q * fA / 1000); } } G[i] = V.z[i] - g; if (-G[i] > h) h = -G[i]; }
  { const a = tx - p.ox, b = ty - p.oy; tx = p.c * a - p.s * b + p.ox + p.x; ty = p.s * a + p.c * b + p.oy + p.y; }
  let nx = 0, ny = 0; const st = []; const NAJ = .35; // naklon največ 19°
  for (let k = 0; k < 4; k++) {
    // dotiki
    let c = -1, bd = 1e9; for (let i = 0; i < n; i++) { const g = G[i] + h + nx * (X[i] - tx) + ny * (Y[i] - ty); if (g < .012) { const d = Math.hypot(X[i] - tx, Y[i] - ty); if (!st.some(q => Math.hypot(X[q] - X[i], Y[q] - Y[i]) < .25) && d < bd) { bd = d; c = i; } } }
    if (c >= 0) st.push(c); if (!st.length) break; let dx, dy, cx, cy;
    if (st.length === 1) { cx = X[st[0]]; cy = Y[st[0]]; dx = tx - cx; dy = ty - cy; const l = Math.hypot(dx, dy); if (l < .15) break; dx /= l; dy /= l; }
    else { const a = st[st.length - 2], b = st[st.length - 1]; if (st.length > 2 && vTrikotniku(tx, ty, st.slice(-3).map(i => [X[i], Y[i]]))) break; const ex = X[b] - X[a], ey = Y[b] - Y[a], l = Math.hypot(ex, ey) || 1; dx = -ey / l; dy = ex / l; cx = X[a]; cy = Y[a]; let t = (tx - cx) * dx + (ty - cy) * dy; if (t < 0) { dx = -dx; dy = -dy; t = -t; } if (t < .08) break; }
    let al = NAJ; for (let i = 0; i < n; i++) { const d = (X[i] - cx) * dx + (Y[i] - cy) * dy; if (d > .12) { const g = G[i] + h + nx * (X[i] - tx) + ny * (Y[i] - ty); const q = Math.max(0, g) / d; if (q < al) al = q; } } if (al < .0005) { if (st.length > 3) break; continue; }
    nx -= al * dx; ny -= al * dy; h -= al * ((tx - cx) * dx + (ty - cy) * dy); if (Math.hypot(nx, ny) >= NAJ) break;
  }
  return { h, nx, ny, tx, ty };
}
function vTrikotniku(x, y, [a, b, c]) { const s = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), u = s(a, b), v = s(b, c), w = s(c, a); return u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0; }
// Ali kos Q (karta) leži nad P: koliko pik Q je nad P, gledano s strani f (obe karti v istem okviru)
function nad(P, Q, f = 1, eps = 15) {
  const i0 = Math.max(P.i0, Q.i0), i1 = Math.min(P.i0 + P.w, Q.i0 + Q.w), j0 = Math.max(P.j0, Q.j0), j1 = Math.min(P.j0 + P.h, Q.j0 + Q.h); let n = 0;
  for (let j = j0; j < j1; j++) { let a = (j - P.j0) * P.w + i0 - P.i0, b = (j - Q.j0) * Q.w + i0 - Q.i0; for (let i = i0; i < i1; i++, a++, b++) { if (P.hi[a] === NIC_HI || Q.hi[b] === NIC_HI) continue; if (f > 0 ? Q.lo[b] > P.hi[a] - eps && Q.hi[b] > P.hi[a] : Q.hi[b] < P.lo[a] + eps && Q.lo[b] < P.lo[a]) n++; } }
  return n;
}
