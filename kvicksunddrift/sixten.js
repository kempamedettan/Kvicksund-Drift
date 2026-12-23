// SPOILERVARNING (Filip 0.197): här ligger hela lösningen på mysteriet med brovakten Sixten. Vill du lösa det själv i spelet, läs inte vidare!
//
//
//
//
//
//
//
//
//
//
//
// Den som gick under bron: ett mysterium i steg, med ett achievement (ACH i game.js) vars text alltid är den senaste ledtråden.
//  0 loggboken i brotornet → 1 gravstenen i Tumbo → 2 märket på skolans gavel (syns bara i billyktor) → 3 telefonkiosken vid Grillen
//  → 4 kartan i anteckningsboken (fyra bitar som ska vridas rätt) → 5 luckan på Gösholmen (fyra siffror) → 6 bandet i bunkern
//  → 7 skeppsklockan på Piren (K i morse) → 8 Sixtens inköpslista → 9 brevet till Maj-Britt → 10 turen under bron → 11 klart. Slår man K igen kommer ubåten.
// Hur långt man har kommit är eget för var och en och sparas i kvd.sixten. Koden är olika för olika spelare.
// Ubåten är gemensam: värden bestämmer t0 (den går upp), t1 (turen börjar) och td (den dyker), och skickar dem i worldState (sx i world.js).
// Den som står på däcket skickar var (ub i myState). Ubåtens egna mått: f framåt, r åt styrbord, y uppåt från vattnet.
import * as T from './three.js'
import {slaIhop} from './gote.js'
import {GAS_WALK,GAS_BRIDGE,GAS_PATHS} from './platser-data.js'
const {PI,sin,cos,min,max,abs,hypot,atan2,floor,round,exp,random}=Math
const klam=(v,a,b)=>min(b,max(a,v)),mjuk=k=>{k=klam(k,0,1);return k*k*(3-2*k)},vinkel=v=>atan2(sin(v),cos(v))
const duk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}

// ---------------------------------------------------------------- siffrorna
const PENGAR=2000                                      // Sixtens tack, i kronor
const TIPS_EFTER=480                                   // sekunder på samma steg innan ledtråden blir tydligare
const TORN={u:4.55,v:4.05,hyg:[5.69,3.62]}             // loggboken i kontrollrummet (tornets mått, se brotorn.js)
const GRAV=[1112.2,2702.6]
const KIOSK=[-243.5,-1021.5,-.55]                      // telefonkiosken: x, z och åt vilket håll dörren vetter
const LUCKA=[-1083,-712]
const KLOCKA=[37.4,-241.2]                             // skeppsklockan på betongen vid Piren
const LADA=[68.6,-233.4],BANK=[68.3,-238.7,2.6],BUR=[-1.7,.1]   // brevlådan och bänken vid gula huset, och var Börje står i bunkern
const HEMMA=[66.5,-237.5,2.6]                           // Maj-Britt vid gula huset: x, z och vart hon tittar
const KAJ=[33.2,-246.6,-.806],LAND=[38.8,-242.4]       // ubåten vid Piren, och där man kliver iland
const RX=560,RZ=6400,RU=4.6,RV=3.3,RH=2.55             // bunkern ligger utanför kartan, som klubben och lägenheterna
const DACK=.74,PLATSER=4,UPPE=17,TUR=84                // däckets höjd, hur många som får plats, sekunder tills den är uppe, turens längd
const BAN=[[33.2,-246.6],[40,-254],[38,-266],[24,-269],[10,-265],[-15.4,-256],[-45,-245],[-76,-240],[-98,-252],[-100,-272],[-84,-282],[-66,-268],[-45,-248],[-15.4,-257],[8,-262],[22,-257],[33.2,-246.6]]
const VARA=['bulle','pizza','energi','kex']
const TYDNING=['Spiralen','Triangeln med ögat','Blixten','Rutnätet']
const LASORDN=[2,0,3,1]                                // märkena på luckans lås sitter i en annan ordning än man hittar dem

const FIG={}                                            // folket: maj, hemma (Sixten hemma efteråt), harald, sven, borje
let A=null,P=null,G=null,V=null,D=null,Y=0,WALL=null
// ---------------------------------------------------------------- hur långt man har kommit
let S={s:0,kod:null,sek:0,karta:null,mott:{}}
try{const o=JSON.parse(localStorage.getItem('kvd.sixten')||'null');if(o&&o.s>=0&&o.s<=11)S={s:o.s|0,mott:o.mott&&typeof o.mott==='object'?o.mott:{},kod:Array.isArray(o.kod)&&o.kod.length===4?o.kod.map(v=>klam(v|0,1,4)):null,sek:+o.sek||0,karta:Array.isArray(o.karta)&&o.karta.length===4?o.karta.map(v=>(v|0)&3):null}}catch{}
if(!S.kod){const l=[1,2,3,4];for(let i=3;i>0;i--){const j=random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}S.kod=l}
if(!S.karta)S.karta=[1,3,2,1]
const spara=()=>{try{localStorage.setItem('kvd.sixten',JSON.stringify(S))}catch{}}
function steg(n){if(S.s>=n)return;S.s=n;S.sek=0;spara()}
const antal=(i,n=S.kod[i])=>n+' '+(n===1?['kanelbulle','fryspizza','energidryck','kexchoklad']:['kanelbullar','fryspizzor','energidrycker','kexchoklad'])[i]
const lista=()=>[0,1,2,3].map(i=>antal(i)).join(', ')
const LED=[
 ['En natt i november öppnade sig Kvicksundsbron av sig själv. Sedan dess har ingen sett till brovakten Sixten. Börja där han satt: högst upp i det röda tornet på bron.','Dörren till tornet är vid gångvägen på bron. Loggboken ligger på bordet i rummet högst upp.'],
 ['Under det första märket stod det: "1 av 4. Fortsättning på baksidan av min sten." Sixten har redan en gravsten, på kyrkogården i Tumbo. Längst in i hörnet.','Hörnet längst bort från grinden, vid muren åt söder. Gå runt stenen.'],
 ['"3 av 4 sitter där barnen går in, uppe på det svarta. Ta bilen, det syns bara i ljuset."','Tegelvikens skola. Ställ bilen med lyktorna mot idrottshallens svarta gavel och kliv ut.'],
 ['Under blixten stod det: "Resten tar jag på telefon. Kiosken där det luktar pizza. Svara den här gången."','Telefonkiosken vid Grillen, norr om bron. Den ringer när du kommer nära.'],
 ['Du har fyra märken, fyra siffror och fyra foton med en karta på baksidan. Öppna Sixtens anteckningsbok (den ligger i hotbaren eller inventoryt) och vrid bitarna rätt.','Tryck på en bit så vrids den. Stigarna ska hänga ihop. Har du tappat boken får du en ny vid loggboken i brotornet.'],
 ['Krysset sitter på holmen dit bara en träspång går. Där stigen tar slut går du vidare in i skogen. Och tänk på att märkena inte måste sitta i samma ordning som du hittade dem.','Gösholmen. Ta den vänstra stigen till slutet och gå rakt fram in bland träden, ungefär 30 meter. Siffrorna står i anteckningsboken.'],
 ['Någon har suttit under jorden och räknat ut vad märkena betyder. Titta på väggen och lyssna på bandet.','Bandspelaren står på arbetsbänken i bunkern på Gösholmen.'],
 ['"De svarar på skeppsklockan vid Piren. Slå byns första bokstav." Morsetavlan hänger i bunkern.','Kvicksund börjar på K. I morse är det långt, kort, långt.'],
 [()=>'Det var ingen kod från rymden. Det var en inköpslista. Handla på ICA och ge varorna till Sixten: '+lista()+'. Har han dykt slår du K på klockan igen.',''],
 ['Sixten vågar inte gå hem. Ge brevet till Maj-Britt i det gula huset vid vattnet, precis öster om Piren.',''],
 ['Maj-Britt har kappan på sig. Slå K på skeppsklockan vid Piren om ubåten inte är uppe, kliv ombord och kör dem under bron.',''],
 ['Slå K på skeppsklockan vid Piren (långt, kort, långt), så kommer Sixten med ubåten. Fyra får plats.','']]
function hur(){const [a,b]=LED[S.s];return (typeof a==='function'?a():a)+(b&&S.sek>TIPS_EFTER?'<br><br><b>Fastnat?</b>'+b:'')}

// ---------------------------------------------------------------- de fyra märkena
function marke(c,i,x,y,r,farg,tj=.13){
 c.save();c.translate(x,y);c.strokeStyle=c.fillStyle=farg;c.lineWidth=r*tj;c.lineCap=c.lineJoin='round';c.beginPath()
 if(i===0){for(let k=0;k<=90;k++){const a=k/90*2.6*2*PI-1,q=r*(.06+.90*k/90);c.lineTo(cos(a)*q,sin(a)*q)}c.stroke()}
 else if(i===1){c.moveTo(0,-r*.95);c.lineTo(r*.95,r*.75);c.lineTo(-r*.95,r*.75);c.closePath();c.stroke();c.beginPath();c.arc(0,r*.2,r*.25,0,7);c.stroke();c.beginPath();c.arc(0,r*.2,r*.08,0,7);c.fill()}
 else if(i===2){c.moveTo(r*.28,-r);c.lineTo(-r*.55,r*.12);c.lineTo(-r*.04,r*.12);c.lineTo(-r*.28,r);c.lineTo(r*.55,-r*.18);c.lineTo(r*.04,-r*.18);c.closePath();c.stroke()}
 else{const w=r*.62,h=r*.92;c.strokeRect(-w,-h,w*2,h*2);c.moveTo(0,-h);c.lineTo(0,h);for(const k of [-.5,0,.5]){c.moveTo(-w,k*h);c.lineTo(w,k*h)}c.stroke()}
 c.restore()}

// ---------------------------------------------------------------- pappersrutan: anteckningsboken, kartan, låset och klockan
let ruta=null,oppen='',egen=''
function skapa(){
 const st=document.createElement('style');st.textContent=`#sixten{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#05090ea8;font:16px/1.45 Georgia,serif;color:#2c2417}#sixten[hidden],#sixtext[hidden]{display:none}#sixtext{position:fixed;left:50%;bottom:38vh;transform:translateX(-50%);z-index:20;max-width:min(88vw,760px);box-sizing:border-box;padding:9px 18px;border-radius:6px;background:#05090ec9;color:#fff;font:21px/1.35 Georgia,serif;text-align:center;pointer-events:none}#sixtext b{color:#ffd98a;font-style:italic;margin-right:4px}
#sixten .ark{position:relative;box-sizing:border-box;width:min(94vw,620px);max-height:90vh;overflow:auto;padding:26px 30px 20px;background:#efe6cf;background-image:repeating-linear-gradient(#0000 0 27px,#8a7a5a26 27px 28px);border-radius:4px;box-shadow:0 18px 60px #000b,inset 0 0 60px #7a5a2a38}
#sixten h2{margin:0 0 10px;font:italic bold 25px Georgia,serif}#sixten p{margin:0 0 12px;white-space:pre-line}#sixten canvas{display:block}#sixten .knappar{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
#sixten button{font:bold 15px Georgia,serif;color:#efe6cf;background:#3b3022;border:0;border-radius:4px;padding:10px 16px;cursor:pointer}#sixten button:hover,#sixten button:focus-visible{background:#6b4a22;outline:2px solid #6b4a22;outline-offset:2px}#sixten .x{position:absolute;right:12px;top:10px;padding:4px 11px}
#sixten .fyra{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;text-align:center}#sixten .fyra canvas{width:100%;max-width:92px;margin:0 auto}#sixten .fyra b{font-size:26px}
#sixten .karta{display:grid;grid-template-columns:1fr 1fr;gap:4px;width:min(100%,380px,56vh);margin:6px auto 12px}#sixten .karta button{padding:0;background:none;border-radius:0;aspect-ratio:1;overflow:hidden}#sixten .karta canvas{width:100%;height:100%;transition:transform .25s}#sixten .karta.hel{gap:0;pointer-events:none}
#sixten .foto{display:block;margin:2px auto 14px;width:min(100%,420px);height:auto;background:#f7f2e4;padding:10px 10px 0;box-sizing:border-box;box-shadow:0 5px 16px #0007;transform:rotate(-1.2deg)}#sixten .flikar{display:flex;gap:6px;margin:0 0 14px;flex-wrap:wrap}#sixten .flikar button{background:#cdbf9b;color:#2c2417;padding:7px 13px}#sixten .flikar button[aria-pressed=true]{background:#3b3022;color:#efe6cf}
#sixten .folk{display:grid;grid-template-columns:76px 1fr;gap:14px;align-items:start;margin-bottom:14px}#sixten .folk canvas{width:76px}#sixten .folk b{display:block;font-size:18px}#sixten .folk i{color:#6b4a22}#sixten .album{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}#sixten .album canvas{width:100%;margin:0;transform:none}
#sixten .stal{background:#59625f;background-image:linear-gradient(135deg,#6d7774,#3f4745);color:#e9ecdf}#sixten .stal b.siffra{display:block;margin:6px auto;width:52px;font:bold 34px/54px monospace;background:#11150f;color:#d6ff36;border-radius:4px}#sixten .stal button{padding:5px 18px}
#sixten .morse{min-height:54px;font:bold 42px/54px monospace;text-align:center;letter-spacing:.12em}@media(prefers-reduced-motion:reduce){#sixten .karta canvas{transition:none}}`;document.head.append(st)
 ruta=document.createElement('div');ruta.id='sixten';ruta.hidden=true;document.body.append(ruta);ruta.addEventListener('mousedown',e=>{if(e.target===ruta)stang()})}
function visa(vad,html,klass=''){
 if(!ruta)skapa();if(!oppen){A.val('','',[]);document.getElementById('talk').hidden=true}   // samma läge som när man pratar med någon: man står still och musen är fri
 oppen=vad;ruta.innerHTML='<div class="ark '+klass+'" role="dialog"><button class="x" aria-label="Stäng">✕</button>'+html+'</div>';ruta.hidden=false;ruta.querySelector('.x').onclick=stang;return ruta.firstChild}
function stang(){if(!oppen)return;oppen='';ruta.hidden=true;ruta.innerHTML='';tyst();A.stang()}
const rita=(c,w,h,f)=>{c.width=w;c.height=h;f(c.getContext('2d'),w,h)}
// sidor: en text, eller flera sidor [text | {t:text,f:foto}] som man bläddrar mellan. Knappen på sista sidan gör go
function las(titel,sidor,knapp='Stäng',go=null){
 sidor=Array.isArray(sidor)?sidor:[sidor];let i=0
 const a=visa('las','<h2></h2><div class="sida"></div><div class="knappar"><button class="ok"></button></div>'),b=a.querySelector('.ok'),h=a.querySelector('.sida');a.querySelector('h2').textContent=titel
 const visaSida=()=>{const q=sidor[i],t=typeof q==='string'?q:q.t;h.innerHTML='';if(q.f!=null)h.append(foto(q.f));const p=document.createElement('p');p.textContent=t;h.append(p);b.textContent=i<sidor.length-1?'Bläddra':knapp;a.scrollTop=0}
 b.onclick=()=>{if(i<sidor.length-1){i++;pling(240,.03,.05);visaSida()}else{stang();go?.()}};visaSida()}
// ---------------------------------------------------------------- fotona ur Sixtens album (kartan är ritad på baksidan av de fyra första)
const FOTON=['Bron, 1976. Hon sa ja.','Maj-Britt hos sin mor. Varje söndag.','Bamba, 1994. Alltid först på plats.','Torsdag kl. 7. Hon ringer Siv.','Göte och jag. Säg inget till M-B!','Den som gick under bron.']
function figur(c,x,y,h,topp,ben,o={}){   // en liten gubbe: x mitt, y fötterna, h längden
 c.save();c.translate(x,y);c.scale(h/100,h/100);if(o.vand)c.scale(-1,1);c.fillStyle=ben
 if(o.kjol){c.beginPath();c.moveTo(-9,-58);c.lineTo(9,-58);c.lineTo(17,-22);c.lineTo(-17,-22);c.fill();c.fillRect(-8,-22,5,22);c.fillRect(3,-22,5,22)}else{c.fillRect(-10,-48,8,48);c.fillRect(2,-48,8,48)}
 c.fillStyle=topp;c.beginPath();c.roundRect(-13,-80,26,36,6);c.fill();c.lineWidth=7;c.lineCap='round';c.strokeStyle=topp;c.beginPath();c.moveTo(-11,-74);c.lineTo(...(o.v||[-17,-48]));c.moveTo(11,-74);c.lineTo(...(o.h||[17,-48]));c.stroke()
 c.fillStyle='#e9d3ae';c.beginPath();c.arc(0,-90,9.5,0,7);c.fill();c.fillStyle=o.har||'#4a3a28';c.beginPath();c.arc(0,-92,10,PI,0);c.fill();if(o.knut){c.beginPath();c.arc(-9,-95,5,0,7);c.fill()}if(o.keps){c.fillStyle=o.keps;c.fillRect(-11,-101,22,7);c.fillRect(0,-96,16,3)}c.restore()}
function foto(i){
 const k=document.createElement('canvas');k.className='foto';k.setAttribute('aria-label','Foto: '+FOTON[i])
 rita(k,560,430,(c,W,H)=>{const h=360,L='#cdb88c',M='#8f7a55',D='#4e4029',S='#2f2618';c.save();c.beginPath();c.rect(0,0,W,h);c.clip()
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e6d6b0');g.addColorStop(1,'#c4ae82');c.fillStyle=g;c.fillRect(0,0,W,h)
  const vatten=y=>{c.fillStyle='#a8966e';c.fillRect(0,y,W,h);c.strokeStyle='#dccca4';c.lineWidth=2;for(let j=0;j<26;j++){const x=(j*137)%W,q=y+8+(j*53)%(h-y);c.beginPath();c.moveTo(x,q);c.lineTo(x+34,q);c.stroke()}},skog=y=>{c.fillStyle='#8d7c58';for(let x=-10;x<W+20;x+=22){const q=26+(x*7%23+23)%23;c.beginPath();c.moveTo(x-15,y);c.lineTo(x,y-q);c.lineTo(x+15,y);c.fill()}},bro=y=>{c.fillStyle=D;c.fillRect(0,y,W,13);for(const x of [90,270,450])c.fillRect(x-9,y,18,120);c.fillRect(388,y-128,46,128);c.fillRect(380,y-134,62,34);c.fillStyle='#e8d8ae';for(let j=0;j<3;j++)c.fillRect(386+j*18,y-126,13,16)}
  if(i===0){skog(196);vatten(196);bro(176);c.fillStyle=S;c.fillRect(0,318,W,60);figur(c,236,330,178,'#efe3c4','#6a5838',{kjol:1,knut:1,h:[24,-60]});figur(c,302,332,190,S,D,{v:[-22,-60],keps:'#5a4a30'})}
  if(i===1){skog(150);c.fillStyle='#9c8a60';c.fillRect(0,150,W,h);c.fillStyle='#e4d6b2';c.fillRect(40,70,120,90);c.beginPath();c.moveTo(30,72);c.lineTo(100,22);c.lineTo(170,72);c.fill();for(const [x,y,q] of [[250,240,46],[410,300,74],[480,222,40]]){c.fillStyle=M;c.beginPath();c.moveTo(x-q/2,y);c.lineTo(x-q/2,y-q*.9);c.arc(x,y-q*.9,q/2,PI,0);c.lineTo(x+q/2,y);c.fill()}figur(c,322,322,176,'#efe3c4',D,{kjol:1,knut:1,h:[36,-54]});c.fillStyle=S;c.fillRect(372,222,34,26);c.fillRect(402,226,22,6);c.strokeStyle='#e8dcba';c.lineWidth=2;for(let j=0;j<5;j++){c.beginPath();c.moveTo(424+j*3,234);c.lineTo(424+j*5,262);c.stroke()}}
  if(i===2){c.fillStyle='#2a2217';c.fillRect(0,0,W,h);c.fillStyle='#3d3222';c.beginPath();c.moveTo(150,280);c.lineTo(150,110);c.lineTo(345,44);c.lineTo(540,110);c.lineTo(540,280);c.fill();c.fillStyle='#17120b';c.fillRect(0,280,W,h);const q=c.createRadialGradient(345,165,8,345,165,120);q.addColorStop(0,'#e9d9aacc');q.addColorStop(1,'#e9d9aa00');c.fillStyle=q;c.fillRect(150,44,390,236);c.fillStyle='#e9d9aa30';c.beginPath();c.moveTo(178,276);c.lineTo(290,90);c.lineTo(430,240);c.fill();c.fillStyle='#8f7a55';c.beginPath();c.roundRect(30,252,150,44,10);c.fill();c.beginPath();c.moveTo(56,256);c.lineTo(76,222);c.lineTo(138,222);c.lineTo(156,256);c.fill();c.fillStyle='#0d0a06';for(const x of [66,146]){c.beginPath();c.arc(x,298,15,0,7);c.fill()}c.fillStyle='#fff3cc';c.beginPath();c.arc(179,270,7,0,7);c.fill();figur(c,232,318,138,'#e9dcb8','#6a5838',{kjol:1,knut:1})}
  if(i===3){skog(200);c.fillStyle='#9c8a60';c.fillRect(0,200,W,h);c.fillStyle='#e0d0a6';c.fillRect(360,120,190,100);c.fillStyle=D;c.beginPath();c.moveTo(346,124);c.lineTo(455,74);c.lineTo(560,124);c.fill();c.fillStyle=S;c.font='bold 26px Georgia';c.fillText('GRILLEN',398,158);figur(c,220,318,166,'#efe3c4','#6a5838',{kjol:1,knut:1,h:[9,-86]});c.fillStyle=S;for(const x of [162,274])c.fillRect(x,96,12,228);c.fillRect(154,84,140,26);c.fillStyle='#e8dcba';c.font='bold 17px Arial';c.fillText('TELEFON',181,103);figur(c,70,322,176,S,D,{keps:'#5a4a30',h:[20,-88]})}
  if(i===4){c.fillStyle='#4a3b26';c.fillRect(0,0,W,h);c.strokeStyle='#3a2e1c';c.lineWidth=4;for(let x=0;x<W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,250);c.stroke()}c.fillStyle='#6d5a3a';c.fillRect(0,250,W,h);c.fillStyle='#c9b88e';c.beginPath();c.moveTo(70,268);c.quadraticCurveTo(110,176,228,176);c.lineTo(242,112);c.lineTo(318,112);c.lineTo(334,176);c.quadraticCurveTo(462,176,500,268);c.fill();c.strokeStyle='#a08c60';c.lineWidth=3;for(const x of [150,210,280,350,420]){c.beginPath();c.moveTo(x,182);c.lineTo(x-14,266);c.stroke()}figur(c,120,338,186,'#77663f',D,{keps:S,h:[24,-60]});figur(c,452,338,180,S,D,{keps:'#5a4a30',v:[-30,-70]})}
  if(i===5){skog(150);vatten(150);bro(110);c.fillStyle=S;c.beginPath();c.moveTo(70,306);c.quadraticCurveTo(110,266,200,266);c.lineTo(430,266);c.quadraticCurveTo(500,270,520,306);c.fill();c.fillRect(330,196,92,74);figur(c,238,270,122,'#efe3c4','#6a5838',{kjol:1,knut:1,har:'#d9d2c0',h:[22,-62]});figur(c,284,270,130,'#5a4a30',S,{keps:'#e9dcb8',v:[-20,-62]});c.fillStyle='#fff0c0';for(let j=0;j<22;j++){c.beginPath();c.arc(120+j*18,246+10*sin(j*1.1),3.4,0,7);c.fill()}}
  c.restore();const v=c.createRadialGradient(W/2,h/2,120,W/2,h/2,340);v.addColorStop(0,'#0000');v.addColorStop(1,'#2a1a0866');c.fillStyle=v;c.fillRect(0,0,W,h);c.fillStyle='#f7f2e4';c.fillRect(0,h,W,H);c.fillStyle='#2c2417';c.font='italic 29px "Segoe Print","Bradley Hand",Georgia,serif';c.textAlign='center';c.fillText(FOTON[i],W/2,h+44)})
 return k}
// ---------------------------------------------------------------- människorna och berättelsen i anteckningsboken
const FOLK={sixten:['Sixten Broman','brovakt i trettiotre år',()=>S.s<8?'Försvann natten då han skulle gå i pension. Långsam, envis och omöjlig på att säga förlåt.':S.s<11?'Lever. Han har legat i en ubåt vid Piren i sex år och är väldigt hungrig.':'Hemma igen, för det mesta. Slå K på klockan så kommer han.','#e9e4d4','#2c3440',{keps:'#1f2a3c',har:'#b9b4a6'}],
 maj:['Maj-Britt Broman','gift med Sixten, gula huset vid vattnet',()=>S.s<10?'Lagade skolmat i trettioett år. Håller lampan tänd och kokar kaffe för två.':'Hon har kappan på sig. Äntligen.','#7a3f55','#3d3440',{kjol:1,knut:1,har:'#c9c4b8'}],
 harald:['Harald Ek','kyrkvaktmästare i Tumbo',()=>'Spelade schack med Sixten i tornet. Partiet är inte slut, det är Sixtens drag.','#46543a','#2a2c26',{keps:'#5c6b48',har:'#b9b4a6'}],
 sven:['Sven Lind','utkastad ur Sällskapet Öppen Bro',()=>'Står vid kiosken och äter pizza. Fick en röst mot elva när han sa vad han trodde om märkena.','#c8862e','#33415a',{har:'#7a5a30'}],
 borje:['Börje Wahlgren','ordförande i Sällskapet Öppen Bro',()=>'Körde nattåget som blev stående vid bron. Han är säker på vad han såg.','#4a4f58','#23262c',{har:'#8a8a86'}],
 gote:['Göte','fiskare vid Gösholmen',()=>'Sixtens bästa vän. De byggde på något i hans båthus i elva år.','#e08a1e','#e08a1e',{keps:'#22303f'}]}
const SAGA=[[1,'Sixten Broman var brovakt i trettiotre år. Natten då han skulle gå i pension, klockan 03.12, öppnade sig bron av sig själv. Sedan dess är han borta.'],[2,'Han har redan en gravsten i Tumbo, men ingen ligger där. Och någon har varit där på natten med hammare och mejsel.'],[3,'Märkena är målade av en och samma person, på ställen som betyder något. De verkar vara riktade till någon.'],[4,'En röst i en telefon läser upp fyra siffror, om och om igen. Samma röst, varje gång.'],[5,'Kartan är ritad på baksidan av fyra foton ur Sixtens eget album. Vid krysset står det: "Ställ det här."'],[6,'Under Gösholmen finns ett rum. Sällskapet Öppen Bro tror att något hämtade Sixten den natten, och att det kommer tillbaka.'],[7,'"De svarar på skeppsklockan vid Piren." Det säger i alla fall Börje, på band sju.'],[8,'Ingen hämtade Sixten. Han lutade sig mot fel spak, bron gick upp, och han skämdes så mycket att han smög ner i ubåten som han och Göte hade byggt. Märkena var en inköpslista till Maj-Britt, målad där hon brukade gå förbi.'],[9,'Han är mätt. Men han vågar fortfarande inte gå hem.'],[10,'Maj-Britt har läst brevet. Han låg fyrtio meter från hennes köksfönster hela tiden.'],[11,'Det som gick under bron den natten var en man som skulle överraska sin fru. Den andra gången var hon med.']]
let flik='marken'
function bok(){   // Sixtens anteckningsbok
 const har=S.s>=4?4:S.s,F=[['marken','Märkena'],['folk','Människorna'],['saga','Berättelsen']]
 const a=visa('bok','<h2>Sixtens anteckningsbok</h2><div class="flikar">'+F.map(([k,n])=>'<button data-f="'+k+'" aria-pressed="'+(k===flik)+'">'+n+'</button>').join('')+'</div><div class="blad"></div>'),b=a.querySelector('.blad')
 for(const q of a.querySelectorAll('[data-f]'))q.onclick=()=>{flik=q.dataset.f;pling(240,.03,.05);bok()}
 if(flik==='folk'){
  const l=Object.keys(FOLK).filter(k=>k==='sixten'||S.mott[k]);b.innerHTML=l.map(k=>'<div class="folk"><canvas></canvas><div><b>'+FOLK[k][0]+'</b><i>'+FOLK[k][1]+'</i><br>'+FOLK[k][2]()+'</div></div>').join('')+(l.length<6?'<p style="font-style:italic">Alla som kände Sixten skrivs in här när du har pratat med dem.</p>':'')
  b.querySelectorAll('canvas').forEach((c,i)=>rita(c,152,168,(x,w,h)=>{const q=FOLK[l[i]];x.fillStyle='#cdb88c';x.fillRect(0,0,w,h);figur(x,w/2,h+122,236,q[3],q[4],q[5])}));return}
 if(flik==='saga'){
  b.innerHTML=S.s?SAGA.filter(q=>S.s>=q[0]).map(q=>'<p>'+q[1]+'</p>').join('')+'<div class="album"></div>':'<p>Tomt än så länge.</p>'
  const m=b.querySelector('.album');if(m)[1,2,3,4,6,11].forEach((n,i)=>{if(S.s>=n)m.append(foto(i))});return}
 b.innerHTML='<div class="fyra">'+[0,1,2,3].map(i=>'<div><canvas></canvas><b>'+(S.s>=4?S.kod[i]:'')+'</b></div>').join('')+'</div>'+(S.s>=4?'<p style="margin-top:14px">'+(S.s===4?'Fyra foton, och en karta på baksidan. Tryck på en bit för att vrida den.':'Någon har skrivit vid krysset: "Ställ det här."')+'</p><div class="karta"></div>':'<p style="margin-top:14px">Märke '+(har+1)+' saknas.</p>')+'<p class="led" style="font-style:italic"></p>'
 b.querySelectorAll('.fyra canvas').forEach((c,i)=>rita(c,140,140,(x,w,h)=>{if(i<har)marke(x,i,w/2,h/2,52,'#2c2417');else{x.fillStyle='#2c241755';x.font='70px Georgia';x.textAlign='center';x.fillText('?',w/2,h*.68)}}))
 b.querySelector('.led').innerHTML=S.s===4?'':hur()
 const k=b.querySelector('.karta');if(k)karta(k)}
function karta(k){
 const N=600,R=165,[cx,cz]=[LUCKA[0]+48,LUCKA[1]+52],hel=document.createElement('canvas')
 rita(hel,N,N,c=>{
  const X=x=>(x-cx+R)/(2*R)*N,Z=z=>(z-cz+R)/(2*R)*N,q=6
  c.fillStyle='#e8d9b0';c.fillRect(0,0,N,N)
  for(let i=0;i<N;i+=q)for(let j=0;j<N;j+=q){const x=cx-R+(i+q/2)/N*2*R,z=cz-R+(j+q/2)/N*2*R;if(A.vat(x,z)){c.fillStyle=(j/q|0)%4<1?'#7d9aa0':'#a9bdb8';c.fillRect(i,j,q,q)}}
  c.strokeStyle='#6b4a22';c.lineWidth=7;c.lineJoin='round';c.setLineDash([16,10]);for(const l of [GAS_BRIDGE,...GAS_PATHS]){c.beginPath();for(const [x,z] of l)c.lineTo(X(x),Z(z));c.stroke()}c.setLineDash([])
  c.font='34px serif';c.textAlign='center';let fro=5;const slump=()=>(fro=(fro*16807)%2147483647)/2147483647;c.strokeStyle='#4d5b32';c.lineWidth=3;for(let i=0;i<70;i++){const x=cx-R+slump()*2*R,z=cz-R+slump()*2*R;if(A.vat(x,z)||A.vat(x+14,z)||A.vat(x-14,z)||hypot(x-LUCKA[0],z-LUCKA[1])<20)continue;const u=X(x),v=Z(z);c.beginPath();c.moveTo(u-8,v+8);c.lineTo(u,v-12);c.lineTo(u+8,v+8);c.closePath();c.stroke()}
  c.strokeStyle='#a3261c';c.lineWidth=12;c.lineCap='round';{const u=X(LUCKA[0]),v=Z(LUCKA[1]);c.beginPath();c.moveTo(u-17,v-17);c.lineTo(u+17,v+17);c.moveTo(u+17,v-17);c.lineTo(u-17,v+17);c.stroke()}
  c.fillStyle='#2c2417';c.font='italic bold 25px Georgia,serif';c.fillText('Göte (kaffe)',X(-1002),Z(-566));c.fillStyle='#a3261c';c.fillText('Ställ det här!',X(LUCKA[0]),Z(LUCKA[1])+52);c.strokeStyle='#5a4320';c.lineWidth=10;c.strokeRect(5,5,N-10,N-10)})
 const klar=()=>S.karta.every(v=>!v)
 for(let i=0;i<4;i++){const b=document.createElement('button'),c=document.createElement('canvas');b.setAttribute('aria-label','Kartbit '+(i+1));rita(c,300,300,x=>x.drawImage(hel,(i%2)*300,(i>>1)*300,300,300,0,0,300,300));let v=S.s>4?0:S.karta[i];c.style.transform='rotate('+v*90+'deg)';b.append(c);k.append(b)
  b.onclick=()=>{if(S.s!==4)return;v++;S.karta[i]=v&3;c.style.transform='rotate('+v*90+'deg)';pling(520+i*60,.05);spara();if(klar())setTimeout(()=>{if(S.s!==4)return;steg(5);k.classList.add('hel');pling(880,.1);A.notify('Kartan är hel · krysset sitter på en holme',4);setTimeout(()=>{if(oppen==='bok')bok()},1200)},320)}}
 if(S.s>4)k.classList.add('hel')}
function las4(){   // låset på luckan
 const v=[0,0,0,0],a=visa('las4','<h2>En stållucka med fyra hjul</h2><div class="fyra">'+LASORDN.map(()=>'<div><canvas></canvas><button data-u aria-label="Upp">▲</button><b class="siffra">0</b><button data-n aria-label="Ner">▼</button></div>').join('')+'</div><div class="knappar"><button class="ok">Vrid om handtaget</button></div>','stal')
 a.querySelectorAll('.fyra>div').forEach((d,i)=>{rita(d.querySelector('canvas'),140,140,(x,w,h)=>marke(x,LASORDN[i],w/2,h/2,52,'#e9ecdf'));const s=d.querySelector('.siffra'),and=k=>{v[i]=(v[i]+k+10)%10;s.textContent=v[i];pling(300,.03)};d.querySelector('[data-u]').onclick=()=>and(1);d.querySelector('[data-n]').onclick=()=>and(-1)})
 a.querySelector('.ok').onclick=()=>{
  if(S.s<5)return A.notify('Handtaget sitter fast. Du vet inte ens vad märkena betyder än',3)
  if(LASORDN.every((m,i)=>v[i]===S.kod[m])){stang();steg(6);dunk();ner()}
  else{pling(110,.2);A.notify(v.slice().sort().join()===S.kod.slice().sort().join()?'Det klickar till … rätt siffror, men fel ordning':'Handtaget rör sig inte',3)}}}
const MORSE={K:'lkl'}
function klockan(){   // skeppsklockan: korta och långa slag
 let t='';const a=visa('klocka','<h2>Skeppsklockan</h2><p>Grön av ärg. På kanten står det HMS BULLEN.</p><div class="morse" aria-live="polite"></div><div class="knappar"><button data-k>Kort slag</button><button data-l>Långt slag</button></div>'),m=a.querySelector('.morse')
 const sla=k=>{if(t.length>=3)return;t+=k;m.textContent=[...t].map(c=>c==='k'?'·':'–').join(' ');bing(k==='l'?1:.28);globalThis.KVM?.x?.send('*','sixten',k==='l'?'bl':'bk');if(t.length===3)setTimeout(()=>{if(oppen!=='klocka')return;if(t===MORSE.K){stang();ropa()}else{t='';m.textContent='';A.notify('Slagen dör ut över vattnet. Ingenting händer',3)}},900)}
 a.querySelector('[data-k]').onclick=()=>sla('k');a.querySelector('[data-l]').onclick=()=>sla('l')}
function ropa(){
 if(S.s<7)return A.notify('Någonting rör sig långt där ute … men det vänder. Du är inte redo än',4)
 if(uppe())return A.notify('Sixten är redan här',3)
 be('kom');A.notify(S.s===7?'Det blev alldeles tyst.':'Klockan hörs långt under ytan. Vänta lite …',4)}

// ---------------------------------------------------------------- ljuden
const lj=()=>{const s=A.pa()&&A.ljud();return s?.ac&&s.out?s:null}
function pling(f,t=.05,v=.12){const s=lj();if(!s)return;const n=s.ac.currentTime,o=s.ac.createOscillator(),g=s.ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(s.out);o.start();o.stop(n+t+.02)}
function dunk(){const s=lj();if(!s)return;const n=s.ac.currentTime,o=s.ac.createOscillator(),g=s.ac.createGain();o.frequency.setValueAtTime(120,n);o.frequency.exponentialRampToValueAtTime(38,n+.4);g.gain.setValueAtTime(.5,n);g.gain.exponentialRampToValueAtTime(.0001,n+.7);o.connect(g).connect(s.out);o.start();o.stop(n+.75)}
function bing(lang=1,x=KLOCKA[0],z=KLOCKA[1]){const s=lj();if(!s)return;const d=hypot(P.x-x,P.z-z),v=.32/(1+(d/22)**2);if(v<.004)return;const n=s.ac.currentTime,T_=.5+3.2*lang;for(const [f,a,k] of [[523,1,1],[1046,.55,.7],[1254,.5,.6],[1568,.32,.45],[2093,.25,.3],[2794,.14,.2]]){const o=s.ac.createOscillator(),g=s.ac.createGain();o.frequency.value=f*(1+(random()-.5)*.002);g.gain.setValueAtTime(v*a,n);g.gain.exponentialRampToValueAtTime(.0001,n+T_*k);o.connect(g).connect(s.out);o.start();o.stop(n+T_*k+.05)}}
function ringsignal(d){const s=lj();if(!s)return;const n=s.ac.currentTime,v=.10/(1+(d/14)**2),g=s.ac.createGain();g.gain.value=0;for(let i=0;i<26;i++){g.gain.setValueAtTime(v,n+i*.042);g.gain.exponentialRampToValueAtTime(v*.2,n+i*.042+.036)}g.gain.setValueAtTime(0,n+26*.042);for(const f of [1180,1490,2960]){const o=s.ac.createOscillator(),q=s.ac.createGain();q.gain.value=f>2000?.25:1;o.type='triangle';o.frequency.value=f;o.connect(q).connect(g);o.start();o.stop(n+1.15)}g.connect(s.out)}
let brum=null
function hum(v){   // det djupa brummandet när något är på väg upp
 const s=lj();if(!brum){if(!s||v<.01)return;const g=s.ac.createGain(),f=s.ac.createBiquadFilter();f.type='lowpass';f.frequency.value=170;g.gain.value=0;for(const q of [41,41.7,61.5,82.4]){const o=s.ac.createOscillator();o.type='sawtooth';o.frequency.value=q;o.connect(f);o.start()}f.connect(g).connect(s.out);brum={g,ac:s.ac}}
 brum.g.gain.setTargetAtTime(s?v:0,brum.ac.currentTime,.3)}
function rost(text,takt=.8,ton=.4){try{const s=lj(),q=globalThis.speechSynthesis;if(!s||!q)return;q.cancel();const u=new SpeechSynthesisUtterance(text),r=q.getVoices().find(v=>/^sv/i.test(v.lang));if(!r)return;u.voice=r;u.lang=r.lang;u.rate=takt;u.pitch=ton;u.volume=.8;q.speak(u)}catch{}}
const tyst=()=>{try{globalThis.speechSynthesis?.cancel()}catch{}}

// ---------------------------------------------------------------- att gå in i bunkern och ut igen
const inne=(x,z)=>abs(x-RX)<RU+1&&abs(z-RZ)<RV+1,nere=()=>!!P?.park&&!A.home()&&inne(P.x,P.z)
const HIND=[[-RU,-.2,-RV,-RV+.85],[2.1,RU,-RV,-RV+1.0],[RU-1.1,RU,1.2,RV],[-RU,-RU+1.0,.9,RV]]
const friR=(u,v)=>abs(u)<RU-.3&&abs(v)<RV-.3&&!HIND.some(([a,b,c,d])=>u>a-.25&&u<b+.25&&v>c-.25&&v<d+.25)
const walk=(x,z)=>friR(x-RX,z-RZ)?{x,z,roadId:-1,level:0,under:false}:null
let gar=0
function tona(nar){if(gar)return;gar=1;A.stanna();const s=document.createElement('div');s.style.cssText='position:fixed;inset:0;background:#000;z-index:30;opacity:0;transition:opacity .35s;pointer-events:none';document.body.append(s);requestAnimationFrame(()=>s.style.opacity=1);const x=P.x,z=P.z
 setTimeout(()=>{if(P.park&&hypot(P.x-x,P.z-z)<3)nar();setTimeout(()=>{s.style.opacity=0;gar=0;setTimeout(()=>s.remove(),400)},180)},420)}
function flytta(x,z,a){Object.assign(P,{x,z,a,roadId:-1,level:0,under:false,jumpY:0,jumpV:0,walkV:0,sideV:0,vx:0,vz:0,camA:0,look:0,emote:null,kbx:0,kbz:0});A.stanna()}
const ner=()=>tona(()=>{flytta(RX+3.0,RZ+.6,PI);if(S.s===6)A.notify('Det luktar jord, potatis och gammalt papper',4)})
const upp=()=>tona(()=>flytta(LUCKA[0]+1.7,LUCKA[1]-.4,-.3))

// ---------------------------------------------------------------- ubåten: värden har tiderna, de andra ber om dem
let st={t0:0,t1:0,td:0},gammal=true,kopplad=false,ensam=0,klocka=null
const nu=()=>A.nu(),X=()=>globalThis.KVM?.x,vard=()=>!globalThis.KVM?.isGuest||gammal
const ts=()=>st.t0?((klocka??nu())-st.t0)/1000:-1,tr=()=>st.t1?((klocka??nu())-st.t1)/1000:-1
const uppe=()=>st.t0&&!st.td,redo=()=>uppe()&&ts()>UPPE,kor=()=>tr()>0&&tr()<TUR
const med=()=>P?.gote===lok,andra=()=>globalThis.KVM?.sixRiders||[],ombord=()=>andra().length+(med()?1:0)
function onskan(v){const n=nu();if(v==='kom'){if(!st.t0||st.td)st={t0:n,t1:0,td:0}}else if(v==='ak'&&redo()&&!st.t1)st.t1=n+900}
function be(v){if(vard())onskan(v);else X().send(X().host,'sixten',v)}
function puls(){
 if(!P)return
 const x=X();if(!kopplad&&x?.on){kopplad=true;x.on(d=>{if(d.k!=='sixten')return;if(d.text==='bl'||d.text==='bk')return bing(d.text==='bl'?1:.28);if(vard()&&d.to===x.me)onskan(d.text)})}
 if(vard()&&st.t0){
  if(st.t1&&tr()>TUR+1)st.t1=0
  if(st.td){if(nu()-st.td>9000)st={t0:0,t1:0,td:0}}
  else if(!st.t1&&ts()>40){const nara=hypot(P.x-KAJ[0],P.z-KAJ[1])<130||(globalThis.KVM?.spelare||[]).some(q=>hypot(q.x-KAJ[0],q.z-KAJ[1])<130);ensam=nara?0:ensam+.25;if(ensam>25){ensam=0;st.td=nu()}}}
 if(!A.home()&&S.s<11&&document.visibilityState==='visible'){S.sek+=.25;if(floor(S.sek*4)%80===0)spara()}
 if(med()&&!st.t0)av(true)}
setInterval(puls,250)
let bana=null
function banan(){
 const c=new T.CatmullRomCurve3(BAN.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),N=900;c.arcLengthDivisions=2000;const p=c.getSpacedPoints(N),n=TUR*10,s=[0]
 const fart=t=>min(1,t/9)*min(1,(TUR-t)/9)+.02;for(let i=1;i<=n;i++)s.push(s[i-1]+fart((i-.5)/10))
 bana=[];for(let i=0;i<=n;i++){const k=s[i]/s[n]*N,j=min(N-1,floor(k)),f=k-j;bana.push({x:p[j].x+(p[j+1].x-p[j].x)*f,z:p[j].z+(p[j+1].z-p[j].z)*f,a:0,v:0,w:0})}
 for(let i=0;i<=n;i++){const a=bana[max(0,i-6)],b=bana[min(n,i+6)];bana[i].a=atan2(b.z-a.z,b.x-a.x);bana[i].v=hypot(b.x-a.x,b.z-a.z)/((min(n,i+6)-max(0,i-6))/10)}
 for(let i=1;i<=n;i++)bana[i].a=bana[i-1].a+vinkel(bana[i].a-bana[i-1].a)
 for(let i=0;i<60;i++)bana[i].a=KAJ[2]+vinkel(bana[i].a-KAJ[2])*mjuk(i/60)
 for(let i=0;i<=80;i++){const q=bana[n-80+i];q.a+=vinkel(KAJ[2]-q.a)*mjuk(i/78)}
 for(let i=0;i<=n;i++)bana[i].w=vinkel(bana[min(n,i+5)].a-bana[max(0,i-5)].a)
 // när är man mitt under bron?
 const k=q=>(q.z+299)*cos(1.211)-(q.x+31.55)*sin(1.211);for(let i=1;i<n;i++)if(k(bana[i-1])<-1.8&&k(bana[i])>=-1.8){bana.bro=i/10;break}}
const L={x:0,z:0,a:0,y:0,v:0,w:0,rull:0,stamp:0}
function lage(){
 const t=tr();if(t>0&&t<TUR){const k=t*10,j=min(bana.length-2,floor(k)),f=k-j,p=bana[j],q=bana[j+1];L.x=p.x+(q.x-p.x)*f;L.z=p.z+(q.z-p.z)*f;L.a=p.a+vinkel(q.a-p.a)*f;L.v=p.v;L.w=p.w}else{L.x=KAJ[0];L.z=KAJ[1];L.a=KAJ[2];L.v=L.w=0}
 const s=(klocka??nu())/1000%1e5,u=ts(),dyk=st.td?mjuk(((klocka??nu())-st.td)/7000):0
 L.y=-5.2*(1-mjuk((u-10.5)/6))-5.2*dyk+.04*sin(s*1.1)+.02*sin(s*1.9);L.rull=.02*sin(s*.8)-klam(L.w*L.v*.05,-.06,.06);L.stamp=.012*sin(s*.7+1)+.10*sin(PI*klam((u-10.5)/6,0,1));return L}

const lok={f:0,r:0,ga:0,motor:null};let batA=0
const STALLEN=[[-1.3,.3],[-2.1,-.3],[-2.9,.3],[-3.6,-.2]]
const fri=(f,r)=>f>-4.3&&f<-.62&&abs(r)<.62-max(0,-3.2-f)*.22
const hojd=(f,r)=>L.y+DACK+f*sin(L.stamp)-r*sin(L.rull)
function ga(){
 if(ombord()>=PLATSER)return A.notify('Ubåten är full, den tar fyra',3)
 const s=STALLEN.find(([f,r])=>!andra().some(q=>hypot(q[1]-f,q[2]-r)<.6))||STALLEN[0];lok.f=s[0];lok.r=s[1];lok.ga=0;lok.klar=false;lok.motor=SIXTEN;P.gote=lok;P.vx=P.vz=P.walkV=P.sideV=0;P.jumpY=P.jumpV=0;lage();batA=L.a;P.a=L.a+.2;P.camA=0;dunk()}
function av(tvinga){if(!med())return;if(kor()&&!tvinga)return A.notify('Vänta tills ni är tillbaka vid Piren',3);P.gote=null;A.stall(LAND[0]+random()*.6,LAND[1]+random()*.6);dunk()}
function tur(dt){   // anropas från walkTick i game.js i stället för den vanliga gången
 klocka=nu();lage();const d=vinkel(L.a-batA);batA=L.a;P.a+=d
 const K=P.talk||P.vaska?{}:A.keys(),fram=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),sida=(K.KeyD?1:0)-(K.KeyA?1:0);P.a+=((K.ArrowRight?1:0)-(K.ArrowLeft?1:0))*dt*2.5;P.camA=vinkel(P.camA||0)
 let v=0;if(fram||sida){if(P.camA){const k=P.camA*(1-exp(-dt*7));P.a+=k;P.camA-=k}v=1.7;const l=hypot(fram,sida),w=P.a-L.a+atan2(sida,fram),df=cos(w)*v*dt*min(1,l),dr=sin(w)*v*dt*min(1,l);if(fri(lok.f+df,lok.r))lok.f+=df;if(fri(lok.f,lok.r+dr))lok.r+=dr}
 lok.ga=v?1:0;const c=cos(L.a),s=sin(L.a);P.x=L.x+c*lok.f-s*lok.r;P.z=L.z+s*lok.f+c*lok.r;P.vx=cos(P.a)*v;P.vz=sin(P.a)*v;P.walkV=v;P.sideV=0;P.step=(P.step||0)+v*dt*4.03
 P.roadId=-1;P.strand=P.djupt=P.swim=P.under=false;P.jumpY=0;P.level=hojd(lok.f,lok.r)-A.mark(P.x,P.z)}

// ---------------------------------------------------------------- Sixten själv
// den som är ombord får replikerna som undertext, de andra ser en pratbubbla
let undert=null,undTid=0
function under(vem,t){if(!ruta)skapa();if(!undert){undert=document.createElement('div');undert.id='sixtext';undert.setAttribute('aria-live','polite');document.body.append(undert)}undert.innerHTML='<b></b> <span></span>';undert.firstChild.textContent=vem;undert.lastChild.textContent=t;undert.hidden=false;clearTimeout(undTid);undTid=setTimeout(()=>undert.hidden=true,3900)}
const mun={g:null,prat:.55},sag=(t,m=mun)=>{if(m?.g)globalThis.KVspeak?.(m,t,3900)}
const val=(say,l)=>A.val('Sixten',say,l),slut=t=>({t,h:'',go:()=>A.stang()})
const kvar=()=>VARA.map((id,i)=>[i,S.kod[i]-A.antal(id)]).filter(q=>q[1]>0)
// en fråga i taget: den som pratar svarar, och resten av frågorna är kvar
function samtal(vem,hej,fragor,hejda='Hej då'){
 if(FOLK[vem]&&!S.mott[vem]){S.mott[vem]=1;spara();if(S.s>0)setTimeout(()=>A.notify('📓 '+FOLK[vem][0]+' finns nu i anteckningsboken',3),300)}
 const kvar=fragor.filter(Boolean),visa_=say=>A.val(FOLK[vem][0],say,[...kvar.map(q=>({t:q[0],h:q[2]||'💬',go:()=>{if(!q[3])kvar.splice(kvar.indexOf(q),1);if(typeof q[1]==='function')q[1]();else visa_(q[1])}})),slut(hejda)]);visa_(hej)}
function prataMaj(){
 if(S.s===9)return val2('maj','"Du ser ut som om du har sett ett spöke."',[{t:'Ge henne brevet',h:'✉️',go:brevet}])
 if(S.s===10)return samtal('maj','"Slå på klockan du. Jag har väntat i sex år, jag kan vänta en minut till."',[['Är du arg på honom?','"Jag har haft sex år på mig att bli arg. Nu är jag mest nyfiken."']])
 if(S.s>10)return samtal('maj',['"Han har diskat. Han har dåligt samvete i minst sex år till."','"Tänk att det var till mig, alltihop."'][random()*2|0],[['Vad har du gjort med lampan?','"Den är tänd ändå. Man vet aldrig med Sixten."','💡']])
 if(S.s===8)return samtal('maj','"Du har varit borta vid Piren, ser jag. Du är alldeles blöt om skorna."',[['Jag … kan inte säga något än','"Nähä." Hon tittar länge ut över vattnet. "Har han ätit?"','🤐']])
 samtal('maj','"Kaffet är varmt om du vill ha. Jag kokar alltid för två."',[
  ['Vem väntar du på?','"Min man, Sixten. Han satt i tornet där ute i trettiotre år. Varje natt klockan tre blinkade han två gånger med lampan. Då visste jag att allt var bra."'],
  ['Vad hände den natten?','"Det var hans sista pass före pensionen. Jag hade bakat. Klockan tolv minuter över tre gick bron upp, och lampan blinkade aldrig. Sedan dess har min varit tänd."','🌉'],
  ['Hur är han?','"Långsam. Jag kallar honom snigeln. Och omöjlig på att säga förlåt. En gång bodde han i Götes båthus i fyra dagar för att han hade backat på min cykel."','🐌'],
  S.s>=1&&['Visa spiralen','"Den såg jag också, uppe i tornet. Jag trodde att det var en snigel. Jag trodde att den var till mig."','🌀'],
  S.s>=2&&['Visa triangeln med ögat','"Nej, den känner jag inte igen. Men mor ligger två rader bort. Jag vattnar där varje söndag. Så nära, och jag har aldrig gått runt stenen."','👁️'],
  S.s>=3&&['Skolan, säger den dig något?','"Jag lagade maten där i trettioett år. Körde dit i mörkret varje morgon. Men jag slutade samma höst som han försvann."','🏫'],
  S.s>=4&&['Telefonkiosken, då?','"Därifrån ringde jag min syster varje torsdag. Sixten stod utanför och låtsades att han inte lyssnade." Hon tystnar. "Vilka konstiga ställen du frågar om."','☎️']])}
const val2=(vem,say,l)=>{if(!S.mott[vem]){S.mott[vem]=1;spara()}A.val(FOLK[vem][0],say,[...l,slut('Vänta lite')])}
function brevet(){A.stang();las('Brevet',['Maj-Britt,\n\njag lutade mig mot fel spak. Det är hela hemligheten. Bron gick upp, nattåget stod, hela byn vaknade, och jag skämdes så att jag gick ner i båten som skulle bli din present.\n\nFörst tänkte jag komma hem efter en dag. Sen var det pinsamt att det hade gått två.','Jag har legat vid Piren varje natt och sett att lampan lyser.\n\nJag skrev en lista till dig också, men den blev visst missförstådd.\n\nFörlåt.\n\nDin snigel'],'Titta på henne',()=>{
 steg(10);A.val('Maj-Britt Broman','Hon läser brevet två gånger. "Fyrtio meter. Den dumma, dumma snigeln har legat fyrtio meter från mitt köksfönster i sex år."',[{t:'Kommer du?',h:'🧥',go:()=>A.val('Maj-Britt Broman','"Jag ska bara hämta kappan. Slå på klockan du."',[slut('Vi ses vid Piren')])}])})}
function prataHarald(){
 if(S.s>=11)return samtal('harald','"Han har varit här! Han flyttade tornet! Efter alla dessa år!" Harald tystnar. "Jag förlorade."',[['Och stenen, då?','"Den får stå. Han fick den billigt."','🪦']])
 samtal('harald','"Prata på du. De andra här säger inte så mycket."',[
  ['Vem ligger i hörnet?','"Ingen. Det är Sixtens sten, men han köpte den i förväg, den var på rea. Årtalet lämnade de tomt. Och nu vet ju ingen."','🪦'],
  ['Vem tar hand om stenen?','"Någon betalar för platsen varje höst. Kontanter, i ett kuvert i min brevlåda. Kuvertet är alltid blött."','✉️'],
  ['Kände du honom?','"Vi spelade schack uppe i tornet. Han tänkte så länge på varje drag att vi aldrig blev klara. Brädet står kvar hemma hos mig. Det är hans tur."','♟️'],
  S.s>=2&&['Vem har ristat på baksidan?','"En natt hörde jag hackande. När jag kom ut var det tomt. Bara våta fotspår i gruset, ner mot vattnet."','👣']])}
function prataSven(){
 samtal('sven',S.s>=11?'"Elva mot en! Elva mot en, och jag hade rätt!"':'"Vill du ha en bit? Jag tänker bäst när jag äter."',[
  ['Vad gör du här?','"Jag blev utkastad ur Sällskapet Öppen Bro. Vi skulle ta reda på vad som hände med Sixten. Men Börje ville ha rymden, och jag ville ha middag."','🍕'],
  S.s<8&&['Vad tror du hände?','"Jag sa vad jag trodde om märkena på första mötet. De röstade. Elva mot en. Så nu säger jag inget mer. Men jag blir hungrig av dem."','🤔'],
  ['Varför står kiosken kvar?','"Sällskapet köpte den av Televerket. Den ringer ibland, men Börje säger att det är farligt att svara. Jag svarade en gång. Fyra siffror. Jag skrev upp dem, men det var ketchup på lappen, så den åt jag upp."','☎️'],
  S.s>=4&&S.s<8&&['Var håller sällskapet till?','"Det får jag inte säga. Men Börje klagade jämt på träspången. Och på all potatis."','🥔'],
  S.s>=8&&['Det var mat, Sven','"MAT! Jag visste det! En bulle, en pizza, en läsk och en choklad! Det var ju en MENY!"','🎉']])}
function prataBorje(){
 if(!S.mott.borje)return A.val('Okänd man','"Stopp! Hur kom du in?"',[{t:'Jag hade koden',h:'🔢',go:()=>{S.mott.borje=1;spara();borje2('"Fyra märken, fyra siffror. Då har de valt dig också." Han skakar din hand länge. "Börje Wahlgren, ordförande. Välkommen till Sällskapet Öppen Bro."')}}])
 borje2(S.s>=8?'"Du har varit nära dem. Jag ser det på dig."':'"Schh. Hörde du det där? Nej, det var potatisen."')}
function borje2(hej){samtal('borje',hej,[
  ['Vad är det här för ställe?','"Sixtens skyddsrum. Vi hittade det när han var borta. Potatisen låg redan här. Det är en gåta i sig."','🚪'],
  ['Vad hände med Sixten?','"Han blev hämtad. Jag körde nattåget och fick stå i två timmar. Jag såg det från hytten: ett ljus under vattnet, ett brummande, och så var det borta. 03.14."','🛸'],
  S.s<8&&['Vad betyder märkena?','"Det tog oss fyra år att tyda dem. Titta på väggen. Och lyssna på band sju, det är mitt bästa."','👁️'],
  ['Vad är det för foto på väggen?',()=>{A.stang();las('Bevis 9',[{f:4,t:'"Två män och ett föremål. Vi har inte kunnat identifiera föremålet", säger Börje.\n\nPå kepsen till vänster står det GÖTE.'}],'Lägg tillbaka')},'📷',1],
  S.s>=8&&['Det var en inköpslista, Börje','Han ler, nästan medlidsamt. "Det är precis vad de vill att vi ska tro."','🛒'],
  S.s>=11&&['Sixten har kommit hem','"Någon har kommit hem", säger Börje. "Har du frågat honom om det?"','🏠']],'Jag ska gå nu')}
const gote=()=>S.s<1?[]:[{t:'Kände du Sixten?',h:'⚓',go:()=>{S.mott.gote=1;spara();A.val('Göte',S.s>=11?'"Så han lever, den snigeln! Han är skyldig mig en skiftnyckel."':S.s>=8?'"Har du träffat honom? Så hon flyter! Elva år byggde vi på henne. Säg åt honom att jag vill ha tillbaka min skiftnyckel."':'"Bästa vän jag har haft. Vi byggde på något ihop i mitt båthus i elva år. Det skulle bli en överraskning till hans fru. Mer får jag inte säga, jag har lovat."',[slut('Tack, Göte')])}}]
function prata(){
 if(S.s<=7){steg(8)
  val('"Äntligen! Är det du som har varorna?"',[{t:'Varorna?',h:'❓',go:()=>val('"Bullarna! Pizzan! Jag har ju målat upp hela listan. En snurra, en trekant med en salami på, en blixt och en sådan där choklad med rutor. Hur svårt kan det vara?"',[
   {t:'Var det en INKÖPSLISTA?',h:'🛒',go:()=>val('"Till Maj-Britt! Jag satte den där jag visste att hon går förbi. I tornet, dit kom hon med kaffe. Hos hennes mor i Tumbo. Vid skolan, där hon jobbade. Och kiosken, där hon ringde sin syster. Hon måste ha haft fullt upp."',[
    {t:'Varför gick du inte bara hem?',h:'🏠',go:()=>val('"Jag lutade mig mot fel spak. Nattåget stod, hela byn vaknade, och jag smög ner i båten. Jag tänkte komma hem efter en dag. Sen var det pinsamt att det hade gått två."',[
     {t:'Det har gått sex ÅR, Sixten',h:'😳',go:()=>val('"Ja, det blev ju inte mindre pinsamt." Magen kurrar så att skrovet skallrar.',[{t:'Det sitter ett sällskap i en bunker …',h:'👽',go:()=>val('"I min potatiskällare? Det förklarar vart sylten tog vägen."',[{t:'Jag handlar åt dig',h:'🛒',go:beratta}])},{t:'Jag handlar åt dig',h:'🛒',go:beratta}])}])}])}])}]);return}
 if(S.s===8){const k=kvar();if(k.length)return val('"Har du varorna? Det fattas '+k.map(([i,n])=>antal(i,n)).join(', ')+'. ICA ligger precis där uppe. Jag väntar."',[slut('Jag kommer strax')])
  return val('"Är det där … är det färska bullar?"',[{t:'Ge Sixten varorna',h:'🛍️',go:lamna},slut('Vänta lite')])}
 if(S.s===9)return val('"Har du gett henne brevet? Nej, säg inget. Jo, säg."',[slut('Jag går dit nu')])
 const ak={t:med()?'Kör!':'Kliv ombord',h:'⚓',go:()=>{A.stang();if(med())be('ak');else ga()}}
 if(S.s===10)return val('"Hon har kappan på sig. Då är hon inte arg. Eller så är hon jättearg. Nej, nu ler hon. Kom ombord, vi har något att göra klart."',[ak,slut('Inte än')])
 val(['"Mätt och belåten. Ska vi ta en sväng?"','"Maj-Britt säger att jag får köra om jag är hemma till middagen."','"Radarn? Den är av. Jag kör på lukten av bullar."','"Du berättar väl inte för sällskapet? De har så roligt."'][random()*4|0],[ak,slut('En annan gång')])}
function beratta(){val('"Då säger vi så. '+lista()[0].toUpperCase()+lista().slice(1)+'. Skriv upp det. Eller måla det på en vägg, det gjorde jag."',[slut('Jag är strax tillbaka')]);A.notify('🛒 Handla på ICA: '+lista(),6)}
function lamna(){if(kvar().length)return prata();VARA.forEach((id,i)=>A.ta(id,S.kod[i]));val('Han äter en hel bulle utan att andas. "Du är snäll. Då vågar jag be om en sak till." Han drar fram ett brev, fuktigt i kanterna. "Ge det här till Maj-Britt. Gula huset, precis där borta. Jag ser hennes lampa härifrån."',[{t:'Ta brevet',h:'✉️',go:()=>{A.stang();steg(9);A.notify('✉️ Brevet är till Maj-Britt, i det gula huset vid vattnet',5)}}])}
// vad de säger under turen: [sekund, vem, vad]. Den första turen är med Maj-Britt, sedan blir det vanliga turer
const FORSTA=[[1.2,'s','Sitt still, Maj-Britt. Hon går i två knop.'],[5.4,'m','Så det var DET HÄR ni höll på med i båthuset.'],[9.6,'s','Elva år. Hon skulle vara klar till min pension.'],[13.8,'s','Jag tänkte bjuda ut dig under bron. Som då.'],[18.2,'m','Det var här du friade.'],[22.4,'s','Och du sa: kör hem, jag fryser.'],[26.6,'m','Men sen sa jag ja.'],[33,'s','Jag lutade mig mot fel spak. Nattåget stod i två timmar.'],[37.6,'m','Du hade kunnat säga förlåt.'],[42.4,'s','… Förlåt.'],[46.4,'m','Så. Det tog bara sex år.'],[53,'s','Jag såg lampan varje natt.'],[57.4,'m','Den var till dig, din snigel.'],[65,'m','Men du. Vem köper fryspizza till sin egen fest?'],[69.4,'s','Jag var hungrig!'],[76,'s','Nu lägger vi till. Akta fingrarna.']]
const SVANG=[[1.5,'s','Håll i er. Eller låt bli, det går två knop.'],[9,'s','Alla tror att bron öppnade sig av sig själv.'],[14,'s','Jag skulle bara släcka lampan. Fel spak.'],[19,'m','Det säger han till alla.'],[27,'s','Man lever gott här nere. Tyst. Inga möten.'],[36,'m','Och ingen disk, märkte jag.'],[45,'s','UFO:t? Nej, det är julgransbelysning. Tre för två.'],[56,'s','En gång till under bron, bara för att vi kan.'],[66,'m','Middag klockan sex, Sixten.'],[75,'s','Nu lägger vi till. Akta fingrarna.'],[82,'s','Slå på klockan om ni saknar mig!']]

// ---------------------------------------------------------------- knappen (E)
const lyser=()=>(V?.lys||0)>.55
function label(bil){
 if(!P?.park||!G||A.home())return ''
 if(med()){if(bil)return kor()?'':'Kliv av ubåten';return kor()?'':lok.f>-1.05?'Prata med Sixten':S.s>=10&&!lok.klar&&lok.f>-1.95?'Kör en sväng':'Gå i land'}
 if(bil)return ''
 const {x,z}=P,nara=(q,r)=>hypot(x-q[0],z-q[1])<r
 if(nere()){const u=x-RX,v=z-RZ,l=[['Klättra upp',3.9,-.1,1.2],[S.s===6?'Spela upp bandet':'Spela bandet igen',-3.2,-2.3,1.3],['Läs papperslappen',-.95,-2.3,1.1],['Titta på väggen',.95,-2.1,1.3],['Läs morsetavlan',3.4,-1.9,1.2],['Titta i säckarna',-3.3,1.8,1.4],['Prata med '+(S.mott.borje?'Börje':'mannen'),BUR[0],BUR[1],1.7]].map(q=>[q[0],hypot(u-q[1],v-q[2]),q[3]]).filter(q=>q[1]<q[2]).sort((a,b)=>a[1]-b[1])[0];return l?l[0]:''}
 for(const k in FIG){const f=FIG[k];if(k!=='borje'&&f.syns&&!f.ombord&&hypot(x-f.x,z-f.z)<2.1)return f.knapp}
 if(nara(LADA,1.5))return 'Läs på brevlådan'
 if(V.torn&&nara(V.torn,1.5)&&(P.level||0)+A.mark(x,z)>11)return 'Läs loggboken'
 if(nara(GRAV,2.6))return z<GRAV[1]-.15?'Titta på baksidan av stenen':'Läs gravstenen'
 if(WALL&&hypot(x-WALL.x,z-WALL.z)<30&&lyser()&&S.s>=2)return 'Titta på märket'
 if(nara(KIOSK,1.9))return S.s===3?'Svara i telefonen':'Lyft luren'
 if(nara(LUCKA,2))return S.s>5?'Klättra ner i luckan':'Undersök luckan'
 if(redo()&&!kor()&&nara(LAND,4.2))return ombord()<PLATSER&&(S.s>=11||S.s<10&&andra().length)?'Kliv ombord på ubåten':'Prata med Sixten'
 if(nara(KLOCKA,1.8))return 'Slå på skeppsklockan'
 return ''}
function use(l){
 if(l==='Läs loggboken'){
  las('Brovaktens loggbok · S. Broman',['3 maj\nEn segelbåt, två knop. Maj-Britt kom upp med kaffe och bullar. Hon säger att jag är långsam. Jag sa att det är bron som är långsam.\n\n22 september\nHarald var här och spelade schack. Jag funderar på mitt drag till i vår.\n\n30 oktober\nGöte säger att hon är klar. Ingen får veta något, allra minst Maj-Britt.',
   '13 november\nSista passet i natt. Trettiotre år. Maj-Britt bakar. Jag har aldrig varit så nervös.\n\n14 november, 03.12\nBron öppnade sig av sig själv. Inget fartyg är anmält.\n\n03.14\nNågonting går under. Inga lanternor. Bara ett brummande.\n\nSedan är sidorna tomma.',
   {f:0,t:'Sist i boken ligger ett foto. På skåpet bredvid hänger ett papper med en spiral. Överkanten är avriven, och längst ner står det med samma handstil:\n\n"1 av 4. Fortsättning på baksidan av min sten."'}],S.s<1?'Ta fotot och anteckningsboken':'Lägg tillbaka',()=>{if(S.s<1){steg(1);A.notify('📓 Du fick Sixtens anteckningsbok, ett foto och det första märket · ledtråden står också under Achievements i telefonen',6)}if(!A.har('sixbok'))A.ge('sixbok')});return true}
 if(l==='Läs gravstenen'){las('Gravstenen','SIXTEN BROMAN\nBROVAKT\n* 1953      †\n\nHAR INTE BRÅTTOM\n\nLängst ner, med mindre bokstäver: SE ÄVEN BAKSIDAN.');return true}
 if(l==='Titta på baksidan av stenen'){
  if(S.s<1)las('Baksidan','Någon har ristat en triangel med ett öga. Det säger dig ingenting. Än.')
  else las('Det andra märket',['En triangel med ett öga, djupt ristad. Under den står det:\n\n"2 AV 4. MER FINNS DÄR BARNEN GÅR IN, UPPE PÅ DET SVARTA. TA BILEN. DET SYNS BARA I LJUSET."',{f:1,t:'Bakom blommorna sitter ett foto instucket i en plastficka. På baksidan finns en bit av en karta.'}],'Ta fotot',()=>{if(S.s===1){steg(2);A.notify('◬ Märke 2 av 4 · och en kartbit',4)}});return true}
 if(l==='Titta på märket'){las('Det tredje märket',['En blixt, målad med vägfärg från bron. Den lyser bara när strålkastarna träffar den. Under den står det med små bokstäver:\n\n"3 AV 4. RESTEN TAR JAG PÅ TELEFON. KIOSKEN DÄR DET LUKTAR PIZZA. SVARA DEN HÄR GÅNGEN."',{f:2,t:'Bakom stupröret är ett foto fasttejpat. Ännu en bit av kartan.'}],'Ta fotot',()=>{if(S.s===2){steg(3);A.notify('⚡ Märke 3 av 4 · ännu en kartbit',4)}});return true}
 if(l==='Lyft luren'){pling(425,.9,.06);A.notify(S.s>3?'"'+S.kod.join(' … ')+' …" Rösten börjar om, om och om igen':'Tuuut. Linjen är död. Någon har ristat ett rutnät i glaset',4);if(S.s>3)rost(S.kod.join(', ')+'.',.6,.3);return true}
 if(l==='Svara i telefonen'){const t=S.kod.map(v=>['','ett','två','tre','fyra'][v]);las('En röst i luren',['Det sprakar. En mansröst, långsam och entonig:\n\n"… '+t.join(' … ')+' …"\n"… '+t.join(' … ')+' …"\n"… Samma ordning som lapparna. Och glöm inte kv…"\n\nKlick.',{f:3,t:'I glaset har någon ristat det sista märket: ett rutnät, "4 av 4". I myntfacket ligger ett foto med den sista kartbiten på baksidan.'}],'Skriv upp siffrorna',()=>{if(S.s===3){steg(4);A.notify('▦ Märke 4 av 4 · nu har du hela kartan i bitar',4);if(!A.har('sixbok'))A.ge('sixbok');setTimeout(()=>{if(!oppen&&!P.talk&&P.park)bok()},700)}});rost(t.join(', ')+'. '+t.join(', ')+'. Samma ordning som lapparna.',.6,.3);return true}
 if(l==='Läs papperslappen'){las('Bevis 12','Ett avrivet papper, inplastat och numrerat. Det är överkanten till något. Handstilen är Sixtens:\n\n"Maj-Britt! Var snäll och köp med dig hem:"\n\nUnder har någon annan skrivit med röd penna: "Saknar betydelse. /Börje"');return true}
 if(l==='Läs på brevlådan'){las('Brevlådan','S & M-B BROMAN\n\n'+(S.s<11?'Den är tömd och putsad. I fönstret bakom lyser en lampa, fast det är mitt på dagen.':'Någon har målat dit en liten snigel bredvid namnen.'));return true}
 for(const k in FIG){const f=FIG[k];if(!f.syns||f.ombord||hypot(P.x-f.x,P.z-f.z)>2.6)continue;if(l===f.knapp||k==='borje'&&/^Prata med (Börje|mannen)$/.test(l)){f.prata();return true}}
 if(l==='Undersök luckan'){las4();return true}
 if(l==='Klättra ner i luckan'){ner();return true}
 if(l==='Klättra upp'){upp();return true}
 if(l==='Titta på väggen'){las('Sällskapet Öppen Bro','Hela väggen är full av foton, kartor och röda trådar. Alla går till samma sak: ett tefat under Kvicksundsbron.\n\nSpiralen: deras galax.\nTriangeln: det allseende ögat.\nBlixten: motorn.\nRutnätet: landningsplatsen.\n\nLängst ner sitter en liten gul lapp: "Sven tror att det är mat. Sven får inte vara med längre."');return true}
 if(l==='Läs morsetavlan'){las('Morsetavlan','H  · · · ·\nI   · ·\nJ  · – – –\nK  – · –\nL  · – · ·\nM  – –\nN  – ·');return true}
 if(l==='Titta i säckarna'){las('Säckarna','Potatis. Massor av potatis. Och fyra tomma burkar där det står "Sylt, Sixtens".');return true}
 if(l==='Spela upp bandet'||l==='Spela bandet igen'){const t='Sällskapet Öppen Bro, band sju. Vi har äntligen tytt märkena. De är ett meddelande till oss.\n\nVi vet också hur man svarar. De lyssnar på skeppsklockan vid Piren. Slå byns första bokstav i morse. Tavlan hänger på väggen.\n\nStå still när de kommer. Och ta med något att bjuda på. Allt tyder på att de är hungriga.';las('Band 7','"'+t+'"','Stäng av',()=>{if(S.s===6){steg(7);A.notify('🔔 Skeppsklockan vid Piren. Byns första bokstav',4)}});rost(t,.85,.5);return true}
 if(l==='Slå på skeppsklockan'){klockan();return true}
 if(l==='Prata med Sixten'){if(S.s<7){val('"Hej hej. Jag väntar på någon annan. Någon med bullar."',[slut('Okej …')]);return true}prata();return true}
 if(l==='Kliv ombord på ubåten'){ga();return true}
 if(l==='Kör en sväng'){be('ak');return true}
 if(l==='Kliv av ubåten'||l==='Gå i land'){av();return true}
 return false}

// ---------------------------------------------------------------- platserna i världen
function plats(D_,{addPad,inside,height}){
 D=D_;Y=height;addPad(RX,RZ,0,RU*2+2,RV*2+2,Y);inside.push({x:RX,z:RZ,c:1,s:0,w:RU+1,d:RV+1})
 const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||hypot(x-LUCKA[0],z-LUCKA[1])<3.3||hypot(x-KIOSK[0],z-KIOSK[1])<2.5
 D.fixtures.push([...GRAV,1.1,.3,0,1.6],[KIOSK[0],KIOSK[1],.95,.95,KIOSK[2],2.4],[...KLOCKA,.35,.35,0,2],[LADA[0],LADA[1],.3,.3,0,1.2],[BANK[0],BANK[1],1.7,.5,-BANK[2],.8])
 if(D.wings?.[0]){const [x,z,w,,a]=D.wings[0],k=a+PI/2,wx=x-cos(a)*w/2,wz=z-sin(a)*w/2,f=-1.15,r=.17;WALL={x:wx+cos(k)*f-sin(k)*r,z:wz+sin(k)*f+cos(k)*r,nx:-cos(a),nz:-sin(a),bx:x,bz:z}}}
// en låda med hörnfärger, allt i ett enda nät
function nat(){const pos=[],col=[],C=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler()
 const geo=(g,x,y,z,c,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;M.compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(1,1,1));g.applyMatrix4(M);const p=g.attributes.position.array;for(let i=0;i<p.length;i++)pos.push(p[i]);C.set(c);for(let i=0;i<p.length/3;i++)col.push(C.r,C.g,C.b)}
 return {geo,pos,col,C,lada:(x,y,z,w,h,d,c,rx,ry,rz)=>geo(new T.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz),ror:(x,y,z,R,h,c,rx,ry,rz,R2=R,n=12)=>geo(new T.CylinderGeometry(R2,R,h,n),x,y,z,c,rx,ry,rz),
  klar(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=new T.Mesh(g,mat||new T.MeshLambertMaterial({vertexColors:true}));m.castShadow=m.receiveShadow=true;return m}}}
const skylt=(p,t,w,h,x,y,z,ry=0,rx=0,ljus=false)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new (ljus?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');p.add(m);return m}
function bygg(scene){
 V={lys:0};G=new T.Group();scene.add(G)
 // 1. loggboken på bordet i kontrollrummet och märket på ett papper på skåpet
 {const v=globalThis.TORN?.varld;if(v){const [x,z]=v(TORN.u,TORN.v),A0=-1.92865,h=4.85+8.5;V.torn=v(TORN.u,TORN.v-.55);const n=nat(),[bx,bz]=v(TORN.u,4.93);n.lada(bx,h+.79,bz,.34,.03,.26,0x4a2c1c,0,-A0);n.lada(bx,h+.812,bz,.31,.012,.235,0xefe6cf,0,-A0);G.add(n.klar())
   const [px,pz]=v(...TORN.hyg);const m=skylt(G,duk(256,320,(c,W,H)=>{c.fillStyle='#efe6cf';c.fillRect(0,0,W,H);marke(c,0,W/2,H*.42,78,'#a3261c',.1);c.fillStyle='#2c2417';c.textAlign='center';c.font='italic bold 30px Georgia';c.fillText('1 av 4',W/2,H*.82);c.font='italic 17px Georgia';c.fillText('Fortsättning på baksidan av min sten',W/2,H*.91,W-16);c.globalCompositeOperation='destination-out';c.beginPath();c.moveTo(0,0);for(let i=0;i<=16;i++)c.lineTo(i*16,8+(i*7919%13));c.lineTo(W,0);c.fill()}),.46,.575,px,h+1.35,pz,0);const [qx,qz]=v(TORN.hyg[0]-1,TORN.hyg[1]);m.rotation.y=atan2(qx-px,qz-pz);V.lapp=m}}
 // 2. gravstenen: framsidan mot söder, märket på baksidan
 {const [x,z]=GRAV,y=A.mark(x,z),n=nat();n.lada(x,y+.62,z,.95,1.3,.22,0x6f756f,.05);n.geo(new T.CylinderGeometry(.475,.475,.22,18,1,false,PI/2,PI),x,y+1.27,z+.032,0x6f756f,PI/2+.05,0,0);n.lada(x,y+.06,z,1.2,.16,.42,0x59605a);for(const [u,v,s] of [[-.4,.2,.2],[.42,.35,.17],[-.3,1.45,.13],[.36,1.1,.11]])n.geo(new T.SphereGeometry(s,7,5).scale(1,.6,.5),x+u,y+v,z+.1,0x5d7a3a);G.add(n.klar())
  skylt(G,duk(384,400,(c,W,H)=>{c.fillStyle='#23271f';c.textAlign='center';c.font='bold 42px Georgia';c.fillText('SIXTEN',W/2,70);c.fillText('BROMAN',W/2,120);c.font='bold 26px Georgia';c.fillText('BROVAKT',W/2,170);c.fillText('* 1953      †',W/2,226);c.font='italic 24px Georgia';c.fillText('Har inte bråttom',W/2,284);c.font='15px Georgia';c.fillText('SE ÄVEN BAKSIDAN',W/2,376)}),.86,.90,x,y+.80,z+.130,0,.05)
  skylt(G,duk(256,256,(c,W,H)=>marke(c,1,W/2,H/2,92,'#1c2019',.12)),.74,.74,x,y+.80,z-.103,PI,-.05)}
 // 3. blixten på skolans gavel: nästan osynlig tills strålkastarna träffar den
 if(WALL){const y=A.mark(WALL.bx,WALL.bz)+5.05,m=skylt(G,duk(512,640,(c,W,H)=>{marke(c,2,W/2,H*.42,190,'#f4ffd0',.10);c.fillStyle='#f4ffd0';c.textAlign='center';c.font='bold 27px Georgia';c.fillText('RESTEN TAR JAG PÅ TELEFON.',W/2,H*.86);c.fillText('KIOSKEN DÄR DET LUKTAR PIZZA.',W/2,H*.93)}),2.7,3.37,WALL.x,y,WALL.z,atan2(WALL.nx,WALL.nz),0,true);m.material.opacity=.02;m.material.depthWrite=false;V.blixt=m;WALL.y=y}
 // 4. telefonkiosken
 {const [x,z,a]=KIOSK,y=A.mark(x,z),g=new T.Group();g.position.set(x,y,z);g.rotation.y=PI/2-a;G.add(g);const n=nat(),R=0xb3352a,w=.46;n.lada(0,.06,0,1.02,.14,1.02,0x777b78);for(const i of [-1,1])for(const k of [-1,1])n.lada(i*w,1.2,k*w,.08,2.2,.08,R);n.lada(0,2.36,0,1.06,.20,1.06,R);n.lada(0,2.49,0,.86,.08,.86,0x8d2a21);for(const k of [-1,1])for(const h of [.34,1.05])n.lada(k*w,h,0,.05,.06,.9,R);for(const h of [.34,1.05])n.lada(0,h,-w,.9,.06,.05,R)
  n.lada(0,1.32,-.36,.36,.52,.14,0x2c3032);n.lada(-.09,1.42,-.26,.07,.26,.07,0x111314);n.lada(.07,1.40,-.28,.14,.15,.02,0xc9ccc8);n.lada(0,1.02,-.32,.46,.03,.24,0x8b8f8c);g.add(n.klar())
  const glas=new T.MeshLambertMaterial({color:0xbfe0e6,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});for(const [px,pz,r] of [[-w,0,PI/2],[w,0,PI/2],[0,-w,0]]){const m=new T.Mesh(new T.PlaneGeometry(.86,2.0),glas);m.position.set(px,1.25,pz);m.rotation.y=r;m.renderOrder=2;g.add(m)}
  for(const r of [0,PI/2,PI,-PI/2])skylt(g,duk(256,48,(c,W,H)=>{c.fillStyle='#f2efe4';c.fillRect(0,0,W,H);c.fillStyle='#1d2326';c.font='bold 32px Arial';c.textAlign='center';c.fillText('TELEFON',W/2,36)}),.8,.15,sin(r)*.535,2.36,cos(r)*.535,r);skylt(g,duk(256,256,(c,W,H)=>marke(c,3,W/2,H/2,95,'#f4fbff',.07)),.4,.4,w+.01,1.55,0,PI/2);skylt(g,duk(256,256,(c,W,H)=>marke(c,3,W/2,H/2,95,'#f4fbff',.07)),.4,.4,w-.012,1.55,0,-PI/2)
  V.lur=new T.Mesh(new T.BoxGeometry(.72,.02,.72),new T.MeshBasicMaterial({color:0xfff0c4}));V.lur.position.set(0,2.24,0);g.add(V.lur)}
 // 5. luckan i skogen
 {const [x,z]=LUCKA,y=A.mark(x,z),n=nat();n.ror(x,y+.08,z,.98,.34,0x7f837b,0,0,0,.92,20);n.ror(x,y+.27,z,.78,.08,0x4e5a52,0,0,0,.76,20);n.lada(x+.35,y+.36,z,.10,.10,.62,0x2d3330);for(const [u,v,s] of [[-.75,.4,.3],[.6,-.75,.34],[-.5,-.8,.26],[.85,.55,.28]])n.geo(new T.SphereGeometry(s,7,5).scale(1,.45,1),x+u,y+.14,z+v,0x55702f);for(let i=0;i<16;i++){const a=i*2.4,q=1.2+(i%5)*.3;n.lada(x+cos(a)*q,y+.03,z+sin(a)*q,.32,.02,.09,i%2?0x7a5a2c:0x8a6a34,0,a)}G.add(n.klar())
  skylt(G,duk(512,128,(c,W,H)=>{c.fillStyle='#1b211d';c.fillRect(0,0,W,H);LASORDN.forEach((m,i)=>marke(c,m,64+i*128,H/2,44,'#d9dfc9',.12))}),.9,.225,x-.14,y+.316,z+.08,PI/2,-PI/2)}
 // 7. skeppsklockan på betongen vid Piren
 {const [x,z]=KLOCKA,y=A.mark(x,z),n=nat();n.lada(x,y+1.0,z,.16,2.0,.16,0x4b3a2a);n.lada(x+.24,y+1.92,z,.64,.10,.12,0x4b3a2a,0,0,0);n.lada(x+.16,y+1.74,z,.36,.06,.08,0x4b3a2a,0,0,.7);n.ror(x,y+.05,z,.26,.10,0x565b58);G.add(n.klar());V.klocka=new T.Group();V.klocka.position.set(x+.42,y+1.86,z);const k=nat();k.geo(new T.LatheGeometry([[.0,-.02],[.07,-.03],[.10,-.10],[.12,-.24],[.17,-.33],[.18,-.36],[.15,-.36]].map(q=>new T.Vector2(...q)),18),0,0,0,0x7f9a63);k.ror(0,-.34,0,.018,.12,0x3a3f35);k.geo(new T.SphereGeometry(.035,8,6),0,-.40,0,0x3a3f35);k.ror(0,-.56,0,.010,.32,0xd8c79a);const m=k.klar();m.material.side=T.DoubleSide;V.klocka.add(m);G.add(V.klocka)}
 // 8. hemma hos Bromans: brevlådan, bänken med två kaffekoppar och lampan som alltid är tänd
 {const [x,z,a]=BANK,y=A.mark(x,z),n=nat(),c=cos(a),s_=sin(a),b=(f,r,h,w,hh,d,k)=>n.lada(x+c*f-s_*r,y+h,z+s_*f+c*r,w,hh,d,k,0,PI/2-a,0);for(const r_ of [-.7,.7])b(0,r_,.22,.08,.44,.40,0x4a4d4a);for(const f of [-.13,.02,.17])b(f,0,.46,1.7,.05,.12,0x8a5c34);for(const h of [.66,.84])b(-.24,0,h,1.7,.12,.04,0x8a5c34);for(const r_ of [-.7,.7])b(-.24,r_,.66,.06,.5,.05,0x4a4d4a);for(const r_ of [-.12,.12])n.ror(x+c*.05-s_*r_,y+.53,z+s_*.05+c*r_,.04,.09,0xf4f1e6)
  const [u,v]=LADA,q=A.mark(u,v);n.lada(u,q+.5,v,.08,1.0,.08,0x5d4630);n.lada(u,q+1.12,v,.30,.28,.44,0x2f6b4f,0,-a,0);n.lada(u,q+1.28,v,.34,.05,.48,0x24523d,0,-a,0);const lx=x-s_*1.35,lz=z+c*1.35,ly=A.mark(lx,lz);n.lada(lx,ly+.55,lz,.07,1.1,.07,0x2c3032);n.lada(lx,ly+1.12,lz,.24,.04,.24,0x2c3032);n.lada(lx,ly+1.43,lz,.26,.05,.26,0x2c3032);G.add(n.klar())
  const ljus=new T.Mesh(new T.BoxGeometry(.17,.26,.17),new T.MeshBasicMaterial({color:0xffe2a0,fog:false}));ljus.position.set(lx,ly+1.27,lz);G.add(ljus);const w=duk(64,64,(c,W)=>{const g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#ffdf9acc');g.addColorStop(1,'#ffc86000');c.fillStyle=g;c.fillRect(0,0,W,W)}),sken=new T.Sprite(new T.SpriteMaterial({map:w,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sken.scale.setScalar(1.5);sken.position.copy(ljus.position);G.add(sken)
  skylt(G,duk(256,96,(c,W,H)=>{c.fillStyle='#f2efe4';c.fillRect(0,0,W,H);c.fillStyle='#1d2326';c.textAlign='center';c.font='bold 25px Georgia';c.fillText('S & M-B',W/2,40);c.fillText('BROMAN',W/2,74)}),.27,.10,u+c*.155,q+1.12,v+s_*.155,PI/2-a)}
 // folket: byggs först när man är i närheten (folk nedan)
 const [sx,sz,sa]=KIOSK;FIG.maj={koll:()=>S.s===10?(redo()||st.t1?'d':[KLOCKA[0]+1.7,KLOCKA[1]+1.4,-2.4]):S.s>10&&uppe()&&redo()?'d':HEMMA,knapp:'Prata med Maj-Britt',prata:prataMaj,ny:()=>dam(),hej:'Kaffe?'}
 FIG.hemma={koll:()=>S.s>10&&!st.t0?[HEMMA[0]+.75,HEMMA[1]-1.0,HEMMA[2]]:null,knapp:'Prata med Sixten',prata:()=>A.val('Sixten',['"Ssch. Jag är här för att diska."','"Slå på klockan om du vill åka en sväng. Då har jag en ursäkt."','"Harald hälsar. Han är sur."'][random()*3|0],[slut('Hej då')]),ny:()=>klader(globalThis.KVrider())}
 FIG.harald={koll:()=>[GRAV[0]-4.6,GRAV[1]-3.4,.6],knapp:'Prata med Harald',prata:prataHarald,ny:()=>harald(),hej:'Akta blommorna.'}
 FIG.sven={koll:()=>[sx-2.2,sz+1.9,.3],knapp:'Prata med Sven',prata:prataSven,ny:()=>sven(),hej:'Mm. Salami.'}
 FIG.borje={koll:()=>nere()?[RX+BUR[0],RZ+BUR[1],0,Y]:null,knapp:'Prata med Börje',prata:prataBorje,ny:()=>borje(),hej:'Schh! De lyssnar.'}
 bunker(scene);ubat(scene);banan()}

// ---------------------------------------------------------------- bunkern
function bunker(scene){
 const g=V.rum=new T.Group();g.position.set(RX,Y,RZ);g.visible=false;scene.add(g);const n=nat(),B=0x8b8d84,M=0x6e7169
 n.lada(0,-.05,0,RU*2,.1,RV*2,0x5a564c);n.lada(0,RH+.05,0,RU*2,.1,RV*2,0x74766e);for(const k of [-1,1]){n.lada(0,RH/2,k*(RV+.05),RU*2+.2,RH,.1,k<0?B:0x83857c);n.lada(k*(RU+.05),RH/2,0,.1,RH,RV*2,M)}
 for(let i=-4;i<=4;i+=2)n.lada(i,RH-.06,0,.12,.12,RV*2,0x5c5f57);for(const [z,h,r] of [[-2.9,2.2,.05],[-2.72,2.3,.035]])n.ror(0,h,z,r,RU*2,0x9a5a35,0,0,PI/2)
 // arbetsbänken med bandspelaren och radion
 n.lada(-2.4,.78,-RV+.40,4.3,.06,.78,0x7a5836);for(const u of [-4.4,-2.4,-.4])n.lada(u,.38,-RV+.4,.07,.76,.7,0x5a4028)
 n.lada(-3.2,.88,-RV+.42,.52,.14,.38,0x2b2e33);for(const k of [-1,1])n.ror(-3.2+k*.13,.965,-RV+.40,.10,.02,0xb9b4a4);n.lada(-3.2,.955,-RV+.57,.40,.02,.05,0xc9ccc8)
 n.lada(-1.7,1.0,-RV+.30,.70,.40,.32,0x3d4a3c);for(let i=0;i<4;i++)n.ror(-1.95+i*.16,.92,-RV+.47,.035,.03,0xd9d2bd,PI/2);n.lada(-1.62,1.10,-RV+.465,.34,.10,.01,0xf0c860);n.lada(-.95,.815,-RV+.4,.30,.012,.22,0xefe6cf,0,.2);n.ror(-.45,.86,-RV+.55,.045,.10,0xb3352a)
 // sängen, säckarna, hyllan med sylt och stegen upp
 n.lada(3.35,.42,-RV+.52,2.3,.14,.95,0x4c5a44);n.lada(3.35,.2,-RV+.52,2.2,.3,.85,0x3a3128);n.lada(4.2,.54,-RV+.52,.5,.12,.7,0xcfc7b0)
 for(const [u,v,s] of [[-4.1,1.6,.42],[-4.0,2.4,.46],[-4.15,2.9,.38],[-3.95,1.95,.36]])n.geo(new T.SphereGeometry(s,9,7).scale(1,1.15,.9),u,s*.95,v,0x9c8152);for(let i=0;i<9;i++)n.geo(new T.SphereGeometry(.06,6,5).scale(1.3,.8,1),-3.5+(i*37%10)*.05,.06,1.3+(i*53%17)*.1,0xb08a4e)
 for(const h of [.6,1.15,1.7])n.lada(RU-.24,h,2.2,.42,.04,1.9,0x6b4e30);for(const v of [1.28,3.1])n.lada(RU-.24,.95,v,.42,1.9,.05,0x6b4e30);for(let i=0;i<8;i++)n.ror(RU-.24,[.70,1.25][i%2],1.5+(i>>1)*.42,.07,.16,[0xc9ccc8,0x9d2f3c][i>3?1:0])
 for(const v of [-.42,.02])n.lada(RU-.12,RH/2,v,.05,RH,.05,0x7d8480);for(let h=.3;h<RH;h+=.32)n.lada(RU-.12,h,-.2,.04,.035,.44,0x7d8480);n.lada(RU-.45,RH-.02,-.2,.8,.04,.8,0x1c211e)
 n.lada(.2,1.15,1.6,0,0,0,0);const m=n.klar();m.castShadow=false;g.add(m)
 // lampan
 const L0=new T.Mesh(new T.SphereGeometry(.08,10,8),new T.MeshBasicMaterial({color:0xfff1c2}));L0.position.set(.2,RH-.42,0);g.add(L0);V.sladd=new T.Mesh(new T.CylinderGeometry(.008,.008,.4,5),new T.MeshBasicMaterial({color:0x141414}));V.sladd.position.set(.2,RH-.2,0);g.add(V.sladd)
 // konspirationsväggen
 skylt(g,duk(1024,768,(c,W,H)=>{
  c.fillStyle='#7d6545';c.fillRect(0,0,W,H);for(let i=0;i<2600;i++){c.fillStyle=i%2?'#6d573a33':'#94795433';c.fillRect(random()*W,random()*H,3,3)}
  const lapp=(x,y,w,h,r,f,farg='#efe6cf')=>{c.save();c.translate(x,y);c.rotate(r);c.fillStyle='#0004';c.fillRect(-w/2+5,-h/2+7,w,h);c.fillStyle=farg;c.fillRect(-w/2,-h/2,w,h);f(w,h);c.fillStyle='#b3261c';c.beginPath();c.arc(0,-h/2+9,7,0,7);c.fill();c.restore()}
  const text=(t,y,s,farg='#2c2417')=>{c.fillStyle=farg;c.font='bold '+s+'px "Comic Sans MS",Georgia';c.textAlign='center';c.fillText(t,0,y)}
  const P4=[[165,170,-.06,'DERAS GALAX'],[860,165,.05,'ÖGAT SOM SER ALLT'],[160,590,.05,'MOTORN'],[865,585,-.05,'LANDNINGSPLATSEN']]
  P4.forEach(([x,y,r,t],i)=>lapp(x,y,215,235,r,(w,h)=>{marke(c,i,0,-14,68,'#1c1a17',.11);text(t,h/2-16,t.length>14?18:22,'#a3261c')}))
  lapp(512,370,400,290,.01,(w,h)=>{c.fillStyle='#223347';c.fillRect(-w/2+14,-h/2+20,w-28,h-70);c.strokeStyle='#c9d4dd';c.lineWidth=7;c.beginPath();c.moveTo(-w/2+16,-46);c.lineTo(w/2-16,-46);for(const k of [-120,0,120]){c.moveTo(k,-46);c.lineTo(k,60)}c.stroke();c.fillStyle='#9dff7a';c.beginPath();c.ellipse(46,24,78,20,0,0,7);c.fill();c.beginPath();c.ellipse(46,10,32,20,0,PI,0);c.fill();c.fillStyle='#9dff7a44';c.beginPath();c.moveTo(6,34);c.lineTo(86,34);c.lineTo(140,88);c.lineTo(-48,88);c.fill();text('14 NOV · 03.12',h/2-18,27,'#a3261c')})
  c.fillStyle='#efe6cf';c.font='bold 46px "Comic Sans MS",Georgia';c.textAlign='center';c.fillText('VAD GICK UNDER BRON?',512,72);c.font='bold 40px "Comic Sans MS",Georgia';c.fillStyle='#ffd24a';c.fillText('DE KOMMER TILLBAKA',512,705)
  c.strokeStyle='#c4241a';c.lineWidth=4;for(const [x,y] of P4){c.beginPath();c.moveTo(x,y-104);c.lineTo(512,236);c.stroke()}
  lapp(512,600,170,62,-.04,()=>{c.fillStyle='#2c2417';c.font='13px "Comic Sans MS",Georgia';c.textAlign='center';c.fillText('Sven tror att det är mat.',0,2);c.fillText('Sven får inte vara med längre.',0,20)},'#ffe86b')}),2.5,1.87,.95,1.42,-RV+.012,0)
 skylt(g,duk(400,560,(c,W,H)=>{c.fillStyle='#e9e2c8';c.fillRect(0,0,W,H);c.strokeStyle='#2c2417';c.lineWidth=8;c.strokeRect(12,12,W-24,H-24);c.fillStyle='#2c2417';c.textAlign='center';c.font='bold 44px Georgia';c.fillText('MORSE',W/2,72);c.textAlign='left';c.font='bold 42px monospace';[['H','····'],['I','··'],['J','·–––'],['K','–·–'],['L','·–··'],['M','––'],['N','–·']].forEach(([a,b],i)=>{c.fillText(a,62,142+i*58);c.fillText([...b].join(' '),130,142+i*58)})}),.72,1.0,3.4,1.62,-RV+.012,0)
 skylt(g,duk(512,128,(c,W,H)=>{c.fillStyle='#d9d4c2';c.font='bold 40px Georgia';c.textAlign='center';c.fillText('SÄLLSKAPET ÖPPEN BRO',W/2,56);c.font='italic 28px Georgia';c.fillText('möte varje tisdag, ta med fika',W/2,100)}),2.2,.55,-2.4,1.9,-RV+.012,0)}

// ---------------------------------------------------------------- ubåten
function ubat(scene){
 const g=V.sub=new T.Group();g.rotation.order='YXZ';g.visible=false;scene.add(g);const n=nat(),GR=0x47585a,DK=0x37474a,RO=0x7d3a2a
 // skrovet: ovala tvärsnitt från aktern till fören [f, bredd, höjd]
 const SN=[[-6.4,.05,.08],[-5.8,.36,.42],[-4.8,.80,.80],[-3.2,1.12,1.02],[0,1.24,1.10],[3.0,1.18,1.06],[4.6,.96,.90],[5.6,.60,.62],[6.15,.22,.26],[6.3,.02,.03]],K=14,cy=-.38
 for(let i=1;i<SN.length;i++)for(let k=0;k<K;k++){const p=(s,j)=>{const a=j/K*2*PI;return [s[0],cy+s[2]*cos(a),s[1]*sin(a)]},a=p(SN[i-1],k),b=p(SN[i],k),c=p(SN[i],k+1),d=p(SN[i-1],k+1),y=(a[1]+c[1])/2;n.C.set(y<-.75?RO:(i*7+k*5)%23===0?0x7a5b41:GR);for(const q of [a,c,b,a,d,c]){n.pos.push(...q);n.col.push(n.C.r,n.C.g,n.C.b)}}
 n.lada(-.3,DACK-.10,0,8.4,.16,1.42,DK);n.lada(4.3,DACK-.12,0,1.2,.12,.9,DK);n.lada(-4.8,DACK-.13,0,.9,.1,.9,DK);for(let f=-4.2;f<.4;f+=.3)n.lada(f,DACK-.012,0,.03,.02,1.36,0x2b383a)
 // tornet med luckan, periskopet och radioantennen
 n.geo(new T.CylinderGeometry(.62,.72,1.35,18).scale(1.65,1,1),1.6,DACK+.62,0,GR);n.geo(new T.TorusGeometry(.60,.045,7,22).scale(1.65,1,1),1.6,DACK+1.30,0,DK,PI/2);n.lada(1.6,DACK+1.27,0,1.75,.04,1.0,0x1a2223);n.ror(2.35,DACK+2.0,.1,.05,1.5,0x8c9694);n.lada(2.42,DACK+2.76,.1,.24,.13,.12,0x8c9694);n.lada(2.55,DACK+2.76,.1,.02,.09,.09,0x9fd8e8);n.ror(.86,DACK+1.95,-.22,.012,1.35,0x20282a,0,0,.12,.005,5);n.geo(new T.CylinderGeometry(.36,.36,.05,18),2.72,DACK+1.60,0,DK,0,0,PI/2+.25)
 for(const s of [-1,1]){n.lada(5.0,cy,s*1.05,.9,.06,.9,DK);n.lada(-5.4,cy,s*.8,.8,.06,1.0,DK);for(const f of [-4.2,-3.1,-2.0,-.9,.2])n.ror(f,DACK+.42,s*.68,.016,.86,0x8c9694);n.lada(-2,DACK+.84,s*.68,4.4,.025,.025,0x8c9694);n.lada(-2,DACK+.46,s*.68,4.4,.018,.018,0x8c9694)}
 n.lada(-5.7,.2,0,.8,1.2,.07,DK);n.ror(-6.45,cy,0,.10,.3,0xa98a4a,0,0,PI/2);for(let k=0;k<4;k++)n.lada(-6.5,cy+cos(k*PI/2)*.15,sin(k*PI/2)*.15,.05,k%2?.10:.30,k%2?.30:.10,0xa98a4a)
 n.lada(-.45,DACK+.17,.42,.34,.32,.18,0xe0d8c4);n.ror(-.45,DACK+.38,.42,.09,.015,0xe0d8c4,PI/2)   // en matkasse som hänger på relingen, tom
 n.lada(3.8,DACK+1.52,.05,3.55,.012,.012,0x20282a,0,0,-.625)   // tråden till ljusslingan mot fören
 const m=n.klar();m.material.side=T.DoubleSide;g.add(m)
 for(const s of [-1,1]){skylt(g,duk(512,150,(c,W,H)=>{c.fillStyle='#e6e2d2';c.font='bold 118px Arial';c.textAlign='center';c.fillText('U-56',W/2,112)}),1.3,.38,1.6,DACK+.72,s*.705,s>0?0:PI,s>0?-.07:-.07);skylt(g,duk(512,110,(c,W,H)=>{c.fillStyle='#e6e2d2';c.font='italic bold 74px Georgia';c.textAlign='center';c.fillText('BULLEN',W/2,80)}),1.3,.28,4.2,.16,s*(1.02),s>0?0:PI,-.28)}
 // julgransbelysningen runt relingen, tornet och fören
 const pt=[];for(const s of [-1,1])for(let f=-4.2;f<=.25;f+=.28)pt.push([f,DACK+.90-.10*abs(sin((f+4.2)/1.1*PI)),s*.68]);for(let i=0;i<20;i++){const a=i/20*2*PI;pt.push([1.6+cos(a)*1.05,DACK+1.36,sin(a)*.64])}for(let i=0;i<9;i++)pt.push([2.35+i*.36,DACK+2.55-i*.26,.1-.01*i])
 V.ljus=new T.InstancedMesh(new T.SphereGeometry(.045,6,5),new T.MeshBasicMaterial({fog:false}),pt.length);const o=new T.Object3D(),c=new T.Color(),F=[0xff4d3d,0xffd24a,0x55e06a,0x59b8ff,0xff8ad8];pt.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.updateMatrix();V.ljus.setMatrixAt(i,o.matrix);V.ljus.setColorAt(i,c.set(F[i%5]))});V.ljus.frustumCulled=false;V.lf=F;g.add(V.ljus)
 // skenet under vattnet: en ring av ljus och en stråle
 const glod=duk(64,64,(c,W)=>{const q=c.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,'#ffffff');q.addColorStop(.35,'#b8ffd0aa');q.addColorStop(1,'#60ff9000');c.fillStyle=q;c.fillRect(0,0,W,W)}),gm=V.gm=new T.MeshBasicMaterial({map:glod,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:0});V.ring=new T.Group();V.ring.visible=false;scene.add(V.ring)
 for(let i=0;i<13;i++){const q=new T.Mesh(new T.PlaneGeometry(1,1),gm);q.rotation.x=-PI/2;q.scale.setScalar(i?3.4:13);q.renderOrder=3;V.ring.add(q)}
 V.sm=new T.MeshBasicMaterial({color:0x8dffb0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});V.strale=new T.Mesh(new T.CylinderGeometry(6.5,3.2,34,24,1,true),V.sm);V.strale.position.y=17;V.strale.renderOrder=3;V.ring.add(V.strale)
 // skummet när den bryter ytan, och svallet
 V.skum=new T.Mesh(new T.RingGeometry(.72,1,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));V.skum.rotation.x=-PI/2;V.skum.renderOrder=2;scene.add(V.skum)
 {const N=V.N=22,gs=new T.BufferGeometry(),ix=[];gs.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3*3),3));gs.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3*4),4));for(let i=1;i<N;i++)for(let j=0;j<2;j++){const a=i*3+j,b=a-3;ix.push(b,b+1,a,b+1,a+1,a)}gs.setIndex(ix);V.svall=new T.Mesh(gs,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));V.svall.frustumCulled=false;V.svall.renderOrder=1;V.svall.visible=false;scene.add(V.svall)}}
const bit=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m},hoger=f=>f.arms.find(a=>a[1]<0)[2]
function glasogon(f){const m=new T.MeshLambertMaterial({color:0x2a2622});for(const k of [-1,1]){const r=new T.Mesh(new T.TorusGeometry(.042,.007,5,14),m);r.position.set(k*.068,.012,.170);f.head.add(r)}bit(f.head,0,.018,.170,.05,.010,.010,0x2a2622)}
function klader(f){f.dress(['#e9e4d4','#2c3440','#1c1c1f','#1f2a3c','','0.4','176.95.1.1.4']);f.g.visible=true;for(const k of [-1,1])bit(f.g,k*.13,1.22,.115,.045,.46,.02,0x9d2f3c);f.d=[.0,.0];return f}   // Sixten: röda hängslen
function dam(){const f=globalThis.KVrider();f.dress(['#7a3f55','#3d3440','#2a2226',null,null,'9.4','165.70.1.0.0.1.0.1.1']);f.g.visible=true;const k=new T.Mesh(new T.CylinderGeometry(.19,.29,.52,12),new T.MeshLambertMaterial({color:0x3d3440}));k.position.set(0,.66,0);k.scale.z=.8;f.g.add(k);bit(f.g,0,1.02,.125,.30,.42,.02,0xe9dfc6);const m=bit(hoger(f),0,-.33,.09,.075,.09,.075,0xf4f1e6);glasogon(f);f.kopp=m;return f}
function harald(){const f=globalThis.KVrider();f.dress(['#46543a','#34352b','#23201c','#5c6b48',null,'0.4','183.76.1.0.3']);f.g.visible=true;const s=bit(hoger(f),0,-.10,.10,.035,1.7,.035,0x8a6a40);s.rotation.x=.75;const k=bit(hoger(f),0,-.72,-.48,.46,.05,.06,0x3a3f3a);k.rotation.x=.75;glasogon(f);f.d=[-.75,-.1];return f}
function sven(){const f=globalThis.KVrider();f.dress(['#c8862e','#33415a','#e6e2d8',null,null,'11.0','174.108.1.0.1']);f.g.visible=true;const g=new T.Shape();g.moveTo(0,0);g.lineTo(.11,.22);g.lineTo(-.11,.22);const p=new T.Mesh(new T.ExtrudeGeometry(g,{depth:.025,bevelEnabled:false}),new T.MeshLambertMaterial({color:0xe9b949}));p.position.set(0,-.34,.05);p.rotation.x=1.2;hoger(f).add(p);for(const [x,y] of [[0,.10],[.04,.17],[-.04,.17]]){const s=new T.Mesh(new T.CylinderGeometry(.022,.022,.012,8),new T.MeshLambertMaterial({color:0xb3352a}));s.position.set(x,y,.030);s.rotation.x=PI/2;p.add(s)}f.ater=true;return f}
function borje(){const f=globalThis.KVrider();f.dress(['#4a4f58','#23262c','#141416',null,null,'11.4','186.80.1.0.2']);f.g.visible=true;const h=f.head;bit(h,0,.225,-.01,.36,.03,.05,0x23262c);for(const k of [-1,1])bit(h,k*.185,.03,0,.05,.13,.11,0x23262c);const m=bit(f.g,.11,1.30,.125,.09,.06,.015,0xd6ff36);m.rotation.z=.05;glasogon(f);f.d=[-.35,-.5];return f}
function folk(dt,n){   // de som kände Sixten: står på sina ställen, vänder sig mot en och säger hej
 for(const k in FIG){const q=FIG[k],p=q.koll(),dack=p==='d';q.ombord=dack
  if(dack){q.x=L.x;q.z=L.z}else if(p){q.x=p[0];q.z=p[1]}
  const d=p?hypot(P.x-q.x,P.z-q.z):1e9;q.syns=d<150&&!A.home();if(q.f)q.f.g.visible=q.syns
  if(!q.syns)continue
  if(!q.f){if(!globalThis.KVrider)continue;q.f=q.ny();slaIhop(q.f);q.mun={g:q.f.head,prat:.55};q.ph=random()*9}
  const f=q.f,hem=dack?V.sub:G;if(f.g.parent!==hem)hem.add(f.g)
  let mot
  if(dack){f.g.position.set(-.05,DACK,-.24);mot=vinkel(atan2(P.z-L.z,P.x-L.x)-L.a);const se=tr()>0?.5+.4*sin(n*.3):klam(mot,-2.4,2.4);q.v=(q.v??se)+vinkel(se-(q.v??se))*(1-exp(-dt*3))}
  else{f.g.position.set(q.x,p[3]??(q.y??=A.mark(q.x,q.z)),q.z);if(k==='maj'||q.ex!==q.x){q.ex=q.x;q.y=A.mark(q.x,q.z);f.g.position.y=p[3]??q.y}mot=atan2(P.z-q.z,P.x-q.x);const se=d<6?mot:p[2]+.25*sin(n*.21+q.ph);q.v=(q.v??se)+vinkel(se-(q.v??se))*(1-exp(-dt*3))}
  f.g.rotation.y=PI/2-q.v;f.head.rotation.set(.03*sin(n*.7+q.ph),d<6?0:.35*sin(n*.4+q.ph),0)
  const D_=f.d||[-.35,-.9],g=sin(n*1.3+q.ph)*.04,tug=f.ater?mjuk(sin(n*.9)*2):f.kopp?mjuk(sin(n*.35+q.ph)*4-2.6):0
  for(const [arm,s,e] of f.arms){const h=s<0;arm.rotation.set(h?D_[0]+g-.55*tug:g*.5,0,-s*.07);e.rotation.set(h?D_[1]-.95*tug:-.12,0,0)}
  if(q.hej&&d<8&&!dack&&n>(q.sagt||0)&&!P.talk&&!oppen){q.sagt=n+70;sag(q.hej,q.mun)}}}
function gubben(){
 if(V.gub||!globalThis.KVrider)return
 const f=V.gub=klader(globalThis.KVrider());V.sub.add(f.g);mun.g=f.head;slaIhop(f)
 const b=V.bulle=new T.Mesh(new T.TorusGeometry(.045,.028,6,10),new T.MeshLambertMaterial({color:0xb87a3c}));b.position.set(0,-.33,.07);hoger(f).add(b);b.visible=false}

// ---------------------------------------------------------------- varje bildruta
let sistR=-1,sistS=-1,ringer=0,halsat=0,klart=false
function frame(dt){
 if(!G||!P)return
 dt=min(dt,.1);klocka=med()?klocka??nu():nu()
 if(oppen&&!P.talk){oppen='';ruta.hidden=true;ruta.innerHTML='';tyst()}   // Esc och E stänger, som när man pratar med någon
 const n=performance.now()/1000,d2=(x,z)=>hypot(P.x-x,P.z-z)
 V.rum.visible=nere();if(V.klocka)V.klocka.rotation.z=sin(n*1.1)*.05
 // blixten på gaveln: lyser när någon av bilarna i närheten pekar mot den
 if(V.blixt){let k=0;if(d2(WALL.x,WALL.z)<70&&!A.home()){const b=P.park||P,dx=WALL.x-b.x,dz=WALL.z-b.z,l=hypot(dx,dz),ut=-(dx*WALL.nx+dz*WALL.nz)/(l||1);if(!b.gone&&l>3.5&&l<34&&ut>.3)k=mjuk(((dx*cos(b.a)+dz*sin(b.a))/l-.93)/.045)}V.lys+=(k-V.lys)*(1-exp(-dt*5));V.blixt.material.opacity=.02+.98*V.lys*(.93+.07*sin(n*23));V.blixt.visible=d2(WALL.x,WALL.z)<220}
 // telefonen ringer för den som är på det steget
 if(S.s===3&&!A.home()&&!oppen){const d=d2(...KIOSK);if(d<75&&n>ringer){ringer=n+3.1;ringsignal(d);if(d<22&&n>halsat){halsat=n+45;A.notify('En telefon ringer …',3)}}}
 V.lur.material.color.setHex(S.s===3&&n%3.1<1.1&&floor(n*12)%2?0xff8a5a:0xfff0c4)
 ubaten(dt,n);folk(dt,n);klocka=null}
function ubaten(dt,n){
 const u=ts(),t=tr(),g=V.sub;lage();const d=hypot(P.x-L.x,P.z-L.z),pa=!!st.t0&&d<900
 g.visible=pa&&L.y>-3.2;V.ring.visible=pa&&u<UPPE+2&&!st.td&&u>1.5;V.skum.visible=pa
 const nara=pa&&d<220&&!st.td;hum(nara?.30*klam(u/6,0,1)*klam((UPPE+1.5-u)/3,0,1)/(1+(d/60)**2):0)
 if(!pa){V.svall.visible=false;sistR=sistS=-1;return}
 if(V.ring.visible){const k=mjuk((u-2)/5)*(1-mjuk((u-UPPE+3)/4)),v=n*.9,R=5.6-2.6*mjuk((u-4)/9);V.ring.position.set(KAJ[0],.07,KAJ[1]);V.gm.opacity=.85*k*(.85+.15*sin(n*7));V.sm.opacity=.10*k;V.strale.rotation.y=n*.5;V.ring.children.forEach((q,i)=>{if(i&&i<13)q.position.set(cos(v+i*PI/6)*R*1.25,.01*i,sin(v+i*PI/6)*R)})}
 {const k=klam((u-12.2)/4,0,1),q=st.td?klam((nu()-st.td)/7000,0,1):0;V.skum.material.opacity=k>0&&k<1?.75*(1-k):q>.1&&q<1?.6*(1-q):0;V.skum.position.set(L.x,.06,L.z);V.skum.scale.set((3+7*(q||k)),(2+6*(q||k)),1)}
 g.position.set(L.x,L.y,L.z);g.rotation.set(L.rull,-L.a,L.stamp);g.updateMatrixWorld()
 if(floor(n*4)!==V.bl){V.bl=floor(n*4);const c=new T.Color();for(let i=0;i<V.ljus.count;i++)V.ljus.setColorAt(i,c.set(u<UPPE-1.5?0xb8ffd0:V.lf[i%5]).multiplyScalar((i+V.bl)%3?1:.45));V.ljus.instanceColor.needsUpdate=true}
 svallet(t);if(d>150){sistR=t;sistS=u;return}
 gubben();const f=V.gub;if(f){const fram=mjuk((u-UPPE-1.2)/1.2);f.g.visible=fram>.02;f.g.position.set(1.55,DACK+.10+(-1.25)*(1-fram),0);const mot=vinkel(atan2(P.z-L.z,P.x-L.x)-L.a),se=t>0?0:klam(mot,-2.6,2.6);f.g.rotation.set(0,PI/2-se*.6,0);f.head.rotation.set(.02+.03*sin(n*.7),-se*.4+(t>0?.5*sin(n*.4):0),0)
  for(const [h,k] of f.legs){h.rotation.x=0;k.rotation.x=0}const at=S.s>=9;V.bulle.visible=at;for(const [arm,q,e] of f.arms){const tugga=at&&q<0?.5+.5*sin(n*1.7):0,vink=!at&&q<0&&u<UPPE+9&&u>UPPE+2;arm.rotation.set(vink?-2.7:-.85-.75*tugga,0,vink?.25*sin(n*8):-q*.10);e.rotation.set(vink?-.3:-.75-1.0*tugga,0,0)}}
 if(sistS>=0&&sistS<UPPE+2&&u>=UPPE+2&&d<60)sag(S.s===7?'Äntligen! Är det du som har varorna?':S.s===8?'Nå? Har du handlat?':S.s===10?'… Hej, Maj-Britt.':'Hallå där! Ringde ni?')
 if(sistS>=0&&sistS<12&&u>=12&&d<120)dunk()
 for(const [k,v,s] of S.s===10||klart&&sistR>=0?FORSTA:SVANG)if(sistR>=0&&sistR<k&&t>=k&&t-k<2){const dam_=v==='m';if(dam_&&!FIG.maj?.ombord)continue;if(med())under(dam_?'Maj-Britt':'Sixten',s);else sag(s,dam_?FIG.maj.mun:mun)}
 if(med()&&t>=bana.bro&&t<bana.bro+4&&S.s===10&&!klart){klart=true;steg(11);A.pengar(PENGAR);globalThis.KVach?.('sixten');setTimeout(()=>A.notify('Maj-Britt stoppade '+PENGAR+' kr i din ficka: "För besväret. Och för bullarna."',5),5200)}
 if(t<0){klart=false;if(sistR>5&&med()){lok.klar=true;A.notify('Tillbaka vid Piren · tryck E för att gå i land',4)}}
 sistR=t;sistS=u}
function svallet(t){const m=V.svall,ar=t>1&&t<TUR;m.visible=ar;if(!ar)return
 const p=m.geometry.attributes.position,c=m.geometry.attributes.color;for(let i=0;i<V.N;i++){const q=bana[klam(round((t-i*.28)*10),0,bana.length-1)],b=.9+i*.16,al=t-i*.28<1?0:.5*min(1,q.v/4)*(1-i/V.N)**1.2,x=q.x-cos(q.a)*4.8,z=q.z-sin(q.a)*4.8;for(let j=0;j<3;j++){const w=(j-1)*b;p.setXYZ(i*3+j,x-sin(q.a)*w,.05,z+cos(q.a)*w);c.setXYZW(i*3+j,1,1,1,j===1?al*.35:al)}}p.needsUpdate=c.needsUpdate=true}
// ljuset: lampan i bunkern, och skymningen runt Piren när något är på väg upp (anropas från world.js)
function light(sun,hemi,scene,cam){
 if(!P)return
 if(P.park&&inne(P.x,P.z)){cam.far=60;sun.intensity=0;hemi.intensity=3.0+.16*sin(performance.now()/90)*(sin(performance.now()/2300)>.93?1:0);hemi.color.setHSL(.11,.36,.86);hemi.groundColor.setHSL(.09,.26,.62);scene.fog.color.setHex(0x14160f);return}
 const u=ts();if(!st.t0||st.td||u>UPPE+3)return
 const d=hypot(P.x-KAJ[0],P.z-KAJ[1]);if(d>170)return
 const k=mjuk(u/4)*(1-mjuk((u-UPPE+1)/3.5))*(1-mjuk((d-110)/60));sun.intensity*=1-.86*k;hemi.intensity*=1-.62*k;hemi.color.lerp(new T.Color(0x7dffb0),.35*k);scene.fog.color.lerp(new T.Color(0x0d2a20),.55*k)}
// ---------------------------------------------------------------- online
function annan(w,s){const g=s.ub;if(!g||!V||!s.f)return false
 const c=cos(L.a),q=sin(L.a);w.ubf=(w.ubf??g[0])+(g[0]-(w.ubf??g[0]))*.18;w.ubr=(w.ubr??g[1])+(g[1]-(w.ubr??g[1]))*.18
 w.g.position.set(L.x+c*w.ubf-q*w.ubr,hojd(w.ubf,w.ubr),L.z+q*w.ubf+c*w.ubr);w.g.rotation.y=PI/2-(L.a+g[2]);const ph=performance.now()/1000*7;for(const [h,kn,k] of w.legs){h.rotation.x=g[3]?k*.4*sin(ph):0;kn.rotation.x=g[3]?.15+.5*max(0,k*cos(ph)):0}return true}
function hudkarta(rita){if(!nere())return rita();const {x,z}=P;[P.x,P.z]=LUCKA;try{rita()}finally{P.x=x;P.z=z}}
const SIXTEN=globalThis.KVSIXTEN={init(a){A=a;P=a.P},plats,bygg,frame,light,label,use,walk,inne,nere,tur,av,annan,bok,gote,karta:hudkarta,vid:()=>({x:LUCKA[0],z:LUCKA[1]}),get hur(){return hur()},get steg(){return S.s},
 net:()=>med()?[round(lok.f*100)/100,round(lok.r*100)/100,round(vinkel(P.a-batA)*100)/100,lok.ga]:0,
 tvatta:v=>Array.isArray(v)&&v.length===4&&v.every(q=>Number.isFinite(+q))?[klam(+v[0],-4.4,.5),klam(+v[1],-.7,.7),klam(+v[2],-4,4),v[3]?1:0]:0,
 pack:()=>[round(st.t0),round(st.t1),round(st.td)],
 unpack(d){gammal=d===undefined;if(!gammal&&Array.isArray(d)&&d.length===3&&d.every(v=>Number.isFinite(+v)&&+v>=0&&+v<1e14))st={t0:+d[0],t1:+d[1],td:+d[2]}},
 _:{S,steg:n=>{S.s=n;S.sek=0;spara()},get st(){return st},satt:(u,t)=>{const n=nu();st={t0:n-u*1000,t1:t==null?0:n-t*1000,td:0}},get bana(){return bana},get V(){return V},lage,L,GRAV,KIOSK,LUCKA,KLOCKA,KAJ,LAND,FIG,LADA,BANK,HEMMA,foto,las,get WALL(){return WALL},RX,RZ,oppen:()=>oppen,TUR,UPPE,BAN}}
export {SIXTEN}
