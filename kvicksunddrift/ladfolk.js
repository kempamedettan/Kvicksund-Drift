// William 0.270: folk byggda av lådor i en enda InstancedMesh, så att många ryms utan att spelet blir segt. Används av hemmafesten (fest.js),
// festen på Pottskär (pottskar.js) och löpargänget (lopgang.js).
//
// hop(figurer,jag) → {mesh,kropp,farga,dans,spring}. Varje figur har q.nr (0,1,2 …) och q.k = {hud, hår, topp, byx, lang (hår), s (längd), bad}.
// bad: 0 = kläder, 1 = badkläder och långt hår, 2 = badbyxor. Glöm inte mesh.instanceMatrix.needsUpdate efter att alla har ritats.
import * as T from './three.js'
const {sin,cos,hypot,PI,max,min,abs}=Math
const E=new T.Euler(),Q=new T.Quaternion(),V=new T.Vector3(),ETT=new T.Vector3(1,1,1),SK=new T.Matrix4(),M=new T.Matrix4()
const BAS=new T.Matrix4(),L1=new T.Matrix4(),L2=new T.Matrix4(),C=new T.Color(),DELAR=24
const led=(ut,far,x,y,z,rx,rz=0,ry=0)=>{E.set(rx,ry,rz);ut.compose(V.set(x,y,z),Q.setFromEuler(E),ETT);ut.premultiply(far)}
const STA=[[0,.03,0],[0,.03,0]]
export const HUD=[0xe6b184,0xc6845a,0x86543a,0xf0c8a0,0xe2a276],HAR=[0x563421,0x211d1c,0xe0b04a,0xf0d890,0x8a3a1c,0x2a1c14]

export function hop(figurer,jag){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0xffffff}),figurer.length*DELAR);mesh.castShadow=true;mesh.frustumCulled=false;mesh.raycast=()=>{}
 let n=0
 const lada=(far,x,y,z,w,h,d)=>{SK.makeScale(w,h,d);SK.setPosition(x,y,z);M.multiplyMatrices(far,SK);mesh.setMatrixAt(n++,M)}
 function farga(q){   // samma ordning som i kropp
  const k=q.k,hud=k.hud,b=k.bad,t=b===2?hud:k.topp,arm=b?hud:k.topp,ben=b||k.shorts?hud:k.byx,sko=b?hud:k.sko??0xf2f2f2,mun=b===1||k.lang?0xc2474f:0x9a5a48
  const l=[hud,k.har,k.har,0xffffff,0xffffff,0x1c1a22,0x1c1a22,k.har,k.har,mun,b===1?hud:t,b===1?k.topp:t,k.byx,ben,sko,ben,sko,arm,hud,arm,hud,ben,ben,k.sak??0xd8261c]
  l.forEach((c,i)=>mesh.setColorAt(q.nr*DELAR+i,C.set(c)));mesh.instanceColor.needsUpdate=true}
 // Oskar 0.279: de närmaste är mannekänger i Grafik Hög (KVmassa i life.js), resten lådor
 const NOLL=new T.Matrix4().makeScale(0,0,0)
 function manne(q,x,y,z,v,luta,ar,be,huv,mugg,rulla){
  const k=q.k,r=globalThis.KVmassa?.(q,mesh.parent,q.still?{...k,sits:1}:k,x,z);if(!r){q.tom=0;return null}
  if(!q.tom){q.tom=1;for(let i=0;i<DELAR;i++)mesh.setMatrixAt(q.nr*DELAR+i,NOLL)}
  r.g.position.set(x,y,z);r.g.rotation.set(luta,v,rulla);r.g.scale.setScalar(k.s);r.head.rotation.set(huv,0,0)
  for(let i=0;i<2;i++){const e=i?1:-1,b=be[i],a=ar[i];r.legs[i][0].rotation.set(b[0],0,e*(b[1]||0));r.legs[i][1].rotation.set(b[2],0,0);r.arms[i][0].rotation.set(a[0],0,e*a[1]);r.arms[i][2].rotation.set(a[2],0,0)}
  if(mugg&&!r.mugg){r.mugg=new T.Mesh(mesh.geometry,new T.MeshLambertMaterial({color:k.sak??0xd8261c}));r.mugg.position.set(0,-.33,.07);r.mugg.scale.set(.08,.12,.08);r.arms[1][2].add(r.mugg)}
  if(r.mugg)r.mugg.visible=!!mugg
  return r}
 // arm och ben: [vänster, höger], varje [framåt, ut, böj]. mugg = något i handen
 function kropp(q,x,y,z,v,luta,ar,be,huv=0,mugg=0,rulla=0){
  const k=q.k,s=k.s,P=jag();n=q.nr*DELAR
  if(P&&P.park&&!q.still){const dx=x-P.x,dz=z-P.z,d=hypot(dx,dz);if(d<.75){const u=d>.05?dx/d:cos(v),w=d>.05?dz/d:-sin(v);x=P.x+u*.75;z=P.z+w*.75}}   // de väjer för mig
  const mq=manne(q,x,y,z,v,luta,ar,be,huv,mugg,rulla);if(mq)return mq
  E.set(luta,v,rulla,'YXZ');BAS.compose(V.set(x,y,z),Q.setFromEuler(E),ETT.set(s,s,s));E.order='XYZ';ETT.set(1,1,1)
  led(L1,BAS,0,1.42,0,huv);lada(L1,0,.15,.01,.25,.27,.25);lada(L1,0,.3,-.01,.28,.09,.29);k.lang?lada(L1,0,.06,-.13,.28,.46,.08):lada(L1,0,.2,-.12,.28,.2,.06)
  // ansiktet: ögonvitor, pupiller, ögonbryn och mun
  for(const e of [-1,1])lada(L1,e*.06,.175,.137,.062,.042,.008);for(const e of [-1,1])lada(L1,e*.056,.173,.142,.03,.036,.008);for(const e of [-1,1])lada(L1,e*.06,.212,.138,.068,.012,.01)
  lada(L1,0,.08,.137,k.lang?.085:.095,k.lang?.026:.018,.008)
  lada(BAS,0,1.13,0,.38,.52,.23);k.bad===1?lada(BAS,0,1.24,0,.392,.13,.242):lada(BAS,0,1.13,0,.386,.5,.236);const kort=k.bad===2||k.shorts;lada(BAS,0,kort?.84:.9,0,kort?.4:.392,kort?.16:.13,kort?.26:.242)
  const knan=[]
  for(let i=0;i<2;i++){const e=i?1:-1,b=be[i];led(L1,BAS,e*.1,.874,0,b[0],e*(b[1]||0));lada(L1,0,-.21,0,.155,.42,.17);led(L2,L1,0,-.42,0,b[2]);lada(L2,0,-.4,.05,.14,.08,.26);knan.push(L2.clone())}
  for(let i=0;i<2;i++){const e=i?1:-1,a=ar[i];led(L1,BAS,e*.245,1.34,0,a[0],e*a[1]);lada(L1,0,-.14,0,.105,.3,.13);led(L2,L1,0,-.28,0,a[2]);lada(L2,0,-.15,0,.095,.32,.11);if(i)knan.push(L2.clone())}
  lada(knan[0],0,-.19,0,.13,.38,.14);lada(knan[1],0,-.19,0,.13,.38,.14)
  mugg?lada(knan[2],0,-.33,.07,.08,.12,.08):lada(BAS,0,1,0,.01,.01,.01)}
 // fyra olika danser i takt (b = slag), y = marken
 function dans(q,x,y,z,v,b){
  const w=sin(b*PI),h=abs(w),s=q.nr%4,g=[[-.3*h,.05,.6*h],[-.3*h,.05,.6*h]];y-=.045*h
  if(s===0)kropp(q,x,y,z,v+.35*sin(b*PI/2),0,[[-2.7+.3*w,.25,-.4],[-2.7-.3*w,.25,-.4]],g)
  else if(s===1)kropp(q,x,y,z,v+.2*w,.06,[[-1.2+.6*w,.25,-1.2],[-1.2-.6*w,.25,-1.2]],g,.08*w)
  else if(s===2)kropp(q,x,y+.16*max(0,sin(b*PI*2)),z,v,0,[[-2.9,.35,-.15],[-.5,.4,-1.4]],STA,-.1)
  else kropp(q,x+.12*w,y,z,v+b*PI/8,0,[[-.4,.9+.3*w,-.6],[-.4,.9-.3*w,-.6]],g)}
 // springer m meter i sekunden, t = sekunder
 function spring(q,x,y,z,v,m,t){
  const f=t*m*2.35+q.nr*1.7,s=sin(f),A=min(1,m/3.6),r=kropp(q,x,y+.05*abs(cos(f))*A,z,v,.1*A,[[-.9*s*A-.1,.12,-1.1],[.9*s*A-.1,.12,-1.1]],[[.85*s*A,.02,.35+.75*max(0,-cos(f))*A],[-.85*s*A,.02,.35+.75*max(0,cos(f))*A]])
  if(r?.g)globalThis.KVMANNE.gang(r.g,f,1,min(1,max(0,(m-1.6)/2.6)),false,.05*abs(cos(f))*A)}
 return {mesh,kropp,farga,dans,spring,STA}}

// musik ur en högtalare: dunk i takt med den gemensamma klockan. A.ljud() ger spelets ljud. Långt bort hörs bara basen
const hz=m=>440*2**((m-69)/12)
export function hogtalare(A,{bpm,bas,mel,hor=120,vol=.3,vag='sawtooth'}){
 let nod=null,nasta=0
 return (ms,d)=>{
  const S=A.ljud();if(!S?.ac||!S.out||d>=hor){if(nod){nod.g.gain.value=0;nasta=0}return}
  const a=S.ac;if(!nod||nod.a!==a){const g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.Q.value=.6;f.connect(g).connect(S.out);g.gain.value=0;nod={a,g,f}}
  const k=max(0,1-d/hor);nod.g.gain.setTargetAtTime(vol*k*k,a.currentTime,.15);nod.f.frequency.setTargetAtTime(d<14?6000:max(130,6000*Math.exp(-(d-14)/9)),a.currentTime,.2)
  const slag=60000/bpm/2,nu=ms/slag;if(!(nasta>=nu-1&&nasta<nu+6))nasta=Math.ceil(nu)
  while(nasta<nu+1.6){const N=nasta++,t=a.currentTime+max(0,(N-nu)*slag/1000),n=N%1024
   const ton=(typ,f0,f1,l,v)=>{const o=a.createOscillator(),g=a.createGain();o.type=typ;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+.09);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(nod.f);o.start(t);o.stop(t+l+.02)}
   if(n%2===0)ton('sine',150,46,.26,1.1);const B=bas[(n>>2)%bas.length];if(n%2)ton(vag,hz(B),hz(B),.2,.3)
   if(d<45){if(n%2)ton('square',7800,7800,.035,.03);const m=mel[n%mel.length];if(m)ton('triangle',hz(m),hz(m),.18,.14)}}}}
