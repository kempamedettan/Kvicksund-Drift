// Oskar 0.180: husköp. Bostadshusen i Kvicksund kan köpas i telefonens app Hemnet. Adresserna räknas fram ur kartan: närmaste
// gata och ett nummer efter ordningen längs gatan (udda på ena sidan, jämna på andra). Hemma kan man vila. Sparas i kvd.hus.
import * as T from './three.js'

const SALJ=.8                                   // så stor del av priset får man tillbaka när man säljer
const KR_KVM=22,MINST=1500,MEST=9000            // priset går efter husets yta
const OMRADE={x0:-2600,x1:2200,z0:-3900,z1:1100}   // Kvicksund och Nyckelön
const YTA=[60,320],TILL_VAG=60                  // vad som räknas som ett bostadshus, och hur långt från sin gata det får stå
// Oskar 0.184: hus som går att gå in i. De har sina riktiga adresser: [namn, x, z, yta]
const KANDA=[['Blåsenbergsvägen 19',-1167.5,-1359.84,200],   // Isaks hus
 ['Nyckelövägen 13',-1755,-2698,150],['Nyckelövägen 32',-1690,-2514,118],['Nyckelövägen 78',-1168,-1810,70],
 ['Rasholmsvägen 21',174,-1258,155],['Rasholmsvägen 57',844,-1861,180]]

let A=null,P=null,hus=null,egna=[],ruta=null,gata=null,valt=null,sok=''
try{const v=JSON.parse(localStorage.getItem('kvd.hus')||'[]');if(Array.isArray(v))egna=v.filter(id=>typeof id==='string')}catch{}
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
  const ut=b.s.w/2+1.2,o={kand:h.kand,id:Math.round(hx)+','+Math.round(hz),x:b.X+(hx-b.X)/b.a*ut,z:b.Z+(hz-b.Z)/b.a*ut,yta:Math.round(w*d),gata:b.s.name,langs:b.s.s0+b.t,sida:(hx-b.X)*-b.s.v+(hz-b.Z)*b.s.u>0?1:0}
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
 for(const h of hus)if(ager(h))A.karta(h,true)
}

// ---------------------------------------------------------------- skylten: vid dina hus, och vid det närmaste huset när man går
const skyltar=new Map()
function bild(h){
 const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d'),min=ager(h)
 x.fillStyle=min?'#1f7a3de6':'#0a1a30d9';x.beginPath();x.roundRect(4,4,504,152,22);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle'
 x.font='bold 52px Arial';x.fillText(min?'DITT HUS':'TILL SALU · '+kr(h.pris),256,55,480);x.font='40px Arial';x.fillText(h.namn,256,115,480)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function skylt(h){
 const g=new T.Group(),stolpe=new T.Mesh(new T.BoxGeometry(.12,1.4,.12),new T.MeshLambertMaterial({color:0xe8e4da}));stolpe.position.y=.7;g.add(stolpe)
 const s=new T.Sprite(new T.SpriteMaterial({map:bild(h),transparent:true,depthWrite:false}));s.scale.set(2,.63,1);s.position.y=1.7;s.raycast=()=>{};g.add(s)
 g.position.set(h.x,A.hojd(h.x,h.z),h.z);globalThis.KVscene.add(g);return {g,s,stolpe,min:ager(h)}
}
function bort(id){const q=skyltar.get(id);if(!q)return;globalThis.KVscene.remove(q.g);q.s.material.map.dispose();q.s.material.dispose();q.stolpe.geometry.dispose();q.stolpe.material.dispose();skyltar.delete(id)}
const narmast=r=>{let b=null,d=r;for(const h of hus){const a=avst(h);if(a<d){d=a;b=h}}return b}
let skyltT=0
function tick(){
 if(!A||!globalThis.KVscene)return
 if(!hus)bygg()
 if(performance.now()<skyltT)return;skyltT=performance.now()+300
 const vill=new Map();for(const h of hus)if(ager(h)&&avst(h)<250)vill.set(h.id,h)
 if(P.park){const h=narmast(20);if(h)vill.set(h.id,h)}
 for(const [id,q] of skyltar)if(!vill.has(id)||q.min!==ager(vill.get(id)))bort(id)
 for(const [id,h] of vill)if(!skyltar.has(id))skyltar.set(id,skylt(h))
}

// ---------------------------------------------------------------- köpa, sälja, vila
function kop(h){
 if(ager(h))return
 if(A.kr()<h.pris){A.notify('Du har inte råd · '+h.namn+' kostar '+kr(h.pris),3);return}
 A.pengar(-h.pris);egna.push(h.id);spara();A.karta(h,true);A.notify('Grattis! Du äger '+h.namn+' · −'+kr(h.pris),4);skyltT=0;rita()
}
function salj(h){
 if(!ager(h))return
 const får=Math.round(h.pris*SALJ);egna=egna.filter(id=>id!==h.id);spara();A.pengar(får);A.karta(h,false);A.notify('Du sålde '+h.namn+' · +'+kr(får),4);skyltT=0;rita()
}
const hemma=()=>P.park&&!P.passenger&&hus&&hus.find(h=>ager(h)&&avst(h)<3.5)
const label=()=>hemma()?'Gå in hemma':''
function use(l){
 if(l!=='Gå in hemma')return false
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
const husrad=h=>rad('🏠',ager(h)?'#1f7a3d':'#2e8b57',h.namn,(ager(h)?'Ditt hus':kr(h.pris))+' · '+h.yta+' m² · '+Math.round(avst(h))+' m bort',()=>{valt=h;rita()})
function lista(box){
 box.textContent=''
 const g=new Map();for(const h of hus){if(!g.has(h.gata))g.set(h.gata,[]);g.get(h.gata).push(h)}
 if(sok){const t=hus.filter(h=>h.namn.toLowerCase().includes(sok.toLowerCase()));for(const h of t.slice(0,60))box.append(husrad(h));if(!t.length)box.append(el('div','snote','Inga adresser hittades.'));return}
 const mina=hus.filter(ager);if(mina.length){box.append(el('div','sh','Dina hus'));for(const h of mina)box.append(husrad(h))}
 box.append(el('div','sh','Gator'))
 for(const [namn,l] of g)box.append(rad('📍','#2e8b57',namn,l.length+' hus · från '+kr(Math.min(...l.map(h=>h.pris))),()=>{gata=namn;rita()}))
}
function rita(){
 if(!ruta?.isConnected||!hus)return
 ruta.textContent=''
 ruta.append(el('div','snote','Du har '+kr(A.kr())+' · '+hus.length+' adresser · du äger '+hus.filter(ager).length))
 if(valt){
  const h=valt,min=ager(h)
  ruta.append(knapp('‹ Tillbaka','#8e939c',false,()=>{valt=null;rita()}),el('div','sh',h.namn),el('div','snote',(min?'Ditt hus':'Till salu för '+kr(h.pris))+' · '+h.yta+' m² · '+Math.round(avst(h))+' m bort'))
  if(min)ruta.append(knapp('Sälj för '+kr(Math.round(h.pris*SALJ)),'#c9341a',false,()=>salj(h)))
  else ruta.append(knapp('Köp för '+kr(h.pris),'#1fa84a',A.kr()<h.pris,()=>kop(h)))
  ruta.append(knapp('Visa vägen','#2a6cd6',false,()=>A.notify(A.visa({name:h.namn,x:h.x,z:h.z})?'GPS:en visar vägen till '+h.namn:'Avsluta uppdraget först',3)))
  return
 }
 if(gata){ruta.append(knapp('‹ Alla gator','#8e939c',false,()=>{gata=null;rita()}),el('div','sh',gata));for(const h of hus)if(h.gata===gata)ruta.append(husrad(h));return}
 const i=el('input'),box=el('div');i.placeholder='Sök adress';i.value=sok;i.maxLength=40
 i.style.cssText='display:block;width:calc(100% - 24px);margin:4px 12px 8px;padding:7px 10px;border:1px solid #ccc;border-radius:10px;font-size:12px;color:#111;background:#fff'
 i.oninput=()=>{sok=i.value;lista(box)}
 for(const ev of ['keydown','keyup','keypress'])i.addEventListener(ev,e=>{e.stopPropagation();if(ev==='keydown'&&(e.key==='Enter'||e.key==='Escape'))i.blur()})
 ruta.append(i,box);lista(box)
}
globalThis.KVHEMNET={draw(box){ruta=box;valt=gata=null;sok='';rita()}}

export const BOSTAD={init(a){A=a;P=a.P},tick,label,use,get hus(){return hus}}
globalThis.KVBOSTAD=BOSTAD
