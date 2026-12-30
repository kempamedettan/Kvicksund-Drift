// Oskar 0.177: fartböter. poliser står ibland vid vissa vägar och mäter farten. Kör man för fort förbi dem, eller förbi
// fartkameran på 56:an, kommer boten som ett mail i telefonens app Mailkorg. Där väljer man att betala eller inte.
import * as T from './three.js'

const BOT=50,MARGINAL=3,PERIOD=240,MAX_MAIL=30,CHANS=.025   // CHANS: hur ofta det står en polis på en plats (var .5 före 0.204)
const TID=60,TILLAGG=20,MAX=70,MISSAR=3   // tillägg för varje minut (speltid) utan betalning, aldrig mer än MAX. Efter MISSAR minuter skriver Kronofogden
// en punkt på vägen för varje plats där en polis kan stå
const PLATSER=[[272,248],[-355,-1198],[233,674],[468,36],[-1302,-1213],[201,25],[327,-1324],[-1388,-2623]]

const PAUS=true   // William 0.223: fartböterna, poliserna vid vägen och Mailkorg är pausade. Sätt false för att få tillbaka allt
globalThis.KVBOTPAUS=PAUS
let A=null,P=null,mail=[],poliser=null,forra=null,ruta=null
try{const v=JSON.parse(localStorage.getItem('kvd.mail')||'[]');if(Array.isArray(v))mail=v.filter(m=>m&&Number.isFinite(m.t)&&Number.isFinite(m.v)).slice(0,MAX_MAIL)}catch{}
for(const m of mail){m.n=Math.min(MISSAR,m.n|0);if(!(m.s<=TID))m.s=TID;m.r|=m.last?15:0;delete m.last}   // r: vilka av mailen som är lästa
const spara=()=>{try{localStorage.setItem('kvd.mail',JSON.stringify(mail))}catch{}}
// varje bot ger ett mail direkt, en påminnelse för varje missad minut och till sist ett från Kronofogden
const brev=()=>mail.flatMap(m=>Array.from({length:m.n+1},(_,k)=>({m,k,t:m.tider?.[k]??m.t}))).sort((a,b)=>b.t-a.t||b.k-a.k)
const last=(m,k)=>!!(m.r&1<<k)
const olasta=()=>brev().filter(x=>!last(x.m,x.k)).length
const summa=m=>Math.min(MAX,BOT+TILLAGG*m.n)

// ---------------------------------------------------------------- boten
function matt(vem,v,grans,plats){
 if(PAUS||!grans||v<=grans+MARGINAL)return false
 mail.unshift({t:Date.now(),vem,v:Math.round(v),g:grans,plats,st:0,r:0,n:0,s:TID})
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
 A.pengar(-kr);m.st=1;spara();A.notify('Betalt · −'+kr+' kr',3);rita()
}
// tiden går bara när man spelar
let sparT=0,forr=0
function frister(){
 const t=performance.now(),dt=forr?Math.min(1,(t-forr)/1000):0;forr=t
 if(A.home())return
 let andrat=false,ticker=false
 for(const m of mail){
  if(m.st===1||m.n>=MISSAR)continue
  ticker=true;m.s-=dt
  if(m.s>0)continue
  m.n++;m.s=TID;andrat=true;(m.tider||=[])[m.n]=Date.now()
  const fogde=m.n>=MISSAR,text=fogde?'Vi börjar beslagta dina tillgångar':'Påminnelse: obetald bot, '+summa(m)+' kr'
  A.notify((fogde?'Kronofogden har skickat ett mail till Mailkorg':text+' · se Mailkorg'),4)
  globalThis.KVP?.note?.(fogde?'KRONOFOGDEN · nu':'MAILKORG · nu',text)
 }
 if(andrat||ticker&&t-sparT>5000){sparT=t;spara()}
 if(andrat)rita()
}

// ---------------------------------------------------------------- appen Mailkorg
const nar=t=>new Date(t).toLocaleString('sv-SE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const STATUS=['Obetald','Betald','Du valde att inte betala']
function el(typ,klass,text){const e=document.createElement(typ);if(klass)e.className=klass;if(text!==undefined)e.textContent=text;return e}
let oppet=null
const rubrik=(m,k)=>k>=MISSAR?'Kronofogden':k?'Påminnelse '+k+' · '+Math.min(MAX,BOT+TILLAGG*k)+' kr':'Fortkörning · '+BOT+' kr'
function text(m,k){
 const om=m.vem+' mätte din fart till '+m.v+' km/h på '+m.plats+', där gränsen är '+m.g+' km/h.'
 if(k>=MISSAR)return 'Från: Kronofogden\n\nDu har inte betalat din bot, trots påminnelser. Vi kommer att börja beslagta dina tillgångar.\n\n'+om
 if(k)return 'Från: Polisen i Kvicksund\n\nPåminnelse: du har inte betalat din bot. Ett tillägg på '+TILLAGG+' kr har lagts på.\n\n'+om
 return 'Från: Polisen i Kvicksund\n\nHej!\n\n'+om+'\n\nDu har fått böter på '+BOT+' kr. Betalar du inte läggs '+TILLAGG+' kr på, som mest '+MAX+' kr.'
}
function rita(){
 if(!ruta?.isConnected)return
 ruta.textContent=''
 if(!mail.length){ruta.append(el('div','snote','Inga mail än.'));return}
 for(const {m,k,t} of brev()){
  const id=m.t+':'+k,rad=el('div','row'),av=el('div','av',k>=MISSAR?'⚖️':'👮'),mitt=el('div');av.style.background=k>=MISSAR?'#8a1f1f':'#1c47c4';mitt.style.flex='1'
  mitt.append(el('div','n',(last(m,k)?'':'● ')+rubrik(m,k)),el('div','l',STATUS[m.st]+' · '+nar(t)));rad.append(av,mitt)
  rad.onclick=()=>{oppet=oppet===id?null:id;if(!last(m,k)){m.r|=1<<k;spara()}rita()};ruta.append(rad)
  if(oppet!==id)continue
  const sida=el('div','snote');sida.style.cssText='background:#fff;color:#111;font-size:12px;white-space:pre-line'
  sida.textContent=text(m,k)+'\n\n'+(m.st===1?'Boten är betald. Tack!':'Att betala: '+summa(m)+' kr');ruta.append(sida)
  if(m.st===1)continue
  const knapp=(text,farg,go)=>{const b=el('button','',text);b.style.cssText='display:block;width:calc(100% - 24px);margin:6px 12px;padding:9px;border:0;border-radius:10px;font-weight:700;color:#fff;cursor:pointer;background:'+farg;b.onclick=go;ruta.append(b)}
  knapp('Betala '+summa(m)+' kr','#1fa84a',()=>betala(m))
  if(m.st===0)knapp('Betala inte','#8e939c',()=>{m.st=2;spara();rita()})
 }
}
function marke(){const b=document.querySelector('#kvp [data-b="mail"]');if(!b)return;const n=olasta();b.textContent=n;b.classList.toggle('show',n>0)}
globalThis.KVMAIL={draw(box){ruta=box;rita()}}

// ---------------------------------------------------------------- poliserna vid vägen
function skylt(){
 const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d')
 x.fillStyle='#0a1a30d9';x.beginPath();x.roundRect(4,4,248,56,14);x.fill();x.fillStyle='#fff';x.font='bold 34px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('Polisen',128,34)
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(1.3,.32,1);s.position.y=2.15;s.raycast=()=>{};return s
}
// en vanlig polis i samma uniform som i polisjobbet, med fartmätaren i höger hand
function snut(){
 const r=globalThis.KVnpc(true);r.dress(['#16233f','#141c30','#15161a','#16233f','polis...polismossa','0.0','180.78.1.0.0'])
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
const lott=(i,p)=>{const v=Math.sin(i*91.7+p*47.3)*43758.5453;return v-Math.floor(v)<CHANS}
function tick(){
 if(PAUS||!A)return
 marke();frister()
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

export const BOTER={init(a){A=a;P=a.P},tick,matt,get poliser(){return poliser}}
globalThis.KVBOTER=BOTER
