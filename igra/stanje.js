// Stanje ure: mazanje, umazanija, okvare, tek, odčitek merilnika hoda. Vse se računa iz dejanskega stanja kosov.
const OLJA = { fino: { ime: 'FINO 150 cSt', opis: 'fino olje za hitre čepe in nemirko', c: '#e9d9a0' }, gosto: { ime: 'GOSTO 1250 cSt', opis: 'gosto olje za počasne, močno obremenjene čepe', c: '#a8432f' }, sidro: { ime: 'ZA SIDRO', opis: 'tiksotropna mast za kamna sidra', c: '#d9e4ea' }, mast: { ime: 'MAST ZA GRED', opis: 'mast za navijalni in nastavitveni mehanizem', c: '#cfc7b2' }, zavorna: { ime: 'ZAVORNA MAST', opis: 'zavorna mast za steno bobna', c: '#3c3a38' } };
// mesta mazanja: [kos, x, y, stran (0 = katerakoli), dovoljena odprtina mm, mazivo, teža trenja, opis]
const TOCKE = {
  bobenS: ['plosca', 2.86, 5.71, -1, .5, 'gosto', .02, 'boben, čep v plošči'], t2S: ['plosca', -4.07, 5.95, -1, .5, 'gosto', .03, 'vmesno kolo, čep v plošči'], t3S: ['plosca', -2.72, 2.46, -1, .4, 'fino', .05, 'tretje kolo, čep v plošči'], eS: ['plosca', -2.98, -2.04, -1, .4, 'fino', .09, 'sidrno kolo, čep v plošči'], nS: ['plosca', .37, -6.45, -1, .55, 'fino', .12, 'nemirka, spodnji ležaj'],
  t2Z: ['most2', -4.07, 5.95, 1, .5, 'gosto', .03, 'vmesno kolo, čep v mostičku'], t3Z: ['most2', -2.72, 2.46, 1, .4, 'fino', .05, 'tretje kolo, čep v mostičku'], cZ: ['most2', 0, 0, 1, .4, 'fino', .05, 'sekundno kolo, čep v mostičku'], eZ: ['most2', -2.98, -2.04, 1, .4, 'fino', .09, 'sidrno kolo, čep v mostičku'], nZ: ['nemirka', .37, -6.45, 1, .55, 'fino', .12, 'nemirka, zgornji ležaj'],
  bobenZ: ['most1', 2.86, 5.71, 1, .75, 'gosto', .02, 'boben, čep v mostičku'], kron: ['most1', 6.9, .58, 1, 1.7, 'gosto', 0, 'jedro kronskega kolesa'], gred: ['plosca', 9.3, 0, 0, 1.6, 'mast', 0, 'navijalni in drsni zobnik na gredi'], vzvod: ['plosca', 10.1, -1.2, -1, 1.3, 'mast', 0, 'stik vzvoda in jarma'], cev: ['plosca', 0, 0, -1, .6, 'gosto', 0, 'cev, na kateri teče minutna cev'], skoc: ['plosca', -7.7, .47, -1, .9, 'gosto', 0, 'datumski skočnik'],
  stena: ['boben', null, null, 1, 0, 'zavorna', 0, 'stena bobna'], kamenA: ['sidro', -.58, -3.17, 0, .5, 'sidro', .1, 'vstopni kamen sidra'], kamenB: ['sidro', -2.86, -4.68, 0, .5, 'sidro', .1, 'izstopni kamen sidra'],
  redS: ['mosta', -4.055, 3.56, -1, .45, 'gosto', 0, 'redukcijsko kolo, ogrodje'], m1S: ['mosta', -4.465, .75, -1, .45, 'gosto', 0, 'ločilno kolo, ogrodje'], m2S: ['mosta', -3.155, -3.25, -1, .45, 'gosto', 0, 'pomožno ločilno kolo, ogrodje'], pogS: ['mosta', -1.06, 4.69, -1, .5, 'gosto', 0, 'pogonsko kolo, os'], redZ: ['mosta2', -4.055, 3.56, -1, .45, 'gosto', 0, 'redukcijsko kolo, mostiček'], m1Z: ['mosta2', -4.465, .75, -1, .45, 'gosto', 0, 'ločilno kolo, mostiček'], m2Z: ['mosta2', -3.155, -3.25, -1, .45, 'gosto', 0, 'pomožno ločilno kolo, mostiček'],
};
const SUHO = [['plosca', -1.31, -4.24], ['most3', -1.31, -4.24]]; // čepi sidra ostanejo suhi
const NUJNI = ['boben', 'vzmet', 'osbobna', 'pokrovb', 'minutno', 'tretje', 'sekundno', 'sidrnokolo', 'most2', 'most1'], AVTO = ['mosta', 'pogon', 'menjA', 'menjB', 'reduk', 'mosta2', 'rotor', 'v906', 'zaporno'];
const trda = k => k && k.na && k.lift < .06; // na svojem mestu
const privit = k => !!k && k.odvit <= .02 && k.navor > 18;

function najdi(R) { const m = {}; for (const k of drevo(R)) m[k.id] = k; return m; }
// kapljica olja na mestu (x, y) kosa k
function namazi(k, x, y, stran, vrsta, kol, poskus) {
  if (k.id === 'boben' && Math.hypot(x - 2.86, y - 5.71) > 4.2 && !otroci(k).some(q => q.id === 'vzmet')) { const o = k.st.olje.stena ||= { t: vrsta, kol: 0, a: [] }; o.t = o.t === vrsta ? vrsta : 'mesano'; o.a.push(Math.atan2(y - 5.71, x - 2.86)); o.kol = Math.min(3, o.kol + .45); return 'stena'; }
  let b = null, bd = 1e9; for (const t in TOCKE) { const [id, X, Y, s, r] = TOCKE[t]; if (id !== k.id || X === null || (s && s !== stran)) continue; const d = Math.hypot(x - X, y - Y); if (d < r && d < bd) { b = t; bd = d; } }
  if (b) { const o = k.st.olje[b] ||= { t: vrsta, kol: 0 }; if (o.t !== vrsta) o.t = 'mesano'; o.kol += kol; return b; }
  for (const [id, X, Y] of SUHO) if (id === k.id && Math.hypot(x - X, y - Y) < .45) { (k.st.olje.suho ||= { t: vrsta, kol: 0 }).kol += kol; return 'suho'; }
  if (!poskus) k.st.polito = (k.st.polito || 0) + kol; return null;
}
const oljeOk = (k, t) => { const o = k?.st.olje[t]; return o && o.t === TOCKE[t][5] ? o.kol < .3 ? .5 : o.kol > 2.6 ? .6 : 1 : 0; };

// Tek ure: vrne { stoji, vzrok, amp, hod, be, trenje }
function tek(R, S, pol = 'DU') {
  const m = najdi(R), man = NUJNI.filter(i => !trda(m[i])); if (man.length) return { stoji: 1, vzrok: 'nepopolno', man };
  if (m.vzmet.st.zlom) return { stoji: 1, vzrok: 'vzmet', prazno: 1 }; const kolesa = ['minutno', 'tretje', 'sekundno', 'sidrnokolo'].map(i => m[i]); if (kolesa.some(k => k.st.cep)) return { stoji: 1, vzrok: 'cep' };
  if (!trda(m.sidro) || !trda(m.most3)) return { stoji: 0, pobeg: 1 }; if (m.sidro.st.cep) return { stoji: 1, vzrok: 'cep' }; if (!trda(m.nemirka)) return { stoji: 1, vzrok: 'brez nemirke' }; if (m.nemirka.st.cep) return { stoji: 1, vzrok: 'os nemirke' };
  if (S.wind < .004) return { stoji: 1, vzrok: 'nenavita' }; if (S.pull > .9 && trda(m.stop)) return { stoji: 1, vzrok: 'zaustavljena' };
  let f = 0; for (const t in TOCKE) { const q = TOCKE[t], k = m[q[0]]; if (!q[6] || !k) continue; const o = k.st.olje[t], v = oljeOk(k, t); f += q[6] * (1 - v) * (o?.t === 'gosto' && q[5] === 'fino' ? 1.9 : 1) * (k.st.staro ? 1.7 : 1); }
  for (const id of ['plosca', 'most2', 'most1', 'boben', 'minutno', 'tretje', 'sekundno', 'sidrnokolo', 'sidro', 'nemirka', 'vzmet']) { const s = m[id].st; f += (s.umaz || 0) * .085 + (s.ostanek || 0) * .05 + (s.prst || 0) * .04; if (s.olje.suho) f += .06; }
  if (m.vzmet.st.utrujena) f += .16; f += (m.nemirka.st.udarec || 0) * .5; const nav = Math.min(1, .55 + .45 * smooth(0, .55, S.wind)) * smooth(0, .05, S.wind), visi = /^C/.test(pol);
  let amp = 306 * Math.pow(nav, .8) / (1 + f) - (visi ? 24 + 30 * f : 0); if (amp < 128) return { stoji: 1, vzrok: 'trenje', amp, f };
  const n = m.nemirka.st, dp = { DU: 0, DD: 2, CR: -3, CU: 1, CL: -4, CD: 3 }[pol] || 0, mag = Math.max(...drevo(R).map(k => k.st.magnet || 0));
  return { stoji: 0, amp, f, mag, hod: 115 * (n.reg || 0) + (n.osnova || 0) + (290 - amp) * -.07 + dp * (1 + (n.udarec || 0) * 4) + mag * 95, be: Math.abs((n.piton || 0) * 6), bes: Math.sign(n.piton || 0) || 1 };
}
// izkoristek samodejnega navijanja
function avtoNav(m) { if (AVTO.some(i => !trda(m[i]) && !(m[i]?.d.vijak && m[i].odvit < 1))) return 0; const o = Math.min(m.menjA.st.obraba || 0, 1), p = Math.min(m.menjB.st.obraba || 0, 1); return Math.max(0, 1 - .5 * (o + p)) * (1 - .4 * Math.max(m.menjA.st.umaz || 0, m.menjB.st.umaz || 0)); }
const rocnoNav = m => ['navijalni', 'drsni', 'gred', 'kronsko', 'zaporno', 'most1'].every(i => trda(m[i])) && !m.drsni.st.narobe;
