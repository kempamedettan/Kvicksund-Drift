// William 0.254: barn på Tegelvikens skolgård och lekplatsen vid Gäddvägen, och folk som spelar fotboll vid KSK.
// Var alla är räknas ur rummets klocka (KVM.now), så att alla ser samma lek utan att något skickas. Hela gänget ritas i ett enda svep (InstancedMesh).
// De ligger inte i KVwalkers: de går inte att köra på eller skjuta. Kommer det en bil hoppar de undan.
import {GARD} from './tegelgarden-data.js'
import {GADD} from './gaddlek.js'
import {KSK_PITCHES} from './platser-data.js'
const {sin,cos,hypot,atan2,PI,min,max,floor,abs}=Math
const SYNS=300,BARN=.7,KVALL=.55                         // meter man ser dem på, barnens storlek, och hur mörkt det är när barnen går hem (0–1)
const TEGEL=[['torn',1002,282,0],['gunga',1002.5,289.2,0],['nat',1012.6,286.6,0],['karusell',1019,280.5,0],['balans',1018.6,288.4,0]]
const STEN=[975,277,.06],KORG=[1035.7,268.5]
const HUD=[0xc6845a,0xe6b184,0x86543a,0xe2a276,0xf0c8a0],HAR=[0x563421,0x211d1c,0xcc9334,0x8a4a22,0xe0c070],TROJA=[0xe0483a,0x2f7fc1,0xf0b42c,0x3f9a55,0x8a4fb0,0xf07ba8,0x25a8a0,0xf2f0e8],BYX=[0x29354a,0x594e42,0x3c4a5c,0x1f2126,0x7a3b3b]
const slump=(a,b=0,c=0)=>{const v=sin(a*127.1+b*311.7+c*74.7+3.3)*43758.5453;return v-floor(v)},mjuk=v=>{v=max(0,min(1,v));return v*v*(3-2*v)},klocka=()=>(globalThis.KVM?.now?.()??Date.now())/1000%864000
const pt=(x,z,a,f,r)=>[x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r],bl=(a,b,k)=>a+(b-a)*k
export function barn({T,scene,D,heightAt}){
 // ---------- ritandet: en låda per kroppsdel
 const MAX=2400,mat=new T.MeshLambertMaterial(),lador=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,MAX),bollar=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({flatShading:true}),16)
 for(const q of [lador,bollar]){q.frustumCulled=false;q.castShadow=true;q.count=0;q.userData.ingenSno=true;q.setColorAt(0,new T.Color(1,1,1));scene.add(q)}
 const M=new T.Matrix4(),L1=new T.Matrix4(),L2=new T.Matrix4(),D1=new T.Matrix4(),E=new T.Euler(0,0,0,'YXZ'),Q=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),ETT=new T.Vector3(1,1,1),farg={},F=c=>farg[c]||(farg[c]=new T.Color(c));let n=0,nb=0
 const led=(ut,bas,x,y,z,rx,ry,rz)=>ut.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),ETT).premultiply(bas)
 const lada=(bas,x,y,z,w,h,d,c)=>{if(n>=MAX)return;D1.makeScale(w,h,d).setPosition(x,y,z).premultiply(bas);lador.setMatrixAt(n,D1);lador.setColorAt(n++,F(c))}
 const boll=(x,y,z,r,c)=>{if(nb>=16)return;D1.makeScale(r,r,r).setPosition(x,y,z);bollar.setMatrixAt(nb,D1);bollar.setColorAt(nb++,F(c))}
 const ny=(i,o={})=>({hud:HUD[floor(slump(i,1)*5)],har:HAR[floor(slump(i,2)*5)],troja:TROJA[floor(slump(i,3)*8)],byx:BYX[floor(slump(i,4)*5)],sko:0xe8e6de,s:BARN*(.92+slump(i,5)*.18),lang:slump(i,6)<.45,ph:i,ox:0,oz:0,a:null,...o})
 // m: {ben:[höft,knä], arm:[vänster,höger,armbåge], lut, spark, uppe}
 // Oskar 0.279: de närmaste är mannekänger i Grafik Hög (KVmassa i life.js). Först stegen, sedan armarna eller benen som gör något annat
 const manne=(b,x,y,z,yaw,st,run,m)=>{
  const barn=b.s<.85,r=globalThis.KVmassa?.(b,scene,b.mk??={hud:b.hud,har:b.har,topp:b.troja,byx:b.byx,sko:b.sko,lang:b.lang,strumpa:b.kort?b.strumpa:undefined,barn},x,z);if(!r)return false
  const sw=sin(b.ph),pu=cos(b.ph),upp=m?.ben?0:st*.03*abs(pu);r.g.position.set(x,y+upp,z);r.g.rotation.set((m?.lut||0)+.02+run*.13,yaw,0);r.g.scale.setScalar(b.s);r.head.rotation.set(0,0,0)
  for(const [h,n,k] of r.legs){h.rotation.set(st*((.43+.38*run)*k*sw-.09-.2*run),0,0);n.rotation.set(st*(.12+.2*run+(.56+.9*run)*max(0,k*pu)**1.4),0,0)}
  for(const [a,k,e] of r.arms){a.rotation.set(-k*st*(.46+.31*run)*sw+.09+run*.5,0,k*.1);e.rotation.set(-.25-run,0,0)}
  globalThis.KVMANNE.gang(r.g,b.ph,st,run,false,upp)
  if(m?.ben)for(const [h,n,k] of r.legs){h.rotation.set(m.ben[0],0,k*.1);n.rotation.x=m.ben[1]}
  if(m?.spark){const [h,n]=r.legs[1];h.rotation.x=bl(h.rotation.x,-1.05,m.spark);n.rotation.x=bl(n.rotation.x,.1,m.spark)}
  if(m?.arm)for(const [a,k,e] of r.arms){const v=m.arm[k<0?0:1];a.rotation.set(v,0,v<-2?k*-.18:k*.1);e.rotation.x=m.arm[2]}
  return true}
 function gubbe(b,x,y,z,yaw,st,run,m){
  if(manne(b,x,y,z,yaw,st,run,m))return
  const s=b.s,barn=s<.85,sw=sin(b.ph),pu=cos(b.ph);M.compose(V.set(x,y+(m?.ben?0:st*.03*abs(pu)),z),Q.setFromEuler(E.set((m?.lut||0)+.02+run*.13,yaw,0)),S.set(s,s,s))
  for(const k of [-1,1]){const dr=k*sw,fo=max(0,k*pu);let h=st*((.43+.38*run)*dr-.09-.2*run),kn=st*(.12+.2*run+(.56+.9*run)*fo**1.4);if(m?.ben){h=m.ben[0];kn=m.ben[1]}else if(m?.spark&&k===1){h=bl(h,-1.05,m.spark);kn=bl(kn,.1,m.spark)}
   led(L1,M,k*.102,.874,0,h,0,m?.ben?k*.1:0);lada(L1,0,-.212,0,.172,.434,.19,b.byx);led(L2,L1,0,-.42,0,kn,0,0);lada(L2,0,-.187,0,.145,.38,.16,b.kort?b.strumpa:b.byx);lada(L2,0,-.395,.04,.165,.1,.3,b.sko)
   const ar=m?.arm?m.arm[k<0?0:1]:null,ax=ar!=null?ar:-k*st*(.46+.31*run)*sw+.09+run*.5,az=ar!=null&&ar<-2?k*-.18:k*.1,eb=ar!=null?m.arm[2]:-.25-run
   led(L1,M,k*.249,1.35,0,ax,0,az);lada(L1,0,-.147,0,.137,.327,.182,b.troja);led(L2,L1,0,-.29,0,eb,0,0);lada(L2,0,-.123,0,.115,.265,.13,b.hud);lada(L2,0,-.297,0,.115,.14,.13,b.hud)}
  lada(M,0,1.12,0,.409,.554,.277,b.troja);lada(M,0,.889,0,.426,.081,.29,b.byx);const H=barn?1.2:1,hy=1.55+(barn?.04:0);lada(M,0,1.41,0,.15,.14,.15,b.hud)
  lada(M,0,hy,0,.3*H,.34*H,.32*H,b.hud);lada(M,0,hy+.17*H,-.01,.325*H,.1*H,.345*H,b.har);lada(M,0,hy+(b.lang?-.06:.05),-.15*H,.32*H,(b.lang?.42:.2)*H,.07*H,b.har);for(const k of [-1,1])lada(M,k*.075*H,hy+.02,.163*H,.045,.05,.01,0x1d2024)}
 // hopp åt sidan för bilar: hot = [x, z, radie]
 let hot=[]
 function knuff(b,x,z,dt){let ox=0,oz=0;for(const [u,v,r] of hot){const dx=x+b.ox-u,dz=z+b.oz-v,d=hypot(x-u,z-v);if(d<r){const e=hypot(dx,dz)||1;ox+=dx/e*(r-d)*1.1;oz+=dz/e*(r-d)*1.1}}const k=1-Math.exp(-dt*(ox||oz?8:1.6));b.ox+=(ox-b.ox)*k;b.oz+=(oz-b.oz)*k}
 // går dit den ska: vinkeln och stegen räknas ur hur den flyttar sig. o: {y, tit:[x,z], a, m, fri}
 function ga(b,x,z,dt,o={}){
  if(!o.fri)knuff(b,x,z,dt);x+=b.ox;z+=b.oz;const dx=x-(b.x??x),dz=z-(b.z??z),d=hypot(dx,dz),hopp=d>3,v=dt>0&&!hopp?d/dt:0;b.v=bl(b.v||0,v,min(1,dt*10));b.x=x;b.z=z;b.ph+=(hopp?0:d)*2.35/b.s
  const mal=o.a??(b.v>.7&&d>1e-4&&!hopp?atan2(dz,dx):o.tit?atan2(o.tit[1]-z,o.tit[0]-x):b.a??0);b.a=b.a==null||hopp||o.a!=null?mal:b.a+atan2(sin(mal-b.a),cos(mal-b.a))*min(1,dt*9)
  const run=max(0,min(1,(b.v-1.7)/2.6));gubbe(b,x,(o.y??heightAt(D,x,z)+.045)+(o.upp||0),z,PI/2-b.a,o.still?0:min(1,b.v*.75),run,o.m)}
 // en slinga genom punkter [f, r, höjd, fart]: ger [f, r, höjd, vilken sträcka]
 const slinga=(P,t)=>{let T_=P.T;if(!T_){T_=0;P.L=P.map((p,i)=>{const q=P[(i+1)%P.length],l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])/p[3];T_+=l;return l});P.T=T_}t=((t%T_)+T_)%T_;let i=0;while(t>P.L[i]&&i<P.length-1)t-=P.L[i++];const a=P[i],b=P[(i+1)%P.length],k=P.L[i]?min(1,t/P.L[i]):0;return [bl(a[0],b[0],k),bl(a[1],b[1],k),bl(a[2],b[2],k),i,atan2(b[1]-a[1],b[0]-a[0])]}

 // ---------- fotboll. Lagen turas om att anfalla: målvakten passar ut, fem passningar, skott, och så har andra målvakten bollen
 function match({x,z,a,L,W,mal,rader,Tp,lag,s,i0,bollR}){
  const n_=rader.reduce((p,q)=>p+q,1),SK=1.3,PA=3.4,B=5*Tp+SK+PA,RAD=[0,1,2,1,2],hem=[[-.97,0]],rad=[];let k=1
  rader.forEach((q,i)=>{rad.push([]);for(let j=0;j<q;j++){hem.push([[-.55,-.08,.42][i]+(j%2)*.07,q>1?(j/(q-1)*2-1)*[.62,.74,.5][i]:0]);rad[i].push(k++)}})
  const folk=[0,1].map(t=>hem.map((_,i)=>ny(i0+t*40+i,{troja:i?lag[t][0]:lag[t][2],byx:lag[t][1],strumpa:lag[t][0],kort:true,s:s*(.95+slump(i0+t*40+i,5)*.1)})))
  const holl=(b,k)=>k?rad[RAD[k-1]][floor(slump(b,k,i0)*rad[RAD[k-1]].length)]:0
  const block=t=>{const b=floor(t/B);return {b,u:t-b*B,lag:b&1,dir:b&1?-1:1,rm:(slump(b,9,i0)*2-1)*mal*.82,mal:slump(b,11,i0)<.45}}
  // var spelare i i lag q är vid tiden t, i planens mått
  function pos(q,i,t){const d=q?-1:1,o=block(t),h=hem[i],w=i*1.7+q*2.9
   if(!i){let r=sin(t*.5+w)*mal*.35;if(o.lag!==q){const v=o.u-5*Tp,k=mjuk((v-.45)/.6)*(1-mjuk((v-SK-1)/1.2));r=bl(r,o.mal?-o.rm*.5:o.rm,k)}return [d*h[0]*L,r]}
   const g=o.dir*(2*mjuk(o.u/(5*Tp))-1);return [max(-L*.93,min(L*.93,d*h[0]*L+g*L*.27+sin(t*.31+w*1.9)*L*.06)),h[1]*W+cos(t*.27+w)*W*.13]}
  const fot=(q,d)=>[q[0]+d*.42*s,q[1]+.1]
  function bollen(t){const o=block(t),d=o.dir,k=floor(o.u/Tp),t0=t-o.u
   if(k<5){const e=o.u/Tp-k,h=holl(o.b,k);if(e<.42)return {p:fot(pos(o.lag,h,t),d),h,e,o,k};const A=fot(pos(o.lag,h,t0+(k+.42)*Tp),d),Z=fot(pos(o.lag,holl(o.b,k+1),t0+(k+1)*Tp),d),q=(e-.42)/.58,v=1-(1-q)**1.7;return {p:[bl(A[0],Z[0],v),bl(A[1],Z[1],v)],y:sin(PI*q)*min(1.6,hypot(A[0]-Z[0],A[1]-Z[1])*.05)*(k%2),h,e,o,k}}
   const v=o.u-5*Tp,h=holl(o.b,5),A=fot(pos(o.lag,h,t0+5*Tp+.5),d),Z=[o.mal?d*(L+.9):d*L*.97-d*.35,o.rm];if(v<.5)return {p:fot(pos(o.lag,h,t),d),h,e:v/.5*.42,o,k:5}
   const q=(v-.5)/(SK-.5);if(q<1)return {p:[bl(A[0],Z[0],q),bl(A[1],Z[1],q)],y:sin(PI*min(1,q*.8))*mal*.35,h,e:.42+q*.3,o,k:5}
   const K=fot(pos(1-o.lag,0,t),-d),w=mjuk((v-SK-(o.mal?1.4:.1))/1.6);return {p:[bl(Z[0],K[0],w),bl(Z[1],K[1],w)],h:-1,e:1,o,k:6}}
  return {x,z,R:SYNS+max(L,W),sen:s>.85,rita(t,dt){const bo=bollen(t),[bx,bz]=pt(x,z,a,...bo.p);boll(bx,heightAt(D,bx,bz)+bollR+.05+(bo.y||0),bz,bollR,0xf6f6f2)
   for(const q of [0,1])for(let i=0;i<n_;i++){let [f,r]=pos(q,i,t);const har=q===bo.o.lag&&i===bo.h
    // försvararna dras mjukt mot bollen
    const g=folk[q][i],df=bo.p[0]-f,dr=bo.p[1]-r,d=hypot(df,dr)||1,k=i&&q!==bo.o.lag?2.6*Math.exp(-((d/9)**2))*min(1,d/2):0,m_=1-Math.exp(-dt*1.5);g.df=(g.df||0)+(df/d*k-(g.df||0))*m_;g.dr=(g.dr||0)+(dr/d*k-(g.dr||0))*m_;f+=g.df;r+=g.dr
    const spark=har?max(0,1-abs(bo.e-.42)/.13):0,jubel=bo.k===6&&bo.o.mal&&q===bo.o.lag?1:0,[X,Z]=pt(x,z,a,f,r)
    ga(folk[q][i],X,Z,dt,{tit:[bx,bz],m:jubel?{arm:[-2.7,-2.7,-.2]}:spark?{spark}:null,upp:jubel?abs(sin(t*7+i))*.22:0})}}}}

 // ---------- lekplatserna
 // Karusellen snurrar och gungorna gungar, så de ritas här och inte i tegelgarden.js (se ROR där)
 const avkoda=(s,K)=>new K(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);let karGeo=null
 function karMesh(x,z,a){if(!karGeo){const p=[],c=[],C=new T.Color();for(const [f,[P,I]] of Object.entries(GARD.karusell)){C.set(+f);const v=avkoda(P,Int16Array);for(const i of avkoda(I,Uint16Array)){p.push(v[i*3]*.001,v[i*3+1]*.001,v[i*3+2]*.001);c.push(C.r,C.g,C.b)}}karGeo=new T.BufferGeometry();karGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));karGeo.setAttribute('color',new T.Float32BufferAttribute(c,3));karGeo.computeVertexNormals()}
  const m=new T.Mesh(karGeo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.castShadow=true;m.position.set(x,heightAt(D,x,z),z);m.rotation.y=-a;scene.add(m);return m}
 const SITT={ben:[-1.5,1.35],arm:[-.9,-.9,-.5]},HANG={arm:[-2.75,-2.75,-.15]}
 function lekplats(saker,i0,antal=3){
  const av=n=>saker.find(s=>s[0]===n),to=av('torn'),gu=av('gunga'),ka=av('karusell'),ba=av('balans'),na=av('nat'),K=j=>ny(i0+j)
  // upp för repväggen, över bron, ner för rutschkanan och runt tillbaka
  const RUTSCH=[[-6.6,0,0,.75],[-5,0,1.13,1.6],[-3,0,1.13,1.5],[-1,0,1.5,1.4],[.9,0,1.55,3.2],[4.1,0,.36,1.6],[5.4,0,0,2.1],[5.6,2.3,0,2.3],[-6.6,2.3,0,1.6]]
  const BALK=[[-2.6,-1,.52,.9],[0,-1.6,.52,.9],[2.6,-.8,.52,1.6],[3.3,0,0,2],[2.6,2,0,2],[-2.6,2,0,2],[-3.3,0,0,1.4]]
  const ru=Array.from({length:antal},(_,i)=>K(i)),gb=[K(11),K(12)],kb=[K(13),K(14),K(15)],bb=[K(16),K(17)],nb_=K(18);let km=null
  return {x:to[1],z:to[2],R:SYNS,alltid:true,dolj(){if(km)km.visible=false},rita(t,dt,ute){
   if(!km)km=karMesh(ka[1],ka[2],ka[3]);km.visible=true
   const w=ute?t*.55+sin(t*.13)*.6:0,ky=heightAt(D,ka[1],ka[2]);km.rotation.y=-ka[3]-w
   // gungorna: två kedjor och en sits var
   const gy=heightAt(D,gu[1],gu[2])
   for(const [j,f] of [1.1,2.4].entries()){const v=ute?.62*sin(t*2.1+j*1.3+i0):0,[x,z]=pt(gu[1],gu[2],gu[3],f,0);led(L1,D1.identity().clone(),x,gy+2.45,z,0,-gu[3],0);L1.multiply(L2.makeRotationX(-v));const bas=L1.clone();for(const k of [-.24,.24])lada(bas,k,-.97,0,.022,1.94,.022,0xaab2b6);lada(bas,0,-1.95,0,.56,.06,.24,0x25282b)
    if(ute){const b=gb[j],fr=Math.cos(t*2.1+j*1.3+i0);b.a=gu[3]+PI/2;const r=sin(v)*1.93,y=gy+2.45-cos(v)*1.93,[X,Z]=pt(gu[1],gu[2],gu[3],f,r);gubbe(b,X,y-.8*b.s,Z,PI/2-b.a,0,0,{ben:[-1.45-fr*.15,.9-fr*.75],arm:[-2.2,-2.2,-.5],lut:-v*.9})}}
   if(!ute)return
   for(const [i,b] of ru.entries()){const [f,r,h,k]=slinga(RUTSCH,t+i*7.3),[x,z]=pt(to[1],to[2],to[3],f,r),y0=heightAt(D,to[1],to[2]),glid=k===4,upp=k===0
    ga(b,x,z,dt,{fri:h>0,y:h>0?bl(heightAt(D,x,z)+.045,y0+h,min(1,h*2)):undefined,a:glid||upp?to[3]:undefined,m:glid?{...SITT,arm:[-2.5,-2.5,-.2]}:upp?{arm:[-1.7+sin(t*6)*.5,-1.7-sin(t*6)*.5,-.6]}:null,upp:glid?-.72*b.s+.1:0,still:glid})}
   for(const [i,b] of kb.entries()){const v=ka[3]+w+i*2*PI/3+.5,[x,z]=pt(ka[1],ka[2],v,.72,0);b.a=v+PI;gubbe(b,x,ky+.3-.8*b.s+.02,z,PI/2-b.a,0,0,{ben:[-1.5,.4],arm:[-1.2,-1.2,-.4]})}
   for(const [i,b] of bb.entries()){const [f,r,h]=slinga(BALK,t*.9+i*9),[x,z]=pt(ba[1],ba[2],ba[3],f,r);ga(b,x,z,dt,{y:h>.05?heightAt(D,ba[1],ba[2])+h+.02:undefined,fri:h>.05,m:h>.4?{arm:[-.15,-.15,-.1],lut:0}:null})}
   {const h=.35+1.1*(.5-.5*cos(t*.35)),r=2.72*(1-(h+.2)/4.1)+.12,[x,z]=pt(na[1],na[2],na[3],-r*.7071,r*.7071),b=nb_;b.a=na[3]-PI/4;gubbe(b,x,heightAt(D,na[1],na[2])+h-.1,z,PI/2-b.a,0,0,{ben:[-.75+sin(t*3)*.3,.9],arm:[-2.2+sin(t*3)*.35,-2.2-sin(t*3)*.35,-.5],lut:.3})}}}}
 // ---------- skolgården: runt stora stenen, basket, king och hopphage
 function skolgard(){
  const run=Array.from({length:6},(_,i)=>ny(200+i)),kung=ny(210),bas=Array.from({length:4},(_,i)=>ny(220+i)),king=Array.from({length:4},(_,i)=>ny(230+i)),hopp=ny(240),titt=[ny(241),ny(242)]
  const PL=[[3.2,-1.6],[4.3,1.4],[2.6,2.9],[5.2,-.4]],TB=4.6
  return {x:1005,z:270,R:SYNS,rita(t,dt){
   for(const [i,b] of run.entries()){const v=t*.44+i*.52+.22*sin(t*.5+i*2.1),k=1+.07*sin(i*3+t*.4);ga(b,...pt(...STEN,cos(v)*7.3*k,sin(v)*3.75*k),dt,{m:i%3===1?{arm:[-1.5,-1.5,-.1]}:null})}
   {const [x,z]=pt(...STEN,1.2+sin(t*.4)*1.6,sin(t*.7)*.5);ga(kung,x,z,dt,{fri:true,y:heightAt(D,STEN[0],STEN[1])+2.42,m:sin(t*.5)>.2?{arm:[-2.8,-2.8+.4*sin(t*8),-.1]}:null})}
   // basket på den västra korgen
   {const q=floor(t/TB),u=t-q*TB,wh=k=>((q+k)%4+4)%4,plats=i=>{const p=PL[i];return [KORG[0]+p[0]+.35*sin(t*.6+i*2),KORG[1]+p[1]+.35*cos(t*.5+i)]},i=wh(0),[sx,sz]=plats(i),[nx,nz]=plats(wh(1)),i_=slump(q,5)<.6,rx=KORG[0]+(i_?0:.33),rz=KORG[1]+(i_?0:(slump(q,6)-.5)*.5),gy=heightAt(D,...KORG);let p,m=null
    if(u<1.3){p=[bl(sx,KORG[0],.09),1.02+max(0,u-.8)*1.1,bl(sz,KORG[1],.09)];m={arm:u<.8?[-1.1,-1.1,-.9]:[-1.9,-1.9,-.9]}}
    else if(u<2.3){const k=u-1.3;p=[bl(sx,rx,k),bl(1.55,3.1,k)+4*1.15*k*(1-k),bl(sz,rz,k)];m=k<.5?HANG:null}
    else{const k=(u-2.3)/(TB-2.3),ux=bl(nx,KORG[0],.09),uz=bl(nz,KORG[1],.09),y=k<.32?3.1-2.98*(k/.32)**2:.12+abs(sin((k-.32)/.68*PI*2))*(1.1-k*.2);p=[bl(rx,ux,mjuk(k*1.05-.15)),k>.9?bl(y,1.02,(k-.9)*10):y,bl(rz,uz,mjuk(k*1.05-.15))]}
    boll(p[0],gy+.05+p[1],p[2],.12,0xd9702b);for(const [j,b] of bas.entries())ga(b,...plats(j),dt,{tit:j===i?KORG:[p[0],p[2]],m:j===i?m:null})}
   // king i rutorna: bollen studsar från barn till barn
   {const q=floor(t/1.15),k=t/1.15-q,o=[[-1.7,-1.7],[1.7,-1.7],[1.7,1.7],[-1.7,1.7]],vem=n=>(n%4+4)%4,ord=[0,2,1,3],A=o[ord[vem(q)]],B=o[ord[vem(q+1)]],x=1022+bl(A[0],B[0],k)*.85,z=253.4+bl(A[1],B[1],k)*.85,y=k<.55?.9*(1-(k/.55)**2)+.12:.12+.8*sin((k-.55)/.45*PI/2);boll(x,heightAt(D,x,z)+.05+y,z,.12,0xe0483a)
    for(const [j,b] of king.entries()){const slar=ord[vem(q+1)]===j&&k>.75||ord[vem(q)]===j&&k<.2;ga(b,1022+o[j][0]*1.06+.12*sin(t+j),253.4+o[j][1]*1.06+.12*cos(t*1.2+j),dt,{tit:[x,z],m:slar?{arm:[-1.3,-1.3,-.3]}:{arm:[-.5,-.5,-.9]}})}}
   // hopphagen: hoppa bort, gå tillbaka
   {const u=t%9.5,bort=u<5,k=bort?floor(u/.625)+mjuk(((u/.625)%1-.35)/.65):0,x=bort?1037.6+k*.52:1041.8-(u-5)/4.5*4.2,z=bort?252.6:251.7;ga(hopp,x,z,dt,{a:bort?0:undefined,still:bort,upp:bort?max(0,sin(PI*((u/.625)%1-.35)/.65))*.22:0,m:bort?{arm:[-.6,-.6,-.4]}:null})}
   for(const [i,b] of titt.entries())ga(b,1037.2-i*.6,253.7+i*.5,dt,{tit:[1040,252.6]})}}}
 // ---------- allt som händer
 const KP=j=>{let [,x,z,w,d,a]=KSK_PITCHES[j];if(d>w){[w,d]=[d,w];a+=PI/2}return {x,z,a,L:min(w-6,100)/2,W:min(d-5,62)/2-3}}
 const ALLT=[lekplats(TEGEL.map(s=>[...s]),100),lekplats(GADD,140,2),skolgard(),
  match({x:896.6,z:303.8,a:.788+PI/2,L:18.6,W:15,mal:1.5,rader:[1,2,1],Tp:1.9,lag:[[0xe0483a,0x23272f,0xf0b42c],[0x2f7fc1,0xf2f0e8,0x3f9a55]],s:BARN,i0:300,bollR:.12}),
  match({...KP(4),mal:3.66,rader:[3,3,2],Tp:2.5,lag:[[0xf5d34c,0x123c7a,0x3f9a55],[0xf2f0e8,0x23272f,0xf07b2c]],s:.98,i0:400,bollR:.13}),
  match({...KP(1),mal:3.66,rader:[2,3,2],Tp:2.5,lag:[[0xb63a2e,0xf2f0e8,0x23272f],[0x2f7d4a,0x23272f,0xf0b42c]],s:.98,i0:500,bollR:.13})]
 return globalThis.KVBARN={ALLT,tick(P,dt){n=nb=0;const t=klocka(),natt=globalThis.KVT?.night||0
  hot=[];if(!P.menu){hot.push([P.x,P.z,P.foot||P.park?.9:4.2+min(3,hypot(P.vx||0,P.vz||0)*.2)]);for(const o of globalThis.KVM?.spelare||[])hot.push([o.x,o.z,1])}
  for(const q of ALLT){if(hypot(q.x-P.x,q.z-P.z)>q.R){q.dolj?.();continue}const ute=natt<(q.sen?.92:KVALL);if(ute||q.alltid)q.rita(t,dt,ute)}
  lador.count=n;bollar.count=nb;lador.visible=n>0;bollar.visible=nb>0;if(n){lador.instanceMatrix.needsUpdate=true;lador.instanceColor.needsUpdate=true}if(nb){bollar.instanceMatrix.needsUpdate=true;bollar.instanceColor.needsUpdate=true}}}}
