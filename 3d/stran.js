// Uporabniški vmesnik strani.
(async () => {
  const $ = i => document.getElementById(i), { D, M } = SHEMA, still = matchMedia('(prefers-reduced-motion:reduce)').matches, N = v => v.toLocaleString('sl', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  let V, mech = '', part = null, idea = '', thumbs = {}, job = 0, auto = false, holdT = 0, schemes = [], seen = new Set();
  $('tabs').innerHTML = Object.keys(M).map(k => `<button data-m="${k}">${M[k][0]}</button>`).join('');
  try { await Promise.race([Promise.all(['500 40px Jost', '600 40px Jost', '600 40px "Source Sans 3"'].map(f => document.fonts.load(f, 'AČ12'))), new Promise(r => setTimeout(r, 2500))]); } catch { }
  try { V = new Viewer($('cv')); } catch (e) { $('msg').hidden = false; $('msg').textContent = 'Ta brskalnik ne podpira 3D prikaza (WebGL).'; console.error(e); return; }
  window.V = V; const now = new Date(); V.S.t = V.S.vis = (now.getDate() - 1) * 86400 + now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds(); V.run = !still;
  const press = (g, k, v) => g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === v));

  // ---- plošča s podatki
  const dl = r => `<dl class="m">${r.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`, scheme = id => D[id] && D[id][1] ? `<h3>Načelo delovanja</h3><canvas class="sch" data-sch="${id}"></canvas>` : '';
  function info() {
    const o = OPIS[mech], m = M[mech]; let h;
    if (idea) { const d = D[idea]; h = `<h2>${d[0]}</h2><p>${d[3]}</p>${scheme(idea)}<h3>V resnični uri</h3><p>${d[4]}</p><h3>Pri sestavljanju</h3><p>${d[5]}</p><div class="act"><button data-go="">Cela ura</button></div>`; }
    else if (part) {
      const d = D[part.info], L = V.mv.parts, i = L.indexOf(part), a = L[i - 1], b = L[i + 1];
      h = `<h2>${part.name}</h2><p class="k">${[part.qty > 1 ? part.qty + ' kosov' : '', part.mat].filter(Boolean).join(' · ')}</p><div class="act">${a ? `<button data-go="${a.id}" title="${a.name}">← Prejšnji</button>` : ''}${b ? `<button data-go="${b.id}" title="${b.name}">Naslednji →</button>` : ''}<button data-go="">Cela ura</button></div>
        <p>${d ? d[3] : ''}</p>${dl([...(part.rate ? [['Gibanje', part.rate]] : []), ...(part.dim || [])])}<div class="act"><button id="solo" class="${V.solo ? 'on' : ''}">Skrij ostalo</button><button id="demo">Pokaži vgradnjo</button></div>${d ? scheme(part.info) + `<h3>V resnični uri</h3><p>${d[4]}</p><h3>Pri sestavljanju</h3><p>${d[5]}</p>` : ''}`;
    } else h = `<h2>${m[0]}</h2><p>${m[1]}</p><h3>Objavljeni podatki</h3>${dl(o.pub)}<h3>Točnost modela</h3><p class="k">${o.mere || (o.note ? o.note + ' ' : '') + 'Proizvajalec risb tega kalibra ne objavlja. Zunanje mere so objavljene, notranja razporeditev in mere delov pa so rekonstruirane v merilu 1 : 1.'}</p><h3>Pot energije</h3><p>${m[2].join(' → ')}</p><canvas class="sch" data-sch="celota"></canvas><h3>Viri</h3><ul class="src">${o.src.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>`;
    $('info').innerHTML = h; $('info').scrollTop = 0; schemes = [...$('info').querySelectorAll('[data-sch]')];
    document.querySelectorAll('#grid button').forEach(b => b.setAttribute('aria-current', b.dataset.go === (idea || part?.id || '-')));
    $('cv').setAttribute('aria-label', '3D model: ' + (part ? part.name : o.cal));
  }
  // ---- mreža delov
  function grid() {
    const L = V.mv.parts, X2 = NACELA[mech] || []; $('gt').textContent = `${M[mech][0]}: ${L.length} delov`;
    $('grid').innerHTML = L.map((p, i) => `<li data-n="${p.name.toLowerCase()}"><button data-go="${p.id}">${thumbs[mech]?.[p.id] ? `<img alt="" src="${thumbs[mech][p.id]}">` : `<i data-t="${p.id}"></i>`}<span>${p.name}</span><small>${i + 1}${p.qty > 1 ? ` · ${p.qty} kosov` : ''}</small></button></li>`).join('') + X2.map(k => `<li data-n="${D[k][0].toLowerCase()}"><button data-go="${k}"><canvas data-sch="${k}"></canvas><span>${D[k][0]}</span><small>načelo delovanja</small></button></li>`).join('');
    seen.clear(); io.disconnect(); document.querySelectorAll('#grid canvas').forEach(e => io.observe(e)); filter();
    if (thumbs[mech]) return; const my = ++job, k = mech, q = [...L], th = thumbs[k] = {}; let R = null;
    const next = () => { if (my !== job) { R?.end(); if (q.length) delete thumbs[k]; return; } if (!q.length) { R?.end(); return; } if (V.busy) return setTimeout(next, 200); try { R ||= new Thumbs(); const p = q.shift(); th[p.id] = R.shot(p); const e = document.querySelector(`#grid [data-t="${p.id}"]`); if (e) { const im = new Image(); im.alt = ''; im.src = th[p.id]; e.replaceWith(im); } } catch (e) { console.warn(e); return; } setTimeout(next, 30); }; setTimeout(next, 900);
  }
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)), { rootMargin: '60px' }), filter = () => { const s = $('q').value.trim().toLowerCase(); document.querySelectorAll('#grid li').forEach(l => l.hidden = s && !l.dataset.n.includes(s)); }; $('q').oninput = filter;
  // ---- nalaganje in poti
  const go = (m, p) => { const h = '#' + m + (p ? '-' + p : ''); if (location.hash !== h) history.pushState(null, '', h); route(); };
  const setSpeed = v => { V.speed = v; const s = $('speed'); s.value = String(v); if (s.selectedIndex < 0) s.value = '1'; V.dirty = 2; };
  function choose(id) {
    idea = ''; part = null; if (id) { part = V.mv.get(id) || V.mv.parts.find(p => p.info === id) || null; if (!part && D[id]) idea = id; }
    const s = part || (idea && V.mv.get(NACELO3D[idea])); V.seq = false; V.step = 1e3; V.demo = null; steps();
    if (s && (V.state === 'zaprta' || V.state === 'odprta') && !s.kase) state(s.dial ? 'razstavljeno' : 'mehanizem', true); if (s?.kase) { const q = s.back || s.id === 'tesnilo' ? 'zaprta' : 'odprta'; if (V.state !== q) state(q, true); } if (s?.dial && V.state === 'mehanizem') state('razstavljeno', true);
    V.S.t = V.S.fast ? Math.floor(V.S.t) : V.S.t; V.select(s?.id); if (!s) { V.home(); } const sp = s && POCASI[s.id]; if (sp) { setSpeed(sp); auto = true; } else if (auto) { setSpeed(1); auto = false; } if (part && !part.rate && !still) V.demo = { p: part, t: -.25 }; info(); // negiben del pokaže svojo vgradnjo
  }
  function route() {
    const [m, ...r] = location.hash.slice(1).split('-'), mm = M[m] ? m : 'rocna', id = r.join('-'); if (mm === mech) return choose(id);
    mech = mm; press($('tabs'), 'm', mm); const t = document.querySelector(`#tabs [data-m=${mm}]`); $('tabs').scrollLeft = t.offsetLeft - $('tabs').offsetLeft - 40; $('msg').hidden = false; $('cal').textContent = OPIS[mm].cal; $('cd').textContent = OPIS[mm].dim;
    requestAnimationFrame(() => setTimeout(() => { if (mech !== mm) return; try { V.load(mm); } catch (e) { $('msg').textContent = 'Modela ni bilo mogoče sestaviti.'; console.error(e); return; } $('msg').hidden = true; const R = V.mv.R; Object.assign($('sy'), { min: -R, max: R, value: 0 }); $('wind').textContent = V.mv.get('navijalni') ? 'Navij' : 'Zavrti krono'; $('wind').hidden = !V.mv.get('navijalni'); section(false); measure(false); if (!V.flat) { V.go.th = -.5; V.go.ph = .72; } state('odprta', true); V.home(); Object.assign(V.or, V.go); V.or.d *= 1.25; $('step').max = V.count(); grid(); choose(id); steps(); }, 30));
  }
  // ---- stanje, pogled, orodja
  function state(s, quiet) { V.setState(s); press($('state'), 's', s); if (!quiet) { V.solo = false; if (part) go(mech, ''); else V.applySel(); V.step = 1e3; V.seq = false; steps(); if (s === 'razstavljeno' && !V.flat) { V.go.ph = 1.2; V.go.th = -.5; } if (s === 'zaprta' && !V.flat) { V.go.ph = PI - .5; V.go.th = .35; } if (s === 'odprta' && !V.flat) { V.go.ph = .72; V.go.th = -.5; } V.home(); } }
  $('state').onclick = e => { const b = e.target.closest('[data-s]'); if (b) state(b.dataset.s); };
  $('vw').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; if (V.flat && /strani|prosto/.test(b.dataset.v)) flat(false); V.view(b.dataset.v); if (V.flat) V.go.th = 0; if (part) V.focus(part, true); };
  const flat = on => { V.setFlat(on); press($('dim'), 'f', on ? '1' : '0'); if (!on) { V.go.ph = V.go.ph > 1.57 ? PI - .72 : .72; V.go.th = -.5; } if (!part) V.home(); }; $('dim').onclick = e => { const b = e.target.closest('[data-f]'); if (b) flat(b.dataset.f === '1'); }; press($('dim'), 'f', '0');
  function section(on) { V.setSection(on, +$('sy').value); $('sec').setAttribute('aria-pressed', on); $('secl').hidden = !on; $('so').textContent = N(+$('sy').value) + ' mm'; }
  $('sec').onclick = () => { const on = !V.section; if (on && V.state === 'odprta') state('zaprta', true); section(on); if (on && !V.flat) { V.go.th = -.12; V.go.ph = 1.2; } }; $('sy').oninput = () => section(true);
  function measure(on) { V.measuring = on; $('mer').setAttribute('aria-pressed', on); $('cv').classList.toggle('mer', on); V.measure.clear(); V.pts = []; $('dist').hidden = true; V.dirty = 2; } $('mer').onclick = () => measure(!V.measuring);
  const pl = () => $('play').textContent = V.run ? 'Ustavi' : 'Predvajaj'; $('play').onclick = () => { V.run = !V.run; pl(); }; pl(); $('speed').onchange = e => { auto = false; setSpeed(+e.target.value); if (!V.run) { V.run = true; pl(); } };
  for (const [id, act] of [['wind', 'navij'], ['setb', 'nastavi']]) { const b = $(id), on = e => { if (e.type === 'keydown' && (e.repeat || !/^( |Enter)$/.test(e.key))) return; e.preventDefault(); V.act = act; b.classList.add('on'); }, off = () => { if (V.act === act) V.act = null; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); b.addEventListener('keydown', on); for (const x of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) b.addEventListener(x, off); b.addEventListener('contextmenu', e => e.preventDefault()); }
  function steps() { const n = V.count?.() || 1, v = V.step >= 1e3 ? n : clamp(Math.floor(V.step) + 1, 1, n), p = V.mv?.order[v - 1]; $('step').value = v; $('kv').textContent = `${v} od ${n}`; $('asm').textContent = V.seq ? 'Ustavi sestavljanje' : 'Sestavi po vrsti'; if (V.step < 1e3 && p) { $('tip').hidden = false; $('tip').textContent = p.name; Object.assign($('tip').style, { left: '50%', top: '64px' }); } else $('tip').hidden = true; }
  const begin = () => { if (part || idea) { history.pushState(null, '', '#' + mech); choose(''); } if (V.state !== 'mehanizem') state('mehanizem', true); V.exT = 0; V.home(); V.side = null; };
  $('asm').onclick = () => { if (V.seq) { V.seq = false; steps(); return; } const at = V.step < V.count() ? V.step : 0; begin(); V.step = at; V.seq = true; V.dirty = 3; steps(); }; $('step').oninput = e => { const v = +e.target.value; begin(); V.seq = false; V.step = v >= V.count() ? 1e3 : v; V.sideFor(); V.dirty = 3; steps(); }; V.onstep = steps;
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'), t = e.target.closest('[data-m]'); if (t && t.closest('#tabs')) return go(t.dataset.m, ''); if (e.target.id === 'solo') { V.solo = !V.solo; V.applySel(); e.target.classList.toggle('on', V.solo); return; } if (e.target.id === 'demo') { V.demo = { p: part, t: 0 }; return; } if (!b) return; go(mech, b.dataset.go); if (b.closest('#grid') || $('view').getBoundingClientRect().bottom < 120) $('app').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); });
  V.onpick = p => { if (p) go(mech, p.id); else if (part) go(mech, ''); }; let ht = 0; V.onhover = e => { const n = performance.now(); if (n - ht < 70 || V.step < 1e3) return; ht = n; const h = e.pointerType === 'mouse' ? V.ray(e) : null, p = h?.object.userData.part, r = $('cv').getBoundingClientRect(); $('tip').hidden = !p; $('cv').classList.toggle('pick', !!p); if (p) { $('tip').textContent = p.name; Object.assign($('tip').style, { left: clamp(e.clientX - r.left, 90, r.width - 90) + 'px', top: Math.max(48, e.clientY - r.top) + 'px' }); } }; $('cv').addEventListener('pointerleave', () => { if (V.step >= 1e3) $('tip').hidden = true; });
  // ---- merilo, ravnila in rezultat merjenja
  const ov = $('ov'), g = ov.getContext('2d'); let sbk = '';
  V.after = () => {
    const W = ov.clientWidth, H = ov.clientHeight, d = Math.min(devicePixelRatio || 1, 2), pm = V.pxPerMm(), L = [50, 20, 10, 5, 2, 1, .5].find(l => l * pm < Math.min(170, W * .3)) || .5, k = L + '|' + Math.round(L * pm); if (k !== sbk) { sbk = k; $('sbt').textContent = String(L).replace('.', ',') + ' mm'; $('sb').style.width = L * pm + 'px'; }
    if (ov.width !== Math.round(W * d) || ov.height !== Math.round(H * d)) { ov.width = Math.round(W * d); ov.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); $('sb').parentNode.hidden = !!V.flat;
    if (V.flat && V.or.fov < 2) { const col = getComputedStyle(document.body).color, fl = V.or.ph > 1.57 ? -1 : 1, x0 = W / 2 - V.or.tx * pm, y0 = H / 2 + V.or.ty * fl * pm; g.strokeStyle = g.fillStyle = col; g.font = '500 13px "Source Sans 3",sans-serif'; g.lineWidth = 1; const big = pm < 7 ? 10 : 5;
      g.globalAlpha = .1; g.beginPath(); for (let i = Math.ceil(-x0 / pm / big) * big; i * pm + x0 < W; i += big) { g.moveTo(i * pm + x0, 0); g.lineTo(i * pm + x0, H); } for (let i = Math.ceil(-y0 / pm / big) * big; i * pm + y0 < H; i += big) { g.moveTo(0, i * pm + y0); g.lineTo(W, i * pm + y0); } g.stroke(); g.globalAlpha = .85; g.beginPath(); g.textAlign = 'center'; for (let i = Math.ceil(-x0 / pm); i * pm + x0 < W; i++) { const x = i * pm + x0, b = i % 10 === 0 ? 13 : i % 5 === 0 ? 9 : 5; g.moveTo(x, H); g.lineTo(x, H - b); if (i % big === 0) g.fillText(i, x, H - 17); } g.textAlign = 'left'; for (let i = Math.ceil(-y0 / pm); i * pm + y0 < H; i++) { const y = i * pm + y0, b = i % 10 === 0 ? 13 : i % 5 === 0 ? 9 : 5; g.moveTo(0, y); g.lineTo(b, y); if (i % big === 0 && y > 70 && y < H - 30) g.fillText(-i, 17, y + 4); } g.stroke(); g.fillText('mm', 17, H - 17); g.globalAlpha = 1; }
    if (V.pts?.length === 2) { const [a, b] = V.pts, c = V.project(a.clone().add(b).multiplyScalar(.5)), xy = Math.hypot(a.x - b.x, a.y - b.y), z = Math.abs(a.z - b.z); $('dist').hidden = false; $('dist').textContent = V.flat ? `${N(xy)} mm` : `${N(a.distanceTo(b))} mm  (vodoravno ${N(xy)}, po višini ${N(z)})`; const w2 = $('dist').offsetWidth / 2 + 8; Object.assign($('dist').style, { left: clamp(c[0], w2, W - w2) + 'px', top: clamp(c[1], 90, H - 20) + 'px' }); }
  }; V.onmeasure = p => { if (p.length < 2) $('dist').hidden = true; };
  // ---- zanka
  let last = 0, n = 0, slow = 0; // na počasni napravi se ločljivost sama zniža
  const vis = () => { const r = $('cv').getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; n++; if (V.mv && vis()) { const a = performance.now(); V.frame(dt); V.busy = performance.now() - a > 60; if (dt > .03) slow++; else if (slow) slow -= .5; if (slow > 40 && (V.q || 1) > .55) { V.q = (V.q || 1) * .8; slow = 0; V.size(); } }
    if (n % 12 === 0 && V.mv) { const el = V.mv.get('boben') ? 'Vzmet navita ' : V.mv.get('baterija') ? 'Baterija ' : 'Akumulator '; const s = el + Math.round(V.S.wind * 100) + ' %'; if ($('en').textContent !== s) $('en').textContent = s; }
    if (V.run) SHEMA.step(dt); if (n % 2 === 0 || !V.run) for (const e of [...schemes, ...seen]) { const id = e.dataset.sch, r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || (!V.run && e.dataset.ok === String(e.clientWidth))) continue; e.dataset.ok = e.clientWidth; try { id === 'celota' ? SHEMA.paint(e, 'celota', mech, true) : SHEMA.paint(e, D[id][1], D[id][2], e.clientWidth > 240); } catch (x) { console.error(id, x); schemes = []; } }
    requestAnimationFrame(frame);
  }
  addEventListener('keydown', e => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const L = V.mv?.parts || [], i = L.indexOf(part); if (e.key === 'ArrowRight' && i < L.length - 1) go(mech, L[i + 1].id); if (e.key === 'ArrowLeft' && part) go(mech, i ? L[i - 1].id : ''); if (e.key === 'Escape') go(mech, ''); });
  addEventListener('popstate', route); addEventListener('hashchange', route); new ResizeObserver(() => V.size()).observe($('view')); V.size(); route(); requestAnimationFrame(frame);
})();
