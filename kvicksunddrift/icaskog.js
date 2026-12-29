// Oskar: skogen runt Ica efter flygfotot (demo). Tät blandskog i gröngult, byggd som träden vid Stensjöpärlan: breda kronor av många
// klumpar, gamla tallar med röd stam, björkar och sly i kanterna. Platserna ligger i icaskog-data.js och är uträknade så att inget träd
// står på en väg, ett hus eller en parkering. Träden ritas i samma rutor om 144 m som resten av skogen, så de finns bara där någon är.
// #gammalskog i adressen visar skogen som den var.
import * as T from './three.js'
import {PLATSER} from './icaskog-data.js'
const {cos,sin,hypot,PI}=Math
export const IN=[38,-153,330]                          // mitten och hur långt ut skogen går
const pa=()=>!globalThis.KVCPU&&!/gammalskog/i.test(location.hash)
// de gamla träden innanför gränsen byts ut
export const inom=(x,z)=>pa()&&hypot(x-IN[0],z-IN[1])<IN[2]+6*sin(x*.07)+6*sin(z*.09)

// ---- kronorna: klumpar som slås ihop till en form. Trekanter som hamnar inne i en annan klump tas bort.
const ico=new T.IcosahedronGeometry(1,0).attributes.position.array
function klumpar(alla,vilka){
 const ut=[];alla.forEach(([x,y,z,r,h],i)=>{if(!vilka(i))return;const a=i*1.9,c=cos(a),s=sin(a)
  for(let t=0;t<ico.length;t+=9){const p=[];for(let k=0;k<9;k+=3)p.push(x+(ico[t+k]*c-ico[t+k+2]*s)*r,y+ico[t+k+1]*h,z+(ico[t+k]*s+ico[t+k+2]*c)*r)
   const gomd=(X,Y,Z)=>alla.some(([u,v,w,R,H],j)=>j!==i&&((X-u)/R)**2+((Y-v)/H)**2+((Z-w)/R)**2<.62)
   if(![0,3,6].every(k=>gomd(p[k],p[k+1],p[k+2])))ut.push(...p)}})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ut,3));g.computeVertexNormals();return g}
const par=(alla,ljus)=>[klumpar(alla,i=>!ljus(alla[i])),klumpar(alla,i=>ljus(alla[i]))]   // de undre klumparna mörka, de övre ljusa
const ring=(n,R,y,r,h,v=0)=>Array.from({length:n},(_,i)=>{const a=v+i/n*2*PI,k=1+.16*sin(i*2.7+v*3);return [cos(a)*R*k,y+.05*sin(i*1.9+v),sin(a)*R*k,r*(1+.12*sin(i*3.1)),h]})
let F=null
const former=()=>F||={
 lov:[0,1].map(v=>par([[0,.45,0,.3,.36],...ring(5+v,.29,.27,.2,.18,v),...ring(5,.25,.55,.19,.17,.7+v),...ring(3,.13,.8,.18,.17,v*1.4),...ring(7,.42,.36,.1,.09,.4+v),...ring(6,.36,.66,.1,.09,v),...ring(4,.2,.93,.09,.08,.5+v)],q=>q[1]>.5)),
 bjork:[par([[0,.4,0,.24,.34],...ring(4,.24,.2,.17,.17,.3),...ring(4,.2,.5,.16,.16,1.1),[.05,.76,-.04,.17,.16],[-.02,.92,.04,.1,.1],...ring(6,.33,.34,.09,.09,.2),...ring(5,.26,.64,.09,.09,.9)],q=>q[1]>.42)],
 tall:[par([...ring(3,.3,.2,.2,.1,.4),...ring(4,.26,.48,.21,.12,1.3),...ring(3,.16,.74,.2,.12,.2),[0,.92,0,.17,.1]],q=>q[1]>.55)],
 buske:[par([[0,.4,0,.36,.42],[.28,.32,.1,.24,.32],[-.24,.36,-.14,.26,.34],[.02,.3,-.3,.22,.28]],q=>q[1]>.35)]}

// [mörk, ljus] som i flygfotot: mest mörkgrönt nedtill och gulgrönt upptill, några som redan har gulnat
export const LOV=[[0x3a5b2a,0x6f8a35],[0x44682f,0x7d8f38],[0x3f5f2c,0x5f8741],[0x4a6a30,0x8f9a3c],[0x35552a,0x527a38],[0x5d6b2e,0xa79a3a],[0x44682f,0x6b9a3f]]
export const TOMT=[[0x4a752e,0x7aa648],[0x44682f,0x6b9a3f],[0x3c5a2c,0x5d7440],[0x5d6b2e,0x9f9a3e]],BARR=[[0x274228,0x365636],[0x2c4a2e,0x40623c]],SLY=[[0x3f5f2c,0x5f8741],[0x4a6a30,0x7d8f38],[0x55622c,0x8f9a3c]]

// [x, z, höjd, sort, 0, 0, 'skog'] sort: 0 lövträd, 1 björk, 2 tall, 3 träd på en tomt, 4 sly
export const skog=()=>!pa()?[]:PLATSER.split(' ').map(q=>{const [x,z,h,s]=q.split(',').map(Number);return [x/5,z/5,h/5,s,0,0,'skog']})
export function rita([x,z,h,sort],obj,cube,H){
 const f=former(),n=Math.abs(Math.round(x*7.3+z*13.7)),y=H(x,z)-.1,v=n%63*.1,val=(L)=>L[n%L.length]
 const krona=([mork,ljus],C,W,y0,hojd)=>{obj(mork,x,y+y0,z,W,hojd,W,C[0],v);obj(ljus,x,y+y0,z,W,hojd,W,C[1],v)}
 if(sort===4){krona(f.buske[0],val(SLY),h*1.35,-.1*h,h);return}
 if(sort===2){obj(cube,x,y+h*.28,z,.03*h,h*.58,.03*h,0x5d4a3e,v);obj(cube,x,y+h*.68,z,.022*h,h*.4,.022*h,0x99613d,v);krona(f.tall[0],val(BARR),h*.5,h*.46,h*.54);return}
 if(sort===1){obj(cube,x,y+h*.25,z,.026*h,h*.54,.026*h,0xe4e0d4,v);krona(f.bjork[0],[[0x5f7a34,0x9aa242],[0x6b8238,0xb5a540]][n%2],h*.52,h*.26,h*.76);return}
 const W=h*(sort===3?.86:.78);obj(cube,x,y+h*.17,z,.036*h,h*.4,.036*h,0x54463a,v);krona(f.lov[n%2],val(sort===3?TOMT:LOV),W,h*.2,h*.82)
}
