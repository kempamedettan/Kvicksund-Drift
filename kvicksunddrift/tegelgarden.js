// Oskar 0.245: Tegelvikens skolgård: stora stenen, lekgrejerna och basketplanen (Williams lista 3). Barnen finns i barn.js och basketspelet i basket.js.
// Modellerna byggs i Blender (bygg-tegelgarden.py, tegelgarden-data.js). Körs i platser.js efter tegelvikenskola.
import {heightAt} from './terrain.js'
import {GARD} from './tegelgarden-data.js'
const {cos,sin,hypot,PI}=Math
const avkoda=(t,A)=>new A(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer)
const SAND=0xc9a874,GRUS=0x9d978b,ASF=0x5d6066,LINJE=0xe9ebe6
// Stora stenen: x, z, vinkel, och de två lådorna man kan stå på [f, halv längd, halv bredd, höjd] (samma höjder som i bygg-tegelgarden.py)
const STEN=[975,277,.06],LADOR=[[-4.45,1.3,1.4,.95],[1.25,4.45,1.5,2.4]]
const stenP=f=>[STEN[0]+cos(STEN[2])*f,STEN[1]+sin(STEN[2])*f]
// lådor att gå och hoppa på (walkBoxes i game.js), bara när man är i närheten
const BOXAR=LADOR.map(([f,L,W,h])=>{const [x,z]=stenP(f);return {x,z,a:STEN[2],L,W,h,level:null,sten:h}})
export const stenLador=(x,z)=>hypot(x-STEN[0],z-STEN[1])<14?BOXAR:[]
// till fots gäller lådorna ovanför, inte bilarnas krockyta
export const vidSten=(x,z)=>{const dx=x-STEN[0],dz=z-STEN[1],c=cos(STEN[2]),s=sin(STEN[2]);return Math.abs(dx*c+dz*s)<6.3&&Math.abs(dz*c-dx*s)<2.2}
// [sak, x, z, vinkel, krockytor [f, r, längd, bredd]]
const SAKER=[
 ['kant',...STEN,[]],['sten',...STEN,[[0,0,11.6,3.3]]],
 ['torn',1002,282,0,[[0,0,2.2,2.2],[-4,0,2.2,2.2],[2.9,0,3.8,.9],[-2,0,2,1.1]]],
 ['gunga',1002.5,289.2,0,[[-3.4,0,.2,2.2],[3.4,0,.2,2.2]]],
 ['armgang',1013,279,0,[[-2,0,.2,1.2],[2,0,.2,1.2]]],
 ['nat',1012.6,286.6,0,[[0,0,1.6,1.6]]],
 ['karusell',1019,280.5,0,[[0,0,2.4,2.4]]],
 ['balans',1018.6,288.4,0,[[-1.3,-1.3,2.6,.5],[1.3,-1.2,2.6,.5]]],
 ['korg',1034.6,268.5,0,[[0,0,.3,.3]]],['korg',1057.4,268.5,PI,[[0,0,.3,.3]]],
 ['pingis',1054,256.4,.1,[[0,0,2.74,1.52]]],
 ['picknick',1003,254.6,.2,[[0,0,1.9,1.9]]],['picknick',991,262,-.4,[[0,0,1.9,1.9]]],['picknick',1030.5,277.5,1.4,[[0,0,1.9,1.9]]],
 ['lykta',1000,257.5,.1,[[0,0,.2,.2]]],['lykta',1032,257.5,.1,[[0,0,.2,.2]]],['lykta',988,281,1.2,[[0,0,.2,.2]]],['lykta',1028,281,1.2,[[0,0,.2,.2]]],
 ...[997.5,1001.5,1005.5,1013.5,1017.5,1021.5].map(x=>['racke',x,275.2,0,[[0,0,4,.2]]])]
export function tegelgarden(D,K){
 const {pt,area}=K,decal=(x,z,a,w,d,y,c)=>area([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>pt(x,z,a,i*w/2,j*d/2)),y,c)
 const oval=(x,z,a,p,q,n=28)=>Array.from({length:n},(_,i)=>pt(x,z,a,cos(i*2*PI/n)*p,sin(i*2*PI/n)*q))
 // gruset runt stenen, sanden under lekgrejerna och asfalten på basketplanen
 area(oval(...STEN,8,4.3),.03,GRUS)
 decal(1009,284.3,0,28,16.6,.03,SAND)
 const [bx,bz,L,B]=[1046,268.5,24.4,13];decal(bx,bz,0,L+1.6,B+1.4,.03,ASF)
 // linjerna: kant, mittlinje, mittcirkel, straffområden och trepoängsbågar. Bågar är många korta streck
 const str=(f0,r0,f1,r1,w=.07,c=LINJE)=>{const l=hypot(f1-f0,r1-r0);decal(bx+(f0+f1)/2,bz+(r0+r1)/2,Math.atan2(r1-r0,f1-f0),l+w,w,.055,c)}
 const bage=(f,r,q,a0,a1,n)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;str(f+cos(a)*q,r+sin(a)*q,f+cos(b)*q,r+sin(b)*q)}}
 const l=L/2-.8,b=B/2-.2
 for(const k of [-1,1]){
  str(-l,k*b,l,k*b);str(k*l,-b,k*l,b)
  for(const q of [-1,1])str(k*l,q*1.8,k*(l-4.6),q*1.8)
  str(k*(l-4.6),-1.8,k*(l-4.6),1.8);bage(k*(l-4.6),0,1.8,k>0?PI/2:-PI/2,k>0?PI*1.5:PI/2,10)
  bage(k*(l-.4),0,5.6,k>0?PI/2+.07:-PI/2+.07,k>0?PI*1.5-.07:PI/2-.07,20)}
 str(0,-b,0,b);bage(0,0,1.8,0,2*PI,20)
 // ruta med fyra fält och en hopphage på asfalten, som de målade linjerna och kritteckningarna på bilderna
 const ruta=(x,z,a,w,d,c,t=.07)=>{for(const k of [-1,1]){const p=pt(x,z,a,0,k*d/2),q=pt(x,z,a,k*w/2,0);decal(...p,a,w+t,t,.03,c);decal(...q,a,t,d+t,.03,c)}}
 for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])ruta(1022+i*1.1,253.4+j*1.1,0,2.2,2.2,LINJE)
 const KRITA=[0x7fc4e8,0xf2a6c4,0xf3e08a,0xa8dca0]
 ;[[0,0],[1,0],[2,-.5],[2,.5],[3,0],[4,-.5],[4,.5],[5,0]].forEach(([i,j],n)=>ruta(1038+i*.62,252.6+j*.62,0,.6,.6,KRITA[n%4],.05))
 for(let i=0;i<8;i++){const a=i*PI/4,[x,z]=pt(1046.5,252.8,a,.75,0);decal(x,z,a,.45,.07,.03,0xf3d44c)}
 area(oval(1046.5,252.8,0,.45,.45,12),.03,0xf3d44c)
 // inga slumpade träd där det står något
 const upptaget=(x,z)=>hypot(x-STEN[0],z-STEN[1])<10||Math.abs(x-1009)<15.5&&Math.abs(z-284)<10||Math.abs(x-bx)<14.5&&Math.abs(z-bz)<8.5||SAKER.some(s=>hypot(x-s[1],z-s[2])<2.5)
 D.trees=D.trees.filter(t=>!upptaget(t[0],t[1]));const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||upptaget(x,z)
 K.zon(1010,270,330,()=>stall(D,K,SAKER))
}
// William 0.254: ställer ut sakerna. Används också av lekplatsen vid Gäddvägen (gaddlek.js). Det som rör sig ritas i barn.js: karusellen och däcksgungornas grannar (de två vanliga gungorna)
const ROR=(namn,farg,P)=>namn==='karusell'||namn==='gunga'&&(farg==='11186870'||farg==='2435115')&&P.every(q=>q[0]>.7)
export function stall(D,K,saker){
 for(const [namn,x,z,a,krock] of saker){
  const y=heightAt(D,x,z),c=cos(a),s=sin(a)
  for(const [farg,[P,I]] of Object.entries(GARD[namn])){const v=avkoda(P,Int16Array),J=avkoda(I,Uint16Array),ut=[]
   for(let n=0;n<J.length;n+=3){const T=[0,1,2].map(k=>[0,1,2].map(m=>v[J[n+k]*3+m]*.001));if(ROR(namn,farg,T))continue;for(const [f,h,r] of T)ut.push(x+c*f-s*r,y+h,z+s*f+c*r)}
   if(ut.length)K.POLY.push([+farg,ut])}
  for(const [f,r,w,d] of krock)D.fixtures.push([...K.pt(x,z,a,f,r),w,d,a,namn==='sten'?2.4:namn==='racke'?.8:namn==='torn'?3.6:2.4])}}
