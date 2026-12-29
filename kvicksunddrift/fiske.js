// William 0.160: fisket och inventoryt.
//
// Så fiskar man: köp ett spö av Lindström, välj det i hotbaren, håll in vänster musknapp (kraften går upp och ner) och släpp för att kasta.
// Efter 5–15 sekunder nappar det. Då kommer fiskbaren: håll in musknappen så går det gröna fältet upp, släpp så går det ner. Håll fisken
// i fältet tills mätaren är full. Fisken hamnar i inventoryt (I) och säljs till Lindström.
//
// Alla siffror för fisket (priser, vikter, chanser, level) står här uppe. OBS: ekonomin i hela spelet är tillfällig och ska göras om.
import {fiskbild,harBild} from './fiskbild.js'
import {granska} from './fiskregler.js'   // William 0.182: läs FISKEREGLER.md innan du lägger till en fisk
import {ritaPedia,pediaLive,nivaText,stallning,PEDIACSS} from './fiskopedia.js'   // William 0.180
import {spelbild} from './fiskspel.js'
import * as T from './three.js'
const {cos,sin,hypot,PI,max,min,random}=Math
export const KVAL=[{n:'Brons',c:'#c98a52',m:1},{n:'Silver',c:'#c9d6df',m:1.2},{n:'Guld',c:'#ffcf3a',m:1.45},{n:'Platina',c:'#8ff0ff',m:1.8}]
// kr = priset för brons, kg = [minst, störst], v = hur fort den simmar, t = sekunder mellan ryck, amp = hur långt den rycker, vanlig = hur ofta den nappar
// var = var den finns (VAR nedan). om = texten i Fiskopedia
export const ARTER={
 mort:{n:'Mört',kr:20,kg:[.05,.7],v:2.6,t:[.7,1.5],amp:.34,vanlig:26,var:['allt'],om:'Liten, silvrig och med överallt.'},
 abborre:{n:'Abborre',kr:24,kg:[.15,2],v:3.6,t:[.6,1.3],amp:.42,vanlig:24,var:['allt'],om:'Randig och rastlös. Hoppar hela tiden.'},
 braxen:{n:'Braxen',kr:26,kg:[.6,5],v:1.3,t:[1.4,2.6],amp:.55,vanlig:15,var:['allt'],om:'Tung, bred och långsam.'},
 // William 0.180: fiskar som hör till ett visst vatten
 gadda:{n:'Gädda',kr:32,kg:[1,14],v:5.2,t:[1.1,2.8],amp:.75,vanlig:13,var:['nord','avan'],om:'Står stilla länge och rycker sedan till ordentligt.'},
 sutare:{n:'Sutare',kr:30,kg:[.4,4],v:1.6,t:[1.1,2.2],amp:.6,vanlig:17,var:['nord'],om:'Slemmig och stark. Gillar vass och lugnt vatten.'},
 sarv:{n:'Sarv',kr:26,kg:[.1,1.3],v:3,t:[.6,1.3],amp:.4,vanlig:19,var:['nord'],om:'Mörtens finare kusin, guldig med röda fenor.'},
 gos:{n:'Gös',kr:38,kg:[.8,8],v:2.2,t:[.8,1.7],amp:.6,vanlig:13,var:['syd','oppet'],om:'Ser bäst i mörker och har tänder som en katt.'},
 id:{n:'Id',kr:30,kg:[.3,4],v:3.2,t:[.8,1.6],amp:.5,vanlig:17,var:['syd'],om:'Stor och skygg, med röda fenor.'},
 gers:{n:'Gers',kr:22,kg:[.02,.2],v:4.2,t:[.45,1],amp:.36,vanlig:19,var:['syd'],om:'Pytteliten och taggig. Kommer alltid när man vill ha något annat.'},
 ruda:{n:'Ruda',kr:28,kg:[.2,2.5],v:1.8,t:[.9,1.8],amp:.5,vanlig:19,var:['avan'],om:'Rund och gyllene. Klarar nästan utan syre.'},
 lake:{n:'Lake',kr:36,kg:[.4,5],v:2.4,t:[1,2.4],amp:.8,vanlig:14,var:['avan','oppet'],om:'Lång, fläckig och hal. Håller sig nära botten.'},
 sikloja:{n:'Siklöja',kr:28,kg:[.03,.2],v:4.6,t:[.4,.9],amp:.4,vanlig:20,var:['oppet'],om:'Snabb och blank. Rommen är dyrare än fisken.'},
 nors:{n:'Nors',kr:26,kg:[.02,.15],v:4.8,t:[.4,.85],amp:.38,vanlig:18,var:['oppet'],om:'Liten rovfisk som luktar gurka. På riktigt.'},
 asp:{n:'Asp',kr:44,kg:[1,8],v:5.6,t:[.6,1.5],amp:.8,vanlig:11,var:['oppet'],om:'Mälarens snabbaste. Sliter hårt i linan.'},
 oring:{n:'Öring',kr:48,kg:[.6,9],v:4.8,t:[.5,1.3],amp:.7,vanlig:9,var:['oppet'],om:'Prickig och envis. Hoppar när den blir trött.'},
 lax:{n:'Lax',kr:60,kg:[2,13],v:5,t:[.6,1.5],amp:.75,vanlig:7,var:['oppet'],om:'Stark, blank och dyr. Den säljer man inte billigt.'},
 // William 0.263: fem egna fiskar i varje vatten
 benloja:{n:'Benlöja',kr:20,kg:[.01,.06],v:4.4,t:[.4,.9],amp:.34,vanlig:22,var:['allt'],om:'Liten som ett finger och blank som en tia. Simmar i stora stim vid ytan.'},
 bjorkna:{n:'Björkna',kr:22,kg:[.08,.9],v:2,t:[.8,1.7],amp:.42,vanlig:20,var:['allt'],om:'Ser ut som en braxen som slutade växa.'},
 sutare:{n:'Sutare',kr:34,kg:[.4,4],v:1.7,t:[1.1,2.2],amp:.6,vanlig:14,var:['nord'],om:'Slemmig, grön och stark. Trivs där det är grunt och varmt.'},
 farna:{n:'Färna',kr:38,kg:[.3,4],v:4.2,t:[.6,1.5],amp:.62,vanlig:12,var:['nord'],om:'Rund som en korv och äter precis allt, även körsbär.'},
 stensimpa:{n:'Stensimpa',kr:24,kg:[.01,.08],v:3.4,t:[.9,2.4],amp:.5,vanlig:17,var:['nord'],om:'Mest huvud. Gömmer sig under stenar och hoppar fram.'},
 vimma:{n:'Vimma',kr:32,kg:[.2,2],v:3.4,t:[.7,1.5],amp:.5,vanlig:15,var:['syd'],om:'Har en nos som sticker ut, som om den är nyfiken.'},
 karp:{n:'Karp',kr:50,kg:[2,15],v:2.8,t:[1,2.4],amp:.8,vanlig:9,var:['syd'],om:'Stor, gyllene och tung som en sten. Ger sig aldrig frivilligt.'},
 faren:{n:'Faren',kr:27,kg:[.1,.7],v:2.6,t:[.7,1.5],amp:.46,vanlig:18,var:['avan'],om:'Tunn, silvrig och ganska ovanlig. Få har ens hört talas om den.'},
 nissoga:{n:'Nissöga',kr:30,kg:[.01,.02],v:4.8,t:[.4,1.1],amp:.4,vanlig:14,var:['avan'],om:'Liten och randig. Gräver ner sig så att bara ögonen syns.'},
 al:{n:'Ål',kr:56,kg:[.4,4],v:4,t:[.5,1.4],amp:.85,vanlig:8,var:['avan'],om:'Har simmat hela vägen från Sargassohavet, och vill gärna tillbaka.'}}   // Filip 0.176. William 0.182: öppet vatten, från vilken båt som helst
export const VAR={
 allt:{n:'Alla vatten',kort:'Alla vatten',om:'i alla vatten'},
 nord:{n:'Nyckelön',kort:'Nyckelön',om:'från stranden runt Nyckelön'},
 syd:{n:'Södra Kvicksund',kort:'Stranden i södra Kvicksund',om:'från stranden i södra Kvicksund'},
 avan:{n:'Åvändan',kort:'Åvändan',om:'i Åvändan, viken norr om Nyckelön'},
 oppet:{n:'Öppet vatten',kort:'Ute på Mälaren, med båt',om:'på öppet vatten i Mälaren, från en båt'}}
export const LEG={
 gammel:{n:'Gammelgäddan',kr:500,kg:[24,29],v:5,t:[.6,1.4],amp:.7,led:'De polska fiskarna har försökt få upp den här i åratal.'},
 gammelgos:{n:'Gammelgösen',kr:500,kg:[13,18],v:4.4,t:[.55,1.3],amp:.72,led:'Den simmar fram och tillbaka under fötterna på dem som ska ut till en ö.'},
 baver:{n:'Bävern',kr:500,kg:[18,31],v:5.2,t:[.55,1.4],amp:.75,led:'Många, många golfare pratar om den här fisken.'},
 festfisk:{n:'Festfisken',kr:500,kg:[.3,1.2],v:5.4,t:[.5,1.1],amp:.8,led:'Den somnar aldrig, för där den bor tar musiken aldrig slut.'}}
// var de legendariska finns: [fisk, är jag där?, chansen per napp om den inte är LEGCHANS]. V är vattnet som flötet ligger i
const LEGPLATS=[['baver',V=>V==='damm'],['festfisk',V=>V==='pool'],['gammelgos',()=>paGos()],['gammel',()=>!A.bat()&&P.x>UDDE[0]&&P.x<UDDE[1]&&P.z>UDDE[2]&&P.z<UDDE[3],.5]]
granska({ARTER,LEG,VAR,LEGPLATS,bild:harBild})   // en fisk som bryter mot reglerna tas bort här
export const NIVA=['Nybörjarspö','Brett flöte och Luktdeg','Sportspö. Och Lindström börjar prata om sådant han inte berättar för alla','Gulddrag och Lugn jigg','Mälarproffset, det bästa spöet']
export const SPON=[null,
 {id:'spo1',n:'Nybörjarspö',k:'Spö',kr:150,lv:1,rackvidd:12,falt:0,tur:0,c:0xb0773f},
 {id:'spo2',n:'Sportspö',k:'Sportspö',kr:600,lv:3,rackvidd:16,falt:.035,tur:.5,c:0x2f6fd0},
 {id:'spo3',n:'Mälarproffset',k:'Proffsspö',kr:1800,lv:5,rackvidd:21,falt:.07,tur:1,c:0x1d1f26}]
export const BETEN=[null,
 {id:'bete1',n:'Brett flöte',i:'🔴',kr:200,lv:2,om:'Större fält i fiskbaren',falt:.07},
 {id:'bete2',n:'Luktdeg',i:'🟤',kr:200,lv:2,om:'Fisken nappar fortare',napp:.6},
 {id:'bete3',n:'Gulddrag',i:'🟡',kr:700,lv:4,om:'Större chans på fina fiskar',tur:.55},
 {id:'bete4',n:'Lugn jigg',i:'🔵',kr:700,lv:4,om:'Fisken rycker mindre',lugn:.65}]
const BEHOV=[0,10,12,15,25]   // så många fiskar behövs för att gå från level 1, 2, 3 och 4
const VACKER=[[.80,.15,.04,.01],[.25,.20,.22,.33]]   // chansen för brons, silver, guld och platina med sämst och bäst utrustning
const UDDE=[-100,-68,-226,-201]   // William 0.185: man ska stå här (x från, till, z från, till), sedan spelar det ingen roll vart man kastar
const LEGCHANS=.23                // en legendarisk fisk: ungefär vart fjärde napp på rätt plats, från level 3
const HALL=5.4                    // så många sekunder ska fisken vara i fältet

// ---------------------------------------------------------------- bilderna
const malade={},svg=(a,q)=>malade[a+q]??=fiskbild(a,q==null?null:KVAL[q].c)   // William 0.161: målade fiskar
const spoBild=c=>'<svg class="fsk" viewBox="0 0 48 30"><path d="M4 28L42 3" stroke="#'+c.toString(16).padStart(6,'0')+'" stroke-width="2.600" stroke-linecap="round"/><path d="M4 28l9-6" stroke="#e8c48a" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="23" r="3.500" fill="#aab4bb"/><path d="M42 3q3 9-1 17" stroke="#fff" stroke-width=".8" fill="none"/><circle cx="41" cy="22" r="2.500" fill="#e8372c"/></svg>'
const pris=(a,q)=>LEG[a]?LEG[a].kr:Math.round(ARTER[a].kr*KVAL[q].m)
const arFisk=id=>id?.startsWith('fisk_'),dela=id=>{const [,a,q]=id.split('_');return [a,+q]}

// det som läggs till i SAKER (game.js). behall = försvinner inte när man använder den
export const FISKSAKER={}
for(const a in ARTER)KVAL.forEach((k,q)=>FISKSAKER['fisk_'+a+'_'+q]={n:ARTER[a].n+' ('+k.n.toLowerCase()+')',k:ARTER[a].n,get i(){return svg(a,q)},v:'Visa',behall:true,use:()=>A.notify(ARTER[a].n+' i '+k.n.toLowerCase()+' · Lindström betalar '+pris(a,q)+' kr')})
for(const a in LEG)FISKSAKER['fisk_'+a+'_3']={n:LEG[a].n,k:LEG[a].n,get i(){return svg(a,3)},v:'Visa',behall:true,use:()=>A.notify(LEG[a].n+'! Lindström betalar '+LEG[a].kr+' kr')}
SPON.forEach((s,i)=>{if(s)FISKSAKER[s.id]={n:s.n,k:s.k,i:spoBild(s.c),v:'Fiska med',behall:true,use:()=>valjSpo(i)}})
BETEN.forEach((b,i)=>{if(b)FISKSAKER[b.id]={n:b.n,i:b.i,v:'Sätt på spöet:',behall:true,use:()=>valjBete(i)}})

// William 0.263: fiskekartan ringar in vattnen på den stora kartan (M), se fiskekarta.js. F.karta: 0 = inte köpt, 1 = syns, 2 = dold
const KARTPRIS=250
FISKSAKER.fiskkarta={n:'Fiskekarta',k:'Fiskekarta',i:'🗺️',v:'Visa eller dölj',behall:true,use:()=>{F.karta=F.karta===1?2:1;spara();A.notify(F.karta===1?'Fiskevattnen syns på kartan (M)':'Fiskevattnen är dolda på kartan')}}

// ---------------------------------------------------------------- läget
let A=null,P=null,spo=0,lage='vila',kraft=0,kt=0,ned=false,t0=0,vanta=0,flote=null,kamp=null,rorelse=[0,0],max1=false,ui=null
// v = 2: William 0.180 nollställde fisket för alla. ant = antal fångade per art [brons, silver, guld, platina]
const F={v:2,lv:1,n:0,tot:0,karta:0,bete:0,rek:{},ant:{}}
let tom=false   // spöna, betena och fiskarna i inventoryt ska bort (en gång, i init)
try{const v=JSON.parse(localStorage.getItem('kvd.fiske')||'null');if(v?.v===2){F.lv=max(1,min(5,v.lv|0));F.n=max(0,v.n|0);F.tot=max(0,v.tot|0);F.karta=max(0,min(2,v.karta|0));F.bete=BETEN[v.bete]?v.bete:0
 for(const a of [...Object.keys(ARTER),...Object.keys(LEG)]){if(v.rek?.[a]>0)F.rek[a]=+v.rek[a];if(Array.isArray(v.ant?.[a]))F.ant[a]=[0,1,2,3].map(i=>max(0,v.ant[a][i]|0))}}else tom=true}catch{tom=true}
const spara=()=>{try{localStorage.setItem('kvd.fiske',JSON.stringify(F))}catch{}}
const har=id=>A.hotbar.some(s=>s&&s.id===id)||id==='spo1'&&!!globalThis.KVGOTE?.lanat   // Filip 0.176: spö man lånat av Göte
const regn=()=>(globalThis.KVVADER?.now?.rain||0)>.25
const bete=()=>F.bete&&har(BETEN[F.bete].id)?BETEN[F.bete]:{}
function valjSpo(i){if(P.sits)return A.notify('Res dig upp med F för att fiska från båten')
 if(!P.park||P.swim||P.craft)return A.notify('Du måste stå på land för att fiska')
 const pa=spo===i;stopp();spo=pa?0:i;A.rita();if(spo)A.notify('Ställ dig vid vatten · håll in vänster musknapp och släpp för att kasta')}
function valjBete(i){F.bete=F.bete===i?0:i;spara();A.rita();A.notify(F.bete?BETEN[i].n+' sitter på spöet · '+BETEN[i].om.toLowerCase():'Du tog av '+BETEN[i].n.toLowerCase())}
function stopp(){lage='vila';flote=null;kamp=null;ned=false;kraft=0}
const tur=()=>min(1,(SPON[spo].tur*.4)+(bete().tur||0)*.62+(F.lv-1)/4*.26+(regn()?.12:0)+(max1?.05:0))
// vilket vatten ligger flötet i? Från en båt är det öppet vatten, utom i Åvändan
const iAvan=(x,z)=>z>-4300&&(x>-2070&&x<1060&&z<-2950||x>-1700&&x<1060&&z<-2760||x>80&&x<1060&&z<-2030)
// William 0.263: Nyckelön är hela stranden runt ön utom Åvändan (från Lillövägen till Rasholmsvägen) och södra Kvicksund är hela stranden
// från Sjöhammarvägen till Lundsuddevägen. All annan strand, och allt vatten från en båt, är öppet vatten. Fiskekartan ritas från samma regel
export const omradet=(x,z)=>iAvan(x,z)?'avan':x>-2350&&x<1400&&z>-4300&&z<=-480?'nord':x>-1750&&x<2900&&z>-480&&z<1100?'syd':'oppet'
const vattnet=(x,z)=>A.damm(x,z)?'damm':globalThis.KVFEST?.pool(x,z)?'pool':A.bat()&&!iAvan(x,z)?'oppet':omradet(x,z)
const yta=(x,z)=>globalThis.KVFEST?.pool(x,z)?globalThis.KVFEST.yta:globalThis.KVkarta.yta(x,z)
const GOS=[[-759.27,-779.06],[-848.83,-695.34]]   // Gösholmsbron
const paGos=()=>{if(A.bat())return false;const [[a,b],[c,e]]=GOS,u=c-a,v=e-b,l=hypot(u,v),t=((P.x-a)*u+(P.z-b)*v)/l;return t>0&&t<l&&Math.abs((P.x-a)*v-(P.z-b)*u)/l<2.2}
const legend=V=>F.lv<3?null:LEGPLATS.find(([a,har])=>LEG[a]&&har(V))||null
function dra(){   // vilken fisk och hur fin? null = ingenting
 const L=tur(),v=VACKER[0].map((a,i)=>a+(VACKER[1][i]-a)*L);let r=random(),q=0;while(q<3&&r>v[q])r-=v[q++]
 const V=vattnet(flote.x,flote.z),l=legend(V);if(l&&random()<(l[2]||LEGCHANS))return {a:l[0],q:3}
 if(V==='damm'||V==='pool')return null
 const vikt=Object.entries(ARTER).filter(([a,o])=>o.var[0]==='allt'||o.var.includes(V)).map(([a,o])=>[a,o.vanlig*(o.vanlig<14?1+L*1.2:1)]);let s=random()*vikt.reduce((n,o)=>n+o[1],0)
 for(const [a,w] of vikt)if((s-=w)<0)return {a,q}
 return {a:'mort',q}}
function ljud(f0,f1,t,typ='sine',v=.12){const S=A.ljud();if(!S?.ac||!S.out)return;const n=S.ac.currentTime,o=S.ac.createOscillator(),g=S.ac.createGain();o.type=typ;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(S.out);o.start(n);o.stop(n+t+.02)}
function kasta(){
 if(P.camA){P.a+=P.camA;P.camA=0}
 max1=kraft>.93;const R=SPON[spo].rackvidd,ok=(x,z)=>A.vatten(x,z)&&!A.batDack(x,z);let d=2.5+(R-2.5)*kraft,x=P.x+cos(P.a)*d,z=P.z+sin(P.a)*d
 // William 0.185: ett för kort kast når ändå fram till vattnet, om det finns vatten framför inom spöets räckvidd
 while(!ok(x,z)&&d+.5<=R){d+=.5;x=P.x+cos(P.a)*d;z=P.z+sin(P.a)*d}
 // William 0.263: och ett för långt kast över ett smalt vatten landar i det närmaste vattnet på vägen
 if(!ok(x,z))for(d=2.5+(R-2.5)*kraft;d>1.2&&!ok(x,z);){d-=.5;x=P.x+cos(P.a)*d;z=P.z+sin(P.a)*d}
 ljud(900,260,.28,'triangle',.07)
 if(!ok(x,z)){lage='vila';return A.notify('Linan landade på land · vänd dig mot vattnet och kasta igen')}
 flote={x,z,fx:P.x,fz:P.z,k:0};lage='kast';t0=0;rorelse=stod()
 if(max1)A.notify('Perfekt kast! Lite större chans på en fin fisk',1.8)}
function napp(){
 const poolen=vattnet(flote.x,flote.z)==='pool',f=dra();if(!f){stopp();ljud(420,180,.2,'square',.05);return A.notify(poolen?['Kroken fastnade i en badring','Någon har tappat sin mugg i poolen','Upp kom en badsandal'][random()*3|0]:['Kroken fastnade i en gammal golfboll','En golfboll till. Den här är gul','Bara gräs på kroken'][random()*3|0],2.4)}
 const o=LEG[f.a]||ARTER[f.a],b=bete(),stor=!!LEG[f.a]
 kamp={...f,o,stor,y:.15,mal:.4,tt:0,falt:.27+SPON[spo].falt+(b.falt||0)-(stor?.03:0),p:0,v:0,fyll:.25,lugn:stor?(b.lugn?.83:1):(b.lugn||1)*(1+f.q*.07),hall:stor?7.6:HALL,ryck:0,varn:0,nasta:stor?2:2.4+random()*2};lage='napp';t0=0;ljud(500,1100,.16,'square',.07);setTimeout(()=>ljud(700,1500,.2,'square',.07),170)}
function klar(){
 const k=kamp,[lo,hi]=k.o.kg,kg=(lo+(hi-lo)*([0,.3,.55,.8][k.q]+random()*[.3,.25,.25,.2][k.q])),id='fisk_'+k.a+'_'+k.q
 stopp()
 if(A.ge(id)<0)return A.notify('Inventoryt är fullt, så fisken fick simma vidare. Sälj hos Lindström')
 const rek=!F.rek[k.a]||kg>F.rek[k.a];if(rek)F.rek[k.a]=kg
 F.tot++;F.n++;let upp=false;if(F.lv<5&&F.n>=BEHOV[F.lv]){F.lv++;F.n=0;upp=true}
 const ny=!F.ant[k.a]?.[k.q];(F.ant[k.a]??=[0,0,0,0])[k.q]++
 spara();ljud(520,1040,.3,'triangle',.12)
 const c=ui.kort;c.innerHTML=svg(k.a)+'<b>'+k.o.n+'</b><em style="color:'+KVAL[k.q].c+'">★ '+(k.stor?'Legendarisk':KVAL[k.q].n)+(ny?' · ny stjärna i Fiskopedia':'')+'</em><span>'+kg.toFixed(kg<1?2:1).replace('.',',')+' kg · värd '+pris(k.a,k.q)+' kr'+(rek?' · personbästa!':'')+'</span><small>'+(upp?'Fiskelevel '+F.lv+'! Lindström har nya grejer åt dig':F.lv<5?'Level '+F.lv+' · '+F.n+' av '+BEHOV[F.lv]+' fiskar till nästa':'Level 5 · '+F.tot+' fiskar totalt')+'</small>'
 c.hidden=false;clearTimeout(c.t);c.t=setTimeout(()=>c.hidden=true,upp?6000:4200)
 if(k.a==='gammel'||k.a==='festfisk')globalThis.KVach?.(k.a)
 if(stallning(PEDIA).klar)globalThis.KVach?.('fiskopedia')
 const app=document.querySelector('#kvp .page.on .pedia');if(app)pediaLive(app,PEDIA,k.a)   // Kevin 0.195: är Fiskopedia framme syns fisken där direkt
}
const PEDIA={F,ARTER,LEG,KVAL,NIVA,BEHOV,VAR}
const borta=()=>!P.park||P.sits>0||P.swim||P.craft||P.ship||P.rag||P.knock>0||P.passenger||P.bus||P.jet||P.boj||P.shop||P.casino||A.home()||P.junDown
// William 0.180: på en båt räknas var på däcket man står, så att man kan fiska medan båten rör sig
const stod=()=>P.dack?[1e6+P.df,P.dr]:[P.x,P.z]
function tick(dt){
 if(!ui)bygg()
 if(A.bat()&&lage!=='vila'&&lage!=='kraft'&&lage!=='kast'&&hypot(flote.x-P.x,flote.z-P.z)>30){stopp();A.notify('Båten åkte ifrån flötet',1.8)}
 dt=min(dt,.1);for(const [b,g] of grejer)if(performance.now()-g.t>400){g.lina.visible=g.boj.visible=false;g.spo.visible=false}
 if(spo&&(borta()||!har(SPON[spo].id))){stopp();spo=0;A.rita()}
 const vis=spo&&!P.aerial&&!P.vaska
 ui.tips.hidden=!vis||lage!=='vila'&&lage!=='vantar';ui.kraft.hidden=!vis||lage!=='kraft';ui.bar.hidden=lage!=='kamp';ui.napp.hidden=lage!=='napp'
 if(!spo){egetSpo(null);return}
 const akare=globalThis.KVGOTE?.kor?'Göte':globalThis.KVOLLEB?.kor?'Olle':'';if(lage!=='vila'&&akare){stopp();A.notify(akare+' åker, så linan vevades in',1.6)}
 if(lage==='vila'){ui.tips.textContent='Håll in vänster musknapp och släpp för att kasta';if(akare)ui.tips.textContent='Vänta med att kasta tills '+akare+' har stannat';else if(ned&&A.kan()&&!P.talk){lage='kraft';kt=0}}
 else if(lage==='kraft'){kt+=dt;kraft=(1-cos(kt*2.6))/2;ui.kraft.firstChild.style.height=kraft*100+'%';ui.kraft.classList.toggle('full',kraft>.93);if(!ned)kasta()}
 else{
  if(lage!=='kamp'&&hypot(stod()[0]-rorelse[0],stod()[1]-rorelse[1])>1.2){stopp();A.notify('Du gick iväg och vevade in linan',1.6);return}
  t0+=dt
  if(lage==='kast'){flote.k=min(1,t0/.7);if(flote.k===1){lage='vantar';t0=0;vanta=(5+random()*10)*(regn()?.5:1)*(bete().napp||1);ljud(300,120,.12,'sine',.1);ned=false}}
  else if(lage==='vantar'){ui.tips.textContent=(regn()?'Regn! Fisken nappar dubbelt så fort · ':'')+(VAR[vattnet(flote.x,flote.z)]?VAR[vattnet(flote.x,flote.z)].n+' · ':'')+'Vänta på napp … klicka för att veva in';if(ned&&t0>.5){stopp();return}if(t0>vanta)napp()}
  else if(lage==='napp'){if(t0>.8){lage='kamp';ned=ned&&true;t0=0}}
  else if(lage==='kamp')strid(dt)}
 if(lage==='vila'||lage==='kraft'||lage==='vantar'){}else{P.jumpHeld=true}
 egetSpo()
}
// William 0.180: fisken är snabbare och gör ibland en rusning. Ett utropstecken varnar strax innan, sedan far den till andra änden
function strid(dt){
 const k=kamp,o=k.o,studs=m=>max(.06,min(.94,m<0?-m:m>1?2-m:m))
 k.ryck=max(0,k.ryck-dt);if(k.varn>0){k.varn-=dt;if(k.varn<=0){k.ryck=k.stor?.6:.5;k.mal=k.y>.5?.06+random()*.22:.94-random()*.22;k.tt=k.ryck+.15;ljud(700,180,.22,'sawtooth',.05)}}
 else if((k.nasta-=dt)<=0){k.varn=k.stor?.34:.45;k.nasta=(k.stor?2.3+random()*2:2.8+random()*2.8)/k.lugn;ljud(1250,1250,.07,'square',.05)}
 k.tt-=dt;if(k.tt<=0&&!k.ryck){k.tt=(o.t[0]+random()*(o.t[1]-o.t[0]))*.86/k.lugn;k.mal=random()<.28?.06+random()*.88:studs(k.y+(random()*2-1)*o.amp*k.lugn)}
 k.y+=(k.mal-k.y)*(1-Math.exp(-dt*(k.ryck?max(6.5,o.v*1.5):o.v*1.14)*k.lugn*.62))
 k.v+=(ned?2.7:-2.3)*dt;k.v*=Math.exp(-dt*1.3);k.p+=k.v*dt;const tak=1-k.falt
 if(k.p<0){k.p=0;k.v=k.v<-.5?-k.v*.3:0}if(k.p>tak){k.p=tak;k.v=min(0,k.v)}
 const inne=k.y>k.p-.015&&k.y<k.p+k.falt+.015;k.inne=inne;k.fyll+=dt*(inne?.75/k.hall:k.stor?-.14:-.125)
 ui.spel.rita(k,t0,dt)
 if(k.fyll>=1)klar();else if(k.fyll<=0){const stor=k.stor;stopp();ljud(300,90,.4,'sawtooth',.05);A.notify(stor?'Något enormt slet sig …':'Fisken slet sig',2.2)}
}

// ---------------------------------------------------------------- spöet, linan och flötet
const grejer=new Map(),mat=c=>new T.MeshLambertMaterial({color:c})
function byggSpo(c){
 const g=new T.Group(),r=(y,l,a,b,f)=>{const m=new T.Mesh(new T.CylinderGeometry(a,b,l,6),mat(f));m.position.y=y+l/2;m.castShadow=true;g.add(m);return m}
 r(-.16,.42,.021,.024,0xd8b27a);r(.26,.8,.012,.017,c);r(1.06,.8,.008,.012,c);r(1.86,.62,.004,.008,0xf0f0f0)
 const h=new T.Mesh(new T.CylinderGeometry(.05,.05,.06,10),mat(0x9aa5ad));h.rotation.z=PI/2;h.position.set(0,.3,-.06);g.add(h);const v=new T.Mesh(new T.BoxGeometry(.09,.014,.014),mat(0x222222));v.position.set(.06,.3,-.06);g.add(v)
 g.topp=new T.Object3D();g.topp.position.y=2.48;g.add(g.topp);return g}
function grej(b){
 let g=grejer.get(b);if(g)return g
 const sc=globalThis.KVscene,lina=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(13*3),3)),new T.LineBasicMaterial({color:0xf4f8fa,transparent:true,opacity:.75}));lina.frustumCulled=false
 const boj=new T.Group();{const a=new T.Mesh(new T.SphereGeometry(.09,10,7,0,PI*2,0,PI/2),mat(0xe8302a)),c=new T.Mesh(new T.SphereGeometry(.09,10,7,0,PI*2,PI/2,PI/2),mat(0xffffff)),p=new T.Mesh(new T.CylinderGeometry(.012,.012,.16,5),mat(0xe8302a));p.position.y=.14;boj.add(a,c,p)}
 sc.add(lina,boj);g={lina,boj,spo:new T.Group(),nr:0,t:0};grejer.set(b,g);return g}
const TIP=new T.Vector3()
function linan(g,x,z,y,spand){
 g.spo.barn.topp.getWorldPosition(TIP);const p=g.lina.geometry.attributes.position,hang=spand?.02:.9
 for(let i=0;i<13;i++){const t=i/12;p.setXYZ(i,TIP.x+(x-TIP.x)*t,TIP.y+(y-TIP.y)*t-sin(t*PI)*hang*(TIP.y-y>0?1:0),TIP.z+(z-TIP.z)*t)}
 const y0=yta(x,z)+.03;for(let i=1;i<12;i++)if(p.getY(i)<y0)p.setY(i,y0)
 p.needsUpdate=true;g.lina.visible=g.boj.visible=true;g.boj.position.set(x,y,z)}
// st: 1 = håller spöet, 2 = drar bakåt för kast, 3 = linan i vattnet, 4 = fisken är på
function satt(b,nr,st,x,z,k=1){
 const g=grej(b);g.t=performance.now()
 if(g.nr!==nr){g.nr=nr;g.spo.clear();g.spo.barn=byggSpo(SPON[nr].c);g.spo.add(g.spo.barn)}
 g.spo.visible=true;const s=performance.now()/1000
 if(b.fp){const y=b.y;g.spo.position.set(b.x+cos(b.a)*.42-sin(b.a)*.3,y+1.18,b.z+sin(b.a)*.42+cos(b.a)*.3);g.spo.rotation.set((st===2?-.25:st===4?.55+.06*sin(s*17):.95),PI/2-b.a,0,'YXZ');if(g.spo.parent!==globalThis.KVscene)globalThis.KVscene.add(g.spo)}
 else{const led=b.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a),[arm,fore]=led.find(a=>a[2]<0),v=led.find(a=>a[2]>0)   // life.js och world.js har armarna i olika ordning
  arm.rotation.set(st===2?-2.1:st===4?-1.15+.06*sin(s*17):-.85,0,0);fore.rotation.set(st===2?-.7:-.75,0,0);if(v){v[0].rotation.set(st===4?-1.05+.05*sin(s*17):-.6,0,-.32);v[1].rotation.set(-1,0,0)}
  if(g.spo.parent!==fore){fore.add(g.spo);g.spo.position.set(0,-.35,.02);g.spo.rotation.set(2.55,0,0)}}
 if(st<3){g.lina.visible=g.boj.visible=false;return}
 g.spo.updateWorldMatrix(true,true);g.spo.barn.topp.getWorldPosition(TIP)
 const Y=yta(x,z),vag=Y+(Y?0:globalThis.KVSJO?.hojd(x,z)||0)+.03+.025*sin(s*2.1+x);if(k<1)linan(g,TIP.x+(x-TIP.x)*k,TIP.z+(z-TIP.z)*k,TIP.y+(Y-TIP.y)*k+sin(k*PI)*1.6,false)
 else linan(g,st===4?x+sin(s*5)*.35:x,st===4?z+cos(s*4)*.35:z,st===4?Y-.06+.05*sin(s*14):vag,st===4)}
const FP={fp:true}
const stal=()=>lage==='vila'?1:lage==='kraft'?2:lage==='napp'||lage==='kamp'?4:3
function egetSpo(){   // i förstaperson syns bara spöet
 if(!spo||!(P.eye||P.closeCam)||P.aerial)return
 Object.assign(FP,{x:P.x,z:P.z,a:P.a,y:A.hojd()});satt(FP,spo,stal(),flote?.x||0,flote?.z||0,flote?flote.k:1)}
const egen=b=>{if(spo&&!(P.eye||P.closeCam)&&!P.emote&&!P.punch&&!globalThis.KVselfie?.())satt(b,spo,stal(),flote?.x||0,flote?.z||0,flote?flote.k:1)}
const annan=(b,s)=>{if(s.fi&&s.f&&!s.em&&!s.pu&&!s.ph&&!s.sw)satt(b,s.fi[0],s.fi[1],s.fi[2],s.fi[3])}
const net=()=>spo?[spo,stal(),Math.round((flote?.x||0)*100)/100,Math.round((flote?.z||0)*100)/100]:0
const tvatta=v=>Array.isArray(v)&&v.length===4&&v.every(q=>Number.isFinite(+q))&&SPON[+v[0]]&&+v[1]>=1&&+v[1]<=4?[+v[0],Math.round(+v[1]),max(-2e4,min(2e4,+v[2])),max(-2e4,min(2e4,+v[3]))]:0

// ---------------------------------------------------------------- Lindström
const RYKTEN=['En tjej med badring svor på att något med hatt nafsade henne i tån. Hon hade druckit bål, så jag vet inte, jag.','Nu när du kan det här … det finns en legendarisk fisk i Kvicksund. Stor som en soffa, säger de som har sett den.','Farsan hade den på kroken 1974. Den tog både spö och stövel.','Polackerna i Småbåtshamnen vill väldigt gärna fånga den legendariska fisken. De har stått på samma fläck i tre år, så de vet nog något.','Vem har sagt att det bara finns en? Jag tror att varje vatten har sin egen.','En gubbe med golfbag kom hit i somras, helt vit i ansiktet. Han köpte ett spö och ville inte säga varför.','Står man på en bro ska man titta ner ibland. Mer säger jag inte.']
const TIPS=['När det regnar nappar det dubbelt så fort, och chansen på stora fiskar är bättre.','Olika beten har olika egenskaper. Brett flöte ger större fält, luktdeg ger snabbare napp, gulddrag ger finare fisk och lugn jigg gör fisken lugnare.','Ju bättre spö du har, desto större är chansen på en stor fisk.','Håll i tills mätaren är helt full när du kastar. Ett perfekt kast ger lite större chans på en fin fisk.','Gäddan står stilla länge och rycker sedan till ordentligt. Braxen är tung och långsam. Abborren hoppar hela tiden.','Olika fiskar bor i olika vatten. Prova stranden i södra Kvicksund, Nyckelön, Åvändan och öppet vatten från en båt.','När du ser ett utropstecken är fisken på väg att rusa. Var beredd!','Titta i Fiskopedia i mobilen. Där står var varje fisk finns.']
let tipsNr=0
const lind=()=>A.val('Lindström',['"Tjena! Nappar det?"','"Välkommen in i garaget. Rör inget med krok på."','"Vad kan jag hjälpa dig med?"'][random()*3|0]+' · Din fiskelevel: '+F.lv,[
 {t:'Köp fiskegrejer',h:'🎣',go:kop},{t:'Sälj fisk',h:summa()+' kr',go:salj},{t:'Hur fungerar fiskelevel?',h:'⭐',go:()=>A.val('Lindström','"Varje fisk du drar upp räknas. Ju fler, desto bättre grejer får du köpa." · Du är level '+F.lv+(F.lv<5?' · '+F.n+' av '+BEHOV[F.lv]+' fiskar till nästa':''),[{t:'<div class="fph">'+nivaText(PEDIA)+'</div>',h:'',av:true,go(){}},{t:'Tillbaka',h:'',go:lind}])},
 {t:'Hur fiskar jag?',h:'❓',go:()=>A.val('Lindström','"Välj spöet i hotbaren och ställ dig vid vatten. Håll in vänster musknapp och släpp när mätaren är hög. Vänta på napp. Håll in knappen så går det gröna fältet upp, släpp så går det ner. Håll fisken i fältet tills mätaren är full. Tryck I för att se vad du har fångat, och kom hit och sälj."',[{t:'Tillbaka',h:'',go:lind}])},
 {t:'Fisketips',h:'💡',go:tips},...(F.lv>2?[{t:'Den legendariska fisken?',h:'🤫',go:rykte}]:[])])
let ryktNr=0
const rykte=()=>A.val('Lindström','"'+RYKTEN[ryktNr++%RYKTEN.length]+'"',[{t:'Berätta mer',h:'🤫',go:rykte},{t:'Tillbaka',h:'',go:lind}])
function tips(){const x=TIPS[tipsNr++%TIPS.length];A.val('Lindström','"'+x+'"',[{t:'Ett tips till',h:'💡',go:tips},{t:'Tillbaka',h:'',go:lind}])}
function kop(){
 const rad=(o,om)=>{const agd=har(o.id),las=F.lv<o.lv;return {t:FISKSAKER[o.id].i+' '+o.n+(om?'<br><small>'+om+'</small>':''),h:agd?'Har':las?'🔒 Level '+o.lv:o.kr+' kr',av:agd||las||A.kr()<o.kr,go:()=>{
  const i=A.ge(o.id);if(i<0)return A.notify('Inventoryt är fullt');if(o.id==='fiskkarta'){F.karta=1;spara()}A.pengar(-o.kr);A.notify(o.n+' · −'+o.kr+' kr · '+(i<6?'tryck '+(i+1):'ligger i inventoryt (I)'));kop()}}}
 A.val('Lindström','"Här är allt jag har." · Fiskelevel '+F.lv+' · Plånbok '+A.kr()+' kr',[...SPON.slice(1).map((s,i)=>rad(s,['Bra att börja med','Lättare att landa fisken','Bäst i Mälaren'][i])),...BETEN.slice(1).map(b=>rad(b,b.om)),{...rad({id:'fiskkarta',n:'Fiskekarta',kr:KARTPRIS,lv:1},'Ringar in alla fiskevatten på kartan (M)'),...(F.karta?{h:'Har',av:true}:{})},{t:'Tillbaka',h:'',go:lind}])}
const summa=()=>A.hotbar.reduce((n,s)=>n+(s&&arFisk(s.id)?pris(...dela(s.id))*s.n:0),0)
function salj(){
 const m=new Map();for(const s of A.hotbar)if(s&&arFisk(s.id))m.set(s.id,(m.get(s.id)||0)+s.n)
 const ta=ids=>{let kr=0,n=0;A.hotbar.forEach((s,i)=>{if(s&&ids(s.id)){kr+=pris(...dela(s.id))*s.n;n+=s.n;A.hotbar[i]=null}});A.pengar(kr);A.rita();ljud(900,1500,.18,'triangle',.1);A.notify('Sålde '+n+(n===1?' fisk':' fiskar')+' · +'+kr+' kr');salj()}
 if(!m.size)return A.val('Lindström','"Du har ingen fisk. Ut och kasta!"',[{t:'Tillbaka',h:'',go:lind}])
 A.val('Lindström','"Fint, vad har du där?"',[...(m.size>1?[{t:'<b>Sälj allt</b>',h:summa()+' kr',go:()=>ta(arFisk)}]:[]),...[...m].map(([id,n])=>({t:FISKSAKER[id].i+' '+FISKSAKER[id].n+(n>1?' × '+n:''),h:pris(...dela(id))*n+' kr',go:()=>ta(q=>q===id)})),{t:'Tillbaka',h:'',go:lind}])}
const nara=()=>{const L=globalThis.KVLIND;return !!L&&!!P.park&&!P.swim&&hypot(P.x-L.x,P.z-L.z)<(L.r||2.6)&&lage==='vila'}

// ---------------------------------------------------------------- inventoryt (I): 18 rutor plus hotbaren
let vald=-1
function vaska(pa=!P.vaska){
 if(pa&&(A.home()||P.junDown||P.talk||P.shop||P.casino||P.garage))return
 if(!ui)bygg();if(pa&&lage!=='vila')stopp();P.vaska=pa;vald=-1;ui.vaska.hidden=!pa;A.oppna(pa);if(pa)ritaVaska()}
function ritaVaska(){
 if(!P?.vaska)return
 const S=A.SAKER,H=A.hotbar,ruta=i=>{const s=H[i],t=s&&S[s.id];return '<button data-i="'+i+'" class="'+(t?'full':'')+(i===vald?' vald':'')+(i<6?' hot':'')+'" title="'+(t?t.n:'')+'">'+(i<6?'<kbd>'+(i+1)+'</kbd>':'')+(t?'<i>'+t.i+'</i><span>'+(t.k||t.n)+'</span>'+(s.n>1?'<b>'+s.n+'</b>':'')+(globalThis.KVobetalt?.(s.id)?'<em class="obet">obetald</em>':''):'')+'</button>'}
 const s=H[vald],t=s&&S[s.id],gear=s&&/^(spo|bete|fiskkarta)/.test(s.id)
 ui.vaska.innerHTML='<div class="vbox"><h3>Inventory <button data-x>✕</button></h3><div class="vrut">'+Array.from({length:H.length-6},(_,i)=>ruta(i+6)).join('')+'</div><h4>Hotbar (tangent 1–6)</h4><div class="vrut">'+[0,1,2,3,4,5].map(ruta).join('')+'</div><div class="vinfo">'+(t?'<b>'+t.n+(s.n>1?' × '+s.n:'')+'</b><span>'+(arFisk(s.id)?'Säljs för '+pris(...dela(s.id))+' kr styck':gear?(s.id==='fiskkarta'?'Visar alla fiskevatten på kartan (M)':BETEN.find(b=>b?.id===s.id)?.om||'Används för att fiska'):'Tryck på en annan ruta för att flytta')+'</span><p>'+(arFisk(s.id)?'':'<button data-an>'+(gear?s.id===BETEN[F.bete]?.id?'Ta av':s.id.startsWith('spo')?'Fiska':'Sätt på':t.v)+'</button>')+(gear?'':'<button data-sl>Släng</button>')+'</p>':'<span>Klicka på en sak och sedan på en ruta för att flytta den.</span>')+'</div><div class="vfisk">🎣 Fiskelevel <b>'+F.lv+'</b>'+(F.lv<5?'<div><i style="width:'+F.n/BEHOV[F.lv]*100+'%"></i></div>'+F.n+' av '+BEHOV[F.lv]+' fiskar':' · '+F.tot+' fiskar')+(F.bete&&har(BETEN[F.bete].id)?'<br>På spöet: '+BETEN[F.bete].n:'')+'</div></div>'}
function klickVaska(e){
 e.stopPropagation();const b=e.target.closest('button');if(e.target===ui.vaska||b?.hasAttribute('data-x'))return vaska(false);if(!b)return
 const H=A.hotbar
 if(b.hasAttribute('data-sl')){H[vald]=null;vald=-1;A.rita()}
 else if(b.hasAttribute('data-an')){const i=vald;vaska(false);return A.anvand(i)}
 else{const i=+b.dataset.i;if(vald<0||vald===i)vald=vald===i||!H[i]?-1:i
  else if(H[vald]){const a=H[vald],c=H[i];if(c&&c.id===a.id){const n=min(A.STACK-c.n,a.n);c.n+=n;a.n-=n;if(!a.n)H[vald]=null}else{H[i]=a;H[vald]=c}vald=-1;A.rita()}else vald=-1}
 ritaVaska()}

function bygg(){
 const st=document.createElement('style');st.textContent=`
.fsk{width:38px;height:24px;vertical-align:middle}#hotbar .fsk{width:44px;height:28px;margin-top:4px}
#hotbar button.vald{border-color:#d6ff36;background:#d6ff3633}
#talkList button span{text-align:left}#talkList button b{white-space:nowrap;margin-left:12px}#talkList button span small{color:#aac;font-weight:400}
#fiTips{position:fixed;left:50%;bottom:calc(6vh + 122px);transform:translateX(-50%);background:#0a1c2ec9;color:#fff;font:600 14px Arial;padding:6px 14px;border-radius:14px;z-index:6;white-space:nowrap;pointer-events:none}
#fiKraft{position:fixed;left:calc(50% + 70px);top:36vh;width:18px;height:150px;background:#0a1c2ecc;border:2px solid #ffffff55;border-radius:11px;overflow:hidden;z-index:6;pointer-events:none}
#fiKraft div{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(0deg,#4fc3ff,#d6ff36 70%,#ffb52e)}#fiKraft.full{border-color:#d6ff36;box-shadow:0 0 14px #d6ff36}
#fiNapp{position:fixed;left:50%;top:26vh;transform:translateX(-50%);font:italic 64px Race,Arial;color:#d6ff36;text-shadow:0 4px 0 #0b1d27,0 0 22px #000;z-index:7;pointer-events:none;animation:fin .25s infinite alternate}@keyframes fin{to{transform:translateX(-50%) scale(1.12)}}
#fiBar{position:fixed;left:calc(50% + 90px);top:calc(50% - 222px);z-index:8;pointer-events:none;filter:drop-shadow(0 8px 0 #0006)}#fiBar canvas{display:block;width:234px;height:444px;image-rendering:pixelated}
@media(max-height:640px){#fiBar{top:calc(50% - 148px)}#fiBar canvas{width:156px;height:296px}}
#fiKort{position:fixed;left:50%;top:18vh;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:3px;min-width:240px;padding:14px 24px;background:#0b1d27f2;border:2px solid #d6ff36;border-radius:16px;color:#fff;font:15px Arial;z-index:9;pointer-events:none}#fiKort .fsk{width:130px;height:82px}#fiKort b{font:italic 32px Race,Arial}#fiKort em{font:700 17px Arial}#fiKort small{color:#aac;margin-top:4px}
#vaska{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#04101877;z-index:31}
#vaska .vbox{width:min(94vw,430px);max-height:94vh;overflow:auto;background:#0b1d27f5;border:1px solid #ffffff2e;border-radius:16px;padding:14px 18px;color:#fff;font:14px Arial}
#vaska h3{display:flex;justify-content:space-between;margin:0 0 8px;font:italic 28px Race,Arial;color:#d6ff36}#vaska h3 button{border:0;background:none;color:#fff;font:20px Arial;cursor:pointer}#vaska h4{margin:12px 0 6px;font:600 13px Arial;color:#aac}
#vaska .vrut{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#vaska .vrut button{position:relative;aspect-ratio:1;padding:0;background:#ffffff0c;border:1px solid #ffffff22;border-radius:8px;color:#fff;cursor:pointer;overflow:hidden}
#vaska .vrut button.full{background:#1a2e3c}#vaska .vrut button:hover{border-color:#d6ff36}#vaska .vrut button.vald{border:2px solid #d6ff36;background:#d6ff3633}
#vaska .vrut i{display:block;font:normal 24px/34px Arial}#vaska .vrut .fsk{width:42px;height:27px}#vaska .vrut span{display:block;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 2px}#vaska .vrut b{position:absolute;right:5px;top:2px;font:15px Race,Arial;color:#d6ff36}#vaska .vrut kbd{position:absolute;left:4px;top:2px;font:11px Arial;opacity:.6}
#vaska .vinfo{min-height:74px;margin-top:12px;padding:9px 11px;background:#ffffff10;border-radius:10px}#vaska .vinfo b{display:block;font-size:16px}#vaska .vinfo span{color:#cde}#vaska .vinfo p{display:flex;gap:7px;margin:8px 0 0}#vaska .vinfo p button{padding:6px 14px;border:0;border-radius:8px;background:#d6ff36;color:#0b1d27;font:700 13px Arial;cursor:pointer}#vaska .vinfo p button[data-sl]{background:#ffffff26;color:#fff}
#vaska .vfisk{margin-top:10px;color:#cde}#vaska .vfisk div{height:7px;margin:5px 0;background:#ffffff1f;border-radius:4px}#vaska .vfisk div i{display:block;height:100%;background:#4fc3ff;border-radius:4px}
@media(max-width:740px){#fiBar{left:auto;right:14px}#fiTips{white-space:normal;width:80vw;text-align:center}}
#fiTips[hidden],#fiKraft[hidden],#fiNapp[hidden],#fiBar[hidden],#fiKort[hidden],#vaska[hidden]{display:none}`

 st.textContent+=PEDIACSS;document.head.append(st)
 const el=(id,h='')=>{const d=document.createElement('div');d.id=id;d.hidden=true;d.innerHTML=h;document.body.append(d);return d}
 ui={tips:el('fiTips'),kraft:el('fiKraft','<div></div>'),napp:el('fiNapp','NAPP!'),bar:el('fiBar'),spel:spelbild(),kort:el('fiKort'),vaska:el('vaska')}
 ui.bar.append(ui.spel.el)
 ui.vaska.onclick=klickVaska;for(const e of ['pointerdown','mousedown','wheel'])ui.vaska.addEventListener(e,q=>q.stopPropagation())
}
export const FISKE=globalThis.KVFISKE={get lv(){return F.lv},   // William 0.238
 init(a){A=a;P=a.P
  if(tom){a.hotbar.forEach((s,i)=>{if(s&&/^(fisk_|spo\d|bete\d)/.test(s.id))a.hotbar[i]=null});spara();a.rita()}   // William 0.180: alla börjar om med fisket
  addEventListener('pointerdown',e=>{if(spo&&e.button===0&&(e.target.id==='view'||e.target===document.body||document.pointerLockElement))ned=true},true)
  for(const n of ['pointerup','pointercancel','blur'])addEventListener(n,()=>ned=false,true)},
 harSpo:()=>[1,2,3].some(i=>har(SPON[i].id)),lana(){if(!spo)valjSpo(1)},   // Filip 0.176
 tick,egen,annan,byggSpo,net,tvatta,vaska,ritaVaska,lind,nara,
 hand:()=>spo>0&&!globalThis.KVselfie?.(),   // Kevin 0.195: spöet är i handen, så telefonen visas inte där (utom vid selfie och FaceTime)
 klick:()=>spo>0,                                    // musklicket hör till spöet, inte till ett slag
 las:()=>lage==='kamp'||lage==='napp'||lage==='kraft',  // står still medan man kastar och drar upp fisken
 vald:id=>!!spo&&SPON[spo].id===id||!!F.bete&&BETEN[F.bete].id===id,
 get F(){return F},pedia:l=>{if(!ui)bygg();ritaPedia(l,PEDIA)},_:{napp,ge:id=>A.ge(id),valjSpo,dra2:(x,z)=>{flote={x,z};return dra()},get lage(){return lage},get kamp(){return kamp},get flote(){return flote},set vanta(v){vanta=v},spara}}
