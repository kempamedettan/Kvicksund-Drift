// Oskar 0.237: Mannekängen, figuren med rörelser från Mesh2Motion (CC0), som man kan välja på Azitas i stället för den vanliga gubben.
// Dansen (emoten Dansa) är gjord med Kimodo. Kroppen är lådor och klot som på de andra gubbarna (DELAR). Skelettet och rörelserna ligger i m2m.bin, som byggs av bygg-m2m.mjs och
// hämtas först när någon i rummet har valt figuren.
// Figuren sitter på en vanlig gubbe från person() i life.js. Gubbens bitar göms, men lederna finns kvar och ställs som förut:
//  - står, går, springer, hoppar eller dansar gubben spelas figurens egna rörelser
//  - annars (sitter, simmar, slår, håller telefonen, ragdoll …) följer figuren gubbens leder. Det avgörs för varje arm och ben:
//    gang() sparar hur pose() ställde lederna, och en led som någon har ändrat sedan dess följs.
import * as T from './three.js'
import {ansikte,blinka} from './ansikte.js'
const SKALA=.96,TONA=.1,TAU=2*Math.PI   // figurens storlek mot gubben, sekunder att tona mellan rörelserna
// Oskar 0.242: mannekängen går att anpassa lika mycket som den vanliga gubben. Huvudet med hår, keps, glasögon, skägg, smink och
// örhängen är gubbens eget och sätts fast i figurens skelett (faste). Resten är lådor med gubbens mått (r.matt) och klädernas färger.
// Lemmarna: [ben, mitt x,y,z, bredd, höjd, djup, färg, mått, klot], mätt med armarna rakt ut åt sidorna (meter).
// Delarna sitter fast på ett ben var. Ben som slutar på _ finns på båda sidor, måtten gäller vänster (x utåt).
const DELAR=[
 ['upperarm_',.19,1.475,-.065,.17,.17,.19,'trojled','arm',1],['upperarm_',.325,1.485,-.068,.262,.137,.178,'troja','arm'],['lowerarm_',.47,1.482,-.071,.08,.12,.15,'armled','und'],
 ['lowerarm_',.61,1.48,-.07,.235,.123,.139,'underarm','und'],['hand_',.815,1.477,-.062,.165,.123,.142,'hud','',1],
 ['thigh_',.1,.735,.004,.176,.35,.195,'byxa','leg'],['calf_',.1,.528,.012,.15,.1,.168,'byxled','vad'],['calf_',.1,.315,-.008,.152,.345,.168,'byxa','vad'],
 ['foot_',.1,.125,-.03,.13,.07,.14,'byxled','vad'],['foot_',.1,.05,.005,.166,.1,.215,'sko',''],['ball_',.1,.042,.155,.166,.084,.1,'sko','']]
// Överkroppen i skivor: [ben, nederkant, överkant, färg]. Bredd och djup tas ur gubbens form på samma höjd.
const SKIVOR=[['pelvis',.88,.96,'byxa'],['pelvis',.96,1.035,'byxa'],['spine_01',1.02,1.15,'troja'],['spine_02',1.135,1.245,'trojled'],['spine_03',1.22,1.345,'troja'],['spine_03',1.345,1.455,'troja']],BALZ=-.02
// Oskar 0.242: rörelserna från Mesh2Motion fäller överkroppen långt framåt (18° i gång, 41° i jogg och 51° i spring).
// Här står hur många grader ryggen rätas upp, och hur mycket huvudet sedan böjs tillbaka så att blicken är rakt fram.
const RAD=Math.PI/180,RAK={std:10*RAD,ga:13*RAD,jogg:32*RAD,spring:38*RAD,huk:22*RAD},NICK={std:4*RAD,ga:1*RAD,jogg:13*RAD,spring:5*RAD,huk:-38*RAD}
// hur långt figuren kommer på ett varv (två steg) i gång, jogg och spring, i meter. Mätt på fötterna, så att de inte glider
const VARV=[1.3,4.2,4.8],SMYG=1.28   // SMYG = samma sak när figuren duckar
// Oskar: rullningen. tid = sekunder, slut = hur stor del av klippet som spelas (resten är att räta upp sig, det tonas), mark = när
// kullerbyttan är klar (del av klippet), fart = meter i sekunden dit och ut = farten när figuren reser sig
export const RULL={tid:1,slut:.8,mark:.6,fart:5.2,ut:2}
// Så mycket dämpas huvudets och nackens vridning och överkroppens gungning (åt sidan, upp och ner) när figuren går och springer
// axel = hur mycket bröstkorgens och axlarnas vridning och lutning dämpas, arm = hur mycket närmare kroppen armarna hänger när figuren går
const LUGN={head:.5,neck_01:.3,sida:.55,hojd:.4,axel:.6,arm:.45}
const LEMMAR=['upperarm','lowerarm','hand','thigh','calf','foot']
let D=null,hamtar=null
const alla=new WeakMap(),kl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))

// färgerna och måtten läses av den vanliga gubbens bitar, så att alla val på Azitas och i klädaffären gäller här också
function utseende(r){
 const forst=(kind,om=()=>true)=>r.bodyParts.find(q=>q.kind===kind&&!q.plan&&om(q))?.m,hud=r.skinMat.color
 const f=m=>{const c=m&&m.visible?m.material.color:hud;return [c.r,c.g,c.b]},led=([a,b,c])=>[a*.68,b*.68,c*.68]
 const troja=f(forst('a')),underarm=f(forst('u')),byxa=f(forst('l')),sko=f(forst('v',q=>q.s.z>.25&&q.s.y>.05))
 return {troja,trojled:led(troja),underarm,armled:led(underarm),byxa,byxled:led(byxa),sko,hud:[hud.r,hud.g,hud.b]}
}
function kropp(id,F,M){
 const P=[],C=[],I=[],W=[],K=[],lada=new T.BoxGeometry().toNonIndexed().attributes.position,klot=new T.DodecahedronGeometry(.5).attributes.position
 const punkt=(x,y,z,f,b)=>{P.push(x,y,z);C.push(...F[f]);I.push(b,0,0,0);W.push(1,0,0,0)}
 for(const [ben,x,y,z,b,h,d,farg,matt,rund] of DELAR)for(const s of ['l','r']){
  const g=rund?klot:lada,k=M[matt]||1,arm=/arm|hand/.test(ben)   // armarna ligger längs x, benen längs y
  for(let i=0;i<g.count;i++)punkt((s==='r'?-1:1)*x+g.getX(i)*b*(arm?1:k),y+g.getY(i)*h*(arm?k:1),z+g.getZ(i)*d*k,farg,id[ben+s])}
 const ring=y=>{const R=M.R,h=kl(y*SKALA,R[0][0],R.at(-1)[0]);let j=0;while(j<R.length-2&&h>R[j+1][0])j++
  const v=(h-R[j][0])/(R[j+1][0]-R[j][0]);return [1,2,3].map(q=>(R[j][q]+(R[j+1][q]-R[j][q])*v)/SKALA)}
 for(const [ben,y0,y1,farg] of SKIVOR){const A=ring(y0),B=ring(y1)
  for(let i=0;i<lada.count;i++){const upp=lada.getY(i)>0,[w,a,b]=upp?B:A;punkt(lada.getX(i)*2*w,upp?y1:y0,BALZ+(lada.getZ(i)>0?a:-b),farg,id[ben])}}
 for(let i=0;i<lada.count;i++)punkt(lada.getX(i)*.155*M.hals[0],1.48+lada.getY(i)*.17,-.02+lada.getZ(i)*.155*M.hals[1],'hud',id.neck_01)
 const geo=new T.BufferGeometry();for(const [n,a,k] of [['position',P,3],['color',C,3],['skinWeight',W,4]])geo.setAttribute(n,new T.BufferAttribute(new Float32Array(a),k))
 geo.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(I),4));geo.computeVertexNormals();return geo
}
async function hamta(){
 const svar=await fetch('m2m.bin');if(!svar.ok)throw Error('m2m.bin '+svar.status)
 const buf=await svar.arrayBuffer(),hl=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)))
 let o=4+hl;const del=(K,n)=>{const a=new K(buf,o,n);o+=Math.ceil(a.byteLength/4)*4;return a}
 const rutor=h.klipp.reduce((s,k)=>s+k.antal,0),nR=h.ror.length
 const HO=del(Float32Array,rutor*3),KV=del(Int16Array,rutor*nR*4)
 const klipp={};let ruta=0;for(const k of h.klipp){klipp[k.n]={...k,ruta};ruta+=k.antal}
 // vilolägets läge och vridning för varje ben, räknat från figurens fötter
 const n=h.ben.length,id=Object.fromEntries(h.ben.map((b,i)=>[b.n,i])),t=h.ben.map(b=>new T.Vector3(...b.t)),q=h.ben.map(b=>new T.Quaternion(...b.q)),O=[],Q=[]
 h.ben.forEach((b,i)=>{if(b.p<0){O[i]=t[i].clone();Q[i]=q[i].clone()}else{Q[i]=Q[b.p].clone().multiply(q[i]);O[i]=t[i].clone().applyQuaternion(Q[b.p]).add(O[b.p])}})
 // hur varje ben ligger när gubbens led står på noll: armar och ben rakt ned
 const ner=new T.Vector3(0,-1,0),noll=Q.map(x=>x.clone()),rikta=(a,b,...med)=>{const r=new T.Quaternion().setFromUnitVectors(O[b].clone().sub(O[a]).normalize(),ner);for(const i of med)noll[i]=r.clone().multiply(Q[i])}
 for(const s of ['_l','_r']){const [a,u,ha,l,v,f]=LEMMAR.map(x=>id[x+s]);rikta(a,u,a);rikta(u,ha,u,ha);rikta(l,v,l);rikta(v,f,v)}
 D={n,p:h.ben.map(b=>b.p),id,t,q,O,Q,Qi:Q.map(x=>x.clone().invert()),noll,ror:h.ror,nR,HO,KV,klipp,mat:new T.MeshLambertMaterial({vertexColors:true})}
}

// ---------- en bild ur rörelserna ----------
const LQ=[],MQ=[],MO=[],HOFT=new T.Vector3(),vq=new T.Quaternion(),vq2=new T.Quaternion(),vv=new T.Vector3(),EN=new T.Quaternion(),SIDA=new T.Vector3(1,0,0),FRAM=new T.Vector3(0,0,1),vrE=new T.Euler()
const FOTTER=['_l','_r'].flatMap(s=>[['foot'+s,[-.1,.11]],['ball'+s,[.11,.205]]])   // sulornas ändar, z i meter
const TJOCK=[['head',.13],['spine_03',.15],['spine_02',.14],['pelvis',.13],['hand_l',.07],['hand_r',.07],['calf_l',.08],['calf_r',.08]]   // i rullningen: hur nära marken varje ben får komma
let tot=0
// lägger till klippet i blandningen. u = hur långt in, 0 till 1
function blanda(k,u,w){
 if(w<.001)return
 tot+=w;const m=w/tot,f=(u-Math.floor(u))*k.antal,a=Math.floor(f)%k.antal,b=(a+1)%k.antal,s=f-Math.floor(f),{KV,HO,nR}=D
 for(let r=0;r<nR;r++){
  const i=(k.ruta+a)*nR*4+r*4,j=(k.ruta+b)*nR*4+r*4,g=KV[i]*KV[j]+KV[i+1]*KV[j+1]+KV[i+2]*KV[j+2]+KV[i+3]*KV[j+3]<0?-s:s,e=1-s
  vq.set(KV[i]*e+KV[j]*g,KV[i+1]*e+KV[j+1]*g,KV[i+2]*e+KV[j+2]*g,KV[i+3]*e+KV[j+3]*g).normalize()
  const L=LQ[D.ror[r]];if(m>=1)L.copy(vq);else{const c=L.dot(vq)<0?-m:m;L.set(L.x*(1-m)+vq.x*c,L.y*(1-m)+vq.y*c,L.z*(1-m)+vq.z*c,L.w*(1-m)+vq.w*c).normalize()}}
 const i=(k.ruta+a)*3,j=(k.ruta+b)*3;vv.set(HO[i]+(HO[j]-HO[i])*s,HO[i+1]+(HO[j+1]-HO[i+1])*s,HO[i+2]+(HO[j+2]-HO[i+2])*s);HOFT.lerp(vv,m)
}
// lederna i samma ordning varje gång: vänster arm, höger arm, vänster ben, höger ben, huvudet
const leder=r=>{const a=s=>r.arms.find(x=>x[1]===s),b=s=>r.legs.find(x=>x[2]===s);return [[a(1)[0],a(1)[2]],[a(-1)[0],a(-1)[2]],[b(1)[0],b(1)[1]],[b(-1)[0],b(-1)[1]],[r.head]]}
const tal=(l,ut)=>{let i=0;for(const g of l)for(const j of g){const e=j.rotation;ut[i++]=e.x;ut[i++]=e.y;ut[i++]=e.z}return ut}
const andrad=(m,i)=>{let k=0;for(let g=0;g<i;g++)k+=m.led[g].length*3;for(const j of m.led[i]){const e=j.rotation;if(e.x!==m.spar[k++]||e.y!==m.spar[k++]||e.z!==m.spar[k++])return true}return false}

// rullningen: ryggen, huvudet och händerna får inte sjunka ned i marken
function rullLyft(ru){
 if(ru<.002)return 0
 let lag=0;for(const [n,r] of TJOCK)lag=Math.min(lag,MO[D.id[n]].y-r)
 return -lag*ru
}
// Det gubben håller i (vapen, batong, mugg …) sitter i gubbens underarm. Här flyttas det till figurens hand, som är på ett annat ställe.
// Görs både när skelettet ställs och när scenen räknar ut var allt är, för bunt.js samlar ihop bitarna innan skelettet ställs.
function ihanden(m){
 const r=m.r;for(const q of m.hander){let sak=false;for(const c of q.u.children)if(!c.isMesh||!r.egnaBitar?.includes(c)){if(!sak){sak=true;q.u.matrixWorld.fromArray(m.sk.boneMatrices,q.ben*16).multiply(q.lage).premultiply(r.g.matrixWorld)}c.updateMatrixWorld(true)}}
}
function stall(m){
 const nu=performance.now(),dt=(nu-m.nu)/1000;m.nu=nu
 const dans=nu-m.dansAt<150,mjuk=dt>.4?1:1-Math.exp(-dt/TONA),K=D.klipp,r=m.r
 // hur mycket varje del följer gubbens leder (1) eller figurens rörelser (0)
 for(let i=0;i<5;i++)m.w[i]+=((dans?0:!m.gatt||andrad(m,i)?1:0)-m.w[i])*mjuk
 const rullar=nu-m.rullAt<150;m.rull+=((rullar?1:0)-m.rull)*mjuk;if(rullar)for(let i=0;i<5;i++)m.w[i]*=1-mjuk
 m.st+=(m.mal[0]-m.st)*mjuk;m.run+=(m.mal[1]-m.run)*mjuk;m.luft+=(m.mal[2]-m.luft)*mjuk;m.dans+=((dans?1:0)-m.dans)*mjuk
 while(LQ.length<D.n){LQ.push(new T.Quaternion());MQ.push(new T.Quaternion());MO.push(new T.Vector3())}
 for(let i=0;i<D.n;i++)LQ[i].copy(D.q[i])
 const st=kl(m.st),run=kl(m.run),ru=m.rull,hu=m.duk*(1-m.dans)*(1-m.luft)*(1-ru),kvar=(1-m.dans)*(1-m.luft)*(1-m.duk)*(1-ru),sm=kl(st*1.7),fas=m.steg/TAU;tot=0;HOFT.set(0,0,0)
 blanda(K.std,nu/1000/K.std.langd+m.slump,Math.max(.002,kvar*(1-st)))
 blanda(K.ga,fas+K.ga.fram,kvar*st*Math.max(0,1-2*run))
 blanda(K.jogg,fas+K.jogg.fram,kvar*st*(1-Math.abs(2*run-1)))
 blanda(K.spring,fas+K.spring.fram,kvar*st*Math.max(0,2*run-1))
 blanda(K.hopp,nu/1000/K.hopp.langd,(1-m.dans)*m.luft*(1-ru))
 blanda(K.dans,m.dansT/K.dans.langd,m.dans*(1-ru))
 blanda(K.huk,nu/1000/K.huk.langd+m.slump,hu*(1-sm))
 blanda(K.smyg,fas+K.smyg.fram,hu*sm)
 blanda(K.rull,m.rullU,ru)
 // kroppen: rak när benen följer gubben
 const kropp=Math.max(m.w[2],m.w[3]),{id,p,t,noll,Q,O,Qi}=D
 const vg=Math.max(0,1-2*run),vj=1-Math.abs(2*run-1),vs=Math.max(0,2*run-1),del=kvar*st*(1-kropp)
 const still=kvar*(1-st)*(1-kropp),rak=(RAK.ga*vg+RAK.jogg*vj+RAK.spring*vs)*del+RAK.std*still+RAK.huk*hu*(1-kropp),nick=(NICK.ga*vg+NICK.jogg*vj+NICK.spring*vs)*del+NICK.std*still+NICK.huk*hu*(1-kropp)
 HOFT.lerp(O[0],kropp)
 for(let i=0;i<D.n;i++){
  if(p[i]<0){MQ[i].copy(LQ[i]);MO[i].copy(HOFT)}
  else{MQ[i].copy(MQ[p[i]]).multiply(LQ[i]);MO[i].copy(t[i]).applyQuaternion(MQ[p[i]]).add(MO[p[i]])
   const v=i===id.spine_01?-.4*rak:i===id.spine_02||i===id.spine_03?-.3*rak:i===id.neck_01||i===id.head?nick/2:i===id.upperarm_l||i===id.upperarm_r?rak*.45:0
   if(v)MQ[i].premultiply(vq.setFromAxisAngle(SIDA,v))
   // Oskar 0.273: axlarna svänger mindre. Bröstkorgens vridning och lutning åt sidan dämpas, lutningen framåt är kvar. Armarna följer med
   if(del>.001&&(i===id.spine_02||i===id.spine_03)){vrE.setFromQuaternion(vq.copy(MQ[i]).multiply(Qi[i]),'YXZ');const k=1-LUGN.axel*del;vrE.y*=k;vrE.z*=k;MQ[i].copy(vq.setFromEuler(vrE)).multiply(Q[i])}
   if(del>.001&&(i===id.upperarm_l||i===id.upperarm_r)){const s=i===id.upperarm_l?1:-1;vv.copy(O[i+1]).sub(O[i]).applyQuaternion(vq.copy(MQ[i]).multiply(Qi[i]));const ut=Math.atan2(s*vv.x,-vv.y);if(ut>0&&ut<1.5)MQ[i].premultiply(vq.setFromAxisAngle(FRAM,-s*ut*LUGN.arm*del*vg))}
   const lu=del*(i===id.head?LUGN.head:i===id.neck_01?LUGN.neck_01:0);if(lu)MQ[i].slerp(Q[i],lu)}
  if(m.ut[i])MO[i].add(vv.set(m.ut[i],0,0).applyQuaternion(vq.copy(MQ[p[i]]).multiply(Qi[p[i]])))
  const F=m.folj[i];if(!F)continue
  const w=F.del<0?kropp:m.w[F.del];if(w<.001)continue
  vq.copy(EN);for(const j of F.leder)vq.multiply(j.quaternion)
  if(F.halv)vq.slerp(EN,.5)
  MQ[i].slerp(vq.multiply(F.noll),w)}
 // pose() och emote() lutar hela gubben. Figurens rörelser har sin egen lutning, så den tas bort här
 vq2.copy(m.rak).slerp(EN,kropp);if(ru>.002)vq2.multiply(vq.setFromAxisAngle(UPP,m.rullV*ru));const lyft=m.lyft*(1-kropp),S=SKALA*(r.langd||1),B=m.sk.boneMatrices,gomt=!r.head.visible
 // fötterna: aldrig under marken, och alltid på den när figuren står eller går
 {let lag=9;for(const n of FOTTER){const i=id[n[0]];for(const z of n[1]){vv.set(n[0].endsWith('_l')?.1:-.1,0,z).sub(O[i]).applyQuaternion(vq.copy(MQ[i]).multiply(Qi[i]));lag=Math.min(lag,vv.y+MO[i].y)}}
  const upp=(lag<0?-lag:-lag*Math.max(0,1-3*run))*(kvar+hu)*(1-kropp)+rullLyft(ru);if(upp)for(let i=0;i<D.n;i++)MO[i].y+=upp}
 // överkroppen gungar mindre än höften. Skillnaden tas upp i midjan, så att fötterna står kvar där de är
 {const h=MO[id.head];m.hojd=m.hojd==null||dt>.4?h.y:m.hojd+(h.y-m.hojd)*(1-Math.exp(-dt/.6))
  const dx=-h.x*LUGN.sida*del,dy=-kl(h.y-m.hojd,-.08,.08)*LUGN.hojd*del;if(dx||dy)for(let i=0;i<D.n;i++)if(m.over[i]){MO[i].x+=dx*m.over[i];MO[i].y+=dy*m.over[i]}}
 for(let i=0;i<D.n;i++){
  MO[i].multiplyScalar(S).applyQuaternion(vq2);vq.copy(vq2).multiply(MQ[i]).multiply(Qi[i])
  const s=gomt&&(i===id.head||i===id.neck_01)?1e-5:S;vv.copy(O[i]).applyQuaternion(vq)
  const {x,y,z,w}=vq,k=i*16
  B[k]=(1-2*(y*y+z*z))*s;B[k+1]=2*(x*y+z*w)*s;B[k+2]=2*(x*z-y*w)*s;B[k+3]=0
  B[k+4]=2*(x*y-z*w)*s;B[k+5]=(1-2*(x*x+z*z))*s;B[k+6]=2*(y*z+x*w)*s;B[k+7]=0
  B[k+8]=2*(x*z+y*w)*s;B[k+9]=2*(y*z-x*w)*s;B[k+10]=(1-2*(x*x+y*y))*s;B[k+11]=0
  B[k+12]=MO[i].x-vv.x*s;B[k+13]=MO[i].y-vv.y*s-lyft;B[k+14]=MO[i].z-vv.z*s;B[k+15]=1}
 for(const q of m.faste){q.g.matrix.fromArray(B,q.ben*16).multiply(q.lage);q.g.matrixWorld.multiplyMatrices(r.g.matrixWorld,q.g.matrix);for(const c of q.g.children)c.updateMatrixWorld(true)}
 ihanden(m);blinka(r,nu)
}

function bygg(r){
 const {id,noll}=D,led=leder(r),folj=[],satt=(n,del,leder,halv)=>folj[id[n]]={del,leder,noll:noll[id[n]],halv}
 for(const n of ['pelvis','spine_01','spine_02','spine_03'])satt(n,-1,[])
 for(const [s,a,b] of [['_l',0,2],['_r',1,3]]){
  const [arm,arb]=led[a],[hoft,kna]=led[b]
  satt('clavicle'+s,a,[]);satt('upperarm'+s,a,[arm]);satt('lowerarm'+s,a,[arm,arb]);satt('hand'+s,a,[arm,arb])
  satt('thigh'+s,b,[hoft]);satt('calf'+s,b,[hoft,kna]);satt('foot'+s,b,[hoft,kna])}
 satt('neck_01',4,led[4],true);satt('head',4,led[4])
 const sk=new T.Skeleton(Array.from({length:D.n},()=>new T.Bone()),Array.from({length:D.n},()=>new T.Matrix4()))
 const nat=new T.SkinnedMesh(new T.BufferGeometry(),D.mat);nat.bindMode='detached';nat.bind(sk,new T.Matrix4());nat.castShadow=true;nat.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4)
 const m={r,led,folj,sk,nat,nu:0,w:[1,1,1,1,1],spar:new Float64Array(27),gatt:false,ph:0,steg:0,mal:[0,0,0],st:0,run:0,luft:0,dans:0,dansAt:-1e9,dansT:0,duk:0,rull:0,rullAt:-1e9,rullU:0,rullV:0,rak:new T.Quaternion(),lyft:0,slump:Math.random()}
 nat.updateMatrixWorld=function(f){T.SkinnedMesh.prototype.updateMatrixWorld.call(this,f);if(this.visible&&m.nu)ihanden(m)}
 sk.update=()=>{stall(m);if(sk.boneTexture)sk.boneTexture.needsUpdate=true}
 const OV={spine_01:.35,spine_02:.7,spine_03:1};m.over=[];for(let i=0;i<D.n;i++){const n=Object.keys(OV).find(n=>id[n]===i);m.over[i]=n?OV[n]:D.p[i]<0?0:m.over[D.p[i]]}
 m.hander=[['_l',0],['_r',1]].map(([s,a])=>({u:led[a][1],ben:id['hand'+s],s,lage:new T.Matrix4()}))
 m.ut=[];m.faste=[];r.g.add(nat);alla.set(r.g,m);return m}

// Klär figuren: bygger om kroppen när kläderna eller måtten har ändrats, och flyttar över huvudet och trycken från gubbens leder.
function kla(m){
 const r=m.r,{id,O,noll}=D,F=utseende(r),M=r.matt,L=r.langd||1,nyckel=JSON.stringify([F,M,L])
 if(m.nyckel!==nyckel){
  m.nyckel=nyckel;m.nat.geometry.dispose();m.nat.geometry=kropp(id,F,M);m.nat.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4)
  const axel=(Math.abs(r.arms[0][0].position.x)-.249)/SKALA,hoft=(Math.abs(r.legs[0][0].position.x)-.102)/SKALA
  for(const [n,k] of [['l',1],['r',-1]]){m.ut[id['clavicle_'+n]]=k*axel;m.ut[id['thigh_'+n]]=k*hoft}
  const s=1/SKALA,fast=(hem,ben,x,y,z,sy=s/L,rygg=false)=>{let q=m.faste.find(q=>q.hem===hem&&q.rygg===rygg);if(!q){q={hem,rygg,ben:id[ben],g:new T.Group(),lage:new T.Matrix4()};q.g.matrixAutoUpdate=false;r.g.add(q.g);m.faste.push(q)}
   q.lage.makeScale(s,sy,s).setPosition(x,y,z)}
  // handens mitt i viloläget (DELAR) är där gubbens hand sitter, .31 under armbågen
  for(const q of m.hander){const v=noll[id['lowerarm'+q.s]].clone().multiply(D.Qi[id['lowerarm'+q.s]]).invert(),k=s/L;q.lage.compose(new T.Vector3((q.s==='_l'?1:-1)*.815,1.477,-.062).add(new T.Vector3(0,.31*k,0).applyQuaternion(v)),v,new T.Vector3(k,k,k))}
  fast(r.head,'head',0,1.665,.02,s)
  fast(r.g,'spine_02',0,0,BALZ+.016);fast(r.g,'spine_03',0,0,BALZ-.012,s/L,true)   // trycken på bröstet och på ryggen
  for(const [hip,knee,k] of r.legs){const n=k>0?'l':'r';fast(hip,'thigh_'+n,k*.1,O[id['thigh_'+n]].y,.006);fast(knee,'foot_'+n,k*.1,.05+.378*s,0)}
 }
 for(const q of m.faste)if(q.hem===r.head)while(r.head.children.length)q.g.add(r.head.children[0])
 for(const x of (r.decals||[]).flat()){const q=m.faste.find(q=>q.hem===x.parent&&q.rygg===!!x.rygg);if(q)q.g.add(x)}
}

// Byter mellan figuren och den vanliga gubben. Anropas varje gång kläderna, frisyren eller kroppen har ändrats (bodyOn i life.js).
// Bitarna göms med lagret och inte med visible, för det sätts om på flera ställen.
export function mannekang(r,pa){
 if(globalThis.KVCPU)pa=false   // reserven utan grafikkort kan inte rita figuren
 r.manne=pa
 if(pa&&!D){(hamtar??=hamta().catch(e=>{console.error('Mannekängen:',e);hamtar=null})).then(()=>{if(D&&r.manne)mannekang(r,true)});return}
 let m=alla.get(r.g);if(!pa&&!m)return
 m??=bygg(r);m.nat.visible=pa
 if(!pa)ansikte(r,null,false)
 if(pa)kla(m);else for(const q of m.faste)while(q.g.children.length)q.hem.add(q.g.children[0])
 const fast=new Set(m.faste.map(q=>q.g))
 for(const x of [...r.egnaBitar||[],...r.hairExtra||[],...r.fett||[],...r.beard||[],...(r.decals||[]).flat()])x.layers.mask=pa&&!fast.has(x.parent)?0:1
 ansikte(r,m.faste.find(q=>q.hem===r.head)?.g,pa)
}
const vag=new T.Quaternion(),UPP=new T.Vector3(0,1,0)
const raka=(m,g,yaw,lyft)=>{m.rak.copy(g.quaternion).invert().multiply(vag.setFromAxisAngle(UPP,yaw));m.lyft=lyft/(g.scale.y||1)}
// gubben g går: ph = stegets fas, st = hur mycket hen går (0 står still), run = 0 går till 1 springer, lyft = hur mycket gubben guppar
export function gang(g,ph,st,run,luft=false,lyft=0){
 const m=alla.get(g);if(!m)return
 // gubbens steg är kortare än figurens, så fasen räknas om till figurens egen steglängd
 const d=ph-m.ph,i=2*kl(run),V=i<1?VARV[0]+(VARV[1]-VARV[0])*i:VARV[1]+(VARV[2]-VARV[1])*(i-1),smyger=m.duk>.5;m.ph=ph;m.duk=0
 if(Math.abs(d)<2)m.steg+=d*TAU/(smyger?SMYG:V)/(4.03-1.84*kl((.1+3*kl(run))/3.3))/Math.max(.4,Math.min(1,smyger?st*1.7:st))/(m.r.langd||1)
 m.mal[0]=luft?0:st;m.mal[1]=run;m.mal[2]=luft?1:0;tal(m.led,m.spar);m.gatt=true;raka(m,g,g.rotation.y,lyft)}
// emoten id har just ställt gubben. Bara dansen har en egen rörelse, de andra följs led för led
export function emoteM(g,id,t,turn,dy){
 const m=alla.get(g);if(!m||id!==1)return
 m.dansAt=performance.now();m.dansT=t;raka(m,g,g.rotation.y-turn,dy)}
// Oskar: ducka (q = 0 står, 1 duckar) och rulla (t = sekunder sedan rullningen började, vrid = åt vilket håll mot kroppens).
// Anropas efter gang(). Svarar false när gubben inte är mannekängen, då får den vanliga duckningen (KVduck) gälla.
const har=g=>{const m=g&&alla.get(g);return m?.nat.visible?m:null}
export function duckM(g,q){const m=har(g);if(!m)return false;m.duk=kl(q);return true}
export function rullaM(g,t,vrid=0){
 const m=har(g);if(!m||!(t>=0&&t<RULL.tid))return false
 m.rullAt=performance.now();m.rullU=t/RULL.tid*RULL.slut;m.rullV=Math.atan2(Math.sin(vrid),Math.cos(vrid));return true}
globalThis.KVMANNE={gang,emote:emoteM,duck:duckM,rulla:rullaM,har:g=>!!har(g),RULL,LUGN,av:g=>alla.get(g)}
