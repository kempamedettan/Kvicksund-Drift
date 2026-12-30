// Andersson 1.41: polisen. Peter von Carlsburg vid Pottskärsvägen ger en jobbet. Då får man uniform, polisbil (polisbil.js),
// ett polisbälte i hotbaren (taser, batong, handbojor, fartmätare, arresteringsverktyg, blåljus) och lön varje minut.
//
// Online: det polisen gör skickas i spelarens läge (po, se net och tvatta): tjänst, blåljus, verktyg, taserskott, vilken
// trafikbil som stoppas och vilka fotgängare som är gripna. Fotgängarna är samma på alla datorer, så alla flyttar sin egen
// kopia (w.fange). Är det en spelare som grips får den ett meddelande ('polis') och styr sin egen gubbe därefter.
import * as T from './three.js'
import {blink} from './polisbil.js'

export const POLISBIL=globalThis.KVPOLISBILID=4998
export const polisSpec=()=>['Volvo V70','Polisbil',11.4,225,1,.6,.95,1,1.1,1,1]
// Peter står bredvid vägen, bilen ställs i vägkanten. William 0.260: hen står även vid Pottskärs badplats: figuren är alltid på den plats man är närmast
const PETERPL=[{x:-552.4,z:362,bil:[-548,352]},{x:-571.5,z:-176.5,v:1.2,bil:[-563,-168]}],PETER=[-552.4,362,0]
let plats=PETERPL[0]
function flyttaPeter(){const b=PETERPL.reduce((m,q)=>avst(q.x,q.z)<avst(m.x,m.z)?q:m);if(b===plats||!peter)return;plats=b;PETER[0]=b.x;PETER[1]=b.z;PETER[2]=b.v;peter.g.position.set(b.x,b.y,b.z);peter.g.rotation.y=b.v}
const ANSTALT={name:'HLB-anstalten',x:1745,z:3856},GARD=[1855,3883],STRAFF=30
const NER=0,STILL=2,LEDS=3,BIL=4,UTE=5   // hur den gripna har det: ligger, står i bojor, leds, sitter i bilen, står utan bojor
const VERKTYG=[{i:'⚡',n:'Taser'},{i:'🏏',n:'Batong'},{i:'🔗',n:'Handbojor'},{i:'📟',n:'Fartmätare'},{i:'🫱',n:'Arrestera'},{i:'🚨',n:'Blåljus'}]
const PLATSER=3

let A=null,P=null,pa=false,egna=false,verktyg=0,blaljus=false,civil=null,uni=null,lonT=0,tjanat=0,skott=null,stopp=-1,redo=false,peter=null,senast=0
const spelare=new Map()   // spelare jag har gripit: id → {id,namn,st}
const fjarr=new Set(),pinnar=new Map()
const nu=()=>performance.now(),klocka=()=>globalThis.KVM?.now?.()??Date.now()
const andra=()=>globalThis.KVM?.spelare||[],folk=()=>globalThis.KVwalkers||[]
const avst=(x,z)=>Math.hypot(P.x-x,P.z-z)
const skicka=(id,text)=>globalThis.KVM?.x.send(id,'polis',text)
const iPolisbil=()=>P.loan?.id===POLISBIL&&!P.park
const fangar=()=>folk().filter(w=>w.fange&&!w.fange.fjarr)
const iBilen=()=>[...fangar().filter(w=>w.fange.st===BIL),...[...spelare.values()].filter(s=>s.st===BIL)]
function bilen(){   // var min polisbil står
 if(P.loan?.id===POLISBIL)return P.park||P
 return (globalThis.KVCARS||[]).find(e=>e.traffic===POLISBIL)||null
}
function vagplats(w){return w.line.at(globalThis.KVLAGE(w).d)}   // Oskar 0.204: arenden.js
// släpper en fotgängare: nära sin väg går eller springer hen tillbaka, annars försvinner hen och dyker upp på sin väg igen
function slapp(w,flyr){
 const F=w.fange;if(!F)return;w.fange=null;w.pu=null;w.downAt=0;w.hits=[];w.rwas=false
 const [x,z]=vagplats(w)
 if(Math.hypot(F.x-x,F.z-z)>55||F.st===UTE||F.st===BIL){w.goneUntil=nu()+(F.st===BIL?45000:4000);w.ox=w.oz=0;w.mode=null;return}
 w.ox=F.x-x;w.oz=F.z-z;w.angle=F.a;w.mode=flyr?'flee':'back';w.modeAt=nu()
}
function grip(w,st){
 const g=w.g.position,F=w.fange||(w.fange={x:g.x,z:g.z,a:w.angle||0,ph:0,steg:0,av:0});F.st=st;F.t0=nu();F.fjarr=false;w.mode=null;w.pu=null;w.downAt=0;w.fly=null;return F
}

// ---------------------------------------------------------------- vem man siktar på: fotgängare och spelare till fots
function sikta(rackvidd,cos,ok=()=>true){
 const a=P.a+(P.camA||0),c=Math.cos(a),s=Math.sin(a);let bast=null
 const prova=(o,x,z)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d>rackvidd||d>.4&&(dx*c+dz*s)/d<cos)return
  const v=d*(2-(d>.4?(dx*c+dz*s)/d:1));if(!bast||v<bast.v)bast={...o,x,z,d,v}}
 for(const w of folk()){if(!w.g.visible||w.goneUntil>nu()||w.fange?.fjarr||w.fange?.st===BIL)continue;const o={w,st:w.fange?.st};if(ok(o))prova(o,w.g.position.x,w.g.position.z)}
 for(const q of andra()){if(!q.foot)continue;const o={q,st:spelare.get(q.id)?.st??(q.po?.[6]?STILL:undefined)};if(o.st!==BIL&&ok(o))prova(o,q.x,q.z)}
 return bast
}
function pling(f0,f1,t,typ='square',v=.12){
 const S=A.ljud();if(!S?.ac||!S.out)return;const ac=S.ac,n=ac.currentTime,o=ac.createOscillator(),g=ac.createGain()
 o.type=typ;o.frequency.setValueAtTime(f0,n);o.frequency.linearRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(S.out);o.start(n);o.stop(n+t+.02)
}

// ---------------------------------------------------------------- verktygen
function taser(){
 if(skott&&nu()-skott.t0<2500){A.notify('Tasern laddar');return}
 vand();const m=sikta(9.5,.9,o=>!(o.st>=STILL&&o.st<=BIL)),a=P.a
 skott={t0:nu(),ts:Math.round(klocka()),x:m?m.x:P.x+Math.cos(a)*8,z:m?m.z:P.z+Math.sin(a)*8};pling(1500,300,.35)
 if(!m){A.notify('Miss');return}
 if(m.w)grip(m.w,NER);else skicka(m.q.id,'taser')
 A.notify('Träff · '+(m.q?m.q.name:'personen')+' ligger ner · sätt på handbojor (3)',3)
}
function batong(){
 if(nu()-(P.punchAt||0)<450)return
 vand();P.hand=-1;P.punch={side:-1,t0:nu(),done:true};P.punchAt=nu();P.emote=null
 const m=sikta(1.9,.4,o=>o.st===undefined||o.st===UTE);if(!m){pling(500,220,.08,'sine',.06);return}
 pling(170,50,.18,'triangle',.5)
 if(m.q){skicka(m.q.id,'batong');A.notify('Du slog '+m.q.name);return}
 const w=m.w;w.slag=(w.slag||[]).filter(t=>nu()-t<6000);w.slag.push(nu())
 if(w.slag.length>1||w.fange){w.slag=[];grip(w,NER);A.notify('Personen ligger ner · sätt på handbojor (3)',2.6)}
 else globalThis.KVpunchWalker?.(P.x,P.z,P.a,A.hojd(P.x,P.z)+(P.level||0),-1,false,1.9)   // Oskar 0.282: batongen når längre än näven
}
function handbojor(){
 vand();const m=sikta(2.6,.1);if(!m){A.notify('Ingen är tillräckligt nära');return}
 pling(2200,1500,.07,'square',.08)
 if(m.st>=STILL&&m.st<=LEDS){   // ta av dem
  if(m.w){slapp(m.w,false)}else{spelare.delete(m.q.id);skicka(m.q.id,'fri')}
  A.notify('Handbojorna är av');return}
 if(m.w)grip(m.w,STILL);else{spelare.set(m.q.id,{id:m.q.id,namn:m.q.name,st:STILL,t:nu()});skicka(m.q.id,'boj')}
 A.notify('Handbojorna sitter · tryck 5 för att leda '+(m.q?m.q.name:'personen'),3)
}
const satt=(m,st)=>{if(m.w)m.w.fange.st=st;else{spelare.get(m.q.id).st=st;skicka(m.q.id,st===LEDS?'led':'stå')}}
function arrestera(){
 vand();const m=sikta(3,-1,o=>o.st===LEDS)||sikta(3,.1,o=>o.st===STILL&&(o.w||spelare.has(o.q.id)))
 if(!m){A.notify('Sätt på handbojor (3) på någon först');return}
 const led=m.st===STILL;satt(m,led?LEDS:STILL);A.notify(led?'Du leder '+(m.q?m.q.name:'personen')+' · gå till polisbilen':'Personen står kvar här',2.8)
}
function vand(){if(P.camA){P.a+=P.camA;P.camA=0}}
function vaxlaBla(){
 if(!pa)return false
 if(P.loan?.id!==POLISBIL){A.notify('Sätt dig i polisbilen för att slå på blåljuset');return true}
 blaljus=!blaljus;if(!blaljus)stopp=-1;A.notify(blaljus?'Blåljus på · bilen framför stannar':'Blåljus av');return true
}
function siffra(i){   // hotbaren. Svarar true när polisbältet tog hand om trycket.
 if(!pa)return false
 if(i===6){egna=!egna;verktyg=0;A.rita();return true}
 if(egna)return false
 if(i===5)return vaxlaBla()
 if(!A.kan()){if(P.park)return true;A.notify('Kliv ur bilen först');return true}
 if(i===2)handbojor();else if(i===4)arrestera();else{verktyg=verktyg===i+1?0:i+1;if(verktyg)A.notify(VERKTYG[i].n+' framme'+(i<2?' · klicka för att '+(i?'slå':'skjuta'):''))}
 A.rita();return true
}
function klick(){   // vänsterklick till fots
 if(!pa||egna||!verktyg||!A.kan())return false
 if(verktyg===1)taser();else if(verktyg===2)batong();else return verktyg===4
 return true
}

// ---------------------------------------------------------------- jobbet
function kladUt(){civil=P.style||null;const s=(civil||globalThis.KVOUTFIT||[]);uni=['#16233f','#141c30','#15161a','#16233f','polis...polismossa',s[5]||'0.0',s[6]||'180.78.1.0.0'];P.style=uni}
function ny(){const v=A.vagkant(...plats.bil);A.stallUt(v.x,v.z,v.a)}
function borja(){
 pa=true;egna=false;verktyg=0;blaljus=false;lonT=0;tjanat=0;stopp=-1;kladUt();A.jobb.starta();ny();A.rita()
 A.notify('Du är Carlsburgs högra hand! Polisbilen står bredvid dig',4)
 globalThis.KVP?.note?.('CARLSBURG · nu','Välkommen! 1–6 är polisbältet, 7 visar dina egna saker och L är blåljuset. Lön: '+A.lon()+' kr i minuten.')
}
function kanSluta(){if(iPolisbil()){A.notify('Kliv ur polisbilen först');return false}return true}
function av(){   // anropas när jobbet avslutas (jobb.js)
 if(!pa)return
 pa=false;blaljus=false;verktyg=0;stopp=-1;egna=false
 for(const w of fangar())slapp(w,false)
 for(const s of spelare.values())skicka(s.id,'fri');spelare.clear()
 if(P.style===uni)P.style=civil;uni=null;A.taBort();A.rita()
}
function peterMeny(){
 if(!pa){A.val('Peter von Carlsburg',A.jobb.ledig()?'"God dag. Jag söker någon som håller ordning i Kvicksund. Vill du bli min högra hand? Du får uniform, bil och '+A.lon()+' kr i minuten."':'"Avsluta ditt andra jobb i appen Jobb först, så pratar vi sedan."',
  [...(A.jobb.ledig()?[{t:'Ja, jag blir din högra hand',h:A.lon()+' kr/min',go(){A.stang();borja()}}]:[]),{t:'Nej tack',h:'',go:A.stang}]);return}
 A.val('Peter von Carlsburg','"Hur går det där ute?"',[{t:'Jag behöver en ny polisbil',h:'gratis',go(){A.stang();A.taBort();ny();A.notify('En ny polisbil står i vägkanten',3)}},
  {t:'Jag slutar som din högra hand',h:'tjänat '+tjanat+' kr',go(){A.stang();if(kanSluta())A.jobb.sluta('Du slutade som Carlsburgs högra hand')}},{t:'Bara bra',h:'',go:A.stang}])
}
const stannad=()=>stopp>=0&&blaljus&&A.cars[stopp]&&A.cars[stopp].speed<.4?A.cars[stopp]:null
function label(){
 if(P.park&&!P.passenger&&!P.boj&&avst(PETER[0],PETER[1])<3.4)return 'Prata med Peter'
 if(!pa||P.passenger)return ''
 const b=bilen(),leds=fangar().some(w=>w.fange.st===LEDS)||[...spelare.values()].some(s=>s.st===LEDS)
 if(P.park&&leds&&b&&avst(b.x,b.z)<4.6)return 'Sätt i polisbilen'
 if(iBilen().length&&b&&Math.hypot(b.x-ANSTALT.x,b.z-ANSTALT.z)<28&&avst(ANSTALT.x,ANSTALT.z)<34&&(P.park||Math.hypot(P.vx,P.vz)<1.1))return 'Lämna i anstalten'
 const o=P.park&&stannad();if(o&&avst(o.x,o.z)<4.8&&!folk().some(w=>w.fange?.bil===stopp))return 'Be föraren kliva ur'
 return ''
}
function use(l){
 if(l==='Prata med Peter')peterMeny()
 else if(l==='Sätt i polisbilen'){
  let plats=PLATSER-iBilen().length,n=0
  for(const w of fangar())if(w.fange.st===LEDS&&plats>0){w.fange.st=BIL;plats--;n++}
  for(const s of spelare.values())if(s.st===LEDS&&plats>0){s.st=BIL;skicka(s.id,'bil');plats--;n++}
  A.notify(n?'Personen sitter i bilen · kör till HLB-anstalten':'Polisbilen är full',3)
 }else if(l==='Lämna i anstalten'){
  const n=iBilen().length;for(const w of fangar())if(w.fange.st===BIL)slapp(w,false)
  for(const s of [...spelare.values()])if(s.st===BIL){skicka(s.id,'hlb');spelare.delete(s.id)}
  A.notify((n>1?n+' personer är inlåsta':'Personen är inlåst')+' på HLB-anstalten',4)
 }else if(l==='Be föraren kliva ur'){
  // en fotgängare som ingen ser får spela föraren, så att hen finns med samma nummer hos alla spelare
  const alla=[P,...andra()],o=A.cars[stopp],w=folk().find(w=>!w.g.visible&&!w.fange&&!w.mode&&!(w.goneUntil>nu())&&(([x,z])=>alla.every(p=>Math.hypot(p.x-x,p.z-z)>190))(vagplats(w)))
  if(!w){A.notify('Föraren vägrar kliva ur');return true}
  const F=grip(w,UTE);F.x=o.x+Math.sin(o.a)*1.75;F.z=o.z-Math.cos(o.a)*1.75;F.a=Math.atan2(P.x-F.x,P.z-F.z);F.bil=stopp;A.notify('Föraren klev ur bilen',2.6)
 }else return false
 return true
}

// ---------------------------------------------------------------- att vara gripen (den andra spelarens sida)
function lyssna(){
 if(redo||!globalThis.KVM?.x?.on)return;redo=true
 globalThis.KVM.x.on(d=>{
  if(d.k!=='polis'||d.to!==globalThis.KVM.x.me)return
  const q=andra().find(q=>q.id===d.from);if(!q)return
  const t=d.text,min=P.boj?.who===d.from
  if(t==='fri'){if(min)frige('Du är fri');return}
  if(!q.po?.[0])return   // bara poliser i tjänst
  const fots=P.park&&!P.passenger&&!P.bus&&!P.jet&&!P.craft&&!P.golf&&!P.shop&&!P.salon&&!P.casino&&!P.junDown&&!A.home()
  if(t==='taser'||t==='batong'){
   if(!fots||P.boj||Math.hypot(q.x-P.x,q.z-P.z)>14)return
   if(t==='batong'){P.batong=(P.batong||[]).filter(v=>nu()-v<6000);P.batong.push(nu());P.hurt=nu();P.hurtSide=-1;if(P.batong.length<2){A.notify(q.name+' slog dig med batongen');return}P.batong=[]}
   P.knock=t==='taser'?7:5;P.emote={id:10,t0:nu()};P.punch=null;P.walkV=P.sideV=0;pling(1300,250,.4);A.notify(q.name+(t==='taser'?' sköt dig med tasern':' slog ner dig med batongen'),3)
  }else if(t==='boj'){if(!fots||P.boj||Math.hypot(q.x-P.x,q.z-P.z)>6)return
   P.boj={who:d.from,name:q.name,led:false,sedd:nu()};P.knock=0;P.emote=null;P.punch=null;globalThis.KVP?.close?.();A.tom();A.notify(q.name+' satte handbojor på dig',4)}
  else if(!min)return
  else if(t==='led'||t==='stå')P.boj.led=t==='led'
  else if(t==='bil'){P.boj.led=false;P.passenger={who:d.from,name:q.name};P.walkV=0;P.jumpY=0;A.notify('Du sitter i polisbilen',3)}
  else if(t==='hlb'){P.boj=null;P.passenger=null;P.cell=nu()+STRAFF*1000;A.flytta(...GARD);A.notify('Du sitter på HLB-anstalten i '+STRAFF+' sekunder',5)}
 })
}
function frige(text){const b=P.boj;P.boj=null;P.knock=0;if(P.passenger&&P.passenger.who===b?.who)A.kliv();A.notify(text,3)}
function bojTick(dt){   // i stället för walkTick när man har handbojor
 const q=andra().find(q=>q.id===P.boj.who);P.vx=P.vz=0;P.walkV=P.sideV=0;P.jumpY=P.roofY||0
 if(P.boj.led&&q&&q.foot){
  const dx=q.x-Math.cos(q.a)*1.15-P.x,dz=q.z-Math.sin(q.a)*1.15-P.z,d=Math.hypot(dx,dz)
  if(d>.25){const v=Math.min(6.5,d*3.2),s=d>14?d:v*dt,x=P.x+dx/d*s,z=P.z+dz/d*s;P.vx=dx/d*v;P.vz=dz/d*v;P.step+=s*(4.03-1.84*Math.max(0,Math.min(1,(v-2)/3.3)));P.walkV=v
   const k=Math.atan2(dz,dx)-P.a;P.a+=Math.atan2(Math.sin(k),Math.cos(k))*(1-Math.exp(-dt*8));A.flytta(x,z,true)}
 }
}

// ---------------------------------------------------------------- fartmätaren: bilen framför, både trafik och spelare
let panel=null,matT=0,sist=null
function stil(){
 const st=document.createElement('style');st.textContent='#fartmatare{position:absolute;right:3vw;top:calc(4vh + 320px);min-width:190px;background:#0a1410e6;border:2px solid #2f3a35;border-radius:8px;padding:7px 14px;text-align:center;color:#cfe;font:13px UI}#fartmatare[hidden]{display:none}#fartmatare b{display:block;font:38px/1 Race;color:#7dff8a}#fartmatare.fort{border-color:#ff4a3a}#fartmatare.fort b{color:#ff5a48}#hotbar button.vald{border-color:#d6ff36;background:#33521fcc}#hotbar button.bla{border-color:#6aa2ff;background:#1b3f9ecc}';document.head.append(st)
}
function mat(){
 const a=P.a+(P.park?P.camA||0:0),c=Math.cos(a),s=Math.sin(a);let b=null
 const prova=(x,z,v,namn)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<3||d>95||(dx*c+dz*s)/d<(P.park?.93:.9))return;if(!b||d<b.d)b={x,z,v:v*3.6,d,namn}}
 if(A.trafik())for(const o of A.cars)prova(o.x,o.z,o.speed||0,o.kind==='truck'?'Lastbil':o.kind==='bus'?'Buss':'Bil')
 for(const r of globalThis.KVM?.rides||[])if(r.who&&!r.empty)prova(r.x,r.z,Math.hypot(r.vx,r.vz),r.name||'Spelare')
 if(b){const r=A.nearest(b.x,b.z);b.gr=r&&r.dist<14?r.s.limit||0:0;b.t=nu();if(b.v>2||!sist||nu()-sist.t>4000)sist=b}
 return sist&&nu()-sist.t<4000?sist:null
}
function ritaPanel(){
 const syns=pa&&!A.dold()&&(iPolisbil()||P.park&&verktyg===4&&!egna)
 if(!panel){if(!syns)return;panel=document.createElement('div');panel.id='fartmatare';document.getElementById('hud').append(panel)}
 panel.hidden=!syns;if(!syns||nu()<matT)return;matT=nu()+200
 const m=mat(),fort=m&&m.gr&&m.v>m.gr+3;panel.className=fort?'fort':''
 panel.innerHTML='FARTMÄTARE<b>'+(m?Math.round(m.v)+' km/h':'– –')+'</b>'
 const rad=document.createElement('span');rad.textContent=m?m.namn+(m.gr?' · gräns '+m.gr+(fort?' · '+Math.round(m.v-m.gr)+' för fort':''):''):'Rikta mot en bil';panel.append(rad)
}

// ---------------------------------------------------------------- varje bildruta
function tick(){
 if(!A)return
 const t=nu(),gatt=Math.min(5,(t-(senast||t))/1000),dt=Math.min(.25,gatt);senast=t   // gatt: riktig tid, även när fliken ligger i bakgrunden
 for(const l of pinnar.values())if(l.visible&&t-l.t>900)l.visible=false
 lyssna();fjarrTick(dt);if(!peter&&globalThis.KVrider){byggPeter();stil()}
 if(peter){flyttaPeter();peter.g.visible=avst(PETER[0],PETER[1])<220;if(peter.g.visible){const v=avst(PETER[0],PETER[1])<14?Math.atan2(P.x-PETER[0],P.z-PETER[1]):PETER[2];peter.g.rotation.y+=Math.atan2(Math.sin(v-peter.g.rotation.y),Math.cos(v-peter.g.rotation.y))*Math.min(1,dt*5)}}
 // jag är gripen
 if(P.boj&&P.boj.who!=='mil'){const q=andra().find(q=>q.id===P.boj.who);if(q?.po?.[0]&&(P.passenger||Math.hypot(q.x-P.x,q.z-P.z)<150))P.boj.sedd=t;if(t-P.boj.sedd>4000)frige('Polisen är borta · du är fri')}
 if(P.cell&&t>P.cell){P.cell=0;A.flytta(ANSTALT.x,ANSTALT.z);A.notify('Du är fri igen',4)}
 trafikTick(t);ritaPanel()
 if(!pa)return
 if(P.style!==uni)kladUt()   // bytte kläder eller frisyr: samma uniform, ny frisyr
 if(!A.home()){lonT+=gatt;if(lonT>=60){lonT-=60;tjanat+=A.lon();A.jobb.lon(A.lon());A.notify('Lön från Carlsburg +'+A.lon()+' kr')}}
 if(P.loan?.id!==POLISBIL){blaljus=false;stopp=-1}
 if(verktyg&&!P.park){verktyg=0;A.rita()}
 // de gripna fotgängarna
 let n=0
 for(const w of fangar()){const F=w.fange,b=bilen()
  if(F.st===NER&&t-F.t0>9000){slapp(w,true);continue}
  if(F.st===UTE){F.a=Math.atan2(P.x-F.x,P.z-F.z);if(!blaljus||t-F.t0>120000||avst(F.x,F.z)>90){slapp(w,false);continue}}
  if(F.st===STILL&&avst(F.x,F.z)>220){slapp(w,false);continue}
  F.steg=0
  if(F.st===LEDS){
   if(!P.park||avst(F.x,F.z)>30){F.st=STILL;continue}
   const s=(n++%3-1)*.7*(n>1?1:0),dx=P.x-Math.cos(P.a)*1.15-Math.sin(P.a)*s-F.x,dz=P.z-Math.sin(P.a)*1.15+Math.cos(P.a)*s-F.z,d=Math.hypot(dx,dz)
   if(d>.2){const v=Math.min(6.5,d*3.2);F.x+=dx/d*v*dt;F.z+=dz/d*v*dt;F.a=Math.atan2(dx,dz);F.steg=Math.min(1,v/1.4)}
  }else if(F.st===BIL&&b){F.x=b.x;F.z=b.z}}
 for(const s of [...spelare.values()]){const q=andra().find(q=>q.id===s.id);if(!q||t-s.t>4000&&!q.po?.[6]){spelare.delete(s.id);continue}if(s.st===LEDS&&!P.park){s.st=STILL;skicka(s.id,'stå')}}
 A.jobb.mal(iBilen().length?ANSTALT:null)
}
function trafikTick(t){
 // blåljuset stannar trafikbilen framför en
 if(blaljus&&iPolisbil()){
  const c=Math.cos(P.a),s=Math.sin(P.a),gammal=A.cars[stopp]
  if(gammal&&(avst(gammal.x,gammal.z)>70||(gammal.x-P.x)*c+(gammal.z-P.z)*s<-12))stopp=-1
  if(stopp<0){let b=46;A.cars.forEach((o,i)=>{if(o.busy||o.lot)return;const dx=o.x-P.x,dz=o.z-P.z,f=dx*c+dz*s;if(f>4&&f<b&&Math.abs(dz*c-dx*s)<5&&Math.cos(o.a-P.a)>.7){b=f;stopp=i}})}
 }
 if(globalThis.KVM?.isGuest)return   // värden kör trafiken
 const halt=(i,o=A.cars[i])=>{if(o)o.polis=t+1500};halt(stopp);let tjanst=pa
 for(const q of andra())if(q.po?.[0]){tjanst=true;halt(q.po[7])}
 // när någon är polis kör var sjätte bil för fort, annars finns det inget att mäta
 if(tjanst!==trafikTick.pa){trafikTick.pa=tjanst;A.cars.forEach((o,i)=>{o.r0??=o.ratio;o.ratio=tjanst&&i%6===2&&(!o.kind||o.kind==='car')?o.r0*1.6:o.r0})}
}
// andra polisers gripna fotgängare: flytta min kopia mjukt till samma plats
function fjarrTick(dt){
 const W=folk(),sedda=new Set()
 for(const q of andra())for(const [id,x,z,a,st,ts,steg] of q.po?.[8]||[]){
  const w=W[id];if(!w||w.fange&&!w.fange.fjarr)continue;sedda.add(id)
  let F=w.fange;if(!F){F=grip(w,st);F.x=x;F.z=z;F.fjarr=true}
  const k=1-Math.exp(-dt*10),l=Math.hypot(x-F.x,z-F.z)>8;F.x+=(x-F.x)*(l?1:k);F.z+=(z-F.z)*(l?1:k);F.a+=Math.atan2(Math.sin(a-F.a),Math.cos(a-F.a))*k
  F.st=st;F.steg=steg;F.t0=nu()-(klocka()-ts)}
 for(const id of fjarr)if(!sedda.has(id)&&W[id]?.fange?.fjarr)slapp(W[id],false)
 fjarr.clear();for(const id of sedda)fjarr.add(id)
}

// ---------------------------------------------------------------- figurerna
const arm=b=>b.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a)   // life.js och world.js har olika ordning: [arm,underarm,sida]
function bakat(b){for(const [o,u,k] of arm(b)){o.rotation.set(.62,0,-k*.3);u.rotation.set(-.35,0,-k*.75)}}   // händerna på ryggen
let delar=null
function sak(n){
 delar||={b:new T.BoxGeometry(1,1,1),svart:new T.MeshLambertMaterial({color:0x17191d}),gul:new T.MeshLambertMaterial({color:0xf2d21b}),krom:new T.MeshLambertMaterial({color:0xc6ccd2}),skarm:new T.MeshBasicMaterial({color:0x6dff7c})}
 const g=new T.Group(),D=delar,l=(x,y,z,w,h,d,m)=>{const p=new T.Mesh(D.b,m);p.position.set(x,y,z);p.scale.set(w,h,d);g.add(p)}   // handen är i origo, armen pekar mot −y
 if(n===1){l(0,-.1,.02,.045,.2,.05,D.gul);l(0,-.21,.02,.05,.03,.055,D.svart);l(0,-.02,-.05,.04,.05,.12,D.svart)}
 if(n===2)l(0,-.27,.01,.035,.56,.035,D.svart)
 if(n===4){l(0,-.1,.02,.09,.18,.1,D.svart);l(0,0,.03,.07,.02,.075,D.skarm);l(0,-.02,-.06,.04,.05,.12,D.svart)}
 return g
}
function hall(b,n){   // verktyget i höger hand
 const [o,u]=arm(b).find(a=>a[2]<0);b.polis||={}
 for(const k in b.polis)b.polis[k].visible=+k===n
 if(!n)return
 if(!b.polis[n]){const s=b.polis[n]=sak(n);s.position.set(0,-.29,.01);u.add(s)}
 if(n===2){if(o.rotation.x>-.6&&!P.punch)o.rotation.x=-.25}else{o.rotation.set(-1.5,0,.05);u.rotation.set(-.06,0,0)}
}
function egen(b){if(P.boj&&!P.passenger&&!(P.knock>0))bakat(b);if(pa||b.polis)hall(b,pa&&!P.punch&&P.park&&!P.passenger&&!P.emote?verktyg:0)
 trad('jag',skott&&nu()-skott.t0<650?skott:null,b)}
function annan(id,b,s){const p=s.po;if(p?.[6]&&s.f&&s.em?.[0]!==10&&s.em?.[0]!==18)bakat(b);if(p?.[0]||b.polis)hall(b,p?.[0]&&s.f&&!s.pu&&!s.em?p[2]:0)
 const d=p?.[3]?klocka()-p[3]:1e9;trad(id,d>=-200&&d<700?{x:p[4],z:p[5]}:null,b)}
function trad(id,till,b){   // taserns trådar
 let l=pinnar.get(id);if(!till){if(l)l.visible=false;return}
 if(!l){l=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xbfe6ff}));l.frustumCulled=false;pinnar.set(id,l);b.g.parent.add(l)}
 const p=b.g.position,a=b.g.rotation.y,x=p.x+Math.sin(a)*.6-Math.cos(a)*.22,z=p.z+Math.cos(a)*.6+Math.sin(a)*.22,y=p.y+1.36,Y=A.hojd(till.x,till.z)+1.05,v=[]
 for(const k of [-.03,.03])for(let i=0;i<8;i++)for(const u of [i/8,(i+1)/8]){const r=u>0&&u<1?(Math.random()-.5)*.09:0;v.push(x+(till.x-x)*u+k+r,y+(Y-y)*u+r,z+(till.z-z)*u+k)}
 l.geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));l.visible=true;l.t=nu()
}
// en gripen fotgängare ritas härifrån i stället för av stroll i life.js
function vandrare(w,hjalp,H,dt){
 const F=w.fange,t=nu(),g=w.g;g.visible=F.st!==BIL&&avst(F.x,F.z)<155;w.angle=F.a;w.wave=0;if(!g.visible)return
 F.ph=(F.ph||0)+dt*F.steg*6.5
 hjalp.pose(w,F.x,F.z,H(F.x,F.z),F.a,F.ph,F.steg,0,0)
 if(F.st===NER)g.position.y+=hjalp.emote(w,10,(t-F.t0)/1000);else if(F.st!==UTE)bakat(w)
}
function byggPeter(){
 peter=globalThis.KVnpc();const v=A.vagkant(PETER[0],PETER[1]),q=A.fri(v.x,v.z,v.a);PETER[0]=q[0];PETER[1]=q[1];PETER[2]=Math.atan2(v.x-q[0],v.z-q[1])
 Object.assign(PETERPL[0],{x:q[0],z:q[1],v:PETER[2]});for(const o of PETERPL)o.y=A.hojd(o.x,o.z)
 peter.dress(['#16233f','#141c30','#15161a','#16233f','polis...polismossa','1.4','188.92.2.0.2']);peter.g.position.set(q[0],A.hojd(...q),q[1]);peter.g.rotation.y=PETER[2]
 const c=document.createElement('canvas');c.width=512;c.height=80;const x=c.getContext('2d');x.fillStyle='#0a1a30d9';x.beginPath();x.roundRect(4,8,504,64,18);x.fill();x.fillStyle='#fff';x.font='bold 38px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('Peter von Carlsburg',256,42,480)
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(2.2,.34,1);s.position.y=2.15;s.raycast=()=>{};peter.g.add(s)
}

// ---------------------------------------------------------------- nätet
// [tjänst, blåljus, verktyg, skottets tid, x, z, handbojor på mig, trafikbilen som stoppas, gripna: [nr,x,z,vinkel,läge,tid,steg]]
const r2=v=>Math.round(v*100)/100
function net(){
 if(!pa&&!P?.boj)return 0
 const nyss=skott&&nu()-skott.t0<1500
 return [pa?1:0,blaljus?1:0,egna?0:verktyg,nyss?skott.ts:0,nyss?r2(skott.x):0,nyss?r2(skott.z):0,P.boj?1:0,stopp,
  pa?fangar().slice(0,6).map(w=>{const F=w.fange;return [folk().indexOf(w),r2(F.x),r2(F.z),r2(F.a),F.st,Math.round(klocka()-(nu()-F.t0)),r2(F.steg)]}):[]]
}
function tvatta(p){
 if(!Array.isArray(p)||p.length!==9)return 0
 const n=(v,lo,hi)=>Number.isFinite(+v)?Math.max(lo,Math.min(hi,+v)):0
 return [p[0]?1:0,p[1]?1:0,n(p[2],0,6)|0,n(p[3],0,1e14),n(p[4],-2e4,2e4),n(p[5],-2e4,2e4),p[6]?1:0,Math.round(n(p[7],-1,999)),
  (Array.isArray(p[8])?p[8]:[]).slice(0,6).filter(f=>Array.isArray(f)&&f.length===7&&f.every(v=>Number.isFinite(+v))).map(f=>[n(f[0],0,999)|0,n(f[1],-2e4,2e4),n(f[2],-2e4,2e4),n(f[3],-1e3,1e3),n(f[4],0,5)|0,n(f[5],0,1e14),n(f[6],0,1)])]
}

export const POLIS={
 init(a){A=a;P=a.P},label,use,siffra,klick,tick,av,kanSluta,vaxlaBla,bojTick,net,tvatta,egen,annan,vandrare,peter:PETER,
 blinka:(m,on)=>blink(m,on,klocka()),
 get pa(){return pa},get bla(){return blaljus},get tjanat(){return tjanat},get balte(){return pa&&!egna?VERKTYG.map((v,i)=>({...v,vald:verktyg===i+1,bla:i===5&&blaljus})):null},
 get fangar(){return iBilen().length}}
globalThis.KVPOLIS=POLIS
