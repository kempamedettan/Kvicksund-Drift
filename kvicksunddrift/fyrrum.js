// Fyren (Filip): rummen i nutid. Man går fritt i första person, tittar på saker, pratar, vrider på föremål och läser papper.
// Ett rum är en berättelse som minnena, men med utforska() i mitten. Allt är privat för den som spelar.
import {T,PI,sin,cos,min,max,abs,hypot,atan2,floor,round,exp,random,klam,mjuk,lin,mot,slump,VAL,I,las_,stal,nat,lada,ror,glod,duk,ord,skrivrad,bredd,HANDER,YTA} from './fyrbas.js'
import {LJUD,matta,tystMattor,tystna,slinga,dov,ton,spela,tema} from './fyrljud.js'
import {rot,papper,dela,slapplas,taglas} from './fyrkor.js'
const v3=a=>new T.Vector3(...a),R=.27
export const HANDIO='IM Fell DW Pica'

// ---------------------------------------------------------------- gå och titta
export function rumlage(m,{start=[0,0,0],golv,hinder=[],hojd=1.62,y=()=>0,fart=2.1,steg}={}){
 const r=m.r={x:start[0],z:start[1],ry:start[2]||0,rx:start[3]||0,golv,hinder,saker:[],hojd,y,fart,akt:0,led:0,folk:[],vand:null,steg:steg||(()=>LJUD.steg(.11))};let st=0,vx=0,vz=0
 r.fri=(x,z)=>golv.some(g=>typeof g==='function'?g(x,z):x>g[0]+R&&x<g[2]-R&&z>g[1]+R&&z<g[3]-R)&&!r.hinder.some(h=>!h.av&&x>h[0]-R&&x<h[2]+R&&z>h[1]-R&&z<h[3]+R)
 r.rikt=()=>new T.Vector3(sin(r.ry)*cos(r.rx),sin(r.rx),-cos(r.ry)*cos(r.rx))
 r.satt=()=>{const p=[r.x,r.y(r.x,r.z)+r.hojd,r.z],d=r.rikt();m.stallkam(p,[p[0]+d.x,p[1]+d.y,p[2]+d.z],r.fov||64)}
 r.stega=dt=>{const q=VAL.lugn?.75:1;r.ry+=(I.dx*.0024+I.bx*2.4*dt+I.vrid*1.9*dt)*q;r.rx=klam(r.rx-(I.dy*.0022-I.by*1.8*dt)*q,-1.25,1.25);I.dx=I.dy=0
  const f=I.auto?0:I.y,s=I.auto?0:I.sid,n=max(1,hypot(f,s)),c=cos(r.ry),q2=sin(r.ry),tx=(q2*f+c*s)/n*r.fart,tz=(-c*f+q2*s)/n*r.fart;vx=mot(vx,tx,9,dt);vz=mot(vz,tz,9,dt);const a=r.x+vx*dt,b=r.z+vz*dt;if(r.fri(a,r.z)||!r.fri(r.x,r.z))r.x=a;else vx=0;if(r.fri(r.x,b)||!r.fri(r.x,r.z))r.z=b;else vz=0
  const v=hypot(vx,vz);st+=v*dt;if(st>.74){st=0;r.steg()}r.bob=(r.bob||0)+v*dt;r.satt();if(!VAL.lugn)m.k.p.y+=sin(r.bob/.74*PI)*.014*klam(v)}
 // vad man har framför sig
 r.valj=()=>{const p=m.k.p,d=r.rikt();let b=null,bs=1e9;for(const s of r.saker){if(s.av||s.om&&!s.om())continue;const q=s.punkt();const a=q.clone().sub(p),l=a.length();if(l>(s.rack||2.3))continue;const v=a.normalize().angleTo(d),g=Math.atan((s.r||.2)/max(.3,l))+.055;if(v<g){const k=v/g+l*.12-(s.vikt||0);if(k<bs){bs=k;b=s}}}return b}
 r.satt();return r}
export function sak(m,o){   // en sak man kan titta på: {id,p|o,r,namn,rack,gor}
 const s={...o};s.punkt=()=>s.o?s.o.getWorldPosition(new T.Vector3()).add(s.dy?new T.Vector3(0,s.dy,0):new T.Vector3()):v3(s.p);m.r.saker.push(s);return s}
export const hinder=(m,...l)=>m.r.hinder.push(...l)
function sikte(s){const u=rot().sikte;u.classList.toggle('pa',!!s);if(s){const n=typeof s.namn==='function'?s.namn():s.namn;if(u.n!==n){u.n=n;u.firstChild.innerHTML='<kbd>E</kbd>'+n}}else u.n=null}
export function fri(m,pa){I.fri=pa;rot().classList.toggle('fri',pa);if(pa)I.dx=I.dy=0;else sikte(null)}
// gå runt tills klar() stämmer. tips: tre steg som kommer när man varit aktiv ett tag, eller med T
export function* utforska(m,{klar=()=>m.r.ut,tips=[],auto}={}){
 const r=m.r;r.ut=false;fri(m,true);if(!r.lasbad){r.lasbad=1;taglas()}r.akt=0;r.led=0;const kolla=()=>typeof tips==='function'?tips():tips;m.ko===undefined&&(m.ko=m.o.autorum?.slice?.()||null);const ko=m.ko;let vt=.4
 while(!klar()){const dt=m.dt;r.stega(dt);const s=r.valj();sikte(s);r.sikt=s;if(I.vila<4)r.akt+=dt
  const L=kolla();if(L!==r.L0&&JSON.stringify(L)!==r.Ls){r.Ls=JSON.stringify(L);r.L0=L;r.akt=0;r.led=0}
  if(I.extra==='KeyT'){I.extra=null;const t=L[min(L.length-1,r.ledT||0)];r.ledT=((r.ledT||0)+1)%max(1,L.length);if(t)m.text('',t,3+t.length*.05);r.akt=0}
  else if(I.extra==='KeyJ'){I.extra=null;yield*journal(m)}
  else if(VAL.utantid!==2&&r.led<L.length&&r.akt>70){r.akt=0;m.text('',L[r.led++],3+L[r.led-1].length*.05)}
  let gor=null;if(I.tryck&&s&&!I.auto)gor=s;if(ko&&(vt-=dt)<0){vt=.3;const id=ko.length?ko.shift():m.o.autoslut?.(r);const q=r.saker.find(x=>x.id===id&&!(x.av||x.om&&!x.om()));if(q)gor=q;else if(id)console.log('SAKNAS '+id)}
  if(gor){r.akt=0;sikte(null);LJUD.klick(.07);rot().classList.remove('fri');yield*gora(m,gor);if(klar())break;rot().classList.add('fri');I.dx=I.dy=0}
  yield}
 fri(m,false)}
export function* gora(m,s){s.ggr=(s.ggr||0)+1;m.q?.titta?.(s.id);let g=s.gor;if(typeof g==='function')g=g(s.ggr,s);if(g==null)return;if(g.next){yield*g;return}if(typeof g==='string')g=[g];
 // tanken ligger kvar medan man går vidare. Flera rader kommer en i taget när man tittar igen
 if(s.alla){for(const t of g)yield*m.sag('',t)}else{const t=g[min(g.length-1,s.ggr-1)];m.text('',t,2+t.length*.062)}}
// vänd blicken mjukt mot en punkt
export function* vand(m,p,{tid=.7,fov=64,fran}={}){const r=m.r,a=fran?v3(fran):m.k.p.clone(),q=v3(p),d=q.sub(a),ry=atan2(d.x,-d.z),rx=atan2(d.y,hypot(d.x,d.z));let dr=ry-r.ry;dr=atan2(sin(dr),cos(dr));const r0=r.ry,x0=r.rx,f0=r.fov||64,p0=m.k.p.clone(),h0=r.hojd,s=m.rt;let k=0;while(k<1){k=klam((m.rt-s)/tid);const e=mjuk(k);r.ry=r0+dr*e;r.rx=lin(x0,rx,e);r.fov=lin(f0,fov,e);if(fran){r.x=lin(p0.x,a.x,e);r.z=lin(p0.z,a.z,e);r.hojd=lin(h0,a.y-r.y(a.x,a.z),e)}r.satt();yield}}

// ---------------------------------------------------------------- samtal. Rader: 'S:text' (den som talar), 'J:text' (jag), '*text' (det som händer), {val:[[svar,[rader]],…]}, funktion, tal (paus)
export function* samtal(m,L,folk=m.folkP||{},djup=0){
 const r=m.r;if(!djup){I.fri=false;const f0=folk[Object.keys(folk).find(k=>JSON.stringify(L).includes('"'+k+':'))];if(f0?.f&&!f0.still){const h=f0.f.huvud.getWorldPosition(new T.Vector3()),d=hypot(h.x-r.x,h.z-r.z);let fran=null;const A=f0.avst||[1.05,1.75];const P=f0.plats;const pd=P?hypot(P[0]-r.x,P[2]-r.z):0;if(P&&pd<1.7&&r.fri((P[0]+r.x)/2,(P[2]+r.z)/2)){r.hojd0=r.hojd;fran=P}else if(P){yield*m.svart(1,.22);r.x=P[0];r.z=P[2];r.hojd0=r.hojd;r.hojd=P[1]-r.y(P[0],P[2]);const D=new T.Vector3(h.x,h.y+.05,h.z).sub(v3(P));r.ry=atan2(D.x,-D.z);r.rx=atan2(D.y,hypot(D.x,D.z));r.fov=f0.fov||44;r.satt();for(let i=0;i<9;i++)yield;yield*m.svart(0,.3)}else if(d>A[1]||d<A[0]){const k=(d>A[1]?A[1]:A[0])/max(.01,d),x=h.x+(r.x-h.x)*k,z=h.z+(r.z-h.z)*k;if(r.fri(x,z))fran=[x,r.y(x,z)+r.hojd,z]}if(!P||fran)yield*vand(m,[h.x,h.y+.05,h.z],{fov:f0.fov||44,fran})}}
 for(const x of L){if(x==null||x===false)continue
  if(typeof x==='string'&&x[0]==='#'){const g=m.gor?.[x.slice(1)]?.();if(g?.next)yield*g;else if(!m.gor?.[x.slice(1)])console.log('SAKNAR HANDLING '+x);continue}
  if(x.om){yield*samtal(m,(m.q.ar(x.om)?x.da:x.annars)||[],folk,djup+1);continue}
  if(x.satt){m.q.satt(...x.satt);continue}
  if(x.hand){yield*samtal(m,[x.hand[VAL.hand]],folk,djup+1);continue}
  if(typeof x==='number'){yield x;continue}
  if(typeof x==='function'){const g=x(m);if(g?.next)yield*g;else if(Array.isArray(g))yield*samtal(m,g,folk,djup+1);continue}
  if(Array.isArray(x)){yield*samtal(m,x,folk,djup+1);continue}
  if(x.val){const l=x.val.filter(Boolean),i=yield*m.val(l.map(v=>v[0]));if(l[i][2]!==0)yield*m.sag('Jag',l[i][2]||l[i][0].replace(/^\((.*)\)$/,'$1'),{});if(l[i][1])yield*samtal(m,[].concat(l[i][1]),folk,djup+1);continue}
  if(x.pos){const f=folk[x.pos[0]];if(f?.f)f.f.pos=x.pos[1];if(x.tid)yield x.tid;continue}
  if(x.se){yield*vand(m,typeof x.se==='function'?x.se():x.se,{fov:x.fov||44,tid:x.tid||.9});if(x.v)yield x.v;continue}
  const i=x.indexOf(':');if(x[0]==='*'){yield*m.sag('',x.slice(1));continue}
  const k=x.slice(0,i),t=x.slice(i+1).trim();if(k==='J')yield*m.sag('Jag',t);else{const p=folk[k];if(p?.f&&!p.still&&p.f!==r.sistf){r.sistf=p.f;const h=p.f.huvud.getWorldPosition(new T.Vector3());yield*vand(m,[h.x,h.y+.05,h.z],{fov:p.fov||44,tid:.45})}m.q?.replik?.(k);yield*m.sag(p?.namn||k,t,{f:p?.f})}}
 if(!djup){r.sistf=null;const h1=r.hojd,h2=r.hojd0??h1;delete r.hojd0;yield*m.under(.45,k=>{r.fov=lin(44,64,mjuk(k));r.hojd=lin(h1,h2,mjuk(k));r.satt()});r.fov=64;I.fri=true;I.dx=I.dy=0;taglas()}}
// personerna följer en med blicken när man är nära
export function person(m,bok,namn,f,o={}){m.folkP||(m.folkP={});m.folkP[bok]={namn,f,...o};if(!o.stel)m.vid(d=>{const h=f.huvud.getWorldPosition(new T.Vector3()),dx=m.k.p.x-h.x,dz=m.k.p.z-h.z,l=hypot(dx,dz);let v=0;if(l<(o.ser||3.4)&&!f.tittarbort){v=atan2(dx,dz)-(o.ry??f.g.rotation.y);v=atan2(sin(v),cos(v));if(abs(v)>1.35)v=0}f.huvud.rotation.y=mot(f.huvud.rotation.y,v,3.2,d);if(f.talar>0&&f.pos==='std'&&d){const g=max(0,sin(m.rt*2.3+f.ph)),h=max(0,sin(m.rt*1.7+f.ph*2));f.arm[1].u.rotation.x-=d*6*g;f.arm[1].rotation.x-=d*1.8*g;f.arm[0].u.rotation.x-=d*3.4*h}});return f}

// ---------------------------------------------------------------- hålla i ett föremål och vrida på det. En detalj går att hitta
export function* vrid(m,{o,s=1,dist=.42,detalj,text,namn,fri=false,mork='#1a1510',y=0}){
 const forr=m.scene,sc=new T.Scene();sc.background=new T.Color(mork);const u=m.b,e0=u.exp.value,k0=u.kant.value,st=m.k,p0=st.p.clone(),m0=st.m.clone(),f0=st.fov,g0=m.gung;yield*m.svart(1,.28);const bak=nat(new T.PlaneGeometry(3,2),new T.MeshStandardMaterial({map:YTA.plank([1.4,1],['#4a3422','#3d2a1b','#523a26'],4),roughness:.7}),0,-.32,-.1,sc,-PI/2);bak.receiveShadow=true
 const L=new T.SpotLight(0xffe2b8,9,4,.7,.7,1.4);L.position.set(.5,.9,.7);L.target.position.set(0,0,0);L.castShadow=true;L.shadow.mapSize.set(1024,1024);L.shadow.bias=-.0006;sc.add(L,L.target,new T.HemisphereLight(0x9fb6cc,0x3a2614,1.1));const kl=new T.DirectionalLight(0x9fc4e8,.9);kl.position.set(-1,.4,-.6);sc.add(kl)
 const g=new T.Group(),i=new T.Group();g.add(i);i.add(o);o.position.y+=y;i.scale.setScalar(s);sc.add(g);m.scene=sc;m.stallkam([0,.10,dist],[0,-.01,0],46);m.gung=.4;u.exp.value=1.2;u.kant.value=.8
 const q=new T.Quaternion(),D=detalj&&v3(detalj).normalize(),w=new T.Vector3();let hitt=!detalj,tid=0,kvar=0,vila=0;g.quaternion.setFromEuler(new T.Euler(.25,-.5,0));yield*m.svart(0,.28);if(namn)m.text('',namn,3);const s0=m.rt;I.dx=I.dy=0;m.tips('Dra för att vrida');fri_(true)
 for(;;){const dt=m.dt,ax=I.dx*.009+(I.x)*1.9*dt+I.bx*2.4*dt,ay=I.dy*.009-(I.y)*1.9*dt-I.by*2.4*dt;I.dx=I.dy=0;q.setFromEuler(new T.Euler(ay,ax,0));g.quaternion.premultiply(q);tid+=dt;if(!ax&&!ay)vila+=dt;else vila=0
  if(D){w.copy(D).applyQuaternion(g.quaternion);const z=w.dot(new T.Vector3(0,.23,1).normalize());if(!hitt){if(z>.86){kvar+=dt;if(kvar>.35){hitt=true;LJUD.latt();ton('E5',{d:.6,v:.05});if(text)m.text('',text,3+text.length*.055);m.tips('Tryck för att lägga ner');vila=0;tid=0}}else kvar=0;if(tid>16||I.auto){const a=new T.Quaternion().setFromUnitVectors(w.clone().normalize(),new T.Vector3(0,.23,1).normalize());q.identity().slerp(a,1-exp(-1.4*dt));g.quaternion.premultiply(q)}}}
  if(hitt&&(I.tryck&&(tid>.6||!detalj&&m.rt-s0>.7)||I.auto&&tid>1.2))break;yield}
 fri_(false);m.tips('');yield*m.svart(1,.25);m.scene=forr;i.remove(o);sc.traverse(x=>{if(x!==o&&x.isMesh&&x===bak){x.geometry.dispose();x.material.map.dispose();x.material.dispose()}});L.shadow.map?.dispose();m.stallkam(p0.toArray(),m0.toArray(),f0);m.gung=g0;u.exp.value=e0;u.kant.value=k0;yield*m.svart(0,.3)
 function fri_(p){I.fri=p;if(p)taglas()}}

// ---------------------------------------------------------------- papper: brev, lappar, protokoll. Går alltid att läsa som vanlig text också
export function bladduk(o){const {W=1000,H=700,rader=[],typ='hand',px=36,bas,rita,rubrik,ljus}=o,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');papper(x,W,H,0);if(bas){x.globalCompositeOperation='multiply';x.fillStyle=bas;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'}x.textBaseline='alphabetic';let y=o.y0||92;const f=typ==='hand'?`${px}px "${o.font||'La Belle Aurore'}"`:typ==='maskin'?`${px*.8}px "Courier New",monospace`:`${px}px "${HANDIO}"`;x.fillStyle=o.farg||(typ==='hand'?'#2b3560':'#221c14')
 if(rubrik){x.save();x.font=`bold ${px*1.35}px "${HANDIO}"`;x.fillStyle='#221c14';x.textAlign='center';x.fillText(rubrik,W/2,y);x.restore();y+=px*1.9}
 for(let r of rader){x.font=f;let t=typeof r==='string'?r:r.t,egen=r.egen;if(r.px)x.font=f.replace(/[\d.]+px/,r.px+'px');x.save();if(r.hoger){x.textAlign='right';x.fillText(t,W-80,y);x.restore();y+=(r.px||px)*1.42;continue}if(r.mitt){x.textAlign='center';x.fillText(t,W/2,y);x.restore();y+=(r.px||px)*1.42;continue}
  const ord=t.split(' ');let l='';for(const o2 of ord){const n=l?l+' '+o2:o2;if(x.measureText(n).width>W-160&&l){x.fillText(l,80,y);y+=(r.px||px)*1.38;l=o2}else l=n}x.fillText(l,80,y);if(r.struk){const w=x.measureText(l).width;x.strokeStyle=x.fillStyle;x.lineWidth=2.4;for(const q of [-.34,-.22]){x.beginPath();x.moveTo(78,y+px*q);x.lineTo(84+w,y+px*(q-.05));x.stroke()}}x.restore();y+=(r.px||px)*1.42}
 rita?.(x,W,H,y);return c}
export function* las(m,o){   // visa ett papper (eller flera att bläddra i). o: {rader,…} eller lista
 const l=[].concat(o),u=rot(),c=u.blad.querySelector('canvas'),x=c.getContext('2d');let i=0;const cw=c.width,ch=c.height,fri0=I.fri;I.fri=false;let tab=[],lt=0;const text=q=>q.text||[q.rubrik,...(q.rader||[]).map(r=>typeof r==='string'?r:r.t)].filter(t=>t!=null).join('\n')
 const visa=()=>{const q=l[i],d=tab[i]||(tab[i]=q.duk?q.duk():bladduk(q));c.width=d.width;c.height=d.height;x.drawImage(d,0,0);c.style.width=`min(94vw,${round(88*d.width/d.height)}vh,1100px)`;u.las.textContent=text(q);u.las.hidden=!VAL.lasbar};visa();u.blad.style.background='#05070ad0';u.blad.classList.add('pa');LJUD.papper();
 const h=l.length>1?'Bläddra med vänster och höger. ':'';m.tipsnu=1;m.tips(h+'E lägger undan · T visar vanlig text');I.fri=true;yield .5;let lx=0,ax=0;for(;;){lt+=m.dt;if(I.extra==='KeyT'){I.extra=null;VAL.lasbar=!VAL.lasbar;visa()}const hx=I.x+(abs(I.dx)>26?-Math.sign(I.dx):0);I.dx=I.dy=0;const s=abs(hx)>.5?Math.sign(hx):0;if(s&&!lx&&l.length>1){const n=klam(i+s,0,l.length-1);if(n!==i){i=n;visa();LJUD.papper();l[i].vid?.()}}lx=s
  if(I.tryck||I.auto&&lt>.8){if(l.length>1&&i<l.length-1){i++;visa();LJUD.papper();l[i].vid?.();lt=0}else break}yield}
 u.las.hidden=true;m.tips('');m.tipsnu=0;u.blad.classList.remove('pa');yield .5;u.blad.style.background='';c.style.width='';c.width=cw;c.height=ch;I.fri=fri0;I.dx=I.dy=0}

// ---------------------------------------------------------------- en panel med en sak att välja: används till arkivet och till att koppla ihop två uppgifter
const PCSS=`#fyr .panel{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2;background:#05070ab8;cursor:default}#fyr .panel[hidden]{display:none}#fyr .panel>div{background:#e9dfc6;color:#241c13;border-radius:4px;box-shadow:0 24px 80px #000;padding:26px 30px 24px;width:min(94vw,820px);max-height:88vh;overflow:auto;font-family:"IM Fell DW Pica",Georgia,serif;box-sizing:border-box}#fyr .panel h2{margin:0 0 6px;font-size:30px;font-weight:400}#fyr .panel p{margin:4px 0 14px;font-size:19px}#fyr .panel button{font:20px "IM Fell DW Pica",Georgia,serif;color:#241c13;background:#f4ecd8;border:1px solid #8b7350;border-radius:3px;padding:12px 16px;cursor:pointer;text-align:left}#fyr .panel button:hover,#fyr .panel button:focus-visible{background:#fff6df;outline:3px solid #6b4a22;outline-offset:1px}#fyr .panel button.vald{background:#3b3022;color:#f3ead2}#fyr .panel button:disabled{opacity:.45;cursor:default}#fyr .panel .kort{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}#fyr .panel .kort small{display:block;font:15px Georgia,serif;opacity:.8;margin-top:4px}#fyr .panel .rada{display:grid;grid-template-columns:110px 52px 1fr 52px;gap:10px;align-items:center;margin:10px 0;font-size:22px}#fyr .panel .rada b{font-weight:400;opacity:.75}#fyr .panel .rada span{background:#fbf5e6;border:1px solid #8b7350;padding:11px 14px;text-align:center}#fyr .panel .rada button{text-align:center;padding:10px}#fyr .panel .svar{min-height:1.5em;font-style:italic;font-size:20px;margin:14px 0 4px}#fyr .panel .under{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px}@media(max-width:560px){#fyr .panel>div{padding:18px 16px}#fyr .panel .rada{grid-template-columns:44px 1fr 44px}#fyr .panel .rada b{grid-column:1/-1}}`
export function* panel(m,bygg){   // bygg(el,klar): fyll el och ropa klar(svar)
 const u=rot();if(!u.pan){const s=document.createElement('style');s.textContent=PCSS;document.head.append(s);u.pan=document.createElement('div');u.pan.className='panel';u.append(u.pan)}const p=u.pan,d=document.createElement('div');p.innerHTML='';p.append(d);p.hidden=false;let svar;const fri0=I.fri;I.fri=false;slapplas();m.canvas.dataset.av=1;m.egenesc=()=>{if(svar===undefined&&bygg.esc!==false)svar=null;return true}
 const tg=e=>{const l=[...d.querySelectorAll('button:not(:disabled)')];if(!l.length)return;e.stopImmediatePropagation();const i=l.indexOf(document.activeElement);if(/^(ArrowRight|ArrowDown|KeyD|KeyS)$/.test(e.code)){e.preventDefault();l[(i+1)%l.length].focus()}else if(/^(ArrowLeft|ArrowUp|KeyA|KeyW)$/.test(e.code)){e.preventDefault();l[(i-1+l.length)%l.length].focus()}else if(e.code==='KeyE'&&!e.repeat&&i>=0){e.preventDefault();l[i].click()}};p.addEventListener('keydown',tg);p.onpointerdown=e=>e.stopPropagation()
 bygg(d,v=>svar=v);d.querySelector('button')?.focus({preventScroll:true});LJUD.papper();yield()=>{if(svar===undefined&&I.auto&&bygg.auto){const a=bygg.auto(d);if(a!==undefined)svar=a}return svar!==undefined};p.removeEventListener('keydown',tg);p.hidden=true;p.innerHTML='';m.egenesc=null;delete m.canvas.dataset.av;m.canvas.focus();I.fri=fri0;I.dx=I.dy=0;taglas();return svar}
const knapp=(t,f,k)=>{const b=document.createElement('button');b.innerHTML=t;if(k)b.className=k;b.onclick=e=>{e.stopPropagation();LJUD.klick(.12);f(b)};return b}
export function* kopplaihop(m,{rubrik,fraga,kort,ratt,fel=[]}){   // kort: [[id,text,liten]], ratt: [a,b]
 const b=(d,klar)=>{d.innerHTML=`<h2>${rubrik}</h2><p>${fraga}</p><div class="kort"></div><div class="svar" aria-live="polite"></div>`;const k=d.querySelector('.kort'),s=d.querySelector('.svar');let v=[],n=0;for(const [id,t,l] of kort){const q=knapp(t+(l?`<small>${l}</small>`:''),()=>{if(v.includes(id)){v=v.filter(x=>x!==id);q.classList.remove('vald');return}v.push(id);q.classList.add('vald');if(v.length===2){if(ratt.every(x=>v.includes(x))){s.textContent='';LJUD.latt();tema('piano',.10);setTimeout(()=>klar(true),I.auto?0:1300)}else{s.textContent=typeof fel==='function'?fel(v,n):fel[n%fel.length];n++;const g=[...k.children].filter(x=>x.classList.contains('vald'));setTimeout(()=>{g.forEach(x=>x.classList.remove('vald'));v=[]},900)}}});q.dataset.id=id;k.append(q)}};b.auto=d=>{const l=[...d.querySelectorAll('[data-id]')];if(!d.k){d.k=1;for(const r of ratt)l.find(q=>q.dataset.id===r).click()}return undefined};return yield*panel(m,b)}
export function* rattar(m,{rubrik,fraga,rader,ratt,knapptext='Dra ut lådan',fel}){   // rader: [[namn,[val…]]], ratt: index per rad. fel(fel_antal,n) ger text
 const b=(d,klar)=>{d.innerHTML=`<h2>${rubrik}</h2><p>${fraga}</p>`;const v=(b.v||(b.v=rader.map(()=>0)));rader.forEach(([n,l],i)=>{const r=document.createElement('div');r.className='rada';const t=document.createElement('span'),satt=()=>t.textContent=l[v[i]];r.innerHTML=`<b>${n}</b>`;r.append(knapp('◀',()=>{v[i]=(v[i]+l.length-1)%l.length;satt()}),t,knapp('▶',()=>{v[i]=(v[i]+1)%l.length;satt()}));satt();d.append(r)});const s=document.createElement('div');s.className='svar';let n=0;const q=document.createElement('div');q.className='under';const o=knapp(knapptext,()=>{const f=ratt.map((x,i)=>x===v[i]?-1:i).filter(i=>i>=0);if(!f.length){klar(true);LJUD.tra(.4)}else{s.textContent=fel(f,n++);LJUD.tra(.25)}});q.append(o,knapp('Titta efter mer först',()=>klar(null)));d.append(s,q);b.oppna=o};b.auto=()=>{if(!b.g){b.g=1;b.v.splice(0,9,...ratt);b.oppna.click()}};return yield*panel(m,b)}
export {knapp}

// journalen ritas i fyrjournal.js. Den kopplas in här så att J fungerar i alla rum
let jrn=null;export const kopplajournal=f=>jrn=f
export function* journal(m){if(!jrn||!m.q)return;const b=(d,klar)=>jrn(d,m.q,()=>klar(null));yield*panel(m,b)}
