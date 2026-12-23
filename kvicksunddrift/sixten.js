// SPOILERVARNING (Filip 0.200): här ligger hela mysteriet. Vill du lösa det själv i spelet, läs inte vidare!
//
//
//
//
//
//
//
//
//
//
//
// Mysteriet i Kvicksund, fem kapitel i 30 steg (STEG nedan). Två achievements (ACH i game.js): deras text är alltid den senaste ledtråden.
// Allt är låst: personer finns inte på plats och knappen E syns inte förrän det är deras steg. Hur långt man har kommit är eget för
// var och en och sparas i kvd.sixten3. Koden är olika för olika spelare. Scenerna ligger i sixtenmanus.js, pusslen i sixtenpussel.js,
// platserna i sixtenplatser.js, filmkameran i sixtenfilm.js och det gemensamma i sixtenbas.js.
// Ubåten är gemensam: värden bestämmer t0 (den går upp), t1 (turen börjar) och td (den dyker), och skickar dem i worldState (sx i world.js).
// Den som står på däcket skickar var (ub i myState). Ubåtens egna mått: f framåt, r åt styrbord, y uppåt från vattnet.
import {T,PI,sin,cos,min,max,abs,hypot,atan2,floor,round,exp,random,klam,mjuk,vinkel,A,P,G,D,Y,V,S,satt,spara,pling,dunk,bing,ringsignal,hum,tyst,sprit,lagg,skylt,LJUD} from './sixtenbas.js'
import * as M from './sixtenfilm.js'
import {stamning} from './sixtenmusik.js'
import {TYP,nyFigur,hall,stallning,placera,spela,filmar,film,filmtick,kamera,kapitel,flamma,eldlaga} from './sixtenfilm.js'
import * as Q from './sixtenpussel.js'
import * as W from './sixtenplatser.js'
import {SC} from './sixtenmanus.js'
const {GRAV,GRAV2,SCHACK,KIOSK,LUCKA,KLOCKA,KY,HEMMA,LADA,KAJ,LAND,RX,RZ,DACK,POST,SAG,STUGA,BRUNN,CYKEL,VEGA,RING,RUM1,RUM2,SMA,GLANTOR,STENAR,djurplats,DJURNAMN,tand}=W
// ---------------------------------------------------------------- siffrorna
const TIPS_EFTER=180                                   // sekunder på samma steg innan ledtråden blir tydligare
const PLATSER=4,UPPE=17,TUR=84                         // hur många som får plats på ubåten, sekunder tills den är uppe, turens längd
const DYK=3.5,TROTTNAR=90                              // sekunder tills den dyker när den sista klivit av, och om ingen kliver på
const BAN=[[33.2,-246.6],[40,-254],[38,-266],[24,-269],[10,-265],[-15.4,-256],[-45,-245],[-76,-240],[-98,-252],[-100,-272],[-84,-282],[-66,-268],[-45,-248],[-15.4,-257],[8,-262],[22,-257],[33.2,-246.6]]
const VARA=['bulle','pizza','energi','kex']
// ---------------------------------------------------------------- stegen, och ledtråden till varje: [ledtråden, tipset om man fastnar]
const kod=()=>S.kod.join(' ')
const STEG=[
 ['torn','En natt i november öppnade sig Kvicksundsbron av sig själv. Sedan dess har ingen sett brovakten Sixten. Börja där han satt: högst upp i det röda tornet på bron.','Dörren till tornet är vid gångvägen på bron. Loggboken ligger på bordet i rummet högst upp.'],
 ['maj','Sixtens fru bor kvar i det gula huset vid vattnet. Lampan är tänd.','Huset ligger precis öster om Piren i södra Kvicksund.'],
 ['harald','Sixten köpte en gravsten i förväg. Fråga Harald på kyrkogården i Tumbo.','Han krattar i hörnet längst bort från grinden, vid muren.'],
 ['schack','Gör Sixtens sista drag på schackbordet bredvid Harald. Vit gör matt i ett.','Kungen är instängd av sina egna. En springare kan hoppa in.'],
 ['sten','Gå runt Sixtens gravsten. Titta också på den bredvid.','Märket sitter på baksidan av Sixtens sten. Elofs sten står bredvid.'],
 ['skola','"3 av 4 sitter där barnen går in, uppe på det svarta. Ta bilen, det syns bara i ljuset."','Tegelvikens skola. Ställ bilen med lyktorna mot idrottshallens svarta gavel, kliv ut och titta upp. Tryck E.'],
 ['sven','"Resten tar jag på telefon. Kiosken där det luktar pizza."','Telefonkiosken vid Grillen, norr om bron. Det står någon där.'],
 ['ring','Telefonen i kiosken ringer. Svara.','Gå fram till kiosken vid Grillen och tryck E.'],
 ['karta','Fyra foton med en karta på baksidan. Tryck på bitarna så att stigarna hänger ihop.','Vattnet ska vara runt om och krysset uppe i mitten.'],
 ['lucka','Krysset sitter på Gösholmen, holmen dit bara en träspång går. Luckan ligger i skogen. Märkena sitter i en annan ordning på luckan än i boken.','Ta vänstra stigen på Gösholmen till slutet och gå 30 meter rakt in bland träden. Siffran under varje märke står här nedanför.'],
 ['borje','Det står en man nere i bunkern på Gösholmen.','Klättra ner genom luckan och prata med honom.'],
 ['strom','Strömmen är borta i bunkern. Laga säkringen i skåpet.','Skåpet sitter på väggen mitt emot arbetsbänken. Led strömmen från blixten till lampan, längst ner till höger.'],
 ['radio','Lyssna på radion i bunkern. Någon sänder varje natt.','Klockan var 03.12 när det hände. Prova 3.12 på skalan. Jämför sedan med morsetavlan.'],
 ['klocka','Svara dem. Slå K på skeppsklockan vid Piren: långt, kort, långt.','Klockan sitter på en stolpe med lampa vid det blå räcket, i hörnet närmast bron.'],
 ['sixten','Kliv ombord på ubåten vid Piren. Har den dykt slår du K på klockan igen.','Gå fram till räcket och tryck E.'],
 ['handla',()=>'Det var en inköpslista! Köp på ICA: '+lista()+'. Slå sedan K på klockan vid Piren (långt, kort, långt), kliv ombord och prata med Sixten.','Varorna ligger på hyllorna inne på ICA. De måste ligga i din väska när du pratar med honom.'],
 ['brev','Ge brevet till Maj-Britt i det gula huset vid vattnet, öster om Piren.','Hon står utanför på gräset, vid bänken med två kaffekoppar.'],
 ['siv','Maj-Britts syster Siv bar ut posten till Elof. Hon står i kurvan på grusvägen söder om Sjöhammarvägen, långt i väster.','Grusvägen är ett smalt brunt streck på kartan (M). Zooma in. Hon står vid en postmoppe i skogskanten.'],
 ['stig','Följ stigen bakom Siv. Tänd en lykta i varje glänta, vid rätt djur. Först den som ljuger. Sedan den som aldrig sover. Sedan den som har bråttom. Sist den som bär skogen på huvudet.','Räven, ugglan, haren, älgen. Tänder man fel slocknar den förra lyktan också.'],
 ['sag',()=>'Sågen brann ner 1979. Strax före stugan går en smalare stig till vänster, den leder till ruinen. Leta efter tre saker som blev kvar. Hittat: '+['kling','etui','tag'].filter(k=>S.f['sag_'+k]).length+' av 3.','Den stora klingan, något blankt vid skorstenen och en leksak på golvet. Tryck E vid varje.'],
 ['stuga','Elofs stuga ligger där stigen tar slut. Du har nyckeln.','Lås upp och titta på fyra saker: sängen, radion, almanackan och fotot.'],
 ['dosa','En speldosa på byrån inne i stugan har börjat spela. Öppna den och spela samma visa.','Titta vilka knappar som lyser och tryck i samma ordning när den har tystnat. Tre rundor: 1 3 5, sedan 1 3 5 4 2, sedan 1 3 5 4 2 1.'],
 ['stenar','Stenarna på kullen bakom sågruinen minns vägen. Rör vid dem i den ordning som linjen går på stjärnkartan. Börja vid den starkaste stjärnan.','Följ skylten KULLEN från ruinen. Den högsta stenen är Vega, den är först. Fortsätt sedan till den som ligger närmast längs linjen.'],
 ['vega','Ljuset pekade ner i dalen bakom stugan. Något stort står gömt där, under en presenning.','Gå tillbaka förbi ruinen till stugan. Följ skylten DALEN förbi husets högra sida, ungefär 50 meter.'],
 ['siv2','Elof skrev varje jul, men breven kom aldrig fram. Fråga Siv, hon bar ut posten.','Siv står kvar vid postmoppen, där stigen börjar vid grusvägen.'],
 ['tavla','Sex personer bär på varsin sak från natten 1979. Öppna fliken "Vem gjorde vad?" här i boken.','Harald tappade cigaretten. Maj-Britt gömde Elof. Sven pekade. Disponenten sköt. Sixten svarade inte. Siv gömde breven.'],
 ['duell','Börje har tagit geväret och gått till den brända sågen. Stoppa honom. Visa det som inte stämmer.','Cigaretten tillhörde Harald. Elof skrev fyrtioen brev. Tåget låg där Börje blev räddad. Hålet i lyktan kom från hans fars gevär.'],
 ['elof','Elof väntar på farstubron vid stugan i skogen. Prata med honom.','Följ skylten STUGAN från ruinen.'],
 ['signal',()=>S.f.kljus?'Någon svarar under vattnet. Gå upp i brotornet och tänd signallampan för att lyssna.':'Tänd signallampan högst upp i det röda tornet på bron. Säg det Sixten aldrig sa: K, långt, kort, långt.','Håll E länge, tryck kort, håll länge. Svaret är SOS: tre korta, tre långa, tre korta.'],
 ['vinsch','Sixten sitter fast på botten. Dra loss kedjan med sågens gamla vinsch, i hörnet av betongen vid Piren.','Tryck E vid vinschen. Håll E tills visaren är på grönt och släpp lite i taget.'],
 ['final',()=>S.f.sams?'Kliv ombord. Klockan är snart tolv över tre.':'Alla väntar på Piren. Slå K på skeppsklockan.','Har ubåten dykt slår du K igen.'],
 ['klar','Slå K på skeppsklockan vid Piren (långt, kort, långt), så kommer Sixten. Fyra får plats.','']]
export const I=Object.fromEntries(STEG.map((q,i)=>[q[0],i]))
Object.defineProperty(S,'namn',{value:i=>STEG[i]?.[0],enumerable:false})
export const ar=n=>S.s===I[n],efter=n=>S.s>I[n],fran=n=>S.s>=I[n]
export function steg(n){if(S.s>=I[n])return;S.s=I[n];S.sek=0;S.tips=0;spara();setTimeout(kort,filmar()?0:2600);if(visad)setTimeout(()=>{if(!filmar()&&!nere()&&!med())visaVag()},3200)}
let visad=0   // har man bett om vägen en gång följer kartan med till nästa ledtråd
// ett kort med den nya ledtråden, så att man alltid vet vad som är nästa sak
let kortet=null,kortT=0,kortS=-1
function kort(){if(filmar()||Q.oppen||A.home()){setTimeout(kort,1500);return}if(kortS===S.s||!S.s||fran('klar')||med())return;kortS=S.s;if(!kortet){const st=document.createElement('style');st.textContent='#sixkort{position:fixed;left:50%;top:86px;transform:translate(-50%,-16px);z-index:19;box-sizing:border-box;width:min(88vw,470px);padding:13px 18px 12px;background:#efe6cf;color:#2c2417;border-radius:4px;box-shadow:0 10px 34px #0009;font:17px/1.35 Georgia,serif;opacity:0;transition:opacity .4s,transform .4s;pointer-events:none}#sixkort.pa{opacity:1;transform:translate(-50%,0)}#sixkort b{display:block;font-style:italic;color:#6b4a22;margin-bottom:3px}#sixkort small{display:block;margin-top:7px;font-size:13.5px;color:#6b4a22}';document.head.append(st);kortet=document.createElement('div');kortet.id='sixkort';kortet.setAttribute('role','status');kortet.innerHTML='<b>Ny ledtråd</b><span></span><small>Tips och karta finns i Sixtens anteckningsbok.</small>';document.body.append(kortet)}
 const q=STEG[S.s][1];kortet.children[1].textContent=typeof q==='function'?q():q;kortet.classList.add('pa');clearTimeout(kortT);kortT=setTimeout(()=>kortet.classList.remove('pa'),9500)}
// spelar man vidare från den gamla, kortare versionen börjar man på motsvarande steg. Den som var klar får börja om
const V3='torn maj harald schack sten skola sven ring karta lucka borje strom radio klocka sixten handla brev siv stig sag stuga dosa stenar vega siv2 tavla elof signal final klar'.split(' ')   // stegen i 0.200
{let o=null,g=null;try{o=JSON.parse(localStorage.getItem('kvd.sixten4')||'null')}catch{}
 if(!o)try{o=JSON.parse(localStorage.getItem('kvd.sixten3')||'null');if(o)o.n=V3[o.s|0]}catch{}
 if(o&&I[o.n]!=null)Object.assign(S,{s:I[o.n],kod:o.kod,sek:+o.sek||0,tot:+o.tot||0,karta:o.karta,mott:o.mott||{},f:o.f||{},val:o.val||{},tips:o.tips||0})
 else try{g=JSON.parse(localStorage.getItem('kvd.sixten')||'null');if(g){S.kod=g.kod;S.s=[0,1,I.skola,I.sven,I.karta,I.lucka,I.borje,I.klocka,I.handla,I.brev,I.brev,0][g.s|0]||0;if(S.s>=I.karta)S.karta=S.s===I.karta?g.karta:null}}catch{}
 S.kod=Array.isArray(S.kod)&&S.kod.length===4?S.kod.map(v=>klam(v|0,1,4)):null;if(!S.kod){const l=[1,2,3,4];for(let i=3;i>0;i--){const j=random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}S.kod=l}
 S.karta=Array.isArray(S.karta)&&S.karta.length===4?S.karta.map(v=>(v|0)&3):[1,3,2,1];if(ar('karta')&&S.karta.every(v=>!v))S.karta=[1,3,2,1]}
const antal=(i,n=S.kod[i])=>n+' '+(n===1?['kanelbulle','fryspizza','energidryck','kexchoklad']:['kanelbullar','fryspizzor','energidrycker','kexchoklad'])[i]
export const lista=()=>[0,1,2,3].map(i=>antal(i)).join(', ')
export const kvar=()=>VARA.map((id,i)=>[i,S.kod[i]-A.antal(id)]).filter(q=>q[1]>0)
export const ta=()=>VARA.forEach((id,i)=>A.ta(id,S.kod[i]))
const BELONING={sixten:2000,sixten2:5000}   // kronor när kapitel 3 och hela mysteriet är klara (tillfälliga siffror)
export function klart(id,kr=BELONING[id]){if(!globalThis.KVachHas?.(id)){A.pengar(kr);globalThis.KVach?.(id);setTimeout(()=>A.notify('+'+kr+' kr',4),5200)}}
function hur(){const [,a,b]=STEG[S.s];return (typeof a==='function'?a():a)+(b&&(S.sek>TIPS_EFTER||S.tips)?'<br><br><b>Tips:</b> '+b:'')}

// ---------------------------------------------------------------- anteckningsboken
const FOLK=[['sixten','Sixten Broman','brovakt i fyrtioett år',0,()=>efter('handla')?'Hoppade efter ett ljus. Har letat efter sin bror i sex år.':efter('klocka')?'Lever. Bor i en ubåt. Är hungrig.':'Försvann sin sista natt i tornet.',['#e9e4d4','#2c3440',{keps:'#1f2a3c',har:'#b9b4a6'}]],
 ['maj','Maj-Britt Broman','gift med Sixten',I.harald,()=>efter('brev')?'Gömde Elof den natten. Gav honom sin lykta.':'Kokar kaffe för två.',['#7a3f55','#3d3440',{kjol:1,knut:1,har:'#c9c4b8'}]],
 ['harald','Harald Ek','kyrkvaktmästare i Tumbo',I.schack,()=>efter('sag')?'Pratar inte om 1979. H.E. på ett cigarettetui.':'Pratar inte om 1979.',['#46543a','#2a2c26',{keps:'#5c6b48',har:'#b9b4a6'}]],
 ['elof','Elof Broman','Sixtens lillebror, * 1960',I.skola,()=>efter('siv2')?'Fyrvaktare på Åland. Kom hem för sex år sedan.':efter('sag')?'Sprang in i elden, inte från den.':'Försvann den 14 november 1979. Kistan var tom.',['#5d4a36','#3b4238',{keps:'#7d2f28',har:'#9a8a6a'}]],
 ['sven','Sven Lind','utkastad ur Sällskapet Öppen Bro',I.ring,()=>'Var åtta år. Pekade ut vägen.',['#c8862e','#33415a',{har:'#7a5a30'}]],
 ['borje','Börje Wahlgren','ordförande i Sällskapet Öppen Bro',I.strom,()=>efter('duell')?'Pojken i elden. Vet nu vem som bar ut honom.':efter('sag')?'Pojken i elden. Tror att en ängel från rymden bar ut honom.':'Såg en gestalt av ljus när han var nio.',['#4a4f58','#23262c',{har:'#8a8a86'}]],
 ['disponent','Disponent Wahlgren','ägde sågen, Börjes far',I.brev,()=>efter('sag')?'Kom fram när allt redan var för sent, och såg fel.':'Jagade Elof genom byn. Död sedan länge.',['#1f1e22','#1f1e22',{keps:'#2b2320'}]],
 ['siv','Siv','brevbärare, Maj-Britts syster',I.stig,()=>efter('siv2')?'Gömde fyrtioen brev. Väntade för länge.':'Har gammal post i väskan.',['#2f4a78','#25314a',{kjol:1,keps:'#2f4a78',har:'#8a8a86'}]]]
const SAGA=[['1. Tomma tornet',[[1,'Sixten försvann sin sista natt i tornet, klockan 03.12.'],[2,'Varje natt blinkade han två gånger. En var till Maj-Britt.'],[3,'1979 begravdes hans lillebror Elof. Kistan var tom.'],[I.ring,'Sven pekade ut vart Elof sprang. Han var åtta år.']]],
 ['2. Sällskapet',[[I.borje,'Under Gösholmen väntar ett sällskap på att något ska komma tillbaka.'],[I.radio,'Börje räddades ur en eld av en gestalt av ljus.'],[I.klocka,'Någon sänder K varje natt: jag vill tala med dig.']]],
 ['3. Den som gick under bron',[[I.handla,'Det var Sixten. Märkena var en inköpslista.'],[I.brev,'1979 blinkade Elof till tornet. Sixten svarade inte. Sedan small ett skott.'],[I.siv,'Maj-Britt gömde Elof den natten. Skottet var riktat mot hennes lykta.']]],
 ['4. Skogen',[[I.sag,'Elof jagades längs stigen med facklor.'],[I.stuga,'Sågen brann av en cigarett. Elof bar ut disponentens son.'],[I.dosa,'Någon bor i stugan. Det är därifrån radion sänder.'],[I.siv2,'Elof överlevde. Han skrev varje jul.']]],
 ['5. Sex tystnader',[[I.tavla,'Siv gömde breven. "Han var aldrig arg. Han var ledsen."'],[I.duell,'Sex personer teg om varsin sak. Tillsammans sänkte de en nittonåring.'],[I.elof,'Börje sköt sönder samma lykta som hans far. Sedan såg han vem Elof var.'],[I.signal,'Bröderna har letat efter varandra i sex år. Den ena under vattnet, den andra i skogen.'],]],
 ['6. Tolv över tre',[[I.vinsch,'Sixten satt fast i kedjorna från den brända sågen.'],[I.final,'Hela byn drog tillsammans. Kedjan släppte.'],[I.klar,'Klockan tolv över tre gick de under bron tillsammans.']]]]
// var nästa sak finns, till knappen på kartan
const VAR={torn:()=>V.torn,maj:()=>HEMMA,harald:()=>SCHACK,schack:()=>SCHACK,sten:()=>GRAV,skola:()=>W.WALL&&[W.WALL.x,W.WALL.z],sven:()=>KIOSK,ring:()=>KIOSK,lucka:()=>LUCKA,borje:()=>LUCKA,strom:()=>LUCKA,radio:()=>LUCKA,klocka:()=>KLOCKA,sixten:()=>KLOCKA,handla:()=>kvar().length?[60,-146]:KLOCKA,brev:()=>HEMMA,siv:()=>POST,stig:()=>GLANTOR[min(3,S.f.djur||0)][0],sag:()=>SAG,stuga:()=>STUGA,dosa:()=>STUGA,stenar:()=>RING,vega:()=>VEGA,siv2:()=>POST,duell:()=>SAG,elof:()=>STUGA,signal:()=>V.torn,vinsch:()=>W.VINSCH,final:()=>KLOCKA}
export const KAP=[['torn','Tomma tornet'],['borje','Sällskapet Öppen Bro'],['handla','Den som gick under bron'],['siv','Skogen'],['tavla','Sex tystnader'],['signal','Tolv över tre']]
const kapnr=()=>{let k=0;KAP.forEach(([n],i)=>{if(fran(n))k=i});return k}
function visaVag(){visad=1;const p=VAR[STEG[S.s][0]]?.();if(!p)return;const d=hypot(p[0]-P.x,p[1]-P.z);if(!A.visa?.({name:'Ledtråden',x:p[0],z:p[1],framme:'Här är det någonstans'}))A.notify('Kartan är upptagen av ett jobb. Avsluta det först',4);else A.notify('Vägen visas på kartan · '+(d>950?(d/1000).toFixed(1).replace('.',',')+' km':round(d/10)*10+' m'),4)}
Object.assign(Q.BOK,{led:()=>hur(),stegtext:()=>fran('klar')?'Alla sex kapitel är klara':'Kapitel '+(kapnr()+1)+': '+KAP[kapnr()][1]+' · steg '+(S.s+1)+' av '+(STEG.length-1),kanTips:()=>!fran('klar')&&!!STEG[S.s][2]&&!S.tips&&S.sek<=TIPS_EFTER,tips(){S.tips=1;spara()},
 kanVisa:()=>!fran('klar')&&!!VAR[STEG[S.s][0]]?.()&&!nere(),visa:visaVag,kapitel:()=>fran('klar')?KAP:null,borja(n){Object.assign(S,{s:I[n],sek:0,f:{},val:{},tips:0,karta:n==='torn'?[1,3,2,1]:null});kortS=-1;V.sagsteg=null;spara();kapitel(KAP.findIndex(q=>q[0]===n)+1,KAP.find(q=>q[0]===n)[1]);setTimeout(kort,5200)},folk:()=>FOLK.filter(q=>S.s>=max(1,q[3])).map(q=>({namn:q[1],vad:q[2],text:q[4](),bild:q[5]})),bild:k=>FOLK.find(q=>q[0]===k)?.[5],
 saga:()=>SAGA.map(([k,l])=>[k,l.filter(q=>S.s>=q[0]).map(q=>q[1])]).filter(q=>q[1].length),foton:()=>[[0,1],[1,I.skola],[2,I.sven],[3,I.karta],[4,I.radio],[7,I.stuga],[6,I.dosa],[5,I.klar]].filter(q=>S.s>=q[1]).map(q=>q[0]),
 marken:()=>S.s>=1&&S.s<=I.handla?{antal:S.s>=I.karta?4:S.s>=I.sven?3:S.s>=I.skola?2:1,siffror:S.s>=I.karta}:null,karta:()=>ar('karta')?SC.karta:ar('lucka')?1:0,stjarnor:()=>ar('stenar'),tavla:()=>S.s>=I.tavla,tavlaKlar:()=>SC.tavla()})

// ---------------------------------------------------------------- rummen utanför kartan: bunkern och stugan
const rumvid=(x,z)=>[RUM1,RUM2].find(q=>abs(x-q.x)<q.u+1&&abs(z-q.z)<q.v+1)
const inne=(x,z)=>!!rumvid(x,z),nere=()=>!!P?.park&&!A.home()&&inne(P.x,P.z),ibunk=()=>nere()&&rumvid(P.x,P.z)===RUM1
const walk=(x,z)=>{const q=rumvid(x,z);if(!q)return null;const u=x-q.x,v=z-q.z;return abs(u)<q.u-.3&&abs(v)<q.v-.3&&!q.hind.some(([a,b,c,d])=>u>a-.25&&u<b+.25&&v>c-.25&&v<d+.25)?{x,z,roadId:-1,level:0,under:false}:null}
let gar=0
export function tona(nar){if(gar)return;gar=1;A.stanna();const s=document.createElement('div');s.style.cssText='position:fixed;inset:0;background:#000;z-index:30;opacity:0;transition:opacity .35s;pointer-events:none';document.body.append(s);requestAnimationFrame(()=>s.style.opacity=1);const x=P.x,z=P.z
 setTimeout(()=>{if(P.park&&hypot(P.x-x,P.z-z)<3)nar();setTimeout(()=>{s.style.opacity=0;gar=0;setTimeout(()=>s.remove(),400)},180)},420)}
export function flytta(x,z,a){Object.assign(P,{x,z,a,roadId:-1,level:0,under:false,jumpY:0,jumpV:0,walkV:0,sideV:0,vx:0,vz:0,camA:0,look:0,emote:null,kbx:0,kbz:0});A.stanna()}
const upp=()=>tona(()=>flytta(LUCKA[0]+1.7,LUCKA[1]-.4,-.3)),ner=()=>tona(()=>flytta(RX+2.9,RZ+.5,PI))
const stugut=()=>tona(()=>{const [x,z,a]=STUGA;LJUD.dorr();flytta(x+cos(a)*7.4+sin(a)*.2,z+sin(a)*7.4-cos(a)*.2,a)})
export const upp2=upp

// ---------------------------------------------------------------- ubåten: värden har tiderna, de andra ber om dem
let st={t0:0,t1:0,td:0},gammal=true,kopplad=false,ensam=0,klocka=null,hade=0,tomt=0
const nu=()=>A.nu(),X=()=>globalThis.KVM?.x,vard=()=>!globalThis.KVM?.isGuest||gammal
const ts=()=>st.t0?((klocka??nu())-st.t0)/1000:-1,tr=()=>st.t1?((klocka??nu())-st.t1)/1000:-1
const uppe=()=>st.t0&&!st.td,redo=()=>uppe()&&ts()>UPPE,kor=()=>tr()>0&&tr()<TUR
const med=()=>P?.gote===lok,andra=()=>globalThis.KVM?.sixRiders||[],ombord=()=>andra().length+(med()?1:0)
function onskan(v){const n=nu();if(v==='kom'){if(!st.t0||st.td)st={t0:n,t1:0,td:0}}else if(v==='ak'&&redo()&&!st.t1)st.t1=n+900;else if(v==='dyk'&&uppe()&&!st.t1)st.td=n}
export function be(v){if(vard())onskan(v);else X().send(X().host,'sixten',v)}
function puls(){
 if(!P)return
 const x=X();if(!kopplad&&x?.on){kopplad=true;x.on(d=>{if(d.k!=='sixten')return;if(d.text==='bl'||d.text==='bk')return bing(d.text==='bl'?1:.28);if(vard()&&d.to===x.me)onskan(d.text)})}
 if(vard()&&st.t0){
  if(st.t1&&tr()>TUR+1)st.t1=0
  // den dyker när den sista har klivit av, eller när ingen kommer
  if(st.td){if(nu()-st.td>9000){st={t0:0,t1:0,td:0};hade=tomt=0}}
  else if(ts()<1)hade=tomt=0
  else if(!st.t1&&redo()&&!filmar()){if(ombord()){hade=1;tomt=0}else{tomt+=.25;if(tomt>(hade?DYK:TROTTNAR))st.td=nu()}}}
 if(!A.home()&&S.s<I.klar&&!filmar()&&document.visibilityState==='visible'){S.sek+=.25;S.tot+=.25;if(floor(S.sek*4)%80===0)spara()}
 if(med()&&!st.t0)av(true)}
setInterval(puls,250)
let bana=null
function banan(){
 const c=new T.CatmullRomCurve3(BAN.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),N=900;c.arcLengthDivisions=2000;const p=c.getSpacedPoints(N),n=TUR*10,s=[0]
 const fart=t=>min(1,t/9)*min(1,(TUR-t)/9)+.02;for(let i=1;i<=n;i++)s.push(s[i-1]+fart((i-.5)/10))
 bana=[];for(let i=0;i<=n;i++){const k=s[i]/s[n]*N,j=min(N-1,floor(k)),f=k-j;bana.push({x:p[j].x+(p[j+1].x-p[j].x)*f,z:p[j].z+(p[j+1].z-p[j].z)*f,a:0,v:0,w:0})}
 for(let i=0;i<=n;i++){const a=bana[max(0,i-6)],b=bana[min(n,i+6)];bana[i].a=atan2(b.z-a.z,b.x-a.x);bana[i].v=hypot(b.x-a.x,b.z-a.z)/((min(n,i+6)-max(0,i-6))/10)}
 for(let i=1;i<=n;i++)bana[i].a=bana[i-1].a+vinkel(bana[i].a-bana[i-1].a)
 for(let i=0;i<60;i++)bana[i].a=KAJ[2]+vinkel(bana[i].a-KAJ[2])*mjuk(i/60)
 for(let i=0;i<=80;i++){const q=bana[n-80+i];q.a+=vinkel(KAJ[2]-q.a)*mjuk(i/78)}
 for(let i=0;i<=n;i++)bana[i].w=vinkel(bana[min(n,i+5)].a-bana[max(0,i-5)].a)
 // när är man mitt under bron?
 const k=q=>(q.z+299)*cos(1.211)-(q.x+31.55)*sin(1.211);for(let i=1;i<n;i++)if(k(bana[i-1])<-1.8&&k(bana[i])>=-1.8){bana.bro=i/10;break}}
export const L={x:0,z:0,a:0,y:0,v:0,w:0,rull:0,stamp:0}
function lage(){
 const t=tr();if(t>0&&t<TUR){const k=t*10,j=min(bana.length-2,floor(k)),f=k-j,p=bana[j],q=bana[j+1];L.x=p.x+(q.x-p.x)*f;L.z=p.z+(q.z-p.z)*f;L.a=p.a+vinkel(q.a-p.a)*f;L.v=p.v;L.w=p.w}else{L.x=KAJ[0];L.z=KAJ[1];L.a=KAJ[2];L.v=L.w=0}
 const s=(klocka??nu())/1000%1e5,u=ts(),dyk=st.td?mjuk(((klocka??nu())-st.td)/7000):0
 L.y=-5.2*(1-mjuk((u-10.5)/6))-5.2*dyk+.04*sin(s*1.1)+.02*sin(s*1.9);L.rull=.02*sin(s*.8)-klam(L.w*L.v*.05,-.06,.06);L.stamp=.012*sin(s*.7+1)+.10*sin(PI*klam((u-10.5)/6,0,1));return L}

const lok={f:0,r:0,ga:0,motor:null};let batA=0
const STALLEN=[[-1.0,.3],[-1.9,-.3],[-2.8,.3],[-3.6,-.2]],SKROV=[5.6,1.3]
// en punkt i världen i ubåtens egna mått: framåt och åt styrbord (Filip 0.200)
const egna=(x,z)=>{const c=cos(L.a),s=sin(L.a),dx=x-L.x,dz=z-L.z;return [dx*c+dz*s,dz*c-dx*s]}
const fri=(f,r)=>f>-4.3&&f<-.62&&abs(r)<.62-max(0,-3.2-f)*.22
const hojd=(f,r)=>L.y+DACK+f*sin(L.stamp)-r*sin(L.rull)
function ga(f0,r0){
 if(ombord()>=PLATSER)return A.notify('Ubåten är full, den tar fyra',3)
 lage();const s=f0!=null&&fri(f0,r0)?[f0,r0]:STALLEN.find(([f,r])=>!andra().some(q=>hypot(q[1]-f,q[2]-r)<.6))||STALLEN[0];lok.f=s[0];lok.r=s[1];lok.ga=0;lok.klar=false;lok.pratat=0;lok.motor=SIXTEN;P.gote=lok;P.vx=P.vz=P.walkV=P.sideV=0;P.jumpY=P.jumpV=0;lage();batA=L.a;P.a=L.a+.2;P.camA=0;dunk()}
function av(tvinga){if(!med())return;if(kor()&&!tvinga)return A.notify('Vänta tills ni är tillbaka vid Piren',3);P.gote=null;P.level=0;A.stall(LAND[0]+random()*.6,LAND[1]+random()*.6);dunk()}
function tur(dt){   // anropas från walkTick i game.js i stället för den vanliga gången
 klocka=nu();lage();const d=vinkel(L.a-batA);batA=L.a;P.a+=d
 const K=P.talk||P.vaska?{}:A.keys(),fram=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),sida=(K.KeyD?1:0)-(K.KeyA?1:0);P.a+=((K.ArrowRight?1:0)-(K.ArrowLeft?1:0))*dt*2.5;P.camA=vinkel(P.camA||0)
 let v=0;if(fram||sida){if(P.camA){const k=P.camA*(1-exp(-dt*7));P.a+=k;P.camA-=k}v=1.7;const l=hypot(fram,sida),w=P.a-L.a+atan2(sida,fram),df=cos(w)*v*dt*min(1,l),dr=sin(w)*v*dt*min(1,l);if(fri(lok.f+df,lok.r))lok.f+=df;if(fri(lok.f,lok.r+dr))lok.r+=dr}
 lok.ga=v?1:0;const c=cos(L.a),s=sin(L.a);P.x=L.x+c*lok.f-s*lok.r;P.z=L.z+s*lok.f+c*lok.r;P.vx=cos(P.a)*v;P.vz=sin(P.a)*v;P.walkV=v;P.sideV=0;P.step=(P.step||0)+v*dt*4.03
 P.roadId=-1;P.strand=P.djupt=P.swim=P.under=false;P.jumpY=0;P.level=hojd(lok.f,lok.r)-A.mark(P.x,P.z)}


// ---------------------------------------------------------------- folket: finns bara på plats när det är deras tur
const kaj=(x,z,a)=>[x,z,a,KY],pafest=()=>ar('final'),hemma=(f,r)=>[HEMMA[0]+f,HEMMA[1]+r,HEMMA[2]]
const stugpunkt=(f,r)=>{const [x,z,a]=STUGA;return [x+f*cos(a)-r*sin(a),z+f*sin(a)+r*cos(a),a,V.stugaY]}
const dack=()=>uppe()&&redo()&&(ar('final')&&S.f.sams||fran('klar'))
const FIG={
 maj:{hand:'kopp',pos:'hall',koll:()=>!fran('maj')?null:dack()?'d':ar('vinsch')?kaj(49.3,-243.2,-.6):pafest()?kaj(39.4,-240.9,-2.4):HEMMA,knapp:'Maj-Britt',hej:'Kaffe?',steg:['maj','brev'],
  rad:()=>fran('klar')?['Han har diskat. Han har dåligt samvete.','Lampan är tänd ändå. Av gammal vana.']:efter('brev')?['Säg åt honom att kaffet är varmt.']:['Hittade du något?','Fråga Harald om stenen.']},
 harald:{hand:'kvast',pos:'std',koll:()=>!fran('harald')?null:pafest()?kaj(41.7,-239.2,-2.2):[SCHACK[0]+1.15,SCHACK[1]+.9,.5],knapp:'Harald',hej:'Akta blommorna.',steg:['harald'],
  rad:()=>fran('klar')?['Han har börjat om partiet. Han leder.','Jag körde bil i går. Första gången sedan 1979.']:efter('sag')?['Du har varit i skogen. Jag ser det på dig.']:ar('schack')?['Det är hans drag. Brädet står där.']:['De klagar aldrig.']},
 sven:{hand:'pizza',pos:'hall',koll:()=>!fran('sven')||ar('ring')?null:pafest()?kaj(44.6,-238.6,-2.3):[KIOSK[0]-2.2,KIOSK[1]+1.9,.3],knapp:'Sven',hej:'Mm. Salami.',steg:['sven'],
  rad:()=>fran('klar')?['Jag cyklar nu. Överallt.','Elva mot en. Och jag hade rätt om maten.']:['Vill du ha en bit?','Jag säger inget. Jag har aldrig sagt något.']},
 borje:{pos:'std',koll:()=>!fran('borje')?null:pafest()?kaj(46.4,-239.4,-2.4):fran('klar')?[KIOSK[0]-3.6,KIOSK[1]+3.0,-.6]:ar('duell')?[SAG[0]-3,SAG[1]-5.4,-PI/2]:ibunk()?[RX-1.7,RZ+.1,0,Y]:null,knapp:'Börje',hej:'Schh! De lyssnar.',steg:['borje','duell'],
  rad:()=>fran('klar')?['Det var ingen ängel. Det var bättre.','Sven och jag har startat en ny förening. Vi äter.']:['Rör inte potatisen.','Radion. Lyssna på radion.']},
 siv:{pos:'std',koll:()=>!fran('siv')?null:pafest()?kaj(43.2,-238.7,-2.2):POST,knapp:'Siv',hej:'Skogen är stängd.',steg:['siv','siv2'],
  rad:()=>fran('klar')?['Jag bär ut allt nu. Även reklam.']:ar('stig')?['Den som ljuger. Den som aldrig sover. Den som har bråttom. Den som bär skogen på huvudet.']:['Gammal post. Bara gammal post.']},
 elof:{pos:'std',koll:()=>!fran('elof')?null:dack()?'d':ar('vinsch')?null:pafest()?(S.f.sams?kaj(40.6,-242.6,-2.4):null):fran('klar')?hemma(-.2,1.5):stugpunkt(5.0,.7),knapp:'Elof',hej:'Akta stockarna.',steg:['elof'],
  rad:()=>fran('klar')?['Han pratar i sömnen. Jag har saknat det.','Kaffet är bättre här än på Åland.']:['Tänd lampan. Då kommer jag.']},
 hemma:{typ:'sixten',pos:'std',koll:()=>fran('klar')&&!st.t0?hemma(.75,-1.0):null,knapp:'Sixten',steg:[],rad:()=>['Ssch. Jag är här för att diska.','Slå på klockan om du vill åka en sväng.']}}
export const FIGUR=FIG
export function fig(k){const q=FIG[k];if(!q.f){const f=q.f=nyFigur(q.typ||k);hall(f,q.hand);f.pos=q.pos;G.add(f.g)}
 if(!q.plac){const p=q.koll();if(p&&p!=='d')stall(q,p)}return q.f}
function stall(q,p){const f=q.f;q.plac=1;q.ex=p[0];q.ez=p[1];f.x=p[0];f.z=p[1];f.y=p[3]??A.mark(p[0],p[1]);f.v=p[2]}
function folk(dt,n){
 for(const k in FIG){const q=FIG[k],p=q.koll(),d_=p==='d';q.ombord=d_
  const x=d_?L.x:p?p[0]:1e9,z=d_?L.z:p?p[1]:1e9,d=hypot(P.x-x,P.z-z);q.x=x;q.z=z;q.d=d;q.syns=(d<150||q.f?.film)&&!A.home()&&!!(p||q.f?.film);if(q.f)q.f.g.visible=q.syns&&!q.f.dold
  if(!q.syns){q.plac=0;continue}
  if(!globalThis.KVrider)continue
  const f=fig(k),hem=d_?V.sub:G;if(f.g.parent!==hem){hem.add(f.g);q.plac=0}f.fast=d_
  if(d_){const e=k==='elof';f.pos=f.film?f.pos:'std';hall(f,null);const mot=vinkel(atan2(P.z-L.z,P.x-L.x)-L.a),se=tr()>0?.5*(e?-1:1)+.4*sin(n*.3+(e?2:0)):klam(mot,-2.4,2.4);f.v+=vinkel(se-f.v)*(1-exp(-dt*3));f.g.position.set(-.05,DACK,e?.28:-.24);f.g.rotation.set(0,PI/2-f.v,0,'YXZ');f.fart=0;f.ner=f.ligg=0;f.hv=0;stallning(f,n,dt);f.x=L.x;f.z=L.z;f.y=L.y+DACK;continue}
  if(f.film)continue   // filmen flyttar den
  if(!q.plac||q.ex!==p[0]||q.ez!==p[1]){stall(q,p);hall(f,q.hand);f.pos=q.pos}
  const mot=atan2(P.z-f.z,P.x-f.x),se=d<6?mot:p[2]+.25*sin(n*.21+f.ph);f.v+=vinkel(se-f.v)*(1-exp(-dt*3));f.hv=d<6?0:.35*sin(n*.4+f.ph);f.fart=0
  if(q.hand==='kopp')f.pos=sin(n*.35+f.ph)>.72?'ata':'hall';if(q.hand==='pizza')f.pos=sin(n*.9)>.1?'ata':'hall'
  placera(f,n,dt)
  if(q.hej&&d<8&&n>(q.sagt||0)&&!P.talk&&!Q.oppen&&!filmar()&&q.steg.some(ar)){q.sagt=n+70;globalThis.KVspeak?.(f.mun,q.hej,3900)}}}
function prata(k){const q=FIG[k];if(q.steg.some(ar))return SC[ar('siv2')&&k==='siv'?'siv2':ar('brev')&&k==='maj'?'brev':ar('duell')&&k==='borje'?'duell':k]()
 const l=q.rad();q.i=((q.i??-1)+1)%l.length;globalThis.KVspeak?.(q.f.mun,l[q.i],4200);q.f.talar=performance.now()/1000+1.6}
export function gubben(){if(V.gub||!globalThis.KVrider)return;const f=V.gub=nyFigur('sixten');f.g.userData.gubbe=1;f.fast=true;V.sub.add(f.g)}

// ---------------------------------------------------------------- det man kan göra (E). s = vilka steg det gäller, p = var, r = hur nära
const rum1=(u,v)=>()=>ibunk()?[RX+u,RZ+v]:null,rum2=(u,v)=>()=>nere()&&!ibunk()?[RUM2.x+u,RUM2.z+v]:null,pa=n=>()=>ar(n),fr=n=>()=>fran(n)
const lyser=()=>(V?.lys||0)>.55,itorn=()=>V.torn&&(P.level||0)+A.mark(P.x,P.z)>11?V.torn:null
const PKT=[
 [pa('torn'),itorn,1.7,'Läs loggboken',()=>SC.logg()],[()=>efter('torn')&&!ar('signal')&&!A.har('sixbok'),itorn,1.7,'Ta en ny anteckningsbok',()=>A.ge('sixbok')],[pa('signal'),itorn,2.2,'Tänd signallampan',()=>SC.signal()],
 [pa('schack'),()=>SCHACK,2.0,'Gör Sixtens drag',()=>SC.schack()],
 [()=>ar('sten')&&!S.f.sten,()=>P.z<GRAV[1]-.15?GRAV:null,2.4,'Titta på baksidan av stenen',()=>SC.sten()],[()=>ar('sten')&&!S.f.sten2,()=>GRAV2,1.9,'Läs stenen bredvid',()=>SC.sten2()],
 [()=>ar('skola')&&lyser(),()=>W.WALL&&[W.WALL.x,W.WALL.z],30,'Titta på märket',()=>SC.skola()],
 [pa('ring'),()=>KIOSK,2.0,'Svara i telefonen',()=>SC.ring()],
 [pa('lucka'),()=>LUCKA,2.1,'Undersök luckan',()=>SC.lucka()],[fr('borje'),()=>LUCKA,2.1,'Klättra ner i luckan',()=>ner()],
 [fr('borje'),rum1(3.9,-.1),1.2,'Klättra upp',()=>upp()],[pa('strom'),rum1(1.4,2.5),1.5,'Öppna säkringsskåpet',()=>SC.strom()],[pa('radio'),rum1(-1.7,-2.2),1.4,'Lyssna på radion',()=>SC.radio()],
 [()=>fran('radio')&&!fran('duell'),rum1(-3.9,-.9),1.3,'Titta på geväret',()=>SC.gevar()],[fr('radio'),rum1(.95,-2.1),1.2,'Titta på väggen',()=>SC.vagg()],[fr('klocka'),rum1(-.6,-2.2),.9,'Läs papperslappen',()=>SC.lapp()],
 [()=>(ar('klocka')||ar('sixten')||ar('handla')||ar('final')||fran('klar'))&&!uppe()&&!st.td,()=>KLOCKA,2.4,'Slå på skeppsklockan',()=>Q.klockan(ropa)],
 [pa('sag'),()=>[SAG[0]+.2,SAG[1]-1.0],1.8,'Titta på klingan',()=>SC.sagsak('kling')],[pa('sag'),()=>[SAG[0]+3.2,SAG[1]+2.4],1.6,'Plocka upp något blankt',()=>SC.sagsak('etui')],[pa('sag'),()=>[SAG[0]-4.4,SAG[1]+1.6],1.6,'Plocka upp leksaken',()=>SC.sagsak('tag')],
 [fr('stuga'),()=>stugpunkt(5.0,-.2),1.7,()=>S.f.stugin?'Gå in i stugan':'Lås upp med nyckeln',()=>SC.stugin()],[fr('stuga'),rum2(3.2,1.2),1.1,'Gå ut',()=>stugut()],
 ...[['sang',-2.6,-1.2,'Titta på sängen'],['radio',-2.7,1.1,'Titta på radion'],['alm',-1.9,-2.0,'Titta på almanackan'],['bild',-1.2,-2.0,'Titta på fotot']].map(([k,u,v,t])=>[()=>ar('stuga')&&!S.f['st_'+k],rum2(u,v),1.35,t,()=>SC.stugsak(k)]),
 [pa('dosa'),rum2(2.5,1.7),1.3,'Öppna speldosan',()=>SC.dosa()],
 [pa('vinsch'),()=>W.VINSCH,2.6,'Dra i vinschen',()=>SC.vinsch()],
 [pa('vega'),()=>VEGA,3.6,'Dra av presenningen',()=>SC.vega()],
 ...[['torn',SMA.torn,2.4,'Titta på jakttornet'],['bil',SMA.bil,3.2,'Titta i bilen'],['hund',SMA.hund,1.8,'Läs på korset'],['mila',SMA.mila,3.4,'Titta på kolmilan'],['cykel',CYKEL,1.6,'Titta på cykeln'],['brunn',BRUNN,2.0,'Titta ner i brunnen']].map(([k,p,r,t])=>[fr('stig'),()=>p,r,t,()=>SC.sma(k)]),
 [fr('maj'),()=>LADA,1.4,'Läs på brevlådan',()=>SC.sma('lada')]]
function ropa(){
 if(uppe())return A.notify('Sixten är redan här',3)
 be('kom');if(ar('klocka'))SC.ytan();else if(ar('final')&&!S.f.sams)SC.final();else A.notify('Klockan hörs långt under ytan. Vänta lite …',4)}
let hittad=null
const nog=k=>k==='borje'&&ar('duell')?8:2.3   // med geväret i handen pratar man på avstånd
function punkt(){let b=null,bd=1e9;for(const q of PKT){if(!q[0]())continue;const p=q[1]();if(!p)continue;const d=hypot(P.x-p[0],P.z-p[1]);if(d<q[2]&&d/q[2]<bd){bd=d/q[2];b=q}}return b}
const farAka=()=>ar('sixten')||ar('handla')||ar('final')&&S.f.sams||fran('klar')||andra().length>0
function label(bil){
 hittad=null;if(!P?.park||!G||A.home()||filmar()||Q.oppen)return ''
 if(med()){if(kor())return '';if(bil)return 'Kliv av ubåten';return lok.f>-1.35&&!lok.klar&&(ar('sixten')||ar('handla')&&!S.f.mat||fran('klar'))?'Prata med Sixten':'Gå i land'}
 if(bil)return ''
 const {x,z}=P;if(nere()){hittad=punkt();for(const k of ['borje']){const f=FIG[k];if(f.syns&&f.d<1.9&&(!hittad||f.steg.some(ar))){hittad=null;return 'Prata med '+f.knapp}}return hittad?txt(hittad):''}
 if(redo()&&!kor()&&farAka()){const [f,r]=egna(x,z);if(hypot(max(0,abs(f)-SKROV[0]),r)<(A.vat(x,z)?3.4:7.6)&&ombord()<PLATSER)return 'Kliv ombord på ubåten'}
 for(const k in FIG){const f=FIG[k];if(f.syns&&!f.ombord&&f.d<nog(k)&&f.steg?.some(ar)&&!pafest())return 'Prata med '+f.knapp}   // den man letar efter går före dörrar och prylar
 hittad=punkt();if(hittad)return txt(hittad)
 for(const k in FIG){const f=FIG[k];if(f.syns&&!f.ombord&&f.d<2.3&&!(pafest()&&!S.f.sams&&f.d>1.6)){return 'Prata med '+f.knapp}}
 if(ar('stig')){const j=djurvid();if(j)return 'Tänd lyktan vid '+DJURNAMN[j.namn]}
 if(ar('stenar')){const i=stenvid();if(i>=0)return 'Rör vid stenen'}
 return ''}
const txt=q=>typeof q[3]==='function'?q[3]():q[3]
function use(l){
 if(!l||filmar())return false
 if(l==='Kliv av ubåten'||l==='Gå i land'){av();return true}if(l==='Kliv ombord på ubåten'){ga();return true}
 if(l==='Prata med Sixten'&&med()){lok.pratat=1;if(ar('sixten'))SC.sixten();else if(ar('handla')){if(kvar().length){lok.klar=true;globalThis.KVspeak?.(V.gub.mun,'Det fattas '+kvar().map(([i,n])=>antal(i,n)).join(', '),4500)}else SC.mat()}else be('ak');return true}
 hittad=punkt();if(hittad&&l===txt(hittad)){hittad[4]();return true}
 for(const k in FIG){const f=FIG[k];if(f.syns&&!f.ombord&&f.d<nog(k)+.4&&l==='Prata med '+f.knapp){prata(k);return true}}
 if(l.startsWith('Tänd lyktan vid ')){tandDjur();return true}if(l==='Rör vid stenen'){ror();return true}
 return false}
// stigen: rätt djur i varje glänta. Tänder man fel slocknar den man tände senast
function djurvid(){const g=(S.f.djur||0);let b=null,bd=2.1;V.lyktor?.forEach((l,i)=>l.forEach((q,j)=>{if(q.L.pa)return;const d=hypot(P.x-q.x,P.z-q.z);if(d<bd){bd=d;b={...q,i,j}}}));return b}
function tandDjur(){const q=djurvid();if(!q)return;const g=S.f.djur||0
 if(q.i===g&&q.j===GLANTOR[g][2]){tand(q.L,true);S.f.djur=g+1;spara();LJUD.klick();pling(440+g*110,.4);if(g===3)setTimeout(()=>SC.stigklar(),700);else A.notify(['Räven blinkar till. Stigen fortsätter.','Ugglan ser dig. Vidare.','Haren är redan långt före.'][g],4)}
 else{tand(q.L,true);LJUD.kraka();setTimeout(()=>{tand(q.L,false);if(g>0){S.f.djur=g-1;spara();djurljus()}},900);A.notify(q.i===g?'Lyktan slocknar. Fel djur. Den förra slocknar också.':'Lyktan slocknar. Ta gläntorna i ordning.',4)}}
const djurljus=()=>V.lyktor?.forEach((l,i)=>l.forEach((q,j)=>{const pa_=j===GLANTOR[i][2]&&(efter('stig')||fran('stig')&&i<(S.f.djur||0));if(q.L.pa!==pa_)tand(q.L,pa_)}))
// stenarna: i den ordning stjärnbilden ritas, från den starkaste
let rorda=0
function stenvid(){let b=-1,bd=1.9;V.stenar?.forEach((s,i)=>{const d=hypot(P.x-s.position.x,P.z-s.position.z);if(d<bd){bd=d;b=i}});return b}
function ror(){const i=stenvid();if(i<0)return;if(i===rorda){V.stenar[i].ljus.visible=true;pling([440,494,523,587,659,784][i],.6,.18);if(rorda)W.linje(rorda-1,rorda-1,rorda);rorda++;if(rorda>=6){setTimeout(()=>SC.stenarklar(),700)}}
 else if(i<rorda)A.notify('Den lyser redan',2);else{rorda=0;LJUD.vind();pling(110,.4);V.stenar.forEach(s=>s.ljus.visible=false);V.linjer.forEach(l=>l.visible=false);A.notify('Stenarna slocknar. Börja vid den starkaste stjärnan.',4)}}

// ---------------------------------------------------------------- bygget, och varje bildruta
function bygg(scene){
 W.bygg(scene)
 V.signalljus=sprit('#fff0b0',15);V.signalljus.position.set(-7,15,-274);V.svarsljus=sprit('#ffd98a',12);V.svarsljus.position.set(-330,15,-154);V.hemljus=sprit('#ffd98a',3.4);V.hemljus.position.set(67.6,4.0,-239.9);V.subljus=sprit('#8dffb0',9);V.subljus.position.set(33.2,.3,-247)
 V.undervatten=new T.Mesh(new T.PlaneGeometry(9,9),new T.MeshBasicMaterial({map:sprit('#8dffb0',1).material.map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));V.undervatten.rotation.x=-PI/2;V.undervatten.renderOrder=3;V.glod=sprit('#ff7a3c',.3);{const g=V.marklykta=W.lykta();g.rotation.set(1.35,.4,.3);g.visible=false;G.add(g);tand(g,false)}V.gloria=sprit('#fff2c0',4.2);V.gloria.position.set(0,1.1,0)
 for(const m of [V.signalljus,V.svarsljus,V.hemljus,V.subljus,V.undervatten,V.gloria,V.glod]){m.visible=false;G.add(m)}
 V.svartlada=new T.Mesh(new T.BoxGeometry(16,9,16),new T.MeshBasicMaterial({color:0x050506,side:T.BackSide,fog:false}));V.svartlada.position.set(RX,Y+3,RZ);V.svartlada.visible=false;G.add(V.svartlada)
 V.rumseld=new T.Group();for(let i=0;i<9;i++){const e=eldlaga(1.1+.5*(i%3));e.position.set(RX-4+i*1.0,Y,RZ+(i%2?-1.9:2.6));V.rumseld.add(e)}V.rumseld.visible=false;G.add(V.rumseld)
 {const t=new T.CanvasTexture(Q.foto(6));t.colorSpace=T.SRGBColorSpace;skylt(V.rum2,t,.56,.43,-1.4,1.7,-RUM2.v+.02,0)}banan()}
let sistR=-1,sistS=-1,ringer=0,halsat=0,slutfilm=0
function frame(dt){
 if(!G||!P||globalThis.KVFYR?.minne)return
 dt=min(dt,.1);klocka=med()?klocka??nu():nu();Q.vakta()
 const n=performance.now()/1000,d2=(x,z)=>hypot(P.x-x,P.z-z),i=nere(),b=ibunk(),svart=!!V.svartrum
 V.rum.visible=(b||!!V.visarum)&&!svart;V.vagggevar.visible=!fran('duell')&&!V.visarum;V.rum2.visible=i&&!b;V.svartlada.visible=svart;if(V.bunklampa)V.bunklampa.material.color.setHex(fran('radio')||V.strompa?0xfff1c2:0x2a2620)
 if(V.rumseld.visible)for(const e of V.rumseld.children)flamma(e,n);if(V.rum2.visible){flamma(V.spis,n);V.dosa.lock.rotation.x+=((efter('dosa')||V.dosoppen?-1.7:0)-V.dosa.lock.rotation.x)*(1-exp(-dt*4))}
 if(V.klocka)V.klocka.rotation.z=sin(n*1.1)*.05
 // blixten på gaveln: lyser när bilen pekar mot den, och bara för den som är på det steget
 if(V.blixt){const w=W.WALL;let k=0;if(ar('skola')&&d2(w.x,w.z)<70&&!A.home()){const b=P.park||P,dx=w.x-b.x,dz=w.z-b.z,l=hypot(dx,dz),ut=-(dx*w.nx+dz*w.nz)/(l||1);if(!b.gone&&l>3.5&&l<34&&ut>.3)k=mjuk(((dx*cos(b.a)+dz*sin(b.a))/l-.93)/.045)}V.lys+=(k-V.lys)*(1-exp(-dt*5));V.blixt.material.opacity=.02+.98*V.lys*(.93+.07*sin(n*23));V.blixt.visible=d2(w.x,w.z)<220}
 if(ar('ring')&&!A.home()&&!Q.oppen&&!filmar()){const d=d2(...KIOSK);if(d<75&&n>ringer){ringer=n+3.1;ringsignal(d);if(d<22&&n>halsat){halsat=n+45;A.notify('En telefon ringer …',3)}}}
 V.lur.material.color.setHex(ar('ring')&&n%3.1<1.1&&floor(n*12)%2?0xff8a5a:0xfff0c4)
 {const k=klam(globalThis.KVT?.night??0,0,1);if(abs(k-(V.nk??9))>.01||V.natt.length!==V.nl){V.nk=k;V.nl=V.natt.length;for(const m of V.natt)m.emissiveIntensity=k*.16}}
 // skogen: bara när man är i närheten
 const s=d2(-1400,900)<620&&!i;V.skog.visible=s;stamning(filmar()?(V.djup.visible?'djup':null):b?'bunker':i?'stuga':s&&!A.home()&&fran('siv')?'skog':null)
 if(s){if(V.sagsteg!==S.s){V.sagsteg=S.s;djurljus();const l=efter('stig');V.stiglyktor.forEach(q=>tand(q,l));V.vega.visible=efter('vega');V.presenning.visible=!efter('vega');tand(V.dorrlykta,fran('stuga'));V.stenar.forEach(q=>q.ljus.visible=efter('stenar'));if(efter('stenar')){[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]].forEach(([a,b],i)=>W.linje(i,a,b));V.hall.position.x=V.hallpos[0]+1.05}else{rorda=0;V.linjer.forEach(l=>l.visible=false)}}
  if(V.saghel.visible)for(const e of V.eldar)if(e.visible)flamma(e,n);V.mastljus.material.opacity=n%1.6<.8?1:.08
  for(const r of V.rok){const k=(n*.09+r.fas)%1;r.visible=fran('stuga');r.position.set(-1.6+.5*sin(k*4+r.fas*9)*k,5.8+k*4.6,.9+k*1.6);r.scale.setScalar(.5+k*2.1);r.material.opacity=.42*(1-k)*min(1,k*8)}}
 ubaten(dt,n);folk(dt,n);try{filmtick(dt,n)}catch(e){console.error(e);try{M.hoppa()}catch{M.avbryt()}}   // går något snett i en film släpps man alltid loss
 // den som hoppar ner på ubåten eller simmar in i den hamnar på däcket
 if(redo()&&!kor()&&P.park&&!P.gote&&!P.ship&&!P.dack&&!P.talk&&!A.home()&&(P.strand||P.swim)&&(P.jumpY||0)<1.1){const [f,r]=egna(P.x,P.z);if(abs(f)<SKROV[0]&&abs(r)<SKROV[1]){if(ombord()<PLATSER&&farAka())ga(klam(f,-4.1,-.7),klam(r,-.4,.4));else{const k=(r<0?-1:1)*(SKROV[1]+.25-abs(r));P.x-=sin(L.a)*k;P.z+=cos(L.a)*k}}}
 klocka=null}
const REPLIK={sams:[[1.2,'maj','Sitt still, båda två.'],[5.2,'sixten','Hon går i två knop.'],[9.2,'elof','Du har alltid kört för fort.'],[13.4,'sixten','Är det du där bak, Elof?'],[16.4,'elof','Jag är här.']],
 efter:[[30,'maj','Fyrtio meter, Sixten.'],[34,'sixten','Ska du säga det ofta?'],[38,'maj','Varje dag.'],[48,'elof','Pappa hade gillat båten.'],[53,'sixten','Pappa hade sagt att den läcker.'],[58,'elof','Den läcker.'],[66,'sixten','En gång till under bron?'],[70,'elof','En gång till.']],
 sen:[[1.5,'sixten','Håll i er. Eller låt bli.'],[9,'maj','Middag klockan sex.'],[15,'elof','Vi hör dig.'],[24,'sixten','Jag släckte lampan en gång.'],[29,'elof','Och sen tände du den.'],[42,'sixten','UFO:t? Julgransbelysning. Tre för två.'],[56,'elof','En gång till under bron.'],[72,'sixten','Akta fingrarna när vi lägger till.']],
 mat:[[1.5,'sixten','Titta framåt. Mot bron.'],[7,'sixten','Det var här det hände. Två gånger.'],[45,'sixten','Du är den första jag har berättat det för.'],[62,'sixten','Hälsa henne att lampan syns.'],[76,'sixten','Akta fingrarna när vi lägger till.']]}
let undert=null,undTid=0
function under(vem,t){if(!undert){const st=document.createElement('style');st.textContent='#sixtext[hidden]{display:none}#sixtext{position:fixed;left:50%;bottom:38vh;transform:translateX(-50%);z-index:20;max-width:min(88vw,760px);box-sizing:border-box;padding:9px 18px;border-radius:6px;background:#05090ec9;color:#fff;font:21px/1.35 Georgia,serif;text-align:center;pointer-events:none}#sixtext b{color:#ffd98a;font-style:italic;margin-right:4px}';document.head.append(st);undert=document.createElement('div');undert.id='sixtext';undert.setAttribute('aria-live','polite');document.body.append(undert)}undert.innerHTML='<b></b> <span></span>';undert.firstChild.textContent=vem;undert.lastChild.textContent=t;undert.hidden=false;clearTimeout(undTid);undTid=setTimeout(()=>undert.hidden=true,3900)}

function ubaten(dt,n){
 const u=ts(),t=tr(),g=V.sub;lage();const d=hypot(P.x-L.x,P.z-L.z),pa=!!st.t0&&d<900
 g.visible=pa&&L.y>-3.2&&!V.doljsub;V.ring.visible=pa&&u<UPPE+2&&!st.td&&u>1.5;V.skum.visible=pa
 const nara=pa&&d<220&&!st.td;hum(nara?.30*klam(u/6,0,1)*klam((UPPE+1.5-u)/3,0,1)/(1+(d/60)**2):0)
 if(!pa){V.svall.visible=false;sistR=sistS=-1;return}
 if(V.ring.visible){const k=mjuk((u-2)/5)*(1-mjuk((u-UPPE+3)/4)),v=n*.9,R=5.6-2.6*mjuk((u-4)/9);V.ring.position.set(KAJ[0],.07,KAJ[1]);V.gm.opacity=.85*k*(.85+.15*sin(n*7));V.sm.opacity=.10*k;V.strale.rotation.y=n*.5;V.ring.children.forEach((q,i)=>{if(i&&i<13)q.position.set(cos(v+i*PI/6)*R*1.25,.01*i,sin(v+i*PI/6)*R)})}
 {const k=klam((u-12.2)/4,0,1),q=st.td?klam((nu()-st.td)/7000,0,1):0;V.skum.material.opacity=k>0&&k<1?.75*(1-k):q>.1&&q<1?.6*(1-q):0;V.skum.position.set(L.x,.06,L.z);V.skum.scale.set((3+7*(q||k)),(2+6*(q||k)),1)}
 g.position.set(L.x,L.y,L.z);g.rotation.set(L.rull,-L.a,L.stamp);g.updateMatrixWorld()
 if(floor(n*4)!==V.bl){V.bl=floor(n*4);const c=new T.Color();for(let i=0;i<V.ljus.count;i++)V.ljus.setColorAt(i,c.set(u<UPPE-1.5?0xb8ffd0:V.lf[i%5]).multiplyScalar((i+V.bl)%3?1:.45));V.ljus.instanceColor.needsUpdate=true}
 svallet(t);if(d>150){sistR=t;sistS=u;return}
 V.gloria.material.opacity=.2+.45*(globalThis.KVT?.night??0);gubben();const f=V.gub;if(f){const fram=mjuk((u-UPPE-1.2)/1.2)
  if(V.sixland){if(f.g.parent!==G)G.add(f.g);const [x,z,a,y]=V.sixland;f.g.visible=true;f.g.position.set(x,y,z);f.g.rotation.set(0,PI/2-a,0,'YXZ')}
  else{if(f.g.parent!==V.sub)V.sub.add(f.g);f.g.visible=fram>.02;f.g.position.set(1.55,DACK+.10+(-1.25)*(1-fram),0);const mot=vinkel(atan2(P.z-L.z,P.x-L.x)-L.a),se=(med()?hypot(lok.f,lok.r)>0:1)&&!(t>0&&!filmar())?klam(med()?PI*.97:mot,-2.9,2.9):0;f.v+=vinkel(se-f.v)*(1-exp(-dt*3));f.g.rotation.set(0,PI/2-f.v,0,'YXZ')}
  f.fart=0;f.ner=0;if(!f.film){f.pos=u<UPPE+9&&u>UPPE+2&&t<0&&!med()?'vink':'std';hall(f,null)}stallning(f,n,dt)}
 if(sistS>=0&&sistS<12&&u>=12&&d<120)dunk()
 const rad=ar('final')?'sams':ar('handla')||ar('brev')?'mat':fran('klar')?slutfilm?'efter':'sen':null
 if(!filmar())for(const [k,v,s] of REPLIK[rad]||[])if(sistR>=0&&sistR<k&&t>=k&&t-k<2){if(med())under({sixten:'Sixten',maj:'Maj-Britt',elof:'Elof'}[v],s);else{const w=v==='sixten'?f:FIG[v]?.f;if(w)globalThis.KVspeak?.(w.mun,s,3900)}(v==='sixten'?f:FIG[v]?.f||{}).talar=n+1.8}
 if(med()&&!filmar()&&ar('final')&&S.f.sams&&redo()&&t<0){lok.vant=(lok.vant||0)+dt;if(lok.vant>2.5){lok.vant=-4;lok.klar=false;be('ak')}}else lok.vant=0   // sista turen går av sig själv
 if(med()&&!filmar()){if(ar('handla')&&S.f.mat&&t>=bana.bro-4)SC.sanning();if(ar('final')&&t>=bana.bro-1.5){slutfilm=1;SC.slut()}}
 if(t<0&&sistR>5&&med()){lok.klar=true;A.notify('Tillbaka vid Piren · tryck E för att gå i land',4)}
 if(!st.t0)slutfilm=0
 sistR=t;sistS=u}
function svallet(t){const m=V.svall,ar=t>1&&t<TUR;m.visible=ar;if(!ar)return
 const p=m.geometry.attributes.position,c=m.geometry.attributes.color;for(let i=0;i<V.N;i++){const q=bana[klam(round((t-i*.28)*10),0,bana.length-1)],b=.9+i*.16,al=t-i*.28<1?0:.5*min(1,q.v/4)*(1-i/V.N)**1.2,x=q.x-cos(q.a)*4.8,z=q.z-sin(q.a)*4.8;for(let j=0;j<3;j++){const w=(j-1)*b;p.setXYZ(i*3+j,x-sin(q.a)*w,.05,z+cos(q.a)*w);c.setXYZW(i*3+j,1,1,1,j===1?al*.35:al)}}p.needsUpdate=c.needsUpdate=true}

// ljuset: rummen, och skymningen runt Piren när något är på väg upp (anropas från world.js)
function light(sun,hemi,scene,cam){
 if(!P)return
 if(V.djup?.visible){sun.intensity=.25;hemi.intensity=2.3;hemi.color.setHex(0x6fc4d8);hemi.groundColor.setHex(0x12303a);scene.fog.color.setHex(0x0a2a34);return}
 if((P.park&&inne(P.x,P.z)||V.visarum)&&(!filmar()||film().o.rum!=null)){cam.far=60;const n=performance.now(),b=ibunk()||!!V.visarum,m=b&&!fran('radio')&&!V.strompa;sun.intensity=0;hemi.intensity=V.svartrum?.55+.12*sin(n/70):m?.85+.05*sin(n/300):b?3.0+.16*sin(n/90)*(sin(n/2300)>.93?1:0):2.7+.10*sin(n/110)+.06*sin(n/47);if(m||V.svartrum){hemi.color.setHSL(.09,.55,.62);hemi.groundColor.setHSL(.07,.5,.30)}else if(b){hemi.color.setHSL(.11,.36,.86);hemi.groundColor.setHSL(.09,.26,.62)}else{hemi.color.setHSL(.09,.62,.80);hemi.groundColor.setHSL(.06,.55,.55)}scene.fog.color.setHex(0x14160f);return}
 if(filmar()&&globalThis.KVT?.night>.8){sun.intensity=max(sun.intensity,.95);hemi.intensity=max(hemi.intensity,2.1*(film()?.o.ljus||1));hemi.color.setHex(0x8fa4d8);hemi.groundColor.setHex(0x3c4256)}   // månsken, så att man ser vad som händer i filmerna
 const u=ts();if(!st.t0||st.td||u>UPPE+3||globalThis.KVT?.night>.9)return
 const d=hypot(P.x-KAJ[0],P.z-KAJ[1]);if(d>170)return
 const k=mjuk(u/4)*(1-mjuk((u-UPPE+1)/3.5))*(1-mjuk((d-110)/60));sun.intensity*=1-.86*k;hemi.intensity*=1-.62*k;hemi.color.lerp(new T.Color(0x7dffb0),.35*k);scene.fog.color.lerp(new T.Color(0x0d2a20),.55*k)}
// ---------------------------------------------------------------- online
function annan(w,s){const g=s.ub;if(!g||!V||!s.f)return false
 const c=cos(L.a),q=sin(L.a);w.ubf=(w.ubf??g[0])+(g[0]-(w.ubf??g[0]))*.18;w.ubr=(w.ubr??g[1])+(g[1]-(w.ubr??g[1]))*.18
 w.g.position.set(L.x+c*w.ubf-q*w.ubr,hojd(w.ubf,w.ubr),L.z+q*w.ubf+c*w.ubr);w.g.rotation.y=PI/2-(L.a+g[2]);const ph=performance.now()/1000*7;for(const [h,kn,k] of w.legs){h.rotation.x=g[3]?k*.4*sin(ph):0;kn.rotation.x=g[3]?.15+.5*max(0,k*cos(ph)):0}return true}
function hudkarta(rita){if(!nere())return rita();const {x,z}=P;[P.x,P.z]=ibunk()?LUCKA:STUGA;try{rita()}finally{P.x=x;P.z=z}}
const SIXTEN=globalThis.KVSIXTEN={init(a){satt({A:a})},plats:W.plats,gallra:W.gallra,bygg,frame,light,label,use,walk,inne,nere,gom:()=>flytta(RX+2.9,RZ+.5,PI),tur,av,annan,kamera,bok:()=>Q.bok(),gote:()=>[],karta:hudkarta,vid:()=>ibunk()?{x:LUCKA[0],z:LUCKA[1]}:{x:STUGA[0],z:STUGA[1]},get hur(){return hur()},get steg(){return S.s},filmar,
 net:()=>med()?[round(lok.f*100)/100,round(lok.r*100)/100,round(vinkel(P.a-batA)*100)/100,lok.ga]:0,
 tvatta:v=>Array.isArray(v)&&v.length===4&&v.every(q=>Number.isFinite(+q))?[klam(+v[0],-4.4,.5),klam(+v[1],-.7,.7),klam(+v[2],-4,4),v[3]?1:0]:0,
 pack:()=>[round(st.t0),round(st.t1),round(st.td)],
 unpack(d){gammal=d===undefined;if(!gammal&&Array.isArray(d)&&d.length===3&&d.every(v=>Number.isFinite(+v)&&+v>=0&&+v<1e14))st={t0:+d[0],t1:+d[1],td:+d[2]}},
 _:{S,I,STEG,SC,Q,W,M,FIG,film,till:n=>{S.tips=0;S.s=typeof n==='string'?I[n]:n;S.sek=0;spara()},get st(){return st},satt:(u,t)=>{const n=nu();st={t0:n-u*1000,t1:t==null?0:n-t*1000,td:0}},get bana(){return bana},get V(){return V},L,TUR,UPPE}}
export {SIXTEN}
