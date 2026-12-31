// ETA 955.112, kvarčna. Ø 25,60 × 2,50 mm (na bateriji 2,57 mm), 7 rubinov, 32 768 Hz, baterija 371.
KAL.kvarcna = () => {
  const R = 12.8, mv = new Mov({ R, H: 2.57, reserve: 24 * 365 * 5, wind0: .92 }), g = 1.7, Rc = 16.5, xw = 8.5, bat = { x: -5.55, y: 4.7 };
  const setw = [{ x: 5.75, y: 0, z: 10, m: .13 }], M = tri([0, 0], 3.64, [5.75, 0], 52 * .13 / 2, 1);
  const e = electro(mv, {
    R, g, Rc, xw, plateMat: X.plocaZ, brMat: X.cotesZ, postMat: X.plocaZ, plateName: 'pozlačena medenina', brName: 'pozlačena medenina', mDir: dirTo([0, 0], M) / RAD, setw, side: -1, iDir: -100, qDir: -128, tDir: 48, crown: [2.6, 2.6],
    date: { ro: 12.45, ri: 10.35, dir: 215, side: 1, jump: 110 },
    coil: { p: [9.05, -119], a: -29, hl: 3.55, cl: 4.75 },
    bat: { ...bat, z0: .47, z1: 2.57, id: 'baterija', name: 'Baterija 371', info: 'baterija', mat: 'srebrov oksid v jeklenem lončku', dim: [['Oznaka', '371 / SR920SW'], ['Premer', '9,50 mm'], ['Višina', '2,10 mm'], ['Napetost', '1,55 V']], text: ['371', 'SR920SW', '1,55 V'] },
    xtal: { c: polar(8.9, 62), a: -28 }, floor: [Reg.disc(bat.x, bat.y, 3.4)],
    pcb: Reg.sector(0, 0, 5.3, 12.1, -72, 84).add(Reg.path([[5.0, 3], [4.85, 0], [5.2, -3]], .9)), chip: [6.6, -6.3], zv: 1.02,
    smd: [[9.2, -4.2, .9, .5, .4, X.plastB], [3.9, -9.2, .5, .9, .4, X.plastR]], pads: [[8.4, 6.4], [10.3, 4.4, .55], [2.3, 7.2, .55], [9.9, -2.4]],
    traces: [[[2.3, 7.2], [4.2, 5.4], [6.2, 4.6], [10.3, 4.4]], [[6.6, -6.3], [9, -5.6], [9.9, -2.4]], [[5.9, -6], [4.75, -2], [4.7, 2], [5.6, 4.7]], [[6.6, -7.2], [8, -8.2], [6.4, -9.6]]],
    bridge: (I, Q, T) => ({ reg: Reg.path([[-1.2, 2.4], [0, 0], T, [4.4, 4.0]], 2.6).add(Reg.path([[0, 0], I, Q, [-4.7, -4.4]], 2.5), Reg.path([[0, 0], [3.6, -2.6]], 2.4), Reg.disc(3.7, -2.7, 1.35), Reg.disc(4.4, 4, 1.35), Reg.disc(-4.8, -4.3, 1.3)).round(.4, .7), scr: [[3.7, -2.7], [4.5, 4.1], [-4.9, -4.3]] }),
    strap: { reg: Reg.path([[-10.9, -1.2], [-9.3, 1.6], [-5.2, 3.2], [-.2, 8.6], [1.2, 10.9]], 1.1).add(Reg.disc(-10.9, -1.2, .85), Reg.disc(1.2, 10.9, .85)).round(.1, .4), z: 2.42, scr: [[-10.9, -1.2], [1.2, 10.9]] }, jewels: 7,
  });
  dialAndHands(mv, { rd: 16.2, rf: 12, baton: 1, col: X.stev, ap: X.kazalJ, hm: X.kazalJ, feet: [150, 325], date: [10.4, -1, 12.3, 1], hands: { rh: .82, rm: .52, rs: .15 }, zh: [.85, 1.2, 1.5], text: [['KVARČNA', .4, .06, 600], ['32 768 Hz', -.36, .042], ['7 RUBINOV', -.43, .042]], hAng: hrA, mAng: minA, sAng: (t, S) => stepT(t, S) / 60 * TAU, secInfo: 'kaztik', lift: -g * 4.4 });
  watchCase(mv, { R: 16.5, Rm: 12.8, hm: 2, zt: 2.95, zb: -2.8, zs: .98, rs: .42, gx: 10, lug: 5, holderMat: 'plastika', holderCol: X.plastB }); return mv;
};
