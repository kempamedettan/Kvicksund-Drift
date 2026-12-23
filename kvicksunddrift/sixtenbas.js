// SPOILERVARNING (Filip 0.200): hör till mysteriet i sixten.js. Läs inte om du vill lösa det själv!
// Det gemensamma för mysteriet: matte, ljud, märkena och hur man bygger saker. De andra delarna:
// sixten.js = stegen och ubåten, sixtenmanus.js = scenerna, sixtenfilm.js = filmkameran och skådespelarna,
// sixtenpussel.js = pusslen och anteckningsboken, sixtenplatser.js = platserna.
import * as T from './three.js'
export {T}
export const {PI,sin,cos,min,max,abs,hypot,atan2,floor,round,exp,random,sqrt,ceil}=Math
export const klam=(v,a,b)=>min(b,max(a,v)),mjuk=k=>{k=klam(k,0,1);return k*k*(3-2*k)},vinkel=v=>atan2(sin(v),cos(v))
export const duk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// A = det som game.js lånar ut (se SIXTEN.init), P = spelaren, V = allt som har byggts, S = hur långt man har kommit
export let A=null,P=null,G=null,D=null,Y=0
export const V={natt:[],lys:0},S={s:0,kod:null,sek:0,tot:0,karta:null,mott:{},f:{}}
export const satt=o=>{if(o.A){A=o.A;P=A.P}if(o.G)G=o.G;if(o.D)D=o.D;if(o.Y!=null)Y=o.Y}
export const spara=()=>{try{localStorage.setItem('kvd.sixten4',JSON.stringify({...S,n:S.namn?.(S.s)}))}catch{}}   // stegets namn sparas, så att nya steg kan läggas in
export const rita=(c,w,h,f)=>{c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
// ---------------------------------------------------------------- de fyra märkena
export function marke(c,i,x,y,r,farg,tj=.13){
 c.save();c.translate(x,y);c.strokeStyle=c.fillStyle=farg;c.lineWidth=r*tj;c.lineCap=c.lineJoin='round';c.beginPath()
 if(i===0){for(let k=0;k<=90;k++){const a=k/90*2.6*2*PI-1,q=r*(.06+.90*k/90);c.lineTo(cos(a)*q,sin(a)*q)}c.stroke()}
 else if(i===1){c.moveTo(0,-r*.95);c.lineTo(r*.95,r*.75);c.lineTo(-r*.95,r*.75);c.closePath();c.stroke();c.beginPath();c.arc(0,r*.2,r*.25,0,7);c.stroke();c.beginPath();c.arc(0,r*.2,r*.08,0,7);c.fill()}
 else if(i===2){c.moveTo(r*.28,-r);c.lineTo(-r*.55,r*.12);c.lineTo(-r*.04,r*.12);c.lineTo(-r*.28,r);c.lineTo(r*.55,-r*.18);c.lineTo(r*.04,-r*.18);c.closePath();c.stroke()}
 else{const w=r*.62,h=r*.92;c.strokeRect(-w,-h,w*2,h*2);c.moveTo(0,-h);c.lineTo(0,h);for(const k of [-.5,0,.5]){c.moveTo(-w,k*h);c.lineTo(w,k*h)}c.stroke()}
 c.restore()}

// ---------------------------------------------------------------- ljuden
export const UT={o:null}   // fyrens rum och minnen har en egen väg ut (fyr.js)
export const lj=()=>{const s=A.pa()&&A.ljud();return s?.ac&&s.out?(UT.o?{ac:s.ac,out:UT.o}:s):null}
export function pling(f,t=.05,v=.12){const s=lj();if(!s)return;const n=s.ac.currentTime,o=s.ac.createOscillator(),g=s.ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(s.out);o.start();o.stop(n+t+.02)}
export function dunk(){const s=lj();if(!s)return;const n=s.ac.currentTime,o=s.ac.createOscillator(),g=s.ac.createGain();o.frequency.setValueAtTime(120,n);o.frequency.exponentialRampToValueAtTime(38,n+.4);g.gain.setValueAtTime(.5,n);g.gain.exponentialRampToValueAtTime(.0001,n+.7);o.connect(g).connect(s.out);o.start();o.stop(n+.75)}
export function bing(lang=1,x=37.4,z=-241.2){const s=lj();if(!s)return;const d=hypot(P.x-x,P.z-z),v=.32/(1+(d/22)**2);if(v<.004)return;const n=s.ac.currentTime,T_=.5+3.2*lang;for(const [f,a,k] of [[523,1,1],[1046,.55,.7],[1254,.5,.6],[1568,.32,.45],[2093,.25,.3],[2794,.14,.2]]){const o=s.ac.createOscillator(),g=s.ac.createGain();o.frequency.value=f*(1+(random()-.5)*.002);g.gain.setValueAtTime(v*a,n);g.gain.exponentialRampToValueAtTime(.0001,n+T_*k);o.connect(g).connect(s.out);o.start();o.stop(n+T_*k+.05)}}
export function ringsignal(d){const s=lj();if(!s)return;const n=s.ac.currentTime,v=.10/(1+(d/14)**2),g=s.ac.createGain();g.gain.value=0;for(let i=0;i<26;i++){g.gain.setValueAtTime(v,n+i*.042);g.gain.exponentialRampToValueAtTime(v*.2,n+i*.042+.036)}g.gain.setValueAtTime(0,n+26*.042);for(const f of [1180,1490,2960]){const o=s.ac.createOscillator(),q=s.ac.createGain();q.gain.value=f>2000?.25:1;o.type='triangle';o.frequency.value=f;o.connect(q).connect(g);o.start();o.stop(n+1.15)}g.connect(s.out)}
let brum=null
export function hum(v){   // det djupa brummandet när något är på väg upp
 const s=lj();if(!brum){if(!s||v<.01)return;const g=s.ac.createGain(),f=s.ac.createBiquadFilter();f.type='lowpass';f.frequency.value=170;g.gain.value=0;for(const q of [41,41.7,61.5,82.4]){const o=s.ac.createOscillator();o.type='sawtooth';o.frequency.value=q;o.connect(f);o.start()}f.connect(g).connect(s.out);brum={g,ac:s.ac}}
 brum.g.gain.setTargetAtTime(s?v:0,brum.ac.currentTime,.3)}
export function rost(text,takt=.8,ton=.4){try{const s=lj(),q=globalThis.speechSynthesis;if(!s||!q)return;q.cancel();const u=new SpeechSynthesisUtterance(text),r=q.getVoices().find(v=>/^sv/i.test(v.lang));if(!r)return;u.voice=r;u.lang=r.lang;u.rate=takt;u.pitch=ton;u.volume=.8;q.speak(u)}catch{}}
export const tyst=()=>{try{globalThis.speechSynthesis?.cancel()}catch{}}
// en låda med hörnfärger, allt i ett enda nät
export function nat(){const pos=[],col=[],C=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler()
 const geo=(g,x,y,z,c,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;M.compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(1,1,1));g.applyMatrix4(M);const p=g.attributes.position.array;for(let i=0;i<p.length;i++)pos.push(p[i]);C.set(c);for(let i=0;i<p.length/3;i++)col.push(C.r,C.g,C.b)}
 return {geo,pos,col,C,lada:(x,y,z,w,h,d,c,rx,ry,rz)=>geo(new T.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz),ror:(x,y,z,R,h,c,rx,ry,rz,R2=R,n=12)=>geo(new T.CylinderGeometry(R2,R,h,n),x,y,z,c,rx,ry,rz),
  klar(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=new T.Mesh(g,mat||new T.MeshLambertMaterial({vertexColors:true}));m.castShadow=m.receiveShadow=true;return m}}}
export const skylt=(p,t,w,h,x,y,z,ry=0,rx=0,ljus=false)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new (ljus?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');p.add(m);return m}
export const lys=(m,f=0x4a4030)=>{m.emissive.setHex(f);m.emissiveIntensity=0;V.natt.push(m)}
export const sken_=f=>f.g.traverse(o=>{if(o.isMesh&&o.material.emissive&&!V.natt.includes(o.material)){o.material=o.material.clone();lys(o.material)}})
export const bit=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m},hoger=f=>f.arms.find(a=>a[1]<0)[2]
export const sprit=(farg,s=1,kant='00')=>{const t=duk(64,64,(c,W)=>{const g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,farg+'dd');g.addColorStop(.3,farg+'66');g.addColorStop(1,farg+kant);c.fillStyle=g;c.fillRect(0,0,W,W)}),m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.scale.setScalar(s);return m}
export const lagg=(m,x,y,z)=>{m.position.set(x,y,z);return m}
// ljud till filmerna: brus genom ett filter, till vind, eld, skott och steg
let brusB=null
export function brus({f=800,q=.7,typ='bandpass',v=.2,a=.01,d=.4,f2=0,nar=0}={}){const s=lj();if(!s)return null;const c=s.ac,n=c.currentTime+nar;if(!brusB){brusB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const b=brusB.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=random()*2-1}
 const o=c.createBufferSource(),l=c.createBiquadFilter(),g=c.createGain();o.buffer=brusB;o.loop=true;l.type=typ;l.Q.value=q;l.frequency.setValueAtTime(f,n);if(f2)l.frequency.exponentialRampToValueAtTime(f2,n+a+d);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+a);g.gain.exponentialRampToValueAtTime(.0001,n+a+d);o.connect(l).connect(g).connect(s.out);o.start(n,random());o.stop(n+a+d+.05);return g}
export const LJUD={
 skott(){brus({f:2600,f2:180,typ:'lowpass',v:1.1,a:.002,d:.5});brus({f:500,f2:90,typ:'lowpass',v:.5,a:.03,d:1.9,nar:.06});brus({f:900,f2:200,v:.12,a:.02,d:1.2,nar:.55})},
 kraka(){for(const n of [0,.32,.6])brus({f:1250,q:7,v:.5,a:.02,d:.18,nar:n})},
 eld(){brus({f:420,typ:'lowpass',v:.30,a:.3,d:4.5});for(let i=0;i<16;i++)brus({f:1800+random()*2500,q:3,v:.25*random(),a:.002,d:.04,nar:random()*4})},
 steg(){for(let i=0;i<7;i++)brus({f:300,typ:'lowpass',v:.35,a:.005,d:.09,nar:i*.24})},
 folk(){for(let i=0;i<14;i++)brus({f:350+random()*500,q:5,v:.16,a:.06,d:.25+random()*.3,nar:random()*3})},
 vind(){brus({f:300,f2:520,q:1.5,v:.16,a:1.5,d:4})},
 dorr(){brus({f:700,f2:320,q:9,v:.4,a:.08,d:.5});brus({f:140,typ:'lowpass',v:.7,a:.005,d:.16,nar:.55})},
 knack(){for(const n of [0,.28,.56])brus({f:240,typ:'lowpass',v:.9,a:.003,d:.09,nar:n})},
 klick(){brus({f:2800,q:2,v:.3,a:.001,d:.03})},
 plask(){brus({f:900,f2:300,v:.5,a:.02,d:.7})},
 hjarta(){for(const n of [0,.22])brus({f:70,typ:'lowpass',v:1.2,a:.01,d:.13,nar:n})}}
