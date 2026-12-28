// William 0.235: bensinmacken. Kör man in i pumparna hårt börjar det brinna, och efter några sekunder går hela macken i luften:
// marken under den blir en krater, delarna flyger och Bilsalongens rutor går sönder. Efter en dryg minut tonar allt in igen.
// Alla i rummet ser samma sak: den som körde på skickar klockslaget ('mack'), och varje spelare räknar ut resten själv.
import * as T from './three.js'
import {heightAt} from './terrain.js'
import {BILHALL} from './bilhall.js'
const {cos,sin,hypot,random,min,max,abs,PI,floor}=Math
// ---- siffrorna
const X=-225.9,Z=-1370.68,V=-.1364          // mitten och vinkeln, samma som i world.js
const FART=11                               // så hårt (m/s) måste man köra in i pumparna
const BRINN=4.5,BORTA=64,TONA=4             // sekunder: elden före smällen, när macken börjar komma tillbaka, hur länge den tonar in
const RADIE=30,DOD=10                       // så långt når tryckvågen, och så nära dör man
const C=cos(V),S=sin(V),ut=(f,r)=>[X+C*f-S*r,Z+S*f+C*r],inn=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
let A=null,t0=0,smallt=false,lyss=false,dolt=null,kopia=null,krater=null,delar=[],glas=[],rokT=0,eldT=0
const nu=()=>globalThis.KVM?.now?.()??Date.now(),fx=()=>globalThis.KVRPG?.fx
// krockytorna: de två pumpöarna med pelare och skyltstolpen (anropas från platser.js)
export function golv(D){for(const [f,r,w,d] of [[-3.6,0,1.5,3.4],[3.6,0,1.5,3.4],[-8,-4,2.1,.5]])D.fixtures.push([...ut(f,r),w,d,V,5])}

// ---------------------------------------------------------------- hitta det som ska försvinna, en gång
function samla(){
 const G=heightAt(A.D,X,Z),mack={inst:[],tri:[],skylt:[]},rutor=[],m=new T.Matrix4(),p=new T.Vector3(),c=new T.Color()
 globalThis.KVscene.traverse(o=>{
  if(o.isInstancedMesh){if(o.userData.ingenSno)return
   const a=o.instanceMatrix.array,glasig=o.material.transparent
   for(let i=0;i<o.count;i++){const x=a[i*16+12],z=a[i*16+14]
    if(abs(x-X)<12&&abs(z-Z)<12){const [f,r]=inn(x,z);if(abs(f)<10.5&&abs(r)<7&&a[i*16+13]<G+9)mack.inst.push({o,i,m:new T.Matrix4().fromArray(a,i*16),f:o.instanceColor?o.getColorAt(i,c)||c.getHex():o.material.color.getHex()})}
    if(glasig&&BILHALL.hus&&abs(x-BILHALL.hus[0])<40&&abs(z-BILHALL.hus[1])<40){const [f,r]=BILHALL.lada(x,z);if(abs(f)<32&&abs(r)<11)rutor.push({o,i,m:new T.Matrix4().fromArray(a,i*16)})}}}
  else if(o.isMesh&&o.parent===globalThis.KVscene){
   if(o.geometry.type==='PlaneGeometry'){const [f,r]=inn(o.position.x,o.position.z);if(abs(f)<10.5&&abs(r)<7)mack.skylt.push(o);return}
   const q=o.geometry.attributes.position;if(!q||o.geometry.index||q.count<20000||!o.geometry.attributes.color)return
   for(let i=0;i<q.count;i+=3){if(abs(q.getX(i)-X)>12||abs(q.getZ(i)-Z)>12)continue
    let ja=true,topp=-1e9;for(let k=0;k<3;k++){const [f,r]=inn(q.getX(i+k),q.getZ(i+k));if(abs(f)>10.5||abs(r)>7)ja=false;topp=max(topp,q.getY(i+k))}
    if(ja&&topp>G+.35)mack.tri.push({o,i,v:Array.from(q.array.slice(i*3,i*3+9)),f:Array.from(o.geometry.attributes.color.array.slice(i*3,i*3+9))})}}})
 return {mack,rutor,G}
}
const NOLL=new T.Matrix4().makeScale(0,0,0)
function visa(l,pa){const ror=new Set();for(const e of l){e.o.setMatrixAt(e.i,pa?e.m:NOLL);ror.add(e.o)}for(const o of ror)o.instanceMatrix.needsUpdate=true}
function visaTri(l,pa){const ror=new Set();for(const e of l){const a=e.o.geometry.attributes.position;for(let k=0;k<9;k++)a.array[e.i*3+k]=pa?e.v[k]:e.v[k%3];ror.add(a)}for(const a of ror)a.needsUpdate=true}
function gom(){dolt||=samla();visa(dolt.mack.inst,false);visa(dolt.rutor,false);visaTri(dolt.mack.tri,false)}
function fram(){visa(dolt.mack.inst,true);visa(dolt.rutor,true);visaTri(dolt.mack.tri,true);for(const s of dolt.mack.skylt)s.visible=true}

// en genomskinlig kopia som tonar in innan den riktiga kommer tillbaka
function byggKopia(){
 const pos=[],nor=[],col=[],c=new T.Color()
 const lagg=(g,f)=>{const q=g.index?g.toNonIndexed():g;pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);c.setHex(f);for(let i=0;i<q.attributes.position.count;i++)col.push(c.r,c.g,c.b)}
 for(const e of dolt.mack.inst)lagg(e.o.geometry.clone().applyMatrix4(e.m),e.f)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 kopia=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:0}));kopia.userData.ingenSno=true;globalThis.KVscene.add(kopia)
}
// ---------------------------------------------------------------- kratern: svart i mitten, en vall av jord och uppbruten asfalt
function byggKrater(){
 const pos=[],col=[],c=new T.Color(),N=22,RING=[[0,.07,0x060505],[3.4,.1,0x0d0a08],[5.1,.85,0x3a2a1c],[6,.6,0x4a3826],[8.2,.03,0x2a2623]]
 const sl=[];for(let k=0;k<RING.length;k++)sl.push(Array.from({length:N},()=>[.86+random()*.3,.75+random()*.5]))
 const P=(k,i)=>{const [r,h,f]=RING[k],q=sl[k][i%N],a=i%N/N*2*PI,x=X+cos(a)*r*q[0],z=Z+sin(a)*r*q[0];return [[x,heightAt(A.D,x,z)+h*(k===2||k===3?q[1]:1),z],f]}
 const t=(...l)=>{for(const [p,f] of l){pos.push(...p);c.setHex(f);col.push(c.r,c.g,c.b)}}
 for(let k=1;k<RING.length;k++)for(let i=0;i<N;i++){const a=P(k-1,i),b=P(k-1,i+1),d=P(k,i),e=P(k,i+1);t(a,b,d);t(b,e,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 krater=new T.Group();krater.userData.ingenSno=true;krater.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,transparent:true})))
 const lada=new T.BoxGeometry(1,1,1),mat=[0x35373a,0x2a2c2e,0x5a4632].map(color=>new T.MeshLambertMaterial({color,transparent:true}))
 for(let i=0;i<30;i++){const a=random()*2*PI,r=4.6+random()*4.4,x=X+cos(a)*r,z=Z+sin(a)*r,m=new T.Mesh(lada,mat[i%3]);m.scale.set(.6+random()*1.3,.14+random()*.12,.5+random()*1.1);m.position.set(x,heightAt(A.D,x,z)+(r<6.4?.75:.12)+random()*.1,z);m.rotation.set((random()-.5)*(r<6.4?1.6:.4),random()*3,(random()-.5)*(r<6.4?1.6:.4));krater.add(m)}
 for(const k of [-1,1]){const [x,z]=ut(k*3.6,0),m=new T.Mesh(lada,mat[1]);m.scale.set(.5,1.5,.6);m.position.set(x,heightAt(A.D,x,z)+.7,z);m.rotation.set(.2*k,V,.35*k);krater.add(m)}
 globalThis.KVscene.add(krater)
}
// ---------------------------------------------------------------- smällen
function sprang(){
 smallt=true;gom();byggKrater()
 const G=dolt.G,F=fx();if(F){F.small(X,G+1.5,Z,3);F.small(...(([x,z])=>[x,G+3,z])(ut(-3.6,0)),2.2);F.small(...(([x,z])=>[x,G+3,z])(ut(3.6,0)),2.2)
  for(let i=0;i<50;i++){const a=random()*2*PI,v=6+random()*16;F.puff(X+cos(a)*2,G+1,Z+sin(a)*2,1+random()*1.6,1.2+random()*1.6,i%2?.12:0,{eld:i%2?0:1,vx:cos(a)*v,vz:sin(a)*v,vy:7+random()*20,broms:1.5,vax:1.8})}}
 // delarna som flyger
 const lada=new T.BoxGeometry(1,1,1),q=new T.Vector3(),r=new T.Quaternion(),s=new T.Vector3()
 for(const e of dolt.mack.inst.filter((_,i)=>i%2===0).slice(0,55)){e.m.decompose(q,r,s);const m=new T.Mesh(lada,new T.MeshLambertMaterial({color:e.f}));m.position.copy(q);m.quaternion.copy(r);m.scale.set(min(abs(s.x),4),min(abs(s.y),4),min(abs(s.z),4));m.userData.ingenSno=true
  const a=Math.atan2(q.z-Z,q.x-X)+(random()-.5)*1.4,v=4+random()*17;globalThis.KVscene.add(m);delar.push({m,vx:cos(a)*v,vz:sin(a)*v,vy:9+random()*19,wx:(random()-.5)*9,wz:(random()-.5)*9,t:0,h:min(m.scale.x,m.scale.y,m.scale.z)/2})}
 // Bilsalongens rutor: skärvor som ramlar ner och blir liggande
 const gm=new T.MeshLambertMaterial({color:0xbfe2ee,transparent:true,opacity:.6,side:T.DoubleSide}),gg=new T.PlaneGeometry(1,1)
 for(const e of dolt.rutor)for(let k=0;k<5;k++){e.m.decompose(q,r,s);const u=(random()-.5)*.9,m=new T.Mesh(gg,gm);q.set(u*s.x,(random()-.5)*s.y*.9,u*s.z).applyQuaternion(r);m.position.setFromMatrixPosition(e.m).add(q);m.scale.set(.2+random()*.5,.2+random()*.5,1);m.rotation.set(random()*3,random()*3,random()*3);m.userData.ingenSno=true
  const dx=m.position.x-X,dz=m.position.z-Z,l=hypot(dx,dz)||1;globalThis.KVscene.add(m);glas.push({m,vx:dx/l*(1+random()*4),vz:dz/l*(1+random()*4),vy:random()*2,wx:random()*8,wz:random()*8,t:0,h:.03})}
 A.small(X,Z,G,RADIE,DOD)
}
function fall(l,dt,studs){for(const d of l){d.t+=dt;if(d.lugn)continue;const p=d.m.position;d.vy-=12.5*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;d.m.rotation.x+=d.wx*dt;d.m.rotation.z+=d.wz*dt
 const g=heightAt(A.D,p.x,p.z)+d.h;if(p.y<g){p.y=g;if(d.vy<-4&&studs){d.vy*=-.3;d.vx*=.5;d.vz*=.5;d.wx*=.5;d.wz*=.5}else{d.lugn=true;d.m.rotation.set(studs?0:-PI/2,d.m.rotation.y,studs?0:random()*3)}}}}
const rensa=l=>{for(const d of l)globalThis.KVscene.remove(d.m);l.length=0}
function aterstall(){t0=0;smallt=false;rensa(delar);rensa(glas);if(dolt)fram();dolt=null;for(const o of [kopia,krater])if(o)globalThis.KVscene.remove(o);kopia=krater=null}

export const MACK=globalThis.KVMACK={
 init(a){A=a},FART,
 ar:b=>b.mack??=abs(b.x-X)<11&&abs(b.z-Z)<11&&abs(inn(b.x,b.z)[0])<9,
 get borta(){return smallt},get brinner(){return !!t0},
 nara:(x,z,r)=>hypot(x-X,z-Z)<r,
 // någon körde på (eller sköt på) macken. direkt = ingen eld först
 antand(direkt){if(t0)return;t0=nu()-(direkt?BRINN*1000:0);globalThis.KVM?.x.send('*','mack',String(floor(t0)));if(!direkt)A.notify('Det brinner på macken! Spring!',3)},
 tick(dt){
  const M=globalThis.KVM;if(!lyss&&M?.x?.on){lyss=true;M.x.on(d=>{if(d.k!=='mack'||d.from===M.x.me||t0)return;const v=+d.text;if(Number.isFinite(v)&&abs(nu()-v)<BORTA*1000)t0=v})}
  if(!t0)return
  const t=(nu()-t0)/1000,F=fx(),G=heightAt(A.D,X,Z),langt=hypot(A.P.x-X,A.P.z-Z)>900
  if(t<BRINN){if(F&&(eldT-=dt)<0&&!langt){eldT=.05;const k=random()<.5?-1:1,[x,z]=ut(k*3.6+(random()-.5)*1.6,(random()-.5)*3);F.puff(x,G+.5+random()*2,z,.4+random()*.6,.5+random()*.5,0,{eld:1,vy:3+random()*3,vax:.4});if(random()<.4)F.puff(x,G+3,z,.6+random()*.5,2,.12,{vy:4,vax:1.6})}return}
  if(!smallt)sprang()
  fall(delar,dt,true);fall(glas,dt,false)
  for(const s of dolt.mack.skylt)s.visible=false
  if(F&&!langt&&t<BORTA-6&&(rokT-=dt)<0){rokT=.07+t*.004;const a=random()*2*PI,r=random()*3.6,x=X+cos(a)*r,z=Z+sin(a)*r,k=1-t/BORTA;F.puff(x,G+1,z,(.7+random()*.9)*(k+.35),3.4,.08+random()*.08,{vy:5+random()*2,vax:2.2,vx:1.2+random()});if(random()<k+.2)F.puff(x,G+.4,z,(.5+random()*.8)*(k+.3),.7,0,{eld:1,vy:3.5,vax:.3})}
  if(t>BORTA){if(!kopia)byggKopia();const k=min(1,(t-BORTA)/TONA);kopia.material.opacity=k
   krater.position.y=-1.1*k;for(const o of krater.children)o.material.opacity=1-k
   for(const l of [delar,glas])for(const d of l)d.m.visible=random()>k*.2&&k<.7}
  if(t>BORTA+TONA)aterstall()
 },
 _test:{get dolt(){return dolt},skynda(s){t0-=s*1000}}}
