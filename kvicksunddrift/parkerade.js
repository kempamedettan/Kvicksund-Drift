// William 0.149: parkerade bilar som går att köra. Varje bil är en vanlig personbil (trafikbilar.js) med ett eget nummer,
// PARKNR + platsen i listan, så att den kan tas, lämnas och synas online precis som en bil från trafiken.
// Platserna kommer från tre håll: stall(x,z,a) (det gamla "bil()" i Tumbo, Anderssons uppfart), de målade
// parkeringsrutorna (D.paint) och några parkeringar utan målade rutor (YTOR). Ordningen är alltid densamma hos alla.
import {valj} from './trafikbilar.js'
import {BILAR} from './nyckelhus.js'   // William 0.277: bilarna på uppfarterna
export const PARKNR=5000
const STALL=[]
export const stall=(x,z,a)=>{STALL.push([x,z,a])}
const {hypot,atan2,cos,sin,PI,abs}=Math
// parkeringar utan målade rutor: en punkt i ytan och hur många bilar
// William 0.225: bilar som bara står där ibland (tjugo minuter i taget, efter klockan): vid det vita teknikhuset bredvid Piren
const IBLAND=[[41,-222.4,1.1,1]]
// William 0.255: familjernas egna bilar vid grabbarnas hus, två per hus. De ligger sist så att alla andra bilar behåller sina nummer
const FAMILJ=[[366.5,-1268.2,.86],[353,-1268.2,5.65],[-494.8,-1391.1,1.06],[-484.3,-1397.1,3.82],[-1410,-1881.9,3.08],[-1383,-1883.4,3.08],[1142.1,69.5,-3.11],
 [1136.1,92,.03],[-54.7,638.4,2.66],[-57.7,641.4,5.8],[-1046.1,-1590.5,-2.5],[-1044.6,-1595,.65],[-1184,-1399,-2.49],[-1188.5,-1399,.65]]
export const harIbland=e=>!e.ibland||e.x!==e.hem[0]||(Math.sin(Math.floor((globalThis.KVM?.now?.()??Date.now())/1200000)*91.7+e.ibland)*43758.5453%1+1)%1<.5
const YTOR=[[1606,645,6],[-192,-657,4],[-124,-1268,3],[-1465,-2161,3]]
const inne=(x,z,p)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
// alla målade rutor: [x,z,a]
export function rutor(D){const S=(D.paint||[]).filter(q=>q[3]>4.3&&q[3]<5.3&&q[4]<=.13),l=[]
 for(let i=0;i<S.length;i++)for(let j=i+1;j<Math.min(S.length,i+3);j++){const [x,z,a]=S[i],[u,v,b]=S[j],d=hypot(u-x,v-z)
  if(abs(sin(a-b))<=.03&&d>=2.4&&d<=2.9&&abs((u-x)*cos(a)+(v-z)*sin(a))<=1)l.push([(x+u)/2,(z+v)/2,a])}
 return l}
export function parkerade(D,upptaget=[]){
 const l=[],lagg=(x,z,a)=>{if(!l.some(q=>hypot(q[0]-x,q[1]-z)<2.2)&&!upptaget.some(([u,v])=>hypot(u-x,v-z)<4.5))l.push([x,z,a])}
 for(const q of STALL)lagg(...q)
 // målade rutor: drygt hälften har en bil
 rutor(D).forEach(([x,z,a],i)=>{const n=i+1;if((n*7+3)%11<6)lagg(x,z,a+((n*5)%7<2?PI:0))})
 // rutorna som ritas med bays() i world.js [x,z,a,antal], och några bilar längs västra kanten på grillens parkering
 const X=-268.99,Z=-1061.89,A=-.124,G=(f,r)=>[X+cos(A)*f-sin(A)*r,Z+sin(A)*f+cos(A)*r]
 for(const [x,z,a,m] of [[...G(12,18),PI/2+A,5],[891,187,-.491,10],[-793,-1586,-.742,7],[498,215,.725,7]])for(let j=0;j<m;j++){
  if((j*5+m)%7>3)continue
  const f=(j+.5-m/2)*2.64;lagg(x+cos(a)*f,z+sin(a)*f,a+(j%3===1?PI/2:-PI/2))}
 for(const [f,r,q] of [[-9.6,17,0],[-9.6,19.8,0],[-9.6,25.4,PI]])lagg(...G(f,r),A+q)
 for(const [x,z,antal] of YTOR){const p=D.parks.find(p=>!p.race&&inne(x,z,p));if(!p)continue
  let B=null;for(let i=0;i<p.length;i++){const [u,v]=p[i],[U,V]=p[(i+1)%p.length],L=hypot(U-u,V-v);if(!B||L>B.L)B={u,v,L,a:atan2(V-v,U-u)}}
  let k=0;for(let f=3;f<B.L-3&&k<antal;f+=2.8){if((f*10|0)%4===1)continue
   const s=[1,-1].find(s=>inne(B.u+cos(B.a)*f-sin(B.a)*3*s,B.v+sin(B.a)*f+cos(B.a)*3*s,p));if(!s)continue
   const X=B.u+cos(B.a)*f-sin(B.a)*3*s,Z=B.v+sin(B.a)*f+cos(B.a)*3*s
   if(D.fixtures.some(q=>hypot(q[0]-X,q[1]-Z)<Math.max(q[2],q[3])/2+2.4)||D.houses.some(q=>hypot(q[0]-X,q[1]-Z)<Math.max(q[2],q[3])/2+2.5))continue
   if(D.roads.some(([q,w])=>q.some(([u,v],i)=>{if(!i)return false;const [r,t]=q[i-1],e=u-r,g=v-t,h=Math.max(0,Math.min(1,((X-r)*e+(Z-t)*g)/(e*e+g*g||1)));return hypot(X-r-e*h,Z-t-g*h)<w/2+2.2})))continue
   lagg(X,Z,B.a+PI/2*(k%3===1?s:-s));k++}}
 // William 0.277: bilarna på uppfarterna ligger allra sist. Familjernas bilar (FAMILJ) ser ut som förut
 const n0=l.length+IBLAND.length;for(let i=0;i<FAMILJ.length;i++)valj(PARKNR+n0+i,null)
 const hemma=BILAR.map(([x,z,a,modell,farg],i)=>{valj(PARKNR+n0+FAMILJ.length+i,modell,farg);return [x,z,a]})
 return l.concat(IBLAND,FAMILJ,hemma).map(([x,z,a,ibland],i)=>({ibland,id:'park'+i,uid:'park'+i,park:true,traffic:PARKNR+i,x,z,a,hem:[x,z,a],roadId:-1,level:0,under:false,far:0}))
}
