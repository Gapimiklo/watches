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
