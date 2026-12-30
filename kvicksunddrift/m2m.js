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
const BALZ=-.02,HUVUD=1.2   // HUVUD = hur mycket större huvudet är än på den vanliga gubben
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
// Oskar 0.280: huvudet följer med lite. Helt stilla såg det ut som att bara höften rörde sig. Håret sitter fast i huvudets ben
const LUGN={head:.5,neck_01:.3,sida:.55,hojd:.4,axel:.6,arm:.45}
const LEMMAR=['upperarm','lowerarm','hand','thigh','calf','foot']
let D=null,hamtar=null
const alla=new WeakMap(),kl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))

// färgerna och måtten läses av den vanliga gubbens bitar, så att alla val på Azitas och i klädaffären gäller här också
function utseende(r){
 const forst=(kind,om=()=>true)=>r.bodyParts.find(q=>q.kind===kind&&!q.plan&&om(q))?.m,hud=r.skinMat.color
 const f=m=>{const c=m&&m.visible?m.material.color:hud;return [c.r,c.g,c.b]},led=([a,b,c])=>[a*.68,b*.68,c*.68]
 const troja=f(forst('a')),underarm=f(forst('u')),byxa=f(forst('l')),sko=f(forst('v',q=>q.s.z>.25&&q.s.y>.05))
 return {...r.farg,troja,trojled:led(troja),underarm,armled:led(underarm),byxa,byxled:led(byxa),sko,hud:[hud.r,hud.g,hud.b],...r.farg}   // Oskar 0.279: r.farg = egna färger på delar av kroppen (väst, shorts, badkläder)
}
// Oskar 0.276: kroppen är sammanhängande kantiga former i stället för lådor: lös tröja med ärmar, raka byxor, smala armar och händer med tumme.
// Varje form är ringar av hörn. En ring vid en led följer två ben till lika delar, så att tyget böjs i stället för att glipa.
// En ring: [mitten, halva bredden åt ena hållet, halva åt andra (vektorer), färg fram till nästa ring, [[ben, vikt] …]]
function kropp(id,F,M){
 const P=[],C=[],I=[],W=[],klot=new T.DodecahedronGeometry(.5).attributes.position
 const horn=(p,f,b)=>{P.push(...p);C.push(...f);for(let i=0;i<4;i++){I.push(b[i]?id[b[i][0]]:0);W.push(b[i]?b[i][1]:0)}}
 const mork=(f,k=.8)=>f.map(v=>v*k)
 const ror=(R,{n=8,e=2.6,s=1,lock=[1,1]}={})=>{
  const punkt=([c,u,v],i)=>{const t=(i+.5)/n*TAU,a=Math.cos(t),q=Math.sin(t),k=Math.sign(a)*Math.abs(a)**(2/e),l=Math.sign(q)*Math.abs(q)**(2/e);return [s*(c[0]+u[0]*k+v[0]*l),c[1]+u[1]*k+v[1]*l,c[2]+u[2]*k+v[2]*l]}
  const tri=(...h)=>{for(const x of s<0?h:[h[0],h[2],h[1]])horn(...x)},ut=R.map(r=>Array.from({length:n},(_,i)=>punkt(r,i)))
  const vikt=r=>r[4].map(([b,w])=>[/_$/.test(b)?b+(s<0?'r':'l'):b,w])
  for(let j=0;j<R.length-1;j++){const a=vikt(R[j]),b=vikt(R[j+1]),f=R[j][3];for(let i=0;i<n;i++){const k=(i+1)%n;tri([ut[j][i],f,a],[ut[j+1][k],f,b],[ut[j][k],f,a]);tri([ut[j][i],f,a],[ut[j+1][i],f,b],[ut[j+1][k],f,b])}}
  for(const [q,vand] of [[0,0],[R.length-1,1]])if(lock[vand]){const r=R[q],w=vikt(r),m=[s*r[0][0],r[0][1],r[0][2]],f=vand?R[q-1][3]:r[3];for(let i=0;i<n;i++){const k=(i+1)%n;if(vand)tri([m,f,w],[ut[q][k],f,w],[ut[q][i],f,w]);else tri([m,f,w],[ut[q][i],f,w],[ut[q][k],f,w])}}}
 const boll=(ben,x,y,z,b,h,d,f,s)=>{for(let i=0;i<klot.count;i+=3)for(const k of s<0?[0,2,1]:[0,1,2])horn([s*(x+klot.getX(i+k)*b),y+klot.getY(i+k)*h,z+klot.getZ(i+k)*d],f,[[ben+(s<0?'r':'l'),1]])}
 // gubbens form på höjden y: halva bredden, fram och bak
 const form=y=>{const R=M.R,h=kl(y*SKALA,R[0][0],R.at(-1)[0]);let j=0;while(j<R.length-2&&h>R[j+1][0])j++
  const v=(h-R[j][0])/(R[j+1][0]-R[j][0]);return [1,2,3].map(q=>(R[j][q]+(R[j+1][q]-R[j][q])*v)/SKALA)}
 const skiva=(y,f,w,kb=1,kd=1,h=y)=>{const [b,a,r]=form(h);return [[0,y,BALZ+(a-r)/2*kd],[0,0,(a+r)/2*kd],[b*kb,0,0],f,w]}
 const {troja,underarm,byxa,sko,hud}=F,lang=underarm.some((v,i)=>Math.abs(v-hud[i])>.004),p=(b,w=1)=>[b,w]
 // Oskar 0.279: fall = nederkanten på tröjan, mage, brost och axel uppåt, arm = ärmen, lar och vad = benen. bar = bar överkropp, utan sömmar
 const {mage=troja,brost=troja,axel=troja,arm:arme=troja,lar=byxa,vad:smal=byxa,bar}=F,fall=F.fall||mage,som=f=>bar?f:mork(f,.86),bart=F.vad&&F.vad.every((v,i)=>Math.abs(v-hud[i])<.004),bv=bart?.76:1
 // byxans liv, tröjan och halsen
 ror([skiva(.85,byxa,[p('pelvis')],.8,.74,.92),skiva(.89,byxa,[p('pelvis')],.95,.93,.92),skiva(.99,byxa,[p('pelvis')],.95,.93)],{n:12,e:3})
 ror([skiva(.9,som(fall),[p('pelvis')],1.05,1.08,.93),skiva(.918,fall,[p('pelvis')],1.05,1.08,.94),skiva(1.02,mage,[p('pelvis',.5),p('spine_01',.5)],1,1.03),skiva(1.13,mage,[p('spine_01',.5),p('spine_02',.5)]),
  skiva(1.25,brost,[p('spine_02',.5),p('spine_03',.5)]),skiva(1.36,axel,[p('spine_03')]),skiva(1.44,axel,[p('spine_03')],.9,.9),skiva(1.497,som(axel),[p('spine_03')],.52,.64),skiva(1.512,som(axel),[p('spine_03')],.45,.57)],{n:12,e:3})
 const hb=.068*M.hals[0],hd=.068*M.hals[1];ror([[[0,1.46,-.03],[0,0,hd*1.12],[hb*1.12,0,0],hud,[p('spine_03')]],[[0,1.53,-.024],[0,0,hd],[hb,0,0],hud,[p('neck_01')]],[[0,1.63,-.01],[0,0,hd],[hb,0,0],hud,[p('head')]]],{n:8,e:2.2})
 for(const s of [1,-1]){
  // armarna ligger längs x, handflatan nedåt
  const A=M.arm,U=M.und,arm=(x,h,d,f,w,y=1.445,z=-.068)=>[[x,y,z],[0,0,d],[0,-h,0],f,w],O=[p('upperarm_')],L=[p('lowerarm_')],a=lang?1:0
  const slut=lang?.43:.36,Ab=bar?A*.82:A
  ror([arm(.1,.078,.085,arme,[p('spine_03')],1.415),arm(.172,.088*(Ab+1)/2,.095*(Ab+1)/2,arme,[p('spine_03',.5),p('upperarm_',.5)],1.438),arm(.25,.079*Ab,.09*Ab,arme,O),arm(slut-.016,.074*Ab,.086*Ab,som(arme),O),arm(slut,.074*Ab,.086*Ab,arme,O)],{s})
  boll('upperarm_',.19,1.444,-.066,.16*Ab,.158*Ab,.172*Ab,arme,s)
  const f=lang?underarm:hud,t=lang?1.13:1
  ror([arm(.3,.056*A,.064*A,f,O),arm(.43,.054*A*t,.06*A*t,f,O),arm(.472,.052*U*t,.058*U*t,f,[p('upperarm_',.5),p('lowerarm_',.5)]),arm(.53,.055*U*t,.061*U*t,f,L),arm(.7,.042*U*(t+a*.12),.046*U*(t+a*.12),lang?mork(f,.86):f,L),arm(.728,.041*U*(t+a*.12),.045*U*(t+a*.12),f,L)],{s})
  boll('lowerarm_',.47,1.444,-.07,.092*U*t,.092*U*t,.1*U*t,f,s)
  // handen: handleden, handflatan, fingrarna som böjs in mot handflatan och tummen
  const H=[p('hand_')],hk=(U+1)/2
  ror([arm(.7,.032*hk,.036*hk,hud,[p('lowerarm_',.5),p('hand_',.5)]),arm(.765,.031*hk,.047*hk,hud,H,1.44,-.063),arm(.845,.027*hk,.056*hk,hud,H,1.436,-.06)],{s,e:3.4})
  const fing=(x,y,c,q,b)=>[[x,y,-.06],[0,0,b*hk],[-Math.sin(q)*c*hk,-Math.cos(q)*c*hk,0],hud,H]
  ror([fing(.835,1.436,.026,0,.056),fing(.878,1.425,.024,.75,.054),fing(.893,1.392,.021,1.45,.052),fing(.879,1.358,.017,1.9,.048)],{s,e:3.4})
  const tum=(x,y,z,r)=>[[x,y,z],[r*.55,0,r*.83],[0,-r,0],hud,H];ror([tum(.762,1.432,-.026,.02),tum(.8,1.412,.004,.021),tum(.838,1.39,.008,.018),tum(.856,1.376,.004,.012)],{s,n:6})
  // benen: raka byxben som är lite vidare nertill
  const B=M.leg,V=M.vad,ben=(y,b,d,f,w,z=.004,x=.094)=>[[x,y,z],[0,0,d],[b,0,0],f,w],TH=[p('thigh_')],CA=[p('calf_')]
  ror([ben(.115,.079*V*bv,.089*V*bv,bart?smal:mork(smal,.86),CA,-.022),ben(.137,.079*V*bv,.089*V*bv,smal,CA,-.02),ben(.3,.076*V*bv,.086*V*bv,smal,CA,-.006),ben(.47,.076*V*bv,.085*V*bv,smal,CA,.01),ben(.527,.078*(B+V)/2,.087*(B+V)/2,lar,[p('thigh_',.5),p('calf_',.5)],.014),ben(.6,.081*B,.09*B,lar,TH,.01),ben(.78,.089*B,.1*B,lar,TH,.002),ben(.885,.09*B,.106*B,lar,TH,-.004),ben(.96,.075*B,.09*B,lar,[p('thigh_',.5),p('pelvis',.5)],-.01)],{s})
  boll('calf_',.094,.527,.008,.136*V,.12,.15*V,lar,s)
  // skorna: sulan och ovandelen, tån följer tåleden
  const fot=(z,y,b,h,f,w)=>[[.094,y,z],[b,0,0],[0,h,0],f,w],FO=[p('foot_')],BA=[p('foot_',.5),p('ball_',.5)],TA=[p('ball_')]
  ror([fot(-.122,.062,.044,.046,sko,FO),fot(-.095,.072,.064,.062,sko,FO),fot(-.02,.08,.069,.07,sko,FO),fot(.06,.063,.074,.053,sko,FO),fot(.112,.052,.078,.042,sko,BA),fot(.17,.046,.071,.036,sko,TA),fot(.205,.04,.045,.026,sko,TA)],{s,e:3})
  const sula=sko.every((v,i)=>Math.abs(v-hud[i])<.004)?sko:mork(sko,.6);ror([fot(-.13,.013,.05,.013,sula,FO),fot(-.1,.013,.068,.013,sula,FO),fot(.05,.013,.077,.013,sula,FO),fot(.112,.013,.081,.013,sula,BA),fot(.18,.013,.072,.013,sula,TA),fot(.213,.013,.042,.013,sula,TA)],{s,e:5})}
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
const LQ=[],MQ=[],MO=[],HOFT=new T.Vector3(),vq=new T.Quaternion(),vq2=new T.Quaternion(),vv=new T.Vector3(),EN=new T.Quaternion(),SIDA=new T.Vector3(1,0,0),FRAM=new T.Vector3(0,0,1),vrE=new T.Euler(),LY=new T.Vector3()
const FOTTER=['_l','_r'].flatMap(s=>[['foot'+s,[-.1,.11]],['ball'+s,[.11,.205]]])   // sulornas ändar, z i meter
const TJOCK=[['head',.13],['spine_03',.15],['spine_02',.14],['pelvis',.13],['hand_l',.07],['hand_r',.07],['calf_l',.08],['calf_r',.08]]   // i rullningen: hur nära marken varje ben får komma
// Oskar: fosterställning. På sidan med ryggen böjd, hakan mot bröstet, knäna uppdragna mot magen och armarna framför ansiktet.
// Vinklar framåt för varje del, räknat som om figuren stod upp. LIGG lägger den på höger sida med huvudet bakåt
const FOSTER={pelvis:-.15,spine_01:.2,spine_02:.55,spine_03:.9,neck_01:1.15,head:1.4,thigh_l:-2.05,thigh_r:-2.25,calf_l:.3,calf_r:.15,foot_l:.55,foot_r:.4,upperarm_l:-.75,upperarm_r:-.95,lowerarm_l:-2.75,lowerarm_r:-2.6,hand_l:-2.75,hand_r:-2.6}
const LIGG=new T.Quaternion().setFromEuler(new T.Euler(0,-Math.PI/2,Math.PI/2,'YXZ')),FOY=.225,foQ=new T.Quaternion()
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
 if(m.folk&&m.nat.visible&&m.r.head.children.length){const h=m.faste.find(q=>q.hem===m.r.head);if(h)while(m.r.head.children.length)h.g.add(m.r.head.children[0])}   // Oskar 0.279: saker som sätts på huvudet efteråt
 const dans=nu-m.dansAt<150,mjuk=dt>.4?1:1-Math.exp(-dt/TONA),K=D.klipp,r=m.r
 // hur mycket varje del följer gubbens leder (1) eller figurens rörelser (0)
 // Oskar 0.282: i ett slag följer armarna med direkt, annars hinner de inte ut innan slaget är över
 for(let i=0;i<5;i++)m.w[i]+=((dans?0:!m.gatt||andrad(m,i)?1:0)-m.w[i])*(i<2&&nu-m.slagAt<60?1-Math.exp(-dt/.018):mjuk)
 const rullar=nu-m.rullAt<150,kl_=nu-m.klAt<150;m.klw+=((kl_?1:0)-m.klw)*mjuk;m.klFw*=1-mjuk;if(kl_)for(let i=0;i<5;i++)m.w[i]*=1-mjuk
 m.rull+=((rullar?1:0)-m.rull)*mjuk;if(rullar)for(let i=0;i<5;i++)m.w[i]*=1-mjuk
 m.st+=(m.mal[0]-m.st)*mjuk;m.run+=(m.mal[1]-m.run)*mjuk;m.luft+=(m.mal[2]-m.luft)*mjuk;m.dans+=((dans?1:0)-m.dans)*mjuk
 while(LQ.length<D.n){LQ.push(new T.Quaternion());MQ.push(new T.Quaternion());MO.push(new T.Vector3())}
 for(let i=0;i<D.n;i++)LQ[i].copy(D.q[i])
 const st=kl(m.st),run=kl(m.run),ru=m.rull,sl=m.kl?m.klw:0,hu=m.duk*(1-m.dans)*(1-m.luft)*(1-ru)*(1-sl),kvar=(1-m.dans)*(1-m.luft)*(1-m.duk)*(1-ru)*(1-sl),sm=kl(st*1.7),fas=m.steg/TAU;tot=0;HOFT.set(0,0,0)
 blanda(K.std,nu/1000/K.std.langd+m.slump,Math.max(.002,kvar*(1-st)))
 blanda(K.ga,fas+K.ga.fram,kvar*st*Math.max(0,1-2*run))
 blanda(K.jogg,fas+K.jogg.fram,kvar*st*(1-Math.abs(2*run-1)))
 blanda(K.spring,fas+K.spring.fram,kvar*st*Math.max(0,2*run-1))
 blanda(K.hopp,nu/1000/K.hopp.langd,(1-m.dans)*m.luft*(1-ru)*(1-sl))
 blanda(K.dans,m.dansT/K.dans.langd,m.dans*(1-ru)*(1-sl))
 blanda(K.huk,nu/1000/K.huk.langd+m.slump,hu*(1-sm))
 blanda(K.smyg,fas+K.smyg.fram,hu*sm)
 blanda(K.rull,m.rullU,ru*(1-sl))
 if(sl>.001){const f=m.klF?m.klFw:0;blanda(K[m.kl.n],m.kl.u,sl*(1-f));if(f>.001)blanda(K[m.klF.n],m.klF.u,sl*f)}
 // kroppen: rak när benen följer gubben
 const kropp=Math.max(m.w[2],m.w[3]),{id,p,t,noll,Q,O,Qi}=D
 const vg=Math.max(0,1-2*run),vj=1-Math.abs(2*run-1),vs=Math.max(0,2*run-1),del=kvar*st*(1-kropp)
 const still=kvar*(1-st)*(1-kropp),rak=(RAK.ga*vg+RAK.jogg*vj+RAK.spring*vs)*del+RAK.std*still+RAK.huk*hu*(1-kropp),nick=(NICK.ga*vg+NICK.jogg*vj+NICK.spring*vs)*del+NICK.std*still+NICK.huk*hu*(1-kropp)
 HOFT.lerp(O[0],kropp)
 // fo = hur hoprullad, stt = rycket när en spark träffar
 m.fov+=((nu-m.foAt<150?m.fo:0)-m.fov)*(nu-m.foAt<150?1:mjuk);const fo=m.fov<.002?0:m.fov,sk_=(nu-m.foStot)/1000,stt=fo&&sk_>=0&&sk_<.6?Math.exp(-sk_*8)*Math.sin(Math.min(1,sk_/.05)*Math.PI/2):0
 if(fo){HOFT.lerp(vv.set(-.05*stt,FOY+.03*stt,0),fo);if(!m.foNamn){m.foNamn=[];for(const n in FOSTER)m.foNamn[id[n]]=n}}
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
  const fn=fo&&m.foNamn[i];if(fn){const arm=/arm|hand/.test(fn),lem=arm||/thigh|calf|foot/.test(fn),s=fn.endsWith('_l')?1:-1,v=FOSTER[fn]*(1+(lem?.05:.14)*stt)+(i===0?0:.012*Math.sin(nu/260+i))
   foQ.copy(LIGG);if(arm)foQ.multiply(vq.setFromAxisAngle(FRAM,(fn.startsWith('upper')?-.12:.3)*s));else if(i===id.head||i===id.neck_01)foQ.multiply(vq.setFromAxisAngle(FRAM,.2))
   MQ[i].slerp(foQ.multiply(vq.setFromAxisAngle(SIDA,v)).multiply(lem?noll[i]:Q[i]),fo)}
  const F=m.folj[i];if(!F)continue
  const w=F.del<0?kropp:m.w[F.del];if(w<.001)continue
  vq.copy(EN);for(const j of F.leder)vq.multiply(j.quaternion)
  if(F.halv)vq.slerp(EN,.5)
  MQ[i].slerp(vq.multiply(F.noll),w)}
 // pose() och emote() lutar hela gubben. Figurens rörelser har sin egen lutning, så den tas bort här
 vq2.copy(m.rak).slerp(EN,kropp);if(ru>.002)vq2.multiply(vq.setFromAxisAngle(UPP,m.rullV*ru));const lyft=m.lyft*(1-kropp),S=SKALA*(r.langd||1),B=m.sk.boneMatrices,gomt=!r.head.visible
 // fötterna: aldrig under marken, och alltid på den när figuren står eller går
 {let lag=9;for(const n of FOTTER){const i=id[n[0]];for(const z of n[1]){vv.set(n[0].endsWith('_l')?.1:-.1,0,z).sub(O[i]).applyQuaternion(vq.copy(MQ[i]).multiply(Qi[i]));lag=Math.min(lag,vv.y+MO[i].y)}}
  const upp=(lag<0?-lag:-lag*Math.max(0,1-3*run))*(kvar+hu)*(1-kropp)+rullLyft(Math.max(ru,sl));if(upp)for(let i=0;i<D.n;i++)MO[i].y+=upp}
 // överkroppen gungar mindre än höften. Skillnaden tas upp i midjan, så att fötterna står kvar där de är
 // slapp: hur hårt huvudet hålls. Tar i direkt när man börjar gå och släpper sakta när man stannar, så att det inte rycker till
 {const mal=Math.max(st,Math.min(1,3*m.mal[0])),h=m.slapp||0;m.slapp=h+(mal-h)*(1-Math.exp(-dt/(mal>h?.05:.45)))}const haller=(kvar*m.slapp+hu*sm)*(1-kropp)
 // medel: var huvudet är i snitt i höjdled och framåt, utjämnat två gånger så att stegen inte syns i det
 {const h=MO[id.head],M=m.medel,k=!M||dt>.4?1:1-Math.exp(-dt/.35),a=M||(m.medel=[h.y,h.y,h.z,h.z]);a[0]+=(h.y-a[0])*k;a[1]+=(a[0]-a[1])*k;a[2]+=(h.z-a[2])*k;a[3]+=(a[2]-a[3])*k
  const dx=-h.x*LUGN.sida*haller,dy=-kl(h.y-a[1],-.1,.1)*LUGN.hojd*haller,dz=-kl(h.z-a[3],-.1,.1)*LUGN.hojd*haller;if(dx||dy||dz)for(let i=0;i<D.n;i++)if(m.over[i]){MO[i].x+=dx*m.over[i];MO[i].y+=dy*m.over[i];MO[i].z+=dz*m.over[i]}}
 // guppet tas bort rakt nedåt, också när gubben lutar (LY)
 LY.set(0,-lyft,0).applyQuaternion(m.rak)
 for(let i=0;i<D.n;i++){
  MO[i].multiplyScalar(S).applyQuaternion(vq2).add(LY);vq.copy(vq2).multiply(MQ[i]).multiply(Qi[i])
  const s=gomt&&(i===id.head||i===id.neck_01)?1e-5:S;vv.copy(O[i]).applyQuaternion(vq)
  const {x,y,z,w}=vq,k=i*16
  B[k]=(1-2*(y*y+z*z))*s;B[k+1]=2*(x*y+z*w)*s;B[k+2]=2*(x*z-y*w)*s;B[k+3]=0
  B[k+4]=2*(x*y-z*w)*s;B[k+5]=(1-2*(x*x+z*z))*s;B[k+6]=2*(y*z+x*w)*s;B[k+7]=0
  B[k+8]=2*(x*z+y*w)*s;B[k+9]=2*(y*z-x*w)*s;B[k+10]=(1-2*(x*x+y*y))*s;B[k+11]=0
  B[k+12]=MO[i].x-vv.x*s;B[k+13]=MO[i].y-vv.y*s;B[k+14]=MO[i].z-vv.z*s;B[k+15]=1}
 for(const q of m.faste){q.g.matrix.fromArray(B,q.ben*16).multiply(q.lage);q.g.matrixWorld.multiplyMatrices(r.g.matrixWorld,q.g.matrix);for(const c of q.g.children)c.updateMatrixWorld(true)}
 ihanden(m)
 if(!m.folk)blinka(r,nu);else if(m.ogon){const e=r.g.matrixWorld.elements,P=globalThis.KVPLAYER;if(P&&Math.hypot(e[12]-P.x,e[14]-P.z)<12)blinka(m.ogon,nu)}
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
 const m={r,led,folj,sk,nat,nu:0,w:[1,1,1,1,1],spar:new Float64Array(27),gatt:false,ph:0,steg:0,mal:[0,0,0],st:0,run:0,luft:0,dans:0,dansAt:-1e9,dansT:0,duk:0,rull:0,rullAt:-1e9,slagAt:-1e9,kl:null,klF:null,klAt:-1e9,klw:0,klFw:0,fo:0,fov:0,foAt:-1e9,foStot:-1e9,rullU:0,rullV:0,rak:new T.Quaternion(),lyft:0,slump:Math.random()}
 // Oskar 0.276: skelettet ställs när scenen räknar ut var allt är, innan bunt.js samlar ihop bitarna. Förut ställdes det först när figuren
 // ritades, så håret låg en bild efter ansiktet och skakade när man sprang. Folket på stan (m.folk) är ett enda nät och ställs bara när det syns.
 nat.updateMatrixWorld=function(f){T.SkinnedMesh.prototype.updateMatrixWorld.call(this,f);if(!this.visible)return;if(m.folk){if(m.nu)ihanden(m)}else if(r.g.visible)stall(m)}
 sk.update=()=>{if(m.folk||!m.nu)stall(m);if(sk.boneTexture)sk.boneTexture.needsUpdate=true}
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
  const s=1/SKALA,fast=(hem,ben,x,y,z,sy=s/L,sx=s,rygg=false)=>{let q=m.faste.find(q=>q.hem===hem&&q.rygg===rygg);if(!q){q={hem,rygg,ben:id[ben],g:new T.Group(),lage:new T.Matrix4()};q.g.matrixAutoUpdate=false;r.g.add(q.g);m.faste.push(q)}
   q.lage.makeScale(sx,sy,sx).setPosition(x,y,z)}
  // handens mitt i viloläget (DELAR) är där gubbens hand sitter, .31 under armbågen
  for(const q of m.hander){const v=noll[id['lowerarm'+q.s]].clone().multiply(D.Qi[id['lowerarm'+q.s]]).invert(),k=s/L;q.lage.compose(new T.Vector3((q.s==='_l'?1:-1)*.815,1.477,-.062).add(new T.Vector3(0,.31*k,0).applyQuaternion(v)),v,new T.Vector3(k,k,k))}
  const H=r.g.userData.trangt?.8:HUVUD;fast(r.head,'head',0,1.665+.165*(H-1),.02,s*H,s*H)   // trangt: i en bil, där taket är lågt
  fast(r.g,'spine_02',0,0,BALZ+.016);fast(r.g,'spine_03',0,0,BALZ-.012,s/L,s,true)   // trycken på bröstet och på ryggen
  for(const [hip,knee,k] of r.legs){const n=k>0?'l':'r';fast(hip,'thigh_'+n,k*.1,O[id['thigh_'+n]].y,.006);fast(knee,'foot_'+n,k*.1,.05+.378*s,0)}
 }
 for(const q of m.faste)if(q.hem===r.head)while(r.head.children.length)q.g.add(r.head.children[0])
 for(const x of (r.decals||[]).flat()){const q=m.faste.find(q=>q.hem===x.parent&&q.rygg===!!x.rygg);if(q)q.g.add(x)}
}

// Oskar 0.276: folket på stan. q är en klädd mannekäng som bara lånas ut: kroppen, ansiktet, håret och ryggsäcken blir ett enda nät som sätts på
// gubben r, så att en person ritas med ett anrop. Gubbens leder är kvar, så gång, slag, fall och sittande fungerar som förut.
export const redo=()=>!!D&&!globalThis.KVCPU
export const forbered=()=>{if(!globalThis.KVCPU&&!D)(hamtar??=hamta().catch(e=>{console.error('Mannekängen:',e);hamtar=null}));return hamtar||Promise.resolve()}
const FOLKMAT=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,shadowSide:T.BackSide})
function ihop(a){
 const P=[],N=[],C=[],I=[],V=[],q=a.r,nm=new T.Matrix3(),M=new T.Matrix4(),v=new T.Vector3(),ut={}
 const lagg=(geo,ben,mat,col)=>{const ix=geo.index,p=geo.attributes.position,n=geo.attributes.normal,c=geo.attributes.color,b=geo.attributes.skinIndex;if(mat)nm.getNormalMatrix(mat)
  for(let i=0,l=ix?ix.count:p.count;i<l;i++){const j=ix?ix.getX(i):i;v.fromBufferAttribute(p,j);if(mat)v.applyMatrix4(mat);P.push(v.x,v.y,v.z)
   v.fromBufferAttribute(n,j);if(mat)v.applyMatrix3(nm);v.normalize();N.push(v.x*127,v.y*127,v.z*127)
   for(const k of ['r','g','b']){const x=c?c[k==='r'?'getX':k==='g'?'getY':'getZ'](j):1;C.push(Math.min(255,Math.round(x*(col?col[k]:1)*255)))}
   if(b){const w=geo.attributes.skinWeight;for(let k=0;k<4;k++){I.push(b.array[j*4+k]);V.push(w.array[j*4+k]*255)}}else{I.push(ben,0,0,0);V.push(255,0,0,0)}}}
 lagg(a.nat.geometry)
 for(const f of a.faste)for(const c of f.g.children){if(!c.isMesh||!c.visible||!c.layers.mask||c.material.map)continue
  c.updateMatrix();M.copy(f.lage).multiply(c.matrix)
  if(c.userData.ansikte&&q.ansikte?.f)ut.ogon={o:P.length/3,f:q.ansikte.f,M:M.clone()}
  lagg(c.geometry,f.ben,M,c.material.vertexColors?null:c.material.color)}
 const s=1/SKALA,L=q.langd||1,hv=a.faste.find(f=>f.hem===q.head)
 // Oskar 0.279: hatt = saker på huvudet (hjälm, pipa), extra = saker på bröstet (fluga, spännen), i gubbens mått
 for(const c of q.hatt||[]){c.updateMatrix();lagg(c.geometry,hv.ben,M.copy(hv.lage).multiply(c.matrix),c.material.color)}
 for(const c of q.extra||[]){c.updateMatrix();M.makeScale(s,s/L,s).setPosition(0,0,BALZ+(c.position.z<0?-.012:.016)).multiply(c.matrix);lagg(c.geometry,D.id.spine_03,M,c.material.color)}
 for(const {m:c,kind,p,plan} of q.bodyParts)if(kind==='t'&&!plan&&p.z<-.1){c.updateMatrix();M.makeScale(s,s/L,s).setPosition(0,0,BALZ-.012).multiply(c.matrix);lagg(c.geometry,D.id.spine_03,M,c.material.color)}   // ryggsäcken
 const g=new T.BufferGeometry(),W=new Uint8Array(V.map(Math.round))
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),3,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(C),3,true))
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(I),4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,true));g.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4)
 if(ut.ogon){   // blinkningen (ansikte.js) flyttar bara ögonlockens hörn i det gemensamma nätet
  const {o,f,M}=ut.ogon,bas={},DD={},ror=f.ror.map(i=>i+o),e=M.elements
  for(const i of f.ror)for(let k=0;k<3;k++){const j=(i+o)*3+k;bas[j]=P[j];DD[j]=e[k]*f.D[i*3]+e[4+k]*f.D[i*3+1]+e[8+k]*f.D[i*3+2]}
  ut.ogon={ansikte:{m:{parent:true},f:{g,bas,D:DD,ror},nasta:0,b:0}}}
 return {g,ogon:ut.ogon}
}
export function folkM(r,q,gamla){
 const a=alla.get(q.g);if(!a||!redo()||alla.get(r.g))return false
 const A=leder(r).flat(),B=leder(q).flat(),skugga=!gamla.length||gamla.some(m=>m.castShadow),m=bygg(r),{g,ogon}=ihop(a);m.folk=true;m.byte={pa:false,led:A,gammal:A.map(j=>j.position.clone()),ny:B.map(j=>j.position.clone()),bitar:gamla.map(m=>[m,m.parent]),langd:[r.langd,q.langd]};m.ogon=ogon;m.nat.geometry.dispose();m.nat.geometry=g;m.nat.material=FOLKMAT;m.nat.castShadow=skugga;m.ut=a.ut
 m.hander.forEach((h,i)=>h.lage.copy(a.hander[i].lage))
 const h=a.faste.find(f=>f.hem===q.head),f={hem:r.head,ben:h.ben,g:new T.Group(),lage:h.lage.clone()};f.g.matrixAutoUpdate=false;r.g.add(f.g);m.faste.push(f);folkVal(r,true)   // f: det gubben har på huvudet
 a.nat.geometry.dispose();q.ansikte?.m.geometry.dispose();q.torso?.dispose();return true
}
// Grafik Hög: mannekäng. Grafik Låg: gubben som den såg ut förut, med sina egna bitar och mått
export function folkVal(r,pa){
 const m=alla.get(r.g),b=m?.byte;if(!b||b.pa===pa)return
 b.pa=pa;m.nat.visible=pa;m.nu=0;r.langd=b.langd[+pa];b.led.forEach((j,i)=>j.position.copy((pa?b.ny:b.gammal)[i]))
 for(const [q,hem] of b.bitar)if(pa)q.removeFromParent();else hem.add(q)
 const f=m.faste[0];while((pa?r.head:f.g).children.length)(pa?f.g:r.head).add((pa?r.head:f.g).children[0])
}
// en sittande eller stillastående figur som vanliga hörn, färdigt ställd efter gubbens leder (folket på bussen)
export function stillbild(q){
 const a=alla.get(q.g);if(!a)return null
 stall(a);const {g}=ihop(a),p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,b=g.attributes.skinIndex.array,w=g.attributes.skinWeight.array,B=a.sk.boneMatrices,P=[],N=[],C=[],W=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3()
 for(let i=0;i<p.count;i++){const e=W.elements;e.fill(0);for(let k=0;k<4;k++){const u=w[i*4+k]/255;if(u)for(let z=0;z<16;z++)e[z]+=B[b[i*4+k]*16+z]*u}e[3]=e[7]=e[11]=0;e[15]=1;W.premultiply(q.g.matrixWorld);nm.getNormalMatrix(W)
  v.fromBufferAttribute(p,i).applyMatrix4(W);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c.getX(i),c.getY(i),c.getZ(i))}
 g.dispose();a.nat.geometry.dispose();return {P,N,C}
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
// Oskar: fall och träffar (Mesh2Motion). klippM spelar klippet namn vid sekunden t, så länge den anropas varje bildruta efter gang(). Svarar false när gubben inte är mannekängen
const FALL=['fallA','fallB','fallC','fallD'],TRAFF=['slagen1','slagen2','slagen3']
export function klippM(g,namn,t){
 const m=har(g),k=D?.klipp[namn];if(!m||!k)return false
 const nu=performance.now(),u=kl(t/k.langd)*(k.antal-1)/k.antal;if(m.kl&&m.kl.n!==namn&&nu-m.klAt<300){m.klF=m.kl;m.klFw=1}
 m.kl={n:namn,u};m.klAt=nu;return true}
// faller på sätt nr (0 till 3). langd = sekunder på marken innan man rest sig igen, 0 = ligger kvar. De långa fallen spelas snabbare
export function fallM(g,nr,t,langd=0){
 const n=FALL[nr&3],k=D?.klipp[n];if(!k)return false
 if(langd&&nr&3&&t>langd-1.35)return klippM(g,'upp',(t-langd+1.35)*1.15)   // från rygg: sätter sig upp och reser sig. Från knä: samma väg tillbaka
 const f=Math.max(1,k.langd/1.6),ner=k.langd/f,upp=langd?kl((langd-t)/1.05):1
 return klippM(g,n,upp<1&&t>langd-1.05?k.langd*upp*upp*(3-2*upp):Math.min(t,ner)*f)}
// hoprullad på marken (q = 0 till 1) ovanpå ett fall. stot = när den senaste sparken träffade (performance.now)
export function fosterM(g,q,stot){const m=har(g);if(!m)return false;m.fo=kl(q);m.foAt=performance.now();if(stot)m.foStot=stot;return true}
const har=g=>{const m=g&&alla.get(g);return m?.nat.visible?m:null}
export function duckM(g,q){const m=har(g);if(!m)return false;m.duk=kl(q);return true}
export function rullaM(g,t,vrid=0){
 const m=har(g);if(!m||!(t>=0&&t<RULL.tid))return false
 m.rullAt=performance.now();m.rullU=t/RULL.tid*RULL.slut;m.rullV=Math.atan2(Math.sin(vrid),Math.cos(vrid));return true}
// armens mått på en gubbe som följer lederna (filmen på tåget): axelns läge, överarmens längd och vägen från armbågen till handens mitt med armen rakt ner
function armM(g,k){const m=har(g);if(!m||!m.nyckel)return null;const {id,O}=D,s=k>0?'_l':'_r',a=id['upperarm'+s],u=id['lowerarm'+s],h=id['hand'+s],S=SKALA*(m.r.langd||1)
 const v=new T.Vector3(k*.815,1.477,-.062).sub(O[u]).applyQuaternion(new T.Quaternion().setFromUnitVectors(O[h].clone().sub(O[u]).normalize(),new T.Vector3(0,-1,0))).multiplyScalar(S)
 return {axel:O[a].clone().add(new T.Vector3(m.ut[id['clavicle'+s]]||0,0,0)).multiplyScalar(S),l:O[a].distanceTo(O[u])*S,v}}
globalThis.KVMANNE={gang,slag(g){const m=alla.get(g);if(m)m.slagAt=performance.now()},emote:emoteM,duck:duckM,rulla:rullaM,klipp:klippM,fall:fallM,foster:fosterM,TRAFF,har:g=>!!har(g),RULL,LUGN,av:g=>alla.get(g),arm:armM,ben:n=>D.id[n],
 // överkroppen på höjden y i viloläget: [halva bredden, djup framåt, djup bakåt]
 skiva:(m,y)=>{const R=m.r.matt.R,h=kl(y*SKALA,R[0][0],R.at(-1)[0]);let j=0;while(j<R.length-2&&h>R[j+1][0])j++;const v=(h-R[j][0])/(R[j+1][0]-R[j][0]);return [1,2,3].map(q=>(R[j][q]+(R[j+1][q]-R[j][q])*v)/SKALA)}}
