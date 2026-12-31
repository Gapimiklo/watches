// Jedro 3D modela. Vse mere so v milimetrih. Os z gre od številčnice (z = 0) proti hrbtnemu pokrovu.
// Pogled od zadaj: krona je na +x, 12. ura na -y, 6. ura na +y.
const { PI } = Math, TAU = PI * 2, RAD = PI / 180;
const FINO = globalThis.KAK?.fino || 1, fino = n => n > 8 ? Math.round(n * FINO) : n; // gostota mrež (igra jo zviša)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, x) => a + (b - a) * x;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const polar = (r, deg, x = 0, y = 0) => [x + r * Math.cos(deg * RAD), y + r * Math.sin(deg * RAD)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), dirTo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
// točka, oddaljena r1 od a in r2 od b; s = stran (+1 levo od smeri a→b)
function tri(a, r1, b, r2, s = 1) { const d = dist(a, b), x = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - x * x)), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return [a[0] + u[0] * x - u[1] * h * s, a[1] + u[1] * x + u[0] * h * s]; }

// ---------- 2D območja z logičnimi operacijami (Clipper) ----------
const CL = ClipperLib, SC = 4000;
class Reg {
  constructor(p) { this.p = p || []; }
  static poly(pts) { const q = pts.map(a => ({ X: Math.round(a[0] * SC), Y: Math.round(a[1] * SC) })); if (!CL.Clipper.Orientation(q)) q.reverse(); return new Reg([q]); }
  static disc(x, y, r, n) { n = fino(n || Math.max(28, Math.min(180, Math.round(26 * Math.sqrt(r) + 18)))); const p = []; for (let i = 0; i < n; i++) p.push([x + r * Math.cos(i / n * TAU), y + r * Math.sin(i / n * TAU)]); return Reg.poly(p); }
  static rect(x0, y0, x1, y1) { return Reg.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); }
  static ring(x, y, r0, r1) { return Reg.disc(x, y, r1).sub(Reg.disc(x, y, r0)); }
  static sector(x, y, r0, r1, a0, a1) { const p = [], n = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 3 * FINO)); for (let i = 0; i <= n; i++) p.push(polar(r1, lerp(a0, a1, i / n), x, y)); if (r0 > 0) for (let i = n; i >= 0; i--) p.push(polar(r0, lerp(a0, a1, i / n), x, y)); else p.push([x, y]); return Reg.poly(p); }
  // debela lomljena črta z zaobljenimi konci
  static path(pts, w) { const o = new CL.ClipperOffset(2, SC * .003 / FINO), out = new CL.Paths(); o.AddPath(pts.map(a => ({ X: Math.round(a[0] * SC), Y: Math.round(a[1] * SC) })), CL.JoinType.jtRound, pts.length === 1 ? CL.EndType.etOpenRound : CL.EndType.etOpenRound); o.Execute(out, w / 2 * SC); return new Reg(out); }
  op(t, ...rs) { const c = new CL.Clipper(), out = new CL.Paths(); c.AddPaths(this.p, CL.PolyType.ptSubject, true); for (const r of rs) if (r && r.p.length) c.AddPaths(r.p, CL.PolyType.ptClip, true); c.Execute(t, out, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero); return new Reg(out); }
  add(...r) { return this.op(CL.ClipType.ctUnion, ...r); } sub(...r) { return this.op(CL.ClipType.ctDifference, ...r); } and(...r) { return this.op(CL.ClipType.ctIntersection, ...r); }
  off(d) { const o = new CL.ClipperOffset(2, SC * .003 / FINO), out = new CL.Paths(); o.AddPaths(this.p, CL.JoinType.jtRound, CL.EndType.etClosedPolygon); o.Execute(out, d * SC); return new Reg(out); }
  round(ro, ri = ro) { return this.off(-ro).off(ro + ri).off(-ri); }
  shapes() { const c = new CL.Clipper(), t = new CL.PolyTree(), out = []; c.AddPaths(this.p, CL.PolyType.ptSubject, true); c.Execute(CL.ClipType.ctUnion, t, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero); const v = q => q.map(a => new THREE.Vector2(a.X / SC, a.Y / SC)); const go = n => { for (const k of n.Childs()) { const s = new THREE.Shape(v(k.Contour())); for (const h of k.Childs()) { s.holes.push(new THREE.Path(v(h.Contour()))); go(h); } if (Math.abs(CL.Clipper.Area(k.Contour())) > SC * SC * .0004) out.push(s); } }; go(t); return out; }
  has(x, y) { let w = 0; for (const p of this.p) { const r = CL.Clipper.PointInPolygon({ X: x * SC, Y: y * SC }, p); if (r) w += CL.Clipper.Orientation(p) ? 1 : -1; } return w > 0; }
}

// ---------- geometrija ----------
// normale: gladke preko majhnih kotov, ostre na robovih
function crease(g, deg = 38, flat = false) {
  g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position.array, n = p.length / 9, fn = new Float32Array(n * 3), map = new Map(), out = new Float32Array(p.length), c = Math.cos(deg * RAD);
  const key = i => Math.round(p[i] * 2000) + ',' + Math.round(p[i + 1] * 2000) + ',' + Math.round(p[i + 2] * 2000), ks = new Array(n * 3);
  for (let f = 0; f < n; f++) { const o = f * 9, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2]; fn[f * 3] = ay * bz - az * by; fn[f * 3 + 1] = az * bx - ax * bz; fn[f * 3 + 2] = ax * by - ay * bx; for (let k = 0; k < 3; k++) { const q = key(o + k * 3); ks[f * 3 + k] = q; const l = map.get(q); l ? l.push(f) : map.set(q, [f]); } }
  for (let f = 0; f < n; f++) { const a = [fn[f * 3], fn[f * 3 + 1], fn[f * 3 + 2]], la = Math.hypot(...a) || 1; if (flat && Math.abs(a[2]) > .9999 * la) { for (let k = 0; k < 3; k++) out[f * 9 + k * 3 + 2] = Math.sign(a[2]); continue; } for (let k = 0; k < 3; k++) { let x = 0, y = 0, z = 0; for (const h of map.get(ks[f * 3 + k])) { const b0 = fn[h * 3], b1 = fn[h * 3 + 1], b2 = fn[h * 3 + 2], lb = Math.hypot(b0, b1, b2) || 1; if ((a[0] * b0 + a[1] * b1 + a[2] * b2) / la / lb > c) { x += b0; y += b1; z += b2; } } const l = Math.hypot(x, y, z) || 1, o = (f * 3 + k) * 3; out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l; } }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); g.deleteAttribute('uv'); return g;
}
function extrude(reg, z0, z1, bev = .03, seg = 1) { if (FINO > 1.2) seg = Math.max(2, seg); const b = Math.min(bev, (z1 - z0) * .45), sh = reg.shapes(); if (!sh.length) return new THREE.BufferGeometry(); const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0 - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 1 }); g.translate(0, 0, z0 + b); return crease(g, 38, true); }
// vrtenina: profil [[r, z], ...] od spodaj navzgor
function lathe(pr, n = 48) { n = fino(n); let V = 0; for (let i = 0; i < pr.length - 1; i++) { const [a, b] = [pr[i], pr[i + 1]]; V += (a[0] * a[0] + a[0] * b[0] + b[0] * b[0]) * (b[1] - a[1]); } if (V < 0) pr = [...pr].reverse(); const v = [], P = (i, k) => { const a = k / n * TAU; return [pr[i][0] * Math.cos(a), pr[i][0] * Math.sin(a), pr[i][1]]; }; for (let i = 0; i < pr.length - 1; i++) for (let k = 0; k < n; k++) { const a = P(i, k), b = P(i, k + 1), c = P(i + 1, k + 1), d = P(i + 1, k); if (pr[i][0] > 1e-6) v.push(...a, ...b, ...c); if (pr[i + 1][0] > 1e-6) v.push(...a, ...c, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return crease(g); }
const cyl = (r, z0, z1, b = .02, n) => lathe([[0, z0], [r - b, z0], [r, z0 + b], [r, z1 - b], [r - b, z1], [0, z1]], n || Math.max(20, Math.min(120, Math.round(24 * Math.sqrt(r) + 14))));
const tube = (r0, r1, z0, z1, b = .02, n) => lathe([[r0, z0 + b], [r0 + b, z0], [r1 - b, z0], [r1, z0 + b], [r1, z1 - b], [r1 - b, z1], [r0 + b, z1], [r0, z1 - b], [r0, z0 + b]], n || Math.max(24, Math.min(140, Math.round(24 * Math.sqrt(r1) + 16))));
// os s čepoma: ra telo, rp čep, pl dolžina čepa
const arbor = (z0, z1, ra, rp, pl = .22) => lathe([[0, z0], [rp * .8, z0], [rp, z0 + .02], [rp, z0 + pl], [ra * .8, z0 + pl], [ra, z0 + pl + .04], [ra, z1 - pl - .04], [ra * .8, z1 - pl], [rp, z1 - pl], [rp, z1 - .02], [rp * .8, z1], [0, z1]], 24);
// cikloidni zob: r = z·m/2; kolo ima daljšo glavo, pastorek krajšo in polnejšo
function gearReg(z, m, o = {}) {
  const r = z * m / 2, pin = z < 20, ad = (o.add ?? (pin ? .95 : 1.3)) * m, de = (o.ded ?? 1.45) * m, w = (o.w ?? (pin ? .4 : .49)) * TAU / z / 2, p = [];
  const prof = o.saw ? [[-de, -1.5], [ad * .8, .55], [ad * .8, .75], [-de, .62]] : [[-de, -1.12], [-de * .25, -1], [0, -1], [ad * .45, -.8], [ad * .8, -.45], [ad, 0], [ad * .8, .45], [ad * .45, .8], [0, 1], [-de * .25, 1], [-de, 1.12]];
  if (FINO > 1.2 && !o.saw) for (let i = prof.length - 2; i >= 0; i--) { const q = k => prof[Math.min(prof.length - 1, Math.max(0, k))], [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; if (b[0] >= 0 && c[0] >= 0) prof.splice(i + 1, 0, [0, 1].map(e => (9 * (b[e] + c[e]) - a[e] - d[e]) / 16)); } // glava zoba je krivulja, ne lomljena črta
  for (let i = 0; i < z; i++) { const a = i / z * TAU + (o.ph || 0); for (const [d, k] of prof) p.push([(r + d) * Math.cos(a + k * w), (r + d) * Math.sin(a + k * w)]); } return Reg.poly(p);
}
// kolo s kraki
function wheelReg(z, m, o = {}) { const r = z * m / 2, rim = o.rim ?? Math.max(.28, r * .13), hub = o.hub ?? Math.max(.35, r * .2), sp = o.sp ?? 4, sw = o.sw ?? Math.max(.2, r * .11), ro = r - 1.45 * m - rim; let g = gearReg(z, m, o); if (sp && ro > hub + .3) { let q = Reg.ring(0, 0, hub, ro); const bars = []; for (let i = 0; i < sp; i++) { const a = i / sp * 360 + (o.sa || 0); bars.push(Reg.path([[0, 0], polar(r, a)], sw)); } g = g.sub(q.sub(...bars).round(Math.min(.14, sw * .5), .01)); } if (o.bore) g = g.sub(Reg.disc(0, 0, o.bore)); return g; }
// spiralni trak: f(s) → [r, kot]; debelina th, višina z0..z1
function ribbon(seg) { const g = new THREE.BufferGeometry(), n = seg + 1, idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 8 * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 8 * 3), 3)); for (let i = 0; i < seg; i++) for (let k = 0; k < 4; k++) { const a = i * 8 + k * 2, b = a + 1, c = a + 8, d = a + 9; idx.push(a, c, b, b, c, d); } g.setIndex(idx); return g; }
function setRibbon(g, f, th, z0, z1) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, n = P.length / 24, h = th / 2; let q = f(0), x0 = q[0] * Math.cos(q[1]), y0 = q[0] * Math.sin(q[1]);
  for (let i = 0; i < n; i++) { const q2 = f(Math.min(1, (i + 1) / (n - 1))), x1 = q2[0] * Math.cos(q2[1]), y1 = q2[0] * Math.sin(q2[1]); let tx = x1 - x0, ty = y1 - y0, l = Math.hypot(tx, ty); if (l < 1e-9) { const o = (i - 1) * 24; tx = N[o + 1]; ty = -N[o]; l = 1; tx = -tx; ty = -ty; } tx /= l; ty /= l; const nx = ty, ny = -tx, o = i * 24; const put = (k, sx, z, a, b, c) => { const j = o + k * 3; P[j] = x0 + nx * h * sx; P[j + 1] = y0 + ny * h * sx; P[j + 2] = z; N[j] = a; N[j + 1] = b; N[j + 2] = c; }; put(0, 1, z0, nx, ny, 0); put(1, 1, z1, nx, ny, 0); put(2, 1, z1, 0, 0, 1); put(3, -1, z1, 0, 0, 1); put(4, -1, z1, -nx, -ny, 0); put(5, -1, z0, -nx, -ny, 0); put(6, -1, z0, 0, 0, -1); put(7, 1, z0, 0, 0, -1); x0 = x1; y0 = y1; }
  g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.boundingSphere = null; return g;
}
// vijak z zarezo; vrh glave pri z = 0, raste navzdol
function screwGeo(r, h, rs, len, slot = r * .3) { const seg = s => { const p = [], a0 = Math.asin(slot / 2 / r); const n = fino(18); for (let i = 0; i <= n; i++) { const a = a0 + (PI - 2 * a0) * i / n; p.push([r * Math.cos(a), s * r * Math.sin(a)]); } return Reg.poly(p); }; const th = []; const n = Math.max(3, Math.round(len / .18)); for (let i = 0; i <= n * 2; i++) th.push([rs * (i % 2 ? 1 : .82), -h - len + len * i / (n * 2)]); return merge([extrude(seg(1).add(seg(-1)), -h * .55, 0, r * .1, 2), cyl(r, -h, -h * .54, .01, 40), lathe([[0, -h - len], ...th], 20)]); }
function merge(gs) { gs = gs.filter(g => g.attributes.position); let n = 0; gs = gs.map(g => g.index ? g.toNonIndexed() : g); for (const g of gs) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const g of gs) { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g; }
const moved = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g = g.clone(); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
// kvader z zaobljenimi robovi
const box = (x0, y0, z0, x1, y1, z1, b = .04) => extrude(Reg.rect(x0, y0, x1, y1), z0, z1, b);

// ---------- materiali ----------
// Brušenje ni slika: senčilnik upogne normalo po smeri raz, zato se odsev premika kot na pravi kovini.
const GLSL = `
varying vec3 vOP; varying vec3 vON;
float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
vec3 grain(vec2 p){
#if FIN==1
  return vec3(normalize(vec2(-p.y,p.x)+1e-5),length(p));
#elif FIN==2
  return vec3(normalize(p+1e-5),atan(p.y,p.x)*6.);
#elif FIN==3
  vec2 d=vec2(cos(FA),sin(FA)); return vec3(d,d.x*p.y-d.y*p.x);
#elif FIN==4
  float c=cos(FA),s=sin(FA); vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y); float u=fract(q.y/FW)-.5; float a=u*.42; vec2 g=vec2(sin(a),cos(a)); return vec3(c*g.x-s*g.y,s*g.x+c*g.y,q.x*cos(a)-q.y*sin(a));
#elif FIN==5
  vec2 best=vec2(1.,0.); float w=FW; vec2 b=floor(p/w);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 k=b+vec2(float(i),float(j)); vec2 ce=(k+vec2(.5+.5*mod(k.y,2.),.5))*w; vec2 d=p-ce; if(dot(d,d)<w*w*.46) best=vec2(-d.y,d.x);} return vec3(normalize(best+1e-5),length(best));
#endif
}
`;
// posnet rob je poliran, ravne ploskve imajo sledi prstov in obdelave
const SUM = `float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=h1(i.x+i.y*57.),b=h1(i.x+1.+i.y*57.),c=h1(i.x+i.y*57.+57.),d=h1(i.x+i.y*57.+58.); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }\n`;
const HRAP = `float az=abs(vON.z); if(az>.16&&az<.93) roughnessFactor*=.42; else if(az>=.93) roughnessFactor*=.82+.3*vn(vOP.xy*.7+3.)+.16*vn(vOP.xy*3.1); roughnessFactor=clamp(roughnessFactor,.05,1.);`;
function finish(m, fin, k = .75, w = 1, ang = 0) {
  m.onBeforeCompile = s => {
    const def = `#define FIN ${fin}\n#define FW ${w.toFixed(4)}\n#define FA ${ang.toFixed(4)}\n`;
    s.vertexShader = 'varying vec3 vOP; varying vec3 vON;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP=position; vON=normal;');
    s.fragmentShader = def + 'uniform mat3 normalMatrix;\n' + GLSL + SUM + s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${HRAP}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if(abs(vON.z)>.9){ vec3 G=grain(vOP.xy); vec3 T=normalize(normalMatrix*vec3(G.xy,0.)); vec3 V=normalize(vViewPosition); if(vViewPosition.z>450.) V=normalize(vec3(vViewPosition.xy,62.)); vec3 B=normalize(cross(T,V)); vec3 nn=normalize(cross(B,T)); if(dot(nn,normal)<0.) nn=-nn;
    float q=G.z*26., am=clamp(1.2-fwidth(q)*1.4,0.,1.), fi=fract(q), n0=floor(q), no=mix(h1(n0),h1(n0+1.),fi)-.5; float q2=G.z*7., no2=mix(h1(floor(q2)),h1(floor(q2)+1.),fract(q2))-.5; nn=normalize(nn+cross(T,nn)*(no*.16*am+no2*.07)); normal=normalize(mix(normal,nn,${k.toFixed(3)})); }`);
  };
  m.customProgramCacheKey = () => ['f', fin, k, w, ang].join(); return m;
}
const std = (color, metalness, roughness, o = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, side: THREE.DoubleSide, envMapIntensity: metalness < .3 ? .4 : 1, ...o });
const phys = (color, metalness, roughness, o = {}) => new THREE.MeshPhysicalMaterial({ color, metalness, roughness, side: THREE.DoubleSide, ...o });
// prerez: notranje ploskve se izrišejo ravno in šrafirano, zato je prerezano telo videti polno
const CUT = { value: 0 }, LIN = { value: 0 };
function cutable(m) { const f0 = m.onBeforeCompile, k0 = m.customProgramCacheKey; m.onBeforeCompile = (s, r) => { f0.call(m, s, r); s.uniforms.uCut = CUT; s.uniforms.uLin = LIN; s.fragmentShader = 'uniform float uCut,uLin;\n' + s.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
  if(uCut>.5&&!gl_FrontFacing){ vec3 b=pow(diffuse,vec3(.4545)); float h=step(.74,fract((gl_FragCoord.x+gl_FragCoord.y)/10.)); vec3 hc=mix(b*.95,b*.5,h); gl_FragColor=vec4(uLin>.5?pow(hc,vec3(2.2)):hc,1.); }`); }; m.customProgramCacheKey = () => 'cut|' + k0.call(m); return m; }
// rubin: svetloba se v njem lomi in obarva; modreno jeklo: tanka plast oksida pod kotom prehaja v vijolično
const lom = (m, barva, moc) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV)
 { vec3 V=normalize(vViewPosition),r1=refract(-V,normal,.57),r2=refract(-V,normalize(normal+V*.35),.62); vec3 a=textureCubeUV(envMap,inverseTransformDirection(vec3(r1.xy,-r1.z),viewMatrix),.12).rgb,b=textureCubeUV(envMap,inverseTransformDirection(vec3(-r2.xy,-r2.z),viewMatrix),.35).rgb; float f=1.-abs(dot(normal,V)); vec3 T=vec3(${barva}); totalEmissiveRadiance+=(a*pow(T,vec3(1.+f*1.6))+b*pow(T,vec3(2.2))*.7)*${moc}+T*T*.05; }
#endif`).replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;', 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;'); }; m.customProgramCacheKey = () => 'lom' + barva + moc; return m; };
const oksid = m => { m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vOP,vON;varying mat3 vNM;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP=position;vON=normal;vNM=normalMatrix;'); s.fragmentShader = 'varying vec3 vOP,vON;varying mat3 vNM;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n if(abs(vON.z)>.9) normal=normalize(normal+vNM*vec3(vOP.xy*.16,0.));`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n float ko=1.-abs(dot(normalize(vNormal),normalize(vViewPosition))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.03,.3),smoothstep(.15,.85,ko)*.75);`); }; m.customProgramCacheKey = () => 'oksid'; return m; };
// steklo: vidi se samo zrcalni odsev, ki se prišteje temu, kar je za steklom
const odsev = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <output_fragment>', 'gl_FragColor=vec4(outgoingLight,diffuseColor.a);'); }; m.customProgramCacheKey = () => 'odsev'; return m; };
const X = {};
function makeMaterials() {
  Object.assign(X, {
    ploca: finish(std('#c9c5bc', 1, .34), 5, .3, .95), plocaZ: finish(std('#d8b36a', 1, .36), 3, .5, 1, .3), cotesZ: finish(std('#dcb870', 1, .32), 4, .4, 1.25, 0), cotes: finish(std('#cbc8c1', 1, .27), 4, .62, 1.75, .9), cotes2: finish(std('#cbc8c1', 1, .27), 4, .62, 1.25, 0), nikelj: std('#d6d3cb', 1, .32), nikeljB: finish(std('#d6d3cb', 1, .3), 3, .6, 1, .4),
    med: finish(std('#dfb465', 1, .27), 1, .72), medP: std('#dcae5c', 1, .22), zlato: std('#e6bd6c', 1, .2), jeklo: finish(std('#c9cdd3', 1, .2), 3, .5, 1, .6), jekloB: finish(std('#c9ccd1', 1, .28), 1, .85), jekloL: finish(std('#c4c8ce', 1, .26), 3, .75), jekloT: std('#8d9298', 1, .38),
    modro: oksid(std('#14309c', 1, .17)), rubin: lom(phys('#2a0008', 0, .07, { envMapIntensity: .9, ior: 1.76 }), '.66,.012,.075', '.95'), lira: std('#e8bf62', 1, .18), nemir: finish(std('#dfb768', 1, .2), 1, .5), vzmet: std('#aab3c4', 1, .24), lasas: std('#7f8fb8', 1, .25),
    volfram: finish(std('#8d9096', 1, .3), 4, .62, 1.6, .5), baker: std('#b2562c', 1, .34), stator: finish(std('#a9abad', 1, .42), 3, .5), magnet: std('#54585f', 1, .35), plastB: std('#ece9e1', 0, .5), plastC: std('#101114', 0, .42), plastS: finish(std('#4a4d53', .1, .5), 3, .2), plastR: std('#7e2c18', 0, .5), vezje: std('#0b4a30', .05, .5), vezjeR: std('#7a3a10', .1, .5), vezjeC: std('#17233f', .05, .5), vezjeB: std('#0b3170', .05, .5), modraF: std('#14789f', 0, .45), kontakt: std('#e2b64f', 1, .24), cip: std('#08090b', .1, .55), kan: finish(std('#cfd0d0', 1, .24), 1, .5), bat: finish(std('#d2d3d3', 1, .24), 1, .8),
    ohis: finish(std('#cfd0d2', 1, .3), 3, .6), ohisP: std('#cbcdd0', 1, .1), steklo: odsev(phys('#000000', 0, .02, { transparent: true, opacity: .035, depthWrite: false, ior: 1.77, envMapIntensity: .62, side: THREE.FrontSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })), guma: std('#1a1a1a', 0, .75), stev: finish(std('#f1efe8', .15, .42), 2, .25), stevC: finish(std('#10245a', .95, .3), 2, .92), lume: std('#dff0d2', 0, .6, { emissive: '#5f8f4a', emissiveIntensity: .12 }), stevG: finish(std('#33373d', .85, .36), 2, .8), stevS: finish(std('#f0f0ea', .35, .4, { envMapIntensity: .9 }), 2, .6), kazalT: std('#4d5159', 1, .16), tisk: std('#17181b', 0, .5), belo: std('#fbfaf6', 0, .55), rdeca: std('#a50a26', .25, .32), kazal: std('#0e2380', 1, .22), kazalJ: std('#d4d7dc', 1, .12),
    celica: finish(phys('#170d2b', .55, .32, { clearcoat: .6, clearcoatRoughness: .15 }), 3, .5), stevP: phys('#1b2b33', .1, .38, { transparent: true, opacity: .8, clearcoat: .5, clearcoatRoughness: .2 }), prosoj: phys('#eceae2', 0, .5, { transparent: true, opacity: .93 }), alu: finish(std('#d5d7da', 1, .4), 1, .7), siv: std('#8f969e', .4, .35), stevT: finish(std('#2b2320', .85, .36), 2, .85), termoP: std('#c08a5a', .9, .42), termoN: std('#5b7396', .9, .4), kvarc: phys('#dfeaf2', 0, .05, { transparent: true, opacity: .72, clearcoat: 1 }), keram: std('#efeeea', 0, .45), izol: std('#26272b', 0, .6), dates: std('#f7f6f1', 0, .5),
  });
  for (const k in X) if (!X[k].transparent) cutable(X[k]);
}

// ---------- mehanizem in deli ----------
// zunanja stran ploskev mora gledati navzven (sicer se prerez šrafira na napačni strani)
function outward(g) {
  if (g.userData.ok || g.index || !g.attributes.position) return g; g.userData.ok = 1; const a = g.attributes.position.array; let v = 0;
  for (let i = 0; i < a.length; i += 9) v += a[i] * (a[i + 4] * a[i + 8] - a[i + 5] * a[i + 7]) - a[i + 1] * (a[i + 3] * a[i + 8] - a[i + 5] * a[i + 6]) + a[i + 2] * (a[i + 3] * a[i + 7] - a[i + 4] * a[i + 6]); if (v >= -1e-5) return g;
  for (const k in g.attributes) { const A = g.attributes[k], s = A.itemSize, w = A.array; for (let i = 0; i < w.length; i += s * 3) for (let q = 0; q < s; q++) { const t = w[i + s + q]; w[i + s + q] = w[i + 2 * s + q]; w[i + 2 * s + q] = t; } if (k === 'normal') for (let i = 0; i < w.length; i++) w[i] = -w[i]; } return g;
}
class Part {
  constructor(mov, id, o) { Object.assign(this, { id, mov, lift: 0, qty: 1, meshes: [], cyls: [] }, o); this.g = new THREE.Group(); this.r = new THREE.Group(); this.g.add(this.r); this.pos = [0, 0, 0]; }
  at(x, y, z = 0) { this.pos = [x, y, z]; return this; }
  // mreža v vrtečem delu (r) ali mirujočem (g)
  add(geo, mat, x = 0, y = 0, z = 0, fixed = false) { const m = new THREE.Mesh(outward(geo), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !mat.transparent; m.userData.part = this; m.userData.mat = mat; (fixed ? this.g : this.r).add(m); this.meshes.push(m); return m; }
  env(r, z0, z1, x = 0, y = 0, tag) { this.cyls.push({ x: this.pos[0] + x, y: this.pos[1] + y, r, z0, z1, p: this, tag }); return this; }
}
class Mov {
  constructor(spec) { Object.assign(this, spec); this.parts = []; this.root = new THREE.Group(); this.ticks = []; }
  part(id, o = {}) { const p = new Part(this, id, o); this.parts.push(p); this.root.add(p.g); return p; }
  get(id) { return this.parts.find(p => p.id === id); }
  cyls() { return this.parts.flatMap(p => p.cyls); }
  // unija ovojev vrtečih delov v rezini z0..z1, povečana za zračnost c
  clear(z0, z1, c = .12, skip = []) { const rs = this.cyls().filter(q => q.z1 > z0 - .02 && q.z0 < z1 + .02 && !skip.includes(q.p.id)).map(q => Reg.disc(q.x, q.y, q.r + c)); return rs.length ? new Reg().add(...rs) : new Reg(); }
  tick(t, S) { for (const f of this.ticks) f(t, S); }
}
// kot drugega zobnika pri ubiranju (b = smer od prvega k drugemu)
const meshAng = (a1, n1, n2, b) => b + PI + PI / n2 - (a1 - b) * n1 / n2;
