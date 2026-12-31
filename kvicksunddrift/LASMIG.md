# Kvicksund Drift – finalen

Det här är **den gemensamma versionen** som William och Kevin båda jobbar i.
**Vad som är gjort och vad som är nästa steg: [ROADMAP.md](ROADMAP.md).** Säg till din AI: "Läs ROADMAP.md och fortsätt där William/Kevin slutade."
Spela: https://kempamedettan.github.io/Kvicksund-Drift/kvicksunddrift/

De andra mapparna är gamla grunder och tester. De ändras inte längre för spelets skull:

| Mapp | Vad det är |
|---|---|
| `kvicksunddrift/` | **Finalen. Alla ändringar görs här.** |
| `kevin-grund/` | Kevins grund |
| `kevintest/` | Kevins tester |
| `william-grund/` | Williams grund (Backastigen 0.14.2) |
| `ihopslagning-test/` | Sammanslagningen av Kevins och Williams versioner (0.14.2) |

## Regler

> **Hela ekonomin är tillfällig** (William, december 2026). Jobb, löner, priser, köp och sälj, även fisket, ska göras om från grunden. Balansera inte om enstaka priser, och samla siffrorna överst i varje fil så att de är lätta att byta.

1. **Hämta alltid det senaste först.** Innan du börjar ändra: hämta hem det som ligger i `kvicksunddrift/` på GitHub just nu (`git pull`). Ändra aldrig i en gammal kopia.
2. **Ett nytt versionsnummer för varje ändring.** Finalen började på 0.15. Nästa ändring blir 0.16, sen 0.17 och så vidare. **Efter 0.143 kommer 0.144, 0.145 …** (det som hette 1.00–1.43 heter nu 0.100–0.143, för 1.0 har inte släppts än).
   - Versionen står på två ställen i `index.html`: i raden `Kvicksund / Sverige · 0.15` på startskärmen och i `Version 0.15 · Fri körning`. Ändra båda.
   - Börja commit-meddelandet med versionen, t.ex. `0.16: traktorn kan dra släp`.
3. **Säg till innan du kodar.** Skriv i chatten "jag kodar nu" och "klar, 0.16 är uppe". Då kodar inte två samtidigt och ingen sparar över den andras ändring.
4. **Ladda upp direkt när du är klar.** Ju kortare tid mellan hämta och ladda upp, desto mindre risk att krocka.
5. **Säger GitHub nej (rejected / conflict)?** Då har den andra hunnit ladda upp något. Hämta det senaste först (`git pull --rebase`), kolla att båda ändringarna finns kvar, ta nästa versionsnummer och ladda upp igen.
6. **Laddar du upp via GitHubs webbsida (Add file → Upload files)?** Spelet är uppdelat i flera filer. Ladda upp alla filer du har ändrat, och bara dem. Kolla först att ingen annan har laddat upp något sedan du hämtade, annars skriver du över deras ändring.
7. **Allt som andra ska kunna se eller höra synkas i realtid.** Dörrar, fordon, flak, musik, ljus och liknande ska alltid se likadant ut för alla i rummet, samtidigt. **Det gäller allt nytt man lägger in:** det är inte klart förrän alla ser det live. Skicka det i `myState`/`clean` i `world.js` eller räkna ut det ur rummets klocka (`KVM.now()`), och testa alltid med två spelare innan du laddar upp.
   - Lägg det i `myState` och `clean` i `KVM` i `world.js`. Engångshändelser skickas med `KVM.x.send`.
   - Testa alltid med två spelare (två flikar med `#lokal`) innan du laddar upp.

## Filerna

- `index.html` – startskärmen, menyerna och versionsnumret
- `game.js` – körningen, bilarna och knapparna
- `world.js` – kartan, vägarna, husen och träden
- `platser.js` + `platser-data.js` – egna platser: Isaks hus, Gösholmen, grabbarnas hus, bryggor, KSK, Stora Kullen, Tegelviken, Watts gård, OL:s hus, Tumbo vägskäl, ICA Nära Bron med parkeringen och avfarten (`icaUte`) och fordonen ute på kartan
- `life.js` – folk, trafik och fordonen man åker
- `nyckelhus.js` – resten av husen på Nyckelön och i södra Kvicksund, och träd, häckar, pooler, bilar och husvagnar på tomterna. Ritas med `byggHus` i `sodrahus.js`. Fel färg på ett hus? Ändra första bokstaven i koden (William 0.277)
- `vardagsbilar.js` – de tio vanliga bilarna (kaross, färger, siffror). `valj(id,modell,färg)` i `trafikbilar.js` bestämmer vilken en viss bil är (William 0.277)
- `taxislap.js` – William: hjälpkod till några av taxiuppdragen (hemliga, skriv inte ut dem i patch notes)
- `taxiscener.js` – små scener med figurer i taxiuppdragen. Innehåller spoilers. Synkas via läget i `taxihandelse.js`
- `uppdragshus.js` – hus och platser som taxiuppdragen använder (utseende, staket, stallet)
- `tennisplan.js` – Tommens tennisplan vid Enviksvägen: marken, stängslet och grinden. Spelet är `tennis.js`, som nu har två banor.
- `hast.js` – hästarna på Ramsjö gård: modellen, gångarterna, var de går i hagarna (ur den gemensamma klockan) och ridningen (ett fordon av sort 5 med typ 9).
- `pizza.js` – William: pizzajobbet. Siffrorna (lön, tid, tålamod, ugn) och menyn ligger överst i filen
- `papajun.js` – William: rummet på Papa Jun, folket där inne, ljuset på kvällen och knappen till pizzajobbet
- `himlen.js` – William: luftballongen och planet med banderoll. Prova med `KVHIMLEN.prov='ballong'` eller `'plan'` i konsolen
- `lopgang.js` – William: löpargänget längs cykelvägarna, och deras inlägg i Kvicksundsgruppen
- `pottskar.js` – William: den ständiga festen på Pottskär. Allt räknas ur den gemensamma klockan
- `ladfolk.js` – William: folk av lådor i en enda InstancedMesh, med ansikten, dans och löpsteg, och musik ur högtalare. Används av `fest.js`, `pottskar.js` och `lopgang.js`
- Kill-listan ligger i `world.js` (`killRad`, `KVdied`). Den som gör illa en spelare sätter `P.senast={av,sort,huvud,t}` innan skadan räknas (William 0.269)
- `hojder.js` – rättade höjder i den gamla kartdelen och i skarven mot den större kartan. Läggs på höjdnätet i `game.js` direkt när det är ihopsatt. Med `?gamlahojder` i adressen syns de gamla höjderna (William 0.266)
- `rasholmshus.js` – husen längs Rasholmsvägen (form, läge, tak, färg), ritas med `byggHus` i `sodrahus.js`. Fel färg på ett hus? Ändra första bokstaven i koden (William 0.265)
- `fiskekarta.js` – fiskeområdena på den stora kartan, från samma regel som fisket (`omradet` i `fiske.js`)
- `fest.js` – festen hemma hos William: gästerna, musiken, lamporna och poolen. Allt räknas ut från den gemensamma klockan, så inget skickas online
- `folk.js` – Isak och Olles mamma, glassen, borden på Papa Jun, grillplatserna, maten i handen och namnen på dem som går på stan
- `barn.js` – barnen på lekplatserna och fotbollsmatcherna. Allt räknas ur rummets klocka, så inget skickas
- `gaddlek.js` – lekplatsen längst norrut på Gäddvägen
- `trafikflyg.js` – passagerarplanen
- `mot.js` – matcher mot bot eller kompis: meny, inbjudan, ställning och resultat. En ny sport läggs till med `MOT.sport(...)`
- `tennis.js` – tennis på padelbanan
- `basket.js` – basketspelet vid Tegelvikens skola
- `sedlar.js` – sedlarna man tappar när man dör (`se` i läget, meddelandet `sedel` när någon tar dem)
- `vard.js` – dödsskärmen, vårdcentralens dörr och filmen när man går ut
- `snut.js` – polisen som jagar en: brott, stjärnor, synfält, polisbilar, poliser till fots och helikoptrar. Alla siffror överst. Den jagade räknar ut sina poliser och skickar dem (`sn`)
- `nygubbe.js` – skärmen Gör din gubbe, som visas första gången man loggar in med ett Google-konto. `kvd.figur` säger att det är gjort
- `konto.js` – Google-kontot: knappen, rutan och när det sparas. `kontolagg.js` bestämmer vad som följer med och måste importeras först i `game.js`. `moln.js` är kopplingen till Firebase, reglerna står i `firestore.rules`. Hur man kopplar in och provar: `GOOGLE-KONTO.md`
- `vapen.js` – vapnen (alla siffror överst), siktet över axeln, skotten, slagen och vapenhandlaren. Fotgängarnas liv: `KVfolkSkada` i life.js
- `vapenbygge.js` – delarna till egna vapen (0.250): alla val, priser och siffror, och avtryckarna. Ordningen på valen är vapnets kod som skickas online. Lägger man till, tar bort eller flyttar ett val måste `VERSION` höjas (då nollställs sparade byggen)
- `vapenmodell.js` – hur delarna ser ut i 3D
- `vapenskott.js` – kulor, raketer, pulser, strålar och smällar. Används av både spelet och skjutbanan
- `vapensmedja.js` – smedjans sida och skjutbanan. Vapnet står i mitten med en skylt per del (`SKYLT`, `stallSkyltar`), `under()` hittar delen man trycker på, och resten är rutor nedtill. Hämtas först när man öppnar den. Smeden står hos Tommen: platsen är `SMED` i `handelser.js`, och han ritas i `vapen.js`
- `Smedja.ttf` – smedjans font, gjord av Barlow Condensed med `bygg-smedfont.py` (kräver fonttools). Licens: SIL Open Font License 1.1, <https://openfontlicense.org>
- `butiker.js` – Navet och Azitas Salong: rummen, ställen, stolarna, personalen och kameran när man provar
- `lacker.js` – lackerna till Pilen RS som man låser upp med achievements
- `rekord.js` – serverrekorden: alla bär på listan och skickar den till varandra (`rekord`, `rekordny`), snabbast vinner
- `samtal.js` – samtalet från kunden innan varje taxiuppdrag (replikerna står i `ring` i `taxi.js`)
- `mack.js` – bensinmacken: krockytor, elden, explosionen, kratern, Bilsalongens rutor och hur allt tonar in igen (meddelandet `mack`)
- `garagelangan.js` – garagelängan vid vattnet nedanför Södra Kvicksundsvägen: huset, planen i slänten, grinden, stängslet och staketet vid Odd Jenny's (Odd Jenny's hus ritas i `premises()` i `world.js`)
- `sodrahojd.js` – marken runt Södra Kvicksundsvägen och kullen efter Lantmäteriets höjder. `sodrahojd-data.js` görs av `bygg-sodrahojd.py` ur filen m659_57.tif (CC BY 4.0, källan ska stå kvar i `index.html`)
- `sodravillor.js` – husen 131, 133, 135 och 136 vid Södra Kvicksundsvägen med garage, buskar och tujahäck, och husen vid nr 27 med murar, häckar och infarter (`mot27`). Modellerna ligger i `sodravillor-data.js` och byggs i Blender av `bygg-sodravillor.py` (ändra där, inte i datafilen)
- `vagar.js` – vägar med mjuka kurvor, gruskanter, rundade korsningar och slitage. Vilka vägar som är med står i `PROV`. `#gamlavagar` i adressen visar de gamla
- `mark.js` – markens struktur, slitage och grusiga kanter på Stensjöpärlan. Rutorna som är med står i `OMR`; de med `test` syns bara innanför tejpen. `#gammalmark` i adressen visar marken som förut. Bilderna `mark-asfalt.jpg` och `mark-grus.jpg` är omgjorda från Poly Haven (CC0)
- `lov.js` – löv och barr på träden på Stensjöpärlan. Både gamla och nya träd läggs ut från början, men bara den ena sorten ritas. I `platser.js` tar `S.s` och `S.b` en sista parameter: `'lov'` och `'barr'` är nya, `'gammal'` är gamla, `'par'` är samma klump i båda. `#gammaltrad` i adressen stänger av det nya
- `icabron.js` – ICA Nära Bron utifrån i Grafik Hög: panel, plåt, skyltar, kundvagnar och uteplats. Det gamla huset (`icaUte` i `platser.js`) visas i Grafik Låg, och det är där krockytorna står. Flyttar man något måste det göras på båda ställena. Texterna och affischerna ritas i `skyltar()`. `#gammalica` i adressen visar det gamla. Bilderna `ica-*.jpg` och modellerna i `ica-saker.bin` är omgjorda från Poly Haven (CC0)
- `piren.js` – allt runt ICA och bron i Grafik Hög: Piren, hoppet, borden, vinschen, vita huset, garagelängan, släpkärran, staketen och stenarna är modeller från Blender (`en()` väljer vad som byts ut). Alla andra lådor i området (`OMR`) får rundade kanter och en yta efter sin färg (`sort()`). Det gamla visas i Grafik Låg, och det är där krockytorna står (`world.js`, `platser.js`, `garagelangan.js`). Flyttar man något måste det göras på båda ställena. `#gammalpir` i adressen visar det gamla, och `KVPIREN.lage()` i konsolen visar vad som är laddat
- `bygg-piren.py` – bygger modellerna i `piren-saker.bin`. Körs med `blender -b --python bygg-piren.py -- <mapp med Poly Haven-modellerna lifebuoy och namaqualand_boulder_04>`. Bilderna `pir-*.jpg` är omgjorda från Poly Haven (CC0): rough_wood, concrete_floor_worn_001, grey_roof_tiles, rusty_metal_02, green_metal_rust, lifebuoy och namaqualand_boulder_04
- `fasad.js` – tegel, takpannor, plåt, sockel och fönsterglas på de fem husen på Stensjöpärlan. Vilka färger som byts mot vilken yta står i `FARG`. Bilderna `hus-*.jpg` är omgjorda från Poly Haven (CC0) och laddas först innanför tejpen. `#gammalthus` i adressen visar husen som förut
- `stam.js` – trädstammar med bark, rötter och grenar på Stensjöpärlan. `cyl` i `platser.js` tar en sista parameter: `'stam'` är lövträd, `'tall'`, `'bjork'` och `'granstam'` är raka stammar. Bilderna `stam-*.jpg` är omgjorda från Poly Haven (CC0)
- `mys.js` – löv på marken och i luften, stenar i gruset, rök ur skorstenarna och ljuden (vind, regn på plåttak, en radio, steg i grus) på Stensjöpärlan. De mjuka skuggorna intill hus och buskar räknas ut i `mark.js`. `#gammalmys` i adressen stänger av dem
- `grastuva.js` – större grästuvor i testområdet. Formen är "Grass" av hat_my_guy på poly.pizza (CC0). Vindbyarna och motljuset i `natur.js` är gjorda efter three-stylized (MIT, `three-stylized-LICENSE.txt`). `#gammaltuva` i adressen stänger av tuvorna
- `testband.js` – den gula tejpen runt testområdet. Kanten står i `KANT`, och `inne(x,z)` avgör om man är innanför
- `tegelvikenhus.js` – 37 hus och garage på Gäddvägen, Sundbyviksvägen och Ringvägen i Tegelviken: plats, krockytor, infarter, murar, häckar och staket. Modellerna ligger i `tegelviken-data.js` och byggs i Blender av `bygg-tegelviken.py` (ändra där, inte i datafilen), som lånar byggdelar ur `bygg-sodravillor.py`
- `tegelvikenskola.js` – Tegelvikens skola (längorna 3–13 i `D.wings`), kioskerna och panncentralen. Modellerna ligger i `tegelvikenskola-data.js` och byggs i Blender av `bygg-tegelvikenskola.py` (ändra där, inte i datafilen)
- `tegelgarden.js` – Tegelvikens skolgård: stora stenen (`stenLador` = lådorna man står på, `vidSten`, fallskadan finns i `walkTick` i `game.js`), lekgrejerna och basketplanen. Modellerna ligger i `tegelgarden-data.js` och byggs i Blender av `bygg-tegelgarden.py` (ändra där, inte i datafilen)
- `m2m.js` + `m2m.bin` – figuren Mannekängen (väljs på Azitas, sist i kroppskoden): kroppens bitar (`DELAR`), skelettet och rörelserna från Mesh2Motion och dansen från Kimodo. Duckningen (`KVMANNE.duck`) och rullningen (`KVMANNE.rulla`, inställningar i `RULL`) finns bara på mannekängen, den vanliga gubben duckar med `KVduck`. Rullningen startas av `rulla()` i `game.js` och skickas som `rl` i nätet. `m2m.bin` byggs av `bygg-m2m.mjs` (ändra där, inte i binärfilen). Licenser i `m2m-LICENSE.txt`
- `ansikte.js` + `ansiktsdata.js` – mannekängens ansikte: färger, skägg, smink, ögon och blinkningen. Formerna kommer ur GNM Head från Google (Apache 2.0, `gnm-LICENSE.txt`). `bygg-ansikte-former.py` och sedan `bygg-ansikte.py` (i Blender) gör om dem till low poly; munnens band (`lapp`) är landmärkena 48–67
- Nya personer på kartan: använd `KVnpc()` i stället för `KVrider()`, då blir de mannekänger i Grafik Hög och ser ut som förut i Låg (`KVnpc(true)` = vanlig längd, för den som sitter eller har egna saker på kroppen). `KVrider()` är för spelarnas egna gubbar. Har gubben egna saker på kroppen, bygg den med `KVrider()` och avsluta med `KVmanna(r,{st,farg,extra,hatt})`. Stora folkmassor byggs med `hop()` i `ladfolk.js`, som sköter det själv
- `streetrace.js` – street racing: de tio racen (bil, bana och stjärntider ligger överst i filen), menyn, portarna, killarna och bilarna på Tegelviksparkeringen
- `bilhall.js` – Bilsalongen: huset, bilarna i hallen, skyltarna och köpet (priserna står i `racing.js`)
- `fibernod.js` – den gröna boden i Tumbo (används i ett taxiuppdrag)
- `kskhus.js` – klubbhuset på KSK och lokalfesten
- `grabbar.js` – grabbarnas utseenden (samma överallt): använd `GRABBAR.Olle` i stället för egna kläder
- `stensjohopp.js` – hoppet vid Stensjöpärlan: släpet, körplåtarna och bärgningsbilen. Måtten står överst, golvet läggs i `platser.js`
- `avkast.js` – mopedgängen (`GANG`) och förare som flyger av när man kör på dem
- `sjotrafik.js` – båtarna på sjön (`BATAR`: sort, fart och slinga). De följer `KVM.now`
- `tag.js` – tågen (tidtabellen `TIDER`), vagnarna och bommarna vid plankorsningarna (`KORS`). Allt räknas ur `KVM.now`, så att alla ser samma sak. `KVTAG.till(minut)` hoppar till en minut i timmen när man testar
- `falgar.js` – fälgarna som går att köpa
- `verkstad.js` – verkstaden i garaget: menyer, priser, krav, köp, uppgraderingar, inrullningen och tutorna
- `racing.js` – racinglevel (0–30, stjärnor från racen) och bilarnas priser och krav
- `battrailer.js` – båtsläpen: platserna, koppla, sjösätta och dra upp (båtarna själva: `batar.js`)
- `batsam.js` – Båt-Sams baksida: planen, rampen och jetski-hyran
| `gronska.js` | De små vilda buskarna på gräset längs vägarna. `STEG`, `CHANS` och `MAX` styr hur många. |
| `krossbart.js` | Saker som går sönder när man kör på dem (`KR.i(sort,x,z,bygg)`), runda stenar och mjuka buskar. Sorterna med fart, broms och tid står i `SORT`. |
- `taxihandelse.js` – händelserna i taxiuppdragen, synkade med `th` i `myState`. Ett uppdrag i `taxi.js` får sin händelse med `moped`, `vinglar`, `spyr` eller `springer`.
- `batar.js` – båtarna man kan ta: däck, platser, körning, modeller och nätet (KVBAT)
- `damm.js` – golfbanans dammar: vattenyta och botten
- `fiskopedia.js` – appen Fiskopedia
- `fiskspel.js` – fiskespelets grafik i retrostil
- `skapbil.js` – modellen för skåpbilen i garaget
- `ramsjo.js` – Ramsjö gård: `mark(D)` (körs i `game.js`) planar ut gårdsplanen, `ramsjo(D,K)` (körs i `platser.js`) bygger allt. Hagarna ligger i listan `HAGE` (mitt, bredd, djup) (William 0.175)
- `bro.js` – vägen från Väsbyvägen över järnvägen till Södra Kvicksundsvägen: höjderna längs vägen, gräsbanken, räckena och hörnen i korsningen. `terrain.js` läser `D.bank` (marken) och `D.bro` (vägen). `D.mark(x,z)` är marken utan banken (William 0.170)
- `tjanstebilar.js` – de tre taxibilarna (4991–4993) och de tre dragbilarna (4994–4996, från `olles.js`): modeller, egenskaper, motorljud och `KVTJANST` (levels och vad som är upplåst, sparas i `kvd.tj`) (William 0.169)
- `tjansteplatser.js` – taxistationen och Olles åkeri: husen, skyltarna, startplatserna, släpens platser (William 0.169)
- `dekor.js` – dekalerna till Pilen RS (från 0.152): ny dekal är en rad sist i `DEKOR` och en funktion i `RITA`
- `mekaniker.js` – Micke som kör fram den personliga bilen (från 0.154). `P.lost`: false = bilen är ute, `hemma` = den står i garaget, true = snodd. Garaget byggs av `garaget` i `platser.js` och öppnas av `iGaraget` i `game.js`.
- `skrot.js` – bilskroten vid Heidelberg: hallen inuti, portarna, kranen och pressen (från 0.195). Väggarna ritas i `world.js` (`o.skrot`)
- `icagarage.js` – garaget i ICAs baksida: rummet, rullportarna, Micke och bilkameran där inne (William 0.163)
- `fiskbild.js` – målar bilderna på fiskarna i inventoryt (William 0.162)
- `fiske.js` – fisket: spön, beten, arter, fiskbaren, levels, inventoryt (I) och Lindströms meny. Alla siffror står överst (William 0.160) **Läs `FISKEREGLER.md` innan du lägger till en fisk.** `fiskregler.js` kontrollerar alla fiskar när spelet startar (0.182)
- `storkarta.js` – stora kartan (M), ritad som vektorer så att den är skarp hur långt man än zoomar (0.182). Symboler och legend: `POIS` och `LEGEND` i `game.js`
- `hamnen.js` – Lindströms garage, småbåtshamnen, kranen, fiskegänget, folket på bryggorna och besöksbåten (William 0.160)
- `strand.js` – strandkanterna runt hela kartan: sanden som ritas och botten man går på, vadar i och simmar från (William 0.157)
- `taxi.js` – taxijobbets körningar i `TAXISC` (bara handskrivna uppdrag, målet är 30). Formatet står överst i filen. Själva jobbet sköts i `jobb.js`.
- `sittare.js` – folk som sitter och äter (från 0.150): platserna läggs in med `satt(...)`, gubbarna byggs när man kommer nära.
- `bjbord.js` – blackjackbordet i casinot (från 0.158): bordet, dealern, korten, kameran och din kassa. Byggs i `casinoBuild` i `platser.js`
- `gote.js` – Götes fiskebåt vid Gösholmen (från 0.176): båten, Göte, rutten, avgiften och tiderna. Siffrorna står överst
- `sixten.js` – mysteriet: stegen, ledtrådarna, folket och turen (från 0.197, ombyggt i 0.200). **Lösningen står i alla `sixten*.js`**, så läs dem inte om du vill lösa det själv. Var och en har sina egna steg (`kvd.sixten4`), det gemensamma skickas i `sx` (världen) och `ub` (spelaren)
- `sixtenfilm.js` – filmscenerna: kameran, skådespelarna, undertexterna och musiken. `spela({klipp:[...]})` kan användas till andra filmscener också
- `sixtenmanus.js` – allt som sägs och händer i filmscenerna (spoilers)
- `sixtenpussel.js` – pusslen och anteckningsboken (spoilers)
- `sixtenplatser.js` – platserna i mysteriet, med koordinaterna överst (spoilers)
- `sixtenbas.js` – det som filerna ovan delar: läget, ljuden och små byggklossar
- `sixtenmusik.js` – musiken och ljudmiljöerna till mysteriet, helt utan ljudfiler. `slinga('sorg')` spelar ett stycke, noterna står överst i `LAT`
- `fyr.js` – berättelsen Fyren på Kattskär (från 0.202): platserna ute i världen (`DORR`), ledtrådarna, belöningen (`BELONING`, tillfällig) och sparningen (`kvd.fyr`, bara lokalt). **Hela berättelsen står i `fyr*.js`**, så läs dem inte om du vill uppleva den själv. Medan man är i ett rum är `KVFYR.minne` sant: då ritas inte världen, men nätet går som vanligt. Det enda som skickas till andra är `ly` i läget (saken i handen)
- `fyrspel.js` – kör rummen och minnena i rätt ordning. Den och resten av `fyr*.js` hämtas först när man öppnar en dörr
- `fyrkor.js`, `fyrbas.js`, `fyrljud.js`, `fyrtyp.js`, `fyrintro.js` – motorn som rummen och minnena delar på: bilden, kameran, knapparna, ljuden, handstilarna (inbakade typsnitt) och de svarta skärmarna
- `fyrrum.js`, `fyrsaker.js`, `fyrkap.js` – det man går runt i: samtal, saker man vrider på, papper man läser, väggar och möbler. `U` läser igen det som sagts i kapitlet (`kvd.fyrlogg`, bara lokalt) och `J`/`I` öppnar journalen, även mitt i ett pussel (från 0.207)
- `fyrstat.js`, `fyrmanus.js`, `fyrjournal.js` – stegen, all text och journalen (spoilers)
- `fyrkaj.js`, `fyrverkstad.js`, `fyrmuseum.js`, `fyrbathus.js`, `fyrkontor.js`, `fyrarkiv.js`, `fyrrum12.js`, `fyrkatt.js`, `fyrslut.js` – rummen, ett per kapitel (spoilers)
- `fyrrask.js`, `fyrtora.js`, `fyrjosef.js`, `fyrsterner.js`, `fyrnotarie.js`, `fyringrid.js`, `fyrelof.js` – minnena (spoilers). `kust.js` är Kvicksunds kust ur `karta.json`, förenklad
- `bjregler.js` – blackjackreglerna (från 0.158): insatser, vems tur, dealern och utbetalningen. Värden i rummet kör den
- `parkerade.js` – parkerade bilar som går att köra (från 0.149): `stall(x,z,a)` ställer ut en, resten kommer från de målade rutorna. Nummer från 5000.
- `npcbilar.js` – trafikens sedan, halvkombi, kombi, SUV, pickup, skåpbil och hjul från Blender (från 0.166). Ändras i Kevins `build_npcbilar.py`, inte för hand. Används av `trafikbilar.js`
- `trafikbilar.js` – modellerna för NPC-fordonen och cykeln (från 0.148): `bil(id)`, `fordon(kind,id)`, `cykel(färg,typ)`. Hopslagna nät med färg per yta.
- `tak.js` – hustakens form (från 0.146). Läser av klossarna som ritar husen, så nya hus får rätt tak av sig själva. `KVTAK.at(x,z)` ger takets höjd.
- `ragdoll.js` – ragdollen (från 0.145): kroppen blir femton punkter med egen fysik. Startas med `startRag` i `game.js` (spelaren), `throwBody` i `life.js` (NPC:er) och `s.ra` i `world.js` (online)
- `buss.js` – länsbussen (linje 61) från Blender. Ändras i Kevins `build_buss.py`, inte för hand
- `olles.js` – Olles åkeris tre dragbilar med inredning, ratt och hjul från Blender (från 0.174). Ändras i Kevins `build_olles.py`, inte för hand. Används av `tjanstebilar.js`
- `berglund.js` – Berglunds lastbil och trailer från Blender. Ändras i Kevins `build_berglund.py`, inte för hand
- `golf.js`, `garage.js`, `drive.js`, `soft.js`, `terrain.js`, `kevin-bilar.js` – golf, garaget, körfysik, ljud, marken och Kevins bilmodeller
- `tjuren.js` + `bygg-tjuren.py` – bilen Tjuren V12 (från 1.42). Ändra formen i skriptet och kör `python bygg-tjuren.py tjuren.js`, inte i `tjuren.js`
- `v12-ljud.js` + `v12.js` – Tjurens motorljud (från 1.42): räknas fram i en egen ljudtråd, `v12.js` skickar varvtal, gas och växel. Volymen är `VOL` i `v12.js`
- `horisont.js` + `bygg-horisont.py` – bilen Horisont GT (från 0.189). Ändra formen i skriptet och kör `python bygg-horisont.py horisont.js`, inte i `horisont.js`
- `finbil.js` – mjuka ytor och lack, glas och metall som speglar himlen (från 0.189). Används av Horisont GT: `finbil(T,kaross)`
- `rb26-ljud.js` – Horisontens motorljud (från 0.189), en rak sexa med dubbelturbo. Startas av `v12.js`, där volymen för båda motorljuden står i `SORT`
- `klubb.js` – klubben under skjulet (Tumbo-easteregg): rummet, ljuset, musiken och de mystiska drinkarna
- `sodrahus.js` – husen i södra Kvicksund: form, tak och färger, en rad per hus (ritas av `nyHouse` i `world.js`)
- `tumbo.js` – Tumbo kyrka, Tumbo Möbler, Släpcenter, Tumbo Husvagnar, Anstalten Hällby och allt längs vägen till Gröndal
- `tumbohus.js` – husen mellan Kvicksund och Gröndal, en rad per hus (samma format som `sodrahus.js`)
- `grondal.js` – Gröndals motorområde: MK Eskils bana, timmerupplaget, ställplatserna, grusplanerna och platsen för den hemliga husbilen
- `racebana.js` – Eskilstuna Track & Resort i Gröndal (från 1.40): banans form (`BANA`), allt runt den (`resort`) och bilarna som kör varv (`KVNPC`)
- `resorthus.js` – husen på Eskilstuna Track & Resort som man kan gå in i (från 1.43): huvudhuset, tävlingsledningen med två våningar (`VAN`), karthallen och skärmarna
- `speedway.js` – speedwaybanan och den lilla banan bredvid (från 1.43): banformen (`STOR`, `LITEN`), jorden (`jord`), läktarna och depån
- `livery.js` + `marken/` – RB1-lackeringen (från 0.167): mönstret, var loggan sitter på dörrarna på varje bil och bilden
- `brotorn.js` – röda tornet på Kvicksundsbron: utsidan, trapporna, kontrollrummet och kameraskärmarna
- `vader.js` – vädret (från 1.11): värden bestämmer vädret för hela rummet (1.15), men alla i rummet kan ändra det i Väder-appen (1.28): valet skickas till värden som meddelandet `vader`. Väder-appen, regn och snö, snö på marken, greppet. `ljud/` – motorljuden och bandets låt (CC0 från OpenGameArt, upphovspersonerna står här och i kommentarerna i `game.js`; bandets inspelade låt är "Groovy Goblins" av Ragnar Random).
- `himmel.js` – himlen (från 1.27): atmosfär, sol, dis, moln som rör sig och stjärnor i en GLSL-shader (`ShaderMaterial`), översatt från threejs-water-free (Florin Badita, MIT, licensen i `threejs-water-free-LICENSE.txt`). Färgerna för dag, skymning och natt står överst. För att jämföra: `#fps` i adressen visar bilder per sekund, `#utanhimmel` den gamla himlen och `#pr1` lägre upplösning.
- `karaktar.js` – karaktären på Azitas (från 1.33): flikarna Kropp, Stil, Stats och Achievements bredvid Frisyr. Frisyrerna ritas i `hairOn` och kroppen i `bodyOn` i `life.js`. Fotgängarnas utseende lottas bland samma val i `azitasSlump` i `life.js` (från 0.151); nya val där hamnar bara på folket om listan eller antalet tas med. Kroppen sparas i `kvd.kropp` som "längd.vikt.axlar.hud.skägg.kön.figur.smink.örhängen" (kön 1 = kvinnlig; de fyra sista kom i 1.36 och får saknas) och skickas online som `ou[6]`. Den som sitter i ett fordon har standardlängd, annars går huvudet genom taket. Ny frisyr: ett namn i `HAIRS` i `game.js` och en rad i `hairOn`.
- `jobb.js` – alla jobb (från 1.39): lastbilen från Olles åkeri, paketbudet på ICA, taxin från taxistationen och appen Jobb. Ett nytt jobb får en rad i `EKONOMI` (lönen), en i `JOBBEN` (appen) och sina steg i `label`, `use` och `rubrik`. Adresserna står i `PAKET` och `TUMBO`, lastbilens femton mål i `LASTBIL`. Taxi och lastbil lottas utan upprepning tills alla är klara (`slumpa`). Det man tjänat sparas i `kvd.jobb`. Prova en körning: `KVJOBB.prov(uppdrag, bil)`. Släpet skickas online som `tl` = [bil, flagga, hx, hz, vinkel, tid]; flaggans bit 0 = kopplat, bit 1 = Olles släp.
- `polis.js`, `polisbil.js` – jobbet Carlsburgs högra hand (från 1.41): Peter von Carlsburg, polisbältet, gripandet och Volvo V70:n. Lönen står i `EKONOMI.polis`. Vad som skickas online står överst i filen.
- `boter.js` – fartböterna (från 0.177): poliserna vid vägen (platserna i `PLATSER`), appen Mailkorg, påminnelserna och Kronofogden. Belopp och tider står överst.
- `hus.js` – husköpet (från 0.184): appen Hemnet. Adresserna räknas fram ur kartans hus och gator; husen man kan gå in i hämtas ur `HEM` i `hemhus.js`, område och priser överst. Från 0.186 köps hus bara på auktion (`AUKHUS`, tiderna under), och spelarnas bud skickas som `husbud`. Från 0.187 kommer bara ägaren in i sitt hus (dörrar med `las`, kollas i `PL.last`), vad man äger skickas som `husag`, och bilrutan räknas fram i `plats` (egen plats: `D.bilruta`).
- `stensjo.js` – Stensjöpärlan (från 0.188): husen, gården och häcken mot parkeringen. Husdelarna står i `HUS`, alla byggs av `langa`.
- `stensjostrand.js` – stranden vid Stensjöpärlan (från 0.194): stigarna, kajen, båtbryggorna, boden, stenarna, träden och buskarna. Bryggornas linjer (`NORR`, `SODER`) och båtplatserna (`BATPLATS`) används även av `batar.js` och `hamnen.js`. De två höga husen står i `HOGA` i `stensjo.js`.
- `stensjogarage.js` – garagen, parkeringen och grönskan utanför Stensjöpärlan (från 0.199). `rensa(D)` tar bort det kartan hade där. Parkeringsrutorna ritas med `K.area` och inte i `D.paint`, eftersom `parkerade.js` annars ställer bilar där. `D.utanLykta` och `D.cycles[i].egen` används av `world.js`.
- `sjogang.js` – vågorna (från 0.203). `KVSJO.hojd` ger vattenytans höjd där man frågar, vädret styr hur höga vågorna är, och `S.svall` är svallet efter båtar (räknas lokalt hos varje spelare). Nya båtar ska läsa höjden härifrån. Från 0.204 har körda båtar egen tyngd: `S.hopp` låter dem lätta från vågorna och ropar på `S.landa` när de slår i. Spelarens läge ligger i `P.bathopp` (`P.hopp` är hoppdrickan i `klubb.js`). Från 0.206 bär sanden båtarna: `S.grund` lyfter skrovet efter `STRAND.mark`, och `landStopp` i `game.js` säger var det ändå tar stopp. En ny kaj eller ramp läggs till i `STRAND.fast`.
- `arenden.js`, `arenden-data.js` – vad de som går och cyklar är på väg till (från 0.204): scheman, saker de bär och poser. Vägarna är uträknade i förväg och följer rummets klocka, så flyttas en väg eller ett hus där behöver de räknas om.
- `natur.js` – vattnet, sanden och gräset, `himmelpoly.js` – himlen. `#gammalnatur` i adressen visar det gamla. Bygger på Cozywater och grass-water-shaders (MIT, se `cozywater-LICENSE.txt` och `grass-water-shaders-LICENSE.txt`).
- `icaskog.js`, `icaskog-data.js` – skogen runt Ica. `osmnatur.js`, `osmnatur-data.js` – buskmarker, trädrad, brant och stenblock från OpenStreetMap (ODbL). `#gammalskog` visar det gamla. Platserna är uträknade i förväg: bygger du ett nytt hus eller en väg där, lägg till platsen i `D.noTree`.
- `ollebat.js` – Olles båt vid Stensjöpärlans södra brygga (från 0.194): turen, stoppet vid Maja och Elins brygga, ciggen och dansen. Byggd som `gote.js`: värden skickar `ot` (när båten åkte) och varje spelare `ob` (var på däcket). Den som är ombord har `P.gote` satt till Olles `lok`, så regler för `P.gote` gäller båda båtarna. Olle växlar mellan båten (20 min) och en runda till ICA (`tall` i `life.js`). `ot` är [när båten åkte, `skift`], och `skift` säger när rundan börjar om, så att han alltid är vid båten efter en tur. Replikerna står i `MUTTER`, `ELVIRA` och `REPLIKER`.
- Hemnet är pausat från 0.188: `HEMNET` i `hemhus.js` (false gömmer appen, auktionerna, notiserna och skylten).
- `hemhus.js` – sålda hus man kan gå in i (från 0.184). Nytt hus: en rad i `HEM` (räcker för auktion, lås, ägare, startplats och bilruta). `eget` = en egen byggfunktion, som `nyckelo13`, `nyckelo78` och `strand1b` (efter mäklarens bilder). `garage:true` behövs om kartan har märkt huset som garage. `utan=true` på en tomt i `D.yards` ger ingen häck runt om (`tomter.js`). `oppen=true` på en uppfart i `D.entries` ger en öppning i häcken (`tomter.js`).
- `lagenhet.js` – Vivica Ljung och lägenheterna man kan köpa på Stensjöpärlan (från 0.193): priset, dörrarna, möblerna (nya möbler läggs SIST i `TYP`), hyllan och nätet. Väggarna byggs i `handelser.js`
- `biljard.js` – biljardbordet i lokalen på Stensjöpärlan (från 0.192): bordet, kön, kameran, rutan och pengarna
- `biljardregler.js` – kulornas fysik och reglerna för åtta-boll. Värden i rummet kör bordet, som med blackjack
- `handelser.js` – händelserna på Stensjöpärlan som ibland inträffar, lägenheten som hör till och lokalen mot bron (huset och masten byggs i `stensjo.js`) (från 0.192). Hur ofta de händer står överst. `KVHANDELSER.prov.fon`, `.grip` och `.hem` = `KVHANDELSER.klocka()` startar dem direkt i test.
- `gooner.js` – Isaks uppdrag hos Hampus, "Hjälp en gooner": stegen, filmerna, rummen, telefonen och hårddisken. Replikerna står i `film1`–`film6`. `KVGOONER.prov` är för test, `KVGOONER.prov.nolla()` gör att man kan ta uppdraget igen.
- `missions.js` – alla missions samlas här, först Hampus Nemis (från 0.192). Siffrorna att ändra står överst i filen. `KVCORAL.prov` är för test.
- `perwatz.js` – jobbet Hjälpa Per Watz (från 1.41): Per Watz på Watts gård och elskåpen. Nytt skåp: en rad i `SKAP`, minst 2,8 m från vägkanten. Lönen står i `EKONOMI.watz`.
- `band.js` – bandets spellista på Papa Jun (från 1.17). Ny låt: lägg filen i `ljud/` och en rad i `SONGS`. Bara musik man får använda fritt.
- `gruppen.js` – appen Kvicksundsgruppen (från 0.205): flödet, spelarnas inlägg och bilder, gilla, kommentarer och nätet. Hur ofta NPC:erna skriver står överst. Ett nytt ställe i spelet får någon att skriva med `KVGRUPP.handelse('namn','text')`
- `gruppinlagg.js` – allt NPC:erna skriver i gruppen: `SLUMP` (slumpade inlägg), `HANDELSE` (inlägg när något händer) och svaren på spelarnas inlägg. Nytt inlägg: en rad. Bilderna ligger i `gruppen/` och är tagna i spelet (32 stycken, använd samma bild högst ett par gånger). Skriv inget varje gång bron öppnas, det blir för många. Ledtrådarna till de legendariska fiskarna får aldrig säga rakt ut var de finns. Skriv inte in riktiga personers inlägg
- `konvoj.js` – militärkonvojen på väg 56: körningen (ur rummets klocka), soldaterna, avspärrningarna vid Tumbo och i norr, gripandet och resan till Hällbyanstalten. Tiden mellan konvojerna är `VAR`, straffet `STRAFF`
- `kalender.js` – spelets tid (`speltid`, `veckodag`) och appen Kalender (Kevin 0.213). Ska något visa klockan eller veckodagen i spelet, hämta den därifrån
- `flygshow.js` – flyguppvisningen över Kvicksundsbron (Kevin 0.215). Banan är färdig och beror bara på rummets klocka. När den är bestäms i `kalender.js` (`visning`), och admins inställda klocka ligger i `KVT.skjut`
- `rpg.js` – överraskningen i 0.230 (Oskar). **Avstängd sedan 0.234:** sätt `PAKOPPLAD=true` överst i filen för att få tillbaka den. Skrivs bara som "Suprise" i patch notes. Vad som skickas online står överst i filen.
- `nyfors.js` – uppdraget från tågstationen till Nyfors: perrongen i Kvicksund, Digge som ger det, resan och kartan Nyfors (en egen karta vid x 60, z 8300, som byggs först när man åker dit). Det extra tåget ligger i `tag.js` och syns för alla
- `tagmodell-data.js` – persontågets vagnar, av Michael van Bonn, 3dcity.live (CC BY 4.0, `tagmodell-LICENSE.txt`). Görs av `bygg-tagmodell.py`, där färgerna står i `FARG`
- `tagfilm.js` – filmscenen på tåget med Digge. Allt räknas ur tiden, så `KVTAGFILM.vid(20)` visar sekund 20. Klippen står i `KLIPP` och replikerna i `REPLIK`
- `parka.js` – svart vinterparka med pälsluva på mannekängen (Digge i filmen på tåget)
- `brak.js` – det som händer i Nyfors: slagsmålet med ungdomarna, frisören som räddar dig och samtalet, bilen med de tre, eldstriden, kompisen som följer med och RP. Trapphuset och lägenheten byggs i `nyfors.js` (`trapphuset`). Körs från `nyfors.js`. Låga saker att hoppa över står i `LAGA` i `nyfors.js`
- `rp.js` – RP i Nyfors: hans jacka och glasögon, affischerna i lägenheten och slutfilmen när han får påsen (STORY COMPLETE). Efter filmen åker man hem till stationen av sig självt. `nyf-*.jpg` – väggar och gräs i Nyfors (Poly Haven, CC0).
- `bunt.js` – ritar smådelar med samma form och yta tillsammans, så att det laggar mindre (Kevin 0.211). `KVBUNT.pa=false` i konsolen stänger av det
- `militar-data.js` – militärfordonens modeller (byggda i Blender)
- `karta.json`, `kx.json` – kartdata (OpenStreetMap)

## Saker man kan ha med sig (hotbaren)
Allt man kan köpa, få eller bära med sig (mat, dricka, Kvicksundsraketen, och framöver till exempel cigaretter) ska finnas i **`SAKER` i `game.js`**, med en rad per sak: namn, ikon, vad man gör med den (Drick, Ät, Rök …) och vad som händer.
Ge saken till spelaren med `giveItem('id')`. Då hamnar den i hotbaren nere i mitten, man använder den med 1–6 (eller klick), och den försvinner när den är förbrukad. Kolla först med `hotFits(['id'])` att det finns plats.
Bygg aldrig en egen påse eller ett eget förråd för en ny sak. Lägg den i `SAKER`.
Kläder man köper (merch i telefonens shop) är inget man förbrukar, så de ligger inte i `SAKER` utan i `MERCH` i `game.js`. Trycket ritas i `PRINTS` i `life.js`. Nya plagg: en rad i båda.

## Patch notes
Vid varje ny version: skriv det nya i rutan Patch notes i index.html (`<aside id="patch">`) och byt versionen i `<span id="patchV">`.
Flytta först förra versionens punkter ner till `<div id="patchOld">`, överst under rubriken "Tidigare versioner", som `<h4>0.XX · Namn</h4><ul>…</ul>`. Då finns alla gamla patch notes kvar, och rutan går att skrolla.
Då ser alla det nya när de startar spelet. 
