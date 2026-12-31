// ETA / Unitas 6497-1, ročno navijanje. Ø 36,60 × 4,50 mm, 17 rubinov, 18 000 A/h.
const KAL = {};
// skupno: pogon kazalcev iz časa in nastavljanja
const minA = (t, S) => t / 3600 * TAU + S.setAng, hrA = (t, S) => minA(t, S) / 12;
// plošča iz slojev; vdolbine nastanejo iz ovojev vrtečih delov, zato je zračnost povsod preverjena
function plate(mv, o) { const { R, z, cut = [], pocket = new Reg(), floorHoles = [], stem, mat = X.ploca, lift = 0, edge } = o, p = mv.part('plosca', { name: 'Osnovna plošča', info: 'plosca', lift, mat: o.matName || 'rodinirana medenina', dim: [['Premer', mm(R * 2)], ['Debelina', mm(z[3])]] }); const D = edge || Reg.disc(0, 0, R, 220), st = stem ? Reg.rect(stem.x0, -stem.w, stem.x1, stem.w) : new Reg(), sl = stem ? Reg.rect(stem.x1 - .1, -stem.r, R + 1, stem.r) : new Reg(); p.add(extrude(D.sub(mv.clear(0, z[1], .15), pocket, st, sl, ...cut).round(.1, .1), 0, z[1], .06), mat); p.add(extrude(D.sub(st, sl, ...floorHoles, ...cut), z[1], z[2], .01), mat); p.add(extrude(D.sub(mv.clear(z[2], z[3], .18), st, sl, ...cut).round(.12, .12), z[2], z[3], .06, 2), mat); return p; }
// mostiček: noge do plošče, zgoraj plošča z luknjami
function bridge(mv, id, name, reg, o) { const { z0, z1, z2, holes = [], mat = X.cotes, clear = .22, skip = [], stem } = o, p = mv.part(id, { name, info: 'mosticek', lift: o.lift, mat: o.matName || 'rodinirana medenina, ženevske proge', dim: [['Debelina', mm(z2 - z1)], ['Višina z nogami', mm(z2 - z0)]] }); const h = holes.map(q => Reg.disc(q[0], q[1], q[2])); const foot = reg.sub(mv.clear(z0, z1, clear, skip), ...(stem ? [stem] : []), ...h).round(.18, .1); if (foot.p.length) p.add(extrude(foot, z0, z1 + .01, .02), X.nikelj); p.add(extrude(reg.sub(...h, ...(o.cut || []), mv.clear(z1, z2, clear, skip)).round(.2, .15), z1, z2, o.bev ?? .11, 2), mat); return p; }

KAL.rocna = () => {
  const R = 18.3, mv = new Mov({ R, H: 4.5, f: 2.5, reserve: 46, wind0: .82 }), g = 2.2;
  const C = [0, 0], mB = .19, m2 = .15, m3 = .14, m4 = .125, dB = (84 + 12) * mB / 2, rcw = 30 * .24 / 2, rrw = 54 * .24 / 2, W = [9.8, 0], B = tri(C, dB, W, rcw + rrw, 1);
  const T4 = [-9.6, 0], T3 = tri(C, 90 * m2 / 2, T4, 85 * m3 / 2, -1), E = polar(88 * m4 / 2, -75, ...T4);
  // kotne hitrosti iz sidrnega kolesa: vsako kolo je točno v ubiranju
  const eA = t => -mv.esc.ang(t), escR = t => mv.escAng(t), ph = {};
  mv.escAng = t => -escState(t, 2.5, 280, 44, 15).W; // negativna smer
  const a4 = t => -mv.escAng(t) * 8 / 80, a3 = t => -a4(t) * 10 / 75, a2 = t => -a3(t) * 10 / 80, aB = t => -a2(t) * 12 / 84;
  const p43 = meshAng(0, 75, 10, dirTo(T3, T4)), p32 = meshAng(0, 80, 10, dirTo(C, T3)), pE = meshAng(0, 80, 8, dirTo(T4, E)), p2 = meshAng(0, 84, 12, dirTo(B, C));
  // --- strani številčnice: navijanje in kazalci
  motionWorks(mv, { zc: 12, zm: [36, 10], zh: 40, mc: .2, dir: 0, rc: .575, rh: 1, rb: .32, out: [1.05, 1.55], hAng: minA, lift: -g * 3.2 });
  const kp0 = keyless(mv, { Rc: 18.5, zs: 1.7, xw: 13.2, rs: .6, rw: 1.5, nw: 20, mw: .15, rc: 3.3, lc: 3.2, gap: 1.6, side: -1, lift: -g * 2.2, setw: [{ x: 9.6, y: 0, z: 12, m: .2 }] });
  // --- kolesje
  barrel(mv, { x: B[0], y: B[1], z: 84, m: mB, z0: .74, z1: 2.76, zt: [2.2, 2.62], rd: 7.62, L: 460, th: .155, r0: 1.35, za: .42, ang: aB, arb: (t, S) => -S.windAng * 20 / 54, lift: g * 1, sq: { a: 1.5, z0: 3.1, z1: 4.32 }, rate: '1 obrat na 7 ur' });
  wheel(mv, 'minutno', 'Minutno kolo', 0, 0, { w: { z: 80, m: m2, z0: 2.87, z1: 3.03, sp: 5 }, pn: { z: 12, m: mB, z0: 2.05, z1: 2.84, ph: p2 }, ax: [.3, 3.75, .5, .16], ang: a2, lift: g * 2.2, rate: '1 obrat na uro' });
  mv.get('minutno').add(cyl(.32, -1.2, .4, .04), X.jeklo);
  wheel(mv, 'tretje', 'Tretje kolo', ...T3, { w: { z: 75, m: m3, z0: 3.12, z1: 3.26, sp: 5 }, pn: { z: 10, m: m2, z0: 2.55, z1: 3.1, ph: p32 }, ax: [.45, 3.88, .34, .09], ang: a3, lift: g * 2.5, rate: '8 obratov na uro' });
  wheel(mv, 'sekundno', 'Sekundno kolo', ...T4, { w: { z: 80, m: m4, z0: 1.5, z1: 1.64, sp: 5 }, pn: { z: 10, m: m3, z0: 2.85, z1: 3.32, ph: p43 }, ax: [-.95, 3.88, .3, .1], ang: a4, lift: g * 2, rate: '1 obrat na minuto' });
  const es = { x: E[0], y: E[1], N: 15, R: 2.62, dir: -42.5, lf: 3.05, rb: 5.15, f: 2.5, lift: 44, zw: [2.05, 2.24], zf: [2.0, 2.3], zr: [2.42, 2.62], zb: [3.14, 3.74], zh: [3.86, 4.0], axE: [.45, 3.88], axF: [.8, 2.78], axB: [.36, 4.42], pin: { z: 8, m: m4, z0: 1.3, z1: 1.9, ph: pE }, stud: 200, lE: g * 2.2, lF: g * 2.6, lB: g * 4.6, lH: g * 5.4 };
  escapement(mv, es); const Bl = es.B, F = es.F;
  // zaporno in kronsko kolo
  const bw = dirTo(W, B), wA = (t, S) => S.windAng * 20 / 30;
  const cw = mv.part('kronsko', { name: 'Kronsko kolo', info: 'kronsko', lift: g * 6.4, mat: 'jeklo, polžasto brušeno', dim: gearDim(30, .24) }).at(...W); cw.add(extrude(gearReg(30, .24).sub(Reg.disc(0, 0, 1.75)), 3.2, 4.3, .06), X.jekloB); cw.env(rcw + .3, 3.2, 4.3, 0, 0, 'k');
  const cr = mv.part('obrocek', { name: 'Obroček kronskega kolesa', info: 'obrocek', lift: g * 6.9, mat: 'jeklo', dim: [['Premer', mm(4.4)]] }).at(...W); cr.add(extrude(Reg.disc(0, 0, 1.72).sub(Reg.disc(-.8, 0, .3), Reg.disc(.8, 0, .3)), 3.5, 4.3, .03), X.jeklo); cr.add(extrude(Reg.disc(0, 0, 2.2).sub(Reg.disc(-.8, 0, .3), Reg.disc(.8, 0, .3)), 4.3, 4.4, .03), X.jekloB); screws(mv, 'vijakok', 'Vijaka kronskega kolesa', [[W[0] - .8, 0, 4.5], [W[0] + .8, 0, 4.5]], { r: .56, h: .12, rs: .27, len: 1.1, lift: g * 7.6 });
  const rw = mv.part('zaporno', { name: 'Zaporno kolo', info: 'zaporno', lift: g * 6.4, mat: 'jeklo, polžasto brušeno', dim: gearDim(54, .24) }).at(...B); rw.add(extrude(gearReg(54, .24).sub(Reg.rect(-.76, -.76, .76, .76)), 3.98, 4.3, .06), X.jekloB); rw.add(tube(1.5, 1.95, 4.28, 4.33, .02), X.jeklo); screws(mv, 'vijakzk', 'Vijak zapornega kolesa', [[...B, 4.5]], { r: 1.35, h: .18, rs: .5, len: 1, lift: g * 7.6 }); rw.env(rrw + .3, 3.98, 4.3, 0, 0, 'r');
  mv.ticks.push((t, S) => { const a = wA(t, S); cw.r.rotation.z = a; rw.r.rotation.z = meshAng(a, 30, 54, bw); });
  // zaskočka
  const kp = polar(8.15, 12, ...B), kl = mv.part('zaskocka', { name: 'Zaskočka', info: 'zaskocka', lift: g * 6.4, mat: 'jeklo', dim: [['Debelina', mm(.32)]] }).at(...kp), rel = (q, s = 1) => [(q[0] - kp[0]) * s, (q[1] - kp[1]) * s];
  kl.add(extrude(Reg.path([[0, 0], rel(polar(7.15, -6, ...B))], 1.0).add(Reg.disc(0, 0, .95), Reg.poly([rel(polar(7.5, -2, ...B)), rel(polar(6.12, -12.8, ...B)), rel(polar(7.4, -16, ...B))])).round(.08, .15), 3.98, 4.3, .05), X.jekloL); screws(mv, 'vijakza', 'Vijak zaskočke', [[...kp, 4.44]], { r: .62, h: .14, rs: .28, len: .9, lift: g * 7.6 });
  const ks = mv.part('vzmetz', { name: 'Vzmet zaskočke', info: 'zaskocka', lift: g * 6.4, mat: 'vzmetna žica', dim: [['Debelina', mm(.18)]] }); ks.add(extrude(Reg.path([polar(7.9, -12, ...B), polar(8.6, -4, ...B), polar(9.4, 10, ...B), polar(9.2, 24, ...B), polar(8.4, 32, ...B), polar(7.6, 33, ...B)], .18).add(Reg.disc(...polar(7.6, 33, ...B), .32)), 4.0, 4.2, .03), X.lira);
  mv.ticks.push((t, S) => { const f = ((S.windAng * 20 / TAU) % 1 + 1) % 1; kl.r.rotation.z = S.winding ? .075 * Math.sin(PI * f) : 0; });
  // --- plošča in mostički
  const stem = Reg.rect(9.2, -1.72, 14.25, 1.72).add(Reg.rect(14, -.68, 20, .68));
  const pl = plate(mv, { R, z: [0, .5, .72, 1.9], pocket: kp0, stem: { x0: 9.2, x1: 14.25, w: 1.72, r: .68 }, floorHoles: [[C, .55], [T3, .7], [T4, .7], [E, .6], [F, .55], [Bl, 1], [B, .62]].map(([q, r]) => Reg.disc(...q, r)), lift: 0 });
  const gap = .16, O = Reg.disc(0, 0, R - .22, 220), bz = Reg.disc(...Bl, 5.42), ln = [[-3.4, 19], [-2.2, 9], [-2.0, 2.4], [-1.7, -1.9], [.2, -3.4]];
  const right = Reg.poly([...ln, [3.2, -5.4], [6.6, -8.2], [19, -9.6], [19, 19]]), left = Reg.poly([...ln.slice(0, 4), [-3.6, -4.2], [-19, -8.6], [-19, 19]]);
  const jb = Reg.disc(0, 0, 1.7).add(Reg.path([[0, 0], [3, 3]], 2.4)).sub(bz), jt = new Reg().add(Reg.disc(...T3, 1.6), Reg.path([E, [E[0] - 2, E[1] + 2.4]], 2.5), Reg.disc(...E, 1.25)).sub(bz), bb = O.and(right).sub(bz, jt.off(.16)).off(-gap).round(.7, .5).add(jb).round(.1, .3), tb = O.and(left).sub(bz, jb.off(.3)).off(-gap).round(.7, .5).add(jt).sub(jb.off(.3)).round(.1, .3);
  const b1 = bridge(mv, 'most1', 'Mostiček bobna', bb, { z0: 1.9, z1: 3.1, z2: 3.95, stem, lift: g * 5, holes: [[0, 0, .78], [...B, 1.05]], cut: [Reg.disc(...W, rcw + .42), Reg.disc(...W, 1).sub(Reg.disc(...W, 1))], skip: ['zaporno'] });
  const b2 = bridge(mv, 'most2', 'Mostiček kolesja', tb, { z0: 1.9, z1: 3.34, z2: 3.95, lift: g * 4.2, holes: [[...T3, .72], [...T4, .72], [...E, .62]] });
  const pb = Reg.path([polar(1.5, -132.5, ...F), F, polar(2.6, 47.5, ...F)], 1.35).add(Reg.disc(...polar(2.6, 47.5, ...F), 1.05), Reg.disc(...polar(1.7, -132.5, ...F), .9)).round(.2, .3); bridge(mv, 'most3', 'Mostiček sidra', pb, { z0: 1.9, z1: 2.42, z2: 2.86, lift: g * 3.3, holes: [[...F, .5]], clear: .1, skip: ['nemirka', 'sidrnokolo'], bev: .06 });
  const ft = polar(8.6, -28, ...Bl), ck = Reg.path([Bl, polar(5, -28, ...Bl)], 3.2).add(Reg.disc(...Bl, 2.1), O.and(Reg.poly([polar(5.9, -62, ...Bl), polar(5.9, 12, ...Bl), polar(13, 6, ...Bl), polar(13, -56, ...Bl)])).sub(right)).round(.5, .8);
  const b4 = bridge(mv, 'most4', 'Mostiček nemirke', ck, { z0: 1.9, z1: 4.08, z2: 4.4, lift: g * 6.6, holes: [[...Bl, 1.0]], mat: X.cotes, bev: .08 });
  screws(mv, 'vijakim', 'Vijaki mostičkov', [[15.4, 5.2, 4.12], [-.6, 15.6, 4.12], [12.6, -6.9, 4.12], [-14.6, 7.6, 4.12], [-15.2, -4.6, 4.12], [-6.6, 14.6, 4.12]], { r: 1.1, h: .42, rs: .5, len: 1.9, lift: g * 7.2 });
  screws(mv, 'vijakin2', 'Vijak mostička nemirke', [[...ft, 4.5]], { r: 1.1, h: .42, rs: .5, len: 2.2, lift: g * 8.2 }); screws(mv, 'vijaks', 'Vijaka mostička sidra', [[...polar(2.6, 47.5, ...F), 2.98], [...polar(1.7, -132.5, ...F), 2.98]], { r: .62, h: .26, rs: .28, len: 1.1, lift: g * 3.8 });
  regulator(mv, { B: Bl, z: 4.4, r1: es.r1, stud: 200, idx: 158, zh: [3.86, 4.0], lift: g * 7.2 });
  // kamni
  jewels(mv, [[pl, 0, 0, .72, .55, .165, -1], [b1, 0, 0, 3.65, .78, .165], [pl, ...T3, .72, .7, .095, -1], [b2, ...T3, 3.65, .72, .095], [pl, ...T4, .72, .7, .105, -1], [b2, ...T4, 3.65, .72, .105], [pl, ...E, .72, .6, .065, -1], [b2, ...E, 3.65, .62, .065], [pl, ...F, 1.05, .5, .065, -1], [mv.get('most3'), ...F, 2.56, .5, .065]]);
  shock(mv, b4, ...Bl, 4.42, 1, 1); shock(mv, pl, ...Bl, .36, -1, 1);
  // --- številčnica in ohišje
  const sA = (t, S) => a4(t); dialAndHands(mv, { rd: 18.4, sub: [-9.6, 0, 4.4], hands: { rh: 1, rm: .575, rs: .14 }, zh: [.95, 1.42, .72], num: { s: .2, w: 500 }, text: [['ROČNO NAVIJANJE', .42, .052], ['17 RUBINOV', -.4, .042], ['18 000 A/h', -.48, .042]], hAng: hrA, mAng: minA, sAng: sA, secInfo: 'kazmeh', lift: -g * 4.2 });
  watchCase(mv, { R: 18.5, zt: 4.85, zb: -2.85, zs: 1.7, rs: .6 }); mv.sec = sA; return mv;
};
// regulator hoda in držalo lasaste vzmeti
function regulator(mv, o) { const { B, z, r1, stud, idx, zh, lift, k = 1 } = o, p = mv.part('regulator', { name: 'Regulator hoda', info: 'regulator', lift, mat: 'jeklo in medenina', dim: [['Obseg', '± nekaj minut na dan']] }).at(...B); const a = [Math.cos(idx * RAD), Math.sin(idx * RAD)];
  p.add(extrude(Reg.ring(0, 0, 1.02 * k, 1.42 * k).add(Reg.path([polar(1.3, idx), polar(r1 + .35, idx)], .5), Reg.path([polar(1.3, idx + 180), polar(2.5 * k, idx + 180)], .3)).round(.08, .15), z - .02, z + .1, .025), X.jekloL); for (const k of [-.09, .09]) p.add(cyl(.045, zh[0] - .05, z, .01, 12), X.zlato, (r1 + k) * a[0], (r1 + k) * a[1]);
  const q = mv.part('piton', { name: 'Držalo lasaste vzmeti', info: 'piton', lift, mat: 'medenina', dim: [['Premer', mm(.44)]] }).at(...B), s = polar(r1, stud); q.add(extrude(Reg.sector(0, 0, 1.44 * k, 1.72 * k, stud - 60, stud + 60).add(Reg.path([polar(1.6, stud), polar(r1 + .1, stud)], .55), Reg.disc(...s, .42)).round(.06, .1), z - .02, z + .1, .025), X.medP); q.add(cyl(.22, zh[0] - .06, z + .02, .03, 24), X.zlato, ...s); return p; }
