// William 0.235: bensinmacken. Kör man in i pumparna hårt börjar det brinna, och efter några sekunder går hela macken i luften:
// marken under den blir en krater, delarna flyger och Bilsalongens rutor går sönder. Efter en dryg minut tonar allt in igen.
// Alla i rummet ser samma sak: den som körde på skickar klockslaget ('mack'), och varje spelare räknar ut resten själv.
import * as T from './three.js'
import {heightAt,groundAt} from './terrain.js'
import {BILHALL} from './bilhall.js'
const {cos,sin,hypot,random,min,max,abs,PI,floor}=Math
// ---- siffrorna
const X=-225.9,Z=-1370.68,V=-.1364          // mitten och vinkeln, samma som i world.js
const FART=11                               // så hårt (m/s) måste man köra in i pumparna
const BRINN=4.5,BORTA=64,TONA=4             // sekunder: elden före smällen, när macken börjar komma tillbaka, hur länge den tonar in
const RADIE=80,DOD=24                       // så långt når tryckvågen, och så nära dör man (William 0.275: mycket större, förut 30 och 10)
const STUBIN=15,TNT=[-3.6,3.1]              // sekunder från att stubinen tänds till smällen, och var dynamiten ligger
// William 0.275: kratern går från 56:an till Båt-Sam och fram till Extreme Cargos vägg. [riktning i grader (0 = öster, 90 = söder), meter]
const KANT=[[0,35],[35,42],[70,34],[95,28],[135,30],[180,37],[225,28],[262,20.5],[300,20.5],[335,27]],DJUP=3.9,VALL=.5
const radie=v=>{let g=v*180/PI;g=(g%360+360)%360;for(let i=0;i<KANT.length;i++){const [a,r]=KANT[i],[b,s]=i+1<KANT.length?KANT[i+1]:[360,KANT[0][1]];if(g<=b){const k=(1-cos((g-a)/(b-a)*PI))/2;return r+(s-r)*k}}return KANT[0][1]}
const andel=(x,z)=>hypot(x-X,z-Z)/radie(Math.atan2(z-Z,x-X))   // 0 = mitten, 1 = kanten
let halK=0                                  // 1 = hela kratern, 0 = lagat
const djup=(x,z)=>{if(abs(x-X)>56||abs(z-Z)>56)return 0;const k=andel(x,z);return k>=1.2?0:k<1?-DJUP*(1-k**2.6)+VALL*k**8:VALL*(1-(k-1)/.2)**2}
const C=cos(V),S=sin(V),ut=(f,r)=>[X+C*f-S*r,Z+S*f+C*r],inn=(x,z)=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
let hal=null,tnt=false,dyn=null
let A=null,t0=0,smallt=false,lyss=false,dolt=null,kopia=null,krater=null,delar=[],glas=[],rokT=0,eldT=0
const nu=()=>globalThis.KVM?.now?.()??Date.now(),fx=()=>globalThis.KVRPG?.fx
// krockytorna: de två pumpöarna med pelare och skyltstolpen (anropas från platser.js)
export function golv(D){for(const [f,r,w,d] of [[-3.6,0,1.5,3.4],[3.6,0,1.5,3.4],[-8,-4,2.1,.5]])D.fixtures.push([...ut(f,r),w,d,V,5])}

// ---------------------------------------------------------------- hitta det som ska försvinna, en gång
function samla(){
 const G=groundAt(A.D,X,Z),mack={inst:[],tri:[],skylt:[]},rutor=[],mark=[],annat=[],m=new T.Matrix4(),p=new T.Vector3(),c=new T.Color()
 globalThis.KVscene.traverse(o=>{
  if(o.isInstancedMesh){if(o.userData.ingenSno)return
   const a=o.instanceMatrix.array,glasig=o.material.transparent
   for(let i=0;i<o.count;i++){const x=a[i*16+12],z=a[i*16+14]
    if(abs(x-X)<12&&abs(z-Z)<12){const [f,r]=inn(x,z);if(abs(f)<10.5&&abs(r)<7&&a[i*16+13]<G+9)mack.inst.push({o,i,m:new T.Matrix4().fromArray(a,i*16),f:o.instanceColor?o.getColorAt(i,c)||c.getHex():o.material.color.getHex()});else if(o.instanceMatrix.usage===T.StaticDrawUsage&&andel(x,z)<1)annat.push({o,i,m:new T.Matrix4().fromArray(a,i*16)})}
    else if(abs(x-X)<45&&abs(z-Z)<45&&o.instanceMatrix.usage===T.StaticDrawUsage&&o.parent===globalThis.KVscene&&andel(x,z)<1)annat.push({o,i,m:new T.Matrix4().fromArray(a,i*16)})
    if(glasig&&BILHALL.hus&&abs(x-BILHALL.hus[0])<40&&abs(z-BILHALL.hus[1])<40){const [f,r]=BILHALL.lada(x,z);if(abs(f)<32&&abs(r)<11)rutor.push({o,i,m:new T.Matrix4().fromArray(a,i*16)})}}}
  else if(o.isMesh&&o.parent===globalThis.KVscene){
   if(o.geometry.type==='PlaneGeometry'){const [f,r]=inn(o.position.x,o.position.z);if(abs(f)<10.5&&abs(r)<7||andel(o.position.x,o.position.z)<1)mack.skylt.push(o);return}
   const q=o.geometry.attributes.position;if(!q||o.geometry.index||q.count<20000||!o.geometry.attributes.color)return
   // marken och vägarna i kratern: de här trianglarna byts mot en sänkt kopia (byggHal)
   {const a=q.array,f=o.geometry.attributes.color.array;for(let i=0;i<q.count;i+=3){const j=i*3;if(abs(a[j]-X)>75||abs(a[j+2]-Z)>75)continue
     let nara=false;for(let k=0;k<3&&!nara;k++)nara=andel(a[j+k*3],a[j+k*3+2])<1.2;nara||=andel((a[j]+a[j+3]+a[j+6])/3,(a[j+2]+a[j+5]+a[j+8])/3)<1.2
     if(nara&&max(a[j+1],a[j+4],a[j+7])<G+1.2)mark.push({o,i,v:Array.from(a.slice(j,j+9)),f:Array.from(f.slice(j,j+9))})}}
   for(let i=0;i<q.count;i+=3){if(abs(q.getX(i)-X)>12||abs(q.getZ(i)-Z)>12)continue
    let ja=true,topp=-1e9;for(let k=0;k<3;k++){const [f,r]=inn(q.getX(i+k),q.getZ(i+k));if(abs(f)>10.5||abs(r)>7)ja=false;topp=max(topp,q.getY(i+k))}
    if(ja&&topp>G+.35)mack.tri.push({o,i,v:Array.from(q.array.slice(i*3,i*3+9)),f:Array.from(o.geometry.attributes.color.array.slice(i*3,i*3+9))})}}})
 return {mack,rutor,mark,annat,G}
}
const NOLL=new T.Matrix4().makeScale(0,0,0)
function visa(l,pa){const ror=new Set();for(const e of l){e.o.setMatrixAt(e.i,pa?e.m:NOLL);ror.add(e.o)}for(const o of ror)o.instanceMatrix.needsUpdate=true}
function visaTri(l,pa){const ror=new Set();for(const e of l){const a=e.o.geometry.attributes.position;for(let k=0;k<9;k++)a.array[e.i*3+k]=pa?e.v[k]:e.v[k%3];ror.add(a)}for(const a of ror)a.needsUpdate=true}
// kopian av marken: långa trianglar delas så att skålen blir rund, och färgen går över i jord och sot
function byggHal(){
 const pos=[],col=[],bas=[],fg=[],J=[new T.Color(0x120d0a),new T.Color(0x35261a),new T.Color(0x4d3a27)],c=new T.Color(),c2=new T.Color()
 const slu=(x,z)=>abs(sin(floor(x)*12.9898+floor(z)*78.233)*43758.5)%1
 const ut=(v,f)=>{const mx=(v[0]+v[3]+v[6])/3,mz=(v[2]+v[5]+v[8])/3,a=andel(mx,mz),jord=a<1.0+(slu(mx*.45,mz*.45)-.5)*.16
  // en färg per triangel, så att kanten blir hård och kantig
  if(jord){if(a<.45)c.copy(J[0]).lerp(J[1],a/.45);else c.copy(J[1]).lerp(J[2],min(1,(a-.45)*1.9));c.multiplyScalar(.8+.4*slu(mx*.8,mz*.8))}
  for(let k=0;k<3;k++){const x=v[k*3],y=v[k*3+1],z=v[k*3+2];c2.setRGB(f[k*3],f[k*3+1],f[k*3+2]);if(!jord)c.copy(c2).multiplyScalar(a<1.16?.72:1)
   pos.push(x,y+djup(x,z),z);bas.push(y);col.push(c.r,c.g,c.b);fg.push(c2.r,c2.g,c2.b)}}
 const dela=(v,f,n)=>{let bi=-1,bl=2.3*2.3;for(let k=0;k<3;k++){const j=(k+1)%3,l=(v[k*3]-v[j*3])**2+(v[k*3+2]-v[j*3+2])**2;if(l>bl){bl=l;bi=k}}
  if(bi<0||n>14)return ut(v,f)
  const a=bi*3,b=(bi+1)%3*3,d=(bi+2)%3*3,h=(q,i,j)=>[(q[i]+q[j])/2,(q[i+1]+q[j+1])/2,(q[i+2]+q[j+2])/2],g=(q,i)=>[q[i],q[i+1],q[i+2]],mv=h(v,a,b),mf=h(f,a,b)
  dela([...g(v,a),...mv,...g(v,d)],[...g(f,a),...mf,...g(f,d)],n+1);dela([...mv,...g(v,b),...g(v,d)],[...mf,...g(f,b),...g(f,d)],n+1)}
 for(const e of dolt.mark)dela(e.v,e.f,0)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;m.frustumCulled=false;m.userData.ingenSno=true;m.raycast=()=>{};globalThis.KVscene.add(m)
 hal={m,bas:Float32Array.from(bas),ner:Float32Array.from(pos.filter((_,i)=>i%3===1)),col:Float32Array.from(col),fg:Float32Array.from(fg)}
}
// vägen lagas: k går från 1 (krater) till 0 (som förut)
function laga(k){halK=k;if(!hal)return;const p=hal.m.geometry.attributes.position,c=hal.m.geometry.attributes.color
 for(let i=0;i<hal.bas.length;i++)p.array[i*3+1]=hal.bas[i]+(hal.ner[i]-hal.bas[i])*k
 for(let i=0;i<hal.col.length;i++)c.array[i]=hal.fg[i]+(hal.col[i]-hal.fg[i])*k
 p.needsUpdate=c.needsUpdate=true}
function gom(){dolt||=samla();visa(dolt.mack.inst,false);visa(dolt.annat,false);visa(dolt.rutor,false);visaTri(dolt.mack.tri,false);visaTri(dolt.mark,false);byggHal();halK=1;A.D.hal=(x,z)=>halK*djup(x,z);globalThis.KVNATUR?.gras.u.hal.value.set(X+1,Z+2,37,27)}
function fram(){delete A.D.hal;globalThis.KVNATUR?.gras.u.hal.value.set(0,0,0,0);halK=0;if(hal){globalThis.KVscene.remove(hal.m);hal.m.geometry.dispose();hal=null}visaTri(dolt.mark,true);visa(dolt.annat,true);visa(dolt.mack.inst,true);visa(dolt.rutor,true);visaTri(dolt.mack.tri,true);for(const s of dolt.mack.skylt)s.visible=true}

// en genomskinlig kopia som tonar in innan den riktiga kommer tillbaka
function byggKopia(){
 const pos=[],nor=[],col=[],c=new T.Color()
 const lagg=(g,f)=>{const q=g.index?g.toNonIndexed():g;pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);c.setHex(f);for(let i=0;i<q.attributes.position.count;i++)col.push(c.r,c.g,c.b)}
 for(const e of dolt.mack.inst)lagg(e.o.geometry.clone().applyMatrix4(e.m),e.f)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 kopia=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:0}));kopia.userData.ingenSno=true;globalThis.KVscene.add(kopia)
}
// ---------------------------------------------------------------- bitar av asfalt och rör som ligger kvar i kratern
function byggKrater(){
 krater=new T.Group();krater.userData.ingenSno=true
 const lada=new T.BoxGeometry(1,1,1),mat=[0x35373a,0x2a2c2e,0x5a4632].map(color=>new T.MeshLambertMaterial({color,transparent:true}))
 for(let i=0;i<120;i++){const a=random()*2*PI,kk=i<70?.8+random()*.36:random()*.8,r=radie(a)*kk,x=X+cos(a)*r,z=Z+sin(a)*r,vall=kk>.84&&kk<1.04,m=new T.Mesh(lada,mat[i%3]);m.scale.set(.7+random()*2.2,.16+random()*.2,.6+random()*1.7);m.position.set(x,heightAt(A.D,x,z)+(vall?.45:.1)+random()*.1,z);m.rotation.set((random()-.5)*(vall?1.7:.5),random()*3,(random()-.5)*(vall?1.7:.5));krater.add(m)}
 for(const k of [-1,1]){const [x,z]=ut(k*3.6,0),m=new T.Mesh(lada,mat[1]);m.scale.set(.5,1.5,.6);m.position.set(x,heightAt(A.D,x,z)+.7,z);m.rotation.set(.2*k,V,.35*k);krater.add(m)}
 globalThis.KVscene.add(krater)
}
// ---------------------------------------------------------------- smällen
function sprang(){
 smallt=true;gom();byggKrater()
 const G=dolt.G,F=fx();if(F){F.small(X,G+2,Z,9);for(let i=0;i<6;i++){const a=i/6*2*PI;F.small(X+cos(a)*11,G+2,Z+sin(a)*11,5)}F.small(...(([x,z])=>[x,G+3,z])(ut(-3.6,0)),2.2);F.small(...(([x,z])=>[x,G+3,z])(ut(3.6,0)),2.2)
  if(hypot(A.P.x-X,A.P.z-Z)<400)A.P.boomT=1.1
  // svampmolnet: en pelare rakt upp och en ring som rullar utåt
  for(let i=0;i<70;i++){const a=random()*2*PI,h=random();F.puff(X+cos(a)*3*(1-h),G+1+h*6,Z+sin(a)*3*(1-h),2.4+random()*3,2.6+random()*3,i%3?.1:0,{eld:i%3?0:1,vx:cos(a)*(2+h*7),vz:sin(a)*(2+h*7),vy:12+h*22,broms:1.1,vax:2.6})}
  for(let i=0;i<48;i++){const a=i/48*2*PI;F.puff(X+cos(a)*6,G+.8,Z+sin(a)*6,2+random()*2,2.2+random(),.22,{vx:cos(a)*26,vz:sin(a)*26,vy:1.5+random()*2,broms:1.6,vax:2.4})}
  for(let i=0;i<70;i++){const a=random()*2*PI,v=8+random()*24;F.puff(X+cos(a)*2,G+1,Z+sin(a)*2,1.4+random()*2.2,1.4+random()*1.8,i%2?.12:0,{eld:i%2?0:1,vx:cos(a)*v,vz:sin(a)*v,vy:7+random()*20,broms:1.5,vax:1.8})}}
 // delarna som flyger
 const lada=new T.BoxGeometry(1,1,1),q=new T.Vector3(),r=new T.Quaternion(),s=new T.Vector3()
 for(const e of dolt.mack.inst.filter((_,i)=>i%2===0).slice(0,70)){e.m.decompose(q,r,s);const m=new T.Mesh(lada,new T.MeshLambertMaterial({color:e.f}));m.position.copy(q);m.quaternion.copy(r);m.scale.set(min(abs(s.x),4),min(abs(s.y),4),min(abs(s.z),4));m.userData.ingenSno=true
  const a=Math.atan2(q.z-Z,q.x-X)+(random()-.5)*1.4,v=8+random()*26;globalThis.KVscene.add(m);delar.push({m,vx:cos(a)*v,vz:sin(a)*v,vy:13+random()*24,wx:(random()-.5)*9,wz:(random()-.5)*9,t:0,h:min(m.scale.x,m.scale.y,m.scale.z)/2})}
 // Bilsalongens rutor: skärvor som ramlar ner och blir liggande
 const gm=new T.MeshLambertMaterial({color:0xbfe2ee,transparent:true,opacity:.6,side:T.DoubleSide}),gg=new T.PlaneGeometry(1,1)
 for(const e of dolt.rutor)for(let k=0;k<5;k++){e.m.decompose(q,r,s);const u=(random()-.5)*.9,m=new T.Mesh(gg,gm);q.set(u*s.x,(random()-.5)*s.y*.9,u*s.z).applyQuaternion(r);m.position.setFromMatrixPosition(e.m).add(q);m.scale.set(.2+random()*.5,.2+random()*.5,1);m.rotation.set(random()*3,random()*3,random()*3);m.userData.ingenSno=true
  const dx=m.position.x-X,dz=m.position.z-Z,l=hypot(dx,dz)||1;globalThis.KVscene.add(m);glas.push({m,vx:dx/l*(1+random()*4),vz:dz/l*(1+random()*4),vy:random()*2,wx:random()*8,wz:random()*8,t:0,h:.03})}
 A.small(X,Z,G,RADIE,DOD)
}
function fall(l,dt,studs){for(const d of l){d.t+=dt;if(d.lugn)continue;const p=d.m.position;d.vy-=12.5*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;d.m.rotation.x+=d.wx*dt;d.m.rotation.z+=d.wz*dt
 const g=heightAt(A.D,p.x,p.z)+d.h;if(p.y<g){p.y=g;if(d.vy<-4&&studs){d.vy*=-.3;d.vx*=.5;d.vz*=.5;d.wx*=.5;d.wz*=.5}else{d.lugn=true;d.m.rotation.set(studs?0:-PI/2,d.m.rotation.y,studs?0:random()*3)}}}}
const rensa=l=>{for(const d of l)globalThis.KVscene.remove(d.m);l.length=0}
function aterstall(){t0=0;smallt=tnt=false;rensa(delar);rensa(glas);if(dolt)fram();dolt=null;for(const o of [kopia,krater])if(o)globalThis.KVscene.remove(o);kopia=krater=null}

const inlagg=s=>setTimeout(()=>globalThis.KVGRUPP?.handelse('mack'),s*1000)
// dynamitknippet: stubinen gnistrar och lampan blinkar fortare mot slutet
function dynamit(pa,t,dt){
 if(!pa){if(dyn)dyn.visible=false;return}
 if(!dyn){const k=new T.BoxGeometry(1,1,1),L=c=>new T.MeshLambertMaterial({color:c}),b=(x,y,z,w,h,d,m)=>{const q=new T.Mesh(k,m);q.position.set(x,y,z);q.scale.set(w,h,d);q.raycast=()=>{};dyn.add(q);return q},ro=L(0xc6261d),sv=L(0x1a1a1a)
  dyn=new T.Group();dyn.userData.ingenSno=true;for(let i=0;i<14;i++)b((i%5-2)*.19+(i/5|0)*.06,.1+(i/5|0)*.17,0,.17,.17,.95,ro);for(const z of [-.28,.28])b(0,.27,z,1.08,.56,.07,sv);b(.1,.62,0,.5,.16,.32,L(0x2b2f33));dyn.lampa=b(.24,.72,0,.09,.09,.09,new T.MeshBasicMaterial({color:0xff3020}));b(-.1,.71,0,.22,.03,.14,new T.MeshBasicMaterial({color:0x9be04a}));globalThis.KVscene.add(dyn)}
 const [x,z]=ut(...TNT),y=heightAt(A.D,x,z);dyn.visible=true;dyn.position.set(x,y,z);dyn.rotation.y=-V+.3;dyn.lampa.visible=floor((t-BRINN)*(t>BRINN-4?8:3))%2===0
 if((eldT-=dt)<0&&hypot(A.P.x-X,A.P.z-Z)<200){eldT=.06;fx()?.puff(x-.5,y+.5+random()*.2,z,.1+random()*.1,.3,0,{eld:1,vy:1.4,vax:.4})}}
export const MACK=globalThis.KVMACK={
 init(a){A=a},FART,
 // i kratern finns inga stolpar och väggar att köra in i medan den är öppen
 ar:b=>smallt&&(b.krat??=andel(b.x,b.z)<1&&(b.r||max(b.w,b.d)<16))||(b.mack??=abs(b.x-X)<11&&abs(b.z-Z)<11&&abs(inn(b.x,b.z)[0])<9),
 iHal:(x,z)=>smallt&&abs(x-X)<45&&abs(z-Z)<45&&andel(x,z)<1,X,Z,STUBIN,tntPlats:()=>ut(...TNT),
 get borta(){return smallt},get brinner(){return !!t0},
 nara:(x,z,r)=>hypot(x-X,z-Z)<r,
 // någon körde på (eller sköt på) macken. direkt = ingen eld först
 antand(direkt){if(t0)return;t0=nu()-(direkt?BRINN*1000:0);globalThis.KVM?.x.send('*','mack',String(floor(t0)));if(!direkt)A.notify('Det brinner på macken! Spring!',3);inlagg((direkt?0:BRINN)+4)},
 // dynamit vid pumparna (ett taxiuppdrag): STUBIN sekunder till smällen, ingen eld först
 tand(){if(t0)return;tnt=true;t0=nu()+(STUBIN-BRINN)*1000;globalThis.KVM?.x.send('*','mack',floor(t0)+':t');inlagg(STUBIN+4)},
 tick(dt){
  const M=globalThis.KVM;if(!lyss&&M?.x?.on){lyss=true;M.x.on(d=>{if(d.k!=='mack'||d.from===M.x.me||t0)return;const [q,s]=String(d.text).split(':'),v=+q;if(Number.isFinite(v)&&abs(nu()-v)<BORTA*1000){t0=v;tnt=s==='t'}})}
  if(!t0)return
  const t=(nu()-t0)/1000,F=fx(),G=groundAt(A.D,X,Z),langt=hypot(A.P.x-X,A.P.z-Z)>900
  if(t<BRINN&&!dolt&&t>BRINN-3)dolt=samla()   // letar upp allt i förväg, så att det inte hackar i smällen
  dynamit(t<BRINN&&tnt,t,dt)
  if(t<BRINN){if(tnt)return;if(F&&(eldT-=dt)<0&&!langt){eldT=.05;const k=random()<.5?-1:1,[x,z]=ut(k*3.6+(random()-.5)*1.6,(random()-.5)*3);F.puff(x,G+.5+random()*2,z,.4+random()*.6,.5+random()*.5,0,{eld:1,vy:3+random()*3,vax:.4});if(random()<.4)F.puff(x,G+3,z,.6+random()*.5,2,.12,{vy:4,vax:1.6})}return}
  if(!smallt)sprang()
  fall(delar,dt,true);fall(glas,dt,false)
  for(const s of dolt.mack.skylt)s.visible=false
  if(F&&!langt&&t<BORTA-6&&(rokT-=dt)<0){rokT=.07+t*.004;const a=random()*2*PI,r=random()*13,x=X+cos(a)*r,z=Z+sin(a)*r,k=1-t/BORTA;F.puff(x,heightAt(A.D,x,z)+1,z,1.7*(.7+random()*.9)*(k+.35),3.4,.08+random()*.08,{vy:5+random()*2,vax:2.2,vx:1.2+random()});if(random()<k+.2)F.puff(x,heightAt(A.D,x,z)+.4,z,1.5*(.5+random()*.8)*(k+.3),.7,0,{eld:1,vy:3.5,vax:.3})}
  if(t>BORTA){if(!kopia)byggKopia();const k=min(1,(t-BORTA)/TONA);laga(1-k*k*(3-2*k));kopia.material.opacity=k
   krater.position.y=DJUP*.6*k;for(const o of krater.children)o.material.opacity=1-k
   for(const l of [delar,glas])for(const d of l)d.m.visible=random()>k*.2&&k<.7}
  if(t>BORTA+TONA)aterstall()
 },
 _test:{get dolt(){return dolt},skynda(s){t0-=s*1000}}}
