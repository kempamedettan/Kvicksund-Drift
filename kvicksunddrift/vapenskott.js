// Oskar 0.250: skotten från de egna vapnen: kulor, strålar, raketer, pulsbollar, klusterbomber, minor och eld på marken. Samma motor i spelet
// (vapen.js) och på skjutbanan (vapensmedja.js). Det som skiljer är världen V som man skickar in:
//  scen()                      scenen allt ritas i
//  stral(o,d,max,start,kort)   det första strålen träffar: {t,sort:'luft'|'mur'|annat,huvud}. kort: bara en liten bit, för det som flyger
//  golv(x,z,y)                 marken under punkten
//  vand(p,d)                   ny riktning när något studsar i punkten p
//  nara(x,y,z,m,f)             f(q,x,y,z) för alla som kan träffas inom m meter (inte en själv)
//  ge(w,q,k,d,o)               målet q får k gånger vapnets skada. o={knuff:[x,y,z],huvud,ren}
//  sjalv(w,p,r,k)              min egen smäll i punkten p
//  plats(q)                    var målet är nu [x,y,z] eller null (klister och bumerang), q='jag' = den som skjuter
//  ljud(sort,p,w)              'smäll'|'studs'|'klick'|'zap'
//  mal(id)                     dit den som styr pekar (id=null: jag själv)
// Den som skjuter avgör träffarna. Hos de andra flyger samma skott (egen=false) utan att någon skadas.
import * as T from './three.js'
const {PI,sin,cos,min,max,hypot,exp,random}=Math,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UPP=V3(0,1,0)
const MAXSKOTT=70,MAXFX=260
// samma slump hos alla, från skottets nummer
const slump=f=>{let a=(f*2654435761)>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}

const G={},geo=()=>G.kub?G:Object.assign(G,{kub:new T.BoxGeometry(1,1,1),kula:new T.IcosahedronGeometry(1,2),grov:new T.IcosahedronGeometry(1,0),ror:new T.CylinderGeometry(1,1,1,12).rotateX(PI/2),kon:new T.ConeGeometry(1,1,12).rotateX(PI/2),ring:new T.TorusGeometry(1,.06,6,36).rotateX(PI/2)})
const mats=new Map(),mat=(c,op=1,add=false)=>{const id=c+op+add;if(!mats.has(id))mats.set(id,new T.MeshBasicMaterial({color:c,transparent:op<1||add,opacity:op,depthWrite:op===1&&!add,blending:add?T.AdditiveBlending:T.NormalBlending}));return mats.get(id)}
const lam=new Map(),lamb=c=>{if(!lam.has(c))lam.set(c,new T.MeshLambertMaterial({color:c}));return lam.get(c)}
const nat=(g,m,s=1)=>{const o=new T.Mesh(g,m);if(typeof s==='number')o.scale.setScalar(s);else o.scale.set(...s);o.frustumCulled=false;return o}
const ljusare=(c,k)=>'#'+new T.Color(c).lerp(new T.Color('#fff'),k).getHexString()

export function motor(V){
 const l=[],eldar=[],fx=[],t0=V3(),t1=V3();let nr=0
 const till=(o,liv,upp)=>{const s=V.scen();if(!s)return;if(fx.length>=MAXFX)V.scen().remove(fx.shift().o);s.add(o);fx.push({o,t:0,liv,upp})}
 // ---------------------------------------------------------------- det som syns
 function puff(p,c,r,liv=.35,o={}){const m=nat(o.g||geo().grov,mat(c,o.op||1,!!o.add),.001);m.position.copy(p);m.rotation.set(random()*6,random()*6,0);const v=o.v||V3();till(m,liv,(q,k,dt)=>{q.position.addScaledVector(v,dt);if(o.tyngd)v.y-=o.tyngd*dt;q.scale.setScalar(max(.001,r*(o.vax?Math.sqrt(k)*(1-k**3):1-k)))})}
 function streck(a,b,c,w=.014,liv=.09,add=false){const d=a.distanceTo(b);if(d<.2)return;const m=nat(geo().kub,mat(c,add?.55:.85,add),[w,w,d]);m.position.copy(a).lerp(b,.5);m.lookAt(b);till(m,liv,(q,k)=>{q.scale.x=q.scale.y=max(.0005,w*(1-k))})}
 function stralen(a,b,c,w,liv=.12){const d=a.distanceTo(b);for(const [col,s,add] of [[ljusare(c,.75),1,false],[c,2.6,true]]){const m=nat(geo().ror,mat(col,add?.5:1,add),[w*s,w*s,d]);m.position.copy(a).lerp(b,.5);m.lookAt(b);till(m,liv,(q,k)=>{q.scale.x=q.scale.y=max(.0005,w*s*(1-k*k)*(1+.25*sin(random()*6)))})}puff(b,c,w*6,.18,{add:true,op:.6})}
 function blixt(a,b,c){let f=a.clone();const n=max(3,min(9,a.distanceTo(b)/.6|0));for(let i=1;i<=n;i++){const p=a.clone().lerp(b,i/n);if(i<n)p.add(V3((random()-.5)*.5,(random()-.5)*.5,(random()-.5)*.5));streck(f,p,ljusare(c,.5),.04,.2);f=p}}
 function plus(p,c){for(let i=0;i<4;i++){const g=new T.Group();g.add(nat(geo().kub,mat(c),[.05,.16,.05]),nat(geo().kub,mat(c),[.16,.05,.05]));g.position.set(p.x+(random()-.5)*.7,p.y+random()*.6,p.z+(random()-.5)*.7);till(g,.9,(q,k,dt)=>{q.position.y+=dt*1.3;q.rotation.y+=dt*3;q.scale.setScalar(max(.001,1-k*k))})}}
 function small(p,r,w,liten){
  const c=w.c,lj=ljusare(c,.7);V.ljud?.('smäll',p,w,r)
  {const m=nat(geo().kula,new T.MeshBasicMaterial({color:lj,transparent:true,depthWrite:false}),.01);m.position.copy(p);till(m,.13,(q,k)=>{q.scale.setScalar(r*.62*(.4+.6*k));q.material.opacity=1-k*k});m.userData.egen=true}
  {const m=nat(geo().kula,new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}),.01);m.position.copy(p);m.userData.egen=true;till(m,.42,(q,k)=>{q.scale.setScalar(r*(.3+.7*Math.sqrt(k)));q.material.opacity=.75*(1-k)**1.5})}
  {const m=nat(geo().ring,mat(lj,.8),.01);m.position.copy(p);till(m,.4,(q,k)=>{q.scale.set(r*1.5*Math.sqrt(k),r*(1-k)*2,r*1.5*Math.sqrt(k))})}
  const n=liten?6:13;for(let i=0;i<n;i++){const u=random()*2*PI,h=random(),f=r*(1.6+random()*2);puff(p,i%3?c:lj,r*.12*(.6+random()),.45+random()*.5,{v:V3(cos(u)*f,h*f*1.3+1,sin(u)*f),tyngd:11,g:i%2?geo().kub:geo().grov})}
  if(!w.snall)for(let i=0;i<(liten?3:7);i++)puff(p.clone().add(V3((random()-.5)*r,random()*r*.5,(random()-.5)*r)),i%2?'#4b4744':'#2f2d2c',r*(.22+random()*.2),.9+random()*.8,{vax:true,op:.55,v:V3((random()-.5)*.8,1+random()*1.5,(random()-.5)*.8)})
  if(w.laddning==='blixt')for(let i=0;i<5;i++){const u=random()*2*PI;blixt(p,p.clone().add(V3(cos(u)*r*1.2,(random()-.2)*r,sin(u)*r*1.2)),c)}
  if(w.laddning==='hela')plus(p,c)
 }

 // ---------------------------------------------------------------- träffarna
 const levande=q=>q.sort!=='mur'&&q.sort!=='luft'
 // en direkt träff. Blixt hoppar vidare till dem som står närmast
 function traff(w,q,p,k,d,o={}){
  const hv=q.huvud&&!w.snall?w.huvud:1;V.ge(w,q,k*hv,d,{huvud:hv>1,...o});if(w.laddning==='hela')plus(p,w.c)
  if(w.kedja&&!o.ren){const tagna=[id(q)];let f=p.clone(),n=w.kedja;const nasta=()=>{let b=null;V.nara(f.x,f.y,f.z,7,(a,x,y,z)=>{const s=hypot(x-f.x,z-f.z);if(!tagna.includes(id(a))&&(!b||s<b.s))b={a,s,p:V3(x,y+1.1,z)}});if(!b)return;tagna.push(id(b.a));blixt(f,b.p,w.c);V.ge(w,b.a,k*.4,d,{ren:true});f=b.p;if(--n>0)nasta()};nasta()}
 }
 const id=q=>q.sort+(q.id??'')+(q.slag||'')+(q.nr??'')
 function explodera(s,q){
  const w=s.w,p=s.x,r=s.r;bort(s);small(p,r,w,!!s.barn);if(s.egen&&!s.barn)V.bil?.(p,w,s.k||1)
  if(s.egen){
   if(q)traff(w,q,p,s.k,s.vel.clone().normalize(),{knuff:[s.vel.x*.1,3,s.vel.z*.1]})
   V.nara(p.x,p.y,p.z,r,(a,x,y,z)=>{if(q&&id(a)===id(q))return;const dx=x-p.x,dy=y+.9-p.y,dz=z-p.z,h=hypot(dx,dy,dz);if(h>r)return;const u=1-h/r,f=hypot(dx,dz)||1;V.ge(w,a,s.k*(.35+.65*u),V3(dx/f,0,dz/f),{knuff:[dx/f*(3+8*u),2.5+4*u,dz/f*(3+8*u)]})})
   V.sjalv?.(w,p,r,s.k)}
  if(w.kedja&&!s.barn&&s.egen&&!q){let n=w.kedja;V.nara(p.x,p.y,p.z,r+5,(a,x,y,z)=>{if(n-->0&&hypot(x-p.x,z-p.z)>r){blixt(p,V3(x,y+1.1,z),w.c);V.ge(w,a,s.k*.4,V3(),{ren:true})}})}
  if(w.brand&&w.sort==='raket'){const y=V.golv(p.x,p.z,p.y+.5);if(p.y-y<r)eldar.push({p:V3(p.x,y+.05,p.z),r:r*.7,t:0,liv:s.barn?1.8:3.4,nasta:.5,w,k:s.k,egen:s.egen})}
  if(w.barn&&!s.barn){const R=slump(s.fro+7);for(let i=0;i<w.barn;i++){const u=(i+R()*.6)*2*PI/w.barn,f=w.sprut*(.55+R()*.6);ny({w,x:p.clone().add(V3(cos(u)*.25,.35,sin(u)*.25)),vel:V3(cos(u)*f,4.5+R()*4,sin(u)*f),k:s.k*w.barnk,r:w.r*.72,egen:s.egen,fro:s.fro+i+1,barn:true,av:s.av})}}
 }

 // ---------------------------------------------------------------- det som flyger
 function raketModell(w,barn){
  const g=new T.Group(),k=w.klass*(w.pipa==='grov'?1:1),a=g=>g
  if(barn){g.add(nat(geo().kula,lamb('#c22f24'),.1),nat(geo().ring,mat(w.c),.105));return g}
  const st=(w.r>4.4?1.7:1)*(.85+.15*k);g.add(nat(geo().ror,lamb('#f3efe4'),[.07,.07,.4]));const n=nat(geo().kon,lamb('#c22f24'),[.075,.075,.17]);n.position.z=.28;const b=nat(geo().ror,mat(w.c),[.074,.074,.05]);b.position.z=.05;g.add(n,b)
  for(let i=0;i<4;i++){const f=nat(geo().kub,lamb('#c22f24'),[.012,.13,.12]);const q=new T.Group();f.position.set(0,.1,-.17);q.rotation.z=i*PI/2;q.add(f);g.add(q)}
  if(w.mark)for(const x of [-.09,.09])for(const z of [-.12,.12]){const h=nat(geo().ror,lamb('#26292e'),[.06,.06,.04]);h.rotation.y=PI/2;h.position.set(x,-.07,z);g.add(h)}
  if(w.klister)for(let i=0;i<8;i++){const q=nat(geo().kula,mat(w.c),.035);q.position.set(cos(i*2.4)*.075,sin(i*2.4)*.075,-.18+i*.05);g.add(q)}
  if(w.studs)for(const z of [-.12,.12]){const q=nat(geo().ring,mat(ljusare(w.c,.3)),.09);q.rotation.x=PI/2;q.position.z=z;g.add(q)}
  const eld=nat(geo().kon,mat(ljusare(w.c,.4),.9),[.05,.05,.3]);eld.rotation.y=PI;eld.position.z=-.34;g.add(eld);g.userData.eld=eld;g.scale.setScalar(st);return g
 }
 function bollModell(w,k){
  const g=new T.Group(),r=.1*w.stor*(.8+.2*k);g.add(nat(geo().kula,mat(ljusare(w.c,.75)),r),nat(geo().kula,mat(w.c,.42,true),r*1.7),nat(geo().grov,mat(w.c,.25,true),r*2.5));g.userData.boll=r
  if(w.gang==='bumerang')for(const s of [-1,1]){const m=nat(geo().kub,mat(ljusare(w.c,.5)),[.36,.05,.1]);m.position.x=s*.13;m.rotation.y=s*.6;g.add(m)}
  if(w.gang==='smorgas'){g.children[0].scale.y*=.35;g.children[1].scale.y*=.45}return g
 }
 function ny(s){
  Object.assign(s,{age:0,p:s.x.clone(),nr:++nr,studs:s.barn?0:s.w.studs||0,hallen:null,redan:new Set(),rok:0,fas:slump(s.fro||1)()*6.28})
  const w=s.w;s.puls=w.sort==='puls';s.r??=w.r;s.g=s.puls?bollModell(w,s.k):raketModell(w,s.barn);s.g.position.copy(s.x);V.scen()?.add(s.g)
  const mina=l.filter(q=>q.egen===s.egen&&q.av===s.av);if(l.length>=MAXSKOTT||mina.length>45){const q=mina[0]||l[0];bort(q)}
  if(w.tandare==='nara'||w.gang==='svav'){const m=mina.filter(q=>q.hallen||q.puls);if(m.length>=9)s.egen&&!m[0].puls?explodera(m[0]):bort(m[0])}
  l.push(s);return s
 }
 function bort(s){const i=l.indexOf(s);if(i>=0)l.splice(i,1);s.dod=true;s.g?.parent?.remove(s.g)}
 const farten=s=>{const w=s.w,g=w.gang,a=s.age;return g==='raket'?w.fart*min(1.25,.4+a*1.5):g==='turbo'?(a<.5?5:w.fart*min(1,.25+(a-.5)*2.5)):g==='svav'?w.fart*exp(-a*3.2):w.fart}
 const sidan=s=>{const d=t0.copy(s.vel).normalize(),h=V3().crossVectors(d,UPP);if(h.lengthSq()<1e-4)h.set(1,0,0);return h.normalize()}
 const fall=s=>s.barn||s.w.mark||s.w.gang==='kast'||s.w.gang==='morsare'||s.w.gang==='smorgas'||s.slapp
 function forskjut(s,a){   // korkskruven och vågen snurrar runt den raka banan
  const g=s.w.gang;if(s.barn||g!=='skruv'&&g!=='vag')return V3();const h=sidan(s),u=V3().crossVectors(h,s.vel).normalize(),A=min(1,a*2.2)
  return g==='vag'?h.multiplyScalar(sin(a*7)*1.3*A):h.multiplyScalar(cos(a*13+s.fas)*.75*A).add(u.multiplyScalar(sin(a*13+s.fas)*.75*A))}
 function sok(s,till,vrid,dt){const f=s.vel.length(),d=V3().subVectors(till,s.x).normalize(),n=s.vel.clone().normalize(),v=n.angleTo(d);if(v<1e-3)return;s.vel.copy(n.lerp(d,min(1,vrid*dt/v)).normalize().multiplyScalar(f))}
 function fastna(s,p,q){s.hallen={q:q||null,o:null,t:s.age};s.vel.set(0,0,0);s.x.copy(p);s.p.copy(p);if(q){const u=V.plats(q);if(u)s.hallen.o=V3(p.x-u[0],p.y-u[1],p.z-u[2])}V.ljud?.('klick',p,s.w)}
 function flyg(s,dt){
  const w=s.w;s.age+=dt;const tid=!s.barn&&!s.puls?w.tandare:'kontakt'
  if(s.hallen){const h=s.hallen;if(h.o){const u=V.plats(h.q);if(u){s.x.set(u[0]+h.o.x,u[1]+h.o.y,u[2]+h.o.z)}}
   if(tid==='kontakt'&&s.age-h.t>.55)return explodera(s,h.q)}
  else{
   if(!s.barn&&w.styr&&!fall(s)){const m=V.mal(s.egen?null:s.av);if(m)sok(s,m,(w.gang==='smidig'?6:3.4)*(w.gang==='slo'?.6:1),dt)}
   if(!s.barn&&w.sok&&s.age>.25){let b=null;V.nara(s.x.x,s.x.y,s.x.z,34,(q,x,y,z)=>{const d=V3(x-s.x.x,y+1-s.x.y,z-s.x.z),h=d.length();if(s.vel.angleTo(d)<(w.mark?3.2:.95)&&(!b||h<b.h))b={h,p:V3(x,y+1,z)}});if(b){if(w.mark){const f=hypot(s.vel.x,s.vel.z),y=s.vel.y;s.vel.y=0;b.p.y=s.x.y;sok(s,b.p,w.sok*1.6,dt);s.vel.setLength(f||1);s.vel.y=y}else sok(s,b.p,w.sok,dt)}}
   if(fall(s))s.vel.y-=(w.gang==='morsare'&&!s.barn?15:w.gang==='smorgas'?13:11)*dt;else s.vel.setLength(max(.001,farten(s)*(s.extra||1)))
   if(w.mark&&!s.barn&&s.pa){const f=hypot(s.vel.x,s.vel.z)||1,m=w.fart;s.vel.x*=m/f;s.vel.z*=m/f}
   if(w.gang==='bumerang'&&s.age>.75){const h=V.plats(s.egen?'jag':s.av)||s.hem,m=V3(h[0],h[1]+1.2,h[2]);sok(s,m,9,dt);if(!s.vande){s.vande=true;s.redan.clear()}if(s.x.distanceTo(m)<1.1)return bort(s)}
   const fran=s.x.clone();s.p.addScaledVector(s.vel,dt);const nyx=s.p.clone().add(forskjut(s,s.age)),d=nyx.clone().sub(fran),h=d.length()
   if(h>1e-5){d.multiplyScalar(1/h);const q=V.stral(fran,d,h+(s.puls?.05:.12),0,.1*(s.puls?w.stor:1)+(s.barn?0:.05))
    if(levande(q)&&!s.redan.has(id(q))){const p=fran.clone().addScaledVector(d,min(q.t,h))
     if(s.puls){if(w.gang==='bumerang'){s.redan.add(id(q));if(s.egen)traff(w,q,p,s.k,d,{});puff(p,w.c,.35,.25)}else return traffaBoll(s,q,p,d)}
     else if(tid==='kontakt'||tid==='nara'&&!w.klister){s.x.copy(p);return explodera(s,q)}
     else if(w.klister)return fastna(s,p,q)
     else{s.redan.add(id(q));s.vel.multiplyScalar(-.25);s.vel.y=2;s.slapp=true}}
    else if(q.sort==='mur'&&q.t<=h+.12){
     const p=fran.clone().addScaledVector(d,max(0,q.t-.12)),e=V.vand(p,s.vel.clone().normalize()),golv=e.y>.02&&s.vel.y<e.y*s.vel.length()-.001&&Math.abs(e.x*s.vel.length()-s.vel.x)<.01&&Math.abs(e.z*s.vel.length()-s.vel.z)<.01
     const f=s.vel.length();s.x.copy(p);s.p.copy(p)
     if(s.puls){if(w.hopp&&golv&&s.age<4){s.vel.copy(e).multiplyScalar(f);s.vel.y=max(3.2,Math.abs(s.vel.y)*.8);V.ljud?.('studs',p,w);puff(p,w.c,.3,.2);return}
      if(s.studs>0){s.studs--;s.vel.copy(e).multiplyScalar(f);V.ljud?.('studs',p,w);puff(p,w.c,.3,.2);return}
      if(w.gang==='bumerang'&&!s.vande){s.age=.76;s.vel.copy(e).multiplyScalar(f);return}
      return traffaBoll(s,null,p,d)}
     if(!s.barn&&w.mark&&golv){s.pa=true;s.p.y=s.x.y=V.golv(p.x,p.z,p.y+.6)+.16;s.vel.y=w.gang==='superkryp'?3.1:0;return}
     if(w.klister&&!s.barn)return fastna(s,p)
     if(s.studs>0||w.studs&&tid!=='kontakt'&&!s.barn){s.studs--;const t=w.tapp;s.vel.copy(e).multiplyScalar(f*(s.studs<-3?.4:t));if(fall(s)&&golv&&s.vel.y<1.2&&tid!=='kontakt'&&f<3)return fastna(s,p);if(w.holje==='ater')s.extra=(s.extra||1)*1.15;V.ljud?.('studs',p,w);puff(p,'#e9dcc0',.16,.2);return}
     if(tid==='kontakt')return explodera(s)
     return fastna(s,p)}
    else s.x.copy(nyx)}
   if(w.mark&&!s.barn){const y=V.golv(s.x.x,s.x.z,s.x.y+.9)+.16;if(s.x.y<=y){s.pa=true;s.x.y=s.p.y=y;s.vel.y=w.gang==='superkryp'?3.1:0}}
  }
  // tändarna
  if(s.puls){if(w.gang==='svav'&&s.age>.8){let b=null;V.nara(s.x.x,s.x.y,s.x.z,1.9,(q,x,y,z)=>{b||=[q,V3(x,y+1.1,z)]});if(b){streck(s.x,b[1],w.c,.05,.15);return traffaBoll(s,b[0],b[1],V3())}}
   if(s.age>(w.gang==='svav'?7:w.gang==='bumerang'?4:w.m/max(4,w.fart)))return traffaBoll(s,null,s.x,V3())}
  else{
   if(tid==='tid'&&s.age>2)return explodera(s,s.hallen?.q)
   if((tid==='nara'||w.flak&&!s.barn&&s.age>.2)&&s.age>.35){let b=false;V.nara(s.x.x,s.x.y,s.x.z,w.flak||2.4,()=>{b=true});if(b&&(tid!=='nara'||s.age>.8||!s.hallen))return explodera(s,s.hallen?.q)}
   if(s.age>(tid==='nara'?30:tid==='hand'?20:w.gang==='slo'?18:9))return explodera(s)}
  // hur det ser ut
  const g=s.g;g.position.copy(s.x);if(!s.hallen&&s.vel.lengthSq()>.01){t1.copy(s.x).add(s.vel);g.lookAt(t1)}
  if(s.puls){g.scale.setScalar(1+.12*sin(s.age*40));if(w.gang==='bumerang')g.rotateY(s.age*22);s.rok+=dt;if(s.rok>.03){s.rok=0;puff(s.x,w.c,g.userData.boll*1.1,.22,{add:true,op:.4,g:geo().kula})}}
  else if(!s.barn){const e=g.userData.eld;if(e){e.visible=!s.hallen&&!s.slapp;e.scale.z=.22+random()*.2}if(tid!=='kontakt'&&s.hallen){const b=sin(s.age*(tid==='tid'?6+s.age*14:9))>.2;g.children[2].material=mat(b?'#ffffff':w.c)}
   s.rok+=dt;if(!s.hallen&&s.rok>.028&&!w.mark){s.rok=0;puff(s.x,random()<.35?w.c:'#d8d4cc',.13,.55,{vax:true,op:.5})}}
  else if((s.rok+=dt)>.05){s.rok=0;puff(s.x,w.c,.06,.25)}
 }
 function traffaBoll(s,q,p,d){const w=s.w;bort(s);puff(p,w.c,.45*w.stor,.28,{vax:true,add:true,op:.7,g:geo().kula});for(let i=0;i<5;i++)puff(p,w.c,.06,.35,{v:V3((random()-.5)*6,random()*5,(random()-.5)*6),tyngd:9});V.ljud?.('zap',p,w)
  if(q&&s.egen)traff(w,q,p,s.k,d,{});if(w.gang==='slo'&&s.egen)V.nara(p.x,p.y,p.z,1.8,(a,x,y,z)=>{if(!q||id(a)!==id(q))V.ge(w,a,s.k*.4,V3(),{ren:true})})}
 // skickar iväg en raket eller boll från m mot punkten mal
 function skicka(w,m,mal,k,egen,fro,av){
  const d=V3().subVectors(mal,m),l_=d.length();d.normalize();const s={w,x:m.clone(),k,egen,fro,av,hem:[m.x,m.y-1.3,m.z]}
  let f=w.fart;if(w.gang==='kast'){d.y+=min(.35,l_*.0075);d.normalize()}
  if(w.gang==='morsare'){const a=V3(d.x,0,d.z).normalize(),h=max(4,min(110,hypot(mal.x-m.x,mal.z-m.z)));f=Math.sqrt(h*15/sin(2*1.13));d.set(a.x*cos(1.13),sin(1.13),a.z*cos(1.13))}
  if(w.gang==='smorgas')d.y-=.02
  s.vel=d.multiplyScalar(w.gang==='raket'?f*.4:f);return ny(s)
 }

 return {
  get antal(){return l.length},get skott(){return l},
  live:()=>l.some(s=>s.egen&&s.w.tandare==='hand'&&!s.barn&&s.age>.12),
  tand(av=null){for(const s of l.filter(s=>(av==null?s.egen:s.av===av)&&s.w.tandare==='hand'&&!s.barn))explodera(s,s.hallen?.q)},
  // raketen man åker med
  aker:()=>{for(let i=l.length-1;i>=0;i--){const s=l[i];if(s.egen&&s.w.styr==='fjarr'&&!s.barn&&!s.hallen&&!fall(s))return s}return null},
  // ett eget skott. o = ögat, q = hur kameran är vriden, m = mynningen, spr = spridning, start = hur långt fram strålen börjar. Svarar med var första skottet slog ner (skickas till de andra)
  skjut({w,o,q,m,k=1,spr=0,start=.2,fro=1,hinder}){
   let forst=null;const samma=new Map()
   for(let i=0;i<w.kulor;i++){
    // jämn fördelning i en cirkel, så att hagel blir en rund svärm
    const u=random()*2*PI,s=Math.sqrt(random())*spr*1.25,d=V3(cos(u)*s,sin(u)*s,-1).applyQuaternion(q).normalize(),langst=w.fart?max(60,w.m):w.m
    let h=V.stral(o,d,langst,start),p=o.clone().addScaledVector(d,h.t);const stopp=hinder?.(p);if(stopp){p=stopp;h={sort:'mur'}}
    if(w.fart){skicka(w,m,p,k,true,fro*16+i,null);forst||=p;continue}
    visa(w,m,p,k,h.sort!=='luft',levande(h));forst||=p
    if(levande(h)){const n=id(h),f=samma.get(n);if(f){f.k+=k*(h.huvud?w.huvud:1);f.hv||=h.huvud}else samma.set(n,{h:{...h,huvud:false},p,d,k:k*(h.huvud?w.huvud:1),hv:h.huvud})}
   }
   for(const a of samma.values())traff(w,a.h,a.p,a.k,a.d,{huvud:a.hv})
   return forst
  },
  // någon annans skott, bara för syns skull
  annan(w,m,p,fro,av){
   if(w.fart){const l_=m.distanceTo(p);for(let i=0;i<w.kulor;i++){const R=slump(fro*16+i),q=i?p.clone().add(V3((R()-.5)*2,(R()-.5)*2,(R()-.5)*2).multiplyScalar(w.sprid*l_)):p;skicka(w,m,q,1,false,fro*16+i,av)}}
   else{const l_=m.distanceTo(p);for(let i=0;i<min(10,w.kulor);i++)visa(w,m,i?p.clone().add(V3((random()-.5)*2,(random()-.5)*2,(random()-.5)*2).multiplyScalar(w.sprid*l_)):p,1,true,false)}
  },
  nara:(p,r)=>l.filter(s=>!s.egen&&s.x.distanceTo(p)<r),
  rensa(){for(const s of l.slice())bort(s);eldar.length=0;for(const e of fx)e.o.parent?.remove(e.o);fx.length=0},
  small,plus,blixt,
  tick(dt){
   // snabba saker får flera steg per bildruta, så att de inte hoppar genom väggar
   for(const s of l.slice()){const n=min(6,Math.ceil(s.vel.length()*dt/.7)||1);for(let i=0;i<n&&!s.dod;i++)flyg(s,dt/n)}
   for(let i=eldar.length-1;i>=0;i--){const e=eldar[i];e.t+=dt;if(random()<dt*34){const u=random()*2*PI,r=Math.sqrt(random())*e.r;puff(V3(e.p.x+cos(u)*r,e.p.y+.1,e.p.z+sin(u)*r),random()<.6?e.w.c:'#ffd23a',.24+random()*.16,.5,{v:V3(0,1.8+random(),0)})}
    if(e.egen&&e.t>e.nasta){e.nasta+=.5;V.nara(e.p.x,e.p.y,e.p.z,e.r,(a,x,y,z)=>{if(Math.abs(y-e.p.y)<1.5)V.ge(e.w,a,e.k*.1,V3(),{ren:true})})}if(e.t>e.liv)eldar.splice(i,1)}
   for(let i=fx.length-1;i>=0;i--){const e=fx[i];e.t+=dt;const k=e.t/e.liv;if(k<1){e.upp(e.o,k,dt);continue}e.o.parent?.remove(e.o);if(e.o.userData.egen)e.o.material.dispose();fx.splice(i,1)}
  }}
 function visa(w,m,p,k,nedslag,blod){
  if(w.sort==='strale')stralen(m,p,w.c,.011*(w.kulor>1?.6:1)*(.7+.5*min(4,k))*(w.pipa==='sniper'?2:1)*w.klass)
  else streck(m,p,ljusare(w.c,.45),w.pipa==='sniper'?.03:.016,w.pipa==='sniper'?.22:.09)
  if(nedslag)puff(p,blod&&!w.snall?'#d9382e':w.sort==='strale'?w.c:'#d9cdb6',.09,.22)
  if(w.brand&&nedslag&&random()<.5)puff(p,w.c,.16,.35,{v:V3(0,1.5,0)})
 }
}

// ---------------------------------------------------------------- märkena från spaning, röntgen och bioskannern. lista: [{x,y,z,h,namn,liv,sort:'spana'|'rontgen'|'bio'}]
export function marken(rot){
 const lag=document.createElement('div');lag.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';rot.append(lag);const el=[],p=V3(),q=V3()
 return (lista,kam,W=innerWidth,H=innerHeight)=>{let n=0
  for(const m of lista){if(n>=30)break;p.set(m.x,m.y+(m.h||1.8),m.z).project(kam);q.set(m.x,m.y,m.z).project(kam);if(p.z>1||Math.abs(p.x)>1.1||Math.abs(p.y)>1.3)continue
   const e=el[n]||=lag.appendChild(document.createElement('div')),x=(p.x+1)/2*W,y=(1-p.y)/2*H,h=max(12,(p.y-q.y)/2*H),b=max(7,h*.36),c=m.sort==='spana'?'#ff5a45':m.sort==='rontgen'?'#58e6ff':'#5dff8a';n++
   e.hidden=false;e.style.cssText='position:absolute;left:0;top:0;transform:translate('+(x-b/2).toFixed(1)+'px,'+y.toFixed(1)+'px);width:'+b.toFixed(1)+'px;height:'+h.toFixed(1)+'px;'+(m.sort==='bio'?'':'border:2px solid '+c+';border-radius:'+(b*.4)+'px '+(b*.4)+'px 4px 4px;background:'+c+'2e;box-shadow:0 0 12px '+c+'88')
   const t=(m.namn?'<b style="display:block">'+m.namn+'</b>':'')+(m.liv!=null?'<i style="display:block;width:54px;height:6px;margin:2px auto 0;background:#0009;border-radius:3px;overflow:hidden"><u style="display:block;height:100%;width:'+max(3,min(100,m.liv))+'%;background:'+(m.liv>60?'#5dff8a':m.liv>30?'#ffd23a':'#ff5a45')+'"></u></i>':'');if(e.dataset.t!==t){e.dataset.t=t;e.innerHTML='<span style="position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;font:13px Arial;color:#fff;text-shadow:0 1px 3px #000"></span>';e.firstChild.innerHTML=t}}
  for(let i=n;i<el.length;i++)el[i].hidden=true}
}
