// William 0.255: personer och småsaker att göra. Isak och Olles mamma (uppdrag), glassluckan på Odd Jenny's, stolarna på Papa Jun,
// de elva grillplatserna vid Pottskär, rånet på ICA, maten i handen (egen/annan) och namnen på dem som går på stan.
// Läget som skickas till de andra: hd = [sak i handen, när, extra] och fp = 1 när Isak åker med.
import * as T from './three.js'
import {GRABBAR} from './grabbar.js'
import {AKERI} from './tjansteplatser.js'
const {cos,sin,hypot,atan2,PI,min,max,floor,random}=Math,nu=()=>performance.now(),klocka=()=>globalThis.KVM?.now?.()??Date.now()
// ---------- siffrorna (ekonomin görs om senare)
const OL=55,GLASS=35,LON={isak:120,lada:90,bulle:120,troja:110},RAN={min:250,max:600,tid:6,vila:600}
export const GRILL=[[-592,-180],[-600,-184],[-596,-172],[-588,-188],[-604,-176],[-596,-192],[-588,-168],[-580,-184],[-608,-188],[-584,-196],[-604,-196]]
export const GRILLKROCK=GRILL.map(([x,z])=>[x,z,.8,.8,0,.5])
const ISAK=[-1187,-1371.5]
let A=null,P=null
const avst=(x,z)=>hypot(P.x-x,P.z-z)
const start=n=>A.starts().find(s=>s[0]===n)
const fritt=()=>P.park&&!P.passenger&&!P.boj&&!(P.knock>0)&&!P.rag&&!P.swim&&!P.bus
const mark=(x,z)=>globalThis.KVfoot?.(x,z,A.hojd(x,z)+.6)??A.hojd(x,z)

// ---------------------------------------------------------------- figurerna
const lapp=(text,w=512)=>{const c=document.createElement('canvas');c.width=w;c.height=80;const x=c.getContext('2d');x.font='bold 40px Arial';const b=min(w-8,x.measureText(text).width+44);x.fillStyle='#0a1a30d9';x.beginPath();x.roundRect((w-b)/2,8,b,64,18);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,42)
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(w/80*.34,.34,1);s.raycast=()=>{};return s}
const FIG=[
 {id:'isak',namn:'Isak',st:GRABBAR.Isak,plats:()=>ISAK,hej:['Tja! Har du bil?','Olle svarar inte. Han sover säkert.','Tio minuter sa han. Det var i går.']},
 {id:'mamma',namn:'Olles mamma',st:['#7a4f6d','#3b3f4c','#e8e4da',null,null,'2.4','167.72.1.1.0.1.0.0.0'],plats:()=>{const s=start('Olles lägenhet');return s&&[s[1]+cos(s[3])*4.6-sin(s[3])*2.4,s[2]+sin(s[3])*4.6+cos(s[3])*2.4]},hej:['Har du sett Olle?','Han äter bara choklad, den pojken.','Hälsa att han ska ringa sin mamma.']}]
const fig=id=>FIG.find(f=>f.id===id)
let sagT=0
function figurer(dt){
 for(const f of FIG){
  const p=f.pos??=f.plats();if(!p)continue
  const d=avst(...p),borta=f.id==='isak'&&isakBorta()
  if(!f.g){if(d>200||!globalThis.KVrider)continue;f.g=globalThis.KVrider();f.g.dress(f.st);f.g.g.position.set(p[0],mark(...p),p[1]);f.g.prat=1.95;const l=lapp(f.namn);l.position.y=2.15;f.g.g.add(l)}
  f.g.g.visible=d<200&&!borta;if(!f.g.g.visible)continue
  const v=d<14?atan2(P.x-p[0],P.z-p[1]):f.id==='isak'?.6:2.4,k=v-f.g.g.rotation.y;f.g.g.rotation.y+=atan2(sin(k),cos(k))*min(1,dt*5)
  const t=nu()/1000;for(const a of f.g.arms){const [o,u,s]=typeof a[1]==='number'?[a[0],a[2],a[1]]:a;o.rotation.set(-.08+.03*sin(t*1.4+s),0,s*-.08);u.rotation.x=-.2}
  if(d<9&&d>2&&fritt()&&!A.uppdrag()&&nu()>sagT){sagT=nu()+13000;globalThis.KVspeak?.(f.g,f.hej[floor(random()*f.hej.length)],3600)}
 }}

// ---------------------------------------------------------------- Isak ska till Olle
let resa=0,ute=0                     // resa: Isak sitter i min bil, ute: står hos Olle till (klockan)
const andraIsak=new Map()
const isakBorta=()=>resa||nu()<ute||[...andraIsak.values()].some(t=>nu()-t<1500)
const PASS=[GRABBAR.Isak,1]
const iBil=()=>!P.park&&!P.small&&!P.craft&&!P.golf&&!P.passenger&&!P.bus&&!P.jet&&!P.doorSeq
const still=()=>hypot(P.vx,P.vz)<1.1&&!P.airTime
const mun=new T.Object3D(),pratare={g:mun,prat:2.5}
function sag(t){mun.position.set(P.x,A.hojd(P.x,P.z)+(P.level||0),P.z);globalThis.KVspeak?.(pratare,t,3800);globalThis.KVM?.x?.send('*','taxisag',t)}
const VAGEN=['Olle har lovat att bjuda på mat. Vi får se.','Kan du köra lite fortare? Han somnar klockan åtta.','Fin bil. Får jag låna den nån gång?','Om han frågar så var jag i tid.','Har du provat att dansa hemma hos mig? Bäst i Kvicksund.']
let pratT=0,pratN=0

function isakMeny(){
 const U=A.uppdrag()
 if(U?.vem==='isak')return A.val('Isak','"Hämta bilen och stanna här bredvid, så hoppar jag in."',[{t:'Jag hämtar den',h:'',go:A.stang}])
 if(!A.ledig())return A.val('Isak','"Du är visst upptagen. Kom tillbaka sen."',[{t:'Okej',h:'',go:A.stang}])
 A.val('Isak','"Tja! Kan du skjutsa mig till Olle? Jag swishar när vi är framme."',[
  {t:'Hoppa in',h:LON.isak+' kr',go(){A.stang();A.starta({vem:'isak',steg:'hamta',kr:LON.isak,mal:{name:'Isak',x:ISAK[0],z:ISAK[1]}});A.notify('Hämta en bil och stanna bredvid Isak',3.5)}},
  {t:'Inte nu',h:'',go:A.stang}])}

// ---------------------------------------------------------------- Olles mamma
let gjort=0;try{gjort=max(0,+localStorage.getItem('kvd.mamma')||0)}catch{}
const mammaKlar=()=>{gjort++;try{localStorage.setItem('kvd.mamma',gjort)}catch{}}
const MAMMA=[
 {id:'lada',fraga:'Olle glömde matlådan igen. Kör du den till hans åkeri?',ja:'Klart jag gör',ta:()=>({name:'Olles åkeri',x:AKERI.start[0],z:AKERI.start[1]}),knapp:'Lämna matlådan',klart:'Olle fick sin matlåda. Den var varm.'},
 {id:'bulle',fraga:'Jag får gäster. Köp två kanelbullar på ICA och kom tillbaka med dem.',ja:'Jag åker till ICA',ta:()=>({name:'ICA Nära Bron',x:58.3,z:-144.1})},
 {id:'troja',fraga:'Olles träningströja ligger kvar på gymmet. Hämtar du den innan den börjar gå själv?',ja:'Jag hämtar den',ta:()=>{const s=start('Gym 1337');return {name:'Gym 1337',x:s[1],z:s[2]}},knapp:'Ta tröjan'}]
const hem=()=>{const p=fig('mamma').pos;return {name:'Olles mamma',x:p[0],z:p[1]}}
function mammaMeny(){
 const U=A.uppdrag()
 if(U?.vem==='mamma'){
  const m=MAMMA[U.nr]
  if(m.id==='bulle'&&A.har('bulle')>=2)return A.val('Olles mamma','"Åh, de är fortfarande varma!"',[{t:'Lämna bullarna',h:U.kr+' kr',go(){A.stang();A.ta('bulle',2);mammaKlar();A.klar(U.kr,'Olles mamma: "Tack snälla du!"')}}])
  if(m.id==='troja'&&U.steg==='hem')return A.val('Olles mamma','"Usch. Rakt i tvättmaskinen med den."',[{t:'Lämna tröjan',h:U.kr+' kr',go(){A.stang();mammaKlar();A.klar(U.kr,'Olles mamma: "Tack snälla du!"')}}])
  return A.val('Olles mamma','"Är du inte klar än? Ingen stress, men skynda dig."',[{t:'Jag är på väg',h:'',go:A.stang}])}
 if(!A.ledig())return A.val('Olles mamma','"Du har redan mycket att göra ser jag."',[{t:'Hej då',h:'',go:A.stang}])
 const nr=gjort%MAMMA.length,m=MAMMA[nr],kr=LON[m.id]
 A.val('Olles mamma','"'+m.fraga+'"',[{t:m.ja,h:kr+' kr',go(){A.stang();const mal=m.ta();A.starta({vem:'mamma',nr,steg:'dit',kr,mal});A.notify('Uppdrag från Olles mamma · '+mal.name,3.5)}},{t:'Inte nu',h:'',go:A.stang}])}

// ---------------------------------------------------------------- Odd Jenny's, Papa Jun, grillen och ICA
let hus=null
const jenny=()=>{hus??=globalThis.KVkarta?.houses.find(o=>o[5]===23);if(!hus)return null;const dx=P.x-hus[0],dz=P.z-hus[1],a=hus[4];return [dx*cos(a)+dz*sin(a),dz*cos(a)-dx*sin(a)-hus[3]/2]}
const vidLuckan=()=>{const q=jenny();return q&&Math.abs(q[0])<4.2&&q[1]>.5&&q[1]<2.4}
const SMAK=[['glv','Vaniljglass'],['glj','Jordgubbsglass'],['glc','Chokladglass'],['glp','Päronglass']]
let stol=-1
const jun=()=>globalThis.KVJUNSTOLAR
function ledigStol(){const J=jun();if(!J||!globalThis.KVJUN||hypot(P.x-KVJUN.x,P.z-KVJUN.z)>24)return -1
 let b=-1,m=1.75;J.seats.forEach((f,i)=>{const [x,z]=J.P(f,-12.37),d=avst(x,z);if(d<m&&!J.taken.has(i)){m=d;b=i}});return b}
function sittNer(i){const J=jun(),[x,z]=J.P(J.seats[i],-12.37);J.taken.add(i);stol=i;P.x=x;P.z=z;P.a=KVJUN.a;P.camA=0;P.vx=P.vz=P.walkV=P.sideV=0;P.emote={id:6,t0:nu()};A.notify('Du satte dig · E för en öl, W för att resa dig',3)}
function resUpp(){const J=jun();J?.taken.delete(stol);const f=J?.seats[stol];stol=-1;if(P.emote?.id===6)P.emote=null;if(J&&P.park){const [x,z]=J.P(f,-11.3);P.x=x;P.z=z}}
let grill=null                       // {i,t0}
const gt=()=>grill?(nu()-grill.t0)/1000:0
const gradd=t=>t<3.5?0:t<6.2?1:2     // vit, gyllene, bränd
const naraGrill=()=>GRILL.findIndex(([x,z])=>avst(x,z)<2.1)
let ran=null,ranad=-1e15
const ranKlar=()=>klocka()-ranad>RAN.vila*1000

function label(){
 if(!A||A.home()||P.talk)return ''
 const U=A.uppdrag()
 if(U?.vem==='isak'&&iBil()&&still()){
  if(U.steg==='hamta'&&avst(...ISAK)<13)return 'Släpp in Isak'
  if(U.steg==='kor'&&avst(U.mal.x,U.mal.z)<22)return 'Släpp av Isak'}
 if(!fritt())return ''
 if(stol>=0)return 'Ta en öl · '+OL+' kr'
 if(grill)return 'Ta marshmallown'
 if(ran)return ''
 for(const f of FIG)if(f.g?.g.visible&&avst(...f.pos)<2.8)return 'Prata med '+f.namn
 if(U?.vem==='mamma'&&MAMMA[U.nr].knapp&&U.steg==='dit'&&avst(U.mal.x,U.mal.z)<9)return MAMMA[U.nr].knapp
 if(vidLuckan())return 'Köp glass'
 if(ledigStol()>=0)return 'Slå dig ner'
 if(naraGrill()>=0)return 'Grilla marshmallow'
 if(A.zon()==='kassa'&&A.vapen()&&ranKlar())return 'Råna kassan'
 return ''}
function use(l){
 if(!l||l!==label())return false
 const U=A.uppdrag()
 if(l==='Prata med Isak')isakMeny()
 else if(l==='Prata med Olles mamma')mammaMeny()
 else if(l==='Släpp in Isak'){const s=start('Olles lägenhet');resa=1;U.steg='kor';A.mal({name:'Olles lägenhet',x:s[1],z:s[2]});sag('Nice. Kör mot Stensjöpärlan!');pratT=nu()+11000;pratN=0}
 else if(l==='Släpp av Isak'){sag('Tack för skjutsen! Swishar direkt.');resa=0;ute=nu()+90000;A.klar(U.kr,'Isak är framme hos Olle.')}
 else if(l==='Lämna matlådan'){mammaKlar();A.klar(U.kr,MAMMA[0].klart)}
 else if(l==='Ta tröjan'){U.steg='hem';A.mal(hem());A.notify('Du tog tröjan. Den luktar. Kör tillbaka till Olles mamma',3.5)}
 else if(l==='Köp glass')A.handla('Odd Jenny’s','"Vad får det lov att vara?"',SMAK.map(([id,n])=>({id,n,i:'🍦',pris:GLASS})))
 else if(l==='Slå dig ner')sittNer(ledigStol())
 else if(l.startsWith('Ta en öl')){if(A.kr()<OL)A.notify('Du har inte råd med en öl');else{A.pengar(-OL);ata('ol');A.drick('ol')}}
 else if(l==='Grilla marshmallow'){const i=naraGrill();grill={i,t0:nu()};const [x,z]=GRILL[i];P.a=atan2(z-P.z,x-P.x);P.camA=0;P.walkV=P.sideV=0;P.emote=null;hand=[12,Math.round(klocka()),0];A.notify('Håll den över elden. Ta den när den är gyllene (E)',3.4)}
 else if(l==='Ta marshmallown')klarGrill()
 else if(l==='Råna kassan'){ran={t0:nu()};A.notify('ICA-Jocke: "Ta det lugnt! Du ska få pengarna!" · stå kvar vid kassan',RAN.tid);globalThis.KVM?.x?.send('*','icaran','1')}
 else return false
 return true}
function klarGrill(){const g=gradd(gt());grill=null
 if(g===1){hand=[13,Math.round(klocka()),1];A.hela(20);A.notify('Perfekt! Gyllene utanpå och mjuk inuti · +20 hälsa',3)}
 else{hand=g?null:[13,Math.round(klocka()),0];A.notify(g?'Kolsvart. Den hamnade i elden.':'Den är fortfarande kall. Den fick duga ändå.',3)}}
let kopplad=false
function koppla(){const x=globalThis.KVM?.x;if(kopplad||!x?.on)return;kopplad=true;x.on(d=>{if(d.k==='icaran')ranad=max(ranad,klocka());if(d.k==='icarop'&&d.from!==x.me)A.icarop?.(String(d.text||'').slice(0,120))})}
function tick(dt){
 if(!A)return
 koppla();figurer(dt);eld();namnen()
 const U=A.uppdrag()
 if(resa&&U?.vem!=='isak'){resa=0}
 if(resa){if(iBil())mun.position.set(P.x,A.hojd(P.x,P.z)+(P.level||0),P.z);if(nu()>pratT&&pratN<VAGEN.length&&iBil()&&avst(U.mal.x,U.mal.z)>60){pratT=nu()+15000;sag(VAGEN[pratN++])}}
 if(U?.vem==='mamma'&&MAMMA[U.nr].id==='bulle'){const s=A.har('bulle')>=2?'hem':'dit';if(s!==U.steg){U.steg=s;A.mal(s==='hem'?hem():MAMMA[1].ta())}}
 if(stol>=0&&(!P.park||P.emote?.id!==6||A.gar()))resUpp()
 if(grill){const [x,z]=GRILL[grill.i];if(!fritt()||avst(x,z)>2.6){grill=null;hand=null}else{const g=gradd(gt());if(hand&&hand[2]!==g)hand=[12,hand[1],g];if(gt()>9.5)klarGrill()}}
 if(ran){if(A.zon()!=='kassa'||!fritt()||!A.vapen()){ran=null;A.notify('Rånet avbröts');globalThis.KVbrott?.('ran')}
  else if(nu()-ran.t0>RAN.tid*1000){ran=null;ranad=klocka();const kr=round10(RAN.min+random()*(RAN.max-RAN.min));A.pengar(kr);A.notify('Du fick '+kr+' kr ur kassan. Spring!',3.5);globalThis.KVbrott?.('ran')}}
 if(hand&&klocka()-hand[1]>(HANDTID[hand[0]]||4)*1000)hand=null}
const round10=v=>Math.round(v/10)*10
const meter=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km'
function rubrik(U,kvar){
 const k=meter(kvar)+' kvar · följ GPS:en',d=avst(U.mal.x,U.mal.z)
 if(U.vem==='isak')return U.steg==='hamta'?['Hämta Isak',(d<13?(iBil()?'Framme! Stanna (E)':'Kom hit med en bil'):k)+' · '+U.kr+' kr']:['Kör Isak till Olle',(d<22?'Framme! Stanna (E)':k)+' · '+U.kr+' kr']
 const m=MAMMA[U.nr]
 if(m.id==='bulle')return U.steg==='dit'?['Köp två kanelbullar på ICA',A.har('bulle')+' av 2 · '+U.kr+' kr']:['Lämna bullarna till Olles mamma',(d<14?'Framme! Prata med henne (E)':k)+' · '+U.kr+' kr']
 if(m.id==='troja')return U.steg==='dit'?['Hämta Olles tröja på gymmet',(d<9?'Framme! '+(P.park?'Ta tröjan (E)':'Kliv ur'):k)+' · '+U.kr+' kr']:['Lämna tröjan till Olles mamma',(d<14?'Framme! Prata med henne (E)':k)+' · '+U.kr+' kr']
 return ['Kör matlådan till Olles åkeri',(d<9?'Framme! '+(P.park?'Lämna matlådan (E)':'Kliv ur'):k)+' · '+U.kr+' kr']}

// ---------------------------------------------------------------- grillplatserna: stenring, ved och eld
let eldar=null
function eld(){
 const [x0,z0]=GRILL[0],d=avst(x0,z0)
 if(!eldar){if(d>260||!globalThis.KVscene)return
  const g=new T.Group(),box=new T.BoxGeometry(1,1,1),sten=new T.InstancedMesh(box,new T.MeshLambertMaterial({color:0x8d8b86}),GRILL.length*9),ved=new T.InstancedMesh(box,new T.MeshLambertMaterial({color:0x4b3322}),GRILL.length*3),stock=new T.InstancedMesh(new T.CylinderGeometry(.17,.17,1.5,8),new T.MeshLambertMaterial({color:0x7a5a3c}),GRILL.length)
  const lag=[new T.MeshBasicMaterial({color:0xff7a1f,transparent:true,opacity:.85}),new T.MeshBasicMaterial({color:0xffd24a})],flam=new T.InstancedMesh(new T.ConeGeometry(.5,1,6),lag[0],GRILL.length*2),karna=new T.InstancedMesh(new T.ConeGeometry(.5,1,6),lag[1],GRILL.length)
  const o=new T.Object3D(),satt=(m,i,x,y,z,sx,sy,sz,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix)}
  const Y=GRILL.map(([x,z])=>mark(x,z))
  GRILL.forEach(([x,z],i)=>{const y=Y[i];for(let k=0;k<9;k++){const v=k*PI*2/9;satt(sten,i*9+k,x+cos(v)*.48,y+.09,z+sin(v)*.48,.22+.05*sin(k*3+i),.22,.27,-v+.2*sin(k+i))}
   for(let k=0;k<3;k++)satt(ved,i*3+k,x,y+.09+k*.05,z,.62,.09,.09,k*1.05+i)
   const v=i*2.4;satt(stock,i,x+cos(v)*1.65,y+.16,z+sin(v)*1.65,1,1,1,-v+PI/2,PI/2)})
  for(const m of [sten,ved,stock]){m.castShadow=true;m.receiveShadow=true}
  for(const m of [sten,ved,stock,flam,karna]){m.frustumCulled=false;g.add(m)}
  globalThis.KVscene.add(g);eldar={g,flam,karna,satt,Y}}
 eldar.g.visible=d<240;if(d>150)return
 const t=nu()/1000;GRILL.forEach(([x,z],i)=>{const y=eldar.Y[i];for(let k=0;k<2;k++){const h=.38+.13*sin(t*(7+k*2.3)+i*2+k*3);eldar.satt(eldar.flam,i*2+k,x+.09*sin(t*3+k*3+i),y+.12+h/2,z+.09*cos(t*2.6+k*3+i),.3,h,.3,t+k)}
  const h=.24+.06*sin(t*11+i);eldar.satt(eldar.karna,i,x,y+.12+h/2,z,.17,h,.17,-t)})
 eldar.flam.instanceMatrix.needsUpdate=eldar.karna.instanceMatrix.needsUpdate=true}

// ---------------------------------------------------------------- mat, dryck och rök i handen: syns för en själv och för alla andra
const NR={cola:1,energi:2,pizza:3,kex:4,bulle:5,godis:6,raket:7,sorja:7,myst:7,nattsvart:7,ol:8,weed:9,svamp:10,glv:11,glj:14,glc:15,glp:16}
const HANDTID={3:6,8:7,9:8,11:12,14:12,15:12,16:12,12:14,13:5}
let hand=null
function ata(id){const n=NR[id];if(n)hand=[n,Math.round(klocka()),0]}
const lada=new T.BoxGeometry(1,1,1),ror=new T.CylinderGeometry(.5,.5,1,9),kon=new T.ConeGeometry(.5,1,9),kula=new T.SphereGeometry(.5,9,7),mat=new Map(),M=c=>{if(!mat.has(c))mat.set(c,new T.MeshLambertMaterial({color:c}));return mat.get(c)}
function modell(n,x){
 const g=new T.Group(),b=(geo,x,y,z,w,h,d,c)=>{const m=new T.Mesh(geo,M(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
 if(n<3){b(ror,0,.03,0,.075,.14,.075,n===1?0xc8102e:0x2456c8);b(ror,0,.103,0,.06,.012,.06,0xd8dadd)}
 else if(n===3){b(lada,0,.03,.06,.15,.02,.2,0xe2b45c);b(lada,0,.042,.06,.12,.012,.15,0xc8402c);b(lada,0,.03,-.05,.17,.035,.03,0xb77a3a)}
 else if(n===4){b(lada,0,.03,.03,.05,.03,.16,0x4a2a17);b(lada,0,.03,-.02,.055,.035,.09,0xd8202a)}
 else if(n===5){b(ror,0,.03,.02,.13,.05,.13,0xb77a3a);b(ror,0,.057,.02,.07,.02,.07,0x6b3f1e)}
 else if(n===6){b(lada,0,.02,.02,.12,.16,.06,0xf4f1ea);b(lada,0,.03,.02,.123,.05,.063,0xe88fa5)}
 else if(n===7){b(ror,0,.04,0,.085,.18,.085,0xff7a2a);b(ror,0,.135,0,.09,.018,.09,0xfff4da);b(lada,.02,.18,0,.012,.16,.012,0x2fb36b)}
 else if(n===8){b(ror,0,.05,0,.1,.18,.1,0xe7a33f);b(ror,0,.155,0,.106,.04,.106,0xfffaf0);b(lada,.075,.05,0,.05,.1,.022,0xe8eef0)}
 else if(n===9){b(ror,0,.03,.05,.016,.12,.016,0xf4f1e8).rotation.x=PI/2;b(ror,0,.03,.115,.018,.014,.018,0xff6a1e).rotation.x=PI/2}
 else if(n===10){b(ror,0,.02,0,.035,.09,.035,0xf1e8d6);b(kula,0,.07,0,.11,.06,.11,0xb5452c)}
 else if(n===12||n===13){const c=[0xfaf6ee,0xd79a4a,0x1f1a17][x]??0xfaf6ee;if(n===12){b(lada,0,.03,.42,.014,.014,.95,0x7a5a3c);b(ror,0,.03,.9,.075,.09,.075,c)}else b(ror,0,.04,.02,.075,.085,.075,c)}
 else{b(kon,0,.02,0,.085,.17,.085,0xd9a35c).rotation.x=PI;const c={11:0xf6eccb,14:0xe88fa5,15:0x6b4430,16:0xbfd98a}[n];b(kula,0,.13,0,.115,.105,.115,c);b(kula,0,.205,0,.095,.09,.095,c)}
 return g}
function pose(b,h){
 const nyckel=h?h[0]+'.'+h[2]:''
 if(b.hdN!==nyckel){if(b.hdG){b.hdG.removeFromParent();b.hdG=null}b.hdN=nyckel}
 if(!h)return
 const t=(klocka()-h[1])/1000;for(const a of b.arms){const [o,u,s]=typeof a[1]==='number'?[a[0],a[2],a[1]]:a;if(s>=0)continue
  if(!b.hdG){b.hdG=modell(h[0],h[2]);b.hdG.position.set(0,-.35,.05);u.add(b.hdG)}
  if(h[0]===12){o.rotation.set(-.95+.02*sin(t*2),0,.02);u.rotation.x=-.25;b.hdG.rotation.x=.95;continue}
  const k=max(0,sin(t*2.1))**2;o.rotation.set(-.62-.62*k,0,.1+.16*k);u.rotation.x=-.95-1.0*k;b.hdG.rotation.x=1.15}}
const giltig=h=>h&&klocka()-h[1]<(HANDTID[h[0]]||4)*1000+400
const egen=b=>{if(hand&&!P.punch&&(!P.emote||P.emote.id===6)||b.hdG)pose(b,hand&&P.park?hand:null)}
function annan(b,s){const h=giltig(s.hd)?s.hd:null;if(h||b.hdG)pose(b,h)}

// ---------------------------------------------------------------- namnen på dem som går på stan (samma namn hos alla)
const FOR=['Kim','Robin','Alex','Charlie','Mika','Sam','Love','Noa','Billie','Lo','Nikki','Andrea','Vide','Elis','Jo','Max','Tintin','Pim','Kaj','River'],EFTER=['Lindgren','Berg','Sjöö','Hallman','Nyström','Ek','Wallin','Hägg','Dahl','Forss','Björk','Modin','Sten','Åkerlund','Malm','Viklund','Norén']
const skyltar=[]
function namnen(){
 const W=globalThis.KVwalkers;if(!W||!P.park){for(const s of skyltar)s.visible=false;return}
 const l=[];for(let i=0;i<W.length;i++){const w=W[i],g=w.g;if(!g?.visible||w.dod||w.namn)continue;const d=hypot(g.position.x-P.x,g.position.z-P.z);if(d<8)l.push([d,i,g])}
 l.sort((a,b)=>a[0]-b[0])
 for(let k=0;k<3;k++){const q=l[k];let s=skyltar[k];if(!q){if(s)s.visible=false;continue}
  if(!s)s=skyltar[k]={i:-1,m:null,set visible(v){if(this.m)this.m.visible=v}}
  if(s.i!==q[1]){s.m?.removeFromParent();s.m?.material.map.dispose();s.m=lapp(FOR[q[1]*7%FOR.length]+' '+EFTER[q[1]*5%EFTER.length]);s.m.scale.multiplyScalar(.72);globalThis.KVscene.add(s.m);s.i=q[1]}
  s.m.visible=true;s.m.position.set(q[2].position.x,q[2].position.y+2.02*q[2].scale.y,q[2].position.z)}}

export const FOLK=globalThis.KVFOLK={init(a){A=a;P=a.P},label,use,tick,rubrik,ata,egen,annan,
 net:()=>hand||0,tvatta:v=>Array.isArray(v)&&v.length===3&&v.every(q=>Number.isFinite(+q))?[max(0,min(16,Math.round(+v[0]))),+v[1],max(0,min(2,Math.round(+v[2])))]:0,
 pass:()=>resa?1:0,PASS,sett(id,fp){if(fp)andraIsak.set(id,nu())},
 avbryt(){resa=0},get _(){return {hand,stol,grill,ran,gjort,ranad,FIG}},set _ran(v){ranad=v}}
