// Oskar 0.192: biljardbordet i lokalen på Stensjöpärlan: bordet, kulorna, kön, kameran, rutan och pengarna. Reglerna och fysiken står i biljardregler.js.
// Man ställer sig vid bordet med E. Då kan man öva själv eller bjuda upp till match, med eller utan insats. Vinnaren tar bådas insatser.
// handelser.js bygger lokalen och ropar på bygg, label och satt. world.js ropar på kamera, pack och unpack. Bordets x = rummets u, bordets y = rummets v.
import * as T from './three.js'
import {bord,okPlats,grupp,HL,HW,R,HOG,SID,HAL,LINJE,FOT,E4,RAM,TUR,INSATSER} from './biljardregler.js'
const {PI,sin,cos,min,max,abs,atan2,hypot,floor,round,sqrt}=Math
const DUK=.8,FARG=['#f6f3ea','#f2b90f','#1d4fb8','#d2281e','#5a2a86','#ee6b14','#137a43','#7c1a1f','#17181b']
const kr=n=>n.toLocaleString('sv-SE')+' kr',kassa=()=>globalThis.KVCASH?.get()??0,nu=()=>globalThis.KVM?.now?.()??Date.now(),X=()=>globalThis.KVM?.x
const jag=()=>X()?.me||'jag',B=bord(nu),fri=q=>q.replace(/[<>&"]/g,'')
let gammal=false,A=null,G=null,V=null,mitt=[0,0,0],med=null,resa=null   // med: jag står vid bordet
const vard=()=>!globalThis.KVM?.isGuest||gammal
const L={r:0,inne:0,klar:true,vann:0}   // min insats: runda, hur mycket som är draget ur plånboken, om den är avräknad
const min_=()=>B.plats(jag()),minTur=()=>B.S.p==='spel'&&min_()===B.S.tu&&min_()>=0

// ---------------------------------------------------------------- nätet: värden kör bordet
function gor(vad,...a){
 if(vard())B.gor(jag(),X()?.name||'Du',vad,a)
 else X().send(X().host,'blj',JSON.stringify([vad,...a]))}
let kopplad=false,idNu='jag',sist='',sistT=0
function koppla(){
 const x=X();if(kopplad||!x?.on)return;kopplad=true
 x.on(d=>{let a
  if(d.k==='bljs'){try{a=JSON.parse(d.text)}catch{return}   // motståndaren siktar: [vinkel, x, y]
   if(Array.isArray(a)&&B.S.s[B.S.tu]?.id===d.from&&a.every(Number.isFinite))annan={v:a[0],x:max(-HL,min(HL,a[1]/E4)),y:max(-HW,min(HW,a[2]/E4)),t:performance.now()};return}
  if(d.k==='bljr'){const n=INSATSER.includes(+d.text)?+d.text:0;if(performance.now()-ropT>15000){ropT=performance.now();globalThis.notify?.(String(d.name).slice(0,24)+' vill spela biljard'+(n?' om '+kr(n):'')+' · lokalen på Stensjöpärlan')}return}
  if(d.k!=='blj'||!vard()||d.to!==x.me)return
  try{a=JSON.parse(d.text)}catch{return}
  if(Array.isArray(a)&&typeof a[0]==='string')B.gor(d.from,String(d.name).slice(0,24),a[0],a.slice(1,9))})}
let annan=null,ropT=-1e9,ropat=0,sagt=0,skickat=''
const betala=n=>{if(n)globalThis.KVCASH?.add(n)}
// plånboken följer bordet: insatsen dras när matchen börjar, och vinnaren får bådas
function kassan(){
 const S=B.S,i=min_()
 if(L.r!==S.r&&!L.klar){betala(L.inne);L.klar=true;globalThis.notify?.('Biljarden avbröts · du fick tillbaka '+kr(L.inne))}
 if(i>=0&&S.kr&&!S.ova&&(S.p==='spel'||S.p==='rull')&&L.r!==S.r){L.r=S.r;L.inne=S.kr;L.klar=false;L.vann=0;betala(-S.kr)}
 if(S.p==='slut'&&L.r===S.r&&!L.klar){L.klar=true;L.vann=S.v===i?1:-1;if(S.v===i)betala(2*L.inne)}}
let hordes=0,hadeNat=false   // hordes: när värden senast skickade bordet
function puls(){
 if(!globalThis.KVCASH)return
 koppla();const id=jag();if(id!==idNu){if(hadeNat&&id==='jag'&&B.S.s[0]&&B.S.s[1])B.avbryt();B.namn(idNu,id);idNu=id}hadeNat=id!=='jag'
 if(vard()){const x=X(),l=[{id,name:x?.name||'Du'},...(x?.list||[]).filter(o=>o.id!==id)];try{B.tick(l)}catch(e){console.warn('Biljarden började om',e);B.avbryt()}}
 else if(!L.klar&&performance.now()-hordes>25000)B.avbryt()   // värden är borta och ingen tog över: matchen avbryts och insatsen kommer tillbaka
 kassan()
 if(med&&minTur()&&!B.S.ova&&performance.now()-sagt>380){const m=B.S.s[1-min_()],c=vita(),s=JSON.stringify([round(med.v*1e3)/1e3,round(c[0]*E4),round(c[1]*E4)]);if(m&&s!==skickat&&X()?.me){sagt=performance.now();skickat=s;X().send(m.id,'bljs',s)}}}
setInterval(puls,100)

// ---------------------------------------------------------------- vid bordet
const P=()=>A.P,runt=(x,z)=>max(abs(x-mitt[0])-1.3,abs(z-mitt[2])-.74)
function label(){
 if(!G||med||runt(P().x,P().z)>.95)return ''
 const S=B.S;if(S.p==='fri')return 'Spela biljard'
 if(S.p==='bjud'&&min_()<0)return 'Möt '+S.s[0]?.n+' i biljard'+(S.kr?' om '+kr(S.kr):'')
 return min_()>=0?'Fortsätt spela biljard':'Titta på biljarden'}
function satt(){
 if(!G||med)return false
 A.las?.();A.stanna();P().casino=true
 med={gick:{x:P().x,z:P().z,a:P().a},v:0,lut:.32,ovan:false,ladd:0,lagt:null,sx:0,sy:0,t:0,kam:null};resa=null;ruta='';V.fas=''
 hud.hidden=false;document.body.classList.add('biljard');globalThis.KVP?.close?.();return true}
function ga(){
 if(!med)return
 if(min_()>=0)gor('res')
 const S=B.S;if(L.r===S.r&&!L.klar&&S.p!=='slut'){L.klar=true;L.vann=-1}   // den som går mitt i en match förlorar insatsen
 const g=med.gick;Object.assign(P(),{x:g.x,z:g.z,a:g.a,casino:false,look:0});resa=med.kam&&{t:0,...med.kam};med=null
 hud.hidden=true;document.body.classList.remove('biljard');A.stanna()}
const vita=()=>med?.lagt&&B.S.fri?med.lagt:B.S.b[0]?[B.S.b[0][0]/E4,B.S.b[0][1]/E4]:[LINJE,0]
const placerar=()=>minTur()&&B.S.fri&&!med.klar
function skjut(k){
 const c=vita(),v=med.v,S=B.S;if(!minTur()||k<.03)return
 gor('skjut',round(cos(v)*1e6),round(sin(v)*1e6),round(250+7250*k**1.55),round(med.sx*100),round(med.sy*100),round(c[0]*E4),round(c[1]*E4));med.skot=performance.now();med.sx=med.sy=0}

// ---------------------------------------------------------------- rutan
const stil=document.createElement('style')
stil.textContent=`body.biljard :is(#tools,#hud,#kvp,#kvm-hud,#kvm-watch){display:none!important}
#blj{position:fixed;inset:0;z-index:55;font-family:UI,system-ui,sans-serif;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair}
#blj[hidden],#blj [hidden]{display:none!important}
#blj .topp{position:absolute;left:50%;top:2.2vh;transform:translateX(-50%);display:flex;gap:10px;align-items:stretch;pointer-events:none}
#blj .sp{background:#0b1a28d9;border-radius:9px;padding:8px 13px;min-width:min(190px,27vw);border-bottom:3px solid #0000}#blj .sp.tur{border-color:#d6ff36}
#blj .sp b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:27vw}#blj .sp small{font-size:13px;color:#b9c7d3;display:block;margin:1px 0 5px}
#blj .sp i{display:inline-block;width:15px;height:15px;border-radius:50%;margin-right:3px;border:1px solid #0006}#blj .sp i.ner{background:#fff1!important;border-color:#fff3}
#blj .pott{align-self:center;white-space:nowrap;text-align:center;font:italic 22px/1.1 Race,sans-serif;color:#d6ff36;text-shadow:0 1px 4px #000}#blj .pott small{display:block;font:13px UI,sans-serif;color:#fff}
#blj .sag{position:absolute;left:0;right:0;bottom:7vh;text-align:center;font-size:clamp(15px,2.4vh,20px);text-shadow:0 1px 3px #000,0 0 14px #000c;pointer-events:none}
#blj .sag b{display:block;font:italic clamp(22px,4vh,36px)/1.2 Race,sans-serif}#blj .sag.min b{color:#d6ff36}
#blj .tips{position:absolute;left:2.4vw;bottom:3vh;font-size:13px;line-height:1.6;color:#f0f3f5;opacity:.8;text-shadow:0 1px 3px #000;pointer-events:none;white-space:pre-line}
#blj .kraft{position:absolute;right:3vw;top:25vh;width:20px;height:42vh;background:#0b1a28d9;border-radius:6px;overflow:hidden;pointer-events:none}#blj .kraft i{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(0deg,#d6ff36,#ffb020 60%,#ff4630);background-size:100% 42vh;background-position:bottom}
#blj .traff{position:absolute;right:calc(3vw - 22px);bottom:9vh;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#d9d4c4);box-shadow:0 2px 8px #0008;cursor:pointer}#blj .traff i{position:absolute;width:12px;height:12px;margin:-6px;border-radius:50%;background:#d2281e;left:50%;top:50%;pointer-events:none}
#blj .traff::after{content:'Skruv';position:absolute;top:69px;left:0;right:0;text-align:center;font-size:12px;color:#fff;text-shadow:0 1px 3px #000}
#blj button{background:#0b1a28d9;border:1px solid #ffffff3d;color:#fff;border-radius:8px;padding:9px 14px;font-size:15px;text-transform:none;letter-spacing:0;cursor:pointer}#blj button:hover{border-color:#d6ff36}#blj button:disabled{opacity:.4;cursor:default}
#blj .ut{position:absolute;right:3vw;top:3vh}#blj .skott{position:absolute;right:calc(3vw + 62px);bottom:9vh;padding:20px 22px;display:none}
#blj .ruta{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#0b1a28f2;border-radius:14px;padding:24px 28px;width:min(430px,88vw);text-align:center;cursor:default}
#blj .ruta h3{font:italic 30px/1.15 Race,sans-serif;margin:0 0 6px;color:#d6ff36}#blj .ruta p{margin:0 0 16px;font-size:15px;line-height:1.45;color:#dbe4eb}#blj .ruta .rad{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:12px}#blj .ruta button.stor{background:#d6ff36;color:#10202e;border:0;font-weight:700;padding:12px 20px}
@media(pointer:coarse){#blj .skott{display:block}#blj .tips{display:none}}@media(max-width:760px){#blj .topp{top:9vh}#blj .tips{display:none}}`
document.head.append(stil)
const hud=document.createElement('div');hud.id='blj';hud.hidden=true
hud.innerHTML='<div class="topp"></div><button class="ut" type="button">Lämna bordet · Esc</button><div class="sag"><b></b><span></span></div><div class="tips"></div><div class="kraft"><i></i></div><div class="traff"><i></i></div><button class="skott" type="button">Håll för att skjuta</button><div class="ruta" hidden></div>'
document.body.append(hud)
const h$=s=>hud.querySelector(s),satTxt=(e,t)=>{if(e.textContent!==t)e.textContent=t}
let ruta=''
h$('.ut').onclick=()=>be()
let fraga=0
function be(){const S=B.S;if((S.p==='spel'||S.p==='rull')&&!S.ova&&min_()>=0&&performance.now()-fraga>3500){fraga=performance.now();return}fraga=0;ga()}
const prick=k=>'<i style="background:'+(k===8?FARG[8]:k<8?FARG[k]:'linear-gradient(0deg,#f6f3ea 24%,'+FARG[k-8]+' 24% 76%,#f6f3ea 76%)')+'"'
function rita(){
 const S=B.S,i=min_(),m=kassa(),n=nu()
 // spelarna och deras kulor
 {let h='';if(S.p==='spel'||S.p==='rull'||S.p==='slut'){const kort=k=>{const q=S.s[k];if(!q)return '';const l=q.g===1?[1,2,3,4,5,6,7]:q.g===2?[9,10,11,12,13,14,15]:[];
    return '<div class="sp'+(S.tu===k&&S.p!=='slut'?' tur':'')+'"><b>'+fri(k===i?'Du':q.n)+'</b><small>'+(S.ova?'Övar':q.g?q.g===1?'Hela':'Halva':'Öppet bord')+(S.p==='spel'&&S.tu===k&&S.t?' · '+max(0,Math.ceil((S.t-n)/1000))+' s':'')+'</small>'+(S.ova?S.b.map((o,k)=>k?prick(k)+(o?'':' class="ner"')+'></i>':'').join(''):[...l,8].map(k=>prick(k)+(S.b[k]?'':' class="ner"')+'></i>').join(''))+'</div>'}
   h=kort(0)+(S.kr?'<div class="pott">'+kr(S.kr*2)+'<small>i potten</small></div>':'')+kort(1)}
  if(V.topp!==h)h$('.topp').innerHTML=V.topp=h}
 // rutan i mitten: vad vill man göra?
 let r=''
 if(S.p==='fri')r='val'+m+gammal;else if(S.p==='bjud')r=i>=0?'vantar'+S.kr:'mot'+S.r+S.kr+(m>=S.kr);else if(S.p==='slut'&&n-(V.slutT||(V.slutT=n))>1200)r='slut'+S.v+S.s.map(q=>q?q.ok:'-')+(m>=S.kr)
 if(S.p!=='slut')V.slutT=0
 if(r!==ruta){ruta=r;const e=h$('.ruta');e.hidden=!r
  if(r.startsWith('val')){e.innerHTML='<h3>Biljard</h3><p>Åtta-boll. Sänk alla hela eller alla halva, och sist den svarta åttan.</p>'+(gammal?'<p>Den som är värd i rummet har en äldre version av spelet, så just nu går det bara att öva.</p>':'<p>Bjud upp en annan spelare. Välj insats, vinnaren tar båda insatserna. Du har '+kr(m)+'.</p><div class="rad">'+INSATSER.map(v=>'<button data-kr="'+v+'"'+(v>m?' disabled':'')+'>'+(v?kr(v):'Utan pengar')+'</button>').join('')+'</div>')+'<button class="stor" data-gor="ova">Öva själv</button>'}
  else if(r.startsWith('vantar'))e.innerHTML='<h3>Väntar på motståndare</h3><p>'+(S.kr?'Ni lägger '+kr(S.kr)+' var. Vinnaren får '+kr(S.kr*2)+'.':'Matchen spelas utan pengar.')+' En annan spelare går fram till bordet och trycker E.</p><div class="rad"><button class="stor" data-gor="ropa">Berätta för alla i rummet</button><button data-gor="ova">Öva själv i stället</button></div>'
  else if(r.startsWith('mot'))e.innerHTML='<h3>'+fri(S.s[0]?.n||'')+' vill spela</h3><p>'+(S.kr?'Ni lägger '+kr(S.kr)+' var. Vinnaren får '+kr(S.kr*2)+'. Lämnar man bordet under matchen förlorar man sin insats.':'Matchen spelas utan pengar.')+(m<S.kr?' Du har bara '+kr(m)+'.':'')+'</p><div class="rad"><button class="stor" data-gor="med"'+(m<S.kr?' disabled':'')+'>Spela'+(S.kr?' om '+kr(S.kr):'')+'</button><button data-gor="ut">Nej tack</button></div>'
  else if(r.startsWith('slut')){const vann=S.v===i,annan=S.s[1-i],varfor={atta:vann?'Åttan i hål. Snyggt!':'Motståndaren satte åttan.',attafel:vann?'Motståndaren sänkte åttan för tidigt eller fel.':'Åttan gick i fel. Den ska ner sist, utan fel.',gav:vann?'Motståndaren lämnade bordet.':'',tid:vann?'Motståndaren sköt inte i tid.':'Du sköt inte i tid.'}[S.m[0]]||''
   e.innerHTML=i<0?'<h3>'+fri(S.s[S.v]?.n||'')+' vann</h3><p>Matchen är slut.</p><button data-gor="ut">Stäng</button>':'<h3>'+(vann?'Du vann!':'Du förlorade')+'</h3><p>'+varfor+(S.kr?' '+(vann?'Du fick '+kr(S.kr*2)+'.':'Du blev av med '+kr(S.kr)+'.'):'')+'</p><div class="rad">'+(annan?S.s[i]?.ok?'<button disabled>Väntar på '+fri(annan.n)+' …</button>':'<button class="stor" data-gor="igen"'+(m<S.kr?' disabled':'')+'>'+(annan.ok?fri(annan.n)+' vill ha revansch · ':'')+'Spela igen'+(S.kr?' om '+kr(S.kr):'')+'</button>':'')+'<button data-gor="ut">Lämna bordet</button></div>'}
 }
 // raden längst ner
 let a='',b='';const [mk,mv]=S.m,vem=k=>k===i?'Du':S.s[k]?.n||'Motståndaren',tu=minTur()
 if(fraga&&performance.now()-fraga<3500){a='Tryck Esc igen för att ge upp';b=S.kr?'Då förlorar du '+kr(S.kr):'Då vinner motståndaren'}
 else if(S.p==='spel'){
  const hand={vit:vem(mv)+' sänkte den vita',miss:vem(mv)+' träffade ingen kula',fel:vem(mv)+' träffade fel kula först',tid:vem(mv)+' sköt inte i tid',hela:vem(mv)+(mv===i?' har':' har')+' de hela kulorna',halva:vem(mv)+' har de halva kulorna',brak8:'Åttan läggs tillbaka',rack:'Alla nere! Ny uppställning',igen:mv===i&&!S.ova?'Bra! Du får skjuta igen':''}[mk]||''
  if(tu){a=placerar()?S.brak?'Lägg den vita bakom linjen':'Lägg den vita var du vill':S.brak?'Spräng!':S.ova?'':'Din tur';b=hand}
  else if(i>=0){a=vem(S.tu)+' skjuter';b=hand}else a=vem(S.tu)+' skjuter'}
 satTxt(h$('.sag b'),a);satTxt(h$('.sag span'),b);h$('.sag').classList.toggle('min',tu)
 satTxt(h$('.tips'),!tu?'':placerar()?'Peka och klicka för att lägga kulan':'Mus eller A/D: sikta (Skift = långsamt)\nHåll musknappen eller mellanslag: kraft, släpp för att skjuta\nW/S: höj och sänk kameran · V: ovanifrån\nPilar: var kön träffar kulan'+(S.fri?' · F: flytta vita':'')+(S.ova?' · N: ny uppställning':''))
 const sikta=tu&&!placerar();h$('.kraft').hidden=h$('.traff').hidden=!sikta;h$('.skott').style.visibility=sikta?'':'hidden'
 if(sikta){h$('.kraft i').style.height=round(kraft()*100)+'%';const t=h$('.traff i');t.style.left=50+med.sx*38+'%';t.style.top=50-med.sy*38+'%'}}
h$('.ruta').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return
 if(b.dataset.kr!=null){if(kassa()>=+b.dataset.kr)gor('bjud',+b.dataset.kr);return}
 const g=b.dataset.gor
 if(g==='ut')ga()
 else if(g==='med'){if(kassa()>=B.S.kr)gor('med',B.S.kr)}
 else if(g==='igen'){if(kassa()>=B.S.kr)gor('igen')}
 else if(g==='ova'){if(B.S.p==='fri'||min_()===0)gor('ova')}
 else if(g==='ropa'){if(performance.now()-ropat>15000&&X()?.me){ropat=performance.now();X().send('*','bljr',String(B.S.kr))}b.disabled=true;b.textContent='Nu vet alla'}}

// ---------------------------------------------------------------- musen och tangenterna
const tang={},mus={x:0,y:0,px:.5}
const kraft=()=>{if(!med?.ladd)return 0;const t=(performance.now()-med.ladd)/1150%2;return t<1?t:2-t}
const slapp=()=>{if(med?.ladd){const k=kraft();med.ladd=0;skjut(k)}}
const ladda=()=>{if(med&&minTur()&&!placerar()&&!med.ladd)med.ladd=performance.now()}
const punkt=()=>{   // var på duken musen pekar
 if(!V.cam)return null;const o=V.cam.position,d=new T.Vector3(mus.x,mus.y,.5).unproject(V.cam).sub(o),k=(mitt[1]+DUK+R-o.y)/d.y;return k>0?[o.x+d.x*k-mitt[0],o.z+d.z*k-mitt[2]]:null}
const snap=q=>{const x=max(-HL+R,min(B.S.brak?LINJE:HL-R,q[0])),y=max(-HW+R,min(HW-R,q[1]));return [round(x*E4)/E4,round(y*E4)/E4]}
const okHar=q=>okPlats(B.S.b.map((o,j)=>j?o:0),q[0],q[1],B.S.brak)
hud.addEventListener('pointermove',e=>{
 mus.x=e.clientX/innerWidth*2-1;mus.y=1-e.clientY/innerHeight*2;mus.px=e.pointerType==='mouse'?e.clientX/innerWidth:.5;if(!med||e.target.closest('button,.ruta,.traff'))return
 if(!minTur()||med.ladd)return
 if(placerar()){const q=punkt();if(q)med.lagt=snap(q)}
 else if(med.ovan){const q=punkt(),c=vita();if(q&&hypot(q[0]-c[0],q[1]-c[1])>.05)med.v=atan2(q[1]-c[1],q[0]-c[0])}
 else med.v+=(e.movementX||0)*(e.shiftKey?.0004:.0022)*(med.lut>1?.7:1)})
hud.addEventListener('pointerdown',e=>{
 if(!med||e.target.closest('button,.ruta'))return
 if(e.target.closest('.traff')){const r=h$('.traff').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2,l=max(1,hypot(x,y));med.sx=x/l;med.sy=y/l;return}
 if(e.button===2){med.ladd=0;return}if(e.button)return
 mus.x=e.clientX/innerWidth*2-1;mus.y=1-e.clientY/innerHeight*2
 if(placerar()){const q=punkt();if(q)med.lagt=snap(q);lagg()}else if(e.pointerType==='mouse')ladda()})
const lagg=()=>{const c=vita();if(okHar(c)){med.lagt=c;med.klar=true;sikteMot();ljud('kula',.12)}else ljud('fel')}
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'||e.target===h$('.skott'))slapp()});addEventListener('blur',()=>{if(med)med.ladd=0;for(const k in tang)tang[k]=false})
h$('.skott').addEventListener('pointerdown',ladda)
hud.addEventListener('contextmenu',e=>e.preventDefault())
hud.addEventListener('wheel',e=>{if(med)med.lut=max(.13,min(1.25,med.lut+e.deltaY*.0008))},{passive:true})
addEventListener('keydown',e=>{
 if(!med||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.code)||/^(INPUT|TEXTAREA)$/.test(e.target?.tagName))return
 e.stopImmediatePropagation();if(/^(Space|Tab|Arrow)/.test(e.code))e.preventDefault()
 tang[e.code]=true;if(e.repeat)return
 if(e.code==='Escape')return med.ladd?void(med.ladd=0):be()
 if(e.code==='Space'){if(placerar())lagg();else ladda()}
 if(e.code==='KeyV')med.ovan=!med.ovan
 if(e.code==='KeyF'&&minTur()&&B.S.fri){med.klar=false;med.ladd=0}
 if(e.code==='KeyN'&&B.S.ova)gor('nyrack')},true)
addEventListener('keyup',e=>{tang[e.code]=false;if(med&&e.code==='Space')slapp()},true)
// när det blir ens tur siktar kön mot närmaste kula man får träffa
function sikteMot(){
 const S=B.S,g=S.s[S.tu]?.g,c=vita();let l=S.b.map((q,i)=>i).filter(i=>i&&S.b[i]&&(S.ova||(g?grupp(i)===g:i!==8)));if(!l.length)l=[8]
 let b=null,d=9;for(const i of l){const q=S.b[i];if(!q)continue;const e=hypot(q[0]/E4-c[0],q[1]/E4-c[1]);if(e<d){d=e;b=q}}
 med.v=S.brak||!b?atan2(-c[1],FOT-c[0]):atan2(b[1]/E4-c[1],b[0]/E4-c[0])}

// ---------------------------------------------------------------- ljuden
function ljud(sort,k=1){
 const S=globalThis.sound;if(!S||!globalThis.playing||S.ac.state!=='running')return
 const ac=S.ac,t=ac.currentTime,klick=(f,v,len,typ='triangle')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=typ;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g).connect(S.out);o.start(t);o.stop(t+len+.02)}
 k=min(1,k)
 if(sort==='kula'){klick(2300+Math.random()*250,.26*k,.035);klick(3900,.1*k,.02)}
 if(sort==='vall')klick(150,.4*k,.09,'sine')
 if(sort==='ner'){klick(210,.34,.14,'sine');setTimeout(()=>klick(120,.25,.2,'sine'),90)}
 if(sort==='ko'){klick(900,.22*k+.05,.04);klick(240,.2*k,.06,'sine')}
 if(sort==='fel')klick(180,.12,.12)}

// ---------------------------------------------------------------- bordet
function bygg(aa,scen,x,y,z){
 A=aa;mitt=[x,y,z];G=new T.Group();G.position.set(x,y,z);scen.add(G);G.visible=false
 const M=T.MeshPhongMaterial||T.MeshLambertMaterial,mat=(c,o={})=>new T.MeshLambertMaterial({color:c,...o}),kub=new T.BoxGeometry(1,1,1)
 const b=(u,h,v,w,t,d,c,ry=0)=>{const m=new T.Mesh(kub,typeof c==='number'?mat(c):c);m.position.set(u,h,v);m.scale.set(w,t,d);m.rotation.y=ry;G.add(m);return m}
 const TRA=mat(0x5a3420),TRA2=mat(0x43261a),FILT=mat(0x1f8a5a),VALL_=mat(0x19764c)
 b(0,DUK-.03,0,2*HL+.12,.06,2*HW+.12,FILT);b(0,DUK-.17,0,2*HL+.2,.24,2*HW+.2,TRA2)
 for(const j of [-1,1])b(0,DUK+.005,j*(HW+.115),2*HL+.33,.09,.13,TRA);for(const i of [-1,1])b(i*(HL+.115),DUK+.005,0,.13,.09,2*HW+.1,TRA)
 // vallarna
 const vh=.036,vb=.05
 for(const j of [-1,1])for(const i of [-1,1])b(i*(SID+HL-HOG)/2,DUK+vh/2+.004,j*(HW+vb/2),HL-HOG-SID-.012,vh,vb,VALL_);for(const i of [-1,1])b(i*(HL+vb/2),DUK+vh/2+.004,0,vb,vh,2*(HW-HOG)-.012,VALL_)
 // hålen, linjen, punkten och de vita märkena i sargen
 const svart=new T.MeshBasicMaterial({color:0x060606}),lapp=mat(0x2b2b2e),hal=new T.CylinderGeometry(1,1,1,24)
 for(const [hx,hy] of HAL){const i=Math.sign(hx),j=Math.sign(hy),cyl=(ut,r,topp,m)=>{const q=new T.Mesh(hal,m);q.position.set(hx+i*ut,DUK+topp/2,hy+j*ut);q.scale.set(r,topp,r);G.add(q)}
  cyl(i?0:-.008,i?.058:.05,.0016,svart);cyl(i?.036:.026,.056,.0535,svart);cyl(i?.052:.036,i?.066:.064,.0525,lapp)}
 const vit=new T.MeshBasicMaterial({color:0xcfe8da});b(LINJE,DUK+.0006,0,.004,.001,2*HW-.01,vit);{const p=new T.Mesh(new T.CircleGeometry(.007,14),svart);p.rotation.x=-PI/2;p.position.set(FOT,DUK+.0008,0);G.add(p)}
 for(const j of [-1,1])for(const k of [1,2,3,5,6,7])b(-HL+k*HL/4,DUK+.0505,j*(HW+.125),.014,.002,.014,0xf1ead6,PI/4);for(const i of [-1,1])for(const k of [1,2,3])b(i*(HL+.125),DUK+.0505,-HW+k*HW/2,.014,.002,.014,0xf1ead6,PI/4)
 for(const i of [-1,1])for(const j of [-1,1]){b(i*(HL-.12),(DUK-.28)/2,j*(HW-.1),.15,DUK-.28,.15,TRA);b(i*(HL-.12),.03,j*(HW-.1),.19,.06,.19,TRA2)}
 // lampan över bordet (göms när man spelar, så att den inte är i vägen för kameran)
 const lampa=new T.Group();G.add(lampa);{const sk=(u,h,v,w,t,d,c)=>{const m=new T.Mesh(kub,c);m.position.set(u,h,v);m.scale.set(w,t,d);lampa.add(m)};const kupa=new T.CylinderGeometry(.09,.24,.18,20,1,true),gron=mat(0x14563a,{side:T.DoubleSide}),lys=new T.MeshBasicMaterial({color:0xfff1c4});sk(0,2.02,0,1.7,.03,.03,mat(0xb9914a));for(const u of [-.75,.75])sk(u,2.32,0,.012,.58,.012,mat(0x999999));for(const u of [-.65,0,.65]){const m=new T.Mesh(kupa,gron);m.position.set(u,1.9,0);lampa.add(m);const l=new T.Mesh(new T.CircleGeometry(.2,20),lys);l.rotation.x=PI/2;l.position.set(u,1.825,0);lampa.add(l)}}
 // kulorna
 const klot=new T.SphereGeometry(R,28,20),skugga=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3,depthWrite:false}),skive=new T.CircleGeometry(R*1.05,20),kulor=[],skuggor=[]
 for(let i=0;i<16;i++){
  const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),f=FARG[i>8?i-8:i];g.fillStyle=i>8?FARG[0]:f;g.fillRect(0,0,256,128);if(i>8){g.fillStyle=f;g.fillRect(0,34,256,60)}
  if(i)for(const u of [64,192]){g.fillStyle=FARG[0];g.beginPath();g.ellipse(u,64,20,20,0,0,7);g.fill();g.fillStyle='#17181b';g.font='bold 25px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(i,u,66)}else for(const u of [40,125,210]){g.fillStyle='#c23b30';g.beginPath();g.arc(u,u===125?90:44,5,0,7);g.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Mesh(klot,new T.MeshLambertMaterial({map:t}));m.quaternion.set(Math.random()-.5,Math.random()-.5,Math.random()-.5,.6).normalize();G.add(m);kulor.push(m)
  const s=new T.Mesh(skive,skugga);s.rotation.x=-PI/2;s.position.y=DUK+.0012+i*.00004;G.add(s);skuggor.push(s)}
 // kön: spetsen i origo, pekar mot +x
 const ko=new T.Group(),del=(x0,x1,r0,r1,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r0,r1,x1-x0,12),mat(c));m.rotation.z=-PI/2;m.position.x=-(x0+x1)/2;ko.add(m)};del(0,.012,.006,.006,0x3f79a8);del(.012,.035,.0062,.0062,0xf3f0e6);del(.035,.75,.0062,.0095,0xd9b277);del(.75,1.42,.0095,.0145,0x3b2116);del(1.42,1.45,.0145,.0145,0x111111);ko.visible=false;G.add(ko)
 // hjälplinjerna: dit vita går, spökkulan, och åt vilket håll kulan man träffar rullar
 const lm=o=>new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:o,depthWrite:false}),lin=o=>{const m=new T.Mesh(kub,lm(o));m.visible=false;G.add(m);return m},ring=new T.Mesh(new T.RingGeometry(R*.86,R,28),lm(.8));ring.rotation.x=-PI/2;ring.visible=false;G.add(ring)
 V={kulor,skuggor,ko,lampa,ring,l1:lin(.55),l2:lin(.8),l3:lin(.35),fas:'',nr:-1,hi:0,forra:kulor.map(()=>[0,0]),topp:'',slutT:0,cam:null}
 G.traverse(m=>{m.raycast=()=>{}})}

const VX=()=>new T.Vector3(),ax=VX(),q0=new T.Quaternion()
function lagg_(i,x,y){   // flytta kula i dit och rulla den
 const m=V.kulor[i],f=V.forra[i],syns=x<50;m.visible=V.skuggor[i].visible=syns;if(!syns)return
 const dx=x-f[0],dy=y-f[1],d=hypot(dx,dy);if(d>1e-6&&d<.4){ax.set(dy/d,0,-dx/d);q0.setFromAxisAngle(ax,d/R);m.quaternion.premultiply(q0)}
 f[0]=x;f[1]=y;m.position.set(x,DUK+R,y);V.skuggor[i].position.x=x+.006;V.skuggor[i].position.z=y+.004}
const linje=(m,x0,y0,x1,y1,t=.0035)=>{const l=hypot(x1-x0,y1-y0);m.visible=l>.004;m.position.set((x0+x1)/2,DUK+.003,(y0+y1)/2);m.scale.set(l,.0008,t);m.rotation.y=-atan2(y1-y0,x1-x0)}
// första träffen från c i riktning v
function sikte(c,v){
 const dx=cos(v),dy=sin(v);let t=9,k=-1;B.S.b.forEach((q,i)=>{if(!i||!q)return;const x=q[0]/E4-c[0],y=q[1]/E4-c[1],p=x*dx+y*dy,h=x*x+y*y-p*p;if(p<=0||h>=4*R*R)return;const s=p-sqrt(4*R*R-h);if(s<t){t=max(0,s);k=i}})
 for(const [d,o,g] of [[dx,c[0],HL-R],[dy,c[1],HW-R]])if(abs(d)>1e-9){const s=((d>0?g:-g)-o)/d;if(s<t&&s>=0){t=s;k=-1}}
 return {x:c[0]+dx*t,y:c[1]+dy*t,k}}
function rorelse(dt){
 const S=B.S,tu=minTur(),nyckel=S.r+S.p+S.tu+S.b.join()
 if(V.fas!==nyckel){V.fas=nyckel;annan=null
  if(med){med.ladd=0;if(tu){med.klar=!S.fri;med.lagt=S.fri?vitaStart():null;med.ovan=!!S.fri&&false;sikteMot();if(!S.ova&&S.p==='spel')ljud('kula',.1)}}}
 V.l1.visible=V.l2.visible=V.l3.visible=V.ring.visible=V.ko.visible=false
 if(S.p==='rull'&&S.sk){
  const r=B.res(),t=(nu()-S.sk[5])/1000,k=min(r.ram.length-1,max(0,t/RAM)),i=floor(k),f=k-i,a=r.ram[i],b=r.ram[min(r.ram.length-1,i+1)]
  for(let j=0;j<16;j++){const x=a[j*2],X_=b[j*2];lagg_(j,x>50?99:X_>50?x:x+(X_-x)*f,a[j*2+1]+(X_>50?0:(b[j*2+1]-a[j*2+1])*f))}
  if(V.nr!==S.sk[5]){V.nr=S.sk[5];V.hi=0;V.slog=false;if(t>1)while(V.hi<r.hand.length&&r.hand[V.hi][0]<t)V.hi++}
  let n=0;while(V.hi<r.hand.length&&r.hand[V.hi][0]<=t){const [,s,,v]=r.hand[V.hi++];if(n++<4)ljud(['kula','vall','ner'][s],s===2?1:v/2.6)}
  // stöten
  if(t<.45){const c=S.b[0],v=atan2(S.sk[1],S.sk[0]),d=t<0?.02+.2*min(1,S.sk[2]/7500)*min(1,-t/.12)*(t<-.12?1:1):-.05;if(!V.slog&&t>=0){V.slog=true;ljud('ko',S.sk[2]/6000)}koVid(c[0]/E4,c[1]/E4,v,d)}
  return}
 for(let j=0;j<16;j++){let q=S.b[j];if(j===0&&S.fri&&S.p==='spel'){const c=tu&&med?vita():annan?[annan.x,annan.y]:vitaStart();q=[c[0]*E4,c[1]*E4]}lagg_(j,q?q[0]/E4:99,q?q[1]/E4:0)}
 if(S.p!=='spel')return
 if(tu&&med){
  const c=vita();if(placerar()){V.ring.visible=true;V.ring.position.set(c[0],DUK+.004,c[1]);V.ring.scale.setScalar(1.7);V.ring.material.color.setHex(okHar(c)?0xd6ff36:0xff4030);return}
  if(med.skot&&performance.now()-med.skot<900)return   // stöten är på väg till värden
  const s=sikte(c,med.v);V.ring.scale.setScalar(1);V.ring.material.color.setHex(0xffffff);linje(V.l1,c[0]+cos(med.v)*R,c[1]+sin(med.v)*R,s.x-cos(med.v)*R*.9,s.y-sin(med.v)*R*.9);V.ring.visible=true;V.ring.position.set(s.x,DUK+.003,s.y)
  if(s.k>0){const q=S.b[s.k],x=q[0]/E4,y=q[1]/E4,l=hypot(x-s.x,y-s.y)||1,nx=(x-s.x)/l,ny=(y-s.y)/l,p=cos(med.v)*nx+sin(med.v)*ny;linje(V.l2,x+nx*R,y+ny*R,x+nx*(R+.05+.26*p),y+ny*(R+.05+.26*p));const tx=cos(med.v)-nx*p,ty=sin(med.v)-ny*p,m=hypot(tx,ty);if(m>.05)linje(V.l3,s.x+tx/m*R,s.y+ty/m*R,s.x+tx*.2+tx/m*R,s.y+ty*.2+ty/m*R)
   const g=S.s[S.tu]?.g,kvar=g&&S.b.some((o,i)=>o&&grupp(i)===g);V.ring.material.color.setHex(S.ova||S.brak||(!g?s.k!==8:kvar?grupp(s.k)===g:s.k===8)?0xffffff:0xff5040)}
  koVid(c[0],c[1],med.v,.018+.2*kraft())
 }else if(S.s[S.tu]&&!S.ova&&annan){V.av=V.av==null?annan.v:V.av+atan2(sin(annan.v-V.av),cos(annan.v-V.av))*min(1,dt*7);const c=S.fri?[annan.x,annan.y]:[S.b[0][0]/E4,S.b[0][1]/E4];koVid(c[0],c[1],V.av,.03+.02*sin(performance.now()/300))}}
const vitaStart=()=>{const q=B.S.b[0];return q?[q[0]/E4,q[1]/E4]:[LINJE,0]}
function koVid(x,y,v,d){const k=V.ko,l=R+max(d,-.06);k.visible=true;const s=med&&minTur()?med:{sx:0,sy:0};k.position.set(x-cos(v)*l-sin(v)*s.sx*R*.5,DUK+R+s.sy*R*.5,y-sin(v)*l+cos(v)*s.sx*R*.5);k.rotation.set(0,-v,-.075,'YXZ')}

// ---------------------------------------------------------------- varje bild: kulorna, och kameran när man spelar. Anropas i world.js när kameran är satt
let forr=0
const mjuk=k=>{k=min(1,max(0,k));return k*k*(3-2*k)}
function kamera(cam){
 if(!G)return
 const n=performance.now(),dt=min(.1,(n-forr)/1000||.016);forr=n
 const nara=runt(P().x,P().z)<9&&abs(P().z-mitt[2])<20;G.visible=nara;if(!nara){resa=null;return}
 rorelse(dt)
 V.lampa.visible=!med
 if(!med){if(resa){resa.t+=dt;const e=mjuk(resa.t/.7);if(e>=1)resa=null;else{cam.position.lerp(resa.pos,1-e);cam.quaternion.slerp(resa.q,1-e);cam.fov=resa.fov+(cam.fov-resa.fov)*e}}return}
 if(P().junDown||A.home()){ga();return}
 const S=B.S,tu=minTur(),lang=tang.ShiftLeft||tang.ShiftRight?.12:1
 if(tu&&!placerar()&&!med.ladd){
  let r=(tang.KeyD?1:0)-(tang.KeyA?1:0);if(!med.ovan)r+=mus.px>.97?1:mus.px<.03?-1:0;med.v+=r*.9*lang*dt
  med.sx+=((tang.ArrowRight?1:0)-(tang.ArrowLeft?1:0))*dt*1.3;med.sy+=((tang.ArrowUp?1:0)-(tang.ArrowDown?1:0))*dt*1.3;const l=hypot(med.sx,med.sy);if(l>1){med.sx/=l;med.sy/=l}}
 med.lut=max(.13,min(1.25,med.lut+((tang.KeyW?1:0)-(tang.KeyS?1:0))*dt*.9))
 // var kameran ska vara: bakom vita när man siktar, ovanifrån när man lägger vita, annars vid sidan av bordet
 const o=V.o||(V.o=VX()),m=V.m||(V.m=VX()),c=vita();let mal=''
 if(tu&&(placerar()||med.ovan)||S.p==='rull'&&med.ovan&&min_()===S.tu){mal='ovan';o.set(0,DUK+(cam.aspect<1.25?1.72:1.6),.02);m.set(0,DUK,0)}
 else if(tu){mal='sikta';const D=.92,h=med.lut;o.set(c[0]-cos(med.v)*D*cos(h),DUK+.03+D*sin(h),c[1]-sin(med.v)*D*cos(h));m.set(c[0]+cos(med.v)*.42,DUK+R,c[1]+sin(med.v)*.42)}
 else{mal='titta';const v=S.p==='rull'&&med.kamV!=null?med.kamV:-PI/2;o.set(-cos(v)*1.75,DUK+1.02,-sin(v)*1.45);m.set(cos(v)*.1,DUK-.05,sin(v)*.1)}
 if(tu)med.kamV=med.v
 o.x=max(A.vagg[0],min(A.vagg[1],o.x));o.z=max(A.vagg[2],min(A.vagg[3],o.z))
 o.x+=mitt[0];o.y+=mitt[1];o.z+=mitt[2];m.x+=mitt[0];m.y+=mitt[1];m.z+=mitt[2]
 const upp=V.u||(V.u=new T.Vector3(0,1,0)),M=V.M4||(V.M4=new T.Matrix4()),q=V.q||(V.q=new T.Quaternion());if(mal==='ovan')upp.set(0,0,-1);else upp.set(0,1,0);M.lookAt(o,m,upp);q.setFromRotationMatrix(M)
 const fov=mal==='ovan'?(cam.aspect>1.7?54:cam.aspect>1.25?62:88):cam.aspect<1?74:52
 if(!med.kam)med.kam={pos:cam.position.clone(),q:cam.quaternion.clone(),fov:cam.fov}
 if(med.mal!==mal){med.mal=mal;med.bytt=0}med.bytt+=dt
 const j=mal==='sikta'&&med.bytt>.9?1-Math.exp(-dt*22):1-Math.exp(-dt*(mal==='titta'?2.2:5)),k=med.kam;k.pos.lerp(o,j);k.q.slerp(q,j);k.fov+=(fov-k.fov)*j
 cam.position.copy(k.pos);cam.quaternion.copy(k.q);cam.fov=k.fov;cam.near=.03;cam.updateProjectionMatrix();cam.updateMatrixWorld();V.cam=cam
 // gubben står där man siktar, så att de andra ser en gå runt bordet
 {const v=tu?med.v:null,g=med.gick;let x=g.x-mitt[0],y=g.z-mitt[2],a=atan2(-y,-x);if(v!=null){const tx=abs(cos(v))>1e-6?((cos(v)>0?-1.62:1.62)-c[0])/-cos(v):9,ty=abs(sin(v))>1e-6?((sin(v)>0?-1.06:1.06)-c[1])/-sin(v):9,t=min(tx,ty);x=c[0]-cos(v)*t;y=c[1]-sin(v)*t;a=v}
  const p=P(),f=min(1,dt*5);p.x+=(x+mitt[0]-p.x)*f;p.z+=(y+mitt[2]-p.z)*f;p.a+=atan2(sin(a-p.a),cos(a-p.a))*f;p.vx=p.vz=p.walkV=0}
 rita()}
export const BILJARD=globalThis.KVBILJ={bygg,label,satt,ga,kamera,get sitter(){return !!med},
 pack(){const d=B.pack();if(!d){sist='';return 0}const s=JSON.stringify(d),t=performance.now();if(s===sist&&t-sistT<1000)return 1;sist=s;sistT=t;return d},
 unpack(d){hordes=performance.now();gammal=d===undefined;if(!gammal&&d!==1)B.unpack(d)},_test:{B,L,gor,puls,get med(){return med},get V(){return V},skjut,mus}}
