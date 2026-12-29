// William 0.270: väldigt sällan kommer en luftballong eller ett litet stuntplan med en banderoll över Kvicksund. När det händer lottas ur den
// gemensamma klockan, så att alla ser samma sak samtidigt. Prova med KVHIMLEN.prov='ballong' eller 'plan' i konsolen.
import * as T from './three.js'
const {sin,cos,PI,min,max,hypot,atan2,floor,exp}=Math
const LUCKA=1200,CHANS=.22,TEXT='KVICKSUND RP'                         // sekunder per lucka, och hur ofta något händer i den
const BALLONG={tid:760,hojd:95,fart:3.2},PLAN={tid:200,hojd:120,fart:42,r:620}
const klocka=()=>globalThis.KVM?.now?.()??Date.now()
const lott=n=>{let h=(n*2654435761)>>>0;h^=h>>>15;h=Math.imul(h,2246822507)>>>0;h^=h>>>13;return (h>>>0)/4294967296}
let A=null,P=null,ball=null,plan=null,surr=null,prov='',provT=0
const L=(c,x)=>new T.MeshLambertMaterial({color:c,...x})
function duk(w,h,bg,fg,s){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font='italic 900 '+s+'px Arial';x.textAlign='center';x.textBaseline='middle';return [c,x]}
function byggBallong(){
 const g=new T.Group(),[c,x]=duk(2048,1024,'#e8402c','#fff',104),F=['#e8402c','#ffd21f','#e8402c','#2a6fb5'];for(let i=0;i<16;i++){x.fillStyle=F[i%4];x.fillRect(i*128,0,128,1024)}x.fillStyle='#fff';x.fillRect(0,400,2048,210);x.fillStyle='#16324a';for(const u of [512,1536])x.fillText(TEXT,u,512)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const p=[[.02,-10.5],[1.6,-10.2],[2.6,-8.6],[5.2,-4.6],[7.2,0],[7.6,3],[6.8,6],[4.6,8.4],[2.2,9.5],[.01,9.8]].map(q=>new T.Vector2(...q)),o=new T.Mesh(new T.LatheGeometry(new T.SplineCurve(p).getPoints(26),28),new T.MeshLambertMaterial({map:t,side:T.DoubleSide,emissive:0x331408}));o.position.y=16;g.add(o)
 const b=(w,h,d,c,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),L(c));m.position.set(x,y,z);g.add(m);return m};b(1.7,1.1,1.7,0x8a5a30,0,.55,0);b(1.8,.12,1.8,0x5a3a20,0,1.1,0);for(const i of [-1,1])for(const j of [-1,1]){const r=b(.04,4.6,.04,0x3a3a3a,i*.95,3.3,j*.95);r.rotation.set(j*.05,0,-i*.05)}
 for(const [i,h] of [[-.35,0xd8b48a],[.35,0xe6b184]]){b(.42,.8,.3,i<0?0x2f6b4a:0xd6ff36,i,1.4,0);b(.27,.27,.27,h,i,1.95,0)}
 g.laga=b(.35,1.3,.35,0xffb13d,0,3.2,0);g.laga.material=new T.MeshBasicMaterial({color:0xffb13d});return g}
function byggPlan(){
 const g=new T.Group(),b=(w,h,d,c,x,y,z,p=g)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),L(c));m.position.set(x,y,z);p.add(m);return m}   // nosen mot +x
 b(4.4,.9,.9,0xe8402c,0,0,0);b(1.1,.8,.8,0xf4f4f4,2.6,0,0);b(1.8,.5,.5,0xe8402c,-3,.12,0);b(1.3,.12,8.4,0xf4f4f4,.7,-.35,0);b(1.3,.12,8.4,0xf4f4f4,.9,1.15,0);for(const z of [-3,-1.2,1.2,3])b(.08,1.5,.08,0x3a3a3a,.8,.4,z);b(.8,.1,2.6,0xf4f4f4,-3.7,.2,0);b(.8,1.1,.1,0xe8402c,-3.7,.75,0);b(.9,.4,.6,0x9fd0e8,-.4,.6,0);b(.3,.3,.3,0xd8b48a,-.5,.75,0);for(const z of [-.8,.8])b(.6,.6,.18,0x15161a,1.2,-1.05,z)
 g.prop=new T.Group();g.prop.position.x=3.2;b(.06,2.3,.18,0x23262b,0,0,0,g.prop);b(.06,.18,2.3,0x23262b,0,0,0,g.prop);g.add(g.prop)
 // banderollen: en remsa som följer planets väg, framsida och baksida var för sig så att texten är rättvänd på båda hållen
 const [c]=(()=>{const q=duk(1536,192,'#fff','#d8261c',165);q[1].fillText(TEXT,768,102);return q})(),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const N=16,geo=new T.PlaneGeometry(1,1,N,1),ram=new T.Group()
 const fram=new T.Mesh(geo,new T.MeshBasicMaterial({map:t,side:T.FrontSide})),g2=geo.clone(),u=g2.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));g2.setAttribute('position',geo.attributes.position);const bak=new T.Mesh(g2,new T.MeshBasicMaterial({map:t,side:T.BackSide}));fram.frustumCulled=bak.frustumCulled=false;ram.add(fram,bak)
 const lina=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0x222222}));lina.frustumCulled=false;ram.add(lina);return {g,ram,pos:geo.attributes.position,lina,N}}
// planets väg: en stor åtta över Kvicksund, med en loop då och då
function vag(t){const w=t*PLAN.fart/PLAN.r,q=(t%26)/5,x=60+PLAN.r*sin(w),z=-620+PLAN.r*.8*sin(w*2),l=q<1?q*2*PI:0;return new T.Vector3(x,PLAN.hojd+45*(1-cos(l))+8*sin(t*.4),z)}
function brum(d,pa){const S=A.ljud(),a=S?.ac;if(!a||!S.out||!pa||d>700){if(surr)surr.g.gain.value=0;return}
 if(!surr||surr.a!==a){const o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o.frequency.value=92;f.type='lowpass';f.frequency.value=420;g.gain.value=0;o.connect(f).connect(g).connect(S.out);o.start();surr={a,o,g}}
 surr.g.gain.setTargetAtTime(.07*(1-d/700)**2,a.currentTime,.2);surr.o.frequency.setTargetAtTime(92+6*sin(performance.now()/700),a.currentTime,.1)}
function tick(){
 const sc=globalThis.KVscene;if(!A||!sc)return
 const s=klocka()/1000,n=floor(s/LUCKA),r=lott(n);let typ=r<CHANS*.5?'ballong':r<CHANS?'plan':'',t=s-n*LUCKA;if(prov){typ=prov;t=s-provT}
 if(A.home()||A.inne?.())typ=''
 const vb=typ==='ballong'&&t<BALLONG.tid,vp=typ==='plan'&&t<PLAN.tid
 if(ball)ball.visible=vb;if(plan)plan.g.visible=plan.ram.visible=vp
 if(vb){if(!ball){ball=byggBallong();sc.add(ball)}ball.visible=true;const k=t/BALLONG.tid,x=-900+t*BALLONG.fart*.9,z=-1500+t*BALLONG.fart*.75,h=max(8,BALLONG.hojd*min(1,k*9,(1-k)*9));ball.position.set(x,max(0,A.hojd(x,z))+h+3*sin(t*.09),z);ball.rotation.y=t*.03;const e=t%9<2.2;ball.laga.visible=e;if(e)ball.laga.scale.set(1,.8+.3*sin(t*40),1)}
 if(vp){if(!plan){plan=byggPlan();sc.add(plan.g,plan.ram)}plan.g.visible=plan.ram.visible=true
  const ut=min(1,t/12,(PLAN.tid-t)/12),lyft=240*(1-ut),p=vag(t),q=vag(t+.06);p.y+=lyft;q.y+=lyft;plan.g.position.copy(p);const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z;plan.g.rotation.set(0,-atan2(dz,dx),atan2(dy,hypot(dx,dz)),'YXZ');plan.g.prop.rotation.x=performance.now()/22
  const {pos,N}=plan,B=2.6;for(let i=0;i<=N;i++){const v=vag(t-(.45+i/N*.86));v.y+=lyft+.35*sin(t*7-i*.9);v.x+=.25*sin(t*5-i);pos.setXYZ(i,v.x,v.y+B,v.z);pos.setXYZ(i+N+1,v.x,v.y-B,v.z)}pos.needsUpdate=true
  const l=plan.lina.geometry.attributes.position;l.setXYZ(0,p.x-dx*1.4,p.y-dy*1.4,p.z-dz*1.4);l.setXYZ(1,pos.getX(0),pos.getY(0)-B,pos.getZ(0));l.needsUpdate=true
  brum(hypot(P.x-p.x,P.z-p.z,60),true)}else brum(1e9,false)}
export const HIMLEN=globalThis.KVHIMLEN={init(a){A=a;P=a.P},tick,set prov(v){prov=v;provT=klocka()/1000-14},get prov(){return prov},get var(){return [ball?.position,plan?.g.position]}}
