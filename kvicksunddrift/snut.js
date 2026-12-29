// William 0.252: polisen som jagar en när man gör något mot någon på stan. En till tre stjärnor.
//
// Så funkar det: varje brott ger värme (BROTT), värmen ger stjärnor (STEG). Poliserna ser med ett tunnelseende framåt (SYN, KON)
// och hus och kullar skymmer. Ser ingen av dem en börjar de leta där man syntes sist och stjärnorna blinkar. Håller man sig undan
// tillräckligt länge (TAPPA) ger de upp, fortare om man är utanför deras radar (RADAR).
//
// Online: den som är jagad räknar ut sina egna poliser och skickar dem i sitt läge (sn, se net och tvatta). De andra ritar dem.
// Skjuter en annan spelare på mina poliser får jag ett meddelande ('snut' nr skada).
import * as T from './three.js'
import {v70,blink} from './polisbil.js'
import {krocka} from './drive.js'

// William 0.260: det ska mycket mer till. Fem döda ger en stjärna, och sedan är det långt till två och tre
const BROTT={snatt:5,skap:5,ran:6,skott:.04,bil:.2,skada:.25,dod:1,snut:.35,snutdod:2.5}   // värme för varje sorts brott
const STEG=[0,5,16,32],GLOM=.03,TAKV=40            // värmen som krävs för en, två och tre stjärnor
// William 0.256: det ska gå att komma undan även med tre stjärnor: färre poliser, kortare syn, och kör man fort hänger de inte med
const BILAR=[0,1,2,3],HELI=[0,0,0,1]
const SYN=[0,75,90,105],KON=1.15,HELISYN=120
const RADAR=[0,120,150,180],TAPPA=[0,10,16,28]   // meter från närmaste polis, sekunder utom synhåll
const SKOTT={takt:[0,2.2,.85,.6],skada:11,bil:5,traff:.5}   // skada i procent av livet
const EXTRA=6,FORT=22,MED=.6     // så många m/s snabbare än den de jagar. Över FORT m/s ökar de bara MED så mycket som man själv gör
const jaktfart=pf=>pf+EXTRA-max(0,pf-FORT)*(1-MED)
const HELIFART=40,HELITID=40,HELIPAUS=35   // helikoptern: m/s, sekunder i luften innan den måste tanka, sekunder borta
const TRAD=3.2                   // till fots så här nära ett träd ser helikoptern en inte
const EFTERLYST=300              // sekunder med tre stjärnor för hemligheten

const {hypot,cos,sin,atan2,PI,min,max,abs,random,round,floor,exp}=Math
const klamp=(v,a,b)=>v<a?a:v>b?b:v,vin=v=>atan2(sin(v),cos(v)),nu=()=>performance.now(),V=(x,y,z)=>new T.Vector3(x,y,z)
const X=()=>globalThis.KVM?.x,scen=()=>globalThis.KVscene,V3=()=>globalThis.KVVAPEN
let A=null,P=null,varme=0,stj=0,sedd=false,borta=0,sist={x:0,z:0},enheter=[],nasta=1,vag=null,spawnT=0,synT=0,tre=0,avPolis=-1e9,forra=null,hud=null,lyss=false,hemT=0
const PI2=PI*2

// ---------------------------------------------------------------- brotten
function brott(typ,x,z){
 if(!A||A.home()||A.tjanst()||A.dod())return
 if(typ==='skott'&&!stj&&!(globalThis.KVwalkers||[]).some(w=>w.g.visible&&!w.dod&&hypot(w.g.position.x-P.x,w.g.position.z-P.z)<55))return   // ingen hörde
 const v=BROTT[typ]||0,f=stj;varme=min(TAKV,varme+v)
 stj=max(stj,varme>=STEG[3]?3:varme>=STEG[2]?2:varme>=STEG[1]?1:0)
 if(!stj)return
 if(stj>f){sist={x:P.x,z:P.z};borta=0;sedd=true;if(!f){tre=0;spawnT=nu()+2200;forstaT=nu()+11000}A.notify(['','Polisen är efter dig','Alla bilar är efter dig','Polishelikoptern är på väg'][stj],3)}
 else if(typ!=='skott'||sedd){borta=0;sist={x:P.x,z:P.z}}
}
function slut(text){
 if(stj&&text)A.notify(text,3.4);stj=0;varme=0;borta=0;sedd=false;tre=0;hemT=nu()
 for(const e of enheter){e.hem=true;e.vag=null}
}

// ---------------------------------------------------------------- synen
const gomd=()=>A.inne()||P.under
function fri(x,y,z,X2,Y,Z){   // är sikten fri mellan två punkter?
 const dx=X2-x,dy=Y-y,dz=Z-z,l=hypot(dx,dy,dz),n=Math.ceil(l/1.3)
 for(let i=1;i<n;i++){const t=i/n,u=x+dx*t,v=y+dy*t,w=z+dz*t;if(globalThis.KVsolid?.(u,w,v)||A.hojd(u,w)>v)return false}
 return true
}
const min_=()=>A.jag()+(P.park?1.35:1)
let tradT=0,trad=false
const iSkog=()=>{const G=globalThis.KVkarta?.grid;return !!G?.wood[floor((P.z-G.z0)/20)*G.nx+floor((P.x-G.x0)/20)]}   // skogen på kartan
function underTrad(){if(nu()>tradT){tradT=nu()+300;trad=iSkog()||(globalThis.KVTRAD||[]).some(t=>abs(t[0]-P.x)<TRAD&&abs(t[1]-P.z)<TRAD)}return trad}
function ser(e){
 if(gomd()||e.dod||e.hem)return false
 const dx=P.x-e.x,dz=P.z-e.z,d=hypot(dx,dz),r=e.typ===2?HELISYN:SYN[stj]
 if(d>r)return false
 if(e.typ===2&&P.park&&underTrad())return false
 if(e.typ!==2&&d>14&&abs(vin(atan2(dz,dx)-e.a))>KON)return false
 return fri(e.x,e.typ===2?e.y-1.2:e.y+1.5,e.z,P.x,min_(),P.z)
}

// ---------------------------------------------------------------- var de dyker upp och hur de hittar
function vagar(){
 vag=[];for(const [p,w] of globalThis.KVkarta?.roads||[]){if(w<5.5)continue
  for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z),n=max(1,round(l/18));for(let k=0;k<n;k++)vag.push([x+(u-x)*k/n,z+(v-z)*k/n,atan2(v-z,u-x)])}}
}
function plats(nar,fjarran){
 if(!vag)vagar();const l=[],f=hypot(P.vx||0,P.vz||0)
 for(const q of vag){const dx=q[0]-P.x,dz=q[1]-P.z,d=hypot(dx,dz);if(d<nar||d>fjarran)continue
  if(enheter.some(e=>e.typ===1&&hypot(e.x-q[0],e.z-q[1])<9))continue
  l.push([q,random()+(f>9&&(dx*P.vx+dz*P.vz)/d/f>.2?.2:0)])}   // lite oftare framför den som flyr
 if(!l.length)return null
 l.sort((a,b)=>b[1]-a[1])
 // hoppa över platser som har en lång omväg hit (andra sidan sundet eller järnvägen)
 const b=l.slice(0,5).find(([q])=>{const r=globalThis.KVNAV?.path(q[0],q[1],P.x,P.z);return r&&r.len<hypot(q[0]-P.x,q[1]-P.z)*1.9+40})||l[0],[x,z,a]=b[0],mot=atan2(P.z-z,P.x-x);return {x,z,a:cos(a-mot)<0?a+PI:a}
}
const golv=(x,z,y)=>globalThis.KVfoot?.(x,z,y)??A.hojd(x,z)
function nyBil(){
 const sen=nu()>forstaT,q=plats(sen?120:stj===1?85:75,sen?330:230)||plats(sen?110:45,420);if(!q)return
 enheter.push({typ:1,nr:nasta++,x:q.x,z:q.z,a:q.a,y:golv(q.x,q.z,1e3),v:9,vx:cos(q.a)*9,vz:sin(q.a)*9,w:0,folk:2,ute:0,st:'kor',fast:0,back:0,navT:0,skT:nu()+1500})
}
function nyHeli(){const a=random()*PI2;enheter.push({typ:2,nr:nasta++,x:P.x+cos(a)*320,z:P.z+sin(a)*320,y:A.hojd(P.x,P.z)+70,a:a+PI,v:40,vx:0,vz:0,hp:320,o:random()*PI2,skT:nu()+3000})}
function mal(e){   // dit enheten vill: rakt på om den vet var man är, annars letar den runt platsen där man syntes sist
 if(e.hem){if(!e.till)e.till=plats(260,900)||{x:e.x+400,z:e.z};return e.till}
 if(sedd)return {x:P.x+(P.vx||0)*.35,z:P.z+(P.vz||0)*.35,ser:true}
 if(!e.leta||nu()>e.letaT||hypot(e.leta.x-e.x,e.leta.z-e.z)<8){const r=15+min(95,borta*7),a=random()*PI2;let b=null,bd=1e9;const x=sist.x+cos(a)*r,z=sist.z+sin(a)*r
  if(e.typ===1){for(const q of vag||[]){const d=hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;b=q}}e.leta=b?{x:b[0],z:b[1]}:{x,z}}else e.leta={x,z};e.letaT=nu()+7000}
 return e.leta
}

// ---------------------------------------------------------------- bilarna
const hinder=(x,z,y)=>globalThis.KVsolid?.(x,z,y+.8)||A.vat(x,z)&&golv(x,z,y+1.4)<.35
function bilTick(e,dt){
 const m=mal(e),dx=m.x-e.x,dz=m.z-e.z,d=hypot(dx,dz),pf=hypot(P.vx||0,P.vz||0),t=nu()
 if(e.st==='ut'){   // står still medan de är ute och skjuter
  const f=exp(-dt*4);e.vx*=f;e.vz*=f;e.w*=f
  const langt=hypot(P.x-e.x,P.z-e.z);if(e.hem||!sedd&&borta>3||langt>42||!P.park&&pf>6&&langt>15)e.st='in'
 }else if(e.st==='in'){const f=exp(-dt*4);e.vx*=f;e.vz*=f;if(!enheter.some(q=>q.typ===3&&q.bil===e&&!q.dod)){if(e.folk>0)e.st='kor';else e.st='tom'}}
 else if(e.st==='tom'){const f=exp(-dt*3);e.vx*=f;e.vz*=f}
 else{
  // vägen dit: rakt på när det är nära och fritt, annars längs vägnätet
  let gx=m.x,gz=m.z;const rakt=d<60&&fri(e.x,e.y+.9,e.z,m.x,golv(m.x,m.z,e.y+3)+.9,m.z)
  if(!rakt){
   if(t>e.navT){e.navT=t+(d>200?3500:1800)+random()*600;const r=globalThis.KVNAV?.path(e.x,e.z,m.x,m.z);e.vag=r?.pts||null;e.vi=0
    if(e.vag){let b=0,bd=1e9;for(let i=0;i<min(e.vag.length,6);i++){const q=hypot(e.vag[i][0]-e.x,e.vag[i][1]-e.z);if(q<bd){bd=q;b=i}}e.vi=b+1}}
   if(e.vag){const fram=5+e.v*.38;while(e.vi<e.vag.length-1&&hypot(e.vag[e.vi][0]-e.x,e.vag[e.vi][1]-e.z)<fram)e.vi++;const q=e.vag[min(e.vi,e.vag.length-1)];if(q&&(e.vi<e.vag.length-1||hypot(q[0]-e.x,q[1]-e.z)>6)){gx=q[0];gz=q[1]}}
  }
  const c=cos(e.a),s=sin(e.a);let da=vin(atan2(gz-e.z,gx-e.x)-e.a),topp=e.hem?17:klamp(jaktfart(pf),d>60?27:m.ser?15:13,rakt?74:58)
  if(!rakt||d>30)topp*=1-.74*min(1,abs(da)/1.1)
  // framme: är man till fots eller har stannat bromsar de och hoppar ur
  const stannat=sedd&&!e.hem&&rakt&&(P.park||pf<3.2)
  if(stannat){topp=min(topp,max(0,(d-(P.park?11:6.5))*1.5));if(d<(P.park?17:11)&&abs(e.v)<3.5)urBilen(e)}
  else if(!m.ser&&!e.hem&&d<14)topp=min(topp,5)
  if(hypot(e.x-(e.fx??1e9),e.z-(e.fz??0))>4||stannat){e.fx=e.x;e.fz=e.z;e.fT=t}else if(t-e.fT>6500&&d>24){e.bort=true;return}   // sitter fast: en annan bil kommer i stället
  if(e.back>0){e.back-=dt;topp=-6;da=-da}
  e.v=e.vx*c+e.vz*s;const sid=e.vz*c-e.vx*s,bromsar=topp<e.v
  const acc=bromsar?14:e.v<20?11:e.v<40?7.5:5;e.v+=klamp(topp-e.v,-acc*dt,acc*dt)
  const sg=sid*exp(-dt*(abs(e.w)>1?1.6:5.5));e.vx=c*e.v-s*sg;e.vz=s*e.v+c*sg
  const vr=min(2.3,17/max(abs(e.v),5)+.2)*min(1,abs(e.v)/3);e.a+=klamp(da*3.4,-vr,vr)*dt;e.w*=exp(-dt*2.6)
  if(abs(e.v)<1.2&&!stannat&&!e.back&&topp>2){if((e.fast+=dt)>1.3){e.back=1.1;e.fast=0}}else e.fast=max(0,e.fast-dt)
  // skjuter ut genom rutan i farten från två stjärnor
  if(stj>1&&sedd&&!e.hem&&!P.park&&d<34&&t>e.skT&&e.ser){e.skT=t+SKOTT.takt[stj]*1900+random()*400;skjut(e,e.y+1.15,.55)}
 }
 e.a+=e.w*dt;e.v=e.vx*cos(e.a)+e.vz*sin(e.a)
 // väggar och vatten
 const nx=e.x+e.vx*dt,nz=e.z+e.vz*dt,S=e.v<0?-1:1;let stopp=false
 for(const k of [-.7,.7]){const u=nx+cos(e.a)*2.1*S-sin(e.a)*k,v=nz+sin(e.a)*2.1*S+cos(e.a)*k;if(hinder(u,v,e.y)){stopp=true;break}}
 if(stopp&&!hinder(e.x,e.z,e.y)){e.vx*=-.2;e.vz*=-.2;e.w*=.5;if(e.st==='kor'&&!e.back&&S>0)e.back=.9;else if(S<0)e.back=0}else{e.x=nx;e.z=nz}
 // krockar med trafik, parkerade bilar och varandra
 const K={x:e.x,z:e.z,a:e.a,vx:e.vx,vz:e.vz,w:e.w,m:1700,L:2.35,W:.92};let k=false
 if(A.trafik())for(const o of A.cars){if(abs(o.x-e.x)>14||abs(o.z-e.z)>14||o.hideUntil>t)continue
  for(const u of A.units(o)){const q=o.knuff,f=o.speed||0,r=krocka(K,{x:u.x,z:u.z,a:u.a,vx:q?q.vx:f*cos(u.a),vz:q?q.vz:f*sin(u.a),w:q?q.w:0,m:o.kind==='truck'||o.kind==='bus'?9500:1400,L:u.L,W:u.W});if(r)k=true;if(r?.d&&!u.tr&&hypot(r.d[0],r.d[1])>.5)A.knuffa(o,...r.d)}}
 for(const q of globalThis.KVstillbilar?.(e.x,e.z)||[]){const r=krocka(K,q);if(r)k=true;if(r?.d)q.knuff?.(...r.d)}
 for(const q of enheter)if(q!==e&&q.typ===1&&hypot(q.x-e.x,q.z-e.z)<6){const B={x:q.x,z:q.z,a:q.a,vx:q.vx,vz:q.vz,w:q.w,m:1700,L:2.35,W:.92},r=krocka(K,B);if(r)k=true;if(r?.d){q.vx+=r.d[0];q.vz+=r.d[1];q.w=klamp(q.w+r.d[2],-4,4)}}
 if(k&&!hinder(K.x,K.z,e.y)){e.x=K.x;e.z=K.z;e.vx=K.vx;e.vz=K.vz;e.w=klamp(K.w,-4,4)}
 const y=golv(e.x,e.z,e.y+1.3);e.y+=(y-e.y)*min(1,dt*14)
}
function urBilen(e){
 if(e.st!=='kor'||e.folk<1)return;e.st='ut'
 for(let i=0;i<e.folk;i++){const s=i?1:-1,x=e.x-sin(e.a)*1.6*s,z=e.z+cos(e.a)*1.6*s;enheter.push({typ:3,nr:nasta++,x,z,y:golv(x,z,e.y+1),a:e.a,bil:e,sida:s,hp:100,v:0,fas:0,skT:nu()+500+random()*900,av:7+random()*6})}
 e.folk=0
}

// ---------------------------------------------------------------- poliserna till fots
function polisTick(e,dt){
 const t=nu();if(e.dod){if(t-e.dod>16000)e.bort=true;return}
 const b=e.bil,hem=e.hem||b.st==='in'||b.bort,tx=hem?b.x-sin(b.a)*1.5*e.sida:P.x,tz=hem?b.z+cos(b.a)*1.5*e.sida:P.z,dx=tx-e.x,dz=tz-e.z,d=hypot(dx,dz)
 let fart=0
 if(hem){fart=5.6;e.inT=(e.inT||0)+dt;if(d<1||e.inT>5||b.bort){b.folk++;e.bort=true;return}}
 else{e.inT=0;if(sedd){const bra=e.ser&&d<e.av+6;fart=d>e.av&&!bra?4.4:d>e.av?2:d<3.5?-1.6:0}else fart=2.2}
 const vill=!sedd&&!hem?atan2(sist.z-e.z,sist.x-e.x):atan2(dz,dx);e.a+=klamp(vin(vill-e.a),-dt*7,dt*7)
 if(fart){let a=e.a;const block=globalThis.KVnpcBlocked;if(block)for(const o of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3])if(!block(e.x+cos(e.a+o)*.7*Math.sign(fart),e.z+sin(e.a+o)*.7*Math.sign(fart))){a=e.a+o;break}
  e.x+=cos(a)*fart*dt;e.z+=sin(a)*fart*dt}
 e.v+=(abs(fart)-e.v)*min(1,dt*9);e.fas+=e.v*dt*(e.v>3?2.2:3.2)
 const y=golv(e.x,e.z,e.y+.7);e.y+=(y-e.y)*min(1,dt*12)
 if(!hem&&e.ser&&d<48&&t>e.skT){e.skT=t+SKOTT.takt[stj]*(800+random()*500);skjut(e,e.y+1.36,1)}
}
function skjut(e,y,k){
 if(A.dod()||gomd())return
 const d=hypot(P.x-e.x,P.z-e.z),f=hypot(P.vx||0,P.vz||0),chans=SKOTT.traff*k*klamp(1.25-d/48,.15,1)*(f>4?.6:1),tr=random()<chans
 const a=atan2(P.z-e.z,P.x-e.x),m=V(e.x+cos(a)*.7,y,e.z+sin(a)*.7),till=V(P.x,min_()-.2,P.z);if(!tr){till.x+=(random()-.5)*2.6;till.y+=random()*1.2;till.z+=(random()-.5)*2.6}
 e.sk=(e.sk||0)%99+1;V3().streck(m,till,false);V3().pang(V3().VAPNEN[4],m)
 if(!tr)return
 avPolis=nu();V3().aj(P.park?SKOTT.skada:SKOTT.bil,'polisen sköt dig',4,{name:'Polisen'})
}

// ---------------------------------------------------------------- helikoptern
function heliTick(e,dt){
 const m=mal(e),t=nu();if(e.hp<=0&&!e.hem){e.hem=true;e.till=null;A.notify('Helikoptern måste vända',2.4);spawnHeli=t+45000}
 if(!e.hem&&(e.luft=(e.luft||0)+dt)>HELITID){e.hem=true;e.till=null;A.notify('Helikoptern måste tanka · passa på att försvinna',3);spawnHeli=t+HELIPAUS*1000}
 e.o+=dt*(sedd?.33:.5);const r=e.hem?0:sedd?24:30,gx=m.x+cos(e.o)*r,gz=m.z+sin(e.o)*r,dx=gx-e.x,dz=gz-e.z,d=hypot(dx,dz)||1,v=min(e.hem?45:HELIFART,d*.9),k=1-exp(-dt*1.5)
 e.vx+=(dx/d*v-e.vx)*k;e.vz+=(dz/d*v-e.vz)*k;e.x+=e.vx*dt;e.z+=e.vz*dt;e.v=hypot(e.vx,e.vz)
 const h=max(A.hojd(e.x,e.z),0)+(e.hem?75:33);e.y+=(h-e.y)*(1-exp(-dt*.8))
 const vill=e.v>16?atan2(e.vz,e.vx):atan2(m.z-e.z,m.x-e.x);e.a+=klamp(vin(vill-e.a),-dt*1.7,dt*1.7)
 e.lx=(e.lx??m.x)+(m.x-(e.lx??m.x))*min(1,dt*3);e.lz=(e.lz??m.z)+(m.z-(e.lz??m.z))*min(1,dt*3)
 if(!e.hem&&sedd&&e.ser&&d<70&&t>e.skT){e.skT=t+2100+random()*900;skjut(e,e.y-1,.5)}
}
let spawnHeli=0,forstaT=0   // forstaT: så länge tar det innan man kan börja gömma sig

// ---------------------------------------------------------------- jakten: vilka som finns, vem som ser och när man har kommit undan
function jakt(dt){
 const t=nu()
 if(A.home()){if(enheter.length||stj){enheter=[];slut()}return}
 if(!forra||hypot(P.x-forra.x,P.z-forra.z)>140){if(forra&&stj){slut('Du skakade av dig polisen')}}   // snabbresa
 forra={x:P.x,z:P.z}
 if(!stj){varme=max(0,varme-dt*GLOM)
  for(const e of enheter){const d=hypot(P.x-e.x,P.z-e.z);if(t-hemT>(d>70?9000:30000)||d>260)e.bort=true}}
 else if(!A.dod()){
  if(t>synT){synT=t+170;let nagon=false;for(const e of enheter){e.ser=ser(e);nagon||=e.ser}
   if(nagon){if(!sedd&&borta>2)A.notify('Polisen såg dig',2);sedd=true;borta=0}else if(sedd&&t>forstaT){if((borta+=.17)>.9){sedd=false}}   // ett kort tag i skymundan räknas inte
   if(sedd)sist={x:P.x,z:P.z}}
  const levande=enheter.filter(e=>!e.dod&&!e.hem),bilar=levande.filter(e=>e.typ===1&&e.st!=='tom')
  if(!sedd){const d=min(1e9,...levande.map(e=>hypot(P.x-e.x,P.z-e.z)-(e.typ===2?0:0)));borta+=dt*(d>RADAR[stj]?1.5:gomd()?1.2:.9);if(borta>TAPPA[stj])return slut('Du kom undan')}
  if(t>spawnT){spawnT=t+(t>forstaT?14000:3500)   // efter den första vågen kommer nya bilar glesare
   if(bilar.length<BILAR[stj]&&sedd)nyBil()
   if(t>spawnHeli&&levande.filter(e=>e.typ===2).length<HELI[stj]&&(sedd||borta<8)){nyHeli();spawnHeli=t+6000}}
  // en bil som har hamnat hopplöst efter byts mot en som är närmare
  if(sedd)for(const e of bilar)if(e.st==='kor'&&hypot(P.x-e.x,P.z-e.z)>300)e.bort=true
  if(stj===3&&(tre+=dt)>EFTERLYST)globalThis.KVach?.('wanted')
 }
 for(const e of enheter){if(e.typ===1)bilTick(e,dt);else if(e.typ===2)heliTick(e,dt);else polisTick(e,dt)
  if(e.typ===1&&e.st==='tom'&&(e.tomT=(e.tomT||0)+dt)>40||e.typ===2&&e.hem&&hypot(P.x-e.x,P.z-e.z)>500)e.bort=true}
 enheter=enheter.filter(e=>!e.bort)
}

// ---------------------------------------------------------------- att slå, skjuta och köra på dem
function skada(e,s){
 if(e.typ===1){brott('snut');return}
 e.hp-=s;if(e.typ===2){brott('snut');return}
 if(e.hp<=0&&!e.dod){e.dod=nu();brott('snutdod')}else brott('snut')
}
const traffLista=()=>{const l=enheter.map(e=>({e,typ:e.typ,x:e.x,y:e.y,z:e.z,dod:e.dod}));for(const [id,m] of andras)for(const q of m.values())l.push({id,nr:q.nr,typ:q.typ,x:q.x,y:q.y,z:q.z,dod:q.fl===2});return l}
const skadaFn=q=>s=>{if(q.e)skada(q.e,s);else{X()?.send(q.id,'snut',q.nr+' '+s);brott('snut')}}
function traff(o,d,langst,start){
 let b=null;const l=d.x*d.x+d.z*d.z||1e-9
 for(const q of traffLista()){if(q.dod)continue;const [r,lo,hi]=q.typ===1?[1.05,0,1.5]:q.typ===2?[1.9,-1.2,1.6]:[.38,0,1.9]
  const t=((q.x-o.x)*d.x+(q.z-o.z)*d.z)/l;if(t<=start||t>langst||b&&t>b.t||hypot(o.x+d.x*t-q.x,o.z+d.z*t-q.z)>r)continue;const y=o.y+d.y*t-q.y;if(y<lo-.05||y>hi)continue
  b={t,skada:skadaFn(q)}}
 return b
}
function nara(x,z,m,f){for(const q of traffLista())if(q.typ===3&&!q.dod&&hypot(q.x-x,q.z-z)<m)f({nr:'s'+(q.e?.nr??q.nr),skada:skadaFn(q)},q.x,q.y,q.z)}
function slag(x,z,a){   // vanliga knytnävsslag
 for(const q of traffLista())if(q.typ===3&&!q.dod){const dx=q.x-x,dz=q.z-z,d=hypot(dx,dz);if(d<1.6&&(d<.3||(dx*cos(a)+dz*sin(a))/d>.4)){skadaFn(q)(18);return 1}}
 return 0
}
function lador(){   // lådorna man krockar med (rideBoxes i game.js)
 const l=[];for(const e of enheter)if(e.typ===1)l.push({x:e.x,z:e.z,a:e.a,L:2.35,W:.92,h:1.5,vx:e.vx,vz:e.vz,snut:{knuff(vx,vz,w){e.vx+=vx;e.vz+=vz;e.w=klamp(e.w+w,-4,4);if(hypot(vx,vz)>4)brott('snut')}}})
 for(const m of andras.values())for(const q of m.values())if(q.typ===1)l.push({x:q.x,z:q.z,a:q.a,L:2.35,W:.92,h:1.5,vx:q.vx||0,vz:q.vz||0})
 return l
}
function overkord(){   // jag kör på en polis
 const f=hypot(P.vx||0,P.vz||0);if(P.park||f<4)return
 for(const e of enheter)if(e.typ===3&&!e.dod){const dx=e.x-P.x,dz=e.z-P.z,u=dx*cos(P.a)+dz*sin(P.a),v=dz*cos(P.a)-dx*sin(P.a);if(abs(u)<2.5&&abs(v)<1.15){skada(e,f>8?100:55);e.x+=P.vx*.12;e.z+=P.vz*.12;globalThis.KVhitPed?.(f)}}
}

// ---------------------------------------------------------------- nätet
const r1=v=>round(v*10)/10,r2=v=>round(v*100)/100,LIVS=[0,1,2,3]
const net=()=>stj||enheter.length?[stj,...enheter.slice(0,17).map(e=>[e.typ,e.nr,r1(e.x),r1(e.z),r1(e.y),r2(vin(e.a)),e.typ===3?e.dod?2:e.ser?1:0:e.hem||e.st==='tom'?0:1,e.sk||0])]:0
function tvatta(s){if(!Array.isArray(s)||s.length>18)return 0
 return [klamp(s[0]|0,0,3),...s.slice(1).filter(q=>Array.isArray(q)&&q.length===8&&q.every(v=>Number.isFinite(+v))).map(q=>[klamp(q[0]|0,1,3),klamp(q[1]|0,0,1e6),klamp(+q[2],-2e4,2e4),klamp(+q[3],-2e4,2e4),klamp(+q[4],-50,900),klamp(+q[5],-4,4),klamp(q[6]|0,0,2),klamp(q[7]|0,0,99)])]}
const andras=new Map()
function andraTick(dt){
 const finns=new Set()
 for(const o of globalThis.KVM?.snutar?.()||[]){
  finns.add(o.id);let m=andras.get(o.id);if(!m)andras.set(o.id,m=new Map());const kvar=new Set()
  for(const [typ,nr,x,z,y,a,fl,sk] of o.sn.slice(1)){kvar.add(nr);let q=m.get(nr);if(!q||hypot(q.x-x,q.z-z)>60){if(q)taBort(q);m.set(nr,q={nr,typ,x,z,y,a,fas:0,v:0,vx:0,vz:0,sk,fl,tx:x,tz:z,tt:nu()})}
   if(q.tx!==x||q.tz!==z){const h=max(.03,(nu()-q.tt)/1000);q.vx=klamp((x-q.tx)/h,-80,80);q.vz=klamp((z-q.tz)/h,-80,80);q.tx=x;q.tz=z;q.tt=nu()}else if(nu()-q.tt>400)q.vx=q.vz=0
   const s=min(.3,(nu()-q.tt)/1000),k=1-exp(-dt*11);q.x+=(x+q.vx*s-q.x)*k;q.z+=(z+q.vz*s-q.z)*k;q.y+=(y-q.y)*k;q.a+=vin(a-q.a)*k;q.v+=(hypot(q.vx||0,q.vz||0)-q.v)*k;q.fas+=q.v*dt*(q.v>3?2.2:3.2);if(fl===2&&q.fl!==2)q.dodT=nu();q.fl=fl
   if(sk!==q.sk){q.sk=sk;const p=(globalThis.KVM?.spelare||[]).find(p=>p.id===o.id);if(sk&&p){const h=typ===3?1.36:typ===2?-1:1.15,b=atan2(p.z-q.z,p.x-q.x),n=V(q.x+cos(b)*.7,q.y+h,q.z+sin(b)*.7);V3().streck(n,V(p.x+(random()-.5),p.y+1.1,p.z+(random()-.5)),false);V3().pang(V3().VAPNEN[4],n)}}}
  for(const [nr,q] of m)if(!kvar.has(nr)){taBort(q);m.delete(nr)}
 }
 for(const [id,m] of andras)if(!finns.has(id)){for(const q of m.values())taBort(q);andras.delete(id)}
}
function lyssna(){
 if(lyss||!X()?.on)return;lyss=true
 X().on(d=>{if(d.k!=='snut'||d.to!==X().me)return;const [n,s]=String(d.text||'').split(' ').map(Number),e=enheter.find(e=>e.nr===n);if(!e||!Number.isFinite(s)||e.typ===1||e.dod)return
  e.hp-=klamp(s,0,100);if(e.typ===3&&e.hp<=0)e.dod=nu()})
}

// ---------------------------------------------------------------- hur det ser ut
const KUB=new T.BoxGeometry(1,1,1),pool={1:[],2:[],3:[]}
function slaIhop(g,utom){   // en bil är många små delar: slå ihop dem som har samma färg så att den går fort att rita
 g.updateMatrixWorld(true);const m=new Map(),bort=[]
 g.traverse(o=>{if(!o.isMesh||utom.has(o)||Array.isArray(o.material))return;if(!m.has(o.material))m.set(o.material,[]);m.get(o.material).push(o);bort.push(o)})
 for(const [mat,l] of m){const p=[],n=[],u=[]
  for(const o of l){const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());q.applyMatrix4(o.matrixWorld);const P_=q.attributes.position,N=q.attributes.normal,U=q.attributes.uv
   const vand=o.matrixWorld.determinant()<0;for(let i=0;i<P_.count;i++){const j=vand?i-i%3+[0,2,1][i%3]:i;p.push(P_.getX(j),P_.getY(j),P_.getZ(j));n.push(N.getX(j),N.getY(j),N.getZ(j));u.push(U?U.getX(j):0,U?U.getY(j):0)}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));const k=new T.Mesh(G,mat);k.castShadow=true;g.add(k)}
 for(const o of bort)o.parent.remove(o)
}
function bygg(typ){
 const g=new T.Group()
 if(typ===1){const {m}=v70();slaIhop(m,new Set(m.userData.v70.bla));m.rotation.y=-PI/2;g.add(m);g.userData={m}}
 else if(typ===3){const r=globalThis.KVrider();r.dress(['#16233f','#141c30','#15161a','#16233f','polis...polismossa','0.0',['180.78.1.0.0','176.82.1.0.2','184.80.2.0.1'][floor(random()*3)]]);r.g.visible=true;return {typ,g:r.g,r}}
 else{   // helikoptern: nosen åt +x
  const L=c=>new T.MeshLambertMaterial({color:c}),vit=L(0xf1f3f4),bla=L(0x1c4fa8),gul=L(0xf2d21c),svart=L(0x191c20),glas=L(0x26333c),b=(x,y,z,l,h,w,m,rz=0)=>{const q=new T.Mesh(KUB,m);q.position.set(x,y,z);q.scale.set(l,h,w);q.rotation.z=rz;g.add(q);return q}
  b(.2,0,0,3.2,1.5,1.55,vit);b(1.9,-.12,0,.9,1.1,1.4,glas);b(1.55,.32,0,.9,.9,1.45,glas,-.5);b(.35,-.28,0,3.25,.34,1.6,bla);b(.35,-.05,0,3.24,.1,1.6,gul);b(.35,.3,0,1.2,.55,1.58,glas);b(-.5,.85,0,1.6,.35,.9,vit)
  b(-3.4,.32,0,4.4,.38,.42,vit);b(-3.4,.12,0,4.2,.08,.44,bla);b(-5.5,.85,0,.7,1.3,.12,bla,.35);b(-5.3,.35,0,.5,.1,1.5,vit)
  for(const s of [-1,1]){b(.1,-1.22,s*.95,3.4,.09,.09,svart);for(const x of [-.8,1])b(x,-.95,s*.85,.07,.6,.07,svart)}
  b(-.3,1.15,0,.16,.4,.16,svart);slaIhop(g,new Set())
  const rot=new T.Group();for(const v of [0,PI/2]){const q=new T.Mesh(KUB,svart);q.scale.set(9.4,.04,.26);q.rotation.y=v;rot.add(q)}rot.position.set(-.3,1.38,0);const sk=new T.Mesh(new T.CircleGeometry(4.7,28),new T.MeshBasicMaterial({color:0x22262a,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}));sk.rotation.x=-PI/2;rot.add(sk);g.add(rot)
  const st=new T.Group();for(const v of [0,PI/2]){const q=new T.Mesh(KUB,svart);q.scale.set(1.5,.12,.04);q.rotation.z=v;st.add(q)}st.position.set(-5.55,.7,.16);g.add(st)
  const lampa=new T.Mesh(new T.SphereGeometry(.14,8,6),new T.MeshBasicMaterial({color:0x2b62ff}));lampa.position.set(.2,-.85,0);g.add(lampa)
  // sökljuset: en ljus kon ner till marken
  const kon=new T.Mesh(new T.CylinderGeometry(.18,1,1,24,1,true).translate(0,-.5,0),new T.MeshBasicMaterial({color:0xfff4cf,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}));kon.frustumCulled=false
  const flack=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}));flack.rotation.x=-PI/2
  scen().add(kon,flack);g.userData={rot,st,lampa,kon,flack}}
 g.traverse(o=>{o.raycast=()=>{}});return {typ,g}
}
function modellen(q){if(!q.mod){q.mod=pool[q.typ].pop()||bygg(q.typ);q.mod.g.visible=true;scen().add(q.mod.g)}return q.mod}
function taBort(q){const m=q.mod;if(!m)return;m.g.visible=false;scen().remove(m.g);if(m.g.userData.kon)m.g.userData.kon.visible=m.g.userData.flack.visible=false;if(m.r)V3().hall(m.r,0);pool[q.typ].push(m);q.mod=null}
const ritade=new Set()
function rita(q,dt,fl){
 const {g,r}=modellen(q),t=nu(),u=g.userData;ritade.add(q)
 if(q.typ===1){g.position.set(q.x,q.y,q.z);const c=cos(q.a)*1.4,s=sin(q.a)*1.4,ny=golv(q.x+c,q.z+s,q.y+1.2),by=golv(q.x-c,q.z-s,q.y+1.2),lut=abs(ny-by)<2?atan2(ny-by,2.8):0;q.lut=(q.lut||0)+(lut-(q.lut||0))*min(1,dt*10);g.rotation.set(0,-q.a,q.lut,'YXZ');blink(u.m,!!fl)}
 else if(q.typ===2){g.position.set(q.x,q.y,q.z);g.rotation.set(0,-q.a,-min(.3,q.v*.005),'YXZ');u.rot.rotation.y+=dt*26;u.st.rotation.z+=dt*30;u.lampa.material.color.setHex(t%700<120?0xbcd2ff:0x12245a)
  const natt=A.natt(),x=q.lx??q.x,z=q.lz??q.z,y=golv(x,z,q.y),h=hypot(x-q.x,y-q.y+.85,z-q.z);u.kon.visible=u.flack.visible=!!fl;u.kon.position.set(q.x,q.y-.85,q.z);u.kon.scale.set(5,h,5);u.kon.quaternion.setFromUnitVectors(V(0,-1,0),V(x-q.x,y-q.y+.85,z-q.z).normalize());u.kon.material.opacity=.02+.1*natt;u.flack.position.set(x,y+.12,z);u.flack.scale.setScalar(5);u.flack.material.opacity=.05+.3*natt}
 else{
  const dod=q.dod||q.fl===2&&(q.dodT||1)
  globalThis.KVpose?.(r,q.x,q.z,q.y,PI/2-q.a,q.fas,min(1,q.v/1.6),q.v>3?.8:0)
  if(dod){const k=min(1,(t-dod)/420);g.rotation.x=-PI/2*k*k;g.position.y=q.y+.16*k;if(r.vapen)V3().hall(r,0)}
  else V3().hall(r,4,fl===1?atan2((q.e0?min_():q.y+1.2)-q.y-1.36,max(3,hypot(P.x-q.x,P.z-q.z))):-.5)
 }
}
function allaRita(dt){
 ritade.clear()
 for(const e of enheter)if(hypot(e.x-P.x,e.z-P.z)<(e.typ===3?160:420))rita(e,dt,e.typ===3?e.ser&&!e.hem?1:0:!e.hem&&e.st!=='tom')
 for(const m of andras.values())for(const q of m.values())if(hypot(q.x-P.x,q.z-P.z)<(q.typ===3?160:420))rita(q,dt,q.fl)
 for(const q of visade)if(!ritade.has(q))taBort(q)
 visade=new Set(ritade)
}
let visade=new Set()

// ---------------------------------------------------------------- ljudet: sirenerna och helikopterns rotor
let lj=null
function ljud(){
 const S=A.ljud(),ac=S?.ac;if(!ac||!S.out){if(lj)for(const g of [lj.s1,lj.s2,lj.h])g.gain.value=0;return}
 if(!lj||lj.ac!==ac){const siren=()=>{const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=1500;g.gain.value=0;o.connect(f).connect(g).connect(S.out);o.start();return [o,g]}
  const [o1,s1]=siren(),[o2,s2]=siren(),b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++){const t=(i/ac.sampleRate*12)%1;d[i]=(random()*2-1)*exp(-t*7)}
  const n=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain();n.buffer=b;n.loop=true;f.type='lowpass';f.frequency.value=420;h.gain.value=0;n.connect(f).connect(h).connect(S.out);n.start();lj={ac,o1,o2,s1,s2,h}}
 const alla=[...enheter.map(e=>[e,!e.hem&&e.st!=='tom']),...[...andras.values()].flatMap(m=>[...m.values()].map(q=>[q,q.fl===1]))],d=q=>hypot(q.x-P.x,q.z-P.z,q.typ===2?q.y-A.jag():0)
 const b=alla.filter(([q,p])=>q.typ===1&&p).map(([q])=>[d(q),q]).sort((a,b)=>a[0]-b[0]),h=min(1e9,...alla.filter(([q])=>q.typ===2).map(([q])=>d(q))),t=ac.currentTime,k=nu()/1000
 const niva=l=>l>400?0:.045/(1+(l/38)**2),ton=(o,q,i)=>{const p=(k*(i?1.05:1)+(q?q.nr*.37:0))%1.1;o.frequency.setTargetAtTime(i%2?600+500*sin(p*PI/1.1):p<.55?452:603,t,.012)}
 ton(lj.o1,b[0]?.[1],0);ton(lj.o2,b[1]?.[1],1);lj.s1.gain.setTargetAtTime(b[0]?niva(b[0][0]):0,t,.08);lj.s2.gain.setTargetAtTime(b[1]?niva(b[1][0])*.6:0,t,.08);lj.h.gain.setTargetAtTime(h>500?0:.9/(1+(h/45)**2),t,.1)
}

// ---------------------------------------------------------------- stjärnorna och minikartan
function hudTick(){
 if(!hud){const s=document.createElement('style');s.textContent='#vstjarnor{position:fixed;right:2.2vw;top:158px;z-index:4;pointer-events:none;font:34px/1 Arial;letter-spacing:3px;color:#ffffff38;text-shadow:0 2px 5px #000}#vstjarnor[hidden]{display:none}#vstjarnor b{color:#fff;font-weight:400}#vstjarnor.letar b{animation:vsblink .7s steps(2,start) infinite}@keyframes vsblink{50%{color:#ffffff40}}'
  document.head.append(s);hud=document.createElement('div');hud.id='vstjarnor';document.getElementById('hud').append(hud)}
 hud.hidden=!stj;if(hud.dataset.n!=stj){hud.dataset.n=stj;hud.innerHTML='<b>'+'★'.repeat(stj)+'</b>'+'★'.repeat(3-stj)}
 hud.className=stj&&!sedd?'letar':''
}
function karta(c,scale){   // minikartan är vriden så att framåt är uppåt
 if(!stj&&!enheter.length&&!andras.size)return
 const till=(x,z)=>{const dx=x-P.x,dz=z-P.z,b=atan2(dz,dx)-P.a-PI/2,r=scale*hypot(dx,dz);return [180+r*cos(b),180+r*sin(b),r]}
 c.save();c.beginPath();c.arc(180,180,158,0,PI2);c.clip()
 if(stj&&!sedd){const [u,v]=till(sist.x,sist.z);c.fillStyle='#3f7dff2b';c.strokeStyle='#8fb4ffb0';c.lineWidth=3;c.beginPath();c.arc(u,v,(20+min(95,borta*7))*scale,0,PI2);c.fill();c.stroke()}
 const l=[...enheter.map(e=>[e,true]),...[...andras.values()].flatMap(m=>[...m.values()].map(q=>[q,false]))],bl=nu()%560<280
 for(const [e,min] of l){if(e.dod||e.fl===2||e.hem)continue;let [u,v,r]=till(e.x,e.z)
  if(min&&stj){const R=(e.typ===2?60:SYN[stj])*scale,h=e.a-P.a-PI/2;c.fillStyle='#5b93ff38';c.beginPath();if(e.typ===2)c.arc(u,v,R,0,PI2);else{c.moveTo(u,v);c.arc(u,v,R,h-KON*.55,h+KON*.55)}c.fill()}
  if(r>150){const k=150/r;u=180+(u-180)*k;v=180+(v-180)*k}
  c.fillStyle=e.typ===3?'#6fa0ff':bl?'#ff3b30':'#2f6bff';c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(u,v,e.typ===3?5:e.typ===2?11:8.5,0,PI2);c.fill();c.stroke()
  if(e.typ===2){c.save();c.translate(u,v);c.rotate(nu()/120);c.beginPath();c.moveTo(-15,0);c.lineTo(15,0);c.moveTo(0,-15);c.lineTo(0,15);c.stroke();c.restore()}}
 c.restore()
}

let sistT=0
function frame(menu){
 if(!A||!scen()||!V3())return
 const t=nu(),dt=min(.05,(t-(sistT||t))/1000);sistT=t;lyssna()
 if(stj||enheter.length||forra){jakt(dt);overkord()}else forra={x:P.x,z:P.z}
 andraTick(dt);allaRita(dt);ljud();if(!menu)hudTick()
}
export const SNUT=globalThis.KVSNUT={init(a){A=a;P=a.P},frame,brott,traff,nara,slag,lador,net,tvatta,karta,slut,
 get stj(){return stj},get sedd(){return sedd},get borta(){return borta},get enheter(){return enheter},av:()=>nu()-avPolis<9000||stj>0,_test:{set varme(v){varme=v},set tre(v){tre=v},get tre(){return tre},andras}}
globalThis.KVbrott=brott
