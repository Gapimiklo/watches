# Deli ure v gibanju

Interaktivna stran s 3D modeli sedmih urnih mehanizmov v merilu 1 : 1 (enota je milimeter). Vsak del ima svojo animacijo, mere, opis in nasvet za sestavljanje.

| Mehanizem | Kaliber | Zunanje mere |
|---|---|---|
| Ročno navijanje | ETA / Unitas 6497-1 | Ø 36,60 × 4,50 mm |
| Avtomatska | ETA 2824-2 | Ø 25,60 × 4,60 mm |
| Kvarčna | ETA 955.112 | Ø 25,60 × 2,50 mm |
| Kinetic | Seiko 5M62 | Ø 27,60 × 4,30 mm |
| Spring Drive | Seiko 9R65 | Ø 30,0 × 5,8 mm (en vir) |
| Solarna | Seiko V157 | Ø 28,60 × 3,50 mm |
| Termična | Seiko Thermic 6C12 | ohišje Ø 42 mm; mere mehanizma niso objavljene |

Zunanje mere, število rubinov in frekvence so iz objavljenih podatkov (povezave so na strani). Notranja razporeditev, moduli in večina števil zob so rekonstruirani; to niso proizvajalčeve risbe.

## Zagon

Odpri `index.html` v brskalniku z WebGL. Three.js in Clipper se naložita s cdn.jsdelivr.net, zato je potrebna povezava.

## Datoteke

- `3d/jedro.js`: geometrija (zobniki, plošče, osi, vzmeti), materiali, razreda `Part` in `Mov`
- `3d/gradniki.js`: sklopi (odmikalo, boben, navijanje, datum, koračni motor, ohišje, kazalci)
- `3d/kal-*.js`: sedem kalibrov
- `3d/opisi.js`: objavljeni podatki, viri, dopolnilni opisi, vrstni red sestavljanja
- `3d/pogled.js`: kamera, izbira, razstavljanje, prerez, merjenje, sličice
- `3d/stran.js`: uporabniški vmesnik
- `shema/shema.js`: 2D animacije načel delovanja in opisi delov
