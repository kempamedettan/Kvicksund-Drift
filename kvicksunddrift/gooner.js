// Isak: Hampus uppdrag "Hjälp en gooner". Man tar det genom att prata med Hampus vid Stensjöpärlan (menyn i missions.js).
// Steg (U.steg): torn (åk till röda tornet) → bron (öppna bron vid kontrollpanelen) → disk (ta hårddisken, Erica kommer på en) → fonster (öppna fönstret och kasta ut den) → hem (prata med Hampus).
// Allt gäller bara den som har uppdraget. Utan det finns varken Erica, hårddisken eller filmerna.
// Filmerna spelas av Filips filmkamera (sixtenfilm.js). Replikerna står i film1–film6, telefonen i tel(). Rummen (scenen) ligger utanför kartan.
import {T,PI,sin,cos,min,max,abs,hypot,atan2,floor,klam,mjuk,vinkel,A as S6,nat,duk,sprit,brus,pling,lj,LJUD} from './sixtenbas.js'
import {spela,filmar,film,placera,fortsatt} from './sixtenfilm.js'
import {TORN} from './brotorn.js'
import {filmbat} from './ollebat.js'
import {GRABBAR} from './grabbar.js'

const NYCKEL='kvd.gooner',XP='Hampus: "Du är en äkta vän."'
const SX=-400,SZ=7600,Y0=40                      // scenen: Hampus lägenhet. Hans gamla rum ligger 20 m bort (RUM2)
const RUM3=40                                    // Olles vardagsrum
const RUM2=20,TAK=[1051.8,178.7,-.064,8.62]      // skoltaket på Tegelviken (Oskars tegellänga nummer 4): x, z, riktning, höjd över marken
const DORR=[2.6,-1.15],STOL=[3.05,3.86],PANEL=[3.05,3.86],DISK=[1.25,.62],BORD=9.27   // i tornet: [söderut, österut] och bordets höjd
const EPLATS=[4.7,3.8]                           // där Erica står medan man öppnar bron
const EVID=[2.25,1.3],FONSTER=[.8,2.65]           // där hon står efteråt, och där man står vid fönstret
const TJEJER=[['Stina ❤️','sluta'],['Moa','eew'],['Ellen Tumbo','äckligt'],['Klara ICA','ring mig aldrig igen'],['Wilma','vem är detta??'],['Tilda gymmet','nej.'],['Sanna','sluta skriva till mig'],['Frida Bus 61','jag har bytt nummer pga dig'],
 ['Alva','eeew'],['Bella ICA','aldrig i livet'],['Saga','min bror vill prata med dig'],['Nora','STOPP'],['Julia','läs det här: nej'],['Ebba','snälla sluta'],['Lova Tegelviken','du skickade fel IGEN'],['Tuva','blockad nr 4'],['Elin','ring mig aldrig igen'],['Hanna','usch'],['Vivica','jag säljer lägenheter, inget annat'],['Maja','sluta skicka banjolåtar'],['Agnes','eew eew eew'],['Isabelle','nej tack'],['Linnea','polisen är informerad'],['Mamma','ring mig. inte som de andra']]

let A=null,P=null,U=null,scen=null,fig={},disk=null,ex=null,minns=null,brott=false,pa=false
let klart=false;try{klart=localStorage.getItem(NYCKEL)==='1'}catch{}
const nu=()=>performance.now()/1000,uppdrag=()=>{const u=A?.uppdrag();return u?.del===4?u:null}
const W=(x,h,z)=>[SX+x,Y0+h,SZ+z,1]              // en punkt i lägenheten, som filmkameran vill ha den
const torn=(u,v)=>TORN.varld(u,v),TU=(u,h,v)=>{const [x,z]=torn(u,v);return [x,4.85+h,z,1]}
const mot=(a,b)=>atan2(b[1]-a[1],b[0]-a[0])
const lama=(a,b,k)=>a+(b-a)*k

// ---------------------------------------------------------------- figurerna
const STINA=['#e9b8c4','#3a4a6b','#f4f1ea',null,null,'5.1','168.60.1.0.0.1.0.1.0.1'],ERICA=['#e8762c','#23262c','#1c1c1f',null,null,'9.0','170.62.1.0.0.1.0.1.0.1']
const MAJA=['#e8413c','#2b3a55','#f4f1ea',null,null,'5.2','172.66.1.0.0.1.0.1.0'],ELIN=['#f0b429','#3a4a6b','#f4f1ea',null,null,'2.1','168.62.1.1.0.1.0.1.1'],OLLE=[...GRABBAR.Olle.slice(0,5),'0.8.0',GRABBAR.Olle[6]]
const mk=(st,nr)=>{const s=[...st],k=String(s[6]||'180.78.1.0.0').split('.').slice(0,9);while(k.length<9)k.push('0');s[6]=k.join('.')+'.1';return s}
function figur(namn,st,ton){
 let f=fig[namn];if(!f){f=fig[namn]=globalThis.KVrider();f.g.rotation.order='YXZ';f.mun={g:f.head,prat:.55};f.anl=new T.Group();Object.assign(f,{ph:Math.random()*9,v:0,pos:'std',x:0,y:0,z:0,gang:0,fart:0,sk:1,talar:0,hand:null,typ:namn,ton})
  const m=(g,c,x,y,z,sx,sy,sz)=>{const q=new T.Mesh(g,new T.MeshBasicMaterial({color:c}));q.position.set(x,y,z);q.scale.set(sx,sy,sz);f.anl.add(q);return q},kula=new T.SphereGeometry(.5,10,8)
  f.gap=m(kula,0x32100f,0,-.047,.157,.036,.002,.012)
  f.svett=Array.from({length:9},(_,i)=>{const q=new T.Mesh(kula,new T.MeshPhongMaterial({color:0xbfe6ff,shininess:120,specular:0xffffff,transparent:true,opacity:.85}));q.scale.set(.015,.024,.014);q.visible=false;q.fas=i*.37;q.x0=[-.082,.07,-.045,.03,.088,-.012,-.094,.052,.012][i];f.anl.add(q);return q})
  const s=new T.Shape();s.moveTo(0,-.5);s.bezierCurveTo(-.9,.05,-.5,.62,0,.22);s.bezierCurveTo(.5,.62,.9,.05,0,-.5);const hg=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false});f.hjartan=[-1,1].map(k=>{const q=m(hg,0xff2448,k*.055,.087,.142,.06,.06,.1);q.visible=false;return q})
  // stora chockade ögon
  f.ogon=[-1,1].map(k=>{const g=new T.Group(),v=new T.Mesh(kula,new T.MeshBasicMaterial({color:0xffffff})),p=new T.Mesh(kula,new T.MeshBasicMaterial({color:0x15100c}));v.scale.set(.066,.074,.03);p.scale.set(.02,.022,.012);p.position.z=.013;g.add(v,p);g.position.set(k*.05,.085,.142);g.visible=false;f.anl.add(g);return g})
  globalThis.KVscene.add(f.g);f.g.traverse(o=>{o.raycast=()=>{}})}
 f.dress(mk(st));f.g.visible=false;f.pos='std';f.svettas=0;f.kar=0;f.arm=null;f.nick=null;f.chock=0;f.film=false;return f}
const jag=()=>figur('jag',P.style||globalThis.KVOUTFIT,190),hampus=ung=>{return figur('hampus',ung?UNG():globalThis.KVCORAL.idag,165)}
const UNG=()=>{const s=[...globalThis.KVCORAL.stil[0]];s[0]='#7a4a9c';s[3]=null;return s}   // för fem år sedan: lila tröja och ingen keps, så att man ser ansiktet
const stall=(f,x,y,z,v,pos='std')=>{Object.assign(f,{x,y,z,v,pos,gm:null,mot:null,fart:0,ner:0,ligg:0,lut:0,arm:null,nick:null,golv:0,chock:0,sits:0});f.g.visible=true;return f}
const isoffan=(f,x,z,v)=>{const [a,b,c]=W(x,0,z);stall(f,a,b,c,v,'sitt');f.sits=.4;return f}
// den som sitter hamnar ovanpå sitsen (f.sits = sitsens höjd över golvet) med fötterna i golvet, hur lång man än är
function sitta(f){
 if(!f.sits||f.pos!=='sitt')return
 const s=f.g.scale.y,[h,k]=f.legs[0],h0=h.position.y*s,l=-k.position.y*s,y=f.sits+.085,a=Math.asin(klam((y-h0+l)/l,-.25,.5))
 f.g.position.y=f.y+y-h0;for(const [h,k,q] of f.legs){h.rotation.set(a-PI/2,0,q*.07);k.rotation.set(PI/2-a,0,0)}}
// kameran i soffan: Hampus och du, på lite avstånd
const HN={k:W(.1,1.36,-.15),k2:W(.04,1.35,-.27),m:W(-.45,1.17,-1.8),fov:36},DN={k:W(.5,1.37,-1.1),k2:W(.62,1.36,-1.02),m:W(1.84,1.18,-.36),fov:36}
function goom(){for(const k in fig){fig[k].g.visible=false;fig[k].film=false}if(scen)scen.g.visible=false}
// efter placera(): egna armar, huvudet, munnen, svetten och hjärtögonen
const ARM={tel:[[-.62,0,-.12,-1.55],[-.5,0,-.32,-1.4]],bakom:[[.62,0,.05,-.35,-1.15],null],kast:[[-2.3,0,.1,-.5],null],titta:[[-.95,0,-.2,-1.35],[-.95,0,-.2,-1.35]],kinder:[[-1.05,0,-.12,-2.2],[-1.05,0,-.12,-2.2]],mun:[[-.95,0,-.42,-2.25],[-.45,0,-.05,-1.1]],glas:[[-1.35,0,-.4,-1.95],null],foto:[[-1.48,0,-.1,-.75,-.5],[-1.4,0,-.1,-.85,-.5]],peka:[[-1.35,0,.02,-.2],null],be:[[-1.05,0,-.22,-1.2],[-1.05,0,-.22,-1.2]]}
function efter(f,n){
 if(f.anl.parent!==f.head)f.head.add(f.anl)   // dress() bygger om huvudet, så ansiktets delar sätts dit igen
 if(f.arm)for(const [a,s,e] of f.arms){const q=ARM[f.arm][s<0?0:1];if(q){a.rotation.set(q[0]+.02*sin(n*1.7+s),0,-s*q[2]);e.rotation.set(q[3]+(f.arm==='tel'&&s<0?.03*sin(n*13):0),0,s*(q[4]||0))}}
 sitta(f);f.anl.position.z=f.chock?.022:0
 if(f.golv){f.g.position.y-=.76;for(const [h,k,s] of f.legs){h.rotation.set(-1.42,0,s*.1);k.rotation.set(s>0?.5:.15,0,0)}for(const [a,s,e] of f.arms){a.rotation.set(s*Math.cos(f.v-TAK[2])>0?.55:-.5+.12*sin(n*2+f.ph)*(f.talar>n?1:.2),0,s*.22);e.rotation.set(s*Math.cos(f.v-TAK[2])>0?-.1:-.6,0,0)}}
 if(f.nick!=null)f.head.rotation.x=f.nick+.02*sin(n*1.3)
 const t=f.talar>n?abs(sin(n*10.5)*sin(n*6.1+1)):0;f.gap.visible=t>.1;f.gap.scale.set(.034+.012*t,.003+.022*t,.012)
 for(const [i,q] of f.ogon.entries()){q.visible=!!f.chock;q.children[1].position.x=.004*sin(n*1.1);q.scale.y=(n*.31+f.ph)%1<.03?.1:1}
 if(f.chock>1&&!f.gap.visible){f.gap.visible=true;f.gap.scale.set(.03,.034,.012)}
 for(const q of f.svett){const k=(n*.34+q.fas)%1;q.visible=!!f.svettas;q.position.set(q.x0*(1+.12*k),.158-.21*k*k,.17-5*q.x0*q.x0);q.scale.y=.019+.014*k}
 for(const [i,q] of f.hjartan.entries()){q.visible=!!f.kar;const s=(.062+.016*abs(sin(n*4)))*min(1,(n-f.kar)*3);q.scale.set(s,s,.12)}}

// ---------------------------------------------------------------- scenen: lägenheten i dag och rummet för fem år sedan
function byggScen(){
 if(scen)return scen
 const g=new T.Group();g.position.set(SX,Y0,SZ);globalThis.KVscene.add(g)
 const n=nat(),L=n.lada,ror=n.ror,EK=0xb98d5c,VIT=0xe9e4da
 // lägenheten: 6,4 x 5,2 m, soffan mot väggen längst in (z = -2,2)
 L(0,-.05,0,6.4,.1,5.2,0xa87f55);for(let i=-7;i<8;i++)L(i*.42,.002,0,.012,.006,5.2,0x8a6643);L(0,2.62,0,6.4,.1,5.2,0xf2efe8)
 L(0,1.3,-2.62,6.4,2.6,.1,0x6f8790);L(0,1.3,2.62,6.4,2.6,.1,VIT);for(const s of [-1,1])L(s*3.22,1.3,0,.1,2.6,5.2,VIT);L(0,.06,-2.55,6.4,.12,.04,VIT)
 L(0,.012,.1,3.2,.02,2.3,0x8a3b3b);L(0,.016,.1,2.9,.02,2,0xd9c08a);L(0,.02,.1,2.6,.02,1.7,0x8a3b3b)
 L(0,.24,-1.95,2.5,.3,.95,0x3f5563);L(0,.62,-2.32,2.5,.75,.24,0x3f5563);for(const s of [-1,1]){L(s*1.2,.4,-1.95,.2,.56,.98,0x374b58);L(s*.56,.335,-1.88,1.06,.13,.8,0x4a6474);L(s*.56,.78,-2.16,1.02,.5,.16,0x4a6474)}L(.78,.6,-1.98,.42,.38,.14,0xe0a526,-.25,.2,.1)
 L(0,.4,-.55,1.25,.05,.62,EK);for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])L(x*.55,.19,-.55+z*.24,.05,.38,.05,EK)
 ror(-.35,.5,-.5,.033,.15,0xd6402f);ror(-.2,.5,-.62,.033,.15,0x2c6fb3);ror(.35,.45,-.6,.12,.05,VIT);L(.02,.44,-.42,.3,.03,.22,0xc98a3a);ror(-.42,.435,-.72,.07,.02,0x1a1c20)
 L(1.95,.25,-.35,.75,.3,.75,0x7b5a3c);L(2.28,.62,-.35,.16,.75,.75,0x7b5a3c);for(const s of [-1,1])L(1.95,.45,-.35+s*.36,.75,.3,.12,0x6b4d32)
 L(-2.6,.3,1.6,1,.5,1.6,EK);L(-2.75,1.05,1.6,.06,.85,1.45,0x111418)                                     // tv
 for(const [x,h,z] of [[2.75,0,-2.1]]){ror(x,.18,z,.17,.36,0xc9c2b4);for(let i=0;i<9;i++)L(x+.2*sin(i*2.4),.75+.12*(i%4),z+.2*cos(i*2.4),.09,.62,.02,[0x3f7d4e,0x4f8f55,0x35683f][i%3],.35*cos(i*2.4),i*2.4,.3*sin(i))}
 // banjon på väggen och filmrullarna
 ror(-1.9,1.5,-2.53,.17,.07,0x6b4a2a,PI/2);ror(-1.9,1.5,-2.49,.145,.03,0xf2ead6,PI/2);L(-1.9,1.92,-2.5,.05,.62,.03,0x4a3220);L(-1.9,2.26,-2.5,.09,.13,.03,0x4a3220)
 L(2.1,1.45,-2.5,.9,.04,.22,EK);for(let i=0;i<4;i++)ror(1.78+i*.21,1.565,-2.5,.09,.05,i%2?0x9aa0a5:0x2a2d33,PI/2,.2)
 // gamla rummet: mörkt, med neonlister, skärmar och en gamingstol
 const X=RUM2;L(X,-.05,0,4.6,.1,4.4,0x3a3340);L(X,2.62,0,4.6,.1,4.4,0x2b2a38);L(X,1.3,-2.2,4.6,2.6,.1,0x3a3a56);L(X,1.3,2.2,4.6,2.6,.1,0x33334a);for(const s of [-1,1])L(X+s*2.32,1.3,0,.1,2.6,4.4,0x33334a)
 L(X,.74,-1.72,2.3,.05,.75,0x1d1e24);for(const s of [-1,1])L(X+s*1.05,.36,-1.72,.06,.72,.65,0x1d1e24);for(const s of [-1,1]){L(X+s*.42,1.13,-1.9,.78,.46,.05,0x0c0d11);L(X+s*.42,.84,-1.92,.08,.2,.05,0x0c0d11)}L(X,.78,-1.5,.5,.03,.17,0x15161b);ror(X+.8,.86,-1.5,.035,.16,0x39d98a);ror(X+.92,.86,-1.62,.035,.16,0x39d98a);ror(X-.85,.86,-1.45,.035,.16,0xd6402f)
 L(X,.02,.1,1.9,.02,1.6,0x54406b);L(X-1.75,.28,.9,1,.45,2,0x4a4f6b);L(X-1.75,.55,1.05,1,.12,1.6,0x7a5aa0);L(X-1.75,.6,.1,.7,.14,.4,0xd8d4e6)
 L(X,.35,0,.56,.1,.54,0x17181d);L(X,.86,-.3,.54,1,.12,0x17181d,-.1);for(const s of [-1,1]){L(X+s*.2,.98,-.235,.07,.86,.03,0xd6304a,-.1);L(X+s*.33,.62,-.02,.07,.05,.36,0x26282f)}ror(X,.18,0,.035,.3,0x55585f);for(let i=0;i<5;i++)L(X+.17*sin(i*1.257),.05,.17*cos(i*1.257),.05,.05,.34,0x26282f,0,i*1.257)
 // Olles vardagsrum: soffan mot bakväggen, fönstret till höger om den, tv:n mittemot
 {const Q=RUM3,B=0x8a7a63,F0=1.55,F1=2.85,H0=.95,H9=2.1
 L(Q,-.05,0,6.8,.1,5.2,0x6d4f38);for(let i=-7;i<8;i++)L(Q+i*.45,.002,0,.012,.006,5.2,0x553c29);L(Q,2.62,0,6.8,.1,5.2,0xd9d3c6)
 L(Q+(F0-3.4)/2,1.3,-2.62,3.4+F0,2.6,.1,B);L(Q+(F1+3.4)/2,1.3,-2.62,3.4-F1,2.6,.1,B);L(Q+(F0+F1)/2,H0/2,-2.62,F1-F0,H0,.1,B);L(Q+(F0+F1)/2,(H9+2.6)/2,-2.62,F1-F0,2.6-H9,.1,B)
 for(const s of [-1,1])L(Q+s*3.42,1.3,0,.1,2.6,5.2,0x7d6e59);L(Q,1.3,2.62,6.8,2.6,.1,0x7d6e59)
 for(const x of [F0,F1])L(Q+x,(H0+H9)/2,-2.58,.08,H9-H0+.08,.14,VIT);for(const h of [H0,H9])L(Q+(F0+F1)/2,h,-2.56,F1-F0+.1,.08,.18,VIT)
 L(Q+F0-.16,1.5,-2.5,.26,1.5,.07,0x8c3a34);L(Q+F1+.16,1.5,-2.5,.26,1.5,.07,0x8c3a34);L(Q+(F0+F1)/2,2.28,-2.48,2,.05,.05,0x3a2a1c)
 L(Q-.5,.012,.1,3.4,.02,2.2,0x3d5a50);L(Q-.5,.018,.1,3.1,.02,1.9,0x4d7063)
 L(Q-.55,.24,-1.95,3.1,.3,.95,0x6b4a33);L(Q-.55,.62,-2.32,3.1,.75,.24,0x6b4a33);for(const s of [-1,1])L(Q-.55+s*1.5,.4,-1.95,.2,.56,.98,0x5b3d29);for(const s of [-1,0,1]){L(Q-.55+s*.9,.335,-1.88,.88,.13,.8,0x7d5940);L(Q-.55+s*.9,.78,-2.16,.86,.5,.16,0x7d5940)}
 L(Q-.55,.4,-.35,1.3,.05,.6,EK);for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])L(Q-.55+x*.57,.19,-.35+z*.24,.05,.38,.05,EK)
 L(Q-.3,.45,-.3,.2,.036,.13,0x2c3036);L(Q-.3,.47,-.3,.1,.006,.09,0xd6304a);L(Q-.2,.43,.05,.016,.016,.6,0x15161a);ror(Q-.95,.5,-.45,.033,.15,0xd6402f);ror(Q-.8,.5,-.28,.033,.15,0x3f7d4e);ror(Q-.62,.445,-.5,.08,.04,0x9aa0a5);L(Q-1.02,.44,-.2,.2,.03,.09,0x7a3fb0)   // hårddisken med sladd till tv:n, burkar, askkoppen och en dubbelnougat
 L(Q-.55,.25,2.25,1.9,.45,.45,0x3a2a1c);L(Q-.55,1.08,2.35,1.75,1.02,.07,0x0c0d11)
 L(Q-3.1,.9,-2.3,.06,1.8,.06,0x2a2d33);ror(Q-3.1,1.85,-2.3,.2,.3,0xe8cf9a);ror(Q+3.1,.2,-2.2,.16,.4,0xc9c2b4);for(let i=0;i<8;i++)L(Q+3.1+.15*sin(i*2.4),.75+.1*(i%4),-2.2+.15*cos(i*2.4),.08,.55,.02,[0x3f7d4e,0x4f8f55,0x35683f][i%3],.35*cos(i*2.4),i*2.4,.3*sin(i))
 // utanför fönstret: mark, en häck och ett hus längre bort
 L(Q+2.2,-.35,-5.2,14,.1,5,0x2c3f2a);L(Q+2.2,.05,-6.4,14,.9,.7,0x1f3322)}
 g.add(n.klar(new T.MeshLambertMaterial({vertexColors:true,emissive:0x15120f})))
 const ljus=(x,y,z,w,h,d,c)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c,fog:false}));q.position.set(x,y,z);g.add(q);return q}
 ljus(0,2.55,0,.5,.03,.5,0xfff1cf);ljus(RUM3-3.1,1.85,-2.3,.3,.22,.3,0xffdf9c);ljus(RUM3-.55,1.08,2.31,1.66,.93,.01,0x9cc4ff);
ljus(X,2.5,-2.12,4.4,.03,.03,0xff3fae);ljus(X-2.24,2.5,0,.03,.03,4.2,0x4a7dff);ljus(X+2.24,2.5,0,.03,.03,4.2,0xff3fae);ljus(X,.68,-1.36,2.2,.02,.02,0x4a7dff)
 const bild=(w,h,x,y,z,ry,t,c=256)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,fog:false}));q.position.set(x,y,z);q.rotation.y=ry;g.add(q);return q}
 const affisch=(rader,bg,fg)=>duk(256,340,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=6;c.strokeRect(10,10,w-20,h-20);c.fillStyle=fg;c.textAlign='center';rader.forEach(([t,y,s])=>{c.font='900 '+s+'px Arial';c.fillText(t,w/2,y,w-36)})})
 bild(.72,.95,.55,1.72,-2.55,0,affisch([['CORAL',130,60],['IVORY',190,60],['🚢',280,70]],'#1f3d5a','#f2ead6'));bild(.72,.95,-.5,1.72,-2.55,0,affisch([['BANJO',110,58],['🪕',215,90],['FOREVER',300,42]],'#d9a441','#2a1c12'))
 for(const s of [-1,1])bild(.72,.4,X+s*.42,1.13,-1.873,0,duk(256,144,(c,w,h)=>{const q=c.createLinearGradient(0,0,w,h);q.addColorStop(0,s<0?'#3a1c71':'#0f2027');q.addColorStop(1,s<0?'#d76d77':'#2c7da0');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='#ffffffcc';c.font='700 22px Arial';c.fillText(s<0?'banjo_beats.mp3':'Kvicksund Drift',18,40);c.fillStyle='#ffffff55';for(let i=0;i<14;i++)c.fillRect(18+i*16,120-30*abs(sin(i*1.7)),10,30*abs(sin(i*1.7)))}))
 bild(.62,.82,X+1.55,1.6,-2.14,0,affisch([['STINA',120,62],['❤️',215,84],['HAMPUS',300,46]],'#2a1430','#ff8fc0'));bild(.62,.82,X-1.55,1.6,-2.14,0,affisch([['ALLT ÄR',120,44],['KÄRLEK',180,54],['🪕',280,70]],'#102a3a','#8fd0ff'))
 // fönstret i lägenheten: ljus dag utanför
 bild(1.3,1.1,-3.16,1.55,-.8,PI/2,duk(256,216,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#8fcbe6');q.addColorStop(.6,'#dff0f4');q.addColorStop(.61,'#6f9a55');q.addColorStop(1,'#4f7a3d');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='#f3f1ea';for(const x of [0,122,244])c.fillRect(x,0,12,h);c.fillRect(0,0,w,12);c.fillRect(0,h-12,w,12)}))
 bild(16,7,RUM3+2.2,2.6,-7.4,0,duk(512,224,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1c2b52');q.addColorStop(.7,'#c7764f');q.addColorStop(1,'#3a3440');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='#141b26';for(let i=0;i<26;i++){const x=i*21,k=60+40*abs(sin(i*2.7));c.beginPath();c.moveTo(x-13,h);c.lineTo(x,h-k);c.lineTo(x+13,h);c.fill()}}))
 bild(.6,.8,RUM3-2.4,1.65,-2.55,0,affisch([['ELVIRA',120,56],['❤️',215,84],['FÖR EVIGT',300,42]],'#3a1f2a','#f2c9a0'));bild(1.1,.72,RUM3-.55,1.72,-2.55,0,duk(320,210,(c,w,h)=>{c.fillStyle='#8fcbe6';c.fillRect(0,0,w,h);c.fillStyle='#2f6f93';c.fillRect(0,120,w,90);c.fillStyle='#1a2456';c.beginPath();c.moveTo(60,110);c.lineTo(260,110);c.lineTo(230,150);c.lineTo(80,150);c.fill();c.fillStyle='#fff';c.fillRect(110,84,90,26);c.font='900 26px Arial';c.fillText('22 SPECTRA',78,142);c.strokeStyle='#e8cf9a';c.lineWidth=12;c.strokeRect(0,0,w,h)}))
 // mobilen som han håller i
 const m=new T.Group(),mb=new T.Mesh(new T.BoxGeometry(.078,.155,.01),new T.MeshLambertMaterial({color:0x15161a})),ms=new T.Mesh(new T.PlaneGeometry(.07,.145),new T.MeshBasicMaterial({color:0xbfe0ff,fog:false}));ms.position.z=.006;m.add(mb,ms);m.visible=false
 const telefoner=[0,1].map(()=>{const q=m.clone();q.visible=false;return q})
 g.visible=false;return scen={g,mobil:m,telefoner}}
let tak=null
function byggTak(){   // picknicken: filt, korg, saft och bullar på en liten avsats högst upp på taket
 if(tak)return tak
 const n=nat(),L=n.lada,ror=n.ror
 L(0,-.12,0,4.2,.2,2.8,0x6d4a28);for(let i=-6;i<7;i++)L(i*.32,-.005,0,.3,.03,2.8,i%2?0x9b7446:0x8a6640);for(const s of [-1,1])for(const x of [-1.9,0,1.9])L(x,-.5,s*1.25,.12,.7,.12,0x5a3d22)
 for(let i=0;i<6;i++)for(let j=0;j<5;j++)L(-1+i*.4,.022,-.8+j*.4,.4,.012,.4,(i+j)%2?0xd6304a:0xf6f1e8)
 L(.95,.16,-.62,.46,.26,.32,0xa9793f);L(.95,.3,-.62,.5,.03,.36,0x8a5f2c);for(const s of [-1,1])L(.95+s*.21,.4,-.62,.03,.24,.03,0x8a5f2c);L(.95,.52,-.62,.45,.03,.03,0x8a5f2c)
 ror(.1,.05,.2,.16,.02,0xf4f1ea);for(let i=0;i<4;i++)ror(.1+.07*cos(i*1.57),.085,.2+.07*sin(i*1.57),.045,.05,0xb87a3c);ror(.5,.13,.3,.04,.22,0xd6304a);ror(.5,.27,.3,.016,.07,0xd6304a);for(const x of [-.3,.32])ror(x,.075,.42,.03,.1,0xffd6e0)
 const g=new T.Group();g.add(n.klar(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
 g.hj=Array.from({length:16},(_,i)=>{const q=new T.Sprite(new T.SpriteMaterial({map:hjartbild(),transparent:true,depthWrite:false,fog:false}));q.fas=i/16;g.add(q);return q})
 const y=S6.mark(1037.8,179.6)+TAK[3];g.position.set(TAK[0],y,TAK[1]);g.rotation.y=-TAK[2];globalThis.KVscene.add(g);g.visible=false;g.y0=y;return tak=g}
let hb=null;const hjartbild=()=>hb||(hb=duk(64,64,(c,w)=>{c.font='50px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('❤️',w/2,w/2+4)}))
const TX=(f,h,r)=>{const c=cos(TAK[2]),s=sin(TAK[2]);return [TAK[0]+c*f-s*r,tak.y0+h,TAK[1]+s*f+c*r,1]}

// ---------------------------------------------------------------- hårddiskarna
function hdd(namn,farg){const g=new T.Group(),k=new T.Mesh(new T.BoxGeometry(.13,.2,.036),new T.MeshPhongMaterial({color:0x2c3036,shininess:60})),t=duk(256,360,(c,w,h)=>{c.fillStyle='#d9dde0';c.fillRect(0,0,w,h);c.fillStyle='#2c3036';c.fillRect(0,0,w,64);c.fillStyle='#fff';c.font='700 30px Arial';c.textAlign='center';c.fillText('HÅRDDISK 2 TB',w/2,43);c.fillStyle=farg;c.fillRect(14,104,w-28,116);c.fillStyle='#fff';c.font='900 '+(namn.length>5?66:76)+'px Arial';c.fillText(namn,w/2,188,w-40);c.fillStyle='#555';c.font='600 24px Arial';c.fillText('PRIVAT · RÖR EJ',w/2,280)})
 g.add(k);for(const s of [-1,1]){const p=new T.Mesh(new T.PlaneGeometry(.118,.166),new T.MeshBasicMaterial({map:t}));p.position.z=s*.0185;p.rotation.y=s<0?PI:0;g.add(p)}g.traverse(o=>{o.raycast=()=>{}});return g}
function byggDisk(){if(disk)return;disk={g:hdd('NIEMI','#d6304a')};const [x,z]=torn(...DISK);disk.g.position.set(x,4.85+BORD+.115,z);const [a,b]=torn(DISK[0],DISK[1]+1);disk.g.rotation.y=atan2(a-x,b-z);disk.g.scale.setScalar(1.25);globalThis.KVscene.add(disk.g)
 disk.s=sprit('#ff5a70',.9);disk.s.position.copy(disk.g.position);globalThis.KVscene.add(disk.s)}
function visaDisk(on){if(on)byggDisk();if(disk){disk.g.visible=disk.s.visible=on;if(on)disk.s.material.opacity=.45+.35*sin(nu()*4)}}
// Niemi-hårddisken i högra handen, eller fri i luften
let hand=null,flyg=null
function iHand(f,on=true){if(!hand)hand=hdd('NIEMI','#d6304a');hand.visible=!!on;if(on){f.arms.find(a=>a[1]<0)[2].add(hand);hand.position.set(0,-.4,.05);hand.rotation.set(-.55,0,PI)}}
function iLuften(p,sn=0){if(!flyg){flyg=hdd('NIEMI','#d6304a');globalThis.KVscene.add(flyg)}flyg.visible=!!p;if(p){flyg.position.set(p[0],p[1],p[2]);flyg.rotation.set(sn*1.3,sn*.7,sn)}}

// ---------------------------------------------------------------- telefonen: en stor mobil över bilden (chatten och kontakterna)
let telEl=null,panEl=null
function ui(){
 if(telEl)return;const s=document.createElement('style');s.textContent=`
#gtel{position:absolute;left:50%;top:50%;width:min(400px,46vh);height:min(760px,82vh);transform:translate(-50%,-50%) rotate(-1.5deg);border-radius:46px;background:#0b0c10;padding:12px;box-shadow:0 30px 90px #000d,0 0 0 2px #3a3d46;font-family:Arial,sans-serif;color:#111;box-sizing:border-box;transition:transform .5s cubic-bezier(.2,.9,.3,1.1),opacity .3s;text-shadow:none}#gtel[hidden]{display:none}#gtel.in{transform:translate(-50%,60%) rotate(9deg);opacity:0}
#gtel .sk{position:relative;height:100%;border-radius:36px;overflow:hidden;background:#fff;display:flex;flex-direction:column}#gtel .top{flex:none;padding:30px 18px 12px;background:#f3f4f7;border-bottom:1px solid #dde;text-align:center;font-weight:700;font-size:19px}#gtel .top small{display:block;font-weight:400;font-size:12.5px;color:#7a8090;margin-top:2px}
#gtel .c{flex:1;padding:16px 14px;display:flex;flex-direction:column;justify-content:flex-end;gap:9px;font-size:18px;line-height:1.3}#gtel .b{max-width:80%;padding:10px 14px;border-radius:20px;animation:gpop .25s}#gtel .m{align-self:flex-end;background:#2f8cff;color:#fff;border-bottom-right-radius:6px}#gtel .d{align-self:flex-start;background:#e7e8ee;border-bottom-left-radius:6px}#gtel .i{align-self:center;color:#7a8090;font-size:13px}
#gtel .s{align-self:center;background:#ffe9ec;color:#c4122f;font-weight:700;font-size:15px;padding:9px 14px;border-radius:14px;text-align:center;animation:gpop .3s}#gtel .f{flex:none;margin:0 12px 18px;border:1.5px solid #ccd0da;border-radius:22px;min-height:46px;box-sizing:border-box;padding:11px 50px 11px 16px;font-size:17px;position:relative}#gtel .f:after{content:'➤';position:absolute;right:8px;top:5px;width:32px;height:32px;border-radius:50%;background:#2f8cff;color:#fff;display:grid;place-items:center;font-size:15px}
#gtel .bl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}#gtel .l{flex:1;overflow:hidden;position:relative}#gtel .l>div{position:absolute;left:0;right:0;top:0;will-change:transform}#gtel .r{display:flex;gap:12px;align-items:center;padding:10px 14px;border-bottom:1px solid #eceef3;height:70px;box-sizing:border-box}#gtel .r u{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:19px;text-decoration:none}
#gtel .r b{display:block;font-size:16.5px}#gtel .r em{display:block;font-style:normal;font-size:14.5px;color:#555c6a}#gtel .r i{margin-left:auto;font-style:normal;font-size:11px;font-weight:700;color:#c4122f;background:#ffe9ec;border-radius:8px;padding:4px 7px;white-space:nowrap}#gtel .t{position:absolute;right:26%;width:46px;height:46px;border-radius:50%;background:#0003;border:2px solid #0002;pointer-events:none}@keyframes gpop{from{transform:scale(.8)}}
#gpan{position:absolute;left:50%;bottom:14vh;transform:translateX(-50%);display:flex;gap:14px;padding:18px 20px 16px;border-radius:14px;background:linear-gradient(#59666a,#3c4649);box-shadow:0 14px 50px #000c,inset 0 2px 0 #ffffff30;pointer-events:auto;font-family:Arial,sans-serif;text-shadow:none}#gpan[hidden]{display:none}#sixfilm:has(#gpan:not([hidden])) .hopp{visibility:hidden}#gpan button{width:clamp(96px,13vw,170px);padding:14px 8px;border-radius:10px;border:3px solid #22282a;background:#2b3133;color:#8d999c;font:700 clamp(13px,1.4vw,18px) Arial;cursor:pointer}#gpan button span{display:block;width:34px;height:34px;border-radius:50%;margin:0 auto 9px;background:#4b2320;border:3px solid #15191a}
#gpan button.nu{color:#fff;border-color:#ffd21c}#gpan button.nu span{background:#ff5a3c;box-shadow:0 0 18px #ff5a3c;animation:gblink .6s infinite alternate}#gpan button.ok{color:#c9f7d3}#gpan button.ok span{background:#3cff6a;box-shadow:0 0 14px #3cff6a}@keyframes gblink{to{opacity:.45}}
#gkn{position:absolute;left:50%;bottom:17vh;transform:translateX(-50%);padding:14px 24px;border-radius:8px;background:#d6ff36;color:#102031;border:0;font:700 clamp(16px,1.7vw,22px) Arial;text-shadow:none;pointer-events:auto;cursor:pointer;box-shadow:0 6px 30px #000a;animation:gblink .7s infinite alternate}#gkn[hidden]{display:none}#sixfilm:has(#gkn:not([hidden])) .hopp{visibility:hidden}#gtv{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 45% 75%,#8fc0ff88,#3a6cff22 70%);opacity:0}
#gtel .las{height:100%;background:linear-gradient(160deg,#ff9a76,#7a4a9c 55%,#1f2a52);color:#fff;text-align:center;padding:64px 16px 0;box-sizing:border-box}#gtel .las h2{font:300 68px Arial;margin:0;letter-spacing:0;text-transform:none}#gtel .las p{margin:2px 0 40px;font-size:16px}#gtel .no{display:flex;gap:12px;align-items:center;text-align:left;background:#ffffffee;color:#111;border-radius:18px;padding:14px;font-size:17px;line-height:1.3;animation:gpop .35s}#gtel .no u{flex:none;width:44px;height:44px;border-radius:11px;background:#fffc00;display:grid;place-items:center;font-size:24px;text-decoration:none}#gtel .no small{display:block;color:#6a7080;font-size:12.5px;margin-bottom:2px}
#gtext{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:radial-gradient(ellipse at center,#ff6fb000 35%,#ff5fa566 100%)}#gtext.on{opacity:1}`;document.head.append(s)
 telEl=document.createElement('div');telEl.id='gtel';telEl.hidden=true;panEl=document.createElement('div');panEl.id='gpan';panEl.hidden=true;const k=document.createElement('div');k.id='gtext';telEl.rosa=k
 knEl=document.createElement('button');knEl.id='gkn';knEl.hidden=true;knEl.onclick=e=>{e.stopPropagation();tryckE()};tvEl=document.createElement('div');tvEl.id='gtv'}
// en knapp mitt i filmen: filmen väntar tills man trycker E (eller klickar)
let knEl=null,tvEl=null,tryckt_=false
function knapp(text){fastUi();tryckt_=false;knEl.textContent='E · '+text;knEl.hidden=false}
function tryckE(){if(!knEl||knEl.hidden)return;knEl.hidden=true;tryckt_=true;LJUD.klick()}
addEventListener('keydown',e=>{if(!pa||!knEl||knEl.hidden||e.code!=='KeyE')return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tryckE()},true)
const fastUi=()=>{ui();const h=document.getElementById('sixfilm');if(h&&telEl.parentNode!==h)h.append(telEl.rosa,tvEl,telEl,panEl,knEl)}
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
function tel(lage){   // chatt, lista eller null
 fastUi();if(!lage){telEl.hidden=true;return}
 telEl.hidden=false;telEl.className='in';telEl.offsetHeight;telEl.className='';telEl.dataset.n=''
 if(lage==='notis')telEl.innerHTML='<div class="sk"><div class="las"><h2>21:47</h2><p>'+new Date().toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'})+'</p><div class="no"><u>💬</u><div><small>SNAPCHAT · nu</small><b>Hampus Niemi</b> lade till dig på Snapchat</div></div></div></div>'
 else if(lage==='lista'){const F=['#e2543a','#3f7d4e','#5b8def','#a0529c','#c98a3a','#2f9ea0'];telEl.innerHTML='<div class="sk"><div class="top">Kontakter<small>'+TJEJER.length*9+' kontakter · 0 som svarar</small></div><div class="l"><div>'+[...TJEJER,...TJEJER.slice(0,20)].map(([n,t],i)=>'<div class="r"><u style="background:'+F[i%6]+'">'+esc([...n][0])+'</u><div><b>'+esc(n)+'</b><em>”'+esc(t)+'”</em></div><i>🚫 blockerad</i></div>').join('')+'</div><div class="t"></div></div></div>'}
 else telEl.innerHTML='<div class="sk"><div class="top">Stina ❤️<small>aktiv nu</small></div><div class="c"></div><div class="f"></div><div class="bl"></div></div>'}
// chatten vid tiden t: allt räknas ur t, så att den blir rätt även om bilden hoppar
const SMS='Du + Jag + Skoltaket = Sant?'
function chatt(t,rader,skriv){const c=telEl.querySelector('.c'),f=telEl.querySelector('.f');if(!c)return
 const l=rader.filter(r=>t>=r[0]&&!(r[3]&&t>=r[3])),k=l.map(r=>r[1]+r[2]).join('|');if(telEl.dataset.n!==k){const forr=telEl.dataset.n;telEl.dataset.n=k;c.innerHTML=l.map(r=>'<div class="b '+r[1]+'">'+esc(r[2])+'</div>').join('');c.querySelectorAll('.b').forEach((b,i)=>{if(i<l.length-1||!forr)b.style.animation='none'});if(l.at(-1)?.[1]==='d')pling(880,.18,.16);if(l.at(-1)?.[1]==='m'&&forr)pling(620,.12,.14)}
 const s=skriv&&t<skriv[1]?SMS.slice(0,floor(klam((t-skriv[0])/(skriv[1]-.7-skriv[0]),0,1)*SMS.length)):'';if(f.dataset.s!==s){if(s.length>(f.dataset.s||'').length)LJUD.klick();f.dataset.s=s;f.textContent=s}}
let svep=0
function lista(t){   // tummen sveper: snabbt drag, sedan glider listan ut
 const d=telEl.querySelector('.l>div'),q=telEl.querySelector('.t');if(!d)return;const T0=1.5,D=1.55,t1=max(0,t-T0),n=floor(t1/D),k=(t1/D)%1,H=430
 d.style.transform='translateY('+(-(n+1-(1-min(1,k*1.6))**3)*H*(t<T0?0:1)).toFixed(1)+'px)';if(t>=T0&&n!==svep){svep=n;brus({f:1500,f2:500,q:.8,v:.10,a:.02,d:.22})}
 q.style.opacity=t>T0&&k<.4?1:0;q.style.top=(78-150*min(.4,k))+'%'}
// svetten och skärmbilden
function blixt(){const b=telEl.querySelector('.bl');if(!b)return;b.style.transition='none';b.style.opacity=1;b.offsetHeight;b.style.transition='opacity .7s';b.style.opacity=0;brus({f:3800,q:1.5,v:.5,a:.001,d:.05});brus({f:2600,q:1.5,v:.5,a:.001,d:.07,nar:.09})}

// ---------------------------------------------------------------- filmerna
const r=(v,t,o)=>({v,t,...o}),NAMN={hampus:'Hampus',stina:'Stina',erica:'Erica',jag:'Du',maja:'Maja',elin:'Elin',olle:'Olle'},namnge=l=>l.map(q=>q.v?{namn:NAMN[q.v],...q}:q)
const varje=(extra)=>(t,dt,F)=>{const n=nu();for(const f of new Set(Object.values(F.vem)))efter(f,n);if(tak?.visible)tak.hj.forEach((q,i)=>{const k=(n*.13+q.fas)%1;q.position.set(1.7*sin(i*2.4),.5+2.6*k,-.9+.8*cos(i*2.4));q.scale.setScalar(.12+.09*(i%3));q.material.opacity=.9*min(1,k*5)*(1-k)});extra?.(t,dt,F)}
function kor(o){   // spelar en film. slut körs alltid, även när man hoppar över
 A.stang();S6.stanna();const mode=globalThis.KVT?.mode;pa=true
 const klipp=namnge(o.klipp).map(q=>({...q,skak:0,tick:varje(q.tick)}))
 const vem=o.vem;fastUi()
 const ok=spela({fritt:1,still:1,...o,klipp,vem,slut(){pa=false;if(globalThis.KVT&&mode)KVT.mode=mode;tel(null);panEl.hidden=knEl.hidden=true;tvEl.style.opacity=0;telEl.rosa.className='';iLuften(null);if(hand)hand.visible=false;if(bat)bat.g.visible=false;if(solg)solg.visible=false;if(scen)for(const q of [scen.mobil,...scen.telefoner])q.visible=false;if(tak)tak.visible=false;goom();for(const k in fig){fig[k].svettas=0;fig[k].kar=0;fig[k].arm=null;fig[k].nick=null}hemigen();o.slut?.()}})
 if(!ok){pa=false;goom();return false}
 fastUi();if(globalThis.KVT&&!o.natt)KVT.mode='day';return true}
// drömmen utspelar sig på riktiga skoltaket, så man flyttas dit medan filmen visar det och tillbaka efteråt
function bort(x,z){minns={x:P.x,z:P.z,a:P.a,level:P.level,roadId:P.roadId,under:P.under};S6.stall(x,z);P.warp=true}
function hemigen(){if(!minns)return;const m=minns;minns=null;S6.stall(m.x,m.z);Object.assign(P,m,{jumpY:0,jumpV:0,walkV:0,sideV:0,warp:true})}
const rosa=on=>{telEl.rosa.className=on?'on':''}
const mobil=f=>{const m=scen.mobil,e=f.arms.find(a=>a[1]<0)[2];if(m.parent!==e)e.add(m);m.position.set(.02,-.33,.05);m.rotation.set(-1.9,0,0);m.visible=true}

function film1(klar){
 const sc=byggScen(),h=hampus(false),d=jag(),s=figur('stina',STINA,270);byggTak();sc.g.visible=true
 const soffa=()=>{sc.g.visible=true;h.dress(mk(globalThis.KVCORAL.idag));isoffan(h,-.45,-1.8,PI/2);isoffan(d,1.84,-.35,PI-.35);s.g.visible=false;sc.mobil.visible=false;h.svettas=0}
 const stol=()=>{sc.g.visible=true;isoffan(h,RUM2,.05,PI/2);h.arm='tel';h.nick=.42;mobil(h);d.g.visible=false;s.g.visible=false}
 const hN=HN,dN=DN,tva={k:W(1.0,1.75,1.75),k2:W(.55,1.6,1.3),m:W(.55,.85,-1.2),fov:50}
 const sA={k:W(RUM2+.8,1.42,1.5),k2:W(RUM2+.68,1.39,1.38),m:W(RUM2,1.17,.05),fov:36},telB={k:W(RUM2-.5,1.7,-.55),k2:W(RUM2-.4,1.65,-.45),m:W(RUM2+.1,.9,.4),fov:44}
 const par={k:()=>TX(.2,1.15,2.9),k2:()=>TX(-.1,1.0,2.45),m:()=>TX(0,.56,0),fov:42},Hn={k:()=>TX(.62,1.0,1.25),k2:()=>TX(.45,.98,1.05),m:()=>TX(-.42,.62,-.1),fov:34},Sn={k:()=>TX(-.62,1.0,1.25),k2:()=>TX(-.45,.98,1.05),m:()=>TX(.42,.6,-.1),fov:34}
 soffa()
 return kor({vem:{hampus:h,jag:d,stina:s},musik:'mystik',slut:klar,klipp:[
  {k:W(-2.5,2.1,2.1),k2:W(-1.5,1.75,1.4),m:W(.1,.95,-1.6),d:3.6,fov:56},
  r('hampus','Okej. Lova att du inte dömer mig nu.',hN),
  r('jag','Vad är det som har hänt?',dN),
  r('hampus','Allt började för fem år sedan …',{...hN,d:4,gor:()=>{h.nick=-.08}}),
  {svart:1,...hN,k:hN.k2,skylt:'5 år tidigare',d:3.2,tona:.5,musik:'varm'},
  {gor(){h.dress(mk(UNG()));stol()},sepia:'saturate(1.15) contrast(1.05) brightness(1.08)',k:W(RUM2+1.75,1.95,1.75),k2:W(RUM2+1.05,1.5,1.45),m:W(RUM2,.95,-.2),d:4,fov:54},
  {...telB,d:7,gor:()=>tel('chatt'),tick:t=>chatt(t,[[-1,'i','I dag 21:47'],[5.7,'m',SMS]],[.7,5.7])},
  {...sA,d:3.4,gor(){tel(null);h.nick=-.32;h.arm=null;h.pos='sitt'}},
  {vit:1,ljud:'vind',gor(){rosa(1);pling(1047,.8,.12);sc.g.visible=false;scen.mobil.visible=false;bort(TAK[0]-6,TAK[1]+17);tak.visible=true;for(const [f,x,v] of [[h,-.42,PI/2-.5],[s,.42,PI/2+.5]]){const [a,b,c]=TX(x,-.02,-.1);stall(f,a,b,c,TAK[2]+v);f.golv=1}},dolj:true,sepia:'saturate(1.3) brightness(1.06) sepia(.16)',k:()=>TX(7.5,4.2,8.5),k2:()=>TX(3.4,2.1,4.6),m:()=>TX(0,.7,0),d:5,fov:46},
  r('stina','Tänk att vi gick i skolan här en gång.',par),
  r('hampus','Jag tittade aldrig på tavlan. Bara på dig.',Hn),
  r('stina','Vad är kärlek för dig, Hampus?',Sn),
  r('hampus','Kärlek är att dela den sista bullen. Fast man vill ha den själv.',Hn),
  r('stina','Det är det finaste någon har sagt till mig.',Sn),
  r('hampus','Stina. Jag vill ge dig all min kärlek. Vartenda gram.',{...Hn,k2:()=>TX(.2,.94,.8)}),
  r('stina','All?',{...Sn,d:2.2}),
  r('hampus','All. Och det finns mer hemma.',par),
  r('stina','Då tar jag emot den.',{k:()=>TX(.1,1.0,2.2),k2:()=>TX(0,.95,1.5),m:()=>TX(0,.6,-.1),fov:38,d:4}),
  {vit:1,gor(){pling(880,.3,.25);rosa(0);tak.visible=false;hemigen();stol();s.g.visible=false},musik:'spanning',sepia:'saturate(1.05) contrast(1.05) brightness(1.02)',...sA,d:2.4},
  {...telB,d:6.2,gor:()=>tel('chatt'),tick:t=>chatt(t,[[-1,'i','I dag 21:47'],[-1,'m',SMS],[.9,'i','Stina skriver …',3.2],[3.2,'d','wtf håller du på med']])},
  {k:W(RUM2+.5,1.36,1.6),k2:W(RUM2+.42,1.34,1.48),m:W(RUM2,1.17,.05),fov:34,d:3.6,ljud:'hjarta',gor(){tel(null);h.svettas=1;h.nick=.05}},
  {...telB,d:4.6,gor(){tel('chatt');setTimeout(()=>pa&&blixt(),1300)},tick:t=>chatt(t,[[-1,'i','I dag 21:47'],[-1,'m',SMS],[-1,'d','wtf håller du på med'],[1.5,'s','📸 Stina tog en skärmbild av chatten']])},
  r('hampus','Nej … nej nej nej.',{k:W(RUM2+.35,1.36,1.55),k2:W(RUM2+.27,1.34,1.4),m:W(RUM2,1.17,.05),fov:34,d:3.6,ljud:'hjarta',gor(){tel(null);h.svettas=2;h.arm=null;h.pos='sitt'}}),
  {svart:1,...sA,k:sA.k2,skylt:'I dag',d:2.4,musik:'mystik'},
  r('jag','Lugn bror, jag hjälper dig.',{...dN,gor(){soffa()},sepia:0}),
  r('hampus','En sak till …',{...hN,d:3}),
  {k:W(-.1,1.6,-1.2),m:W(-.45,.9,-1.5),fov:42,d:9.6,gor(){svep=0;tel('lista')},tick:lista},
  r('jag','Vad är det du har gjort?',{...dN,gor:()=>tel(null)}),
  r('hampus','Vi behöver inte gå in på detaljer, men jag måste lösa det här.',tva),
  r('hampus','I röda tornet finns guzzarnas gemensamma Niemi-hårddisk. Du måste förstöra den.',hN),
  r('hampus','Min kära Erica får inte veta vad jag har gjort.',{...hN,gor(){h.svettas=1}})]})}

function film2(klar){   // vid dörren, och uppe i kontrollrummet
 const d=jag(),e=figur('erica',ERICA,255),[dx,dz]=torn(...DORR),y=4.85,inat=mot(torn(2.6,-2),torn(2.6,0)),[ex0,ez0]=torn(-2.6,-1.5),[ex1,ez1]=torn(1.05,-1.35),[jx,jz]=torn(2.6,-2.6)
 stall(d,jx,y,jz,inat);stall(e,ex0,y,ez0,mot([ex0,ez0],[dx,dz]));e.g.visible=true;P.x=dx;P.z=dz
 const eN={k:TU(2.25,1.62,-1.55),k2:TU(2.0,1.6,-1.5),m:TU(1.05,1.48,-1.35),fov:36},jN={k:TU(1.35,1.6,-1.75),k2:TU(1.5,1.57,-1.7),m:TU(2.6,1.46,-1.1),fov:34}
 return kor({vem:{jag:d,erica:e},musik:'spanning',slut:klar,klipp:[
  {dolj:true,k:TU(4.6,2.3,-3.2),k2:TU(3.7,1.9,-3.0),m:TU(2.5,1.25,-.6),d:2.8,fov:50,ga:{jag:[...torn(2.6,-1.1),2.2]},ljud:'steg'},
  {k:TU(3.5,1.55,-1.7),k2:TU(3.3,1.55,-1.6),m:TU(2.5,1.15,-.4),d:1.6,fov:40,gor(){d.arm='peka'}},
  r('erica','Hallå där!',{k:TU(4.2,1.9,-3.0),k2:TU(3.9,1.8,-2.9),m:TU(1.6,1.2,-1.3),fov:46,d:2.8,ga:{erica:[ex1,ez1,2.3]},gor(){d.arm=null},titta:{jag:'erica'}}),
  r('erica','Är du också ny här? Det här är min första dag på jobbet!',{...eN,titta:{erica:'jag'}}),
  {...jN,d:3.6,ljud:'hjarta',musik:'jakt',gor(){d.svettas=2}},
  r('jag','(Erica?! Av alla människor …)',{...jN,k:TU(1.6,1.55,-1.66),k2:TU(1.72,1.53,-1.6),ljud:'hjarta',skak:.02}),
  r('jag','Ehh … jo. Första dagen. Jättenervös.',{k:TU(4.0,1.8,-2.7),k2:TU(3.8,1.75,-2.6),m:TU(1.8,1.25,-1.3),fov:42}),
  r('erica','Vad roligt! Kom, vi går upp!',{...eN,musik:'varm'}),
  {svart:1,d:2.2,alltid:1,ljud:'dorr',gor(){d.svettas=0;TORN.upp();const [a,b]=torn(3.7,3.8);Object.assign(P,{x:a,z:b,level:0,roadId:-1});const [u,v]=torn(...EPLATS);P.a=atan2(u-a,v-b);P.warp=true;stall(d,a,y+8.5,b,mot([a,b],[u,v]));stall(e,u,y+8.5,v,mot([u,v],[a,b]))}},
  {k:TU(.7,10.6,3.75),k2:TU(1.4,10.3,3.8),m:TU(4.4,9.6,3.9),d:3,fov:58,ljud:'steg'},
  r('erica','Titta, vilken utsikt! Och så många knappar.',{k:TU(3.9,10.1,3.34),k2:TU(3.95,10.1,3.38),m:TU(4.7,9.93,3.8),fov:44}),
  r('erica','Kan du öppna bron? Det är bara att trycka på det som blinkar.',{k:TU(3.95,10.1,3.38),k2:TU(4.02,10.08,3.44),m:TU(4.7,9.93,3.8),fov:44}),
  r('jag','Visst. Inga problem.',{k:TU(4.75,10.12,3.55),m:TU(3.7,9.98,3.8),fov:38})]})}

const STEG=['BOMMAR','LÅS','KLAFFAR'];let tryckt=0
function panel(){panEl.hidden=false;panEl.innerHTML=STEG.map((n,i)=>'<button class="'+(i<tryckt?'ok':i===tryckt?'nu':'')+'"><span></span>'+(i+1)+' · '+n+'</button>').join('')
 ;[...panEl.children].forEach((b,i)=>b.onclick=ev=>{ev.stopPropagation();tryck(i)})}
function tryck(i){if(panEl.hidden||i!==tryckt)return;tryckt++;LJUD.klick();pling([440,554,659][i],.25,.2);panel()}
addEventListener('keydown',e=>{if(!pa||!panEl||panEl.hidden)return;const k='123'.indexOf(e.key);if(k>=0){e.preventDefault();e.stopImmediatePropagation();tryck(k)}},true)
function film3(klar){   // man sitter vid panelen och öppnar bron
 const KB=globalThis.KB,d=jag(),e=figur('erica',ERICA,255),y=4.85+8.5,[a,b]=torn(...STOL),[u,v]=torn(...EPLATS),fram=mot(torn(3,3),torn(3,4));tryckt=0
 stall(d,a,y,b,fram,'sitt');d.sits=.42;stall(e,u,y,v,mot([u,v],[a,b]))
 return kor({vem:{jag:d,erica:e},musik:'varm',las:1,slut:klar,klipp:[
  {dolj:true,k:TU(1.75,10.25,2.35),k2:TU(2.1,10.15,2.5),m:TU(3.3,9.6,4.6),fov:56,d:.5,las:1,vanta:()=>tryckt>2,gor(){d.arm='be';panel()}},
  {d:.8,folj:1,gor(){film().o.las=0;setTimeout(()=>{if(panEl)panEl.hidden=true},500);oppna()}},
  {k:TU(30,3.4,-6),k2:TU(26,3.2,-6.3),m:TU(0,2.6,-7),fov:52,d:3.6,ljud:'vind',tick:(t,dt)=>fort(dt,2)},
  {k:TU(-19,9,-66),k2:TU(-22,8,-58),m:TU(-25,8,-6),fov:52,d:5.5,tick:(t,dt)=>fort(dt,6)},
  r('erica','Wow! Du är ju ett proffs!',{k:TU(3.9,10.1,3.38),m:TU(4.7,9.93,3.8),fov:44}),
  r('erica','Då stänger jag den igen, så att folk kommer över.',{k:TU(3.95,10.1,3.38),m:TU(4.7,9.93,3.8),fov:44})]})}
function oppna(){const KB=globalThis.KB;if(!KB||KB.target||KB.stuck)return;KB.mineAt=performance.now();KB.target=1;brott=minbro=true}
// i filmen går bron fortare, så att man hinner se klaffarna resa sig
function fort(dt,g){const KB=globalThis.KB;if(brott&&KB.target&&!KB.stuck&&!KB.trainBusy)KB.p=min(1,KB.p+dt/62*g)}
function stang(){const KB=globalThis.KB;if(!brott)return;brott=false;if(!KB||KB.ship||KB.stuck||!KB.target)return;KB.mineAt=performance.now();KB.target=0}
// när man lämnar tornet ska bron ligga nere, så att man kan gå över direkt
let minbro=false
function nere(){const KB=globalThis.KB;stang();if(minbro&&KB&&!KB.ship&&!KB.stuck){KB.mineAt=performance.now();KB.target=0;KB.p=0}minbro=false}

function film4(klar){   // Erica undrar vad man håller på med. Man gömmer hårddisken bakom ryggen (E) och kallpratar
 const d=jag(),e=figur('erica',ERICA,255),y=4.85+8.5,[a,b]=torn(1.35,1.42),[u,v]=torn(...EVID);visaDisk(false);stall(d,a,y,b,mot([a,b],torn(...DISK)));stall(e,u,y,v,mot([u,v],[a,b]));e.g.visible=false;d.arm='peka'
 const eN={k:TU(1.3,10.1,.98),k2:TU(1.4,10.09,1.02),m:TU(2.25,9.94,1.3),fov:44},jN={k:TU(2.3,10.1,1.82),k2:TU(2.2,10.09,1.78),m:TU(1.35,9.97,1.42),fov:42},bada={k:TU(1.95,10.35,3.35),k2:TU(1.9,10.25,3.1),m:TU(1.8,9.75,1.3),fov:50}
 return kor({vem:{jag:d,erica:e},musik:'jakt',slut:klar,klipp:[
  {dolj:true,k:TU(1.75,10.05,1.35),k2:TU(1.6,9.95,1.2),m:TU(1.25,9.42,.6),fov:46,d:1.8,gor(){visaDisk(true)}},
  r('erica','Vad gör du?',{...eN,musik:'spanning',titta:{jag:'erica'},gor(){visaDisk(false);e.g.visible=true;d.arm='be';d.svettas=1;iHand(d)}}),
  {k:TU(.75,10.25,2.75),k2:TU(.8,10.2,2.6),m:TU(1.7,9.85,1.35),fov:50,d:.4,las:1,vanta:()=>tryckt_,ljud:'hjarta',gor(){d.arm='be';knapp('Göm hårddisken bakom ryggen')}},
  {k:TU(.35,9.95,1.75),k2:TU(.45,9.9,1.7),m:TU(1.5,9.42,1.38),fov:50,d:2.2,gor(){knEl.hidden=true;d.arm='bakom';brus({f:900,f2:400,q:.8,v:.12,a:.02,d:.2})}},
  r('jag','Ehh … ingenting! Jag dammade bara lite.',jN),
  r('erica','Vad duktig du är! Och det redan första dagen.',{...eN,musik:'varm'}),
  r('jag','Så … hur är läget annars?',bada),
  r('erica','Jättebra! Jag har faktiskt träffat en ny kille. Hampus.',eN),
  {...jN,d:2.4,ljud:'hjarta',gor(){d.svettas=2;d.chock=1}},
  r('erica','Han är helt underbar. Äntligen hittar jag en normal kille!',{...eN,k2:TU(1.5,10.08,1.06),gor(){e.arm='be'}}),
  r('jag','Börjar det inte bli lite varmt här inne?',{...jN,gor(){d.chock=0;e.arm=null}}),
  r('jag','Jag måste öppna ett fönster.',bada)]})}

function film5(klar){   // fönstret är öppet: Erica luras att titta bort och hårddisken åker ut
 const d=jag(),e=figur('erica',ERICA,255),y=4.85+8.5,[a,b]=torn(...FONSTER),[u,v]=torn(1.95,1.5),ut=mot([a,b],torn(-3,2.65)),bort_=torn(9,-1.5),H=[.45,10.45,2.62],Z=[-3.2,10.7,2.5];let sn=0
 stall(d,a,y,b,ut);stall(e,u,y,v,mot([u,v],[a,b]));d.arm='kast'
 const flygut=t=>{const k=t/.55;if(k<0||k>1)return iLuften(null);iLuften(TU(lama(H[0],Z[0],k),lama(H[1],Z[1],k)+.25*sin(PI*k),lama(H[2],Z[2],k)),sn=t*9)}
 return kor({vem:{jag:d,erica:e},musik:'spanning',slut(){TORN.fonster(1);klar()},klipp:[
  {dolj:true,k:TU(3.0,10.75,3.2),k2:TU(2.6,10.6,3.1),m:TU(.2,10.05,2.6),fov:54,d:2.4,ljud:['dorr','vind'],tick:t=>TORN.fonster(.02+.98*mjuk(klam(t/1.3,0,1)))},
  r('jag','Kolla där!',{k:TU(.5,10.5,.75),k2:TU(.55,10.45,.85),m:TU(1.35,9.85,2.1),fov:62,d:2.2,titta:{jag:bort_},gor(){TORN.fonster(1);d.arm='peka'}}),
  r('erica','Var då? Vad är det?',{k:TU(3.05,10.1,.95),k2:TU(2.95,10.1,1.0),m:TU(1.7,9.92,1.65),fov:48,d:3,titta:{erica:bort_},gor(){d.arm=null;Object.assign(d,{mot:null,v:ut});iHand(d);d.arm='bakom'}}),
  {k:TU(2.35,10.5,3.25),k2:TU(2.2,10.45,3.15),m:TU(.1,10.15,2.6),fov:52,d:1.7,gor(){iHand(d);d.arm='kast'},tick:t=>{if(t>.6){hand.visible=false;d.arm='peka'}if(t>.6&&t<.68)brus({f:700,f2:1800,q:.9,v:.05,a:.02,d:.2});flygut(t-.6)}},
  r('erica','Jag ser ingenting …',{k:TU(3.05,10.1,.95),m:TU(1.7,9.92,1.65),fov:48,gor(){iLuften(null);d.arm=null}}),
  r('jag','Äh, det var nog bara en fiskmås.',{k:TU(2.0,10.12,2.35),k2:TU(1.9,10.1,2.35),m:TU(.8,9.97,2.65),fov:42,titta:{jag:'erica',erica:'jag'}}),
  r('erica','Vad skönt det blev med lite luft!',{k:TU(1.05,10.1,1.15),m:TU(1.95,9.94,1.5),fov:44})]})}

// ---- Olles båt i filmen: glider fram bredvid tornet. f framåt, r åt höger, h över vattnet
let bat=null,solg=null,bt=0,bv=0,b0=0
const BU=-9                                        // så långt norr om tornet går båten
const batV=()=>b0+bv*(nu()-bt)                     // hur långt österut den har kommit
const satt=(v,fart)=>{b0=v;bv=fart;bt=nu()}
const BV=mot(torn(BU,0),torn(BU,1)),guppa=()=>.045*sin(nu()*1.1)
const BP=(f,h,s)=>{const [x,z]=torn(BU,batV()),c=cos(BV),q=sin(BV);return [x+c*f-q*s,h+guppa(),z+q*f+c*s,1]}
const pabat=(l)=>{const [x,z]=torn(BU,batV());bat.g.position.set(x,guppa(),z);bat.g.rotation.set(0,-BV,0);for(const [f,p,s,v] of l){const q=BP(p,.6,s);f.x=q[0];f.y=q[1];f.z=q[2];f.v=BV+v;f.g.position.set(q[0],q[1]-f.ner,q[2]);f.g.rotation.y=PI/2-f.v;sitta(f)}}
function solglas(f,k){   // k 0 = på, 1 = nerdragna på näsan
 if(!solg){solg=new T.Group();const m=new T.MeshPhongMaterial({color:0x0b0c10,shininess:110,specular:0x8899aa}),l=(x,y,z,w,h,d)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);solg.add(q)};for(const s of [-1,1]){l(s*.05,0,0,.082,.05,.014);l(s*.1,.012,-.075,.008,.012,.15)}l(0,.012,0,.03,.012,.012)}
 if(solg.parent!==f.anl)f.anl.add(solg);solg.visible=true;solg.position.set(0,.088-.062*k,.17+.018*k);solg.rotation.x=.18*k}

function film6(klar){   // hos Hampus, hårddiskens flygtur, Olles båt och Olles soffa
 const sc=byggScen(),h=hampus(false),d=jag(),m=figur('maja',MAJA,250),el=figur('elin',ELIN,275),o=figur('olle',OLLE,120)
 for(const q of [m,el,o,h])q.g.visible=false
 if(!bat){bat={g:filmbat()};globalThis.KVscene.add(bat.g)}bat.g.visible=false
 sc.g.visible=true;sc.mobil.visible=false;isoffan(h,-.45,-1.8,PI/2);isoffan(d,1.84,-.35,PI-.35)
 const hN=HN,dN=DN
 // flykten: från fönstret till däcket. s = 0–1
 const FRAN=[-.6,10.4,2.6],TILL=()=>TU(BU,.72-4.85,2.35),LV=6
 const bana=s=>{const p=TU(...FRAN),q=TILL();return [lama(p[0],q[0],s),p[1]+1.1*s*(1-s)*4*.55+(q[1]-p[1])*s*s,lama(p[2],q[2],s),1]}
 const N0=torn(0,0),N1=torn(0,1),VD=[N1[0]-N0[0],N1[1]-N0[1]]
 let s0=0;const flyg_=(t,fart)=>{const s=min(1,s0+t*fart);iLuften(bana(s),s*9);return s}
 const L3=[[m,-2.25,-.95,PI/2],[el,-2.25,.95,-PI/2]],satta=()=>pabat([...L3,[o,.1,.66,0]]),lutar=()=>pabat([[m,-1.75,-.5,PI/2-.25],[el,-1.85,.45,-PI/2+.25],[o,.1,.66,0]])
 let ox=.1,or=.66
 const pbat=(f,hh,s)=>()=>BP(f,hh,s)
 // hos Olle
 const Q=RUM3,X3=(x,hh,z)=>W(Q+x,hh,z),Y3=(x,hh,z)=>X3(x,hh+.14,z),alla=[[m,-1.42],[o,-.55],[el,.32]],FX=2.2
 let tvT=0;const tvsken=()=>{const n=nu(),q=film()?.q;if(n>tvT){tvT=n+.75+Math.random()*.7;ston(q?.v?.07:q?.m2?.11:.15)}tvEl.style.opacity=(.42+.2*sin(floor(n*5)*2.3)+.12*sin(floor(n*9)*4.1)).toFixed(2)}
 const lur=(f,i,on=true)=>{const q=sc.telefoner[i];q.visible=on;if(on){f.arms.find(a=>a[1]<0)[2].add(q);q.position.set(.02,-.33,.05);q.rotation.set(-1.9,0,0)}}
 const tjuv=y=>{const [x,,z]=X3(FX,0,-3.08);h.x=x;h.z=z;h.y=Y0+y;h.g.position.y=h.y}
 const soffbild={k:Y3(-.55,1.35,1.55),k2:Y3(-.55,1.25,.85),m:Y3(-.55,.98,-1.8),fov:46}
 return kor({vem:{hampus:h,jag:d,maja:m,elin:el,olle:o},musik:'mystik',slut:klar,klipp:[
  {k:W(-2.5,2.1,2.1),k2:W(-1.7,1.85,1.6),m:W(.4,.95,-1.3),d:2.4,fov:56,ljud:'dorr',skylt:'Hemma hos Hampus'},
  r('hampus','Är det gjort?',hN),
  r('jag','Den är förstörd.',dN),
  r('hampus','Tack mannen. Ingen får veta vem jag egentligen är …',{...hN,d:6,gor(){h.nick=.1}}),
  {svart:1,...hN,k:hN.k2,d:2.6,tona:.9,musik:'djup',skylt:'En stund tidigare'},
  // ut genom fönstret, långsamt
  {dolj:true,ljud:'vind',gor(){sc.g.visible=false;h.g.visible=d.g.visible=false;const [x,z]=torn(2.6,-3);bort(x,z);TORN.fonster(1);bat.g.visible=true;for(const q of [m,el,o])q.g.visible=true;for(const q of [m,el,o]){q.pos='sitt';q.sits=q===o?.445:.43}satt(-11.4,1.5);satta();solglas(o,0);s0=0},
   k:TU(-5.2,9.3,6.2),k2:TU(-5.8,9.0,6.6),m:TU(-.6,10.35,2.8),m2:TU(-2.2,10.4,3.0),fov:46,d:3,tick(t){satta();solglas(o,0);flyg_(t,.075)}},
  {gor(){s0=.24;satt(-6.9,1.5)},k:t=>{const p=bana(min(1,s0+t*.105));return [p[0]-VD[0]*1.5+.2,p[1]+1.25,p[2]-VD[1]*1.5,1]},m:t=>{const p=bana(min(1,s0+t*.105));return [p[0],p[1]-.25,p[2],1]},fov:58,d:4.4,tick(t){satta();solglas(o,0);flyg_(t,.105)}},
  {gor(){s0=.72;satt(-.3,1.5)},k:TU(-15.5,3.0,9.5),k2:TU(-15,1.5,9),m:TU(-9,2.2,.5),m2:()=>BP(-1.5,1.0,0),fov:48,d:2.9,tick(t){satta();solglas(o,0);flyg_(t,.0966)}},
  // på däcket
  {gor(){iLuften(null);satt(LV,.45);LJUD.dorr?.();pling(150,.25,.3)},k:pbat(-.55,1.75,0),k2:pbat(-.75,1.6,0),m:pbat(-1.9,1.05,0),fov:62,d:2.2,tick(){satta();solglas(o,0);iLuften(BP(-1.75,.625,.05),0);flyg.rotation.set(-PI/2,0,-BV+.5)}},
  r('maja','Vad är det här?',{gor(){iLuften(null);m.pos=el.pos='std';iHand(m);m.arm='titta';m.nick=.35},k:pbat(-.35,2.35,.75),k2:pbat(-.5,2.3,.6),m:pbat(-1.8,1.9,-.3),fov:48,d:3,tick(){lutar();solglas(o,0)}}),
  {gor(){m.nick=.4;el.nick=.35;el.arm='mun'},k:pbat(-3.0,2.45,.12),k2:pbat(-2.85,2.4,.08),m:pbat(-1.75,1.98,-.08),fov:48,d:3.2,tick(){lutar();solglas(o,0)}},
  r('elin','”Niemi. Privat. Rör ej.” Vem är Niemi?',{k:pbat(-1.0,2.25,-.75),k2:pbat(-1.1,2.22,-.6),m:pbat(-1.85,2.08,.42),fov:44,gor(){el.arm=null;el.nick=.2},tick(){lutar();solglas(o,0)}}),
  {gor(){o.pos='std';el.nick=null;m.nick=.1},k:pbat(-2.9,2.35,-.05),k2:pbat(-2.6,2.3,0),m:pbat(-.5,1.95,.15),fov:50,d:2.4,ljud:'steg',tick(t,dt){const k=klam(t/1.9,0,1);ox=.1-.85*k;or=.66*(1-k)+.05;o.gang+=k<1?dt*3:0;pabat([[m,-1.75,-.62,PI/2-.6],[el,-1.85,.62,-PI/2+.6],[o,ox,or,PI]]);if(k<1)o.legs.forEach(([hh,kn],i)=>{hh.rotation.x=.4*sin(o.gang+i*PI);kn.rotation.x=.15});solglas(o,0)}},
  r('olle','Jag har en idé.',{k:pbat(-1.95,2.42,.05),k2:pbat(-1.75,2.4,.05),m:pbat(-.75,2.3,.06),fov:38,d:4.2,musik:'spanning',gor(){o.arm='glas'},tick(t){const k=mjuk(klam((t-.5)/.9,0,1));if(t>1.7)o.arm=null;pabat([[m,-1.75,-.62,PI/2-.6],[el,-1.85,.62,-PI/2+.6],[o,-.75,.05,PI]]);solglas(o,k)}}),
  {svart:1,k:TU(-20,6,20),m:TU(-9,2,6),d:2.6,tona:.6,skylt:'Hemma hos Olle',tick(){pabat([[m,-1.75,-.62,PI/2-.6],[el,-1.85,.62,-PI/2+.6],[o,-.75,.05,PI]]);solglas(o,1)}},
  // soffan
  {musik:'djup',sepia:'brightness(1.16) contrast(1.06)',gor(){hemigen();bat.g.visible=false;solg.visible=false;hand.visible=false;sc.g.visible=true;for(const [f,x] of alla){isoffan(f,Q+x,-1.8,PI/2);f.chock=2;f.svettas=1}m.arm='kinder';el.arm='mun';o.arm=null;o.nick=-.05},...soffbild,d:5.2,tick:tvsken},
  {k:Y3(-1.25,1.2,-.35),k2:Y3(.1,1.2,-.35),m:Y3(-1.42,1.02,-1.8),m2:Y3(.32,1.02,-1.8),fov:42,d:5,ljud:'hjarta',tick:tvsken},
  r('maja','Känner du honom?',{k:Y3(-1.05,1.2,-.4),m:Y3(-1.32,.99,-1.8),fov:42,gor(){m.chock=1;m.arm=null;m.hv=.5},tick:tvsken}),
  r('olle','Neeej. Ingen aning. Ingen är sådär fucked up.',{k:X3(-.45,1.4,-.2),k2:X3(-.5,1.39,-.32),m:X3(-.55,1.2,-1.8),fov:42,d:5.5,gor(){o.chock=1;m.chock=2;m.hv=0},tick:tvsken}),
  // kameran glider bort till fönstret, där någon tittar in
  {musik:'mystik',gor(){o.chock=2;stall(h,0,0,0,-PI/2+PI);h.g.visible=true;h.v=PI/2;tjuv(-1.15)},k:Y3(-.3,1.35,.6),k2:X3(1.3,1.5,-.7),m:Y3(-.5,1.05,-1.75),m2:X3(FX,1.52,-2.7),fov:46,fov2:42,d:7.5,tick(t){tvsken();tjuv(-1.15+.95*mjuk(klam((t-3.2)/3.2,0,1)))}},
  {k:X3(1.45,1.52,-1.0),k2:X3(1.65,1.52,-1.35),m:X3(FX,1.5,-3.0),fov:42,d:3.4,gor(){h.arm='foto';const q=sc.mobil;h.arms.find(z=>z[1]<0)[2].add(q);q.position.set(.02,-.4,.03);q.rotation.set(-1.15,0,0);q.visible=true;setTimeout(()=>{if(pa){blink();}},1900)},tick(){tvsken();tjuv(-.2)}},
  {...soffbild,k:Y3(-.55,1.3,.95),d:2.4,gor(){h.arm=null;sc.mobil.visible=false;pling(1175,.25,.3);setTimeout(()=>pa&&pling(1175,.25,.3),420)},tick:tvsken},
  {k:Y3(-.55,1.3,.4),k2:Y3(-.55,1.28,.25),m:Y3(-.55,1.0,-1.8),fov:50,d:2.4,gor(){lur(m,0);lur(el,1);m.arm=el.arm='tel';m.nick=el.nick=.4;o.nick=.1},tick:tvsken},
  {k:Y3(-1.0,1.6,-1.0),m:Y3(-1.35,.85,-1.5),fov:44,d:5.2,gor(){tel('notis');pling(1175,.2,.2)},tick:tvsken},
  {k:Y3(-.55,1.3,.25),k2:Y3(-.55,1.32,.55),m:Y3(-.55,1.08,-1.8),fov:50,d:3,ljud:'hjarta',gor(){tel(null);m.nick=el.nick=o.nick=-.08},tick:tvsken},
  {svart:1,...soffbild,skylt:'SLUT',d:2.8,tona:.8}]})}
// ljudet från Olles tv: överdrivna stön genom en burkig högtalare, två röster om vartannat
let rost=0
function ston(v){
 const s=lj();if(!s)return;const c=s.ac,n=c.currentTime,d=.55+Math.random()*.55,f=(rost^=1)?235+Math.random()*50:118+Math.random()*22,o=c.createOscillator(),vib=c.createOscillator(),vg=c.createGain(),g=c.createGain(),lp=c.createBiquadFilter()
 o.type='sawtooth';o.frequency.setValueAtTime(f,n);o.frequency.linearRampToValueAtTime(f*1.28,n+d*.35);o.frequency.exponentialRampToValueAtTime(f*.8,n+d);vib.frequency.value=6;vg.gain.value=f*.025;vib.connect(vg).connect(o.frequency)
 g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+d*.3);g.gain.exponentialRampToValueAtTime(.0001,n+d);lp.type='lowpass';lp.frequency.value=2100
 for(const [a,b,k] of [[760,430,1],[1180,820,.7]]){const q=c.createBiquadFilter(),w=c.createGain();q.type='bandpass';q.Q.value=5;q.frequency.setValueAtTime(a,n);q.frequency.linearRampToValueAtTime(b,n+d);w.gain.value=k*2.2;o.connect(q).connect(w).connect(lp)}
 lp.connect(g).connect(s.out);o.start(n);vib.start(n);o.stop(n+d+.03);vib.stop(n+d+.03)}
// kamerablixten genom fönstret
function blink(){tvEl.style.background='#fff';tvEl.style.opacity=.9;blixtT=nu();brus({f:3800,q:1.5,v:.4,a:.001,d:.05});brus({f:2600,q:1.5,v:.4,a:.001,d:.07,nar:.09});setTimeout(()=>{tvEl.style.background=''},140)}
let blixtT=0

// ---------------------------------------------------------------- stegen
function starta(){
 A.stang();if(!film1(()=>{if(!A.ledig())return;A.starta({del:4,steg:'torn'});mal('torn');A.notify('Ta dig till röda tornet på bron',5)}))A.notify('Det går inte just nu',3)}
function mal(s){const [x,z]=s==='hem'?A.hampus():torn(...DORR);A.mal?.({name:s==='hem'?'Hampus':'röda tornet',x,z})}
const fot=()=>!!P.park&&!P.doorSeq&&!P.rag&&!P.swim&&!P.talk&&!(P.knock>0)&&!(P.jumpY>0),uppe=()=>(TORN.nu()??0)>8.2
const ledig=()=>fot()&&!filmar()&&!pa
function label(){
 if(!U||!ledig()||A.home())return ''
 if(U.steg==='bron'&&uppe()){const [u,v]=TORN.lokal(P.x,P.z);if(hypot(u-PANEL[0],v-PANEL[1])<1.35)return 'Sätt dig vid kontrollpanelen'}
 if(U.steg==='disk'&&uppe()){const [u,v]=TORN.lokal(P.x,P.z);if(hypot(u-DISK[0],v-DISK[1])<1.7)return 'Förstör hårddisken Niemi'}
 if(U.steg==='fonster'&&uppe()){const [u,v]=TORN.lokal(P.x,P.z);if(hypot(u-FONSTER[0],v-FONSTER[1])<1.25)return 'Öppna fönstret'}
 return ''}
// anropas från Hampus meny i missions.js när hårddisken är borta
function klarhos(){film6(()=>{const om=klart;klart=true;try{localStorage.setItem(NYCKEL,'1')}catch{}TORN.fonster(0);if(om){A.avsluta();A.notify(XP,5)}else A.klar(0,XP)})}   // går att spela om, men XP får man bara första gången
function use(l){
 if(!l||l!==label())return false
 if(l==='Sätt dig vid kontrollpanelen')film3(()=>{stang();if(U){U.steg='disk';A.notify('Förstör bevisen',4)}})
 else if(l==='Öppna fönstret')film5(()=>{nere();if(U){U.steg='hem';mal('hem');A.notify('Gå tillbaka till Hampus',4)}})
 else film4(()=>{if(U){U.steg='fonster';A.notify('Öppna ett fönster',4)}})
 return true}
const meter=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km'
function rubrik(){
 if(!U)return ['Hjälp en gooner','']
 const d=(x,z)=>hypot(P.x-x,P.z-z)
 if(U.steg==='torn'){const q=d(...torn(...DORR));return ['Ta dig till röda tornet',q<45?(P.park?'Gå fram till dörren':'Kliv ur och gå fram till dörren'):meter(q)+' kvar · på Kvicksundsbron']}
 if(U.steg==='bron')return ['Öppna bron',uppe()?'Kontrollpanelen under skärmarna (E)':'Högst upp i röda tornet']
 if(U.steg==='disk')return ['Förstör bevisen',uppe()?'Hårddisken märkt "Niemi" (E)':'Högst upp i röda tornet']
 if(U.steg==='fonster')return ['Öppna ett fönster',uppe()?'Fönstret mot vattnet, till vänster (E)':'Högst upp i röda tornet']
 const q=d(...A.hampus());return ['Gå tillbaka till Hampus',q<40?(P.park?q<3?'Prata med honom (E)':'Han går omkring på innergården':'Kliv ur och prata med honom'):meter(q)+' kvar · Stensjöpärlan']}
function tick(){
 if(!A)return
 const u=uppdrag();if(u!==U){if(!u){if(minbro)stang();TORN.fonster(0);visaDisk(false);if(ex){ex=null;goom()}}U=u}
 if(!U||A.home())return
 if(U.steg==='hem'&&U.mal)[U.mal.x,U.mal.z]=A.hampus()   // han strosar omkring på innergården, så markören följer med
 if(U.steg==='torn'&&ledig()&&!TORN.inomhus()){const [a,b]=TORN.lokal(P.x,P.z);if(abs(a-DORR[0])<1.5&&b>-2.4&&b<.3&&abs(S6.mark(P.x,P.z)+(P.level||0)-4.85)<2.5)film2(()=>{if(U){U.steg='bron';A.notify('Öppna bron vid kontrollpanelen',4)}})}}
// Erica i kontrollrummet mellan filmerna, tills man har gått därifrån
function frame(dt){
 if(!A||pa)return
 const inne=TORN.inomhus(),visa=!!U&&!A.home()&&inne&&U.steg!=='torn'
 visaDisk(!!U&&U.steg==='disk'&&inne)
 if(!visa){if(ex){ex.g.visible=false;ex=null}return}
 const n=nu(),e=ex||(ex=figur('erica',ERICA,255));if(!e.g.visible||e.hemma!==U.steg){e.hemma=U.steg;const har=U.steg==='hem'||U.steg==='fonster',[x,z]=torn(...(har?EVID:EPLATS));stall(e,x,4.85+8.5,z,mot([x,z],[P.x,P.z]))}
 e.v+=vinkel(mot([e.x,e.z],[P.x,P.z])-e.v)*(1-Math.exp(-dt*4));placera(e,n,dt);efter(e,n)}
export const GOONER=globalThis.KVGOONER={init(a){A=a;P=a.P},starta,label,use,klarhos,rubrik,tick,frame,get klart(){return klart},
 prov:{film1,film2,film3,film4,film5,film6,fig,torn,TU,get U(){return U},film,fram:fortsatt,nolla(){klart=false;try{localStorage.removeItem(NYCKEL)}catch{}}}}
