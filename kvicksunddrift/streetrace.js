// William 0.231: street racing. Tre killar hänger vid sina bilar på Tegelviksparkeringen. Pratar man med dem får man en meny med tio race.
// Race 1 är öppet från början och minst en stjärna öppnar nästa. Man flyttas till starten, får låna racets bil och kör mellan portarna på tid.
// Stjärnorna ger racinglevel (KVRLEVEL i racing.js). platser.js ställer dit bilarna (racePlats), life.js ritar (racescen), game.js kör init, tick, label, use.
//
// HÄR ÄNDRAR MAN RACEN: bil = numret i garage.js, tider = sekunder för [tre, två, en stjärna], via = platser som banan går genom (den följer vägarna).
import {REK} from './rekord.js'
import {RACE} from './racing.js'
import {vehicles} from './garage.js'
import {slaIhop} from './bilhall.js'
const {cos,sin,hypot,PI,atan2,max,min,abs,round,floor}=Math
export const LOPP=[
 {namn:'Skolrundan',bil:0,farg:'#f0f3f5',tider:[41,49,62],text:'Från skolan och ner till ICA. Lagom att börja med.',via:[[1080,142],[700,290],[320,-25],[110,-195]]},
 {namn:'Strandsprinten',bil:3,farg:'#a47aea',tider:[62,74,95],text:'Smått och svängigt längs vattnet. Gnistan vill gå på bredden, låt den göra det.',via:[[110,-195],[330,-20],[355,-135],[700,-160],[880,-50],[850,60],[815,200],[980,145]]},
 {namn:'Väsbysvängen',bil:2,farg:'#2f6f4f',tider:[68,81,103],text:'En lång sväng runt Väsby med pickupen. Du har råd att gena över gräset.',via:[[90,130],[-130,330],[120,640],[570,590],[670,555],[800,690],[1090,730]]},
 {namn:'Paradiset',bil:7,farg:'#d87632',tider:[76,91,115],text:'Gösholmen och Paradisvägen med en V8 där bak. Hårnålen kommer fortare än du tror.',via:[[-363,-749],[-639,-917],[-1139,-1215],[-1301,-1197],[-1263,-1442],[-1281,-1524],[-1089,-1680],[-859,-1503],[-764,-1426],[-400,-1258]]},
 {namn:'Broloppet',bil:4,farg:'#f0f3f5',tider:[52,62,80],text:'Över Kvicksundsbron och rakt norrut på 56:an. Elbilen håller 240, resten är trafiken.',via:[[20,-160],[-795,-2850]]},
 {namn:'Stensjöskogen',bil:6,farg:'#2055cd',tider:[74,88,112],text:'Skogsväg, krön och korta rakor. Rallybilen är hemma här.',via:[[-1600,-2430],[-900,-2450],[-600,-2277],[-300,-2190],[60,-2060]]},
 {namn:'Rasholmen runt',bil:11,farg:'#28c7b2',tider:[64,76,96],text:'Ett varv runt Rasholmen mellan husen. Fyrhjulsdriften får jobba.',via:[[-225,-1351],[200,-1280],[480,-1500],[300,-1470],[-30,-1610],[-100,-1550],[-176,-1372]]},
 {namn:'Tungviktaren',bil:5,farg:'#e08a1e',tider:[114,135,170],text:'Bärgningsbilen till Tumbo. Den bromsar när den känner för det, så börja i tid.',via:[[1090,740],[1000,1500],[1040,1930],[1500,1910],[1640,2500],[2250,2480]]},
 {namn:'Riksvägen',bil:1,farg:'#fab623',tider:[72,86,120],text:'Fyra och en halv kilometer 56:a i en Pilen RS. Du behöver inte bromsa om du vågar.',via:[[1010,615],[2870,4450]]},
 {namn:'Kvicksund runt',bil:9,farg:'#c4fc37',tider:[200,240,310],text:'Finalen. Gröndal, Tumbo, hela Kvicksund och över bron i en Tjuren V12.',via:[[2700,4560],[1700,4200],[1200,3500],[1110,2600],[1040,1950],[1000,1500],[1090,740],[660,550],[700,290],[320,-25],[20,-165],[-300,-1250]]}]
const NEDR=3.6,HK=[165,510,190,210,620,240,320,345,540,770,0,420]
// ---------- platsen: västra änden av skolans parkering. t = längs kanten, d = in från gräset
const E=[.778,-.629],N=[.629,.778],PK=(t,d)=>[850+E[0]*t+N[0]*d,211+E[1]*t+N[1]*d],NOS=atan2(N[1],N[0])
const kit=o=>[...globalThis.KVKIT.DEF].map((c,i)=>o[i]??c).join('')
const BILAR=[{t:9,d:4.4,v:NOS+.16,m:3,c:'#6b2fd6',k:{0:2,1:1,2:1,5:2,9:1,11:2,15:1,17:1,28:1},ljus:0xa03cff},{t:13.4,d:4.2,v:NOS+.05,m:11,c:'#f0f3f5',k:{0:2,1:1,2:1,5:8,9:1,11:8,15:1,28:1},ljus:0x1fffe0},{t:17.8,d:4.4,v:NOS-.1,m:6,c:'#15171c',k:{0:2,2:1,4:3,5:4,9:1,11:4},ljus:0xff2323}]
const GANG=[['Rico',['#111214','#2a2f3a','#f2f2f2','#c8231a','huvtryck','9.0.1','181.84.1.1.1']],['Zeke',['#f0f0ee','#1b1d22','#f2f2f2',null,'dragkedja','0.1.7','186.90.2.0.2']],['Danne',['#1c2a47','#33455f','#15161a',null,'vittext','22.0.1','178.92.2.1.6']]]
export const RACEPLATS={x:PK(13.4,8)[0],z:PK(13.4,8)[1],hem:[...PK(13.4,9.4),NOS+PI]}
export function racePlats(D){for(const b of BILAR){const [x,z]=PK(b.t,b.d);D.fixtures.push([x,z,4.6,2,b.v])}}

// ---------- banan: vägarna mellan via-punkterna, avrundad och delad i portar
const cache=[]
function bana(i){
 if(cache[i])return cache[i]
 let p=[];const v=LOPP[i].via;for(let k=1;k<v.length;k++){const q=A.nav.path(...v[k-1],...v[k]);if(q)p.push(...q.pts.slice(p.length?1:0))}
 for(let k=1;k<p.length-1;)if(p[k-1][0]===p[k+1][0]&&p[k-1][1]===p[k+1][1]){p.splice(k,2);k=max(1,k-1)}else k++   // fram och tillbaka på samma bit tas bort
 for(let r=0;r<3;r++){const q=[p[0]];for(let k=1;k<p.length;k++){const [a,b]=p[k-1],[c,d]=p[k],t=min(.25,7/(hypot(c-a,d-b)||1));q.push([a+(c-a)*t,b+(d-b)*t],[c-(c-a)*t,d-(d-b)*t])}q.push(p.at(-1));p=q}
 const l=[p[0]];let rest=0;for(let k=1;k<p.length;k++){const [a,b]=p[k-1],[c,d]=p[k],L=hypot(c-a,d-b);let t=4-rest;while(t<=L){l.push([a+(c-a)*t/L,b+(d-b)*t/L]);t+=4}rest=L-(t-4)}
 const len=(l.length-1)*4,n=max(4,round(len/260)),vink=k=>atan2(l[min(l.length-1,k+2)][1]-l[max(0,k-2)][1],l[min(l.length-1,k+2)][0]-l[max(0,k-2)][0])
 const portar=[];for(let k=1;k<=n;k++){const j=k===n?l.length-2:round(k/n*(l.length-1)),a=vink(j),g=A.vag(l[j][0],l[j][1],a);portar.push({x:l[j][0],z:l[j][1],a,y:g.y,b:max(4.4,g.w/2+1.4),j})}
 const s=vink(2),off=A.vag(l[2][0],l[2][1],s).w>7?1.7:.9
 return cache[i]={l,len,portar,start:[l[2][0]-sin(s)*off,l[2][1]+cos(s)*off,s]}
}

// ---------- läget
const rekText=i=>{const q=REK.get('r'+(i+1));return q?'🏁 Serverrekord '+tid(q.t)+' · '+q.n:'🏁 Inget serverrekord än'}   // William 0.238
let A=null,U=null,meny=null,vald=0,G=null,T=null
const tider=(()=>{try{const s=JSON.parse(localStorage.getItem('kvd.racetid')||'{}'),o={};for(const k in s)if(/^r\d+$/.test(k)&&s[k]>5&&s[k]<3600)o[k]=+s[k];return o}catch{return {}}})()
const st=i=>RACE.stjarnor('r'+(i+1)),oppen=i=>i===0||st(i-1)>0||st(i)>0
const tid=t=>floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0').replace('.',','),kort=t=>floor(t/60)+':'+String(round(t%60)).padStart(2,'0')
const stj=(n,av=3)=>'<i class="rs">'+[...Array(av)].map((_,i)=>'<b class="'+(i<n?'pa':'')+'">★</b>').join('')+'</i>'
const klass=(i,t)=>LOPP[i].tider.filter(v=>t<=v).length
function ton(f,d,v=.2){const S=A.ljud();if(!S?.ac||!S.out)return;const o=S.ac.createOscillator(),g=S.ac.createGain(),n=S.ac.currentTime;o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(S.out);o.start(n);o.stop(n+d)}

export function raceInit(a){
 A=a
 const s=document.createElement('style');s.textContent=`
#rmeny,#rres{position:fixed;inset:0;z-index:31;display:flex;align-items:center;justify-content:center;background:#050c12a8;color:#fff;font:15px Arial}#rmeny[hidden],#rres[hidden],#rhud[hidden],#rned[hidden]{display:none}
.rbox{width:min(94vw,820px);max-height:92vh;overflow:auto;background:#0b1d27f7;border:1px solid #ffffff2e;border-radius:16px;padding:20px 22px;box-shadow:0 14px 60px #000a}
.rbox h2{margin:0;font:italic 34px Race;color:#d6ff36}.rbox>p{margin:4px 0 14px;color:#dfe9ea}
.rgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.rgrid button{padding:10px 8px;border-radius:10px;border:1px solid #ffffff26;background:#ffffff10;color:#fff;cursor:pointer;text-align:left;min-height:86px;font:600 13px Arial;display:flex;flex-direction:column;gap:3px;justify-content:space-between}
.rgrid button em{font:italic 26px Race;color:#d6ff36}.rgrid button:hover:not(:disabled){background:#d6ff3626}.rgrid button.vald{border-color:#d6ff36;background:#d6ff3630}.rgrid button:disabled{opacity:.42;cursor:default}.rgrid button:disabled em{color:#8fa1a8}
.rs{font-style:normal;letter-spacing:1px}.rs b{color:#ffffff30;font-size:17px;font-weight:400}.rs b.pa{color:#ffc928}
.rinfo{margin-top:14px;padding:14px;border-radius:12px;background:#ffffff0d;display:grid;grid-template-columns:1fr auto;gap:6px 18px;align-items:center}.rinfo h3{margin:0;font:italic 25px Race}.rinfo p{margin:2px 0;color:#cfdcdf}.rinfo small{color:#9fb3ba}
.rtid{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px}.rtid span{display:flex;gap:6px;align-items:center;font-weight:700}
.rknapp{padding:13px 26px;border:0;border-radius:10px;background:#d6ff36;color:#0b1d27;font:italic 24px Race;cursor:pointer}.rknapp.tyst{background:#ffffff1f;color:#fff;font:600 14px Arial;padding:11px 16px}.rrad{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
#rres .rbox{width:min(92vw,460px);text-align:center}#rres .rs b{font-size:54px}#rres .rrad{justify-content:center}#rres strong{display:block;font:italic 52px Race;margin:4px 0}
#rhud{position:fixed;top:84px;left:50%;transform:translateX(-50%);z-index:9;text-align:center;color:#fff;background:#0b1d27cc;border-radius:12px;padding:8px 20px 9px;pointer-events:none;min-width:230px}
#rhud strong{display:block;font:italic 42px/1 Race;font-variant-numeric:tabular-nums}#rhud small{display:block;color:#cfdcdf;font:12px Arial;margin-top:3px}#rhud .rtid{justify-content:center;font-size:12px;margin-top:4px;gap:10px}#rhud .rtid span.bort{opacity:.3;text-decoration:line-through}#rhud .rs b{font-size:12px}
#rned{position:fixed;inset:0;z-index:9;display:flex;align-items:flex-start;padding-top:24vh;justify-content:center;pointer-events:none;font:italic 200px Race;color:#d6ff36;text-shadow:0 8px 40px #000a}
@media(max-width:640px){.rgrid{gap:5px}.rgrid button{font-size:10px;padding:6px 5px;min-height:74px}.rinfo{grid-template-columns:1fr}#rned{font-size:120px}}`
 document.head.append(s)
 REK.init({golv:Object.fromEntries(LOPP.map((l,i)=>['r'+(i+1),l.tider[0]*.45])),ny:(id,q)=>A.notify('🏁 '+q.n+' satte serverrekord på '+(LOPP[+id.slice(1)-1]?.namn||'ett race')+': '+tid(q.t),4.5)})
 for(const id in tider)REK.satt(id,tider[id],true)   // tider man hade sedan tidigare räknas
 const el=(id,k)=>{const d=document.createElement('div');d.id=id;d.hidden=true;d.innerHTML=k;document.body.append(d);return d}
 meny=el('rmeny','<div class="rbox"><h2>Välkommen till street racing-scenen</h2><p id="rsag"></p><div class="rgrid" id="rgrid"></div><div class="rinfo" id="rinfo"></div><div class="rrad"><button class="rknapp tyst" id="rstang">Hejdå (E)</button></div></div>')
 el('rres','<div class="rbox"></div>');el('rhud','<strong></strong><div class="rtid"></div><small></small>');el('rned','')
 $('rstang').onclick=()=>stang()
 // egna tangenter under racet: R = tillbaka till senaste porten, J = avbryt
 addEventListener('keydown',e=>{
  if(!meny.hidden&&(e.code==='Escape'||e.code==='KeyE'&&!e.repeat)){e.preventDefault();e.stopImmediatePropagation();return stang()}
  if(!U)return
  if(U.steg==='klar'){if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();slut()}return}
  if(e.repeat||A.home())return
  if(e.code==='KeyJ'){e.preventDefault();e.stopImmediatePropagation();slut('Racet avbröts')}
  else if(e.code==='KeyR'){e.preventDefault();e.stopImmediatePropagation();if(U.steg==='kor')ater()}
  else if(e.code==='KeyF'||e.code==='KeyE'){e.preventDefault();e.stopImmediatePropagation();if(e.code==='KeyF')A.notify('Du kör race · J avbryter')}
 },true)
}
const $=id=>document.getElementById(id)
function stang(){meny.hidden=true;A.prat(false)}
function rita(){
 $('rsag').innerHTML='Du lånar bil av oss, det enda du behöver ta med är fötterna. Racinglevel '+RACE.lv+' av '+RACE.max+'.'
 $('rgrid').innerHTML=LOPP.map((l,i)=>'<button data-i="'+i+'"'+(oppen(i)?'':' disabled')+(i===vald?' class="vald"':'')+'><em>'+(i+1)+(oppen(i)?'':' 🔒')+'</em>'+l.namn+stj(st(i))+'</button>').join('')
 for(const b of $('rgrid').children)b.onclick=()=>{vald=+b.dataset.i;rita()}
 const l=LOPP[vald],B=bana(vald),t=tider['r'+(vald+1)]
 $('rinfo').innerHTML='<div><h3>'+(vald+1)+'. '+l.namn+'</h3><p>'+l.text+'</p><small>'+vehicles[l.bil][0]+' · '+HK[l.bil]+' hästkrafter · '+(B.len/1000).toFixed(1).replace('.',',')+' km · '+B.portar.length+' portar'+(t?' · ditt bästa '+tid(t):'')+'</small><p style="color:#ffc928;font-weight:700">'+rekText(vald)+'</p><div class="rtid">'+[3,2,1].map((n,j)=>'<span>'+stj(n,n)+kort(l.tider[j])+'</span>').join('')+'</div></div><button class="rknapp" id="rkor">Kör</button>'
 $('rkor').onclick=()=>{const i=vald;stang();starta(i)}
}
function starta(i){
 const B=bana(i),l=LOPP[i],fel=A.starta(l.bil,l.farg,...B.start);if(fel)return A.notify(fel,3.5)
 U={i,B,t:0,n:0,ned:NEDR,steg:'ned',sen:9,paus:0};$('rhud').hidden=false;hud();portar()
}
function ater(){U.nara=1e9;U.port=null;U.miss=false;const k=U.n?U.B.portar[U.n-1]:null,q=k?[k.x-sin(k.a)*1.2,k.z+cos(k.a)*1.2,k.a]:U.B.start;A.flytta(...q);A.notify(U.n?'Tillbaka vid port '+U.n:'Tillbaka vid starten')}
function slut(text){
 if(!U)return
 U=null;for(const d of ['rhud','rned','rres'])$(d).hidden=true;if(G)G.port.visible=false
 A.prat(false);A.slut(...RACEPLATS.hem);if(text)A.notify(text)
}
function mal(){
 const i=U.i,t=U.t,n=klass(i,t),id='r'+(i+1),fore=st(i),basta=tider[id],lv=RACE.lv
 RACE.klar(id,n);if(!basta||t<basta){tider[id]=round(t*100)/100;try{localStorage.setItem('kvd.racetid',JSON.stringify(tider))}catch{}}
 const srek=REK.satt(id,t)
 U.steg='klar';$('rhud').hidden=true;G.port.visible=false;A.prat(true);ton(n?880:220,.5);if(n)setTimeout(()=>ton(1320,.6),140)
 const nasta=i<9&&oppen(i+1),l=LOPP[i]
 $('rres').firstChild.innerHTML='<h2>'+l.namn+'</h2>'+stj(n)+'<strong>'+tid(t)+'</strong><p>'+(!n?'Under '+kort(l.tider[2])+' ger första stjärnan. En gång till?':n<3?'Nästa stjärna får du under '+kort(l.tider[2-n])+'.':'Alla tre. Det där var riktigt snabbt.')+'</p>'
  +'<p style="color:#ffc928;font-weight:700">'+(srek?'🏁 NYTT SERVERREKORD!':rekText(i))+'</p>'+(basta&&t>=basta?'<p>Ditt bästa är '+tid(basta)+'</p>':basta?'<p>Nytt rekord för dig, '+(basta-t).toFixed(1).replace('.',',')+' sekunder bättre</p>':'')+(n>fore?'<p>Racinglevel '+lv+' → '+RACE.lv+(i<9&&!fore?' · race '+(i+2)+' är öppet':'')+'</p>':'')
  +'<div class="rrad">'+(nasta&&n?'<button class="rknapp" data-g="nasta">Nästa race</button>':'')+'<button class="rknapp'+(nasta&&n?' tyst':'')+'" data-g="igen">Kör igen</button><button class="rknapp tyst" data-g="hem">Tillbaka till killarna</button></div>'
 for(const b of $('rres').querySelectorAll('[data-g]'))b.onclick=()=>{const g=b.dataset.g;$('rres').hidden=true;if(g==='hem'){vald=nasta&&n?i+1:i;return slut()}A.prat(false);const j=g==='nasta'?i+1:i;vald=j;slut();starta(j)}
 $('rres').hidden=false
}
function hud(){const l=LOPP[U.i],h=$('rhud');h.children[0].textContent=tid(U.t);h.children[1].innerHTML=[3,2,1].map((n,j)=>'<span class="'+(U.t>l.tider[j]?'bort':'')+'">'+stj(n,n)+kort(l.tider[j])+'</span>').join('');h.children[2].innerHTML=(U.miss?'<b style="color:#ff8a5c;font-size:15px">Du missade porten</b> · ':U.paus?'Bron är öppen, klockan står · ':'Port '+min(U.n+1,U.B.portar.length)+' av '+U.B.portar.length+' · ')+'R senaste porten · J avbryt'}

export const SR={
 get rutt(){if(!U||U.steg==='klar')return null;const {l,portar}=U.B,j=U.n?portar[U.n-1].j:0;return l.slice(max(0,j-2))},
 get mal(){if(!U||U.steg==='klar')return null;const p=U.B.portar[U.n];return p?{x:p.x,z:p.z,name:U.n===U.B.portar.length-1?'Mål':'Port '+(U.n+1)}:null},
 get aktiv(){return !!U},LOPP,bana,get U(){return U},
 label(){return A&&!U&&A.P.park&&hypot(A.P.x-RACEPLATS.x,A.P.z-RACEPLATS.z)<4.6?'Prata med street racing-killarna':''},
 use(l){if(l!=='Prata med street racing-killarna')return false;for(let i=0;i<10;i++)if(oppen(i)&&!st(i)){vald=i;break}A.prat(true);rita();meny.hidden=false;return true},
 tick(dt){
  if(!A)return
  G?.tick(dt);REK.tick(dt)
  if(!U)return
  const P=A.P
  if(!A.kor())return slut(P.park?'':'Racet avbröts')   // bilen är borta (sjukhus, garage ...)
  if(U.steg==='klar'){P.vx=P.vz=0;return}
  if(U.steg==='ned'){
   U.ned-=dt;P.vx=P.vz=P.yaw=0;P.x=U.B.start[0];P.z=U.B.start[1];P.a=U.B.start[2]
   const n=Math.ceil(U.ned),d=$('rned');if(n!==U.sen){U.sen=n;if(n<=3){d.hidden=false;d.textContent=n>0?n:'KÖR!';ton(n>0?440:880,n>0?.16:.5)}}
   if(U.ned<=0){U.steg='kor';d.textContent='KÖR!';setTimeout(()=>{if(U?.steg!=='ned')d.hidden=true},900)}
   return}
  if(P.park||P.swim||P.splash||P.rag||P.craft){if((U.vat=(U.vat||0)+dt)>1.6){U.vat=0;ater()}U.t+=dt;hud();return}
  U.vat=0
  // står man och väntar vid en öppen Kvicksundsbro står klockan still
  U.paus=globalThis.KB?.boom>.05&&hypot(P.vx,P.vz)<2.5&&hypot(P.x+75,P.z+370)<420&&[4,9].includes(U.i)
  if(!U.paus)U.t+=dt
  const p=U.B.portar[U.n],dx=P.x-p.x,dz=P.z-p.z,f=dx*cos(p.a)+dz*sin(p.a),r=abs(dz*cos(p.a)-dx*sin(p.a))
  // passagen räknas på sträckan sedan förra bilden, så att en hackig dator inte gör att porten missas
  const f0=U.port===p?U.f:null,r0=U.r;U.port=p;U.f=f;U.r=r
  const over=f0!=null&&f0<0&&f>=0&&f-f0<90&&r0+(r-r0)*(-f0/(f-f0))<p.b+3
  if(over||f>=-1.2&&f<16&&r<p.b+3){U.n++;U.nara=1e9;if(U.n>=U.B.portar.length)return mal();ton(660,.12);setTimeout(()=>ton(990,.16),80);portar();return hud()}
  // körde man förbi porten säger HUD:en till
  const h=hypot(dx,dz);U.nara=min(U.nara??1e9,h);U.miss=U.nara<45&&h>U.nara+22
  hud()
 }}
globalThis.KVSR=SR

// ---------------------------------------------------------------- bilderna: portarna, bilarna och killarna
function portar(){G?.visa(U.B.portar[U.n],U.B.portar[U.n+1],U.n===U.B.portar.length-1,U.n+1===U.B.portar.length-1)}
export function racescen({T:t,scene,mark}){
 T=t;const port=new T.Group();port.visible=false;scene.add(port)
 const cube=new T.BoxGeometry(1,1,1),rut=(()=>{const c=document.createElement('canvas');c.width=128;c.height=16;const g=c.getContext('2d');for(let i=0;i<16;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#111';g.fillRect(i*8,j*8,8,8)}const x=new T.CanvasTexture(c);x.magFilter=T.NearestFilter;return x})()
 const gor=op=>{const g=new T.Group(),lim=new T.MeshBasicMaterial({color:0xd6ff36,transparent:op<1,opacity:op}),mal=new T.MeshBasicMaterial({map:rut,transparent:op<1,opacity:op}),slo=new T.MeshBasicMaterial({color:0xd6ff36,transparent:true,opacity:.16*op,side:T.DoubleSide,depthWrite:false})
  const v=[-1,1].map(()=>{const m=new T.Mesh(cube,lim);g.add(m);return m}),b=new T.Mesh(cube,lim),s=new T.Mesh(cube,slo);g.add(b,s);port.add(g)
  return {g,satt(p,sista){g.visible=!!p;if(!p)return;g.position.set(p.x,p.y,p.z);g.rotation.y=-p.a+PI/2   // lokalt x = tvärs över vägen
   v.forEach((m,i)=>{m.position.set((i?1:-1)*p.b,2.3,0);m.scale.set(.28,4.6,.28)});b.position.set(0,4.75,0);b.scale.set(p.b*2+.28,sista?1.1:.5,.2);b.material=sista?mal:lim;s.position.set(0,2.3,0);s.scale.set(p.b*2,4.6,.02);slo.color.set(sista?0xffffff:0xd6ff36)}}}
 const nu=gor(1),nasta=gor(.3)
 const S=new T.Group();S.visible=false;scene.add(S);let klart=0,gang=null,sagt=4,rad=0,tt=0;const neon=[]
 const glod=c=>{const q=document.createElement('canvas');q.width=q.height=64;const g=q.getContext('2d'),r=g.createRadialGradient(32,32,8,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,64,64);const m=new T.Mesh(new T.PlaneGeometry(3.4,6.2),new T.MeshBasicMaterial({map:new T.CanvasTexture(q),color:c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=-PI/2;return m}
 const PRAT=['Läget?','Kul bil. Är den till salu eller till skroten?','Du har tre sekunder på dig att imponera.','Ingen parkerar framför oss. Ingen.','Sexan på Rasholmen slutade i en häck i går.','Kör du eller står du bara där?','Hör du den där tomgången? Det är musik.','Tio race. Ingen här har klarat alla med tre stjärnor.']
 G={port,visa(a,b,s1,s2){port.visible=true;nu.satt(a,s1);nasta.satt(b,s2)},
  tick(dt){
   const P=A.P,d=hypot(P.x-RACEPLATS.x,P.z-RACEPLATS.z);S.visible=d<220;if(d>300)return
   if(klart<3){const b=BILAR[klart],L=globalThis.KVlastModell?.([0,b.m,b.c,['RICO','ZEKE','DANNE'][klart],kit(b.k)]);if(!L)return
    const sp=vehicles[b.m],g=new T.Group(),[x,z]=PK(b.t,b.d);if(L.ne)L.ne.material.opacity=0;L.g.position.set(0,0,0);L.g.rotation.set(0,0,0);L.g.scale.set(sp[10],sp[9],sp[8]);const q=slaIhop(T,L.g);L.g.removeFromParent();q.scale.set(sp[10],sp[9],sp[8])
    const gl=glod(b.ljus);gl.position.y=-.03;neon.push(gl);g.add(q,gl);g.position.set(x,mark(x,z)+.13,z);g.rotation.y=-b.v-PI/2;S.add(g);klart++;return}
   const natt=globalThis.KVT?.night||0;neon.forEach((m,i)=>m.material.opacity=natt*(.55+.12*sin(performance.now()/700+i)))
   if(d>90){if(gang)for(const q of gang)q.g.visible=false;return}
   if(!gang){if(!globalThis.KVrider)return
    gang=GANG.map(([namn,st],i)=>{const g=KVrider(),b=BILAR[i],nos=b.m===3?2.05:2.3,[x,z]=PK(b.t,b.d);g.dress(st);g.namn=namn;g.g.rotation.order='YXZ';S.add(g.g);Object.assign(g,{X:x+cos(b.v)*(nos+.22)-sin(b.v)*(i-1)*.3,Z:z+sin(b.v)*(nos+.22)+cos(b.v)*(i-1)*.3,V:PI/2-b.v});return g})}
   tt+=dt
   gang.forEach((g,i)=>{g.g.visible=true;const s=sin(tt*1.1+i*2);g.g.position.set(g.X,mark(g.X,g.Z)+.06,g.Z);g.g.rotation.set(-.17,g.V,0)
    // lutar sig mot huven med armarna i kors
    for(const [hip,kne,k] of g.legs){hip.rotation.set(-.12-(k>0&&i!==1?.34:0),0,(k||0)*.03);kne.rotation.x=k>0&&i!==1?.62:.1}
    for(const [arm,k,fore] of g.arms){arm.rotation.set(-.72+s*.01,0,-(k||0)*.14);fore?.rotation.set(-1.25,0,-(k||0)*1.0)}
    const dx=P.x-g.X,dz=P.z-g.Z,n=hypot(dx,dz);let v=n<12?atan2(dx,dz)-g.V:sin(tt*.35+i*1.7)*.5;v=atan2(sin(v),cos(v));v=max(-.9,min(.9,v));g.huv=(g.huv||0)+(v-(g.huv||0))*min(1,dt*4);g.head.rotation.set(.12+s*.02,g.huv,0)})
   if(d<11&&P.park&&!U&&meny?.hidden&&(sagt-=dt)<0){sagt=7+Math.random()*5;globalThis.KVspeak?.(gang[rad%3],PRAT[rad%PRAT.length],3600);rad++}
  }}
}
