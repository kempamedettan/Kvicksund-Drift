// William 0.205: appen Kvicksundsgruppen i telefonen. Spelarna lägger upp text och bilder som de har tagit i spelet,
// och folket i Kvicksund skriver egna inlägg. Allt som NPC:erna skriver står i gruppinlagg.js.
//
// Online:
// - De slumpade NPC-inläggen räknas fram ur KVM.now (samma klocka hos alla), så de skickas aldrig.
// - Spelarnas inlägg och händelserna skickas med KVM.x: 'grp' (inlägg), 'grb' (en bit av bilden), 'grk' (kommentar),
//   'grl' (gilla), 'grd' (ta bort) och 'grq' (den som är ny i rummet ber värden om det som redan står där).
import {SLUMP,HANDELSE,SVAR,MEDBILD} from './gruppinlagg.js'

const TAKT=200,CHANS=.75   // sekunder mellan tillfällena då en NPC kan skriva, och hur ofta någon gör det
const VISA=14,MAXEGNA=20,MAXBILD=6,MAXKOMM=40   // slumpade inlägg i flödet, sparade inlägg, sparade bilder, kommentarer per inlägg
const VILA=8*60e3   // samma sorts händelse ger högst ett inlägg på så här lång tid
const GRILLEN=[-261,-1034],GRILLR=75,FARTGRANS=100,KAPTEN=.6   // Adam blir arg när någon kör fortare än så förbi Kvicksundsgrillen. Hur ofta kaptenen skriver när fartyget har passerat bron

let A=null,P=null,ruta=null,egna=[],vald='',utkast=''
const extra=new Map()     // inlägg -> {k:[[namn,text,tid,id]],g:Set med vilka som gillar}
const bilder=new Map(),bitar=new Map(),borta=new Set(),kort=new Map()
const X=()=>globalThis.KVM?.x,nu=()=>globalThis.KVM?.now?.()??Date.now()
const slumpId=()=>Math.random().toString(36).slice(2,10).padEnd(8,'0')
const jag=(()=>{try{let v=sessionStorage.getItem('kvd.gruppjag');if(!/^[a-z0-9]{8}$/.test(v||''))sessionStorage.setItem('kvd.gruppjag',v=slumpId());return v}catch{return slumpId()}})()
const ex=id=>{let e=extra.get(id);if(!e)extra.set(id,e={k:[],g:new Set()});return e}
const ren=(s,n)=>String(s??'').replace(/[|\s]+/g,' ').trim().slice(0,n)
// ett tal 0–1 som är samma hos alla för samma text
function lott(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296}

// ---------------------------------------------------------------- sparat i webbläsaren
const lokal=/lokal/i.test(location.hash)   // två flikar delar minne när man testar
try{
 const v=lokal?null:JSON.parse(localStorage.getItem('kvd.grupp')||'null')
 for(const p of v?.p||[]){const q=tolka([p.id,p.ts,p.typ,p.u,p.b?1:0,p.namn,p.text].join('|'));if(!q)continue;egna.push(q)
  if(typeof p.b==='string'&&okBild(p.b))bilder.set(q.id,p.b)
  for(const k of (p.k||[]).slice(0,MAXKOMM))ex(q.id).k.push([ren(k[0],20),ren(k[1],200),+k[2]||0,String(k[3]||'')]);for(const g of (p.g||[]).slice(0,40))ex(q.id).g.add(String(g))}
}catch{}
let sett=0;try{sett=+localStorage.getItem('kvd.gruppsett')||0}catch{}
if(!sett)sett=Date.now()-TAKT*3000
let sparT=0
function spara(){clearTimeout(sparT);if(lokal)return;sparT=setTimeout(()=>{
 let n=0;const p=[...egna].sort((a,b)=>b.ts-a.ts).slice(0,MAXEGNA).map(q=>({id:q.id,ts:q.ts,typ:q.typ,u:q.u,namn:q.namn,text:q.text,b:bilder.has(q.id)&&n++<MAXBILD?bilder.get(q.id):0,k:ex(q.id).k,g:[...ex(q.id).g]}))
 try{localStorage.setItem('kvd.grupp',JSON.stringify({p}))}catch{try{localStorage.setItem('kvd.grupp',JSON.stringify({p:p.map(q=>({...q,b:0}))}))}catch{}}},800)}

// ---------------------------------------------------------------- inläggen
function okBild(s){return s.length<95e3&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s)}
// "id|tid|sort|vem|har bild|namn|text" -> inlägg. Sorten är 'sp' (spelare) eller en rad i HANDELSE
function tolka(s){
 const d=String(s).split('|');if(d.length<7||!/^[a-z0-9]{8}$/.test(d[0])||!/^[a-z0-9]{8}$/.test(d[3]))return null
 const ts=Math.min(+d[1],nu()+30e3);if(!(ts>0)||d[2]!=='sp'&&!Object.hasOwn(HANDELSE,d[2]))return null
 return {id:d[0],ts,typ:d[2],u:d[3],img:d[4]==='1',namn:ren(d[5],20)||'Spelare',text:ren(d.slice(6).join(' '),300)}
}
const packa=q=>[q.id,Math.round(q.ts),q.typ,q.u,bilder.has(q.id)?1:0,q.namn,q.text].join('|')
function laggTill(q){
 if(borta.has(q.id)||egna.some(e=>e.id===q.id))return false
 egna.push(q);if(egna.length>MAXEGNA*2){egna.sort((a,b)=>b.ts-a.ts);for(const g of egna.splice(MAXEGNA)){bilder.delete(g.id);extra.delete(g.id)}}
 spara();rita();return true
}
// inlägget som det visas: vem, text, bild och kommentarerna som har hunnit komma
function visning(q){
 if(q.s)return {id:q.id,ts:q.ts,vem:q.s.v,text:q.s.t,bild:q.s.b?'gruppen/'+q.s.b+'.jpg':'',npc:q.s.k||[],bas:3+Math.floor(lott(q.id+'g')*34)}
 if(q.typ!=='sp'){
  const l=HANDELSE[q.typ],s=l[Math.floor(lott(q.id)*l.length)],i=t=>t.replaceAll('{n}',q.namn).replaceAll('{v}',q.text)
  return {id:q.id,ts:q.ts,vem:s.v,text:i(s.t),bild:s.b?'gruppen/'+s.b+'.jpg':'',npc:(s.k||[]).map(([v,t,d])=>[v,i(t),d]),bas:6+Math.floor(lott(q.id+'g')*40)}
 }
 const har=q.img||bilder.has(q.id),pool=har?MEDBILD:SVAR,n=Math.floor(lott(q.id+'n')*4),start=Math.floor(lott(q.id+'s')*pool.length),npc=[]
 for(let i=0;i<n;i++)npc.push([...pool[(start+i*5)%pool.length],18+i*30+Math.floor(lott(q.id+i)*25)])
 return {id:q.id,ts:q.ts,vem:q.namn,text:q.text,bild:bilder.get(q.id)||'',vantar:q.img&&!bilder.has(q.id),npc,bas:Math.floor(lott(q.id+'g')*15),min:q.u===jag,spelare:true}
}
// de slumpade: varje varv blandas listan om, så att alla inlägg visas en gång innan något kommer igen
const varv=new Map()
function ordning(v){let l=varv.get(v);if(!l){l=SLUMP.map((s,i)=>[lott(v+'v'+i),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);varv.set(v,l);if(varv.size>6)varv.delete(varv.keys().next().value)}return l}
function slumpade(){
 const t=nu(),l=[];let i=Math.floor(t/1000/TAKT)
 for(let n=0;n<60&&l.length<VISA;n++,i--){
  if(lott('chans'+i)>CHANS)continue
  const ts=(i+lott('nar'+i)*.6)*TAKT*1000;if(ts>t)continue
  l.push({id:'s'+i,ts,s:SLUMP[ordning(Math.floor(i/SLUMP.length))[i%SLUMP.length]]})}
 return l
}
const flode=()=>[...slumpade(),...egna].sort((a,b)=>b.ts-a.ts).slice(0,VISA+MAXEGNA)

// ---------------------------------------------------------------- nätet
const ko=[]   // bilderna skickas några bitar i taget, så att de inte tränger undan spelet
setInterval(()=>{const x=X();if(!x?.me){ko.length=0;return}for(const [to,k,t] of ko.splice(0,8))x.send(to,k,t)},100)
function skickaBild(to,id,bara){const b=bilder.get(id);if(!b)return;const n=Math.ceil(b.length/460);for(let i=0;i<n;i++)if(!bara||bara.includes(i))ko.push([to,'grb',id+'|'+i+'|'+n+'|'+b.slice(i*460,i*460+460)])}
function skicka(k,t){if(X()?.me)X().send('*',k,t)}
function publicera(typ,text,bild){
 const q={id:slumpId(),ts:nu(),typ,u:jag,img:!!bild,namn:ren(X()?.name||'Jag',20)||'Jag',text:ren(text,300)}
 if(bild)bilder.set(q.id,bild)
 laggTill(q);if(X()?.me){X().send('*','grp',packa(q));if(bild)skickaBild('*',q.id)}
 return q
}
function historik(till){
 let n=0
 for(const q of [...egna].sort((a,b)=>b.ts-a.ts).slice(0,MAXEGNA)){ko.push([till,'grp',packa(q)]);if(bilder.has(q.id)&&n++<MAXBILD)skickaBild(till,q.id)}
 for(const q of flode()){const e=extra.get(q.id);if(!e)continue;for(const k of e.k)ko.push([till,'grk',[q.id,k[3],k[2],k[0],k[1]].join('|')]);for(const g of e.g)ko.push([till,'grl',q.id+'|'+g+'|1'])}
}
const okId=s=>/^([a-z0-9]{8}|s\d{1,12})$/.test(s||'')
function onX(d){
 if(typeof d?.k!=='string'||!d.k.startsWith('gr'))return
 const fran=d.from===X()?.host,del=String(d.text||'').split('|')   // bara värden får skicka vidare andras inlägg
 if(d.k==='grq'){
  // tom text: allt som står i gruppen. 'id|1.5.9': de bitar av en bild som inte har kommit fram ('id|' = hela)
  if(!d.text){if(X()?.host===X()?.me)historik(d.from);return}
  if(okId(del[0])&&(X()?.host===X()?.me||egna.some(q=>q.id===del[0]&&q.u===jag)))skickaBild(d.from,del[0],del[1]?del[1].split('.').map(Number):null)
  return}
 if(d.k==='grp'){const q=tolka(d.text);if(!q)return;if(!fran)q.namn=ren(d.name,20)||'Spelare'
  if(laggTill(q)&&nu()-q.ts<30e3)notis(q);return}
 if(!okId(del[0])||borta.has(del[0]))return
 if(d.k==='grb')return bit(del)
 if(d.k==='grd'){const q=egna.find(e=>e.id===del[0]);if(q&&q.u===del[1])tabort(q.id);return}
 if(!/^[a-z0-9]{8}$/.test(del[1]||''))return
 const e=ex(del[0])
 if(d.k==='grl'){if(del[2]==='1')e.g.add(del[1]);else e.g.delete(del[1])}
 if(d.k==='grk'){const ts=Math.min(+del[2]||0,nu()),namn=fran?ren(del[3],20):ren(d.name,20),text=ren(del.slice(4).join(' '),200)
  if(!text||e.k.length>=MAXKOMM||e.k.some(k=>k[2]===ts&&k[3]===del[1]))return
  e.k.push([namn||'Spelare',text,ts,del[1]]);e.k.sort((a,b)=>a[2]-b[2])
  if(nu()-ts<30e3&&egna.some(q=>q.id===del[0]&&q.u===jag&&q.typ==='sp')&&!laser())globalThis.KVP?.note?.('KVICKSUNDSGRUPPEN · nu',namn+' kommenterade ditt inlägg','grupp')}
 spara();rita()
}
function bit([id,i,n,...rest]){
 i=+i;n=+n;if(bilder.has(id)||!(n>0&&n<=210&&i>=0&&i<n))return
 let b=bitar.get(id);if(!b||b.n!==n)bitar.set(id,b={n,l:[],har:0,t:Date.now()});for(const [k,v] of bitar)if(Date.now()-v.t>180e3)bitar.delete(k)
 b.t=Date.now();if(b.l[i]==null){b.l[i]=rest.join('');b.har++}
 if(b.har<n)return
 bitar.delete(id);const s=b.l.join('');if(okBild(s)){bilder.set(id,s);spara();rita()}
}
// en bild som har stannat halvvägs (paket kan tappas): be om bitarna som saknas, högst sex gånger per bild
const fraga=new Map()
function saknas(){
 if(!X()?.me)return
 for(const q of egna){if(!q.img||bilder.has(q.id))continue
  const b=bitar.get(q.id),f=fraga.get(q.id)||{n:0,t:Date.now()};fraga.set(q.id,f)
  if(f.n>=6||Date.now()-Math.max(f.t,b?.t||0)<6000)continue
  f.n++;f.t=Date.now();const l=[];if(b)for(let i=0;i<b.n&&l.length<100;i++)if(b.l[i]==null)l.push(i)
  X().send('*','grq',q.id+'|'+l.join('.'));return}
}
function tabort(id){borta.add(id);egna=egna.filter(q=>q.id!==id);bilder.delete(id);extra.delete(id);spara();rita()}

// ---------------------------------------------------------------- händelserna i spelet
function handelse(typ,text=''){
 if(!HANDELSE[typ]||egna.some(q=>q.typ===typ&&nu()-q.ts<VILA))return false
 notis(publicera(typ,text));return true
}
function notis(q){if(laser())return;const v=visning(q);globalThis.KVP?.note?.('KVICKSUNDSGRUPPEN · nu',v.vem+': '+(v.text||'la upp en bild').slice(0,90),'grupp')}
let baten='',fragat='',markeT=0
function tick(){
 if(!A)return
 const x=X(),t=performance.now()
 if(x&&!tick.kopplad){tick.kopplad=true;x.on(onX)}
 // ny i rummet, eller ny värd: be om det som redan står i gruppen
 if(x?.me&&x.host&&fragat!==x.me+x.host){fragat=x.me+x.host;if(x.host!==x.me)x.send(x.host,'grq','')}
 if(t-markeT>1000){markeT=t;marke();saknas();if(laser())rita()}
 if(A.home())return
 // Adam vid Grillen
 if(!P.park&&!P.passenger&&!P.aerial&&!P.craft&&!P.splash&&Math.hypot(P.x-GRILLEN[0],P.z-GRILLEN[1])<GRILLR){
  const v=Math.hypot(P.vx,P.vz)*3.6;if(v>FARTGRANS&&A.gata(P.x,P.z)==='Nyckelövägen')handelse('fart',String(Math.round(v)))}
 // kaptenen på Coral Ivory: värden (eller den som spelar ensam) håller koll, så att det bara blir ett inlägg. Inte varje gång fartyget passerar
 const S=globalThis.KVS;if(S&&!globalThis.KVM?.isGuest){const l=S.active?S.phase:'';if(baten==='in'&&l==='ut'&&Math.random()<KAPTEN)handelse('kapten');baten=l}else baten=''
}

// ---------------------------------------------------------------- appen
const laser=()=>!!ruta?.isConnected&&!!globalThis.KVP?.isOpen&&ruta.closest('.page')?.classList.contains('on')
function marke(){
 const b=document.querySelector('#kvp [data-b="grupp"]');if(!b)return
 if(laser()){sett=nu();try{localStorage.setItem('kvd.gruppsett',String(Math.round(sett)))}catch{}}
 const n=flode().filter(q=>q.ts>sett&&q.u!==jag).length;b.textContent=n>9?'9+':n;b.classList.toggle('show',n>0)
}
function el(typ,klass,text){const e=document.createElement(typ);if(klass)e.className=klass;if(text!==undefined)e.textContent=text;return e}
const FARG=['#e4572e','#2e86ab','#6a994e','#a44a9c','#c77d18','#3d5a99','#b23a48','#2a9d8f']
const nar=ts=>{const s=(nu()-ts)/1000;return s<60?'Nu':s<3600?Math.floor(s/60)+' min':s<86400?Math.floor(s/3600)+' tim':new Date(ts).toLocaleDateString('sv-SE',{day:'numeric',month:'short'})}
const ansikte=(namn,liten)=>{const e=el('div','gav'+(liten?' liten':''),(namn.trim()[0]||'?').toUpperCase());e.style.background=FARG[Math.floor(lott(namn)*FARG.length)];return e}
// det man skriver ska inte styra bilen
function falt(plats,max,klar){
 const f=el('input');f.type='text';f.maxLength=max;f.placeholder=plats
 for(const ev of ['keydown','keyup','keypress'])f.addEventListener(ev,e=>{e.stopPropagation();if(ev!=='keydown')return;if(e.key==='Enter'){e.preventDefault();klar(f)}if(e.key==='Escape')f.blur()})
 return f
}
let lista=null,skrivruta=null,minBild=null,knapp=null
function stomme(){
 ruta.textContent='';kort.clear();ruta.onscroll=null
 const topp=el('div','gtopp'),namn=el('div','gnamn');namn.append(el('b','','Kvicksundsgruppen'),el('span','','🔒 Privat grupp · alla känner alla'));topp.append(el('div','gbild'),namn)
 const skriv=el('div','gskriv'),rad=el('div','grad')
 skrivruta=falt('Skriv något till gruppen …',300,()=>posta());skrivruta.value=utkast;skrivruta.oninput=()=>{utkast=skrivruta.value;lage()}
 rad.append(ansikte(X()?.name||'Jag'),skrivruta);minBild=el('div','gmin');minBild.hidden=true
 const bort=el('button','gx','×');bort.title='Ta bort bilden';bort.onclick=()=>{vald='';lage()};minBild.append(el('img'),bort)
 const val=el('div','gval'),foto=el('button','gfoto','🖼️ Bild'),kam=el('button','gfoto','📷 Ta bild');foto.onclick=()=>globalThis.KVP?.valjBild?.();kam.onclick=()=>globalThis.KVP?.visa?.('cam')
 knapp=el('button','gpub','Publicera');knapp.onclick=posta;val.append(foto,kam,knapp);skriv.append(rad,minBild,val)
 lista=el('div','glista');ruta.append(topp,skriv,lista)
}
function lage(){minBild.hidden=!vald;if(vald)minBild.firstChild.src=vald;knapp.disabled=!vald&&!ren(utkast,300)}
let postar=false
async function posta(){
 const text=ren(utkast,300);if(postar||!vald&&!text)return
 postar=true;const b=vald?await krymp(vald):'';postar=false
 publicera('sp',text,b);vald='';utkast='';skrivruta.value='';skrivruta.blur();lage();ruta.scrollTop=0
}
// bilden görs liten (480 punkter) så att den går snabbt att skicka
function krymp(u){return new Promise(ok=>{const im=new Image();im.onerror=()=>ok('');im.onload=()=>{
 for(const [m,k] of [[480,.62],[400,.55],[320,.45]]){const s=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',k);if(d.length<9e4)return ok(d)}
 ok('')};im.src=u})}
function gilla(id){const g=ex(id).g,pa=!g.has(jag);if(pa)g.add(jag);else g.delete(jag);skicka('grl',id+'|'+jag+'|'+(pa?1:0));spara();rita()}
function kommentera(id,f){const text=ren(f.value,200);if(!text)return;const ts=Math.round(nu()),namn=ren(X()?.name||'Jag',20);ex(id).k.push([namn,text,ts,jag]);f.value='';skicka('grk',[id,jag,ts,namn,text].join('|'));spara();rita()}
// varje inlägg har ett eget kort som bara fylls på, så att man kan skriva en kommentar medan nya inlägg kommer
function nyttKort(v){
 const g=el('div','gkort'),h=el('div','ghuvud'),vem=el('div','gvem'),tid=el('span');vem.append(el('b','',v.vem),tid);h.append(ansikte(v.vem),vem)
 if(v.min){const b=el('button','gbort','Ta bort');b.onclick=()=>{if(b.dataset.s){skicka('grd',v.id+'|'+jag);tabort(v.id)}else{b.dataset.s=1;b.textContent='Säker?';setTimeout(()=>{delete b.dataset.s;b.textContent='Ta bort'},3000)}};h.append(b)}
 g.append(h);if(v.text)g.append(el('div','gtext',v.text))
 const bild=el('div','gfotot'),antal=el('div','gantal'),knappar=el('div','gknappar'),gl=el('button','','👍 Gilla'),ko=el('button','','💬 Svara'),komm=el('div','gkomm'),f=falt('Skriv en kommentar …',200,f=>kommentera(v.id,f))
 gl.onclick=()=>gilla(v.id);ko.onclick=()=>f.focus();knappar.append(gl,ko);const rad=el('div','gsvara');rad.append(f);g.append(bild,antal,knappar,komm,rad)
 return {g,tid,bild,antal,gl,komm,sig:'',src:null}
}
function fyll(k,v){
 const t=nu(),e=extra.get(v.id),npc=v.npc.filter(c=>v.ts+c[2]*1000<=t).map(c=>[c[0],c[1],v.ts+c[2]*1000]),komm=[...npc,...(e?.k||[])].sort((a,b)=>a[2]-b[2])
 const gillar=Math.floor(v.bas*Math.min(1,(t-v.ts)/600e3))+(e?.g.size||0),min=!!e?.g.has(jag)
 k.tid.textContent=nar(v.ts)
 const src=v.bild||(v.vantar?'vantar':'');if(k.src!==src){k.src=src;k.bild.textContent='';if(src==='vantar')k.bild.append(el('div','gvantar','Bilden laddas …'));else if(src){const im=el('img');im.alt='';im.loading='lazy';im.onerror=()=>im.remove();im.onclick=()=>globalThis.KVP?.visaBild?.(im.src);im.src=src;k.bild.append(im)}}
 const sig=gillar+'|'+min+'|'+komm.length;if(sig===k.sig)return;k.sig=sig
 k.antal.textContent=(gillar?'👍 '+gillar:'')+(gillar&&komm.length?'  ·  ':'')+(komm.length?komm.length+(komm.length===1?' kommentar':' kommentarer'):'')
 k.gl.classList.toggle('on',min);k.komm.textContent=''
 for(const [namn,text] of komm){const r=el('div','gk'),b=el('div','gb');b.append(el('b','',namn),el('span','',text));r.append(ansikte(namn,true),b);k.komm.append(r)}
}
function rita(){
 if(!laser())return
 if(!lista?.isConnected)stomme(),lage()
 const l=flode().map(visning),finns=new Set(l.map(v=>v.id))
 for(const [id,k] of kort)if(!finns.has(id)){k.g.remove();kort.delete(id)}
 // nya kort överst flyttar inte det man håller på att läsa
 const y=ruta.scrollTop,h=ruta.scrollHeight;let fore=null,nya=false
 for(const v of l){let k=kort.get(v.id);if(!k){kort.set(v.id,k=nyttKort(v));if(fore)fore.after(k.g);else lista.prepend(k.g);nya=true}fyll(k,v);fore=k.g}
 if(nya&&y>260)ruta.scrollTop=y+ruta.scrollHeight-h
}
const css=el('style');css.textContent=`
#kvp .grupplist{background:#e6e8ec;color:#111;padding-bottom:18px}
#kvp .gtopp{background:#fff}#kvp .gbild{height:74px;background:#3b6ea5 url(gruppen/bron.jpg) center/cover}
#kvp .gnamn{padding:7px 12px 9px}#kvp .gnamn b{display:block;font-size:16px}#kvp .gnamn span{font-size:10.5px;color:#666}
#kvp .gskriv,#kvp .gkort{background:#fff;margin-top:7px;padding:9px 10px}
#kvp .grad{display:flex;gap:8px;align-items:center}
#kvp .grupplist input{flex:1;min-width:0;width:100%;box-sizing:border-box;border:0;outline:none;border-radius:16px;background:#eff1f4;color:#111;padding:8px 12px;font:12.5px Arial}
#kvp .gav{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 14px Arial;flex:none}#kvp .gav.liten{width:23px;height:23px;font-size:11px}
#kvp .grupplist button{border:0;border-radius:8px;background:#eff1f4;color:#333;font:600 11px Arial;text-transform:none;letter-spacing:0;padding:7px 8px;cursor:pointer;margin:0;min-height:0;white-space:nowrap}
#kvp .gval{display:flex;gap:5px;margin-top:8px}#kvp .grupplist .gpub{margin-left:auto;background:#1763cf;color:#fff}#kvp .grupplist .gpub:disabled{background:#c5cad3;cursor:default}
#kvp .gmin{position:relative;margin-top:8px}#kvp .gmin[hidden]{display:none}#kvp .gmin img{display:block;max-width:100%;max-height:150px;border-radius:8px}#kvp .grupplist .gx{position:absolute;top:5px;left:5px;width:24px;height:24px;padding:0;border-radius:50%;background:#000a;color:#fff;font-size:15px}
#kvp .ghuvud{display:flex;gap:8px;align-items:center}#kvp .gvem{flex:1;min-width:0}#kvp .gvem b{display:block;font-size:13px}#kvp .gvem span{font-size:10.5px;color:#777}
#kvp .grupplist .gbort{background:none;color:#a33;padding:4px}
#kvp .gtext{font-size:13px;line-height:1.38;margin-top:7px;overflow-wrap:anywhere;user-select:text}
#kvp .gfotot img{display:block;width:calc(100% + 20px);margin:8px -10px 0;max-height:330px;object-fit:cover;cursor:pointer}#kvp .gvantar{margin-top:8px;padding:30px 0;text-align:center;font-size:11px;color:#777;background:#eff1f4;border-radius:8px}
#kvp .gantal{font-size:11px;color:#666;margin-top:7px;min-height:13px}
#kvp .gknappar{display:flex;gap:4px;border-top:1px solid #0001;margin-top:6px;padding-top:5px}#kvp .grupplist .gknappar button{flex:1;background:none;color:#5b616b}#kvp .grupplist .gknappar button:hover{background:#eff1f4}#kvp .grupplist .gknappar .on{color:#1763cf}
#kvp .gk{display:flex;gap:6px;margin-top:6px}#kvp .gb{background:#eff1f4;border-radius:12px;padding:5px 9px;font-size:12px;line-height:1.3;overflow-wrap:anywhere;min-width:0}#kvp .gb b{display:block;font-size:11px}
#kvp .gsvara{margin-top:8px}`
document.head.append(css)

export const GRUPP={init(a){A=a;P=a.P},tick,handelse}
globalThis.KVGRUPP={draw(box){ruta=box;rita();marke()},bild(u){vald=u;utkast=skrivruta?.value??utkast;if(minBild)lage()},handelse,publicera,get flode(){return flode().map(visning)},prov:{gata:(x,z)=>A.gata(x,z)}}
