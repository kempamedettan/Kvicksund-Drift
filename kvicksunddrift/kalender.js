// Kevin 0.213: spelets tid och appen Kalender i telefonen.
// Med ljuset "Dygn 20+10" går telefonens klocka som solen i spelet: 07.30 när solen går upp (ICA öppnar), 20.00 när den går ner (ICA stänger).
// Tjugo riktiga minuter är alltså 12,5 timmar och natten på tio minuter är 11,5. Varje natt vid midnatt blir det en ny veckodag.
// Allt räknas ur rummets klocka, så alla som spelar tillsammans har samma tid och samma veckodag. I de andra ljuslägena gäller den riktiga klockan.
const VARV=1800,LJUST=1200,UPP=450,NER=1200          // sekunder per dygn och hur många som är ljusa, soluppgång och solnedgång i minuter
const DAG=864e5,NOLL=Math.floor(Date.UTC(2026,11,25,20)/1000/VARV),FORSTA=Date.UTC(2026,11,25)   // spelets första dag, en fredag
export const DAGAR=['söndag','måndag','tisdag','onsdag','torsdag','fredag','lördag']
const nu=()=>globalThis.KVM?.now?.()??Date.now()
// ms = en tid från Date.now() (till exempel när ett sms kom), utelämnad = just nu. dygn = dagens nummer sedan 1970, kvar = sekunder till nästa upp- eller nedgång
export function speltid(ms){
 const K=globalThis.KVT
 if(K?.mode!=='cycle'){const d=new Date(ms??(K?.mode==='real'?K.at:null)??Date.now());return {spel:false,h:d.getHours(),m:d.getMinutes(),dygn:Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAG}}
 const s=(ms==null?K.at??nu():ms+nu()-Date.now())/1000,n=Math.floor(s/VARV),t=s-n*VARV,ljust=t<LJUST
 const min=Math.floor(ljust?UPP+t/LJUST*(NER-UPP):NER+(t-LJUST)/(VARV-LJUST)*(1440-NER+UPP)),over=min>=1440
 return {spel:true,h:Math.floor(min/60)%24,m:min%60,dygn:FORSTA/DAG+n-NOLL+(over?1:0),ljust,kvar:(ljust?LJUST:VARV)-t}
}
export const klocka=t=>String(t.h).padStart(2,'0')+':'+String(t.m).padStart(2,'0')
// dygnets nummer till veckodag
export const veckodag=n=>DAGAR[(n+4)%7]
// Kevin 0.214: bara veckodagen, inget datum och ingen vecka
export const KALCSS=`
#kvp .kalico{background:#fff;color:#111;display:grid;grid-template-rows:15px 1fr;overflow:hidden;font:700 17px/1 Arial;place-items:center}#kvp .kalico:before{content:'';width:100%;height:100%;background:#ff3b30}#kvp .kalico span::first-letter{text-transform:uppercase}
#kvp .kal{background:#fff;padding:18px 14px 26px;box-sizing:border-box}
#kvp .kal .idag{display:flex;align-items:baseline;justify-content:space-between;padding:0 2px 14px}
#kvp .kal .idag b{font-size:26px;line-height:1.1}#kvp .kal .idag b::first-letter,#kvp .kal .vd::first-letter{text-transform:uppercase}#kvp .kal .idag i{font:300 24px/1 Arial;color:#ff3b30}
#kvp .kal .vd{padding:9px 12px;font-size:14px;border-radius:10px}#kvp .kal .vd.nu{background:#ff3b30;color:#fff;font-weight:700}
#kvp .kal .info{margin-top:14px;padding:10px 12px;border-radius:12px;background:#f2f2f7;font-size:12px;line-height:1.5}
`
let sist=''
function rita(box){
 const t=speltid(),dag=veckodag(t.dygn),min=t.spel?Math.max(1,Math.ceil(t.kvar/60)):0,key=[dag,klocka(t),min,t.spel].join()
 if(key===sist&&box.firstChild)return
 sist=key
 const info=t.spel?`Solen går upp 07:30 och ner 20:00<br>ICA är ${t.ljust?'öppet till 20:00':'stängt till 07:30'}<br>${t.ljust?'Det blir natt':'Det blir dag'} om ${min} min på riktigt`
  :'Klockan följer den riktiga tiden. Välj ljuset Dygn 20+10 för att den ska följa solen i spelet.'
 box.innerHTML=`<div class="idag"><b>${dag}</b><i>${klocka(t)}</i></div>${[1,2,3,4,5,6,0].map(i=>`<div class="vd${DAGAR[i]===dag?' nu':''}">${DAGAR[i]}</div>`).join('')}<div class="info">${info}</div>`
}
export const kalender={rita}
