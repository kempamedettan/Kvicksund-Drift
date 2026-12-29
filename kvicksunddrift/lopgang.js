// William 0.270: Kvicksunds löpargäng. De springer fram och tillbaka längs cykelvägarna hela dagarna, från Tegelviken förbi ICA och upp mot
// Kvicksundsgrillen, och skriver i Kvicksundsgruppen var de är. Platsen räknas ur den gemensamma klockan, så att alla ser dem på samma ställe.
import * as T from './three.js'
import {hop,HUD,HAR} from './ladfolk.js'
const {sin,cos,atan2,hypot,PI,floor}=Math
const FART=3.1,STEG=3,SYN=230                          // m/s, meter mellan punkterna, hur långt bort de syns
const ORDNING=[11,33,-38,-36,18,-6,30,-39,31,-4,-2,-29,-28,-8,'nav',1,3]   // cykelvägarna (D.cycles) i tur och ordning. Minus = baklänges, nav = bilvägen till nästa
const PLATSER=[['vid Tegelvikens skola',929,300],['vid stationen',315,-53],['utanför ICA',60,-191],['på cykelbron',-14,-278],['vid Kvicksundsgrillen',-264,-996]]
const GANG=[[0,0],[-1.3,.75],[-1.5,-.7],[-2.9,.1],[-4.1,.8],[-4.4,-.7],[-5.8,.2]]
const KL=[[0xd6ff36,0x23262b,1],[0xff5a3c,0x23262b,0],[0x35d0ff,0x2a3142,1],[0xe8327c,0x23262b,1],[0xf4f4f4,0x2a6fb5,0],[0xffd21f,0x23262b,0],[0x8a4cff,0x23262b,1]]
const klocka=()=>globalThis.KVM?.now?.()??Date.now()
let A=null,P=null,vag=null,F=[],folk=null,mal=[],sista='',postT=0,sagt=0;const mun=new T.Object3D()
const HEJ=['Hej hej!','Häng på!','Tempo, tempo!','Bara fyra kilometer kvar!','Snyggt väder för en runda!','Vem fick sten i skon?']
function bygg(){
 const D=globalThis.KVkarta,l=[],lagg=p=>{for(const [x,z] of p){const q=l.at(-1);if(!q||hypot(x-q[0],z-q[1])>.5)l.push([x,z])}}
 for(let i=0;i<ORDNING.length;i++){const o=ORDNING[i]
  if(o==='nav'){const a=l.at(-1),n=D.cycles[ORDNING[i+1]][0][0],r=globalThis.KVNAV?.path(a[0],a[1],n[0],n[1])?.pts||[];lagg(r.map((p,j)=>{const q=r[Math.min(j+1,r.length-1)],w=r[Math.max(0,j-1)],u=q[0]-w[0],v=q[1]-w[1],k=hypot(u,v)||1;return [p[0]-v/k*3.3,p[1]+u/k*3.3]}));continue}
  const c=D.cycles[Math.abs(o)]?.[0];if(c)lagg(o<0?[...c].reverse():c)}
 vag=[];let y=null
 for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,d]=l[i],n=Math.max(1,Math.round(hypot(c-a,d-b)/STEG));for(let k=0;k<n;k++){const x=a+(c-a)*k/n,z=b+(d-b)*k/n,h=A.hojd(x,z);y=globalThis.KVfoot?.(x,z,(y??h)+1)??h;if(y<h-.05)y=h;vag.push([x,z,y])}}
 mal=PLATSER.map(([n,x,z])=>{let b=0,m=1e9;vag.forEach((p,i)=>{const d=hypot(p[0]-x,p[1]-z);if(d<m){m=d;b=i}});return [n,b]})
 F=GANG.map((_,i)=>({nr:i,k:{hud:HUD[i*3%5],har:HAR[i*5%6],topp:KL[i][0],byx:KL[i][1],lang:KL[i][2],s:.95+(i%3)*.04,bad:0,shorts:i%2===0,sko:KL[(i+2)%7][0]}}))
 folk=hop(F,()=>P);for(const q of F)folk.farga(q);globalThis.KVscene.add(folk.mesh,mun)}
// punkt nummer i (med decimaler) på vägen fram och tillbaka: [x,z,y,riktning]
function plats(m){const N=vag.length-1,L=2*N;m=((m%L)+L)%L;const bak=m>N,i=bak?L-m:m,j=Math.min(N-1,floor(i)),k=i-j,a=vag[j],b=vag[j+1];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,atan2(b[1]-a[1],b[0]-a[0])+(bak?PI:0),i]}
function tick(){
 if(!A||!globalThis.KVscene||!globalThis.KVkarta?.cycles||A.home())return;if(!vag){if(!globalThis.KVNAV||!globalThis.KVfoot)return;bygg()}
 const t=klocka()/1000,s=t*FART/STEG,[x,z,y,a,i]=plats(s),d=hypot(P.x-x,P.z-z);folk.mesh.visible=d<SYN
 if(folk.mesh.visible){GANG.forEach(([f,r],n)=>{const [X,Z,Y,v]=plats(s+f/STEG);folk.spring(F[n],X-sin(v)*r,Y,Z+cos(v)*r,PI/2-v,FART,t%1e5)});folk.mesh.instanceMatrix.needsUpdate=true
  if(d<14&&performance.now()>sagt){sagt=performance.now()+9000;mun.position.set(x,y,z);globalThis.KVspeak?.({g:mun,prat:1.95},HEJ[floor(t/9)%HEJ.length],3000)}}
 // inlägget: värden (eller den som spelar ensam) skriver, så att det bara blir ett
 if(performance.now()>postT){postT=performance.now()+1500;const m=mal.find(q=>Math.abs(q[1]-i)<4);if(!m)sista='';else if(m[0]!==sista){sista=m[0];if(!globalThis.KVM?.isGuest)globalThis.KVGRUPP?.handelse('lopare',m[0])}}}
export const LOPGANG=globalThis.KVLOPGANG={init(a){A=a;P=a.P},tick,get var(){return vag?plats(klocka()/1000*FART/STEG):null},get vag(){return vag}}
