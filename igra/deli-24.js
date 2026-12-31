// Deli, ki jih urar pri tem kalibru razstavi posebej: vzvodi navijanja, mostiček kazalčnega kolesja, ploščica skočnika, obroč številčnice,
// zapori nožic, regulator in razstavljiva amortizerja. Obrisi so iz tehničnega lista (mere-igra.js), višine so razporejene tako, da se deli ne sekajo.
const OBR = (n, x = 0, y = 0) => { const A = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)), l = ETA24S[n].map(P => P.map(q => [q[0] - x, q[1] - y])).sort((a, b) => A(b) - A(a)); return Reg.poly(l[0]).sub(...l.slice(1).map(P => Reg.poly(P))); };
const zavrti = (R, a, x = 0, y = 0) => { const c = Math.cos(a), s = Math.sin(a); return new Reg(R.p.map(P => P.map(q => { const X = q.X - x * SC, Y = q.Y - y * SC; return { X: Math.round(c * X - s * Y + x * SC), Y: Math.round(s * X + c * Y + y * SC) }; }))); };
const zamah = (R, a, x, y) => new Reg().add(...[0, .5, 1].map(t => zavrti(R, a * t, x, y)));
// osi vzvodov, čepi in vijaki (mm)
const L24 = { os5: [8.74, -1.93], os6: [10.89, 1.38], os7: [9.11, -5.64], v8: [9.13, -5.63], c8: [5.37, -3.88], p32: [7.06, .14], v907: [6.55, -2.31], v41: [-6.16, .79], c41: [-7.06, -.48], k36: [-4.13, -.22], k38: [-5.18, -3.47], k35: [6.83, 2.42], k34: [3.53, -.77], zA: [10.04, -6.48], zB: [-10.06, 6.45], odpri: -.3, kot5: .13, kot6: .25, kot7: .061 };
globalThis.IGRA24 = {
  napisi: [['AUTOMATIC', .4, .06, 600], ['25 JEWELS', -.36, .042], ['28 800 vph', -.43, .042]],
  stev: { rf: 12, fl: 1.4, zd: .05 }, lasasta: { rk: 2.23, smL: -1, sk: .972 },
  setp: pull => { const a = L24.kot5 * smooth(.5, 1, pull), [x, y] = L24.os5, X = L24.p32[0] - x, Y = L24.p32[1] - y; return [x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a)]; },
  get datum() { return { z0: .03, zt: [.11, .21], tp: [[8.75, 1], [8, 3.1], [8, 3.9], [8.75, 6]], tz: 4.3, zi: [.1, .155], zq: [.155, .33], zo: [.01, .36], zf: [.12, .2], jreg: OBR('p40'), jz: [.165, .215], vz: -.045, vr: .95 }; },
  // ----- vzvodi navijanja in nastavitve (poz. 5 do 8) -----
  rocice(mv, { zs, rw, lift }) {
    const { os5, os6, os7, v8, c8, p32 } = L24;
    const V = mv.part('vzvod', { name: 'Vzvod nastavitve', info: 'vzvod', lift: lift * .75, mat: 'kaljeno jeklo', dim: [] }).at(...os6, 0); V.add(extrude(OBR('p6', ...os6), .34, .48, .02), X.jekloL); V.add(cyl(.3, .44, 1.2, .03), X.jeklo); V.add(cyl(.11, .46, 1.2, .02), X.jeklo, 10.37 - os6[0], -os6[1]); V.add(cyl(.17, .245, .36, .02), X.jeklo, 9.36 - os6[0], 2.78 - os6[1]);
    const J = mv.part('jarem', { name: 'Jarem', info: 'jarem', lift: lift * .75, mat: 'kaljeno jeklo', dim: [] }).at(...os7, 0); J.add(extrude(OBR('p7', ...os7), .34, .48, .02), X.jekloL); J.add(moved(extrude(Reg.rect(-.1, -.17, .1, .17), .46, zs - rw * .66, .02), 8.82 - os7[0], -os7[1]), X.jeklo);
    const K = mv.part('korvzvod', { name: 'Korekcijski vzvod', info: 'vzvod', lift: lift * .7, mat: 'kaljeno jeklo', dim: [] }).at(...os5, 0); K.add(extrude(OBR('p5', ...os5), .5, .6, .015), X.jekloL); K.add(cyl(.147, .345, .52, .015), X.jeklo, 9.98 - os5[0], -1.82 - os5[1]); K.add(cyl(.185, .18, .52, .02), X.jeklo, p32[0] - os5[0], p32[1] - os5[1]);
    mv.ticks.push((t, C) => { K.r.rotation.z = L24.kot5 * smooth(.5, 1, C.pull); });
    const Z = mv.part('zapah', { name: 'Vzmetni zapah vzvoda', info: 'vzvod', lift: lift * 1.35, mat: 'vzmetno jeklo', dim: [] }); Z.add(extrude(OBR('p8'), .255, .305, .01), X.jekloL); Z.add(cyl(.3, .28, .75, .03), X.jeklo, ...c8);
    screws(mv, 'vijakin', 'Vijak zapaha', [[...v8, .205]], { r: .95, h: .045, rs: .2, len: .5, mat: X.jeklo, lift: lift * 1.7, down: false, matName: 'jeklo' });
    V.zasuk = L24.kot6; J.zasuk = L24.kot7; return [V, J, new Reg()];
  },
  // ----- sloji osnovne plošče: vsak žep je tako globok, kot potrebuje del v njem -----
  sloji({ P0, dk, gr, rb, tail, st }) {
    const { os5, os6, os7, v907, k36, k38, k35, k34, p32, zA, zB } = L24, D = (q, r) => Reg.disc(...q, r), Z = .12;
    const r5 = zamah(OBR('p5'), L24.kot5, ...os5), r6 = zamah(OBR('p6'), L24.kot6, ...os6), r7 = zamah(OBR('p7'), L24.kot7, ...os7), r8 = OBR('p8').add(D(L24.v8, .4)), nst = r5.add(r6, r7).off(Z), vse = nst.add(r8.off(Z)), k32 = D(p32, 1.2).add(D(IGRA24.setp(1), 1.2)), sre = D([0, 0], 3.4);
    const steb = D(v907, .62).sub(D(v907, .22)), o = { bev: .02 };
    const kl = new Reg().add(zamah(OBR('zapA'), L24.odpri, ...zA), zamah(OBR('zapB'), L24.odpri, ...zB)).off(.06);
    return [
      [P0.sub(dk, gr, sre, vse, k32, D(k38, 3.1), D(k35, 1.7), D(k34, .9), ...['p39', 'p41'].map(n => OBR(n).off(.08)), OBR('p42').off(.06)), 0, .1, o],
      [P0.sub(dk, gr, sre, vse, k32, D(k38, 3.1), D(k35, 1.7), D(k34, 2.85), D(k36, 1.45), OBR('p40').off(.14)), .1, .24, { ...o, dodaj: steb }],
      [P0.sub(gr, sre, vse, k32, D(k38, 3.1), D(k35, 1.7), D(k34, 2.85)), .24, .32, { ...o, dodaj: steb }],
      [P0.sub(gr, sre, nst, k32, D(k34, 2.85)), .32, .49, { ...o, dodaj: steb.add(Reg.ring(...os7, .2, .36)) }],
      [P0.sub(gr, sre, r5.off(Z)), .49, .62, { ...o, dodaj: steb.add(D(os5, .27)) }],
      [P0.sub(rb(2), rb(4), tail), .62, 1.05, o], [P0.sub(st, tail, kl), 1.05, 1.42, { bev: .05, seg: 2 }]];
  },
  // ----- deli na strani številčnice in zapora nožic -----
  plosca(mv, pl) {
    const { v907, v41, c41, k36, zA, zB } = L24, P = (id, name) => mv.part(id, { name, info: id, mat: 'jeklo', dim: [] });
    pl.add(tube(.2, .4, .015, .9, .02), X.nikelj, ...v41); pl.add(cyl(.27, .012, .6, .03), X.jeklo, ...c41);
    const b = P('most39', 'Mostiček kazalčnega kolesja'); b.add(extrude(OBR('p39'), .01, .09, .015), X.jekloL);
    const s = screws(mv, 'vijak907', 'Vijak s stopnico', [[...v907, -.045]], { r: .95, h: .05, rs: .2, len: .6, mat: X.jeklo, down: false }); s.add(cyl(.52, .004, .1, .01), X.jeklo, ...v907);
    const p = P('ploscica', 'Ploščica skočnika'); p.add(extrude(OBR('p41').round(.03, .04), .01, .085, .015), X.jekloL); p.add(cyl(.45, .002, .1, .02), X.med, ...k36);
    P('obroc42', 'Obroč pod številčnico').add(extrude(OBR('p42'), -.05, .095, .02), X.med);
    for (const [id, n, q] of [['zatikA', 'zapA', zA], ['zatikB', 'zapB', zB]]) { const h = P(id, 'Zapora nožice številčnice').at(...q, 0); h.add(extrude(OBR(n, ...q), 1.07, 1.3, .03), X.jekloL); h.add(cyl(.26, 1.06, 1.36, .03), X.jeklo); }
  },
  // ----- regulator: nosilec pitona, spodnji in zgornji kazalnik, izsredni vijak za fino nastavitev -----
  regulator(mv, B, b4) {
    b4.add(tube(.8, 1.21, 3.2, 3.6, .03), X.jekloL, ...B);
    const q = mv.part('piton', { name: 'Nosilec pitona', info: 'piton', mat: 'jeklo', dim: [] }).at(...B); q.add(extrude(OBR('nosilec'), 3.25, 3.365, .02), X.jekloL);
    const p = mv.part('regulator', { name: 'Regulator hoda', info: 'regulator', mat: 'jeklo', dim: [] }).at(...B); p.add(extrude(OBR('kaz1'), 3.375, 3.475, .02), X.jekloL); p.add(extrude(OBR('kaz2'), 3.485, 3.585, .02), X.jekloL); for (const d of [-.08, .08]) p.add(cyl(.045, 2.52, 3.4, .01, 12), X.zlato, ...polar(1.95 + d, 151));
    const s = mv.part('pitonc', { name: 'Piton', info: 'piton', mat: 'medenina', dim: [] }).at(...B); s.add(cyl(.16, 2.5, 3.42, .03, 24), X.zlato, ...polar(2.23, 213.9));
  },
  // ----- razstavljiv amortizer: blok, ležišče z luknjastim kamnom, pokrivni kamen, vzmet s tremi kraki -----
  amort(mv, parent, x, y, z, up, r, S) {
    const u = mv.get('udar') || mv.part('udar', { name: 'Zaščita pred udarci', info: 'udar', qty: 0, mat: 'medenina', dim: [] }), rx = up < 0 ? PI : 0, k = r / .82, zas = [0, 120, 240];
    attach(u, parent, lathe([[r * .42, -.46], [r, -.46], [r, .02], [r - .05, .06], [r * .93, .06], [r * .93, -.1], [r * .74, -.12], [r * .72, -.4], [r * .42, -.42], [r * .42, -.46]], 60), X.zlato, x, y, z, rx, 0);
    const P = (id, name, geo, mat) => { const p = mv.part(id + S, { name, info: 'udar', mat: '', dim: [] }).at(x, y, z); for (const [g, m] of [].concat(geo).map((g, i) => [g, [].concat(mat)[i]])) p.add(rx ? moved(g, 0, 0, 0, rx) : g, m); return p; };
    P('lez', 'Ležišče z luknjastim kamnom', [lathe([[r * .4, -.405], [r * .66, -.405], [r * .69, -.37], [r * .69, -.22], [r * .6, -.22], [r * .6, -.3], [r * .4, -.3], [r * .4, -.405]], 48), jewelGeo(r * .41, .062, .1)].map((g, i) => i ? moved(g, 0, 0, -.4) : g), [X.zlato, X.rubin]);
    P('kap', 'Pokrivni kamen', lathe([[0, -.28], [r * .55, -.28], [r * .58, -.255], [r * .58, -.2], [r * .5, -.155], [r * .36, -.122], [r * .18, -.105], [0, -.1]], 48), X.rubin);
    P('lira', 'Vzmet amortizerja', extrude(new Reg(OBR('lira').p.map(Q => Q.map(q => ({ X: q.X * r * 1.08, Y: q.Y * r * 1.08 })))), -.085, -.04, .008), X.lira);
  },
};
