// William 0.218: saker som går sönder när man kör på dem, och rätt krockyta på stenar.
// Skyltar, vägpinnar, brevlådor och soptunnor flyger iväg. Lyktstolpar och små träd står emot tills man kör riktigt fort.
// Buskar och klippta häckar vid hus plattas till, som häckarna i tomtgränsen (tomter.js). Allt är tillbaka efter en stund.
//
// Så här funkar det: medan världen byggs samlas delarna i grupper. KR.nu är gruppen som byggs just nu, och obj() och label() i
// world.js lägger delarna där i stället för i de stora högarna. Buskar och stenar hittas av sig själva på färg, storlek och att
// de står på marken, så nya hus får det gratis. Allt annat ramas in med KR.i('sort',x,z,()=>{ ...rita... }).
// Gruppens namn är dess plats, så alla spelare har samma. Den som kör på något skickar namnet till de andra ('kross').
import * as T from './three.js'
import {hog as lovHog,buske as lovBuske,bytbar,fjarrbuske,blomma} from './lov.js'   // Oskar 0.249
const {hypot,cos,sin,abs,min,max,PI,floor,round,random}=Math
// fart = m/s som krävs, broms = hur mycket fart man har kvar, tid = sekunder tills den är tillbaka, r = krockradie
export const SORT={
 skylt:{fart:1,broms:.97,tid:45,r:.3},
 pinne:{fart:.6,broms:.995,tid:40,r:.12},
 brev:{fart:1,broms:.97,tid:45,r:.35},
 tunna:{fart:1,broms:.95,tid:45,r:.45},
 lykta:{fart:30,broms:.62,tid:60,r:.16,fast:true},   // 30 m/s = 108 km/h
 trad:{fart:25,broms:.68,tid:60,r:.24,fast:true},    // 25 m/s = 90 km/h
 staket:{fart:1.5,broms:.9,tid:60,r:.5},
 buske:{fart:1.5,broms:.95,tid:60,r:.8,mjuk:true}}
const RUTA=300,FIN=16,FLYGER=26
const namn=(k,x,z)=>k[0]+round(x*2)+','+round(z*2)
const lovverk=c=>{const r=c>>16&255,g=c>>8&255,b=c&255;return g>=r*.86&&r>g*.45&&b<g*.72&&g>0x40&&g<0xb0}
const gra=c=>{const r=c>>16&255,g=c>>8&255,b=c&255,h=max(r,g,b);return h-min(r,g,b)<=0x1c&&h>0x58&&h<0xc4}
const KR=globalThis.KVKROSS={nu:null,auto:false,H:null,boll:null,kub:null,alla:new Map(),stenar:[],strom:null,trasiga:new Set()}
const fin=new Map(),finK=(x,z)=>floor(x/FIN)*100000+floor(z/FIN)
function lagg(g){const k=finK(g.x,g.z);if(!fin.has(k))fin.set(k,[]);fin.get(k).push(g)}
const vid=(x,z,fn)=>{const i0=floor(x/FIN),j0=floor(z/FIN);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const l=fin.get(i*100000+j);if(l)for(const g of l)if(fn(g)===true)return true}return false}
KR.grupp=(k,x,z,o)=>{
 const id=namn(k,x,z);let g=KR.alla.get(id)
 if(!g){g={id,k,x,z,delar:[],skyltar:[],inst:[],t:0,r:SORT[k].r,...o};KR.alla.set(id,g);lagg(g);if(k==='buske')lovBuske(g)}
 else if(KR.strom){g.delar=[];g.inst=[];g.skyltar=[]}   // detaljerna runt husen byggs om när man kommer tillbaka
 KR.strom?.add(g);return g}
KR.i=(k,x,z,fn,o)=>{const forr=KR.nu,g=KR.nu=KR.grupp(k,x,z,o);try{fn(g)}finally{KR.nu=forr}return g}
// skylt och tilläggstavla på samma stolpe är en och samma sak
KR.skylt=(x,z,fn,o)=>{let g=null;vid(x,z,q=>{if(q.k==='skylt'&&hypot(q.x-x,q.z-z)<.5){g=q;return true}});if(!g)return KR.i('skylt',x,z,fn,o);const f=KR.nu;KR.nu=g;try{fn(g)}finally{KR.nu=f}return g}
// från obj() i world.js. Svarar true om delen togs om hand
KR.del=(geo,a)=>{
 if(KR.nu){KR.nu.delar.push([geo,...a]);return true}
 const boll=geo===KR.boll||geo.userData.lov&&!geo.userData.hus||geo.userData.gammal&&geo.type===KR.boll?.type,kub=geo===KR.kub||geo.userData.gammal&&geo.type===KR.kub?.type   // Oskar 0.249
 if(!KR.auto||!boll&&!kub)return false
 const [x,y,z,w,h,d,c,rot]=a
 if(boll){
  // Oskar 0.262: blommorna hör till busken de sitter på
  if(w<.5&&blomma(c)){let g=null;vid(x,z,q=>{if(q.k==='buske'&&!q.last&&!q.inst.length&&hypot(q.x-x,q.z-z)<q.r+.4){g=q;return true}});if(g){g.delar.push([geo,...a]);return true}}
  if(w<.5||w>4.6||d<.4||d>4.6||h<.3)return false
  const lov=lovverk(c),st=!lov&&gra(c);if(!lov&&!st)return false
  const m=KR.H(x,z),topp=y+h/2-m;if(y-h/2>m+.4||topp<.35||topp>3.4)return false
  if(st){KR.stenar.push({x,z,w,d,rot:rot||0,topp});return false}
  return busk(geo,a,max(w,d)/2)}
 // klippta häckar: gröna lådor på marken, minst en meter långa
 if(h<.6||h>3.6||min(w,d)<.4||max(w,d)<1||max(w,d)>4.5||!lovverk(c))return false
 {const g=c>>8&255,b=c&255,r=c>>16&255;if(b>g*.68||r>g*.98)return false}
 const m=KR.H(x,z);if(y-h/2>m+.5)return false
 return busk(geo,a,0)}
function busk(geo,a,r){
 const [x,,z,w,,d,,rot]=a;let g=null
 vid(x,z,q=>{if(q.k!=='buske'||q.last||(geo.userData.lov?0:q.delar.filter(d=>!d[0].userData.lov).length)>7)return;const e=hypot(q.x-x,q.z-z);if(e<(q.L?q.L/2:.95)&&(!g||e<g.e))g={q,e}});g=g?.q
 if(!g)g=KR.grupp('buske',x,z)
 if(!r){g.L=max(g.L||0,w,d);g.B=max(g.B||0,min(w,d));g.a=-(rot||0)+(d>w?PI/2:0)}   // häck: längd, bredd och riktning
 else g.r=max(g.r,min(1.6,hypot(g.x-x,g.z-z)+r*.8))
 g.delar.push([geo,...a]);return true}

// ---- ritar grupperna: en hög per form och ruta
let mat=null
const B=new T.Object3D(),M=new T.Matrix4(),C=new T.Color(),V=new T.Vector3()
const lage=q=>{B.position.set(q[1],q[2],q[3]);B.scale.set(q[4],q[5],q[6]);B.rotation.set(q[9]||0,q[8]||0,q[10]||0,'YXZ');B.updateMatrix();return B.matrix}
KR.bygg=(scene,m,grupper=[...KR.alla.values()],skugga=true)=>{
 mat=KR.mat=m;KR.scene=scene;const hog=new Map(),ut=[]
 for(const g of grupper){if(!g.delar.length||g.inst.length)continue
  for(const q of g.delar){const G=g.k==='buske'&&bytbar(q)?fjarrbuske(q[0],mat):q[0];let r=hog.get(G);if(!r)hog.set(G,r=new Map());const k=(KR.strom?0:floor(g.x/RUTA)*1000+floor(g.z/RUTA))+(g.gupp?.5:0);if(!r.has(k))r.set(k,[]);r.get(k).push([g,q])}}
 for(const [geo,rutor] of hog)for(const [k,L] of rutor){
  const o=new T.InstancedMesh(geo,geo.userData.mat||mat,L.length)
  L.forEach(([g,q],i)=>{o.setMatrixAt(i,g.t>0?platt(g,q):lage(q));o.setColorAt(i,C.set(q[7]));g.inst.push([o,i,q])})
  o.castShadow=o.receiveShadow=skugga;if(geo.userData.lov)o.receiveShadow=false;   // Oskar 0.249: lov.js
  o.matrixAutoUpdate=false;o.still=true;o.userData.zon=true   // packa() rör dem inte
  if(k%1)o.userData.gupp=true
  o.computeBoundingSphere();lovHog(o);scene.add(o);ut.push(o)}
 return ut}
// hur delen ligger när den är trasig: buskar trycks ihop mot marken, resten är borta
function platt(g,q){lage(q);if(!SORT[g.k].mjuk)return M.makeScale(1e-4,1e-4,1e-4).setPosition(q[1],q[2],q[3])
 const m=KR.H(q[1],q[3]);B.position.y=m+(q[2]-m)*.16;B.scale.y*=.18;B.updateMatrix();return M.copy(B.matrix)}
KR.lage=(g,q)=>g&&g.t>0?platt(g,q):lage(q)   // åt lov.js
function visa(g){
 const pa=g.t<=0
 for(const [o,i,q] of g.inst){o.setMatrixAt(i,pa?lage(q):platt(g,q));o.instanceMatrix.needsUpdate=true}
 for(const m of g.skyltar)m.scale.setScalar(pa?1:1e-4)
 if(g.lampa!=null)globalThis.KVT?.slack?.(g.lampa,!pa)}

// ---- bitarna som flyger
const flyg=[],lov=[],mats=new Map(),farg=c=>{if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));return mats.get(c)}
let lovGeo=null
function kasta(g,vx,vz){
 const sp=hypot(vx,vz),scene=KR.scene;if(!scene||!g.delar.length)return
 let y0=KR.H(g.x,g.z),lagst=1e9;for(const q of g.delar)lagst=min(lagst,q[2]-q[5]/2);const upp=lagst>y0+1.4?lagst-y0:0;y0+=upp   // uppe på en bro
 if(SORT[g.k].mjuk){lovGeo||=new T.BoxGeometry(1,1,1);const n=min(8,3+sp*.4|0);for(let i=0;i<n;i++){const m=new T.Mesh(lovGeo,farg(g.delar[i%g.delar.length][7]));m.scale.setScalar(.12+random()*.13);const u=(random()-.5)*(g.L||g.r),a=g.a||0;m.position.set(g.x+cos(a)*u,y0+.3+random()*.7,g.z+sin(a)*u);scene.add(m)
   lov.push({m,vx:vx*.25+(random()-.5)*5,vy:2+random()*3.5,vz:vz*.25+(random()-.5)*5,t:0,y0})}return}
 if(flyg.length>=FLYGER)bort(0)
 const h=new T.Group();let y1=1e9,y2=-1e9;for(const q of g.delar){y1=min(y1,q[2]-q[5]/2);y2=max(y2,q[2]+q[5]/2)}
 const my=max(y0+.3,(max(y0,y1)+y2)/2);h.position.set(g.x,my,g.z);h.userData.ingenSno=true
 for(const q of g.delar){const m=new T.Mesh(q[0],farg(q[7]));lage(q);m.position.set(q[1]-g.x,q[2]-my,q[3]-g.z);m.quaternion.copy(B.quaternion);m.scale.copy(B.scale);m.castShadow=true;h.add(m)}
 for(const s of g.skyltar){const m=new T.Mesh(s.geometry,s.material);m.position.set(s.position.x-g.x,s.position.y-my,s.position.z-g.z);m.rotation.copy(s.rotation);h.add(m)}
 scene.add(h);const platt=g.skyltar[0]?Math.atan2(vx,vz)-g.skyltar[0].rotation.y:null,tung=g.k==='lykta'||g.k==='trad',k=tung?.45:.8,L=(y2-max(y0,y1))/2
 // faller åt det håll bilen kör: vridaxeln är tvärs mot farten
 const ax=sp>.1?new T.Vector3(vz/sp,0,-vx/sp):new T.Vector3(1,0,0)
 flyg.push({h,ax,vx:vx*k+(random()-.5)*2,vy:tung?1.5+sp*.05:1.6+min(6,sp*.17)+random(),vz:vz*k+(random()-.5)*2,w:(tung?1.6:3+min(9,sp*.25))*(.8+random()*.4),snurr:(random()-.5)*(tung?.6:5),t:0,vrid:0,ligg:max(.12,g.k==='tunna'?.35:.12),L,tung,upp,platt,vink:0})}
function bort(i){KR.scene.remove(flyg[i].h);flyg.splice(i,1)}

// ---- sönder! egen = det var jag, annars någon annans bil
const ko=[];let koT=0
KR.krossa=(g,vx=0,vz=0,egen=true)=>{
 if(g.t>0)return;g.t=SORT[g.k].tid;KR.trasiga.add(g);kasta(g,vx,vz);visa(g)
 {const P=KR.P,d=P?hypot(P.x-g.x,P.z-g.z):0;if(d<70)KR.ljud?.(g.k,min(1,.35+hypot(vx,vz)/30)*(1-d/75))}
 if(egen){ko.push(g.id);KR.fart=[vx,vz];if(koT<=0)koT=.12}}
globalThis.KVkross=text=>{const [f,...ids]=String(text).split(';'),[vx,vz]=f.split(' ').map(Number);if(!Number.isFinite(vx)||!Number.isFinite(vz)||hypot(vx,vz)>150)return
 for(const id of ids.slice(0,40)){const g=KR.alla.get(id);if(g)KR.krossa(g,vx,vz,false)}}
KR.tick=dt=>{
 if(ko.length&&(koT-=dt)<=0){let t=KR.fart.map(round).join(' ');while(ko.length&&t.length<470)t+=';'+ko.shift();globalThis.KVM?.x.send('*','kross',t);koT=.12}
 for(const g of KR.trasiga){if((g.t-=dt)>0)continue
  // inte mitt i en bil
  const P=KR.P;if(P&&hypot(P.x-g.x,P.z-g.z)<g.r+2.6){g.t=2;continue}
  g.t=0;KR.trasiga.delete(g);visa(g)}
 for(let i=flyg.length-1;i>=0;i--){const b=flyg[i],p=b.h.position;b.t+=dt;b.vy-=12*dt;p.x+=b.vx*dt;p.y+=b.vy*dt;p.z+=b.vz*dt
  const m=KR.H(p.x,p.z)+b.upp,golv=m+b.ligg+abs(cos(b.vink))*b.L*(b.tung?.9:.8)
  if(b.vink<PI/2||!b.tung)b.vink+=b.w*dt
  if(p.y<golv){p.y=golv;const f=Math.exp(-dt*(b.tung?3:4.5));b.vx*=f;b.vz*=f;if(b.vy<-3&&!b.tung)b.vy*=-.35;else b.vy=0
   // lägger sig ner på marken
   const mal=PI/2+PI*round((b.vink-PI/2)/PI);if(abs(b.vy)<1){b.w*=f*f;b.vink+=(mal-b.vink)*min(1,dt*5)}b.snurr*=f*f
   if(b.platt!=null){const m=b.platt+PI*round((b.vrid-b.platt)/PI);b.vrid+=(m-b.vrid)*min(1,dt*6)}}   // skylten lägger sig platt
  b.vrid+=b.snurr*dt;b.h.quaternion.setFromAxisAngle(b.ax,b.vink).multiply(Q.setFromAxisAngle(UPP,b.vrid))
  if(b.t>9){const s=max(.01,1-(b.t-9));b.h.scale.setScalar(s);if(b.t>10)bort(i)}}
 for(let i=lov.length-1;i>=0;i--){const b=lov[i];b.t+=dt;b.vy-=12*dt;b.m.position.x+=b.vx*dt;b.m.position.z+=b.vz*dt;b.m.position.y=max(b.y0+.05,b.m.position.y+b.vy*dt);if(b.m.position.y<=b.y0+.06){b.vx*=.8;b.vz*=.8}else b.m.rotation.x+=9*dt;if(b.t>1.5){KR.scene.remove(b.m);lov.splice(i,1)}}}
const Q=new T.Quaternion(),UPP=new T.Vector3(0,1,0)

// ---- krocken. Körs från bilen i game.js före de vanliga krockarna. Svarar med [fartens x, fartens z, det som står emot]
const fasta=[]
KR.kor=(P,x,z,a,vx,vz)=>{
 fasta.length=0;const sp=hypot(vx,vz),br=.95*(P.spec?.[10]||1),l=2.1*(P.spec?.[8]||1),c=cos(a),s=sin(a)
 if((P.clearance||0)>1.2)return [vx,vz,fasta]
 vid(x,z,g=>{if(g.t>0||g.gupp&&!P.humps)return
  const S=SORT[g.k],dx=g.x-x,dz=g.z-z,f=dx*c+dz*s,r=dz*c-dx*s
  if(g.L){   // häck: närmaste punkten på mittlinjen
   const u=max(-g.L/2,min(g.L/2,-(dx*cos(g.a)+dz*sin(g.a)))),X=dx+cos(g.a)*u,Z=dz+sin(g.a)*u,f2=X*c+Z*s,r2=Z*c-X*s
   if(abs(f2)>l+g.B/2||abs(r2)>br+g.B/2)return
  }else if(abs(f)>l+g.r||abs(r)>br+g.r)return
  if(abs((P.level||0))>1.4&&g.k!=='skylt'&&g.k!=='lykta'&&g.k!=='pinne')return   // uppe på en bro
  if(sp<S.fart*(P.small?1.3:1)){if(S.fast)fasta.push(g);return}
  KR.krossa(g,vx,vz);const b=P.spec?.[8]>1.4?1-(1-S.broms)*.4:S.broms;vx*=b;vz*=b
  if(S.fast){P.shake=1;KR.small?.(P,sp,g)}})
 return [vx,vz,fasta]}
KR.stoppar=(x,z,extra)=>vid(x,z,g=>g.t<=0&&SORT[g.k].fast&&hypot(g.x-x,g.z-z)<g.r+extra?true:undefined)

// ---- när allt är byggt: runda krockytor på stenarna i stället för lådor, och buskarna slutar vara väggar
KR.start=(P,rutor,add,strand=[])=>{
 KR.P=P;for(const [x,z,r] of strand)KR.stenar.push({x,z,w:2.2*r,d:2.2*r,rot:0,topp:r})   // stenarna längs stranden
 const bort=new Set(),runt=(x,z,R,fn)=>{for(const b of rutor(x,z)||[])if(!b.fast&&!b.r&&(b.h??4)<=4.01&&hypot(b.x-x,b.z-z)<R)fn(b)}
 const S=KR.stenar.sort((p,q)=>q.w*q.d-p.w*p.d),kvar=[]
 for(const s of S){if(kvar.some(k=>abs(k.x-s.x)<3&&abs(k.z-s.z)<3&&hypot(k.x-s.x,k.z-s.z)<min(k.w,k.d)*.3))continue;kvar.push(s)}
 for(const s of kvar){const lang=max(s.w,s.d),smal=min(s.w,s.d),v=-s.rot+(s.d>s.w?PI/2:0)
  runt(s.x,s.z,lang*.4,b=>{if(max(b.w,b.d)<lang*.8+.3&&min(b.w,b.d)>.1)bort.add(b)})
  if(s.topp<.38)continue   // riktigt låga stenar kör man över
  const R=smal*.46,n=lang>smal*1.5?2:1,ut=n>1?(lang-smal)*.42:0
  for(let i=0;i<n;i++){const k=n>1?(i?1:-1)*ut:0,x=s.x+cos(v)*k,z=s.z+sin(v)*k;add(x-R,z-R,x+R,z+R,{kind:'b',x,z,w:R*.9,d:R*.9,r:R,c:1,s:0,h:s.topp})}}
 for(const g of KR.alla.values()){
  if(g.k==='buske')runt(g.x,g.z,g.L?g.L/2:.9,b=>{if(min(b.w,b.d)>=.24&&max(b.w,b.d)<=2.4)bort.add(b)})
  else runt(g.x,g.z,.6,b=>{if(max(b.w,b.d)<=.7)bort.add(b)})}
 KR.stenar=kvar;return bort}
export {KR}
