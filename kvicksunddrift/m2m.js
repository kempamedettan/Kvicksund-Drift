// Oskar 0.237: Mannekängen, figuren från Mesh2Motion (CC0), som man kan välja på Azitas i stället för den vanliga gubben.
// Dansen (emoten Dansa) är gjord med Kimodo. Kroppen är lådor och klot som på de andra gubbarna (DELAR). Skelettet och rörelserna ligger i m2m.bin, som byggs av bygg-m2m.mjs och
// hämtas först när någon i rummet har valt figuren.
// Figuren sitter på en vanlig gubbe från person() i life.js. Gubbens bitar göms, men lederna finns kvar och ställs som förut:
//  - står, går, springer, hoppar eller dansar gubben spelas figurens egna rörelser
//  - annars (sitter, simmar, slår, håller telefonen, ragdoll …) följer figuren gubbens leder. Det avgörs för varje arm och ben:
//    gang() sparar hur pose() ställde lederna, och en led som någon har ändrat sedan dess följs.
import * as T from './three.js'
const SKALA=.96,TONA=.1,TAU=2*Math.PI   // figurens storlek mot gubben, sekunder att tona mellan rörelserna
// Kroppen: [ben, mitt x,y,z, bredd, höjd, djup, färg, klot], mätt på figuren när den står med armarna rakt ut åt sidorna (meter).
// Delarna sitter fast på ett ben var. Ben som slutar på _ finns på båda sidor, måtten gäller vänster (x utåt).
const HUD=0xf1aa60,BLA=0x4575b5,DELAR=[
 ['head',0,1.665,.02,.316,.366,.335,HUD,1],['head',.058,1.67,.163,.026,.026,.026,0x253339],['head',-.058,1.67,.163,.026,.026,.026,0x253339],
 ['neck_01',0,1.48,-.02,.155,.17,.155,BLA],
 ['spine_03',0,1.335,-.03,.375,.23,.28,HUD],['spine_02',0,1.19,-.025,.33,.11,.24,BLA],['spine_01',0,1.085,-.02,.36,.13,.262,HUD],['pelvis',0,.96,-.015,.392,.15,.285,HUD],
 ['upperarm_',.19,1.475,-.065,.17,.17,.19,BLA,1],['upperarm_',.325,1.485,-.068,.262,.137,.178,HUD],['lowerarm_',.47,1.482,-.071,.08,.12,.15,BLA],
 ['lowerarm_',.61,1.48,-.07,.235,.123,.139,HUD],['hand_',.815,1.477,-.062,.165,.123,.142,HUD,1],
 ['thigh_',.1,.735,.004,.176,.35,.195,HUD],['calf_',.1,.528,.012,.15,.1,.168,BLA],['calf_',.1,.315,-.008,.152,.345,.168,HUD],
 ['foot_',.1,.125,-.03,.13,.07,.14,BLA],['foot_',.1,.05,.005,.166,.1,.215,HUD],['ball_',.1,.042,.155,.166,.084,.1,HUD]]
const LEMMAR=['upperarm','lowerarm','hand','thigh','calf','foot']
let D=null,hamtar=null
const alla=new WeakMap(),kl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))

function kropp(id){
 const P=[],N=[],C=[],I=[],W=[],lada=new T.BoxGeometry().toNonIndexed(),klot=new T.DodecahedronGeometry(.5),c=new T.Color(),m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3()
 for(const [ben,x,y,z,b,h,d,farg,rund] of DELAR)for(const s of ben.endsWith('_')?['l','r']:['']){
  const g=(rund?klot:lada).attributes;c.set(farg);m.makeScale(b,h,d).setPosition(s==='r'?-x:x,y,z);nm.getNormalMatrix(m)
  for(let i=0;i<g.position.count;i++){
   P.push(...v.fromBufferAttribute(g.position,i).applyMatrix4(m));N.push(...v.fromBufferAttribute(g.normal,i).applyMatrix3(nm).normalize());C.push(c.r,c.g,c.b);I.push(id[ben+s],0,0,0);W.push(1,0,0,0)}}
 const geo=new T.BufferGeometry();for(const [n,a,k] of [['position',P,3],['normal',N,3],['color',C,3],['skinWeight',W,4]])geo.setAttribute(n,new T.BufferAttribute(new Float32Array(a),k))
 geo.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(I),4));return geo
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
 D={n,p:h.ben.map(b=>b.p),id,t,q,O,Q,Qi:Q.map(x=>x.clone().invert()),noll,ror:h.ror,nR,HO,KV,klipp,geo:kropp(id),mat:new T.MeshLambertMaterial({vertexColors:true})}
}

// ---------- en bild ur rörelserna ----------
const LQ=[],MQ=[],MO=[],HOFT=new T.Vector3(),vq=new T.Quaternion(),vq2=new T.Quaternion(),vv=new T.Vector3(),EN=new T.Quaternion()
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

function stall(m){
 const nu=performance.now(),dt=(nu-m.nu)/1000;m.nu=nu
 const dans=nu-m.dansAt<150,mjuk=dt>.4?1:1-Math.exp(-dt/TONA),K=D.klipp,r=m.r
 // hur mycket varje del följer gubbens leder (1) eller figurens rörelser (0)
 for(let i=0;i<5;i++)m.w[i]+=((dans?0:!m.gatt||andrad(m,i)?1:0)-m.w[i])*mjuk
 m.st+=(m.mal[0]-m.st)*mjuk;m.run+=(m.mal[1]-m.run)*mjuk;m.luft+=(m.mal[2]-m.luft)*mjuk;m.dans+=((dans?1:0)-m.dans)*mjuk
 while(LQ.length<D.n){LQ.push(new T.Quaternion());MQ.push(new T.Quaternion());MO.push(new T.Vector3())}
 for(let i=0;i<D.n;i++)LQ[i].copy(D.q[i])
 const st=kl(m.st),run=kl(m.run),kvar=(1-m.dans)*(1-m.luft),fas=(m.ph-.75*TAU)/TAU;tot=0;HOFT.set(0,0,0)
 blanda(K.std,nu/1000/K.std.langd+m.slump,Math.max(.002,kvar*(1-st)))
 blanda(K.ga,fas+K.ga.fram,kvar*st*Math.max(0,1-2*run))
 blanda(K.jogg,fas+K.jogg.fram,kvar*st*(1-Math.abs(2*run-1)))
 blanda(K.spring,fas+K.spring.fram,kvar*st*Math.max(0,2*run-1))
 blanda(K.hopp,nu/1000/K.hopp.langd,(1-m.dans)*m.luft)
 blanda(K.dans,m.dansT/K.dans.langd,m.dans)
 // kroppen: rak när benen följer gubben
 const kropp=Math.max(m.w[2],m.w[3]),{id,p,t,noll,Q,O,Qi}=D
 HOFT.lerp(O[0],kropp)
 for(let i=0;i<D.n;i++){
  if(p[i]<0){MQ[i].copy(LQ[i]);MO[i].copy(HOFT)}
  else{MQ[i].copy(MQ[p[i]]).multiply(LQ[i]);MO[i].copy(t[i]).applyQuaternion(MQ[p[i]]).add(MO[p[i]])}
  const F=m.folj[i];if(!F)continue
  const w=F.del<0?kropp:m.w[F.del];if(w<.001)continue
  vq.copy(EN);for(const j of F.leder)vq.multiply(j.quaternion)
  if(F.halv)vq.slerp(EN,.5)
  MQ[i].slerp(vq.multiply(F.noll),w)}
 // pose() och emote() lutar hela gubben. Figurens rörelser har sin egen lutning, så den tas bort här
 vq2.copy(m.rak).slerp(EN,kropp);const lyft=m.lyft*(1-kropp),S=SKALA*(r.langd||1),B=m.sk.boneMatrices,gomt=!r.head.visible
 for(let i=0;i<D.n;i++){
  MO[i].multiplyScalar(S).applyQuaternion(vq2);vq.copy(vq2).multiply(MQ[i]).multiply(Qi[i])
  const s=gomt&&(i===id.head||i===id.neck_01)?1e-5:S;vv.copy(O[i]).applyQuaternion(vq)
  const {x,y,z,w}=vq,k=i*16
  B[k]=(1-2*(y*y+z*z))*s;B[k+1]=2*(x*y+z*w)*s;B[k+2]=2*(x*z-y*w)*s;B[k+3]=0
  B[k+4]=2*(x*y-z*w)*s;B[k+5]=(1-2*(x*x+z*z))*s;B[k+6]=2*(y*z+x*w)*s;B[k+7]=0
  B[k+8]=2*(x*z+y*w)*s;B[k+9]=2*(y*z-x*w)*s;B[k+10]=(1-2*(x*x+y*y))*s;B[k+11]=0
  B[k+12]=MO[i].x-vv.x*s;B[k+13]=MO[i].y-vv.y*s-lyft;B[k+14]=MO[i].z-vv.z*s;B[k+15]=1}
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
 const nat=new T.SkinnedMesh(D.geo,D.mat);nat.bindMode='detached';nat.bind(sk,new T.Matrix4());nat.castShadow=true;nat.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4)
 const m={r,led,folj,sk,nat,nu:0,w:[1,1,1,1,1],spar:new Float64Array(27),gatt:false,ph:0,mal:[0,0,0],st:0,run:0,luft:0,dans:0,dansAt:-1e9,dansT:0,rak:new T.Quaternion(),lyft:0,slump:Math.random()}
 sk.update=()=>{stall(m);if(sk.boneTexture)sk.boneTexture.needsUpdate=true}
 r.g.add(nat);alla.set(r.g,m);return m}

// Byter mellan figuren och den vanliga gubben. Anropas varje gång kläderna, frisyren eller kroppen har ändrats (bodyOn i life.js).
// Bitarna göms med lagret och inte med visible, för det sätts om på flera ställen.
export function mannekang(r,pa){
 if(globalThis.KVCPU)pa=false   // reserven utan grafikkort kan inte rita figuren
 r.manne=pa
 if(pa&&!D){(hamtar??=hamta().catch(e=>{console.error('Mannekängen:',e);hamtar=null})).then(()=>{if(D&&r.manne)mannekang(r,true)});return}
 let m=alla.get(r.g);if(!pa&&!m)return
 m??=bygg(r);m.nat.visible=pa
 for(const x of [...r.egnaBitar||[],...r.hairExtra||[],...r.fett||[],...r.beard||[],...(r.decals||[]).flat()])x.layers.mask=pa?0:1
}
const vag=new T.Quaternion(),UPP=new T.Vector3(0,1,0)
const raka=(m,g,yaw,lyft)=>{m.rak.copy(g.quaternion).invert().multiply(vag.setFromAxisAngle(UPP,yaw));m.lyft=lyft/(g.scale.y||1)}
// gubben g går: ph = stegets fas, st = hur mycket hen går (0 står still), run = 0 går till 1 springer, lyft = hur mycket gubben guppar
export function gang(g,ph,st,run,luft=false,lyft=0){
 const m=alla.get(g);if(!m)return
 m.ph=ph;m.mal[0]=luft?0:st;m.mal[1]=run;m.mal[2]=luft?1:0;tal(m.led,m.spar);m.gatt=true;raka(m,g,g.rotation.y,lyft)}
// emoten id har just ställt gubben. Bara dansen har en egen rörelse, de andra följs led för led
export function emoteM(g,id,t,turn,dy){
 const m=alla.get(g);if(!m||id!==1)return
 m.dansAt=performance.now();m.dansT=t;raka(m,g,g.rotation.y-turn,dy)}
globalThis.KVMANNE={gang,emote:emoteM,av:g=>alla.get(g)}
