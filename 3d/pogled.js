// Pregledovalnik: scena, svetloba, kamera, izbira delov, razstavljanje, prerez, merilo.
// studio: temna soba z mehkimi svetlobnimi polji, enako na obeh straneh ure
function studio(rn, sc) {
    const s = new THREE.Scene(), add = (w, h, x, y, z, i, c = '#ffffff') => { for (const q of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y * q, z * q); m.lookAt(0, 0, 0); s.add(m); } };
    s.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=abs(p.z);gl_FragColor=vec4(mix(vec3(.05,.052,.06),vec3(.27,.275,.29),smoothstep(.15,1.,h)),1.);}' })));
    add(24, 14, -16, 18, 28, 2.9, '#fffdf8'); add(9, 30, 34, 6, 15, 2.6, '#f3f7ff'); add(26, 5, 4, -34, 16, 2.2, '#fff4e4'); add(5, 26, -38, -8, 9, 1.8); add(9, 9, 15, 13, 34, 1.5);
    const pm = new THREE.PMREMGenerator(rn); sc.environment = pm.fromScene(s, .008).texture;
}
class Viewer {
  constructor(cv) {
    this.cv = cv; const r = this.rn = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .95; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.localClippingEnabled = true;
    this.sc = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(24, 1, 1, 900); this.cam.up.set(0, 1, 0);
    makeMaterials(); this.env();
    const k = this.key = new THREE.DirectionalLight('#fffaf0', 1.25); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .03; k.shadow.radius = 3; this.sc.add(k, k.target); this.fill = new THREE.DirectionalLight('#dfe8ff', .25); this.sc.add(this.fill);
    this.ghost = new THREE.MeshBasicMaterial({ color: '#59606c', transparent: true, opacity: .03, depthWrite: false, side: THREE.DoubleSide });
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); this.measure = new THREE.Group(); this.sc.add(this.measure);
    this.S = { t: 0, vis: 0, fast: false, wind: .8, pull: 0, crownAng: 0, windAng: 0, setAng: 0, rotor: 0, winding: 0 }; this.speed = 1; this.run = true;
    this.or = { th: -.5, ph: .62, d: 90, tx: 0, ty: 0, tz: 2, fov: 24 }; this.go = { ...this.or }; this.ex = this.exT = 0; this.open = this.openT = 0; this.step = 1e3; this.state = 'odprta'; this.cache = {}; this.dirty = 2; this.input();
  }
  env() { studio(this.rn, this.sc); }
  load(key) {
    if (this.mv) this.sc.remove(this.mv.root); let mv = this.cache[key]; if (!mv) { mv = this.cache[key] = KAL[key](); mv.key = key; const o = p => { const i = VRSTA.indexOf(p.id); return i < 0 ? 900 : i; }; mv.parts.sort((a, b) => o(a) - o(b)); mv.order = mv.parts.filter(p => !p.kase); const old = Object.keys(this.cache).filter(k => k !== key); while (old.length > 2) { const k = old.shift(); this.cache[k].root.traverse(m => m.geometry?.dispose()); delete this.cache[k]; } for (const p of mv.parts) { p.with = (OB[p.id] || '').split(' ');  p.info ||= p.id; } for (const p of mv.parts) { p.base = new THREE.Vector3(...p.pos); p.g.position.copy(p.base); p.on = 1; } }
    this.mv = mv; this.EXP = 0; this.sc.add(mv.root); this.S.wind = mv.wind0 ?? .8; this.sel = null; this.step = 1e3; const R = mv.R; Object.assign(this.key.shadow.camera, { left: -R * 1.5, right: R * 1.5, top: R * 1.5, bottom: -R * 1.5, near: 1, far: 260 }); this.key.shadow.camera.updateProjectionMatrix(); this.demo = null; this.side = null; this.applySel(); this.dirty = 3; this.measure.clear(); this.pts = []; return mv;
  }
  // ---- izbira
  select(id, mode) { this.sel = id && this.mv.get(id) || null; this.applySel(); if (this.sel) this.focus(this.sel); this.dirty = 2; }
  applySel() { const s = this.sel, clip = this.section ? [this.plane] : null; for (const p of this.mv.parts) for (const m of p.meshes) { m.material = !s || s === p || s.with?.includes(p.id) ? m.userData.mat : this.ghost; m.castShadow = m.material !== this.ghost && !m.material.transparent; m.renderOrder = m.material === this.ghost ? 5 : 0; if (this.solo && s) m.visible = m.material !== this.ghost; else m.visible = true; } for (const p of this.mv.parts) for (const m of p.meshes) { m.userData.mat.clippingPlanes = clip; m.userData.mat.clipShadows = true; } this.ghost.clippingPlanes = clip; this.dirty = 2; }
  bounds(ps) { const b = new THREE.Box3(), t = new THREE.Box3(); for (const p of ps) for (const m of p.meshes) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); if (m.geometry.boundingBox.isEmpty() || !isFinite(m.geometry.boundingBox.min.x)) continue; m.updateWorldMatrix(true, false); t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); b.union(t); } return b; }
  focus(p) { const b = this.bounds([p]); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), r = Math.max(1.1, s.length() / 2); Object.assign(this.go, { tx: c.x, ty: c.y, tz: c.z, d: this.fit(r * 1.25) }); if (!this.flat) { const front = c.z < .55 && !p.kase || p.front; this.go.ph = front ? PI - .75 : .75; } }
  fit(r) { const a = this.cam.aspect || 1.3, f = 24 * RAD / 2; return r / Math.sin(f) / Math.min(1, a); }
  home() { const R = this.mv.R, cs = this.state === 'zaprta' || this.state === 'odprta'; if (this.exT) { const [a, b] = this.range(), ph = this.go.ph, h = ((b - a) * Math.abs(Math.sin(ph)) + 2 * R * Math.abs(Math.cos(ph))) / 2, w = R + 4, A = this.cam.aspect || 1.3; Object.assign(this.go, { tx: 2, ty: 0, tz: (a + b) / 2, d: Math.max(h, w / A) * 1.08 / Math.tan(12 * RAD) + R * .6 }); } else Object.assign(this.go, { tx: cs ? 0 : R * .1, ty: 0, tz: 2, d: this.fit(cs ? (this.mv.Rw || R + 5) + .6 : (this.mv.Rs || R) + 1.8) }); }
  range() { let a = 0, b = 0; for (const p of this.mv.parts) if (!p.kase) { a = Math.min(a, p.lift); b = Math.max(b, p.lift); } this.EXP = clamp(3.1 * this.mv.R / (b - a), .8, 1.9); return [a * this.EXP - 1, b * this.EXP + 5]; }
  view(n) { const v = { zadaj: [0, .0004], spredaj: [0, PI - .0004], strani: [-.35, PI / 2 - .02], prosto: [-.55, .72] }[n]; this.go.th = v[0]; this.go.ph = v[1]; this.home(); this.dirty = 2; }
  setState(s) { this.state = s; this.openT = s === 'zaprta' ? 0 : 1; this.exT = s === 'razstavljeno' ? 1 : 0; this.home(); this.dirty = 2; }
  setFlat(on) { this.flat = on; this.go.fov = on ? 1.2 : 24; if (on) { this.go.th = 0; this.go.ph = this.go.ph > PI / 2 ? PI - .0004 : .0004; } this.dirty = 3; }
  setSection(on, y = 0) { this.section = on; CUT.value = on ? 1 : 0; this.plane.constant = -y; this.applySel(); }
  // ---- izris
  place() { if (!this.EXP) this.range();
    const e = this.ex, o = this.open, kv = this.state === 'zaprta' || this.state === 'odprta'; let i = 0;
    for (const p of this.mv.parts) {
      const d = p.g.userData.dx || 0, seq = this.step >= 1e3 ? 1 : clamp(this.step - i), k = (1 - smooth(0, 1, seq)); if (!p.kase) i++;
      const s = p.lift < 0 || p.ex ? -1 : 1, dm = this.demo && (this.demo.p === p) ? smooth(0, .3, this.demo.t) * (1 - smooth(.45, 1, this.demo.t)) : 0; p.g.position.set(p.base.x + d + (p.ex ? p.ex[0] * (e + k * 1.4 + dm) : 0), p.base.y, p.base.z + p.lift * (this.EXP || 1) * e + (p.ex ? 0 : s * (k * 16 + dm * 7)));
      if (p.back) { p.g.position.z += 46 * o * o; p.g.rotation.z = o * 5; } if (p.id === 'tesnilo') p.g.position.z += 34 * o * o; if (p.spinLift) for (const m of p.meshes) m.rotation.z = (m.userData.r0 ??= m.rotation.z) + Math.min(e * 14 + k * 14, 14) + dm * 16;
      p.g.visible = p.kase ? kv && !(p.back && o > .97) && !(p.id === 'tesnilo' && o > .97) && this.step >= 1e3 : seq > .001 && !(p.dial && this.state === 'mehanizem' && this.step >= 1e3);
    }
  }
  frame(dt) {
    const S = this.S, ease = 1 - Math.exp(-dt * 7), r = this.or, g = this.go; let mv = 0; if (!this.mv) return;
    for (const k in g) { const d = g[k] - r[k]; if (Math.abs(d) > 1e-4) { r[k] += d * (k === 'fov' ? 1 - Math.exp(-dt * 5) : ease); mv = 1; } }
    for (const [a, b] of [['ex', 'exT'], ['open', 'openT']]) { const d = this[b] - this[a]; if (Math.abs(d) > 1e-4) { this[a] += clamp(d, -dt * 1.1, dt * 1.1); mv = 1; } }
    if (this.demo) { this.demo.t += dt / 2.6; if (this.demo.t >= 1) this.demo = null; mv = 1; }
    if (this.seq) { this.step += dt * (this.seqRate || 1.1); if (this.step > this.count() + .5) { this.step = 1e3; this.seq = false; } this.sideFor(); this.onstep?.(); mv = 1; }
    const hold = this.mv.hack && S.pull > .5; if (this.run && !hold) { S.t += dt * this.speed; S.fast = this.speed > 1.01; S.vis += dt * Math.min(1, this.speed); if (!S.fast) S.vis = S.t; }
    // navijanje in nastavljanje
    const w = this.act === 'navij', n = this.act === 'nastavi'; S.pull += ((n ? 1 : 0) - S.pull) * (1 - Math.exp(-dt * 9)); S.winding = w; if (w) { S.windAng += dt * 5; S.crownAng += dt * 5; S.wind = Math.min(1, S.wind + dt * .045); } else if (n && S.pull > .9) { S.crownAng += dt * 2.6; S.setAng += dt * 2.6; }
    if (this.run) { S.wind = Math.max(0, S.wind - dt * this.speed / 3600 / (this.mv.reserve || 48)); const ra = this.mv.rotorAng; S.swing = ra ? ra(S.vis) : 0; }
    if (!(this.run || mv || w || n || S.pull > .001 || this.dirty > 0)) return; this.dirty--;
    this.mv.tick(S.t, S); this.place(); this.camera(); this.rn.render(this.sc, this.cam); this.after?.();
  }
  camera() { const o = this.or, f = 24 / o.fov, d = o.d * Math.tan(12 * RAD) / Math.tan(o.fov / 2 * RAD), sp = Math.sin(o.ph), c = this.cam, x = Math.sin(o.th) * sp, y = -Math.cos(o.th) * sp, z = Math.cos(o.ph); c.fov = o.fov; c.near = Math.max(.3, d - 140); c.far = d + 160; c.position.set(o.tx + x * d, o.ty + y * d, o.tz + z * d); const u = o.ph > PI / 2 ? -1 : 1; c.up.set(-Math.sin(o.th) * Math.cos(o.ph) * 1, Math.cos(o.th) * Math.cos(o.ph), Math.sin(o.ph)); c.lookAt(o.tx, o.ty, o.tz); c.updateProjectionMatrix(); const R = this.mv.R, L = this.key, back = z >= 0 ? 1 : -1; this.lz = lerp(this.lz ?? back, back, .2); L.position.set(o.tx - R * 1.4, o.ty + this.lz * R * 2.2, o.tz + this.lz * R * 4.2 + .01); L.target.position.set(o.tx * .5, o.ty * .5, o.tz); this.fill.position.set(R * 3, -R * 2, this.lz * R * 2); }
  // med sestavljanjem kamera sama gre na stran, kjer del vstaviš
  sideFor() { if (this.flat) return; const p = this.mv.order[clamp(Math.floor(this.step), 0, this.count() - 1)], f = this.step < 1e3 && p.lift < 0; if (f !== this.side) { this.side = f; this.go.ph = f ? PI - .85 : .75; this.go.th = f ? .4 : -.45; } }
  count() { return this.mv.parts.filter(p => !p.kase).length; }
  size() { const w = this.cv.clientWidth, h = this.cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return; this.rn.setPixelRatio(d * (this.q || 1)); this.rn.setSize(w, h, false); this.cam.aspect = w / h; this.dirty = 3; if (this.mv) this.frame(0); }
  // ---- vnos
  ray(e) { const r = this.cv.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), rc = new THREE.Raycaster(); rc.setFromCamera(v, this.cam); const h = rc.intersectObject(this.mv.root, true).filter(q => q.object.visible && q.object.material !== this.ghost && !(q.object.material === X.steklo && !this.sel) && this.shown(q.object) && !(this.section && this.plane.distanceToPoint(q.point) < 0)); return h[0]; }
  shown(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  input() {
    const c = this.cv, P = new Map(); let mvd = 0, pd = 0, lm = null; c.style.touchAction = 'none';
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); mvd = 0; pd = 0; });
    c.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) { this.onhover?.(e); return; } const a = P.get(e.pointerId), dx = e.clientX - a[0], dy = e.clientY - a[1]; P.set(e.pointerId, [e.clientX, e.clientY]); mvd += Math.abs(dx) + Math.abs(dy); const g = this.go, k = 1 / c.clientHeight, pan = (x, y) => { const s = g.d * 2 * Math.tan(12 * RAD) * k, m = this.cam.matrixWorld.elements; for (const [i, q] of [[0, 'tx'], [1, 'ty'], [2, 'tz']]) { g[q] += -m[i] * x * s + m[4 + i] * y * s; this.or[q] = g[q]; } };
      if (P.size === 1) { if (e.buttons & 2 || e.shiftKey || this.flat && !this.measuring) pan(dx, dy); else { g.th -= dx * k * 4 * (g.ph > PI / 2 ? 1 : 1); g.ph = clamp(g.ph - dy * k * 4, .0004, PI - .0004); this.or.th = g.th; this.or.ph = g.ph; } } else { const v = [...P.values()], d = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]); if (pd) { g.d = clamp(g.d * pd / d, 4, 400); this.or.d = g.d; } pd = d; pan(dx / 2, dy / 2); } this.dirty = 2; });
    const up = e => { const one = P.size === 1; P.delete(e.pointerId); pd = 0; if (one && mvd < 6 && e.type === 'pointerup') { const h = this.ray(e); if (this.measuring) { if (h) this.addPoint(h.point); } else this.onpick?.(h ? h.object.userData.part : null); } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { e.preventDefault(); this.go.d = clamp(this.go.d * Math.exp(e.deltaY * .0011), 4, 400); this.dirty = 2; }, { passive: false });
  }
  addPoint(p) { if (!this.pts || this.pts.length >= 2) { this.pts = []; this.measure.clear(); } this.pts.push(p.clone()); const s = this.or.d * .0035, m = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), new THREE.MeshBasicMaterial({ color: '#c8103e', depthTest: false, toneMapped: false })); m.position.copy(p); m.renderOrder = 20; this.measure.add(m); if (this.pts.length === 2) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(this.pts), new THREE.LineBasicMaterial({ color: '#c8103e', depthTest: false, toneMapped: false })); l.renderOrder = 20; this.measure.add(l); } this.dirty = 2; this.onmeasure?.(this.pts); }
  project(v) { const q = v.clone().project(this.cam); return [(q.x + 1) / 2 * this.cv.clientWidth, (1 - q.y) / 2 * this.cv.clientHeight]; }
  pxPerMm() { return this.cv.clientHeight / (2 * this.or.d * Math.tan(12 * RAD)); }
}

// Sličice delov: isti 3D model, izrisan posamično v majhno platno.
class Thumbs {
  constructor(w = 264, h = 198) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const r = this.rn = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w, h, false); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .98; this.sc = new THREE.Scene(); studio(r, this.sc); this.k = new THREE.DirectionalLight('#fffaf0', 1.1); this.sc.add(this.k, this.k.target); this.cam = new THREE.PerspectiveCamera(20, w / h, .1, 900); this.cv = cv; }
  shot(p) {
    const G = new THREE.Group(), inv = new THREE.Matrix4(), box = new THREE.Box3(), t = new THREE.Box3(); p.g.updateWorldMatrix(true, true); inv.copy(p.g.matrixWorld).invert();
    let ms = p.meshes; if (p.qty > 1 && /^vijak/.test(p.id)) ms = ms.slice(0, 1); for (const m of ms) { if (!m.geometry.attributes.position) continue; const q = new THREE.Mesh(m.geometry, m.userData.mat); q.matrixAutoUpdate = false; q.matrix.multiplyMatrices(inv, m.matrixWorld); q.frustumCulled = false; G.add(q); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); t.copy(m.geometry.boundingBox).applyMatrix4(q.matrix); if (isFinite(t.min.x)) box.union(t); }
    const c = box.getCenter(new THREE.Vector3()), fr = p.lift < 0 || p.id === 'steklo' || p.id === 'lunetask', ph = fr ? PI - .62 : .62, th = -.5, x = Math.sin(th) * Math.sin(ph), y = -Math.cos(th) * Math.sin(ph), z = Math.cos(ph), e = fr ? -1 : 1, n = new THREE.Vector3(x, y, z), up = new THREE.Vector3(-Math.sin(th) * z, Math.cos(th) * z, Math.sin(ph)), rt = up.clone().cross(n); let hw = .2, hh = .2, hd = 0; const v = new THREE.Vector3();
    // tesno prilagodi kadar točkam modela
    for (const q of G.children) { const A = q.geometry.attributes.position, st = Math.max(1, Math.floor(A.count / 900)); for (let i = 0; i < A.count; i += st) { v.fromBufferAttribute(A, i).applyMatrix4(q.matrix).sub(c); hw = Math.max(hw, Math.abs(v.dot(rt))); hh = Math.max(hh, Math.abs(v.dot(up))); hd = Math.max(hd, v.dot(n)); } if (q.material === X.steklo) q.material = new THREE.MeshStandardMaterial({ color: '#8fa3b5', roughness: .1, metalness: .3, transparent: true, opacity: .45 }); }
    const d = Math.max(hh, hw / this.cam.aspect) * 1.1 / Math.tan(10 * RAD) + hd; this.sc.add(G); this.cam.position.copy(c).addScaledVector(n, d); this.cam.near = d * .05; this.cam.far = d * 4; this.cam.up.copy(up); this.cam.lookAt(c); this.cam.updateProjectionMatrix(); this.k.position.set(c.x - d * .3, c.y + d * .5 * e, c.z + d * e); this.k.target.position.copy(c); this.rn.render(this.sc, this.cam); this.sc.remove(G); return this.cv.toDataURL('image/png');
  }
  end() { this.rn.dispose(); this.rn.forceContextLoss(); }
}
