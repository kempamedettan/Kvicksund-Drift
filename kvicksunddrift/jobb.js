// Andersson 1.39: jobbsystemet. Alla jobb i spelet ligger här: lastbilsjobbet (Olles åkeri), paketbudet på ICA
// och taxin (taxistationen). William 0.169: taxi och lastbil har tre nivåer var, se KVTJANST i tjanstebilar.js. Appen Jobb i telefonen (world.js) ritas med KVJOBB.draw.
//
// Så lägger man till ett jobb: en rad i EKONOMI (lönen), en rad i JOBBEN (det som syns i appen) och jobbets steg i
// label/use/ui. Man har ett uppdrag i taget: U. U.mal är dit GPS:en och ljuspelaren pekar.
import * as T from './three.js'
import {POLIS} from './polis.js'
import {WATZ,SKAP} from './perwatz.js'
import {CORAL} from './missions.js'   // Oskar 0.192: Hampus Nemi
import './tjanstebilar.js'
import {TAXISC} from './taxi.js'   // William 0.169: taxiuppdragen (tom tills de trettio nya är skrivna)
import {AKERI,TAXI} from './tjansteplatser.js'
import {SAMTAL} from './samtal.js'   // William 0.238
import {HANDELSE} from './taxihandelse.js'   // William 0.181
import {VAGN,kanKoppla} from './taxislap.js'   // William 0.275

// ---------------------------------------------------------------- ekonomin
// Lönen för alla jobb räknas på samma ställe: bas + kr per km väg, avrundat till hela femmor (minst min).
// xp: XP per krona.
export const EKONOMI={
 lastbil:{bas:40,km:45,min:60,xp:9},   // William 0.169: per km enkel väg, man ska ju tillbaka också
 paket:{bas:20,km:22,min:25,xp:8},
 taxi:{bas:25,km:32,min:35,xp:8},
 watz:{bas:30,km:45,min:50,xp:8},   // Andersson 1.41: per km enkel väg, man åker ju både dit och tillbaka
 polis:{min:12}}   // Andersson 1.41: kr per minut, hela tiden. Ungefär hälften av vad taxin ger när man kör hela tiden.
const femma=n=>Math.round(n/5)*5
export const lon=(typ,m)=>{const e=EKONOMI[typ];return Math.max(e.min,femma(e.bas+e.km*m/1000))}
export const jobbXP=(typ,kr)=>Math.max(50,Math.round(kr*EKONOMI[typ].xp/50)*50)

// ---------------------------------------------------------------- platserna
// William 0.169: lastbilens femton mål: [id, namn, x, z]. Man får inte samma igen förrän alla är klara, sedan slumpas de.
const LASTBIL=[['grillen','Kvicksundsgrillen',-261,-1034],['ekeby','Stora Ekeby',-1570,-5695],['husvagnar','Tumbo Husvagnar',2768,4596],['tegelviken','Tegelvikens skola',929,193],
 ['golf','golfbanan',1601,638],['watz','Per Watz gård',1505,1712],['kyrkan','Tumbo kyrka',1114,2602],['mobler','Tumbo Möbler',1173,3401],['anstalten','Hällbyanstalten',1724,4106],
 ['grondal','timmerupplaget i Gröndal',2905,4201],['broby','Broby',-3845,4298],['ramsjo','Ramsjö gård',143,-1955],['ytterbron','Ytterbron',-250,-1324],['okq8','OKQ8',-212,-1362],['sedenborgs','Sedenborgs',-791,-1564]],NARA=40
const ICA_DORR=[58.3,-144.1]
// Oskar 0.173: tältet hämtas utanför Isaks hus och lämnas på Stensjöpärlan.
const TALT={fran:{name:'Isaks hus',x:-1193,z:-1375},till:'Stensjöpärlan'}
// Paketen och taxin använder startplatserna (starts i game.js) och grabbarnas hus (FRIENDS i platser.js): [namn i spelet, namn i jobbet].
const PAKET=[['Grillen · Pizzerian','Kvicksunds pizzeria'],['Anderssons hus'],['Tims hus'],['Williams hus'],['Willes hus'],['Olles lägenhet'],['Kevins hus'],['Markus hus'],['Båt-Sam verkstad'],['Gym 1337']]
// Leveranser i Tumbo och Gröndal: [namn, x, z] där man lämnar paketet, vid vägen eller infarten (Tumbo kyrka tas från starts)
const TUMBO=[['Tumbo Möbler',1173,3401],['Släpcenter',1196,3284.3],['Tumbo Husvagnar',2768,4596],['Tumbo kyrka'],['Oskars hus',1151,2889],['Watts gård',1505,1712],
 ['Anstalten Hällby',1724,4106],['Gröndal Ring',2989,4205],['Timmerupplaget',2905,4201],['Ställplatserna i Gröndal',2830,4470],['Speedwaybanan',3183,3826]]
// ---------------------------------------------------------------- läget
let A=null,P=null,U=null,vag=null
// vag: "Visa vägen" i appen, bara en GPS-linje till platsen där jobbet börjar
const gps={rutt:null,t:0,kvar:0,hela:0,mal:null}
const stat={kr:0,lastbil:0,paket:0,talt:0,taxi:0,polis:0,watz:0,hampus:0,folk:0}
const avst=(x,z)=>Math.hypot(P.x-x,P.z-z)
const mal=()=>U?U.mal:vag
const plats=([n,visa])=>{const s=A.starts().find(q=>q[0]===n);return s&&{name:visa||n,x:s[1],z:s[2]}}
const tumbo=q=>q.length>2?{name:q[0],x:q[1],z:q[2]}:plats(q)
const vagLangd=(x0,z0,x,z)=>A.nav.path(x0,z0,x,z)?.len??Math.hypot(x-x0,z-z0)*1.3
const blanda=l=>{const a=l.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function nyttMal(m){gps.t=0;gps.hela=0;gps.rutt=null;if(U)U.mal=m;else vag=m}
globalThis.KVleveranser=()=>stat.lastbil
globalThis.KVtaxiresor=()=>stat.taxi   // William 0.238
function klart(typ,kr,xp,text){
 stat.kr+=kr;stat[typ]++;try{localStorage.setItem('kvd.jobb',JSON.stringify(stat))}catch{}
 if(stat.lastbil>=10)globalThis.KVach?.('icalast')   // Kevin 1.40: tio leveranser med lastbilen låser upp ICA-lacken
 A.pengar(kr);A.xp(xp);A.notify(text+' +'+kr+' kr · +'+xp+' XP',4)
}
function sluta(text){SAMTAL.stopp();egenHem(U);const pol=U?.typ==='polis',bil=U?.typ==='lastbil'||U?.typ==='taxi'?U.bil:null;U=null;if(pol)POLIS.av();if(bil!=null){lamnad=bil;if(slap()?.id>=0&&slap().olle)slap().home()}nyttMal(null);if(text)A.notify(text,3)}

// J eller knappen i rutan till höger: avbryt jobbet. Man trycker två gånger, så att det inte händer av misstag.
let saker=0
const fragar=()=>performance.now()<saker
function avbryt(){
 if(!U&&!vag)return false
 if(!U){nyttMal(null);A.notify('GPS:en är avstängd');return true}
 if(U.typ==='polis'&&!POLIS.kanSluta())return true
 if(!fragar()){saker=performance.now()+4000;A.notify('Tryck J igen för att avbryta jobbet',3);return true}
 saker=0;sluta('Jobbet avbrutet');return true
}

// ---------------------------------------------------------------- tjänstebilarna (William 0.169)
// Bilen man får till ett uppdrag är lånad: när uppdraget är slut försvinner den så fort man har klivit ur.
const TJ=globalThis.KVTJANST
let lamnad=null
// William 0.228: är man på stationen eller åkeriet när uppdraget tar slut (klart eller avbrutet) står ens egen bil redo där
const hemma=q=>q?.typ==='taxi'?avst(TAXI.x,TAXI.z)<60:q?.typ==='lastbil'&&avst(AKERI.x,AKERI.z)<75
function egenHem(q){if(q&&!q.egen&&hemma(q)&&A.egen(...(q.typ==='taxi'?TAXI:AKERI).egen)){q.egen=true;A.notify('Din egen bil står redo',3)}}
const iBil=()=>!P.park&&!P.small&&!P.craft&&!P.golf&&!P.passenger&&!P.bus&&!P.jet&&!P.doorSeq
const iMin=()=>U?.bil!=null&&iBil()&&!!P.loan&&!P.loan.ride&&P.loan.id===U.bil   // sitter jag i uppdragets bil?
const still=()=>Math.hypot(P.vx,P.vz)<1.1&&!P.airTime
function lamnadTick(){if(lamnad!=null&&!(P.loan?.id===lamnad&&!P.park)&&!P.doorSeq&&!P.bail&&!P.rag){A.bort(lamnad);lamnad=null}}
const uppat=(x,z,r)=>(globalThis.KVstillbilar?.(x,z,r)||[]).length>0||Math.hypot(P.x-x,P.z-z)<2&&!P.park
function stallUt(id,platser){const p=platser.find(([x,z])=>!uppat(x,z,4))||platser[0];if(lamnad!=null)A.bort(lamnad);lamnad=null;A.stall(id,...p);return p}
// menyn: nivå 1 går att välja, de andra syns som låsta tills man har kommit dit
function valjBil(typ,titel,go){
 const n=TJ.klart[typ].length,niva=TJ.niva(typ),alla=typ==='taxi'?30:LASTBIL.length
 A.val(titel,(typ==='taxi'?'Välj taxi':'Välj lastbil')+' · nivå '+niva+' · '+Math.min(n,alla)+' av '+alla+' uppdrag klara',
  TJ[typ].map((id,i)=>({t:(i<niva?'':'🔒 ')+'Nivå '+(i+1)+' · '+TJ.spec[id][0],h:i<niva?TJ.spec[id][3]+' km/h':'efter '+i*TJ.STEG[typ]+' uppdrag',go(){if(i>=niva){A.notify('Låst · klara '+i*TJ.STEG[typ]+' uppdrag först',3);return}A.stang();go(id)}})))
}
// ett uppdrag man inte har gjort, eller vilket som helst (men inte det senaste) när alla är klara
// William 0.181: lastbilsuppdragen körs i samma ordning för alla: det första man inte har kört, och när alla är klara börjar det om
// William 0.228: taxiuppdragen också, så att flera kan köra samma uppdrag samtidigt
const VARV={last:'kvd.varv',taxi:'kvd.tvarv'}
function slumpa(typ,l){const k=TJ.klart[typ],n=l.find(id=>!k.includes(id));if(n)return n;let v=0;try{v=+localStorage.getItem(VARV[typ])||0}catch{}return l[v%l.length]}
const varvet=(typ,l)=>{if(l.every(id=>TJ.klart[typ].includes(id)))try{localStorage.setItem(VARV[typ],(+localStorage.getItem(VARV[typ])||0)+1)}catch{}}
function framsteg(typ,id){
 const fore=TJ.niva(typ),forsta=!TJ.klart[typ].length;if(!TJ.lagg(typ,id))return
 const nu=TJ.niva(typ),bil=TJ.spec[TJ[typ][nu-1]][0]
 if(forsta||nu>fore){globalThis.KVP?.note?.(typ==='taxi'?'TAXI · nu':'OLLES ÅKERI · nu',(nu>fore?'Du är uppe i nivå '+nu+'! ':'')+bil+' är upplåst.');globalThis.KVGARAGE?.refresh?.()}
}

// ---------------------------------------------------------------- lastbilen (William 0.169): hämta släpet på åkeriet, kör dit, lämna det, åk hem igen
// U.steg: 'koppla', 'kor', 'hem'
const slap=()=>globalThis.KVSLAP
const rutaSlap=()=>slap()?.list.findIndex(q=>q.on&&q.home)
const lastbilPris=()=>LASTBIL.map(([,,x,z])=>lon('lastbil',vagLangd(AKERI.x,AKERI.z,x,z)))
function startaLastbil(bil){
 const id=slumpa('last',LASTBIL.map(l=>l[0])),[,name,x,z]=LASTBIL.find(l=>l[0]===id),i=Math.max(0,rutaSlap()),p=stallUt(bil,[AKERI.ute[i],...AKERI.ute])
 vag=null;U={typ:'lastbil',id,bil,steg:'koppla',kr:lon('lastbil',vagLangd(AKERI.x,AKERI.z,x,z)),dit:{name,x,z}};nyttMal({name:'släpet',x:p[0],z:p[1]})
 A.notify(TJ.spec[bil][0]+' står på gården. Kör ett släp till '+name+' · '+U.kr+' kr',5)
}
function kopplat(){if(U?.typ==='lastbil'&&U.steg==='koppla'){U.steg='kor';nyttMal(U.dit);A.notify('Kör släpet till '+U.dit.name,4)}}
function kopplaLoss(){
 const S=slap();S.drop()
 if(U?.typ==='lastbil'&&U.steg==='kor'){
  if(avst(U.dit.x,U.dit.z)<NARA){U.steg='hem';nyttMal({name:AKERI.namn,x:AKERI.x,z:AKERI.z});A.notify('Släpet är lämnat! Kör tillbaka till Olles åkeri med lastbilen',5);return}
  if(AKERI.pa(P.x,P.z)){S.home();U.steg='koppla';const p=AKERI.ute[Math.max(0,rutaSlap())];nyttMal({name:'släpet',x:p[0],z:p[1]});A.notify('Släpet är tillbaka på sin plats');return}
  A.notify('Släpet står kvar här. Koppla på det igen för att fortsätta',4);return}
 if(AKERI.pa(P.x,P.z)){S.home();A.notify('Släpet är tillbaka på Olles åkeri')}else A.notify('Släpet står kvar här')
}
globalThis.KVslapLost=t=>{const h=U?.typ==='lastbil'&&U.steg==='kor';if(h)sluta();A?.notify(t+(h?' · uppdraget avbrutet':''),3)}   // Kevin 1.16

// ---------------------------------------------------------------- paketbudet
const vidDisken=()=>!!P.park&&A.zon()==='paket'
function paketMeny(){
 const tva=l=>blanda(l.filter(Boolean)).slice(0,2),val=[...tva(PAKET.map(plats)),...tva(TUMBO.map(tumbo))].map(m=>({...m,kr:lon('paket',vagLangd(...ICA_DORR,m.x,m.z))})).sort((a,b)=>a.kr-b.kr)
 A.val('Ollkens Åkeri','"Fyra paket ska ut. Vilket tar du?"',val.map(m=>({t:'📦 '+m.name,h:m.kr+' kr',go(){
  A.stang();vag=null;U={typ:'paket',kr:m.kr};nyttMal({name:m.name,x:m.x,z:m.z});A.notify('Du fick paketet till '+m.name+' · följ GPS:en',3)}})))
}

// ---------------------------------------------------------------- taxin
// William 0.169: man startar på taxistationen och väljer taxi. Priset är fast. Det enda som gäller är tiden: hinner man inte
// fram förlorar man uppdraget. Uppdragen ligger i taxi.js. Är listan tom är tjänsten under konstruktion och man får bara provköra.
// U.steg: 'hamta' (kör till kunden), 'kor' (kunden är med). U.sc: uppdraget, U.folk: alla som åker, U.bil: taxin
const taxibil=()=>U?.typ==='taxi'&&iMin()
const dit=m=>{if(!Array.isArray(m)&&!m.namn)return {...m};const p=plats([Array.isArray(m)?m[0]:m.namn]);return {...p,name:Array.isArray(m)?(m[1]||p.name):m.name}}
const NAMN={'Grillen · Pizzerian':'Kvicksundsgrillen','Tegelviken':'Tegelvikens skola','Kvicksund Golf':'golfbanan'}
const till=m=>{const p=dit(m);p.name=NAMN[p.name]||p.name;return p}
function stallKund(x,z,exakt){   // var kunden står: bredvid vägen, på en punkt där man kan gå
 if(exakt)return [x,z]
 const r=A.nearest(x,z);if(!r)return [x,z]
 for(const d of [1.4,2.4,3.6])for(const k of [1,-1]){const o=(r.s.w/2+d)*k,u=r.x-Math.sin(r.a)*o,v=r.z+Math.cos(r.a)*o;if(A.gar(u,v))return [u,v]}
 return [r.x-Math.sin(r.a)*(r.s.w/2),r.z+Math.cos(r.a)*(r.s.w/2)]
}
const langd=(s,f=till(s.fran))=>{const t=till(s.till);return vagLangd(f.x,f.z,t.x,t.z)}
function starta(s,bil){
 const f=till(s.fran),[x,z]=stallKund(f.x,f.z,s.exakt),namn=s.namn||s.folk[0][0],m=langd(s,{x,z})+(s.stopp?1500:0)
 vag=null;U={typ:'taxi',steg:'hamta',nr:TAXISC.findIndex(q=>q.id===s.id),kr:s.kr??lon('taxi',m),bil,sc:s,folk:s.folk,tid:0,max:Math.round((m/20.5+22)*(s.tid||1)),prat:0,pratT:9,kund:{id:s.id,namn,x,z,till:till(s.till)},si:-1,klarStopp,malet:nyttMal,kopplad:0}
 nyttMal({name:namn+' · '+f.name,x,z})
}
// William 0.238: man sätter sig i taxin (steg 'vantar'), efter 5-10 sekunder ringer kunden (samtal.js) och sedan börjar uppdraget
// William 0.260: efter ett uppdrag (efter) ringer nästa kund inom 10-30 sekunder, var man än är. Vill man sluta lämnar man taxin vid stationen
const VANTA=[10,30]
function nastaTaxi(bil,efter){const h=U?.h?.fas==='fest'?U.h:null;vag=null;U={h,typ:'taxi',steg:'vantar',bil,t:efter?VANTA[0]+Math.random()*(VANTA[1]-VANTA[0])+(h?.slut?h.hela/1000:0):5+Math.random()*5,ny:!efter,efter,satt:!!efter};nyttMal(null)}
function vantar(dt){
 if(U?.typ!=='taxi'||U.steg!=='vantar')return
 const i=taxibil();SAMTAL.tick(dt,i&&!A.home())
 if(!i||SAMTAL.pagar||U.steg!=='vantar')return
 if(U.ny){U.ny=false;A.notify('Du är ledig, jobb kommer inom kort',4)}
 if((U.t-=dt)>0)return
 const id=slumpa('taxi',TAXISC.map(q=>q.id)),s=TAXISC.find(q=>q.id===id),bil=U.bil
 const kor=()=>{if(U?.steg!=='vantar')return;starta(s,bil);A.notify(s.titel+' · hämta vid '+till(s.fran).name+' · '+U.kr+' kr',5)}
 if(!s.ring)return kor()
 SAMTAL.borja(s.ringer||s.namn||s.folk[0][0],s.ring,sag,kor)}
// William 0.228: platserna på vägen (stopp i taxi.js): kör dit, någon kliver ur och gör något, och så vidare
const stoppet=()=>{const s=U?.sc?.stopp?.[U.si];return s&&(s.typ==='skap'?{name:'den här platsen',x:SKAP[s.i][1],z:SKAP[s.i][2]}:{name:s.namn||'den här platsen',x:s.x,z:s.z})}
const mackenBorta=()=>U.sc.stopp?.[U.si]?.scen==='macken'&&!!globalThis.KVMACK?.brinner   // William 0.275: någon annan hann före
function klarStopp(typ){const fore=U.sc.stopp[U.si];U.si++;const m=stoppet();if(m){sag('Kör, kör, kör!');nyttMal(m);setTimeout(()=>U?.steg==='kor'&&sag('Kör till den här platsen.'),5000);return}
 if(fore.scen){sag(fore.efter);U.prat=0;U.pratT=fore.tyst||9;U.pa=U.sc.hem;nyttMal(U.kund.till);return}   // William 0.274
 sag(typ==='nod'?'Kör! Skynda dig! Snart smäller det!':'Kör, kör, kör!');U.prat=0;U.pratT=24;U.pa=U.sc.hem;nyttMal(U.kund.till)}
// hemligt mål: man ser bara en punkt 200 m fram längs vägen, och den man kör säger när man ska svänga
const LANGRE=['Kör lite längre fram.','Fortsätt rakt fram.','Lite till. Snart framme.','Inte så fort, vi ska inte synas.']
let visT=0,langT=8,sagdSvang=null
function visaVag(dt){
 const m=U.kund.till;langT-=dt;visT-=dt;if(visT>0)return;visT=1.5
 const r=A.nav.path(P.x,P.z,m.x,m.z);if(!r)return
 const l=[[P.x,P.z],...r.pts],vis=[l[0]];let s=0,sista=l[0],sv=null
 for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<.01)continue
  if(!sv&&s>18&&s<95&&i<l.length-1){const k=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]),fore=l[Math.max(0,i-2)],efter=l[Math.min(l.length-1,i+1)],v=k(a,b)-k(fore,a),w=k(b,efter)-k(fore,a),n=x=>Math.atan2(Math.sin(x),Math.cos(x)),q=Math.abs(n(v))>Math.abs(n(w))?n(v):n(w);if(Math.abs(q)>.85)sv={x:a[0],z:a[1],h:q>0}}
  if(s+d>=200){const t=(200-s)/d;sista=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];vis.push(sista);s=200;break}
  s+=d;sista=b;vis.push(b)}
 const framme=s<200;U.nara=framme;U.mal=framme?{...m,name:'dit Andersson pekar'}:{name:'dit Andersson pekar',x:sista[0],z:sista[1]};if(framme)vis.push([m.x,m.z]);gps.rutt=vis;gps.kvar=s;gps.hela=Math.max(gps.hela,200);gps.t=99
 if(sv&&!(sagdSvang&&Math.hypot(sagdSvang.x-sv.x,sagdSvang.z-sv.z)<40)){sagdSvang=sv;langT=12;sag((sv.h?'Höger':'Vänster')+' här framme i nästa sväng.')}
 else if(langT<=0&&!framme&&Math.hypot(P.vx,P.vz)>2){langT=15+Math.random()*8;sag(LANGRE[Math.random()*LANGRE.length|0])}
}
function startaTaxi(bil){
 stallUt(bil,TAXI.ute);A.notify(TJ.spec[bil][0]+' står utanför. Sätt dig i den (F)',4)
 if(TAXISC.length)return nastaTaxi(bil)
 provtur=bil;A.notify('Taxitjänsten är under konstruktion. Provkör gärna '+TJ.spec[bil][0]+' så länge!',6)
}
// det folk säger på vägen är en pratbubbla över bilen
const mun=new T.Object3D(),pratare={g:mun,prat:2.5}
function sag(t){if(!t)return;mun.position.set(P.x,Math.max(A.hojd(P.x,P.z),P.alt??-99),P.z);globalThis.KVspeak?.(pratare,t,3800);globalThis.KVM?.x?.send('*','taxisag',t)}
// William 0.181: de andra hör också vad folket i taxin säger
let lyss=false
const munnar=new Map()
function lyssna(){if(lyss||!globalThis.KVM?.x?.on)return;lyss=true;KVM.x.on(d=>{if(d.k!=='taxisag')return;const o=(KVM.spelare||[]).find(q=>q.id===d.from);if(!o||avst(o.x,o.z)>120)return
  let m=munnar.get(d.from);if(!m)munnar.set(d.from,m={g:new T.Object3D(),prat:2.5});m.g.position.set(o.x,o.y,o.z);m.till=performance.now()+3800;globalThis.KVspeak?.(m,d.text.slice(0,90),3800)})}
function munnarna(){lyssna();if(!munnar.size)return;const n=performance.now(),l=KVM.spelare||[];for(const [id,m] of munnar){const o=l.find(q=>q.id===id);if(!o||n>m.till)munnar.delete(id);else m.g.position.set(o.x,o.y,o.z)}}
let provtur=null,varSatt=false
function taxiTick(dt){
 // provturen: taxin får vara ute tills man kliver ur den en bit bort från stationen
 if(provtur!=null){const i=P.loan?.id===provtur&&!P.park;if(i)varSatt=true;else if(varSatt&&!P.doorSeq){lamnad=provtur;provtur=null;varSatt=false}}
 if(U?.typ!=='taxi'||U.steg!=='kor')return
 mun.position.set(P.x,Math.max(A.hojd(P.x,P.z),P.alt??-99),P.z)
 if(!HANDELSE.tick(U,P,dt,taxibil(),still(),sag))U.tid+=dt   // klockan går även om man kliver ur, men inte medan någon spyr (William 0.181)
 if(U.tid>U.max){const {sc}=U;sag('Nu är det för sent. Släpp av oss här.');A.notify('Tiden gick ut · uppdraget är förlorat',4);if(sc.prov)sluta();else{nastaTaxi(U.bil,true);A.notify('Tiden gick ut · du är ledig, nytt jobb kommer inom kort',5)}return}
 if(U.sc.visar&&taxibil())visaVag(dt)
 const pa=U.pa||U.sc.pa||[]
 U.pratT-=dt;if(U.pratT<=0&&!HANDELSE.rubrik(U)&&U.prat<pa.length&&avst(U.mal.x,U.mal.z)>40&&taxibil()){U.pratT=11+Math.random()*7;sag(pa[U.prat++])}
}
const klocka=t=>{t=Math.max(0,Math.ceil(t));return (t/60|0)+':'+String(t%60).padStart(2,'0')}

// ---------------------------------------------------------------- knappen (E)
function label(){
 if(!A||A.home()||P.doorSeq||P.talk)return ''
 {const l=POLIS.label()||WATZ.label();if(l)return l}   // Andersson 1.41
 if(vidDisken()&&!U)return 'Jobba som paketbud'
 if(!U&&(iBil()||P.park)&&still()&&avst(TALT.fran.x,TALT.fran.z)<(P.park?5:10))return 'Hämta tältet'
 if(U?.typ==='talt'&&(iBil()||P.park)&&still()&&avst(U.mal.x,U.mal.z)<14)return 'Lämna tältet'
 if(!U&&(iBil()||P.park)&&still()){
  if(avst(...TAXI.start)<(P.park?4:9))return 'Starta taxiuppdrag'
  if(avst(...AKERI.start)<(P.park?4.5:9))return 'Starta lastbilsuppdrag'}
 if(U?.typ==='lastbil'&&U.steg==='hem'&&iMin()&&still()&&AKERI.pa(P.x,P.z))return 'Lämna lastbilen'
 if(U?.typ==='paket'&&P.park&&avst(U.mal.x,U.mal.z)<14)return 'Lämna paketet'
 if(U?.typ==='taxi'&&taxibil()&&still()){
  if(U.kopplad===1)return kanKoppla(P)?'Koppla på vagnen':''   // William 0.275
  if(U.steg==='hamta'&&avst(U.mal.x,U.mal.z)<13)return 'Släpp in '+U.kund.namn

  if(U.steg==='kor'&&(HANDELSE.upptagen(U)||HANDELSE.sparr(U)))return ''
  if(U.steg==='kor'&&mackenBorta())return ''   // William 0.275
  if(U.steg==='kor'&&stoppet())return avst(U.mal.x,U.mal.z)<20?'Släpp ut '+U.kund.namn:''
  if(U.steg==='kor'&&!HANDELSE.ute(U)&&avst(U.kund.till.x,U.kund.till.z)<24)return 'Släpp av '+U.kund.namn
 }
 return ''
}
function use(l){
 if(!l||l!==label())return false
 if(POLIS.use(l)||WATZ.use(l))return true
 if(l==='Jobba som paketbud')paketMeny()
 else if(l==='Hämta tältet'){const m=plats([TALT.till]);vag=null;U={typ:'talt',kr:lon('paket',vagLangd(TALT.fran.x,TALT.fran.z,m.x,m.z))};nyttMal(m);A.notify('Du har tältet · kör det till '+m.name+' · '+U.kr+' kr',4)}
 else if(l==='Lämna tältet'){const {kr,mal:{name}}=U;sluta();klart('talt',kr,jobbXP('paket',kr),'Tältet är lämnat · '+name+'.')}
 else if(l==='Starta taxiuppdrag')valjBil('taxi',TAXI.namn,startaTaxi)
 else if(l==='Starta lastbilsuppdrag')valjBil('last',AKERI.namn,startaLastbil)
 else if(l==='Lämna lastbilen'){const {kr,id,bil,dit}=U;sluta();lamnad=null;A.bort(bil);klart('lastbil',kr,jobbXP('lastbil',kr),dit.name+' är levererat och lastbilen är lämnad.');varvet('last',LASTBIL.map(l=>l[0]));framsteg('last',id)}
 else if(l==='Koppla på vagnen'){U.kopplad=2;nyttMal({name:U.kund.namn,x:U.kund.x,z:U.kund.z});A.notify('Vagnen är kopplad · hämta grabbarna',3)}
 else if(l.startsWith('Släpp in ')&&U.sc.vagn&&!U.kopplad){U.kopplad=1;nyttMal({name:'vagnen',x:VAGN[0],z:VAGN[1]});sag('Nej, hallå! Vi får inte plats i en bil!');setTimeout(()=>U?.kopplad===1&&sag('Ta vagnen där borta! Den står bara där!'),4200);A.notify('Backa till vagnen på skolgården och koppla på den (E)',5)}
 else if(l.startsWith('Släpp in ')){const s=U.sc;U.steg='kor';U.tid=0;U.si=s.stopp?0:-1;nyttMal(stoppet()||U.kund.till);HANDELSE.borja(U,U.kund.x,U.kund.z);visT=0;langT=10;sagdSvang=null
  if(s.trangt||s.vagn){HANDELSE.lasta(U,P);A.notify('Alla ska med …',3);return true}
  sag(s.hej);A.notify((U.folk.length>1?U.folk.length+' personer':U.kund.namn)+' hoppade in · '+(s.visar?U.kund.namn+' visar vägen, framme inom ':'kör till '+U.mal.name+' på ')+klocka(U.max),4)}
 else if(l==='Lämna paketet'){const {kr,mal:{name}}=U;sluta();klart('paket',kr,jobbXP('paket',kr),'Paketet är lämnat · '+name+'.')}

 else if(l.startsWith('Släpp ut ')){sag(U.sc.stopp[U.si].sag||(U.si<2?'Släpp mig här.':'Släpp mig här. Låt motorn vara i gång.'));HANDELSE.jobba(U,P)}
 else if(l.startsWith('Släpp av ')){const {kr,sc,tid,max}=U;sag(sc.tack);if(sc.fest||sc.slut)HANDELSE.festa(U,P);else U.h=null;if(sc.prov&&!sc.fest&&!sc.slut)sluta();else if(!sc.prov){varvet('taxi',TAXISC.map(q=>q.id));framsteg('taxi',sc.id)}
  klart('taxi',kr,jobbXP('taxi',kr),sc.titel+' klar med '+klocka(max-tid)+' till godo.');if(U){nastaTaxi(U.bil,true);if(sc.direkt)U.t=4;else setTimeout(()=>U?.steg==='vantar'&&A.notify('Du är ledig, jobb kommer inom kort',4),4200)}}
 return true
}

// ---------------------------------------------------------------- rutan till höger, GPS:en och figuren
const meter=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km'
function rubrik(){
 if(U.typ==='hampus')return CORAL.rubrik(U)
 if(U.typ==='folk')return globalThis.KVFOLK.rubrik(U,gps.kvar)   // William 0.255
 if(U.typ==='polis')return U.mal?['Kör till '+U.mal.name,(avst(U.mal.x,U.mal.z)<28?'Framme! Stanna och lämna (E)':meter(gps.kvar)+' kvar · följ GPS:en')+' · '+POLIS.fangar+' i bilen']:['Carlsburgs högra hand',EKONOMI.polis.min+' kr i minuten · tjänat '+POLIS.tjanat+' kr']
 if(U.typ==='watz'&&WATZ.andel!==null)return ['Klipper elskåpet','Stå stilla · '+Math.round(WATZ.andel*100)+' %']
 if(U.steg==='vantar')return !taxibil()?['Taxi · ledig','Sätt dig i '+TJ.spec[U.bil][0]+' (F)']:SAMTAL.pagar?['Taxi · telefonen ringer','Någon behöver skjuts']:['Du är ledig','Jobb kommer inom kort']
 const n=U.mal.name,d=avst(U.mal.x,U.mal.z),k=meter(gps.kvar)+' kvar · följ GPS:en'
 if(U.typ==='talt')return ['Lämna tältet på '+n,(d<14?'Framme! Stanna och lämna (E)':k)+' · '+U.kr+' kr']
 if(U.typ==='lastbil'){
  if(!iMin())return ['Olles åkeri · '+U.dit.name,'Sätt dig i '+TJ.spec[U.bil][0]+' (F)']
  if(U.steg==='koppla')return ['Backa till ett släp och koppla på (E)','Sedan till '+U.dit.name+' · '+U.kr+' kr']
  if(U.steg==='kor')return slap()?.hooked?['Kör släpet till '+n,(d<NARA?'Framme! Koppla loss släpet (E)':k)+' · '+U.kr+' kr']:['Koppla på släpet igen (E)','Det ska till '+n]
  return ['Kör lastbilen till '+n,(AKERI.pa(P.x,P.z)?'Framme! Stanna och lämna lastbilen (E)':k)+' · '+U.kr+' kr']}
 if(U.typ==='watz')return U.steg==='klipp'?['Klipp '+n,(d<14?'Framme! '+(P.park?'Klipp elskåpet (E)':'Kliv ur och klipp elskåpet'):k)+' · '+U.kr+' kr']:['Åk tillbaka till Per Watz',(d<14?'Framme! Ta betalt (E)':k)+' · '+U.kr+' kr']
 if(U.typ==='paket')return ['Lämna paketet: '+n,(d<14?'Framme! '+(P.park?'Lämna paketet (E)':'Kliv ur och lämna paketet'):k)+' · '+U.kr+' kr']
 const tid=U.steg==='kor'?'⏱ '+klocka(U.max-U.tid)+' · ':''
 if(!taxibil())return ['Taxi · '+U.sc.titel,tid+'Sätt dig i '+TJ.spec[U.bil][0]+' (F)']
 {const h=U.steg==='kor'&&HANDELSE.rubrik(U);if(h)return h}
 if(U.kopplad===1)return ['Backa till vagnen och koppla på (E)',d<14?'Kroken bak på taxin ska till vagnens stång':k]   // William 0.275
 if(U.steg==='kor'&&mackenBorta()&&d<150)return ['Macken är borta!',tid+'Vänta tills den är lagad']
 if(U.steg==='kor'&&stoppet())return ['Kör '+U.kund.namn+' till '+n,tid+(d<20?'Stanna och släpp ut '+U.kund.namn+' (E)':k)]
 if(U.steg==='kor'&&U.sc.visar)return [U.kund.namn+' visar vägen',tid+(avst(U.kund.till.x,U.kund.till.z)<24?'Stanna här (E)':'Följ '+U.kund.namn+'s anvisningar')]
 if(U.steg==='hamta')return [U.sc.titel+' · hämta '+U.kund.namn,d<13?'Framme! Stanna (E)':k]
 return ['Kör '+U.kund.namn+' till '+n,tid+(d<24?'Framme! Stanna (E)':meter(gps.kvar)+' kvar')+' · '+U.kr+' kr']
}
function ui(el,dt,hide){
 if(!A)return false
 const m=mal();globalThis.KVJOBMARK=m&&!(U?.typ==='taxi'&&HANDELSE.upptagen(U))&&!(U?.steg==='hamta'&&avst(m.x,m.z)<25)&&!((U?.typ==='watz'||U?.typ==='hampus')&&avst(m.x,m.z)<14)?{x:m.x,z:m.z}:null   // Kevin 1.11: ljuspelaren vid målet (ritas i world.js)
 vantar(dt)
 // klev man ur på stationen efter ett uppdrag är taxin lämnad
 if(U?.typ==='taxi'&&U.efter){if(iMin())U.satt=true;else if(U.satt&&P.park&&!P.doorSeq&&!P.rag&&!P.bail&&avst(TAXI.x,TAXI.z)<40)sluta('Taxin är lämnad. Tack för i dag!')}
 varlden(dt);taxiTick(dt);lamnadTick();if(U?.typ==='taxi'?U.efter:U?.typ==='lastbil'&&U.steg==='hem')egenHem(U)
 if(U?.typ==='lastbil'&&U.steg==='koppla'&&iMin()&&slap()?.hooked)kopplat()
 if(m){
  gps.t-=dt
  if(gps.t<=0){gps.t=3;const r=m.sjo?null:A.nav.path(P.x,P.z,m.x,m.z);gps.rutt=r?[[P.x,P.z],...r.pts,[m.x,m.z]]:null;gps.kvar=Math.max(r?r.len:0,avst(m.x,m.z));gps.hela||=gps.kvar}
  if(!U&&avst(m.x,m.z)<16){const t=vag?.framme||'Framme · här börjar jobbet';nyttMal(null);A.notify(t,3)}
 }
 const text=$=>document.getElementById($),stopp=text('missionStop');if(!U)saker=0
 if(stopp){stopp.hidden=!U&&!vag;stopp.className=fragar()?'saker':'';const s=!U?'J · Stäng av GPS':fragar()?'J · Säker? Tryck igen':'J · Avbryt jobbet';if(stopp.textContent!==s)stopp.textContent=s;stopp.onclick??=()=>{stopp.blur();avbryt()}}
 if(U||vag){
  el.hidden=hide;if(hide)return true
  const [a,b]=U?rubrik():[(vag.framme?'Till: ':'Till jobbet: ')+vag.name,meter(gps.kvar)+' kvar · följ GPS:en']
  el.classList.remove('done');text('missionText').textContent=a;text('missionInfo').textContent=b
  text('missionBar').style.width=(U?.typ==='hampus'&&CORAL.andel(U)!==null?CORAL.andel(U)*100:(U?.typ==='polis'||U?.typ==='hampus')&&!U.mal?0:WATZ.andel!==null?WATZ.andel*100:Math.max(0,Math.min(100,100-gps.kvar/Math.max(1,gps.hela)*100)))+'%'
  return true
 }
 return false
}
// William 0.162: vilka som åker (kläder och storlek), så att world.js kan sätta riktiga gubbar i bilen hos alla
globalThis.KVPASSOU=fro=>fro===495?globalThis.KVHAMPUSFOLK?.():TAXISC[fro/5|0]?.folk   // Oskar 0.192: 495 = Hampus
// William 0.181: whiteboarden på Olles åkeri
let tavla=null
function tavlan(){
 if(!AKERI.tavla||!globalThis.KVscene)return
 const nara=avst(AKERI.x,AKERI.z)<220;if(!nara){if(tavla)tavla.m.visible=false;return}
 if(!tavla){const c=document.createElement('canvas');c.width=1024;c.height=448;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(6.1,2.67),new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.25}));const [x,z,y,a]=AKERI.tavla;m.position.set(x,y,z);m.rotation.y=a;globalThis.KVscene.add(m);tavla={m,c,t,s:''}}
 tavla.m.visible=true
 const n=TJ.klart.last.length,N=LASTBIL.length,nu=U?.typ==='lastbil'?U.id:slumpa('last',LASTBIL.map(l=>l[0])),s=n+nu+(U?.typ==='lastbil'?U.steg:'');if(s===tavla.s)return;tavla.s=s
 const g=tavla.c.getContext('2d'),i=LASTBIL.findIndex(l=>l[0]===nu),skriv=(t,x,y,f,c='#1d2a3a',al='left')=>{g.font=f;g.fillStyle=c;g.textAlign=al;g.fillText(t,x,y)}
 g.fillStyle='#fbfcfb';g.fillRect(0,0,1024,448);g.fillStyle='#e9eef0';for(let k=0;k<5;k++)g.fillRect(40+k*190,30+k*37%90,130,5)
 const F='"Segoe Print","Comic Sans MS",cursive'
 skriv('KÖRSCHEMA',40,72,'700 46px '+F,'#235db0');g.strokeStyle='#235db0';g.lineWidth=5;g.beginPath();g.moveTo(40,90);g.quadraticCurveTo(200,82,345,92);g.stroke()
 skriv('Level '+TJ.niva('last')+' av 3',984,72,'700 46px '+F,'#c8372d','right')
 skriv(n>=N?'Alla '+N+' klara!':'Uppdrag '+(i+1)+' av '+N,40,168,'700 58px '+F);skriv((U?.typ==='lastbil'?'Pågår: ':'Nästa: ')+LASTBIL[i][1],40,232,'600 40px '+F,'#2f6b4a')
 for(let k=0;k<N;k++){const x=62+(k%15)*64,y=318,k1=TJ.klart.last.includes(LASTBIL[k][0]);g.strokeStyle=k===i&&n<N?'#c8372d':'#1d2a3a';g.lineWidth=k===i&&n<N?7:4;g.strokeRect(x-22,y-22,44,44);if(k1){g.strokeStyle='#2f9e55';g.lineWidth=8;g.beginPath();g.moveTo(x-15,y);g.lineTo(x-3,y+13);g.lineTo(x+20,y-20);g.stroke()}skriv(String(k+1),x,y+56,'600 24px '+F,'#5a6672','center')}
 skriv('Parkera snyggt. /Olle',984,428,'500 28px '+F,'#5a6672','right');tavla.t.needsUpdate=true}
const lage=()=>U?.typ==='taxi'?HANDELSE.lage(U,U.nr,taxibil()):0
function varlden(dt){
 tavlan();munnarna()
 const k=U?.typ==='taxi'?U.kund:null,med=k&&U.steg==='kor'&&!HANDELSE.ute(U)
 globalThis.KVTAXI=med&&taxibil()?k:null
 globalThis.KVPASS=med?{bil:U.bil,n:HANDELSE.antal(U),fro:Math.max(0,U.nr)*5,spy:U.h?.fas==='bil'?1:U.sc.trangt&&U.h?.klar?2:0}:U?.typ==='hampus'&&CORAL.ombordH(U)&&P.loan&&!P.loan.ride?{bil:P.loan.id,n:1,fro:495,spy:0}:null   // passagerarna i bilen (world.js)
 HANDELSE.rita(lage(),P,dt,A.home())
}

// ---------------------------------------------------------------- appen i telefonen
const JOBBEN=[
 {id:'paket',i:'📦',farg:'#c98a3a',n:'Paketbud',text:'Hämta paket vid disken inne på ICA och lämna dem i Kvicksund och Tumbo.',start:{name:'ICA Nära Bron',x:ICA_DORR[0],z:ICA_DORR[1]},
  lon:()=>spann([...PAKET.map(plats),...TUMBO.map(tumbo)].filter(Boolean).map(m=>lon('paket',Math.hypot(m.x-ICA_DORR[0],m.z-ICA_DORR[1])*1.3)))},
 {id:'talt',i:'⛺',farg:'#3f7d4e',n:'Tältleverans',text:'Hämta tältet utanför Isaks hus och lämna det på Stensjöpärlan.',start:{...TALT.fran},
  lon:()=>{const m=plats([TALT.till]);return lon('paket',vagLangd(TALT.fran.x,TALT.fran.z,m.x,m.z))+' kr'}},
 {id:'taxi',i:'🚕',farg:'#ffd21f',n:'Taxichaufför',text:'Åk till taxistationen och välj taxi. Fast pris, men du måste hinna fram i tid.',start:{name:TAXI.namn,x:TAXI.x,z:TAXI.z},
  lon:()=>'nivå '+TJ.niva('taxi')+' av 3'},
 {id:'lastbil',i:'🚚',farg:'#5b8def',n:'Lastbilschaufför',text:'Åk till Olles åkeri, hämta ett släp, lämna det där du blir tillsagd och kom tillbaka med lastbilen.',start:{name:AKERI.namn,x:AKERI.x,z:AKERI.z},
  lon:()=>'nivå '+TJ.niva('last')+' av 3 · '+Math.min(LASTBIL.length,TJ.klart.last.length)+' av '+LASTBIL.length+' · '+spann(lastbilPris())},
 // hemliga jobb: appen visar bara namnet, inte beskrivning, lön eller GPS
 {id:'polis',i:'👮',farg:'#1c47c4',n:'Carlsburgs högra hand',hemlig:true},
 {id:'watz',i:'✂️',farg:'#5a6b3a',n:'Hjälpa Per Watz',hemlig:true},
 {id:'hampus',i:'🎞️',farg:'#e2543a',n:'Hjälpa Hampus Nemi',hemlig:true}]
const spann=l=>Math.min(...l)+'–'+Math.max(...l)+' kr'
function draw(list){
 if(!A||!list)return
 const nu=U&&JOBBEN.find(j=>j.id===U.typ)
 list.innerHTML='<div class="mtop">Plånbok: <b>'+A.kr()+' kr</b> · Tjänat: <b>'+stat.kr+' kr</b></div>'+
  (nu?'<div class="mrow" style="background:#eaf6df"><div class="mico" style="background:'+nu.farg+'">'+nu.i+'</div><div class="minfo"><div class="n">Pågår: '+nu.n+'</div><div class="how">'+rubrik()[0]+'</div></div><button data-sluta style="background:#d93b30">Avsluta</button></div>':'')+
  JOBBEN.map(j=>'<div class="mrow"><div class="mico" style="background:'+j.farg+'">'+j.i+'</div><div class="minfo"><div class="n">'+j.n+'</div>'+(j.hemlig?'</div></div>':'<div class="how">'+j.text+'</div><div class="gives">'+j.lon()+' · '+(stat[j.id]?stat[j.id]+' klara':'nytt')+'</div></div><button data-vag="'+j.id+'"'+(U?' disabled':'')+'>GPS</button></div>')).join('')+
  '<div class="mfoot">Du kan ha ett jobb i taget</div>'
 const s=list.querySelector('[data-sluta]');if(s)s.onclick=()=>{if(U?.typ==='polis'&&!POLIS.kanSluta())return;sluta('Jobbet avslutat');draw(list)}
 for(const b of list.querySelectorAll('[data-vag]'))b.onclick=()=>{nyttMal({...JOBBEN.find(j=>j.id===b.dataset.vag).start});A.notify('GPS: '+vag.name,3);globalThis.KVP?.close?.()}
}
globalThis.KVJOBB={draw,lage,prov(s,bil=TJ.taxi[0]){stallUt(bil,TAXI.ute);starta({...s,prov:true},bil);return U},get U(){return U},lastbil:startaLastbil,mal:()=>LASTBIL.map(l=>[...l,lon('lastbil',vagLangd(AKERI.x,AKERI.z,l[2],l[3]))])}   // prov, lastbil och mal: för test

export const JOBB={
 init(a){A=a;P=a.P;HANDELSE.init(a);try{const s=JSON.parse(localStorage.getItem('kvd.jobb')||'{}');for(const k in stat)stat[k]=Math.max(0,Math.floor(+s[k]||0))}catch{}},
 gps(m){if(U)return false;nyttMal(m);return true},   // William 0.154
 label,use,ui,kopplat,kopplaLoss,avbryt,
 watz:{ledig:()=>!U,uppdrag:()=>U?.typ==='watz'?U:null,lon:(x0,z0,x,z)=>lon('watz',vagLangd(x0,z0,x,z)),starta({i,kr,mal}){vag=null;U={typ:'watz',steg:'klipp',i,kr};nyttMal(mal)},
  klippt(m){U.steg='hem';nyttMal(m)},betalt(){const {kr}=U;sluta();klart('watz',kr,jobbXP('watz',kr),'Per Watz: "Snyggt jobbat!"')}},   // Andersson 1.41
 folk:{ledig:()=>!U,uppdrag:()=>U?.typ==='folk'?U:null,starta(o){vag=null;U={typ:'folk',...o};nyttMal(o.mal)},mal:m=>nyttMal(m),klar(kr,text){sluta();klart('folk',kr,jobbXP('paket',kr),text)}},   // William 0.255
 hampus:{ledig:()=>!U,uppdrag:()=>U?.typ==='hampus'?U:null,starta(o){vag=null;U={typ:'hampus',...o};nyttMal(null)},mal(m){if(U?.typ==='hampus')nyttMal(m)},avsluta(){if(U?.typ==='hampus')sluta()},
  klar(kr,text){if(U?.typ==='hampus')sluta();if(kr)klart('hampus',kr,2500,text);else{stat.hampus++;try{localStorage.setItem('kvd.jobb',JSON.stringify(stat))}catch{};A.xp(1000);A.notify(text+' +1000 XP',5)}}},   // Oskar 0.192
 polis:{ledig:()=>!U,starta(){vag=null;U={typ:'polis',mal:null};stat.polis++;gps.rutt=null},mal(m){if(U?.typ==='polis'&&(U.mal?.name!==m?.name))nyttMal(m)},sluta,
  lon(kr){A.pengar(kr);stat.kr+=kr;try{localStorage.setItem('kvd.jobb',JSON.stringify(stat))}catch{}}},   // Andersson 1.41
 get mal(){return mal()},get rutt(){return mal()?gps.rutt:null},get aktiv(){return !!U},get uppdrag(){return U}}
