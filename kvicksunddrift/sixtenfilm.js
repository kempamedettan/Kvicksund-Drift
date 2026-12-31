// SPOILERVARNING (Filip 0.200): hör till mysteriet i sixten.js. Läs inte om du vill lösa det själv!
// Filmkameran: spela({klipp:[…]}) låser spelaren, tar över kameran (KVSIXTEN.kamera i world.js) och visar en rad i taget.
// Ett klipp: {v:vem, t:text, d:sekunder, k/m:kamera och mål [x,höjd över marken,z], k2/m2:dit den åker, bild:'nar'|'oss'|'halv'|'bred'|'runt',
//  pose:{vem:namn}, ga:{vem:[x,z,sek]}, titta:{vem:vem|[x,z]}, gor:funktion, ljud:namn, skak:styrka, skylt:text, svart:1, vit:1}
// Skådespelarna byggs av samma gubbar som resten av spelet (KVrider) och flyttas bara hos en själv.
import {T,PI,sin,cos,min,max,abs,hypot,atan2,floor,round,exp,random,klam,mjuk,vinkel,A,P,G,V,lj,nat,sken_,bit,hoger,sprit,LJUD,tyst} from './sixtenbas.js'
import {slaIhop} from './gote.js'
import {slinga,tystna,tona_,stot,VISAN} from './sixtenmusik.js'
export {slinga,tystna,tona_,stot,VISAN}

// ---------------------------------------------------------------- skådespelarna: [tröja, byxor, skor, keps, tryck, hår, kropp], röstens ton
const glas=f=>{const m=new T.MeshLambertMaterial({color:0x2a2622});for(const k of [-1,1]){const r=new T.Mesh(new T.TorusGeometry(.042,.007,5,14),m);r.position.set(k*.066,.012,.160);f.head.add(r)}bit(f.head,0,.018,.160,.05,.010,.010,0x2a2622)}
const kjol=(f,c,l=.52)=>{const k=new T.Mesh(new T.CylinderGeometry(.19,.29,l,12),new T.MeshLambertMaterial({color:c}));k.position.set(0,.92-l/2,0);k.scale.z=.8;f.g.add(k)}
const hangslen=(f,c)=>{for(const k of [-1,1])bit(f.g,k*.13,1.22,.115,.045,.46,.02,c)}
const rock=(f,c)=>{const k=new T.Mesh(new T.CylinderGeometry(.21,.27,.46,10),new T.MeshLambertMaterial({color:c}));k.position.set(0,.74,0);k.scale.z=.78;f.g.add(k)}
export const TYP={
 sixten:{k:['#e9e4d4','#2c3440','#1c1c1f','#1f2a3c','','0.4','176.95.1.1.4'],ton:120,x:f=>hangslen(f,0x9d2f3c)},
 sixtenung:{k:['#26334a','#2c3440','#1c1c1f','#1f2a3c','','0.0','176.74.1.1.0'],ton:150,x:f=>{for(const k of [0,1,2])bit(f.g,0,1.36-k*.13,.125,.025,.025,.02,0xd8b04a)}},
 maj:{k:['#7a3f55','#3d3440','#2a2226',null,null,'9.4','165.70.1.0.0.1.0.1.1'],ton:250,x:f=>{kjol(f,0x3d3440);bit(f.g,0,1.02,.125,.30,.42,.02,0xe9dfc6);glas(f)}},
 majung:{k:['#c9788a','#5a4a5e','#2a2226',null,null,'5.3','165.58.1.0.0.1.0.1.0'],ton:285,x:f=>{kjol(f,0x5a4a5e);bit(f.g,0,1.02,.125,.28,.40,.02,0xe9dfc6)}},
 harald:{k:['#46543a','#34352b','#23201c','#5c6b48',null,'0.4','183.76.1.0.3'],ton:112,x:glas},
 haraldung:{k:['#6d5a3a','#3a3d44','#23201c',null,null,'0.0','183.70.1.0.0'],ton:145},
 sven:{k:['#c8862e','#33415a','#e6e2d8',null,null,'11.0','174.108.1.0.1'],ton:165},
 svenbarn:{k:['#c8b02e','#33415a','#7a3a2a',null,null,'11.2','160.52.1.0.0'],s:.72,ton:340},
 borje:{k:['#4a4f58','#23262c','#141416',null,null,'11.4','186.80.1.0.2'],ton:135,x:f=>{glas(f);bit(f.head,0,.225,-.01,.36,.03,.05,0x23262c);for(const k of [-1,1])bit(f.head,k*.185,.03,0,.05,.13,.11,0x23262c);bit(f.g,.11,1.30,.125,.09,.06,.015,0xd6ff36).rotation.z=.05}},
 borjebarn:{k:['#8a3a34','#4a4f58','#3a2a20',null,null,'0.2','160.50.1.0.0'],s:.70,ton:360},
 siv:{k:['#2f4a78','#25314a','#1d1d22','#2f4a78',null,'8.4','168.66.1.0.0.1.0.0.0'],ton:225,x:f=>{rock(f,0x25314a);bit(f.g,.03,1.08,.13,.05,.46,.02,0x6b4a22).rotation.z=.55;bit(f.g,.24,.92,.03,.12,.30,.36,0x7a5528);bit(f.g,.24,1.06,.03,.13,.05,.37,0x5f4020);bit(f.head,0,.17,.175,.09,.05,.02,0xe8c040)}},
 sivung:{k:['#3a4a6a','#2a2f3e','#1d1d22',null,null,'8.0','168.58.1.0.0.1.0.0.0'],ton:260,x:f=>kjol(f,0x2a2f3e)},
 elof:{k:['#5d4a36','#3b4238','#2a231c',null,null,'2.4','180.70.1.0.4'],ton:128,x:f=>{rock(f,0x5d4a36);bit(f.g,0,1.40,.05,.30,.10,.26,0x9d3b2f);bit(f.head,0,.17,-.01,.34,.10,.34,0x7d2f28)}},
 elofung:{k:['#d8d2c0','#4a5a70','#3a2a20',null,null,'7.2','180.66.1.0.0'],ton:175,x:f=>{bit(f.g,0,1.40,.05,.30,.10,.26,0x9d3b2f);bit(f.g,.02,1.05,.128,.20,.16,.01,0x4a443a)}},
 disponent:{k:['#1f1e22','#1f1e22','#0f0f10','#2b2320',null,'0.4','190.104.1.0.2'],ton:92,x:f=>{rock(f,0x1f1e22);bit(f.g,0,1.42,.02,.34,.10,.28,0x6b5a48)}},
 by1:{k:['#5a4632','#2e2f35','#1a1a1c','#3a3026',null,'0.1','182.88.1.0.2'],ton:110},by2:{k:['#3e4a3a','#3a2e26','#1a1a1c',null,null,'0.0','176.80.1.0.1'],ton:120},
 by3:{k:['#6a3a34','#2b2f3a','#1a1a1c','#26282e',null,'0.4','172.92.1.0.4'],ton:105},by4:{k:['#4a4458','#2a2a2e','#1a1a1c',null,null,'11.1','186.78.1.0.0'],ton:130},
 prast:{k:['#151518','#151518','#0c0c0d',null,null,'20.4','178.82.1.0.0'],ton:118,x:f=>{rock(f,0x151518);bit(f.g,0,1.36,.13,.10,.12,.02,0xf4f1e6)}}}
const NAMN={sixten:'Sixten',sixtenung:'Sixten',maj:'Maj-Britt',majung:'Maj-Britt',harald:'Harald',haraldung:'Harald',sven:'Sven',svenbarn:'Sven, 8 år',borje:'Börje',borjebarn:'Pojken',siv:'Siv',elof:'Elof',elofung:'Elof',disponent:'Disponenten',du:'Du',okand:'Okänd röst',by1:'Någon',by2:'Någon'}
const TON={du:190,okand:128,...Object.fromEntries(Object.entries(TYP).map(([k,v])=>[k,v.ton]))}

// det de håller i
export const SAK={
 lykta(){const g=new T.Group(),n=nat();n.ror(0,-.02,0,.075,.03,0x2c3032);n.ror(0,.19,0,.075,.03,0x2c3032);n.ror(0,.30,0,.006,.18,0x2c3032);for(let i=0;i<4;i++)n.ror(cos(i*PI/2+.7)*.066,.085,sin(i*PI/2+.7)*.066,.006,.2,0x2c3032);g.add(n.klar());const l=new T.Mesh(new T.CylinderGeometry(.045,.045,.13,8),new T.MeshBasicMaterial({color:0xffe2a0,fog:false}));l.position.y=.085;g.add(l);const s=sprit('#ffcf80',1.7);s.position.y=.085;g.add(s);g.position.set(0,-.62,.05);g.ljus=[l,s];return g},
 fackla(){const g=new T.Group(),n=nat();n.ror(0,.1,0,.02,.7,0x5a4028);g.add(n.klar());const e=eldlaga(.34);e.position.y=.42;g.add(e);const s=sprit('#ff9a3c',2.2);s.position.y=.55;g.add(s);g.rotation.x=1.2;g.position.set(0,-.36,.1);g.eld=e;return g},
 gevar(){const g=new T.Group(),n=nat();n.lada(0,0,.30,.035,.05,.95,0x26282b);n.lada(0,-.04,-.22,.045,.12,.34,0x5a3c22);g.add(n.klar());g.position.set(.02,-.34,.04);g.rotation.x=1.45;return g},
 brev(){const g=new T.Group();g.add(bit(g,0,0,0,.18,.12,.008,0xefe6cf));g.position.set(0,-.36,.09);return g},
 bunt(){const g=new T.Group();for(let i=0;i<6;i++)bit(g,0,i*.018,0,.20-(i%2)*.01,.016,.13,i%2?0xefe6cf:0xe2d6b8);bit(g,0,.045,0,.03,.12,.135,0x3a5fa8);g.position.set(0,-.38,.10);return g},
 pizza(){const g=new T.Group(),s=new T.Shape();s.moveTo(0,0);s.lineTo(.11,.22);s.lineTo(-.11,.22);const p=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false}),new T.MeshLambertMaterial({color:0xe9b949}));g.add(p);for(const [x,y] of [[0,.10],[.04,.17],[-.04,.17]]){const s=new T.Mesh(new T.CylinderGeometry(.022,.022,.012,8),new T.MeshLambertMaterial({color:0xb3352a}));s.position.set(x,y,.030);s.rotation.x=PI/2;p.add(s)}g.position.set(0,-.34,.05);g.rotation.x=1.2;return g},
 kopp(){const g=new T.Group();bit(g,0,0,0,.075,.09,.075,0xf4f1e6);g.position.set(0,-.33,.09);return g},
 kvast(){const g=new T.Group();bit(g,0,0,0,.035,1.7,.035,0x8a6a40);bit(g,0,-.86,0,.46,.05,.06,0x3a3f3a);g.rotation.x=.75;g.position.set(0,-.10,.10);return g},
 cig(){const g=new T.Group();bit(g,0,0,.02,.012,.012,.07,0xf4f1e6);const s=sprit('#ff7a3c',.14);s.position.z=.06;g.add(s);g.position.set(0,-.35,.06);return g},
 lok(){const g=new T.Group();bit(g,0,0,0,.09,.09,.24,0xb8402f);bit(g,0,.08,-.07,.09,.09,.09,0x8a2f22);bit(g,0,.08,.06,.04,.08,.04,0x2a2420);for(const k of [-1,1])for(const u of [-.07,.07])bit(g,k*.05,-.05,u,.02,.05,.05,0x1c1815);g.position.set(0,-.36,.09);return g},
 bulle(){const g=new T.Group(),b=new T.Mesh(new T.TorusGeometry(.045,.028,6,10),new T.MeshLambertMaterial({color:0xb87a3c}));g.add(b);g.position.set(0,-.33,.07);return g}}
export function eldlaga(h=1,antal=3){const g=new T.Group();for(let i=0;i<antal;i++){const m=new T.Mesh(new T.ConeGeometry(h*(.26-.05*i),h*(1-.2*i),6),new T.MeshBasicMaterial({color:[0xff6a1c,0xffa52e,0xffe27a][i%3],fog:false,transparent:true,opacity:.92}));m.position.y=h*(1-.2*i)/2;g.add(m)}g.fas=random()*9;g.h=h;return g}
export const flamma=(e,n)=>{for(const [i,m] of e.children.entries())if(m.isMesh){const k=1+.22*sin(n*(9+i*4)+e.fas+i)+.12*sin(n*23+e.fas);m.scale.set(1/sqrt_(k),k,1/sqrt_(k));m.rotation.y=n*3+i;m.position.x=.05*e.h*sin(n*7+i+e.fas)}}
const sqrt_=v=>Math.sqrt(max(.3,v))

// ansiktet: ögonlock som blinkar, ögonbryn som visar humöret och en mun som rör sig när de pratar
function ansikte(f){const hud=f.skinMat?.color.getHex()??0xe6b184,har=f.hairBase?.material.color.getHex()??0x3a2a20,b=(x,y,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);f.head.add(m);return m}
 const sk=new T.Color(hud);f.lock=[-1,1].map(k=>b(k*.056,.007,.1515,.036,.034,.007,sk.clone().multiplyScalar(.94).getHex()));f.bryn=[-1,1].map(k=>b(k*.057,.040,.1545,.046,.010,.010,har));f.munnen=b(0,-.083,.1585,.052,.010,.008,0x5a2622);for(const m of f.lock)m.visible=false;f.blink=1+random()*4;f.min=''}
const MIN={ledsen:[.32,.004,-.002],arg:[-.42,-.010,0],glad:[.10,.010,.004],radd:[.38,.014,0],'':[0,0,0]},POSMIN={ledsen:'ledsen',ansikte:'ledsen',sikta:'arg',upp:'radd',kram:'glad',vink:'glad',kna:'radd'}
function mimik(f,n,dt){if(!f.lock)return;f.blink-=dt;const slut_=f.blink<0||f.pos==='ansikte';if(f.blink<-.13)f.blink=1.6+random()*4;for(const m of f.lock)m.visible=slut_
 const q=MIN[f.min||POSMIN[f.pos]||'']||MIN[''];f.bryn.forEach((m,i)=>{const k=i?1:-1;m.rotation.z+=(-k*q[0]-m.rotation.z)*min(1,dt*8);m.position.y+=(.040+q[1]-m.position.y)*min(1,dt*8)})
 const t=f.talar>n?.5+.5*abs(sin(n*11+f.ph)*sin(n*7.3)):0;f.munnen.scale.y+=(1+2.4*t-f.munnen.scale.y)*min(1,dt*20);f.munnen.scale.x+=((q===MIN.glad?1.35:1)-.25*t-f.munnen.scale.x)*min(1,dt*14)}

export function nyFigur(typ){
 const t=TYP[typ],f=globalThis.KVrider();f.dress(t.k);f.g.visible=true;t.x?.(f);if(t.s)f.g.scale.setScalar(t.s);slaIhop(f);ansikte(f);sken_(f)
 f.typ=typ;f.mun={g:f.head,prat:.55};f.ph=random()*9;f.v=0;f.pos='std';f.x=f.y=f.z=0;f.gang=0;f.fart=0;f.sk=t.s||1;f.talar=0;f.hand=null;return f}
export function hall(f,sak){if(f.hand?.namn===sak)return;if(f.hand){f.hand.removeFromParent();f.hand=null}if(sak){const g=SAK[sak]();g.namn=sak;hoger(f).add(g);f.hand=g}}

// ---------------------------------------------------------------- ställningarna: höger arm, vänster arm [fram, vrid, ut, armbåge], huvud, ben [höft, knä, höft, knä], sänkt
const POS={std:{},prata:{h:[-.55,0,.05,-.95],v:[-.2,0,.05,-.35],prat:1},ledsen:{h:[-.04,0,.02,-.10],v:[-.04,0,.02,-.10],n:.55},peka:{h:[-1.45,0,.05,-.03]},ansikte:{h:[-1.75,0,-.30,-1.95],v:[-.1,0,.05,-.2],n:.42},kram:{h:[-1.25,0,-.25,-.75],v:[-1.25,0,-.25,-.75],n:.15},
 dra:{h:[-1.35,0,-.12,-.22],v:[-1.2,0,-.12,-.30],b:[-.35,.45,.15,.35],lut:.30,ner:.06},upp:{h:[-2.7,0,.25,-.15],v:[-2.7,0,.25,-.15]},vink:{h:[-2.7,0,.2,-.3],vag:1},sitt:{h:[-.6,0,.02,-.7],v:[-.6,0,.02,-.7],b:[-1.5,1.5,-1.5,1.5],ner:.46},kna:{h:[-.7,0,.05,-.6],v:[-.3,0,.05,-.4],b:[-1.5,1.55,.05,1.5],ner:.42,n:.3},
 sikta:{h:[-1.42,0,-.12,-.12],v:[-1.25,0,-.55,-.55],n:.05},hall:{h:[-.5,0,.02,-1.05]},lyft:{h:[-2.0,0,.1,-.25]},bara:{h:[-1.05,0,-.05,-.75],v:[-1.05,0,-.05,-.75]},ligg:{ligg:1,h:[-.3,0,.3,-.2],v:[-.2,0,.5,-.1]},armar:{h:[-.75,0,-.55,-1.35],v:[-.75,0,-.55,-1.35]},ut:{h:[-.6,0,.75,-.25],v:[-.6,0,.75,-.25]},ata:{h:[-1.55,0,-.12,-1.6],n:-.05}}
export function stallning(f,n,dt){
 const p=POS[f.pos]||POS.std,k=1-exp(-dt*9),tal=f.talar>n?1:0,rör=klam(f.fart/1.5,0,1),spr=klam((f.fart-2.2)/2,0,1)
 for(const [arm,s,e] of f.arms){const h=s<0,q=(h?p.h:p.v)||[h&&f.hand?-.25:-.05,0,.07,h&&f.hand?-.4:-.12],sv=h?1:-1,ph=f.gang+(h?PI:0),fri=!(h&&f.hand)&&!p.h?1:h&&(f.hand||p.h)?.15:.6
  let ax=q[0]+.03*sin(n*1.3+f.ph),ex=q[3],az=-s*q[2]
  if(tal||p.prat){const a=(tal?1:.35)*(h?1:.6);ax-=.16*a*(1+sin(n*3.3+f.ph+sv));ex-=.22*a*(1+sin(n*2.6+f.ph))}
  if(p.vag&&h)az+=.3*sin(n*9)
  ax+=fri*rör*(.45+.5*spr)*sin(ph);ex-=fri*rör*(.15+1.0*spr)
  arm.rotation.x+=(ax-arm.rotation.x)*k;arm.rotation.y=0;arm.rotation.z+=(az-arm.rotation.z)*k;e.rotation.x+=(ex-e.rotation.x)*k}
 f.legs.forEach(([h,kn,s],i)=>{const b=p.b?[p.b[i*2],p.b[i*2+1]]:[0,0],ph=f.gang+(i?PI:0);const hx=b[0]-rör*(.45+.45*spr)*sin(ph),kx=b[1]+rör*(.25+.9*spr)*max(0,cos(ph));h.rotation.x+=(hx-h.rotation.x)*(rör?1:k);kn.rotation.x+=(kx-kn.rotation.x)*(rör?1:k)})
 const nx=(p.n||0)+(tal?.05*sin(n*7+f.ph):0)+.02*sin(n*.7+f.ph);f.head.rotation.x+=(nx-f.head.rotation.x)*k;f.head.rotation.y+=((f.hv||0)-f.head.rotation.y)*k
 f.ner=(f.ner||0)+((p.ner||0)*f.sk-(f.ner||0))*k;f.ligg=(f.ligg||0)+((p.ligg||0)-(f.ligg||0))*k
 if(f.hand?.eld)flamma(f.hand.eld,n);mimik(f,n,dt)}
export const mark=(x,z,y)=>y??A.mark(x,z)
// ställ ut figuren där den ska vara
export function placera(f,n,dt){f.g.position.set(f.x,f.y-f.ner+.12*f.ligg,f.z);f.lut=(f.lut||0)+((POS[f.pos]?.lut||0)*(.5+.5*(f.drag??1)+.12*sin(n*5+f.ph))-(f.lut||0))*min(1,dt*6);f.g.rotation.set(-PI/2*f.ligg-f.lut,PI/2-f.v,0,'YXZ');stallning(f,n,dt)}
const lager={}   // färdigbyggda skådespelare till tillbakablickarna
function skadis(typ,nr=0){const k=typ+nr;if(!lager[k]){lager[k]=nyFigur(typ);G.add(lager[k].g);lager[k].g.visible=false}return lager[k]}

// ---------------------------------------------------------------- rutan: svarta kanter, undertext och mörker
let ui=null
function skapaUi(){
 const st=document.createElement('style');st.textContent=`#sixfilm{position:fixed;inset:0;z-index:70;pointer-events:none;font-family:Georgia,serif;color:#fff}#sixfilm[hidden]{display:none}#sixfilm .kant{position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .6s cubic-bezier(.2,.8,.2,1)}#sixfilm .o{top:0;transform:translateY(-100%)}#sixfilm .n{bottom:0;transform:translateY(100%)}#sixfilm.pa .kant{transform:none}
#sixfilm .text{position:absolute;left:50%;bottom:13vh;transform:translateX(-50%);width:min(88vw,900px);text-align:center;font-size:clamp(19px,2.5vw,30px);line-height:1.3;text-shadow:0 2px 3px #000,0 0 14px #000c}#sixfilm .text b{display:block;font:italic bold .62em Georgia,serif;letter-spacing:.06em;color:#ffd98a;margin-bottom:3px}#sixfilm .ber{font-style:italic;color:#e9dcc0}
#sixfilm .skylt{position:absolute;left:0;right:0;top:40vh;text-align:center;font-size:clamp(26px,4.4vw,58px);letter-spacing:.14em;text-shadow:0 2px 18px #000;opacity:0;transition:opacity .8s}#sixfilm .skylt.pa{opacity:1}#sixfilm .hopp{position:absolute;right:20px;bottom:calc(5.5vh - 9px);font:14px Arial;color:#aaa}#sixfilm .hopp b{color:#ddd}
#sixfilm.minne:before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at center,#0000 52%,#1a0f04cc 100%);animation:sixflim .9s steps(4) infinite}@keyframes sixflim{0%{opacity:.92}30%{opacity:1}55%{opacity:.86}80%{opacity:.97}}@media (prefers-reduced-motion:reduce){#sixfilm.minne:before{animation:none}}
#sixfilm .rull{position:absolute;left:0;right:0;top:11vh;bottom:11vh;overflow:hidden;text-align:center;font-size:clamp(18px,2.3vw,28px);line-height:1.5;text-shadow:0 2px 4px #000,0 0 16px #000}#sixfilm .rull div{position:absolute;left:0;right:0;top:100%}#sixfilm .rull b{display:block;margin-top:1.1em;font-weight:400;letter-spacing:.06em;color:#ffe9b8}#sixfilm .rull i{display:block;font-size:.76em;color:#e8e2d2}@keyframes sixrull{to{transform:translateY(calc(-100% - 78vh))}}
#sixsvart{position:fixed;inset:0;z-index:69;background:#000;opacity:0;pointer-events:none;transition:opacity .35s}#sixfilm .val{position:absolute;left:50%;bottom:12vh;transform:translateX(-50%);display:flex;gap:12px;flex-wrap:wrap;justify-content:center;pointer-events:auto;width:min(94vw,900px)}#sixfilm .val button{font:19px Georgia,serif;color:#fff;background:#0d1114e6;border:1px solid #ffd98a99;border-radius:5px;padding:12px 20px;cursor:pointer}#sixfilm .val button:hover,#sixfilm .val button:focus-visible{background:#ffd98a;color:#14100a;outline:0}
body.sixfilm>*:not(#view):not(#sixfilm):not(#sixsvart):not(#sixkap):not(#sixten){opacity:0!important;pointer-events:none!important}
#sixkap{position:fixed;inset:0;z-index:71;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;color:#f3e6c6;font-family:Georgia,serif;text-align:center;background:radial-gradient(ellipse at center,#000d 0,#000b 45%,#0000 78%);opacity:0;transition:opacity .9s}#sixkap.pa{opacity:1}#sixkap i{font-size:20px;letter-spacing:.35em}#sixkap b{font-size:clamp(34px,6vw,74px);font-weight:400;letter-spacing:.08em;margin-top:8px}`;document.head.append(st)
 ui=document.createElement('div');ui.id='sixfilm';ui.hidden=true;ui.innerHTML='<div class="kant o"></div><div class="kant n"></div><div class="skylt"></div><div class="text" aria-live="polite"></div><div class="rull"><div></div></div><div class="val"></div><div class="hopp"><b>E</b> vidare &nbsp; <b>Esc</b> hoppa över</div>';document.body.append(ui)
 const s=document.createElement('div');s.id='sixsvart';document.body.append(s);ui.svart=s;ui.t=ui.querySelector('.text');ui.sk=ui.querySelector('.skylt');ui.val=ui.querySelector('.val')}
let kapT=0
export function kapitel(nr,namn){if(!ui)skapaUi();let k=document.getElementById('sixkap');if(!k){k=document.createElement('div');k.id='sixkap';document.body.append(k)}k.innerHTML='<i>KAPITEL '+nr+'</i><b></b>';k.lastChild.textContent=namn;requestAnimationFrame(()=>k.classList.add('pa'));clearTimeout(kapT);kapT=setTimeout(()=>k.classList.remove('pa'),4200);slinga('kapitel',7)}

// rösterna: ett litet mummel i egen ton för varje person
let sistBokstav=0
function mummel(vem,c){const n=performance.now();if(n-sistBokstav<62||!/[a-zåäö0-9]/i.test(c))return;sistBokstav=n;const s=lj();if(!s)return;const t=TON[vem]||150,k=s.ac.currentTime,o=s.ac.createOscillator(),g=s.ac.createGain(),l=s.ac.createBiquadFilter();o.type='sawtooth';const f=t*(1+.16*sin(c.charCodeAt(0)*1.7))*(1+(random()-.5)*.06);o.frequency.setValueAtTime(f*1.06,k);o.frequency.linearRampToValueAtTime(f,k+.05);l.type='bandpass';l.frequency.value=/[aåo]/i.test(c)?760:/[eäi]/i.test(c)?1750:1150;l.Q.value=1.6;g.gain.setValueAtTime(.0001,k);g.gain.linearRampToValueAtTime(.17,k+.012);g.gain.exponentialRampToValueAtTime(.0001,k+.085);o.connect(l).connect(g).connect(s.out);o.start(k);o.stop(k+.1)}

// ---------------------------------------------------------------- vädret i filmerna: regn, snö, gnistor, bubblor, damm
let vad=null
const VAD={regn:[900,15,9,-19,0xb4cbe6,.34],sno:[500,14,8,-1.1,0xffffff,.85],gnistor:[260,16,9,1.7,0xff9c40,.95],bubblor:[260,9,7,.9,0xbfeeff,.6],damm:[160,6,3,.05,0xffe6b0,.5]}
export function vadret(typ){if((vad?.typ||'')===(typ||''))return;if(vad){vad.o.removeFromParent();vad.o.geometry.dispose();vad.o.material.dispose();vad=null}const q=VAD[typ];if(!q)return
 const [n,W,H,,farg,op]=q,rg=typ==='regn',p=new Float32Array(n*(rg?6:3)),b=Array.from({length:n},()=>[random()*W,random()*H,random()*W,random()*9]),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3))
 const o=rg?new T.LineSegments(g,new T.LineBasicMaterial({color:farg,transparent:true,opacity:op,fog:false,depthWrite:false})):new T.Points(g,new T.PointsMaterial({color:farg,size:{sno:.06,gnistor:.075,bubblor:.05,damm:.022}[typ],transparent:true,opacity:op,fog:false,depthWrite:false,blending:typ==='sno'?T.NormalBlending:T.AdditiveBlending,map:typ==='sno'||typ==='gnistor'||typ==='bubblor'?prick():null}))
 o.frustumCulled=false;o.renderOrder=4;G.add(o);vad={typ,o,b,p,q,t:0}}
let prickT=null;const prick=()=>prickT||(prickT=sprit('#ffffff',1).material.map)
function vadertick(cam,n){if(!vad)return;const {typ,b,p,q}=vad,[,W,H,v]=q,mod=(a,m)=>((a%m)+m)%m,t=n,cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,rg=typ==='regn'
 for(let i=0;i<b.length;i++){const [x0,y0,z0,f]=b[i],sv=rg?0:typ==='sno'?.6*sin(t*.7+f):.35*sin(t*1.3+f*2),x=cx+mod(x0+sv+(rg?t*1.6:0)-cx,W)-W/2,y=cy+mod(y0+t*v*(.75+.05*f)-cy,H)-H*.45,z=cz+mod(z0+sv*.7-cz,W)-W/2
  if(rg){const k=i*6;p[k]=x;p[k+1]=y;p[k+2]=z;p[k+3]=x+.035;p[k+4]=y+.42;p[k+5]=z}else{const k=i*3;p[k]=x;p[k+1]=y;p[k+2]=z}}
 vad.o.geometry.attributes.position.needsUpdate=true}

// ---------------------------------------------------------------- filmen
let F=null,fryst=null
const tid=()=>fryst??performance.now()/1000
export const frys=t=>{fryst=t}   // för att prova en bild i taget
export const filmar=()=>!!F
export const film=()=>F
const wp=new T.Vector3()
function plats(vem){   // var någon står: [x, fötternas höjd, z, längd]
 if(Array.isArray(vem))return [vem[0],vem[2]??A.mark(vem[0],vem[1]),vem[1],1]
 if(vem==='du'||!F.vem[vem]){return [P.x,F.duY??(V.duY??A.mark(P.x,P.z)+(P.level||0)),P.z,1]}
 const f=F.vem[vem];f.g.updateWorldMatrix(true,false);wp.setFromMatrixPosition(f.g.matrixWorld);return [wp.x,wp.y+(f.ner||0),wp.z,f.sk]}
export function spela(o){
 if(F||!P)return false
 if(!ui)skapaUi();clearTimeout(ui.dolj)
 A.val('','',[]);document.getElementById('talk').hidden=true;A.stanna()
 F={o,i:-1,t0:tid(),vem:{...(o.vem||{})},gast:[],eye:P.eye,mode:globalThis.KVT?.mode,sida:o.sida||1,duY:o.duY,kn:0,svart:0,in:rollbesattning};P.eye=false;globalThis.KVC?.wake()
 for(const f of Object.values(F.vem)){f.film=true;f.pos0=f.pos;globalThis.KVspeak?.(f.mun,' ',1)}
 document.body.classList.add('sixfilm');ui.hidden=false;ui.sk.classList.remove('pa');ui.t.textContent='';ui.val.innerHTML='';requestAnimationFrame(()=>ui.classList.add('pa'))
 if(o.mark){const [x,z,a]=o.mark;Object.assign(P,{x,z,vx:0,vz:0,walkV:0,sideV:0,jumpY:0,jumpV:0,camA:0,look:0});if(a!=null)P.a=a}
 if(o.natt&&globalThis.KVT)KVT.mode='night'
 if(o.sepia)filter(o.sepia)
 vadret(o.vader)
 if(o.musik)slinga(o.musik)
 nasta();return true}
const filter=v=>{const c=document.getElementById('view')||document.querySelector('canvas');if(c)c.style.filter=v?v===1?'sepia(.72) saturate(.75) contrast(1.12) brightness(1.02)':v:'';ui?.classList.toggle('minne',!!v)}
function rollbesattning(q){   // skådespelare i en tillbakablick: {namn:[typ, x, z, vinkel, ställning, sak, höjd]}
 for(const [k,[typ,x,z,a=0,pos='std',sak,y]] of Object.entries(q)){const nr=F.gast.filter(f=>f.typ===typ).length,f=skadis(typ,nr);F.gast.push(f);F.vem[k]=f;f.film=true;f.min='';f.x=x;f.z=z;f.fy=y;f.y=y??A.mark(x,z);f.v=a;f.pos=pos;f.fart=0;f.gm=null;f.hv=0;f.ner=0;f.ligg=0;f.lut=0;f.drag=1;f.sedan=null;f.skala=1;hall(f,sak);f.g.visible=true;f.rok=0;if(f.hand?.ljus)for(const l of f.hand.ljus)l.visible=true}}
function nasta(){
 const o=F.o;F.i++;const q=F.q=o.klipp[F.i];if(!q)return slut()
 F.kt=tid();F.skrivet=0;F.klar=false
 if(q.val){ui.t.textContent='';ui.val.innerHTML='';q.val.forEach(([t,k],i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=e=>{e.stopPropagation();ui.val.innerHTML='';o.klipp.splice(F.i+1,0,{v:'du',t:q.sag===0?undefined:t,d:q.sag===0?.01:undefined},...(k||[]));nasta()};ui.val.append(b)});ui.val.firstChild.focus();F.kam=null;return}
 if(q.sepia!=null)filter(q.sepia);if(q.vader!=null||q.rensa)vadret(q.vader);if(q.natt!=null&&globalThis.KVT)KVT.mode=q.natt?'night':F.mode
 if(q.rensa){for(const f of F.gast){f.g.visible=false;f.film=false}F.gast=[];for(const k in F.vem)if(!o.vem?.[k])delete F.vem[k];F.dolj=false}
 if(q.dolj!=null)F.dolj=q.dolj
 if(q.in)rollbesattning(q.in)
 for(const [k,v] of Object.entries(q.pose||{}))if(F.vem[k])F.vem[k].pos=v
 for(const [k,v] of Object.entries(q.min||{}))if(F.vem[k])F.vem[k].min=v
 for(const [k,v] of Object.entries(q.hall||{}))if(F.vem[k])hall(F.vem[k],v)
 for(const [k,[x,z,y]] of Object.entries(q.st||{}))if(F.vem[k])Object.assign(F.vem[k],{x,z,y:y??A.mark(x,z),gm:null,fart:0})   // flytta någon direkt
 for(const [k,v] of Object.entries(q.ga||{}))if(F.vem[k]){const f=F.vem[k],l=Array.isArray(v[0])?v:[v];f.gm={l:l.map(p=>[...p]),i:0,x:f.x,z:f.z,t:F.kt}}
 for(const [k,v] of Object.entries(q.titta||{}))if(F.vem[k])F.vem[k].mot=v
 if(q.musik!=null)q.musik?slinga(q.musik):tystna()
 for(const l of [].concat(q.ljud||[]))LJUD[l]?.()
 if(q.ringsig)A.ljud2?.('duns')
 ui.sk.textContent=q.skylt||'';ui.sk.classList.toggle('pa',!!q.skylt)
 ui.svart.style.transitionDuration=(q.tona??.35)+'s';ui.svart.style.opacity=q.svart?1:0
 if(q.vit){ui.svart.style.transition='none';ui.svart.style.background='#fff';ui.svart.style.opacity=.85;setTimeout(()=>{ui.svart.style.transition='opacity .5s';ui.svart.style.opacity=0;setTimeout(()=>{ui.svart.style.background='#000';ui.svart.style.transition=''},520)},50)}
 ui.t.innerHTML='';if(q.t){ui.t.className='text'+(q.v?'':' ber');if(q.v){const b=document.createElement('b');b.textContent=q.namn||NAMN[q.v]||q.v;ui.t.append(b)}F.rad=document.createElement('span');ui.t.append(F.rad)}
 if(q.rull){const h=ui.querySelector('.rull div');h.innerHTML='';q.rull.forEach((t,i)=>{const e=document.createElement(i===0||q.rull[i-1]===''?'b':/^(Sixten|Maj-Britt|Elof|Harald|Sven|Börje|Siv|Den som teg)\b/.test(t)&&t.length<20?'b':'i');e.textContent=t||'\u00a0';h.append(e)});h.style.animation='none';h.offsetHeight;h.style.animation='sixrull 24s linear forwards'}
 q.gor?.(F)
 F.d=q.d??(q.t?1.5+q.t.length*.062:2);F.kam=kamfor(q);F.snitt=!q.folj}
// vilken bild? Den som talar i närbild, växelvis över axeln
let bn=0
function kamfor(q){
 if(q.k)return {fast:1,k:q.k,m:q.m,k2:q.k2||q.k,m2:q.m2||q.m,fov:q.fov||44,fov2:q.fov2||q.fov||44,mjuk:q.mjuk}
 if(q.folj&&F.kam)return F.kam
 const o=F.o,huvud=q.pa||(q.v&&(F.vem[q.v]||q.v==='du')?q.v:o.med||Object.keys(F.vem)[0]||'du'),mot=q.mot||(huvud==='du'?o.med||Object.keys(F.vem)[0]:'du')
 let b=q.bild;if(!b)b=F.i===0?'bred':huvud==='du'?'nar':['oss','nar','halv'][bn++%3];return {b,s:huvud,o:mot,fov:{nar:36,halv:42,oss:40,bred:46,runt:46,lag:44}[b]||42}}
const vK=new T.Vector3(),vM=new T.Vector3()
const mh=(p,rum)=>[p[0],rum!=null?rum+p[1]:p[3]?p[1]:A.mark(p[0],p[2])+p[1],p[2]]   // [x,h,z]: höjd över marken, [x,y,z,1]: höjd över sjön
export function kamera(cam,gubbe){
 if(!F)return false
 P.closeCam=false   // du ska synas i filmen även om man står trångt
 const n=tid(),K=F.kam,t=n-F.kt;if(!K){if(F.sist){cam.position.copy(F.sist.p);cam.quaternion.copy(F.sist.q);cam.fov=F.sist.f}return true}
 if(gubbe&&F.dolj)gubbe.visible=false
 const rum=F.o.rum
 if(K.fast){const k=K.mjuk===0?klam(t/F.d,0,1):mjuk(t/F.d),a=mh(typeof K.k==='function'?K.k(t):K.k,rum),b=mh(typeof K.k2==='function'?K.k2(t):K.k2,rum),c=mh(typeof K.m==='function'?K.m(t):K.m,rum),d=mh(typeof K.m2==='function'?K.m2(t):K.m2,rum);vK.set(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);vM.set(c[0]+(d[0]-c[0])*k,c[1]+(d[1]-c[1])*k,c[2]+(d[2]-c[2])*k);cam.fov=K.fov+(K.fov2-K.fov)*k}
 else{const s=plats(K.s),o=plats(K.o),d=hypot(o[0]-s[0],o[2]-s[2])||1,dx=(o[0]-s[0])/d,dz=(o[2]-s[2])/d,e=F.sida,px=-dz*e,pz=dx*e,z=1-.07*mjuk(t/7),h=s[3],b=K.b
  let x,y,u,mx=s[0],my=s[1]+1.5*h,mz=s[2]
  if(b==='nar'){x=s[0]+dx*1.5*z+px*.45;u=s[2]+dz*1.5*z+pz*.45;y=s[1]+1.56*h;my=s[1]+1.42*h}
  else if(b==='halv'){x=s[0]+dx*2.0*z+px*1.1;u=s[2]+dz*2.0*z+pz*1.1;y=s[1]+1.5*h;my=s[1]+1.22*h}
  else if(b==='lag'){x=s[0]+dx*1.9*z+px*.6;u=s[2]+dz*1.9*z+pz*.6;y=s[1]+.55*h;my=s[1]+1.35*h}
  else if(b==='oss'){x=o[0]+dx*.95+px*.62;u=o[2]+dz*.95+pz*.62;y=o[1]+1.74;mx=s[0]+px*-.1;mz=s[2]+pz*-.1}
  else if(b==='runt'){const a=atan2(-dz,-dx)+t*.22,R=3.5;const cx=(s[0]+o[0])/2,cz=(s[2]+o[2])/2;x=cx+cos(a)*R;u=cz+sin(a)*R;y=s[1]+1.75;mx=cx;mz=cz;my=s[1]+1.15}
  else{const cx=(s[0]+o[0])/2,cz=(s[2]+o[2])/2,R=(3.0+d*.55)*z;x=cx+px*R;u=cz+pz*R;y=s[1]+1.8;mx=cx;mz=cz;my=s[1]+1.05}
  vK.set(x,y,u);vM.set(mx,my,mz);cam.fov=K.fov}
 if(rum==null&&!F.o.fritt){const g=A.mark(vK.x,vK.z)+.35;if(vK.y<g)vK.y=g}
 const sk=(F.q.skak||0)*exp(-t*2.2)+(F.o.still?0:.004);vK.x+=sk*sin(n*31);vK.y+=sk*sin(n*37+1)
 cam.position.copy(vK);cam.up.set(0,1,0);cam.lookAt(vM);vadertick(cam,n);F.sist={p:cam.position.clone(),q:cam.quaternion.clone(),f:cam.fov};return true}
export function filmtick(dt,n){
 if(!F)return
 if(!P.talk){A.val('','',[]);document.getElementById('talk').hidden=true}
 A.stanna();const q=F.q,t=tid()-F.kt
 if(q.t&&F.rad){const k=min(q.t.length,floor(t*34));if(k>F.skrivet){if(q.v)mummel(q.v,q.t[k-1]);F.skrivet=k;F.rad.textContent=q.t.slice(0,k)}const f=F.vem[q.pa]||F.vem[q.v];if(f)f.talar=k<q.t.length?n+.25:0}
 for(const f of new Set(Object.values(F.vem))){
  if(f.fast)continue   // sitter på ubåten: ställs ut därifrån
  const g=f.gm;f.fart=0
  if(g){const p=g.l[g.i],k=klam((tid()-g.t)/p[2],0,1),x=g.x+(p[0]-g.x)*k,z=g.z+(p[1]-g.z)*k,l=hypot(p[0]-g.x,p[1]-g.z);f.fart=l/p[2];if(f.fart>.05)f.v=atan2(p[1]-g.z,p[0]-g.x);f.x=x;f.z=z;f.gang+=dt*f.fart*(f.fart>2.2?3.0:4.3)/f.sk;if(k>=1){g.i++;g.x=p[0];g.z=p[1];g.t=tid();if(g.i>=g.l.length){f.gm=null;f.fart=0;if(f.sedan){f.pos=f.sedan;f.v=f.sv??f.v;f.sedan=null}}}if(f.fy==null&&f.yfast==null)f.y=A.mark(f.x,f.z)}
  else if(f.mot){const p=plats(f.mot);if(p)f.v+=vinkel(atan2(p[2]-f.z,p[0]-f.x)-f.v)*(1-exp(-dt*6))}
  placera(f,n,dt)}
 q.tick?.(t,dt,F)
 if(!q.val&&t>F.d&&!(q.vanta&&t<40&&!q.vanta()))nasta()}   // vanta: bilden ligger kvar tills något har hänt
export function vidare(){if(!F||F.q?.val)return;const q=F.q;if(q.t&&F.skrivet<q.t.length-1&&!q.las){F.kt=min(F.kt,tid()-q.t.length/34-.02);F.skrivet=q.t.length-1;return}if(q.las||q.vanta&&!q.vanta())return;nasta()}
export const avbryt=()=>{if(F){F.o={...F.o,slut:null};slut()}}   // stängde pusslet mitt i: filmen slutar utan att steget räknas
export function hoppa(){if(!F||F.o.las)return;const k=F.o.klipp;for(let i=F.i+1;i<k.length;i++)if(k[i].alltid)k[i].gor?.(F);slut()}
function slut(){
 const f=F,o=f.o;F=null;tystna();tyst();ui.classList.remove('pa');ui.t.textContent='';ui.val.innerHTML='';ui.querySelector('.rull div').innerHTML='';ui.sk.classList.remove('pa');ui.svart.style.opacity=0;ui.dolj=setTimeout(()=>{if(!F)ui.hidden=true},650);document.body.classList.remove('sixfilm');filter(0);vadret('')
 if(globalThis.KVT&&f.mode!=null)KVT.mode=f.mode
 for(const g of f.gast){g.g.visible=false;g.film=false;g.gm=null}for(const g of Object.values(f.vem)){g.film=false;g.gm=null;g.mot=null;g.talar=0;g.min='';g.pos=g.pos0||'std'}
 P.eye=f.eye;P.camA=0;P.warp=true;A.stang();o.slut?.()}
// E och Esc hör till filmen så länge den spelas (före spelets egna tangenter)
export const fortsatt=()=>{if(F)nasta()}
addEventListener('keydown',e=>{if(!F||F.q?.las)return;const k=e.code;if(k==='Escape'){e.preventDefault();e.stopImmediatePropagation();hoppa()}else if(F.q?.val){if(!/^(Tab|Enter|Space|ArrowLeft|ArrowRight)$/.test(k))e.stopImmediatePropagation()}else{e.stopImmediatePropagation();if((k==='KeyE'||k==='Space'||k==='Enter')&&!e.repeat){e.preventDefault();vidare()}}},true)
addEventListener('pointerdown',e=>{if(F&&!F.q?.val&&!F.q?.las&&!e.target.closest?.('button')){e.stopImmediatePropagation();vidare()}},true)
