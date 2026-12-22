// William 0.169: taxiuppdragen. William 0.181: de automatiska är borttagna, bara handskrivna finns kvar. Målet är 30.
// Lägg till ett uppdrag så här (jobb.js sköter resten: priset, klockan, nivåerna och pengarna):
//  {id:'eget-namn', titel:'Det som syns i rutan', folk:[['Namn',ou('#jacka','#byxor')], ...],   // max fyra, alla syns i bilen hos alla spelare
//   fran:['Startplats i game.js'] eller {name,x,z}, till: samma, hej:'när de hoppar in', pa:['på vägen', ...], tack:'när de är framme'}
//  Varje uppdrag ska ha en händelse som syns (taxihandelse.js): moped:true, vinglar:true, spyr:true eller springer:[namn, kläder, [repliker]]
//  Valfritt: tid (1 = normal tid, 0.8 = bråttom), kr (fast pris, annars räknas det ut efter vägen), exakt:true (kunden står exakt på platsen)
export const ou=(t,b,s='#22262a',k=null,h='1.4',kr='176.80.1.1.0')=>[t,b,s,k,null,h,kr]
export const TJEJ='168.62.1.1.0.1.0.0.0',BARN='150.45.1.0.0'
export const TAXISC=[
 // Oskar 0.173: Tim ska hem efter natten.
 {id:'onenight',springer:['Tjejen',ou('#d9679b','#2b3242','#f2f2f2',null,'2.3',TJEJ),['Tim?! Vart ska du?','Du glömde din ena strumpa!','Ring mig då!']],titel:'Tim efter en one night stand',namn:'Tim',folk:[['Tim',ou('#c8402c','#2b3242','#f2f2f2',null,'2.3')]],fran:['Stensjöpärlan'],till:['Tims hus'],
  hej:'Tja. Kör innan någon vaknar. Och ställ inga frågor.',pa:['Jag har bara en strumpa.','Vad var det för namn nu igen? Det började på E …','Säg inget till grabbarna. Speciellt inte Isak.','Jag skrev en lapp. Det stod ”tja”.','Är tröjan ut och in?','Jag smakar gammal pizza.'],tack:'Du har aldrig kört mig. Okej?'},
 // Oskar 0.173: Ol har fått för mycket på Papa Jun. vinglar: Ol står inte stilla medan hen väntar.
 {id:'ol',titel:'Ol ska hem från Papa Jun',namn:'Ol',vinglar:true,spyr:true,folk:[['Ol',ou('#3f5d8a','#2b2f3a','#22262a')]],fran:{name:'Papa Jun',x:99,z:-201},till:{name:'OL:s hus',x:1151,z:2889},
  hej:'Taxiii! Min bästa vän! Vad heter du?',pa:['Jag är inte full. Gatan lutar.','Vi tar en till! Vänd!','Var är min andra sko? Jaha, där.','Jag älskar den här bilen. Och dig.','Säg till när huset slutar snurra.','Hick.'],tack:'Här bor jag! Tror jag.'},
 // Oskar 0.173: Kevin och Olle har kört omkull med mopeden vid Gröndal. moped: mopeden ligger kvar bredvid dem.
 {id:'moped',titel:'Mopedvurpan i Gröndal',namn:'Kevin och Olle',moped:true,tid:1.1,folk:[['Kevin',ou('#d6a531','#222837','#222222','#1c1c1c')],['Olle',ou('#733868','#29354a','#22262a',null,'2.3','200.88.1.1.0')]],fran:{name:'rondellen vid Gröndal',x:2896,z:4535},exakt:true,till:['Stensjöpärlan'],
  hej:'Äntligen! Mopeden la av. Eller, vi la den.',pa:['Det var Olle som lutade fel.','Det var Kevin som körde.','Mitt knä gör ont.','Säg att vi punkade om någon frågar.','Mopeden hämtar vi en annan dag.','Har du plåster?'],tack:'Tack! Inget till någon om diket.'}]
