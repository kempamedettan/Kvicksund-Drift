// Oskar: gör din gubbe. Visas från startsidan första gången man loggar in med ett Google-konto (konto.js), med mannekängen vald från början.
// Allt är gratis här. Senare ändrar man på Azitas (kropp och hår) och Navet (kläder). kvd.figur säger att det är gjort och följer med kontot.
// Gubben står i provrummet som ligger för sig själv (room i life.js). P.skapar = 'hela' eller 'huvud' styr kameran i world.js.
import {STANDARD,KON,FIGUR,SMINK,RINGAR,AXLAR,SKAGG,HUD} from './karaktar.js'
const CSS=`#nygubbe{position:fixed;inset:0;z-index:40;display:flex;align-items:center;padding:3vw;cursor:grab;font:17px/1.4 UI,Arial}#nygubbe[hidden]{display:none}#nygubbe:active{cursor:grabbing}
#nygubbe>div{cursor:default;display:flex;flex-direction:column;width:min(430px,46vw);height:min(720px,94vh);background:#0c1a26f2;border:1px solid #ffffff24;border-top:5px solid #d6ff36;border-radius:12px;padding:18px 22px}
#nygubbe h2{margin:0;font:italic 40px/1 Race;color:#d6ff36}#nygubbe p{margin:6px 0 12px;color:#d5dee6}#nygubbe h3{margin:16px 0 7px;font:600 17px UI,Arial;color:#fff}
#nygubbe button{min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #ffffff2b;background:#1b3042;color:#fff;font:600 16px UI,Arial;text-transform:none;letter-spacing:0;transform:none;cursor:pointer}#nygubbe button:hover{background:#28465f}#nygubbe button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#nygubbe button[aria-pressed=true],#nygubbe button.klar{background:#d6ff36;border-color:#d6ff36;color:#101927}
#nygubbe .val{display:flex;flex-wrap:wrap;gap:7px}#nygubbe .lika>*{flex:1}#nygubbe .ng-flik{display:flex;border-bottom:1px solid #ffffff2b;margin-top:10px}
#nygubbe .ng-flik button{flex:1;border:0;border-bottom:3px solid transparent;border-radius:0;background:none}#nygubbe .ng-flik button[aria-selected=true]{border-color:#d6ff36;background:#ffffff0d}
#nygubbe .ng-sida{flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#ffffff55 transparent;padding:0 6px 10px 3px;touch-action:pan-y}#nygubbe .ng-sida *{touch-action:pan-y}#nygubbe input{touch-action:none!important}
#nygubbe button.farg{width:44px;padding:0;border-radius:50%;border:2px solid #fff6}#nygubbe button.farg[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 3px #d6ff36}
#nygubbe label{display:block;margin-top:14px}#nygubbe label span{display:flex;justify-content:space-between}#nygubbe input{width:100%;height:30px;margin:2px 0 0;accent-color:#d6ff36;cursor:pointer}
#nygubbe .ng-ner{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:12px;border-top:1px solid #ffffff2b}#nygubbe .klar{grid-column:1/-1;font-size:19px}#nygubbe .hoppa{grid-column:1/-1;background:none;border-color:transparent;text-decoration:underline}
body:has(#nygubbe:not([hidden])) :is(#home,#tools,#patch){display:none!important}
@media(max-aspect-ratio:4/5){#nygubbe{align-items:flex-end;padding:8px}#nygubbe>div{width:100%;height:56vh;padding:12px 14px}#nygubbe h2{font-size:30px}#nygubbe p{display:none}#nygubbe .ng-ner{grid-template-columns:1fr 1fr 1fr;padding-top:8px}#nygubbe .klar{grid-column:auto;order:3}#nygubbe .hoppa{order:4;min-height:36px;padding:2px}#nygubbe h2+p+.val{margin-top:8px}}
@media(max-height:520px){#nygubbe>div{height:96vh;padding:8px 14px}#nygubbe p,#nygubbe h2{display:none}#nygubbe .ng-flik{margin-top:4px}#nygubbe .ng-ner{grid-template-columns:repeat(4,auto);padding-top:6px}#nygubbe :is(.klar,.hoppa){grid-column:auto}}`
const PLAGG=['Tröja','Byxor','Skor','Keps'],FLIKAR=[['kropp','Kropp'],['har','Hår'],['klader','Kläder']]
// spel = {tyger,frisyrer,harfarger,forst(kön),las(),prova(v),spara()} från game.js. v = {kropp,hair,look}
export function nygubbe(P,spel){
 let rot=null,v=null,forr=null,flik='kropp',klart=null,alla=false,drag=null,kon={}
 const k=()=>v.kropp.split('.'),slump=n=>Math.floor(Math.random()*n)
 const knapp=(d,val,namn,pa,farg)=>'<button data-'+d+'="'+val+'" aria-pressed="'+pa+'"'+(farg?' class="farg" title="'+namn+'" aria-label="'+namn+'" style="background:'+farg+'"></button>':'>'+namn+'</button>')
 const rad=(rubrik,inne)=>'<h3>'+rubrik+'</h3><div class="val">'+inne+'</div>',kval=(i,l)=>l.map((n,j)=>Array.isArray(n)?knapp('k'+i,j,n[0],+k()[i]===j,n[1]):knapp('k'+i,j,n,+k()[i]===j)).join('')
 const sidor={
  kropp(){const q=k(),kv=+q[5];return '<label><span>Längd<b data-ut="0">'+q[0]+' cm</b></span><input type="range" data-i="0" min="150" max="210" value="'+q[0]+'"></label><label><span>Vikt<b data-ut="1">'+q[1]+' kg</b></span><input type="range" data-i="1" min="45" max="160" value="'+q[1]+'"></label>'+
   rad('Hudfärg',kval(3,HUD))+rad('Figur',kval(6,FIGUR[kv]))+rad('Axlar',kval(2,AXLAR))},
  har(){const kv=+k()[5],[s,c]=v.hair.split('.').map(Number),f=spel.forst(kv),l=alla?spel.frisyrer.map((n,i)=>i):f.includes(s)?f:[...f,s]
   return rad('Frisyr',l.map(i=>knapp('s',i,spel.frisyrer[i],i===s)).join('')+'<button data-alla="1">'+(alla?'Visa färre':'Visa alla '+spel.frisyrer.length)+'</button>')+rad('Hårfärg',spel.harfarger.map(([n,h],i)=>knapp('c',i,n,i===c,h)).join(''))+
    (kv?rad('Smink',kval(7,SMINK)):rad('Skägg',kval(4,SKAGG)))+rad('Örhängen',kval(8,RINGAR))},
  klader:()=>PLAGG.map((n,p)=>rad(n,spel.tyger.map(([t,h],i)=>knapp('p'+p,i,t,v.look[p]===i,h)).join('')+(p===3?knapp('p3',8,'Ingen keps',v.look[3]===8):''))).join('')}
 const satt=(i,x)=>{const q=k();q[i]=x;v.kropp=q.join('.')}
 function rita(topp){const s=rot.querySelector('.ng-sida'),y=topp?0:s.scrollTop,f=document.activeElement,fd=s.contains(f)&&f.tagName==='BUTTON'?Object.entries(f.dataset)[0]:null
  s.innerHTML=sidor[flik]();s.scrollTop=y;if(fd)s.querySelector('[data-'+fd[0]+'="'+fd[1]+'"]')?.focus({preventScroll:true})
  rot.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-selected',b.dataset.f===flik));rot.querySelectorAll('[data-kon]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kon===k()[5]));P.skapar=flik==='har'?'huvud':'hela'}
 const prova=()=>spel.prova(v)
 function bytKon(n){const q=k();if(q[5]===n)return;kon[q[5]]={kropp:v.kropp,hair:v.hair};const ny=(kon[n]?.kropp||STANDARD[n]).split('.');ny[3]=q[3];ny[9]='1';v.kropp=ny.join('.');v.hair=kon[n]?.hair||spel.forst(+n)[0]+'.'+v.hair.split('.')[1]}
 function slumpa(){const kv=+k()[5],q=STANDARD[kv].split('.'),f=spel.forst(kv);q[0]=(kv?155:165)+slump(31);q[1]=(kv?50:62)+slump(41);q[2]=slump(3);q[3]=slump(HUD.length-1);q[4]=kv?0:slump(SKAGG.length);q[6]=slump(FIGUR[kv].length);q[7]=kv?slump(SMINK.length):0;q[8]=Math.random()<.6?0:slump(RINGAR.length);q[9]=1
  v={kropp:q.join('.'),hair:f[slump(f.length)]+'.'+slump(5),look:[slump(8),slump(8),slump(8),Math.random()<.7?8:slump(8)]}}
 function bygg(){const st=document.createElement('style');st.textContent=CSS;document.head.append(st);rot=document.createElement('section');rot.id='nygubbe';rot.hidden=true;rot.setAttribute('role','dialog');rot.setAttribute('aria-modal','true');rot.setAttribute('aria-label','Gör din gubbe')
  rot.innerHTML='<div><h2>GÖR DIN GUBBE</h2><p>Allt är gratis nu. Senare ändrar du kropp och hår på Azitas och kläder på Navet. Dra i gubben för att vrida.</p><div class="val lika">'+KON.map((n,i)=>'<button data-kon="'+i+'">'+n+'</button>').join('')+'</div><div class="ng-flik" role="tablist">'+FLIKAR.map(([i,n])=>'<button role="tab" data-f="'+i+'">'+n+'</button>').join('')+'</div><div class="ng-sida"></div><div class="ng-ner"><button data-gor="slumpa">Slumpa</button><button data-gor="vrid">↻ Vrid</button><button class="klar" data-gor="klar">Klar</button><button class="hoppa" data-gor="hoppa">Hoppa över</button></div></div>';document.body.append(rot)
  rot.onclick=e=>{const b=e.target.closest('button');if(!b)return;const [d,x]=Object.entries(b.dataset)[0]
   if(d==='f'){flik=x;return rita(true)}
   if(d==='gor'){if(x==='vrid')P.turntable+=Math.PI/2;else if(x==='slumpa'){slumpa();prova();rita()}else stang(x==='klar');return}
   if(d==='alla')alla=!alla;else if(d==='kon')bytKon(x);else if(d==='s')v.hair=x+'.'+v.hair.split('.')[1];else if(d==='c')v.hair=v.hair.split('.')[0]+'.'+x;else if(d[0]==='k')satt(+d[1],x);else v.look[+d[1]]=+x
   prova();rita()}
  rot.oninput=e=>{const i=e.target.dataset.i;satt(+i,e.target.value);rot.querySelector('[data-ut="'+i+'"]').textContent=e.target.value+(i==='0'?' cm':' kg');prova()}
  rot.onpointerdown=e=>{if(e.target===rot){drag=e.clientX;rot.setPointerCapture(e.pointerId)}};rot.onpointermove=e=>{if(drag!==null){P.turntable+=(e.clientX-drag)*.01;drag=e.clientX}};rot.onpointerup=rot.onpointercancel=()=>{drag=null}
  for(const n of ['keydown','keyup'])addEventListener(n,e=>{if(!rot.hidden&&!document.querySelector('#konto:not([hidden])'))e.stopImmediatePropagation()},true)}   // tangenterna ska inte styra spelet
 function stang(spara){if(!spara)v=forr;P.shop=false;P.skapar=null;prova();if(spara)spel.spara();try{localStorage.setItem('kvd.figur','1')}catch{}rot.hidden=true;P.warp=true;const f=klart;klart=null;f?.()}
 return {get oppen(){return !!rot&&!rot.hidden},
  oppna(f){if(!rot)bygg();if(!rot.hidden)return;const nu=spel.las();forr=nu;v={kropp:nu.kropp,hair:nu.hair,look:[...nu.look]};const q=k();while(q.length<10)q.push('0');q[9]='1';v.kropp=q.join('.')
   klart=f;kon={};alla=false;flik='kropp';P.shop=true;P.turntable=-.16;rot.hidden=false;prova();rita(true);rot.querySelector('.klar').focus({preventScroll:true})}}
}
