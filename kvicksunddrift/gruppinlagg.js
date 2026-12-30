// William 0.205: allt som NPC:erna skriver i Kvicksundsgruppen (appen ligger i gruppen.js). Här lägger man till nya inlägg.
//
// Ett inlägg: {v:vem, t:text, b:bild (filnamn i mappen gruppen/, utan .jpg), k:[[vem, kommentar, sekunder efter inlägget], …]}
// Alla namn är vanliga påhittade förnamn eller folk som redan finns i spelet. Skriv inte in riktiga personers inlägg från Facebook.

// slumpas fram ett i taget, i samma ordning för alla i rummet. Alla visas en gång innan de börjar om
export const SLUMP=[
 // ---- Papa Jun och Tommen
 {v:'Tommen',t:'Någon som vill ta en öl på Papa Jun? Jag sitter redan här.',b:'tommen',k:[['Lasse','Du satt där igår också',25],['Tommen','Samma öl',50],['Papa Jun','Nej Tommen, det är det inte.',80]]},
 {v:'Papa Jun',t:'Nu finns det billig öl! Först till kvarn. 🍺',b:'papajun',k:[['Tommen','Är på väg',8],['Tommen','Är framme',20],['Birgitta','Finns det kaffe också?',70]]},
 {v:'Papa Jun',t:'Kan någon komma och hämta gubben som är kvar här? Vi stängde för länge sedan.',k:[['Anette','Vilken av dem?',20],['Papa Jun','Han med solglasögonen. Han säger att han väntar på bussen.',45],['Göran','Det går ingen buss därifrån',75]]},
 {v:'Papa Jun',t:'Till dig som lånade en stol från uteserveringen: vi såg dig. Lämna tillbaka den så säger vi inget mer.',k:[['Tommen','Jag satt på den',30],['Papa Jun','Hela vägen hem?',50]]},
 // ---- ICA-Jocke
 {v:'ICA-Jocke',t:'Veckans bästa klipp på ICA Nära Bron: kanelbullar! Nybakade, och de brukar ta slut fort. Välkomna in! /Jocke',b:'ica',k:[['Birgitta','Sparar du två till mig?',30],['ICA-Jocke','Självklart Birgitta!',55],['Kenneth','Va fan, jag stod ju först',90]]},
 {v:'ICA-Jocke',t:'Till er som parkerar tvärs över tre rutor: det finns linjer på marken. De är vita. /Jocke',b:'felpark',k:[['Göran','Tack! Äntligen någon som säger det',20],['Jimmy','Man måste ju ha plats att svänga ut',45],['Göran','Du har en moped Jimmy',65]]},
 {v:'ICA-Jocke',t:'Vi har fått in mer energidryck. Nej, jag tänker inte fråga vad ni ska ha den till. /Jocke',k:[['Jimmy','👀',15],['Anette','Inte konstigt att det låter hela nätterna',50]]},
 {v:'ICA-Jocke',t:'Någon har glömt en hel kundvagn med fryspizza vid 56:an. Den går att hämta i kassan, men skynda. /Jocke',k:[['Lasse','Vad är det för sort?',25],['ICA-Jocke','Mjuk.',45]]},
 // ---- Lindström och fisket
 {v:'Lindström',t:'Söker fisk. Allt av intresse. Har spön, har bete, har tid. Kom förbi garaget.',b:'lindstrom',k:[['Bengt','Har du provat i sjön?',25],['Lindström','Jag tar den kommentaren med ro.',60]]},
 {v:'Lindström',t:'Den som säger att det inte finns gädda här har inte suttit still länge nog.',b:'hamnen',k:[['Kenneth','Jag satt i fyra timmar',30],['Lindström','Som jag sa.',45]]},
 {v:'Bengt',t:'Fick en på säkert åtta kilo vid bryggan i morse! Tyvärr släppte den precis innan jag hann ta kort.',b:'batvy',k:[['Lindström','Jaså.',20],['Kenneth','Förra veckan var den fem kilo',40],['Bengt','Den växer',60]]},
 // ---- internet är nere (igen)
 {v:'Anette',t:'Fibern funkar inte. Någon mer som har internet nere?',k:[['Göran','Nere här med',12],['Birgitta','Ja! Sedan i förmiddags',28],['Per Watz','Nej nej nej, mitt internet är också nere.',45],['Göran','Konstigt att det alltid händer när du har varit ute och kört Per',70],['Per Watz','Jag har varit hemma hela dagen',95]]},
 {v:'Göran',t:'NU ÄR INTERNET NERE IGEN. Tredje gången den här veckan! Skriver det här från mobilen uppe på taket.',k:[['Anette','Samma här på Väsbyvägen',15],['Per Watz','Mitt med. Väldigt tråkigt.',35],['Jimmy','Hur ser det ut däruppe?',60],['Göran','Man ser Per Watz. Han har en stor tång.',90]]},
 {v:'Birgitta',t:'Är det någon som vet när internet kommer tillbaka? Jag var mitt i ett program.',k:[['Lasse','De sa på tisdag',20],['Birgitta','Vilken tisdag?',35],['Lasse','Det sa de inte',50],['Per Watz','Nej nej nej, här är det också nere',75]]},
 {v:'Per Watz',t:'Hej grannar. Säljer koppar. Mycket koppar. Fråga inte så många frågor.',k:[['Göran','VAR KOMMER DEN IFRÅN PER',15],['Per Watz','Det där var en fråga.',30],['Anette','Nu dog mitt internet',55]]},
 // ---- trafiken och bron
 {v:'Adam',t:'Kan vi snälla få ett farthinder i Nyckelöbacken? Eller två. Eller en mur.',b:'grillen',k:[['Anette','Skriver under direkt',20],['Jimmy','Farthinder går att hoppa på',40],['Adam','JIMMY',50]]},
 {v:'Jimmy',t:'Jalla, nu kör vi fort! 🏁',b:'fart',k:[['Adam','Det är alltså DU',10],['Göran','Regnumret är noterat',30],['Jimmy','Det är min kusins bil',50]]},
 {v:'Göran',t:'Vem är det som burnar gummi utanför ICA? Hela altanen luktar.',k:[['Jimmy','Kan vara vem som helst',15],['Göran','Det står JIMMY på bakrutan',35]]},
 {v:'Marie',t:'Körde någon precis över cykelbron med BIL?',k:[['Lasse','Den bar i alla fall',25],['Marie','Det var inte det jag frågade',40]]},
 {v:'Kenneth',t:'Stor eloge till chauffören på 61:an som väntade på mig i dag. Sådant gör en glad!',k:[['Kerstin','Så fint att höra ❤️',30],['Göran','Så det var därför den var sen',60]]},
 {v:'Lasse',t:'Smäll nyss?? Någon mer som hörde?',k:[['Anette','Ja! Rutorna skakade',10],['Marie','Lät som ett avgassystem',25],['Bengt','Kan ha varit jag',50],['Lasse','Vad menar du Bengt',60]]},
 // ---- borttappat, upphittat och till salu
 {v:'Marie',t:'Min katt har försvunnit! Han heter Sixpack, är grå och lyssnar inte på någonting. Hör av er om ni ser honom. ❤️',k:[['Birgitta','Åh nej, jag håller ögonen öppna',20],['Lasse','Det sitter en grå katt i mitt kök',50],['Marie','Behåll honom där!!',60],['Lasse','Han äter min lax',80]]},
 {v:'Lasse',t:'Såg den här nyss. Är det någons katt? Lite suddigt, men den är längst till höger.',b:'skog',k:[['Marie','Det där är en sten',20],['Lasse','Den rörde på sig',45],['Göran','Zooma in. Det är en sten.',70]]},
 {v:'Kerstin',t:'UPPHITTAT: en vänstersko, storlek 44, mitt på Kvicksundsbron. Hänger på räcket.',b:'brovag',k:[['Tommen','Äntligen',25],['Kerstin','Ska du ha den?',40],['Tommen','Nej, men jag har undrat',60]]},
 {v:'Kenneth',t:'SÄLJES: studsmatta. Finns numera hos Göran, sedan det blåste. Köparen hämtar.',k:[['Göran','Den ligger på mitt växthus Kenneth',15],['Kenneth','Växthuset ingår inte',35]]},
 {v:'Bengt',t:'Skänkes: soffa, tresits. Den som bär får den. Den som bär nerför trappan får kaffe också.',k:[['Anette','Vilken våning?',20],['Bengt','Tredje',30],['Anette','Nej tack',35]]},
 {v:'Birgitta',t:'Har bakat för mycket igen. Kom förbi om ni är sugna, dörren är öppen.',k:[['Lasse','Är på väg',8],['Tommen','Är på väg',12],['Kenneth','Vad är adressen?',30],['Birgitta','Följ Lasse',45]]},
 {v:'Kenneth',t:'Någon som har en släpvagn att låna ut i helgen? Lämnas tillbaka i ungefär samma skick.',k:[['Göran','Var är den du lånade i våras?',20],['Kenneth','Det är därför jag behöver en',45]]},
 // ---- vänliga frågor och information
 {v:'Kerstin',t:'Hej hej! Är det någon som ska till Västerås i morgon och kan ta med en byrå? Den är inte så stor. 😊',k:[['Kenneth','Hur stor är "inte så stor"?',20],['Kerstin','Två personer och en släpvagn',40],['Göran','Kenneth har min släpvagn',60]]},
 {v:'Papa Jun',t:'Information till våra gäster: vi har öppet som vanligt i dag. Tommen har redan fått sitt bord. Varmt välkomna! 🥰',b:'junkvall',k:[['Birgitta','Så mysigt! Vi kommer ❤️',20],['Tommen','Det är MITT bord',40]]},
 {v:'Marie',t:'Nu säljer vi lotter till förmån för ungdomarna! Vi står utanför ICA tills de tar slut. 🎉',b:'ica',k:[['Birgitta','Säljer ni i morgon också?',20],['Marie','Ja, om Lasse inte köper alla',40],['Lasse','Jag känner att det är min tur nu',60]]},
 {v:'Bengt',t:'Dagens historiefråga: vad hette huset som låg till höger på bilden? Rätt svar kommer i kväll.',b:'sundet',k:[['Ulla','Där har det aldrig legat något hus',20],['Stig','Det var ett skjul. Jag byggde det.',45],['Bengt','Sorry! Jag har tappat bort lappen med svaret.',90]]},
 {v:'Anette',t:'Är det någon som har en skruvmejsel jag kan låna? Ingen butik som jag har varit i har haft öppet. 🙈',k:[['Lasse','Du kan få låna min!',15],['Lasse','Den är hos Kenneth',30],['Kenneth','Vilken skruvmejsel?',50]]},
 {v:'Birgitta',t:'Tack till den snälla personen som lämnade in min plånbok på ICA! Det värmer i hjärtat. ❤️',k:[['ICA-Jocke','Så fint! Vi har en påse vantar här också, om någon saknar. /Jocke',25],['Kerstin','Så fint att det finns snälla människor 🥰',45]]},
 // ---- fler grannar
 {v:'Roffe',t:'Vem har ställt sin bil PÅ GREENEN? Golfbanan är alltså ingen parkering!',b:'felgreen',k:[['Jimmy','Den bara rullade dit',20],['Pia','Räknas det som hole in one?',40],['Roffe','NEJ PIA',50]]},
 {v:'Gunnel',t:'Till ägaren av den röda bilen utanför ICA: du tar upp två rutor och en pensionär.',b:'felpark',k:[['Stig','Pensionären är jag. Jag kom inte in i min bil.',25],['ICA-Jocke','Jag ropar ut det i högtalaren! /Jocke',50]]},
 {v:'Conny',t:'Ny dag, nya möjligheter. Korv till frukost.',b:'selfiegrill',k:[['Pia','Klockan är halv åtta Conny',15],['Conny','Därför bara en',30],['Adam','Såg du vem som körde förbi nyss?',55]]},
 {v:'Hasse',t:'Var tionde gång jag är här tar jag en bild. Det här är nummer 212.',b:'selfiebro',k:[['Ulla','Du ser likadan ut på alla Hasse',20],['Hasse','Det är samma tröja',35]]},
 {v:'Jonas',t:'Första dagen på nya jobbet! Får ställa ihop kundvagnarna. 💪',b:'selfieica',k:[['Gunnel','Lycka till! ❤️',15],['ICA-Jocke','Bra jobbat Jonas! /Jocke',30],['Hasse','Det saknas en vagn. Fråga inte hur jag vet det.',60]]},
 {v:'Fatima',t:'Hej grannar! Nyinflyttade i Stensjöpärlan. Vad ska man göra först i Kvicksund?',b:'stensjo',k:[['Tommen','Papa Jun',5],['Ulla','Välkomna! Kom på kaffe 🥰',25],['Göran','Skaffa mobilt internet',45],['Per Watz','Välkomna! Vilket elskåp hör ni till?',70]]},
 {v:'Pia',t:'Åttonde dagen i rad med morgondopp på Sanda! Vem vågar hänga på i morgon?',b:'badplats',k:[['Linnea','Hur varmt är det i?',20],['Pia','Det är inte viktigt',35],['Conny','Jag kan hålla handduken',55]]},
 {v:'Stig',t:'Förr fanns det EN båt här, och den var min farfars. Nu är det fullt. Fint är det i alla fall.',b:'batar',k:[['Bengt','Sjönk inte den?',20],['Stig','Den vilade',35]]},
 {v:'Linnea',t:'Pappa lät mig köra hela vägen ut! Vi träffade nästan ingenting. 🚤',b:'batvy',k:[['Hasse','Nästan?',15],['Linnea','En boj. Den mår bra.',30]]},
 {v:'Ulla',t:'Spelar bandet i kväll också? Man hörde "Drunken Sailor" ända hem till mig i går. Sex gånger.',b:'junbord',k:[['Papa Jun','De spelar tills någon hämtar dem',20],['Tommen','Jag önskade den',40],['Ulla','Sex gånger?',50],['Tommen','Ja',55]]},
 {v:'Lena',t:'Säljer: golfbil. Går bra. Bromsar ibland. Säljes på grund av det sista.',b:'golfbil',k:[['Roffe','Är det klubbens?',20],['Lena','Meddelande skickat',35]]},
 {v:'Robban',t:'Någon som har en domkraft? Och en bärgare? Och ett alibi?',k:[['Conny','Vad har du gjort',15],['Robban','Inget. Än så länge har jag bara gjort det en gång.',40]]},
 {v:'Ali',t:'Vi söker två spelare till padeln i kväll. Nivå: vi skrattar mest.',k:[['Fatima','Jag är med!',15],['Hasse','Jag har rack från 1988',35],['Ali','Det är ett tennisrack Hasse',50]]},
 {v:'Gunnel',t:'Vem är det som tutar utanför kyrkan mitt i natten? Körens inspelning är förstörd.',k:[['Jimmy','Vilken tonart?',20],['Gunnel','G',40]]},
 {v:'Mona',t:'Igelkott i trädgården! 🦔 Vad äter de? Den har tagit kattens mat, och kattens plats.',k:[['Linnea','Åh så söt!!',10],['Marie','Är det säkert att det inte är min katt?',35],['Mona','Den har taggar Marie',50]]},
 {v:'Sven-Erik',t:'Jag undrar bara vem som bestämmer över vädret i den här kommunen. Nu räcker det.',k:[['Stig','Det var sämre förr',20],['Mona','Ring kommunen',40],['Sven-Erik','De svarade att det är växlande',70]]},
 {v:'Kaptenen',t:'Till den som landade en BIL på mitt lastdäck: snyggt. Men gör inte om det.',b:'kapten3',k:[['Jimmy','👀',10],['Hasse','Fick den biljett?',30],['Kaptenen','Den fick åka med till nästa hamn',50]]},
 {v:'Azita',t:'Lediga tider på salongen i dag! Kom som du är, gå som någon annan. ✂️',k:[['Conny','Kan man bli lång?',20],['Azita','Bara i håret',35]]},
 // ---- ledtrådar till de legendariska fiskarna. Skriv aldrig rakt ut vilken fisk det är, var man ska stå eller hur man gör
 {v:'Roffe',t:'Var ute och spelade golf i dag. Slog ner tre bollar i dammen, och jag svär att en av dem kom tillbaka.',b:'golf',k:[['Pia','Du slog fyra',20],['Lindström','Hm. Det ryktas om en och annan fisk där ute.',45],['Roffe','På en GOLFBANA?',60],['Lindström','Jag har redan sagt för mycket.',80]]},
 {v:'Lena',t:'Någon på klubben som vet vad som plaskar så förskräckligt vid vattenhindret? Jag missade en putt på 40 centimeter.',b:'green',k:[['Roffe','Det var inte plasket Lena',20],['Hasse','Det såg ut som en svans. En platt.',45],['Lindström','Vilket spö har du i bagen?',70]]},
 {v:'Gunnel',t:'Var på en liten promenad ut till ön i dag. Så stilla och fint! Men vad är det som följer efter en under plankorna?',b:'spang',k:[['Stig','Den gjorde så redan på 60-talet',25],['Mona','Jag springer alltid sista biten',45],['Lindström','Stanna nästa gång. Och titta ner.',70]]},
 {v:'Ali',t:'Tappade mobilen mellan två plankor på väg hem från ön. Den hann aldrig nå botten.',k:[['Fatima','Vad menar du?',15],['Ali','Något tog den',30],['Göte','Ring den och lyssna.',55],['Lindström','Hur stor var munnen? Frågar åt en vän.',80]]},
 {v:'Mona',t:'Frågade de polska fiskarna i hamnen om det nappar. Alla tre svarade nej samtidigt, innan jag hade pratat klart.',b:'hamnen',k:[['Robban','De bad mig gå hem',20],['Hasse','De har stått på samma fläck i tre år',45],['Lindström','Man står inte tre år på en dålig fläck.',70]]},
 {v:'Linnea',t:'Är det någon som kan polska? De ropade något om "legendarna" när jag kom med mitt spö.',k:[['Ali','Det betyder nog lunch',20],['Lindström','Det betyder inte lunch.',40]]},
 {v:'Lindström',t:'Får många frågor om DEN fisken. Svar: vem har sagt att det bara finns en? Och ingen av dem bryr sig om nybörjare. Öva först.',b:'lindstrom',k:[['Jonas','Hur mycket ska man öva?',20],['Lindström','Tills jag börjar prata med dig.',45]]},
 {v:'Göte',t:'Ut på tur med båten i dag igen. Fin fångst, men den stora håller sig undan. Den bor inte här ute, om ni frågar mig.',b:'gote',k:[['Linnea','Var bor den då?',20],['Göte','Närmare land än folk tror.',45],['Lindström','Göte. Tyst.',60]]},
 // ---- allmänt gnäll och vardag
 {v:'Göran',t:'Någon har parkerat framför min infart. Jag har skrivit en lapp. Den är på två sidor.',k:[['Marie','Förlåt! Flyttar nu',30],['Göran','Sida två gäller fortfarande',50]]},
 {v:'Anette',t:'Till er som eldar i trädgården: man kan inte ha tvätt ute då. Bara så ni vet.',k:[['Bengt','Det är inte jag',20],['Anette','Jag ser dig Bengt',30]]},
 {v:'Kerstin',t:'Vad flyger det för helikopter över Kvicksund? Den har cirklat i tjugo minuter!',k:[['Lasse','De letar efter någon',15],['Göran','Hoppas att det är han på mopeden',35],['Jimmy','Ha ha',45],['Jimmy','Är den kvar?',70]]},
 {v:'Kerstin',t:'Vilken kväll vid vattnet. Man glömmer lätt hur fint vi har det här. ❤️',b:'solnedgang',k:[['Birgitta','Så vackert!',20],['Kenneth','Underbart',40],['Göran','Ja, när det är tyst',70]]},
 {v:'Marie',t:'Vi borde ordna en städdag i hamnen. Vem är med?',b:'batar',k:[['Birgitta','Jag tar med fika!',15],['Lasse','Jag kommer på fikat',30],['Kenneth','Samma',35]]},
 {v:'Lasse',t:'Hur mycket är en rimlig summa att betala för att någon klipper en häck? Frågar åt min fru.',k:[['Per Watz','Jag kan klippa. Har egen tång.',20],['Göran','Låt honom INTE klippa',30]]},
 {v:'Jimmy',t:'Fråga: hur långt kan man hoppa från Piren om man teoretiskt sett har fart?',k:[['Bengt','Till vattnet',20],['Adam','Teoretiskt sett ringer jag polisen',45]]},
 {v:'Göran',t:'Påminner om gruppens regler: håll god ton, inga försäljningar utan pris och INGA fler inlägg om Lasses katt som är en sten.',k:[['Lasse','Den har flyttat på sig igen',15],['Göran','Lasse.',25]]}
]

// händelser i spelet som får någon att skriva. {n} = spelarens namn, {v} = farten eller platsen. Flera varianter: en lottas
export const HANDELSE={
 // William 0.270: löpargänget skriver var de är. {v} = platsen
 lopare:[
  {v:'Löpargruppen',t:'Nu är vi {v} och springer förbi! Häng på! 🏃',k:[['Lasse','Jag hejar från soffan',15],['Anette','Så duktiga ni är!',30]]},
  {v:'Löpargruppen',t:'Springer {v} just nu. Tuta gärna, men kör inte på oss. 👟',k:[['Göran','Bra tempo!',20],['Birgitta','Glöm inte reflexerna 😊',35],['Löpargruppen','Alltid reflex, Birgitta!',50]]},
  {v:'Löpargruppen',t:'Dagens runda är i gång och vi är {v}. Alla är välkomna, det finns inga dåliga tider! 💪',k:[['Jimmy','Räknas det om man åker moped?',18],['Löpargruppen','Nej Jimmy.',30]]},
  {v:'Löpargruppen',t:'Halvvägs! Vi är {v}. Någon har tappat en vattenflaska, hör av dig om den är din.',k:[['Adam','Den är min. Jag springer inte ens.',22]]}],
 // någon kör över 100 km/h förbi Kvicksundsgrillen
 fart:[
  {v:'Adam',t:'Fan vad fort de kör i Nyckelöbacken! Minst {v} km/h förbi Grillen nyss. Det bor FOLK här!',b:'grillen',k:[['Anette','Hörde det ända hit',15],['Göran','Tog du regnumret?',30],['Adam','Det gick för fort!',40]]},
  {v:'Adam',t:'NU KOM DET EN TILL! {v} km/h i Nyckelöbacken! Min korv blåste av tallriken!',k:[['Lasse','Vad hade du på den?',15],['Adam','DET SPELAR INGEN ROLL LASSE',25]]},
  {v:'Adam',t:'Till dig som precis körde i {v} km/h förbi Grillen: jag vet inte vem du är, men jag kommer att sitta här i morgon också.',b:'grillen',k:[['Jimmy','{v}? Bara?',20],['Adam','Var är du just nu Jimmy',30]]}],
 // någon klippte ett elskåp åt Per Watz
 kabel:[
  {v:'Anette',t:'Nu dog internet igen! Är det någon mer som är utan? Vi bor vid {v}.',k:[['Göran','Nere här också!',12],['Per Watz','Nej nej nej, mitt internet är också nere.',28],['Birgitta','Såg någon med bultsax där nyss',50],['Per Watz','Det var nog en trädgårdsmästare',70]]},
  {v:'Göran',t:'Elskåpet vid {v} står öppet och det sprakar. INTERNET ÄR NERE. Vem gör så här?',k:[['Anette','Fjärde gången den här månaden!',15],['Per Watz','Fruktansvärt. Mitt är också nere.',30],['Göran','Du bor ju på andra sidan byn Per',50]]}],
 // William 0.228: fiberboden
 fiber:[
  {v:'Göran',t:'HELA INTERNET I KVICKSUND ÄR NERE! Hörde ni smällen? Fönstren skallrade ända hit!',k:[['Anette','Allt är dött här! TV:n också!',12],['Lasse','Fiberboden i Tumbo flög iväg. Jag såg den. Den FLÖG.',28],['Per Watz','Fruktansvärt. Vem gör så?',45],['Göran','Hur kan ni skriva här om internet är nere?',70],['Lasse','Skriv inte så Göran',85]]},
  {v:'Jimmy',t:'Vad fan, hela Kvicksund är släckt! Hela internet i Kvicksund är släckt! Vad fan är det som händer?',k:[['Göran','SPRÅKET JIMMY. Men ja. Vad fan är det som händer?',14],['Birgitta','Det small så att kaffet hoppade ur koppen',30],['Per Watz','Jag var hemma. Hela kvällen. Fråga vem ni vill.',48],['Anette','Ingen har frågat Per',66]]},
  {v:'Anette',t:'Internet är nere i HELA Kvicksund. Leverantören säger att boden i Tumbo "inte längre finns".',k:[['Birgitta','Vad betyder det? Har den flyttat?',15],['Jimmy','Uppåt ja',30],['Per Watz','Mitt är också nere. Tragiskt.',50],['Göran','Märkligt att du alltid är först att säga det Per',75]]}],
 // William 0.275: en bil har kört in i idrottshallen
 hall:[
  {v:'Anette',t:'Det står en röd Volvo I idrottshallen. Inte utanför. I.',k:[['Göran','Är det för handbollen?',14],['Birgitta','Det brinner ju!!',28],['Lasse','Vems Volvo?',44],['Kenneth','Ingens, tydligen',60]]},
  {v:'Göran',t:'VEM har kört in i idrottshallen på Tegelviken?! Det är ett hål i väggen!',k:[['Stig','Bra ventilation i alla fall',16],['Anette','Och brand, Stig.',30],['Jimmy','Gympan är inställd va?',48]]}],
 // William 0.275: macken har smällt
 mack:[
  {v:'Jimmy',t:'Vad fan var det precis som hände? Vad var det som sprängdes nu? Nu har det hänt någonting riktigt grovt!',k:[['Birgitta','Alla mina tavlor ramlade ner!',12],['Lasse','Det är ett HÅL i 56:an. Man kan parkera en buss i det.',28],['Per Watz','Jag låg och sov.',44],['Göran','Klockan är två på dagen Per',60]]},
  {v:'Göran',t:'MACKEN ÄR BORTA. Det är bara en krater kvar, hela vägen från 56:an till Båt-Sam! Vad fan var det som hände?',k:[['Anette','Vad var det som sprängdes nu då?',14],['Stig','Så var det inte 1974',30],['Lasse','Var ska jag köpa korv nu?',46],['Göran','LASSE.',58]]},
  {v:'Anette',t:'Vad var det som sprängdes nu? Hela huset hoppade! Nu har det hänt någonting riktigt grovt.',k:[['Jimmy','Macken. Eller det som var macken.',14],['Kenneth','Extreme Cargo har fått utsikt över ett hål',32],['Birgitta','Vägverket säger att det är lagat om en minut',50],['Göran','Det tror jag när jag ser det',66]]}],
 // någon har druckit för mycket och stupat
 full:[
  {v:'Papa Jun',t:'Kan någon hämta {n}? Ligger ner och säger att marken är skön.',k:[['Tommen','Låt hen ligga, det går över',15],['Birgitta','Stackars liten! Finns det en filt?',35]]},
  {v:'Tommen',t:'Skål för {n}, som inte kunde fullfölja kvällen. 🍺',k:[['Papa Jun','Du är inte bättre själv',20],['Tommen','Jag sitter i alla fall upp',35]]}],
 // fartyget Coral Ivory har passerat Kvicksundsbron
 kapten:[
  {v:'Kaptenen',t:'Tut tut, här kommer jag! 🚢',b:'kapten2',k:[['Linnea','TUT TUT!',10],['Stig','Vilken pjäs!',30],['Gunnel','Du skrämde mina höns',55]]},
  {v:'Kaptenen',t:'Tuuut! Hälsningar från bryggan. Härifrån ser man rakt in på Papa Jun.',b:'kapten3',k:[['Tommen','Vinkade jag?',15],['Kaptenen','Med båda armarna',30]]},
  {v:'Kaptenen',t:'Coral Ivory genom sundet igen. Två meter på varje sida och inte en repa. Tut tut!',b:'kapten1',k:[['Hasse','Jag har svårare att få in bilen i garaget',20],['Pia','Vi har sett ditt garage',35]]},
  {v:'Kaptenen',t:'Tut tut och tack för mig, Kvicksund! Vi ses på tillbakavägen.',b:'kapten4',k:[['Ulla','Ha en fin resa! ❤️',20],['Jimmy','Vågorna var sjuka',40]]}]
}

// det folk i gruppen svarar på spelarnas egna inlägg. MEDBILD används när inlägget har en bild
export const SVAR=[['Birgitta','Så trevligt ❤️'],['Göran','Har detta godkänts av gruppens admin?'],['Lasse','Håller med'],['Kerstin','Välkommen till gruppen!'],['Kenneth','Skrattade högt på bussen'],
 ['Anette','Skickar till min syster'],['Göran','Fel grupp?'],['Tommen','Kom till Papa Jun så pratar vi om det'],['Bengt','Så var det inte förr'],['Per Watz','Funkar ditt internet??'],['Marie','Följer'],['Jimmy','Legend'],['Ulla','Kram på dig 🥰'],['Stig','Det var bättre förr'],['Pia','Haha, så är det'],['Hasse','Vem frågade?'],['Fatima','Så kul!'],['Lindström','Nappade det?']]
export const MEDBILD=[['Birgitta','Vilken fin bild!'],['Kerstin','Var är det där taget?'],['Göran','Man ser min tomt i bakgrunden. Ta bort.'],['Lasse','Står det en katt där bak?'],['Kenneth','Den borde sitta på väggen hos ICA'],
 ['Anette','Så fint vi har det ❤️'],['Tommen','Var är ölen?'],['Bengt','Jag tog en likadan 1987'],['Marie','Såg du min katt när du var där?'],['ICA-Jocke','Snyggt! /Jocke'],['Jimmy','Brutal'],['Adam','Hoppas att du gick dit och inte körde'],['Gunnel','Den här delar jag! ❤️'],['Conny','Finns det korv där?'],['Mona','Såååå fint'],['Sven-Erik','Vilken kamera har du?'],['Linnea','Ny bakgrundsbild!'],['Lindström','Är det där en fisk i bakgrunden?']]
