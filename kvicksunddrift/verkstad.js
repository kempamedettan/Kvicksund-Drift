// William 0.222: verkstaden i garaget. Bilen rullar in, namnet visas och sedan väljer man i menyer: bromsar, stötfångare, motor och
// så vidare. Allt utom färgen kostar pengar. Det man har köpt till en bil har man kvar till den bilen.
//
// Hur bilen SER UT ligger i KVKIT (world.js) som en sifferkod som alla får. Här ligger priserna, kraven, köpen, det som ändrar hur bilen
// GÅR (motor, bromsar) och själva menyn. Ekonomin är tillfällig: alla siffror ligger här uppe.
import {RACE} from './racing.js'

// det som inte syns på bilen: [rubrik, val, priser, racinglevel, vanlig level]
export const TRIM={
 motor:['EMS',['Original','Steg 1','Steg 2','Steg 3','Steg 4'],[0,250,500,750,1000],[0,5,10,15,20],[]],
 vaxel:['Växellåda',['Original','Gata','Sport','Racing'],[0,250,500,750],[0,10,20,25],[]],
 turbo:['Turbo',['Ingen','Turbo'],[0,1000],[0,30],[]],
 broms:['Bromsar',['Original','Gata','Sport','Racing'],[0,150,200,250],[],[0,3,6,10]]}
// vad stegen gör: del av kraften och toppfarten per steg, bromskraft per steg, mindre skador per steg
const GER={motor:[.05,.02],vaxel:[.02,.02],turbo:[.08,.03],broms:.12}
// priset på tillbehören. Ett tal = alla val, en lista = ett pris per val. Bilens egen originaldel och "ingen" är alltid gratis
const PRIS={spoiler:[0,100,175,250],huv:[0,150,200],kjol:150,ljus:150,rand:100,falg:100,skarm:[0,150,200],tak:[0,150,175,200],lack:[0,100,150,100,250],
 rutor:125,lyktor:100,neon:200,skylt:100,flak:150,fram:[0,150,200],bak:[0,125,200],krok:100,camber:[0,100,150],last:150,lastfarg:100,motiv:100,motivfarg:100,
 dekor:200,neonlage:[0,150,175,250],hojd:[0,150,200,150],dack:100,rok:125,takfisk:0,takhatt:0,falgtyp:[0,150,200,150,200,200,100,175,175,250],tuta:[0,100,125,150,200,250]}
// val som kräver en viss vanlig level: 'sort:nummer'
const LEVEL={'lack:2':3,'lack:4':10,'neonlage:1':4,'neonlage:2':5,'neonlage:3':8,'rok:8':6,'falgtyp:2':4,'falgtyp:5':6,'falgtyp:8':8,'falgtyp:9':12,
 'tuta:3':3,'tuta:4':6,'tuta:5':10,'dekor:2':3,'dekor:5':5,'dekor:8':7,'dekor:9':10,'skarm:2':5,'spoiler:3':6}
const KAT=[['broms','Bromsar',['broms']],['stot','Stötfångare',['fram','skarm','kjol','krok']],['motor','Motor',['motor','vaxel','turbo']],
 ['avgas','Avgasrör',['bak']],['huv','Huv',['huv']],['tuta','Tuta',['tuta']],['ljus','Lampor',['lyktor','ljus','neon','neonlage']],['skylt','Skylt',['skylt']],
 ['lack','Lack',['lack']],['dekor','Dekorer',['rand','dekor']],['falg','Fälgar och däck',['falgtyp','falg','dack','rok']],['fjadring','Fjädring',['hojd','camber']],
 ['spoiler','Spoiler och tak',['spoiler','tak','flak','takfisk','takhatt']],['rutor','Rutor',['rutor']],['last','Last och släp',['last','lastfarg','motiv','motivfarg']]]

const $=id=>document.getElementById(id),{cos,sin,min,max,exp,PI}=Math
const las=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch{return f}},spara=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let P=null,byt=()=>{},kopt=las('kvd.kit',null),trim=las('kvd.trim',{})
const kr=()=>globalThis.KVCASH?.get()??0,lv=()=>globalThis.KVSTATS?.lv||1
const trimNu=m=>{const t=trim[m]||{},o={};for(const k in TRIM)o[k]=max(0,min(TRIM[k][1].length-1,t[k]|0));return o}

// bilens egenskaper med uppgraderingarna inräknade. v = raden i vehicles
export function trimma(v,m){const t=trimNu(m);let a=1,b=1;for(const k of ['motor','vaxel','turbo']){a+=GER[k][0]*t[k];b+=GER[k][1]*t[k]}
 return a===1&&b===1?v:Object.assign([...v],{2:v[2]*a,3:Math.round(v[3]*b)})}
// gäller bara den egna bilen, inte lånade bilar, tjänstebilar eller andra spelares
const min_=()=>P&&!P.loan&&!P.small&&!P.fram
const BROMS=()=>min_()?1+GER.broms*trimNu(P.model).broms:1,SKYDD=()=>1

// ---------------------------------------------------------------- vad man äger
// första gången: allt som redan sitter på bilarna räknas som köpt
function agar(){
 if(kopt)return kopt
 kopt={};for(let m=0;m<12;m++)for(const s of globalThis.KVKIT?.sorter(m)||[])if(s.nu&&s.nu!==s.std)(kopt[m]??=[]).push(s.key+':'+s.nu)
 spara('kvd.kit',kopt);return kopt}
const ags=(m,s,j)=>!j||j===s.std||!!agar()[m]?.includes(s.key+':'+j)
const pris=(s,j)=>s.trim?TRIM[s.key][2][j]:!j||j===s.std?0:Array.isArray(PRIS[s.key])?PRIS[s.key][j]??150:PRIS[s.key]??150
const HEMLIG={takfisk:'gammel',takhatt:'festfisk'},last=s=>!!HEMLIG[s.key]&&!globalThis.KVachHas?.(HEMLIG[s.key])   // William 0.263
function hinder(s,j){
 if(last(s)&&j)return 'kräver ett achievement'
 const r=s.trim?TRIM[s.key][3][j]:0,l=s.trim?TRIM[s.key][4][j]:LEVEL[s.key+':'+j]
 return r&&RACE.lv<r?'racinglevel '+r:l&&lv()<l?'level '+l:''}

// ---------------------------------------------------------------- menyn
let kat=null,prov=null,fel=''   // kat: vald meny, prov: {s,j} = det som sitter på för att man tittar
const sorter=()=>{const m=P.model,K=globalThis.KVKIT?.sorter(m)||[],t=trimNu(m);for(const k in TRIM)K.push({key:k,label:TRIM[k][0],names:TRIM[k][1],nu:t[k],std:0,trim:true});return K}
const finns=(S,k)=>k[2].map(q=>S.find(s=>s.key===q)).filter(Boolean)
function satt(s,j,riktigt){if(s.trim){if(riktigt){(trim[P.model]??={})[s.key]=j;spara('kvd.trim',trim)}}else globalThis.KVKIT.satt(s.key,j,riktigt);byt()}
function angra(){if(!prov)return;const p=prov;prov=null;if(!p.s.trim)satt(p.s,p.s.nu,false)}
function kop(){
 if(!prov)return;const {s,j}=prov,p=pris(s,j);if(hinder(s,j))return
 if(kr()<p){fel='Du har inte råd';rita();return}
 globalThis.KVCASH.add(-p);try{localStorage.setItem('kvd.pengar',String(kr()))}catch{}
 (agar()[P.model]??=[]).push(s.key+':'+j);spara('kvd.kit',kopt);prov=null;satt(s,j,true);ljud(true);rita()}
function valj(s,j){
 fel='';if(hinder(s,j))return
 // William 0.234: det man bara tittade på tas av först. Annars räknades det som bilens egen del och blev gratis
 if(prov&&(prov.s.key!==s.key||prov.j!==j)){angra();s=sorter().find(q=>q.key===s.key)||s}
 if(ags(P.model,s,j)){prov=null;satt(s,j,true)}else{prov={s,j};satt(s,j,false)}
 rita()}
function rita(){
 const S=sorter(),K=kat&&KAT.find(k=>k[0]===kat),topp=$('verkTopp'),L=$('verkLista'),rull=L.scrollTop
 $('lack').hidden=kat!=='lack';$('skylt').hidden=kat!=='skylt';if(globalThis.KVKIT)globalThis.KVKIT.flik=kat==='last'?4:0
 topp.innerHTML='<button class="vkBak"'+(K?'':' hidden')+'>←</button><h4>'+(K?K[1]:'Välj vad du vill bygga om')+'</h4><b>'+kr()+' kr</b>'
 topp.querySelector('.vkBak').onclick=bak
 L.innerHTML='';const el=(t,c,h)=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;L.append(e);return e}
 if(!K){for(const k of KAT){const s=finns(S,k);if(!s.length)continue
   const b=el('button','vkRad','<span>'+k[1]+'</span><small>'+(k[0]==='lack'?'färgen är gratis':HEMLIG[s[0].key]?'':s[0].names[s[0].nu]||'')+'</small>');b.onclick=()=>{kat=k[0];fel='';rita();$('verkLista').scrollTop=0}}}
 else for(const s of finns(S,K)){
  const hemlig=last(s)
  if(K[2].length>1||s.key==='lack')el('h5','',hemlig?'Hemligt':s.label)
  s.names.forEach((n,j)=>{if(hemlig&&!j)return
   const nej=hinder(s,j),ag=ags(P.model,s,j),pa=(prov?.s.key===s.key?prov.j:s.nu)===j,f=s.dots?.[j]
   const b=el('button','vkRad',(f?'<i style="background:'+f+'"></i>':'')+'<span>'+(hemlig?'🔒 Hemligt':n)+'</span><small>'+(nej&&!ag?'🔒 '+nej:ag?(s.nu===j&&!prov||s.nu===j&&prov.s.key!==s.key?'✓ sitter på':j&&j!==s.std?'köpt':'original'):pris(s,j)+' kr')+'</small>')
   b.setAttribute('aria-pressed',pa);b.classList.toggle('locked',!!nej&&!ag);b.disabled=!!nej&&!ag;b.onclick=()=>valj(s,j)})}
 L.scrollTop=rull
 const kb=$('verkKop');kb.hidden=!prov
 if(prov){const p=pris(prov.s,prov.j),rad=kr()>=p;kb.textContent=fel||(rad?'Köp '+prov.s.names[prov.j]+' · '+p+' kr':'Kostar '+p+' kr · du har '+kr()+' kr');kb.disabled=!rad;kb.onclick=kop}
}
// ett steg bakåt i menyn. false = man är redan längst ut
function bak(){if(!kat)return false;angra();kat=null;fel='';rita();return true}

// ---------------------------------------------------------------- bilen rullar in
// rummet är garaget på ICA (KVGAR). Lastbilen och bärgningsbilen är för långa och visas i studion som förut
const R=globalThis.KVVERKRUM={pa:false,t:0,slot:null}
const stor=()=>P.model===8||P.model===5
const TID=2.7,NAMN=1.5
function lage(d){const G=globalThis.KVGAR,s=R.slot;P.x=s.x+cos(G.a)*d;P.z=s.z+sin(G.a)*d;P.a=G.a+PI}
function rulla(){
 const G=globalThis.KVGAR;if(!G||stor()){R.pa=false;P.gar.rum=false;$('garage').classList.remove('rum','rullar');return}
 R.slot=G.rutor.reduce((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)<Math.hypot(b.x-P.x,b.z-P.z)?a:b);R.pa=true;R.t=0;P.gar.rum=true;P.roadId=-1;P.level=0
 {const G2=globalThis.KVGAR;R.sida=(R.slot.x-G2.x)*-sin(G2.a)+(R.slot.z-G2.z)*cos(G2.a)>0?-1:1}   // vilket håll som är öppet: rutan står närmare den ena väggen
 lage(15);$('garage').classList.add('rum','rullar');$('done').blur()}
function framme(){R.t=99;lage(0);P.vx=P.vz=0;$('garage').classList.remove('rullar');Object.assign(P.gar,{yaw:-.62*R.sida,tilt:.12,zoom:1,auto:false,goal:null})}
export function verkTick(dt){
 if(!R.pa||!P?.garage||R.t>=99)return
 R.t+=min(dt,.05);const k=min(1,R.t/TID),d=15*(1-k)**1.9,v=15*1.9*(1-k)**.9/TID,G=globalThis.KVGAR
 lage(d);P.vx=-cos(G.a)*v;P.vz=-sin(G.a)*v
 if(R.t>TID+NAMN)framme()}
// kameran: först står den still inne vid bänken och ser bilen komma genom porten, sedan snurrar man själv runt bilen inne i rummet
export function verkKamera(cam,x,h,z,W,H,r,dt){
 const G=globalThis.KVGAR,g=P.gar,ut=[cos(G.a),sin(G.a)],hoger=[-ut[1],ut[0]],s=R.slot,rull=R.t<99
 // f: längs väggen räknat från rutan, u: utåt mot porten
 const plats=(f,u,y)=>{const lf=s.x-G.x,lz=s.z-G.z,mf=lf*hoger[0]+lz*hoger[1];f=max(-G.bredd+.45-mf,min(G.bredd-.45-mf,f));u=max(-4.2,min(5.2,u))
  cam.position.set(s.x+hoger[0]*f+ut[0]*u,h+max(.35,min(3.35,y)),s.z+hoger[1]*f+ut[1]*u)}
 if(rull){const sida=R.sida,k=min(1,R.t/(TID+NAMN));cam.fov=58;plats(sida*(3.3-.5*k),-4+.3*k,1.05+.35*k);cam.lookAt(x,h+.65,z);cam.clearViewOffset();return}
 if(g.auto)g.yaw+=dt*.3
 if(g.goal!=null){let d=-R.sida*g.goal-g.yaw;d=Math.atan2(sin(d),cos(d));g.yaw+=d*(1-exp(-dt*6));g.tilt+=(.12-g.tilt)*(1-exp(-dt*6));if(Math.abs(d)<.004)g.goal=null}
 const th=P.a+g.yaw,dd=6.3/g.zoom,c=cos(g.tilt)*dd,dx=cos(th)*c,dz=sin(th)*c
 cam.fov=50;plats(dx*hoger[0]+dz*hoger[1],dx*ut[0]+dz*ut[1],.75+sin(g.tilt)*dd);cam.lookAt(x,h+.6,z)
 cam.setViewOffset(W,H,W/2-(r.left+r.width/2),H/2-(r.top+r.height/2),W,H)}

// ---------------------------------------------------------------- ljud
let ut_=null   // {ljud(), notify}
const ton=(ac,ut,typ,f,t,l,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+l-.03);g.gain.linearRampToValueAtTime(.0001,t+l);o.connect(g).connect(ut);o.start(t);o.stop(t+l+.02)}
const ackord=(ac,ut,typ,F,t,l,v)=>F.forEach(f=>ton(ac,ut,typ,f,t,l,v/F.length))
function ljud(kopt){const S=ut_?.ljud();if(!S?.ac||!S.out)return;const t=S.ac.currentTime;ackord(S.ac,S.out,'triangle',[kopt?660:440],t,.07,.2);if(kopt)ackord(S.ac,S.out,'triangle',[990],t+.08,.12,.2)}
// tutorna, i samma ordning som sorten tuta i KVKIT. Ger tillbaka hur lång den är i sekunder
const NOT={c:523,d:587,e:659,f:698,g:784,a:880,b:932,C:1047}
const mel=(ac,ut,s,t,v)=>{for(const [n,l] of s){if(NOT[n])ackord(ac,ut,'sawtooth',[NOT[n],NOT[n]*1.005],t,l*.92,v);t+=l}}
function tuta(typ,v=1){
 const S=ut_?.ljud();if(!S?.ac||!S.out||v<.01)return .6;const ac=S.ac,t=ac.currentTime+.01
 const flt=ac.createBiquadFilter();flt.type='lowpass';flt.frequency.value=2600;flt.connect(S.out);v*=.32
 if(typ===1){ackord(ac,flt,'square',[620,780],t,.35,v*.8);return .5}
 if(typ===2){ackord(ac,flt,'sawtooth',[147,185,220],t,1.05,v*1.5);return 1.2}
 if(typ===3){[392,494,587].forEach((f,i)=>ackord(ac,flt,'sawtooth',[f,f*1.007],t+i*.17,i===2?.45:.16,v));return 1}
 if(typ===4){mel(ac,flt,[['c',.2],['c',.2],['g',.2],['g',.2],['a',.2],['a',.2],['g',.4]],t,v);return 1.8}
 if(typ===5){mel(ac,flt,[['c',.12],['c',.12],['c',.12],['f',.3],['a',.2],['c',.12],['c',.12],['c',.12],['f',.3],['a',.35]],t,v);return 2}
 ackord(ac,flt,'sawtooth',[415,523],t,.45,v);return .6}
globalThis.KVtuta=text=>{const [typ,x,z]=String(text).split(' ').map(Number);if(![typ,x,z].every(Number.isFinite)||typ<0||typ>5||!P)return
 const d=Math.hypot(x-P.x,z-P.z);if(d<260)tuta(typ,1/(1+(d/22)**2))}
let tutT=0
export function tutaNu(){
 if(P.park||P.craft||P.jet||P.bus||P.passenger||P.foot||P.golf||performance.now()<tutT)return
 const tung=P.loan&&!P.loan.ride?P.loan.id>=4994&&P.loan.id<=4996||P.loan.id===globalThis.KVBERGID:P.model===8||P.model===5
 const egen=min_()?globalThis.KVKIT.val('tuta'):0,typ=egen||(tung?2:P.small?1:0)
 tutT=performance.now()+tuta(typ)*1000;globalThis.KVM?.x.send('*','tuta',typ+' '+Math.round(P.x)+' '+Math.round(P.z))}

export const VERK=globalThis.KVVERK={init(a){P=a.P;byt=a.byt},ljudInit(a){ut_=a},BROMS,SKYDD,trimNu,bak,rita,KAT,TRIM,
 oppna(){kat=null;prov=null;fel='';rita();rulla()},
 // ut ur verkstaden: det man bara tittade på tas av, och bilen står i rutan med nosen ut
 stang(){angra();for(const s of sorter())if(!ags(P.model,s,s.nu))satt(s,s.std,true)   // William 0.234: inget obetalt följer med ut
  kat=null;if(R.pa){R.pa=false;lage(0);P.a=globalThis.KVGAR.a;P.vx=P.vz=0;P.warp=true}P.gar.rum=false;$('garage').classList.remove('rum','rullar')},
 get prov(){return prov?prov.s.names[prov.j]:''},get rullar(){return R.pa&&R.t<99},hoppa(){if(R.pa&&R.t<99)framme()}}
