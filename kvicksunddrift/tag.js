// William 0.224: tågen går efter klockan, likadant hos alla (KVM.now). Persontåget från Västerås stannar i Kvicksund fem i
// varje hel timme och åker mot Eskilstuna, tre över kommer ett åt andra hållet, och halv åker ett långt godståg förbi.
// Vid varje plankorsning blinkar det och bommarna går ner. life.js bygger och anropar tick, drive.js frågar KVTAG.hold.
const {cos,sin,hypot,PI,max,min,sqrt,abs,floor,round,atan2}=Math
const mjuk=v=>{v=max(0,min(1,v));return v*v*(3-2*v)}
import {HYTT,MITT} from './tagmodell-data.js'
const VL=23.54   // en vagn i persontåget. Tre sådana är lika långa som fyra PITCH, som tidtabellen och krockarna räknar med
const PITCH=17.54,STA=55     // vagnslängd, och så många sekunder tåget står på stationen
//            minut  håll  fart  acc  stannar  antal vagnar
const TIDER=[{m:55,dir:1,V:34,a:.95,sta:true,n:4,namn:'mot Eskilstuna'},
             {m:3,dir:-1,V:34,a:.95,sta:true,n:4,namn:'mot Västerås'},
             {m:30,dir:1,V:23,a:.5,sta:false,n:19,namn:'Godståg'},
             {m:0,dir:1,V:34,a:.95,sta:true,n:4,namn:'mot Eskilstuna',extra:true}]   // Oskar: extratåget till uppdraget i Nyfors (nyfors.js)
// plankorsningarna: mitt, vägens riktning och bredd (gc = gång och cykel)
const KORS=[[-1131.1,-1229.3,139,6.2],[-1384.7,-1981.8,153,6.2],[-1805.2,-2711.6,176,4.5],[-2091.4,-3457.3,177,4.5],[-2128.8,-3834.6,172,4.5],
 [2583.4,3016,-92,15.6],[-632.2,-924.6,null,3.4,'gc',24],[-339.3,-737.9,null,3.4,'gc',15]]
// en liten byggsats: lådor, rör och fyrhörningar med färg, allt i en enda form. sjotrafik.js använder den också
export function bygge(T){const p=[],c=[],C=new T.Color()
  const tri=(a,b,d,f)=>{C.set(f);for(const q of [a,b,d]){p.push(...q);c.push(C.r,C.g,C.b)}}
  const quad=(a,b,d,e,f)=>{tri(a,b,d,f);tri(a,d,e,f)}
  const box=(x,y,z,w,h,d,f,rx=0)=>{const q=[];for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){const yy=j*h/2,zz=k*d/2;q.push([x+i*w/2,y+yy*cos(rx)-zz*sin(rx),z+yy*sin(rx)+zz*cos(rx)])}
   for(const [a,b,e,g] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])quad(q[a],q[b],q[e],q[g],f)}
  const ror=(x,y,z,r,l,f,ax='z',n=8,topp=f)=>{const P=(i,s)=>{const a=i/n*2*PI,u=cos(a)*r,v=sin(a)*r;return ax==='z'?[x+u,y+v,z+s*l/2]:[x+s*l/2,y+u,z+v]}
   for(let i=0;i<n;i++){quad(P(i,-1),P(i+1,-1),P(i+1,1),P(i,1),f);for(const s of [-1,1])tri(P(i,s),P(i+1,s),ax==='z'?[x,y,z+s*l/2]:[x+s*l/2,y,z],topp)}}
  const klar=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
  return {tri,quad,box,ror,klar}}
export function tagen({T,scene,D,heightAt,rail,stop}){
 const L=rail.length,KB=globalThis.KB
 const klocka=()=>(globalThis.KVM?.now?.()??Date.now())/1000+(TAG.hopp||0)
 // ------------------------------------------------------------------ vagnarna
 const skal=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),inne=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x3a3226}),
  glas=new T.MeshLambertMaterial({color:0x9fc4d2,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false})
 function boggi(B,z,w=2.3){B.box(0,.62,z,w-.3,.34,2.9,0x2a2e33);for(const f of [-1,1]){B.box(0,.46,z+f*1.05,1.7,.12,.12,0x202327);for(const s of [-1,1])B.ror(s*.76,.46,z+f*1.05,.44,.14,0x3a3f45,'x',10,0x6c737a);B.box(f*1.02,.66,z,.16,.3,2.3,0x34393f)}}
 const slump=n=>{const v=sin(n*91.7+13.1)*43758.5453;return v-floor(v)}
 function gubbe(B,x,y,z,v,n){   // sitter: v=1 tittar framåt (-z)
  const hud=[0xe9b892,0xf0c8a6,0xc98d63,0x8d5b3c][floor(slump(n)*4)],har=[0x2b1d14,0x5d3b20,0xd9b36a,0x8f8f8f,0xa0522d][floor(slump(n+.3)*5)],troja=[0xc0392b,0x2f6fb0,0x3f8f57,0xe0b030,0x6d4a8f,0x26303b,0xe7e2d6][floor(slump(n+.6)*7)],byx=[0x27313f,0x4b4238,0x1d1f24][floor(slump(n+.8)*3)]
  B.box(x,y+.34,z,.42,.56,.25,troja);B.box(x,y+.8,z-v*.02,.24,.27,.25,hud);B.box(x,y+.95,z+v*.02,.27,.1,.29,har);B.box(x,y+.84,z+v*.12,.27,.2,.08,har)
  B.box(x,y+.09,z-v*.24,.38,.17,.46,byx);B.box(x,y-.16,z-v*.42,.36,.4,.15,byx)
  for(const s of [-1,1])B.box(x+s*.26,y+.34,z-v*.08,.11,.42,.18,troja)
  if(slump(n+.9)>.55){B.box(x,y+.4,z-v*.32,.09,.16,.02,0x15181c);B.box(x,y+.32,z-v*.24,.26,.08,.2,hud)}}
 // persontågets vagnar (tagmodell-data.js): skalet, rutorna och lamporna delas av alla tåg, inredningen är egen för varje vagn
 const bas=new Map(),lampor=new T.MeshBasicMaterial({vertexColors:true})
 function modell(d){let m=bas.get(d);if(m)return m
  const las=(t,K)=>new K(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer),p=Float32Array.from(las(d.p,Int16Array),v=>v/2000),c=las(d.c,Uint8Array),f=new Float32Array(c.length*3),C=new T.Color()
  c.forEach((k,i)=>C.set(d.f[k]).toArray(f,i*3));const P=new T.BufferAttribute(p,3),N=new T.BufferAttribute(las(d.n,Int8Array),3,true),F=new T.BufferAttribute(f,3)
  m=['skal','glas','ljus'].map(n=>{const g=new T.BufferGeometry();g.setAttribute('position',P);g.setAttribute('normal',N);if(n!=='glas')g.setAttribute('color',F);g.setIndex(new T.BufferAttribute(las(d[n],Uint16Array),1));return g})
  bas.set(d,m);return m}
 function vagn(typ,nr){   // typ: -1 = hytten fram (-z), 0 = mitten, 1 = hytten bak. Ritas alltid med hytten fram och vänds
  const hytt=typ!==0,I=bygge(T),z0=hytt?-7.3:-11.35,z1=11.35,[sk,gl,lj]=modell(hytt?HYTT:MITT)
  // inredningen: golv, tak, stolar i par och folk
  I.box(0,1.12,(z0+z1)/2,2.74,.06,z1-z0,0x25282b);I.box(0,3.2,(z0+z1)/2,2.3,.04,z1-z0,0xe9ebe8);for(const s of [-1,1])I.box(s*.55,3.16,(z0+z1)/2,.16,.04,z1-z0-1,0xfffbe6)
  for(const s of [-1,1])I.box(s*1.22,2.86,(z0+z1)/2,.28,.05,z1-z0-1.4,0xaab2b8)
  for(const z of [z0,z1])I.box(0,2.16,z,2.6,2.06,.05,0xb9c3c8)
  let i=0;for(const [za,zb] of hytt?[[-4.9,4.9],[7.5,10.3]]:[[-10.3,-7.5],[-4.9,4.9],[7.5,10.3]]){const nz=round((zb-za)/.98)
   for(let k=0;k<=nz;k++,i++){const z=za+(zb-za)*k/nz,v=k<nz/2?-1:1
    for(const x of [-1.08,-.6,.6,1.08]){I.box(x,1.56,z-v*.04,.44,.14,.46,0x2f3144);I.box(x,1.98,z+v*.21,.44,.76,.09,0x2f3144,v*.12);I.box(x,1.98,z+v*.27,.46,.78,.03,0xd0a267,v*.12);I.box(x,2.42,z+v*.29,.4,.22,.12,0x1b1c1e);I.box(x,1.32,z,.1,.36,.3,0x39424a)
     const n=nr*100+i*4+x*7;if(slump(n+typ*17)<(abs(x)>1?.62:.24))gubbe(I,x,1.63,z,v,n+5)}}}
  const g=new T.Group(),a=new T.Mesh(sk,skal);a.castShadow=true;g.add(a,new T.Mesh(I.klar(),inne),new T.Mesh(gl,glas),new T.Mesh(lj,lampor));return g}
 // godståget: samma formgrupp används till alla vagnar av samma sort
 const gods={}
 function godsvagn(typ){if(gods[typ])return gods[typ].clone()
  const B=bygge(T),[sort,f]=typ.split(':'),farg=+f||0
  boggi(B,-5.6);boggi(B,5.6)
  if(sort==='lok'){
   B.box(0,1.12,0,2.8,.5,15.6,0x2b3036);B.box(0,2.05,0,2.95,1.4,13.2,farg);B.box(0,3.1,0,2.85,.75,12.6,farg);B.box(0,3.62,0,2.3,.35,11.4,0x5b636a)
   for(const k of [-1,1]){B.box(0,2,k*7.2,2.9,1.3,1.5,farg);B.box(0,3.05,k*6.95,2.75,.9,.7,0x12171c,k*-.28);B.box(0,1.75,k*7.98,2.7,.22,.05,0xf2c230);for(const s of [-1,1]){B.box(s*.95,1.45,k*7.98,.34,.2,.06,0xfff6d0);B.box(s*1.49,2.9,k*6,.05,.6,1,0x12171c);B.box(s*1.49,2.25,k*2.6,.05,.75,3,0x3b4349)}}
   for(const s of [-1,1]){B.box(s*.5,4.2,2.4,.05,.05,1.9,0x30353a,.5);B.box(s*.5,4.85,2.5,.05,.05,1.6,0x30353a,-.45);B.box(s*1.49,1.45,0,.04,.12,13,0xf2c230)}B.box(0,5.2,1.85,1.7,.05,.22,0x30353a)
  }else{
   B.box(0,1.1,0,2.6,.26,16.4,0x3c332c);for(const k of [-1,1])B.box(0,1.05,k*8.35,.4,.3,.5,0x222222)
   if(sort==='timmer'){for(const k of [-4.1,4.1]){for(const s of [-1,1])for(const m of [-2.6,0,2.6])B.box(s*1.35,2.3,k+m,.1,2.3,.13,0x59616a)
     let n=0;for(let r=0;r<5;r++)for(let i=0;i<6-(r%2);i++){const v=slump(n+++farg+k),rr=.2+v*.035;B.ror((i-(5-r%2)/2)*.43,1.45+r*.39,k+(v-.5)*.35,rr,7.3+v*.4,[0x6e5138,0x7b5b3f,0x5d4632][n%3],'z',7,0xe2c08c)}}}
   if(sort==='sluten'){B.box(0,2.5,0,2.8,2.5,15.8,farg);B.box(0,3.82,0,2.3,.22,15.8,0x7d8489);for(const s of [-1,1]){for(let z=-7.4;z<7.6;z+=1.05)B.box(s*1.42,2.5,z,.06,2.4,.12,farg);B.box(s*1.45,2.45,-1.9,.07,2.2,3.7,0x8c5a3a);B.box(s*1.45,2.45,1.9,.07,2.2,3.7,0x8c5a3a);B.box(s*1.5,2.3,0,.05,.9,.08,0xd0d0c8)}}
   if(sort==='container')for(const [k,g] of [[-4.05,farg],[4.05,farg^0x3c5a28]]){B.box(0,2.52,k,2.5,2.6,7.6,g);for(const s of [-1,1])for(let z=-3.5;z<3.6;z+=.5)B.box(s*1.27,2.52,k+z,.05,2.3,.2,g);for(const e of [-1,1])B.box(0,2.52,k+e*3.82,.06,2.4,.05,0xd9d9d2)}
   if(sort==='tank'){B.ror(0,2.55,0,1.3,14.6,farg,'z',12);B.box(0,3.95,0,.9,.3,1.1,0x6a7178);B.box(0,3.92,0,.55,.05,12,0x9aa1a7);for(const k of [-5.4,5.4])B.box(0,1.5,k,2.4,.7,.5,0x2e3338);for(const s of [-1,1])B.box(s*1.3,2.55,0,.03,.4,2.2,0xf08a24)}
  }
  const g=new T.Group(),m=new T.Mesh(B.klar(),skal);m.castShadow=true;g.add(m);return gods[typ]=g}
 const GODS=['lok:3108734','lok:3108734','timmer:1','timmer:2','timmer:3','timmer:1','timmer:2','timmer:3','timmer:1','sluten:9058346','sluten:6974058','sluten:9058346','container:11751473','container:2447762','container:12092202','tank:12107967','tank:14277081','sluten:6974058','timmer:2']
 const sets=TIDER.map(()=>null)
 function vagnar(j){if(sets[j])return sets[j];const q=TIDER[j],l=[]
  const N=q.sta?3:q.n;for(let n=0;n<N;n++){const g=q.sta?vagn(n===0?-1:n===N-1?1:0,n+j*5):godsvagn(GODS[n]);g.userData.ingenSno=true;g.userData.bak=q.sta&&n===N-1;g.visible=false;scene.add(g);l.push(g)}
  return sets[j]=l}
 // ------------------------------------------------------------------ tidtabellen
 // f(τ): hur långt tåget har kommit från sitt läge på stationen, τ sekunder efter att det kom fram
 function vagsteg(q,u){if(!q.sta)return [q.V*u,q.V];const T0=q.V/q.a,ut=w=>w<T0?[.5*q.a*w*w,q.a*w]:[q.V*w-q.V*T0/2,q.V]
  if(u<0){const [d,v]=ut(-u);return [-d,v]}return u<STA?[0,0]:ut(u-STA)}
 const S=TIDER.map(q=>({lag:0,rate:1,pa:false,s:0,v:0}))
 const extraT=()=>globalThis.KVNYFORS?.extra()||0
 const lage=(j,t)=>{const q=TIDER[j],e=q.extra?extraT():0;if(q.extra&&!e)return [-1e6,0,-1e6];const u=q.extra?t-e:((t-q.m*60)%3600+5400)%3600-1800,[d,v]=vagsteg(q,u),hem=q.dir>0?stop:stop-(q.n-1)*PITCH;return [hem+q.dir*d,v,u]}
 let spann=null;const bron=()=>{if(spann)return spann;if(!KB?.onRail)return spann=[];spann=[];let i=false,a=0;for(let d=0;d<=L;d+=2){const on=KB.onRail(...rail.at(d));if(on&&!i){a=d;i=true}if(!on&&i){spann.push([a,d]);i=false}}return spann}
 // ------------------------------------------------------------------ plankorsningarna
 const K=KORS.map(([x,z,grad,w,gc,cyk])=>{let b=1e9,s=0;for(let d=0;d<L;d+=2){const [u,v]=rail.at(d),q=hypot(u-x,v-z);if(q<b){b=q;s=d}}
  let a=(grad||0)*PI/180;if(gc){const p=D.cycles[cyk][0];let bb=1e9;for(let i=1;i<p.length;i++){const m=hypot((p[i][0]+p[i-1][0])/2-x,(p[i][1]+p[i-1][1])/2-z);if(m<bb){bb=m;a=atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0])}}}
  return {x,z,a,w,gc,s,t:0,pa:false,g:null,armar:[]}})
 const stolpe=new T.MeshLambertMaterial({color:0xc9cdd0}),svart=new T.MeshLambertMaterial({color:0x15181c}),gul=new T.MeshLambertMaterial({color:0xffd21f}),rod=new T.MeshLambertMaterial({color:0xd3222a}),
  lampA=new T.MeshBasicMaterial({color:0x3a0c0c}),lampB=lampA.clone(),vit=new T.MeshBasicMaterial({color:0x55585c}),kub=new T.BoxGeometry(1,1,1),rund=new T.CylinderGeometry(.5,.5,1,14)
 const lada=(g,m,x,y,z,w,h,d)=>{const o=new T.Mesh(kub,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=true;g.add(o);return o}
 function byggKors(k){const G=k.g=new T.Group();G.userData.ingenSno=true;scene.add(G)
  const cykel=k.gc,avst=7.6
  for(const e of [-1,1]){   // e: från vilket håll man kommer. Stolpen står på höger sida
   const c=cos(k.a),s=sin(k.a),hx=-s*-e,hz=c*-e,r=k.w/2+1,x=k.x+c*e*avst+hx*r,z=k.z+s*e*avst+hz*r,y=heightAt(D,x,z),g=new T.Group()
   g.position.set(x,y,z);g.rotation.y=-k.a+(e>0?PI/2:-PI/2);G.add(g)      // gruppens +z pekar mot den som kommer, +x åt höger för den
   lada(g,stolpe,0,1.7,0,.13,3.4,.13);lada(g,svart,0,.35,0,.42,.7,.42)
   for(const v of [-1,1]){const o=lada(g,gul,0,3.05,.09,1.15,.17,.03);o.rotation.z=v*.62;const p=lada(g,rod,0,3.05,.075,1.27,.27,.02);p.rotation.z=v*.62}
   lada(g,svart,0,2.25,.08,.92,.52,.08);for(const [xx,m] of [[-.24,lampA],[.24,lampB]]){const o=new T.Mesh(rund,m);o.rotation.x=PI/2;o.position.set(xx,2.32,.15);o.scale.set(.27,.05,.27);g.add(o)}
   {const o=new T.Mesh(rund,vit);o.rotation.x=PI/2;o.position.set(0,2.1,.15);o.scale.set(.14,.05,.14);g.add(o)}
   const arm=new T.Group();arm.position.set(-.25,1,.05);g.add(arm);const l=k.w>10?k.w/2+.6:k.w+1,n=max(4,Math.round(l/.7));for(let i=0;i<n;i++)lada(arm,i%2?gul:rod,-(i+.5)*l/n,0,0,l/n,.11,.05);lada(arm,svart,.45,0,0,.7,.26,.2)
   k.armar.push({arm,l,e,x,z,borta:null,hem:arm.position.clone(),vrid:null})}
 }
 // täcker något tåg korsningen nu eller inom så många sekunder?
 function tackt(k,t,fram){for(let j=0;j<TIDER.length;j++){const q=TIDER[j],o=S[j],[p]=lage(j,t-o.lag),[f]=o.rate<.05?[p]:lage(j,t-o.lag+fram),bak=p-q.dir*(q.n-.4)*PITCH,a=min(bak,f+q.dir*9),b=max(bak,f+q.dir*9);if(k.s>a-6&&k.s<b+6)return true}return false}
 function korsningar(P,dt,t){
  const pn=performance.now(),blink=floor(pn/480)%2;lampA.color.setHex(blink?0xff2a1a:0x3a0c0c);lampB.color.setHex(blink?0x3a0c0c:0xff2a1a);vit.color.setHex(floor(pn/700)%2?0xffffff:0x55585c)
  let narmast=null,nd=1e9
  for(const k of K){
   k.pa=tackt(k,t,26);k.t=max(0,min(10,k.t+(k.pa?dt:-dt*1.6)));if(!k.pa&&k.t>6)k.t=6+(k.t-6)*.5
   const d=hypot(k.x-P.x,k.z-P.z);if(d>420){if(k.g)k.g.visible=false;continue}
   if(!k.g)byggKors(k);k.g.visible=true;const ner=mjuk((k.t-4.5)/5)
   // lamporna är gemensamma material: släckta korsningar får mörka lampor genom att gömma de röda
   if(k.visad!==k.pa){k.visad=k.pa;k.g.traverse(o=>{if(o.material===lampA||o.material===lampB)o.visible=k.pa;if(o.material===vit)o.visible=!k.pa})}
   if(k.pa&&d<nd){nd=d;narmast=k}
   for(const m of k.armar){
    if(!m.borta){m.arm.rotation.z=-(1-ner)*1.42
     if(ner>.55)for(const b of kroppar(P)){const dx=b.x-m.x,dz=b.z-m.z,c=cos(k.a),s=sin(k.a),f=dx*c+dz*s,r=(-dx*s+dz*c)*m.e,v=hypot(b.vx,b.vz);if(abs(f)<1.9&&r>-.4&&r<m.l+.9&&v>2.5){m.borta={v:[b.vx*.7,3.4,b.vz*.7],w:[3+v*.1,2,4]};if(b===P){P.vx*=.9;P.vz*=.9;P.shake=max(P.shake||0,.3);globalThis.KVnote?.('Du körde sönder bommen!')}break}}
    }else if(m.borta.v){const q=m.borta,g=m.arm.parent.rotation.y,vx=q.v[0]*cos(g)-q.v[2]*sin(g),vz=q.v[0]*sin(g)+q.v[2]*cos(g);m.arm.position.x+=vx*dt;m.arm.position.z+=vz*dt;m.arm.position.y+=q.v[1]*dt;q.v[1]-=9.81*dt;m.arm.rotation.x+=q.w[0]*dt;m.arm.rotation.y+=q.w[1]*dt;if(m.arm.position.y<.12){m.arm.position.y=.12;m.arm.rotation.x=0;q.v=null}}
    if(m.borta&&!k.pa&&k.t===0&&d>45){m.borta=null;m.arm.position.copy(m.hem);m.arm.rotation.set(0,0,-1.42)}
   }}
  klocka2(narmast,nd,dt)
 }
 // jag och de andra spelarna, med fart (de andras räknas ur hur de flyttat sig)
 const sist=new Map()
 const kroppar=P=>{const l=P.park||P.airTime>.3?[]:[P],n=performance.now();for(const o of globalThis.KVM?.spelare||[]){const s=sist.get(o.id),d=s?(n-s.n)/1000:0;if(!s||d>.05){sist.set(o.id,{x:o.x,z:o.z,n,vx:s&&d<1?(o.x-s.x)/d:0,vz:s&&d<1?(o.z-s.z)/d:0})}const q=sist.get(o.id);l.push(q)}return l}
 // ------------------------------------------------------------------ ljudet: klockan vid korsningen, dunket och tutan
 let ding=0,dunk=null;const ton=(S,f,v,l,typ='sine')=>{const a=S.ac,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(g).connect(S.out);o.start(t);o.stop(t+l+.02)}
 function klocka2(k,d,dt){const S=globalThis.KVljud?.();if(!S?.ac||!S.out||!k||d>160)return;ding-=dt;if(ding>0)return;ding=.52;const v=.16*max(0,1-d/160)**1.6;ton(S,1180,v,.42);ton(S,2360,v*.4,.25)}
 function muller(d,v,tung){const S=globalThis.KVljud?.();if(!S?.ac||!S.out){if(dunk)dunk.g.gain.value=0;return}
  if(!dunk){const a=S.ac,b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),q=b.getChannelData(0);let y=0;for(let i=0;i<q.length;i++){y+=((Math.random()*2-1)-y)*.12;const s=(i/a.sampleRate)%.5;q[i]=y*(1+1.7*(Math.exp(-s*26)+Math.exp(-max(0,s-.11)*26)*(s>.11)))}
   const o=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();o.buffer=b;o.loop=true;f.type='lowpass';f.frequency.value=900;g.gain.value=0;o.connect(f).connect(g).connect(S.out);o.start();dunk={o,f,g}}
  const m=d>260?0:min(1,v/20)*(1-d/260)**2*(tung?1.25:.85);dunk.g.gain.value+=(m-dunk.g.gain.value)*.12;dunk.o.playbackRate.value=max(.3,v/26);dunk.f.frequency.value=tung?650:1100}
 function tuta(S,v){for(const f of [311,392])ton(S,f,v,1.1,'sawtooth')}
 // ------------------------------------------------------------------ varje bildruta
 const lador=globalThis.KVTRAINBOX||(globalThis.KVTRAINBOX=[]);let forra=0
 function tick(P){
  const t=klocka(),dt=min(.5,max(0,t-forra));forra=t;let upptagen=false,nd=1e9,nv=0,tung=false;lador.length=0
  for(let j=0;j<TIDER.length;j++){
   const q=TIDER[j],o=S[j],langd=(q.n-1)*PITCH;let [p,v]=lage(j,t-o.lag)
   // bron är uppe: tåget bromsar och väntar, och kör in tiden efteråt
   let mal=o.lag>0?1.22:1
   if(p>-langd-400&&p<L+langd+400)for(const [a,b] of bron()){const ds=(q.dir>0?a-p:p-b)-9,bak=q.dir>0?p-langd:p+langd,pa=q.dir>0?p+9>a&&bak-9<b:p-9<b&&bak+9>a
     if(pa||ds>=0&&ds<215&&!(KB.leaf>0)&&o.rate>.5&&v>1)upptagen=true
     else if(KB.p>0&&ds>0&&ds<330)mal=min(mal,ds<8?0:sqrt(5.5*(ds-8))/max(6,v))}
   o.rate+=max(-.4*dt,min(.12*dt,mal-o.rate));if(mal<.05&&o.rate<.06)o.rate=0;o.lag=max(0,o.lag+(1-o.rate)*dt);if(!o.lag&&o.rate>1)o.rate=1
   if(o.lag>1500)o.lag=0
   ;[p,v]=lage(j,t-o.lag);v*=o.rate;o.s=p;o.v=v
   const pa=p>-langd&&p<L+langd;if(!pa){if(sets[j]&&o.pa)for(const g of sets[j])g.visible=false;o.pa=false;continue}
   o.pa=true;let vag=sets[j]
   if(q.sta)for(let n=0;n<q.n;n++){const d=p-q.dir*n*PITCH;if(d<8||d>L-8)continue;const [x,z]=rail.at(d);if(hypot(x-P.x,z-P.z)<90){const a=rail.at(d+q.dir*7),b=rail.at(d-q.dir*7),l=hypot(a[0]-b[0],a[1]-b[1])||1;lador.push({x,z,cx:(a[0]-b[0])/l,cz:(a[1]-b[1])/l,v})}}
   for(let n=0;n<(q.sta?3:q.n);n++){const d=q.sta?p+q.dir*(9-VL*(n+.5)):p-q.dir*n*PITCH,g0=vag?.[n];if(d<8||d>L-8){if(g0)g0.visible=false;continue}
    const [x,z]=rail.at(d),a=rail.at(d+q.dir*(q.sta?8:7)),b=rail.at(d-q.dir*(q.sta?8:7)),l=hypot(a[0]-b[0],a[1]-b[1])||1,av=hypot(x-P.x,z-P.z)
    if(av<nd){nd=av;nv=v;tung=!q.sta}
    if(av<90&&!q.sta)lador.push({x,z,cx:(a[0]-b[0])/l,cz:(a[1]-b[1])/l,v})
    if(av>760){if(g0)g0.visible=false;continue}
    if(!vag)vag=vagnar(j)
    const g=vag[n],hg=u=>heightAt(D,...u)+(D.tun?D.tun(-99,...u):0),h=hg(a),k=hg(b);g.visible=true
    g.position.set(x,.07+(h+k)/2,z);const bakvand=g.userData.bak
    g.rotation.set(atan2(h-k,q.sta?16:14)*(bakvand?-1:1),-atan2(a[1]-b[1],a[0]-b[0])-PI/2+(bakvand?PI:0),0,'YXZ')
   }
   if(v>10&&nd<420){const LJ=globalThis.KVljud?.();for(const k of K){const f=(k.s-p)*q.dir;if(f>150&&f<150+v*.4&&!(o.tut>t-3)){o.tut=t;if(LJ?.ac&&LJ.out)tuta(LJ,.07*max(0,1-nd/420))}}}
  }
  muller(nd,nv,tung);if(KB)KB.trainBusy=upptagen
  korsningar(P,dt,t)
 }
 const TAG=globalThis.KVTAG={tick,hopp:0,TIDER,K,S,
  // hopp till en minut i timmen (för tester)
  till(m){TAG.hopp=0;TAG.hopp=((m*60-klocka()%3600)+3600)%3600;for(const o of S){o.lag=0;o.rate=1}},
  pack:()=>S.slice(0,3).map(o=>Math.round(o.lag*10)/10),
  fran(l){for(let j=0;j<3;j++)if(Number.isFinite(l[j])&&abs(l[j]-S[j].lag)>1.5)S[j].lag=l[j]},
  // sekunder till nästa avgång på stationen
  nasta(){const t=klocka();return TIDER.filter(q=>q.sta&&!q.extra).map(q=>({namn:q.namn,om:((q.m*60-t)%3600+3600)%3600})).sort((a,b)=>a.om-b.om)},
  // Oskar: för uppdraget i Nyfors. till_ = nästa tåg åt ett håll (även ett som står inne), inne = står ett tåg åt det hållet på stationen,
  // ledigt = första tiden från t då stationen är fri, vagnset = ett helt löst tåg med mitten av första vagnen i origo och resten bakåt (+z)
  till_(namn,med){const t=klocka();return TIDER.map((q,j)=>{const u=lage(j,t-S[j].lag)[2];return {namn:q.namn,ok:q.sta&&q.namn===namn&&(med||!q.extra)&&u>-1e5,om:u<STA-8?max(0,-u):q.extra?1e9:3600-u}}).filter(q=>q.ok).sort((a,b)=>a.om-b.om)[0]||null},
  inne(dir){const t=klocka();return TIDER.some((q,j)=>{if(!q.sta||q.dir!==dir)return false;const u=lage(j,t-S[j].lag)[2];return u>1&&u<STA-2})},
  ledigt(t){const M=q=>q.dir>0?80:100;for(let k=0;k<6;k++){const q=TIDER.find(q=>!q.extra&&abs(((t-q.m*60)%3600+5400)%3600-1800)<M(q));if(!q)break;t+=M(q)+.5-(((t-q.m*60)%3600+5400)%3600-1800)}return t},   // åt samma håll räcker 80 s mellan tågen
  vagnset:()=>[-1,0,1].map((k,n)=>{const g=vagn(k,n);g.position.set(0,.07,n*VL);g.rotation.y=k>0?PI:0;return g}),
  // trafiken stannar vid bommen: högsta farten för bil o, annars null
  hold(o){for(const k of K){if(k.t<=0)continue;const dx=k.x-o.x,dz=k.z-o.z;if(abs(dx)>70||abs(dz)>70)continue;const c=cos(o.a),s=sin(o.a),f=dx*c+dz*s-10.5,r=dz*c-dx*s;if(abs(r)<k.w/2+3&&f>-1.5&&f<48)return max(0,(f-(o.front||2.2))*.7)}return null}}
 if(KB)KB.rail=TAG
 return TAG
}
