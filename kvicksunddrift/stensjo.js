// Oskar 0.188: Stensjöpärlan (Kvicksundsstigen) efter mäklarens foton och flygbilden. Husens läge och form kommer från OpenStreetMap.
// Fem hus i gult tegel runt ringvägen. In mot gården: loftgångar, blå dörrar och rött plåttak över loftgången.
// Utåt: inglasade balkonger i två plan, röda takkupor och solceller. Alla byggs av samma funktion (langa), en gång per husdel.
import {heightAt} from './terrain.js'
import {strand} from './stensjostrand.js'   // Oskar 0.194: stranden, kajen och bryggorna
const {cos,sin,abs,max,min,hypot,PI,atan2,ceil,round}=Math
const TEGEL=0xd8b176,RAND=0xa8573f,TAK=0x5f443a,PLAT=0xb4483c,PLAT2=0x93382f,SOCKEL=0xaca89f,VIT=0xf4f3ee,PLATT=0xc6cbd0,RAFF=0xa9b0b7,STAL=0x7d8890,BLA=0x5b7bb0,GLAS=0x4f6b7a,SOL=0x25344f,SOL2=0x8397ad,BUSK=0x4f7a37,BUSK2=0x7f8f3a

// Husdelarna i husets eget läge (f längs huset, r in mot gården): framkanten från [f,r] till [f,r], hur långt delen går in i grannen
// i varje ände, balkongens bredd. Siffran framför är husets plats i D.houses. HOGA: de två husen mot vattnet har en våning till (0.194).
const HUS=[
 [92,[6.74,-448.97,.9919],[[-17.5,8],[0,7],0,.7,10.4],[[0,7],[17.8,8.1],.7,0,10.4]],
 [93,[26.4,-410.44,1.2703],[[-18.1,8.2],[0,7.4],0,.7,10.6],[[0,7.4],[18.1,8.2],.7,0,10]],
 [94,[18.48,-369.77,2.6553],[[-12.1,11.3],[-3,4.1],0,4.5,6.2],[[-3,4.1],[3.7,5],3.5,3.5,9],[[3.7,5],[8.8,11.3],4.5,0,5.8]],
 [95,[-15.48,-390.21,-1.9211],[[-18.6,8.5],[2,7.6],0,.7,11],[[2,7.6],[20.1,8.6],.7,0,10.4]],
 [96,[-25.19,-435.95,-1.7027],[[-18,7],[0,6.2],0,.7,10.6],[[0,6.2],[17.6,7],.7,0,11]]]
const HOGA=new Set([92,93])
const ut=([x,z,a],f,r)=>[x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r]
// en husdels läge: mitten av hela framkanten, riktningen, längden, och den synliga framkantens mitt och halva längd
const del=(H,[A,B,e0,e1])=>{const p=ut(H,...A),q=ut(H,...B),l=hypot(q[0]-p[0],q[1]-p[1]),a=atan2(q[1]-p[1],q[0]-p[0]),L=l+e0+e1,m=(l+e1-e0)/2
 return {x:p[0]+cos(a)*m,z:p[1]+sin(a)*m,a,L,c:l/2-m,hl:l/2}}
// Olles port (platser.js): trapphuset i norra delen av hus 92. [x, z, vinkel, djup, porten längs huset]
export const OLLES_PORT=(()=>{const d=del(HUS[0][1],HUS[0][2]);return [d.x,d.z,d.a,-.5,d.c-1.3]})()

// Oskar 0.192: lokalen på utsidan av hus 95, mot bron. [x, z, vinkel] i husets hörn: f längs väggen förbi gaveln, r ut mot bron. Dörren sitter vid f=dorr, r=ut
export const LOKAL=(()=>{const d=del(HUS[3][1],HUS[3][2]),[x,z]=ut([d.x,d.z,d.a],-d.L/2,-11.2);return {x,z,a:d.a+PI,dorr:4.35,ut:5}})()

export function stensjo(D,K){
 for(const [i,H,...delar] of HUS){
  const h=D.houses[i];if(!h||h[5]!==40)continue
  h.gone=h.hem=true
  let forra=-9
  for(const q of delar){const d=del(H,q);forra=langa(D,K,d,q[4],forra,HOGA.has(i)?1:0)}
 }
 garden(D,K);lokal(D,K);strand(D,K)
}

function langa(D,K,{x,z,a,L,c,hl},bal,forra,vo=0){
 const DJ=11.2,G=1.7,W2=2.72,E=W2*vo,VAN=vo?[0,W2+.1,W2*2+.1]:[0,W2+.1],TF=5.3+E,RI=3.4,RM=-5.65,HB=6.2,mitt=K.pt(x,z,a,0,-DJ/2)
 const [lo,hi]=K.span(D,...mitt,a,L,DJ+3);let y0=hi+.08;if(abs(y0-forra)<.3)y0=forra+.32
 const S=K.site(x,z,a,y0,D),{b,s,cyl,glass,win,quad,roof,ground}=S,B=lo-y0-.4
 const fast=(f,r,w,d,h=9)=>{const [u,v]=S.P(f,r);D.fixtures.push([u,v,w,d,a,h])}
 const tak=r=>TF+RI*(1-abs(r-RM)/HB)
 // ---- stommen: sockel, gult tegel, röda ränder, tak
 b(0,-DJ/2,B/2,L,-B,DJ,SOCKEL);b(0,-G/2,-.03,L-.04,.08,G-.06,0xb98e78);S.pad(0,-G/2,L,G,.02)
 b(0,-(DJ+G)/2,2.75+E/2,L,5.5+E,DJ-G,TEGEL);b(0,-G-.12,5.9+E,L-.1,1.1,.24,TEGEL);fast(0,-(DJ+G)/2,L,DJ-G)
 for(const y of [2.55,2.8]){b(0,-DJ-.01,y,L+.03,.07,.04,RAND);for(const k of [-1,1])b(k*(L/2+.01),-(DJ+G)/2,y,.04,.07,DJ-G,RAND)}
 roof(0,RM,TF,L+.5,HB*2,RI,0,0,TAK,TEGEL)
 for(const k of [-1,1])for(const e of [-1,1]){const f=k*(L/2+.27);quad([[f,RM+e*HB,TF-.26],[f,RM+e*HB,TF+.06],[f,RM,TF+RI+.06],[f,RM,TF+RI-.26]],PLAT2);quad([[f-k*.35,RM+e*HB,TF+.06],[f,RM+e*HB,TF+.06],[f,RM,TF+RI+.06],[f-k*.35,RM,TF+RI+.06]],PLAT)}
 b(0,RM,TF+RI+.04,L+.5,.12,.3,PLAT2)
 // röd plåt över loftgången
 {const r0=.58,r1=-2.3,p=(f,r,o)=>[f,r,tak(r)+o],n=round((L+.5)/.75);quad([p(-L/2-.25,r0,.05),p(L/2+.25,r0,.05),p(L/2+.25,r1,.05),p(-L/2-.25,r1,.05)],PLAT)
  for(let i=1;i<n;i++){const f=-L/2-.25+(L+.5)*i/n;quad([p(f-.03,r0,.09),p(f+.03,r0,.09),p(f+.03,r1,.09),p(f-.03,r1,.09)],PLAT2)}
  b(0,r0+.05,TF-.02,L+.5,.14,.14,VIT);b(0,r0-.05,TF-.13,L+.4,.12,.05,PLAT2);for(let f=-L/2+.4;f<L/2;f+=1.2)b(f,.22,TF+.02,.09,.16,.6,VIT)}
 // solceller: två rader paneler i grupper, på båda sidor
 const sol=(f0,f1,r0,r1)=>{const p=(f,r,o)=>[f,r,tak(r)+o],n=max(1,round((f1-f0)/1.15));quad([p(f0,r0,.1),p(f1,r0,.1),p(f1,r1,.1),p(f0,r1,.1)],SOL)
  for(let i=0;i<=n;i++){const f=f0+(f1-f0)*i/n;quad([p(f-.02,r0,.125),p(f+.02,r0,.125),p(f+.02,r1,.125),p(f-.02,r1,.125)],SOL2)}
  for(let j=0;j<=2;j++){const r=r0+(r1-r0)*j/2,e=.02;quad([p(f0,r-e,.125),p(f1,r-e,.125),p(f1,r+e,.125),p(f0,r+e,.125)],SOL2)}}
 for(const k of [-1,1]){const u=c+k*1.1,v=c+k*(hl-.9);if(hl>3)sol(min(u,v),max(u,v),-2.75,-5.1)
  const w=c+k*2.4;if(hl>4.5)sol(min(w,v),max(w,v),-6.3,-9)}
 b(c+.2,RM-.9,TF+RI+.1,.9,.9,.8,0x8b9196);b(c+.2,RM-.9,TF+RI+.6,1.15,.14,1.05,0xa9afb4);cyl(c-hl*.6,RM+.6,TF+RI+.3,.09,1,0x8b9196)

 // ---- gårdssidan: trapphuset i mitten, loftgång på båda sidor
 b(c,-G/2-.05,2.75+E/2,3.2,5.5+E,G-.1,TEGEL);fast(c,-G/2-.05,3.2,G-.1)
 for(const y of [2.55,2.8])b(c,-.09,y,3.22,.07,.04,RAND)
 b(c,-.07,1.1,1.75,2.2,.08,VIT);for(const k of [-1,1]){b(c+k*.42,-.03,1.2,.68,1.8,.05,GLAS);b(c+k*.08,0,1.05,.04,.4,.05,STAL)}
 win(false,-.1,c,3.55,4.85,1.3,1);if(vo)win(false,-.1,c,3.55+W2,4.85+W2,1.3,1)
 quad([[c-1.35,-.1,3.05],[c+1.35,-.1,3.05],[c+1.35,1.2,2.62],[c-1.35,1.2,2.62]],PLAT);for(let f=-1.35;f<1.4;f+=.54)quad([[c+f-.03,-.1,3.09],[c+f+.03,-.1,3.09],[c+f+.03,1.2,2.66],[c+f-.03,1.2,2.66]],PLAT2)
 b(c,1.2,2.58,2.75,.14,.07,VIT);for(const k of [-1,1])b(c+k*1.25,.5,2.62,.07,.07,1.3,VIT,.32);s(c+1.45,.02,2.25,.26,.26,.26,0xfff3d8)
 {const g=min(-.05,ground(c,.9)),n=ceil(-g/.17);if(n>1){S.pad(c,.45,.9,1.9,0,g,PI/2);for(let i=0;i<n;i++)b(c,.9*(i+.5)/n,g*(i+.5)/n-.1,1.9,.2,.9/n+.02,0x9d9a94)}}
 const plan=(k,f,w)=>{for(const y of VAN){   // en dörr eller ett fönster på varje plan
  if(w==='dorr'){b(c+k*f,-G+.03,y+1.03,1.12,2.14,.08,VIT);b(c+k*f,-G+.07,y+1.02,.94,2.02,.07,BLA);cyl(c+k*f,-G+.1,y+1.55,.2,.05,VIT,PI/2);cyl(c+k*f,-G+.12,y+1.55,.14,.05,0x2c3a44,PI/2);b(c+k*(f-.36),-G+.13,y+1,.05,.05,.1,0xc9ccd0)}
  else win(false,-G,c+k*f,y+.85,y+2.05,w,1)}}
 for(const k of [-1,1]){
  plan(k,2.55,'dorr');if(hl>4.9)plan(k,3.95,1.15);if(hl>7){plan(k,5.75,1.5);plan(k,hl-1,'dorr')}
  // loftgångens golv, räcke i korrugerad plåt, vit överliggare
  const i0=1.6,l=hl-i0,m=c+k*(i0+l/2);for(let vv=0;vv<=vo;vv++){const W2=2.72*(vv+1);b(m,-G/2,W2-.02,l,.2,G,PLATT);b(m,-.02,W2-.02,l,.26,.08,VIT)
  const ute=hl>7?3.2:0,l1=l-ute,m1=c+k*(i0+l1/2);b(m1,-.05,W2+.62,l1,1.02,.04,PLATT);for(let f=i0+.12;f<i0+l1;f+=.3)b(c+k*f,-.02,W2+.62,.07,1.02,.05,RAFF);b(m1,-.05,W2+1.2,l1,.07,.09,VIT)
  if(ute){const u=c+k*(hl-ute/2);   // utbyggd balkong längst ut, vita spjälor och mörkt tyg
   b(u,.32,W2-.02,ute,.2,.8,PLATT);for(let f=0;f<=ute;f+=.16)b(c+k*(hl-ute+f),.7,W2+.55,.035,1.15,.035,VIT);b(u,.7,W2+1.14,ute,.07,.08,VIT);b(u,.7,W2,ute,.07,.08,VIT)
   if(k>0)b(u,.64,W2+.58,ute-.4,.9,.02,0x5d5a68)
   for(const f of [hl-ute,hl])for(let r=.1;r<.7;r+=.16)b(c+k*f,r,W2+.55,.035,1.15,.035,VIT);for(const f of [hl-ute,hl])b(c+k*f,.35,W2+1.14,.08,.07,.75,VIT)}
  b(c+k*(hl-.03),-G/2,W2+.62,.04,1.02,G,PLATT);b(c+k*(hl-.03),-G/2,W2+1.2,.09,.07,G,VIT)}
  for(const f of [i0+.12,i0+l*.48,hl-.1]){b(c+k*f,-.12,(TF+.15+B)/2,.11,TF+.15-B,.11,STAL);fast(c+k*f,-.12,.2,.2,5)}
  // tjocka vita stuprör, snett in från hängrännan
  for(const f of [i0+.3,hl-.35]){cyl(c+k*f,.27,TF-.55,.07,1.15,VIT,.62);cyl(c+k*f,-.06,(TF-1+B)/2,.07,TF-1-B,VIT)}
  // klippta buskar framför uteplatserna
  for(const [f,d] of hl>7?[[3.1,1],[4.4,1.15],[5.9,1.05]]:[[2.9,.95]]){const g=ground(c+k*f,.62);s(c+k*f,.62,g+.42,d+.15,1.05,d*.85,(f*10|0)%3?BUSK:BUSK2)}
  if(hl>7){b(c+k*(hl-2.6),-.75,.4,.07,.8,1.2,0xd8c69a);cyl(c+k*(hl-3.4),-1,.42,.3,.7,0x2a2c2f);s(c+k*(hl-3.4),-1,.8,.62,.4,.62,0x222427)}
 }

 // ---- utsidan: inglasade balkonger i två plan under ett rött plåttak, takkupa ovanför
 const b2=bal/2,R0=-DJ,R1=-DJ-3,T0=-9.9,hs=r=>6.44+E+(r-T0)*.296
 b(c,(R0+R1)/2,(B-.05)/2,bal,-B,3,SOCKEL);b(c,(R0+R1)/2,0,bal,.14,3,PLATT);b(c,(R0+R1)/2,W2,bal,.22,3,VIT);fast(c,(R0+R1)/2,bal,3,6.5+E);if(vo)b(c,(R0+R1)/2,W2*2,bal,.22,3,VIT)
 const n=max(4,round(bal/1.3))
 for(const [y,top] of vo?[[.05,2.62],[W2+.1,W2*2-.1],[W2*2+.1,5.1+W2]]:[[.05,2.62],[W2+.1,5.1]]){
  b(c,R1+.03,y+.45,bal,.9,.05,VIT);b(c,R1+.03,top,bal,.14,.12,VIT);b(c,R1+.03,y+.93,bal,.06,.1,VIT);b(c,R1-.05,top-.12,bal-.2,.2,.03,0xd9cfae)
  glass(c,R1+.05,(y+.95+top)/2,bal-.1,top-y-.95,.03)
  for(let i=0;i<=n;i++){b(c-b2+bal*i/n,R1+.03,(y+top)/2,.08,top-y,.09,VIT);if(i<n&&(i*5+(y>1?2:0))%4===1)b(c-b2+bal*(i+.5)/n,R1-.01,y+.47,bal/n-.16,.74,.03,0xaab4b8)}
  for(const k of [-1,1]){const f=c+k*(b2-.03);b(f,(R0+R1)/2,y+.45,.05,.9,3,VIT);b(f,(R0+R1)/2,top,.12,.14,3,VIT);b(f,(R0+R1)/2,y+.93,.1,.06,3,VIT);glass(f-k*.02,(R0+R1)/2,(y+.95+top)/2,.03,top-y-.95,2.9);for(const r of [R0-1.5,R0-.05])b(f,r,(y+top)/2,.09,top-y,.08,VIT)}
  for(const k of [-1,1]){win(false,R0,c+k*bal*.32,y+.85,y+2.1,1.4,-1);b(c+k*bal*.1,R0-.03,y+1.05,.95,2.1,.06,VIT);b(c+k*bal*.1,R0-.07,y+1.15,.72,1.7,.04,GLAS)}
 }
 {const e=.35,r1=R1-.45;quad([[c-b2-e,T0,hs(T0)],[c+b2+e,T0,hs(T0)],[c+b2+e,r1,hs(r1)],[c-b2-e,r1,hs(r1)]],PLAT)
  for(let f=-b2-e;f<=b2+e+.01;f+=.6)quad([[c+f-.03,T0,hs(T0)+.05],[c+f+.03,T0,hs(T0)+.05],[c+f+.03,r1,hs(r1)+.05],[c+f-.03,r1,hs(r1)+.05]],PLAT2)
  b(c,r1-.05,hs(r1)-.06,bal+2*e,.13,.13,VIT)
  for(const k of [-1,1]){const f=c+k*(b2-.02);quad([[f,R0,5.1+E],[f,R1,5.1+E],[f,R1,hs(R1)-.02],[f,R0,hs(R0)-.02]],VIT);b(c+k*(b2+e),(T0+r1)/2,(hs(T0)+hs(r1))/2-.1,.06,.2,hypot(r1-T0,hs(T0)-hs(r1)),PLAT2,-atan2(.296,1));cyl(c+k*(b2+.12),R1-.1,(5+E+B)/2,.06,5+E-B,VIT);cyl(c+k*(b2-.6),R1-.13,(5+E)/2,.05,5+E,VIT)}}
 {const u=bal>8?1.55:1.2,r=-9.95,t=7.95+E;b(c,(r-7)/2,7.05+E,u*2,1.9,-7-r,PLAT2);roof(c,(r-6.2)/2-.1,t,-6-r+.2,u*2+.4,.78,0,0,PLAT,PLAT2,PI/2)
  for(let f=-u+.3;f<u;f+=.5)b(c+f,r-.02,7.05+E,.05,1.9,.03,PLAT);for(const k of [-1,1])win(false,r,c+k*u*.46,6.75+E,7.85+E,u*.68,-1)}
 // fönster bredvid balkongerna och på gavlarna
 for(const k of [-1,1]){const f=c+k*(b2+(hl-b2)/2+.1);if(hl-b2>1.9&&abs(f)<L/2-.7)for(const y of VAN.map(v=>v+.93))win(false,-DJ,f,y,y+1.3,1.15,-1)
  if((k<0?-L/2-c+hl:c+hl-L/2)>-.05){for(const v of VAN.slice(1))win(true,k*L/2,-3.7,v+.9,v+2.15,1.15,k);win(true,k*L/2,-8,1,2.25,1.15,k);b(k*(L/2+.03),-6,7.3+E,.04,.32,.32,0xb7c2ba)}}
 // Oskar 0.194: bottenvåningen mot gräsmattan, där marken ligger lägre än gården: ljusgrått tegel, fönster, och ett vitt uterum med rött plåttak under balkongerna
 {const g=f=>ground(f,-DJ-1.2),RS=-DJ-3
  for(let y=-.3;y>B;y-=.3)b(0,-DJ-.004,y,L,.025,.02,0x938f87)
  for(const k of [-1,1])for(const f of [c+k*(b2+(hl-b2)/2+.1)]){const h=max(-1.95,g(f)+.55);if(hl-b2>1.9&&abs(f)<L/2-.7&&h<-1.2)win(false,-DJ,f,h,-.6,1.15,-1)}
  const gm=max(ground(c-b2,RS-1.6),ground(c+b2,RS-1.6),ground(c,RS-1.6));if(gm<-1.75){const lo=min(ground(c-b2,RS-1.8),ground(c+b2,RS-1.8))-.3,T1=-.62,ru=RS-1.7
   b(c,(RS+ru)/2,(T1+lo)/2,bal,T1-lo,1.7,VIT);fast(c,(RS+ru)/2,bal,1.7,3)
   quad([[c-b2-.3,RS+.05,.06],[c+b2+.3,RS+.05,.06],[c+b2+.3,ru-.4,-.66],[c-b2-.3,ru-.4,-.66]],PLAT);for(let f=-b2-.3;f<=b2+.31;f+=.6)quad([[c+f-.03,RS+.05,.1],[c+f+.03,RS+.05,.1],[c+f+.03,ru-.4,-.62],[c+f-.03,ru-.4,-.62]],PLAT2)
   b(c,ru-.42,-.72,bal+.6,.13,.1,VIT);for(const k of [-1,1])quad([[c+k*b2,RS,T1],[c+k*b2,ru,T1],[c+k*b2,RS,0],[c+k*b2,RS,0]],VIT)
   const n=max(3,round(bal/1.7));for(let i=0;i<n;i++){const f=c-b2+bal*(i+.5)/n,h=gm+.45;if(i%3===1){b(f,ru-.03,(gm+.1-.75)/2,1,-.85-gm,.05,GLAS);b(f,ru-.05,(gm+.1-.75)/2,.06,-.85-gm,.04,VIT)}else if(-.8-h>.5)win(false,ru,f,h,-.8,bal/n-.45,-1)}
   // häckar runt uteplatserna
   for(const k of [-1,1])for(let i=0;i<3;i++){const f=c+k*(b2-.4-i*1.1),r=ru-2.3,q=ground(f,r);s(f,r,q+.4,1.35,1.05,1.1,i%2?BUSK:0x46632f)}}}
 // små balkonger högst upp på gavlarna mellan de två höga husen
 if(vo)for(const k of [-1,1])if((k<0?-L/2-c+hl:c+hl-L/2)>-.05){const f=k*(L/2+.6),y=W2*2+.05;b(f,-6,y,1.2,.16,2.6,0x8a6a4a);b(k*(L/2+.03),-6,y+1.1,.05,2.1,1,VIT);b(k*(L/2+.06),-6,y+1.15,.04,1.75,.74,GLAS)
  for(let r=-7.25;r<-4.7;r+=.2)b(k*(L/2+1.17),r,y+.55,.035,1,.12,0x8a6a4a);for(const r of [-7.27,-4.73])b(f,r,y+.55,1.2,1,.05,0x8a6a4a);b(k*(L/2+1.17),-6,y+1.08,.08,.07,2.6,0x6f543a)}
 return y0
}

// ---------------------------------------------------------------- lokalen: låg länga med rött plåttak runt husets hörn, och radiomasten bredvid
function lokal(D,K){
 const F0=-4.3,F1=5.7,R0=-5,R1=LOKAL.ut,T=2.5,TT=3.22,E=.45,DR=LOKAL.dorr,{x,z,a}=LOKAL,[lo,hi]=K.span(D,...K.pt(x,z,a,.7,0),a,10.4,10.4),y0=hi+.06
 const vid=(u,v)=>{const f=(u-x)*cos(a)+(v-z)*sin(a),r=(v-z)*cos(a)-(u-x)*sin(a);return f>F0-2.5&&f<11&&r>R0-2.5&&r<9},forr=D.noTree
 D.trees=D.trees.filter(([u,v])=>!vid(u,v));D.noTree=(u,v)=>!!forr?.(u,v)||vid(u,v)
 const S=K.site(x,z,a,y0,D),{b,cyl,quad,win,solid}=S,B=lo-y0-.4,TEG=0xa9a7a2,TEG2=0x8f8d89,PANEL=0xeceae4,h=(f,r)=>min(TT,f>0?TT-(TT-T)*f/F1:9,r>0?TT-(TT-T)*r/R1:9)
 // stommen: grått tegel, vit panel på framsidan till vänster om dörren
 const m=(R0+R1)/2;b((F0+F1)/2,R1/2,(B+T)/2,F1-F0,T-B,R1,TEG);b(F1/2,R0/2,(B+T)/2,F1,T-B,-R0,TEG);solid((F0+F1)/2,R1/2,F1-F0,R1);solid(F1/2,m,F1,R1-R0)
 for(let y=.25;y<T;y+=.25){b(F1/2+1.35,R1+.004,y,F1-2.7,.02,.02,TEG2);b(F1+.004,m,y,.02,.02,R1-R0,TEG2);b(F1/2,R0-.004,y,F1,.02,.02,TEG2);b(F0-.004,R1/2,y,.02,.02,R1,TEG2)}
 b((F0+2.7)/2,R1+.02,T/2+.1,2.7-F0,T-.2,.06,PANEL);for(const y of [.85,1.62])b((F0+2.7)/2,R1+.052,y,2.7-F0,.025,.01,0xcfccc4);for(const f of [F0,-.9,2.7])b(f,R1+.05,T/2+.1,.07,T-.2,.04,0xdad7cf)
 for(const [f,w] of [[-2.8,1.25],[1,1.9]]){win(false,R1+.02,f,.95,2.1,w,1);if(w>1.5)for(const k of [-1,1])b(f+k*w/6,R1+.09,1.52,.05,1.15,.05,VIT)}
 win(true,F1,1.2,1,2.1,1.2,1);win(true,F1,-2.6,1,2.1,1.2,1)
 // dörren är blå med runt fönster, som alla dörrar på gården
 b(DR,R1+.03,1.06,1.12,2.14,.08,VIT);b(DR,R1+.07,1.03,.94,2.04,.07,BLA);cyl(DR,R1+.1,1.55,.2,.05,VIT,PI/2);cyl(DR,R1+.12,1.55,.14,.05,0x2c3a44,PI/2);b(DR-.36,R1+.13,1,.05,.05,.1,0xc9ccd0)
 {const g=S.ground(DR,R1+1.1);b(DR,R1+.65,(g-.35)/2,1.9,-g+.35,1.3,0xb1afa9);S.pad(DR,R1+.65,1.9,1.3,0);S.pad(DR,R1+1.65,.7,1.3,0,g,PI/2);quad([[DR-.65,R1+1.3,0],[DR+.65,R1+1.3,0],[DR+.65,R1+2,g+.01],[DR-.65,R1+2,g+.01]],0xb1afa9)}
 b(DR+.85,R1+.08,1.95,.16,.24,.14,0x2a2d33);b(DR+.85,R1+.12,1.9,.1,.1,.1,0xfff0cc)
 // taket: valmat runt hörnet, med falsar
 const p=(f,r,o=0)=>[f,r,h(f,r)+o],A=[F0-.25,0],C=[0,0],G=[0,R0-.25],e0=[F0-.25,R1+E],e1=[F1+E,R1+E],e2=[F1+E,R0-.25]
 quad([p(...e0),p(...e1),p(...C),p(...A)],PLAT);quad([p(...e1),p(...e2),p(...G),p(...C)],PLAT)
 for(let f=F0+.1;f<F1;f+=.55){const r=max(0,f)*(R1+E)/(F1+E);quad([p(f-.025,r,.05),p(f+.025,r,.05),p(f+.025,R1+E,.05),p(f-.025,R1+E,.05)],PLAT2)}
 for(let r=R0;r<R1;r+=.55){const f=max(0,r)*(F1+E)/(R1+E);quad([p(f,r-.025,.05),p(f,r+.025,.05),p(F1+E,r+.025,.05),p(F1+E,r-.025,.05)],PLAT2)}
 {const o=.06,q=(f,r)=>[f,r,h(f,r)+.07];quad([q(-o,o),q(o,-o),q(F1+E+o,R1+E-o),q(F1+E-o,R1+E+o)],PLAT2)}
 // gavlarna under taket, takfot och hängrännor med stuprör
 quad([[F0,0,T],[F0,R1,T],[F0,R1,T+.02],[F0,0,TT]],TEG);quad([[0,R0,T],[F1,R0,T],[F1,R0,T+.02],[0,R0,TT]],TEG)
 const te=h(0,R1+E)-.02;b((e0[0]+e1[0])/2,R1+E,te-.05,e1[0]-e0[0],.13,.1,VIT);b(F1+E,(e1[1]+e2[1])/2,te-.05,.1,.13,e1[1]-e2[1],VIT);b((e0[0]+e1[0])/2,R1+E/2,te-.04,e1[0]-e0[0]-.1,.04,E,0xdedbd3);b(F1+E/2,m,te-.04,E,.04,R1-R0,0xdedbd3)
 for(const f of [2.95,F0+.1])cyl(f,R1+.14,T/2,.05,T,0xc9ccd0)
 // masten: fyrkantigt fackverk på en betongplint
 {const [u,v]=S.P(8.1,6.6),M=K.site(u,v,a,heightAt(D,u,v),D),H=30,w=.55,s=1.2,l=hypot(2*w,s),v1=atan2(2*w,s),c=0xaab2b8
  M.b(0,0,.35,1.7,1.3,1.7,0x9d9a94);D.fixtures.push([u,v,1.7,1.7,a,H+1])
  for(const i of [-1,1])for(const j of [-1,1])M.b(i*w,j*w,1+H/2,.09,H,.09,c)
  for(let i=0,y=1;y<H+.9;y+=s,i++)for(const k of [-1,1]){M.b(0,k*w,y,2*w,.045,.045,c);M.b(k*w,0,y,.045,.045,2*w,c);if(y+s<H+1.1){M.b(0,k*w,y+s/2,.04,l,.04,c,0,i%2?v1:-v1);M.b(k*w,0,y+s/2,.04,l,.04,c,i%2?v1:-v1)}}
  for(let y=1.4;y<H;y+=.45)M.b(.2,0,y,.34,.03,.03,c);M.b(.04,0,1+H/2,.04,H,.04,c);M.b(.36,0,1+H/2,.04,H,.04,c)
  for(const [q,y] of [[0,H-1],[2.1,H-1],[4.2,H-1],[1,H-4]])M.b(cos(q)*.95,sin(q)*.95,y,.14,1.7,.3,0xe6e8ea,0,0,q);M.cyl(0,0,H+1.6,.03,1.6,c);M.s(0,0,H+2.4,.2,.2,.2,0xd8402f)}
}

// ---------------------------------------------------------------- gården, ringvägen och häcken mot parkeringen
function garden(D,K){
 const Y=(x,z)=>heightAt(D,x,z),plats=(x,z,a=0,y=Y(x,z))=>K.site(x,z,a,y,D)
 for(const i of [34])if(D.roads[i]?.[2]==='Kvicksundsstigen')D.roads[i][1]=4.4   // ringvägen är smalare än gatan in
 // asfalten i korsningen följer den smalare ringvägen, och gräsön får vara hel
 D.fillets=D.fillets.filter(([p])=>!(p[0][0]===-10.6&&p[0][1]===-449.83))
 for(const f of D.fillets){if(f[0][0][0]===-18.97&&f[0][0][1]===-457.32)f[0]=[[-20.6,-460.77],[-19.2,-456.6],[-18.8,-452.5],[-18.7,-448],[-17,-449],[-16.5,-453],[-16,-457],[-18,-461]]
  if(f[0][0][0]===-5.89&&f[0][0][1]===-454.31)f[0]=[[-14.86,-463.77],[-14.18,-463.81],[-11.4,-458.8],[-9.2,-456.2],[-5.6,-452],[-4.6,-450],[-9,-452.5],[-12.6,-455]]}
 const hack=(x0,z0,x1,z1,w,h,c)=>{const l=hypot(x1-x0,z1-z0),a=atan2(z1-z0,x1-x0),n=max(1,round(l/2));for(let i=0;i<n;i++){const t=(i+.5)/n,S=plats(x0+(x1-x0)*t,z0+(z1-z0)*t,a);S.b(0,0,h/2-.15,l/n+.06,h+.3,w,c);S.b(0,0,h+.02,l/n-.1,.12,w*.8,c);S.solid(0,0,l/n+.1,w)}}
 // lövträd i höstfärg
 const trad=(x,z,h,cs)=>{const S=plats(x,z,x*7%6);S.cyl(0,0,h*.2,.17,h*.44,0x5b4636);for(const k of [-1,1])S.cyl(k*.35,0,h*.44,.09,h*.26,0x5b4636,0,-k*.5);S.solid(0,0,.5,.5)
  const K1=[[0,0,.7,.62],[.24,.1,.56,.46],[-.23,.14,.58,.46],[.05,-.25,.55,.46],[0,.05,.87,.4]];K1.forEach(([f,r,y,d],i)=>S.s(f*h,r*h,y*h,d*h,d*h*.82,d*h,cs[i%cs.length]))}
 const ORANGE=[0xcb9330,0xd4a63a,0xbd7f2c],ROD=[0xb62f2d,0xc53b35,0x9f2528]
 for(const [x,z,h,c] of [[-9.6,-436.4,7.4,ORANGE],[-5.6,-434.6,7,ORANGE],[-7.9,-430.2,6.2,ORANGE],[-8.2,-425,5.4,ROD],[.2,-429,5.6,ROD],[8,-411.5,5.2,ORANGE],[-3.6,-409.4,5,ORANGE],[8.8,-391.6,4.8,ORANGE],[-27.6,-471,8,ORANGE],[-39.5,-468,8.4,[0xc77a2a,0xd59a35,0xb9602a]]])trad(x,z,h,c)
 const lykta=(x,z,a)=>{const S=plats(x,z,a);S.cyl(0,0,.5,.1,1,0x8b949b);S.cyl(0,0,3,.055,5.2,0x98a1a8);S.b(.3,0,5.62,.8,.12,.2,0x8b949b,0,.12);S.b(.35,0,5.54,.5,.03,.15,0xfff0cc,0,.12);S.solid(0,0,.2,.2);return S}
 // ön vid infarten: ekan med blommor, stenar och lyktstolpen med den röda skylten
 {const S=plats(-8.6,-442,.5);S.s(0,0,.3,2.7,.95,1.05,VIT);for(const y of [.32,.46])S.b(0,0,y,2.3,.035,1.02,0xd9d8d2);S.s(0,0,.6,2.25,.35,.82,0x4a3a2a);for(let i=0;i<9;i++)S.b(-.7+i*.17,(i%3-1)*.16,.95,.03,.65,.05,i%2?0x7a3b46:0x5f8f3e,(i%3-1)*.35,(i-4)*.12);S.solid(0,0,2.4,.9)
  for(const [f,r,d] of [[-2.4,.9,.95],[-1.3,1.5,.75],[1.4,1.2,.8],[2.3,.4,1]])S.s(f,r,.18,d,.55,d*.7,0x8a8a86);const l=lykta(-9.4,-441.2,2.6);l.b(.02,.08,2.4,.5,.36,.03,0xc4262a)}
 // gult och svart farthinder på vägen in
 {const S=plats(-2.1,-441.9,1.066);for(let i=0;i<8;i++)S.b(0,-1.93+i*.55,.08,.34,.05,.55,i%2?0x22242a:0xe9c33a)}
 // rundeln med sandlådan
 {const x=5,z=-400.6,S=plats(x,z),g=(r,t)=>[cos(t)*r,sin(t)*r,S.ground(cos(t)*r,sin(t)*r)+.05],N=20
  for(let i=0;i<N;i++){const t=i/N*2*PI,u=(i+1)/N*2*PI;for(const [r0,r1] of [[0,2.4],[2.4,4.4]])S.quad([g(r0,t),g(r1,t),g(r1,u),g(r0,u)],0xb5aca0)
   const m=(t+u)/2,G=S.ground(cos(m)*1.7,sin(m)*1.7);S.b(cos(m)*1.7,sin(m)*1.7,G+.12,.16,.3,.6,0x8f6a45,0,0,m)
   if(![0,9,10,19].includes(i)){const f=cos(m)*4.9,r=sin(m)*4.9,G2=S.ground(f,r);S.b(f,r,G2+.38,.75,1,1.62,i%3?BUSK2:BUSK,0,0,m);S.solid(f,r,.75,1.62,m)}}
  S.cyl(0,0,S.ground(0,0)+.09,1.62,.12,0xd8c08c)
  for(const [e,l] of [[1,9.4],[-1,10.6]])for(let i=0;i<6;i++){const f0=e*(4.3+(l-4.3)*i/6),f1=e*(4.3+(l-4.3)*(i+1)/6),y=(f,r)=>[f,r,S.ground(f,r)+.05];S.quad([y(f0,-.8),y(f1,-.8),y(f1,.8),y(f0,.8)],0xb5aca0)}
  for(const t of [1.57,-1.57]){const f=cos(t)*3.5,r=sin(t)*3.5,G=S.ground(f,r);S.b(f,r,G+.45,1.7,.06,.42,0x8f6a45);S.b(f,r+sin(t)*.24,G+.75,1.7,.36,.06,0x8f6a45);for(const k of [-.7,.7])S.b(f+k,r,G+.22,.07,.44,.4,0x3a3d42);S.solid(f,r,1.7,.55)}
  lykta(x-4.2,z+4.2,-.8);lykta(x+4.4,z-4,2.4)}
 // gemensamhetshuset på gården: låg grå tegelbyggnad med ljusa hörn och röd skorsten
 {const h=D.houses.find(q=>hypot(q[0]+1.46,q[1]+420.15)<.5);if(h){h.gone=h.hem=true;const [x,z,,,a]=h,[lo,hi]=K.span(D,x,z,a,8,7.4),S=K.site(x,z,a,hi+.06,D),{b,win}=S,H=2.55,w=7.8,d=7
  b(0,0,(lo-hi)/2-.1,w,hi-lo+.2,d,SOCKEL);b(0,0,H/2,w,H,d,0x8c7f76);for(let y=.2;y<H;y+=.24){b(0,0,y,w+.015,.025,d+.015,0x7a6e66)}
  for(const k of [-1,1])for(const e of [-1,1])b(k*(w/2-.55),e*(d/2-.02),H/2+.1,1.12,H-.2,.12,0xe4ddcf)
  for(const k of [-1,1]){win(false,k*d/2,-1.3,.95,2.1,1.25,k);win(true,k*w/2,.4,.95,2.1,1.25,k)}
  for(const k of [-1,1]){b(1.2,k*(d/2+.03),1.05,1.05,2.1,.07,VIT);b(1.2,k*(d/2+.07),1.03,.88,1.98,.05,BLA)}
  S.roof(0,0,H,w+.9,d+1,1.7,0,0,TAK,0xe4ddcf);for(const k of [-1,1])b(0,k*(d/2+.5),H,w+.9,.14,.1,PLAT2);b(-1.6,.5,H+1.7,.75,1.5,.75,0xa24a38);b(-1.6,.5,H+2.5,.95,.12,.95,PLAT)
  S.solid(0,0,w,d)}}
 // den svarta skorstenen med stege vid hus 96
 {const [x,z]=ut(HUS[4][1],18.75,.6),S=plats(x,z,HUS[4][1][2]);S.cyl(0,0,6.3,.34,13,0x25211f);S.cyl(0,0,12.85,.42,.14,0x3b3633);S.cyl(0,0,.2,.6,.6,SOCKEL);S.solid(0,0,.9,.9)
  for(const k of [-.2,.2])S.b(.62,k,6.6,.05,11.2,.05,0x3a3836);for(let y=1.4;y<12;y+=.4)S.b(.62,0,y,.04,.04,.4,0x3a3836);for(let y=3;y<12.2;y+=1.5)for(let i=0;i<7;i++){const t=-1.4+i*.47;S.b(.62+cos(t)*.42,sin(t)*.42,y,.03,.06,.22,0x3a3836,0,0,t)}}
 // rödbrun häck på en låg betongkant mot parkeringen, med motorvärmarstolpar
 {const kant=z=>z<-436?-46.2+(z+471.5)*.259:-37+(z+436)*.1745;let nr=1
  for(const [z0,z1] of [[-465,-436],[-436,-421.5],[-415.5,-393]]){const p=[kant(z0)+1.2,z0],q=[kant(z1)+1.2,z1],l=hypot(q[0]-p[0],q[1]-p[1]),a=atan2(q[1]-p[1],q[0]-p[0]);hack(...p,...q,.95,1.05,0x7c4a35)
   const nl=round(l/2.4);for(let i=0;i<nl;i++){const t=(i+.5)/nl,S=plats(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,a);S.b(0,.68,.12,l/nl-.02,.66,.22,0xb1afa9);S.solid(0,.68,l/nl,.22)
    if(i%3===1){S.cyl(0,.95,.62,.04,1.3,0x8b949b);S.b(0,.98,1.38,.3,.42,.26,0x24262a);S.b(0,1.12,1.36,.26,.34,.03,VIT);S.sign(nr+'  '+(nr+1),0,1.145,1.28,.24,.12,0,'#f4f3ee','#1b1d21');nr+=2}}}
  lykta(-37.4,-448,.2);lykta(-32.2,-409,.2)}
}
