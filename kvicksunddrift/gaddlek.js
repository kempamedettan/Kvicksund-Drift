// William 0.254: lekplatsen längst norrut på Gäddvägen. Lekgrejerna är Oskars modeller från Tegelvikens skolgård (tegelgarden-data.js), barnen finns i barn.js.
import {stall} from './tegelgarden.js'
const {cos,sin,hypot,abs,PI}=Math
export const LEK=[646,85,PI/2]                 // mitten och vinkeln: långsidan går i nord–sydlig riktning, längs slänten
const [X,Z,A]=LEK,p=(f,r)=>[X+cos(A)*f-sin(A)*r,Z+sin(A)*f+cos(A)*r]
const sak=(n,f,r,a,krock)=>[n,...p(f,r),A+a,krock]
export const GADD=[
 sak('torn',-3.6,-3.6,0,[[0,0,2.2,2.2],[-4,0,2.2,2.2],[2.9,0,3.8,.9],[-2,0,2,1.1]]),
 sak('gunga',-5.6,4.2,0,[[-3.4,0,.2,2.2],[3.4,0,.2,2.2]]),
 sak('karusell',7.6,-3.4,0,[[0,0,2.4,2.4]]),
 sak('balans',2.6,4.6,0,[[-1.3,-1.3,2.6,.5],[1.3,-1.2,2.6,.5]]),
 sak('nat',8,3.4,0,[[0,0,1.6,1.6]]),
 sak('picknick',14.6,-2.4,.3,[[0,0,1.9,1.9]]),sak('picknick',14.4,3.6,-.2,[[0,0,1.9,1.9]]),
 sak('lykta',12.6,-6.6,0,[[0,0,.2,.2]]),sak('lykta',-12.6,6.6,0,[[0,0,.2,.2]])]
export function gaddlek(D,K){
 const {pt,area}=K,oval=(f,r,L,W)=>Array.from({length:30},(_,i)=>{const c=cos(i*2*PI/30),s=sin(i*2*PI/30),q=v=>Math.sign(v)*abs(v)**.55;return p(f+q(c)*L,r+q(s)*W)})
 area(oval(0,0,12.4,7.6),.03,0xc9a874);area(oval(14.6,.6,2.9,6.4),.025,0x9d978b)
 // gången från vägens slut
 const [ex,ez]=[660,111],[sx,sz]=p(16.6,-2),l=hypot(sx-ex,sz-ez),a=Math.atan2(sz-ez,sx-ex),m=[(ex+sx)/2,(ez+sz)/2]
 area([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>pt(...m,a,i*l/2,j*.95)),.03,0x9d978b)
 K.labels?.push(['Lekplatsen',X,Z])
 const upptaget=(x,z)=>{const dx=x-X,dz=z-Z,f=dx*cos(A)+dz*sin(A),r=dz*cos(A)-dx*sin(A);return f>-15&&f<20&&abs(r)<10||hypot(x-m[0],z-m[1])<8}
 D.trees=D.trees.filter(t=>!upptaget(t[0],t[1]));const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||upptaget(x,z)
 K.zon(X,Z,330,()=>stall(D,K,GADD))}
