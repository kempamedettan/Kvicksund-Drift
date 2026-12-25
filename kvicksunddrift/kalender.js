// Kevin 0.213: spelets tid och appen Kalender i telefonen.
// Med ljuset "Dygn 20+10" går telefonens klocka som solen i spelet: 07.30 när solen går upp (ICA öppnar), 20.00 när den går ner (ICA stänger).
// Tjugo riktiga minuter är alltså 12,5 timmar och natten på tio minuter är 11,5. Varje natt vid midnatt blir det en ny dag i kalendern.
// Allt räknas ur rummets klocka, så alla som spelar tillsammans har samma tid och samma veckodag. I de andra ljuslägena gäller den riktiga klockan.
const VARV=1800,LJUST=1200,UPP=450,NER=1200          // sekunder per dygn och hur många som är ljusa, soluppgång och solnedgång i minuter
const DAG=864e5,NOLL=Math.floor(Date.UTC(2026,11,25,20)/1000/VARV),FORSTA=Date.UTC(2026,11,25)   // spelets kalender började 25 december
export const DAGAR=['söndag','måndag','tisdag','onsdag','torsdag','fredag','lördag'],MAN=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december']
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
// dygnets nummer till veckodag, datum, månad och veckonummer (måndag är veckans första dag)
export function datum(n){
 const d=new Date(n*DAG),to=n+3-(n+3)%7,ar=new Date(to*DAG).getUTCFullYear()   // to: veckans torsdag avgör vilket år veckan hör till
 return {dag:d.getUTCDay(),d:d.getUTCDate(),man:d.getUTCMonth(),ar:d.getUTCFullYear(),v:1+Math.floor((to-Date.UTC(ar,0,1)/DAG)/7)}
}
export const KALCSS=`
#kvp .kalico{background:#fff;color:#111;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:400 25px/1 Arial}#kvp .kalico b{font:700 9px/1 Arial;color:#ff3b30;text-transform:uppercase}
#kvp .kal{background:#fff;padding:12px 10px 26px;box-sizing:border-box}
#kvp .kal .idag{display:flex;align-items:flex-end;justify-content:space-between;padding:0 4px 10px;border-bottom:1px solid #0000001a}
#kvp .kal .idag b{display:block;font-size:22px;line-height:1.1}#kvp .kal .idag b::first-letter{text-transform:uppercase}#kvp .kal .idag span{font-size:12px;color:#666}#kvp .kal .idag i{font:300 26px/1 Arial;color:#ff3b30}
#kvp .kal .man{display:flex;align-items:center;justify-content:space-between;margin:10px 0 4px;font-weight:700;font-size:15px}#kvp .kal .man button{all:unset;box-sizing:border-box;width:34px;height:30px;text-align:center;font-size:22px;line-height:28px;color:#ff3b30;cursor:pointer}
#kvp .kal .man u{text-decoration:none;cursor:pointer}#kvp .kal .man u::first-letter{text-transform:uppercase}
#kvp .kal .rut{display:grid;grid-template-columns:18px repeat(7,1fr);text-align:center;font-size:13px;align-items:center}
#kvp .kal .rut em{font:600 10px Arial;color:#8a8a90;padding:3px 0}#kvp .kal .rut span{height:27px;line-height:27px;width:27px;margin:1px auto;border-radius:50%;cursor:pointer}
#kvp .kal .rut .s{color:#d5281c}#kvp .kal .rut .vald{background:#e5e5ea}#kvp .kal .rut .nu{background:#ff3b30;color:#fff;font-weight:700}
#kvp .kal .info{margin-top:10px;padding:10px 12px;border-radius:12px;background:#f2f2f7;font-size:12px;line-height:1.5}#kvp .kal .info b{display:block;font-size:13px}#kvp .kal .info b::first-letter{text-transform:uppercase}
`
let steg=0,vald=null,sist=''
const namn=n=>{const q=datum(n);return DAGAR[q.dag]+' '+q.d+' '+MAN[q.man]}
function rita(box){
 const t=speltid(),q=datum(t.dygn),visad=new Date(Date.UTC(q.ar,q.man+steg,1)),m=visad.getUTCMonth(),a=visad.getUTCFullYear(),ett=visad.getTime()/DAG,antal=new Date(Date.UTC(a,m+1,0)).getUTCDate(),start=ett-(ett+3)%7
 const min=t.spel?Math.max(1,Math.ceil(t.kvar/60)):0,key=[t.dygn,steg,vald,klocka(t),min,t.spel].join()
 if(key===sist&&box.firstChild)return
 sist=key
 let r='<em></em>'+['M','T','O','T','F','L','S'].map(d=>`<em>${d}</em>`).join('')
 for(let v=start;v<ett+antal;v+=7){r+=`<em>${datum(v).v}</em>`
  for(let i=0;i<7;i++){const n=v+i;r+=n<ett||n>=ett+antal?'<i></i>':`<span data-n="${n}" class="${i===6?'s ':''}${n===t.dygn?'nu':n===vald?'vald':''}">${n-ett+1}</span>`}}
 const skillnad=vald==null?0:vald-t.dygn,nar=!skillnad?'I dag':skillnad===1?'I morgon':skillnad===-1?'I går':skillnad>0?`Om ${skillnad} dagar`:`För ${-skillnad} dagar sedan`
 const info=skillnad?`<b>${namn(vald)}</b>${nar} · vecka ${datum(vald).v}`
  :t.spel?`<b>I dag</b>Solen går upp 07:30 och ner 20:00<br>ICA är ${t.ljust?'öppet till 20:00':'stängt till 07:30'}<br>${t.ljust?'Det blir natt':'Det blir dag'} om ${min} min på riktigt`
  :'<b>I dag</b>Klockan följer den riktiga tiden. Välj ljuset Dygn 20+10 för att den ska följa solen i spelet.'
 box.innerHTML=`<div class="idag"><div><b>${DAGAR[q.dag]}</b><span>${q.d} ${MAN[q.man]} · vecka ${q.v}</span></div><i>${klocka(t)}</i></div>
  <div class="man"><button data-s="-1" aria-label="Förra månaden">‹</button><u title="Till i dag">${MAN[m]}</u><button data-s="1" aria-label="Nästa månad">›</button></div><div class="rut">${r}</div><div class="info">${info}</div>`
 box.onclick=e=>{const s=e.target.closest('[data-s]'),d=e.target.closest('[data-n]');if(s)steg+=+s.dataset.s;else if(d)vald=+d.dataset.n;else if(e.target.closest('u')){steg=0;vald=null}else return;rita(box)}
}
export const kalender={oppna(box){steg=0;vald=null;sist='';rita(box)},rita}
