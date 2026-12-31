// Kosi, ki jih urar lahko prime: kateri deli modela jih sestavljajo, na čem ležijo in kako so pritrjeni.
// poz = številka na načrtu, na = osnova, na katero kos sede, stran = 1 (hrbtna) ali -1 (stran številčnice)
// cepi = [x, y, zračnost, globina] čepov, nožic in stojk; stisk = kos drži trenje in ga je treba vtisniti z orodjem, hs = koliko štrli pred vtiskom
// vijak: navoj [koliko obratov, korak v mm], w = širina zareze oziroma rezila v mm, drzi = kaj drži, v = v kaj je privit
const V9 = (x, y, z, drzi, v, w, o = {}) => ({ x, y, z, drzi, v, w, korak: .2, obrati: 4, levi: 0, ...o });
const KOSI = [
  { id: 'plosca', poz: '1', ime: 'Osnovna plošča', deli: ['plosca'], osnova: 1, na: 'ohisje', stran: 1, cepi: [[0, 0, .15, 1.5], [15, 0, .3, 1.5]] },
  { id: 'drsni', poz: '2', ime: 'Drsni zobnik', deli: ['drsni'], na: 'plosca', stran: 1, cepi: [[8.77, 0, .16, 1.2], [8.77, .8, .16, 1.2]], obrat: 1, leze: 1 },
  { id: 'navijalni', poz: '3', ime: 'Navijalni zobnik', deli: ['navijalni'], na: 'plosca', stran: 1, cepi: [[9.75, 0, .16, 1.2], [9.75, 1, .16, 1.2]], obrat: 1, leze: 1 },
  { id: 'gred', poz: '4', ime: 'Navijalna gred s krono', deli: ['gred', 'krona'], na: 'plosca', gred: 1 },
  { id: 'vzvod', poz: '6', ime: 'Vzvod nastavitve', deli: ['vzvod'], na: 'plosca', stran: -1, cepi: [[10.06, -1.8, .07, .3], [10.37, -.06, .09, .3]] },
  { id: 'jarem', poz: '7', ime: 'Jarem z vzmetjo', deli: ['jarem', 'vzmetj'], na: 'plosca', stran: -1, cepi: [[9.53, -3.22, .07, .3], [8.77, -.09, .09, .3]] },
  { id: 'zapah', poz: '8', ime: 'Vzmetni zapah vzvoda', deli: ['zapah'], na: 'plosca', stran: -1, cepi: [[10.06, -1.8, .08, .1], [9.53, -3.22, .08, .1]] },
  { id: 'v900a', poz: '900', ime: 'Vijak zapaha', deli: [['vijakin', 0]], na: 'plosca', stran: -1, vijak: V9(10.06, -1.8, .25, 'zapah', 'plosca', .8, { obrati: 2.5, ddno: -1 }) },
  { id: 'v900b', poz: '900', ime: 'Vijak zapaha', deli: [['vijakin', 1]], na: 'plosca', stran: -1, vijak: V9(9.53, -3.22, .25, 'zapah', 'plosca', .8, { obrati: 2.5, ddno: -1 }) },
  { id: 'zatikA', poz: '1-1', ime: 'Zapora številčnice', deli: ['zatikA'], na: 'plosca', stran: 1, vijak: V9(4.78, -10.79, 1.52, '', 'plosca', .8, { obrati: .25, korak: 0, stalen: 1 }) },
  { id: 'zatikB', poz: '1-1', ime: 'Zapora številčnice', deli: ['zatikB'], na: 'plosca', stran: 1, vijak: V9(-.4, 11.59, 1.52, '', 'plosca', .8, { obrati: .25, korak: 0, stalen: 1 }) },
  // kolesje
  { id: 'sidrnokolo', zob: 20, poz: '9', ime: 'Sidrno kolo', deli: ['sidrnokolo'], na: 'plosca', stran: 1, kolo: 1, cepi: [[-2.98, -2.04, .045, .2]] },
  { id: 'minutno', zob: 77, poz: '10', ime: 'Vmesno kolo', deli: ['minutno'], na: 'plosca', stran: 1, kolo: 1, cepi: [[-4.07, 5.95, .045, .2]] },
  { id: 'tretje', zob: 90, poz: '11', ime: 'Tretje kolo', deli: ['tretje'], na: 'plosca', stran: 1, kolo: 1, cepi: [[-2.72, 2.46, .045, .2]] },
  { id: 'sekundno', zob: 108, poz: '12', ime: 'Sekundno kolo', deli: ['sekundno'], na: 'plosca', stran: 1, kolo: 1, cepi: [[0, 0, .045, .2]] },
  { id: 'most2', poz: '13', ime: 'Mostiček kolesja', deli: ['most2'], na: 'plosca', stran: 1, most: ['sidrnokolo', 'minutno', 'tretje', 'sekundno'], cepi: [[-8.04, 4.61, .06, .4], [-6.95, -6.02, .06, .4]] },
  { id: 'v901a', poz: '901', ime: 'Vijak mostička kolesja', deli: [['vijakim', 3]], na: 'most2', stran: 1, vijak: V9(-8.04, 4.61, 3.27, 'most2', 'plosca', 1.2) },
  { id: 'v901b', poz: '901', ime: 'Vijak mostička kolesja', deli: [['vijakim', 4]], na: 'most2', stran: 1, vijak: V9(-6.95, -6.02, 3.27, 'most2', 'plosca', 1.2) },
  // boben
  { id: 'boben', zob: 101, poz: '14', ime: 'Boben', deli: ['boben'], na: 'plosca', stran: 1, osnova: 1, cepi: [[2.86, 5.71, .07, .35]], kolo: 1 },
  { id: 'osbobna', poz: '14-2', ime: 'Os bobna', deli: ['osbobna'], na: 'boben', stran: 1, cepi: [[2.86, 5.71, .09, .5]], kolo: 1 },
  { id: 'vzmet', poz: '14-1', ime: 'Glavna vzmet', deli: ['vzmet'], na: 'boben', stran: 1, cepi: [[2.86, 5.71, .14, 1.1]], kolo: 1, stisk: 'vzmet', hs: 1.1 },
  { id: 'pokrovb', poz: '14-3', ime: 'Pokrov bobna', deli: ['pokrovb'], na: 'boben', stran: 1, stisk: 'pokrovb', cepi: [[2.86, 5.71, .1, .2]], kolo: 1, hs: .18 },
  { id: 'stop', poz: '15', ime: 'Stop vzvod', deli: ['stop'], na: 'plosca', stran: 1, cepi: [[8.6, -3.14, .07, .3], [3.8, -.98, .25, .2]] },
  { id: 'most1', poz: '16', ime: 'Mostiček bobna', deli: ['most1'], na: 'plosca', stran: 1, osnova: 1, cepi: [[9.37, 3.39, .06, .4], [-2.53, 9.95, .06, .4], [2.86, 5.71, .08, .5]] },
  { id: 'v901c', poz: '901', ime: 'Vijak mostička bobna', deli: [['vijakim', 0]], na: 'most1', stran: 1, vijak: V9(9.37, 3.39, 3.27, 'most1', 'plosca', 1.2) },
  { id: 'v901d', poz: '901', ime: 'Vijak mostička bobna', deli: [['vijakim', 1]], na: 'most1', stran: 1, vijak: V9(7.58, -4.19, 3.27, 'most1', 'plosca', 1.2) },
  { id: 'v901e', poz: '901', ime: 'Vijak mostička bobna', deli: [['vijakim', 2]], na: 'most1', stran: 1, vijak: V9(-2.53, 9.95, 3.27, 'most1', 'plosca', 1.2) },
  { id: 'zaskocka', poz: '17', ime: 'Zaskočka', deli: ['zaskocka'], na: 'most1', stran: 1, cepi: [[6.72, -3.82, .07, .3], [7.86, -2.03, .12, .25]] },
  { id: 'vzmetz', poz: '18', ime: 'Vzmet zaskočke', deli: ['vzmetz'], na: 'most1', stran: 1, cepi: [[6.4, -2.0, .1, .12], [4.85, -.6, .1, .12]] },
  { id: 'kronsko', zob: 26, poz: '19', ime: 'Kronsko kolo', deli: ['kronsko'], na: 'most1', stran: 1, cepi: [[6.9, .58, .07, .3]], kolo: 1 },
  { id: 'v902', poz: '902', ime: 'Vijak kronskega kolesa', deli: ['vijakok'], na: 'most1', stran: 1, vijak: V9(6.9, .58, 3.56, 'kronsko', 'most1', 1.6, { levi: 1 }) },
  { id: 'zaporno', zob: 4, poz: '20', ime: 'Zaporno kolo', deli: ['zaporno'], na: 'boben', stran: 1, cepi: [[2.86, 5.71, .06, .25]], kvadrat: 4 },
  { id: 'v903', poz: '903', ime: 'Vijak zapornega kolesa', deli: ['vijakzk'], na: 'boben', stran: 1, vijak: V9(2.86, 5.71, 3.54, 'zaporno', 'osbobna', 1.6) },
  // odmikalo
  { id: 'sidro', poz: '21', ime: 'Sidro', deli: ['sidro', 'kamni'], na: 'plosca', stran: 1, kolo: 1, cepi: [[-1.31, -4.24, .045, .2], [.06, -6.05, .3, .2]] },
  { id: 'most3', poz: '22', ime: 'Mostiček sidra', deli: ['most3'], na: 'plosca', stran: 1, most: ['sidro'], cepi: [[-1.86, -7.03, .06, .3], [2.95, -4.88, .06, .3]] },
  { id: 'v901f', poz: '901', ime: 'Vijak mostička sidra', deli: [['vijaks', 0]], na: 'most3', stran: 1, vijak: V9(-1.86, -7.03, 1.86, 'most3', 'plosca', 1, { obrati: 3 }) },
  { id: 'v901g', poz: '901', ime: 'Vijak mostička sidra', deli: [['vijaks', 1]], na: 'most3', stran: 1, vijak: V9(2.95, -4.88, 1.86, 'most3', 'plosca', 1, { obrati: 3 }) },
  { id: 'nemirka', poz: '23/24', ime: 'Nemirka z mostičkom', deli: ['most4', 'regulator', 'piton', 'lasasta', 'nemirka', 'valjcek'], na: 'plosca', stran: 1, nemir: 1, cepi: [[8.02, -6.23, .06, .4], [10.2, -4.4, .06, .4]] },
  { id: 'v901h', poz: '901', ime: 'Vijak mostička nemirke', deli: ['vijakin2'], na: 'nemirka', stran: 1, vijak: V9(8.02, -6.23, 3.24, 'nemirka', 'plosca', 1.2) },
  // avtomatika (sestavi se obrnjena)
  { id: 'mosta', poz: '25', ime: 'Ogrodje avtomatike', deli: ['mosta'], na: 'most2', stran: 1, osnova: 1, cepi: [[-7.25, -.73, .07, .3], [4.61, -3.04, .07, .3]] },
  { id: 'pogon', zob: 61, poz: '26', ime: 'Pogonsko kolo zapornega kolesa', deli: [['redukcija', 1, 3]], na: 'mosta', stran: -1, os: [-1.06, 4.69], cepi: [[-1.06, 4.69, .06, .25]], kolo: 1 },
  { id: 'menjB', zob: 39, poz: '27', ime: 'Pomožno ločilno kolo', deli: [['menjalni', 4, 5, 6, 7]], na: 'mosta', stran: -1, os: [-3.155, -3.25], nepranje: 1, cepi: [[-3.155, -3.25, .05, .22]], kolo: 1 },
  { id: 'menjA', zob: 39, poz: '28', ime: 'Ločilno kolo', deli: [['menjalni', 0, 1, 2, 3]], na: 'mosta', stran: -1, os: [-4.465, .75], nepranje: 1, cepi: [[-4.465, .75, .05, .22]], kolo: 1 },
  { id: 'reduk', zob: 47, poz: '29', ime: 'Redukcijsko kolo', deli: [['redukcija', 0, 2]], na: 'mosta', stran: -1, os: [-4.055, 3.56], cepi: [[-4.055, 3.56, .05, .22]], kolo: 1 },
  { id: 'mosta2', poz: '30', ime: 'Spodnji mostiček avtomatike', deli: ['mosta2'], na: 'mosta', stran: -1, most: ['menjA', 'menjB', 'reduk'], cepi: [[-6.22, -2.04, .06, .3], [-4.2, 3.4, .06, .3]] },
  { id: 'v905', poz: '905', ime: 'Vijak spodnjega mostička avtomatike', deli: ['vijak905'], na: 'mosta', stran: -1, vijak: V9(-6.22, -2.04, 2.59, 'mosta2', 'mosta', .8, { ddno: -1, obrati: 2.5 }) },
  { id: 'v904a', poz: '904', ime: 'Vijak ogrodja avtomatike', deli: [['vijakia', 0]], na: 'mosta', stran: 1, vijak: V9(-7.25, -.73, 4.16, 'mosta', 'most2', 1.2, { obrati: 3 }) },
  { id: 'v904b', poz: '904', ime: 'Vijak ogrodja avtomatike', deli: [['vijakia', 1]], na: 'mosta', stran: 1, vijak: V9(4.61, -3.04, 4.16, 'mosta', 'most1', 1.2, { obrati: 3 }) },
  { id: 'rotor', poz: '31', ime: 'Rotor s krogličnim ležajem', deli: ['rotor', 'lezaj'], na: 'mosta', stran: 1, cepi: [[0, 0, .08, .4]], kolo: 1 },
  { id: 'v906', poz: '906', ime: 'Vijak rotorja', deli: ['vijakr'], na: 'mosta', stran: 1, vijak: V9(0, 0, 4.62, 'rotor', 'mosta', 2, { obrati: 3 }) },
  // stran številčnice
  { id: 'prenos', zob: 12, poz: '32', ime: 'Prenosno kolo', deli: ['prenos'], na: 'plosca', stran: -1, os: [6.79, 0], cepi: [[6.79, 0, .06, .2]], kolo: 1 },
  { id: 'cev', zob: 16, poz: '33', ime: 'Minutna cev z gnanim kolesom', deli: ['minutnacev', 'gnano'], na: 'plosca', stran: -1, stisk: 'cev', cepi: [[0, 0, .06, 1]], kolo: 1, hs: .5 },
  { id: 'vmesnok', zob: 36, poz: '34', ime: 'Vmesno minutno kolo', deli: ['vmesnok'], na: 'plosca', stran: -1, cepi: [[3.53, -.77, .06, .3]], kolo: 1 },
  { id: 'korektor', zob: 19, poz: '35', ime: 'Popravljalnik datuma', deli: ['korektor'], na: 'plosca', stran: -1, cepi: [[6.83, 2.42, .06, .2]], kolo: 1 },
  { id: 'datump', zob: 24, poz: '38', ime: 'Gonilno kolo datuma', deli: ['datump'], na: 'plosca', stran: -1, cepi: [[-5.18, -3.47, .06, .3]], kolo: 1 },
  { id: 'datumv', zob: 64, poz: '39', ime: 'Vmesno datumsko kolo', deli: ['datumv'], na: 'plosca', stran: -1, cepi: [[-4.13, -.22, .06, .3]], kolo: 1 },
  { id: 'urnok', zob: 64, poz: '37', ime: 'Urno kolo', deli: ['urnok'], na: 'plosca', stran: -1, cepi: [[0, 0, .06, .6]], kolo: 1 },
  { id: 'datum', zob: 31, poz: '36', ime: 'Datumski obroč', deli: ['datum'], na: 'plosca', stran: -1, cepi: [[0, 0, .1, .18]], kolo: 1 },
  { id: 'skocnik', poz: '40', ime: 'Datumski skočnik', deli: ['skocnik'], na: 'plosca', stran: -1, cepi: [[-6.16, .79, .07, .15], [-7.7, .47, .15, .15]] },
  { id: 'v900c', poz: '900', ime: 'Vijak datumskega skočnika', deli: ['vijakd'], na: 'plosca', stran: -1, vijak: V9(-6.16, .79, .04, 'skocnik', 'plosca', .8, { obrati: 2.5, ddno: -1 }) },
  { id: 'stevilcnica', poz: '50', ime: 'Številčnica', deli: ['stevilcnica'], na: 'plosca', stran: -1, cepi: [[5.03, -10.79, .08, .9], [-5.03, 10.79, .08, .9]] },
  { id: 'kurni', poz: '51', ime: 'Urni kazalec', deli: ['kurni'], na: 'stevilcnica', stran: -1, stisk: 'kazalec', cepi: [[0, 0, .06, .3]], kolo: 1, hs: .28 },
  { id: 'kminutni', poz: '52', ime: 'Minutni kazalec', deli: ['kminutni'], na: 'stevilcnica', stran: -1, stisk: 'kazalec', cepi: [[0, 0, .06, .3]], kolo: 1, hs: .28 },
  { id: 'ksekundni', poz: '53', ime: 'Sekundni kazalec', deli: ['ksekundni'], na: 'stevilcnica', stran: -1, stisk: 'kazalec', cepi: [[0, 0, .05, .4]], kolo: 1, hs: .35 },
  // ohišje
  { id: 'ohisje', poz: '60', ime: 'Srednji del ohišja s steklom', deli: ['ohisje', 'lunetask', 'steklo'], osnova: 1 },
  { id: 'drzalo', poz: '61', ime: 'Vmesni obroč mehanizma', deli: ['drzalo'], na: 'ohisje', stran: 1, cepi: [[0, 0, .14, 1], [16, 0, .5, 1]] },
  { id: 'tesnilo', poz: '62', ime: 'Tesnilo pokrova', deli: ['tesnilo'], na: 'ohisje', stran: 1, cepi: [[0, 0, .2, .3]], kolo: 1 },
  { id: 'pokrov', poz: '63', ime: 'Hrbtni pokrov', deli: ['pokrov'], na: 'ohisje', stran: 1, vijak: V9(0, 0, 5.9, 'tesnilo', 'ohisje', 0, { obrati: 2.5, korak: .25, kljuc: 1, r: .3 }) },
];
const KID = Object.fromEntries(KOSI.map((k, i) => (k.red = i, [k.id, k])));
// mreže modela razdeli med kose; vrne {id: [mreže]}
function razdeli(mv) {
  const kam = new Map(), ven = {}; for (const k of KOSI) { ven[k.id] = []; for (const d of k.deli) { const [id, ...ix] = Array.isArray(d) ? d : [d], p = mv.get(id); if (!p) continue; (ix.length ? ix.map(i => p.meshes[i]) : p.meshes).forEach(m => kam.set(m, k.id)); } }
  // rubini in zaščita pred udarci gredo z delom, v katerega so vtisnjeni
  for (const id of ['rubin', 'udar']) for (const m of mv.get(id)?.meshes || []) { for (let q = m.parent; q; q = q.parent) { const p = mv.parts.find(z => z.g === q); if (p && p.id !== id) { const k = KOSI.find(k => k.deli.some(d => d === p.id)); if (k) kam.set(m, k.id); break; } } }
  for (const [m, id] of kam) if (m) ven[id].push(m); return ven;
}
// deli, ki jih osnovni model nima: vijak spodnjega mostička avtomatike, zapori številčnice, gumb za sprostitev gredi
const GUMB = [10.4, -1.75];
function dodatki(mv) {
  screws(mv, 'vijak905', 'Vijak spodnjega mostička avtomatike', [[-6.22, -2.04, 2.45]], { r: .55, h: .14, rs: .26, len: .6, mat: X.jeklo, down: false });
  screws(mv, 'zatikA', 'Zapora številčnice', [[4.78, -10.79, 1.54]], { r: .5, h: .12, rs: .3, len: .3, mat: X.jeklo }); screws(mv, 'zatikB', 'Zapora številčnice', [[-.4, 11.59, 1.54]], { r: .5, h: .12, rs: .3, len: .3, mat: X.jeklo });
  const b = mv.get('most1'); b.add(tube(.24, .42, 3.2, 3.25, .01), X.plastC, ...GUMB); b.add(cyl(.22, 2.6, 3.22, .04), X.jeklo, ...GUMB);
}
