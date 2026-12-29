// William 0.252: sedlarna man tappar när man dör. De ligger och guppar där man dog tills någon plockar upp dem.
// Online: de jag har tappat skickas i mitt läge (se). Den som går fram till en tar den och säger det till alla ('sedel' id).
import * as T from './three.js'
const {hypot,sin,min,max,round,random,cos,atan2,PI}=Math,nu=()=>performance.now()
const TA=1.5,HOGST=6   // meter, och hur många högar jag kan ha liggande
let A=null,P=null,mina=[],tagna=new Set(),senast=-1e12,lyss=false,mat=null
const hogar=new Map()   // id → {id,x,y,z,n,g}
const X=()=>globalThis.KVM?.x
try{senast=+localStorage.getItem('kvd.tappat')||-1e12}catch{}
const far=paus=>Date.now()-senast>paus*1000   // får man tappa pengar igen?
function tappa(n){
 senast=Date.now();try{localStorage.setItem('kvd.tappat',String(senast))}catch{}
 const y=A.jag();mina.push([Math.floor(random()*1e9),round(P.x*100)/100,round(y*100)/100,round(P.z*100)/100,n]);if(mina.length>HOGST)mina.shift()
}
function sedelbild(){
 const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#4f9a5b';x.fillRect(0,0,128,64);x.strokeStyle='#d9f0d2';x.lineWidth=4;x.strokeRect(5,5,118,54);x.fillStyle='#d9f0d2';x.beginPath();x.arc(64,32,17,0,7);x.fill();x.fillStyle='#2f6b3b';x.font='bold 22px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('kr',64,33)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t})
}
function bygg(h){
 mat||=sedelbild();const g=new T.Group(),k=new T.BoxGeometry(.34,.035,.17),n=min(7,2+round(h.n/45))
 for(let i=0;i<n;i++){const m=new T.Mesh(k,mat);m.position.set((random()-.5)*.38,.04*i,(random()-.5)*.38);m.rotation.y=random()*PI;m.castShadow=true;m.raycast=()=>{};g.add(m)}
 const s=new T.Mesh(new T.RingGeometry(.42,.5,28),new T.MeshBasicMaterial({color:0x8dff9a,transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide}));s.rotation.x=-PI/2;s.position.y=-.3;s.raycast=()=>{};g.add(s);g.ring=s
 globalThis.KVscene.add(g);return g
}
function bort(id){const h=hogar.get(id);if(h){globalThis.KVscene.remove(h.g);hogar.delete(id)}mina=mina.filter(q=>q[0]!==id)}
function lyssna(){if(lyss||!X()?.on)return;lyss=true;X().on(d=>{if(d.k!=='sedel')return;const id=+d.text;if(Number.isFinite(id)&&d.from!==X().me){tagna.add(id);bort(id)}})}
function pling(){const S=A.ljud(),ac=S?.ac;if(!ac||!S.out)return;[880,1320].forEach((f,i)=>{const t=ac.currentTime+i*.07,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0005,t+.25);o.connect(g).connect(S.out);o.start(t);o.stop(t+.27)})}
function frame(){
 if(!A||!globalThis.KVscene)return;lyssna()
 const alla=[...mina,...(globalThis.KVM?.sedlar?.()||[])]
 for(const [id,x,y,z,n] of alla)if(!hogar.has(id)&&!tagna.has(id)){const h={id,x,y,z,n};h.g=bygg(h);hogar.set(id,h)}
 const t=nu()/1000
 for(const h of hogar.values()){const d=hypot(P.x-h.x,P.z-h.z);h.g.visible=d<150;if(d>150)continue
  h.g.position.set(h.x,h.y+.42+.1*sin(t*2.6+h.id%7),h.z);h.g.rotation.y=t*1.1;h.g.ring.scale.setScalar(1+.12*sin(t*2.6))
  if(d<TA&&P.park&&!A.dod()&&!A.home()&&!globalThis.KVVARD?.film&&Math.abs(A.jag()-h.y)<2){tagna.add(h.id);X()?.send('*','sedel',String(h.id));bort(h.id);A.pengar(h.n);A.notify('+'+h.n+' kr · du plockade upp sedlar',2.6);pling()}}
}
// William 0.270: en liten sedel på kartan i stället för en prick. s = bredden
function symbol(c,x,y,s){c.save();c.shadowBlur=0;c.translate(x,y);c.rotate(-.16);const h=s*.56;c.lineJoin='round';c.fillStyle='#0b2a12';c.fillRect(-s/2-2,-h/2-2,s+4,h+4);c.fillStyle='#5fe07a';c.fillRect(-s/2,-h/2,s,h);c.strokeStyle='#e9ffe4';c.lineWidth=s*.06;c.strokeRect(-s/2+s*.09,-h/2+s*.09,s*.82,h-s*.18);c.fillStyle='#0b2a12';c.beginPath();c.arc(0,0,h*.27,0,7);c.fill();c.restore()}
function stor(c,X,Z){for(const h of hogar.values())symbol(c,X(h.x),Z(h.z),30)}
function karta(c,scale){for(const h of hogar.values()){const dx=h.x-P.x,dz=h.z-P.z,r=scale*hypot(dx,dz);if(r>148)continue;const b=atan2(dz,dx)-P.a-PI/2;symbol(c,180+r*cos(b),180+r*sin(b),22)}}
const net=()=>mina.length?mina:0
const tvatta=s=>Array.isArray(s)?s.slice(0,HOGST).filter(q=>Array.isArray(q)&&q.length===5&&q.every(v=>Number.isFinite(+v))).map(q=>[+q[0],max(-2e4,min(2e4,+q[1])),max(-60,min(900,+q[2])),max(-2e4,min(2e4,+q[3])),max(0,min(250,q[4]|0))]):0
export const SEDLAR=globalThis.KVSEDLAR={init(a){A=a;P=a.P},far,tappa,frame,net,tvatta,karta,stor,hogar}
