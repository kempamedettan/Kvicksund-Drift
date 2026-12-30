// William 0.181: händelserna i taxiuppdragen. Allt här syns hos alla spelare: kunderna som väntar med namnskyltar, den kraschade
// mopeden, den som måste ut och spy, den som springer efter bilen och bubblorna ur munnen.
// Varje spelare skickar bara ett litet läge (th i world.js): [uppdragets nummer, fas, x, z, när det började, riktning]. Resten räknar alla ut själva.
// William 0.228: 6 = grabbarna trycker in sig, 8 = de springer in på lokalfesten, 9 = klipper ett skåp, 10 = lägger dynamit
// fas 1 = kunden väntar, 2 = spyr vid vägen, 3 = någon springer efter bilen, 4 = åker i en nedspydd bil, 5 = åker och bubblar
// Det här kan ett uppdrag i taxi.js ha: vinglar (gröna bubblor och ostadig), spyr (måste stanna på vägen), moped (kraschad moped),
// springer:[namn, kläder, [repliker]] (någon springer efter bilen när man kör iväg)
import * as T from './three.js'
import {TAXISC} from './taxi.js'
import {WATZ,SKAP} from './perwatz.js'   // William 0.228
import {NOD} from './fibernod.js'
import {KSK} from './kskhus.js'
import {SCEN,SAK,scenen,grinden} from './taxiscener.js'   // William 0.274
import {initSlap,slapfas,doljSlap,rensaSlap,kraschTick,krasch,hemma,gangTid,PASLID,FLYG,TRAFF,KURVA,KORS} from './taxislap.js'   // William 0.275
const {sin,cos,min,max,hypot,atan2,random}=Math
export const nu=()=>globalThis.KVM?.now?.()??Date.now()
const GRON=[0x7fd13b,0x9be04a,0x5fae2c],SPYTID=10,SPRING=9
let A=null

// ---------------------------------------------------------------- bubblor, spya och rök: en enda pool
const MAX=340,prick=[],dummy=new T.Object3D(),farg=new T.Color()
let pool=null,varv=0
function skapaPool(){
 pool=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.82,depthWrite:false}),MAX)
 pool.frustumCulled=false;pool.raycast=()=>{};dummy.scale.setScalar(0);dummy.updateMatrix()
 for(let i=0;i<MAX;i++){pool.setMatrixAt(i,dummy.matrix);pool.setColorAt(i,farg.set(GRON[0]))}
 pool.visible=false;globalThis.KVscene.add(pool)}
// g: dragning nedåt (minus = stiger), v: växer med tiden
function slapp(x,y,z,vx,vy,vz,liv,s,c,g,v=0,golv=-1e9){const i=varv++%MAX;prick[i]={x,y,z,vx,vy,vz,liv,t:0,s,g,v,golv};pool.setColorAt(i,farg.set(c));pool.instanceColor.needsUpdate=true}
function pooltick(dt){
 let n=0
 for(let i=0;i<MAX;i++){const p=prick[i];if(!p)continue
  p.t+=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y=max(p.golv,p.y+p.vy*dt)
  const k=p.t/p.liv;dummy.position.set(p.x,p.y,p.z);dummy.scale.setScalar(k>=1?0:p.s*(1+p.v*k)*min(1,(1-k)*5));dummy.updateMatrix();pool.setMatrixAt(i,dummy.matrix)
  if(k>=1)prick[i]=null;else n++}
 pool.visible=n>0;pool.instanceMatrix.needsUpdate=true}
const slump=a=>a[random()*a.length|0],r1=k=>(random()-.5)*k
const bubbla=(x,y,z,vx=0,vz=0)=>slapp(x,y,z,vx+r1(.35),.25+random()*.3,vz+r1(.35),1.5+random(),.045+random()*.06,slump(GRON),-.25,.5)

// ---------------------------------------------------------------- namnskyltarna
function skylt(){
 const cv=document.createElement('canvas');cv.width=320;cv.height=72;const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),depthTest:false,depthWrite:false,transparent:true}))
 sp.scale.set(2,.45,1);sp.renderOrder=19;sp.raycast=()=>{};sp.visible=false;let nuNamn=''
 sp.satt=n=>{if(n===nuNamn)return;nuNamn=n;const c=cv.getContext('2d');c.clearRect(0,0,320,72);c.font='bold 38px Arial';const w=min(312,c.measureText(n).width+34)
  c.fillStyle='rgba(8,26,40,.82)';c.beginPath();c.roundRect(160-w/2,6,w,60,14);c.fill();c.fillStyle='#ffd21f';c.textAlign='center';c.textBaseline='middle';c.fillText(n,160,37,w-20);sp.material.map.needsUpdate=true}
 globalThis.KVscene.add(sp);return sp}

// ---------------------------------------------------------------- en spelares händelse (jag eller någon annan)
const alla=new Map()
const ny=()=>({figs:[],tags:[],moped:null,pol:null,spar:null,t:0,spring:null,rep:0,id:''})
function gubbe(E,i,q,namn){
 const f=E.figs[i]??=globalThis.KVnpc?.(true);if(!f)return null
 for(const k in f.saker??={})f.saker[k].visible=false
 const tag=E.tags[i]??=skylt(),k=JSON.stringify(q);if(f.klader!==k){f.klader=k;f.dress(q[1])}
 f.g.scale.setScalar(q[2]||1);f.g.visible=true;if(namn)tag.satt(namn);tag.visible=!!namn;return f}
const stallTag=(E,i,d=0)=>{const p=E.figs[i].g.position;E.tags[i].position.set(p.x,p.y+2.15*E.figs[i].g.scale.y-d,p.z)}
const ben=(f,v)=>{f.legs?.forEach((l,i)=>{l[0].rotation.x=v*(i?1:-1);l[1].rotation.x=Math.abs(v)*.7})}
function dolj(E){doljSlap(E);SCEN.rusa.stada(E);SCEN.macken.stada(E);for(const f of E.figs)if(f)f.g.visible=false;for(const t of E.tags)if(t)t.visible=false;if(E.moped)E.moped.visible=false;if(E.lucka)E.lucka.visible=false;E.inne=0;if(E.spar)E.spar.visible=false;if(E.pol)E.pol.visible=false;E.spring=null;E.rep=0}
const platt=(r,c,o)=>{const m=new T.Mesh(new T.CircleGeometry(r,18),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.raycast=()=>{};return m}
function vurpan(E,x,z,dt){
 const m=globalThis.KVRIDEMODELS?.moped;if(!m)return
 if(!E.moped){E.moped=m.clone();globalThis.KVscene.add(E.moped)
  const g=E.spar=new T.Group();for(let i=0;i<9;i++){const b=new T.Mesh(new T.PlaneGeometry(.95,.13),new T.MeshBasicMaterial({color:0x17181a,transparent:true,opacity:.6-i*.05,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));b.rotation.x=-Math.PI/2;b.rotation.z=.14*i;b.position.set(-i*.85,0,.09*i*i*.5);g.add(b)}
  for(const [u,v,c] of [[1.3,.9,0xd6a531],[-.9,1.5,0x733868]]){const h=new T.Mesh(new T.SphereGeometry(.17,12,8,0,6.3,0,1.9),new T.MeshPhongMaterial({color:c,side:T.DoubleSide,shininess:70}));h.position.set(u,.13,v);h.rotation.set(.9,u,.4);g.add(h)}
  globalThis.KVscene.add(g)}
 const u=x+1.9,v=z-.6,y=A.hojd(u,v)
 E.moped.visible=E.spar.visible=true;E.moped.position.set(u,y+.3,v);E.moped.rotation.set(0,.8,1.45,'YXZ');E.spar.position.set(u,y+.06,v)
 E.t-=dt;if(E.t<=0){E.t=.16;slapp(u+r1(.3),y+.55,v+r1(.3),r1(.2),.55+random()*.3,r1(.2),2.4,.1,slump([0x6a6d70,0x8b8f93,0x55585b]),-.1,2.6)}
}
const KLUNGA=[[0,0],[.85,.2],[-.8,.35],[.1,.95],[1.7,.5],[-1.6,.1],[-.7,1.35],[1,1.2],[2.4,-.2],[-1.7,1.2]]
// ---------------------------------------------------------------- William 0.228: grabbarna trycker in sig, luckan bak, festen, skåpen och dynamiten
const LASTTID=16.5,LUCKA=10.2,ORD={vantar:5.4,svar:8},gang=v=>sin(v)*.6
const lokal=(a,x,z,f,r)=>[x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r]
const DORR=[[.35,1.25],[-.55,-1.25],[-.55,1.25],[-.75,-1.25]],BAK=[[-4.6,-1.7],[-5.1,-.7],[-5.3,.4],[-4.9,1.4],[-4.2,2.2],[-4.1,-2.5]]
const golvet=(x,z)=>globalThis.KVfoot?.(x,z,A.hojd(x,z)+1.2)??A.hojd(x,z)
// gå längs punkterna i farten v. Ger [x,z,vinkel,framme]
function langs(P,s){for(let i=1;i<P.length;i++){const dx=P[i][0]-P[i-1][0],dz=P[i][1]-P[i-1][1],l=hypot(dx,dz)||.01;if(s<l)return [P[i-1][0]+dx*s/l,P[i-1][1]+dz*s/l,atan2(dx,dz),false];s-=l}
 const a=P.at(-2),b=P.at(-1);return [b[0],b[1],atan2(b[0]-a[0],b[1]-a[1]),true]}
const stall=(E,i,x,y,z,v,lut=0)=>{const f=E.figs[i];f.g.position.set(x,y,z);f.g.rotation.set(lut,v,0,'YXZ');stallTag(E,i,-(i%2)*.4)}
const bort=(E,i)=>{if(E.figs[i])E.figs[i].g.visible=false;if(E.tags[i])E.tags[i].visible=false}
function luckan(E,agare,k){   // k: 0 stängd … 1 öppen
 if(!E.lucka){const g=new T.Group(),m=new T.MeshPhongMaterial({color:0x30353b,shininess:80}),bx=(p,x,y,z,w,h,d,c)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),c);q.position.set(x,y,z);p.add(q)}
  bx(g,0,.93,1.75,1.24,.03,.75,new T.MeshBasicMaterial({color:0x050506}));const l=new T.Group();l.position.set(0,.97,1.36);bx(l,0,0,.4,1.3,.05,.84,m);g.add(l);g.lock=l;globalThis.KVscene.add(g);E.lucka=g}
 E.lucka.visible=k>.01;E.lucka.position.set(agare.x,agare.y,agare.z);E.lucka.rotation.y=-agare.a-Math.PI/2;E.lucka.lock.rotation.x=-1.25*k}
function trangt(E,sc,q,agare,sek,dt){
 const [,,x,z,,a]=q,kx=sc.fran.x,kz=sc.fran.z;luckan(E,agare,sek<LUCKA?0:sek>LASTTID-.9?max(0,1-(sek-LASTTID+.9)/.25):min(1,(sek-LUCKA)/.45))
 sc.folk.forEach((p,i)=>{
  const start=[kx+KLUNGA[i][0],kz+KLUNGA[i][1]],fram=i<4
  const t=sek-.3-i*(fram?.55:.12);let r
  if(fram){r=langs([start,lokal(a,x,z,...DORR[i])],max(0,t)*3.4);if(r[3]&&t>0){bort(E,i);return}}
  else r=langs([start,lokal(a,x,z,-3.4,(i%2?1:-1)*2.9),lokal(a,x,z,...BAK[i-4])],max(0,t)*3)
  const f=gubbe(E,i,p,p[0]);if(!f)return
  const h=sek-LUCKA-.9-(i-4)*.55
  if(!fram&&h>0){   // ansats och hopp in i bakluckan
   if(h>.75){if(!(E.inne>=i)){E.inne=i;for(let k=0;k<7;k++)slapp(...((u)=>[u[0],agare.y+1.1,u[1]])(lokal(a,x,z,-1.9,r1(.8))),r1(2),1+random()*1.4,r1(2),.5,.09,0xe8e4da,3)}bort(E,i);return}
   const k=min(1,h/.7),[u,v]=lokal(a,x,z,-1.75,0),s=1-.55*k;f.g.scale.setScalar(s);stall(E,i,r[0]+(u-r[0])*k,A.hojd(r[0],r[1])*(1-k)+(agare.y+.8)*k+sin(k*Math.PI)*1.5,r[1]+(v-r[1])*k,a*-1+Math.PI/2,k*1.7);f.legs.forEach((l,j)=>{l[0].rotation.x=j?-.8:.7});return}
  const titta=atan2(x-r[0],z-r[1]);stall(E,i,r[0],A.hojd(r[0],r[1]),r[1],r[3]||t<0?titta:r[2]);ben(f,r[3]||t<0?0:gang(t*10+i))
  if(r[3]&&sek>LUCKA-.2)f.emote?.(2,sek+i)})
 const sag=(n,vem,text)=>{if(E.rep<n){E.rep=n;globalThis.KVspeak?.(vem,text,2700)}}
 if(sek>ORD.vantar&&sek<ORD.vantar+2&&E.figs[4]){E.figs[4].prat=2.6;sag(1,E.figs[4],'Ej, hallå! Vi får inte plats!')}
 if(sek>ORD.svar&&sek<ORD.svar+2){E.mun??={g:new T.Object3D(),prat:2.1};E.mun.g.position.set(agare.x,agare.y,agare.z);sag(2,E.mun,'Det är lugnt. Öppna bakluckan!')}}
function festen(E,sc,q,agare,sek){   // ut ur bilen, in genom dörren och upp på dansgolvet
 const [,,x,z,,a]=q;if(hypot(agare.camx-x,agare.camz-z)>200){dolj(E);return}
 luckan(E,agare,sek<.3?sek/.3:sek<6?1:max(0,1-(sek-6)*3)*(hypot(agare.x-x,agare.z-z)<2?1:0))
 sc.folk.forEach((p,i)=>{const t=sek-.2-(i<4?i*.45:1+(i-4)*.6);if(t<0){bort(E,i);return}
  const f=gubbe(E,i,p,p[0]);if(!f)return;const ut=i<4?lokal(a,x,z,...DORR[i]):lokal(a,x,z,-3,(i%3-1)*.5),mal=KSK.at(-8.6+(i%5)*1.05,-2.3+(i/5|0)*4.9+(i%2)*.5)
  const r=langs([ut,KSK.at(-2.6+(i%3-1)*.5,-9.8),KSK.at(-2.6+(i%2?.4:-.4),-4.2),KSK.at(-4.6,-1+(i%3)*1.2),mal],t*3.6)
  if(r[3]){const [cx,cz]=KSK.dans;stall(E,i,r[0],KSK.y+.02,r[1],atan2(cx-r[0],cz-r[1]));const y=f.emote([1,2,9,1,3][i%5],nu()/1000%600+i*.4);f.g.position.y+=y||0}
  else{stall(E,i,r[0],golvet(r[0],r[1]),r[1],r[2]);ben(f,sin(t*12+i)*.85);for(const m of f.arms){const [o,k]=typeof m[1]==='number'?[m[0],m[1]]:[m[0],m[2]];o.rotation.set(-2.7+sin(t*9+i)*.25,0,k*.25)}}})}
// Per Watz: från bilen till skåpet eller boden, jobba, och tillbaka. arbete: sekunder
const STEG=3.1
export function stoppet(sc,i,x,z){const s=sc.stopp[i];if(s.scen)return {s,hela:SCEN[s.scen].hela}   // William 0.274
 if(s.typ==='nod'){const m=[NOD.x+(NOD.fram[0]-NOD.x)*.9,NOD.z+(NOD.fram[1]-NOD.z)*.9],d=hypot(m[0]-x,m[1]-z);return {s,m,mot:[NOD.x,NOD.z],d,arbete:3,t1:d/STEG,hela:2*d/STEG+3}}
 const [,u,v,a]=SKAP[s.i],m=[u+sin(a)*.75,v+cos(a)*.75],d=hypot(m[0]-x,m[1]-z);return {s,m,mot:[u,v],d,arbete:5,t1:d/STEG,hela:2*d/STEG+5}}
function arbetar(E,sc,q,sek){
 const [,,x,z,,i]=q,S=sc.stopp?.[i]&&stoppet(sc,i,x,z);if(!S||sek>S.hela){dolj(E);return}
 const p=sc.folk[0],f=gubbe(E,0,p,p[0]);if(!f)return
 const jobb=sek>=S.t1&&sek<S.t1+S.arbete,r=sek<S.t1?langs([[x,z],S.m],sek*STEG):jobb?[...S.m,atan2(S.mot[0]-S.m[0],S.mot[1]-S.m[1]),true]:langs([S.m,[x,z]],(sek-S.t1-S.arbete)*STEG)
 for(const [arm] of f.arms)arm.rotation.set(0,0,0)
 stall(E,0,r[0],golvet(r[0],r[1]),r[1],r[2],jobb&&S.s.typ==='nod'?.55:sek>S.t1?.16:0);ben(f,jobb?0:sin(sek*(sek>S.t1?13:10))*.7)
 WATZ.pose(f,jobb&&S.s.typ==='skap'?sek-S.t1:null)}
// de som inte fick plats på sätena: uppblåsta huvuden och händer tryckta mot rutorna (world.js säger till, alla ser det)
const RUTOR=[[1,-.18,1.06,1.05],[-1,.32,1.1,1.15],[1,.78,1.08,1.1],[-1,-.3,1.02,1.0],[0,1.32,1.12,1.15],[-1,.92,1.0,.95]]
globalThis.KVTAXITRANG=(r,pa,fro)=>{
 if(!r.trang){if(!pa||!globalThis.KVrider)return
  const g=r.trang=new T.Group(),folk=globalThis.KVPASSOU?.(fro)||[],boll=new T.SphereGeometry(1,14,10);r.m.add(g);g.delar=[]
  RUTOR.forEach(([s,z,y,k],i)=>{const p=folk[4+i];if(!p)return
   const f=globalThis.KVrider(),kl=[...p[1]];if(kl[6])kl[6]=String(kl[6]).split('.').slice(0,9).join('.');f.dress(kl);f.g.visible=true;f.g.removeFromParent();const h=f.head;h.removeFromParent();h.position.set(0,0,0);h.rotation.set(0,0,0)
   const q=new T.Group(),hud=f.skinMat||new T.MeshLambertMaterial({color:0xe6b184}),tyg=new T.MeshLambertMaterial({color:p[1][0]})
   h.scale.set(1.5*k,1.35*k,.72);h.rotation.z=(i%2?-1:1)*.22;q.add(h)
   const bl=(x,yy,zz,a,b,c,m)=>{const e=new T.Mesh(boll,m);e.position.set(x,yy,zz);e.scale.set(a,b,c);e.raycast=()=>{};q.add(e);return e}
   for(const e of [-1,1]){bl(e*.15*k,-.09*k,.1,.115*k,.1*k,.05,hud);bl(e*.36*k,-.02+e*.09,.1,.085,.1,.028,hud);for(let n=0;n<4;n++)bl(e*.36*k+(n-1.5)*.043,.1+e*.09-(n===0||n===3?.02:0),.1,.02,.055,.02,hud)}   // kinderna och händerna platt mot glaset
   bl(0,-.32,-.16,.36*k,.26,.22,tyg)
   q.position.set(s*.70,y,z);q.rotation.y=s?s*Math.PI/2:0;if(!s)q.position.x=.05;q.traverse(o=>{o.castShadow=false;o.raycast=()=>{}});g.add(q);g.delar.push([q,h,i])})}
 r.trang.visible=!!pa;if(!pa)return
 const t=nu()/1000;for(const [q,h,i] of r.trang.delar){const b=1+.05*sin(t*3.1+i*1.7);q.scale.set(b,2-b,1);h.rotation.z=(i%2?-1:1)*.22+.07*sin(t*1.9+i)}}

// William 0.274: scenerna i taxiscener.js. fas 11 = ett stopp på vägen, 12 = framme, 13 = på väg till ett stopp där någon väntar
function scen(E,sc,q,agare,sek,dt){
 const [,fas,x,z,,i]=q,S=scenen(sc,fas,i),mal=fas===12?[x,z]:[sc.stopp[i].x,sc.stopp[i].z];if(!S||hypot(agare.camx-mal[0],agare.camz-mal[1])>240||fas!==13&&sek>S.hela){dolj(E);return}
 E.dt=dt
 const H={K:KK,sc,fram:sek,bil:fas===13?mal:[x,z],ben,golvet,slapp,langs,bort,gubbe:(n,kl,namn)=>gubbe(E,n,[namn,kl],namn),
  stall:(n,X,Y,Z,v,lut)=>stall(E,n,X,Y??golvet(X,Z),Z,v,lut),langd:p=>p.reduce((s,b,k)=>k?s+hypot(b[0]-p[k-1][0],b[1]-p[k-1][1]):0,0),
  sag(n,vem,text){if(E.rep<n&&vem){E.rep=n;vem.prat=2.6;globalThis.KVspeak?.(vem,text,3000)}},rok}
 fas===13?S.vantar?.(E,H):S.rita(E,H)}
function rok(E,f,t){E.t-=E.dt||.016;if(E.t<=0){E.t=.22;const v=f.g.rotation.y,p=f.g.position;slapp(p.x+sin(v)*.32,p.y+1.6,p.z+cos(v)*.32,r1(.15),.35+random()*.2,r1(.15),2.6,.045,slump([0xb9bcbe,0xcfd2d3,0xa6a9ab]),-.05,3)}}
// William 0.275: hjälpen till taxislap.js
const KK={gubbe,stall:(E,i,x,y,z,v,lut)=>stall(E,i,x,y??golvet(x,z),z,v,lut),bort:(E,i)=>bort(E,i),ben,langs:(a,b)=>langs(a,b),lokal:(...a)=>lokal(...a),get DORR(){return DORR},slapp,rok:(E,f)=>rok(E,f),dolj:E=>dolj(E),gom(E){E.figs.forEach((f,i)=>bort(E,i))},
 sag(E,n,vem,text){if(E.rep<n){E.rep=n;vem.prat=2.6;globalThis.KVspeak?.(vem,text,3000)}}}
function rita(E,q,agare,dt){   // q: läget (null = inget), agare: {x,y,z,a,vx,vz} för bilen
 const sc=q&&TAXISC[q[0]];if(!sc){if(E.id){dolj(E);E.id=''}return}
 const id=q[0]+'.'+q[1];if(E.id!==id){dolj(E);E.id=id;E.t=0}
 const [,fas,kx,kz,t0,dir]=q,t=performance.now()/1000,sek=(nu()-t0)/1000
 if(sc.vagn&&fas!==12||sc.volvo&&(fas===1||fas===20))slapfas(E,sc,q,agare,sek,dt,KK,SAK)   // William 0.275
 else if(fas===1){
  if(hypot(agare.camx-kx,agare.camz-kz)>260){dolj(E);return}
  sc.folk.slice(0,10).forEach((p,i)=>{const f=gubbe(E,i,p,p[0]);if(!f)return
   const [dx,dz]=KLUNGA[i],x=kx+dx,z=kz+dz,titta=atan2(agare.x-x,agare.z-z);ben(f,0)
   if(!sc.vinglar){f.g.position.set(x,A.hojd(x,z),z);f.g.rotation.set(0,titta,0,'XYZ')}
   else{const vx=x+sin(t*.9)*.7+sin(t*2.3)*.2,vz=z+cos(t*.7)*.6;f.g.position.set(vx,A.hojd(vx,vz),vz);f.g.rotation.set(sin(t*1.7)*.13,titta+sin(t*.8)*1.1,sin(t*2.1)*.24,'YXZ')   // Oskar 0.173: vinglar runt och svajar
    E.t-=dt;if(E.t<=0){E.t=.28;const r=f.g.rotation.y;bubbla(vx+sin(r)*.3,f.g.position.y+1.5,vz+cos(r)*.3)}}
   stallTag(E,i,-(i%2)*.4)})   // varannan skylt högre upp, så att de inte täcker varandra
  if(sc.roker&&E.figs[0]){const f=E.figs[0];SAK.cigg(f);E.dt=dt;rok(E,f);f.g.rotation.z=sin(t*.8)*.05;f.head.rotation.x=-.12+sin(t*.6)*.1}else if(E.figs[0]?.saker?.cigg)E.figs[0].head.rotation.x=0   // William 0.274
  if(sc.moped)vurpan(E,kx,kz,dt)
 }else if(fas===2){
  const p=sc.folk[0],f=gubbe(E,0,p,p[0]);if(!f)return
  const ut=min(1,max(0,sek/1.1)),hem=min(1,max(0,(sek-SPYTID+1.1)/1.1)),k=ut-hem,x=kx-cos(dir)*1.5*(1-k),z=kz-sin(dir)*1.5*(1-k),y=A.hojd(x,z),fram=atan2(cos(dir),sin(dir))+(hem?Math.PI:0)
  const spy=ut>=1&&!hem;f.g.position.set(x,y,z);f.g.rotation.set(spy?.5+sin(t*7)*.07:.05,fram,sin(t*2.4)*.06,'YXZ');ben(f,spy?0:sin(t*11)*.6);stallTag(E,0,spy?.35:0)
  E.pol??=(()=>{const m=platt(.55,0x86c93c,.9);globalThis.KVscene.add(m);return m})()
  const px=kx+cos(dir)*1.05,pz=kz+sin(dir)*1.05,py=A.hojd(px,pz);E.pol.visible=ut>=1;E.pol.position.set(px,py+.05,pz);E.pol.scale.setScalar(max(.05,min(1,(sek-1)/6)))
  E.t-=dt;if(spy&&E.t<=0&&sin(t*2.2)>-.35){E.t=.035;const c=cos(dir),s=sin(dir);slapp(x+c*.72,y+1.22,z+s*.72,c*(.9+random()*.5)+r1(.4),-.2+random()*.5,s*(.9+random()*.5)+r1(.4),.75,.04+random()*.05,slump(GRON),7,0,py+.05)}
 }else if(fas===3){
  const s=sc.springer;if(!s||sek>SPRING+3){dolj(E);return}
  const R=E.spring??={x:kx,z:kz},f=gubbe(E,0,[s[0],s[1]],s[0]);if(!f)return
  const dx=agare.x-R.x,dz=agare.z-R.z,d=hypot(dx,dz)||1,v=sek<SPRING&&d>3.2?min(5.6,sek*4):0
  R.x+=dx/d*v*min(dt,.1);R.z+=dz/d*v*min(dt,.1);f.g.position.set(R.x,A.hojd(R.x,R.z),R.z);f.g.rotation.set(v?.14:0,atan2(dx,dz),0,'YXZ');ben(f,v?sin(t*13)*.9:0);stallTag(E,0)
  const n=min(s[2].length,1+(sek/3.2|0));if(E.rep<n){f.prat=2.6;globalThis.KVspeak?.(f,s[2][E.rep++],2900)}
 }else if(fas===6)trangt(E,sc,q,agare,sek,dt)
 else if(fas===8)festen(E,sc,q,agare,sek)
 else if(fas===9||fas===10)arbetar(E,sc,q,sek)
 else if(fas>=11)scen(E,sc,q,agare,sek,dt)
 else{   // 4 och 5: bubblorna kommer ut ur bilen
  E.t-=dt;if(E.t<=0&&hypot(agare.camx-agare.x,agare.camz-agare.z)<150){E.t=fas===4?.09:.17;const c=cos(agare.a),s=sin(agare.a),h=random()<.5?1:-1
   bubbla(agare.x-s*h*1.02-c*.1,agare.y+1.15,agare.z+c*h*1.02-s*.1,(agare.vx||0)*.35-s*h*.5,(agare.vz||0)*.35+c*h*.5)}
 }
}

// ---------------------------------------------------------------- spyan på bilen (world.js sätter den på bilen hos alla) och på skärmen
const SPYMAT=new T.MeshPhongMaterial({color:0x86c93c,shininess:90,specular:0xc8e8a0})
globalThis.KVTAXISPY=(r,pa)=>{   // r: taxin (r.m), pa: är den nedspydd?
 if(!r.spya){if(!pa)return
  const g=r.spya=new T.Group(),geo=new T.IcosahedronGeometry(1,1)
  // höger sida bak och bakluckan, med rinnande stråk nedåt
  for(const [x,y,z,a,b,c] of [[.93,.86,.75,.05,.2,.32],[.94,.66,.62,.04,.26,.09],[.94,.6,.92,.04,.3,.07],[.93,.78,1.2,.05,.13,.2],[.94,.62,1.22,.04,.2,.06],[.92,.95,.4,.05,.1,.14],[.3,.92,1.95,.3,.05,.2],[.62,.88,1.7,.18,.05,.14]]){const m=new T.Mesh(geo,SPYMAT);m.position.set(x,y,z);m.scale.set(a,b,c);m.raycast=()=>{};g.add(m)}
  r.m.add(g)}
 r.spya.visible=!!pa}
function skarmen(){
 document.getElementById('spya')?.remove()
 const c=document.createElement('canvas');c.id='spya';c.width=960;c.height=540;c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;transition:opacity 5s'
 const g=c.getContext('2d'),klick=[];for(let i=0;i<26;i++){const kant=i<17,x=random()*960,y=kant?(random()<.5?random()*110:540-random()*110):random()*540;klick.push([x,y,(kant?34:14)+random()*46,random()*150])}
 for(const [fyll,k,o] of [['#4f8f22',1.08,.9],['#86c93c',1,.94],['#a9e05e',.55,.8]]){g.fillStyle=fyll;g.globalAlpha=o
  for(const [x,y,r,l] of klick){g.beginPath();for(let a=0;a<=20;a++){const v=a/20*6.283,q=r*k*(1+.2*sin(v*3+x)+.13*sin(v*5+y));g.lineTo(x+cos(v)*q*1.25,y+sin(v)*q)}g.fill();if(k>.9){g.beginPath();g.roundRect(x-r*.16*k,y,r*.32*k,r+l,r*.16);g.fill()}}}
 document.body.append(c);setTimeout(()=>c.style.opacity='0',9000);setTimeout(()=>c.remove(),14500)}

// ---------------------------------------------------------------- det som händer i mitt eget uppdrag
export const HANDELSE={
 init(a){A=a;initSlap(a)},SPYTID,
 borja(U,x,z){   // kunden har hoppat in
  U.h={fas:'',t:0,hela:max(1,hypot(U.mal.x-x,U.mal.z-z))};if(U.sc.springer)Object.assign(U.h,{x,z,t0:nu()+1200})},
 // iMin: sitter jag i taxin, still: står den still. Ger true när klockan ska stå still.
 tick(U,P,dt,iMin,still,sag){
  const h=U.h;if(!h)return false
  if(h.fas==='lasta'||h.fas==='jobbar'){if(iMin){P.vx=P.vz=0}
   const s=(nu()-h.t0)/1000
   if(h.fas==='lasta'){if(s>(U.sc.vagn?PASLID:LASTTID)){h.fas='';h.klar=1;sag(U.sc.hej)}}
   else{const S=stoppet(U.sc,U.si,h.x,h.z),i=S.s.i
    if(S.s.scen==='macken'){if(!h.tand&&s>SCEN.macken.tand){h.tand=1;globalThis.KVMACK?.tand();setTimeout(()=>U.steg==='kor'&&sag('Kolla på den där explosionen! Lova att inte säga till någon.'),(globalThis.KVMACK.STUBIN+1.6)*1000)}}   // William 0.275
    else if(S.s.scen);else if(S.s.typ==='skap')WATZ.utifran(s>S.t1&&s<S.t1+S.arbete?i:null)
    else if(!h.tand&&s>S.t1+S.arbete-.3){h.tand=1;globalThis.KVNOD?.tand();setTimeout(()=>globalThis.KVGRUPP?.handelse('fiber'),(NOD.STUBIN+4)*1000)}
    if(s>S.hela){h.fas='';U.klarStopp(S.s.typ)}}
   return true}
  // William 0.275: någon flyger av vagnen i svängen, och kommer gående tillbaka när man stannar
  if(U.sc.vagn){
   if(!h.slungad&&iMin){const d=hypot(P.x-KURVA[0],P.z-KURVA[1]);h.nar=min(h.nar??1e9,d);if(h.nar<20&&d>h.nar+5&&hypot(P.vx,P.vz)>2){
     const x=P.x-cos(P.a)*6,z=P.z-sin(P.a)*6,a=[-1.57,-1.2,-2,-.8,-2.4,1.57].map(o=>P.a+o).find(v=>A.gar(x+cos(v)*10,z+sin(v)*10))??P.a-1.57;Object.assign(h,{slungad:1,fas:'flog',x,z,a,t0:nu(),lx:x+cos(a)*10,lz:z+sin(a)*10})
     sag('MARKUS RAMLADE AV! STANNA!');A.notify('Markus flög av vagnen! Stanna och vänta',4);U.malet({name:'Markus',x:h.lx,z:h.lz})}}
   if(h.fas==='flog'){if(iMin&&still&&nu()-h.t0>(FLYG+3.6)*1000&&hypot(P.x-h.lx,P.z-h.lz)<60)Object.assign(h,{fas:'gar',x:h.lx,z:h.lz,t0:nu(),tid:gangTid(h.lx,h.lz,P)});return true}
   if(h.fas==='gar'){if(iMin)P.vx=P.vz=0;if(nu()-h.t0>h.tid*1000){h.fas='';U.malet(U.kund.till);sag('Okej, jag sitter! Kör! Men ta det lugnt i svängarna!')}return true}
   return false}
  // den röda Volvon i korsningen
  if(U.sc.volvo){
   if(!h.krock&&iMin&&hypot(P.x-KORS[0],P.z-KORS[1])<17){h.krock=1;krasch.borja(P);sag('VÄNTA … är inte det där VÅR VOLVO?!')}
   if(h.krock===1&&iMin)krasch.snurra(P,h,dt)
   if(h.krock===1&&krasch.smallt&&!h.sagt){h.sagt=1;h.t1=nu();globalThis.KVGRUPP&&setTimeout(()=>KVGRUPP.handelse('hall'),6000)}
   if(h.sagt===1&&nu()-h.t1>1700){h.sagt=2;h.krock=2;sag('HEJ, STANNA BILEN! STANNA!');U.kund.till={...U.sc.skola};U.malet(U.kund.till);A.notify('Stanna vid skolan och släpp av grabbarna',4);U.pa=[];U.prat=0}
   return h.krock===1}
  if(!U.sc.spyr)return false
  const n=U.folk[0][0]
  if(!h.fas&&iMin&&hypot(P.x-U.mal.x,P.z-U.mal.z)<h.hela*.6){h.fas='stanna';h.t=15;h.sagt=0}
  if(h.fas==='stanna'){
   h.t-=dt;const s=['Jag behöver stanna, jag behöver stanna!','Stanna! Det kommer nu!','NU KOMMER DET!'];if(h.t<15-h.sagt*5&&h.sagt<3)sag(s[h.sagt++])
   if(iMin&&still&&h.t<14.4){h.fas='spyr';h.t=SPYTID;h.t0=nu();const f=[P.a+Math.PI/2,P.a-Math.PI/2].map(d=>[P.x+cos(d)*2.9,P.z+sin(d)*2.9,d]),q=f.find(([x,z])=>A.gar(x,z))||f[0];Object.assign(h,{x:q[0],z:q[1],a:q[2]})
    A.notify('Vänta på att Oskar spyr klart',4)}
   else if(h.t<=0){h.fas='bil';if(iMin)skarmen();sag('Oj … förlåt. Det var nog korven.');A.notify(n+' spydde ner hela bilen',4)}
   return false}
  if(h.fas==='spyr'){
   h.t=SPYTID-(nu()-h.t0)/1000;if(iMin){P.vx=P.vz=0}   // riktig tid, så att det stämmer med vad de andra ser
   if(h.t<=0){h.fas='klar';sag('Aaah. Nu är jag hungrig igen.');A.notify(n+' är tillbaka i bilen · kör vidare',3)}
   return true}
  return false},
 sparr:U=>['flog','gar'].includes(U.h?.fas)||U.h?.krock===1,   // William 0.275: man kan inte släppa av någon just nu
 ute:U=>U.h?.fas==='spyr'||U.h?.fas==='jobbar',
 antal(U){const h=U.h;if(h?.fas!=='lasta')return min(4,U.folk.length);const s=(nu()-h.t0)/1000;return s<2?0:min(4,1+((s-2)/.55|0))},   // hur många som har satt sig
 upptagen:U=>U.h?.fas==='lasta'||U.h?.fas==='jobbar',
 lasta(U,P){Object.assign(U.h,{fas:'lasta',t0:nu(),x:P.x,z:P.z,a:P.a})},
 jobba(U,P){const S=U.sc.stopp[U.si],m=S.scen?[S.x,S.z]:S.typ==='nod'?[NOD.x,NOD.z]:SKAP[S.i].slice(1,3),v=(m[0]-P.x)*-sin(P.a)+(m[1]-P.z)*cos(P.a)>0?1:-1,[x,z]=lokal(P.a,P.x,P.z,.3,v*1.35);Object.assign(U.h,{fas:'jobbar',t0:nu(),x,z,tand:0})},
 festa(U,P){const s=SCEN[U.sc.slut],h=U.h={fas:'fest',nr:U.nr,slut:U.sc.slut,hela:s?s.hela*1000:120000,t0:nu(),x:P.x,z:P.z,a:P.a}
  if(s){const m=U.sc.dorr||U.sc.kikplats||[U.kund.till.x,U.kund.till.z],v=(m[0]-P.x)*-sin(P.a)+(m[1]-P.z)*cos(P.a)>0?1:-1;[h.x,h.z]=lokal(P.a,P.x,P.z,.3,v*1.35)}},
 rubrik(U){const h=U.h;if(h?.fas==='lasta')return ['Vänta tills alla har fått plats','…']
  if(h?.fas==='flog')return ['Stanna och vänta på Markus','Flög av vagnen i svängen']
  if(h?.fas==='gar')return ['Vänta på Markus','Går tillbaka till vagnen']
  if(h?.krock===1)return ['Håll i dig!','…']
  if(h?.fas==='jobbar'&&U.sc.stopp[U.si].scen)return ['Vänta på '+U.kund.namn,U.sc.stopp[U.si].gor||'…']
  if(h?.fas==='jobbar')return ['Vänta på Per Watz',U.sc.stopp[U.si].typ==='nod'?'Vad håller hen på med?':'Hen klipper ett elskåp']
  return h?.fas==='stanna'?['Stanna bilen!',U.folk[0][0]+' mår illa · '+Math.ceil(h.t)+' s']:h?.fas==='spyr'?['Vänta på att Oskar spyr klart',Math.ceil(h.t)+' s']:null},
 lage(U,nr,iMin){   // det de andra behöver veta
  if(!U||nr<0)return 0
  if(U.h?.fas==='fest')nr=U.h.nr   // William 0.274: uppdraget är slut men scenen pågår
  const r=v=>Math.round(v*100)/100,h=U.h
  if(U.steg==='hamta'&&U.sc.vagn&&U.kopplad===2)return [nr,19,r(U.kund.x),r(U.kund.z),0,0]   // William 0.275
  if(U.steg==='hamta')return [nr,1,r(U.kund.x),r(U.kund.z),0,0]
  if(h?.fas==='lasta')return [nr,U.sc.vagn?18:6,r(h.x),r(h.z),Math.round(h.t0),r(h.a)]
  if(h?.fas==='jobbar')return [nr,U.sc.stopp[U.si].scen?11:U.sc.stopp[U.si].typ==='nod'?10:9,r(h.x),r(h.z),Math.round(h.t0),U.si]
  if(h?.fas==='fest')return nu()-h.t0<h.hela?[nr,h.slut?12:8,r(h.x),r(h.z),Math.round(h.t0),r(h.a)]:0
  if(U.steg==='hem'||!U.sc)return 0
  if(U.sc.vagn&&U.steg==='kor')return h?.fas==='flog'||h?.fas==='gar'?[nr,h.fas==='flog'?15:17,r(h.x),r(h.z),Math.round(h.t0),r(h.a)]:[nr,14,0,0,0,0]
  if(U.sc.volvo&&U.steg==='kor')return h?.krock?0:[nr,20,r(U.kund.x),r(U.kund.z),0,0]
  if(h?.fas==='spyr')return [nr,2,r(h.x),r(h.z),Math.round(h.t0),r(h.a)]
  if(U.sc.springer&&h?.t0&&nu()>h.t0&&nu()-h.t0<(SPRING+3)*1000)return [nr,3,r(h.x),r(h.z),Math.round(h.t0),0]
  if(U.steg==='kor'&&U.sc.stopp?.[U.si]?.scen)return [nr,13,0,0,0,U.si]   // William 0.274
  if(U.sc.vinglar&&iMin)return [nr,h?.fas==='bil'?4:5,0,0,0,0]
  return 0},
 rita(min_,P,dt,hemma_){
  if(!A||!globalThis.KVscene||!globalThis.KVrider)return;if(!pool)skapaPool()
  const andra=globalThis.KVM?.spelare||[];grinden([min_,...andra.map(o=>o.th)].filter(q=>q&&q[1]>=11).map(q=>[TAXISC[q[0]],q]),t0=>(nu()-t0)/1000)   // William 0.274
  hemma([min_,...andra.map(o=>o.th)].filter(Boolean).map(q=>[TAXISC[q[0]],q]),globalThis.KVJOBB?.U?.kopplad===1,hemma_);kraschTick(P,andra,dt,KK)   // William 0.275
  const kvar=new Set(['jag']),bas={camx:P.x,camz:P.z}
  const E=alla.get('jag')||alla.set('jag',ny()).get('jag')
  rita(E,hemma_?null:min_||null,{...bas,x:P.x,y:max(A.hojd(P.x,P.z),P.alt??-99),z:P.z,a:P.a,vx:P.vx,vz:P.vz},dt)
  for(const o of andra){if(!o.th&&!alla.has(o.id))continue;kvar.add(o.id);let e=alla.get(o.id);if(!e)alla.set(o.id,e=ny());rita(e,hemma_?null:o.th||null,{...bas,...o},dt)}
  for(const [id,e] of alla)if(!kvar.has(id)){dolj(e);rensaSlap(e);e.id='';alla.delete(id);for(const f of e.figs)f?.g.removeFromParent();for(const m of [...e.tags,e.moped,e.spar,e.pol,e.lucka,e.troja,e.hjul,e.tnt])m?.removeFromParent()}
  globalThis.KVNOD?.tick(min(dt,.1),P,slapp,A.ljud)
  pooltick(min(dt,.1))}}
globalThis.KVTAXIH={net:()=>globalThis.KVJOBB?.lage?.()||0,
 // William 0.228: är personen från det här uppdraget ute med någon just nu? (då står hen inte kvar på sin vanliga plats)
 upptagen(id){const n=TAXISC.findIndex(q=>q.id===id),U=globalThis.KVJOBB?.U;return U?.sc?.id===id&&U.steg!=='hem'||(globalThis.KVM?.spelare||[]).some(o=>o.th&&o.th[0]===n)},
 tvatta:s=>Array.isArray(s)&&s.length===6&&s.every(v=>Number.isFinite(+v))&&TAXISC[+s[0]]&&+s[1]>=1&&+s[1]<=20?[+s[0]|0,+s[1]|0,max(-2e4,min(2e4,+s[2])),max(-2e4,min(2e4,+s[3])),+s[4],max(-1e3,min(1e3,+s[5]))]:0}
