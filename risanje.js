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
