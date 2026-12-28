// William 0.226: hoppet vid Stensjöpärlan. Ett biltransportsläp har lossnat från en trasig bärgningsbil och står på snedden med
// nosen på några lastpallar. Ta sats på Kvicksundsvägen, rakt genom parkeringen vid garagen och ut på körplåtarna, så flyger man
// över sundet. platser.js lägger golvet (golv), life.js ritar (hopp). Alla mått står här uppe.
import {heightAt} from './terrain.js'
import {bygge} from './tag.js'
const {cos,sin,atan2,hypot,PI}=Math
const S=[9.79,-187.56],A=-1.92865   // samma som bron: s längs bron, r åt öster
const at=(s,r)=>[S[0]+cos(A)*s-sin(A)*r,S[1]+sin(A)*s+cos(A)*r]
const KANT=at(165,31),MAL=[66,-143],TH=atan2(MAL[1]-KANT[1],MAL[0]-KANT[0]),LEN=8.5,LYFT=2.6,BRED=3.8,PLAT=[175,221]
export const HOPP={kant:KANT,mitt:[KANT[0]-cos(TH)*LEN/2,KANT[1]-sin(TH)*LEN/2],a:TH,
 // plåtarna räknas som hårt underlag
 plat(x,z){const dx=x-S[0],dz=z-S[1],s=dx*cos(A)+dz*sin(A),r=dz*cos(A)-dx*sin(A);return s>163&&s<PLAT[1]+2&&Math.abs(r-31)<2.6},
 fri(x,z){const dx=x-S[0],dz=z-S[1],s=dx*cos(A)+dz*sin(A),r=dz*cos(A)-dx*sin(A);return s>155&&s<PLAT[1]+2&&Math.abs(r-31)<3.2}}
// ang och max: utgångsvinkeln och hur högt man får åka upp (m/s)
export function golv(D,addPad,RAMPS){
 const [x,z]=HOPP.mitt,y=heightAt(D,x,z),o=addPad(x,z,TH,LEN,BRED,y+.05,y+LYFT)
 RAMPS.push({o,c:cos(TH),s:sin(TH),ang:.47,max:26,hopp:'stensjo'})
 const B=BIL;D.fixtures.push([B.x,B.z,8.4,2.6,B.a,3])
}
const BIL=(()=>{const [x,z]=at(176,22.5);return {x,z,a:TH+.32}})()
export function hopp({T,scene,D}){
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),Y=(x,z)=>heightAt(D,x,z)
 const lagg=(B,x,y,z,a)=>{const m=new T.Mesh(B.klar(),mat);m.position.set(x,y,z);m.rotation.y=-a-PI/2;m.castShadow=m.receiveShadow=true;m.userData.ingenSno=true;scene.add(m);return m}
 // ---- släpet: framåt är -z, lutningen v
 {const B=bygge(T),v=atan2(LYFT,LEN),L=hypot(LEN,LYFT),[x,z]=HOPP.mitt,GUL=0xf0b323,SV=0x1c1e21,ST=0x7d858b
  const t=(u,h,l,w,hh,d,f)=>B.box(u,LYFT/2-l*sin(v)+h*cos(v),l*cos(v)+h*sin(v),w,hh,d,f,v)
  for(const s of [-1,1]){
   for(let i=0;i<9;i++)t(s*1.02,-.05,-L/2+(i+.5)*L/9,1.35,.09,L/9-.03,i%2?0x8d959b:0x838b91)   // körbanorna
   for(let i=0;i<18;i++)t(s*1.84,.1,-L/2+(i+.5)*L/18,.12,.3,L/18,i%2?GUL:SV)                    // varselrandiga kanter
   t(s*1.02,-.2,0,.16,.2,L-.2,ST)}
  t(0,-.12,0,.7,.03,L-.3,0x50575c)
  for(let i=0;i<7;i++)t(0,-.19,-L/2+.5+i*(L-1)/6,3.5,.12,.12,ST)
  for(const s of [-1,1]){for(const l of [2.05,2.95]){const y=.42,zz=l;B.ror(s*2.12,y,zz,.42,.28,0x17181b,'x',12,0xb9bfc4)}
   t(s*2.12,.22,2.5,.36,.05,2,0x33383e);B.box(s*1.5,.5,L/2*cos(v)+.02,.5,.16,.05,0xc0241c);B.box(s*1.9,.5,L/2*cos(v)+.02,.2,.16,.05,0xf08a24)}
  // draget hänger ner från nosen
  const n=-LEN/2;for(const s of [-1,1])B.quad([s*1.1-.06,LYFT-.2,n],[s*1.1+.06,LYFT-.2,n],[.06,.35,n-2.1],[-.06,.35,n-2.1],ST);B.box(0,.3,n-2.15,.22,.2,.35,SV)
  // lastpallarna under nosen
  for(let k=0;k<13;k++){const y=.02+k*.155,q=((k*37)%7-3)*.03;for(const j of [-.4,0,.4])B.box(q+j,y+.05,n+.75,.12,.09,1.1,0x8a6a45);for(let i=0;i<4;i++)B.box(q,y+.115,n+.3+i*.3,1.25,.03,.18,k%3?0xb08d5f:0xa37f52)}
  lagg(B,x,Y(x,z),z,TH)}
 // ---- körplåtarna över gräset och rabatten
 // en enda form i världens mått, utan ingenSno: då växer inget gräs där (natur.js) och snön lägger sig på dem
 {const B=bygge(T),n=Math.round((PLAT[1]-PLAT[0])/2.95)
  for(let i=0;i<n;i++){const s=PLAT[1]-1.5-i*2.95,[x,z]=at(s,31),a=A+((i*29)%5-2)*.012,y=Math.max(...[0,1.4,-1.4].map(t=>Y(...at(s+t,31))))+.06
   const p=(f,r,h=0)=>[x+cos(a)*f-sin(a)*r,y+h,z+sin(a)*f+cos(a)*r],ruta=(l,w,f0,h,f)=>{B.quad(p(f0-l,-w,h),p(f0+l,-w,h),p(f0+l,w,h),p(f0-l,w,h),f);const K=[[f0-l,-w],[f0+l,-w],[f0+l,w],[f0-l,w]];K.forEach((q,k)=>{const e=K[(k+1)%4];B.quad(p(...q,h),p(...e,h),p(...e,h-.09),p(...q,h-.09),0x4a5055)})}
   ruta(1.45,2.15,0,0,[0x6f767b,0x7a8186,0x666d72][i%3]);for(const r of [-1.5,-.5,.5,1.5]){const q=(l,w)=>[p(-l,r-w,.012),p(l,r-w,.012),p(l,r+w,.012),p(-l,r+w,.012)];B.quad(...q(1.25,.03),0x8b9297)}}
  const m=new T.Mesh(B.klar(),mat);m.receiveShadow=true;scene.add(m)}
 // ---- bärgningsbilen: hytten är tippad framåt och motorn ligger bar
 const B=bygge(T),OR=0xe8792b,VIT=0xf1efe8,MO=0x24272b,vb=.72,hz=-3.7,hy=.75
 const h=(x,y,z,w,hh,d,f,e=0)=>{const dy=y-hy,dz=z-hz;B.box(x,hy+dy*cos(vb)+dz*sin(vb)*1,hz+dz*cos(vb)-dy*sin(vb),w,hh,d,f,-vb+e)}
 B.box(0,.75,.3,.9,.24,8,MO);B.box(0,1.12,1.5,2.4,.14,5.2,0x8d959b);for(const s of [-1,1]){B.box(s*1.2,1.2,1.5,.08,.3,5.2,OR);for(let i=0;i<4;i++)B.box(s*1.245,1.2,-.6+i*1.35,.02,.14,.5,VIT)}
 for(const z of [-2.6,1.6,2.8])for(const s of [-1,1])B.ror(s*1.05,.5,z,.5,.34,0x17181b,'x',14,0xc9ced2)
 h(0,1.5,-2.95,2.3,1.5,1.5,OR);h(0,2.32,-2.9,2.2,.16,1.5,VIT);h(0,1.75,-3.72,2,.68,.05,0x26323a);for(const s of [-1,1]){h(s*1.16,1.72,-3,.03,.6,.95,0x26323a);h(s*.8,.98,-3.72,.4,.2,.06,0xfff3c8);h(s*1.36,1.8,-3.6,.12,.42,.16,MO)}h(0,1.02,-3.72,1,.3,.05,MO);h(0,1.3,-3.73,1.7,.12,.04,VIT)
 B.box(0,1.25,-2.5,.85,.75,1.1,0x5d646a);B.box(0,1.7,-2.5,.6,.16,.8,0xb0372c);for(const s of [-1,1])B.box(s*.32,1.82,-2.5,.14,.1,.8,0x9aa1a6);B.box(.5,1.35,-1.95,.2,.9,.2,0x3a3f43);B.box(0,1.35,-3.1,.95,.8,.12,0x3a4046)
 B.box(0,1.75,-.9,2.2,1.1,.14,OR);B.box(.5,2.35,-.75,.2,.2,.6,MO);for(const s of [-1,1])B.quad([s*.1,1.22,3.9],[s*.1+.12,1.22,3.9],[s*.1+.12,2.6,-.7],[s*.1,2.6,-.7],0x9aa1a6)
 B.box(.7,.04,-4.9,1.6,.015,1.1,0x1b1c1e);B.box(-.3,.035,-5.2,.9,.012,.7,0x1f2022)
 const by=Y(BIL.x,BIL.z);lagg(B,BIL.x,by,BIL.z,BIL.a)
 // varningsljus som blinkar efter klockan (ingen egen tick: färgen sätts när den ritas)
 for(const s of [-1,1]){const lm=new T.MeshBasicMaterial({color:0xffa51f}),b=new T.Mesh(new T.BoxGeometry(.4,.2,.22),lm),x=s*.75,z=-.9,a=BIL.a;b.position.set(BIL.x-cos(a)*z-sin(a)*x,by+2.42,BIL.z-sin(a)*z+cos(a)*x);b.rotation.y=-a-PI/2
  b.onBeforeRender=()=>lm.color.setHex(Math.floor(((globalThis.KVM?.now?.()??Date.now())%900)/450)===(s>0?1:0)?0xffb02e:0x6b3d10);scene.add(b)}
 // koner och varningstriangel
 for(const [s,r] of [[176,35.6],[171,35.4],[176,26.6],[171,26.8],[222,28.3],[222,33.7]]){const [x,z]=at(s,r),C=bygge(T);C.box(0,.03,0,.42,.06,.42,0x1c1e21);for(let i=0;i<4;i++){const w=.3-i*.065;C.box(0,.14+i*.15,0,w,.15,w,i%2?VIT:0xf05a1e)}lagg(C,x,Y(x,z),z,s*.7)}
 {const [x,z]=at(226,34.6),C=bygge(T),p=(k,q)=>[cos(k*2*PI/3+PI/2)*q,.42+sin(k*2*PI/3+PI/2)*q,0];for(let k=0;k<3;k++)C.quad(p(k,.48),p(k+1,.48),p(k+1,.27),p(k,.27),0xe0301e);C.box(0,.06,0,.5,.04,.3,0x1c1e21);lagg(C,x,Y(x,z),z,A)}
}
