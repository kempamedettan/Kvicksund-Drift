// Oskar 0.177: fartböter. poliser står ibland vid vissa vägar och mäter farten. Kör man för fort förbi dem, eller förbi
// fartkameran på 56:an, kommer boten som ett mail i telefonens app Mailkorg. Där väljer man att betala eller inte.
import * as T from './three.js'

const BOT=300,MARGINAL=3,PERIOD=240,MAX_MAIL=30
const FRIST=300,RANTA=100,MISSAR=2   // sekunder speltid att betala på, ränta för varje missad tid, sedan Kronofogden
// en punkt på vägen för varje plats där en polis kan stå
const PLATSER=[[272,248],[-355,-1198],[233,674],[468,36],[-1302,-1213],[201,25],[327,-1324],[-1388,-2623]]

let A=null,P=null,mail=[],poliser=null,forra=null,ruta=null
try{const v=JSON.parse(localStorage.getItem('kvd.mail')||'[]');if(Array.isArray(v))mail=v.filter(m=>m&&Number.isFinite(m.t)&&Number.isFinite(m.v)).slice(0,MAX_MAIL)}catch{}
for(const m of mail){m.n=Math.min(MISSAR,m.n|0);if(!Number.isFinite(m.s))m.s=FRIST}
const spara=()=>{try{localStorage.setItem('kvd.mail',JSON.stringify(mail))}catch{}}
const olasta=()=>mail.filter(m=>!m.last).length
const summa=m=>BOT+RANTA*m.n
const last=()=>mail.some(m=>m.st!==1&&m.n>=MISSAR)   // Kronofogden har satt hjullås
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')

// ---------------------------------------------------------------- boten
function matt(vem,v,grans,plats){
 if(!grans||v<=grans+MARGINAL)return false
 mail.unshift({t:Date.now(),vem,v:Math.round(v),g:grans,plats,st:0,last:false,n:0,s:FRIST})
 while(mail.length>MAX_MAIL){const i=mail.findLastIndex(m=>m.st===1);if(i<0)break;mail.splice(i,1)}   // obetalda försvinner aldrig
 spara()
 A.notify(vem+' mätte '+Math.round(v)+' km/h på '+grans+'-väg · boten finns i Mailkorg',4)
 globalThis.KVP?.note?.('MAILKORG · nu','Fortkörning: '+BOT+' kr att betala');rita()
 return true
}
function betala(m){
 if(m.st===1)return
 const kr=summa(m)
 if(A.kr()<kr){A.notify('Du har inte råd att betala '+kr+' kr',3);return}
 const last0=last();A.pengar(-kr);m.st=1;spara()
 A.notify('Betalt · −'+kr+' kr'+(last0&&!last()?' · hjullåset är borttaget':''),3);rita()
}
// tiden går bara när man spelar. Varje missad tid ger ränta, och efter två kommer Kronofogden
let sparT=0,forr=0
function frister(){
 const t=performance.now(),dt=forr?Math.min(1,(t-forr)/1000):0;forr=t
 if(A.home())return
 let andrat=false,ticker=false
 for(const m of mail){
  if(m.st===1||m.n>=MISSAR)continue
  ticker=true;m.s-=dt
  if(m.s>0)continue
  m.n++;m.s=FRIST;m.last=false;andrat=true
  const fogde=m.n>=MISSAR,text=fogde?'Vi har satt hjullås på din bil':'Obetald bot · nu '+summa(m)+' kr med ränta'
  A.notify((fogde?'Kronofogden: hjullås på din bil · betala i Mailkorg':text),4)
  globalThis.KVP?.note?.(fogde?'KRONOFOGDEN · nu':'MAILKORG · nu',text)
 }
 if(andrat||ticker&&t-sparT>5000){sparT=t;spara();rita()}
}

// ---------------------------------------------------------------- appen Mailkorg
const nar=t=>new Date(t).toLocaleString('sv-SE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const STATUS=['Obetald','Betald','Du valde att inte betala']
const rubrik=m=>m.n>=MISSAR&&m.st!==1?'Kronofogden · hjullås':m.n&&m.st!==1?'Påminnelse · '+summa(m)+' kr':'Fortkörning · '+summa(m)+' kr'
function el(typ,klass,text){const e=document.createElement(typ);if(klass)e.className=klass;if(text!==undefined)e.textContent=text;return e}
let oppet=null
function rita(){
 if(!ruta?.isConnected)return
 ruta.textContent=''
 if(!mail.length){ruta.append(el('div','snote','Inga mail än.'));return}
 for(const m of mail){
  const rad=el('div','row'),av=el('div','av','👮'),mitt=el('div');av.style.background='#1c47c4';mitt.style.flex='1'
  mitt.append(el('div','n',(m.last?'':'● ')+rubrik(m)),el('div','l',STATUS[m.st]+' · '+(m.st!==1&&m.n<MISSAR?mmss(m.s)+' kvar':nar(m.t))));rad.append(av,mitt)
  rad.onclick=()=>{oppet=oppet===m.t?null:m.t;if(!m.last){m.last=true;spara()}rita()};ruta.append(rad)
  if(oppet!==m.t)continue
  const brev=el('div','snote');brev.style.cssText='background:#fff;color:#111;font-size:12px;white-space:pre-line'
  const om=m.vem+' mätte din fart till '+m.v+' km/h på '+m.plats+', där gränsen är '+m.g+' km/h.'
  brev.textContent=m.st===1?'Från: Polisen i Kvicksund\n\n'+om+'\n\nBoten är betald. Tack!'
   :m.n>=MISSAR?'Från: Kronofogden\n\nDu har inte betalat din bot, trots påminnelse. Vi har satt hjullås på din bil. Låset tas bort när du har betalat.\n\n'+om+'\n\nAtt betala: '+summa(m)+' kr (bot '+BOT+' kr + ränta '+RANTA*m.n+' kr)'
   :'Från: Polisen i Kvicksund\n\n'+(m.n?'Påminnelse: du har inte betalat i tid, så ränta har lagts på.':'Hej!')+'\n\n'+om+'\n\nAtt betala: '+summa(m)+' kr'+(m.n?' (varav ränta '+RANTA*m.n+' kr)':'')+'\nBetala inom '+mmss(m.s)+', annars '+(m.n+1>=MISSAR?'går ärendet till Kronofogden.':'läggs '+RANTA+' kr ränta på.')
  ruta.append(brev)
  if(m.st===1)continue
  const knapp=(text,farg,go)=>{const b=el('button','',text);b.style.cssText='display:block;width:calc(100% - 24px);margin:6px 12px;padding:9px;border:0;border-radius:10px;font-weight:700;color:#fff;cursor:pointer;background:'+farg;b.onclick=go;ruta.append(b)}
  knapp('Betala '+summa(m)+' kr','#1fa84a',()=>betala(m))
  if(m.st===0)knapp('Betala inte','#8e939c',()=>{m.st=2;spara();rita()})
 }
}
function marke(){const b=document.querySelector('#kvp [data-b="mail"]');if(!b)return;const n=olasta();b.textContent=n;b.classList.toggle('show',n>0)}
globalThis.KVMAIL={draw(box){ruta=box;rita()}}

// ---------------------------------------------------------------- hjullåset på den egna bilen
let las=null
function lasRita(){
 const bil=P.loan?P.loan.stolen?null:P.loan.park:P.park||P,syns=!!bil&&last()&&!A.home()&&!P.craft
 if(!las){
  if(!syns||!globalThis.KVscene)return
  las=new T.Group();const gul=new T.MeshLambertMaterial({color:0xf2c200}),mork=new T.MeshLambertMaterial({color:0x17191d}),kub=new T.BoxGeometry(1,1,1)
  for(const [y,z,h,d,m] of [[.72,0,.1,.7,gul],[.04,0,.1,.7,gul],[.38,.33,.72,.09,gul],[.38,-.33,.72,.09,gul],[.38,0,.2,.2,mork]]){const p=new T.Mesh(kub,m);p.position.set(0,y,z);p.scale.set(.2,h,d);las.add(p)}
  globalThis.KVscene.add(las)
 }
 las.visible=syns;if(!syns)return
 const c=Math.cos(bil.a),s=Math.sin(bil.a),x=bil.x+c*1.35+s*1.0,z=bil.z+s*1.35-c*1.0   // vänster framhjul
 las.position.set(x,A.hojd(x,z)+(bil.level||0),z);las.rotation.y=Math.PI/2-bil.a
}

// ---------------------------------------------------------------- poliserna vid vägen
function skylt(){
 const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d')
 x.fillStyle='#0a1a30d9';x.beginPath();x.roundRect(4,4,248,56,14);x.fill();x.fillStyle='#fff';x.font='bold 34px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('Polisen',128,34)
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(1.3,.32,1);s.position.y=2.15;s.raycast=()=>{};return s
}
// en vanlig polis i samma uniform som i polisjobbet, med fartmätaren i höger hand
function snut(){
 const r=globalThis.KVrider();r.dress(['#16233f','#141c30','#15161a','#16233f','polis...polismossa','0.0','180.78.1.0.0'])
 const [o,u]=r.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a).find(a=>a[2]<0)   // [arm,underarm,sida]
 o.rotation.set(-1.5,0,.05);u.rotation.set(-.06,0,0)
 const kub=new T.BoxGeometry(1,1,1),svart=new T.MeshLambertMaterial({color:0x17191d})
 for(const [y,z,w,h,d] of [[-.39,.03,.09,.18,.1],[-.31,-.05,.04,.05,.12]]){const p=new T.Mesh(kub,svart);p.position.set(0,y,z);p.scale.set(w,h,d);u.add(p)}
 r.g.add(skylt());return r.g
}
function bygg(){
 poliser=PLATSER.map(([px,pz])=>{
  const r=A.nearest(px,pz),ut=r.s.w/2+.9,x=r.x-Math.sin(r.a)*ut,z=r.z+Math.cos(r.a)*ut,g=snut()
  g.position.set(x,A.hojd(x,z),z);g.rotation.y=Math.atan2(-Math.cos(r.a),-Math.sin(r.a))
  return {g,x:r.x,z:r.z,a:r.a,w:r.s.w,grans:r.s.limit||0,gata:r.s.name||'vägen',pa:null}
 })
}
// samma för alla spelare: vilka platser som har en polis lottas om var fjärde minut
const lott=(i,p)=>{const v=Math.sin(i*91.7+p*47.3)*43758.5453;return v-Math.floor(v)<.5}
function tick(){
 if(!A)return
 marke();frister();lasRita()
 if(!globalThis.KVscene||!globalThis.KVrider)return
 if(!poliser)bygg()
 const p=Math.floor((globalThis.KVM?.now?.()??Date.now())/1000/PERIOD),kor=!A.home()&&!P.park&&!P.passenger&&!P.aerial&&!P.splash&&!P.craft&&!P.swim&&!P.under&&!A.ursakt()
 const nu={x:P.x,z:P.z},hopp=!forra||Math.hypot(nu.x-forra.x,nu.z-forra.z)>25
 poliser.forEach((r,i)=>{
  const d=Math.hypot(P.x-r.x,P.z-r.z)
  if(r.pa===null||d>160)r.pa=lott(i,p)   // de dyker inte upp eller försvinner mitt framför en
  r.g.visible=r.pa&&d<220
  if(!r.pa||!kor||hopp||d>30)return
  const c=Math.cos(r.a),s=Math.sin(r.a),langs=q=>(q.x-r.x)*c+(q.z-r.z)*s,sida=Math.abs((P.z-r.z)*c-(P.x-r.x)*s)
  if(sida>r.w/2+1.5||(langs(forra)<0)===(langs(nu)<0))return
  matt('Polisen',Math.hypot(P.vx,P.vz)*3.6,r.grans,r.gata)
 })
 forra=nu
}

// körningen (game.js) frågar: sitter jag i min egen bil med hjullås?
let sagtT=0
function hjullas(keys){
 if(!A||P.loan||P.craft||P.park||!last())return false
 const t=performance.now()
 if((keys.KeyW||keys.ArrowUp||keys.KeyS||keys.ArrowDown)&&t-sagtT>3000){sagtT=t;A.notify('Hjullås från Kronofogden · betala i telefonens Mailkorg',3)}
 return true
}

export const BOTER={init(a){A=a;P=a.P},tick,matt,hjullas,get poliser(){return poliser}}
globalThis.KVBOTER=BOTER
