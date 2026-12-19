# Kvicksund Drift – roadmap

William och Kevins gemensamma roadmap: vad som är gjort, vad som görs nu och vad som kommer sedan.
Spela: https://kempamedettan.github.io/Kvicksund-Drift/kvicksunddrift/

## Fortsätt där den andra slutade

Skriv till din AI: **"Läs kvicksunddrift/ROADMAP.md och kvicksunddrift/LASMIG.md och fortsätt där William slutade"**
(eller "där Kevin slutade"). Så här gör AI:n då:

1. `git pull --rebase`, så att du har det senaste från GitHub.
2. Läs **Läget just nu** nedan och den första omgången som har punkter kvar (`- [ ]`). Gör dem uppifrån och ned.
3. Följ reglerna i LASMIG.md:
   - ändra bara i `kvicksunddrift/`;
   - ny version för varje uppladdning (+0,01), i båda raderna i `index.html`;
   - skriv patch notes i `index.html`;
   - börja commit-meddelandet med versionen;
   - `git pull --rebase` innan `git push`.
4. När du är klar:
   - bocka av punkterna här (`- [x]`);
   - skriv en rad under **Versioner**;
   - uppdatera **Läget just nu**, så att nästa person vet var den ska fortsätta.
5. Kommer det nya önskemål: lägg in dem i rätt omgång här, så att roadmapen alltid är hela listan.

## Läget just nu (uppdatera vid varje version)

- **Senaste version:** 0.26 (William).
- **Nästa steg:** Omgång 2, grabbarnas hus i detalj. Börja med Markus hus, sedan Tims hus.
- **Vad som behövs:** bilder från Google Maps och Street View på husen. William skickar skärmbilder, eller så använder du dem som redan finns.
- **Var husen är i koden:** `FRIENDS` i `platser.js`. Där står namn, adress, koordinater och brevlådan.
  - Omräkning från Google Maps-koordinater: x = (lon − 16.319913) · 56620, z = −(lat − 59.450002) · 111320.
  - Olles lägenhet är porten mitt på det södra huset i Stensjöpärlan.
- **Bra att veta:**
  - Moppen är bara en per rum och ligger vid ICA.
  - Stegring görs med vänster Shift, eftersom Ctrl+W stänger fliken.
  - Rumskoderna har två tecken.
  - Tims SMS skickas av `timSms()` i `world.js`.

## Versioner

| Version | Av | Vad |
|---|---|---|
| 0.15 | William | Finalen i `kvicksunddrift/`, Isaks hus, regler för hur vi jobbar |
| 0.16 | William | Spela tillsammans fungerar igen |
| 0.17 | William | Multiplayer med lyktor, gående och delade fordon, bron, Coral Ivory med mera |
| 0.18 | William | Tåget går inte att köra igenom, bättre klaffar på bron, brovakten heter Tim |
| 0.19 | William | Hårda krascher kastar upp bilen, stegring på moppen |
| 0.20 | Kevin | Dörren öppnas, man kliver i och ur, ny Gnistan, lastbil med släp, volym, strålkastare |
| 0.21 | Kevin | Startmeny med stora knappar, lastbilens förarvy, backkamera, fågelvyn, cykelvägar i tunnlarna |
| 0.22 | Kevin | Andras bilar inte platta i multiplayer, strålkastare och släp syns hos andra |
| 0.23 | Kevin | Andras lyktor utan konstiga bollar, gula menyknappar, hörnbrädor som inte flimrar |
| 0.24 | William | En moppe vid ICA, båt och båttrailer syns hos andra, Tims SMS till alla, rumskoder med två tecken, Gösholmen, patch notes, grabbarnas hus |
| 0.25 | William | Rätt läge för Kevins, Anderssons och Willes hus, kartnamn tonar in vid zoom |
| 0.26 | William | Markus och Tims hus rätt, Olles lägenhet vid porten, hela namnet på brevlådorna |

## Omgångar

### Omgång 1 – 0.24: multiplayer-fixar och grabbarnas hus
- [x] Moppen vid ICA: bara en per server. Den står kvar där den lämnades och alla ser den.
- [x] Andra ser att man sitter rätt på moppen och ser när man stegrar.
- [x] Båttrailern och båten syns för alla (bilen drar trailern, man sitter i båten).
- [x] Tims SMS om bron går till alla i rummet.
- [x] Kortare rumskoder (2 tecken).
- [x] Gåsholmen heter Gösholmen.
- [x] Patch notes visas när man startar spelet (senaste versionen).
- [x] Grabbarnas hus som platser på kartan och startplatser: Tims hus (Rasholmsvägen 28), Williams hus (Backastigen 4),
      Willes hus (Sandabadstigen 8), Olles lägenhet (Kvicksundsstigen 6), Anderssons hus (Sundbyviksvägen 19),
      Kevins hus (Laxvägen 7), Markus hus (Paradisvägen 18).

### 0.25–0.26: kartan och husens lägen
- [x] Kevins, Anderssons, Willes, Markus och Tims hus på rätt ställe (koordinater från Google Maps).
- [x] Kartan: områden syns utzoomat, hus och landmärken tonar in vid inzoomning. Tumbo vägskäl borta, Nyckelön flyttad.
- [x] Olles lägenhet vid porten mitt på södra huset i Stensjöpärlan.
- [x] Hela namnet syns på brevlådorna.

### Omgång 2 – 0.27: grabbarnas hus och gator (viktigast nu)
- [ ] Grabbarnas hus i detalj efter Google Maps, Street View och era bilder: form, färg, tak, altan, staket, träd,
      familjebilen på uppfarten. Markus hus först, sedan Tims hus (extra snyggt), Anderssons, Kevins, Willes, Williams.
- [ ] Rasholmsvägen snyggare, ända bort till Maxtavägen.
- [ ] Sundbyviksvägen snyggare, hela gatan.
- [ ] Stensjöpärlan mer lik verkligheten, och Olles lägenhet går att gå in i.
- [ ] Olles mamma står utanför porten (blir uppdragsgivare i omgången med uppdrag).

### Omgång 3 – 0.28: köra överallt där man ska kunna köra
- [ ] Piren: betongblocket är fast, man kan köra ut på det.
- [ ] Passagen under stationen och under bron fungerar från båda håll (inget vatten i vägen).
- [ ] Köra bil på tågbron och på gång- och cykelbanan.
- [ ] Vägräcken lika låga som de är på riktigt, så att man kan hoppa över dem.
- [ ] Ut ur tunnlar i hög fart: bilen ska kunna lätta i stället för att klistra i backen.
- [ ] Hålet i Nyckelövägens uppförsbacke.
- [ ] Höjdskillnaden där Williams gamla karta möter Kevins nya (den långa nedförsbacken genom hela kartan).
- [ ] Golfbanan och golfen fungerar igen.

### Omgång 4 – 0.29: alla fordon blir saker i världen
- [ ] Alla fordon är egna saker: man kliver ur en och in i en annan, även andras bilar i multiplayer.
- [ ] Sätta sig bredvid någon i deras bil, eller ta över den.
- [ ] Kliva ur bilen i låg fart (inte bara när den står helt still).
- [ ] Parkerade bilar på parkeringar runt om (går att ta).
- [ ] Grabbarnas familjebilar utanför deras hus.

### Omgång 5 – 0.30: mer trafik
- [ ] NPC-bilar krockar med varandra.
- [ ] Tätare trafik och fler sorters fordon: fyrhjuling, golfbil, lastbil med "Berglunds Åkeri".
- [ ] Nya bilar att köra, och fler hemliga bilar.

### Omgång 6 – 0.31: människor
- [ ] Folk som går runt i stan, med namnskylt på de kända.
- [ ] ICA-Jocke vid ICA, Peter von Carlsberg på piren, Isak utanför Isaks hus.
- [ ] Kör man på någon trillar de omkull och flyger lite (inget otäckt).

### Omgång 7 – 0.32: gå in och göra saker
- [ ] ICA mer detaljerat, gå in i ICA.
- [ ] Papa Jun: sätta sig och ta en öl.
- [ ] Odd Jennys: köpa en glass.
- [ ] Gymmet: gå och gymma.
- [ ] Pottskär: 11 grillplatser, grilla marshmallows.

### Omgång 8 – 0.33: uppdrag
- [ ] Uppdrag med olika berättelser, t.ex. "Isak behöver skjuts till Olle", och uppdrag från Olles mamma.
- [ ] Råna ICA och andra scenarion.

### Omgång 9 – 0.34: race och poäng
- [ ] Poängtavla i rummet: allas högsta poäng, vem som leder.
- [ ] Race-app i telefonen: bjud in, alla ställs upp i ett startgrid bakom den som bjöd in, mål som en nål på kartan,
      checkpoints eller "håll dig på vägen".

### Omgång 10 och framåt: snyggare Kvicksund
- [ ] Tumbo Husvagnar vid Gröndalsrondellen, stor anläggning, hemligt fordon: husbil eller husvagn.
- [ ] Eskilstuna Track & Resort (GTR) i Gröndal ordentligt.
- [ ] Resten av husen, en gata i taget.
