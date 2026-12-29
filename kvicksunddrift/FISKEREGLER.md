# Regler för fisket i Kvicksund Drift

Läs hela den här filen innan du lägger till eller ändrar en fisk, ett spö, ett bete eller en båt. Det räcker inte att lägga in en fisk: den måste passa ihop med alla regler här.

Spelet kontrollerar fiskarna själv när det startar (`fiskregler.js`). En fisk som bryter mot reglerna kommer inte med, och konsolen (F12) säger vad som är fel. Alla siffror för fisket står överst i `fiske.js`.

## Grundidén
Fisket bygger på samma sorts mekanik som i Stardew Valley: kasta, vänta på napp och håll sedan fisken i ett fält. Olika vatten har olika fiskar, bättre grejer ger bättre fisk och man samlar på alla arter. Grafik, namn och siffror är våra egna.

## Så går det till
1. Välj spöet i hotbaren och ställ dig vid vatten.
2. Håll in vänster musknapp och släpp. Ju högre mätare, desto längre kast. Full mätare är ett perfekt kast och ger lite bättre chans på fin fisk.
3. Vänta på napp. Regn och Luktdeg gör att det går fortare.
4. Håll in knappen så går det gröna fältet upp, släpp så går det ner. Håll fisken i fältet tills mätaren är full.
5. Fisken hamnar i inventoryt (I). Sälj den hos Lindström.

## Kvalitet
Varje vanlig fisk finns i fyra kvaliteter: brons (priset i listan), silver (× 1,2), guld (× 1,45) och platina (× 1,8). Bättre spö, bete, fiskelevel, regn och perfekta kast ger bättre chans. Finare kvalitet ger också tyngre fisk och är lite svårare att få upp.

## Fiskelevel
Det finns fem levels. Varje fisk räknas. Leveln avgör vad man får köpa hos Lindström:

| Level | Fiskar från förra leveln | Låser upp |
|---|---|---|
| 1 | – | Nybörjarspö |
| 2 | 10 | Brett flöte, Luktdeg |
| 3 | 12 | Sportspö |
| 4 | 15 | Gulddrag, Lugn jigg |
| 5 | 25 | Mälarproffset |

## Vatten
| Kod | Vatten |
|---|---|
| `allt` | alla vatten (står alltid ensamt) |
| `nord` | Nyckelön: hela stranden runt ön utom Åvändan, från Lillövägen ner till Rasholmsvägen |
| `syd` | södra Kvicksund: hela stranden från Sjöhammarvägen bort till Lundsuddevägen |
| `avan` | Åvändan, även från båt |
| `oppet` | öppet vatten: hela Mälaren, från en båt eller från andra stränder |

**Varje vatten har fem egna fiskar** (det vatten som står först i `var`). Lägger du till en fisk är det bra om alla vatten får lika många.

**Fiskekartan** (köps hos Lindström) ringar in vattnen på den stora kartan. Den ritas i `fiskekarta.js` från samma regel som fisket (`omradet` i `fiske.js`), så de två stämmer alltid överens.

**Alla båtar följer samma regler.** Götes fiskebåt är ett alternativ till att ta en egen båt. Man åker med, går runt på däck och fiskar, och det räknas som öppet vatten. Ett lånespö ingår. Där finns inga egna fiskar, inga högre priser och ingen extra tur. Samma sak gäller nya båtar.

## Vanliga fiskar (`ARTER`)
| Fält | Betyder | Tillåtet |
|---|---|---|
| `n` | namnet | måste finnas |
| `kr` | priset för brons | 20–60 |
| `vanlig` | hur ofta den nappar | 5–30 |
| `kr` × `vanlig` | dyr fisk ska vara ovanlig | 380–600 |
| `kg` | [minst, störst] | 0,01–15 |
| `v` | hur fort den simmar | 1–6 |
| `t` | [kortast, längst] tid mellan ryck i sekunder | 0,4–3 |
| `amp` | hur långt den rycker | 0,3–0,85 |
| `var` | vilka vatten den finns i | koderna ovan |
| `om` | texten i Fiskopedia | måste finnas |

## Legendariska fiskar (`LEG`)
- De ger alltid 500 kr och finns bara i en kvalitet.
- Varje legendarisk fisk har **en egen plats** (`LEGPLATS`) och finns ingen annanstans. Två får inte ha samma plats.
- De nappar först från fiskelevel 3, och då på ungefär vart fjärde napp på rätt plats.
- De är svårare att få upp: fältet är mindre och man måste hålla ut längre.
- `kg` 0,1–35, `v` 4–5,5, `t` 0,5–1,5 och `amp` 0,65–0,8.
- `led` är en ledtråd i Fiskopedia. Den får inte avslöja platsen.
- **Skriv aldrig ut vilken fisk det är eller var den finns** i patch notes, roadmap eller andra texter. Skriv bara "hemligheter tillagda".

## Checklista för en ny fisk
1. Bestäm om den är vanlig eller legendarisk.
2. Bestäm vilket vatten den lever i. Finns fisken i Mälaren på riktigt? Behöver just det vattnet en fisk till?
3. Lägg in den i `ARTER` eller `LEG` i `fiske.js`. En legendarisk fisk ska också ha en rad i `LEGPLATS`.
4. Måla den i `ART` i `fiskbild.js`. Den syns i handen, inventoryt och Fiskopedia.
5. Starta spelet och öppna konsolen (F12). Det får inte stå något som börjar med "Fiskeregler:".
6. Fånga den på rätt plats, och kontrollera att den **inte** nappar i andra vatten.
7. Kontrollera Fiskopedia (den kommer med av sig själv) och sälj fisken hos Lindström.
8. Tänk på att en ny fisk gör achievementet för hela Fiskopedia svårare. De som redan har det behåller det.

Vill du ändra en regel? Ändra siffran i `fiskregler.js` **och** här, och skriv varför i commiten.
