import {deck,trafficRoad} from './terrain.js'
import {LACKER,lackAv} from './lacker.js'   // William 0.238
import {RB1} from './livery.js'
import {VERK,trimma} from './verkstad.js'   // William 0.222
import {BILPRIS as PRIS,BILRACE,RACE} from './racing.js'   // William 0.221
export const vehicles=[
 ['Sund 56','Sport • balanserad',10.7,175,1,1,1,1,1,1,1],
 ['Pilen RS','Sportbil • 280 km/h, rollbur',19.5,280,.93,1.35,1.08,.72,1,1,1],
 ['Viken 4×4','Pickup • terräng, högt grepp på gräs',8.9,148,1.02,.16,.9,1.18,1.16,1.25,1.04],   // Kevin 1.15: pickup från Blender, lite längre och smalare
 ['Gnistan','Drift • väldigt lätt att drifta',11.6,172,1.02,.82,1.34,.9,.93,1,.97],
 ['Sidvind GT','Elbil • snabbast från start, 240 km/h',31,240,1.3,1.06,1.15,.88,1.01,.96,1.02],   // Kevin 0.43: elbil – starkast acceleration men lägre toppfart än Pilen RS. Kevin 0.45: ännu snabbare (31) och mycket bättre grepp (1.3)
 ['Mälaren XL','Bärgningsbil • lasta upp andra fordon på flaket',7.6,124,1.12,.4,.68,1.2,2.124,1.829,1.416],
 ['Sund WR','Rally • grym i terräng, 178 km/h',16.5,178,1.2,.08,1.12,.85,1,1,1],   // Kevin 1.20: rallybil från Blender, lägre toppfart men bäst av alla utanför vägen
 ['Bryggan V8','Pickup • stark och bakhal',12.6,184,.91,.39,.91,1.16,1.16,1.18,1.075],
 ['Lastbil','Lastbil med släp • tung och lång',6.4,92,1.12,.3,.52,1.25,2.25,1.75,1.3],
 ['Tjuren V12','Supersportbil • V12 i mitten, 290 km/h',21,290,1.02,1.45,1.06,.66,1,1,1],   // Filip 1.42: snabbare än Pilen RS på raksträckan, sämst av alla på gräs
 ['Lindströms skåpbil','Skåpbil • luktar lite fisk',10.4,158,1.04,.34,.86,1.18,1.16,1.2,1.04],   // William 0.180: fås av ett achievement
 ['Horisont GT','Sportbil • rak sexa med dubbelturbo, fyrhjulsdrift',18.6,268,1.12,.82,1.1,.8,1,1,1]   // Filip 0.189: köps, fäster bättre än Pilen RS och Tjuren
]
export function garage(P,ui){
 let palette=['#ed3925','#fab623','#c4fc37','#28c7b2','#2964d8','#a47aea','#f07db0','#f0f3f5','#37404f','#141722']
 let pref={}
 try{pref=JSON.parse(localStorage.getItem('kvd.garage'))||{}}catch{}
 P.model=Number.isInteger(pref.id)&&vehicles[pref.id]?pref.id:0
 P.tint=/^#[0-9a-f]{6}$/i.test(pref.color)?pref.color:palette[0]
 P.reg=String(pref.reg||'KVD 056').slice(0,9)
 P.orbit=0;P.look=0
 const finishes=Object.assign({6:'#2055cd',7:'#d87632'},pref.finishes||{})
 // Kevin 0.43: Sidvind GT är låst tills man har kommit upp i fartkameran. William 1.07: 270 km/h, achievementet Fartdåre
 // Filip 1.42: Tjuren V12 köps för pengarna i plånboken (PRIS: bil -> kronor). Köpet sparas i kvd.bilar och gäller för alltid.
 // William 0.144: köpen ligger i kvd.kopta. De låg i kvd.bilar, där game.js sparar bilar man lämnat, så köpet skrevs över.
 const kopta=new Set();for(const k of ['kvd.kopta','kvd.bilar'])try{for(const i of JSON.parse(localStorage.getItem(k)||'[]'))if(typeof i==='number'&&PRIS[i])kopta.add(i)}catch{}
 if(kopta.size)try{localStorage.setItem('kvd.kopta',JSON.stringify([...kopta]))}catch{}
 const kronor=()=>globalThis.KVCASH?.get()??(()=>{try{const v=localStorage.getItem('kvd.pengar');return v===null?500:Math.max(0,Math.floor(+v)||0)}catch{return 0}})()
 // William 0.221: alla bilar utom Sund 56 köps eller låses upp. Köpta bilar har man kvar för alltid. sparr = det som måste vara klart innan man får köpa
 const radarOk=()=>(parseInt(localStorage.getItem('kvd.radar56'))||0)>=270||!!globalThis.KVachHas?.('speed')
 const sparr=i=>i===4&&!radarOk()?'270 km/h i fartkameran':RACE.lv<(BILRACE[i]||0)?'racinglevel '+BILRACE[i]+' (du har '+RACE.lv+')':''
 function kop(i){
  if(sparr(i)||kronor()<PRIS[i]||!globalThis.KVCASH){locks();return false}
  KVCASH.add(-PRIS[i]);kopta.add(i)
  try{localStorage.setItem('kvd.kopta',JSON.stringify([...kopta]));localStorage.setItem('kvd.pengar',String(KVCASH.get()))}catch{}
  locks();return true
 }
 const open=i=>PRIS[i]?kopta.has(i):i===8?globalThis.KVTJANST.niva('last')>1:i===10?!!globalThis.KVachHas?.('fiskopedia')||(()=>{try{return JSON.parse(localStorage.getItem('kvd.ach')||'[]').includes('fiskopedia')}catch{return false}})():i===0
 // William 1.07: Coral Ivory-lacken (orangeröd med "Coral Ivory" på sidan), bara till Pilen RS, låst tills man landat på båten
 const CORAL='#ff5a2d',coralOk=()=>!!globalThis.KVachHas?.('coral')||(()=>{try{return JSON.parse(localStorage.getItem('kvd.ach')||'[]').includes('coral')}catch{return false}})()
 // Kevin 1.40: ICA-lacken. Pilen RS: handla för 1000 kr på ICA. Lastbilen: kör 10 leveranser
 const ICARED='#e2001a',ICAKRAV={1:'ica',8:'icalast'},icaBil=()=>!!ICAKRAV[P.model],icaOk=()=>{const k=ICAKRAV[P.model];return !!k&&(!!globalThis.KVachHas?.(k)||(()=>{try{return JSON.parse(localStorage.getItem('kvd.ach')||'[]').includes(k)}catch{return false}})())}
 // William 0.226: himmelslacken till Pilen RS, låst tills man har klarat ett achievement
 const FAGEL='#6fc3f7',fagOk=()=>!!globalThis.KVachHas?.('fageln')||(()=>{try{return JSON.parse(localStorage.getItem('kvd.ach')||'[]').includes('fageln')}catch{return false}})()
 // Isak 0.167: RB1-liveryn (livery.js), till alla bilar. Låst tills man har dansat hemma hos Isak
 const rbOk=()=>!!globalThis.KVachHas?.('isak')||(()=>{try{return JSON.parse(localStorage.getItem('kvd.ach')||'[]').includes('isak')}catch{return false}})()
 if(!open(P.model)){P.model=0;P.tint=finishes[0]||palette[0]}
 let buttons=vehicles.map(([name,desc],i)=>{
  let b=document.createElement('button')
  b.innerHTML='<strong>'+name+'</strong><span>'+desc+'</span>'
  b.onclick=()=>{
   if(!open(i))return   // William 0.229: bilarna köps i Bilsalongen (bilhall.js)
   finishes[P.model]=P.tint
   P.model=i;P.tint=finishes[i]||P.tint;change()
  }
  ui('models').append(b);return b
 })
 // William 0.169: tjänstens bilar, i samma lista. Tryck på en upplåst så kör man ut med den direkt.
 const TJ=globalThis.KVTJANST,tjKnapp=[...TJ.taxi,...TJ.last].map(id=>{const b=document.createElement('button');b.innerHTML='<strong>'+TJ.spec[id][0]+'</strong><span></span>'
  b.onclick=()=>{if(!TJ.oppen(id))return;ui('done').onclick();if(!globalThis.KVtjanstUt?.(id)){ui('garage').hidden=false;ui('intro').hidden=true;P.garage=true}}
  ui('models').append(b);return [id,b]})
 function tjanstLocks(){for(const [id,b] of tjKnapp){const l=!TJ.oppen(id);b.classList.toggle('locked',l);b.querySelector('span').textContent=l?'🔒 '+TJ.krav(id):TJ.spec[id][1]+' · kör ut'}}
 let swatches=palette.map((color,i)=>{
  let b=document.createElement('button');b.style.background=color;b.title=['Röd','Gul','Lime','Turkos','Blå','Lila','Rosa','Vit','Grå','Svart'][i]
  b.onclick=()=>{P.tint=color;change()};ui('swatches').append(b);return b
 })
 const coralBtn=document.createElement('button');coralBtn.className='coral';coralBtn.style.background='linear-gradient(160deg,'+CORAL+' 45%,#fff3e2 45% 53%,#14263a 53%)';coralBtn.textContent='CI'
 coralBtn.onclick=()=>{if(!coralOk()||P.model!==1)return;P.tint=CORAL;change()};ui('swatches').append(coralBtn)
 const icaBtn=document.createElement('button');icaBtn.className='coral';icaBtn.style.background='linear-gradient(160deg,'+ICARED+' 55%,#fff 55%)';icaBtn.textContent='ICA'
 const icaText=()=>{icaBtn.title=icaOk()?'ICA Nära Bron':P.model===8?'🔒 Låst · kör 10 leveranser med lastbilen ('+(globalThis.KVleveranser?.()||0)+' av 10)':'🔒 Låst · handla för totalt 1000 kr på ICA ('+(globalThis.KVica?.()||0)+' kr hittills)'};icaBtn.onpointerenter=icaText
 icaBtn.onclick=()=>{if(!icaOk()||!icaBil())return;P.tint=ICARED;change()};ui('swatches').append(icaBtn)
 const fagBtn=document.createElement('button');fagBtn.className='coral';fagBtn.style.background='radial-gradient(circle at 34% 62%,#fff 24%,transparent 25%),radial-gradient(circle at 60% 52%,#fff 28%,transparent 29%),'+FAGEL;fagBtn.setAttribute('aria-label','Fågeln')
 fagBtn.onclick=()=>{if(!fagOk()||P.model!==1)return;P.tint=FAGEL;change()};ui('swatches').append(fagBtn)
 // William 0.238: lackerna man får av achievements (lacker.js)
 const achOk=k=>!!globalThis.KVachHas?.(k)||(()=>{try{return JSON.parse(localStorage.getItem('kvd.ach')||'[]').includes(k)}catch{return false}})()
 const lackBtn=LACKER.map(l=>{const b=document.createElement('button');b.className='coral';b.style.background=l.knapp;b.setAttribute('aria-label',l.namn);b.onclick=()=>{if(!achOk(l.ach)||P.model!==1)return;P.tint=l.c;change()};ui('swatches').append(b);return [l,b]})
 const rbBtn=document.createElement('button');rbBtn.className='coral';rbBtn.style.background='url(marken/rb1.png) center/84% no-repeat '+RB1;rbBtn.setAttribute('aria-label','RB1')
 rbBtn.onclick=()=>{if(!rbOk())return;P.tint=RB1;change()};ui('swatches').append(rbBtn)
 // William 0.221: den personliga bilen = den man senast ringde Micke efter. Den står på ICA-parkeringen när man börjar. Aldrig ringt: Sund 56
 let personlig=0;try{const v=parseInt(localStorage.getItem('kvd.personlig'));if(vehicles[v]&&open(v))personlig=v}catch{}
 const valj=i=>{if(!open(i))return false;if(P.model!==i){finishes[P.model]=P.tint;P.model=i;P.tint=finishes[i]||palette[0];change()}return true}
 // Hemlis: svart Pilen RS går lite bättre (1 % fart och acceleration, 10 % grepp och terräng). Visas inte i statsen.
 const spec=(m,tint)=>{const v=trimma(vehicles[m]||vehicles[0],m);return m===1&&tint.toLowerCase()==='#141722'?Object.assign([...v],{2:v[2]*1.01,3:v[3]*1.01,4:v[4]*1.1,5:v[5]*.9}):v}
 let egen=null   // Kevin 0.183: min egen bil, som den ser ut i garaget. Den ändras aldrig av bilar man lånar
 function change(){
  if(P.fram)return
  const v=trimma(vehicles[P.model],P.model)
  P.spec=spec(P.model,P.tint)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===P.model))
  swatches.forEach((b,i)=>b.setAttribute('aria-pressed',P.tint===palette[i]))
  if(P.model!==1&&P.tint===CORAL||P.tint===FAGEL&&(P.model!==1||!fagOk())){P.tint=palette[0]}
  fagBtn.hidden=P.model!==1;fagBtn.classList.toggle('locked',!fagOk());fagBtn.setAttribute('aria-pressed',P.tint===FAGEL);fagBtn.title=fagOk()?'Fågeln':'🔒 Låst · hemligt achievement'
  {const l=lackAv(P.tint);if(l&&(P.model!==1||!achOk(l.ach)))P.tint=palette[0]}
  for(const [l,b] of lackBtn){const ok=achOk(l.ach);b.hidden=P.model!==1;b.classList.toggle('locked',!ok);b.setAttribute('aria-pressed',P.tint===l.c);b.title=ok?l.namn:'🔒 Låst · hemligt achievement'}
  if(P.tint===ICARED&&!(icaBil()&&icaOk()))P.tint=palette[0]
  icaBtn.hidden=!icaBil();icaBtn.classList.toggle('locked',!icaOk());icaBtn.setAttribute('aria-pressed',P.tint===ICARED)
  icaText()
  if(P.tint===RB1&&!rbOk())P.tint=palette[0]
  rbBtn.classList.toggle('locked',!rbOk());rbBtn.setAttribute('aria-pressed',P.tint===RB1);rbBtn.title=rbOk()?'RB1':'🔒 Låst · åk hem till Isaks stuga och dansa'
  coralBtn.hidden=P.model!==1;coralBtn.classList.toggle('locked',!coralOk());coralBtn.setAttribute('aria-pressed',P.tint===CORAL)
  coralBtn.title=coralOk()?'Coral Ivory':'🔒 Låst · landa bilen på Coral Ivory (achievementet Ombord!)'
  ui('color').value=P.tint
  ui('stats').innerHTML=[['Toppfart',Math.min(100,v[3]/3.1),v[3]+' km/h'],['Acceleration',Math.min(100,v[2]*5.6)],['Väggrepp',Math.min(100,v[4]*82)],['Terräng',100-v[5]*61]].map(([label,score,n])=>'<div>'+label+'<i style="--pct:'+score+'%"></i>'+(n||'')+'</div>').join('')
  ui('garageBtn').textContent='Garage · '+v[0]
  ui('garNamn').innerHTML='<strong>'+v[0]+'</strong><span>'+v[1]+'</span>'
  P.warp=true
  if(open(P.model))egen={id:P.model,color:P.tint,reg:P.reg}
  if(open(P.model))try{localStorage.setItem('kvd.garage',JSON.stringify({finishes,color:P.tint,id:P.model,reg:P.reg}))}catch{}   // Filip 0.161: en bil man tagit men inte äger sparas inte som ens egen
 }
 ui('color').oninput=e=>{P.tint=e.target.value;change()}
 ui('plate').value=P.reg
 ui('plate').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9ÅÄÖ ]/g,'').slice(0,9);P.reg=e.target.value.trim()||'KVD 056';change()}
 // Kevin 1.22: två steg (bilmodell, sedan färg/tillval/skylt) och en ruta där man snurrar på bilen. P.gar läses av kameran i world.js.
 P.gar={yaw:.6,tilt:.2,zoom:1,auto:true,goal:null}
 VERK.init({P,byt:change})
 {const box=ui('garCar'),G=P.gar,ptr=new Map();let pinch=0
  box.onpointerdown=e=>{if(VERK.rullar){VERK.hoppa();return}if(e.target.closest('button'))return;box.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;G.auto=false;G.goal=null}
  box.onpointermove=e=>{const p=ptr.get(e.pointerId);if(!p)return
   if(ptr.size===1){G.yaw+=(e.clientX-p[0])*.009;G.tilt=Math.max(.03,Math.min(1.35,G.tilt+(e.clientY-p[1])*.006))}
   p[0]=e.clientX;p[1]=e.clientY
   if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)G.zoom=Math.max(.7,Math.min(2.2,G.zoom*d/pinch));pinch=d}}
  box.onpointerup=box.onpointercancel=e=>{ptr.delete(e.pointerId);pinch=0}
  box.addEventListener('wheel',e=>{e.preventDefault();G.zoom=Math.max(.7,Math.min(2.2,G.zoom*Math.exp(-e.deltaY*.0011)))},{passive:false})
  ui('garVy').onclick=e=>{const b=e.target.closest('button');if(b){G.goal=+b.dataset.v;G.auto=false}}}
 ui('garageBtn').onclick=()=>{locks();change();ui('plate').value=P.reg;Object.assign(P.gar,{yaw:.6,tilt:.2,zoom:1,auto:true,goal:null});ui('garage').hidden=false;ui('intro').hidden=true;P.garage=true;P.warp=true;VERK.oppna()}
 function locks(){tjanstLocks();buttons.forEach((b,i)=>{const l=!open(i)
  if(PRIS[i]){const kr=kronor(),sp=sparr(i),rad=!sp&&kr>=PRIS[i];b.classList.toggle('locked',l);b.title=l?'Kostar '+PRIS[i]+' kr. Du har '+kr+' kr':''
   b.querySelector('span').textContent=!l?vehicles[i][1]:sp?'🔒 '+PRIS[i]+' kr · kräver '+sp:'🔒 '+PRIS[i]+' kr · '+(rad?'köp den i Bilsalongen':'du har '+kr+' kr');return}
  if(i===10){b.classList.toggle('locked',l);b.classList.toggle('kontur',l);b.title=l?'Låst':'';b.querySelector('strong').innerHTML=l?'<svg viewBox="0 0 120 50"><path d="M3 40V27q1-4 6-5l14-4L39 5q3-3 8-3h64q5 0 5 5v33h-8a10 10 0 0 0-20 0H36a10 10 0 0 0-20 0z"/><circle cx="26" cy="41" r="7.500"/><circle cx="98" cy="41" r="7.500"/></svg>???':vehicles[i][0];b.querySelector('span').textContent=l?'🔒 Klara ut Fiskopedia':vehicles[i][1];return}   // William 0.180: bara konturen syns
  b.classList.toggle('locked',l);const krav='klara 5 lastbilsuppdrag för Olles åkeri';b.title=l?'Låst · '+krav:'';const sp=b.querySelector('span');if(l)sp.textContent='🔒 Låst · '+krav;else sp.textContent=vehicles[i][1]})}
 globalThis.KVGARAGE={spec,valj,open,kop,sparr,get personlig(){return personlig},mina:()=>vehicles.map((v,i)=>({i,n:v[0],c:i===P.model&&!P.fram?P.tint:finishes[i]||palette[0]})).filter(q=>open(q.i)),
  personligBil(i){personlig=i;try{localStorage.setItem('kvd.personlig',String(i))}catch{}},refresh(){locks();if(!P.fram&&!P.loan&&!P.small)change()}}
 // Filip 0.161: tillbaka till bilen man själv har valt i garaget (tillEgen i game.js)
 globalThis.KVegenBil=()=>{const q=egen
  if(!q||!vehicles[q.id]||!open(q.id))return false
  P.model=q.id;P.tint=/^#[0-9a-f]{6}$/i.test(q.color)?q.color:palette[0];P.reg=String(q.reg||'KVD 056').slice(0,9);const sp=P.spec,w=P.warp;change();P.warp=w;if(P.loan){P.loan.spec=P.spec;P.spec=sp}else if(P.small){P.regular=P.spec;P.spec=sp}return true}
 locks()
 ui('done').onclick=()=>{   // William 0.234: Lämna verkstan. Sitter det något på bilen som inte är köpt frågar vi först
  if(!P.garage)return;if(VERK.rullar&&!P.gar.tvinga)return VERK.hoppa()
  if(VERK.prov&&!P.gar.tvinga&&globalThis.KVfraga)return KVfraga('LÄMNA VERKSTAN?','Är du säker på att du vill lämna verkstan utan att det sparas? Du har inte köpt '+VERK.prov+'.','Lämna utan att köpa','Stanna kvar',()=>{P.gar.tvinga=true;ui('done').click()})
  P.gar.tvinga=false;VERK.stang();ui('plate').value=P.reg;ui('garage').hidden=true;ui('intro').hidden=false;P.garage=false;P.warp=true}
 change();valj(personlig)
}
export function points(){
 let best=0
 try{best=Number(localStorage.getItem('kvd.record'))||0}catch{}
 let s={total:0,best,raw:0,mult:1,time:0,tag:'',lock:0,drift:0,fast:0,toast:0,bestDrift:0}
 try{s.bestDrift=Math.max(0,Math.floor(Number(localStorage.getItem('kvd.drift'))||0))}catch{}
 function clear(){s.raw=s.time=s.fast=s.drift=0;s.mult=1}
 function crash(){
  if(s.raw){s.tag='Kedja bruten';s.toast=1.2}
  clear();s.lock=1.15
 }
 function add(tag,amount){
  if(s.lock>0)return
  if(s.time>0)s.mult=Math.min(5,s.mult+.25)
  s.raw+=amount;s.tag=tag+'  +'+amount;s.toast=0;s.time=3.3
 }
 function tick(P,cars,dt,asphalt,D){
  let speed=Math.hypot(P.vx,P.vz),co=Math.cos(P.a),si=Math.sin(P.a)
  s.lock-=dt;s.toast-=dt
  if(s.time>0&&(s.time-=dt)<=0){
   let gained=Math.round(s.raw*s.mult);s.total+=gained;s.tag='+'+gained+' poäng';s.toast=1.65
   // William 0.75: bästa enskilda driften (score på poängtavlan) sparas för sig
   if(gained>s.bestDrift){s.bestDrift=gained;try{localStorage.setItem('kvd.drift',gained)}catch{}}
   if(s.total>s.best){s.best=s.total;try{localStorage.setItem('kvd.record',s.best)}catch{}}
   clear()
  }
  if(P.slip&&speed>7&&P.slide>.19){
   s.drift+=dt
   if(s.drift>.42){add(P.slide>.57?'Långsladd':'Sladd',Math.round(25+speed*2.7*P.slide));s.drift=0}
  }else s.drift=0
  if(asphalt&&speed>30&&!P.slip){s.fast+=speed*dt;if(s.fast>106){add('Full fart',105);s.fast=0}}else s.fast=0
  for(let o of cars){
   if(o.cool>0||s.lock>0){o.pass=null;continue}
   let dx=o.x-P.x,dz=o.z-P.z
   if(Math.abs(dx)>24||Math.abs(dz)>24||(D&&Math.abs(deck(D,trafficRoad(o),o.x,o.z)-P.level)>1.65)){o.pass=null;continue}
   let side=Math.abs(dz*co-dx*si),f=dx*co+dz*si
   let relative=P.vx*co+P.vz*si-o.speed*Math.cos(o.a-P.a)
   if(speed<11||relative<5||side>6||Math.abs(Math.cos(o.a-P.a))<.75){o.pass=null;continue}
   if(!o.pass&&f>4.9&&f<20)o.pass={gap:Infinity}
   if(!o.pass)continue
   if(Math.abs(f)<2.05)o.pass.gap=Math.min(o.pass.gap,side-1.88)
   if(f< -5){
    let gap=o.pass.gap
    if(gap>=0&&gap<1.6)add(gap<.52?'Hårsmån':'Near miss',gap<.52?450:250)
    o.pass=null
   }
  }
 }
 return {s,tick,clear,crash}
}
