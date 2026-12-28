// William 0.228: den gröna fiberboden i Tumbo. platser.js lägger krocken (plats), life.js ritar (fibernod), taxihandelse.js kör tick.
// t0 är när dynamiten las dit (allas klocka). Den kommer med KVM-händelsen 'fiber', så att alla ser samma sak samtidigt.
import {heightAt} from './terrain.js'
import {bygge} from './tag.js'
const {sin,cos,hypot,PI,min,max,random}=Math
export const NOD={x:1194,z:2473,a:.45,STUBIN:15,NERE:600},FLYG=34,G=9.81,LUFT=2*FLYG/G
const fram=[sin(NOD.a),-cos(NOD.a)]          // åt vägen till
NOD.fram=[NOD.x+fram[0]*2.5,NOD.z+fram[1]*2.5]
export function plats(D,GLANTOR){D.fixtures.push([NOD.x,NOD.z,3.5,2.7,NOD.a]);const k=9;GLANTOR.push([[NOD.x-k,NOD.z-k],[NOD.x+k,NOD.z-k],[NOD.x+k,NOD.z+k],[NOD.x-k,NOD.z+k]])}
let S=null,t0=-1e15,lyss=false,small=false,rok=0
const nu=()=>globalThis.KVM?.now?.()??Date.now()
export function fibernod({T,scene,D}){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),y=heightAt(D,NOD.x,NOD.z),GR=0x2f6b46,G2=0x285c3c,VIT=0xe9ece8
 const lagg=(B,till)=>{const m=new T.Mesh(B.klar(),mat);m.castShadow=m.receiveShadow=true;till.add(m);return m}
 const bas=new T.Group();bas.position.set(NOD.x,y,NOD.z);bas.rotation.y=-NOD.a;scene.add(bas)
 {const B=bygge(T);B.box(0,.02,0,3.9,.36,3.1,0x8f8d87);B.box(0,.05,-2.1,1.4,.16,1.1,0x9b9992);lagg(B,bas)}
 // boden: mitten i boden är origo, så att den snurrar snyggt i luften. Dörren är åt −z (vägen)
 const bod=new T.Group();scene.add(bod)
 {const B=bygge(T);B.box(0,0,0,3.4,2.5,2.6,GR)
  for(let i=0;i<16;i++)for(const s of [-1,1])B.box(-1.6+i*.213,0,s*1.315,.05,2.4,.03,G2)
  for(let i=0;i<12;i++)for(const s of [-1,1])B.box(s*1.715,0,-1.2+i*.218,.03,2.4,.05,G2)
  B.box(0,1.32,0,3.7,.16,2.9,0x20442f);B.box(-.7,-.15,-1.34,1,2.1,.06,0x3b7d55);B.box(-.3,-.1,-1.39,.06,.2,.05,0xc9ccd0)
  B.box(.85,.35,-1.34,.9,.55,.05,VIT);B.box(.85,.35,-1.37,.8,.12,.02,0x2a5fb0);B.box(.85,.2,-1.37,.6,.05,.02,0x55606a)
  B.box(-.7,.45,-1.38,.36,.32,.02,0xffd21f);for(let i=0;i<5;i++)B.box(1.73,.5-i*.1,.3,.03,.05,.9,0x16301f)
  B.box(1.2,1.75,.7,.06,.8,.06,0x9aa0a4);B.box(1.2,2.1,.7,.5,.05,.05,0x9aa0a4);lagg(B,bod)}
 const dyn=new T.Group();{const B=bygge(T);for(let i=0;i<5;i++)B.box((i%3-1)*.085,.06+(i/3|0)*.08,0,.075,.075,.34,0xc6261d);B.box(0,.1,0,.3,.05,.06,0x1a1a1a);B.box(.02,.17,.02,.16,.05,.12,0x2b2f33);lagg(B,dyn)}
 const lampa=new T.Mesh(new T.SphereGeometry(.03,8,6),new T.MeshBasicMaterial({color:0xff3020}));lampa.position.set(.05,.215,.02);dyn.add(lampa);dyn.position.set(NOD.fram[0]-fram[0]*.85,y+.12,NOD.fram[1]-fram[1]*.85);dyn.rotation.y=-NOD.a;scene.add(dyn)
 const klot=new T.Mesh(new T.IcosahedronGeometry(1,2),new T.MeshBasicMaterial({color:0xffb040,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));klot.position.set(NOD.x,y+1.5,NOD.z);klot.raycast=()=>{};scene.add(klot)
 const sot=new T.Mesh(new T.CircleGeometry(4.6,24),new T.MeshBasicMaterial({color:0x14120f,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));sot.rotation.x=-PI/2;sot.position.set(NOD.x,y+.21,NOD.z);scene.add(sot)
 S={bod,dyn,lampa,klot,sot,y,land:heightAt(D,NOD.x-fram[0]*13,NOD.z-fram[1]*13)};hem()
}
function hem(){S.bod.position.set(NOD.x,S.y+1.45,NOD.z);S.bod.rotation.set(0,-NOD.a,0);S.dyn.visible=S.klot.visible=S.sot.visible=false}
function mull(ljud,d){
 const s=ljud?.();if(!s?.ac||!s.out||d>1500)return;const ac=s.ac,t=ac.currentTime+d/340,v=1.3/(1+d/90),B=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),c=B.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(random()*2-1)*Math.exp(-i/ac.sampleRate*2.1)
 const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),h=ac.createGain();b.buffer=B;f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(130,t+1.6);g.gain.value=v;b.connect(f).connect(g).connect(s.out);b.start(t)
 o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(26,t+.9);h.gain.setValueAtTime(.0001,t);h.gain.linearRampToValueAtTime(v,t+.01);h.gain.exponentialRampToValueAtTime(.001,t+1.3);o.connect(h).connect(s.out);o.start(t);o.stop(t+1.4)}
globalThis.KVNOD={NOD,
 tand(t=Math.round(nu())){t0=t;small=false;globalThis.KVM?.x?.send('*','fiber',String(t))},
 nere:()=>nu()-t0>NOD.STUBIN*1000&&nu()-t0<NOD.NERE*1000,upptagen:()=>nu()-t0<NOD.NERE*1000,small:()=>t0+NOD.STUBIN*1000,
 // puff(x,y,z,vx,vy,vz,liv,storlek,färg,dragning,växer): rök och eld från taxihandelse.js
 tick(dt,P,puff,ljud){
  if(!lyss&&globalThis.KVM?.x?.on){lyss=true;KVM.x.on(d=>{if(d.k!=='fiber')return;const t=+d.text;if(Number.isFinite(t)&&Math.abs(nu()-t)<20000){t0=t;small=false}})}
  if(!S)return
  const s=(nu()-t0)/1000-NOD.STUBIN,d=hypot(P.x-NOD.x,P.z-NOD.z)
  if(s>NOD.NERE-NOD.STUBIN||s<-NOD.STUBIN){if(S.sot.visible||S.dyn.visible)hem();return}
  const nara=d<700
  if(s<0){S.dyn.visible=true;S.lampa.visible=Math.floor(s*(s>-4?8:3))%2===0;if(nara&&random()<dt*25)puff(S.dyn.position.x,S.dyn.position.y+.25,S.dyn.position.z,(random()-.5)*.8,.6+random(),(random()-.5)*.8,.35,.03,0xffd060,3);return}
  S.dyn.visible=false;S.sot.visible=true
  if(!small){small=true;if(s<1.5){mull(ljud,d)
   if(nara)for(let i=0;i<110;i++){const a=random()*2*PI,v=2+random()*13,e=i<55;puff(NOD.x+cos(a)*random(),S.y+.6+random()*1.6,NOD.z+sin(a)*random(),cos(a)*v,3+random()*15,sin(a)*v,e?.7+random()*.7:2.5+random()*3,e?.35+random()*.5:.45+random()*.5,e?[0xff8a20,0xffd050,0xff4a10][i%3]:[0x2b2a29,0x4a4745,0x6a6662][i%3],e?5:4.2,e?1:2.6,S.y)}
   if(d<60&&P)P.boomT=.6}}
  const k=s/.55;S.klot.visible=k<1;if(k<1){S.klot.scale.setScalar(1+k*8);S.klot.material.opacity=.95*(1-k)}
  // boden far rakt upp, snurrar och landar på taket på åkern bakom
  const u=min(1,s/LUFT),x=NOD.x-fram[0]*13*u,z=NOD.z-fram[1]*13*u,y0=S.y+1.45,yL=S.land+1.15
  S.bod.position.set(x,u<1?y0+(yL-y0)*u+FLYG*s-.5*G*s*s:yL,z);S.bod.rotation.set(u*(6*PI+PI-.16),-NOD.a+u*2.2,u*(4*PI+.14))
  rok-=dt;if(nara&&s<90&&rok<0){rok=s<LUFT?.05:.22;const p=s<LUFT&&random()<.6?S.bod.position:{x:NOD.x,y:S.y+.3,z:NOD.z};puff(p.x+(random()-.5),p.y,p.z+(random()-.5),(random()-.5)*.6,.9+random(),(random()-.5)*.6,3+random()*2,.3,[0x3a3836,0x55524f,0x1f1e1d][random()*3|0],-.2,3)}
 }}
