// Andersson 1.41: jobbet Hjälpa Per Watz. Per Watz står på gårdsplanen vid Watts gård. Han betalar lite
// pengar för att man åker och klipper ett elskåp. Uppdraget (U i jobb.js) har två steg: 'klipp' och 'hem' (hämta pengarna).
//
// Online: skåpet man klipper och skåpen man har klippt skickas i spelarens läge (wz, se net och tvatta), så alla ser
// gnistorna och samma öppna skåp. Klockan är KVM.now, som är samma hos alla.
// William 0.255: ibland märker polisen det och man blir efterlyst (KVbrott i klar).
import * as T from './three.js'

export const PER=[1496,1694.5,.5]
// [namn, x, z, åt vilket håll dörren pekar]. Alla står minst 2,8 m från närmaste vägkant. Krockarna läggs in i game.js (KROCK).
export const SKAP=[['Rasholmsvägen',620,-1558.5,-2.795],['Nyckelövägen',-827.3,-1575.3,2.511],['Väsbyvägen',-138.9,498.9,-.439],['Sundbyviksvägen',896.6,162,-2.756],
 ['Sanda badplats',-1544.7,-2163.1,2.375],['Stensjöpärlan',-8,-440.5,2.075],['Tumbo kyrka',1105.5,2591.6,1.803],['Sedenborgs',-808.8,-1560.1,2.511],
 ['golfbanan',1588.7,651,1.636],['Pottskärs badplats',-578.3,-168.8,3.103],['trafikplatsen',754.9,396.6,-.42],['Flintabacken',-167.7,-1363.6,-1.21],['Klockarvägen',1263.7,2565.3,-.56]]   // William 0.228: det sista, i Tumbo
export const KROCK=SKAP.map(([,x,z,v])=>[x,z,1,.45,-v,1.3])
const TID=5,LAGAS=600000   // sekunder att klippa, och hur länge ett klippt skåp är öppet

let A=null,P=null,per=null,skap=null,klipper=null,ljudT=0,ute=null   // ute: skåpet som klipps i ett taxiuppdrag {i,ts} (William 0.228)
const klippta=new Map()   // skåpets nummer → när det klipptes (allas klocka)
const klocka=()=>globalThis.KVM?.now?.()??Date.now()
const andra=()=>globalThis.KVM?.spelare||[]
const avst=(x,z)=>Math.hypot(P.x-x,P.z-z)
const oppet=i=>klocka()-(klippta.get(i)??-1e15)<LAGAS

// ---------------------------------------------------------------- samtalet och jobbet
function erbjud(inte=-1){
 const val=SKAP.map((s,i)=>i).filter(i=>i!==inte&&!oppet(i)&&Math.hypot(SKAP[i][1]-PER[0],SKAP[i][2]-PER[1])>250)
 if(!val.length){A.val('Per Watz','"Alla skåp är redan klippta. Kom tillbaka om en stund."',[{t:'Okej',h:'',go:A.stang}]);return}
 const i=val[Math.random()*val.length|0],[n,x,z]=SKAP[i],kr=A.lon(PER[0],PER[1],x,z)
 A.val('Per Watz','"Tja! Kan du hjälpa mig? Åk och klipp elskåpet vid '+n+', så får du '+kr+' kr när du kommer tillbaka."',[
  {t:'Ja, jag klipper det',h:kr+' kr',go(){A.stang();A.starta({i,kr,mal:{name:'elskåpet vid '+n,x,z}});A.notify('Du fick låna en bultsax · klipp elskåpet vid '+n,3.5)}},
  {t:'Har du något annat skåp?',h:'',go:()=>erbjud(i)},{t:'Nej tack',h:'',go:A.stang}])
}
function label(){
 if(!P.park||P.passenger||P.boj||P.knock>0)return ''
 if(klipper)return 'Sluta klippa'   // annars tar E bilen som står bredvid
 const U=A.uppdrag()
 if(avst(PER[0],PER[1])<3.2)return U?.steg==='hem'?'Ta betalt av Per Watz':'Prata med Per Watz'
 return U?.steg==='klipp'&&avst(SKAP[U.i][1],SKAP[U.i][2])<2.3?'Klipp elskåpet':''
}
function use(l){
 const U=A.uppdrag()
 if(l==='Prata med Per Watz'){
  if(U)A.val('Per Watz','"Har du klippt skåpet vid '+SKAP[U.i][0]+' än? Kom tillbaka när det är klart."',[{t:'Jag är på väg',h:'',go:A.stang}])
  else if(!A.ledig())A.val('Per Watz','"Du har redan ett jobb. Avsluta det i appen Jobb, så pratar vi sedan."',[{t:'Okej',h:'',go:A.stang}])
  else erbjud()
 }else if(l==='Ta betalt av Per Watz')A.betalt()
 else if(l==='Klipp elskåpet'){
  const [,x,z]=SKAP[U.i];klipper={i:U.i,t0:performance.now(),ts:Math.round(klocka())};P.a=Math.atan2(z-P.z,x-P.x);P.camA=0;P.walkV=P.sideV=0;P.emote=null
 }else if(l==='Sluta klippa'){klipper=null;A.notify('Du slutade klippa')}
 else return false
 return true
}
function klar(){
 const i=klipper.i;klipper=null;klippta.set(i,Math.round(klocka()));zap(.35,.3);if(Math.random()<.55)globalThis.KVbrott?.('skap');A.klippt({name:'Per Watz',x:PER[0],z:PER[1]});setTimeout(()=>globalThis.KVGRUPP?.handelse('kabel',SKAP[i][0]),6000);A.notify('Elskåpet är klippt · åk tillbaka till Per Watz och ta betalt',4)
}
function zap(t,v){
 const S=A.ljud();if(!S?.ac||!S.out)return;const ac=S.ac,n=ac.currentTime,o=ac.createOscillator(),g=ac.createGain()
 o.type='sawtooth';o.frequency.setValueAtTime(90+Math.random()*60,n);o.frequency.linearRampToValueAtTime(1100*Math.random()+200,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(S.out);o.start(n);o.stop(n+t+.02)
}

// ---------------------------------------------------------------- varje bildruta
function tick(){
 if(!A)return
 if(!skap&&globalThis.KVrider)bygg()
 if(!skap)return
 const nara=avst(PER[0],PER[1]);per.g.visible=nara<220&&!globalThis.KVTAXIH?.upptagen('elskap')
 if(per.g.visible){const v=nara<14?Math.atan2(P.x-PER[0],P.z-PER[1]):PER[2],d=v-per.g.rotation.y;per.g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*.12}
 for(const q of andra())if(q.wz)for(const [i,ts] of q.wz[2])if(ts>(klippta.get(i)??-1e15))klippta.set(i,ts)
 if(klipper){
  const U=A.uppdrag(),[,x,z]=SKAP[klipper.i]
  if(U?.steg!=='klipp'||!P.park||P.boj||P.knock>0||avst(x,z)>2.7){klipper=null;if(U)A.notify('Du slutade klippa')}
  else if(performance.now()-klipper.t0>TID*1000)klar()
 }
 const t=klocka(),aktiva=new Set();if(klipper)aktiva.add(klipper.i);if(ute)aktiva.add(ute.i);for(const q of andra())if(q.wz&&q.wz[0]>=0&&t-q.wz[1]<TID*1000+1500)aktiva.add(q.wz[0])
 skap.forEach((s,i)=>{
  const d=avst(SKAP[i][1],SKAP[i][2]);s.g.visible=d<320;if(!s.g.visible)return
  const o=oppet(i);s.inre.visible=o;s.dorr.rotation.y=o?-1.95:0
  const gnista=(aktiva.has(i)?Math.random()<.75:o&&t-klippta.get(i)<20000&&Math.random()<.06);s.gnistor.visible=s.sken.visible=gnista
  if(!gnista)return
  const v=s.gnistor.geometry.attributes.position;for(let k=0;k<v.count;k+=2){const a=Math.random()*6.3,r=.1+Math.random()*.5,x=(Math.random()-.5)*.2,y=.72+(Math.random()-.5)*.2;v.setXYZ(k,x,y,.26);v.setXYZ(k+1,x+Math.cos(a)*r,y+Math.sin(a)*r,.3+Math.random()*.5)}v.needsUpdate=true
  s.sken.scale.setScalar(.7+Math.random()*1.1)
  if(d<40&&performance.now()>ljudT){ljudT=performance.now()+110;zap(.06,.12*(1-d/40))}
 })
}

// ---------------------------------------------------------------- figurerna och skåpen
let sax=null
function bultsax(){
 const g=new T.Group(),b=new T.BoxGeometry(1,1,1),rod=new T.MeshLambertMaterial({color:0xc62a20}),stal=new T.MeshLambertMaterial({color:0x8d959c})
 const l=(x,y,z,w,h,d,m,rz=0)=>{const p=new T.Mesh(b,m);p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.z=rz;g.add(p)}   // armen pekar mot −y
 l(-.05,-.14,.02,.03,.42,.03,rod,-.16);l(.05,-.14,.02,.03,.42,.03,rod,.16);l(0,-.38,.02,.09,.1,.04,stal);l(-.025,-.47,.02,.03,.12,.03,stal,.15);l(.025,-.47,.02,.03,.12,.03,stal,-.15);return g
}
function pose(b,t){   // t: sekunder sedan man började klippa, eller null
 if(t===null){if(b.bultsax)b.bultsax.visible=false;return}
 const k=Math.max(0,Math.sin(t*5))*.12
 for(const a of b.arms){const [o,u,s]=typeof a[1]==='number'?[a[0],a[2],a[1]]:a
  o.rotation.set(-1.12+k*.3,0,s*(-.2-k));u.rotation.set(-.25,0,0)
  if(s<0&&!b.bultsax){b.bultsax=bultsax();b.bultsax.position.set(0,-.27,.01);u.add(b.bultsax)}}
 b.bultsax.visible=true
}
const egen=b=>{if(klipper||b.bultsax)pose(b,klipper?(performance.now()-klipper.t0)/1000:null)}
function annan(b,s){const w=s.wz,on=w&&w[0]>=0&&s.f&&klocka()-w[1]<TID*1000+1500;if(on||b.bultsax)pose(b,on?Math.max(0,(klocka()-w[1])/1000):null)}

function bygg(){
 per=globalThis.KVrider();const scen=per.g.parent
 per.dress(['#5a6b3a','#2f2b28','#1c1a18','#20242a',null,'1.4','182.94.1.1.0']);per.g.position.set(PER[0],A.hojd(PER[0],PER[1]),PER[1]);per.g.rotation.y=PER[2]
 const c=document.createElement('canvas');c.width=512;c.height=80;const x=c.getContext('2d');x.fillStyle='#0a1a30d9';x.beginPath();x.roundRect(110,8,292,64,18);x.fill();x.fillStyle='#fff';x.font='bold 40px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('Per Watz',256,42)
 const namn=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));namn.scale.set(2.2,.34,1);namn.position.y=2.15;namn.raycast=()=>{};per.g.add(namn)
 const box=new T.BoxGeometry(1,1,1),m=h=>new T.MeshLambertMaterial({color:h}),plat=m(0x8f9a90),mork=m(0x15181a),bet=m(0x8a8a86),kabel=[0xc8352b,0x2f64c8,0x5d3a22,0xe3c325].map(m)
 const d=document.createElement('canvas');d.width=256;d.height=256;const y=d.getContext('2d')
 y.fillStyle='#98a399';y.fillRect(0,0,256,256);y.strokeStyle='#6c766e';y.lineWidth=6;y.strokeRect(8,8,240,240);y.fillStyle='#6c766e';for(let i=0;i<5;i++)y.fillRect(60,24+i*9,136,4)
 y.fillStyle='#ffd21f';y.strokeStyle='#14181c';y.lineWidth=8;y.lineJoin='round';y.beginPath();y.moveTo(128,86);y.lineTo(182,178);y.lineTo(74,178);y.closePath();y.fill();y.stroke()
 y.fillStyle='#14181c';y.beginPath();y.moveTo(136,106);y.lineTo(112,146);y.lineTo(127,146);y.lineTo(119,172);y.lineTo(146,132);y.lineTo(131,132);y.closePath();y.fill()
 y.font='bold 26px Arial';y.textAlign='center';y.fillText('LIVSFARA',128,216);y.fillRect(224,112,10,34)
 const tex=new T.CanvasTexture(d);tex.colorSpace=T.SRGBColorSpace;const fram=new T.MeshLambertMaterial({map:tex})
 const e=document.createElement('canvas');e.width=e.height=64;const q=e.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'#bfe0ffaa');gr.addColorStop(1,'#6fb0ff00');q.fillStyle=gr;q.fillRect(0,0,64,64);const glod=new T.CanvasTexture(e)
 skap=SKAP.map(([,sx,sz,v])=>{
  const g=new T.Group(),l=(till,x,y,z,w,h,d,mat,rz=0)=>{const p=new T.Mesh(box,mat);p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.z=rz;till.add(p);return p}
  l(g,0,.02,0,1.06,.2,.5,bet);l(g,0,.68,-.19,.96,1.14,.03,plat);l(g,-.465,.68,0,.03,1.14,.4,plat);l(g,.465,.68,0,.03,1.14,.4,plat);l(g,0,1.27,.01,1.04,.05,.5,plat)
  const dorr=new T.Group();dorr.position.set(-.47,.68,.205);const p=new T.Mesh(box,[plat,plat,plat,plat,fram,plat]);p.position.x=.47;p.scale.set(.94,1.14,.03);dorr.add(p);g.add(dorr)
  const inre=new T.Group();l(inre,0,.68,-.165,.9,1.1,.02,mork);l(inre,0,1,-.12,.7,.18,.08,bet);kabel.forEach((k,i)=>{const u=-.27+i*.18;l(inre,u,.84,-.1,.035,.2,.035,k);l(inre,u+.05,.3,-.06,.035,.34,.035,k,i%2?.35:-.3)});g.add(inre)
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(96),3));const gnistor=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffe9a0}));gnistor.frustumCulled=false
  const sken=new T.Sprite(new T.SpriteMaterial({map:glod,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sken.position.set(0,.72,.4);sken.raycast=()=>{};g.add(gnistor,sken)
  g.position.set(sx,A.hojd(sx,sz),sz);g.rotation.y=v;g.visible=false;scen.add(g);return {g,dorr,inre,gnistor,sken}
 })
}

// ---------------------------------------------------------------- nätet: [skåpet jag klipper eller -1, när jag började, klippta: [nr, tid]]
function net(){
 const l=[...klippta].filter(([i])=>oppet(i)).slice(-SKAP.length)
 const k=klipper||ute;return k||l.length?[k?k.i:-1,k?k.ts:0,l]:0
}
function tvatta(w){
 if(!Array.isArray(w)||w.length!==3||!Array.isArray(w[2]))return 0
 const nr=(v,lo)=>Number.isFinite(+v)?Math.max(lo,Math.min(SKAP.length-1,Math.round(+v))):lo,tid=v=>Number.isFinite(+v)?Math.max(0,Math.min(klocka()+2000,+v)):0
 return [nr(w[0],-1),tid(w[1]),w[2].slice(0,SKAP.length).filter(k=>Array.isArray(k)&&k.length===2).map(k=>[nr(k[0],0),tid(k[1])])]
}

export const WATZ={pose,utifran(i){if(i==null){if(ute){klippta.set(ute.i,Math.round(klocka()));zap(.35,.3)}ute=null}else if(ute?.i!==i)ute={i,ts:Math.round(klocka())}},
 init(a){A=a;P=a.P},label,use,tick,net,tvatta,egen,annan,get andel(){return klipper?Math.min(1,(performance.now()-klipper.t0)/TID/1000):null}}
globalThis.KVWATZ=WATZ
