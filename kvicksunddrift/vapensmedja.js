// Oskar 0.250: vapensmedjan, menyn där man bygger egna vapen (delarna och siffrorna står i vapenbygge.js, skotten i vapenskott.js). Hämtas först
// när man öppnar den. Den har en egen bild och en egen liten värld, så inget i Kvicksund ändras medan den är uppe. Köpen sköts av vapen.js (b i oppna).
import * as T from './three.js'
import {DELAR,FORSLAG,platser,nr,val,vilken,bytStomme,koda,avkoda,giltig,rakna,dps,mekanik,pris as prisPa} from './vapenbygge.js'
import {byggModell,fasten,mynningen} from './vapenmodell.js'
import {motor,marken} from './vapenskott.js'
const {PI,sin,cos,min,max,abs,hypot,exp,random,round}=Math,klamp=(v,a,b)=>max(a,min(b,v)),nu=()=>performance.now(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),kr=n=>n.toLocaleString('sv-SE')+' kr'
const RUTA=['farg','detalj','sken'],RITAD=['gang','verkan','holje','tandare','avtryck']   // färgrutor, och val som visas som teckningar

let rot=null,B=null,R=null,duk=null,oppen=false,scen,kam,vagn,bana=null
let v=FORSLAG[0][1].slice(),plats='stomme',egen=0,namnet='',ritn=[],modell=null,delar={},spar_=[]
let vrid=-.2,vridMal=null,lut=.1,zoom=1,dVrid=0,isar=0,isarMal=0,mitt=V(),avst=1.4,drar=null,sist=0,hover=null,uppe=false,pekad=null,mus=null   // uppe = valen för en del är framme, pekad = delen musen är över
const las=()=>{try{const q=JSON.parse(localStorage.getItem('kvd.ritningar')||'null');ritn=q?.v===2&&Array.isArray(q.l)?q.l.filter(r=>r&&giltig(r.kod)&&typeof r.namn==='string').slice(0,24):[]}catch{ritn=[]}},spara=()=>{try{localStorage.setItem('kvd.ritningar',JSON.stringify({v:2,l:ritn}))}catch{}}

// ---------------------------------------------------------------- utseendet
const CSS=`@font-face{font-family:Smedja;src:url(Smedja.ttf);font-display:swap}#smedja{position:fixed;inset:0;z-index:60;background:#171412;color:#f4e6c4;font:15px Arial,sans-serif;font-synthesis:none;display:grid;grid-template:auto minmax(0,1fr) auto auto/minmax(0,1fr);overflow:hidden;touch-action:manipulation}
#smedja[hidden],#smedja [hidden]{display:none!important}#smedja canvas.sd{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}#smedja canvas.sd.del{cursor:pointer}#smedja canvas.sd:active{cursor:grabbing}
#smedja>*:not(canvas){position:relative}#smedja button{background:#1b1614e8;color:inherit;border:1px solid #6b3228;border-radius:3px;padding:8px 13px;font:20px Smedja,UI,Arial;letter-spacing:.02em;text-transform:none;min-height:40px;cursor:pointer}
#smedja button:hover{background:#4a1d16;color:#fff3d6}#smedja button:focus-visible,#smedja input:focus-visible{outline:3px solid #ffb13d;outline-offset:2px}#smedja button:disabled{opacity:.5;background:#1b1614e8;color:inherit;cursor:default}
#smedja header{display:flex;align-items:flex-start;gap:16px;padding:16px 18px 0;pointer-events:none}#smedja header>*{pointer-events:auto}#smedja header>i{flex:1}
#smedja .tavla{width:min(470px,38vw);padding:10px 14px 9px;background:#14110fe6;border:1px solid #6b3228;box-shadow:-5px 5px 0 #a3211880;transform:rotate(-.8deg)}#smedja .siffror{columns:2;column-gap:20px}
#smedja .rad{display:grid;grid-template-columns:1fr auto;gap:0 8px;padding-bottom:5px;font:bold 13px/1.25 Arial,sans-serif;break-inside:avoid;color:#cdb48c}#smedja .rad span,#smedja .rad em{white-space:nowrap}#smedja .rad em{font-style:normal;font-variant-numeric:tabular-nums;color:#f4e6c4}#smedja .rad em.b{color:#b8e62e}#smedja .rad em.s{color:#ff8474}
#smedja .rad u{grid-column:1/-1;height:4px;background:#ffffff1c;position:relative;overflow:hidden;text-decoration:none;margin-top:2px}#smedja .rad u i{position:absolute;inset:0 auto 0 0;background:#d9c39a}#smedja .rad u i.b{background:#b8e62e}#smedja .rad u i.s{background:#ff8474}
#smedja .extra{font-size:13px;line-height:1.3;margin:2px 0 0;color:#ffb98a}#smedja .extra:empty{display:none}
#smedja .skylt{display:block;padding:4px 11px 5px;min-height:0;text-align:left;background:#14110fe6;white-space:nowrap}#smedja .skylt small{display:block;font:bold 12px/1.25 Arial,sans-serif;letter-spacing:0;color:#cda66a}#smedja .skylt span{display:block;font:20px/1.1 Smedja,UI,Arial}
#smedja .skylt.pek_,#smedja .skylt:hover{background:#4a1d16;border-color:#e2503d}#smedja .skylt.pa{background:#b3261a;border-color:#ff8b72}#smedja .skylt.pa small{color:#ffe0b5}#smedja header .skylt{padding:7px 15px 8px}#smedja header .skylt span{font-size:30px}
#smedja .namn{display:flex;flex-direction:column;align-items:flex-end;gap:5px;min-width:0;flex:0 1 470px}#smedja .namn input{width:100%;min-width:0;background:none;border:0;border-bottom:2px solid transparent;color:#f4e6c4;font:clamp(30px,3.9vw,56px)/1.1 Smedja,Race,Arial;padding:0;text-align:right;user-select:text;text-shadow:0 3px 0 #0009}#smedja .namn input:hover,#smedja .namn input:focus{border-color:#a32118}
#smedja .namn div{display:flex;gap:7px;align-items:center}#smedja .namn b{font:23px Smedja,UI,Arial;color:#ffb13d;padding-right:8px;white-space:nowrap}#smedja .namn [data-g=slump]{background:#a32118;border-color:#d8513f}#smedja .namn [data-g=slump]:hover{background:#c9382a}
#smedja .mitt{pointer-events:none}#smedja .mitt button{pointer-events:auto}#smedja .mitt .skylt{position:absolute;left:0;top:0;will-change:transform}#smedja .mitt svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#smedja .mitt line{stroke:#d9c39a;stroke-width:1.5;opacity:.75}#smedja .mitt circle{fill:#d9c39a}#smedja .mitt .pa line{stroke:#ff6a52;stroke-width:2.5;opacity:1}#smedja .mitt .pa circle{fill:#ff6a52}
#smedja .verk{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;padding:0 18px 14px;pointer-events:none}#smedja .verk>*{pointer-events:auto}#smedja .knappar{display:flex;gap:7px;white-space:nowrap}#smedja .hjalp{position:absolute;left:18px;bottom:64px;width:250px;margin:0;line-height:1.35;font:bold 14px Arial,sans-serif;color:#cdb48c;pointer-events:none}
#smedja .rutor{display:flex;gap:5px;touch-action:pan-x}#smedja .rutor button{flex:none;width:76px;height:66px;padding:0;display:flex;flex-direction:column;overflow:hidden}#smedja .rutor button.pa{border-color:#ff8b72;background:#b3261a}#smedja .rutor canvas,#smedja .rutor i,#smedja .rutor span{display:grid;place-items:center;width:100%;height:42px;font:14px/1.05 Smedja,UI,Arial;font-style:normal;text-align:center;background:#2b2421;padding:0 3px;overflow:hidden}#smedja .rutor canvas{object-fit:cover;padding:0}#smedja .rutor small{flex:1;display:grid;place-items:center;width:100%;font:bold 11px/1 Arial,sans-serif;letter-spacing:0;white-space:nowrap}
#smedja.valjer .verk{display:none}#smedja .valtop .rutor{overflow-x:auto;min-width:0}#smedja .valtop .rutor button{width:auto;height:34px;min-height:0;padding:0 10px}#smedja .valtop .rutor :is(canvas,i,span){display:none}#smedja .valtop .rutor small{font-size:12px}#smedja .valtop em{font:bold 15px Arial,sans-serif;color:#ffcf85;white-space:nowrap}
#smedja .kopet{width:330px;flex:none}#smedja .kop{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-bottom:6px}#smedja .kop button{padding:3px 5px;font:bold 12px/1.15 Arial,sans-serif;letter-spacing:0;min-height:34px;overflow:hidden;text-overflow:ellipsis}#smedja .kop button.pa{box-shadow:inset 0 0 0 2px #e2503d}
#smedja .stor{width:100%;background:#b3261a!important;border-color:#ff8b72!important;font:28px Smedja,Race,Arial!important}#smedja .stor:hover:not(:disabled){background:#d23a2b!important}#smedja .info{font-size:13px;line-height:1.3;margin:5px 0 0}#smedja .info:empty{display:none}
#smedja footer{display:block;left:auto;right:auto;bottom:auto;padding:0;color:inherit;font-size:16px;background:#14110ff2;border-top:2px solid #a32118}#smedja .valtop{display:flex;align-items:center;gap:12px;padding:7px 18px 0}#smedja .valtop>span{font:26px Smedja,UI,Arial;white-space:nowrap}#smedja .valtop .rutor{flex:1;justify-content:safe center}#smedja .valtop button{min-height:34px;padding:3px 16px}
#smedja .val{display:flex;gap:8px;overflow-x:auto;padding:7px 18px 12px;touch-action:pan-x;justify-content:safe center}#smedja .val button{flex:0 0 172px;padding:0 0 7px;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:0;text-align:left;background:#ffffff10;overflow:hidden;border:2px solid transparent}#smedja .val button:hover{background:#ffffff26;color:inherit}#smedja .val button.pa{border-color:#e2503d;background:#b3261a55}
#smedja .val,#smedja .rutor,#smedja .lista{scrollbar-width:thin;scrollbar-color:#f6f1e455 transparent}#smedja .val canvas{width:100%;height:78px;display:block}#smedja .val b{padding:3px 10px 0;font:20px/1.1 Smedja,UI,Arial}#smedja .val p{margin:1px 10px 0;font:12px/1.25 Arial,sans-serif;letter-spacing:0;color:#d8c8a8;flex:1}#smedja .val em{font:bold 13px Arial,sans-serif;letter-spacing:0;padding:3px 10px 0;color:#ffcf85}
#smedja .val button.f{flex-basis:92px}#smedja .val .f i{display:block;width:100%;height:54px;margin-bottom:4px}
#smedja .lista{position:absolute!important;z-index:3;right:18px;top:130px;width:min(420px,calc(100vw - 36px));max-height:70vh;overflow:auto;background:#14110f;border:1px solid #6b3228;padding:14px;box-shadow:0 12px 40px #000a;touch-action:pan-y}#smedja .lista h3{margin:4px 0 8px;font:24px Smedja,UI,Arial}#smedja .lista div{display:flex;gap:6px;margin-bottom:5px}#smedja .lista div button:first-child{flex:1;text-align:left;background:#ffffff14}
#smedja .skjut{position:absolute;inset:0;pointer-events:none;font-size:18px}#smedja .skjut>*{position:absolute}#smedja .kors{left:50%;top:50%}#smedja .kors i{position:absolute;background:#fff;box-shadow:0 0 3px #000}#smedja .skjut .am{right:28px;bottom:24px;font:54px/1 Smedja,Race,Arial;text-align:right}#smedja .skjut .am small{font:18px Smedja,UI,Arial;display:block}
#smedja .skjut .tips{left:28px;bottom:26px;line-height:1.45}#smedja .skjut .res{left:28px;top:22px;font:22px Smedja,UI,Arial;line-height:1.4}#smedja .skjut button{pointer-events:auto;right:24px;top:20px}#smedja .skjut .tal{font:30px Smedja,Race,Arial;color:#ffe08a;text-shadow:0 2px 0 #000;transform:translate(-50%,-50%)}#smedja .tal.hv{color:#ff7a5c;font-size:40px}#smedja .tal.pl{color:#5dff8a}
#smedja .kik{inset:0;background:radial-gradient(circle at 50% 50%,transparent 0 37vh,#050707 37.4vh)}#smedja .kik:before,#smedja .kik:after{content:'';position:absolute;background:#111}#smedja .kik:before{left:50%;width:2px;margin-left:-1px;top:13vh;bottom:13vh}#smedja .kik:after{top:50%;height:2px;margin-top:-1px;left:calc(50% - 37vh);right:calc(50% - 37vh)}
#smedja .upp{left:50%;top:calc(50% + 34px);width:90px;margin-left:-45px;height:7px;background:#0008;border-radius:4px;overflow:hidden}#smedja .upp i{display:block;height:100%;background:#ffb13d}
#smedja .pek{display:none}@media(pointer:coarse){#smedja .pek{display:flex;gap:10px;right:24px;bottom:96px}#smedja .skjut .pek button{position:static;min-width:84px;min-height:64px;touch-action:none}#smedja .skjut .tips{display:none}}
#smedja.bana>:not(canvas):not(.skjut){display:none}#smedja.bana canvas.sd{cursor:crosshair}
@media(max-width:1250px){#smedja .hjalp{display:none}#smedja .knappar{flex:1}#smedja .rutor{overflow-x:auto;min-width:0}#smedja .kopet{width:270px}#smedja header .skylt span{font-size:24px}}
@media(max-height:760px) and (min-width:901px){#smedja .val canvas{height:62px}#smedja .val p{font-size:11.5px}#smedja .rad{padding-bottom:3px}}
@media(max-width:900px){#smedja header{flex-wrap:wrap;gap:6px 8px;padding:10px 12px 0}#smedja header>i{display:none}#smedja .namn{order:-2;flex:1 1 200px;align-items:flex-start}#smedja [data-g=stang]{order:-1}#smedja .namn input{text-align:left;font-size:30px}#smedja .namn button{font-size:17px;min-height:36px;padding:4px 10px}#smedja .namn b{font-size:19px}#smedja .tavla{width:100%;transform:none;box-shadow:none;padding:7px 10px 4px}#smedja .rad{font-size:12px;padding-bottom:3px}#smedja .rad u{height:3px;margin-top:1px}#smedja header .skylt{padding:3px 11px 4px}#smedja header .skylt span{font-size:21px}
#smedja .verk{flex-wrap:wrap;gap:7px;padding:0 12px 10px}#smedja .rutor{order:-1;flex:1 0 100%;overflow-x:auto}#smedja .rutor button{height:58px}#smedja .rutor canvas,#smedja .rutor i,#smedja .rutor span{height:36px}#smedja .knappar{flex:1 0 100%}#smedja .knappar button{flex:1;font-size:18px}#smedja .kopet{width:100%}#smedja .valtop{padding:6px 12px 0}#smedja .val{justify-content:flex-start;padding:6px 12px 10px}#smedja .val button{flex-basis:142px}#smedja .val canvas{height:62px}#smedja .valtop{flex-wrap:wrap}#smedja .valtop [data-g=klar]{margin-left:auto}#smedja .valtop .rutor{order:3;flex:1 0 100%}}
@media(max-width:900px),(max-height:480px){#smedja .mitt .skylt{padding:3px 7px 4px}#smedja .mitt .skylt small{font-size:11px}#smedja .mitt .skylt span{font:bold 13px/1.2 Arial,sans-serif;letter-spacing:0}#smedja .val p{display:none}}
@media(max-height:480px){#smedja header{flex-wrap:nowrap;padding:6px 10px 0;gap:8px}#smedja header>i{display:block}#smedja .namn{order:0;flex:0 1 270px;align-items:flex-end;gap:2px}#smedja [data-g=stang]{order:0}#smedja .namn input{font-size:24px;text-align:right}#smedja .namn button{font-size:15px;min-height:30px;padding:2px 9px}#smedja .tavla{width:300px;flex:none;padding:5px 8px 2px}#smedja .rad{font-size:11px;padding-bottom:1px}#smedja .rad u,#smedja .extra{display:none}#smedja .siffror{column-gap:12px}
#smedja .verk{flex-wrap:nowrap;padding:0 10px 6px;gap:8px}#smedja .rutor{order:0;flex:1 1 0}#smedja .rutor button{width:76px;height:50px}#smedja.valjer .mitt .skylt:not(.pa),#smedja.valjer .mitt g:not(.pa){visibility:hidden}#smedja .rutor canvas,#smedja .rutor i,#smedja .rutor span{height:30px;font-size:14px}#smedja .knappar{flex:none;flex-direction:column;gap:3px}#smedja .knappar button{font-size:15px;min-height:28px;padding:1px 10px}#smedja .kopet{width:230px}#smedja .kop{margin-bottom:3px}#smedja .kop button{min-height:26px;font-size:11px;white-space:nowrap}#smedja .stor{font-size:19px!important;min-height:32px;padding:3px}#smedja .info{display:none}
#smedja .valtop{padding:3px 10px 0;flex-wrap:nowrap}#smedja .valtop .rutor{order:0;flex:1 1 0}#smedja .valtop .rutor button{height:28px}#smedja .valtop>span{font-size:19px}#smedja .valtop button{min-height:28px;font-size:16px}#smedja .val{padding:4px 10px 6px;justify-content:flex-start}#smedja .val button{flex-basis:118px;padding-bottom:4px}#smedja .val button.f{flex-basis:70px}#smedja .val canvas{height:44px}#smedja .val .f i{height:32px}#smedja .val b{font-size:16px;padding:1px 7px 0}#smedja .val em{font-size:12px;padding:0 7px}#smedja .skjut .am{font-size:34px}}`

const $=s=>rot.querySelector(s)
function byggRot(){
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st)
 rot=document.createElement('section');rot.id='smedja';rot.setAttribute('aria-label','Vapensmedjan')
 rot.innerHTML=`<canvas class="sd"></canvas><header><div class="tavla"><div class="siffror"></div><p class="extra"></p></div><button class="skylt" data-p="stomme"><small>Stomme</small><span></span></button><i></i><div class="namn"><input id="smNamn" maxlength="22" spellcheck="false" autocomplete="off" aria-label="Vapnets namn"><div><b></b><button data-g="slump">Slumpa</button><button data-g="ritn">Ritningar</button></div></div><button data-g="stang" aria-label="Stäng smedjan">✕</button></header>
<div class="mitt"><svg aria-hidden="true"></svg></div><div class="verk"><div class="knappar"><button data-g="isar">Plocka isär</button><button data-g="prov">Provskjut</button></div><p class="hjalp">Tryck på en del för att byta den. Dra för att snurra vapnet.</p><div class="rutor"></div><div class="kopet"><div class="kop"></div><button class="stor" data-g="kop"></button><p class="info"></p></div></div>
<footer hidden><div class="valtop"><span></span><em></em><button data-g="klar">Klar</button></div><div class="val"></div></footer>
<div class="lista" hidden></div><div class="skjut" hidden><div class="kik" hidden></div><div class="kors"></div><div class="upp" hidden><i></i></div><div class="res"></div><div class="tips">Musen siktar · vänster skjuter · höger zoomar<br>R laddar om · Z duckar · Esc tillbaka</div><div class="am"></div><div class="pek"><button data-t="sikta">Sikta</button><button data-t="skjut">Skjut</button></div><button data-g="tillbaka">Tillbaka till bänken</button></div>`
 document.body.append(rot);duk=rot.querySelector('canvas')
 for(const e of ['pointerdown','pointerup','mousedown','mouseup','click','wheel','contextmenu','pointermove','mousemove'])rot.addEventListener(e,q=>{q.stopPropagation();if(e==='contextmenu')q.preventDefault()})
 rot.addEventListener('click',e=>{const k=e.target.closest('button');if(!k)return
  if(k.dataset.p){valjPlats(k.dataset.p);return}if(k.dataset.v){satt(+k.dataset.v);return}
  if(k.dataset.e){egen=+k.dataset.e;const s=B.platser()[egen];if(s){v=avkoda(s.kod);if(nr(v,plats)<0)plats='stomme';namnet=s.namn;nyModell();$('#smNamn').value=namnet}allt();return}
  if(k.dataset.r){const r=[...FORSLAG.map(([namn,l])=>({namn,kod:koda(l)})),...ritn][+k.dataset.r];v=avkoda(r.kod);if(nr(v,plats)<0)plats='stomme';namnet=r.namn;$('.lista').hidden=true;nyModell();allt();return}
  if(k.dataset.bort){ritn.splice(+k.dataset.bort,1);spara();lista();return}
  GOR[k.dataset.g]?.()})
 $('#smNamn').oninput=e=>{namnet=e.target.value;passaNamn()}
 const hov=e=>{const k=e.target.closest?.('[data-v]'),n=k?+k.dataset.v:null;if(n!==hover){hover=n;siffror()}};rot.addEventListener('pointerover',hov);rot.addEventListener('focusin',hov)
 // dra = snurra hela vägen runt, två fingrar = zooma, ett tryck utan att dra = byt den del man träffar
 const fingrar=new Map();let flytt=0,nyp=0
 const slapp=e=>{const var_=fingrar.delete(e.pointerId);nyp=0;if(!fingrar.size){if(var_&&e.type==='pointerup'&&flytt<7&&!bana)tryck(e.clientX,e.clientY);drar=null}else drar=[...fingrar.values()][0]}
 duk.addEventListener('pointerdown',e=>{if(bana||e.button>0)return;if(!fingrar.size)flytt=0;fingrar.set(e.pointerId,drar=[e.clientX,e.clientY]);if(fingrar.size>1)flytt=99;duk.setPointerCapture(e.pointerId);dVrid=0;document.activeElement?.blur?.()})
 duk.addEventListener('pointermove',e=>{if(bana)return;const f=fingrar.get(e.pointerId);if(!f){if(e.pointerType==='mouse')mus=[e.clientX,e.clientY];return}
  const dx=e.clientX-f[0],dy=e.clientY-f[1];f[0]=e.clientX;f[1]=e.clientY;flytt+=hypot(dx,dy)
  if(fingrar.size>1){const [a,b]=[...fingrar.values()],l=hypot(a[0]-b[0],a[1]-b[1]);if(nyp)zoom=klamp(zoom*nyp/l,.45,1.7);nyp=l;return}
  if(flytt<7)return;vridMal=null;vrid+=dx*.008;dVrid=klamp(dx*.008,-.09,.09);lut=klamp(lut+dy*.006,-1.3,1.3)})
 duk.addEventListener('pointerup',slapp);duk.addEventListener('pointercancel',slapp);duk.addEventListener('pointerleave',()=>{mus=null;pekad=null})
 rot.addEventListener('pointerover',e=>{const k=e.target.closest?.('[data-p]');if(k)pekad=k.dataset.p;else if(e.target!==duk)pekad=null})
 duk.addEventListener('wheel',e=>{e.preventDefault();if(!bana)zoom=klamp(zoom*exp(e.deltaY*.001),.45,1.7)},{passive:false})
}
const GOR={
 stang,klar(){uppe=false;hover=null;allt()},isar(){isarMal=isarMal?0:1;$('[data-g=isar]').textContent=isarMal?'Sätt ihop':'Plocka isär'},
 slump(){const s=random()*4|0;v=DELAR[s].map((p,i)=>i?p.id==='storlek'&&random()<.6?1:random()*p.val.length|0:s);if(nr(v,plats)<0)plats='stomme';namnet=rakna(koda(v)).n.slice(0,22);nyModell(true);allt();klick(520)},
 ritn(){const l=$('.lista');l.hidden=!l.hidden;if(!l.hidden)lista()},
 spara(){const kod=koda(v),n=(namnet.trim()||rakna(kod).n).slice(0,22),i=ritn.findIndex(r=>r.namn===n);if(i>=0)ritn[i].kod=kod;else ritn.unshift({kod,namn:n});ritn.length=min(24,ritn.length);spara();lista();klick(700)},
 kop(){const s=B.kop(egen,koda(v),(namnet.trim()||rakna(koda(v)).n).slice(0,22));allt();$('.info').textContent=s},
 prov:startaBana,tillbaka:slutaBana}
function lista(){
 const rad=(r,i,bort)=>'<div><button data-r="'+i+'">'+esc(r.namn)+' <small style="opacity:.7">'+esc(rakna(r.kod).n)+'</small></button>'+(bort!=null?'<button data-bort="'+bort+'" aria-label="Ta bort '+esc(r.namn)+'">✕</button>':'')+'</div>'
 $('.lista').innerHTML='<div><button data-g="spara" style="background:#ffb13d;color:#1b1406;text-align:center">Spara det här bygget</button></div>'+(ritn.length?'<h3>Dina ritningar</h3>'+ritn.map((r,i)=>rad(r,FORSLAG.length+i,i)).join(''):'')+'<h3>Färdiga förslag</h3>'+FORSLAG.map(([namn,l],i)=>rad({namn,kod:koda(l)},i)).join('')
}

// ---------------------------------------------------------------- valen och siffrorna
const SKYLT=['kolv','sikte','laddning','pipa','avtryck','magasin','verkan','gang'],UNDER=['avtryck','magasin','verkan','gang'],skyltar={}   // delarna som har en egen plats på vapnet får en skylt, resten blir rutor
const harSkylt=id=>id==='stomme'||SKYLT.includes(id)&&nr(v,id)>=0&&!(id==='gang'&&v[0]===1)
function valjPlats(p){plats=p;uppe=true;hover=null;isarMal&&GOR.isar();if(p==='laddning'&&cos(vrid)<.15)vridMal=-.2+PI*2*round((vrid+.2)/(PI*2));klick(430);allt()}   // laddningen sitter bara på ena sidan
function satt(i){const n=nr(v,plats);if(v[n]===i)return;const auto=!namnet||namnet===rakna(koda(v)).n.slice(0,22);if(n)v[n]=i;else v=bytStomme(v,i);if(auto)namnet=rakna(koda(v)).n.slice(0,22);hover=null;nyModell(true);allt();klick(620)}
function allt(){nav();valen();siffror();kopen();if($('#smNamn')!==document.activeElement)$('#smNamn').value=namnet;passaNamn()}
function passaNamn(){const e=$('#smNamn');e.style.fontSize='';const s=parseFloat(getComputedStyle(e).fontSize);if(e.scrollWidth>e.clientWidth+1)e.style.fontSize=max(18,Math.floor(s*e.clientWidth/e.scrollWidth*.98))+'px'}   // långa namn blir mindre i stället för att klippas
function nav(){
 const l=platser(v);rot.classList.toggle('valjer',uppe);$('footer').hidden=!uppe;const ru=$('.rutor');if(uppe)$('[data-g=klar]').before(ru);else $('.kopet').before(ru)
 for(const id of SKYLT){let s=skyltar[id];const p=l[nr(v,id)],ja=!!p&&harSkylt(id)
  if(!s){const e=document.createElement('button'),g=document.createElementNS('http://www.w3.org/2000/svg','g');e.className='skylt';e.dataset.p=id;e.innerHTML='<small></small><span></span>';g.innerHTML='<line/><circle r="4"/>';$('.mitt').append(e);$('.mitt svg').append(g);s=skyltar[id]={e,g,x:null,y:0}}
  s.e.hidden=!ja;s.g.style.display=ja?'':'none';if(!ja){s.x=null;continue}s.e.children[0].textContent=p.n;s.e.children[1].textContent=p.val[v[nr(v,id)]].n}
 $('header .skylt span').textContent=l[0].val[v[0]].n;$('.rutor').innerHTML=l.map((p,i)=>{if(harSkylt(p.id))return '';const d=p.val[v[i]];return '<button data-p="'+p.id+'" title="'+p.n+': '+d.n+'" aria-label="'+p.n+': '+d.n+'">'+(RUTA.includes(p.id)?'<i style="background:'+(d.c||val(v,'laddning').c)+'"></i>':RITAD.includes(p.id)?'<canvas width="356" height="164"></canvas>':'<span>'+d.n+'</span>')+'<small>'+(p.id==='sken'?'Skottfärg':p.n)+'</small></button>'}).join('')
 $('.rutor').querySelectorAll('canvas').forEach(d=>{const id=d.parentNode.dataset.p;teckna(d.getContext('2d'),id,val(v,id))})
 rot.querySelectorAll('[data-p]').forEach(k=>{const pa=uppe&&k.dataset.p===plats;k.classList.toggle('pa',pa);k.setAttribute('aria-pressed',pa)})
 $('.namn b').textContent=B.kr==null?'':kr(B.kr())}
let valT=0
function valen(){
 const n=nr(v,plats),p=platser(v)[n],box=$('.val'),fokus=document.activeElement?.closest?.('.val')?v[n]:-1,fa=RUTA.includes(plats);valT=0;if(!uppe){box.innerHTML='';return}$('.valtop>span').textContent=p.n
 box.innerHTML=p.val.map((d,i)=>'<button data-v="'+i+'" aria-pressed="'+(v[n]===i)+'" class="'+(v[n]===i?'pa ':'')+(fa?'f':'')+'">'+(fa?'<i style="background:'+(d.c||val(v,'laddning').c)+'"></i>':'<canvas width="356" height="164"></canvas>')+'<b>'+d.n+'</b>'+(d.text?'<p>'+d.text+'</p>':'')+(fa&&!d.pris?'':'<em>'+(d.pris?kr(prisPa(d)):'Ingår')+'</em>')+'</button>').join('')
 if(fokus>=0)box.children[fokus]?.focus();box.children[v[n]]?.scrollIntoView({block:'nearest',inline:'nearest'})
 if(RITAD.includes(plats))box.querySelectorAll('canvas').forEach((d,i)=>teckna(d.getContext('2d'),plats,p.val[i]))
 else if(!fa)valT=2   // bilderna ritas efter nästa bildruta, så att klicket känns direkt
}
// teckningarna: banan en raket flyger, hur den smäller, vad höljet gör, när tändaren går och takten i avtryckaren
function teckna(x,p,d){
 const W=356,H=164,c=rakna(koda(v)).c,vit='#f6f1e4',id=d.id,TAU=PI*2;x.fillStyle='#2c4748';x.fillRect(0,0,W,H);x.lineCap=x.lineJoin='round'
 const mark=y=>{x.fillStyle='#1d3233';x.fillRect(0,y,W,H-y)},prick=(X,Y,r,f=c)=>{x.fillStyle=f;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()},linje=(f,a,b,w=6,str=[14,11])=>{x.strokeStyle=c;x.lineWidth=w;x.setLineDash(str);x.beginPath();for(let i=0;i<=80;i++){const [X,Y]=f(a+(b-a)*i/80);i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();x.setLineDash([])}
 const raket=(X,Y,v=0,s=1)=>{x.save();x.translate(X,Y);x.rotate(v);x.scale(s,s);x.fillStyle='#c22f24';x.fillRect(-26,-15,13,30);x.fillStyle=vit;x.fillRect(-24,-8,38,16);x.fillStyle='#c22f24';x.beginPath();x.moveTo(14,-9);x.lineTo(32,0);x.lineTo(14,9);x.fill();x.restore()}
 const boll=(X,Y,r=13)=>{x.globalAlpha=.35;prick(X,Y,r*1.7);x.globalAlpha=1;prick(X,Y,r);prick(X,Y,r*.5,vit)},small=(X,Y,r)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<20;i++){const u=i*PI/10,q=i%2?r*.58:r;x.lineTo(X+cos(u)*q,Y+sin(u)*q)}x.fill();prick(X,Y,r*.36,vit)},folk=(X,Y,s=1,f='#0f1c1d')=>{prick(X,Y-34*s,9*s,f);x.fillStyle=f;x.beginPath();x.roundRect(X-10*s,Y-23*s,20*s,23*s,5*s);x.fill()}
 if(p==='gang'){const pu=v[0]===2,sl=(X,Y,a=0)=>pu?boll(X,Y,id==='slo'?26:13):raket(X,Y,a,id==='slo'?1.5:1)
  if(id==='raket'||id==='rak'){linje(t=>[t,82],24,270);sl(306,82)}
  if(id==='turbo'){linje(t=>[t,82],24,90,6,[4,12]);linje(t=>[t,82],110,268,12,[40,10]);sl(306,82)}
  if(id==='slo'){linje(t=>[t,82],150,190,6,[4,12]);sl(248,82)}
  if(id==='kast'){mark(138);linje(t=>[t,130-Math.sin((t-24)/330*PI)*95],24,262);sl(284,72,.75)}
  if(id==='morsare'){mark(138);x.fillStyle='#4d6b69';x.fillRect(140,62,74,76);linje(t=>[24+t*280,136-Math.sin(t*PI)*122],0,.9);sl(300,84,1.35)}
  if(id==='skruv'){linje(t=>[24+t*240+cos(t*32)*16,82+sin(t*32)*38],0,1,5,[]);sl(308,82)}
  if(id==='vag'){linje(t=>[24+t*240,82+sin(t*16)*42],0,1);sl(300,66,-.5)}
  if(id==='smidig'){mark(150);folk(310,150,1.2);linje(t=>[24+t*230,28+t*t*70],0,1);sl(276,112,.6)}
  if(id==='kryp'||id==='superkryp'){mark(128);if(id==='kryp')linje(t=>[t<.25?24+t*200:-1+t*300,t<.25?40+t*t*1100:109],0,.86);else{linje(t=>[24+t*220,112-abs(sin(t*9.4))*46],0,1);folk(330,128,1)}sl(286,id==='kryp'?113:104)}
  if(id==='smorgas'){mark(130);linje(t=>[24+t*270,116-abs(cos(t*11))*(58-t*30)],0,1);sl(306,96)}
  if(id==='studs'){mark(146);x.fillStyle='#1d3233';x.fillRect(0,0,W,16);linje(t=>[24+t*280,30+abs(((t*3.4+.3)%2)-1)*102],0,1);sl(316,72)}
  if(id==='bumerang'){linje(t=>[60+sin(t)*245,82-cos(t)*46],0,PI);x.fillStyle=c;x.beginPath();x.moveTo(34,128);x.lineTo(66,112);x.lineTo(66,144);x.fill();sl(306,82)}
  if(id==='svav'){linje(t=>[t,82],24,190);sl(236,82);x.strokeStyle=vit;x.lineWidth=3;x.setLineDash([6,8]);x.beginPath();x.arc(236,82,52,0,TAU);x.stroke();x.setLineDash([])}}
 if(p==='verkan'){if(id==='spräng')small(178,82,66);if(id==='flak'){small(150,70,44);folk(268,150,1.6);x.strokeStyle=vit;x.lineWidth=3;x.setLineDash([6,8]);x.beginPath();x.arc(150,70,66,0,TAU);x.stroke();x.setLineDash([])}
  const n={kluster:[4,17,62],brett:[8,17,112],fyrkluster:[4,31,98]}[id];if(n){small(178,82,id==='fyrkluster'?26:30);for(let i=0;i<n[0];i++){const u=(i+.5)*TAU/n[0],X=178+cos(u)*n[2]*1.2,Y=82+sin(u)*min(58,n[2]*.75);x.strokeStyle=vit;x.lineWidth=3;x.beginPath();x.moveTo(178+cos(u)*30,82+sin(u)*26);x.lineTo(X,Y);x.stroke();small(X,Y,n[1])}}}
 if(p==='holje'){x.fillStyle='#1d3233';x.fillRect(268,0,88,H);if(id==='hart'){linje(t=>[t,82],24,160);raket(222,82)}
  if(id==='studs'){mark(140);linje(t=>[24+t*220,126-abs(cos(t*7.5))*(96-t*44)],0,1);raket(238,70,.4)}
  if(id==='ater'){linje(t=>[t,40],24,250,5);linje(t=>[250-t*150,40+t*84],0,1,11,[30,9]);raket(76,136,2.62)}
  if(id==='klister'){x.fillStyle=c;for(const [Y,r] of [[60,16],[82,24],[104,15]]){x.beginPath();x.arc(266,Y,r,0,TAU);x.fill()}raket(232,82);x.fillRect(262,96,9,40)}}
 if(p==='tandare'){if(id==='kontakt'){x.fillStyle='#1d3233';x.fillRect(268,0,88,H);small(262,82,54);raket(150,82)}
  if(id==='tid'){prick(178,82,58,vit);x.strokeStyle='#22302f';x.lineWidth=7;for(let i=0;i<12;i++){const u=i*PI/6;x.beginPath();x.moveTo(178+cos(u)*46,82+sin(u)*46);x.lineTo(178+cos(u)*52,82+sin(u)*52);x.stroke()}x.beginPath();x.moveTo(178,46);x.lineTo(178,82);x.lineTo(204,98);x.stroke()}
  if(id==='hand'){x.fillStyle='#22302f';x.beginPath();x.roundRect(62,48,92,84,12);x.fill();prick(108,86,27,'#c22f24');x.strokeStyle=c;x.lineWidth=6;for(const r of [24,44,64]){x.beginPath();x.arc(158,86,r,-.6,.6);x.stroke()}small(284,86,46)}
  if(id==='nara'){mark(134);folk(292,134,1.6);x.fillStyle=vit;x.beginPath();x.roundRect(86,116,68,20,8);x.fill();prick(120,112,8);x.strokeStyle=c;x.lineWidth=5;for(const r of [34,62,90]){x.beginPath();x.arc(120,120,r,-PI+.35,-.35);x.stroke()}}}
 if(p==='avtryck'){mark(128);const st=(X,h=62,b=13)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,120-h,b,h,6);x.fill()};const l=id==='auto'?[...Array(13)].map((_,i)=>30+i*23):id==='enkel'?[50,166,282]:id==='tva'?[46,68,164,186,282,304]:id==='tre'?[34,56,78,152,174,196,270,292,314]:id==='snurr'?[30,92,142,182,214,238,256,272,287,301,315]:[];l.forEach(X=>st(X))
  if(id==='ladd'){x.fillStyle=c+'66';x.beginPath();x.moveTo(30,120);x.lineTo(232,28);x.lineTo(232,120);x.fill();st(252,104,34)}if(id==='salva'){for(let i=0;i<5;i++){x.fillStyle=c+'66';x.beginPath();x.roundRect(34+i*34,120-24*(i+1)*.8,24,24*(i+1)*.8,6);x.fill()}for(let i=0;i<5;i++)st(232+i*18,78,13)}}
}
const RUTNAT={laddning:[.52,-1],pipa:[1.25,-1],magasin:[.85,-1],sikte:[.62,-1],kolv:[.86,-1],pynt:[.5,-1]}
function valBilder(){
 const n=nr(v,plats),hel=['stomme','monster','storlek'].includes(plats),c=new T.PerspectiveCamera(24,356/164,.01,20),pr=R.getPixelRatio(),W=356,H=164,bak=scen.background,dolj=[modell].filter(Boolean)
 for(const o of dolj)o.visible=false;scen.background=new T.Color('#5f7f7c');const r0=vagn.rotation.y;vagn.rotation.set(0,0,0);let fastL=0
 if(plats==='storlek'){const b=new T.Box3().setFromObject(byggModell(koda(v.map((q,i)=>i===n?3:q)))),z=b.getSize(V());fastL=max(z.z*.5/(24*PI/360*356/164),z.y/(24*PI/360))*1.02}
 $('.val').querySelectorAll('canvas').forEach((d,i)=>{const w=n?v.slice():bytStomme(v,i);w[n]=i;const m=byggModell(koda(w),{fin:true}),k=val(w,'storlek').k;vagn.add(m);m.updateMatrixWorld(true)
  const bx=new T.Box3().setFromObject(m),o=bx.getCenter(V()),z=bx.getSize(V());let l=max(z.z*.52/(24*PI/360*356/164),z.y*1.05/(24*PI/360))*1.02
  if(!hel){o.fromArray(fasten(w)[plats]);l=RUTNAT[plats][0]*k;if(plats==='pipa'){const f=mynningen(w);l=max(.9*k,f*1.75);o.z=f*.62}if(plats==='kolv')o.z+=.03}else if(fastL)l=fastL
  c.position.set(o.x-l*.94,o.y+l*.2,o.z+l*(hel?.06:.3));c.lookAt(o);c.updateMatrixWorld()
  R.setViewport(0,0,W/pr,H/pr);R.setScissor(0,0,W/pr,H/pr);R.setScissorTest(true);R.render(scen,c)
  d.getContext('2d').drawImage(R.domElement,0,R.domElement.height-H,W,H,0,0,W,H);vagn.remove(m);m.userData.kasta()})
 vagn.rotation.y=r0;R.setScissorTest(false);for(const o of dolj)o.visible=true;scen.background=bak;storlek(true)
}
// varje rad: [namn, värde, text, stapelns längd 0–1, är mer bättre?]
const t_=(n,d=0)=>n.toLocaleString('sv-SE',{maximumFractionDigits:d})
const RADER=w=>[
 [w.hela?'Läker per skott':w.saft?'Kraft per skott':'Skada per skott',w.skada*w.kulor,w.kulor>1?t_(w.skada,1)+' × '+w.kulor:t_(w.skada,1),Math.sqrt(w.skada*w.kulor/260),1],w.sort==='raket'?['Smällens storlek',w.r,t_(w.r,1)+' m',Math.sqrt(w.r/9),1]:['Skada per sekund',dps(w),w.snall?'0':t_(dps(w)),Math.sqrt(dps(w)/600),1],
 w.fart?['Fart',w.fart,t_(w.fart*3.6)+' km/h',Math.sqrt(w.fart/100),1]:['Räckvidd',w.m,t_(w.m)+' m',Math.sqrt(w.m/600),1],
 ['Precision',1/w.sprid,'±'+t_(1000*w.sprid,1)+' cm på 10 m',klamp(1-Math.log(w.sprid/.0002)/Math.log(600),.03,1),1],['Eldhastighet',1/w.takt,t_(60/w.takt)+' skott/min',Math.sqrt(.045/w.takt),1],[w.varme?'Tål värme':'Magasin',w.mag,w.varme?t_(w.mag*w.takt,1)+' s':t_(w.mag)+' skott',Math.sqrt(w.mag/130),1],
 [w.varme?'Svalnar på':'Omladdning',w.ladda,t_(w.ladda,1)+' s',w.ladda/4.5,0],['Rekyl',w.rekyl,t_(w.rekyl*100)+' %',Math.sqrt(w.rekyl/7),0],['Smidighet',w.sikt,t_(w.sikt*100)+' %',w.sikt/2.2,1]]
function siffror(){
 const n=nr(v,plats),nuv=RADER(rakna(koda(v)));let ny=null;if(hover!=null&&hover!==v[n]){const w=n?v.slice():bytStomme(v,hover);w[n]=hover;ny=RADER(rakna(koda(w)))}
 $('.siffror').innerHTML=nuv.map((r,i)=>{let q=ny?.[i];if(q&&q[0]!==r[0]){r=q;q=null}const d=q?q[1]-r[1]:0,k=abs(d)<1e-6*abs(r[1])||!q?'':(d>0)===!!r[4]?'b':'s',a=klamp(r[3],.02,1)*100,b=q?klamp(q[3],.02,1)*100:a
  return '<div class="rad"><span>'+r[0]+'</span><em class="'+k+'">'+(k?q[2]:r[2])+'</em><u>'+(k?'<i class="'+k+'" style="width:'+max(a,b)+'%"></i>':'')+'<i style="width:'+min(a,b)+'%"></i></u></div>'}).join('')
 const w=rakna(koda(v)),e=[];if(w.brand)e.push('sätter eld');if(w.kedja)e.push('hoppar mellan mål');if(w.hela)e.push('läker');if(w.saft)e.push('ger fart och kraft');if(w.styr==='laser')e.push('följer lasern');if(w.styr==='fjarr')e.push('du styr raketen');if(w.sok)e.push('söker mål');if(w.barn)e.push(w.barn+' småbomber');if(w.tandare==='hand')e.push('du bestämmer när det smäller');if(w.tandare==='nara')e.push('blir en mina');if(w.huvud>2)e.push('enorm huvudskada')
 $('.extra').textContent=e.length?(e.join(', ')).replace(/^./,c=>c.toUpperCase()):''
}
function kopen(){
 const l=B.platser(),q=B.pris(egen,koda(v)),s=l[egen]
 $('.kop').innerHTML=l.map((s,i)=>'<button data-e="'+i+'" class="'+(i===egen?'pa':'')+'">'+(s?esc(s.namn):'Tom plats '+(i+1))+'</button>').join('')
 $('.valtop>em').textContent=q.pris?kr(q.pris):''
 const k=$('.stor');k.disabled=!q.kan;k.textContent=q.klar?(s&&s.namn!==namnet.trim()&&namnet.trim()?'Byt namn':'Klart!'):s?q.pris?'Bygg om · '+kr(q.pris):'Bygg om gratis':'Bygg · '+kr(q.pris);if(q.klar)k.disabled=!s||s.namn===namnet.trim()||!B.kr
 $('.info').textContent=q.varfor||(s&&!q.klar?'Du betalar bara mellanskillnaden.':'')
}

// ---------------------------------------------------------------- bilden: vapnet framför verktygsväggen
let lada=new T.Box3(),kanter={}
function byggScen(){
 R=new T.WebGLRenderer({canvas:duk,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.3;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
 scen=new T.Scene();scen.background=fond();kam=new T.PerspectiveCamera(30,1,.02,60);vagn=new T.Group();scen.add(vagn)
 // ljuset som speglas i metallen: ett rum med stora lampor i taket och ett varmt fönster
 const s=new T.Scene();s.background=new T.Color('#263335');const yta=(c,i,x,y,z,w,h,rx,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);s.add(m)}
 yta('#fff4e0',9,-1.5,4,0,1.1,7,PI/2,0);yta('#fff4e0',7,2.2,4,0,.8,7,PI/2,0);yta('#ffc27a',4,-6,1,2,3,3,0,PI/2);yta('#9fd0ff',2.6,6,1.5,-1,4,3,0,PI/2);yta('#1a2021',1,0,-3,0,14,14,PI/2,0)
 const pm=new T.PMREMGenerator(R);scen.environment=pm.fromScene(s,.03).texture;pm.dispose();scen.environmentIntensity=1.5
 const l=new T.DirectionalLight('#fff0d8',3.2);l.position.set(-2.2,3,1.6);l.castShadow=true;l.shadow.mapSize.set(2048,2048);Object.assign(l.shadow.camera,{left:-1.6,right:1.6,top:1.6,bottom:-1.6,near:.5,far:9});l.shadow.bias=-.0004;l.shadow.normalBias=.004;l.shadow.radius=5;scen.add(l)
 const k=new T.DirectionalLight('#8fc7ff',.9);k.position.set(3,1,-2);scen.add(k)
 const kant=(c,b)=>{const m=new T.MeshBasicMaterial({color:c,side:T.BackSide,toneMapped:false});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*'+b+';')};m.customProgramCacheKey=()=>'kant'+b;return m}
 kanter={vald:kant('#ff4a30','.0045'),pekad:kant('#ffdf9e','.0035')}
}
// bakgrunden: mörk repad plåt med röda stänk, ljusare bakom vapnet. Den står still när vapnet snurras
function fond(){
 const c=document.createElement('canvas');c.width=1600;c.height=1000;const x=c.getContext('2d'),g=x.createRadialGradient(800,520,60,800,520,950);g.addColorStop(0,'#5a4e45');g.addColorStop(.45,'#362e29');g.addColorStop(1,'#141110');x.fillStyle=g;x.fillRect(0,0,1600,1000)
 for(let i=0;i<900;i++){x.fillStyle=random()<.5?'#ffffff05':'#00000012';x.fillRect(random()*1600,random()*1000,20+random()*220,1+random()*3)}
 x.fillStyle='#8e1f1626';for(const [a,b,w,h] of [[-60,640,520,60],[1130,250,560,44],[1210,310,460,14],[-60,715,360,14]]){x.save();x.translate(a,b);x.rotate(-.16);x.fillRect(0,0,w,h);x.restore()}
 for(let i=0;i<150;i++){const X=random()*1600,Y=random()*1000,l=30+random()*190,u=-.5+random()*.35;x.strokeStyle=i%6?'#e8d6b414':'#c8382a40';x.lineWidth=.6+random()*1.6;x.beginPath();x.moveTo(X,Y);x.lineTo(X+cos(u)*l,Y+sin(u)*l);x.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function nyModell(ny){
 const forr=spar_;if(modell){vagn.remove(modell);modell.userData.kasta()}
 modell=byggModell(koda(v),{fin:true,delat:true});vagn.add(modell);delar={};for(const m of modell.children)delar[m.name]={m,k:0,hem:m.userData.hem};modell.updateMatrixWorld(true);lada.setFromObject(modell)
 for(const id in delar)for(const s in kanter){const k=new T.Mesh(delar[id].m.geometry,kanter[s]);k.frustumCulled=false;k.visible=false;k.raycast=()=>{};delar[id].m.add(k);delar[id][s]=k}
 if(ny)platser(v).forEach((p,i)=>{const d=delar[['gang','holje','tandare'].includes(p.id)&&v[0]===1?'verkan':p.id];if(d&&(forr[0]!==v[0]?i:forr[i]!==v[i]))d.k=1});spar_=v.slice()
}
// åt vilket håll varje del åker när man plockar isär vapnet
const UT={stomme:[0,0,0],pipa:[0,0,.22],sikte:[0,.17,0],magasin:[0,-.2,.04],kolv:[0,0,-.22],laddning:[-.12,.17,-.16],verkan:[-.16,-.2,.12],gang:[0,-.2,.16],avtryck:[.2,-.12,-.05],pynt:[0,.2,.12]}
let duW=0,duH=0
function storlek(tvinga){
 const W=innerWidth,H=innerHeight,pr=min(2,devicePixelRatio||1);if(!tvinga&&W===duW&&H===duH&&R.getPixelRatio()===pr)return
 duW=W;duH=H;R.setPixelRatio(pr);R.setSize(W,H,false);kam.aspect=W/H;kam.updateProjectionMatrix()
}
const skarm=V()
const snurra=(m,dt,f)=>{if(m.userData.snurr)m.userData.snurr.rotation.z+=dt*f;const p=m.userData.pynt;if(p)p.rotation.y+=dt*(vilken(v,'pynt')===4?3+f*2:.9)}
const natFor=p=>v[0]===1&&['gang','holje','tandare'].includes(p)?'verkan':p   // raketens banan, hölje och tändare sitter i själva raketen
// vilken del ligger under pekaren? Små delar får lite extra marginal, så att man träffar dem med fingret
const stralen=new T.Raycaster(),ndc=new T.Vector2()
function under(X,Y,marg=16){
 if(!modell)return null;stralen.setFromCamera(ndc.set(X/duW*2-1,1-Y/duH*2),kam);const t=stralen.intersectObjects(Object.values(delar).map(d=>d.m),false)[0],id=t?.object.name||null;if(id&&id!=='stomme')return id
 if(id&&isar<.1){const K=val(v,'storlek').k;if(t.point.y<0&&t.point.z<.12*K)return 'avtryck'}
 let b=null,l=marg;const m=$('.mitt').getBoundingClientRect();for(const s in skyltar){const q=skyltar[s];if(q.x==null)continue;const d=hypot(q.X+m.left-X,q.Y+m.top-Y);if(d<l){l=d;b=s}}return b||id
}
function tryck(X,Y){const p=under(X,Y,matchMedia('(pointer:coarse)').matches?26:16);if(p)valjPlats(p);else if(uppe)GOR.klar()}
const horn=V()
function rita(dt){
 storlek();if(!drar){if(vridMal!=null){vrid+=(vridMal-vrid)*(1-exp(-dt*7));if(abs(vridMal-vrid)<.004)vridMal=null}vrid+=dVrid*dt*60;dVrid*=exp(-dt*3);if(abs(dVrid)<1e-5)dVrid=0}
 isar+=(isarMal-isar)*(1-exp(-dt*7));const F=fasten(v)
 for(const id in delar){const d=delar[id],u=UT[id];d.k=max(0,d.k-dt*3.6);const q=isar+(d.k*d.k)*.75;d.m.position.set(d.hem.x+u[0]*q,d.hem.y+u[1]*q,d.hem.z+u[2]*q)}snurra(modell,dt,1.2)
 // hela vapnet ska alltid synas mitt i rutan, med plats för skyltarna över och under
 const K=val(v,'storlek').k,m=$('.mitt').getBoundingClientRect(),z=lada.getSize(horn),tan=Math.tan(kam.fov*PI/360),lang=z.z*(1+isar*.5),hojd=z.y*(1+isar*1.1),luft=min(130,m.height*(uppe&&duH<=480?.2:.42))
 const A=(max(lang/2/(tan*max(80,m.width-50)/duH),hojd/2/(tan*max(60,m.height-luft)/duH))*1.05+z.x/2)*(1.16-.1*min(1.6,K))*zoom
 if(mitt.lengthSq()===0){lada.getCenter(mitt);avst=A}mitt.lerp(lada.getCenter(horn),1-exp(-dt*6));avst+=(A-avst)*(1-exp(-dt*6))
 const y=vrid-PI/2,c=cos(lut);kam.position.set(mitt.x+sin(y)*c*avst,mitt.y+sin(lut)*avst,mitt.z+cos(y)*c*avst);kam.lookAt(mitt)
 kam.setViewOffset(duW,duH,duW/2-(m.left+m.width/2),duH/2-(m.top+m.height/2),duW,duH);kam.updateMatrixWorld()
 const n=V(sin(y),0,cos(y)),sol=scen.children.find(o=>o.castShadow&&o.isLight);sol.position.set(n.x*2.6-cos(y)*1.5,3,n.z*2.6+sin(y)*1.5).add(mitt);sol.target.position.copy(mitt);sol.target.updateMatrixWorld()
 if(mus&&!drar){pekad=under(mus[0],mus[1]);duk.classList.toggle('del',!!pekad)}
 const vald=uppe?natFor(plats):null,pek=pekad&&natFor(pekad);for(const id in delar){delar[id].vald.visible=id===vald&&id!=='stomme';delar[id].pekad.visible=id===pek&&id!==vald}
 if(valT&&!--valT)valBilder()
 R.render(scen,kam);stallSkyltar(F,m,K,dt)
}
// skyltarna följer sina delar när vapnet snurrar: en rad över vapnet och en under, sorterade så att de aldrig täcker varandra
function stallSkyltar(F,m,K,dt){
 let topp=1e9,bott=-1e9;for(let i=0;i<8;i++){horn.set(i&1?lada.max.x:lada.min.x,i&2?lada.max.y+.17*isar*K:lada.min.y-.2*isar*K,i&4?lada.max.z:lada.min.z).project(kam);const Y=(1-horn.y)/2*duH-m.top;topp=min(topp,Y);bott=max(bott,Y)}
 for(const rad of [0,1]){
  const l=[];for(const id in skyltar){const s=skyltar[id];if(s.e.hidden||UNDER.includes(id)!==!!rad)continue;const u=UT[id];if(id==='avtryck')horn.set(0,-.012*K,.055*K);else horn.fromArray(F[id]);horn.set(horn.x+u[0]*isar*K,horn.y+u[1]*isar*K,horn.z+u[2]*isar*K).project(kam);s.X=(horn.x+1)/2*duW-m.left;s.Y=(1-horn.y)/2*duH-m.top;s.w=s.e.offsetWidth;s.h=s.e.offsetHeight;l.push(s)}
  if(!l.length)continue;l.sort((a,b)=>a.X-b.X)
  const h=l[0].h,mel=8,W=m.width,kant=10,full=l.reduce((q,s)=>q+s.w+mel,0)>W-2*kant,vagar=full?[l.filter((_,i)=>i%2===0),l.filter((_,i)=>i%2)]:[l]
  vagar.forEach((r,niva)=>{let x=kant;for(const s of r){s.mx=max(x,s.X-s.w/2);x=s.mx+s.w+mel}x=W-kant;for(let i=r.length;i--;){const s=r[i];s.mx=max(kant,min(s.mx,x-s.w));x=s.mx-mel}
   const steg=niva*(h+6),my=rad?min(m.height-h-6-(vagar.length-1-niva)*(h+6),bott+22+steg):max(6+(vagar.length-1-niva)*(h+6),topp-22-h-steg)
   for(const s of r){if(s.x==null){s.x=s.mx;s.y=my}else{const f=1-exp(-dt*14);s.x+=(s.mx-s.x)*f;s.y+=(my-s.y)*f}}})
  for(const s of l){s.e.style.transform='translate('+s.x.toFixed(1)+'px,'+s.y.toFixed(1)+'px)';const [li,ci]=s.g.children,a=klamp(s.X,s.x+8,s.x+s.w-8),b=rad?s.y:s.y+s.h;li.setAttribute('x1',a);li.setAttribute('y1',b);li.setAttribute('x2',s.X);li.setAttribute('y2',s.Y);ci.setAttribute('cx',s.X);ci.setAttribute('cy',s.Y)
   const id=s.e.dataset.p;s.g.classList.toggle('pa',uppe&&id===plats);s.e.classList.toggle('pek_',id===pekad)}}
}

// ---------------------------------------------------------------- skjutbanan: samma skott, avtryckare och rekyl som i spelet
const LAGE=[[-3,10],[2.4,17],[-6,31],[-7.4,32.5],[-5,33.4],[-6.6,35],[6,50],[-2,80],[9,120],[-14,180],[4,260]],LADOR=[[-6,25,8,2.6,.5],[4.6,14,1.3,1.3,1.3],[5.7,14.6,1.2,1.2,1.2],[5.1,14.2,1.2,1.2,1.2,1.3],[-8.5,14,.5,3,6],[10,30,.5,3.4,14]]
function startaBana(){
 if(bana)return
 const s=new T.Scene(),L=c=>new T.MeshLambertMaterial({color:c}),w=rakna(koda(v)),bit=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);s.add(o);return o}
 s.background=new T.Color('#a9cbd3');s.fog=new T.Fog('#a9cbd3',160,520);s.environment=scen.environment;s.environmentIntensity=.6;s.add(new T.HemisphereLight('#eaf6ff','#6d6a45',2.1));const sol=new T.DirectionalLight('#fff0d0',2.4);sol.position.set(-30,50,20);s.add(sol)
 const mark=bit(new T.PlaneGeometry(700,900),L('#6f8a45'),0,0,-300);mark.rotation.x=-PI/2;const stig=bit(new T.PlaneGeometry(26,420),L('#b79f6e'),0,.01,-190);stig.rotation.x=-PI/2;bit(new T.BoxGeometry(60,9,8),L('#7c6a45'),0,4,-300)
 bit(new T.BoxGeometry(4,.09,.7),L('#8d5a30'),0,1.02,-.95);for(const x of [-1.8,1.8])bit(new T.BoxGeometry(.1,1,.6),L('#6d4424'),x,.5,-.95)
 const lador=LADOR.map(([x,d,b,h,t,y=0],i)=>{bit(new T.BoxGeometry(b,h,t),L(i===0||i>3?'#9b4a36':'#a87b45'),x,y+h/2,-d);return {x0:x-b/2,x1:x+b/2,y0:y,y1:y+h,z0:-d-t/2,z1:-d+t/2}})
 const stam=new T.InstancedMesh(new T.CylinderGeometry(.22,.34,5,7),L('#6b4a30'),90),krona=new T.InstancedMesh(new T.ConeGeometry(2.6,9,8),L('#3b6240'),90),M=new T.Matrix4();for(let i=0;i<90;i++){const x=(i%2?-1:1)*(18+((i*37)%50)),z=-4-i*3.7,h=.8+((i*53)%10)/14;stam.setMatrixAt(i,M.makeTranslation(x,2,z));krona.setMatrixAt(i,M.makeScale(h,h,h).setPosition(x,2+5*h,z))}s.add(stam,krona)
 // figurerna: kropp och huvud i plåt, som fälls när livet är slut
 const mal=LAGE.map(([x,d],i)=>{const g=new T.Group(),k=new T.Mesh(new T.BoxGeometry(.56,.95,.05),L(i%2?'#d9512c':'#efe7d2')),h=new T.Mesh(new T.CylinderGeometry(.17,.17,.05,24).rotateX(PI/2),k.material),r=new T.Mesh(new T.RingGeometry(.1,.17,24),L('#22302f'));k.position.y=1.0;h.position.y=1.68;r.position.set(0,1.1,.03)
  const p=new T.Mesh(new T.BoxGeometry(.08,.55,.08),L('#4a3a2a'));p.position.y=.27;g.add(k,h,r,p);g.position.set(x,0,-d);s.add(g)
  if(i<3||i>5){const c=document.createElement('canvas');c.width=128;c.height=64;const q=c.getContext('2d');q.fillStyle='#22302f';q.fillRect(0,0,128,64);q.fillStyle='#fff';q.font='bold 44px Arial';q.textAlign='center';q.fillText(d+' m',64,48);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const sk=new T.Sprite(new T.SpriteMaterial({map:t,fog:false})),st=max(.7,d/30);sk.scale.set(1*st,.5*st,1);sk.position.set(0,2.15+.3*st,0);g.add(sk)}
  return {nr:i,g,x,d,vx:0,vy:0,hp:100,fall:0,brand:0,fas:i*1.7,ror:i%4===1,saft:0}})
 const kam2=new T.PerspectiveCamera(62,1,.02,900);kam2.rotation.order='YXZ';s.add(kam2);const hall=new T.Group();kam2.add(hall);const vap=byggModell(koda(v),{fin:true});vap.rotation.y=PI;hall.add(vap)
 const bloss=new T.PointLight(w.c,0,8,1.5);kam2.add(bloss)
 const b=bana={s,kam:kam2,vap,hall,w,mal,lador,bloss,mek:mekanik(),a:0,p:0,sk:0,sikte:false,ned:false,kn:false,duk:false,am:w.mag,ladd:0,spark:0,sparkP:0,tal:[],skott:0,traff:0,skada:0,t0:0,sistSkott:0,spana:new Map(),fart:V(),pos:V(),snurr:1}
 b.motor=motor(banVarld(b));b.marken=marken_||=marken($('.skjut'))
 rot.classList.add('bana');$('.skjut').hidden=false;if(!matchMedia('(pointer:coarse)').matches)try{const r=duk.requestPointerLock();r?.catch?.(()=>{})}catch{}
}
// världen som skotten flyger i: marken, lådorna, vallen längst bort och figurerna
function banVarld(b){
 const o=b.lador,golv=(x,z,y=1e9)=>{let g=0;for(const l of o)if(x>l.x0&&x<l.x1&&z>l.z0&&z<l.z1&&l.y1<=y+.05)g=max(g,l.y1);return g}
 return {scen:()=>b.s,golv,mal:()=>malet(b),plats:q=>q==='jag'?[b.pos.x,b.pos.y+.2,b.pos.z]:q.nr!=null&&b.mal[q.nr]?.hp>0?[b.mal[q.nr].g.position.x,b.mal[q.nr].g.position.y,b.mal[q.nr].g.position.z]:null,
  stral(p,d,langst,start=0,tj=0){let r={t:langst,sort:'luft'};const m=t=>{if(t>=start&&t<r.t)r={t,sort:'mur'}};if(d.y<0)m(max(0,(.0-p.y)/d.y));if(d.z<0&&p.y+d.y*(-296-p.z)/d.z<8.5)m((-296-p.z)/d.z)
   for(const l of o){let a=-1e9,e=1e9;for(const [q,v,n,x] of [[p.x,d.x,l.x0,l.x1],[p.y,d.y,l.y0,l.y1],[p.z,d.z,l.z0,l.z1]]){if(abs(v)<1e-9){if(q<n||q>x){a=1e9;break}continue}const i=(n-q)/v,j=(x-q)/v;a=max(a,min(i,j));e=min(e,max(i,j))}if(a<=e&&e>0)m(max(0,a))}
   for(const f of b.mal){if(f.hp<=0)continue;const g=f.g.position,t=d.x*(g.x-p.x)+d.z*(g.z-p.z),l=d.x*d.x+d.z*d.z||1e-9,u=max(0,t/l);if(u<start||u>=r.t)continue;const y=p.y+d.y*u-g.y,x=hypot(p.x+d.x*u-g.x,p.z+d.z*u-g.z);if(hypot(x,y-1.68)<.17+tj)r={t:u,sort:'figur',nr:f.nr,huvud:true};else if(x<.28+tj&&y>.3-tj&&y<1.48+tj)r={t:u,sort:'figur',nr:f.nr}}
   return r},
  vand(p,d){const e=d.clone();for(const l of o){if(p.x<l.x0-.2||p.x>l.x1+.2||p.y>l.y1+.2||p.y<l.y0-.2||p.z<l.z0-.2||p.z>l.z1+.2)continue;const q=[[abs(p.x-l.x0),'x',-1],[abs(p.x-l.x1),'x',1],[abs(p.z-l.z0),'z',-1],[abs(p.z-l.z1),'z',1],[abs(p.y-l.y1),'y',1]].sort((a,b)=>a[0]-b[0])[0];e[q[1]]=q[2]*abs(e[q[1]]);return e}if(p.z<-295)e.z=abs(e.z);else e.y=abs(e.y);return e},
  nara(x,y,z,m,f){for(const q of b.mal){const g=q.g.position;if(q.hp>0&&hypot(g.x-x,g.z-z)<m&&abs(g.y+1-y)<m+1)f({sort:'figur',nr:q.nr},g.x,g.y,g.z)}},
  ge(w,q,k,d,i={}){const m=b.mal[q.nr];if(!m||m.hp<=0)return;b.traffade=nu();const g=m.g.position;if(w.snall){tal(b,V(g.x,1.9,g.z),'+'+round(w.skada*k),false,'pl');m.hp=min(200,m.hp+w.skada*k);m.saft=w.saft?8:m.saft;return}
   ge(b,m,w.skada*k,V(g.x,i.huvud?1.9:1.45,g.z),i.huvud);if(w.brand&&!i.ren)m.brand=3,m.brandS=w.skada*k*w.brand/3;if(i.knuff&&w.r){m.vx+=i.knuff[0]*.7;m.vy=i.knuff[1];m.vz=(m.vz||0)+i.knuff[2]*.7}},
  sjalv(w,p,r,k){const x=b.pos.x-p.x,y=b.pos.y+.9-p.y,z=b.pos.z-p.z,l=hypot(x,y,z);if(l>r)return;const u=1-l/r;if(w.snall){sag(b,w.hela?'Du läkte dig själv':'Saft! Du är snabbare och starkare');return}
   b.fart.add(V(x/(l||1)*5*u,(4+5*u)*(w.stot?1.7:1),z/(l||1)*5*u));sag(b,'Aj! '+round(w.skada*k*.45*(.35+.65*u)*(w.stot?.25:1))+' skada på dig själv')},
  ljud:(sort,p,w,r)=>B.ljud?.(sort,hypot(p.x-b.pos.x,p.z-b.pos.z),w,r)}
}
const sag=(b,t)=>{b.sager=[t,nu()+2200]}
// dit kameran pekar, för laserstyrning och för raketen man åker med
function malet(b){const d=V(0,0,-1).applyQuaternion(b.kam.quaternion),s=b.motor.aker();if(s)return s.x.clone().addScaledVector(d,30);const t=b.varldT??=banVarld(b),r=t.stral(b.kam.position,d,250,.5);return b.kam.position.clone().addScaledVector(d,max(4,r.t))}
function slutaBana(){
 if(!bana)return;const b=bana;bana=null;b.motor.rensa();for(const t of b.tal)t.e.remove();marken_?.([],b.kam);b.s.traverse(o=>{if(o.isMesh||o.isSprite){if(!o.isSprite)o.geometry.dispose();if(o.material?.map)o.material.map.dispose()}});rot.classList.remove('bana');$('.skjut').hidden=true;if(document.pointerLockElement===duk)document.exitPointerLock();duW=0;valT=RUTA.includes(plats)||RITAD.includes(plats)?0:2
}
let marken_=null
function banaKnappar(){
 duk.addEventListener('mousedown',e=>{if(!bana||matchMedia('(pointer:coarse)').matches)return;if(document.pointerLockElement!==duk)try{const r=duk.requestPointerLock();r?.catch?.(()=>{})}catch{}if(e.button===2)bana.sikte=true;if(e.button===0){bana.ned=bana.kn=true}})
 addEventListener('mouseup',e=>{if(!bana)return;if(e.button===2)bana.sikte=false;if(e.button===0)bana.ned=false},true)
 addEventListener('mousemove',e=>{if(!bana||!(document.pointerLockElement===duk||e.target===duk))return;const k=.0022*bana.kam.fov/62;bana.a-=e.movementX*k;bana.p=klamp(bana.p-e.movementY*k,-1.3,1.2)},true)
 // pekskärm: dra för att sikta, knapparna skjuter och zoomar
 let fing=null;duk.addEventListener('pointerdown',e=>{if(bana&&e.pointerType!=='mouse')fing=[e.pointerId,e.clientX,e.clientY]});duk.addEventListener('pointermove',e=>{if(!bana||!fing||fing[0]!==e.pointerId)return;const k=.005*bana.kam.fov/62;bana.a-=(e.clientX-fing[1])*k;bana.p=klamp(bana.p-(e.clientY-fing[2])*k,-1.3,1.2);fing=[e.pointerId,e.clientX,e.clientY]});for(const n of ['pointerup','pointercancel'])duk.addEventListener(n,()=>{fing=null})
 const pk=$('.pek');for(const n of ['pointerdown','pointerup','pointercancel'])pk.addEventListener(n,e=>{const g=e.target.dataset.t;if(!g||!bana)return;const ner=n==='pointerdown';e.preventDefault();if(g==='skjut'){bana.ned=ner;if(ner)bana.kn=true}else if(ner)bana.sikte=!bana.sikte})
 document.addEventListener('pointerlockchange',()=>{if(bana&&document.pointerLockElement!==duk&&nu()-bana.last0>300)slutaBana();else if(bana)bana.last0=nu()})
}
function tal(b,p,n,hv,kl=''){const e=document.createElement('div');e.className='tal'+(hv?' hv':'')+(kl?' '+kl:'');e.textContent=typeof n==='string'?n:round(n)||'<1';$('.skjut').append(e);b.tal.push({e,p:p.clone(),t:0});if(b.tal.length>30)b.tal.shift().e.remove()}
function ge(b,m,n,p,hv){if(m.hp<=0)return;m.hp-=n;b.skada+=n;tal(b,p,n,hv);if(m.hp<=0){m.fall=.01;pling(330)}}
function banaTick(dt){
 const b=bana,w=b.w,t=nu(),M=b.motor;storlek();b.kam.aspect=duW/duH
 // smällar kastar en i luften, och avgasröret knuffar en framåt
 b.fart.y-=9.81*dt;b.pos.addScaledVector(b.fart,dt);if(b.pos.y<=0){b.pos.y=0;b.fart.y=0;const f=exp(-dt*5);b.fart.x*=f;b.fart.z*=f;if(t-b.sistSkott>1500)b.pos.multiplyScalar(exp(-dt*2.5))}
 b.sk+=((b.sikte&&!b.ladd?1:0)-b.sk)*(1-exp(-dt*12*w.sikt));b.kam.fov=62+(w.zoom-62)*b.sk
 b.spark*=exp(-dt*9);b.sparkP*=exp(-dt*5);const aker=M.aker();if(aker)b.kam.fov=78;b.kam.updateProjectionMatrix()
 const svaj=(w.kik?.0022:.0012)*b.sk;b.kam.rotation.y=b.a+sin(t*.0011)*svaj;b.kam.rotation.x=b.p+(aker?0:b.sparkP+cos(t*.0017)*svaj)
 b.kam.position.set(b.pos.x,b.pos.y+(b.duk?1.05:1.62),b.pos.z);b.kam.updateMatrixWorld();if(aker){const d=V(0,0,-1).applyQuaternion(b.kam.quaternion);b.kam.position.copy(aker.x).addScaledVector(d,-1.7).add(V(0,.45,0));b.kam.updateMatrixWorld()}
 if(b.ladd&&t>=b.ladd){if(w.styck&&b.am<w.mag-1){b.am++;b.ladd=t+w.ladda*1000/w.mag*1.25;klick(520)}else{b.ladd=0;b.am=w.mag;klick(640)}}
 if(w.varme&&!b.ladd&&t-b.sistSkott>450)b.am=min(w.mag,b.am+dt*w.mag/w.ladda*.7)
 const kik=!!w.kik&&b.sk>.85&&!aker;b.hall.visible=!kik&&!aker;const K=val(v,'storlek').k,F=fasten(v).sikte[1]+.004,gun=w.kik?b.sk*.6:b.sk,nerat=w.sort==='raket'?.1:0;b.hall.scale.setScalar(1/(1+(K-1)*.35));b.hall.position.set((.21+nerat*.6)*(1-gun),-(.2+nerat)*(1-gun)-F*gun+(b.ladd?-.14:0),-.46-nerat*.9*(1-gun)+.06*gun+b.spark*.5);b.hall.rotation.set(b.spark*.7-(b.ladd?.5:0),0,0)
 b.snurr+=((b.ned?16:.6)-b.snurr)*(1-exp(-dt*4));snurra(b.vap,dt,b.snurr)
 const ned=(b.ned||b.kn)&&(!b.ladd||w.styck&&b.am>=1);b.kn=false;if(b.ladd&&ned)b.ladd=0
 if(!b.ladd&&b.am<1&&t-b.sistSkott>300&&!M.live()&&!aker&&!b.mek.upp){b.ladd=t+(w.styck?w.ladda*1000/w.mag*1.25:w.ladda*1000);if(w.styck)b.am=0}
 const k=b.ladd&&!M.live()?0:b.mek.tick(w,ned,t,dt,Math.floor(b.am),M.live());if(b.mek.tand)M.tand()
 if(k&&!b.ladd&&b.am>=1){const n=min(b.mek.antal,Math.floor(b.am));b.am-=n;b.sistSkott=t;if(!b.t0)b.t0=t;const st=b.vap.localToWorld(V(0,b.vap.userData.hojd/K,b.vap.userData.mynning/K));if(kik)st.set(0,-.08,-.6).applyMatrix4(b.kam.matrixWorld)
  const sp=w.sprid*(b.sk>.7?.45:1)*(b.duk?.7:1);b.traffade=0;for(let i=0;i<n;i++){b.skott++;M.skjut({w,o:b.kam.position.clone(),q:b.kam.quaternion,m:st,k,spr:sp+(n>1?.035:0),start:.6,fro:b.skott})}
  if(b.traffade)b.traff+=n
  const rk=(.006+w.skada*w.kulor*.0004)*w.rekyl*(w.auto?.55:1)*(b.duk?.7:1)*Math.sqrt(k);b.spark=min(.25,.02+rk*1.6);b.sparkP+=min(.14,rk*1.4);b.a+=(random()-.5)*rk*.4;b.bloss.intensity=9;B.pang?.(w,k)
  if(w.avgas){const d=V(0,0,-1).applyQuaternion(b.kam.quaternion);b.fart.addScaledVector(d,min(9,1.2+w.takt*7)).y+=min(4,w.takt*4)}}
 b.bloss.intensity*=exp(-dt*30);b.bloss.position.set(.1,-.05,-1);M.tick(dt)
 for(const m of b.mal){const g=m.g.position;m.fas+=dt;m.vx=(m.vx||0);m.vz=m.vz||0;if(g.y>0||m.vy>0){m.vy-=11*dt;g.y=max(0,g.y+m.vy*dt)}g.x+=m.vx*dt;g.z+=m.vz*dt;const f=exp(-dt*(g.y>0?.6:7));m.vx*=f;m.vz*=f;const X=m.x+(m.ror?sin(m.fas*(m.saft>0?3:.9))*2.4:0);if(!(g.y>0)&&m.hp>0){const q=1-exp(-dt*1.6);g.x+=(X-g.x)*q;g.z+=(-m.d-g.z)*q}m.saft-=dt
  if(m.brand>0&&m.hp>0){const f=Math.ceil(m.brand);m.brand-=dt;if(Math.ceil(m.brand)<f)ge(b,m,m.brandS,V(g.x,1.4,g.z))}
  if(m.hp<=0){m.fall+=dt;m.g.rotation.x=-min(PI/2,m.fall*6);if(m.fall>2.2){m.hp=100;m.fall=0;m.brand=0;m.g.rotation.x=0;g.set(m.x,0,-m.d);m.vx=m.vy=m.vz=0}}}
 // siktena som visar mer än ögat ser
 const lista=[];if(b.sk>.6&&(w.spana||w.rontgen||w.bio))for(const m of b.mal){if(m.hp<=0)continue;const g=m.g.position;skarm.set(g.x,g.y+1.1,g.z).project(b.kam);const nara=skarm.z<1&&hypot(skarm.x*b.kam.aspect,skarm.y)<.16;if(w.spana&&nara)b.spana.set(m.nr,t+10000);if(w.rontgen&&m.d<130||w.bio)lista.push({x:g.x,y:g.y,z:g.z,sort:w.bio?'bio':'rontgen',liv:w.bio?m.hp:null})}
 for(const [n,u] of b.spana){const m=b.mal[n];if(u<t||m.hp<=0){b.spana.delete(n);continue}lista.push({x:m.g.position.x,y:m.g.position.y,z:m.g.position.z,sort:'spana',namn:m.d+' m'})}
 R.render(b.s,b.kam);b.marken(lista,b.kam,duW,duH)
 b.tal=b.tal.filter(q=>{q.t+=dt;skarm.copy(q.p).project(b.kam);q.e.style.left=(skarm.x+1)/2*duW+'px';q.e.style.top=(1-skarm.y)/2*duH-q.t*60-14+'px';q.e.style.opacity=1-q.t;if(q.t<1&&skarm.z<1)return true;q.e.remove();return false})
 const g=round(5+w.sprid*duH*.6*(1-.7*b.sk)+b.spark*90),h=t-(b.traffade||-1e9)<140?'#ff5a45':'#fff';$('.kors').hidden=kik;$('.kors').innerHTML=[[-1,-g-9,2,9],[-1,g,2,9],[-g-9,-1,9,2],[g,-1,9,2]].map(q=>'<i style="left:'+q[0]+'px;top:'+q[1]+'px;width:'+q[2]+'px;height:'+q[3]+'px;background:'+h+'"></i>').join('');$('.kik').hidden=!kik
 $('.upp').hidden=!(b.mek.upp||w.snurr&&b.mek.snurr>.02);$('.upp i').style.width=(b.mek.upp||b.mek.snurr)*100+'%'
 $('.am').innerHTML=(w.varme?b.ladd?'svalnar':round((1-b.am/w.mag)*100)+'° varm':b.ladd&&!w.styck?'laddar':Math.floor(b.am)+' / '+w.mag)+'<small>'+esc(namnet||w.n)+'</small>'
 $('.res').innerHTML=b.sager&&b.sager[1]>t?esc(b.sager[0]):M.live()?(w.salva||w.laddskott?'Klicka för att spränga':'Släpp för att spränga'):aker?'Styr raketen med musen':b.skott?(w.fart?b.skott+' skott':b.traff+' av '+b.skott+' skott träffade')+'<br>'+round(b.skada)+' skada'+(b.t0&&t-b.t0>1500?' · '+round(b.skada/((t-b.t0)/1000))+' per sekund':''):'Skjut på figurerna'
}

// ---------------------------------------------------------------- ljuden, öppna och stänga
const klick=f=>B.klack?.(f),pling=f=>{klick(f);setTimeout(()=>klick(f*1.5),70)}
function knapp(e){
 if(!oppen)return;e.stopImmediatePropagation();const skriver=e.target?.closest?.('input')
 if(e.type==='keyup')return
 if(bana){if(e.code==='Escape'){slutaBana();e.preventDefault()}if(e.repeat)return;if(e.code==='KeyR'&&!bana.ladd&&bana.am<bana.w.mag){bana.ladd=nu()+bana.w.ladda*1000*(bana.w.styck?1.25/bana.w.mag:1);klick(420)}if(e.code==='KeyZ')bana.duk=!bana.duk;if(e.code==='Space'||e.code==='Tab')e.preventDefault();return}
 if(e.code==='Escape'){if(!$('.lista').hidden)$('.lista').hidden=true;else if(uppe)GOR.klar();else stang();e.preventDefault();return}
 if(skriver){if(e.code==='Enter')e.target.blur();return}
 const l=platser(v),i=nr(v,plats),n=l[i].val.length
 if(e.code==='ArrowUp'||e.code==='ArrowDown'){valjPlats(l[(i+(e.code==='ArrowDown'?1:-1)+l.length)%l.length].id);e.preventDefault()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){if(!uppe)valjPlats(plats);satt((v[i]+(e.code==='ArrowRight'?1:-1)+n)%n);e.preventDefault()}
 if(e.code==='KeyA'||e.code==='KeyD'){vridMal=(vridMal??vrid)+(e.code==='KeyD'?.5:-.5);dVrid=0;e.preventDefault()}
}
function stang(){if(!oppen)return;slutaBana();oppen=false;rot.hidden=true;B.stangd?.()}
// b = {kr() eller null, platser(), pris(plats,kod), kop(plats,kod,namn), pang(w,k), klack(hz), ljud(sort,avstånd,w,r), stangd()}
export function oppna(b){
 B=b;if(!rot){byggRot();byggScen();banaKnappar();addEventListener('keydown',knapp,true);addEventListener('keyup',knapp,true)}
 las();oppen=true;rot.hidden=false;$('.lista').hidden=true;const l=B.platser(),i=l.findIndex(Boolean);egen=max(0,i);if(i>=0){v=avkoda(l[i].kod);namnet=l[i].namn}else{v=FORSLAG[0][1].slice();namnet=FORSLAG[0][0]}
 plats='stomme';uppe=false;hover=pekad=mus=null;vrid=-.2;vridMal=null;dVrid=0;lut=.1;zoom=1;mitt.set(0,0,0);nyModell();allt();sist=nu()
}
export const SMEDJA=globalThis.KVSMEDJA={oppna,stang,get oppen(){return oppen},frame(){const t=nu(),dt=min(.05,(t-sist)/1000);sist=t;if(oppen)bana?banaTick(dt):rita(dt)},
 _test:{get v(){return v},set v(q){v=q;if(nr(v,plats)<0)plats='stomme';namnet=rakna(koda(v)).n;nyModell();allt()},satt,valjPlats,under,skyltar,get vrid(){return vrid},set vrid(q){vrid=q;vridMal=null;dVrid=0},get plats(){return uppe?plats:null},get bana(){return bana},startaBana,slutaBana}}
