// Fyren (Filip): det som alla sju minnena delar på. Varje minne är en egen liten värld med egen scen och egen kamera,
// så att inget av det syns eller hörs hos andra och inget ligger kvar när minnet är slut.
// Ett minne skrivs som en berättelse uppifrån och ner (function*): yield 2 väntar två sekunder, yield ()=>villkor väntar tills det stämmer.
import * as T from './three.js'
export {T}
export const {PI,sin,cos,min,max,abs,hypot,atan2,floor,round,exp,random,sqrt,ceil,sign}=Math
export const klam=(v,a=0,b=1)=>min(b,max(a,v)),mjuk=k=>{k=klam(k);return k*k*(3-2*k)},lin=(a,b,k)=>a+(b-a)*k,mot=(a,b,f,dt)=>a+(b-a)*(1-exp(-f*dt))
export const slump=f=>()=>(f=f*16807%2147483647)/2147483647
export const VAL={hand:0,marke:0,lugn:false,vaxla:false,stor:1,utantid:true}      // det spelaren har valt, sparas av den som startar minnena

// ---------------------------------------------------------------- en rörelse och en knapp: tangenter, mus, finger och handkontroll
export const I={x:0,y:0,ner:false,tryck:false,slapp:false,mx:0,my:0,pner:false,ptryck:false,pslapp:false,vila:0,auto:null,dx:0,dy:0,vrid:0,sid:0,bx:0,by:0,fri:false,extra:null,snabb:null}   // fri: man går fritt i ett rum. extra: andra tangenter i rummen (T, J)
const K={},kn={k:false,p:false,g:false,puls:0};let spak=null,spakId=null,kid=null,vaxlad=false,forr=false,pforr=false,kSenast=false
let akt=null;const ner=c=>/^(KeyE|Space|Enter)$/.test(c),pa=()=>akt&&akt.isConnected&&!akt.dataset.av
// tangenterna läses före spelets egna, så att gubben ute i världen står still så länge minnet är öppet
if(typeof addEventListener==='function'){addEventListener('keydown',e=>{if(I.snabb?.(e)){e.preventDefault();e.stopImmediatePropagation();return}if(!pa())return;if(e.code==='Escape'||e.code==='KeyP')return;if(ner(e.code)){if(!e.repeat)kn.k=true;e.preventDefault()}else if(I.fri&&/^Key[TJ]$/.test(e.code)&&!e.repeat)I.extra=e.code;else if(/^(Arrow|Key[WASD])/.test(e.code)){K[e.code]=1;if(e.code.startsWith('Arrow'))e.preventDefault()}if(!/^F\d/.test(e.code))e.stopImmediatePropagation()},true)
 addEventListener('keyup',e=>{if(ner(e.code))kn.k=false;delete K[e.code]},true);addEventListener('blur',()=>{for(const k in K)delete K[k];kn.k=kn.p=false;spak=null})}
export function slappinput(){akt=null;for(const k in K)delete K[k];kn.k=kn.p=kn.g=false;spak=null;spakId=kid=null;kn.puls=0;I.dx=I.dy=0;I.extra=null;I.ner=I.pner=false;vaxlad=forr=pforr=false}
export const las_=el=>{try{const p=el.requestPointerLock?.();p?.catch?.(()=>{})}catch{}}
export function koppla(el,pekar=()=>false){
 akt=el;if(el.kopplad)return;el.kopplad=1;let t0=0,x0=0,y0=0
 const pos=e=>{if(document.pointerLockElement===el){I.dx+=e.movementX||0;I.dy+=e.movementY||0;return}const r=el.getBoundingClientRect();if(kid!=null&&el.last){I.dx+=(el.last[0]-e.clientX)*-1.6;I.dy+=(el.last[1]-e.clientY)*-1.6}el.last=[e.clientX,e.clientY];I.mx=(e.clientX-r.left)/r.width*2-1;I.my=1-(e.clientY-r.top)/r.height*2}
 el.addEventListener('pointerdown',e=>{if(el.dataset.av)return;el.last=null;pos(e);el.setPointerCapture?.(e.pointerId);if(e.pointerType==='touch'&&!pekar()&&e.clientX<innerWidth*.45&&spakId==null){spakId=e.pointerId;spak={x:e.clientX,y:e.clientY,dx:0,dy:0}}else if(kid==null){kid=e.pointerId;t0=performance.now();x0=e.clientX;y0=e.clientY;if(I.fri&&document.pointerLockElement!==el){if(e.pointerType==='mouse')las_(el)}else kn.p=true;I.pner=true}e.preventDefault()})
 el.addEventListener('pointermove',e=>{if(e.pointerId===spakId){spak.dx=klam((e.clientX-spak.x)/55,-1,1);spak.dy=klam((e.clientY-spak.y)/55,-1,1)}else pos(e)})
 const upp=e=>{if(e.pointerId===spakId){spakId=null;spak=null}if(e.pointerId===kid){kid=null;if(I.fri&&!kn.p&&performance.now()-t0<320&&hypot(e.clientX-x0,e.clientY-y0)<14)kn.puls=2;kn.p=false;I.pner=false}};el.addEventListener('pointerup',upp);el.addEventListener('pointercancel',upp);el.addEventListener('contextmenu',e=>e.preventDefault())}
export function las(dt){   // läses en gång per bildruta
 let x=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),y=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0);I.vrid=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);I.sid=(K.KeyD?1:0)-(K.KeyA?1:0);I.bx=I.by=0;if(spak){x=I.sid=spak.dx;y=-spak.dy}
 kn.g=false;for(const g of navigator.getGamepads?.()||[])if(g){if(hypot(g.axes[0]||0,g.axes[1]||0)>.2){x=I.sid=g.axes[0];y=-g.axes[1]}if(hypot(g.axes[2]||0,g.axes[3]||0)>.16){I.bx=g.axes[2];I.by=-g.axes[3]}if(g.buttons[0]?.pressed||g.buttons[7]?.pressed)kn.g=true}
 let n=kn.k||kn.p||kn.g||kn.puls>0;if(kn.puls)kn.puls--;if(I.auto){const a=I.auto(dt)||{};x=a.x||0;y=a.y||0;n=!!a.ner;I.pner=false;if(a.mx!=null){I.mx=a.mx;I.my=a.my;I.pner=n}}
 if(VAL.vaxla&&I.hallbar){if(n&&!kSenast)vaxlad=!vaxlad;kSenast=n;n=vaxlad}else{vaxlad=false;kSenast=n}
 I.x=klam(x,-1,1);I.y=klam(y,-1,1);I.tryck=n&&!forr;I.slapp=!n&&forr;I.ner=n;forr=n;I.ptryck=I.pner&&!pforr;I.pslapp=!I.pner&&pforr;pforr=I.pner
 I.vila=I.ner||I.x||I.y||I.dx||I.dy?0:I.vila+dt}
export const skaka=(styrka=.4,ms=90)=>{for(const g of navigator.getGamepads?.()||[])g?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:styrka,weakMagnitude:styrka*.6}).catch?.(()=>{});if(spak||kid!=null)try{navigator.vibrate?.(ms*styrka)}catch{}}

// ---------------------------------------------------------------- material och saker som byggs i kod
export const duk=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
const kornig=(c,W,H,n,a,s=slump(7))=>{for(let i=0;i<n;i++){c.fillStyle=(s()<.5?'rgba(0,0,0,':'rgba(255,255,255,')+a*s()+')';const w=1+s()*2;c.fillRect(s()*W,s()*H,w,w)}}
export const YTA={
 plank:(rep=[1,1],f=['#6d5137','#5c432d','#77593c','#644a31'],n=6)=>duk(512,512,(c,W,H)=>{const s=slump(31),b=W/n;for(let i=0;i<n;i++){c.fillStyle=f[i%f.length];c.fillRect(i*b,0,b,H);for(let k=0;k<26;k++){c.strokeStyle='rgba(20,10,4,'+(.05+.16*s())+')';c.lineWidth=.6+s()*1.6;const x=i*b+s()*b;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+(s()-.5)*14,H*.3,x+(s()-.5)*14,H*.7,x+(s()-.5)*5,H);c.stroke()}if(s()<.7){const x=i*b+b*(.25+.5*s()),y=s()*H;for(let q=9;q>1;q-=2){c.strokeStyle='rgba(24,12,4,.35)';c.beginPath();c.ellipse(x,y,q*.6,q,0,0,7);c.stroke()}}c.fillStyle='rgba(0,0,0,.62)';c.fillRect(i*b,0,3,H);c.fillStyle='rgba(255,235,200,.08)';c.fillRect(i*b+3,0,2,H);for(const y of [H*.06,H*.94]){c.fillStyle='rgba(15,10,8,.8)';c.beginPath();c.arc(i*b+b*.25,y,2.4,0,7);c.arc(i*b+b*.75,y,2.4,0,7);c.fill()}}kornig(c,W,H,5000,.07)},rep),
 sten:(rep=[1,1],bas='#6b6a66')=>duk(512,512,(c,W,H)=>{const s=slump(77);c.fillStyle='#2e2d2b';c.fillRect(0,0,W,H);for(let y=0,r=0;y<H;y+=64,r++)for(let x=-(r%2)*50;x<W;){const w=70+s()*60;c.fillStyle=bas;c.globalAlpha=.75+.25*s();c.beginPath();c.roundRect(x+3,y+3,w-5,59,9);c.fill();c.globalAlpha=1;c.fillStyle='rgba('+(s()<.5?'0,0,0':'255,250,235')+','+.13*s()+')';c.fillRect(x+3,y+3,w-5,59);x+=w}kornig(c,W,H,16000,.13)},rep),
 puts:(rep=[1,1],bas='#b9ae97')=>duk(512,512,(c,W,H)=>{const s=slump(5);c.fillStyle=bas;c.fillRect(0,0,W,H);for(let i=0;i<60;i++){const x=s()*W,y=s()*H,r=30+s()*90,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(60,45,25,'+.10*s()+')');g.addColorStop(1,'rgba(60,45,25,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}kornig(c,W,H,9000,.08)},rep),
 papper:(rep=[1,1],bas='#e9dfc6',tryck=0)=>duk(512,512,(c,W,H)=>{const s=slump(13);c.fillStyle=bas;c.fillRect(0,0,W,H);if(tryck){c.fillStyle='rgba(40,34,28,'+tryck+')';for(let k=0;k<4;k++){const x=k*W/4+7;c.font='bold 17px Georgia';let y=22+((k*37)%60);while(y<H){if(s()<.08){c.font='bold 21px Georgia';c.fillText(['STORM','FYREN','MÄLAREN','ÅNGARE','SALUTORG','LÄNET'][floor(s()*6)],x,y+8);y+=26;c.font='bold 17px Georgia'}c.fillRect(x,y,(W/4-16)*(s()<.12?.4+.4*s():1),1.6);y+=6}}}for(let i=0;i<9;i++){c.strokeStyle='rgba(120,95,60,'+.12*s()+')';c.beginPath();c.moveTo(s()*W,0);c.lineTo(s()*W,H);c.stroke()}kornig(c,W,H,7000,.06)},rep)}
export const stal=(o={})=>new T.MeshStandardMaterial({roughness:.75,metalness:0,...o})
export const massing=(o={})=>stal({color:0xc79a4a,roughness:.32,metalness:.55,emissive:0x2a1a06,emissiveIntensity:.5,...o})
export const jarn=(o={})=>stal({color:0x3a3d3f,roughness:.5,metalness:.45,...o})
export const nat=(geo,mat,x=0,y=0,z=0,p,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;p?.add(m);return m}
const lada_={}
export const lada=(w,h,d,r=.012)=>{const n=[w,h,d,r].join();if(lada_[n])return lada_[n];r=min(r,w*.45,h*.45,d*.45);const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);const g=new T.ExtrudeGeometry(s,{depth:max(.0001,d-2*r),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2});g.translate(0,0,-(d-2*r)/2);
 // mappa ytan efter meter så att träet inte dras ut
 const p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=abs(q.getX(i)),Y=abs(q.getY(i));u.setXY(i,X>.6?p.getZ(i):p.getX(i),Y>.6?p.getZ(i):p.getY(i))}return lada_[n]=g}
export const ror=(R,h,n=20,R2=R)=>new T.CylinderGeometry(R2,R,h,n)
export const svarv=(l,n=40)=>new T.LatheGeometry(l.map(([r,y])=>new T.Vector2(r,y)),n)
let glodT=null
export const glod=(farg='#ffcf80',s=1,op=1)=>{glodT||(glodT=duk(128,128,(c,W)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.62)');g.addColorStop(.35,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,W)}));const m=new T.Sprite(new T.SpriteMaterial({map:glodT,color:farg,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.scale.setScalar(s);return m}

// ---------------------------------------------------------------- orden i världen. De börjar i tryckstil och glider över mot spelarens egen handstil
export const HANDER=['Caveat','Homemade Apple','La Belle Aurore','Cedarville Cursive'],STOR=[1.28,.80,1.12,.98]
export const NEUTRAL='IM Fell DW Pica'
export function stil(c,px,egen){const h=VAL.hand;c.font=egen?`${px*STOR[h]}px "${HANDER[h]}"`:`italic ${px*1.02}px "${NEUTRAL}"`}
export function skrivrad(c,text,x,y,px,egen,s=slump(text.length*97+11)){   // egen: 0 = tryckt, 1 = helt i spelarens handstil. Däremellan byter ord för ord
 for(const o of text.split(/(?<= )/)){stil(c,px,s()<egen);c.fillText(o,x,y+(egen?(s()-.5)*px*.06*egen:0));x+=c.measureText(o).width}return x}
export function bredd(c,text,px,egen){let x=0;const s=slump(text.length*97+11);for(const o of text.split(/(?<= )/)){stil(c,px,s()<egen);if(egen)s();x+=c.measureText(o).width}return x}
const mc=document.createElement('canvas').getContext('2d')
export function ord(text,{h=.2,farg='#f3e9d2',egen=0,glans=0,op=1,dubbel=true,skugga=0}={}){
 const px=96,w=ceil(bredd(mc,text,px,egen))+40,H=ceil(px*1.75),t=duk(w,H,c=>{c.textBaseline='alphabetic';if(skugga){c.shadowColor='rgba(0,0,0,'+skugga+')';c.shadowBlur=14}c.fillStyle=farg;skrivrad(c,text,20,px*1.16,px,egen)}),m=new T.Mesh(new T.PlaneGeometry(h*w/px,h*H/px),new T.MeshBasicMaterial({map:t,transparent:true,opacity:op,depthWrite:false,side:dubbel?T.DoubleSide:T.FrontSide,fog:!glans}));if(glans)m.material.color.setScalar(1+glans);m.w=h*w/px;m.h=h;m.text=text;m.renderOrder=5;return m}

// ---------------------------------------------------------------- människor: 1923. Mjuka former, rätt klädda, med leder
const skinn=c=>stal({color:c,roughness:.62})
export function figur({hud=0xd9a987,rock=0x2f3a45,byxa=0x23252a,mossa=null,har=0x4a3a2a,skagg=null,kjol=null,forklade=null,krage=0xe8e0cf,s=1,sjal=null,mork=false,knappar=true}={}){
 const g=new T.Group(),m=mork?()=>new T.MeshStandardMaterial({color:0x05070a,roughness:1}):c=>stal({color:c,roughness:.88}),R=m(rock),B=m(byxa),H=mork?R:skinn(hud),h=mork?R:m(har)
 const f={g,s};f.kropp=new T.Group();g.add(f.kropp)
 nat(svarv(kjol!=null?[[.001,.0],[.31,.02],[.27,.3],[.19,.78],[.165,.98],[.20,1.16],[.225,1.32],[.17,1.42],[.06,1.46],[.001,1.46]]:[[.001,.62],[.215,.62],[.20,.80],[.185,.98],[.215,1.18],[.235,1.33],[.18,1.43],[.07,1.47],[.001,1.47]],26),kjol!=null?m(kjol):R,0,0,0,f.kropp).scale.z=.72
 if(kjol!=null)nat(svarv([[.001,.96],[.17,.96],[.205,1.16],[.23,1.32],[.175,1.43],[.06,1.47],[.001,1.47]],26),R,0,0,0,f.kropp).scale.z=.74
 if(forklade!=null)nat(lada(.27,.62,.012),m(forklade),0,.66,.205,f.kropp,-.10)
 if(sjal!=null)nat(svarv([[.30,1.12],[.26,1.28],[.12,1.47],[.10,1.44],[.24,1.25],[.28,1.12]],26),m(sjal),0,0,0,f.kropp).scale.z=.8
 if(kjol==null){if(knappar)for(const y of [1.30,1.17,1.04,.91])for(const k of [-1,1])nat(new T.SphereGeometry(.013,8,6),mork?R:massing(),k*.045,y,.150+(1.3-y)*-.03,f.kropp);if(!mork&&krage!=null)nat(new T.TorusGeometry(.072,.022,8,20),m(krage),0,1.455,0,f.kropp,PI/2)
  f.ben=[-1,1].map(k=>{const b=new T.Group();b.position.set(k*.095,.78,0);nat(ror(.085,.40,14,.10),B,0,-.18,0,b);const u=new T.Group();u.position.y=-.37;nat(ror(.062,.38,14,.082),B,0,-.17,0,u);nat(lada(.105,.09,.25,.03),m(0x17130f),0,-.365,.055,u);b.add(u);b.u=u;g.add(b);return b})}
 f.huvud=new T.Group();f.huvud.position.y=1.50;f.kropp.add(f.huvud);nat(ror(.052,.12,14),H,0,-.01,0,f.huvud);const sk=nat(new T.SphereGeometry(.112,26,20),H,0,.115,.005,f.huvud);sk.scale.set(.90,1.14,1);nat(new T.SphereGeometry(.024,10,8),H,0,.098,.115,f.huvud).scale.set(.8,1.2,1)
 for(const k of [-1,1]){nat(new T.SphereGeometry(.026,10,8),H,k*.101,.105,-.005,f.huvud).scale.set(.45,1,.8);if(!mork){nat(new T.SphereGeometry(.0125,10,8),stal({color:0x15110e,roughness:.2}),k*.039,.125,.099,f.huvud);const b=nat(lada(.036,.008,.012,.003),h,k*.040,.150,.104,f.huvud);b.rotation.z=-k*.12;(f.bryn||(f.bryn=[])).push(b)}}
 if(har!=null){const q=nat(new T.SphereGeometry(.120,24,14,0,PI*2,0,PI*.52),h,0,.130,-.012,f.huvud,-.28);q.scale.set(.95,mossa!=null?.74:1.08,1.02);if(mossa!=null)q.position.y=.128;if(kjol!=null)nat(new T.SphereGeometry(.055,14,10),h,0,.15,-.125,f.huvud)}
 if(skagg!=null){const S=mork?R:m(skagg);nat(new T.SphereGeometry(.092,20,14),S,0,.052,.030,f.huvud).scale.set(.93,.86,.92);nat(new T.CapsuleGeometry(.017,.055,4,10),S,0,.078,.118,f.huvud,0,0,PI/2)}else if(!mork)f.mun=nat(lada(.040,.006,.006,.002),stal({color:0x7a3b34}),0,.054,.104,f.huvud)
 if(mossa!=null){const M=m(mossa);nat(svarv([[.001,.158],[.126,.158],[.126,.190],[.148,.214],[.146,.236],[.10,.266],[.001,.272]],26),M,0,0,-.005,f.huvud);nat(svarv([[.001,0],[.105,0],[.105,.012],[.001,.012]],22),mork?R:m(0x15161a),0,.160,.062,f.huvud,.22)}
 f.arm=[-1,1].map(k=>{const a=new T.Group();a.position.set(k*.215,1.36,0);nat(new T.SphereGeometry(.076,14,12),R,0,0,0,a);nat(ror(.052,.28,14,.066),R,0,-.14,0,a);const u=new T.Group();u.position.y=-.28;nat(ror(.042,.25,14,.054),R,0,-.12,0,u);nat(new T.SphereGeometry(.046,14,10),H,0,-.275,.004,u).scale.set(.72,1.15,.9);a.add(u);a.u=u;a.rotation.z=k*.10;f.kropp.add(a);return a})
 f.stall=(p,dt=9)=>{const P=STALL[p]||STALL.std,k=1-exp(-6*dt),v=(o,x,y,z)=>{o.rotation.x+=(x-o.rotation.x)*k;if(y!=null)o.rotation.y+=(y-o.rotation.y)*k;if(z!=null)o.rotation.z+=(z-o.rotation.z)*k};f.arm.forEach((a,i)=>{const q=P[i]||[0,.1,-.12];v(a,q[0],0,(i?1:-1)*q[1]);v(a.u,q[2])});if(f.ben)f.ben.forEach((b,i)=>{const q=P.ben||[0,0];v(b,q[0]);v(b.u,q[1])});f.huvud.rotation.x+=((P.n||0)-f.huvud.rotation.x)*k;f.kropp.position.y+=((P.ner||0)-f.kropp.position.y)*k;if(f.ben)for(const b of f.ben)b.position.y=.78+f.kropp.position.y}
 f.pos='std';f.ph=random()*9;f.tick=(dt,t)=>{f.stall(f.pos,dt);f.kropp.scale.y=1+.006*sin(t*1.7+f.ph);f.huvud.rotation.z=.02*sin(t*.6+f.ph);if(f.mun)f.mun.scale.y=f.talar>0?1+3*abs(sin(t*13+f.ph)):1;f.talar=max(0,(f.talar||0)-dt)}
 g.scale.setScalar(s);return f}
export const STALL={std:{},lyft:[[-1.3,.05,-.4],[0,.1,-.12]],lykta:{0:[0,.1,-.12],1:[-1.35,.12,-.35]},bada:{0:[-1.15,-.05,-.7],1:[-1.15,-.05,-.7]},sitt:{0:[-.7,.08,-.8],1:[-.7,.08,-.8],ben:[-1.5,1.5],ner:-.36},hopp:{0:[-.5,.0,-1.6],1:[-.5,.0,-1.6],n:.5},kna:{0:[-.7,-.05,-.7],1:[-1.0,-.05,-.55],ben:[-1.35,1.6],ner:-.40,n:.35},bojd:{0:[-.2,.1,-.3],1:[-.2,.1,-.3],n:.4},armar:{0:[-.55,-.1,-1.5],1:[-.55,-.1,-1.5]},ro:{0:[-1.2,0,-.35],1:[-1.2,0,-.35],ben:[-1.4,1.2],ner:-.36},peka:{0:[0,.1,-.1],1:[-1.5,.05,-.05]}}
export const framling=()=>figur({mork:true,har:0,...(VAL.gestalt||{})})      // i spelet byggs den av spelarens egen gubbe

// ---------------------------------------------------------------- personens egna händer, som man ser framför sig
export function hand(sida=1,{arm=0x2f3a45,hud=0xd9a987,kant=0x20262c}={}){
 const g=new T.Group(),H=skinn(hud),A=stal({color:arm,roughness:.95});nat(ror(.062,.95,18,.046),A,0,0,.565,g,PI/2);nat(new T.TorusGeometry(.047,.012,8,20),stal({color:kant,roughness:.95}),0,0,.10,g);nat(ror(.032,.08,14),H,0,0,.075,g,PI/2)
 const p=nat(new T.SphereGeometry(.052,20,14),H,0,0,.015,g);p.scale.set(.86,.46,1.1);g.fing=[]
 for(let i=0;i<4;i++){const l=[.040,.046,.043,.034][i],a=new T.Group();a.position.set((i-1.5)*.0205*sida*-1,.004,-.034);let o=a;const led=[];for(let k=0;k<3;k++){const r=.0098-.0009*k,q=l*(k?.62:.9);nat(new T.CapsuleGeometry(r,q,4,10),H,0,0,-q/2,o,PI/2);const n=new T.Group();n.position.z=-q;o.add(n);led.push(o);o=n}g.add(a);g.fing.push(led)}
 const t=new T.Group();t.position.set(.040*sida,-.004,.012);t.rotation.y=-.75*sida;nat(new T.CapsuleGeometry(.0125,.032,4,10),H,0,0,-.018,t,PI/2);const t2=new T.Group();t2.position.z=-.040;nat(new T.CapsuleGeometry(.0108,.024,4,10),H,0,0,-.012,t2,PI/2);t.add(t2);g.add(t);g.tum=[t,t2]
 g.k=0;g.grepp=k=>{g.k=k;for(const l of g.fing)l.forEach((o,i)=>o.rotation.x=-k*[.95,1.25,.85][i]-.07);t.rotation.x=-k*.5;t2.rotation.y=k*.7*sida};g.grepp(.25);
 g.rikta=(ax,ay,az,vrid=0)=>{g.up.set(0,1,0);g.lookAt(ax,ay,az);g.rotateZ(vrid)};return g}

// ---------------------------------------------------------------- vattnet: vågor, månglans och speglade ljus. Billigt nog för en telefon
export function hav({r=260,n=150,djup=0x04090d,ljus=0x2b3d4a,amp=.35,himmel=0x0a1016}={}){
 const u={t:{value:0},amp:{value:amp},djup:{value:new T.Color(djup)},ljus:{value:new T.Color(ljus)},himmel:{value:new T.Color(himmel)},dis:{value:.012},L:{value:Array.from({length:4},()=>new T.Vector4(0,2,0,0))},F:{value:Array.from({length:4},()=>new T.Color(1,.8,.5))},op:{value:1},bt:{value:new T.Vector4(0,0,0,0)}}
 const g=new T.PlaneGeometry(2*r,2*r,n,n);g.rotateX(-PI/2);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,z=p.getZ(i)/r,k=max(abs(x),abs(z)),q=k?(k*k*.86+k*.14)/k:0;p.setXYZ(i,x*q*r,0,z*q*r)}}
 const V=`uniform float t,amp;vec3 vag(vec2 p){float h=0.;vec2 d=vec2(0.);
 for(int i=0;i<5;i++){float f=float(i);vec2 r=vec2(cos(.4+f*1.3),sin(.4+f*1.3));float w=.26*pow(1.62,f),a=pow(.56,f),s=1.05*pow(1.24,f);float q=dot(p,r)*w+t*s;h+=a*sin(q);d+=r*a*w*cos(q);}return vec3(h,d)*amp;}`
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,vertexShader:V+`varying vec3 P;varying vec2 G;void main(){vec4 w=modelMatrix*vec4(position,1.);vec3 v=vag(w.xz);w.y+=v.x;P=w.xyz;G=v.yz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float t,dis,op,amp;uniform vec3 djup,ljus,himmel;uniform vec4 L[4],bt;uniform vec3 F[4];varying vec3 P;varying vec2 G;
  float s1(vec2 p){return sin(p.x*3.1+t*1.7+sin(p.y*2.3+t))*sin(p.y*3.7-t*1.3+sin(p.x*1.9));}
  void main(){if(bt.w>0.){vec2 q=P.xz-bt.xy;float c=cos(bt.z),s=sin(bt.z);vec2 l=vec2(c*q.x-s*q.y,s*q.x+c*q.y)/bt.w;float k=l.y/5.2+.5;if(k>0.&&k<1.&&abs(l.x)<.86*.97*pow(sin(3.14159*clamp(.10+k*.90,0.,1.)),.62))discard;}float d=length(P-cameraPosition);vec2 fin=vec2(s1(P.xz*1.3),s1(P.zx*1.7+4.))*.10/(1.+d*.03);vec3 N=normalize(vec3(-G.x-fin.x,1.,-G.y-fin.y)),E=normalize(cameraPosition-P);
  float fr=pow(1.-max(dot(N,E),0.),4.);vec3 c=mix(djup,ljus,clamp(P.y*.55+.28,0.,1.)*.5+fr*.55);
  for(int i=0;i<4;i++){vec3 q=L[i].xyz-P;float a=length(q);q/=a;vec3 h=normalize(q+E);float s=pow(max(dot(N,h),0.),150.)*3.2+pow(max(dot(N,h),0.),24.)*.22;c+=F[i]*L[i].w*s/(1.+a*.012);c+=F[i]*L[i].w*.10*max(dot(N,q),0.)/(1.+a*a*.02);}
  float sk=smoothstep(.66,1.15,P.y/max(.05,amp*1.55)+.22*s1(P.xz*2.2)+.12*s1(P.zx*5.1));c+=vec3(.40,.48,.54)*sk*.24;
  c=mix(himmel,c,exp(-d*dis));gl_FragColor=vec4(c,op);}`})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.u=u;const v=new T.Vector2()
 o.hojd=(x,z)=>{let h=0;for(let f=0;f<5;f++)h+=.56**f*sin((x*cos(.4+f*1.3)+z*sin(.4+f*1.3))*.26*1.62**f+u.t.value*1.05*1.24**f);return h*u.amp.value+o.position.y}
 o.ljus=(i,x,y,z,s,f)=>{u.L.value[i].set(x,y,z,s);if(f!=null)u.F.value[i].set(f)};return o}
export function regn({n=1400,W=26,H=14,farg=0x9fb6c8,op=.34,fart=17,vind=3}={}){
 const p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const x=random()*W,y=random()*H,z=random()*W;p.set([x,y,z,x,y,z],i*6);e[i*2+1]=1}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('e',new T.BufferAttribute(e,1));const u={t:{value:0},op:{value:op},farg:{value:new T.Color(farg)},W:{value:W},H:{value:H},v:{value:new T.Vector2(fart,vind)},m:{value:new T.Vector3()},l:{value:.34}}
 const o=new T.LineSegments(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`uniform float t,W,H,l;uniform vec2 v;uniform vec3 m;attribute float e;varying float a;void main(){vec3 q=position;q.y-=t*v.x*(.85+.3*fract(position.x*7.3));q.x+=t*v.y;vec3 c=m;q.x=c.x+mod(q.x-c.x,W)-W*.5;q.y=c.y+mod(q.y-c.y,H)-H*.45;q.z=c.z+mod(q.z-c.z,W)-W*.5;q+=e*vec3(-v.y/v.x*l,l,0.);a=1.-smoothstep(W*.3,W*.5,length(q.xz-c.xz));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fragmentShader:`uniform vec3 farg;uniform float op;varying float a;void main(){gl_FragColor=vec4(farg,op*a);}`}));o.frustumCulled=false;o.u=u;o.renderOrder=4;return o}

// ---------------------------------------------------------------- bilden: glöd runt ljusen, film-toner, korn och mörka kanter
export function bild(R){
 const mal=(w,h)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});let A=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}),B=[mal(4,4),mal(4,4),mal(4,4),mal(4,4)],W=0,H=0
 const sc=new T.Scene(),ca=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));sc.add(q);const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const ljusa=new T.ShaderMaterial({uniforms:{b:{value:null},g:{value:.75}},vertexShader:VS,fragmentShader:'uniform sampler2D b;uniform float g;varying vec2 v;void main(){vec3 c=texture2D(b,v).rgb;if(isnan(c.r+c.g+c.b)||isinf(c.r+c.g+c.b))c=vec3(0.);c=clamp(c,0.,14.);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(g,g+.9,l),1.);}'})
 const sudd=new T.ShaderMaterial({uniforms:{b:{value:null},d:{value:new T.Vector2()}},vertexShader:VS,fragmentShader:'uniform sampler2D b;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(b,v).rgb*.204;c+=(texture2D(b,v+d*1.4).rgb+texture2D(b,v-d*1.4).rgb)*.18;c+=(texture2D(b,v+d*3.3).rgb+texture2D(b,v-d*3.3).rgb)*.12;c+=(texture2D(b,v+d*5.2).rgb+texture2D(b,v-d*5.2).rgb)*.065;c+=(texture2D(b,v+d*7.2).rgb+texture2D(b,v-d*7.2).rgb)*.033;gl_FragColor=vec4(c,1.);}'})
 const slut=new T.ShaderMaterial({uniforms:{b:{value:null},g1:{value:null},g2:{value:null},t:{value:0},glod:{value:.55},exp:{value:1},farg:{value:new T.Vector3(1,1,1)},kant:{value:.55},korn:{value:.035},matt:{value:1},svart:{value:0},vit:{value:0},vag:{value:0},frys:{value:0},sp:{value:1}},vertexShader:VS,fragmentShader:`uniform sampler2D b,g1,g2;uniform float t,glod,exp,kant,korn,matt,svart,vit,vag,frys,sp;uniform vec3 farg;varying vec2 v;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 u=v;if(vag>0.)u+=vag*vec2(sin(v.y*17.+t*1.3)*.004+sin(v.y*7.-t*.8)*.005,cos(v.x*13.+t*1.1)*.004);vec2 q=v-.5;q.x*=sp;float r=length(q);
 vec3 c=texture2D(b,u).rgb;if(isnan(c.r+c.g+c.b)){c=texture2D(b,u+vec2(.0025,.002)).rgb;if(isnan(c.r+c.g+c.b))c=vec3(0.);}if(frys>0.){vec2 a=(v-.5)*.006*frys;vec2 z=vec2(texture2D(b,u+a).r,texture2D(b,u-a).b);if(!isnan(z.x+z.y))c=vec3(z.x,c.g,z.y);}
 c+=(texture2D(g1,u).rgb+texture2D(g2,u).rgb*1.3)*glod;c*=exp*farg;c*=1.-kant*smoothstep(.32,1.02,r);c=aces(c);
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,matt*(1.-.62*frys));c=mix(c,c*vec3(.86,1.,1.12),frys*.8);
 c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));float k=fract(sin(dot(gl_FragCoord.xy+floor(t*18.)*7.,vec2(12.9898,78.233)))*43758.5453);c+=(k-.5)*korn;
 c=mix(c,vec3(0.),svart);c=mix(c,vec3(.96,.94,.88),vit);gl_FragColor=vec4(c,1.);}`})
 const kor=(m,u,till)=>{q.material=m;for(const k in u)m.uniforms[k].value=u[k];R.setRenderTarget(till);R.render(sc,ca)}
 return {u:slut.uniforms,rita(scen,cam,w,h){if(w!==W||h!==H){W=w;H=h;A.setSize(w,h);B[0].setSize(w>>2,h>>2);B[1].setSize(w>>2,h>>2);B[2].setSize(w>>4,h>>4);B[3].setSize(w>>4,h>>4);slut.uniforms.sp.value=w/h}
   R.setRenderTarget(A);R.clear();R.render(scen,cam);const e=new T.Vector2();kor(ljusa,{b:A.texture},B[0]);kor(sudd,{b:B[0].texture,d:e.set(4/w,0).clone()},B[1]);kor(sudd,{b:B[1].texture,d:e.set(0,4/h).clone()},B[0]);kor(sudd,{b:B[0].texture,d:e.set(16/w,0).clone()},B[3]);kor(sudd,{b:B[3].texture,d:e.set(0,16/h).clone()},B[2]);kor(slut,{b:A.texture,g1:B[0].texture,g2:B[2].texture},null)},
  bort(){A.dispose();B.forEach(b=>b.dispose());ljusa.dispose();sudd.dispose();slut.dispose();q.geometry.dispose()}}}
