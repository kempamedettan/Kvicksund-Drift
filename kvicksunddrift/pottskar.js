// William 0.270: på udden vid Pottskär är det alltid fest: högtalare, en blå bajamaja, ungdomar som springer runt och dansar, mopeder som stegrar,
// två epatraktorer och några som badar. Allt räknas ur den gemensamma klockan, så att alla ser samma sak utan att något skickas.
import * as T from './three.js'
import {hop,hogtalare,HUD,HAR} from './ladfolk.js'
const {sin,cos,atan2,hypot,PI,min,max,abs,floor}=Math
const C=[-611,-193],BPM=136,SYN=210,ROR=130          // festens mitt, takten, och hur långt bort den syns och rör sig
export const TOA=[-622.5,-184.5,.5],HOGT=[[-611,-202.2,1.57],[-606.6,-202.2,1.57]],EPOR=[[-619,-178.5,.25],[-612.5,-176.8,.1]]
export const POTTKROCK=[[TOA[0],TOA[1],1.2,1.2,TOA[2],2.3],...HOGT.map(([x,z])=>[x,z,1.1,.9,0,1.9]),...EPOR.map(([x,z,a])=>[x,z,4.4,1.8,a,1.4]),[-616.5,-197.5,2.4,.8,.3,.9]]
const klocka=()=>globalThis.KVM?.now?.()??Date.now()
const TROJA=[0xe8327c,0x2aa8ff,0xffd21f,0x35c46a,0xff6a2a,0x8a4cff,0xf4f4f4,0x23262b,0x19c0b8,0xd8261c],BYX=[0x2a3142,0x24272d,0x4a6a9a,0xcdb58a]
const ung=i=>({hud:HUD[(i*3+1)%5],har:HAR[(i*5+2)%6],topp:TROJA[i*7%10],byx:BYX[i*3%4],lang:i%2,s:.9+(i%5)*.022,bad:0,shorts:i%3===0,sak:[0x2a7de1,0xf28c28,0x35a04a][i%3]})
// där de springer: rundor runt festen (kartans punkter) och m/s
const RUNDOR=[[4.1,[[-622,-190],[-617,-202],[-606,-199],[-601,-203.5],[-590,-201],[-598.5,-190],[-607,-181]]],[3.7,[[-614,-187.5],[-601,-187.8],[-594,-198.5],[-606,-196.5]]],[4.4,[[-625,-196],[-619,-204],[-597,-205],[-588,-192],[-598,-178.5],[-616,-182]]]]
const LOP=[[0,5],[1,4],[2,5]],DANS=[[-612,-198.6],[-610,-199.4],[-608.2,-198.2],[-606.4,-199],[-613.6,-196.6],[-609.4,-196.4],[-607,-195.8],[-604.8,-197.2]]
const STAR=[[-617.6,-196.2],[-616.2,-195.6],[-615,-196.4],[-616,-180.6],[-614.6,-180],[-609.5,-179.4],[-621.4,-186.8]]
const BADAR=[[-634,-196],[-632,-203],[-629,-208],[-620,-212],[-616,-213.5]]
const MOPED=[5.6,[[-626,-181],[-624,-200],[-612,-206],[-592,-204.5],[-586,-192.5],[-600,-174.5]]]
const ROP=['Höj! Höj! Höj!','Kolla in mopeden!','Vem har högtalaren?','Bada då!','Vattnet är skönt, jag lovar!','Vem kör hem?','WOOO!','Epan har bäst bas i hela Kvicksund!','Har nån sett min sko?','Bästa stället på hela sommaren!']
let A=null,P=null,G=null,F=[],folk=null,musik=null,mop=[],ropT=0,varv=0
const mun=new T.Object3D()
const mark=(x,z)=>A.hojd(x,z)
// punkt och riktning på en sluten mjuk kurva efter s meter
function rund(K,s){const L=K.L;s=((s%L)+L)%L;const i=floor(s/L*K.n)%K.n,k=s/L*K.n-i,a=K.p[i],b=K.p[(i+1)%K.n];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,atan2(b[1]-a[1],b[0]-a[0])]}
function kurva(p){const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(q[0],0,q[1])),true),n=160,l=c.getSpacedPoints(n).slice(0,n).map(v=>[v.x,v.z]);return {p:l,n,L:c.getLength()}}
const KU=RUNDOR.map(([m,p])=>({...kurva(p),m})),KM={...kurva(MOPED[1]),m:MOPED[0]}

function bygg(){
 const sc=globalThis.KVscene;G=new T.Group();G.name='pottskar';sc.add(G);let i=0
 for(const [r,n] of LOP)for(let k=0;k<n;k++)F.push({typ:'lop',r,o:k/n+.03*(k%2),k:ung(i++)})
 for(const [x,z] of DANS)F.push({typ:'dans',x,z,k:ung(i++)});for(const [x,z] of STAR)F.push({typ:'star',x,z,k:ung(i++)});for(const [x,z] of BADAR)F.push({typ:'bad',x,z,k:ung(i++)})
 F.forEach((q,j)=>q.nr=j);folk=hop(F,()=>P);for(const q of F)folk.farga(q);G.add(folk.mesh)
 // sakerna i en enda mesh
 const l=[],b=(o,f,h,r,w,H,d,c,ry=0)=>{const [x,z,a]=o,s=sin(a),k=cos(a);l.push([x+k*f-s*r,mark(x,z)+h,z+s*f+k*r,w,H,d,c,-a+ry])}
 {const o=TOA,B=0x1e63b8,V=0xe9eef2;b(o,0,.08,0,1.2,.16,1.2,0x2b2f34);b(o,-.02,1.2,0,1.12,2.1,1.12,B);b(o,.57,1.15,0,.03,1.9,.86,0x2f7ad6);b(o,.6,1.2,.32,.04,.16,.08,V);b(o,.59,1.95,0,.02,.22,.5,V);b(o,0,2.3,0,1.26,.12,1.26,V);b(o,0,2.42,0,.8,.14,.9,V);b(o,-.5,2.7,-.45,.08,.8,.08,0x9aa3ab);for(const k of [-1,1])for(const h of [.6,1,1.4,1.8])b(o,0,h,k*.565,.8,.05,.02,0x174f94)}
 for(const o of HOGT){for(let j=0;j<2;j++){b(o,0,.48+j*.94,0,.8,.9,1,0x16181c);b(o,-.41,.38+j*.94,0,.04,.48,.6,0x3a3f47);b(o,-.41,.78+j*.94,0,.04,.18,.34,0x4b525c)}}
 {const o=[-616.5,-197.5,.3];b(o,0,.76,0,2.4,.07,.8,0xb88c64);for(const e of [-1,1])for(const r of [-.3,.3])b(o,e*1.05,.38,r,.07,.76,.07,0x7a5a3c);for(let j=0;j<11;j++)b(o,-1+j*.2,.87,(j%3-1)*.2,.07,.14,.07,[0x2a7de1,0xf28c28,0x35a04a,0xd8261c][j%4]);b(o,1.8,.2,0,.7,.4,.5,0xd8261c);b(o,1.8,.42,0,.72,.06,.52,0xf4f4f4)}
 for(const [x,z,c] of [[-603.5,-193,0xffd21f],[-619.5,-190.5,0x2aa8ff],[-609,-184.6,0xe8327c]])b([x,z,x],0,.04,0,1.7,.03,.9,c)   // filtar
 // stolpar med ljusslingor runt dansgolvet
 const ST=[[-616.8,-203],[-601.6,-203],[-601.6,-193.6],[-616.8,-193.6]],topp=ST.map(([x,z])=>{const y=mark(x,z);l.push([x,y+1.5,z,.09,3,.09,0x56493c,0]);return [x,y+2.95,z]}),ljus=[]
 for(const [i,j] of [[0,1],[1,2],[2,3],[3,0],[0,2],[1,3]]){const a=topp[i],c=topp[j],N=floor(hypot(c[0]-a[0],c[2]-a[2])/.8);for(let q=1;q<N;q++){const k=q/N;ljus.push([a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k-.5*sin(k*PI),a[2]+(c[2]-a[2])*k,q])}}
 const kub=new T.BoxGeometry(1,1,1),O=new T.Object3D(),K=new T.Color(),m=new T.InstancedMesh(kub,new T.MeshLambertMaterial({color:0xffffff}),l.length);l.forEach(([x,y,z,w,h,d,c,r],i)=>{O.position.set(x,y,z);O.rotation.set(0,r,0);O.scale.set(w,h,d);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,K.set(c))})
 m.castShadow=m.receiveShadow=true;const s=new T.InstancedMesh(kub,new T.MeshBasicMaterial({color:0xffffff}),ljus.length);O.rotation.set(0,0,0);ljus.forEach(([x,y,z,q],i)=>{O.position.set(x,y,z);O.scale.setScalar(.1);O.updateMatrix();s.setMatrixAt(i,O.matrix);s.setColorAt(i,K.set(TROJA[q%6]))})
 for(const q of [m,s]){q.frustumCulled=false;q.raycast=()=>{};G.add(q)}
 // epatraktorerna: en pickup med röd triangel bak och högtalare på flaket. Mopederna är trafikens
 const lana=(kind,i)=>{const r=globalThis.KVvrakModell?.(kind,i);if(!r?.m)return null;r.m.removeFromParent();r.m.traverse(o=>{o.raycast=()=>{}});G.add(r.m);return r.m}
 EPOR.forEach(([x,z,a],i)=>{const e=lana('pickup',i*3+1);if(!e)return;e.position.set(x,mark(x,z)+.1,z);e.rotation.set(0,-a-PI/2,0)
  const q=(w,h,d,c,X,Y,Z)=>{const p=new T.Mesh(kub,new T.MeshLambertMaterial({color:c}));p.scale.set(w,h,d);p.position.set(X,Y,Z);p.raycast=()=>{};e.add(p)};q(1.1,.7,.55,0x16181c,0,1.15,1.35);for(const k of [-.28,.28])q(.38,.38,.03,0x4b525c,k,1.15,1.64)
  const t=new T.Mesh(new T.CircleGeometry(.24,3),new T.MeshBasicMaterial({color:0xff4a1f,side:T.DoubleSide}));t.rotation.z=PI/2;t.position.set(0,.85,2.62);t.raycast=()=>{};e.add(t)})
 for(let i=0;i<3;i++){const m=lana('moped',i*2+1);if(m)mop.push(m)}
 G.add(mun);mun.position.set(C[0],mark(...C)+.2,C[1])
}
function rita(q,t){
 const b=t*BPM/60
 if(q.typ==='lop'){const K=KU[q.r],[x,z,a]=rund(K,t*K.m+q.o*K.L);return folk.spring(q,x,mark(x,z),z,PI/2-a,K.m,t)}
 if(q.typ==='dans')return folk.dans(q,q.x,mark(q.x,q.z),q.z,atan2(-608.8-q.x,-202-q.z)+(q.nr%3-1)*.6,b)
 if(q.typ==='bad'){const x=q.x+.6*sin(t*.3+q.nr),z=q.z+.5*cos(t*.27+q.nr*2),y=A.yta(x,z)-1.12+.05*sin(t*2+q.nr),hej=(t+q.nr*5)%14<2.2;return folk.kropp(q,x,y,z,atan2(C[0]-x,C[1]-z)+.5*sin(t*.2+q.nr),0,hej?[[-2.8,.4+.2*sin(t*9),-.2],[-2.8,.4-.2*sin(t*9),-.2]]:[[-1.3+.3*sin(t*3),.5,-.3],[-1.3-.3*sin(t*3),.5,-.3]],[[-.3*sin(t*4),.1,.4],[.3*sin(t*4),.1,.4]])}
 const p=max(0,sin(t*.7+q.nr*2)),o=STAR[(STAR.findIndex(s=>s[0]===q.x)+1)%STAR.length];folk.kropp(q,q.x,mark(q.x,q.z),q.z,atan2(o[0]-q.x,o[1]-q.z),0,[[-.15+.35*max(0,sin(t*1.3+q.nr)),.1,-.4],[-.7-.7*p*p,.05,-1.1-.8*p*p]],folk.STA,.05*sin(t*1.1+q.nr),1,.02*sin(t*.8+q.nr))}
function tick(){
 if(!A||!globalThis.KVscene)return
 const d=hypot(P.x-C[0],P.z-C[1]),hem=A.home(),ms=klocka(),t=ms/1000%1e6
 musik(ms,hem?1e9:hypot(P.x+608.8,P.z+202))
 if(!G){if(d>SYN+60||!globalThis.KVvrakModell)return;bygg()}
 G.visible=d<SYN&&!hem;if(!G.visible||d>ROR||d>60&&++varv%3)return
 for(const q of F)rita(q,t);folk.mesh.instanceMatrix.needsUpdate=true
 mop.forEach((m,i)=>{const [x,z,a]=rund(KM,t*KM.m+i*KM.L/3),y=mark(x,z),u=mark(x+cos(a),z+sin(a))-mark(x-cos(a),z-sin(a)),q=(t+i*2.9)%7,w=q<3.6?.75*sin(PI*min(1,q/.5)/2)*min(1,(3.6-q)/.5)*(1+.1*sin(q*9)):0
  m.position.set(x,y+.1+sin(w)*.6,z);m.rotation.set(atan2(u,2)+w,-a-PI/2,0,'YXZ')})
 if(d<26&&performance.now()>ropT){ropT=performance.now()+6500;const s=STAR[floor(t/6.5)%STAR.length];mun.position.set(s[0],mark(...s),s[1]);globalThis.KVspeak?.({g:mun,prat:1.95},ROP[floor(t/6.5)%ROP.length],3400)}}
export const POTTSKAR={init(a){A=a;P=a.P;musik=hogtalare(a,{bpm:BPM,bas:[45,45,45,48,41,41,43,43],mel:[69,0,72,0,76,74,72,0,69,0,72,76,79,0,76,0],hor:140,vol:.32})},tick}
