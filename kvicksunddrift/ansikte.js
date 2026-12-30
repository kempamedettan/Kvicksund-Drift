// Oskar 0.273: mannekängens ansikte, low poly. Formerna (en man och en kvinna, 860 ytor) kommer ur GNM Head från Google (Apache 2.0, se
// gnm-LICENSE.txt) och är förenklade i Blender till ansiktsdata.js. Vi har ändrat proportionerna så att frisyrer, kepsar och glasögon passar.
// Läppar, smink, skägg och ögonbryn är färg på ytorna, så gubbens gamla bitar för sådant göms när ansiktet är på.
import * as T from './three.js'
import {YTOR,MAN,KVINNA} from './ansiktsdata.js'
const las=(s,K)=>new K(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),kl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mjuk=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)}
const MAT=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),C=h=>new T.Color(h)
const BLINK=.17   // sekunder från öppet till öppet
let F=null
// var skägget sitter. sort som i kroppOn (life.js): 1 mustasch, 2 getskägg, 3 och 4 helskägg, 5 stubb, 6 stort helskägg
const mustasch=(x,y,z)=>x<.05&&y>-.084&&y<-.058&&z>.115
const hakskagg=(x,y,z)=>x<.034&&y<-.108&&z>.075
const helskagg=(x,y,z)=>y<-.068+kl((x-.05)*.62,0,.07)&&z>-.035&&!(x<.03&&y>-.112&&z>.13)
const skagg=(s,x,y,z)=>s>0&&(mustasch(x,y,z)||s===2&&hakskagg(x,y,z)||s>2&&helskagg(x,y,z))
// u = fyllig, n = mager (0 till 1), a = {kv,u,n,smink,sk}
function form(a,hud,har,skaggfarg){
 F??=las(YTOR,Uint16Array)
 const K=a.kv?KVINNA:MAN,q=K.p??=Float32Array.from(las(K.v,Int16Array),v=>v/1e4),bl=new Float32Array(q.length);K.bi.forEach((i,j)=>{for(let k=0;k<3;k++)bl[i*3+k]=K.b[j*3+k]/1e4})
 const tjock=a.sk===6?.02:a.sk===3||a.sk===4?.012:a.sk===5?.001:.006
 const bred=(x,y)=>x*(1+a.u*.2*mjuk(.0,-.09,y)-a.n*.07*mjuk(.02,-.07,y))
 const V=new Float32Array(q.length);for(let i=0;i<q.length;i+=3){let x=q[i],y=q[i+1],z=q[i+2]
  if(skagg(a.sk,Math.abs(x),y,z)){const l=Math.hypot(x,y+.05,z)||1;x+=x/l*tjock;z+=z/l*tjock;y+=Math.min(0,(y+.05)/l)*tjock*1.4}
  V[i]=bred(x,y);V[i+1]=y-a.u*.014*mjuk(-.08,-.16,y);V[i+2]=z}
 const P=[],D=[],R=[],ror=[],hudmork=hud.clone().multiply(C(0xf2e2dc)),lapp=a.kv?hud.clone().lerp(C([0xb9695f,0xc4645f,0xc02a3c,0x9b1748][a.smink]??0xb9695f),a.smink?.85:.6):hud.clone().multiply(new T.Color(.74,.5,.47))
 const skf=a.sk===5?hud.clone().lerp(skaggfarg,.38):skaggfarg,skugga=a.smink===3?C(0x8a6cc0):C(0xb98a78),rouge=a.smink===3?C(0xe08a8a):C(0xe09c84)
 const punkt=(p,c,d)=>{if(d)ror.push(P.length/3);P.push(p[0],p[1],p[2]);D.push(d?.[0]||0,d?.[1]||0,d?.[2]||0);R.push(c.r,c.g,c.b)}
 const yta=(ps,c,ds)=>{for(let i=2;i<ps.length;i++)for(const k of [0,i-1,i])punkt(ps[k],c,ds?.[k])}
 for(let f=0;f<F.length/3;f++){const v=[0,1,2].map(k=>F[f*3+k]),m=[0,1,2].map(k=>(q[v[0]*3+k]+q[v[1]*3+k]+q[v[2]*3+k])/3),x=Math.abs(m[0]),y=m[1],z=m[2]
  let c=hud;if(skagg(a.sk,x,y,z))c=skf
  else if(a.kv&&a.smink>1&&x>.03&&x<.092&&y>.009&&y<.03&&z>.09)c=hud.clone().lerp(skugga,.6)
  else if(a.kv&&a.smink&&x>.062&&x<.115&&y>-.07&&y<-.026&&z>.05)c=hud.clone().lerp(rouge,.22)
  else if(x>.135&&z<.03&&y<.03)c=hudmork   // öronen
  yta(v.map(i=>[V[i*3],V[i*3+1],V[i*3+2]]),c,v.map(i=>bl[i*3]||bl[i*3+1]||bl[i*3+2]?[bl[i*3],bl[i*3+1],bl[i*3+2]]:null))}
 // läpparna: rena band som följer munnens kant (landmärkena 48 till 67: ytterkanten runt om och sedan innerkanten)
 {const l=K.lapp.map(([x,y,z])=>[bred(x,y),y+2.2*x*x,z+.0035]),m=l.map(p=>[p[0],p[1],p[2]+.0015]),ner=lapp.clone().lerp(hud,.16),ov=lapp.clone().multiplyScalar(.86)
  for(const [y,i,c] of [[[0,1,2,3,4,5,6],[12,12,13,14,15,16,16],ov],[[6,7,8,9,10,11,0],[16,16,17,18,19,12,12],ner]])for(let t=0;t<6;t++)yta([l[y[t]],l[y[t+1]],m[i[t+1]],m[i[t]]],c)}
 // ögonen: en halv kantig kula, iris, pupill och en liten ljusprick
 const [[e0,e1],[i0,i1]]=K.oga,em=[0,1,2].map(k=>(e0[k]+e1[k])/2),er=[0,1,2].map(k=>(e1[k]-e0[k])/2),im=[0,1].map(k=>(i0[k]+i1[k])/2),ir=[0,1].map(k=>(i1[k]-i0[k])/2)
 const vit=C(0xeeece4),iris=C(a.ljus?0x3f6d94:0x4a2c18),pupill=C(0x0d0a0a),frans=a.kv?C(0x17110f):har.clone().multiplyScalar(.45).lerp(hud,.25)
 for(const s of [1,-1]){
  const e=(r,i)=>{const t=r/8*Math.PI,f=(i+.5)/4*Math.PI;return [s*em[0]+er[0]*Math.sin(t)*Math.cos(f),em[1]+er[1]*Math.sin(t)*Math.sin(f),em[2]+er[2]*Math.cos(t)-.002]}
  for(let r=0;r<3;r++)for(let i=0;i<8;i++)yta([e(r,i),e(r+1,i),e(r+1,i+1),e(r,i+1)],vit)
  const skiva=(k,z,c,dx=0,dy=0,n=8)=>yta(Array.from({length:n},(_,i)=>{const f=(i+.5)/n*2*Math.PI;return [s*im[0]+dx+ir[0]*k*Math.cos(f),im[1]+dy+ir[1]*k*Math.sin(f),e1[2]+z]}),c)
  skiva(1.2,0,iris);skiva(.62,.0006,pupill);skiva(.24,.0012,vit,.0045,.005,4)
  // ögonbryn och kanten på övre ögonlocket
  const h=a.kv?.0075:.0115,rad=K.bryn.map((p,t)=>{const hh=h*(1-.13*t),x=s*p[0];return [[x,p[1]+hh,p[2]+.004],[x,p[1]-hh*.6,p[2]+.007]]})
  for(let t=0;t<4;t++)yta([rad[t][0],rad[t][1],rad[t+1][1],rad[t+1][0]],har)
  const hl=a.kv?.0058:.003,lk=(l,ut)=>l.map(([x,y,z],t)=>[[s*(x+(ut&&t===3?.006:0)),y+hl*(t?1:.4),z+.0025],[s*x,y-.0008,z+.0045]]),A=lk(K.lock,a.kv),B=lk(K.lockb,a.kv),d=(t,j)=>A[t][j].map((v,k)=>B[t][j][k]-v)
  for(let t=0;t<3;t++)yta([A[t][0],A[t][1],A[t+1][1],A[t+1][0]],frans,[d(t,0),d(t,1),d(t+1,1),d(t+1,0)])}
 const g=new T.BufferGeometry(),pos=new Float32Array(P);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(R),3));g.computeVertexNormals()
 return {g,bas:pos.slice(),D,ror}
}
// Sätter ansiktet på gubben r. g = gruppen som följer mannekängens huvud (m2m.js), pa = false tar bort det.
export function ansikte(r,g,pa){
 if(!pa){r.ansikte?.m.removeFromParent();return}
 const a=r.matt.ansikte,har=r.hairBase?.material.color??C(0x553320),kod=r.hairCode?.split('.')[1],skf=kod==='9'?C(0xa4532c):har
 const nyckel=JSON.stringify([a,r.skinMat.color,har,kod]),A=r.ansikte??={m:new T.Mesh(new T.BufferGeometry(),MAT),nyckel:'',nasta:0,b:0}
 if(A.nyckel!==nyckel){A.nyckel=nyckel;A.m.geometry.dispose();const f=form({...a,ljus:kod==='2'||kod==='3'},r.skinMat.color,har,skf);A.m.geometry=f.g;A.f=f;A.b=0;A.m.castShadow=true;A.m.userData.ansikte=true}
 if(A.m.parent!==g)g.add(A.m)
 // gubbens egna bitar som ansiktet ersätter: skallen, öronen, ögonen, sminket, kinderna och skägget (men inte de långa skäggen)
 const gom=m=>{m.layers.mask=0},egen=new Set(r.egnaBitar)
 for(const m of g.children)if(egen.has(m)&&(m.material===r.skinMat||m.scale.x<.03))gom(m)
 for(const m of r.fett)if(m.parent===g){if(Math.abs(m.position.x)>.165){if(!m.userData.flyttad){m.userData.flyttad=true;m.position.y-=.05;m.position.x*=.97;m.position.z+=.012}}else gom(m)}   // örhängena flyttas till de nya örsnibbarna
 r.beard.forEach((m,i)=>{if(!(i>0&&(a.sk===2||a.sk===4)))gom(m)})
}
// ögonen blinkar. Bara de hörn som rör sig räknas om, och bara medan det händer
export function blinka(r,nu){
 const A=r.ansikte;if(!A?.m.parent||!A.f)return
 if(!A.nasta)A.nasta=nu+800+Math.random()*3500
 const t=(nu-A.nasta)/1000/BLINK;let b=t<0?0:t<1?Math.sin(t*Math.PI)**.6:0;if(t>=1)A.nasta=nu+(Math.random()<.12?120:1800+Math.random()*4200)
 if(b===A.b)return
 A.b=b;const {g,bas,D,ror}=A.f,p=g.attributes.position;for(const i of ror)for(let k=i*3;k<i*3+3;k++)p.array[k]=bas[k]+D[k]*b
 p.needsUpdate=true
}
