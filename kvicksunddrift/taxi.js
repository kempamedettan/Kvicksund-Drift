// William 0.169: taxiuppdragen. De gamla femton är borttagna. Listan är tom tills de trettio nya är skrivna, och så länge är taxitjänsten
// "under konstruktion": man kan ta ut en taxi på stationen och provköra den, men det finns inga kunder.
// Lägg till ett uppdrag så här (jobb.js sköter resten: priset, klockan, nivåerna och pengarna):
//  {id:'eget-namn', titel:'Det som syns i rutan', folk:[['Namn',ou('#jacka','#byxor')], ...],   // max fyra, alla syns i bilen hos alla spelare
//   fran:['Startplats i game.js'] eller {name,x,z}, till: samma, hej:'när de hoppar in', pa:['på vägen', ...], tack:'när de är framme'}
//  Skriver en AI uppdraget: lägg till auto:true. Uppdrag utan auto delas ut först.
//  Valfritt: tid (1 = normal tid, 0.8 = bråttom), kr (fast pris, annars räknas det ut efter vägen), exakt:true (kunden står exakt på platsen)
export const ou=(t,b,s='#22262a',k=null,h='1.4',kr='176.80.1.1.0')=>[t,b,s,k,null,h,kr]
export const TJEJ='168.62.1.1.0.1.0.0.0',BARN='150.45.1.0.0'
export const TAXISC=[
 // Oskar 0.173: Tim ska hem efter natten.
 {id:'onenight',titel:'Tim efter en one night stand',namn:'Tim',folk:[['Tim',ou('#c8402c','#2b3242','#f2f2f2',null,'2.3')]],fran:['Stensjöpärlan'],till:['Tims hus'],
  hej:'Tja. Kör innan någon vaknar. Och ställ inga frågor.',pa:['Jag har bara en strumpa.','Vad var det för namn nu igen? Det började på E …','Säg inget till grabbarna. Speciellt inte Isak.','Jag skrev en lapp. Det stod ”tja”.','Är tröjan ut och in?','Jag smakar gammal pizza.'],tack:'Du har aldrig kört mig. Okej?'},
 // Oskar 0.173: Ol har fått för mycket på Papa Jun. vinglar: Ol står inte stilla medan hen väntar.
 {id:'ol',titel:'Ol ska hem från Papa Jun',namn:'Ol',vinglar:true,folk:[['Ol',ou('#3f5d8a','#2b2f3a','#22262a')]],fran:{name:'Papa Jun',x:99,z:-201},till:{name:'OL:s hus',x:1151,z:2889},
  hej:'Taxiii! Min bästa vän! Vad heter du?',pa:['Jag är inte full. Gatan lutar.','Vi tar en till! Vänd!','Var är min andra sko? Jaha, där.','Jag älskar den här bilen. Och dig.','Säg till när huset slutar snurra.','Hick.'],tack:'Här bor jag! Tror jag.'},
 // Oskar 0.173: Kevin och Olle har kört omkull med mopeden vid Gröndal. moped: mopeden ligger kvar bredvid dem.
 {id:'moped',titel:'Mopedvurpan i Gröndal',namn:'Kevin och Olle',moped:true,tid:1.1,folk:[['Kevin',ou('#d6a531','#222837','#222222','#1c1c1c')],['Olle',ou('#733868','#29354a','#22262a',null,'2.3','200.88.1.1.0')]],fran:{name:'rondellen vid Gröndal',x:2896,z:4535},exakt:true,till:['Stensjöpärlan'],
  hej:'Äntligen! Mopeden la av. Eller, vi la den.',pa:['Det var Olle som lutade fel.','Det var Kevin som körde.','Mitt knä gör ont.','Säg att vi punkade om någon frågar.','Mopeden hämtar vi en annan dag.','Har du plåster?'],tack:'Tack! Inget till någon om diket.'},
 // ---- Skrivna av Claude (auto:true). Växeln delar ut handskrivna uppdrag (utan auto) före de här.
 {id:'skorna',auto:true,titel:'Wille glömde fotbollsskorna',tid:.9,folk:[['Wille',ou('#3a8a4a','#222837','#f2f2f2','#1c1c1c')]],fran:['Willes hus'],till:{name:'KSK',x:1422,z:469},
  hej:'Matchen börjar och skorna låg hemma. Kör!',pa:['Vänster sko har jag. Tror jag.','Coachen ringer. Jag svarar inte.','Säg att det var trafik.'],tack:'Du räddade matchen. Kanske.'},
 {id:'siv',auto:true,titel:'Siv ska med tåget',tid:1.2,folk:[['Siv',ou('#8e4a6b','#3a3f55','#2c2c2c',null,'9.4',TJEJ)]],fran:['Tegelviken'],till:['Kvicksund station'],
  hej:'Tåget går snart och jag har packat tre väskor.',pa:['Stängde jag av spisen?','Förr gick det buss härifrån.','Vill du ha en karamell?'],tack:'Så snällt. Hälsa din mamma.'},
 {id:'pizza',auto:true,titel:'Pizzan kallnar',tid:.85,folk:[['Pizzabudet',ou('#b3121b','#1f2329','#f2f2f2','#b3121b')]],fran:['Grillen · Pizzerian'],till:['Williams hus'],
  hej:'Moppen startar inte och pizzan blir kall!',pa:['Håll den vågrätt. Eller, det gör jag.','Det luktar gott, va? Rör inte.','Han ger aldrig dricks ändå.'],tack:'Fortfarande ljummen. Snyggt!'},
 {id:'jubilaren',auto:true,titel:'Jubilaren är sen',folk:[['Andersson',ou('#2f3b52','#3a3f45','#1c1c1c','#23272c')],['Kompisen',ou('#d6a531','#222837','#222222')]],fran:['Anderssons hus'],till:{name:'Papa Jun',x:99,z:-201},
  hej:'Det är överraskningsfest för mig. Jag vet inget.',pa:['Jag ska se förvånad ut. Så här.','Har de köpt tårta?','Kör sakta förbi fönstret. Nej, gör inte det.'],tack:'Nu går vi in. Förvånad min!'},
 {id:'napp',auto:true,titel:'Fiskelyckan',folk:[['Roffe',ou('#2f5d3a','#2b3242','#5a4632','#7a2020','0.0')]],fran:['Båt-Sam verkstad'],till:['Piren'],
  hej:'Gäddorna hugger vid Piren. Det sa en som vet.',pa:['Jag har en halv meter lång i frysen.','Masken är i fickan. Fråga inte.','Sätt inte på radion, fisken hör.'],tack:'Får jag napp så får du en.'},
 {id:'skiftet',auto:true,titel:'Försovningen',tid:.9,folk:[['Fatima',ou('#7a2f3a','#1c1c22','#1c1c22',null,'8.1',TJEJ)]],fran:['Stensjöpärlan'],till:['Heidelberg Materials'],
  hej:'Skiftet började nyss. Jag försov mig.',pa:['Tre alarm. Jag sov igenom tre.','Chefen står säkert vid grinden.','Kan man borsta håret i en taxi?'],tack:'Du såg mig aldrig komma sent.'}]
