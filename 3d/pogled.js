// Pregledovalnik: scena, svetloba, kamera, izbira delov, razstavljanje, prerez, merilo.
// studio: temen prostor s svetlobnimi polji, ki se proti robu prelijejo v temo; enako na obeh straneh ure
function studio(rn, sc) {
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;
float polje(vec3 d,vec3 c,vec3 g,vec2 h,float e){ c=normalize(c); vec3 x=normalize(cross(g,c)),y=cross(c,x); float t=dot(d,c); if(t<.03)return 0.; vec2 q=vec2(dot(d,x),dot(d,y))/t; vec2 a=abs(q)-h; float k=(1.-smoothstep(-e,e,a.x))*(1.-smoothstep(-e,e,a.y)); return k*(.62+.38*q.y/h.y); }
void main(){ vec3 d=normalize(p); if(d.z<0.)d=vec3(d.x,-d.y,-d.z); vec3 c=mix(vec3(.03,.032,.037),vec3(.16,.165,.175),smoothstep(0.,.9,d.z));
 c+=vec3(1.,.985,.955)*2.35*polje(d,vec3(-.46,.52,.72),vec3(0.,1.,0.),vec2(.44,.28),.2);
 c+=vec3(1.)*.5*polje(d,vec3(.12,-.10,1.),vec3(0.,1.,0.),vec2(.42,.42),.36);
 c+=vec3(.90,.95,1.)*2.3*polje(d,vec3(.84,.16,.40),vec3(0.,0.,1.),vec2(.10,.52),.05);
 c+=vec3(1.,.94,.86)*1.5*polje(d,vec3(.12,-.86,.40),vec3(0.,0.,1.),vec2(.62,.10),.06);
 c+=vec3(1.,.99,.97)*1.2*polje(d,vec3(-.92,-.2,.24),vec3(0.,0.,1.),vec2(.07,.55),.05);
 gl_FragColor=vec4(c,1.); }` })));
    const pm = new THREE.PMREMGenerator(rn); sc.environment = pm.fromScene(s, .006).texture;
}
// rentgen: globine meri od sredine vsakega kosa, da se zaokrožitve ne nabirajo
const TOC = new THREE.Vector3(); function sredisce(r, s, c, g, mat) { if (!mat.xr) return; if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox.getCenter(TOC).applyMatrix4(this.matrixWorld); if (!isFinite(TOC.x)) TOC.setFromMatrixPosition(this.matrixWorld); mat.uniforms.ce.value.copy(TOC); mat.uniformsNeedUpdate = true; }
class Viewer {
  constructor(cv) {
    this.cv = cv; const r = this.rn = new THREE.WebGLRenderer({ canvas: cv, antialias: !window.WebGL2RenderingContext, alpha: true, powerPreference: 'high-performance' });
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.localClippingEnabled = true;
    this.sc = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(24, 1, 1, 900); this.cam.up.set(0, 1, 0);
    makeMaterials(); for (const k in X) X[k].userData.k = k; this.env(); this.iz = new Izris(r); LIN.value = this.iz.ok ? 1 : 0; this.look = 'resnicno'; this.off = new Set(); this.hist = []; this.acc = new THREE.Color('#ff7a1a'); this.ink = new THREE.Color('#17181b'); this.pap = new THREE.Color('#ffffff');
    const k = this.key = new THREE.DirectionalLight('#fffaf0', 1.25); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .03; k.shadow.radius = 3; this.sc.add(k, k.target); this.fill = new THREE.DirectionalLight('#dfe8ff', .25); this.sc.add(this.fill); this.podlaga();
    this.ghost = new THREE.MeshBasicMaterial({ color: '#59606c', transparent: true, opacity: .035, depthWrite: false });
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); this.measure = new THREE.Group(); this.sc.add(this.measure);
    this.S = { t: 0, vis: 0, fast: false, wind: .8, pull: 0, crownAng: 0, windAng: 0, setAng: 0, rotor: 0, winding: 0 }; this.speed = 1; this.run = true;
    this.or = { th: -.5, ph: .62, d: 90, tx: 0, ty: 0, tz: 2, fov: 24 }; this.go = { ...this.or }; this.ex = this.exT = 0; this.step = 1e3; this.cache = {}; this.dirty = 2; this.input();
  }
  env() { studio(this.rn, this.sc); }
  // mizna podlaga: mehka senca pod uro, na strani, ki je stran od kamere
  podlaga() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 30, 128, 128, 128); q.addColorStop(0, 'rgba(8,9,12,.62)'); q.addColorStop(.5, 'rgba(8,9,12,.42)'); q.addColorStop(.78, 'rgba(8,9,12,.12)'); q.addColorStop(1, 'rgba(8,9,12,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
    this.tla = new THREE.Group(); const P = new THREE.PlaneGeometry(1, 1), a = this.tla.a = new THREE.Mesh(P, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })), b = this.tla.b = new THREE.Mesh(P, new THREE.ShadowMaterial({ opacity: .3, transparent: true, depthWrite: false, side: THREE.DoubleSide })); b.receiveShadow = true; a.renderOrder = -2; b.renderOrder = -1; b.position.z = .01; this.tla.add(a, b); this.sc.add(this.tla);
  }
  load(key) {
    if (this.mv) this.sc.remove(this.mv.root); let mv = this.cache[key]; if (!mv) { mv = this.cache[key] = KAL[key](); mv.key = key; const o = p => { const i = VRSTA.indexOf(p.id); return i < 0 ? 900 : i; }; mv.parts.sort((a, b) => o(a) - o(b)); mv.order = mv.parts.filter(p => !p.kase); const old = Object.keys(this.cache).filter(k => k !== key); while (old.length > 2) { const k = old.shift(); this.cache[k].root.traverse(m => m.geometry?.dispose()); delete this.cache[k]; } for (const p of mv.parts) { p.with = (OB[p.id] || '').split(' ');  p.info ||= p.id; } for (const p of mv.parts) { p.base = new THREE.Vector3(...p.pos); p.g.position.copy(p.base); p.k = 0; for (const m of p.meshes) { m.onBeforeRender = sredisce; if (m.userData.mat.map) m.raycast = () => { }; } } mv.root.updateMatrixWorld(true); for (const p of mv.parts) { const b = this.bounds([p]); p.zz = b.isEmpty() ? null : [b.min.z, b.max.z]; } mv.plasti = plasti(mv); mv.lep = {}; mv.plasti.forEach(q => q.ids.forEach(i => mv.lep[i] = q)); }
    this.mv = mv; this.EXP = 0; this.sc.add(mv.root); this.S.wind = mv.wind0 ?? .8; this.sel = null; this.mk = null; this.iz.mark(0, []); this.iz.mark(1, []); this.off = new Set(); this.hist = []; for (const p of mv.parts) { p.k = 0; p.wait = 0; } this.step = 1e3; const R = mv.R; Object.assign(this.key.shadow.camera, { left: -R * 1.5, right: R * 1.5, top: R * 1.5, bottom: -R * 1.5, near: 1, far: 260 }); this.key.shadow.camera.updateProjectionMatrix(); this.demo = null; this.side = null; this.applySel(); this.dirty = 3; this.measure.clear(); this.pts = []; return mv;
  }
  // ---- izbira
  select(id, mode) { this.sel = id && this.mv.get(id) || null; this.applySel(); if (this.sel) this.focus(this.sel); this.dirty = 2; }
  applySel() {
    if (!this.mv) return;
    const s = this.sel, L = this.look, clip = this.section && L !== 'rentgen' ? [this.plane] : null, hot = this.mk?.part || s; if (this.section && L === 'rentgen') this.section = false;
    this.mv.parts.forEach((p, i) => { const on = !s || s === p || s.with?.includes(p.id); for (const m of p.meshes) {
      const M = m.userData.mat, k = M.userData.k, tisk = !k; m.material = L === 'rentgen' ? tisk ? NIC : rentgen(MI[MSNOV[k] || 'jeklo'], hot === p ? 1 : 0) : !on ? L === 'risba' ? NIC : this.ghost : L === 'naloge' ? tisk || M.transparent ? M : nalogni(NALOGE[nalogaDela(p.id)][1]) : L === 'prosojno' ? STEKLENI.has(p.id) ? tisk ? NIC : steklast(p.kase ? '#9fb4c8' : '#8fb0d6', .045) : M : L === 'risba' ? tisk || k === 'steklo' ? NIC : risbni((i + 1) / 90) : M;
      m.castShadow = m.material === M && !M.transparent || L === 'naloge' && on; m.receiveShadow = m.castShadow; m.renderOrder = m.material === this.ghost ? 5 : 0; m.visible = !(this.solo && s && !on); m.material.clippingPlanes = clip; m.material.clipShadows = true; } });
    this.ghost.clippingPlanes = clip; this.rn.shadowMap.autoUpdate = L === 'resnicno' || L === 'naloge' || L === 'prosojno'; this.tla.visible = L === 'resnicno' || L === 'naloge'; this.dirty = 3;
  }
  setLook(l) { this.look = l; if (l === 'rentgen') { this.section = false; CUT.value = 0; } this.applySel(); }
  // ---- označen kos (klik) in kos pod kazalcem
  mark(h, i = 0, n = 1) { if (!h) { this.mk = null; this.iz.mark(0, []); } else { const m = h.object, p = m.userData.part; this.mk = { part: p, mesh: m, i, n, at: p.g.worldToLocal(h.point.clone()) }; this.iz.mark(0, m.isInstancedMesh || p.qty === 1 && !m.userData.ime ? p.meshes : [m]); this.iz.mark(1, []); } if (this.look === 'rentgen') this.applySel(); this.dirty = 2; }
  hover(m) { if (m === this.hv) return; this.hv = m; this.iz.mark(1, m && m !== this.mk?.mesh ? [m] : []); this.dirty = 2; }
  // ---- plasti: zadnji del je na mestu, ko je k = 0, in odstranjen, ko je k = 1
  stran() { return this.go.ph > PI / 2 ? 's' : 'z'; }
  prisotni(q) { return q.ids.filter(i => !this.off.has(i)); }
  naslednja(st = this.stran()) { const P = this.mv.plasti, L = st === 'z' ? P : [...P].reverse(), je = q => this.prisotni(q).length; return L.find(q => q.stran === st && je(q)) || P.find(q => q.stran === 'o' && je(q)) || null; }
  odstrani(ids, skupaj) { ids = ids.filter(i => !this.off.has(i) && this.mv.get(i)); if (!ids.length) return; ids.forEach((i, n) => { this.off.add(i); this.mv.get(i).wait = skupaj ? 0 : n * .09; }); this.hist.push(ids); this.dirty = 3; this.onlayer?.(); }
  vrni(ids) { ids = ids || this.hist.pop(); if (!ids) return; [...ids].reverse().forEach((i, n) => { this.off.delete(i); const p = this.mv.get(i); if (p) p.wait = n * .07; }); this.hist = this.hist.map(h => h.filter(i => this.off.has(i))).filter(h => h.length); this.dirty = 3; this.onlayer?.(); }
  // ohišje pobere s sabo steklo in pokrov, ti pa brez ohišja ne morejo nazaj
  plast(q) { const P = k => this.mv.plasti.find(x => x.key === k)?.ids || [], on = this.prisotni(q).length; if (on) this.odstrani(q.key === 'ohisje' ? [...P('steklo'), ...P('pokrov'), ...q.ids] : q.ids); else this.vrni(/^(steklo|pokrov)$/.test(q.key) ? [...q.ids, ...P('ohisje').filter(i => this.off.has(i))] : q.ids); }
  snimek() { return [new Set(this.off), this.hist.map(h => [...h]), this.exT]; }
  povrni([o, h, e]) { this.off = o; this.hist = h; this.exT = e; for (const p of this.mv.parts) p.wait = 0; this.dirty = 3; this.onlayer?.(); }
  prednastavi(s) { const P = this.mv.parts; return s === 'odprta' ? P.filter(p => p.back || p.id === 'tesnilo').map(p => p.id) : s === 'mehanizem' ? P.filter(p => p.kase || p.dial).map(p => p.id) : s === 'razstavljeno' ? P.filter(p => p.kase).map(p => p.id) : []; }
  get state() { const e = q => { const a = this.prednastavi(q); return a.length === this.off.size && a.every(i => this.off.has(i)); }; return this.exT ? 'razstavljeno' : ['zaprta', 'odprta', 'mehanizem'].find(e) || ''; }
  bounds(ps) { const b = new THREE.Box3(), t = new THREE.Box3(); for (const p of ps) for (const m of p.meshes) { if (m.userData.mat.map) continue; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); if (m.geometry.boundingBox.isEmpty() || !isFinite(m.geometry.boundingBox.min.x)) continue; m.updateWorldMatrix(true, false); t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); b.union(t); } return b; }
  // meje dela na mestu, kamor bo prišel (med premikom plasti ali razstavljanjem je še drugje)
  cilj(p) { if (!this.EXP) this.range(); const g = p.g, a = g.position.clone(), s = g.scale.x, e = this.exT; g.position.set(p.base.x + (p.ex ? p.ex[0] * e : 0), p.base.y, p.base.z + p.lift * this.EXP * e); g.scale.setScalar(1); const b = this.bounds([p]); g.position.copy(a); g.scale.setScalar(s); g.updateMatrixWorld(true); return b; }
  focus(p) { const b = this.cilj(p); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), r = Math.max(1.1, s.length() / 2); Object.assign(this.go, { tx: c.x, ty: c.y, tz: c.z, d: this.fit(r * 1.25) }); if (!this.flat) { const front = c.z < .55 && !p.kase || p.front; this.go.ph = front ? PI - .75 : .75; } }
  fit(r) { const a = this.cam.aspect || 1.3, f = 24 * RAD / 2; return r / Math.sin(f) / Math.min(1, a); }
  home() { const R = this.mv.R, cs = !this.off.has('ohisje'); if (this.exT) { const [a, b] = this.range(), ph = this.go.ph, h = ((b - a) * Math.abs(Math.sin(ph)) + 2 * R * Math.abs(Math.cos(ph))) / 2, w = R + 4, A = this.cam.aspect || 1.3; Object.assign(this.go, { tx: 2, ty: 0, tz: (a + b) / 2, d: Math.max(h, w / A) * 1.08 / Math.tan(12 * RAD) + R * .6 }); } else Object.assign(this.go, { tx: cs ? 0 : R * .1, ty: 0, tz: 2, d: this.fit(cs ? (this.mv.Rw || R + 5) + .6 : (this.mv.Rs || R) + 1.8) }); }
  range() { let a = 0, b = 0; for (const p of this.mv.parts) if (!p.kase) { a = Math.min(a, p.lift); b = Math.max(b, p.lift); } this.EXP = clamp(3.1 * this.mv.R / (b - a), .8, 1.9); return [a * this.EXP - 1, b * this.EXP + 5]; }
  view(n) { const v = { zadaj: [0, .0004], spredaj: [0, PI - .0004], strani: [-.35, PI / 2 - .02], prosto: [-.55, .72] }[n]; this.go.th = v[0]; this.go.ph = v[1]; this.home(); this.dirty = 2; }
  setState(s) { const a = new Set(this.prednastavi(s)); for (const p of this.mv.parts) p.wait = 0; this.off = a; this.hist = []; const P = this.mv.plasti; for (const st of ['z', 's', 'o']) for (const q of st === 's' ? [...P].reverse() : P) if (q.stran === st) { const h = q.ids.filter(i => a.has(i)); if (h.length) this.hist.unshift(h); } this.exT = s === 'razstavljeno' ? 1 : 0; this.home(); this.dirty = 2; this.onlayer?.(); }
  setFlat(on) { this.flat = on; this.go.fov = on ? 1.2 : 24; if (on) { this.go.th = 0; this.go.ph = this.go.ph > PI / 2 ? PI - .0004 : .0004; } this.dirty = 3; }
  setSection(on, y = 0) { this.section = on; CUT.value = on ? 1 : 0; this.plane.constant = -y; this.applySel(); }
  // ---- izris
  place() { if (!this.EXP) this.range();
    const e = this.ex, sest = this.step < 1e3, s0 = this.sel; let i = 0, z0 = 1e9, z1 = -1e9;
    for (const p of this.mv.parts) {
      const g = p.g, d = g.userData.dx || 0, seq = !sest ? 1 : clamp(this.step - i), k = 1 - smooth(0, 1, seq); if (!p.kase) i++;
      const s = p.lift < 0 || p.ex || p.kase && !p.back && p.id !== 'tesnilo' ? -1 : 1, dm = this.demo && this.demo.p === p ? smooth(0, .3, this.demo.t) * (1 - smooth(.45, 1, this.demo.t)) : 0, q = sest ? 0 : p.k, o = q * q * (3 - 2 * q), da = 9 + this.mv.R * 1.5;
      g.position.set(p.base.x + d + (p.ex ? p.ex[0] * (e + k * 1.4 + dm + o * 2.2) : 0), p.base.y, p.base.z + p.lift * this.EXP * e + (p.ex ? 0 : s * (k * 16 + dm * 7 + o * da)));
      g.scale.setScalar(q > .7 ? Math.max(.001, 1 - (q - .7) / .3) : 1); if (p.back) g.rotation.z = o * 5; if (p.spinLift) for (const m of p.meshes) m.rotation.z = (m.userData.r0 ??= m.rotation.z) + Math.min(e * 14 + k * 14 + o * 26, 26) + dm * 16;
      const vid = sest ? !p.kase && seq > .001 : q < .995; g.visible = vid; if (p.id === 'rubin' || p.id === 'udar') for (const m of p.meshes) m.visible = vid && !(this.solo && s0 && s0 !== p && !s0.with?.includes(p.id));
      if (vid && p.zz && q < .3 && k < .5) { const h = g.position.z - p.base.z; z0 = Math.min(z0, p.zz[0] + h); z1 = Math.max(z1, p.zz[1] + h); }
    }
    if (this.tla.visible) { const c = Math.cos(this.or.ph), up = c >= 0 ? 1 : -1, z = up > 0 ? z0 - .35 : z1 + .35, R = this.off.has('ohisje') || sest ? this.mv.R : this.mv.Rw - 2; this.tz = this.tu === up && this.tz !== undefined ? lerp(this.tz, z, .25) : z; this.tu = up; const f = smooth(.12, .5, Math.abs(c)) * (this.flat ? .5 : 1); this.tla.position.set(up * .06 * R, -up * .05 * R, this.tz); this.tla.a.scale.setScalar(R * 2.75); this.tla.b.scale.setScalar(R * 6); this.tla.a.material.opacity = f; this.tla.b.material.opacity = .3 * f; this.tla.b.position.z = up * .01; }
  }
  frame(dt) {
    const S = this.S, ease = 1 - Math.exp(-dt * 7), r = this.or, g = this.go; let mv = 0; if (!this.mv) return;
    for (const k in g) { const d = g[k] - r[k]; if (Math.abs(d) > 1e-4) { r[k] += d * (k === 'fov' ? 1 - Math.exp(-dt * 5) : ease); mv = 1; } }
    for (const p of this.mv.parts) { const T = this.off.has(p.id) && !(this.sel && (this.sel === p || this.sel.with?.includes(p.id))) ? 1 : 0; if (p.k !== T) { if (p.wait > 0) p.wait -= dt; else p.k = clamp(p.k + clamp(T - p.k, -dt * 1.7, dt * 1.7)); mv = 1; } }
    for (const [a, b] of [['ex', 'exT']]) { const d = this[b] - this[a]; if (Math.abs(d) > 1e-4) { this[a] += clamp(d, -dt * 1.1, dt * 1.1); mv = 1; } }
    if (this.demo) { this.demo.t += dt / 2.6; if (this.demo.t >= 1) this.demo = null; mv = 1; }
    if (this.seq) { this.step += dt * (this.seqRate || 1.1); if (this.step > this.count() + .5) { this.step = 1e3; this.seq = false; } this.sideFor(); this.onstep?.(); mv = 1; }
    const hold = this.mv.hack && S.pull > .5; if (this.run && !hold) { S.t += dt * this.speed; S.fast = this.speed > 1.01; S.vis += dt * Math.min(1, this.speed); if (!S.fast) S.vis = S.t; }
    // navijanje in nastavljanje
    const w = this.act === 'navij', n = this.act === 'nastavi'; S.pull += ((n ? 1 : 0) - S.pull) * (1 - Math.exp(-dt * 9)); S.winding = w; if (w) { S.windAng += dt * 5; S.crownAng += dt * 5; S.wind = Math.min(1, S.wind + dt * .045); } else if (n && S.pull > .9) { S.crownAng += dt * 2.6; S.setAng += dt * 2.6; }
    if (this.run) { S.wind = Math.max(0, S.wind - dt * this.speed / 3600 / (this.mv.reserve || 48)); const ra = this.mv.rotorAng; S.swing = ra ? ra(S.vis) : 0; }
    if (!(this.run || mv || w || n || S.pull > .001 || this.dirty > 0)) return; this.dirty--;
    this.mv.tick(S.t, S); this.place(); this.camera(); this.risi(); this.after?.();
  }
  risi() { if (!this.iz.ok) { this.rn.render(this.sc, this.cam); return; } const D = this.or.d * Math.tan(12 * RAD) / Math.tan(this.or.fov / 2 * RAD); this.iz.draw(this.sc, this.cam, { look: this.look, ac: this.acc, ink: this.ink, pap: this.pap, Rm: clamp(this.or.d * .028, .8, 2.6), foc: D, dof: this.flat || this.measuring || this.ex > .02 || this.look !== 'resnicno' ? 0 : .0095 * smooth(75, 22, this.or.d) }); }
  camera() { const o = this.or, f = 24 / o.fov, d = o.d * Math.tan(12 * RAD) / Math.tan(o.fov / 2 * RAD), sp = Math.sin(o.ph), c = this.cam, x = Math.sin(o.th) * sp, y = -Math.cos(o.th) * sp, z = Math.cos(o.ph); c.fov = o.fov; c.near = Math.max(d * .06, d - 110); c.far = d + 160; c.position.set(o.tx + x * d, o.ty + y * d, o.tz + z * d); const u = o.ph > PI / 2 ? -1 : 1; c.up.set(-Math.sin(o.th) * Math.cos(o.ph) * 1, Math.cos(o.th) * Math.cos(o.ph), Math.sin(o.ph)); c.lookAt(o.tx, o.ty, o.tz); c.updateProjectionMatrix(); const R = this.mv.R, L = this.key, back = z >= 0 ? 1 : -1; this.lz = lerp(this.lz ?? back, back, .2); L.position.set(o.tx - R * 1.4, o.ty + this.lz * R * 2.2, o.tz + this.lz * R * 4.2 + .01); L.target.position.set(o.tx * .5, o.ty * .5, o.tz); this.fill.position.set(R * 3, -R * 2, this.lz * R * 2); }
  // med sestavljanjem kamera sama gre na stran, kjer del vstaviš
  sideFor() { if (this.flat) return; const p = this.mv.order[clamp(Math.floor(this.step), 0, this.count() - 1)], f = this.step < 1e3 && p.lift < 0; if (f !== this.side) { this.side = f; this.go.ph = f ? PI - .85 : .75; this.go.th = f ? .4 : -.45; } }
  count() { return this.mv.parts.filter(p => !p.kase).length; }
  size() { const w = this.cv.clientWidth, h = this.cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return; this.rn.setPixelRatio(d * (this.q || 1)); this.rn.setSize(w, h, false); this.iz.size(w * d * (this.q || 1), h * d * (this.q || 1), d * (this.q || 1)); this.cam.aspect = w / h; this.dirty = 3; if (this.mv) this.frame(0); }
  // ---- vnos
  // vsi zadetki pod kazalcem, vsak kos enkrat, od zgornjega navznoter; v prosojnih pogledih ogrodje pride na konec
  hits(e) { const r = this.cv.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), rc = new THREE.Raycaster(); rc.setFromCamera(v, this.cam); const D = new Set(), skoz = this.look === 'rentgen' || this.look === 'prosojno', L = rc.intersectObject(this.mv.root, true).filter(q => { const m = q.object; if (D.has(m) || m.material === this.ghost || !m.userData.part || this.off.has(m.userData.part.id) && this.sel !== m.userData.part || this.sel && !m.visible || !this.shown(m) || this.section && this.plane.distanceToPoint(q.point) < 0) return false; D.add(m); return true; }), zad = q => q.object.userData.mat === X.steklo && !(this.sel?.id === 'steklo') || skoz && STEKLENI.has(q.object.userData.part.id); return [...L.filter(q => !zad(q)), ...L.filter(zad)]; }
  ray(e) { return this.hits(e)[0]; }
  shown(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  input() {
    const c = this.cv, P = new Map(); let mvd = 0, pd = 0, lm = null; c.style.touchAction = 'none';
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); mvd = 0; pd = 0; });
    c.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) { this.onhover?.(e); return; } const a = P.get(e.pointerId), dx = e.clientX - a[0], dy = e.clientY - a[1]; P.set(e.pointerId, [e.clientX, e.clientY]); mvd += Math.abs(dx) + Math.abs(dy); const g = this.go, k = 1 / c.clientHeight, pan = (x, y) => { const s = g.d * 2 * Math.tan(12 * RAD) * k, m = this.cam.matrixWorld.elements; for (const [i, q] of [[0, 'tx'], [1, 'ty'], [2, 'tz']]) { g[q] += -m[i] * x * s + m[4 + i] * y * s; this.or[q] = g[q]; } };
      if (P.size === 1) { if (e.buttons & 2 || e.shiftKey || this.flat && !this.measuring) pan(dx, dy); else { g.th -= dx * k * 4 * (g.ph > PI / 2 ? 1 : 1); g.ph = clamp(g.ph - dy * k * 4, .0004, PI - .0004); this.or.th = g.th; this.or.ph = g.ph; } } else { const v = [...P.values()], d = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]); if (pd) { g.d = clamp(g.d * pd / d, 4, 400); this.or.d = g.d; } pd = d; pan(dx / 2, dy / 2); } this.dirty = 2; });
    const up = e => { const one = P.size === 1; P.delete(e.pointerId); pd = 0; if (one && mvd < 6 && e.type === 'pointerup') { if (this.measuring) { const h = this.ray(e); if (h) this.addPoint(h.point); } else this.onpick?.(e); } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { e.preventDefault(); this.go.d = clamp(this.go.d * Math.exp(e.deltaY * .0011), 4, 400); this.dirty = 2; }, { passive: false });
  }
  addPoint(p) { if (!this.pts || this.pts.length >= 2) { this.pts = []; this.measure.clear(); } this.pts.push(p.clone()); const s = this.or.d * .0035, m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), new THREE.MeshBasicMaterial({ color: '#c8103e', depthTest: false, toneMapped: false })); m.position.copy(p); m.renderOrder = 20; this.measure.add(m); if (this.pts.length === 2) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(this.pts), new THREE.LineBasicMaterial({ color: '#c8103e', depthTest: false, toneMapped: false })); l.renderOrder = 20; this.measure.add(l); } this.dirty = 2; this.onmeasure?.(this.pts); }
  // zaslonska lega označenega kosa
  sidrisce() { return this.mk ? this.project(this.mk.part.g.localToWorld(this.mk.at.clone())) : null; }
  project(v) { const q = v.clone().project(this.cam); return [(q.x + 1) / 2 * this.cv.clientWidth, (1 - q.y) / 2 * this.cv.clientHeight]; }
  pxPerMm() { return this.cv.clientHeight / (2 * this.or.d * Math.tan(12 * RAD)); }
}

// Sličice delov: isti 3D model, izrisan posamično v majhno platno.
class Thumbs {
  constructor(w = 264, h = 198) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const r = this.rn = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; this.sc = new THREE.Scene(); studio(r, this.sc); this.k = new THREE.DirectionalLight('#fffaf0', 1.1); this.sc.add(this.k, this.k.target); this.cam = new THREE.PerspectiveCamera(20, w / h, .1, 900); this.cv = cv; }
  shot(p) {
    const G = new THREE.Group(), inv = new THREE.Matrix4(), box = new THREE.Box3(), t = new THREE.Box3(); p.g.updateWorldMatrix(true, true); inv.copy(p.g.matrixWorld).invert();
    let ms = p.meshes; if (p.qty > 1 && /^vijak/.test(p.id)) ms = ms.slice(0, 1); for (const m of ms) { if (!m.geometry.attributes.position) continue; const q = new THREE.Mesh(m.geometry, m.userData.mat); q.matrixAutoUpdate = false; q.matrix.multiplyMatrices(inv, m.matrixWorld); q.frustumCulled = false; G.add(q); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); t.copy(m.geometry.boundingBox).applyMatrix4(q.matrix); if (isFinite(t.min.x) && !m.userData.mat.map) box.union(t); }
    const c = box.getCenter(new THREE.Vector3()), fr = p.lift < 0 || p.id === 'steklo' || p.id === 'lunetask', ph = fr ? PI - .62 : .62, th = -.5, x = Math.sin(th) * Math.sin(ph), y = -Math.cos(th) * Math.sin(ph), z = Math.cos(ph), e = fr ? -1 : 1, n = new THREE.Vector3(x, y, z), up = new THREE.Vector3(-Math.sin(th) * z, Math.cos(th) * z, Math.sin(ph)), rt = up.clone().cross(n); let hw = .2, hh = .2, hd = 0; const v = new THREE.Vector3();
    // tesno prilagodi kadar točkam modela
    for (const q of G.children) { const A = q.geometry.attributes.position, st = Math.max(1, Math.floor(A.count / 900)); for (let i = 0; i < A.count; i += st) { v.fromBufferAttribute(A, i).applyMatrix4(q.matrix).sub(c); hw = Math.max(hw, Math.abs(v.dot(rt))); hh = Math.max(hh, Math.abs(v.dot(up))); hd = Math.max(hd, v.dot(n)); } if (q.material === X.steklo) q.material = new THREE.MeshStandardMaterial({ color: '#8fa3b5', roughness: .1, metalness: .3, transparent: true, opacity: .45 }); }
    const d = Math.max(hh, hw / this.cam.aspect) * 1.1 / Math.tan(10 * RAD) + hd; this.sc.add(G); this.cam.position.copy(c).addScaledVector(n, d); this.cam.near = d * .05; this.cam.far = d * 4; this.cam.up.copy(up); this.cam.lookAt(c); this.cam.updateProjectionMatrix(); this.k.position.set(c.x - d * .3, c.y + d * .5 * e, c.z + d * e); this.k.target.position.copy(c); this.rn.render(this.sc, this.cam); this.sc.remove(G); return this.cv.toDataURL('image/png');
  }
  end() { this.rn.dispose(); this.rn.forceContextLoss(); }
}
