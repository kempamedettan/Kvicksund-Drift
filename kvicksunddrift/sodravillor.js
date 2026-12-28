// Oskar 0.237: husen vid Södra Kvicksundsvägen 131–136 efter gatubilder, modellerade i Blender (bygg-sodravillor.py, sodravillor-data.js).
// Körs i platser.js före kollisionerna. Husen ersätter de vanliga husen på samma plats.
import {heightAt} from './terrain.js'
import {VILLOR} from './sodravillor-data.js'
const {cos,sin,hypot}=Math
const avkoda=(t,A)=>new A(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer)
// [modell, gamla husets plats i kartan, x, z, vinkel, golvets höjd, kollisioner [f,r,bredd,djup]]
const PLATS=[
 ['roda',151.09,-172.77,155.8,-172.42,4.604,12.9,[[0,0,13,11.8],[0,6,7.4,1.2]]],
 ['balkong',176.67,-167.06,180.48,-166.99,-2.8346,13,[[0,0,19.4,12.4]]],
 ['garage3',173.56,-184.49,174.74,-184.41,.1758,6.57,[[0,1.6,9.9,5.8]]],
 ['garage2',236.44,-136.47,240.44,-134.47,-.6981,6.8,[[0,0,8.1,7.6]]],
 ['vita',221.03,-133.16,225.64,-132.84,-2.2071,10.9,[[0,0,13.1,9.7]]]]
export function sodravillor(D,K){
 for(const [,u,v] of PLATS)for(const h of D.houses)if(hypot(h[0]-u,h[1]-v)<.3)h.gone=true
 const p=(q,f,r)=>[q[3]+cos(q[5])*f-sin(q[5])*r,q[4]+sin(q[5])*f+cos(q[5])*r]
 const inne=(x,z,m)=>PLATS.some(q=>{const u=x-q[3],v=z-q[4],f=u*cos(q[5])+v*sin(q[5]),r=v*cos(q[5])-u*sin(q[5]);return Math.abs(f)<q[7][0][2]/2+m&&Math.abs(r)<q[7][0][3]/2+m+3})
 D.trees=D.trees.filter(t=>!inne(t[0],t[1],1.5));const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||inne(x,z,1.5)
 for(const e of D.entries)if(hypot(e[0][0]-239.17,e[0][1]+139.28)<1)e.gone=true   // ersätts av garageplanen
 D.fences=D.fences.filter(([[x,z]])=>hypot(x-181.57,z+184.55)>.3)   // häcken som stod framför garageportarna
 const [,,g3,g2]=PLATS
 // tomthäckarna (tomter.js) lämnar öppet framför portarna
 for(const e of [[p(g3,-3.5,-1),p(g3,-3.5,-7),4],[p(g3,3.5,-1),p(g3,3.5,-7),4],[p(g2,4,0),p(g2,11,0),8]]){e.gone=e.oppen=true;D.entries.push(e)}
 for(const e of D.entries)if(hypot(e[0][0]-178.53,e[0][1]+172.93)<1)e.oppen=true
 for(const q of [g3,g2])K.GLANTOR.push(q===g3?[p(q,-7,-6),p(q,7,-6),p(q,7,5),p(q,-7,5)]:[p(q,-5,-6),p(q,11,-6),p(q,11,6),p(q,-5,6)])
 K.area([p(g3,-5.6,-5.6),p(g3,5.6,-4.4),p(g3,5.2,-1.2),p(g3,-5.2,-1.2)],.04,0x8f887c)     // grus framför portarna
 K.area([p(g2,3.9,-5.4),p(g2,10.6,-6.6),p(g2,10.6,5.6),p(g2,3.9,4.4)],.04,0x63656a)       // asfaltplanen
 K.zon(200,-160,480,()=>{
  for(const [namn,,,x,z,a,y,hinder] of PLATS){
   const c=cos(a),s=sin(a)
   for(const [farg,[P,I]] of Object.entries(VILLOR[namn])){const v=avkoda(P,Int16Array),ut=[];for(const i of avkoda(I,Uint16Array)){const f=v[i*3]*.001,h=v[i*3+1]*.001,r=v[i*3+2]*.001;ut.push(x+c*f-s*r,y+h,z+s*f+c*r)}K.POLY.push([+farg,ut])}
   const S=K.site(x,z,a,y,D);for(const q of hinder)S.solid(...q)
  }
  const los=(q,f,r,v=0)=>{const [x,z]=p(q,f,r);return K.site(x,z,q[5]+v,heightAt(D,x,z),D)}
  const buske=(q,f,r,b,h,c)=>{const T=los(q,f,r);T.s(0,0,h*.42,b,h,b*.9,c)}
  const tunna=(q,f,r)=>{const T=los(q,f,r);T.b(0,0,.52,.62,1.04,.72,0x3f7a4a);T.b(0,0,1.07,.66,.07,.78,0x4d8a57);T.solid(0,0,.62,.72)}
  const tall=(q,f,r,H,v)=>{const T=los(q,f,r,v);T.cyl(0,0,H*.38,.2,H*.8,0x7a5638);T.cyl(H*.07,0,H*.7,.1,H*.3,0x8a5f3c,0,-.7)
   for(const [u,w,h,b] of [[0,0,.86,.5],[.17,.08,.8,.36],[-.16,-.05,.76,.34],[.03,-.14,.93,.3]])T.s(H*u,H*w,H*h,H*b,H*b*.45,H*b*.9,h>.8?0x2f5a36:0x28502f)
   T.solid(0,0,.4,.4)}
  // garaget: betongblocken till höger, buskage upp mot röda huset, slänten till vänster
  {const T=los(g3,-6.7,-2);for(const [f,r,h] of [[-.9,0,0],[0,0,0],[.9,0,0],[-.45,.9,0],[.45,.9,0],[-.45,0,1],[.5,.1,1],[.4,.5,2]])T.b(f,r,.35+h*.72,.85,.7,.85,h%2?0x8b897f:0x7c7a72);T.solid(0,.4,2.8,1.8)}
  for(const [f,r,b,h] of [[-8,2,3.4,3],[-10.5,.6,3,2.6],[-9.8,3.6,3.6,3.4],[-12.6,2.6,3.2,2.8]])buske(g3,f,r,b,h,0x47763a)
  for(const [f,r,b,h] of [[6.6,1.2,1.7,1.2],[8.2,-.2,1.5,.9],[7.6,2.8,2,1.5]])buske(g3,f,r,b,h,0x86903f)
  tunna(g3,6,-2.6);tall(PLATS[0],1.5,10.6,10.5,.6);tall(PLATS[0],6.2,9.4,8.5,2.4)
  // dubbelgaraget: rundklippta buskar, trappan med vitt räcke, tunna och en presenning över en båt
  for(const [f,r,b,h] of [[8.4,-9.4,3.6,2.5],[5.6,-8.6,3,2],[3.4,-9.6,3,2.3]])buske(g2,f,r,b,h,0x5f8a45)
  for(let i=0;i<8;i++){const T=los(g2,3.4-i*.42,-5.3);T.b(0,0,.12+i*.02,.44,.3,1.3,0x9b978f)}
  for(const r of [-6.05])for(let i=0;i<4;i++){const T=los(g2,3.4-i,r);T.b(0,0,.5,.07,1.05,.07,0xf2f0e8);if(i<3)for(const h of [.62,1.02])T.b(-.5,0,h+.06,1.03,.07,.05,0xf2f0e8,0,-.13)}
  {const T=los(g2,6,5.7);T.s(0,0,.45,3.6,1.2,1.4,0xdfe3e4);T.s(.6,.1,.6,2,1.1,1.2,0xeef0ef);T.solid(0,0,3,1.2)}
  tunna(g2,9.3,5.4)
  // den höga tujahäcken på vattensidan mitt emot nr 129
  {const [v,w]=D.roads[119],S=K.site(0,0,0,0,D);let s=0
   for(let i=1;i<v.length;i++){const [x,z]=v[i-1],[X,Z]=v[i],l=hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)
    for(let f=(1.5-s%1.5)%1.5;f<l;f+=1.5){const m=s+f;if(m<232||m>268)continue
     const r=-(w/2+2.6),u=x+cos(a)*f-sin(a)*r,q=z+sin(a)*f+cos(a)*r
     if(D.entries.some(([b,c])=>[b,c].some(e=>hypot(e[0]-u,e[1]-q)<5))||D.houses.some(h=>hypot(h[0]-u,h[1]-q)<9)||D.junctions.some(j=>hypot(j[0]-u,j[1]-q)<j[2]+2))continue
     const n=Math.round(m/1.5),h=3+.35*Math.sin(n*2.3),y=heightAt(D,u,q)
     S.b(u,q,y+h/2-.2,1.56,h+.4,1.5,n%2?0x2c4f2a:0x31562e,0,0,a);S.s(u,q,y+h,1.7,.9,1.6,0x355c31);S.solid(u,q,1.5,1.3,a)}
    s+=l}}
 })
}
