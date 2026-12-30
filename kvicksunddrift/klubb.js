// Isak 1.09: IBIS Clubhouse, den hemliga klubben under skjulet vid Väg 940 ("Tumbo-easteregg" i patchnoterna, lowkey som casinot).
// Luckan i skjulets golv öppnas med koden 1337. Klubben ligger i ett eget utrymme långt utanför kartan (KX,KZ), så att ingen
// kan gå eller köra in i den ovanifrån, och så att skogen inte behöver ritas när man är där nere.
// u = åt öster från rummets mitt, v = åt söder. Man räknas som nere i klubben om man står i rummet (KLUBB.inne), så att
// död, omstart och flytt till bilen fungerar av sig själva.
//
// plats(D,…) anropas från prepare i platser.js (golvet), bygg(…) från build i platser.js (allt som syns).
// game.js: KLUBB.init(api), label/use (E), tick (effekter, musik), karta (minikartan visar skjulet). world.js: light (ljuset).
// Takten räknas från datorns klocka, så att alla som är där nere ser och hör samma takt.
const {sin,cos,abs,min,max,hypot,floor,PI,random}=Math
const KX=120,KZ=6400,W=12,Z=9,H=5,BPM=124,KOD='1337'
const LUCKA=[.62,-.75]                       // luckans plats i skjulet (f mot dörren, r åt sidan)
const PALAR=[[-6.4,-3.7],[6.4,-3.7],[-6.4,2.6],[6.4,2.6]]
const UPP=[-9.6,7.6]                         // stegen upp till skjulet
const GAST=[[-2.6,-2.2],[-.6,-3],[1.7,-2.4],[3,-.6],[-3.1,.4],[-1.2,1],[1.1,.6],[2.4,2.4],[-2.2,2.8]]
// det man går in i: [u,v,halv bredd,halvt djup] eller [u,v,radie]
const HINDER=[...PALAR.map(([u,v])=>[u,v,1.25]),[0,-7.6,3.2,1.7],[-5,-7.4,.7,.7],[5,-7.4,.7,.7],[10.6,-.4,1.6,3.6],
 [-11,-2.6,.95,1.8],[-11,2.6,.95,1.8],[-9.2,-2.6,.5],[-9.2,2.6,.5],...GAST.map(([u,v])=>[u,v,.28])]
let Y=0,A=null,S=null,G=null,bild=null,lucka=null,kodOk=false,varInne=false,gar=0
const tid=()=>globalThis.KVM?.now?.()??Date.now()   // Kevin 0.156: samma klocka för alla i rummet
const beat=()=>tid()/1000*BPM/60
const inne=(x,z)=>abs(x-KX)<W&&abs(z-KZ)<Z
const nere=()=>!!A&&!A.home()&&inne(A.P.x,A.P.z)

// ------------------------------------------------------------ golvet och väggarna
function plats(D,{addPad,inside,skjul,height}){
 if(!skjul)return
 S=skjul;Y=height-9
 addPad(KX,KZ,0,W*2,Z*2,Y)
 inside.push({x:KX,z:KZ,c:1,s:0,w:W,d:Z})
}
function walk(x,z){
 const u=x-KX,v=z-KZ
 if(abs(u)>W-.45||abs(v)>Z-.45)return null
 for(const [a,b,w,d] of HINDER)if(d==null?hypot(u-a,v-b)<w+.25:abs(u-a)<w+.25&&abs(v-b)<d+.25)return null
 return {x,z,roadId:-1,level:0,under:false}
}

// ------------------------------------------------------------ allt som syns
function bygg({T,scene,cube,dansare}){
 if(!S)return
 const add=T.AdditiveBlending,basic=(c,o={})=>new T.MeshBasicMaterial({color:c,...o})
 const canvas=(w,h,draw,nearest)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(nearest)t.magFilter=t.minFilter=T.NearestFilter;return t}
 const g=new T.Group();g.position.set(KX,Y,KZ);scene.add(g)
 // lådor: L = vanliga ytor som ljuset faller på, E = ytor som lyser själva
 const L=[],E=[],o=new T.Object3D(),col=new T.Color()
 const box=(u,h,v,w,t,d,c)=>L.push([u,h,v,w,t,d,c]),lys=(u,h,v,w,t,d,c)=>E.push([u,h,v,w,t,d,c])
 const samla=(list,mat)=>{const m=new T.InstancedMesh(cube,mat,list.length);list.forEach(([u,h,v,w,t,d,c],i)=>{o.position.set(u,h,v);o.scale.set(w,t,d);o.rotation.set(0,0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,col.set(c))});m.frustumCulled=false;g.add(m);return m}

 // väggar av mörkt tegel med ljus nerifrån
 const tegel=canvas(1024,256,(c,w,h)=>{
  c.fillStyle='#15101c';c.fillRect(0,0,w,h)
  for(let r=0;r<16;r++)for(let i=-1;i<22;i++){const s=26+random()*20|0;c.fillStyle='rgb('+(s+10)+','+s+','+(s+16)+')';c.fillRect(i*48+(r%2)*24+1,r*16+1,46,14)}
  const f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'rgba(0,0,0,.75)');f.addColorStop(.65,'rgba(20,0,40,.25)');f.addColorStop(1,'rgba(190,40,255,.5)');c.fillStyle=f;c.fillRect(0,0,w,h)})
 const vagg=basic(0xffffff,{map:tegel}),golv=basic(0x15131b),tak=basic(0x07060a)
 const plan=(w,h,m,u,y,v,ry,rx=0)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(u,y,v);q.rotation.set(rx,ry,0,'YXZ');g.add(q);return q}
 plan(W*2,H,vagg,0,H/2,-Z,0);plan(W*2,H,vagg,0,H/2,Z,PI);plan(Z*2,H,vagg,-W,H/2,0,PI/2);plan(Z*2,H,vagg,W,H/2,0,-PI/2)
 plan(W*2,Z*2,golv,0,.005,0,0,-PI/2);plan(W*2,Z*2,tak,0,H,0,0,PI/2)
 for(const k of [-1,1]){lys(0,.06,k*(Z-.05),W*2,.06,.06,0xff2bd6);lys(k*(W-.05),.06,0,.06,.06,Z*2,0x7b2bff);lys(0,H-.12,k*(Z-.05),W*2,.05,.06,0x7b2bff)}

 // dansgolvet: 8 x 8 rutor som byter färg i takten
 const N=8,rutor=new T.InstancedMesh(cube,basic(0xffffff),N*N);rutor.frustumCulled=false
 for(let i=0;i<N*N;i++){o.position.set(i%N-3.5,.015,floor(i/N)-4);o.scale.set(.94,.03,.94);o.rotation.set(0,0,0);o.updateMatrix();rutor.setMatrixAt(i,o.matrix);rutor.setColorAt(i,col.set(0))}
 g.add(rutor)

 // fyra podier med pålar och dansare
 const cyl=new T.CylinderGeometry(1,1,1,28),krom=new T.MeshLambertMaterial({color:0xf2f4ff,emissive:0x55566a}),svart=new T.MeshLambertMaterial({color:0x17141d})
 const FARG=[0xff2b8a,0x2bd6ff,0xffb02b,0x8dff2b],DANS=[]
 const KLADER=[{top:0xe8247c,shorts:0x6a2bc4,hair:0x3b2416,skin:0xe0ac84},{top:0x19c5e0,shorts:0x14306b,hair:0xe6c36a,skin:0xf0c6a4},{top:0xf2a51d,shorts:0x9b1c1c,hair:0x16110f,skin:0x8d5a3b},{top:0x7be02b,shorts:0x20222b,hair:0xa8331f,skin:0xe8b795}]
 PALAR.forEach(([u,v],i)=>{
  const rund=(r,h,y,m)=>{const q=new T.Mesh(cyl,m);q.scale.set(r,h,r);q.position.set(u,y,v);g.add(q);return q}
  rund(1.2,.4,.2,svart);rund(1.23,.05,.36,basic(FARG[i]));rund(1.23,.05,.06,basic(FARG[i]))
  rund(.03,H-.4,(H+.4)/2,krom);rund(.12,.06,.43,krom);rund(.12,.08,H-.04,krom)
  const d=dansare({x:KX+u,y:Y+.4,z:KZ+v,R:.4},KLADER[i]);Object.assign(d,{t:i*2.6,th:i*1.7});DANS.push(d)
 })

 // DJ-båset: podium, bord med två skivspelare och mixer, två höga högtalartorn och en LED-vägg bakom
 box(0,.2,-7.6,6.4,.4,2.8,0x15131b);lys(0,.36,-6.19,6.4,.05,.03,0x2bd6ff)
 box(0,.92,-6.75,3.2,1.05,.7,0x0e0d13);box(0,1.47,-6.75,3.3,.06,.8,0x26232f)
 for(const k of [-1,1]){box(k*.95,1.53,-6.75,.75,.06,.6,0x08080b)
  box(k*3.9,1.5,-7.9,1.2,3,1.1,0x0c0b10);for(const h of [.6,1.45,2.3])box(k*3.9,h,-7.33,.86,.7,.04,0x25222c)}
 lys(0,1.52,-6.62,.4,.05,.25,0x37ff9a)
 const skivor=[-1,1].map(k=>{const q=new T.Mesh(cyl,new T.MeshLambertMaterial({color:0x1c1c22}));q.scale.set(.26,.02,.26);q.position.set(k*.95,1.57,-6.75);g.add(q)
  const m=new T.Mesh(cube,basic(FARG[k>0?1:0]));m.scale.set(.2,1.2,.5);m.position.set(.5,.2,0);q.add(m);return q})
 const kon=[];for(const k of [-1,1])for(const h of [.6,1.45,2.3]){const q=new T.Mesh(cyl,basic(0x3c3848));q.rotation.x=PI/2;q.scale.set(.28,.05,.28);q.position.set(k*3.9,h,-7.29);g.add(q);kon.push(q)}
 const lc=document.createElement('canvas');lc.width=96;lc.height=32;const lx=lc.getContext('2d'),lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;lt.magFilter=lt.minFilter=T.NearestFilter
 plan(7.2,2.4,basic(0xffffff,{map:lt}),0,3.35,-Z+.06,0)
 const namn=canvas(256,96,(c,w,h)=>{c.fillStyle='#0b0911';c.fillRect(0,0,w,h);c.font='italic 900 58px Arial';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff2bd6';c.shadowBlur=16;c.fillStyle='#ffd0f6';c.fillText('DJ TUMBO',w/2,h/2+3,w-20)})
 plan(2.3,.7,basic(0xffffff,{map:namn}),0,.95,-6.38,0)

 // baren längs östra väggen, med flaskor och neonskylt
 box(9.6,.55,-.4,.6,1.1,6.4,0x1d1420);box(9.5,1.13,-.4,.85,.07,6.6,0x3a2b45);lys(9.28,.1,-.4,.03,.06,6.4,0x8dff2b);lys(9.28,1.05,-.4,.03,.04,6.4,0x8dff2b)
 for(const h of [1.5,2.1,2.7]){box(11.75,h,-.4,.4,.05,5.6,0x2a2032);lys(11.9,h+.04,-.4,.05,.03,5.6,0x8a3cff)
  for(let i=0;i<15;i++)lys(11.72,h+.2,-3+i*.37,.1,.26+(i*7%4)*.04,.1,[0x3cff8f,0xff3c6e,0x3cb4ff,0xffc83c,0xb43cff][(i+h*10|0)%5])}
 for(let i=0;i<4;i++){const v=-2.7+i*1.55;box(8.75,.38,v,.07,.76,.07,0x8a8a95);box(8.75,.78,v,.4,.08,.4,0xb01848)}
 for(const [v,c] of [[-1.9,0x8dff2b],[-.3,0xff2bd6],[1.3,0x2bd6ff]]){lys(9.45,1.24,v,.08,.15,.08,c);box(9.45,1.18,v,.1,.02,.1,0xdddddd)}
 const skylt=(t,c,w=512)=>canvas(w,128,(x,W0,H0)=>{x.clearRect(0,0,W0,H0);x.font='italic 900 84px Arial';x.textAlign='center';x.textBaseline='middle';x.shadowColor=c;x.shadowBlur=26;x.strokeStyle=c;x.lineWidth=7;x.strokeText(t,W0/2,H0/2,W0-40);x.fillStyle='#fff';x.fillText(t,W0/2,H0/2,W0-40)})
 const neon=[[plan(3.6,.9,basic(0xffffff,{map:skylt('SKUMMA BAREN','#6dff2b'),transparent:true}),W-.06,3.75,-.4,-PI/2)],[plan(6.6,1.1,basic(0xffffff,{map:skylt('IBIS CLUBHOUSE','#ff2bd6',768),transparent:true}),1.5,3.3,Z-.06,PI)]].flat()

 // soffor och bord längs västra väggen
 for(const v of [-2.6,2.6]){box(-11.1,.25,v,.9,.5,3.4,0x6e1238);box(-11.65,.75,v,.3,.8,3.4,0x86164a);for(const k of [-1,1])box(-11.1,.4,v+k*1.75,.95,.75,.2,0x86164a)
  box(-9.2,.25,v,.12,.5,.12,0x777784);box(-9.2,.53,v,.85,.06,.85,0x221b2b);lys(-9.2,.6,v,.12,.1,.12,0xff9a3c);lys(-9.4,.62,v+.2,.06,.14,.06,0x3cff8f)}
 // stegen upp till luckan
 for(const k of [-1,1])box(UPP[0]+k*.32,H/2,Z-.35,.07,H,.07,0xb9bcc6);for(let h=.35;h<H;h+=.38)box(UPP[0],h,Z-.35,.64,.05,.05,0xb9bcc6)
 lys(UPP[0],H-.03,Z-.6,1,.03,1,0xffd9a0)
 plan(1.3,.33,basic(0xffffff,{map:skylt('UPP','#ffc23c'),transparent:true}),UPP[0]+1.35,2.3,Z-.06,PI)

 // ljusriggen i taket: rörliga lampor med ljuskäglor
 for(const v of [-4.6,3.6])box(0,H-.25,v,17,.12,.12,0x3b3944)
 const kg=new T.ConeGeometry(.95,6.2,20,1,true);kg.translate(0,-3.1,0)
 const toning=canvas(4,64,(c,w,h)=>{const f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'#fff');f.addColorStop(.5,'#666');f.addColorStop(1,'#000');c.fillStyle=f;c.fillRect(0,0,w,h)})
 const KAGLOR=[];for(let i=0;i<10;i++){const u=-7.6+(i%5)*3.8,v=i<5?-4.6:3.6,j=new T.Group();j.position.set(u,H-.35,v);g.add(j)
  const m=basic(0xffffff,{map:toning,transparent:true,opacity:.3,blending:add,depthWrite:false,side:T.DoubleSide}),q=new T.Mesh(kg,m);j.add(q)
  const hus=new T.Mesh(cube,svart);hus.scale.set(.26,.3,.26);j.add(hus);KAGLOR.push({j,m,i})}
 // lasrar från DJ-båset
 const LASER=[];for(let i=0;i<12;i++){const j=new T.Group();j.position.set(i<6?-2.9:2.9,3.1,-7.2);const m=basic(0x3cff5a,{transparent:true,opacity:.75,blending:add,depthWrite:false}),q=new T.Mesh(cube,m);q.scale.set(.018,.018,17);q.position.z=8.5;j.add(q);g.add(j);LASER.push({j,m,i})}
 // discokulan och ljusprickarna den kastar
 const kula=new T.Mesh(new T.IcosahedronGeometry(.48,3),new T.MeshLambertMaterial({color:0xe8ecff,emissive:0x44465a,flatShading:true}));kula.position.set(0,H-.95,-.5);g.add(kula);box(0,H-.25,-.5,.03,.5,.03,0x999999)
 const prick=canvas(64,64,(c)=>{const f=c.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#fff');f.addColorStop(.4,'#aaa');f.addColorStop(1,'#000');c.fillStyle=f;c.fillRect(0,0,64,64)})
 const NP=150,pos=new Float32Array(NP*3),riktning=[],pg=new T.BufferGeometry();for(let i=0;i<NP;i++){const y=-.98+1.6*i/NP,a=i*2.39996,r=Math.sqrt(1-y*y);riktning.push([a,y,r])}
 pg.setAttribute('position',new T.BufferAttribute(pos,3));const prickar=new T.Points(pg,new T.PointsMaterial({map:prick,size:.34,transparent:true,opacity:.8,blending:add,depthWrite:false}));prickar.frustumCulled=false;g.add(prickar)

 // rök: dis som driver över golvet hela tiden, och puffar ur de två rökmaskinerna
 const molnT=canvas(128,128,(c)=>{for(let i=0;i<26;i++){const x=64+(random()-.5)*56,y=64+(random()-.5)*56,r=16+random()*22,f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'rgba(255,255,255,.17)');f.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=f;c.fillRect(0,0,128,128)}})
 for(const k of [-1,1]){box(k*5,.25,-7.4,.8,.5,.9,0x24222b);box(k*5,.35,-6.9,.22,.22,.14,0x55525f);lys(k*5+.25,.42,-6.94,.05,.05,.02,0xff3c3c)}
 const DIS=[],moln=()=>{const s=new T.Sprite(new T.SpriteMaterial({map:molnT,transparent:true,opacity:.2,depthWrite:false}));g.add(s);return s}
 for(let i=0;i<18;i++)DIS.push({s:moln(),u:(random()-.5)*20,v:(random()-.5)*14,h:.35+random()*1.1,r:3+random()*2.4,f:random()*6})
 const PUFF=[];for(let i=0;i<20;i++)PUFF.push({s:moln(),i,k:i%2?1:-1})

 // folk: publiken, DJ:n och bartendern
 const mats=new Map(),lm=c=>{if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
 function gubbe(u,v,h,ry,{troja,byxor,har,hud,lurar}){
  const G0=new T.Group();G0.position.set(u,h,v);G0.rotation.y=ry;g.add(G0)
  const bx=(p,x,y,z,w,t,d,c)=>{const m=new T.Mesh(cube,lm(c));m.position.set(x,y,z);m.scale.set(w,t,d);p.add(m)}
  const led=(p,x,y)=>{const q=new T.Group();q.position.set(x,y,0);p.add(q);return q},kropp=led(G0,0,0),ben=[],armar=[]
  for(const k of [-1,1]){const b=led(kropp,k*.11,.86);bx(b,0,-.4,0,.16,.82,.19,byxor);bx(b,0,-.82,.04,.17,.08,.28,0xe8e8ee);ben.push(b)}
  const brost=led(kropp,0,.88);bx(brost,0,.29,0,.45,.6,.27,troja);bx(brost,0,.62,0,.11,.08,.11,hud)
  for(const k of [-1,1]){const a=led(brost,k*.28,.53);bx(a,0,-.15,0,.13,.34,.15,troja);const f=led(a,0,-.3);bx(f,0,-.15,0,.11,.32,.12,hud);armar.push([a,f,k])}
  const huvud=led(brost,0,.8);bx(huvud,0,0,0,.25,.29,.26,hud);bx(huvud,0,.14,-.01,.28,.09,.29,har);bx(huvud,0,.02,-.13,.27,.24,.05,har)
  for(const k of [-1,1])bx(huvud,k*.06,.02,.131,.035,.035,.01,0x15171c)
  if(lurar){bx(huvud,0,.2,0,.32,.05,.08,0x111111);for(const k of [-1,1])bx(huvud,k*.15,.02,0,.06,.15,.15,0xff2bd6)}
  return {G0,kropp,brost,ben,armar,huvud,ry,kl:{troja,byxor,har,hud,lurar}}}
 // Oskar 0.279: mannekänger i Grafik Hög (KVmanna i life.js). De följer de gamla lederna, som ligger kvar osynliga
 const nv=new T.Vector3(),hx=c=>'#'+new T.Color(c).getHexString()
 function manne(p,i){
  if(!p.r){if(!globalThis.KVmanna)return;const {troja,byxor,har,hud,lurar}=p.kl,hatt=lurar?p.huvud.children.slice(-3):[],tjej=!lurar&&i%2
   p.r=globalThis.KVrigg(g);globalThis.KVmanna(p.r,{fran:p.G0,hatt,har,full:true,st:[hx(troja),hx(byxor),'#e8e8ee',null,'',(tjej?[5,2,18]:[0,11,7])[i%3]+'.0','180.'+(tjej?68:78)+'.1.'+(hud===0x8d5a3b?4:hud===0xf0c6a4?1:0)+'.0.'+(tjej?1:0)]})}
  const {r,G0,kropp,brost,ben,armar,huvud}=p,c=cos(p.ry),s=sin(p.ry),bx=brost.rotation.x+kropp.rotation.x,bz=kropp.rotation.z+brost.rotation.z;r.g.visible=true
  r.g.rotation.set(bx,G0.rotation.y+kropp.rotation.y+brost.rotation.y,bz);nv.set(0,-.874,0).applyEuler(r.g.rotation);const q=kropp.position;r.g.position.set(G0.position.x+q.x*c+q.z*s+nv.x,G0.position.y+q.y+.88+nv.y,G0.position.z-q.x*s+q.z*c+nv.z)
  r.legs.forEach((l,j)=>l[0].rotation.set(ben[j].rotation.x-bx,0,ben[j].rotation.z-bz));r.head.rotation.copy(huvud.rotation)
  r.arms.forEach((l,j)=>{l[0].rotation.copy(armar[j][0].rotation);l[2].rotation.copy(armar[j][1].rotation)})}
 const TROJA=[0xf23c5a,0x3c8cf2,0xf2d23c,0x3cf29a,0xb45cff,0xffffff,0xff8a3c,0x2be0d0,0xff5ccf],HAR=[0x2a1a10,0xd8b060,0x111111,0x7a3a1c],HUD=[0xe0ac84,0xf0c6a4,0x8d5a3b,0xc98f66]
 const PUBLIK=GAST.map(([u,v],i)=>gubbe(u,v,.03,Math.atan2(-u,-6.8-v)+(i%3-1)*.4,{troja:TROJA[i],byxor:i%2?0x20263a:0x2b2b30,har:HAR[i%4],hud:HUD[(i*3+1)%4]}))
 const dj=gubbe(0,-7.45,.4,0,{troja:0x111116,byxor:0x1c1c26,har:0x15110d,hud:0xe0ac84,lurar:true})
 const bar=gubbe(10.7,-.4,0,-PI/2,{troja:0x5a1030,byxor:0x15151a,har:0x111111,hud:0xc98f66})
 samla(L,new T.MeshLambertMaterial());samla(E,basic(0xffffff))

 // luckan i skjulets golv: svart hål med ljus nerifrån, och ett lock med knappsats
 {const l=new T.Group();l.position.set(S.x+cos(S.a)*LUCKA[0]-sin(S.a)*LUCKA[1],S.y0+S.FL,S.z+sin(S.a)*LUCKA[0]+cos(S.a)*LUCKA[1]);l.rotation.y=-S.a;scene.add(l)
  const b=(p,x,y,z,w,t,d,m)=>{const q=new T.Mesh(cube,m);q.position.set(x,y,z);q.scale.set(w,t,d);p.add(q);return q}
  const lam=c=>new T.MeshLambertMaterial({color:c}),jarn=lam(0x34363c)
  for(const k of [-1,1]){b(l,k*.43,.02,0,.06,.04,.92,jarn);b(l,0,.02,k*.43,.92,.04,.06,jarn)}
  b(l,0,.008,0,.8,.01,.8,basic(0x05030a))
  const sken=basic(0xc03cff,{transparent:true,opacity:0,blending:add,depthWrite:false,map:prick}),sk=new T.Mesh(new T.PlaneGeometry(.8,.8),sken);sk.rotation.x=-PI/2;sk.position.y=.02;l.add(sk)
  for(const k of [-1,1])b(l,.2,.02,k*.18,.05,.012,.05,jarn)
  const lock=new T.Group();lock.position.set(-.4,.035,0);l.add(lock)
  for(let i=0;i<4;i++)b(lock,.4,0,-.3+i*.2,.8,.03,.192,lam(i%2?0x5b432e:0x654b34))
  for(const x of [.12,.68])b(lock,x,.018,0,.06,.012,.8,jarn)
  b(lock,.62,.03,.2,.16,.03,.2,lam(0x15161a));b(lock,.57,.047,.2,.04,.006,.14,basic(0x35ff6a));for(let i=0;i<9;i++)b(lock,.61+(i/3|0)*.03,.047,.15+(i%3)*.05,.02,.006,.034,lam(0xb8bcc4))
  b(lock,.62,.04,-.2,.05,.03,.2,lam(0x9a9da5))
  lucka={lock,sken,open:0,mal:0}}

 // allt rör sig i takten
 let ledT=0,lt0=0
 bild=(dt,t,B)=>{
  const slag=B%1,puls=Math.exp(-slag*4),takt=floor(B),fas=floor(B/32)%4,hue=(takt*.137)%1
  for(let i=0;i<N*N;i++){const a=i%N,b=floor(i/N);let on,h=hue
   if(fas===0){on=(a+b+takt)%2?1:.06;h=hue+(a+b)*.02}
   else if(fas===1){const d=hypot(a-3.5,b-3.5),q=abs(d-slag*5.5);on=max(.05,1-q);h=hue+d*.06}
   else if(fas===2){on=(sin(i*91.7+takt*7.3)*43758.5%1+1)%1>.55?1:.05;h=(i*.618+takt*.21)%1}
   else{on=.12+.88*max(0,sin(a*.8+B*PI/2)*cos(b*.8-B*PI/4));h=hue+a*.05+b*.03}
   rutor.setColorAt(i,col.setHSL(((h%1)+1)%1,1,.5*on*(.55+.45*puls)))}
  rutor.instanceColor.needsUpdate=true
  for(const [i,d] of DANS.entries())d.step(dt*1.25,i)
  for(const [i,p] of PUBLIK.entries()){const w=B*PI+(i%3)*.25,hopp=abs(sin(w)),upp=(floor(B/8)+i)%3===0?1:0
   p.G0.position.y=.03+hopp*(upp?.13:.05);p.kropp.rotation.z=.09*sin(w/2+i);p.G0.rotation.y=p.ry+.35*sin(B*PI/8+i)
   p.brost.rotation.x=.1*hopp;p.huvud.rotation.x=.18*hopp-.05
   p.ben.forEach((b,k)=>{b.rotation.x=(k?1:-1)*.22*sin(w)})
   for(const [a,f,k] of p.armar){a.rotation.x=upp?-2.7+.25*sin(w):-.6-.35*sin(w+k);a.rotation.z=k*(upp?.25:.18);f.rotation.x=upp?-.2:-1.1}}
  dj.huvud.rotation.x=.24*abs(sin(B*PI));dj.kropp.rotation.z=.05*sin(B*PI/2);dj.brost.rotation.x=.14
  for(const [a,f,k] of dj.armar){const upp=k>0&&floor(B/16)%2;a.rotation.x=upp?-2.7+.3*sin(B*PI):-.95+.08*sin(B*PI*k);f.rotation.x=upp?-.15:-.5;a.rotation.z=upp?.15:0}
  bar.kropp.rotation.z=.03*sin(B*PI/2);bar.huvud.rotation.y=.4*sin(t*.5);for(const [a,f] of bar.armar){a.rotation.x=-1.05+.12*sin(t*11);f.rotation.x=-.7}
  PUBLIK.forEach(manne);manne(dj,0);manne(bar,1)
  skivor.forEach((q,i)=>q.rotation.y=-t*3.4*(i?1:1.04));for(const q of kon){const s=.28*(1+.13*puls);q.scale.set(s,.05,s)}
  for(const {j,m,i} of KAGLOR){j.rotation.set(.75*sin(B*PI/8+i*.7),0,.7*cos(B*PI/(fas%2?6:10)+i*1.1));m.color.setHSL((hue+i*.1)%1,1,.55);m.opacity=(floor(B/2)+i)%3?.2+.35*puls:.05}
  for(const {j,m,i} of LASER){const k=i%6-2.5;j.rotation.set(.12+.16*sin(B*PI/8+(i>5?1.5:0)),k*.17+.4*sin(B*PI/16)*(i<6?1:-1),0);m.color.setHSL(fas%2?.36:(.83+hue*.2)%1,1,.5);m.opacity=floor(B/4)%4===3?0:.45+.5*puls}
  kula.rotation.y=t*.5
  for(let i=0;i<NP;i++){const [a,y,r]=riktning[i],q=a+t*.22,dx=r*cos(q),dz=r*sin(q),kx=((dx>0?W-.1:-W+.1))/dx,kz=((dz>0?Z-.1:-Z+.1)+.5)/dz,ky=(y>0?.85:-(H-1.0))/y,k=min(kx>0?kx:99,kz>0?kz:99,ky>0?ky:99);pos[i*3]=dx*k;pos[i*3+1]=H-.95+y*k;pos[i*3+2]=-.5+dz*k}
  pg.attributes.position.needsUpdate=true;prickar.material.color.setHSL((t*.05)%1,.5,.75)
  for(const d of DIS){d.s.position.set(d.u+sin(t*.13+d.f)*1.6,d.h,d.v+cos(t*.1+d.f)*1.3);d.s.scale.setScalar(d.r);d.s.material.rotation=t*.04+d.f;d.s.material.opacity=.2;d.s.material.color.setHSL((hue+d.f*.04)%1,.75,.5+.12*puls)}
  for(const p of PUFF){const q=((t+p.i*.17)%9)/3.6;p.s.visible=q<1;if(q<1){p.s.position.set(p.k*(5-q*2.6)+sin(p.i*3+q*3)*.5,.4+q*1.7,-6.7+q*5.5);p.s.scale.setScalar(.5+q*3.8);p.s.material.opacity=.6*(1-q);p.s.material.color.setHSL((hue+.5)%1,.35,.8)}}
  for(const [i,n] of neon.entries())n.material.opacity=sin(t*17+i*5)>.985?.35:.85+.15*puls
  ledT+=dt;if(ledT>.05){ledT=0;lt0+=1;lx.fillStyle='#050308';lx.fillRect(0,0,96,32)
   if(fas===3){lx.font='900 26px Arial';lx.textBaseline='middle';lx.fillStyle='hsl('+hue*360+' 100% 60%)';lx.fillText('IBIS CLUBHOUSE',96-(lt0*1.6)%340,17)}
   else for(let i=0;i<24;i++){const h=(6+20*abs(sin(i*.7+B*.9)*cos(i*.33-B*.5)))*(.45+.55*puls);for(let y=0;y<h;y+=3){lx.fillStyle='hsl('+((hue*360+i*5+y*5)%360)+' 100% 55%)';lx.fillRect(i*4,31-y,3,2)}}
   lt.needsUpdate=true}
 }
 g.traverse(q=>{q.raycast=()=>{}})   // bilkamerans krockkontroll i game.js ska inte titta på klubben (den klarar inte rökens sprites)
 G={g,DANS};synlig(false)
}
function synlig(on){if(!G||G.on===on)return;G.on=on;G.g.visible=on;for(const d of G.DANS)d.g.visible=on}

// körs varje bildruta från PL.frame
let bildT=0
function frame(P,dt){
 if(!G)return
 const har=inne(P.x,P.z)&&!!P.park
 luckLyss();synlig(har)
 lucka.open+=(lucka.mal-lucka.open)*min(1,dt*4);lucka.lock.rotation.z=lucka.open*1.85;lucka.sken.opacity=lucka.open*(.75+.25*sin(beat()*PI*2))
 if(har){bildT+=dt;bild(min(dt,.1),bildT,beat())}
}
// ljuset: solen släcks och rummet får klubbens färger, som pulserar i takten
let c1=null
function light(sun,hemi,scene,cam,P){
 const har=!!G&&!!P.park&&inne(P.x,P.z);cam.far=har?60:1300
 if(!har)return
 const B=beat(),h=(floor(B)*.137)%1,puls=Math.exp(-(B%1)*4)
 sun.intensity=0;hemi.intensity=1.5+1.5*puls;hemi.color.setHSL(h,.75,.62);hemi.groundColor.setHSL((h+.45)%1,.8,.4);scene.fog.color.setHex(0x120818)
}

// ------------------------------------------------------------ luckan, koden och trappan
let ui=null,siffror=''
function knappsats(){
 if(!ui){
  const st=document.createElement('style');st.textContent=`#kod{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#000a}#kod[hidden]{display:none}
#kod>div{width:250px;padding:18px;border-radius:16px;background:linear-gradient(#24262c,#131418);border:2px solid #44474f;box-shadow:0 20px 60px #000c}
#kod output{display:block;height:54px;margin-bottom:14px;border-radius:8px;background:#04140a;color:#3dff7c;font:700 32px/54px Consolas,monospace;letter-spacing:.35em;text-align:center;text-indent:.35em}
#kod.fel output{color:#ff4242;background:#1c0505;letter-spacing:.08em;font-size:24px}#kod.fel>div{animation:kodfel .3s}@keyframes kodfel{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}
#kod section{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#kod button{height:52px;border:0;border-radius:9px;background:#3a3d45;color:#fff;font:700 21px Arial;cursor:pointer}#kod button:hover{background:#535762}
#kodut{position:fixed;inset:0;z-index:39;background:#000;opacity:0;pointer-events:none;transition:opacity .45s}`
  document.head.append(st)
  ui=document.createElement('div');ui.id='kod';ui.hidden=true;ui.innerHTML='<div><output></output><section>'+['1','2','3','4','5','6','7','8','9','✕','0','C'].map(k=>'<button data-k="'+k+'">'+k+'</button>').join('')+'</section></div>'
  document.body.append(ui)
  for(const b of ui.querySelectorAll('button'))b.onclick=()=>tryck(b.dataset.k)
  addEventListener('keydown',e=>{if(ui.hidden)return
   const k=/^(Digit|Numpad)\d$/.test(e.code)?e.code.slice(-1):e.code==='Backspace'?'C':e.code==='Escape'||e.code==='KeyE'&&!e.repeat?'✕':''
   e.preventDefault();e.stopImmediatePropagation();if(k)tryck(k)},true)
 }
 siffror='';A.P.talk=true;A.stanna();ui.classList.remove('fel');ui.hidden=false;visa()
}
function visa(t){ui.querySelector('output').textContent=t||siffror.padEnd(4,'·')}
function stang(){ui.hidden=true;A.P.talk=false;A.cursor()}
function tryck(k){
 if(ui.classList.contains('fel'))return
 if(k==='✕')return stang()
 if(k==='C')siffror='';else if(siffror.length<4)siffror+=k
 visa();pip(k==='C'?300:620+40*(+k||0),.07)
 if(siffror.length<4)return
 if(siffror===KOD){kodOk=true;lucka.mal=1;pip(990,.25);setTimeout(()=>{stang();ner()},350)}
 else{ui.classList.add('fel');visa('FEL KOD');pip(140,.35);setTimeout(()=>{ui.classList.remove('fel');siffror='';visa()},900)}
}
function pip(f,len){const s=A.sound();if(!s?.ac||!s.out||!A.playing())return;const ac=s.ac,o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(s.out);o.start(t);o.stop(t+len)}
let svart=null
function tona(nar){
 if(gar)return;gar=1
 if(!svart){svart=document.createElement('div');svart.id='kodut';document.body.append(svart)}
 A.stanna()
 setTimeout(()=>svart.style.opacity=1,lucka.open>.8?20:650)
 // dör man eller flyttas under tiden avbryts det
 const x=A.P.x,z=A.P.z;setTimeout(()=>{if(A.P.park&&hypot(A.P.x-x,A.P.z-z)<3)nar();setTimeout(()=>{svart.style.opacity=0;gar=0},180)},lucka.open>.8?520:1150)
}
function flytta(x,z,a){const P=A.P;Object.assign(P,{x,z,a,roadId:-1,level:0,under:false,jumpY:0,jumpV:0,walkV:0,sideV:0,vx:0,vz:0,camA:0,look:0,emote:null,kbx:0,kbz:0});A.stanna()}
function ner(){lucka.mal=1;globalThis.KVM?.x.send('*','lucka','1');tona(()=>flytta(KX+UPP[0],KZ+UPP[1]-.5,-PI/4))}
// Kevin 0.156: de andra ser och hör till att luckan öppnas när någon går ner eller kommer upp
let lyss=false,stangT=0
function luckLyss(){if(lyss||!globalThis.KVM?.x)return;lyss=true;KVM.x.on(d=>{if(d.k!=='lucka'||!lucka)return;lucka.mal=1;clearTimeout(stangT);stangT=setTimeout(()=>{if(!gar)lucka.mal=0},2600)})}
function upp(){globalThis.KVM?.x.send('*','lucka','1');tona(()=>{const f=LUCKA[0]+.1,r=.05;flytta(S.x+cos(S.a)*f-sin(S.a)*r,S.z+sin(S.a)*f+cos(S.a)*r,S.a);setTimeout(()=>lucka.mal=0,900)})}

const MENY=[{id:'sorja',n:'Grön sörja',i:'🧉',pris:40},{id:'myst',n:'Mystisk drink',i:'🧪',pris:75},{id:'nattsvart',n:'Nattsvart shot',i:'🖤',pris:120}]
function label(P){
 if(!S||!P.park||gar||P.talk)return ''
 if(inne(P.x,P.z)){const u=P.x-KX,v=P.z-KZ
  if(hypot(u-UPP[0],v-UPP[1])<1.5)return 'Klättra upp'
  if(u>7.4&&abs(v+.4)<3.7)return 'Prata med bartendern på IBIS'
  return ''}
 const dx=P.x-S.x,dz=P.z-S.z,f=dx*cos(S.a)+dz*sin(S.a),r=dz*cos(S.a)-dx*sin(S.a)
 return hypot(f-LUCKA[0],r-LUCKA[1])<.68?kodOk?'Klättra ner':'Lucka i golvet':''
}
function use(l){
 if(l==='Lucka i golvet'){knappsats();return true}
 if(l==='Klättra ner'){ner();return true}
 if(l==='Klättra upp'){upp();return true}
 if(l==='Prata med bartendern på IBIS'){A.talk('Bartendern','"Fråga inte vad som är i dem. Jag vet inte heller."',MENY,q=>A.buyItem(q,'Bartendern'));return true}
 return false
}

// ------------------------------------------------------------ de mystiska drinkarna
// Varje effekt har en egen klocka (sekunder kvar), så att flera kan vara igång samtidigt. FX läses av buffs() i game.js.
const FX={snabb:0,seg:0,hopp:0,liten:0,vrid:0}
const NAMN={snabb:'⚡ Turboben',seg:'🐌 Sega ben',hopp:'🦘 Kängurublod',liten:'🐜 Krympt',vrid:'🙃 Upp och ner'}
const ge=(k,s,text)=>()=>{FX[k]=max(FX[k],s);A.notify(text,3)}
const UTFALL={
 do:()=>A.die('drinken var förgiftad'),
 snabb:ge('snabb',30,'⚡ DINA BEN BRINNER! Spring!'),
 seg:ge('seg',20,'🐌 Dina ben är gjorda av cement …'),
 hopp:ge('hopp',30,'🦘 Känguruben! Testa att hoppa'),
 liten:ge('liten',30,'🐜 Vänta … varför är allt så stort?'),
 vrid:ge('vrid',18,'🙃 Vem har vänt på världen?'),
 pengar:()=>{const n=100+floor(random()*201);A.pengar(n);A.notify('💸 Du hittade '+n+' kr i botten av glaset',3)},
 hel:()=>{A.hela();A.notify('💚 Du har aldrig mått bättre',3)},
 inget:()=>A.notify('… det var bara Cola',2.6),
 borta:()=>A.vakna('Du vaknade på en gata. Vad hände?')
}
// hur troligt varje utfall är: sörjan är snäll, shoten är farlig
const CHANS={
 sorja:{snabb:3,hopp:3,seg:3,liten:2,hel:2,inget:4},
 myst:{do:2,snabb:3,hopp:2,seg:2,liten:3,vrid:3,pengar:2,hel:1,borta:1},
 nattsvart:{do:5,snabb:4,hopp:2,vrid:3,pengar:3,borta:3}
}
function drick(id,tvinga){
 A.notify('Du sveper glaset … det smakar batterisyra',2)
 let kvar=random()*Object.values(CHANS[id]).reduce((a,b)=>a+b),val=tvinga
 if(!val)for(const [k,n] of Object.entries(CHANS[id])){val=k;if((kvar-=n)<0)break}
 setTimeout(()=>{if(!A.home()&&!A.P.junDown)UTFALL[val]()},1500)
}
const fart=()=>FX.seg>0?-65:FX.snabb>0?200:0          // procent på springfarten
const lista=()=>Object.keys(FX).filter(k=>FX[k]>0).map(k=>NAMN[k]+' · '+Math.ceil(FX[k])+' s')

// ------------------------------------------------------------ varje bildruta från game.js
function tick(dt){
 if(!A)return
 const P=A.P
 for(const k in FX)if(FX[k]>0){FX[k]=max(0,FX[k]-dt);if(!FX[k])A.notify(NAMN[k].slice(2).trim()+' har gått över',2)}
 if(P.junDown||P.hp<=0)for(const k in FX)FX[k]=0
 const m=(k,mal,v)=>v+(mal-v)*min(1,dt*2.5)
 P.hopp=FX.hopp>0?1.55:1
 P.krymp=m(0,FX.liten>0?.3:1,P.krymp??1);if(abs(P.krymp-1)<.004)P.krymp=1
 P.vrid=m(0,FX.vrid>0?PI:0,P.vrid||0);if(P.vrid<.004)P.vrid=0
 const har=nere()
 if(har&&!varInne)A.notify('Välkommen till IBIS Clubhouse',3)
 if(!har&&varInne&&lucka&&!gar)lucka.mal=0
 varInne=har
 globalThis.KVKSK?.tick(dt,P.x,P.z);musik(har||(globalThis.KVHANDELSER?.fest()?2:A.home()?false:globalThis.KVKSK?.vol(P.x,P.z)||false))   // William 0.227: lokalfesten på KSK, svagare längre bort
   // Oskar 0.192: samma låt hemma hos Tommen, lägre
}
// house i 124 bpm: rak bastrumma, klapp på 2 och 4, öppen hihat på baktakten, svängiga shakers, studsig bas och pianoackord
let M=null,nasta=0
// ackorden (Hz för grundtonen, sedan halvtoner): Am9, Fmaj9, Dm9, Em7, en takt var
const ACK=[[55,[12,15,19,22,26]],[43.65,[16,19,23,24,31]],[36.71,[19,22,26,27,31]],[41.2,[15,19,22,24,27]]]
const PIANO=[1,0,0,1,0,0,1,0,0,0,1,0,0,1,0,0],BASGANG=[0,null,null,0,null,null,12,null,null,0,null,7,null,null,10,12]
function musik(har){
 const s=A.sound();if(!s?.ac||!s.out)return
 const ac=s.ac,vol=har&&A.playing()&&!A.home()?har===2?.55:har===true?1.1:har:0,now=ac.currentTime
 if(!M){if(!vol)return
  const g=ac.createGain(),k=ac.createDynamicsCompressor(),pump=ac.createGain(),N=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),c=N.getChannelData(0)
  for(let i=0;i<c.length;i++)c[i]=random()*2-1
  g.gain.value=0;pump.connect(g);g.connect(k).connect(s.out);M={g,pump,N}}
 M.g.gain.setTargetAtTime(vol,now,har?.12:.06)          // tystnar direkt när man klättrar upp
 if(!vol){nasta=0;return}
 const len=60/BPM/4,T0=tid()/1000,n0=Math.ceil((T0+.03)/len)
 if(nasta<n0||nasta>n0+16)nasta=n0
 while(nasta*len<T0+.3){steg(ac,nasta,now+nasta*len-T0,len);nasta++}
}
function steg(ac,n,t,len){
 const i=n%16,takt=floor(n/16)%16,paus=takt===15&&i>7,lugn=takt>=8&&takt<10   // två takter utan bastrumma, sedan full fart igen
 if(i%2)t+=len*.17                                                              // sväng
 const env=(node,topp,l,ut=M.g)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(topp,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+l);node.connect(g).connect(ut)}
 const osc=(typ,f,l)=>{const o=ac.createOscillator();o.type=typ;o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+l);return o}
 const filt=(node,typ,f,q=1)=>{const b=ac.createBiquadFilter();b.type=typ;b.frequency.setValueAtTime(f,t);b.Q.value=q;node.connect(b);return b}
 const brus=(typ,f,l)=>{const b=ac.createBufferSource();b.buffer=M.N;b.start(t,random()*.5);b.stop(t+l);return filt(b,typ,f)}
 if(i%4===0&&!paus&&!lugn){const o=osc('sine',150,.36);o.frequency.exponentialRampToValueAtTime(48,t+.08);env(o,1,.33);env(brus('highpass',3500,.02),.16,.012)
  M.pump.gain.setValueAtTime(.35,t);M.pump.gain.linearRampToValueAtTime(1,t+len*2.8)}
 if(i%8===4){env(brus('bandpass',1700,.2),.55,.16);env(brus('highpass',5000,.12),.12,.1)}
 if(i%4===2)env(brus('highpass',7500,.2),.2,.16)
 env(brus('highpass',10500,.05),i%2?.05:.08,.035)
 const [rot,ton]=ACK[takt%4],ba=BASGANG[i]
 if(ba!=null&&!lugn){const f=rot*2**(ba/12)*(rot<45?2:1);env(filt(osc('sawtooth',f,len*1.6),'lowpass',420,3),.42,len*1.5,M.pump);env(osc('sine',f,len*1.6),.4,len*1.5,M.pump)}
 // pianot: varje ton är två lätt ostämda strängar och en ljus anslagston
 if(PIANO[i]&&!paus)for(const h of ton){const f=rot*4*2**((h-12)/12),l=.42
  env(filt(osc('triangle',f,l),'lowpass',3800),.13,l,M.pump);env(filt(osc('sawtooth',f*1.004,l),'lowpass',lugn?1100+i*160:1900),.04,l*.8,M.pump);env(osc('sine',f*4,.09),.018,.08,M.pump)}
 // mjuk orgelmatta under varje takt
 if(i===0)for(const h of ton.slice(0,4)){const o=osc('sine',rot*4*2**((h-12)/12),len*16),g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.2);g.gain.linearRampToValueAtTime(0,t+len*15.8);o.connect(g).connect(M.pump)}
 if(paus)env(brus('bandpass',900+i*300,.1),.12+.02*i,.08)
}
// minikartan: visa skjulet i stället för platsen utanför kartan
function karta(rita){
 if(!nere())return rita()
 const P=A.P,{x,z}=P;P.x=S.x;P.z=S.z;try{rita()}finally{P.x=x;P.z=z}
}
export const KLUBB=globalThis.KLUBB={plats,bygg,frame,light,walk,inne,nere,label,use,tick,karta,drick,fart,lista,FX,UTFALL,skjul:()=>S,init:a=>{A=a}}
