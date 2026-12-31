// Orodja in roka. Orodje se dotakne tja, kamor kaže miška; vse ostalo je posledica dotika.
const TOOLS = {
  roka: { ime: 'Hand' }, pinceta: { ime: 'Tweezers' },
  iz08: { ime: 'Screwdriver 0.80', w: .8, b: '#e3b71f' }, iz10: { ime: 'Screwdriver 1.00', w: 1, b: '#17181a' }, iz12: { ime: 'Screwdriver 1.20', w: 1.2, b: '#b8232b' }, iz16: { ime: 'Screwdriver 1.60', w: 1.6, b: '#6b3f98' }, iz20: { ime: 'Screwdriver 2.00', w: 2, b: '#2d8a4a' },
  palcka: { ime: 'Pegwood' }, rodico: { ime: 'Cleaning putty' }, olj1: { ime: 'Oiler, very fine', kap: .5, b: '#c33' }, olj2: { ime: 'Oiler, medium', kap: 1, b: '#2b62b5' }, olj3: { ime: 'Oiler, large', kap: 1.8, b: '#1d1e20' },
  vtiskac: { ime: 'Pressing tool' }, snemalec: { ime: 'Cannon pinion remover' }, vzvoda: { ime: 'Hand levers with foil' }, noz: { ime: 'Case knife' }, presa: { ime: 'Crystal press' }, kljuc: { ime: 'Case back key' }, pihalnik: { ime: 'Dust blower' },
};
const DOMA = ['pinceta', 'iz08', 'iz10', 'iz12', 'iz16', 'iz20', 'palcka', 'olj1', 'olj2', 'olj3', 'vtiskac', 'snemalec', 'vzvoda', 'noz'];
function gradiOrodja(P) {
  const M = MS, g = id => { const o = TOOLS[id]; o.id = id; o.g = new THREE.Group(); o.g.userData.orodje = o; P.sc.add(o.g); return o.g; };
  // pinceta: dva jeklena kraka, v ravnini orodja se razmikata
  { const o = g('pinceta'); for (const s of [-1, 1]) { const k = Reg.poly([[-.12, 0], [.12, 0], [.7, 14], [2.6, 34], [4.4, 60], [4.4, 104], [3, 118], [-3, 118], [-4.4, 104], [-4.4, 60], [-2.6, 34], [-.7, 14]]), q = extrude(k, 0, .55, .08, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const l = a.getY(i), z = a.getZ(i); a.setXYZ(i, a.getX(i), z * s + s * (.02 + 4.6 * smooth(0, 70, l) - 4.3 * smooth(70, 118, l)), l); } q.computeVertexNormals(); const h = new THREE.Group(); h.position.z = 118; const m = mr(q, M.jekM.clone(), 0, 0, -118); m.material.side = THREE.DoubleSide; h.add(m); o.add(h); (TOOLS.pinceta.kr ||= []).push([h, s]); } }
  for (const id of ['iz08', 'iz10', 'iz12', 'iz16', 'iz20']) { const o = g(id), t = TOOLS[id], w = t.w, d = Math.max(.12, w * .17), rs = Math.max(.7, w * .62); const p = [[-w / 2, 0], [w / 2, 0], [w / 2, 1.6], [rs, 5], [rs, 8], [-rs, 8], [-rs, 5], [-w / 2, 1.6]], q = extrude(Reg.poly(p), -.5, .5, .01, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const l = a.getY(i), z = a.getZ(i) * 2; a.setXYZ(i, a.getX(i), -z * mesaj(d / 2, rs * .7, smooth(1.2, 6, l)), l); } q.computeVertexNormals(); const nr = [[0, 24], [2.2, 24], [2.9, 27]]; for (let i = 0; i < 24; i++) nr.push([i % 2 ? 2.9 : 2.65, 28 + i * 1.6]); nr.push([2.9, 67], [2.4, 69], [2.4, 71], [0, 71]); o.add(mr(q, M.jek), mr(cyl(rs, 6, 25, .1), M.jek), mr(lathe(nr, 28), M.jekM), mr(cyl(2.95, 71, 76, .2), new THREE.MeshStandardMaterial({ color: t.b, roughness: .4 })), mr(lathe([[0, 76], [2, 76], [2, 78], [5, 79], [5.2, 81], [4, 82.4], [0, 82.6]], 36), M.jekM)); }
  { const o = g('palcka'); o.add(mr(lathe([[0, 0], [.13, 0], [.2, .6], [1.6, 14], [1.6, 118], [0, 118]], 20), M.les2)); }
  for (const id of ['olj1', 'olj2', 'olj3']) { const o = g(id), t = TOOLS[id]; o.add(mr(lathe([[0, 0], [.05 * t.kap + .04, .05], [.11 * t.kap + .04, .5], [.05, 1.4], [.09, 8], [.4, 20], [0, 20]], 14), M.jek), mr(lathe([[0, 19], [.9, 20], [1.9, 28], [1.9, 74], [1.2, 80], [0, 81]], 24), new THREE.MeshStandardMaterial({ color: t.b, roughness: .35 }))); t.kaplja = mr(new THREE.SphereGeometry(.12 + .07 * t.kap, 16, 12), new THREE.MeshPhysicalMaterial({ roughness: .03, transparent: true, opacity: .8 }), 0, 0, .3); t.kaplja.visible = false; o.add(t.kaplja); }
  { const o = g('rodico'); o.add(mr(lathe(new THREE.CatmullRomCurve3([[0, 0], [.35, .3], [1.6, 4], [3.8, 9], [4.4, 14], [3, 17.8], [0, 19]].map(q => new V3(q[0], q[1], 0))).getPoints(40).map(q => [Math.max(0, q.x), q.y]), 72), M.rod)); }
  { const o = g('vtiskac'); o.add(mr(lathe([[.32, 0], [1.6, 0], [1.7, 3], [2, 5], [2, 14], [0, 14], [0, .8], [.32, .8]], 32), M.bela), mr(lathe([[0, 14], [3.6, 14], [4.2, 17], [4.2, 58], [6, 60], [6, 66], [0, 67]], 36), M.jekM)); }
  { const o = g('snemalec'); for (const s of [-1, 1]) o.add(mr(moved(extrude(Reg.poly([[.5, 0], [1, 0], [2.2, 10], [4, 30], [4, 58], [2.6, 58], [2.6, 30], [.9, 10], [.5, 1]]), -1, 1, .1, 1), 0, 0, 0, Math.PI / 2, 0, s > 0 ? 0 : Math.PI), M.jekM)); o.add(mr(cyl(3.6, 36, 62, .6), M.crna)); }
  { const o = g('vzvoda'); for (const s of [-1, 1]) { const q = mr(moved(extrude(Reg.poly([[.7, 0], [2.6, 0], [3.4, 3], [4.6, 12], [7, 60], [7, 90], [3.6, 90], [3.6, 60], [2.4, 14], [.7, 1.2]]), -1.1, 1.1, .1, 1), 0, 0, 0, Math.PI / 2, 0, s > 0 ? 0 : Math.PI), M.jekM); o.add(q); } }
  { const o = g('noz'); o.add(mr(moved(extrude(Reg.poly([[-.1, 0], [3.6, 0], [5.4, 9], [5.4, 34], [-5, 34], [-5, 12]]), -.8, .8, .5, 2), 0, 0, 0, Math.PI / 2), M.jek), mr(lathe([[0, 32], [6.6, 32], [7.4, 40], [6.4, 60], [7.2, 86], [5, 94], [0, 95]], 40), M.les2)); }
  { const o = g('presa'); o.add(mr(lathe([[0, 0], [13.6, 0], [14.2, .6], [14.2, 7], [5, 9], [5, 20], [0, 20]], 72), M.bela), mr(cyl(5.2, 20, 62, .8), M.jek), mr(lathe([[0, 62], [20, 62], [21, 64], [21, 70], [19, 73], [0, 74]], 60), M.jekM)); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; o.add(mr(cyl(1.6, 63, 72, .5), M.crna, 20.5 * Math.cos(a), 20.5 * Math.sin(a), 0)); } }
  { const o = g('kljuc'); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; o.add(skat(2, 3.4, 0, 7, M.jek, .2, .1, 0, 0).rotateZ(0)); const q = o.children[o.children.length - 1]; q.position.set(16.9 * Math.cos(a), 16.9 * Math.sin(a), 0); q.rotation.z = a; } o.add(mr(lathe([[8, 7], [21, 7], [21, 12], [14, 14], [9, 20], [9, 64], [6, 68], [0, 68], [0, 20], [8, 14]], 72), M.jekM)); }
  { const o = g('pihalnik'); o.add(mr(lathe([[0, 0], [.6, 0], [1.4, 20], [2.6, 24], [2.6, 27], [9, 32], [14, 44], [14, 56], [9, 68], [0, 72]], 40), M.guma)); }
  // počivalo za orodje
  P.sc.add(skat(178, 118, -2, 1.5, M.usnje, 5, .8, 246, -34)); MIZA.povrsine.push((x, y) => Math.abs(x - 246) < 89 && Math.abs(y + 34) < 59 ? 1.5 : null);
  DOMA.forEach((id, i) => { const t = TOOLS[id], r = { pinceta: 4.6, vzvoda: 7, vtiskac: 6, snemalec: 4, noz: 7 }[id] || 3; t.dom = [167 + i * 10.6 + (i > 9 ? 4 : 0) + (i > 11 ? 5 : 0) + (i > 12 ? 6 : 0), 20, 1.5 + r]; t.lezi = 1; }); TOOLS.kljuc.dom = [368, -40, -2]; TOOLS.presa.dom = [368, -92, -2]; TOOLS.pihalnik.dom = [410, 6, 12]; TOOLS.pihalnik.lezi = 1; TOOLS.rodico.dom = [128, 74, 19]; TOOLS.rodico.obr = 1;
  for (const id in TOOLS) if (TOOLS[id].g) odlozi(TOOLS[id]);
}
function odlozi(t) { t.g.position.set(...t.dom); t.g.rotation.set(t.lezi ? Math.PI / 2 : t.obr ? Math.PI : 0, 0, 0); t.vroki = false; }

// ---------- roka ----------
const H = { o: TOOLS.roka, t: new V3(), z: new V3(), nx: 0, ny: 0, kot: 0, k: null, p: null, dol: false, cas: 0, mx: 0, my: 0, sti: 0 };
const T = new Set(); // pritisnjene tipke
const RAY = new THREE.Raycaster();
const PR = () => IGRA.P;
function vzemi(t) { if (H.k || H.p) return; if (H.o.g) odlozi(H.o); H.o = t; if (t.g) t.vroki = true; H.kot = t.w ? Math.random() * 3 : 0; ZV.prime(); IGRA.naslov(); }
const zarek = () => { RAY.setFromCamera({ x: H.nx, y: H.ny }, PR().cam); return RAY.ray; };
const presek = z => { const r = zarek(), t = (z - r.origin.z) / r.direction.z; return t > 0 && t < 4000 ? new V3().copy(r.origin).addScaledVector(r.direction, t) : null; };
function zadetek() {
  zarek(); const l = []; for (const k of VSI) if (!k.skrit && k !== H.k && !(H.k && k.na && k.koren === H.k)) l.push(k.g); for (const i in MIZA.predmeti) if (MIZA.predmeti[i].g.visible) l.push(MIZA.predmeti[i].g); for (const i in TOOLS) { const t = TOOLS[i]; if (t.g && !t.vroki) l.push(t.g); }
  const h = RAY.intersectObjects(l, true).find(q => q.object.visible && !q.object.userData.duh && !(q.object.geometry.attributes.position.count === 4 && q.object.material.transparent)); const f = presek(0); if (!h) return f && Math.abs(f.x) < 450 ? { p: f } : null;
  let o = h.object; for (; o; o = o.parent) { const u = o.userData; if (u.kos) return { p: h.point, kos: u.kos, m: h.object }; if (u.predmet) return { p: h.point, predmet: u.predmet, m: h.object }; if (u.orodje) return { p: h.point, orodje: u.orodje }; } return { p: h.point };
}
// točka v koordinatah načrta kosa
const vCAD = (k, p) => p.clone().applyMatrix4(k.M(new M4()).invert());

// ----- prijem in nošenje -----
function primi(k, p) {
  if (!VODIC.sme(k)) return false;
  const ov = ovire(k); if (ov.length) { const o = ov[0]; if (o.vrsta === 'stisk' && k.id === 'vzmet' && H.o.id === 'pinceta') { izskoci(k); return false; } H.zadrzan = { k, t: 0 }; ZV.upor(); IGRA.dogodek('zadrzan', k, ov); return false; }
  if (k.na) { const R = k.koren; IGRA.predSnetjem(k); sname(k); }
  H.k = k; H.nizko = 0; k.nx = k.ny = 0; H.gx = k.x - p.x; H.gy = k.y - p.y; H.gz = p.z - k.z; H.dotik = false; zanihaj(k, .3); ZV.prime(); odtis(k, p); return true;
}
// nemirka na lasasti vzmeti zaniha pod mostičkom
function zanihaj(k, a) { const n = k.id === 'kljun' && vSestavu(k, 'nemirka'); if (n) n.nih = [a, a / 3]; }
// gola roka pusti prstni odtis; na ohišju se obriše sam
function odtis(k, p) { if (H.o.id !== 'roka' && H.o.g || IGRA.D?.napr || ['ohisje', 'luneta', 'pokrov', 'gred', 'tesnilo', 'tesnilos'].includes(k.id) || VODIC.on()) return; const l = k.st.odtisi ||= []; if (l.length > 5) return; const c = vCAD(k, p); l.push([+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(3), k.koren.stran, +(Math.random() * 6).toFixed(2)]); k.st.prst = Math.min(1.5, (k.st.prst || 0) + .5); IGRA.kapljice(k); }
// vzmet pri jemanju iz bobna skoči narazen
function izskoci(k) { const R = k.koren, m = k.M(), q = new V3(k.cx, k.cy, 0).applyMatrix4(m); k.sedi = 0; sname(k); k.st.oblika = 'prosta'; IGRA.obnoviVzmet(k); k.x = q.x + 14 + Math.random() * 8; k.y = q.y - 12; poloziNaTla(k); ZV.zdrs(); IGRA.dogodek('vzmet skoči', k); }
function poloziNaTla(k) {
  const s = podpora(k, k.x, k.y); k.z = s.z; k.nx = k.ny = 0; const c = k.karta, o = k.ob; if (k.d.osnova || k.d.vijak || otroci(k).length || k.d.leze || k.d.gred || k.R > 11.6) return; // velike ploskve ležijo ravno
  if (s.R) return; const r = mirna(c.vzorci(k.stran), null, 1, lega(0, 0, 0, k.cx, k.stran * k.cy), o.tx, k.stran * o.ty, 0); const cs = Math.cos(k.yaw), sn = Math.sin(k.yaw); k.nx = cs * r.nx - sn * r.ny; k.ny = sn * r.nx + cs * r.ny; k.z = s.z + Math.max(0, r.h + k.zlow + r.nx * (k.cx - r.tx) + r.ny * (k.stran * k.cy - r.ty));
}
function spusti() {
  const k = H.k; H.k = null; if (!k) return; let s = podpora(k, k.x, k.y); const pad = k.z - s.z;
  if (pad > 5 && !otroci(k).length && !k.d.osnova) { k.x += (Math.random() - .5) * pad * .3; k.y += (Math.random() - .5) * pad * .3; if (Math.random() < .3) k.stran *= -1; if (k.d.kolo && pad > 60) k.st.cep = 1; s = podpora(k, k.x, k.y); } else if (pad > 25 && k.d.osnova && k.id !== 'boben') { const n = vSestavu(k, 'nemirka'); if (n) { n.st.cep = 1; ZV.poci(); } }
  k.z = s.z; const S = s.s; if (S && (S.L <= S.os + .02 || (S.cak.length && S.L <= .21))) { vgradi(k, S); IGRA.posajen(k, S); if (k.d.stisk || k.d.vijak) ZV.odlozi(.3); else ZV.sede(); if (S.cak.length) k.caka = 1; } else { poloziNaTla(k); ZV.odlozi(k.R > 9 ? 2 : .5); if (!s.R) IGRA.odlozen(k); } IGRA.shrani = 1;
}
function obrni(k) { // nepritrjeni kosi pri obračanju odpadejo
  const R = k, T0 = drevo(R).filter(q => q !== R), pr = new Map(), drzan = q => { if (pr.has(q)) return pr.get(q); pr.set(q, false); let v = false; if (q.d.stalen || q.id === 'tesnilos') v = true; else if (q.d.bajonet) v = zapet(q); else if (q.d.vijak) v = q.odvit < q.d.vijak.obrati - .3; else if (q.d.gred || q.d.stisk) v = !!q.sedi; else { const f = stranK(q); v = T0.some(w => w.d.vijak && w.d.vijak.drzi === q.id && w.odvit < w.d.vijak.obrati - .3) || T0.some(w => w !== q && !w.d.vijak && (stranK(w) === f && w.d.red > q.d.red && krije(w, q) && w.lift < .1 && drzan(w))) || ((q.id === 'drsni' || q.id === 'navijalni') && T0.some(w => w.d.gred && w.sedi)) || q.id === 'stevilcnica' || (q.id === 'plosca' && T0.some(w => w.d.gred && w.sedi)); } pr.set(q, v); return v; };
  const pada = T0.filter(q => stranK(q) === R.stran && !drzan(q)); zanihaj(k, .34); k.stran *= -1; k.yaw = -k.yaw; k.vrt = Math.PI; k.ver++;
  for (const q of pada) { const n = q.na; sname(q); q.stran = Math.random() < .5 ? 1 : -1; const a = Math.random() * TAU2, r = k.Rs + 5 + Math.random() * 16; q.x = k.x + r * Math.cos(a); q.y = k.y + r * Math.sin(a); poloziNaTla(q); } if (pada.length) { ZV.odlozi(2); IGRA.dogodek('odpadli', k, pada); }
}
// premik vzdolž mize; ob oviri kos zdrsne vzdolž nje ali obstane
function premik(k, X, Y, dt) {
  let dx = X - k.x, dy = Y - k.y; const d = Math.hypot(dx, dy); if (d < 1e-4) return; const naj = 14 * PR().C.d * dt + .02, f = Math.min(1, naj / d); dx *= f; dy *= f; const s0 = podpora(k, k.x, k.y), prost = !H.nizko || k.z - s0.z > .35, n = Math.min(prost ? 2 : 5, Math.max(1, Math.ceil(Math.hypot(dx, dy) / .12)));
  for (let i = 0; i < n; i++) { const x = k.x + dx / n, y = k.y + dy / n, da = (a, b) => { const s = podpora(k, a, b); if (s.z <= k.z + .004) { k.x = a; k.y = b; return true; } const v = s.z - k.z; if (prost || v > 2.4) { k.z = s.z + .5; k.x = a; k.y = b; return true; } return false; }; if (!da(x, y) && !da(x, k.y) && !da(k.x, y)) break; }
}
const drget = t => [Math.sin(t * 51.3) * .5 + Math.sin(t * 33.7 + 1) * .7 + Math.sin(t * 7.1) * .8, Math.sin(t * 47.9 + 2) * .5 + Math.sin(t * 29.1) * .7 + Math.sin(t * 6.3 + 1) * .8];
function nesi(dt) {
  const k = H.k, C = PR().C, mir = T.has('Space'); if (VODIC.magnet(k, dt)) return; if (k.d.gred && gredTik(k, dt)) return; const pr = presek(k.z + H.gz); if (pr) { const a = (H.dotik ? .006 : .014) * (mir ? .12 : 1) * omej(C.d / 60, .5, 1.6), [tx, ty] = drget(H.cas); premik(k, pr.x + H.gx + tx * a, pr.y + H.gy + ty * a, dt); }
  const poc = T.has('ShiftLeft') || T.has('ShiftRight'), s = podpora(k, k.x, k.y), gap = k.z - s.z, z0 = k.z; if (T.has('KeyW')) k.z += dt * omej(gap * 3 + 2, 2, 160) * (poc ? .25 : 1); H.dotik = gap < .02; if (T.has('KeyS') && gap < .3) H.nizko = 1; else if (gap > .35) H.nizko = 0;
  if (T.has('KeyS')) { if (gap > .003) { k.z = Math.max(s.z, k.z - dt * omej(gap * 3, .9, 220) * (poc ? .3 : 1)); if (k.z - s.z < .004 && !H.bil) { ZV.udar(3800, .015, .08); } } else if (s.s && s.s.L > s.s.os + .004 && (s.s.gx || s.s.gy || s.s.gr)) { const l = Math.hypot(s.s.gx, s.s.gy) || 1, R = s.s.R, c = Math.cos(R.yaw), n = Math.sin(R.yaw), v = Math.min(l, .5 * dt) / l, gx = s.s.gx * v, gy = s.s.gy * v; k.x += c * gx - n * gy; k.y += n * gx + c * gy; k.yaw += omej(s.s.gr, -1, 1) * dt * .15; } }
  if (k.z !== z0) { const a = presek(z0 + H.gz), b = presek(k.z + H.gz); if (a && b) { H.gx += a.x - b.x; H.gy += a.y - b.y; } } // navpični gib je res navpičen
  const r = (T.has('KeyA') ? 1 : 0) - (T.has('KeyD') ? 1 : 0); if (r) { const y = k.yaw + r * dt * (poc ? .22 : 1.7); if (podpora(k, k.x, k.y, y).z <= k.z + .004) k.yaw = y; }
  { const N = k.id === 'kljun' && vSestavu(k, 'nemirka'); if (N?.nih) { const q = N.nih, a = Math.exp(-dt * (mir ? 2.6 : 1.5)), h = .9 * dt * 22, c = Math.cos(h), n = Math.sin(h); N.nih = [(q[0] * c - q[1] * n) * a, (q[0] * n + q[1] * c) * a]; } }
}
// ----- navijalna gred: konica mora najti luknjo, nato gre samo še naravnost -----
function gredTik(k, dt) {
  for (const R of VSI) { if (R.na || R === k) continue; const pl = vSestavu(R, 'plosca'); if (!pl) continue; const inv = R.M(new M4()).invert(), m = k.M(new M4()), c = new V3(k.cx, 0, 1.46).applyMatrix4(m).applyMatrix4(inv), d = new V3(k.cx + 1, 0, 1.46).applyMatrix4(m).applyMatrix4(inv).sub(c), ex = c.x - k.cx, vhod = R.id === 'ohisje' ? 11.2 : 5.4; if (ex > vhod + 6 || ex < -1 || Math.abs(c.y) > 5 || Math.abs(c.z - 1.46) > 4) { k.vl = 0; continue; }
    const pr = presek(k.z + H.gz); if (!pr) return true; const W = new V3(pr.x + H.gx, pr.y + H.gy, k.z).applyMatrix4(inv), cilj = W.x - k.cx + (k.stran === R.stran ? 0 : 0), rav = Math.abs(Math.atan2(d.y, d.x)) < .14 && Math.abs(c.y) < .24 && Math.abs(c.z - 1.46) < .4;
    if (!k.vl) { if (ex > vhod || !rav) { // pred luknjo gre gred prosto; če ni poravnana, se konica upre ob rob
        const h = (T.has('Space') ? 8 : 45) * dt, x = ex + omej(cilj - ex, -h, h), y = c.y + omej(W.y - c.y, -h, h), meja = rav ? vhod - .01 : vhod + .05, q = new V3(Math.max(x, Math.min(ex, meja)) - ex, y - c.y, 0).transformDirection(R.M()).multiplyScalar(Math.hypot(Math.max(x, Math.min(ex, meja)) - ex, y - c.y)); k.x += q.x; k.y += q.y; if (x < vhod && !rav && !H.uprt) { H.uprt = 1; ZV.upor(); } if (x > vhod + .5) H.uprt = 0; visinaGredi(k, dt); return true; } k.vl = 1; ZV.udar(3000, .02, .12); }
    const n = Math.max(cilj, 0), nx = ex + omej(n - ex, -40 * dt, 40 * dt); const zas = !pl.gredProsta && vSestavu(R, 'vzvod'); const q = new V3(k.cx + nx, 0, R.stran > 0 ? 1.46 : 1.46).applyMatrix4(R.M()); k.x = q.x; k.y = q.y; k.yaw = R.stran === k.stran ? R.yaw : R.yaw; k.z = q.z - (new V3(k.cx, 0, 1.46).applyMatrix4(k.M()).z - k.z); if (nx > vhod + .1) k.vl = 0;
    if (nx < .03 && cilj < -.15) { k.na = pl; k.dx = k.dy = k.fi = k.lift = 0; k.sedi = 1; k.vl = 0; pl.gredProsta = 0; pristej(k); H.k = null; IGRA.posajen(k, {}); zas ? ZV.vtis() : ZV.odlozi(.4); IGRA.shrani = 1; } return true; }
  return false;
}
function visinaGredi(k, dt) { const v = dt * (T.has('ShiftLeft') || T.has('ShiftRight') ? .7 : 4), s = (T.has('KeyA') ? 1 : 0) - (T.has('KeyD') ? 1 : 0); if (T.has('KeyW')) k.z += v; if (T.has('KeyS')) k.z -= v; k.yaw += s * v * .35; }

// ----- vijačenje -----
const zareza = k => { const m = k.ms[0], e = LOK.multiplyMatrices(k.g.matrix, m.matrix).elements; return Math.atan2(e[1], e[0]); };
const polk = a => { a = (a + Math.PI / 2) % Math.PI; if (a < 0) a += Math.PI; return a - Math.PI / 2; };
function zacniVij(k, p) { const c = new V3(k.d.vijak.x, k.d.vijak.y, 0).applyMatrix4(k.M()), off = Math.hypot(p.x - c.x, p.y - c.y); H.vij = { k, off, noter: 0, r: k.karta.w * PX / 2 }; H.sidro = p.clone(); H.sidL = k.lift; }
function vij(d) { // d = zasuk orodja, od zgoraj gledano; pozitivno v nasprotni smeri urinega kazalca
  const V = H.vij, k = V.k, v = k.d.vijak; if (!v) return; const o = H.o, lomljen = k.st.zlomljen;
  if (!V.noter) { H.kot += d; if (lomljen) return; if (v.kljuc) { if (V.off < 1.6) V.noter = 1; return; } if (V.off > V.r * .5) { return; } if (o.w > v.w * 1.2) { if (Math.random() < .02) { k.st.praske = (k.st.praske || 0) + 1; ZV.zdrs(); } return; } if (Math.abs(polk(H.kot - zareza(k))) < .12) { V.noter = 1; H.kot = H.kot - polk(H.kot - zareza(k)); ZV.zarezo(); } return; }
  const nav = v.levi ? d : -d, c = v.drzi && vSestavu(k.koren, v.drzi), meja = c && v.korak && !v.kljuc && c.lift > .02 ? c.lift / v.korak : 0, zdrsne = () => { V.noter = 0; k.st.praske = (k.st.praske || 0) + 1; ZV.zdrs(); }; let gib = 0; // nav > 0 privija
  if (nav > 0) {
    const prosto = Math.min(nav, Math.max(0, k.odvit - meja) * TAU2); k.odvit -= prosto / TAU2; let e = 0; if (nav > prosto) { e = (nav - prosto) * Math.exp(-k.navor / 42); k.navor += e / RAD; } else k.navor = 0; gib = prosto + e; ZV.tok('vij', k.navor > 0 ? omej(k.navor / 90) * .12 : .02, 500 + k.navor * 8, 6);
    if (v.stalen) k.navor = Math.min(k.navor, 30); else if (VODIC.on()) k.navor = Math.min(k.navor, v.kljuc ? 90 : 55); else { if (!v.kljuc && o.w < v.w * .72 && k.navor > 14) zdrsne(); if (c && c.caka && k.navor > 34) IGRA.zlomiCepe(c); if (k.navor > (v.kljuc ? 160 : 98)) { k.st.zlomljen = 1; k.navor = 0; k.odvit = v.obrati; V.noter = 0; ZV.poci(); IGRA.dogodek('vijak počen', k); if (!v.kljuc) IGRA.odvit(k); IGRA.shrani = 1; return; } }
  } else {
    let q = -nav; if (k.navor > 0) { if (!v.kljuc && o.w < v.w * .72 && k.navor > 14) return zdrsne(); const e = Math.min(k.navor, q / RAD * 2.2), u = e * RAD / 2.2; k.navor -= e; gib = u * .4; q -= u; if (k.navor <= 0) ZV.udar(1500, .02, .2, 2100); }
    const pr = k.odvit; k.odvit = Math.min(v.obrati, k.odvit + q / TAU2); gib += v.stalen ? (k.odvit - pr) * TAU2 : q; if (k.odvit >= v.obrati && pr < v.obrati && !v.stalen) { ZV.udar(3600, .02, .14); IGRA.odvit(k); }
  }
  gib *= Math.sign(d);
  H.kot += gib; k.fi += k.koren.stran * gib; k.lift = k.odvit * v.korak; IGRA.shrani = 1;
}

const blizu = (R, p, [x, y], r) => { const q = vCAD(R, p); return Math.hypot(q.x - x, q.y - y) < r; };
// kam je treba pritisniti, da se kos vtisne
const mestoPritiska = q => { const [x, y] = q.d.pritisk || [q.cx, q.cy]; return new V3(x, y, 0).applyMatrix4(q.M()); };
// ----- pritisk miške -----
function dol(z) {
  H.dol = false; H.dt = 0; H.zz = z; H.sx = H.mx; H.sy = H.my; if (VODIC.dol(z)) return; H.dol = true; if (!z) return; const { kos: k, predmet: q, orodje, p } = z;
  if (orodje?.id === 'rodico' && H.o.kaplja) { H.o.kaplja.visible = false; H.o.kaplja.scale.setScalar(1); H.o.maz = null; ZV.kane(); IGRA.naslov(); H.dol = false; return; } if (orodje) { vzemi(orodje); H.dol = false; return; } if (q && IGRA.naprava(q, z)) { H.dol = false; return; }
  const id = H.o.id || 'roka'; if (!k) { if (id[0] === 'o' && q?.olje) { if (H.o.kaplja) { const v = q.olje; H.o.maz = H.o.maz && H.o.maz !== v && H.o.kaplja.visible ? 'mesano' : v; H.o.kaplja.visible = true; H.o.kaplja.material.color.set(OLJA[v].c); ZV.kane(); } } if (id === 'pihalnik') pihni(p); if (id === 'roka' && q?.nosi) { H.p = q; MIZA.nosim = q; H.gx = q.x - p.x; H.gy = q.y - p.y; H.vsebina = q.id === 'kosara' ? VSI.filter(k => !k.na && !k.skrit && Math.abs(k.x - q.x) < q0w && Math.abs(k.y - q.y) < q0h).map(k => [k, k.x - q.x, k.y - q.y, k.z - q.z]) : []; ZV.prime(); } return; }
  const c = vCAD(k, p), R = k.koren;
  if (id === 'roka') {
    if (k.id === 'gred' && k.na) { const pl = k.na; if (pl.gredProsta) { sname(k); H.k = k; k.vl = 1; H.gx = k.x - p.x; H.gy = k.y - p.y; H.gz = p.z - k.z; ZV.prime(); return; } H.kr = { k, dx: 0, dy: 0, mode: null }; return; }
    if (k.id === 'rotor' && k.na && trda(k) && ovire(k).length) { H.rot = { k, a: Math.atan2(p.y - H.t.y, p.x) }; const o = new V3(0, 0, 0).applyMatrix4(k.M()); H.rot.o = o; H.rot.a = Math.atan2(p.y - o.y, p.x - o.x); return; }
    if (k.id === 'pokrov' && k.na && ovire(k).length) { zacniVij(k, p); H.vij.roka = 1; H.vij.noter = 1; return; }
    const lu = k.na && vSestavu(R, 'luneta'); if (lu && lu.na && drevo(lu).includes(k) && !ovire(lu).length) { primi(lu, p); return; }
    if (k.d.stisk && k.na && !k.sedi && k.id === 'pokrovb') { H.pritisk = { k }; return; }
    const pl = k.na && R.id === 'ohisje' && k !== R && vSestavu(R, 'plosca'); const t = k.na && k.R > 9 && !k.d.osnova && !['stevilcnica', 'datum'].includes(k.id) && !ovire(k).length ? k : pl && drevo(pl).includes(k) && !ovire(pl).length ? pl : k.na && R.d.osnova ? R : k; if (t.R < 5.6 && !t.d.gred && !otroci(t).length) { IGRA.dogodek('premajhno', t); ZV.upor(); return; } primi(t, p); return;
  }
  if (id === 'pinceta') { H.sti = 1; if (k.d.med && k.na) { H.rin = { k, p: p.clone() }; return; } if (k.id === 'gred' && k.na && k.na.gredProsta) { sname(k); H.k = k; k.vl = 1; H.gx = k.x - p.x; H.gy = k.y - p.y; H.gz = p.z - k.z; return; } const bo = ['pokrovb', 'osbobna', 'vzmet'].includes(k.id) && k.na, t = bo && vSestavu(k.na, 'pokrovb')?.sedi ? k.na : k; if (t.d.osnova && t.Rs > 11 && ['plosca', 'ohisje'].includes(t.id)) { ZV.upor(); return; } primi(t, p); return; }
  if (H.o.w) { if (k.d.med && k.na) { H.rin = { k, p: p.clone() }; return; } { const n = vSestavu(R, 'nemirka'); if (n && n.sedi && n.na === R && R.stran < 0 && H.o.w <= 1 && blizu(R, p, n.d.pritisk, .7)) { H.pritisk = { k: n, sne: 1 }; return; } } if (k.id === 'pokrovb' && k.sedi && !k.koren.d.vohisje) { if (H.o.w <= 1.21) { H.pritisk = { k, sne: 1 }; } return; } if (k.d.vijak && !k.d.vijak.kljuc && k.na) zacniVij(k, p); else { IGRA.praska(k, p); } return; }
  if (id === 'kljuc') { if (k.id === 'pokrov' && k.na) zacniVij(k, p); return; }
  if (id === 'noz') { const l = vSestavu(R, 'luneta'); if (l?.na && l.sedi && R.stran < 0 && ['luneta', 'steklo', 'ohisje', 'tesnilos'].includes(k.id)) H.pritisk = { k: l, sne: 1 }; else IGRA.praska(k, p); return; }
  if (id === 'presa') { const s = vSestavu(R, 'steklo'), l = R.id === 'ohisje' && vSestavu(R, 'luneta'); if (R.id === 'luneta' && s) H.pritisk = { k: s, sne: s.sedi ? 1 : 0 }; else if (l && !l.sedi && R.stran < 0) H.pritisk = { k: l }; else if (l?.sedi && s) IGRA.dogodek('steklo v ohišju', s); return; }
  if (id === 'vtiskac') { const na = drevo(R).filter(q => q.d.stisk && q.na && !q.sedi && (q.d.stran || 1) === R.stran && !['luneta', 'steklo'].includes(q.d.stisk) && Math.hypot(...(o => [p.x - o.x, p.y - o.y])(mestoPritiska(q))) < (q.d.pritisk ? .9 : q.d.stisk === 'kazalec' ? 1.2 : q.R + .4)).pop(); if (na) { const o = mestoPritiska(na); H.pritisk = { k: na, off: Math.hypot(p.x - o.x, p.y - o.y) }; } return; }
  if (id === 'vzvoda') { if (k.d.stisk === 'kazalec' && k.sedi) H.pritisk = { k: ['ksekundni', 'kminutni', 'kurni'].map(i => vSestavu(R, i)).find(Boolean), sne: 1 }; return; }
  if (id === 'snemalec') { if (k.id === 'cev' && k.sedi && !ovire(k).some(o => o.vrsta !== 'stisk')) H.pritisk = { k, sne: 1 }; return; }
  if (id === 'pihalnik') { pihni(p); return; } if (id === 'rodico') { masa(k, c, R); return; }
  if (id.startsWith('olj')) { const t = H.o; if (!t.kaplja.visible) return; const s = R.stran; let w = namazi(k, c.x, c.y, s, t.maz, t.kap * .9, 1); if (!w && k.na && ['minutno', 'tretje', 'sekundno', 'sidrnokolo', 'sidro', 'nemirka', 'osbobna', 'boben', 'menjA', 'menjB', 'reduk', 'pogon'].includes(k.id)) for (const q in TOCKE) { const T = TOCKE[q], m = T[0] !== k.id && Math.hypot(T[1] - c.x, T[2] - c.y) < .5 && vSestavu(R, T[0]); if (m && !w) w = namazi(m, c.x, c.y, s, t.maz, t.kap * .9, 1); } if (!w) k.st.polito = (k.st.polito || 0) + t.kap * .9; (k.st.kaplje ||= []).push([+c.x.toFixed(3), +c.y.toFixed(3), +c.z.toFixed(3), s, .1 + .09 * t.kap, OLJA[t.maz]?.c || '#6b5a3a', w]); IGRA.kapljice(k); t.kaplja.scale.multiplyScalar(.72); if (t.kaplja.scale.x < .35) { t.kaplja.visible = false; t.maz = null; t.kaplja.scale.setScalar(1); } ZV.kane(); IGRA.shrani = 1; return; }
  if (id === 'palcka') {
    if (Math.hypot(c.x - GUMB[0], c.y - GUMB[1]) < .75 && R.stran > 0 && vSestavu(R, 'plosca') && ['most1', 'plosca', 'vzvod'].includes(k.id)) { const pl = vSestavu(R, 'plosca'), g = vSestavu(R, 'gred'); if (g && g.sedi) { if (IGRA.S.pull > .9 && Math.random() < .5) { IGRA.dogodek('vzvod izpadel', g); } pl.gredProsta = 1; pl.gredT = H.cas; ZV.udar(2300, .03, .3); } return; }
    { const n = vSestavu(R, 'nemirka'); if (n && !n.sedi && n.na === R && blizu(R, p, n.d.pritisk, .7)) { H.pritisk = { k: n }; return; } }
    if (k.id === 'zaskocka' && trda(k)) { H.zask = { k }; return; } H.rin = { k, p: p.clone(), del: z.m?.src?.userData.part?.id };
  }
}
const q0w = 75, q0h = 43;
const zracno = k => !(vSestavu(k.koren, 'steklo') && k.koren.id === 'ohisje' && vSestavu(k.koren, 'plosca')); // do številčnice pod steklom zrak ne pride
function pihni(p) { ZV.veter(); for (const k of VSI) { if (k.skrit) continue; const w = new V3(k.cx, k.cy, 0).applyMatrix4(k.M()), d = Math.hypot(w.x - p.x, w.y - p.y); if (d < 24) { if (k.st.prasnice?.length && zracno(k)) { k.st.prasnice = k.st.prasnice.filter(() => Math.random() < .25); IGRA.kapljice(k); IGRA.shrani = 1; } if (!k.na && k !== H.k && d < 14 && k.R < 2.2 && MIZA.visina(k.x, k.y) < 1) { const a = Math.atan2(w.y - p.y, w.x - p.x), r = 10 + Math.random() * 25; k.x += r * Math.cos(a); k.y += r * Math.sin(a); poloziNaTla(k); } } } }
function masa(k, c, R) { ZV.kane(); for (const n of ['odtisi', 'prasnice']) { const L = k.st[n]; if (!L) continue; const j = L.findIndex(q => Math.hypot(q[0] - c.x, q[1] - c.y) < (n === 'odtisi' ? 3 : 1.6)); if (j >= 0) L.splice(j, 1); } const l = k.st.kaplje || [], i = l.findIndex(q => Math.hypot(q[0] - c.x, q[1] - c.y) < .7); if (i >= 0) { const q = l.splice(i, 1)[0]; if (q[6]) { const o = k.st.olje[q[6]]; if (o) { o.kol -= .8; if (o.kol <= .1) delete k.st.olje[q[6]]; } } else k.st.polito = Math.max(0, (k.st.polito || 0) - .9); IGRA.kapljice(k); } k.st.prst = k.st.odtisi?.length ? Math.max(0, (k.st.prst || 0) - .5) : 0; IGRA.kapljice(k); IGRA.shrani = 1; }

function vleci(dx, dy) { // premik miške ob pritisnjeni tipki, v pikah
  if (VODIC.vleci(dx)) return;
  if (H.vij) { const d = -dx * (H.vij.k.d.vijak.kljuc ? .5 : .85) * RAD; const k = H.vij.k; if (H.vij.roka && (k.navor > 6 || (d < 0 && k.odvit <= .02))) { ZV.upor(); return; } const n = Math.ceil(Math.abs(d) / .1); for (let i = 0; i < n && H.vij; i++) vij(d / n); if (H.vij?.roka) k.navor = Math.min(k.navor, 5); return; }
  if (H.kr) krona(dx, dy); if (H.rin) rini();
}
function krona(dx, dy) {
  const K = H.kr, k = K.k, S = IGRA.S; K.dx += dx; K.dy += dy; const m = k.M(), a = new V3(16, 0, 1.46).applyMatrix4(m).project(PR().cam), b = new V3(24, 0, 1.46).applyMatrix4(m).project(PR().cam); let ax = (b.x - a.x) * innerWidth, ay = -(b.y - a.y) * innerHeight; const l = Math.hypot(ax, ay) || 1; ax /= l; ay /= l; const vz = K.dx * ax + K.dy * ay, pr = -K.dx * ay + K.dy * ax;
  if (!K.mode && Math.hypot(K.dx, K.dy) > 7) K.mode = Math.abs(vz) > Math.abs(pr) * 1.3 ? 'vlek' : 'vrti'; if (K.mode === 'vlek') { if (Math.abs(vz) > 26 && !K.st) { const n = omej(S.pull + Math.sign(vz) * .5, 0, 1); if (n !== S.pull && vSestavu(k.koren, 'vzvod')) { S.pull = n; ZV.vtis(); IGRA.dogodek('krona', k); } K.st = 1; } if (K.st && Math.abs(vz) > 78) { K.dx = K.dy = 0; K.st = 0; } } else if (K.mode === 'vrti') { const d = (-dx * ay + dy * ax) * -1.3 * RAD; IGRA.vrtiKrono(k, d); }
}
function rini() {
  const { k, p, del } = H.rin, R = k.koren, q = presek(p.z); if (!q) return; const inv = R.M(new M4()).invert(), a = p.clone().applyMatrix4(inv), b = q.clone().applyMatrix4(inv), dx = b.x - a.x, dy = b.y - a.y; if (Math.hypot(dx, dy) < .004) return; H.rin.p = q;
  if (del === 'regulator' || del === 'piton') { const [X, Y] = [.37, -6.45], w = kot(Math.atan2(b.y - Y, b.x - X) - Math.atan2(a.y - Y, a.x - X)) / (35 * RAD), i = del === 'regulator' ? 'reg' : 'piton'; k.st[i] = omej((k.st[i] || 0) + w * .5, -1, 1); IGRA.shrani = 1; return; }
  if (k.na && k.d.vrti) { const [X, Y] = k.d.vrti, w = kot(Math.atan2(b.y - Y, b.x - X) - Math.atan2(a.y - Y, a.x - X)); if (Math.hypot(a.x - X, a.y - Y) < .12) return; const z0 = k.d.med ? zaprt(k) : zapet(k); k.fi = k.d.med ? omej(k.fi + w * .7, ...k.d.med) : kot(k.fi + omej(w, -.3, .3)); if (z0 !== (k.d.med ? zaprt(k) : zapet(k))) ZV.zarezo(); pristej(k); IGRA.shrani = 1; return; }
  if (!k.na) { if (k.R < 14) { k.x += q.x - p.x; k.y += q.y - p.y; const s = podpora(k, k.x, k.y); if (s.z > k.z + 1.5) { k.x -= q.x - p.x; k.y -= q.y - p.y; } else if (!s.s) k.z = Math.max(s.z, k.z); } return; }
  if (k.d.cepi && k.nagib && (k.nagib[0] || k.nagib[1])) { k.nagib = [k.nagib[0] + dx * .8, k.nagib[1] + dy * .8]; const l = Math.hypot(...k.nagib); if (l > .42) k.nagib = k.nagib.map(v => v * .42 / l); return; }
  if (['minutno', 'tretje', 'sekundno', 'sidrnokolo', 'boben'].includes(k.id)) IGRA.zavrti(k, a, b); if (k.id === 'nemirka' && del === 'nemirka') IGRA.sunek = 1;
}
function gor() { if (H.k) spusti(); if (H.p) { const q = H.p; H.p = null; MIZA.nosim = null; IGRA.odlozenPredmet(q); } H.dol = false; H.vij = H.kr = H.rin = H.rot = H.zask = H.pritisk = H.zadrzan = null; H.sti = 0; VODIC.mera = null; ZV.tok('vij', 0); }

function rokaTik(dt) {
  H.cas += dt; const P = PR(), o = H.o; const z = H.k || H.p ? null : (H.svez ? (H.svez = 0, H.zad = zadetek()) : H.zad);
  if (H.k) nesi(dt); else if (H.p) { const q = H.p, r = presek(q.z + 27); if (r) { const x = omej(r.x + H.gx, -420, 420), y = omej(r.y + H.gy, -320, 260); q.x = x; q.y = y; q.z += (IGRA.visinaPredmeta(q) - q.z) * (1 - Math.exp(-dt * 10)); q.g.position.set(q.x, q.y, q.z); for (const [k, a, b, c] of H.vsebina) { k.x = q.x + a; k.y = q.y + b; k.z = q.z + c; } } }
  if (H.zadrzan) { const k = H.zadrzan.k; H.zadrzan.t += dt; k.dg = [Math.sin(H.cas * 40) * .012, Math.cos(H.cas * 33) * .012, 0]; if (H.zadrzan.t > .5) { k.dg = null; H.zadrzan = null; } }
  if (H.vij) { const r = (T.has('KeyA') ? 1 : 0) - (T.has('KeyD') ? 1 : 0); if (r) vleci(-r * dt * 420, 0); } else if (H.kr) { const r = (T.has('KeyD') ? 1 : 0) - (T.has('KeyA') ? 1 : 0); if (r) { H.kr.mode = 'vrti'; IGRA.vrtiKrono(H.kr.k, r * dt * (T.has('ShiftLeft') || T.has('ShiftRight') ? 1.2 : IGRA.S.pull > .75 ? 18 : 11)); } } else if (o.w || o.id === 'pinceta') { const r = (T.has('KeyA') ? 1 : 0) - (T.has('KeyD') ? 1 : 0); if (r && !H.k) H.kot += r * dt * 2.4; }
  if (H.rot) { const r = presek(H.rot.o.z + 4); if (r) { const a = Math.atan2(r.y - H.rot.o.y, r.x - H.rot.o.x), d = kot(a - H.rot.a); H.rot.a = a; IGRA.vrtiRotor(H.rot.k, d * H.rot.k.koren.stran); } }
  if (H.zask) IGRA.popuscaj(H.zask.k, dt); if (H.pritisk) IGRA.pritiskaj(H.pritisk, dt);
  const K = o.id === 'pinceta' && o.kr; if (K) { const c = H.k || H.sti ? .0 : 1; H.raz = mesaj(H.raz ?? 1, c, 1 - Math.exp(-dt * 22)); const w = H.k ? omej(H.k.R * .5, .1, 1.1) : 0; for (const [h, s] of K) h.rotation.x = -s * (.004 + (H.raz * .75 + w) / 118); }
  // lega orodja
  if (o.g) { let c = H.t, nav = o.w || ['kljuc', 'vtiskac', 'vzvoda', 'snemalec', 'noz', 'presa'].includes(o.id); if (H.k) { const k = H.k; H.z.set(k.x - H.gx, k.y - H.gy, k.z + H.gz); } else if (H.vij) { H.z.copy(H.sidro); H.z.z += H.vij.k.lift - (H.sidL ?? H.vij.k.lift) - (H.vij.noter && !H.vij.k.d.vijak.kljuc ? .12 : 0); } else if (H.pritisk) H.z.copy(H.zz.p); else if (z) { H.z.copy(z.p); if (!H.dol) H.z.z += o.id === 'kljuc' ? 3 : .25; }
    c.lerp(H.z, 1 - Math.exp(-dt * 34)); if (!H.k && !H.vij) { const a = .012 * omej(P.C.d / 60, .4, 1.5) * (T.has('Space') ? .15 : 1), [x, y] = drget(H.cas); c.x += x * a * .5; c.y += y * a * .5; } o.g.position.copy(c); const A = P.C.az, ax = nav ? new V3(.03, -.03, 1) : new V3(Math.cos(A) * .62 + Math.sin(A) * -.42, -Math.sin(A) * .62 - Math.cos(A) * .42, .72); ax.normalize(); QU.setFromUnitVectors(OSZ, ax); o.g.quaternion.copy(QU); if (o.w || o.id === 'kljuc') { QU.setFromAxisAngle(OSZ, H.kot); o.g.quaternion.multiply(QU); } else if (o.id === 'pinceta') { QU.setFromAxisAngle(OSZ, -A + .5); o.g.quaternion.multiply(QU); } o.g.visible = !!(H.k || H.vij || H.pritisk || z); }
}
