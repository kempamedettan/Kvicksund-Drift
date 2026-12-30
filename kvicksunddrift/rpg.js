// Oskar 0.230: RPG med målsökande missiler. Den ligger i SAKER (game.js) och ligger på bänken i förrådet på Grillen (KVRPGPLATS i platser.js).
// Sikta så att ramen blir röd och klicka: missilen följer målet. Utan mål flyger den rakt fram.
//
// Mål skrivs som en kort text, samma hos alla: t12 = trafikbil 12, p5003 = parkerad bil, l<uid> = bil som någon har lämnat,
// s<spelare> = en spelares bil, f3 = plan 3 i flyguppvisningen, j = stridsplanet.
// Online (meddelandet 'rpg'): ['s',nr,x,y,z,dx,dy,dz,mål] när någon skjuter och ['b',nr,mål,x,y,z] när det smäller. Den som sköt avgör
// träffen, alla ritar sin egen missil. Värden flyttar trafikbilen, och ägaren tar bort sin egen lämnade bil.
import * as T from './three.js'
const PAKOPPLAD=false   // Oskar 0.237: RPG:n är avstängd tills vidare. Sätt true för att få tillbaka den, inget annat behöver ändras
const {PI,sin,cos,min,max,abs,hypot,exp,atan2,random}=Math,klamp=(v,a,b)=>max(a,min(b,v))
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)

const LADDA=2.4,LAS=.55                  // sekunder mellan skotten, och hur länge man siktar innan målet är låst
const BIL=380,FLYG=2600                  // hur långt bort man kan låsa på bilar och flygplan
const VRAKTID=14,PARKTID=90              // så länge ligger ett bilvrak kvar, och så länge är en parkerad bil borta (sekunder)
const SKADA=8.5                          // så nära smällen man blir skadad (meter)
const SYNS=1050                          // längre bort ritas allt närmare men lika mycket mindre (kameran ser bara 1300 m)

let A=null,P=null,pa=false,laddT=0,mal='',lasT=0,letT=0,pipT=0,nr=0,kam=null,lyss=false,hud=null,egenRor=null,ror=null
const nu=()=>performance.now(),sikte=V(0,0,1),missiler=new Map(),vrak=[],smallar=[],puffar=[]
const t1=V(),t2=V(),t3=V(),q1=new T.Quaternion(),mx=new T.Matrix4(),UPP=V(0,1,0),FRAM=V(0,0,1),col=new T.Color()
const X=()=>globalThis.KVM?.x,scen=()=>globalThis.KVscene
const mark=(x,z,y)=>max(globalThis.KVfoot?.(x,z,y)??A.hojd(x,z),A.vat(x,z)?A.yta(x,z):-1e9)
const flyger=k=>k[0]==='f'||k==='j'&&globalThis.KVJET.J.y-A.hojd(globalThis.KVJET.J.x,globalThis.KVJET.J.z)>8
const mig=()=>X()?.me||'jag'

// ---------------------------------------------------------------- målen: läget, farten och storleken just nu, eller null om målet är borta
const M={x:0,y:0,z:0,vx:0,vy:0,vz:0,r:2}
const satt=(x,y,z,vx,vy,vz,r)=>Object.assign(M,{x,y,z,vx,vy,vz,r})
const lamnade=()=>(globalThis.KVCARS||[]).concat((globalThis.KVM?.leftRemote||[]).filter(e=>!globalThis.KVtakenUids?.has(e.who+e.uid)))
function var_(k){
 const id=k.slice(1)
 if(k[0]==='t'){const o=A.cars[+id];if(!o||!A.trafik()||o.x>5e4||o.hideUntil>nu())return null
  const K=o.knuff,v=o.speed||0;return satt(o.x,A.bilHojd(o)+.7,o.z,K?K.vx:cos(o.a)*v,0,K?K.vz:sin(o.a)*v,o.kind==='truck'?3.2:2.1)}
 if(k[0]==='p'){const e=(globalThis.KVPARK?.()||[]).find(e=>e.traffic===+id);return e?satt(e.x,A.hojd(e.x,e.z)+(e.level||0)+.7,e.z,0,0,0,2.1):null}
 if(k[0]==='l'){const e=lamnade().find(e=>e.uid===id);return e?satt(e.x,A.hojd(e.x,e.z)+(e.level||0)+.7,e.z,0,0,0,2.1):null}
 if(k[0]==='s'){
  if(id===mig()){const c=P.park;if(!c)return satt(P.x,mark(P.x,P.z,1e3)+.7,P.z,P.vx,0,P.vz,2.2);return !c.gone&&!P.loan&&abs(c.x)<1e5?satt(c.x,A.hojd(c.x,c.z)+(c.level||0)+.7,c.z,0,0,0,2.1):null}
  const r=(globalThis.KVM?.rides||[]).find(r=>r.who===id);if(!r)return null
  return satt(r.x,mark(r.x,r.z,1e3)+.7,r.z,r.vx,0,r.vz,2.2)}
 if(k[0]==='f'){const S=globalThis.KVSHOW;if(!S?.plan(+id,t3))return null;const {x,y,z}=t3;S.plan(+id,t3,.1);return satt(x,y,z,(t3.x-x)*10,(t3.y-y)*10,(t3.z-z)*10,8)}
 if(k==='j'){const J=globalThis.KVJET?.J;return !J||J.flak||J.vem==='jag'?null:satt(J.x,J.y+2,J.z,J.v.x,J.v.y,J.v.z,5.5)}
 return null
}
function alla(){
 const l=[],n=(x,z,r)=>abs(x-P.x)<r&&abs(z-P.z)<r
 if(A.trafik())A.cars.forEach((o,i)=>{if(n(o.x,o.z,BIL))l.push('t'+i)})
 for(const e of globalThis.KVPARK?.()||[])if(n(e.x,e.z,BIL))l.push('p'+e.traffic)
 for(const e of lamnade())if(e.uid&&n(e.x,e.z,BIL))l.push('l'+e.uid)
 for(const r of globalThis.KVM?.rides||[])if(r.who&&n(r.x,r.z,BIL))l.push('s'+r.who)
 l.push('s'+mig(),'j');for(let i=0;i<(globalThis.KVSHOW?.N||0);i++)l.push('f'+i)
 return l
}
const ogon=()=>t2.set(P.x,A.jag()+1.5,P.z)
// skymmer ett hus eller en kulle?
function fri(o,m){const dx=m.x-o.x,dy=m.y-o.y,dz=m.z-o.z,d=hypot(dx,dy,dz),n=min(160,Math.ceil(d/.9))
 for(let i=1;i<n;i++){const k=i/n,x=o.x+dx*k,y=o.y+dy*k,z=o.z+dz*k;if(y>130)return true;if(d*k>2&&d*(1-k)>4&&(A.hojd(x,z)>y+.3||globalThis.KVsolid?.(x,z,y)))return false}
 return true}
function leta(){
 const o=ogon().clone(),l=[]
 for(const k of alla()){const m=var_(k);if(!m)continue
  const dx=m.x-o.x,dy=m.y-o.y,dz=m.z-o.z,d=hypot(dx,dy,dz),luft=flyger(k);if(d<7||d>(luft?FLYG:BIL))continue
  const v=Math.acos(klamp((dx*sikte.x+dy*sikte.y+dz*sikte.z)/d,-1,1));if(v>(luft?.24:.2))continue
  l.push([v+d/(luft?14000:2600)-(k===mal?.05:0),k,{x:m.x,y:m.y,z:m.z}])}
 l.sort((a,b)=>a[0]-b[0]);for(const [,k,m] of l.slice(0,4))if(fri(o,m))return k
 return ''
}

// ---------------------------------------------------------------- RPG:n i handen
const kan=()=>pa&&A.kan()&&!P.swim&&!P.passenger&&!P.bus&&!P.jet&&!P.vaska&&!P.talk
function undan(){if(pa){pa=false;mal='';lasT=0;A.rita()}}
function vaxla(){
 if(pa){undan();return}
 if(!A.kan()||P.swim){A.notify('Kliv ur först · RPG:n använder man till fots');return}
 A.spoUndan();pa=true;laddT=max(laddT,.4);A.rita();A.notify('Sikta på en bil eller ett flygplan · klicka när ramen är röd',4)
}
function klick(){
 if(!pa)return false
 if(!kan())return true
 if(laddT>0)return true
 if(P.camA){P.a+=P.camA;P.camA=0}
 const k=mal&&lasT>=LAS?mal:'',o=ogon(),d=sikte.clone();P.emote=null
 if(k){const m=var_(k);if(m){d.set(m.x-o.x,m.y-o.y,m.z-o.z).normalize();d.y+=.12;d.normalize()}}
 o.x+=cos(P.a)*.9-sin(P.a)*.22;o.z+=sin(P.a)*.9+cos(P.a)*.22
 const id=mig().slice(-6)+(nr++),r=v=>Math.round(v*1000)/1000;laddT=LADDA
 ny(id,o,d,k,true);skicka(['s',id,r(o.x),r(o.y),r(o.z),r(d.x),r(d.y),r(d.z),k])
 return true
}
const skicka=l=>{if(X()?.me)X().send('*','rpg',JSON.stringify(l))}

// ---------------------------------------------------------------- missilen
let geo=null
function delar(){
 if(geo)return geo
 const lam=(c)=>new T.MeshLambertMaterial({color:c,flatShading:true})
 return geo={cyl:new T.CylinderGeometry(1,1,1,7).rotateX(PI/2),kon:new T.ConeGeometry(1,1,7).rotateX(PI/2),lada:new T.BoxGeometry(1,1,1),klot:new T.IcosahedronGeometry(1,0),
  gron:lam(0x4d5a34),mork:lam(0x2a2d26),tra:lam(0x7a5030),spets:lam(0x5d6b3a),brand:new T.MeshLambertMaterial({color:0x1c1917,flatShading:true,side:T.DoubleSide}),eld:new T.MeshBasicMaterial({color:0xffa030,side:T.DoubleSide,fog:false})}
}
const bit=(g,ge,ma,x,y,z,a,b,c)=>{const q=new T.Mesh(ge,ma);q.position.set(x,y,z);q.scale.set(a,b,c);g.add(q);return q}
function missilModell(){const G=delar(),g=new T.Group();g.userData.ingenSno=true
 bit(g,G.cyl,G.gron,0,0,0,.07,.07,.7);bit(g,G.kon,G.spets,0,0,.5,.11,.11,.34);bit(g,G.lada,G.mork,0,0,-.32,.36,.02,.16);bit(g,G.lada,G.mork,0,0,-.32,.02,.36,.16)
 const e=bit(g,G.kon,G.eld,0,0,-.75,.09,.09,-.8);g.userData.eld=e;return g}
function rorModell(){const G=delar(),g=new T.Group();g.userData.ingenSno=true
 bit(g,G.cyl,G.gron,0,0,0,.055,.055,1.15);bit(g,G.cyl,G.tra,0,0,-.05,.072,.072,.42);bit(g,G.kon,G.gron,0,0,-.62,.11,.11,.22)
 bit(g,G.lada,G.mork,0,-.13,.12,.035,.17,.05);bit(g,G.lada,G.mork,0,-.12,-.12,.035,.14,.045);bit(g,G.lada,G.mork,.03,.1,.12,.03,.09,.12)
 const s=new T.Group();bit(s,G.cyl,G.gron,0,0,.66,.05,.05,.2);bit(s,G.kon,G.spets,0,0,.88,.1,.1,.3);g.add(s);g.userData.skott=s;return g}
function ny(id,o,d,k,min_){
 if(missiler.size>24||missiler.has(id))return
 const m={id,k,min:min_,t:0,v:26,p:V(o.x,o.y,o.z),d:V(d.x,d.y,d.z).normalize(),g:missilModell(),puff:0,luft:!!k&&flyger(k),klar:0}
 scen().add(m.g);missiler.set(id,m);ljud('skott',o);for(let i=0;i<8;i++){const u=i%2?1:-1,v=u*(1.5+random()*2.5);puff(o.x-d.x*.9,o.y+(random()-.5)*.2,o.z-d.z*.9,.09+random()*.09,.6+random()*.4,.8,{vx:-d.z*v-d.x*2,vz:d.x*v-d.z*2,vy:random()*.6,broms:3})}
}
function bortMissil(m){scen().remove(m.g);missiler.delete(m.id)}
function flygMissil(m,dt){
 m.t+=dt
 if(m.klar){m.klar+=dt;if(m.klar>2){bortMissil(m);small(m.p.x,m.p.y,m.p.z)}return}   // en annans missil som är framme väntar på hans besked
 const q=m.k?var_(m.k):null;if(m.k&&!q)m.k=''
 m.v=min(m.luft?460:105,m.v+(m.luft?230:75)*dt)
 if(q){
  const h=hypot(q.x-m.p.x,q.z-m.p.z),d=hypot(h,q.y-m.p.y),f=min(1.6,d/max(m.v,60))
  t1.set(q.x+q.vx*f-m.p.x,q.y+q.vy*f+(m.luft?0:klamp((h-16)*.32,0,26))-m.p.y,q.z+q.vz*f-m.p.z).normalize()   // mot bilar: upp i luften och ner uppifrån, över hus och skog
  const s=1-exp(-dt*(m.luft?2.5+m.t*2.4:3+m.t*3));m.d.lerp(t1,s);if(m.d.lengthSq()<1e-4)m.d.copy(t1);m.d.normalize()
 }else{m.d.y-=dt*.05;m.d.normalize()}
 const s=m.v*dt,n=Math.ceil(s/2.5);let slut=false
 for(let i=0;i<n&&!slut;i++){
  m.p.addScaledVector(m.d,s/n)
  if(q&&hypot(q.x+q.vx*dt*i/n-m.p.x,q.y+q.vy*dt*i/n-m.p.y,q.z+q.vz*dt*i/n-m.p.z)<q.r)slut=m.k
  else{const {x,y,z}=m.p;if(y<250&&(y<mark(x,z,y+1.2)||m.t>.04&&globalThis.KVsolid?.(x,z,y)))slut='mark'}}
 if(m.t>14)slut='mark'
 for(m.puff+=s;m.puff>(m.luft&&m.v>200?7:1.7);m.puff-=m.luft&&m.v>200?7:1.7)puff(m.p.x-m.d.x*m.puff,m.p.y-m.d.y*m.puff,m.p.z-m.d.z*m.puff,m.luft&&m.v>200?1.1:.32,1.5,.82)
 if(!slut)return
 if(!m.min){m.klar=.01;m.g.visible=false;return}
 // tog den i marken alldeles intill målet räknas det som en träff
 let k=slut==='mark'?'':slut;if(!k&&q&&hypot(q.x-m.p.x,q.y-m.p.y,q.z-m.p.z)<q.r+1.8)k=m.k
 bortMissil(m);const r=v=>Math.round(v*10)/10;skicka(['b',m.id,k,r(m.p.x),r(m.p.y),r(m.p.z)]);traff(k,m.p.x,m.p.y,m.p.z,'')
}

// ---------------------------------------------------------------- träffen. namn = vem som sköt ('' = jag)
function traff(k,x,y,z,namn){
 const m=k?var_(k):null,id=k.slice(1),jagSkot=!namn
 if(m){x=m.x;y=m.y;z=m.z}
 small(x,y,z);if(jagSkot&&globalThis.KVMACK?.nara(x,z,8))globalThis.KVMACK.antand(true)   // William 0.235
 if(m){
  const fart=[m.vx,m.vz]
  if(k[0]==='t'){const o=A.cars[+id];vrakBil(A.modell(o.kind,o.look??+id),o.x,y-.7,o.z,o.a,fart);A.trafikBort(+id)}
  else if(k[0]==='p'){const e=globalThis.KVPARK().find(e=>e.traffic===+id);vrakBil(A.modell('car',e.traffic),e.x,y-.7,e.z,e.a,fart);e.sprangd=nu()+PARKTID*1000;A.parkNy()}
  else if(k[0]==='l'){const e=lamnade().find(e=>e.uid===id),tr=e.traffic!=null&&e.traffic>=0&&!A.jobbil(e.traffic)
   if(tr)vrakBil(A.modell('car',e.traffic),e.x,y-.7,e.z,e.a,fart)
   if(!e.who)A.minLamnade(e,tr);else if(tr)globalThis.KVtakenUids?.add(e.who+e.uid)}
  else if(k[0]==='s'){const q=globalThis.KVM?.debug.others.get(id)?.s,ln=id===mig()?A.minBil():q&&!q.f&&!q.v&&q.ln>=0&&!A.jobbil(q.ln)?q.ln:-1,a=id===mig()?P.a:q?.a||0
   if(ln>=0)vrakBil(A.modell('car',ln),x,y-.7,z,a,fart);else brinn(id)}
  else if(k[0]==='f'){globalThis.KVSHOW.skjut(+id);fallPlan(x,y,z,m)}
  else if(k==='j')globalThis.KVJET.sprang(jagSkot)
  if(jagSkot)A.notify(flyger(k)||k==='j'?'Flygplanet är nedskjutet':'Bilen sprängdes',2)
 }
 // allt runt om: folk, trafik och jag själv
 globalThis.KVspranger?.(x,z,y,9);A.knuffa(x,z,9)
 if(P.passenger&&k==='s'+P.passenger.who)A.kliv()
 const jy=A.jag(),d=hypot(P.x-x,P.z-z,jy+1-y)
 if(d<SKADA&&P.park&&!P.passenger&&!P.bus&&!P.jet&&!A.home()){const u=(P.x-x)/(d||1),w=(P.z-z)/(d||1),s=1-d/SKADA;A.kasta(u*(3+9*s),w*(3+9*s),3+5*s);A.skada(12+75*s,'sprängd')}
}

// ---------------------------------------------------------------- vrak: brända bilar som slängs upp och landar, och plan som störtar
function brann(g){g.traverse(o=>{if(!o.isMesh&&!o.isSprite)return;if(o.isSprite||(Array.isArray(o.material)?o.material[0]:o.material).transparent)o.visible=false;else o.material=delar().brand})}
function vrakBil(r,x,y,z,a,[vx,vz]){
 const g=r?.m;if(!g)return;if(r.tr)scen().remove(r.tr);brann(g);g.rotation.order='YXZ';g.visible=true
 g.position.set(x,y+.1,z);g.rotation.set(0,-a-PI/2,0)
 vrak.push({g,x,y,z,a,vx:vx*.35+(random()-.5)*2,vy:7.5+random()*2,vz:vz*.35+(random()-.5)*2,sn:(random()<.5?-1:1)*(1.5+random()*1.5),t:0,rok:0,L:2.13,W:.92})
 while(vrak.length>10)scen().remove(vrak.shift().g)
}
function fallPlan(x,y,z,m){
 const g=globalThis.KVJET.kopia();brann(g);g.scale.setScalar(1.5);g.rotation.order='YXZ';g.userData.ingenSno=true;scen().add(g)
 vrak.push({g,plan:true,x,y,z,a:atan2(m.vz,m.vx),vx:m.vx*.55,vy:m.vy*.4,vz:m.vz*.55,sn:2.4,t:0,rok:0,rull:0})
}
// en spelares bil brinner en stund där den står
const brander=new Map()
const brinn=id=>brander.set(id,nu()+9000)
function vrakTick(dt){
 for(const [id,t] of brander){const m=nu()<t&&var_('s'+id);if(!m){brander.delete(id);continue}if(random()<dt*9)rok(m.x+(random()-.5),m.y+.5,m.z+(random()-.5),1)}
 for(let i=vrak.length-1;i>=0;i--){const w=vrak[i];w.t+=dt
  if(w.vy!=null){
   w.vy-=9.81*dt*(w.plan?1.4:1);w.x+=w.vx*dt;w.y+=w.vy*dt;w.z+=w.vz*dt
   const h=mark(w.x,w.z,w.y+2)
   if(w.plan){w.rull+=w.sn*dt;w.g.rotation.set(atan2(w.vy,hypot(w.vx,w.vz)),-w.a-PI/2,w.rull);if(w.y<=h||w.t>40){scen().remove(w.g);vrak.splice(i,1);if(w.y<=h+3)small(w.x,h+1,w.z,1.7);continue}}
   else{w.a+=w.sn*dt;w.g.rotation.set(sin(w.t*4)*.35,-w.a-PI/2,sin(w.t*3)*.5*Math.sign(w.sn))
    if(w.y<=h){w.y=h;if(w.vy<-4){w.vy*=-.22;w.vx*=.5;w.vz*=.5;w.sn*=.4;ljud('duns',w)}else{w.vy=null;w.sank=A.vat(w.x,w.z);const f=(p,q)=>mark(w.x+p,w.z+q,h+1.5),c=cos(w.a),s=sin(w.a);w.g.rotation.set(atan2(f(c*1.3,s*1.3)-f(-c*1.3,-s*1.3),2.6),-w.a-PI/2,atan2(f(-s*.85,c*.85)-f(s*.85,-c*.85),1.7))}}}
  }
  const kvar=VRAKTID-w.t;if(w.sank)w.y-=dt*.9;else if(kvar<1.5)w.y-=dt*1.1
  if(kvar<0&&!w.plan){scen().remove(w.g);vrak.splice(i,1);continue}
  if((w.rok-=dt)<0&&!w.sank){w.rok=w.plan?.05:.13;rok(w.x+(random()-.5)*(w.plan?3:1.2),w.y+.8,w.z+(random()-.5)*(w.plan?3:1.2),w.plan?2.6:1)}
  stall(w.g,w.x,w.y+(w.plan?0:.1),w.z,w.plan?1.5:1)}
}
// ställer något på sin plats, eller närmare och mindre om det är längre bort än kameran ser
function stall(g,x,y,z,s=1){const C=kam?.position;let k=1;if(C){k=min(1,SYNS/(hypot(x-C.x,y-C.y,z-C.z)||1));if(k<1){x=C.x+(x-C.x)*k;y=C.y+(y-C.y)*k;z=C.z+(z-C.z)*k}}g.position.set(x,y,z);g.scale.setScalar(s*k)}

// ---------------------------------------------------------------- rök, eld och smällar: kantiga klumpar som ritas tillsammans
const MAXP=900;let moln=null,eldar=null
function puff(x,y,z,r,liv,ljus,o={}){if(puffar.length>=MAXP)puffar.shift();puffar.push({x,y,z,r,liv,t:0,ljus,vx:0,vy:.5,vz:0,vax:1.6,v:random()*6,...o})}
const rok=(x,y,z,k)=>{puff(x,y,z,(.22+random()*.16)*k,2.4,.14+random()*.1,{vy:2.4+random(),vax:1.7,vx:.5+random()*.4});if(random()<.7)puff(x,y-.3,z,.42*k,.55,0,{eld:1,vy:2,vax:.3})}
function small(x,y,z,k=1){
 for(let i=0;i<16;i++){const a=random()*2*PI,v=(3+random()*8)*k;puff(x,y,z,(.7+random())*k,.5+random()*.45,0,{eld:1,vx:cos(a)*v,vz:sin(a)*v,vy:(2+random()*9)*k,broms:2.4,vax:1.3})}
 for(let i=0;i<26;i++){const a=random()*2*PI,v=(2+random()*6)*k;puff(x,y+.5,z,(.35+random()*.5)*k,1.6+random()*1.8,.16+random()*.2,{vx:cos(a)*v,vz:sin(a)*v,vy:(2+random()*8)*k,broms:1.6,vax:1.5})}
 for(let i=0;i<12;i++){const a=random()*2*PI,v=(6+random()*12)*k;puff(x,y,z,.1+random()*.14,1.2+random(),.05,{vx:cos(a)*v,vz:sin(a)*v,vy:(5+random()*9)*k,tung:1,vax:0})}
 smallar.push({x,y,z,k,t:0});ljud('small',{x,y,z},k)
}
function ritaPuffar(dt){
 if(!moln){if(!puffar.length)return
  const ny_=m=>{const q=new T.InstancedMesh(delar().klot,m,MAXP);q.frustumCulled=false;q.userData.ingenSno=true;q.setColorAt(0,col.set(0xffffff));scen().add(q);return q}
  moln=ny_(new T.MeshLambertMaterial({color:0xffffff,flatShading:true}));eldar=ny_(new T.MeshBasicMaterial({color:0xffffff,fog:false}))}
 const C=kam.position;let n=0,e=0
 for(let i=puffar.length-1;i>=0;i--){const p=puffar[i];p.t+=dt;if(p.t>=p.liv){puffar.splice(i,1);continue}
  const u=p.t/p.liv,b=p.broms?exp(-dt*p.broms):1;p.vx*=b;p.vz*=b;p.vy=p.tung?p.vy-9.8*dt:p.vy*b;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
  // klumparna växer och krymper sedan bort, så slipper de vara genomskinliga
  let r=p.r*(1+p.vax*u)*(u>.55?1-(u-.55)/.45:1),k=min(1,SYNS/(hypot(p.x-C.x,p.y-C.y,p.z-C.z)||1));r*=k
  q1.setFromAxisAngle(UPP,p.v+p.t*.8);mx.compose(t1.set(C.x+(p.x-C.x)*k,C.y+(p.y-C.y)*k,C.z+(p.z-C.z)*k),q1,t3.setScalar(max(r,.001)))
  if(p.eld){eldar.setMatrixAt(e,mx);eldar.setColorAt(e++,col.setRGB(1,.85-.65*u,.45*(1-u)*(1-u)))}else{moln.setMatrixAt(n,mx);moln.setColorAt(n++,col.setScalar(p.ljus))}}
 for(const [q,a] of [[moln,n],[eldar,e]]){q.count=a;q.visible=a>0;q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}
}
// ljusblixten vid en smäll
let blixt=null
function ritaBlixt(dt){
 if(!smallar.length){if(blixt)blixt.visible=false;return}
 blixt||=(()=>{const q=new T.Mesh(delar().klot,new T.MeshBasicMaterial({color:0xfff3c8,transparent:true,depthWrite:false,fog:false}));q.userData.ingenSno=true;scen().add(q);return q})()
 for(const s of smallar)s.t+=dt;while(smallar.length&&smallar[0].t>.22)smallar.shift()
 const s=smallar.at(-1);blixt.visible=!!s;if(s){const u=s.t/.22;stall(blixt,s.x,s.y,s.z,(2+u*5)*s.k);blixt.material.opacity=1-u}
}

// ---------------------------------------------------------------- ljuden räknas fram, svagare och senare ju längre bort
let brus=null
function ljud(typ,p,k=1){
 const S=A.ljud(),ac=S?.ac;if(!ac||!S.out)return
 if(!brus){brus=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=brus.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}
 const C=kam?.position||p,d=hypot(p.x-C.x,p.y-C.y,p.z-C.z),t=ac.currentTime+min(3,d/340),[langd,f0,f1,styrka]={skott:[.9,3200,500,.4],small:[2.6,1500,80,.95*k],duns:[.35,420,90,.4]}[typ],v=styrka/(1+(d/(typ==='small'?130:45))**2)
 if(v<.004)return
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=brus;f.type='lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+langd*.8)
 g.gain.setValueAtTime(.0001,ac.currentTime);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+langd);n.connect(f).connect(g).connect(S.out);n.start(t,random()*.3);n.stop(t+langd+.05)
}
function pip(f,l){const S=A.ljud(),ac=S?.ac;if(!ac||!S.out)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0005,t+l);o.connect(g).connect(S.out);o.start(t);o.stop(t+l+.02)}

// ---------------------------------------------------------------- siktet på skärmen
function byggHud(){
 const st=document.createElement('style');st.textContent=`#rpg{position:fixed;inset:0;pointer-events:none;z-index:4}#rpg[hidden],#rpg [hidden]{display:none}
#rpg .kors{position:absolute;left:0;top:0;width:26px;height:26px;margin:-13px;border:2px solid #ffffffb0;border-radius:50%}#rpg .kors:after{content:'';position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:#fff}
#rpg .ram{position:absolute;left:0;top:0;width:58px;height:58px;margin:-29px;color:#ffd84a;background:linear-gradient(currentColor,currentColor) 0 0/16px 3px,linear-gradient(currentColor,currentColor) 0 0/3px 16px,linear-gradient(currentColor,currentColor) 100% 0/16px 3px,linear-gradient(currentColor,currentColor) 100% 0/3px 16px,linear-gradient(currentColor,currentColor) 0 100%/16px 3px,linear-gradient(currentColor,currentColor) 0 100%/3px 16px,linear-gradient(currentColor,currentColor) 100% 100%/16px 3px,linear-gradient(currentColor,currentColor) 100% 100%/3px 16px;background-repeat:no-repeat}
#rpg .ram.last{color:#ff3b2a}#rpg .ram span{position:absolute;left:50%;top:62px;transform:translateX(-50%);font:600 14px UI,Arial;white-space:nowrap;text-shadow:0 1px 3px #000}`
 document.head.append(st);hud=document.createElement('div');hud.id='rpg';hud.hidden=true;hud.innerHTML='<div class="kors"></div><div class="ram"><span></span></div>'
 document.getElementById('hud').append(hud);hud.kors=hud.children[0];hud.ram=hud.children[1];hud.text=hud.ram.firstChild
}
function paSkarmen(el,x,y,z){t1.set(x,y,z).project(kam);const syns=t1.z<1&&abs(t1.x)<1.05&&abs(t1.y)<1.05;el.hidden=!syns;if(syns)el.style.transform=`translate(${((t1.x+1)/2*innerWidth).toFixed(1)}px,${((1-t1.y)/2*innerHeight).toFixed(1)}px)`+(el===hud.ram?` scale(${(1.7-.7*min(1,lasT/LAS)).toFixed(2)})`:'');return syns}
function hudTick(){
 const syns=kan();if(!hud){if(!syns)return;byggHud()}
 hud.hidden=!syns;if(!syns)return
 const o=ogon(),m=mal&&var_(mal);hud.kors.style.opacity=laddT>0?.35:1
 paSkarmen(hud.kors,o.x+sikte.x*300,o.y+sikte.y*300,o.z+sikte.z*300)
 if(!m){hud.ram.hidden=true;return}
 const last=lasT>=LAS;hud.ram.className='ram'+(last?' last':'')
 if(paSkarmen(hud.ram,m.x,m.y,m.z)){const d=hypot(m.x-P.x,m.y-A.jag(),m.z-P.z),s=(laddT>0?'Laddar':last?'Låst':'Låser')+' · '+(d<1000?Math.round(d/5)*5+' m':(d/1000).toFixed(1).replace('.',',')+' km');if(hud.text.textContent!==s)hud.text.textContent=s}
}

// ---------------------------------------------------------------- figurerna: röret på högra axeln
const armar=b=>b.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a)   // life.js och world.js har olika ordning: [arm,underarm,sida]
function hall(b,visa,skott){
 if(!visa){if(b.rpg)b.rpg.visible=false;return}
 if(!b.rpg){b.rpg=rorModell();b.rpg.position.set(-.2,1.5,.12);b.g.add(b.rpg)}
 b.rpg.visible=true;b.rpg.userData.skott.visible=skott
 for(const [o,u,k] of armar(b)){if(k<0){o.rotation.set(-.95,0,-.05);u.rotation.set(-1.25,0,0)}else{o.rotation.set(-1.3,-.55,-.1);u.rotation.set(-.55,0,0)}}
}
const egen=b=>{if(pa||b.rpg)hall(b,pa&&!!P.park&&!P.swim&&!P.passenger&&!P.bus&&!P.jet&&!P.emote&&!P.rag&&!(P.knock>0)&&!P.boj&&!globalThis.KVselfie?.(),laddT<=.5)}
const annan=(b,s)=>{if(s.rp||b.rpg)hall(b,!!s.rp&&!!s.f&&!s.em&&!s.ra&&!s.sw,s.rp===1)}
const net=()=>pa&&P.park?laddT<=.5?1:2:0,tvatta=v=>PAKOPPLAD&&(v===1||v===2)?v:0
function forstaPerson(){   // röret syns i kanten av bilden när man ser ur gubbens ögon
 const syns=kan()&&(P.eye||P.closeCam);if(!egenRor){if(!syns)return;egenRor=rorModell();scen().add(egenRor)}
 egenRor.visible=syns;if(!syns)return
 t1.set(.27,-.2,-.45).applyQuaternion(kam.quaternion);egenRor.position.copy(kam.position).add(t1);egenRor.quaternion.copy(kam.quaternion).multiply(q1.setFromAxisAngle(UPP,PI));egenRor.userData.skott.visible=laddT<=.5
}

// ---------------------------------------------------------------- saken på bänken i Grillens förråd
const PLATS=()=>PAKOPPLAD?globalThis.KVRPGPLATS:null
const nara=()=>!!PLATS()&&!!P.park&&!P.passenger&&!P.jet&&!P.bus&&!P.swim&&hypot(P.x-PLATS().sx,P.z-PLATS().sz)<1.55
const LABEL='Ta RPG:n'
const label=()=>nara()&&!A.har('rpg')?LABEL:''
function use(l){if(l!==LABEL)return false
 const i=A.ge('rpg');if(i<0)A.notify('Hotbaren är full');else A.notify('RPG:n ligger i hotbaren · tryck '+(i+1)+' för att ta fram den',4)
 return true}
function byggSaken(){
 ror=rorModell();ror.position.set(PLATS().x,PLATS().y,PLATS().z);ror.rotation.set(0,PLATS().yaw,1.45,'YXZ');scen().add(ror)   // ligger på sidan
}

// ---------------------------------------------------------------- nätet
function lyssna(){
 if(lyss||!X()?.on)return;lyss=true
 X().on(d=>{
  if(d.k!=='rpg'||d.from===X().me)return
  let l;try{l=JSON.parse(d.text)}catch{return}
  if(!Array.isArray(l)||typeof l[1]!=='string'||l[1].length>20)return
  const id=d.from.slice(-6)+':'+l[1],kod=v=>typeof v==='string'&&/^([tpf]\d{1,5}|l[a-z0-9]{1,10}|s[\w-]{1,80}|j|)$/.test(v)?v:null
  if(l[0]==='s'&&l.length===9){const v=l.slice(2,8),k=kod(l[8]);if(k==null||!v.every(q=>Number.isFinite(q)&&abs(q)<2e4))return;ny(id,V(v[0],v[1],v[2]),V(v[3],v[4],v[5]),k,false)}
  else if(l[0]==='b'&&l.length===6){const v=l.slice(3),k=kod(l[2]);if(k==null||!v.every(q=>Number.isFinite(q)&&abs(q)<2e4))return;const m=missiler.get(id);if(m)bortMissil(m);traff(k,...v,d.name||'Någon')}
 })
}

// ---------------------------------------------------------------- varje bildruta, när kameran står rätt (world.js)
let sist=0
function frame(cam,menu){
 if(!A)return
 // William 0.275: röken och elden används av macken också, så de ritas även när RPG:n är avstängd
 if(!PAKOPPLAD){if(!puffar.length&&!smallar.length&&!moln?.visible&&!eldar?.visible&&!blixt?.visible){sist=0;return}kam=cam;const t=nu(),dt=min(.1,(t-(sist||t))/1000);sist=t;cam.updateMatrixWorld();ritaPuffar(dt);ritaBlixt(dt);return}
 kam=cam;const t=nu(),dt=min(.1,(t-(sist||t))/1000);sist=t;lyssna()
 if(PLATS()){const n=hypot(P.x-PLATS().x,P.z-PLATS().z)<60;if(n&&!ror)byggSaken();if(ror)ror.visible=n&&!A.har('rpg')}
 cam.updateMatrixWorld();laddT=max(0,laddT-dt)
 if(kan()&&!menu){
  if(P.camA){const k=1-exp(-dt*7),v=P.camA*k;P.a+=v;P.camA-=v;if(abs(P.camA)<.002)P.camA=0}   // gubben vänder sig dit man siktar, kameran står kvar
  sikte.set(0,0,-1).applyQuaternion(cam.quaternion);if(!P.eye&&!P.closeCam){sikte.y+=.1;sikte.normalize()}
  if((letT-=dt)<0){letT=.1;const k=leta();if(k!==mal){mal=k;lasT=0}}
  if(mal){const f=lasT;lasT+=dt;if(f<LAS&&lasT>=LAS)pip(1500,.16);else if(lasT<LAS&&(pipT-=dt)<0){pipT=.14;pip(900,.05)}}
 }else{mal='';lasT=0}
 for(const m of [...missiler.values()]){flygMissil(m,dt)
  if(missiler.has(m.id)&&!m.klar){stall(m.g,m.p.x,m.p.y,m.p.z,m.luft?1.6:1.15);m.g.quaternion.setFromUnitVectors(FRAM,m.d);m.g.userData.eld.scale.z=-(.6+random()*.5)}}
 vrakTick(dt);ritaPuffar(dt);ritaBlixt(dt);hudTick();forstaPerson()
}

export const RPG=globalThis.KVRPG={PAKOPPLAD,
 init(a){A=a;P=a.P},frame,klick,vaxla,undan,label,use,egen,annan,net,tvatta,LABEL,
 minBil:()=>A.minBil(),fx:{puff,small,rok},   // William 0.235: röken och elden används av macken också
 vald:id=>pa&&id==='rpg',
 // Oskar 0.250: en raket från ett eget bygge träffade en bil rakt på ('t'+trafikbilens nummer eller 's'+spelaren)
 nara(x,y,z){let b=null,l=2.9;for(const k of alla())if('tpl'.includes(k[0])){const m=var_(k),d=m?hypot(m.x-x,m.y-y,m.z-z):9;if(d<l){l=d;b=k}}if(b)this.bil(b)},
 bil(k){const m=var_(k);if(!m)return;const r=v=>Math.round(v*10)/10,[x,y,z]=[m.x,m.y,m.z];skicka(['b','v'+Math.floor(random()*1e6).toString(36),k,r(x),r(y),r(z)]);traff(k,x,y,z,'')},
 // vraken som hinder: trafiken köar bakom dem och bilar studsar mot dem
 vrak:()=>vrak.filter(w=>!w.plan&&w.vy==null&&!w.sank),
 kroppar:(x,z,r)=>vrak.filter(w=>!w.plan&&w.vy==null&&!w.sank&&abs(w.x-x)<r&&abs(w.z-z)<r).map(w=>({e:{uid:'vrak',level:max(0,w.y-A.hojd(w.x,w.z))},x:w.x,z:w.z,a:w.a,vx:0,vz:0,w:0,m:1500,L:w.L,W:w.W,knuff(vx,vz){w.x+=vx*.05;w.z+=vz*.05}})),
 _test:{missiler,vrak,puffar,var_,alla,get mal(){return mal},get lasT(){return lasT},skjut(k){lasT=9;mal=k;laddT=0;return klick()},traff}}
