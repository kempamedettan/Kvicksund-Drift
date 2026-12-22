// Andersson 1.39: jobbsystemet. Alla jobb i spelet ligger här: lastbilsjobbet (från William och Kevin, flyttat hit
// från game.js), paketbudet på ICA och taxin bakom ICA. Appen Jobb i telefonen (world.js) ritas med KVJOBB.draw.
//
// Så lägger man till ett jobb: en rad i EKONOMI (lönen), en rad i JOBBEN (det som syns i appen) och jobbets steg i
// label/use/ui. Man har ett uppdrag i taget: U. U.mal är dit GPS:en och ljuspelaren pekar.
import * as T from './three.js'
import {POLIS} from './polis.js'
import {WATZ} from './perwatz.js'
import {TAXISC} from './taxi.js'   // William 0.153: de femton körningarna

// ---------------------------------------------------------------- ekonomin
// Lönen för alla jobb räknas på samma ställe: bas + kr per km väg, avrundat till hela femmor (minst min).
// xp: XP per krona. Lastbilen har kvar sina gamla priser (50 kr till Tegelviken, resten efter vägens längd).
export const EKONOMI={
 lastbil:{bas:50},
 paket:{bas:20,km:22,min:25,xp:8},
 taxi:{bas:25,km:32,min:35,xp:8},
 watz:{bas:30,km:45,min:50,xp:8},   // Andersson 1.41: per km enkel väg, man åker ju både dit och tillbaka
 polis:{min:12}}   // Andersson 1.41: kr per minut, hela tiden. Ungefär hälften av vad taxin ger när man kör hela tiden.
const femma=n=>Math.round(n/5)*5
export const lon=(typ,m)=>{const e=EKONOMI[typ];return Math.max(e.min,femma(e.bas+e.km*m/1000))}
export const jobbXP=(typ,kr)=>Math.max(50,Math.round(kr*EKONOMI[typ].xp/50)*50)

// ---------------------------------------------------------------- prisförhandlingen i taxin
// Kunden bjuder först. Man säger ja eller begär mer, och då avgör slumpen: ja, ett nytt bud eller "åk härifrån".
// Ju mer man begär och ju fler gånger man försöker, desto större risk att kunden tröttnar.
export const BEGAR=[['Lite mer',1.2],['Mycket mer',1.5],['Dubbelt',2]]
// Andersson 1.41: kundens humör. ja: läggs till chansen att kunden går med på priset, nej: gånger risken för "åk härifrån",
// del: hur ofta humöret kommer, syns: det spelaren ser i samtalet. vinglig är bara Tommen.
export const HUMOR={
 glad:{ja:.15,nej:.5,del:35,syns:'verkar vara på bra humör'},
 lugn:{ja:.06,nej:.8,del:30,syns:'verkar lugn'},
 stressad:{ja:.2,nej:1.2,del:20,syns:'har bråttom'},
 snal:{ja:-.15,nej:1.1,del:15,syns:'håller hårt i plånboken'},
 vinglig:{ja:.35,nej:.25,del:0,syns:'är lite vinglig'}}
export function nyttHumor(id,slump=Math.random){
 if(id==='tommen'&&slump()<.7)return 'vinglig'
 let r=slump()*100;for(const [k,h] of Object.entries(HUMOR)){r-=h.del;if(r<0)return k}
 return 'lugn'
}
export function forhandla(bud,pris,runda=0,humor='lugn',slump=Math.random){
 const h=HUMOR[humor],over=pris/bud-1,ja=Math.max(.04,.72-over*.75-runda*.08+h.ja),nej=Math.min(.9,1-ja,(.03+over*.45+runda*.12)*h.nej),r=slump()
 if(r<ja)return {svar:'ja',pris}
 if(r>1-nej)return {svar:'nej'}
 const nytt=Math.min(pris-5,Math.max(bud+5,femma(bud+(pris-bud)*(.25+.4*slump()))))
 return nytt>bud?{svar:'bud',pris:nytt}:{svar:'ja',pris}
}

// ---------------------------------------------------------------- platserna
// William 0.74, Kevin 1.11: lastbilens mål. Tre av dem väljs på måfå varje gång (det första är måttstocken för lönen).
const LASTBIL=[['Tegelvikens skola',929,193],['Watts gård',1505,1712],['Stora Ekeby',-1570,-5695],['Heidelberg Materials',479,208],['OKQ8',-212,-1362],
 ['Sedenborgs',-791,-1564],['Grillen',-261,-1034],['Tumbo kyrka',1114,2602],['Väsbyvägen',-152.3,499.13]],ICA_SLAP=[79.9,-102.1],NARA=40
const LASTBIL_XP=[500,900,1400]
const ICA_DORR=[58.3,-144.1]
// Paketen och taxin använder startplatserna (starts i game.js) och grabbarnas hus (FRIENDS i platser.js): [namn i spelet, namn i jobbet].
const PAKET=[['Grillen · Pizzerian','Kvicksunds pizzeria'],['Anderssons hus'],['Tims hus'],['Williams hus'],['Willes hus'],['Olles lägenhet'],['Kevins hus'],['Markus hus'],['Båt-Sam verkstad'],['Gym 1337']]
// Leveranser i Tumbo och Gröndal: [namn, x, z] där man lämnar paketet, vid vägen eller infarten (Tumbo kyrka tas från starts)
const TUMBO=[['Tumbo Möbler',1173,3401],['Släpcenter',1196,3284.3],['Tumbo Husvagnar',2768,4596],['Tumbo kyrka'],['OL:s hus',1151,2889],['Watts gård',1505,1712],
 ['Anstalten Hällby',1724,4106],['Gröndal Ring',2989,4205],['Timmerupplaget',2905,4201],['Ställplatserna i Gröndal',2830,4470],['Speedwaybanan',3183,3826]]
export const TAXISTOLPE=[91.3,-117.5]
// ---------------------------------------------------------------- läget
let A=null,P=null,U=null,vag=null,skylt=null,figur=null,snack=false,vink=false,vinkat=false,vila=0   // vink: Olle står och vinkar in taxin
// vag: "Visa vägen" i appen, bara en GPS-linje till platsen där jobbet börjar
const gps={rutt:null,t:0,kvar:0,hela:0,mal:null}
const stat={kr:0,lastbil:0,paket:0,taxi:0,polis:0,watz:0}
const avst=(x,z)=>Math.hypot(P.x-x,P.z-z)
const mal=()=>U?U.mal:vag
const plats=([n,visa])=>{const s=A.starts().find(q=>q[0]===n);return s&&{name:visa||n,x:s[1],z:s[2]}}
const tumbo=q=>q.length>2?{name:q[0],x:q[1],z:q[2]}:plats(q)
const vagLangd=(x0,z0,x,z)=>A.nav.path(x0,z0,x,z)?.len??Math.hypot(x-x0,z-z0)*1.3
const blanda=l=>{const a=l.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function nyttMal(m){gps.t=0;gps.hela=0;gps.rutt=null;if(U)U.mal=m;else vag=m}
globalThis.KVleveranser=()=>stat.lastbil
function klart(typ,kr,xp,text){
 stat.kr+=kr;stat[typ]++;try{localStorage.setItem('kvd.jobb',JSON.stringify(stat))}catch{}
 if(stat.lastbil>=10)globalThis.KVach?.('icalast')   // Kevin 1.40: tio leveranser med lastbilen låser upp ICA-lacken
 A.pengar(kr);A.xp(xp);A.notify(text+' +'+kr+' kr · +'+xp+' XP',4)
}
function sluta(text){const pol=U?.typ==='polis';U=null;if(pol)POLIS.av();nyttMal(null);for(const f of figurer)f.g.visible=false;if(snack){snack=false;A.stang()}if(text)A.notify(text,3)}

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

// ---------------------------------------------------------------- lastbilen (William 0.74)
let priser=null,erbjud=null
const slap=()=>globalThis.KVSLAP
const slapHemma=()=>Math.hypot(slap().hx-ICA_SLAP[0],slap().hz-ICA_SLAP[1])<35
function lastbilPris(){
 if(priser)return priser
 const l=LASTBIL.map(([,x,z])=>vagLangd(...ICA_SLAP,x,z)),b=EKONOMI.lastbil.bas
 return priser=l.map(m=>Math.max(b,Math.round(b*m/l[0]/10)*10))
}
const lastbilXP=i=>LASTBIL_XP[i]??Math.round(500*lastbilPris()[i]/lastbilPris()[0]/50)*50
const kanLastbil=()=>!U&&P.model===8&&!P.park&&!P.loan&&!!slap()?.hooked&&slapHemma()
const valjTre=()=>erbjud=blanda(LASTBIL.map((_,i)=>i)).slice(0,3).sort((p,q)=>lastbilPris()[p]-lastbilPris()[q])
function siffra(n){   // 1, 2 eller 3 väljer lastbilsjobb
 if(!kanLastbil())return false
 const i=(erbjud||valjTre())[n-1],[name,x,z]=LASTBIL[i],kr=lastbilPris()[i]
 vag=null;U={typ:'lastbil',i,kr};nyttMal({name,x,z});erbjud=null
 A.notify('Jobb: kör släpet till '+name+' · '+kr+' kr',3);return true
}
// släpet kopplas loss: framme får man betalt, vid ICA avbryts jobbet
function kopplaLoss(){
 const S=slap(),vid=slapHemma();S.drop()
 if(U?.typ==='lastbil'&&avst(U.mal.x,U.mal.z)<NARA){const {kr,i}=U;sluta();klart('lastbil',kr,lastbilXP(i),'Jobbet klart! Hämta ett nytt släp bakom ICA.');S.home();return}
 if(!vid){A.notify('Släpet står kvar här');return}
 S.home();if(U?.typ==='lastbil')sluta('Jobbet avbrutet');else A.notify('Släpet står bakom ICA')
}
globalThis.KVslapLost=t=>{const h=U?.typ==='lastbil';if(h)sluta();A?.notify(t+(h?' · jobbet avbrutet':''),3)}   // Kevin 1.16

// ---------------------------------------------------------------- paketbudet
const vidDisken=()=>!!P.park&&A.zon()==='paket'
function paketMeny(){
 const tva=l=>blanda(l.filter(Boolean)).slice(0,2),val=[...tva(PAKET.map(plats)),...tva(TUMBO.map(tumbo))].map(m=>({...m,kr:lon('paket',vagLangd(...ICA_DORR,m.x,m.z))})).sort((a,b)=>a.kr-b.kr)
 A.val('Ollkens Åkeri','"Fyra paket ska ut. Vilket tar du?"',val.map(m=>({t:'📦 '+m.name,h:m.kr+' kr',go(){
  A.stang();vag=null;U={typ:'paket',kr:m.kr};nyttMal({name:m.name,x:m.x,z:m.z});A.notify('Du fick paketet till '+m.name+' · följ GPS:en',3)}})))
}

// ---------------------------------------------------------------- taxin
// William 0.153: femton körningar (taxi.js) i stället för slumpade kunder. Man kör en vanlig fyrsitsig bil, och det är samma
// bil hela uppdraget. Två taxibilar står vid stolpen.
// U.steg: 'hamta' (kör till kunden), 'kor' (kunden är med), 'vantar' (kunden är inne på ett stopp). U.sc: körningen.
// U.kund: {namn, hej, ou, x, z, till, bud, runda}, U.folk: alla som åker, U.bil: bilen man började med
const figurer=[]
const iBil=()=>!P.park&&!P.small&&!P.craft&&!P.golf&&!P.passenger&&!P.bus&&!P.doorSeq
const taxibil=()=>iBil()&&!!P.loan&&!P.loan.ride&&A.civil(P.loan.id)&&(U?.typ!=='taxi'||U.bil==null||U.bil===P.loan.id)
const still=()=>Math.hypot(P.vx,P.vz)<1.1&&!P.airTime
let klara=[];try{klara=JSON.parse(localStorage.getItem('kvd.taxi')||'[]').filter(i=>TAXISC.some(s=>s.id===i))}catch{}
let senast=[]
const dit=m=>{if(!Array.isArray(m)&&!m.namn)return {...m};const p=plats([Array.isArray(m)?m[0]:m.namn]);return {...p,name:Array.isArray(m)?(m[1]||p.name):m.name}}
const NAMN={'Grillen · Pizzerian':'Kvicksundsgrillen','Tegelviken':'Tegelvikens skola','Kvicksund Golf':'golfbanan'}
const till=m=>{const p=dit(m);p.name=NAMN[p.name]||p.name;return p}
function stallKund(x,z,exakt){   // var kunden står: bredvid vägen, på en punkt där man kan gå
 if(exakt)return [x,z]
 const r=A.nearest(x,z);if(!r)return [x,z]
 for(const d of [1.4,2.4,3.6])for(const k of [1,-1]){const o=(r.s.w/2+d)*k,u=r.x-Math.sin(r.a)*o,v=r.z+Math.cos(r.a)*o;if(A.gar(u,v))return [u,v]}
 return [r.x-Math.sin(r.a)*(r.s.w/2),r.z+Math.cos(r.a)*(r.s.w/2)]
}
const langd=(s,f=till(s.fran))=>{const v=s.krav.via&&till(s.krav.via),t=till(s.till);return v?vagLangd(f.x,f.z,v.x,v.z)+vagLangd(v.x,v.z,t.x,t.z):vagLangd(f.x,f.z,t.x,t.z)}
const forstaBud=m=>Math.max(EKONOMI.taxi.min,femma(lon('taxi',m)*(.75+Math.random()*.3)))
// växeln: en körning man inte nyss har haft, helst en man inte har klarat än och inte för långt bort
function ring(n){
 const l=TAXISC.filter(s=>!senast.includes(s.id)).map(s=>{const f=till(s.fran);return {s,v:(klara.includes(s.id)?1:3)/(1+avst(f.x,f.z)/2500)}}),ut=[]
 while(ut.length<n&&l.length){let r=Math.random()*l.reduce((q,e)=>q+e.v,0),i=0;while(i<l.length-1&&(r-=l[i].v)>0)i++;ut.push(l.splice(i,1)[0].s)}
 return ut
}
function starta(s,vid){   // vid: Olle vinkar in taxin där han går
 const f=vid||till(s.fran),[x,z]=vid?[f.x,f.z]:s.dold?[f.x,f.z]:stallKund(f.x,f.z,s.exakt),namn=s.namn||s.folk[0][0],m=langd(s,{x,z}),bil=U?.typ==='taxi'?U.bil:null
 senast=[...senast,s.id].slice(-5);vag=null
 U={typ:'taxi',steg:'hamta',kr:0,bil,sc:s,folk:s.folk,langd:m,tid:0,mjuk:100,topp:0,over:0,prat:0,pratT:9,
  kund:{id:s.id,humor:nyttHumor(s.id),namn,hej:s.hej,ou:s.folk[0][1],x,z,till:till(s.till),runda:0,dold:!!vid||s.dold,gar:!!vid,bud:forstaBud(m)}}
 nyttMal({name:namn+' · '+f.name,x,z})
}
function nyKund(){const s=ring(1)[0];starta(s);A.notify('Växeln: '+s.titel+' · hämta vid '+till(s.fran).name,4)}
function taxiMeny(){
 A.val('Taxiväxeln',klara.length<TAXISC.length?'Vi har de här körningarna. Du har klarat '+klara.length+' av '+TAXISC.length+'.':'Du har klarat alla '+TAXISC.length+'! Kör gärna fler.',
  ring(3).map(s=>({t:(klara.includes(s.id)?'✓ ':'')+s.titel,h:(s.folk.length>1?s.folk.length+' pers · ':'')+meter(langd(s)),go(){A.stang();starta(s);A.notify(s.titel+' · hämta vid '+till(s.fran).name,4)}})))
}
// det folk säger på vägen är en pratbubbla över bilen
const mun=new T.Object3D(),pratare={g:mun,prat:2.5}
function sag(t){if(!t)return;mun.position.set(P.x,Math.max(A.hojd(P.x,P.z),P.alt??-99),P.z);globalThis.KVspeak?.(pratare,t,3800)}
let forra=null
function taxiTick(dt){
 if(U?.typ!=='taxi'){forra=null;return}
 mun.position.set(P.x,Math.max(A.hojd(P.x,P.z),P.alt??-99),P.z)
 const s=U.sc,q=s.krav
 if(U.steg==='vantar'){
  if(avst(U.mal.x,U.mal.z)<30&&(U.vt-=dt)<=0){U.steg='kor';U.stoppat=true;nyttMal(U.kund.till);sag(q.via.efter)}
  forra=null;return}
 if(U.steg!=='kor'||!taxibil()){forra=null;return}
 const v=Math.hypot(P.vx,P.vz)*3.6;U.tid+=dt;U.topp=Math.max(U.topp,P.airTime>0?0:v);if(q.max&&v>q.max+3)U.over+=dt
 // hur mjukt man kör: hela hastigheten jämförs var 0,15 s
 forra??={t:0,x:P.vx,z:P.vz,aj:0};forra.t+=dt;forra.aj-=dt
 if(forra.t>=.15){const g=Math.hypot(P.vx-forra.x,P.vz-forra.z)/forra.t;forra.t=0;forra.x=P.vx;forra.z=P.vz
  if(g>9){U.mjuk=Math.max(0,U.mjuk-Math.min(22,(g-9)*.28));if(g>45&&forra.aj<=0){forra.aj=5;sag(['AJ! Vad gör du?!','Hallå! Vi lever här bak!','Har du körkort?!','Mitt huvud!'][Math.random()*4|0])}}}
 if(q.andrar&&!U.andrat&&gps.hela&&gps.kvar<gps.hela*.45){U.andrat=true;U.kr=femma(U.kr*1.5);U.kund.till=till(q.andrar.till);nyttMal(U.kund.till);sag(q.andrar.text);A.notify('Nytt mål: '+U.mal.name+' · '+U.kr+' kr',4);return}
 U.pratT-=dt;if(U.pratT<=0&&U.prat<s.pa.length&&avst(U.mal.x,U.mal.z)>40){U.pratT=11+Math.random()*7;sag(s.pa[U.prat++])}
}
const tidMax=()=>U.langd/20.5*U.sc.krav.tid+22
const klocka=t=>{t=Math.max(0,Math.ceil(t));return (t/60|0)+':'+String(t%60).padStart(2,'0')}
// vad kunderna tyckte om resan: dricks eller avdrag i kr, och en förklaring
function omdome(){
 const q=U.sc.krav,ut=[];let f=0
 if(q.tid){const ok=U.tid<=tidMax();f+=ok?.3:-.15;ut.push(ok?'ni hann':'ni kom för sent')}
 if(q.mjuk){if(U.mjuk<20&&U.sc.spyr)return [-femma(U.kr*.5),U.sc.spyr];const d=(U.mjuk-55)/100;f+=d;ut.push(U.mjuk>=80?'mjuk körning':U.mjuk>=45?'lite skumpigt':'alla mår illa')}
 if(q.topp){const ok=U.topp>=q.topp;f+=ok?.35:-.1;ut.push(ok?Math.round(U.topp)+' km/h':'för långsamt')}
 if(q.max){const ok=U.over<3;f+=ok?.25:-.2;ut.push(ok?'lugnt och lagom':'för fort')}
 if(!ut.length){f=(U.mjuk-40)/200;ut.push('trevlig resa')}
 return [femma(U.kr*f),ut.join(', ')]
}
// Olle går till och från ICA. Kör man taxi utan kund i bilen kan han stanna och vinka när man kommer nära.
function olleTick(){
 const O=globalThis.KVlang,ledig=U?.typ==='taxi'&&U.steg==='hamta'&&U.kund.id!=='olle'&&taxibil(),d=O?.on?avst(O.x,O.z):1e9
 if(d>140){vink=vinkat=false}
 if(!ledig&&!snack)vink=false
 if(ledig&&!vinkat&&performance.now()>vila&&O?.on&&O.vag&&d<75){const r=A.nearest(O.x,O.z);if(r&&r.dist<9){vinkat=true;vink=Math.random()<.6;if(vink)A.notify('Olle vinkar efter en taxi · stanna hos honom',3.5)}}
 const o=U?.typ==='taxi'&&U.kund.id==='olle'?U.kund:null
 if(o)vila=performance.now()+120000   // två minuter innan han vinkar igen
 globalThis.KVOLLE=o?(o.gar&&U.steg==='hamta'?'vinkar':'borta'):vink?'vinkar':null
 globalThis.KVTOMMEN=U?.typ==='taxi'&&U.kund.id==='tommen'&&U.steg==='kor'   // då är stolen på Papa Jun tom
}
function kundAker(text){A.stang();snack=false;nyKund();A.notify(text+' · nästa: '+U.sc.titel,4)}
function hamtad(kr){
 const k=U.kund,v=U.sc.krav.via;snack=false;A.stang();U.steg='kor';U.kr=kr;U.bil=P.loan?.id??null;U.tid=0;U.mjuk=100;U.topp=U.over=0;nyttMal(v?till(v):k.till)
 A.notify((U.folk.length>1?U.folk.length+' personer':k.namn)+' hoppade in · kör till '+U.mal.name+' · '+kr+' kr',3)
}
function prata(sagt){
 const k=U.kund;snack=true
 A.val(k.namn,k.namn+' '+HUMOR[k.humor].syns+'. '+(sagt||'"'+k.hej+'" Resan går till '+k.till.name+'. De bjuder '+k.bud+' kr.'),[
  {t:'Okej, hoppa in',h:k.bud+' kr',go:()=>hamtad(k.bud)},
  ...BEGAR.map(([t,f])=>({t,p:Math.max(k.bud+5,femma(k.bud*f))})).map(({t,p})=>({t,h:p+' kr',go(){
   const s=forhandla(k.bud,p,k.runda++,k.humor)
   if(s.svar==='ja')return hamtad(s.pris)
   if(s.svar==='nej')return kundAker(k.namn+': "Glöm det, åk härifrån!"')
   k.bud=s.pris;prata('"'+p+' kr är för mycket. Du får '+k.bud+' kr."')}})),
  {t:'Nej tack, jag tar någon annan',h:'',go:()=>kundAker('Du tackade nej')}])
}

// ---------------------------------------------------------------- knappen (E)
function label(){
 if(!A||A.home()||P.doorSeq||P.talk)return ''
 {const l=POLIS.label()||WATZ.label();if(l)return l}   // Andersson 1.41
 if(vidDisken()&&!U)return 'Jobba som paketbud'
 if(!U&&(iBil()||P.park)&&still()&&avst(...TAXISTOLPE)<(P.park?2.6:11)&&!slap()?.near?.(P.a))return 'Börja köra taxi'
 if(U?.typ==='paket'&&P.park&&avst(U.mal.x,U.mal.z)<14)return 'Lämna paketet'
 if(U?.typ==='taxi'&&taxibil()&&still()){
  if(vink&&avst(KVlang.x,KVlang.z)<13)return 'Prata med Olle'
  if(U.steg==='hamta'&&avst(U.mal.x,U.mal.z)<13)return 'Prata med '+U.kund.namn
  if(U.steg==='kor'&&avst(U.mal.x,U.mal.z)<24)return U.sc.krav.via&&!U.stoppat?'Stanna och vänta':'Släpp av '+U.kund.namn
 }
 return ''
}
function use(l){
 if(!l||l!==label())return false
 if(POLIS.use(l)||WATZ.use(l))return true
 if(l==='Jobba som paketbud')paketMeny()
 else if(l==='Börja köra taxi'){if(taxibil())taxiMeny();else A.notify('Du behöver en vanlig fyrsitsig bil. Taxibilarna står vid stolpen.',4)}
 else if(l==='Stanna och vänta'){U.steg='vantar';U.vt=U.sc.krav.via.vanta;A.notify(U.sc.krav.via.text,4)}
 else if(l==='Lämna paketet'){const {kr,mal:{name}}=U;sluta();klart('paket',kr,jobbXP('paket',kr),'Paketet är lämnat · '+name+'.')}
 else if(l.startsWith('Prata med ')){if(vink&&l.endsWith(' Olle')){vink=false;starta(TAXISC.find(s=>s.id==='olle'),{name:'vägkanten',x:KVlang.x,z:KVlang.z})}prata()}
 else{const {kr,kund,sc}=U,[d,text]=omdome(),summa=Math.max(10,kr+d),ny=!klara.includes(sc.id);if(ny){klara.push(sc.id);try{localStorage.setItem('kvd.taxi',JSON.stringify(klara))}catch{}}
  sag(d<0&&sc.krav.mjuk&&U.mjuk<45?'Aldrig mer.':sc.tack);nyKund();klart('taxi',summa,jobbXP('taxi',summa)+(ny?150:0),sc.titel+' klar: '+text+(d?' · '+(d>0?'dricks +':'avdrag ')+d+' kr':'')+'.')
  globalThis.KVP?.note?.('TAXI · nu',(ny?klara.length+' av '+TAXISC.length+' körningar klara. ':'')+'Nästa: '+U.sc.titel+', '+U.mal.name+'. Avsluta i appen Jobb.')}
 return true
}

// ---------------------------------------------------------------- rutan till höger, GPS:en och figuren
const meter=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km'
function rubrik(){
 if(U.typ==='polis')return U.mal?['Kör till '+U.mal.name,(avst(U.mal.x,U.mal.z)<28?'Framme! Stanna och lämna (E)':meter(gps.kvar)+' kvar · följ GPS:en')+' · '+POLIS.fangar+' i bilen']:['Carlsburgs högra hand',EKONOMI.polis.min+' kr i minuten · tjänat '+POLIS.tjanat+' kr']
 if(U.typ==='watz'&&WATZ.andel!==null)return ['Klipper elskåpet','Stå stilla · '+Math.round(WATZ.andel*100)+' %']
 const n=U.mal.name,d=avst(U.mal.x,U.mal.z),k=meter(gps.kvar)+' kvar · följ GPS:en'
 if(U.typ==='lastbil')return ['Kör släpet till '+n,(d<NARA?'Framme! Koppla loss släpet (E)':k)+' · '+U.kr+' kr']
 if(U.typ==='watz')return U.steg==='klipp'?['Klipp '+n,(d<14?'Framme! '+(P.park?'Klipp elskåpet (E)':'Kliv ur och klipp elskåpet'):k)+' · '+U.kr+' kr']:['Åk tillbaka till Per Watz',(d<14?'Framme! Ta betalt (E)':k)+' · '+U.kr+' kr']
 if(U.typ==='paket')return ['Lämna paketet: '+n,(d<14?'Framme! '+(P.park?'Lämna paketet (E)':'Kliv ur och lämna paketet'):k)+' · '+U.kr+' kr']
 if(!taxibil())return ['Taxi · '+U.sc.titel,U.bil!=null?'Kör samma bil hela uppdraget. Gå tillbaka till taxin':'Sätt dig i en vanlig fyrsitsig bil']
 if(U.steg==='hamta')return [U.sc.titel+' · hämta '+U.kund.namn,d<13?'Framme! Stanna och prata (E)':k]
 if(U.steg==='vantar')return [U.sc.krav.via.text,'Vänta kvar · '+Math.ceil(Math.max(0,U.vt))+' s']
 const q=U.sc.krav,x=[];if(q.tid){const t=tidMax()-U.tid;x.push(t>0?'⏱ '+klocka(t):'⏱ för sent')}if(q.mjuk)x.push('☺ '+Math.round(U.mjuk)+' %');if(q.topp)x.push(U.topp>=q.topp?'✓ '+q.topp+' km/h':'Kom upp i '+q.topp+' km/h');if(q.max)x.push(U.over<3?'Max '+q.max+' km/h':'För fort!')
 return [(q.via&&!U.stoppat?'Stanna till vid ':'Kör '+U.kund.namn+' till ')+n,(x.length?x.join(' · ')+' · ':'')+(d<24?'Framme! Stanna (E)':meter(gps.kvar)+' kvar')+' · '+U.kr+' kr']
}
function ui(el,dt,hide){
 if(!A)return false
 const m=mal();globalThis.KVJOBMARK=m&&!(U?.steg==='hamta'&&avst(m.x,m.z)<25)&&!(U?.typ==='watz'&&avst(m.x,m.z)<14)?{x:m.x,z:m.z}:null   // Kevin 1.11: ljuspelaren vid målet (ritas i world.js)
 varlden();taxiTick(dt)
 if(snack&&!P.talk)snack=false
 if(snack&&(U?.steg!=='hamta'||avst(U.mal.x,U.mal.z)>18)){snack=false;A.stang()}
 if(m){
  gps.t-=dt
  if(gps.t<=0){gps.t=3;const r=A.nav.path(P.x,P.z,m.x,m.z);gps.rutt=r?[[P.x,P.z],...r.pts,[m.x,m.z]]:null;gps.kvar=Math.max(r?r.len:0,avst(m.x,m.z));gps.hela||=gps.kvar}
  if(!U&&avst(m.x,m.z)<16){const t=vag?.framme||'Framme · här börjar jobbet';nyttMal(null);A.notify(t,3)}
 }
 const text=$=>document.getElementById($),stopp=text('missionStop');if(!U)saker=0
 if(stopp){stopp.hidden=!U&&!vag;stopp.className=fragar()?'saker':'';const s=!U?'J · Stäng av GPS':fragar()?'J · Säker? Tryck igen':'J · Avbryt jobbet';if(stopp.textContent!==s)stopp.textContent=s;stopp.onclick??=()=>{stopp.blur();avbryt()}}
 if(U||vag){
  el.hidden=hide;if(hide)return true
  const [a,b]=U?rubrik():[(vag.framme?'Till: ':'Till jobbet: ')+vag.name,meter(gps.kvar)+' kvar · följ GPS:en']
  el.classList.remove('done');text('missionText').textContent=a;text('missionInfo').textContent=b
  text('missionBar').style.width=(U?.typ==='polis'&&!U.mal?0:WATZ.andel!==null?WATZ.andel*100:Math.max(0,Math.min(100,100-gps.kvar/Math.max(1,gps.hela)*100)))+'%'
  return true
 }
 if(kanLastbil()){
  el.hidden=hide;if(hide)return true
  el.classList.remove('done');text('missionText').textContent='Lastbilsjobb: välj 1, 2 eller 3';text('missionBar').style.width='0%'
  text('missionInfo').innerHTML=(erbjud||valjTre()).map((j,i)=>(i+1)+' · '+LASTBIL[j][0]+' · '+lastbilPris()[j]+' kr').join('<br>')
  return true
 }
 return false
}
function byggSkylt(scen){   // taxistolpen bakom ICA
 const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d')
 x.fillStyle='#ffd21f';x.fillRect(0,0,256,128);x.fillStyle='#14181c';x.font='900 92px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('TAXI',128,68)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 const g=new T.Group(),mork=new T.MeshLambertMaterial({color:0x2a2f35}),gul=new T.MeshLambertMaterial({map:t})
 const stolpe=new T.Mesh(new T.CylinderGeometry(.06,.06,2.7,8),mork);stolpe.position.y=1.35
 const tavla=new T.Mesh(new T.BoxGeometry(1.2,.6,.1),[mork,mork,mork,mork,gul,gul]);tavla.position.y=2.6;g.add(stolpe,tavla)
 g.position.set(TAXISTOLPE[0],A.hojd(...TAXISTOLPE),TAXISTOLPE[1]);g.rotation.y=.9;scen.add(g);return g
}
// William 0.162: vilka som åker (kläder och storlek), så att world.js kan sätta riktiga gubbar i bilen hos alla
globalThis.KVPASSOU=fro=>TAXISC[fro/5|0]?.folk
function varlden(){
 if(!figur&&globalThis.KVrider){for(let i=0;i<4;i++)figurer.push(globalThis.KVrider());figur=figurer[0];for(const f of figurer)f.g.visible=false;skylt=byggSkylt(figur.g.parent)}
 olleTick()
 const taxi=U?.typ==='taxi',k=taxi?U.kund:null
 globalThis.KVTAXI=k&&U.steg==='kor'&&taxibil()?k:null
 globalThis.KVPASS=k&&U.steg==='kor'&&U.bil!=null?{bil:U.bil,n:U.folk.length,fro:TAXISC.indexOf(U.sc)*5}:null   // passagerarna i bilen (world.js)
 if(!figur)return
 const syns=!!k&&!k.dold&&U.steg==='hamta'&&!A.home()&&avst(k.x,k.z)<260
 figurer.forEach((f,i)=>{const p=syns?U.folk[i]:null;f.g.visible=!!p;if(!p)return
  const [dx,dz]=[[0,0],[.85,.2],[-.8,.35],[.1,.95]][i],x=k.x+dx,z=k.z+dz;f.dress(p[1]);f.g.scale.setScalar(p[2]||1);f.g.position.set(x,A.hojd(x,z),z);f.g.rotation.y=Math.atan2(P.x-x,P.z-z)})
}

// ---------------------------------------------------------------- appen i telefonen
const JOBBEN=[
 {id:'paket',i:'📦',farg:'#c98a3a',n:'Paketbud',text:'Hämta paket vid disken inne på ICA och lämna dem i Kvicksund och Tumbo.',start:{name:'ICA Nära Bron',x:ICA_DORR[0],z:ICA_DORR[1]},
  lon:()=>spann([...PAKET.map(plats),...TUMBO.map(tumbo)].filter(Boolean).map(m=>lon('paket',Math.hypot(m.x-ICA_DORR[0],m.z-ICA_DORR[1])*1.3)))},
 {id:'taxi',i:'🚕',farg:'#ffd21f',n:'Taxichaufför',text:'Börja vid stolpen bakom ICA, där står taxibilarna. Femton olika körningar: hinn i tid, kör mjukt och förhandla om priset.',start:{name:'Taxistolpen bakom ICA',x:TAXISTOLPE[0],z:TAXISTOLPE[1]},
  lon:()=>klara.length+' av '+TAXISC.length+' körningar'},
 {id:'lastbil',i:'🚚',farg:'#5b8def',n:'Lastbilschaufför',text:'Koppla ett släp bakom ICA med lastbilen och välj mål.',start:{name:'Släpen bakom ICA',x:ICA_SLAP[0],z:ICA_SLAP[1]},
  lon:()=>spann(lastbilPris())},
 // hemliga jobb: appen visar bara namnet, inte beskrivning, lön eller GPS
 {id:'polis',i:'👮',farg:'#1c47c4',n:'Carlsburgs högra hand',hemlig:true},
 {id:'watz',i:'✂️',farg:'#5a6b3a',n:'Hjälpa Per Watz',hemlig:true}]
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
globalThis.KVJOBB={draw,taxi:id=>{const s=TAXISC.find(q=>q.id===id);if(s)starta(s);return U},koll:()=>TAXISC.map(s=>[s.id,Math.round(langd(s)),forstaBud(langd(s))])}   // taxi och koll: för test

export const JOBB={
 init(a){A=a;P=a.P;try{const s=JSON.parse(localStorage.getItem('kvd.jobb')||'{}');for(const k in stat)stat[k]=Math.max(0,Math.floor(+s[k]||0))}catch{}},
 gps(m){if(U)return false;nyttMal(m);return true},   // William 0.154
 label,use,ui,siffra,kopplaLoss,avbryt,
 watz:{ledig:()=>!U,uppdrag:()=>U?.typ==='watz'?U:null,lon:(x0,z0,x,z)=>lon('watz',vagLangd(x0,z0,x,z)),starta({i,kr,mal}){vag=null;U={typ:'watz',steg:'klipp',i,kr};nyttMal(mal)},
  klippt(m){U.steg='hem';nyttMal(m)},betalt(){const {kr}=U;sluta();klart('watz',kr,jobbXP('watz',kr),'Per Watz: "Snyggt jobbat!"')}},   // Andersson 1.41
 polis:{ledig:()=>!U,starta(){vag=null;U={typ:'polis',mal:null};stat.polis++;gps.rutt=null},mal(m){if(U?.typ==='polis'&&(U.mal?.name!==m?.name))nyttMal(m)},sluta,
  lon(kr){A.pengar(kr);stat.kr+=kr;try{localStorage.setItem('kvd.jobb',JSON.stringify(stat))}catch{}}},   // Andersson 1.41
 get mal(){return mal()},get rutt(){return mal()?gps.rutt:null},get aktiv(){return !!U},get uppdrag(){return U}}
