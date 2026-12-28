// Oskar 0.237: marken runt Södra Kvicksundsvägen och kullen med de verkliga höjderna från Lantmäteriet (sodrahojd-data.js).
// Körs i game.js innan höjdnätet vid Piren byggs. Höjderna läses i samma trianglar som marken ritas i, så inget sticker upp genom vägarna.
import {HOJD as Q} from './sodrahojd-data.js'
const {cos,sin,min,max,hypot}=Math
const mjuk=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
// hur mycket Lantmäteriets höjd gäller: 1 mitt i området, mjukt ner till 0 mot ICA, Piren, udden i öster och husen i söder
function vikt(x,z){
 const vast=90+18*mjuk((z+204)/14)
 const kulle=mjuk((x-vast)/26)*mjuk((322-x)/45)*mjuk((22-z)/62)
 const strand=mjuk((x-58)/9)*mjuk((-203-z)/8)*mjuk((300-x)/20)
 return max(kulle,strand)*mjuk((z+264)/6)
}
// plana ytor som är utskurna i slänten: [x,z,vinkel,f0,f1,r0,r1,höjd,slänt]
export const PLANA=[
 [174.74,-184.41,.1758,-5.2,5.2,-5,4.4,6.55,1.6],      // betonggaraget
 [240.44,-134.47,-.6981,-4.2,7,-5.2,5.2,6.75,2.5]]     // dubbelgaraget
export function sodrahojd(D){
 const v=new Int16Array(Uint8Array.from(atob(Q.h),c=>c.charCodeAt(0)).buffer),n=new Float32Array(v.length),w=new Float32Array(v.length),forr=D.bank,pa=D.pabank
 const X1=Q.x0+(Q.nx-1)*Q.s,Z1=Q.z0+(Q.nz-1)*Q.s
 for(let j=0,k=0;j<Q.nz;j++)for(let i=0;i<Q.nx;i++,k++){
  const x=Q.x0+i*Q.s,z=Q.z0+j*Q.s;let y=max(.2,v[k]*.01)
  for(const [px,pz,a,f0,f1,r0,r1,Y,s] of PLANA){const u=x-px,q=z-pz,f=u*cos(a)+q*sin(a),r=q*cos(a)-u*sin(a);y=Y+(y-Y)*mjuk(hypot(max(f0-f,f-f1,0),max(r0-r,r-r1,0))/s)}
  n[k]=y;w[k]=vikt(x,z)}
 // vägarna är plana på tvären och följer den verkliga lutningen längs mitten
 const rutor=new Map(),las0=(x,z)=>{const i=max(0,min(Q.nx-1,Math.round((x-Q.x0)/Q.s))),j=max(0,min(Q.nz-1,Math.round((z-Q.z0)/Q.s)));return max(.2,v[j*Q.nx+i]*.01)}
 for(const [id,[p,b,,,,bro]] of D.roads.entries()){if(bro||!p.some(([x,z])=>x>Q.x0-9&&x<X1+9&&z>Q.z0-9&&z<Z1+9))continue
  const P=[];for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[X,Z]=p[i],m=max(1,Math.ceil(hypot(X-x,Z-z)/1.5));for(let t=i>1?1:0;t<=m;t++)P.push([x+(X-x)*t/m,z+(Z-z)*t/m])}
  const h=P.map(q=>las0(...q))
  P.forEach(([x,z],i)=>{let y=0,t=0;for(let k=-7;k<=7;k++){const j=i+k;if(j<0||j>=h.length)continue;const g=8-Math.abs(k);y+=h[j]*g;t+=g}
   const q=Math.floor(x/10)*1000+Math.floor(z/10);if(!rutor.has(q))rutor.set(q,[]);rutor.get(q).push([x,z,y/t,b/2+1.8,id])})}
 for(let j=0,k=0;j<Q.nz;j++)for(let i=0;i<Q.nx;i++,k++){
  const x=Q.x0+i*Q.s,z=Q.z0+j*Q.s,bast=new Map()
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(const q of rutor.get((Math.floor(x/10)+a)*1000+Math.floor(z/10)+c)||[]){const d=max(0,hypot(q[0]-x,q[1]-z)-q[3]);if(d<4.5&&d<=(bast.get(q[4])?.[0]??9)){const l=bast.get(q[4]),e=hypot(q[0]-x,q[1]-z);if(!l||e<l[2])bast.set(q[4],[d,q[2],e])}}
  let y=0,t=0,m=0;for(const [d,h] of bast.values()){const g=mjuk(1-d/4.5);y+=h*g*g;t+=g*g;m=max(m,g)}
  if(t)n[k]+=(y/t-n[k])*m}
 const las=(A,x,z)=>{let u=(x-Q.x0)/Q.s,q=(z-Q.z0)/Q.s;const i=min(u|0,Q.nx-2),j=min(q|0,Q.nz-2),k=j*Q.nx+i;u-=i;q-=j;return u>=q?(1-u)*A[k]+(u-q)*A[k+1]+q*A[k+Q.nx+1]:(1-q)*A[k]+(q-u)*A[k+Q.nx]+u*A[k+Q.nx+1]}
 const inne=(x,z)=>x>=Q.x0&&x<=X1&&z>=Q.z0&&z<=Z1
 D.bank=(x,z,y)=>{if(forr)y=forr(x,z,y);if(!inne(x,z))return y;const t=las(w,x,z);return t>0?y+(las(n,x,z)-y)*t:y}
 D.pabank=(x,z)=>!!pa?.(x,z)||inne(x,z)&&las(w,x,z)>0
}
