// William 0.181: händelserna i taxiuppdragen. Allt här syns hos alla spelare: kunderna som väntar med namnskyltar, den kraschade
// mopeden, den som måste ut och spy, den som springer efter bilen och bubblorna ur munnen.
// Varje spelare skickar bara ett litet läge (th i world.js): [uppdragets nummer, fas, x, z, när det började, riktning]. Resten räknar alla ut själva.
// fas 1 = kunden väntar, 2 = spyr vid vägen, 3 = någon springer efter bilen, 4 = åker i en nedspydd bil, 5 = åker och bubblar
// Det här kan ett uppdrag i taxi.js ha: vinglar (gröna bubblor och ostadig), spyr (måste stanna på vägen), moped (kraschad moped),
// springer:[namn, kläder, [repliker]] (någon springer efter bilen när man kör iväg)
import * as T from './three.js'
import {TAXISC} from './taxi.js'
const {sin,cos,min,max,hypot,atan2,random}=Math
export const nu=()=>globalThis.KVM?.now?.()??Date.now()
const GRON=[0x7fd13b,0x9be04a,0x5fae2c],SPYTID=10,SPRING=9
let A=null

// ---------------------------------------------------------------- bubblor, spya och rök: en enda pool
const MAX=170,prick=[],dummy=new T.Object3D(),farg=new T.Color()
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
 const f=E.figs[i]??=globalThis.KVrider?.();if(!f)return null
 const tag=E.tags[i]??=skylt(),k=JSON.stringify(q);if(f.klader!==k){f.klader=k;f.dress(q[1])}
 f.g.scale.setScalar(q[2]||1);f.g.visible=true;tag.satt(namn);tag.visible=true;return f}
const stallTag=(E,i,d=0)=>{const p=E.figs[i].g.position;E.tags[i].position.set(p.x,p.y+2.15*E.figs[i].g.scale.y-d,p.z)}
const ben=(f,v)=>{f.legs?.forEach((l,i)=>{l[0].rotation.x=v*(i?1:-1);l[1].rotation.x=Math.abs(v)*.7})}
function dolj(E){for(const f of E.figs)if(f)f.g.visible=false;for(const t of E.tags)if(t)t.visible=false;if(E.moped)E.moped.visible=false;if(E.spar)E.spar.visible=false;if(E.pol)E.pol.visible=false;E.spring=null;E.rep=0}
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
function rita(E,q,agare,dt){   // q: läget (null = inget), agare: {x,y,z,a,vx,vz} för bilen
 const sc=q&&TAXISC[q[0]];if(!sc){if(E.id){dolj(E);E.id=''}return}
 const id=q[0]+'.'+q[1];if(E.id!==id){dolj(E);E.id=id;E.t=0}
 const [,fas,kx,kz,t0,dir]=q,t=performance.now()/1000,sek=(nu()-t0)/1000
 if(fas===1){
  if(hypot(agare.camx-kx,agare.camz-kz)>260){dolj(E);return}
  sc.folk.slice(0,4).forEach((p,i)=>{const f=gubbe(E,i,p,p[0]);if(!f)return
   const [dx,dz]=[[0,0],[.85,.2],[-.8,.35],[.1,.95]][i],x=kx+dx,z=kz+dz,titta=atan2(agare.x-x,agare.z-z);ben(f,0)
   if(!sc.vinglar){f.g.position.set(x,A.hojd(x,z),z);f.g.rotation.set(0,titta,0,'XYZ')}
   else{const vx=x+sin(t*.9)*.7+sin(t*2.3)*.2,vz=z+cos(t*.7)*.6;f.g.position.set(vx,A.hojd(vx,vz),vz);f.g.rotation.set(sin(t*1.7)*.13,titta+sin(t*.8)*1.1,sin(t*2.1)*.24,'YXZ')   // Oskar 0.173: vinglar runt och svajar
    E.t-=dt;if(E.t<=0){E.t=.28;const r=f.g.rotation.y;bubbla(vx+sin(r)*.3,f.g.position.y+1.5,vz+cos(r)*.3)}}
   stallTag(E,i,-(i%2)*.4)})   // varannan skylt högre upp, så att de inte täcker varandra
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
 }else{   // 4 och 5: bubblorna kommer ut ur bilen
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
 init(a){A=a},SPYTID,
 borja(U,x,z){   // kunden har hoppat in
  U.h={fas:'',t:0,hela:max(1,hypot(U.mal.x-x,U.mal.z-z))};if(U.sc.springer)Object.assign(U.h,{x,z,t0:nu()+1200})},
 // iMin: sitter jag i taxin, still: står den still. Ger true när klockan ska stå still.
 tick(U,P,dt,iMin,still,sag){
  const h=U.h;if(!h||!U.sc.spyr)return false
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
 ute:U=>U.h?.fas==='spyr',
 rubrik(U){const h=U.h;return h?.fas==='stanna'?['Stanna bilen!',U.folk[0][0]+' mår illa · '+Math.ceil(h.t)+' s']:h?.fas==='spyr'?['Vänta på att Oskar spyr klart',Math.ceil(h.t)+' s']:null},
 lage(U,nr,iMin){   // det de andra behöver veta
  if(!U||nr<0)return 0
  const r=v=>Math.round(v*100)/100,h=U.h
  if(U.steg==='hamta')return [nr,1,r(U.kund.x),r(U.kund.z),0,0]
  if(h?.fas==='spyr')return [nr,2,r(h.x),r(h.z),Math.round(h.t0),r(h.a)]
  if(U.sc.springer&&h?.t0&&nu()>h.t0&&nu()-h.t0<(SPRING+3)*1000)return [nr,3,r(h.x),r(h.z),Math.round(h.t0),0]
  if(U.sc.vinglar&&iMin)return [nr,h?.fas==='bil'?4:5,0,0,0,0]
  return 0},
 rita(min_,P,dt,hemma){
  if(!A||!globalThis.KVscene||!globalThis.KVrider)return;if(!pool)skapaPool()
  const andra=globalThis.KVM?.spelare||[],kvar=new Set(['jag']),bas={camx:P.x,camz:P.z}
  const E=alla.get('jag')||alla.set('jag',ny()).get('jag')
  rita(E,hemma?null:min_||null,{...bas,x:P.x,y:max(A.hojd(P.x,P.z),P.alt??-99),z:P.z,a:P.a,vx:P.vx,vz:P.vz},dt)
  for(const o of andra){if(!o.th&&!alla.has(o.id))continue;kvar.add(o.id);let e=alla.get(o.id);if(!e)alla.set(o.id,e=ny());rita(e,hemma?null:o.th||null,{...bas,...o},dt)}
  for(const [id,e] of alla)if(!kvar.has(id)){dolj(e);e.id='';alla.delete(id);for(const f of e.figs)f?.g.removeFromParent();for(const m of [...e.tags,e.moped,e.spar,e.pol])m?.removeFromParent()}
  pooltick(min(dt,.1))}}
globalThis.KVTAXIH={net:()=>globalThis.KVJOBB?.lage?.()||0,
 tvatta:s=>Array.isArray(s)&&s.length===6&&s.every(v=>Number.isFinite(+v))&&TAXISC[+s[0]]&&+s[1]>=1&&+s[1]<=5?[+s[0]|0,+s[1]|0,max(-2e4,min(2e4,+s[2])),max(-2e4,min(2e4,+s[3])),+s[4],max(-1e3,min(1e3,+s[5]))]:0}
