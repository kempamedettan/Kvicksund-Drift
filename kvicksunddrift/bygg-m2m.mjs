// Oskar 0.237: bygger m2m.bin: skelettet och rörelserna till figuren Mannekäng, från Mesh2Motion (CC0, se m2m-LICENSE.txt).
// Själva kroppen är lådor och klot i spelets stil och står i DELAR i m2m.js.
//   node bygg-m2m.mjs <mapp med glb-filerna> <meshopt_decoder.module.js från three.js> <motion.npz från Kimodo> m2m.bin
// Mappen ska ha model.glb, idle-a.glb, walk.glb, jog.glb, sprint.glb, jump-air.glb, crouch-idle.glb, crouch-walk.glb, roll.glb, death-a till death-d, hit-head, hit-chest, hit-knockback och laytoidle från static/assets/human i
// https://github.com/Mesh2Motion/mesh2motion-app. Dansen är gjord med Kimodo (Apache 2.0): kimodo-soma-rp/06_root_waypoints/motion.npz
// under kimodo/assets/demo/examples i https://github.com/nv-tlabs/kimodo. Filen läses av m2m.js, formatet står i `ut` längst ner.
import fs from 'node:fs'
import zlib from 'node:zlib'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
const [mapp,avkodare,dansfil,malfil]=process.argv.slice(2)
const {MeshoptDecoder}=await import(pathToFileURL(path.resolve(avkodare)));await MeshoptDecoder.ready
const KLIPP=[['std','idle-a'],['ga','walk'],['jogg','jog'],['spring','sprint'],['hopp','jump-air'],['huk','crouch-idle'],['smyg','crouch-walk'],['rull','roll'],
 ['fallA','death-a'],['fallB','death-b'],['fallC','death-c'],['fallD','death-d'],['slagen1','hit-head'],['slagen2','hit-chest'],['slagen3','hit-knockback'],['upp','laytoidle']],FPS=30
// benen som rör sig i klippen (fingrarna får en avslappnad hand ur std)
const ROR=/^(pelvis|spine_0[123]|neck_01|head|clavicle_[lr]|upperarm_[lr]|lowerarm_[lr]|hand_[lr]|thigh_[lr]|calf_[lr]|foot_[lr]|ball_[lr])$/

// ---------- läsa glb ----------
function las(f){
 const b=fs.readFileSync(path.join(mapp,f+'.glb')),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),vyer=[]
 const vy=i=>{if(vyer[i])return vyer[i];const v=j.bufferViews[i],c=v.extensions?.EXT_meshopt_compression
  if(!c)return vyer[i]=bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)
  const u=new Uint8Array(c.count*c.byteStride);MeshoptDecoder.decodeGltfBuffer(u,c.count,c.byteStride,bin.subarray(c.byteOffset||0,(c.byteOffset||0)+c.byteLength),c.mode,c.filter);return vyer[i]=Buffer.from(u.buffer)}
 const acc=i=>{const a=j.accessors[i],v=vy(a.bufferView),k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],s={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4}[a.componentType],steg=j.bufferViews[a.bufferView].byteStride||k*s,ut=[]
  for(let e=0;e<a.count;e++)for(let q=0;q<k;q++){const o=(a.byteOffset||0)+e*steg+q*s;let x
   switch(a.componentType){case 5120:x=v.readInt8(o);if(a.normalized)x=Math.max(-1,x/127);break;case 5121:x=v[o];if(a.normalized)x/=255;break;case 5122:x=v.readInt16LE(o);if(a.normalized)x=Math.max(-1,x/32767);break
    case 5123:x=v.readUInt16LE(o);if(a.normalized)x/=65535;break;case 5125:x=v.readUInt32LE(o);break;default:x=v.readFloatLE(o)}ut.push(x)}
  return ut}
 return {j,acc,vy}}
const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]
const vrid=(q,v)=>{const p=mul(mul(q,[...v,0]),[-q[0],-q[1],-q[2],q[3]]);return p.slice(0,3)}
const norm=q=>{const l=Math.hypot(...q);return q.map(x=>x/l)}
const ROTQ=norm([-Math.SQRT1_2,0,0,Math.SQRT1_2])   // roten i filerna ligger med z uppåt, här bakas den in i höften

// ---------- skelettet ----------
const M=las('model'),noder=M.j.nodes,skin=M.j.skins[0],foralder={}
noder.forEach((n,i)=>n.children?.forEach(c=>foralder[c]=i))
const ben=[],nr=new Map()   // föräldern alltid före barnet
;(function ga(i){const n=noder[i];if(skin.joints.includes(i)&&n.name!=='root'&&!/leaf/.test(n.name)){nr.set(i,ben.length);ben.push(i)}n.children?.forEach(ga)})(skin.joints.find(i=>noder[i].name==='root'))
const vila=ben.map(i=>{const n=noder[i],p=foralder[i];let t=n.translation||[0,0,0],q=n.rotation||[0,0,0,1];if(!nr.has(p)){t=vrid(ROTQ,t);q=mul(ROTQ,q)}return {n:n.name,p:nr.has(p)?nr.get(p):-1,t,q:norm(q)}})

// ---------- rörelserna ----------
const ror=vila.map((b,i)=>ROR.test(b.n)?i:-1).filter(i=>i>=0),klipp=[],KV=[],HO=[]
for(const [namn,fil] of KLIPP){
 const K=las(fil),an=K.j.animations[0],spar={};let langd=0
 for(const c of an.channels){const s=an.samplers[c.sampler],t=K.acc(s.input),v=K.acc(s.output);langd=Math.max(langd,t.at(-1));if(s.interpolation==='CUBICSPLINE')throw Error('kubisk')
  ;(spar[K.j.nodes[c.target.node].name]??={})[c.target.path]=(T,k)=>{let i=0;while(i<t.length-2&&t[i+1]<=T)i++
   const a=v.slice(i*k,i*k+k),b=t.length>1?v.slice((i+1)*k,(i+1)*k+k):a,u=t.length>1?Math.max(0,Math.min(1,(T-t[i])/(t[i+1]-t[i]))):0,d=k===4&&a.reduce((q,x,z)=>q+x*b[z],0)<0?-1:1
   const r=a.map((x,z)=>x+(d*b[z]-x)*u);return k===4?norm(r):r}}
 const antal=Math.round(langd*FPS),lok=(i,T)=>{const b=vila[i],s=spar[b.n]?.rotation;let q=s?s(T,4):null;if(!q)return b.q;return b.p<0?mul(ROTQ,q):q}
 const hoft=T=>{const s=spar.pelvis?.translation;return s?vrid(ROTQ,s(T,3)):vila[0].t}
 if(namn==='std')vila.forEach((b,i)=>{if(!ROR.test(b.n))b.q=lok(i,0)})   // avslappnade fingrar
 // vilken tid vänster fot är längst fram: där börjar steget (fas 0), så att klippen går i takt med varandra
 const fot=T=>{let q=[0,0,0,1],p=[0,0,0];for(const n of ['pelvis','thigh_l','calf_l','foot_l']){const i=vila.findIndex(b=>b.n===n),d=vrid(q,i?vila[i].t:hoft(T));p=p.map((x,k)=>x+d[k]);q=mul(q,lok(i,T))}return p}
 let fram=0,mz=-9,min=9;for(let f=0;f<antal;f++){const z=fot(f/antal*langd);if(z[2]>mz){mz=z[2];fram=f/antal}min=Math.min(min,z[2])}
 for(let f=0;f<antal;f++){const T=f/antal*langd;for(const i of ror)KV.push(...lok(i,T).map(x=>Math.round(x*32767)));HO.push(...hoft(T))}
 klipp.push({n:namn,antal,langd,fram:/^(std|hopp|huk|rull|fall.|slagen.|upp)$/.test(namn)?0:fram})
 const g=[0,1,2].map(k=>{const l=HO.slice(-antal*3).filter((_,i)=>i%3===k);return [Math.min(...l).toFixed(3),Math.max(...l).toFixed(3)].join('..')})
 console.log(namn,antal,'bilder',langd.toFixed(2),'s, vänster fot fram vid',fram.toFixed(2),'steg',(mz-min).toFixed(2),'m, höften',g.join(' '))
}

// ---------- dansen från Kimodo ----------
// npz = zip med npy-filer. Kimodos 30 leder har varje rotation räknad från samma T-pose som figuren (y upp, z fram), så
// en leds läge här blir Kimodos rotation gånger figurens viloläge.
function npz(fil){
 const b=fs.readFileSync(fil),ut={};let e=b.length-22;while(b.readUInt32LE(e)!==0x06054b50)e--
 for(let i=0,o=b.readUInt32LE(e+16),n=b.readUInt16LE(e+10);i<n;i++){
  const met=b.readUInt16LE(o+10),l=b.readUInt32LE(o+20),nl=b.readUInt16LE(o+28),namn=b.toString('utf8',o+46,o+46+nl),lo=b.readUInt32LE(o+42),st=lo+30+b.readUInt16LE(lo+26)+b.readUInt16LE(lo+28)
  o+=46+nl+b.readUInt16LE(o+30)+b.readUInt16LE(o+32)
  const d=met?zlib.inflateRawSync(b.subarray(st,st+l)):b.subarray(st,st+l),hl=d.readUInt16LE(8),h=d.toString('latin1',10,10+hl)
  if(!h.includes("'<f4'")||h.includes("'fortran_order': True"))continue
  ut[namn.replace('.npy','')]=new Float32Array(new Uint8Array(d.subarray(10+hl)).buffer)}
 return ut}
{
 const Z=npz(dansfil),LED={pelvis:0,spine_01:1,spine_02:2,spine_03:3,neck_01:4,head:6,clavicle_l:10,upperarm_l:11,lowerarm_l:12,hand_l:13,clavicle_r:16,upperarm_r:17,lowerarm_r:18,hand_r:19,thigh_l:22,calf_l:23,foot_l:24,ball_l:25,thigh_r:26,calf_r:27,foot_r:28,ball_r:29}
 const N=Z.posed_joints.length/90,P=(f,j,k)=>Z.posed_joints[(f*30+j)*3+k],FOT=[[24,'foot_l'],[25,'ball_l'],[28,'foot_r'],[29,'ball_r']],TON=20
 const kv=(f,j)=>{const m=[...Z.global_rot_mats.subarray((f*30+j)*9,(f*30+j)*9+9)],[a,b,c,d,e,g,h,i,l]=m,t=a+e+l   // rader först
  let q;if(t>0){const s=2*Math.sqrt(t+1);q=[(i-g)/s,(c-h)/s,(d-b)/s,s/4]}else if(a>e&&a>l){const s=2*Math.sqrt(1+a-e-l);q=[s/4,(b+d)/s,(c+h)/s,(i-g)/s]}else if(e>l){const s=2*Math.sqrt(1+e-a-l);q=[(b+d)/s,s/4,(g+i)/s,(c-h)/s]}else{const s=2*Math.sqrt(1+l-a-e);q=[(c+h)/s,(g+i)/s,s/4,(d-b)/s]}
  return norm(q)}
 const inv=q=>[-q[0],-q[1],-q[2],q[3]],kedja=(lok,hoft)=>{const Q=[],O=[];vila.forEach((b,i)=>{const q=lok(i);if(b.p<0){Q[i]=q;O[i]=hoft}else{Q[i]=norm(mul(Q[b.p],q));O[i]=vrid(Q[b.p],b.t).map((x,k)=>x+O[b.p][k])}});return {Q,O}}
 const V=kedja(i=>vila[i].q,vila[0].t),golv=FOT.map(([j])=>Array.from({length:N},(_,f)=>P(f,j,1)).sort((a,b)=>a-b)[N>>5]),id=n=>vila.findIndex(b=>b.n===n)
 const rutor=[]
 for(let f=0;f<N;f++){
  const G=[],L=vila.map((b,i)=>{G[i]=b.n in LED?norm(mul(kv(f,LED[b.n]),V.Q[i])):norm(mul(G[b.p],b.q));return b.p<0?G[i]:norm(mul(inv(G[b.p]),G[i]))})
  // fötterna lika högt över marken som i förlagan
  const K=kedja(i=>L[i],[0,0,0]),y=Math.min(...FOT.map(([j],q)=>P(f,j,1)-golv[q]))-Math.min(...FOT.map(([,n])=>K.O[id(n)][1]-V.O[id(n)][1]))
  // dansar på stället: den långsamma vandringen över golvet tas bort
  let w=0,mx=0,mzz=0;for(let g=0;g<N;g++){const u=Math.exp(-(((g-f)/14)**2));w+=u;mx+=u*P(g,0,0);mzz+=u*P(g,0,2)}
  rutor.push({L,H:[P(f,0,0)-mx/w,y,P(f,0,2)-mzz/w]})}
 const antal=N-TON   // slutet tonas över i början, så att dansen går runt
 for(let f=0;f<antal;f++){const A=rutor[f],B=rutor[f+antal],u=f<TON?1-f/TON:0,s=u*u*(3-2*u)
  for(const i of ror){const a=A.L[i],b=B?.L[i],d=b&&a.reduce((q,x,k)=>q+x*b[k],0)<0?-1:1;KV.push(...norm(a.map((x,k)=>b?x+(d*b[k]-x)*s:x)).map(x=>Math.round(x*32767)))}
  HO.push(...A.H.map((x,k)=>B?x+(B.H[k]-x)*s:x))}
 klipp.push({n:'dans',antal,langd:antal/30,fram:0});console.log('dans',antal,'bilder från Kimodo')
}

// ---------- ut ----------
// uint32 = längden på texten, texten (JSON, utfylld till jämna 4), sedan delarna i samma ordning som här
const head=Buffer.from(JSON.stringify({ben:vila.map(b=>({n:b.n,p:b.p,t:b.t.map(x=>+x.toFixed(6)),q:b.q.map(x=>+x.toFixed(6))})),ror,klipp}))
const jamn=b=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,32)]),del=(K,l)=>jamn(Buffer.from(new K(l).buffer)),h=jamn(head),n=Buffer.alloc(4);n.writeUInt32LE(h.length)
const ut=Buffer.concat([n,h,del(Float32Array,HO),del(Int16Array,KV)])
fs.writeFileSync(malfil,ut);console.log(ben.length,'ben',(ut.length/1024|0)+' kB')
// kontroll: vilolägets inverser ska stämma med skinnets
const ibm=M.acc(skin.inverseBindMatrices);let fel=0
{const Q=[],P=[];vila.forEach((b,i)=>{const q0=noder[ben[i]].rotation,q=b.p<0?mul(ROTQ,q0):q0;if(b.p<0){Q[i]=q;P[i]=b.t}else{Q[i]=mul(Q[b.p],q);P[i]=vrid(Q[b.p],b.t).map((x,k)=>x+P[b.p][k])}
 const m=ibm.slice(skin.joints.indexOf(ben[i])*16,skin.joints.indexOf(ben[i])*16+16),o=[0,1,2].map(r=>m[r]*P[i][0]+m[4+r]*P[i][1]+m[8+r]*P[i][2]+m[12+r]);fel=Math.max(fel,Math.hypot(...o))})}
console.log('största felet mot skinnet',fel.toFixed(5),'m')
