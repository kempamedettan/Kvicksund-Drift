// Oskar 0.192: Hampus Nemi vid Stensjöpärlan och hans tre uppdrag.
// Del 1: hämta p-rullen på Coral Ivory. Jetski från bryggan (batar.js), stege upp på däcket, sjömän som letar efter en, kaptenen i tornet.
// Del 2: charma Bella på ICA före Olle. Uppdragstexten avslöjar inte hur man gör. Del 3: kör Hampus hem till Isak Wallin.
// Däcket har båtens egna koordinater: f framåt, r åt höger, h över vattnet (samma som KVS.local i world.js).
//
// Nätet (ci i myState): [klättrar, på uppdrag, [[nr,f,r,vinkel,läge,slag,träff,uppe]…]]. Sjömännens rundor räknas ur rummets klocka, så alla ser
// dem på samma ställe. Den som en sjöman jagar skickar var han är. Värden startar fartyget (meddelandet coral).
import {GRABBAR} from './grabbar.js'   // William 0.227
import * as T from './three.js'
import {BAT} from './batar.js'
import {GOONER} from './gooner.js'   // Isak: "Hjälp en gooner", hans uppdrag nummer fyra (del 4)

// ---------------------------------------------------------------- siffrorna
export const LON=1000                          // för p-rullen
const HAMPUS=[-12.2,-437.5,-3.03],HEMMA=[...HAMPUS]   // x, z, vinkel: där han är just nu, och platsen precis innanför infarten till innergården
// Hampus dörr: andra från höger på huset vid infarten (sett från gården). [x, z] vid dörren och riktningen rakt ut från den
const PORT=[-21.64,-447.94],PORTUT=[0.9963,-0.0864]
// promenaden på innergårdens gräs: [x, z, sekunder han står där, vinkel]. Räknas ur rummets klocka, så alla ser honom på samma ställe
const STROSA=[[...HEMMA.slice(0,2),16,HEMMA[2]],[-11.6,-430.5,6,1.2],[-10.2,-421,9,.6],[-5,-426.5,8,-2],[-11.4,-431.5,3,-2.8]],STROSFART=1.1
const STEGE=6.03,TSTEGE=[-28.25,-4.3]          // stegarna på skrovet (båda sidor) och stegen upp till kaptenens brygga [f,r]
const DACK=4.62,UPP=12.78                      // däckets och bryggans höjd
const SYN={langd:8.5,vinkel:.7,nara:1.2,tid:1.5}// så långt och brett (rad åt varje håll) ser en sjöman, och sekunder tills han är säker på 6 m
const JAGA=4.75,TAPPAR=6                       // hans fart, och sekunder utan att se dig innan han ger upp
const KAPTEN={liv:12,slag:1.9,sikta:.5,fart:2.2,nere:30}
const FAILTID=4600                             // så länge visas MISSION FAILED (ms)
const BAR={lyft:.95,lyftfart:.75,gang:1.55}      // hur högt och fort de lyfter, och hur fort de går med en (m/s)
const VANTA=1.5,FORBI=350                      // sekunder från att man tar uppdraget tills fartyget är på väg (framme på 1–2 minuter). Så långt förbi bron är det för sent
const LON3=500,ISAK={vag:[-1193,-1375],dorr:[-1162.6,-1357.1],hus:[-1165.5,-1358.8]}   // tredje uppdraget: var man släpper av, utanför dörren och dörren själv
const DANS=[1,9],DANSTID=9                    // vilka emotes som charmar Bella, och hur många sekunder det tar sammanlagt
const TITTA=3,NUGGAR=4,OLLEFART=1.55           // så länge orkar hon titta åt gången, så många dubbelnuggar behöver Olle, och hans fart
const {cos,sin,atan2,hypot,PI,min,max,abs,exp,sign,floor,round,random}=Math

// ---------------------------------------------------------------- däcket: allt man kan gömma sig bakom. [sort, f, r, längd, bredd, höjd, färg]
const RD=0xc0392b,BL=0x2e86c1,GU=0xe0a526,GR=0x1e8449,OR=0xd35400,GA=0x7d8b91
const LAST=[
 // akterdäcket: mitten är fri så att det går att landa en bil, och det går att smyga på utsidan av det mesta
 ['cont',-22.6,3.1,5.6,2.4,2.6,BL],['bat',-23.4,-2.9,5.4,2.2,2.1,0xe9e4d6],['hus',-17,-4.2,2.3,2,2.35,0xf2f1ec],['lada',-16.2,3,1.8,1.6,1.5,0x9b7446],['lada',-17.4,4.6,1.5,1.2,1.5,0x8a6a3c],
 ['cont',-11.6,-3.1,5.6,2.4,2.6,GU],['bat',-11,3.2,5.6,2.2,2.1,0x9fc0c9],['hus',-6.6,4.1,1.9,2,2.35,0xf2f1ec],['lada',-5.4,-2.4,1.8,1.6,1.5,0x9b7446],['lada',-6,-4.6,1.4,1.2,1.5,0x8a6a3c],
 ['cont',-1.2,3.1,5.6,2.4,2.6,GR],['bat',-1.2,-3.1,5.4,2.2,2.1,0xb8564a],['lada',3.4,2.6,1.8,1.6,1.5,0x9b7446],['hus',3.3,-2.7,1.9,1.9,2.35,0xf2f1ec],['lada',8.8,-2.5,1.8,1.7,1.5,0x8a6a3c],['hus',9.2,3.1,2.2,2,2.35,0xf2f1ec],
 // fördäcket: en labyrint
 ['cont',15.2,-3.9,5.9,2.4,2.6,RD],['bat',15.2,0,5.7,2.2,2.1,0xd8c9a4],['cont',15.2,3.9,5.9,2.4,5.2,GR],
 ['hus',21,-3.9,2.4,2.3,2.35,0xf2f1ec],['lada',24.4,-3.9,1.9,2,1.5,0x9b7446],['cont',22.6,0,5.9,2.4,5.2,OR],['cont',22.6,3.9,5.9,2.4,2.6,GA],
 ['cont',30,-3.9,5.9,2.4,5.2,BL],['cont',30,0,5.9,2.4,2.6,GU],['bat',30,3.8,5.6,2.2,2.1,0xb8564a]]
const UPPE=[[-31.2,-1,.8,4.2],[-36.4,-3.6,1.5,2],[-37.6,3.6,1,2.6]]   // instrumentbordet, kartbordet och soffan i kaptenens hytt
const DORR=[3.6,.7],RULLE=[-36.4,-3.6]
const bredd=f=>f<27?6:6*max(0,1-((f-27)/16.4)**2)
// går det att stå på (f,r)? p = hur bred man är
function fritt(up,f,r,p=.25){
 if(up){
  if(f>-30.35)return f<-28.5-p*.3&&abs(r)<5.65-p&&f>-30.35+p*.5||abs(r-DORR[0])<DORR[1]-p*.5&&f<-28.7
  if(f>-30.95)return abs(r-DORR[0])<DORR[1]-p*.5
  return f>-38.4+p&&abs(r)<5.8-p&&!UPPE.some(([a,b,l,w])=>abs(f-a)<l/2+p&&abs(r-b)<w/2+p)}
 return f>-28.2+p&&f<34.4-p&&abs(r)<min(5.55,bredd(f)-.2)-p&&!LAST.some(([,a,b,l,w])=>abs(f-a)<l/2+p&&abs(r-b)<w/2+p)}
const sikt=(up,f,r,F,R)=>{const l=hypot(F-f,R-r),n=Math.ceil(l/.25);for(let i=1;i<n;i++)if(!fritt(up,f+(F-f)*i/n,r+(R-r)*i/n,-.05))return false;return true}
const gangfri=(up,f,r,F,R)=>{const l=hypot(F-f,R-r),n=Math.ceil(l/.2);for(let i=1;i<=n;i++)if(!fritt(up,f+(F-f)*i/n,r+(R-r)*i/n,.24))return false;return true}
// vägen över däcket: avståndet från varje ruta (0,5 m) till målet
const NF=148,NR=24,F0=-39,R0=-6,ruta=(f,r)=>[max(0,min(NF-1,floor((f-F0)*2))),max(0,min(NR-1,floor((r-R0)*2)))],mitt=(i,j)=>[F0+(i+.5)/2,R0+(j+.5)/2]
const fria=[0,1].map(up=>Uint8Array.from({length:NF*NR},(_,k)=>fritt(up,...mitt(floor(k/NR),k%NR),.22)?1:0))
function karta(up,f,r){
 const d=new Int16Array(NF*NR).fill(-1),k=[],[i,j]=ruta(f,r),V=fria[up?1:0]
 for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<NF&&v<NR&&V[u*NR+v]&&d[u*NR+v]<0){d[u*NR+v]=abs(a)+abs(b);k.push(u*NR+v)}}
 for(let n=0;n<k.length;n++){const c=k[n],u=floor(c/NR),v=c%NR;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const s=u+a,t=v+b,q=s*NR+t;if(s>=0&&t>=0&&s<NF&&t<NR&&V[q]&&d[q]<0){d[q]=d[c]+1;k.push(q)}}}
 return d}
// nästa punkt på vägen från (f,r) mot målet i kartan
function steg(d,f,r){const [i,j]=ruta(f,r);let b=null,m=d[i*NR+j]<0?1e4:d[i*NR+j]
 for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const u=i+a,v=j+c;if(u<0||v<0||u>=NF||v>=NR)continue;const q=d[u*NR+v];if(q<0||q>=m)continue;if(a&&c&&(d[u*NR+j]<0||d[i*NR+v]<0))continue;m=q;b=mitt(u,v)}
 return b}

// ---------------------------------------------------------------- läget
let A=null,P=null,T0=0,byggt=false,hampus=null,klatt=null,fort=null,vantar=0,frågat=0,sagtHytt=false,smsT=0
let del=0;try{del=max(0,min(3,parseInt(localStorage.getItem('kvd.hampus'))||0))}catch{}   // hur många av hans uppdrag man har klarat
let failT=0,failat=false
let inne=true,knackT=0,knackN=0,utvag=null,utI=0   // Hampus är inne tills man knackar på hans dörr
const BANJO='Vafan, min banjo kommer torka'
const spara=()=>{try{localStorage.setItem('kvd.hampus',del)}catch{}}
const S=()=>globalThis.KVS,klocka=()=>globalThis.KVM?.now?.()??Date.now(),nu=()=>performance.now(),andra=()=>globalThis.KVM?.spelare||[]
const avst=(x,z)=>hypot(P.x-x,P.z-z),vrid=v=>atan2(sin(v),cos(v))
const ut=(f,r,q=S().pose())=>[q.x+cos(q.a)*f-sin(q.a)*r,q.z+sin(q.a)*f+cos(q.a)*r]
const uppe=()=>!!P.ship&&(P.level||0)>5.6
const U1=()=>{const U=A.uppdrag();return U?.del===1?U:null},U2=()=>{const U=A.uppdrag();return U?.del===2?U:null},U3=()=>{const U=A.uppdrag();return U?.del===3?U:null}

// ---------------------------------------------------------------- att gå på fartyget (walkSurface i game.js)
function walk(x,z){
 const [f,r]=S().local(x,z),up=uppe()
 if(fritt(up,f,r))return {x,z,roadId:-1,level:up?UPP-DACK:0,under:false,strand:up}
 // hoppar man över relingen hamnar man i vattnet
 if(!up&&(P.jumpY||0)>.45&&f>-28&&f<34&&abs(r)>min(5.55,bredd(f)-.2)-.3){const [u,v]=ut(f,sign(r)*(bredd(f)+.95));return {x:u,z:v,roadId:-1,level:-1.2-A.mark(u,v),under:false,strand:true,djupt:true,overbord:true}}
 return null}
// skrovet är en vägg för den som simmar eller kör båt
const vagg=(x,z,m=.35)=>{const s=S();if(!s?.active||abs(x-s.x)>52||abs(z-s.z)>52)return false;const [f,r]=s.local(x,z);return abs(f)<43+m&&abs(r)<bredd(f)+m}
function slapp(){if(fort){fort.b.v=min(2,S()?.v||0);fort=null}}
// lämnar fartyget. En bil på däcket går inte att få med sig
function av(){
 const bil=P.park&&!P.park.gone&&S()?.active&&S().on(P.park.x,P.park.z);P.ship=null;slapp()
 if(bil){A.bilBorta();A.notify('Bilen följde med Coral Ivory · Micke kan köra fram den',4)}}
function kasta(f,s,h,kap){
 const [x,z]=ut(f,s*(bredd(f)+.65)),a=S().pose().a+s*PI/2,v=S().v,c=S().pose().a;av()
 Object.assign(P,{x,z,roadId:-1,strand:true,djupt:true,under:false,swim:false,jumpV:0,knock:0,emote:null,hits:[]});P.level=-1.2-A.mark(x,z);P.jumpY=h+.3   // figuren reser sig i luften, så fötterna börjar lägre än där han låg
 A.ragdoll({vx:cos(a)*1.5+cos(c)*v,vz:sin(a)*1.5+sin(c)*v,vy:.6,y:P.jumpY})
 const hade=A.har('prulle');if(hade)A.ta('prulle')
 if(U1())misslyckas(kap?'Kaptenen':'Sjömännen',hade)
 for(const q of FOLK)if(q.egen){q.lage='hem';q.syn=0}}

// MISSION FAILED: man ligger i vattnet en stund, sedan står man hos Hampus igen
function misslyckas(vem,hade){
 A.avsluta();failat=true
 failT=nu()+FAILTID;const d=skylt();d.querySelector('p').textContent=vem+' kastade dig överbord'+(hade?' och tog tillbaka p-rullen':'');d.style.opacity=1}
let skyltEl=null
function skylt(){
 if(skyltEl)return skyltEl
 const d=skyltEl=document.createElement('div');d.id='kvfail';d.style.cssText='position:fixed;inset:0;z-index:60;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(#0000 20%,#0009);opacity:0;transition:opacity .5s;text-align:center;color:#fff;font-family:inherit;text-shadow:0 3px 14px #000'
 d.innerHTML='<h2 style="margin:0;font-size:clamp(38px,8vw,96px);font-weight:900;letter-spacing:.04em;color:#e5392f">MISSION FAILED</h2><p style="margin:.4em 0 0;font-size:clamp(15px,2vw,22px);font-weight:600"></p>';document.body.appendChild(d);return d}
function tillHampus(){
 inne=false;knackT=0;utvag=null
 Object.assign(HAMPUS,HEMMA)
 failT=0;skylt().style.opacity=0;klatt=null
 const [x,z]=HAMPUS;A.stall(x+1.9*sin(HAMPUS[2]),z+1.9*cos(HAMPUS[2]),atan2(-cos(HAMPUS[2]),-sin(HAMPUS[2])))
 if(BAT.jet&&!BAT.upptagen(BAT.jet))BAT.hem(BAT.jet)
 sag({b:hampus},BANJO,5000);A.notify('Hampus: "'+BANJO+'"',5)}

// ---------------------------------------------------------------- klättra och bli buren: P följer punkterna [f,r,h] på fartyget
function rorelse(typ,vag,fart,klar,extra){klatt={typ,vag,i:0,p:[...vag[0]],fart,klar,...extra};Object.assign(P,{walkV:0,sideV:0,jumpY:0,jumpV:0,swim:false,djupt:false,emote:null,punch:null,kbx:0,kbz:0});A.tom()}
// stegen: W upp och S ner. vag går nerifrån och upp. klar(ände) körs när man når toppen (1) eller botten (-1)
function pa(vag,uppifran,klar,yaw){
 let l=0;const m=vag.map((q,i)=>i?l+=hypot(q[0]-vag[i-1][0],q[1]-vag[i-1][1],q[2]-vag[i-1][2]):0),h=vag[1][2]-vag[0][2]
 rorelse('stege',vag,1.9,klar,{m,l,s:uppifran?l-.35:min(.35,l/2),yaw,hand:true});A.notify('W klättra upp · S klättra ner',3)}
function stegen(dt){
 const k=klatt,v=A.upp();k.s+=v*(v>0?1.9:2.4)*dt;k.gar=v
 const s=max(0,min(k.l,k.s));let i=1;while(i<k.m.length-1&&k.m[i]<s)i++;const t=(s-k.m[i-1])/(k.m[i]-k.m[i-1]||1);k.p=k.vag[i-1].map((q,n)=>q+(k.vag[i][n]-q)*t)
 return k.s>=k.l?1:k.s<=0?-1:0}
function klattrar(dt){   // svarar true när den styr spelaren (walkTick i game.js)
 if(!klatt)return false
 if(!S()?.active||P.rag){klatt=null;return false}
 const k=klatt,ande=k.hand?stegen(dt):0;let kvar=k.hand?0:dt   // tid kvar av bildrutan. En punkt kan ha egen fart: [f,r,h,fart]
 while(kvar>0&&k.i<k.vag.length-1){const v4=k.vag[k.i+1],m=v4.slice(0,3),v=v4[3]||k.fart,d=m.map((q,i)=>q-k.p[i]),l=hypot(...d);if(hypot(d[0],d[1])>.15&&k.i<(k.sving??99))k.riktn=atan2(d[1],d[0]);if(l<=kvar*v){k.p=m;k.i++;kvar-=l/v}else{k.p=k.p.map((q,i)=>q+d[i]/l*kvar*v);kvar=0}}
 if(k.sving!=null&&k.i>=k.sving)k.riktn=k.ut
 const [f,r,h]=k.p,[x,z]=ut(f,r);P.x=x;P.z=z;P.roadId=-1;P.strand=true;P.djupt=P.swim=false;P.dack=null;P.jumpY=0;P.vx=P.vz=0;P.level=h-A.mark(x,z);P.step+=dt*5;P.chase=5.6;if(k.hand)k.riktn=null
 if(k.av){   // kameran följer snett bakom han som bär
  const v=S().pose().a,y=v+k.riktn;P.a=v+k.av.a+PI/2;k.kam??=k.kam0;k.kam+=vrid(y+.35-k.kam)*(1-exp(-dt*2.2));P.camA=vrid(k.kam-P.a);P.look=.12}
 else if(k.yaw!=null)P.a=S().pose().a+k.yaw
 P.chase=kamera(P.chase)
 if(k.hand?ande:k.i>=k.vag.length-1){klatt=null;k.klar(ande)}
 return true}
function uppPa(s){   // från jetskin eller vattnet upp på däcket
 const b=P.dack;if(b&&b.agare==='mig'){fort={b,s};b.kor=null}
 BAT.av();P.ship=S().pose()
 skrovstege(s,false)}
function skrovstege(s,uppifran){pa([[STEGE,s*6.35,.1],[STEGE,s*6.35,DACK+.5],[STEGE,s*4.95,DACK]],uppifran,e=>{if(e<0)return iVattnet(s);P.level=0;P.strand=false;A.notify(U1()?'Du är ombord · akta dig för sjömännen':'Ombord på Coral Ivory',3)},-s*PI/2)}
function iVattnet(s){
  const b=fort?.s===s?fort.b:null,[x,z]=ut(STEGE,s*7.1);av();P.x=x;P.z=z;P.level=-1.2-A.mark(x,z);P.strand=P.djupt=P.swim=true;P.yta=0
  if(b)BAT.ta(b)}
function torn(upp){
 const [f,r]=TSTEGE;pa([[-27.6,r,DACK],[f,r,DACK+.35],[f,r,UPP+.3],[-29.3,r,UPP]],!upp,e=>{P.level=e>0?UPP-DACK:0;P.strand=e>0},PI)}
// en sjöman (eller kaptenen) bär en till relingen
function bar(q){
 const up=uppe(),[f,r]=S().local(P.x,P.z),h=up?UPP:DACK,v=[[f,r,h],[f,r,h+.05,.07],[f,r,h+BAR.lyft,BAR.lyftfart]];let F=f,R=r
 const K=new Int16Array(NF*NR).fill(-1),k=[],bak=new Map(),[i,j]=ruta(f,r),V=fria[up?1:0];K[i*NR+j]=0;k.push(i*NR+j);let mal=-1   // k = kö, bak = vägen tillbaka
 for(let n=0;n<k.length&&mal<0;n++){const c=k[n],u=floor(c/NR),w=c%NR,[a,b]=mitt(u,w);if(abs(b)>4.7&&(!up||a>-30.2)&&a<27){mal=c;break}
  for(const [s,t] of [[0,1],[0,-1],[1,0],[-1,0]]){const g=u+s,e=w+t,y=g*NR+e;if(g>=0&&e>=0&&g<NF&&e<NR&&V[y]&&K[y]<0){K[y]=1;bak.set(y,c);k.push(y)}}}
 if(mal>=0){const l=[];for(let c=mal;c!=null;c=bak.get(c))l.push(c);for(const c of l.reverse().slice(1)){[F,R]=mitt(floor(c/NR),c%NR);v.push([F,R,h+BAR.lyft])}}
 const s=sign(R)||1;v.push([F,s*4.95,h+BAR.lyft]);const sving=v.length-1;v.push([F,s*4.6,h+1.1,.55],[F,s*6.65,h+1.3,2.6])   // tar sats och släpper över relingen
 q.lage='bar';P.knock=0;P.emote=null;P.hits=[]
 A.slagljud();rorelse('buren',v,BAR.gang,()=>kasta(F,s,h+1.3,q.kapten),{kam0:P.a+(P.camA||0),av:q,sving,ut:s*PI/2,riktn:atan2(r-q.r,f-q.f)})}

// ---------------------------------------------------------------- sjömännen. Varje runda: punkter [f,r], och hur fort han går
const RUNDA=[
 [[[-26.8,.3],[10.8,.3]],1.35],
 [[[11.6,-4.6],[11.6,4.6]],1],
 [[[11.8,1.95],[33.6,1.95],[33.6,-1.95],[11.8,-1.95]],1.3,true],
 [[[-15.1,-1.3],[-7.9,-1.3],[-7.9,-4.85],[-15.1,-4.85]],1.05,true],
 [[[-26.9,4.6],[-26.9,-1.3]],.9],
 [[[-4.8,1.4],[2,1.4],[2,4.85],[-4.8,4.85]],1.05,true],
 [[[18.9,-4.6],[18.9,4.6]],1.1]].map(([p,v,runt])=>{   // legs: [t0,t1,från,till] med en paus i varje hörn
  const l=runt?[...p,p[0]]:[...p,...p.slice(0,-1).reverse()],b=[];let t=0
  for(let i=1;i<l.length;i++){const d=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])/v;b.push([t,t+d,l[i-1],l[i]]);t+=d;b.push([t,t+2.2,l[i],l[i]]);t+=2.2}
  return {b,T:t}})
const NAMN=['Rolle','Sixten','Bosse','Uffe','Janne','Kjelle','Roger']
const FOLK=RUNDA.map((q,i)=>({nr:i,namn:NAMN[i],runda:q,f:0,r:0,a:0,lage:null,syn:0,liv:3}))
const KAP={nr:FOLK.length,namn:'Kaptenen',kapten:true,f:-32.4,r:-1.2,a:0,lage:null,syn:0,liv:KAPTEN.liv};FOLK.push(KAP)
function runda(q){   // var han är på sin runda just nu
 if(q.kapten){const t=klocka()/1000%23;return [-32.4,-1.2,.12*sin(t)+(t>16&&t<19.5?-.9:0),0]}
 const t=(klocka()/1000+q.nr*7.3)%q.runda.T,l=q.runda.b,i=l.findIndex(b=>t<b[1]),[t0,t1,a,b]=l[i],k=(t-t0)/(t1-t0),n=l[(i+1)%l.length]
 if(a===b){const fr=l[(i-1+l.length)%l.length],v0=atan2(fr[3][1]-fr[2][1],fr[3][0]-fr[2][0]),v1=atan2(n[3][1]-n[2][1],n[3][0]-n[2][0]);return [a[0],a[1],v0+vrid(v1-v0)*k+(abs(vrid(v1-v0))<2?.5*sin(k*2*PI):0),0]}   // vänder sig och tittar runt
 return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,atan2(b[1]-a[1],b[0]-a[0]),1]}
const ROP=['HALLÅ! Stanna där!','Fripassagerare!','Vad gör du på vår båt?!','Ta honom, grabbar!','Överbord med dig!']
const sag=(q,t,ms=2600)=>globalThis.KVspeak?.(q.b||hampus,t,ms)
function larma(q){if(q.lage==='nere'||q.lage==='bar'||q.lage==='jaga')return;q.lage='jaga';q.egen=true;q.sag=nu();q.syn=1}
function flytta(q,F,R,fart,dt,up){
 let m=[F,R];if(!gangfri(up,q.f,q.r,F,R)){if(!q.karta||nu()-q.kartT>300){q.karta=karta(up,F,R);q.kartT=nu()}m=steg(q.karta,q.f,q.r)||m}
 const d=hypot(m[0]-q.f,m[1]-q.r),l=min(d,fart*dt);if(d>.01){const w=atan2(m[1]-q.r,m[0]-q.f),f=q.f+cos(w)*l,r=q.r+sin(w)*l;q.f=f;q.r=r;q.a+=vrid(w-q.a)*(1-exp(-dt*10))}
 q.ga=fart>2?2:1;return hypot(F-q.f,R-q.r)}
// han som bär går bakom en, vänd dit han ska
function hall(q,dt){
 const k=klatt,[f,r]=k.p,up=!!q.kapten;q.a+=vrid(k.riktn-q.a)*(1-exp(-dt*5));const F=f-cos(q.a)*.5,R=max(-5.05,min(5.05,r-sin(q.a)*.5)),d=hypot(F-q.f,R-q.r),m=min(1,dt*9)
 q.f+=(F-q.f)*m;q.r+=(R-q.r)*m;q.ga=k.i>=2&&k.i<k.sving?4:3}
let upptackt=0
function sjoman(q,dt,p){   // p = [f,r] om man är på däcket och på uppdrag, annars null
 const t=nu()
 if(!q.egen){[q.f,q.r,q.a,q.ga]=runda(q);q.liv=3}
 if(q.lage==='nere'){q.ga=0;if(t>q.till){q.lage=p?'jaga':'hem';q.sag=t;q.liv=3}return}
 if(q.lage==='bar'){if(klatt?.av===q)hall(q,dt);else{q.lage='hem'}return}
 const d=p?hypot(p[0]-q.f,p[1]-q.r):99
 let ser=false
 if(p&&d<SYN.langd){const w=abs(vrid(atan2(p[1]-q.r,p[0]-q.f)-q.a));ser=(d<SYN.nara||w<SYN.vinkel||q.lage==='jaga'&&w<1.9)&&sikt(false,q.f,q.r,...p)}
 if(q.lage==='jaga'){
  if(ser)q.sag=t
  if(!p||t-q.sag>TAPPAR*1000){q.lage='hem';q.syn=0;if(p)sag(q,'Vart tog han vägen?');return}
  if(t-(q.hitAt||0)<500){q.ga=0;return}
  if(flytta(q,...p,JAGA,dt,false)<.95&&!klatt&&!P.rag&&!((P.jumpY||0)>1.4))bar(q)
  return}
 if(q.lage==='hem'){const m=runda(q);if(flytta(q,m[0],m[1],2.2,dt,false)<.5){q.egen=false;q.lage=null}}
 // ögonen: det tar en stund innan han är säker, och längre tid ju längre bort man är
 q.syn=ser?q.syn+dt/SYN.tid*(d<3?2.6:min(1.6,6/d))*((P.jumpY||0)>.3?1.4:1):max(0,q.syn-dt*.55)
 upptackt=max(upptackt,q.syn)
 if(ser&&q.syn>.25&&!q.egen){const w=atan2(p[1]-q.r,p[0]-q.f);q.a+=vrid(w-q.a)*min(.9,q.syn)}
 if(q.syn>=1){larma(q);sag(q,ROP[random()*ROP.length|0]);A.larm();for(const o of FOLK)if(!o.kapten&&o!==q&&hypot(o.f-q.f,o.r-q.r)<9)larma(o)}
}
function kapten(q,dt,p){   // p = [f,r] om man är uppe på bryggan
 const t=nu()
 if(!q.egen){[q.f,q.r,q.a,q.ga]=runda(q)}
 if(q.lage==='nere'){q.ga=0;if(t>q.till){q.lage=p?'slass':'hem';q.liv=KAPTEN.liv;if(p)sag(q,'Aj ... nu är jag riktigt arg!')}return}
 if(q.lage==='bar'){if(klatt?.av===q)hall(q,dt);else q.lage='hem';return}
 if(q.lage==='hem'){if(p)q.lage='slass';else if(flytta(q,-32.4,-1.2,1.6,dt,true)<.3){q.lage=null;q.egen=false}if(t-(q.sist||0)>8000)q.liv=KAPTEN.liv;return}
 if(!p){if(q.lage==='slass')q.lage='hem';return}
 const [f,r]=p,d=hypot(f-q.f,r-q.r),inne=f<-30.6
 if(!q.lage){if(!inne&&!(d<4&&sikt(true,q.f,q.r,f,r)))return;q.lage='slass';q.egen=true;q.nasta=t+1100;sag(q,'Vad gör DU på min brygga?!',3000)}
 if(P.rag||klatt)return
 if(P.knock>0){q.ga=0;q.sikt=0;if(!q.vann){q.vann=t;sag(q,'Haha! Ut med dig!')}if(t-q.vann>1300){if(flytta(q,f,r,2,dt,true)<1)bar(q)}return}
 q.vann=0
 q.f=q.f+(q.kf||0)*dt;q.r=q.r+(q.kr||0)*dt;if(!fritt(true,q.f,q.r,.24)){q.f-=(q.kf||0)*dt;q.r-=(q.kr||0)*dt}const e=exp(-dt*7);q.kf=(q.kf||0)*e;q.kr=(q.kr||0)*e
 if(t-(q.hitAt||0)<120||q.sikt)q.ga=0;else if(d>1.15)flytta(q,f,r,q.gard>t?1.2:KAPTEN.fart,dt,true);else{q.ga=0;q.a+=vrid(atan2(r-q.r,f-q.f)-q.a)*(1-exp(-dt*9))}
 // han måttar först (armen bakåt), så att man hinner backa undan
 if(q.sikt){if(t>q.sikt){q.sikt=0;q.pu={s:q.hand,t0:t,klar:false}}}
 else if(d<1.5&&t>q.nasta&&!q.pu){q.hand=q.hand===-1?1:-1;q.sikt=t+KAPTEN.sikta*1000;q.nasta=t+KAPTEN.slag*1000*(.8+random()*.5)}
 if(q.pu){const k=(t-q.pu.t0)/1000;if(!q.pu.klar&&k>.1){q.pu.klar=true;q.sist=t;const w=abs(vrid(atan2(r-q.r,f-q.f)-q.a));if(d<1.6&&w<1.1){const [x,z]=ut(q.f,q.r);A.traffad('Kaptenen',x,z,q.pu.s)}}if(k>.42)q.pu=null}
}
// spelarens slag (punchTick i game.js). Svarar true om det träffade
function slag(side){
 if(!P.ship||klatt)return false
 const up=uppe(),[f,r]=S().local(P.x,P.z),a=vrid(P.a-S().pose().a),t=nu();let q=null,b=1.75
 for(const o of FOLK){if(!!o.kapten!==up||o.lage==='nere'||o.lage==='bar')continue;const d=hypot(o.f-f,o.r-r);if(d<b&&(d<.3||cos(atan2(o.r-r,o.f-f)-a)>.5)){b=d;q=o}}
 if(!q||!U1())return false
 if(q.fjarr){globalThis.KVM?.x?.send(q.fjarr,'kslag',String(q.nr));return true}
 q.egen=true;q.sist=t
 if(q.kapten){
  if(!q.lage||q.lage==='hem')q.lage='slass'
  if(q.gard>t){if(!q.sagt||t-q.sagt>4000){q.sagt=t;A.notify('Kaptenen blockerar · backa och vänta',1.8)}return true}
  q.serie=(q.serie||[]).filter(v=>t-v<1600);q.serie.push(t);if(q.serie.length>=4){q.serie=[];q.gard=t+1300;q.nasta=min(q.nasta,t+350)}}
 skada(q,atan2(q.r-r,q.f-f),side);return true}
function skada(q,w,side){
 const t=nu();q.hitAt=t;q.hside=side;q.kf=cos(w)*2.6;q.kr=sin(w)*2.6;if(q.kapten){q.kf*=.45;q.kr*=.45}else q.pu=null   // kaptenen låter sig inte avbrytas
 if(--q.liv<=0){q.lage='nere';q.sikt=0;q.nereT=t;q.till=t+(q.kapten?KAPTEN.nere:9)*1000;q.gard=0;if(q.kapten)A.notify('Kaptenen är nere! Ta p-rullen på kartbordet innan han vaknar',4)}
 else if(!q.kapten)larma(q)}

// ---------------------------------------------------------------- Bella på ICA (del 2). Hon går runt i butiken, och Olle försöker charma henne med dubbelnugge
// Platserna i butikens mått [f, r, åt vilket håll hon tittar]. Den sista är kassan, dit bara Olle går.
const STOPP=[[-10,-9.5,0],[-2,-9.4,0],[0,-6.75,PI],[-9,-6.75,0],[-7,-4.25,PI],[1,-4.3,0],[-11,-2,0],[7,-2,PI],[5.3,-7.9,PI/2]],KASSA=STOPP.length-1
const BELLA={namn:'Bella',k:0,st:['#d4574f','#2f4468','#f2f2f2',null,null,'18.0','170.62.1.1.0.1.1.1.2'],fran:3,till:3,vag:null,i:0,vantar:4,titta:0,trott:false}
const OLLE={namn:'Olle',k:0,st:GRABBAR.Olle,lage:'',t:0,plats:KASSA,vag:null,i:0}
const REPLIK=['Hej ... känner vi varandra?','Jag handlar bara lite, faktiskt.','Det krävs lite mer än snack.','Haha, är det där allt du kan?']
const OLLSNACK=['Bella! Vill du ha en dubbelnugge?','En till dubbelnugge, bara för dig!','Dubbelnugge nummer tre, varsågod!','Sista dubbelnuggen, Bella. Vad säger du?'],BELLSNACK=['Åh, tack Olle!','Mm, vad gott!','Du är ju snäll, Olle!','']
let butik=null,omT=0
const vagar=new Map()   // gångvägen mellan två platser räknas ut en gång
function vagen(a,b){
 const n=min(a,b)*20+max(a,b);if(!vagar.has(n))vagar.set(n,gangvag(...butik[min(a,b)],...butik[max(a,b)]))
 const v=vagar.get(n);return a<=b?v:[...v].reverse()}
// ett steg längs vägen. Svarar true när man är framme
function framat(q,v,dt){
 let kvar=v*dt;while(kvar>0&&q.i<q.vag.length){const [x,z]=q.vag[q.i],d=hypot(x-q.x,z-q.z);if(d>.02)q.a+=vrid(atan2(x-q.x,z-q.z)-q.a)*(1-exp(-dt*8));if(d<=kvar){q.x=x;q.z=z;q.i++;kvar-=d}else{q.x+=(x-q.x)/d*kvar;q.z+=(z-q.z)/d*kvar;kvar=0}}
 q.ga=1;return q.i>=q.vag.length}
function stegra(q,dt){q.fas=(q.fas||0)+dt*6;q.gk=(q.gk||0)+((q.ga||0)-(q.gk||0))*(1-exp(-dt*9));ga(q.b,q.fas,q.gk*.7);q.b.g.position.set(q.x,A.golv(q.x,q.z),q.z);q.b.g.rotation.y=q.a}
const mot=(q,x,z,dt)=>{q.a+=vrid(atan2(x-q.x,z-q.z)-q.a)*(1-exp(-dt*6))}
function nytt(q){let n=q.till;while(n===q.till)n=random()*KASSA|0;q.fran=q.till;q.till=n;q.vag=vagen(q.fran,n);q.i=0;q.titta=0;q.trott=false}
function tavlaSlut(){BELLA.k=OLLE.k=0;OLLE.lage='';OLLE.nr=0;if(OLLE.b)OLLE.b.g.visible=false;if(globalThis.KVOLLE==='borta')globalThis.KVOLLE=null}
function damer(dt){
 const U=U2(),q=BELLA,o=OLLE,t=nu(),nara=avst(56,-150)<90
 if(!q.b){if(!nara)return;const l=STOPP.map(([f,r])=>globalThis.PL?.icaPunkt?.(f,r));if(l.some(v=>!v))return;butik=l
  for(const [g,i] of [[q,q.till],[o,KASSA]]){[g.x,g.z]=l[i];g.a=0;g.b=gubbe(g.st);g.b.g.add(namnskylt(g.namn,g===o?2.35:2.15));g.b.g.visible=false}
  o.b.g.scale.setScalar(1.08);const nugge=new T.Mesh(LADA,lam(0xd8202a));nugge.scale.set(.08,.05,.24);nugge.position.set(0,-.33,.05);o.b.arms[0][2].add(nugge);o.nugge=nugge}
 q.b.g.visible=nara;if(!nara){if(o.lage)tavlaSlut();return}
 const d=avst(q.x,q.z),inne=!!globalThis.PL?.ica?.(P)&&!!P.park,tavlar=!!U&&!U.nummer
 // tävlingen börjar när man kommer in i butiken, och börjar om när man går därifrån
 if(!tavlar||omT>t){if(o.lage&&o.lage!=='klar')tavlaSlut()}
 else if(!o.lage||o.lage==='klar'){if(inne){tavlaSlut();o.lage='koper';o.t=0;o.plats=KASSA;[o.x,o.z]=butik[KASSA];globalThis.KVOLLE='borta';sag(o,'Bella är min! Jag köper dubbelnugge.',3500);A.notify('Olle är också ute efter Bella · hinn före honom!',4)}}
 else if(!inne&&avst(56,-150)>45)tavlaSlut()
 // Bella
 const dans=tavlar&&omT<t&&inne&&d<3.4&&P.emote&&DANS.includes(P.emote.id)&&cos(atan2(q.z-P.z,q.x-P.x)-P.a)>.2,bjuds=o.lage==='bjuder',ser=dans&&!q.trott&&!bjuds
 q.ga=0
 if(bjuds)mot(q,o.x,o.z,dt)
 else if(ser){
  const fore=q.k;q.k+=dt/DANSTID;q.titta+=dt;mot(q,P.x,P.z,dt);if(fore<.15&&q.k>=.15)sag(q,'Haha, vad gör du?',1900);if(fore<.6&&q.k>=.6)sag(q,'Okej, du kan ju röra dig!',1900)
  if(q.k>=1){
   if(A.ge('nummer')<0){q.k=.95;q.trott=true;A.notify('Inventoryt är fullt · gör plats och försök igen',3)}
   else{U.nummer=q.namn;q.glad=t;sag(q,'Du är ju rolig! Här, ta mitt nummer.',4200);sag(o,'Va?! Men jag har ju köpt dubbelnugge!',4500);A.notify('Bella blev charmad · du fick telefonnumret',4);o.lage='klar';if(globalThis.KVOLLE==='borta')o.gomT=t+6000}}
  else if(q.titta>TITTA){q.trott=true;q.vantar=.8;sag(q,'Jag måste handla vidare.',1700)}}
 else if(q.glad&&t-q.glad<3500){}
 else if(q.vag){if(framat(q,1.15,dt)){q.vag=null;q.vantar=4+random()*3.5}}
 else{q.vantar-=dt;if(d<2.4&&q.pratT>t)mot(q,P.x,P.z,dt);else{const v=butik[q.till],w=globalThis.PL.icaPunkt(STOPP[q.till][0]+sin(STOPP[q.till][2]+PI/2),STOPP[q.till][1]-cos(STOPP[q.till][2]));mot(q,q.x+w[0]-v[0],q.z+w[1]-v[1],dt)}if(q.vantar<0)nytt(q)}
 stegra(q,dt)
 if(q.glad&&t-q.glad<3500)q.b.emote(2,(t-q.glad)/1000);else if(q.glad){q.glad=0;q.b.g.rotation.x=q.b.g.rotation.z=0;q.b.head.rotation.set(0,0,0)}
 // Olle: köper en dubbelnugge i kassan, går till Bella, bjuder och går tillbaka efter nästa
 if(o.gomT&&t>o.gomT){o.gomT=0;tavlaSlut()}
 o.b.g.visible=!!o.lage;if(!o.lage)return
 o.ga=0;o.t+=dt
 const ga2=n=>{if(!o.vag){if(o.plats===n)return true;o.mal=n;o.vag=vagen(o.plats,n);o.i=0}if(framat(o,OLLEFART,dt)){o.plats=o.mal;o.vag=null;return o.plats===n}return false}
 if(o.lage==='koper'){mot(o,...globalThis.PL.icaPunkt(7.5,-7.9),dt);if(o.t>4.5){o.lage='gar';o.t=0}else if(o.t>1&&!o.sagt){o.sagt=true;if(o.nr)sag(o,'Jocke! En dubbelnugge till!',2200)}}
 else if(o.lage==='gar'){o.sagt=false
  if(hypot(q.x-o.x,q.z-o.z)<1.5&&!ser){o.lage='bjuder';o.t=0;sag(o,OLLSNACK[min(o.nr||0,3)],2300);q.svar=false}
  else if(hypot(q.x-o.x,q.z-o.z)>1.4&&ga2(q.till)&&o.plats!==q.till)o.vag=null
  else if(!o.vag)mot(o,q.x,q.z,dt)}
 else if(o.lage==='bjuder'){mot(o,q.x,q.z,dt)
  if(o.t>2.4&&!q.svar){q.svar=true;o.nr=(o.nr||0)+1;o.k=o.nr/NUGGAR;q.k=max(0,q.k-.08);if(o.k<1)sag(q,BELLSNACK[min(o.nr-1,3)],2000)}
  if(o.t>3.6){
   if(o.k>=1){sag(q,'Olle, du är så söt! Här är mitt nummer.',4500);A.notify('Bella gav sitt nummer till Olle',4);forlorat('Olle hann före med sin dubbelnugge')}
   else{o.lage='tillbaka';o.t=0;q.vantar=max(q.vantar,1.5)}}}
 else if(o.lage==='tillbaka'){if(ga2(KASSA)){o.lage='koper';o.t=0}}
 else if(o.lage==='klar')mot(o,q.x,q.z,dt)
 o.nugge.visible=o.lage==='gar'||o.lage==='bjuder'&&o.t<2.4
 stegra(o,dt)
 if(o.nugge.visible){const [a,,u]=o.b.arms[0];a.rotation.x=o.lage==='bjuder'?-1.2:-.5;u.rotation.x=-.6}}
// Olle vann: skylten visas och tävlingen börjar om i butiken en stund senare
function forlorat(text){const d=skylt();d.querySelector('p').textContent=text;d.style.opacity=1;omT=nu()+6500;setTimeout(()=>{if(!failT)d.style.opacity=0},3800);tavlaSlut();nytt(BELLA)}

// ---------------------------------------------------------------- Hampus
const ute=()=>P.park&&!P.ship&&!P.rag&&!P.passenger&&!P.boj&&!(P.knock>0)
function prata(){
 const U=A.uppdrag()
 if(A.har('prulle'))return lamnaRulle()
 if(A.har('nummer'))return lamnaNummer()
 if(U?.del===1)return A.val('Hampus Nemi','"Har du filmerna? Ta min jetski och vänta på Coral Ivory."',[{t:'Jag är på väg',h:'',go:A.stang},{t:'Jag har tappat bort jetskin',h:'',go(){A.stang();if(BAT.jet&&!BAT.upptagen(BAT.jet)){BAT.hem(BAT.jet);A.notify('Jetskin ligger på sin plats igen',3)}else A.notify('Någon kör jetskin just nu',3)}}])
 if(U?.del===2)return A.val('Hampus Nemi','"Hur går det med Bella på ICA? Skynda dig, Olle är också ute efter henne!"',[{t:'Jag jobbar på det',h:'',go:A.stang}])
 if(U?.del===3)return A.val('Hampus Nemi','"Kör fram bilen så åker vi hem till Isak och knackar på!"',[{t:'Jag hämtar bilen',h:'',go:A.stang}])
 if(U?.del===4&&U.steg==='hem')return GOONER.klarhos()
 if(U?.del===4)return A.val('Hampus Nemi','"Har du fixat det? Röda tornet, högst upp. Säg inget till någon!"',[{t:'Jag är på väg',h:'',go:A.stang}])
 if(!A.ledig())return A.val('Hampus Nemi','"Du har redan ett jobb. Avsluta det i appen Jobb, så pratar vi sedan."',[{t:'Okej',h:'',go:A.stang}])
 const om=failat;failat=false
 // Isak: "Hjälp en gooner" ligger bredvid hans andra uppdrag och går att spela hur många gånger man vill. Han säger inte vad det handlar om
 const goon=[{t:'Hjälp en gooner',h:GOONER.klart?'Igen':'Nytt',go:()=>A.val('Hampus Nemi','"Bror … jag behöver hjälp med en grej. Jag kan inte säga vad det är här ute. Men det är akut."',[{t:'Ja, jag hjälper dig',h:'',go:()=>GOONER.starta()},{t:'Nej tack',h:'',go:A.stang}])}]
 const ett={t:'Ja, jag löser en p-rulle',h:'',go(){const nytt=!om&&!del;A.stang();vantar=0;sagtHytt=false;A.starta({del:1});A.notify('Leta upp Hampus jetski',5)
  if(nytt)A.val('Hampus Nemi','"Grymt! Den ligger gömd på fartyget Coral Ivory. Ta min jetski, vänta tills båten kommer och ta dig ombord. Låt inte sjömännen se dig!"',[{t:'Jag är på väg',h:'',go:A.stang}])}}
 const tva={t:'Ja, jag fixar en tjej åt dig',h:'ICA',go(){A.stang();A.starta({del:2});A.notify('Åk till ICA och charma Bella åt Hampus',5)}},nej={t:'Nej tack',h:'',go:A.stang}
 const tre={t:'Ja, jag kör dig till Isak',h:'',go(){A.stang();A.starta({del:3,steg:'hamta'});A.notify('Hämta en bil och kör fram till Hampus',5)}}
 // ett klarat uppdrag går inte att göra om, bara ett man misslyckades med
 if(om&&!del)return A.val('Hampus Nemi','"'+BANJO+'"',[{...ett,t:'Jag försöker igen'},...goon,nej])
 if(!del)A.val('Hampus Nemi','"Tjabba, jag skulle verkligen behöva en ny p-rulle för banjon. Löser du en lite speciell p-rulle åt mig?"',[ett,...goon,nej])
 else if(del===1)A.val('Hampus Nemi','"Där är du ju! Nytt problem: jag behöver en tjej. Bella brukar gå runt på ICA. Charma henne åt mig och kom tillbaka med hennes nummer. Men se upp, Olle är också ute efter henne!"',[tva,...goon,nej])
 else if(del===2)A.val('Hampus Nemi','"Fan, Isak har inte svarat mig. Vi åker hem och knackar på."',[tre,...goon,nej])
 else A.val('Hampus Nemi','"Tjabba! Du har fixat allt jag behöver. Jag skickar en bild till dig ibland!"',[...goon,{t:'Hej då',h:'',go:A.stang}])}
function lamnaRulle(){A.ta('prulle');if(del<1)del=1;spara();A.klar(LON,'Hampus: "Du är bäst! Där är ju filmerna!"');sag({b:hampus},'JA! Mina filmer!',3500);kladd()}
function lamnaNummer(){A.ta('nummer');del=max(del,2);spara();A.klar(0,'Hampus: "Va?! Fick du hennes nummer? Jag skickar något till dig!"');sag({b:hampus},'Va?! Du är en legend!',3500);smsT=nu()+4500}
const STIL=[['#2c6fb3','#3a3f4a','#e8e8e8','#d6402f',null,'1.4','176.111.1.1.0'],['#f4f1ea','#1d2436','#5a3a22','#1d2436',null,'4.2','176.111.1.1.0']]   // efter första uppdraget har han klätt upp sig
function kladd(){hampus?.dress(STIL[del?1:0])}
// bilderna på Hampus i telefonen: alltid han själv, påklädd, med olika pose, kläder och bakgrund. Ritas i en egen liten duk
const POSER=[[4,1],[0,.7],[2,.5],[5,1],[1,1.4],[9,.8],[3,.4],[8,1]]
const DRAKT=[STIL[0],STIL[1],['#c0392b','#22262a','#f2f2f2','#22262a',null,'1.4','176.111.1.1.0'],['#e0a526','#2b3a55','#22262a','#1f6b45',null,'1.4','176.111.1.1.0'],['#1f6b45','#594e42','#e8e8e8','#d9b34a',null,'4.2','176.111.1.1.0']]
const PLATS=['sjon','bat','skog','kvall','ica']
let studio=null
function bild(pose=0,drakt=del?1:0,plats='sjon'){
 if(!studio){const c=document.createElement('canvas');c.width=360;c.height=440;const ren=new T.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true});ren.setSize(360,440,false);ren.outputColorSpace=T.SRGBColorSpace;studio={c,ren,b:gubbe(STIL[0])};studio.b.g.parent?.remove(studio.b.g)}
 const {c,ren,b}=studio,s=new T.Scene(),k=new T.PerspectiveCamera(32,360/440,.1,80),M=c=>new T.MeshLambertMaterial({color:c}),lada=(x,y,z,w,h,d,f)=>{const m=new T.Mesh(LADA,M(f));m.position.set(x,y,z);m.scale.set(w,h,d);s.add(m)}
 const kv=plats==='kvall';s.background=new T.Color(kv?0xe89a5c:plats==='skog'?0xb8d6d0:0x8fcbe6);s.add(new T.HemisphereLight(0xffffff,0x8a9a70,kv?1.3:2.2));const l=new T.DirectionalLight(kv?0xffb060:0xfff1d8,2.4);l.position.set(2,4,5);s.add(l)
 lada(0,-.05,0,30,.1,30,{sjon:0x5e9c3f,bat:0x6b6f72,skog:0x4f7f38,kvall:0x9c7a4e,ica:0x55585c}[plats])
 if(plats==='sjon'||plats==='kvall'){lada(0,.2,-9,40,.3,6,kv?0xc06a4a:0x2f86a8);lada(-4,.9,-14,16,1.4,.5,0x3f6b3a);if(kv){const q=new T.Mesh(new T.SphereGeometry(1.1,20,12),new T.MeshBasicMaterial({color:0xffe08a}));q.position.set(2,2.6,-18);s.add(q)}}
 if(plats==='bat'){lada(-1.9,1.3,-4,2.6,2.6,2.5,RD);lada(1.7,1.3,-4.5,2.8,2.6,2.5,BL);lada(1.7,3.9,-4.5,2.8,2.5,2.5,GU);for(const y of [.55,1])lada(0,y,-2.2,12,.06,.06,0xf2f1ec)}
 if(plats==='skog')for(let i=0;i<9;i++){const x=(i-4)*1.5+sin(i*7),z=-4-(i%3)*1.6,q=new T.Mesh(new T.ConeGeometry(.9,3,7),M(i%2?0x2f6b45:0x3b7a4e));q.position.set(x,2.2,z);s.add(q);lada(x,.4,z,.2,.9,.2,0x6b4a30)}
 if(plats==='ica'){lada(0,1.6,-4,14,3.2,.4,0xe9d9a8);lada(0,2.7,-3.75,14,.6,.1,0xe3000f);lada(0,1,-3.75,2.6,2,.1,0x9fd0e6)}
 b.dress(DRAKT[drakt]);ga(b,0,0);b.head.rotation.set(0,0,0);b.g.visible=true;b.g.position.set(0,0,0);b.g.rotation.set(0,.15,0);b.emote(...POSER[pose]);s.add(b.g);k.position.set(.25,1.45,3.5);k.lookAt(0,1.12,0);ren.render(s,k)
 const u=c.toDataURL('image/jpeg',.85);s.remove(b.g);s.traverse(o=>{if(o.isMesh){if(o.geometry!==LADA)o.geometry.dispose();o.material.dispose()}});return u}
// efter alla tre uppdragen är Hampus en kontakt i telefonen, och skickar en bild på sig själv lite då och då
const TEXTER=['Kolla vilken dag!','Tänkte på dig','Snygg eller?','Ny outfit','Läget?','Här har du mig','Säg till om du vill hitta på något','Isak öppnar fortfarande inte','Fin utsikt idag','Banjon mår bra igen']
const slump=l=>l[random()*l.length|0]
let nastaBild=0,svarT=0
function slumpbild(text){let b=null;try{b=bild(random()*POSER.length|0,random()*DRAKT.length|0,slump(PLATS))}catch(e){console.warn(e)}globalThis.KVP?.sms?.('hampus','Hampus Nemi',text||slump(TEXTER),b)}
function svara(){svarT=nu()+2500+random()*3000}   // man skrev till honom
function kontakt(t){
 if(del<3)return
 nastaBild||=t+(60+random()*60)*1000
 if(t>nastaBild){nastaBild=t+(180+random()*300)*1000;slumpbild()}
 if(svarT&&t>svarT){svarT=0;slumpbild(slump(['Haha','Här, en till','Du är bäst','Klart!']))}}
function sms(){
 smsT=0;let img=null;try{img=bild()}catch(e){console.warn(e)}
 globalThis.KVP?.sms?.('hampus','Hampus Nemi','Bra jobbat, här får lite belöning',img)}

// ---------------------------------------------------------------- knappen (E)
function label(){
 {const l=GOONER.label();if(l)return l}
 if(A&&!P.park)return U3()&&!A.home()?bilLabel3(U3()):''
 if(!A||A.home()||!P.park||klatt||P.rag||P.knock>0||P.doorSeq||P.boj)return ''
 const s=S()
 if(P.ship&&s?.active){
  const [f,r]=s.local(P.x,P.z)
  if(uppe()){if(hypot(f+29.3,r-TSTEGE[1])<1.1)return 'Klättra ner';if(U1()&&!A.har('prulle')&&hypot(f-RULLE[0],r-RULLE[1])<2.3)return KAP.lage==='nere'?'Ta p-rullen':'';return ''}
  if(hypot(f-TSTEGE[0],r-TSTEGE[1])<1.7)return 'Klättra upp till kaptenen'
  if(abs(f-STEGE)<1.5&&abs(r)>3.9)return fort?.s===sign(r)?'Klättra ner till '+(fort.b===BAT.jet?'jetskin':'båten'):'Klättra ner i vattnet'
  return ''}
 if(s?.active&&(P.dack||P.swim)){const [f,r]=s.local(P.x,P.z);if(abs(f-STEGE)<4&&abs(r)<9.8&&abs(r)>5.8)return 'Klättra upp på Coral Ivory'}
 if(!ute()||P.dack)return ''
 if(U3()?.steg==='knacka'&&avst(...ISAK.dorr)<3.2)return 'Knacka på hos Isak'
 if(med)return ''
 if(inne)return !knackT&&avst(...PORT)<1.9?'Knacka på':''
 if(!knackT&&avst(HAMPUS[0],HAMPUS[1])<3)return A.har('prulle')?'Lämna p-rullen till Hampus':A.har('nummer')?'Ge numret till Hampus':'Prata med Hampus Nemi'
 if(U2()&&!U2().nummer&&BELLA.b&&avst(BELLA.x,BELLA.z)<2.4)return 'Prata med Bella'
 return ''}
function use(l){
 if(!l||l!==label())return false
 if(GOONER.use(l))return true
 if(l==='Knacka på'){knackT=nu();knackN=0;return true}
 if(l==='Knacka på hos Isak'){U3().steg='vantar';U3().t=0;med.knack=nu();return true}
 if(/ Hampus$/.test(l)&&/^Släpp/.test(l)){bilUse3(U3(),l);return true}
 if(/Hampus/.test(l))prata()
 else if(l==='Klättra upp på Coral Ivory')uppPa(sign(S().local(P.x,P.z)[1])||1)
 else if(l==='Klättra upp till kaptenen')torn(true)
 else if(l==='Klättra ner')torn(false)
 else if(l.startsWith('Klättra ner '))skrovstege(sign(S().local(P.x,P.z)[1])||1)
 else if(l==='Ta p-rullen'){if(A.ge('prulle')<0)A.notify('Inventoryt är fullt',2.5);else A.notify('Du har p-rullen! Hoppa överbord och simma till jetskin',4.5)}
 else if(l==='Prata med Bella'){BELLA.n=((BELLA.n??-1)+1)%REPLIK.length;BELLA.pratT=nu()+2500;sag(BELLA,REPLIK[BELLA.n],2500)}
 else return false
 return true}

// ---------------------------------------------------------------- tredje uppdraget: kör Hampus till Isak Wallin
// U.steg: hamta (kör fram till Hampus) → kor → ga (gå tillsammans till dörren) → knacka → vantar → svar → tillbaka (han går till bilen) → hem
let med=null   // när Hampus är ute ur bilen hos Isak: {x,z,a,vag,i,ga,knack}
const iBil=()=>!P.park&&!P.small&&!P.craft&&!P.golf&&!P.passenger&&!P.bus&&!P.jet&&!P.doorSeq&&!P.gote,still=()=>hypot(P.vx||0,P.vz||0)<1.1&&!P.airTime
const ombordH=U=>U?.del===3&&(U.steg==='kor'||U.steg==='hem')
function bilLabel3(U){
 if(!iBil()||!still())return ''
 if(U.steg==='hamta')return avst(HAMPUS[0],HAMPUS[1])<15?'Släpp in Hampus':''
 if(U.steg==='kor')return avst(...ISAK.vag)<24?'Släpp ut Hampus':''
 if(U.steg==='tillbaka')return med&&avst(med.x,med.z)<9?'Släpp in Hampus':''
 if(U.steg==='hem')return avst(HAMPUS[0],HAMPUS[1])<20?'Släpp av Hampus':''
 return ''}
function bilUse3(U,l){
 if(l==='Släpp in Hampus'){const hem=U.steg==='tillbaka';U.steg=hem?'hem':'kor';med=null;A.notify(hem?'Kör hem Hampus till Stensjöpärlan':'Hampus hoppade in · kör till Isak Wallins hus',4)}
 else if(l==='Släpp ut Hampus'){const a=P.a+PI/2;U.steg='ga';med={x:P.x+cos(a)*1.9,z:P.z+sin(a)*1.9,a:0,ga:0,vag:null,i:0};if(!A.gar(med.x,med.z)){med.x=P.x-cos(a)*1.9;med.z=P.z-sin(a)*1.9}A.notify('Gå med Hampus till dörren',4)}
 else{const ny=del<3;del=3;spara();A.klar(LON3,'Hampus: "Tack för skjutsen!"');if(ny){nastaBild=nu()+20000;globalThis.KVP?.note?.('NY KONTAKT · nu','Hampus Nemi finns nu i din telefon')}}}
// vägen till fots: rutor på en halv meter där man kan gå
function gangvag(x0,z0,x1,z1){
 const R=.5,X=min(x0,x1)-14,Z=min(z0,z1)-14,W=Math.ceil((abs(x1-x0)+28)/R),H=Math.ceil((abs(z1-z0)+28)/R);if(W*H>40000)return [[x1,z1]]
 const id=(x,z)=>[round((x-X)/R),round((z-Z)/R)],[si,sj]=id(x0,z0),[ei,ej]=id(x1,z1),fran=new Int32Array(W*H).fill(-2),k=[si*H+sj],ok=new Int8Array(W*H);fran[k[0]]=-1
 let slut=-1;for(let n=0;n<k.length;n++){const c=k[n],i=c/H|0,j=c%H;if(abs(i-ei)<2&&abs(j-ej)<2){slut=c;break}
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b,q=u*H+v;if(u<0||v<0||u>=W||v>=H||fran[q]>-2)continue;ok[q]||=A.gar(X+u*R,Z+v*R)?1:-1;if(ok[q]<0||a&&b&&(fran[u*H+j]===-2&&ok[u*H+j]<1||fran[i*H+v]===-2&&ok[i*H+v]<1))continue;fran[q]=c;k.push(q)}}
 if(slut<0)return [[x1,z1]]
 const l=[];for(let c=slut;c>=0;c=fran[c])l.push([X+(c/H|0)*R,Z+c%H*R]);l.reverse();l.push([x1,z1]);return l.filter((_,i)=>i%2===0||i===l.length-1)}
function promenad(U,dt){
 if(!med)return
 const m=med,ga2=(mal,vanta)=>{   // går mot målet, och väntar in en om man är långt efter
  if(!m.vag||hypot(m.mal[0]-mal[0],m.mal[1]-mal[1])>2.5){m.vag=gangvag(m.x,m.z,...mal);m.mal=mal;m.i=0}
  if(m.i>=m.vag.length)return true
  if(vanta&&avst(m.x,m.z)>9){m.ga=0;m.a+=vrid(atan2(P.x-m.x,P.z-m.z)-m.a)*(1-exp(-dt*6));return false}
  let kvar=2.1*dt;m.ga=1
  while(kvar>0&&m.i<m.vag.length){const [x,z]=m.vag[m.i],d=hypot(x-m.x,z-m.z);if(d>.02)m.a+=vrid(atan2(x-m.x,z-m.z)-m.a)*(1-exp(-dt*8));if(d<=kvar){m.x=x;m.z=z;m.i++;kvar-=d}else{m.x+=(x-m.x)/d*kvar;m.z+=(z-m.z)/d*kvar;kvar=0}}
  if(m.i>=m.vag.length){m.ga=0;return true}return false}
 const mot=(x,z)=>{m.ga=0;m.a+=vrid(atan2(x-m.x,z-m.z)-m.a)*(1-exp(-dt*6))}
 if(U.steg==='ga'){if(ga2(ISAK.dorr,true)){U.steg='knacka'}}
 else if(U.steg==='knacka')mot(...ISAK.hus)
 else if(U.steg==='vantar'){mot(...ISAK.hus);U.t+=dt;const n=floor((U.t-.25)/.38);if(n>=0&&n<3&&n!==m.n){m.n=n;A.knack()}if(U.t>5.2){U.steg='svar';U.t=0}}
 else if(U.steg==='svar'){mot(P.x,P.z);U.t+=dt;if(U.t>1&&!m.sagt){m.sagt=true;sag({b:hampus},'Fan, det blir ingen promenad idag',4500)}if(U.t>4.8){U.steg='tillbaka';m.vag=null}}
 else if(U.steg==='tillbaka'){const b=P.park&&!P.park.gone&&hypot(P.park.x-m.x,P.park.z-m.z)<120?P.park:P.park?null:P;if(!b){ga2(ISAK.vag,false);return}
  if(hypot(b.x-m.x,b.z-m.z)>3)ga2([b.x+cos(b.a+PI/2)*2.2,b.z+sin(b.a+PI/2)*2.2],false);else mot(b.x,b.z)}}
// Hampus i bilen: syns i alla bilar där passagerare syns
globalThis.KVHAMPUSFOLK=()=>[['Hampus Nemi',STIL[1]]]

// ---------------------------------------------------------------- uppdragsrutan
function rubrik(U){
 if(U.del===4)return GOONER.rubrik()
 if(U.del===3){const bil=iBil()
  return {hamta:['Kör fram en bil till Hampus',bil&&avst(HAMPUS[0],HAMPUS[1])<15?'Stanna och släpp in honom (E)':'Han väntar på innergården i Stensjöpärlan'],kor:['Kör Hampus till Isak Wallins hus',!bil?'Sätt dig i bilen':avst(...ISAK.vag)<24?'Framme! Stanna (E)':'Du får hitta dit själv'],
   ga:['Gå med Hampus till dörren','Håll dig nära honom'],knacka:['Knacka på hos Isak Wallin','Ställ dig vid dörren (E)'],vantar:['Vänta på att Isak öppnar',''],svar:['Ingen öppnar',''],tillbaka:['Gå tillbaka till bilen',bil?'Släpp in Hampus (E)':'Hampus går mot bilen'],hem:['Kör hem Hampus till Stensjöpärlan',!bil?'Sätt dig i bilen':avst(HAMPUS[0],HAMPUS[1])<20?'Framme! Stanna (E)':'Till innergården']}[U.steg]}
 if(U.del===2){if(U.nummer)return ['Ge numret till Hampus','Han är på innergården i Stensjöpärlan'];const pc=v=>min(99,round(v*100))+' %'
  return OLLE.lage?['Charma Bella före Olle','Du '+pc(BELLA.k)+' · Olle '+pc(OLLE.k)]:['Charma Bella på ICA','Du måste lista ut hur']}
 const har=A.har('prulle'),s=S(),j=BAT.jet,vid=!!j&&avst(j.x,j.z)<4
 if(P.ship){
  const jag=FOLK.some(q=>!q.kapten&&q.lage==='jaga'&&!q.fjarr)
  if(klatt?.typ==='buren')return ['De kastar dig överbord!',''];if(klatt)return ['Klättra på stegen','W upp · S ner']
  if(har)return ['Fly med p-rullen!',jag?'Sjömännen jagar dig!':'Hoppa över relingen (mellanslag) och simma till jetskin']
  if(uppe())return KAP.lage==='nere'?['Ta p-rullen på kartbordet (E)','Kaptenen vaknar om '+max(0,Math.ceil((KAP.till-nu())/1000))+' s']:KAP.lage==='slass'?['Slå ner kaptenen (vänster musknapp)',KAP.gard>nu()?'Han blockerar · backa!':'Kaptenens ork '+max(0,round(KAP.liv/KAPTEN.liv*100))+' %']:['Leta efter p-rullen','Kaptenen står i hytten']
  return ['Leta efter p-rullen på Coral Ivory',jag?'Sjömännen jagar dig! Spring och göm dig':upptackt>.05?'👁 Någon tittar åt ditt håll · '+min(99,round(upptackt*100))+' %':sagtHytt?'Tips: kaptenen vaktar något i sitt torn':'Göm dig bakom containrar, båtar och plåthus']}
 if(har)return P.dack?['Kör tillbaka till Hampus','Han är på innergården i Stensjöpärlan']:P.swim?['Simma till jetskin',vid?'Kör jetskin (F)':'']:['Lämna p-rullen till Hampus Nemi','Han är på innergården i Stensjöpärlan']
 if(P.dack||P.swim)return s?.active&&(s.u-s.gap)*s.dir>-60?['Ta dig ombord på Coral Ivory',label().startsWith('Klättra upp')?'Klättra upp (E)':'Hitta ett sätt att komma upp']:['Vänta på Coral Ivory',s?.active?'Fartyget kommer genom Kvicksundsbron':'Fartyget är framme inom 2 minuter']
 return ['Leta upp Hampus jetski',vid?'Kör jetskin (F)':'Den ligger någonstans vid vattnet']}

// ---------------------------------------------------------------- varje bildruta
// inget fartyg på väg, eller så har det redan åkt förbi och ingen är i närheten: då behövs ett nytt
const missat=()=>{const s=S();return !s.active||!P.ship&&(s.u-s.gap)*s.dir>FORBI&&hypot(P.x-s.x,P.z-s.z)>150&&!andra().some(q=>hypot(q.x-s.x,q.z-s.z)<150)}
function starta(){if(!missat())return;S().active=false;if(globalThis.KB?.stuck)globalThis.KB.fix();S()?.start(1)}
let lyss=false
function lyssna(){if(lyss||!globalThis.KVM?.x?.on)return;lyss=true
 KVM.x.on(d=>{if(d.k==='coral'&&!KVM.isGuest)starta()
  if(d.k==='kslag'&&d.to===KVM.x.me){const q=FOLK[+d.text];if(q&&q.egen&&q.lage!=='nere'&&q.lage!=='bar'&&!(q.gard>nu()))skada(q,random()*6.3,1)}})}
function tick(){
 if(!A)return
 const t=nu(),dt=min(.1,(t-(T0||t))/1000);T0=t
 lyssna();if(!byggt)bygg();if(!byggt)return
 const U=A.uppdrag(),s=S()
 // Hampus
 {const m=med,gar=m||failT||hemma(dt,U)?0:utvag?utgang(dt):strosa(dt,avst(HAMPUS[0],HAMPUS[1]),U),x=m?m.x:HAMPUS[0],z=m?m.z:HAMPUS[1],d=avst(x,z);hampus.g.visible=d<220&&!inne&&!ombordH(U)
  if(hampus.g.visible){hampus.fas=(hampus.fas||0)+dt*(m?7:4.6);hampus.k=(hampus.k||0)+((m?m.ga||0:knackT?.5:gar)-(hampus.k||0))*(1-exp(-dt*9));ga(hampus,hampus.fas,hampus.k);hampus.g.position.set(x,A.golv(x,z),z)
   const v=m?m.a:HAMPUS[2];hampus.g.rotation.y+=vrid(v-hampus.g.rotation.y)*(1-exp(-dt*(m?12:6)))
   if(m?.knack&&t-m.knack<1500){const [a,,u]=hampus.arms[0];a.rotation.set(-1.45,0,0);u.rotation.set(-.55-.35*abs(sin((t-m.knack)/380*PI)),0,0)}}}
 if(smsT&&t>smsT)sms()
 if(failT&&t>failT)tillHampus()
 if(!A.home())kontakt(t)
 damer(dt);G.g.visible=!!s?.active
 GOONER.tick()
 if(A.home())return
 // fartyget: beställs när man väntar på vattnet
 s.sakta=()=>!!U1()||andra().some(q=>q.ci?.[1])
 if(U?.del===1){
  if(missat()&&!A.har('prulle')){vantar+=dt;if(vantar>VANTA&&t-frågat>6000){frågat=t;if(globalThis.KVM?.isGuest)KVM.x.send('*','coral','1');else starta()}}else vantar=0
  if(P.ship&&!uppe()&&!sagtHytt){U.letat=(U.letat||0)+dt;if(U.letat>40)sagtHytt=true}
 }
 if(U?.del===3)promenad(U,dt);else med=null
 if(!s.active){slapp();if(klatt)klatt=null;for(const q of FOLK){if(q.b)q.b.g.visible=false;q.egen=false;q.lage=null;q.syn=0}return}
 // jetskin är förtöjd vid stegen så länge man är ombord
 if(fort){const b=fort.b;if(b.agare!=='mig'||P.dack===b||!P.ship)slapp();else{const q=s.pose(),r=fort.s*(6.05+b.t.W/2+.3);[b.x,b.z]=ut(STEGE-.3,r,q);b.a=q.a;b.v=s.v;b.w=0}}
 // skrovet knuffar undan den som ligger i vägen, och den som hamnat i något på däcket flyttas till närmaste fria plats
 if(P.ship&&P.park&&!klatt&&!P.rag&&!(P.jumpY>0)){const [f,r]=s.local(P.x,P.z),up=uppe();if(!fritt(up,f,r,.2)){let b=null;for(let d=.2;d<4&&!b;d+=.2)for(let i=0;i<16&&!b;i++){const F=f+cos(i*PI/8)*d,R=r+sin(i*PI/8)*d;if(fritt(up,F,R,.27))b=[F,R]}if(b)[P.x,P.z]=ut(...b)}}
 if(!P.ship&&P.park&&!klatt&&!P.rag&&(P.swim||P.dack||P.strand)){const b=P.dack,o=b||P;if(!b||b.agare==='mig'){const [f,r]=s.local(o.x,o.z),w=bredd(f)+(b?b.t.W/2+.1:.4);if(abs(f)<43.5&&abs(r)<w&&(!b||b.kor==='mig'||!b.kor)){const [x,z]=ut(f,(sign(r)||1)*(w+.05));o.x=x;o.z=z}}}
 // folket ombord
 const nara=hypot(P.x-s.x,P.z-s.z)<260,pa=!!P.ship&&!!P.park&&!!U1()&&!P.rag&&klatt?.typ!=='buren',lok=P.ship?s.local(P.x,P.z):null,up=uppe();upptackt=0
 const dar=pa&&klatt?.typ!=='stege'
 for(const q of FOLK)q.fjarr=null
 for(const o of andra())for(const v of o.ci?.[2]||[]){const q=FOLK[v[0]];if(q&&!q.egen){q.fjarr=o.id;[,q.f,q.r]=v;q.a+=vrid(v[3]-q.a)*(1-exp(-dt*9));q.ga=v[4]===5?0:v[4];q.fl=v}}
 const q0=s.pose()
 for(const q of FOLK){
  if(!q.fjarr){q.kapten?kapten(q,dt,dar&&up?lok:null):sjoman(q,dt,dar&&!up?lok:null)}
  rita(q,q0,dt,nara)}
}

// ---------------------------------------------------------------- figurerna
// inne: osynlig bakom dörren. Man knackar, han kliver ut och pratar. Han går in igen när man är långt borta och inget uppdrag pågår
function hemma(dt,U){
 const vid=k=>{HAMPUS[0]=PORT[0]+PORTUT[0]*k;HAMPUS[1]=PORT[1]+PORTUT[1]*k;HAMPUS[2]=atan2(...PORTUT)}
 if(knackT){const t=(nu()-knackT)/1000,n=floor(t/.38);if(n<3&&n>=knackN){knackN=n+1;A.knack()}
  if(t<2)return true
  inne=false;vid(-.55+min(1,(t-2)/.9)*1.15);if(t<3)return true
  knackT=0;utvag=[];if(avst(HAMPUS[0],HAMPUS[1])<4.5&&P.park&&!P.talk)prata();return true}
 if(U||failT||A.har('prulle')||A.har('nummer')){if(inne){inne=false;Object.assign(HAMPUS,HEMMA)}return false}
 if(!inne&&avst(HAMPUS[0],HAMPUS[1])>90&&avst(...PORT)>90)inne=true
 if(inne)vid(-.55)
 return inne}
// från dörren till innergården, runt buskar och stolpar
function utgang(dt){
 if(avst(HAMPUS[0],HAMPUS[1])<(P.park?4.5:9)){HAMPUS[2]=atan2(P.x-HAMPUS[0],P.z-HAMPUS[1]);return 0}
 if(!utvag.length){utvag=gangvag(HAMPUS[0],HAMPUS[1],HEMMA[0],HEMMA[1]);utI=0}
 let kvar=1.4*dt;while(kvar>0&&utI<utvag.length){const [x,z]=utvag[utI],dx=x-HAMPUS[0],dz=z-HAMPUS[1],d=hypot(dx,dz);if(d>.02)HAMPUS[2]=atan2(dx,dz);if(d<=kvar){HAMPUS[0]=x;HAMPUS[1]=z;utI++;kvar-=d}else{HAMPUS[0]+=dx/d*kvar;HAMPUS[1]+=dz/d*kvar;kvar=0}}
 if(utI>=utvag.length)utvag=null
 return .75}
function strosa(dt,d,U){
 let t=klocka()/1000%STROSA.T,m=null
 for(let i=0;i<STROSA.length;i++){const [x,z,p,a]=STROSA[i],n=STROSA[(i+1)%STROSA.length],l=hypot(n[0]-x,n[1]-z)/STROSFART;if(t<p){m=[x,z,a];break}t-=p;if(t<l){m=[x+(n[0]-x)*t/l,z+(n[1]-z)*t/l,null];break}t-=l}
 m||=[...STROSA[0].slice(0,2),STROSA[0][3]]
 // han stannar när man kommer fram, och när man ska hämta honom med bil
 const stopp=d<(P.park?4.5:U?.del===3?22:7),dx=m[0]-HAMPUS[0],dz=m[1]-HAMPUS[1],l=hypot(dx,dz)
 if(stopp||l<.02){HAMPUS[2]=stopp?atan2(P.x-HAMPUS[0],P.z-HAMPUS[1]):m[2]??HAMPUS[2];return 0}
 if(d>220){HAMPUS[0]=m[0];HAMPUS[1]=m[1];return 0}
 const v=min(l,(l>.4?1.7:STROSFART*1.4)*dt);HAMPUS[0]+=dx/l*v;HAMPUS[1]+=dz/l*v;HAMPUS[2]=atan2(dx,dz);return .62}
STROSA.T=STROSA.reduce((s,q,i)=>{const n=STROSA[(i+1)%STROSA.length];return s+q[2]+hypot(n[0]-q[0],n[1]-q[1])/STROSFART},0)
function gubbe(stil,vanlig){const b=vanlig?globalThis.KVrider():globalThis.KVnpc(true);b.dress(stil);b.g.rotation.order='YXZ';b.g.visible=true;return b}
function namnskylt(t,h=2.15){
 const c=document.createElement('canvas');c.width=512;c.height=80;const x=c.getContext('2d');x.font='bold 40px Arial';const w=x.measureText(t).width+60;x.fillStyle='#0a1a30d9';x.beginPath();x.roundRect(256-w/2,8,w,64,18);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(t,256,42)
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(2.2,.34,1);s.position.y=h;s.raycast=()=>{};return s}
function ga(b,fas,k,spring=0){
 for(const [h,n,s] of b.legs){h.rotation.set(k*(s*(.45+.3*spring)*sin(fas)-.05),0,0);n.rotation.x=k*(.15+(.65+.5*spring)*max(0,s*cos(fas)))}
 for(const [a,s,u] of b.arms){a.rotation.set(-s*k*(.5+.3*spring)*sin(fas),0,s*.07);u.rotation.set(-.2-k*(.3+.8*spring),0,0)}}
// sjömanskläder: randig tröja, blå krage med vit kant, röd halsduk och vit sjömansmössa med svart band
let rand=null
function sjomanna(b){
 rand||=Object.assign(new T.MeshLambertMaterial({color:0xffffff}),{onBeforeCompile(s){   // ränderna räknas ur höjden på varje kroppsdel, så att de följer med när han rör sig
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vRand;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRand=position.y*length(modelMatrix[1].xyz);')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vRand;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(.93,.94,.95),vec3(.03,.075,.2),step(.55,fract(vRand/.078)));')}})
 const lada=(o,x,y,z,w,h,d,c,rx=0,rz=0)=>{const m=new T.Mesh(LADA,lam(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,0,rz);o.add(m);return m}
 b.bal.material=rand;for(const [a,,u] of b.arms)for(const o of [a,u]){const m=o.children.find(q=>q.isMesh&&q.scale.y>.2);if(m)m.material=rand}
 const BLA=0x16336b,V=0xf6f7f8
 lada(b.g,0,1.33,-.165,.43,.25,.03,BLA);lada(b.g,0,1.225,-.183,.36,.018,.01,V);for(const k of [-1,1]){lada(b.g,k*.185,1.235,-.183,.018,.2,.01,V);lada(b.g,k*.13,1.405,0,.17,.03,.34,BLA,0,-k*.12);lada(b.g,k*.085,1.3,.165,.085,.24,.025,BLA,0,-k*.42);lada(b.g,k*.035,1.13,.172,.045,.13,.02,0xc62f2a,0,k*.22)}
 lada(b.g,0,1.2,.176,.065,.055,.04,0xc62f2a)
 const cyl=(y,r0,r1,h,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r0,r1,h,18),lam(c));m.position.set(0,y,-.01);b.head.add(m)};cyl(.2,.2,.19,.09,V);cyl(.165,.196,.194,.035,0x15181f);cyl(.262,.12,.185,.05,V);for(const k of [-1,1])lada(b.head,k*.03,.08,-.2,.03,.17,.012,0x15181f,.2)}
const LADA=new T.BoxGeometry(1,1,1),LAM=new Map(),lam=c=>{if(!LAM.has(c))LAM.set(c,new T.MeshLambertMaterial({color:c}));return LAM.get(c)}
function rita(q,p,dt,nara){
 if(!q.b){const st=q.kapten?['#16233f','#141c30','#15161a','#f4f4f4',null,'0.0','192.108.3.1.3']:['#f3f5f7',q.nr%2?'#eef0f2':'#1b2c52','#15161a',null,null,'1.'+q.nr%4,(176+q.nr*2)+'.'+(76+q.nr*3)+'.2.'+q.nr%3+'.'+q.nr%2];q.b=gubbe(st,true);const g0=[...q.b.g.children],h0=[...q.b.head.children],nya=(p,l)=>p.children.filter(m=>m.isMesh&&!l.includes(m))
  if(q.kapten)KVmanna(q.b,{st,full:true});if(q.kapten)q.b.g.add(namnskylt('Kaptenen',2.25));else{sjomanna(q.b);KVmanna(q.b,{st,full:true,extra:nya(q.b.g,g0),hatt:nya(q.b.head,h0)})}}   // Oskar 0.279: mannekänger i Grafik Hög
 const g=q.b.g;g.visible=nara;if(!nara)return
 const t=nu(),[x,z]=ut(q.f,q.r,p);g.position.set(x,q.kapten?UPP:DACK,z);g.rotation.set(0,PI/2-p.a-q.a,0);q.b.head.rotation.set(0,0,0)
 const v=q.fjarr?q.fl:null,nere=v?v[4]===5:q.lage==='nere',kor=q.ga===2,bar=q.ga>2
 q.fas=(q.fas||0)+dt*(q.ga===2?11:q.ga?6:0);q.k=(q.k||0)+((q.ga&&q.ga!==3?1:0)-(q.k||0))*(1-exp(-dt*9));ga(q.b,q.fas,q.k,kor?1:0)
 if(bar)for(const [a,s,u] of q.b.arms){a.rotation.set(-1.15,0,-s*.1);u.rotation.set(-.55,0,0)}   // bär
 if(nere){q.ner=q.ner||t;g.position.y+=q.b.emote(10,(t-q.ner)/1000);return}
 q.ner=0
 if(v){if(v[5]>0&&v[5]!==q.v5){q.v5=v[5];q.p5=t}if(q.p5&&t-q.p5<420)q.b.punch(1,(t-q.p5)/1000);if(v[6]>0&&v[6]!==q.v6){q.v6=v[6];q.h6=t}if(q.h6&&t-q.h6<600)q.b.hurt((t-q.h6)/1000,-1)}
 else{if(q.pu)q.b.punch(q.pu.s,(t-q.pu.t0)/1000);if(q.hitAt&&t-q.hitAt<600)q.b.hurt((t-q.hitAt)/1000,q.hside)}
 if(q.sikt){for(const [a,s,u] of q.b.arms)if(s===q.hand||s===-q.hand){const m=s===q.hand;a.rotation.set(m?.75:-1.05,0,-s*(m?.5:.2));u.rotation.set(m?-2:-1.8,0,0)}}
 if(q.gard>t)for(const [a,s,u] of q.b.arms){a.rotation.set(-1.05,0,-s*.3);u.rotation.set(-1.87,0,0)}}
// spelaren själv och de andra spelarna när de klättrar
// t = hur långt upp på stegen man är, så att händerna flyttas bara när man klättrar
function arm(b,t){for(const [a,x,y] of b.arms){const [s,u]=typeof x==='number'?[x,y]:[y,x];a.rotation.set(-2.5+.5*s*sin(t*5),0,s*.05);u.rotation.set(-.35,0,0)}for(const [h,n,s] of b.legs){h.rotation.set(-.55-.45*s*sin(t*5),0,0);n.rotation.x=.9+.4*s*sin(t*5)}}
function egen(b){if(klatt?.typ==='stege')arm(b,klatt.s*1.6);else if(klatt)buren(b,max(0,min(1,(klatt.p[2]-klatt.vag[0][2]-.05)/.8)))}
const upp=new T.Vector3()
function buren(b,k=1){   // ligger tvärs över hans armar. k = hur långt lyftet har kommit
 b.g.rotation.x=-1.35*k;upp.set(0,1,0).applyEuler(b.g.rotation);b.g.position.x-=upp.x*.85*k;b.g.position.z-=upp.z*.85*k;const t=nu()/1800;for(const [a,x,y] of b.arms){const s=typeof x==='number'?x:y;a.rotation.set(-2.2+.6*sin(t*13+s),0,s*.6)}for(const [h,n,s] of b.legs){h.rotation.set(-.5+.6*s*sin(t*14),0,0);n.rotation.x=.7}}
function annan(b,s){const k=s.ci?.[0];if(k===1)arm(b,b.g.position.y*1.6);else if(k===2){b.burT||=nu();buren(b,max(0,min(1,(nu()-b.burT-700)/1100)))}else b.burT=0;if(k!==2&&b.varBuren)b.g.rotation.x=0;b.varBuren=k===2}

// ---------------------------------------------------------------- bygget: allt på däcket i ett enda nät med färg per yta
let G=null
function bygg(){
 const s=S();if(!s?.g||!globalThis.KVrider||!globalThis.KVscene)return
 byggt=true
 hampus=gubbe(STIL[del?1:0]);hampus.g.position.set(HAMPUS[0],A.mark(HAMPUS[0],HAMPUS[1]),HAMPUS[1]);hampus.g.rotation.y=HAMPUS[2];hampus.g.add(namnskylt('Hampus Nemi'))
 const pos=[],col=[],C=new T.Color(),tri=(c,...p)=>{C.set(c);for(const q of p){pos.push(q[0],q[2],q[1]);col.push(C.r,C.g,C.b)}},Q=(c,a,b,d,e)=>tri(c,a,b,d,a,d,e)
 const b=(f,r,h,l,w,t,c,lut=0)=>{const p=(i,j,k)=>[f+i*l/2+lut*k*t/2,r+j*w/2,h+k*t/2];for(const q of [-1,1]){Q(c,p(q,-1,-1),p(q,1,-1),p(q,1,1),p(q,-1,1));Q(c,p(-1,q,-1),p(1,q,-1),p(1,q,1),p(-1,q,1));Q(c,p(-1,-1,q),p(1,-1,q),p(1,1,q),p(-1,1,q))}}
 const mork=(c,k)=>C.set(c).multiplyScalar(k).getHex(),VIT=0xe8e6df,STAL=0xc9ced1,GUL=0xe0b12a,D=DACK
 for(const [typ,f,r,l,w,h,c] of LAST){
  if(typ==='cont')for(let n=0;n<round(h/2.6);n++){const y=D+n*2.6,k=n%2?[RD,GA,BL][round(abs(f))%3]:c;b(f,r,y+1.28,l,w,2.5,k)
   for(let i=0;i<9;i++)for(const e of [-1,1])b(f-l/2+.4+i*(l-.8)/8,r+e*(w/2+.02),y+1.28,.22,.05,2.2,mork(k,.8))
   for(const e of [-1,1]){b(f+e*(l/2+.02),r,y+1.28,.04,.05,2.3,mork(k,.55));for(const q of [-.6,-.25,.25,.6])b(f+e*(l/2+.04),r+q*w/2.4,y+1.28,.05,.05,2.2,STAL)}}
  else if(typ==='lada'){b(f,r,D+h/2,l,w,h,c);for(const e of [-1,1]){b(f,r+e*(w/2+.02),D+h/2,l,.05,.14,mork(c,.7));b(f+e*(l/2-.08),r,D+h/2,.16,w+.06,h+.03,mork(c,.7))}}
  else if(typ==='hus'){   // plåthus med en dörr som inte leder någonstans
   const e=r>0?-1:1;b(f,r,D+h/2,l,w,h,c);b(f,r,D+h+.05,l+.25,w+.25,.1,STAL);b(f,r+e*(w/2+.03),D+1.05,.95,.06,1.85,0x7f8a90);b(f,r+e*(w/2+.06),D+1.45,.34,.05,.34,0x24394f);b(f+.33,r+e*(w/2+.1),D+1,.07,.12,.24,0x3b3f44)
   b(f,r+e*(w/2+.1),D+.1,1.05,.2,.16,GUL);b(f-.6,r,D+h+.4,.3,.3,.7,STAL);b(f-.6,r+e*.16,D+h+.62,.42,.42,.3,STAL);b(f+l/2+.03,r,D+1.3,.05,.6,.4,0xc0392b)}
  else{   // en gammal båt på bockar
   const n=8,o=[],u=[],bw=t=>w/2*(t<.6?.86+.14*sin(t/.6*PI/2):cos((t-.6)/.4*PI/2)**.7);for(let i=0;i<=n;i++){const t=i/n;o.push([f-l/2+l*t,bw(t),D+1.72+.3*t*t]);u.push([f-l/2+.25+(l-.9)*t,bw(t)*.35,D+.62])}
   for(let i=0;i<n;i++)for(const e of [-1,1]){const p=(q,k=1)=>[q[0],r+e*q[1]*k,q[2]],m=(a,z)=>[a[0]*.6+z[0]*.4,r+e*(a[1]*.86+z[1]*.14),a[2]*.55+z[2]*.45];Q(c,p(o[i]),p(o[i+1]),m(o[i+1],u[i+1]),m(o[i],u[i]));Q(0x7a3a2c,m(o[i],u[i]),m(o[i+1],u[i+1]),p(u[i+1]),p(u[i]));Q(0x9b7446,p(o[i],1.04),p(o[i+1],1.04),p(o[i+1],.9),p(o[i],.9));Q(0x5f6f78,p(o[i],.95),p(o[i+1],.95),[o[i+1][0],r,o[i+1][2]+.22],[o[i][0],r,o[i][2]+.22])}
   Q(c,[o[0][0],r-o[0][1],o[0][2]],[o[0][0],r+o[0][1],o[0][2]],[u[0][0],r+u[0][1],u[0][2]],[u[0][0],r-u[0][1],u[0][2]]);b(f-.3,r,D+2.15,1.5,w*.55,.55,0xd9d4c6);b(f+.47,r,D+2.2,.05,w*.5,.35,0x24394f)
   for(const e of [-.28,.24]){b(f+e*l,r,D+.35,.18,w*.8,.7,0x6d4a28);for(const q of [-1,1])b(f+e*l,r+q*w*.4,D+.6,.14,.12,1.2,0x6d4a28)}}
 }
 // relingen: öppen vid stegarna, och fortsätter runt fördäcket
 const F1=34.4,rel=f=>min(5.72,bredd(f)-.12)
 for(const e of [-1,1]){
  for(const [a,z] of [[-28.3,STEGE-.65],[STEGE+.65,26.5]]){const n=round((z-a)/3);for(let i=0;i<=n;i++)b(a+(z-a)*i/n,e*5.72,D+.5,.09,.09,1.05,VIT);for(const h of [.55,1])b((a+z)/2,e*5.72,D+h,z-a,.07,.07,VIT)}
  let v=null;for(let f=26.5;f<=F1+.1;f+=1.32){const r=rel(f);b(f,e*r,D+.5,.09,.09,1.05,VIT);if(v)for(const h of [.55,1])for(const o of [-.035,.035])Q(VIT,[v[0],e*v[1],D+h+o-.03],[f,e*r,D+h+o-.03],[f,e*r,D+h+o+.03],[v[0],e*v[1],D+h+o+.03]);v=[f,r]}
  // stegen på skrovet: gul, ända ner i vattnet
  for(const k of [-.34,.34]){b(STEGE+k,e*6.08,2.35,.09,.09,6,GUL);b(STEGE+k,e*5.72,D+.78,.08,.8,.08,GUL)}for(let h=-.4;h<D+.3;h+=.36)b(STEGE,e*6.08,h,.68,.07,.07,GUL)
  for(let h=.6;h<4.2;h+=1.2)for(const k of [-.34,.34])b(STEGE+k,e*5.95,h,.06,.3,.06,GUL);b(STEGE,e*5.2,D+.03,1.5,.9,.04,GUL)}
 b(F1,0,D+.55,.08,2*rel(F1),.08,VIT);b(F1,0,D+1,.08,2*rel(F1),.08,VIT)
 // kaptenens brygga: golvet, räcket, stegen upp dit och hytten med fönster runt om
 const W=0xf2f1ec,y=UPP;b(-34.6,0,y-.05,8.2,12,.1,0x5a4b3f);b(-29.55,0,y-.07,2.1,11.7,.14,0x8a9196)
 for(const e of [-1,1])for(const h of [.55,1.05])b(-29.55,e*5.8,y+h,2.1,.06,.06,VIT)
 for(const [a,z] of [[-5.8,TSTEGE[1]-.45],[TSTEGE[1]+.45,5.8]]){for(const h of [.55,1.05])b(-28.55,(a+z)/2,y+h,.06,z-a,.06,VIT);const n=max(1,round((z-a)/1.8));for(let i=0;i<=n;i++)b(-28.55,a+(z-a)*i/n,y+.55,.07,.07,1.1,VIT)}
 for(const k of [-.34,.34])b(-28.6,TSTEGE[1]+k,(D+y+1)/2,.09,.09,y+1-D,GUL);for(let h=D+.3;h<y+.1;h+=.36)b(-28.6,TSTEGE[1],h,.07,.68,.07,GUL)
 const vag=(f,r,l,w)=>{b(f,r,y+.5,l,w,1,W);b(f,r,y+2.4,l,w,.6,W)},[d0,d1]=[DORR[0]-DORR[1],DORR[0]+DORR[1]]
 vag(-30.6,(-6+d0)/2,.16,d0+6);vag(-30.6,(6+d1)/2,.16,6-d1);b(-30.6,DORR[0],y+2.45,.16,DORR[1]*2,.5,W);vag(-38.6,0,.16,12);for(const e of [-1,1])vag(-34.6,e*5.95,8,.16)
 for(const [f,r] of [[-30.6,-5.95],[-30.6,-3.4],[-30.6,-.4],[-30.6,d0],[-30.6,d1],[-30.6,5.95],[-38.6,-5.95],[-38.6,-2],[-38.6,2],[-38.6,5.95],[-34.6,-5.95],[-34.6,5.95]])b(f,r,y+1.35,.18,.18,2.7,W)
 b(-34.6,0,y+2.77,9,13,.16,W);b(-34.6,0,y+2.9,8.4,12.4,.12,0xb3261e)
 // inredningen: instrumentbordet med ratt och skärmar, kartbordet, soffan
 b(-31.2,-1,y+.45,.7,4.2,.9,0x3b4a57);b(-31.1,-1,y+.98,.6,4.2,.18,0x24313c);for(let i=0;i<4;i++){b(-31.35,-2.6+i*1.05,y+1.12,.06,.7,.42,0x111820,-.3);b(-31.39,-2.6+i*1.05,y+1.12,.02,.6,.34,[0x3fd07a,0x3aa0e0,0xe0b12a,0x3fd07a][i],-.3)}
 for(let i=0;i<10;i++){const t=i*PI/5;b(-31.75,-1.2+.32*cos(t),y+1+.32*sin(t),.06,.2,.09,0x6d4a28)}b(-31.75,-1.2,y+1,.05,.6,.05,0x6d4a28);b(-31.75,-1.2,y+1,.05,.05,.6,0x6d4a28)
 b(-36.4,-3.6,y+.42,1.3,1.8,.84,0x7a5230);b(-36.4,-3.6,y+.87,1.5,2,.06,0x9b6b3f);b(-36.5,-3.3,y+.91,1,1.2,.012,0xe9dfc0);b(-37.7,3.6,y+.25,.8,2.6,.5,0x2f4f6f);b(-38.1,3.6,y+.7,.2,2.6,.6,0x2f4f6f);b(-38.45,0,y+1.6,.04,1.6,.9,0x8fb7c9)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
 const g=new T.Group(),m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;g.add(m)
 const glas=new T.MeshLambertMaterial({color:0x9fd0e6,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),ruta=(f,r,l,w)=>{const q=new T.Mesh(new T.BoxGeometry(l,1.1,w),glas);q.position.set(f,y+1.55,r);g.add(q)}
 ruta(-30.6,(-6+d0)/2,.04,d0+6);ruta(-30.6,(6+d1)/2,.04,6-d1);ruta(-38.6,0,.04,12);for(const e of [-1,1])ruta(-34.6,e*5.95,8,.04)
 // p-rullen: en filmrulle i en burk
 const r=new T.Group(),sv=new T.MeshLambertMaterial({color:0x1a1c20}),gr=new T.MeshLambertMaterial({color:0xc4c9cd});for(const [h,R,M] of [[0,.24,gr],[.05,.2,sv],[.1,.24,gr]]){const q=new T.Mesh(new T.CylinderGeometry(R,R,h===.05?.08:.02,20),M);q.position.y=h;r.add(q)}
 for(let i=0;i<5;i++){const q=new T.Mesh(new T.CylinderGeometry(.045,.045,.026,10),sv);q.position.set(.14*cos(i*1.257),.1,.14*sin(i*1.257));r.add(q)}r.position.set(-36.2,y+.93,-3.1);g.add(r)
 s.g.add(g);G={g,rulle:r}}

// kameran: håll den fri från containrar och inne i hytten
function kamera(d){
 if(!P.ship)return d
 const up=uppe(),s=S(),w=P.a+(P.camA||0),[f0,r0]=s.local(P.x,P.z),inne=up&&f0<-30.4;P.takH=inne?2.5:0
 for(let t=.4;t<=d;t+=.2){const [f,r]=s.local(P.x-t*cos(w),P.z-t*sin(w))
  if(inne?f>-30.8&&abs(r-DORR[0])>DORR[1]||f<-38.3||abs(r)>5.7:!up?f<-28.7||LAST.some(([,a,b,l,b2,h])=>h>2.2&&abs(f-a)<l/2+.15&&abs(r-b)<b2/2+.15):false)return max(.9,t-.3)}
 return d}

// ---------------------------------------------------------------- nätet
const r2=v=>round(v*100)/100
function net(){
 const l=FOLK.filter(q=>q.egen).map(q=>[q.nr,r2(q.f),r2(q.r),r2(vrid(q.a)),q.lage==='nere'?5:q.ga|0,q.pu?round(q.pu.t0)%1e6+1:0,q.hitAt&&nu()-q.hitAt<600?round(q.hitAt)%1e6+1:0])
 return klatt||l.length||U1()?[klatt?klatt.typ==='buren'?2:1:0,U1()?1:0,l]:0}
function tvatta(c){
 if(!Array.isArray(c)||c.length!==3||!Array.isArray(c[2]))return 0
 const n=(v,a,b)=>max(a,min(b,+v))
 return [[0,1,2].includes(c[0])?c[0]:0,c[1]?1:0,c[2].slice(0,FOLK.length).filter(q=>Array.isArray(q)&&q.length===7&&q.every(v=>Number.isFinite(+v))).map(q=>[n(q[0],0,FOLK.length-1)|0,n(q[1],-40,36),n(q[2],-7,7),n(q[3],-7,7),n(q[4],0,5)|0,n(q[5],0,1e7),n(q[6],0,1e7)])]}

export const CORAL=globalThis.KVCORAL={init(a){A=a;P=a.P;GOONER.init({...a,hampus:()=>[HAMPUS[0],HAMPUS[1]]})},stil:STIL,get idag(){return STIL[del?1:0]},label,use,tick,walk,vagg,klattrar,slag,kamera,net,tvatta,egen,annan,rubrik,av,ombordH,svara,get kontakt(){return del>=3},LAST,
 last:LAST,get klatt(){return klatt},get folk(){return FOLK},bella:BELLA,olle:OLLE,get med(){return med},get del(){return del},
 // bilen på däcket: närmaste fria läge när den kör in i något (halva längden ef, halva bredden er)
 bil(f,r,ef,er){for(const [,a,b,l,w] of LAST){const u=f-a,v=r-b,du=l/2+ef-abs(u),dv=w/2+er-abs(v);if(du>0&&dv>0){if(du<dv)f+=du*(sign(u)||1);else r+=dv*(sign(v)||1)}}return [f,r]},
 andel(U){if(U?.del===2)return U.nummer?1:min(1,BELLA.k);if(U?.del!==1)return null;if(uppe()&&KAP.lage==='slass')return max(0,KAP.liv/KAPTEN.liv);return P.ship?min(1,upptackt):null},
 prov:{bild,HAMPUS,slumpbild,fritt,RUNDA,gangfri,gubbe,sjomanna,A:()=>A,starta,S,ut,kasta}}
