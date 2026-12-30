// Oskar 0.204: alla som går och cyklar har ett ärende. De kommer hemifrån, gör det de ska och går hem med det de hämtade.
// Vägarna ligger i arenden-data.js. Schemat är sekunder på en slinga: [längd,från meter,till meter,vad,{mot: riktning,dold,…}].
// w.t räknas i meter (sekunder · fart) ur rummets klocka som förut, så att alla ser samma person på samma ställe.
import {GAENDE,CYKLANDE} from './arenden-data.js'
import {Bygg,bil,fordon} from './trafikbilar.js'
const {cos,sin,min,max,abs,hypot,atan2,PI}=Math
// det de bär: på vägen dit, framme och på vägen hem
const SAKER={handla:[0,0,'kasse'],pant:['pant','pant','kasse'],papas:[0,0,'pizza'],glass:[0,0,'strut'],gym:['vaska',0,'vaska'],fiska:['spo','spo','spo'],blommor:['blommor','blommor',0],bud:['paket','paket',0],
 post:['post','post','post'],bad:['handduk',0,'handduk'],golf:['golfbag','klubba','golfbag'],skola:['rygga',0,'rygga'],traning:['boll','trixa','boll'],korv:[0,0,'burgare'],kaffe:[0,0,'mugg'],buss:['rygga','rygga','rygga'],
 mecka:[0,'nyckel',0],tvatta:[0,'svamp',0],klippa:['klippare','klippare','klippare'],kratta:['kratta','kratta','kratta'],
 cpapas:[0,0,'rpizza'],chandla:[0,0,'rkasse'],cgym:['rygga','rygga','rygga'],cbud:['kub','kub','kub'],cskola:['rygga','rygga','rygga'],ckorv:[0,0,'rpizza'],ckompis:[0,0,0],cbad:['rygga','rygga','rygga']}
export function arenden({T,D,scene,person,azitasSlump,route,heightAt,nyCykel,pose}){
 const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
 // ---- sakerna. fast: h = höger hand, k = kroppen, r = cykelns pakethållare
 const TROJ=[0xc8402c,0x2a63b8,0x3a8a4a,0xe0a526,0x733868]
 const RITA={
  kasse:['h',(b,i)=>{b.box(0,-.2,0,.14,.32,.3,i%2?0xf4f1ea:0xd9242b).box(0,-.19,0,.145,.1,.2,i%2?0xd9242b:0xf4f1ea);for(const s of [-1,1])b.stav([s*.05,-.04,-.08],[0,.02,0],.012,.012,0x3a3a3a).stav([s*.05,-.04,.08],[0,.02,0],.012,.012,0x3a3a3a);b.stav([.02,-.08,.1],[.03,.1,.16],.035,.035,0x7fae4a).box(-.02,-.02,-.08,.08,.07,.1,0xc88a45)}],
  pant:['h',b=>{b.loft([[.02,-.02],[.1,-.12],[.15,-.3],[.1,-.42]].map(([r,y])=>[0,1,2,3,4,5,6].map(k=>[cos(k*1.0472)*r,y,sin(k*1.0472)*r])),0x2f6fae)}],
  pizza:['k',b=>{b.box(0,1.06,.4,.38,.05,.38,0xe9dcc2).box(0,1.087,.4,.2,.004,.2,0xc8402c)},'bar'],
  strut:['h',(b,i)=>{b.loft([[.004,-.09],[.035,.03]].map(([r,y])=>[0,1,2,3,4,5,6].map(k=>[cos(k*1.0472)*r,y,sin(k*1.0472)*r])),0xd9a35c);b.box(0,.06,0,.075,.07,.075,[0xf3e3b5,0xe88fa5,0x6b4430,0x9fd3b0][i%4]).box(0,.115,0,.05,.05,.05,[0xe88fa5,0xf6f1e6][i%2])},'at'],
  burgare:['h',b=>{b.box(0,-.01,0,.12,.03,.12,0xc88a45).box(0,.013,0,.13,.018,.13,0x5a3423).box(0,.03,0,.135,.014,.135,0x6fa04a).box(0,.06,0,.12,.05,.12,0xc88a45)},'at'],
  mugg:['h',b=>{b.box(0,.03,0,.075,.13,.075,0xf4f1ea).box(0,.03,0,.08,.05,.08,0x7a4a2a).box(0,.1,0,.085,.018,.085,0x2b2b2b)},'at'],
  vaska:['h',(b,i)=>{b.box(0,-.17,0,.2,.2,.44,[0x23272b,0x2a63b8,0x733868][i%3]).box(0,-.17,0,.205,.05,.445,0xd7dbdd);for(const z of [-.1,.1])b.stav([0,-.07,z],[0,.01,0],.02,.012,0x15161a)}],
  spo:['h',b=>{b.stav([0,-.02,-.2],[0,.02,.2],.028,.028,0x7a4a2a).stav([0,.02,.2],[0,.35,1.9],.012,.012,0x2b2f38).box(0,-.03,.06,.05,.06,.06,0x9aa1a6)},'spo'],
  blommor:['h',b=>{b.stav([0,-.1,0],[0,.08,0],.05,.05,0x3f7d3a).box(0,-.02,0,.1,.12,.1,0xf4f1ea);for(const [x,z,c] of [[0,0,0xd9242b],[.05,.03,0xf0c22e],[-.05,.02,0xe88fa5],[.01,-.05,0xf0c22e],[-.02,.06,0xd9242b]])b.box(x,.12+x,z,.05,.05,.05,c)},'fram'],
  paket:['k',(b,i)=>{const w=[.36,.44,.3][i%3];b.box(0,1.1,.38,w,.26,.3,0xb98a55).box(0,1.1,.38,.05,.264,.304,0xe2cfa4).box(w*.2,1.14,.532,.1,.07,.004,0xf4f1ea)},'bar'],
  post:['k',b=>{b.box(-.26,.84,.02,.12,.26,.34,0x1f4e8c).box(-.265,.9,.02,.125,.05,.345,0xf0c22e).box(-.25,1.0,.05,.03,.08,.2,0xf4f1ea).stav([-.24,.95,-.1],[.14,1.4,-.12],.03,.012,0x15161a)}],
  handduk:['h',(b,i)=>{b.box(0,-.05,0,.12,.12,.34,TROJ[i%5]).box(0,-.05,.06,.125,.125,.06,0xf4f1ea)}],
  utbredd:['m',(b,i)=>{b.box(0,.02,.35,.75,.02,1.7,TROJ[i%5]);for(const z of [-.2,.2,.6,1])b.box(0,.032,z,.75,.004,.1,0xf4f1ea)}],
  golfbag:['k',b=>{b.stav([-.12,.75,-.24],[.1,1.5,-.24],.2,.2,0x2b4a3a);for(const x of [0,.05,.1])b.stav([x,1.45,-.24-x*.6],[x+.08,1.72,-.24-x*.6],.018,.018,0xb4babf);b.stav([-.1,1.0,-.12],[.16,1.4,.12],.04,.012,0x15161a)}],
  klubba:['h',b=>{b.stav([0,.05,0],[0,-.75,.35],.016,.016,0xb4babf).box(0,-.76,.39,.05,.05,.11,0x23272b)},'golf'],
  rygga:['k',(b,i)=>{b.box(0,1.16,-.23,.3,.42,.18,TROJ[i%5]).box(0,1.08,-.335,.22,.2,.05,0x23272b);for(const s of [-1,1])b.box(s*.12,1.2,.12,.045,.34,.02,0x23272b)}],
  kub:['k',b=>{b.box(0,1.2,-.36,.44,.46,.42,0x18a7a0).box(0,1.24,-.575,.26,.14,.006,0xf4f1ea)}],
  boll:['h',b=>{b.box(0,-.1,0,.19,.12,.19,0xf4f1ea).box(0,-.1,0,.12,.19,.19,0xf4f1ea).box(0,-.1,0,.19,.19,.12,0x23272b)}],
  trixa:['m',b=>{b.box(0,0,0,.19,.12,.19,0xf4f1ea).box(0,0,0,.12,.19,.19,0xf4f1ea).box(0,0,0,.19,.19,.12,0x23272b)},'trixa'],
  nyckel:['h',b=>{b.stav([0,0,-.08],[0,0,.18],.03,.014,0xb4babf).box(0,0,.2,.065,.016,.05,0xb4babf)},'mecka'],
  svamp:['h',b=>{b.box(0,-.04,.02,.12,.07,.17,0xf0c22e)},'gnugga'],
  klippare:['k',b=>{b.box(0,.16,.95,.5,.14,.62,0xc8402c).box(0,.29,.98,.26,.14,.26,0x23272b).box(0,.38,.98,.1,.04,.1,0x9aa1a6);for(const x of [-.27,.27])for(const z of [.7,1.2])b.skiva(x,.1,z,.1,.05,0x15161a,10);for(const x of [-.2,.2])b.stav([x,.2,.68],[x,1.0,.36],.026,.026,0x2b2f38);b.stav([-.22,1.0,.36],[.22,1.0,.36],.03,.03,0x15161a)},'skjut'],
  kratta:['k',b=>{b.stav([-.16,1.12,.12],[.05,.05,1.05],.028,.028,0x9a7748).box(.05,.05,1.05,.5,.025,.03,0x3a8a4a);for(let i=-4;i<5;i++)b.box(.05+i*.055,.025,1.09,.012,.05,.06,0x3a8a4a)},'kratta'],
  rpizza:['r',b=>{b.box(0,.82,-.6,.38,.05,.38,0xe9dcc2).box(0,.87,-.6,.38,.05,.38,0xe9dcc2).box(0,.897,-.6,.2,.004,.2,0xc8402c)}],
  rkasse:['r',b=>{for(const s of [-1,1])b.box(s*.16,.62,-.58,.14,.32,.3,0xf4f1ea).box(s*.16,.63,-.58,.145,.1,.2,0xd9242b);b.stav([.15,.76,-.5],[.17,.93,-.45],.035,.035,0x7fae4a)}]}
 const geos=new Map(),rit=(n,i)=>{const k=n+i%60;let g=geos.get(k);if(!g){const b=new Bygg();RITA[n][1](b,i);geos.set(k,g=b.geo())}return g}
 const VARD={h:w=>w.arms.find(a=>a[1]<0)[2],k:w=>w.g}
 // sätter fram rätt sak (n = 0: ingenting) och gömmer de andra
 function visa(w,n){
  if(w.har===n)return;w.har=n;const S=w.saker??={};for(const k in S)S[k].visible=k===n
  if(!n||S[n])return
  const [f]=RITA[n],m=S[n]=new T.Mesh(rit(n,w.nr),mat);m.castShadow=true
  if(f==='m'){m.userData.ingenSno=true;scene.add(m)}else if(f==='r')w.bike.add(m);else{VARD[f](w.body||w).add(m);if(f==='h')m.position.set(0,-.34,.03)}
 }
 // ---- hunden: kroppen och två benpar
 const HUND=[[0x8a5a34,0x5a3a22],[0x23211f,0x8a5a34],[0xe6dcc6,0xb98a55],[0x77736c,0xe9e7e0]]
 function nyHund(i){
  const [c,o]=HUND[i%4],g=new T.Group();g.userData.ingenSno=true
  const b=new Bygg();b.box(0,.4,0,.2,.22,.52,c).box(0,.39,.2,.215,.23,.16,o).box(0,.58,.32,.17,.17,.2,c).box(0,.54,.45,.09,.09,.12,o).box(0,.565,.51,.035,.03,.02,0x15161a).box(0,.47,.27,.19,.03,.06,0xd9242b)
  for(const s of [-1,1])b.box(s*.075,.68,.29,.05,.1,.03,o).box(s*.045,.61,.422,.02,.02,.005,0x15161a);b.stav([0,.47,-.25],[0,.64,-.42],.045,.045,c)
  const m=new T.Mesh(b.geo(),mat);m.castShadow=true;g.add(m)
  const ben=[1,-1].map(s=>{const q=new Bygg();q.box(s*.07,-.17,.19,.055,.34,.065,c);const a=new T.Mesh(q.geo(),mat),r=new Bygg();r.box(-s*.07,-.17,-.19,.055,.34,.065,c);const d=new T.Mesh(r.geo(),mat);g.add(a,d);a.position.y=d.position.y=.34;return [a,d]})
  const lb=new Bygg();lb.box(0,0,.5,.014,.014,1,0xc8402c);const koppel=new T.Mesh(lb.geo(),mat);scene.add(g,koppel);return {g,ben,koppel}}
 const A=new T.Vector3(),B=new T.Vector3()
 // ---- schemat
 function schema(typ,L,v,x,i,line){
  const P=[],din=x.inne?L-x.din:L,ga=(a,b,f)=>P.push([abs(b-a)/v,a,b,f,{}]),sta=(s,d,f,o={})=>P.push([s,d,d,f,o])
  const gor=(s,o)=>sta(s,L,'gor',o),inne=s=>sta(s,L,'inne',{dold:1}),hemma=s=>sta(s,0,'hemma',{dold:1}),ring=(s=3)=>gor(s,{mot:x.my,ring:1}),cyk=typ[0]==='c'
  if(typ==='mecka'){sta(38+i%4*7,L,'gor',{mot:x.mot});ga(L,.6,'gor');sta(5,.6,'gor',{lad:1});ga(.6,L,'gor');return P}
  if(typ==='tvatta'){const a=x.din;ga(a,L,'gor');sta(6,L,'gor',{mot:x.mot});ga(L,a,'gor');sta(6,a,'gor',{mot:x.mot});return P}
  if(typ==='klippa'||typ==='kratta'){ga(0,L,'gor');sta(2,L,'gor');ga(L,0,'gor');sta(2,0,'gor');return P}
  if(x.syn)sta(4,0,'ut');else if(typ==='bud')sta(5,0,'hem',{lad:1});else hemma((cyk?14:16)+i*7%24)
  if(typ==='post'){let d=0;for(const [m,y] of x.stopp){ga(d,m,'ut');sta(3.5,m,'gor',{mot:y,ring:1});d=m}ga(d,L,'ut');ring();ga(L,0,'hem');return P}
  if(typ==='hund'){ga(0,L*.4,'ut');sta(6,L*.4,'gor');ga(L*.4,L,'ut');ga(L,L*.55,'hem');sta(5,L*.55,'gor');ga(L*.55,0,'hem');return P}
  ga(0,x.hylla?din:L,'ut')
  if(x.hylla){const h=x.hylla;ga(din,h,'inne');sta(10+i*5%14,h,'gor',{mot:x.hmot});ga(h,L,'inne');gor(6,{mot:x.kmot});ga(L,din,'hem');ga(din,0,'hem')}
  else{
   if(cyk){sta(typ==='cbud'?16:26+i*3%12,L,'inne',{dold:1,park:1})}
   else if(typ==='papas')gor(9,{mot:x.kmot});else if(typ==='jogg')gor(5,{stretch:1})
   else if(typ==='kompis'){ring(4);inne(30+i%3*10)}else if(typ==='bud')ring(4)
   else if(typ==='gym'||typ==='frisor'||typ==='skola'||typ==='hamta')inne(typ==='skola'?50:30+i%3*8)
   else gor({fiska:120,bad:170,golf:45,traning:60,blommor:20}[typ]||8,{sitt:typ==='bad'})
   ga(L,0,'hem')}
  return P}
 // länsbussen går var 300:e sekund. Slingan börjar när bussen kommer: kliver på, är borta, kliver av nästa buss och går hem.
 function bussschema(L,v,i,din){const G=L/v,W=22+i*9%40,k=Math.ceil((315+2*G+W)/300),P=[[3,din,din,'gor',{buss:1}],[(L-din)/v,din,L,'gor',{}],[301-(L-din)/v,L,L,'buss',{dold:1}],[G,L,0,'hem',{}]]
  P.push([k*300-304-G-W-din/v,0,0,'hemma',{dold:1}],[din/v,0,din,'ut',{}],[W,din,din,'gor',{buss:1}]);return P}
 const klar=(o,P)=>{let t=0;o.plan=P.filter(q=>q[0]>.01).map(([s,a,b,f,x])=>{const r={t0:t,s,a,b,f,...x};t+=s;return r});o.C=t*o.speed;return o}
 const UT={d:0,dir:0,f:'',q:null,s:0}
 // var på vägen någon är just nu: {d meter, dir +1 dit −1 hem 0 står, f del av ärendet, s sekunder in i delen}
 function lage(o){const s=o.t/o.speed,P=o.plan;let i=o.pi||0;if(i>=P.length||P[i].t0>s)i=0;while(i<P.length-1&&P[i].t0+P[i].s<=s)i++;o.pi=i
  const q=P[i],u=max(0,min(1,(s-q.t0)/q.s));UT.q=q;UT.f=q.f;UT.s=s-q.t0;UT.d=q.a+(q.b-q.a)*u;UT.dir=Math.sign(q.b-q.a);return UT}
 globalThis.KVLAGE=lage
 const punkter=f=>{const p=[];for(let i=0;i<f.length;i+=2)p.push([f[i]/10,f[i+1]/10]);return p}
 const langd=p=>p.reduce((s,q,i)=>i?s+hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)
 const walkers=[],cyclists=[],bilar=[]
 GAENDE.forEach(([typ,f,x0],i)=>{
  const p=punkter(f),line=route(p),L=line.length,x={...x0,stopp:x0.stopp||[]},barn=typ==='skola'||typ==='traning'
  const w={...azitasSlump(person(i,false,true),i),line,lane:i%2?-.25:.25,wave:0,typ,nr:i,x}
  if(barn)w.g.scale.setScalar(.78+i%4*.03)
  w.run=typ==='jogg'?.72:0
  w.speed=typ==='jogg'?2.7+i%4*.16:typ==='klippa'?.8:typ==='kratta'?.4:typ==='tvatta'?.28:1.06+i%5*.09
  if(x.inne)x.din=langd(p.slice(-x.inne-1))
  if(typ==='handla'||typ==='pant'){x.hylla=L-langd(p.slice(-3));x.hmot=atan2(p.at(-3)[0]-p.at(-4)[0],p.at(-3)[1]-p.at(-4)[1]);const [u,v]=p.at(-1),[a,b]=p.at(-2);x.kmot=atan2(u-a,v-b)+PI/2}
  if(typ==='papas')x.kmot=PI/2-(globalThis.KVJUN?.a||0)
  if(x.bil&&typ!=='bud'){const [a,b]=typ==='mecka'?p.at(-1):p[1];x.mot=typ==='mecka'?atan2(x.bil[0]-a,x.bil[1]-b):atan2(p[1][0]-p[2][0],p[1][1]-p[2][1])+PI/2
   if(typ==='tvatta'){x.din=langd(p.slice(0,2));if(sin(x.mot)*(x.bil[0]-a)+cos(x.mot)*(x.bil[1]-b)<0)x.mot+=PI}}
  if(x.bil)bilar.push({typ,x:x.bil[0],z:x.bil[1],a:x.bil[2]+(typ==='bud'?PI:0),nr:i,mot:x.mot,p})
  klar(w,typ==='buss'?bussschema(L,w.speed,i,L-x.din):schema(typ,L,w.speed,x,i,line))
  w.t=(i*.618034%1)*w.C;w.fas=typ==='buss'?null:w.t
  if(typ==='hamta'){w.barn=azitasSlump(person(500+i,false,true),500+i);w.barn.g.scale.setScalar(.6)}
  // flera har samma mål: de ställer sig bredvid varandra
  w.sprid=typ==='bad'?1.7*(i%7-3):typ==='fiska'?(i%2?.7:-.7):['korv','kaffe','traning','golf','blommor','glass'].includes(typ)?.95*(i%5-2):0
  walkers.push(w)})
 CYKLANDE.forEach(([typ,f,x0],i)=>{
  const line=route(punkter(f)),body=person(300+i),bike=nyCykel([0x2a63b8,0xc8402c,0x2b2b2b,0x3a8a4a,0xe0a526,0x733868,0xd7dbdd][i%7],i%3===1&&typ!=='cbud'?1:0)
  if(typ==='cskola')body.g.scale.setScalar(.88)
  const c={body,bike,line,speed:3.8+i%4*.45,ph:0,typ,nr:i,x:{...x0}};klar(c,schema(typ,line.length,c.speed,c.x,i,line));c.t=(i*.618034%1)*c.C;cyclists.push(c)})
 // ---- bilarna som hör till: budbilar, bilar som tvättas och bilar med huven uppe
 const huv=new Bygg();huv.box(0,.02,-.55,1.36,.03,1.1,0x3a3f45).box(0,.0,-.55,1.2,.02,.95,0x22262a)
 const motor=new Bygg();motor.box(0,0,0,1.24,.05,.86,0x17191c).box(-.1,.06,0,.5,.1,.5,0x555b61).box(.42,.06,.2,.22,.12,.18,0x23272b).box(.42,.13,.2,.16,.02,.12,0xc8402c).box(-.45,.05,-.2,.16,.1,.16,0x2f6fae)
 const lada=new Bygg();lada.box(0,.12,0,.44,.2,.22,0xc8402c).stav([-.16,.26,0],[.16,.26,0],.03,.03,0x23272b).box(.5,.02,.1,.26,.015,.05,0xb4babf)
 const hink=new Bygg();hink.box(0,.15,0,.28,.3,.28,0x2f6fae).box(0,.29,0,.24,.02,.24,0xdff1f7)
 let fast=false
 function byggBil(o){
  const n=o.nr*13+7,F=o.typ==='bud'?fordon('van',o.nr):bil(n),g=F.m;o.m=g;if(F.forare)F.forare.visible=false
  g.userData.ingenSno=true;g.position.set(o.x,heightAt(D,o.x,o.z),o.z);g.rotation.y=-o.a-PI/2
  // följer uppfartens lutning
  const h=(d)=>heightAt(D,o.x+cos(o.a)*d,o.z+sin(o.a)*d);g.rotation.order='YXZ';g.rotation.x=atan2(h(1.4)-h(-1.4),2.8);g.position.y=(h(1.4)+h(-1.4))/2
  if(o.typ==='mecka'){const m=new T.Mesh(motor.geo(),mat),k=new T.Mesh(huv.geo(),mat);m.position.set(0,.86,-1.62);k.position.set(0,.95,-1.05);k.rotation.x=1.05;k.castShadow=true;g.add(m,k)}
  if(o.typ!=='bud'){const s=new T.Mesh((o.typ==='mecka'?lada:hink).geo(),mat),[x,z]=o.p[o.typ==='mecka'?1:0];s.position.set(x,heightAt(D,x,z),z);s.rotation.y=o.nr;s.userData.ingenSno=true;s.castShadow=true;scene.add(s);o.s=s}
  scene.add(g)}
 function stang(){const K=globalThis.KVT;if(!K)return false;if(K.mode==='real'){const d=new Date(K.at??Date.now()),h=d.getHours()+d.getMinutes()/60;return h<7.5||h>=20}return K.night>.5}   // som ICA:s öppettider i game.js
 // en gång per bildruta, före alla gående
 function tick(P){
  if(!fast&&globalThis.KVBUS&&globalThis.KVtree&&globalThis.KVsolid){fast=true
   const S=KVBUS.stops
   for(const w of walkers){const x=w.x
    if(w.typ==='buss'){w.fas=-(S[x.bus]?.t||0)*w.speed;w.t=0}
    if(w.sprid){const L=w.line.length,[a,b]=w.line.at(L),[u,v]=w.line.at(max(0,L-1)),y=atan2(a-u,b-v),H=heightAt(D,a,b)
     const ok=s=>[0,.35,-.35].every(e=>{const X=a+(s+e)*cos(y),Z=b-(s+e)*sin(y),h=heightAt(D,X,Z);return !KVsolid(X,Z,h+.6)&&abs(KVfoot(X,Z,h+1.2)-h)<.3&&abs(h-H)<.8&&!globalThis.KVSTRAND?.vat(X,Z)})
     w.sprid=[1,-1,.6,-.6,.3,-.3].map(k=>k*w.sprid).find(ok)??0}}
   for(const o of bilar)for(const f of [-1.9,-1.1,-.35,.35,1.1,1.9])for(const r of [-.6,.6])KVtree(o.x+cos(o.a)*f-sin(o.a)*r,o.z+sin(o.a)*f+cos(o.a)*r)}
  for(const o of bilar){const v=hypot(P.x-o.x,P.z-o.z)<260;if(v&&!o.m)byggBil(o);if(o.m)o.m.visible=v;if(o.s)o.s.visible=v}
  tick.stangt=stang()}
 // är personen inomhus, på bussen eller hemma?
 const dold=(w,G)=>{if(w.typ==='handla'||w.typ==='pant'){if(!tick.stangt)w.natt=false;else if(G.f!=='hem')w.natt=true;if(w.natt)return true}return !!G.q.dold}   // ICA stängt: de stannar hemma
 function gom(w){if(w.har){w.saker[w.har].visible=false;w.har=0}if(w.hund)w.hund.g.visible=w.hund.koppel.visible=false;if(w.barn)w.barn.g.visible=false}
 // sidledes från vägens mitt: ute håller de lite åt sidan, vid dörren och inomhus går de mitt på
 function sida(w,d){const L=w.line.length,e=w.x.inne?L-w.x.din:L,k=max(0,min(1,d/2,(e-d)/2));let s=w.lane*k;if(w.sprid){const u=max(0,min(1,(d-L+4)/4));s+=w.sprid*u*u*(3-2*u)}return s}
 const golv=(w,x,z,d,dy)=>{if(!w.x.inne||w.typ==='buss'||d<w.line.length-w.x.din-1)return dy;const y=globalThis.KVfoot?.(x,z,w.typ==='papas'?KVJUN.y+1:dy+.7);return y>dy-1?y:dy}
 const bock=(w,l)=>{const g=w.g,s=g.scale.y*.874,y=g.rotation.y;g.rotation.x=l;for(const [h] of w.legs)h.rotation.x=-l;g.position.x-=sin(y)*sin(l)*s;g.position.z-=cos(y)*sin(l)*s;g.position.y+=(1-cos(l))*s}
 // efter pose(): sakerna, armarna och det de gör. fri = står inte och hälsar, bråkar eller ligger ner
 function gor(w,G,fri,time,dist,dt,P){
  if(dist>75){gom(w);if(!(w.typ==='bad'&&G.q.sitt))return}
  const [H]=w.arms.filter(a=>a[1]<0),[V]=w.arms.filter(a=>a[1]>0),q=G.q,g=w.g,S=SAKER[w.typ],t=G.s
  let n=S?S[G.f==='gor'||G.f==='inne'?1:G.f==='hem'?2:0]:0
  if(q.lad)n=0
  if(w.typ==='handla'&&G.f==='gor'&&G.d>w.x.hylla+1||w.typ==='papas'&&G.f==='gor'&&t>6)n=S[2]
  if((w.typ==='mecka'||w.typ==='tvatta')&&!q.mot&&w.typ==='mecka')n='nyckel'
  if(q.sitt)n='utbredd'
  if(dist<=75)visa(w,n)
  const m=n&&w.saker?.[n],y=g.rotation.y
  if(w.typ==='hund')hund(w,G,time,dt)
  if(w.barn){const b=w.barn,v=G.f==='hem'&&fri;b.g.visible=v;if(v){const p=g.position,r=.55*(w.lane<0?-1:1),x=p.x+cos(y)*r,z=p.z-sin(y)*r;pose(b,x,z,heightAt(D,x,z),y,w.t*7.4,G.dir?1:0,0,0)}}   // barnet går bredvid
  if(!fri){if(m&&(n==='utbredd'||n==='trixa'))m.visible=false;return}if(m)m.visible=true
  if(m&&n==='rygga'){const o=globalThis.KVMANNE?.av(g),pa=o?.nat.visible,l=min(1,(pa?o.r.langd:(w.body||w).langd)||1);m.scale.set(pa?.85*l:1,l,pa?.72:1)}   // Oskar 0.282: ryggsäcken följer längden och mannekängens smalare kropp, annars hänger remmarna framför ansiktet på barnen
  const arm=(a,x,e,z=0)=>{a[0].rotation.x=x;a[0].rotation.z=a[1]*z;a[2].rotation.x=e;a[2].rotation.z=0}
  const sak=n?RITA[n][2]:0
  if(n&&RITA[n][0]==='h'&&!sak){arm(H,H[0].rotation.x*.35,-.05,.12);m.rotation.x=-H[0].rotation.x}
  if(sak==='bar'){arm(H,-.62,-.95,-.02);arm(V,-.62,-.95,-.02)}
  else if(sak==='at'){const c=(time+w.nr*1.7)%5.5,k=c<.6?c/.6:c<1.5?1:c<2.1?1-(c-1.5)/.6:0,u=k*k*(3-2*k);arm(H,-.55-.5*u,-1.25-.75*u,-.12*u);m.rotation.x=1.8+.75*u}
  else if(sak==='fram'){arm(H,-.6,-.95);m.rotation.x=1.5}
  else if(sak==='spo'){if(G.f==='gor'){arm(H,-.75+.05*sin(time*.9),-.5);m.rotation.x=.95+.06*sin(time*1.3);arm(V,-.7,-.95,-.25)}else{arm(H,-.25,-.9);m.rotation.x=.25}}
  else if(sak==='skjut'||sak==='kratta'){const r=sak==='kratta'?.22*sin(time*3.1):0;arm(H,-.72+r,-.42,.02);arm(V,-.72+r,-.42,.02);if(m)m.position.z=r*.6}
  if(q.lad){bock(w,.5);arm(H,-1.1+.15*sin(time*3),-.3);arm(V,-1.1-.15*sin(time*3),-.3)}
  else if(q.ring){const a=t<2.2?1:0;arm(H,-1.45*a-.1,-.3)}
  else if(q.stretch){const s=t<2.5?1:-1;for(const a of w.arms)arm(a,-.3,-1.5,.75);for(const [h,kn,k] of w.legs)if(k===s)kn.rotation.x=1.2,h.rotation.x=.3}
  else if(q.buss){   // kollar mobilen, tittar efter bussen ibland
   const c=(time+w.nr*3.1)%13;if(c<8){arm(H,-.75,-1.3,-.05);w.head.rotation.x=.36}else w.head.rotation.y=-.95*min(1,(c-8)*2,(13-c)*2)}
  else if(q.sitt){   // solar på handduken
   const s=g.scale.y;g.position.y-=.74*s;g.rotation.x=-.22;for(const [h,kn,k] of w.legs){h.rotation.set(-1.42+(w.nr+k&2?-.35:0),0,k*.08);kn.rotation.x=w.nr+k&2?.75:.06}for(const a of w.arms)arm(a,.75,-.12,.3)
   if(m){m.position.set(g.position.x,heightAt(D,g.position.x,g.position.z),g.position.z);m.rotation.y=y}}
  else if(sak==='mecka'){if(q.mot!=null){bock(w,.42);arm(H,-1.25+.22*sin(time*5),-.35);arm(V,-1.2,-.4);w.head.rotation.x=.2}else arm(H,-.2,-.3)}
  else if(sak==='gnugga'){const a=time*5;if(m)m.rotation.x=1.3;arm(H,-1.25+.28*sin(a),-.25,.12+.25*cos(a));arm(V,-.3,-.4)}
  else if(sak==='golf'){const c=(time+w.nr*2)%7,u=c<1.4?c/1.4:c<1.62?1-(c-1.4)/.22*2.1:c<3?-1.1:-1.1+(c-3)/4*1.1;bock(w,.22);for(const a of w.arms)arm(a,-.5-.9*abs(u),-.15,-.25-.0*u);g.rotation.y+=-u*.85}
  else if(sak==='trixa'){const c=(time*1.5+w.nr*.3)%2,k=c<1?1:-1,f=c%1,b=1-4*(f-.5)**2;for(const [h,kn,j] of w.legs)if(j===k){const u=max(0,1-min(f,1-f)*5);h.rotation.x=-.9*u;kn.rotation.x=.9*u}
   if(m){const s=.1*k*(1-2*f);m.position.set(g.position.x+sin(y)*.36+cos(y)*s,g.position.y+.5+.75*b,g.position.z+cos(y)*.36-sin(y)*s);m.rotation.set(time*4,0,time*2)}}
  else if(w.typ==='blommor'&&G.f==='gor'&&t>8)bock(w,.35)
  else if(w.typ==='handla'&&G.f==='gor'&&G.d<w.x.hylla+1){const u=max(0,sin(t*1.4));arm(H,-1.5*u,-.35)}
 }
 function hund(w,G,time,dt){
  if(w.hund===undefined)w.hund=nyHund(w.nr);const h=w.hund,g=w.g,y=g.rotation.y,ga=G.dir!==0
  // går lite före på högra sidan, nosar i gräset när husse stannar
  const f=ga?.95:.7,r=-.62,x=g.position.x+sin(y)*f+cos(y)*r,z=g.position.z+cos(y)*f-sin(y)*r,p=h.g.position
  if(!h.g.visible||hypot(p.x-x,p.z-z)>5){p.set(x,0,z);h.g.rotation.y=y}
  const k=1-Math.exp(-dt*6);p.x+=(x-p.x)*k;p.z+=(z-p.z)*k;p.y=heightAt(D,p.x,p.z)
  const da=y+(ga?0:-.9)-h.g.rotation.y;h.g.rotation.y+=atan2(sin(da),cos(da))*k;h.g.rotation.x=ga?0:.2
  const s=ga?.55*sin(time*11):0;for(const [i,[a,b]] of h.ben.entries())a.rotation.x=b.rotation.x=i?-s:s
  h.g.visible=h.koppel.visible=true
  g.updateMatrixWorld();VARD.h(w).localToWorld(A.set(0,-.36,.03));B.set(0,.5,.24).applyQuaternion(h.g.quaternion).add(p)
  h.koppel.position.copy(A);h.koppel.lookAt(B);h.koppel.scale.z=A.distanceTo(B)}
 const cykelSak=(c,G)=>visa(c,SAKER[c.typ][G.f==='hem'?2:G.f==='ut'?0:1])
 return {walkers,cyclists,lage,tick,dold,gom,sida,golv,gor,cykelSak}
}
