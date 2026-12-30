// William 0.169: taxiuppdragen. William 0.181: de automatiska är borttagna, bara handskrivna finns kvar. Målet är 30.
// Lägg till ett uppdrag så här (jobb.js sköter resten: priset, klockan, nivåerna och pengarna):
//  {id:'eget-namn', titel:'Det som syns i rutan', folk:[['Namn',ou('#jacka','#byxor')], ...],   // max fyra, alla syns i bilen hos alla spelare
//   fran:['Startplats i game.js'] eller {name,x,z}, till: samma, hej:'när de hoppar in', pa:['på vägen', ...], tack:'när de är framme'}
//  Varje uppdrag ska ha en händelse som syns (taxihandelse.js): moped:true, vinglar:true, spyr:true eller springer:[namn, kläder, [repliker]]
//  ring:[['jag','Ja hallå?'],['kunden','...'],...] = samtalet innan uppdraget börjar (samtal.js, William 0.238)
//  Ordningen i listan är ordningen alla kör dem i (William 0.228). Lägg nya sist.
//  trangt:true = fler än fyra: resten hoppar in i bakluckan. stopp:[...] = platser på vägen där någon kliver ur. visar:true = hemligt mål,
//  man ser bara 200 m framåt på kartan. fest:true = alla springer in i klubbhuset när de är framme.
//  William 0.274: stopp:[{scen:'namn',x,z,namn,sag,gor,efter}] och slut:'namn' = scenerna i taxiscener.js. roker:true = står och röker medan hen väntar.
//  Valfritt: tid (1 = normal tid, 0.8 = bråttom), kr (fast pris, annars räknas det ut efter vägen), exakt:true (kunden står exakt på platsen)
import {KSK} from './kskhus.js'
import {NOD} from './fibernod.js'
import {GRABBAR as G} from './grabbar.js'   // William 0.227: ['Kevin',G.Kevin]
export const ou=(t,b,s='#22262a',k=null,h='1.4',kr='176.80.1.1.0')=>[t,b,s,k,null,h,kr]
export const TJEJ='168.62.1.1.0.1.0.0.0',BARN='150.45.1.0.0'
// William 0.275: grabbarna som yngre: samma kläder, mindre, utan skägg
const UNG=n=>{const k=[...G[n]],v=k[6].split('.');v[4]='0';v[1]=String(Math.round(v[1]*.86));k[6]=v.join('.');if(n==='Elliot')k[5]='0.0.4';return [n,k,.82]}
export const TAXISC=[
 // Oskar 0.173: Tim ska hem efter natten.
 {id:'onenight',ring:[["jag","Ja hallå?"],["kunden","Tja … det är Tim. Jag måste viska."],["jag","Var är du?"],["kunden","Stensjöpärlan. Fråga inte hos vem. Kom. Nu."]],
  springer:['Tjejen',ou('#d9679b','#2b3242','#f2f2f2',null,'2.3',TJEJ),['Tim?! Vart ska du?','Du glömde din ena strumpa!','Ring mig då!']],titel:'Tim efter en one night stand',namn:'Tim',folk:[['Tim',G.Tim]],fran:['Stensjöpärlan'],till:['Tims hus'],
  hej:'Tja. Kör innan någon vaknar. Och ställ inga frågor.',pa:['Jag har bara en strumpa.','Vad var det för namn nu igen? Det började på E …','Säg inget till grabbarna. Speciellt inte Isak.','Jag skrev en lapp. Det stod ”tja”.','Är tröjan ut och in?','Jag smakar gammal pizza.'],tack:'Du har aldrig kört mig. Okej?'},
 // Oskar 0.173: Ol har fått för mycket på Papa Jun. vinglar: Ol står inte stilla medan hen väntar.
 {id:'ol',ring:[["jag","Ja hallå?"],["kunden","Taxiii! Det är Oskar! Är du en taxi?"],["jag","Ja, jag kör taxi."],["kunden","Vad bra! Jag är på Papa Jun. Eller utanför. Golvet är ute i alla fall."]],
  titel:'Oskar ska hem från Papa Jun',namn:'Oskar',vinglar:true,spyr:true,folk:[['Oskar',G.Oskar]],fran:{name:'Papa Jun',x:99,z:-201},till:{name:'Oskars hus',x:1151,z:2889},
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
  titel:'Andersson visar vägen',namn:'Andersson',visar:true,tid:1.35,folk:[['Andersson',G.Andersson]],fran:['Anderssons hus'],till:{name:'dit Andersson pekar',x:-1082.4,z:344},slut:'dorren',
  hej:'Hej, jag ska på … äh, det ser du. Kör lite längre fram.',pa:[],tack:'Ja, tack så mycket. Säg inget till grabbarna bara.'},
 // William 0.274: hemliga (bara "nya taxiuppdrag" i patch notes)
 {id:'mango',ring:[["jag","Ja hallå?"],["kunden","Tja bror, det är Olle. Kan du köra mig till ICA?"],["jag","Det är ju trehundra meter."],["kunden","Nej bror, jag pallar inte. Jag pallar bara inte köra. Låt mig bara köpa en Monster och sen åker vi hem."]],
  titel:'Olle ska till ICA',namn:'Olle',kr:45,tid:1.6,folk:[['Olle',G.Olle]],fran:['Stensjöpärlan'],till:['Stensjöpärlan'],
  stopp:[{scen:'handla',x:55.1,z:-152.1,namn:'ICA',sag:'Två sekunder bror, jag springer in!',gor:'Olle handlar på ICA',efter:'Monster Mango Loco, bror! De hade en kvar. Kör hem nu.'}],
  hej:'Tja. ICA. Du behöver inte ens parkera snyggt.',pa:['Jag pallar inte ens gå till bilen i dag.'],
  hem:['Alltså Mango Loco. Det är inte en dricka, det är en livsstil.','Elvira säger att jag dricker för många. Det är bara fyra om dagen.','Jag köpte en till Elvira med en gång. Eller, jag tänkte på det i alla fall.'],tack:'Tack bror. Säg inget till Elvira om burken.'},
 {id:'nyckeln',ring:[["jag","Ja hallå?"],["kunden","Tjena, Tommen här. Jag sitter på Papa Jun. Några tjejer vill spela tennis och jag har nyckeln till planen."],["jag","Ska jag köra dig dit?"],["kunden","Dit, låsa upp, och sen hem. Snabbt som en serve."]],
  titel:'Tommen har nyckeln',namn:'Tommen',tid:1.5,folk:[['Tommen',['#23457a','#2b2f3a','#f2f2f2',null,null,'1.1','182.88.1.1.1']]],fran:{name:'Papa Jun',x:99,z:-201},till:['Stensjöpärlan'],
  stopp:[{scen:'tennis',x:-343,z:-1548.7,namn:'tennisplanen',sag:'Vänta här. Jag ska bara låsa upp.',gor:'Tommen låser upp tennisplanen',efter:'Äh, nu vill jag fan sticka hem. Frugan har lagat mat.'}],
  hej:'Till tennisplanen på Enviksvägen. Den är min, om du undrar.',pa:['Jag asfalterade den själv. Nästan rakt blev det.','Alla vill låna nyckeln. Ingen vill kratta löven.','Jag hade en ruskig backhand när jag var ung.'],
  hem:['Såg du hur de vinkade? Så är det att äga en tennisplan.','Det blir köttfärslimpa hemma. Med brunsås.','Jag borde ta betalt i timmen.'],tack:'Tack ska du ha. Kom förbi och spela någon gång!'},
 {id:'skaggdopping',ring:[["jag","Ja hallå?"],["kunden","Hej … det är Jamie."],["jag","Hur är det?"],["kunden","Det är … nja. Kan du hämta mig? Jag behöver komma ut lite."]],
  titel:'Jamie behöver komma ut',namn:'Jamie',tid:1.2,slut:'kikaren',kikplats:[-863.5,-711.5],kikmot:3.05,folk:[['Jamie',G.Jamie]],fran:{name:'Jamies hus',x:-408.5,z:-1282.5},till:{name:'Gösholmen',x:-862,z:-685},
  hej:'Hej. Kör mot Gösholmen, är du snäll.',pa:['Jag tänker inte på mitt ex. Jag säger det bara så att du vet.','Vi var här en gång. Nej, vi tar inte det.','Jag vill helst inte gå in på känsliga saker.','Fåglar är enklare. De bara flyger.','Kan vi ha tyst på radion? Det var vår låt.'],tack:'Tack bror, du kan lämna mig nu. Jag klarar mig.'},
 {id:'lowkey',ring:[["jag","Ja hallå?"],["kunden","Tja bror, Olle igen. Jag behöver skjuts till ett stall."],["jag","Ett stall? Du är ju rädd för hästar."],["kunden","Inte så högt. Kom bara."]],
  titel:'Olle ska till stallet',namn:'Olle',slut:'stallet',folk:[['Olle',G.Olle]],fran:['Stensjöpärlan'],till:{name:'stallet',x:-682.5,z:866},
  hej:'Tja bror. Till Stall Storängstorp. Och vi har aldrig haft det här samtalet.',pa:['Jag har börjat gilla hästar. Sen i går.','Luktar jag gott? Säg ärligt.','Om någon frågar var jag är så är jag på gymmet.','Vad pratar man om med folk som har hästar? Hö?'],tack:'Tack bror. Hur ser håret ut?'},
 // ska alltid komma direkt efter lowkey
 {id:'digge',ring:[["jag","Ja hallå?"],["kunden","Mannen … är det taxin eller är det universum?"],["jag","Det är taxin."],["kunden","Najs. Digge här. Jag står vid garaget på Tumbovägen. Tror jag."]],
  titel:'Digge ska ut i skogen',namn:'Digge',roker:true,exakt:true,slut:'stugan',folk:[['Digge',['#1d4fa0','#222a38','#f2f2ee','#111214','dragkedja','1.0','180.76.1.3.0']]],fran:{name:'garaget på Tumbovägen',x:318.6,z:118.2},till:{name:'stugan i skogen',x:96.1,z:3063.1},
  hej:'Tjena mannen. Vi ska till stugan. Den i skogen. Du vet.',pa:['Oh, jag vill inte gå in på djupa grejer …','… men jag har hört att tjejen har lämnat mig för Olle. Eller för någon Olle.','Hur många Ollar finns det egentligen?','Vägen andas, mannen. Känner du?','Hon luktade häst på slutet. Jag borde ha fattat.','Buffalo soldier, bror. Vi kämpar på.'],tack:'Respekt. Jag går sista biten själv.'},
 // William 0.275: hemliga
 {id:'watz2',ring:[["jag","Ja hallå?"],["kunden","Hej hej hej. Per Watz igen. Är linjen säker?"],["jag","Det är en vanlig telefon."],["kunden","Perfekt. Kom till gården. Jag har en … låda med mig."]],
  titel:'Per Watz har en låda',namn:'Per Watz',kr:420,tid:1.35,folk:[['Per Watz',['#5a6b3a','#2f2b28','#1c1a18','#20242a',null,'1.4','182.94.1.1.0']]],fran:{name:'Per Watz gård',x:1505,z:1712},till:{name:'Papa Jun',x:99,z:-201},
  stopp:[{scen:'macken',x:-225.9,z:-1370.68,namn:'OKQ8-macken',sag:'Stå här. Låt motorn vara i gång.',gor:'Hen bär på något tungt',efter:'KÖR, KÖR, KÖR!',tyst:26}],
  hej:'Till macken vid Båt-Sam. Och kör mjukt. Väldigt mjukt.',pa:['Du bror, tack för sist. Du gjorde verkligen nytta.','Sorry om internet la ner. Det var … vädret.','Vad jag har i lådan? Trädgårdsgrejer.','Ta det lugnt över guppen. Snälla.','Folk pratar för mycket. Du pratar lagom.','Har du tankat? Bra. Gör det nu, i så fall.'],
  hem:['Bara låtsas som ingenting, bror.','Sitter mina ögonbryn kvar?','Om någon frågar så har vi varit och fiskat.'],tack:'Vi har aldrig setts. Igen.'},
 {id:'lyckligast',ring:[["jag","Ja hallå?"],["kunden","BROR! Det är Isak! Hon svarade!"],["jag","Vem svarade?"],["kunden","Det tar vi i bilen! Kom hem till mig, fort!"]],
  titel:'Isak har bråttom',namn:'Isak',tid:.95,exakt:true,slut:'rusa',dorr:[199.4,-2633.5],folk:[['Isak',G.Isak]],fran:{name:'Isaks hus',x:-1193,z:-1375},till:{name:'huset längst ut på Roparuddsvägen',x:213.7,z:-2612.1},
  hej:'Roparuddsvägen! Längst ut! Kör!',pa:['Alltså tjejer. Jag fattar dem inte. Men den här fattar jag nästan.','Vad ska jag säga när hon öppnar? Hej? Är hej för mycket?','Hon skickade ett hjärta. Ett rött! Inte ett gult!','Ska jag ha tröja på mig? Man kanske ska ha tröja.','Kan den här inte gå fortare?'],tack:'Här är det! Stanna! STANNA!'},
 // William 0.275: hemliga. vagn = släpvagnen på skolgården behövs, direkt = nästa uppdrag ringer med en gång. De två ska alltid ligga efter varandra
 {id:'grabbarna',ringer:'Kevin',ring:[["jag","Ja hallå?"],["kunden","Tjaaa! Det är Kevin! Vi har slutat nian! Kan du hämta oss vid Tegelviken?"],["jag","Hur många är ni?"],["kunden","Några stycken. Vi bjuder på läsk!"]],
  titel:'Grabbarna har slutat nian',namn:'grabbarna',vagn:true,direkt:true,exakt:true,tid:1.7,kr:340,slut:'udden',folk:['Kevin','Elliot','Isak','Tim','Andersson','William','Oskar','Jamie','Markus','Olle'].map(UNG),
  fran:{name:'Tegelvikens skola',x:934,z:184},till:{name:'udden på Pottskär',x:-567,z:-171},
  hej:'KÖR! Till Pottskär! Längst ut!',pa:['Aldrig mer matte!','Vem tog min läsk?','Det blåser bra här bak!','Tuta! TUTA!','Jag ska bli taxichaufför när jag blir stor.','Gasa, det är sommarlov!'],tack:'FRAMME! Alla av! Tack för skjutsen!'},
 {id:'volvon',ringer:'Okänt nummer',ring:[["jag","Ja hallå?"],["kunden","Tjo man. Vi behöver skjuts."],["jag","Vilka vi?"],["kunden","Du ser oss. Den röda Volvon, precis innan udden. Den ryker lite."]],
  titel:'Den röda Volvon',namn:'grabbarna',exakt:true,tid:1.5,kr:320,slut:'trean',folk:[['Ronny',ou('#1a1a1c','#22283a','#1c1a18',null,'1.1','184.92.2.1.6')],['Conny',ou('#5b1f1f','#23262b','#1c1a18','#17181a','0.0','180.84.1.1.4')],['Sonny',ou('#2b2f33','#2b3242','#f2f2f2',null,'9.1','178.74.1.1.5')]],kvar:['Benny',ou('#8a8f55','#2f2b28','#1c1a18','#20242a','0.2','182.90.2.1.3')],
  volvo:[-540.4,-111.7,2.06],skola:{name:'Tegelvikens skola',x:929,z:193},fran:{name:'den röda Volvon',x:-543.2,z:-109.6},till:['Anderssons hus'],
  hej:'Kör till Andersson. Benny stannar kvar med bilen.',pa:['Vi är farliga, bara så du vet.','Får man röka här inne? Nej? Okej. Förlåt.','Benny kan bilar. Han har sett en film om det.','Volvon är från åttiosju. Den dör aldrig.','Kan du sänka musiken? Jag har ont i huvudet.','Vad ska vi göra hos Andersson? Prata. Kanske fika.'],tack:'Släpp av oss här. Vi … går hem.'}]
