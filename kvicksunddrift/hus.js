// Oskar 0.187: bara ägaren kommer in i sitt hus. Vilka hus man äger skickas till de andra som meddelandet 'husag' = JSON [husens id],
// så att ägarens namn syns på kartan och på skylten. Man börjar och vaknar vid sitt hus, och har en ruta där man hämtar sin bil.
// Oskar 0.186: appen Hemnet har tre val: Mina hus, Sälj hus och Auktioner. Hus köps bara på auktion: ungefär en i timmen, på ett av
// husen i AUKHUS. Tid, hus och datorns bud räknas fram ur rummets klocka (KVM.now), så alla ser samma auktion. Spelarnas bud skickas
// som meddelandet 'husbud' = JSON [timme, bud, tid, budgivarens id].
// Oskar 0.180: husköp. Adresserna räknas fram ur kartan: närmaste
// gata och ett nummer efter ordningen längs gatan (udda på ena sidan, jämna på andra). Hemma kan man vila. Sparas i kvd.hus.
import * as T from './three.js'
import {HEM,HEMNET} from './hemhus.js'

const SALJ=.8                                   // så stor del av priset får man tillbaka när man säljer
const KR_KVM=22,MINST=1500,MEST=9000            // priset går efter husets yta
const OMRADE={x0:-2600,x1:2200,z0:-3900,z1:1100}   // Kvicksund och Nyckelön
const YTA=[60,320],TILL_VAG=60                  // vad som räknas som ett bostadshus, och hur långt från sin gata det får stå
// Oskar 0.187: husen som går att gå in i hämtas ur HEM i hemhus.js, så ett nytt hus läggs bara till där: [namn, x, z, yta]
const KANDA=[['Blåsenbergsvägen 19',-1167.5,-1359.84,200],   // Isaks hus
 ...HEM.map(h=>[h.namn,...(h.mark||[h.x,h.z]),h.yta])]
const AUKHUS=HEM.map(h=>h.namn)                  // husen som auktioneras ut, ett i taget i tur och ordning
// husets id är dess plats, och det är id:t som står på ägaren. Flyttas ett hus som har varit publicerat: lägg in 'gammalt id':'nytt id' här
const FLYTTADE={'-1755,-2698':'-1775,-2730','-1778,-2730':'-1775,-2730'}
const TIMME=36e5,LANGD=15*6e4,SENAST=9*6e4      // en auktion per timme, hur länge den pågår och hur sent på timmen den kan börja
const STEG=100,SVAR=4000,STOPP=5000,VANTA=3000  // minsta höjning, datorns svarstid, sista buden före slutet, väntan på sena bud

let A=null,P=null,hus=null,egna=[],ruta=null,sida='',valt=null
try{const v=JSON.parse(localStorage.getItem('kvd.hus')||'[]');if(Array.isArray(v))egna=[...new Set(v.filter(id=>typeof id==='string').map(id=>FLYTTADE[id]||id))]}
catch{}
const spara=()=>{try{localStorage.setItem('kvd.hus',JSON.stringify(egna))}catch{}}
const ager=h=>egna.includes(h.id)
const kr=n=>n.toLocaleString('sv-SE')+' kr'
const avst=h=>Math.hypot(P.x-h.x,P.z-h.z)

// ---------------------------------------------------------------- adresserna
function bygg(){
 const rutor=new Map(),N=80,nyckel=(x,z)=>Math.floor(x/N)+','+Math.floor(z/N)
 for(const [p,w,name,,,bro] of A.vagar()){
  if(!name||bro||/^(Riksväg|Väg |E\d)/.test(name))continue
  let s0=0
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[u,v]=p[i],l=Math.hypot(u-x,v-z);if(!l)continue
   const del={x,z,u:(u-x)/l,v:(v-z)/l,l,w,name,s0};s0+=l
   const k=new Set();for(let t=0;t<=l+N/2;t+=N/2){const q=Math.min(t,l),X=x+del.u*q,Z=z+del.v*q;for(const dx of [-N,0,N])for(const dz of [-N,0,N])k.add(nyckel(X+dx,Z+dz))}
   for(const n of k){let r=rutor.get(n);if(!r)rutor.set(n,r=[]);r.push(del)}
  }
 }
 const fria=A.privata(),gator=new Map(),tagna=new Set(KANDA.map(k=>k[0]))
 const rader=A.husen().filter(([hx,hz,w,d,,typ],i)=>{const h=A.husen()[i]
  return !(h.gone||typ!==0||w*d<YTA[0]||w*d>YTA[1]||hx<OMRADE.x0||hx>OMRADE.x1||hz<OMRADE.z0||hz>OMRADE.z1
   ||fria.some(([x,z])=>Math.hypot(hx-x,hz-z)<30)                 // grabbarnas hus är inte till salu
   ||KANDA.some(([,x,z])=>Math.hypot(hx-x,hz-z)<25))})           // de kända läggs till för sig
 for(const h of [...rader,...KANDA.map(([namn,x,z,yta])=>Object.assign([x,z,yta,1],{kand:namn}))]){
  const [hx,hz,w,d]=h
  let b=null
  for(const s of rutor.get(nyckel(hx,hz))||[]){const t=Math.max(0,Math.min(s.l,(hx-s.x)*s.u+(hz-s.z)*s.v)),X=s.x+s.u*t,Z=s.z+s.v*t,a=Math.hypot(hx-X,hz-Z);if(a<=TILL_VAG&&(!b||a<b.a))b={a,X,Z,s,t}}
  if(!b||!b.a)continue
  // platsen man går till (och där skylten står): vägkanten på husets sida
  const ut=b.s.w/2+1.2,o={kand:h.kand,id:Math.round(hx)+','+Math.round(hz),x:b.X+(hx-b.X)/b.a*ut,z:b.Z+(hz-b.Z)/b.a*ut,yta:Math.round(w*d),u:b.s.u,v:b.s.v,X:b.X,Z:b.Z,w:b.s.w,hx,hz,gata:b.s.name,langs:b.s.s0+b.t,sida:(hx-b.X)*-b.s.v+(hz-b.Z)*b.s.u>0?1:0}
  o.pris=Math.max(MINST,Math.min(MEST,Math.round(o.yta*KR_KVM/100)*100))
  let g=gator.get(o.gata);if(!g)gator.set(o.gata,g=[]);g.push(o)
 }
 hus=[]
 for(const [namn,g] of [...gator].sort((a,b)=>a[0].localeCompare(b[0],'sv'))){
  const nr=[1,2];g.sort((a,b)=>a.langs-b.langs)
  for(const h of g){
   if(h.kand)h.namn=h.kand
   else{while(tagna.has(namn+' '+nr[h.sida]))nr[h.sida]+=2;h.namn=namn+' '+nr[h.sida];nr[h.sida]+=2}
   hus.push(h)}
 }
 karta()
}

// ---------------------------------------------------------------- vem som äger vad
const andras=new Map()   // de andra i rummet: id -> {namn, ids}
const annan=h=>{for(const q of andras.values())if(q.ids.includes(h.id))return q.namn;return ''}
const agare=h=>ager(h)?globalThis.KVM?.x?.name||'Du':annan(h)
let kartSig='',agT=0,forra=''
function karta(){
 const l=[];for(const h of hus){const n=agare(h);if(n)l.push([h.hx,h.hz,h.namn,n])}
 const s=JSON.stringify(l);if(s!==kartSig){kartSig=s;A.karta(l)}
}
function fickAgare(d){
 if(d.k!=='husag'||!hus)return
 let l;try{l=JSON.parse(d.text)}catch{return}
 if(!Array.isArray(l))return
 const ids=l.slice(0,40).filter(id=>typeof id==='string'&&hus.some(h=>h.id===id))
 if(ids.length)andras.set(d.from,{namn:String(d.name||'Spelare').slice(0,20),ids});else andras.delete(d.from)
 karta();skyltT=0;rita()
}
function agarTick(){
 const x=globalThis.KVM?.x;if(!x)return
 const l=x.me?x.list:[],inne=new Map(l.map(o=>[o.id,o.name]))
 let nytt=false;for(const [id,q] of andras){const n=inne.get(id);if(n===undefined){andras.delete(id);nytt=true}else if(n!==q.namn){q.namn=n;nytt=true}}
 if(nytt)rita()
 const sig=[...inne.keys()].join()+'|'+egna.join()
 if(x.me&&(sig!==forra||performance.now()>agT&&egna.length)){forra=sig;agT=performance.now()+10000;x.send('*','husag',JSON.stringify(egna.slice(-30)))}
 karta()
 // en dörr som står öppen stängs när ingen är nära
 const alla=[[P.x,P.z],...(globalThis.KVM?.spots||[])]
 ;(globalThis.PL?.doors||[]).forEach((o,i)=>{if(o.las&&o.target&&!alla.some(q=>Math.hypot(q[0]-o.cx,q[1]-o.cz)<7))globalThis.PL.setDoor(i,false)})
}
const last=namn=>{const h=hus?.find(q=>q.namn===namn);return !h||!ager(h)}
function knacka(namn){const h=hus?.find(q=>q.namn===namn),n=h&&annan(h);A.notify(n?'Låst · '+n+' äger '+namn:'Låst · '+namn+(HEMNET?' säljs på auktion i Hemnet':' är inte till salu just nu'),3)}
// platsen man börjar och vaknar på: utanför dörren, eller vid vägen om huset inte går att gå in i
function start(){
 if(!hus)bygg()
 for(let i=egna.length-1;i>=0;i--){const h=hus.find(q=>q.id===egna[i]);if(!h)continue
  const d=A.hem()?.[h.namn];return d?['Hemma',...d]:['Hemma',h.x,h.z,Math.atan2(h.hz-h.z,h.hx-h.x)]}
 return null
}
// bilrutan: en fri plats längs vägkanten nära huset, helst på husets sida
const BL=5.4,BB=2.7
function plats(h){
 if(h.plats!==undefined)return h.plats
 {const r=A.rutor()?.[h.namn];if(r)return h.plats={x:r[0],z:r[1],a:r[2]}}   // huset har en egen uppfart
 const a0=Math.hypot(h.hx-h.X,h.hz-h.Z)||1,kant=A.tomtkant(h.x,h.z)
 for(const k of [1,-1]){
  const nx=(h.hx-h.X)/a0*k,nz=(h.hz-h.Z)/a0*k,fram=nx*-h.v+nz*h.u>0?1:-1,a=Math.atan2(h.v*fram,h.u*fram),c=Math.cos(a),s=Math.sin(a)
  for(const ut of [1.9,2.8,4])for(const m of [7,-7,9,-9,11,-11,14,-14,18,-18,23,-23]){
   const x=h.X+h.u*m+nx*(h.w/2+ut),z=h.Z+h.v*m+nz*(h.w/2+ut);let ok=true,lo=1e9,hi=-1e9
   for(let f=-BL/2;f<=BL/2+.01&&ok;f+=.9)for(let r=-BB/2;r<=BB/2+.01;r+=.9){const u=x+c*f-s*r,v=z+s*f+c*r;if(!A.fri(u,v,kant)){ok=false;break}const y=A.hojd(u,v);lo=Math.min(lo,y);hi=Math.max(hi,y)}
   if(ok&&hi-lo<.8)return h.plats={x,z,a}
  }
 }
 return h.plats=null
}

// ---------------------------------------------------------------- auktionen
const nu=()=>globalThis.KVM?.now?.()??Date.now()
const slump=(r,k)=>{const v=Math.sin(r*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)}
const cache=new Map()
function auktion(r){   // allt om timmens auktion, lika hos alla
 let a=cache.get(r);if(a)return a
 const namn=AUKHUS[r%AUKHUS.length],h=hus.find(q=>q.namn===namn);if(!h)return null
 const hundra=n=>Math.round(n/100)*100,start=r*TIMME+Math.round(slump(r,1)*SENAST),fran=hundra(h.pris*.5)
 a={r,h,start,slut:start+LANGD,fran,tak:hundra(h.pris*(.85+slump(r,2)*.4))}   // tak: så högt går datorn
 if(cache.size>20)cache.clear();cache.set(r,a);return a
}
let topp=null,mitt=null,sagt=0,ledde=false,sandT=0   // topp = högsta budet från en spelare: {r,b,t,id,namn}, mitt = mitt senaste bud
let budId='';try{budId=localStorage.getItem('kvd.budid')||'';if(!/^[a-z0-9]{8}$/.test(budId)){budId=Math.random().toString(36).slice(2,10).padEnd(8,'0');localStorage.setItem('kvd.budid',budId)}
 if(/lokal/i.test(location.hash))budId=Math.random().toString(36).slice(2,10).padEnd(8,'0')   // två flikar delar minne: egna id:n när man testar
 const m=JSON.parse(localStorage.getItem('kvd.husbud')||'null');if(m&&[m.r,m.b,m.t].every(Number.isFinite)){mitt=m;topp=m.topp&&[m.topp.r,m.topp.b,m.topp.t].every(Number.isFinite)?m.topp:{...m,id:budId,namn:'Du'}}}catch{}
const sparaBud=()=>{try{if(mitt)localStorage.setItem('kvd.husbud',JSON.stringify({...mitt,topp}));else localStorage.removeItem('kvd.husbud')}catch{}}
const battre=(p,q)=>!q||q.r!==p.r||p.b>q.b||p.b===q.b&&(p.t<q.t||p.t===q.t&&p.id<q.id)
// läget just nu: högsta budet och vem som har det. Datorn höjer själv under tiden och svarar på bud tills taket är nått
function lage(a,t){
 const q=topp?.r===a.r?topp:null,d=Math.max(0,Math.min(1,(t-a.start)/LANGD))
 let b=a.fran+Math.floor((a.tak-a.fran)*.8*d/STEG)*STEG,vem=null
 if(q){if(q.b>=a.tak||q.b>=b&&t-q.t<SVAR){b=q.b;vem=q}else b=Math.max(b,q.b+STEG)}
 return {b,vem,jag:vem?.id===budId,oppen:t>=a.start&&t<a.slut-STOPP&&!annan(a.h)}
}
function nasta(){if(!HEMNET)return null;const t=nu();let r=Math.floor(t/TIMME);for(let i=0;i<3;i++,r++){const a=auktion(r);if(a&&t<a.slut)return a}return null}
const pagar=()=>{const a=nasta();return a&&nu()>=a.start?a:null}
const skicka=()=>{if(mitt&&globalThis.KVM?.x?.me)globalThis.KVM.x.send('*','husbud',JSON.stringify([mitt.r,mitt.b,mitt.t,budId]))}
function bjud(a,plus){
 const t=nu(),l=lage(a,t),b=l.b+plus
 if(!l.oppen||l.jag||ager(a.h))return
 if(A.kr()<b){A.notify('Du har inte råd att bjuda '+kr(b),3);return}
 mitt={r:a.r,b,t:Math.round(t)};topp={...mitt,id:budId,namn:'Du'};ledde=true;sparaBud();skicka();sandT=performance.now()+8000
 A.notify('Du bjöd '+kr(b)+' på '+a.h.namn,3);rita()
}
function fickBud(d){
 if(!HEMNET||d.k!=='husbud'||!hus)return
 let m;try{m=JSON.parse(d.text)}catch{return}
 if(!Array.isArray(m))return
 const [r,b,t0,id]=m;if(![r,b,t0].every(Number.isInteger)||typeof id!=='string'||!/^[a-z0-9]{8}$/.test(id)||id===budId)return
 const t=nu(),a=r===Math.floor(t/TIMME)?auktion(r):null
 if(!a||t0<a.start-1000||t0>Math.min(t+3000,a.slut-STOPP+500)||b<a.fran||b>a.h.pris*5||b%STEG)return
 const p={r,b,t:t0,id,namn:String(d.name||'Spelare').slice(0,20)}
 if(battre(p,topp)){topp=p;sparaBud();rita()}
}
function auktionTick(){
 if(!HEMNET)return   // Oskar 0.188: pausat i hemhus.js
 const t=nu()
 if(mitt){const a=auktion(mitt.r)
  if(!a){mitt=null;sparaBud()}
  else if(t>a.slut+VANTA){   // slut: högsta spelaren vinner om datorn gett sig
   const vann=topp?.r===a.r&&topp.id===budId&&topp.b>=a.tak,b=mitt.b;mitt=null;ledde=false;sparaBud()
   if(vann&&!ager(a.h)){
    if(A.kr()<b)A.notify('Du vann '+a.h.namn+' men hade inte råd med '+kr(b),5)
    else{A.pengar(-b);egna.push(a.h.id);spara();karta();A.notify('Grattis! Du vann auktionen på '+a.h.namn+' · −'+kr(b),5)}
   }else if(!vann)A.notify('Auktionen är slut · '+a.h.namn+' gick till någon annan',4)
   rita()
  }else if(t<a.slut){
   const l=lage(a,t);if(ledde&&!l.jag)A.notify((l.vem?l.vem.namn:'Någon')+' bjöd över dig på '+a.h.namn+' · '+kr(l.b),4);ledde=l.jag
   if(topp?.id===budId&&performance.now()>sandT){sandT=performance.now()+8000;skicka()}   // så att den som kommer in senare ser budet
  }
 }
 const p=pagar();if(p&&sagt!==p.r&&!agare(p.h)){sagt=p.r;A.notify('Ny husauktion: '+p.h.namn+' · se Hemnet i telefonen',4)}
 if(ruta?.isConnected&&(sida==='auk'||sida===''&&!valt)){const k=nyckelNu();if(k!==ritad)rita();else klocka()}
}

// ---------------------------------------------------------------- skylten: vid dina hus och vid huset som är på auktion
const skyltar=new Map()
const sort=h=>ager(h)?'min':annan(h)||'auk'
function bild(h){
 const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d'),min=ager(h),n=annan(h)
 x.fillStyle=min?'#1f7a3de6':n?'#1c4f8ae6':'#8a4b00e6';x.beginPath();x.roundRect(4,4,504,152,22);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle'
 x.font='bold 52px Arial';x.fillText(min?'DITT HUS':n?'ÄGARE: '+n:'AUKTION PÅGÅR',256,55,480);x.font='40px Arial';x.fillText(h.namn,256,115,480)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function skylt(h){
 const g=new T.Group(),stolpe=new T.Mesh(new T.BoxGeometry(.12,1.4,.12),new T.MeshLambertMaterial({color:0xe8e4da}));stolpe.position.y=.7;g.add(stolpe)
 const s=new T.Sprite(new T.SpriteMaterial({map:bild(h),transparent:true,depthWrite:false}));s.scale.set(2,.63,1);s.position.y=1.7;s.raycast=()=>{};g.add(s)
 g.position.set(h.x,A.hojd(h.x,h.z),h.z);globalThis.KVscene.add(g)
 const q=agare(h)&&plats(h),r=q?malad(q):null;if(r)globalThis.KVscene.add(r)
 return {g,s,stolpe,r,sort:sort(h)}
}
// den målade rutan följer marken
let farg=null
function malad(q){
 if(!farg){const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d')
  x.fillStyle='#2b2f34';x.fillRect(0,0,512,256);x.strokeStyle='#fff';x.lineWidth=16;x.strokeRect(12,12,488,232)
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='bold 150px Arial';x.translate(256,128);x.rotate(Math.PI/2);x.fillText('P',0,10)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;farg=new T.MeshLambertMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
 const G=new T.PlaneGeometry(BL,BB,12,6),p=G.attributes.position,c=Math.cos(q.a),s=Math.sin(q.a)
 for(let i=0;i<p.count;i++){const f=p.getX(i),r=-p.getY(i),x=q.x+c*f-s*r,z=q.z+s*f+c*r;p.setXYZ(i,x,A.hojd(x,z)+.05,z)}
 G.computeVertexNormals();const m=new T.Mesh(G,farg);m.receiveShadow=true;m.frustumCulled=false;return m
}
function bort(id){const q=skyltar.get(id);if(!q)return;globalThis.KVscene.remove(q.g);if(q.r){globalThis.KVscene.remove(q.r);q.r.geometry.dispose()};q.s.material.map.dispose();q.s.material.dispose();q.stolpe.geometry.dispose();q.stolpe.material.dispose();skyltar.delete(id)}
let skyltT=0,lyssnar=false
function tick(){
 if(!A||!globalThis.KVscene)return
 if(!hus)bygg()
 if(performance.now()<skyltT)return;skyltT=performance.now()+300
 const vill=new Map();for(const h of hus)if(agare(h)&&avst(h)<250)vill.set(h.id,h)
 {const a=pagar();if(a&&avst(a.h)<250)vill.set(a.h.id,a.h)}
 for(const [id,q] of skyltar)if(!vill.has(id)||q.sort!==sort(vill.get(id)))bort(id)
 for(const [id,h] of vill)if(!skyltar.has(id))skyltar.set(id,skylt(h))
 if(!lyssnar&&globalThis.KVM?.x?.on){lyssnar=true;globalThis.KVM.x.on(fickBud);globalThis.KVM.x.on(fickAgare)}
 agarTick()
 auktionTick()
}

// ---------------------------------------------------------------- sälja och vila
function salj(h){
 if(!ager(h))return
 const får=Math.round(h.pris*SALJ);egna=egna.filter(id=>id!==h.id);spara();A.pengar(får);karta();A.notify('Du sålde '+h.namn+' · +'+kr(får),4);skyltT=0;valt=null;rita()
}
const hemma=()=>P.park&&!P.passenger&&hus&&hus.find(h=>ager(h)&&avst(h)<3.5)
const vidRuta=()=>{if(!P.park||P.passenger||!hus)return null;for(const h of hus)if(ager(h)&&avst(h)<40){const q=plats(h);if(q&&Math.hypot(P.x-q.x,P.z-q.z)<2.6&&!A.bilNara(q))return q}return null}
const label=()=>vidRuta()?'Hämta din bil':hemma()?'Vila hemma':''
function use(l){
 if(l==='Hämta din bil'){const q=vidRuta();if(q)A.notify(A.bil(q)||'Din bil står i rutan',3);return true}
 if(l!=='Vila hemma')return false
 const h=hemma();if(h)A.val(h.namn,'Ditt eget hem.',[{t:'Vila hemma',h:'full hälsa',go(){A.stang();A.hela();A.notify('Du har vilat · full hälsa och stamina',3)}},{t:'Stäng',h:'',go:A.stang}])
 return true
}

// ---------------------------------------------------------------- appen Hemnet
function el(typ,klass,text){const e=document.createElement(typ);if(klass)e.className=klass;if(text!==undefined)e.textContent=text;return e}
function rad(ikon,farg,namn,under,go){
 const r=el('div','row'),av=el('div','av',ikon),mitt=el('div');av.style.background=farg;mitt.style.flex='1'
 mitt.append(el('div','n',namn),el('div','l',under));r.append(av,mitt);r.onclick=go;return r
}
function knapp(text,farg,av,go){const b=el('button','',text);b.disabled=av;b.style.cssText='display:block;width:calc(100% - 24px);margin:6px 12px;padding:9px;border:0;border-radius:10px;font-weight:700;color:#fff;cursor:pointer;background:'+(av?'#b9bdc4':farg);b.onclick=go;return b}
const tid=ms=>{const n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
const mina=()=>hus.filter(ager)
let ritad='',klockan=null
// ritas om när något har ändrats, däremellan byts bara klockan
const nyckelNu=()=>{const a=nasta();if(!a)return '-';const t=nu(),l=lage(a,t);return [a.r,t>=a.start,l.oppen,sida==='auk'?l.b+(l.vem?.id||''):'',agare(a.h),sida==='auk'?A.kr():'',mina().length].join()}
function klocka(){const a=nasta();if(!klockan||!a)return;const t=nu();klockan.textContent=t<a.start?'Börjar om '+tid(a.start-t):t<a.slut-STOPP?'Slutar om '+tid(a.slut-t):'Klubban faller …'}
const vag=h=>knapp('Visa vägen','#2a6cd6',false,()=>A.notify(A.visa({name:h.namn,x:h.x,z:h.z})?'GPS:en visar vägen till '+h.namn:'Avsluta uppdraget först',3))
const tillbaka=(text,go)=>knapp('‹ '+text,'#8e939c',false,go)
const oppna=q=>()=>{sida=q;valt=null;rita()}
function husen(tom,under){const l=mina();if(!l.length)ruta.append(el('div','snote',tom));for(const h of l)ruta.append(rad('🏠','#1f7a3d',h.namn,under(h),()=>{valt=h;rita()}))}
function ritaAuk(){
 const a=nasta();ruta.append(el('div','sh','Auktioner'));if(!a){ruta.append(el('div','snote','Ingen auktion just nu.'));return}
 const t=nu(),h=a.h,igang=t>=a.start,l=lage(a,t);klockan=el('div','snote','')
 ruta.append(rad(igang?'🔨':'⏳',igang?'#d97706':'#8e939c',h.namn,(igang?'Pågår nu':'Nästa auktion')+' · '+h.yta+' m² · '+Math.round(avst(h))+' m bort',()=>{}),klockan)
 if(!igang)ruta.append(el('div','snote','Utrop: '+kr(a.fran)+'. Det blir en ny auktion ungefär varje timme.'))
 else{
  ruta.append(el('div','sh','Högsta bud: '+kr(l.b)),el('div','snote',l.jag?'Du leder!':l.vem?l.vem.namn+' leder':'En annan budgivare leder'))
  if(agare(h))ruta.append(el('div','snote',ager(h)?'Du äger redan det här huset.':annan(h)+' äger redan det här huset. Vänta på nästa auktion.'))
  else for(const p of [STEG,STEG*5])ruta.append(knapp('Bjud '+kr(l.b+p),'#1fa84a',!l.oppen||l.jag||A.kr()<l.b+p,()=>{const n=nasta();if(n?.r===a.r)bjud(n,l.b+p-lage(n,nu()).b>=STEG?l.b+p-lage(n,nu()).b:STEG)}))
  ruta.append(el('div','snote','Du betalar bara om du vinner.'))
 }
 ruta.append(vag(h))
}
function rita(){
 if(!ruta?.isConnected||!hus)return
 ruta.textContent='';klockan=null;ritad=nyckelNu()
 ruta.append(el('div','snote','Du har '+kr(A.kr())))
 if(valt){
  const h=valt,salja=sida==='salj'
  ruta.append(tillbaka(salja?'Sälj hus':'Mina hus',()=>{valt=null;rita()}),el('div','sh',h.namn),el('div','snote',h.yta+' m² · värde '+kr(h.pris)+' · '+Math.round(avst(h))+' m bort'))
  ruta.append(salja?knapp('Sälj för '+kr(Math.round(h.pris*SALJ)),'#c9341a',false,()=>salj(h)):vag(h));return
 }
 if(sida)ruta.append(tillbaka('Hemnet',oppna('')))
 if(sida==='mina'){ruta.append(el('div','sh','Mina hus'));husen('Du äger inget hus än. Bjud på ett under Auktioner.',h=>h.yta+' m² · '+Math.round(avst(h))+' m bort')}
 else if(sida==='salj'){ruta.append(el('div','sh','Sälj hus'));husen('Du har inget hus att sälja.',h=>'Du får '+kr(Math.round(h.pris*SALJ)))}
 else if(sida==='auk'){ritaAuk();klocka()}
 else{const n=mina().length,a=nasta(),p=a&&nu()>=a.start
  ruta.append(rad('🏠','#1f7a3d','Mina hus',n?'Du äger '+n+' hus':'Du äger inget hus än',oppna('mina')),
   rad('💰','#c9341a','Sälj hus','Sälj ett av dina hus',oppna('salj')),
   rad('🔨','#d97706','Auktioner',p?'Pågår nu · '+a.h.namn:'En ny ungefär varje timme',oppna('auk')))}
}
globalThis.KVHEMNET={draw(box){ruta=box;sida='';valt=null;rita()}}

export const BOSTAD={init(a){A=a;P=a.P},tick,label,use,start,last,knacka,plats,agare,get hus(){return hus},auktion:{nasta,lage,nu,fickBud}}
globalThis.KVBOSTAD=BOSTAD
