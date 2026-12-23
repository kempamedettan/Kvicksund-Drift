// Oskar: träd, buskar och stenar som är inritade på OpenStreetMap (hämtat 2026-12-23) men saknades i spelet. © OpenStreetMaps
// bidragsgivare (ODbL). Kartan har inga enskilda träd eller stenar här, bara det som står nedan och 123 buskmarker (osmnatur-data.js).
// Berget vid Pottskärs badplats (way 599461896) fanns redan. Allt ritas i samma rutor som resten av skogen. #gammalskog stänger av.
import * as T from './three.js'
import {SLY} from './osmnatur-data.js'
import * as SKOG from './icaskog.js'
const {hypot,atan2,sin,floor,max,min}=Math
const pa=()=>!globalThis.KVCPU&&!/gammalskog/i.test(location.hash)
const RAD=[[-3906.5,4531.8],[-3802.3,4514.3],[-3798.9,4512.6],[-3797.3,4509.5]]                                            // trädraden, way 1448400322
const BRANT=[[122.9,3741.8],[145.2,3731.9],[152.3,3722.6],[160.5,3694],[158.8,3680.8],[152.8,3664.7],[134.8,3645.8]]       // branten, way 967981536 (lägre mark till höger)
const BLOCK=[-350.4,-1530]                                                                                                 // stenblocket på gångstigen, node 2065230172
// punkter längs en linje: [x, z, riktning x, riktning z]
const langs=(p,steg)=>{const ut=[];let kvar=0;for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b);let t=kvar;for(;t<l;t+=steg)ut.push([a+(c-a)*t/l,b+(d-b)*t/l,(c-a)/l,(d-b)/l]);kvar=t-l}return ut}
export function lista(){
 if(!pa())return []
 const b=Uint8Array.from(atob(SLY),c=>c.charCodeAt(0)),v=new DataView(b.buffer),ut=[]
 for(let i=0;i<b.length;i+=6)ut.push([v.getInt16(i,true)/5,v.getInt16(i+2,true)/5,b[i+4]/5,b[i+5],0,0,'osm'])
 langs(RAD,9).forEach(([x,z],i)=>ut.push([x,z,9+2*sin(i*2.3),0,0,0,'osm']))
 langs(BRANT,3.6).forEach(([x,z,u,w],i)=>ut.push([x,z,i,5,u,w,'osm']))
 ut.push([...BLOCK,0,6,0,0,'osm'])
 return ut}
// stammar och stenar går inte att köra igenom, buskar gör det
export function fast([x,z,,s,u,w]){const k=globalThis.KVtree;if(!k||s===4)return
 if(s===5)for(const t of [-1.2,0,1.2])k(x+u*t,z+w*t);else if(s===6)for(const t of [-.5,.5])k(x+t,z);else k(x,z)}
let sten=null
const GRA=[0x77766f,0x85837a,0x6b6b66,0x7d7a70]
export function rita(o,obj,cube,H){
 const [x,z,i,s,u,w]=o
 if(s<5){SKOG.rita(o,obj,cube,H);return}
 sten||=new T.IcosahedronGeometry(1,0)
 if(s===6){obj(sten,x,H(x,z)+.35,z,.95,.72,.8,0x85837a,.5);return}
 // brant: stenen står på den lägre sidan och går upp till den högre
 const nx=-w,nz=u,lag=min(H(x+nx*5,z+nz*5),H(x,z)),hog=max(H(x-nx*5,z-nz*5),H(x,z)),h=max(2.2,min(7,hog-lag+1)),a=-atan2(w,u)
 obj(sten,x+nx*.6,lag+h*.34,z+nz*.6,2.7+.5*sin(i*1.7),h*.68,1.9+.4*sin(i*2.9),GRA[i%4],a+.3*sin(i*2.1))
 obj(sten,x+nx*(2.6+sin(i*3.3)),H(x+nx*2.6,z+nz*2.6)+.2,z+nz*(2.6+sin(i*3.3)),1+.4*sin(i*4.1),.8,.9,GRA[(i+1)%4],i)
}
