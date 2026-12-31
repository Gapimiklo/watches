// Kosi v rokah urarja: drevo sestava, lega, naleganje in ovire. Brez samodejnega postavljanja:
// kos pade na mesto samo, če so vsi njegovi čepi, nožice ali stojke nad svojimi luknjami.
const V3 = THREE.Vector3, M4 = THREE.Matrix4, TAU2 = Math.PI * 2, omej = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mesaj = (a, b, k) => a + (b - a) * k;
const VSI = []; // vsi kosi na delovnem mestu
const SRC = {}, KART = {}; // izvorne mreže in višinske karte po vrstah kosov
// čiste in umazane različice materialov si delijo senčilnik
const MATV = new Map();
function razlicica(m, um, barva) {
  if (!um && !barva) return m; const q = Math.round(um * 4) / 4, k = m.uuid + q + (barva || ''); let v = MATV.get(k); if (v) return v; v = m.clone(); v.onBeforeCompile = m.onBeforeCompile; v.customProgramCacheKey = m.customProgramCacheKey;
  if (barva === 'rja') { v.color.lerp(new THREE.Color('#6b3a1c'), .6); v.roughness = .85; } else if (barva) v.color.set(barva);
  if (q) { v.color.lerp(new THREE.Color('#5a4326'), .16 + .4 * q).multiplyScalar(1 - .22 * q); v.roughness = Math.min(.95, v.roughness + .28 * q); v.envMapIntensity *= 1 - .25 * q; } MATV.set(k, v); return v;
}

class Kos {
  constructor(id, st = {}) {
    this.id = id; this.d = KID[id]; this.karta = KART[id]; this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; this.g.userData.kos = this; const o = this.karta.obseg; this.ob = o;
    const p = this.d.vijak || (this.d.vrti && { x: this.d.vrti[0], y: this.d.vrti[1] }) || (this.d.kolo && this.d.cepi ? { x: this.d.cepi[0][0], y: this.d.cepi[0][1] } : { x: o.tx, y: o.ty }); this.cx = p.x; this.cy = p.y; // os zasuka
    this.R = Math.max(this.karta.w, this.karta.h) * PX / 2;
    this.x = this.y = this.z = this.yaw = this.nx = this.ny = 0; this.stran = this.d.stran || 1; this.na = null; this.sedi = 0; this.dx = this.dy = this.fi = this.lift = 0; this.ver = 0;
    this.st = { umaz: 0, olje: {}, ...st }; if (this.d.vijak) { this.odvit = this.d.vijak.obrati; this.navor = 0; }
    this.nagib = [0, 0]; // odmik zgornjega čepa stoječega kolesa
    this.ms = []; this.mreze(); VSI.push(this);
  }
  mreze() {
    for (const m of this.ms) this.g.remove(m); this.ms = SRC[this.id].map(s => { const m = new THREE.Mesh(s.geometry, s.material); m.src = s; m.matrixAutoUpdate = false; m.matrix.copy(s.matrixWorld); m.castShadow = s.castShadow; m.receiveShadow = s.receiveShadow; m.frustumCulled = s.frustumCulled; m.userData.kos = this; this.g.add(m); return m; }); this.barve();
  }
  barve() { const s = this.st; for (const m of this.ms) { if (!m.src) { m.material = razlicica(X.vzmet, s.umaz || 0); continue; } const q = m.src.userData.mat || m.src.material; m.material = q.transparent || q.map ? q : razlicica(q, s.umaz || 0, s.rja ? 'rja' : s.barva && q === X.stevC ? BARVE[s.barva][1] : null); } if (POL.mat && (this.id === 'ohisje' || this.id === 'luneta')) POL.obleci(this); }
  get koren() { let k = this; while (k.na) k = k.na; return k; }
  get zlow() { const o = this.zOb; return this.stran > 0 ? o[0] : -o[1]; }
  // višinski razpon kosa z vsem, kar je na njem
  get zOb() { let a = this.ob.z0, b = this.ob.z1; for (const k of otroci(this)) { const q = k.zOb; a = Math.min(a, q[0]); b = Math.max(b, q[1]); } return [a, b]; }
  // CAD → svet
  M(m = new M4()) {
    if (this.na) { this.na.M(m); const f = this.d.stran || 1; LOK.makeRotationZ(this.fi); LOK.setPosition(this.cx + this.dx - (Math.cos(this.fi) * this.cx - Math.sin(this.fi) * this.cy), this.cy + this.dy - (Math.sin(this.fi) * this.cx + Math.cos(this.fi) * this.cy), f * this.lift); if (this.dg) { LO2.makeTranslation(this.dg[0], this.dg[1], this.dg[2] || 0); m.multiply(LO2); } return m.multiply(LOK); }
    const s = this.stran; m.makeTranslation(this.x, this.y, this.z); if (this.nx || this.ny) { QU.setFromUnitVectors(OSZ, VT.set(-this.nx, -this.ny, 1).normalize()); LOK.makeRotationFromQuaternion(QU); m.multiply(LOK); } LOK.makeRotationZ(this.yaw); m.multiply(LOK); if (s < 0) { LOK.makeRotationX(Math.PI); m.multiply(LOK); } LOK.makeTranslation(-this.cx, -this.cy, s > 0 ? -this.zlow : this.zlow); return m.multiply(LOK);
  }
  // skupna karta sestava (kos z vsem, kar je na njem)
  get skupna() { const k = this.koren.ver + ':' + this.ver; if (this._sk === k) return this._s; const l = []; const f = (q, z) => { l.push([q.karta, { nic: 1, z }]); for (const c of otroci(q)) f(c, z + (c.d.stran || 1) * c.lift); }; f(this, 0); this._sk = k; return this._s = Karta.zlozi(l); }
}
const LOK = new M4(), LO2 = new M4(), QU = new THREE.Quaternion(), OSZ = new V3(0, 0, 1), VT = new V3();
const otroci = k => VSI.filter(q => q.na === k), drevo = k => [k, ...otroci(k).flatMap(drevo)];
const vSestavu = (R, id) => drevo(R).find(k => k.id === id);
const pristej = k => { k.koren.ver++; }; // sestav se je spremenil

// ----- kaj koga prekriva -----
const KRIJE = {}; const krije = (q, k) => { const c = q.id + '>' + k.id; return KRIJE[c] ??= nad(k.karta, q.karta, k.d.stran || 1) > 25; };
// nemirka visi pod svojim mostičkom: ko je ta na plošči, je med deli s hrbtne strani
const stranK = q => q.id === 'nemirka' && q.na?.na ? 1 : q.d.stran || 1;
const zapet = k => !!k.d.bajonet && Math.cos(3 * k.fi) > .5; // vzmet amortizerja je zasukana pod kljukice
const zaprt = k => !!k && k.fi > -.2; // zapora drži nožico številčnice
const zapore = R => ['zatikA', 'zatikB'].map(i => vSestavu(R, i)).filter(Boolean);
// kosi, zaradi katerih kosa ni mogoče dvigniti s sestava
function ovire(k) {
  const o = [], T = drevo(k.koren), L = new Set(drevo(k)), f = k.d.stran || 1; if (!k.na) return o;
  if (k.d.stalen) return [{ vrsta: 'stalen', k }];
  if (k.d.vijak) { if (k.odvit < k.d.vijak.obrati - .06) o.push({ vrsta: 'navoj', k }); return o; }
  const vL = i => [...L].some(q => q.id === i);
  for (const q of T) {
    if (q.d.vijak && !q.d.stalen && q.odvit < q.d.vijak.obrati - .06 && vL(q.d.vijak.drzi) !== vL(q.d.vijak.v)) { o.push({ vrsta: 'vijak', k: q }); continue; } if (L.has(q)) continue;
    if (q.d.gred && q.sedi && (k.id === 'drsni' || k.id === 'navijalni' || (k.id === 'plosca' && k.na))) o.push({ vrsta: 'gred', k: q });
    else if (stranK(q) === f && !q.d.vijak && !q.d.gred && q.d.red > k.d.red && [...L].some(p => stranK(p) === f && krije(q, p))) o.push({ vrsta: 'pokrit', k: q }); }
  if (k.d.gred && k.sedi) o.push({ vrsta: 'zapah', k }); if (k.d.stisk && k.sedi) o.push({ vrsta: 'stisk', k }); if (zapet(k)) o.push({ vrsta: 'bajonet', k }); if (k.id === 'nemirka' && k.na.na) o.push({ vrsta: 'pokrit', k: k.na }); if (k.id === 'stevilcnica' && k.sedi && zapore(k.koren).some(zaprt)) o.push({ vrsta: 'zatik', k });
  if (k.id === 'stevilcnica') for (const h of ['kurni', 'kminutni', 'ksekundni']) { const q = vSestavu(k.koren, h); if (q && !L.has(q)) o.push({ vrsta: 'pokrit', k: q }); }
  return o;
}
// kos odstrani iz sestava, lega v svetu ostane enaka
function sname(k) {
  if (!k.na) return k; const m = k.M(), R = k.koren, s = R.stran, v = new V3(k.cx, k.cy, 0).applyMatrix4(m), e = m.elements; pristej(k); const cad = k.na; k.na = null; k.sedi = 0; k.nagib = [0, 0]; k.dg = null; k.stran = s; k.yaw = s > 0 ? Math.atan2(e[1], e[0]) : Math.atan2(e[1], e[0]); k.nx = k.ny = 0;
  // višina najnižje točke
  const p = new V3(k.cx, k.cy, s > 0 ? k.zlow : -k.zlow).applyMatrix4(m); k.x = v.x; k.y = v.y; k.z = p.z; k.dx = k.dy = k.fi = k.lift = 0; k.ver++; return k;
}
// lega kosa k glede na sestav R v pogledu z vrha
function vPogledu(k, R, x = k.x, y = k.y, yaw = k.yaw) {
  const c = Math.cos(-R.yaw), s = Math.sin(-R.yaw), X = x - R.x, Y = y - R.y, ox = k.cx, oy = k.stran * k.cy; return lega(c * X - s * Y + R.cx - ox, s * X + c * Y + R.stran * R.cy - oy, yaw - R.yaw, ox, oy);
}
const kot = a => { a = (a + Math.PI) % TAU2; if (a < 0) a += TAU2; return a - Math.PI; };
// kje na sestavu R bi kos k lahko sedel in koliko mu do tega manjka
function sedez(k, R, p) {
  const d = k.d; if (!d.na || k.stran !== R.stran || (d.stran || 1) !== R.stran || k === R) return null; const na = vSestavu(R, d.na); if (!na || na.lift > .08) return null; if (vSestavu(R, k.id)) return null; const s = R.stran;
  if (d.gred) return null; let fi = kot(p.fi), narobe = 0; if (d.kolo || d.vijak) fi = 0; else if (d.kvadrat) { const q = TAU2 / d.kvadrat; fi = kot(fi + s * zasukMreze(k)); fi -= Math.round(fi / q) * q; } else if (d.obrat && Math.abs(fi) > Math.PI / 2) { fi = kot(fi - Math.PI); narobe = 1; }
  if (k.id === 'vzmet' && k.st.oblika === 'prosta') return null; if (k.id === 'plosca' && zapore(k).some(q => !zaprt(q))) return null; // odprta zapora štrli čez rob in ne gre v ohišje
  if (k.id === 'plosca' && vSestavu(k, 'gred')) return null; if (k.id === 'nemirka' && na.na) return null; if (k.id === 'steklo' && !vSestavu(R, 'tesnilos')) return null; if (na.id === 'luneta' && na.na) return null; // steklo vtisneš, ko luneta leži sama
  const c = Math.cos(d.kvadrat ? 0 : fi), sn = Math.sin(d.kvadrat ? 0 : fi), v = d.vijak; let mE = 0, L = 0, gx = 0, gy = 0, gr = 0; const cepi = v ? [[v.x, v.y, v.r || .1, v.obrati * v.korak + .25]] : d.cepi; if (!cepi) return null;
  for (const [x, y, r, h] of cepi) { const X = x - p.ox, Y = s * y - p.oy, ex = c * X - sn * Y + p.x - X, ey = sn * X + c * Y + p.y - Y, e = Math.hypot(ex, ey); mE = Math.max(mE, e); const l = h * omej((e - r) / .05); if (l > L) L = l; if (e > r * .6 && e < r + .05) { gx -= ex; gy -= ey; const rr = Math.hypot(X, Y); if (rr > .5 && !d.kolo) gr += (-Y * -ex + X * -ey) / rr / rr; } }
  if (d.kvadrat) { const e = Math.abs(fi) - .05; if (e > 0) L = Math.max(L, .25 * omej(e / .03)); if (mE > .3) return null; }
  if (mE > (v ? .45 : .8)) return null; if (v && L < 1e-6) L = 0;
  // kar je bilo vgrajeno pozneje in leži nad tem mestom, zapira pot
  const f = d.stran || 1, L2 = drevo(k); for (const q of drevo(R)) if (stranK(q) === f && !q.d.vijak && !q.d.gred && q.d.red > d.red && q !== na && L2.some(l => stranK(l) === f && krije(q, l))) return null; if (k.id === 'stevilcnica' && zapore(R).some(zaprt)) L = Math.max(L, .28);
  if (v && !(v.v === 'plosca' && R.id === 'plosca') && !vSestavu(R, v.v)) return null; if ((k.id === 'drsni' || k.id === 'navijalni') && vSestavu(R, 'gred')) return null;
  // stoječa kolesa: mostiček obvisi na čepih, ki niso pod luknjo
  let cak = []; if (d.most && L < .05) { for (const id of d.most) { const w = vSestavu(R, id); if (w && Math.hypot(...w.nagib) > .05) cak.push(w); } if (cak.length) L = Math.max(L, .2); } { const n = k.id === 'kljun' && vSestavu(k, 'nemirka'); if (n && ((n.nih && Math.hypot(...n.nih) > .16) || !n.sedi) && L < .3) L = .3; } if (d.bajonet && Math.cos(3 * kot(p.fi)) > .5) L = Math.max(L, .07);
  const os = v ? v.obrati * v.korak : d.hs || 0; return { L: Math.max(L, os), os, gx, gy, gr, cak, na, narobe, prost: L < .02 };
}
// Čep, ki štrli skozi spodnji kos do mize, tega ob vstavitvi dvigne.
// Najnižja višina (dna kosa) na mestu (x, y): miza, drugi kosi, sedeži.
function podpora(k, x, y, yaw = k.yaw) {
  let z = MIZA.visina(x, y, k), tla = z, R0 = null, S = null; const V = otroci(k).length ? k.skupna : k.karta, w0 = k.zlow, moji = k.koren;
  for (const R of VSI) { if (R.na || R === moji || R.skrit) continue; const rr = R.Rs + k.R; if (Math.abs(R.x - x) > rr || Math.abs(R.y - y) > rr) continue; const p = vPogledu(k, R, x, y, yaw), osn = R.z - R.zlow, s = sedez(k, R, p); let h;
    if (s) { h = osn + s.L + w0; if (h > z || !S) { S = s; S.R = R; S.osn = osn; S.p = p; } } else { p.nic = 0; const [m] = dvig(V.vzorci(k.stran), R.skupna, R.stran, p, -1e3); if (m < -900) continue; h = osn + m + w0; }
    if (h > z) { z = h; R0 = R; } }
  if (S) { const v = z - (S.osn + S.L + w0); if (Math.abs(v) > .004 && !(v > 0 && v < .9 && !R0 && S.L <= S.os + .02)) S = null; } return { z, tla, R: R0, s: S };
}
Object.defineProperty(Kos.prototype, 'Rs', { get() { if (this._rk === this.ver) return this._r; let r = this.R; for (const q of drevo(this)) r = Math.max(r, q.R + Math.hypot(q.cx - this.cx, q.cy - this.cy)); this._rk = this.ver; return this._r = r; } });
// zasuk mrež kosa glede na trenutno lego v modelu (kolesa se med tekom vrtijo)
const zasukMreze = k => { const m = k.ms[0]; if (!m?.src || k.d.gred || k.d.leze) return 0; const a = m.matrix.elements, b = m.src.matrixWorld.elements; return kot(Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])); };
// kos postane del sestava
function vgradi(k, S) {
  const { R, na, p } = S, s = R.stran; k.na = na; k.dx = p.x; k.dy = s * p.y; k.fi = s * kot(p.fi); if (S.narobe) k.fi = kot(k.fi); if (k.d.zob) { const q = TAU2 / k.d.zob, z = k.fi + zasukMreze(k); k.fi = Math.round(z / q) * q; } else if (k.d.kolo) k.fi = kot(k.fi + zasukMreze(k)); k.lift = S.L; k.sedi = k.d.stisk || k.d.vijak ? 0 : 1; k.st.narobe = S.narobe; k.nx = k.ny = 0; if (k.d.vijak) { k.odvit = k.d.vijak.obrati; k.navor = 0; }
  if (k.d.kolo === 1 && k.d.cepi && ['sidrnokolo', 'minutno', 'tretje', 'sekundno', 'sidro', 'menjA', 'menjB', 'reduk'].includes(k.id)) { const a = Math.random() * TAU2, r = .1 + Math.random() * .16; k.nagib = [Math.cos(a) * r, Math.sin(a) * r]; }
  pristej(k);
}
