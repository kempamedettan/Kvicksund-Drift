// William 0.169: taxiuppdragen. William 0.181: de automatiska är borttagna, bara handskrivna finns kvar. Målet är 30.
// Lägg till ett uppdrag så här (jobb.js sköter resten: priset, klockan, nivåerna och pengarna):
//  {id:'eget-namn', titel:'Det som syns i rutan', folk:[['Namn',ou('#jacka','#byxor')], ...],   // max fyra, alla syns i bilen hos alla spelare
//   fran:['Startplats i game.js'] eller {name,x,z}, till: samma, hej:'när de hoppar in', pa:['på vägen', ...], tack:'när de är framme'}
//  Varje uppdrag ska ha en händelse som syns (taxihandelse.js): moped:true, vinglar:true, spyr:true eller springer:[namn, kläder, [repliker]]
//  ring:[['jag','Ja hallå?'],['kunden','...'],...] = samtalet innan uppdraget börjar (samtal.js, William 0.238)
//  Ordningen i listan är ordningen alla kör dem i (William 0.228). Lägg nya sist.
//  trangt:true = fler än fyra: resten hoppar in i bakluckan. stopp:[...] = platser på vägen där någon kliver ur. visar:true = hemligt mål,
//  man ser bara 200 m framåt på kartan. fest:true = alla springer in i klubbhuset när de är framme.
//  Valfritt: tid (1 = normal tid, 0.8 = bråttom), kr (fast pris, annars räknas det ut efter vägen), exakt:true (kunden står exakt på platsen)
import {KSK} from './kskhus.js'
import {NOD} from './fibernod.js'
import {GRABBAR as G} from './grabbar.js'   // William 0.227: ['Kevin',G.Kevin]
export const ou=(t,b,s='#22262a',k=null,h='1.4',kr='176.80.1.1.0')=>[t,b,s,k,null,h,kr]
export const TJEJ='168.62.1.1.0.1.0.0.0',BARN='150.45.1.0.0'
export const TAXISC=[
 // Oskar 0.173: Tim ska hem efter natten.
 {id:'onenight',ring:[["jag","Ja hallå?"],["kunden","Tja … det är Tim. Jag måste viska."],["jag","Var är du?"],["kunden","Stensjöpärlan. Fråga inte hos vem. Kom. Nu."]],
  springer:['Tjejen',ou('#d9679b','#2b3242','#f2f2f2',null,'2.3',TJEJ),['Tim?! Vart ska du?','Du glömde din ena strumpa!','Ring mig då!']],titel:'Tim efter en one night stand',namn:'Tim',folk:[['Tim',G.Tim]],fran:['Stensjöpärlan'],till:['Tims hus'],
  hej:'Tja. Kör innan någon vaknar. Och ställ inga frågor.',pa:['Jag har bara en strumpa.','Vad var det för namn nu igen? Det började på E …','Säg inget till grabbarna. Speciellt inte Isak.','Jag skrev en lapp. Det stod ”tja”.','Är tröjan ut och in?','Jag smakar gammal pizza.'],tack:'Du har aldrig kört mig. Okej?'},
 // Oskar 0.173: Ol har fått för mycket på Papa Jun. vinglar: Ol står inte stilla medan hen väntar.
 {id:'ol',ring:[["jag","Ja hallå?"],["kunden","Taxiii! Det är Ol! Är du en taxi?"],["jag","Ja, jag kör taxi."],["kunden","Vad bra! Jag är på Papa Jun. Eller utanför. Golvet är ute i alla fall."]],
  titel:'Ol ska hem från Papa Jun',namn:'Ol',vinglar:true,spyr:true,folk:[['Ol',ou('#3f5d8a','#2b2f3a','#22262a')]],fran:{name:'Papa Jun',x:99,z:-201},till:{name:'OL:s hus',x:1151,z:2889},
  hej:'Taxiii! Min bästa vän! Vad heter du?',pa:['Jag är inte full. Gatan lutar.','Vi tar en till! Vänd!','Var är min andra sko? Jaha, där.','Jag älskar den här bilen. Och dig.','Säg till när huset slutar snurra.','Hick.'],tack:'Här bor jag! Tror jag.'},
 // Oskar 0.173: Kevin och Olle har kört omkull med mopeden vid Gröndal. moped: mopeden ligger kvar bredvid dem.
 {id:'moped',ringer:'Olle',ring:[["jag","Ja hallå?"],["kunden","Tja, det är Olle. Kan du hämta mig och Kevin vid Gröndal?"],["jag","Vad har hänt?"],["kunden","Det har hänt en grej. Kom."]],
  titel:'Mopedvurpan i Gröndal',namn:'Kevin och Olle',moped:true,tid:1.1,folk:[['Kevin',G.Kevin],['Olle',G.Olle]],fran:{name:'rondellen vid Gröndal',x:2896,z:4535},exakt:true,till:['Stensjöpärlan'],
  hej:'Äntligen! Mopeden la av. Eller, vi la den.',pa:['Det var Olle som lutade fel.','Det var Kevin som körde.','Mitt knä gör ont.','Säg att vi punkade om någon frågar.','Mopeden hämtar vi en annan dag.','Har du plåster?'],tack:'Tack! Inget till någon om diket.'},
 // William 0.228: hemliga (bara "nya taxiuppdrag" i patch notes)
 {id:'lokalfest',ringer:'Isak',ring:[["jag","Ja hallå?"],["kunden","TJA! Det är Isak! Vi är några stycken som ska på lokalfest!"],["jag","Hur många är några?"],["kunden","Äh, vi får plats. Kom hem till mig!"]],
  titel:'Grabbarna ska på lokalfest',namn:'grabbarna',trangt:true,fest:true,tid:1.15,exakt:true,kr:260,folk:['Elliot','Tim','Isak','Andersson','William','Kevin','Oskar','Jamie','Markus','Olle'].map(n=>[n,G[n]]),
  fran:{name:'Isaks hus',x:-1193,z:-1375},till:{name:'klubbhuset på KSK',x:KSK.at(-2.6,-13.4)[0],z:KSK.at(-2.6,-13.4)[1]},
  hej:'KÖR! Det är lokalfest!',pa:['Vems armbåge är det här?','Jag får ingen luft!','Kan någon flytta på Olle?','Mitt ansikte sitter fast i rutan.','Höj musiken! Jag når inte.','Vem åt vitlök?','Inte bromsa så hårt!','Jag tror att jag sitter på Kevin.'],tack:'FRAMME! Öppna luckan! ÖPPNA LUCKAN!'},
 {id:'elskap',ring:[["jag","Ja hallå?"],["kunden","Hej hej hej. Per Watz här. Är du ensam?"],["jag","Ja … hurså?"],["kunden","Bra. Kom till min gård. Och släck lamporna sista biten."]],
  titel:'Per Watz behöver skjuts',namn:'Per Watz',kr:300,folk:[['Per Watz',['#5a6b3a','#2f2b28','#1c1a18','#20242a',null,'1.4','182.94.1.1.0']]],fran:{name:'Per Watz gård',x:1505,z:1712},till:{name:'Papa Jun',x:99,z:-201},
  stopp:[{typ:'skap',i:6},{typ:'skap',i:12},{typ:'nod',x:NOD.fram[0],z:NOD.fram[1]}],
  hej:'Kör mig till den här platsen. Fråga inget.',pa:['Du har inte sett mig. Okej?','Har du bra däck på den här?','Jag är trädgårdsmästare.','Kör lagom. Vi ska inte synas.'],
  hem:['Hörde du? Det blev så tyst.','Internet är nog lite långsamt i dag.','Kör till Papa Jun. Jag bjuder ingen på något.'],tack:'Tack för skjutsen. Vi har aldrig setts.'},
 {id:'visavagen',ring:[["jag","Ja hallå?"],["kunden","Hej, det är Andersson. Jag skulle behöva skjuts."],["jag","Vart ska du?"],["kunden","Det … tar vi i bilen. Kom hem till mig."]],
  titel:'Andersson visar vägen',namn:'Andersson',visar:true,tid:1.35,folk:[['Andersson',G.Andersson]],fran:['Anderssons hus'],till:{name:'dit Andersson pekar',x:-1082.4,z:344},
  hej:'Hej, jag ska på … äh, det ser du. Kör lite längre fram.',pa:[],tack:'Ja, tack så mycket. Säg inget till grabbarna bara.'}]
