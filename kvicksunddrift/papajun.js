// William 0.271: Papa Jun går att gå in på. Här finns inredningen, gästerna och personalen, ljusslingorna som tänds på kvällen och
// knappen till pizzajobbet (själva spelet ligger i pizza.js). platser.js anropar inred(), world.js ritar ytterväggarna.
// f = från dörren och inåt mot köket (dörren har f=-7,5), r = åt höger när man går in, h = uppåt från golvet.
import * as T from './three.js'
import {hop,HUD,HAR} from './ladfolk.js'
import {PIZZA} from './pizza.js'
const {sin,cos,hypot,PI,min,max,abs,floor,atan2}=Math
const DISK=2.7,GOLV=.165,TAK=2.86                      // diskens f, golvets höjd över husgrunden, takhöjden
export const DORR=[-2.05,-.55]                         // dörrens hål i väggen (r från, r till)
// borden: [f, r]. Vid varje bord står två stolar, den ena mot dörren och den andra mot köket
const BORD=[[-5.2,-5.2],[-2.2,-5.2],[.6,-5.2],[-2.6,1.9],[-5.2,5],[-2.3,5],[.5,5]]
const SITTER=[[0,-1],[0,1],[1,1],[2,-1],[3,-1],[3,1],[4,1],[5,-1],[6,-1],[6,1]]
const TROJA=[0x2f6fb0,0xc2474f,0xe9e4d6,0x3f7d4e,0x8a4cff,0x23262b,0xd8a23a,0x6b8f9c,0xb5462e,0xf4f4f4]
// servitören går mellan disken och borden
const RUTT=[[1.6,-3.2,3],[-.8,-3.4,2.6],[-3.7,-3.4,2.6],[-3.9,.2,0],[-3.9,3.3,2.6],[-.8,3.4,2.6],[1.5,2.6,2]]
let P=null,A=null,J=null,G=null,folk=null,F=[],ute=null,D=null
const klocka=()=>globalThis.KVM?.now?.()??Date.now()
const ut=(f,r)=>[J.x+cos(J.a)*f-sin(J.a)*r,J.z+sin(J.a)*f+cos(J.a)*r],inat=(x,z)=>{const u=x-J.x,v=z-J.z,c=cos(J.a),s=sin(J.a);return [u*c+v*s,v*c-u*s]}

export function inred(D_,site,S0){   // S0 = {x,z,a,y} husets mitt och grund
 D=D_;J=S0;const S=site(J.x,J.z,J.a,J.y+GOLV,D),{b,s,cyl,wall,door,pad,room,light,sign,solid,glow}=S
 const TRA=0x6b4429,MORK=0x3a2a20,VIT=0xfffaeb,KROM=0xc9ccd0,W=7.38,R=6.88
 // golv och tak. Köket har rutigt klinker
 b((-W+DISK)/2,0,-.03,W+DISK,.08,2*R,0xa9764a);for(let r=-R;r<R;r+=.36)b((-W+DISK)/2,r,.012,W+DISK,.004,.014,0x7d5433)
 b((DISK+W)/2,0,-.03,W-DISK,.08,2*R,0xe8e3d6);for(let i=0;i<8;i++)for(let j=0;j<23;j++)if((i+j)%2)b(DISK+.3+i*.6,-R+.3+j*.6,.012,.6,.004,.6,0x8f3b32)
 b(0,0,TAK+.02,2*W,.05,2*R,0xf4ead6);for(let f=-6;f<=6;f+=2)b(f,0,TAK-.07,.16,.16,2*R,TRA)
 pad(-.02,0,2*W+.26,2*R,0);room(0,0,2*W-.3,2*R-.3)
 // ytterväggarna stoppar en. Dörren sitter i gaveln
 solid(0,-6.93,15,.2);solid(0,6.93,15,.2);solid(7.43,0,.2,14);solid(-7.43,(-7+DORR[0])/2,.2,DORR[0]+7);solid(-7.43,(7+DORR[1])/2,.2,7-DORR[1])
 door(-7.43,DORR[0]+.03,false,DORR[1]-DORR[0]-.06,2.24,0x203570,1,0xe6ae46,'glas')
 for(const r of DORR)b(-7.42,r,1.15,.3,2.36,.1,VIT);b(-7.42,(DORR[0]+DORR[1])/2,2.34,.3,.12,1.7,VIT);b(-6.6,(DORR[0]+DORR[1])/2,.02,1.1,.02,1.3,0x3b4a3a)
 // bröstpanel, list och fönster på insidan
 for(const k of [-1,1]){b(0,k*(R-.03),.5,2*W,1,.05,TRA);b(0,k*(R-.05),1.03,2*W,.07,.09,MORK)}
 for(const [r0,r1] of [[-R,DORR[0]-.05],[DORR[1]+.05,R]]){b(-W+.03,(r0+r1)/2,.5,.05,1,r1-r0,TRA);b(-W+.05,(r0+r1)/2,1.03,.09,.07,r1-r0,MORK)}
 b(W-.03,0,1.4,.05,2.8,2*R,0xe9dcc4)
 for(let i=0;i<5;i++){const f=(i-2)*2.5;b(f,-R+.03,1.62,1.62,1.3,.05,VIT);glow(f,-R+.06,1.62,1.44,1.12,.02,0x9cc3d8);b(f,-R+.08,1.62,.06,1.12,.03,VIT);b(f,-R+.08,1.62,1.44,.06,.03,VIT);if(f<DISK-1)for(const e of [-1,1])b(f+e*.86,-R+.12,1.62,.26,1.5,.08,0xa43d35)}
 // borden: rutig duk, ljus i glas, parmesan och en lampa över
 for(const [f,r] of BORD){cyl(f,r,.37,.07,.74,0x23262b);cyl(f,r,.02,.3,.04,0x23262b);b(f,r,.76,.95,.06,.95,0xf6f1e4);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if((i+j)%2===0)b(f+i*.19,r+j*.19,.792,.19,.008,.19,0xc23b34)
  cyl(f,r,.85,.045,.1,0xd98a3a);glow(f,r,.92,.03,.05,.03,0xffd27a);cyl(f+.14,r+.12,.84,.03,.1,0xf4f1e6)
  for(const e of [-1,1]){b(f+e*.82,r,.45,.42,.06,.44,TRA);for(const u of [-.17,.17])for(const v of [-.17,.17])b(f+e*.82+u,r+v,.22,.05,.44,.05,MORK);b(f+e*1.02,r,.78,.05,.62,.44,TRA)}
  cyl(f,r,2.5,.012,.7,0x23262b);cyl(f,r,2.12,.2,.14,0x2c4a3a);glow(f,r,2.04,.16,.05,.16,0xffe2a0);solid(f,r,2.1,.9)}
 // disken med kassa, glasmonter och skyltar
 b(DISK,0,.52,.55,1.04,8.4,0x7a2f2a);b(DISK,0,1.07,.74,.07,8.6,0xd9c6a2);solid(DISK,0,.7,8.5);for(let r=-4;r<=4;r+=.5)b(DISK-.285,r,.52,.02,.94,.05,0x94423a)
 b(DISK,2.9,1.26,.36,.3,.42,0x23262b);b(DISK-.12,2.9,1.5,.06,.26,.36,0x15181d);glow(DISK-.155,2.9,1.5,.012,.2,.3,0x9be08a);cyl(DISK-.05,2.25,1.2,.09,.2,0xf4f1e6)
 S.glass(DISK,-2.4,1.36,.62,.5,2.2);b(DISK,-2.4,1.62,.66,.03,2.24,KROM);for(let i=0;i<4;i++){const r=-3.2+i*.53;cyl(DISK,r,1.13,.22,.03,0xd9a45c);cyl(DISK,r,1.15,.19,.02,[0xe0b04a,0xc8462f,0xe6c06a,0xcf5a34][i]);for(let k=0;k<5;k++)b(DISK+.11*cos(k*1.3),r+.11*sin(k*1.3),1.165,.05,.01,.05,[0xc23b34,0x3f7d4e,0xf2d24a,0x5a3d2a][(i+k)%4])}
 sign('PIZZA',DISK-.3,-1.2,.62,1.9,.5,-1,'#7a2f2a','#ffe2a0');sign('BESTÄLL HÄR',DISK-.31,2.6,.62,1.7,.34,-1,'#203570','#ffffff')
 // menytavlorna hänger över disken
 for(const [r,t,q] of [[-3,'MENY',1],[0,'PAPA  JUN',1.35],[3,'I DAG: VESUVIO',.8]]){b(DISK+.1,r,2.4,.06,.62,2.6,MORK);sign(t,DISK+.06,r,2.4,2.3,.5,-1,r?'#22302a':'#203570',r?'#f4efdf':'#ffcf5a')}
 // köket: stenugnen med eld, arbetsbänken, kylen och hyllorna
 b(6.45,0,.55,1.7,1.1,2.9,0x9c8f80);b(6.45,0,1.75,1.7,1.35,2.7,0xb06a4a);b(6.5,0,2.55,1.5,.4,2.3,0xa05c3e);for(let i=0;i<6;i++)for(let j=0;j<9;j++)b(5.595,-1.2+j*.3+(i%2)*.1,1.2+i*.21,.02,.17,.26,(i*3+j)%4?0xb9775a:0x99553a)
 b(5.58,0,1.45,.05,.62,1.3,0x1c1310);glow(5.55,0,1.3,.02,.26,1.12,0xff8a2a);glow(5.54,.2,1.42,.02,.2,.4,0xffc24a);glow(5.54,-.25,1.38,.02,.16,.3,0xffd86a);b(5.42,0,1.1,.4,.07,1.7,0xd9d2c4);solid(6.45,0,1.9,2.9);sign('STENUGN',5.56,0,2.25,1.3,.3,-1,'#4a2a20','#ffcf8a')
 b(6.85,-4.3,.45,.95,.9,3.6,KROM);b(6.85,-4.3,.92,1,.05,3.7,0xe9edf0);solid(6.85,-4.3,1,3.7);[0xc8341f,0xf3dc8a,0xe58a92,0xd9c8a6,0xf2d24a,0xf0967a,0xc9a4d6,0x3d4a2a].forEach((c,i)=>{const f=6.65+(i%2)*.42,r=-5.6+floor(i/2)*.62;b(f,r,.99,.36,.1,.5,0x9aa3a8);b(f,r,1.03,.3,.07,.44,c)});cyl(6.8,-2.9,.98,.2,.06,0xf0e0bd)
 b(6.85,4.9,1,1,2,1.5,0xe3e7ea);b(6.33,4.52,1.05,.04,1.8,.68,0xd2d8dc);b(6.33,5.28,1.05,.04,1.8,.68,0xd2d8dc);for(const r of [4.8,5])b(6.29,r,1.1,.05,.7,.05,0x6b747a);solid(6.85,4.9,1.1,1.6)
 for(let i=0;i<3;i++)for(let j=0;j<7;j++)b(7.08,2.05+j*.27,1.5+i*.4,.3,.05,.27,TRA),(i+j)%3&&cyl(7.08,2.05+j*.27,1.63+i*.4,.08,.22,[0xc8341f,0xe9dcc4,0x4a6b3a][(i+j)%3])
 for(let k=0;k<4;k++)b(7.05,3.6,.1+k*.09,.5,.08,.5,0xe9e2d2)   // pizzakartonger
 // jukeboxen, tavlor, växter och ljusslingor i taket
 b(-6.95,3.4,.75,.6,1.5,.9,0x8a2a3a);glow(-6.63,3.4,1.1,.03,.5,.7,0xffb03a);glow(-6.63,3.4,.5,.03,.3,.7,0x35d0ff);s(-6.95,3.4,1.5,.6,.5,.9,0xe0b04a);solid(-6.95,3.4,.7,1)
 for(const [f,c,d] of [[-5.6,0x6ba4c4,0x2f6b4a],[-3,0xe0a24a,0x8a3a2a],[-.4,0x9cc3a8,0x3a5a7a]]){b(f,R-.04,1.75,1.3,.85,.05,0xc9a063);b(f,R-.07,1.75,1.16,.72,.04,c);b(f,R-.09,1.55,1.16,.3,.03,d);s(f+.3,R-.09,1.9,.18,.18,.03,0xfff1c6)}
 for(const [f,r] of [[-6.9,-6.4],[-6.9,6.4],[1.9,6.4]]){cyl(f,r,.22,.22,.44,0xb5653a);for(let i=0;i<6;i++)s(f+.16*cos(i),r+.16*sin(i),.7+.16*(i%3),.4,.6,.4,i%2?0x3f6b36:0x567f41)}
 for(let i=0;i<=44;i++){const f=-7+i*.22;for(const k of [-1,1])glow(f,k*3.4,2.62-.16*abs(sin(i*PI/9)),.06,.08,.06,[0xffd27a,0xff9a5a,0xffe9b0][i%3])}
 light(-3.6,0,2.3,0xffd9a0,1.1);light(1.2,0,2.3,0xffd9a0,1);light(4.6,0,2.3,0xfff0d8,1.05)}

// ---------------------------------------------------------------- utomhus på kvällen: glödlampor, sken och fönster som lyser
function sken(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,220,160,.55)');g.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
function byggUte(){
 ute=new T.Group();ute.name='papajun-ljus';const h=.32,l=[],slinga=(a,b,n,d)=>{for(let i=0;i<=n;i++){const k=i/n;l.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k-d*sin(k*PI)])}}
 // [f, r, h] mellan flaggstänger, balkong, segel och tikibar
 for(const f of [-7.6,-4.3,-1,2.3,5.6,8.8])slinga([f,-10.3,3.1],[f<-6?-13.6:f<0?-6.3:f<4?0:8.6,-15.2,3.3],13,.5)
 slinga([-16.4,-9,2.9],[-13.6,-15.32,3.4],14,.4);slinga([-13.6,-15.32,3.4],[-6.3,-15.75,3.4],18,.5);slinga([-6.3,-15.75,3.4],[0,-15.6,3.1],16,.5);slinga([0,-15.6,3.1],[8.6,-14,3],20,.5)
 slinga([-10.9,-10.35,4.55],[8.9,-10.35,4.55],50,0);slinga([-10.95,-10.3,4.55],[-10.95,8,4.55],46,0);slinga([-7.7,-7.3,6.45],[7.7,-7.3,6.45],38,0)
 for(const k of [-1,1])slinga([-7.75,k*7.2,6.4],[-7.75,0,9.55],20,0)
 const v=l.map(([f,r,y])=>{const [x,z]=ut(f,r);return [x,J.y+y,z]}),pos=new Float32Array(v.flat()),far=new Float32Array(v.length*3),C=new T.Color();v.forEach((_,i)=>{C.set([0xffc266,0xffb04a,0xffd98a,0xff9a5a][i%4]);C.toArray(far,i*3)})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(far,3));const tx=sken()
 const O=new T.Object3D(),kul=new T.InstancedMesh(new T.BoxGeometry(.1,.13,.1),new T.MeshBasicMaterial({color:0xffffff}),v.length);v.forEach((p,i)=>{O.position.set(...p);O.updateMatrix();kul.setMatrixAt(i,O.matrix);kul.setColorAt(i,C.fromArray(far,i*3))});ute.add(kul)
 ute.pkt=new T.Points(g,new T.PointsMaterial({size:1.15,map:tx,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));ute.add(ute.pkt);ute.kul=kul
 // fönstren och skenet på terrassen
 ute.fon=new T.MeshBasicMaterial({color:0xffb95e,transparent:true,opacity:0,depthWrite:false});ute.golv=new T.MeshBasicMaterial({color:0xffb45a,map:tx,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})
 const plan=(f,r,y,w,H,a,m)=>{const q=new T.Mesh(new T.PlaneGeometry(w,H),m),[x,z]=ut(f,r);q.position.set(x,J.y+y,z);q.rotation.y=a-J.a;ute.add(q);return q}
 for(let i=0;i<5;i++)plan((i-2)*2.5,-7.2,1.67,1.44,1.68,PI,ute.fon);for(let i=0;i<4;i++)plan((i-1.5)*3,-7.2,4.9,1.44,1.68,PI,ute.fon);for(const r of [-4.84,3.28,5.51])for(const y of [1.73,4.87])plan(-7.82,r,y,1.5,1.5,-PI/2,ute.fon)
 for(const [f,r,d] of [[-12,-11.4,9],[-4.6,-12,10],[2.6,-12,10],[-9.4,1,8]]){const q=plan(f,r,r>0?.2:h+.03,d,d,0,ute.golv);q.rotation.set(-PI/2,0,0)}
 ute.traverse(o=>{o.raycast=()=>{};o.frustumCulled=false});globalThis.KVscene.add(ute)}

// ---------------------------------------------------------------- folket inne
function byggFolk(){
 SITTER.forEach(([i,e],j)=>F.push({typ:'sitt',f:BORD[i][0]+e*.8,r:BORD[i][1],e,still:1,k:{hud:HUD[j*3%5],har:HAR[j*5%6],topp:TROJA[j],byx:[0x2a3142,0x4a5a72,0x24272d][j%3],lang:j%2,s:.96+(j%3)*.03,bad:0}}))
 F.push({typ:'bagare',k:{hud:HUD[1],har:0xf6f6f2,topp:0xf6f6f2,byx:0x2a2d33,lang:0,s:1.03,bad:0}},{typ:'servitor',k:{hud:HUD[3],har:HAR[4],topp:0x23262b,byx:0x23262b,lang:1,s:.97,bad:0,sak:0xf4f1e6}})
 F.forEach((q,i)=>q.nr=i);folk=hop(F,()=>P);for(const q of F)folk.farga(q);globalThis.KVscene.add(folk.mesh);let t=0
 RUTT.T=(RUTT.b=RUTT.map((a,i)=>{const n=RUTT[(i+1)%RUTT.length],l=hypot(n[0]-a[0],n[1]-a[1])/1.25,q=[t,t+a[2],t+a[2]+l,a,n];t+=a[2]+l;return q})).at(-1)[2]}
function rita(q,t){
 const y=J.y+GOLV,V=(df,dr)=>PI/2-atan2(sin(J.a)*df+cos(J.a)*dr,cos(J.a)*df-sin(J.a)*dr)
 if(q.typ==='sitt'){const [x,z]=ut(q.f,q.r),s=sin(t*.6+q.nr*1.7),at=max(0,s)**3,pr=max(0,sin(t*2.3+q.nr))*.3;return folk.kropp(q,x,y-.37,z,V(-q.e,0),.03*s,[[-.75-.9*at,.1,-.9-.7*at],[-.7-pr,.12,-.8]],[[-1.5,.06,1.5],[-1.5,.06,1.5]],.1*sin(t*.4+q.nr)+.12*at)}
 if(q.typ==='bagare'){const k=t%16,vid=k<9,f=vid?5.9:4.75,r=vid?-3.6:-.15,g=min(1,k<9?k/1.6:(k-9)/1.6),a=vid?[4.75,-.15]:[5.9,-3.6],F_=a[0]+(f-a[0])*g,R_=a[1]+(r-a[1])*g,[x,z]=ut(F_,R_);if(g<1)return folk.spring(q,x,y,z,V(f-a[0],r-a[1]),1.4,t);return folk.kropp(q,x,y,z,V(1,0),.12,[[-1.15+.2*sin(t*5),-.05,-.5],[-1.15-.2*sin(t*5),-.05,-.5]],folk.STA,.2)}
 const l=t%RUTT.T,b=RUTT.b.find(b=>l<b[2])||RUTT.b[0],[t0,t1,t2,a,n]=b;if(l<t1){const [x,z]=ut(a[0],a[1]);return folk.kropp(q,x,y,z,V(a[0]>1?1:0,a[0]>1?0:a[1]<0?-1:1),0,[[-.1,.08,-.3],[-1.3,.05,-.9]],folk.STA,.1*sin(t*3),1)}
 const k=(l-t1)/(t2-t1),[x,z]=ut(a[0]+(n[0]-a[0])*k,a[1]+(n[1]-a[1])*k);folk.spring(q,x,y,z,V(n[0]-a[0],n[1]-a[1]),1.25,t)}

const iKok=()=>{if(!J||!P.park||P.doorSeq||P.level>3)return false;const [f,r]=inat(P.x,P.z);return f>1.5&&f<5.5&&abs(r)<4.6}
export const PAPAJUN=globalThis.KVPAPAJUN={
 init(a){A=a;P=a.P;PIZZA.init(a)},
 label:()=>iKok()?'Ta ett pass i köket':'',
 use(l){if(!l||l!==PAPAJUN.label())return false;const nej=A.kan?.();if(nej){A.notify(nej);return true}
  const fore=[P.x,P.z,P.a],[x,z]=ut(4.1,-.6);P.x=x;P.z=z;P.a=J.a+PI;P.vx=P.vz=P.walkV=0;PIZZA.borja(kr=>{[P.x,P.z,P.a]=fore;if(kr>0){A.pengar(kr);A.notify('Passet är slut · du tjänade '+kr+' kr')}});return true},
 inne(x,z){if(!J)return false;const [f,r]=inat(x,z);return abs(f)<7.4&&abs(r)<6.9},
 tick(){
  if(!A||!J||!globalThis.KVscene||A.home())return;const d=hypot(P.x-J.x,P.z-J.z),t=klocka()/1000%1e6
  if(d<230&&!ute)byggUte();if(ute){const n=max(0,min(1,((globalThis.KVT?.night||0)-.2)/.45)),bl=1-.08*max(0,sin(t*2.1));ute.visible=d<420&&n>.01;ute.pkt.material.opacity=.85*n*bl;ute.fon.opacity=.82*n;ute.golv.opacity=.5*n}
  if(d<40&&!folk)byggFolk();if(folk){folk.mesh.visible=d<26;if(folk.mesh.visible){for(const q of F)rita(q,t);folk.mesh.instanceMatrix.needsUpdate=true}}},
 _:{ut,inat}}
