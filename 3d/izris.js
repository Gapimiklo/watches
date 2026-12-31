// Izris v vmesno sliko: zasenčenje režic, globinska ostrina, rentgen, risba in obris izbranega kosa.
const VSQ = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
// oslabitev rentgenskih žarkov na mm pri 100 keV (gostota × masni koeficient iz tabel NIST)
const MI = { volfram: 8.4, baker: .41, medenina: .36, zlitina: .36, jeklo: .29, vzmet: .36, magnet: 2.1, baterija: .55, steklo: .055, rubin: .068, kremen: .044, plastika: .021, vezje: .05, silicij: .043, guma: .025, barva: .03 };
const MSNOV = { ploca: 'medenina', plocaZ: 'medenina', cotesZ: 'medenina', cotes: 'medenina', cotes2: 'medenina', nikelj: 'medenina', nikeljB: 'medenina', med: 'medenina', medP: 'medenina', zlato: 'medenina', nemir: 'baker', lira: 'vzmet', vzmet: 'vzmet', lasas: 'vzmet', rubin: 'rubin', volfram: 'volfram', baker: 'baker', magnet: 'magnet', plastB: 'plastika', plastC: 'plastika', plastS: 'plastika', plastR: 'plastika', vezje: 'vezje', vezjeR: 'vezje', vezjeC: 'vezje', vezjeB: 'vezje', modraF: 'plastika', kontakt: 'baker', cip: 'silicij', bat: 'baterija', steklo: 'steklo', guma: 'guma', stev: 'medenina', stevC: 'medenina', stevG: 'medenina', stevS: 'medenina', stevT: 'medenina', kazal: 'medenina', kazalJ: 'medenina', kazalT: 'medenina', rdeca: 'medenina', lume: 'barva', tisk: 'barva', belo: 'barva', celica: 'silicij', stevP: 'plastika', prosoj: 'plastika', kvarc: 'kremen', keram: 'steklo', izol: 'plastika', dates: 'medenina', termoP: 'magnet', termoN: 'magnet' };

const MSAA = globalThis.KAK?.msaa || 4, AOK = globalThis.KAK?.ao || 2; // vzorci na piko, delitelj ločljivosti zasenčenja
class Izris {
  constructor(rn) {
    this.rn = rn; const gl = rn.getContext(), e = rn.extensions; this.ok = !!rn.capabilities.isWebGL2 && !!(e.get('EXT_color_buffer_float') || e.get('EXT_color_buffer_half_float')); this.ao = true; this.dof = 0; if (!this.ok) return;
    this.s2 = new THREE.Scene(); this.c2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s2.add(this.q);
    const HF = THREE.HalfFloatType, NF = THREE.NearestFilter, LF = THREE.LinearFilter, t = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: HF, minFilter: LF, magFilter: LF, ...o }), dt = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = NF;
    this.A = t({ samples: MSAA, depthTexture: dt }); this.O = [0, 1].map(() => t({ type: THREE.UnsignedByteType, depthBuffer: false })); this.M = t({ type: THREE.UnsignedByteType, depthBuffer: false, samples: MSAA }); this.R = t({ samples: MSAA, depthBuffer: false }); const dg = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); dg.minFilter = dg.magFilter = NF; this.G = t({ minFilter: NF, magFilter: NF, depthTexture: dg });
    const mk = (fs, un) => new THREE.ShaderMaterial({ vertexShader: VSQ, fragmentShader: 'precision highp float;varying vec2 u;\n' + fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending }), U = v => ({ value: v }), D = { tD: U(dt), iP: U(new THREE.Matrix4()), px: U(new THREE.Vector2()) };
    const POS = 'uniform sampler2D tD;uniform mat4 iP;uniform vec2 px;vec3 P(vec2 c){vec4 q=iP*vec4(vec3(c,texture2D(tD,c).x)*2.-1.,1.);return q.xyz/q.w;}\n';
    // zasenčenje iz obzorja v treh rezinah (po zamisli GTAO), polmer v mm
    this.mO = mk(POS + `uniform float Rm,K;
void main(){ float d0=texture2D(tD,u).x; if(d0>=1.){gl_FragColor=vec4(1.);return;} vec3 p=P(u);
 vec3 r=P(u+vec2(px.x,0.))-p,l=p-P(u-vec2(px.x,0.)),t=P(u+vec2(0.,px.y))-p,b=p-P(u-vec2(0.,px.y));
 vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b)); vec3 V=normalize(-p); if(dot(n,V)<0.)n=-n; p+=n*.012;
 vec2 g=gl_FragCoord.xy; float no=fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715)))),n2=fract(no*7.13+.37); float rp=clamp(Rm*K/max(.001,-p.z),6.,150.); float vis=0.;
 for(int i=0;i<3;i++){ float a=(float(i)+no)*1.04719755; vec3 dr=vec3(cos(a),sin(a),0.); vec3 o=dr-V*dot(dr,V); vec3 ax=normalize(cross(o,V)); vec3 pn=n-ax*dot(n,ax); float lp=length(pn)+1e-5; float cn=clamp(dot(pn,V)/lp,0.,1.); float gm=sign(dot(o,pn))*acos(cn);
  float h[2]; for(int s=0;s<2;s++){ float sg=s==0?-1.:1.; float c0=cos(gm+sg*1.5707963),c=c0; for(int j=0;j<4;j++){ float q=(float(j)+n2)/4.; vec2 uu=u+dr.xy*sg*(q*q*rp+1.3)*px; vec3 w=P(uu)-p; float L=length(w); float f=clamp(1.15-L*L/(Rm*Rm),0.,1.); c=max(c,mix(c0,dot(w,V)/L,f)); } h[s]=acos(clamp(c,-1.,1.)); }
  float h1=gm+max(-h[0]-gm,-1.5707963),h2=gm+min(h[1]-gm,1.5707963); vis+=lp*.25*((cn+2.*h1*sin(gm)-cos(2.*h1-gm))+(cn+2.*h2*sin(gm)-cos(2.*h2-gm))); }
 gl_FragColor=vec4(vec3(clamp(vis/3.,0.,1.)),1.); }`, { ...D, Rm: U(2), K: U(1) });
    this.mB = mk(POS + `uniform sampler2D tO;uniform vec2 dr; void main(){ float z=P(u).z,s=0.,w=0.; for(int i=-3;i<=3;i++){ vec2 c=u+dr*float(i); float k=exp(-float(i*i)/8.)*exp(-abs(P(c).z-z)*6.); s+=texture2D(tO,c).x*k; w+=k; } gl_FragColor=vec4(vec3(s/w),1.); }`, { ...D, tO: U(null), dr: U(new THREE.Vector2()) });
    const KON = `vec3 enc(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));} float gr(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
uniform sampler2D tM;uniform vec3 ac,ac2;uniform float mk; vec2 rob(vec2 c){ vec2 m=vec2(0.),a=vec2(0.); vec2 z=texture2D(tM,c).rg; for(int i=0;i<12;i++){ float t=float(i)*.5236; vec2 q=vec2(cos(t),sin(t)); m=max(m,texture2D(tM,c+q*px*2.2*dp).rg); a+=texture2D(tM,c+q*px*5.*dp).rg/12.; } return vec2(clamp(m.r-z.r,0.,1.)+z.r*.16,clamp(m.g-z.g,0.,1.)*.75+z.g*.08); }
vec4 obr(vec4 c){ if(mk<.5)return c; vec2 e=rob(u); vec4 A=vec4(ac,1.); c=mix(c,vec4(ac2,1.),clamp(e.g,0.,1.)); return mix(c,A,clamp(e.r,0.,1.)); }\n`, Q = { tM: U(this.M.texture), ac: U(new THREE.Color()), ac2: U(new THREE.Color()), mk: U(0), dp: U(1) };
    this.mF = mk(POS + 'uniform float dp;' + KON + `uniform sampler2D tA,tO;uniform float sil,foc,dof,K2,film; 
// stisne le svetle tone, barve pusti
vec3 ton(vec3 c){ float p=max(c.r,max(c.g,c.b)); if(p<.7)return c; float d=.3,n=1.-d*d/(p+d-.7); c*=n/p; float g=1.-1./(.12*(p-n)+1.); return mix(c,vec3(n),g); }
float coc(vec2 c){ float z=-P(c).z; return clamp(abs(z-foc)*dof*K2/max(z,.001),0.,5.*dp); }
void main(){ vec4 c=texture2D(tA,u); float a=texture2D(tO,u).x;
 if(dof>0.){ float bg=step(1.,texture2D(tD,u).x),r=mix(coc(u),3.*dp,bg); if(r>.7){ vec4 s=c; float w=1.,o=a; for(int i=1;i<22;i++){ float t=float(i)*2.39996+gr(gl_FragCoord.xy)*6.28,q=sqrt(float(i)/21.)*r; vec2 v=u+vec2(cos(t),sin(t))*q*px; float k=smoothstep(q-1.5*dp,q,mix(coc(v),3.*dp,step(1.,texture2D(tD,v).x)))+.02; s+=texture2D(tA,v)*k; o+=texture2D(tO,v).x*k; w+=k; } c=s/w; a=o/w; } }
 vec3 k=c.a>.001?c.rgb/c.a:vec3(0.); float ao=mix(1.,a,sil); vec3 al=clamp(k,0.,1.); vec3 mb=max(vec3(ao),((ao*(2.0404*al-.3324)+(-4.7951*al+.6417))*ao+(2.7552*al+.6903))*ao); k*=mix(vec3(ao*ao),mb,.35);
 if(film>0.)k=ton(k*film); k=enc(k)+(gr(gl_FragCoord.xy+7.)-.5)/200.; gl_FragColor=obr(vec4(k*c.a,c.a)); }`, { ...D, ...Q, tA: U(this.A.texture), tO: U(this.O[0].texture), sil: U(1), foc: U(90), dof: U(0), K2: U(1), film: U(0) });
    this.mX = mk('uniform vec2 px;uniform float dp;' + KON + `uniform sampler2D tR;uniform float k;
float gost(vec2 c){ return 1.-exp(-max(texture2D(tR,c).r,0.)*k); }
void main(){ vec4 s=texture2D(tR,u); float v=gost(u),b=0.,w=0.; for(int i=0;i<16;i++){ float t=float(i)*2.39996,q=sqrt((float(i)+.5)/16.); b+=gost(u+vec2(cos(t),sin(t))*q*9.*dp*px); w+=1.; } b/=w;
 v=clamp(v*.94+(v-b)*.85,0.,1.); v+=(gr(gl_FragCoord.xy)-.5)*.018*(.4+v); vec3 c=mix(vec3(.012,.02,.036),vec3(.36,.52,.66),smoothstep(0.,.55,v)); c=mix(c,vec3(.95,.985,1.),smoothstep(.42,1.,v));
 float g=1.-exp(-max(s.g,0.)*k*1.6-step(.0005,s.g)*.35); c=mix(c,vec3(1.,.62,.16)*(.35+.9*v),g*.85); gl_FragColor=obr(vec4(c,1.)); }`, { px: D.px, ...Q, tR: U(this.R.texture), k: U(.62) });
    // risba: prelom normale, globine ali dela je črta; štirje podvzorci zgladijo rob
    this.mL = mk(`uniform sampler2D tD;uniform mat4 iP;uniform vec2 px,gp;uniform float dp;` + KON + `uniform sampler2D tA;uniform vec3 ink,pap;
float Z(vec2 c){vec4 q=iP*vec4(0.,0.,texture2D(tD,c).x*2.-1.,1.);return q.z/q.w;}
vec4 rs(vec2 u){ vec4 c=texture2D(tA,u); vec2 o=gp; vec4 a=texture2D(tA,u+o),b=texture2D(tA,u-o),f=texture2D(tA,u+vec2(-o.x,o.y)),g=texture2D(tA,u+vec2(o.x,-o.y));
 float n=length(a.rgb-b.rgb)+length(f.rgb-g.rgb),i=step(.004,abs(a.a-b.a)+abs(f.a-g.a)),on=step(.0001,c.a);
 float z=Z(u),z1=Z(u+o),z2=Z(u-o),z3=Z(u+vec2(-o.x,o.y)),z4=Z(u+vec2(o.x,-o.y)),dz=max(abs(z1+z2-2.*z)-.6*min(abs(z1-z),abs(z2-z)),abs(z3+z4-2.*z)-.6*min(abs(z3-z),abs(z4-z)));
 float e=max(max(smoothstep(.3,.8,n)*.8,i),smoothstep(.09,.2,dz)*on); vec3 N=c.rgb*2.-1.; float s=(1.-clamp(dot(normalize(N+1e-4),normalize(vec3(-.35,.45,.8))),0.,1.))*.22;
 vec4 r=vec4(mix(pap,ink,s),1.)*on; return mix(r,vec4(ink,1.),clamp(e,0.,1.)); }
void main(){ vec2 h=px*.25; gl_FragColor=obr((rs(u+vec2(h.x,h.y))+rs(u-vec2(h.x,h.y))+rs(u+vec2(-h.x,h.y))+rs(u+vec2(h.x,-h.y)))*.25); }`, { ...D, ...Q, tD: U(dg), tA: U(this.G.texture), gp: U(new THREE.Vector2()), ink: U(new THREE.Color()), pap: U(new THREE.Color()) });
    // izbrani in preleteni kos: maska za obris
    this.sm = new THREE.Scene(); this.mm = ['#ff0000', '#00ff00'].map(c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending })); this.mc = [[], []]; this.cc = new THREE.Color(0);
  }
  size(w, h, dp) { if (!this.ok) return; w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h)); if (this.w === w && this.h === h && this.dp === dp) return; this.w = w; this.h = h; this.dp = dp; this.A.setSize(w, h); this.M.setSize(w, h); this.R.setSize(w, h); { const s = dp < 1.5 ? 2 : 1; this.G.setSize(w * s, h * s); this.mL.uniforms.gp.value.set(1 / w / s, 1 / h / s); } for (const o of this.O) o.setSize(Math.ceil(w / AOK), Math.ceil(h / AOK)); for (const m of [this.mO, this.mF, this.mX, this.mL]) m.uniforms.px.value.set(1 / w, 1 / h); for (const m of [this.mF, this.mX, this.mL]) m.uniforms.dp.value = dp; }
  // i = 0 izbran, 1 pod kazalcem
  mark(i, ms) { if (!this.ok) return; for (const m of this.mc[i]) this.sm.remove(m); this.mc[i] = ms.map(m => { const q = m.isInstancedMesh ? new THREE.InstancedMesh(m.geometry, this.mm[i], m.count) : new THREE.Mesh(m.geometry, this.mm[i]); if (m.isInstancedMesh) q.instanceMatrix = m.instanceMatrix; q.matrixAutoUpdate = false; q.frustumCulled = false; q.src = m; this.sm.add(q); return q; }); }
  pass(m, t) { this.q.material = m; this.rn.setRenderTarget(t); this.rn.render(this.s2, this.c2); }
  // način: resnicno, prosojno, naloge, rentgen, risba
  draw(sc, cam, o) {
    const r = this.rn, U = m => m.uniforms, n = this.mc[0].length + this.mc[1].length; for (const m of [this.mF, this.mX, this.mL]) { U(m).mk.value = n ? 1 : 0; U(m).ac.value.copy(o.ac); U(m).ac2.value.copy(o.ac2 || o.ac); } r.setClearColor(0, 0);
    if (n) { for (const l of this.mc) for (const q of l) { let v = true; for (let o = q.src; o; o = o.parent) if (!o.visible) v = false; q.visible = v; q.matrix.copy(q.src.matrixWorld); q.matrixWorldNeedsUpdate = true; } r.setRenderTarget(this.M); r.clear(); r.render(this.sm, cam); }
    if (o.look === 'rentgen') { r.setRenderTarget(this.R); r.clear(); r.render(sc, cam); this.pass(this.mX, null); return; }
    for (const m of [this.mO, this.mB, this.mF, this.mL]) U(m).iP.value.copy(cam.projectionMatrixInverse);
    if (o.look === 'risba') { r.setRenderTarget(this.G); r.clear(); r.render(sc, cam); U(this.mL).ink.value.copy(o.ink); U(this.mL).pap.value.copy(o.pap); this.pass(this.mL, null); return; }
    r.setRenderTarget(this.A); r.clear(); r.render(sc, cam);
    const K = cam.projectionMatrix.elements[5] * this.h / 2; if (this.ao) { U(this.mO).K.value = K / AOK; U(this.mO).Rm.value = o.Rm; U(this.mO).px.value.set(AOK / this.w, AOK / this.h); this.pass(this.mO, this.O[0]); for (let i = 0; i < 2; i++) { U(this.mB).tO.value = this.O[i].texture; U(this.mB).dr.value.set(i ? 0 : AOK / this.w, i ? AOK / this.h : 0); this.pass(this.mB, this.O[1 - i]); } }
    const f = U(this.mF); f.sil.value = this.ao ? 1 : 0; f.foc.value = o.foc; f.dof.value = o.dof || 0; f.K2.value = K; f.film.value = o.film || 0; this.pass(this.mF, null);
  }
}

// ---------- materiali za druge poglede ----------
const POG = {}; // zbirka: ključ → material
const ZREZ = { v: '#include <clipping_planes_pars_vertex>\n', v2: '#include <clipping_planes_vertex>\n', f: '#include <clipping_planes_pars_fragment>\n', f2: '#include <clipping_planes_fragment>\n' };
const glsl = (vs, fs, un, o = {}) => new THREE.ShaderMaterial({ vertexShader: ZREZ.v + 'varying vec3 vN,vP;varying vec3 vW;void main(){\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n' + ZREZ.v2 + 'vN=transformedNormal;vP=-mvPosition.xyz;vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvW=(modelMatrix*w).xyz;' + vs + '}', fragmentShader: ZREZ.f + 'varying vec3 vN,vP;varying vec3 vW;' + fs, uniforms: un, clipping: true, side: THREE.DoubleSide, toneMapped: false, ...o });
// (transparent: false, ker bi three.js dvostranski prosojni material izrisal v dveh prehodih z obrnjenim smislom ploskev)
// rentgen: vsaka ploskev prišteje ali odšteje svojo globino, zato vsota da pot žarka skozi snov
const rentgen = (mi, sel) => POG['x' + mi + sel] ||= (() => { const m = glsl('', `uniform float mi,se;uniform vec3 ce;void main(){\n${ZREZ.f2} vec3 d=normalize(vW-cameraPosition); float s; if(abs(d.z)>.3) s=(vW.z-ce.z)/d.z; else s=dot(vW-ce,d); float g=(gl_FrontFacing?-1.:1.)*s*mi; gl_FragColor=vec4(g,g*se,0.,0.); }`, { mi: { value: mi }, se: { value: sel }, ce: { value: new THREE.Vector3() } }, { transparent: false, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }); m.xr = true; return m; })();
const NIC = new THREE.MeshBasicMaterial({ visible: false });
const steklast = (c, a) => POG['s' + c + a] ||= glsl('', `uniform vec3 c;uniform float a;void main(){\n${ZREZ.f2} float f=1.-abs(dot(normalize(vN),normalize(vP))); gl_FragColor=vec4(c*(.75+.5*f),a+.62*pow(f,2.4)); \n#include <encodings_fragment>\n}`, { c: { value: new THREE.Color(c) }, a: { value: a } }, { transparent: true, depthWrite: false, side: THREE.FrontSide });
const nalogni = c => POG['n' + c] ||= (() => { const m = cutable(std(c, .3, .4, { envMapIntensity: .55 })); for (const k of 'rgb') m.color[k] = Math.pow(m.color[k], 1.45); return m; })();
const risbni = id => POG['r' + id] ||= glsl('', `uniform float id;void main(){\n${ZREZ.f2} vec3 n=normalize(vN); if(dot(n,vP)<0.)n=-n; gl_FragColor=vec4(n*.5+.5,id); }`, { id: { value: id } }, { blending: THREE.NoBlending });
