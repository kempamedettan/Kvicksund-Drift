# Kvicksund Drift – Oskarversion

En kopia av finalen (`kvicksunddrift/`, version 0.39) där **Grillen (Kvicksunds Restaurang) på Nyckelövägen går att gå in i**.
Finalen i `kvicksunddrift/` är inte ändrad. Roadmapen finns kvar där: `kvicksunddrift/ROADMAP.md`.

Spela: https://kempamedettan.github.io/Kvicksund-Drift/oskarversion/

## Vad som är ändrat jämfört med 0.39

- `platser.js`: ny funktion `grillen(D)` som bygger huset med samma verktyg som Isaks hus (väggar med hål, dörrar som går att öppna, golv man går på, förstapersonskamera inne). Det gamla massiva huset tas bort (`h.gone`), så man krockar inte längre med en låda.
- `world.js`: den gamla Grillen (typ 12) ritas inte längre där. Altanens trall, pergolan, stolarna, rampen, skylten "Grillen" och parkeringen är kvar.
- `index.html`: versionen heter Oskarversion och patch notes beskriver ändringen.

## Underlag

- Utsidan: Street View (grå liggande panel, rött tegeltak, vita knutar, två vita dörrar mot altanen, skylten på taket).
- Insidan: två foton inifrån, tagna från högra dörren. Åt vänster: gång med stendisk, barbänk vid fönstret, kylar och glassfrys. Åt höger: matsal med buffé och bord.
- Gången går mellan de två dörrarna; den lila väggen (med glassfrysen) är längst in bortom vänstra dörren (enligt Oskar).
- Altanen och östra altanen med partytälten: Street View från sydost (juni 2026). Den västra delen av altanen syns inte på den bilden, så rampen där är kvar som förut.
- Husvagnen bakom västra gaveln, med blå tunna, parasoll och elskåp: Street View från grusplanen väster om huset.
- Husvagnens insida (Oskars önskemål): vanlig planlösning med soffgrupp fram, pentry, säng bak, och en stång i mitten med en dansande figur. **Gissat:** dörren på norra sidan (syns inte på bilden) och hela inredningen.
- Köket: ett foto taget från disken in mot köket (köksö, kakel, fläkt, gyrogrill, gasolkök, stekbord, mörk dörr till vänster).
- **Gissat:** förrådet bakom den mörka dörren, exakt var innerväggarna står och hur stora rummen är. Skicka bilder om något ska ändras.

## Var i koden

Allt för huset ligger i `grillen(D)` i `platser.js`. Koordinaterna är `f` längs fasaden (åt höger sett utifrån) och `r` ut mot altanen, i meter från husets mitt. Golvet ligger i höjd med altanen.

Husvagnen ligger i samma funktion (sök på "husvagnen"). Figuren vid stången ritas i `build()` och rör sig i `PL.frame` (via `PL.dancer.step`), bara när man är inom 40 m.
