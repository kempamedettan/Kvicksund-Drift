// William 0.238: serverrekorden. Det finns ingen server, så alla spelare bär på listan: den sparas hos var och en (kvd.serverrek)
// och skickas runt när någon kommer in, när någon sätter ett nytt rekord och en gång i minuten. Den snabbaste tiden vinner.
// Ett rekord: {n: namn, t: sekunder}. id = samma som i kvd.racetid (r1 … r10).
const KEY='kvd.serverrek',R={}
const giltig=(id,t)=>/^[a-z]{1,4}\d{0,3}$/.test(id)&&Number.isFinite(t)&&t>(golv[id]||10)&&t<3600
const namn=n=>String(n??'').replace(/[\u0000-\u001f<>&"|]/g,'').trim().slice(0,16)||'Spelare'
const vill={}
let golv={},A=null,sagt=0,antal=0,lyss=false
const spara=()=>{try{localStorage.setItem(KEY,JSON.stringify(R))}catch{}}
function ta(id,n,t){t=Math.round(t*100)/100;if(!giltig(id,t)||R[id]&&R[id].t<=t)return false;R[id]={n:namn(n),t};spara();return true}
const skicka=()=>{const l=Object.entries(R);if(!l.length||!globalThis.KVM?.x?.send)return
 for(let i=0;i<l.length;i+=12)KVM.x.send('*','rekord',l.slice(i,i+12).map(([id,q])=>id+'|'+q.t+'|'+q.n).join('\n'))}
export const REK=globalThis.KVREK={
 // golv: {id: snabbaste tiden som är möjlig}. namn: vad racet heter i notisen
 init(a){A=a;golv=a.golv||{};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');for(const id in s)ta(id,s[id]?.n,+s[id]?.t)}catch{}},
 get:id=>R[id]||null,
 // tyst = gamla tider som läggs in när spelet startar: ingen notis hos de andra
 satt(id,t,tyst){const n=globalThis.KVM?.x?.name;if(!n||n==='Jag'){vill[id]=Math.min(t,vill[id]||1e9);return !R[id]||t<R[id].t}
  if(!ta(id,n,t))return false
  if(!tyst)globalThis.KVM?.x?.send('*','rekordny',id+'|'+R[id].t+'|'+R[id].n);return true},
 tick(dt){
  const n=globalThis.KVM?.x?.name;if(n&&n!=='Jag')for(const id in vill){const t=vill[id];delete vill[id];this.satt(id,t,true)}   // mitt namn är inte klart direkt
  if(!lyss&&globalThis.KVM?.x?.on){lyss=true;KVM.x.on(d=>{
   if(d.k!=='rekord'&&d.k!=='rekordny')return
   for(const r of d.text.split('\n')){const [id,t,n]=r.split('|');if(ta(id,n,+t)&&d.k==='rekordny')A?.ny?.(id,R[id])}})}
  const m=globalThis.KVM?.players||1;if(m>antal&&m>1)sagt=Math.min(sagt,2+Math.random()*2);antal=m
  if((sagt-=dt)<0){sagt=60;if(m>1)skicka()}}}
