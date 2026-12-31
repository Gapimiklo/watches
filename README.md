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

Zunanje mere, število rubinov in frekvence so iz objavljenih podatkov (povezave so na strani).

## Od kod so mere

| Kaliber | Lege osi, obrisi, zobje | Višine delov |
|---|---|---|
| 6497-1 | odčitani iz tehničnega lista ETA CT 6497-1 FDE 482160 13 | ocena znotraj 4,50 mm |
| 2824-2 | odčitani iz ETA CT 2824-2 FDE 481688 25 | višine delov odčitane, lega slojev izpeljana |
| 955.112 | odčitani iz ETA CT 955112 FDE 491181 11 | višine osi in koles odčitane, lega slojev izpeljana |
| 5M62, 9R65, V157, 6C12 | rekonstrukcija; tovarniških risb ni na voljo | rekonstrukcija |

Natančnost odčitka je približno 0,05 mm. Kjer se risba in objavljena frekvenca ne ujemata, velja frekvenca: 6497-1 ima 15 zob sidrnega kolesa (na risbi 18), 2824-2 ima 108 zob sekundnega kolesa (na risbi 90). Ročice nastavitve pod številčnico so pri 2824-2 in 955.112 poenostavljene.

## Plasti, kosi in pogledi

- Uro razstavljaš plast za plastjo z gumbom ali s seznama. Vsak del je v natanko eni plasti, osnovna plošča z rubini ostane zadnja.
- Klik označi posamezen kos (tudi vsak vijak, rubin, os in pastorek), ga poimenuje in pokaže približno ceno.
- Pogledi: realistično, prosojno, rentgen, po nalogi, risba. Rentgen za vsak piksel sešteje debelino snovi na poti žarka, pomnoženo z oslabitvijo pri 100 keV.

## Cene

V evrih, brez davka in poštnine, zbrane 31. 12. 2026 iz oglasov in rezultatov iskanja, preračunane po 1 USD = 0,94 €. V `3d/cene.js` ima vsaka cena oznako osnove: `t` trgovina za ta kalibar, `p` podoben del, `k` ocenjeni delež v kompletu, `o` ocena, `n` del posebej ni naprodaj. Za mehanizma 9R65 in 6C12 nisem našel nobenega dela v prosti prodaji, zato so vse cene njunih delov ocena po primerljivih delih; ohišje, številčnica in kazalci imajo enake cene kot pri drugih urah.

## Zagon

Odpri `index.html` v brskalniku z WebGL. Three.js in Clipper se naložita s cdn.jsdelivr.net, zato je potrebna povezava.

## Datoteke

- `3d/jedro.js`: geometrija (zobniki, plošče, osi, vzmeti), materiali, razreda `Part` in `Mov`
- `3d/gradniki.js`: sklopi (odmikalo, boben, navijanje, datum, koračni motor, ohišje, kazalci)
- `3d/mere-eta.js`: obrisi, luknje in lege rubinov, odčitani iz tlorisov ETA
- `3d/kal-*.js`: sedem kalibrov
- `3d/opisi.js`: objavljeni podatki, viri, dopolnilni opisi, vrstni red sestavljanja
- `3d/kosi.js`: plasti, imena posameznih kosov, naloge delov
- `3d/cene.js`: približne cene, osnova in viri
- `3d/izris.js`: zasenčenje režic, globinska ostrina, rentgen, risba, obris izbranega kosa
- `3d/pogled.js`: svetloba, kamera, izbira, plasti, prerez, merjenje, sličice
- `3d/stran.js`: uporabniški vmesnik
- `shema/shema.js`: 2D animacije načel delovanja in opisi delov

## Igra Urarska delavnica / Watchmaker's Workshop (`igra/`)

Simulator urarske mize v brskalniku, prvi nivo: avtomatski mehanizem Calibre 24A (izmišljeno ime, geometrija iz `3d/kal-2824.js`). Besedilo igre je v angleščini.

- **Vodena prva izdelava:** `igra/vodic.js` vodi korak za korakom: poda del, pove orodje, obroba pokaže mesto in del se zaskoči. Samo pri prvem naročilu; vodenje se da preskočiti.
- **Vsa naslednja naročila so brez pomoči:** kosi se ne postavijo sami in nič ni označeno. Čep mora zadeti ležaj, vijak potrebuje rezilo prave širine in pravi navor. Na mizi ležijo načrti s številkami delov.
- **Popravilo:** stranka prinese uro, ti jo pregledaš, zapišeš diagnozo, naročiš dele, razstaviš, opereš, sestaviš, namažeš, nastaviš in predaš.
- **Izdelava:** stranka naroči novo uro, ti naročiš dele in jo sestaviš od prazne plošče.
- **Poliranje:** ohišje brusiš in poliraš po stopnjah zrnatosti, luneto na zrcalni lesk, srednji del satenasto. Prevelik odvzem zaobli robove.
- **Kakovost slike:** Standard, High (privzeto) in Ultra v oknu Controls (F1). Stopnje so v `igra/kakovost.js`; če je izris prepočasen, igra sama zniža ločljivost.

Zagon med razvojem: lokalni strežnik v korenu repozitorija in `igra/index.html`. Igra potrebuje WebGL 2, miško in tipkovnico.

ZIP za itch.io (vse knjižnice in pisave so v njem, zunanjih povezav ni):

```
npm install --no-save three@0.147.0 clipper-lib@6.4.2 terser @fontsource/jost @fontsource/source-sans-3
node igra/zgradi.js
```

Nastane `dist/watchmakers-workshop.zip`. Graditelj se ustavi, če v kodi ostane ime tuje znamke.

Poenostavitve: utež rotorja in kroglični ležaj sta en sklop, ključasta vijaka ohišja (43) manjkata, lega druge nožice številčnice je približna.
