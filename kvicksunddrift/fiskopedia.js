// William 0.180: Fiskopedia, appen i mobilen med alla fiskar, och texten om vad varje fiskelevel låser upp.
// ritaPedia(list,q) körs när appen öppnas. q kommer från fiske.js: F (läget), ARTER, LEG, KVAL, NIVA, BEHOV, VAR.
import {fiskbild,fiskskugga} from './fiskbild.js'
const STAR='<svg viewBox="0 0 24 24"><path d="M12 1.500l3.200 6.900 7.500.9-5.500 5.200 1.400 7.500L12 18.300 5.400 22l1.400-7.500L1.300 9.300l7.500-.9z"/></svg>'
const kgText=k=>k.toFixed(k<1?2:1).replace('.',',')+' kg'
const bilder={},bild=a=>bilder[a]??=fiskbild(a),skuggor={},skugga=a=>skuggor[a]??='<img class="fsk" alt="" src="'+fiskskugga(a)+'">'
export const nivaText=q=>q.NIVA.map((t,i)=>'<div class="fpn'+(q.F.lv>i?' ok':'')+'"><b>'+(i+1)+'</b><span>'+t+(i?'<small>'+q.BEHOV[i]+' fiskar efter level '+i+'</small>':'')+'</span><i>'+(q.F.lv>i?'✓':'🔒')+'</i></div>').join('')
// hur många rutor som är klara: fyra stjärnor per vanlig fisk och en per legendarisk
export function stallning({F,ARTER,LEG}){
 let har=0,arter=0;const alla=Object.keys(ARTER),leg=Object.keys(LEG)
 for(const a of alla){const v=F.ant[a];if(v?.some(n=>n>0))arter++;har+=v?v.filter(n=>n>0).length:0}
 for(const a of leg)if(F.ant[a]?.some(n=>n>0)){arter++;har++}
 return {har,max:alla.length*4+leg.length,arter,antal:alla.length+leg.length,klar:har===alla.length*4+leg.length}}
let hjalp=false,vald=''
export function ritaPedia(list,q){
 if(!list)return
 const {F,ARTER,LEG,KVAL,BEHOV,VAR}=q,s=stallning(q)
 const stj=(a,leg)=>{const v=F.ant[a]||[];return leg?'<i class="fps s0 leg'+(v.some(n=>n>0)?' on':'')+'">'+STAR+'</i>':KVAL.map((k,i)=>'<i class="fps s'+i+(v[i]>0?' on':'')+'" style="--c:'+k.c+'">'+STAR+'</i>').join('')}
 const kort=(a,o,leg)=>{const v=F.ant[a]||[],n=v.reduce((m,k)=>m+(k||0),0),full=leg?n>0:v.length===4&&v.every(k=>k>0)
  return '<div class="fpk'+(n?' har':'')+(full?' full':'')+(leg?' lg':'')+(vald===a?' vald':'')+'" data-a="'+a+'"><div class="fpb">'+(n?bild(a):skugga(a))+stj(a,leg)+'</div><b>'+(n?o.n:'???')+'</b><span>'+(n?'Rekord '+kgText(F.rek[a]||0)+'<br>'+n+(n===1?' fångad':' fångade'):leg?'Legendarisk':VAR[o.var[0]].kort)+'</span></div>'}
 const del=(t,l,leg)=>l.length?'<h5>'+t+'</h5><div class="fpg">'+l.map(([a,o])=>kort(a,o,leg)).join('')+'</div>':''
 list.innerHTML='<div class="fptop"><div class="fpr"><div><b>'+F.tot+'</b>fångade fiskar</div><div><b>'+s.arter+'/'+s.antal+'</b>arter</div><div><b>'+s.har+'/'+s.max+'</b>stjärnor</div></div>'+
  '<div class="fplv"><b>Fiskelevel '+F.lv+' av 5</b><div><i style="width:'+(F.lv<5?F.n/BEHOV[F.lv]*100:100)+'%"></i></div><small>'+(F.lv<5?F.n+' av '+BEHOV[F.lv]+' fiskar till level '+(F.lv+1):'Du är uppe i max')+'</small></div>'+
  '<button data-h>'+(hjalp?'Stäng':'Hur fungerar fiskelevel?')+'</button>'+(hjalp?'<div class="fph">Varje fisk du drar upp räknas. Det här låser du upp hos Lindström:'+nivaText(q)+'</div>':'')+'</div>'+
  Object.keys(VAR).map(z=>del(VAR[z].n,Object.entries(ARTER).filter(([,o])=>o.var[0]===z))).join('')+del('Legendariska fiskar',Object.entries(LEG),true)+'<div class="fpinfo" hidden></div>'
 const info=list.querySelector('.fpinfo')
 const visa=a=>{const o=ARTER[a]||LEG[a];if(!o){info.hidden=true;return}
  const leg=!!LEG[a],n=(F.ant[a]||[]).reduce((m,k)=>m+(k||0),0);info.hidden=false
  info.innerHTML='<b>'+(n?o.n:'???')+'</b>'+(leg?F.lv<3?'Något att leta efter när du är uppe i fiskelevel 3.':o.led:(n?o.om+' ':'')+'<em>'+varText(o,VAR)+'</em>')+(n&&!leg?'<small>'+KVAL.map((k,i)=>'<u style="color:'+k.c+'">★</u> '+(F.ant[a][i]||0)).join(' &nbsp; ')+'</small>':'')}
 list.onpointerover=e=>visa(e.target.closest('.fpk')?.dataset.a||vald);list.onpointerleave=()=>visa(vald)
 list.onclick=e=>{if(e.target.closest('[data-h]')){hjalp=!hjalp;return ritaPedia(list,q)}
  const k=e.target.closest('.fpk');vald=k&&k.dataset.a!==vald?k.dataset.a:'';for(const c of list.querySelectorAll('.fpk'))c.classList.toggle('vald',c.dataset.a===vald);visa(vald)}
 visa(vald)}
// Kevin 0.195: ritar om appen när en fisk fångas, rullar till fiskens ruta och låter den lysa till
export function pediaLive(list,q,a){
 const y=list.scrollTop;ritaPedia(list,q);list.scrollTop=y
 const k=list.querySelector('.fpk[data-a="'+a+'"]');if(!k)return
 k.classList.add('nyss');k.scrollIntoView({block:'center',behavior:'smooth'})}
export const varText=(o,VAR)=>o.var[0]==='allt'?'Fångas i alla vatten.':'Fångas '+o.var.map(z=>VAR[z].om).join(' eller ')+'.'
export const PEDIACSS=`
#kvp .pedia{background:#0e2a38;color:#eaf6ff;padding:0 8px 10px;position:relative}#kvp .fptop{padding:9px 2px 4px}
#kvp .fpr{display:flex;gap:5px}#kvp .fpr div{flex:1;background:#ffffff14;border-radius:9px;padding:6px 2px;text-align:center;font-size:9.5px;color:#b9d3df}#kvp .fpr b{display:block;font:italic 20px Race,Arial;color:#d6ff36}
#kvp .fplv{margin-top:7px;font-size:11.5px}#kvp .fplv div{height:6px;background:#ffffff22;border-radius:4px;margin:4px 0 2px;overflow:hidden}#kvp .fplv div i{display:block;height:100%;background:#4fc3ff}#kvp .fplv small{color:#9fc0cf;font-size:10px}
#kvp .fptop>button{width:100%;margin-top:7px;border:0;border-radius:9px;padding:7px;background:#4fc3ff;color:#06222f;font:700 11.5px Arial;cursor:pointer}
.fph{margin-top:7px;font-size:10.5px;line-height:1.35;color:#cfe4ee}.fpn{display:flex;gap:7px;align-items:center;margin-top:5px;padding:6px 7px;border-radius:8px;background:#ffffff12;opacity:.75;color:#eaf6ff}.fpn.ok{opacity:1;background:#2f7d4a88}.fpn>b{font:italic 19px Race,Arial;color:#d6ff36;width:13px}.fpn span{flex:1}.fpn small{display:block;color:#a9c6d3;font-size:9.5px}.fpn i{font-style:normal}
#kvp .pedia h5{margin:11px 2px 5px;font:700 11.5px Arial;color:#8fd2ee}#kvp .fpg{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#kvp .fpk{position:relative;background:#173c4e;border:2px solid #ffffff14;border-radius:11px;padding:5px 4px 6px;text-align:center;cursor:pointer}#kvp .fpk:hover,#kvp .fpk.vald{border-color:#8fd2ee}
#kvp .fpb{position:relative;height:70px;display:grid;place-items:center;border-radius:8px;background:linear-gradient(#0c2430,#0a1c26)}#kvp .fpk.har .fpb{background:linear-gradient(#3f93b0,#14506b)}#kvp .fpb .fsk{width:86px;height:54px}
#kvp .fpk b{display:block;font-size:12px;margin-top:4px}#kvp .fpk span{display:block;font-size:9.5px;line-height:1.25;color:#a9c6d3}
#kvp .fps{position:absolute;width:15px;height:15px;font-style:normal}#kvp .fps svg{width:15px;height:15px;fill:#454c54;stroke:#0008;stroke-width:1;display:block}#kvp .fps.on svg{fill:var(--c);filter:drop-shadow(0 0 3px var(--c))}
#kvp .s0{left:3px;top:3px}#kvp .s1{right:3px;top:3px}#kvp .s2{left:3px;bottom:3px}#kvp .s3{right:3px;bottom:3px}#kvp .fps.leg{left:calc(50% - 8px)}#kvp .fps.leg.on{--c:#ff9df5}
#kvp .fpk.full{border-color:transparent;background:linear-gradient(#1d4a5e,#1d4a5e) padding-box,conic-gradient(from var(--v,0deg),#ffcf3a,#fff6c9,#8ff0ff,#ffcf3a,#e08a00,#fff6c9,#ffcf3a) border-box;box-shadow:0 0 11px #ffcf3a88;animation:fpram 5s linear infinite}#kvp .fpk.full b{color:#ffdf73}
#kvp .fpk.nyss{animation:fpnyss .8s ease-in-out 4}@keyframes fpnyss{50%{box-shadow:0 0 0 3px #d6ff36,0 0 18px #d6ff36}}
@property --v{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes fpram{to{--v:360deg}}
#kvp .fpinfo{position:sticky;bottom:0;margin-top:9px;padding:8px 10px;border-radius:10px;background:#06161fF2;border:1px solid #8fd2ee77;font-size:10.5px;line-height:1.35;color:#cfe4ee;z-index:3}#kvp .fpinfo b{display:block;font-size:12.5px;color:#fff}#kvp .fpinfo em{font-style:normal;color:#d6ff36}#kvp .fpinfo small{display:block;margin-top:3px}#kvp .fpinfo u{text-decoration:none}#kvp .fpinfo[hidden]{display:none}`
