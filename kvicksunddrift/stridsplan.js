// Kevin 0.178: stridsplanet i skogen. Modellen kommer från Blender (blender/build_stridsplan.py → stridsplan-data.js).
// Det finns ett enda plan i världen. Den som sitter i det räknar ut flygningen och skickar läget (jp) med sitt vanliga nätläge,
// alla andra ritar planet därifrån. När ingen sitter i skickar alla det senaste läget, så att den som kommer in sent ser det rätt.
import * as T from './three.js'
import {heightAt} from './terrain.js'
import {PLAN} from './stridsplan-data.js'
const {PI,sin,cos,min,max,abs,hypot,exp,atan2}=Math,klamp=(v,a,b)=>max(a,min(b,v))
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion()
// Gömstället: en smal glänta i skogen. x, z, riktning. Gläntan går från 14 m bakom planet till 165 m framför.
export const HEM=[-900,2740,.785]
const I_GLANTAN=(x,z)=>{const u=x-HEM[0],v=z-HEM[1],f=u*cos(HEM[2])+v*sin(HEM[2]),r=v*cos(HEM[2])-u*sin(HEM[2]);return f>-14&&f<165&&abs(r)<10}
export function glanta(D){const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||I_GLANTAN(x,z)}

export function stridsplan({P,D,notify,die,walk,wet,clock}){
 const J={x:HEM[0],y:heightAt(D,HEM[0],HEM[1])+.06,z:HEM[1],q:Q(),v:V(),gas:0,eb:0,mark:true,ts:0,jag:false,vem:null,r:[0,0,0],huv:0,hjul:1,kr:0}
 const fram=V(),upp=V(),hog=V(),t1=V(),q1=Q(),q2=Q(),UPP=V(0,1,0),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
 let hallY=0
 let D3=null,ljud=null,small=null,smallT=0,luftT=0,auto=false,kamQ=Q(),kamNy=true,varnT=0,err=V(),paket=null,pakT=0,hud=null,senKr=0,fp=false
 const axlar=(q=J.q)=>{fram.set(0,0,-1).applyQuaternion(q);upp.set(0,1,0).applyQuaternion(q);hog.set(1,0,0).applyQuaternion(q)}
 const riktning=()=>{fram.set(0,0,-1).applyQuaternion(J.q);return atan2(fram.z,fram.x)}
 // marken (eller vägen, bron) under planet
 const golv=(x,z,y)=>max(heightAt(D,x,z),globalThis.KVfoot?.(x,z,y)??-1e9)
 const hem=()=>{J.x=HEM[0];J.z=HEM[1];J.y=heightAt(D,J.x,J.z)+.06;J.v.set(0,0,0);J.gas=J.eb=0;J.mark=true;J.r=[0,0,0];J.hjul=1;staller(HEM[2],1)}
 // planet står på marken: luta efter den. k = hur snabbt
 function staller(a,k){const c=cos(a),s=sin(a),h=(f,r)=>heightAt(D,J.x+c*f-s*r,J.z+s*f+c*r)
  q1.setFromEuler(new T.Euler(atan2(h(3.4,0)-h(-1.2,0),4.6),-a-PI/2,atan2(h(0,1.4)-h(0,-1.4),2.8),'YXZ'));k>=1?J.q.copy(q1):J.q.slerp(q1,k)}
 hem()

 // ------------------------------------------------------------------ flygningen (bara hos den som sitter i)
 function flyg(dt){
  const K=globalThis.keys||{},n=(...l)=>l.some(k=>K[k])?1:0
  const nos=n('ArrowDown','Space')-n('ArrowUp'),rull=n('KeyE','ArrowRight')-n('KeyQ','ArrowLeft'),svang=n('KeyD')-n('KeyA'),bk=n('ShiftLeft','ShiftRight')
  J.gas=klamp(J.gas+(n('KeyW')-n('KeyS'))*dt*.75,0,1);if(bk)J.gas=min(1,J.gas+dt*2);J.eb+=((bk&&J.gas>.6?1:0)-J.eb)*(1-exp(-dt*7))
  axlar();let s=J.v.length(),k=klamp(s/80,0,1);const broms=n('KeyS')&&J.gas<=0
  const kraft=J.gas*45+J.eb*106,g=golv(J.x,J.z,J.y+1)+.06
  if(J.mark){
   let fart=J.v.dot(fram);fart+=(kraft-.00139*fart*abs(fart)-9.81*fram.y*.5)*dt;const stopp=(broms?16:J.gas>.02?.4:2.2)*dt;fart=abs(fart)<stopp&&kraft<3?0:fart-Math.sign(fart)*stopp
   const a=riktning()+(svang||rull)*dt*klamp(fart/7,-1,1)*(1.15-klamp(fart/90,0,.8))
   const c=cos(a),z0=J.z,x0=J.x,y0=J.y;J.x+=c*fart*dt;J.z+=sin(a)*fart*dt
   for(const [f,r] of [[7,0],[0,0],[-3.5,4],[-3.5,-4],[-6,0]]){const x=J.x+c*f-sin(a)*r,z=J.z+sin(a)*f+c*r
    if(globalThis.KVsolid?.(x,z,J.y+2)){if(abs(fart)>12)return krasch('Du kraschade');J.x=x0;J.z=z0;fart=0;break}}
   if(wet(J.x,J.z)&&golv(J.x,J.z,J.y+1)<.4)return krasch('Planet hamnade i sjön')
   const ny=golv(J.x,J.z,J.y+1)+.06
   J.v.set(c*fart,(ny-y0)/max(dt,.001),sin(a)*fart);J.r=[nos*.6*k,rull*.5*k,svang*.6]
   if(fart>52&&(nos>0||fart>95)||J.y-ny>1.2){   // lyfter
    J.mark=false;luftT=0;J.v.y=max(J.v.y,2.5);staller(a,.5);J.q.multiply(q1.setFromAxisAngle(X,.09));J.y=max(J.y,ny)+.12
   }else{J.y=ny;staller(a,1-exp(-dt*9))}
  }else{
   luftT+=dt
   const bank=atan2(-hog.y,upp.y),plan=1-min(1,abs(fram.y)*1.05),lyft=min(1,(s/64)**2)
   let mr=rull*2.7
   if(rull)auto=false;else if(svang){auto=true;mr=klamp((svang*.95-bank)*2.6,-1.9,1.9)}
   else if(auto||abs(bank)<.3){mr=klamp(-bank*2.4,-1.7,1.7);if(abs(bank)<.02)auto=false}   // rätar upp sig efter A och D. Lutar man med Q och E ligger lutningen kvar
   if(!auto||nos)hallY=fram.y
   const mal=[nos*1.25*k-(1-lyft)*.35,mr*k,svang*.1*k]
   const m=1-exp(-dt*6);for(let i=0;i<3;i++)J.r[i]+=(mal[i]-J.r[i])*m
   J.q.multiply(q1.setFromAxisAngle(X,J.r[0]*dt)).multiply(q1.setFromAxisAngle(Z,-J.r[1]*dt)).multiply(q1.setFromAxisAngle(Y,-J.r[2]*dt))
   J.q.premultiply(q1.setFromAxisAngle(UPP,-sin(bank)*plan*(auto?.62:.42)*k*dt)).normalize()   // lutar planet svänger det
   if(auto&&!nos&&abs(fram.y)<.9){t1.crossVectors(fram,UPP).normalize();J.q.premultiply(q1.setFromAxisAngle(t1,klamp((hallY-fram.y)*3,-.7,.7)*k*dt)).normalize()}   // A och D behåller nosens höjd i svängen
   axlar();s=max(0,s+(kraft-.00139*s*s-(broms?24:0)-9.81*fram.y*1.1)*dt)
   J.v.lerp(t1.copy(fram).multiplyScalar(s),1-exp(-dt*3.4));if(J.v.lengthSq()>.01)J.v.setLength(s);J.v.y-=(1-lyft)*48*dt
   // utanför kartan vänder planet hem, och det finns ett tak
   const ut=max(-4629-J.x,J.x-3520,-5890-J.z,J.z-5830)
   if(ut>700&&performance.now()>varnT){varnT=performance.now()+6000;notify('Du lämnar kartan · vänd om')}
   if(ut>1500){const vill=atan2(-J.z,-J.x),d=atan2(sin(vill-riktning()),cos(vill-riktning()));J.q.premultiply(q1.setFromAxisAngle(UPP,-klamp(d,-1,1)*1.1*dt));J.v.applyQuaternion(q1)}
   if(J.y>2600&&J.v.y>0)J.v.y*=exp(-dt*3)
   J.x+=J.v.x*dt;J.y+=J.v.y*dt;J.z+=J.v.z*dt
   for(const [f,r] of [[7,0],[0,0],[-3.7,4],[-3.7,-4]]){const x=J.x+fram.x*f+hog.x*r,y=J.y+2.2+fram.y*f+hog.y*r,z=J.z+fram.z*f+hog.z*r
    if(luftT>.4&&globalThis.KVsolid?.(x,z,y))return krasch('Du kraschade')
    if(r&&y<heightAt(D,x,z)+.3)return krasch('Vingen tog i marken')}
   const h=golv(J.x,J.z,J.y+3)+.06
   if(J.y<=h){
    const sjunk=-J.v.y
    if(wet(J.x,J.z)&&h<.5)return krasch('Planet hamnade i sjön')
    if(sjunk>11||upp.y<.86||fram.y<-.22)return krasch(sjunk>11?'För hård landning':'Du kraschade')
    J.y=h;J.mark=true;J.v.y=0;if(luftT>4)notify('Landat · S bromsar, F kliver ur')
   }
  }
 }
 function krasch(varfor){
  J.kr=[Math.round(clock()),J.x,J.y,J.z];P.jet=null;const x=J.x,z=J.z;smalla(J.kr);hem();J.vem=null;J.ts=Math.round(clock());J.jag=true
  P.vx=P.vz=0;P.eye=false;P.x=x;P.z=z;const q=walk(x,z)||walk(x+6,z)||walk(x,z+6);if(q)Object.assign(P,q);die(varfor)
 }

 // Oskar 0.230: träffat av en missil (rpg.js). mitt = jag sköt. Piloten störtar själv, ett tomt plan ställs hem av den som sköt
 function sprang(mitt){if(J.vem==='jag')return krasch('Nedskjuten');if(J.vem||J.flak||!mitt)return;J.kr=[Math.round(clock()),J.x,J.y,J.z];smalla(J.kr);hem();J.jag=true;J.ts=Math.round(max(clock(),J.ts+1))}

 // ------------------------------------------------------------------ kliva i och ur
 const dorr=()=>{const a=riktning();return [J.x+cos(a)*3+sin(a)*1.9,J.z+sin(a)*3-cos(a)*1.9]}   // vänster sida av cockpit
 const nara=()=>!J.flak&&!!P.park&&!P.jet&&!J.vem&&!P.foot&&!P.loan?.ride&&!P.swim&&!(P.knock>0)&&J.v.lengthSq()<4&&J.mark&&hypot(P.x-dorr()[0],P.z-dorr()[1])<4.2&&abs(heightAt(D,P.x,P.z)-J.y)<4
 const LABEL='Kliv i planet'
 function kliv(){if(!nara())return
  if(!globalThis.KVachHas?.('alla'))return notify('🔒 För att låsa upp jetplanet behöver du få achievementet The Completionist')   // William 0.238
  P.jet=true;J.vem='jag';J.jag=true;J.ts=Math.round(clock());J.gas=J.eb=0;J.v.set(0,0,0);auto=false;kamNy=true;paket=null
  Object.assign(P,{walkV:0,sideV:0,jumpY:0,jumpV:0,camA:0,look:0,emote:null,eye:false,level:0,roadId:-1})
  notify('Håll W och Skift · Pil ner lyfter')}
 function ur(){
  if(!J.mark||J.v.length()>4){notify(J.mark?'Stanna först':'Landa först');return}
  const a=riktning(),x=J.x+cos(a)*5.2+sin(a)*3,z=J.z+sin(a)*5.2-cos(a)*3,q=walk(x,z)||walk(J.x,J.z+7)||walk(J.x+7,J.z)
  P.jet=null;J.vem=null;J.gas=J.eb=0;J.v.set(0,0,0);J.r=[0,0,0];J.ts=Math.round(clock());P.vx=P.vz=0;P.eye=false;P.camA=0;P.a=a+PI*.75
  if(q)Object.assign(P,q);else{P.x=x;P.z=z}
 }
 // spelets egen klocka: gubben följer med planet, så att världen runt om laddas
 function folj(){if(!P.jet)return;P.x=J.x;P.z=J.z;P.a=riktning();P.vx=J.v.x;P.vz=J.v.z;P.level=0;P.jumpY=0;P.walkV=P.sideV=0;P.roofOn=null}
 // trafiken ska inte bromsa för ett plan uppe i luften
 const trafikP=()=>P.jet&&J.y-heightAt(D,J.x,J.z)>6?Object.assign(Object.create(P),{x:P.x,z:P.z+400,park:null}):P

 // ------------------------------------------------------------------ nätet
 const r3=v=>Math.round(v*1000)/1000
 const net=()=>J.ts&&(J.jag||!J.vem)?[J.ts,J.vem==='jag'?1:0,...[J.x,J.y,J.z,J.q.x,J.q.y,J.q.z,J.q.w,...(paus?[0,0,0,J.gas,J.eb,0,0,0]:[J.v.x,J.v.y,J.v.z,J.gas,J.eb,...J.r])].map(r3),J.mark?1:0,...(J.kr||[0,0,0,0]).map(r3)]:0
 function tvatta(l){if(!Array.isArray(l)||l.length!==22||!l.every(v=>Number.isFinite(+v)))return 0
  const G=[[0,clock()+4000],[0,1],[-2e4,2e4],[-60,4e3],[-2e4,2e4],[-1,1],[-1,1],[-1,1],[-1,1],[-600,600],[-600,600],[-600,600],[0,1],[0,1],[-3,3],[-3,3],[-3,3],[0,1],[0,1e14],[-2e4,2e4],[-60,4e3],[-2e4,2e4]]
  return l.map((v,i)=>klamp(+v,...G[i]))}
 // från en annan spelare (id): senaste ts vinner
 let sett=0,fran=null
 function in_(l,alder,id){
  if(!l)return
  if(l[18]>senKr){if(senKr||clock()-l[18]<4000)smalla(l.slice(18));senKr=l[18]}
  if(l[0]<J.ts||l[0]===J.ts&&(J.jag||!l[1]))return
  if(l[0]>J.ts&&J.vem==='jag'){P.jet=null;J.vem=null;const q=walk(...dorr());if(q)Object.assign(P,q);notify('Någon annan hann före')}
  J.jag=false;J.ts=l[0];J.vem=l[1]?id:null;if(l[1]){fran=id;sett=performance.now()}
  if(paket&&paket.join()===l.join())return
  const nyT=performance.now()-alder*1000
  if(paket&&l[1]){gissa(t1);err.set(J.x,J.y,J.z);paket=l;pakT=nyT;gissa(t1);err.sub(t1);if(err.length()>160)err.set(0,0,0)}else{paket=l;pakT=nyT;err.set(0,0,0)}
 }
 const gissa=ut=>{const a=paket[1]?klamp((performance.now()-pakT)/1000,0,1):0;return ut.set(paket[2]+paket[9]*a,paket[3]+paket[10]*a,paket[4]+paket[11]*a)}
 function annans(dt){
  if(!paket)return
  if(J.vem&&performance.now()-sett>9000){J.vem=null;paket=null;hem();J.ts++;return}   // piloten försvann ur spelet: planet står hemma igen
  gissa(t1);err.multiplyScalar(exp(-dt*7));J.x=t1.x+err.x;J.y=t1.y+err.y;J.z=t1.z+err.z;J.v.set(paket[9],paket[10],paket[11]);J.gas=paket[12];J.eb=paket[13];for(let i=0;i<3;i++)J.r[i]+=(paket[14+i]-J.r[i])*(1-exp(-dt*12));J.mark=!!paket[17]
  const a=paket[1]?klamp((performance.now()-pakT)/1000,0,.5):0;q2.set(paket[5],paket[6],paket[7],paket[8]).normalize()
  if(!J.mark)q2.multiply(q1.setFromAxisAngle(X,paket[14]*a)).multiply(q1.setFromAxisAngle(Z,-paket[15]*a))
  J.q.slerp(q2,paket[1]?1-exp(-dt*18):1)
 }

 // ------------------------------------------------------------------ modellen
 function bygg(scene){
  const C=new T.Color(),av=(t,A)=>new A(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer),LYS=new Set(['skarm','skarm2','tick','lampr','lampg','head'])
  const mt={d:new T.MeshPhongMaterial({vertexColors:true,shininess:34,specular:0x39424a,side:T.DoubleSide}),l:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),g:new T.MeshPhongMaterial({color:0x9cc0d2,transparent:true,opacity:.24,depthWrite:false,shininess:120,specular:0xaabbcc,side:T.DoubleSide})}
  const m=new T.Group(),del={},LED={huv:[0,2.75,-1.7],nosvinge_v:[-1.1,2.56,-1.65],nosvinge_h:[1.1,2.56,-1.65],roder_inre_v:[-2,2.3,3.98],roder_yttre_v:[-3.3,2.25,3.98],roder_inre_h:[2,2.3,3.98],roder_yttre_h:[3.3,2.25,3.98],sidoroder:[0,3.5,5.25],spak:[0,1.87,-3.42],stall_fram:[0,1.6,-3.2],stall_v:[-1,1.6,1.1],stall_h:[1,1.6,1.1]}
  for(const [namn,farger] of Object.entries(PLAN.delar)){
   const o={},p=LED[namn]||[0,0,0],G=new T.Group();G.name=namn;G.position.set(...p)
   for(const [k,[A,B]] of Object.entries(farger)){const v=av(A,Int16Array),ix=av(B,Uint16Array),F=ix.length/3,N=[],L=Array.from({length:v.length/3},()=>[]),u=o[k==='glass'?'g':LYS.has(k)?'l':'d']??={p:[],n:[],c:[]};C.set(PLAN.colors[k])
    const e=t1,f1=V(),f2=V();for(let f=0;f<F;f++){const [a,b,c]=[0,1,2].map(i=>ix[f*3+i]*3);f1.set(v[b]-v[a],v[b+1]-v[a+1],v[b+2]-v[a+2]);f2.set(v[c]-v[a],v[c+1]-v[a+1],v[c+2]-v[a+2]);const n=f1.clone().cross(f2);N.push([n,n.length()||1]);for(const i of [a,b,c])L[i/3].push(f)}
    for(let f=0;f<F;f++)for(let j=0;j<3;j++){const i=ix[f*3+j];e.set(0,0,0);for(const g of L[i])if(N[g][0].dot(N[f][0])/(N[g][1]*N[f][1])>.8)e.add(N[g][0]);e.normalize()
     u.p.push(v[i*3]*.001-p[0],v[i*3+1]*.001-p[1],v[i*3+2]*.001-p[2]);u.n.push(e.x,e.y,e.z);u.c.push(C.r,C.g,C.b)}}
   for(const n in o){const g=new T.BufferGeometry();for(const [t,k] of [['position','p'],['normal','n'],['color','c']])g.setAttribute(t,new T.Float32BufferAttribute(o[n][k],3));g.computeBoundingSphere()
    const q=new T.Mesh(g,mt[n]);q.castShadow=n==='d';q.receiveShadow=n==='d';if(n==='g')q.renderOrder=3;G.add(q)}
   del[namn]=G;m.add(G)}
  // elden ur motorn
  const eld=[];for(const [r,l,c,o] of [[.40,3.4,0xff7a22,.55],[.27,2.4,0xffd9a0,.8],[.15,1.5,0x9cc4ff,.9]]){const g=new T.ConeGeometry(r,l,18,1,true);g.rotateX(PI/2);g.translate(0,0,l/2);const q=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}));q.position.set(0,2.24,6.7);q.visible=false;m.add(q);eld.push(q)}
  m.userData.ingenSno=true;scene.add(m);D3={m,del,eld,pilot:null,scene}
 }
 function rita(dt,scene){
  if(!D3)bygg(scene)
  const {m,del,eld}=D3,nar=hypot(P.x-J.x,P.z-J.z)<9||narAnnan>performance.now(),h=J.y-heightAt(D,J.x,J.z)
  m.position.set(J.x,J.y,J.z);m.quaternion.copy(J.q);m.visible=true
  J.huv+=((!J.vem&&!J.flak&&J.mark&&nar?1:0)-J.huv)*(1-exp(-dt*3));J.hjul+=((h<(J.v.y>0?12:45)?1:0)-J.hjul)*(1-exp(-dt*2.6))
  const w=J.hjul>.97?1:J.hjul,[n,ru,g]=J.r
  del.huv.rotation.x=J.huv*.75
  for(const [k,s] of [['v',-1],['h',1]]){del['nosvinge_'+k].rotation.x=n*.22;for(const d of ['inre','yttre'])del['roder_'+d+'_'+k].rotation.x=klamp(-n*.2-s*ru*.11,-.5,.5);del['stall_'+k].rotation.x=(1-w)*1.4}
  del.sidoroder.rotation.y=g*.5;del.spak.rotation.set(-n*.15,0,-ru*.08);del.stall_fram.rotation.x=(1-w)*-1.4
  for(const k of ['stall_v','stall_h','stall_fram']){del[k].visible=w>.12;del[k].scale.setScalar(.35+.65*w)}
  const f=J.vem?J.eb*.95+max(0,J.gas-.75)*.6:0;eld.forEach((q,i)=>{q.visible=f>.03;const d=.9+Math.random()*.2;q.scale.set(.75+f*.3,.75+f*.3,max(.05,f*(1.15+i*.1)*d))})
  // piloten: samma kläder som spelaren har
  if(!D3.pilot&&globalThis.KVD?.parts?.person&&globalThis.KVdressable&&J.vem){const p=D3.pilot=globalThis.KVdressable(KVD.parts.person(m));for(const [hip,knee] of p.legs){hip.rotation.x=-1.42;knee.rotation.x=1.05}for(const v of p.arms){const [arm,fore]=typeof v[1]==='number'?[v[0],v[2]]:v;arm.rotation.set(-.75,0,0);fore.rotation.set(-.65,0,0)}
   p.g.scale.setScalar(.88);p.g.position.set(0,2.27-.874*.88,-2.62);p.g.rotation.set(0,PI,0);p.g.traverse(o=>{o.castShadow=false})}
  if(D3.pilot){D3.pilot.g.visible=!!J.vem&&!(P.jet&&fp);if(J.vem)D3.pilot.dress((P.jet?P.style:klader)||globalThis.KVOUTFIT)}
 }
 let narAnnan=0,klader=null
 // smällen vid en krasch. l = [när, x, y, z]
 function smalla(l){
  if(l[0]<=smallT)return;smallT=senKr=max(senKr,l[0]);const s=globalThis.KVscene;if(!s)return
  if(small)s.remove(small.g);const g=new T.Group(),b=[];g.position.set(l[1],l[2]+1,l[3])
  for(let i=0;i<26;i++){const rok=i>13,q=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:rok?[0x26262a,0x3a3a3e][i%2]:[0xffb030,0xff6a1a,0xffe08a][i%3],transparent:true,depthWrite:false}));const a=Math.random()*2*PI;b.push([q,V(cos(a)*(2+Math.random()*9),3+Math.random()*(rok?9:12),sin(a)*(2+Math.random()*9)),1.2+Math.random()*2.4,rok?4.5:1.5]);g.add(q)}
  s.add(g);small={g,b,t:0}
  const S=globalThis.sound;if(S?.ac&&S.out){const ac=S.ac,d=camAvst(l[1],l[2],l[3]),n=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime+min(3,d/340);n.buffer=brus(ac);f.type='lowpass';f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(90,t+2);v.gain.setValueAtTime(.0001,ac.currentTime);v.gain.setValueAtTime(.9/(1+(d/140)**2),t);v.gain.exponentialRampToValueAtTime(.0005,t+2.6);n.connect(f).connect(v).connect(S.out);n.start(t);n.stop(t+2.7)}
 }
 function smallTick(dt,scene){if(!small)return;small.t+=dt;let kvar=false;for(const [q,v,r,l] of small.b){const u=small.t/l;q.visible=u<1;if(u>=1)continue;kvar=true;q.position.addScaledVector(v,dt*(1-u));q.scale.setScalar(r*(.5+u*2.2));q.material.opacity=(1-u)*.85}if(!kvar){scene.remove(small.g);small=null}}

 // ------------------------------------------------------------------ ljudet: hörs för alla, svagare ju längre bort
 let kam=null,brusB=null;const camAvst=(x,y,z)=>kam?hypot(kam.position.x-x,kam.position.y-y,kam.position.z-z):50
 function brus(ac){if(!brusB){brusB=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=brusB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return brusB}
 let varv=0,ebk=false,latT=0,sagT=0
 function lat(menu){
  const S=globalThis.sound,ac=S?.ac;if(!ac||!S.out||!J.vem&&!ljud)return
  if(!ljud){ljud=jetljud(ac,S.out);varv=P.jet&&J.mark?0:.4+J.gas*.6}
  const nu=performance.now(),dt=min(.1,(nu-latT)/1000);latT=nu
  const mal=J.vem?.3+J.gas*.7:0;varv+=(mal-varv)*(1-exp(-dt*(J.vem?1.5:.55)));if(!J.vem&&varv<.012)varv=0   // turbinen varvar upp och ner i sin egen takt
  const d=P.jet?0:camAvst(J.x,J.y,J.z),paus_=menu||globalThis.playing===false
  let bak=.5;if(!P.jet&&kam){axlar();t1.set(kam.position.x-J.x,kam.position.y-J.y,kam.position.z-J.z).normalize();bak=.5-.5*t1.dot(fram)}   // 1 = man står bakom planet, 0 = framför
  const e=J.vem?J.eb:0;if(!ebk&&e>.35){ebk=true;if(!paus_&&nu-sagT>900){sagT=nu;ljud.tand()}}else if(e<.12)ebk=false
  ljud.satt({varv,gas:J.vem?J.gas:0,eb:e,fart:J.v.length(),d,bak,inne:!!P.jet&&fp,egen:!!P.jet,pa:!paus_&&varv>0})
 }

 // ------------------------------------------------------------------ kameran och mätarna
 function kamera(cam,scene){
  kam=cam;if(!P.jet){if(cam.far!==1300){cam.far=1300;kamNy=true}if(hud)hud.hidden=true;return}
  const s=J.v.length(),h=max(0,J.y-heightAt(D,J.x,J.z));axlar()
  if(!P.dragging){const k=exp(-kamDt*2);P.camA=(P.camA||0)*k;P.look=(P.look||0)*k}   // kameran glider tillbaka bakom planet
  if(fp){cam.position.set(0,3.06,-2.66).applyQuaternion(J.q).add(t1.set(J.x,J.y,J.z));cam.quaternion.copy(J.q).multiply(q1.setFromAxisAngle(Y,-klamp(P.camA||0,-2.2,2.2))).multiply(q2.setFromAxisAngle(X,-(P.look||0)*1.6));cam.fov=74+s*.02;cam.near=.08}
  else{
   if(kamNy)kamQ.copy(J.q);kamQ.slerp(J.q,1-exp(-kamDt*5.5))
   q2.copy(kamQ).multiply(q1.setFromAxisAngle(Y,-(P.camA||0))).multiply(q1.setFromAxisAngle(X,-.13-(P.look||0)*1.5))
   cam.position.set(0,1.2,17.5+s*.012).applyQuaternion(q2).add(t1.set(J.x,J.y+2.2,J.z));const g=heightAt(D,cam.position.x,cam.position.z)+1.3;if(cam.position.y<g)cam.position.y=g
   cam.quaternion.copy(q2);cam.fov=60+min(22,s*.066)}
  kamNy=false;if(J.eb>.1||s>250){const k=(J.eb*.0016+s*.000004);cam.rotateX((Math.random()-.5)*k);cam.rotateY((Math.random()-.5)*k)}
  const u=min(1,h/260);cam.far=1300+u*7700;scene.fog.density=.0031*(1-u)+.00024*u
  if(!hud){hud=document.createElement('div');hud.style.cssText='position:fixed;left:50%;bottom:66px;transform:translateX(-50%);display:flex;gap:26px;padding:10px 22px;border-radius:12px;background:#0d1a22b8;color:#dff6e6;font:700 13px system-ui,Arial;letter-spacing:.06em;text-align:center;pointer-events:none;z-index:6';hud.innerHTML=['KM/H','HÖJD M','GAS'].map(t=>'<div style="min-width:74px"><b style="display:block;font-size:26px;letter-spacing:0"></b>'+t+'</div>').join('');document.body.append(hud)}
  hud.hidden=false;hud.style.display='flex';const b=hud.querySelectorAll('b');b[0].textContent=Math.round(s*3.6);b[1].textContent=Math.round(h);b[2].textContent=J.eb>.4?'EBK':Math.round(J.gas*100)+'%'
 }
 let kamDt=.016,paus=false   // paus: piloten är i menyn och planet står still
 function frame(menu,dt,scene){
  dt=min(dt,.1);kamDt=dt;fp=!!P.jet&&!!P.eye;paus=!!menu
  if(P.jet&&!menu){for(let t=dt;t>1e-5&&P.jet;t-=1/60)flyg(min(t,1/60));folj()}else if(!J.jag&&!J.flak)annans(dt)
  rita(dt,scene);smallTick(dt,scene);lat(menu)
  if(hud&&(menu||!P.jet)){hud.hidden=true;hud.style.display='none'}
 }
 // Kevin 0.198: planet på en Mälaren XL. Det är samma plan, det följer bara flaket (lastRita i world.js räknar ut var det är).
 // HJUL = hur långt framför planets mitt hjulens mitt är. flak(null) = inget flak har planet längre
 const HJUL=1.05;let flakTs=0
 function flak(p,q){
  if(!p){if(!J.flak)return;J.flak=false;if(J.ts===flakTs){J.ts++;J.jag=true;ner(riktning())}return}
  if(J.vem)return   // någon hann sätta sig i det
  if(!J.flak){J.flak=true;flakTs=J.ts}else if(J.ts!==flakTs)flakTs=J.ts
  t1.set(0,0,HJUL).applyQuaternion(q).add(p);J.x=t1.x;J.y=t1.y;J.z=t1.z;J.q.copy(q);J.v.set(0,0,0);J.gas=J.eb=0;J.r=[0,0,0];J.mark=true
  if(D3){D3.m.position.copy(t1);D3.m.quaternion.copy(q)}
 }
 function ner(a){J.v.set(0,0,0);J.gas=J.eb=0;J.r=[0,0,0];J.mark=true;J.hjul=1;J.y=golv(J.x,J.z,heightAt(D,J.x,J.z)+1)+.06;staller(a,1)}
 // ställ ner planet på marken med hjulens mitt i x,z
 function stall(x,z,a){J.flak=false;J.x=x-cos(a)*HJUL;J.z=z-sin(a)*HJUL;ner(a);J.vem=null;J.jag=true;J.ts=flakTs=Math.round(max(clock(),J.ts+1))}
 // de andras lägen, en gång per spelare och bildruta. f = var gubben står (för huven), ou = kläderna
 const annan=(l,alder,id,f,ou)=>{in_(l,alder,id);if(J.vem===id)klader=ou;if(f&&hypot(f[0]-J.x,f[2]-J.z)<9)narAnnan=performance.now()+400}
 return {J,LABEL,sprang,label:()=>P.jet?(J.mark&&J.v.length()<4?'Kliv ur planet':''):nara()?LABEL:'',kliv,ur,folj,trafikP,net,tvatta,annan,frame,kamera,sitter:id=>J.vem===id,
  // Kevin 0.208: en likadan modell till militärkonvojens släp (konvoj.js)
  kopia(){if(!D3)bygg(globalThis.KVscene);const g=new T.Group();for(const k of Object.values(D3.del)){const c=k.clone(true);c.rotation.set(0,0,0);c.scale.setScalar(1);c.visible=true;g.add(c)}return g},
  flak,stall,kan:()=>J.vem||J.flak||!J.mark||J.v.lengthSq()>1?null:{x:J.x+cos(riktning())*HJUL,z:J.z+sin(riktning())*HJUL,a:riktning()},
  lada:()=>J.vem||J.flak||J.y-heightAt(D,J.x,J.z)>2?null:{x:J.x,z:J.z,a:riktning(),L:6.3,W:.85,h:3,vx:0,vz:0}}
}

// ------------------------------------------------------------------ Kevin 0.178: jetmotorns ljud i lager
// muller + dån + sprak (efterbrännkammaren) + turbinens vin + väsande luft + fartvind. Allt räknas fram, inga ljudfiler
export function jetljud(ac,mal){
 const R=ac.sampleRate,nod=(k,o={})=>{const n=ac['create'+k]();for(const q in o)n[q]?.setValueAtTime?n[q].value=o[q]:n[q]=o[q];return n}
 // brus som går runt utan skarv. typ 0: rosa, 1: brunt, 2: sprak (korta stötvågor med brant framkant)
 const buffer=(typ,sek)=>{const N=R*sek|0,X=R*.25|0,b=ac.createBuffer(2,N,R)
  for(let c=0;c<2;c++){const l=new Float32Array(N+X);let a0=0,a1=0,a2=0,v=0
   if(typ===2){for(let i=0;i<N;){i+=1+(-Math.log(1-Math.random())*R/70|0);const st=.25+Math.random()**3*.9,n=R*(.002+Math.random()*.007)|0;for(let k=0;k<n&&i+k<N+X;k++)l[i+k]+=st*(1-k*2.1/n)*Math.exp(-k*2/n)}}
   else for(let i=0;i<N+X;i++){const w=Math.random()*2-1;if(typ===1){v=(v+.02*w)/1.02;l[i]=v*3.4}else{a0=.99765*a0+w*.099;a1=.963*a1+w*.2965;a2=.57*a2+w*1.0527;l[i]=(a0+a1+a2+w*.1848)*.17}}
   const u=b.getChannelData(c);for(let i=0;i<N;i++)u[i]=l[i];for(let i=0;i<X;i++){const k=i/X;u[i]=l[i]*Math.sqrt(k)+l[N+i]*Math.sqrt(1-k)}}
  return b}
 const rosa=buffer(0,5),brun=buffer(1,7),sprak=buffer(2,6),spela=b=>{const n=nod('BufferSource',{buffer:b,loop:true});n.start(0,Math.random()*b.duration);return n}
 const kurva=new Float32Array(1025);for(let i=0;i<1025;i++)kurva[i]=Math.tanh((i/512-1)*2.2)/Math.tanh(2.2)
 const motor=nod('Gain'),forst=nod('Gain',{gain:.9}),matt=nod('WaveShaper',{curve:kurva}),dov=nod('BiquadFilter',{type:'lowpass',frequency:18000,Q:.4}),fordroj=ac.createDelay(4)
 const ut=nod('Gain',{gain:0}),kn=nod('DynamicsCompressor',{threshold:-14,ratio:5,attack:.004,release:.18})
 forst.connect(matt).connect(motor);motor.connect(fordroj).connect(dov).connect(ut).connect(kn).connect(mal)
 const lager=(b,typ,f,Q,till=forst)=>{const n=spela(b),q=nod('BiquadFilter',{type:typ,frequency:f,Q}),g=nod('Gain',{gain:0});n.connect(q).connect(g).connect(till);return {n,q,g}}
 const muller=lager(brun,'lowpass',110,.8),dan=lager(rosa,'lowpass',500,.5),krasp=lager(rosa,'bandpass',900,.6),stot=lager(sprak,'lowpass',2600,.4),vas=lager(rosa,'highpass',3200,.4,motor)
 // dånet fladdrar lite, som en riktig jetstråle
 const flad=nod('Gain',{gain:0}),fl=nod('BiquadFilter',{type:'lowpass',frequency:9});spela(brun).connect(fl).connect(flad);flad.connect(dan.g.gain)
 // turbinen: fläktens ton med övertoner och en ljusare kompressor, lätt ostämda mot varandra
 const vin=nod('Gain',{gain:0}),vf=nod('BiquadFilter',{type:'lowpass',frequency:5200,Q:.3});vin.connect(vf).connect(motor)
 const toner=[[1,.5,'triangle'],[1.007,.34,'triangle'],[2.01,.2,'sine'],[2.76,.24,'sine'],[2.785,.16,'sine'],[.5,.22,'sine']].map(([m,g,type])=>{const o=nod('Oscillator',{type}),v=nod('Gain',{gain:g});o.connect(v).connect(vin);o.start();return [o,m]})
 const dallr=nod('Gain',{gain:0}),dl=nod('BiquadFilter',{type:'lowpass',frequency:5});spela(brun).connect(dl).connect(dallr);for(const [o] of toner)dallr.connect(o.detune)
 const vind=lager(rosa,'bandpass',700,.5,ut)   // fartvinden, hörs bara i och nära planet
 let sistD=-1
 return {
  satt({varv:n,gas,eb,fart,d,bak,inne,egen,pa},t=ac.currentTime){
   const s=(p,x,k=.09)=>p.setTargetAtTime(x,t,k),n2=n*n,nar=1/(1+(d/170)**2),v=min(1,fart/330)
   s(muller.g.gain,(.2*n+.5*n2+eb*.8)*(.55+bak*.6));s(muller.q.frequency,75+n*80+eb*70)
   s(dan.g.gain,(.10*n+.62*n2+eb*.7)*(.4+bak*.8));s(dan.q.frequency,260+n2*750+eb*650);s(flad.gain,(.25*n2+eb*.5)*1.2)
   s(krasp.g.gain,(.09*n+.40*n2+eb*.5)*(.5+bak*.6));s(krasp.q.frequency,600+n*700+eb*250)
   s(stot.g.gain,(max(0,n-.75)*.35+eb*1.15)*(.35+bak*.85));s(stot.q.frequency,1500+eb*2200)
   s(vas.g.gain,(.09*n+.2*n2+eb*.14)*(egen?.6:1));s(vas.q.frequency,2600+n*1400)
   s(vin.gain,n<.01?0:(.030+.045*n)*(1-eb*.45)*(1.35-bak*.75)*(egen?.75:1));s(dallr.gain,22);s(vf.frequency,inne?2600:5200)
   const f=180+n*1050;for(const [o,m] of toner)s(o.frequency,f*m,.12)
   s(vind.g.gain,egen?v*v*(inne?.4:.3):0);s(vind.q.frequency,380+v*900)
   s(dov.frequency,inne?750+eb*250:max(260,17000/(1+(d/210)**1.25)))   // långt bort hörs bara mullret
   const lag=min(3.6,d/340);if(sistD<0||abs(d-sistD)>140)fordroj.delayTime.cancelScheduledValues(t),fordroj.delayTime.setValueAtTime(lag,t);else s(fordroj.delayTime,lag,.12);sistD=d   // ljudet hinner ikapp: tonen sjunker när planet flyger förbi
   s(ut.gain,pa?(inne?.34:egen?.38:.72*nar):0,pa?.12:.05)
  },
  // smällen när efterbrännkammaren tänds
  tand(t=ac.currentTime+.01){
   const o=nod('Oscillator',{type:'sine'}),g=nod('Gain',{gain:0}),b=nod('BufferSource',{buffer:brun}),q=nod('BiquadFilter',{type:'lowpass',frequency:900}),h=nod('Gain',{gain:0})
   o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(34,t+.35);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.6)
   q.frequency.setValueAtTime(1600,t);q.frequency.exponentialRampToValueAtTime(140,t+.5);h.gain.setValueAtTime(.0001,t);h.gain.exponentialRampToValueAtTime(1.5,t+.03);h.gain.exponentialRampToValueAtTime(.001,t+.8)
   o.connect(g).connect(motor);b.connect(q).connect(h).connect(motor);o.start(t);o.stop(t+.7);b.start(t,Math.random()*4);b.stop(t+.9)
  }
 }
}
