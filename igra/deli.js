// Kosi, ki jih urar lahko prime: kateri deli modela jih sestavljajo, na čem ležijo in kako so pritrjeni.
// poz = številka na načrtu, na = osnova, na katero kos sede, stran = 1 (hrbtna) ali -1 (stran številčnice)
// cepi = [x, y, zračnost, globina] čepov, nožic in stojk; stisk = kos drži trenje in ga je treba vtisniti z orodjem, hs = koliko štrli pred vtiskom
// vrti = os, okrog katere se kos obrača na svojem mestu; stalen = se ne sname; bajonet = drži šele, ko je zasukan pod kljukice
// vijak: navoj [koliko obratov, korak v mm], w = širina zareze oziroma rezila v mm, drzi = kaj drži, v = v kaj je privit
const V9 = (x, y, z, drzi, v, w, o = {}) => ({ x, y, z, drzi, v, w, korak: .2, obrati: 4, levi: 0, ...o });
const KOSI = [
  { id: 'plosca', poz: '1', ime: 'Main plate', deli: ['plosca'], osnova: 1, na: 'ohisje', stran: 1, cepi: [[0, 0, .15, 1.5], [15, 0, .3, 1.5]] },
  { id: 'drsni', poz: '2', ime: 'Sliding pinion', deli: ['drsni'], na: 'plosca', stran: 1, cepi: [[8.77, 0, .16, 1.2], [8.77, .8, .16, 1.2]], obrat: 1, leze: 1 },
  { id: 'navijalni', poz: '3', ime: 'Winding pinion', deli: ['navijalni'], na: 'plosca', stran: 1, cepi: [[9.75, 0, .16, 1.2], [9.75, 1, .16, 1.2]], obrat: 1, leze: 1 },
  { id: 'gred', poz: '4', ime: 'Winding stem with crown', deli: ['gred', 'krona'], na: 'plosca', gred: 1 },
  { id: 'korvzvod', poz: '5', ime: 'Corrector lever', deli: ['korvzvod'], na: 'plosca', stran: -1, cepi: [[8.74, -1.93, .07, .12], [7.06, .14, .45, .1]] },
  { id: 'vzvod', poz: '6', ime: 'Setting lever', deli: ['vzvod'], na: 'plosca', stran: -1, cepi: [[10.89, 1.38, .07, .3], [10.37, 0, .09, .3]] },
  { id: 'jarem', poz: '7', ime: 'Yoke', deli: ['jarem'], na: 'plosca', stran: -1, cepi: [[9.11, -5.64, .07, .3], [8.82, 0, .09, .3]] },
  { id: 'zapah', poz: '8', ime: 'Setting lever jumper', deli: ['zapah'], na: 'plosca', stran: -1, cepi: [[9.13, -5.63, .08, .1], [5.37, -3.88, .08, .25]] },
  { id: 'v900a', poz: '900', ime: 'Jumper screw', deli: ['vijakin'], na: 'plosca', stran: -1, vijak: V9(9.13, -5.63, .205, 'zapah', 'plosca', 1.2, { obrati: 2.5, ddno: -1 }) },
  { id: 'zatikA', poz: '1-1', ime: 'Dial fastener', deli: ['zatikA'], na: 'plosca', stran: 1, stalen: 1, vrti: L24.zA, med: [L24.odpri, 0] },
  { id: 'zatikB', poz: '1-1', ime: 'Dial fastener', deli: ['zatikB'], na: 'plosca', stran: 1, stalen: 1, vrti: L24.zB, med: [L24.odpri, 0] },
  // spodnji amortizer
  { id: 'lezS', poz: '1-2a', ime: 'Jewel setting, bottom', deli: ['lezS'], na: 'plosca', stran: -1, kolo: 1, cepi: [[.37, -6.45, .05, .2]] },
  { id: 'kapS', poz: '1-2b', ime: 'Cap jewel, bottom', deli: ['kapS'], na: 'plosca', stran: -1, kolo: 1, cepi: [[.37, -6.45, .07, .12]] },
  { id: 'liraS', poz: '1-2c', ime: 'Shock-absorber spring, bottom', deli: ['liraS'], na: 'plosca', stran: -1, kolo: 1, bajonet: 1, vrti: [.37, -6.45], cepi: [[.37, -6.45, .06, .1]] },
  // kolesje
  { id: 'sidrnokolo', zob: 20, poz: '9', ime: 'Escape wheel', deli: ['sidrnokolo'], na: 'plosca', stran: 1, kolo: 1, cepi: [[-2.98, -2.04, .045, .2]] },
  { id: 'minutno', zob: 77, poz: '10', ime: 'Intermediate wheel', deli: ['minutno'], na: 'plosca', stran: 1, kolo: 1, cepi: [[-4.07, 5.95, .045, .2]] },
  { id: 'tretje', zob: 90, poz: '11', ime: 'Third wheel', deli: ['tretje'], na: 'plosca', stran: 1, kolo: 1, cepi: [[-2.72, 2.46, .045, .2]] },
  { id: 'sekundno', zob: 108, poz: '12', ime: 'Second wheel', deli: ['sekundno'], na: 'plosca', stran: 1, kolo: 1, cepi: [[0, 0, .045, .2]] },
  { id: 'most2', poz: '13', ime: 'Train wheel bridge', deli: ['most2'], na: 'plosca', stran: 1, most: ['sidrnokolo', 'minutno', 'tretje', 'sekundno'], cepi: [[-8.04, 4.61, .06, .4], [-6.95, -6.02, .06, .4]] },
  { id: 'v901a', poz: '901', ime: 'Bridge screw', deli: [['vijakim', 3]], na: 'most2', stran: 1, vijak: V9(-8.04, 4.61, 3.27, 'most2', 'plosca', 1.2) },
  { id: 'v901b', poz: '901', ime: 'Bridge screw', deli: [['vijakim', 4]], na: 'most2', stran: 1, vijak: V9(-6.95, -6.02, 3.27, 'most2', 'plosca', 1.2) },
  // boben
  { id: 'boben', zob: 101, poz: '14', ime: 'Barrel', deli: ['boben'], na: 'plosca', stran: 1, osnova: 1, cepi: [[2.86, 5.71, .07, .35]], kolo: 1 },
  { id: 'osbobna', poz: '14-2', ime: 'Barrel arbor', deli: ['osbobna'], na: 'boben', stran: 1, cepi: [[2.86, 5.71, .09, .5]], kolo: 1 },
  { id: 'vzmet', poz: '14-1', ime: 'Mainspring', deli: ['vzmet'], na: 'boben', stran: 1, cepi: [[2.86, 5.71, .14, 1.1]], kolo: 1, stisk: 'vzmet', hs: 1.1 },
  { id: 'pokrovb', poz: '14-3', ime: 'Barrel cover', deli: ['pokrovb'], na: 'boben', stran: 1, stisk: 'pokrovb', cepi: [[2.86, 5.71, .1, .2]], kolo: 1, hs: .18 },
  { id: 'stop', poz: '15', ime: 'Stop lever', deli: ['stop'], na: 'plosca', stran: 1, cepi: [[8.6, -3.14, .07, .3], [3.8, -.98, .25, .2]] },
  { id: 'most1', poz: '16', ime: 'Barrel bridge', deli: ['most1'], na: 'plosca', stran: 1, osnova: 1, cepi: [[9.37, 3.39, .06, .4], [-2.53, 9.95, .06, .4], [2.86, 5.71, .08, .5]] },
  { id: 'v901c', poz: '901', ime: 'Bridge screw', deli: [['vijakim', 0]], na: 'most1', stran: 1, vijak: V9(9.37, 3.39, 3.27, 'most1', 'plosca', 1.2) },
  { id: 'v901d', poz: '901', ime: 'Bridge screw', deli: [['vijakim', 1]], na: 'most1', stran: 1, vijak: V9(7.58, -4.19, 3.27, 'most1', 'plosca', 1.2) },
  { id: 'v901e', poz: '901', ime: 'Bridge screw', deli: [['vijakim', 2]], na: 'most1', stran: 1, vijak: V9(-2.53, 9.95, 3.27, 'most1', 'plosca', 1.2) },
  { id: 'zaskocka', poz: '17', ime: 'Click', deli: ['zaskocka'], na: 'most1', stran: 1, cepi: [[6.72, -3.82, .07, .3], [7.86, -2.03, .12, .25]] },
  { id: 'vzmetz', poz: '18', ime: 'Click spring', deli: ['vzmetz'], na: 'most1', stran: 1, cepi: [[6.4, -2.0, .1, .12], [4.85, -.6, .1, .12]] },
  { id: 'kronsko', zob: 26, poz: '19', ime: 'Crown wheel', deli: ['kronsko'], na: 'most1', stran: 1, cepi: [[6.9, .58, .07, .3]], kolo: 1 },
  { id: 'v902', poz: '902', ime: 'Crown wheel screw, left-hand thread', deli: ['vijakok'], na: 'most1', stran: 1, vijak: V9(6.9, .58, 3.56, 'kronsko', 'most1', 1.6, { levi: 1 }) },
  { id: 'zaporno', zob: 4, poz: '20', ime: 'Ratchet wheel', deli: ['zaporno'], na: 'boben', stran: 1, cepi: [[2.86, 5.71, .06, .25]], kvadrat: 4 },
  { id: 'v903', poz: '903', ime: 'Ratchet wheel screw', deli: ['vijakzk'], na: 'boben', stran: 1, vijak: V9(2.86, 5.71, 3.54, 'zaporno', 'osbobna', 1.6) },
  // odmikalo
  { id: 'sidro', poz: '21', ime: 'Pallet fork', deli: ['sidro', 'kamni'], na: 'plosca', stran: 1, kolo: 1, cepi: [[-1.31, -4.24, .045, .2], [.06, -6.05, .3, .2]] },
  { id: 'most3', poz: '22', ime: 'Pallet bridge', deli: ['most3'], na: 'plosca', stran: 1, most: ['sidro'], cepi: [[-1.86, -7.03, .06, .3], [2.95, -4.88, .06, .3]] },
  { id: 'v901f', poz: '901', ime: 'Pallet bridge screw', deli: [['vijaks', 0]], na: 'most3', stran: 1, vijak: V9(-1.86, -7.03, 1.86, 'most3', 'plosca', 1, { obrati: 3 }) },
  { id: 'v901g', poz: '901', ime: 'Pallet bridge screw', deli: [['vijaks', 1]], na: 'most3', stran: 1, vijak: V9(2.95, -4.88, 1.86, 'most3', 'plosca', 1, { obrati: 3 }) },
  // mostiček nemirke z regulatorjem in zgornjim amortizerjem; nemirka visi pod njim, piton je vtisnjen v nosilec
  { id: 'kljun', poz: '24', ime: 'Balance bridge', deli: ['most4', 'regulator', 'piton'], na: 'plosca', stran: 1, cepi: [[8.02, -6.23, .06, .4], [10.2, -4.4, .06, .4]] },
  { id: 'v245', poz: '24-5', ime: 'Regulator corrector', deli: ['v245'], na: 'kljun', stran: 1, stalen: 1, vijak: V9(3.99, -6.5, 3.62, '', 'kljun', .8, { obrati: .5, korak: 0, stalen: 1 }) },
  { id: 'lezZ', poz: '24-6a', ime: 'Jewel setting, top', deli: ['lezZ'], na: 'kljun', stran: 1, kolo: 1, cepi: [[.37, -6.45, .05, .2]] },
  { id: 'kapZ', poz: '24-6b', ime: 'Cap jewel, top', deli: ['kapZ'], na: 'kljun', stran: 1, kolo: 1, cepi: [[.37, -6.45, .07, .12]] },
  { id: 'liraZ', poz: '24-6c', ime: 'Shock-absorber spring, top', deli: ['liraZ'], na: 'kljun', stran: 1, kolo: 1, bajonet: 1, vrti: [.37, -6.45], cepi: [[.37, -6.45, .06, .1]] },
  { id: 'nemirka', poz: '23', ime: 'Balance with hairspring and stud', deli: ['nemirka', 'valjcek', 'lasasta', 'pitonc'], na: 'kljun', stran: -1, stisk: 'piton', hs: .22, pritisk: [-1.48, -7.69], cepi: [[.37, -6.45, .06, .25], [-1.48, -7.69, .09, .25]] },
  { id: 'v901h', poz: '901', ime: 'Balance bridge screw', deli: ['vijakin2'], na: 'kljun', stran: 1, vijak: V9(8.02, -6.23, 3.24, 'kljun', 'plosca', 1.2) },
  // avtomatika (sestavi se obrnjena)
  { id: 'mosta', poz: '25', ime: 'Automatic device framework', deli: ['mosta'], na: 'most2', stran: 1, osnova: 1, cepi: [[-7.25, -.73, .07, .3], [4.61, -3.04, .07, .3]] },
  { id: 'pogon', zob: 61, poz: '26', ime: 'Ratchet wheel driving wheel', deli: [['redukcija', 1, 3]], na: 'mosta', stran: -1, os: [-1.06, 4.69], cepi: [[-1.06, 4.69, .06, .25]], kolo: 1 },
  { id: 'menjB', zob: 39, poz: '27', ime: 'Auxiliary reversing wheel', deli: [['menjalni', 4, 5, 6, 7]], na: 'mosta', stran: -1, os: [-3.155, -3.25], nepranje: 1, cepi: [[-3.155, -3.25, .05, .22]], kolo: 1 },
  { id: 'menjA', zob: 39, poz: '28', ime: 'Reversing wheel', deli: [['menjalni', 0, 1, 2, 3]], na: 'mosta', stran: -1, os: [-4.465, .75], nepranje: 1, cepi: [[-4.465, .75, .05, .22]], kolo: 1 },
  { id: 'reduk', zob: 47, poz: '29', ime: 'Reduction wheel', deli: [['redukcija', 0, 2]], na: 'mosta', stran: -1, os: [-4.055, 3.56], cepi: [[-4.055, 3.56, .05, .22]], kolo: 1 },
  { id: 'mosta2', poz: '30', ime: 'Automatic device lower bridge', deli: ['mosta2'], na: 'mosta', stran: -1, most: ['menjA', 'menjB', 'reduk'], cepi: [[-6.22, -2.04, .06, .3], [-4.2, 3.4, .06, .3]] },
  { id: 'v905', poz: '905', ime: 'Lower bridge screw', deli: ['vijak905'], na: 'mosta', stran: -1, vijak: V9(-6.22, -2.04, 2.59, 'mosta2', 'mosta', .8, { ddno: -1, obrati: 2.5 }) },
  { id: 'v904a', poz: '904', ime: 'Framework screw', deli: [['vijakia', 0]], na: 'mosta', stran: 1, vijak: V9(-7.25, -.73, 4.16, 'mosta', 'most2', 1.2, { obrati: 3 }) },
  { id: 'v904b', poz: '904', ime: 'Framework screw', deli: [['vijakia', 1]], na: 'mosta', stran: 1, vijak: V9(4.61, -3.04, 4.16, 'mosta', 'most1', 1.2, { obrati: 3 }) },
  { id: 'rotor', poz: '31', ime: 'Oscillating weight with ball bearing', deli: ['rotor', 'lezaj'], na: 'mosta', stran: 1, cepi: [[0, 0, .08, .4]], kolo: 1 },
  { id: 'v906', poz: '906', ime: 'Oscillating weight screw', deli: ['vijakr'], na: 'mosta', stran: 1, vijak: V9(0, 0, 4.62, 'rotor', 'mosta', 2, { obrati: 3 }) },
  // stran številčnice
  { id: 'prenos', zob: 12, poz: '32', ime: 'Setting wheel', deli: ['prenos'], na: 'korvzvod', stran: -1, os: [7.06, .14], cepi: [[7.06, .14, .06, .2]], kolo: 1 },
  { id: 'cev', zob: 16, poz: '33', ime: 'Cannon pinion with driving wheel', deli: ['minutnacev', 'gnano'], na: 'plosca', stran: -1, stisk: 'cev', cepi: [[0, 0, .06, 1]], kolo: 1, hs: .5 },
  { id: 'vmesnok', zob: 36, poz: '34', ime: 'Minute wheel', deli: ['vmesnok'], na: 'plosca', stran: -1, cepi: [[3.53, -.77, .06, .3]], kolo: 1 },
  { id: 'korektor', zob: 19, poz: '35', ime: 'Date corrector', deli: ['korektor'], na: 'plosca', stran: -1, cepi: [[6.83, 2.42, .06, .2]], kolo: 1 },
  { id: 'datump', zob: 24, poz: '38', ime: 'Date indicator driving wheel', deli: ['datump'], na: 'plosca', stran: -1, cepi: [[-5.18, -3.47, .06, .3]], kolo: 1 },
  { id: 'datum', zob: 31, poz: '36', ime: 'Date indicator', deli: ['datum'], na: 'plosca', stran: -1, cepi: [[0, 0, .1, .18]], kolo: 1 },
  { id: 'urnok', zob: 64, poz: '37', ime: 'Hour wheel', deli: ['urnok'], na: 'plosca', stran: -1, cepi: [[0, 0, .06, .6]], kolo: 1 },
  { id: 'most39', poz: '39', ime: 'Minute train bridge', deli: ['most39'], na: 'plosca', stran: -1, cepi: [[6.55, -2.31, .06, .1], [7.06, .14, .3, .1], [3.53, -.77, .25, .1]] },
  { id: 'v907', poz: '907', ime: 'Shouldered screw for minute train bridge', deli: ['vijak907'], na: 'plosca', stran: -1, vijak: V9(6.55, -2.31, -.045, 'most39', 'plosca', 1.2, { obrati: 2.5, ddno: -1 }) },
  { id: 'skocnik', poz: '40', ime: 'Date jumper', deli: ['skocnik'], na: 'plosca', stran: -1, cepi: [[-6.16, .79, .07, .15], [-7.06, -.48, .06, .15]] },
  { id: 'datumv', poz: '41', ime: 'Date jumper maintaining plate, assembled', deli: ['ploscica', 'datumv'], na: 'plosca', stran: -1, cepi: [[-6.16, .79, .12, .1], [-7.06, -.48, .06, .1]] },
  { id: 'v900c', poz: '900', ime: 'Maintaining plate screw', deli: ['vijakd'], na: 'plosca', stran: -1, vijak: V9(-6.16, .79, -.045, 'datumv', 'plosca', 1.2, { obrati: 2.5, ddno: -1 }) },
  { id: 'obroc42', poz: '42', ime: 'Dial support ring', deli: ['obroc42'], na: 'plosca', stran: -1, obrat: 1, cepi: [[0, 0, .08, .1], [0, 12.1, .12, .1]] },
  { id: 'stevilcnica', poz: '50', ime: 'Dial', deli: ['stevilcnica'], na: 'plosca', stran: -1, cepi: [[11.4, -3.75, .07, 1.2], [-11.4, 3.75, .07, 1.2]] },
  { id: 'kurni', poz: '51', ime: 'Hour hand', deli: ['kurni'], na: 'stevilcnica', stran: -1, stisk: 'kazalec', cepi: [[0, 0, .06, .3]], kolo: 1, hs: .28 },
  { id: 'kminutni', poz: '52', ime: 'Minute hand', deli: ['kminutni'], na: 'stevilcnica', stran: -1, stisk: 'kazalec', cepi: [[0, 0, .06, .3]], kolo: 1, hs: .28 },
  { id: 'ksekundni', poz: '53', ime: 'Second hand', deli: ['ksekundni'], na: 'stevilcnica', stran: -1, stisk: 'kazalec', cepi: [[0, 0, .05, .4]], kolo: 1, hs: .35 },
  // ohišje
  { id: 'ohisje', poz: '60', ime: 'Case middle', deli: ['ohisje'], osnova: 1 },
  { id: 'luneta', poz: '60-1', ime: 'Bezel', deli: ['lunetask'], na: 'ohisje', stran: -1, osnova: 1, kolo: 1, stisk: 'luneta', hs: .5, cepi: [[0, 0, .15, .8]] },
  { id: 'tesnilos', poz: '60-3', ime: 'Crystal gasket', deli: ['tesnilos'], na: 'luneta', stran: -1, kolo: 1, cepi: [[0, 0, .12, .4]] },
  { id: 'steklo', poz: '60-2', ime: 'Sapphire crystal', deli: ['steklo'], na: 'luneta', stran: -1, kolo: 1, stisk: 'steklo', hs: .55, cepi: [[0, 0, .12, .5]] },
  { id: 'drzalo', poz: '61', ime: 'Movement holder ring', deli: ['drzalo'], na: 'ohisje', stran: 1, cepi: [[0, 0, .14, 1], [16, 0, .5, 1]] },
  { id: 'tesnilo', poz: '62', ime: 'Case back gasket', deli: ['tesnilo'], na: 'ohisje', stran: 1, cepi: [[0, 0, .2, .3]], kolo: 1 },
  { id: 'pokrov', poz: '63', ime: 'Case back', deli: ['pokrov'], na: 'ohisje', stran: 1, vijak: V9(0, 0, 5.9, 'tesnilo', 'ohisje', 0, { obrati: 2.5, korak: .25, kljuc: 1, r: .3 }) },
];
const KID = Object.fromEntries(KOSI.map((k, i) => (k.red = i, [k.id, k])));
// mreže modela razdeli med kose; vrne {id: [mreže]}
function razdeli(mv) {
  const kam = new Map(), ven = {}; for (const k of KOSI) { ven[k.id] = []; for (const d of k.deli) { const [id, ...ix] = Array.isArray(d) ? d : [d], p = mv.get(id); if (!p) continue; (ix.length ? ix.map(i => p.meshes[i]) : p.meshes).forEach(m => kam.set(m, k.id)); } }
  // rubini in zaščita pred udarci gredo z delom, v katerega so vtisnjeni
  for (const id of ['rubin', 'udar']) for (const m of mv.get(id)?.meshes || []) { for (let q = m.parent; q; q = q.parent) { const p = mv.parts.find(z => z.g === q); if (p && p.id !== id) { const k = KOSI.find(k => k.deli.some(d => d === p.id)); if (k) kam.set(m, k.id); break; } } }
  for (const [m, id] of kam) if (m) ven[id].push(m); return ven;
}
// vsadki, ki so vedno na svojem kosu in jih dobiš skupaj z njim
const VSADKI = { plosca: ['zatikA', 'zatikB'], kljun: ['v245'] };
// deli, ki jih osnovni model nima: vijak spodnjega mostička avtomatike, izsredni vijak regulatorja, tesnilo stekla, gumb za sprostitev gredi
const GUMB = [10.4, -1.75];
function dodatki(mv) {
  screws(mv, 'vijak905', 'Vijak spodnjega mostička avtomatike', [[-6.22, -2.04, 2.45]], { r: .55, h: .14, rs: .26, len: .6, mat: X.jeklo, down: false });
  const e = screws(mv, 'v245', 'Izsredni vijak regulatorja', [[3.99, -6.5, 3.62]], { r: .36, h: .3, rs: .2, len: .4, mat: X.jeklo }); e.add(cyl(.22, 3.38, 3.6, .02), X.jeklo, 4.05, -6.42);
  mv.part('tesnilos', { name: 'Tesnilo stekla', info: 'tesnilo', kase: 1, mat: 'najlon', dim: [] }).add(tube(15.585, 15.655, -3.3, -2.84, .01), X.guma);
  const b = mv.get('most1'); b.add(tube(.24, .42, 3.2, 3.25, .01), X.plastC, ...GUMB); b.add(cyl(.22, 2.6, 3.22, .04), X.jeklo, ...GUMB);
}
