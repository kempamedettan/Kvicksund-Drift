// William 0.238: samtalet i taxin. Innan varje taxiuppdrag ringer kunden. Spelaren svarar "Ja hallå?" och kunden säger vad som har hänt.
// Replikerna ligger i ring:[...] på varje uppdrag i taxi.js: ['jag', text] eller ['kunden', text]. jobb.js startar och kör tick.
const RING=3.2,FART=l=>1.5+l.length*.045   // sekunder som det ringer, och hur länge varje replik står kvar
let S=null,ruta=null
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
function bygg(){
 const s=document.createElement('style');s.textContent=`
#samtal{position:fixed;left:50%;bottom:112px;transform:translateX(-50%);z-index:12;display:flex;gap:14px;align-items:center;min-width:340px;max-width:min(92vw,560px);padding:12px 18px 12px 12px;border-radius:18px;background:#0d1319f2;border:1px solid #ffffff24;color:#fff;font:16px Arial;box-shadow:0 10px 40px #0009;pointer-events:none}
#samtal[hidden]{display:none}#samtal i{flex:none;width:46px;height:46px;border-radius:50%;background:#2fbf5b;display:grid;place-items:center;font:normal 22px Arial}#samtal.ringer i{animation:samtal .5s infinite alternate}
#samtal b{display:block;font-size:13px;color:#9fb3ba;margin-bottom:3px}#samtal span{font-size:18px;line-height:1.3}
@keyframes samtal{from{transform:rotate(-14deg) scale(1)}to{transform:rotate(14deg) scale(1.08)}}
@media(max-width:640px){#samtal{min-width:0;width:88vw;bottom:150px}#samtal span{font-size:15px}}`
 document.head.append(s);ruta=document.createElement('div');ruta.id='samtal';ruta.hidden=true;ruta.innerHTML='<i>📞</i><div><b></b><span></span></div>';document.body.append(ruta)}
function visa(vem,text,ringer){if(!ruta)bygg();ruta.hidden=false;ruta.className=ringer?'ringer':'';ruta.querySelector('b').textContent=vem;ruta.querySelector('span').innerHTML=esc(text)}
export const SAMTAL={
 get pagar(){return !!S},
 // namn: den som ringer. rader: replikerna. sag(text): pratbubblan över min bil, så att de andra också hör. klar(): när man har lagt på
 borja(namn,rader,sag,klar){S={namn,rader,sag,klar,i:-1,t:RING,ljud:0};visa('Inkommande samtal',namn,true)},
 stopp(){S=null;if(ruta)ruta.hidden=true},
 tick(dt,med){   // med = sitter jag i taxin? Annars väntar samtalet
  if(!S)return
  if(ruta)ruta.style.visibility=med?'':'hidden'
  if(!med)return
  if(S.i<0){S.ljud-=dt;if(S.ljud<=0){S.ljud=1.5;globalThis.KVP?.ping?.('ring')}}
  if((S.t-=dt)>0)return
  const r=S.rader[++S.i];if(!r){const k=S.klar;this.stopp();return k()}
  visa(r[0]==='jag'?'Du':S.namn,r[1]);S.t=FART(r[1]);if(r[0]==='jag')S.sag(r[1])}}
