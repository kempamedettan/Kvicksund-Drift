# Kvicksund Drift – roadmap

William och Kevins gemensamma roadmap: vad som är gjort, vad som görs nu och vad som kommer sedan.
Spela: https://kempamedettan.github.io/Kvicksund-Drift/kvicksunddrift/

## Fortsätt där den andra slutade

Skriv till din AI: **"Läs kvicksunddrift/ROADMAP.md och kvicksunddrift/LASMIG.md och fortsätt där William slutade"**
(eller "där Kevin slutade"). Så här gör AI:n då:

1. Kör `git pull --rebase`, så att du har det senaste från GitHub.
2. Läs **Läget just nu** nedan. Ta sedan den första omgången som har punkter kvar (`- [ ]`) och gör dem uppifrån och ned.
3. Följ reglerna i LASMIG.md:
   - Ändra bara i `kvicksunddrift/`.
   - Varje uppladdning får en ny version (+0,01), på båda raderna i `index.html`.
   - Skriv patch notes i `index.html`.
   - Börja commit-meddelandet med versionen.
   - Kör `git pull --rebase` innan `git push`.
4. När du är klar:
   - Bocka av punkterna här (`- [x]`).
   - Skriv en rad under **Versioner**.
   - Uppdatera **Läget just nu**, så att nästa person vet var den ska fortsätta.
5. **Vem gjorde sist?** Det står i **Läget just nu** och på sista raden under **Versioner**. Se också `git log`.

### Nya förslag
Har William eller Kevin ett förslag, så skriver AI:n in det **här i filen**:
- **Under den omgång där det passar bäst.** Liknar det något som redan kommer, till exempel race i Omgång 9, hamnar det där.
- **Märk det** *(förslag från William)* eller *(förslag från Kevin)*. Lägg till "inte bestämt" om ni inte har bestämt er.
- **Passar det ingenstans:** lägg det under **Förslag som inte passar någon omgång än** längst ned.
- **Bestäms det att det ska göras:** ta bort "inte bestämt".

### Filen eller tavlan i GitHub Projects?
- **Den här filen är huvudlistan.** Den följer med koden, så båda AI:erna läser och skriver den direkt.
- **Kevins tavla** (github.com/users/kempamedettan/projects/3) är privat. En AI ser den bara med inloggning, så den är en översikt för oss människor.
- **Ändrar du tavlan:** skriv in samma sak här också.

### Så skriver vi roadmapen
- William och Kevin pratar in sina önskemål med taligenkänning (Wispr Flow).
- **Ta med alla detaljer de säger:** exempel, platser, namn, hur något ska kännas och varför. Korta inte ner till en rubrik. Detaljerna är det viktiga, och nästa AI har bara den här filen att gå på.
- Rätta bara uppenbart felhörda ord. Några som brukar bli fel:
  - "Backa Stigen" = Backastigen
  - "Gåsholmen" = Gösholmen
  - "Båtsam" = Båt-Sam
  - "Blåbärsvägen" = Blåsenbergsvägen
  - "kempa" = Kevin
  - "Vass gård" = Watts gård
  - "Rasonsvägen" = Rasholmsvägen
- Är något oklart: skriv vad som sades och att det är oklart, i stället för att gissa.

## Läget just nu (uppdatera vid varje version)

**Senaste version och nästa steg**
- **Senaste version:** 0.283 (Isak): uppdraget "Hjälp en gooner" hos Hampus (`gooner.js`). Innan dess: 0.282 (Oskar): slagen når fram (`punch` i `life.js`, `NAVE` och steget i `punchClick` i `game.js`). Innan dess: 0.281 (Oskar): Piren, vita huset, garagen, staketen och allt annat runt ICA-bron har fått riktiga ytor och modeller i Grafik Hög (`piren.js`, `bygg-piren.py`). Innan dess: 0.280 (Oskar): Mission. Innan dess: 0.279 (Oskar): resten av folket är mannekänger i Grafik Hög (`KVmanna` och `KVmassa` i `life.js`), och huvudet hålls stilla när man springer. Innan dess: 0.278 (William): häckar och staket har öppningar vid alla uppfarter (`nyckelhus.js`, `tomter.js`). Innan dess: 0.277 (William): husen på Nyckelön och i södra Kvicksund som ingen hade byggt om är gjorda efter flygbild och Street View (`nyckelhus.js`), och tio nya vanliga bilar kör i trafiken och står på uppfarterna (`vardagsbilar.js`). Innan dess: 0.276 (Oskar): folket på kartan är mannekänger (`folkM` i `m2m.js`), slagen låser inte på mål och håret skakar inte. Innan dess: 0.275 (William): Tre nya taxiuppdrag och en mycket större explosion på macken. Innan dess: 0.274 (William): Sex nya taxiuppdrag, ett nytt stall och fler hus som liknar verkligheten. Innan dess: 0.273 (Oskar): mannekängens nya ansikte (`ansikte.js`), lugnare axlar och dubbel stamina. Innan dess: 0.272 (William): senaste Innan dess: 0.271 (William): senaste Innan dess: 0.270 (William): senaste Innan dess: 0.269 (William): alla vapen är låsta tills vidare (`VAPENLAS` överst i vapen.js), det finns en kill-lista uppe till vänster, och på ICA tar man obetalda varor i inventoryt och betalar hos Jocke. Knappen "Följ en spelare" är borta. Innan dess: 0.268 (Oskar): mannekängen är 10 % mindre (`MINDRE` i `life.js`). Innan dess: 0.267 (Oskar): ICA Bron ombyggt utifrån i Grafik Hög (`icabron.js`), efter foto. Innan dess: 0.266 (William): skarven mellan kartdelarna är lagad och höjderna är gjorda en gång till. Innan dess: 0.265 (William): riktiga hus längs hela Rasholmsvägen och Tims hus. Innan dess: 0.264 (Oskar): ny sparkrörelse (`spark` i `life.js`), mannekängen gungar mindre och håller saker i rätt hand (`ihanden` i `m2m.js`). Innan dess: 0.263 (William): fest hemma hos William, fem fiskar i varje vatten och en fiskekarta. Innan dess: 0.262 (Oskar): löv på marken, buskar och häckar med löv på hela kartan i Grafik Hög, och nya träd längre bort. Innan dess: 0.261 (Oskar): Google-konto som sparar framstegen i Firebase (`GOOGLE-KONTO.md`), och Gör din gubbe vid första inloggningen. Innan dess: 0.260 (William): taxin får nytt jobb direkt (`nastaTaxi` i `jobb.js`), polisen kommer mer sällan (`BROTT` och `STEG` i `snut.js`) och roadmappen är städad. Innan dess: 0.259 (Oskar): de nya träden på hela kartan när Grafik står på Hög. Innan dess: 0.258 (Oskar): nya gräset och asfalten från Stensjöpärlan på hela kartan, och knappen Grafik Hög/Låg på startsidan. Innan dess: 0.257 (Oskar): knappen Bygg vapen är borta från startsidan, man bygger bara hos smeden. Innan dess: 0.256 (William): senaste Innan dess: 0.255 (William): senaste Innan dess: 0.254 (William): barn på Tegelvikens skolgård och grusplanen, en ny lekplats längst norrut på Gäddvägen, fotboll vid KSK, vindsurfare på Mälaren och passagerarplan på himlen. Innan dess: 0.253 (William): tennis på padelbanan, basket vid Tegelvikens skola och golf mot kompisar, med inbjudningar och ställning mot varje person. Man kan byta personlig bil hos Micke. Innan dess: 0.252 (William): Polisjakt med en till tre stjärnor, dödsskärm, vårdcentral och sedlar som ligger kvar på marken. Innan dess: 0.251 (Oskar): rullning och ny duckning på mannekängen (`KVMANNE.rulla` och `KVMANNE.duck` i `m2m.js`, `rulla()` i `game.js`, `rl` i nätet), Ctrl duckar i helskärm med låsta tangenter, och en fråga innan Ctrl+W stänger sidan (`game.js`). Innan dess: 0.250 (Oskar): bygg egna vapen i vapensmedjan (`vapensmedja.js`), från startsidan eller hos smeden hemma hos Tommen (de vanliga vapnen säljs kvar i Markus garage, och Tommens dörr är alltid öppen). Fyra stommar (gevär, raketkastare, pulskanon, strålkanon) med delar efter Loadout, skjutbana, ritningar och tre egna platser. Delar och siffror i `vapenbygge.js`, modeller i `vapenmodell.js`, allt som flyger i `vapenskott.js`. Raketerna spränger bilar bara om `PAKOPPLAD` i `rpg.js` slås på. Rättat: en tagen bil har sin egen skada (`P.loan.dmg`), så den egna bilens skada följer inte med. Innan dess: 0.249 (Oskar): testområde bakom gul tejp på Stensjöpärlan (`testband.js`): asfalt med struktur, grus och mjuka skuggor (`mark.js`), träd med löv och barr (`lov.js`) och stammar med bark (`stam.js`), fem hus med tegel och takpannor (`fasad.js`), höstlöv, rök och ljud (`mys.js`) och större grästuvor (`grastuva.js`). Innan dess: 0.248 (Oskar): man sparkar när man står bredvid något, och cyklister sparkas av cykeln (`sparkLage` i `game.js`, `spark` i `life.js` och `world.js`). Slår man någon bakifrån faller hen framåt utan att vända sig om (`hurt`, `emote` 18 och `bakifran` i `life.js`). Innan dess: 0.246 (Oskar): kameran står still när man slår (`las` i `vapen.js`) och prov med mjuka, mer detaljerade vägar förbi nr 27 på Södra Kvicksundsvägen (`vagar.js`). Innan dess: 0.245 (Oskar): stora stenen, lekgrejerna och basketplanen på Tegelvikens skolgård (`tegelgarden.js`), utan barn och basketspel. Innan dess: 0.244 (Oskar): Tegelvikens skola och panncentralen efter gatubilder (`tegelvikenskola.js`). Innan dess: 0.243 (Oskar): 37 hus och garage på Gäddvägen, Sundbyviksvägen och Ringvägen i Tegelviken efter gatubilder (`tegelvikenhus.js`). Innan dess: 0.242 (Oskar): ducka med Z (`KVduck` i `life.js`, `P.duck` i `game.js`, `du` i nätet) och mannekängen går att anpassa som den vanliga gubben och rör sig bättre (`m2m.js`). Innan dess: 0.241 (Oskar): fyra hus och tre garage till på Södra Kvicksundsvägen efter gatubilder (`sodravillor.js`). Innan dess: 0.240 (William): Vapen, en vapenhandlare och pengar man tappar när man dör. Innan dess: 0.239 (William): Navet och Azitas är riktiga rum med dörrar, ställ och frisörstolar. Innan dess: 0.238 (William): senaste Innan dess: 0.237 (Oskar): riktiga höjder från Lantmäteriet (`sodrahojd.js`) och husen på Södra Kvicksundsvägen byggda i Blender (`sodravillor.js`), större grusbacke till garagelängan, figuren Mannekängen (`m2m.js`). RPG:n är avstängd tills vidare (`PAKOPPLAD` i `rpg.js`). Innan dess: 0.236 (William): alla båtar vid Båt-Sam är riktiga släp, vattenskidåkare och badringar på sjön, och passagerare följer med bilen. Innan dess: 0.235 (William): krockfysiken, bensinmacken och trafikköerna. Innan dess: 0.234 (William): Kvickan Customs, bilen rullar in av sig själv, spelet minns var man var (`verkNos`, `minnsPlats`, `tillSist` i `game.js`). Innan dess: 0.233 (William): enklare skärm utan inställningar, hjälpknapp, dygn och broöppning efter riktiga klockan. Innan dess: 0.232 (Oskar): garagelängan vid vattnet (`garagelangan.js`) och Odd Jenny's efter gatubilder. Innan dess: 0.231 (William): street racing med tio race, stjärnor och racinglevel Innan dess: 0.230 (Oskar): Suprise (`rpg.js`). Innan dess: 0.229 (William): Bilsalongen, en bilhandlare där man köper sina bilar Innan dess: 0.228 (William): nya taxiuppdrag, samma ordning för alla och egen bil redo vid stationen Innan dess: 0.227 (William): grabbarnas utseenden och nya klubbhuset på KSK Innan dess: 0.226 (William): ett hopp vid Stensjöpärlan, så att man kan hoppa över sundet från båda håll. Innan dess: 0.225 (William): mer trafik på vägarna och på vattnet, mopedgäng som stegrar och förare som flyger av när man kör på dem. Innan dess: 0.224 (William): tågen går efter klockan, med nytt persontåg, långt godståg och bommar vid alla plankorsningar. Innan dess: 0.223 (William): inga fartböter och ingen tp, Micke kommer direkt, sandkanterna går att köra på och militärkonvojen är sällsynt. Innan dess: 0.222 (William): alla tillval köps i en ny verkstad i garaget, med inrullning, menyer, motorsteg, nio nya fälgar och tutor. Innan dess: 0.221 (William): alla bilar utom Sund 56 köps eller låses upp, racinglevel, och den personliga bilen står på ICA-parkeringen när man börjar. Innan dess: 0.220 (William): Tolv båtar på släp som går att sjösätta vid alla stränder, och en ny baksida hos Båt-Sam Innan dess: 0.219 (William): blommor i gräset, tätare gräs, små vilda buskar längs vägarna och fler parkerade bilar vid Stensjöpärlan. Innan dess: 0.218 (William): skyltar, vägpinnar, brevlådor och soptunnor går sönder, stenar och buskar har rätt krock, och hjul, ratt och armar svänger synligt för alla. Innan dess: 0.217 (Oskar): ny himmel med kantiga moln ända bort till horisonten (`himmelpoly.js`). Innan dess: 0.216 (Kevin): planen i flyguppvisningen flyger mer än dubbelt så fort och gör fler manövrar. Innan dess: 0.215 (Kevin): flyguppvisning med sju plan över Kvicksundsbron varannan fredag klockan 12 (`flygshow.js`), klickbara dagar i kalendern och admin ställer dag och klockslag för alla. Innan dess: 0.214 (Kevin): Kalendern visar bara veckodagen och ligger på första sidan, Tim finns i Kontakter. Innan dess: 0.213 (Kevin): appen Kalender och spelets egen tid och veckodag i telefonen (`kalender.js`). Innan dess: 0.212 (Kevin): dygn 20+10 är standard och cyklarna vid ICA står vid väggen. Innan dess: 0.211 (Kevin): mindre lagg (`bunt.js`, `kort` i `world.js`) och resan till anstalten går inte att hoppa över. Innan dess: 0.210 (Kevin): soldater i militärbilarna och dörrar som öppnas (`laget`, `besattning` i `konvoj.js`). Innan dess: 0.209 (Kevin): NPC-bilarna väjer för varandra och för bussen (`vajning` i `drive.js`). Innan dess: 0.208 (Kevin): militärkonvojen på väg 56 (`konvoj.js`, `militar-data.js`), var 10:e minut (`VAR`), straffet är 5 minuter (`STRAFF`). Innan dess: 0.207 (Filip): Fyren på Kattskär har fått låg musik i samtalen, `U` läser igen det som sagts och `J`/`I` öppnar journalen överallt i rummen (`fyrrum.js`). Rättat en spak som var svår att ta tag i. Innan dess: 0.206 (Oskar): båtar kan köra upp på land och fastna (`STRAND.mark` och `utat` i `strand.js`, `S.grund` i `sjogang.js`, `loss` i `batar.js`, `landStopp` i `game.js`). Innan dess: 0.205 (William): appen Kvicksundsgruppen (`gruppen.js`, allt NPC:erna skriver i `gruppinlagg.js`, bilderna i `gruppen/`). Innan dess: 0.204 (Oskar): båtarna har egen tyngd och lättar från vågorna (`S.hopp` i `sjogang.js`), alla som går och cyklar har ett ärende (`arenden.js`) och laserkontrollerna är ovanligare (`CHANS` i `boter.js`). Innan dess: 0.203 (Oskar): vågor som styrs av vädret och svall efter båtar (`sjogang.js`), nytt vatten, sand och gräs (`natur.js`), kantig himmel (`himmelpoly.js`), skogen runt Ica (`icaskog.js`) och buskmarker, trädrad och stenar från OpenStreetMap (`osmnatur.js`). Innan dess: 0.202 (Filip): en ny berättelse, Fyren på Kattskär (`fyr*.js`), för den som har klarat Tolv över tre. Rummen och minnena är egna små världar med egen bild och hämtas först när man öppnar en dörr. Läs inte filerna om du vill uppleva den själv. Belöningen är tillfällig och står överst i `fyr.js` (`BELONING`). Innan dess: 0.201 (Filip): mysteriet har två nya steg, tydligare ledtrådar med tips och karta (`JOBB.gps`), musik som räknas fram i `sixtenmusik.js`, väder och ansiktsuttryck i filmscenerna (`sixtenfilm.js`). Läs inte filerna om du vill lösa det själv. Innan dess: 0.200 (Filip): mysteriet är ombyggt till fem kapitel med filmscener, pussel och nya platser i skogen (`sixten.js`, `sixtenbas.js`, `sixtenfilm.js`, `sixtenmanus.js`, `sixtenplatser.js`, `sixtenpussel.js`). Läs inte filerna om du vill lösa det själv. Filmkameran ligger i `KVSIXTEN.kamera` (`world.js`). Den osynliga åsen i vattnet utanför räcket vid Piren är borta (`strand.js`). Innan dess: 0.199 (Oskar): garagen, parkeringen och träden utanför Stensjöpärlan är byggda efter Street View och flygbilden (`stensjogarage.js`). Innan dess: 0.198 (Kevin): Micke levererar bilen på en Mälaren XL (`mekaniker.js`, `mxRita` i `world.js`, skickas som `mx`). Innan dess: 0.197 (Filip): ett mysterium i flera steg med ett achievement, i `sixten.js`. Läs inte filen om du vill lösa det själv. Innan dess: 0.196 (Kevin): man kan titta nästan rakt upp i första och tredje person (`UPP` i `game.js`, `uppLut`, `uppVrid` och `lagom` i `world.js`). Innan dess: 0.195 (Kevin): Kvicksunds Bilskrot i hallen vid Heidelberg: man kör in fordon på Mälaren XL eller direkt och skrotar dem i pressen (`skrot.js`). Fiskopedia uppdateras direkt när man fångar något, och man kan fiska med telefonen uppe. Berglunds lastbilar kör inte på Tumbovägen längre, så att de inte köar vid ICA. Innan dess: 0.194 (Oskar): Stensjöpärlan har fått en makeover efter tre foton och flygbilden (`stensjostrand.js`), och Olle tar med en på båttur (`ollebat.js`). Innan dess: 0.193 (Kevin): jämnare spel (färre ritanrop, inget letande i hela världen varje bild), laddningen mer än dubbelt så snabb, och kameran snurrar bara med vänsterklick när telefonen är uppe. Innan dess: 0.192 (Oskar): nya missions. Innan dess: 0.191 (Filip): hårdare smällar i varvstoppet, och ljudfilerna hämtas med versionen i adressen. Höj `LJUDV` i `v12.js` när en ljudfil ändras. Innan dess: 0.190 (Filip): varvstopp med smällar i Tjuren och Horisont GT vid W + S och när man sladdar (`Varvstopp` i `v12-ljud.js` och `rb26-ljud.js`, startas med `stopp` i `v12.js`). Innan dess: 0.189 (Filip): ny bil, Horisont GT (nummer 11, 800 kr): `horisont.js` byggs av `bygg-horisont.py`, motorljudet är `rb26-ljud.js` och `finbil.js` ger mjuka ytor och speglingar (`finbil(T,kaross)` går att använda på fler bilar). `v12.js` klarar nu flera motorljud (`v12` i `ENGINES`). Innan dess: 0.185 (William): ett för kort kast når ändå fram till vattnet. Innan dess: 0.183 (Kevin): man har bara en personlig bil ute, bilen behåller alltid sin egen design, och musen snurrar kameran när telefonen är uppe. Innan dess: 0.182 (William): M-kartan är vektorer med djup zoom, legend och diskret kant, varje level ger 1 HP och 1 stamina, achievements syns för alla, Götes båt följer fiskereglerna och fisket har ett regelverk (`FISKEREGLER.md`). Innan dess: 0.181 (William): taxiuppdragen har händelser som alla ser, Olles åkeri står på marken med sex släp och en whiteboard, lastbilsuppdragen kommer i samma ordning för alla, Tab visar hur långt alla har kommit och den gröna texten är borta. Innan dess: 0.180 (William): Stora Fiskeuppdateringen 2.0: Fiskopedia, tio nya fiskar i olika vatten, nytt fiskespel i retrostil, alla båtar går att ta med plats för sex, och fisket är nollställt. Innan dess: 0.179 (Oskar): fartboten är 50 kr, 20 kr tillägg per minut (max 70), påminnelser och mail från Kronofogden i Mailkorgen, hjullåset borttaget (`boter.js`). Kronofogden beslagtar inget än, det finns inga tillgångar att ta. Innan dess: 0.178 (Kevin): Berglunds lastbil fix: trafiken ritas mjukt mellan uträkningarna (`displayTraffic` i `world.js`). Innan dess: 0.177 (Oskar): fartböter i `boter.js`: poliser vid vägen, böter även i fartkameran, appen Mailkorg i telefonen, ränta, Kronofogden och hjullås (sparas i `kvd.mail`). Innan dess: 0.176 (Filip): Götes fiskebåt vid bryggan på Gösholmen (`gote.js`, siffrorna står överst): 50 kr, fem minuter, fyra platser, och finare fisk plus lax ute på sjön (`KVGOTE.fiskar` i `fiske.js`). Alla lägen räknas ur en avgångstid som värden delar (`gt` i `world.js`). Innan dess: 0.175 (William): Ramsjö gård (`ramsjo.js`): hela gården efter satellitbilder. `mark(D)` planar ut gårdsplanen. Innan dess: 0.174 (Kevin): åkeriets tre dragbilar från Blender med inredning (`olles.js`, ritas av `dragbil` i `tjanstebilar.js`), förstapersonsvy i dem (`oga`, `inne`, `lanOga` i `world.js`) och fungerande lampor (`ljus`, `stral`, `KVT.sitt`, `bs` i nätet). Innan dess: 0.172 (Gilliniels): Rullande burnout. Innan dess: 0.171 (Gilliniels): Burnout med W + S. Innan dess: 0.170 (William): vägen över järnvägen vid Väsbyvägen i ett jämnt plan (`bro.js`: `D.bank` höjer marken, `D.bro` ger vägens höjd) och gatan vid taxistationen (`gata` i `tjansteplatser.js`). Innan dess: 0.169 (William): taxistationen, Olles åkeri, tre taxibilar och tre dragbilar med levels (`tjanstebilar.js`, `tjansteplatser.js`, `KVTJANST`), 15 lastbilsuppdrag med lämna och återvända (`jobb.js`). Taxiuppdragen är borttagna tills William skickar de 30 nya; de gamla femton finns i git-historiken före 0.169. Innan dess: 0.168 (Gilliniels): Båtsam Bootylift 2.0. Innan dess: 0.167 (Isak): RB1 är en lackering i stället för klistermärke (`livery.js`: mönstret i `monster`, loggan på dörrarna i `PLATSER`), väljs bland färgerna i `garage.js` och låses upp av `isakDans` i `game.js`. Klistermärkena är borttagna. Innan dess: 0.166 (Kevin): trafikens bilar från Blender (`npcbilar.js`, ritas av `kaross` och `bhjul` i `trafikbilar.js`). Innan dess: 0.165 (Filip): världen går vidare medan man sitter i casinot eller på Azitas (`update` i `game.js`), och blackjackbordets fasta delar är ihopslagna (`smalt` i `bjbord.js`). Innan dess: 0.164 (Gilliniels): Båtsam Booty Lift, gångporten under riksväg 56, OKQ8 och Båt-Sams butik. Innan dess: 0.163 (William): garaget i ICAs baksida (`icagarage.js`: rummet, portarna, Micke och kameran, `KVGAR` och `KVICAGAR`). Det gamla garaget vid gymmet är borttaget. Innan dess: 0.162 (William): fordon: krockar mellan alla stillastående bilar och trafiken (`krocka` och `knuffTick` i `drive.js`, `KVstillbilar`, `leftTick` och `KVparkNet` i `game.js`, skickas som `pk`), lånade fordon släpps när man kliver ur (`slappLanat`, `hittaMin`, `minPlats`), `fastnat` i stället för R, egen förare i NPC-bilar (`folkIBil` i `world.js`), målade fiskar (`fiskbild.js`). Kevins 0.161 är återställd efter att den skrevs över, och `BERG` har numret 4997 (4998 är polisbilen). Innan dess: 0.161 (Filip): motorljudet följer fordonet man sitter i (`KVmotor` i `game.js`, används också av `engine` i `world.js`), lämnade bilar får rätt modell hos de andra och `tillEgen` ger tillbaka ens egen bil när man blir av med en man tagit. Innan dess: 0.160 (William): fisket (`fiske.js`: spön, beten, arter, fiskbaren, inventoryt med I), Lindströms fiske och småbåtshamnen med fiskegänget (`hamnen.js`), tydligare achievements-app (`KVACH` i `game.js`) och större mobil där hemknappen inte stänger (`world.js`). **Hela ekonomin är tillfällig, se LASMIG.md.** Innan dess: 0.159 (Kevin): ny länsbuss från Blender (`buss.js`, `busRig` i `world.js`) med vanligt NPC-folk ombord (`KVbussfolk` i `life.js`). Startrutorna på ICA är reserverade (`ICA.start`), och på natten åker de parkerade bilarna hem och trafiken glesnar (`KVTR.natt` i `game.js`, skickas som `ib` i världsläget). SL-appen är borttagen. Innan dess: 0.158 (Filip): blackjackbord för sex i casinot (`bjregler.js`: reglerna, `bjbord.js`: bordet, dealern, kameran och kassan, `KVBJ`). Värden kör bordet och skickar läget i `worldState` (`bj`), de andra skickar sina val med `KVM.x` (`bj`). Innan dess: 0.157 (William): hela strandkanter runt kartan, vada och simma. Innan dess: 0.156 (Kevin): synkgenomgång. Fotgängare och cyklister följer rummets klocka (`ikapp` och händelsen `folk` i `life.js`), bucklor (`dm`, `skador`), simning (`sw`), buss (`bu`), plask (`sp`) och krympt (`kr`) i `myState` i `world.js`, andras motorljud för gokart, moppe och V12. Taxikunderna (`tx`) och Micke (`mk`, `lage`/`visa` i `mekaniker.js`) syns för alla. Innan dess: 0.155 (William): Rättat att man inte kunde gå när man började till fots. Innan dess: 0.154 (William): Man börjar till fots, garaget är ett riktigt hus och Micke kör fram bilen. Innan dess: 0.153 (William): Femton taxikörningar och taxibilar bakom ICA. Innan dess: 0.152 (Kevin): Mälaren XL är en bärgningsbil (`BARGARE` i `kevin-bilar.js`, flaket i `flakTick` i `game.js`, ritas och synkas via `bl` i `KVM` i `world.js`), dekaler till Pilen RS (`dekor.js`), fler tillval i `KVKIT`, bläddring i telefonen och fordon utan snö. Innan dess: 0.151 (Oskar): FPS update, och 0.151 (William): NPC:er som åker till Papa Jun och fler människor ute. Innan dess: 0.150 (William): folk som sitter och äter, Tommen har pratbubbla. Innan dess: 0.149 (William): parkerade bilar som går att köra. Innan dess: 0.148 (William): nya modeller på alla NPC-fordon och cyklar som går att sno. Innan dess: 0.147 (William): fler ungdomsgäng, rånare på elsparkcykel och vägregler för fordonen. Innan dess: 0.146 (William): krockar med riktig fysik och hustak man kan landa på. Innan dess: 0.145 (William): ragdoll (`ragdoll.js`, `startRag`, `ragTick`, `runOver` och `throwOff` i `game.js`, `throwBody` i `life.js`) och att hoppa ur i luften (`bail`, `coastTick`). Innan dess: 0.144 (William): versionsnumren heter 0.1xx, Williams nya lista ligger under **Williams lista från 1.43**, och köpta bilar sparas i `kvd.kopta` i stället för `kvd.bilar` (`garage.js`). Innan dess: 0.143 (Kevin): husen på Eskilstuna Track & Resort går att gå in i (`resorthus.js`: `resorthus`, våningarna i `VAN` och skärmarna i `skarmar`), speedwaybanan (`speedway.js`: `STOR`, `LITEN` och `jord`) och fem körbara gokartar (`kind:4` i `RIDES` i `platser.js`, modellen `kart` i `life.js`, farten i `ride` och ljudet `KARTMOTOR` i `game.js`). Innan dess: 1.42 (Filip): ny bil, Tjuren V12 (bil 9), som köps för 1000 kr i garaget (`PRIS` i `garage.js`, köpta bilar sparas i `kvd.bilar`). Karossen ligger i `tjuren.js` och byggs av `bygg-tjuren.py`, dörren öppnas uppåt (`tjurSwing` i `world.js`). Egen ljudmotor i `v12-ljud.js` (AudioWorklet), styrd av `v12.js` från `audio` i `game.js`. Andras Tjuren låter genom raden i `ENGINES`. En motor kan ha egna utväxlingar (`G` i `ENGINES`). Innan dess: 1.41 (Andersson): polisjobbet Carlsburgs högra hand (`polis.js`, bilen i `polisbil.js`, trafikbil nummer 4998, online som `po` och meddelandet `polis`), jobbet Hjälpa Per Watz (`perwatz.js`, online som `wz`), taxikundernas humör (`HUMOR` i `jobb.js`) och ingen teleportering under ett jobb (`jobbSparr` i `game.js`). Innan dess: 1.40 (Kevin): Eskilstuna Track & Resort efter flygbilden med bilar som kör varv (`racebana.js`: `BANA`, `resort` och `KVNPC`), tv:n vid bandet (`junBand` i `platser.js`), ICA-lackerna (`ICARED` i `world.js`, låses upp av `icaKopt` i `game.js` och antalet leveranser i `jobb.js`) och högre fps (`lagen`, `flush` med rutor, `STRALAR` och `nyBil` i `world.js`). Lägg inte till lampor under spelets gång, då fryser det. Innan dess: 1.39 (Andersson): jobbsystemet i `jobb.js` med lastbilen (flyttad från `game.js`), paketbud på ICA, taxi med prisförhandling och appen Jobb. Lönerna står i `EKONOMI`. Innan dess: 1.38 (Isak): klistermärken på bilarna (`klister.js`: `MARKEN` och `PLATSER`, bilderna i `marken/`, valen `mhuv`, `mdorr`, `mtak`, `mbak` i `KVKIT` i `world.js`), RB1 låses upp av `isakDans` i `game.js`. Innan dess: 1.37 (Kevin): Gröndals motorområde efter flygbilden (`grondal.js`: MK Eskils bana, timmerupplaget, ställplatserna och grusplanerna) och den hemliga husbilen (`HUSBIL` i `game.js`, `husbilRig` i `world.js`, en trafikbil med eget nummer som bara finns en gång). Innan dess: 1.36 (Andersson), Female version: kvinnlig och manlig på Azitas med egna figurer (`FIGUR` i `life.js` och `karaktar.js`), smink, örhängen och sju nya frisyrer (`HAIRKON` i `game.js` styr vilka som visas först). `ou[6]` har fyra fält till, gamla koder med fem fält gäller fortfarande. Innan dess: 1.35 (Isak): sträckan Kvicksund–Gröndal. Kyrkan, Tumbo Möbler, Släpcenter, Tumbo Husvagnar, anstalten och allt längs vägen ligger i `tumbo.js`, husen i `tumbohus.js` (ritas av `byggHus` i `sodrahus.js`). Platserna ritas bara på nära håll (`zon` i `platser.js`). Innan dess: 1.34 (Kevin): någon tar över när värdens flik kraschar (`vakt` och `borta` i `makeGuest` i `world.js`). Innan dess: 1.33 (Andersson): karaktären på Azitas: längd, vikt, axlar, skägg och hudfärg, stats, stil och achievements i flikar (`karaktar.js`), femton frisyrer (`hairOn`) och kroppen (`bodyOn`, `TORSO` i `life.js`, `kvd.kropp`, online som `ou[6]`). Innan dess: 1.32 (Kevin): poängtavlan visar vem som är lobbyns admin (`ad` i `KVM.board` i `world.js`, ritas i `boardDraw` i `game.js`). Innan dess: 1.31 (Isak): insidan av ICA Nära Bron efter den riktiga butiken (`ica` i `platser.js`, köpzonerna i `PL.ica`, gubbarnas vägar i `KVTR` i `game.js` och Olle i `life.js`) och energidryck (`energi` i `SAKER`). Innan dess: 1.30 (Kevin): FaceTime i telefonen och selfie när man kör (`selfieVem`/`selfieRita` och `faceFrame` i `world.js`; samtalstypen skickas som texten "video" i meddelandet `call`). Innan dess: 1.29 (Isak): ICA Nära Bron utifrån, parkeringen, avfarten från 56:an och busshållplatsen efter Street View (`icaUte` i `platser.js`, insidan av butiken är spegelvänd i `ica`, trafikens väg in och ut är `in`/`out` i `KVTR` i `game.js`). Innan dess: 1.28 (Andersson): alla i rummet kan ändra vädret (`onX` och meddelandet 'vader' i `vader.js`, värden byter och skickar det med världen). Innan dess: 1.27 (Andersson): ny himmel i en GLSL-shader efter threejs-water-free (`himmel.js`), reserven utan grafikkort kraschar inte på brotornets skärmar (`prepare` i `soft.js`), tiden i loopen går inte baklänges så att vädret inte skenar (`loop` i `game.js`), mätaren `#fps`/`#utanhimmel`/`#pr1` (`world.js`). Innan dess: 1.26 (Isak): skjulets symbol är borta från kartan (`POIS` i `game.js`). Innan dess: 1.25 (Kevin): achievementet Parkbänkshoppet går att klara (`achTick`, `benchJump` i `game.js`). Innan dess: 1.24 (Kevin): inga dubbletter av bilar (`KVkicked`, `claim`/`upptagen`, `ingenKopia` i `game.js`). Innan dess: 1.23 (Kevin): neonljuset lyser bara på natten (`KVKIT.natt` i `world.js`). Innan dess: 1.22 (Kevin): nytt garage i två steg med egen ruta för bilen (`garageCam`, `garageRender` i `world.js`, `P.gar` i `garage.js`). Nya modeller från Blender: Viken (`build_viken_ny.py`), Gnistan (`build_gnistan_ny.py`) och lastbilen (`build_lastbil_ny.py`). Många nya tillval (`KVKIT`: nya sorter läggs alltid sist i `SORTS`, och `SORTS` måste ha lika många val som bilen med flest). Lastbilens last och släp designas i garaget (`KVKIT.slap`, skickas i `tk`). Camber på hjulen (`KVKIT.camber`). Breda skärmar på Pilen RS, hjulen flyttas ut (`hjulX`). Innan dess: 1.21 (Kevin): ny kaross på Pilen RS (`PILEN` i `kevin-bilar.js`, byggd av `blender/build_pilen_ny.py`), Kevins namn på hans versioner i patch notes. Innan dess: 1.20 (Kevin): Sund WR (bil 6) är en rallybil från Blender (`SUNDWR` i `kevin-bilar.js`, `wrBody` i `world.js`), med tillval (`KVKIT`, sparas i `kvd.tillval.wr`), 178 km/h och bäst i terräng. Innan dess: 1.19 (Kevin): temamelodin är av från början och slås på i telefonens Inställningar (`KVtema`, sparas i `kvd.tema`). Innan dess: 1.18 (Kevin): genomskinliga rutor på Pilen RS och Sidvind GT (`glassy` i `world.js`). Innan dess: 1.17 (Kevin): emote-menyn (X) pausar inte spelet, ny bil för 20 kr i Garage när ens egen blivit snodd (`P.lost`, `askCar`/`newCar` i `game.js`), bandets spellista (`band.js`), ny Coral Ivory-lackering (ritas på karossen, `coralTxt` i `world.js`), nya avgasrör och tomgångsrök på Pilen RS (`idleSmoke`). Innan dess: 1.16 (Kevin): fyra delade släp bakom ICA (`KVSLAP` i `world.js`, `tl` i `myState`), andras bilar följer marken (`ground`/`tilt`), tagna trafikbilar syns för andra (`ln`), kartan når Stora Ekeby (`KX.drive`), ny kupé och dörr i Viken, levelmätare (`#lvl`) och Tab. Innan dess: 1.15 (Kevin): Viken 4×4 som pickup från Blender (`VIKEN` i `kevin-bilar.js`, `vikenBody` och `VK_CAB` i `world.js`), inställningsapp (`drawSet`), privata bilder per flik (`telNr`), selfie med egen kamera (`selfieCam`) och samma väder för alla (`KVVADER.pack`/`unpack`, `va` i `worldState`). Innan dess: 1.14 (Isak): husen i södra Kvicksund efter verkligheten (`sodrahus.js`). Innan dess: 1.13 (Isak): röda brotornet som i verkligheten, med kontrollrum och kameraskärmar (`brotorn.js`), och gångvägen över bron går att gå på. Innan dess: 1.12 (Kevin): det gamla syntade motorljudet igen. De inspelade motorljuden från 1.11 är borttagna ur `game.js` (Kevin tyckte att de lät dåligt), och filerna `ljud/sund56-motor.wav` och `ljud/pilen-motor.wav` används inte. Innan dess: 1.11 (Kevin): väder (`vader.js`, `KVVADER`, Väder-appen i telefonen, grepp i `drive.js`), telefonen (bilder sparas i `kvd.foton`, selfie, bakgrund, bilder och profilbilder i chatten i bitar (`sendPic`/`gotPic`), status (`stat`), röst i samtal över PeerJS (`micOn`/`voiceCall`)), riktiga motorljud och bandets låt (`ljud/`, `sound.smp`, `band.src` i `game.js`), Pilens skärmar och takluftintag (`skarm`, `tak` i `KVKIT`), bakrutor (`rearGlass`), lastbilens hytt, släpets hitbox, varierade lastbilsjobb med ljuspelare (`jobPick`, `KVJOBMARK`), bussarna på 56 (enkelriktat i `KVNAV`), cykelbanan över bron och tunneln (`D.tun`, `nearest`). Se *Omgång: Kevins lista från 1.11*. Innan dess: 1.09 (Isak): Tumbo-easteregg (`klubb.js`). Innan dess: 1.08 (William): häckar och staket längs tomterna (`tomter.js`). Innan dess: 1.07 (William): achievements (`ACH`, `KVach`, `achTick`), Coral Ivory-lacken (`coralTxt`), merch (`MERCH`). Innan dess: 1.06 (William): fyllot (`DRUNK_SAY`, `drunkGuyTick`), bandet (`bandMusic`), temat (`themeMusic`). Innan dess: 1.05 (William): pratmenyn (`talk`, `buyItem`), svamp (`eatShroom`, `tripTick`), weed som stackar (`weedN`), candy trip (`candyOn`). Innan dess: 1.04 (William): fyllan (`drink`, `drunkTick`, `buffs`), blackout och bakis (`junFall`, `junRespawn`, `randomStreet`), solglasögon (`GLASSES`, `hairOn`). Innan dess: 1.03 (William): simning (`swim` i `walkSurface` och `walkTick`, crawl-posen i `life.js`, kameran i `world.js`). Innan dess: 1.02 (William): bilsymbolen på kartan (`mapSymbol`), åtta tecken i regnumret (`garage.js`, `world.js`). Innan dess: 1.01 (William): pratbubblor och reaktioner när man slår fotgängare (`CHAT`, `speak`, `KVpunchWalker` i `life.js`). Innan dess: 1.00 (William): ICA-spawn (`icaSpawn`), knuffbara parkerade bilar (`shoveLeft`, `leftTick`, `nudge`), död i stället för svimning (`die`, `deadTick`), blomkrukan vid ICA (`icaPot`). Innan dess: 0.99 (William): GTA 5-kartan (`GLYPH`, `poi`, `MC`, `bigRender`), Azitas (`salon`, `HAIRS` i `game.js`, `hairOn` i `life.js`), 100 kr per plagg på Navet (`dress`). Innan dess: 0.98 (William): ICA-besöken (`KVTR`: `r.lots` med `big`, `park` i `game.js`), fler som går och cyklar (`walkers`, `cyclists` i `life.js`). Innan dess: 0.97 (William): lastbilen (`trafficRig` i `world.js`), först till bilen (`claim`, `KVclaim` i `game.js`), återställningen (`KVresetWorld`, `KVlifeReset`, `KVresetSpot`). Innan dess: 0.96 (William): taket över tunneln (`KVPIR.top`, `walkSurface` i `game.js`), kameran (`CH`, `carY` i `world.js`), tågbrons klaff (`trainLeaf`), räckena (`tagbron` i `platser.js`). Innan dess: 0.95 (William): Olle (`tall` och `tallTick` i `life.js`, namnskylt och pratbubblor `label`), hitbox för kidsen och Olle (`pinHit`, `pinPose`). Innan dess: 0.94 (William): tillplattad (`P.flat`, `KVbumped` i `game.js`, `fl` i `world.js`), grundstats (`BASE`, `strength`, `KVstats`), stats-appen (`statsDraw` i `world.js`). Innan dess: 0.93 (William): hälsan och staminan (`VIT`, `damage`, `vitalsTick` i `game.js`), halvmånarna och zoomen (`vitUI`, `miniZoom`). Innan dess: 0.92 (William): bussen i detalj (`busRig` i `world.js`), gå på och sitta (`boardBus`, `busTick`, `offBus`, `KVBUS.SEATS` i `game.js`), kidsen efter klockan (`gangTick` i `life.js`). Innan dess: 0.91 (William): trafikmixen (`kindOf` och `KINDS` i `drive.js`, pickup, van och golf i `trafficRig` i `world.js`), cyklisterna (`cyclistsTick` i `life.js`). Innan dess: 0.90 (William): GTA-färgerna (`MC` och `bigRender` i `game.js`), symbolerna (`POIS`, `poi`). Innan dess: 0.89 (William): fotgängarnas hitbox (`w.fly`, `splat`, `bitsTick` i `life.js`), stänket på rutan (`KVsplat` i `game.js`), köra på spelare (`bumpPlayers`, `KVbumped`, meddelandet bump). Innan dess: 0.88 (William): F/E-knapparna (`CARL`, `carUse` i `game.js`), sidled (`walkTick`), mjukt urhopp (`bail`), stulna trafikbilar hos värden (`KVstolen`, meddelandet steal). Innan dess: 0.87 (William): ta en bil som någon sitter i (`nearbyRemote`, `takeRemote`, `sitBeside`, `KVkicked` i `game.js`, meddelandena kick, grab och pass i `world.js`). Innan dess: 0.86 (William): länsbussen (`KVBUS` i `game.js`, ritas i `displayTraffic` i `world.js`), SL-appen (`slDraw` i `world.js`), tunga fordon bara på 56:an och E20 (`fleet` i `drive.js`). Innan dess: 0.85 (William): hoppa ur i farten (`bail`, `bailTick`, `coastTick` i `game.js`, kullerbyttorna i `life.js`). Innan dess: 0.84 (William): ingen R tillbaka till bilen och rättning av bilen som spasmade hos de andra (`guess` i `world.js`, `reset` i `game.js`). Innan dess: 0.83 (William): ta varandras lämnade bilar (`lc` i spelarens läge och `take`-meddelandet i `world.js`, `remoteLeft` och `KVtaken` i `game.js`). Innan dess: 0.82 (William): bilen och människan som två saker (`KVCARS`, `leaveCar`, `enterLeft` i `game.js`, `KVM.left` i `world.js`). Innan dess: 0.81 (Kevin): den långa mannen går mellan Stensjöpärlan och ICA och köper ibland en dubbelnougat.
- **Versionen innan:** 0.80 (William): ny trafik och hitboxar (`KINDS`, `trailer`, `units` i `drive.js`, `rideBoxes`/`walkBoxes`/`roofAt` i `game.js`, `trafficRig` och `KVM.rides` i `world.js`). Innan dess: 0.79 (Kevin): Gym 1337 bakom ICA går att gå in i och utrustningen går att använda.
- **Versionen innan:** 0.78 (Gilliniels): gångbanan runt Papa Juns häck och vägen mot stationen. Innan dess: 0.77 (Gilliniels): parkeringar, trottoar och övergångsställe vid Piren och Papa Jun. Innan dess: 0.76 (William): poängtavla på Tab med level, pengar och score (`board`, `levelOf`, `giveXP` och `KVSTATS` i `game.js`, `KVM.board` och `lv`/`pg`/`sc` i `world.js`, bästa driften `kvd.drift` i `garage.js`). Innan dess: 0.75 (Kevin): inget extra räcke på broarna över 56, träden vid Tegelvikens skola flyttade från vägen, kompisens motor stängs av när de kliver ur.
- **Versionen innan:** 0.74 (William): lastbilsjobb med GPS-rutt (`JOBS`, `nav` (vägnätet som graf, kortaste vägen) och `jobUI` i `game.js`). Innan dess: 0.73 (William): lastbilens släp står bakom ICA och kopplas med E (`KVSLAP` och `towTrailer` i `world.js`, `slapBlocked` och etiketterna i `game.js`). Innan dess: 0.72 (William): att byta startplats på kartan mitt i spelet kostar 10 kr (`MOVE_COST` och knappen `go` i `game.js`), gratis från startmenyn. Innan dess: 0.71 (William): ljudet på eller av sparas (`kvd.ljud` i `game.js`) och slås på vid första klicket. Innan dess: 0.70 (Isak): skjulet ("Tumbo-easteregg") står ensamt i gläntan, och ruset har reverb och zoom i stället för slowmotion. **Fortsätt här:** resten av Kevins lista ligger i *Omgång: Kevins lista från 0.64* direkt nedanför Läget just nu.
- **Versionen innan:** 0.69 (Isak): skjulet flyttat till rätt ställe vid Väg 940. 0.67 (Kevin): lägre fördröjning online och riktig ping.
- **0.64 (Kevin):** Hopp från Piren till Coral Ivory och åka med på däck, golf som går att spela flera online, dörrar i synk, lika långa gubbar och städning på kartan.
- **Versionen innan:** 0.63 (Andersson): COMBATUPDATE. Man kan slåss till fots med vänster musknapp mot andra spelare, mot fotgängarna och mot föraren man kastar ut ur en bil, och bråken syns online (slagen i `punchClick`/`punchTick` i `game.js`, träffen mellan spelare i `KVM.punch` i `world.js`, fotgängarna i `KVpunchWalker`, `struck` och `brawl` i `life.js`). Gjord först i Anderssons egen kopia. Innan dess: 0.62 (Kevin): de andras marker syns vid roulette och lyckohjulet (insatserna per ruta skickas som tredje värdet i `cs`, tvättas med `cleanBets` i `world.js`, ritas av `othersTick` i `casino.js`). Innan dess: 0.61 (Kevin): hemligt casino i det röda garaget öster om ICA (`casino(D)` och `casinoBuild` i `platser.js`, spelen i nya `casino.js`): roulette, lyckohjulet, blackjack, baccarat, enarmade banditer och videopoker med riktiga regler. Roulette och lyckohjulet går på en gemensam timer online (värden slumpar resultatet och skickar det som `ca` i världsläget). Pengarna (`kvd.pengar`) och hotbaren (`kvd.hotbar`) sparas i webbläsaren. Innan dess: 0.60 (Isak): ICA Nära Bron inne byggd efter butikens Instagram (@icanarabron): vitt tak med ventilationsrör och lysrör, kaffehörnet "coffee dreams", dryckesgång med läskflaskor, kylar med glasdörrar, kampanjbord "Veckans bästa klipp!" och ICA-Jocke i svart (allt i `ica(D)` i `platser.js`). Nytt: `glow` i `site()` för ytor som lyser av sig själva (lysrör, butikstak). Innan dess: 0.59 (Andersson): Tegelviken är byggd efter foton och Street View: entrén med skärmtaket "Välkommen", kaféet, idrottshallens gavel med loggan och flaggstången (slutet av `tegelviken(D)` i `platser.js`, entréhusets tak i `world.js`). Innan dess: 0.58 (Isak): appen Merch i telefonen (tröjor med tryck, byxor, skor, keps, valfri färg). Ollkens Åkeri levererar bara det man beställt, till ICA, och man tar på sig plagget när man hämtar det. Trycken ritas i `PRINTS` i `life.js` och skickas online som `P.style[4]`. Innan dess: 0.57 (Isak): hotbaren syns bara när man har saker i den, är mer genomskinlig och ligger tätt ovanför knapparna. Innan dess: 0.56 (Isak): hotbar med 6 rutor nere i mitten för allt man har med sig. Alla saker finns i `SAKER` i `game.js` (regeln står i LASMIG.md), man får dem med `giveItem` och använder dem med 1–6. Kvicksundsraketen hamnar också där och dricks när man vill. Innan dess: 0.55 (Kevin): pengarna syns alltid (`#cash`) och man får 10 kr varannan minut. Innan dess: 0.54 (Isak): man kan gå in på ICA Nära Bron, handla (cola, fryspizza, kanelbulle, lösgodis) och betala hos ICA-Jocke, och hämta paket från Ollkens Åkeri vid paketdisken (butiken i `ica(D)` och `PL.ica` i `platser.js`, köp och paket i `game.js` vid `ICAV`). Innan dess: 0.53 (Gilliniels): 500 kr i barkassa, flera köp och återuppståndelse efter tre drinkar på en minut. Innan dess: 0.52 (Kevin): tillval för Pilen RS i garaget (spoiler, luftintag, kanarder, ljusramp, ränder, fälgar). Innan dess: 0.51 (Isak): man kan köra bil på gång- och cykelbanorna, och cykelbroarna vid Trafikplatsen och Tumbo bär bilen (cykelbanorna ligger i listan `c` i rutnätet i `game.js`, `P.onCycle`). Innan dess: 0.50 (Gilliniels): Papa Juns entréramp, sidotrappa och Kvicksundsraketen i tikibaren. Innan dess: 0.49 (Kevin): 10 emotes till fots (X), syns online. Innan dess: 0.48 (Gilliniels): Papa Juns uteservering med trappa, häckar, flaggor, tikibar, gäster och liveband (`papaJun` och `junBand` i `platser.js`). Innan dess: 0.47 (Gilliniels): ny uteservering och fasad i `world.js`. Innan dess: 0.46 (William): bron kan fastna öppen som hoppramp (`KB.crash`/`KB.fix` i `world.js`, Tim-knappen och slumphändelsen), hopprampen på Piren (`piren(D)` och `PL.ramp` i `platser.js`, avfärden i `game.js`), och hinder med höjd så att man flyger över räcken och hus. Innan dess: 0.45 (Kevin): Sidvind GT accelererar snabbare och har mycket bättre grepp. Innan dess: 0.44 (William): upp till 10 spelare online (`MAX` i `KVM` i `world.js`). Innan dess: 0.43 (Kevin): uppdrag på höger sida (280 km/h i fartkameran) som låser upp Sidvind GT, som nu är en elbil från Blender. Innan dess, 0.42 (Andersson, inlagd av William): Grillen på Nyckelövägen går att gå in i, med kök, förråd och husvagnen bakom. Anderssons egen kopia ligger i `oskarversion/`, och hans kod finns nu i `grillen(D)` i `platser.js`. Innan dess, 0.41 (Kevin): online laggar mindre (jämnare bilar, klarar hög ping bättre, mindre data). Innan dess, 0.40 (Kevin): på minikartan visas spelare som är långt bort som en pil i kanten. Innan dess, 0.39 (Kevin): rutan Online i Kvicksund öppnas inte längre av sig själv vid start (bara med Online-knappen). Innan dess, 0.38 (Kevin): till fots snurrar musen bara kameran runt gubben (gubben vänder sig först när man går), och gubben håller telefonen i handen när den är uppe – även andra spelare syns göra det. Innan dess, 0.37 (Kevin): trafikbilarna dyker inte ner i marken vid passagen under Kvicksundsbron, och passagen är slätad (jämn backe ner längs stranden, ingen djup fyrkantig vattengrop, jämn stödmur, mjuk strand vid Piren, inga svävande stenar). Gubben i bilen är samma modell som gubben man går med. Kameran som rycker till där är inte hittad än (Kevin ska berätta när det händer). Innan dess, 0.36 (William): de andra spelarna syns som prickar med namn på minikartan och stora kartan. I 0.35 gick tågbron att köra på, och i 0.34 blev Piren hård.
- **Nästa steg:** Omgång 3, Tunnlarna: bilen ska kunna ta luft när den kör fort upp ur en tunnel (till exempel den vid Kvicksundsvägen). Gång- och cykelbanan är klar i 0.51 (passagen under bron fungerar redan, William ska säga om något saknas där). William valde att gå vidare till Omgång 3 och hoppa över Tims hus. I Omgång 2 är gatorna (Rasholmsvägen, Sundbyviksvägen) och Stensjöpärlan och Olle inte gjorda än.
- **Vad som behövs:** bilder från Google Maps, Street View och satellit på husen. William skickar skärmbilder. Använd dem som redan finns i chatten om det går.
- **Hämta Street View själv:** öppna `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LON&heading=GRADER`. Adressen byts till en med `panoid=...`. Öppna sedan `https://streetviewpixels-pa.clients6.google.com/v1/thumbnail?cb_client=maps_sv.tactile&w=1200&h=700&pitch=0&panoid=PANOID&yaw=GRADER` så får du en vanlig bild, även när Street View själv blir svart.

**Var husen finns i koden**
- Husen står i `FRIENDS` i `platser.js`: namn, adress, koordinater och brevlådan.
- Markus hus byggs i `markus(D)`, Anderssons i `andersson(D)` och Kevins i `kevin(D)` i `platser.js`. Lägg till nya hus i `BUILT` där. Gör de andra husen på samma sätt:
  - ett eget koordinatsystem från vägen in mot huset;
  - ta bort det gamla standardhuset och det som hör till det (`gone`);
  - bygg med `roof()` (valmat tak eller gavel), `win()` (fönster), `quad()` (sned platta) och vanliga lådor i `site()`.
- Omräkning från Google Maps-koordinater:
  - x = (lon − 16.319913) · 56620
  - z = −(lat − 59.450002) · 111320
- Brevlådan ställs vid närmaste väg. Namnet står på båda långsidorna.
- Olles lägenhet är porten mitt på det södra huset i Stensjöpärlan. Bredvid porten sitter en skylt med OLLE.

**Bra att veta**
- Moppen finns bara i ett exemplar per rum, och den står vid ICA.
- Stegring görs med vänster Shift. Ctrl går inte, eftersom Ctrl+W stänger fliken.
- **Det finns bara ett rum.** Alla hamnar där automatiskt när spelet startar ("Online i Kvicksund", `auto()` i `world.js`).
  - Den som kom först blir värd. Försvinner värden tar någon av de andra över.
  - För att testa utan att störa de andra: lägg till `#rum=test` sist i adressen, så får du ett eget testrum.
- Tims SMS skickas av `timSms()` i `world.js`.
- Kartan (M): områdesnamnen syns utzoomat. Husen och landmärkena tonar in vid inzoomning.

## Omgång: synka det som inte är synkat (Kevin, nästa steg efter 0.152)
Regel 7 i `LASMIG.md`: allt som andra ska kunna se eller höra ska vara i realtid för alla.
- [x] Kevin: gå igenom hela spelet efter sådant som ska synas eller höras för alla men inte är synkat (dörrar, fordon, musik, ljus, saker man håller i) och fixa det. (0.156)
- [x] Kevin: mat och dryck i handen när man äter, dricker eller röker syns inte alls än, varken för en själv eller andra. (0.255)
- [x] Kevin: gänget som rånar jagar bara en spelare, och de andra ser det inte. (0.255)
- [x] Kevin: flaket på bärgningsbilen, lasten och färgen på däckröken syns för alla. (0.152)

## Omgång: Kevins lista från 0.64 (gör den här först)

Det här hann inte med i 0.64. Allt är beställt av Kevin.

- [x] **Lastbilen:** släpet får krockyta, och man kan koppla av och på det. Lastbilen har inget släp från början. Släpet hämtas bakom ICA. Klart i 0.73: varumottagningen bakom ICA, E kopplar och kopplar loss (`KVSLAP` i `world.js`, `slapBlocked` i `game.js`). Varje spelare har sitt eget släp; andra ser det bara när det är kopplat.
- [x] **Tjäna pengar med lastbilen:** Klart i 0.74 (`JOBS`, `nav`, `jobUI` i `game.js`; välj jobb med 1–3 i uppdragsrutan). kör ett släp från ICA till Tegelvikens skola (50 kr), Watts gård eller Stora Ekeby (mer ju längre det är). GPS-rutt på minikartan, ställ av släpet framme och få betalt. Startplats på kartan (M) går inte att använda under ett jobb.
- [x] **Byta startplats** på kartan kostar 10 kr. Klart i 0.72 (`MOVE_COST` i `game.js`, gratis från startmenyn).
- [x] **Swish-app:** välj kontakt eller spelare, skriv belopp, skicka pengar, ljud när det är klart. Liknar Swish men i spelets stil. Klart i 0.65.
- [x] **Gym 1337** (Tumbovägen 4, bakom ICA): ingången åt Tumbovägen (östra sidan, ungefär x 91,6, z −76,6), vit träpanel, vit dubbel glasdörr, betongtrappa med träräcken och lång träramp till höger, skylten "1337 Health & Fitness". Man ska kunna gå in. Inne: mörkt golv, vita väggar och pelare, hantelställ, bänkar med röda dynor, bänkpress, kabelmaskiner, benpress, crosstrainers, spinningcyklar i eget rum, svarta gummimattor, graffitivägg, kettlebells, speglar. Utrustningen ska gå att använda. Klart i 0.79: alla maskiner går att träna på (bänkpress, hantlar, kabelmaskin, benpress, crosstrainer, kettlebells, spinning).
- [x] **Ljudinställningen ska sparas när man laddar om:** Klart i 0.71 (`kvd.ljud` i `game.js`). i dag måste man slå på ljudet efter varje omladdning. Volymen sparas redan (`kvd.vol`), men inte om ljudet är på eller av. Spara det också och slå på ljudet av sig självt. Webbläsare tillåter ljud först efter ett klick eller en tangent, så starta det vid "Kör nu".
- [x] **Poängtavla på Tab:** Klart i 0.76 (`board`, `levelOf`, `giveXP` i `game.js`; `KVM.board` i `world.js`; `kvd.drift` i `garage.js`). XP i dag: lastbilsjobben 500/900/1400, fartkameran 1000 (en gång). håll in eller tryck Tab för att se alla som är online med namn, level, pengar och score. Spelarna har ingen level i spelet än. **Bestämt av William och Kevin:** man får bara XP av uppdrag, inte av att drifta. Maxlevel är 100. **Bestämt av Kevin:** det ska krävas lika mycket XP från level 90 till 100 som från level 1 till 90. Det blir så om varje level kräver ungefär 7 % mer än den förra: `Math.round(100 * 1.07166 ** (level - 1))` XP till nästa level, alltså 100 XP från 1 till 2 och runt dubbelt så mycket var tionde level. Level 1 till 90 = 658987 XP, 90 till 100 = 658988 XP. Ett vanligt uppdrag ger ungefär 500 XP, långa och svåra mer (justeras när det är provat). Det behövs uppdrag som går att göra om, till exempel lastbilsjobben här ovanför, för i dag finns bara fartkameran. Score är spelarens bästa enskilda drift, inte alla poäng ihop. Obs: rekordet som finns i dag (`kvd.record`, `points` i `garage.js`) är högsta poängsumman under en körning, så bästa driften (`gained`) måste sparas för sig. Level, pengar och score måste skickas med mellan spelarna (`myState`/`clean` i `world.js`). Stoppa webbläsarens egen Tab (`preventDefault`), men inte när man skriver i ett textfält.
- [x] **Dubbla staket på bron över 56:** bron som går över riksväg 56 söderut från ICA-bron har två räcken på vänster sida. Ett står vid kanten och ett till står en bit in på vägbanan. Ta bort det inre så att bara räcket vid kanten är kvar, och kolla samtidigt skarven i asfalten där bron börjar. (Skärmbild från Kevin 2026-12-21.) Klart i 0.75.
- [x] **Träd på vägen utanför Tegelvikens skola:** raden med lövträd längs vägen väster om skolan står på vägkanten och hänger ut över vägen. Flytta in dem på gräset så att de inte står på vägen eller i vägen för bilarna. Kolla också om det finns fler träd som står på vägar på kartan. (Skärmbild från Kevin 2026-12-21.) Klart i 0.75.

## Omgång: Kevins lista från 1.11

- [x] Den som sitter bredvid får bilen att glida (`collide` hoppar över `q.ps`). Förstaperson för den som sitter bredvid.
- [x] Bussarna kör in i mitträcket på 56 (enkelriktade vägar i `KVNAV`).
- [x] Cykelbanan över bron går att köra hela vägen, och man åker inte ner genom marken vid tunneln.
- [x] Passagen under Kvicksundsbron är inte platt, och pixlarna i slänten vid stationen mot vattnet är borta.
- [x] Riktig musik till livebandet på Papa Jun ("Groovy Goblins" av Ragnar Random, CC0).
- [x] ICA-uppdraget (lastbilsjobben) med ljuspelare och olika mål.
- [x] Andersson, 1.39: jobbsystem med gemensam ekonomi, jobbapp, paketbud och taxi (`jobb.js`). Paket går även till Tumbo och Gröndal, och Tommen och Olle är egna taxikunder. Kvar: Vestlings hus som paketadress, det finns inte på kartan än.
- [x] Andersson, 1.41: polisjobbet Carlsburgs högra hand och jobbet Hjälpa Per Watz.
- [x] Andersson: man blir efterlyst med stjärnor när man klipper elskåp (börja i `klar` i `perwatz.js`). (0.255)
- [x] Kamerafilm: bilder sparas efter omladdning och tas bort genom att klicka på dem. Bild som bakgrund, bilder i chatten, liggande och stående, selfie.
- [x] Ringa med röst och egen status. Mobilsignalen. Profilbilder på kontakterna.
- [x] "Jätteliten"-buggen: man ramlar i stället.
- [x] Släpets hitbox. Lastbilens förstaperson har mätare, skärm, backspeglar med mera.
- [x] Fler tillval på Pilen RS (breda skärmar, takluftintag). Bakrutor på Sund 56, Pilen RS och Gnistan.
- [x] Väder: riktigt väder i Kvicksund, snö, regn och sol, vattenplaning, snö på gräs, åkrar och träd.
- [ ] **Löpande (William 2026-12-29):** allting ska ha en riktig hitbox, så att tak och andra saker inte går in i varandra på kartan.
- [x] Viken 4x4 som en pickup i stil med en Dodge Ram, i Blender: flakkåpa, större speglar och ljusramp. (1.15)
- [x] Inställningsapp, privata bilder, rakare layout på telefonen, selfie som visar en själv, lägre band och samma väder för alla (1.15).

> **Versionsnumren (William):** 1.00–1.43 heter 0.100–0.143, eftersom spelet inte har släppts än. Nästa efter 0.143 är 0.144, sedan 0.145 och så vidare. Står det 1.xx i texten eller i kodens kommentarer menas 0.1xx.

## Version 1.0: alla börjar om (bestämt av Kevin)

Görs först när vi släpper **1.0**, inte innan.

- [ ] **Pengarna:** alla spelare börjar om från 500 kr (`kvd.pengar`).
- [ ] **Uppdragen:** alla klarade uppdrag nollställs och måste göras om. I dag är det fartkameran (`kvd.radar56`). Uppdrag som kommer före 1.0 ska också med.
- [ ] **Bara en gång per spelare:** allt sparas i varje spelares webbläsare, så spelet nollställer vid första starten av 1.0 och sparar ett märke (till exempel `kvd.nollad` = `1.0`). Annars försvinner pengarna varje gång man laddar om. Nollställ innan `game.js` och `garage.js` läser de sparade värdena.
- [ ] Skriv i patch notes för 1.0 att alla börjar om.
- [ ] **Köpta saker:** merch (`kvd.merch`, `kvd.prints`) och hotbaren (`kvd.hotbar`) ska bort.
- **Inget annat får försvinna** (Kevin): alla bilar, bilarnas utseende och tillval, namn, inställningar, rekord i drift och golf och Swish-historiken är kvar. **Undantag: Sidvind GT låses igen**, och man måste göra om uppdraget (280 km/h i fartkameran) för att få tillbaka den. Det sker av sig självt när `kvd.radar56` nollställs (`garage.js`). Den som har Sidvind GT vald (`kvd.garage`) ska då starta med en vanlig bil.

## Versioner

**Före 0.15** (från Kevins tavla i GitHub Projects):
- **0.14, kompisens original:** Kvicksund, drift med poängkedja, garage.
- **0.14, William:** golf, vattenskoter, båtsläp, gå ur bilen, tåget.
- **Kevin:**
  - Kvicksundsbron som går att öppna, tåg som väntar, brovakten Tim.
  - Piren, stenstranden, huset vid Piren och cykeltunneln under bron.
  - Stensjöpärlan, Tegelviken, padelbanan och golfrangen.
  - Större karta från OpenStreetMap och höjddata, väg 252, avspärrningar.
  - Stora kartan (M) med zoom, nordpil och egen startplats.
  - Eskilstuna Track & Resort (racingbanan i Gröndal).
  - ICA Nära Bron som på riktigt, Båt-Sams båtupplag.
  - Sund 56 från Blender med dörr, kupé och tillval i garaget.
  - Pilen RS med rollbur, 280 km/h och marktryck.
  - Skador, nytt motorljud, muskamera, filmkamera och riktig tid.
  - Trafik med ärenden till ICA och OKQ8, höger körfält och omkörning.
  - Fartyget genom bron och knappen Slumphändelser.
  - Spela tillsammans med rumskod, telefon med chatt, samtal och kamera.
- **Ihopslagningen:** Isaks hus, Gösholmen, bryggor, KSK, Stora Kullen, Watts gård, OL:s hus.

| Version | Av | Vad |
|---|---|---|
| 0.15 | William | Finalen i `kvicksunddrift/`, Isaks hus, regler för hur vi jobbar |
| 0.16 | William | Spela tillsammans fungerar igen |
| 0.17 | William | Multiplayer med lyktor, gående och delade fordon, bron, Coral Ivory med mera |
| 0.18 | William | Tåget går inte att köra igenom, bättre klaffar på bron, brovakten heter Tim |
| 0.19 | William | Hårda krascher kastar upp bilen, stegring på moppen |
| 0.20 | Kevin | Dörren öppnas, man kliver i och ur, ny Gnistan, lastbil med släp, volym, strålkastare |
| 0.21 | Kevin | Startmeny med stora knappar, lastbilens förarvy, backkamera, fågelvyn, cykelvägar i tunnlarna |
| 0.22 | Kevin | Andras bilar är inte platta i multiplayer, strålkastare och släp syns hos andra |
| 0.23 | Kevin | Andras lyktor utan konstiga bollar, gula menyknappar, hörnbrädor som inte flimrar |
| 0.24 | William | En moppe vid ICA, båt och båttrailer syns hos andra, Tims SMS till alla, rumskoder med två tecken, Gösholmen, patch notes, grabbarnas hus |
| 0.25 | William | Rätt läge för Kevins, Anderssons och Willes hus, kartnamnen tonar in vid zoom |
| 0.26 | William | Markus och Tims hus på rätt ställe, Olles lägenhet vid porten, hela namnet på brevlådorna |
| 0.27 | Kevin | Kameran stannar där man tittar när bilen står still och glider tillbaka bakom bilen först när man börjar köra (`camGo` i `game.js`) |
| 0.28 | William | Ett enda rum för alla som man kommer in i automatiskt, inga rumskoder, värden byts automatiskt |
| 0.29 | William | Moppen (och golfbilen och traktorn) syns för alla där den ställts; tar någon annan den står man vid sin egen bil igen |
| 0.30 | William | Markus hus i detalj efter Street View och satellit: huset, garaget, förrådet, uppfarten, häcken och hörnet. Nya byggverktyg `roof()`, `win()` och `quad()` i `platser.js` |
| 0.31 | William | Anderssons hus i detalj efter Street View och satellit: huset, garaget, uppfarten med bilarna, häckarna och trädgården |
| 0.32 | William | Kevins hus i detalj efter Street View och satellit: huset, flygeln, entrén, gången, rabatten, uppfarten och garaget |
| 0.33 | William | Patch notes-rutan i menyn går att skrolla och visar alla tidigare versioner (0.15–0.32) |
| 0.34 | William | Piren är hård: man kan köra och gå ut på betongblocket, räcket mot vattnet stoppar bilen |
| 0.35 | William | Man kan köra bil och gå på tågbron, bilen plaskar inte på golv ovanför vattnet |
| 0.36 | William | De andra spelarna syns som prickar med namn på minikartan och stora kartan (M) |
| 0.37 | Kevin | Trafikbilarna dyker inte ner i marken vid passagen under Kvicksundsbron (`KVTUN` i `game.js` räknar hela området ovanför tunneln som bron). Passagen slätad: cykelvägen (`PATH` i `game.js`) börjar vid järnvägen i norr och går i en jämn backe ner, och vattnet väster om järnvägen är en grund vik med mjuka kanter i stället för en 15 m djup grop. Östra sidan: höjdnätet vid Piren är finare (1,25 m), stödmurens överkant är utjämnad, Pirens vatten är grunt med mjuk strand och strandstenarna läggs bara där det finns strand. Föraren och gubben som kliver ur byggs nu av samma modell som gångaren (`KVrider` i `life.js`, används av `person()` i `world.js`) |
| 0.38 | Kevin | Till fots snurrar musen kameran runt gubben (`P.camA` i `game.js`, används av kameran i `world.js`); när man går vänder sig gubben mjukt mot kamerans håll. Telefonen i handen (`KVphoneHold` i `world.js`, anropas från `life.js` för gångaren och fordonen): höger arm lyfts med en telefon, för en själv i bilen, till fots och på fordon. Andra spelare skickar `ph` när telefonen är uppe och syns hålla den |
| 0.39 | Kevin | Rutan "Online i Kvicksund" (`KVM` i `world.js`) öppnas inte längre automatiskt när man inte har sparat något namn. Den öppnas med Online-knappen (`#together`) |
| 0.40 | Kevin | Minikartan: andra spelare utanför kartan ritas som en pil i kanten (`arrow` i `game.js`, i spelarens färg med namnet) i stället för en prick. Nära: prick som förut |
| 0.41 | Kevin | Online (`KVM` i `world.js`): rättat att andras bil stod still en bildruta vid varje paket (`guess`, `prevS`), förutsägelse längs kurvan och upp till 1 s, 20 Hz i stället för 30, sällan ändrade fält skickas bara vid ändring och varje sekund (`slim`), inget skickas till den vars kö är full (`free`) |
| 0.42 | Andersson | Grillen (Kvicksunds Restaurang) går att gå in i: insidan, köket, förrådet, altanerna och husvagnen bakom (`grillen(D)` i `platser.js`). Gjord i `oskarversion/` från 0.39 och inlagd i finalen av William |
| 0.43 | Kevin | Uppdrag på höger sida (`missionUI` i `game.js`, `#mission` i `index.html`): 280 km/h i fartkameran låser upp Sidvind GT (`open` i `garage.js`, räknas från rekordet `kvd.radar56`). Sidvind GT är elbil: ny modell `SIDVIND` från `blender/build_sidvind.py`, 24 i effekt och 240 km/h, elmotorljud (`ev` i `ENGINES`) |
| 0.44 | William | Upp till 10 spelare online samtidigt i stället för 8 (`MAX` i `world.js`) |
| 0.45 | Kevin | Sidvind GT: effekt 24 → 31, grepp .9 → 1.3 (`garage.js`), greppet bak 0.76 → 1.12 (`drive.js`). 5–100 km/h på 0,92 s i stället för 1,20 s |
| 0.46 | William | Bron kan fastna öppen som hoppramp (Tim: krascha bron, och slumphändelse), hopprampen på Piren med lastbil och trasigt bord, och man flyger över räcken och hus (hinder har höjd) |
| 0.47 | Gilliniels | Papa Jun fick möblerad uteservering, grå parasoll, vita träräcken och fasadbelysning. |
| 0.48 | Gilliniels | Byggde ut Papa Juns terrass efter flygbild och foton. Trappa, häckar, flaggor, tikibar, gäster och animerat band. |
| 0.49 | Kevin | 10 emotes till fots: X öppnar menyn (`#emotes`, `startEmote` i `game.js`), animationerna i `emote()` i `life.js`, skickas online som `em` (nummer och starttid) och spelas på andras gubbar i `world.js` |
| 0.50 | Gilliniels | Papa Jun fick trappa vid tikibaren, ramp, nya glasögon och rökande gäster. Kvicksundsraketen påverkar kamera och styrning i 60 sekunder. |
| 0.51 | Isak | Man kan köra bil på gång- och cykelbanorna (listan `c` i rutnätet i `game.js`, `P.onCycle`). Cykelbroarna vid Trafikplatsen och Tumbo bär bilen i stället för att den åker rakt igenom dem |
| 0.53 | Gilliniels | Tre Kvicksundsraketer inom 60 sekunder ger ett animerat fall och återuppståndelse i fordonet. Barkassan börjar på 500 kr. |
| 0.52 | Kevin | Tillval för Pilen RS: nya delar i `blender/build_pilen.py` (`opt_*`, vingen är nu `opt_spoiler_1`), `KVKIT` i `world.js` hanterar bil 0 och 1 med egna namn (`NAMES`) och sparar var bils kod (`kvd.tillval`, `kvd.tillval.pilen`) |
| 0.54 | Isak | Gå in på ICA Nära Bron: skjutdörrar, inredning, ICA-Jocke i kassan, köpa cola/fryspizza/kanelbulle/lösgodis, dricka colan (sockerkick), paket från Ollkens Åkeri med notis på telefonen och paketdisk |
| 0.55 | Kevin | Plånboken (`junCash`) visas alltid i rutan `#cash` under höjden. 10 kr varannan minut man spelar (`cashT` i `loop` i `game.js`), inte i menyn eller när man ligger död. |
| 0.56 | Isak | Hotbar (`#hotbar`, 6 rutor, staplar upp till 9). Sakregistret `SAKER` i `game.js` med `giveItem`, `hotFits` och `useSlot` (knapp 1–6 eller klick). ICA-varor, paket och Kvicksundsraketen hamnar där. Raketen dricks ur hotbaren (`drinkRaket`), tre inom 60 s dödar fortfarande. Fryspizzan går att äta |
| 0.57 | Isak | Hotbaren döljs när den är tom (`hotEl.hidden` i `drawHotbar`), mer genomskinlig, mindre rutor (56 px) och lägre (`bottom:calc(6vh + 50px)`, tätt ovanför `#stepTools`) |
| 0.58 | Isak | Merch-shop i telefonen (`MERCH` och `KVSHOP` i `game.js`, sidan `shop` i `KVP` i `world.js`). Beställningar i `ica.orders`, framme i `ica.parcels` efter 60–120 s spelad tid, notis via `KVP.note`. `wearMerch` tar på plagget och sparar `kvd.merch`/`kvd.prints`. Tryck som canvas-skyltar på gubben (`PRINTS`, `printOn` i `life.js`), online i `ou[4]`. Provrummet har tryck-val (`#printPick`). Slumpade paket borttagna |
| 0.59 | Andersson | Tegelviken efter Anderssons foton och Street View (juni 2026). Entréhuset (`D.wings[2]`) har pulpettak mot norr och en låg entrédel mot söder (`world.js`). På västra gaveln: skärmtak i furu med skylten "Välkommen", furudörr, fönster, rabatt och bänkar. Kaféet med glasparti på gaveln bakom (`D.wings[3]`). Idrottshallens nordvästra gavel med ljusgrå paneler och loggan. Flaggstång på gräsö. Skolans längor 3 och 4 är tegel ända upp, och ventilationstornen har galler. Allt nytt ligger i slutet av `tegelviken(D)` i `platser.js`. `label` i `world.js` kan rita skylt utan ram och med mindre text. Inte gjort än: takkuporna och klocktornet i tegel som syns på skolgårdsbilden. |
| 0.60 | Isak | ICA Nära Bron inne efter butikens Instagram (@icanarabron), allt i `ica(D)` i `platser.js`: vitt tak och lysrör som lyser av sig själva (nya `glow` i `site()`, ritas med `MeshBasicMaterial` i en `InstancedMesh`), grå ventilationsrör, vita pelare, dryckesgång med läskflaskor (ersätter hyllan vid f −2,5), glasdörrar på kylarna, kaffehörnet "coffee dreams" vid gaveln, runt kampanjbord, skyltar "Lågt pris varje dag", "Veckans bästa klipp!" och "Kvalitetscertifierad butik", ICA-Jocke i svart. Planlösningen och köpzonerna är som förut |
| 0.61 | Kevin | Hemligt casino i garaget öster om ICA (hus 2130 i `D.houses`, `open` och `casino` på huset). Utsidan är oförändrad: `world.js` ritar väggarna med ett hål bakom en vipport som öppnas med E (`PL.casinoDoor`). Insidan och borden i `casino(D)`/`casinoBuild` i `platser.js`, spelzonerna i `PL.casino`. Spelen i `casino.js` (`KVCASINO`): europeisk roulette, lyckohjul (Big Six, 54 fält), blackjack (6 lekar, S17, 3:2, dubbla, dela, försäkring), baccarat (Punto Banco), enarmad bandit och videopoker 9/6. Roulette och lyckohjulet är gemensamma: rundorna följer `KVM.now()`, värden slumpar resultatet (`pack`/`unpack`, fältet `ca` i världsläget) och spelarna skickar sin insats som `cs`. Pengarna kopplas via `KVCASH` i `game.js`. Pengar och hotbar sparas i `localStorage` (`kvd.pengar`, `kvd.hotbar`) |
| 0.62 | Kevin | Andras insatser syns vid casinots gemensamma bord: `KVCASINO.me()` skickar insatserna per ruta i `cs[2]`, `cleanBets` i `world.js` släpper bara igenom kända rutor, `KVM.table` ger dem vidare och `othersTick` i `casino.js` ritar blå brickor (summa, namn i title) |
| 0.63 | Andersson | COMBATUPDATE: slåss till fots. Vänster musknapp slår och handen växlar (`punchClick`, `punchTick` i `game.js`, pekskärm: ett kort tryck). Den som slår avgör träffen (`KVM.punch` i `world.js`, inom 1,6 m och högst 60° åt sidan) och skickar `'hit'` till den som träffas (`gotHit` i `game.js`: knuff, `P.hurt`, tre träffar inom 6 s ger `P.knock` i 3 s). Slaget och träffen syns online (`pu` och `hu` i världsläget). Boxningsslaget (`punch`), träffreaktionen (`hurt`) och gardet (`guardUp`) i `life.js`. Fotgängarna och den utkastade föraren (`driver.out`) går att slå (`KVpunchWalker`): de backar, flyr eller slår tillbaka (`brawl`, `struck`, `struckPose`), och fällda flyr alltid. Bråken delas online: den som slåss skickar fotgängarens plats på vägen som `nb` och föraren som `dr` (`KVbrawlState`/`KVbrawlRemote` i `life.js`, `brawls()` och `clean` i `world.js`), och för de andra går hen inte att slå. Gjord först i Anderssons egen kopia (oskarversion på hans dator, inte mappen `oskarversion/` här) |
| 0.64 | Kevin | Hopp från Piren till Coral Ivory och åka med på däck, golf som går att spela flera online, dörrar i synk, lika långa gubbar och städning på kartan. Fartyget (`KVS` i `world.js`): ny farled ut ur kartan, `pose`/`local`/`on`, däcket ligger i `D.pads`; `shipCarry` och `shipDrive` i `game.js` flyttar bil och gubbe (`P.ship`). Golf: `KVGOLF.me()` skickas som fältet `go`, `KVM.golfers`, `golfer()` ritar. Dörrar: `PL.setDoor`/`packDoors`, meddelandet `door`, värden skickar `dr`. Kameran vid gångtunneln (`CH` i `world.js`), Shift-boosten borttagen, B bara för värden. |
| 0.65 | Kevin | Swish-appen i telefonen (`KVP` i `world.js`: `swSend`, `swGot`, sidorna `swish` och `swkv`). Meddelandet `swish` (nummer, kronor, text) skickas till spelaren, som svarar `swok`. Utan svar på 9 s får avsändaren tillbaka pengarna. Historiken sparas i `kvd.swish`. |
| 0.66 | Isak | Södra Kvicksundsvägen ICA–Tegelviken efter Street View: `sodra()` i `platser.js` sätter `look` på väg 119/436/120/437 (mittlinje, kantlinjer, gångfält, lyktsida, ritas i `world.js`), döljer cykelfält 6, vägräcke i `D.rails`, stenmur, häckar, soptunnor, flaggstång, cykelbanans lampor. Riktiga gupp och skyltar: `D.realBumps`, `D.realSigns` (nya skylttyper `cross`, `park`, `bus`, `plaque` i `board()`), `D.paint`; `game.js` använder `humps?D.allBumps:D.realBumps`. Kidsgänget: `gang`/`gangTick` i `life.js`, `KVgang`, `KVgangRob`, `KVgangSay` i `game.js` (bara lokalt, inte online). |
| 0.67 | Kevin | Gästerna kopplas direkt till varandra (`mesh`, `link`, `linkAll` i `makeGuest`, `world.js`); värden skickar fortfarande vidare allt som reserv. Klockan styrs av den snabbaste av de senaste 20 mätningarna (`pong`). Pingen kommer från webbläsarens `getStats` (`links`), per spelare i Online-rutan. |
| 0.68 | Isak | Skjulet i skogen norr om väg 307 ("Tumbo-easteregg" i patchnoterna): `skjul()` och `sellerBuild()` i `platser.js` (skjulet, stigen, skogen i `D.trees`, säljaren, `PL.skjul`), köp, sitta, dricka, snacks, rus med slowmotion och musik i `game.js` (`skjulLabel`, `skjulUse`, `skjulTick`, `skjulMusic`, `SAKER.weed`), kameran gungar i `world.js`. |
| 0.69 | Isak | Skjulet flyttat till den riktiga platsen i skogen norr om Väg 940 (59.422811, 16.322034). I 0.68 stod det fel eftersom jag missade att kartan är större söderut (`kx.json`, Kevins `bygg_karta.py`). Skogen finns redan där, så `skjul()` lägger bara till en glänta och stigen (`SKJ.clear` i listan `clear` i `prepare`). |
| 0.70 | Isak | Skjulet: de två husen från kartdatan i gläntan tas bort (`h.gone` i `skjul()`, `platser.js`). Ruset utan slowmotion (loop() kör i vanlig fart igen): reverb på allt ljud via en konvolver på `sound.out` (`skjulVerb` i `game.js`), och kameran zoomar långsamt in och ut (`cam.fov` i `world.js`). |
| 0.71 | William | Ljudet på eller av sparas (`kvd.ljud`). Var det på slås det på vid första klicket eller tangenten, till exempel Kör nu |
| 0.72 | William | Byta startplats på kartan mitt i spelet kostar 10 kr (`MOVE_COST` i `game.js`). Gratis från startmenyn |
| 0.73 | William | Lastbilens släp: står vid varumottagningen bakom ICA, kopplas på och av med E, krockyta när det står parkerat och mot hus när det är kopplat (`KVSLAP` i `world.js`, `slapBlocked` i `game.js`). Online syns släpet när det är kopplat (`tl`) |
| 0.74 | William | Lastbilsjobb: koppla släpet bakom ICA, välj 1–3 (Tegelviken 50 kr, Watts gård 150 kr, Stora Ekeby 270 kr, betalt efter vägens längd), GPS-rutt på minikartan (`nav` i `game.js`, kortaste vägen i vägnätet), betalt när släpet kopplas loss framme. Startplatserna på kartan är låsta under jobbet |
| 0.75 | Kevin | Cykelvägarnas räcke ritas inte på cykelväg 19 och 22 (broarna över 56, `world.js`). Fem träd vid Tegelviken flyttade 6,8 m från vägens mitt. Andras motor tyst när de har klivit ur (`out` i `engine`), och man skickar ingen gas när man går (`g` i `myState`). |
| 0.76 | William | Poängtavla på Tab (namn, level, pengar, score). XP bara av uppdrag (`giveXP`, `kvd.xp`), level enligt Kevins kurva, max 100. Score = bästa enskilda drift (`kvd.drift`). Skickas online som `lv`, `pg`, `sc` |
| 0.77 | Gilliniels | Parkeringarna vid Piren och Papa Jun får asfalt och P-skyltar. Trottoar, kantsten och refuger vid övergångsstället. |
| 0.78 | Gilliniels | Trottoaren rundar häcken vid Papa Jun. Jämnare vägkant och räcke längs cykelbanan mot stationen. |
| 0.79 | Kevin | Gym 1337 (`gym` i `platser.js`, huset med type 20): ingång på östra gaveln, insidan och stationerna i `GYM.spots`. `PL.gym(P)` säger vilken station man står vid. Träningen i `game.js` (`gymLabel`, `gymUse`, `gymTick`, reps i `kvd.gymreps`). Rörelserna är emote 11–17 i `life.js` (`clean` tar nu emote 0–20). Dubbeldörrar: `pair` på dörren öppnar båda bladen. |
| 0.80 | William | Ny trafik: lastbil med släp, grön buss, moppe, fyrhjuling (`KINDS` i `drive.js`, `trafficRig` i `world.js`). Hitbox per del (`units`), de andra spelarnas bilar (`KVM.rides`), hoppa upp på fordon och över vägräcken (`walkBoxes`, `roofAt`), kapad bil blir din (`P.loan.stolen`) |
| 0.81 | Kevin | Den långa mannen (`tall` och `tallTick` i `life.js`): 2 m lång med orange hår. Han går från Stensjöpärlan (huset `D.houses[96]`) längs Kvicksundsstigen och cykelbanan över bron till ICA. Varannan runda köper han en dubbelnougat i kassan och äter den på vägen hem. Var han är räknas fram ur `KVM.now()`, så alla online ser samma sak. `KVlang` säger var han är, och ICA:s skjutdörrar öppnas för honom. |
| 0.82 | William | Bilen och människan som två saker: bilar man lämnar står kvar i världen (`KVCARS`, sparas i `kvd.bilar`), Kliv in (E) i vilken som helst av dem (`enterLeft`), ritas av `KVM.left` i `world.js` |
| 0.83 | William | Ta varandras bilar: lämnade bilar skickas med som `lc` och ritas hos alla (`KVM.leftRemote`), Kliv in i någon annans skickar `take` till ägaren (`KVtaken`) |
| 0.84 | William | Bilen spasmade inte längre hos de andra när man går (`guess` i `world.js`). R tar dig inte till bilen, ingen startplats eller garage till fots, Berglunds-texten hel |
| 0.85 | William | Hoppa ur i farten: två kullerbyttor, platt på asfalten, glider och bromsas (`bail`, `bailTick` i `game.js`, ritas i `life.js`). Bilen rullar vidare och stannar (`coastTick`) |
| 0.86 | William | Länsbussen linje 61 var 5:e minut Gröndal – ICA – Tegelviken – Tumbo (`KVBUS` i `game.js`), SL-appen i telefonen (`slDraw`), lastbilar och bussar bara på 56:an och E20 (`fleet`) |
| 0.87 | William | Ta bilen på förarsidan slänger ut föraren, Sätt dig bredvid på passagerarsidan och åk med (`nearbyRemote`, `takeRemote`, `sitBeside`, `KVkicked`) |
| 0.88 | William | F för bilar och E för resten (`carUse`), A/D sidled till fots, under 50 km/h glider man på fötterna, ingen dubblett när en gäst tar en trafikbil (`KVstolen`) |
| 0.89 | William | Fotgängare och spelare får hitbox: de flyger iväg, över 60 km/h legobitar och stänk på rutan (`splat` i `life.js`, `KVsplat`, `bumpPlayers`) |
| 0.90 | William | Kartan i GTA-färger och symboler för ICA, Piren, skolan, gymmet, Båt-Sam, skjulet, kyrkorna och golfbanan (`POIS`, `poi`, `bigRender`) |
| 0.91 | William | Ny trafikmix: pickuper och skåpbilar på 56:an och E20, ovanliga moppar, fyrhjulingar och golfbilar på småvägarna, inga trafikbussar. Fler fotgängare och cyklister (`cyclistsTick`) |
| 0.92 | William | Länsbussen i detalj med fönster, säten och passagerare (`busRig`). Gå på med E vid framdörren och sitt med (`boardBus`). Kidsen går på samma ställe för alla |
| 0.93 | William | Hälsa och stamina som halvmånar runt minikartan (`VIT`, `damage`, `vitalsTick`), springa tar stamina, gymmet gör den effektivare, + och − zoomar minikartan |
| 0.94 | William | Tillplattad när man blir påkörd (högst 20 i skada), grundstats 100 HP, 100 stamina, 5 i slag, 100 % fart (`BASE`), stats-appen i telefonen (`statsDraw`) |
| 0.95 | William | Olle har namnskylt och pratar med ICA-Jocke vid kassan (`tallTick`). Kidsen och Olle flyger som bowlingkäglor när man kör på dem (`pinHit`) |
| 0.96 | William | Fast tak över tunneln vid Piren (`KVPIR.top`), kameran följer bilen i luften (`carY`), tågbrons klaff är en vägg (`trainLeaf`), räcken på bron (`tagbron`) |
| 0.97 | William | Vita Berglundslastbilar med röd skrivstil (`trafficRig`), bara den som hinner först får bilen (`claim`) |
| 0.98 | William | Bilar från 56:an parkerar vid ICA och föraren går in och handlar (`KVTR`), fler som går och cyklar på cykelbanorna (`life.js`) |
| 0.99 | William | GTA 5-karta med egna symboler, Azitas frisör (7 frisyrer och 7 färger, 100 kr) och kläder på Navet för 100 kr per plagg (`GLYPH`, `poi`, `salon`, `hairOn`, `dress`) |
| 0.100 | William | Spawn på ICA-parkeringen, knuffbara parkerade bilar (även kompisarnas), död och respawn när livet tar slut, blomkrukan framför ICA:s entré (`icaSpawn`, `shoveLeft`, `die`, `icaPot`) |
| 0.101 | William | Fotgängare svarar i pratbubblor: killar slåss och springer när de vunnit, tjejer flyr (`CHAT`, `speak`) |
| 0.102 | William | Bilsymbol på kartan och åtta tecken i regnumret (`mapSymbol`, `plate`) |
| 0.103 | William | Simma i sjön med stamina som tar slut, drunkning (`swim`, `swimPh`) |
| 0.104 | William | Fyllan stackar med buffs, hicka och gröna bubblor, blackout på en slumpad gata, bakis och solglasögon på Azitas (`drink`, `buffs`, `junRespawn`, `GLASSES`) |
| 0.105 | William | Pratmeny i Tikibaren och hos snubben, svamp, weed som stackar och candy trip (`talk`, `eatShroom`, `candyOn`) |
| 0.106 | William | Fyllot på Papa Jun med raket och repliker, livebandets musik och en tyst temamelodi (`drunkGuyTick`, `bandMusic`, `themeMusic`) |
| 0.107 | William | Achievements-appen med sex achievements, Coral Ivory-lacken, 270 km/h för Sidvind GT och en omgjord merch-app (`ACH`, `KVach`, `coralTxt`, `MERCH`) |
| 0.108 | William | Häckar och trästaket längs tomtgränserna. Häckarna plattas till och staketen exploderar (`tomter.js`) |
| 0.109 | Isak | Tumbo-easteregg: starkare rus som staplas, luckan med kod och klubben under skjulet (`klubb.js`) |
| 0.111 | Kevin | Väder (riktigt Kvicksund-väder, regn, snö, vattenplaning), telefonen (sparade bilder, selfie, bakgrund, bilder i chatten, profilbilder, status, röstsamtal), riktiga motorljud och bandlåt (CC0), Pilens skärmar, bakrutor, lastbilens hytt och jobb, bussar, cykelbanan över bron |
| 0.112 | Kevin | Tillbaka till det gamla motorljudet |
| 0.113 | Isak | Röda brotornet efter Street View, med trappor, kontrollrum, fyra kameraskärmar och balkong (`brotorn.js`). Gångvägen över bron går att gå på |
| 0.114 | Isak | Husen i södra Kvicksund (756 hus, garage och bodar) efter karta, flygbild och Street View (`sodrahus.js`) |
| 0.115 | Kevin | Viken 4×4 som pickup, inställningsapp, privata bilder, ny selfie, rakare telefon, samma väder för alla och lägre band på Papa Jun |
| 0.116 | Kevin | Fyra släp som alla ser, andras bilar följer vägen, Stora Ekeby går att nå, ny kupé och dörr i Viken, levelmätare och poängtavlan med Tab |
| 0.117 | Kevin | X visar alltid emotes, hämta ny bil för 20 kr när ens egen blivit snodd, bandet på Papa Jun byter mellan olika låtar, ny Coral Ivory-lackering, nya avgasrör och tomgångsrök på Pilen RS |
| 0.118 | Kevin | Genomskinliga rutor på Pilen RS och Sidvind GT |
| 0.119 | Kevin | Bakgrundsmusiken är av från början och går att slå på i telefonens Inställningar |
| 0.120 | Kevin | Sund WR ombyggd till rallybil från Blender med tillval, lägre toppfart och bäst i terräng |
| 0.121 | Kevin | Ny kaross på Pilen RS: skärmar, midja, splitter, diffuser, ljusband och vinge |
| 0.122 | Kevin | Nytt garage, nya modeller av Viken, Gnistan och lastbilen, design av last och släp, många nya tillval, nya breda skärmar på Pilen RS |
| 0.123 | Kevin | Neonljuset under bilen lyser bara på natten |
| 0.124 | Kevin | Bilar dupliceras inte längre: bara en får bilen när två tar den, snodd bil är borta på riktigt, ingen kopia efter omladdning eller garaget |
| 0.125 | Kevin | Parkbänkshoppet räknas när man landar på stranden vid Stensjöpärlan |
| 0.126 | Isak | Skjulets symbol borttagen från kartan, det ska vara hemligt |
| 0.127 | Andersson | Ny himmel (himmel.js, GLSL efter threejs-water-free): moln som rör sig, mjuk övergång mellan dag, skymning och natt, dis i himlens färg. Reserven utan grafikkort kraschar inte på brotornets skärmar. Vädret skenar inte när spelet hackar |
| 0.128 | Andersson | Alla i rummet kan ändra vädret i Väder-appen, inte bara värden |
| 0.129 | Isak | ICA Nära Bron utifrån, parkeringen, avfarten från 56:an och busshållplatsen Kvicksund som på Street View. Entrén på rätt sida, insidan spegelvänd |
| 0.130 | Kevin | FaceTime med bild och röst, selfie när man kör, säkrare röstsamtal |
| 0.131 | Isak | Insidan av ICA Nära Bron efter den riktiga butiken: sluss, två kassor, kaffehörna, kylar längst in, frysar på kortsidan. Energidryck för 15 kr som gör en snabbare |
| 0.132 | Kevin | Poängtavlan visar vem som är lobbyns admin |
| 0.133 | Andersson | Karaktären på Azitas: man står upp och väljer kropp (längd, vikt, axlar, skägg, hudfärg), ser stats och achievements och byter tröjtryck. Femton frisyrer, åtta nya |
| 0.134 | Kevin | En annan spelare tar över när adminens spel kraschar |
| 0.135 | Isak | Tumbo: över 550 hus mellan Kvicksund och Gröndal, Tumbo kyrka, Tumbo Möbler och Tumbo Husvagnar (går att gå in i), Släpcenter, Anstalten Hällby och allt längs vägen |
| 0.136 | Andersson | Female version: kvinnlig och manlig på Azitas med olika figurer, smink, skägg, örhängen och sju nya frisyrer |
| 0.137 | Kevin | Gröndals motorområde: MK Eskils lilla bana, timmerupplaget, ställplatserna, rätt färger på racingbanan och speedwayen, och en hemlig husbil |
| 0.138 | Isak | Klistermärken på bilarna: fliken Märken i garaget och märket RB1, som låses upp när man dansar hemma hos Isak |
| 0.139 | Andersson | Jobbsystemet: appen Jobb i telefonen, paketbud från ICA, taxi med prisförhandling, lastbilsjobbet flyttat till `jobb.js` |
| 0.140 | Kevin | Racingbanan i Gröndal ombyggd med bilar som kör varv, tv vid bandet, ICA-lack till Pilen RS och lastbilen, högre fps och ingen frysning när någon går med |
| 0.141 | Andersson | Jobben Carlsburgs högra hand (polis med Volvo V70) och Hjälpa Per Watz, taxikunderna har olika humör, ingen teleportering under ett jobb |
| 0.142 | Filip | Ny bil: Tjuren V12, supersportbil med mittmotor, dörrar som öppnas uppåt, eget V12-ljud och tillval. Kostar 1000 kr |
| 0.143 | Kevin | Husen på Eskilstuna Track & Resort går att gå in i, speedwaybanan ombyggd med läktare och depå, fem gokartar att köra |
| 0.144 | William | Versionsnumren ändrade till 0.1xx, ny lista i roadmapen, köpta bilar försvinner inte längre |
| 0.145 | William | Ragdoll för alla som blir påkörda, hoppa ur bilen i luften med samma fart, trafiken och tåget kan köra på en |
| 0.146 | William | Krockar med vikt, kontaktpunkt och tappat grepp (stot i game.js, knuffTick i drive.js); hustak med rätt form (tak.js) |
| 0.147 | William | Fem gäng till, elsparkcyklar, pratbubblor för flera, trafikrutter med klass (KLASS och farKora i drive.js) |
| 0.148 | William | Nya modeller i trafikbilar.js, cykel som fordon (kind 5), cyklister med rätt sittställning |
| 0.149 | William | Parkerade bilar i parkerade.js, PARK/KVPARK i game.js |
| 0.150 | William | Sittande folk i sittare.js, KVdrunkGuy har g/prat för pratbubblan |
| 0.151 | Oskar | FPS update: fotgängarnas delar ihopslagna och inga nya listor varje bild, slumpade utseenden bland valen på Azitas (`azitasSlump` i `life.js`), hälften så mycket trafik utanför 56:an och E20 (`drive.js`) |
| 0.151 | William | LOTS i KVTR har JUN med trappa, bar och stolar |
| 0.152 | Kevin | Bärgningsbilen med flak som alla ser, nio dekaler till Pilen RS, fler tillval och färger, telefonen går att bläddra i, gröna bussar på vintern |
| 0.153 | William | `TAXISC` i `taxi.js`, `starta`, `taxiTick` och `omdome` i `jobb.js`, `KVPASS` ritas i `world.js` |
| 0.154 | William | `mekaniker.js`, `slappBil`, `garLabel` och `iGaraget` i `game.js`, `garaget` i `platser.js`, sidan `mek` i telefonen i `world.js` |
| 0.155 | William | `P.walkV` får ett startvärde i `warp` i `game.js` |
| 0.156 | Kevin | Synkgenomgång: folk, cyklister, bucklor, simning, buss, plask, motorljud, slagljud, musik och klubbens lucka är samma för alla. Spelet stannar inte när värden lämnar |
| 0.157 | William | Hela strandkanter: sandbotten runt all mark (strand.js) som går att gå på, vada i och simma från, och som andra spelare ser |
| 0.158 | Filip | Blackjackbord för sex spelare i casinot: bjregler.js och bjbord.js |
| 0.159 | Kevin | Ny grön buss från Blender, tomma startrutor på ICA, bilarna åker hem på natten och kommer tillbaka på morgonen, mindre nattrafik, SL-appen borttagen |
| 0.160 | William | Fiske med fem levels, Lindströms fiske, inventory (I), ombyggd småbåtshamn, enklare achievements-app och mobil |
| 0.161 | Kevin | Berglunds lastbilar från Blender efter bilder på de riktiga, de går att ta och köra med släp, och de fastnar inte vid ICA |
| 0.161 | Filip | Rätt motorljud för alla fordon, Tjuren blir inte lastbil och inga dubbletter av tagna bilar |
| 0.162 | William | Fordon: F överallt, R borta, NPC-bilar krockar med varandra, egen förare, finare fiskbilder, Berglunds lastbil återställd |
| 0.163 | William | Nytt garage i ICAs baksida med rullportar och Micke |
| 0.164 | Gilliniels | Båtsam Booty Lift. Betongport, slänter, kamera och vägmarkeringar vid 56:an. OKQ8, Xtreme Cargo och butikens fasad och startplats vid Båt-Sam. |
| 0.165 | Filip | Inget lagg vid blackjackbordet, trafiken går vidare när värden sitter i casinot |
| 0.166 | Kevin | Nya bilar i trafiken från Blender: sedan, halvkombi, kombi, SUV, pickup och skåpbil med nya hjul |
| 0.167 | Isak | RB1 är en rosa lackering till alla bilar i stället för ett klistermärke. Klistermärkena och fliken Märken är borta |
| 0.168 | Gilliniels | Båtsam Bootylift 2.0. Nedsänkt cykelbana, plana bilvägar vid macken och nytt stängsel vid infarten. |
| 0.169 | William | Taxistationen, Olles åkeri, tre taxibilar och tre dragbilar med levels, 15 lastbilsuppdrag, passagerare och släp synliga för alla |
| 0.170 | William | Vägen från Väsbyvägen över järnvägen till Södra Kvicksundsvägen i ett jämnt plan på gräsbank, rundare korsning, gatan vid taxistationen efter gatuvyn |
| 0.171 | Gilliniels | Burnout med W + S. Bakhjul, däckrök och motorljud syns och hörs även online. |
| 0.172 | Gilliniels | Rullande burnout. Styr sladden med A och D och tryck kort på S med gasen nere. |
| 0.173 | Oskar | Tältet från Isaks hus till Stensjöpärlan (`jobb.js`). Nio taxiuppdrag i `taxi.js`; de av Claude är märkta `auto:true` och delas ut efter de handskrivna. Växeln kraschar inte längre vid nästa uppdrag |
| 0.174 | Kevin | Olles åkeris tre lastbilar från Blender med inredning, förstapersonsvy, strålkastare och bromsljus som syns för alla |
| 0.175 | William | Ramsjö gård på nytt efter satellitbilder: ridhus man kan köra igenom, två stallar, skrittmaskin, rundkorall, ridbana, rasthagar, hästar, boningshus och infart |
| 0.176 | Filip | Götes fiskebåt vid Gösholmen: 5 minuter ut och in, 50 kr, fyra platser, finare fisk och lax |
| 0.177 | Oskar | Poliser vid vägen, fartböter, Mailkorg, Kronofogden och hjullås |
| 0.178 | Kevin | Berglunds lastbil fix: lastbilarna laggar inte längre när de åker |
| 0.179 | Oskar | Fartboten 50 kr, påminnelser varje minut, Kronofogden, inget hjullås |
| 0.180 | William | Stora Fiskeuppdateringen 2.0: Fiskopedia, tio nya fiskar, fiskespel i retrostil, båtar att ta och fiska från, simning utan att drunkna, golfdammar att bada i, fisket nollställt |
| 0.181 | William | Taxihändelser (`taxihandelse.js`), Olles åkeri på marken med sex släp och whiteboard, fast ordning på lastbilsuppdragen, släp som bromsar i stället för att fastna, nollställd taxi- och lastbilslevel, Tab-listan med lastbil, taxi och fiske, ruta för vilka som går med och lämnar, kartsymboler |
| 0.182 | William | Stora kartan som vektorer (`storkarta.js`) med djup zoom och legend, +1 HP och +1 stamina per level, achievements i hörnrutan för alla, Götes båt som öppet vatten, regelverk för fisket (`FISKEREGLER.md`, `fiskregler.js`) |
| 0.183 | Kevin | Bara en personlig bil per spelare: varje spelarbil bär sin ägares nummer (`ag`, sparas i `kvd.agare`), andras bilar är lånade (`P.fram`) och behåller sin design, gamla exemplar försvinner för alla. Musen snurrar kameran när telefonen är uppe |
| 0.184 | Oskar | Husköp i appen Hemnet och fem nya hus att gå in i |
| 0.185 | William | Fiske: för korta kast når fram till vattnet |
| 0.186 | Oskar | Hemnet med Mina hus, Sälj hus och Auktioner |
| 0.187 | Oskar | Hus mechanic |
| 0.188 | Oskar | Stensjöpärlan ombyggd efter verkligheten |
| 0.189 | Filip | Ny bil: Horisont GT med rak sexa och dubbelturbo, mjuk kaross, lack som speglar himlen och egna hjul. Kostar 800 kr |
| 0.190 | Filip | Tjuren och Horisont GT slår i varvstoppet och smäller när man håller W + S eller sladdar |
| 0.191 | Filip | Hårdare smällar i varvstoppet, nya motorljud hörs direkt efter en uppdatering |
| 0.192 | Oskar | Nya missions: Hampus Nemi |
| 0.193 | Kevin | Fps och laddning: `packa()` lägger ihop världens små högar per ruta om 300 m, marken i rutor om 432 m, gående folk ritas som ett nät med skelett (`slaIhop`), det som inte syns hoppas över (`SIKT`, `dolda`), nya områden byggs en ruta i taget, snön på marken ligger i shadern (`patcha` i vader.js), skärpan sänks vid svagt grafikkort (`SKARPA`), gläntorna i ett rutnät (`D.noTree`), filerna hämtas samtidigt. Nytt material som bara skapas under spelets gång: lägg sorten i `prov` sist i world.js, annars hackar det första gången |
| 0.194 | Oskar | Stensjöpärlan: de två husen mot vattnet har en våning till, ny strand med stigar, stenkaj, två båtbryggor med fem båtar, röd bod, stenar, träd och buskar (`stensjostrand.js`). Olle meckar med sin båt vid bryggan och tar med upp till fyra på en tur runt Kvicksund (`ollebat.js`) |
| 0.195 | Kevin | Bilskroten i hallen vid Heidelberg (`skrot.js`): man får inga pengar, tiderna står i `rita`, det som skrotas skickas som `sk` i `myState`, ingång via `tillSkroten` i `game.js`. Fiskopedia live (`pediaLive` i `fiskopedia.js`), fiska med telefonen uppe (`friHand` i `game.js`), spöet syns i handen i stället för telefonen (`KVFISKE.hand`). Inga lastbilar på Tumbovägen (`farKora` med ruttens nummer i `drive.js`), och gästernas trafik nollställer egna ärenden (`follow` i `world.js`) |
| 0.196 | Kevin | Titta uppåt: `P.look` går till -1,25 (`UPP` i `game.js`). Förstaperson lutar med `uppLut`, tredje person vrids med `uppVrid` när kameran är nere vid marken (`world.js`) |
| 0.197 | Filip | Ett mysterium i flera steg med ett achievement (`sixten.js`) |
| 0.198 | Kevin | Micke kommer med den beställda bilen på en Mälaren XL, lastar av den och kör hem. Synkat för alla (`mx` i läget: plats, fart, flak, last). Modell 5 och 8 körs fram som förut |
| 0.199 | Oskar | Utanför Stensjöpärlan: tre röda garagelängor med solceller, spjälstaket, gatan längs 56:an, parkeringen med rutor, tallar, lövträd, häckar, planteringen med stenar, fackverksmasten och skyltar (`stensjogarage.js`). De gamla hårdkodade garagen i `world.js` är borta |
| 0.200 | Filip | Mysteriet ombyggt: fem kapitel, filmscener, fler pussel, nya platser i skogen och ett achievement till (`sixten*.js`) |
| 0.201 | Filip | Mysteriet större: nya steg, tips och karta i boken, vägvisare, ny musik, väder och ansikten i filmscenerna (`sixten*.js`) |
| 0.202 | Filip | Fyren på Kattskär: en berättelse i nio kapitel med sju spelbara minnen, journal, fyra achievements och en sak i handen som alla ser (`fyr*.js`, `ly` i läget) |
| 0.203 | Oskar | Vågorna följer vädret: stilla när det är lugnt, över två meter i storm (nytt val i väderappen). Båtar följer vågorna och gör svall, Coral Ivory störst. Mörkare Mälarvatten, gräs, kantig himmel, tät skog runt Ica och 123 buskmarker från OpenStreetMap |
| 0.204 | Oskar | Vattenuppdatering: båtar och vattenskotrar lättar från vågorna, landar med stänk och tappar lite fart. Alla som går och cyklar har ett ärende (`arenden.js`), och laserkontrollerna är ovanligare |
| 0.205 | William | Kvicksundsgruppen i mobilen: spelarna lägger upp text och bilder, gillar och kommenterar (`grp`, `grb`, `grk`, `grl`, `grd`, `grq` i `KVM.x`). NPC:erna skriver slumpade inlägg som räknas fram ur rummets klocka, och reagerar på fart förbi Grillen, klippta elskåp, Coral Ivory som passerar och den som dricker så mycket att hen stupar |
| 0.206 | Oskar | Båtar och vattenskotrar glider upp på sanden, fastnar på land och kommer loss med S. Hårt stopp är det kvar mot stenar, bryggor, kajer, klippor, hus, träd och vägar |
| 0.207 | Filip | Fyren på Kattskär: låg musik i samtalen, läs igen det som sagts (U), journalen överallt (J/I) och en rättad spak (`fyr*.js`) |
| 0.208 | Kevin | Militärkonvojen: fyra eskortbilar och en lastbil kör väg 56 var 10:e minut, soldater som flyttar avspärrningarna, gripen och 5 minuter på Hällbyanstalten om man stoppar den (`konvoj.js`) |
| 0.209 | Kevin | NPC-bilarna kör inte igenom varandra: de tittar framåt längs sin väg och väjer i korsningar, svängar och vid vägslut (`vajning` i `drive.js`) |
| 0.210 | Kevin | Militärbilarna: soldater på platserna, riktiga dörrar från Blender som öppnas när de kliver i och ur, och den gripna syns i bilen. Räknas ur rummets klocka, så alla ser samma sak |
| 0.211 | Kevin | Mindre lagg: delar med samma form ritas i en omgång (`bunt.js`) och bara det som syns gås igenom varje bild. Uppmätt cirka 5–40 % kortare tid per bild beroende på plats. Resan till Hällbyanstalten går inte att hoppa över |
| 0.212 | Kevin | Ljuset är dygn (20 min dag, 10 min natt) från början. Cyklarna vid ICA står mot väggen under affischerna |
| 0.213 | Kevin | Kalender i telefonen. Med ljuset Dygn 20+10 följer telefonens klocka, datum och veckodag dygnet i spelet, räknat ur rummets klocka |
| 0.214 | Kevin | Kalendern visar bara veckodagen och har tagit Tims plats på telefonens första sida. Tim nås från Kontakter |
| 0.215 | Kevin | Flyguppvisning med sju plan över Kvicksundsbron varannan fredag klockan 12, fem minuter lång och lika för alla. Klicka på en dag i kalendern för att se vad som händer. Admin ställer dag och klockslag för hela rummet |
| 0.216 | Kevin | Flyguppvisningen: planen flyger runt 780 km/h i stället för 320 och gör fler manövrar, fortfarande fem minuter |
| 0.217 | Oskar | Himlen är en slät färgskala i stället för en kantig kupol, och kantiga moln fortsätter hela vägen bort mot horisonten. Himlen ritas först, så att flygplan alltid syns framför molnen (`himmelpoly.js`) |
| 0.218 | William | Saker som går sönder (krossbart.js): skyltar, vägpinnar, brevlådor, soptunnor, lyktstolpar och små träd i hög fart. Rätt krock för stenar, mjuka buskar. Hjul, ratt och armar svänger för alla. |
| 0.219 | William | Blommor (natur.js), tätare gräs, 4 600 små mjuka buskar längs vägarna (gronska.js), 17 parkerade bilar vid Stensjöpärlan. |
| 0.220 | William | William: båtar på släp, ny baksida hos Båt-Sam |
| 0.221 | William | Låsta bilar, priser, racinglevel och personlig bil |
| 0.222 | William | Verkstaden i garaget: menyer, köp, uppgraderingar, fälgar och tuta |
| 0.223 | William | Fartböter och tp pausade, Micke kommer direkt, körbara sandkanter (`D.sandpa`), konvojen två gånger i veckan (`starten` i `konvoj.js`) |
| 0.224 | William | Tåg efter klockan, nytt persontåg, godståg, bommar vid åtta plankorsningar (`tag.js`) |
| 0.225 | William | Tätare trafik (`fleet` i `drive.js`), mopedgäng och avkastning (`avkast.js`), båtar (`sjotrafik.js`) |
| 0.226 | William | Hoppet vid Stensjöpärlan (`stensjohopp.js`) |
| 0.227 | William | grabbarnas utseenden och klubbhuset |
| 0.228 | William | nya taxiuppdrag |
| 0.229 | William | Bilsalongen |
| 0.230 | Oskar | Suprise (`rpg.js`) |
| 0.231 | William | Street racing: tio race på tid |
| 0.232 | Oskar | Garagelängan vid vattnet och Odd Jenny's efter gatubilder |
| 0.233 | William | Enklare skärm, Hjälp, dygn efter riktiga klockan, bron öppnar :10 och :40, knapp vid racingbanan |
| 0.234 | William | Kvickan Customs i stället för garaget, Lämna verkstan, spelet minns var man var |
| 0.235 | William | Ny krockfysik (bilen vrider sig runt stolpar, tippar över räcken, tyngre i luften), bensinmacken kan explodera, trafiken kör runt eller puttar undan det som står i vägen, lägre ramp och bredare bord, gå- och körbar stenkant |
| 0.236 | William | Alla båtar vid Båt-Sam är riktiga släp (`UPPLAG` i `batsam.js`), vattenskidor och badringar efter båtarna (`drag` i `sjotrafik.js`), folk ombord, och passageraren hör till bilen i stället för till föraren |
| 0.237 | Oskar | Riktiga höjder från Lantmäteriet runt Södra Kvicksundsvägen, husen i Blender efter gatubilder, större grusbacke, och figuren Mannekängen (`m2m.js`) |
| 0.238 | William | Taxisamtal, serverrekord på alla race och nya achievements |
| 0.239 | William | Navet och Azitas Salong är riktiga rum man går in i, med ställ per plagg, frisörstolar och inzoomning (butiker.js) |
| 0.240 | William | Vapen med sikte över axeln, en vapenhandlare, slag som låser på den närmaste och 25 % (max 250 kr) mindre pengar när man dör (vapen.js) |
| 0.241 | Oskar | Gatan mot Tegelviken: fyra hus och tre garage efter gatubilder, murar, häckar och stenlagda infarter (`sodravillor.js`) |
| 0.242 | Oskar | Ducka med Z, mannekängen med alla frisyrer, kläder och kroppsval, rakare rygg i springet |
| 0.243 | Oskar | Gäddvägen, Sundbyviksvägen och Ringvägen i Tegelviken: 37 hus och garage efter gatubilder, murar, häckar, staket och infarter (`tegelvikenhus.js`) |
| 0.244 | Oskar | Tegelvikens skola ombyggd efter gatubilder, kiosker på skolgården och panncentralen (`tegelvikenskola.js`) |
| 0.245 | Oskar | Tegelvikens skolgård: stora stenen som man kan klättra på och ramla ner från, lekplats, basketplan, pingisbord och picknickbord (`tegelgarden.js`) |
| 0.246 | Oskar | Kameran hoppar inte när man slår (`las` i `vapen.js`). Mjuka vägar: prov på Södra Kvicksundsvägen förbi nr 27 och korsningen med Gösvägen (`vagar.js`). |
| 0.248 | Oskar | Spark i stället för slag bredvid bilar, väggar och stolpar. Cyklister och spelare på cykel eller moppe sparkas av. Slag bakifrån: fotgängare slungas framåt och faller på mage direkt, utan att vända sig om. Framifrån faller de bakåt som förut. Fotgängarna reser sig mjukt. Gäller också spelare, efter tre slag (`life.js`, `game.js`, `world.js`). 0.247 är reserverad för marken vid ICA. |
| 0.249 | Oskar | Testområde bakom gul tejp på Stensjöpärlan (`testband.js`): asfalt med struktur, grus och mjuka skuggor (`mark.js`), träd med löv och barr (`lov.js`) och stammar med bark (`stam.js`), fem hus med tegel och takpannor (`fasad.js`), höstlöv, rök och ljud (`mys.js`) och större grästuvor (`grastuva.js`). Det nya ritas bara när man är innanför. |
| 0.250 | Oskar | Bygg egna vapen i vapensmedjan (`vapensmedja.js`), från startsidan eller hos smeden hemma hos Tommen (de vanliga vapnen säljs kvar i Markus garage, och Tommens dörr är alltid öppen). Fyra stommar (gevär, raketkastare, pulskanon, strålkanon) med delar efter Loadout, skjutbana, ritningar och tre egna platser. Delar och siffror i `vapenbygge.js`, modeller i `vapenmodell.js`, allt som flyger i `vapenskott.js`. Raketerna spränger bilar bara om `PAKOPPLAD` i `rpg.js` slås på. Rättat: en tagen bil har sin egen skada (`P.loan.dmg`), så den egna bilens skada följer inte med. |
| 0.251 | Oskar | Rullning och ny duckning på mannekängen (`KVMANNE.rulla` och `KVMANNE.duck` i `m2m.js`, `rulla()` i `game.js`, `rl` i nätet), Ctrl duckar i helskärm med låsta tangenter, och en fråga innan Ctrl+W stänger sidan (`game.js`). |
| 0.252 | William | Polisjakt med stjärnor (snut.js), dödsskärm och vårdcentral vid Odd Jenny’s (vard.js), sedlar på marken när man dör (sedlar.js), billigare och svagare vapen, inga volter över räcken |
| 0.253 | William | Tennis på padelbanan och basket vid Tegelvikens skola, mot bot eller kompis. Golf mot kompis. Inbjudningar och ställning per person. Byt personlig bil hos Micke. Achievement added. |
| 0.254 | William | Barn på Tegelvikens skolgård och grusplanen. Lekplats längst norrut på Gäddvägen. Fotboll vid KSK, vindsurfare och passagerarplan. |
| 0.255 | William | row |
| 0.256 | William | row |
| 0.257 | Oskar | Knappen Bygg vapen är borta från startsidan (`index.html`, `game.js`). Man bygger egna vapen hos smeden hemma hos Tommen. |
| 0.258 | Oskar | Nya gräset och asfalten på hela kartan (`mark.js`, `natur.js`, `vagar.js`). Gruskanter, hjulspår och skuggor vid hus ritas av grafikkortet i en mask på 320 m runt spelaren. Knappen Grafik på startsidan byter mellan Hög och Låg direkt (`kval` i `mark.js`, sparas i `kvd.grafik`). |
| 0.259 | Oskar | De nya träden på hela kartan i Grafik Hög (`lov.js`, `plantera` och `fjarr` i `world.js`). Inom cirka 95 m från kameran ritas de nya träden i rutor om 48 m, längre bort de gamla. Grafik Låg stänger också av det nya innanför tejpen på Stensjöpärlan. |
| 0.260 | William | `jobb.js` (`VANTA`), `snut.js` (`BROTT`, `STEG`, `BILAR`), `polis.js` (`PETERPL`), `taxi.js` |
| 0.261 | Oskar | Google-konto: inloggning och sparning i Firebase (`konto.js`, `kontolagg.js`, `moln.js`, `firestore.rules`, läs `GOOGLE-KONTO.md`). Allt i webbläsaren som heter `kvd.` följer med, utom det som står i `BARA_HAR`. Skärmen Gör din gubbe vid första inloggningen (`nygubbe.js`). |
| 0.262 | Oskar | Löv på marken och löv som faller under alla lövträd (`mys.js`, 65 m ut), och buskar och häckar med lövklumpar (`lov.js`, 80 m ut) i Grafik Hög. De nya träden ritas 130 m ut (förut 95), även trädgårdsträden (`tree` i `world.js`). Buskarna går sönder som förut: de nya bitarna ligger i gruppens lista i `krossbart.js`. |
| 0.263 | William | Fest hemma hos William (`fest.js`), tio nya fiskar och nya fiskeområden, fiskekarta (`fiskekarta.js`), hemligheter tillagda |
| 0.264 | Oskar | Sparken: knät lyfts, benet slungas ut och viks in (0,7 s, träff efter 0,24 s; `SPARK` i `life.js` och `SPARKT` i `game.js` hör ihop). Mannekängen gungar mindre med huvudet, och det man håller i följer dess egen hand (`m2m.js`) |
| 0.265 | William | Husen längs Rasholmsvägen som i verkligheten (form, läge, tak och färg), Tims hus extra fint |
| 0.266 | William | Skarven mellan kartdelarna lagad (band med riktiga höjder) och kullarna i den gamla delen rättade (`hojder.js`) |
| 0.267 | Oskar | ICA Bron utifrån i Grafik Hög (`icabron.js`, `ica-*.jpg`, `ica-saker.bin`, material från Poly Haven). Det gamla huset (`icaUte` i `platser.js`) visas i Grafik Låg, och krockytorna och insidan är samma i båda. |
| 0.268 | Oskar | Hela mannekängen är 10 % mindre (`MINDRE` i `life.js`, via `r.langd`, så kamera, vapen och säten följer med). I bilar och på mopeder är storleken som förut. Stegen räknas efter längden (`m2m.js`), och sitthöjden i båtarna följer längden (`life.js`, `world.js`) |
| 0.269 | William | Vapnen låsta, kill-lista, ICA med obetalda varor, "Följ en spelare" borttagen |
| 0.270 | William | row |
| 0.271 | William | row |
| 0.272 | William | Hästar man kan rida på Ramsjö gård och Tommens tennisplan |
| 0.273 | Oskar | Mannekängens ansikte i low poly efter GNM Head från Google (`ansikte.js`, `ansiktsdata.js`), blinkar, skägg och smink är färg på ytorna. Axlarna svänger mindre (`LUGN.axel` och `LUGN.arm` i `m2m.js`). Staminan är 200 i stället för 100 (`BASE.st` i `game.js`) |
| 0.274 | William | Sex nya taxiuppdrag, ett nytt stall och fler hus som liknar verkligheten |
| 0.275 | William | Tre nya taxiuppdrag, kratern vid macken (`mack.js`, `D.hal` i `terrain.js`), eld och rök syns igen (`rpg.js`) |
| 0.276 | Oskar | Folket på kartan är mannekänger: `person()` och `azitasSlump` i `life.js` byts mot ett enda nät (`folkM` i `m2m.js`) när man kommer nära, bussfolket med `stillbild`. Namngivna görs med `KVnpc()`. Gäller bara Grafik Hög, i Låg har folket den gamla stilen (`folkVal`, `KVnpcSt`). Kvar som förut: folkmassorna i `ladfolk.js`, barnen på skolgården, folket inne på Papas, matroserna, soldaterna, Göte, Olle på båten och blackjackdealern. Mannekängens kropp (`kropp` i `m2m.js`) är sammanhängande former där hörnen vid lederna följer två ben, och huvudet är `HUVUD` gånger större, utom i bilar (`userData.trangt`) där taket är lågt. Slagen låser inte längre på mål (`las` i `vapen.js`, `sparkMot` borttagen). Håret låg en bild efter ansiktet, nu ställs skelettet före `bunt.js` |
| 0.277 | William | Resten av husen på Nyckelön och i södra Kvicksund (form, tak, tomter, pooler, träd, häckar) efter flygbild och Street View (`nyckelhus.js`). Tio nya NPC-bilar (`vardagsbilar.js`), 143 av dem på uppfarter (`BILAR`). Kvar: väggfärg på de drygt 200 hus som inte syns från vägen i Street View, de har en trolig färg |
| 0.278 | William | Alla uppfarter har öppning i häckar och staket (`oppen` på `D.entries`, `nyaTomter` i `nyckelhus.js`). Bilar på uppfarter står inte i varandra |
| 0.279 | Oskar | Resten av folket är mannekänger i Grafik Hög: `KVmanna(r,{st,farg,extra,hatt})` i `life.js` lägger en mannekäng på en gubbe som redan är byggd (`farg` = egna färger på delar av kroppen, för väst, shorts och badkläder). Folkmassorna i `ladfolk.js` och barnen i `barn.js` lånar mannekänger av `KVmassa`, runt 26 på en gång (`MASSN`), och resten ritas som lådor. Soldaterna i bilarna är stilla nät (`KVmanneStill`). Kvar som förut: förarna i trafikens bilar, som är gjutna i bilen, kunderna i pizzaspelet, som är tecknade, och den som soldaterna har gripit. Mannekängens huvud och överkropp gungar mindre när man går och springer (`LUGN` i `m2m.js`). |
| 0.280 | Oskar | Mission |
| 0.281 | Oskar | Allt runt ICA-bron i Grafik Hög (`piren.js`): modeller byggda i Blender av `bygg-piren.py` (`piren-saker.bin`) och ytor från Poly Haven (`pir-*.jpg`). Övriga lådor i området får rundade kanter och en yta efter sin färg. Det gamla visas i Grafik Låg, och krockytorna är samma i båda. |
| 0.282 | Oskar | Slagen når fram: armen går in mot mitten och upp mot hakan (förut 25–30 cm vid sidan om), mannekängens armar följer slaget direkt (`KVMANNE.slag`), ett kort steg rakt fram (`P.punch.steg`) och träff inom 1,1 m i stället för 1,6. Fotgängare som slår tillbaka går närmare. Ryggsäcken följer barnens längd (`arenden.js`). |
| 0.283 | Isak | Uppdraget "Hjälp en gooner" hos Hampus (`gooner.js`): sex filmer med filmkameran i `sixtenfilm.js`, Erica i röda tornet, fönstret i kontrollrummet som går att öppna (`TORN.fonster`), Olles båt som filmbåt (`filmbat` i `ollebat.js`). Går att spela om, XP bara första gången. |

## Omgångar

### Omgång 1 – 0.24: multiplayer-fixar och grabbarnas hus (klar)
Det här kom från testet med åtta spelare.

**Moppen**
- [x] Det finns en enda moppe, och den står vid ICA.
  - Den som har hoppat ur sin bil kan gå och ta den, åka runt och ställa av den någonstans. Då står moppen kvar där, för alla.
  - Buggen där de andra inte såg moppen där man ställt den är lagad i 0.29.
- [x] Andra spelare ser att man sitter rätt på moppen. Förut satt man konstigt hos de andra, fast det såg normalt ut för en själv.
- [x] Andra ser när man stegrar moppen.

**Båten**
- [x] Alla ser varandra köra runt med båttrailern.
- [x] Sitter man i en båt ser alla andra att man sitter i båten.

**Rummet**
- [x] Tims SMS om bron når alla i rummet. Förut fick bara en person dem.
- [x] Rumskoderna har två tecken i stället för fem. Det är bara vi som går med i varandras rum.

**Namn och patch notes**
- [x] Gåsholmen heter Gösholmen.
- [x] Patch notes visas när man kommer in i spelet. Bara den senaste versionen visas.

**Grabbarnas hus** blev platser på kartan och startplatser:
- [x] Tims hus, Rasholmsvägen 28.
- [x] Williams hus, Backastigen 4.
- [x] Willes hus, Sandbadsstigen 8.
- [x] Olles lägenhet, Kvicksundsstigen 6.
- [x] Anderssons hus, Sundbyviksvägen 19.
- [x] Kevins hus, Laxvägen 7.
- [x] Markus hus, Paradisvägen 18.

### 0.25–0.26: kartan och husens lägen (klar)
- [x] Husen ligger på rätt ställe efter Williams koordinater från Google Maps.
  - Kevins hus: 59.444111, 16.319069.
  - Anderssons hus: 59.449314, 16.339989. William har kollat: rätt.
  - Willes hus: 59.466686, 16.294766. Platsen är rätt, men huset ser inte rätt ut. Det är helt nybyggt.
  - Markus hus: 59.464128, 16.302053.
  - Tims hus: 59.461403, 16.326579. Det är huset rakt fram där Rasholmsvägen tar slut, beigt med mörkt tak.
- [x] Kartan var rörig när alla namn syntes samtidigt. Nu syns de stora områdena utzoomat, och när man zoomar in tonar de ut.
  - Grabbarnas hus, Isaks hus, OL:s hus, Watts gård, racingbanan och de andra små landmärkena tonar in när man zoomar in.
- [x] Tumbo vägskäl är borta från kartan.
- [x] Nyckelön står lite högre upp och lite mer åt höger på kartan.
- [x] Olles lägenhet är vid den port i Stensjöpärlan som William visade på bild: porten mitt på det södra huset, med tak över.
- [x] Hela namnet syns på brevlådorna. Förut kom inte hela namnet med.

### 0.28: ett enda rum för alla (klar)
- [x] Det finns ingen värld för en spelare längre. Alla som spelar hamnar automatiskt i samma rum. *(förslag från William)*
  - Man behöver aldrig skriva en rumskod eller trycka "gå med".
  - Första gången frågar spelet efter ditt namn.

### Omgång 2 – från 0.29: grabbarnas hus och gator (viktigast nu)

**Laga först**
- [x] **Moppen syns inte där den ställts.** *(förslag från William)* Lagad i 0.29.
  - Det som fungerar nu:
    - De andra ser att jag åker moppen.
    - De ser när jag stiger av.
  - Felet: när jag har ställt ifrån mig moppen ser de inte moppen där jag ställde den.
  - Den parkerade moppen ska synas på rätt ställe för alla i rummet, och de ska kunna gå dit och ta den.
  - Orsaken: spelet skickade platsen där man tog moppen, inte där den stod. Nu skickas den riktiga platsen (`myState` i `world.js`).
  - Tar någon annan moppen medan man är borta från den, står man till fots vid sin egen bil igen (`KVlostRide` i `game.js`).

William: "jag vill ha uppgraderade hus av alla grabbarna".

**Varje hus ska bli likt det riktiga.** Kolla på Google Maps, Street View och satellitbilder:
- Hur ser huset ut? Form, färg, tak, fönster, altan och staket.
- Var har de träd?
- Var har de gräs?
- Var står bilarna?

**Husen, i den här ordningen:**
- [x] **Markus hus**, Paradisvägen 18. William: "väldigt viktigt". Klart i 0.30:
  - ljusgult enplanshus med mörkt valmat tak, frontgavel med halvmånefönster, glasparti med markis, täckt veranda med vita stolpar;
  - stenlagd uppfart med stenmur och rabatt, gult dubbelgarage med vit port, förrådet med "18", svart brevlåda, soptunnor, flaggstång, bil på uppfarten;
  - hög klippt häck runt tomten, gräsmattan på hörnet mot Paradisvägen med stora runda träd och en släpvagn under presenning.
- [x] **Anderssons hus**, Sundbyviksvägen 19. Klart i 0.31:
  - vitt trähus i ett och ett halvt plan med rött tegeltak, frontkupa med balkong på vita stolpar och halvrunt fönster, veranda med räcke, svart dörr, lampor och "19";
  - grusuppfart längs en hög tujahäck med två bilar, vitt garage med rött tak längst in, sidoingång med trappa, altan med glastak på baksidan;
  - gräsmatta med stenkant, gång till entrén, runda buskar, rödbladig buske och häck mot norr.
- [x] **Kevins hus**, Laxvägen 7. Klart i 0.32:
  - grått enplanshus med stående panel, vita knutar och fönster, brungrått tak med svart skorsten, parabol och antenn;
  - lägre flygel mot söder med egen dörr, litet gaveltak på två vita stolpar över entrén, vit dörr, värmepump, uteplats med bord och stolar;
  - stenlagd gång med pollarlampor, svart brevlåda, upphöjd rabatt med stenar, buskar, uppfart längs häcken mot nummer 9 fram till garaget, trädäck på baksidan, skog bakom.
- [~] **Willes hus**, Sandbadsstigen 8. Hoppas över (William bestämde det i 0.33). Det är nybyggt, så Google-bilderna kan vara gamla.
- [x] **Williams hus**, Backastigen 4. Redan klart (William bekräftade det i 0.33).

**Gatorna:**
- [x] (0.265) **Rasholmsvägen** snyggare och med finare hus, hela biten ända bort till där Rasholmsvägen möter Maxtavägen. Tims hus ingår.

**Stensjöpärlan och Olle:**
- [x] Olles mamma står utanför lägenheten som en NPC. Hon ger uppdrag, se Omgång 8. (0.255)

### Omgång 3: köra överallt där man ska kunna köra
- [x] Sänk cykelbanan under 56:an och rätta grindarna vid Båt-Sam. Klart i 0.168.
- [x] Viadukten vid Båt-Sam och bensinstationen efter Street View, flygbild och foton. Klart i 0.164.
**Piren**
- [x] Anslut trottoaren till entrén och jämna till vägkanten vid cykelbanan mot stationen. Klart i 0.78.
- [x] Parkering och gångväg vid Piren och Papa Jun efter Street View och flygbild. Klart i 0.77.
- [x] Piren, alltså betongblocket, ska vara hård, så att man kan köra ut på den med bilen. Klart i 0.34: `piren(D)` i `platser.js` lägger ett golv med pirens form på 2,7 m (`addPolyPad`, golv med valfri form), och räcket mot vattnet stoppar bilen.

**Under stationen och bron**
- [?] Passagen under tågstationen och under bron ska fungera, så att man kan gå och köra under bron från båda sidorna.
  - Just nu är den trasig: det är bara vatten i vägen och "lite allt möjligt".
  - Testat i 0.34: cykeltunneln under järnvägsbron och Kvicksundsbron (Kevins, `KVPIR.PATH` i `game.js`) går att köra igenom åt båda hållen, utan vatten i vägen. Den gamla stationstunneln (`D.passage`) är borttagen. Väntar på att William säger om något fortfarande är trasigt och i så fall var.

**Tågbron och gång- och cykelbanan**
- [x] Man ska kunna köra bil på tågbron. Klart i 0.35: `tagbron(D)` i `platser.js` lägger golv längs järnvägsbron på 4,82 m och kanter som håller kvar bilen. Klaffen är golv bara när den ligger nere. Över cykeltunneln gäller golvet bara den som kommer uppifrån (`P.alt` sparas i `game.js`). Vattenplasket hoppar över golv (`PL.walk`).
- [x] Man ska kunna köra bil på gång- och cykelbanan. Nu åker bilen bara igenom den. Klart i 0.51 (Isak):
  - Cykelbanorna från kartan (`D.cycles`) är egna bitar i rutnätet i `game.js` (listan `c`, lager `-i-2` som när de ritas i `world.js`). Trafiken och startplatserna använder dem inte.
  - På cykelbanan räknas marken som asfalt (bilen bromsas inte som i gräset).
  - Cykelbroarna vid Trafikplatsen (rampen upp från söder längs Södra Kvicksundsvägen, ca 6,4 m upp, över Riksväg 56) och vid Tumbo bär bilen. Bilar på vägen under kör fortfarande under bron.
  - Kör bilen redan på cykelbanan stannar den där och hoppar inte över till vägbron bredvid (`P.onCycle`). Räcken som i kartdatan ligger mitt på cykelbanan krockar man inte med när man kör på den.
  - Kanterna på en upphöjd cykelbana håller kvar bilen, som på andra broar. Där bilen ändå kommer av, faller den ner i stället för att sväva.
  - Hoppas över: cykelväg 0 (Kevins tunnel vid Piren), 3 (samma som Grilltunneln), 29 och cykelfält som bara är målade på vägen.

**Vägräcken och hus: inga oändligt höga väggar**
- [x] Vägräckena ska vara lika låga som de är på riktigt. Klart i 0.46: i luften mer än 0,9 m över marken krockar bilen inte med vägräcken eller vägkanterna på broar (`over` i `game.js`).
  - Nu har de en osynlig vägg som är oändligt hög. Man kommer aldrig över ett vägräcke, inte ens i luften ovanför det.
  - William, igen: det gäller fortfarande och måste ändras.
  - Man ska kunna komma över vägräcken. Vägräcket ska bara stoppa bilen upp till sin riktiga höjd.
- [~] Husen ska inte heller ha oändligt höga hitboxar. *(förslag från William)* Delvis klart i 0.46: hus stoppar bara upp till 6,5 m, andra fasta saker upp till 4 m (eller sin egen höjd, det sjätte talet i `D.fixtures`; pirens räcke 1,3 m, tågbrons kanter 1,2 m). Kvar: landa på hustaket.
  - Hitboxen ska vara själva huset: väggarna upp till taket, och taket.
  - Får man upp så mycket fart att bilen flyger över ett hus, ska man kunna landa på hustaket.

**Hopp: bron som fastnar och rampen på Piren** *(förslag från William, 0.46)*
- [x] Kvicksundsbron kan fastna i öppet läge, så mycket öppet som det går utan att klaffen blir en vägg. Klaffarna stannar på ca 25 grader (precis under vägg-gränsen 26 grader), så att man kan köra upp och hoppa över glappet.
  - Tim: man kan be honom öppna bron, stänga bron och ”krascha bron”. Stänga när den har fastnat = han lagar den.
  - Slumphändelse: i stället för fartyget ibland (ungefär var tredje gång) fastnar bron. Tim skickar SMS till alla: bron har fastnat i öppet läge, akta er. Den lagas av sig själv efter 4 minuter.
  - Online: värden bestämmer, och läget skickas till alla (`kb` har ett tredje tal, 1 = fastnat).
- [x] **Det röda tornet på Kvicksundsbron som i verkligheten, och man kan gå in.** *(förslag från Isak)*
  - Ny form efter Street View (juli 2026): smalt rött schakt mot gångvägen, större överdel som skjuter ut åt söder och öster, fönsterband, två balkonger, spiraltrappa, staket och den höga masten. Resten av bron är orörd.
  - Man går in genom den grå dörren på gångvägen, uppför trapporna, förbi maskinrummet och upp till kontrollrummet. Dörren till balkongen går också att gå ut genom.
  - Kontrollrummet: massor av paneler med blinkande lampor, och fyra gamla skärmar som flimrar. De visar bron från ICA, tågbron, bron från Stensjöpärlan och husvagnen vid Grillen (med REC, som en inspelning).
  - Skärmarna visar spelet på riktigt (`brotorn.js`), men bara när man är uppe i tornet, så att spelet inte blir långsamt för andra.
- [x] Hoppramp på Piren, så att man kan hoppa över Mälaren mot Stensjöpärlan. Williams idé: ett trasigt bord eller en parkerad lastbil med ramp. Det blev en stålramp vid kanten, en orange lastbil parkerad bredvid och ett trasigt picknickbord. Ungefär 135 km/h vid rampen räcker till andra stranden.

**Tunnlarna**
- [x] Kör man i hög fart upp ur en tunnel under en väg, till exempel den vid Kvicksundsvägen, ska bilen kunna ta luft. (0.255)
  - Tunneln är bra gjord, men nu är bilen "limmad i backen" på vägen upp.

**Marken**
- [x] (0.266) Gör om topografin en gång till.
  - I Nyckelövägens stora uppförsbacke finns det ett hål.
- [x] (0.266) Laga skarven mellan Williams gamla kartdel och Kevins nya.
  - Där Williams karta tog slut låg marken 20 m över vattnet. Spelet drog ner den från 20 m till 0, så hela kartan lutar kraftigt ner mot vattnet.
  - Den nya kartan räknade inte med att den egentligen ska ligga 20 m över vattnet.
  - Nu går det en stor nedförsbacke längs kanten, genom hela kartan från vänster till höger.

**Golfen**
- [x] Golfbanan fungerar inte längre, och det går inte att spela golf. Laga det. Klart i 0.64.

**Tekniskt**

### Omgång 4: alla fordon blir saker i världen
**Fordon som saker**

**Trafik och liv i stan**
- [x] William, 0.91: inga SL-bussar i trafiken, de är en egen enhet som åker runt. Moppar och fyrhjulingar ska vara mer ovanliga än bilar och lastbilar, och ibland kommer en golfbil. Sedaner, pickuper, lätta lastbilar och stora lastbilar är vanligare och kör längs 56:an. På småvägar och vanliga vägar kör bara sedaner, SUV:ar och kombis. På gångbanorna går det lite människor och cyklar lite människor. Mer liv i stan. Klart i 0.91.
  - Moppar, fyrhjulingar och golfbilar kör ibland på småvägarna (de passar inte på 56:an).

**Länsbussen**
- [x] William, 0.92: SL-bussen ska vara väldigt detaljerad. Den ska ha fönster så att man ser igenom den, det ska sitta människor på den, man ska kunna gå på den (med E eller genom dörrarna) och sätta sig på en stol. Kidsen som går mellan ICA och skolan ska vara samma för alla, nu ser var och en sina egna. Klart i 0.92 (`busRig` i `world.js`, `boardBus` i `game.js`).
  - Kvar: gå omkring inne i bussen, och de andra i rummet ser inte att man sitter på bussen.

**Liv vid ICA**
- [x] William, 0.98: vissa bilar som kommer från 56:an kör in på ICA och stannar på parkeringsplatserna. Föraren går in i butiken och köper något, verkligen in i butiken, så att det blir mer liv. Lägg också till fler NPC:er som går runt lite överallt, framför allt på cykelbanorna. Klart i 0.98 (`KVTR` i `game.js`, `life.js`).

**Berglunds Åkeri och dubbletter**
- [x] William, 0.97: alla Berglunds Åkeris lastbilar ska vara vita, vit hytt med vitt släp, och det ska stå Berglunds Åkeri i röd text i skrivstil på släpet. Gärna en snyggare design som liknar deras riktiga lastbilar i Eskilstuna. Klart i 0.97 (`trafficRig`).
- [x] William, 0.97: bilar dupas när vi hoppar in i samma bil samtidigt och snor den. Se över varför och gör så att de inte dupas. Nu får bara den som hann först bilen. Klart i 0.97 (`claim`).
- [x] William, 0.97: servern är full av dupade bilar. En hemlig röd knapp på baksidan av Papa Jun där det står "Reset NPC:er och bilar" återställer alla NPC:er och bilar för alla i rummet, men inte XP och level. Klart i 0.97 (`KVresetWorld`).

**Bron och tunneln vid Piren**
- [x] William, 0.96: passagen under bron mellan stationen och Piren buggar. Man kan inte gå över den, för spelet tror att det är ett stup, och när man kör över den flimrar kameran och guppar ner. Gör tunneln under och vägen över hårdare och fasta. När man hoppar över bron följer inte kameran med bilen, den sitter fast i vägens höjd, den ska hoppa upp med bilen. Tågbron i öppet läge har ingen hitbox, och gång- och cykelbanan över bron har ingen hitbox, varken öppen eller stängd. Där åker man bara igenom. Klart i 0.96 (`KVPIR.top`, `trainLeaf`, `tagbron`).

**Olle och kidsen**
- [x] William, 0.95: kidsen som går mellan skolan och ICA får en hitbox så att man kan köra på dem och de blir som bowlingkäglor. Killen som går mellan Stensjöpärlan och ICA får en namnskylt: Olle. Han går in på ICA, köper en dubbelnugge och hälsar på ICA-Jocke. Jocke säger "Hej Olle, hur har din dag varit?" och Olle svarar "Håll käften, ge mig min dubbelnugge." Sedan tar Olle dubbelnuggen. Olle får också en hitbox så att man kan köra över honom, och sedan kommer han tillbaka. Klart i 0.95 (`tallTick`, `pinHit` i `life.js`).

**Hälsa, stamina och skills**
- [x] William, 0.93: en health bar längst ner på skärmen eller längs minikartan (cirkeln nere till vänster). Ett litet plus och minus bredvid minikartan så att man kan zooma in och ut. En health bar och en stamina bar, gärna som halvmånar. Ju mer man tränar, desto effektivare används staminan. Health baren går upp när man levlar upp. Klart i 0.93 (`VIT` i `game.js`).
- [x] William, 0.94: kör man på varandra ska man inte dö direkt, utan bli tillplattad mot marken och ligga där i två, tre sekunder, och ta skada, högst 20 HP. En stats-app i mobilen där man ser sina stats. Man börjar med 100 hit points och 100 stamina (ungefär tio sekunders sprint). Ett slag skadar 5 hit points, och när man tränar och gymmar slår man hårdare (6, 7). Grundvärden för speed, HP och stamina. Klart i 0.94 (`BASE`, `statsDraw`).
- *Struket i 0.182, William vill inte ha något skill tree:* Skill tree *(förslag från William)*: man ska också kunna träna speed så att man blir snabbare. Lägger man poängen i hälsa får man till exempel 120 hit points i stället.
- *Struket i 0.182:* Skill tree *(förslag från William)*: när man går upp i level får man skill points och kan välja health, strength eller stamina. Behöver inte göras nu, kommer sen.
- [x] William: level i stället för skill tree. Man börjar med 100 HP och 100 stamina, och varje level ger 1 HP och 1 stamina. Är man level 15 har man 115 HP och 115 stamina. (0.182)
- [x] William: achievements visas uppe till vänster, i rutan där det står vilka som går med och lämnar. När någon klarar ett achievement ser alla till exempel "Isak tog achievement" och namnet på det. (0.182)
- [x] William: Götes fiskebåt följer samma fiskeregler som alla andra båtar, utan specialregler. Man åker med, går runt och fiskar, det räknas som öppet vatten, och ett spö ingår. Den är ett komplement till att ta en egen båt och får inte krocka med fiskeplanen. (0.182)
- [x] William: ett regelverk för hela fisket. Det beskriver hur fisket går till, att det bygger på samma sorts mekanik som Stardew Valley, var varje fisk får finnas och vad som gäller för legendariska fiskar. Den som vill lägga till en fisk måste se till att den stämmer med hela regelverket. (0.182)

**Kartan**
- [x] William: man ska kunna zooma in mycket mer på M-kartan, så att bara ICA:s parkering fyller hela kartan. Kartan ska vara vektorer så att vägarna är skarpa hur mycket man än zoomar. (0.182)
- [x] William: en legend uppe i vänstra hörnet av kartan, som i GTA, med vad symbolerna betyder: fiskbutik, golfbana, skola, gym och så vidare. Norrpilen, zoomtexten och skalan tas bort, och den gröna kanten blir diskret ljusgrå. (0.182)
- [x] William, 0.90: när man trycker M ska kartan ha GTA-färger, som GTA 5:s karta. Gröna färger, vägar en färg, parker en färg, hus en färg, grått och grönt. Alla platser får symboler: ICA-butiken en liten butikssymbol, Piren en liten alkoholsymbol, Tegelviken en liten skolsymbol, gymmet en liten gymsymbol, Båt-Sam en liten båtsymbol, skjulet ute i Tumbo en liten weed-symbol, kyrkan en liten kyrkosymbol och golfbanan en liten golfsymbol. Klart i 0.90 (`POIS` i `game.js`).
- [x] William, 0.99: "Gällande GTA-mappen så tycker jag du gjorde dåligt jobb." Kolla hur GTA 5:s karta och GTA 5:s symboler ser ut och gör om kartan så. Gör om alla symboler: klädbutiken ska ha en t-shirt, frisören en sax, golfbanan en flagga, tennis/padel en egen symbol, mataffären en korg som på Google Maps. Skolan har ingen GTA-symbol, så hitta på en som liknar. Så blev det: mörkgrått land, grå vägar, dov blå sjö och mörkgröna skogar som GTA 5:s radar. Symbolerna ritas själva i vitt med svart kant (`GLYPH`, `poi` i `game.js`): korg (ICA), ölsejdel (Piren), studentmössa (skolan), segelbåt (Båt-Sam), löv (skjulet), kors (kyrkorna), flagga (golfen), hantel (gymmet), t-shirt (Navet), sax (Azitas), racket (padeln).

**Azitas och Navet**
- [x] Andersson, 1.36: kvinnlig och manlig på Azitas med olika alternativ. Klart i 1.36 (`FIGUR` i `life.js`, `bytKon` i `karaktar.js`).
- [x] Andersson, 1.33: se och ändra sin karaktär på Azitas, stå upp i stället för att sitta, välja längd och vikt och ha fler och mer olika frisyrer. Klart i 1.33 (`karaktar.js`, `bodyOn` och `hairOn` i `life.js`).
- [x] William, 0.99: "Vi ska även göra Azitas så du kan gå in på Azitas och välja frisyr." Man går in, sätter sig i stolen och väljer frisyr. Frisyr kostar runt 100 kr styck. Så blev det: E vid dörren till Azitas Salong, man sitter i frisörstolen och väljer bland sju frisyrer (kort, rakad, lång, tuppkam, afro, hästsvans, lugg) och sju hårfärger. Klippningen kostar 100 kr. Frisyren sparas (`kvd.hair`) och skickas online som `ou[5]`, så kompisarna ser den (`salon`, `HAIRS` i `game.js`, `hairOn` i `life.js`).
- [x] William, 0.99: "Vi ska göra Navet så att du går in på Navet och kan välja kläder." Det ska finnas ett clothing rack med tröjor, ett med byxor, ett med skor och ett med hattar. Kläder ska kosta runt 100 kr styck. Så blev det: provrummet på Navet har fyra ställ (tröjor, byxor, skor, hattar), och varje nytt plagg kostar 100 kr när man trycker Köp.

**Williams lista från 1.43 (ny dag, december 2026)**

*Krockar och ragdoll*
- [x] William: ragdoll. Blir man påkörd, eller kör på någon, ska den som träffas ragdolla. Nu blir man bara platt eller lite knuffad. Man ska bli ivägskjuten på riktigt och ta lite mer skada. (0.145)
- [x] William: man ska kunna hoppa ur bilen i luften och få effekten av det. Rör bilen sig uppåt i 50 km/h fortsätter man uppåt i 50 km/h. Man har samma fart som bilen hade. (0.145)
- [x] William: realistiska krockar som i ett racingspel. Nu gör bilen en volt eller wobblar direkt. Kör man in i någons högra bakdel ska den bilen släppa lite åt vänster och spinna ur. Det ska inte vara ett skript ("kontakt höger = spinn vänster") utan bilen ska känna av puttningen: den tappar lite grepp och åker åt det håll den puttas. (0.146)
- [x] William: hustaken får riktiga hitboxar. Triangeltak blir en triangel, platta tak blir platta, så att man kan landa på båda. (0.146)

*Folk och trafik*
- [x] William: fler ungdomsgäng. De som rånar är ett gäng med tre små skitungar som åker elsparkcykel. Sedan fyra–fem gäng till som går mellan skolan och ICA och som inte rånar, bara för att det ska hända mer. De ska ha hitboxar och synas för alla. (0.147)
- [x] William: lastbilar kör bara på de superstora vägarna: 56:an, hela Tumbovägen, väg 39, väg 940 och E20. Inte på Nyckelövägen ("Nyckelvägen"). Fyrhjulingar och golfbilar kör bara på småvägarna, aldrig på de stora. (0.147)
- [x] William: alla NPC-fordon görs om: golfbilar, fyrhjulingar, mopeder, sedaner, kombier och pickuper. Fortfarande enkla, men snyggare, så att de hör hemma i världen bredvid spelarnas bilar. Nu ser man direkt vad som är en NPC-bil. (0.148)
- [x] William: cykelrework. De som cyklar sitter inte riktigt på cykeln. Hela cykeln görs om, och man ska kunna sno den. (0.148)
- [x] William: NPC-bilarna är fyrsitsiga, så att man kan ta med fyra personer. (0.153)
- [x] William: NPC:er har rutter: köra runt i Kvicksund, parkera på ICA, gå in och köpa något, parkera på Papa Jun, sätta sig vid ett bord och dricka. Det ska hända mer i världen. Fler människor överlag. (0.151)

*Parkerade bilar och platser*
- [x] William: alla parkerade bilar ska gå att köra och bli snyggare: ICA, grillen, Papa Jun, Tumbo Husvagnar, Gröndal och resten. Lite fler parkerade bilar på ICA, Kvicksundsgrillen och Papa Jun. (0.149)
- [x] William: folk sitter och äter på Kvicksundsgrillen (Kvicksunds restaurang). (0.150)
- [x] William: folk sitter på parkbänkarna på Pottskär och på "Odd Jennings" (oklart ställe, troligen Papa Jun) och äter glass. (0.150)
- [x] William: Tommens repliker ska komma i en pratbubbla över honom, inte som grön text över skärmen. (0.150)
- [x] William: ta bort lastbilen vid Piren. En större ombyggnad av Piren kommer senare, med bilder. (0.149)

*Jobb och bilar (mot Kvickan RP)*
- [x] William: taxijobbet görs om. I stället för de 15 nivåerna från förr blir det 15 scenarier, och varje taxijobb kan bli ett av dem. Till exempel skjutsa Andersson till ICA, eller grabbarna från Isak till KSK. (0.153)
- [x] William: som i GTA börjar man utan bil. Man har en personlig bil. Man väljer inte bil i en meny var som helst, utan åker till ett fysiskt garage och väljer vilken bil som är aktiv. (0.154)
- [x] William: man ringer en mekaniker som kör fram den personliga bilen, till exempel om man har tappat bort den. Den dyker upp i närheten. (0.154)
- [x] William: spelet är inte 1.0 än. 1.40 är egentligen 0.140. (0.144)

*Taxi, lastbilar, nytt garage och buggfixar (Williams lista, december)*

Ordningen: buggfixarna, garaget, taxin, åkeriet, vägarna och gården. Varje punkt bockas av med versionen den kom i.

Buggfixar:
- [x] William: kör man in i en NPC-bil som står still krockar den inte in i andra NPC-bilar. NPC-bilarna ska ha hitboxar mot varandra, och alla spelare ska se samma NPC-bil på samma plats med samma hitbox. (0.162)
- [x] William: hoppar man in i en NPC-bil ska man inte bli bunden till den (R tog fram en igen med NPC-bilen). Samma sak med cyklar och mopeder. Det ska bara vara ett fordon man kan ta: hoppa in, köra och lämna. Det är bara den egna bilen, den man har tagit fram i garaget, som är ens personliga bil och syns på kartan. (0.162)
- [x] William: R ska inte göra någonting längre. Ingen reset och inget "Tillbaka på vägen". (0.162)
- [x] William: fastnar bilen och inte rör sig på 5 sekunder nollställs den lite snabbt och teleporteras till en annan plats. Då kopplas bilen bort från en. (0.162)
- [x] William: hoppa in i och ta fordon är alltid på F, för alla fordon. (0.162)
- [x] William: de tre cyklarna utanför ICA har ingen hitbox och går inte att åka på. Ta bort dem, ställ dem någon annanstans eller gör så att man kan köra dem, med hitbox. (0.162)
- [x] William: hoppar man in i en NPC-bil får den en ytterdörr till utanpå den som redan sitter där. Bort med den, på alla NPC-bilar. (0.162)
- [x] William: kör man en NPC-bil ser det ut som att en NPC kör. Det ska vara ens egen gubbe. (0.162)
- [x] William: när någon annan kör taxi försvinner passagerarna och dyker upp ibland. Andra ska se passagerarna man kör. (0.169)
- [x] William: taxibilen har ett buggigt ljud, kanske samma som Tjuren. Alla tre taxibilarna ska ha egna ljud. De behöver inte vara superbra, bara inte buggiga. (0.169)
- [x] William: fiskarna i inventoryt är lite tråkiga. De ska ha mer realistisk grafik. (0.162)

Garaget:
- [x] William: de två garageportarna på ICA:s baksida blir det nya garaget, där man tar fram sin bil. Portarna öppnas när någon kommer i närheten, och alla ser att de öppnas. Man går in, väljer en av sina bilar, den dyker upp där inne och man kör ut. Garaget sitter ihop med ICA på insidan. Får det inte plats görs byggnaden några meter längre söderut. Det ska vara lite pimpat. (0.163)
- [x] William: Micke står i garaget och ger tips i pratbubblor, till exempel "Tappar du bort din bil kan du alltid ringa mig, så kommer jag med bilen". (0.163)
- [x] William: det gamla garaget bakom ICA (0.154) tas bort när det nya finns. (0.163)

Taxin (nivåer, som i fisket):
- [x] William: tills de nya uppdragen finns är taxitjänsten under konstruktion. Alla gamla taxiuppdrag tas bort. Allt annat byggs: platsen, bilarna, nivåerna och reglerna. (0.169)
- [x] William: taxin startar inte bakom ICA längre utan vid ett hus i Kvicksund, taxistationen. En taxiskylt står utanför, och där startar man taxiuppdrag. Huset och hela gatan byggs om så att de liknar verkligheten. (0.170)
- [x] William: vid skylten finns "Starta taxiuppdrag" och sedan menyn "Välj taxi". I början går bara taxin för level 1 att välja. De andra syns som låsta tills man har nått deras level. (0.169)
- [x] William: tre taxibilar, med olika fart och i väldigt hög grafik. Level 1 (uppdrag 1–10): en riktigt skrotig sedan med TAXI på. Level 2 (uppdrag 10–20): en svart, typisk Londontaxi. Level 3 (uppdrag 20–30): en riktigt fin sportbil i stil med en Mercedes SLS. (0.169)
- [x] William: efter första klarade uppdraget låses taxin upp i garaget och går att ta fram där. Innan man har gått upp i någon level kan man varken ta fram en taxi eller en lastbil. (0.169)
- [x] William: kunderna prutar inte längre. Priset är fast, ungefär det gamla normala priset. Ingen mår illa, och man behöver inte köra försiktigt eller fort. Det går bara på tid, och hinner man inte förlorar man uppdraget. (0.169)
- [x] William: passagerarna ska ha kvar sin höga grafik när de sitter i bilen. (0.169)

Lastbilarna (Olles åkeri):
- [x] William: lastbilsjobben flyttar från portarna bakom ICA till en stor hall som blir Olles åkeri. Hela byggnaden får Olles åkeri på sig. Man åker dit och startar lastbilsuppdraget där. Man tjänar pengar på både taxi och lastbil. (0.169)
- [x] William: tre lastbilar i väldigt hög grafik. Level 1 (uppdrag 1–5): lite rostig och skrotig, går långsammare. Level 2 (uppdrag 5–10): en vanlig normal lastbil. Level 3 (uppdrag 10–15): en vit, jättesnygg lastbil i Volvostil med Berglunds åkeri på. De går att ta fram ur garaget när de är upplåsta, den första efter första klarade uppdraget. (0.169)
- [x] William: man kör bara hytten och kopplar på ett enda släp, inte två. Släpet hämtas alltid på Olles åkeri och har Olles åkeri på sidorna. (0.169)
- [x] William: ett uppdrag går till så här: koppla på släpet på åkeriet, kör dit man blir tillsagd och lämna släpet där. Målet syns tydligt med ljuspelare, waypoint och på kartan. Sedan ska man tillbaka till Olles åkeri och lämna lastbilen. Först då är uppdraget klart, och man kan ta nästa. (0.169)
- [x] William: 15 uppdrag. Målen är bland annat grillen, Stora Ekeby, Tumbo Husvagnar, Tegelviken, golfbanan, Per Watz gård, Tumbo kyrka, Tumbo Möbler, Hällbyanstalten, Gröndal, någonstans i Broby, Ramsjö gård och Ytterbron. Man får inte samma igen förrän alla 15 är klara. Sedan slumpas de. (0.169)

Vägar och platser:
- [x] William: hela överfarten från Väsbyvägen till Södra Kvicksundsvägen, över bron, görs om så att den blir mycket enklare att köra på. Nu är den väldigt konstig. (0.170)
- [x] William: Ramsjö gård byggs i mycket högre kvalitet efter satellitbilder. Hela gården, som nyss har renoverats (2025–2026). (0.175)

*Fiskopedia, båtar, åkeri och taxi (Williams lista, 22 december)*

Hemligheter och vad achievements går ut på skrivs inte här och inte i patch notes.

Ordningen: allt som har med fisket att göra byggs klart först och släpps samlat i en enda patch note, "Stora Fiskeuppdateringen 2.0". Sedan kommer resten.

Fisket:
- [x] William: man ska kunna se sin fiskelevel själv, inte bara hos Lindström. "Hur fungerar fiskelevel?" går igenom vad level 1, 2, 3, 4 och 5 låser upp. (0.180)
- [x] William: en app som heter Fiskopedia. Högst upp står antal fångade fiskar totalt. Sedan bläddrar man bland alla fiskar. En fisk man inte har fångat är mörkgrå, och det står bara var den finns. Har man fångat den ser man bilden, rekordet och antalet. Fyra mörkgrå stjärnor runt fisken tänds när man har fångat den i brons, silver, guld och platina. Har man alla fyra får fisken en riktigt snygg ram. Med musen på en fisk står det var den fångas. (0.180)
- [x] William: cirka 10 nya fiskar som hör till olika vatten: cirka 3 som finns överallt, några bara vid strandkanten på Nyckelön och norra sidan, några bara från strandkanten i södra Kvicksund, några bara i Åvändan och några bara på öppet vatten i Mälaren (då måste man ta en båt). (0.180)
- [x] William: hemligheter i fisket. (0.180)
- [x] William: fisket nollställs för alla. Alla spön, beten och fiskar tas bort ur allas inventory. (0.180)
- [x] William: fiskeminispelet blir lite, lite svårare. Fisken rör sig mer och det känns som en större kamp. Grafiken görs om i retrostil, som ett tv-spel, och mer lik Stardew Valley. (0.180)
- [x] William: ett nytt achievement med belöning. (0.180)
- [x] William: fiskarna på udden ska fiska ut mot Mälaren, inte in mot kranen och marken. De ska mest prata polska med varandra och bara ibland säga något till spelaren. (0.180)
- [x] William: småbåtshamnen saknar en hel strandkant. Laga den. (0.180)

Båtar och vatten:
- [x] William: alla båtar i hela världen går att ta, både hos Båt-Sam och i småbåtshamnen. Det räcker med tre sorter: segelbåt, liten motorbåt och stor motorbåt, och alla parkerade båtar görs om till dem. (0.180)
- [x] William: upp till 6 personer i båten. Båten har hitbox, så man kan stå på den, hoppa och åka med utan att sitta. Man kan fiska från båten, och då räknas det som öppet vatten. (0.180)
- [x] William: man drunknar inte längre när staminan tar slut. Man simmar snabbare med stamina, och den laddas när man är still. (0.180)
- [x] William: man ska kunna simma i alla vattenhinder på golfbanan. (0.180)

Texter:
- [x] William: den gröna texten mitt på skärmen ("Splat", "Bommen gick sönder" och så vidare) tas bort. I stället finns en liten ruta under pengarna uppe till vänster, som en chatt, där det bara står vilka som går med och lämnar. (0.181)

Åkeriet och taxin:
- [x] William: taxistationen och åkeriet får egna symboler på kartan. (0.181)
- [x] William: Olles åkeri ska inte flyga över marken. Sex släpplatser i stället för fyra. (0.181)
- [x] William: de 15 lastbilsuppdragen körs i samma ordning för alla. Startar jag uppdrag 1 har Kevin samma uppdrag 1. (0.181)
- [x] William: en stor whiteboard på åkeriets vägg visar vilket uppdrag man är på (1 av 15) och lastbilslevel (1, 2 eller 3 av 3). Var och en ser bara sitt eget. (0.181)
- [x] William: allas level i taxi, fiske och lastbil nollställs med den här uppdateringen. (0.181)
- [x] William: håller man in Tab syns också lastbil (1/15), taxi (1/30) och fiske (1–5) för alla. Den som är klar (15/15, 30/30 eller level 5) får det i guld. (0.181)
- [x] William: varje taxiuppdrag får en händelse som syns i världen eller i bilen. Hämtar man Olle och Kevin i Gröndalsrondellen ligger en kraschad moppe vid vägen och de har namnskyltar. Skjutsar man OL från Papa Jun kommer gröna bubblor ur munnen, han säger "Jag behöver stanna", man stannar, han hoppar ut och spyr, det står "Vänta på att Oskar spyr klart", och efter 10 sekunder hoppar han in igen. Stannar man inte spyr han ner bilen och skärmen. (0.181)
- [x] William: fastnar släpet ska det bara bromsa. Man ska kunna dra loss det, inte sitta fast. (0.181)

*Senare, inte nu*
- [x] William: bilarna ska gå att köpa eller låsas upp via uppdrag, så att man inte börjar med dem. (klar enligt William 2026-12-29)
- [ ] William: kanske byta namn från Kvicksund Drift till Kvickan RP, eftersom det har blivit mer ett RP-spel än ett driftspel.
- [x] William: småbåtshamnen, fisket och Lindströms fiske. (0.160) Så blev det:
  - **Fisket** (`fiske.js`, alla siffror står överst): ett passivt jobb utan jobbapp. Med ett spö i hotbaren fiskar man överallt vid vatten. Håll in musen för en kraftmätare, fullt kast ger en liten bonus. Napp efter 5–15 sekunder, sedan håller man musen för att lyfta fältet och hålla fisken kvar i cirka 5 sekunder. Fem arter med egna rörelser och priser (20–70 kr). Regn ger dubbelt så snabba napp och större fisk.
  - **Kvalitet:** brons, silver, guld och platina. Med bästa grejerna på level 5 är ungefär var tredje fisk platina. Vikten följer kvaliteten.
  - **Fiskelevel:** 10 fiskar till level 2, 12 till 3, 15 till 4 och 25 till 5. Level 1 nybörjarspö, 2 beten, 3 bättre spö, 4 bättre beten, 5 proffsspö. Beten ger större fält, snabbare napp, finare fisk eller lugnare fisk.
  - **Inventory:** I öppnar 18 rutor plus hotbaren. Bara samma fisk med samma kvalitet läggs ihop.
  - **Lindströms fiske:** det lilla garaget på Västra Rasholmsvägen med skylten ovanför porten, som rullar upp när man kommer. Menyn: köp fiskegrejer, sälj fisk, hur fiskar jag och fisketips.
  - **Småbåtshamnen:** (Båtklubb Kvicksund) östra bryggan med båtar och tomma platser, västra bryggan med tvärbommar, grusväg, båtar på bockar under presenning och den gröna kranen som inte har fungerat på åratal. Picknick på bryggan, en som står i sin segelbåt och en besöksbåt som lägger till och åker igen, samma för alla.
  - **Fiskegänget på udden:** fem polska sportfiskare med tio spön, brassestolar, cigaretter, vodka och ölburkar. De pratar polska med varandra och svenska när man kommer nära.
  - **Mobilen och achievements:** appen öppnas med tryck i stället för att allt fälls ut när musen är över. Hemknappen stänger inte mobilen och mobilen är högre.
- [ ] William: **hela ekonomin görs om.** Jobb, priser, köp och sälj är tillfälliga just nu, även fisket.

**Kvällens lista (William, december 2026)**
- [x] William, 1.00: parkerade bilar som ingen sitter i, särskilt andra spelares, verkar gå inte att rubba. De ska gå att bumpa och dunka på. Så blev det: alla parkerade bilar glider iväg en bit och snurrar lite när man kör in i dem. Kompisarnas bilar flyttas hos en själv och ägaren får det nya läget (`shoveLeft`, `leftTick`, `KVnudged`, meddelandet `nudge`).
- [x] William, 1.00: blir man nerslagen av en NPC eller av en annan människa ska man inte svimma, då dör man och respawnar. Så blev det: när livet tar slut ligger gubben kvar i drygt tre sekunder, "Du dog", och sedan vaknar man på ICA-parkeringen med fullt liv (`die`, `deadTick`).
- [x] William, 1.00: i stället för att spawna på bron spawnar man på en slumpad parkeringsplats på ICA (det finns tretton rutor), helst de som pekar mot bron, så man kan köra ut direkt. Så blev det: tolv rutor i raden närmast vägen, nosen mot bron (`icaSpawn`).
- [x] William, 1.00: den lilla bruna blomkrukan utanför ICA ska stå mer framför dörren (inte närmare dörren, men mitt framför den), och man ska studsa mot den så att man inte kan köra in på ICA med bil. Så blev det: krukan står mitt framför entrén, är så bred att ingen bil kommer förbi, och man går runt den (`icaPot`).
- [x] William, 1.01: slår man en fotgängare som är en kille säger han något i en pratbubbla, till exempel "Ey, fuck you mannen", "Vad håller du på med?", "Du gunga", "Ey, vill du slåss?" eller "Ey, vad håller du på med?", och sedan börjar han slåss. Slår han ner dig blir han glad och springer därifrån direkt efteråt (han ska fortfarande inte aggroa). Slår man en tjej springer hon därifrån. Så blev det: killar säger något i en pratbubbla och slåss alltid tillbaka, tjejer (de med långt hår) skriker och springer. Slår killen ner en säger han till exempel "Haha, där fick du!" och springer iväg (`CHAT`, `speak` i `life.js`).
- [x] William, 1.02: på kartan är ens bil markerad som en jobbväska eller bildörr. Gör den till en liten fordonssymbol i stället, så blir den lättare att följa. Så blev det: en liten bil från sidan i den turkosa cirkeln (`mapSymbol`).
- [x] William, 1.02: en bokstav till i registreringsnumret. Så blev det: åtta tecken i stället för sju, också online.
- [x] William, 1.03: bilar som körs ner i vattnet ska fortfarande säga "plask", sjunka och respawna. Men gubben ska kunna simma: han går ner i vattnet, går över i en simanimation och kan simma till exempel över till andra sidan bron. Ingen dykning än. När man simmar drainas staminan, oavsett fart (man kan inte simma snabbt än), och tar staminan slut drunknar man. Så blev det: man går ut i sjön och simmar crawl i ytan, ungefär 1,2 m/s. Staminan räcker cirka 40 sekunder (lite längre med gymmet), och sedan drunknar man och vaknar på ICA-parkeringen. Bilar plaskar som förut (`swim` i `walkSurface`/`walkTick`, simposen i `life.js`).
- [x] William: ingen busshållplats vid ICA (strukit, inget gjort).
- [x] William, 1.04: öl och Kvicksundsraketen: i dag klarar man bara tre. Man ska klara mellan 4 och 10 (slumpat varje gång) innan man stupar. När man stupar blir det blackout: gubben somnar in, och man vaknar på en slumpad gata någonstans på kartan. Gubben ligger ner, reser sig och säger "Vad fuck hände precis?". Sedan har man debuffen bakis: världen snurrar lite, subtilt, och allt blir lite ljusare, som att solen sticker i ögonen. Så blev det: gränsen slumpas mellan 4 och 10 när man börjar dricka. Blackout: skärmen blir svart, man vaknar liggande på en slumpad gata bredvid bilen, "Vad fuck hände precis?", och är bakis i 2,5 minuter (ljusare och lite snurrigt) (`drink`, `junFall`, `junRespawn`, `randomStreet`).
- [x] William, 1.04: dricker man två öl ska effekten bli starkare i stället för att tiden dubblas: ännu sneare och fullare, man kör ännu mer sakta, går ännu konstigare, börjar hicka och det kommer gröna bubblor ur munnen. Så blev det: varje drink gör kameran sneare och gången vingligare, bilen drar åt sidorna, och från två drinkar hickar man med gröna bubblor (`drunkTick`, `KVbubbles`).
- [x] William, 1.04: öl gör en mer robust, och det stackar: staminan går upp, man känner sig återhämtad, attack damage går upp tillfälligt. Uppe till vänster syns att man är full, med emojis: en biceps "+20 strength", en fot "+20 speed", ett hjärta "+20 HP" (20 %). Så blev det: varje drink ger full stamina, +15 HP, +10 % styrka, +5 % fart och +10 % max-HP (upp till sex drinkar). Uppe till vänster syns 🍺 Full, 💪, 🦶 och ❤️ (`buffs`, `#buffs`).
- [x] William, 1.04: ett solglasögonställ på Azitas. Har man solglasögon på sig blir man inte bakis. Så blev det: solglasögon för 150 kr i frisörstolen på Azitas. Man väljer om man har dem på sig, och kompisarna ser dem (`GLASSES`, `glassOn`).
- [x] William, 1.05: i Tikibaren kan man köpa både öl och Kvicksundsraketen. En liten pratmeny kommer upp, "Tjo, vad vill du köpa?", och man väljer enkelt i UI:t. Samma effekt, ölen är lite billigare. Så blev det: "Prata med bartendern" öppnar en meny med öl (45 kr) och Kvicksundsraketen (75 kr) (`talk`, `buyItem`).
- [x] William, 1.05: gräset i Tumbo: ju högre man blir, desto mer fejdad. Röker man weed blir man bara glad ("yeah, yippie, nice"). Så blev det: varje weed lägger till tid och gör allt mer mättat och suddigt (`weedN`).
- [x] William, 1.05: man kan köpa svamp av samma kille i Tumbo. På svamp börjar saker expandera, gå in och ut och bli knasiga. Varje svamp har 20 % chans att man snear och får en bad trip: det blir svartvitt, skärmen knastrar, man kan bli jump scared, demoner och saker kommer i ansiktet, riktigt schizofrent. Bad trip skrivs inte i patch notes, bara "svampar med effekt". Så blev det: "Prata med snubben" säljer weed (50 kr) och svamp (80 kr). Svampen får bilden att andas in och ut och färgerna att vandra. Bad trip: svartvitt, brus och ett ansikte som hoppar fram med ett skrik (`eatShroom`, `tripTick`, `BAD`).
- [x] William, 1.05: tar man både något som gör en full och något som gör en hög samtidigt står det "Candy trip" och man blir helt deli: springer mycket snabbare, tål mycket mer, helt berserk. Så blev det: full + hög (weed eller svamp) ger "🍭 CANDY TRIP": +40 % fart och styrka, +50 % liv och man tar bara 40 % av skadan (`candyOn`, `buffs`).
- [x] William, 1.06: fyllot med svarta glasögon som sitter vid Papa Jun ska sitta, ha gröna bubblor så man ser att han är full, ha en Kvicksundsraket framför sig som han dricker av ibland, och säga saker när man går förbi: "Någon som vill hyra tennisbanan?" (han har en tennisbana), "Var jag med Olles mamma i kväll?", "Frugan säger att jag borde åka hem snart", "Barnen har lämnat mig", "Jag spelar bort hela barnens pengar på kasinot", "Jag bara älskar Papa Jun", "Bojkotta oljebaren", och fler i samma stil. Så blev det: han har en Kvicksundsraket i handen och en på bordet, smuttar ibland, gröna bubblor stiger från honom, och går man förbi säger han en av tio repliker (`DRUNK_SAY`, `drunkGuyTick`).
- [x] William, 1.06: livebandet på Papa Jun spelar musik som man hör. Hela spelet får en väldigt tyst, subtil liten temamelodi som man inte tröttnar på. Den loopar men inte efter 8 takter: den går lite upp, lite ner, hit och dit, och låter harmoniskt. Så blev det: bandet spelar ett eget lugnt pop-groove (trummor, bas, elpiano och gitarrslinga) som hörs när man kommer nära. Temat är en mjuk ackordmatta genom åtta ackord och en melodi som slumpas ton för ton, så den aldrig upprepar sig exakt. Den tystnar när bandet eller skjulets musik hörs (`bandMusic`, `themeMusic`).
- [x] William, 1.07: en app med achievements, uppgifter som låser upp saker. Håller man över ett achievement står det vad man ska göra och vad det låser upp. Så blev det: appen Achievements (🏆) i telefonen med sex achievements: Fartdåre (270 km/h, Sidvind GT, uppdraget på högersidan är borttaget), Ombord! (Coral Ivory-lacken till Pilen RS, en låst CI-knapp i garaget), Känner en kille (tröjan Weed), Candy trip (hippieglasögon), Bad trip (googly eyes) och Parkbänkshoppet (+20 % springfart). Håller man över ett achievement syns vad man ska göra och vad det ger (`ACH`, `KVach`, `achTick`).
  - Kör förbi fartkameran i 270 (sänkt från 280): låser upp Sidvind GT. Uppdraget tas bort från högersidan och står i appen i stället.
  - Landa bilen på Coral Ivory: låser upp en orangeröd Coral Ivory-livery med "Coral Ivory" på sidan, bara till Pilen RS. Den syns låst i menyn tills man har landat.
  - Hitta dealern i Tumbo (bild på en weedplanta): låser upp en mörkgrön tröja med weed-symboler i merch-appen, som syns låst tills dess.
  - Candy trip (en full sak och en hög sak: svamp, gräs, öl, Kvicksundsraketen eller vad framtiden har): låser upp hippieglasögon i merch-appen.
  - Bad trip: låser upp googly eyes-glasögon i merch-appen.
  - Hoppa från Piren till Stensjöpärlan med parkbänkshoppet, hela vägen: en trigger på bänken och en när man landar på gräset vid Stensjöpärlan, inom fem sekunder. Låser upp permanent 20 % snabbare springfart (inte stamina).
- [x] William, 1.07: merch-appen görs om. Ta bort tröjan KVD, driftskorna, Kvicksund-byxorna och tröjan "Jag ❤️ Kvicksund Drift". Kvar blir "I ❤️ Ollken" och "I ❤️ Kvicksund", plus de låsta sakerna från achievements. Så blev det: kvar är Ollken- och Kvicksund-tröjorna. Tröjan Weed och de två glasögonen syns låsta med vilket achievement som låser upp dem. Glasögonen väljs sedan i frisörstolen på Azitas (`MERCH`).
- [x] William, 1.08: buskar eller staket längs i princip alla tomtgränser i Kvicksund (från Lantmäteriets tomtgränser). Två tomter som delar gräns delar också buske eller staket, inga dubbla. Kör man in i en enkel fyrkantig buske kan man köra igenom, och den blir tillplattad en stund (ungefär en minut). Kör man in i ett trästaket sprängs det. Så blev det: gränserna följer tomterna i kartdatan (D.yards, 2 057 tomter), inte Lantmäteriets egna gränser. Ungefär var tionde tomt saknar gräns, och 40 % av tomterna har trästaket, resten häck. Två grannar delar en gräns: den som tar den först bestämmer, och bitar inom 2,6 m från en annan tomts gräns hoppas över. Vägar, cykelbanor, vatten, hus och staketen som redan fanns hoppas över. Häcken plattas till i en minut när man kör igenom den (löv yr), och staketet exploderar i plankor och står där igen efter en minut. Gränserna räknas fram ruta för ruta när man kommer nära (`tomter.js`).

**Kliva i och ur**
- [x] William, 0.89: NPC:er ska få en hitbox. Kör man på en NPC flyger den därifrån. Samma sak med spelare, de puttas iväg lite. Kör man på dem riktigt snabbt blir de bara splatter och stänker lite på rutan, så att man ser att man kör in i dem och något sprängs, lite som en legogubbe. Lite blodstänk går bra eftersom spelet annars är snällt. Klart i 0.89.
  - Kvar: de andra i rummet ser inte att fotgängaren flyger.
- [x] William, 0.88: tar man någons bil blev det en dubblett. Man ska ta hans bil, han ska stå utan bil och man ska själv sitta i hans bil. A och D ska inte snurra gubben, utan gubben går till höger eller vänster. Under 50 km/h ska man inte ramla ut, utan ställa sig och kanske glida lite, någon form av powerslide. Man ska kunna springa nära bilen. Ta bil och hoppa ur bil ska alltid vara på F; E är interagera (öppna dörrar, ta saker och items), F är hoppa in i bilar och köra bilar. Klart i 0.88.
- [x] Man kan hoppa in i någon annans bil och sätta sig bredvid, eller sätta sig och ta över bilen. Klart i 0.87 (`nearbyRemote`, `takeRemote`, `sitBeside` i `game.js`).
  - William, 0.87: tar man någon annans bil när personen sitter i den ska förarsidan slänga ut personen (Ta bilen), och passagerarsidan ska låta en sätta sig bredvid (Sätt dig bredvid) med F. Det gäller bara när någon sitter i bilen. Är bilen tom tar man den alltid.
  - Kvar: passageraren syns inte sittande i bilen hos de andra än, och man kan inte hoppa in i en bil som rullar.
  - William igen: man ska kunna hoppa in som passagerare i någon annans bil, och den som kör ska kunna köra iväg med en. *(förslag från William)*
  - Man ska fortfarande kunna ta varandras bilar. *(förslag från William)*
- [x] Man kan hoppa ur bilen lite i farten. Inte i hög fart, men bilen ska inte behöva stå helt still som nu. Klart i 0.85 (`bail` i `game.js`).
  - William, 0.85: hoppa ur i farten ger en ragdoll som behåller farten man ramlade ut med ett tag, och sedan saktas ner för att man skrapas mot asfalten. Två kullerbyttor och sedan pladask på asfalten. Det går i alla farter.
  - Kvar: hoppa in i en bil som rullar. De andra i rummet ser inte kullerbyttorna än, bara gubben som glider.

**Parkerade bilar**
- [x] Parkerade bilar lite överallt på parkeringsplatser. De är mest där för att se roliga ut, men går att ta. (0.149)
- [x] Familjernas egna bilar står utanför grabbarnas hus och går att ta. Då får vi lite olika coola bilar. (0.255)

**Garaget och bilen**
- [x] **En bokstav till på registreringsskylten.** *(förslag från William)* (0.255)
  - William: "lägg till så att man kan ha en till bokstav på registreringsnumret".
  - Nu får skylten vara högst 7 tecken (`maxlength="7"` på `#plate` i `index.html`, till exempel "KVD 056"). Det ska gå att skriva ett tecken till.

**Se varandra på kartan**
- [x] Live-pluppar för de andra spelarna i rummet, så att man ser var de befinner sig. *(förslag från William)* Klart i 0.36: `KVM.dots` i `world.js`, `dot()` i `game.js`. Färgen följer namnet, och den som är långt bort hamnar vid minikartans kant.
  - Plupparna syns både på minikartan nere i vänstra hörnet och på stora kartan (M).

### Omgång: Williams lista från 28 december 2026

*Görs i flera uppladdningar, en del i taget. Alla siffror är tillfälliga tills ekonomin görs om.*

**A. Båtar på släp**
- [x] William: alla båtar som står på land runt om i världen går att ta på släp, inte bara den som står på båtsläpet hos Båt-Sam. Undantag: de som står på pinnar (bockar). (0.220)
- [x] William: ta de fyra, fem båtmodeller som finns och ställ dem på släp runt om hos Båt-Sam, både hos Båt-Sam och bredvid vid Extreme Cargo. Det är de man kan ta, och alla går att ta. Sedan tas det speciella båtsläpet som står där nu bort. (0.220)
- [x] William: hela baksidan hos Båt-Sam, där vattenskotern och båtrampen är, görs om. (0.220)
- [x] William: en vattenskoter som går att ta på släp. (0.220)
- [x] William: man sjösätter inte bara vid båtrampen utan överallt i världen där det finns en strandkant. Man backar ner till strandkanten med rumpan före och lägger i båten. Gäller alla fem båtsorter. (0.220)

**B. Saker som går sönder** (allt är tillbaka efter 30 sekunder till en minut)
- [x] William: alla små vägskyltar, både trafikskyltar och gatuskyltar, och alla vägpinnar längs vägarna går sönder när man kör på dem. Inte vägräcken. (0.218)
- [x] William: lyktstolpar går bara sönder i väldigt hög fart, och samma sak för väldigt små träd. (0.218)
- [x] William: brevlådor och soptunnor ska man kunna köra rakt igenom så att de flyger iväg. (0.218)

**C. Krockar**
- [x] William: alla småstenar runt om i världen, vid ICA och allmänt, får rätt krockyta. Förut var det fyrkantiga lådor runt sexkantiga stenar, ingen alls eller jättestora. (0.218)
- [x] William: buskar som står runt hus (inte häckarna i tomtgränsen) var antingen stenhårda eller helt genomkörbara. Alla blir halvmjuka, som häckarna i tomtgränsen. (0.218)

**D. Mer i världen**
- [x] William: lite mer smågräs på de allmänna gräsytorna, fler blommor, små buskar runt om i världen, och några fler parkerade bilar på Stensjöpärlans parkering. (0.219)

**E. Styrningen syns**
- [x] William: hjulen svänger synligt åt vänster och höger på alla bilar när man styr, även när bilen står still, och alla spelare ser det. Förarens händer och ratten vrider sig också. (0.218)

**F. Personlig bil**
- [x] William: när man startar i världen står ens personliga bil på ICA:s parkering i en ledig ruta (ingen annan bil i den), framför en. Personlig bil = den bil man senast beställde av Micke. Har man aldrig beställt någon är det Sund 56. Det är också den bilen Micke kommer med. (0.221)

**G. Bilar, priser och level**
- [x] William: alla bilar i spelet är låsta och måste köpas eller låsas upp med achievements eller uppdrag. Alla börjar med Sund 56 som standardbil. (0.221)
- [x] William: priser: Viken 500 kr, Bryggan V8 750, Gnistan 1 000, Mälaren XL 1 000, Sidvind GT 1 000 men låst tills man har kört förbi fartkameran i 270 km/h (sedan går den att köpa), Pilen RS 1 500, Sund WR 1 500, Tjuren V12 1 500, Horisont GT 1 500. En hemlig bil heter "???". Lastbilen, Rosttaxin, Londontaxin, Silvertaxin, rostbilen, åkeribilen och Berglundsbilen är låsta bakom sina uppdrag. (0.221)
- [x] William: tillbehör hos mekanikern och i garaget kostar rimligt, 100–250 kr. Fartuppgraderingar är dyra: med fyra steg ungefär 250, 500, 750 och 1 000 kr. Man behöver inte köpa det förra steget för att köpa nästa. (0.222)
- [x] William: cirka tio vanliga fälgar som går att ha på alla bilar, däckrök, färger ganska fritt, och flexiga saker och dekorer beroende på bil och hur bra man är. (0.222)
- [x] William: racinglevel: alla börjar på 0 och kan komma upp i 30. Den kommer från tio race (1–3 stjärnor beroende på tiden), mellan platser på kartan med checkpoints. Racen ritar William upp senare. Fartuppgraderingar (motor, EMS och så vidare) låses upp på racinglevel 5, 10, 15, 20, 25 och 30, och några bilar går bara att köpa på racinglevel 15, 20 och 25. Racinglevel läggs in nu och saker låses bakom den. Några saker låses också upp med vanlig level. (0.222)
- [x] William: garagets färg och tillval görs om med stora bilspels verkstäder som förebild: en liten animation där bilen rullar in, bilens namn visas, och sedan ungefär tio menyer: pansar, bromsar, stötfångare, motor, avgas, huv, tuta, lampor, skylt och lack (plus fälgar, däckrök och dekorer). Allt kostar pengar. Andra ser ens bil inne i garaget i realtid. (0.222)
- [x] William: en bilhandel där man köper bilarna. William bestämmer platsen. **Byggs inte nu.** Tills dess köper man bilarna i garagets lista. (klar enligt William 2026-12-29)

### Omgång: Williams lista 2 från 28 december 2026

Snabba ändringar:
- [x] William: fartkameran ger inga fortkörningsböter längre. Funktionen pausas, och appen med mejlkorgen från polisen och Kronofogden göms. (0.223)
- [x] William: det ska inte gå att tp:a runt i världen längre. Stäng av det. (0.223)
- [x] William: ta bort garageknappen (Garage, Bryggan V8) i start- och Escape-menyn. (0.223)
- [x] William: Micke kommer snabbare. Direkt när man ringer spawnar hen in med bilen bakom en eller där man inte ser det, ganska nära, och börjar lasta av. Det är gratis att ringa efter bilen. (0.223)
- [x] William: den branta sandkanten vid småbåtshamnen går att köra på. I dag faller man ner genom marken. (0.223)
- [x] William: militärkonvojen blir mycket mer sällsynt: två gånger i veckan på slumpade dagar och tider. Den som blir gripen hamnar inte på Hällbyanstalten. Fem soldater hoppar på en i ett rökmoln, man ligger medvetslös på marken i ungefär 30 sekunder, och konvojen hinner åka därifrån. (0.223)

Tågen:
- [x] William: tågen går efter klockan. Fem i varje hel timme kommer ett SJ-tåg från Västerås (norrifrån) mot Eskilstuna. Tre över går ett åt andra hållet. Båda stannar i Kvicksund. (0.224)
- [x] William: halv varje timme kommer ett långt godståg med timmervagnar och godsvagnar. Det stannar inte. (0.224)
- [x] William: SJ-tåget får mycket bättre grafik. Man ska kunna se in i det, och det sitter folk där. (0.224)
- [x] William: bommar och blinkande ljus vid alla ställen där järnvägen korsar vägen: vid Sandabadet, vid Isaks hus, i slutet av Sjövretsvägen och de andra. (0.224)

Trafik och folk:
- [x] William: mer trafik överlag på vägarna. Det behöver inte hända unika saker, bara fler bilar. (0.225)
- [x] William: mer trafik på vattnet: segelbåtar, motorbåtar, roddbåtar och vattenskotrar. (0.225)
- [x] William: mopedgäng med tre eller fyra på småvägarna, framför allt runt skolan. De åker runt och stegrar. (0.225)
- [x] William: kör man in i någon på fyrhjuling, moped, motorcykel eller annat man sitter ovanpå flyger den av fordonet. (0.225)
- [x] William: alla nya NPC:er går att köra på, precis som de gamla. (0.225)
- [x] William: bilar kan stå parkerade ibland vid det lilla vita teknikhuset bredvid Piren. (0.225)

Hopp:
- [x] William: ett hopp vid Stensjöpärlan, så att man kan hoppa över bron från båda sidor. Något häftigt att köra upp på, till exempel en biltrailer som har gått sönder eller en bärgningsbil. (0.226)
- [x] William: ett nytt achievement med en ny dekor. (0.226)

Grabbarna och taxin:
- [x] William: grabbarna ska gå att känna igen var de än är: samma person ser likadan ut i uppdragen och ute i världen. Hårfärg, skägg, glasögon och hudfärg, i blockstil och inte mer verklighetstroget. (0.227)
- [x] William: nya klubbhuset på KSK byggs om efter verkligheten, och där är det alltid lokalfest. (0.227)
- [x] William: nya taxiuppdrag (hemliga). (0.228)
- [x] William: efter varje taxiuppdrag åker man tillbaka till taxistationen. Uppdragen kommer i samma ordning för alla på servern, så att man kan köra dem samtidigt. (0.228)
- [x] William: när man är framme med ett taxi- eller lastbilsuppdrag står ens egen bil redo vid stationen eller åkeriet, även om man avbryter där. (0.228)

Bilhandlaren:
- [x] William: Xtreme Cargos hus blir en exklusiv bilhandlare. Orange byggnad med glasfönster mot vägen och en stor glasport som står öppen. Alla bilar står uppradade i hallen med skyltar: pris, hästkrafter och annan fakta. Man går fram till skylten och köper bilen. (0.229)

Street racing:
- [x] William: tre JDM-bilar på Tegelviksparkeringen med tre killar som lutar sig mot dem. En racingflagga på kartan. Pratar man med dem får man "Välkommen till street racing-scenen" och en meny med alla race. Det ska också stå vanliga bilar på parkeringen. (0.231)
- [x] William: menyn har race 1–5 på en rad och 6–10 på raden under. Bara race 1 är öppet från början, och minst en stjärna öppnar nästa. Man ser hur många stjärnor man har på varje. (0.231)
- [x] William: man blir flyttad till starten direkt och får låna en bestämd bil. Nedräkning 3, 2, 1 och sedan kör man mellan checkpoints. Claude ritar banorna och sätter testtider: tre stjärnor svårt, två mellansvårt, en ganska lätt. William provkör och ändrar tiderna. (0.231)

### Omgång: Williams lista 3 från 28 december 2026

Hemliga saker står bara som "hemligheter". Fråga William om detaljerna.

**Skärmen och menyn**

- [x] William: Göm driftpoängen (Forza) uppe i mitten. Den ska inte räknas, men koden finns kvar om vi vill sätta igång den igen. Ta bort den från Tab också och visa racinglevel där i stället. (0.233)
- [x] William: Uppe till vänster ska det bara stå level och pengar, till exempel "414 kr", lite större och utan bakgrund, som i GTA. Ta bort området och hur många meter över sjön man är. (0.233)
- [x] William: Ta bort knapparna för kamera, lager (topografi) och bron uppe till höger. Karta, helskärm och paus är kvar. Volymknappen med reglaget sitter längst till vänster. (0.233)
- [x] William: Ta bort "Online · 1 spelare – väntar på kompisar". Håller man in Tab står det "Kvicksund online" med en grön symbol när man är uppkopplad. (0.233)
- [x] William: Ta bort "Bilen · 9 m". Står man bredvid en bil ska det bara stå "Kliv in", inte också "Sätt dig" på F. (0.233)
- [x] William: Kontrollerna ska inte visas längst ner hela tiden. En knapp med frågetecken, Hjälp, i menyn visar alla kontroller och enkel fakta om hur man tjänar pengar via jobb och går upp i level. (0.233)
- [x] William: Ta bort inställningsfliken. Trafik, bilar på racingbanan och slumphändelser är alltid på, spelgupp och skador alltid av. En riktig knapp vid racingbanan, som inte står i vägen, slår av och på bilarna där. (0.233)
- [x] William: "Fortsätt" blir "Gå online". Det står "Online 0 spelare" när ingen annan är inne, och en wifi-symbol visar att man är uppkopplad. (0.233)
- [x] William: Patch notes ska alltid gå att läsa. Bara den senaste syns, och "Visa mer" fäller ut de äldre. (0.233)

**Dygnet, tågen och bron**

- [x] William: Dygnet följer den riktiga klockan: prick till 20 över är det dag, 20 över till halv natt, halv till 50 dag och 50 till hel natt, med snygga övergångar. Det är det enda valet. (0.233)
- [x] William: Tåg rework: tågen följer den riktiga klockan, krockar aldrig och är fortfarande ganska sällsynta. (0.233)
- [x] William: Bron öppnar en gång per speldygn, 10 över och 40 över på den riktiga klockan. Ingen kan öppna den själv med B, knappen eller telefonen. (0.233)
- [x] William: Att bron fastnar i öppet läge ska hända väldigt sällan, ungefär varannan dag. Klaffarna går att köra på upp till ungefär 35 grader i stället för 28, så att man kan hoppa över bron. (0.233)
- [x] William: Ta bort slumphändelsen där fåglar kraschar in i rutan. (0.233)

**Kvickan Customs och bilarna**

- [x] William: Garaget blir Kvickan Customs. Det räcker att bilens nos nuddar porten, då kommer animationen, utan E. En skylt med namnet och en sprayburk. (0.234)
- [x] William: Bara verkstan därinne: inget val av bilmodell och inga flikar för garage, bilmodell och verkstad. Ta bort pansar. (0.234)
- [x] William: En knapp nere till höger, "Lämna verkstan", som inte köper något. Har man något på bilen som inte är köpt frågar spelet först om man vill lämna utan att det sparas. Det ska inte gå att åka därifrån med saker man inte har betalat för. (0.234)
- [x] William: Allt ska sparas: bilen som står framför en när man loggar in är den man senast ringde efter, med alla tillval och all lack. (0.234)
- [x] William: Ringer man Micke får man välja vilken av sina bilar man vill ha. Den bilen är också den som står framme efter uppdrag och när man loggar in igen. (0.234)
- [x] William: Laddar man om sidan börjar man där man senast var, med sin bil bredvid sig. (0.234)
- [x] William: En trafikbil man har tagit försvinner när den har stått still i fem minuter. (0.235)
- [x] William: Trafiken kör runt fordon som står i vägen, eller puttar undan dem, så att det inte blir långa köer. (0.235)

**Krockar och hopp**

- [x] William: Krockarna görs om. Kör man rakt in i något fast ska farten framåt finnas kvar och bilen vrida sig runt stolpen, inte studsa bakåt eller slå en framåtvolt. Träffar man till höger dunkas bilen åt höger och slungas sedan åt andra hållet. Kommer man för fort mot ett räcke kan bilen tippa över det. (0.235)
- [x] William: Bilen är tyngre i luften, så att man inte flyger så långt och länge. (0.235)
- [x] William: Rampen från Stensjöpärlan mot ICA står på 13 pallkragar. Sänk den till ungefär 8. Man ska fortfarande klara hoppet. (0.235)
- [x] William: Det trasiga bordet på Piren blir 7 plankor brett i stället för 6, med en osynlig planka på varje sida, så att det funkar som ramp även om man missar lite. (0.235)
- [x] William: Den runda stenpiren i vattnet mellan Piren och Stensjöpärlan, och stenkanten runt hela Stensjöpärlan, ska gå att gå och köra på. (0.235)
- [x] William: Kör man in hårt i bensinmacken börjar den brinna och sprängs sedan. Smällen är så stor att marken under macken går sönder och rutorna i Bilsalongen krossas. Efter ungefär en minut kommer allt tillbaka. (0.235)

**Båtar och passagerare**

- [x] William: Båtar på Mälaren som kör runt med folk ombord, drar vattenskidåkare och folk på ring. (0.236)
- [x] William: Alla båtar som står vid Båt-Sam, både på framsidan och baksidan, blir riktiga båttrailers som man kan koppla på och köra iväg med. (0.236)
- [x] William: Åker man med i någon annans bil följer man med på riktigt. Kliver någon av er ur står man där bilen är, inte där man klev in. (0.236)

**Uppdrag, achievements och race**

- [x] William: Taxiuppdragen ska följa Williams beskrivningar i detalj. Man lämnar tillbaka taxin innan nästa uppdrag, trycker E för att starta det, och efter 5–10 sekunder ringer kunden och berättar vart man ska. (0.238)
- [x] William: Nya achievements och hemligheter. (0.253)
- [x] William: Serverrekord på alla race: vem som har rekordet och vilken tid. (0.238)
- [x] William: Golfen går att spela med kompisar. Spelet minns hur många gånger man har vunnit och förlorat mot varje person i basket, tennis och golf, och visar det när man bjuder in, till exempel "2–0". (0.253)

**Gå in på riktigt**

- [x] William: Navet och Azitas blir riktiga rum med dörrar man öppnar, i stället för en meny utanför. Hos Azitas sätter man sig i frisörstolen, kameran zoomar in på ansiktet och man ser hur frisyrerna ser ut från alla håll. (0.239)
- [x] William: I Navet finns ett tröjställ, ett byxställ och ett skoställ. Går man till tröjstället får man bara tröjmenyn, med inzoomning på gubben. (0.239)

**Vapen och polis**

- [x] William: En vapenhandlare i Markus garage. Porten öppnas när man kommer fram, en kille i jaktuniform säger "Tjena grabben, vad ska du få lov att vara?" och vid disken får man en stor meny: kniv, knogjärn, basebollträ, Glock, Desert Eagle, Mac 10, AK 47, KAR 98K och AWP. (0.240)
- [x] William: Slag låser på den man står närmast, NPC eller spelare, inom en meter. Med skjutvapen zoomar högerklick in över axeln, inte i första person, och siktet syns alltid. Vapnen skadar olika mycket, och ungefär fem skott räcker. (0.240)
- [x] William: En spelare som dör tappar 25 procent av sina pengar, men högst 250 kr. (0.240)
- [x] William: Gör man något mot en NPC får man polisen efter sig, en till tre stjärnor. En: poliser jagar. Två: många poliser, de rammar och skjuter. Tre: polishelikopter med mycket större sökområde. Poliserna är lite snabbare än man själv, hoppar ur och skjuter när man har stannat, och tappar en om man håller sig utom synhåll tillräckligt länge. De har tunnelseende, så man kan gömma sig bakom hus. (0.252)
- [x] William: Dör man blir skärmen svartvit och zoomar ut, som i GTA, och man vaknar på vårdcentralen i ena änden av huset vid Odd-Jennys. Man går ut och ens bil står utanför. (0.252)

**Skolgården och lekplatserna**

- [x] William: En pistolsymbol över vapenbutiken på kartan. (0.252)
- [x] William: Alla vapen kostar lite mindre och skadar lite mindre. (0.252)
- [x] William: När man dör droppas sedlarna på marken där man dog. De guppar och ligger kvar tills någon plockar upp dem. Man kan tappa pengar högst en gång var femte minut. (0.252)
- [x] William: Ta bort att man slår över ett vägstängsel om man kör in i det för fort. Tillbaka som det var förut. (0.252)
- [x] William: När man ringer Micke väljer man mellan att ringa efter sin personliga bil och att byta personlig bil. Byter man får man välja mellan sina ägda bilar. (0.253)
- [x] William: Mer som händer runt om i hela Kvicksund: folk som spelar fotboll på fotbollsplanerna vid KSK, någon vindsurfare ute på Mälaren, och då och då ett enkelt passagerarflygplan (väldigt low poly) högt uppe på himlen. (0.254)
- [x] William: Tennis på padelbanan, mot bot eller mot varandra. Man bjuder in folk i multiplayer. Det spelas på padelbanan men med tennisregler. Man styr gubben med WASD och trycker för att slå, enkelt som Wii Sports. Bollens och rackets hitboxar ska vara bra. (0.253)
- [x] William: En lekpark längst norrut på Gäddvägen, där den finns på riktigt. (0.254)
- [x] William: Mycket mer lekgrejer på Tegelvikens skolgård, med en massa barn som leker. Barnen ska vara mindre än de vuxna. *Delvis klart i 0.245 (Oskar): lekgrejerna finns, barnen saknas.* (0.254)
- [x] William: Stora stenen på Tegelvikens skolgård: stor och avlång som ett lastbilssläp, stenig åt alla håll, med grus och en liten kant runt om. Barn springer runt den, och ramlar man ner gör man sig illa. *Delvis klart i 0.245 (Oskar): stenen, gruset, kanten och fallskadan finns, barnen saknas. Den står söder om skolan (`STEN` i `tegelgarden.js`); William får gärna säga om platsen är rätt.* (0.254)
- [x] William: En basketplan med barn som spelar, och ett litet basketspel mot bot (lätt, medium, svår) eller mot andra spelare. Sikte och kraft som i golfen. *Delvis klart i 0.245 (Oskar): planen med två korgar finns, barnen och basketspelet saknas.* (0.254)
- [x] William: Barn som spelar fotboll på grusplanen. (0.254)

### Omgång: Williams lista från 30 december 2026
Uppdrag och hemligheter skrivs inte ut här.

- [x] William: Alla vapen låsta tills vidare, både hos Tommen och hos vapenhandlaren, med en skylt om att det är på grund av rådande omständigheter. Vapnen tas inte bort ur spelet, men ingen kommer åt dem, och de försvinner ur allas inventory (0.269)
- [x] William: Ta bort knappen för att följa en annan spelare (0.269)
- [x] William: Kill-lista uppe till vänster, där det står vem som går med och lämnar: symbol för vapnet och märke för huvudskott, som i CS (0.269)
- [x] William: ICA: mer än fyra varor, hela inventoryt kan fyllas med obetalda varor som man betalar hos ICA-Jocke (0.269)
- [ ] William: Gå igenom ICA:s prislista tillsammans
- [ ] William: Balansera alla bilar och hela ekonomin
- [x] William: Festen: tjejerna får riktiga ansikten med ögon och mun, och då och då ropar någon "nakenbad!" och hoppar i vattnet (0.270)
- [x] William: Papa Jun: man ska kunna gå in, med inredning. Ett extrajobb där man serverar pizzor: ta beställningar, göra pizzorna och skynda sig. Bara lite pengar. På kvällen mysiga ljusslingor och svag musik (0.271)
- [x] William: Ramsjö gård: hästarna går omkring, går att rida på och får bättre grafik (0.272)
- [x] William: Tappade pengar på kartan visas som små sedelsymboler (0.270)
- [x] William: Ett löpargäng som springer längs alla cykelvägar och skriver i Kvicksundsgruppen var de är ("Nu är vi utanför ICA och springer förbi") (0.270)
- [x] William: Väldigt sällan och slumpmässigt: en luftballong eller ett litet stuntplan med en banderoll där det står "Kvicksund RP" (0.270)
- [x] William: Basketsymbol på skolans basketplan på kartan (0.270)
- [x] William: Tennisplanen i Kvicksund, som Tommen äger. Man spelar tennis med samma mekanik som på padelbanan (0.272)
- [x] William: Pottskär: det är alltid fest där, med högtalare, blå bajamaja, massor av ungdomar som springer runt, mopeder som stegrar, epatraktorer, musik och bad (0.270)
- [x] William: Fler taxiuppdrag (0.275)
- [x] William: En större explosion när man kör in i macken OKQ8. Vägen lagas efter en minut och gruppen undrar vad som hände (0.275)
- [ ] William: Vid 1.0 (Kvicksund RP 1.0): blanda om alla taxi- och lastbilsuppdrag, så att man kan köra dem igen

### Omgång 5: mer trafik
- [x] NPC-bilarna har hitboxar mot varandra. (0.209)
- [x] **Rätt hitbox på alla fordon.** *(förslag från William)* Klart i 0.80 (`units` i `drive.js`, `rideBoxes` i `game.js`).
  - William: en buss har en hitbox över hela bussen. Lastbilen är en enhet och släpet en enhet, så att det blir rätt när man krockar i dem. Samma sak med moppe, fyrhjuling och bil.
  - William: vår egen bil och de andras bilar har hitbox (`KVM.rides` i `world.js`), och man kan hoppa upp på andra människors bilar (`walkBoxes`, `roofAt` i `game.js`). Står man på ett tak åker man med. Det går också att hoppa över vägräcken.
- [x] **Kapa en bil utan dubblett.** *(förslag från William)* Klart i 0.80 (`changeCar` i `game.js`, `P.loan.stolen`).
  - William: när man drar ut någon ur en bil blev det som en dubblett av bilen. Föraren ska stå kvar utan bil och jag ska sitta i förarens bil.
  - William: återställningen (R) ska inte koppla tillbaka till bilen man hade innan. Den gamla bilen försvinner. I garaget får man sin egen bil igen.
  - I dag går bara personbilar att ta, inte bussar, lastbilar, moppar eller fyrhjulingar.
- [x] Mer trafik: tätare, och fler sorters fordon. *Delvis klart i 0.80: lastbilar med släp där det står "Berglunds Åkeri", gröna länsbussar (William: Eskilstunas gröna Sörmlandsbussar), moppar och fyrhjulingar (`KINDS` i `drive.js`, `trafficRig` i `world.js`). Kvar: golfbil i trafiken, tätare trafik.* *Klart i 0.86: lastbilar och trafikbussar kör bara på 56:an och E20, och länsbussen linje 61 går sin egen rutt efter tidtabell (`KVBUS` i `game.js`).* Det kan komma: (klart)
  - William, 0.86: bara lastbilar och bussar längs 56:an, och lastbilarna kör bara på 56:an och E20. Länstrafikbussen går på Sörmlandssidan: från Gröndalsrondellen upp till ICA, svänger in vid ICA och tar gula vägen bort till skolan (Tegelvikens skola) och stannar där, går sedan upp genom Tumbo mot Tumbo kyrka och sedan mot Eskilstuna. Den kör i en loop: Gröndalsrondellen, Tumbo, ICA, Tegelviken, Tumbo, Gröndalsrondellen, gör ett varv i rondellen och börjar om. Bussen ska vara ett event som kommer var 5:e minut, och det ska finnas en app i telefonen, SL – Sörmlands Länstrafik, med busstiderna. Klart i 0.86.
  - Kvar: hållplatserna är spelets egna (Gröndal, Kvicksund ICA, Södra Kvicksundsvägen, Tegelvikens skola, Tumbo kyrka, Tumbo vägskäl). De riktiga hållplatsnamnen för Sörmlandstrafikens linjer 61 och 23 hittades inte på nätet. Man kan inte åka med bussen än, och bilarna i trafiken kör fortfarande igenom bussen ibland från sidan.
  - en fyrhjuling;
  - en golfbil;
  - en lastbil där det står "Berglunds Åkeri";
  - andra sorters bilar.

**På vattnet**
- [x] I båten och på vattenskotern ska farten visas i knop, inte km/h. *(förslag från William)* (0.255)
- [x] Fler NPC-båtar på Mälaren, med fler sorters båtar. *(förslag från William)* (0.225)
  - Det ska finnas segelbåtar och andra sorters motorbåtar.
  - Man behöver inte kunna köra dem. De åker runt så att det finns mer liv på sjön.
- [x] Segelbåtarna kan inte åka under bron, eftersom masten är för hög. *(förslag från William)* (klart)
  - De stannar och ligger kvar utanför bron.
  - Gör det inte krångligare än så.
- [x] Fartyg ska ha hitbox. *(förslag från Kevin)* Klart i 0.64.
  - Oklart exakt vilka fartyg som menas (det stora fartyget som går under bron, NPC-båtarna eller alla). Kevin sa bara "gör så att fartyg har hitbox".

### Omgång 6: människor
**Folk i stan**
- [x] NPC-människor som går och springer runt i stan. Det ska vara många, och de ska ha namn. (0.255)

**Kända personer, med namnskylt så att man ser vem det är**
- [x] ICA-Jocke står vid ICA. *(0.52: han står i kassan inne på ICA Nära Bron)*
- [x] Peter von Carlsberg står vid Pottskär, och även kvar vid sitt hus. (0.260)
- [x] Isak står utanför Isaks hus. (0.255)
- [x] Olles mamma står utanför Olles lägenhet. (0.255)

**Krockar**
- [x] Kör man på någon finns en liten animation: personen trillar omkull eller flyger iväg. Den har en hitbox. (klart)
  - Inget grovt eller otäckt.

### Omgång 7: gå in och göra saker
- [x] ICA mer detaljerat, och man kan gå in i ICA. *(0.52, se punkten nedan)*
- [x] **Gå in på ICA Nära Bron, handla och hämta paket.** *(förslag från Isak, klart i 0.52)*
  - Så blev det: butiken byggs i `ica(D)` i `platser.js` (huset har `open`, så det står inget massivt block i vägen). Skjutdörrarna (`SLIDES`) glider upp när man är nära. `PL.ica(P)` säger vilken zon man står i. I `game.js` finns varorna i `ICAV`: Coca-Cola 15 kr, fryspizza 45 kr, kanelbulle 12 kr, lösgodis 25 kr. E vid varan lägger den i korgen (högst 4), E i kassan betalar. Går man ut utan att betala ställs varorna tillbaka. Colan ger sockerkick (springa 25 % fortare i 30 s). Första paketet kommer efter 2,5–4,5 minuters spelande, sedan 8–12 minuter efter att man hämtat det. Paketet innehåller Trocadero, energidryck, chokladkaka eller cola.
  - Isak: "Jag vill att vi ska lägga till så att man kan gå in på ICA-bron. Alltså ICA Nära." När man är där inne ska man kunna gå runt, och det ska se ut som på ICA, så realistiskt som möjligt. Kolla upp online hur butiken ser ut.
  - Det som finns om butiken på nätet: ICA Nära Bron, Tumbovägen 2 i Kvicksund, en liten närbutik som också är paketombud. Öppettiderna (mån–fre 7:30–20, lör 9–20, sön 9–19) stämmer med skylten som Kevin byggt efter Street View. Bilder inifrån butiken hittades inte, så inredningen blir som i en vanlig ICA Nära: frukt och grönt vid entrén, hyllor med varor i gångar, kylar med mejeri och drycker längs bakväggen, frysboxar, bröd, lösgodis, kassan vid utgången och en paketdisk.
  - Kevins fasad (gula paneler, rosa hörn, rött band med öppettider) behålls. Entrén får skjutdörrar av glas som öppnas av sig själva.
  - **ICA-Jocke står i kassan** (Isak bekräftade det; se också ICA-Jocke i Omgång 6). Han har namnskylt.
  - **Köpa små saker, inte så mycket.** Isak: "typ så att du kan köpa en cola, du kan dricka, du kan köpa en fryspizza eller liknande. Lite små saker … ganska simpelt." Man tar varan i butiken och betalar hos ICA-Jocke. Pengarna är samma plånbok som Kvicksundsraketen på Papa Jun. Colan går att dricka efteråt.
  - **Hämta ut paket.** Man får en notis på telefonen att man har fått ett paket, och hämtar det vid paketdisken inne på ICA.
  - **Inte PostNord.** Isak vill inte använda det riktiga postbolaget, utan ett eget namn: paketen kommer från **Ollkens Åkeri** (Isak skrev namnet så).
  - **Det finns något i paketet**, till exempel en dricka eller liknande (Isak bekräftade det).
- [x] **ICA Nära Bron mer detaljerad, som i verkligheten.** *(förslag från Isak, klart i 0.60)*
  - Inte gjort: julpyntet (tomteluvor och rosetter) är bara i december på riktigt, så det kom inte med.
  - Isak: "gör ICA mer detaljerad. Gå på ICA Nära Brons sociala medier och kolla hur det ser ut. Jag vill att det ser ut som det gör i verkligheten. Kolla vad du kan hitta om just den ICA-butiken."
  - Vad som finns på nätet: butiken har Instagram (@icanarabron, profilbild "Kvalitetscertifierad butik"). Utan inloggning syns bara de senaste inläggen: reklamblad "Veckans bästa klipp!" (röda och gula), julens öppettider och fyra bilder inifrån. ica.se säger samma adress och öppettider (Tumbovägen 2, mån–fre 7:30–20, lör 9–20, sön 9–19), att butiken är paketombud och har kampanjen "Lågt pris varje dag". Facebook går inte att se utan inloggning.
  - Det bilderna visar inne i butiken, och som ska in i spelet:
    - **Vitt innertak med synliga grå ventilationsrör** och långa rader av lysrör, i stället för ett platt tak med paneler. Vita pelare.
    - **Ett kaffehörn "coffee dreams"**: vita skåp med en svart kaffeautomat, en skärm på väggen och kartonger bredvid.
    - **Dryckesgång med höga hyllor fulla av flaskor** (läsk i röda, gröna, gula och svarta flaskor, ofta i flera rader).
    - **Kylar med glasdörrar och ljus inuti** längs väggen.
    - **Ett runt kampanjbord** mitt i butiken med ost, korv och flaskor, och gula och röda skyltar "Veckans bästa klipp!".
    - **Personalen har svarta kläder med ICA-märke.** ICA-Jocke byter från röd till svart tröja.
    - **Julpynt** (tomteluvor och röda rosetter i december) och skyltar för "Veckans bästa klipp!" och "Lågt pris varje dag".
  - Hur butiken är planerad (var hyllorna står) syns inte på bilderna, så planlösningen från 0.54 behålls. Bara det som går att se på bilderna ändras.
- [x] **Hotbar för allt man har med sig.** *(förslag från Isak, klart i 0.56)*
  - Så blev det: `SAKER` i `game.js` (namn, kort namn, ikon, Drick/Ät och vad som händer). `giveItem('id')` lägger saken i hotbaren, `hotFits([...])` kollar plats, `useSlot(i)` använder den. Rutorna ritas i `drawHotbar()`. Musen är låst när man spelar, så det vanliga är knapparna 1–6; klick fungerar på mobil och när musen är fri.
  - Isak: man ska se sakerna man håller i. "Till exempel köper jag en fryspizza, vill jag kunna se den hela tiden tills jag ätit upp den."
  - Den ska vara universell: **alla saker** hamnar i hotbaren. Köper man en Kvicksundsraket på Papa Jun hamnar den också där, och den försvinner när man dricker den (man dricker den alltså inte direkt vid baren längre). Gilliniels regel gäller fortfarande: tre raketer inom 60 sekunder och man dör, men nu räknas det när man dricker dem.
  - **6 rutor, nere i mitten.** Samma sak staplas i en ruta (2 cola blir en ruta med 2). Isak valde det.
  - **Använd en sak med sifferknapparna 1–6** (eller klicka på rutan). Då äter eller dricker man den, och den försvinner. Isak valde det.
  - **Fryspizzan äter man direkt** (den behöver inte värmas). Isak valde det.
  - **En regel för nya saker.** Isak sa "regex" och menade en regel (han bekräftade det): alla saker man kan bära finns på ett gemensamt ställe i koden (`SAKER` i `game.js`). Lägger man till en ny sak framöver, till exempel cigaretter, skriver man en rad där, och då hamnar den automatiskt i hotbaren och förbrukas när man använder den. Regeln skrivs också in i LASMIG.md.
  - Är hotbaren full kan man inte köpa eller hämta mer, och spelet säger det.
  - **Ändring efter 0.56** *(förslag från Isak, klart i 0.57)*: hotbaren ska vara **lite mer genomskinlig**, ligga **lite längre ner** ("så att den inte är i mitten av skärmen") och **bara synas när man har saker i den**, inte hela tiden. Längst ner vid kanten går inte, där sticker telefonen upp och kontrollhjälpen står, så den läggs tätt ovanför knapparna (Kliv ur, Ta bilen) med lite mindre rutor.
- [x] **Merch-shop i telefonen, och paket bara när man beställt.** *(förslag från Isak, klart i 0.58)*
  - Så blev det: appen heter Merch. Tröjor 100 kr ("I ❤️ Ollken", "I ❤️ Kvicksund", "Jag ❤️ Kvicksund Drift"), byxor "Kvicksund" (text längs låret), driftskor (gul rand) och keps "KVD" för 75 kr. Åtta färger, samma som på Navet. Flera paket som är framme hämtas samtidigt.
  - Isak: paketen från Ollkens Åkeri ska inte komma "helt random". Det ska bara komma paket om man faktiskt har beställt något. De slumpade paketen tas bort.
  - Man beställer i **telefonen**: en ny app med en liten shop. Där köper man kläder för sina pengar (samma plånbok som på ICA och Papa Jun): **tröja, byxor, skor och keps**, som på Navet, fast med andra designer. Mer merch.
  - Designer som Isak nämnde: en tröja med **"I ❤️ Ollken"** (stavat med två l, Isak skrev det så), en med **"I ❤️ Kvicksund"**, och **"Jag ❤️ Kvicksund Drift"**. "Några sådana saker."
  - Inte dyrt: ungefär **75 kr och 100 kr**.
  - Man ska kunna **välja färg** på plaggen.
  - När man har köpt levereras det med **Ollkens Åkeri** (Isak bekräftade: bara Ollkens, inte flera åkerier). Man får en **notis på telefonen** när paketet har kommit och hämtar ut det vid paketdisken på ICA Nära Bron.
  - **Leveranstid 1–2 minuter** efter beställningen (Isak valde det).
  - **När man hämtar ut paketet tar man på sig plagget direkt** (Isak valde det). Det sparas, och man kan också välja det i provrummet på Navet efteråt.
  - **Kläderna sparas** till nästa gång man spelar, och **kompisarna ser trycket online** (Isak valde det).
  - Kläder är inte saker man äter eller dricker, så de hamnar inte i hotbaren. De finns i en egen lista (`MERCH`).
- [x] Papa Jun: man kan sätta sig och ta en öl. (0.255)
- [x] Odd Jennys: man kan köpa en glass. (0.255)
- [x] Gymmet: man kan gå och gymma. (0.79)
- [x] Pottskär: 11 grillplatser där man kan grilla, till exempel marshmallows. (0.255)

### Omgång 8: uppdrag
- [x] Isak behöver skjuts till Olle: hämta Isak och lämna honom hos Olle. (0.255)
- [x] Råna ICA. (0.255)
- [x] Uppdrag från Olles mamma utanför Olles lägenhet. (0.255)

### Omgång 9: poäng, race och lägen
**Poängtavla**

**Race-app i telefonen**

**Mer att tävla i**
- [x] **Burnout med W + S.** Bilen står kvar med spinnande bakhjul. Klart i 0.171.
- [x] Rullande burnout och styrning med A och D under sladd och burnout. Klart i 0.172.
- [x] **Fler startalternativ.** W + mellanslag och snabbare start efter burnout. *(förslag från William)* (0.255)
  - När man släpper kommer man iväg snabbare än vanligt.
  - Så man kan burna inför en start, till exempel i ett race.

### Omgång 10 och framåt: snyggare Kvicksund
**Papa Jun**
- [x] Tillåt flera köp och visa fall, död och återuppståndelse vid tre drinkar på en minut. Klart i 0.53.
- [x] Trappa genom häcken vid tikibaren, entréramp, gästdetaljer och köp av Kvicksundsraketen. Klart i 0.50.
- [x] Anpassa fasaden och uteserveringen efter foton av restaurangen. Klart i 0.47.
- [x] Utöka Papa Juns terrass med nivåskillnad, buskar, flaggstänger, tikibar och livespelning. Klart i 0.48.

**Tumbo Husvagnar**
- [x] Ligger vid Gröndalsrondellen. Det är jättestort i verkligheten, men nu står bara ett litet hus där. Bygg en stor fastighet. Klart i 1.35.
- [x] Där finns ett hemligt fordon: en husvagn eller en husbil. Klart i 1.37: en husbil från 70-talet längst bort på ställplatsen norr om affären.

**Motorbanan**
- [x] (1.40, Kevin) Eskilstuna Track & Resort, racingbanan i Gröndal, ordentlig. Kevin har byggt en första version. William: "GTR- eller ETR-motorpark".
  - 1.37: färgerna, grusplanerna och parkeringen stämmer nu med flygbilden, och MK Eskils bana och timmerupplaget bredvid finns. Kvar: husen och depån mer i detalj.

**Väder och årstider**

**Resten av husen**
- [x] **Husen i södra Kvicksund mer detaljerade, som Williams hus på Nyckelön.** *(förslag från Isak)* Klart i 1.14.
  - Isak: "Jag vill att husen ska se ut som de gör i verkligheten." Hus som redan är byggda för hand (Papa Jun, ICA, våra egna) ändras inte.
  - Alla hus, garage och bodar från Jungfruhamnsvägen till Källviksvägen (756 st) ligger i `sodrahus.js`, en rad per hus. De ritas av samma kod som på Nyckelön (`nyHouse` i `world.js`).
  - Formen kommer från OpenStreetMap och flygbild. Taktyp, takfärg, takkupor och solceller är avlästa från flygbild.
  - Väggfärgerna kommer från Google Street View (2026) för ungefär 180 byggnader (140 av dem bostadshus). Resten har en trolig färg efter taket och grannarna. Ser någon ett hus med fel färg: ändra första bokstaven i husets kod.
  - Inte gjort: antal våningar och fönster är gissade för hus som inte syns från gatan.
- [x] **Nytt uppdrag hos Hampus: "Hjälp en gooner".** *(förslag från Isak)* Klart i 0.283.
  - Tas genom att prata med Hampus vid Stensjöpärlan, bredvid hans andra uppdrag, och går att spela hur många gånger man vill (XP bara första gången). Han säger inte först vad det handlar om. Det är bara för den som tog det: utan uppdraget finns varken Erica, hårddisken eller filmerna.
  - **Film 1:** Hampus i soffan, "5 år tidigare", meddelandet till Stina, drömmen med picknick på Tegelvikens skoltak, skärmbilden av chatten och listan med alla som har blockerat honom.
  - **Röda tornet:** Erica kommer fram vid dörren (film 2). Uppe i kontrollrummet öppnar man bron med tre knappar (bommar, lås, klaffar, tangent 1–3 går också). Sedan "Förstör bevisen": hårddisken märkt Niemi. Erica undrar vad man gör, man gömmer den bakom ryggen med E och kallpratar om hennes nya kille (film 4). Man går till fönstret mot norr, öppnar det med E, lurar Erica att titta bort och kastar ut hårddisken (film 5). Bron är stängd när man går därifrån.
  - **Hem till Hampus:** man pratar med honom, och sista filmen visar vad som egentligen hände: hårddisken landar i Olles båt hos Maja och Elin, de ser den på Olles tv (man ser bara deras miner), och Hampus fotar dem genom fönstret och lägger till dem på Snapchat (film 6). Ger 1000 XP. Bron stängs även om man avbryter uppdraget.
  - Allt ligger i `gooner.js`: replikerna i `film1`–`film6`, telefonen i `tel` och namnen i `TJEJER`. Filmerna spelas av Filips filmkamera (`sixtenfilm.js`).
- [x] **RB1 som lackering i stället för klistermärke.** *(förslag från Isak)* Klart i 0.167.
  - Isak: hela bilen rosa med lite glitter, vita kilar med en tunn svart linje, svart framläpp, sidokjolar och diffuser, och loggan bara på dörrarna.
  - Väljs bland färgerna i garaget. Låses upp av samma achievement som förut (dansa hemma hos Isak). Klistermärkena är borttagna.
- [x] **Klistermärken på bilarna, det första är RB1.** *(förslag från Isak)* Klart i 1.38. Borttaget i 0.167.
  - Isak: klistermärken som man sätter på bilen på samma sätt som färgerna, låsta från början. De ska gå att placera på olika platser, och en av dem är stort på motorhuven. Vi gör ett märke i taget.
  - **RB1:** runt, rosa, efter Isaks bild. Låses upp när man åker hem till Isaks stuga och dansar (achievementet "Hemma hos Isak").
  - **Platser:** motorhuven (stort), dörrarna, taket och baktill. Man väljer varje plats för sig i garaget under fliken Märken. Alla bilar har dem, utom där det inte finns någon yta (Sidvind GT har glastak, bakom lastbilens hytt sitter släpet).
  - Märket ligger **ovanpå** bilens vita streck. Det följer karossens form, dörren när den öppnas och bucklor. De andra spelarna ser det.
  - Nytt märke: en bild i `marken/` och en rad i `MARKEN` i `klister.js`.
- [x] **Tumbo: sträckan mellan Kvicksund och Gröndal mer detaljerad.** *(förslag från Isak)* Klart i 1.35.
  - Uppskattat: väggfärgerna på de flesta husen (bara ett tjugotal syntes i Street View), allt på anstalten utom husens form, muren och stängslen, hur möblerna och hyllorna står inne i butikerna, och var höbalar, buskar och brevlådor finns. Vet någon bättre är det bara att ändra i `tumbohus.js` och `tumbo.js`.
  - Isak: området mellan Kvicksund och Gröndal ska bli mer dekorerat, husen och kyrkan mer detaljerade, Tumbo Möbler och Tumbo Husvagnar ska byggas väldigt detaljerat och anstalten bli noggrannare.
  - **Husen** (Tumbo, Klockarvägen, Lillåsen, Smedby, Sörby, Gröndal): samma metod som på Nyckelön och i södra Kvicksund (`nyHouse`). Nytt: läget passas in på flygbilden och takfärgen läses av automatiskt, sedan granskas varje hus för hand. "Hus" som egentligen är parkerade bilar och husvagnar tas bort.
  - **Tumbo kyrka:** putsat torn med svartbrun träspira i tre avsatser och lökkupol, gröna plåttak, korsarmar, rundat kor, stenmur med grindar, gravar, runstenar och de röda bodarna vid vägen.
  - **Tumbo Möbler:** det valmade huset med röda bandet, entrén, utbyggnaden, flaggorna, lagerhuset med lastkajen och möbelbilen. Går att gå in i. Släpcenter bredvid.
  - **Tumbo Husvagnar:** alla fyra hallarna, glasentrén, solcellerna, flaggorna mot E20, stängslet, grinden, ljusmasten och raderna med husvagnar och husbilar. Går att gå in i.
  - **Anstalten Hällby:** husens form, muren och stängslen från den öppna kartan. Google och flygbilden har suddat ut anstalten med flit, så fasader och detaljer är påhittade.
  - **Vägen:** lyktstolpar, kraftledning, räcken, brevlådor, soptunnor, skyltar, hö och träd.
- [ ] **Löpande, övergripande mål (William 2026-12-29):** alla hus i hela Kvicksund ska byggas efter hur de faktiskt ser ut på Google Maps, en gata i taget.

**Södra Kvicksundsvägen, ICA–Tegelviken**
- [x] **Vägen och cykelbanan mellan ICA och skolan som i verkligheten, och ett kidsgäng som rånar.** *(förslag från Isak)* Klart i 0.66. Inte gjort: kidsgänget delas inte online (varje dator har sitt eget gäng).
  - Isak: "fixa vägen och cykelbanan mellan ICA till skolan (den som går längs vatten). Den vi har nu är okej men den är inte så detaljerad. Jag vill att det ska se ut som det gör i verkligheten, kolla Google Maps Street View." Både vägen och cykelbanan. Isak bekräftade att det är Södra Kvicksundsvägen (från ICA tätt längs vattnet och upp mot Tegelviksskolan).
  - "Kolla på alla skyltar på vägen, vart de är placerade, fartgupp och markeringar."
  - Det Street View visar (juni 2026), från ICA mot skolan:
    - Vid ICA (nr 45): vattnet till vänster, streckad mittlinje, en gul varningsskylt "Farthinder" till höger. Alltså ett gupp strax efter.
    - Längs vattnet (nr 35–10): smal väg, **vägräcke mot vattnet** till vänster, höga lyktstolpar på vänster sida, **stenmur och häck** till höger. Vid nr 35 har gångfältet på vänstra kanten en **heldragen vit linje**. Soptunnor vid infarterna, flaggstänger och tjocka häckar.
    - Efter backen (nr 27 och framåt): bredare väg med **streckad mittlinje och streckade kantlinjer**, lagningar i asfalten, **busshållplats** till höger. Höga lyktstolpar till vänster.
    - **Cykelbanan** går på vänster sida bakom en gräsremsa och buskar, med **egna låga lampor**.
    - Nr 13–9: björkar, industrihus till höger, en stor **parkering**. Vid slutet ett **övergångsställe** med blå skyltar på svartvita stolpar på båda sidor.
  - **Kidsgänget** (Omgång 6, människor): ett gäng kids som går mellan skolan och ICA. **Bara ett gäng på hela sträckan**, så de är sällsynta. Pratar man med dem (E) blir de aggressiva och **jagar en ett litet tag** och säger att de vill ha ens pengar. **Står man still slår de ner en** och tar pengar. Isak bestämde: de tar **hälften av plånboken** (minst 20 kr). Det använder slagsmålen från 0.63 (`gotHit`, `P.knock`).

**Skjulet i skogen vid Väg 940 (hemligt, som casinot)**
- [x] **Ett rött skjul i skogen där en kille säljer weed. Man kan sitta vid ett bord, dricka och käka snacks.** *(förslag från Isak)* Klart i 0.68, flyttat till rätt ställe vid Väg 940 i 0.69. Musiken hörs bara när motorljudet är på (ljudknappen). Ruset och musiken är bara lokala, inte online.
  - Isak: skjulet står där det riktiga står, vid 59.422811, 16.322034 i skogen norr om Väg 940 väster om Tumbo (x ungefär 120, z ungefär 3027, i den större kartan från `kx.json`). En smal stig går dit från grusvägen som svänger in i skogen från Väg 940. Man ska knappt se huset från vägen.
  - Skjulet är rött, med skog runt om och en liten stig från vägen som leder dit. Man kan gå in.
  - Inne står säljaren: blå vinterjacka, svart keps och guldkedja. Han gungar lätt och är lite animerad.
  - Weed kostar 50 kr och hamnar i hotbaren (`SAKER` i `game.js`). Röker man blir man hög i 30 sekunder, och allt går i slowmotion, bara för en själv (som Kvicksundsraketen).
  - Man kan sätta sig vid ett litet bord, dricka och käka snacks (gratis).
  - En högtalare i skjulet spelar dov hiphop-musik. Den hörs bara när man går på stigen och närmar sig, inte från vägen.
  - Lowkey: skjulet står inte på kartan och har ingen skylt. I patchnoterna står det bara "Tumbo-easteregg".
- [x] **Insidan av ICA Nära Bron med samma planlösning som i verkligheten, och energidryck.** *(förslag från Isak)* Klart i 1.31.
  - Källor: butikens Instagram (, december 2026), ett foto inifrån på Google Maps (2017), tjänsterna på ica.se, och Isak som har berättat var allt står.
  - Från Isak: sluss innanför skjutdörrarna, in till vänster och ut till höger. Kassa och paket till höger, kaffehörnan precis innan utgången, lösgodis bakom slussen bredvid ena kassan, frukt och bröd till vänster, frysar på vänstra kortsidan, kylar längst in, läsk i mitten.
  - Från bilderna: ostbordet med rödrutig duk, "coffee dreams" i trä och orange, spelstället, burvagnar med paket, julmust mitt emot kylarna, röda bandet på väggen, prickigt golv, silvriga rör, cola ovanför frysarna, röd glassbox, rund spegel i taket.
  - Uppskattat, finns inte på någon bild: exakta mått, vad som står på varje hylla, blommornas plats, hyllan "Hushåll" och personaldörren. Vet någon bättre är det bara att ändra i `ica`.
  - Energidryck: 15 kr, i kylen längst in till höger. 50 % fortare i 45 sekunder, både när man går och springer. Läggs inte ihop med colans sockerkick.
- [x] **ICA, parkeringen och avfarten från 56:an som i verkligheten.** *(förslag från Isak)* Klart i 1.29. Efter Google Street View (juni och juli 2026), flygbild och OpenStreetMap.
  - Avfarten: svängfält från 56:an, droppformad refug med påbudsskyltar, väjningslinje, räcke på norra sidan och skylt mot Papa Jun.
  - Busshållplatsen Kvicksund: väderskydd, plattform med kantsten, papperskorg och lyktstolpe. Buss 61 stannar där.
  - Parkeringen: 14 rutor mot vägen, en rad framför butiken, grusremsa med stora stenar, infart bara från Tumbovägen.
  - Fasaden: svart mansardtak, skärmtak med röda stolpar, bandet med öppettiderna, ICA-skylten på taket, affischerna, pallarna, cyklarna och uteplatsen mot 56:an. Entrén sitter på västra halvan.
- [x] **Ingen symbol för skjulet på kartan.** *(förslag från Isak)* Klart i 1.26. Lövet som kom med kartsymbolerna i 0.90 är borta ur `POIS`. Lägg inte tillbaka det, skjulet är ett easteregg.
- [x] **Bara skjulet i gläntan, och ett nytt rus utan slowmotion.** *(förslag från Isak)* Klart i 0.70.
  - De två husen från kartdatan där skjulet står (vid x 118, z 3029 och x 141, z 3021) tas bort, så att det bara är det röda skjulet.
  - Ruset går inte längre i slowmotion, spelet går i vanlig fart. Det ska bara kännas så.
  - Allt ljud får massor av reverb medan man är hög (eko på huvudvolymen).
  - Färgerna är kvar som de är. Skärmen zoomar långsamt in och ut, och kameran gungar som förut.
- [x] **Starkare rus, och en hemlig klubb under skjulet.** *(förslag från Isak)*
  - Ruset: synfältet (field of view) zoomar in och ut mycket tydligare. Röker man flera förstärker de varandra: mer zoom, mer gung och starkare färger.
  - En lucka i golvet i skjulet. Den öppnas med en kod på en knappsats: 1337.
  - Under luckan: IBIS Clubhouse, ett stort klubbrum med fyra dansare på varsin påle (samma figur som i husvagnen vid Grillen), DJ, dansgolv, publik, rökmaskiner, ljuskäglor, lasrar, discokula och dunkande house. Musiken hörs bara där nere.
  - En bar med skumma drinkar som bara finns där. De läggs i hotbaren (`SAKER`). Man vet inte vad som händer: man kan dö, bli jättesnabb, hoppa högt, bli seg, krympa, se allt upp och ner, hitta pengar, bli helad eller vakna på en slumpad gata.
  - Allt ligger i en egen fil, `klubb.js`. Lowkey: patchnoterna säger bara "Tumbo-easteregg".

### Förslag som inte passar någon omgång än
Hit kommer idéer som inte liknar något i omgångarna ovan. Flytta upp dem till en omgång när ni bestämmer er.
- (tomt just nu)

## Så ligger det till (William 2026-12-29)
William har gått igenom hela listan. Det här är det som är kvar:
- [x] William: taxin: man ska inte behöva köra tillbaka till taxistationen efter ett uppdrag. Efter 10–30 sekunder ringer någon igen. Under tiden står det "Du är ledig, jobb kommer inom kort". (0.260)
- [x] William: Ol i taxiuppdragen ska heta Oskar, med k, och se ut som Oskar. Det är samma person. (0.260)
- [x] William: polisen ska komma mycket mer sällan. Det ska krävas till exempel fem döda för en stjärna, och två eller tre stjärnor ska vara mycket svårare att få. Längs vägen mellan ICA och Tegelviken råkar man köra på folk och fick tre stjärnor direkt. (0.260)
- [x] William: det ska dyka upp mycket färre poliser. (0.260)
- [x] William: fiskekarta som alla som fiskar kan köpa. Den ringar in områdena: vad som är öppet vatten, Mälaren och de andra vattnen. (0.263)
- [x] William: fler fiskar, så att varje vatten har fem. Vattnen är: alla vatten, Nyckelön (runt hela ön från Lillövägen ner till Rasholmsvägen, utom Åvändan), Åvändan (tydligt markerad), södra Kvicksund (hela stranden från Sjöhagsvägen längst ner till vänster bort till Lundsuddevägen) och öppet vatten (hela Mälaren). (0.263)
- [x] William: fest hemma hos William. Poolen är öppen, musiken dunkar, grabbarna hänger där och det är mycket folk på tomten. (0.263)
- [x] William: fler hemligheter i fisket. (0.263)
- [ ] William: Racen ska bli svårare. Någon annan än Williams AI tar det.
- **Löpande:** nya och hemliga bilar, riktiga hus och riktiga hitboxar.
- **Allra sist, i version 1.0:** ekonomin görs om, namnet byts och alla börjar om. De tre hör ihop. Inget av det görs nu.

<details><summary>Struket av William 2026-12-29</summary>

- **Telefonens ringapp:** man ska kunna prata med varandra på riktigt (mikrofon, PeerJS `peer.call`).
- **Kameraappen:** filma och spara filmerna (MediaRecorder på kamerans canvas).
- **Realistiska motorljud från bilarna:** varje bil ska låta som en riktig bil av sin sort, på tomgång, när man gasar, växlar och släpper gasen. I dag görs ljuden av kod i `game.js` (sök "nytt motorljud"): Sund 56 och Pilen RS har V8, Sidvind GT är elbil, Viken diesel, Gnistan trecylindrig och Mälaren rak sexa. **Bestämt av Kevin:** använd riktiga, inspelade motorljud som är fria att använda (till exempel CC0). Kontrollera licensen för varje ljud och skriv upp källan och licensen i spelet.
- **Genomskinliga rutor på alla bilar:** alla bilar ska ha rutor man kan se igenom, precis som Sund 56, så att man ser kupén och den som kör utifrån. Utgå från hur Sund 56 är gjord. Bilar som saknar inredning behöver få en, annars ser man rakt in i en tom bil.
- Riktiga motorljud: de första (CC0 från OpenGameArt) lät dåligt och togs bort i 1.12. Hitta bättre ljud om Kevin vill.
- Andersson: HLB-anstalten uppdateras. Nu sitter en gripen spelare 30 sekunder på gården (`STRAFF` och `GARD` i `polis.js`).
- Röstsamtal och FaceTime är testade med riktig anslutning mellan två flikar på samma dator (1.30). Testa med två datorer och riktiga mikrofoner.
- Alla bilar ska funka med 2+ personer: kolla att det funkar i alla bilar online.
- ~~Tims hus, Rasholmsvägen 28~~: klart i 0.265.
  - Ska vara extra "pimpat", extra fixat.
  - Brevlådan ska stå tydligt vid vägen. Förut fanns ingen brevlåda där.
- **Sundbyviksvägen** snyggare, hela gatan, där Andersson bor. Anderssons hus ingår.
- Stensjöpärlan ska bli ännu mer lik verkligheten.
- Man ska kunna gå in i Olles lägenhet.
- Alltid senaste versionen: versionsnummer på filerna, så att ingen behöver trycka Ctrl+F5 för att få det nya. *(förslag från Kevin, inte bestämt)*
- Prestandaläge för svaga datorer och mobil. *(förslag från Kevin, inte bestämt)*
- Alla fordon är egna saker i världen. Man hoppar ur ett och tar ett annat.
  - [x] **Människan och bilen som egna enheter.** *(förslag från William, 0.80)* *Första steget klart i 0.82: bilar man lämnar står kvar i världen som egna saker (`KVCARS` i `game.js`, sparas i `kvd.bilar`), och man kliver in i vilken som helst med E (`enterLeft`). De ritas av `KVM.left` i `world.js`. De andra spelarna ser ens lämnade bilar och kan kliva in i dem sedan 0.83 (`lc`, `take`, `KVM.leftRemote` i `world.js`). Kvar: att spelaren och bilen blir två objekt även inne i koden (i dag är `P` fortfarande den man styr).* William: "bilen och människan hänger väldigt mycket ihop. Jag vill att du särkopplar dem, så att en bil är en egen enhet och människan är en egen enhet." Man ska fortfarande börja i en bil, inte till fots, men människan och bilen ska inte vara hårt kopplade till varandra.
  - I koden i dag är spelaren och bilen samma sak (`P` i `game.js`: `P.x`/`P.z` är bilen när man kör och gubben när man går, och den parkerade bilen ligger i `P.park`). Lånebilar och kapade bilar är en `P.loan` ovanpå det. Att dela upp det rör nästan allt (körningen, kameran, online-paketen i `world.js`), så det görs som en egen version.
- Bilen hör inte ihop med en viss spelare. Man kan ta någon annans bil i multiplayer, och sedan ändra den bilen. *Delvis klart i 0.83: man kan kliva in i bilar som de andra har lämnat. Kvar: ta bilen någon just klev ur (den de kan gå tillbaka till med R), och ändra bilen man har tagit i garaget.* *Klart i 0.87: man kan ta bilen någon sitter i eller just klev ur (`takeRemote` i `game.js`). Kvar: ändra bilen man har tagit i garaget.*
- William: cirka 30 uppdrag från riktiga händelser. William skriver och skickar dem. De kommer i slumpad ordning, och man får garanterat ett man inte har kört tills alla 30 är klara. Sedan slumpas de om och om igen.
- William: Oskars handskrivna taxiuppdrag från 0.173 behålls. De 15 automatiska tas bort. Totalt ska det bli 30, och resten skriver William. (De automatiska är borttagna i 0.181. Tre av 30 är klara: Tim, Ol och mopedvurpan.)
- William: Piren byggs om efter bilder.
- Lackering och dekaler på alla bilar, och tillval även för Pilen och Gnistan. *(förslag från Kevin, inte bestämt; tillval för Pilen klart i 0.52)*
- Tuning i garaget: däck, styrvinkel och fjädring som ändrar hur driften känns. *(förslag från Kevin, inte bestämt)*
- Bilradio med kanaler. *(förslag från Kevin, inte bestämt)*
- Nya bilar att köra runt med, och fler hemliga bilar. *Delvis klart i 1.42: Tjuren V12 (Filip).*
- Uppdrag (missions) med olika berättelser och scenarion.
- Poängen syns på sidan av skärmen, i multiplayer och gärna även när man spelar ensam.
  - Den visar högsta poäng och rekord för alla i samma rum, så att man ser vem i rummet som har högst.
- Man kan bjuda in folk till ett race, både race som redan finns och race man sätter ut direkt ("race on demand"). Racet startar inne i rummet man redan är i.
- **Startgridden:** den som bjuder in står först.
  - Den som går med flyttas dit, var de än är på kartan, och ställs upp bredvid.
  - Trean ställs bakom ettan, fyran bakom tvåan, och så vidare.
- **Målet:** den som startar racet sätter ut en nål på kartan där målet är. Man tar den snabbaste vägen dit, hur man vill.
- Den som startar väljer något av två sätt att hindra genvägar:
  - **Checkpoints** längs vägen.
  - **Bara på väg:** kör man utanför vägen kommer "Håll dig på vägen" upp. Man åker inte ut ur racet.
- Driftzoner med medaljer, till exempel bron, rondellen och racingbanan, och bästa poäng per zon. *(förslag från Kevin, inte bestämt)*
- Lägen i Spela tillsammans: tandemdrift, följa John, kull. *(förslag från Kevin, inte bestämt)*
- Fotoläge och repris av de bästa sladdarna. *(förslag från Kevin, inte bestämt)*
- Väder: regn och blöt väg som glider mer, snö och vinterväg, dimma. *(förslag från Kevin, inte bestämt)*
- Isbana på Mälaren på vintern: drifta på isen nedanför bron. *(förslag från Kevin, inte bestämt)*
- Husen bakom ICA. Kevin har påbörjat dem, men de är pausade.

</details>
