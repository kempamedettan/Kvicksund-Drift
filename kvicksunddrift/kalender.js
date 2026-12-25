// Kevin 0.213: spelets tid och appen Kalender i telefonen.
// Med ljuset "Dygn 20+10" går telefonens klocka som solen i spelet: 07.30 när solen går upp (ICA öppnar), 20.00 när den går ner (ICA stänger).
// Tjugo riktiga minuter är alltså 12,5 timmar och natten på tio minuter är 11,5. Varje natt vid midnatt blir det en ny veckodag.
// Allt räknas ur rummets klocka, så alla som spelar tillsammans har samma tid och samma veckodag. I de andra ljuslägena gäller den riktiga klockan.
const VARV=1800,LJUST=1200,UPP=450,NER=1200          // sekunder per dygn och hur många som är ljusa, soluppgång och solnedgång i minuter
const DAG=864e5,NOLL=Math.floor(Date.UTC(2026,11,25,20)/1000/VARV),FORSTA=Date.UTC(2026,11,25)   // spelets första dag, en fredag
export const DAGAR=['söndag','måndag','tisdag','onsdag','torsdag','fredag','lördag']
// K.skjut (KVT.skjut) = hur många ms admin har ställt fram eller tillbaka klockan. Skickas med rummets inställningar (ti i world.js)
const nu=()=>(globalThis.KVM?.now?.()??Date.now())+(globalThis.KVT?.skjut||0)
// ms = en tid från Date.now() (till exempel när ett sms kom), utelämnad = just nu. dygn = dagens nummer sedan 1970, kvar = sekunder till nästa upp- eller nedgång
export function speltid(ms){
 const K=globalThis.KVT
 if(K?.mode!=='cycle'){const d=new Date(ms??(K?.mode==='real'?K.at:null)??Date.now());return {spel:false,h:d.getHours(),m:d.getMinutes(),fran12:(d.getHours()-12)*3600+d.getMinutes()*60+d.getSeconds()+d.getMilliseconds()/1000,dygn:Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAG}}
 const s=(ms==null?K.at??nu():ms+nu()-Date.now())/1000,n=Math.floor(s/VARV),t=s-n*VARV,ljust=t<LJUST
 const min=Math.floor(ljust?UPP+t/LJUST*(NER-UPP):NER+(t-LJUST)/(VARV-LJUST)*(1440-NER+UPP)),over=min>=1440
 return {spel:true,fran12:over?-1e4:t-(720-UPP)/(NER-UPP)*LJUST,h:Math.floor(min/60)%24,m:min%60,dygn:FORSTA/DAG+n-NOLL+(over?1:0),ljust,kvar:(ljust?LJUST:VARV)-t}
}
export const klocka=t=>String(t.h).padStart(2,'0')+':'+String(t.m).padStart(2,'0')
// dygnets nummer till veckodag
export const veckodag=n=>DAGAR[(n+4)%7]
// Kevin 0.215: flyguppvisningen (flygshow.js) är varannan fredag klockan 12 och håller på i fem riktiga minuter
export const SHOWTID=300
const FREDAG=FORSTA/DAG,showdag=n=>(n-FREDAG)%14===0
export const visning=()=>{const t=speltid();return showdag(t.dygn)?{t:t.fran12,dygn:t.dygn}:null}
// admin ställer klockan. dag = 0–6 (söndag är 0) eller 'show' = en fredag med flyguppvisning. Ger vad KVT.skjut ska vara
export function stall(dag,h,m){
 const min=h*60+m,nar=speltid().dygn;let n=nar;while(dag==='show'?!showdag(n):(n+4)%7!==+dag||showdag(n))n++
 let s=min>=UPP&&min<NER?(min-UPP)/(NER-UPP)*LJUST:LJUST+((min-NER+1440)%1440)/(1440-NER+UPP)*(VARV-LJUST);if(min<UPP)n--
 return Math.round(((n-FREDAG+NOLL)*VARV+s)*1000+60-(globalThis.KVM?.now?.()??Date.now()))
}
// Kevin 0.214: bara veckodagen, inget datum och ingen vecka
export const KALCSS=`
#kvp .kalico{background:#fff;color:#111;display:grid;grid-template-rows:15px 1fr;overflow:hidden;font:700 17px/1 Arial;place-items:center}#kvp .kalico:before{content:'';width:100%;height:100%;background:#ff3b30}#kvp .kalico span::first-letter{text-transform:uppercase}
#kvp .kal{background:#fff;padding:18px 14px 26px;box-sizing:border-box}
#kvp .kal .idag{display:flex;align-items:baseline;justify-content:space-between;padding:0 2px 14px}
#kvp .kal .idag b{font-size:26px;line-height:1.1}#kvp .kal .idag b::first-letter{text-transform:uppercase}#kvp .kal .idag i{font:300 24px/1 Arial;color:#ff3b30}
#kvp .kal .vd{display:flex;justify-content:space-between;padding:7px 12px;font-size:14px;border-radius:10px;cursor:pointer}#kvp .kal .vd:hover{background:#f2f2f7}#kvp .kal .vd.vald{box-shadow:inset 0 0 0 2px #ff3b30}#kvp .kal .vd.nu{background:#ff3b30;color:#fff;font-weight:700}
#kvp .kal .info{margin:5px 0 8px}#kvp .kal .stall{margin-top:12px}#kvp .kal .info,#kvp .kal .stall{padding:10px 12px;border-radius:12px;background:#f2f2f7;font-size:12px;line-height:1.5}#kvp .kal b.r{display:block;font-size:13px}#kvp .kal b.r::first-letter{text-transform:uppercase}
#kvp .kal .stall select,#kvp .kal .stall input{box-sizing:border-box;width:100%;margin-top:6px;padding:7px 8px;border:1px solid #0002;border-radius:8px;background:#fff;color:#111;font:500 13px Arial}
#kvp .kal .stall button{all:unset;box-sizing:border-box;width:100%;margin-top:8px;padding:9px;border-radius:10px;background:#ff3b30;color:#fff;font-weight:700;font-size:13px;text-align:center;cursor:pointer}
`
let sist='',vald=null
const SOL='Solen går upp 07:30 och ner 20:00'
function om(t,i){   // vad som händer dag i (0 = söndag) den här veckan
 const idag=(t.dygn+4)%7,n=t.dygn-(idag+6)%7+(i+6)%7,ar=n===t.dygn,min=t.spel?Math.max(1,Math.ceil(t.kvar/60)):0
 let r=`<b class="r">${DAGAR[i]}${ar?' · i dag':''}</b>`
 if(showdag(n)){const s=ar?t.fran12:null,till=t.spel?'15:07':'12:05';r+=`✈️ <b>12:00–${till} Flyguppvisning</b><br>Sju stridsflygplan över Kvicksundsbron. Den håller på i 5 minuter på riktigt.<br>`+(s==null?n<t.dygn?'Den har redan varit.<br>':'':s<0?`Börjar om ${s>-60?'mindre än en minut':Math.ceil(-s/60)+' min på riktigt'}.<br>`:s<SHOWTID?'<b>Den pågår nu!</b><br>':'Den är slut för i dag.<br>')}
 else if(i===5)r+='Ingen flyguppvisning den här fredagen. Nästa är fredag nästa vecka klockan 12.<br>'
 if(!t.spel)return r+(ar?'Klockan följer den riktiga tiden.':showdag(n)||i===5?'':'Inget särskilt händer.')
 if(!ar)return r+SOL+'<br>ICA är öppet 07:30–20:00'
 return r+SOL+`<br>ICA är ${t.ljust?'öppet till 20:00':'stängt till 07:30'}<br>${t.ljust?'Det blir natt':'Det blir dag'} om ${min} min på riktigt`
}
// ställ = funktionen som ställer klockan för alla, eller null om man inte är lobbyns admin
function rita(box,stallKlockan){
 const t=speltid(),idag=(t.dygn+4)%7,i=vald??idag,info=om(t,i),key=[t.dygn,klocka(t),vald,info,!!stallKlockan].join()
 if(key===sist&&box.firstChild)return
 sist=key
 if(!box.firstChild){
  box.innerHTML='<div class="v"></div><div class="stall"><b class="r">Ställ klockan</b>Du är admin. Det ändras för alla i rummet.<select aria-label="Dag"></select><input type="time" value="12:00" aria-label="Klockslag"><button>Ställ in</button></div>'
  box.querySelector('select').innerHTML=[1,2,3,4,5,6,0].map(d=>(d===5?'<option value="show">Fredag med flyguppvisning</option>':'')+`<option value="${d}">${DAGAR[d][0].toUpperCase()+DAGAR[d].slice(1)}${d===5?' utan uppvisning':''}</option>`).join('')
  const f=box.querySelector('.stall');for(const e of ['keydown','keyup','keypress'])f.addEventListener(e,q=>{q.stopPropagation();if(e==='keydown'&&q.key==='Escape')q.target.blur()})
  box.querySelector('.v').onclick=e=>{const d=e.target.closest('[data-d]');if(!d)return;vald=+d.dataset.d;rita(box,box.stall);box.querySelector('.info').scrollIntoView({block:'nearest'})}
  f.querySelector('button').onclick=()=>{const [h,m]=f.querySelector('input').value.split(':').map(Number);if(!Number.isFinite(h)||!Number.isFinite(m)||!box.stall)return;vald=null;box.stall(f.querySelector('select').value,h,m);rita(box,box.stall)}
 }
 box.stall=stallKlockan;box.querySelector('.stall').hidden=!stallKlockan
 const man=t.dygn-(idag+6)%7
 box.querySelector('.v').innerHTML=`<div class="idag"><b>${DAGAR[idag]}</b><i>${klocka(t)}</i></div>${[1,2,3,4,5,6,0].map((d,q)=>`<div data-d="${d}" class="vd${d===idag?' nu':''}${d===vald?' vald':''}"><span>${DAGAR[d][0].toUpperCase()+DAGAR[d].slice(1)}</span>${showdag(man+q)?'<span>✈️</span>':''}</div>${d===i?`<div class="info">${info}</div>`:''}`).join('')}`
}
export const kalender={rita,oppna(box,s){vald=null;sist='';rita(box,s)}}
