import {tagen} from './tag.js'   // William 0.224
import {avkast} from './avkast.js'   // William 0.225
import {sjotrafik} from './sjotrafik.js'
import {barn} from './barn.js'
import {trafikflyg} from './trafikflyg.js'   // William 0.254
import {fibernod} from './fibernod.js'   // William 0.228
import {kskfest} from './kskhus.js'
import {racescen} from './streetrace.js'   // William 0.230
import {bilsalong} from './bilhall.js'   // William 0.229
import {GRABBAR} from './grabbar.js'   // William 0.227
import {hopp as stensjohopp} from './stensjohopp.js'   // William 0.226
import {BUTIK,butikFolk} from './butiker.js'   // William 0.239
import {sittare} from './sittare.js'   // William 0.150
import {hamnen} from './hamnen.js'   // William 0.160
import {hastModell,ryttare} from './hast.js'   // William 0.272
import {cykel,pedal} from './trafikbilar.js'   // William 0.148
import {RAG} from './ragdoll.js'
import {arenden} from './arenden.js'   // Oskar 0.204
import {mannekang,gang as gangM,emoteM,folkM,folkVal,stillbild,redo,forbered} from './m2m.js'   // Oskar 0.237: figuren från Mesh2Motion
import {kval} from './mark.js'
export function life(T,scene,D,cube,ball,heightAt){
 function group(){let g=new T.Group();g.userData.ingenSno=true;scene.add(g);return g}   // Kevin 0.152: ingen snö på folk, båtar och fordon
 const colors=new Map()
 function piece(g,x,y,z,w,h,d,c,round=false){
  if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c}))
  let m=new T.Mesh(round?ball:cube,colors.get(c))
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;g.add(m);return m
 }
 function route(p){
  let lines=[],length=0
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i],d=Math.hypot(u-x,v-z)
   if(d===0)continue
   lines.push([length,x,z,(u-x)/d,(v-z)/d]);length+=d
  }
  function at(t,ut){   // ut: en lista att skriva i, så att den som frågar varje bildruta slipper en ny
   let i=lines.length-1
   while(i>0&&lines[i][0]>t)i--
   let [k,x,z,c,s]=lines[i]
   if(!ut)return [x+c*(t-k),z+s*(t-k)]
   ut[0]=x+c*(t-k);ut[1]=z+s*(t-k);return ut
  }
  return {length,at}
 }
 const rail=route(D.train)
 const stop=route(D.train.slice(0,D.train.findIndex(([x,z])=>z>0&&x>40)+0).concat([[58.13,-26]])).length
 const TAG=tagen({T,scene,D,heightAt,rail,stop})   // William 0.224: tågen och bommarna
 // Simplified sector light on Kattskär, OSM 11336027442.
 const beacon=group()
 beacon.position.set(2165.94,heightAt(D,2165.94,-493.87),-493.87)
 piece(beacon,0,.24,0,3.8,.74,3.8,0x848582)
 piece(beacon,0,2.52,0,1.59,4.36,1.59,0xfffaeb)
 piece(beacon,0,3.25,0,1.63,.69,1.63,0x953c30)
 piece(beacon,0,4.78,0,2.25,.25,2.25,0x2d3e48)
 const lens=piece(beacon,0,5.38,0,1.33,.96,1.33,0xeafdfa)
 lens.material=new T.MeshBasicMaterial({color:0xffffff})
 piece(beacon,0,5.95,0,1.76,.21,1.76,0x973935)
 let boats=[]
 for(let [i,path] of [[[-780,-350],[-350,-290],[70,-285],[350,-385],[1200,-560]],[[100,-482],[540,-823],[820,-550]],[[330,-340],[550,-461],[900,-716]],[[-645,-504],[-410,-350],[-196,-266]],[[1556,-618],[1994,-653],[2260,-645],[2480,-562],[2780,-572]],[[2188,-1285],[2305,-1076],[2347,-806],[2410,-689]]].entries()){
  let g=group(),jet=i%2===1,c=[0x28738b,0xff9834,0x9a3225,0xe4f146,0x245162,0x009d9b][i]
  piece(g,0,.36,0,2.55,.94,6,0xfff7e3)
  piece(g,0,.28,-2.62,2.73,1.35,3.7,0xfff7e3,true)
  piece(g,0,.73,0,2.61,.32,6.2,c)
  piece(g,0,1.17,0,1.97,.91,2.63,0x29465a)
  if(jet){
   piece(g,0,1.94,.37,1.1,2.14,1.35,0xff7626,true)
   piece(g,0,3.2,.04,1.08,1.14,1.1,0x161b2b,true)
   g.scale.setScalar(.52)
  }else{
   piece(g,0,1.71,0,2.17,.23,3.06,0xfffcf0)
   piece(g,0,2.25,.78,.08,1.27,.1,0x293042)
  }
  for(let s of [-1,1])piece(g,s*2,.03,6,.45,.15,9,0xc0ebe4).rotation.y=s*.35
  // William 0.180: motorbåtarna som kör runt på sjön går också att ta, när man kommer intill dem
  const q={g,r:route(path),i,pos:null};if(!jet)q.bat=KVBAT.levande('stor',()=>q.pos);boats.push(q)
 }
 let birds=[]
 for(let i=0;i<20;i++){
  let g=group(),wings=[]
  piece(g,0,0,0,.3,.28,.92,0xfffdf4,true)
  for(let s of [-1,1]){
   let m=piece(g,s*.53,0,0,1.13,.09,.38,0xf6f6eb)
   wings.push([m,s]);piece(g,s*1.05,0,0,.23,.09,.32,0x283644)
  }
  birds.push({g,wings,i})
 }
 let gull=group(),feathers=group()
 piece(gull,0,0,0,.24,.21,.56,0xf6f5ea,true)
 piece(gull,0,.07,.27,.15,.15,.17,0xfaf7ed,true)
 piece(gull,0,.055,.39,.069,.056,.11,0xf9aa24)
 for(let s of [-1,1])piece(gull,s*.33,0,0,.56,.05,.22,0xf8f7ea)
 for(let i=0;i<11;i++)piece(feathers,0,0,0,.04,.018,.16,0xfffcf4,true)
 let splash=group()
 for(let n=0;n<70;n++)piece(splash,0,0,0,1,1,1,n%3?0xe8feff:0x72d0e4,true)
 const walkers=globalThis.KVwalkers=[]
 // William 0.89: överkörd fotgängare blir legobitar som flyger, och stänk på rutan
 const bits=[]
 // Kevin 0.156: alla ser fotgängarna och cyklisterna på samma ställe. Var de ska vara räknas ur rummets klocka. Har någon
 // stannat (en spelare stod i vägen) går den lite fortare tills den är ikapp, och syns den inte flyttas den direkt.
 const tid=()=>globalThis.KVM?.now?.()??Date.now()
 let sistGang=0,hoppa=true
 function ikapp(o,C,dt,syns){
  o.fas??=o.t
  const v=o.speed,mal=((tid()/1000*v+o.fas)%C+C)%C;let d=mal-o.t;d-=Math.round(d/C)*C
  o.t=!syns||hoppa?mal:((o.t+dt*v*(1+Math.max(-.5,Math.min(.9,d*.3))))%C+C)%C
 }
 // närmaste spelare till fots, och om någon alls står i vägen (alla räknas, så att alla ser samma sak)
 function nara(P,x,z){let b=null,d=1e9;for(const q of globalThis.KVM?.spots||[]){const l=Math.hypot(q[0]-x,q[1]-z);if(l<d){d=l;b=q}}return b?{x:b[0],z:b[1],fot:b[2],d}:null}
 // påkörda, krossade och bestulna: den som gör det skickar det till de andra. sort: w fotgängare, c cyklist, p de andra (ungdomarna, Olle)
 const PIN=new Map()
 const folk=(sort,i,vad,P,x,z)=>globalThis.KVM?.x.send('*','folk',[sort,i,vad,...[P.vx||0,P.vz||0,P.a||0,P.x,P.z,x,z].map(v=>Math.round(v*100)/100)].join(' '))
 let lyss=false
 function folkLyss(){
  if(lyss||!globalThis.KVM?.x)return;lyss=true
  KVM.x.on(d=>{
   if(d.k!=='folk')return
   const q=d.text.split(' '),[sort,nr,vad]=q,v=q.slice(3,10).map(Number);if(v.length!==7||!v.every(Number.isFinite)||Math.hypot(v[0],v[1])>140)return
   const F={vx:v[0],vz:v[1],a:v[2],x:v[3],z:v[4],at:performance.now()},o=sort==='w'?walkers[+nr]:sort==='c'?cyclists[+nr]:sort==='p'?PIN.get(nr):null;if(!o)return
   if(vad==='bort'){
    const b=o.body||o;if(b.g.visible)splat(o,v[5],heightAt(D,v[5],v[6]),v[6],F,true)
    const t=F.at+30000;if(sort==='p'){const S=o.pin||(o.pin={ox:0,oz:0});S.gone=t;S.ox=S.oz=0}else o.goneUntil=t
   }else if(vad==='kast')o.fran=F
   else if(vad==='sno'&&sort==='c'&&!o.stulen){o.stulen=F.at;o.std=[v[5],v[6],F.a];o.body.g.rotation.set(0,0,0);o.body.head.rotation.x=0
    if(o.body.g.visible)speak(o.body,'HALLÅ! Det är min cykel!',4200)}
  })
 }
 const farsk=o=>{const F=o.fran;o.fran=null;return F&&performance.now()-F.at<1500?F:null}
 function splat(w,x,y,z,P,tyst){
  const cols=[w.shirt??0x3a6fd0,w.pants??0x2a2f3a,0xf1c9a5,0xf1c9a5,w.shirt??0x3a6fd0,0x2a2f3a,0xb3121b,0xb3121b]
  cols.forEach((c,i)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));const s=i<6?[.32,.3,.2]:[.12,.12,.12];m.scale.set(...s);m.position.set(x,y+.5+i*.12,z);scene.add(m)
   const a=Math.random()*6.28,k=1+Math.random()*3
   bits.push({m,vx:P.vx*(.6+Math.random()*.6)+Math.cos(a)*k,vz:P.vz*(.6+Math.random()*.6)+Math.sin(a)*k,vy:3+Math.random()*5,rx:Math.random()*12-6,rz:Math.random()*12-6,t:0})})
  if(!tyst)globalThis.KVsplat?.()
 }
 function bitsTick(dt){
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=dt
   const gy=heightAt(D,b.m.position.x,b.m.position.z)+.06
   b.vy-=9.81*dt;b.m.position.x+=b.vx*dt;b.m.position.y+=b.vy*dt;b.m.position.z+=b.vz*dt
   if(b.m.position.y<gy){b.m.position.y=gy;b.vy*=-.3;b.vx*=.6;b.vz*=.6;b.rx*=.5;b.rz*=.5}
   b.m.rotation.x+=b.rx*dt;b.m.rotation.z+=b.rz*dt
   if(b.t>14){scene.remove(b.m);b.m.material.dispose();bits.splice(i,1)}}
 }
 // William 0.145: ragdoll (ragdoll.js) för fotgängare, cyklister, kidsen, Olle och spelaren. En bil med farten P.vx,P.vz träffar
 // gubben: hen kastas iväg med lite mer fart än bilen, ligger en stund och reser sig sedan (body.up, blandas in efter pose()).
 const ragEnv={ground:(x,z,y)=>globalThis.KVfoot?.(x,z,y)??heightAt(D,x,z),solid:(x,z,y)=>!!globalThis.KVsolid?.(x,z,y)},LEGO=130   // LEGO: över den farten (km/h) går man sönder som en legogubbe
 function throwBody(b,P,x,z,k=1){
  const sp=Math.hypot(P.vx,P.vz),c=Math.cos(P.a),s=Math.sin(P.a),side=(z-P.z)*c-(x-P.x)*s>=0?1:-1
  b.up=null;b.rag=RAG.start(b,{hit:true,vx:P.vx*.95*k-s*side*sp*.18,vz:P.vz*.95*k+c*side*sp*.18,vy:1.6+sp*.16});return b.rag}
 function ragBody(b,dt){b.rag.step(dt,ragEnv);b.rag.apply();return b.rag}
 function ragEnd(b){const y=b.rag.yaw();b.up=b.rag.end();b.rag=null;return y}
 function rise(b,dt){if(!b.up)return;b.up.t+=dt;const k=Math.min(1,b.up.t/.9);b.up.blend(k);if(k>=1)b.up=null}
 globalThis.KVragPlayer=(P,y,o)=>{pose(player,P.x,P.z,y,Math.PI/2-P.a,0,.3,0);player.up=null;return RAG.start(player,o)}
 const MANKO=[],BYTTA=[],NPCER=[],BUSSAR=[],npcKl=new WeakMap(),manneRedo=()=>kval.hog&&redo();let manneHog=kval.hog   // Oskar 0.276: Grafik Låg = folket i den gamla stilen
 function person(index,player=false,slump=false){   // slump: utseendet lottas sedan av azitasSlump
  const g=group(),legs=[],arms=[]
  const top=player?0x183757:[0xcc4a2a,0x346897,0xeaab32,0xd7e3ed,0x376859,0x733868,0x11858e][index%7]
  const skin=slump?0xe6b184:[0xc6845a,0xe6b184,0x86543a,0xe2a276][index%4]
  const hair=[0x563421,0x211d1c,0xcc9334,0x553320][(index*3)%4]
  const pants=player?0x222837:index%3?0x29354a:0x594e42
  const accent=player?0xcff73b:0xf2eee6
  function joint(parent,x,y,z=0){
   let pivot=new T.Group();pivot.position.set(x,y,z);parent.add(pivot);return pivot
  }
  for(let k of [-1,1]){
   const hip=joint(g,k*.102,.874),arm=joint(g,k*.249,1.35)
   piece(hip,0,-.212,0,.172,.434,.19,pants)
   const knee=joint(hip,0,-.42)
   piece(knee,0,-.187,0,.145,.38,.16,pants)
   piece(knee,0,-.378,.04,.162,.102,.3,player?0xe8edeb:0x423e38)
   piece(knee,0,-.422,.043,.168,.034,.305,accent)
   piece(arm,0,-.147,0,.137,.327,.182,top)
   piece(arm,0,-.098,0,.141,.04,.185,accent)
   const elbow=joint(arm,0,-.29)
   piece(elbow,0,-.123,0,.119,.265,.133,player||index%2?top:skin)
   piece(elbow,0,-.297,0,.119,.153,.136,skin,true)
   legs.push([hip,knee,k]);arms.push([arm,k,elbow])
  }
  piece(g,0,1.12,0,.409,.554,.277,top)
  piece(g,0,.889,0,.426,.081,.29,pants)
  piece(g,0,1.289,.146,.392,.042,.016,accent)
  if(!player)piece(g,0,1.14,.145,.013,.446,.013,0x293341)
  piece(g,0,1.412,0,.16,.154,.16,skin)
  const head=joint(g,0,1.55)
  piece(head,0,0,0,.303,.351,.322,skin,true)
  piece(head,0,.112,-.032,.334,.194,.337,hair,true)
  for(let k of [-1,1]){
   piece(head,.148*k,-.004,0,.044,.075,.069,skin,true)
   piece(head,.056*k,.006,.136,.024,.024,.025,0x253339)
  }
  if(player||index%3===0){
   piece(head,0,.15,-.005,.34,.147,.36,top,true)
   piece(head,0,.127,.144,.303,.03,.24,accent)
  }else if(!slump&&index%3===1)piece(head,0,-.025,-.15,.282,.318,.156,hair,true)
  if(!player&&index%2===0)piece(g,0,1.165,-.17,.339,.411,.159,0x584135,true)
  g.scale.setScalar(player?1.035:.91+.034*(index%5))
  const r={g,legs,arms,head,index};if(!player&&!slump)somManne(r,index,true)
  return r
 }
 // Oskar 0.276: folket på kartan är mannekänger. Alla byggs först som förut och står på tur här. Byts mot en mannekäng (m2m.js) när man
 // kommer nära, en per bild, så att det inte hackar. sits: sitter eller står i ett fordon, då behålls standardlängden.
 // De som är små (skalan under .9) är barn och får inget skägg eller smink.
 function somManne(r,nr,sits,gamla){if(!gamla){gamla=[];r.g.traverse(m=>{if(m.isMesh)gamla.push(m)})}
  const i=MANKO.findIndex(q=>q.r===r);if(i>=0)MANKO.splice(i,1);MANKO.push({r,nr,sits,gamla})}
 // Oskar 0.279: en gubbe som redan är byggd (r = {g,legs,arms,head}) blir mannekäng i Grafik Hög och ser ut som förut i Låg.
 // o: {st: kläderna som i KVrider, farg: egna färger på delar av kroppen, hatt och extra: egna bitar (se ihop i m2m.js), full: vanlig längd,
 // behall: saker som inte ska bytas (verktyg, muggar …), fran: gruppen med de gamla bitarna, om de inte ligger i r.g}
 const CF=new T.Color(),rgb=c=>{CF.set(c);return [CF.r,CF.g,CF.b]}
 function kladd(o){const q=nyGubbe();q.full=!!o.full;if(o.trangt)q.g.userData.trangt=true;if(o.farg){q.farg={};for(const k in o.farg)q.farg[k]=k==='bar'?o.farg[k]:rgb(o.farg[k])}
  const s=[...o.st],k=String(s[6]||'180.78.1.0.0').split('.').slice(0,9);while(k.length<9)k.push('0');s[6]=k.join('.')+'.1'
  q.hatt=o.hatt;q.extra=o.extra;if(o.har!=null){hairOn(q,s[5],!!s[3]);q.hairBase?.material.color.set(o.har)}q.dress(s);if(o.har!=null)q.hairBase?.material.color.set(o.har);return q}
 globalThis.KVmanna=(r,o)=>{const gamla=[];(function ta(p){if(o.behall?.includes(p))return;if(p.isMesh)gamla.push(p);p.children.forEach(ta)})(o.fran||r.g);MANKO.push({r,gamla,gor:()=>kladd(o)});return r}
 // en stillastående figur som ett vanligt nät: posera(q) ställer lederna. Svarar null i Grafik Låg
 globalThis.KVmanneStill=(o,posera)=>{if(!manneRedo())return null;const q=kladd(o);posera(q);q.g.updateMatrixWorld(true);const d=stillbild(q);if(d)d.skala=q.g.scale.y;scene.remove(q.g);return d}
 globalThis.KVMANNEHOG=manneRedo
 // bara leder, som i person(), utan några bitar: en mannekäng kan sättas på dem
 const rigg=par=>{const g=new T.Group(),led=(p,x,y)=>{const j=new T.Group();j.position.set(x,y,0);p.add(j);return j},legs=[],arms=[];g.rotation.order='YXZ'
  for(const k of [-1,1]){const h=led(g,k*.102,.874),a=led(g,k*.249,1.35);legs.push([h,led(h,0,-.42),k]);arms.push([a,k,led(a,0,-.29)])}
  par.add(g);return {g,legs,arms,head:led(g,0,1.55)}}
 globalThis.KVrigg=rigg
 // Folkmassorna (ladfolk.js, barn.js) ritas som lådor i ett svep. De närmaste lånar en mannekäng härifrån, högst MASSN på en gång, så att det
 // inte blir segt. ta(q,par,o,x,z) → {g,legs,arms,head} att ställa, eller null när q ska ritas som lådor
 const MASSN=26,MASSA={ram:0,n:0,R:45,byggd:-1,P:null,alla:[]}
 globalThis.KVmassa=(q,par,o,x,z)=>{const M=MASSA,P=M.P;if(!P||!kval.hog||!redo())return null
  let r=q.mm;const pa=r&&r.ram>=M.ram-1;if(Math.hypot(x-P.x,z-P.z)>M.R+(pa?6:0))return null
  if(!r){if(M.byggd===M.ram)return null;M.byggd=M.ram
   r=rigg(par);const g=r.g;const f=kladd(massKl(o,q));folkM(r,f,[]);scene.remove(f.g);q.mm=r;M.alla.push(r)}
  if(r.ram!==M.ram)M.n++;r.ram=M.ram;r.g.visible=true;return r}
 // utseendet i en folkmassa: k = {hud,har,topp,byx,sko,lang (hår),bad: 1 = bikini, 2 = badbyxor, shorts, strumpa, sits, barn}
 let HUDN=null;const hudNr=h=>{HUDN??=SKIN.map(c=>new T.Color(c));CF.set(h);let b=0,d=9;HUDN.forEach((c,i)=>{const e=(c.r-CF.r)**2+(c.g-CF.g)**2+(c.b-CF.b)**2;if(e<d){d=e;b=i}});return b}
 function massKl(k,q){const n=q.nr??Math.floor((q.ph||0)*7),h=hudNr(k.hud),hud=SKIN[h],hex=c=>'#'+CF.set(c).getHexString(),kon=k.lang||k.bad===1?1:0,F={underarm:hud},bar=k.bad&&{bar:1,mage:hud,axel:hud,arm:hud,vad:hud,fall:k.byx,brost:k.bad===1?k.topp:hud}
  if(k.shorts)F.vad=hud;if(k.strumpa!=null)F.vad=k.strumpa;if(k.bad===1)F.lar=hud
  return {st:[k.bad?hud:hex(k.topp),hex(k.byx),k.bad?hud:hex(k.sko??0xf2f2f2),null,'',(k.lang?[2,5,18]:[0,7,11,1])[n%(k.lang?3:4)]+'.0','180.'+(k.barn?64:kon?68:76+n%3*5)+'.1.'+h+'.'+(kon||k.barn||n%4?0:1)+'.'+kon],har:k.har,farg:{...F,...bar},full:k.barn||k.sits}}
 function massTick(P){const M=MASSA;M.P=P;M.ram++;if(M.n>MASSN)M.R=Math.max(10,M.R*.95);else if(M.n<MASSN-4)M.R=Math.min(65,M.R*1.01+.02);M.n=0
  for(const r of M.alla)if(r.ram<M.ram-1)r.g.visible=false}
 function manneTick(P){
  massTick(P)
  if(manneHog!==kval.hog&&(!kval.hog||redo())){manneHog=kval.hog;for(const r of BYTTA)folkVal(r,manneHog);for(const f of NPCER)f()
   for(let i=BUSSAR.length-1;i>=0;i--){const [ref,l]=BUSSAR[i],m=ref.deref();if(!m)BUSSAR.splice(i,1);else{m.geometry.dispose();m.geometry=bussGeo(l)}}}
  if(!kval.hog)return
  if(!redo()){forbered();return}
  if(!MANKO.length)return
  let b=-1,bd=170;MANKO.forEach(({r},i)=>{if(!r.g.visible||!r.g.parent)return;for(let p=r.g.parent;p;p=p.parent)if(!p.visible)return
   const e=r.g.matrixWorld.elements,d=Math.hypot(e[12]-P.x,e[14]-P.z);if(d<bd){bd=d;b=i}})
  if(b<0)return
  const {r,nr,sits,gamla,gor}=MANKO.splice(b,1)[0],barn=r.g.scale.y<.9,q=gor?gor():manneKropp(r.index,nr,sits,barn)
  if(folkM(r,q,gamla))BYTTA.push(r)
  scene.remove(q.g)}
 function manneKropp(index,nr,sits,barn){
  const q=person(index,false,true),L=lottning(nr),k=[...L.kropp];if(sits)q.sits=true
  if(barn){k[1]=Math.round((17+nr%4)*(k[0]/100)**2);k[1]=Math.max(45,k[1]);k[2]=1;k[4]=k[6]=k[7]=0}
  hairOn(q,L.har,index%3===0);bodyOn(q,k.join('.')+'.1');return q}
 // Isak 0.58: tryck på merch-kläderna (köps i telefonens shop, se MERCH i game.js). Kläderna är st=[tröja,byxor,skor,keps]
 // i färg, och st[4] är trycken som text: "tröja.byxor.skor.keps", till exempel "olken...keps". Trycken sitter som
 // tunna skyltar med text framför bitarna på gubben, och ritas en gång per tryck på en canvas.
 const PRINTS={
  olken:{part:0,lines:['I ♥','OLLKEN']},
  kv:{part:0,lines:['I ♥','KVICKSUND']},
  kvd:{part:0,lines:['JAG ♥','KVICKSUND','DRIFT']},
  byx:{part:1,lines:['KVICKSUND'],side:true},
  sko:{part:2,stripe:true},
  keps:{part:3,lines:['KVD']},
  polis:{part:0,lines:['POLIS'],rygg:true},polismossa:{part:3,lines:['POLIS']},   // Andersson 1.41: uniformen, även på ryggen
  vittext:{part:0,lines:['MÄLAR','DALEN'],vit:true},huvtryck:{part:0,lines:['KVICK','SUND','EST. 56'],vit:true},   // William 0.227: grabbarnas tröjor
  stickat:{part:0,rita(x){x.lineWidth=9;x.lineCap='round';for(const k of [58,128,198]){x.strokeStyle='#cbbd98';for(let y=-10;y<260;y+=34){x.beginPath();x.moveTo(k-20,y);x.quadraticCurveTo(k,y+18,k+20,y+34);x.stroke();x.beginPath();x.moveTo(k+20,y);x.quadraticCurveTo(k,y+18,k-20,y+34);x.stroke()}}x.lineWidth=4;for(const k of [18,93,163,238]){x.beginPath();x.moveTo(k,0);x.lineTo(k,256);x.stroke()}}},
  dragkedja:{part:0,rita(x){x.fillStyle='#8d949c';x.fillRect(121,0,14,256);x.fillStyle='#4a5058';for(let y=0;y<256;y+=14)x.fillRect(121,y,14,5);x.fillStyle='#d4d8db';x.fillRect(118,14,20,30)}},
  knappar:{part:0,rita(x){x.fillStyle='#34373e';x.fillRect(114,0,28,256);x.strokeStyle='#4a4e57';x.lineWidth=6;for(const k of [22,152])x.strokeRect(k,40,80,66);x.fillStyle='#b9bdc3';for(let y=20;y<256;y+=48){x.beginPath();x.arc(128,y,7,0,7);x.fill()}}},
  blommig:{part:0,rita(x){for(let i=0;i<13;i++){const a=(i*97)%236+10,b=(i*61)%236+10,f=['#e8e2d4','#c8485a','#d9a03a'][i%3];x.fillStyle=f;for(let k=0;k<5;k++){x.beginPath();x.arc(a+Math.cos(k*1.257)*13,b+Math.sin(k*1.257)*13,9,0,7);x.fill()}x.fillStyle='#3f6b45';x.beginPath();x.arc(a,b,6,0,7);x.fill()}}},
  weed:{part:0,leaf:true},   // William 1.07: låses upp med achievementet Känner en kille
 }
 const printMats=new Map()
 function printMat(id){
  if(printMats.has(id))return printMats.get(id)
  const p=PRINTS[id],c=document.createElement('canvas');c.width=256;c.height=p.part===3||p.side?96:256
  const x=c.getContext('2d')
  if(p.leaf){   // weedblad: sju fingrar i en solfjäder, ett stort i mitten och små runt om
   const leaf=(cx,cy,s,rot)=>{x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle='#7ee05a';x.strokeStyle='#183018';x.lineWidth=3
    for(const [a,l] of [[0,1],[-.42,.86],[.42,.86],[-.85,.66],[.85,.66],[-1.25,.42],[1.25,.42]]){x.save();x.rotate(a);x.beginPath();x.ellipse(0,-l*s*.5,s*.11*(.6+l*.4),l*s*.5,0,0,2*Math.PI);x.fill();x.stroke();x.restore()}
    x.fillRect(-s*.03,0,s*.06,s*.35);x.restore()}
   leaf(128,150,120,0);for(const [cx,cy,r] of [[45,60,-.5],[211,60,.5],[40,215,-.3],[216,215,.3]])leaf(cx,cy,40,r)
  }
  else if(p.rita)p.rita(x)   // William 0.227
  else if(p.stripe){x.fillStyle='#d6ff36';x.beginPath();x.moveTo(10,170);x.quadraticCurveTo(140,200,246,60);x.lineTo(246,110);x.quadraticCurveTo(140,240,10,210);x.fill()}
  else{
   const n=p.lines.length,size=p.part===3?70:p.side?60:Math.min(64,210/n)
   x.textAlign='center';x.textBaseline='middle';x.lineJoin='round'
   p.lines.forEach((t,i)=>{
    const y=c.height/2+(i-(n-1)/2)*size*1.08
    x.font='900 '+size+'px Arial Black,Arial,sans-serif'
    let w=x.measureText(t).width;if(w>240){x.font='900 '+Math.floor(size*240/w)+'px Arial Black,Arial,sans-serif'}
    x.lineWidth=size*.16;x.strokeStyle='#14181d';x.strokeText(t,128,y)
    // hjärtat blir rött, resten vitt
    if(t.includes('♥')){const parts=t.split('♥'),ww=x.measureText(t).width;let cx=128-ww/2;x.textAlign='left'
     for(const [j,s] of [parts[0],'♥',parts[1]].entries()){x.fillStyle=j===1?'#ff3355':'#ffffff';x.fillText(s,cx,y);cx+=x.measureText(s).width}
     x.textAlign='center'}
    else{x.fillStyle='#ffffff';x.fillText(t,128,y)}
   })
  }
  const tex=new T.CanvasTexture(c);tex.anisotropy=4
  const m=new T.MeshLambertMaterial({map:tex,transparent:true,alphaTest:.1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
  printMats.set(id,m);return m
 }
 const plane=new T.PlaneGeometry(1,1)
 function decal(parent,x,y,z,w,h,ry=0,rz=0){const m=new T.Mesh(plane);m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.set(0,ry,rz);m.visible=false;parent.add(m);return m}
 function printOn(body,st){
  const str=typeof st?.[4]==='string'?st[4]:'',cap=!!st?.[3]
  if(body.printSig===str+cap)return
  body.printSig=str+cap
  if(!body.decals){
   const L=body.legs,head=body.head
   body.decals=[
    [decal(body.g,0,1.1,.1395,.3,.3),Object.assign(decal(body.g,0,1.14,-.1395,.34,.34,Math.PI),{rygg:true})],
    L.map(([hip,,k])=>decal(hip,0,-.2,.0955,.32,.12,0,k<0?Math.PI/2:-Math.PI/2)).slice(0,1),   // längs ena låret
    L.flatMap(([,knee,k])=>[decal(knee,k*.0815,-.378,.04,.29,.12,k*Math.PI/2)]),
    [decal(head,0,.171,.177,.22,.055)],
   ]
  }
  const ids=str.split('.')
  body.decals.forEach((ms,part)=>{const id=ids[part],p=PRINTS[id]
   for(const m of ms){m.visible=!!p&&p.part===part&&(part!==3||cap)&&(!m.rygg||!!p.rygg);if(m.visible)m.material=printMat(id)}})
 }
 // Swing from the shoulders and hips, with knee recovery after toe-off.
 function pose(body,x,z,y,yaw,phase,stride,run,wave=0){
  let {g,legs,arms,head}=body
  const swing=Math.sin(phase),push=Math.cos(phase),lift=Math.sin(phase*2-.55)
  const lean=.018+run*.135
  g.rotation.set(lean,yaw,-.035*swing*stride,'YXZ')
  g.position.set(x,y+.018+stride*((.026+run*.056)*lift+.014+run*.038),z)
  for(let [hip,knee,k] of legs){
   let drive=k*swing,fold=Math.max(0,k*push)
   hip.rotation.x=stride*((.43+.38*run)*drive-.088-.21*run-.17*run*fold)
   hip.rotation.y=k*.067*stride
   knee.rotation.x=stride*(.125+.18*run+(.56+run*.93)*fold**1.4)
   hip.position.z=-drive*.041*stride
  }
  for(let [arm,k,elbow]of arms){
   let beat=Math.sin(phase-.22)
   arm.rotation.x=-k*stride*(.46+run*.31)*beat+.095+run*.54
   arm.position.z=k*.062*beat*stride
   arm.rotation.z=k*(.092+.048*run+(k>0?wave*1.94:0))
   elbow.rotation.x=-.22-run*1.04-.14*stride*k*beat
   elbow.rotation.z=k>0?wave*(.87+.34*Math.sin(phase*1.48)):0
  }
  head.rotation.x=-lean*.73;head.rotation.y=.064*Math.sin(phase*.4)
  gangM(g,phase,stride,run,body.luft,.018+stride*((.026+run*.056)*lift+.014+run*.038))   // Oskar 0.237: mannekängens egna steg
 }
 // Oskar 0.242: ducka (Z till fots). Anropas efter pose() för den egna gubben och för de andra spelarna (world.js). q = 0 står, 1 duckar,
 // ph och st = steget som i pose(). Knäna böjs, höften åker ned och bakåt och ryggen lutas framåt. Höften läggs på den höjd där
 // den lägsta foten når marken. Ger hur mycket gubben ska flyttas: [ner, framåt, lutning], räknat från marken.
 globalThis.KVduck=(b,q,ph,st)=>{
  const f=b.langd||b.r?.langd||1,S=Math.sin(ph),C=Math.cos(ph),L=.5,mot=(o,x)=>{o.rotation.x+=(x-o.rotation.x)*q}
  let hojd=0
  for(const [hip,knee,k] of b.legs){
   const lyft=st*Math.max(0,k*C),h=1.28-.42*k*S*st+.22*lyft,vad=.22+.12*k*S*st+.55*lyft
   mot(hip,-h-L);mot(knee,h+vad)
   hojd=Math.max(hojd,.42*Math.cos(h)+(vad>0?.445*Math.cos(vad)+.19*Math.sin(vad):.445*Math.cos(vad)-.11*Math.sin(vad)))}
  for(const l of b.arms){const [arm,k,e]=typeof l[1]==='number'?l:[l[0],l[2],l[1]];mot(arm,-.72-.3*k*S*st);mot(e,-.95)}
  mot(Array.isArray(b.head)?b.head[0]:b.head,-L*.8)
  return [(hojd-.874*Math.cos(L))*f,-.2*f-.874*f*Math.sin(L),L]}
 globalThis.KVpose=pose   // Kevin 0.208: soldaterna i konvoj.js
 // Kevin 0.49: tio emotes (X till fots). Ställer om lederna efter pose(); t = sekunder sedan emoten började.
 // Returnerar hur mycket kroppen ska lyftas/sänkas. Fungerar på alla gubbar från person() (egen gubbe och andra spelare).
 const EMOTES=['Vinka','Dansa','Jubla','Klappa','Tumme upp','Peka','Sitta','Armhävningar','Facepalm','Flossa']
 globalThis.KVEMOTES=EMOTES
 function emote(body,id,t,langd=id===18?3:0){
  // Oskar: 20 till 23 = fyra sätt att falla (m2m.js). Den vanliga gubben faller som i 10
  // 24 = faller och kurar ihop sig i fosterställning. langd = när man har rest sig igen (0 = ligger kvar)
  if(id===24){const M=globalThis.KVMANNE,f=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)},w=f(.7,1.4)*(langd?1-f(langd-1.6,langd-1):1)
   if(M?.fall(body.g,1,t,langd)){M.foster(body.g,w,body.sparkad);body.g.rotation.x=body.g.rotation.z=0;return 0}
   // den vanliga gubben: faller åt sidan och rullar ihop sig. Höften hamnar .8 m bakom fötterna (sparkPlats i brak.js)
   const r=body.g.rotation,s=f(0,.55)*(langd?1-f(langd-1,langd):1),c=f(.4,1.1)*(langd?1-f(langd-1.5,langd-.8):1),sk=(performance.now()-(body.sparkad||-1e9))/1000,st=sk<.6?Math.exp(-sk*8)*Math.sin(Math.min(1,sk/.05)*Math.PI/2):0,till=(e,x)=>e.rotation.x+=(x*(1+.08*st)-e.rotation.x)*c
   r.x*=1-s;r.z+=(Math.PI/2-r.z)*s;r.y-=Math.PI/2*s
   for(const [h,k,q] of body.legs){till(h,q>0?-2:-2.15);till(k,2.3);h.rotation.z*=1-c}for(const [a,k,e] of body.arms){till(a,k>0?-1.7:-1.9);till(e,-2.1);a.rotation.z+=(-k*.12-a.rotation.z)*c}till(body.head,.55);return .22*s*(body.g.scale.x||1)+.03*st*c}
  if(id>=20){if(globalThis.KVMANNE?.fall(body.g,id-20,t,langd)){body.g.rotation.x=body.g.rotation.z=0;return 0}id=10}
  const {g,legs,arms,head}=body,S=Math.sin,PI=Math.PI
  let dy=0,tiltX=0,tiltZ=0,turn=0
  const A={},L={}
  for(const [arm,k,elbow] of arms)A[k]={arm,elbow,x:.09,z:k*.09,ex:-.22,ez:0}
  for(const [hip,knee,k] of legs)L[k]={hip,knee,x:0,kx:0,hz:0}
  const R=A[-1],Lf=A[1]   // höger och vänster arm
  let hx=0,hy=0,hz=0
  switch(id){
   // Oskar 0.248: slagen bakifrån. Man slungas framåt, tar emot sig på knäna och landar på mage. langd = hur många sekunder man
   // ligger. De sista reser man sig samma väg: händerna i marken, upp på knä och sedan upp på benen.
   case 18:{
    const f=(a,b)=>{const q=Math.min(1,Math.max(0,(t-a)/(b-a)));return q*q*(3-2*q)},upp=langd?f(langd-1.15,langd-.05):0,ner=1-upp
    const kna=upp?Math.min(1,2.4*ner)*(1-.9*Math.max(0,(ner-.55)/.45)):f(.05,.34)*(1-.9*f(.42,.8)),fall=upp?Math.max(0,(ner-.3)/.7)**1.3:.22*f(0,.28)+.78*f(.3,.8)**1.5
    const small=t<.3?S(t/.3*PI):0,studs=t>.78&&t<1.05?S((t-.78)/.27*PI):0,ta=upp?Math.min(1,ner*1.6):f(.2,.55),ligg=upp?Math.max(0,(ner-.6)/.4):f(.5,.74)
    tiltX=PI/2*fall-.05*studs
    const bak=1.5*kna+.12*ligg,c=Math.cos(tiltX),s=S(tiltX)
    dy=.165*s*s+.035*studs+.12*Math.min(1,kna*2.2)*(1-fall*.5)-Math.max(0,Math.min(.45*c,c*.45*(1-Math.cos(bak))+.45*S(bak)*s))   // knäna eller fötterna mot marken
    hx=-.6*small-.5*ta*(1-ligg)-.12*ligg;hy=.95*ligg
    for(const k of [-1,1]){
     L[k].x=-.1*kna*(1-ligg);L[k].kx=bak+(k>0?.14:0)*ligg;L[k].hz=k*.1*ligg
     A[k].x=.09+.75*small-ta*(1.35+1.5*ligg);A[k].z=k*(.09+.45*small+.2*ta+.2*ligg);A[k].ex=-.22-.45*ta*(1-ligg)+.05*ligg;A[k].ez=-k*.5*ligg
    }
    break
   }
   // Oskar: knuffad bakåt: överkroppen tippar bakåt, armarna flaxar och fötterna trampar bakåt för att hinna ikapp (brak.js)
   case 19:{
    const u=Math.min(1,t/.95),v=S(PI*Math.min(1,u*1.25)**.6)*(u<.8?1:(1-u)/.2),s=S(t*15)
    tiltX=-.52*v;tiltZ=.1*S(t*9)*v;dy=-.05*v;hx=.35*v
    for(const k of [-1,1]){L[k].x=(.3+k*.55*s)*v;L[k].kx=(.35+.45*Math.max(0,-k*s))*v;A[k].x=.09-(1.15+.75*S(t*14+k*1.6))*v;A[k].z=k*(.09+(.95+.3*S(t*12))*v);A[k].ex=-.22-.3*v}
    break
   }
   // Gilliniels 0.52: Knäna viker sig först, sedan faller kroppen bakåt.
   case 10:{
    const u=Math.min(1,t/1.05,langd?Math.max(0,(langd-t)/1.1):1),fall=u*u*(3-2*u),bend=S(PI*Math.sqrt(u))
    tiltX=-PI/2*fall;dy=.18*fall
    hx=.28*bend;hy=.3*fall
    for(const k of [-1,1]){
     L[k].x=-.73*bend-.14*fall;L[k].kx=1.38*bend+.24*fall
     A[k].z=k*(.12+.55*bend+.22*fall);A[k].ex=-.48*bend-.12
    }
    break
   }
   case 0: R.z=-2.55;R.x=-.2;R.ex=-.15;R.ez=-.55-.45*S(t*9);hz=.08;break   // vinka
   case 1:{const b=S(t*5.5);tiltZ=.13*b;turn=.18*S(t*2.75);dy=-.05*Math.abs(b)   // dansa
    Lf.x=-1.1-.5*b;R.x=-1.1+.5*b;Lf.ex=R.ex=-1.3;Lf.z=.35;R.z=-.35
    L[1].x=-.25*Math.max(0,b);L[1].kx=.5*Math.max(0,b);L[-1].x=-.25*Math.max(0,-b);L[-1].kx=.5*Math.max(0,-b);hx=-.1;hz=-.15*b;break}
   case 2:{const j=Math.max(0,S(t*6.5));dy=.28*j;for(const k of [-1,1]){A[k].z=k*(2.7+.15*S(t*13));A[k].ex=-.1}   // jubla
    for(const k of [-1,1]){L[k].x=-.35*(1-j);L[k].kx=.7*(1-j)}hx=-.25;break}
   case 3:{const c=.5+.5*S(t*15);for(const k of [-1,1]){A[k].x=-1.25;A[k].z=-k*(.18+.22*c);A[k].ex=-.55}hx=.05;break}   // klappa
   case 4: R.x=-1.3;R.z=-.25;R.ex=-1.1;hy=.15;break   // tumme upp
   case 5: R.x=-1.55;R.z=.12;R.ex=0;hy=-.25;hx=-.05;break   // peka
   case 6: dy=-.43;for(const k of [-1,1]){L[k].x=-1.55;L[k].kx=1.5;L[k].hz=k*.12;A[k].x=-.55;A[k].ex=-.6}hx=-.05;break   // sitta
   case 7:{const p=.5+.5*S(t*4.5);tiltX=1.32-.1*p;dy=.04+.1*p   // armhävningar
    for(const k of [-1,1]){A[k].x=-1.45+.1*p;A[k].z=k*.32;A[k].ex=-.95*(1-p)}hx=-.9;break}
   case 8: R.x=-2.15;R.z=.45;R.ex=-1.95;hx=.35;hy=.1*S(t*3);break   // facepalm
   // Kevin 0.79: rörelserna i Gym 1337 (finns inte i emote-menyn, game.js startar dem vid maskinerna)
   case 11:{const p=.5+.5*S(t*PI*2/1.6)   // bänkpress: ligger på rygg på bänken och trycker upp stången
    tiltX=-PI/2;dy=.66
    for(const k of [-1,1]){L[k].x=.2;L[k].kx=1.45;L[k].hz=k*.18;A[k].x=-1.57+.05*p;A[k].z=k*(.55-.35*p);A[k].ex=-1.5*(1-p)}
    hx=.35;break}
   case 12:{const c=S(t*PI*2/1.5)   // hantelcurl: armarna böjs om vartannat
    R.ex=-.2-1.9*Math.max(0,c);Lf.ex=-.2-1.9*Math.max(0,-c);R.x=Lf.x=-.15;hx=.12;break}
   case 13:{const c=S(t*PI*2/1.4)   // crosstrainer: står på pedalerna, benen och handtagen går fram och tillbaka
    dy=.18;for(const k of [-1,1]){L[k].x=-.3*k*c-.15;L[k].kx=.35+.3*Math.max(0,k*c);A[k].x=-.85+.28*k*c;A[k].ex=-.75;A[k].z=k*.18}
    tiltX=.08;break}
   case 14:{const c=t*PI*2/.9   // spinning: sitter framåtlutad på sadeln och trampar
    dy=.1;tiltX=.45
    for(const k of [-1,1]){L[k].x=-1.35-.4*S(c+(k>0?0:PI));L[k].kx=1.2+.55*S(c+(k>0?0:PI)+.9);A[k].x=-1.35;A[k].ex=-.35;A[k].z=k*.2}
    hx=-.35;break}
   case 15:{const p=.5+.5*S(t*PI*2/2)   // benpress: sitter bakåtlutad och trycker ifrån med benen
    dy=-.1;tiltX=-.55
    for(const k of [-1,1]){L[k].x=-1.75+.35*p;L[k].kx=1.6*(1-p)+.15;L[k].hz=k*.12;A[k].x=-.35;A[k].z=k*.35;A[k].ex=-.5}
    hx=.3;break}
   case 16:{const p=.5+.5*S(t*PI*2/2.2)   // kabelmaskin (latsdrag): drar handtaget från ovanför huvudet ner mot bröstet
    for(const k of [-1,1]){A[k].x=-2.85+1.1*p;A[k].z=k*(.35+.25*p);A[k].ex=-1.7*p}
    hx=-.2+.1*p;break}
   case 17:{const u=.5+.5*S(t*PI*2/1.3)   // kettlebell: svingar med raka armar och böjer på knäna
    tiltX=.55*(1-u);dy=-.12*(1-u)
    for(const k of [-1,1]){L[k].x=-.55*(1-u);L[k].kx=.85*(1-u);L[k].hz=k*.1;A[k].x=-.15-1.35*u+.4*(1-u);A[k].z=k*.06;A[k].ex=-.05}
    hx=-.2*u;break}
   case 9:{const f=S(t*8);tiltZ=-.1*f;turn=.1*f   // flossa
    for(const k of [-1,1]){A[k].z=.75*f;A[k].x=(k>0?1:-1)*.45*Math.sign(Math.cos(t*8))*-.9;A[k].ex=-.05}hz=.1*f;break}
  }
  for(const k in A){const a=A[k];a.arm.rotation.set(a.x,0,a.z);a.arm.position.z=0;a.elbow.rotation.set(a.ex,0,a.ez)}
  for(const k in L){const l=L[k];l.hip.rotation.set(l.x,0,l.hz);l.hip.position.z=0;l.knee.rotation.x=l.kx}
  head.rotation.set(hx,hy,hz)
  g.rotation.x=tiltX;g.rotation.z=tiltZ;g.rotation.y+=turn
  if(dy<0)dy*=body.langd||1
  emoteM(g,id,t,turn,dy)   // Oskar 0.237: mannekängens dans
  return dy   // Andersson 1.33: långa gubbar sjunker mer när de sätter sig
 }
 // Andersson 0.63: slag med vänster musknapp. side 1 = vänster hand, -1 = höger hand, t = sekunder sedan slaget började.
 // Som ett boxningsslag: båda händerna i garde vid hakan, slagarmen sträcks ut helt i axelhöjd mot mitten,
 // axeln skjuts fram, överkroppen vrids och lutar in i slaget, och näven stannar ute ett ögonblick. Ställer om armarna efter pose().
 const PUNCH=.42
 // Oskar 0.248: sparken, side 2 = vänster ben och -2 = höger. Knät lyfts böjt framför kroppen, underbenet slungas fram,
 // stannar ute ett ögonblick och viks in igen innan foten sätts ned. Kroppen lutar bakåt, det andra benet fjädrar och armarna håller balansen. Träffen är efter SPARKT s (game.js).
 const SPARK=.7
 function spark(body,side,t){
  if(!(t>=0&&t<SPARK))return
  const {g,arms,legs,head}=body,f=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)},ben=side>0?1:-1
  const upp=f(0,.14)*(1-f(.48,SPARK)),ut=f(.15,.24)*(1-f(.32,.46)),med=f(0,.07)*(1-f(.54,SPARK))   // upp = knät är lyft, ut = underbenet är sträckt
  g.rotation.x-=.07*upp+.15*ut;g.rotation.y-=ben*(.05*upp+.16*ut)
  head.rotation.x=.05*upp+.11*ut
  for(const [hip,knee,k] of legs){const s=k===ben
   hip.rotation.x+=((s?-1.3*upp-.14*ut:.05*upp+.1*ut)-hip.rotation.x)*med;hip.rotation.y*=1-med;knee.rotation.x+=((s?upp*(1.95-1.87*ut):.24)-knee.rotation.x)*med}
  for(const [arm,k,elbow] of arms){const s=k===ben   // armen på samma sida åker bak, den andra fram
   arm.rotation.x+=((s?.55:-.7)*ut-arm.rotation.x)*med;arm.rotation.z+=(k*(.2+.4*ut)-arm.rotation.z)*med;elbow.rotation.x+=(-.75-elbow.rotation.x)*med}
 }
 function punch(body,side,t){
  if(Math.abs(side)===2)return spark(body,side,t)
  if(!(t>=0&&t<PUNCH))return
  globalThis.KVMANNE?.slag(body.g)
  const {g,arms,head}=body
  const up=Math.min(1,t/.05,(PUNCH-t)/.12)
  const out=t<.09?Math.sin(t/.09*Math.PI/2):t<.15?1:Math.max(0,1-(t-.15)/.17)
  for(const [arm,k,elbow] of arms){
   const e=k===side?out:0,x=-1.05-.78*e,z=-k*(.3-.62*e),ex=-.02-1.85*(1-e)   // Oskar 0.282: näven går in mot mitten och upp mot hakan, förut 3 dm vid sidan om
   arm.rotation.x+=(x-arm.rotation.x)*up;arm.rotation.y*=1-up;arm.rotation.z+=(z-arm.rotation.z)*up;arm.position.z+=(.11*e-arm.position.z)*up
   elbow.rotation.x+=(ex-elbow.rotation.x)*up;elbow.rotation.z*=1-up
  }
  g.rotation.y-=side*.5*out*up;g.rotation.x+=.12*out*up;head.rotation.y=side*.3*out*up
 }
 // Andersson 0.63: träffreaktion. Huvudet knycks bakåt och vrids med slaget, överkroppen lutar bakåt och vrids, foten på
 // den träffade sidan tar ett steg bakåt medan det andra knät böjs och tar emot, och händerna åker upp som skydd.
 // side = handen som slog (1 vänster, -1 höger). Ett rakt slag med höger hand träffar den andras vänstra sida,
 // så den sidan trycks bakåt. Ställer om lederna efter pose() men rör inte positionen, så att det blir likadant
 // på andra spelare (world.js). guardUp lyfter händerna till garde vid hakan, u = hur mycket (0 till 1).
 const HURT=.6
 function guardUp(arms,u){
  for(const [arm,k,elbow] of arms){
   arm.rotation.x+=(-1.05-arm.rotation.x)*u;arm.rotation.y*=1-u;arm.rotation.z+=(-k*.3-arm.rotation.z)*u;arm.position.z*=1-u
   elbow.rotation.x+=(-1.87-elbow.rotation.x)*u;elbow.rotation.z*=1-u
  }
 }
 function hurt(body,t,side=-1){
  if(!(t>=0&&t<HURT))return
  // Oskar 0.248: side 2 eller -2 = slaget kom bakifrån. Överkroppen slungas framåt, huvudet blir kvar bakåt ett ögonblick och nickar
  // sedan fram, armarna flaxar ut och ena foten kliver fram och tar emot.
  if(Math.abs(side)===2){
   const {g,legs,arms,head}=body,h=side>0?-1:1,f=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
   const fram=t<.1?Math.sin(t/.1*Math.PI/2):1-f(.16,HURT),steg=f(.02,.16)*(1-f(.36,HURT)),efter=Math.sin(Math.PI*f(.12,.5))
   g.rotation.x+=.36*fram;g.rotation.y-=h*.16*fram
   head.rotation.x=-.6*fram*(1-f(.1,.26))+.3*efter;head.rotation.y=-h*.12*fram;head.rotation.z=0
   for(const [hip,knee,k] of legs){const fot=k===h;hip.rotation.x+=((fot?-.75:.12)-hip.rotation.x)*steg;hip.rotation.y*=1-steg;knee.rotation.x+=((fot?.6:.3)-knee.rotation.x)*steg}
   for(const [arm,k,elbow] of arms){arm.rotation.x+=((.65-1.5*f(.12,.32))-arm.rotation.x)*steg;arm.rotation.z+=(k*.55-arm.rotation.z)*steg;elbow.rotation.x+=(-.5-elbow.rotation.x)*steg}
   return
  }
  const {g,legs,arms,head}=body,h=side>0?-1:1,ease=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
  const snap=t<.07?Math.sin(t/.07*Math.PI/2):(1-(t-.07)/(HURT-.07))**2   // snabbt bakåt, sedan långsamt tillbaka
  const step=ease(0,.16)*(1-ease(.38,HURT)),lift=t<.16?Math.sin(t/.16*Math.PI):0,guard=ease(.03,.13)*(1-ease(.36,HURT))
  g.rotation.x-=.3*snap;g.rotation.y+=h*.32*snap;g.rotation.z+=h*.09*snap
  head.rotation.x=-.55*snap;head.rotation.y=h*.4*snap;head.rotation.z=h*.12*snap
  for(const [hip,knee,k] of legs){
   const back=k===h,hx=back?.5:-.16,kx=back?.22+.6*lift:.4   // foten lyfts medan den flyttas bakåt
   hip.rotation.x+=(hx-hip.rotation.x)*step;hip.rotation.y*=1-step;knee.rotation.x+=(kx-knee.rotation.x)*step
  }
  guardUp(arms,guard)
 }
 // Andersson 0.63: slag mot fotgängarna (game.js frågar hit när slaget inte träffade någon spelare). Varje dator har sina egna
 // fotgängare, men bråket delas online (se KVbrawlState nedan). Den närmaste man ser, inom 1,6 m och framför, tar emot slaget och backar.
 // Vid första slaget väljer fotgängaren att fly eller slå tillbaka (hälften var, se brawl). Tre slag inom 6 s fäller
 // fotgängaren i 4 s. side = handen man slog med. Svarar 0 (miss), 1 (träff) eller 2 (fälld).
 // Andersson 0.63: föraren man kastat ut ur en trafikbil går också att slå när hen har klivit ur (driver.out, se stroll).
 // William 1.01: en pratbubbla över den man bråkar med. Killar svarar och börjar slåss, tjejer (långt hår) skriker och springer.
 // Slår killen ner en blir han glad, säger något och springer därifrån.
 const CHAT={guy:['Ey, fuck you mannen!','Vad håller du på med?','Du gunga!','Ey, vill du slåss?','Ey, vad håller du på med?','Ska du dö eller?'],
  girl:['Aaah! Låt bli!','Hjälp! Han är dum i huvudet!','Rör mig inte!'],
  won:['Haha, där fick du!','Ligg kvar där, mannen!','Lätt. Hejdå!','Det var det, gunga!']}
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 // William 0.147: flera kan prata samtidigt, var och en med sin egen bubbla ovanför huvudet
 const chats=[]
 function chatNew(){const cv=document.createElement('canvas');cv.width=700;cv.height=72
  const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),depthTest:false,depthWrite:false,transparent:true}));sp.renderOrder=9;sp.raycast=()=>{};sp.scale.set(700/72*.42,.42,1)
  sp.set=t=>{const c=cv.getContext('2d');c.clearRect(0,0,700,72);c.font='bold 30px Arial';const tw=Math.min(692,c.measureText(t).width+34)
   c.fillStyle='#ffffffee';c.beginPath();c.roundRect((700-tw)/2,6,tw,54,14);c.fill();c.fillStyle='#14202a';c.textAlign='center';c.textBaseline='middle';c.fillText(t,350,34,670);sp.material.map.needsUpdate=true}
  scene.add(sp);const q={sp,w:null,until:0};chats.push(q);return q}
 function speak(w,text,ms=2600){
  const now=performance.now(),q=chats.find(q=>q.w===w)||chats.find(q=>q.until<now)||(chats.length<8?chatNew():chats.reduce((a,b)=>a.until<b.until?a:b))
  q.sp.set(text);q.w=w;q.until=now+ms;q.sp.visible=true;chatPlace()
 }
 globalThis.KVspeak=speak
 function chatPlace(){const now=performance.now();for(const q of chats){if(!q.sp.visible)continue;if(now>q.until||!q.w.g.visible){q.sp.visible=false;q.w=null;continue}
  q.w.g.getWorldPosition(q.sp.position);q.sp.position.y+=q.w.prat??2.3}}
 const isGirl=w=>w.kvinna??(w.index??0)%3===1
 // Oskar 0.230: en smäll (rpg.js) kastar iväg de som går och cyklar i närheten. Alla räknar ut det själva
 globalThis.KVspranger=(x,z,y,r)=>{
  const kast=(q,f)=>{const dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz,q.y+1-y)||1;if(d>r)return;const v=5+11*(1-d/r);f({vx:dx/d*v,vz:dz/d*v,a:Math.atan2(dz,dx),x,z,at:performance.now()},q)}
  for(const w of walkers)if(w.g.visible&&!w.rag&&!w.fange&&!(w.goneUntil>performance.now()))kast(w.g.position,(F,q)=>{w.mode=null;w.pu=null;w.kvx=w.kvz=0;throwBody(w,F,q.x,q.z)})
  for(const c of cyclists)if(c.body?.g.visible&&!c.body.rag&&!c.stulen)kast(c.body.g.position,F=>{c.fran=F})
 }
 // William 0.240: vapnen (vapen.js). slag: w fotgängare, c cyklist, p de andra (kidsen, Olle). Den som träffar säger till alla, så att samma
 // person dör hos alla. Den som dör ligger kvar i DODLIGGER sekunder och kommer tillbaka på sin väg efter DODBORTA.
 const DODLIGGER=25,DODBORTA=60
 const folkAlla=f=>{const nu=performance.now()
  walkers.forEach((w,i)=>{if(w.g.visible&&!w.dod&&!w.fange&&!(w.goneUntil>nu))f('w',i,w.rag?w.rag:w.g.position,w.g.position)})
  cyclists.forEach((c,i)=>{if(c.body?.g.visible&&!c.body.rag&&!c.stulen)f('c',i,c.body.g.position,c.body.g.position)})
  for(const [nr,o] of PIN){const b=o.body||o;if(b.g.visible&&!b.rag&&!(o.pin?.gone>nu))f('p',nr,b.g.position,b.g.position)}}
 globalThis.KVskottFolk=(o,d,max,start=0)=>{let b=null;const l=d.x*d.x+d.z*d.z||1e-9
  folkAlla((sort,nr,q,g)=>{const t=((q.x-o.x)*d.x+(q.z-o.z)*d.z)/l;if(t<start||t>max||b&&t>b.t||Math.hypot(o.x+d.x*t-q.x,o.z+d.z*t-q.z)>.36)return;const y=o.y+d.y*t;if(y>g.y-.05&&y<g.y+1.95)b={t,sort,nr,h:y-g.y}});return b}   // Oskar 0.250: h = hur högt på kroppen
 globalThis.KVfolkLiv=(sort,nr)=>{const l=sort==='w'&&walkers[+nr]?.liv;return l&&performance.now()-l[1]<25000?l[0]:100}
 globalThis.KVfolkNara=(x,z,m,f)=>folkAlla((sort,nr,q,g)=>{if(Math.hypot(q.x-x,q.z-z)<m)f(sort,nr,q.x,g.y,q.z)})
 const bakifran=(w,x,z)=>w.angle!=null&&x*Math.sin(w.angle)+z*Math.cos(w.angle)>0   // Oskar 0.248: kommer slaget (riktningen x,z) bakifrån?
 globalThis.KVfolkSkada=(sort,nr,skada,vx,vz,fjarr)=>{const now=performance.now(),F=k=>({vx:vx*k,vz:vz*k,a:Math.atan2(vz,vx),x:0,z:0,at:now})
  if(sort!=='w'){const o=sort==='c'?cyclists[+nr]:PIN.get(nr);if(o)o.fran=F(3.4);return false}
  const w=walkers[+nr];if(!w||w.dod)return false
  if(!(now-w.liv?.[1]<25000))w.liv=[100,now];w.liv[0]-=skada;w.liv[1]=now
  if(w.liv[0]>0){if(!fjarr){w.kvx=vx*2;w.kvz=vz*2;w.hitAt=now;w.hside=bakifran(w,vx,vz)?-2:-1;w.pu=null;w.mode='flee';w.modeAt=now;speak(w,pick(['AJ!','HJÄLP!','Är du inte klok?!','Ring polisen!']),2400)}return false}
  w.dod=now;w.liv=null;w.mode=null;w.pu=null;w.kvx=w.kvz=0;if(w.g.visible&&!w.rag){const g=w.g.position;throwBody(w,{...F(3),x:g.x-vx,z:g.z-vz},g.x,g.z)}else if(!w.rag){w.dod=0;w.goneUntil=now+(DODLIGGER+DODBORTA)*1000}
  return true}
 globalThis.KVskram=(x,z,m)=>{const now=performance.now();let n=0;for(const w of walkers)if(w.g.visible&&!w.dod&&!w.rag&&!w.fange&&w.mode!=='flee'&&Math.hypot(w.g.position.x-x,w.g.position.z-z)<m){w.mode='flee';w.modeAt=now;w.pu=null;if(n++<1)speak(w,pick(['Han har vapen!','SPRING!','Hjälp!','Ta skydd!']),2400)}}
 globalThis.KVpunchWalker=(x,z,a,y,side=-1,prov=false,nar=prov?1.6:1.1)=>{   // prov: bara om någon kan träffas
  let best=null;const now=performance.now()
  for(const w of [...walkers,driver]){
   if(!w.g.visible||w.rwas||w.fange||w.rag||w===driver&&!driver.out||w.downAt&&now-w.downAt<4000)continue
   const q=w.g.position,dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz)
   if(d>nar||Math.abs(q.y-y)>1.2||d>.3&&(dx*Math.cos(a)+dz*Math.sin(a))/d<.5)continue
   if(!best||d<best.d)best={w,d,dx,dz}
  }
  if(!best)return 0
  if(prov)return 1
  const {w,d,dx,dz}=best,nx=d>.05?dx/d:Math.cos(a),nz=d>.05?dz/d:Math.sin(a)
  w.kvx=nx*3.2;w.kvz=nz*3.2;w.hitAt=now;w.hside=side;w.pu=null;w.puAt=now;w.fightUntil=now+10000   // ett slag avbryter deras eget
  // Oskar 0.248: ett slag bakifrån fäller direkt. Man faller framåt utan att vända sig om, och springer iväg när man har rest sig
  if(bakifran(w,nx,nz)){w.hside=side>0?2:-2;w.hits=[];w.downAt=now;w.mode=null;w.kvx*=.6;w.kvz*=.6;speak(w,pick(['AJ!','Aj, min rygg!','Vem var det där?!']),2400);return 2}
  if(w.mode!=='flee'&&w.mode!=='fight'){w.mode=isGirl(w)?'flee':'fight';w.modeAt=now;speak(w,pick(isGirl(w)?CHAT.girl:CHAT.guy))}
  else if(w.mode==='flee')w.modeAt=now   // man hann ifatt: flyr igen från början
  w.hits=(w.hits||[]).filter(t=>now-t<6000);w.hits.push(now)
  if(w.hits.length>=3){w.hits=[];w.downAt=now;w.mode=null;w.kvx*=.5;w.kvz*=.5;return 2}
  return 1
 }
 // Andersson 0.63: vad en slagen fotgängare gör när träffreaktionen är över. x,z är platsen på vägen och w.ox,w.oz hur långt ifrån den de är.
 // 'flee': springer bort från en (4,6 m/s) i upp till 6 s eller tills man är 18 m bort.
 // 'fight': går fram till en och slår med växlande händer högst var 1,2 s, tills man är 12 m bort, sitter i bilen, ligger ner
 // eller 10 s har gått utan träffar. Ett slag som träffar (inom 1,6 m och framför) tar man emot som från en spelare (game.js).
 // 'back': går tillbaka till sin väg. Runt hus och vatten styr steer (KVnpcBlocked i game.js). Svarar {face,stride,run} eller null.
 function steer(x,z,a){
  const B=globalThis.KVnpcBlocked;if(!B)return a
  for(const o of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,2.6,-2.6])if(!B(x+Math.sin(a+o)*.7,z+Math.cos(a+o)*.7))return a+o
  return a
 }
 function brawl(w,P,x,z,now,dt){
  const px=x+(w.ox||0),pz=z+(w.oz||0),dx=P.x-px,dz=P.z-pz,pd=Math.hypot(dx,dz),toP=Math.atan2(dx,dz)
  let dir=0,v=0,rate=4.68,run=0,face=null
  if(w.mode==='flee'){
   if(pd>18||now-w.modeAt>6000){w.mode='back';w.modeAt=now}
   else{dir=steer(px,pz,toP+Math.PI);v=4.6;rate=2.6;run=1}
  }else if(w.mode==='fight'){
   if(!(P.park&&!P.foot&&!(P.knock>0)&&pd<12&&Math.abs(P.level||0)<1.5&&now<w.fightUntil)){w.mode='back';w.modeAt=now;w.pu=null}
   else{
    face=toP
    if(pd>.8){dir=steer(px,pz,toP);v=Math.min(2.8,(pd-.75)/Math.max(dt,1e-3));rate=3.6;run=.45}   // stannar så nära att näven når fram (Oskar 0.282)
    if(!w.pu&&pd<.95&&now-(w.puAt||0)>1200){w.hand=w.hand===-1?1:-1;w.pu={side:w.hand,t0:now,done:false};w.puAt=now}
    if(w.pu){
     const tt=(now-w.pu.t0)/1000
     if(!w.pu.done&&tt>=.1){
      w.pu.done=true
      const fx=Math.sin(w.angle??toP),fz=Math.cos(w.angle??toP)
      if(pd<=1.1&&(pd<.3||(dx*fx+dz*fz)/pd>=.5)&&globalThis.KVgotHit){globalThis.KVgotHit(w.who||'En fotgängare',px,pz,w.pu.side);w.fightUntil=now+10000
       if(P.knock>0){w.mode='flee';w.modeAt=now;w.pu=null;speak(w,pick(CHAT.won),3000)}}   // William 1.01: han vann, blir glad och springer
     }
     if(tt>PUNCH)w.pu=null
    }
   }
  }
  if(w.mode==='back'){
   const r=Math.hypot(w.ox||0,w.oz||0)
   if(r<.05||now-w.modeAt>25000){w.ox=w.oz=0;w.mode=null;return null}
   dir=steer(px,pz,Math.atan2(-(w.ox||0),-(w.oz||0)));v=Math.min(1.3,r/Math.max(dt,1e-3))
  }
  if(v>0){const s=v*dt;w.ox=(w.ox||0)+Math.sin(dir)*s;w.oz=(w.oz||0)+Math.cos(dir)*s;w.ph=(w.ph||0)+s*rate}
  return {face:face??(v>0?dir:w.angle??toP),stride:v>0?1:0,run}
 }
 // Andersson 0.63: en slagen gubbe (fotgängare eller utkastad förare) före pose(): knuffen, läget (brawl) och var hen står.
 // x,z är platsen på hens väg. Svarar {x,z,act,hit,down,busy}: hit = tar emot slaget, down = ligger ner,
 // busy = står still på sin väg (slåss, flyr, går tillbaka eller ligger). Den som fällts flyr alltid när hen reser sig.
 function struck(w,P,x,z,now,dt){
  const hit=w.hitAt&&now-w.hitAt<HURT*1000,down=w.downAt&&now-w.downAt<4000
  if(w.downAt&&!down){w.downAt=0;w.mode='flee';w.modeAt=now}   // uppe igen: springer iväg
  if(w.kvx||w.kvz){w.ox=(w.ox||0)+w.kvx*dt;w.oz=(w.oz||0)+w.kvz*dt;const f=Math.exp(-dt*7);w.kvx*=f;w.kvz*=f;if(Math.hypot(w.kvx,w.kvz)<.05)w.kvx=w.kvz=0}
  if(!w.mode&&(w.ox||w.oz)&&!hit&&!down){w.mode='back';w.modeAt=now}
  const act=w.mode&&!hit&&!down?brawl(w,P,x,z,now,dt):null
  const s=w.svar||(w.svar={x:0,z:0,act:null,hit:false,down:false,busy:false})   // samma objekt varje bildruta
  s.x=x+(w.ox||0);s.z=z+(w.oz||0);s.act=act;s.hit=hit;s.down=down;s.busy=!!(hit||down||w.mode)
  return s
 }
 // efter pose(): ligger ner, garde när hen slåss, träffreaktionen eller hens eget slag
 function struckPose(w,s,now,dt){
  w.gu=s.gu??(w.gu||0)+((w.mode==='fight'&&!s.down?1:0)-(w.gu||0))*(1-Math.exp(-dt*8))
  if(s.down){w.gu=0;w.g.position.y+=emote(w,Math.abs(w.hside)===2?18:10,(now-w.downAt)/1000,4);return}
  if(w.gu>.01)guardUp(w.arms,w.gu)
  if(s.hit)hurt(w,(now-w.hitAt)/1000,w.hside)
  else if(w.pu)punch(w,w.pu.side,(now-w.pu.t0)/1000)
 }
 // Andersson 0.63: delade bråk online. KVbrawlState (till world.js) säger vilka fotgängare man själv slåss med just nu, med deras
 // plats på vägen (t) och hur långt ifrån den de är (ox,oz). Vägarna är samma på alla datorer, så då står de på samma
 // ställe hos alla. Den utkastade föraren skickas med sin plats (dr). KVbrawlRemote (från world.js) tar emot de andras,
 // med tiderna i den här datorns performance.now. Den som slåss med en fotgängare styr hen, och för de andra går hen inte att slå.
 // Fotgängare: [nummer,t,ox,oz,riktning,steg,spring,träffad,sida,slag,hand,nere,garde]. Förare: samma utan nummer och t,
 // med x,y,z först. När bråket är slut fortsätter fotgängaren härifrån, från samma ställe (w.rwas).
 let brawlOut={nb:[],dr:null},brawlIn=new Map(),driversIn=[],brawlInAt=-1e9
 const remoteDrivers=new Map()
 globalThis.KVbrawlState=()=>brawlOut.nb.length||brawlOut.dr?brawlOut:null
 globalThis.KVbrawlRemote=(nb,dr)=>{brawlIn=new Map(nb.map(b=>[b[0],b]));driversIn=dr;brawlInAt=performance.now()}
 const stepRate=run=>run>.9?2.6:run>.2?3.6:4.68
 // en fotgängare som någon annan slåss med: läget och rörelserna därifrån (r) i stället för struck. Mjukt mot det senaste läget.
 function remoteStruck(w,r,x,z,now,dt){
  const [,,ox,oz,yaw,stride,run,hit,hs,pu,ps,dn,gu]=r,k=1-Math.exp(-dt*14),jump=Math.hypot(ox-(w.ox||0),oz-(w.oz||0))>3
  const nx=jump?ox:(w.ox||0)+(ox-(w.ox||0))*k,nz=jump?oz:(w.oz||0)+(oz-(w.oz||0))*k
  w.ph=(w.ph||0)+Math.hypot(nx-(w.ox||0),nz-(w.oz||0))*stepRate(run)
  w.ox=nx;w.oz=nz;w.hitAt=hit;w.hside=hs;w.downAt=dn;w.pu=pu?{side:ps,t0:pu,done:true}:null
  return {x:x+nx,z:z+nz,act:{face:yaw,stride,run},hit:!!hit&&now-hit<HURT*1000,down:!!dn&&now-dn<4000,busy:true,gu}
 }
 // William 0.99: frisyrer från Azitas Salong. st[5] = "frisyr.färg", till exempel "3.2" (samma listor som HAIRS i game.js)
 const HAIRCOL=['#553320','#1f1b1a','#d8b45a','#b5461f','#9a9a98','#2f6fd0','#e46aa5','#a57d45','#d2661f','#86623f']   // 7–9 (William 0.227): mörkblond, röd och ljusbrun, bara för grabbar.js
 const cone=new T.CylinderGeometry(0,.5,1,7),rod=new T.CylinderGeometry(.5,.38,1,6)
 function hairOn(r,code,cap){
  code=typeof code==='string'&&/^\d{1,2}\.\d(\.\d)?$/.test(code)?code:'0.0';if(r.hairCode===code+!!cap)return
  if(!r.hairBase){r.hairBase=r.head.children.find(m=>m.isMesh&&Math.abs(m.scale.x-.334)<.001&&Math.abs(m.scale.y-.194)<.001);if(!r.hairBase)return;r.hairBase.material=r.hairBase.material.clone();r.hairExtra=[]}
  r.hairCode=code+!!cap
  for(const m of r.hairExtra)m.removeFromParent();r.hairExtra=[]
  const [s,c,gl=0]=code.split('.').map(Number),B=r.hairBase
  B.material.color.set(HAIRCOL[c]||HAIRCOL[0]);B.scale.set(.334,.194,.337);B.position.set(0,.112,-.032)
  // Andersson 1.33: frisyrerna byggs av flera former. add = boll, box = låda, spets = kon, lock = smal cylinder. Med keps hoppas det som sticker upp över.
  const put0=(geo,x,y,z,w,h,d,rx=0,ry=0,rz=0,col)=>{if(cap&&y+h*.3>.14)return
   const m=piece(r.head,x,y,z,w,h,d,col??0x553320,geo===ball);if(geo)m.geometry=geo;if(col==null)m.material=B.material;m.rotation.set(rx,ry,rz);r.hairExtra.push(m)}
  const add=(...a)=>put0(ball,...a),box=(...a)=>put0(cube,...a),spets=(...a)=>put0(cone,...a),lock=(...a)=>put0(rod,...a)
  const bas=(w,h,d,y,z)=>{if(!cap){B.scale.set(w,h,d);B.position.set(0,y,z)}}
  const nacke=(h=.28)=>add(0,.03,-.072,.316,h,.23)   // håret runt bakhuvudet
  const polis=(h=.09)=>{for(const k of [-1,1])box(k*.147,.035,.04,.022,h,.045)}   // polisonger
  const snagg=()=>{bas(.309,.2,.316,.088,-.03);add(0,.035,-.05,.311,.27,.238)}   // kort stubb över hela huvudet
  const band=(x,y,z,w)=>put0(rod,x,y,z,w,.035,w,1.2,0,0,0xd6ff36)   // hårsnodd
  if(s===0){nacke();polis();for(const [x,h] of [[-.085,.075],[-.01,.095],[.075,.08]])add(x,.165,.095,.13,h,.12,-.3,0,x)}   // kort
  if(s===1)snagg()   // rakad
  if(s===2){nacke(.32);box(0,-.06,-.155,.3,.26,.075,.05);box(0,-.22,-.185,.29,.18,.055,.08)   // lång: längs ryggen, slingor vid ansiktet
   for(const k of [-1,1]){box(k*.155,-.03,-.03,.04,.3,.15,0,0,k*.08);add(k*.105,-.31,-.19,.1,.1,.06);lock(k*.158,-.12,.045,.045,.26,.045,0,0,k*.06);add(k*.08,.145,.075,.17,.1,.16,0,0,-k*.45)}add(0,-.32,-.19,.12,.12,.06)}
  if(s===3){snagg();for(let i=0;i<7;i++){const a=-.62+i*.36,h=.19-.012*Math.abs(i-2)*2,q=.165+h*.4;spets(0,q*Math.cos(a),-q*Math.sin(a)-.005,.075,h,.1,-a)}}   // tuppkam: spikar från pannan till nacken
  if(s===4){bas(.43,.36,.41,.13,-.045)   // afro: stor boll med bulligt ytterskal
   for(let i=0;i<26;i++){const y=1-i/25*1.45,q=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,x=q*Math.cos(a),z=q*Math.sin(a);if(z>.45&&y<.35)continue;add(x*.19,.13+y*.165,-.045+z*.18,.135,.13,.135)}}
  if(s===5){bas(.322,.21,.335,.1,-.03);nacke(.26);add(0,.1,-.2,.1,.1,.08);band(0,.1,-.235,.075)   // hästsvans
   for(const [y,z,w,h] of [[.09,-.275,.1,.1],[.01,-.3,.12,.17],[-.1,-.295,.105,.18],[-.21,-.28,.075,.16]])add(0,y,z,w,h,w*.85)}
  if(s===6){nacke(.31);for(let i=-2;i<=2;i++)box(i*.056,.088+Math.abs(i)*.004,.153-Math.abs(i)*.012,.058,.1+(i&1)*.014,.03,-.12,i*.16,i*.05)   // lugg
   for(const k of [-1,1])box(k*.152,.01,-.005,.028,.2,.11);add(0,.16,.05,.28,.09,.22)}
  if(s===7){nacke(.3);for(let i=0;i<34;i++){const y=1-i/33*1.25,q=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,x=q*Math.cos(a),z=q*Math.sin(a);if(z>.35&&y<.42)continue;const g=.074+(i%3)*.012;add(x*.162,.045+y*.155,-.025+z*.162,g,g,g)}}   // lockigt
  if(s===8){nacke(.34);box(0,.09,.146,.24,.085,.035,-.12);box(0,-.05,-.135,.3,.25,.1)   // page: rak lugg och raka sidor till hakan
   for(const k of [-1,1]){box(k*.16,-.03,-.02,.045,.27,.21,0,0,k*.05);box(k*.168,-.155,-.015,.05,.045,.215,0,0,k*.12)}}
  if(s===9){bas(.318,.2,.33,.1,-.028);nacke(.24);polis(.07);band(0,.205,-.12,.085);add(0,.255,-.145,.14,.13,.14);add(.03,.275,-.12,.07,.07,.07)}   // knut
  if(s===10){nacke(.3);for(const k of [-1,1]){add(k*.075,.12,-.01,.175,.17,.3)   // flätor
    for(let i=0;i<7;i++){const t=i/6;add(k*(.158+.012*(i%2?1:-1)),-.03-.3*t,Math.min(.17,-.04+.62*t),.072-.012*t,.085,.066,0,0,k*(i%2?.5:-.5))}
    put0(rod,k*.158,-.36,.17,.045,.03,.045,0,0,0,0xd6ff36);add(k*.158,-.395,.17,.05,.07,.045)}}
  if(s===11){nacke(.3);for(const k of [-1,1]){add(k*.082,.145,.062,.18,.12,.2,0,0,-k*.42);box(k*.15,.05,.075,.03,.15,.075,0,0,k*.16);box(k*.156,-.02,-.02,.03,.2,.13,0,0,k*.05);add(k*.155,-.04,.07,.045,.08,.06)}}   // mittbena
  if(s===12){polis(.12);add(0,.175,.07,.25,.1,.16,-.2);add(0,.03,-.09,.31,.3,.2)   // hockeyfrilla: kort fram, långt bak
   box(0,-.1,-.17,.25,.2,.06,.1);for(const x of [-.095,-.03,.035,.1])spets(x,-.23,-.19,.08,.16,.05,Math.PI+.12,0,x*1.2)}
  if(s===13){snagg();add(0,.165,.085,.25,.12,.14,-.35);add(0,.195,-.01,.26,.12,.2);add(0,.165,-.105,.245,.13,.16,.5)   // bakåtslick med snaggade sidor
   for(const x of [-.07,0,.07])lock(x,.236,-.015,.022,.13,.022,Math.PI/2)}
  if(s===14){nacke(.28);for(let i=0;i<19;i++){const a=.95+i/18*(2*Math.PI-1.9),x=Math.sin(a),z=Math.cos(a),h=.27+.05*(i%3);lock(x*.168,.05-h*.42,-.025+z*.165-.02,.042,h,.042,-z*.12,0,x*.14)}   // dreads
   for(let i=0;i<7;i++)lock(-.12+i*.04,.18-Math.abs(i-3)*.012,-.02,.042,.25,.042,Math.PI/2-.1)}
  if(s===15){nacke(.32);add(0,.15,.03,.3,.12,.27);for(let j=0;j<5;j++)for(let i=0;i<9;i++){const a=1.15+(i+(j&1)*.5)/8.5*(2*Math.PI-2.3),g=.1+((i+j)%3)*.014   // lockar: långt och lockigt
    add(Math.sin(a)*(.15+j*.008),.07-j*.085,-.03+Math.cos(a)*(.15+j*.006),g,g*1.05,g)}}
  if(s===16){bas(.32,.2,.334,.1,-.03);nacke(.25);polis(.07);for(const k of [-1,1]){put0(rod,k*.105,.19,-.05,.08,.03,.08,0,0,-k*.5,0xd6ff36);add(k*.128,.235,-.055,.135,.13,.135);add(k*.15,.26,-.03,.065,.065,.065)}}   // två knutar
  if(s===17){nacke(.31);add(-.06,.15,.065,.23,.11,.19,0,0,.3);add(.1,.12,.07,.13,.12,.17,0,0,-.5);box(-.15,.03,.03,.03,.17,.09)   // sidfläta över ena axeln
   for(let i=0;i<8;i++){const t=i/7;add(.15+.014*(i%2?1:-1),-.04-.33*t,Math.min(.19,-.03+.6*t),.09-.02*t,.088,.08,0,0,i%2?.5:-.5)}
   put0(rod,.15,-.41,.19,.05,.03,.05,0,0,0,0xd6ff36);add(.15,-.45,.19,.06,.08,.05)}
  if(s===18){nacke(.32);box(0,-.08,-.155,.3,.3,.075,.05);box(0,-.27,-.185,.28,.2,.05,.06);add(0,.15,.04,.3,.1,.24)   // lång med lugg
   for(let i=-2;i<=2;i++)box(i*.055,.092,.152-Math.abs(i)*.012,.057,.09,.03,-.12,i*.16,0)
   for(const k of [-1,1]){box(k*.157,-.07,0,.035,.36,.13,0,0,k*.05);add(k*.085,-.37,-.19,.15,.08,.055)}}
  if(s===19){snagg();box(0,.175,-.015,.25,.12,.25);box(0,.225,-.015,.27,.045,.27)}   // flattop
  if(s===20){B.scale.set(.01,.01,.01);B.position.set(0,0,0);add(0,-.01,-.062,.322,.17,.235)}   // flint: bara en krans runt bakhuvudet
  if(s===21){snagg();add(.015,.185,.03,.27,.12,.27,-.1,0,-.2);add(.125,.13,.075,.09,.15,.17,0,0,.25);add(-.06,.175,.1,.15,.09,.12,-.3,0,.2)}   // undercut: långt uppe, snaggat på sidorna
  if(s===22)B.scale.set(.01,.01,.01)   // William 0.227: helt flint
  // William 1.04: glasögon (1 solglasögon, 2 hippie, 3 googly eyes)
  const put=(x,y,z,w,h,d,col,round)=>{const m=piece(r.head,x,y,z,w,h,d,col,round);r.hairExtra.push(m)}
  if(gl===1){for(const k of [-1,1])put(k*.072,.012,.168,.12,.075,.02,0x101214);put(0,.025,.168,.05,.02,.02,0x101214);for(const k of [-1,1])put(k*.152,.02,.09,.012,.02,.16,0x101214)}
  if(gl===2){for(const k of [-1,1])put(k*.075,.012,.168,.11,.11,.02,k<0?0xff7ad0:0xffb02e,true);put(0,.03,.168,.05,.015,.015,0xd8b45a)}
  // William 0.227: 4 och 5 = solglasögon uppskjutna på huvudet (svarta, blå), 6 = runda mörka, 7 = svarta sportglasögon som går runt
  if(gl===4||gl===5){const f=gl===4?0x101214:0x2a62c8,y=s===22?.165:.235;for(const k of [-1,1]){put(k*.07,y,.085,.115,.03,.075,f);put(k*.152,y-.045,.0,.012,.02,.15,0x101214)}put(0,y,.1,.05,.018,.02,0x101214)}
  if(gl===6){for(const k of [-1,1]){put(k*.072,.012,.165,.125,.125,.022,0x101214,true);put(k*.152,.02,.09,.01,.014,.16,0x3a2f28)}put(0,.028,.168,.045,.013,.015,0x3a2f28)}
  if(gl===7){put(0,.018,.166,.29,.068,.03,0x0c0d10);put(0,.018,.183,.2,.05,.012,0x23262e);for(const k of [-1,1])put(k*.152,.022,.085,.018,.055,.17,0x0c0d10)}
  if(gl===3){for(const k of [-1,1]){put(k*.072,.015,.17,.12,.12,.05,0xffffff,true);put(k*.072+.02,-.01,.2,.05,.05,.02,0x111111,true)}}
 }
 // Oskar 1.42: fotgängarna lottar sitt utseende bland valen på Azitas (karaktar.js). Lotten beror bara på gubbens
 // nummer, så att alla i samma rum ser samma person och den ser likadan ut nästa gång man startar.
 // FRISYRER = vanligaste frisyrerna för man och kvinna (HAIRKON i game.js).
 const FRISYRER=[[0,1,13,21,19,3,12,20,11,6,7,4,14,2,9],[2,18,15,8,11,5,17,10,9,16,6,7,4,14,0,1]]
 // Delarna som sitter på samma led slås ihop till en bit med färgen i hörnen, så att varje person ritas med ett dussintal
 // anrop i stället för femtio. Lederna är kvar, så gång, slag och fall fungerar som förut. Smådetaljerna (lockar, ögon,
 // öron, smink, örhängen) blir en egen bit utan skugga som bara ritas på nära håll (r.smatt, se stroll).
 // Kroppen och frisyren går inte att ändra efteråt: bodyOn och hairOn får inte köras på personen igen.
 const folkMat=new T.MeshLambertMaterial({vertexColors:true})
 function slaIhop(r,sitter){
  r.smatt=[];r.nara=true
  const leder=[r.g,r.head,...r.legs.flatMap(([hip,knee])=>[hip,knee]),...r.arms.flatMap(([arm,,elbow])=>[arm,elbow])]
  for(const led of leder){
   const delar=led.children.filter(m=>m.isMesh&&m.visible&&!m.material.map)
   for(const sma of [false,true]){
    const l=delar.filter(m=>(Math.max(m.scale.x,m.scale.y,m.scale.z)<.14)===sma&&m.geometry!==plane)
    if(!l.length)continue
    const P=[],N=[],C=[]
    for(const m of l){
     m.updateMatrix()
     const geo=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrix),c=m.material.color
     for(const x of geo.attributes.position.array)P.push(x)
     for(const x of geo.attributes.normal.array)N.push(x)
     for(let i=0;i<geo.attributes.position.count;i++)C.push(c.r,c.g,c.b)
     geo.dispose();led.remove(m)
    }
    const geo=new T.BufferGeometry()
    for(const [namn,v] of [['position',P],['normal',N],['color',C]])geo.setAttribute(namn,new T.BufferAttribute(new Float32Array(v),3))
    const ny=new T.Mesh(geo,folkMat);ny.castShadow=!sma;led.add(ny)
    if(sma)r.smatt.push(ny)
   }
  }
  r.g.userData.radie=4
  // Kevin 0.193: kroppens delar blir ett enda nät som följer lederna (varje led är ett ben i skelettet), så att en person ritas
  // med ett anrop i stället för tio. Ser likadan ut och rör sig likadant.
  if(!sitter&&!globalThis.KVCPU){
   const P=[],N=[],C=[],I=[],W=[],ben=[]
   for(const led of leder){const m=led.children.find(q=>q.material===folkMat&&!r.smatt.includes(q));if(!m)continue
    const a=m.geometry.attributes;for(const v of a.position.array)P.push(v);for(const v of a.normal.array)N.push(v);for(const v of a.color.array)C.push(v)
    for(let i=0;i<a.position.count;i++){I.push(ben.length,0,0,0);W.push(1,0,0,0)}
    ben.push(led);m.geometry.dispose();led.remove(m)}
   const geo=new T.BufferGeometry();for(const [namn,v] of [['position',P],['normal',N],['color',C]])geo.setAttribute(namn,new T.BufferAttribute(new Float32Array(v),3))
   geo.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(I),4));geo.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array(W),4))
   const m=new T.SkinnedMesh(geo,folkMat);m.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4);m.castShadow=true
   r.g.add(m);m.bind(new T.Skeleton(ben,ben.map(()=>new T.Matrix4())),new T.Matrix4())
  }
  if(r.torso){r.torso.dispose();r.torso=null}
 }
 function lottning(nr){
  let a=Math.imul(nr+1,0x9e3779b1)
  const rng=()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  const val=n=>Math.floor(rng()*n)
  const vikta=v=>{let q=rng()*v.reduce((s,x)=>s+x,0),i=0;while(i<v.length-1&&(q-=v[i])>=0)i++;return i}
  const klock=(mitt,bredd)=>mitt+(rng()+rng()+rng()-1.5)*2*bredd   // de flesta nära mitten, några långt ifrån
  const kv=val(2),cm=Math.round(Math.min(210,Math.max(150,klock(kv?168:180,11))))
  const bmi=rng()<.1?30+rng()*12:klock(23.5,5),kg=Math.round(Math.min(160,Math.max(45,bmi*(cm/100)**2)))
  const kropp=[cm,kg,vikta([1,3,1]),val(6),kv?0:vikta([5,2,1,2,1]),kv,val(FIGUR[kv].length),kv?val(4):0,vikta(kv?[3,3,2,2]:[8,1,1,0])]
  const frisyr=FRISYRER[kv][val(FRISYRER[kv].length)],farg=vikta([5,4,3,2,1,.4,.4]),glas=vikta([82,12,4,2])
  return {kropp,har:frisyr+'.'+farg+'.'+glas}
 }
 function azitasSlump(r,nr,sitter){
  const {kropp,har}=lottning(nr)
  r.kvinna=!!kropp[5]
  r.g.scale.setScalar(1.035)   // samma skala som en själv: längden kommer från kroppen
  hairOn(r,har,r.index%3===0)   // var tredje har keps
  bodyOn(r,kropp.join('.'))
  slaIhop(r,sitter)
  if(!sitter){const l=[];r.g.traverse(m=>{if(m.isMesh)l.push(m)});somManne(r,nr,false,l)}
  return r
 }
 // Andersson 1.33: kroppen från Azitas. st[6] = "längd.vikt.axlar.hud.skägg" och från 1.36 även ".kön.figur.smink.örhängen",
 // till exempel "192.85.1.0.3" eller "168.63.1.0.0.1.1.2.1" (kön 1 = kvinnlig, listorna finns i karaktar.js).
 // Måtten på bitarna ändras, inte g.scale, för den sätts om på många ställen. Den som sitter i ett fordon behåller
 // standardlängden (r.sits eller en förälder som inte är scenen), annars går huvudet genom taket.
 const SKIN=['#e6b184','#f3cfae','#c6845a','#a8683f','#86543a','#5a3524','#f1aa60']   // sist: mannekängens orange
 // Överkroppen när man väger mer eller mindre än normalt: ringar från höften till axlarna, [höjd, halva bredden, fram, bak].
 // u = fett, n = mager. Tvärsnittet är en låda som blir rundare ju mer man väger.
 // S = figuren från FIGUR: [bredd ×, extra fram, extra bak] för varje ring.
 const TORSO=(u,n,tx,S)=>[[.845,.2+.045*u-.012*n,.135+.06*u-.02*n,.135+.035*u-.02*n],[.92,.2045+.075*u-.025*n,.1385+.15*u-.035*n,.1385+.045*u-.03*n],
  [1,.2045+.092*u-.042*n,.1385+.2*u-.048*n,.1385+.04*u-.04*n],[1.08,.2045+.086*u-.046*n,.1385+.182*u-.05*n,.1385+.032*u-.04*n],
  [1.16,.2045+.062*u-.036*n,.1385+.125*u-.038*n,.1385+.028*u-.034*n],[1.235,.2045+.042*u-.02*n,.1385+.1*u-.027*n,.1385+.026*u-.024*n],
  [1.32,.2045+.02*u-.008*n,.1385+.045*u-.022*n,.1385+.015*u-.018*n],[1.397,.2045-.004*n,.1385-.02*n,.1385-.012*n]].map(([y,w,a,b],i)=>[y,w*tx*S[0][i],a+S[1][i],b+S[2][i]])
 const NOLL=[0,0,0,0,0,0,0,0],BYST=[0,0,-.006,-.012,.014,.042,.02,-.004],SVANK=[.012,.012,0,-.014,-.014,-.008,-.004,-.008]
 const FIGUR=[[[[1,1,1,1,1,1,1,1],NOLL,NOLL],   // manlig: normal, atletisk, muskulös
   [[1,.97,.94,.94,1,1.06,1.09,1.07],[0,0,-.006,-.004,.01,.026,.022,.004],[0,0,0,0,.006,.012,.012,.004]],
   [[1.02,1,.98,1,1.08,1.17,1.22,1.18],[0,0,0,.004,.022,.052,.046,.012],[0,0,0,.004,.018,.03,.03,.012]]],
  [[[1.04,1.03,1,.95,.95,.97,.97,.96],BYST,SVANK],   // kvinnlig: rak, timglas, päron, atletisk
   [[1.14,1.12,.98,.8,.85,.97,1,.97],BYST,SVANK],
   [[1.23,1.2,1.05,.86,.87,.94,.95,.92],BYST,SVANK],
   [[1.05,1.02,.94,.86,.92,1.01,1.05,1.05],BYST,SVANK]]]
 function torsoGeo(R,e){
  const N=20,P=[],pt=([y,w,a,b],i)=>{const t=i/N*2*Math.PI,c=Math.cos(t),q=Math.sin(t);return [Math.sign(c)*Math.abs(c)**(2/e)*w,y,Math.sign(q)*Math.abs(q)**(2/e)*(q>0?a:b)]}
  for(let j=0;j<R.length-1;j++)for(let i=0;i<N;i++){const A=pt(R[j],i),B=pt(R[j],i+1),C=pt(R[j+1],i),D=pt(R[j+1],i+1);P.push(...A,...C,...B,...B,...C,...D)}
  const L=R[R.length-1],F=R[0];for(let i=0;i<N;i++){P.push(0,L[0],0,...pt(L,i+1),...pt(L,i));P.push(0,F[0],0,...pt(F,i),...pt(F,i+1))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return g
 }
 // Oskar 0.237: ett tionde tal i koden är modellen: 0 = vanlig gubbe, 1 = mannekängen (m2m.js)
 function bodyOn(r,code){
  if(!r.egnaBitar){r.egnaBitar=[];r.g.traverse(m=>{if(m.isMesh)r.egnaBitar.push(m)})}
  kroppOn(r,code);mannekang(r,typeof code==='string'&&/^\d{3}\.\d{2,3}(\.\d){7}\.1$/.test(code))
 }
 const MINDRE=.9   // Oskar 0.268: hela mannekängen är 10 % mindre än den vanliga gubben. Kameran, vapnen och sätena läser r.langd och följer med
 function kroppOn(r,code){
  code=typeof code==='string'&&/^\d{3}\.\d{2,3}(\.\d){3}((\.\d){4,5})?$/.test(code)?code:'180.78.1.0.0'
  const sits=r.sitsFast??(!!r.sits||r.g.parent!==scene),key=code+sits;if(r.bodyKey===key)return
  r.bodyKey=key
  if(!r.bodyParts){
   const mine=(o,kind,list)=>{for(const m of o.children)if(m.isMesh)list.push({m,kind,p:m.position.clone(),s:m.scale.clone(),plan:m.geometry===plane})}
   const l=r.bodyParts=[];mine(r.g,'t',l)
   for(const [hip,knee] of r.legs){mine(hip,'l',l);mine(knee,'v',l)}
   for(const [arm,,elbow] of r.arms){mine(arm,'a',l);mine(elbow,'u',l)}
   r.bal=l.find(q=>q.kind==='t'&&!q.plan&&q.s.y>.5);r.byx=l.find(q=>q.kind==='t'&&!q.plan&&q.p.y<.95);r.fett=[]
   r.skinMat=new T.MeshLambertMaterial({color:0xe6b184});r.beard=[]
   r.g.traverse(m=>{if(m.isMesh&&!m.material.map&&m.material.color?.getHex()===0xe6b184)m.material=r.skinMat})
  }
  let [cm,kg,ax,hud,sk,kon=0,fig=0,smink=0,ring=0,manne=0]=code.split('.').map(Number)
  const kv=kon===1,lista=FIGUR[+kv],mus=kv?0:Math.min(2,fig)
  if(kv)sk=0   // skägg finns bara för manlig
  cm=Math.min(210,Math.max(150,cm));kg=Math.min(160,Math.max(45,kg))
  // Vikten: BMI avgör hur mycket fett (u) eller hur mager (n) gubben är. Överkroppen får en egen form (TORSO), och hakan,
  // kinderna och rumpan blir rundare. Armar och ben ändras mindre. En mager gubbe får smal midja, hals och smala lemmar.
  const f=sits?1:cm/180*(manne===1&&!r.full&&!globalThis.KVCPU?MINDRE:1),bmi=kg/(cm/100)**2,u=Math.min(1.35,Math.max(0,(bmi-24.1)/20-(kon?0:.1*Math.min(2,fig)))),n=Math.min(1,Math.max(0,(23-bmi)/8))
  const tx=([.88,1,1.14][ax]??1)*(kv?.9:1),bx=tx*(1+.1*u-.13*n),bz=1+.3*u-.2*n,leg=(1+.34*u-.24*n)*(kv?.98:1+.06*mus),vad=(1+.16*u-.2*n)*(kv?.88:1+.05*mus),arm=(1+.32*u-.26*n)*(kv?fig===3?.86:.78:1+.15*mus),und=(1+.15*u-.2*n)*(kv?.8:1+.1*mus)
  const K={l:leg,v:vad,a:arm,u:und},S0=lista[fig]||lista[0],mjuk=Math.min(.75,u*.7)   // ju mer man väger, desto mindre syns midjan
  const S=[S0[0].map(w=>w<1?w+(1-w)*mjuk:w),S0[1],S0[2]],steg=.102*(1+.22*u-.06*n)*(kv?.96:1)
  const form=kv||mus>0||u>.02||n>.02,R=TORSO(u,n,tx,S),e=9-6.2*Math.min(1,Math.max(u*1.5+n*.45,kv?.85:mus*.3))
  r.langd=f;r.matt={R,leg,vad,arm,und,ansikte:{kv,u,n,smink:kv?smink:0,sk},hals:[(1+.4*u-.15*n)*(kv?.8:1+.14*mus),(1+.3*u-.15*n)*(kv?.8:1+.1*mus)]}   // Oskar 0.242: samma mått på mannekängen (m2m.js)
  for(const {m,kind,p,s,plan} of r.bodyParts){
   const neck=kind==='t'&&p.y>1.4,hips=kind==='t'&&p.y<.95,shoe=kind==='v'&&s.z>.25
   const kx=neck?(1+.4*u-.15*n)*(kv?.8:1+.14*mus):hips?tx*(1+.33*u-.07*n)*S[0][0]:kind==='t'?bx:shoe?1:K[kind],kz=neck?(1+.3*u-.15*n)*(kv?.8:1+.1*mus):shoe?1:kind==='t'?bz:K[kind]
   m.position.set(p.x*kx,p.y*f,p.z*kz)
   if(!plan)m.scale.set(s.x*kx,s.y*f,s.z*kz)
   if(kind==='t'&&!plan&&p.z>.1&&s.z<.05&&form)m.position.z=0   // ränderna på bröstet göms i den runda formen
  }
  for(const [hip,knee,k] of r.legs){hip.position.x=k*steg;hip.position.y=.874*f;knee.position.y=-.42*f}
  for(const [a,k,elbow] of r.arms){a.position.x=k*((.2045+.018*u)*tx*S[0][6]+.0445*arm);a.position.y=1.35*f;elbow.position.y=-.29*f;elbow.position.x=k*.075*u}
  if(r.torso){r.torso.dispose();r.torso=null}
  if(form){r.torso=torsoGeo(R,e);r.bal.m.geometry=r.torso;r.bal.m.position.set(0,0,0);r.bal.m.scale.set(1,f,1)}else r.bal.m.geometry=cube
  r.head.position.y=1.55*f
  for(const m of r.fett)m.removeFromParent();r.fett=[]
  const fett=(g,x,y,z,w,h,d,mat)=>{const m=piece(g,x,y,z,w,h,d,0xe6b184,true);m.material=mat;r.fett.push(m)}
  if(kv&&u<=.04)for(const k of [-1,1])fett(r.g,k*.085*tx*S[0][0],.85*f,-.06,.185*tx*S[0][0],.2*f,.19,r.byx.m.material)
  // smink, ögonfransar och örhängen
  const del=(x,y,z,w,h,d,col,rund,rz=0)=>{const m=piece(r.head,x,y,z,w,h,d,col,rund);m.rotation.z=rz;r.fett.push(m)}
  for(const k of [-1,1]){
   if(kv){del(k*.058,.0225,.142,.034,.007,.03,0x1c1716,false,0);del(k*.079,.024,.136,.014,.006,.028,0x1c1716,false,k*.5)}
   if(kv&&smink>1)del(k*.06,.034,.137,.042,.014,.026,smink===3?0x8a6cc0:0xb98a78,false,0)   // ögonskugga
   if(kv&&smink)del(k*.09,-.05,.1,.05,.03,.05,smink===3?0xe08a8a:0xe09c84,true)   // rouge
   if(ring===1)del(k*.174,-.034,.004,.02,.02,.02,0xffe08a,true)
   if(ring===2)for(let i=0;i<8;i++){const a=i/8*2*Math.PI;del(k*.176,-.074+Math.cos(a)*.036,.004+Math.sin(a)*.036,.012,.022,.022,0xf0c14b,true)}
   if(ring===3){del(k*.175,-.036,.004,.016,.016,.016,0xf0c14b,true);del(k*.176,-.068,.004,.008,.05,.008,0xf0c14b);del(k*.176,-.106,.004,.028,.04,.028,0x3fb6c9,true)}
  }
  if(kv)del(0,-.082,.137,.074,.02,.03,[0xb9695f,0xc4645f,0xc02a3c,0x9b1748][smink]??0xb9695f)   // läppar
  if(u>.04){
   for(const k of [-1,1])fett(r.g,k*.1*tx,.845*f,-.07-.06*u,.2+.07*u,.24*f,.17+.09*u,r.byx.m.material)   // rumpa
   fett(r.head,0,-.115,.02,.23+.1*u,.15+.05*u,.24+.05*u,r.skinMat)   // dubbelhaka
   for(const k of [-1,1])fett(r.head,k*.07,-.075,.045,.14+.06*u,.15+.03*u,.17+.03*u,r.skinMat)   // kinder
  }
  // trycket på tröjan följer magens form
  const tr=r.decals?.[0]?.[0]
  if(tr){if(!r.tryckGeo){r.tryckGeo=new T.PlaneGeometry(1,1,12,12);tr.geometry=r.tryckGeo}
   const q=r.tryckGeo.attributes.position
   for(let i=0;i<q.count;i++){const x=q.getX(i)*tr.scale.x+tr.position.x,y=q.getY(i)*tr.scale.y+tr.position.y;let z=tr.position.z
    if(form){const h=Math.min(1.397,Math.max(.845,y/f));let j=0;while(j<R.length-2&&h>R[j+1][0])j++
     const A=R[j],B=R[j+1],v=(h-A[0])/(B[0]-A[0]),w=A[1]+(B[1]-A[1])*v,d=A[2]+(B[2]-A[2])*v
     z=d*Math.max(0,1-Math.min(1,Math.abs(x/w))**e)**(1/e)+.007}
    q.setZ(i,z-tr.position.z)}
   q.needsUpdate=true;r.tryckGeo.computeVertexNormals()}
  r.skinMat.color.set(SKIN[hud]||SKIN[0])
  // skägget har hårets färg
  for(const m of r.beard)m.removeFromParent();r.beard=[]
  const hair=(x,y,z,w,h,d,round)=>{const m=piece(r.head,x,y-.012*u,z+.035*u,w*(1+.22*u),h*(1+.12*u),d*(1+.08*u),0x553320,round);if(r.hairBase)m.material=r.hairBase.material;r.beard.push(m)}
  if(sk===1||sk===2)hair(0,-.058,.152,.13,.028,.03)   // mustasch
  if(sk===2)hair(0,-.145,.112,.09,.1,.07)   // getskägg
  if(sk===3||sk===4)hair(0,-.112,.03,.312,.19,.29,true)   // helskägg
  // William 0.227: 5 = skäggstubb (hudfärg med hårets färg i), 6 = stort helskägg med mustasch. Hårfärg 9 har rödare skägg
  if(sk===5){hair(0,-.108,.026,.309,.165,.286,true);hair(0,-.06,.147,.13,.022,.028);const c=new T.Color(SKIN[hud]||SKIN[0]).lerp(r.hairBase?.material.color||new T.Color(0x553320),.34);const m5=new T.MeshLambertMaterial({color:c});for(const m of r.beard)m.material=m5}
  if(sk===6){hair(0,-.118,.034,.326,.225,.31,true);hair(0,-.055,.152,.16,.036,.034);for(const k of [-1,1])hair(k*.147,-.02,.03,.03,.12,.09)}
  if(r.hairCode?.split('.')[1]==='9'){const mr=new T.MeshLambertMaterial({color:0xa4532c});for(const m of r.beard)m.material=mr}
  if(sk===4){hair(0,-.19,.15,.2,.16,.09,true);hair(0,-.255,.178,.13,.17,.06,true)}   // långt skägg
 }
 // William 1.04: gröna bubblor ur munnen (hicka när man är full). from = gubben, annars ens egen.
 const bubs=[],bubMat=new T.MeshLambertMaterial({color:0x7ef25a,transparent:true,opacity:.85})
 function bubbles(n,from){const g=from||player;if(!g?.head)return;const p=new T.Vector3();g.head.getWorldPosition(p)
  for(let i=0;i<n;i++){const m=new T.Mesh(ball,bubMat);const s=.04+Math.random()*.05;m.scale.setScalar(s);m.position.set(p.x+(Math.random()-.5)*.15,p.y+.02,p.z+(Math.random()-.5)*.15);scene.add(m)
   bubs.push({m,vx:(Math.random()-.5)*.4,vy:.22+Math.random()*.35,vz:(Math.random()-.5)*.4,t:0,life:1.2+Math.random()})}}
 function bubTick(dt){for(let i=bubs.length-1;i>=0;i--){const b=bubs[i];b.t+=dt;b.m.position.x+=b.vx*dt;b.m.position.y+=b.vy*dt;b.m.position.z+=b.vz*dt
  if(b.t>b.life){scene.remove(b.m);bubs.splice(i,1)}}}
 globalThis.KVbubbles=n=>bubbles(n)
 globalThis.KVbubblesAt=(g,n)=>bubbles(n,g)
 const player=person(1,true),room=group()
 const outfit=['#e3dfd1','#34383c','#e3dfd1',null],wardrobe=[]
 globalThis.KVOUTFIT=outfit
 function colorsFor(subject){subject.g.traverse(m=>{
  if(!m.isMesh)return
  let i=[0x183757,0x222837,0xe8edeb,0xcff73b].indexOf(m.material.color.getHex())
  if(i<0)return
  if(m.parent===subject.head)i=3
  else if(i===3)i=m.position.y<0&&m.scale.z>.2?2:0
  m.material=m.material.clone();wardrobe.push([m,i])
 })}
 colorsFor(player)
 room.position.set(0,400,0)
 piece(room,0,1.8,-2,18,6,.2,0x244643)
 piece(room,0,-.08,0,18,.16,9,0xc7ab85)
 piece(room,0,.006,0,2.4,.022,2.4,0xf2e5cc)
 for(let k of [-1,1]){
  piece(room,1.37*k,1.57,-1.84,.041,3.8,.12,0xffedc4)
  piece(room,k*2.7,1.77,-1.19,2.1,.04,.05,0xbca16e)
  for(let i=0;i<6;i++){
   let x=k*(1.73+i*.346)
   piece(room,x,1.62,-1.19,.025,.31,.035,0xbca16e)
   piece(room,x,1.05,-1.19,.285,.93,.56,[0xb4784f,0x92a6af,0xe9dbc8,0x57705a,0x354352,0x9c5e40][i])
  }
 }
 // Player craft, road trailer and spray. The bows point down local +Z.
 const hull=group(),ski=group(),rack=group(),wash=group()
 const whiteHull=0xf2eee3,blueHull=0x136092,rubber=0x1c2531
 for(let k of [-1,1]){
  piece(rack,k*.74,.43,-.44,.115,.15,4.32,0x8999a0)
  piece(rack,k*.37,.43,2.06,.105,.15,2.42,0x96a7ad).rotation.y=-k*.32
  piece(rack,k*.83,.56,-2.62,.29,.15,.13,0xe4492e)
  piece(rack,k*1.04,.38,-.34,.31,.74,.81,rubber,true)
  piece(rack,k*1.21,.38,-.34,.08,.44,.47,0xdbe0d9,true)
  piece(rack,k*1.05,.77,-.34,.41,.09,1.05,0x586776)
  piece(hull,k*1.04,.55,-.33,.16,.66,4.1,whiteHull)
  piece(hull,k*1.135,.51,-.33,.04,.16,4.1,blueHull)
  piece(hull,k*.69,.54,2.05,.16,.63,1.95,whiteHull).rotation.y=-k*.4
  piece(hull,k*.76,.49,2.09,.19,.16,1.96,blueHull).rotation.y=-k*.4
  piece(hull,k*.49,.88,-.2,.65,.31,.62,0x99624a)
  piece(hull,k*.49,1.11,-.49,.65,.64,.15,0xc18960)
  piece(ski,k*.455,.34,0,.24,.31,2.24,0xf79328)
  piece(ski,k*.43,.24,0,.29,.13,2.43,rubber)
 }
 piece(rack,0,.48,-2.52,2.14,.11,.14,0x52626d)
 piece(rack,0,.43,3.18,.19,.16,.51,rubber)
 piece(hull,0,.14,-.27,2.15,.59,4.34,whiteHull)
 piece(hull,0,.17,1.46,2.27,.68,3.13,whiteHull,true)
 piece(hull,0,.54,-.27,2.01,.26,4.11,0xac825b)
 piece(hull,0,.65,1.81,2.09,.43,2.51,whiteHull,true)
 piece(hull,0,.85,.69,1.94,.48,.56,whiteHull)
 piece(hull,0,1.32,.68,1.92,.55,.09,0x517c8d).rotation.x=-.36
 piece(hull,0,.79,-2.35,2.1,.38,.16,whiteHull)
 piece(hull,0,.51,-2.61,.62,1.23,.56,rubber,true)
 piece(hull,0,.76,-2.63,.65,.15,.56,0xc24532)
 piece(ski,0,.25,0,1.21,.85,3.37,0xfaf8f1,true)
 piece(ski,0,.61,.68,1.04,.82,1.56,0xed6122,true)
 piece(ski,0,.66,-.41,.63,.36,1.72,rubber,true)
 piece(ski,0,.96,.58,.94,.085,.11,rubber)
 for(let i=0;i<34;i++)piece(wash,0,0,0,1,1,1,i%4===0?0x67bfd0:0xc2ece9,true)
 const sailor=person(1,true)
 colorsFor(sailor)
 function boating(P,t){
  let wet=!!P.craft,jet=P.craft==='Vattenskoter',sp=Math.hypot(P.vx,P.vz)
  rack.visible=hull.visible=false   // William 0.220: båtsläpen ritas i batar.js
  const [sx,sz,sa]=D.marina.ski
  const SJ=globalThis.KVSJO,sj=SJ?.pa?SJ.flyt(sx,sz,sa,3.3,1.3):{y:0,stamp:0,rull:0};ski.position.set(sx,.05*Math.sin(t*2)*(SJ?.gung()??1)+sj.y,sz);ski.rotation.set(-sj.stamp,Math.PI/2-sa,sj.rull,'YXZ')
  ski.visible=false
  wash.visible=wet&&sp>.6&&!P.footMenu
  sailor.g.visible=wet&&!P.footMenu
  if(!wet){P.bathopp=null;return}
  const m=jet?ski:hull
  let yaw=Math.PI/2-P.a,u=SJ?.gung()??1,luft=P.bathopp?.luft>.08,q=P.bathopp||(SJ?.pa?SJ.flyt(P.x,P.z,P.a,jet?3.3:5.6,jet?1.3:2.3):sj),heave=.07*u*Math.sin(t*(3+sp*.37))+.005*sp+q.y   // Oskar: följer vågorna (sjogang.js)
  if(luft||q.grund>.7)wash.visible=false;else SJ?.bat(P.x,P.z,P.a,jet?3.3:5.6,jet?1.3:2.3,sp)
  m.visible=true
  m.position.set(P.x,heave,P.z)
  m.rotation.set(-.013*Math.min(9,sp)+.022*u*Math.sin(t*4.5)-q.stamp,yaw,-P.lean+q.rull,'YXZ')
  let g=sailor.g
  g.position.copy(m.position);g.rotation.copy(m.rotation)
  g.translateX(jet?0:.46);g.translateY(jet?-.13:.154);g.translateZ(jet?-.23:-.16)
  g.rotateX(jet?.22:.06)
  for(let [hip,knee,k]of sailor.legs){hip.rotation.x=-1.24;hip.rotation.z=k*.34;knee.rotation.x=1.42}
  for(let [arm,k,e]of sailor.arms){arm.rotation.x=-1.06;arm.rotation.z=.16*k;e.rotation.x=-.42}
  wash.position.set(P.x,.05+q.y,P.z);wash.rotation.y=yaw
  wash.children.forEach((v,i)=>{
   let a=(t*1.48+i*.117)%1,side=i%2?1:-1,f=Math.min(1,sp/12)
   v.position.set(side*((jet?.4:.96)+a*(1+2*f)),.09+Math.sin(a*3.14)*f*(i%3?.26:.86),-(jet?1.13:2.17)-a*(2+sp*.54))
   v.scale.set(.29+f*.42,.071+f*.17,(.77+sp*.076)*(1-.5*a))
  })
 }
 // Oskar 0.204: vattnet som stänker upp när en båt landar efter ett hopp
 const SKV=90,skvatt=new T.InstancedMesh(ball,new T.MeshLambertMaterial({color:0xe4f4f6}),SKV),droppar=[],sko=new T.Object3D();skvatt.frustumCulled=false;skvatt.visible=false;skvatt.userData.ingenSno=true;scene.add(skvatt)
 globalThis.KVskvatt=(x,z,a,L,W,k)=>{const n=Math.min(44,10+k*7|0),s=Math.min(1.5,k/4);for(let i=0;i<n;i++){const q=i%2?1:-1,f=(Math.random()-.35)*L*.8,u=1.2+Math.random()*2.6*s,v=q*(1.2+Math.random()*2.8*s);if(droppar.length>=SKV)droppar.shift()
  droppar.push({x:x+Math.cos(a)*f-Math.sin(a)*q*W*.45,y:.1,z:z+Math.sin(a)*f+Math.cos(a)*q*W*.45,vx:Math.cos(a)*u-Math.sin(a)*v,vy:1.6+Math.random()*3.4*s,vz:Math.sin(a)*u+Math.cos(a)*v,r:.1+Math.random()*.2*s,t:0})}}
 let skt=0
 function skvattTick(){const nu=performance.now(),dt=Math.min(.05,(nu-skt)/1000);skt=nu;if(!droppar.length){skvatt.visible=false;return}
  let n=0;for(let i=droppar.length-1;i>=0;i--){const p=droppar[i];p.t+=dt;p.vy-=9.81*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.t>2||p.y<(globalThis.KVSJO?.hojd(p.x,p.z)||0)-.15&&p.vy<0){droppar.splice(i,1);continue}
   sko.position.set(p.x,p.y,p.z);sko.scale.set(p.r,p.r*1.5,p.r);sko.updateMatrix();skvatt.setMatrixAt(n++,sko.matrix)}
  skvatt.count=n;skvatt.visible=n>0;skvatt.instanceMatrix.needsUpdate=true}
 // Andra spelares båt, vattenskoter och båttrailer i Spela tillsammans (world.js anropar set varje bildruta).
 // s.rg = trailerns läge [x,z,a,höjd], s.cr = 1 motorbåt / 2 vattenskoter, båten ligger då vid s.px, s.pz.
 globalThis.KVplask=()=>{const g=splash.clone(true);scene.add(g);return {g,set(t,x,z){g.visible=true;g.position.set(x,0,z);plaskSteg(g,t)}}}   // Kevin 0.156
 globalThis.KVboat=()=>{
  const R=rack.clone(true),B=hull.clone(true),J=ski.clone(true),sea=globalThis.KVrider?.();let hopp=null,ht=0
  for(const m of [R,B,J]){scene.add(m);m.visible=false}
  return {set(s,t){
    R.visible=B.visible=J.visible=false;if(sea)sea.g.visible=false
    if(s.rg){const [x,z,a,lv]=s.rg,Y=heightAt(D,x,z)+lv
     const pitch=-Math.atan2(heightAt(D,x+Math.cos(a),z+Math.sin(a))-heightAt(D,x-Math.cos(a),z-Math.sin(a)),2)
     R.position.set(x,Y+.04,z);R.rotation.set(pitch,Math.PI/2-a,0,'YXZ');R.visible=true
     if(s.cr!==1){B.position.copy(R.position);B.position.y+=.68;B.rotation.copy(R.rotation);B.visible=true}}
    if(!s.cr){hopp=null;return null}
    const m=s.cr===2?J:B,sp=Math.hypot(s.vx,s.vz),jet=s.cr===2
    const SJ=globalThis.KVSJO,q=SJ?hopp=SJ.hopp(hopp,s.px,s.pz,s.a,jet?3.3:5.6,jet?1.3:2.3,sp,Math.max(.001,Math.min(.15,t-ht))):{y:0,stamp:0,rull:0},u=SJ?.gung()??1;ht=t;if(!(q.luft>.08||q.grund>.7))SJ?.bat(s.px,s.pz,s.a,jet?3.3:5.6,jet?1.3:2.3,sp)
    m.visible=true;m.position.set(s.px,.07*u*Math.sin(t*(3+sp*.37))+.005*sp+q.y,s.pz)
    m.rotation.set(-.013*Math.min(9,sp)+.022*u*Math.sin(t*4.5)-q.stamp,Math.PI/2-s.a,q.rull,'YXZ')
    if(sea){const g=sea.g;sea.sits=true;sea.dress(s.ou);g.visible=true;g.position.copy(m.position);g.rotation.copy(m.rotation)
     g.translateX(jet?0:.46);g.translateY(jet?-.13:.154);g.translateZ(jet?-.23:-.16);g.rotateX(jet?.22:.06)
     for(let [hip,knee,k]of sea.legs){hip.rotation.x=-1.24;hip.rotation.z=k*.34;knee.rotation.x=1.42}
     for(let [arm,k,e]of sea.arms){arm.rotation.x=-1.06;arm.rotation.z=.16*k;e.rotation.x=-.42}}
    return m.position},
   remove(){for(const m of [R,B,J])m.removeFromParent();sea?.g.removeFromParent()}}
 }
 // William 0.148: cyklarna (modellen i trafikbilar.js). Gubben sitter på sadeln, händerna på styret och fötterna följer pedalerna.
 function nyCykel(f,typ){const g=typ===9?hastModell(f):cykel(f,typ);g.userData.f=f;g.userData.typ=typ;scene.add(g);return g}
 const cq=new T.Quaternion(),cx=new T.Vector3(1,0,0),cv=new T.Vector3()
 function led(dy,dz,a,b){const d=Math.max(.08,Math.min(a+b-.004,Math.hypot(dy,dz))),fi=Math.atan2(dz,-dy);return [fi,Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d)))),Math.PI-Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-d*d)/(2*a*b))))]}
 function paCykel(r,bike){
  if(bike.userData.typ===9)return ryttare(r,bike)   // William 0.272: en häst
  const u=bike.userData,q=bike.position,l=u.sist
  if(l){const d=Math.hypot(q.x-l[0],q.z-l[1]);if(d<3){u.ph=(u.ph||0)+d*1.55;u.rull=(u.rull||0)+d/.345}}
  u.sist=[q.x,q.z];u.tramp?.(u.ph||0,u.rull||0)
  const g=r.g,s=g.scale.y,L=.34,c=Math.cos(L),n=Math.sin(L),hy=1.0,hz=-.21   // höften på sadeln, ryggen framåt
  g.visible=bike.visible;g.quaternion.copy(bike.quaternion).multiply(cq.setFromAxisAngle(cx,L))
  cv.set(0,hy-.874*s*c,hz-.874*s*n).applyQuaternion(bike.quaternion);g.position.copy(q).add(cv)
  // från cykelns mått till gubbens lutade: y' = y·c + z·n, z' = z·c − y·n
  for(const [hip,knee,k] of r.legs){const p=pedal(u.ph||0,k),y=p[1]+.05-hy,z=p[2]-.02-hz,[fi,al,b]=led((y*c+z*n)/s,(z*c-y*n)/s,.42,.4)
   hip.position.z=0;hip.rotation.set(-(fi+al),0,k*.02);knee.rotation.x=b}
  const sy=1.35-.874,Y=1.05-hy,Z=.2-hz
  for(const [arm,k,e] of r.arms){const [fi,al,b]=led((Y*c+Z*n)/s-sy,(Z*c-Y*n)/s,.29,.3);arm.position.z=0;arm.rotation.set(-(fi-al*.8),0,k*.03);e.rotation.x=-b;e.rotation.z=0}
  if(r.head)r.head.rotation.x=-L*.8
 }
 // William 0.91: cyklister på de längre cykelbanorna, fram och tillbaka. Kör man på dem ramlar de (eller blir legobitar i hög fart).
 const cyclists=globalThis.KVcyclists=[]
 // Oskar 0.204: alla gående och cyklister har ett ärende (arenden.js), ingen går bara fram och tillbaka
 const AR=arenden({T,D,scene,person,azitasSlump,route,heightAt,nyCykel,pose});walkers.push(...AR.walkers);cyclists.push(...AR.cyclists)
 const butikTick=butikFolk({person,slump:azitasSlump,pose,speak})   // William 0.239
 const sittTick=sittare({T,D,person,speak,heightAt}),hamnTick=hamnen({T,D,person,speak})
 // Kevin 0.156: står en annan spelare i vägen stannar cyklisten för den också
 const stoppad=c=>(globalThis.KVM?.spots||[]).some(q=>{if(!q[2])return false;const dx=q[0]-c.at[0],dz=q[1]-c.at[1],f=dx*Math.sin(c.at[2])+dz*Math.cos(c.at[2]);return f>-.8&&f<4&&Math.abs(dx*Math.cos(c.at[2])-dz*Math.sin(c.at[2]))<1.7})
 function cyclistsTick(P,dt){
  const now=performance.now()
  for(const [nr,c] of cyclists.entries()){const L=c.line.length;c.nr=nr
   if(c.goneUntil>now){c.body.g.visible=c.bike.visible=false;continue}
   if(c.stulen){const tt=(now-c.stulen)/1000,B=c.body,[sx,sz,sa]=c.std   // någon tog cykeln: står kvar och skäller, går sedan hem
    if(tt>60){c.stulen=0;continue}
    c.bike.visible=false;B.g.visible=tt<14&&Math.hypot(P.x-sx,P.z-sz)<155;if(!B.g.visible)continue
    const gar=tt>7,w=(tt-7)*1.3,ax=gar?sx+Math.sin(sa)*w:sx,az=gar?sz+Math.cos(sa)*w:sz
    pose(B,ax,az,heightAt(D,ax,az),gar?sa:Math.atan2(P.x-sx,P.z-sz),gar?tt*5:0,gar?1:0,0,gar?0:.8+.2*Math.sin(tt*9));continue}
   const fallen=c.downAt&&now-c.downAt<5000
   // står man i vägen bromsar cyklisten och plingar
   if(P.park&&!fallen&&!c.body.rag&&c.at){const dx=P.x-c.at[0],dz=P.z-c.at[1],f=dx*Math.sin(c.at[2])+dz*Math.cos(c.at[2]),r=Math.abs(dx*Math.cos(c.at[2])-dz*Math.sin(c.at[2])),stopp=f>-.8&&f<4&&r<1.7||stoppad(c)
    if(stopp&&!(c.pling>now)){c.pling=now+5000;speak(c.body,pick(['Pling pling!','Flytta dig!','Ursäkta, jag ska fram','Det här är en cykelbana!']),2200)}
    c.fart=Math.max(0,Math.min(1,(c.fart??1)+(stopp?-3:1.2)*dt))}else c.fart=Math.max(0,Math.min(1,(c.fart??1)+(!fallen&&!c.body.rag&&c.at&&stoppad(c)?-3:1)*dt))
   if(!fallen)ikapp(c,c.C,dt*c.fart,c.bike.visible)
   const G=AR.lage(c),back=G.f==='hem'||!!G.q.park,d=G.d,stang=!!G.q.park&&!fallen&&!c.body.rag;c.park=stang
   if(G.q.dold&&!stang&&!c.body.rag){c.body.g.visible=c.bike.visible=false;c.vrid=null;continue}
   const [x0,z0]=c.line.at(d),[u,v]=c.line.at(Math.max(0,d-.5)),[a,b]=c.line.at(Math.min(L,d+.5))
   let yaw=Math.atan2(a-u,b-v)+(back?Math.PI:0);if(c.vrid==null||!c.bike.visible)c.vrid=yaw;yaw=c.vrid+=Math.atan2(Math.sin(yaw-c.vrid),Math.cos(yaw-c.vrid))*(1-Math.exp(-dt*7))
   const x=x0+.3*Math.cos(yaw),z=z0-.3*Math.sin(yaw),y=heightAt(D,x,z)
   c.at=[x,z,yaw];const vis=Math.hypot(P.x-x,P.z-z)<155;c.body.g.visible=c.bike.visible=vis;if(!vis)continue
   if(stang){c.body.g.visible=false;c.bike.position.set(x,y,z);c.bike.rotation.set(0,yaw,.12,'YXZ');AR.cykelSak(c,G);continue}   // cykeln står parkerad utanför
   {const F=farsk(c);if(F&&!fallen&&!c.body.rag){c.downAt=now;throwBody(c.body,F,x,z);const sp=Math.hypot(F.vx,F.vz);c.fall={x,y:y+.1,z,vx:F.vx*.9,vz:F.vz*.9,vy:1.2+sp*.1,ry:1.5,yaw,lean:0,t:0};continue}}
   // påkörd?
   if(!P.park&&!fallen&&!P.craft){const sp=Math.hypot(P.vx,P.vz),cc=Math.cos(P.a),ss=Math.sin(P.a),dx=x-P.x,dz=z-P.z
    if(sp>2.2&&Math.abs(dx*cc+dz*ss)<2.4&&Math.abs(dz*cc-dx*ss)<1.2&&Math.abs(P.level||0)<1.5){
     if(sp*3.6>LEGO){splat({},x,y,z,P);folk('c',nr,'bort',P,x,z);c.goneUntil=now+30000;continue}
     c.downAt=now;folk('c',nr,'kast',P,x,z);throwBody(c.body,P,x,z);c.fall={x,y:y+.1,z,vx:P.vx*.9,vz:P.vz*.9,vy:1.2+sp*.1,ry:(Math.random()-.5)*6,yaw,lean:0,t:0};globalThis.KVhitPed?.(sp)}}
   if(c.body.rag){const R=ragBody(c.body,dt),F=c.fall;F.t+=dt;F.vy-=9.81*dt;F.x+=F.vx*dt;F.z+=F.vz*dt;F.y+=F.vy*dt;const gy=ragEnv.ground(F.x,F.z,F.y)+.05
    if(F.y<gy){F.y=gy;F.vy*=-.3;const k=Math.exp(-dt*2.6);F.vx*=k;F.vz*=k;F.ry*=k}
    F.yaw+=F.ry*dt;F.lean+=(Math.PI/2.1-F.lean)*(1-Math.exp(-dt*7));c.bike.position.set(F.x,F.y,F.z);c.bike.rotation.set(0,F.yaw,F.lean,'YXZ');c.downAt=now
    if(R.still>2.6){ragEnd(c.body);c.body.up=null;c.downAt=0;c.fall=null}
    continue}
   c.bike.position.set(x,y,z);c.bike.rotation.set(0,yaw,fallen?Math.PI/2.2:0,'YXZ')
   if(fallen){pose(c.body,x,z,y+.14,yaw,0,0,0);c.body.g.rotation.z=1.35;c.body.g.position.y=y+.15;continue}
   paCykel(c.body,c.bike);AR.cykelSak(c,G)
  }
 }
 // Oskar 0.248: spark mot en cyklist. Hen flyger av cykeln åt det håll man sparkar, hos alla. Med prov svarar den bara var hen är.
 globalThis.KVsparkCyklist=(P,prov=false)=>{
  let b=null;const y=heightAt(D,P.x,P.z)+(P.jumpY||0)
  for(const c of cyclists){if(!c.at||!c.bike.visible||c.park||c.stulen||c.body.rag||c.downAt||c.goneUntil>performance.now())continue
   const dx=c.at[0]-P.x,dz=c.at[1]-P.z,d=Math.hypot(dx,dz);if(d>2.1||Math.abs(heightAt(D,c.at[0],c.at[1])-y)>1.2||d>.3&&(dx*Math.cos(P.a)+dz*Math.sin(P.a))/d<.4)continue
   if(!b||d<b.d)b={c,d,x:c.at[0],z:c.at[1]}}
  if(!b||prov)return b
  const F={vx:Math.cos(P.a)*4.4,vz:Math.sin(P.a)*4.4,a:P.a,x:P.x,z:P.z};b.c.fran={...F,at:performance.now()};folk('c',b.c.nr,'kast',F,b.x,b.z)
  speak(b.c.body,pick(['AJ! Min cykel!','Är du inte klok?!','Vad håller du på med?!']),2600);return b}
 globalThis.KVcyklistNara=P=>P.park&&!P.jumpY?cyclists.find(c=>c.at&&c.bike.visible&&!c.park&&!c.stulen&&!c.body.rag&&!c.downAt&&Math.hypot(P.x-c.at[0],P.z-c.at[1])<2.3):null
 globalThis.KVsnoCykel=(P,R)=>{const c=globalThis.KVcyklistNara(P),v=c&&R.find(v=>v.reserv&&v.x>9e4);if(!v)return null
  Object.assign(v,{x:c.at[0],z:c.at[1],a:Math.PI/2-c.at[2],f:c.bike.userData.f,typ:c.bike.userData.typ})
  c.stulen=performance.now();c.std=[c.at[0]+1.1*Math.cos(c.at[2]),c.at[1]-1.1*Math.sin(c.at[2]),c.at[2]];folk('c',c.nr,'sno',{x:P.x,z:P.z,a:c.at[2]},c.std[0],c.std[1]);c.body.g.rotation.set(0,0,0);c.body.head.rotation.x=0
  setTimeout(()=>speak(c.body,pick(['HALLÅ! Det är min cykel!','Tjuv! Kom tillbaka!','Ey! Jag ringer polisen!','Min cykel! Den var ny!']),4200),250)
  return v}
 // Isak 0.66: kidsgänget. Ett enda gäng (tre kids) går fram och tillbaka mellan ICA och Tegelvikens skola, längs
 // gångfältet på Södra Kvicksundsvägen och sedan cykelbanan. Pratar man med dem (E) blir de arga och jagar en i 20 s och
 // vill ha pengarna. Hinner de ikapp och man står still slår de ner en och tar hälften (KVgangRob i game.js). Springer man
 // (Shift) hinner man undan. Sitter man i bilen eller är 45 m bort ger de upp. Varje dator har sitt eget gäng.
 // William 0.147: rånargänget (tre småglin) åker elsparkcykel. Står på plattan med händerna på styret.
 function sparkcykel(col){const g=group();g.visible=false
  piece(g,0,.13,0,.17,.05,.86,0x24282c);piece(g,0,.162,-.04,.14,.015,.66,0x3b4247);piece(g,0,.1,-.05,.12,.05,.5,col)
  const s=piece(g,0,.56,.45,.045,.9,.045,0x24282c);s.rotation.x=-.1;piece(g,0,.62,.445,.052,.34,.052,col).rotation.x=-.1
  piece(g,0,1.0,.405,.46,.035,.035,0x24282c);for(const x of [-.21,.21])piece(g,x,1.0,.405,.1,.05,.05,0x111417)
  piece(g,0,1.02,.42,.07,.05,.06,0x11202a);piece(g,0,.86,.47,.06,.06,.04,0xfff3c0);piece(g,0,.2,-.47,.07,.04,.03,0xd02020)
  for(const z of [-.45,.49]){const w=new T.Mesh(new T.CylinderGeometry(.11,.11,.05,14),colors.get(0x111417));w.rotation.z=Math.PI/2;w.position.set(0,.11,z);w.castShadow=true;g.add(w);piece(g,0,.24,z,.08,.02,.2,col)}
  return g}
 function paSparkcykel(k,x,z,y,yaw,lean,wob){const S=k.sparka;S.visible=k.g.visible;if(!S.visible)return
  S.position.set(x,y,z);S.rotation.set(0,yaw,lean,'YXZ');const s=k.g.scale.x;S.scale.setScalar(s)
  k.g.rotation.set(.05,yaw,lean,'YXZ');k.g.position.set(x,y+.155*s,z)
  for(const [hip,knee,q] of k.legs){hip.rotation.set(q>0?-.34:.2,0,0);knee.rotation.x=q>0?.42:.12;hip.position.z=0}
  for(const [arm,q,el] of k.arms){arm.rotation.set(-.82+.03*Math.sin(wob),0,q*.08);arm.position.z=0;el.rotation.x=-.42;el.rotation.z=0}
  k.head.rotation.x=.02}
 const gang=(()=>{
  const r119=D.roads[119]?.[2]==='Södra Kvicksundsvägen'&&D.roads[119],gc=D.cycles[18]
  if(!r119||!gc)return null
  const first=r119[0],line=route([...first,...gc[0].slice().reverse()]),along=route(first).length
  const kids=[0,1,2].map(i=>{const k=person(11+i*2);k.g.scale.setScalar(.74+.03*i);k.g.visible=false;k.prat=1.85;k.sparka=sparkcykel([0x2ad17a,0xff5a2c,0x37b6ff][i]);return k})
  return {line,along,kids,t:line.length*.3,mode:'walk',until:0,said:0,still:0,calm:0}
 })()
 const GANG_SAY=['Ge oss dina pengar!','Vi vill ha dina pengar!','Stå still, vi vill bara låna lite cash!','Swisha hit nu!']
 function gangSpot(d){
  const g=gang,L=g.line.length,[u,v]=g.line.at(Math.max(0,d-.5)),[a,b]=g.line.at(Math.min(L,d+.5)),f=Math.atan2(a-u,b-v)
  const lane=d<g.along?2.3:.6,[x,z]=g.line.at(d)
  return [x+lane*Math.cos(f),z-lane*Math.sin(f),f]
 }
 // William 0.97: röda knappen bakom Papa Jun: alla fotgängare, cyklister, kidsen och Olle tillbaka på sina vägar
 globalThis.KVlifeReset=()=>{for(const w of walkers){if(w.rag)ragEnd(w);w.up=null;w.goneUntil=0;w.fly=null;w.mode=null;w.ox=w.oz=0;w.downAt=0}
  for(const c of cyclists){if(c.body.rag)ragEnd(c.body);c.goneUntil=0;c.downAt=0;c.fly=null}
  for(const k of [...(gang?.kids||[]),...glin.flatMap(G=>G.kids)]){if(k.rag)ragEnd(k);k.pin=null}if(gang){gang.mode='walk';gang.calm=0}
  if(tall){if(tall.body.rag)ragEnd(tall.body);tall.pin=null}}
 globalThis.KVgang=gang&&{
  net:()=>gang.mode==='chase'?gang.kids.flatMap(k=>[Math.round(k.x*100)/100,Math.round(k.z*100)/100,Math.round(k.angle*100)/100]):0,   // William 0.255
  near:P=>gang.mode==='walk'&&!gang.fjarr&&performance.now()>gang.calm&&gang.kids.some(k=>k.g.visible&&Math.hypot(k.g.position.x-P.x,k.g.position.z-P.z)<3.2),
  pins:()=>gang.kids.map(k=>[k.x,k.z,k.rag?'fly':k.pin?.gone>performance.now()?'gone':'']),   // för test
  where:()=>{const L=gang.line.length;return gangSpot(gang.t<L?gang.t:Math.max(0,2*L-gang.t))},   // var gänget är (för test)
  talk:()=>{gang.mode='chase';gang.until=performance.now()+20000;gang.said=performance.now();gang.still=0;speak(gang.kids[0],'Vad glor du på? Ge oss dina pengar!',3200)}
 }
 function gangTick(P,dt){
  const g=gang;if(!g)return
  const L=g.line.length,now=performance.now(),onFoot=P.park&&!P.foot
  // var gänget är på sin väg: fram till skolan, vänder och går tillbaka (som fotgängarna)
  const d=g.t<L?g.t:Math.max(0,2*L-g.t),back=g.t>=L
  const [cx,cz,f]=gangSpot(d),yaw=f+(back?Math.PI:0)
  const close=Math.hypot(P.x-cx,P.z-cz)<160
  // William 0.92: alla ser samma kids på samma ställe: var de går räknas ur klockan (Date.now) i stället för hos var och en
  if(g.mode==='walk'){g.t=(tid()/1000*2.6)%(2*L);if(!close&&!g.fjarr&&!(globalThis.KVM?.spelare||[]).some(o=>o.kg)){for(const k of g.kids)k.g.visible=k.sparka.visible=false;return}}
  if(g.mode==='chase'){
   const far=g.kids.every(k=>Math.hypot(P.x-k.x,P.z-k.z)>45)
   if(now>g.until||!onFoot||far){g.mode='leave';globalThis.KVgangSay?.(onFoot?'Kidsen tröttnade och går därifrån':'Kidsen ger upp')}
   else if(now-g.said>3500){g.said=now;speak(g.kids[Math.floor(now/3500)%3],GANG_SAY[Math.floor(now/3500)%GANG_SAY.length],3000)}
   const lead=Math.min(...g.kids.map(k=>Math.hypot(P.x-k.x,P.z-k.z)))
   g.still=lead<1.6&&Math.hypot(P.vx||0,P.vz||0)<.6&&!(P.knock>0)?g.still+dt:0
   if(g.still>1.5&&g.mode==='chase'){
    const k=g.kids.reduce((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)<Math.hypot(P.x-b.x,P.z-b.z)?a:b)
    k.pu={side:-1,t0:now};g.mode='leave';g.calm=now+60000
    globalThis.KVgangRob?.(k.x,k.z)
   }
  }
  // William 0.255: jagar kidsen någon annan spelare ser man dem där
  const jagas=g.mode==='walk'&&(globalThis.KVM?.spelare||[]).find(o=>o.kg);if(jagas)g.fjarr=now;else if(g.fjarr&&now-g.fjarr>1500){g.fjarr=0;if(g.mode==='walk')g.mode='leave'}
  g.kids.forEach((k,i)=>{
   const side=(i-1)*.95,back2=i===1?-1.6:0
   let hx=cx+Math.cos(f)*side+Math.sin(f)*back2*(back?-1:1),hz=cz-Math.sin(f)*side+Math.cos(f)*back2*(back?-1:1)
   if(k.x===undefined||!k.g.visible&&g.mode==='walk'){k.x=hx;k.z=hz;k.angle=yaw}
   let face=yaw,speed=0,run=0
   if(g.mode==='chase'){
    const ax=P.x+Math.cos(i*2.1)*.9,az=P.z+Math.sin(i*2.1)*.9,dist=Math.hypot(ax-k.x,az-k.z)
    face=Math.atan2(P.x-k.x,P.z-k.z)
    if(dist>.35){const dir=steer(k.x,k.z,Math.atan2(ax-k.x,az-k.z));speed=Math.min(5,dist/Math.max(dt,1e-3));run=speed>2.5?1:.3;k.x+=Math.sin(dir)*speed*dt;k.z+=Math.cos(dir)*speed*dt;face=dist>2?dir:face}
   }else if(jagas||g.fjarr){
    if(jagas&&!i&&now-g.said>3500){g.said=now;speak(g.kids[Math.floor(now/3500)%3],GANG_SAY[Math.floor(now/3500)%GANG_SAY.length],3000)}
    if(jagas){const [ax,az,av]=jagas.kg.slice(i*3,i*3+3),q=1-Math.exp(-dt*9),d0=Math.hypot(ax-k.x,az-k.z),ox=k.x,oz=k.z;if(d0>25){k.x=ax;k.z=az}else{k.x+=(ax-k.x)*q;k.z+=(az-k.z)*q}speed=Math.min(5,Math.hypot(k.x-ox,k.z-oz)/Math.max(dt,1e-3));run=speed>2.5?1:.3;face=av}else face=k.angle
   }else{
    const dist=Math.hypot(hx-k.x,hz-k.z)
    if(dist>.25&&g.mode==='leave'){const dir=steer(k.x,k.z,Math.atan2(hx-k.x,hz-k.z));speed=Math.min(4.6,dist/Math.max(dt,1e-3));k.x+=Math.sin(dir)*speed*dt;k.z+=Math.cos(dir)*speed*dt;face=dir}
    else{k.x=hx;k.z=hz;speed=g.mode==='walk'?2.6:0}
   }
   k.angle+=Math.atan2(Math.sin(face-k.angle),Math.cos(face-k.angle))*(1-Math.exp(-dt*9))
   k.ph=(k.ph||i*1.7)+speed*dt*(run>.9?2.6:4.68)
   k.nid??='g'+i;const hit=pinHit(k,k.x+(k.pin?.ox||0),k.z+(k.pin?.oz||0),P,now,dt,{shirt:[0x733868,0x346897,0xd7e3ed][i]})   // William 0.95: bowlingkäglor
   if(hit==='gone'){k.g.visible=k.sparka.visible=false;return}
   const px=k.x+k.pin.ox,pz=k.z+k.pin.oz
   k.g.visible=Math.hypot(P.x-px,P.z-pz)<155
   pose(k,px,pz,heightAt(D,px,pz),k.angle,hit?0:k.ph,hit?0:speed>.05?1:0,run)
   if(hit||k.pin.ret||k.up){   // omkull: sparkcykeln ligger kvar där hen föll, tills hen är tillbaka på den
    pinPose(k,k.g);const S=k.sparka;if(!k.fall)k.fall=[px,pz];S.visible=k.g.visible;S.position.set(k.fall[0],heightAt(D,...k.fall)+.05,k.fall[1]);S.rotation.set(0,k.angle,Math.PI/2.1,'YXZ');return}
   k.fall=null;let tv=Math.atan2(Math.sin(k.angle-(k.a0??k.angle)),Math.cos(k.angle-(k.a0??k.angle)))/Math.max(dt,.01);k.a0=k.angle
   k.lut=(k.lut||0)+(Math.max(-.3,Math.min(.3,-tv*speed*.05))-(k.lut||0))*(1-Math.exp(-dt*6))
   paSparkcykel(k,px,pz,heightAt(D,px,pz),k.angle,k.lut,now/300+i)
   if(k.pu){const tt=(now-k.pu.t0)/1000;if(tt<PUNCH)punch(k,k.pu.side,tt);else k.pu=null}
  })
  if(g.mode==='leave'&&g.kids.every((k,i)=>{const side=(i-1)*.85;return Math.hypot(cx+Math.cos(f)*side-k.x,cz-Math.sin(f)*side-k.z)<2.2}))g.mode='walk'   // William 0.255: 2,2 m, för den mittersta går 1,6 m bakom (förut fastnade de här)
 }

 // William 0.147: fem gäng till går mellan ICA och skolan, bara för livet. De rånar ingen. Var de är räknas ur klockan, så alla ser samma.
 const GLIN_SAY=['Ska vi ta en glass på ICA?','Vi har matte nu, orkar inte','Såg du den bilen?','Haha, du är så dum!','Kolla, en epa!','Har du laddare?','Vem har pengar till en dricka?','Läxan? Vilken läxa?','Vi måste skynda oss!','Fetaste bilen jag sett']
 const glin=gang?[[4,1.12,0],[3,1.0,.17],[5,.94,.38],[3,1.2,.61],[4,1.05,.82]].map(([n,v,at],j)=>({v,at,ph:j*2.1,
  kids:Array.from({length:n},(_,i)=>{const k=person(60+j*7+i*3);k.g.scale.setScalar(.76+.045*((i*2+j)%4));k.g.visible=false;k.prat=2;return k})})):[]
 globalThis.KVglin=glin
 function glinTick(P,dt){
  const L=gang?.line.length,now=performance.now(),T0=tid()/1000
  for(const [j,G] of glin.entries()){
   const t=(T0*G.v+G.at*2*L)%(2*L),d=t<L?t:2*L-t,back=t>=L,[cx,cz,f]=gangSpot(d),yaw=f+(back?Math.PI:0),near=Math.hypot(P.x-cx,P.z-cz)
   G.x=cx;G.z=cz
   if(near>150&&!G.kids.some(k=>k.rag)){for(const k of G.kids)k.g.visible=false;continue}
   if(near<16&&!(G.said>now)){G.said=now+7000+Math.random()*6000;speak(G.kids[Math.floor(Math.random()*G.kids.length)],pick(GLIN_SAY),3000)}
   G.kids.forEach((k,i)=>{
    // två och två i bredd, lite oregelbundet
    const s=((i%2)-.5)*.95+.16*Math.sin(T0*.31+i*2+j),b=-Math.floor(i/2)*1.15+.25*Math.sin(T0*.23+i*1.7),o=back?-1:1
    const hx=cx+Math.cos(f)*s+Math.sin(f)*b*o,hz=cz-Math.sin(f)*s+Math.cos(f)*b*o
    k.x=hx;k.z=hz
    k.nid??='l'+j+'_'+i;const hit=pinHit(k,hx+(k.pin?.ox||0),hz+(k.pin?.oz||0),P,now,dt,{shirt:0x346897})
    if(hit==='gone'){k.g.visible=false;return}
    const px=hx+k.pin.ox,pz=hz+k.pin.oz;k.g.visible=true
    pose(k,px,pz,heightAt(D,px,pz),yaw+.12*Math.sin(T0*.4+i*2.3),hit?0:T0*G.v*4.68*1.12+i*1.9,hit?0:1,0)
    if(!hit)k.head.rotation.y=.45*Math.sin(T0*.7+i*2.1)
    pinPose(k,k.g)
   })
  }
 }
 // Kevin 0.81: den långa mannen (2 m, orange hår). Han bor i Stensjöpärlan och går fram och tillbaka till ICA Nära Bron
 // över Kvicksundsbron. Varannan gång går han in, köper en dubbelnougat i kassan och äter den på vägen hem.
 // Allt räknas fram ur nätets gemensamma klocka (KVM.now), så alla i Spela tillsammans ser honom på samma ställe.
 const tall=(()=>{
  const D2=(h,f,r)=>{const [x,z,,,a]=h;return [x+Math.cos(a)*f-Math.sin(a)*r,z+Math.sin(a)*f+Math.cos(a)*r]}
  const ica=D.houses.find(o=>o[5]===1),home=D.houses[96]
  if(!ica||!home||home[5]!==40)return null
  // ena sidan av vägen: flytta varje punkt åt sidan (off > 0 = vänster i gångriktningen)
  const side=(p,off)=>p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1
   return [q[0]+dz/l*off,q[1]-dx/l*off]})
  const R=(i,k=0)=>D.roads[i]?.[k]||[],C=i=>D.cycles[i]?.[0]||[]
  const r34=R(34),i0=r34.findLastIndex(q=>q[1]>-440)+1,stig=r34.slice(i0)   // västra delen av slingan, ner till korsningen
  // Oskar 0.194: han går från sin båt (ollebat.js) längs strandstigen, i stället för från sin port
  const out=[[72.4,-383.9],[72.3,-386.5],[62.6,-385.7],[56.1,-385.2],[49,-385.4],[49.8,-396],[51.4,-409],[51,-418],[48,-431],[44.6,-442],[40.5,-451.5],[36,-457],[31,-459],[25.1,-464],[18,-469.5],[11,-472.7],[-1.6,-476],[-12,-473.6],[-18.5,-470],...side(R(33).slice().reverse(),-2.9).slice(1),
   ...C(8),...C(28).slice(1),...C(29).slice(1),...C(2).slice(1),...C(4).slice(1),...C(31).slice().reverse().slice(1),...C(10).slice(0,1),
   ...side(R(176).filter(q=>q[1]<-150&&q[1]>-186).reverse(),-4.2),[78,-153.5],[66,-150.5],D2(ica,-5.9,-19.6),D2(ica,-3.2,-17.4)]
  const shop=[D2(ica,-3.2,-17.4),D2(ica,-3.2,-14.8),D2(ica,-3.2,-13.1),D2(ica,.5,-13.1),D2(ica,.4,-9.7),D2(ica,-5.2,-9.7),D2(ica,-5.3,-7.9)]
  // Isak 1.31: ut går han genom slussens högra dörr
  const ut=p=>route([p,D2(ica,-5.3,-10.4),D2(ica,-6.3,-11.3),D2(ica,-6.3,-13.1),D2(ica,-3.2,-13.1),D2(ica,-3.2,-17.4)])
  // William 0.95: Olle går in varje gång. Ena gången går han till kassan och pratar med ICA-Jocke, andra gången tar han
  // en dubbelnougat vid det röda stället bredvid kassan.
  const grabAt=D2(ica,-5.1,-7),stand=D2(ica,-4.3,-6.9),inside=route(shop),other=route([...shop.slice(0,6),grabAt]),V=1.3,WAIT=1200,BUY=11,GRAB=6
  const way=route(out),legs=[]
  const add=(n,o)=>{legs.push({...o,t0:legs.length?legs.at(-1).t1:0,t1:(legs.length?legs.at(-1).t1:0)+n})}
  for(const buy of [true,false]){
   const L=buy?inside:other
   add(WAIT,{home:true})
   add(way.length/V,{line:way})
   add(L.length/V,{line:L})
   add(buy?BUY:GRAB,{stand:L,at:L.length,talk:buy,grab:!buy})
   const U=ut(buy?shop.at(-1):grabAt);add(U.length/V,{line:U,bar:buy})
   add(way.length/V,{line:way,back:true,bar:true,eat:true})
  }
  const cycle=legs.at(-1).t1
  const body=nyNpc();body.dress(GRABBAR.Olle)   // William 0.227: samma Olle överallt
  body.g.scale.setScalar(1.035)   // ungefär 2 meter
  // dubbelnougaten i högra handen: rött omslag med gult band, chokladen tittar fram i änden man äter på
  const hand=body.arms.find(a=>a[1]<0)[2],bar=new T.Group();hand.add(bar);bar.position.set(0,-.33,.05)
  const wrap=piece(bar,0,0,-.05,.075,.045,.2,0xd8202a),band=piece(bar,0,.002,-.05,.078,.048,.04,0xf5c518),choc=piece(bar,0,0,.08,.068,.04,.07,0x4a2a17)
  bar.visible=false;body.g.visible=false
  const cigg=new T.Group();body.head.add(cigg);cigg.position.set(.04,-.09,.22);piece(cigg,0,0,0,.02,.02,.09,0xf4f1e8);piece(cigg,0,0,-.055,.021,.021,.035,0xc98a4a);piece(cigg,0,0,.05,.022,.022,.015,0xff6a1e)   // Oskar 0.194
  // William 0.95: namnskylt och pratbubblor
  const label=(text,w,bg,fg)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=72;const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),depthTest:false,depthWrite:false,transparent:true}));sp.renderOrder=9;sp.raycast=()=>{}   // kamerans siktlinje ska inte träffa skylten
   sp.set=t=>{if(sp.text===t)return;sp.text=t;const c=cv.getContext('2d');c.clearRect(0,0,w,72);c.font='bold 30px Arial';const tw=Math.min(w-8,c.measureText(t).width+34)
    c.fillStyle=bg;c.beginPath();c.roundRect((w-tw)/2,6,tw,54,14);c.fill();c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,34,w-30);sp.material.map.needsUpdate=true}
   sp.set(text);const h=w>400?.22:.3;sp.scale.set(w/72*h,h,1);return sp}
  const tag=label('Olle',160,'#0d1b26cc','#ffffff');tag.position.y=2.02;body.g.add(tag)
  const say=label('',900,'#ffffffee','#14202a');say.position.y=2.34;say.visible=false;body.g.add(say)
  const jocke=D2(ica,-7.55,-7.9),jsay=label('',900,'#ffffffee','#e3000f');jsay.visible=false;scene.add(jsay)
  const pos={x:0,z:0,on:false,legs,cycle,len:way.length}   // legs/cycle: för test
  globalThis.KVlang=pos;Object.defineProperty(pos,'body',{value:body});Object.defineProperty(pos,'cigg',{value:cigg})
  return {legs,cycle,body,bar,wrap,choc,band,pos,ica,way,inside,other,stand,say,jsay,jocke}
 })()
 function tallTick(P){
  const m=tall;if(!m)return
  // Andersson 1.39: taxin (jobb.js). 'vinkar': Olle står still och vinkar, 'borta': han åker taxi. slip: hur länge han har stått.
  const V=globalThis.KVOLLE,vn=performance.now(),vdt=Math.min(.5,(vn-(m.vt||vn))/1000);m.vt=vn
  if(V==='borta'){m.slip=0;m.body.g.visible=m.say.visible=m.jsay.visible=false;m.pos.on=false;return}
  if(V==='vinkar')m.slip=(m.slip||0)+vdt
  const now=((globalThis.KVM?.now?.()??Date.now())-(globalThis.KVOLLEB?.skift||0))/1000-(m.slip||0),t=(now%m.cycle+m.cycle)%m.cycle
  const leg=m.legs.find(l=>t<l.t1)||m.legs.at(-1),u=t-leg.t0,{body,bar}=m
  m.say.visible=m.jsay.visible=false
  if(leg.home||globalThis.KVOLLEB?.aktiv){body.g.visible=false;m.pos.on=false;return}   // Oskar 0.194: då är han vid båten eller ute med den
  let d,L,moving=false
  if(leg.stand){L=leg.stand;d=leg.at}
  else{L=leg.line;const s=Math.min(L.length,u*1.3);d=leg.back?L.length-s:s;moving=true}
  const [x,z]=L.at(Math.min(L.length,Math.max(0,d))),e=leg.back?-.6:.6,[x2,z2]=L.at(Math.min(L.length,Math.max(0,d+e)))
  let yaw=Math.atan2(x2-x,z2-z)
  if(!moving||Math.hypot(x2-x,z2-z)<.05){const [a,b]=L.at(Math.max(0,L.length-.8));yaw=Math.atan2(x-a,z-b)}
  if(leg.talk)yaw=Math.atan2(m.jocke[0]-x,m.jocke[1]-z)   // står vänd mot ICA-Jocke
  if(leg.grab)yaw=Math.atan2(m.stand[0]-x,m.stand[1]-z)
  if(V==='vinkar'){moving=false;yaw=Math.atan2(P.x-x,P.z-z)}
  m.pos.x=x;m.pos.z=z;m.pos.on=true;m.pos.vag=leg.line===m.way
  const near=Math.hypot(P.x-x,P.z-z)<190
  body.g.visible=near;if(!near){if(V!=='vinkar')m.slip=0;return}
  // William 0.95: Olle har en hitbox. Kör man på honom flyger han, ligger en stund och går sedan vidare.
  const pn=performance.now(),dt=Math.min(.1,(pn-(m.last||pn))/1000);m.last=pn
  m.nid??='olle';const hit=pinHit(m,x+(m.pin?.ox||0),z+(m.pin?.oz||0),P,pn,dt,{shirt:0xcc4a2a})
  if(hit==='gone'){body.g.visible=false;return}
  const px=x+m.pin.ox,pz=z+m.pin.oz
  const ph=(leg.back?(L.length-d):d)*4.68/1.14
  // Oskar 0.194: bryggan ligger högre än marken under den, och relingen kliver han över
  const vagd=leg.line===m.way?d:99,py=px>56&&pz>-388.5&&pz<-383?Math.max(heightAt(D,px,pz),.62)+(vagd<2.6?.6*Math.sin(Math.PI*vagd/2.6):0):heightAt(D,px,pz)
  m.pos.cigg.visible=leg.line===m.way&&!hit
  if(m.pos.cigg.visible&&Math.hypot(P.x-x,P.z-z)<14){const i=Math.floor(now/15);if(i%2===0&&now%15<4.5){const l=globalThis.KVOLLEB?.MUTTER;if(l){m.say.set(l[(i/2)%l.length]);m.say.visible=true}}}
  pose(body,px,pz,py,yaw,moving&&!hit?ph:0,moving&&!hit?1:0,0)
  pinPose(m,body.g)
  if(V==='vinkar'&&!hit){m.say.set('Taxi! Kan du köra mig till Isak?');m.say.visible=true;const [arm,,el]=body.arms.find(a=>a[1]>0);arm.rotation.x=-2.8;arm.rotation.z=.25*Math.sin(vn/140);el.rotation.x=-.2}
  if(leg.talk&&!hit){
   if(u>.6&&u<4)m.jsay.set('ICA-Jocke: Hej Olle, hur har din dag varit?'),m.jsay.visible=true
   if(u>=4&&u<7.6)m.say.set('Håll käften, ge mig min dubbelnugge.'),m.say.visible=true
   if(m.jsay.visible)m.jsay.position.set(m.jocke[0],heightAt(D,m.jocke[0],m.jocke[1])+2.5,m.jocke[1])}
  // äter: lyfter handen till munnen en stund var sjätte sekund, och kakan blir kortare
  // köper: får kakan efter samtalet och betalar. Andra gången: tar en från stället och stoppar den innanför byxorna.
  const grabbing=leg.grab&&u>1.2&&u<4.2,has=leg.bar&&!(leg.back&&leg.line===m.other)||leg.talk&&u>BUYAT||grabbing
  let left=1
  if(leg.eat){left=Math.max(0,1-u/80)}
  bar.visible=has&&left>0&&!hit
  if(leg.grab&&!hit){const [arm,,el]=body.arms.find(a=>a[1]<0)
   if(u<2.2){const k=Math.sin(Math.PI*Math.min(1,u/2.2));arm.rotation.x=-1.2*k;el.rotation.x=-.3*k}   // sträcker sig fram
   else if(u<4.6){const k=Math.min(1,(u-2.2)/1);arm.rotation.x=-.2+.25*k;arm.rotation.z=.25*k;el.rotation.x=-1.4*k;body.head[0]&&(body.head[0].rotation.y=Math.sin(u*5)*.5)}   // ner i byxorna, tittar sig omkring
   return}
  if(bar.visible){m.choc.scale.z=.07*left+.005;m.choc.position.z=.05+.035*left
   const [arm,,el]=body.arms.find(a=>a[1]<0),q=leg.eat?u%6:9,lift=q<1.3?Math.sin(Math.PI*q/1.3):0
   arm.rotation.x=-.35-.85*lift;arm.rotation.z=-.1+.45*lift;el.rotation.x=-.9-1.35*lift}
 }
 const BUYAT=7.8
 // William 0.95: kidsen och Olle har en hitbox. Kör man på dem flyger de som bowlingkäglor, ligger en stund och ställer sig
 // sedan på sin väg igen. Över 60 km/h går de sönder som legogubbar och kommer tillbaka efter 30 sekunder.
 function pinHit(o,x,z,P,now,dt,look){
  const S=o.pin||(o.pin={ox:0,oz:0})
  if(S.gone>now)return 'gone'
  const b=o.body||o;if(o.nid&&!PIN.has(o.nid))PIN.set(o.nid,o)
  {const F=farsk(o);if(F&&!b.rag){throwBody(b,F,x,z,1.1);S.ret=false}}
  if(!b.rag&&!P.park&&!P.craft&&!P.passenger){
   const sp=Math.hypot(P.vx,P.vz),c=Math.cos(P.a),si=Math.sin(P.a),dx=x-P.x,dz=z-P.z,f=dx*c+dz*si,r=dz*c-dx*si
   if(sp>2.2&&Math.abs(f)<2.35&&Math.abs(r)<1.15&&Math.abs(P.level||0)<1.5){
    if(sp*3.6>LEGO){splat(look||{},x,heightAt(D,x,z),z,P);folk('p',o.nid,'bort',P,x,z);S.gone=now+30000;S.ox=S.oz=0;return 'gone'}
    throwBody(b,P,x,z,1.1);folk('p',o.nid,'kast',P,x,z);S.ret=false;globalThis.KVhitPed?.(sp)}}
  if(b.rag){const R=ragBody(b,dt);S.ox+=R.x-x;S.oz+=R.z-z;if(R.still>2.2){ragEnd(b);S.ret=true}return 'fly'}
  if(S.ret){const l=Math.hypot(S.ox,S.oz),k=Math.max(0,l-dt*2.6)/(l||1);S.ox*=k;S.oz*=k;if(l<.05){S.ret=false;S.ox=S.oz=0}}   // går tillbaka till sin väg
  S.dt=dt;return null
 }
 function pinPose(o,g){const S=o.pin;if(!S)return
  const b=o.body||o;if(b.rag)b.rag.apply();else rise(b,S.dt||.016)}
 // Lightweight vehicles use the road physics and the player's jointed character.
 const cart=group(),moped=group(),rider=person(1,true),paints=[],front=[]
 const tyre=new T.CylinderGeometry(.26,.26,1,16),hub=new T.CylinderGeometry(.14,.14,1,14)
 function wheel(g,x,z,width){
  let fork=new T.Group();fork.position.set(x,.26,z);g.add(fork)
  for(let [geo,color,w] of [[tyre,rubber,width],[hub,0xb7bdbe,width+.015]]){
   const part=new T.Mesh(geo,new T.MeshLambertMaterial({color}))
   part.scale.y=w;part.rotation.z=Math.PI/2;fork.add(part)
  }
  if(z>0)front.push(fork)
 }
 function coat(g,...parts){
  const m=piece(g,...parts)
  m.material=m.material.clone();paints.push(m)
 }
 for(let s of [-1,1]){
  wheel(cart,s*.524,.81,.213);wheel(cart,s*.524,-.83,.213)
  piece(cart,.578*s,1.19,.688,.046,1.26,.051,rubber).rotation.x=-.14
  piece(cart,.578*s,1.19,-.72,.046,1.29,.051,rubber)
  piece(cart,.37*s,.66,1.135,.24,.122,.043,0xfffcdd)
  piece(cart,.38*s,.66,-1.12,.21,.123,.052,0xdf4237)
  piece(cart,.22*s,1.16,-1.053,.312,.928,.31,s>0?0x31405c:0x9b4436,true)
  for(let j=0;j<3;j++){
   let x=.22*s+(j-1)*.067,y=1.65+j*.051
   piece(cart,x,y,-1.05,.02,.56,.024,0xabb4b6)
   piece(cart,x,y+.26,-1.07,.072,.077,.148,0xc3c8c6,true)
  }
 }
 coat(cart,0,.378,0,1.17,.179,2.24,0x427756)
 coat(cart,0,.594,.86,1.18,.39,.543,0x427756)
 coat(cart,0,.596,-.767,1.18,.416,.663,0x427756)
 piece(cart,0,.573,-.236,1.069,.36,.549,0x444846)
 piece(cart,0,.76,-.218,1.11,.147,.56,0xefdfbd)
 piece(cart,0,.987,-.51,1.12,.4,.122,0xefdfbd)
 piece(cart,0,1.862,0,1.391,.12,2.062,0xf5ebd6)
 piece(cart,-.24,.863,.423,.064,.525,.079,rubber).rotation.x=-.52
 piece(cart,-.24,1.075,.288,.354,.058,.259,rubber,true)
 for(let s of [-1,1]){
  wheel(moped,0,s*.65,.142)
  piece(moped,s*.086,.48,.635,.048,.722,.05,0xb1b5b4).rotation.x=-.165
  piece(moped,s*.184,.789,-.295,.025,.085,.33,0xf5e9d8)
  piece(moped,s*.22,1.217,.46,.017,.24,.025,rubber)
  piece(moped,s*.22,1.333,.46,.116,.085,.069,0x617982,true)
 }
 coat(moped,0,.559,-.413,.51,.527,1.055,0x39848e,true)
 coat(moped,0,.343,.066,.424,.142,.893,0x39848e)
 coat(moped,0,.735,.492,.48,.743,.325,0x39848e,true)
 piece(moped,0,.824,-.262,.431,.2,.872,rubber,true)
 piece(moped,0,.652,-.871,.251,.117,.086,0xd64631)
 piece(moped,0,.457,-.868,.236,.13,.044,0xf7f1dc)
 piece(moped,0,1.1,.481,.711,.069,.083,rubber)
 piece(moped,0,1.105,.549,.276,.24,.25,0xfff0cc,true)
 // Kevin 1.43: gokarten. Låg ram, stötfångare runt om, sidokåpor, stol och motor bredvid föraren. En modell per färg.
 const karts=new Map(),kdack=new T.CylinderGeometry(.14,.14,1,16),kfalg=new T.CylinderGeometry(.075,.075,1,12)
 function kart(f=0xd8261c){
  if(karts.has(f))return karts.get(f)
  const g=group(),p=(...a)=>piece(g,...a),SV=0x1b1d21,ST=0x9aa1a8;g.fram=[]
  for(const s of [-1,1]){
   for(const [z,w,x] of [[.6,.13,.56],[-.55,.2,.56]]){const h=new T.Group();h.position.set(s*x,.14,z);g.add(h)
    for(const [geo,c,b] of [[kdack,0x17181b,w],[kfalg,ST,w+.015]]){const m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}));m.scale.y=b;m.rotation.z=Math.PI/2;m.castShadow=true;h.add(m)}
    if(z>0)g.fram.push(h)}
   p(s*.34,.1,.02,.05,.05,1.5,SV);p(s*.55,.17,.03,.22,.19,.72,f);p(s*.55,.27,.03,.2,.03,.68,0xf1f1ec);p(s*.3,.13,-.99,.06,.06,.14,SV)
   p(s*.2,.2,.72,.1,.05,.12,ST)
   p(s*.2,.27,-.32,.05,.3,.36,SV,true)
  }
  p(0,.075,.1,.72,.03,1.15,0x2b2e33);p(0,.2,.93,1.02,.18,.24,f,true);p(0,.3,.72,.44,.16,.5,f,true).rotation.x=.3;p(0,.385,.7,.24,.02,.3,0xf1f1ec).rotation.x=.3
  p(0,.14,-1.04,1.22,.14,.07,SV);p(0,.14,-.55,1.05,.05,.05,ST)
  p(0,.16,-.22,.42,.08,.42,SV);p(0,.42,-.46,.44,.5,.09,SV,true).rotation.x=-.28
  p(0,.36,.33,.04,.5,.04,ST).rotation.x=-.7;p(0,.5,.2,.32,.24,.035,SV,true).rotation.x=-.75
  p(.4,.26,-.42,.26,.26,.3,ST);p(.4,.42,-.42,.2,.08,.24,SV);p(.42,.24,-.75,.09,.09,.4,0x6d6f72);p(-.36,.24,-.45,.16,.2,.26,0xe8e4d6)
  g.visible=false;karts.set(f,g);return g
 }
 const parked=new Map(),egna=new Map()
 function minCykel(f=0x2a63b8,typ=0){let g=egna.get(f+'.'+typ);if(!g){g=nyCykel(f,typ);egna.set(f+'.'+typ,g)}return g}
 function riding(P,t,menu){
  for(const g of egna.values())g.visible=false
  const PL=globalThis.PL,ridden=P.loan?.ride
  const bike=P.small===2||P.small===5,body=P.small===5?minCykel(ridden?.f,ridden?.typ):P.small===4?kart(ridden?.f):P.small===3&&PL?.tractor||(bike?moped:cart),spot=ridden?P.park||P:P.loan?.park||P.park||P
  cart.visible=moped.visible=rider.g.visible=false
  if(PL?.tractor)PL.tractor.visible=false
  for(const g of karts.values())g.visible=false
  // Golfbilen, mopeden och traktorn står parkerade ute på kartan tills du tar dem.
  if(PL)for(const v of PL.rides){
   if(v.typ===9)continue   // hästarna ritas i hast.js
   let m=parked.get(v)
   if(m&&v.kind===5&&m.userData.f!==v.f){scene.remove(m);m=null}
   if(!m&&v.kind===5){m=nyCykel(v.f,v.typ);parked.set(v,m)}
   if(!m){m=(v.kind===4?kart(v.f):v.kind===3?PL.tractor:v.kind===2?moped:cart).clone();m.visible=true;scene.add(m);parked.set(v,m)}
   const show=ridden!==v&&!v.remote&&!v.flak&&!(P.small===v.kind&&!ridden)&&Math.hypot(v.x-P.x,v.z-P.z)<400
   m.visible=show
   if(show){m.position.set(v.x,heightAt(D,v.x,v.z)+.079,v.z);m.rotation.set(0,Math.PI/2-v.a,v.kind===5?.16:0,'YXZ')}
  }
  if(!P.small||P.craft||P.shop||P.golf)return
  let {x,z,a,level}=spot
  const y=heightAt(D,x,z)+level+(P.clearance||0)+.079
  const tilt=bike?Math.min(1,Math.hypot(P.vx,P.vz)*.2)*P.steer*.31:0
  const wh=bike?P.wheelie||0:0   // stegring: moppen vrids upp kring bakhjulet
  if(ridden?.typ===9)body.userData.egen=true
  body.visible=true;body.position.set(x-Math.cos(a)*.66*(1-Math.cos(wh)),(P.splash?Math.max(-2.6,P.entry+.08-P.splash*2.7):y)+.66*Math.sin(wh),z-Math.sin(a)*.66*(1-Math.cos(wh)))
  body.rotation.set(-Math.atan(P.grade||0)-P.dive-wh,Math.PI/2-a,tilt-P.lean,'YXZ')
  for(let f of front)f.rotation.y=-P.wheel
  if(body.fram)for(const f of body.fram)f.rotation.y=-P.wheel
  for(let m of paints)m.material.color.set(P.tint)
  if(P.park||P.loan&&!ridden)return
  seat(rider,body,P.small);phone(rider,!!globalThis.KVP?.isOpen)
 }
 // Föraren på golfbil, moppe eller traktor: samma ställning för dig själv och för andra i Spela tillsammans
 function seat(r,body,kind){
  if(kind===5){r.sits=true;paCykel(r,body);r.g.visible=true;return}
  const g=r.g,bike=kind===2,trac=kind===3,go=kind===4;r.sits=true
  g.visible=true;g.rotation.copy(body.rotation);g.position.copy(body.position)
  g.translateX(bike||trac||go?0:-.24);g.translateY(go?-.7:bike?-.014:trac?.33:-.082);g.translateZ(go?-.3:bike?-.15:trac?-.5:-.16)
  if(bike)g.rotateX(.092)
  for(let [hip,knee,k]of r.legs){hip.rotation.x=go?-1.7:-1.38;hip.rotation.z=k*(bike?.294:.12);knee.rotation.x=go?.24:1.36}
  for(let [arm,k,e]of r.arms){arm.rotation.x=bike?-1.039:-.711;arm.rotation.z=-k*.13;e.rotation.x=-.58}
 }
 // Kevin 0.38: telefonen i höger hand (world.js ritar telefonen och lyfter armen)
 function phone(b,on){const r=b.arms.find(a=>a[1]<0);if(r)globalThis.KVphoneHold?.(r[0],r[2],on)}
 // en förare till en annan spelare (world.js): egna kläder, sätts på fordonet med seat
 globalThis.KVrider=nyGubbe   // William 0.227: function i stället för =>, så att Olle på promenad kan använda den
 // Oskar 0.276: en namngiven person på kartan (William, Micke, Peter …): klär sig som förut men blir mannekäng. full = vanlig längd, för
 // den som sitter eller har egna saker på kroppen
 globalThis.KVnpc=nyNpc
 function nyNpc(full){const r=nyGubbe(),d=r.dress;r.full=!!full
  let sist=null;r.dress=st=>{sist=st;d(npcSt(st));r.sitsFast??=!!r.sits||r.g.parent!==scene};NPCER.push(()=>{if(sist)d(npcSt(sist))});return r}
 // kläderna st med mannekängens kod i Grafik Hög, orörda i Låg
 function npcSt(st){if(!st||!kval.hog)return st
  let s=npcKl.get(st);if(!s){s=[...st];const k=String(s[6]||'180.78.1.0.0').split('.').slice(0,9);while(k.length<9)k.push('0');s[6]=k.join('.')+'.1';npcKl.set(st,s)}return s}
 globalThis.KVnpcSt=npcSt
 function nyGubbe(){
  const r=person(1,true),mats=[]
  r.g.traverse(m=>{if(!m.isMesh)return
   let i=[0x183757,0x222837,0xe8edeb,0xcff73b].indexOf(m.material.color.getHex());if(i<0)return
   if(m.parent===r.head)i=3;else if(i===3)i=m.position.y<0&&m.scale.z>.2?2:0
   m.material=m.material.clone();mats.push([m,i])})
  r.g.visible=false
  r.dress=st=>{for(const [m,i] of mats){const c=(st||outfit)[i];m.visible=!!c;if(c)m.material.color.set(c)}printOn(r,st||outfit);hairOn(r,(st||outfit)[5],!!(st||outfit)[3]);bodyOn(r,(st||outfit)[6])}
  r.seat=(body,kind)=>seat(r,body,kind);r.phone=on=>phone(r,on);r.emote=(id,t)=>emote(r,id,t);r.punch=(side,t)=>punch(r,side,t);r.hurt=(t,side)=>hurt(r,t,side)
  return r}
 colorsFor(rider)
 // Kevin 0.159: folket på bussen. Samma gubbar som går på stan (azitasSlump), sittande och ihopslagna till ett enda nät.
 // l = [[x, sitsens höjd, z, nummer, förare]…] i bussens mått, fram är -z. Varje gubbe byggs en gång och sparas.
 const sittna=new Map()
 function sittande(nr,kor){
  const M=manneRedo(),k=nr+(kor?'f':'')+(M?'m':'');if(sittna.has(k))return sittna.get(k)
  const r=M?manneKropp(nr,nr,true,false):azitasSlump(person(nr,false,true),nr,true),P=[],N=[],C=[],nm=new T.Matrix3(),v=new T.Vector3();scene.remove(r.g)
  r.g.position.set(0,0,0);r.g.rotation.set(0,Math.PI,0)
  for(const [hip,knee,s] of r.legs){hip.rotation.set(-1.62,0,s*.06);knee.rotation.x=kor?1.35:1.6}
  for(const [arm,s,e] of r.arms){arm.rotation.set(kor?-.95:-.42,0,-s*(kor?.05:.1));e.rotation.x=kor?-.55:-.85}
  if(M){r.g.scale.setScalar(1.035);r.g.updateMatrixWorld(true);const d=stillbild(r);for(let i=1;i<d.P.length;i+=3)d.P[i]-=.79*r.g.scale.y;sittna.set(k,d);return d}   // Oskar 0.276
  r.g.updateMatrixWorld(true)
  r.g.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.color)return
   const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;nm.getNormalMatrix(m.matrixWorld)
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);P.push(v.x,v.y-.79*r.g.scale.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c.getX(i),c.getY(i),c.getZ(i))}
   g.dispose()})
  const d={P,N,C};sittna.set(k,d);return d}
 globalThis.KVbussfolk=l=>{const m=new T.Mesh(bussGeo(l),folkMat);BUSSAR.push([new WeakRef(m),l]);if(kval.hog&&!redo())forbered().then(()=>{if(manneRedo()){m.geometry.dispose();m.geometry=bussGeo(l)}});return m}
 const bussGeo=l=>{
  const d=l.map(([x,y,z,nr,kor])=>[x,y,z,sittande(nr,kor)]),n=d.reduce((a,b)=>a+b[3].P.length,0),P=new Float32Array(n),N=new Float32Array(n),C=new Float32Array(n);let o=0
  for(const [x,y,z,s] of d){for(let i=0;i<s.P.length;i+=3){P[o+i]=s.P[i]+x;P[o+i+1]=s.P[i+1]+y;P[o+i+2]=s.P[i+2]+z}N.set(s.N,o);C.set(s.C,o);o+=s.P.length}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3))
  return g}
 globalThis.KVRIDEMODELS={cart,moped,kart,cykel:(f,typ)=>nyCykel(f??0x2a63b8,typ||0)}
 const driver=person(4);driver.who='Föraren'
 let lastTime=0
 const HAR=[0,0],BAK=[0,0],FRAM=[0,0]   // fotgängarnas punkter på vägen, återanvänds för alla
 function stroll(P,time){
  let dt=Math.min(.35,Math.max(0,time-lastTime));lastTime=time
  boating(P,time);riding(P,time,P.footMenu)
  driver.g.visible=false;brawlOut={nb:[],dr:null}
  if(P.departed){
   const e=P.departed,{trail,at,side}=e,t=time-at,n=trail.length-1
   let out=Math.max(0,Math.min(1,(t-.19)/.58))
   out=out*out*(3-2*out)
   let distance=Math.min(trail[n][3],Math.max(0,t-1.11)*1.46-(e.lag||0))
   let i=0
   while(i<n-1&&trail[i+1][3]<distance)i++
   const a=trail[i],b=trail[i+1],f=(distance-a[3])/Math.max(.0001,b[3]-a[3])
   let [x,z,h]=a.map((v,j)=>v+(b[j]-v)*f)
   let inward=Math.atan2(e.x-x,e.z-z),yaw=Math.atan2(b[0]-a[0],b[1]-a[1])
   let turn=Math.min(1,Math.max(0,(t-.79)/.44))
   yaw=inward+turn*Math.atan2(Math.sin(yaw-inward),Math.cos(yaw-inward))
   x-=(x-e.x)*.58*(1-out);z-=(z-e.z)*.58*(1-out)
   driver.g.visible=t>.22&&Math.hypot(P.x-x,P.z-z)<140
   let stride=Math.min(1,distance*3,(trail[n][3]-distance)*3)
   // Andersson 0.63: föraren går att slå när hen har klivit ur, med samma reaktion och val som fotgängarna (struck).
   // Hens väg står still så länge (e.lag). Ett nytt utkast (ny P.departed) börjar utan något kvar från förra gången.
   driver.out=t>1.25
   if(driver.trip!==e){driver.trip=e;Object.assign(driver,{hitAt:0,downAt:0,mode:null,ox:0,oz:0,kvx:0,kvz:0,pu:null,hits:[],gu:0,angle:yaw})}
   const now=performance.now(),s=driver.out?struck(driver,P,x,z,now,dt):null
   if(s&&s.busy){
    e.lag=(e.lag||0)+dt*1.46;x=s.x;z=s.z
    const target=s.down||s.hit&&Math.abs(driver.hside)===2?driver.angle:s.act?s.act.face:Math.atan2(P.x-x,P.z-z)
    driver.angle+=Math.atan2(Math.sin(target-driver.angle),Math.cos(target-driver.angle))*(1-Math.exp(-dt*9))
    pose(driver,x,z,heightAt(D,x,z)+h,driver.angle,s.act?driver.ph||0:0,s.act?s.act.stride:0,s.act?s.act.run:0)
    struckPose(driver,s,now,dt)
   }else{
    driver.angle=yaw
    pose(driver,x,z,heightAt(D,x,z)+h-.26*(1-out),yaw,distance*4.55,stride,0,Math.max(0,1-Math.abs(t-1.02)*1.7))
    driver.g.rotation.x+=.39*(1-out)
   }
   if(driver.out&&driver.g.visible){const b=s&&s.busy,a=b&&s.act   // Andersson 0.63: föraren till de andra (bara när hen har klivit ur)
    brawlOut.dr=[x,heightAt(D,x,z)+h,z,driver.angle,b?(a?a.stride:0):stride,a?a.run:0,driver.hitAt||0,driver.hside||-1,driver.pu?driver.pu.t0:0,driver.pu?driver.pu.side:-1,driver.downAt||0,driver.gu||0]}
  }
  // Andersson 0.63: de andras utkastade förare: en egen gubbe per spelare, där och som hos dem
  {const now=performance.now(),list=now-brawlInAt<500?driversIn:[]
   for(const [who,b] of remoteDrivers)if(!list.some(d=>d[0]===who))b.g.visible=false
   for(const [who,x,y,z,yaw,stride,run,hit,hs,pu,ps,dn,gu] of list){
    let b=remoteDrivers.get(who);if(!b){b=person(4);b.g.visible=false;remoteDrivers.set(who,b)}
    const k=1-Math.exp(-dt*14),jump=!b.g.visible||Math.hypot(x-b.px,z-b.pz)>3
    const nx=jump?x:b.px+(x-b.px)*k,nz=jump?z:b.pz+(z-b.pz)*k
    b.ph=(b.ph||0)+(jump?0:Math.hypot(nx-b.px,nz-b.pz))*stepRate(run);b.px=nx;b.pz=nz;b.py=jump?y:b.py+(y-b.py)*k
    b.angle=jump?yaw:b.angle+Math.atan2(Math.sin(yaw-b.angle),Math.cos(yaw-b.angle))*(1-Math.exp(-dt*9))
    b.g.visible=Math.hypot(P.x-nx,P.z-nz)<140
    pose(b,nx,nz,b.py,b.angle,b.ph,stride,run)
    b.hitAt=hit;b.hside=hs;b.downAt=dn;b.pu=pu?{side:ps,t0:pu}:null
    struckPose(b,{hit:!!hit&&now-hit<HURT*1000,down:!!dn&&now-dn<4000,gu},now,dt)
   }}
  room.visible=!!P.shop&&!P.shopAt;{const n=performance.now();bubTick(Math.min(.1,(n-(bubTick.at||n))/1000));bubTick.at=n}
  if(P.wardrobeChange!==P.style||!P.style){
   for(let [m,i] of wardrobe){
    const c=(P.style||outfit)[i]
    m.visible=!!c;if(c)m.material.color.set(c)
   }
   for(const b of [player,rider]){printOn(b,P.style||outfit);hairOn(b,(P.style||outfit)[5],!!(P.style||outfit)[3])}   // Isak 0.58: trycken på merch-kläderna
   rider.sits=sailor.sits=true;for(const b of [player,rider,sailor])bodyOn(b,(P.style||outfit)[6]);P.langd=player.langd   // Andersson 1.33: kroppen från Azitas
   P.wardrobeChange=P.style
  }
  if(P.shop&&P.shopAt){   // William 0.239: man står i butiken på riktigt (butiker.js)
   const s=P.shopAt;player.g.visible=true;player.luft=false;player.g.scale.setScalar(1.035)
   pose(player,s.x,s.z,BUTIK.y,Math.PI/2-s.mot+P.turntable+.16,0,0,0);if(s.sitt)player.g.position.y+=emote(player,6,0)
   if(player.chair)player.chair.visible=false
   return
  }
  if(P.shop){
   player.g.visible=true;player.luft=false
   pose(player,0,0,400,P.turntable,0,0,0)
   // Andersson 1.33: man står på Azitas, och frisörstolen (William 0.99) står bredvid
   if(!player.chair){const c=player.chair=new T.Group();room.add(c);c.position.set(1.2,0,-.62);c.rotation.y=-.55
    piece(c,0,.76,.12,.62,.12,.66,0x2a2a2e);piece(c,0,1.25,-.2,.6,.9,.1,0x2a2a2e);piece(c,0,.38,.05,.12,.72,.12,0xb9bdc0);piece(c,0,.02,.05,.6,.04,.6,0xb9bdc0)
    for(const k of [-1,1])piece(c,k*.34,.98,.12,.07,.06,.55,0x2a2a2e)}
   player.chair.visible=!!P.salon
   return
  }
  if(player.chair)player.chair.visible=false
  globalThis.KVgubbe=player;globalThis.KVakare=rider;globalThis.KVsjoman=sailor   // Kevin 1.30: selfie på moppen och i båten
  const syns=!P.passenger&&!P.jet&&!P.golf&&!!P.park&&!P.foot&&!P.footMenu&&(!!P.junDown||(!P.eye||!!P.aerial)&&(!P.closeCam||!!P.aerial))&&!globalThis.KVBJ?.sitter&&!globalThis.KVLAG?.inreder&&!globalThis.KVLAG?.nara   // Filip 0.158: vid blackjackbordet sitter gubben på pallen (bjbord.js)
  player.syns=syns;player.g.visible=syns||!!P.park&&!P.passenger&&!!globalThis.KVselfie?.()   // Kevin 1.15: gubben ställs i ordning för selfien även i förstaperson
  if(P.rag)P.rag.sim.apply()
  else if(player.g.visible){
   let v=Math.hypot(P.vx,P.vz)
   player.luft=P.jumpY>(P.roofY||0)+.02
   pose(player,P.x,P.z,heightAt(D,P.x,P.z)+P.level+(P.jumpY||0),Math.PI/2-P.a,P.step,P.jumpY>(P.roofY||0)+.02?.35:Math.min(1,v*.66),Math.min(1,Math.max(0,(v-2.1)/3)))
   if(P.rull&&!P.swim)KVMANNE.rulla(player.g,(performance.now()-P.rull.t0)/1000,P.a-P.rull.a)   // Oskar: bara mannekängen rullar
   if(P.duckQ>.01&&!P.swim&&!KVMANNE.duck(player.g,P.duckQ)){const g=player.g,s=g.scale.y,q=P.duckQ,[ner,fram,lut]=KVduck(player,q,P.step,Math.min(1,v*.9)),y=heightAt(D,P.x,P.z)+P.level+(P.jumpY||0)   // Oskar 0.242
    g.rotation.x+=(lut-g.rotation.x)*q;g.position.y+=(y+ner*s-g.position.y)*q;g.position.x+=Math.cos(P.a)*fram*s*q;g.position.z+=Math.sin(P.a)*fram*s*q}
   // William 0.85: hoppat ur i farten: kullerbyttor runt magen, sedan platt på asfalten
   // William 1.03: simmar: liggande i vattenytan, crawl med armarna och fladdrande ben
   if(P.swim&&!(P.knock>0)){const g=player.g,ph=P.swimPh||0;g.rotation.set(1.38,Math.PI/2-P.a,0,'YXZ');g.position.y=(P.yta||0)-.06+Math.sin(ph*2)*.03
    for(const [arm,k,elbow] of player.arms){arm.rotation.x=-((ph+(k>0?Math.PI:0))%(2*Math.PI));arm.rotation.z=k*.15;elbow.rotation.x=-.25}
    for(const [hip,knee,k] of player.legs){hip.rotation.x=.25*Math.sin(ph*2.6+(k>0?Math.PI:0));knee.rotation.x=.15}
    player.head.rotation.x=-.9}
   if(Math.abs(player.g.scale.y-1.035)>.01)player.g.scale.setScalar(1.035)   // Kevin 1.11: ingen tillplattning längre (man ramlar i stället, emote 10)
   if(P.dack&&P.sits){const g=player.g;g.position.y-=.39+.9*((player.langd||1)-1);{const v=KVBAT.sate(),[a,b]=KVBAT.lut(v);g.rotation.set(a,Math.PI/2-v,b,'YXZ')};for(const [hip,knee] of player.legs){hip.rotation.x=-1.45;knee.rotation.x=1.45}for(const [arm,k,e] of player.arms){arm.rotation.x=P.sits===1?-1.05:-.35;e.rotation.x=P.sits===1?-.4:-.6}}   // William 0.180: sitter i båten
   if(P.bus){const g=player.g;g.position.y+=.36-.9*((player.langd||1)-1);for(const [hip,knee] of player.legs){hip.rotation.x=-1.45;knee.rotation.x=1.45}for(const [arm,k,e] of player.arms){arm.rotation.x=-.35;e.rotation.x=-.6}}   // William 0.92: sitter på bussen
   else if(P.bail&&P.bail.mild){const g=player.g;g.rotation.z+=.32;g.rotation.x-=.12}   // lutar sig i glidningen
   // Kevin 0.49: emote – avbryts när man går eller hoppar
   if(P.emote&&!(P.knock>0)&&(v>.4||P.jumpY>(P.roofY||0)+.02))P.emote=null
   if(P.emote)player.g.position.y+=emote(player,P.emote.id,(performance.now()-P.emote.t0)/1000,P.emote.langd)
   else phone(player,!!globalThis.KVP?.isOpen&&!globalThis.KVFISKE?.hand())   // Kevin 0.195: spöet först
   // Andersson 0.63: slag och träff
   if(P.punch)punch(player,P.punch.side,(performance.now()-P.punch.t0)/1000)
   if(P.getup){P.getup.t+=dt;const k=Math.min(1,P.getup.t/.85);P.getup.blend(k);if(k>=1)P.getup=null}   // William 0.145: reser sig efter ragdollen
   if(P.hurt&&!(P.knock>0))hurt(player,(performance.now()-P.hurt)/1000,P.hurtSide)
   globalThis.KVFISKE?.egen(player)   // William 0.160: fiskespöet
   globalThis.KVVAPEN?.egen(player);globalThis.KVMOT?.egen(player);globalThis.KVRPG?.egen(player);globalThis.KVPOLIS?.egen(player);globalThis.KVWATZ?.egen(player);globalThis.KVFOLK?.egen(player);globalThis.KVCORAL?.egen(player)   // Oskar 0.192
   // Andersson 1.41: polisens verktyg och handbojor
   player.g.visible=syns
  }
  {const n=performance.now();hoppa=n-sistGang>1500;sistGang=n;folkLyss()}
  AR.tick(P);manneTick(P)
  for(let w of walkers){
   if(w.fange&&w.rag){ragEnd(w);w.up=null}
   if(w.fange){AR.gom(w);globalThis.KVPOLIS.vandrare(w,{pose,emote},(x,z)=>heightAt(D,x,z),dt);continue}   // Andersson 1.41: gripen (polis.js)
   // Andersson 0.63: slåss någon annan med den här fotgängaren (och inte man själv)? Då står hen på samma plats på vägen som hos dem.
   // När det är slut går hen tillbaka till vägen härifrån, som hos dem.
   w.id??=walkers.indexOf(w)
   const rb=!w.mode&&performance.now()-brawlInAt<500?brawlIn.get(w.id):null
   if(rb){w.t=rb[1];w.rwas=true}
   else if(w.rwas){w.rwas=false;w.downAt=0;w.pu=null;if(w.ox||w.oz){w.mode='back';w.modeAt=performance.now()}}
   let {g,line,index,speed,t}=w,L=line.length,G=AR.lage(w),d=G.d,dold=AR.dold(w,G)&&!w.mode&&!w.rag
   line.at(d,HAR)
   let x=HAR[0],z=HAR[1],distance=Math.hypot(P.x-x,P.z-z)
   g.visible=distance<155&&!dold
   if(!g.visible&&!w.rag){ikapp(w,w.C,dt,false);AR.gom(w);w.angle=null;continue}
   const nar=distance<25;if(w.smatt&&w.nara!==nar){w.nara=nar;for(const m of w.smatt)m.visible=nar}
   line.at(Math.max(0,d-.5),BAK);line.at(Math.min(L,d+.5),FRAM)
   const u=BAK[0],v=BAK[1],a=FRAM[0],b=FRAM[1]
   const forward=Math.atan2(a-u,b-v),yaw=G.q.mot??(G.dir<0?forward+Math.PI:forward),sida=AR.sida(w,d)
   x+=sida*Math.cos(forward);z-=sida*Math.sin(forward)
   // Andersson 0.63: slagen fotgängare. Först tar de emot slaget (knuffen och steget bakåt, HURT s), sedan flyr de eller slår
   // tillbaka och går till sist tillbaka till sin väg (struck och brawl). Ligger ner om de fällts och vinkar inte på ett tag.
   const now=performance.now()
   if(w.goneUntil>now){g.visible=false;AR.gom(w);continue}   // William 0.89: överkörd i hög fart, kommer tillbaka om en stund
   const s=rb?remoteStruck(w,rb,x,z,now,dt):struck(w,P,x,z,now,dt),act=s.act,npcHit=s.hit,npcDown=s.down
   x=s.x;z=s.z
   // William 0.89: fotgängarna har en hitbox. Kör man på dem flyger de iväg och landar liggande. Över 60 km/h går de sönder
   // som en legogubbe: bitarna flyger, och det stänker rött på rutan.
   if(!rb&&!P.park&&!w.rag&&!P.craft){const sp=Math.hypot(P.vx,P.vz),c=Math.cos(P.a),si=Math.sin(P.a),dx=x-P.x,dz=z-P.z,f=dx*c+dz*si,r=dz*c-dx*si
    if(sp>2.2&&Math.abs(f)<2.35&&Math.abs(r)<1.15&&Math.abs(P.level||0)<1.5){
     if(sp*3.6>LEGO){splat(w,x,heightAt(D,x,z),z,P);folk('w',w.id,'bort',P,x,z);w.goneUntil=now+30000;g.visible=false;AR.gom(w);continue}
     w.mode=null;w.pu=null;w.kvx=w.kvz=0;throwBody(w,P,x,z);globalThis.KVhitPed?.(sp)}}
   if(w.rag){AR.gom(w)   // William 0.145: ragdoll
    if(w.dod&&now-w.dod>DODLIGGER*1000){ragEnd(w);w.up=null;w.fly=null;w.dod=0;w.ox=w.oz=0;w.mode=null;w.goneUntil=now+DODBORTA*1000;g.visible=false;continue}   // William 0.240
    const R=ragBody(w,dt);w.ox=(w.ox||0)+R.x-x;w.oz=(w.oz||0)+R.z-z;w.fly=1;w.downAt=0
    if(brawlOut.nb.length<4)brawlOut.nb.push([w.id,w.t,w.ox,w.oz,w.angle||0,0,0,0,-1,0,-1,now-1200,0])
    if(R.still>2.2&&!w.dod){w.angle=ragEnd(w);w.fly=null;w.mode='flee';w.modeAt=now+700;speak(w,pick(['Aj, aj, aj!','Är du blind eller?','Kör försiktigt, idiot!','Mitt ben!','Jag ringer polisen!']),2600)}
    continue}
   const parked=P.park||P,dy=AR.golv(w,x,z,d,heightAt(D,x,z))
   const blocked=Math.hypot(parked.x-x,parked.z-z)<3.05&&Math.abs(parked.level||0)<1.9
   // Oskar 0.204: de hälsar inte, utan går bara vidare. Står någon mitt framför stannar de tills det är fritt
   const an=rb||w.mode?null:nara(P,x,z),framfor=(X,Z)=>{const u=X-x,v=Z-z,f=u*Math.sin(yaw)+v*Math.cos(yaw);return f>0&&f<1.3&&Math.abs(u*Math.cos(yaw)-v*Math.sin(yaw))<.6}
   const vantar=!!G.dir&&!w.mode&&(P.park&&Math.abs(P.level)<1.5&&framfor(P.x,P.z)||!!an?.fot&&framfor(an.x,an.z))
   let pause=blocked||vantar||s.busy||!!w.fly||!!an&&!an.fot&&an.d<3.05
   if(!pause)ikapp(w,w.C,dt,true)
   let target=npcDown||npcHit&&Math.abs(w.hside)===2?w.angle??yaw:act?act.face:npcHit?Math.atan2(P.x-x,P.z-z):yaw
   w.angle=w.angle??target
   w.angle+=Math.atan2(Math.sin(target-w.angle),Math.cos(target-w.angle))*(1-Math.exp(-dt*9))
   let stride=act?act.stride:pause||!G.dir?0:Math.min(1,Math.abs(d-G.q.a)*2+.15,Math.abs(G.q.b-d)*2+.15)*(w.typ==='tvatta'?.4:1)
   pose(w,x,z,dy,w.angle,act?w.ph:t*(w.run?2.95:4.68)+index,stride,act?act.run:pause||!G.dir?0:w.run)
   AR.gor(w,G,!act&&!npcDown&&!npcHit&&!w.fly&&!w.mode,time,distance,dt,P)
   struckPose(w,s,now,dt)
   rise(w,dt)
   if(s.busy&&!rb&&brawlOut.nb.length<4)brawlOut.nb.push([w.id,w.t,w.ox||0,w.oz||0,w.angle,stride,act?act.run:0,w.hitAt||0,w.hside||-1,w.pu?w.pu.t0:0,w.pu?w.pu.side:-1,w.downAt||0,w.gu||0])   // Andersson 0.63: till de andra
  }
  bitsTick(dt);cyclistsTick(P,dt)
  gangTick(P,dt)   // Isak 0.66: kidsgänget
  glinTick(P,dt);sittTick(P,dt);butikTick(P,performance.now()/1000);hamnTick(P,dt);chatPlace()
  tallTick(P)   // Kevin 0.81: den långa mannen
 }
 const AV=avkast({D,heightAt,person,pose,ragStart:(b,o)=>{b.up=null;return b.rag=RAG.start(b,o)},ragBody,ragEnd,rise,splat,speak}),SJT=sjotrafik({T,scene,person,speak}),BARN=barn({T,scene,D,heightAt}),FLYG=trafikflyg({T,scene,cam:globalThis.KVcam})   // William 0.225
 fibernod({T,scene,D});kskfest({T,scene});bilsalong({T,scene});racescen({T,scene,mark:(x,z)=>heightAt(D,x,z)})   // William 0.227
 stensjohopp({T,scene,D})   // William 0.226
 return function animate(P,menu,t){
  stroll(P,P.day);skvattTick()
  let time=P.day
  const dt=Math.min(.5,Math.max(0,time-(TAG.dag??time)));TAG.dag=time;TAG.tick(P);AV.tick(Math.min(dt,.05));SJT.tick(P,dt);BARN.tick(P,Math.min(dt,.1));FLYG.tick()
  beacon.visible=Math.hypot(P.x-2165.94,P.z+493.87)<530
  if(beacon.visible){
   let bearing=(Math.atan2(2165.94-P.x,P.z+493.87)*180/Math.PI+360)%360
   const color=bearing<52||bearing>277?0x344653:bearing<96.1?0x57f899:bearing<204.1?0xfffee4:bearing<232?0xff4539:bearing<258.3?0x57f899:bearing<265.3?0xfffee4:0xff4539
   lens.material.color.set(time%3<1.5?color:0x344653)
  }
  KVBAT.rita(T,scene,dt)   // William 0.180
  for(let q of boats){const {g,r,i}=q;q.pos=null;if(KVBAT.tagen(q.bat)){g.visible=false;continue}
   let theta=(time*(i%2?16:9)+[507,145,307,211,825,507][i])% (2*r.length),dir=theta>r.length?-1:1,d=dir<0?2*r.length-theta:theta
   let [x,z]=r.at(d)
   if(!(g.visible=Math.hypot(x-P.x,z-P.z)<540))continue
   let [u,v]=r.at(d-dir*4),[m,n]=r.at(d+dir*4)
   if(q.bat)q.pos={x,z,a:Math.atan2(n-v,m-u)}
   if(!q.folk)q.folk=(q.bat?[[.55,1.05,2.2],[-.55,1.05,1.75]]:[]).map(([x,y,z],k)=>{const b=person(640+i*3+k);b.g.position.set(x,y-.79,z);b.g.rotation.y=Math.PI;for(const [hip,knee,s] of b.legs){hip.rotation.set(-1.5,0,s*.06);knee.rotation.x=1.2}for(const [arm,,e] of b.arms){arm.rotation.set(-.6,0,0);e.rotation.x=-.4}b.g.scale.setScalar(.92);g.add(b.g);return b})   // William 0.236: folk ombord
   const SJ=globalThis.KVSJO,A=Math.atan2(n-v,m-u),s=SJ?.pa?SJ.flyt(x,z,A,q.bat?7:3.3,q.bat?2.4:1.3):{y:0,stamp:0,rull:0},w=SJ?.gung()??1   // Oskar: följer vågorna
   SJ?.bat(x,z,A,q.bat?7:3.3,q.bat?2.4:1.3,i%2?16:9)
   g.position.set(x,.065+.042*w*Math.sin(time*4+i)+s.y,z)
   g.rotation.set(.03*w*Math.sin(time*3)+s.stamp,-A-Math.PI/2,.055*w*Math.sin(time*2.7)-s.rull,'YXZ')
  }
  for(let {g,wings,i} of birds){
   let a=t*.076+i*1.618,r=65+7*(i%8)
   g.position.set(P.x+r*Math.cos(a),23+P.level+7*Math.sin(t*.23+i)+i%4*3+heightAt(D,P.x,P.z),P.z+r*Math.sin(a))
   g.rotation.y=-a-Math.PI
   for(let [m,s] of wings){
    let ang=.54*Math.sin(t*7+i)*Math.max(0,Math.cos(t+i))+.13
    m.rotation.z=s*ang;m.position.y=.53*Math.sin(ang);g.children[s<0?2:4].position.y=1.04*Math.sin(ang)
   }
  }
  gull.visible=!!P.bird&&!P.splash&&!menu;feathers.visible=gull.visible&&P.bird>1.17
  if(gull.visible){
   let u=P.bird-1.17,d=Math.max(0,-u),v=Math.max(0,u),a=P.a
   let f=1.07+26*d-12*v,r=-.27+4*d-7*v
   let h=heightAt(D,P.x,P.z)+P.level+1.35*P.spec[9]
   gull.position.set(P.x+Math.cos(a)*f-Math.sin(a)*r,h+5*d*d+v*9,P.z+Math.sin(a)*f+Math.cos(a)*r)
   gull.rotation.y=-a-Math.PI/2
   for(let i of [2,3])gull.children[i].rotation.z=(i===2?-1:1)*.52*Math.sin(P.bird*17)
   feathers.position.set(P.x,h,P.z);feathers.rotation.y=-a-Math.PI/2
   feathers.children.forEach((m,i)=>{m.position.set(-.21+Math.sin(i*3.7)*v*4,v*(2+i%4)-v*v*3,-1+v*(.65+i%3));m.rotation.x=v*9+i})
  }
  splash.visible=!!P.splash
  if(P.splash){
   splash.position.set(P.x,P.yta||0,P.z)
   plaskSteg(splash,P.splash)
  }
 }
 // Kevin 0.156: vattnet stänker för alla när någon kör i
 function plaskSteg(g,tt){
   g.children.forEach((m,i)=>{
    let t=tt-.12-(i%6)*.075,v=3+i%11*.56,r=.7+t*(1.34+i%9*.6),a=i*2.4
    m.visible=t>=0&&t<1.78
    let h=Math.max(.08,v*t-6*t*t)
    m.position.set(r*Math.cos(a),h,r*Math.sin(a));m.scale.set(.36+(i%3)*.14,h>.1?.77:.12,.48)
   })
 }
}
