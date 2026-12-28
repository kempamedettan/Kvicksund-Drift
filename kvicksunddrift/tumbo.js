// Isak 1.35: Tumbo och Gröndal. Tumbo kyrka, Tumbo Möbler med lagret och Släpcenter, Tumbo Husvagnar, Anstalten Hällby och
// allt smått längs vägen (lyktstolpar, elstolpar, busshållplatser, höbalar, brevlådor). Husen runt om ligger i tumbohus.js.
// Källor: Google Street View (juni och juli 2026), foton på Google Maps, flygbild och OpenStreetMap (ODbL).
// Anstalten är medvetet suddig på flygbild och i Street View. Där kommer bara husens form, muren och stängslen från den öppna
// kartan (OpenStreetMap). Fasader, torn och strålkastare är påhittade, och det ska de vara.
// Körs från prepare i platser.js. K.zon(x,z,R,fn): allt som byggs i fn ritas bara när man är närmare än R meter.
import {heightAt} from './terrain.js'
import {stall} from './parkerade.js'   // William 0.149
import {VAGNAR} from './tumbohus.js'

const {cos,sin,atan2,hypot,max,min,abs,PI,floor,ceil,round}=Math
const VIT=0xf4f4f0,SVART=0x22262a,STAL=0x8d959a,GLAS=0x3b5563,GUMMI=0x1c1e20,ASFALT=0x5f6366
// Väg (id) som inte får stå i vägen för det som ställs ut: avståndet till närmaste vägkant (minus = på vägen)
let VAGAR=null
export function vagAvstand(D,x,z,hoppa=new Set()){
 VAGAR??=[...D.roads,...D.cycles.map(c=>[c[0],2.6])].map(([p,w])=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [u,v] of p){a=min(a,u);b=min(b,v);c=max(c,u);d=max(d,v)}return [p,w,a-60,b-60,c+60,d+60]})   // cykelvägarna räknas också. Kevin 0.193: med vägens ytterkanter, så att vägar långt bort hoppas över direkt
 let b=1e9
 for(const [i,[p,w,xa,za,xb,zb]] of VAGAR.entries()){if(x<xa||x>xb||z<za||z>zb||hoppa.has(i))continue
  for(let j=1;j<p.length;j++){const [x1,z1]=p[j-1],[x2,z2]=p[j]
   if(min(x1,x2)-60>x||max(x1,x2)+60<x||min(z1,z2)-60>z||max(z1,z2)+60<z)continue
   const u=x2-x1,v=z2-z1,t=max(0,min(1,((x-x1)*u+(z-z1)*v)/(u*u+v*v||1))),d=hypot(x1+u*t-x,z1+v*t-z)-w/2;if(d<b)b=d}}
 return b
}
// Dela en rätvinklig husform i rektanglar längs husets riktning
function delar(poly,a){
 const c=cos(a),s=sin(a),q=poly.map(([x,z])=>[x*c+z*s,-x*s+z*c])
 const inne=(x,z)=>{let b=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [u,v]=q[i],[r,t]=q[j];if(v>z!=t>z&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
 const uniq=v=>{const r=[];for(const t of [...v].sort((m,n)=>m-n))if(!r.length||t-r[r.length-1]>.7)r.push(t);return r}
 const U=uniq(q.map(p=>p[0])),V=uniq(q.map(p=>p[1])),R=[]
 for(let j=0;j<V.length-1;j++){let fran=null
  for(let i=0;i<U.length;i++){const ok=i<U.length-1&&inne((U[i]+U[i+1])/2,(V[j]+V[j+1])/2)
   if(ok&&fran==null)fran=U[i]
   if(!ok&&fran!=null){const over=R.find(k=>abs(k[0]-fran)<.1&&abs(k[1]-U[i])<.1&&abs(k[3]-V[j])<.1);if(over)over[3]=V[j+1];else R.push([fran,U[i],V[j],V[j+1]]);fran=null}}}
 return R.map(([f0,f1,r0,r1])=>{const f=(f0+f1)/2,r=(r0+r1)/2;return [f*c-r*s,f*s+r*c,f1-f0,r1-r0,a]})
}

// ---------------------------------------------------------------- fordon som står uppställda. f är framåt (dragstången / hytten)
const DEKOR=[0x9aa1a5,0x2f5e8c,0xb33a34,0x4c6b52,0xc79a3f,0x6b6f73]
export function husvagn(D,K,x,z,a,i,y=heightAt(D,x,z),krock=true){
 const {b,cyl}=K.site(x,z,a,y,D),L=5.2+i%3*.55,c=DEKOR[i%6]
 b(0,0,1.55,L,1.95,2.3,VIT);b(-.15,0,2.57,L-.5,.12,2.15,0xe6e7e4);b(L/2-.02,0,1.2,.16,1.2,2.2,VIT)
 b(0,0,1.02,L+.02,.16,2.32,c);b(0,0,.62,L-.3,.12,2.1,0x3a3d40)
 b(L/2+.02,0,1.95,.06,.62,1.7,GLAS);b(-L/2-.01,0,1.95,.05,.55,1.6,GLAS)
 for(const s of [-1,1]){b(L*.22,s*1.155,1.85,1.15,.6,.03,GLAS);b(-L*.28,s*1.155,1.85,.95,.6,.03,GLAS);cyl(-.2,s*.98,.36,.35,.2,GUMMI,PI/2)}
 b(-L*.04,1.165,1.45,.62,1.6,.03,0xe2e2dd);b(-L*.04+.2,1.185,1.35,.05,.14,.02,SVART)
 b(L/2+.62,0,.52,1.25,.1,.12,SVART);cyl(L/2+1.05,.16,.28,.06,.56,SVART);b(L/2+.35,0,.72,.55,.4,1.1,0xdfe1de)
 for(const s of [-1,1])b(-L/2-.02,s*.95,.85,.05,.3,.16,0xb3262a)
 if(krock)D.fixtures.push([x,z,L,2.3,a,2.6])
}
export function husbil(D,K,x,z,a,i,y=heightAt(D,x,z),krock=true){
 const {b,cyl}=K.site(x,z,a,y,D),L=6.6+i%3*.35,c=DEKOR[(i*5+1)%6],plat=i%4===3
 const F=plat?[0xdfe2e2,0x5d6468,0xb9423a,0x365a7a][floor(i/4)%4]:VIT
 if(plat){   // plåtis: skåpbil
  b(-.35,0,1.52,L-1.5,2.1,2.05,F);b(L/2-.72,0,1.0,1.1,.95,1.95,F);b(L/2-.98,0,1.86,.75,.9,1.85,GLAS,0,-.5);b(-.35,0,2.6,L-1.9,.1,1.85,0xcfd2d1)
 }else{
  b(-.55,0,1.68,L-1.35,2.35,2.28,F);b(L/2-.62,0,1.02,1.25,.98,2.0,F);b(L/2-1.0,0,1.78,.8,.75,1.9,GLAS,0,-.42);b(L/2-1.2,0,2.5,1.5,.62,2.2,F);b(-.55,0,2.9,L-1.8,.1,2.1,0xe3e4e1)
  b(-.6,0,1.15,L-1.45,.13,2.3,c);b(-.9,0,1.32,L-2.6,.06,2.31,SVART)
 }
 for(const s of [-1,1]){const r=plat?1.03:1.145;b(-.2,s*r,1.95,1.1,.55,.03,GLAS);b(-L*.3,s*r,1.95,.9,.5,.03,GLAS);b(L/2-1.1,s*1.01,1.5,.72,.5,.03,GLAS)
  for(const f of [L/2-1.05,-L/2+1.35])cyl(f,s*.92,.36,.36,.24,GUMMI,PI/2)
  b(L/2-.06,s*.78,.98,.08,.24,.34,0xf3f1df);b(-L/2+.08,s*.95,1.0,.06,.42,.16,0xb3262a);b(L/2-1.0,s*1.2,1.55,.12,.34,.18,SVART)}
 b(L/2-.05,0,.86,.08,.3,1.1,SVART);b(L/2,0,.5,.14,.28,1.95,SVART);b(-.8,-1.16,1.5,.62,1.75,.03,0xe0e0db)
 if(krock)D.fixtures.push([x,z,L,2.2,a,2.9])
}
const BILF=[0xb9bec2,0x24282c,0x7d1f22,0xe9ebea,0x2f4c6b,0x5b6165,0x8b2b26,0x40566a]
function bil(D,K,x,z,a,i){
 if(vagAvstand(D,x,z)<1)return
 stall(x,z,a)   // William 0.149: riktiga bilar som går att köra (parkerade.js)
}
// ---------------------------------------------------------------- saker som används på flera platser
// Stängsel längs en linje: stolpar, trådar och krock. hal: [[x,z,radie]] där det är öppet
export function stangsel(D,K,S,linje,H,c=STAL,hal=[],steg=3,tradar=4){
 for(let i=1;i<linje.length;i++){
  const [x,z]=linje[i-1],[X,Z]=linje[i],l=hypot(X-x,Z-z),n=max(1,round(l/steg)),a=atan2(Z-z,X-x)
  for(let j=0;j<n;j++){
   const p=[x+(X-x)*j/n,z+(Z-z)*j/n],q=[x+(X-x)*(j+1)/n,z+(Z-z)*(j+1)/n],m=[(p[0]+q[0])/2,(p[1]+q[1])/2]
   if(hal.some(([u,v,r])=>hypot(m[0]-u,m[1]-v)<r)||vagAvstand(D,...m)<.9)continue
   const y=heightAt(D,...p),y2=heightAt(D,...q),L=l/n,lut=atan2(y2-y,L),ym=(y+y2)/2
   S.b(p[0],p[1],y+H/2,.07,H+.1,.07,c)
   for(let k=0;k<tradar;k++)S.b(m[0],m[1],ym+.15+(H-.2)*k/(tradar-1),hypot(L,y2-y),k===0||k===tradar-1?.05:.025,.03,c,0,lut,a)
   D.fixtures.push([m[0],m[1],L+.05,.2,a,H])
  }}
}
// Stenmur av kantiga stenar (kyrkogården)
function stenmur(D,K,S,linje,H=1.05,B=.8){
 for(let i=1;i<linje.length;i++){
  const [x,z]=linje[i-1],[X,Z]=linje[i],l=hypot(X-x,Z-z),n=max(1,round(l/1.25)),a=atan2(Z-z,X-x)
  for(let j=0;j<n;j++){const t=(j+.5)/n,u=x+(X-x)*t,v=z+(Z-z)*t,y=heightAt(D,u,v),k=(j*7+i*3)%5
   S.b(u,v,y+H*.3,l/n+.1,H*.75,B,[0x8d877c,0x7c776e,0x99917f,0x857b70,0x908a83][k],0,0,a+(k-2)*.03)
   S.b(u,v,y+H*.8,l/n*.92,H*.42+k*.03,B*.82,[0x99938a,0x87817a,0x7a756c,0x9c9487,0x8b8478][(k+j)%5],0,(k-2)*.025,a-(k-2)*.04)}
  D.fixtures.push([(x+X)/2,(z+Z)/2,l+.2,B,a,H+.2])}
}
function flagga(S,D,x,z,a,h,duk,text,fg,css,i=0){
 const y=heightAt(D,x,z),dx=cos(a),dz=sin(a)
 S.cyl(x,z,y+h/2,.06,h,0xe9ecec);S.s(x,z,y+h,.18,.18,.18,0xd9b64a)
 S.b(x+dx*.62,z+dz*.62,y+h-1.9,1.1,3.2,.04,duk,0,0,a+.02*(i%3))
 for(const k of [0,2])S.sign(text,x+dx*.62-(k?-1:1)*0+sin(a)*(k?.05:-.05)*1,z+dz*.62-cos(a)*(k?.05:-.05),y+h-1.1,1.02,.42,k,css,fg)
 D.fixtures.push([x,z,.2,.2,0,h])
}

// ---------------------------------------------------------------- Tumbo kyrka
// Medeltidskyrka: putsat torn i väster med svartbrun träspira i avsatser, lökkupol och kors, gröna plåttak, vapenhus med
// rund glugg i söder, sakristia i norr och rundat kor i öster. Stenmur, stiglucka och röda bodar vid vägen.
function kyrkan(D,K){
 for(const h of D.houses)if(abs(h[0]-1073)<18&&abs(h[1]-2674)<14&&h[5]>=10||[[1107,2635],[1069.5,2706]].some(([x,z])=>hypot(h[0]-x,h[1]-z)<6))h.gone=true
 const x=1072,z=2675.4,a=.025,[,hi]=K.span(D,x,z,a,30,12),y0=hi+.1,S=K.site(x,z,a,y0,D),{b,s,cyl,roof,quad,solid,ground,P}=S
 const PUTS=0xf0e6d2,TRA=0x46291f,TRA2=0x5a382b,KOPPAR=0x5e8070,KOP2=0x4d6c5e,SOCKEL=0x8c867b
 K.zon(x,z,1500,()=>{
  // grunden
  for(const [f,r,w,d] of [[-10.3,.1,7.9,8.8],[0,0,13.6,9],[9.9,.1,6.8,8.7],[10.5,-7.7,7.9,7.7],[-3.3,8,8.8,7.7]])b(f,r,-.5,w,1.5,d,SOCKEL)
  // tornet
  b(-10.3,.1,7.6,7.4,15.2,8.3,PUTS);solid(-10.3,.1,7.6,8.5)
  for(const r of [-1.2,1.3])for(const q of [0,1]){   // ljudöppningarna: två och två med rund båge
   const w=.95
   if(q){b(-10.3-7.4/2-.03,.1+r,12.4,.08,1.9,w,SVART);b(-10.3+7.4/2+.03,.1+r,12.4,.08,1.9,w,SVART);cyl(-14.03,.1+r,13.35,w/2,.08,SVART,0,PI/2);cyl(-6.57,.1+r,13.35,w/2,.08,SVART,0,PI/2)}
   else for(const k of [-1,1]){b(-10.3+r,.1+k*4.18,12.4,w,1.9,.08,SVART);cyl(-10.3+r,.1+k*4.18,13.35,w/2,.08,SVART,PI/2);for(let j=0;j<5;j++)b(-10.3+r,.1+k*4.21,11.6+j*.36,w-.1,.06,.08,TRA2)}}
  for(const k of [-1,1]){b(-10.6,.1+k*4.17,7.6,.45,.9,.06,SVART);for(const f of [-11.9,-10.3,-8.7])b(f,.1+k*4.18,9.5,.12,.5,.05,0x55504a)}
  b(-14.02,.1,1.35,.1,2.7,1.7,TRA);cyl(-14.03,.1,2.7,.85,.08,TRA,0,PI/2);b(-14.3,.1,.05,.9,.3,2.4,0x9c968b)
  // spiran: svängt tak, två åttkantiga avsatser, lökkupol, kula, kors och tupp
  roof(-10.3,.1,15.2,8.7,9.6,2.0,4.3,4.3,TRA);b(-10.3,.1,15.16,8.7,.16,9.6,TRA)
  cyl(-10.3,.1,18.1,2.75,3.9,TRA2);cyl(-10.3,.1,16.3,3.1,.5,TRA);cyl(-10.3,.1,20.1,3.15,.28,TRA)
  for(let i=0;i<8;i++){const t=i*PI/4+.39,f=-10.3+cos(t)*2.72,r=.1+sin(t)*2.72;b(f,r,18.2,.1,3.5,.24,TRA,0,0,t);if(i%2)b(-10.3+cos(t+.39)*2.6,.1+sin(t+.39)*2.6,18.3,.1,1.7,1.0,0x2d1a15,0,0,t+.39)}
  K.CONE.push([...conPos(P(-10.3,.1),y0+20.95),5.9,1.5,5.9,TRA,0])
  cyl(-10.3,.1,22.6,1.78,3.3,TRA2);cyl(-10.3,.1,24.3,2.1,.24,TRA)
  for(let i=0;i<8;i++){const t=i*PI/4+.39;b(-10.3+cos(t)*1.76,.1+sin(t)*1.76,22.6,.08,3.1,.18,TRA,0,0,t);if(i%2)b(-10.3+cos(t+.39)*1.68,.1+sin(t+.39)*1.68,22.7,.08,1.5,.62,0x2d1a15,0,0,t+.39)}
  K.CONE.push([...conPos(P(-10.3,.1),y0+24.95),3.7,1.1,3.7,TRA,0])
  s(-10.3,.1,26.3,2.9,2.3,2.9,TRA2);K.CONE.push([...conPos(P(-10.3,.1),y0+28.7),1.5,3.6,1.5,TRA,0])
  s(-10.3,.1,30.5,.42,.42,.42,0xd9b04a);b(-10.3,.1,31.4,.07,1.7,.07,SVART);b(-10.3,.1,31.7,.07,.07,.85,SVART);b(-10.3,.1,32.4,.6,.3,.05,0xd9b04a)
  // långhuset och koret
  b(0,0,2.6,13.3,5.2,8.6,PUTS);solid(0,0,13.4,8.8);roof(0,0,5.15,13.7,9.7,5.1,0,0,KOPPAR,PUTS)
  b(9.9,.15,2.35,6.5,4.7,8.3,PUTS);solid(9.9,.15,6.6,8.4);roof(9.7,.15,4.65,7.2,9.2,3.7,0,0,KOPPAR,PUTS)
  cyl(13.1,.15,2.15,3.5,4.3,PUTS);solid(14.4,.15,3.8,5.6);K.CONE.push([...conPos(P(13.1,.15),y0+5.5),8,2.5,8,KOPPAR,0])
  // falsarna i plåttaken
  for(let f=-6.2;f<6.7;f+=.95)for(const k of [-1,1])b(f,k*2.42,7.75,.05,.06,6.95,KOP2,k*.811)
  b(0,0,10.28,13.8,.14,.24,KOP2);b(9.7,.15,8.37,7.2,.12,.22,KOP2)
  // fönster med rund båge
  const fon=(f,r,h,w,k)=>{b(f,r,h,w,1.7,.1,0x2c3a42);cyl(f,r,h+.85,w/2,.1,0x2c3a42,PI/2);b(f,r+k*.03,h,.06,1.7,.08,0xd8d0bf);for(const q of [-.45,.1,.65])b(f,r+k*.03,h+q,w,.05,.08,0xd8d0bf);b(f,r+k*.05,h-.95,w+.3,.12,.2,0xc9bfaa)}
  for(const f of [3.4])fon(f,4.33,2.9,1.15,1);for(const f of [-3.6,.4])fon(f,-4.33,2.9,1.15,-1)
  fon(9.9,4.33,2.6,1.05,1);for(const t of [-.8,0,.8])b(13.1+cos(t)*3.5,.15+sin(t)*3.5,2.5,.08,1.7,.7,0x2c3a42,0,0,t)
  // vapenhuset i söder: brant gavel med rund glugg
  b(-3.3,8,1.75,8.2,3.5,7.4,PUTS);solid(-3.3,8,8.3,7.6)
  roof(-3.3,7.6,3.4,8.9,9.5,5.2,0,0,KOPPAR,PUTS,PI/2)
  cyl(-3.3,11.74,4.7,.55,.12,0x2c3a42,PI/2);cyl(-3.3,11.72,4.7,.72,.1,0xd8cdb7,PI/2)
  b(-3.3,11.76,1.2,1.7,2.4,.1,TRA);cyl(-3.3,11.76,2.4,.85,.1,TRA,PI/2);b(-3.3,12.3,.02,3,.2,1.2,0x9c968b)
  for(const f of [-3.7,-2.9])b(f,11.83,1.3,.05,2.1,.04,0x2a1712)
  // sakristian i norr
  b(10.5,-7.7,1.9,7.5,3.8,7.3,PUTS);solid(10.5,-7.7,7.6,7.4);roof(10.5,-7.4,3.75,8,8.3,3.4,0,0,KOPPAR,PUTS,PI/2)
  fon(10.5,-11.38,2,.9,-1);b(6.7,-8,1.05,.08,2.1,1,TRA)
  // stupröret och åskledaren
  for(const [f,r] of [[-6.5,4.5],[6.4,4.5],[13,4.4]])b(f,r,2.5,.09,5,.09,KOP2)
  // ---- kyrkogården: gångar, gravstenar, runstenar, bänkar
  const G=K.site(0,0,0,0,D),Y=(u,v)=>heightAt(D,u,v)
  K.area([[1064.6,2687.5],[1067.6,2687.5],[1071.3,2706.5],[1068.4,2706.5]],.05,0xa9a294)
  K.area([[1066,2687.5],[1069,2686],[1088,2690.5],[1096,2684],[1099,2660],[1101,2641.5],[1104,2641.5],[1102.2,2661],[1099,2686],[1089.5,2693.5]],.048,0xa9a294)
  K.area([[1101,2641],[1101,2644],[1118,2644],[1117,2641]],.052,0xa9a294)
  const gang=(u,v)=>u>1060&&u<1101&&v>2658&&v<2694||hypot(u-1100.5,v-2662)<4.4||u>1097&&v<2646||abs(u-1068)<4&&v>2686||u>1086&&v>2682&&v<2694
  let n=0
  for(let v=2637;v<2705;v+=4.6)for(let u=1051;u<1116;u+=2.7){n++
   if(gang(u,v)||(n*37)%10>5||v>2700&&u>1064&&u<1076||u>1109+(v-2643)*.16)continue
   const y=Y(u,v),k=n%6,c=[0x6f7376,0x3f4346,0x8d8a86,0x7e6a63,0x55595c,0x9a958d][k],h=.65+(n*13%5)*.12,w=.62+(n*7%4)*.12
   if(k===4){G.b(u,v,y+.62,.13,1.2,.13,0x33373a);G.b(u,v,y+.85,.62,.13,.13,0x33373a)}
   else{G.b(u,v,y+h/2,w,h,.18,c);if(k===2)G.cyl(u,v,y+h,w/2,.18,c,PI/2)}
   G.b(u,v+.5,y+.05,w+.25,.1,.9,0x6b5a45);if(n%3===0)G.s(u,v+.5,y+.2,.4,.3,.4,[0xb8455a,0xe0c04c,0xd8d4e6,0x6b8f47][n%4])}
  for(const [u,v,h] of [[1086,2697,2.5],[1057,2690,2.1],[1096,2650,1.9]]){const y=Y(u,v);G.b(u,v,y+h/2,1.15,h,.35,0x857f78,0,.04,.4);G.s(u,v,y+h,1.1,.5,.35,0x857f78);for(let i=0;i<5;i++)G.b(u+.2*cos(i*2),v+.19,y+h*.3+i*.26,.5,.05,.03,0x8c3b30,0,i%2?.6:-.5,.4);D.fixtures.push([u,v,1.2,.6,.4,2.4])}
  for(const [u,v,q] of [[1090,2660,1.5],[1074,2696,0],[1062,2650,0]]){const y=Y(u,v);G.b(u,v,y+.45,1.7,.07,.45,0x7a5a3d,0,0,q);G.b(u+sin(q)*.22,v-cos(q)*.22,y+.75,1.7,.4,.06,0x7a5a3d,0,0,q);for(const t of [-.7,.7])G.b(u+cos(q)*t,v+sin(q)*t,y+.22,.07,.44,.4,SVART,0,0,q)}
  // ---- stenmuren med grinden mot vägen och stigluckan i söder
  stenmur(D,K,G,[[1049,2632],[1103.2,2631]]);stenmur(D,K,G,[[1049,2632],[1045.5,2708]])
  stenmur(D,K,G,[[1045.5,2708],[1066.4,2707.8]]);stenmur(D,K,G,[[1073.2,2707.6],[1125,2707.5]])
  stenmur(D,K,G,[[1112.6,2645.4],[1119,2672],[1122,2690],[1125,2707.5]])
  for(const v of [2640.8,2644.8]){const y=Y(1112,v);G.b(1112,v,y+.75,.45,1.6,.45,0xa5a097);D.fixtures.push([1112,v,.5,.5,0,1.6])}
  {const y=Y(1112,2642.8);for(let i=0;i<8;i++)G.b(1111.9+.45*i,2644.6+.12*i,y+.7,.4,1.1,.05,0x6d5b4a,0,0,.2)}   // grinden står öppen
  // stigluckan: litet vitputsat hus med port rakt igenom
  {const R=K.site(1069.8,2707.7,.0,Y(1069.8,2707.7),D)
   for(const f of [-2.55,2.55]){R.b(f,0,1.7,1.6,3.6,4.6,PUTS);R.solid(f,0,1.6,4.6)}
   R.b(0,0,3.15,6.7,.9,4.6,PUTS);for(const k of [-1,1]){for(const [f,h,w] of [[1.6,2.05,.3],[1.4,2.3,.7],[1.1,2.52,1.3]])for(const q of [-1,1])R.b(q*f,k*2.1,h+.12,w,.36,.4,PUTS);R.b(1.62,k*2.4,1.2,.1,2.3,1.3,0x3a3d3f);R.b(-1.62,k*2.4,1.2,.1,2.3,1.3,0x3a3d3f)}
   R.roof(0,0,3.6,7.3,5.5,2.7,0,0,0x4a4d4b,PUTS)}
  // ---- de röda bodarna vid vägen (Klockargården) och skylten
  for(const [u,v,L,W,q,skor] of [[1108,2635.8,8.2,6,-1.35,true],[1106.6,2621.8,8.4,5.4,-1.35,false],[1056.5,2576,16,9.5,-1.45,true]]){
   const [,h2]=K.span(D,u,v,q,L,W),R=K.site(u,v,q,h2+.12,D)
   R.b(0,0,1.25,L,2.75,W,0x8e3128);R.b(0,0,-.3,L+.1,.7,W+.1,SOCKEL);R.roof(0,0,2.6,L+.8,W+.9,2.1,0,0,0x9a5a42,0x8e3128);R.solid(0,0,L,W)
   for(let f=-L/2+.3;f<L/2;f+=.42)for(const k of [-1,1])R.b(f,k*(W/2+.02),1.3,.05,2.6,.04,0x7c2a22)
   for(const f of [-L/2,L/2])for(const k of [-1,1])R.b(f,k*W/2,1.3,.14,2.65,.14,0x8e3128)
   R.b(L*.22,-W/2-.05,1.15,1.7,2.2,.06,0x5b2a20);R.b(L*.22,-W/2-.09,1.15,.05,2.2,.04,SVART);for(const g of [-.55,.55])R.b(L*.22+g,-W/2-.1,1.15,.1,2.4,.03,0x7c3b2c,0,g)
   if(skor){R.b(-L*.1,.3,4.7,.75,1.3,.75,0xc9bda5);R.b(-L*.1,.3,5.4,.9,.12,.9,0x9b8f7a)}}
  G.sign('Tumbo kyrka',1112.6,2629.2,Y(1112,2629)+1.55,2.3,.5,1,'#1364a0','#ffffff');G.sign('Tumbo kyrka',1112.5,2629.2,Y(1112,2629)+1.55,2.3,.5,3,'#1364a0','#ffffff')
  for(const v of [2628.3,2630.1])G.b(1112.55,v,Y(1112,v)+.8,.08,1.7,.08,STAL)
 })
 // parkeringen norr om kyrkan
 const park=[[1060,2589],[1091,2587],[1088,2603],[1085,2619],[1057,2620]]
 {const p=D.parks.find(q=>q[0][0]===1039&&q[0][1]===2628);if(p)p.splice(0,p.length,...park);else D.parks.push(park)}   // den gamla rutan låg mitt på kyrkogården
 K.GLANTOR.push([[1044,2586],[1116,2584],[1130,2712],[1040,2712]])
 K.area(park,.05,0x7a7a78);K.area([[1090,2592],[1112,2594],[1113.5,2599],[1089,2598]],.05,0x7a7a78)
 K.zon(1075,2604,420,()=>{for(let i=0;i<6;i++)if(i!==3)bil(D,K,1062.5,2592.5+i*3,.05+(i%2?PI:0),i+2)})
 // höga lövträd längs vägen och runt kyrkogården
 for(const [u,v,h,k] of [[1103,2612,17,1],[1100,2603,15,3],[1096,2624,16,0],[1109,2652,18,1],[1111,2662,17,3],[1113,2674,18,0],[1115,2684,16,1],[1117,2697,17,3],[1095,2638,15,1],[1090,2637,16,0],[1047,2643,13,1],[1043,2660,14,3],[1042,2680,12,1],[1078,2701,9,2],[1060,2702,8,2],[1092,2625,14,1],[1053,2628,13,0],[1062,2729,12,2],[1085,2726,11,1],[1108,2722,13,3]])K.TREES.push([u,v,h,k])
}
const conPos=(p,y)=>[p[0],y,p[1]]

// ---------------------------------------------------------------- möbler (Tumbo Möbler)
function soffa(R,f,r,q,c,L=2.2,D){const T=under(R,f,r,q,D);T.b(0,0,.24,.95,.3,L,c);T.b(-.4,0,.6,.24,.62,L,c);for(const k of [-1,1])T.b(0,k*(L/2-.1),.42,.95,.55,.2,c)
 const n=max(1,round((L-.4)/.85));for(let i=0;i<n;i++){const k=(i-(n-1)/2)*(L-.44)/n;T.b(.08,k,.45,.78,.16,(L-.5)/n,ljusa(c));T.b(-.2,k,.72,.18,.4,(L-.55)/n,ljusa(c),0,.2);if(i%2===0)T.b(-.06,k+.15,.66,.12,.36,.38,0xd9c7a2,0,.35)}
 for(const u of [-.4,.4])for(const k of [-1,1])T.b(u,k*(L/2-.1),.05,.06,.1,.06,0x5b412d);T.solid(0,0,1,L)}
const ljusa=c=>{const m=k=>min(255,round((c>>k&255)*1.12+8));return m(16)*65536+m(8)*256+m(0)}
let SITE=null
const under=(S,f,r,q,D)=>SITE(...S.P(f,r),S.a+q,S.y0,D)
function matgrupp(R,f,r,q,tra,stol,L,D){const T=under(R,f,r,q,D);T.b(0,0,.74,L,.06,.95,tra);for(const u of [-1,1])for(const k of [-1,1])T.b(u*(L/2-.12),k*.36,.36,.08,.72,.08,tra)
 const n=round(L/.7);for(let i=0;i<n;i++)for(const k of [-1,1]){const u=(i-(n-1)/2)*.68;T.b(u,k*.72,.45,.44,.05,.42,stol);T.b(u,k*.93,.75,.42,.55,.05,stol);for(const g of [-.18,.18])T.b(u+g,k*.72,.22,.04,.44,.36,0x3b2f26)}
 for(let i=0;i<n;i++)for(const k of [-1,1]){const u=(i-(n-1)/2)*.68;T.cyl(u,k*.27,.78,.13,.015,VIT)}
 T.cyl(0,0,.88,.07,.24,0x9fb7bd);T.s(0,0,1.1,.36,.3,.36,0x7f9a5b);T.solid(0,0,L,1.9)}
function sang(R,f,r,q,c,D){const T=under(R,f,r,q,D);T.b(0,0,.2,2.05,.32,1.7,0x6d5a48);T.b(.02,0,.45,2,.22,1.66,VIT);T.b(.3,0,.57,1.35,.06,1.72,c);T.b(-1.06,0,.7,.1,1.2,1.75,ljusa(c));for(const k of [-.42,.42])T.b(-.72,k,.62,.42,.14,.66,0xffffff);T.solid(0,0,2.1,1.75)}
function hylla(R,f,r,q,c,D,L=1.2){const T=under(R,f,r,q,D);T.b(-.16,0,1,.04,2,L,c);for(const k of [-1,1])T.b(0,k*L/2,1,.36,2,.05,c);for(let i=0;i<5;i++){T.b(0,0,.06+i*.48,.36,.04,L,c);if(i<4)for(let j=0;j<3;j++)T.b(.02,(j-1)*L*.28,.22+i*.48,.2,.16+(i+j)%3*.07,.2,[0xb8a07c,0x6f8a86,0xd9d2c3,0x9c5b45,0x3f4a50][(i*2+j)%5])}T.solid(0,0,.4,L)}

// Tumbo Möbler, Tumbo 21: huset med valmat mansardtak mot vägen, låga utbyggnader, rött band runt om. Går att gå in i.
// f är mot vägen (öster), r mot Gröndal (söder).
function mobler(D,K){
 const x=1193.2,z=3397.8,a=-.1424,[lo,hi]=K.span(D,x,z+2,a,30,47),y0=hi+.12,S=K.site(x,z,a,y0,D),{b,s,cyl,wall,quad,solid,pad,room,light,sign,glow,ground,P}=S
 const KRAM=0xe6dcb4,ROD=0xb8202c,RCSS='#b8202c',TEGEL=0x35302e,KARM=0x2a2522,INNE=0xf0ebe0
 K.zon(x,z,900,()=>{
  b(0,.3,-.06-(hi-lo+.5)/2,30.1,hi-lo+.5,39.2,0x97928a);b(7.5,24,-.06-(hi-lo+.5)/2,13.1,hi-lo+.5,8.1,0x97928a)
  // ytterväggarna med skyltfönster. Hål: [från,till,underkant,överkant]
  const V=(f0,r0,f1,r1,h,hal,side)=>wall(f0,r0,f1,r1,h,KRAM,hal,INNE,side,.2,KARM)
  V(15,-19.3,15,20,3.3,[[-17.6,-15.4,.9,2.2],[-13.6,-11.2,.6,2.3],[-9.4,-6.4,.6,2.3],[-2.6,.4,0,2.5,'open'],[2.2,4.2,.8,2.3],[6,8.8,.5,2.35],[10.6,12.4,.5,2.35],[14.4,16.6,.8,2.3]],1)
  V(-15,-19.3,15,-19.3,3.3,[],-1);V(-15,-19.3,-15,20,3.3,[[-12,-9,1.1,2.2],[-2,1,1.1,2.2],[8,11,1.1,2.2]],-1)
  V(-15,20,1,20,3.3,[[-9,-6,1.1,2.2]],1);V(1,20,15,20,3.3,[],1)
  // korrugerad plåt: smala lister
  for(let r=-19.1;r<20;r+=.42)for(const [q,u,t] of [[-2.7,.5,0]])if(r<q||r>u)b(15.12,r,.32,.03,.6,.05,0xd8cd9f)
  for(let r=-19.1;r<20;r+=.42)b(-15.12,r,1.6,.03,3.2,.05,0xd8cd9f)
  for(let f=-14.8;f<15;f+=.42)b(f,-19.42,1.6,.05,3.2,.03,0xd8cd9f)
  // utbyggnaden i söder med stora affischer
  b(7.5,24,1.45,13,2.9,8,KRAM);solid(7.5,24,13,8);b(7.5,24,3,13.6,.22,8.6,SVART)
  for(const r of [22,25.6]){b(14.05,r,1.55,.08,1.7,2.5,KARM);b(14.1,r,1.55,.04,1.4,2.2,[0x8a7f73,0x7b8a90][r>24?1:0]);b(14.13,r+.3,1.25,.03,.6,1.2,0xc9bfae)}
  for(const f of [3.5,7.5,11.5]){b(f,28.05,1.55,2.6,1.7,.08,KARM);b(f,28.1,1.55,2.3,1.4,.04,0x8c8478);b(f-.3,28.13,1.2,1.3,.55,.03,0xd6cbb8)}
  // låga tak på hallarna
  b(0,-9.6,3.42,30.5,.24,20,0x59635f);for(let f=-14.5;f<15;f+=1.1)b(f,-9.6,3.56,.08,.06,19.8,0x6b7672)
  b(-6,10.2,3.42,18.4,.24,20,0x59635f);for(let r=1;r<20;r+=1.1)b(-6,r,3.56,18,.06,.08,0x6b7672)
  for(const [f,r] of [[-7,-12],[2,-6],[-9,9]]){b(f,r,3.9,1.2,.8,1.2,0x9aa09e);cyl(f+1.6,r,3.9,.16,.8,STAL)}
  // det svarta mansardtaket med halvvalm
  const e0=3.3,m0=6.3,t0=8.1,R0=-.5,R1=20.5
  quad([[15.5,R0,e0],[15.5,R1,e0],[13.6,R1,m0],[13.6,R0,m0]],TEGEL);quad([[2.5,R0,e0],[2.5,R1,e0],[4.4,R1,m0],[4.4,R0,m0]],TEGEL)
  quad([[13.6,R0,m0],[13.6,R1,m0],[9,R1-2.8,t0],[9,R0+2.8,t0]],TEGEL);quad([[4.4,R0,m0],[4.4,R1,m0],[9,R1-2.8,t0],[9,R0+2.8,t0]],TEGEL)
  for(const [r,k] of [[R0,1],[R1,-1]]){quad([[13.6,r,m0],[4.4,r,m0],[9,r+k*2.8,t0],[9,r+k*2.8,t0]],TEGEL);quad([[15.2,r+k*.4,e0],[2.8,r+k*.4,e0],[4.5,r+k*.4,m0],[13.5,r+k*.4,m0]],KRAM)
   for(const f of [6.6,11.4]){b(f,r+k*.36,4.6,1.5,1.3,.08,VIT);b(f,r+k*.31,4.6,1.3,1.1,.08,GLAS)}}
  for(let i=0;i<8;i++){const t=(i+.5)/8;b(15.5-1.9*t+.03,10,e0+(m0-e0)*t,.05,.05,20.8,0x453e3b);b(2.5+1.9*t-.03,10,e0+(m0-e0)*t,.05,.05,20.8,0x453e3b)}
  b(9,10,t0+.02,.3,.14,15.6,0x453e3b)
  // takkupan mot vägen och skorstenen
  b(13.9,9.5,5.1,2.4,1.9,3.2,KRAM);b(15.12,9.5,5.15,.06,1.25,2.3,GLAS);for(const k of [-1.2,0,1.2])b(15.15,9.5+k,5.15,.06,1.3,.08,VIT);b(13.8,9.5,6.12,2.9,.14,3.7,TEGEL)
  b(7.5,3,8.1,.8,1.6,.8,0x7c4436);b(7.5,3,8.95,.95,.12,.95,0x9b968e)
  // det röda bandet runt fasaden med texten, och ramarna
  b(15.2,.3,2.93,.12,.62,39.4,ROD);b(7.5,28.2,2.93,0,0,0,ROD);b(0,-19.5,2.93,30.2,.62,.1,ROD)
  sign('Möbler värda en utflykt!',15.28,10.4,2.93,6.2,.56,1,RCSS,'#ffffff')
  for(const r of [4.6,16.6,-8,-16])sign('Tumbo Möbler',15.29,r,2.93,2.1,.5,1,RCSS,'#ffffff')
  // affischer i rödа och svarta ramar mellan fönstren
  for(const [r,c] of [[5.1,0xc1272f],[9.7,KARM],[13.4,0xc1272f],[17.6,KARM],[-4.4,0xc1272f],[-10.3,KARM]]){b(15.15,r,1.5,.06,1.25,.8,c);b(15.19,r,1.5,.03,1.08,.64,0xd9d0c2);b(15.21,r,1.25,.02,.4,.5,0x7d8b93);b(15.21,r+.1,1.8,.02,.3,.3,0xb98f63)}
  for(const r of [5.1,13.4,-4.4]){cyl(15.45,r,2.35,.2,.12,0x596063);b(15.3,r,2.45,.3,.05,.05,0x596063)}
  // entrén: skärmtak med gavel och "Entré"
  for(const r of [-3.2,1])b(17.4,r,1.3,.14,2.6,.14,VIT);quad([[14.9,-3.6,2.7],[17.9,-3.6,2.7],[17.9,-1.1,3.6],[14.9,-1.1,3.6]],0x4b4f50);quad([[14.9,1.4,2.7],[17.9,1.4,2.7],[17.9,-1.1,3.6],[14.9,-1.1,3.6]],0x4b4f50)
  quad([[17.8,-3.5,2.7],[17.8,1.3,2.7],[17.8,-1.1,3.55],[17.8,-1.1,3.55]],VIT);b(17.85,-1.1,2.62,.1,.42,4.9,ROD);sign('Entré',17.93,-1.1,2.63,1.7,.4,1,RCSS,'#ffffff')
  for(const r of [-3.4,1.2]){cyl(18.3,r,.3,.32,.6,0x4a4d50);s(18.3,r,.95,.75,.9,.75,0x4d7a3c)}
  // baksidans portar
  for(const r of [-6,4]){b(-15.16,r,1.4,.06,2.8,2.8,0xc9c4ab);for(let i=0;i<5;i++)b(-15.2,r,.4+i*.52,.03,.04,2.7,0xa9a48b)}
 })
 // mark, ramp och golv
 pad(0,.3,30,39,0);{const g=max(-.6,ground(18.6,-1.1));pad(16.8,-1.1,3.6,4.4,0,g);const G=[[15,-3.3,.01],[15,1.1,.01],[18.6,1.1,g+.02],[18.6,-3.3,g+.02]];K.zon(x,z,900,()=>quad(G,0x9b978f))}
 room(0,.3,29.6,38.6)
 {const [u,v]=P(15,-1.1);K.SLIDES.push({x:u,z:v,y:y0,a:a+PI/2,w:3,h:2.5,open:0,col:0x2a2522})}
 for(const [f,r] of [[-7,-10],[7,-10],[-7,8],[7,8]])light(f,r,2.9,0xfff0d8,1.1)
 // ---- insidan
 SITE=K.site
 K.zon(x,z,130,()=>{
  b(0,.3,-.03,29.6,.06,38.6,0xb98f66);for(let r=-18.5;r<19.6;r+=1.1)b(0,r,.004,29.6,.006,.03,0xa27a54)
  glow(0,.3,3.2,29.7,.05,38.7,0xe9e4da);for(let f=-12;f<14;f+=6)for(let r=-16;r<19;r+=6){glow(f,r,3.14,1.2,.03,1.2,0xfffaf0)}
  for(const [f,r] of [[-5,-9.5],[5,-9.5],[-5,0],[5,0],[-5,9.5],[5,9.5]]){b(f,r,1.6,.32,3.2,.32,VIT);solid(f,r,.36,.36)}
  const M=(f,r,w,d,c)=>{b(f,r,.012,w,.02,d,c);b(f,r,.016,w-.4,.02,d-.4,ljusa(c))}
  // disken vid entrén
  b(10.4,3.4,.52,.7,1.04,3.6,0x7d2a2c);b(10.4,3.4,1.07,.85,.06,3.8,0x3b2f28);b(10.5,2.6,1.3,.05,.36,.5,SVART);b(10.5,2.6,1.13,.2,.04,.2,SVART);solid(10.4,3.4,.8,3.8);sign('Tumbo Möbler',10.79,3.4,.6,2.6,.6,1,RCSS,'#ffffff')
  b(10.4,4.6,1.2,.3,.2,.22,0xc9a86a)
  // soffgrupper
  const SF=[0x7f8a6a,0x8b8d8f,0xb9a88d,0x4f6476,0x9b5b45,0x5d5f63]
  let n=0;for(const [f,r] of [[-11.5,-15],[-11.5,-9],[-11.5,-3],[0,-15],[0,-9]]){M(f+1.4,r,3.6,3.4,[0xb7a78c,0x8f9a9c,0xa98f78,0xc2b9a7][n%4]);soffa(S,f,r,0,SF[n%6],2.4,D);soffa(S,f+3.1,r,PI,SF[(n+2)%6],1.05,D)
   cyl(f+1.45,r,.38,.55,.05,[0x8a6848,0xc9d6d8,0x2d2f31][n%3]);cyl(f+1.45,r,.18,.06,.36,SVART);cyl(f+1.45,r+.1,.47,.09,.14,VIT)
   cyl(f-.2,r+1.6,.75,.02,1.5,SVART);K.CONE.push([...conPos(P(f-.2,r+1.6),y0+1.6),.5,.35,.5,0xf3e6c6,0]);cyl(f-.2,r+1.6,.02,.16,.03,SVART);n++}
  // matgrupper med taklampor
  for(const [f,r,t,c,L] of [[9.8,-15.5,0x8a6848,0xe9e4da,2.1],[9.8,-10.5,0xf1ede4,0xf1ede4,2.1],[-1,3.4,0x3a2c23,0x6f6a62,2.8],[-10.5,4.2,0xb58a5d,0x4d5a4c,2.1]]){matgrupp(S,f,r,0,t,c,L,D);b(f,r,2.65,.02,1,.02,SVART);K.CONE.push([...conPos(P(f,r),y0+2.05),.6,.35,.6,SVART,0]);glow(f,r,1.87,.2,.04,.2,0xfff1c8)}
  // sängavdelningen
  for(const [i,f] of [-12,-7.6,-3.2].entries()){sang(S,f,15.6,PI/2,[0x64788a,0xa88f7c,0x74856f][i],D);for(const k of [-1.2,1.2]){b(f+k,16.6,.28,.42,.56,.42,0x8a6848);cyl(f+k,16.6,.7,.06,.28,0xd8d2c5);K.CONE.push([...conPos(P(f+k,16.6),y0+.95),.34,.26,.34,0xf6ead0,0])}}
  b(-7.6,19.8,1.8,12,.7,.05,0x6f7f86);sign('Sängar',-7.6,19.74,2.55,2.6,.5,2,RCSS,'#ffffff')
  // hyllor, vitrinskåp och speglar längs väggarna
  for(const r of [-17,-12.6,-6.4,1.8,6.6,11.6])hylla(S,-14.6,r,0,[0xf1ede4,0x7a5a3d,0x3b3431][abs(round(r))%3],D,1.7)
  for(const f of [-9,-4,5])hylla(S,f,-18.9,PI/2,[0x7a5a3d,0xf1ede4][abs(f)%2],D,1.6)
  for(const [r,w] of [[7.2,1.2],[12,1.2]]){b(1.9,r,1.4,.06,1.5,w,0xb08d57);b(1.94,r,1.4,.04,1.34,w-.16,0xc7d6db)}
  // fåtöljer, växter och mattrullar i fönstren mot vägen
  for(const [i,r] of [7.4,11.4,15.4,18].entries())soffa(S,12.6,r,PI,SF[(i*2+1)%6],1,D)
  for(const [f,r] of [[13.8,5.3],[13.8,19],[13.8,-5],[2.8,19],[-13.8,18.6],[5.8,1.2]]){cyl(f,r,.25,.24,.5,0xd8d2c8);for(let i=0;i<5;i++)s(f+cos(i*1.3)*.2,r+sin(i*1.3)*.2,.8+i*.18,.42,.42,.42,0x4f7d3a)}
  for(let i=0;i<7;i++)cyl(13.9,-17.6+i*.34,1,.15,2,[0xa24b3e,0x6f7f86,0xc9b98f,0x3f5048,0x8a6a86,0xb9b2a5,0x4a4d50][i]);solid(13.9,-16.6,.5,2.6)
  b(6.4,15.5,1.1,.12,2.2,6,INNE);solid(6.4,15.5,.2,6);for(const r of [13.4,15.5,17.6]){b(6.48,r,1.5,.04,.8,1.1,0x4a3b30);b(6.51,r,1.5,.03,.66,.96,[0x7fa0ad,0xc7a267,0x8f6f62][round(r)%3])}
 })
 // ---- utanför: planen, parkeringen, flaggor, räcke, buskar
 const plan=[S.P(15,-20),S.P(24,-20),S.P(25,20),S.P(24,31),S.P(-15,31),S.P(-15,28.2),S.P(1,28.2),S.P(1,20),S.P(15,20)]
 K.area(plan,.05,0x7d7b77)
 // den stora parkeringen bakom husen
 const bak=[[1110.5,3213],[1121,3210.5],[1139,3262],[1158,3277],[1163,3288],[1160,3312],[1171,3322],[1176,3357],[1169,3376],[1149,3380],[1144,3352],[1131,3300],[1119,3262]]
 D.parks.push(bak);K.GLANTOR.push(bak,[[1150,3255],[1232,3255],[1236,3440],[1168,3440]]);K.area(bak,.045,0x8b8781)
 K.zon(1150,3300,520,()=>{
  const G=K.site(0,0,0,0,D),Y=(u,v)=>heightAt(D,u,v)
  for(let i=0;i<22;i++){const t=i/22,u=1121+t*24,v=3262+t*92,q=-.24;K.decal?.(u,v,q,4.6,.1,.07,0xe6e4dc)}
  for(const [u,v,q,i] of [[1131.6,3287,-.24,1],[1133.2,3293.2,-.24,3],[1138,3312,2.9,4],[1141,3323,-.24,6],[1171.5,3336,-.2,2],[1172.6,3342,2.94,7]])bil(D,K,u,v,q,i)
  for(let i=0;i<9;i++){const u=1154+i*2.4,v=3379.6-i*.36;G.b(u,v,Y(u,v)+.3,.9,.6,.6,0x8d877c,0,.05*(i%3),i)}
  // flaggorna mot vägen
  for(const [i,r] of [-13,-16.5,-20].entries()){const [u,v]=S.P(22.5,r);flagga(G,D,u,v,a-.1,8.6,i%2?0xb8202c:0xf4f0ea,i%2?'Tumbo Möbler':'Möbler!',i%2?'#ffffff':'#b8202c',i%2?RCSS:'#f4f0ea',i)}
  // grått rörräcke mot trottoaren, buskar och elstolpe
  for(let r=-42;r<-9;r+=2.4){const [u,v]=S.P(24.6+(r+9)*.02,r),y=Y(u,v);G.b(u,v,y+.5,.08,1,.08,STAL);for(const h of [.45,.95])G.b(...S.P(24.6+(r+10.2)*.02,r+1.2),y+h,2.45,.07,.07,STAL,0,0,a+PI/2-.02);if(r>-40)D.fixtures.push([...S.P(24.6,r+1.2),2.4,.12,a+PI/2,1])}
  for(const [f,r,q] of [[21,-9,1.8],[21.6,-6.8,1.5],[21.2,9,1.6],[21.8,12,1.9],[21.2,15,1.5],[21,24,1.7],[21.6,27,1.4],[20.8,30,1.8]]){const [u,v]=S.P(f,r);for(let i=0;i<3;i++)G.s(u+cos(i*2.1)*.6,v+sin(i*2.1)*.6,Y(u,v)+.6,q,q*.8,q,[0x5d7f3b,0x4a6d33,0x6c8a45][i])}
  for(const [f,r,i] of [[19.6,12,2],[20,25.5,6]]){const [u,v]=S.P(f,r);bil(D,K,u,v,a+PI/2,i)}
 })
 K.labels.push(['Tumbo Möbler',x,z])
}

// Möbellagret: gulvitt tvåplanshus med reklambild, svart lada med lastkaj och möbelbilen
function lagret(D,K){
 const x=1192.9,z=3340.7,a=-.2007;for(const h of D.houses)if(hypot(h[0]-x,h[1]-z)<9)h.gone=true
 const [lo,hi]=K.span(D,x,z,a,24,28),y0=hi+.1,S=K.site(x,z,a,y0,D),{b,cyl,solid,roof,sign,quad,ground,pad}=S,djup=hi-lo+.5
 K.zon(x,z,800,()=>{
  b(0,0,-djup/2,23.7,djup,28,0x8f8b84)
  b(5.8,7.6,2.8,12,5.6,12.6,0xe6dcb4);solid(0,0,23.6,27.9);roof(5.8,7.6,5.55,13.3,13,2.5,0,0,0x3f464a,0xe6dcb4,PI/2)
  for(let r=1.5;r<14;r+=.45)b(11.83,r,2.8,.04,5.5,.05,0xd8cd9f)
  for(const r of [5.4,9]){b(9.2,r,7.05,1.6,.08,.9,0xdfe6e8,0,-.36)}
  // reklambilden
  b(11.9,9.6,3.2,.08,3.7,5.2,VIT);b(11.95,9.6,2.7,.03,2.2,5,0xa7aaa8);b(11.97,9.6,2.2,.03,.9,3.8,0x6c706e);for(let i=0;i<5;i++)b(11.99,7.9+i*.85,2.5,.03,.9,.5,0xd2d3d0);b(11.99,8.6,3.4,.03,.7,.7,0x58694f)
  sign('Tumbo Möbler',12.0,8.4,4.62,2.4,.62,1,'#b8202c','#ffffff')
  // den svarta ladan, gula delen bakåt
  b(3,-6.6,2.1,17.6,4.2,14.6,0x2c2c2a);b(-8.8,0,2.1,6,4.2,27.8,0xdcae3c);b(-3,7.6,2.1,6,4.2,12.6,0xdcae3c)
  quad([[12.6,-14.4,4.0],[12.6,.8,4.0],[-12.3,.8,5.2],[-12.3,-14.4,5.2]],0x4d5452);quad([[0,.8,4.75],[0,14.4,4.75],[-12.3,14.4,5.2],[-12.3,.8,5.2]],0x4d5452)
  for(let r=-10;r<13;r+=5){b(-11.84,r,2.6,.06,.8,2,VIT);b(-11.88,r,2.6,.05,.65,1.8,GLAS)}
  // lastkajen
  b(14.2,-6.8,.55,4.7,.18,14.8,0x7c7468);for(let r=-13.6;r<1;r+=2.8){b(16.2,r,.1,.24,1.1,.24,0x6b6358);b(16.3,r,2.6,.18,4,.18,0x4a433b)}
  quad([[11.8,-14.4,4.05],[11.8,.8,4.05],[17,.8,3.7],[17,-14.4,3.7]],0x3e4442)
  for(const h of [1.05,1.5])b(16.45,-8.6,h,.06,.12,11,0x857b6d);for(let r=-14;r<-3;r+=1.8)b(16.45,r,1.1,.1,1.1,.1,0x857b6d)
  for(const r of [-3.6,-1.4]){b(11.86,r,1.75,.06,2.3,1.7,VIT);b(11.9,r,1.75,.03,2.2,.05,0x9a9a96)}
  sign('Kundutlämning',11.95,-1.2,3.2,2.2,.42,1,'#b8202c','#ffffff');for(let i=0;i<4;i++)b(16.7+.28*i,-2,.45-i*.18,.28,.12,1.6,0x857b6d);solid(14.2,-6.8,4.8,14.8)
  for(const r of [-11.5,-8.5]){b(13.4,r,1,1.1,.75,1.2,0xb99a6a);b(13.4,r,1.4,1,.06,1.1,0xd7c398)}
  // möbelbilen
  const [u,v]=S.P(13.3,8.2),T=K.site(u,v,a+PI/2,heightAt(D,u,v),D)
  T.b(-.9,0,1.95,4.3,2.4,2.2,VIT);T.b(2.1,0,1.05,1.7,1.1,1.95,0xb8202c);T.b(1.95,0,1.8,1.1,.7,1.8,GLAS,0,-.2);T.b(1.6,0,2.25,.9,.2,1.8,0xb8202c);T.b(-.2,0,.62,5.6,.16,1.9,SVART)
  for(const f of [2,-2])for(const k of [-1,1])T.cyl(f,k*.9,.38,.38,.26,GUMMI,PI/2)
  for(const [k,r] of [[0,1.13],[2,-1.13]])T.sign('Tumbo Möbler',-.9,r,2.35,3.4,.85,k,'#b8202c','#ffffff');D.fixtures.push([u,v,6,2.2,a+PI/2,3])
 })
}
// Släpcenter: grå korrugerad byggnad med svart plåttak, skylten på två stolpar och släpvagnarna
function slapcenter(D,K){
 const x=1180,z=3288.5,a=-.2583;for(const h of D.houses)if(hypot(h[0]-x,h[1]-z)<14&&h[2]*h[3]>300)h.gone=true
 const [lo,hi]=K.span(D,x,z,a,32,40),y0=hi+.08,S=K.site(x,z,a,y0,D),{b,cyl,solid,roof,sign,ground}=S,GRA=0xa9aeb0,TAK=0x2b2f31,dj=hi-lo+.5
 K.zon(x,z,700,()=>{
  for(const [f,r,w,d] of [[0,-12.5,31,14],[4.5,6,21,23]]){b(f,r,-dj/2,w+.1,dj,d+.1,0x8f8b84);b(f,r,1.75,w,3.5,d,GRA);solid(f,r,w,d)
   for(const k of [-1,1])for(let u=-w/2+.2;u<w/2;u+=.5)b(f+u,r+k*(d/2+.02),1.75,.05,3.4,.04,0x989da0)}
  roof(0,-12.5,3.45,31.8,15,2.3,0,0,TAK,GRA);roof(4.5,6,3.45,24,22.2,3.6,0,0,TAK,GRA,PI/2)
  b(16.4,5,2.95,3,.14,21,TAK);for(let r=-5;r<17;r+=.5)b(15.03,r,1.6,.04,3.1,.05,0x989da0)
  for(const r of [-3,1,10,14]){b(15.06,r,1.75,.06,1.35,1.6,VIT);b(15.1,r,1.75,.05,1.15,1.4,GLAS)}
  b(15.07,5.6,1.15,.08,2.3,1.2,VIT);b(15.12,5.6,1.3,.04,1.2,.9,GLAS);sign('Entré',15.16,5.6,.55,.8,.22,1,'#f4f4f0','#22262a')
  for(let r=-18;r<-7;r+=2.6){b(15.56,r,1.6,.06,2.6,2.3,0x596063);b(15.6,r,1.6,.05,2.4,2.1,GLAS)}
  // skylten vid vägen
  const [u,v]=S.P(18.2,15.5),T=K.site(u,v,a,heightAt(D,u,v),D);for(const f of [-.7,.7])T.cyl(0,f,2.4,.11,4.8,STAL)
  T.b(0,0,3.7,.3,1.7,3.6,VIT);for(const [k,f] of [[1,.16],[3,-.16]]){T.sign('SLÄPCENTER',f,0,3.95,3.3,.8,k,'#f4f4f0','#22262a');T.b(f*1.02,0,3.25,.02,.1,3,0xc1272f)}
  D.fixtures.push([u,v,.4,1.8,a,4])
  // släpvagnar på planen
  const slap=(f,r,q,i)=>{const [p,w]=S.P(f,r),A=K.site(p,w,a+q,heightAt(D,p,w),D),L=2.6+i%3*.5,kapa=i%4===1
   A.b(0,0,.55,L,.1,1.45,0x9aa0a3);for(const k of [-1,1]){A.b(0,k*.72,.75,L,.32,.05,0xb4b9bb);A.b(k*L/2,0,.75,.05,.32,1.45,0xb4b9bb);A.cyl(-.1,k*.86,.3,.3,.18,GUMMI,PI/2)}
   A.b(L/2+.6,0,.45,1.2,.08,.1,0x9aa0a3);if(kapa)A.b(0,0,1.45,L,1.35,1.45,[0x3b4145,0xe9e9e4][i%2]);D.fixtures.push([p,w,L,1.7,a+q,1])}
  for(let i=0;i<7;i++)slap(-9+i*2.6,18.7,PI/2,i);for(let i=0;i<4;i++)slap(-13,-2+i*2.4,0,i+3)
 })
 K.labels.push(['Släpcenter',x,z])
}

// ---------------------------------------------------------------- Tumbo Husvagnar vid Gröndalsrondellen
// Fyra hallar i rad: verkstaden i väster med portarna, lagret, butiken med glasentrén och den stora utställningshallen i öster.
// f längs hallarna (öster +), r mot E20 (söder +). Butiken går att gå in i.
function husvagnar(D,K){
 const x=2760,z=4625,a=.139,IN=[[2758,4565,12]]
 // I verkligheten är planen utfylld och platt. Höjdnätet jämnas ut, men inte nära vägarna.
 const plan=[[2744.7,4562.9],[2719.8,4554.7],[2680.1,4539.3],[2650.3,4523.9],[2609.6,4504.3],[2568.7,4486],[2531.4,4470.1],[2494.9,4460.1],[2457.9,4458.5],[2409,4462],[2374.5,4616.5],[2580.7,4648.4],[2733.1,4672],[2904.4,4697.1],[2901.6,4615.2],[2899.8,4608.3],[2880.8,4589.9],[2843,4588.5],[2819.9,4585.5],[2789.2,4577.6],[2765.3,4570.3],[2755.4,4566.8]]
 const infart=new Set();for(const [i,[p]] of D.roads.entries())if(p.every(([u,v])=>u>2740&&u<2800&&v>4560&&v<4605))infart.add(i)
 const G0=D.grid,ytor=f=>f<-60?26.2+max(-1.9,(f+60)*.022):f>60?26.2+min(.7,(f-60)*.012):26.2
 for(let j=floor((4440-G0.z0)/20);j<=(4710-G0.z0)/20;j++)for(let i=floor((2370-G0.x0)/20);i<=(2920-G0.x0)/20;i++){
  const u=G0.x0+i*20,v=G0.z0+j*20
  if(!K.pip(u,v,plan)||vagAvstand(D,u,v,infart)<27)continue
  const f=(u-x)*cos(a)+(v-z)*sin(a);if(f<-140)continue
  D.elev[j][i]=round(ytor(f)*100)}
 for(const h of D.houses)if(K.pip(h[0],h[1],plan))h.gone=true
 D.parks.push(plan);K.area(plan,.045,ASFALT);K.GLANTOR.push(plan)
 const Hal=(f,r,w,d)=>{const [u,v]=S0.P(f,r),[lo,hi]=K.span(D,u,v,a,w,d);return [lo,hi]}
 const S0=K.site(x,z,a,0,D),yC=Hal(2.4,13.6,92,31)[1]+.06
 const MORK=0x5c6266,MORK2=0x4c5256,LIST=0x6d7478,TAK=0x7b8286,PORT=0x9aa1a5
 const G=K.site(0,0,0,0,D),Y=(u,v)=>heightAt(D,u,v)
 // en hall: väggar med liggande plåt, sadeltak, sockel
 function hall(f0,f1,r0,r1,h,rise,langs,solpanel,krock=true){
  const f=(f0+f1)/2,r=(r0+r1)/2,w=f1-f0,d=r1-r0,[lo,hi]=Hal(f,r,w,d),y=hi+.04,T=K.site(...S0.P(f,r),a,y,D),dj=hi-lo+.6
  T.b(0,0,-dj/2+.1,w+.12,dj,d+.12,0x85847f);if(krock){T.b(0,0,h/2,w,h,d,MORK);T.solid(0,0,w,d)}
  for(let i=1;i<h/.9;i++){for(const k of [-1,1]){T.b(0,k*(d/2+.02),i*.9,w,.05,.04,LIST);T.b(k*(w/2+.02),0,i*.9,.04,.05,d,LIST)}}
  if(langs)T.roof(0,0,h,w+1,d+1,rise,0,0,TAK,MORK);else T.roof(0,0,h,d+1,w+1,rise,0,0,TAK,MORK,PI/2)
  for(const k of [-1,1]){T.b(0,k*(d/2+.5),h+.02,w+1,.24,.12,MORK2);T.b(k*(w/2+.5),0,h+.02,.12,.24,d+1,MORK2)}
  if(solpanel){const L=(langs?w:d)-3,B=(langs?d:w)/2,v=atan2(rise,B+.5),n=floor(L/2.3),m=floor((B-1.5)/2)
   for(const k of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<m;j++){if((i%12)===6)continue;const u=(i-(n-1)/2)*2.3,q=1.3+j*2,hh=h+rise*(1-q/(B+.5))+.12
    langs?T.b(u,k*q,hh,2.2,.05,1.85,0x20304a,k*v):T.b(k*q,u,hh,1.85,.05,2.2,0x20304a,0,-k*v)}}
  return T
 }
 K.zon(x-20,z,1300,()=>{
  // A: verkstaden, sex portar mot gården
  const A=hall(-126.8,-102,-57.7,16.5,6,1.7,false,true)
  for(let i=0;i<7;i++){const r=-31+i*6.6;A.b(12.45,r,2.2,.08,4.4,4.2,PORT);for(let j=1;j<7;j++)A.b(12.5,r,j*.62,.03,.04,4.1,0x7f868a);A.b(12.5,r,2.9,.04,.5,3.2,GLAS);A.sign(String(i+1),12.52,r,5,1.2,.7,1,'#4c5256','#ffffff')}
  for(let r=-32;r<34;r+=5.5)A.b(-12.44,r,4.2,.06,.8,2.2,GLAS)
  // B: lagret
  const B=hall(-102,-43.2,-7.2,16.5,6.6,1.6,true,true)
  for(let f=-26;f<28;f+=4.2){B.b(f,-11.9,4.9,2.2,.8,.06,GLAS);B.b(f,11.9,4.9,2.2,.8,.06,GLAS)}
  for(const f of [-20,-6,8]){B.b(f,-11.92,1.9,4,3.8,.08,PORT);for(let j=1;j<6;j++)B.b(f,-11.97,j*.62,3.9,.04,.03,0x7f868a)}
  // länken mellan butiken och utställningshallen
  hall(48.1,53.2,-1.7,22.4,5,.4,true,false)
  // D: utställningshallen
  const E=hall(53.2,120,-38.4,22.4,7,4.4,false,false)
  for(const k of [-1,1])E.b(k*33.42,0,0,.01,.01,.01,MORK)
  for(let f=-27;f<30;f+=9){E.b(f,-30.45,2.1,6.4,3.4,.08,SVART);E.b(f,-30.5,2.1,6.1,3.1,.06,GLAS);for(const k of [-1.5,1.5])E.b(f+k,-30.54,2.1,.08,3.1,.05,SVART)}
  for(let r=-24;r<28;r+=8){E.b(33.45,r,2.3,.08,3.8,5,r%16?SVART:PORT);E.b(33.5,r,2.3,.05,3.5,4.6,r%16?GLAS:0x8b9296)}
  for(const r of [-20,-11])for(const [q,s2] of [[-33.45,-1]]){E.b(q,r,2.2,.08,4.2,4.2,PORT);for(let j=1;j<6;j++)E.b(q-.05,r,j*.68,.03,.04,4.1,0x7f868a)}
  E.b(8,30.45,2.2,34,3.6,.08,SVART);E.b(8,30.5,2.2,33.6,3.3,.06,GLAS)
  E.sign('TUMBO',0,-30.62,5.5,9,2.1,2,'#5c6266','#f28a2c');E.sign('TUMBO',33.6,4,5.6,9,2.1,1,'#5c6266','#f28a2c');E.sign('HUSVAGNAR & HUSBILAR',8,30.62,5.4,15,1.5,0,'#5c6266','#ffffff')
  // C: butiken. Skalet är egna väggar så att man kan gå in.
  const C=hall(-43.2,48.1,-1.6,28.8,7.2,2.3,true,false,false),W=K.site(...S0.P(0,0),a,yC,D),{b,quad,glass,sign,cyl,s}=W
  const vagg=(f0,r0,f1,r1,hal,side)=>W.wall(f0,r0,f1,r1,7.2,MORK,hal,VIT,side,.24,SVART)
  vagg(-43.2,-1.6,48.1,-1.6,[[-4,10,0,3.6,'open'],[13,19,.4,3],[21,27,.4,3],[29,35,.4,3],[37,43,.4,3]],-1)
  vagg(-43.2,28.8,48.1,28.8,[[-12,-6,.4,3.2],[-4,2,.4,3.2],[4,10,.4,3.2],[12,18,.4,3.2],[20,26,.4,3.2],[28,34,.4,3.2],[36,42,.4,3.2]],1)
  vagg(-43.2,-1.6,-43.2,28.8,[],-1);vagg(48.1,-1.6,48.1,28.8,[],1)
  // kontoren på övervåningen: fönsterrad och balkong mot gården
  for(let f=-41;f<-6;f+=3.1){b(f,-1.78,5.2,2.2,1.3,.06,SVART);b(f,-1.82,5.2,2,1.1,.05,GLAS)}
  b(-24,-2.9,3.75,34,.16,2.4,0x8c9296);for(let f=-40.8;f<-7;f+=1.4)b(f,-4,4.3,.05,1.05,.05,STAL);b(-24,-4,4.85,34,.06,.07,STAL);for(let f=-40;f<-7;f+=6.6)b(f,-3.9,1.85,.16,3.7,.16,MORK2)
  for(let f=-39;f<-8;f+=6.2){b(f,-1.78,1.5,3.6,2.4,.06,SVART);b(f,-1.82,1.5,3.4,2.2,.05,GLAS)}
  // glasentrén: utbyggnad i två plan med svarta profiler
  for(const [f0,r0,f1,r1] of [[-7.5,-1.7,-3.5,-7.6],[9.5,-7.6,13.5,-1.7]]){const L=hypot(f1-f0,r1-r0),q=atan2(r1-r0,f1-f0),m=[(f0+f1)/2,(r0+r1)/2];b(...m,3.5,L,7,.06,0x55707e,0,0,q);for(let i=0;i<=3;i++)b(f0+(f1-f0)*i/3,r0+(r1-r0)*i/3,3.5,.12,7,.12,SVART);for(const h of [1.2,2.5,3.7,5,6.9])b(...m,h,L,.1,.12,SVART,0,0,q);W.solid(...m,L,.2,q)}
  for(const [f0,f1] of [[-3.5,1.2],[4.8,9.5]]){const m=(f0+f1)/2,L=f1-f0;W.glass(m,-7.6,1.75,L,3.5,.05);W.solid(m,-7.6,L,.2);for(let f=f0;f<=f1+.01;f+=L/3)b(f,-7.6,1.75,.1,3.5,.12,SVART);b(m,-7.6,.15,L,.3,.12,SVART)}
  b(3,-7.6,5.3,13,3.4,.06,0x55707e);for(let f=-3.5;f<9.6;f+=1.625)b(f,-7.62,5.3,.1,3.4,.12,SVART);for(const h of [3.62,5.2,6.95])b(3,-7.62,h,13.1,.12,.14,SVART)
  quad([[-7.7,-1.6,7.05],[13.7,-1.6,7.05],[9.7,-7.9,7.05],[-3.7,-7.9,7.05]],TAK);b(3,-8.6,3.45,5,.14,2.2,SVART)
  sign('TUMBO',3,-7.72,6.1,6,1.4,2,'#3c5561','#f28a2c');sign('Välkommen in',3,-7.75,4.35,4.4,.7,2,'#22262a','#ffffff')
  sign('BUTIK · VERKSTAD · RESERVDELAR',-24,-1.86,6.65,15,.8,2,'#5c6266','#ffffff');sign('TUMBO',30,28.98,5.6,9,2,0,'#5c6266','#f28a2c');sign('HUSVAGNAR OCH HUSBILAR',2,28.98,5.6,17,1.7,0,'#5c6266','#ffffff')
  W.solid(-32,13.6,.2,30)
 })
 // golvet, rummen och skjutdörren
 const W=K.site(...S0.P(0,0),a,yC,D),{b,s,cyl,glow,sign,solid}=W
 W.pad(13.5,13.6,69,30.2,0);W.pad(3,-4.7,13.4,6,0);{const g=W.ground(3,-10.6);W.pad(3,-9.1,3,4.4,g,0,PI/2);K.zon(x,z,900,()=>W.quad([[.8,-7.6,.01],[5.2,-7.6,.01],[5.2,-10.6,g+.03],[.8,-10.6,g+.03]],0x77797a))}
 W.room(13.5,13.6,68.6,30);W.room(3,-4.6,13,6)
 {const [u,v]=W.P(3,-7.6);K.SLIDES.push({x:u,z:v,y:yC,a,w:3.6,h:3.4,open:0,col:0x22262a})}
 for(const [f,r] of [[-12,8],[4,3],[4,18],[20,8],[20,22],[36,8],[36,22]])W.light(f,r,3.9,0xf6f8ff,1.2)
 K.zon(x,z,150,()=>{
  // ljust klinkergolv, vitt undertak med lysplattor, vita pelare
  b(13.5,13.6,-.03,68.8,.06,30,0xcfc8bc);b(3,-4.6,-.03,13,.06,6,0x55585a);for(let f=-20;f<48;f+=2)b(f,13.6,.003,.03,.004,30,0xb9b2a5);for(let r=0;r<28;r+=2)b(13.5,r,.003,68.6,.004,.03,0xb9b2a5)
  glow(13.5,13.6,4.4,68.8,.06,30,0xdfe0de);glow(3,-4.6,4.4,13,.06,6,0xdfe0de);for(let f=-18;f<47;f+=5)for(let r=2;r<28;r+=5)glow(f,r,4.35,1.2,.03,1.2,0xffffff)
  b(-20.9,13.6,2.2,.2,4.4,30,VIT);solid(-20.9,13.6,.3,30)
  for(const f of [-12,-2,10,22,34])for(const r of [6.5,20])if(!(f===-2&&r===6.5)){cyl(f,r,2.2,.2,4.4,VIT);solid(f,r,.45,.45)}
  // den svängda disken med två svarta lampor
  for(let i=0;i<11;i++){const t=.2+i*.24,f=-6.5+cos(t)*3.4,r=2.6+sin(t)*3.4;b(f,r,.52,.36,1.04,.95,0x48494b,0,0,t);b(f,r,1.07,.62,.06,.98,0xe9e7e2,0,0,t);b(f+cos(t)*.19,r+sin(t)*.19,.12,.02,.2,.95,0xb9bcbd,0,0,t);solid(f,r,.6,.95,t)}
  for(const [f,r] of [[-3.8,4.4],[-5.8,5.8]]){b(f,r,3.5,.03,1.8,.03,SVART);cyl(f,r,2.45,.32,.55,SVART);glow(f,r,2.16,.4,.02,.4,0xfff0cc)}
  for(const t of [.7,1.7]){const f=-6.5+cos(t)*3.4,r=2.6+sin(t)*3.4;b(f,r,1.32,.05,.36,.52,SVART,0,0,t);b(f,r,1.12,.2,.06,.24,SVART,0,0,t)}
  sign('Kassa & information',-6.5,1.2,3.5,4,.6,0,'#22262a','#f28a2c')
  // hyllgångar med campingtillbehör
  const PR=[0xd8432f,0x2b6da8,0xe8b93b,0x3f8a4e,0xf0efe9,0x3a3d40,0x7fb3c8,0xb06a3a]
  const gondol=(f,r,L,i)=>{b(f,r,.08,L,.16,1,SVART);b(f,r,1.05,L,2,.05,0xbfc3c5);for(let k=0;k<4;k++)for(const q of [-1,1]){b(f,r+q*.26,.28+k*.5,L,.03,.46,0x8f9598);for(let u=-L/2+.22;u<L/2-.1;u+=.42){const m=round(u*7+k*3+i*5+q+99);b(f+u,r+q*.28,.46+k*.5,.3,.2+m%3*.07,.26,PR[m%8])}}solid(f,r,L,1.05)}
  for(const [i,r] of [10.5,13.6,16.7,22.6,25.6].entries())gondol(-14.2,r,9.5,i)
  for(const [i,r] of [11.5,15,23.5].entries())gondol(1.5,r,7.5,i+6)
  for(const [f,t] of [[-14.2,'Husgeråd'],[1.5,'Förtält & gasol']])sign(t,f,9.7,3.3,3.6,.6,2,'#22262a','#ffffff')
  for(let f=-19;f<9;f+=3.1){b(f,28.45,1.4,2.8,2.6,.05,0x8a5a3c);for(let k=0;k<4;k++){b(f,28.25,.5+k*.62,2.7,.04,.4,0x6d4a33);for(let u=-1.1;u<1.3;u+=.55)b(f+u,28.25,.68+k*.62,.38,.3,.3,PR[abs(round(f+u*9+k*2))%8])}}solid(-5,28.3,28,.6)
  // dukat campingbord, grillar och stolar
  for(const [f,r] of [[4.4,3.2],[5.4,7]]){b(f,r,.72,1.7,.05,.95,0x4d5052);for(const u of [-.75,.75])for(const k of [-.4,.4])b(f+u,r+k,.35,.05,.7,.05,SVART);for(const u of [-.45,.45])for(const k of [-.24,.24]){cyl(f+u,r+k,.76,.2,.01,0xd9d0c0);cyl(f+u,r+k,.78,.13,.03,VIT);cyl(f+u,r+k,.82,.09,.05,VIT)}cyl(f,r,.88,.07,.2,0xb4cdd2);s(f,r,1.08,.26,.26,.26,0xe0b9c4);solid(f,r,1.8,1);for(const k of [-.95,.95]){b(f,r+k,.45,.5,.05,.5,0x50616b);b(f,r+k*1.25,.8,.5,.65,.05,0x50616b)}}
  for(const f of [7.6,8.9]){cyl(f,19.4,.8,.3,.22,SVART);for(const t of [0,2.1,4.2])b(f+cos(t)*.22,19.4+sin(t)*.22,.36,.04,.72,.04,STAL);s(f,19.4,.95,.6,.36,.6,[0xb3262a,0x30363a][f>8?1:0]);solid(f,19.4,.7,.7)}
  // utställningen: husbilar och husvagnar på ljust golv, med skyltar och beachflaggor
  b(29.5,13.6,.006,35,.01,28.6,0xe3dfd7)
  let n=0;for(const f of [16.5,22.6,28.7,34.8,41])for(const r of [6.4,20.8]){const [u,v]=W.P(f,r),q=a+(r<10?PI/2:-PI/2)+.12;(n%3===1?husvagn:husbil)(D,K,u,v,q,n*3+1,yC);const p=W.P(f+2.1,r<10?10.7:16.5);G.b(p[0],p[1],yC+.6,.05,1.2,.05,SVART);G.b(p[0],p[1],yC+1.25,.5,.36,.04,0xf28a2c,-.5,0,a);n++}
  for(const [f,r,c] of [[13.4,10.5,0x34415f],[13.4,17,0xd8432f],[45.6,13.6,0x34415f]]){cyl(f,r,1.5,.03,3,STAL);b(f+.35,r,1.9,.66,2,.03,c);cyl(f,r,.04,.3,.05,SVART)}
  // soffhörna och växter
  for(const [f,r] of [[-19.8,2],[12.2,1],[46.4,1.2],[46.4,26.6],[-3,.4]]){cyl(f,r,.3,.3,.6,0x3b3f42);for(let i=0;i<6;i++)s(f+cos(i)*.25,r+sin(i)*.25,.9+i*.17,.5,.5,.5,0x4b7a38)}
  b(-17.8,3.6,.42,.9,.3,2.6,0x50565b);b(-18.2,3.6,.75,.2,.6,2.6,0x50565b);solid(-17.9,3.6,1,2.6);cyl(-16.3,3.6,.4,.45,.04,0x8a6848)
 })
 // ---- gården: stängsel, grind, mast, flaggor, uppställda vagnar
 K.zon(x-60,z,1000,()=>{
  stangsel(D,K,G,[...plan,plan[0]],2.1,STAL,IN,4,4)
  const gy=Y(2768,4571);for(const [u,v] of [[2747.4,4563.8],[2768.4,4571.2]]){G.b(u,v,Y(u,v)+1.2,.3,2.4,.3,0x596063);D.fixtures.push([u,v,.35,.35,0,2.4])}
  for(let i=0;i<9;i++)G.b(2769.5+i*1.0,4573.6+i*.27,gy+1.05,.07,1.9,.07,STAL);for(const h of [.2,1.05,1.95])G.b(2773.6,4574.7,gy+h,8.6,.09,.09,STAL,0,0,.26)
  // skylt vid infarten
  {let u=2741.5,v=4558.2;while(vagAvstand(D,u,v)<2.6&&v<4570)v+=.5;const y=Y(u,v),T=K.site(u,v,a+.3,y,D);for(const f of [-1.6,1.6])T.b(f,0,1.6,.14,3.2,.14,STAL);T.b(0,0,2.5,3.8,1.5,.16,0x3a3f43);for(const [k,r] of [[0,.1],[2,-.1]]){T.sign('TUMBO',0,r,2.75,3.4,.8,k,'#3a3f43','#f28a2c');T.sign('Husvagnar & husbilar',0,r,2.12,3.4,.42,k,'#3a3f43','#ffffff')}D.fixtures.push([u,v,3.8,.3,a+.3,3])}
  // ljusmasten (fackverk)
  {const u=2737,v=4569,y=Y(u,v),M=23;for(const p of [-.4,.4])for(const q of [-.4,.4])G.b(u+p,v+q,y+M/2,.08,M,.08,STAL);for(let h=.6;h<M;h+=1.2)for(const k of [-1,1]){G.b(u,v+k*.4,y+h,1.35,.05,.05,STAL,0,k*(floor(h)%2?.8:-.8));G.b(u+k*.4,v,y+h,1.35,.05,.05,STAL,0,floor(h)%2?.8:-.8,PI/2)}
   for(let i=0;i<4;i++){const t=i*PI/2+.4;G.b(u+cos(t)*.9,v+sin(t)*.9,y+M+.1,.5,.5,.9,0x3b4043,0,-.5,t)}D.fixtures.push([u,v,1,1,0,20])}
  for(const [f,r] of [[-70,-30],[-20,-26],[36,-24],[-70,40],[10,44],[70,44]]){const [u,v]=S0.P(f,r),y=Y(u,v);G.cyl(u,v,y+4.5,.09,9,STAL);G.b(u,v,y+9,1.6,.14,.4,0x3b4043,0,0,a+PI/2);D.fixtures.push([u,v,.3,.3,0,9])}
  // flaggstänger mot E20, tre och tre
  const FT=[['TUMBO','#f28a2c','#39424c',0x39424c],['HUSBIL','#ffffff','#39424c',0x39424c],['HUSVAGN','#b8202c','#f4f4f0',0xf4f4f0],['CAMPING','#1f5fa8','#f4f4f0',0xf4f4f0]]
  for(const [i,f] of [-120,-84,-48,-12,24,60,96].entries())for(let k=0;k<3;k++){const [u,v]=S0.P(f+k*2.6,50+(f+120)*-.018),t=FT[(i+(k===1?1:0))%4];flagga(G,D,u,v,a,9.5,t[3],t[0],t[1],t[2],k)}
  // betongkrukor och välkomstflaggor vid entrén
  for(const [f,i] of [[-1.5,0],[7.5,1],[-9,2],[15,3]]){const [u,v]=S0.P(f,-13.5),y=Y(u,v);G.b(u,v,y+.42,1.3,.7,1.3,0x8a7f76,0,0,a);K.CONE.push([u,y+1.7,v,.7,2,.7,0x3f6b38,0]);D.fixtures.push([u,v,1.3,1.3,a,1.2])
   if(i<2){const [p,q]=S0.P(f,-15.2);G.cyl(p,q,y+1.7,.04,3.4,STAL);G.b(p+.38*cos(a),q+.38*sin(a),y+2,.74,2.7,.03,0x34415f,0,0,a);G.sign('TUMBO',p+.38*cos(a)+.05*sin(a),q+.38*sin(a)-.05*cos(a),y+2.9,.7,.24,2,'#34415f','#f28a2c')}}
 })
 // raderna med husvagnar och husbilar: [f0,r0,f1,r1,antal,vinkel,andel husbilar (av 10)]
 const inneiHus=(f,r)=>[[-128.5,-100,-60,18.5],[-103,-42,-9.5,18.5],[-45,50,-10,31.5],[47,122,-41,25]].some(([p,q,u,v])=>f>p&&f<q&&r>u&&r<v)
 let nr=0;const rad=(f0,r0,f1,r1,n,q,hb)=>{for(let i=0;i<n;i++){const t=n>1?i/(n-1):0,f=f0+(f1-f0)*t,r=r0+(r1-r0)*t,[u,v]=S0.P(f,r);nr++
  if(inneiHus(f,r)||(nr*7)%13===0||!K.pip(u,v,plan)||vagAvstand(D,u,v)<4||hypot(u-2758,v-4567)<13)continue
  ;(nr*3%10<hb?husbil:husvagn)(D,K,u,v,a+q,nr)}}
 K.zon(2560,4570,620,()=>{for(const [i,f] of [-150,-158.5,-178,-186.5,-206,-214.5].entries())rad(f,-62-i*4,f-6,22,24,i%2?-.3:PI-.3,[1,2,0,3,1,0][i])
  rad(-262,-70,-262,4,20,-.2,1);rad(-240,-74,-240,8,21,PI-.2,0)})
 K.zon(2800,4640,720,()=>{rad(-94,-84,-30,-62,18,PI/2+.25,4)
  rad(-128,38,126,36,72,-PI/2,5)
  rad(-88,22.5,-46,22.5,12,PI/2+.5,8);rad(52,29,118,29,20,PI/2+.45,2)
  rad(20,-36,48,-36,9,PI/2,7);rad(20,-21,46,-21,8,-PI/2+.3,8);rad(60,-46,118,-46,17,-PI/2,1);rad(126,-32,126,18,14,PI,2)
  for(const [f,r,i] of [[-22,-30,0],[-19,-30,1],[-16,-30,2],[-10,-30,3],[-36,-24,4],[-33,-24,5],[-22,-20,6],[-58,-30,7],[-55,-30,9],[-61,-30,8],[-94,-20,2],[-91,-20,5]]){const [u,v]=S0.P(f,r);bil(D,K,u,v,a+PI/2,i)}
  for(let f=-24;f<-6;f+=3)for(const r of [-32.6,-20])K.decal(...S0.P(f+1.5,r+2.4),a+PI/2,5,.12,.075,0xe9e7df)})
 K.labels.push(['Tumbo Husvagnar',x,z])
}

// ---------------------------------------------------------------- Anstalten Hällby
// Bara husens form, muren och stängslen kommer från kartan. Resten är påhittat (se överst i filen).
const ANSTALT=[
 [[1792,3855.3],[1790.3,3845.1],[1799.1,3843.7],[1796.5,3827.6],[1799.1,3827.2],[1797,3813.7],[1807.6,3812],[1809.7,3825.6],[1807.2,3826],[1809.8,3842.7],[1813.3,3842.2],[1818.9,3844.1],[1819.5,3847.7],[1816.3,3851.5]],
 [[1838.7,4048.1],[1856,4046.3],[1849,4002.8],[1795.7,4012.8],[1805.6,4065.5],[1824.5,4062.9],[1829.2,4061.9],[1830,4066.7],[1841.7,4064.4]],
 [[1892.5,4039.4],[1898.9,4036.8],[1896.7,4023.5],[1905,4022.1],[1908.6,4044.1],[1911.2,4043.6],[1911.9,4048.4],[1905.3,4049.5],[1907.1,4060.5],[1906.1,4064.6],[1900.8,4065.4],[1897.4,4062.1]],
 [[1894,3975.5],[1899.6,3974.6],[1897.4,3961.3],[1905.7,3959.9],[1909.3,3981.8],[1911.8,3981.4],[1912.6,3986.2],[1906,3987.3],[1907.8,3998.3],[1906.7,4002.3],[1901.4,4003.2],[1898.1,3999.9]],
 [[1903.6,3904.6],[1909.2,3903.7],[1907,3890.4],[1915.3,3889],[1918.9,3911],[1921.4,3910.6],[1922.2,3915.3],[1915.6,3916.4],[1917.4,3927.4],[1916.3,3931.5],[1911,3932.4],[1907.6,3929]],
 [[1920.4,3859.7],[1929.5,3861.1],[1928.8,3847.1],[1948.5,3844.1],[1949.7,3836.3],[1947.3,3833.4],[1932.4,3835.7],[1930.2,3821.1],[1919.9,3822.6],[1921.5,3832.9],[1916.5,3833.6]],
 [[1826.7,3825],[1861.1,3820.3],[1858.5,3801.2],[1871.9,3799.4],[1874.6,3818.9],[1909.4,3814.2],[1911,3826.2],[1828.4,3837.5]],
 [[1787.7,3999.6],[1813.3,3995],[1809.9,3975.4],[1784.3,3979.9]],[[1796.6,3963.5],[1807,3961.6],[1802.7,3937.8],[1792.3,3939.7]],
 [[1895.6,3938.1],[1894.5,3947.2],[1900.5,3947.9],[1901.6,3938.8]],[[1826.9,3956.9],[1831,3979.8],[1837.1,3978.7],[1839,3989.3],[1846.1,3988],[1840.2,3954.6]]]
const ANMUR=[[1757.2,4077.6],[1947.9,4103.1],[1967.6,3782.2],[1792,3788.9],[1783.4,3860.7],[1757.2,4077.6]]
const ANSTANG=[[1766.7,3733.3],[1754.9,3838.8],[1752.6,3858.6],[1728.4,4068.7],[1764.8,4124.2],[1804.5,4184.8],[1923.6,4196.3],[2026.7,4104.6],[2038.4,3744.2],[1863.4,3737.2],[1766.7,3733.3]]
function anstalten(D,K){
 const G=K.site(0,0,0,0,D),Y=(u,v)=>heightAt(D,u,v)
 for(const h of D.houses)if(K.pip(h[0],h[1],ANSTANG))h.gone=true
 K.GLANTOR.push(ANSTANG)
 const BET=0xb9b7b0,BET2=0xa6a49d
 K.zon(1880,3950,1300,()=>{
  // muren: betongelement med stolpar och rundat krön. Öppning vid porten i väster.
  for(let i=1;i<ANMUR.length;i++){const [x,z]=ANMUR[i-1],[X,Z]=ANMUR[i],l=hypot(X-x,Z-z),n=round(l/6),q=atan2(Z-z,X-x)
   for(let j=0;j<n;j++){const u=x+(X-x)*(j+.5)/n,v=z+(Z-z)*(j+.5)/n;if(hypot(u-1783,v-3857)<5)continue
    const y=min(Y(x+(X-x)*j/n,z+(Z-z)*j/n),Y(x+(X-x)*(j+1)/n,z+(Z-z)*(j+1)/n))
    G.b(u,v,y+3,l/n-.04,7,.3,j%2?BET:0xb3b1aa,0,0,q);G.b(x+(X-x)*j/n,z+(Z-z)*j/n,y+3,.45,7.1,.5,BET2,0,0,q);K.site(u,v,q,y,D).cyl(0,0,6.6,.42,l/n,0x8f979b,0,PI/2)
    D.fixtures.push([u,v,l/n+.1,.6,q,7])}}
  // yttre stängslet med taggtråd, servicevägen innanför och strålkastarna
  stangsel(D,K,G,ANSTANG,3.6,STAL,[[1753.6,3856,6]],5,6)
  for(let i=1;i<ANSTANG.length;i++){const [x,z]=ANSTANG[i-1],[X,Z]=ANSTANG[i],l=hypot(X-x,Z-z),n=round(l/42)
   for(let j=0;j<n;j++){const t=(j+.5)/n,cx=1885,cz=3950;let u=x+(X-x)*t,v=z+(Z-z)*t;const d=hypot(cx-u,cz-v);u+=(cx-u)/d*4;v+=(cz-v)/d*4;if(hypot(u-1758,v-3857)<9)continue;const y=Y(u,v),q=atan2(cz-v,cx-u);G.cyl(u,v,y+5.5,.1,11,0x7f878c);G.b(u,v,y+11,.35,.3,1.6,0x3b4043,0,0,q);G.b(u+cos(q)*.2,v+sin(q)*.2,y+10.9,.1,.22,1.4,0xf4efd6,0,0,q);D.fixtures.push([u,v,.3,.3,0,10])}}
  // husen: tegel och ljus puts, platta tak med krön, fönsterrader
  for(const [k,p] of ANSTALT.entries()){
   let bl=0,q=0;for(let i=0;i<p.length;i++){const [u,v]=p[i],[U,V]=p[(i+1)%p.length],l=hypot(U-u,V-v);if(l>bl){bl=l;q=atan2(V-v,U-u)}}
   const tegel=k%3!==1,c=tegel?[0xa8674c,0x9f6249,0xb07355][k%3]:0xd8cfba,h=k===1||k===6?7:k===9?3:k>1&&k<6?6.4:5.2,TK=0x4b5053
   for(const [x,z,w,d,A] of delar(p,q)){const [lo,hi]=K.span(D,x,z,A,w,d),T=K.site(x,z,A,hi+.1,D),dj=hi-lo+.6
    T.b(0,0,-dj/2+.1,w+.1,dj,d+.1,0x85827b);T.b(0,0,h/2,w,h,d,c);T.b(0,0,h+.1,w+.5,.34,d+.5,TK);T.solid(0,0,w,d)
    const van=h>5.5?2:1
    for(let e=0;e<van;e++)for(const s of [-1,1]){for(let f=-w/2+1.6;f<w/2-1;f+=2.7){T.b(f,s*(d/2+.02),1.8+e*2.9,1.15,1.05,.06,VIT);T.b(f,s*(d/2+.05),1.8+e*2.9,.98,.88,.05,GLAS);for(const g of [-.3,0,.3])T.b(f+g,s*(d/2+.09),1.8+e*2.9,.035,.9,.03,0xd9dcdc)}
     for(let r=-d/2+1.6;r<d/2-1;r+=2.7){T.b(s*(w/2+.02),r,1.8+e*2.9,.06,1.05,1.15,VIT);T.b(s*(w/2+.05),r,1.8+e*2.9,.05,.88,.98,GLAS)}}
    if(w*d>120)for(const [f,r] of [[-w*.25,0],[w*.2,d*.15]]){T.b(f,r,h+.75,1.6,1,1.4,0x9aa1a5);T.cyl(f+1.6,r,h+.8,.18,1,STAL)}}}
  // porten: port för fordon, dörr och vakt i ljus betong, skylt
  {const [u,v]=[1783.2,3857],T=K.site(u,v,-1.45+PI/2,Y(u,v),D);T.b(0,0,2.6,1.1,5.2,8.6,0x5d6a72);for(let i=0;i<8;i++)T.b(-.58,0,.5+i*.6,.05,.05,8.2,0x4c575e);T.b(0,0,5.6,1.8,.8,10,BET2);T.solid(0,0,1.2,9);T.b(-2.4,7.6,1.7,4.4,3.4,5,0xc9c4b8);T.b(-2.4,7.6,3.55,5,.3,5.6,0x4b5053);T.b(-4.63,7.6,1.9,.06,1.3,3.6,GLAS);T.solid(-2.4,7.6,4.4,5);T.sign('Anstalten Hällby',-4.7,7.6,3.02,3.6,.6,3,'#1d3f6e','#ffffff')}
  // yttre grinden (öppen) och bom
  for(const v of [3851.4,3861.4]){const y=Y(1753.6,v);G.b(1753.8,v,y+1.9,.3,3.9,.3,0x596063);D.fixtures.push([1753.8,v,.4,.4,0,3.9])}
  {const y=Y(1750.6,3851);G.b(1750.6,3851,y+.5,.35,1,.35,0xd8b32d);for(let i=0;i<8;i++)G.b(1750.4,3851.6+i*.9,y+1+i*.42,.09,.12,1,i%2?0xc1272f:VIT,-.44)}
  // idrottsplan, gångar och bänkar på gården
  K.area([[1831,3862],[1880,3862],[1880,3905],[1831,3905]],.05,0x6f9b4a)
  for(const [u,v,w,d] of [[1855.5,3862.3,49,.14],[1855.5,3904.7,49,.14],[1831.2,3883.5,.14,42.4],[1879.8,3883.5,.14,42.4],[1855.5,3883.5,.14,42.4]])K.decal(u,v,0,w,d,.07,0xeeeee6)
  for(const [u,k] of [[1832,1],[1879,-1]]){const y=Y(u,3883);for(const v of [3881,3886])G.b(u,v,y+1,.1,2,.1,VIT);G.b(u,3883.5,y+2,.1,.1,5.1,VIT)}
  for(const [u,v] of [[1868,3925],[1862,3942],[1876,3990]]){const y=Y(u,v);G.b(u,v,y+.45,1.8,.08,.5,0x7a5a3d);for(const t of [-.7,.7])G.b(u+t,v,y+.2,.1,.4,.45,SVART)}
  // skyltarna vid vägen
  {const u=1719.4,v=4102,y=Y(u,v),T=K.site(u,v,-1.35,y,D);for(const f of [-1.2,1.2])T.b(f,0,1,.1,2,.1,STAL);T.b(0,0,1.75,2.9,1.1,.1,0x1d3f6e);for(const [k,r] of [[0,.07],[2,-.07]]){T.sign('Anstalten Hällby',0,r,1.95,2.7,.55,k,'#1d3f6e','#ffffff');T.sign('Fotografering förbjuden',0,r,1.45,2.6,.3,k,'#1d3f6e','#f5d33b')}D.fixtures.push([u,v,3,.3,-1.35,2])}
 })
 // personalparkeringarna väster om vägen
 for(const p of [[[1682.4,3948.9],[1675.3,3998.1],[1710.2,4004.1],[1712.4,3978.2],[1715.7,3953.8]],[[1686.9,3922.1],[1683.2,3946.2],[1714.4,3950.7],[1717,3939.7],[1719,3926.6]]]){D.parks.push(p);K.area(p,.05,0x8a8580)}
 K.zon(1700,3965,480,()=>{for(let i=0;i<13;i++){if(i%6!==4)bil(D,K,1684.2-i*.48,3954.6+i*3.1,.14,i);if(i%5!==2&&i<12)bil(D,K,1697-i*.45,3957+i*3.1,.14+PI,i*3+1)}for(let i=0;i<8;i++)if(i%4!==1)bil(D,K,1689.6+i*3,3927.4+i*.42,.14+PI/2,i+4)})
 for(const [u,v,h,k] of [[1705,3890,15,1],[1698,3880,17,0],[1724,4035,14,3],[1722,4052,12,2],[1699,4025,16,1],[1690,4042,17,0]])K.TREES.push([u,v,h,k])
 K.labels.push(['Anstalten Hällby',1870,3950])
}

// ---------------------------------------------------------------- Längs vägen mellan Kvicksund och Gröndal
function langsVagen(D,K){
 const G=K.site(0,0,0,0,D),Y=(u,v)=>heightAt(D,u,v)
 // genomfarten som en enda linje av punkter var femte meter: [x,z,vinkel,vägens bredd,id]
 const spar=[]
 for(const [id,[p,w,namn,main,,bro]] of D.roads.entries()){
  if(!main||bro||!(namn==='Väg 939'||[4,7,404,410,486].includes(id)))continue
  for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[X,Z]=p[i],l=hypot(X-x,Z-z),q=atan2(Z-z,X-x);for(let t=0;t<l;t+=5){const u=x+(X-x)*t/l,v=z+(Z-z)*t/l;if(v>980&&v<4560&&u>850&&u<2780)spar.push([u,v,q,w,id])}}
 }
 spar.sort((p,q)=>p[1]+p[0]*.35-q[1]-q[0]*.35)
 const hus=[];for(const [i,h] of D.houses.entries())if(!h.gone&&h[1]>900&&h[1]<4800&&h[0]>600&&h[0]<3000)hus.push([h[0],h[1],hypot(h[2],h[3])/2])
 const fritt=(u,v,m,vag=1.2)=>vagAvstand(D,u,v)>vag&&!hus.some(([x,z,r])=>hypot(x-u,z-v)<r+m)&&!D.fixtures.some(f=>abs(f[0]-u)<20&&abs(f[1]-v)<20&&hypot(f[0]-u,f[1]-v)<hypot(f[2],f[3])/2+m)
 const sida=([u,v,q,w],s,ut)=>{const oster=-sin(q)>0?1:-1,k=s*oster;return [u-sin(q)*k*(w/2+ut),v+cos(q)*k*(w/2+ut),k]}   // s=1 öster om vägen, -1 väster
 // gatlyktor genom byn och förbi möbelaffären (östra sidan), som i Street View
 let last=[0,0];D.lamps=D.lamps||[]
 for(const p of spar){const v=p[1];if(!(v>1500&&v<2840||v>3020&&v<3520||v>4080&&v<4260)||hypot(p[0]-last[0],p[1]-last[1])<44)continue
  const [u,z,k]=sida(p,1,1.7);if(!fritt(u,z,1,.9))continue;D.lamps.push([u,z,p[2],k]);D.fixtures.push([u,z,.3,.3,0,7]);last=p}
 // elledningen på trästolpar på andra sidan
 const stolpar=[];last=[0,0]
 for(const p of spar){const v=p[1];if(!(v>2790&&v<4420)||hypot(p[0]-last[0],p[1]-last[1])<52)continue;const [u,z]=sida(p,v>3180&&v<3480?1:-1,v>3180&&v<3480?5.5:7.5);if(!fritt(u,z,1.2,1.5)){continue}stolpar.push([u,z,p[2]]);last=p}
 const bitar=new Map(),lagg=(u,v,fn)=>{const k=floor(v/300);if(!bitar.has(k))bitar.set(k,[]);bitar.get(k).push([u,v,fn])}
 for(const [i,[u,v,q]] of stolpar.entries())lagg(u,v,()=>{
  const y=Y(u,v),H=9;G.cyl(u,v,y+H/2,.14,H,0x6d5a47);G.b(u,v,y+H-.5,.12,.12,1.7,0x6d5a47,0,0,q);for(const s of [-.75,0,.75])G.b(u-sin(q)*s,v+cos(q)*s,y+H-.32,.08,.24,.08,0xb8c3c4);D.fixtures.push([u,v,.3,.3,0,8])
  const n=stolpar[i+1];if(!n||hypot(n[0]-u,n[1]-v)>90)return
  const y2=Y(n[0],n[1]),l=hypot(n[0]-u,n[1]-v),r=atan2(n[1]-v,n[0]-u)
  for(const s of [-.75,0,.75]){let fr=[u-sin(q)*s,y+H-.2,v+cos(q)*s];const ti=[n[0]-sin(n[2])*s,y2+H-.2,n[1]+cos(n[2])*s];for(let j=1;j<=4;j++){const t=j/4,h=-1.1*4*t*(1-t),to=[u-sin(q)*s+(ti[0]-u+sin(q)*s)*t,y+H-.2+(ti[1]-y-H+.2)*t+h,v+cos(q)*s+(ti[2]-v-cos(q)*s)*t];const L=hypot(to[0]-fr[0],to[2]-fr[2]);G.b((fr[0]+to[0])/2,(fr[2]+to[2])/2,(fr[1]+to[1])/2,hypot(L,to[1]-fr[1]),.035,.035,0x25282a,0,atan2(to[1]-fr[1],L),r);fr=to}}
 })
 // busshållplatserna som finns på riktigt: skylt, papperskorg och kur på vissa
 for(const [namn,x,z,kur] of [['Väg mot Västerby',1049,1770,1],['Övlingevägen',1081,2274,1],['Tumbo kyrka',1107,2570,0],['Lilla Smedbyvägen',1251,3491,0],['Lilla Smedbyvägen',1248,3555,1],['Hällbyanstalten',1735,4164,0],['Hällbyanstalten',1731,4149,1],['Nyängsvägen',2025,4390,0],['Nyängsvägen',2010,4367,1]]){
  const p=spar.reduce((b,q)=>hypot(q[0]-x,q[1]-z)<hypot(b[0]-x,b[1]-z)?q:b,spar[0]);if(!p||hypot(p[0]-x,p[1]-z)>25)continue
  const q=p[2],k=(x-p[0])*-sin(q)+(z-p[1])*cos(q)>0?1:-1,ut=k*(p[3]/2+1.7),u=p[0]-sin(q)*ut,v=p[1]+cos(q)*ut,ku=k>0?q:q+PI
  if(vagAvstand(D,u,v)<.7)continue
  lagg(u,v,()=>{const T=K.site(u,v,ku,Y(u,v),D);K.kross('skylt',u,v,()=>{T.b(0,0,1.35,.08,2.7,.08,0x777d80);T.b(0,0,2.85,.5,.5,.06,0x2a6c3a);for(const [f,r] of [[0,.05],[2,-.05]]){T.sign('BUSS',0,r,2.85,.46,.3,f,'#2a6c3a','#ffffff');T.sign(namn,0,r,2.4,1.5,.36,f,'#f5c400','#1b1b1b')}});K.kross('tunna',...T.P(1,.5),()=>T.cyl(1,.5,.45,.2,.9,0x4d5a50));D.fixtures.push([u,v,.2,.2,0,2.7])
   if(kur&&fritt(...T.P(-2.6,2.2),1.2,1)){for(const f of [-4.4,-.8])T.b(f,1.6,1.15,.06,2.3,1.4,0x9cc3d1);T.b(-2.6,2.3,1.15,3.7,2.3,.06,0x9cc3d1);T.b(-2.6,1.6,2.38,4,.12,1.8,0x3b4045);T.b(-2.6,2,.45,2.8,.07,.4,0x8a6b4c);for(const f of [-4.4,-.8])T.b(f,1,1.15,.1,2.3,.1,0x3b4045);D.fixtures.push([...T.P(-2.6,2.3),3.8,.3,ku,2.5])}})
 }
 // vid sidovägarna: brevlådor på rad och soptunnor
 last=[0,0];let nb=0
 for(const [id,[p,w,,main]] of D.roads.entries()){if(main||id===17)continue
  for(const [e,g] of [[p[0],p[1]],[p[p.length-1],p[p.length-2]]]){const s=spar.find(q=>hypot(q[0]-e[0],q[1]-e[1])<5.5);if(!s||nb>26)continue
   const r=atan2(g[1]-e[1],g[0]-e[0]),d=s[3]/2+3.2,u=e[0]+cos(r)*d-sin(r)*(w/2+1.3),v=e[1]+sin(r)*d+cos(r)*(w/2+1.3);if(!fritt(u,v,1.4,.9))continue
   nb++;const n=2+nb%4,m=nb
   lagg(u,v,()=>{const T=K.site(u,v,r+PI/2,Y(u,v),D);K.kross('brev',u,v,()=>{T.b(0,0,.98,n*.42+.2,.06,.3,0x7a6a55);for(const f of [-1,1])T.b(f*n*.2,0,.5,.08,1,.08,0x7a6a55);for(let i=0;i<n;i++){const f=(i-(n-1)/2)*.42;T.b(f,0,1.2,.34,.4,.36,[0x2b3036,0x35553f,0x2f4a6b,0x7d2d28,0xe4e4de][(i+m)%5]);T.b(f,-.02,1.42,.38,.05,.42,0x22262a,.12)}},{r:n*.21+.1})
    if(m%2)for(const i of [0,1]){const f=n*.21+.7+i*.75;K.kross('tunna',...T.P(f,.1),()=>{T.b(f,.1,.55,.58,.95,.7,[0x2f5a3a,0x33383b][i]);T.b(f,.06,1.06,.62,.08,.76,[0x3b6d47,0x42484c][i])});D.fixtures.push([...T.P(f,.1),.6,.7,r+PI/2,1])}})}}
 // höbalar på åkrarna nära vägen, stenrösen, solitärekar och buskar i dikena
 let sl=7;const rnd=()=>(sl=(sl*16807)%2147483647)/2147483647
 const falt=(u,v)=>D.fields.some(p=>K.pip(u,v,p))||(D.meadows||[]).some(p=>K.pip(u,v,p))
 let bal=0
 for(let i=0;i<spar.length;i+=7){const p=spar[i],s=rnd()<.5?1:-1,[u,v]=sida(p,s,35+rnd()*90)
  if(bal<34&&rnd()<.5&&falt(u,v)&&fritt(u,v,6,12)){bal++;const vit=rnd()<.55,n=vit?3+floor(rnd()*4):1+floor(rnd()*3),r0=rnd()*3
   lagg(u,v,()=>{for(let j=0;j<n;j++){const x=vit?u+cos(r0)*j*1.4:u+cos(r0+j*2.4)*j*9,z=vit?v+sin(r0)*j*1.4:v+sin(r0+j*2.4)*j*9,y=Y(x,z);if(!vit&&!fritt(x,z,3,8))continue
     if(vit){G.cyl(x,z,y+.6,.66,1.25,0xe9ebe6,PI/2,0);G.b(x,z,y+.6,.5,1.34,.06,0xd6d9d3)}else{G.cyl(x,z,y+.6,.68,1.25,0xcdb06a,PI/2,0);G.cyl(x,z,y+.6,.4,1.28,0xb6974f,PI/2,0)}D.fixtures.push([x,z,1.3,1.3,0,1.3])}})}}
 let nt=0
 for(let i=3;i<spar.length;i+=4){const p=spar[i],s=rnd()<.5?1:-1,t=rnd()
  if(t<.34){const [u,v]=sida(p,s,7+rnd()*7);if(nt<60&&fritt(u,v,6,4)&&!(p[1]>3180&&p[1]<3480&&s>0)&&!stolpar.some(q=>hypot(q[0]-u,q[1]-v)<9)){nt++;K.TREES.push([u,v,6.5+rnd()*8,[1,2,0,3][floor(rnd()*4)]])}}
  else if(t<.72){const [u,v]=sida(p,s,3+rnd()*4),q=.8+rnd()*1.1,k=floor(rnd()*3);if(fritt(u,v,1.5,2.2))lagg(u,v,()=>{for(let j=0;j<3;j++){const x=u+cos(j*2.2+k)*q*.6,z=v+sin(j*2.2+k)*q*.6;G.s(x,z,Y(x,z)+q*.32,q*1.2,q*.85,q*1.15,[0x5f7f3a,0x4b6b32,0x75894a,0x6b7f3f][(j+k)%4])}})}
  else if(t<.84){const [u,v]=sida(p,s,5+rnd()*9);if(fritt(u,v,2,3))lagg(u,v,()=>{for(let j=0;j<4;j++){const x=u+cos(j*1.7)*.9,z=v+sin(j*1.7)*.9,q=.6+j%3*.35;G.s(x,z,Y(x,z)+q*.22,q*1.3,q*.8,q,[0x8b867c,0x9a948a,0x77736b][j%3])}})}}
 // vita staket och trägärdsgårdar längs tomterna i Smedby och vid Lillåsen
 for(const [v0,v1,s,sort] of [[3432,3488,-1,0],[3585,3700,1,1],[1880,1960,-1,2],[2860,2930,1,1]]){
  const L=spar.filter(p=>p[1]>v0&&p[1]<v1).map(p=>sida(p,s,4)).filter(([u,v])=>fritt(u,v,.4,1.4))
  for(let i=1;i<L.length;i++){const [x,z]=L[i-1],[X,Z]=L[i],l=hypot(X-x,Z-z);if(l>7||l<1)continue
   lagg(x,z,()=>{const y=Y(x,z),y2=Y(X,Z),q=atan2(Z-z,X-x),r=atan2(y2-y,l),m=[(x+X)/2,(z+Z)/2,(y+y2)/2]
    if(sort===2){for(let t=0;t<l;t+=.19)G.b(x+(X-x)*t/l,z+(Z-z)*t/l,y+(y2-y)*t/l+.82,.16,1.65,.04,0x9c3b30,0,0,q)}
    else{const c=sort?0x8b7f6c:0xeceae2;for(const h of sort?[.45,.8,1.15]:[.4,.75,1.08])G.b(m[0],m[1],m[2]+h,l,sort?.09:.13,.05,c,0,r+(sort?.03:0),q);for(let t=0;t<l;t+=2.5)G.b(x+(X-x)*t/l,z+(Z-z)*t/l,y+(y2-y)*t/l+.62,.1,1.3,.1,c)}
    D.fixtures.push([m[0],m[1],l,.15,q,1.2])})}}
 for(const [k,L] of bitar){const cx=L.reduce((s,q)=>s+q[0],0)/L.length;K.zon(cx,k*300+150,650,()=>{for(const [,,fn] of L)fn()})}
 // husvagnarna som står uppställda bakom Släpcenter och hos folk (fanns som "hus" på kartan förut)
 K.zon(1125,3230,520,()=>{for(const [i,[u,v,q]] of VAGNAR.entries())if(vagAvstand(D,u,v)>.3)(i%4===1?husbil:husvagn)(D,K,u,v,q+(i%2?PI:0),i)})
}

export function tumbo(D,K){
 K.decal=(x,z,a,w,d,y,c)=>K.area([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>K.pt(x,z,a,i*w/2,j*d/2)),y,c)
 husvagnar(D,K);kyrkan(D,K);mobler(D,K);lagret(D,K);slapcenter(D,K);anstalten(D,K);langsVagen(D,K)
}
