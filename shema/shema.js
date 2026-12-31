// 2D sheme načel delovanja (animacije iz prve različice) in opisi delov. Vse je zaprto v modul SHEMA.
const SHEMA = (() => {
// ===== risanje =====
// Risalna knjižnica: platno je vedno 400 × 300 enot, izhodišče je v sredini.
const P = Math.PI, TA = P * 2, G = P / 180;
let c, T = 0, LB = true, F = '', Z = 1, FS = 14;
const BR = '#e6b75a', ST = '#cfd7e6', DS = '#8893b3', CU = '#e98a52', RU = '#ff3b6e', BL = '#6f9bff',
  EN = '#ffe873', EL = '#8df3ff', BG = '#172c86', DK = '#0d1c5c', WH = '#ffffff', HOT = '#ff6a4d';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, x) => a + (b - a) * x;
const ez = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const cyc = p => (T % p) / p;
const sin = Math.sin, cos = Math.cos;
// skupna pot nihala v obe smeri: a = trenutni kot, s = vsota vseh premikov
const swing = (A, x) => { const n = Math.floor(x / P); return { a: -A * cos(x), s: 2 * A * n + A * (1 - cos(x - n * P)), d: n % 2 ? -1 : 1 }; };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function met(x, y, r, col) { const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, shade(col, .45)); g.addColorStop(.45, col); g.addColorStop(1, shade(col, -.35)); return g; }
function A(id) { c.globalAlpha = !id || !F || F === id ? 1 : .32; }
function pt(f, s, w) { if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w || 1; c.stroke(); } }
function circ(x, y, r, f, s, w) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TA); pt(f, s, w); }
function disc(x, y, r, col) { circ(x + 1.5, y + 2.5, r, 'rgba(4,10,50,.35)'); circ(x, y, r, met(x, y, r, col), shade(col, -.45), .7); }
function rr(x, y, w, h, r, f, s, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); pt(f, s, lw); }
function bar(x, y, w, h, col, r = 2) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(col, .4)); g.addColorStop(.4, col); g.addColorStop(1, shade(col, -.35)); rr(x, y, w, h, r, g, shade(col, -.5), .7); }
function vbar(x, y, w, h, col, r = 1) { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(col, -.2)); g.addColorStop(.35, shade(col, .5)); g.addColorStop(1, shade(col, -.4)); rr(x, y, w, h, r, g, shade(col, -.5), .7); }
function line(p, s, w = 1.5, dash) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.setLineDash(dash || []); c.lineCap = c.lineJoin = 'round'; pt(0, s, w); c.setLineDash([]); }
function poly(p, f, s, w) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.lineJoin = 'round'; pt(f, s, w); }
function arc(x, y, r, a, b, s, w) { c.beginPath(); c.arc(x, y, r, a, b); c.lineCap = 'butt'; pt(0, s, w); }
function txt(s, x, y, al = 'center', col = WH) {
  if (!LB) return; c.save(); c.globalAlpha = 1; const sm = col === DK; c.font = `${sm ? 700 : 500} ${sm ? 11 : FS / Z}px "Source Sans 3",sans-serif`; c.textAlign = al; c.textBaseline = 'middle';
  if (!sm) { const m = c.getTransform(), W = c.canvas.width, H = c.canvas.height, w = c.measureText(s).width * m.a, l = m.a * x + m.e - (al === 'center' ? w / 2 : al === 'right' ? w : 0), e = W * .012, t = m.d * y + m.f, h = FS / Z * m.d * .62; if (m.b === 0) { x += (cl(l, e, Math.max(e, W - e - w)) - l) / m.a; y += (cl(t, h, H - h) - t) / m.d; } }
  if (!sm) { c.lineWidth = 4 / Z; c.strokeStyle = 'rgba(16,31,102,.9)'; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); c.restore();
}
function tag(s, x, y, tx, ty, al) { if (!LB) return; c.save(); c.globalAlpha = 1; line([[x, y], [tx, ty]], 'rgba(255,255,255,.75)', 1 / Z * 1.2); circ(x, y, 2.4 / Z, WH); c.restore(); al = al || (tx < x ? 'right' : 'left'); const o = 5 / Z; txt(s, al === 'center' ? tx : tx + (al === 'right' ? -o : o), al === 'center' ? ty + (ty > y ? 1 : -1) * FS * .7 / Z : ty, al); }
function head(x, y, a, col, k = 6) { poly([[x, y], [x - k * cos(a - .45), y - k * sin(a - .45)], [x - k * cos(a + .45), y - k * sin(a + .45)]], col); }
function arrow(x1, y1, x2, y2, col = EN, w = 2) { line([[x1, y1], [x2, y2]], col, w); head(x2, y2, Math.atan2(y2 - y1, x2 - x1), col, 4 + w * 2.2); }
function turn(x, y, r, a, b, col = EN, w = 2) { c.beginPath(); c.arc(x, y, r, a, b, b < a); pt(0, col, w); const e = b > a ? 1 : -1; head(x + r * cos(b + e * .06), y + r * sin(b + e * .06), b + e * P / 2, col, 8); }
// zobnik: x, y, polmer, število zob, kot; o.sp = število krakov, o.saw = žagasti zobje
function gear(x, y, r, n, a, col = BR, o = {}) {
  const h = o.h || Math.min(r * .16, r * 3.4 / n), p = TA / n, q = new Path2D();
  for (let i = 0; i < n; i++) {
    const b = a + i * p, pts = o.saw ? [[r - h, -.95], [r + h * .5, 0], [r - h, .03]] : [[r - h, -.3], [r + h * .75, -.13], [r + h * .75, .13], [r - h, .3]];
    for (const [R, k] of pts) { const g = b + k * p; i || k !== pts[0][1] ? q.lineTo(x + R * cos(g), y + R * sin(g)) : q.moveTo(x + R * cos(g), y + R * sin(g)); }
  }
  q.closePath(); const sp = o.sp === undefined ? (r > 22 ? 5 : 0) : o.sp;
  if (sp) { const ro = r * .8 - h * .5, ri = r * .24; for (let i = 0; i < sp; i++) { const b = a + i * TA / sp, w = .13, w2 = .34; q.moveTo(x + ri * cos(b + w2), y + ri * sin(b + w2)); q.arc(x, y, ro, b + w, b + TA / sp - w); q.arc(x, y, ri, b + TA / sp - w2, b + w2, true); q.closePath(); } }
  c.save(); c.translate(1.5, 2.5); c.fillStyle = 'rgba(4,10,50,.33)'; c.fill(q, 'evenodd'); c.restore();
  c.fillStyle = met(x, y, r, col); c.fill(q, 'evenodd'); c.strokeStyle = shade(col, -.5); c.lineWidth = .5; c.stroke(q);
  if (!o.nohub) { circ(x, y, Math.max(1.6, r * .09), met(x, y, r * .1, ST), DS, .5); }
}
// kot drugega zobnika, da se zobje pravilno ujamejo (b = smer od prvega k drugemu)
const mesh = (a1, n1, n2, b) => b + P + P / n2 - (a1 - b) * n1 / n2;
const at = (x, y, d, deg) => [x + d * cos(deg * G), y + d * sin(deg * G)];
function screw(x, y, r, a = .6, col = BL) { disc(x, y, r, col); line([[x - r * .75 * cos(a), y - r * .75 * sin(a)], [x + r * .75 * cos(a), y + r * .75 * sin(a)]], DK, r * .28); }
function jewel(x, y, r) { disc(x, y, r * 1.35, BR); circ(x, y, r, met(x, y, r, RU)); circ(x, y, r * .36, DK); circ(x - r * .4, y - r * .45, r * .16, 'rgba(255,255,255,.8)'); }
function spiral(x, y, r0, r1, N, a, col, w, f) { c.beginPath(); const m = Math.ceil(N * 52); for (let i = 0; i <= m; i++) { const s = i / m, q = f ? f(s) : [r0 + (r1 - r0) * s, a + N * TA * s]; c.lineTo(x + q[0] * cos(q[1]), y + q[0] * sin(q[1])); } c.lineCap = 'round'; pt(0, col, w); }
const hair = (x, y, r0, r1, N, th, end = -P / 2, w = 1.3, col = BL) => spiral(x, y, 0, 0, N, 0, col, w, s => [r0 + (r1 - r0) * s - th * (r1 - r0) * .035 * sin(P * s), end - N * TA * (1 - s) + th * (1 - s)]);
function balW(x, y, r, a, col = BR) {
  circ(x + 2, y + 3, r, 0, 'rgba(4,10,50,.3)', r * .12); circ(x, y, r, 0, met(x, y, r, col), r * .13); circ(x, y, r * 1.065, 0, shade(col, -.45), .6); circ(x, y, r * .935, 0, shade(col, -.45), .6);
  for (let i = 0; i < 3; i++) { const b = a + i * TA / 3; line([[x, y], [x + r * .94 * cos(b), y + r * .94 * sin(b)]], shade(col, -.1), r * .07); }
  for (let i = 0; i < 6; i++) { const b = a + P / 6 + i * TA / 6; c.save(); c.translate(x + r * 1.09 * cos(b), y + r * 1.09 * sin(b)); c.rotate(b); rr(-r * .03, -r * .045, r * .08, r * .09, 1, shade(col, .3), shade(col, -.5), .5); c.restore(); }
  disc(x, y, r * .1, ST);
}
// gred od strani, črte kažejo vrtenje
function shaft(x, y, w, h, a, col = ST) { vbar(x - w / 2, y, w, h, col); for (let i = 0; i < 4; i++) { const b = a + i * P / 2; if (cos(b) > .1) line([[x + w * .47 * sin(b), y + 1.5], [x + w * .47 * sin(b), y + h - 1.5]], 'rgba(20,34,100,.45)', Math.min(2, w * .1)); } }
function sideGear(x, y, r, h, a, col = BR, n = 18) { const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, shade(col, -.3)); g.addColorStop(.35, shade(col, .4)); g.addColorStop(1, shade(col, -.4)); rr(x - r, y - h / 2, r * 2, h, 1, g, shade(col, -.5), .6); for (let i = 0; i < n; i++) { const b = a + i * TA / n; if (cos(b) > 0) line([[x + r * sin(b), y - h / 2], [x + r * sin(b), y + h / 2]], 'rgba(20,34,100,.55)', .9); } }
// pike, ki tečejo po lomljeni črti
function flow(p, col, n = 6, sp = .25, r = 2.6, sign = '') { const L = []; let tot = 0; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); L.push(l); tot += l; } for (let k = 0; k < n; k++) { let d = (((k / n + T * sp) % 1) + 1) % 1 * tot, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const u = cl(d / L[i]), x = mix(p[i][0], p[i + 1][0], u), y = mix(p[i][1], p[i + 1][1], u); circ(x, y, r, col); if (sign && r > 3) line([[x - r * .5, y], [x + r * .5, y]], DK, 1.1); if (sign === '+' && r > 3) line([[x, y - r * .5], [x, y + r * .5]], DK, 1.1); } }
function wave(x, y, w, h, f, col = EL, lw = 2) { c.beginPath(); for (let i = 0; i <= w; i += 1) { const v = f(i / w); c.lineTo(x + i, y - v * h); } c.lineJoin = 'round'; pt(0, col, lw); }
function coil(x, y, w, h, on = 0) { bar(x - w / 2 - 12, y - h * .22, w + 24, h * .44, DS); rr(x - w / 2, y - h / 2, w, h, 3, shade(CU, -.35)); const n = Math.round(w / 4); for (let i = 0; i < n; i++) { const q = x - w / 2 + 2 + i * (w - 4) / (n - 1); line([[q - 1, y - h / 2], [q + 1, y + h / 2]], on ? shade(CU, .35) : CU, 2); } for (const s of [-1, 1]) rr(x + s * w / 2 - 2, y - h / 2 - 3, 4, h + 6, 1, '#2b3f9e'); }
function mag(x, y, r, a, col1 = RU, col2 = BL) { circ(x + 1.5, y + 2.5, r, 'rgba(4,10,50,.35)'); for (const [s, k] of [[0, col1], [P, col2]]) { c.beginPath(); c.arc(x, y, r, a - P / 2 + s, a + P / 2 + s); c.closePath(); pt(met(x, y, r, k), DK, .6); } circ(x, y, r * .18, ST, DS, .6); if (LB && r > 14) { txt('N', x + r * .58 * cos(a), y + r * .58 * sin(a)); txt('S', x - r * .58 * cos(a), y - r * .58 * sin(a)); } }
function chip(x, y, w, h, s) { for (let i = 0; i < 5; i++) for (const k of [-1, 1]) { const q = x - w / 2 + w * (i + .5) / 5; rr(q - 1.5, k > 0 ? y + h / 2 : y - h / 2 - 5, 3, 5, 0, ST); } rr(x - w / 2, y - h / 2, w, h, 3, '#0a1238', '#5068c8', 1); circ(x - w / 2 + 6, y - h / 2 + 6, 1.8, '#5068c8'); if (s) txt(s, x, y); }
function can(x, y, w, h, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); line([[w / 2, -h * .2], [w / 2 + 10, -h * .2]], BR, 1.5); line([[w / 2, h * .2], [w / 2 + 10, h * .2]], BR, 1.5); bar(-w / 2, -h / 2, w, h, ST, h / 2.4); c.restore(); }
function rotorW(x, y, r, a, al = 1) { c.save(); c.globalAlpha *= al; c.translate(x, y); c.beginPath(); c.arc(0, 0, r, a, a + P); c.arc(0, 0, r * .78, a + P, a, true); c.closePath(); pt(met(0, 0, r, BR), shade(BR, -.5), 1); c.beginPath(); c.arc(0, 0, r * .78, a + .12, a + P - .12); c.arc(0, 0, r * .16, a + P - .7, a + .7, true); c.closePath(); pt(met(0, 0, r, ST), shade(ST, -.5), .8); disc(0, 0, r * .17, ST); c.restore(); screw(x, y, r * .08, a); }
const rotA = () => P * .0 + 1.5 * sin(T * 1.25) + .9 * sin(T * .47 + 1);
// švicarsko sidrno odmikalo z resnično geometrijo: 15 zob, 60° med kamnoma, 12° na udarec
function esc(x, y, rot, R, o) {
  const { f = .35, amp = 200, lf = R * .95, rb = R * 1.1, only } = o, k = R / 80, th = amp * G * sin(TA * f * T), n = Math.round(2 * f * T), s = n % 2 ? -1 : 1, la = .454;
  const u = cl((s * th + la) / (2 * la)), v = cl((s * th - la) / .22), W = (12 * (n - 1) + 9.3 * cl((u - .19) / .81) + 2.7 * v - 30) * G, ph = .0873 * s * (1 - 2 * u), d = R / cos(P / 6), rp = lf * .2, by = -d - lf - rp * .92;
  c.save(); c.translate(x, y); c.rotate(rot);
  const w = () => { const q = []; for (let i = 0; i < 15; i++) { const b = W + i * 24 * G - P / 2; for (const [r, e] of [[.76, -15], [.985, -4.5], [1, 0], [.76, -8]]) q.push([R * r * cos(b + e * G), R * r * sin(b + e * G)]); } c.save(); c.translate(1.5, 2.5); poly(q, 'rgba(4,10,50,.3)'); c.restore(); poly(q, met(0, 0, R, ST), shade(ST, -.5), .6); for (let i = 0; i < 4; i++) { const b = W + i * P / 2; c.beginPath(); c.arc(0, 0, R * .64, b + .16, b + P / 2 - .16); c.arc(0, 0, R * .2, b + P / 2 - .5, b + .5, true); c.closePath(); pt(BG, shade(ST, -.4), .5); } disc(0, 0, R * .08, BR); };
  const fk = () => {
    c.save(); c.translate(0, -d); c.rotate(ph);
    const pal = q => { const e = q * P / 6, X = (r, t) => [r * sin(e) + t * cos(e), -r * cos(e) + t * sin(e) + d]; return { st: [X(R + 2.5 * k, 0), X(R - 5 * k, 13 * k), X(R + 24 * k, 13 * k), X(R + 24 * k, 0)], m: X(R + 17 * k, 6.5 * k) }; };
    const a = pal(-1), b = pal(1); line([a.m, [-9 * k, -2 * k], [9 * k, -2 * k], b.m], shade(ST, -.5), 15 * k); line([a.m, [-9 * k, -2 * k], [9 * k, -2 * k], b.m], ST, 13 * k); line([[0, 0], [0, -lf * .86]], shade(ST, -.5), 9 * k); line([[0, 0], [0, -lf * .86]], ST, 7 * k);
    const g = rp * .34, H = lf; for (const q of [-1, 1]) poly([[0, -H * .8], [q * g, -H * .88], [q * g, -H], [q * rp * 1.05, -H - rp * .32], [q * rp * .95, -H * .9], [q * 3 * k, -H * .72]], met(0, -H, rp, ST), shade(ST, -.5), .5);
    for (const q of [a, b]) poly(q.st, met(q.m[0], q.m[1], 14 * k, RU), '#8d0b38', .7);
    jewel(0, 0, 5 * k); c.restore();
  };
  const ro = () => { disc(0, by, rp * 1.25, ST); circ(0, by, rp * .3, BR); c.beginPath(); const px = -rp * sin(th), py = by + rp * cos(th); c.ellipse(px, py, rp * .26, rp * .26, 0, 0, TA); pt(RU, '#8d0b38', .8); };
  const ba = () => { balW(0, by, rb, th); hair(0, by, rb * .13, rb * .62, 8, th, -P / 2, Math.max(.8, rb * .013)); };
  const m = { escw: w, fork: fk, roll: ro, bal: ba };
  if (only) m[only](); else for (const i in m) { if (i === 'bal' && o.nobal) continue; A(i); m[i](); } A();
  c.restore(); return { th, ph, u, s, d, by, W, n };
}
// ===== prizori-mehanski =====
// Prizori mehanskih delov. Vsak prizor bere čas T in poudarjeni del F.
const S = {};
const perl = (r) => { circ(3, 5, r, 'rgba(4,10,50,.4)'); circ(0, 0, r, met(0, 0, r, ST), DS, 1); c.save(); c.beginPath(); c.arc(0, 0, r - 2, 0, TA); c.clip(); for (let y = -r; y < r; y += 15) for (let x = -r; x < r; x += 15) circ(x + (y / 15 & 1) * 7, y, 9, 0, 'rgba(90,105,150,.28)', 1); c.restore(); };
S.plosca = () => {
  const q = cyc(9) * 9, H = [[0, -5, 9], [-62, -45, 12], [28, -62, 8], [66, -18, 8], [72, 30, 7], [48, 58, 7], [2, 82, 10]]; perl(138);
  circ(-62, -45, 46, 'rgba(60,75,130,.3)', DS, 1); circ(2, 82, 40, 'rgba(60,75,130,.3)', DS, 1);
  H.forEach((h, i) => { circ(h[0], h[1], h[2], DK); const a = ez(i * .55, i * .55 + .5, q); if (a > 0) { c.save(); c.globalAlpha = a; jewel(h[0], h[1] - (1 - a) * 40, h[2] * (1 + .6 * (1 - a)) * .8); c.restore(); } });
  const g = ez(4.6, 5.6, q) * (1 - ez(8.2, 8.9, q)); if (g > 0) { c.save(); c.globalAlpha = g * .8; const a = T * .5; gear(0, -5, 38, 60, a); gear(28, -62, 28, 48, -a * 2); gear(66, -18, 26, 48, a * 4); gear(-62, -45, 44, 72, -a * .4); c.restore(); }
  for (const d of [20, 140, 215, 320]) screw(...at(0, 0, 122, d), 6, d); tag('ležajni rubin', 28, -62, 100, -118); tag('izrez za nemirko', -20, 100, -100, 128);
};
S.rubin = () => {
  const a = T * 5, w = .6 * sin(T * 3); rr(-130, 20, 260, 90, 4, met(0, 60, 130, BR), shade(BR, -.5), 1);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 13, 34); c.lineTo(s * 26, 22); c.quadraticCurveTo(s * 50, 6, s * 74, 22); c.lineTo(s * 74, 92); c.lineTo(s * 40, 92); c.quadraticCurveTo(s * 13, 70, s * 13, 34); pt(met(s * 44, 56, 46, RU), '#8d0b38', 1); }
  rr(-26, 94, 52, 16, 0, DK); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 11, 80); c.quadraticCurveTo(s * 13, 46, s * (24 + w * 2), 26); c.lineTo(s * 13, 34); c.quadraticCurveTo(s * 14, 66, s * 30, 86); c.closePath(); pt('rgba(255,225,90,.9)'); }
  shaft(0, -20, 20, 106, a); shaft(0, -110, 52, 92, a); turn(0, -122, 34, 2.6, .5);
  tag('jeklen čep', 5, 0, 95, -22); tag('sintetični rubin', 52, 50, 95, 128); tag('olje drži kapilarnost', -14, 60, -60, 130, 'center'); tag('medenina', -110, 40, -120, -5, 'center');
};
S.mosticek = () => {
  const q = cyc(7) * 7, d = (1 - ez(.4, 2, q) + ez(6.3, 6.9, q)) * 62, sc = 1 - ez(2, 3.6, q) + ez(5.8, 6.3, q), on = ez(3.6, 4.2, q) - ez(5.6, 5.9, q), a = T * on * 2;
  bar(-165, 74, 330, 34, ST); [[-75, 48, 40], [0, 20, 52], [78, 40, 34]].forEach(([x, y, r], i) => { shaft(x, -36, 8, 122, a * (i % 2 ? -1 : 1)); sideGear(x, y, r, 8, a * (i % 2 ? -1 : 1), BR, 30); jewel(x, 84, 5); });
  bar(-150, -58 - d, 300, 26, ST); for (const x of [-140, 140]) bar(x - 14, -32 - d, 28, 106, ST); [-75, 0, 78].forEach(x => jewel(x, -45 - d, 5));
  for (const x of [-140, 140]) { const y = -70 - d - sc * 36; vbar(x - 4, y + 8, 8, 34, BL); bar(x - 11, y, 22, 9, BL); if (sc > .05 && sc < .95) line([[x + 9 * sin(T * 12), y], [x + 9 * sin(T * 12), y + 8]], DK, 2); }
  tag('mostiček', 40, -50 - d, 80, -118); tag('vijak', -140, -66 - d - sc * 36, -100, -128); tag('osnovna plošča', 0, 95, 0, 130, 'center');
};
// navijalni in nastavitveni mehanizem
S.navoj = () => {
  const q = cyc(9) * 9, s = ez(3.6, 4.4, q) - ez(8.2, 8.8, q), w = T * 2.2, dx = -s * 21, cx = s * 13, a = w * (1 - s) ;
  A('jarem'); line([[66, 104], [20, 92], [-6 + dx, 52], [-3 + dx, 14]], shade(ST, -.5), 11); line([[66, 104], [20, 92], [-6 + dx, 52], [-3 + dx, 14]], ST, 8); screw(66, 104, 7);
  A('vzvod'); const lv = [[106 + cx, 4], [96 + cx * .4, 48], [44 - s * 10, 78 - s * 0]]; line(lv, shade(BR, -.5), 13); line(lv, BR, 10); screw(94, 50, 7);
  A('kronsko'); gear(32, -72, 56, 34, -T * 1.0 * (s < .5 ? 1 : 0), ST, { sp: 0 }); circ(32, -72, 20, 0, DS, 1); screw(32, -72, 10);
  A('prenos'); gear(-106, 0, 38, 24, s > .9 ? T * 1.2 : 0, BR);
  A('gred'); shaft(8, 0, 1, 1, 0); bar(-60 + cx, -5, 220, 10, ST, 1); bar(98 + cx, -3, 9, 6, DS, 0); for (let i = 0; i < 2; i++) { const y = 5 * sin(w + i * P / 2); line([[-58 + cx, y], [95 + cx, y]], 'rgba(20,34,100,.35)', 1); }
  A('krona'); bar(150 + cx, -30, 32, 60, BR, 5); for (let i = 0; i < 9; i++) { const b = w + i * P / 9 * 2; if (cos(b) > 0) line([[154 + cx, 29 * sin(b)], [178 + cx, 29 * sin(b)]], shade(BR, -.5), 2); }
  A('navijalni'); const teeth = (x, h, a, col, l, r) => { bar(x, -h, l, h * 2, col, 1); for (let i = 0; i < 12; i++) { const b = a + i * TA / 12; if (cos(b) > 0) line([[x + 1, h * sin(b)], [x + l - 1, h * sin(b)]], DK, 1.3); } if (r) for (let i = 0; i < 5; i++) { const y = -h + 3 + ((i * h * .4 + (a * 6 % (h * .4)) + h * .4) % (h * 2 - 6)); poly([[x + (r > 0 ? l : 0), y], [x + (r > 0 ? l + 5 : -5), y + 2], [x + (r > 0 ? l : 0), y + 6]], col); } };
  teeth(24, 17, s < .5 ? w : 0, ST, 24, -1);
  A('drsni'); bar(-16 + dx, -10, 24, 20, DS, 1); teeth(4 + dx, 15, w, BR, 12, 1); teeth(-28 + dx, 15, w, BR, 12, -1); A();
  const n = s < .5; txt(n ? 'krona noter: navijanje' : 'krona zunaj: nastavljanje kazalcev', -20, 134, 'center', EN);
  if (n) turn(32, -72, 34, .4, -2.4); else turn(-106, 0, 22, -2.6, .6);
  if (!F || F == 'navijalni') tag('navijalni zobnik', 36, 12, 48, 36, 'center'); if (!F || F == 'drsni') tag('drsni zobnik', -12 + dx, -12, -60, -52); if (F == 'kronsko' || !F) tag('kronsko kolo', 60, -100, 108, -120); if (F == 'gred' || F == 'krona') tag(F == 'krona' ? 'krona' : 'navijalna gred', F == 'krona' ? 165 + cx : 75 + cx, F == 'krona' ? -28 : -4, 130, -62, 'center'); if (F == 'vzvod') tag('vzvod nastavitve', 96, 46, 128, 80); if (F == 'jarem') tag('jarem', 20, 92, -40, 108); if (F == 'prenos') tag('prenosno kolo', -106, -36, -120, -70, 'center');
};
S.zapora = () => {
  const q = cyc(4) * 4, win = 3, n = 30, st = TA / n, k = Math.floor(T / 4) * 9, pr = q < win ? q / win * 9.25 : 9.25 - .25 * ez(3, 3.12, q), a = (k + pr) * st, fr = pr - Math.floor(pr);
  A('kronsko'); gear(98, -54, 48, 18, mesh(-a, 30, 18, 0) , ST, { sp: 0 }); screw(98, -54, 11);
  A('zaporno'); gear(-32, 10, 82, n, -a + .02, ST, { sp: 0, saw: 0 }); circ(-32, 10, 56, 0, DS, 1); rr(-44, -2, 24, 24, 2, BR, shade(BR, -.5), 1); screw(-32, 10, 9, -a);
  const lift = q < win ? 9 * Math.pow(Math.abs(sin(P * (pr))), .8) : 0; A('zaskocka');
  c.save(); c.translate(64, 108); c.rotate(.768 + lift * .012); poly([[-8, -12], [-46, -30], [-60, -40], [-55, -22], [-14, 12], [8, 10], [12, -4]], met(-20, 0, 40, BR), shade(BR, -.5), 1); screw(0, 0, 8); c.restore();
  const v = lift * .4; c.beginPath(); c.moveTo(150, 60); c.bezierCurveTo(150, 120, 112, 104, 63 + v, 70); pt(0, BL, 3); circ(150, 58, 5, BL); A();
  if (q < win) turn(-32, 10, 40, 0, -2.2); txt(q < win ? 'navijanje: zaskočka preskakuje zobe' : 'mirovanje: zaskočka drži napeto vzmet', 0, -132, 'center', EN);
  tag('zaporno kolo', -90, 60, -120, 118, 'center'); tag('zaskočka', 58, 90, 0, 128, 'center'); tag('vzmet zaskočke', 138, 90, 140, 130, 'center');
};
const zmet = (R, r0, w, a, end, N, col = BL, lw = 2.6) => spiral(0, 0, 0, 0, N, 0, col, lw, s => { const wo = r0 + (R * .74 - r0) * s, un = s < .08 ? mix(r0, R * .72, s / .08) : mix(R * .72, R, (s - .08) / .92); return [mix(un, w > .02 && s > .94 ? mix(wo, R, (s - .94) / .06) : wo, w), end - N * TA * (1 - s)]; });
S.vzmet = () => {
  const q = cyc(12) * 12, slip = F == 'uzda', w = q < 5 ? ez(0, slip ? 3 : 5, q) : slip && q < 7 ? 1 : 1 - ez(slip ? 7 : 5.6, 11.8, q), N = mix(5.5, 12, w), R = 118;
  circ(3, 5, 134, 'rgba(4,10,50,.4)'); gear(0, 0, 134, 90, 0, BR, { sp: 0, nohub: 1 }); circ(0, 0, 122, DK, shade(BR, -.5), 1);
  let end = .4; if (slip) { for (let i = 0; i < 8; i++) circ(...at(0, 0, 122, i * 45), 5, BR); const m = q > 3 && q < 7 ? (q - 3) / 1 : 0, n = Math.floor(m); end = -.02 + (n + ez(.6, 1, m - n)) * P / 4 * (q < 7 ? 1 : 0); }
  zmet(R, 16, w, 0, end, N); if (slip) { arc(0, 0, R + 1, end - .1, end + .75, RU, 6); } else circ(R * cos(end), R * sin(end), 5, RU);
  const ia = end - N * TA; disc(0, 0, 17, ST); c.save(); c.rotate(ia); rr(-7, -7, 14, 14, 1, DS); poly([[14, -4], [22, 0], [14, 4]], ST); c.restore();
  txt(slip && q > 3 && q < 7 ? 'polno navita: uzda zdrsi po steni' : q < 5 ? 'navijanje' : 'odvijanje poganja uro', 0, 0 - 88 * 0 + 144, 'center', EN); tag(slip ? 'drsna uzda' : 'zunanji konec, pripet v boben', (R + 1) * cos(end + .2), (R + 1) * sin(end + .2), slip ? 150 : 90, slip ? 110 : 118); rr(-196, 60 - 140, 12, 160, 3, 'rgba(255,255,255,.15)'); rr(-196, 80 - 160 * w, 12, 160 * w, 3, EN); txt('navoj', -190, 96);
};
S.boben = () => {
  const q = cyc(9) * 9, o = (1 - ez(.5, 3.4, q) + ez(8.2, 8.9, q)), on = ez(3.6, 4.4, q) * (1 - ez(7.8, 8.2, q)), a = on * T * .8, y = i => i * 46 * o;
  const Y = 20; c.save(); bar(-110, Y - 26 + y(1.1), 220, 58, BR); sideGear(0, Y + 34 + y(1.1), 124, 14, a, BR, 60); if (o > .03) rr(-100, Y - 24 + y(1.1), 200, 14, 2, DK); c.restore();
  if (o > .03) { for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { bar(s * (24 + i * 7) - 2, Y - 20 + y(0), 4, 44, BL, 1); } shaft(0, Y - 60 + y(-1.05), 14, 96, a); bar(-15, Y - 30 + y(-1.05), 30, 34, ST); circ(17, Y - 12 + y(-1.05), 3.5, RU); }
  else { shaft(0, Y - 62, 14, 40, 0); shaft(0, Y + 40, 14, 30, 0); }
  bar(-104, Y - 36 + y(-1.9), 208, 10, BR); if (on > .5) turn(0, Y - 70, 40, 2.6, .5);
  tag('pokrov', 90, Y - 32 + y(-1.9), 118, -110); tag('os bobna s kaveljčkom', 5, Y - 45 + y(-1.05), -70, -128, 'center'); tag('boben z zobmi', -110, Y + 34 + y(1.1), -120, 128, 'center'); if (o > .5) tag('glavna vzmet', 84, Y + y(0), 120, 6);
};
S.osbobna = () => {
  const q = cyc(5), a = -q * TA; circ(0, 0, 140, DK); for (let i = 0; i < 6; i++) { const e = a; spiral(0, 0, 0, 0, 1, 0, BL, 5, s => [52 + (i + s) * 14 * (1 - .22 * q), e + s * TA]); }
  c.beginPath(); c.arc(0, 0, 50, a - .9, a + .02); pt(0, BL, 6); disc(0, 0, 44, ST); c.save(); c.rotate(a); poly([[40, -12], [58, -2], [42, 8]], ST, DS, 1); rr(-17, -17, 34, 34, 2, DS, DK, 1); c.restore(); turn(0, 0, 28, .3, -2.3);
  tag('kaveljček v očesu vzmeti', 52 * cos(a), 52 * sin(a), 60, -132, 'center'); tag('štirikotnik za zaporno kolo', 8, 10, 40, 134, 'center');
};
// kolesje: resnična števila zob, čas pospešen (sekundno kolo 1 obrat na 6 s)
function train(m, C, o = {}) {
  const w = T * TA / 6, d1 = -35, d2 = 35, d3 = o.d3 === undefined ? -40 : o.d3, db = 205, [cx, cy] = C;
  const t = at(cx, cy, 45 * m, o.d1 ?? d1), f = at(...t, 42.5 * m, o.d2 ?? d2), e = at(...f, 44 * m, d3), b = at(cx, cy, 54 * m, o.db ?? db);
  return { b, t, f, e, ang: { b: w / 480, c: -w / 60 * -1, t: -w / 7.5, f: w, e: -w * 10 } , m };
}
S.kolesje = () => {
  const m = 1.6, k = train(m, [-45, 12]), g = k.ang, [cx, cy] = [-45, 12];
  A('boben'); gear(...k.b, 48 * m, 96, -g.b); A('minutno'); gear(cx, cy, 40 * m, 80, g.c); A(F == 'boben' ? 'boben' : 'minutno'); gear(cx, cy, 6 * m, 12, g.c, ST);
  A('sekundno'); gear(...k.f, 40 * m, 80, g.f); A('tretje'); gear(...k.t, 37.5 * m, 75, g.t); gear(...k.t, 5 * m, 10, g.t, ST); A('sekundno'); gear(...k.f, 5 * m, 10, g.f, ST);
  A('escw'); const W = Math.floor(T * 5) / 5 * TA / 6 * -10; c.save(); for (let i = 0; i < 15; i++) { } gear(...k.e, 26, 15, -T * TA / 6 * 10, ST, { saw: 1, h: 7, sp: 4 }); gear(...k.e, 4 * m, 8, g.e, BR, { sp: 0 }); c.restore(); A();
  if (!F || F == 'boben') tag('boben · 96 zob', k.b[0], k.b[1] + 40, -140, 90, 'center'); if (!F || F == 'minutno') tag('minutno kolo · 80 zob', cx, cy + 50, -30, 112, 'center'); if (!F || F == 'tretje') tag('tretje kolo · 75 zob', k.t[0] - 10, k.t[1] - 48, -20, -126, 'center'); if (!F || F == 'sekundno') tag('sekundno kolo · 80 zob', k.f[0] + 10, k.f[1] + 54, 100, 110, 'center'); if (!F || F == 'escw') tag('sidrno kolo', k.e[0], k.e[1] - 20, 130, -98, 'center');
};
S.odmik = () => esc(0, 84, 0, 62, { f: .3, lf: 64, rb: 62 });
S.sidrnokolo = () => { const e = esc(0, 40, 0, 104, { f: .4, amp: 130, lf: 90, nobal: 1 }); tag('zob potisne kamen', -52, -50, -110, -110); txt('12° na udarec', 0, 134, 'center', EN); };
S.kamni = () => { c.save(); const k = 1.9; Z *= k; c.scale(k, k); esc(0, 92, 0, 80, { f: .22, amp: 60, lf: 90, nobal: 1 }); tag('vstopni kamen', -46, 12, -62, -28, 'center'); tag('izstopni kamen', 50, 12, 62, -28, 'center'); Z /= k; c.restore(); const n = Math.round(.44 * T), u = (T * .44 - n) * 2; txt(Math.abs(u) > .3 ? 'zapora: zob sloni na kamnu' : 'impulz: zob drsi po poševnini', 0, 134, 'center', EN); };
S.valjcek = () => { c.save(); const k = 1.9; Z *= k; c.scale(k, k); esc(0, 118, 0, 62, { f: .22, amp: 75, lf: 74, nobal: 1, rb: 60 }); Z /= k; c.restore(); tag('impulzni kamen', 0, -50, 100, -100); tag('vilice sidra', -14, 10, -100, 40); };
S.nemirka = () => { const th = 280 * G * sin(TA * .32 * T); balW(0, 0, 118, th); hair(0, 0, 12, 62, 8, th, -P / 2, 1.8); disc(0, 0, 11, ST); arc(0, 0, 140, -P / 2, -P / 2 + th, EN, 4); txt(`${Math.round(Math.abs(th / G))}°`, 0, 84, 'center', EN); tag('uravnalni vijak', 118 * cos(P / 6 + th), 118 * sin(P / 6 + th), 150, 118, 'center'); };
S.lasasta = () => { const th = 260 * G * sin(TA * .32 * T); rr(-9, -142, 18, 24, 3, met(0, -130, 14, BR), shade(BR, -.5), 1); hair(0, 0, 18, 120, 10, th, -P / 2, 2.6); disc(0, 0, 19, BR); line([[0, 0], [17 * cos(th), 17 * sin(th)]], DK, 3); txt(th > 0 ? 'vzmet se razpira' : 'vzmet se krči', 0, 138, 'center', EN); tag('držalo (piton)', 8, -132, 60, -128); tag('zunanji konec miruje', 30, -114, 110, -92, 'left'); tag('stročnica', 14, 8, 146, 60); };
S.regulator = () => { const k = sin(T * .7), r = k * .42 - P / 2 + .75, th = 1.4 * sin(TA * .8 * T); hair(0, 10, 12, 96, 7, th, -P / 2, 2); arc(0, 10, 96, -P / 2, r, 'rgba(255,255,255,.35)', 5); const X = q => [q * cos(r), 10 + q * sin(r)]; line([X(24), X(128)], shade(ST, -.5), 12); line([X(24), X(128)], ST, 9); disc(0, 10, 24, ST); circ(0, 10, 14, RU, '#8d0b38', 1); for (const q of [90, 102]) circ(...X(q), 3.4, EN, DK, .8); rr(-8, -96, 16, 16, 2, BR, DK, .8); arc(0, 10, 142, -P / 2 + .2, -P / 2 + 1.3, 'rgba(255,255,255,.6)', 1.5); for (let i = 0; i < 9; i++) { const b = -P / 2 + .2 + i * .1375; line([[138 * cos(b), 10 + 138 * sin(b)], [146 * cos(b), 10 + 146 * sin(b)]], WH, 1.2); } txt(`${k > 0 ? '+' : '−'}${Math.abs(k * 30).toFixed(0)} s na dan`, -120, 100, 'center', EN); txt(k > 0 ? 'krajša vzmet, ura prehiteva' : 'daljša vzmet, ura zaostaja', 0, 136, 'center'); tag('zatiča regulatorja', ...X(102), 150, 40, 'center'); tag('držalo (piton)', -6, -90, -90, -120); };
S.udar = () => {
  const q = cyc(3.4) * 3.4, b = q < 1 ? 0 : Math.exp(-(q - 1) * 3) * sin((q - 1) * 16) * 16, y = Math.min(b, 18), x = b * .5, wd = q > 1 && q < 1.3;
  bar(-120, 40, 240, 70, BR); poly([[-62, 40], [62, 40], [40, 96], [-40, 96]], DK); c.save(); c.translate(x, y * .8);
  poly([[-58, 44], [58, 44], [38, 88], [-38, 88]], met(0, 66, 50, ST), DS, 1); poly([[-32, 72], [32, 72], [28, 88], [-28, 88]], RU, '#8d0b38', 1); rr(-34, 48, 68, 16, 3, RU, '#8d0b38', 1); rr(-26, 64, 52, 8, 0, 'rgba(255,225,90,.9)');
  c.restore(); const L = [[-104, 40], [-70, 30 + y * .3], [-36, 46 + y * .8], [0, 34 + y * .8], [36, 46 + y * .8], [70, 30 + y * .3], [104, 40]]; line(L, DK, 7); line(L, EN, 4.5);
  c.save(); c.scale(1, -1); c.restore(); c.save(); c.translate(x, y * .8); vbar(-4, 66, 8, 44, ST); vbar(-12, 108, 24, 34, ST); c.restore(); if (wd) { arrow(-150, -100, -150, -40, RU, 5); txt('udarec', -150, -116, 'center', RU); }
  tag('lira (vzmet)', 60, 32 + y * .4, 110, -20); tag('pokrivni kamen', x - 20, 54 + y * .8, -80, -40, 'center'); tag('kamen z luknjo', x + 24, 80 + y * .8, 150, 128, 'center'); tag('os nemirke', x, 130 + y * .5, -60, 134); txt('vzmet popusti, čep ostane cel', 0, -128, 'center', EN);
};
S.minutnacev = () => {
  const q = cyc(8) * 8, set = q > 4, a = T * .5, b = set ? T * 5 : a; bar(-150, 60, 300, 26, ST); sideGear(0, 104, 120, 12, a, BR, 60); shaft(0, -110, 16, 220, a); 
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -70); c.lineTo(s * 22, -70); c.lineTo(s * 22, 18); c.lineTo(s * 9, 18); c.lineTo(s * 9, -10); c.lineTo(s * 13, -20); c.lineTo(s * 9, -30); c.closePath(); pt(met(s * 15, -30, 40, BR), shade(BR, -.5), 1); circ(s * 9, -30, 3 + (set ? sin(T * 30) : 0), set ? HOT : EN); }
  sideGear(0, 30, 34, 26, b, BR, 14); rr(-3, -92, 116, 6, 2, BL); turn(0, -124, 30, 2.6, .5, EN); if (set) turn(0, 30, 52, 2.5, .6, HOT, 3);
  txt(set ? 'nastavljanje: cev zdrsi, kolesje miruje' : 'običajen tek: trenje vrti cev z osjo', 0, 136, 'center', EN); tag('minutna cev', 20, -40, 80, -50); tag('torni stik', -10, -30, -90, -40); tag('minutno kolo', -100, 104, -140, 24, 'center'); tag('minutni kazalec', 90, -90, 110, -122, 'center');
};
S.kazalcno = () => {
  const w = T * .9, C = [-58, 6], M = [38, 6], am = w, ax = mesh(am, 12, 36, 0), ah = mesh(ax, 10, 40, P); gear(...C, 76.8, 40, ah, BR); gear(...M, 72, 36, ax, ST); gear(...M, 19.2, 10, ax, BR, { sp: 0 }); gear(...C, 24, 12, am, ST, { sp: 0 });
  const hd = (a, l, wd, col) => line([C, at(...C, l, a / G - 90)], col, wd); hd(w / 12, 62, 8, BL); hd(w, 108, 5, WH); disc(...C, 8, BR);
  tag('minutna cev · 12', C[0] - 12, C[1] + 18, -120, 120, 'center'); tag('vmesno kolo · 36 in 10', M[0] + 40, M[1] + 40, 110, 104, 'center'); tag('urno kolo · 40', C[0] - 50, C[1] - 50, -130, -104, 'center'); txt('36/12 × 40/10 = 12', 90, -118, 'center', EN);
};
function dial(r, k) { circ(3, 5, r, 'rgba(4,10,50,.4)'); circ(0, 0, r, met(0, 0, r * 1.6, k || '#f3f5fb'), DS, 1); for (let i = 0; i < 60; i++) { const b = i * 6 * G, h = i % 5 == 0; line([[r * (h ? .8 : .91) * sin(b), -r * (h ? .8 : .91) * cos(b)], [r * .95 * sin(b), -r * .95 * cos(b)]], DK, h ? r * .034 : r * .01); } }
function hands(r, h, m, s, sc = RU) { const q = (a, l, w, col, t = .12) => { const X = [[-t * l, -w], [l * .85, -w * .7], [l, 0], [l * .85, w * .7], [-t * l, w]].map(([d, e]) => [d * sin(a) + e * cos(a), -d * cos(a) + e * sin(a)]); c.save(); c.translate(1.5, 3); poly(X, 'rgba(4,10,50,.3)'); c.restore(); poly(X, col, shade(col, -.4), .4); }; q(h, r * .55, r * .04, '#2b49c9'); q(m, r * .84, r * .03, '#2b49c9'); if (s !== null) { q(s, r * .88, r * .008, sc, .25); circ(0, 0, r * .045, sc); } circ(0, 0, r * .02, ST); }
const sec = k => k == 'tik' ? (Math.floor(T) + ez(0, .1, T % 1)) * 6 * G : k == 'drsi' ? T * 6 * G : Math.floor(T * 8) / 8 * 6 * G;
S.kazalci = () => { const q = cyc(10) * 10, k = F || 'meh', s = sec(k), t = 10 * 3600 + 9 * 60 + T; dial(136); const d = i => 1 - ez(i * .6, i * .6 + .6, q), H = [t / 43200 * TA, t / 3600 * TA, s]; [[0, 1, 0], [1, 0, 0], [2, 0, 1]].forEach(([i]) => { }); c.save(); hands(136, H[0], H[1], s); c.restore(); txt({ meh: '8 majhnih korakov na sekundo', tik: '1 skok na sekundo', drsi: 'zvezno drsenje brez korakov' }[k] || '', 0, 62, 'center', EN); };
S.pritiskkaz = () => { const q = cyc(7) * 7, y = i => -70 * (1 - ez(i * 1.2 + .3, i * 1.2 + 1.2, q) + ez(6.4, 6.9, q)); bar(-160, 70, 320, 10, '#f3f5fb'); vbar(-24, 30, 48, 90, BR); vbar(-15, 0, 30, 120, ST); vbar(-5, -34, 10, 154, DS); const h = (Y, l, w, H, col) => { bar(-l * .2, Y, l, 7, col); vbar(-w, Y - 3, w * 2, H, col); }; h(38 + y(0) , 100, 26, 16, BL); h(6 + y(1) * 1.1, 145, 17, 16, BL); h(-30 + y(2) * .9, 165, 7, 16, RU); tag('urni', 70, 41 + y(0), 120, 44); tag('minutni', 100, 9 + y(1) * 1.1, 145, 6); tag('sekundni', 110, -27 + y(2) * .9, 140, -50); tag('številčnica', -120, 74, -130, 110, 'center'); txt('med kazalci mora ostati zračnost', 0, 136, 'center', EN); };
S.datum = () => {
  const q = cyc(4), day = Math.floor(T / 4), a0 = ez(.4, .56, q) * .7 + ez(.56, .6, q) * .3, st = TA / 31, a = -(day + a0) * st; c.save(); c.translate(-20, 0); circ(3, 5, 138, 'rgba(4,10,50,.4)');
  c.beginPath(); c.arc(0, 0, 138, 0, TA); c.arc(0, 0, 100, 0, TA, true); pt('#f3f5fb', DS, 1); for (let i = 0; i < 31; i++) { const b = a + i * st, g = b; c.save(); c.rotate(g); poly([[100, -4], [92, 0], [100, 4]], '#f3f5fb', DS, .5); c.translate(119, 0); c.fillStyle = DK; c.font = '600 15px Jost,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((i % 31) + 1, 0, 1); c.restore(); }
  const w = (q - .5) * TA + .1; gear(-52, 0, 40, 40, P + 0 * w, BR); c.save(); c.translate(-52, 0); c.rotate(P - .0 - w); poly([[0, -6], [43, -3], [48, 0], [43, 3], [0, 6]], RU, '#8d0b38', 1); c.restore(); disc(-52, 0, 8, ST);
  const j = Math.abs(sin(P * a0)) * 6; line([[50, 70], [66 - j * .5, 40], [90 - j, 9 + 0]], EN, 4); screw(50, 70, 7); rr(98, -15, 42, 30, 3, 0, RU, 3); c.restore(); tag('prst, 1 obrat na dan', -70, 18, -34, 56, 'center'); tag('skočna vzmet', 44, 44, 20, -40, 'center'); tag('okence', 120, -14, 160, -60, 'center'); txt(q > .4 && q < .62 ? 'polnoč: preskok' : '', -20, -70, 'center', EN);
};
S.ohisje = () => {
  const q = cyc(9) * 9, o = 1 - ez(.6, 3.4, q) + ez(8, 8.8, q), y = (i) => i * mix(9, 42, o), I = (id, i, fn, s, al) => { A(id); fn(y(i)); A(); };
  I('kristal', -3, Y => { c.beginPath(); c.ellipse(0, Y - 3, 92, 11, 0, 0, TA); pt('rgba(170,225,255,.55)', WH, 1.2); line([[-60, Y - 7], [-20, Y - 11]], WH, 2); }); 
  c.save(); c.globalCompositeOperation = 'destination-over'; 
  I('tesnilo', 3, Y => { c.beginPath(); c.ellipse(0, Y, 84, 10, 0, 0, TA); pt(0, RU, 5); }); I('pokrov', 3.3, Y => bar(-100, Y + 6, 200, 14, ST, 5)); c.restore();
  I('ohisje', 0, Y => { for (const s of [-1, 1]) poly([[s * 98, Y - 26], [s * 122, Y - 20], [s * 150, Y + 26], [s * 128, Y + 30], [s * 114, Y + 24], [s * 98, Y + 24]], met(s * 120, Y, 40, ST), shade(ST, -.5), 1); bar(152, Y - 11, 22, 22, BR, 3); bar(122, Y - 3, 30, 6, DS, 0); });
  I('stevilcnica', -1, Y => { bar(-86, Y - 3, 172, 6, '#f3f5fb', 1); for (const s of [-1, 1]) vbar(s * 60 - 2, Y + 3, 4, 14, BR); }); I('mehanizem', .7, Y => { bar(-80, Y - 10, 160, 22, BR); for (let i = 0; i < 6; i++) sideGear(-60 + i * 24, Y, 9, 7, T * (i % 2 ? 1 : -1), ST, 10); });
  if (o > .5) { tag('steklo', -80, y(-3), -130, y(-3)); tag('številčnica', -84, y(-1), -128, y(-1) - 12); tag('mehanizem', -76, y(.7), -146, y(.7) + 42, 'center'); tag('tesnilo', 82, y(3), 130, y(3) - 18); tag('hrbtni pokrov', 60, y(3.3) + 14, 130, y(3.3) + 8); }
};
S.steklo = () => { const q = cyc(3); bar(-150, 70, 300, 10, '#f3f5fb'); c.beginPath(); c.moveTo(-140, 0); c.quadraticCurveTo(0, -34, 140, 0); c.lineTo(140, 16); c.lineTo(-140, 16); c.closePath(); pt('rgba(170,225,255,.45)', WH, 1.5); for (let i = 0; i < 6; i++) { const x = -100 + i * 40, u = (q + i * .17) % 1; line([[x, -140], [x, 70]], 'rgba(255,232,115,.25)', 2); circ(x, -140 + u * 210, 3.5, EN); if (u > .6) circ(x + 20, -16 - (u - .6) * 220, 1.6, 'rgba(255,232,115,.6)'); } const k = sin(T * 1.5) * 90, y = -26 + (k * k) / 900 * 1.7; c.save(); c.translate(k, y - 1); poly([[0, 0], [-7, -40], [7, -40]], DS, DK, 1); c.restore(); tag('konica zdrsne: safir 9 po Mohsu', k, y - 30, 0, -128, 'center'); tag('protiodsevna plast', 60, 16, 90, 44); txt('svetloba pride do številčnice', 0, 110, 'center', EN); };
S.tesnilo = () => { const q = cyc(7) * 7, d = (1 - ez(.5, 2.4, q) + ez(6.3, 6.9, q)), g = d * 46, sq = 1 - d; bar(-170, -70 - g, 340, 50, ST); rr(-34, -21 - g, 68, 0, 0, DK); bar(-170, 10, 340, 70, ST); rr(-38, 9, 76, 26, 2, DK); const h = mix(19, 15, sq); c.beginPath(); c.ellipse(0, 35 - h, mix(19, 27, sq), h, 0, 0, TA); pt(RU, '#8d0b38', 1.5); for (let i = 0; i < 9; i++) { const u = (T * .3 + i / 9) % 1, lim = d < .15 ? -44 : 150, x = Math.min(-190 + u * 340, lim - (d < .15 ? (i % 3) * 9 : 0)); circ(x, -5 - g * .5 + (i % 3 - 1) * mix(2, 9, d), 3.5, '#7fd0ff'); } txt(d < .15 ? 'stisnjeno tesnilo ustavi vodo' : 'brez pritiska voda uhaja', 0, 120, 'center', EN); tag('pokrov', 110, -46 - g, 130, -132, 'center'); tag('gumijasti obroč', 20, 20, 80, 58); };
// avtomatsko navijanje
S.rotor = () => { const a = rotA() + P / 2 - P / 2; perl(132); gear(0, 0, 34, 30, a, BR); rotorW(0, 0, 134, a); tag('težka utež', 118 * cos(a + P / 2), 118 * sin(a + P / 2), 150, -120, 'center'); tag('kroglični ležaj', 0, 0, -110, -128, 'center'); };
S.lezaj = () => { const a = T * 1.2; circ(3, 5, 128, 'rgba(4,10,50,.4)'); circ(0, 0, 128, met(0, 0, 128, BR), shade(BR, -.5), 1); circ(0, 0, 92, shade(ST, -.55)); disc(0, 0, 54, ST); for (let i = 0; i < 7; i++) { const [x, y] = at(0, 0, 73, a / 2 / G + i * 360 / 7); disc(x, y, 18, ST); const b = -a * 1.6; line([[x - 11 * cos(b), y - 11 * sin(b)], [x + 11 * cos(b), y + 11 * sin(b)]], 'rgba(20,34,100,.35)', 2); } screw(0, 0, 30, .5); for (let i = 0; i < 6; i++) circ(...at(0, 0, 110, a / G + i * 60), 5, DK); turn(0, 0, 140, -1.2, -.2); tag('zunanji obroč se vrti z rotorjem', 80, 76, 60, 136, 'center'); tag('kroglica', ...at(0, 0, 73, a / 2 / G), -130, -124, 'center'); };
S.menjalni = () => {
  const w = swing(2.2, T * 1.1), a = w.a, s = w.s, dir = w.d, R = [-83, -50], U = [0, -36], D = [0, 36], O = [64.6, 0]; const aU = mesh(a, 32, 24, Math.atan2(14, 83)), aD = mesh(aU, 24, 24, P / 2), rv = s * 32 / 24, l1 = dir > 0;
  gear(...O, 60, 43, s * 32 / 24 * 14 / 60, BR); for (const [q, t, on] of [[U, aU, l1], [D, aD, !l1]]) { gear(...q, 36, 24, t, ST, { sp: 0 }); circ(...q, 25, DK); gear(...q, 13, 10, -rv, BR, { sp: 0, saw: 1, h: 4 }); for (let i = 0; i < 2; i++) { const b = t + i * P; c.save(); c.translate(...q); c.rotate(b); c.translate(21, 0); c.rotate(on ? .5 : .12 + .15 * sin(T * 25)); line([[0, 0], [-6, on ? 7 : 9]], on ? RU : '#8f9ccf', 4); c.restore(); } }
  gear(...R, 48, 32, a, ST); turn(...R, 30, -P / 2 - dir * 1, -P / 2 + dir * 1); turn(...O, 44, -1, 1); tag('rotor niha v obe smeri', R[0], R[1] - 44, -90, -126, 'center'); tag(l1 ? 'prijeta' : 'drsi', U[0], U[1] - 24, 30, -110, 'center'); tag(l1 ? 'drsi' : 'prijeta', D[0], D[1] + 24, -10, 104, 'center'); tag('izhod vedno v isto smer', O[0] + 40, O[1] + 40, 110, 100, 'center');
};
S.redukcija = () => { const a = T * 2; const p = [[-150, -10, 8, 10], [-104, -10, 38, 48], [-104, -10, 8, 10], [-46, -10, 50, 62], [-46, -10, 9, 10], [63, -10, 100, 110]]; const r1 = -a * 10 / 48, r2 = -r1 * 10 / 62, r3 = -r2 * 10 / 110; gear(63, -10, 100, 110, r3, ST, { sp: 5 }); gear(-46, -10, 50, 62, r2); gear(-46, -10, 9, 10, r2, ST); gear(-104, -10, 38, 48, r1); gear(-104, -10, 8, 10, r1, ST); gear(-150, -10, 8, 10, a, ST, { sp: 0 }); tag('od rotorja', -150, -14, -150, -70, 'center'); tag('zaporno kolo na vzmeti', 80, 80, 40, 116, 'center'); txt('hitro in šibko', -120, 60, 'center'); txt('počasi in močno', 63, -126, 'center', EN); };
S.carobna = () => {
  const ph = T * 1.6, r = 50, e = P * r / 20, w = swing(e, ph), px = -e * cos(ph), py = e * sin(ph), g = [-120, 0], K = [66, 0], W = w.s / r; gear(...g, 52, 40, -ph, BR); gear(...K, 58, 72, W, BR, { sp: 0 }); gear(...K, r, 20, W - P / 2 - e / r, ST, { saw: 1, h: 9, sp: 0 });
  disc(g[0] + px, py, 9, RU); const X = g[0] + px, tip = K[0] + px, k = 1; const up = [[X, py], [-20 + px, -58], [tip - 26, -60], [tip, -r - 1]], dn = [[X, py], [-20 + px, 58], [tip + 14, 66], [tip + 12, 56], [tip, r + 1]]; for (const l of [up, dn]) { line(l, shade(ST, -.55), 9); line(l, ST, 6); } disc(X, py, 7, ST); const push = w.d > 0; circ(tip, push ? -r : r, 8, 0, EN, 3); turn(...K, 32, -2.4, .4); arrow(push ? -20 : 20, -100, push ? 20 : -20, -100); tag(push ? 'zgornja roka potiska' : 'spodnja roka vleče', tip, push ? -r - 4 : r + 4, 110, push ? -104 : 100, 'center'); tag('ekscentrični čep na rotorju', X, py, -110, 90, 'center'); tag('zaporno kolesce', K[0] + 50, 20, 160, 74, 'center');
};
// ===== prizori-elektronski =====
// Prizori kvarčnih, kinetičnih, Spring Drive, solarnih in termičnih delov ter pogled na celoten mehanizem.
S.baterija = () => {
  bar(-105, -34, 210, 120, ST, 8); bar(-82, -58, 164, 60, DS, 6); rr(-94, 20, 188, 56, 3, '#3a3f66'); rr(-94, 10, 188, 9, 0, '#f3f5fb'); rr(-74, -48, 148, 57, 3, '#9fb0d8'); for (const s of [-1, 1]) rr(s * 92 - 9, -34, 18, 46, 3, RU);
  for (let i = 0; i < 9; i++) { const u = (T * .25 + i / 9) % 1, x = -70 + ((i * 53) % 140); circ(x, 70 - u * 110, 5, EN); txt('−', x, 70 - u * 110, 'center', DK); }
  const w = [[0, -58], [0, -110], [160, -110], [160, 110], [0, 110], [0, 86]]; line(w, CU, 4); flow(w, EL, 10, .18, 4, '-'); chip(160, 0, 34, 50, ''); txt('ura', 160, 0); txt('cink −', -40, -34); txt('srebrov oksid +', -10, 60); tag('separator', -90, 14, -124, -10); tag('tesnilo', -92, -20, -120, -76); txt('elektroni', 80, -128, 'center', EL); txt('1,55 V', -140, 110, 'center', EN);
};
S.kvarc = () => {
  const d = sin(T * 14) * 9; rr(-150, -76, 212, 100, 40, 'rgba(255,255,255,.08)', ST, 2); const tine = s => { const y0 = -26 + s * 24, p = [], b = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = 20 - u * 140, y = y0 + s * d * u * u; p.push([x, y - 10]); b.push([x, y + 10]); } poly([...p, ...b.reverse()], met(-60, y0, 70, '#bfe6ff'), WH, 1); line(p.slice(2, 13).map(q => [q[0], q[1] + 7]), EN, 3); };
  poly([[52, -60], [16, -60], [16, 8], [52, 8]], met(30, -26, 40, '#bfe6ff'), WH, 1); tine(-1); tine(1); line([[52, -44], [110, -44]], BR, 3); line([[52, -8], [110, -8]], BR, 3); txt(d > 0 ? '+' : '−', 124, -44, 'center', EN); txt(d > 0 ? '−' : '+', 124, -8, 'center', EN);
  wave(-160, 78, 320, 20, x => sin(T * 14 + x * 40) * 1); txt('32 768 nihajev na sekundo', 0, 124, 'center', EN); tag('kraka vilic iz kremena', -90, -58 - d * .7, -100, -112, 'center'); tag('zlate elektrode', -10, 6, 40, 46, 'left'); tag('vakuumsko ohišje', 50, -70, 90, -112, 'center');
};
S.cip = () => {
  const n = Math.floor(T * 12); chip(0, -82, 150, 62, 'delilnik ÷ 2, petnajstkrat'); for (let r = 0; r < 4; r++) { const y = -18 + r * 26, k = 2 ** (4 - r) * 1.5; wave(-120, y, 250, 8, x => (Math.floor((x * 2 + T * .25) * k) % 2 ? 1 : -1), r == 3 ? EN : EL, 1.8); txt(['32 768', '16 384', '8 192', '4 096'][r], -128, y, 'right'); }
  for (let i = 0; i < 15; i++) { const on = n >> i & 1; circ(-140 + i * 20, 92, 7, on ? EN : '#24398f', '#6d86e0', 1); } txt('32 768 Hz', -120, 116); txt('1 Hz', 140, 116, 'center', EN); if (!(n % 64 > 5)) circ(140, 92, 13, 0, WH, 2);
};
S.uglas = () => { const k = Math.floor(T * 5), f = T * 5 % 1; for (let i = 0; i < 18; i++) { const m = k + i, x = -160 + (i - f) * 19, skip = m % 8 == 7; if (x < -162 || x > 165) continue; rr(x, skip ? 2 : -40, 10, skip ? 2 : 44, 1, skip ? RU : EL); if (skip) txt('×', x + 5, -18, 'center', RU); } line([[-165, 4], [165, 4]], '#5068c8', 1.5); chip(0, -98, 90, 42, 'IC'); wave(-160, 70, 320, 12, x => sin(x * 60 + T * 9), '#bfe6ff', 1.6); txt('kristal niha malenkost prehitro', 0, 104, 'center'); txt('IC izpusti nekaj impulzov', 0, 130, 'center', EN); };
S.vezje = () => {
  circ(3, 5, 138, 'rgba(4,10,50,.4)'); c.beginPath(); c.arc(0, 0, 138, 0, TA); c.closePath(); c.moveTo(18, 60); c.arc(-40, 60, 58, 0, TA, true); pt('#1f7f63', '#0c4334', 1.5); const L = [[[-96, -64], [-60, -64], [-44, -48], [-20, -48]], [[-96, -50], [-64, -50], [-50, -34], [-20, -34]], [[34, -40], [70, -40], [84, -20], [84, 30]], [[34, -28], [60, -28], [68, -14], [68, 30]], [[-2, 16], [2, -4], [2, -16]]]; L.forEach(l => line(l, BR, 3));
  flow(L[0], EL, 5, .8, 2.6); flow(L[1], EL, 5, -.8, 2.6); if (T % 1 < .35) { flow(L[2], EN, 4, 1.4, 3.4); flow(L[3], EN, 4, -1.4, 3.4); } flow(L[4], EL, 3, .4, 2.6); can(-110, -57, 40, 18); chip(8, -38, 48, 36, 'IC'); coil(76, 52, 60, 28, T % 1 < .35); disc(-40, 60, 46, ST); txt('baterija', -40, 60); for (const d of [-100, 100, 170]) screw(...at(0, 0, 124, d), 6); tag('kristal', -120, -66, -130, -118, 'center'); tag('tuljava', 90, 66, 130, 116, 'center');
};
S.korak = () => {
  const n = Math.floor(T), u = T % 1, on = u < .3, pol = n % 2 ? -1 : 1, os = u < .55 ? 1 - Math.exp(-u * 11) * cos(u * 24) : 1, a = -P / 4 + n * P + ez(0, .16, u) * P * (u < .16 ? 1 : 1) + (u >= .16 && u < .7 ? sin((u - .16) * 40) * .16 * Math.exp(-(u - .16) * 9) : 0) - P, hc = on ? (pol > 0 ? RU : BL) : DS, hd = on ? (pol > 0 ? BL : RU) : DS;
  A('stator'); c.save(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -92); c.lineTo(s * 130, -92); c.lineTo(s * 130, 96); c.lineTo(s * 96, 96); c.lineTo(s * 96, 0); c.lineTo(s * 5, 0); c.lineTo(s * 5, -4); c.arc(0, -46, 42, s > 0 ? P / 2 - .12 : P / 2 + .12, s > 0 ? -P / 2 + .12 : -P / 2 - .12, s > 0); c.closePath(); pt(met(s * 70, -40, 110, s < 0 ? hc : hd), DK, 1); } for (const b of [P * .25, P * 1.25]) circ(42 * cos(b), -46 + 42 * sin(b), 6, BG); c.restore();
  A('tuljava'); coil(0, 82, 168, 44, on); if (on) for (let i = 1; i < 3; i++) { c.beginPath(); c.ellipse(0, 82, 100 + i * 6, 26 + i * 9, 0, 0, TA); c.setLineDash([6, 6]); c.lineDashOffset = -T * 60 * pol; pt(0, EN, 1.4); c.setLineDash([]); }
  A('magnet'); mag(0, -46, 34, a); A(); if (on) { txt(pol > 0 ? 'N' : 'S', -68, -70); txt(pol > 0 ? 'S' : 'N', 68, -70); }
  if (on) turn(0, -46, 52, -2.2, -.9); txt(on ? 'impulz: polovica obrata' : 'mirovanje brez toka', 0, 134, 'center', EN); if (F != 'tuljava') tag(F == 'stator' ? 'zareza določi smer' : 'magnetni rotor', F == 'stator' ? 42 * .7 : 10, F == 'stator' ? -16 : -60, 60, -122, 'center'); if (F == 'tuljava' || !F) tag('žica, tanjša od lasu', 40, 100, 0, 48, 'center'); if (F == 'stator') tag('stator', -110, -80, -120, -118, 'center');
};
S.kvkolesje = () => {
  const st = (Math.floor(T) + ez(0, .12, T % 1)), r = st * P, I = [18, 26], q = [0, 0]; const C = [-30, -6], m = 1.05, i = at(...C, 35 * m * 1.12, 28), ro = at(...i, 24 * m * 1.7, -48), th = at(...C, 42.5 * m * 1.5, 215); const im = 1.75, sm = 1.12;
  const rs = st * 6 * G, ri = -rs * 6, rr2 = -ri * 5, bi = Math.atan2(i[1] - C[1], i[0] - C[0]), br = Math.atan2(ro[1] - i[1], ro[0] - i[0]), bt = Math.atan2(th[1] - C[1], th[0] - C[0]);
  const ai = mesh(rs, 60, 10, bi), ar = mesh(ai, 40, 8, br); A('tretjek'); gear(...th, 37.5 * 1.575, 75, mesh(rs, 10, 75, bt), BR); gear(...th, 7.8, 10, -rs / 7.5, ST); A('sekundnok'); gear(...C, 30 * m * sm, 60, rs, BR); gear(...C, 7.8, 10, rs, ST); A('vmesno'); gear(...i, 20 * m * im, 40, ai, '#f3f5fb', { sp: 0 }); gear(...i, 5 * m * sm, 10, ai, ST); A('magnet'); mag(...ro, 22, ar); gear(...ro, 4 * m * im, 8, ar, ST); A('sekundnok'); line([C, at(...C, 100, rs / G + 90)], RU, 2.5); A();
  if (F == 'vmesno' || !F) tag('vmesno kolo 1 : 5', i[0] + 20, i[1] + 25, 90, 104, 'center'); if (F == 'tretjek' || !F) tag('tretje kolo', th[0] - 20, th[1] - 40, -120, -122, 'center'); if (F == 'sekundnok' || !F) tag('6° na sekundo', ...at(...C, 96, rs / G + 90), 40, -126, 'center'); tag('rotor 180°', ro[0], ro[1] - 22, 130, -70, 'center');
};
S.stop = () => {
  const q = cyc(7) * 7, k = Math.floor(T / 7), s = ez(3, 3.4, q) - ez(6.2, 6.5, q), run = Math.min(q, 3.1) , bal = F == 'nem'; if (bal) { const th = s > .5 ? 200 * G * sin(3.1 * 2) : 200 * G * sin(q > 6.3 ? (q - 6.3) * 2 + 6.2 : q * 2); balW(-60, 0, 84, th); } else gear(-60, 0, 84, 60, (k * 4 + Math.floor(run) + ez(0, .12, run % 1) * (run < 3 ? 1 : 0)) * 6 * G, BR);
  c.save(); c.translate(70, 72); c.rotate(-s * .13); line([[70, -72], [0, 0], [-46, -36]], shade(ST, -.5), 11); line([[70, -72], [0, 0], [-46, -36]], ST, 8); disc(-48, -38, 7, RU); c.restore(); screw(70, 72, 8); const x = s * 14; bar(110 + x, -12, 40, 8, ST); bar(148 + x, -34, 30, 54, BR, 5); if (!bal) { chip(40, -100, 60, 36, 'IC'); if (s > .5) txt('ponastavljen', 40, -66, 'center', RU); }
  tag('stop vzvod', 80, 50, 130, 110, 'center'); txt(s > .5 ? 'krona zunaj: ura stoji' : 'krona noter: ura teče', -20, 136, 'center', EN);
};
// kinetic
S.multip = () => { const a = rotA() * 1.2; rotorW(-60, 0, 128, a, .55); gear(-60, 0, 70, 96, a); const i = at(-60, 0, 70 + 9, -20), b = -20 * G, ai = mesh(a, 96, 12, b); const g = at(...i, 42 + 8, 20), d = 20 * G; gear(...i, 42, 60, ai, BR); gear(...i, 9, 12, ai, ST, { sp: 0 }); const ag = mesh(ai, 60, 10, d); mag(...g, 24, ag); gear(...g, 8, 10, ag, ST, { sp: 0 }); tag('rotor', -120, 70, -120, 128, 'center'); tag('multiplikator', i[0], i[1] - 38, 40, -126, 'center'); tag('magnet generatorja', g[0], g[1] + 22, 110, 92, 'center'); };
S.generator = () => {
  const w = T * 5, e = cos(w); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 5, -130); c.lineTo(s * 130, -130); c.lineTo(s * 130, 44); c.lineTo(s * 98, 44); c.lineTo(s * 98, -46); c.lineTo(s * 5, -46); c.arc(0, -88, 40, s > 0 ? P / 2 - .12 : P / 2 + .12, s > 0 ? -P / 2 + .12 : -P / 2 - .12, s > 0); c.closePath(); pt(met(s * 70, -60, 110, ST), DK, 1); }
  A('magnetg'); mag(0, -88, 32, w); A('tuljavag'); coil(0, 24, 170, 42, Math.abs(e) > .5); A(); const l = [[-85, 40], [-85, 74], [-150, 74]]; line([[85, 40], [85, 60], [150, 60]], CU, 3); line([[-85, 40], [-85, 60], [-150, 60]], CU, 3); const k = sin(w) * 14; for (let i = 0; i < 4; i++) { circ(100 + i * 14 + k, 60, 3.6, EL); circ(-100 - i * 14 + k, 60, 3.6, EL); }
  wave(-150, 104, 300, 18, x => sin((x - 1) * 14 + w), EN, 2.4); if (F == 'magnetg') tag('do 100 000 vrtljajev na minuto', 12, -104, 0, -18, 'center'); else tag('navitje', 40, 6, 0, -22, 'center'); txt('izmenična napetost', 0, 136, 'center', EN);
};
S.usmernik = () => {
  const w = T * 2.4, pos = sin(w) > 0, L = [-60, -20], R = [60, -20], U = [0, -80], D = [0, 40], dio = (a, b, on) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = Math.atan2(b[1] - a[1], b[0] - a[0]); line([a, b], on ? EN : '#5068c8', on ? 3.5 : 2); c.save(); c.translate(...m); c.rotate(g); poly([[-9, -10], [-9, 10], [9, 0]], on ? EN : '#5068c8', WH, 1); line([[9, -10], [9, 10]], WH, 2.5); c.restore(); if (on) flow([a, b], WH, 3, .8, 3); };
  dio(L, U, pos); dio(D, R, pos); dio(R, U, !pos); dio(D, L, !pos); line([U, [0, -104], [130, -104], [130, -52]], EN, 3); line([D, [0, 64], [130, 64], [130, 12]], EN, 3); flow([U, [0, -104], [130, -104], [130, -52]], WH, 5, .4, 3); flow([[130, 12], [130, 64], [0, 64], D], WH, 5, .4, 3); rr(112, -52, 36, 64, 5, DS, WH, 1); txt('+', 130, -36); txt('−', 130, 0); line([[-120, -20], L], CU, 3); line([[84, 54], [84, 74]], BG, 10); line([R, [84, -20], [84, 82], [-150, 82], [-150, -20]], CU, 3); circ(-138, -20, 20, BG, CU, 3); wave(-150, -20, 24, 9, x => sin(x * TA), EN);
  wave(-150, 116, 120, 14, x => sin(w - x * 9), EL); wave(30, 122, 120, 20, x => Math.abs(sin(w - x * 9)), EN); arrow(-18, 116, 16, 116, WH); txt('dioda prevaja le v smeri puščice', 0, -132, 'center', EN);
};
S.kondenzator = () => {
  const q = cyc(10) * 10, v = q < 5 ? 1 - Math.exp(-q * .7) : Math.exp(-(q - 5) * .35) * .97, ch = q < 5; for (const s of [-1, 1]) { rr(s * 62 - 14, -96, 28, 170, 3, met(s * 62, -10, 100, DS), WH, 1); for (let i = 0; i < 16; i++) if (i / 16 < v) { const x = s * 36 + (i % 2) * s * -11 * 1, y = -86 + Math.floor(i / 2) * 21; circ(x, y, 7, s < 0 ? RU : EL); txt(s < 0 ? '+' : '−', x, y, 'center', DK); } } line([[0, -96], [0, 74]], 'rgba(255,255,255,.5)', 2, [5, 5]);
  const w = [[-62, -96], [-62, -122], [62, -122], [62, -96]]; line(w, CU, 3); flow(w, EL, 7, ch ? .35 : -.2, 4, '-'); rr(130, -96, 18, 170, 3, 'rgba(255,255,255,.12)', WH, 1); rr(131, 73 - 168 * v, 16, 168 * v, 2, EN); txt(`${(v * 1.8).toFixed(1).replace('.', ',')} V`, 139, 96, 'center', EN); txt(ch ? 'nihanje roke polni' : 'ura porablja', -10, 122, 'center', EN);
};
S.akumulator = () => {
  const q = cyc(10) * 10, ch = q < 5, v = ch ? q / 5 : 2 - q / 5; rr(-140, -84, 280, 160, 8, '#24398f', ST, 3); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) bar(s < 0 ? -132 : 60, -74 + i * 26, 72, 7, s < 0 ? '#5a628c' : CU, 1); line([[0, -82], [0, 74]], WH, 2, [4, 5]);
  for (let i = 0; i < 15; i++) { const a = ez(i / 18, i / 18 + .18, v), y = -61 + (i % 5) * 26, col = Math.floor(i / 5), x0 = 70 + col * 23, x1 = -122 + col * 23; circ(mix(x0, x1, a), y + sin(a * P) * 7, 6, EN); if (Z * 6 > 8) txt('+', mix(x0, x1, a), y + sin(a * P) * 7, 'center', DK); }
  const w = [[96, -84], [96, -118], [-96, -118], [-96, -84]]; line(w, CU, 3); flow(w, EL, 8, ch ? .25 : -.2, 4, '-'); txt('elektroni', 0, -136, 'center', EL); txt('anoda', -96, 94); txt('katoda', 96, 94); txt('Li⁺', 0, 94, 'center', EN); txt(ch ? 'polnjenje' : 'praznjenje', 0, 126, 'center', EN);
};
// spring drive
S.drsno = () => {
  const e = sin(T * .9) * .16 * Math.exp(0), br = e > .03, w = T * 2.6 - cos(T * .9) * .3; A('statorsd'); for (const s of [-1, 1]) { c.beginPath(); c.arc(-70, -40, 46, s > 0 ? -P / 2 + .14 : P / 2 + .14, s > 0 ? P / 2 - .14 : P * 1.5 - .14); c.arc(-70, -40, 60, s > 0 ? P / 2 - .1 : P * 1.5 - .1, s > 0 ? -P / 2 + .1 : P / 2 + .1, true); c.closePath(); pt(met(-70 + s * 50, -40, 60, br ? HOT : ST), DK, 1); } rr(-128, -46, 12, 118, 1, ST, DK, .8); rr(-24, -46, 12, 118, 1, ST, DK, .8); coil(-70, 66, 84, 34, br);
  A('drsnokolo'); gear(-70, -40, 84, 60, w, BR, { sp: 6 }); mag(-70, -40, 30, w); turn(-70, -40, 96, -1.9, -.9); A('cipsd'); chip(94, -92, 100, 46, br ? 'zaviraj' : 'spusti'); can(44, -132, 44, 16); A(); line([[94, -64], [94, -50]], '#5068c8', 2);
  rr(36, -44, 144, 96, 4, '#0d1c5c', '#5068c8', 1); line([[40, 8], [176, 8]], EN, 1.4, [5, 4]); wave(40, 8, 136, 180, x => sin((T - (1 - x) * 5) * .9) * .16, EL); for (let i = 0; i < 34; i++) { const t = T - (1 - i / 34) * 5; if (sin(t * .9) * .16 > .03) rr(40 + i * 4, 40, 3, 8, 0, HOT); } txt('8 obratov na sekundo', 108, 72, 'center', EN); tag(br ? 'tok v tuljavi zavira' : 'tuljava odklopljena', -70, 84, -70, 122, 'center'); tag('magnet drsnega kolesa', -70, -50, -60, -136, 'center');
};
S.trisinhro = () => {
  const b = [[-120, -60, 'glavna vzmet', EN], [70, -60, 'drsno kolo', EL], [70, 70, 'IC in kristal', '#bfe6ff'], [-120, 70, 'kazalci', WH]]; line([[-70, -60], [20, -60]], EN, 9); flow([[-70, -60], [20, -60]], DK, 5, .6, 3); line([[-120, -28], [-120, 38]], EN, 9); flow([[-120, -28], [-120, 38]], DK, 4, .5, 3); line([[54, -24], [54, 40]], EL, 4); flow([[54, -24], [54, 40]], WH, 3, .7, 3); const on = sin(T * 2) > 0; line([[100, 40], [100, -24]], on ? HOT : '#5068c8', 4); if (on) flow([[100, 40], [100, -24]], WH, 3, .9, 3);
  c.save(); c.translate(-120, -60); circ(0, 0, 38, DK, BR, 5); spiral(0, 0, 5, 31, 5, T * .3, BL, 2.6); c.restore(); gear(70, -60, 38, 32, T * 4); mag(70, -60, 13, T * 4); chip(70, 70, 66, 42, 'IC'); can(136, 70, 36, 15, P); c.save(); c.translate(-120, 72); dial(36); hands(36, 1, 4, T * .5); c.restore();
  txt('mehanska energija', -22, -38, 'center', EN); txt('elektrika za IC', 20, 12, 'right', EL); txt('magnetna', 112, 2, 'left', HOT); txt('zavora', 112, 20, 'left', HOT); txt('glavna vzmet', -120, -114); txt('drsno kolo', 80, -114); txt('kazalci', -120, 126); txt('merjenje hitrosti', 80, 116);
};
// solarna
S.prosojna = () => {
  bar(-160, -26, 320, 12, '#f3f5fb', 1); c.save(); c.globalAlpha = .55; rr(-160, -26, 320, 12, 1, '#dfe8ff'); c.restore(); bar(-160, 34, 320, 16, '#4b2a7a', 1); for (let i = 0; i < 5; i++) line([[-96 + i * 48, 34], [-96 + i * 48, 50]], BR, 2); bar(-160, 52, 320, 8, BR, 0); for (let i = 0; i < 15; i++) { const u = (T * .32 + i * .618) % 1, x = -150 + ((i * 67) % 300), y = -136 + u * 200, thr = i % 3 != 0; if (y < -28) { line([[x, y - 9], [x, y]], EN, 2); circ(x, y, 3.6, EN); } else if (thr && y < 34) { c.save(); c.globalAlpha = .8; circ(x, y, 3, EN); c.restore(); } else if (!thr) { const d = y + 28; if (d < 80) circ(x + d * .5, -28 - d, 2.4, '#fff'); } else circ(x, 40, cl((64 - y) * .3, 0, 8), 'rgba(255,232,115,.6)'); }
  tag('prosojna številčnica', -130, -20, -90, 8, 'left'); tag('sončna celica', 120, 42, 120, 86, 'center'); txt('del svetlobe se odbije: to vidi oko', 0, 116, 'center', EN);
};
S.pn = () => {
  rr(-140, -50, 250, 44, 2, '#3b63d8', WH, 1); rr(-140, -6, 250, 22, 0, '#6a4fc4'); rr(-140, 16, 250, 50, 2, '#a33a7d', WH, 1); bar(-140, 66, 250, 8, DS, 0); for (let i = 0; i < 4; i++) bar(-120 + i * 64, -57, 14, 8, ST, 0); for (let i = 0; i < 5; i++) { const u = (T * .3 + i * .2) % 1, x = -110 + ((i * 97) % 200), y0 = 4; if (u < .4) { const y = -140 + u / .4 * 144; line([[x - 5, y - 12], [x, y]], EN, 2.4); circ(x, y, 4, EN); } else { const v = (u - .4) / .6; circ(x, mix(y0, -46, v), 5.5, EL); circ(x + 6, mix(y0, 62, v), 5.5, RU); if (Z > .8) { txt('−', x, mix(y0, -46, v), 'center', DK); txt('+', x + 6, mix(y0, 62, v), 'center', DK); } } }
  const w = [[86, -55], [150, -55], [150, 70], [110, 70]]; line(w, CU, 3); flow(w, EL, 7, .3, 4, '-'); rr(136, -12, 28, 40, 4, DS, WH, 1); txt('silicij n', -96, -28); txt('silicij p', -96, 46); tag('spoj', -136, 5, -160, 100, 'center'); txt('foton izbije elektron, pusti vrzel', 0, 124, 'center', EN);
};
S.segmenti = () => { const l = .55 + .45 * sin(T * .8), n = 6; for (let i = 0; i < n; i++) { const a = -P / 2 + i * TA / n + .03, b = a + TA / n - .06; c.beginPath(); c.arc(0, -4, 128, a, b); c.arc(0, -4, 34, b, a, true); c.closePath(); pt(met(0, -4, 128, '#4b2a7a'), WH, 1); c.save(); c.globalAlpha = l * .22; pt(EN); c.restore(); const m = (a + b) / 2; txt('0,5 V', 84 * cos(m), -4 + 84 * sin(m)); if (i < n - 1) circ(118 * cos(b + .03), -4 + 118 * sin(b + .03), 5, BR); } const p = []; for (let i = 0; i <= 50; i++) { const a = -P / 2 + .1 + i / 50 * (TA - .2); p.push([112 * cos(a), -4 + 112 * sin(a)]); } flow(p, EL, 14, .05 + .1 * l, 3.4); txt(`${(l * 3).toFixed(1).replace('.', ',')} V`, 0, -4, 'center', EN); txt('zaporedna vezava sešteje napetosti', 0, 138, 'center', EN); };
S.zascita = () => {
  const q = cyc(10) * 10, v = cl(q / 5.5), full = q > 5.5; bar(-168, -70, 74, 46, '#4b2a7a'); for (let i = 0; i < 3; i++) arrow(-160 + i * 20, -124, -148 + i * 20, -78, EN); rr(80, -40, 60, 100, 6, '#24398f', ST, 3); rr(84, 56 - 92 * v, 52, 92 * v, 3, full ? RU : EN); rr(98, -48, 24, 8, 2, ST); const top = [[-94, -48], [-20, -48]], up = [[8, -48], [60, -48], [60, -74], [110, -74], [110, -48]]; line(top, CU, 3); line(up, CU, 3); line([[110, 60], [110, 84], [-130, 84], [-130, -24]], CU, 3);
  poly([[-20, -60], [-20, -36], [4, -48]], full ? '#5068c8' : EN, WH, 1); line([[6, -60], [6, -36]], WH, 3); const s = [[-50, -48], [-50, 0]], s2 = [[-50, 40], [-50, 84]]; line(s, CU, 3); line(s2, CU, 3); line([[-50, 0], full ? [-50, 40] : [-26, 30]], RU, 5); if (full) flow([[-94, -48], [-50, -48], [-50, 84], [-130, 84], [-130, -24]], EL, 9, .3, 4); else flow([...top, ...up], EL, 9, .3, 4);
  tag('dioda: ponoči tok ne uhaja nazaj', -8, -60, 40, -112, 'center'); tag('obvodno stikalo', -46, 22, 0, 30); txt(full ? 'polno: tok gre mimo' : 'polnjenje', 0, 120, 'center', EN);
};
S.spanje = () => { const q = cyc(12) * 12, dark = ez(3, 3.6, q) - ez(8, 8.4, q), slp = q > 4.6 && q < 8.2, h = q < 4.6 ? Math.floor(q) : q < 8.2 ? 4 : q < 9.4 ? mix(4, 9, ez(8.2, 9.4, q)) : Math.floor(q), cnt = Math.floor(q); dial(112); hands(112, .9, 2.4, h * 12 * G); c.save(); c.globalAlpha = dark * .72; circ(0, 0, 146, '#040a2c'); c.restore(); circ(-160, -110, 18, dark > .5 ? '#5068c8' : EN); if (dark < .5) for (let i = 0; i < 8; i++) { const b = i * P / 4 + T; line([at(-160, -110, 23, b / G), at(-160, -110, 30, b / G)], EN, 2.5); } chip(160, 100, 56, 34, String(cnt)); txt('IC šteje naprej', 140, 136, 'center'); txt(slp ? 'tema: motor spi' : q > 8.2 && q < 9.4 ? 'svetloba: kazalec dohiti čas' : 'običajen tek', 0, 134 - 268, 'center', EN); };
// termična
S.toplota = () => {
  const hx = (k) => { const v = 1 - k; return `rgb(${Math.round(mix(90, 255, v))},${Math.round(mix(150, 95, v))},${Math.round(mix(255, 70, v))})`; };
  rr(-190, 96, 380, 54, 0, '#e8a07e'); c.beginPath(); c.moveTo(-190, 96); for (let x = -190; x <= 190; x += 8) c.lineTo(x, 96 + sin(x * .08) * 2); c.lineTo(190, 104); c.lineTo(-190, 104); pt('#f6bf9f'); A('hrbet'); bar(-104, 76, 208, 18, HOT, 4); A('obroc'); for (const s of [-1, 1]) rr(s * 122 - 14, 40, 28, 52, 3, '#1b2147', '#f3f5fb', 1.4); A('modul'); for (let i = 0; i < 9; i++) vbar(-92 + i * 21, 30, 15, 44, i % 2 ? '#c06a9a' : '#6b8cf0'); rr(-98, 24, 196, 6, 1, '#f3f5fb'); rr(-98, 73, 196, 5, 1, '#f3f5fb');
  A('hladna'); bar(-140, 8, 280, 16, BL, 2); for (const s of [-1, 1]) { poly([[s * 112, 8], [s * 142, -50], [s * 166, -20], [s * 150, 40], [s * 136, 40], [s * 136, 8]], met(s * 140, -10, 50, BL), DK, 1); } A(); rr(-112, -52, 224, 8, 4, 'rgba(190,230,255,.5)', WH, 1); bar(-110, -28, 220, 5, '#f3f5fb', 0); bar(-70, -20, 140, 24, BR);
  for (let i = 0; i < 16; i++) { const u = (T * .16 + i * .618) % 1, x0 = -86 + ((i * 43) % 172), s = x0 < 0 ? -1 : 1, k = u; let x = x0, y; if (u < .5) y = mix(112, 16, u / .5); else if (u < .75) { y = 16; x = mix(x0, s * 142, (u - .5) / .25); } else { x = s * mix(142, 176, (u - .75) / .25); y = mix(16, -110, (u - .75) / .25); } circ(x, y, 4, hx(k), WH, .6); }
  txt('koža, okoli 33 °C', 0, 124); const L = { hrbet: ['topla stran: hrbtni pokrov', -60, 86, -90, -112], modul: ['termoelektrični modul', 20, 50, 60, -86], obroc: ['toplotni izolator', -124, 60, -116, -84], hladna: ['ohišje oddaja toploto zraku', 146, -30, 80, -112] }; for (const k in L) if (F == k) tag(L[k][0], L[k][1], L[k][2], L[k][3], L[k][4], 'center'); if (!F) txt('toplota teče od kože v zrak', 0, -120, 'center', EN);
};
S.seebeck = () => {
  bar(-120, 78, 240, 18, HOT); bar(-120, -84, 100, 16, BL); bar(20, -84, 100, 16, BL); bar(-96, 66, 192, 12, CU, 1); for (const [x, col, s] of [[-70, '#6b8cf0', 'n'], [70, '#c06a9a', 'p']]) { const g = c.createLinearGradient(0, -68, 0, 66); g.addColorStop(0, col); g.addColorStop(1, shade(col, .35)); rr(x - 32, -68, 64, 134, 2, g, WH, 1); for (let i = 0; i < 9; i++) { const u = (T * .22 + i / 9) % 1, y = mix(58, -60, Math.pow(u, .8)), k = (1 - u) * 5; circ(x - 22 + ((i * 17) % 44) + sin(T * 20 + i) * k * .5, y + cos(T * 23 + i) * k * .4, 5.5, s == 'n' ? EL : RU); if (Z > .8) txt(s == 'n' ? '−' : '+', x - 22 + ((i * 17) % 44) + sin(T * 20 + i) * k * .5, y + cos(T * 23 + i) * k * .4, 'center', DK); } }
  const w = [[-70, -84], [-70, -116], [70, -116], [70, -84]]; line(w, CU, 3); flow(w, EL, 8, .25, 4, '-'); circ(0, -116, 15, BG, WH, 2); txt('V', 0, -116); txt('polprevodnik n', -112, 0, 'right'); txt('polprevodnik p', 112, 0, 'left'); txt('toplo', 0, 87); txt('hladno', 146, -76, 'center', BL); txt('≈ 0,4 mV na par pri 1 °C', 0, 124, 'center', EN);
};
S.termopil = () => { const n = 8, W = 38, x0 = -W * n / 2 + W / 2, p = []; bar(-168, 62, 336, 14, HOT, 1); bar(-168, -74, 336, 14, BL, 1); for (let i = 0; i < n; i++) { const x = x0 + i * W; vbar(x - 12, -48, 24, 98, i % 2 ? '#c06a9a' : '#6b8cf0'); const up = i % 2 == 0; if (i < n - 1) bar(x - 14, up ? -58 : 50, W + 28, 10, CU, 1); p.push(...(up ? [[x, 55], [x, -53]] : [[x, -53], [x, 55]])); } flow(p, WH, 22, .06, 3.6); const v = (T * .3) % 1; for (let i = 0; i < n / 2; i++) { const h = (i + 1) * 9; rr(x0 + i * W * 2 + 2, 124 - h, 30, h, 1, v * n / 2 > i ? EN : '#24398f'); } txt('napetosti parov se seštejejo', 0, -104, 'center', EN); txt('p in n izmenično, zvezani zaporedno', 0, 90 - 220 , 'center'); };
S.dvig = () => {
  const q = cyc(2.4), on = q < .5, i = on ? q * 2 : 1 - (q - .5) * 2; line([[-160, -40], [-120, -40]], CU, 3); line([[-40, -40], [30, -40]], CU, 3); line([[56, -40], [120, -40], [120, -14]], CU, 3); line([[120, 6], [120, 60], [-160, 60], [-160, 20]], CU, 3); for (let k = 0; k < 5; k++) arc(-112 + k * 16, -40, 9, P, TA, i > .1 ? shade(CU, .3) : CU, 5); if (i > .05) for (let k = 1; k < 4; k++) { c.beginPath(); c.ellipse(-80, -42, 44 * i + k * 8, 14 * i + k * 6, 0, 0, TA); c.save(); c.globalAlpha = i * .7; pt(0, EN, 1.4); c.restore(); }
  line([[-6, -40], [-6, -14]], CU, 3); line([[-6, 26], [-6, 60]], CU, 3); line([[-6, -14], on ? [-6, 26] : [20, 18]], RU, 5); poly([[30, -52], [30, -28], [54, -40]], on ? '#5068c8' : EN, WH, 1); line([[56, -52], [56, -28]], WH, 3); line([[102, -14], [138, -14]], WH, 4); line([[102, 6], [138, 6]], WH, 4); rr(-178, -40, 36, 60, 3, HOT, WH, 1); txt('0,3 V', -160, -56); txt('1,5 V', 154, -30, 'center', EN);
  if (on) flow([[-120, -40], [-6, -40], [-6, 60], [-160, 60]], EL, 7, .5, 4); else flow([[-120, -40], [120, -40], [120, 60], [-160, 60]], EL, 9, .5, 4); txt(on ? 'stikalo sklenjeno: tuljava nabira energijo' : 'stikalo odprto: tuljava dvigne napetost', 0, 100, 'center', EN); tag('tuljava', -80, -54, -90, -112, 'center'); tag('dioda', 42, -52, 60, -100, 'center'); tag('kondenzator', 136, -4, 100, 30, 'center'); tag('stikalo', -4, 10, -50, 10);
};
S.merilnik = () => { const s = 1 + sin(T * .6) * .9, d = s * 3; const g = c.createLinearGradient(0, 90, 0, -90); g.addColorStop(0, HOT); g.addColorStop(1, BL); rr(-150, -90, 34, 180, 17, 'rgba(255,255,255,.12)', WH, 1.5); rr(-146, 86 - 165 * s / 1.9, 26, 165 * s / 1.9, 13, g); txt(`Δ ${d.toFixed(1).replace('.', ',')} °C`, -132, 112); const v = d * .4; rr(-60, -90, 210, 180, 6, '#0d1c5c', '#5068c8', 1.2); line([[-40, 70], [140, 70]], WH, 1.2); line([[-40, 70], [-40, -76]], WH, 1.2); line([[-40, 70], [140, -70]], EL, 2.5); circ(-40 + d / 5.7 * 180, 70 - d / 5.7 * 140, 6, EN); txt('napetost', 0, -78, 'left'); txt('razlika temperatur', 50, 84 + 28); txt(d > 1 ? 'ura polni akumulator' : 'premajhna razlika: teče iz zaloge', 0, -124, 'center', EN); };

// ---------- celoten mehanizem: [del, risanje, x, y, r] po vrstnem redu sestavljanja ----------
let KK = 99, HIT = null;
function parts(m) {
  const I = [], add = (id, x, y, r, f) => I.push([id, x, y, r, f]), base = () => add('plosca', -100, 88, 26, () => { perl(140); });
  const crown = () => add('krona', 162, 0, 20, () => { bar(120, -4, 32, 8, ST, 1); bar(150, -20, 24, 40, BR, 4); for (let i = -3; i < 4; i++) line([[153, i * 5.2], [171, i * 5.2]], shade(BR, -.5), 1.4); });
  const mech = m == 'rocna' || m == 'avtomatska' || m == 'spring';
  base();
  if (mech) {
    const k = train(1, [0, -10], { d1: -62, d2: 48, d3: 84 }), g = k.ang; crown();
    add('boben', k.b[0], k.b[1], 34, () => { gear(...k.b, 48, 96, -g.b); circ(...k.b, 30, 0, shade(BR, -.4), 1); });
    add('minutno', 0, -10, 16, () => { gear(0, -10, 40, 80, g.c); gear(0, -10, 6, 12, g.c, ST); });
    add('tretje', k.t[0] + 6, k.t[1] - 12, 22, () => { gear(...k.t, 37.5, 75, g.t); gear(...k.t, 5, 10, g.t, ST); });
    add('sekundno', k.f[0] + 8, k.f[1], 26, () => { gear(...k.f, 40, 80, g.f); gear(...k.f, 5, 10, g.f, ST); });
    if (m != 'spring') { const o = { f: .8, lf: 34, rb: 38, amp: 210 }, E = k.e, rot = -128 * G; for (const [id, w, d, r] of [['escw', 'escw', 0, 18], ['sidro', 'fork', 32, 13], ['nemirka', 'bal', 66, 40]]) add(id === 'escw' ? 'sidrnokolo' : id, E[0] + sin(rot) * d, E[1] - cos(rot) * d, r, () => esc(...E, rot, 22, { ...o, only: w })); }
    else { const E = [20, 74]; add('statorsd', -36, 104, 24, () => { circ(...E, 20, 0, ST, 6); line([[6, 88], [-30, 104]], ST, 7); coil(-46, 104, 44, 18, sin(T) > 0); }); add('drsnokolo', ...E, 26, () => { gear(...E, 30, 48, T * 5, BR); mag(...E, 12, T * 5); }); add('cipsd', -88, 60, 22, () => chip(-88, 62, 36, 26, '')); add('kvarc', -112, 24, 16, () => can(-116, 26, 30, 12, P / 2)); }
    add('zaporno', k.b[0] - 6, k.b[1] - 4, 22, () => { gear(k.b[0], k.b[1], 28, 36, m == 'rocna' ? -T * .5 : -swing(1.5, T * 1.2).s * .04, ST, { sp: 0 }); screw(...k.b, 7); });
    if (m == 'rocna') add('kronsko', 88, -76, 22, () => { gear(88, -78, 24, 24, T * .5, ST, { sp: 0 }); screw(88, -78, 6); });
    if (m == 'avtomatska') add('menjalni', -78, 48, 22, () => { gear(-90, 48, 17, 24, rotA() * 2, ST, { sp: 0 }); gear(-56, 48, 17, 24, -rotA() * 2, ST, { sp: 0 }); });
    if (m == 'spring') add('carobna', 60, -96, 22, () => { gear(70, -92, 20, 24, swing(1, T).s * .3, BR, { saw: 1, sp: 0 }); line([[10 + 4 * sin(T * 2), -100], [70, -112]], ST, 4); line([[10 + 4 * sin(T * 2), -100], [70, -72]], ST, 4); });
    if (m != 'rocna') add('rotor', 0, 0, 0, () => rotorW(0, 0, 136, rotA() + P / 2, .5));
  } else {
    crown(); const st = Math.floor(T) + ez(0, .12, T % 1), rs = st * 6 * G, C = [0, 0], i = at(0, 0, 35, 30), ro = at(...i, 24, 55), ri = at(0, 0, 42.5, -110), ai = mesh(rs, 60, 10, 30 * G), ar = mesh(ai, 40, 8, 55 * G);
    if (m == 'termicna') add('termopil', -118, -18, 18, () => { for (let k = 0; k < 40; k++) { const b = k * 9; if (b > 345 || b < 15) continue; const [x, y] = at(0, 0, 126, b); c.save(); c.translate(x, y); c.rotate(b * G); rr(-7, -6, 14, 12, 1, k % 2 ? '#c06a9a' : '#6b8cf0', WH, .5); c.restore(); } });
    const small = m != 'kvarcna', B = small ? [-52, 66] : [-56, 56], id = { kvarcna: 'baterija', kinetic: 'kondenzator', solarna: 'akumulator', termicna: 'akumulator' }[m];
    add('tretjek', ri[0] - 12, ri[1] - 14, 22, () => { gear(...ri, 37.5, 75, mesh(rs, 10, 75, -110 * G)); gear(...ri, 5, 10, -rs / 7.5, ST); });
    add('vmesno', i[0] + 4, i[1] + 6, 14, () => { gear(...i, 20, 40, ai, '#f3f5fb', { sp: 0 }); gear(...i, 5, 10, ai, ST); });
    add('sekundnok', 0, 0, 24, () => gear(0, 0, 30, 60, rs));
    add('stator', ro[0] + 32, ro[1], 15, () => { rr(ro[0] - 42, ro[1] - 20, 84, 40, 6, met(...ro, 50, ST), DK, .8); circ(...ro, 16, BG); rr(ro[0] - 42, ro[1], 12, 46, 1, ST, DK, .6); rr(ro[0] + 30, ro[1], 12, 46, 1, ST, DK, .6); });
    add('magnet', ...ro, 14, () => { mag(...ro, 11, ar); }); add('tuljava', ro[0], ro[1] + 42, 26, () => coil(ro[0], ro[1] + 40, 60, 20, T % 1 < .25));
    if (m == 'kinetic') { add('generator', -92, -4, 26, () => { circ(-92, -10, 21, 0, ST, 8); mag(-92, -10, 14, rotA() * 22); coil(-88, 22, 34, 14, 1); }); add('usmernik', -84, -62, 14, () => chip(-84, -64, 24, 18, '')); }
    if (m == 'solarna') add('zascita', -92, -20, 16, () => chip(-92, -20, 28, 22, '')); if (m == 'termicna') add('dvig', -86, -10, 20, () => { chip(-88, -26, 28, 20, ''); circ(-84, 8, 11, 0, CU, 7); });
    add('cip', 48, -76, 20, () => chip(50, -78, 38, 28, '')); add('kvarc', -28, -108, 22, () => can(-32, -110, 40, 15));
    add(id, ...B, small ? 32 : 42, () => { disc(...B, small ? 34 : 44, ST); circ(...B, small ? 27 : 36, 0, DS, 1); txt('+', ...B); });
    if (m == 'kinetic') { add('multip', -46, -34, 14, () => { gear(-50, -36, 20, 40, -rotA() * 6, BR); }); add('rotor', 0, 0, 0, () => rotorW(0, 0, 136, rotA() + P / 2, .5)); }
    if (m == 'solarna') add('segmenti', 0, 0, 0, () => { for (let k = 0; k < 6; k++) { const a = k * TA / 6 + .02, b = a + TA / 6 - .04; c.beginPath(); c.arc(0, 0, 138, a, b); c.arc(0, 0, 12, b, a, true); c.closePath(); c.save(); c.globalAlpha *= .42 + .08 * sin(T * 1.5 + k); pt('#5b2f96', WH, 1); c.restore(); } for (let k = 0; k < 9; k++) { const u = (T * .5 + k * .37) % 1, [x, y] = at(0, 0, 40 + (k * 41) % 90, k * 77); circ(x, y, u * 14, 0, `rgba(255,232,115,${1 - u})`, 2); } });
  }
  return I;
}
S.celota = () => {
  const I = parts(F), f = F; HIT = LB ? I : HIT; F = ''; I.forEach((p, i) => { const a = ez(0, 1, KK - i); if (a <= 0) return; c.save(); if (a < 1) { const k = 1 + (1 - a) * .5; c.globalAlpha = a; c.translate(p[1], p[2] - (1 - a) * 60); c.scale(k, k); c.translate(-p[1], -p[2]); } p[4](); c.restore(); });
  if (LB && HOV) { const p = I.find(q => q[0] == HOV && q[3]); if (p) { circ(p[1], p[2], p[3] + 4, 0, WH, 2.5); txt(D[p[0]][0], p[1], p[2] - p[3] - 14, 'center', EN); } } F = f;
};
let HOV = '';
// ===== deli =====
// del: [ime, prizor, poudarek, kaj dela, resnična hitrost ali mera, nasvet za sestavljanje]
const D = {
  plosca: ['Osnovna plošča', 'plosca', '', 'Platina je temelj mehanizma. Vanjo so vstavljeni ležajni rubini, nanjo pa pridejo vsa kolesa, mostički in vzvodi.', 'Miruje; luknje za čepe so izvrtane na nekaj tisočink milimetra natančno.', 'Najprej jo očisti in položi v držalo. Skozi vsak rubin poglej proti svetlobi: luknja mora biti čista.'],
  rubin: ['Ležajni rubin', 'rubin', '', 'Trd in gladek sintetični rubin nosi jekleni čep osi. Čep se vrti v kapljici olja, ki jo v vdolbini drži kapilarnost.', 'Luknja za čep nemirke meri približno 0,1 mm.', 'Olja naj bo le toliko, da napolni približno polovico vdolbine. Preveč olja se razleze.'],
  udar: ['Zaščita pred udarci', 'udar', '', 'Kamna nemirke ležita v stožčastem sedežu pod vzmetjo v obliki lire. Ob udarcu se premakneta, močnejši del osi se nasloni na ohišje, tanki čep pa ostane cel.', 'Kamna se vrneta v središče v nekaj tisočinkah sekunde.', 'Liro odpiraj s koničastim lesom ali pinceto in jo drži s prstom, ker rada odleti.'],
  osbobna: ['Os bobna', 'osbobna', '', 'Kaveljček na osi zagrabi oko na notranjem koncu vzmeti. Ko se os vrti, navija vzmet nase.', 'Os se vrti le med navijanjem, boben pa med tekom ure.', 'Preveri, da se je oko vzmeti res zataknilo: os zavrti za četrt obrata v smeri navijanja.'],
  vzmet: ['Glavna vzmet', 'vzmet', '', 'Dolg jeklen trak shrani energijo navijanja. Navita je tesno ob osi, sproščena pa se nasloni na steno bobna in ga pri tem vrti.', 'Trak je dolg 20 do 40 cm; ena polnitev običajno traja 38 do 80 ur.', 'Vstavi jo z navijalom za vzmeti, ne s prsti. Pazi, v katero smer je zavita.'],
  uzda: ['Glavna vzmet z drsno uzdo', 'vzmet', 'uzda', 'Pri avtomatski uri vzmet ni trdno pripeta. Ko je polno navita, njena uzda zdrsne v naslednji utor v steni, zato je rotor ne more pretrgati.', 'Zdrs se začne šele pri polno naviti vzmeti.', 'Steno bobna namaži z zavorno mastjo, ne z navadnim oljem.'],
  boben: ['Boben vzmeti', 'boben', '', 'Zaprta škatlica z zobmi na robu. Vzmet v njem potiska steno, zobje bobna pa ženejo minutno kolo.', 'En obrat traja približno 6 do 8 ur.', 'Pokrov zapri z enakomernim pritiskom, da klikne po vsem obodu. Os mora imeti komaj čutno zračnost.'],
  minutno: ['Minutno kolo', 'kolesje', 'minutno', 'Prvo kolo za bobnom. Na njegovi osi sedi minutna cev z minutnim kazalcem.', '1 obrat na uro.', 'Položi ga pred tretjim kolesom, ker običajno leži najnižje.'],
  tretje: ['Tretje kolo', 'kolesje', 'tretje', 'Povezuje minutno in sekundno kolo ter poveča število vrtljajev.', '8 obratov na uro.', 'Majhen zobnik kolesa se mora ujeti z minutnim, veliko kolo pa s sekundnim.'],
  sekundno: ['Sekundno kolo', 'kolesje', 'sekundno', 'Četrto kolo v kolesju. Na podaljšani osi nosi sekundni kazalec.', '1 obrat na minuto.', 'Dolgi čep za kazalec gre skozi ploščo. Drži ga navpično, sicer se zvije.'],
  sidrnokolo: ['Sidrno kolo', 'sidrnokolo', '', 'Zadnje kolo kolesja s petnajstimi posebnimi zobmi. Pri vsakem tiku spusti pol zoba in sunek preda sidru.', '12° na udarec, pri 28 800 udarcih na uro 8 korakov na sekundo.', 'Zob se ne dotikaj s pinceto. Drži ga za krake ali os.'],
  mosticek: ['Mostički in vijaki', 'mosticek', '', 'Mostiček drži zgornje čepe koles. Vijaki ga pritegnejo šele, ko so vsi čepi v svojih kamnih.', 'Zračnost osi po višini je okoli 0,02 do 0,05 mm.', 'Nikoli ne priteguj na silo. Med rahlim pritiskom preveri, da se kolesje prosto vrti, šele nato privij.'],
  zaporno: ['Zaporno kolo', 'zapora', 'zaporno', 'Sedi na štirikotniku osi bobna. Vrti os in s tem navija vzmet.', 'Vrti se samo med navijanjem.', 'Ploskve luknje poravnaj s štirikotnikom in vijak privij, medtem ko zaskočka drži kolo.'],
  zaskocka: ['Zaskočka in njena vzmet', 'zapora', 'zaskocka', 'Spusti zaporno kolo le v smeri navijanja. Klik med navijanjem krone je zvok zaskočke, ki pade med zobe.', 'En klik na zob; ob koncu se kolo malo vrne in razbremeni vzmet.', 'Pred razstavljanjem ure najprej odmakni zaskočko in počasi spusti krono, da se vzmet sprosti.'],
  kronsko: ['Kronsko kolo', 'navoj', 'kronsko', 'Prevzame vrtenje navijalnega zobnika pod pravim kotom in ga prenese na zaporno kolo.', 'Vrti se samo med navijanjem.', 'Njegov vijak ima pogosto levi navoj. Označen je lahko s tremi zarezami.'],
  krona: ['Krona', 'navoj', 'krona', 'Gumb na strani ohišja. Noter navija, izvlečena pa nastavlja kazalce ali datum.', 'Običajno 20 do 40 obratov do polne vzmeti.', 'Gred skrajšaj po malem in vmes preverjaj, da se krona prilega ohišju.'],
  gred: ['Navijalna gred', 'navoj', 'gred', 'Povezuje krono z mehanizmom. Okrogli del vodi navijalni zobnik, štirikotni pa vrti drsnega.', 'Premakne se za manj kot milimeter na položaj.', 'Vstavi jo z rahlim vrtenjem, da štirikotnik najde luknjo drsnega zobnika.'],
  navijalni: ['Navijalni zobnik', 'navoj', 'navijalni', 'Prosto sedi na okroglem delu gredi. Vrti se le, ko ga s poševnimi zobmi zagrabi drsni zobnik.', 'V nasprotni smeri zobje preskakujejo.', 'Poševni zobje gledajo proti drsnemu zobniku. Zobe namaži z mastjo.'],
  drsni: ['Drsni zobnik', 'navoj', 'drsni', 'Drsi po štirikotniku gredi. Na eni strani se ujame z navijalnim zobnikom, na drugi s kolesi za nastavljanje kazalcev.', 'Preklopi ob vsakem izvleku krone.', 'Utor za jarem mora ostati dostopen. Preden vstaviš gred, ga pridrži na mestu.'],
  vzvod: ['Vzvod nastavitve', 'navoj', 'vzvod', 'Njegov zatič leži v utoru gredi. Ko krono izvlečeš, se vzvod zasuka in potisne jarem.', 'Vzmetna zareza ga zadrži v vsakem položaju.', 'Pri menjavi gredi vijak vzvoda le malo popusti. Če ga odviješ do konca, vzvod pade s svojega mesta.'],
  jarem: ['Jarem', 'navoj', 'jarem', 'Vilica v utoru drsnega zobnika. Gib vzvoda spremeni v premik zobnika v nasprotno smer od krone.', 'Vzmet jarma ga vrača v položaj za navijanje.', 'Vzmet jarma med vstavljanjem pokrij s koščkom folije, da ne odleti.'],
  prenos: ['Prenosno kolo za nastavljanje', 'navoj', 'prenos', 'Ko je krona izvlečena, prenese vrtenje drsnega zobnika na kazalčno kolesje.', 'Vrti se samo med nastavljanjem.', 'Os prenosnega kolesa rahlo namaži, zob pa ne.'],
  sidro: ['Sidro', 'odmik', 'fork', 'Vzvod med sidrnim kolesom in nemirko. Izmenično zadrži in spusti zob, vsakič pa nemirki doda majhen sunek.', 'Niha le za približno 10° od lege do lege.', 'Vstavi ga, preden naviješ vzmet. Ko uro malo naviješ, mora sidro ob rahlem dotiku samo preskočiti.'],
  kamni: ['Kamna sidra', 'kamni', 'fork', 'Dva rubinasta kvadra. Stranska ploskev zob ustavi, poševna spodnja ploskev pa prejme sunek.', 'Zob na kamnu zapre le nekaj stotink milimetra globoko.', 'Oljnaj samo delovne ploskve kamnov, nikoli osi sidra.'],
  valjcek: ['Valjček z impulznim kamnom', 'valjcek', 'roll', 'Kamen na osi nemirke pri vsakem nihaju vstopi v vilice, odklene sidro in v istem gibu dobi sunek nazaj.', 'Stik traja le okoli 50° celotnega nihaja.', 'Ko vstavljaš nemirko, mora kamen priti med roglja vilic, ne poleg njiju.'],
  nemirka: ['Nemirka', 'nemirka', '', 'Kolo, ki niha sem in tja ter meri čas. Vztrajnost venca in moč lasaste vzmeti določita frekvenco.', 'Do 270 do 310° v vsako smer, običajno 4 Hz (28 800 udarcev na uro).', 'Prenašaj jo skupaj z mostičkom in pusti, da visi na vzmeti le kratek čas. Oba čepa morata pasti v kamna brez pritiska.'],
  lasasta: ['Lasasta vzmet', 'lasasta', '', 'Tanka spirala vedno vrača nemirko v srednjo lego. Notranji konec se vrti z osjo, zunanji je pritrjen na mostiček.', 'Debela je približno 0,03 mm, tanjša od lasu.', 'Navoji morajo biti ravni in enako razmaknjeni. Če se dotikajo, je vzmet namagnetena, mastna ali zvita.'],
  regulator: ['Regulator hoda', 'regulator', '', 'Zatiča ob zunanjem navoju določata dolžino vzmeti, ki zares niha. Krajša vzmet pomeni hitrejšo uro.', 'Premik za širino lasu lahko spremeni hod za več sekund na dan.', 'Premikaj po malem in vsakič izmeri hod na merilniku v več legah.'],
  stopm: ['Zaustavitev sekund', 'stop', 'nem', 'Ob izvleku krone se vzvod nasloni na nemirko in jo ustavi. Tako uro nastaviš na sekundo natančno.', 'Deluje samo z izvlečeno krono.', 'Preveri, da se vzvod v osnovnem položaju nemirke ne dotika.'],
  minutnacev: ['Minutna cev', 'minutnacev', '', 'S trenjem je nataknjena na os minutnega kolesa. Med tekom se vrti z njo, med nastavljanjem pa zdrsne.', '1 obrat na uro.', 'Potisni jo, da začutiš klik, na stik pa daj malo masti. Če je prerahla, kazalci zaostajajo.'],
  kazalcno: ['Kazalčno kolesje', 'kazalcno', '', 'Minutna cev, vmesno kolo in urno kolo skupaj upočasnijo gibanje dvanajstkrat, da se urni kazalec vrti prav.', 'Urno kolo: 1 obrat na 12 ur.', 'Pod številčnico pred urno kolo dodaj tanko vzmetno podložko, če jo mehanizem ima.'],
  datum: ['Datumski obroč', 'datum', '', 'Prst na kolesu, ki se obrne enkrat na dan, okoli polnoči potisne en zob obroča. Skočna vzmet ga postavi točno v okence.', '1 zob od 31 na dan.', 'Kazalca nastavi točno na 12 v trenutku, ko datum preskoči. Datuma ne nastavljaj ročno med 21. in 3. uro.'],
  stevilcnica: ['Številčnica', 'ohisje', 'stevilcnica', 'Pritrjena je z nožicama, ki segata v osnovno ploščo. Na hrbtu nosi le nekaj desetink milimetra debele nožice.', 'Miruje.', 'Drži jo samo za rob in v rokavicah. Vijaka nožic privij izmenično.'],
  pritiskkaz: ['Pritiskanje kazalcev', 'pritiskkaz', '', 'Vsak kazalec sedi na svoji cevi: spodaj urni, nad njim minutni in na vrhu sekundni.', 'Razmik med kazalci je približno 0,2 do 0,3 mm.', 'Urnega in minutnega postavi na 12. Nato zavrti za 12 ur in preveri, da se nikjer ne dotikajo.'],
  kazmeh: ['Gibanje kazalcev', 'kazalci', 'meh', 'Sekundni kazalec dela drobne korake v ritmu sidra, zato se zdi, da skoraj drsi.', '8 korakov na sekundo pri 4 Hz.', 'Če kazalec zastaja vedno na istem mestu, se dotika stekla ali drugega kazalca.'],
  kaztik: ['Gibanje kazalcev', 'kazalci', 'tik', 'Koračni motor premakne sekundni kazalec enkrat na sekundo, vmes pa miruje in varčuje z energijo.', '1 skok po 6° na sekundo.', 'Sekundni kazalec nastavi natančno na črtico, sicer bo vsak skok videti zamaknjen.'],
  kazdrsi: ['Drseči sekundni kazalec', 'kazalci', 'drsi', 'Ker se drsno kolo nikoli ne ustavi, kazalec potuje povsem zvezno in brez tikanja.', '6° na sekundo, brez korakov.', 'Kazalec je dolg in lahek. Pritisni ga točno navpično.'],
  kristal: ['Steklo', 'steklo', '', 'Varuje kazalce in številčnico. Safir je zelo odporen proti praskam, protiodsevna plast pa zmanjša bleščanje.', 'Safir 9, mineralno steklo okoli 5 do 6 po Mohsovi lestvici.', 'Vtisni ga s stiskalnico in ravnim nastavkom. Pred zapiranjem odpihni prah z notranje strani.'],
  tesnilo: ['Tesnila', 'tesnilo', '', 'Gumijasti obroči pod steklom, v kroni in pod pokrovom. Stisnjeni zapolnijo režo in ustavijo vodo.', 'Stisnejo se za približno petino debeline.', 'Rahlo jih namaži s silikonsko mastjo in ob vsakem odprtju ure preveri, da niso razpokana.'],
  ohisje: ['Ohišje in hrbtni pokrov', 'ohisje', '', 'Ohišje objame mehanizem, steklo ga zapre spredaj, pokrov pa zadaj. Med sestavljanjem se plasti zložijo v tem vrstnem redu.', 'Miruje.', 'Mehanizem s številčnico in kazalci položi v ohišje, vstavi gred s krono, na koncu dodaj tesnilo in pokrov.'],
  // avtomatika
  rotor: ['Rotor', 'rotor', '', 'Težka polkrožna utež se zaradi težnosti zasuka ob vsakem gibu zapestja.', 'Za polno navitje je običajno dovolj 650 do 900 obratov na dan.', 'Pritrdi ga zadnjega. Med vrtenjem ne sme drgniti ob mostičke ali pokrov.'],
  lezaj: ['Kroglični ležaj rotorja', 'lezaj', '', 'Drobne kroglice se kotalijo med obročema, zato se rotor zavrti že ob rahlem gibu.', 'Kroglice krožijo približno pol počasneje od rotorja.', 'Ležaja običajno ne oljimo. Če hrešči, ga očisti ali zamenjaj.'],
  menjalni: ['Menjalni kolesi', 'menjalni', '', 'V vsakem kolesu sta zaskočki, ki primeta le v eno smer. Kadar eno kolo drsi, drugo prime, zato oba zasuka rotorja navijata vzmet.', 'Smer se zamenja ob vsakem nihaju rotorja.', 'Kolesi očisti in namaži skupaj v zelo redki mešanici olja. Gosto olje zlepi zaskočki.'],
  redukcija: ['Redukcijsko kolesje', 'redukcija', '', 'Hitre in šibke zasuke rotorja spremeni v počasno in močno vrtenje zapornega kolesa.', 'Na en obrat zapornega kolesa pride sto in več obratov rotorja.', 'Pred montažo rotorja s prstom zavrti prvo kolo: vse se mora premikati gladko.'],
  // kvarčna
  baterija: ['Baterija', 'baterija', '', 'Cink oddaja elektrone, srebrov oksid jih sprejema. Skozi uro tečejo po žici, v bateriji pa krog sklenejo ioni v elektrolitu.', '1,55 V, običajno za 2 do 5 let.', 'Prijemaj jo s plastično pinceto. Kovinska jo sklene na kratko.'],
  kvarc: ['Kristal kremena', 'kvarc', '', 'Kremenove vilice se pod napetostjo ukrivijo, ob upogibu pa same ustvarijo napetost. Vezje jih zato lahko drži v zelo enakomernem nihanju.', '32 768 Hz, kar je 2¹⁵.', 'Kovinskega ohišja ne stiskaj in ga ne segrevaj dolgo. Kristal v njem je krhek.'],
  cip: ['Integrirano vezje', 'cip', '', 'Petnajstkrat zapored razpolovi frekvenco kristala, dokler ne ostane en impulz na sekundo za motor.', '32 768 ÷ 2¹⁵ = 1 Hz.', 'Dotakni se ozemljitve, preden primeš vezje. Statična elektrika ga lahko uniči.'],
  uglas: ['Digitalna uravnava', 'uglas', '', 'Kristal je narejen tako, da malenkost prehiteva. Čip občasno izpusti nekaj nihajev in s tem popravi hod.', 'Običajno ±15 sekund na mesec.', 'Hod se določi v tovarni; pri nekaterih mehanizmih ga nastaviš s kontakti ali programatorjem.'],
  vezje: ['Tiskano vezje', 'vezje', '', 'Poveže baterijo, kristal, čip in tuljavo. Drobni signali tečejo ves čas, močnejši impulz v tuljavo pa enkrat na sekundo.', 'Celotna ura porabi približno 1 mikroamper.', 'Preveri, da kontaktne vzmeti pritiskajo na pozlačene ploskve, in vijake privij enakomerno.'],
  tuljava: ['Tuljava', 'korak', 'tuljava', 'Impulz toka skozi tisoče ovojev bakrene žice namagneti jedro. Smer toka se vsakič obrne.', 'Impulz traja nekaj tisočink sekunde.', 'Izvijač drži stran od navitja. Ena praska prekine žico in motor obstane.'],
  stator: ['Stator', 'korak', 'stator', 'Vodi magnetno polje tuljave okoli rotorja. Zarezi v luknji poskrbita, da rotor vedno miruje malo zamaknjen in se zato vrti le v eno smer.', 'Pola se zamenjata ob vsakem impulzu.', 'Uporabi nemagnetno pinceto. Železni prah v luknji ustavi rotor.'],
  magnet: ['Rotor koračnega motorja', 'korak', 'magnet', 'Majhen trajni magnet se ob vsakem impulzu zasuka za pol obrata in požene kolesje.', '180° na sekundo.', 'Magnet ga vleče k orodju in statorju. Spusti ga naravnost v luknjo.'],
  vmesno: ['Vmesno kolo', 'kvkolesje', 'vmesno', 'Pogosto plastično kolo med rotorjem in sekundnim kolesom. Prvič zmanjša število vrtljajev.', '36° na sekundo.', 'Plastičnih zob ne oljimo.'],
  sekundnok: ['Sekundno kolo', 'kvkolesje', 'sekundnok', 'Ob vsakem koraku motorja se premakne za 6° in nosi sekundni kazalec.', '1 obrat na minuto v 60 korakih.', 'Os mora biti navpična v obeh ležajih, preden pritisneš mostiček.'],
  tretjek: ['Tretje kolo', 'kvkolesje', 'tretjek', 'Od sekundnega kolesa prenese gibanje na minutno, od tam pa gre naprej na kazalce.', '8 obratov na uro.', 'Vstavi ga hkrati s sekundnim kolesom in počasi spusti skupni mostiček.'],
  stop: ['Stop vzvod', 'stop', 'kv', 'Ob izvleku krone ustavi kolo in čipu pove, naj začne sekundo znova. Hkrati varčuje z baterijo.', 'Po vrnitvi krone prvi korak pride čez približno eno sekundo.', 'Konica vzvoda se mora dotakniti kontakta na vezju. Preveri z multimetrom.'],
  // kinetic
  multip: ['Multiplikator', 'multip', '', 'Veliko kolo rotorja žene majhen zobnik, zato se magnet generatorja vrti mnogo hitreje od uteži.', 'Prestava pospeši vrtenje približno stokrat.', 'Zobniki so zelo majhni. Poglej pod lupo, da med zobmi ni nitk.'],
  magnetg: ['Rotor generatorja', 'generator', 'magnetg', 'Magnet se hitro vrti v luknji statorja in v njem ves čas obrača magnetno polje.', 'Do približno 100 000 vrtljajev na minuto.', 'Vstavi ga po statorju in preveri, da se vrti brez drgnjenja.'],
  tuljavag: ['Tuljava generatorja', 'generator', 'tuljavag', 'Spremenljivo magnetno polje v navitju potiska elektrone sem in tja: nastane izmenična napetost.', 'Napetost niha v ritmu rotorja.', 'Upornost tuljave izmeri, preden jo pritrdiš. Neskončna upornost pomeni pretrgano žico.'],
  generator: ['Generator', 'generator', '', 'Magnet, stator in tuljava skupaj spremenijo gibanje roke v električni tok.', 'Do približno 100 000 vrtljajev na minuto.', 'Pritrdi najprej tuljavo, nato stator in na koncu magnet.'],
  usmernik: ['Usmernik', 'usmernik', '', 'Izmenični tok generatorja teče enkrat v eno, enkrat v drugo smer. Diode ga preusmerijo, da akumulator vedno polni v isto. Prikazan je štiridiodni mostič; izvedba v uri je del čipa.', 'Preklopi ob vsaki spremembi polaritete.', 'Je del vezja, zato nima ločene montaže. Preveri kontakte tuljave.'],
  kondenzator: ['Hranilnik energije', 'kondenzator', '', 'V starejših Kinetic urah je kondenzator, v novejših litij-ionska celica. Kondenzator zbira naboj na ploščah in ga počasi oddaja vezju.', 'Polna zaloga traja od nekaj dni do približno šest mesecev, odvisno od modela.', 'Pred delom ga izprazni po navodilih mehanizma. Nikoli ga ne zamenjaj z navadno baterijo.'],
  // spring drive
  carobna: ['Magični vzvod', 'carobna', '', 'Ekscentrični čep na rotorju premika vzvod z dvema rokama. Ena zobato kolesce potiska, druga ga vleče, zato navijata obe smeri.', 'En zob na vsak polobrat rotorja.', 'Obe roki morata z lastno prožnostjo nežno pritiskati na zobe. Ne upogibaj ju.'],
  drsnokolo: ['Drsno kolo', 'drsno', 'drsnokolo', 'Nadomešča sidro in nemirko. Vrti se samo v eno smer, njegov magnet pa hkrati ustvarja malo elektrike.', '8 obratov na sekundo.', 'Magnet drži stran od železnega prahu. Kolo se mora zavrteti že ob rahlem pihu.'],
  statorsd: ['Tuljavi in stator', 'drsno', 'statorsd', 'V tuljavah magnet inducira tok za čip. Ko čip tuljavo sklene, nastane magnetno polje, ki kolo zavre brez dotika.', 'Zavora se vklopi večkrat na sekundo.', 'Žica je izredno tanka. Tuljavi primi samo za jedro.'],
  cipsd: ['Čip z zavoro', 'drsno', 'cipsd', 'Primerja vrtenje drsnega kolesa s kristalom. Če kolo prehiteva, vklopi zavoro, sicer ga pusti prosto.', 'Porabi približno 25 nanovatov.', 'Dela samo, če se kolo vrti, zato ga preizkusi šele z navito vzmetjo.'],
  trisinhro: ['Regulator treh energij', 'trisinhro', '', 'Mehanska energija žene kazalce, malo elektrike napaja čip, magnetna sila pa uravnava hitrost. Baterije ni.', 'Običajno ±1 sekunda na dan ali ±15 sekund na mesec.', 'Ura steče, ko vzmet drsno kolo dovolj pospeši, da se čip zbudi.'],
  // solarna
  prosojna: ['Prosojna številčnica', 'prosojna', '', 'Prepusti del svetlobe do celice, preostanek pa odbije, da številčnica ni videti temna.', 'Odvisno od barve prepusti le del vpadne svetlobe.', 'Med številčnico in celico ne sme ostati prah, ker ga je proti svetlobi videti.'],
  pn: ['Sončna celica', 'pn', '', 'Foton v siliciju izbije elektron in pusti vrzel. Električno polje spoja ju loči, zato skozi zunanji krog steče tok.', 'Približno 0,5 V na celico.', 'Kontakta celice morata pritiskati na vezje. Celice ne upogibaj.'],
  segmenti: ['Segmenti panela', 'segmenti', '', 'En segment ima premalo napetosti za polnjenje, zato jih je več vezanih zaporedno okoli številčnice. Novejši paneli so lahko tudi iz enega kosa.', 'Šest segmentov po 0,5 V da okoli 3 V.', 'Senca na enem segmentu oslabi ves niz, zato naj številčnica ne prekriva roba neenakomerno.'],
  zascita: ['Zaščita polnjenja', 'zascita', '', 'Dioda ponoči prepreči tok nazaj v celico. Ko je akumulator poln, stikalo odvečni tok spelje mimo njega.', 'Vklopi se samodejno pri polni napetosti.', 'Je del vezja. Ure zato ne moreš prenapolniti, lahko pa jo pregreješ pod močno lučjo.'],
  akumulator: ['Litij-ionski akumulator', 'akumulator', '', 'Med polnjenjem se litijevi ioni preselijo v anodo, med praznjenjem pa nazaj v katodo. Elektroni gredo po zunanji žici.', 'Polna zaloga pogosto zadošča za pol leta ali več.', 'Uporabi samo predpisani akumulator. Navadna gumbna baterija bi med polnjenjem lahko puščala.'],
  spanje: ['Varčevalni način', 'spanje', '', 'V temi čip ustavi motor, čas pa šteje naprej. Ko pride svetloba, kazalce hitro premakne na pravi čas. Nimajo ga vsi modeli.', 'Začne se po daljšem času v temi, odvisno od modela.', 'Če nova ura stoji, jo najprej nekaj ur drži na svetlobi, preden iščeš napako.'],
  // termična
  hrbet: ['Topla stran: hrbtni pokrov', 'toplota', 'hrbet', 'Kovinski pokrov se dotika kože in njeno toploto vodi na spodnjo stran modula.', 'Koža na zapestju ima približno 31 do 34 °C.', 'Med pokrov in modul nanesi tanko plast toplotno prevodne paste.'],
  modul: ['Termoelektrični modul', 'toplota', 'modul', 'Toplota teče skozi drobne polprevodniške stebričke. Del nje se spremeni v elektriko.', 'Uporabna razlika v uri je pogosto le okoli 1 °C.', 'Stebrički so krhki. Modul stisni enakomerno in brez zvijanja.'],
  obroc: ['Toplotni izolator', 'toplota', 'obroc', 'Loči topli pokrov od hladnejšega ohišja. Brez njega bi toplota šla mimo modula.', 'Plastika prevaja toploto okoli stokrat slabše od jekla.', 'Kovina pokrova se ne sme nikjer dotikati ohišja, zato preveri celoten obod.'],
  hladna: ['Hladna stran: ohišje', 'toplota', 'hladna', 'Zgornja stran modula je povezana z ohišjem, ki toploto oddaja zraku. Večje in hladnejše kot je, več energije dobiš.', 'Najbolje deluje v hladnem in vetrovnem vremenu.', 'Stična ploskev mora biti gladka in čista, sicer plast zraka ustavi toploto.'],
  seebeck: ['Termočlen', 'seebeck', '', 'Na topli strani se nosilci naboja gibljejo živahneje in se širijo proti hladni. V polprevodniku n so to elektroni, v p vrzeli, zato med koncema nastane napetost.', 'Približno 0,4 mV na par pri razliki 1 °C.', 'Sama izdelava termočlena doma ni praktična; uporabi pripravljen modul iz bizmutovega telurida.'],
  termopil: ['Zaporedni pari', 'termopil', '', 'En par da premalo napetosti, zato jih je v modulu na stotine. Električno so vezani zaporedno, toplotno pa vzporedno.', 'Tisoč parov pri 1 °C da okoli 0,4 V.', 'Izmeri upornost modula pred vgradnjo. Prekinjen spoj ustavi celoten niz.'],
  dvig: ['Dvižni pretvornik', 'dvig', '', 'Stikalo najprej spusti tok v tuljavo, ki nabere energijo. Ko se odpre, tuljava potisne tok naprej z višjo napetostjo.', 'Preklopi se več tisočkrat na sekundo.', 'Preizkusi ga ločeno z nastavljivim napajalnikom, preden ga povežeš z modulom.'],
  merilnik: ['Razlika temperatur', 'merilnik', '', 'Napetost raste z razliko med kožo in okolico. Ko je razlika premajhna, ura teče iz akumulatorja.', 'Približno premo sorazmerno z razliko temperatur.', 'Uro preizkusi na zapestju v hladnem prostoru. Na mizi se ne polni.'],
};
const vh = ['krona', 'gred', 'navijalni', 'drsni', 'vzvod', 'jarem', 'prenos'], vr = ['minutnacev', 'kazalcno'], oh = ['kristal', 'tesnilo', 'ohisje'], kol = ['minutno', 'tretje', 'sekundno'];
const reg = ['sidro', 'kamni', 'valjcek', 'nemirka', 'lasasta', 'regulator', 'stopm'], mot = ['tuljava', 'stator', 'magnet', 'vmesno', 'sekundnok', 'tretjek'], cp = ['kvarc', 'cip', 'uglas', 'vezje'], tail = ['stevilcnica', 'pritiskkaz'];
// mehanizem: [ime, opis, pot energije, deli po vrstnem redu sestavljanja]
const M = {
  rocna: ['Ročno navijanje', 'Energijo daš z vrtenjem krone. Vzmet žene kolesje, sidro in nemirka pa skrbita, da se sprošča enakomerno.', ['krona', 'glavna vzmet', 'kolesje', 'sidro', 'nemirka', 'kazalci'], ['plosca', 'rubin', 'udar', 'osbobna', 'vzmet', 'boben', ...kol, 'sidrnokolo', 'mosticek', ...vh, 'kronsko', 'zaporno', 'zaskocka', ...reg, ...vr, ...tail, 'kazmeh', ...oh]],
  avtomatska: ['Avtomatska', 'Mehanska ura, ki se navija sama. Rotor lovi gibe zapestja, menjalni kolesi pa obe smeri spremenita v navijanje.', ['gib roke', 'rotor', 'menjalni kolesi', 'glavna vzmet', 'nemirka', 'kazalci'], ['plosca', 'rubin', 'udar', 'osbobna', 'uzda', 'boben', ...kol, 'sidrnokolo', 'mosticek', ...vh, 'kronsko', 'zaporno', 'zaskocka', ...reg, 'menjalni', 'redukcija', 'lezaj', 'rotor', ...vr, 'datum', ...tail, 'kazmeh', ...oh]],
  kvarcna: ['Kvarčna', 'Baterija napaja kristal, ki niha 32 768-krat na sekundo. Čip nihaje prešteje in enkrat na sekundo sproži motor.', ['baterija', 'kristal', 'čip', 'tuljava', 'rotor', 'kazalci'], ['plosca', ...vh, ...mot, 'mosticek', 'stop', ...cp, 'baterija', ...vr, 'datum', ...tail, 'kaztik', ...oh]],
  kinetic: ['Kinetic', 'Rotor iz avtomatske ure žene drobno elektrarno. Elektrika se shrani, čas pa meri kvarčni kristal.', ['gib roke', 'rotor', 'generator', 'hranilnik', 'čip', 'motor', 'kazalci'], ['plosca', ...vh, ...mot, 'mosticek', 'stop', 'tuljavag', 'magnetg', 'multip', ...cp, 'usmernik', 'kondenzator', 'lezaj', 'rotor', ...vr, 'datum', ...tail, 'kaztik', ...oh]],
  spring: ['Spring Drive', 'Poganja jo vzmet, uravnava pa kristal. Namesto sidra se vrti drsno kolo, ki ga magnetna zavora drži pri točni hitrosti.', ['rotor', 'glavna vzmet', 'kolesje', 'drsno kolo', 'magnetna zavora', 'kazalci'], ['plosca', 'rubin', 'osbobna', 'uzda', 'boben', ...kol, 'drsnokolo', 'statorsd', 'mosticek', ...vh, 'zaporno', 'zaskocka', 'kvarc', 'cipsd', 'trisinhro', 'carobna', 'lezaj', 'rotor', ...vr, 'datum', ...tail, 'kazdrsi', ...oh]],
  solarna: ['Solarna', 'Kvarčna ura brez menjave baterije na nekaj let. Svetloba pride skozi številčnico, celica pa polni akumulator.', ['svetloba', 'sončna celica', 'akumulator', 'čip', 'motor', 'kazalci'], ['plosca', ...vh, ...mot, 'mosticek', 'stop', ...cp, 'zascita', 'akumulator', 'spanje', ...vr, 'datum', 'pn', 'segmenti', 'prosojna', 'pritiskkaz', 'kaztik', ...oh]],
  termicna: ['Termična', 'Toplota zapestja teče skozi termoelektrični modul v hladnejše ohišje. Majhna napetost se dvigne in polni akumulator, čas pa meri kristal.', ['toplota kože', 'modul', 'dvižni pretvornik', 'akumulator', 'čip', 'motor'], ['plosca', ...vh, ...mot, 'mosticek', 'stop', ...cp, 'dvig', 'akumulator', 'seebeck', 'termopil', 'modul', 'hladna', 'obroc', 'hrbet', 'merilnik', ...vr, ...tail, 'kaztik', 'kristal', 'tesnilo', 'ohisje']],
};

// nariše prizor v platno
function paint(el, scene, focus, main) {
  const w = el.clientWidth, d = Math.min(devicePixelRatio || 1, 2); if (!w) return; const W = Math.round(w * d), H = Math.round(W * .75); if (el.width != W || el.height != H) { el.width = W; el.height = H; }
  c = el.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); const k = W / 400; c.setTransform(k, 0, 0, k, W / 2, H / 2); c.globalAlpha = 1; LB = main; Z = w / 400; FS = Math.min(17, Math.max(13, w * .024)); F = focus; KK = 99; HOV = ''; S[scene]();
}
return { D, M, paint, step: dt => T += dt, set: t => T = t };
})();
