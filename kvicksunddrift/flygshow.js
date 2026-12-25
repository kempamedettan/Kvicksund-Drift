// Kevin 0.215: flyguppvisningen över Kvicksundsbron, varannan fredag klockan 12 (dagen och tiden räknas i kalender.js).
// Sju plan kommer in från väster i julgransformation, visar upp sig i fem minuter och flyger ut österut.
// Allt är en färdig bana: var varje plan är beror bara på hur många sekunder uppvisningen har hållit på. Rummets klocka styr,
// så alla ser planen på samma ställe utan att något skickas, även den som kommer in mitt i.
import * as T from './three.js'
import {visning,SHOWTID} from './kalender.js'
import {jetljud} from './stridsplan.js'
const {PI,sin,cos,min,max,hypot,floor}=Math,N=7
const MITT=[-52,-365],SKALA=1.5,HOJD=125   // brons mitt, planens storlek och höjden över sjön när de passerar bron
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mjuk=k=>(k=min(1,max(0,k)),k*k*(3-2*k))

// ---------------------------------------------------------------- banan. o = österut, n = norrut, h = höjd. Varje manöver börjar och slutar mitt över bron på väg österut
const punkter=[],akt={}
let langd=0
const till=(o,n,h)=>{const p=punkter.at(-1);if(p){const d=hypot(o-p[0],n-p[1],h-p[2]);if(d<.01)return;langd+=d;punkter.push([o,n,h,langd])}else punkter.push([o,n,h,0])}
const rak=(o,n,h)=>{const [a,b,c]=punkter.at(-1),k=Math.ceil(hypot(o-a,n-b,h-c)/8);for(let i=1;i<=k;i++)till(a+(o-a)*i/k,b+(n-b)*i/k,c+(h-c)*mjuk(i/k))}
const bage=(co,cn,r,fran,vinkel,lyft=0)=>{const h=punkter.at(-1)[2],k=Math.ceil(r*Math.abs(vinkel)/8);for(let i=1;i<=k;i++){const a=fran+vinkel*i/k;till(co+cos(a)*r,cn+sin(a)*r,h+lyft*(1-cos(2*PI*i/k))/2)}}
const looping=(r,rakt=0)=>{const H=HOJD,b=(co,ch,fran)=>{const k=Math.ceil(r*PI/2/8);for(let i=1;i<=k;i++){const a=fran+PI/2*i/k;till(co+cos(a)*r,0,ch+sin(a)*r)}}
 b(0,H+r,-PI/2);rak2(r,H+r+rakt);b(0,H+r+rakt,0);b(0,H+r+rakt,PI/2);rak2(-r,H+r);b(0,H+r,PI)}
const rak2=(o,h)=>{const [a,,c]=punkter.at(-1),k=Math.ceil(hypot(o-a,h-c)/8);for(let i=1;i<=k;i++)till(a+(o-a)*i/k,0,c+(h-c)*i/k)}
const varv=(l,b)=>{rak(l,0,HOJD);bage(l,b,b,-PI/2,PI);rak(-l,2*b,HOJD);bage(-l,b,b,PI/2,PI);rak(0,0,HOJD)}
const atta=(r,lyft)=>{bage(0,r,r,-PI/2,2*PI,lyft);bage(0,-r,r,PI/2,-2*PI,lyft)}
const del=(namn,f)=>{const a=langd;f();akt[namn]=[a,langd]}
till(-1500,0,210)
del('in',()=>rak(0,0,HOJD))
del('atta',()=>atta(290,40))
del('linje',()=>varv(330,240))
del('blomma',()=>looping(125,150))
del('loop',()=>{looping(120);looping(120)})
del('mote',()=>{rak(250,0,HOJD);bage(250,250,250,-PI/2,PI*1.5);rak(0,-250,HOJD);bage(-250,-250,250,0,-PI*1.5);rak(0,0,HOJD)})
del('skruv',()=>varv(420,230))
del('vag',()=>atta(260,60))
del('gran',()=>looping(135))
del('atta2',()=>atta(300,30))
del('ut',()=>rak(1500,0,230))
const FART=langd/SHOWTID,tid=Object.fromEntries(Object.entries(akt).map(([k,v])=>[k,v.map(l=>l/FART)]))
// tabell med läge och "uppåt" var tiondels sekund, utjämnad så att svängarna börjar och slutar mjukt
const STEG=.1,M=Math.round(SHOWTID/STEG),lage=new Float32Array((M+1)*3),upp=new Float32Array((M+1)*3)
{const ra=[];let j=1;for(let i=0;i<=M;i++){const l=min(langd,i*STEG*FART);while(j<punkter.length-1&&punkter[j][3]<l)j++
  const a=punkter[j-1],b=punkter[j],k=(l-a[3])/(b[3]-a[3]);ra.push([0,1,2].map(q=>a[q]+(b[q]-a[q])*k))}
 const slata=(l,s)=>l.map((p,i)=>{let w=0,o=[0,0,0];for(let d=-3*s;d<=3*s;d++){const q=l[i+d];if(!q||!l[i-d])continue;const g=Math.exp(-d*d/(2*s*s));w+=g;for(let c=0;c<3;c++)o[c]+=q[c]*g}return o.map(v=>v/w)})
 const p=slata(ra,6),u=[]
 for(let i=0;i<=M;i++){const a=p[max(0,i-1)],b=p[min(M,i+1)],c=p[i],acc=i&&i<M?[0,1,2].map(q=>(a[q]+b[q]-2*c[q])/(STEG*STEG)):[0,0,0];u.push([acc[0],acc[1],acc[2]+9.81])}   // planen lutar sig så att kraften alltid går nedåt i stolen
 const v=slata(u,5);for(let i=0;i<=M;i++){lage.set([MITT[0]+p[i][0],p[i][2],MITT[1]-p[i][1]],i*3);const l=hypot(...v[i])||1;upp.set([v[i][0]/l,v[i][2]/l,-v[i][1]/l],i*3)}}
const las=(t,b,ut)=>{const f=min(M-1e-4,max(0,t/STEG)),i=floor(f),k=f-i,k2=k*k,k3=k2*k,w=[-.5*k3+k2-.5*k,1.5*k3-2.5*k2+1,-1.5*k3+2*k2+.5*k,.5*k3-.5*k2];ut.set(0,0,0)
 for(let j=0;j<4;j++){const q=min(M,max(0,i-1+j))*3;ut.x+=b[q]*w[j];ut.y+=b[q+1]*w[j];ut.z+=b[q+2]*w[j]}return ut}

// ---------------------------------------------------------------- formationerna: [höger, bakåt, uppåt] i meter för plan 0–6
const GRAN=[[0,0,0],[-13,19,0],[13,19,0],[-26,38,0],[26,38,0],[0,38,0],[0,66,0]],LINJE=[[0,0,0],[-19,0,0],[19,0,0],[-38,0,0],[38,0,0],[57,0,0],[-57,0,0]]
const RAD=[0,1,2,3,4,5,6].map(i=>[0,i*30,0]),PIL=[[0,0,0],[-16,14,0],[16,14,0],[-32,28,0],[32,28,0],[48,42,0],[-48,42,0]]
const VINK=[0,PI*5/6,PI/6,PI*7/6,-PI/6,-PI/2,PI/2],ring=(r,v=0)=>VINK.map((a,i)=>i?[cos(a+v)*r,0,sin(a+v)*r]:[0,0,0])
const VANSTER=[1,1,0,1,0,1,0]   // planen som svänger åt vänster när gruppen delar sig
const MOTE=[[0,0,24],[-16,16,24],[0,0,-24],[-32,32,24],[16,16,-24],[16,16,24],[-16,16,-24]]
// [när den börjar gälla, formationen (eller en funktion av tiden), hur lång tid bytet tar]
const PLANER=[[0,GRAN,1],[tid.linje[0]+1,LINJE,7],[tid.linje[1]-9,PIL,4],
 [tid.blomma[0]-3.5,t=>{const k=19+34*sin(PI*min(1,max(0,(t-tid.blomma[0])/(tid.blomma[1]-tid.blomma[0]))));return LINJE.map(([r])=>[r/19*k,0,0])},1.5],
 [tid.blomma[1]-1,RAD,4],[tid.loop[1]-1,MOTE,3],[tid.mote[1]-1.5,t=>ring(24,(t-tid.skruv[0])*.9),5],
 [tid.vag[0]-2,t=>PIL.map(([r,b],i)=>[r,b,sin(t*1.15-hypot(r,b)*.055)*11]),5],[tid.vag[1]-4,GRAN,4]]
const BUKT=PLANER.map((p,j)=>j===6?[8,-9,-11,-16,16,44,-27]:j===7?[-10,14,35,-25,-3,-2,29]:[0,10,-10,20,-20,32,-32])   // uträknat så att det alltid är luft mellan planen
const forma=(t,i,ut)=>{let j=PLANER.length-1;while(PLANER[j][0]>t&&j)j--
 const f=k=>{const q=PLANER[k][1];return typeof q==='function'?q(t)[i]:q[i]},b=f(j),k=j?mjuk((t-PLANER[j][0])/PLANER[j][2]):1
 if(k>=1){ut[0]=b[0];ut[1]=b[1];ut[2]=b[2]}else{const a=f(j-1);for(let c=0;c<3;c++)ut[c]=a[c]+(b[c]-a[c])*k;ut[2]+=BUKT[j][i]*sin(PI*k)}return ut}   // olika höjd medan de byter plats
const delad=(t,i)=>!VANSTER[i]&&t>tid.mote[0]+.8&&t<tid.mote[1]-1
const F=[0,0,0],a1=V(),a2=V(),u1=V(),h1=V()
// var plan i är efter t sekunder
function plats(t,i,ut,uppat){
 forma(t,i,F);const tb=t-F[1]/FART,s=delad(t,i)?-1:1
 las(tb,lage,ut);{const q=min(SHOWTID-.2,max(.2,tb));las(q+.1,lage,a2);las(q-.1,lage,a1)}a2.sub(a1).normalize();las(tb,upp,u1)
 if(tb<0)ut.x+=tb*FART
 if(s<0){ut.z=2*MITT[1]-ut.z;a2.z*=-1;u1.z*=-1}
 u1.addScaledVector(a2,-u1.dot(a2)).normalize();h1.crossVectors(a2,u1)
 ut.addScaledVector(h1,F[0]);if(t>tid.mote[0]&&t<tid.mote[1])ut.y+=F[2];else ut.addScaledVector(u1,F[2])   // när grupperna möts är höjdskillnaden alltid rakt upp
 if(uppat)uppat.copy(u1);return ut}
// en roll var, i tur och ordning
const ROLLAR=[tid.atta[1]-6,tid.vag[0]+6,tid.atta2[0]+9],roll=(t,i)=>{let r=0;for(const s of ROLLAR)r+=2*PI*mjuk((t-s-i*.35)/1.7);return r}
// röken: 0 = ingen, annars färgen. Blått och gult som flaggan
const ROK=[[tid.in[0]+6,tid.atta[1],'vit'],[tid.linje[0]+8,tid.linje[1]-9,'flagga'],[tid.blomma[0]+1.5,tid.blomma[1],'flagga'],[tid.loop[0]+2,tid.loop[1],'vit'],[tid.mote[0]+3,tid.mote[1]-2,'sida'],[tid.skruv[0]+3,tid.skruv[1],'flagga'],[tid.vag[0]+2,tid.vag[1]-3,'vit'],[tid.gran[0],tid.ut[0]+7,'flagga']]
const VIT=[.95,.96,.98],BLA=[.05,.30,.72],GUL=[1,.80,.05],rok=(t,i)=>{for(const [a,b,c] of ROK)if(t>=a&&t<b)return c==='vit'?VIT:c==='sida'?(VANSTER[i]?BLA:GUL):i===0||i>=5?GUL:BLA;return null}
export const FLYG={plats,FART,tid,N,PLANER,BUKT}

// ---------------------------------------------------------------- ritningen
const SPAR=46,TAKT=.2   // rökens längd (delar) och sekunder per del
let G=null,sagt=[0,0],ljud=null,ut=null
function bygg(scene){
 const kopia=globalThis.KVJET.kopia(),grupper=new Map(),plan=[]
 for(const k of ['stall_v','stall_h','stall_fram'])kopia.getObjectByName(k)?.removeFromParent()
 kopia.updateMatrixWorld(true)
 kopia.traverse(o=>{if(!o.isMesh)return;let l=grupper.get(o.material);if(!l)grupper.set(o.material,l=[]);l.push(o)})
 for(const [m,l] of grupper){
  const n=l.reduce((s,o)=>s+o.geometry.attributes.position.count,0),g=new T.BufferGeometry(),mat=m.clone();mat.fog=false
  for(const k of ['position','normal','color']){const a=new Float32Array(n*3);let q=0;for(const o of l){const b=o.geometry.attributes[k].clone();if(k==='position')b.applyMatrix4(o.matrixWorld);a.set(b.array,q);q+=b.array.length}g.setAttribute(k,new T.BufferAttribute(a,3))}
  plan.push(new T.InstancedMesh(g,mat,N))}
 // elden ur motorn
 {const g=new T.ConeGeometry(.36,4.2,12,1,true);g.rotateX(PI/2);g.translate(0,2.05,8.2);plan.push(new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}),N))}
 const g=new T.BufferGeometry(),n=N*(SPAR+1)*2,ix=[];for(const [k,s] of [['position',3],['color',4]]){const a=new T.BufferAttribute(new Float32Array(n*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a)}
 for(let i=0;i<N;i++)for(let j=0;j<SPAR;j++){const a=(i*(SPAR+1)+j)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix)
 const spar=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));spar.renderOrder=2
 G={scene,plan,spar,minne:Array.from({length:N},()=>Array.from({length:SPAR+2},()=>({k:-1,p:V(),f:null})))}
 for(const o of [...plan,spar]){o.frustumCulled=false;o.userData.ingenSno=true;scene.add(o)}
}
function riv(){for(const o of [...G.plan,G.spar]){G.scene.remove(o);o.geometry.dispose();o.material.dispose();o.dispose?.()}G=null}
const P1=V(),P2=V(),P3=V(),U=V(),X=V(),Y=V(),Z=V(),mt=new T.Matrix4(),sk=V(SKALA,SKALA,SKALA),mitten=[V(),V()],fart1=V()
function rita(t,cam){
 const natt=globalThis.KVT?.night||0,ljus=1-.72*natt,pos=G.spar.geometry.attributes.position,fg=G.spar.geometry.attributes.color
 for(let i=0;i<N;i++){
  plats(t+.1,i,P2);plats(t-.1,i,P3);plats(t,i,P1,U);Z.copy(P3).sub(P2).normalize()   // nosen pekar mot -z
  U.addScaledVector(Z,-U.dot(Z)).normalize();X.crossVectors(U,Z);const r=roll(t,i);if(r%(2*PI)){Y.copy(U).multiplyScalar(cos(r)).addScaledVector(X,-sin(r));U.copy(Y);X.crossVectors(U,Z)}
  mt.makeBasis(X,U,Z).scale(sk);mt.setPosition(P1.x-U.x*2*SKALA,P1.y-U.y*2*SKALA,P1.z-U.z*2*SKALA);for(const o of G.plan)o.setMatrixAt(i,mt)   // modellens mitt ligger 2 m över hjulen
  if(i===0||i===2)mitten[i?1:0].copy(P1)
  // röken: varje del ligger kvar där planet var när den kom ut
  const m=G.minne[i],k0=floor(t/TAKT);Y.copy(P1).addScaledVector(Z,8*SKALA)
  let fx=Y.x,fy=Y.y,fz=Y.z
  for(let j=0;j<=SPAR;j++){let p=Y,f,alder=0
   if(j){const k=k0-j+1,e=m[((k%(SPAR+2))+SPAR+2)%(SPAR+2)];if(e.k!==k){e.k=k;plats(k*TAKT,i,e.p);e.f=k>0?rok(k*TAKT,i):null}p=e.p;f=e.f;alder=t-k*TAKT}else f=rok(t,i)
   let dx=fx-p.x,dy=fy-p.y,dz=fz-p.z;if(j<2){dx=-Z.x;dy=-Z.y;dz=-Z.z}
   // bandet vänds mot kameran
   const cx=cam.position.x-p.x,cy=cam.position.y-p.y,cz=cam.position.z-p.z;let nx=dy*cz-dz*cy,ny=dz*cx-dx*cz,nz=dx*cy-dy*cx;const l=hypot(nx,ny,nz)||1,b=(.5+alder*.75)/l;nx*=b;ny*=b;nz*=b
   const q=(i*(SPAR+1)+j)*2,al=f?(j?.8:.0)*(1-alder/(SPAR*TAKT))*min(1,alder*3+.2):0,c=f||VIT
   pos.setXYZ(q,p.x+nx,p.y+ny,p.z+nz);pos.setXYZ(q+1,p.x-nx,p.y-ny,p.z-nz)
   for(const w of [q,q+1])fg.setXYZW(w,c[0]*ljus,c[1]*ljus,c[2]*ljus,al)
   if(j){fx=p.x;fy=p.y;fz=p.z}}
 }
 for(const o of G.plan)o.instanceMatrix.needsUpdate=true;pos.needsUpdate=fg.needsUpdate=true
}
// två motorljud: ett för varje grupp, så att det hörs att de möts
function lat(t,cam,tyst){
 const S=globalThis.sound,ac=S?.ac;if(!ac||!S.out)return
 if(!ljud){ut=ac.createGain();ut.gain.value=1.5;ut.connect(S.out);ljud=[jetljud(ac,ut),jetljud(ac,ut)]}
 ljud.forEach((l,i)=>{const p=mitten[i];plats(t-.1,i?2:0,fart1);fart1.sub(p).normalize();X.copy(cam.position).sub(p);const d=X.length()
  l.satt({varv:.86,gas:.8,eb:.25,fart:FART*2,d,bak:.5+.5*X.dot(fart1)/max(1,d),inne:false,egen:false,pa:!tyst&&(!i||delad(t,2))})})
}
const slut=()=>{if(G)riv();if(ljud){ut.disconnect();ljud=ut=null}}
export function flygshow(scene,cam,menu){
 const v=visning();if(!v||v.t<-75||v.t>=SHOWTID){slut();return}
 if(sagt[0]!==v.dygn&&v.t<0){sagt[0]=v.dygn;if(!menu)globalThis.KVP?.note('KALENDER · nu','Flyguppvisning klockan 12 över Kvicksundsbron. Titta upp!','kal')}
 if(v.t<0)return
 if(sagt[1]!==v.dygn&&v.t<20){sagt[1]=v.dygn;if(!menu)globalThis.KVnote?.('Flyguppvisningen börjar över Kvicksundsbron')}
 if(!G)bygg(scene)
 rita(v.t,cam);lat(v.t,cam,menu||globalThis.playing===false)
}
