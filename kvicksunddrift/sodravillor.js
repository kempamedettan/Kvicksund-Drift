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
// Oskar 0.241: gatan vidare mot Tegelviken, husen vid nr 27
const PLATS2=[
 ['vitbalkong',442.98,43.55,447.28,43.74,.3556,8.5,[[0,0,12.5,9.1],[3.1,-5.4,6.2,1.7]]],
 ['vitgarage',457.13,41.7,460.93,42.64,-.9395,8,[[0,0,6.7,4.35]]],
 ['rodgarage',463.87,50.71,467.37,52.71,-.9599,7.95,[[0,0,12,8]]],
 ['rodagavlar',470.95,67.99,475.02,68.47,.5658,8.3,[[0,0,16.8,7.2],[5.2,-4,6.4,.8],[-4.4,-4.9,4.6,2.6],[4.4,4.5,6.2,1.9]]],
 ['glasgavel',485.24,90.03,489.09,90.65,.6893,8.3,[[0,0,16.5,9.2],[0,-5.6,7.6,2.3]]],
 ['garage27',503.74,86.7,507.74,88.2,-.6981,7,[[0,0,11,9]]],
 ['garagehus',516.66,104.5,520.85,104.65,3.8284,7.15,[[0,0,19.8,10.9],[2.2,6.2,4.4,1.8],[7.15,7.1,5.5,3.4]]]]
const ALLA=[...PLATS,...PLATS2]
export function sodravillor(D,K){
 for(const [,u,v] of ALLA)for(const h of D.houses)if(hypot(h[0]-u,h[1]-v)<.3)h.gone=true
 const p=(q,f,r)=>[q[3]+cos(q[5])*f-sin(q[5])*r,q[4]+sin(q[5])*f+cos(q[5])*r]
 const inne=(x,z,m)=>ALLA.some(q=>{const u=x-q[3],v=z-q[4],f=u*cos(q[5])+v*sin(q[5]),r=v*cos(q[5])-u*sin(q[5]);return Math.abs(f)<q[7][0][2]/2+m&&Math.abs(r)<q[7][0][3]/2+m+3})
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
 const hus=l=>{for(const [namn,,,x,z,a,y,hinder] of l){
   const c=cos(a),s=sin(a)
   for(const [farg,[P,I]] of Object.entries(VILLOR[namn])){const v=avkoda(P,Int16Array),ut=[];for(const i of avkoda(I,Uint16Array)){const f=v[i*3]*.001,h=v[i*3+1]*.001,r=v[i*3+2]*.001;ut.push(x+c*f-s*r,y+h,z+s*f+c*r)}K.POLY.push([+farg,ut])}
   const S=K.site(x,z,a,y,D);for(const q of hinder)S.solid(...q)}}
  const los=(q,f,r,v=0)=>{const [x,z]=p(q,f,r);return K.site(x,z,q[5]+v,heightAt(D,x,z),D)}
  const buske=(q,f,r,b,h,c)=>{const T=los(q,f,r);T.s(0,0,h*.42,b,h,b*.9,c)}
  const tunna=(q,f,r)=>{const T=los(q,f,r);T.b(0,0,.52,.62,1.04,.72,0x3f7a4a);T.b(0,0,1.07,.66,.07,.78,0x4d8a57);T.solid(0,0,.62,.72)}
  const tall=(q,f,r,H,v)=>{const T=los(q,f,r,v);T.cyl(0,0,H*.38,.2,H*.8,0x7a5638);T.cyl(H*.07,0,H*.7,.1,H*.3,0x8a5f3c,0,-.7)
   for(const [u,w,h,b] of [[0,0,.86,.5],[.17,.08,.8,.36],[-.16,-.05,.76,.34],[.03,-.14,.93,.3]])T.s(H*u,H*w,H*h,H*b,H*b*.45,H*b*.9,h>.8?0x2f5a36:0x28502f)
   T.solid(0,0,.4,.4)}
 mot27(D,K,{hus,p,los,buske,tunna,tall})
 K.zon(200,-160,480,()=>{
  hus(PLATS)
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

// Oskar 0.241: det runt husen vid nr 27: stenlagda infarter, murar mot vägen, häckar, björk och tallar
function mot27(D,K,{hus,p,los,buske,tunna,tall}){
 const [vit,litet,rott,roda,villa,g27,nr27]=PLATS2,[v,w]=D.roads[120],kant=w/2
 const nara=(x,z)=>x>439&&x<532&&z>26&&z<101
 D.fences=D.fences.filter(([[x,z]])=>!nara(x,z))   // häckarna och staketen här ersätts av de riktiga murarna och häckarna
 for(const e of D.entries)if(nara(...e[1])&&ALLA.some(q=>hypot(e[0][0]-q[3],e[0][1]-q[4])<16))e.gone=true
 // tomterna har egna murar och häckar, så de slumpade staketen (tomter.js) ska inte stå på gräsmattorna
 const inuti=(P,x,z)=>{let i=false;for(let j=0,k=P.length-1;j<P.length;k=j++){const [a,b]=P[j],[c,d]=P[k];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)i=!i}return i}
 for(const P of D.yards)if(PLATS2.some(q=>inuti(P,q[3],q[4])))P.utan=true
 // stenläggningen: [byggnad, f0, f1, r0, r1], i små rutor så att den följer marken
 const STEN=[[litet,3.4,6.6,-2.8,3.4],[rott,6.05,11.4,-4.6,4.4],[g27,5.55,10.6,-8.6,4.8],[g27,-7,5.55,-8.6,-5.2],[nr27,-10.5,3.7,5.5,12.2]]
 for(const [q,f0,f1,r0,r1] of STEN){
  const n=Math.ceil((f1-f0)/2.4),m=Math.ceil((r1-r0)/2.4),F=i=>f0+(f1-f0)*i/n,R=j=>r0+(r1-r0)*j/m
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)K.area([p(q,F(i),R(j)),p(q,F(i+1),R(j)),p(q,F(i+1),R(j+1)),p(q,F(i),R(j+1))],.04,(i+j)%2?0x9c968c:0x969086)
  K.GLANTOR.push([p(q,f0,r0),p(q,f1,r0),p(q,f1,r1),p(q,f0,r1)])
  const lang=q===nr27?[p(q,(f0+f1)/2,r0),p(q,(f0+f1)/2,r1+1),f1-f0]:[p(q,f0,(r0+r1)/2),p(q,f1+1,(r0+r1)/2),r1-r0],e=[...lang]
  e.gone=e.oppen=true;D.entries.push(e)}
 // punkter längs vägens högra kant: hur långt fram (m) en plats ligger, och platsen m meter fram och r åt sidan
 const vag=(x,z)=>{let s=0,b=1e9,ut=0;for(let i=1;i<v.length;i++){const [X,Z]=v[i-1],u=v[i][0]-X,q=v[i][1]-Z,l=hypot(u,q),t=Math.max(0,Math.min(1,((x-X)*u+(z-Z)*q)/l/l)),d=hypot(x-X-u*t,z-Z-q*t);if(d<b){b=d;ut=s+l*t}s+=l}return ut}
 const at=(m,r)=>{for(let i=1;i<v.length;i++){const [X,Z]=v[i-1],u=v[i][0]-X,q=v[i][1]-Z,l=hypot(u,q);if(m<=l||i===v.length-1){const a=Math.atan2(q,u);return [X+cos(a)*m-sin(a)*r,Z+sin(a)*m+cos(a)*r,a]}m-=l}}
 const langs=(A,B,r,steg,fn)=>{const a=vag(...A),b=vag(...B),n=Math.round((b-a)/steg),l=(b-a)/n;for(let i=0;i<n;i++){const [x,z,v]=at(a+(i+.5)*l,kant+r);fn(K.site(x,z,v,heightAt(D,x,z),D),l,i)}}
 K.zon(485,70,480,()=>{
  hus(PLATS2)
  // klippt häck, hängbjörk och buskar framför det vita huset
  langs([436,20],[456.5,29],2.2,2,(T,l,i)=>{T.b(0,0,.55,l+.06,1.3,1.1,i%2?0x3b6a30:0x3f7034);T.solid(0,0,l,1)})
  {const T=los(vit,-7,-9);T.cyl(0,0,2.6,.17,5.4,0xdcd9d0);for(const h of [.9,2.1,3.4])T.cyl(0,0,h,.178,.16,0x3c3a38);T.solid(0,0,.4,.4)
   for(const [f,r,h,b,k] of [[0,0,6.6,3.4,3],[1.3,.5,5.2,2.3,3.6],[-1.3,-.4,5,2.4,3.8],[.2,-1.4,5.3,2.2,3.4],[-.2,1.4,4.9,2.2,3.6]])T.s(f,r,h,b,k,b,h>6?0x77a052:0x6b9548)}
  buske(vit,2,-7.6,1.5,1.7,0x4f7f3c);buske(vit,-4.6,-6.2,1.7,1.4,0x5d8a45)
  // låg mur mellan garagen
  for(let f=1;f<11;f+=1.25){const T=los(rott,f+.6,-5);T.b(0,0,.2,1.27,.9,.32,0x8d8a84);T.solid(0,0,1.27,.32)}
  {const T=los(rott,11.1,-5.2);T.b(0,0,.55,.5,1.3,.5,0x8a867f);T.b(0,0,1.24,.62,.1,.62,0x5b5955);T.b(.8,.1,.6,.36,1.2,.3,0xd9d8d2);T.solid(0,0,.5,.5)}
  // stenmuren framför röda huset och den mörka muren framför villan
  langs([478.5,43],[493,54.8],1.5,1.8,(T,l,i)=>{T.b(0,0,.3,l+.03,1.4,.4,i%2?0x67655f:0x6d6b65);T.b(0,0,1.03,l+.03,.1,.5,0x8b8981);T.solid(0,0,l,.45)})
  langs([493.4,55.2],p(g27,10,-9.3),1.5,1.8,(T,l)=>{T.b(0,0,.3,l+.03,1.5,.35,0x56585c);T.b(0,0,1.08,l+.03,.08,.45,0x3f4145);T.solid(0,0,l,.4)})
  buske(roda,.2,-5,1.4,.7,0x8d8a80);buske(villa,-6,-13,2.3,2.1,0x4d7d39)
  // brevlådan och den gröna tunnan vid nr 27
  {const [x,z]=at(vag(...p(g27,10,-8.8)),kant+1.1),T=K.site(x,z,g27[5],heightAt(D,x,z),D);T.b(0,0,.62,.42,1.24,.36,0x2c2e31);T.b(0,0,1.28,.5,.1,.44,0x222427);T.solid(0,0,.42,.36)}
  // vit låg mur med hög häck bakom, mellan garaget och trappan
  for(let f=7.8;f<15.4;f+=1.25){const M=los(nr27,f+.6,11.7),B=los(nr27,f+.6,10.7),h=2.1+.25*sin(f*2.7);M.b(0,0,.3,1.27,1.1,.25,0xeeebe2);M.solid(0,0,1.27,.3);B.b(0,0,h/2,1.3,h,1.1,(f*4|0)%2?0x355f2c:0x3a6631);B.s(0,0,h,1.4,.7,1.2,0x3f6d35);B.solid(0,0,1.25,1)}
  // tallarna på berget bakom
  for(const [q,f,r,H,t] of [[roda,8,9,12,.4],[roda,1,10.5,13.5,1.7],[roda,-7,9,11,2.9],[villa,6,10,12.5,.9],[villa,-3,11,13,2.2],[nr27,-13,-3,13,1.2],[nr27,-14.5,2.5,11,3]])tall(q,f,r,H,t)
 })
}
