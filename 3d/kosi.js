// Posamezni kosi: poimenovanje ob kliku, plasti za jemanje dol in naloge delov.
const ID = s => s.split(' ');
// plasti: ključ → [ime, deli]; vrstni red po mehanizmih je v ZAP (z = od hrbta navznoter, s = od številčnice navznoter)
const PLAST = {
  pokrov: ['Hrbtni pokrov', 'pokrov hrbet tesnilo'], ohisje: ['Ohišje', 'zatic drzalo obroc ohisje'], krona: ['Krona in gred', 'krona gred navijalni drsni'],
  rotor: ['Rotor', 'vijakr rotor lezaj'], avto: ['Avtomatsko navijanje', 'vijakia mosta carobna izsrednik gonilno redukcija menjalni mosta2'], generator: ['Generator', 'vijakg most2 multip magnetg vijakt2 tuljavag statorg'],
  termo: ['Termoelektrični generator', 'toplo termopil modul vezava hladna'], nihalo: ['Nemirka z vzmetjo', 'vijakin2 most4 regulator piton lasasta valjcek nemirka'], navij: ['Navijalna kolesa', 'vijakzk zaporno vijakok obrocek kronsko vijakza zaskocka vzmetz'],
  sidro: ['Sidro', 'vijaks most3 kamni sidro'], most: ['Mostički kolesja', 'vijakim vijakv most1 most2'], kolesje: ['Kolesje', 'sekundno tretje sidrnokolo cetrto peto drsnokolo sekundnok tretjek vmesno magnet minutno'], boben: ['Boben z vzmetjo', 'pokrovb vzmet osbobna boben'],
  baterija: ['Baterija', 'vijakob zaslon objemka vijakib spona baterija kondenzator akumulator'], vezje: ['Elektronsko vezje', 'vijakpk pokrovv vijakvz cip kvarc usmernik dvig vezje izolator podloga'], motor: ['Tuljava in stator', 'vijakt tuljava tuljava1 tuljava2 stator statorsd'], ustavi: ['Stop vzvod', 'stop vzmetd'],
  steklo: ['Steklo in luneta', 'steklo lunetask'], kazalci: ['Kazalci', 'ksekundni krezerva kminutni kurni'], stev: ['Številčnica', 'vijakst stevilcnica'], celica: ['Sončna celica', 'segmenti pn stiki'], datum: ['Datum', 'vijakd datum skocnik datump datumv korektor rezerva'], kazkol: ['Kazalčno kolesje', 'urnok minutnacev vmesnok prenos gnano'], nastav: ['Nastavitveni vzvodi', 'vijakin zapah vzmetj jarem vzvod'],
};
const SPR = 'steklo kazalci stev celica datum kazkol nastav', ZAP = {
  rocna: 'pokrov nihalo navij sidro most kolesje boben', avtomatska: 'pokrov rotor avto nihalo navij sidro most kolesje ustavi boben', kvarcna: 'pokrov baterija vezje motor ustavi most kolesje',
  kinetic: 'pokrov rotor generator baterija most kolesje motor vezje ustavi', spring: 'pokrov rotor avto navij vezje most kolesje boben motor ustavi', solarna: 'pokrov baterija most kolesje motor vezje ustavi', termicna: 'pokrov termo baterija most kolesje motor vezje ustavi',
};
const IZJEME = { kvarcna: { kazkol: 'urnok minutnacev vmesnok prenos minutno', kolesje: 'sekundnok tretjek vmesno magnet', most: 'vijakim most1' }, kinetic: { most: 'vijakim most1' }, solarna: { baterija: 'vijakib spona akumulator' }, termicna: {} };
const IMEP = { kvarcna: { baterija: 'Baterija s spono', most: 'Mostiček kolesja' }, kinetic: { baterija: 'Hranilnik energije', most: 'Mostiček kolesja' }, solarna: { baterija: 'Akumulator', most: 'Mostiček kolesja' }, termicna: { baterija: 'Akumulator', most: 'Mostiček kolesja' }, spring: { avto: 'Magični vzvod', motor: 'Tuljavi in stator generatorja' }, rocna: { most: 'Mostička koles' } };
function plasti(mv) {
  const k = mv.key, has = i => mv.get(i), mk = (key, stran) => { const ids = ID(IZJEME[k]?.[key] || PLAST[key][1]).filter(has); return ids.length ? { key, stran, ime: IMEP[k]?.[key] || PLAST[key][0], ids } : null; };
  return [...ID(ZAP[k]).map(q => mk(q, 'z')), mk('ohisje', 'o'), mk('krona', 'o'), ...ID(SPR).map(q => mk(q, 's')).reverse()].filter(Boolean);
}
// ---------- naloge delov (barvni pogled) ----------
const NALOGE = [['Ogrodje', '#9aa1ab', ''], ['Energija', '#e3a008', 'boben vzmet osbobna pokrovb rotor lezaj menjalni redukcija gonilno carobna izsrednik baterija kondenzator akumulator spona objemka podloga multip magnetg statorg tuljavag usmernik dvig segmenti pn stiki modul termopil vezava hladna toplo hrbet'], ['Prenos vrtenja', '#2f7de0', 'minutno tretje sekundno cetrto peto tretjek sekundnok vmesno gnano'], ['Merjenje časa', '#e4572e', 'sidrnokolo sidro kamni nemirka valjcek lasasta regulator piton drsnokolo statorsd tuljava1 tuljava2 magnet stator tuljava'], ['Elektronika', '#12a594', 'vezje cip kvarc izolator zaslon'], ['Navijanje in nastavljanje', '#8b5cf6', 'krona gred navijalni drsni vzvod jarem vzmetj zapah stop vzmetd kronsko zaporno zaskocka vzmetz obrocek prenos korektor'], ['Prikaz', '#3fa34d', 'kurni kminutni ksekundni krezerva stevilcnica datum datump datumv skocnik minutnacev vmesnok urnok rezerva'], ['Rubini in zaščita', '#c2185b', 'rubin udar']];
const NAL = {}; NALOGE.forEach((n, i) => ID(n[2]).forEach(k => k && (NAL[k] = i)));
const nalogaDela = id => NAL[id] || 0;
// deli, ki v prosojnem pogledu postanejo steklo in jih klik preskoči
const STEKLENI = new Set(ID('plosca most1 most2 most3 most4 mosta mosta2 pokrov ohisje lunetask drzalo stevilcnica hrbet obroc toplo rotor pokrovv steklo zaslon segmenti pn'));

// ---------- imena ----------
const mala = s => s[0].toLowerCase() + s.slice(1), velika = s => s[0].toUpperCase() + s.slice(1);
// rodilnik imen, ki jih potrebujemo ob rubinih, oseh in pastorkih
const RODI = { sidro: 'sidra', nemirka: 'nemirke', menjalni: 'ločilnega kolesa', redukcija: 'redukcijskega kolesa', magnet: 'rotorja motorja', magnetg: 'rotorja generatorja', multip: 'multiplikatorja', boben: 'bobna', osbobna: 'osi bobna', zaporno: 'zapornega kolesa', kronsko: 'kronskega kolesa', izsrednik: 'izsrednika', rotor: 'rotorja' };
const rod = p => RODI[p.id] || p.name.replace(/ (z|s) .*/, '').split(' ').map((w, i, a) => /^kol(o|esce)$/.test(w) ? (w === 'kolo' ? 'kolesa' : 'kolesca') : i < a.length - 1 && /[oe]$/.test(w) ? w.slice(0, -1) + 'ega' : w).join(' ').toLowerCase();
const dvojina = { 'mostičkov': 'mostička', nogic: 'nogice', tuljav: 'tuljave' };
// ime enega kosa, kadar je del v množini
const EDN = { tesnilo: 'Tesnilo', zatic: 'Vzmetni zatič paščka', menjalni: 'Ločilno kolo menjalnika', prenos: 'Prenosno kolo', segmenti: 'Segment sončnega panela', termopil: 'Termočleni p in n' };
const LEGE = new Set(ID('minutno tretje sekundno cetrto peto drsnokolo sidrnokolo sidro magnet vmesno tretjek sekundnok menjalni redukcija magnetg multip boben gonilno'));
// kateri del drži vijak: prvi del pod robom glave
const DRZI = { vijakzk: 'zaporno', vijakok: 'kronsko', vijakv: 'most1', vijaks: 'most3', vijakin: 'zapah', vijakin2: 'most4', vijakr: 'rotor', vijakd: 'skocnik', vijakza: 'zaskocka', vijakst: 'stevilcnica', vijakib: 'spona', vijakg: 'most2', vijakt2: 'tuljavag', vijakpk: 'pokrovv' };
function podVijakom(mv, m) {
  const zn = mv.get(DRZI[m.userData.part.id]); if (zn) return zn;
  if (m.userData.drzi !== undefined) return m.userData.drzi; const p = m.userData.part, b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox), r = b.max.x * .82, up = Math.abs(m.rotation.x) < 1 ? 1 : -1, o = new THREE.Vector3(m.position.x + r * .7, m.position.y + r * .7, m.position.z + up * .02), rc = new THREE.Raycaster(); let best = null;
  for (const q of mv.parts) { if (q === p || q.kase || /^(vijak|rubin|udar|rotor|stevilcnica|datum$)/.test(q.id)) continue; const d = q.g.position.clone().sub(q.base); rc.set(o.clone().applyMatrix4(mv.root.matrixWorld).add(d), new THREE.Vector3(0, 0, -up)); rc.far = 1.2; for (const h of rc.intersectObjects(q.meshes, false)) if (!best || h.distance < best.d) best = { d: h.distance, q }; }
  return m.userData.drzi = best ? best.q : null;
}
// ime in opis kosa, ki ga je zadel klik
function kos(mv, m) {
  const p = m.userData.part, i = p.meshes.indexOf(m), n = p.meshes.length, e = m.userData.ime, ime = EDN[p.id] || p.name;
  if (p.id === 'rubin') { const c = m.position, par = mv.parts.find(q => q !== p && m.parent === q.g); let b = null; for (const q of mv.cyls()) { if (!LEGE.has(q.p.id)) continue; const d = Math.hypot(q.x - c.x, q.y - c.y); if (d > .3) continue; const z = Math.max(q.z0 - c.z, c.z - q.z1, 0); if (!b || z < b.z) b = { z, p: q.p }; } return { ime: 'Rubin' + (b ? ' ' + rod(b.p) : ''), opis: `${par ? 'vtisnjen v del: ' + mala(par.name) : 'ležajni kamen'}`, od: [i + 1, p.qty] }; }
  if (/^vijak/.test(p.id)) { const d = podVijakom(mv, m), ime = p.name.replace(/^Vijak[ia] /, 'Vijak ').replace(/mostičkov|nogic\b|tuljav\b/g, w => dvojina[w]); return { ime: i < p.qty ? ime : p.name, opis: i >= p.qty ? 'podložni obroč pod glavo' : d ? 'drži del: ' + mala(d.name) : '', od: p.qty > 1 ? [i + 1, p.qty] : null }; }
  if (p.id === 'udar') return { ime: velika(e || p.name).replace(/^(Ležišče|Pokrivni kamen) /, '$1 nemirke, ').replace(/^Vzmet v obliki lire /, 'Vzmet Incabloc, '), opis: 'zaščita osi nemirke pred udarci' };
  if (p.id === 'redukcija' && e) return { ime: velika(e), opis: '' };
  if (p.id === 'kamni' || p.id === 'statorsd' || p.id === 'usmernik' || p.id === 'dvig' || p.id === 'stiki' || p.id === 'modul') return { ime: e ? velika(e) + (p.id === 'kamni' ? ' sidra' : '') : { statorsd: 'Polovica statorja', usmernik: 'Dioda usmernika', dvig: 'Člen dvižnega pretvornika', stiki: 'Vzmetni stik panela', modul: 'Termoelektrični modul' }[p.id], opis: '', od: [i + 1, n] };
  if (e && /^(Kolo|Pastorek|Os|Pesto)$/.test(e)) { if (e === 'Kolo') return { ime, opis: 'kolesna plošča z zobmi' }; return { ime: `${e} ${rod(p)}`, opis: 'v kosu z delom: ' + mala(ime) }; }
  if (e) return { ime: `${ime}: ${e}`, opis: '' };
  return { ime, opis: '', od: p.qty > 1 && n === p.qty ? [i + 1, n] : null };
}
