// Blackjackbordet i casinots hörn (Filip 0.158): bordet, dealern, korten, markerna, kameran och händerna. Reglerna står i bjregler.js.
// Ingen meny: man sätter sig med E, kameran glider ner mot bordet, och man klickar på sina marker och på plattorna på bordskanten.
// Bordets egna mått (gruppen G): origo mitt på den raka sidan där dealern står, x ut mot spelarna, z åt dealerns höger, y upp från golvet.
// platser.js bygger det (bygg) och ropar på KVBJ.frame. world.js ropar på KVBJ.kamera, sitt (de andras gubbar), pack och unpack.
import {bord,summa,MIN,MAX,PLATSER} from './bjregler.js'
const {PI,sin,cos,min,max,abs,atan2,hypot,floor,sqrt}=Math
const VINKEL=[-70,-42,-14,14,42,70].map(v=>v*PI/180),TOPP=.805,BANK=.965   // platsernas vinkel, filtens och kantens höjd/radie
const R_KORT=.565,R_BET=.76,R_MARK=.895,R_PLATTA=1.0,R_PALL=1.43
const KB=.090,KH=.126                                                      // kortets mått (lite större än i verkligheten, så att de går att läsa)
const VALOR=[500,100,50,25,10,5,1],FARG={500:0x7a3bb5,100:0x1c1d21,50:0xb81d2a,25:0x23874a,10:0x2a63c4,5:0xd9772b,1:0xd9d5c8},VALJ=[10,25,50,100,500]
const BRED=n=>n>2?.122:.15   // avståndet mellan delade händer
const pol=(v,r)=>[r*cos(v),r*sin(v)],mjuk=k=>{k=min(1,max(0,k));return k*k*k*(k*(k*6-15)+10)},ut=k=>1-(1-min(1,max(0,k)))**3
const krText=new Map(),kr=n=>{let s=krText.get(n);if(!s){if(krText.size>400)krText.clear();krText.set(n,s=n.toLocaleString('sv-SE')+' kr')}return s},kassa=()=>globalThis.KVCASH?.get()??0,nu=()=>globalThis.KVM?.now?.()??Date.now()
const TECKEN=['♠','♥','♦','♣'],RANG=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],ROD=c=>{const s=floor(c/13);return s===1||s===2}

const B=bord(nu)
let T=null,G=null,V=null            // V: allt som ritas
let sitter=null                     // {i: plats, gick: var man stod innan, t}
let resa=null                       // kameran på väg upp igen
const L={r:0,inne:0,klar:false,sista:0,vann:null}   // min egen kassa vid bordet: runda, hur mycket som är draget ur plånboken, om vinsten är betald
const jag=()=>globalThis.KVM?.x?.me||'jag',vard=()=>!globalThis.KVM?.isGuest||gammal
const minPlats=()=>B.plats(jag()),min_=()=>B.syn().s[minPlats()]||null

// ---------------------------------------------------------------- nätet: värden kör bordet, de andra skickar vad de vill göra
function gor(vad,x=0,y=0){
 if(vard())B.gor(jag(),globalThis.KVM?.x?.name||'Du',vad,x,y)
 else globalThis.KVM.x.send(globalThis.KVM.x.host,'bj',JSON.stringify([vad,x,y]))
}
// har värden en äldre version av spelet utan bordet kommer inget läge: då kör jag bordet själv i stället
let gammal=true,sist='',sistT=0
let kopplad=false,idNu='jag'
function koppla(){
 const X=globalThis.KVM?.x;if(kopplad||!X?.on)return;kopplad=true
 X.on(d=>{if(d.k!=='bj'||!vard()||d.to!==X.me)return
  let a;try{a=JSON.parse(d.text)}catch{return}
  if(Array.isArray(a)&&typeof a[0]==='string')B.gor(d.from,String(d.name).slice(0,24),a[0],+a[1]||0,+a[2]||0)})
}
const betala=n=>{if(n)globalThis.KVCASH?.add(n)}
// plånboken följer bordets läge: skiljer sig det jag lagt från det bordet säger dras eller återbetalas resten
function kassan(){
 const S=B.syn(),q=min_()
 if(L.r!==S.r){   // ny runda. Hann den förra aldrig bli klar (rummet stängdes) får man tillbaka sina marker
  if(L.inne&&!L.klar)betala(L.inne)
  L.r=S.r;L.inne=0;L.klar=false;L.vann=null}
 if(S.p==='bet'||L.klar)return
 const ska=q?q.h.reduce((a,h)=>a+h.b,0)+q.i:0
 if(ska!==L.inne){betala(L.inne-ska);L.inne=ska}
 if(S.p==='pay'&&q?.h.length){L.klar=true;L.vann=[q.w,ska];betala(q.w)}
}
let sagt=0,saknas=0
function puls(){   // tio gånger i sekunden, även när spelet inte ritar
 if(!globalThis.KVCASH)return
 koppla()
 const id=jag();if(id!==idNu){B.namn(idNu,id);idNu=id}
 if(vard()){const X=globalThis.KVM?.x,l=new Set((X?.list||[]).map(o=>o.id));try{B.tick(k=>k===id||l.has(k))}catch(e){console.warn('Blackjackbordet började om',e);B.unpack(0)}}
 kassan()
 if(sitter){
  const i=minPlats(),S=B.syn(),q=S.s[i],t=performance.now()
  if(i>=0){saknas=0;if(sitter.i!==i){sitter.i=i;stallMig()}}
  else if(t-sagt>900){sagt=t   // inte på plats än: fråga igen, ta en annan ledig, annars får man resa sig
   if(!saknas)saknas=t
   let fri=S.s[sitter.i]?S.s.findIndex(k=>!k):sitter.i
   if(fri<0||t-saknas>9000){res(true);globalThis.notify?.('Bordet är fullt')}else{sitter.i=fri;gor('sitt',fri);stallMig()}}
  if(q&&S.p==='bet'&&S.r===L.r&&q.b!==(L.inne>=MIN?L.inne:0)&&t-sagt>700){sagt=t;gor('bet',S.r,L.inne)}
 }
}
setInterval(puls,100)
addEventListener('pagehide',()=>{if(B.syn().p==='bet'&&L.inne){betala(L.inne);L.inne=0}},true)   // stänger man sidan innan korten delas ut är markerna kvar i plånboken

// ---------------------------------------------------------------- vad man kan göra
function lagg(v){
 if(B.syn().p!=='bet'||!min_()||min_().ok)return
 if(kassa()<v)return visa('Du har inte råd med '+kr(v))
 if(L.inne+v>MAX)return visa('Högsta insatsen är '+kr(MAX))
 kassan();betala(-v);L.inne+=v;sagt=performance.now();gor('bet',B.syn().r,L.inne);ljud('marker');egen('bet')
}
function handling(vad){
 const S=B.syn(),i=minPlats(),q=S.s[i];if(!q)return
 if(vad==='bort'){if(S.p==='bet'&&L.inne&&!q.ok){betala(L.inne);L.inne=0;gor('bet',S.r,0);ljud('marker')}return}
 if(vad==='igen'){if(S.p==='bet'&&!L.inne&&L.sista)lagg(min(L.sista,MAX));return}
 if(vad==='dela ut'){if(S.p==='bet'&&L.inne>=MIN&&!q.ok){L.sista=L.inne;gor('ok');ljud('knack')}return}
 if(vad==='ja'||vad==='nej'){if(S.p==='ins'&&!q.ia){if(vad==='ja'&&kassa()<floor(q.b/2))return visa('Du har inte råd med försäkringen');gor('fors',vad==='ja'?1:0);ljud(vad==='ja'?'marker':'knack')}return}
 if(!B.val(i).includes(vad))return
 if((vad==='dubbla'||vad==='dela')&&kassa()<q.h[S.tu[1]].b)return visa('Du har inte råd att '+vad)
 gor(vad);egen(vad);if(vad==='dubbla'||vad==='dela')ljud('marker')
}
// vilka plattor som ligger framme just nu
function plattor(){
 const S=B.syn(),i=minPlats(),q=S.s[i];if(!sitter||!q)return []
 if(S.p==='bet'){if(q.ok)return [];if(L.inne>=MIN)return ['bort','dela ut'];return L.sista&&kassa()>=L.sista?['igen']:[]}
 if(S.p==='ins')return q.h.length&&!q.ia?['ja','nej']:[]
 const v=B.val(i);return v.filter(k=>k!=='dubbla'&&k!=='dela'||kassa()>=q.h[S.tu[1]].b)
}
const upptagen=()=>{const S=B.syn(),q=min_();return !!q&&q.h.length>0&&(S.p==='deal'||S.p==='ins'||S.p==='play'&&(q.h.some(h=>!h.k)))}

// ---------------------------------------------------------------- sätta sig och resa sig
function varld(x,z){const v=new T.Vector3(x,0,z);return G.localToWorld(v)}
const riktning=v=>atan2(-cos(v),-sin(v))   // vridningen så att en gubbe på plats v tittar mot dealern
function stallMig(){const P=globalThis.P,v=VINKEL[sitter.i],p=varld(...pol(v,R_PALL)),m=varld(0,0);P.x=p.x;P.z=p.z;P.a=atan2(m.z-p.z,m.x-p.x);P.vx=P.vz=0}
function satt(P){
 if(!G||sitter)return false
 let b=-1,d=9;B.syn().s.forEach((q,i)=>{if(q)return;const p=varld(...pol(VINKEL[i],R_PALL)),e=hypot(p.x-P.x,p.z-P.z);if(e<d){d=e;b=i}})
 if(b<0){globalThis.notify?.('Bordet är fullt just nu');return false}
 sitter={i:b,gick:{x:P.x,z:P.z,a:P.a,look:P.look},t:0};resa=null;mus.x=mus.y=mus.mx=mus.my=0;saknas=0;sagt=performance.now()
 kassan();gor('sitt',b);stallMig();P.look=0
 hud.hidden=false;document.body.classList.add('bjbord');ljud('stol');return true
}
function res(tvinga){
 if(!sitter)return
 if(!tvinga&&upptagen())return visa('Spela klart handen först')
 if(B.syn().p==='bet'&&L.inne){betala(L.inne);L.inne=0}
 gor('res')
 const P=globalThis.P,g=sitter.gick;P.x=g.x;P.z=g.z;P.a=g.a;P.look=g.look
 resa={t:0,...V.kam&&{pos:V.kam.pos.clone(),q:V.kam.q.clone(),fov:V.kam.fov}};sitter=null
 hud.hidden=true;document.body.classList.remove('bjbord');if(V.jag)V.jag.g.visible=false
 K.onclose?.()
}

// ---------------------------------------------------------------- texten längst ner, plånboken och klicken
const stil=document.createElement('style')
stil.textContent=`body.bjbord :is(#tools,#hud,#kvp,#kvm-hud,#kvm-watch){display:none!important}
#bj{position:fixed;inset:0;z-index:55;font-family:UI,system-ui,sans-serif;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
#bj[hidden]{display:none}#bj .sag{position:absolute;left:0;right:0;bottom:5.2vh;text-align:center;font-size:clamp(17px,2.7vh,25px);text-shadow:0 1px 3px #000,0 0 14px #000c;pointer-events:none;background:radial-gradient(ellipse 250px 50%,#000a,#0000);padding:8px 0}
#bj .sag b{display:block;font:italic clamp(24px,4.4vh,42px)/1.15 Race,serif;color:#f3d98b}#bj .sag.vann b{color:#d6ff36}
#bj .tid{position:absolute;left:50%;bottom:3.6vh;width:min(260px,50vw);height:3px;margin-left:calc(min(260px,50vw)/-2);background:#fff2;border-radius:2px;overflow:hidden;pointer-events:none}#bj .tid i{display:block;height:100%;width:0;background:#f3d98b}
#bj .pl{position:absolute;left:3vw;top:3.4vh;font-size:20px;color:#d6ff36;text-shadow:0 1px 4px #000,0 0 10px #000a;pointer-events:none}#bj .pl small{display:block;color:#efe6cf;font-size:14px;opacity:.85}
#bj button{position:absolute;right:3vw;top:3vh;background:#0007;border:1px solid #ffffff3d;color:#fff;border-radius:8px;padding:9px 14px;font-size:15px;text-transform:none;letter-spacing:0}
#bj .tips{position:absolute;right:3vw;bottom:3.4vh;text-align:right;font-size:13px;line-height:1.5;color:#f4ecd8;opacity:.62;text-shadow:0 1px 3px #000;pointer-events:none}
@media(pointer:coarse),(max-width:760px){#bj .tips{display:none}}`
document.head.append(stil)
const hud=document.createElement('div');hud.id='bj';hud.hidden=true
hud.innerHTML='<div class="pl"></div><button type="button">Res dig · Esc</button><div class="sag"><b></b><span></span></div><div class="tid"><i></i></div><div class="tips"></div>'
document.body.append(hud)
const h$=s=>hud.querySelector(s),satTxt=(e,t)=>{if(e.textContent!==t)e.textContent=t}
h$('button').onclick=()=>res()
let not='',notT=0
function visa(t){not=t;notT=performance.now()+2200}
function replik(){   // vad dealern säger: [rubrik, rad under, vann]
 const S=B.syn(),i=minPlats(),q=S.s[i],vem=S.tu?S.s[S.tu[0]]:null,D=summa(S.d.filter(k=>k[1]>=0)).t
 if(!q)return ['','Du sätter dig vid bordet …']
 if(S.p==='bet'){const s=S.t?' · '+max(0,Math.ceil((S.t-nu())/1000))+' s':''
  if(q.ok)return ['Inga fler ändringar','Väntar på de andra'+s]
  return L.inne?['Din insats '+kr(L.inne),L.inne<MIN?'Lägsta insatsen är '+kr(MIN):'Lägg fler marker eller tryck på Dela ut'+s]:['Lägg er insats','Klicka på dina marker'+s]}
 if(!q.h.length)return S.p==='pay'?['Dealern '+(D>21?'gick över 21':'har '+D),'']:['Rundan är igång','Du är med i nästa']
 if(S.p==='deal')return S.b&&!S.d.length&&!q.h[0].c.length?['Dealern blandar','Sex nya kortlekar i skon']:['Inga fler insatser','']
 if(S.p==='ins')return ['Försäkring?',q.ia?'Väntar på de andra':'Dealern visar ess. Det kostar '+kr(floor(q.b/2))+' och betalar 2 till 1 om det är blackjack']
 if(S.p==='play'&&S.tu){const s=summa(q.h[S.tu[0]===i?S.tu[1]:0].c)
  if(S.tu[0]===i)return ['Du har '+s.t+(s.mjuk&&s.t<21?' (mjuk)':''),'Dealern visar '+(S.d[0]?RANG[S.d[0][1]%13]:'')+(q.h.length>1?' · hand '+(S.tu[1]+1)+' av '+q.h.length:'')]
  return [vem?.n+' spelar','']}
 if(S.p==='dealer')return ['Dealern har '+D,'']
 if(S.p==='pay'&&L.vann){const [w,s]=L.vann,D2=D>21?'Dealern gick över 21':'Dealern har '+D,bj=q.h.some(h=>h.x==='bj')
  return w>s?[(bj?'Blackjack! ':'')+'Du vinner '+kr(w-s),D2,1]:w===s?['Lika, du får tillbaka insatsen',D2]:w?['Du förlorar '+kr(s-w),D2]:[q.h.every(h=>h.x==='over')?'Över 21':'Dealern vinner',D2]}
 return ['','']
}
const TANGENT={Digit1:10,Digit2:25,Digit3:50,Digit4:100,Digit5:500,Numpad1:10,Numpad2:25,Numpad3:50,Numpad4:100,Numpad5:500}
function tangent(e){
 if(e.code==='Escape')return res()
 if(e.repeat)return
 if(TANGENT[e.code])return lagg(TANGENT[e.code])
 const S=B.syn().p,p=plattor();if(/^(Space|Backspace|Tab)$/.test(e.code))e.preventDefault()
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();return handling(p.includes('dela ut')?'dela ut':p.includes('igen')?'igen':'')}
 if(e.code==='Backspace'||e.code==='Digit0')return handling('bort')
 const k={KeyK:'kort',KeyS:'stanna',KeyD:'dubbla',KeyP:'dela',KeyJ:'ja',KeyN:'nej'}[e.code];if(k&&S!=='bet')handling(k)
}
// tangenterna gäller bara bordet medan man sitter: annars öppnade P (dela) telefonen också
addEventListener('keydown',e=>{if(!sitter||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.code)||/^(INPUT|TEXTAREA)$/.test(e.target?.tagName))return;e.stopImmediatePropagation();tangent(e)},true)
const mus={x:0,y:0,mx:0,my:0,nytt:false,pa:null}
hud.addEventListener('pointermove',e=>{mus.x=e.clientX/innerWidth*2-1;mus.y=1-e.clientY/innerHeight*2;mus.nytt=true;if(e.pointerType==='mouse'){mus.mx=mus.x;mus.my=mus.y}})
hud.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON'||e.button)return;mus.x=e.clientX/innerWidth*2-1;mus.y=1-e.clientY/innerHeight*2;peka();const o=mus.pa;if(!o)return;o.tryck=performance.now();if(o.v)lagg(o.v);else handling(o.vad)})
hud.addEventListener('contextmenu',e=>{e.preventDefault();handling('bort')})
let kamera0=null
function peka(){
 if(!sitter||!kamera0||!V)return
 const r=V.stral;r.setFromCamera(new T.Vector2(mus.x,mus.y),kamera0)
 const l=V.trick.filter(o=>o.pa);for(const o of l)o.yta.updateWorldMatrix(true,false)   // spelet hoppar över osynliga saker (lagen i world.js)
 const t=r.intersectObjects(l.map(o=>o.yta),false)[0]
 mus.pa=t?l.find(o=>o.yta===t.object):null
 hud.style.cursor=mus.pa?'pointer':'default'
}

// ---------------------------------------------------------------- ljuden: kort, marker och knackningar
function ljud(sort,k=1){
 const S=globalThis.sound;if(!S||!globalThis.playing||S.ac.state!=='running')return
 const ac=S.ac,t=ac.currentTime,ut_=S.out
 const brus=(at,len,f,q,v)=>{const n=floor(ac.sampleRate*len),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2
  const s=ac.createBufferSource(),fi=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;fi.type='bandpass';fi.frequency.value=f;fi.Q.value=q;g.gain.value=v*k;s.connect(fi).connect(g).connect(ut_);s.start(t+at)}
 const klick=(at,f,v,len=.05)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v*k,t+at);g.gain.exponentialRampToValueAtTime(.0005,t+at+len);o.connect(g).connect(ut_);o.start(t+at);o.stop(t+at+len+.02)}
 if(sort==='kort'){brus(0,.09,2600+Math.random()*700,.8,.34);brus(.13,.03,900,.7,.3)}
 if(sort==='vand'){brus(0,.05,1800,.7,.3);brus(.16,.04,800,.6,.38)}
 if(sort==='marker')for(let i=0,n=2+floor(Math.random()*2);i<n;i++){const f=2900+Math.random()*900;klick(i*.045+Math.random()*.012,f,.07);klick(i*.045,f*1.52,.035,.035);brus(i*.045,.012,4200,1.2,.16)}
 if(sort==='blanda')for(let i=0;i<34;i++)brus(.1+i*.045+(i>16?.3:0),.03,2100+Math.random()*900,.9,.2)
 if(sort==='knack'){brus(0,.05,260,.9,.7);brus(.12,.05,240,.9,.6)}
 if(sort==='stol'){brus(0,.16,220,.7,.5);brus(.2,.1,320,.7,.3)}
 if(sort==='vinst')[784,988,1175,1568].forEach((f,i)=>klick(i*.085,f,.05,.32))
}

// ---------------------------------------------------------------- bygget
const duk=(w,h,rita)=>{const c=document.createElement('canvas');c.width=w;c.height=h;rita(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const rund=(g,x,y,w,h,r)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function kortblad(){   // 13 x 4 kort och baksidan, allt på en bild
 const w=170,h=238
 return {w,h,tex:duk(w*13,h*5,g=>{
  const PIP={1:[[.5,.5]],2:[[.5,.2],[.5,.8]],3:[[.5,.2],[.5,.5],[.5,.8]],4:[[.3,.2],[.7,.2],[.3,.8],[.7,.8]],5:[[.3,.2],[.7,.2],[.5,.5],[.3,.8],[.7,.8]],6:[[.3,.2],[.7,.2],[.3,.5],[.7,.5],[.3,.8],[.7,.8]],7:[[.3,.2],[.7,.2],[.5,.35],[.3,.5],[.7,.5],[.3,.8],[.7,.8]],8:[[.3,.2],[.7,.2],[.5,.35],[.3,.5],[.7,.5],[.5,.65],[.3,.8],[.7,.8]],
   9:[[.3,.18],[.7,.18],[.3,.39],[.7,.39],[.5,.5],[.3,.61],[.7,.61],[.3,.82],[.7,.82]],10:[[.3,.18],[.7,.18],[.5,.29],[.3,.39],[.7,.39],[.3,.61],[.7,.61],[.5,.71],[.3,.82],[.7,.82]]}
  g.textAlign='center';g.textBaseline='middle'
  const ram=(x,y,f)=>{g.fillStyle='#8d8778';rund(g,x+1,y+1,w-2,h-2,15);g.fill();g.fillStyle=f;rund(g,x+3,y+3,w-6,h-6,13);g.fill()}
  const vrid=(x,y,f)=>{for(const s of [0,1]){g.save();g.translate(x+w/2,y+h/2);if(s)g.rotate(PI);f();g.restore()}}
  for(let c=0;c<52;c++){const r=c%13,s=floor(c/13),x=r*w,y=s*h,farg=ROD(c)?'#c4121f':'#15171b',S=TECKEN[s]+'\uFE0E'
   ram(x,y,'#fdfbf5')
   vrid(x,y,()=>{g.fillStyle=farg;g.font='bold '+(r===9?46:54)+'px Georgia,serif';if(r===9)g.fillText('10',-w/2+30,-h/2+36,42);else g.fillText(RANG[r],-w/2+27,-h/2+36);g.font='38px Georgia,serif';g.fillText(S,-w/2+27,-h/2+78)})
   if(r<10){g.fillStyle=farg;g.font=(r===0?112:42)+'px Georgia,serif'
    for(const [u,v] of PIP[r+1]){g.save();g.translate(x+w*(.5+(u-.5)*(r?1.02:1)),y+h*(.5+(v-.5)*.92));if(v>.5)g.rotate(PI);g.fillText(S,0,4);g.restore()}}
   else{   // knekt, dam och kung: en egen enkel figur, spegelvänd uppe och nere
    g.save();rund(g,x+50,y+26,w-100,h-52,6);g.fillStyle='#f3ead2';g.fill();g.strokeStyle='#b08a3a';g.lineWidth=2;g.stroke();g.clip()
    vrid(x,y,()=>{const a=ROD(c)?'#c4121f':'#1f3f8c',b='#e2b23c'
     g.fillStyle=a;g.beginPath();g.moveTo(-35,0);g.lineTo(-30,-32);g.lineTo(0,-44);g.lineTo(30,-32);g.lineTo(35,0);g.fill()
     g.fillStyle=b;g.beginPath();g.moveTo(-9,0);g.lineTo(-6,-42);g.lineTo(6,-42);g.lineTo(9,0);g.fill();g.fillRect(-35,-8,70,4)
     g.fillStyle=r===11?'#a8642a':'#5a3a22';g.beginPath();g.ellipse(0,-58,r===11?17:14,r===11?21:16,0,0,7);g.fill();if(r===11)g.fillRect(-17,-58,34,20)
     g.fillStyle='#f0c9a4';g.beginPath();g.ellipse(0,-58,10.5,13,0,0,7);g.fill();g.fillStyle='#222';g.fillRect(-5,-61,2.6,2.6);g.fillRect(2.6,-61,2.6,2.6);g.fillStyle='#b0463a';g.fillRect(-3,-52,6,1.8)
     if(r===12){g.fillStyle='#5a3a22';g.beginPath();g.moveTo(-10,-54);g.lineTo(10,-54);g.lineTo(0,-38);g.fill();g.fillStyle='#b0463a';g.fillRect(-3,-52,6,2)}
     g.fillStyle=b;g.beginPath();if(r===10){g.moveTo(-15,-68);g.lineTo(15,-68);g.lineTo(13,-77);g.lineTo(-13,-77)}else{g.moveTo(-14,-69);g.lineTo(-16,-86);g.lineTo(-7,-77);g.lineTo(0,-89);g.lineTo(7,-77);g.lineTo(16,-86);g.lineTo(14,-69)}g.fill()
     if(r===10){g.strokeStyle=a;g.lineWidth=4;g.beginPath();g.moveTo(11,-75);g.quadraticCurveTo(24,-88,17,-93);g.stroke()}})
    g.restore()}}
  const y=4*h;ram(0,y,'#fdfbf5');g.save();rund(g,11,y+11,w-22,h-22,8);g.clip();g.fillStyle='#8c1222';g.fillRect(0,y,w,h);g.strokeStyle='#d98a8f';g.lineWidth=2
  for(let i=-h;i<w+h;i+=13){g.beginPath();g.moveTo(i,y);g.lineTo(i+h,y+h);g.moveTo(i+h,y);g.lineTo(i,y+h);g.stroke()}
  g.fillStyle='#8c1222';g.beginPath();g.arc(w/2,y+h/2,33,0,7);g.fill();g.strokeStyle='#f3d98b';g.lineWidth=3;g.stroke();g.fillStyle='#f3d98b';g.font='bold 42px Georgia,serif';g.fillText('K',w/2,y+h/2+3);g.restore()
 })}
}
function filt(){   // trycket på filten. Vänster på bilden är +z, ner är mot spelarna
 const S=900,W=2.12*S,H=1.24*S,X=z=>(1.06-z)*S,Y=x=>(x+.2)*S
 return duk(W,H,g=>{
  g.fillStyle='#125c38';g.fillRect(0,0,W,H)
  for(let i=0;i<26000;i++){g.fillStyle=Math.random()<.5?'#0f523155':'#16683f55';g.fillRect(Math.random()*W,Math.random()*H,2,2)}   // tygets struktur
  const s=g.createRadialGradient(X(0),Y(.35),80,X(0),Y(.35),S*1.05);s.addColorStop(0,'#ffffff12');s.addColorStop(1,'#00000059');g.fillStyle=s;g.fillRect(0,0,W,H)
  g.textAlign='center';g.textBaseline='middle'
  const GULD='#e3c069',bage=(r,a,b)=>{g.beginPath();g.arc(X(0),Y(0),r*S,a,b);g.stroke()}
  const text=(t,r,font,f,mellan=1)=>{g.font=font;g.fillStyle=f;const l=[...t].map(c=>g.measureText(c).width*mellan/S/r);let v=l.reduce((a,b)=>a+b,0)/2
   ;[...t].forEach((c,i)=>{v-=l[i]/2;const [x,z]=pol(v,r);g.save();g.translate(X(z),Y(x));g.rotate(v);g.fillText(c,0,0);g.restore();v-=l[i]/2})}
  g.strokeStyle=GULD;g.lineWidth=3;bage(.283,.06,PI-.06);bage(.345,.05,PI-.05)
  text('FÖRSÄKRING BETALAR 2 TILL 1',.314,'600 27px Georgia,serif','#f2e6c4',1.13)
  text('BLACKJACK BETALAR 3 TILL 2',.415,'bold 52px Georgia,serif',GULD,1.1)
  text('Dealern måste ta kort på 16 och stanna på alla 17',.475,'italic 25px Georgia,serif','#f2e6c4',1.07)
  g.strokeStyle='#e3c06999';g.lineWidth=2.5
  for(const v of VINKEL){const [x,z]=pol(v,R_KORT),[bx,bz]=pol(v,R_BET)
   g.save();g.translate(X(z),Y(x));g.rotate(v);rund(g,-.060*S,-.076*S,.120*S,.152*S,9);g.stroke();g.restore()
   g.save();g.lineWidth=5;g.strokeStyle=GULD;g.beginPath();g.arc(X(bz),Y(bx),.05*S,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(X(bz),Y(bx),.058*S,0,7);g.stroke();g.fillStyle='#0c4a2c';g.beginPath();g.arc(X(bz),Y(bx),.046*S,0,7);g.fill();g.restore()}
  for(const z of [.054,-.054]){g.strokeStyle='#e3c06977';rund(g,X(z)-.050*S,Y(.15)-.068*S,.10*S,.136*S,8);g.stroke()}
  g.font='bold 30px Georgia,serif';g.fillStyle='#e3c069aa';g.fillText('KVICKSUND',X(.50),Y(.06));g.fillText('CASINO',X(-.48),Y(.06))
 })
}
function sattIhop(lista){   // flera former till en
 const p=[],n=[];for(const [geo,x,y,z,ry=0] of lista){const g=geo.index?geo.toNonIndexed():geo.clone();g.rotateY(ry);g.translate(x,y,z);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g
}
// alla fasta delar med samma material blir en enda sak att rita (förut över hundra)
function smalt(rot,utom){
 const m=new Map(),bort=[],M=new T.Matrix4();rot.updateMatrixWorld(true);const inv=new T.Matrix4().copy(rot.matrixWorld).invert()
 rot.traverse(o=>{if(!o.isMesh||o===utom)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(M.multiplyMatrices(inv,o.matrixWorld));if(!m.has(o.material))m.set(o.material,[]);m.get(o.material).push(g);bort.push(o)})
 for(const o of bort)o.parent.remove(o)
 for(const [mat,l] of m){const g=new T.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['uv',2]]){const a=new Float32Array(l.reduce((s,q)=>s+q.attributes.position.count*n,0));let i=0;for(const q of l){if(q.attributes[k])a.set(q.attributes[k].array,i);i+=q.attributes.position.count*n}g.setAttribute(k,new T.BufferAttribute(a,n))}
  const o=new T.Mesh(g,mat);o.receiveShadow=true;rot.add(o)}
}
// en figur som aldrig byter kläder: varje kroppsdel blir en enda sak med färgerna i hörnen
function smaltFigur(rot){
 const mat=new T.MeshLambertMaterial({vertexColors:true}),grupper=[];rot.traverse(o=>{if(!o.isMesh)grupper.push(o)})
 for(const p of grupper){const l=p.children.filter(o=>o.isMesh&&o.visible&&!o.children.length&&!Array.isArray(o.material)&&!o.material.map&&!o.material.transparent);if(l.length<2)continue
  const P_=[],N=[],C=[];for(const o of l){o.updateMatrix();const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix),c=o.material.color;P_.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(c.r,c.g,c.b);p.remove(o)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));const o=new T.Mesh(g,mat);o.receiveShadow=true;p.add(o)}
 rot.traverse(o=>{if(o.isMesh)o.castShadow=false})
}
function bygg(T_,scene,plats){
 T=T_;G=new T.Group();G.position.set(plats.x,plats.y,plats.z);G.rotation.y=-plats.a;scene.add(G)
 const lam=(c,o={})=>new T.MeshLambertMaterial({...(typeof c==='number'?{color:c}:{map:c}),...o}),fong=(c,s=60,sp=0x666666)=>new T.MeshPhongMaterial({color:c,shininess:s,specular:sp})
 const satt_=(geo,mat,x,y,z,o={})=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(o.ry)m.rotation.y=o.ry;if(o.rx)m.rotation.x=o.rx;if(o.rz)m.rotation.z=o.rz;m.receiveShadow=true;(o.i||G).add(m);return m}
 const MORK=fong(0x2a1710,45,0x554433),TRA=fong(0x4a2a18,50,0x665544),LADER=fong(0x1a1412,35,0x4a4038),MASS=fong(0xc9a24a,90,0xffe9b0),SVART=fong(0x131316,70),KROM=fong(0xb9bec6,110,0xffffff)
 // ---- skivan: halvcirkel med rak kant mot dealern
 {const p=[],uv=[],ix=[],N=56,D=-.14,W=2.12,H=1.24;const lagg_=(x,z)=>{p.push(x,0,z);uv.push((1.06-z)/W,1-(x+.2)/H)}
  lagg_(.3,0);const kant=[[D,-BANK]];for(let i=0;i<=N;i++)kant.push(pol(-PI/2+PI*i/N,BANK));kant.push([D,BANK]);for(const k of kant)lagg_(...k);lagg_(D,-BANK)
  for(let i=1;i<p.length/3-1;i++)ix.push(0,i+1,i)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
  satt_(g,lam(filt()),0,TOPP,0,{skugga:false})}
 const halv=(r0,r1,h,mat,y)=>satt_(new T.CylinderGeometry(r0,r1,h,48,1,true,0,PI),mat,0,y,0)   // 0..PI i three = +x-halvan
 halv(BANK+.075,BANK-.02,.13,TRA,TOPP-.075);halv(BANK-.02,BANK-.06,.02,MASS,TOPP-.15)
 const ring=satt_(new T.TorusGeometry(BANK+.045,.046,10,56,PI),LADER,0,TOPP+.006,0);ring.rotation.set(-PI/2,0,-PI/2,'XYZ')   // stoppad kant i läder
 for(const s of [-1,1]){satt_(new T.CylinderGeometry(.046,.046,.14,12),LADER,-.07,TOPP+.006,s*(BANK+.045),{rz:PI/2});satt_(new T.SphereGeometry(.046,12,8),LADER,-.14,TOPP+.006,s*(BANK+.045))}
 satt_(new T.BoxGeometry(.05,.16,2*BANK+.1),TRA,-.165,TOPP-.07,0);satt_(new T.BoxGeometry(.15,.13,.03),TRA,-.07,TOPP-.075,BANK+.05);satt_(new T.BoxGeometry(.15,.13,.03),TRA,-.07,TOPP-.075,-BANK-.05)
 satt_(new T.CylinderGeometry(.30,.42,TOPP-.2,24),MORK,.30,(TOPP-.2)/2+.05,0);satt_(new T.CylinderGeometry(.52,.56,.06,28),MORK,.30,.03,0);satt_(new T.CylinderGeometry(.425,.425,.02,24),MASS,.30,.075,0)
 {const f=satt_(new T.TorusGeometry(BANK-.02,.014,8,48,PI*.92),MASS,0,.25,0);f.rotation.set(-PI/2,0,-PI/2+PI*.04)}   // fotstöd i mässing
 for(const v of [-60,-20,20,60]){const [x,z]=pol(v*PI/180,BANK-.02);satt_(new T.CylinderGeometry(.012,.012,.25,8),MASS,x,.125,z)}
 // muggar i kanten mellan platserna, och ett par glas
 for(const [i,v] of [-56,-28,0,28,56].entries()){const [x,z]=pol(v*PI/180,BANK+.045);satt_(new T.CylinderGeometry(.036,.036,.012,16),MASS,x,TOPP+.05,z,{skugga:false});satt_(new T.CircleGeometry(.029,16),SVART,x,TOPP+.0565,z,{rx:-PI/2,skugga:false})
  if(i===1||i===4){satt_(new T.CylinderGeometry(.027,.022,.085,14),new T.MeshLambertMaterial({color:0xdfeef5,transparent:true,opacity:.35}),x,TOPP+.095,z,{skugga:false});satt_(new T.CylinderGeometry(.024,.021,.045,14),new T.MeshLambertMaterial({color:i===1?0xb5651d:0xd9b84a,transparent:true,opacity:.85}),x,TOPP+.078,z,{skugga:false})}}
 // pallarna: rund dyna, krom och fotring
 for(const v of VINKEL){const [x,z]=pol(v,R_PALL);satt_(new T.CylinderGeometry(.17,.18,.03,20),KROM,x,.015,z);satt_(new T.CylinderGeometry(.026,.03,.6,10),KROM,x,.32,z);const f=satt_(new T.TorusGeometry(.12,.011,6,20),KROM,x,.24,z);f.rotation.x=PI/2
  satt_(new T.CylinderGeometry(.185,.165,.075,22),LADER,x,.655,z);satt_(new T.CylinderGeometry(.187,.187,.014,22),MASS,x,.625,z)}
 // ---- dealerns saker: markerlåda, skon, slasken och skylten med insatserna
 satt_(new T.BoxGeometry(.145,.03,.56),SVART,-.035,TOPP+.012,0);satt_(new T.BoxGeometry(.125,.006,.54),lam(0x2b2b30),-.035,TOPP+.0285,0)
 {const s=new T.Group();s.position.set(-.02,TOPP,-.70);s.rotation.y=.42;G.add(s);satt_(new T.BoxGeometry(.26,.075,.105),SVART,-.02,.045,0,{i:s,rz:-.12});satt_(new T.BoxGeometry(.05,.03,.10),fong(0x8c1222,80),.125,.022,0,{i:s,rz:-.5});satt_(new T.BoxGeometry(.262,.004,.088),MASS,-.02,.086,0,{i:s,rz:-.12})
  satt_(new T.PlaneGeometry(.06,.084),lam(0xf4efe2),.128,.040,0,{i:s,rx:-PI/2,rz:-PI/2,skugga:false})}
 {const s=new T.Group();s.position.set(-.02,TOPP,.72);G.add(s);satt_(new T.BoxGeometry(.13,.008,.10),SVART,0,.004,0,{i:s});for(const k of [-1,1])satt_(new T.BoxGeometry(.13,.07,.006),new T.MeshLambertMaterial({color:0x9a2a2a,transparent:true,opacity:.6}),0,.04,k*.05,{i:s,skugga:false})
  V0.slask=satt_(new T.BoxGeometry(KH,1,KB),lam(0xf0ece0),0,.01,0,{i:s});V0.slask.scale.y=.012;V0.slask.position.y=.014}
 {const s=duk(384,200,(g,w,h)=>{g.fillStyle='#14161b';g.fillRect(0,0,w,h);g.strokeStyle='#c9a24a';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.textAlign='center';g.fillStyle='#f3d98b';g.font='bold 50px Georgia,serif';g.fillText('BLACKJACK',w/2,70);g.fillStyle='#fff';g.font='bold 40px Arial';g.fillText(MIN+'–'+MAX+' kr',w/2,130);g.font='24px Arial';g.fillText('6 kortlekar',w/2,170)})
  const m=satt_(new T.BoxGeometry(.012,.085,.16),SVART,.10,TOPP+.045,.70,{rz:.22,ry:-.5});satt_(new T.PlaneGeometry(.152,.079),lam(s,{emissive:0xffffff,emissiveMap:s,emissiveIntensity:.35}),.0075,0,0,{i:m,ry:PI/2,skugga:false})}
 // ---- taklampan över bordet
 satt_(new T.CylinderGeometry(.006,.006,.36,6),MASS,.42,2.15,0,{skugga:false})
 {const s=satt_(new T.CylinderGeometry(.07,.30,.17,28,1,true),new T.MeshPhongMaterial({color:0x0f4a2a,shininess:80,side:T.DoubleSide}),.42,1.90,0,{skugga:false});satt_(new T.TorusGeometry(.30,.008,6,32),MASS,0,-.085,0,{i:s,rx:PI/2,skugga:false});satt_(new T.CircleGeometry(.20,24),new T.MeshBasicMaterial({color:0xfff0c4}),0,-.03,0,{i:s,rx:PI/2,skugga:false})}
 smalt(G,V0.slask)
 // ---- det som rör sig
 const blad=kortblad(),kortMat=new T.MeshLambertMaterial({map:blad.tex,alphaTest:.5,emissive:0xffffff,emissiveMap:blad.tex,emissiveIntensity:.16})
 const sida=(c,ned)=>{const g=new T.PlaneGeometry(KB,KH);g.rotateX(-PI/2);if(ned)g.rotateZ(PI);g.translate(0,ned?-.0004:.0004,0);const [k,r]=c<0?[0,4]:[c%13,floor(c/13)],u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,(k+u.getX(i))/13,(4-r+u.getY(i))/5);return g}
 const geo=new Map(),fram=c=>{if(!geo.has(c))geo.set(c,sida(c,false));return geo.get(c)},bak=sida(-1,true)
 const inst=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;o.receiveShadow=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);G.add(o);return o}
 const CR=.0205,CT=.0046,kropp=new T.CylinderGeometry(CR,CR,CT*.94,20),flack=sattIhop([0,1,2,3,4,5].map(i=>[new T.BoxGeometry(.004,CT*.97,.0085),cos(i*PI/3)*(CR-.0014),0,sin(i*PI/3)*(CR-.0014),-i*PI/3]))
 const marker=inst(kropp,new T.MeshPhongMaterial({color:0xffffff,shininess:40,specular:0x333333}),900),flackar=inst(flack,new T.MeshLambertMaterial({color:0xf4f0e4}),900)
 const lock={};for(const v of VALOR){const t=duk(128,128,g=>{const f='#'+FARG[v].toString(16).padStart(6,'0');g.fillStyle='#f4f0e4';g.fillRect(0,0,128,128);g.fillStyle=f;g.beginPath();g.arc(64,64,64,0,7);g.fill();g.fillStyle='#f4f0e4';for(let i=0;i<6;i++){g.beginPath();g.moveTo(64,64);g.arc(64,64,64,i*PI/3-.2,i*PI/3+.2);g.fill()}g.fillStyle=f;g.beginPath();g.arc(64,64,48,0,7);g.fill();g.fillStyle='#f8f4e8';g.beginPath();g.arc(64,64,38,0,7);g.fill();g.fillStyle='#17181c';g.font='bold '+(v>99?36:44)+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(v,64,67)})
  const c=new T.CircleGeometry(CR,24);c.rotateX(-PI/2);lock[v]=inst(c,lam(t,{emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12}),90)}
 // dealerns markerlåda är full av marker som ligger på högkant
 {const l=[];for(let r=0;r<9;r++)for(let i=0;i<21;i++)l.push([[1,5,10,25,50,100,500,100,25][r],-.085+i*CT*1.02,-.232+r*.058]);const m=inst(kropp,marker.material,l.length),f=inst(flack,flackar.material,l.length),o=new T.Object3D(),c=new T.Color();l.forEach(([v,x,z],i)=>{o.position.set(x,TOPP+.032,z);o.rotation.set(i*1.7,0,PI/2,'ZXY');o.updateMatrix();m.setMatrixAt(i,o.matrix);f.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(FARG[v]))});m.count=f.count=l.length}
 // plattorna på bordskanten: knapparna man trycker på
 const NAMN={'kort':['KORT','K'],'stanna':['STANNA','S'],'dubbla':['DUBBLA','D'],'dela':['DELA','P'],'dela ut':['DELA UT','Enter'],'bort':['TA TILLBAKA','0'],'igen':['SAMMA IGEN','Enter'],'ja':['FÖRSÄKRA','J'],'nej':['NEJ TACK','N']},trick=[]
 for(const [vad,[namn,tan]] of Object.entries(NAMN)){const g=new T.Group();G.add(g);g.visible=false;const b=['bort','igen','dela ut','ja','nej'].includes(vad)?.128:.096
  satt_(new T.BoxGeometry(b,.012,.048),MASS,0,0,0,{i:g});const t=duk(floor(b*4000),192,(c,w,h)=>{c.fillStyle=vad==='stanna'||vad==='nej'?'#7a1220':vad==='bort'?'#3a3a40':'#14532f';c.fillRect(0,0,w,h);c.strokeStyle='#f3d98b';c.lineWidth=7;c.strokeRect(9,9,w-18,h-18);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff8e2';c.font='bold '+(namn.length>8?62:74)+'px Arial';c.fillText(namn,w/2,h*.43,w-40);c.fillStyle='#f3d98b';c.font='bold 34px Arial';c.fillText(tan,w/2,h*.79)})
  const p=satt_(new T.PlaneGeometry(b-.006,.042),lam(t,{emissive:0xffffff,emissiveMap:t,emissiveIntensity:.45}),0,.0066,0,{i:g,rx:-PI/2,skugga:false})
  const yta=new T.Mesh(new T.BoxGeometry(b+.012,.03,.078));yta.visible=false;g.add(yta);trick.push({vad,g,b,yta,ljus:p.material,k:0,pa:false})}
 VALJ.forEach(v=>{const yta=new T.Mesh(new T.BoxGeometry(.055,.09,.055));yta.visible=false;G.add(yta);trick.push({v,yta,k:0,pa:false})})
 {const yta=new T.Mesh(new T.CylinderGeometry(.055,.055,.07,14));yta.visible=false;G.add(yta);trick.push({vad:'bort',yta,k:0,pa:false,bet:true})}
 const sken=new T.Mesh(new T.RingGeometry(.05,.066,40),new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:0,depthWrite:false}));sken.rotation.x=-PI/2;sken.position.y=TOPP+.0015;G.add(sken)   // skenet runt den som är på tur
 V={...V0,fram,bak,kortMat,marker,flackar,lock,trick,sken,kort:new Map(),hogar:new Map(),skyltar:[],stral:new T.Raycaster(),CT,o:new T.Object3D(),c:new T.Color(),dealer:null,jag:null,kam:null,gest:[],fas:'',fasT:0,slaskN:0,nara:false,mal:null}
}
const V0={}

// ---------------------------------------------------------------- gubbarna: armar som når fram till en punkt
const NED=()=>V.ned||(V.ned=new T.Vector3(0,-1,0))
function nå(arm,fore,k,mal){   // mal i världen. Överarm .29, underarm till handen .30
 const p=arm.parent;p.updateWorldMatrix(true,false)
 const m=V.im||(V.im=new T.Matrix4()),v=(V.nv||(V.nv=new T.Vector3())).copy(mal).applyMatrix4(m.copy(p.matrixWorld).invert()).sub(arm.position),a=.29,b=.30,d=min(a+b-.004,max(.14,v.length()))
 v.normalize();const pol_=(V.np||(V.np=new T.Vector3())).set(k*.75,-1,-.35);pol_.addScaledVector(v,-pol_.dot(v)).normalize()
 const c=max(-1,min(1,(a*a+d*d-b*b)/(2*a*d))),upp=(V.nu||(V.nu=new T.Vector3())).copy(v).multiplyScalar(c).addScaledVector(pol_,sqrt(1-c*c))
 arm.quaternion.setFromUnitVectors(NED(),upp);const f=v.multiplyScalar(d).addScaledVector(upp,-a).normalize()
 fore.quaternion.setFromUnitVectors(NED(),f).premultiply((V.nq||(V.nq=new T.Quaternion())).copy(arm.quaternion).invert())
}
const armar=f=>f.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a)   // life.js ger [arm,k,armbåge], world.js [arm,armbåge,k]
function benen(f){for(const [hip,knee,k] of f.legs){hip.rotation.set(-1.42,0,(k||0)*.10);knee.rotation.set(1.05,0,0)}}
function handerna(f,i,brett=.18){   // händerna vilar på kanten, och rör sig när man spelar
 const v=VINKEL[i],R=[sin(v),-cos(v)],g=V.gest[i],t=g?(performance.now()-g.t)/1000:9,p=V.hm||(V.hm=new T.Vector3())
 for(const [arm,fore,k] of armar(f)){
  let r=.985,s=-k*brett,y=TOPP+.085
  if(k<0&&t<1.05){const u=min(1,t/.22)*min(1,(1.05-t)/.25),e=mjuk(u)
   if(g.vad==='kort'){r-=.20*e;s-=(brett-.12)*e;y+=(-.035+.05*abs(sin(t*13)))*e}
   else if(g.vad==='stanna'){r-=.18*e;s+=.09*sin(t*11)*e-(brett-.13)*e;y+=.03*e}
   else{r-=.17*e;s-=(brett-.05)*e;y-=.02*e}}
  const [x,z]=pol(v,r);p.set(x+R[0]*s,y,z+R[1]*s);G.localToWorld(p);nå(arm,fore,k,p)}
}
const egen=vad=>{const i=minPlats();if(i>=0&&V)V.gest[i]={vad,t:performance.now()}}
// world.js: de andra spelarnas gubbar sätts på sina pallar
function sitt(w,id){
 if(!V||!V.nara)return false
 const i=B.plats(id);if(i<0)return false
 const [x,z]=pol(VINKEL[i],R_PALL),p=G.localToWorld((V.sp||(V.sp=new T.Vector3())).set(x,-.115,z));w.g.position.copy(p);w.g.rotation.set(0,riktning(VINKEL[i])+G.rotation.y,0);benen(w)
 const S=B.syn(),h=w.head?.[0];if(h)h.rotation.set(.22,0,0)
 handerna(w,i);return true
}
function dealern(dt){
 let D=V.dealer
 if(!D){if(!globalThis.KVrider)return
  const f=globalThis.KVrider();G.add(f.g);f.dress(['#f1efe8','#17181d','#101114',null,'','0.1','180.78.1.0.0']);f.g.visible=true
  const l=(x,y,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);f.g.add(m);return m}
  l(0,1.09,0,.428,.47,.296,0x1b1c22);for(const k of [-1,1])l(k*.135,1.29,.02,.10,.14,.27,0x1b1c22)   // väst
  const extra=[l(0,1.355,.152,.05,.045,.03,0x9c1424)];for(const k of [-1,1])extra.push(l(k*.043,1.355,.150,.045,.062,.026,0xb5182a))   // fluga
  extra.push(l(-.12,1.22,.15,.075,.028,.008,0xc9a24a))   // namnskylt
  smaltFigur(f.g);globalThis.KVmanna(f,{st:['#f1efe8','#17181d','#101114',null,'','0.1','180.78.1.0.0'],farg:{fall:'#1b1c22',mage:'#1b1c22',brost:'#1b1c22'},extra,full:true})   // Oskar 0.279
  D=V.dealer={f,huvud:0,lut:.12,h:[null,null].map(()=>new T.Vector3()),mal:[new T.Vector3(),new T.Vector3()],start:false}}
 const f=D.f,t=performance.now()/1000,S=B.syn(),q=V.akt,u=q?(performance.now()-q.t)/1000:9
 f.g.position.set(-.40,-.012+.004*sin(t*1.7),0)
 // vila: händerna framför magen på bordet. Vänster (dealerns, mot skon) drar kortet, höger lägger ut och betalar
 D.mal[0].set(-.135,TOPP+.075,.17);D.mal[1].set(-.135,TOPP+.075,-.17);let lut=.13,titt=S.p==='play'&&S.tu?VINKEL[S.tu[0]]:0,ned=.24
 if(q&&u<q.len){const e=mjuk(min(1,u/.13))*mjuk((q.len-u)/.2),hz=max(-.62,min(.62,q.z)),hx=min(.24,q.x*.5)
  if(q.vad==='kort'){D.mal[1].set(.03,TOPP+.07,-.60+.34*mjuk((u-.1)/.16));D.mal[0].set(hx*.55,TOPP+.075,hz*.55);lut=.13+.13*e;titt=atan2(q.z,q.x)*.8}
  else{D.mal[0].set(hx,TOPP+.06,hz*.8);lut=.13+.15*e;titt=atan2(q.z,max(.15,q.x))*.7}ned=.3}
 if(S.b&&S.p==='deal'&&!S.d.length&&!S.s.some(k=>k?.h[0]?.c.length)){const b=sin(t*16);D.mal[0].set(-.03,TOPP+.10+.03*b,.07);D.mal[1].set(-.03,TOPP+.10-.03*b,-.07);lut=.2;titt=0;ned=.4}   // blandar
 const k=D.start?1-Math.exp(-dt*13):1;D.start=true
 D.lut+=(lut-D.lut)*k*.7;D.huvud+=(titt-D.huvud)*(1-Math.exp(-dt*6));f.g.rotation.set(D.lut,PI/2,0,'YXZ');f.head.rotation.set(ned-D.lut,-D.huvud*.85,0)
 for(const a of armar(f)){const j=a[2]<0?0:1,p=D.h[j];p.lerp(D.mal[j],k);nå(a[0],a[1],a[2],G.localToWorld((V.dv||(V.dv=new T.Vector3())).copy(p)))}
}
const akt=(vad,x,z,len=.55)=>{V.akt={vad,x,z,len,t:performance.now()}}

// ---------------------------------------------------------------- korten
function kortMal(){   // var varje kort ska ligga: nummer → [kort, x, z, lager, vridning]
 const S=B.syn(),m=new Map()
 S.s.forEach((q,i)=>{if(!q)return;const v=VINKEL[i],R=[sin(v),-cos(v)],fi=atan2(cos(v),sin(v)),n=q.h.length
  q.h.forEach((h,j)=>{const br=n>1?BRED(n):0,s=(j-(n-1)/2)*br
   h.c.forEach(([id,c],k)=>{const tvar=h.k==='dubblad'&&k===2||h.k==='over'&&k===2&&h.b>q.b,st=n>1?.019:.024,r=R_KORT-k*(n>1?.026:.021)+(tvar?.03:0),a=s+(k-(h.c.length>1?.5:0))*st
    const [x,z]=pol(v,r);m.set(id,[c,x+R[0]*a,z+R[1]*a,k,fi+(tvar?PI/2:0)])})})})
 const n=S.d.length;S.d.forEach(([id,c],k)=>m.set(id,[c,.15,(max(2,n)-1)*.054-k*.108,k,PI/2]))
 return m
}
function korten(dt){
 const m=kortMal(),t=performance.now()
 for(const [id,[c,x,z,lager,fi]] of m){
  let k=V.kort.get(id)
  if(!k){const o=new T.Group(),a=new T.Mesh(V.fram(c),V.kortMat),b=new T.Mesh(V.bak,V.kortMat);o.add(a,b);G.add(o)
   k={o,a,b,c,fran:[.12,TOPP+.03,-.63,PI/2-.42,PI],x:0,z:0,t:t+(V.kort.size&&V.fasT&&t-V.fasT<150?0:90),len:360,nytt:true};V.kort.set(id,k);akt('kort',x,z);ljud('kort',V.lang)}
  const ned=c<0?PI:0
  if(k.nytt||k.x!==x||k.z!==z||k.fi!==fi||k.ned!==ned){
   if(!k.nytt){const o=k.o;k.fran=[o.position.x,o.position.y,o.position.z,o.rotation.y,o.rotation.z];k.t=t;k.len=k.ned!==ned?520:300;if(k.ned!==ned){akt('vand',x,z,.7);ljud('vand',V.lang)}}
   k.nytt=false;k.x=x;k.z=z;k.fi=fi;k.vand=k.ned!==undefined&&k.ned!==ned;k.ned=ned;k.y=TOPP+.0016+lager*.0013}
  if(k.c!==c){k.c=c;k.a.geometry=V.fram(c)}
 }
 for(const [id,k] of V.kort){
  if(!m.has(id)&&!k.bort){k.bort=t+V.kort.size*0;const o=k.o;k.fran=[o.position.x,o.position.y,o.position.z,o.rotation.y,o.rotation.z];k.t=t+hypot(k.x,k.z)*160;k.len=420;k.x=-.02;k.z=.72;k.y=TOPP+.03;k.fi=0;k.ned=PI;if(V.slaskN===0||t-V.slaskT>700){akt('slask',.0,.55,.9);ljud('kort',V.lang)}V.slaskN++;V.slaskT=t}
  const u=(t-k.t)/k.len,e=ut(u),f=k.fran,o=k.o;o.visible=u>0||f[4]!==PI||f[2]!==-.63
  const vik=mjuk(min(1,max(0,k.vand?u:(u-.35)/.65)));let dy=k.fi-f[3];dy=atan2(sin(dy),cos(dy))
  o.position.set(f[0]+(k.x-f[0])*e,f[1]+(k.y-f[1])*e+sin(PI*min(1,max(0,u)))*(k.vand?.055:.02),f[2]+(k.z-f[2])*e);o.rotation.set(0,f[3]+dy*e,f[4]+(k.ned-f[4])*vik,'YXZ')
  {const upp=cos(o.rotation.z);k.a.visible=upp>-.98;k.b.visible=upp<.98}   // bara sidan som syns ritas
  if(k.bort&&u>=1){G.remove(o);V.kort.delete(id)}
 }
 const s=min(1,V.slaskN/200);V.slask.scale.y=.004+.05*s;V.slask.position.y=.009+.025*s;if(B.syn().b)V.slaskN=0
}

// ---------------------------------------------------------------- markerna
const vaxla=n=>{const l=[];for(const v of VALOR)while(n>=v&&l.length<24){l.push(v);n-=v}return l}
function hogMal(){   // namn → {n: summa, x, z, fran}
 const S=B.syn(),m=new Map(),t=performance.now()-V.fasT,mi=minPlats()
 S.s.forEach((q,i)=>{if(!q)return;const v=VINKEL[i],R=[sin(v),-cos(v)],hem=pol(v,1.0),vid=(s,r=R_BET)=>{const [x,z]=pol(v,r);return [x+R[0]*s,z+R[1]*s]}
  if(S.p==='bet'){const n=i===mi&&S.r===L.r?L.inne:q.b;if(n)m.set(i+'h0',{n,p:vid(0),fran:hem});return}
  const nh=q.h.length
  if(q.i){const over=S.p==='pay',vann=over&&q.w>=q.i*3&&S.d.length===2&&summa(S.d).t===21,p=over&&t>700?vann?t>2700?hem:vid(0,.30):[-.03,0]:vid(0,.31);m.set(i+'f',{n:q.i,p,fran:hem,bort:over&&t>(vann?3100:1150)});if(vann&&t>900)m.set(i+'fv',{n:q.i*2,p:t>2700?hem:vid(.05,.30),fran:[-.03,0],bort:t>3100})}
  q.h.forEach((h,j)=>{const s=nh>1?(j-(nh-1)/2)*BRED(nh):0,dub=h.b>q.b?q.b:0,bas=h.b-dub,ut_=S.p==='pay'&&h.x,w=h.x==='vinst'||h.x==='bj',f=h.x==='forlust'||h.x==='over',start=350+i*160
   const p=!ut_?vid(s):f&&t>start?[-.03,v*.2]:!f&&t>3000?hem:vid(s),b=ut_&&(f?t>start+430:t>3420)
   m.set(i+'h'+j,{n:bas,p,fran:hem,bort:b});if(dub)m.set(i+'d'+j,{n:dub,p:!ut_||p[0]===vid(s)[0]?vid(s+.046):p,fran:hem,bort:b})
   if(ut_&&w&&t>start+300)m.set(i+'v'+j,{n:h.x==='bj'?Math.ceil(h.b*1.5):h.b,p:t>3000?hem:vid(s-(.048)),fran:[-.03,v*.2],bort:b})})
 })
 return m
}
function markerna(){
 const m=hogMal(),t=performance.now(),{marker,flackar,lock,o,c,CT}=V;let n=0,ror=false,sig=''
 for(const [id,q] of m){const h=V.hogar.get(id);sig+=id+q.n+(q.bort?1:0)+',';if(!h||h.n!==q.n||t-h.t<520||h.p[0]!==q.p[0]||h.p[1]!==q.p[1])ror=true}
 if(sitter)for(const q of V.trick)if(q.v&&abs((mus.pa===q?1:0)-q.k)>.01)ror=true
 sig+=[kassa(),minPlats(),B.syn().p,min_()?.ok,!!sitter,L.inne];if(!ror&&sig===V.sig&&m.size===V.hogar.size)return   // inget har rört sig: låt markerna ligga
 V.sig=sig;const nl={};for(const v of VALOR)nl[v]=0
 const lasr=v=>atan2(cos(v),sin(v)),hog=(l,x,z,vrid,las)=>{l.forEach((v,j)=>{if(n>=900)return;const jx=sin(j*12.9+vrid)*.0011,jz=cos(j*7.7+vrid)*.0011;o.position.set(x+jx,TOPP+.001+CT*(j+.5),z+jz);o.rotation.set(0,vrid+j*2.3,0);o.scale.setScalar(1);o.updateMatrix();marker.setMatrixAt(n,o.matrix);flackar.setMatrixAt(n,o.matrix);marker.setColorAt(n++,c.set(FARG[v]))})
  if(l.length){const v=l[l.length-1];if(nl[v]<90){o.position.y+=CT*.5+.0004;o.rotation.set(0,las,0);o.updateMatrix();lock[v].setMatrixAt(nl[v]++,o.matrix)}}}
 for(const [id,q] of m){let h=V.hogar.get(id);if(!h)V.hogar.set(id,h={f:q.fran,p:q.fran,t:0,n:0})
  if(h.p[0]!==q.p[0]||h.p[1]!==q.p[1]){h.f=h.nu||h.p;h.p=q.p;h.t=t;if(q.p[0]<0||q.fran[0]<0)akt('hog',max(.1,h.f[0]),h.f[1]||q.p[1],.6);ljud('marker',V.lang*.8)}
  if(h.n!==q.n){if(h.n&&q.n>h.n)ljud('marker',V.lang*.6);h.n=q.n;h.l=vaxla(q.n)}h.bort=q.bort}
 for(const [id,h] of V.hogar){if(!m.has(id)){V.hogar.delete(id);continue}
  const e=mjuk((t-h.t)/420);h.nu=[h.f[0]+(h.p[0]-h.f[0])*e,h.f[1]+(h.p[1]-h.f[1])*e];if(!h.bort)hog(h.l,h.nu[0],h.nu[1],id.charCodeAt(0)*.7,lasr(VINKEL[+id[0]]))}
 // mina egna marker framför mig: en hög per valör som jag har råd med
 const i=minPlats(),S=B.syn();for(const q of V.trick)if(q.v||q.bet)q.pa=false
 if(sitter&&i>=0){const v=VINKEL[i],R=[sin(v),-cos(v)],[bx,bz]=pol(v,R_BET),far=kassa()
  VALJ.forEach((w,k)=>{const q=V.trick.find(a=>a.v===w),s=(k-2)*.055,[x,z]=pol(v,R_MARK),px=x+R[0]*s,pz=z+R[1]*s,ant=far<w?0:min(9,2+floor(far/w/(w<50?14:3)))
   q.pa=ant>0&&S.p==='bet'&&!min_().ok;q.k+=((mus.pa===q?1:0)-q.k)*.25;q.yta.position.set(px,TOPP+.03,pz);if(ant){const l=Array(ant).fill(w);hog(l.slice(0,-1),px,pz,k+1,lasr(v));const n0=n;hog([w],px,pz,k+2,lasr(v))
     // den översta lyfter när man pekar på den
     const y=CT*(ant-1)+q.k*.014;if(n>n0){for(const a of [marker,flackar]){a.getMatrixAt(n-1,o.matrix);o.matrix.elements[13]+=y;a.setMatrixAt(n-1,o.matrix)}const a=lock[w];a.getMatrixAt(nl[w]-1,o.matrix);o.matrix.elements[13]+=y;a.setMatrixAt(nl[w]-1,o.matrix)}}})
  const b=V.trick.find(a=>a.bet);b.pa=S.p==='bet'&&L.inne>0&&!min_().ok;b.yta.position.set(bx,TOPP+.03,bz)}
 const upp=(a,s)=>{a.clearUpdateRanges();a.addUpdateRange(0,max(1,n)*s);a.needsUpdate=true};marker.count=flackar.count=n;upp(marker.instanceMatrix,16);upp(flackar.instanceMatrix,16);if(marker.instanceColor)upp(marker.instanceColor,3)
 for(const v of VALOR){const a=lock[v].instanceMatrix;lock[v].count=nl[v];a.clearUpdateRanges();a.addUpdateRange(0,max(1,nl[v])*16);a.needsUpdate=true}
}

// ---------------------------------------------------------------- små skyltar över händerna: summan och hur det gick
function skylt(k,text,farg,x,y,z,s=1){
 let q=V.skyltar[k];if(!q){const c=document.createElement('canvas');c.width=256;c.height=80;const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,fog:false}));m.renderOrder=30;m.raycast=()=>{};G.add(m);q=V.skyltar[k]={c,tex,m,sig:''}}
 const sig=text+farg;if(q.sig!==sig){q.sig=sig;const g=q.c.getContext('2d');g.clearRect(0,0,256,80);g.font='bold 44px Arial';const w=min(248,g.measureText(text).width+38);g.fillStyle=farg;rund(g,128-w/2,8,w,64,32);g.fill();g.strokeStyle='#ffffff66';g.lineWidth=3;g.stroke();g.fillStyle=farg==='#d6ff36'||farg==='#f3d98b'?'#15180a':'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,42,w-20);q.tex.needsUpdate=true}
 q.m.position.set(x,y,z);q.m.scale.set(.135*s,.0422*s,1);q.m.visible=true;q.pa=true
}
function skyltarna(){
 for(const q of V.skyltar)if(q)q.pa=false
 const S=B.syn(),t=performance.now(),framme=l=>l.filter(([id])=>{const k=V.kort.get(id);return k&&t-k.t>k.len*.8});let n=0
 S.s.forEach((q,i)=>{if(!q)return;const v=VINKEL[i],R=[sin(v),-cos(v)]
  q.h.forEach((h,j)=>{const l=framme(h.c);if(!l.length)return;const u=summa(l),s=q.h.length>1?(j-(q.h.length-1)/2)*BRED(q.h.length):0,[x,z]=pol(v,R_KORT-.085-.02*(h.c.length-1)),tur=S.p==='play'&&S.tu&&S.tu[0]===i&&S.tu[1]===j
   const vis=S.p==='pay'&&h.x&&t-V.fasT>200?{over:['ÖVER 21','#8c1222'],forlust:['FÖRLUST','#8c1222'],lika:['LIKA','#3f4652'],vinst:['+'+h.b,'#d6ff36'],bj:['BLACKJACK +'+Math.ceil(h.b*1.5),'#d6ff36']}[h.x]:h.k==='bj'?['BLACKJACK','#f3d98b']:h.k==='over'?[u.t+' ÖVER','#8c1222']:[(u.mjuk&&u.t<21&&!h.k?u.t-10+'/':'')+u.t,tur?'#1d7a45':'#101418d9']
   skylt(n++,vis[0],vis[1],x+R[0]*s,TOPP+.035,z+R[1]*s,q.h.length>1?.8:1)})})
 const l=framme(S.d.filter(k=>k[1]>=0));if(l.length){const u=summa(l).t;skylt(n++,u>21?u+' ÖVER':String(u),u>21?'#8c1222':'#101418d9',.235,TOPP+.02,0)}
 for(const q of V.skyltar)if(q&&!q.pa)q.m.visible=false
}
function plattorna(dt){
 const p=plattor(),i=minPlats(),v=i>=0?VINKEL[i]:0,R=[sin(v),-cos(v)],l=V.trick.filter(q=>q.g),pa=l.filter(q=>p.includes(q.vad)).sort((a,b)=>p.indexOf(a.vad)-p.indexOf(b.vad)),bred=pa.reduce((a,q)=>a+q.b+.012,-.012);let s=-bred/2
 for(const q of pa){q.s=s+q.b/2;s+=q.b+.012}
 for(const q of l){q.pa=pa.includes(q);q.k+=((q.pa?1:0)-q.k)*(1-Math.exp(-dt*14));q.g.visible=q.k>.02&&!!sitter
  if(!q.g.visible)continue
  const [x,z]=pol(v,R_PLATTA),o=mus.pa===q,tr=q.tryck?max(0,1-(performance.now()-q.tryck)/180):0;q.g.position.set(x+R[0]*q.s,TOPP+.062-.05*(1-q.k)+(o?.004:0)-.01*tr,z+R[1]*q.s);q.g.rotation.set(-0,atan2(cos(v),sin(v)),0,'YXZ');q.g.rotation.x=.32;q.ljus.emissiveIntensity=o?.95:.5}
}

// ---------------------------------------------------------------- varje bildruta
function frame(P,dt){
 if(!V)return
 V.nara=hypot(P.x-G.position.x,P.z-G.position.z)<17;G.visible=V.nara
 if(!V.nara)return
 dt=min(dt,.1);V.lang=sitter?1:max(0,.6-hypot(P.x-G.position.x,P.z-G.position.z)/12)
 const S=B.syn(),t=performance.now()
 if(V.fas!==S.p+S.r){V.fas=S.p+S.r;V.fasT=t;if(S.p==='deal'&&S.b)ljud('blanda',V.lang);if(S.p==='pay'&&sitter)setTimeout(()=>{if(L.vann&&L.vann[0]>L.vann[1])ljud('vinst')},500)}
 // gester: se vad varje spelare gjorde sedan sist
 S.s.forEach((q,i)=>{const o=V.forr?.[i],a=q?{b:q.b,n:q.h.reduce((s,h)=>s+h.c.length,0),k:q.h.filter(h=>h.k==='stannar').length,h:q.h.length}:null;(V.forr||(V.forr=[]))[i]=a
  if(!o||!a||i===minPlats())return;if(S.p==='bet'&&a.b>o.b)V.gest[i]={vad:'bet',t};if(S.p==='play'){if(a.n>o.n)V.gest[i]={vad:'kort',t};else if(a.k>o.k)V.gest[i]={vad:'stanna',t}}})
 // ingen vid bordet och inga kort framme: då finns bara dealern att röra på, och på håll räcker var fjärde bildruta
 const tomt=!sitter&&!V.kort.size&&!V.hogar.size&&!S.s.some(Boolean)
 if(!tomt||!V.tomt){korten(dt);markerna();skyltarna();plattorna(dt)}
 V.tomt=tomt;V.nr=(V.nr||0)+1;V.dt=(V.dt||0)+dt;if(!tomt||V.nr%4===0){dealern(V.dt);V.dt=0}
 {const tu=S.p==='play'&&S.tu,m=V.sken;m.material.opacity+=((tu?.5+.3*sin(t/180):0)-m.material.opacity)*.15;if(tu){const [x,z]=pol(VINKEL[S.tu[0]],R_BET),q=S.s[S.tu[0]],n=q?.h.length||1,s=n>1?(S.tu[1]-(n-1)/2)*BRED(n):0;m.position.set(x+sin(VINKEL[S.tu[0]])*s,TOPP+.0015,z-cos(VINKEL[S.tu[0]])*s)}}
 if(sitter){
  // min egen gubbe på pallen: man ser sina armar när man tittar ner
  if(!V.jag&&globalThis.KVrider){V.jag=globalThis.KVrider();G.add(V.jag.g)}
  const i=sitter.i,f=V.jag;if(f){const k=(P.style||globalThis.KVOUTFIT||[]).join();if(f.kl!==k){f.kl=k;f.dress(P.style||globalThis.KVOUTFIT)
    // bara underarmarna och benen syns: resten skulle skymma bordet när man tittar med gubbens egna ögon
    f.dolj=[];const del=[...armar(f).map(a=>a[1]),...f.legs.map(l=>l[0])];f.g.traverse(m=>{if(!m.isMesh)return;let b=m;while(b&&!del.includes(b))b=b.parent;if(!b)f.dolj.push(m)});for(const a of armar(f))a[1].scale.set(.8,1,.8)}for(const m of f.dolj)m.visible=false;f.g.visible=true;const [x,z]=pol(VINKEL[i],R_PALL+.05);f.g.position.set(x,-.115,z);f.g.rotation.set(0,riktning(VINKEL[i]),0);benen(f);handerna(f,i,.29)}
  const [a,b,c]=not&&t<notT?[not,'']:replik(),e=h$('.sag');satTxt(e.firstChild,a);satTxt(e.lastChild,b||'');e.classList.toggle('vann',!!c)
  {const p=kr(kassa());if(V.plTxt!==p){V.plTxt=p;h$('.pl').innerHTML=p+'<small>Bordet tar '+MIN+'–'+MAX+' kr</small>'}}
  const mt=S.p==='play'&&S.tu?.[0]===minPlats()?25000:S.p==='bet'&&S.t?15000:S.p==='ins'?9000:0;{const w=mt?Math.round(min(100,max(0,(S.t-nu())/mt*100)))+'%':'0';if(V.tidW!==w)h$('.tid i').style.width=V.tidW=w}
  satTxt(h$('.tips'),S.p==='bet'?'1–5 lägger marker · Enter delar ut · högerklick tar tillbaka':S.p==='play'&&S.tu?.[0]===minPlats()?'K kort · S stanna · D dubbla · P dela':'')
  if(mus.nytt){mus.nytt=false;peka()}else if(mus.pa&&!mus.pa.pa)peka()
 }
}
// ---------------------------------------------------------------- kameran: från gubbens ögon ner till bordet, och tillbaka. Anropas i world.js när kameran är satt.
function kamera(cam,dt){
 if(!V)return
 if(!sitter&&!resa){V.sista=V.sista||{pos:new T.Vector3(),q:new T.Quaternion(),fov:61};V.sista.pos.copy(cam.position);V.sista.q.copy(cam.quaternion);V.sista.fov=cam.fov;return}
 kamera0=cam;dt=min(dt||.016,.1)
 const k=V.kam||(V.kam={pos:new T.Vector3(),q:new T.Quaternion(),fov:60,oga:new T.Vector3(),mot:new T.Vector3(),m:new T.Matrix4(),upp:new T.Vector3(0,1,0),fr:{pos:new T.Vector3(),q:new T.Quaternion(),fov:73},gx:0,gy:0})
 if(resa){resa.t+=dt;const e=mjuk(resa.t/1.05);if(e>=1||!resa.pos){resa=null;return}
  cam.position.lerp(resa.pos,1-e);cam.quaternion.slerp(resa.q,1-e);cam.fov=resa.fov+(cam.fov-resa.fov)*e;cam.near=.05;return}
 const S=B.syn(),i=sitter.i,v=VINKEL[i],mi=S.p==='play'&&S.tu?.[0]===minPlats(),t=performance.now()-V.fasT
 // var man sitter med ögonen och vart man tittar beror på vad som händer vid bordet
 let r=1.37,y=1.50,lr=.50,ly=TOPP,la=v
 if(S.p==='deal'){lr=.46;ly=.82}else if(mi){r=1.25;y=1.36;lr=.67}
 else if(S.p==='play'&&S.tu){la=v+(VINKEL[S.tu[0]]-v)*.55;lr=.50;ly=.81}else if(S.p==='dealer'||S.p==='pay'&&t<1500){lr=.45;ly=.82;r=1.35}
 else lr=.60
 const [ox,oz]=pol(v,r),[mx,mz]=pol(la,lr),forst=sitter.t===0,j=forst?1:1-Math.exp(-dt*2.6)
 k.oga.lerp((k.a||(k.a=new T.Vector3())).set(ox,y,oz),j);k.mot.lerp((k.b||(k.b=new T.Vector3())).set(mx,ly,mz),j)
 k.gx+=(mus.mx-k.gx)*(1-Math.exp(-dt*5));k.gy+=(mus.my-k.gy)*(1-Math.exp(-dt*5))
 // musen vrider på huvudet lite: i sidled, och uppåt så att man ser dealern i ögonen
 const s=k.gx*.30,R=[sin(v),-cos(v)],a=k.c||(k.c=new T.Vector3());a.copy(k.mot);a.x+=R[0]*s-cos(v)*max(0,k.gy)*.35;a.z+=R[1]*s-sin(v)*max(0,k.gy)*.35;a.y+=max(0,k.gy)*.34
 const o=G.localToWorld(k.d||(k.d=new T.Vector3()).copy(k.oga));o.copy(k.oga);G.localToWorld(o);G.localToWorld(a);k.m.lookAt(o,a,k.upp);const q=k.e||(k.e=new T.Quaternion());q.setFromRotationMatrix(k.m)
 const fov=cam.aspect<1?78:cam.aspect<1.45?66:58
 if(forst){const f=V.sista;k.fr.pos.copy(f?.pos||cam.position);k.fr.q.copy(f?.q||cam.quaternion);k.fr.fov=f?.fov||cam.fov}
 sitter.t+=dt;const e=mjuk(sitter.t/2.1)
 cam.position.lerpVectors(k.fr.pos,o,e);cam.position.y+=.10*sin(PI*e);cam.quaternion.slerpQuaternions(k.fr.q,q,mjuk((sitter.t-.12)/1.9));cam.fov=k.fr.fov+(fov-k.fr.fov)*e;cam.near=.05
 k.pos.copy(cam.position);k.q.copy(cam.quaternion);k.fov=cam.fov;cam.updateMatrixWorld()
}
const K=globalThis.KVBJ={bygg,frame,kamera,sitt,satt,res,onclose:null,get sitter(){return !!sitter},get plats(){return sitter?sitter.i:-1},
 // läget skickas bara när något har hänt, och en gång i sekunden för den som just kommit in. 1 = inget nytt
 pack(){const d=B.pack();if(!d){sist='';return 0}const s=JSON.stringify(d),t=performance.now();if(s===sist&&t-sistT<1000)return 1;sist=s;sistT=t;return d},
 unpack(d){gammal=d===undefined;if(!gammal&&d!==1)B.unpack(d)},
 // finns det en ledig plats, och hur många sitter där?
 get antal(){return B.syn().s.filter(Boolean).length},_test:{B,L,get V(){return V},get G(){return G},handling,lagg,puls}}
