// Oskar: det som händer i Nyfors på väg till RP (uppdraget i nyfors.js). Allt gäller bara den som har uppdraget (U), men andra i Nyfors ser det (net).
// U.del: 0 på väg ut på gatan · 1 fyra ungdomar kommer ut ur porten, bråkar och får ner dig · 2 frisören skjuter i luften, de flyr och du följer med in
//        3 han har berättat var RP bor · 4 bilen sladdar in och tre personer skjuter · 5 fritt fram till RP
// Lägen här är Nyfors egna mått (samma som i nyfors.js). Figurerna är vanliga gubbar (KVrider), ACT är listan med dem.
import * as T from './three.js'
import {KOMPIS} from './tagfilm.js'
import {parka} from './parka.js'
import {RPSTIL,jacka,ansikte,RPFILM} from './rp.js'
const {sin,cos,PI,abs,min,max,hypot,atan2,random,round,exp}=Math
const nu=()=>performance.now(),mj=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)},vinkel=v=>atan2(sin(v),cos(v)),valj=l=>l[random()*l.length|0]
const KLADER=[
 ['#23262c','#1d2026','#e9e6df','#15161a','huvtryck','0.1','183.82.1.5.1.0.0.0.0.1'],['#5b2a2e','#24272d','#f2f2f2',null,'huvtryck','1.1','178.76.1.4.0.0.0.0.0.1'],
 ['#3d4a3a','#1b1d22','#17181b','#2b2f36','','21.1','186.88.1.5.2.0.0.0.0.1'],['#8b9096','#2a2f3a','#f2f2f2',null,'dragkedja','21.0','185.80.1.0.0.0.0.0.0.1'],
 ['#f1efe8','#1b1c20','#15161a',null,'knappar','7.0.0','182.84.1.1.4.0.0.0.0.1']]   // 4 frisören
for(const i of [0,1,2])KLADER[5+i]=KLADER[i]   // 5, 6 och 7 är de tre i bilen: samma killar som 0, 1 och 2 i slagsmålet
// ungdomarnas vinterjackor (parka.js): svart, marinblå, olivgrön och mörkröd. De tre i bilen har samma
const JACKA=[[0x1c1d21,0x1f2025,0x141518],[0x1f2c4a,0x243252,0x151d31],[0x454b33,0x4c5339,0x2d3122],[0x5f2226,0x68272b,0x3c1518]];for(const i of [0,1,2])JACKA[5+i]=JACKA[i]
// 8 = han på balkongen, 12 = kompisen från tåget (bara när ingen annan spelare är med), 13 = RP. fi = de som skjuter mot dig
KLADER[8]=['#c9c4b8','#2a2f3a','#f2f2f2',null,'','20.0','176.88.1.1.3.0.0.0.0.1'];KLADER[12]=KOMPIS;KLADER[13]=RPSTIL
const fi=q=>q.id>4&&q.id<12,BALK={8:[171.8,9.68]},BALKX=-39.55
const PLATS=[-57,104],GLOCK=(id=0)=>(globalThis.KVVAPEN?.VAPNEN||[]).findIndex(w=>w?.id===(id===AK?'v_ak':'v_glock'))   // AK = den som hänger ut ur bilen
const AK=6,FALLID=()=>20+(random()*4|0),M_=()=>globalThis.KVMANNE
const LIV={5:98,6:126,7:98}   // hur mycket de tål. Glocken gör 14, dubbelt i huvudet
const SPOT=[[-60.7,188.3],[-56.9,188.3],[-64.4,182.5],[-54.2,180.7],[-57.7,169.9],[-63.4,167]],START4=[-61.2,146]
// bilens väg: [sekund, x, z, vinkel]. Från parkeringen, runt hörnet och i en sladd tvärs över gatan
const VAG=[[0,-12,222.6,PI],[1.4,-40,222.6,PI],[2,-51,221,PI*1.12],[2.6,-56.8,213,PI*1.42],[3.3,-58.2,200,PI*1.52],[4.1,-58.6,190.5,PI*1.5+.85],[4.8,-58.8,186.6,PI*2-.1]]
let A=null,K=null,U=null,ACT=[],bil=null,dorr=null,fas='',t0=0,sist=0,barT=0,kd=0,traffar=[],nasta=0,liggT=0,fram=null,steg=0,vild=0,sagt=0,bas=0,skott=0
let VAN=null,SP=[]   // VAN = den som är med dig: {x,z,npc} eller {x,z,id,namn} för en annan spelare. SP = spåret kompisen följer
const FAS=['','ut','kaxa','slass','ligger','luft','folj','bil','ur','strid','miss'],X=()=>globalThis.KVM?.x
const andra=new Map(),jag={g:new T.Object3D(),prat:2.35}
const lx=()=>A.P.x-K.NX,lz=()=>A.P.z-K.NZ,sek=()=>(nu()-t0)/1000
// ungdomarna och skyttarna pratar ett språk som inte finns: varje ord blir påhittade tecken, alltid samma för samma ord
const TECKEN='⌇⍜⎍⍀⎅⌰⊑⋔⌿☌⍙⌖',okant=t=>t.replace(/[a-zåäö]+/gi,o=>{let h=7;for(const c of o.toLowerCase())h=(h*31+c.charCodeAt(0))%99991;let u='';for(let i=0;i<max(2,o.length);i++){h=(h*137+53)%99991;u+=TECKEN[h%TECKEN.length]}return u})
const sag=(a,t,ms=2600)=>{if(a.id<4||a.id>4&&a.id<12)t=okant(t);if(a===jag)jag.g.position.set(A.P.x,K.Y+(A.P.level||0),A.P.z);globalThis.KVspeak?.(a.r||a,t,ms);if(VAN?.id&&a.id!=null&&!U?.leder)X()?.send(VAN.id,'nyfors','p '+a.id+' '+ms+' '+t)}
const byt=f=>{fas=f;t0=nu()}

// ---------------------------------------------------------------- figurerna
function figur(id,x,z,a=0){let q=ACT.find(q=>q.id===id);if(!q){const r=globalThis.KVrider?.();if(!r)return null;r.dress(KLADER[id]);r.prat=2.05;q={id,r};ACT.push(q)}
 Object.assign(q,{x,z,a,st:0,v:0,mode:0,mt:nu(),sida:1,kx:0,kz:0,slag:0,sk:0,hp:42,dold:false,y:0});return q}
const lage=(q,m,s=1)=>{if(m>2&&m<6||m===11){const f=q.fall??-1;q.fall=BALK[q.id]?1:(f+1+(random()*3|0))&3}q.mode=m;q.mt=nu();q.sida=s}   // fall = vilket av de fyra fallen (aldrig samma två gånger i rad)
// lägen: 0 går, 1 slår, 2 sparkar, 3 träffad, 4 vacklar, 5 ligger en stund, 6 knuffar, 7 pistol i handen, 8 skjuter i luften, 9 siktar, 10 duckar, 11 ligger kvar, 12 hänger ut genom bilfönstret
const TID={1:.32,2:.7,3:.6,4:1.35,5:3.2,6:.7}
// spark mot någon som ligger ner: benet svingas bakifrån och fram längs marken
function sparkLag(r,s,t){const f=(a,b)=>mj(a,b,t),bak=f(0,.13)*(1-f(.13,.23)),ut=f(.13,.23)*(1-f(.34,.6)),med=f(0,.06)*(1-f(.5,.68)),ben=s>0?1:-1
 r.g.rotation.x+=.1*bak-.12*ut;r.head.rotation.x=.45*med
 for(const [h,k,q] of r.legs){const m=q===ben;h.rotation.x+=((m?.75*bak-.62*ut:.1*ut)-h.rotation.x)*med;h.rotation.y*=1-med;k.rotation.x+=((m?1.35*bak+.05*ut:.22)-k.rotation.x)*med}
 for(const [a,q,e] of r.arms){const m=q===ben;a.rotation.x+=((m?.5:-.6)*ut-a.rotation.x)*med;a.rotation.z+=(q*.35-a.rotation.z)*med;e.rotation.x+=(-.7-e.rotation.x)*med}}
function rita(q){const r=q.r,t=(nu()-q.mt)/1000,m=q.mode;r.g.visible=!q.dold&&!(q.id===12&&hypot(q.x-lx(),q.z-lz())<.45&&(K.iTrapp(lx(),lz())||K.iFris(lx(),lz())));if(q.dold)return   // inomhus är det förstaperson: står han i ögonen på dig ritas han inte
 if(JACKA[q.id]&&!q.jacka){const m=M_()?.av(r.g);if(m?.nyckel)q.jacka=parka(m,M_(),JACKA[q.id])}
 const ner=m===5||m===11,vack=m===4?sin(PI*min(1,t/1.35)):0
 globalThis.KVpose?.(r,q.x+K.NX,q.z+K.NZ,K.Y+(q.y||0),PI/2-q.a,q.st,ner?0:min(1,q.v*.66),max(0,min(1,(q.v-2)/3)))
 globalThis.KVMANNE?.duck(r.g,m===10?1:m===7&&q.id>4&&q.id<8?.6:0)
 if(m===1)r.punch(q.sida,t);else if(m===2)sparkLag(r,q.sida,t);else if(m===3){if(!M_()?.klipp(r.g,M_().TRAFF[q.fall&1],t))r.hurt(t,q.sida)}else if(ner)r.emote(20+(q.fall||0),t,m===5?TID[5]:0)
 else if(m===6){const u=t<.18?t/.18:max(0,1-(t-.18)/.45);for(const [o,k,e] of r.arms){o.rotation.set(-1.5*u,0,-k*.12*u);e.rotation.x=-1.1*(1-u)-.05}r.g.rotation.x+=.22*u}
 else if(m===4&&q.fall&2&&M_()?.klipp(r.g,'slagen3',t*.6)){}   // slängs på rumpan och kommer upp igen
 else if(m===12)r.g.rotation.x+=.16
 else if(m===4){   // nästan trillar: lutar bakåt, armarna flaxar och ena knät viker sig
  if(t<.3)r.hurt(t,q.sida);r.g.rotation.x-=.5*vack;r.g.rotation.z+=.2*sin(t*8)*vack;for(const [o,k,e] of r.arms){o.rotation.set((-1.1+.9*sin(t*13+k*1.6))*vack,0,k*(1.05+.35*sin(t*11))*vack);e.rotation.x=-.45*vack}
  const [h,n]=r.legs[q.sida>0?0:1];h.rotation.x=-.75*vack;n.rotation.x=.9*vack;r.head.rotation.x=.3*vack}
 const V=globalThis.KVVAPEN,n=m>=7&&m<=10||m===12?GLOCK(q.id):0;if(V?.hall&&(n>0||r.vapen))V.hall(r,n>0?n:0,BALK[q.id]?-atan2(BALK[q.id][1],22):0)
 if(n>0&&q.id!==AK&&(m===8||m===7||m===10)){const h=r.arms.find(a=>a[1]<0),v=r.arms.find(a=>a[1]>0);if(m===8){h[0].rotation.set(-2.95,0,.12);h[2].rotation.set(-.08,0,0)}else{h[0].rotation.set(q.v>1?-.7:-.35,0,.05);h[2].rotation.set(-.9,0,0)}v[0].rotation.set(q.v>1?.5*sin(q.st):-.1,0,-.1);v[2].rotation.set(-.6,0,0)}}
const fri=(x,z)=>!A.fast(x+K.NX,z+K.NZ)&&!iBil(x,z,.35)&&!K.LAGA.some(b=>inuti(b,x,z,.3))
const inuti=(b,x,z,m=0)=>{const c=cos(b[4]||0),s=sin(b[4]||0),dx=x-b[0],dz=z-b[1];return abs(dx*c+dz*s)<b[2]/2+m&&abs(dz*c-dx*s)<b[3]/2+m}
const bilbox=()=>{const q=bil?.klar?bil:[...andra.values()].find(q=>q.bil&&!q.dold&&q.lage===2);return q?[q.x,q.z,4.4,1.85,q.a,1.42]:null},iBil=(x,z,m=0)=>{const b=bilbox();return !!b&&inuti(b,x,z,m)}
// ett steg: rakt fram, annars längs hindret
function flytt(q,dx,dz){const l=hypot(dx,dz);if(!l)return;const p=q.skev||1;for(const [a,b] of [[dx,dz],[dx,0],[0,dz],[-dz*p,dx*p],[dz*p,-dx*p]])if(hypot(a,b)>l*.25&&fri(q.x+a,q.z+b)){q.x+=a;q.z+=b;return}
 if(!fri(q.x,q.z)){q.x+=dx;q.z+=dz}}
function ga(q,x,z,fart,dt,titta){const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz),v=d<.08?0:min(fart,d*4);q.v+=(v-q.v)*(1-exp(-dt*9));if(v)flytt(q,dx/d*min(d,q.v*dt),dz/d*min(d,q.v*dt));q.st+=q.v*dt*2.35;vand(q,titta==null||q.v>2.6?d>.1?atan2(dz,dx):q.a:titta,dt);return d}
const vand=(q,a,dt)=>{q.a+=vinkel(a-q.a)*min(1,dt*9)}
function vag(q,l,fart,dt){q.i??=0;while(q.i<l.length&&hypot(l[q.i][0]-q.x,l[q.i][1]-q.z)<.7)q.i++;if(q.i>=l.length)return true;ga(q,...l[q.i],fart,dt);return false}
const stot=(q,dt)=>{if(q.kx||q.kz){flytt(q,q.kx*dt,q.kz*dt);const f=exp(-dt*7);q.kx*=f;q.kz*=f;if(hypot(q.kx,q.kz)<.05)q.kx=q.kz=0}}

// ---------------------------------------------------------------- skadan. Uppdraget dödar aldrig: i slagsmålet räddas man, i eldstriden börjar man om vid skyddet
function skada(n){const h=globalThis.KVstats?.();if(!h||h.hp-n>12){A.skada(n,'Nyfors');return true}return false}
function traffad(q,s){const P=A.P,dx=lx()-q.x,dz=lz()-q.z,d=hypot(dx,dz)||1,a=nu();P.kbx=dx/d*3.2;P.kbz=dz/d*3.2;P.hurt=a;P.hurtSide=(s>0?1:-1)*((dx*cos(P.a)+dz*sin(P.a))/d>.2?2:1);P.emote=null;globalThis.KVslagljud?.(true,1);skada(4)
 traffar=traffar.filter(t=>a-t<6000);traffar.push(a);if(traffar.length>=(kd?3:4))ner()}
// jag är med en kompis: hans fiender slog eller sköt mig (meddelandena t och k)
function slagenAv(x,z,s){const P=A.P,dx=lx()-x,dz=lz()-z,d=hypot(dx,dz)||1,a=nu();if(d>3||P.knock>0)return;P.kbx=dx/d*3.2;P.kbz=dz/d*3.2;P.hurt=a;P.hurtSide=s>0?1:-1;P.emote=null;globalThis.KVslagljud?.(true,1);skada(4)
 traffar=traffar.filter(t=>a-t<6000);traffar.push(a);if(traffar.length>3){traffar=[];P.knock=2.8;P.emote={id:FALLID(),t0:a,langd:2.8}}}
// du måste slå ifrån dig: NOG träffar innan du ligger ner för gott, annars misslyckas uppdraget
const NOG=5;let slagna=0,varnat=0,liggA=0,rutM=null
function missRuta(){if(!rutM){const s=document.createElement('style');s.textContent='#nymiss{position:fixed;inset:0;z-index:38;pointer-events:none;background:#0009;opacity:0;transition:opacity .5s;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:Arial,sans-serif;text-align:center}#nymiss.on{opacity:1}#nymiss h1{margin:0;font:900 clamp(30px,6.4vw,104px)/1 "Arial Black",Arial,sans-serif;color:#ff4136;text-shadow:0 6px 30px #000}#nymiss p{margin:.8em 0 0;font-size:clamp(16px,1.7vw,26px)}'
  document.head.append(s);rutM=document.createElement('div');rutM.id='nymiss';rutM.innerHTML='<h1>UPPDRAGET MISSLYCKADES</h1><p>Du slog inte ifrån dig tillräckligt</p>';document.body.append(rutM)}
 rutM.classList.add('on');setTimeout(()=>K.miss(),3400);setTimeout(()=>rutM.classList.remove('on'),4300)}
function ner(){const P=A.P;traffar=[];kd++;P.punch=null;P.kbx*=.5;P.kbz*=.5
 if(kd<2&&sek()<15){P.knock=2.8;P.emote={id:FALLID(),t0:nu(),langd:2.8};for(const q of ACT)if(q.id<4&&random()<.5)sag(q,valj(['Var det allt?','Stanna där nere!','Haha!']),1800);nasta=nu()+3200;return}
 P.knock=2;P.emote={id:24,t0:nu(),langd:60};liggT=nu();liggA=P.a;sparkVal();for(const q of ACT)if(q.id<4&&(q.mode===5||q.mode===4))lage(q,0);byt('ligger');A.notify('Du ligger ner',2.5)}

// ---------------------------------------------------------------- del 1: ungdomarna
function brakStart(){slagna=varnat=0;const [x,z]=K.port(1,.6);bas=atan2(z-lz(),x-lx());kd=0;traffar=[];nasta=0;steg=0;vild=0;knr=0;RING=knuffen=null;byt('ut');U.del=1;for(let i=0;i<4;i++){const q=figur(i,x,z,-PI/2);if(q){q.dold=true;q.skev=i%2?1:-1}}}
// RING = mitten av ringen de står i. Där står de stilla, en på varje sida, och knuffar tillbaka dig om du försöker gå ut (knuffa)
let RING=null,knuffT=0,knuffen=null,knr=0
const NARA=.92   // så nära står den som slår, då når näven fram
const PL=[0,PI/2,PI,-PI/2],RR=1.65,vid=(i,r)=>{const v=i===3&&mot3();if(v)return [v.x+cos(bas)*1.2,v.z+sin(bas)*1.2];const a=bas+PL[i],[x,z]=RING||[lx(),lz()];return [x+cos(a)*r,z+sin(a)*r]}
// ringen läggs där alla får plats, så nära dig som det går
function ringen(){for(let r=0;r<3.2;r+=.4)for(let k=0;k<(r?12:1);k++){const x=lx()+cos(k*PI/6)*r,z=lz()+sin(k*PI/6)*r;if([0,.2,.4,.6,.8,1,1.2,1.4,1.6,1.8].every(u=>fri(x+cos(bas+u*PI/.9)*(RR+.1),z+sin(bas+u*PI/.9)*(RR+.1))))return [x,z]}return [lx(),lz()]}
// du är på väg ut: den som står närmast stöter till dig, och du vacklar bakåt in i ringen
function knuffa(Y,dt){const P=A.P,dx=lx()-RING[0],dz=lz()-RING[1],d=hypot(dx,dz),a=nu();if(P.knock>0&&!knuffen)return
 if(knuffen){const q=knuffen.q;if(q.mode!==6){knuffen=null;return}q.v=0;vand(q,atan2(lz()-q.z,lx()-q.x),1);if(a-q.mt<130)return
  knuffen=null;knuffT=a+650;const s=min(12,(d+.25)*7),ut=atan2(dz,dx),cam=P.a+(P.camA||0);P.kbx=-dx/(d||1)*s;P.kbz=-dz/(d||1)*s;P.walkV=P.sideV=0;P.jumpV=min(0,P.jumpV||0);P.punch=null
  if(!P.eye){P.a=ut;P.camA=vinkel(cam-ut)}P.knock=.95;P.emote={id:19,t0:a};globalThis.KVslagljud?.(true,.7);if(random()<.6)sag(q,valj(['Vart ska du?','Du ska ingenstans!','Tillbaka med dig!','Stanna här!']),1500);nasta=max(nasta,a+900);return}
 if(d<.85||a<knuffT)return
 let b=null;for(const q of Y){if(q.dold||q.mode===4||q.mode===5||q.mode===3&&d<1.2||q.id===3&&mot3())continue;const e=hypot(lx()-q.x,lz()-q.z);if(!b||e<b.e)b={q,e}}
 if(!b)return;if(b.e<1.35||d>2.4&&b.e<2){b.q.in=0;lage(b.q,6);knuffen={q:b.q}}else ga(b.q,lx(),lz(),8.5,dt)}
// innan slagsmålet: de går fram och puttar på dig, och den sista putten får ner dig på marken. När du har rest dig börjar slagsmålet
const PUTT=[[3.1,'Va? Va?!'],[5,'Flytta på dig!'],[6.9,'Ner med dig!']]
function putta(Y,dt,t){const P=A.P,a=nu()
 if(knuffen){const q=knuffen.q,sist=knr===PUTT.length-1;if(q.mode!==6){const d=ga(q,lx(),lz(),6.4,dt,atan2(lz()-q.z,lx()-q.x));if(d<1.02&&!(P.knock>0)){lage(q,6);q.v=0;sag(q,PUTT[knr][1],1500)}else if(a-knuffen.t>6000){knuffen=null;knr=PUTT.length}return}
  q.v=0;vand(q,atan2(lz()-q.z,lx()-q.x),1);if(a-q.mt<130)return
  const dx=lx()-q.x,dz=lz()-q.z,d=hypot(dx,dz)||1;knuffen=null;knr++;if(d>1.7){knr--;return}
  const s=sist?6:3.6,cam=P.a+(P.camA||0),ut=atan2(-dz,-dx);P.kbx=dx/d*s;P.kbz=dz/d*s;P.walkV=P.sideV=0;P.punch=null;if(!P.eye){P.a=ut;P.camA=vinkel(cam-ut)}   // gubben vänds mot den som puttar, kameran står kvar
  P.knock=sist?2.8:.7;P.emote=sist?{id:random()<.5?21:23,t0:a,langd:2.8}:{id:19,t0:a};globalThis.KVslagljud?.(true,sist?1:.7)
  if(sist)setTimeout(()=>{if(fas==='kaxa')sag(Y[1],'Haha! Ligg där!',1700)},700);return}
 if(knr<PUTT.length&&t>=PUTT[knr][0]&&!(P.knock>0)){let b=null;for(const q of Y){const e=hypot(lx()-q.x,lz()-q.z)+(q.id===3?1:0);if(!b||e<b.e)b={q,e}}if(b)knuffen={q:b.q,t:a}}}
function borja(){const q=ACT.find(q=>q.id===0);knuffen=null;bas=atan2(q.z-lz(),q.x-lx());RING=ringen();byt('slass');nasta=nu()+700;A.notify('Slå med vänster musknapp!',3)}
// den fjärde slåss mot den som är med dig, tills kompisen ligger ner
const mot3=()=>VAN&&!(VAN.npc&&VAN.npc.mode===11&&fas!=='ligger')?VAN:null
function brak(dt){const P=A.P,t=sek(),Y=ACT.filter(q=>q.id<4),mot=q=>{const v=q.id===3&&mot3();return v?atan2(v.z-q.z,v.x-q.x):atan2(lz()-q.z,lx()-q.x)},[ux,uz]=K.port(1,-1.7)
 for(const q of Y){stot(q,dt);if(TID[q.mode]&&(nu()-q.mt)/1000>TID[q.mode])lage(q,0)}
 globalThis.KVVAPEN?.undan?.()
 if(fas==='ut'){let nara=0
  for(const q of Y){if(t<.5+q.id*.55)continue;if(q.dold){q.dold=false;q.ute=false;lage(q,0)}
   if(!q.ute){if(ga(q,ux,uz,2.1,dt)<.35)q.ute=true}else{const [x,z]=vid(q.id,1.75),d=ga(q,x,z,hypot(x-q.x,z-q.z)>7?4.6:2.3,dt,mot(q));if(d<.5)nara++}}
  if(t>1.6&&sagt<1){sagt=1;sag(Y[0],'Öh! Du där! Stanna!',2600)}
  if(nara>=3||t>16)byt('kaxa')   // du går och tittar fritt hela tiden, de följer efter
 }else if(fas==='kaxa'){
  const R=[[.2,()=>sag(Y[0],'Vad gör ni på vår gata?',2300)],[2.2,()=>sag(Y[2],'Vad har ni i påsen?',2100)],[4,()=>sag(jag,'Flytta på er. Vi ska bara förbi.',2100)],[5.4,()=>sag(Y[3],'Oj, hör ni? En kaxig en!',1800)]]
  while(steg<R.length&&t>=R[steg][0])R[steg++][1]()
  putta(Y,dt,t)
  for(const q of Y){if(knuffen?.q===q||q.mode===6)continue;const [x,z]=vid(q.id,1.35),l=hypot(x-q.x,z-q.z);if(l>.3)ga(q,x,z,l>4?6.4:l>1.5?4.2:2,dt,mot(q));else{q.v*=exp(-dt*9);vand(q,mot(q),dt)}}
  if(knr>=PUTT.length&&!knuffen&&!(P.knock>0))borja()
 }else if(fas==='slass'){
  // de blir fler och snabbare ju längre det går
  const svar=min(1,t/14),samtidigt=1+(t>5)+(t>11),igang=Y.filter(q=>q.in).length,ligger=P.knock>0
  if(!ligger&&nu()>nasta&&igang<samtidigt){const l=Y.filter(q=>!q.in&&q.mode===0&&!(q.id===3&&mot3())&&hypot(lx()-q.x,lz()-q.z)<4);if(l.length){const q=valj(l);q.in=nu();nasta=nu()+(1500-1050*svar)*(.7+random()*.6)}}
  RING||=ringen();knuffa(Y,dt)
  for(const q of Y){const d=hypot(lx()-q.x,lz()-q.z);if(q.mode===5||q.mode===6)continue
   if(q.mode===4){q.v=1.3;q.st-=q.v*dt*2.35;flytt(q,-cos(q.a)*1.25*dt,-sin(q.a)*1.25*dt);continue}
   if(q.mode===3)continue
   if(q.id===3&&mot3()){const v=mot3(),dv=hypot(v.x-q.x,v.z-q.z);q.in=0
    if(q.mode===1){q.v=0;if(!q.traff&&nu()-q.mt>100){q.traff=true;if(dv<1.25){if(v.npc){if(v.npc.mode===0)lage(v.npc,3,q.sida)}else X()?.send(v.id,'nyfors','t '+round(q.x*20)+' '+round(q.z*20)+' '+q.sida);globalThis.KVslagljud?.(true,.6)}}}
    else if(dv>NARA)ga(q,v.x,v.z,dv>5?7:3,dt,mot(q));else{q.v=0;vand(q,mot(q),dt);if(nu()>(q.nasta3||0)){q.nasta3=nu()+1100+random()*900;q.hand=-(q.hand||1);lage(q,1,q.hand);q.traff=false}}
    continue}
   if(q.in&&!ligger){if(q.mode===0){if(d>NARA)ga(q,lx(),lz(),d>5?7:3.6,dt,mot(q));else{vand(q,mot(q),1);q.v=0;q.hand=-(q.hand||1);lage(q,1,q.hand);q.traff=false;globalThis.KVslagljud?.(false,1)}}
    else if(q.mode===1){q.v=0;if(!q.traff&&nu()-q.mt>100){q.traff=true;if(d<1.2)traffad(q,q.sida)}if(nu()-q.mt>300){q.in=0;lage(q,0)}}
    if(q.in&&nu()-q.in>4000)q.in=0;continue}
   q.in=0;const [x,z]=vid(q.id,RR),l=hypot(x-q.x,z-q.z);if(l>.18||q.v>.4&&l>.06)ga(q,x,z,l>3?6:2.6,dt,mot(q));else{q.v*=exp(-dt*12);vand(q,mot(q),dt)}}   // står still på sin plats
  if(!varnat&&t>7&&slagna<NOG){varnat=1;A.notify('Slå tillbaka, annars misslyckas uppdraget!',3)}
  if(t>19&&!ligger){sag(Y[1],'Nu räcker det!',1500);kd=1;ner()}
 }else if(fas==='ligger'){P.knock=1;if(P.emote?.id!==24)P.emote={id:24,t0:nu()-2500,langd:60}
  for(const q of Y){if(q.mode===5)continue;const v=q.id===3&&VAN?.npc,[sx,sz,mx,mz]=sparkPlats(v?q.id:q.sp??q.id,v),d=ga(q,sx,sz,3,dt,atan2(mz-q.z,mx-q.x));if(t>.9&&d<.2&&q.mode===0&&nu()>nasta&&nu()>(q.nk||0)){lage(q,2,q.id%2?1:-1);nasta=nu()+220;q.nk=nu()+950+random()*500;setTimeout(()=>{if(fas!=='ligger')return;globalThis.KVslagljud?.(true,.8);if(!v){skada(2);if(globalThis.KVgubbe)KVgubbe.sparkad=nu()}},215)}}
  if(t>1.2&&steg<20){steg=20;sag(Y[0],'Ligg kvar!',1600)}
  if(slagna<NOG){if(t>4.6){byt('miss');missRuta()}isar(Y);return}   // ingen kommer och hjälper dig
  const F=ACT.find(q=>q.id===4);if(t>1.4&&F){if(F.mode!==8&&F.mode!==7){lage(F,7);F.i=0;sag(F,'HALLÅ!',1500)}
   const d=hypot(F.x-lx(),F.z-lz());if(d>10||F.i<K.UT.length-1){vag(F,[...K.UT,[lx()-6,lz()-7]],7.2,dt)}else raddning()
   if(t>13)raddning()}
 }else if(fas==='miss'){P.knock=1;for(const q of Y){q.v*=exp(-dt*9);if(q.mode===0)vand(q,mot(q),dt)}}
 isar(Y)}
// var den som sparkar ska stå, och punkten på dig som foten ska träffa: ryggen, höften, smalbenen och armarna. I din kropps mått när du
// ligger hoprullad (m2m.js): x är bakom ryggen, z mot fötterna. [punkten x, z, åt vilket håll sparkaren står]
const TRAFFP=[[-.03,-.28,.72,-.69],[-.04,.0,.8,.6],[-.42,.05,-1,.1],[-.3,-.34,-.75,-.66]],SPARKD=.57
function sparkPlats(i,v){const [x,z,u,w]=TRAFFP[i],a=v?v.a:liggA,g_=v?v.r?.g:globalThis.KVgubbe?.g,bak=v||M_()?.har(g_)?0:.8*(g_?.scale.x||1),X_=(v?v.x:lx())-cos(a)*bak,Z_=(v?v.z:lz())-sin(a)*bak,P_=(x,z)=>[X_+sin(a)*x+cos(a)*z,Z_-cos(a)*x+sin(a)*z];return [...P_(x+u*SPARKD,z+w*SPARKD),...P_(x,z)]}
// var och en tar den plats som ger kortast väg för alla, så att de inte behöver gå igenom varandra eller dig
function sparkVal(){const Y=ACT.filter(q=>q.id<4&&!(q.id===3&&VAN?.npc));let bast=1e9,val=[];const L=[0,1,2,3].map(i=>sparkPlats(i,null))
 const prova=(k,tagna,sum)=>{if(sum>=bast)return;if(k===Y.length){bast=sum;val=tagna;return}for(let i=0;i<4;i++)if(!tagna.includes(i))prova(k+1,[...tagna,i],sum+hypot(L[i][0]-Y[k].x,L[i][1]-Y[k].z)**2)}
 prova(0,[],0);Y.forEach((q,k)=>q.sp=val[k])}
// ingen står i någon annan
function isar(Y){for(const q of Y){if(q.dold||q.mode===5)continue;for(const p of Y)if(p!==q&&!p.dold&&p.mode!==5){const dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz);if(d<.7&&d>.01)flytt(q,dx/d*(.7-d)*.5,dz/d*(.7-d)*.5)}const dx=q.x-lx(),dz=q.z-lz(),d=hypot(dx,dz);const m=fas==='ligger'?.5:.72;if(d<m&&d>.01)flytt(q,dx/d*(m-d),dz/d*(m-d))}}

// ---------------------------------------------------------------- del 2: frisören kommer ut och skjuter i luften
function raddning(){U.del=2;byt('luft');steg=0;const F=ACT.find(q=>q.id===4);lage(F,8);F.v=0}
const small=(q,upp)=>{q.sk++;const V=globalThis.KVVAPEN;if(!V)return;const a=new T.Vector3(q.x+K.NX+cos(q.a)*(upp?.05:.55),K.Y+(q.y||0)+(upp?2.25:1.28),q.z+K.NZ+sin(q.a)*(upp?.05:.55));V.pang(V.VAPNEN[GLOCK(q.id)],a);if(upp)V.streck(a,a.clone().add(new T.Vector3(random()*3-1.5,16,random()*3-1.5)),false);return a}
function radda(dt){const P=A.P,t=sek(),F=ACT.find(q=>q.id===4),Y=ACT.filter(q=>q.id<4),[px,pz]=K.port(1,.6),[ux,uz]=K.port(1,-1.7);for(const q of Y)stot(q,dt)
 if(fas==='luft'){vand(F,atan2(lz()-F.z,lx()-F.x),dt);P.knock=1
  const R=[[.35,()=>small(F,true)],[.8,()=>small(F,true)],[.9,()=>{sag(Y[1],'Han har pistol! SPRING!',2200);for(const q of Y){q.i=0;q.in=0;lage(q,0)}}],[1.3,()=>small(F,true)],[1.5,()=>sag(F,'STICK HÄRIFRÅN!',2200)],[2.6,()=>sag(Y[0],'Vi kommer tillbaka!',2600)],[4.6,()=>lage(F,7)],[5.2,()=>sag(F,'Är ni hela? Kom in, skynda!',3000)]]
  while(steg<R.length&&t>=R[steg][0])R[steg++][1]()
  if(t>.95)hem(Y,dt,ux,uz,px,pz);if(t>5.8){if(P.emote)P.emote.langd=(nu()-P.emote.t0)/1000+1.2;P.knock=1.2;byt('folj');F.i=0;A.notify('Följ med frisören in',3)}
 }else if(fas==='folj'){hem(Y,dt,ux,uz,px,pz);const L=K.IN,d=hypot(F.x-lx(),F.z-lz()),sista=F.i>=L.length
  if(!sista&&d<9)vag(F,L,d<5?4.6:3.2,dt);else{F.v*=exp(-dt*9);vand(F,atan2(lz()-F.z,lx()-F.x),dt);if(!sista&&nu()-sagt>5000){sagt=nu();sag(F,'Kom då!',1600)}}
  if(sista){if(F.mode===7)lage(F,0);if(K.iFris(lx(),lz())&&d<4.5&&!P.talk&&!U.pratat){U.pratat=1;prata()}}}}
function hem(Y,dt,ux,uz,px,pz){for(const q of Y)if(!q.dold&&q.mode!==5){if((q.i||0)===0){if(ga(q,ux,uz,6.4,dt)<.6)q.i=1}else if(ga(q,px,pz,4,dt)<.35)q.dold=true}else if(q.mode===5&&(nu()-q.mt)/1000>1.2)lage(q,0)}
// [vem, vad, mitt svar]. K = den som är med dig: kompisen, eller spelaren som gör uppdraget ihop med dig
const TAL=[
 ['Frisören','"Sätt er och andas. De där grabbarna stökar här varje kväll. De kommer inte in hit."','Tack. Du räddade oss'],
 ['K','"Vänta … är det här OL klipper sig?"','Känner du OL?'],
 ['Frisören','"OL? Ja, honom har jag klippt i alla år, i stolen där borta. Back in the day hade han hockeyfrilla. Kort fram och långt bak!"','Hade OL hockeyfrilla?'],
 ['Frisören','"Den finaste i hela Nyfors. En hel burk spray, så kunde han cykla hit i storm utan att ett strå rörde sig. Vart är ni på väg, då?"','Vi ska till RP med en påse'],
 ['Frisören','"RP? Shit. Jag vet vem det är. Han bor längst bort."','Var då?'],
 ['Frisören','"Gå åt höger här utanför och följ gatan, till sista porten på det långa huset. Upp två trappor och dörren till höger. Var försiktiga."','Tack för hjälpen']]
const ren=s=>String(s||'').replace(/[&<>"]/g,'').slice(0,24)
function samtal(L,i,klart){if(i>=L.length){A.stang();klart();return}const [v,t,s]=L[i];A.val(v==='K'?ren(VAN?.namn)||'Din kompis':v,t,[{t:s,h:'',go:()=>samtal(L,i+1,klart)}])}
function prata(){samtal(TAL,0,()=>{U.del=3;A.hela(1e3);sag(ACT.find(q=>q.id===4),'Var försiktiga där ute!',2600);A.notify('Gå till RP i huset längst bort',4)})}
function prataRP(){const rp=ACT.find(q=>q.id===13),k=ACT.find(q=>q.id===12);if(!rp||RPFILM.pa)return;rp.a=rpVink();if(k&&!k.dold){[k.x,k.z]=K.sida;k.a=atan2(rp.z-k.z,rp.x-k.x);SP=[]}RPFILM.start(A,'pase',{rp,plats:K.plats},()=>{if(!U)return;U.klar=true;K.hem()})}   // sedan tåget hem till stationen i Kvicksund av sig självt
const rpVink=()=>{const [x,z]=K.RP,[u,v]=K.dorr;return atan2(v-z,u-x)}

// ---------------------------------------------------------------- den som är med dig
// en annan spelare som är i Nyfors, annars kompisen från tåget
function medspelare(){let b=null;for(const q of globalThis.KVM?.spelare||[]){const x=q.x-K.NX,z=q.z-K.NZ;if(!q.foot||x<-105||x>0||z<60||z>230)continue;const d=hypot(x-lx(),z-lz());if(!b||q.id===U?.leder||d<b.d&&b.id!==U?.leder)b={x,z,d,id:q.id,namn:q.name||'Spelaren',du:q.du}}return b}
const GOMD=[-58.4,150.2]
function kompis(dt){const m=medspelare();let q=ACT.find(q=>q.id===12);if(m||U.leder){VAN=m;if(q)q.dold=true;return}
 if(!q||q.dold){q=figur(12,lx()-cos(A.P.a)*1.3,lz()-sin(A.P.a)*1.3,A.P.a);SP=[];if(!q)return}
 VAN={npc:q,x:q.x,z:q.z};stot(q,dt);if(TID[q.mode]&&(nu()-q.mt)/1000>TID[q.mode])lage(q,0);const t=sek()
 if(U.del===1&&(fas==='ut'||fas==='kaxa')){const a=bas-PI/2,[x,z]=RING||[lx(),lz()];ga(q,x+cos(a)*2.9,z+sin(a)*2.9,3.4,dt,bas);SP=[];return}
 if(U.del===1&&fas==='slass'){q.v*=exp(-dt*9);if(q.mode===11)return;if(t>4.5){lage(q,11);sag(q,'Aj!',1500);return}
  const y=ACT.find(q=>q.id===3);if(!y||y.dold)return;vand(q,atan2(y.z-q.z,y.x-q.x),dt);if(q.mode===0&&y.mode===0&&hypot(y.x-q.x,y.z-q.z)<1.5&&nu()>(q.nasta||0)){q.nasta=nu()+1500+random()*900;q.hand=-(q.hand||1);lage(q,1,q.hand);setTimeout(()=>{if(fas==='slass'&&y.mode<3){lage(y,3,q.hand);globalThis.KVslagljud?.(true,.6)}},110)}return}
 if(fas==='ligger'||fas==='miss'||fas==='luft'&&t<4.6){q.v=0;if(q.mode!==11)lage(q,11);SP=[];return}
 if(q.mode===11)lage(q,0)
 if(U.del===4&&(fas!=='bil'||t>2.6)){   // tar skydd bakom betongblocket och skjuter ibland tillbaka
  SP=[];if(hypot(GOMD[0]-q.x,GOMD[1]-q.z)>.4){if(q.mode!==7)lage(q,7);ga(q,...GOMD,5,dt);return}
  q.v*=exp(-dt*9);if(q.mode===7){lage(q,10);q.nasta=nu()+1500}
  const f=ACT.filter(f=>fi(f)&&!f.dold&&f.hp>0),y=f[0];if(!y)return;vand(q,atan2(y.z-q.z,y.x-q.x),dt)
  if(q.mode===10&&nu()>q.nasta){lage(q,9);q.kvar=2;q.nasta=nu()+450}
  else if(q.mode===9&&nu()>q.nasta){if(q.kvar--<=0){lage(q,10);q.nasta=nu()+2600+random()*2200;return}q.nasta=nu()+330;const a=small(q,false),b=new T.Vector3(y.x+K.NX,K.Y+(y.y||0)+1.2,y.z+K.NZ),tr=y.mode===9&&random()<.22;if(!tr)b.add(new T.Vector3(random()-.5,random()*.8,random()-.5));globalThis.KVVAPEN?.streck(a,b,tr);if(tr)traffaF(y,14,0,0)}
  return}
 if(q.mode>6)lage(q,0)
 // följer samma väg som du gick, så att han hittar genom dörrar och trappor
 const s=SP.at(-1);if(!s||hypot(s[0]-lx(),s[1]-lz())>.45)SP.push([lx(),lz()]);const d=hypot(lx()-q.x,lz()-q.z);if(d>26||SP.length>90){q.x=lx();q.z=lz();q.y=A.P.level||0;SP=[];return}
 while(SP.length&&hypot(SP[0][0]-q.x,SP[0][1]-q.z)<.5)SP.shift()
 if(d<1.7&&abs((A.P.level||0)-(q.y||0))<.9){q.v*=exp(-dt*9);vand(q,atan2(lz()-q.z,lx()-q.x),dt);if(SP.length>3)SP.splice(0,SP.length-3)}else if(SP.length)ga(q,...SP[0],d>6?6.6:d>3?4.8:2.2,dt)
 q.y=K.iTrapp(q.x,q.z)?K.niva(q.x,q.z,q.y||0)??q.y:0}

// ---------------------------------------------------------------- två spelare på samma uppdrag: en leder (hans figurer gäller) och den andra är med
// Raden [98, del, fas] i net() säger hur långt den som leder har kommit. fas 99 = är med hos någon annan
const rad=o=>Array.isArray(o.nb)?o.nb.find(v=>v[0]===98):null
function ledare(){const l=(globalThis.KVM?.spelare||[]).filter(o=>{const r=rad(o);return r&&r[2]!==99});if(U.leder)return l.find(o=>o.id===U.leder)||null
 return U.del===0?l.find(o=>{const d=rad(o)[1];return d>0&&d<5||d===0&&String(o.id)<String(X()?.me||'')})||null:null}
function medIUppdraget(o){U.leder=o.id;const r=rad(o),V=globalThis.KVVAPEN;U.del=min(5,max(0,r[1]|0));fas=U.del<5?FAS[r[2]]||'':'';for(const q of ACT)if(q.id<12)q.dold=true
 if(fas==='miss'&&!U.slutat){U.slutat=1;missRuta()}
 if(dorr)dorr.visible=false;if(U.del===1)V?.undan?.();if(U.del===4&&fas!=='bil'){if(!A.P.talk&&!(A.P.knock>0))V?.lana?.('v_glock')}else V?.lana?.('')}
const lista=()=>U?.leder?[...andra.values()].filter(q=>q.agare===U.leder&&q.r&&!q.dold):ACT
let lyss=false
function lyssna(){if(lyss||!X()?.on)return;lyss=true;X().on(d=>{if(d.k!=='nyfors'||d.to!==X().me||!A)return;const q=String(d.text||'').split(' '),n=q.slice(1).map(Number),o=(globalThis.KVM?.spelare||[]).find(s=>s.id===d.from)
 if(q[0]==='p'){const f=andra.get(d.from+':'+(q[1]|0));if(f?.r)globalThis.KVspeak?.(f.r,q.slice(3).join(' ').slice(0,80),min(5000,max(500,+q[2]||2000)));return}
 if(!U||!o||!n.every(Number.isFinite))return
 if(U.leder===d.from){if(q[0]==='t')slagenAv(n[0]/20,n[1]/20,n[2]);else if(q[0]==='k'&&U.del===4)skjuten(6);return}
 if(U.leder)return;const f=ACT.find(f=>f.id===n[0]);if(!f||f.dold)return
 if(q[0]==='h'&&f.id<4&&U.del===1&&fas==='slass'){const dx=f.x-(o.x-K.NX),dz=f.z-(o.z-K.NZ);if(hypot(dx,dz)<3)traffaY(f,dx,dz,n[1])}
 else if(q[0]==='s'&&fi(f)&&U.del===4)traffaF(f,min(40,max(0,n[1])),0,0)})}
function skjuten(n){const P=A.P;if(U&&!U.tips&&fas!=='bil'){U.tips=1;A.notify('Du blir träffad! Ducka med Z bakom något',3)}P.hurt=nu();P.hurtSide=random()<.5?-1:1;globalThis.KVslagljud?.(true,.9);if(!skada(n))omstart()}
// de rycker till av en träff, men inte av varje: då går det inte att hålla dem fast med snabba skott
function traffaF(q,n,dx,dz){if(q.hp<=0)return;q.hp-=n;if(!BALK[q.id]){q.kx=dx*2;q.kz=dz*2}if(q.hp<=0){lage(q,11,-1);q.v=0}else if(nu()-(q.ryck||0)>1600){q.ryck=nu();lage(q,3,-1)}}
// en kula som viner förbi, eller slår i det du gömmer dig bakom
let vinT=0
function vin(studs,d){const L=globalThis.KVljud?.();if(!L?.ac||!L.out||nu()-vinT<80)return;vinT=nu();const a=L.ac,t=a.currentTime,g=a.createGain(),v=.16/(1+d*d/9);g.connect(L.out)
 if(studs){const o=a.createOscillator();o.type='triangle';o.frequency.setValueAtTime(1500+random()*900,t);o.frequency.exponentialRampToValueAtTime(500,t+.22);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.24);o.connect(g);o.start(t);o.stop(t+.26);return}
 const n=a.sampleRate*.16|0,b=a.createBuffer(1,n,a.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(random()*2-1)*sin(i/n*PI);const o=a.createBufferSource(),f=a.createBiquadFilter();o.buffer=b;f.type='bandpass';f.Q.value=4;f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(1300,t+.15);g.gain.value=v*3;o.connect(f).connect(g);o.start(t)}

// ---------------------------------------------------------------- del 4: bilen och de tre
function bilBygg(){if(bil)return;const r=globalThis.KVvrakModell?.('car',9);if(!r?.m)return;bil={m:r.m,x:0,z:0,a:0,klar:false};r.m.traverse(q=>{q.raycast=()=>{};q.userData.ingenSno=true});r.m.visible=false}
function bilLage(t){let i=0;while(i<VAG.length-2&&t>VAG[i+1][0])i++;const a=VAG[max(0,i-1)],b=VAG[i],c=VAG[i+1],d=VAG[min(VAG.length-1,i+2)],u=max(0,min(1,(t-b[0])/(c[0]-b[0])))
 return [1,2,3].map(k=>{const m0=(c[k]-a[k])/(c[0]-a[0])*(c[0]-b[0]),m1=i+2>=VAG.length?0:(d[k]-b[k])/(d[0]-b[0])*(c[0]-b[0]),u2=u*u,u3=u2*u;return b[k]*(2*u3-3*u2+1)+m0*(u3-2*u2+u)+c[k]*(-2*u3+3*u2)+m1*(u3-u2)})}
const bilRita=()=>{if(!bil)return;bil.m.visible=true;bil.m.position.set(bil.x+K.NX,K.Y+.02,bil.z+K.NZ);bil.m.rotation.set(0,-bil.a-PI/2,0)}
// motorn och däcken: två toner och brus, starkare ju närmare bilen är
const motorer=new Map()   // en motor per bil: min egen (jag) och de andra spelarnas
function motorLjud(t,d,k='jag'){const L=globalThis.KVljud?.();if(!L?.ac||!L.out)return;const a=L.ac;let motor=motorer.get(k)
 if(!motor){const o=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain(),n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate,a.sampleRate),h=a.createBiquadFilter(),s=a.createGain();const q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=random()*2-1
  o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=700;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(L.out);n.buffer=b;n.loop=true;h.type='bandpass';h.frequency.value=1500;h.Q.value=5;s.gain.value=0;n.connect(h).connect(s).connect(L.out);o.start();o2.start();n.start();motorer.set(k,motor={o,o2,g,n,s,a})}
 const v=.3/(1+(d/28)**2)+.03,varv=t<3?70+t*28:154-(t-3)*52,T_=a.currentTime;motor.o.frequency.setTargetAtTime(max(38,varv),T_,.05);motor.o2.frequency.setTargetAtTime(max(19,varv/2),T_,.05);motor.g.gain.setTargetAtTime(v,T_,.08);motor.s.gain.setTargetAtTime(t>2&&t<4.7?.3/(1+(d/30)**2):0,T_,.06)}
function motorStopp(k='jag'){const m=motorer.get(k);if(!m)return;motorer.delete(k);m.g.gain.setTargetAtTime(0,m.a.currentTime,.2);m.s.gain.setTargetAtTime(0,m.a.currentTime,.05);setTimeout(()=>{for(const o of [m.o,m.o2,m.n])try{o.stop()}catch{}},1200)}
// tre dörrar: ett klick när de öppnas och en duns när de slår igen. d = avståndet dit
function dorrLjud(d){const L=globalThis.KVljud?.();if(!L?.ac||!L.out)return;const a=L.ac,v=.5/(1+(d/22)**2);if(v<.004)return
 const b=a.createBuffer(1,a.sampleRate*.3|0,a.sampleRate),q=b.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=random()*2-1
 const brus=(t,f,l,k)=>{const n=a.createBufferSource(),h=a.createBiquadFilter(),g=a.createGain();n.buffer=b;h.type='lowpass';h.frequency.value=f;g.gain.setValueAtTime(v*k,t);g.gain.exponentialRampToValueAtTime(.0004,t+l);n.connect(h).connect(g).connect(L.out);n.start(t);n.stop(t+l+.02)}
 const duns=t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(48,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.2);o.connect(g).connect(L.out);o.start(t);o.stop(t+.22);brus(t,900,.13,.8)}
 const T_=a.currentTime+min(.3,d/340);for(const t of [.02,.13,.3])brus(T_+t,3800,.045,.35);for(const t of [.75,.95,1.3])duns(T_+t)}
function stridStart(){U.del=4;bilBygg();byt('bil');sagt=0;if(bil)bil.klar=false;for(const i of [5,6,7]){const q=figur(i,0,0,-PI/2);if(q)q.dold=true}
 for(const i in BALK){const q=figur(+i,BALKX,BALK[i][0],PI);if(q){q.dold=true;q.max=q.hp=28;q.sett=0;q.y=BALK[i][1]}}}
// fri sikt från a till b [x, höjd, z]? Hus, murar, bilar och soptunnor stoppar, om de är högre än linjen där
function sikt(a,b){const dx=b[0]-a[0],dz=b[2]-a[2];let bast=1
 for(const m of [...K.MUR,...K.LAGA,bilbox()]){if(!m)continue;const c=cos(m[4]||0),s=sin(m[4]||0),ox=a[0]-m[0],oz=a[2]-m[1],p=[ox*c+oz*s,oz*c-ox*s],d=[dx*c+dz*s,dz*c-dx*s];let u=0,v=1
  for(const k of [0,1]){const h=m[2+k]/2;if(abs(d[k])<1e-9){if(abs(p[k])>h){u=2;break}}else{let e=(-h-p[k])/d[k],f=(h-p[k])/d[k];if(e>f)[e,f]=[f,e];u=max(u,e);v=min(v,f)}}
  if(u>v||u>=bast)continue;const y=u_=>a[1]+(b[1]-a[1])*u_;if(min(y(u),y(v))<m[5]){let w=u;if(y(u)>=m[5])w=u+(v-u)*(y(u)-m[5])/(y(u)-y(v));bast=min(bast,w)}}
 return bast}
// var den är som skytten siktar på: mig, eller den som är med
function malet(q){const P=A.P;if(q.pa&&VAN){const n=VAN.npc,du=n?n.mode===10:VAN.du;return {x:VAN.x,z:VAN.z,h:du?.63:1.25,k:n?0:.8,van:VAN.id}}
 const duk=P.duckQ||0,fart=hypot(P.vx||0,P.vz||0);return {x:lx(),z:lz(),h:(1.25-.62*duk)*(P.langd||1)+(P.jumpY||0),k:(fart>3?.45:1)*(1-.3*duk)*(P.rull?.3:1)}}
function skjutare(q,dt,i,levande){const M=malet(q),mot=atan2(M.z-q.z,M.x-q.x),t=(nu()-q.mt)/1000,B=!!BALK[q.id]
 if(q.mode===3){if(t>.45){lage(q,B?9:10);q.nasta=nu()+500+random()*700}return}
 const S=B?[q.x,q.z]:SPOT[q.spot];if(hypot(S[0]-q.x,S[1]-q.z)>.4){if(q.mode!==7){lage(q,7);q.nasta=nu()+500}ga(q,...S,4.6,dt);if(nu()>q.nasta&&!B){q.nasta=nu()+380+random()*500;eld(q,M,.35,7)}return}   // skjuter också medan de springer
 q.v*=exp(-dt*9);vand(q,mot,dt)
 if(q.mode===7){lage(q,10);q.nasta=nu()+300+random()*900}
 if(q.mode===10){if(nu()>q.nasta){lage(q,9);q.pa=!!VAN&&random()<.35;q.kvar=q.id===AK?8+(random()*6|0):2+(random()*3|0);q.nasta=nu()+420}
  else if(nu()>(q.byt||0)){const forsta=!q.byt;q.byt=nu()+5000+random()*6000;if(forsta)return   // byter plats då och då. De med pistol tar sig fram till blocken närmare dig
   const l=SPOT.map((_,k)=>k).filter(k=>(k<4||q.id!==AK&&sek()>9&&hypot(SPOT[k][0]-lx(),SPOT[k][1]-lz())>9)&&!ACT.some(p=>fi(p)&&p.hp>0&&p.spot===k));if(l.length){q.spot=valj(l);if(random()<.7)sag(q,valj(['Täck mig!','Framåt!','Runt på sidan!','Han är där borta!']),1500)}}}
 else if(q.mode===9&&nu()>q.nasta){
  if(q.kvar--<=0){if(B){q.pa=!!VAN&&random()<.35;q.kvar=2;q.nasta=nu()+1300+random()*900}else{lage(q,10);q.nasta=nu()+(q.id===AK?1700:1300)+random()*1700}return}   // han på balkongen står kvar mellan salvorna
  const ak=q.id===AK;q.nasta=nu()+(ak?95+random()*20:240+random()*160);eld(q,M,(levande<2?1.25:1)*(B?.55:ak?.45:1),B?5:ak?7:10)}}
// ett skott mot M: stannar i det som står i vägen. k = hur lätt han träffar, n = skadan
function eld(q,M,k,n){const fran=small(q,false),d=hypot(M.x-q.x,M.z-q.z),mal=[M.x,M.h,M.z],a=[fran.x-K.NX,fran.y-K.Y,fran.z-K.NZ],u=sikt(a,mal)
 q.sett=u>=1?min(6,(q.sett||0)+1):0   // ju längre du står framme, desto bättre siktar han
 const chans=max(.12,.52-.006*d)*(.75+.12*q.sett)*M.k*k,traff=u>=1&&random()<chans,s=traff?0:.35+random()*.8,v=new T.Vector3(mal[0]+K.NX+(random()-.5)*2*s,mal[1]+K.Y+(random()-.35)*s,mal[2]+K.NZ+(random()-.5)*2*s)
 if(u<1)v.lerpVectors(fran,v,u);globalThis.KVVAPEN?.streck(fran,v,traff);if(!traff&&!M.van){const e=hypot(v.x-A.P.x,v.z-A.P.z);if(e<7)vin(u<1,e)}
 if(traff){if(M.van)X()?.send(M.van,'nyfors','k');else skjuten(n)}}
function omstart(){A.flytta(...START4,PI/2);A.hela(1e3);A.notify('Du blev träffad för många gånger. Ta skydd och försök igen',4);if(U.leder||fas==='bil')return;byt('strid');vild=nu()+2500
 for(const q of ACT)if(fi(q)&&q.hp>0){q.hp=q.max||q.hp;q.sett=0;if(q.spot>3)q.spot=[0,1,2,3].find(k=>!ACT.some(p=>p!==q&&fi(p)&&p.hp>0&&p.spot===k))??0;lage(q,BALK[q.id]?9:10);q.nasta=vild+random()*1500}}
function strid(dt){const t=sek(),G=ACT.filter(fi)
 if(fas==='bil'){if(bil){[bil.x,bil.z,bil.a]=bilLage(t);bilRita();motorLjud(t,hypot(bil.x-lx(),bil.z-lz()))}
  if(t>.7&&!sagt){sagt=1;A.notify('En bil kommer i hög fart!',2.4)}
  // han med AK:n hänger ut genom fönstret och sprutar redan medan bilen kör
  const H=G.find(q=>q.id===AK);if(bil&&H&&t>1.9){if(H.dold){H.dold=false;lage(H,12);H.nasta=0}H.v=0;H.y=.34;const c=cos(bil.a),s=sin(bil.a);H.x=bil.x+c*.15+s*.6;H.z=bil.z+s*.15-c*.6;H.a=atan2(lz()-H.z,lx()-H.x)
   if(t>2.4&&nu()>H.nasta){H.nasta=nu()+100;eld(H,malet(H),.4,5)}if(t>2.5&&sagt<2){sagt=2;A.notify('Han har en AK! Spring och ta skydd!',3)}}
  if(t>5){if(bil){bil.klar=true;dorrLjud(hypot(bil.x-lx(),bil.z-lz()))}motorStopp();byt('ur');G.filter(q=>q.id<8).forEach((q,i)=>{const [x,z,spot]=[[-60.4,185.1,2],[-58.6,184.9,3],[-57,188.1,1]][i];Object.assign(q,{x,z,y:0,a:-PI/2,dold:false,hp:LIV[q.id],max:LIV[q.id],sett:0,byt:0,ryck:0,spot,nasta:0});lage(q,7)});sag(G[0],'Vi sa ju att vi skulle komma tillbaka!',2400);A.notify('Ta skydd! Sikta med höger, skjut med vänster, ducka med Z, hoppa med mellanslag',6)}
  return}
 if(fas==='ur'&&t>1.6)byt('strid')
 const V=globalThis.KVVAPEN;if(V&&!A.P.talk&&!(A.P.knock>0))V.lana?.('v_glock')
 const lev=G.filter(q=>q.hp>0)
 // han på balkongen: kommer ut efter en stund, står rakt upp och skjuter
 if(fas==='strid')for(const q of lev)if(q.dold&&BALK[q.id]&&(t>5||!lev.some(q=>q.id<8))){q.dold=false;lage(q,9);q.kvar=2;q.nasta=nu()+1500
   if(!U.balk){U.balk=1;A.notify('En till skjuter från balkongen till vänster!',4);sag(q,'Där nere är de!',2200)}}
 lev.forEach((q,i)=>{if(q.dold)return;if(fas==='ur'||nu()<vild&&q.mode===10){if(BALK[q.id])return;const S=SPOT[q.spot];if(hypot(S[0]-q.x,S[1]-q.z)>.4)ga(q,...S,4.8,dt);else if(q.mode!==10){lage(q,10);q.v=0;q.nasta=nu()+700+random()*1200}}else skjutare(q,dt,i,lev.length)})
 for(const q of G){stot(q,dt);if(q.hp<=0&&(nu()-q.mt)/1000>(BALK[q.id]?2.5:25))q.dold=true}
 if(!lev.length){U.del=5;byt('');setTimeout(()=>{if(U?.del===5){V?.lana?.('');A.notify('Fritt fram. Gå till RP i huset längst bort',4)}},1600)}}
// mina skott (vapen.js): o och d i världen, svarar med det närmaste de träffar här före langst
function skottet(o,d,langst,start){if(!A||U?.del!==4)return null
 const a=[o.x-K.NX+d.x*start,o.y-K.Y+d.y*start,o.z-K.NZ+d.z*start],L=min(langst,220)-start;if(L<=0)return null;const u=sikt(a,[a[0]+d.x*L,a[1]+d.y*L,a[2]+d.z*L]);let b=u<1?{t:start+u*L,sort:'mur'}:null
 for(const q of lista())if(fi(q)&&!q.dold&&q.mode!==11&&!(q.hp<=0)){const l=d.x*d.x+d.z*d.z||1e-9,g=BALK[q.id],t=((q.x-a[0])*d.x+(q.z-a[2])*d.z)/l+start,y=o.y-K.Y+d.y*t-(q.y||0)
  if(t<start||t>(b?.t??langst)||hypot(o.x+d.x*t-K.NX-q.x,o.z+d.z*t-K.NZ-q.z)>(g?.5:.4)||y<(g?.9:0)||y>(q.mode===10?1.1:1.9))continue   // lite större än figuren, så att det är lätt att träffa
  b={t,sort:'nyfors',huvud:y>1.45,skada(n){n*=this.huvud?2:1;if(U?.leder)X()?.send(U.leder,'nyfors','s '+q.id+' '+round(n));else traffaF(q,n,d.x,d.z)}}}
 return b}

// ---------------------------------------------------------------- mina slag på ungdomarna (game.js)
const naraY=(m,kon)=>{let b=null;for(const q of lista())if(q.id<4&&!q.dold&&q.mode!==5){const dx=q.x-lx(),dz=q.z-lz(),d=hypot(dx,dz);if(d>m||kon!=null&&d>.4&&(dx*cos(kon)+dz*sin(kon))/d<.5)continue;if(!b||d<b.d)b={q,d,dx,dz}}return b}
const slass=()=>!!U&&U.del===1&&(fas==='slass'||fas==='kaxa')
// slaget går dit du tittar. Står någon framför dig kliver gubben fram så att näven når, men han låser aldrig på någon och vänder sig inte mot dem bakom
function sikta(){if(!slass()||A.P.eye)return;const P=A.P,cam=P.a+(P.camA||0),b=naraY(1.75,cam);if(!b){P.a=cam;P.camA=0;return}const v=atan2(b.dz,b.dx);P.a=v;P.camA=vinkel(cam-v);if(b.d>NARA){let l=b.d-NARA+.04;while(RING&&l>0&&hypot(lx()+cos(v)*l-RING[0],lz()+sin(v)*l-RING[1])>1)l-=.08;if(l>0){P.kbx=cos(v)*l*8;P.kbz=sin(v)*l*8}}}
function slag(side){if(!slass()||A.P.knock>0)return false;const b=naraY(1.35,A.P.a);if(!b)return false;if(fas==='kaxa'){if(U.leder)return false;borja()}   // slår du först börjar slagsmålet direkt
 if(U.leder)X()?.send(U.leder,'nyfors','h '+b.q.id+' '+(side>0?1:-1));else traffaY(b.q,b.dx,b.dz,side);return true}
function traffaY(q,dx,dz,side){slagna++;const d=hypot(dx,dz),k=++q.slag,s=k%3===0?4.4:k%3===2?4.8:3.2;q.kx=dx/(d||1)*s;q.kz=dz/(d||1)*s;q.in=0;vand(q,atan2(-dz,-dx),1);lage(q,k%3===0?5:k%3===2?4:3,side)
 if(random()<.6)sag(q,valj(['Aj!','Va fan!','Ouff!','Är du dum eller?']),1300);nasta=max(nasta,nu()+350)}

// ---------------------------------------------------------------- varje bildruta
function rensa(){for(const q of ACT)q.dold=true,q.r.g.visible=false;if(bil){bil.m.visible=false;bil.klar=false}motorStopp();if(dorr)dorr.visible=false;if(U?.del>=4||fas)globalThis.KVVAPEN?.lana?.('');fas='';sagt=0;fram=null;VAN=null;SP=[];K.pase(false)}
function dorren(oppen){if(!dorr){const [x,z]=K.port(1,-.24),L=c=>new T.MeshLambertMaterial({color:c});dorr=new T.Group();dorr.position.set(x+K.NX,K.Y+.16,z+K.NZ);dorr.rotation.y=-K.VA;const m=new T.Mesh(new T.PlaneGeometry(1.26,2.42),new T.MeshBasicMaterial({color:0x07080a}));m.position.y=1.21;m.rotation.y=PI
   const b=new T.Group();b.position.set(-.62,1.2,-.03);const s=new T.Mesh(new T.BoxGeometry(1.24,2.4,.05),L(0x2a211f)),g=new T.Mesh(new T.BoxGeometry(.8,1.5,.06),L(0x3a474d));s.position.x=g.position.x=.62;g.position.y=.25;b.add(s,g);dorr.add(m,b);dorr.blad=b;dorr.traverse(q=>{q.raycast=()=>{};q.userData.ingenSno=true});A.scene().add(dorr)}
 dorr.visible=true;dorr.blad.rotation.y+=((oppen?1.75:0)-dorr.blad.rotation.y)*.12}
export const BRAK={halls:(u,v)=>{if(!RING||fas!=='slass')return false;const d=hypot(u-RING[0],v-RING[1]);return d>1.45&&d>hypot(lx()-RING[0],lz()-RING[1])},ring:()=>fas==='slass'?RING:null,
 init(a,k){A=a;K=k},slag,sikta,slass,skottet,fas:()=>fas,act:()=>ACT,bil:()=>bil,sikt,bilbox,bilLage,
 strid:()=>!!U&&U.del===4&&fas!=='bil',
 tick(u,har){const n=nu(),dt=min(.05,(n-sist)/1000);sist=n
  if(U&&(u!==U||!har)){RPFILM.slut();if(A.P.knock>0&&(fas==='ligger'||fas==='miss'))A.P.knock=.02;rensa();if(U.del<5&&U.del!==3)U.del=0;U=null}
  if(har&&(u?.steg==='ga'||u?.steg==='framme')){if(!U){U=u;U.del??=0;const F=figur(4,...K.IN.at(-1),PI/2);if(F&&U.del<3)F.dold=false}
   lyssna();const L=U.del<5?ledare():null;if(L)medIUppdraget(L);else if(U.leder&&U.del<5){U.leder=null;U.del=U.del===4?3:U.del===3?3:0;fas='';globalThis.KVVAPEN?.lana?.('');const F=ACT.find(q=>q.id===4);if(F&&U.del<3)F.dold=false}
   if(!L){
   if(U.del===0&&lx()<-49.5&&hypot(lx()-PLATS[0],lz()-PLATS[1])<9.5&&!(A.P.knock>0)&&!A.P.talk)brakStart()
   if(U.del===1)brak(dt);else if(U.del===2)radda(dt)
   else if(U.del===3&&lx()<-45&&lz()>149)stridStart()
   if(U.del===4)strid(dt)
   if(U.del===1||U.del===2||U.del===3&&dorr?.visible)dorren(ACT.some(q=>q.id<4&&(!q.dold||U.del===1&&fas==='ut')))}
   kompis(dt);if(RPFILM.pa==='pase'){const k=ACT.find(q=>q.id===12);if(k){const v=RPFILM.van();if(v){k.x=v.p.x-K.NX;k.z=v.p.z-K.NZ;k.a=v.a;k.st=v.st;k.v=v.v}else{[k.x,k.z]=K.sida;k.v=0;k.a=atan2(K.RP[1]-k.z,K.RP[0]-k.x)}k.y=K.RPH;SP=[]}}   // kompisen väntar vid dörren, bakom kameran
   if(U.del===5){let q=ACT.find(q=>q.id===13);const [x,z]=K.RP;if(!q){q=figur(13,x,z,rpVink());if(q)q.y=K.RPH}if(q){q.dold=!K.iTrapp(lx(),lz());q.v=0;if(!q.jacka){const m=M_()?.av(q.r.g);if(m?.nyckel){q.jacka=jacka(m,M_())}}ansikte(q.r)
     const inne=(A.P.level||0)>4&&K.TL(lx(),lz())[0]>2.55;if(inne&&!U.vy&&!RPFILM.pa){U.vy=1;RPFILM.start(A,'vy',{rp:q,plats:K.plats},()=>{const P=A.P;P.a=atan2(z-lz(),x-lx());P.camA=0;P.look=0})}   // första gången: vyn över hela lägenheten
     if(!RPFILM.pa&&hypot(lx()-x,lz()-z)<5&&(A.P.level||0)>4)vand(q,atan2(lz()-z,lx()-x),dt)}}
   for(const q of ACT)rita(q)
  }
  this.andras(har,dt)},
 label(){if(!U||A.P.talk)return null;if(U.del===2&&U.pratat&&K.iFris(lx(),lz()))return 'Prata med frisören';if(U.del===5&&!U.klar&&hypot(lx()-K.RP[0],lz()-K.RP[1])<1.9&&(A.P.level||0)>4)return 'Ge RP påsen';return null},
 use(l){if(l==='Prata med frisören')prata();else if(l==='Ge RP påsen')prataRP();else return false;return true},
 // vad som står i rutan, och vart ljuspelaren pekar (null = ingen)
 rubrik(){const d=U?.del||0,O=round(hypot(lx()-K.MAL[0],lz()-K.MAL[1]))+' m';if(d<4&&d!==1&&U?.leder)return ['Följ med '+(VAN?.namn||'kompisen'),'']
  return d===0?['Lämna Digges påse i Nyfors','Gå ut på Östra Åsgatan']:d===1?fas==='ut'||fas==='kaxa'?[fas==='ut'?'Några kommer ut ur porten':'De vill inte släppa förbi dig','']:fas==='miss'?['Uppdraget misslyckades','']:fas==='ligger'?['Du ligger ner','De slutar inte …']:['Slå dig fri!',U.leder?'Vänster musknapp slår':slagna<NOG?'Vänster musknapp slår · '+slagna+' av '+NOG+' träffar':'Bra, håll ut!']:d===2?['Följ med frisören in',U.pratat?'Tryck E för att prata':'']:d===4?fas==='bil'?['Gå till RP',O]:['Ta skydd och skjut tillbaka','Kvar: '+(U.leder?lista().filter(q=>fi(q)&&q.mode!==11).length:ACT.filter(q=>fi(q)&&q.hp>0).length)]
   :K.iTrapp(lx(),lz())?(A.P.level||0)>4.9?['Lämna påsen till RP','Dörren till höger']:['Gå upp två trappor','Dörren till höger']:['Gå till RP','Sista porten · '+O]},
 mal(){const d=U?.del||0;return K.iTrapp(lx(),lz())||U?.klar?null:d===0?PLATS:d===2?K.IN[K.IN.length-2]:d===3||d===5?K.MAL:null},
 klar:()=>!!U?.klar,ledig:()=>!U||U.del===0||U.del===3||U.del===5,
 // efter ett kliv genom porten: kompisen kommer med
 hopp(){const q=ACT.find(q=>q.id===12);if(q){q.y=A.P.level||0;let b=null   // kompisen ställs snett bakom dig, där det är fritt, aldrig framför ögonen
  for(const v of [2.5,-2.5,PI,1.7,-1.7]){q.x=lx();q.z=lz();for(let i=0;i<6;i++){const x=q.x+cos(A.P.a+v)*.18,z=q.z+sin(A.P.a+v)*.18;if(!fri(x,z))break;q.x=x;q.z=z}const d=hypot(q.x-lx(),q.z-lz());if(!b||d>b[2]+.15)b=[q.x,q.z,d]}
  q.x=b[0];q.z=b[1];q.a=A.P.a}SP=[]},
 tvatta:l=>Array.isArray(l)?l.slice(0,14).filter(v=>Array.isArray(v)&&v.length===9&&v.every(q=>Number.isFinite(q)&&abs(q)<1e5)):0,
 // nätet: andra i Nyfors ser samma figurer. [id, x, z, vinkel, läge, tid i läget, skott]
 net(){if(!U)return 0;const l=[[98,U.del,U.leder&&U.del<5?99:max(0,FAS.indexOf(fas)),0,0,0,0,0,0]];if(U.leder&&U.del<5)return l;for(const q of ACT)if(!q.dold&&q.id!==13)l.push([q.id,round(q.x*20),round(q.z*20),round(vinkel(q.a)*50),q.mode*4+(q.sida>0?1:0)+64*(q.fall||0),round(min(9e3,nu()-q.mt)/20),q.sk%100,round(q.v*10),round((q.y||0)*20)]);if(bil?.m.visible)l.push([99,round(bil.x*20),round(bil.z*20),round(vinkel(bil.a)*50),fas==='bil'?1:2,fas==='bil'?round(sek()*50):0,0,0,0]);return l},
 andras(har,dt){const finns=new Set();if(har)for(const o of globalThis.KVM?.spelare||[]){if(!Array.isArray(o.nb))continue
   for(const v of o.nb.slice(0,14)){if(!Array.isArray(v)||v.length<9||!v.every(Number.isFinite))continue;const id=v[0],n=o.id+':'+id;if(id!==99&&!KLADER[id])continue;finns.add(n);let q=andra.get(n);const x=v[1]/20,z=v[2]/20,a=v[3]/50
    if(!q){if(id===99){const r=globalThis.KVvrakModell?.('car',9);if(!r?.m)continue;q={bil:r.m,x,z,a}}else{const r=globalThis.KVrider?.();if(!r)continue;r.dress(KLADER[id]);r.prat=2.05;q={r,id,x,z,a,st:0,sk:v[6]}}q.agare=o.id;andra.set(n,q)}
    const k=1-exp(-dt*12);q.x+=(x-q.x)*k;q.z+=(z-q.z)*k;q.a+=vinkel(a-q.a)*k
    if(q.bil){q.bil.visible=true;q.bil.position.set(q.x+K.NX,K.Y+.02,q.z+K.NZ);q.bil.rotation.set(0,-q.a-PI/2,0)
     // motorn och sladden hörs också hos dem som ser på. Läge 1 = kör, 2 = har stannat
     const d=hypot(q.x-lx(),q.z-lz());if(v[4]===1){const s=v[5]*20;if(q.t0==null||abs(nu()-q.t0-s)>400)q.t0=nu()-s;motorLjud((nu()-q.t0)/1000,d,n)}else{motorStopp(n);if(q.lage===1)dorrLjud(d)}q.lage=v[4];q.dold=false;continue}
    const m=(v[4]>>2)&15;q.fall=(v[4]>>6)&3;if(m!==q.mode||v[5]*20<q.ms-300){q.mode=m;q.mt=nu()-v[5]*20}q.ms=v[5]*20;q.sida=v[4]&1?1:-1;q.v=v[7]/10;q.st+=q.v*dt*2.35;q.dold=false;q.y=v[8]/20;if(v[6]!==q.sk){const s=q.sk=v[6];small(q,m===8);q.sk=s}rita(q)}}
  for(const [n,q] of andra)if(!finns.has(n)){(q.bil||q.r.g).visible=false;q.dold=true;if(q.bil){motorStopp(n);q.lage=0;q.t0=null}}}}
