// William 0.219: små vilda buskar på de allmänna gräsytorna längs vägarna. De är mjuka och plattas till som buskarna vid husen
// (krossbart.js). Platserna räknas ut från vägarna med egen slump, så alla spelare får samma. Blommorna och gräset ligger i natur.js.
import {KR} from './krossbart.js'
import * as SKOG from './icaskog.js'
const STEG=36,CHANS=.45,MAX=4600                       // meter mellan försöken, hur ofta det blir en buske och hur många som mest
const {hypot,floor,min,max}=Math
const inne=(x,z,p)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
export function gronska({D,H,blocked,wet,scene,mat}){
 let s=20261228;const slump=()=>(s=s*16807%2147483647)/2147483647
 // tomter, parkeringar och golfbanan i ett rutnät: där växer inget vilt
 const rut=new Map(),K=(i,j)=>i*100000+j
 for(const p of [...D.yards,...D.parks,...D.golf,...D.fields].map(q=>typeof q[0]?.[0]==='number'?q:q[0])){if(!p?.length)continue
  let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,z] of p){a=min(a,x);b=max(b,x);c=min(c,z);d=max(d,z)}
  for(let i=floor(a/60);i<=floor(b/60);i++)for(let j=floor(c/60);j<=floor(d/60);j++){const k=K(i,j);if(!rut.has(k))rut.set(k,[]);rut.get(k).push(p)}}
 const upptaget=(x,z)=>(rut.get(K(floor(x/60),floor(z/60)))||[]).some(p=>inne(x,z,p))
 const fri=(x,z)=>!upptaget(x,z)&&!blocked(x,z)&&!wet(x,z)&&!blocked(x+1.3,z)&&!blocked(x-1.3,z)&&!blocked(x,z+1.3)&&!blocked(x,z-1.3)
 const ut=[]
 for(const [p,w,,,,bro] of D.roads){if(bro)continue
  let kvar=slump()*STEG
  for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b)||1;let t=kvar
   for(;t<l;t+=STEG)for(const sida of [-1,1]){const r1=slump(),r2=slump(),r3=slump();if(r1>CHANS)continue
    const u=w/2+3.4+r2*8,x=a+(c-a)*t/l-(d-b)/l*u*sida,z=b+(d-b)*t/l+(c-a)/l*u*sida
    if(!fri(x,z))continue
    ut.push([x,z,.55+r3*.75]);if(r3>.6){const X=x+.9+r2*.5,Z=z+(r1-.2)*3;if(fri(X,Z))ut.push([X,Z,.45+r2*.5])}}
   kvar=t-l}}
 // för många: ta bort jämnt fördelat
 const n=ut.length,val=n>MAX?ut.filter((_,i)=>floor(i*MAX/n)!==floor((i-1)*MAX/n)):ut,grupper=[]
 for(const [x,z,h] of val)KR.i('buske',x,z,g=>{g.r=max(.5,h*.6);grupper.push(g);SKOG.rita([x,z,h,4],(...q)=>KR.del(...packa(q)),null,H)})
 KR.bygg(scene,mat,grupper,true)
 return [n,val.length]}
const packa=([geo,...a])=>[geo,a]
