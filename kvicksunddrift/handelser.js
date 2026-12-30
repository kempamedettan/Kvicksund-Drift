// Oskar 0.192: händelser på Stensjöpärlan som ibland inträffar, och Tommens lägenhet.
// 1. En kille utan tröja står utanför sin dörr och fönar sitt långa hår, och går sedan in. 2. Två poliser håller fast en man på marken (ovanligare).
// 3. Tommen lämnar sin stol på Papa Jun, vinglar hem över gångbanan på bron och frågar den som är i närheten om man vill komma in.
//
// Allt räknas ur rummets klocka (KVM.now), så att alla spelare ser samma sak samtidigt. Inget skickas över nätet.
// 4. Lokalen på utsidan mot bron, bakom den blå dörren (huset byggs i stensjo.js).
// Lägenheten och lokalen ligger långt utanför kartan (KX,KZ), på samma sätt som klubben (klubb.js). u = x från mitten, v = z.
import * as T from './three.js'
import {v70,blink} from './polisbil.js'
import {LOKAL} from './stensjo.js'
import {BILJARD} from './biljard.js'
import {LAGENHET} from './lagenhet.js'   // Oskar 0.193: lägenheterna man kan köpa
const {cos,sin,atan2,hypot,PI,min,max,abs,exp,floor,round,random}=Math

// ---------------------------------------------------------------- siffrorna: varv = sekunder mellan lottningarna, chans, langd = så länge syns det
const FON={varv:600,chans:.5,langd:200,salt:3,plats:[4.27,-439.74],dorr:[5.44,-440.41],vinkel:-1.05,inat:[.8366,-.5477]}
const GRIP={varv:900,chans:.35,langd:180,salt:7,plats:[9,-394],vinkel:2.2,bil:[13.6,-390.2,1.1]}
const HEM={varv:1080,chans:.55,salt:11,fart:1.5}
// Tommens väg: ner för trappan från Papa Jun, gångbanan över bron och in på gården till huset längst bort
const VAG=[[100.5,-191.5],[102,-191.5],[103,-190],[103.75,-190],[106,-191.25],[106,-192],[104.75,-193.5],[104,-195.75],[103.5,-197.25],[102.25,-197.75],[98,-198.6],[94,-200.2],[90,-202.2],[87,-203.6],[81,-201],[75,-199],[66,-192],[62,-190],[45,-181],[38,-178],[31,-178],[26,-181],[22,-185],[18,-191],
 [-14,-278],[-35,-334],[-49,-373],[-56,-391],[-62,-411],[-41,-411],[-38,-411.5],[-35,-414.5],[-32,-416.5],[-26,-416],[-23,-413],[-17,-413.5],[-13,-412.5],[-12,-409],[-11.5,-405.5],[-7.5,-401.5],[-2,-395.5],[4,-389.5],[10,-383.5],[16,-377.5],[18.35,-374.75]]
const DORR=[19,-372.99],DORRUT=[-.3455,-.9384]   // [x, z] vid dörren och riktningen rakt ut från den

let A=null,P=null,T0=0,varIn=false,gar=0
const klocka=()=>(globalThis.KVM?.now?.()??Date.now())/1000,nu=()=>performance.now(),andra=()=>globalThis.KVM?.spelare||[]
const avst=(x,z)=>hypot(P.x-x,P.z-z),vrid=v=>atan2(sin(v),cos(v)),valj=l=>l[random()*l.length|0]
const prov={}   // test: prov.hem=klocka() startar händelsen nu
// pågår händelsen? svarar med sekunder sedan den började, annars -1
function lage(H,namn){
 const t=klocka();if(prov[namn]!=null)return t-prov[namn]
 const n=floor(t/H.varv),v=sin(n*47.3+H.salt*91.7)*43758.5453;return v-floor(v)<H.chans?t-n*H.varv:-1}
// saker dyker inte upp eller försvinner mitt framför en: man ska vara en bit bort eller titta åt ett annat håll
const osedd=(x,z)=>{const d=avst(x,z);if(d>75||A.home())return true;const a=P.a+(P.camA||0);return d>14&&(x-P.x)*cos(a)+(z-P.z)*sin(a)<0}

// ---------------------------------------------------------------- figurerna
const LADA=new T.BoxGeometry(1,1,1),CYL=new T.CylinderGeometry(.5,.5,1,14),LAM=new Map(),lam=c=>{if(!LAM.has(c))LAM.set(c,new T.MeshLambertMaterial({color:c}));return LAM.get(c)}
const bit=(p,x,y,z,w,h,d,c,geo=LADA)=>{const m=new T.Mesh(geo,lam(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;p.add(m);return m}
function gubbe(stil){const b=globalThis.KVnpc(true);b.dress(stil);b.g.rotation.order='YXZ';b.g.visible=false;b.sida={};for(const [a,x,y] of b.arms){const [k,u]=typeof x==='number'?[x,y]:[y,x];b.sida[k]=[a,u]}return b}
const sag=(b,t,ms=3200)=>globalThis.KVspeak?.(b,t,ms)
function ga(b,fas,k){
 for(const [h,n,s] of b.legs){h.rotation.set(k*(s*.45*sin(fas)-.05),0,0);n.rotation.x=k*(.15+.65*max(0,s*cos(fas)))}
 for(const s of [-1,1]){const [a,u]=b.sida[s];a.rotation.set(-s*k*.5*sin(fas),0,s*.12);u.rotation.set(-.25-k*.3,0,0)}}

// en dörr i en husvägg som kan öppnas: mörk öppning och ett dörrblad som svänger utåt. in = riktningen in genom väggen
function portoppning([x,z],[ix,iz]){
 const g=new T.Group(),blad=new T.Group(),y=A.golv(x-ix*.6,z-iz*.6);g.position.set(x-ix*FRAM,y,z-iz*FRAM);g.rotation.y=atan2(-ix,-iz);globalThis.KVscene.add(g)
 bit(g,0,1.03,0,.94,2.02,.012,0x15171a);blad.position.set(.47,0,.012);g.add(blad);bit(blad,-.47,1.03,.02,.94,2.02,.05,0x5b7bb0)
 for(const [q,w,c] of [[.045,.4,0xf4f3ee],[.055,.28,0x2c3a44]]){const m=bit(blad,-.47,1.55,q,w,.03,w,c,CYL);m.rotation.x=PI/2}bit(blad,-.85,1,.07,.05,.05,.1,0xc9ccd0)
 return k=>{g.visible=k>.01;blad.rotation.y=k*1.75}}
const FRAM=.13

// ---------------------------------------------------------------- 1. killen som fönar håret
let fon=null,fonS=-1
const FONSAG=['Håret måste torka innan jag går ut!','Fönen inne har gått sönder. Den här är grannens.','Va? Jag hör inget, jag fönar!','Man ska aldrig sova med blött hår.','Känn vad lent det blir!']
function fona(dt,t){
 const vill=(()=>{const s=lage(FON,'fon');fonS=s;return s>=0&&s<FON.langd+5.5})(),[x,z]=FON.plats
 if(!fon){if(!vill)return
  fon={b:gubbe(['#e6b184','#3a5f8f','#e8edeb',null,null,'2.2','183.76.2.0.0.0.1']),pa:false,sag:0,slingor:[]}
  const b=fon.b;b.g.position.set(x,A.golv(x,z),z);b.g.rotation.y=FON.vinkel
  // magen och bröstet på en bar överkropp
  for(const k of [-1,1])bit(b.g,k*.095,1.27,.158,.012,.012,.012,0xb8755a);bit(b.g,0,.99,.142,.016,.02,.012,0xb8855f)
  // fönen i höger hand, sladden går till dörren
  const h=new T.Group();b.sida[-1][1].add(h);h.position.set(0,-.33,.04);bit(h,0,0,0,.045,.15,.05,0x22252b);const r=bit(h,0,.09,.05,.09,.2,.09,0xd23c4e,CYL);r.rotation.x=PI/2;const r2=bit(h,0,.09,.165,.075,.05,.075,0x22252b,CYL);r2.rotation.x=PI/2
  const g=new T.Group(),y=A.golv(x,z)+.02,p=[[x,z],[x+.35,z+.25],[x+.8,z-.35],FON.dorr];for(let i=1;i<p.length;i++){const [a,c]=p[i-1],[d,e]=p[i],l=hypot(d-a,e-c),m=bit(g,(a+d)/2,y,(c+e)/2,l+.02,.018,.022,0x22252b);m.rotation.y=-atan2(e-c,d-a)}globalThis.KVscene.add(g);fon.sladd=g
  fon.fon=h;fon.port=portoppning(FON.dorr,FON.inat)
  // slingor som fladdrar i luften från fönen
  for(let i=0;i<9;i++){const q=new T.Group();q.position.set(.13-(i%3)*.05,.1-(i/3|0)*.07,-.13);b.head.add(q);const m=bit(q,0,-.13,0,.035,.28,.02,i%2?0xd8b45a:0xe6c878);m.castShadow=false;const q2=new T.Group();q2.position.y=-.26;q.add(q2);bit(q2,0,-.08,0,.026,.17,.016,0xe6c878).castShadow=false;fon.slingor.push([q,q2,i])}}
 if(vill?!fon.pa&&fonS<FON.langd&&osedd(x,z):fon.pa)fon.pa=vill
 const b=fon.b,d=avst(x,z),syns=fon.pa&&d<200;b.g.visible=fon.sladd.visible=syns;fon.port(0);if(!syns)return
 // håret är torrt: han slutar föna, vänder sig om, öppnar dörren och går in
 const e=fonS-FON.langd;if(e>=0){
  if(!fon.klar){fon.klar=1;if(d<25)sag(b,'Torrt! Nu går jag in.',2600)}
  const [X,Z]=FON.dorr,l=hypot(X-x,Z-z),ux=(X-x)/l,uz=(Z-z)/l,g=max(0,min(1,(e-1.6)/2.6)),m=g*(l+1);b.g.position.set(x+ux*m,A.golv(x,z),z+uz*m);fon.sladd.visible=e<1.2
  b.g.rotation.set(0,FON.vinkel+vrid(atan2(ux,uz)-FON.vinkel)*min(1,e/1.3),0);b.head.rotation.set(0,0,0);ga(b,e*7,g>0?.8:0)
  for(const [q,q2,i] of fon.slingor){q.rotation.set(.05,0,.04*sin(t*3+i));q2.rotation.set(0,0,0)}
  fon.port(min(1,max(0,(e-.9)/.7))*(1-max(0,min(1,(e-4.4)/.8))));b.g.visible=g<1;return}
 fon.klar=0;b.g.position.set(x,A.golv(x,z),z)
 const s=sin(t*1.7),byt=floor(t/7)%2
 b.g.rotation.set(0,FON.vinkel+.12*sin(t*.6),.03*s);b.head.rotation.set(.12+.1*sin(t*1.1),.25*s,.3+.1*s)
 const [a1,u1]=b.sida[-1],[a2,u2]=b.sida[1]
 a1.rotation.set(-1.15+.16*s,0,-.95-.12*sin(t*2.6));u1.rotation.set(-1.95+.12*sin(t*2.6),0,-.25)
 if(byt){a2.rotation.set(-1.9+.15*sin(t*3.4),0,.75);u2.rotation.set(-1.75+.25*sin(t*3.4),0,0)}else{a2.rotation.set(.05,0,.35);u2.rotation.set(-1.1,0,-.7)}   // drar fingrarna genom håret, eller handen i sidan
 for(const [h,n,k] of b.legs){h.rotation.set(k*.05,0,k*.05);n.rotation.x=.06+.04*(k>0?s:-s)}
 for(const [q,q2,i] of fon.slingor){const v=.75+.35*sin(t*13+i*1.9)+.2*sin(t*21+i);q.rotation.set(v*.6,0,.75+.3*v);q2.rotation.set(.3*sin(t*17+i),0,.35*sin(t*15+i*2.3))}
 if(d<8&&nu()>fon.sag){fon.sag=nu()+9000+random()*5000;sag(b,valj(FONSAG),3800)}}

// ---------------------------------------------------------------- 2. polisgripandet
let grip=null,gripS=-1
// när bilen kör iväg: runt gården och ut på Kvicksundsstigen
const KORVAG=[GRIP.bil,[15,-386.9],[15.2,-384.6],[13.6,-382.6],[10.5,-381.2],[6.35,-380.9],[3.16,-382.2],[-1.75,-387.3],[-4.94,-392.6],[-7.1,-397.9],[-11.5,-412.7],[-14.6,-430.9],[-16.3,-443.4],[-16.6,-449.2],[-15.9,-455],[-19.5,-466.7],[-28.2,-476.1],[-38,-484.5],[-49,-490],[-64.2,-493],[-73,-494]],KORL=[0],KORFART=6.5
for(let i=1;i<KORVAG.length;i++)KORL.push(KORL[i-1]+hypot(KORVAG[i][0]-KORVAG[i-1][0],KORVAG[i][1]-KORVAG[i-1][1]))
const KORHEL=KORL[KORL.length-1],korP=s=>{s=max(0,min(KORHEL-.01,s));let i=1;while(KORL[i]<s)i++;const k=(s-KORL[i-1])/(KORL[i]-KORL[i-1]),a=KORVAG[i-1],b=KORVAG[i];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
const GRIPSAG=[[0,'Släpp mig! Jag har inte gjort något!'],[1,'Ligg still!'],[0,'Aj, armen!'],[2,'Lugna ner dig nu!'],[0,'Jag skulle bara låna den!'],[1,'Sluta sprattla!'],[0,'Ni får aldrig med mig!'],[2,'Bilen väntar på dig!']]
function gripa(dt,t){
 const vill=(()=>{const s=lage(GRIP,'grip');gripS=s;return s>=0&&s<GRIP.langd+10+KORHEL/KORFART})(),[x,z]=GRIP.plats,v=GRIP.vinkel
 if(!grip){if(!vill)return
  const polis=l=>gubbe(['#16233f','#141c30','#15161a','#16233f','polis...polismossa','0.0',l])
  grip={man:gubbe(['#6b7a3a','#3b4654','#d9d9d4',null,null,'0.1','156.54.1.1.1']),p:[polis('186.88.1.0.0'),polis('180.80.1.1.0')],bil:v70(),pa:false,sag:0,nr:0}
  const [bx,bz,ba]=GRIP.bil;grip.bil.m.position.set(bx,A.golv(bx,bz),bz);grip.bil.m.rotation.y=-ba-PI/2;grip.bil.m.visible=false;globalThis.KVscene.add(grip.bil.m)}
 const G=grip;if(vill?!G.pa&&gripS<GRIP.langd&&osedd(x,z)&&osedd(...GRIP.bil):G.pa)G.pa=vill
 const d=avst(x,z),syns=G.pa&&d<220;G.man.g.visible=G.p[0].g.visible=G.p[1].g.visible=syns;G.bil.m.visible=G.pa;blink(G.bil.m,G.pa,klocka()*1000);if(!G.pa)return
 // efter tre minuter leder de honom till bilen och kör iväg
 const slut=gripS-GRIP.langd;{const kor=max(0,slut-10),s=min(KORHEL,KORFART*(kor<3?kor*kor/6:kor-1.5)),bil=G.bil.m;G.kor=kor>0
  if(kor>0){const [u,w]=korP(s),[u2,w2]=korP(s+3.2);bil.position.set(u,A.golv(u,w),w);if(s<KORHEL-3.3)bil.rotation.y=-atan2(w2-w,u2-u)-PI/2}else{const [bx,bz,ba]=GRIP.bil;bil.position.set(bx,A.golv(bx,bz),bz);bil.rotation.y=-ba-PI/2}}
 if(slut>=0){G.sagt||(G.sagt=1,d<40&&sag(G.p[0],'Så. Nu åker vi till stationen.',3000));eskort(G,slut,syns);return}
 G.sagt=0;for(const b of [G.man,...G.p])b.g.scale.setScalar(1);if(!syns)return
 // var elfte sekund försöker han ta sig upp, och trycks ner igen
 const c=t%11,upp=c<3?sin(min(1,c/1.5)*PI/2)*(c<1.5?1:max(0,1-((c-1.5)/.5)**2)):0,kamp=.35+.65*max(upp,.5+.5*sin(t*1.3)),y=A.golv(x,z),dx=sin(v),dz=cos(v),nx=cos(v),nz=-sin(v)
 const m=G.man;m.g.position.set(x,y+.15+.1*upp,z);m.g.rotation.set(PI/2-.5*upp,v+.09*kamp*sin(t*6),.22*kamp*sin(t*4.3))
 m.head.rotation.set(-.55-.2*upp,.6*sin(t*2.7)*kamp,0)
 for(const [h,n,k] of m.legs){h.rotation.set(.1+k*.28*kamp*sin(t*8.5),0,k*.13);n.rotation.x=.45+.75*kamp*max(0,sin(t*8.5+(k>0?0:PI)))}
 for(const k of [-1,1]){const [a,u]=m.sida[k];if(k>0){a.rotation.set(.75+.15*kamp*sin(t*7),0,-.35);u.rotation.set(-1.35,0,-.5)}   // ena armen hålls på ryggen
  else{a.rotation.set(-1.5-.5*upp+.35*kamp*sin(t*7.4),0,-.75-.3*kamp*sin(t*5));u.rotation.set(-.9+.8*upp,0,0)}}
 // poliserna på knä, en vid axlarna och en vid benen på andra sidan
 G.p.forEach((b,i)=>{const e=i?-1:1,l=i?.5:1.08,ut=.7+.06*upp,ry=i?.5:.9
  b.g.position.set(x+dx*l+nx*e*ut,y-.44+.12*upp*(i?.5:1),z+dz*l+nz*e*ut);b.g.rotation.set(.62-.28*upp+.05*kamp*sin(t*5+i),v+(e>0?-PI/2:PI/2)+(i?.12:-.1),.06*kamp*sin(t*3.7+i*2))
  b.head.rotation.set(.12,.2*sin(t*1.9+i),0)
  for(const [h,n,k] of b.legs){const fram=k===(i?1:-1);h.rotation.set(fram?-1.55:-.55,0,k*.12);n.rotation.x=fram?1.05:1.85}
  for(const k of [-1,1]){const [a,u]=b.sida[k];a.rotation.set(-1.02+.2*upp+.07*kamp*sin(t*7+k),0,-k*.1);u.rotation.set(-.12-.35*upp,0,0)}})
 if(d<16&&nu()>G.sag){const [w,txt]=GRIPSAG[G.nr++%GRIPSAG.length];G.sag=nu()+3600+random()*1500;sag(w?G.p[w-1]:m,txt,3000)}}

// de går på rad till bilens dörrar: mannen i mitten med händerna på ryggen, en polis på var sida
function eskort(G,e,syns){
 const [x,z]=GRIP.plats,[bx,bz,ba]=GRIP.bil,sx=sin(ba),sz=-cos(ba),v=GRIP.vinkel,start=[[0,.4],[.75,1.1],[-.75,.5]],ner=[[.95,-.35],[.95,.55],[.95,-1.1]]
 ;[G.man,...G.p].forEach((b,i)=>{
  const [s0,l]=start[i],ax=x+sin(v)*l+cos(v)*s0,az=z+cos(v)*l-sin(v)*s0,[ut,f]=ner[i],s=(bx-x)*sx+(bz-z)*sz>0?-1:1,ex=bx+sx*ut*s+cos(ba)*f,ez=bz+sz*ut*s+sin(ba)*f
  const upp=min(1,e/1.2),t0=1.4+i*.35,k=max(0,min(1,(e-t0)/5)),in1=e>t0+5.5
  b.g.visible=syns&&!in1;if(!b.g.visible)return
  const X=ax+(ex-ax)*k,Z=az+(ez-az)*k,dit=atan2(ex-ax,ez-az);b.g.position.set(X,A.golv(X,Z)-.3*(1-upp),Z);b.g.rotation.set((1-upp)*(i?.5:1),dit,0);b.head.rotation.set(i?0:.35,0,0);ga(b,e*8+i,k>0&&k<1?.75:0)
  if(!i)for(const q of [-1,1]){const [a,u]=b.sida[q];a.rotation.set(.75,0,-q*.35);u.rotation.set(-.6,0,-q*.7)}
  else{const q=i===1?1:-1,[a,u]=b.sida[q];a.rotation.set(-.75,0,-q*.35);u.rotation.set(-.35,0,0)}})}

// ---------------------------------------------------------------- 3. Tommen går hem
const LEN=[0];for(let i=1;i<VAG.length;i++)LEN.push(LEN[i-1]+hypot(VAG[i][0]-VAG[i-1][0],VAG[i][1]-VAG[i-1][1]))
const HELA=LEN[LEN.length-1],vidP=(x,z)=>LEN[VAG.findIndex(p=>p[0]===x&&p[1]===z)],TRAPP=vidP(87,-203.6),BRO=[vidP(18,-191),vidP(-49,-373)],BROH=4.85   // bron är i den höjden över sjön
function paVagen(s){s=max(0,min(HELA,s));let i=1;while(i<LEN.length-1&&LEN[i]<s)i++;const [x,z]=VAG[i-1],[X,Z]=VAG[i],l=LEN[i]-LEN[i-1],k=(s-LEN[i-1])/l;return [x+(X-x)*k,z+(Z-z)*k,(X-x)/l,(Z-z)/l]}
const TOM={b:null,pa:false,s:0,vantar:0,bjud:false,var:-1,sag:0,i:0,inne:false}
const HEMSAG=['Frugan säger att jag ska komma hem …','Är det bron som gungar eller jag?','En raket till, sen går jag hem. Nej just det, jag går ju hem.','Jag känner den här bron. Vi är gamla vänner.','Vänster fot. Höger fot. Vänster fot igen.','Jag var bra på tennis förr, vet du.','Ska du också åt det här hållet?','Papa Jun, vilken man …','Hoppsan!','Snart hemma. Tror jag.']
const oppet=()=>{const l=globalThis.KB?.gap;return (x,z)=>!!l?.call(globalThis.KB,x,z)}
function tommen(dt,t){
 let s=lage(HEM,'hem');const Q=TOM
 if(s<0){if(Q.pa&&!hosT(P.x,P.z)){Q.pa=Q.bjud=Q.inne=false;Q.var=-1;Q.vantar=0;if(Q.b)Q.b.g.visible=false;if(globalThis.KVTOMMEN==='hem')globalThis.KVTOMMEN=null}
  if(!Q.pa)return;s=1e4}
 if(!Q.pa||s<Q.var-5&&!hosT(P.x,P.z)){if(globalThis.KVTOMMEN&&globalThis.KVTOMMEN!=='hem')return
  Object.assign(Q,{pa:true,bjud:false,inne:false,vantar:0,sagt:0,forst:s});globalThis.KVTOMMEN='hem'
  if(!Q.b){const b=Q.b=gubbe(['#d8603c','#243b52','#171822',null,null,'0.4.1','178.88.1.1.2']),h=new T.Group();b.prat=2.15;b.sida[-1][1].add(h);h.position.set(0,-.35,.06);bit(h,0,0,0,.1,.22,.1,0xff7a2a,CYL);bit(h,0,.12,0,.105,.02,.105,0xfff4da,CYL)}}
 Q.var=s
 const b=Q.b,S=HEM.fart*(s+.45*sin(s*.8)),gap=oppet()
 Q.s=max(0,S-Q.vantar)
 // står bron öppen väntar han vid kanten
 if(Q.s<HELA){for(let k=0;k<4;k+=.5){const [x,z]=paVagen(Q.s+k);if(gap(x,z)){let q=Q.s;while(q>0){const [u,w]=paVagen(q+3);if(!gap(u,w))break;q-=.5}Q.vantar+=Q.s-(Q.fore!=null&&Q.fore<q?Q.fore:q);Q.s=S-Q.vantar;break}}}
 const stilla=Q.fore!=null&&abs(Q.s-Q.fore)<1e-4;Q.fore=Q.s
 let k=1,dit=0
 if(Q.s<HELA){
  const [x,z,ux,uz]=paVagen(Q.s),[,,vx,vz]=paVagen(Q.s+.9),bredd=min(1,Q.s/14,(HELA-Q.s)/6)*(Q.s<TRAPP?.12:1)
  const w=bredd*(.5*sin(s*.95)+.22*sin(s*2.2)),wa=bredd*(.5*cos(s*.95)+.45*cos(s*2.2))
  const X=x-uz*w,Z=z+ux*w;b.g.position.set(X,max(A.golv(X,Z),Q.s>BRO[0]&&Q.s<BRO[1]?BROH:-9),Z);dit=atan2(ux+vx,uz+vz)-wa*.55
  if(stilla){k=0;dit=atan2(ux,uz)}
  b.g.visible=avst(X,Z)<260
  if(b.g.visible&&avst(X,Z)<14&&nu()>Q.sag){Q.sag=nu()+7500+random()*5000;sag(b,HEMSAG[Q.i++%HEMSAG.length],4200)}
  if(b.g.visible&&nu()>(Q.bub||0)){Q.bub=nu()+2600+random()*2500;globalThis.KVbubblesAt?.({head:b.head,g:b.g,prat:2.05},4)}
 }else{   // framme: letar nycklar, vänder sig om till den som är nära, och går in
  const e=(Q.s-HELA)/HEM.fart,[x,z]=VAG[VAG.length-1],mot=atan2(-DORRUT[0],-DORRUT[1]);k=0;dit=mot
  if(!Q.inne&&e>1.8&&Q.sagt!==2){Q.sagt=2;const nara=[...(P.park&&!A.home()?[P]:[]),...andra().filter(o=>o.foot)].sort((a,c)=>hypot(a.x-x,a.z-z)-hypot(c.x-x,c.z-z))[0]
   if(e<9&&nara&&hypot(nara.x-x,nara.z-z)<11){Q.bjud=true;Q.vem=nara;sag(b,'Kom in och dansa!',5200)}}
  const slut=Q.bjud?7.5:2.6,q=max(0,min(1,(e-slut)/1.1))
  if(Q.bjud&&e<slut-.6)dit=atan2(Q.vem.x-x,Q.vem.z-z)
  if(q>0)k=.8
  const X=x-DORRUT[0]*1.7*q,Z=z-DORRUT[1]*1.7*q;if(!Q.inne){b.g.position.set(X,A.golv(x,z),Z);b.g.visible=avst(x,z)<260&&q<1;if(q>=1)Q.inne=true}}
 if(Q.inne){hemma(b,t);return}
 if(!b.g.visible)return
 Q.k=(Q.k??1)+(k-(Q.k??1))*(1-exp(-dt*7));Q.fas=(Q.fas||0)+dt*(4.6+1.2*sin(s*.8+1.4))
 ga(b,Q.fas,Q.k);b.g.rotation.y+=vrid(dit-b.g.rotation.y)*(1-exp(-dt*5));b.g.rotation.z=.13*sin(s*1.9)+.05*sin(s*4.1);b.g.rotation.x=.08+.09*sin(s*1.15)
 b.head.rotation.set(.15+.2*sin(s*1.3),.25*sin(s*.7),.18*sin(s*1.7))
 {const [a,u]=b.sida[-1],dricker=max(0,sin(s*.5))**12;a.rotation.x+=-.45-1.1*dricker;a.rotation.z=-.3;u.rotation.x=-.8-1.1*dricker;b.sida[1][0].rotation.z=.35+.3*sin(s*1.9)}
}

// ---------------------------------------------------------------- lägenheten, efter planritningen (punkterna är ritningens bildpunkter)
const KX=240,KZ=6400,HOJD=2.5,SK=85,px=(x,y)=>[(x-888)/SK,(y-555)/SK]
const RUM=[[[538,134],[985,134],[985,555],[538,555]],[[291,219],[539,196],[539,526],[321,545]],[[993,134],[1261,134],[1261,555],[993,555]],[[538,564],[858,564],[858,942],[538,942]],[[867,564],[1114,564],[1114,772],[991,772],[991,942],[867,942]],[[1123,564],[1234,564],[1234,772],[1123,772]],[[1000,781],[1261,781],[1261,942],[1000,942]],
 // öppningarna mellan rummen
 [[876,550],[975,550],[975,570],[876,570]],[[1012,550],[1084,550],[1084,570],[1012,570]],[[852,640],[873,640],[873,712],[852,712]],[[1108,632],[1129,632],[1129,704],[1108,704]],[[985,855],[1006,855],[1006,927],[985,927]]].map(p=>p.map(q=>px(...q)))
const inuti=(u,v,p)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,c]=p[i],[d,e]=p[j];if((c>v)!==(e>v)&&u<(d-a)*(v-c)/(e-c)+a)b=!b}return b}
// möblerna: [x0,y0,x1,y1 på ritningen, höjd från, höjd till, färg, går att gå igenom]
const EK=0xb98d5c,VIT=0xf3f2ee,GRA=0x8c9299,MORK=0x2a2d33,TYG=0x55626e,GRON=0x4f7a3d
const MOBLER=[
 // köket: bänk längs vänstra väggen, överskåp, spis med fläkt, kyl och frys, bord med två stolar
 [538,640,590,900,0,.86,VIT],[538,640,593,900,.86,.9,0x6d5a48],[538,640,570,745,1.45,2.2,VIT,1],[538,805,570,900,1.45,2.2,VIT,1],[538,564,592,638,0,2.05,0xdfe2e4],[590,600,593,603,.9,1.4,GRA,1],
 [540,750,588,800,.9,.915,MORK,1],[589,750,592,800,.2,.75,MORK,1],[538,752,566,798,1.55,1.75,GRA,1],[546,840,580,885,.9,.915,GRA,1],[546,860,552,864,.9,1.2,GRA,1],
 [715,820,815,890,.7,.74,EK],[720,826,726,832,0,.7,EK,1],[804,826,810,832,0,.7,EK,1],[720,878,726,884,0,.7,EK,1],[804,878,810,884,0,.7,EK,1],[675,835,708,870,.42,.46,MORK],[675,835,679,870,.46,.9,MORK,1],[822,835,854,870,.42,.46,MORK],[850,835,854,870,.46,.9,MORK,1],
 // hallen: hyllan vid klädkammaren, matta, krokar
 [1000,745,1114,772,0,2.1,VIT],[880,800,960,925,0,.012,0x6a5b52,1],[868,740,872,830,1.6,1.66,EK,1],[868,750,880,775,1.05,1.6,0x3c4f6b,1],[868,790,880,815,1.1,1.6,0x7b3b34,1],
 // vardagsrummet: soffa mot köksväggen, soffbord undanskjutet, tv, högtalare, matta, hylla, växt
 [580,498,790,552,.12,.42,TYG],[580,535,790,554,.42,.85,TYG],[570,498,584,554,.12,.62,TYG],[786,498,800,554,.12,.62,TYG],[600,502,680,534,.42,.52,0x6b7a87,1],[690,502,770,534,.42,.52,0x6b7a87,1],[605,528,640,538,.5,.82,0xe0a43c,1],
 [945,220,982,420,.1,.45,VIT],[972,250,976,390,.6,1.4,MORK,1],[955,175,982,205,0,1.05,MORK],[955,435,982,465,0,1.05,MORK],[950,182,955,198,.62,.85,GRA,1],[950,442,955,458,.62,.85,GRA,1],[640,215,850,425,0,.014,0xb8584a,1],[655,230,835,410,.014,.018,0xe3cba0,1],
 [545,140,585,170,0,.4,0xd8d2c8],[548,142,582,168,.4,1.3,GRON,1],
 // matrummet: bord, fyra stolar
 [370,330,460,430,.7,.75,EK],[376,336,384,344,0,.7,EK,1],[446,336,454,344,0,.7,EK,1],[376,416,384,424,0,.7,EK,1],[446,416,454,424,0,.7,EK,1],[395,290,432,322,.42,.46,VIT],[395,286,432,290,.46,.9,VIT,1],[395,438,432,470,.42,.46,VIT],[395,470,432,474,.46,.9,VIT,1],[405,370,425,390,.75,.95,0x9fc3d6,1],[409,374,421,386,.95,1.2,GRON,1],
 // sovrummet: säng, sängbord, linneskåp
 [1090,230,1258,395,.12,.38,EK],[1092,233,1256,392,.38,.58,0xf4f3ef],[1092,233,1190,392,.58,.62,0x3f5d7d,1],[1205,245,1245,305,.58,.7,VIT,1],[1205,320,1245,380,.58,.7,VIT,1],[1256,225,1261,400,.3,1.1,EK,1],[1222,190,1258,222,0,.5,VIT],[1232,198,1248,214,.5,.75,0xffe6b8,1],[1207,502,1261,555,0,2.15,VIT],[1030,250,1080,380,0,.012,0xa9b3ba,1],
 // klädkammaren: hyllor och kläder
 [1123,564,1207,591,1.7,1.73,VIT,1],[1207,564,1234,772,1.7,1.73,VIT],[1123,717,1207,772,.0,.9,VIT],[1126,566,1205,588,.7,1.6,0x596c8a,1],[1209,600,1232,650,.6,1.6,0xb0503f,1],[1209,655,1232,710,.6,1.6,0x3f4a3a,1],[1123,717,1207,772,1.7,1.73,VIT,1],
 // badrummet: tvättmaskin, toalett, handfat, duschvägg
 [1009,781,1063,834,0,.86,VIT],[1024,834,1048,836,.32,.62,MORK,1],[1087,781,1111,798,.38,.82,VIT],[1085,798,1113,838,0,.42,VIT],[1134,781,1183,820,.72,.86,VIT],[1138,781,1179,784,1.15,1.8,0xbcd3dc,1],[1254,800,1260,835,.95,2,GRA,1]]
// Oskar 0.250: smeden som säljer de egenbyggda vapnen står bakom matbordet (ritas i vapen.js). kund = där man handlar, vagg = mitten av väggen bakom och dess vinkel
const SMED={plats:px(340,380),kund:px(494,380),vagg:[...px(307.5,384),atan2(33.5,379)]}
const hind=l=>l.filter(m=>!m[7]&&m[4]<1).map(([a,b,c,d])=>[...px(a,b),...px(c,d)]).concat([[...px(1194,785),...px(1198,880)]]),HINDER=hind(MOBLER).concat([[SMED.plats[0]-.25,SMED.plats[1]-.3,SMED.plats[0]+.25,SMED.plats[1]+.3]])
// Oskar 0.193: det som sitter fast och finns i alla lägenheter: köket, skåpen, klädkammarens hyllor och badrummet
const FAST=MOBLER.filter(([x,y,,,,,c])=>x<594&&y>560||x===1000&&y===745||x===1207&&y===502||x>=1120&&y>=564&&y<780&&![0x596c8a,0xb0503f,0x3f4a3a].includes(c)||x>=1009&&y>=781),FHIND=hind(FAST)
const IN=px(918,900),DANS=px(745,320)
const hosT=(x,z)=>abs(x-KX)<9&&abs(z-KZ)<7,iLok=(x,z)=>abs(x-LX)<7&&abs(z-LZ)<6,inne=(x,z)=>hosT(x,z)||iLok(x,z)||!!LAGENHET.iLag(x,z)   // hos Tommen, i lokalen
function fri(u,v,r=.2,H=HINDER){
 for(let i=0;i<8;i++){const a=u+r*cos(i*PI/4),b=v+r*sin(i*PI/4);if(!RUM.some(p=>inuti(a,b,p)))return false}
 return !H.some(([a,b,c,d])=>u>a-r&&u<c+r&&v>b-r&&v<d+r)}
let Y=0,L=null
function plats(D,{addPad,inside,height}){Y=height;addPad(KX,KZ,0,18,14,Y);inside.push({x:KX,z:KZ,c:1,s:0,w:9,d:7});addPad(LX,LZ,0,14,12,Y);inside.push({x:LX,z:LZ,c:1,s:0,w:7,d:6})
 for(let n=1;n<=LAGENHET.ANTAL;n++){const [x,z]=LAGENHET.PLATS(n);addPad(x,z,0,18,14,Y);inside.push({x,z,c:1,s:0,w:9,d:7})}}
function walk(x,z){if(LAGENHET.iLag(P.x,P.z))return LAGENHET.walk(x,z);return (iLok(x,z)?friL(x-LX,z-LZ):fri(x-KX,z-KZ))?{x,z,roadId:-1,level:0,under:false}:null}
const duk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
// Oskar 0.193: sidorna är olika ljusa, så att man ser hörn och dörröppningar fast lampan lyser lika överallt
const skugga=g=>{const n=g.attributes.normal,c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const x=n.getX(i),z=n.getZ(i),k=x>.5?.8:x<-.5?.88:z<-.5?.94:1;c.fill(k,i*3,i*3+3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
const SKUGGAD=skugga(new T.BoxGeometry(1,1,1))
// lägenhetens skal efter planritningen. tom = med Tommens möbler, annars bara det som sitter fast. vg = väggarna för sig, de sänks när man inreder
function skal(X,Z,tom){
 const g=new T.Group(),vg=new T.Group(),lg=new T.Group();g.add(vg,lg);g.position.set(X,Y,Z);globalThis.KVscene.add(g)
 const lador=[],vaggar=[],o=new T.Object3D(),col=new T.Color();let mal=lador;const box=(u,h,v,w,t,d,c,ry=0)=>mal.push([u,h,v,w,t,d,c,ry])
 // golvet: ekparkett, och klinker i badrummet
 const parkett=duk(512,512,(c,w,h)=>{for(let r=0;r<8;r++)for(let i=-1;i<3;i++){const l=58+random()*9;c.fillStyle='hsl('+(30+random()*5)+' 42% '+l+'%)';c.fillRect(i*256+(r%3)*85+1,r*64+1,254,62);c.strokeStyle='rgba(90,55,25,.13)';for(let q=0;q<5;q++){c.beginPath();const y=r*64+8+random()*48;c.moveTo(i*256+(r%3)*85+4,y);c.lineTo(i*256+(r%3)*85+250,y+random()*6-3);c.stroke()}}}),klinker=duk(128,128,(c)=>{c.fillStyle='#b9b7b2';c.fillRect(0,0,128,128);for(const i of [0,1])for(const j of [0,1]){c.fillStyle=(i+j)%2?'#8f918f':'#999b99';c.fillRect(i*64+2,j*64+2,60,60)}})
 const plan=(x0,y0,x1,y1,h,tex,rep,ned)=>{const [a,b]=px(x0,y0),[c,d]=px(x1,y1),t=tex?.clone();if(t){t.repeat.set((c-a)/rep,(d-b)/rep);t.needsUpdate=true}const m=new T.Mesh(new T.PlaneGeometry(c-a,d-b),new T.MeshLambertMaterial(t?{map:t}:{color:0xffffff}));m.position.set((a+c)/2,h,(b+d)/2);m.rotation.x=ned?PI/2:-PI/2;g.add(m);return m}
 plan(262,106,1290,572,.002,parkett,1.9);plan(505,572,1290,970,.002,parkett,1.9);plan(1000,781,1261,942,.008,klinker,.8);plan(262,106,1290,970,HOJD,null,1,true)
 // väggarna: hål = [från, till längs väggen i bildpunkter, höjd från, höjd till, sort]
 const glas=new T.MeshBasicMaterial({map:duk(64,128,(c,w,h)=>{const f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'#9ec7e6');f.addColorStop(.52,'#dcebf2');f.addColorStop(.56,'#7f9c6a');f.addColorStop(1,'#5f8a4a');c.fillStyle=f;c.fillRect(0,0,w,h)})})
 const vagg=(x0,y0,x1,y1,t,hal=[],c=0xf1eee7)=>{
  const [a,b]=px(x0,y0),[d,e]=px(x1,y1),l=hypot(d-a,e-b),ux=(d-a)/l,uz=(e-b)/l,ry=-atan2(uz,ux),lpx=hypot(x1-x0,y1-y0)
  const del=(s0,s1,h0,h1,tj=t,f=c)=>s1-s0>.01&&h1-h0>.01&&box(a+ux*(s0+s1)/2,(h0+h1)/2,b+uz*(s0+s1)/2,s1-s0,h1-h0,tj,f,ry)
  let s=0;for(const [p,q,h0,h1,typ] of hal){const m=p/lpx*l,n=q/lpx*l;del(s,m,0,HOJD);del(m,n,0,h0);del(m,n,h1,HOJD);s=n
   for(const k of [m,n])del(k-.035,k+.035,h0,h1,t+.05,VIT);del(m,n,h1-.03,h1+.04,t+.05,VIT)
   if(typ==='fonster'||typ==='altan'){const r=new T.Mesh(new T.PlaneGeometry(n-m,h1-h0),glas);r.material.side=T.DoubleSide;r.position.set(a+ux*(m+n)/2,(h0+h1)/2,b+uz*(m+n)/2);r.rotation.y=ry;vg.add(r);del((m+n)/2-.025,(m+n)/2+.025,h0,h1,.08,VIT);if(typ==='fonster')del(m-.05,n+.05,h0-.04,h0,t+.16,VIT);else{del(m,n,0,.5,.08,VIT);del(m,n,.95,1.02,.08,VIT)}}
   if(typ==='ytter'){del(m,n,h0,h1,.07,0x5b7bb0);del(n-.16,n-.05,1,1.05,.2,0xc9ccd0)}}
  del(s,l,0,HOJD)}
 const F='fonster';mal=vaggar
 vagg(512,120.5,1288,120.5,.32,[[88,259,.8,2.1,F],[347,433,.02,2.1,'altan'],[557,678,.8,2.1,F]]);vagg(1274.5,107,1274.5,969,.32);vagg(512,955.5,1288,955.5,.32,[[117,297,.95,2.1,F],[365,446,0,2.08,'ytter'],[584,648,1.35,2,F]])
 vagg(525,540,525,969,.32);vagg(525,107,525,197,.32);vagg(263,208.5,525,184,.29,[[76,194,.8,2.1,F]]);vagg(277,195,310.5,574,.32);vagg(297,561,525,540,.32)
 vagg(538,559.5,1261,559.5,.1,[[338,437,0,2.12,'oppen'],[474,546,0,2.05,'dorr']]);vagg(989,134,989,564,.1);vagg(862.5,564,862.5,942,.1,[[76,148,0,2.05,'dorr']]);vagg(1118.5,564,1118.5,777,.1,[[68,140,0,2.05,'dorr']]);vagg(991,776.5,1261,776.5,.1);vagg(995.5,772,995.5,942,.1,[[83,155,0,2.05,'dorr']]);vagg(1248,564,1248,777,.32)
 // dörrbladen står öppna som på ritningen
 const blad=(x0,y0,x1,y1)=>{const [a,b]=px(x0,y0),[c,d]=px(x1,y1);box((a+c)/2,1.01,(b+d)/2,hypot(c-a,d-b),2.02,.045,0xf7f6f2,-atan2(d-b,c-a));box(a+(c-a)*.9,1,b+(d-b)*.9,.09,.03,.16,0xb9bdc2,-atan2(d-b,c-a))}
 blad(858,640,786,640);blad(1012,555,1012,484);blad(1114,704,1042,704);blad(991,927,920,927)
 mal=lador;for(const [x0,y0,x1,y1,h0,h1,c] of tom?MOBLER:FAST){const [a,b]=px(x0,y0),[d,e]=px(x1,y1);box((a+d)/2,(h0+h1)/2,(b+e)/2,d-a,h1-h0,e-b,c)}
 // kakel i badrummet och över diskbänken, tavlor
 mal=vaggar
 {const [a,b]=px(1000,781),[c,d]=px(1261,942);box((a+c)/2,1.05,b+.012,c-a,2.1,.015,0xe4e9ea);box(c-.012,1.05,(b+d)/2,.015,2.1,d-b,0xe4e9ea)}
 {const [a,b]=px(540,640),[,d]=px(540,900);box(a+.003,1.18,(b+d)/2,.012,.55,d-b,0xdfe7e4)}
 if(tom)for(const [x,y,w,c] of [[700,553.5,.9,0x7a9cb8],[640,553.5,.4,0xd99a4a]]){const [a,b]=px(x,y);box(a,1.55,b,w,.6,.03,0x2a2d33);box(a,1.55,b-.006,w-.08,.52,.03,c)}
 for(const [l,till] of [[lador,g],[vaggar,vg]]){const mesh=new T.InstancedMesh(SKUGGAD,new T.MeshLambertMaterial({vertexColors:true}),l.length);l.forEach(([u,h,v,w,t,d,c,ry],i)=>{o.position.set(u,h,v);o.scale.set(w,t,d);o.rotation.set(0,ry,0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,col.set(c))});mesh.frustumCulled=false;till.add(mesh)}
 const dv=new T.Mesh(new T.BoxGeometry(.02,2,95/SK),new T.MeshLambertMaterial({color:0xbfe0ea,transparent:true,opacity:.28,depthWrite:false}));{const [a,b]=px(1196,832);dv.position.set(a,1,b)}vg.add(dv)
 // lampor i taket, discokulan och ljusprickarna den kastar
 const ljus=new T.MeshBasicMaterial({color:0xfff3d6});for(const [x,y] of [[415,380],[700,755],[930,700],[1127,330],[1110,870],[1165,650]]){const [a,b]=px(x,y),q=new T.Mesh(CYL,ljus);q.scale.set(.34,.07,.34);q.position.set(a,HOJD-.05,b);lg.add(q)}
 g.traverse(q=>{q.raycast=()=>{}});return {g,vg,lg}}
function bygg(){
 const {g}=skal(KX,KZ,true);L={g}
 const kula=L.kula=new T.Mesh(new T.IcosahedronGeometry(.2,2),new T.MeshLambertMaterial({color:0xe8ecff,emissive:0x555870,flatShading:true}));kula.position.set(DANS[0],HOJD-.38,DANS[1]);g.add(kula);const tr=new T.Mesh(LADA,lam(0x999999));tr.scale.set(.012,.2,.012);tr.position.set(DANS[0],HOJD-.1,DANS[1]);g.add(tr)
 const N=70,pos=L.pos=new Float32Array(N*3),rikt=L.rikt=[];for(let i=0;i<N;i++){const y=-.97+1.35*i/N;rikt.push([i*2.39996,y,Math.sqrt(1-y*y)])}
 const pg=L.pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));const pr=L.pr=new T.Points(pg,new T.PointsMaterial({map:duk(32,32,c=>{const f=c.createRadialGradient(16,16,0,16,16,16);f.addColorStop(0,'#fff');f.addColorStop(1,'#000');c.fillStyle=f;c.fillRect(0,0,32,32)}),size:.2,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));pr.frustumCulled=false;g.add(pr)
 g.traverse(q=>{q.raycast=()=>{}})}
// Tommen dansar på mattan
function hemma(b,t){
 const har=!!P.park&&hosT(P.x,P.z);b.g.visible=har;if(!har)return
 const x=KX+DANS[0]-.5,z=KZ+DANS[1],byt=floor(t/9)%3;b.g.position.set(x,Y,z);b.g.rotation.set(0,t*.35,0);b.g.position.y+=b.emote(byt===1?9:byt===2?2:1,t)
 if(nu()>TOM.sag&&hypot(P.x-x,P.z-z)<9){TOM.sag=nu()+8000+random()*5000;sag(b,valj(['Dansa då!','Det här är min låt!','Väck inte grannarna. Eller jo!','Papa Jun borde se mig nu!','Akta mattan, den är ny!','Kom igen, rör på fötterna!']),3600)}}
function rum(t){
 const har=!!P.park&&!A.home()&&hosT(P.x,P.z);if(!L){if(!har)return;bygg()}
 L.g.visible=har;if(!har)return
 L.kula.rotation.y=t*.8;const {pos,rikt}=L,[u0,v0]=DANS,h0=HOJD-.38,[x0,z0]=px(538,134),[x1,z1]=px(985,555)
 for(let i=0;i<rikt.length;i++){const [a,y,r]=rikt[i],q=a+t*.35,dx=r*cos(q),dz=r*sin(q),k=min(((dx>0?x1:x0)-u0)/dx,((dz>0?z1:z0)-v0)/dz,y>0?.36/y:-(h0-.03)/y)*.985;pos[i*3]=u0+dx*k;pos[i*3+1]=h0+y*k;pos[i*3+2]=v0+dz*k}
 L.pg.attributes.position.needsUpdate=true;L.pr.material.color.setHSL(t*.08%1,.7,.7)}
// ljuset i lägenheten: jämnt lampljus, med lite färg i vardagsrummet. Anropas från world.js efter klubbens ljus
function light(sun,hemi,scene,cam){
 if(!P?.park||!inne(P.x,P.z))return
 if(LAGENHET.iLag(P.x,P.z)){cam.far=80;sun.intensity=0;hemi.intensity=2.5;hemi.color.setHSL(.11,.3,.9);hemi.groundColor.setHSL(.09,.2,.78);scene.fog.color.setHex(0x20242a);return}
 if(iLok(P.x,P.z)){cam.far=60;sun.intensity=0;hemi.intensity=3;hemi.color.setHSL(.12,.25,.9);hemi.groundColor.setHSL(.09,.2,.72);scene.fog.color.setHex(0x20242a);return}
 const [a]=px(538,0),[c]=px(985,0),u=P.x-KX,v=P.z-KZ,fest=u<c&&v<0?1:.25,t=nu()/1000
 cam.far=60;sun.intensity=0;hemi.intensity=3.1;hemi.color.setHSL((t*.1)%1,.5*fest,.86);hemi.groundColor.setHSL(.1,.2,.8);scene.fog.color.setHex(0x20242a)}

// ---------------------------------------------------------------- 4. lokalen: biljardbord (biljard.js), soffgrupp till höger innanför dörren, långbord, pentry och dart. u längs huset, v ut mot bron (där dörren sitter)
const LX=280,LZ=6400,LU=6,LV=4.6,LIN=[.9,4.1],BILJ=[-2.4,-.2],LADA2=[
 // [u, v, bredd, djup, höjd från, höjd till, färg, går att gå igenom]
 [BILJ[0],BILJ[1],2.6,1.48,0,0,0],
 ...[[3.1,-2.7]].flatMap(([u,v])=>[[u,v,3.4,.8,.7,.75,0xd2ab75],...[-1.5,1.5].flatMap(k=>[-.3,.3].map(q=>[u+k,v+q,.06,.06,0,.7,0x3a3d42,1])),...[-1.15,0,1.15].flatMap(k=>[-1,1].flatMap(q=>[[u+k,v+q*.72,.44,.42,.42,.46,0x3c5a7d],[u+k,v+q*.91,.44,.04,.46,.9,0x3c5a7d,1],...[-.18,.18].map(w=>[u+k+w,v+q*.72,.035,.38,0,.42,0x9aa0a5,1])]))]),
 [-3.6,-4.28,4.4,.62,0,.88,0xf3f2ee],[-3.6,-4.28,4.44,.66,.88,.92,0x5d4c3c],[-3.6,-4.42,4.4,.34,1.5,2.15,0xf3f2ee,1],[-3.9,-4.26,.6,.42,.921,.93,0xaeb4b9,1],[-3.9,-4.5,.04,.04,.92,1.2,0xaeb4b9,1],[-2.5,-4.35,.26,.3,.92,1.28,0x1f2226,1],[-2.5,-4.24,.14,.14,.95,1.1,0x4a2f1c,1],[-4.9,-4.3,.42,.36,.92,1.18,0xd9dcde,1],[-1.05,-4.25,.66,.66,0,1.85,0xe2e5e7],[-.78,-3.9,.03,.05,.9,1.4,0x8d9399,1],
 ...[-2.1,-1.95,-1.8].map(u=>[u,-4.2,.08,.08,.92,1.02,0xc4463a,1]),
 // soffgruppen till höger: hörnsoffa under fönstren, fåtölj, bord, matta, lampa och växt
 [3.9,4.05,2.7,.85,.1,.44,0x6b4a3a],[3.9,4.4,2.7,.2,.44,.9,0x6b4a3a,1],[2.45,4.05,.2,.85,.1,.62,0x6b4a3a],[5.55,2.75,.85,2.2,.1,.44,0x6b4a3a],[5.9,2.75,.2,2.2,.44,.9,0x6b4a3a,1],[5.55,1.55,.85,.2,.1,.62,0x6b4a3a],[5.55,4.05,.85,.85,.1,.44,0x6b4a3a],
 ...[3.2,4.4].map(u=>[u,4,1.1,.66,.44,.52,0x7d5a47,1]),...[2.2,3.2].map(v=>[5.5,v,.66,.92,.44,.52,0x7d5a47,1]),[2.95,4.2,.4,.12,.52,.86,0xd9a441,1],[5.72,3.5,.12,.4,.52,.86,0x4f7f86,1],
 [2.75,1.9,.8,.8,.1,.44,0x4f7f86],[2.42,1.9,.18,.8,.44,.95,0x4f7f86,1],...[-1,1].map(k=>[2.75,1.9+k*.4,.8,.12,.1,.62,0x4f7f86]),
 [4.1,2.75,1.2,.7,.38,.43,0xb98d5c],...[-.5,.5].flatMap(k=>[-.27,.27].map(q=>[4.1+k,2.75+q,.05,.05,0,.38,0x8c6a42,1])),[4,2.75,3.4,2.7,.001,.012,0x9a4c3c,1],[4,2.75,3.1,2.4,.012,.016,0xe0cba4,1],[3.85,2.7,.3,.2,.43,.445,0xd8402f,1],[4.35,2.85,.08,.08,.43,.53,0xf3f2ee,1],
 [5.6,.9,.34,.34,0,.36,0xd8d2c8],[5.6,.9,.3,.3,.36,1.25,0x4f7a3d,1],[5.6,.9,.55,.12,.7,1,0x5b8a45,1],[5.6,.9,.12,.55,.8,1.12,0x5b8a45,1],
 // ställningen med köer på väggen vid biljarden, och en pall
 [-5.95,-.2,.06,1.3,.9,1,0x5a3420,1],[-5.95,-.2,.06,1.3,1.75,1.83,0x5a3420,1],...[-.5,-.3,-.1,.1,.3].map(k=>[-5.9,-.2+k,.025,.025,.55,1.95,0xd9b277,1]),...[-.5,-.3,-.1,.1,.3].map(k=>[-5.9,-.2+k,.032,.032,.55,1.1,0x3b2116,1]),
 [-5.5,3.9,.36,.36,.62,.68,0x3b2116],...[-1,1].flatMap(k=>[-1,1].map(q=>[-5.5+k*.13,3.9+q*.13,.04,.04,0,.62,0x8d9399,1])),
 // skohylla, krokar, städskåp, trave med stolar
 [-.75,4.38,1.3,.4,0,.42,0xb98d5c],[-.75,4.56,1.5,.04,1.62,1.7,0xb98d5c,1],[-1.1,4.48,.42,.12,1,1.62,0x3f6b4a,1],[-.4,4.48,.42,.12,.95,1.62,0x7b3b34,1],[5.7,-4.2,.5,.7,0,1.95,0xc9ccd0],...[0,1,2,3,4].map(i=>[.2,-4.2,.46,.44,.42+i*.09,.46+i*.09,0x3c5a7d,1]),[.2,-4.2,.44,.42,0,.42,0x9aa0a5]]
const LHIND=LADA2.filter(m=>!m[7]).map(([u,v,w,d])=>[u-w/2,v-d/2,u+w/2,v+d/2])
const friL=(u,v,r=.22)=>abs(u)<LU-r&&abs(v)<LV-r&&!LHIND.some(([a,b,c,d])=>u>a-r&&u<c+r&&v>b-r&&v<d+r)
let LOK=null
function byggL(){
 const g=LOK=new T.Group(),H=2.6,o=new T.Object3D(),col=new T.Color(),L2=[],box=(u,v,w,d,h0,h1,c)=>L2.push([u,v,w,d,h0,h1,c]);g.position.set(LX,Y,LZ);globalThis.KVscene.add(g)
 const duk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const skiva=(w,h,m,x,y,z,ry=0,rx=0)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.set(rx,ry,0);g.add(q);return q}
 const golv=duk(256,256,c=>{c.fillStyle='#a9a294';c.fillRect(0,0,256,256);for(let i=0;i<2600;i++){c.fillStyle=['#978f80','#bdb6a8','#877f72'][i%3];c.fillRect(random()*256,random()*256,2,2)}});golv.wrapS=golv.wrapT=T.RepeatWrapping;golv.repeat.set(6,4.6)
 skiva(2*LU,2*LV,new T.MeshLambertMaterial({map:golv}),0,.001,0,0,-PI/2);skiva(2*LU,2*LV,new T.MeshLambertMaterial({color:0xffffff}),0,H,0,0,PI/2)
 // väggar med bröstpanel
 for(const [u,v,w,d] of [[0,-LV-.1,2*LU+.4,.2],[0,LV+.1,2*LU+.4,.2],[-LU-.1,0,.2,2*LV],[LU+.1,0,.2,2*LV]]){box(u,v,w,d,0,H,0xf0ece2);const s=.02;box(u-(abs(u)>1?Math.sign(u)*s:0),v-(abs(v)>1?Math.sign(v)*s:0),w,d,0,.95,0xb9c7b4);box(u-(abs(u)>1?Math.sign(u)*.035:0),v-(abs(v)>1?Math.sign(v)*.035:0),w,d,.95,1,0xf7f5ef)}
 for(const m of LADA2)if(m[5])box(...m)
 // fönstren mot bron och åt sidan, dörren
 const ute=new T.MeshBasicMaterial({map:duk(64,64,(c,w,h)=>{const f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'#a5cbe6');f.addColorStop(.5,'#dfecf2');f.addColorStop(.54,'#8b9aa0');f.addColorStop(.62,'#7f9c6a');f.addColorStop(1,'#5f8a4a');c.fillStyle=f;c.fillRect(0,0,w,h)})})
 const fonster=(u,v,w,ry)=>{const lu=abs(cos(ry)),n=[sin(ry),cos(ry)],q=.05;skiva(w,1.15,ute,u+n[0]*q,1.62,v+n[1]*q,ry);for(const k of [-w/2,0,w/2])box(u+n[0]*q+(lu>.5?k:0),v+n[1]*q+(lu>.5?0:k),.07,.07,1.04,2.2,0xffffff);for(const y of [1.02,2.18])box(u+n[0]*q,v+n[1]*q,lu>.5?w+.14:.1,lu>.5?.1:w+.14,y,y+.05,0xffffff)}
 fonster(-3.2,LV,1.25,PI);fonster(3.8,LV,1.9,PI);fonster(LU,2.6,1.4,-PI/2)
 box(LIN[0],LV-.03,1.1,.1,0,2.14,0xffffff);box(LIN[0],LV-.06,.94,.1,0,2.05,0x5b7bb0);box(LIN[0]+.36,LV-.14,.05,.08,1,1.05,0xc9ccd0);{const m=new T.Mesh(CYL,lam(0x2c3a44));m.scale.set(.3,.03,.3);m.rotation.x=PI/2;m.position.set(LIN[0],1.55,LV-.12);g.add(m)}
 // anslagstavlan, darttavlan, bilden på bron
 const tavla=duk(512,320,c=>{c.fillStyle='#b98b55';c.fillRect(0,0,512,320);const L=[['STÄDDAG','lördag 10.00','Fika efteråt'],['BILJARD','varje kväll','Vinnaren tar allt'],['BINGO','första fredagen','Korv 15 kr'],['BORTTAPPAT','En hårfön, röd','Hör av dig!']];L.forEach(([a,b,d],i)=>{c.save();c.translate(70+i*124,150+(i%2)*26);c.rotate((i%2?1:-1)*.04);c.fillStyle=['#fffdf2','#dff0ff','#ffeaa8','#ffffff'][i];c.fillRect(-54,-90,108,150);c.fillStyle='#c0392b';c.beginPath();c.arc(0,-82,5,0,7);c.fill();c.fillStyle='#20242a';c.textAlign='center';c.font='bold 15px Arial';c.fillText(a,0,-48,100);c.font='13px Arial';c.fillText(b,0,-14,100);c.fillText(d,0,14,100);c.restore()})})
 skiva(2.2,1.38,new T.MeshLambertMaterial({map:tavla}),-LU+.05,1.75,-2.7,PI/2);box(-LU+.02,-2.7,.03,2.3,1.02,2.48,0x7a5a34)
 const dart=duk(128,128,c=>{for(let i=0;i<20;i++){c.fillStyle=i%2?'#efe6cf':'#1c1e22';c.beginPath();c.moveTo(64,64);c.arc(64,64,52,i*PI/10,(i+1)*PI/10);c.fill()}for(const [q,w] of [[52,5],[32,5]]){c.lineWidth=w;for(let i=0;i<20;i++){c.strokeStyle=i%2?'#2f8f4e':'#c23b30';c.beginPath();c.arc(64,64,q,i*PI/10,(i+1)*PI/10);c.stroke()}}c.fillStyle='#2f8f4e';c.beginPath();c.arc(64,64,8,0,7);c.fill();c.fillStyle='#c23b30';c.beginPath();c.arc(64,64,4,0,7);c.fill()})
 {const m=new T.Mesh(new T.CircleGeometry(.24,28),new T.MeshLambertMaterial({map:dart}));m.position.set(-LU+.05,1.73,2.4);m.rotation.y=PI/2;g.add(m);box(-LU+.005,2.4,.05,.62,1.42,2.04,0x2a2d33)}
 const ljus=new T.MeshBasicMaterial({color:0xfffbef});for(const u of [-3,0,3])for(const v of [-2,2]){const q=new T.Mesh(LADA,ljus);q.scale.set(1.3,.05,.22);q.position.set(u,H-.04,v);g.add(q)}
 const mesh=new T.InstancedMesh(LADA,new T.MeshLambertMaterial(),L2.length);L2.forEach(([u,v,w,d,h0,h1,c],i)=>{o.position.set(u,(h0+h1)/2,v);o.scale.set(w,h1-h0,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,col.set(c))});mesh.frustumCulled=false;g.add(mesh);g.traverse(q=>{q.raycast=()=>{}})
 BILJARD.bygg({...A,P,vagg:[-LU-BILJ[0]+.15,LU-BILJ[0]-.15,-LV-BILJ[1]+.15,LV-BILJ[1]-.15]},globalThis.KVscene,LX+BILJ[0],Y,LZ+BILJ[1])}
function lokal(){const har=!!P.park&&!A.home()&&iLok(P.x,P.z);if(!LOK){if(!har)return;byggL()}LOK.visible=har}
// platsen utanför lokalens dörr, r meter ut från väggen
const LUT=[-sin(LOKAL.a),cos(LOKAL.a)],lokUte=r=>[LOKAL.x+cos(LOKAL.a)*LOKAL.dorr+LUT[0]*(LOKAL.ut+r),LOKAL.z+sin(LOKAL.a)*LOKAL.dorr+LUT[1]*(LOKAL.ut+r)]

// ---------------------------------------------------------------- dörren
function namnskylt(t,h=2.15){
 const c=document.createElement('canvas');c.width=512;c.height=80;const x=c.getContext('2d');x.font='bold 40px Arial';const w=x.measureText(t).width+60;x.fillStyle='#0a1a30d9';x.beginPath();x.roundRect(256-w/2,8,w,64,18);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(t,256,42)
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(2.2,.34,1);s.position.y=h;s.raycast=()=>{};return s}
let svart=null
function tona(nar){
 if(gar)return;gar=1;A.stanna()
 if(!svart){svart=document.createElement('div');svart.style.cssText='position:fixed;inset:0;z-index:39;background:#000;opacity:0;pointer-events:none;transition:opacity .35s';document.body.append(svart)}
 const x=P.x,z=P.z;svart.offsetWidth;svart.style.opacity=1
 setTimeout(()=>{if(P.park&&hypot(P.x-x,P.z-z)<3)nar();setTimeout(()=>{svart.style.opacity=0;gar=0},180)},420)}
function flytta(x,z,a){Object.assign(P,{x,z,a,roadId:-1,level:0,under:false,jumpY:0,jumpV:0,walkV:0,sideV:0,vx:0,vz:0,camA:0,look:0,emote:null,kbx:0,kbz:0});A.stanna()}
function label(){
 if(!A||!P.park||P.casino||gar||P.talk||P.ship||P.dack)return ''
 if(iLok(P.x,P.z))return hypot(P.x-LX-LIN[0],P.z-LZ-LIN[1])<1.2?'Gå ut från lokalen':BILJARD.label()
 {const l=LAGENHET.label();if(l||LAGENHET.iLag(P.x,P.z))return l}
 if(avst(...lokUte(.6))<1.3)return 'Gå in i lokalen'
 if(inne(P.x,P.z))return hypot(P.x-KX-IN[0],P.z-KZ-IN[1])<1.1?'Gå ut från Tommen':''
 return avst(DORR[0]+DORRUT[0]*.8,DORR[1]+DORRUT[1]*.8)<1.7?'Gå in till Tommen':''}   // Oskar 0.250: dörren är alltid öppen, för smeden bor också här
function use(l){
 if(!l||l!==label())return false
 if(LAGENHET.label())return LAGENHET.use(l)
 if(iLok(P.x,P.z)&&l!=='Gå ut från lokalen')return BILJARD.satt()
 A.knack?.()
 if(l==='Gå in till Tommen')tona(()=>flytta(KX+IN[0],KZ+IN[1],-PI/2))
 else if(l==='Gå in i lokalen')tona(()=>flytta(LX+LIN[0],LZ+LIN[1]-.3,-PI/2-.5))
 else if(l==='Gå ut från lokalen')tona(()=>{const [x,z]=lokUte(1);flytta(x,z,atan2(LUT[1],LUT[0]))})
 else tona(()=>flytta(DORR[0]+DORRUT[0]*1.9,DORR[1]+DORRUT[1]*1.9,atan2(DORRUT[1],DORRUT[0])))
 return true}
// polisbilen går inte att gå rakt igenom
function stopp(x,z){if(!grip?.pa||grip.kor)return false;const [a,b,v]=GRIP.bil,dx=x-a,dz=z-b;return abs(dx*cos(v)+dz*sin(v))<2.6&&abs(dz*cos(v)-dx*sin(v))<1.15}
const nere=()=>!!A&&!A.home()&&inne(P.x,P.z),fest=()=>!!A&&!A.home()&&hosT(P.x,P.z)
// minikartan och avståndet till bilen räknas från dörren
const vid=()=>LAGENHET.iLag(P.x,P.z)?(({x,z})=>({x,z}))(LAGENHET.utan()):iLok(P.x,P.z)?(([x,z])=>({x,z}))(lokUte(1)):({x:DORR[0]+DORRUT[0]*1.9,z:DORR[1]+DORRUT[1]*1.9})
function karta(rita){if(!nere())return rita();const {x,z}=P;Object.assign(P,vid());try{rita()}finally{P.x=x;P.z=z}}
let skylt=null
function tick(){
 if(!A||!globalThis.KVrider||!globalThis.KVscene)return
 const n=nu(),dt=min(.1,(n-(T0||n))/1000),t=klocka()%1e5;T0=n
 if(!skylt&&avst(...DORR)<90){skylt=namnskylt('TOMMEN',0);skylt.position.set(DORR[0]+DORRUT[0]*2.5,A.golv(DORR[0]+DORRUT[0],DORR[1]+DORRUT[1])+2.45,DORR[1]+DORRUT[1]*2.5);globalThis.KVscene.add(skylt)}
 if(skylt)skylt.visible=avst(...DORR)<40
 fona(dt,t);gripa(dt,t);tommen(dt,t);rum(t);lokal();LAGENHET.tick()}
export const HANDELSER=globalThis.KVHANDELSER={init(a){A=a;P=a.P;LAGENHET.init(a,{skal,skugga,px,RUM,inuti,fri,FAST,FH:FHIND,IN,tona,flytta,namnskylt})},plats,walk,inne,nere,fest,vid,stopp,label,use,tick,karta,light,prov,TOM,FON,GRIP,HEM,VAG,HELA,DORR,fri,friL,px,klocka,SMED:{x:KX,z:KZ,...SMED},lokUte,get fon(){return fon},get grip(){return grip}}
