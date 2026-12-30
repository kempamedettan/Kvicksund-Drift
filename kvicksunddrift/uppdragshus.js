// William 0.274: hus och platser som taxiuppdragen kör till, efter flygbild och gatubild: färger, former och det som står på tomterna.
// uppdragsHus(D) körs i game.js före de andra husraderna (byggHus), uppdragsFarg(D) efter dem, uppdragsPlats(D,K) i platser.js.
import {heightAt} from './terrain.js'
import {byggHus} from './sodrahus.js'
import {HASTAR} from './hast.js'
const {PI,sin,cos,max,hypot,ceil,atan2,abs}=Math
// samma format som i sodrahus.js: [x, z, delar, kod, dörrsida, kupa, extra]
const RADER=[
 [-1102.84,344.85,[[-1102.84,344.85,18.93,11.6,-1.5555]],"yr0h",1,1,""],
 [193.97,-2636.2,[[191.6,-2636.4,28.1,13.2,4.6412],[200.6,-2641.2,9.5,9.4,4.6412]],"yd0h",1,-1,""],
 [201.03,-2617.35,[[201.03,-2617.35,10.04,9.14,-1.6629]],"yd1g",1,-1,""]]
export const uppdragsHus=D=>byggHus(D,RADER,[],7000)
const hitta=(D,x,z)=>D.houses.findIndex(h=>hypot(h[0]-x,h[1]-z)<.6)
export function uppdragsFarg(D){
 for(const [x,z] of [[-1102.84,344.85],[191.6,-2636.4]]){const n=D.ny[hitta(D,x,z)];if(n){n.wall=0xf0e3bd;n.trim=0xfffaeb}}
 {const n=D.ny[hitta(D,201.03,-2617.35)];if(n){n.wall=0xf0e3bd;n.trim=0xfffaeb;n.port=0xf4f1e6}}
 // det gula tegelhuset i korsningen: två våningar, brant svart tak och långsidan mot vägen
 {const i=hitta(D,-418.73,-1298.01),n=D.ny[i],h=D.houses[i];if(n){const p=[-416.6,-1296.6,12.2,9.4,.651];h.splice(0,5,...p);Object.assign(n,{sod:1,parts:[p],entry:[0,1],wall:0xcaa968,roof:0x24272b,style:0,brick:true,height:5.1,pitch:.36,cross:-1,mansard:false,trim:0xf4f1e6})}}
 // det mörka garaget närmast vägen
 {const n=D.ny[hitta(D,327.45,113.39)];if(n)Object.assign(n,{kind:1,wall:0x33363a,roof:0x25282c,height:2.7})}
}
const TRA=0x8b7355,ROD=0x8e2f26,VIT=0xf2efe6,SVART=0x24262a,SAND=0xc9b78f,GRUS=0x9d988e
export function uppdragsPlats(D,K){
 const h=(x,z)=>heightAt(D,x,z),vid=(x,z,a=0,y=h(x,z))=>K.site(x,z,a,y,D)
 const yta=(p,c,lyft=.07)=>{const n=p.length,cx=p.reduce((s,q)=>s+q[0],0)/n,cz=p.reduce((s,q)=>s+q[1],0)/n,m=max(2,ceil(max(...p.map(q=>hypot(q[0]-cx,q[1]-cz)))/2.5)),q=[],w=[]
  for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],l=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/3));for(let j=0;j<l;j++)w.push([a[0]+(b[0]-a[0])*j/l,a[1]+(b[1]-a[1])*j/l])}
  const N=w.length,V=(i,k)=>{const [x,z]=w[i%N],X=cx+(x-cx)*k/m,Z=cz+(z-cz)*k/m;return [X,h(X,Z)+lyft,Z]}
  for(let k=0;k<m;k++)for(let i=0;i<N;i++){const a=V(i,k),b=V(i+1,k),d=V(i+1,k+1),e=V(i,k+1);q.push(...a,...d,...b,...a,...e,...d)}K.POLY.push([c,q])}
 // staket: stolpar och slanor. hal(x,z) säger var det är öppet
 const staket=(p,{farg=TRA,hojd=1.2,slanor=[.45,.9],steg=2.6,tjock=.1,hal=null,sluten=false}={})=>{for(let i=0;i<p.length-(sluten?0:1);i++){const a=p[i],b=p[(i+1)%p.length],L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(L/steg)),v=atan2(b[1]-a[1],b[0]-a[0])
  for(let j=0;j<n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n,X=a[0]+(b[0]-a[0])*(j+1)/n,Z=a[1]+(b[1]-a[1])*(j+1)/n,mx=(x+X)/2,mz=(z+Z)/2;if(hal?.(mx,mz))continue
   const y=h(x,z),y2=h(X,Z),S=vid(mx,mz,v,(y+y2)/2),l=L/n,lut=atan2(y2-y,l);S.b(-l/2,0,(y-y2)/2+hojd/2,.11,hojd+.1,.11,farg);for(const k of slanor)S.b(0,0,k,l/cos(lut)+.02,tjock,.04,farg,0,lut);D.fixtures.push([mx,mz,l,.2,v,hojd])}}}
 // ---------------------------------------------------------------- gula villan: rött staket mot vägen, syrenbusken och en lykta
 K.zon(-1095,345,260,()=>{
  staket([[-1086.4,329.5],[-1087,358.5]],{farg:0xa5332a,hojd:1.05,slanor:[.42,.9],steg:3,tjock:.17,hal:(x,z)=>abs(z-345)<1.9||abs(z-331)<1.8})
  const S=vid(-1091,351.5);for(const [f,r,y,q] of [[0,0,1.1,2.3],[.8,.9,1,1.9],[-.7,1,.9,1.8],[.2,-.9,.9,1.7]])S.s(f,r,y,q,q*.95,q,0x5f8a4a);for(let i=0;i<14;i++)S.s(cos(i*2.4)*1.1,sin(i*2.4)*1.2,1.4+(i%4)*.25,.4,.45,.4,0xb79ad0)
  const L=vid(-1093.6,347.6);L.b(0,0,.9,.07,1.8,.07,SVART);L.glow(0,0,1.9,.2,.24,.2,0xffe2a0)})
 // ---------------------------------------------------------------- gula tegelhuset: stolpar av sten med svart räcke, och infarten
 K.zon(-416,-1290,260,()=>{
  const u=[.795,.606],n=[-.606,.795],c=[-416.6+n[0]*9.2,-1296.6+n[1]*9.2]
  for(let i=-4;i<=4;i++){const x=c[0]+u[0]*i*2.7,z=c[1]+u[1]*i*2.7,S=vid(x,z,.651);S.b(0,0,.5,.46,1.05,.46,0xd9d5ca);S.b(0,0,1.06,.56,.1,.56,0xb9b5ab);S.solid(0,0,.46,.46)
   if(i<4&&i!==-1&&i!==0){const X=x+u[0]*1.35,Z=z+u[1]*1.35,R=vid(X,Z,.651);for(const k of [.3,.85])R.b(0,0,k,2.3,.05,.05,SVART);for(let j=-4;j<=4;j++)R.b(j*.25,0,.57,.03,.55,.03,SVART);R.solid(0,0,2.3,.1)}}})
 // ---------------------------------------------------------------- villan vid vattnet: flaggstång, lyktstolpe, stenmur och planteringen
 D.fences=D.fences.filter(([[x,z],[X,Z]])=>!((x+X)/2>203.5&&(x+X)/2<222&&(z+Z)/2>-2636&&(z+Z)/2<-2604))   // öppet in till gårdsplanen
 for(const p of D.yards)if([[-1102.8,344.8],[-416.6,-1296.6],[-1090,345],[192,-2636],[201,-2617],[212,-2625]].some(([x,z])=>K.pip(x,z,p)))p.utan=true   // egna staket, inga häckar från tomter.js
 {const oppet=(x,z)=>x>204&&x<220&&z>-2634&&z<-2606;D.trees=D.trees.filter(t=>!oppet(t[0],t[1]));const n=D.noTree;D.noTree=(x,z)=>!!n?.(x,z)||oppet(x,z);K.GLANTOR.push([[202,-2636],[222,-2636],[222,-2604],[204,-2604]])}
 K.zon(203,-2628,320,()=>{
  yta([[206.5,-2611],[216,-2609],[217,-2616],[212,-2626],[206,-2627]],0x87857f,.05)
  const S=vid(211.5,-2630);S.cyl(0,0,4.5,.05,9,VIT);S.s(0,0,9.1,.16,.16,.16,0xe0b63c);S.b(-.5,0,8.2,1,.5,.02,0x2563a8);S.b(-.62,0,8.2,.12,.5,.03,0xf2c81f);S.b(-.5,0,8.2,1,.1,.03,0xf2c81f)
  for(let i=0;i<9;i++)S.s(cos(i*.7)*1.3,sin(i*.7)*1.3,.15,.5,.4,.5,0xa9a59c)
  const L=vid(216.5,-2624);L.b(0,0,1.3,.08,2.6,.08,SVART);for(const k of [-1,1]){L.b(k*.2,0,2.4,.4,.05,.05,SVART);L.glow(k*.36,0,2.55,.2,.26,.2,0xffe2a0)}
  for(let i=0;i<9;i++){const x=218+i*.9,z=-2622-i*1.7,B=vid(x,z,i);B.b(0,0,.35,1.3+(i%3)*.3,.9,1.1,[0x9b978e,0x87847c,0xaca89f][i%3],0,0,i);B.solid(0,0,1.3,1.1)}})
 // ---------------------------------------------------------------- fågelplatsen på Gösholmen (påhittad): buskar att sitta bakom och skäggdoppingar i vattnet
 {const bort=(x,z)=>abs(x+863.5)<3.2&&z<-708&&z>-732;D.trees=D.trees.filter(t=>!bort(t[0],t[1]));const n=D.noTree;D.noTree=(x,z)=>!!n?.(x,z)||bort(x,z);K.GLANTOR.push([[-868,-734],[-859,-734],[-860,-706],[-867,-706]])
  K.zon(-863,-712,220,()=>{
   for(const [x,z,q] of [[-865.6,-712.4,1.3],[-861.4,-712.6,1.2],[-866.6,-710.6,1.6],[-860.5,-710.2,1.5],[-864.6,-713.3,.8],[-862.4,-713.4,.75]]){const S=vid(x,z,x);for(const [f,r,y,k] of [[0,0,.4,1],[.35,.3,.3,.8],[-.35,.25,.35,.85]])S.s(f*q,r*q,y*q,q*k,q*k*.95,q*k,[0x4f7a3c,0x5f8a4a,0x45703a][abs(f*10|0)%3])}
   for(let i=0;i<26;i++){const x=-871+i*.62,z=-722-(i*7%5)*.5;if(abs(x+863.5)<1.6)continue;const S=vid(x,z,i);S.b(0,0,.7,.04,1.6,.04,0xa3a05a);S.b(0,0,1.5,.07,.28,.07,0x6b4a2c)}
   for(const [x,z,a] of [[-863,-731,.4],[-864.6,-733,2.6],[-860.4,-735,1.2]]){const S=K.site(x,z,a,0,D);S.s(0,0,.12,.55,.26,.3,0x6b4b36);S.s(.05,0,.06,.5,.2,.26,0xe9e2d4);S.b(.22,0,.36,.05,.4,.05,0xf0ece2);S.s(.24,0,.58,.17,.14,.12,0x3a2a22);S.s(.24,0,.52,.13,.12,.17,0xb4602a);S.b(.37,0,.57,.14,.03,.03,0xc9836a)}})}
 // ---------------------------------------------------------------- stallet: röda ladan med vita knutar, ridhuset, ridbanan och hagarna
 K.GLANTOR.push([[-690,862],[-688,906],[-655,908],[-655,866]],[[-628,868],[-628,920],[-590,920],[-590,868]],[[-618,770],[-618,858],[-576,858],[-576,770]])
 const fritt=[[-667,886,24,42],[-609,893,34,54],[-597,812,40,86]],upp=(x,z)=>fritt.some(([a,b,w,d])=>abs(x-a)<w/2&&abs(z-b)<d/2)
 D.trees=D.trees.filter(t=>!upp(t[0],t[1]));const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||upp(x,z)
 K.zon(-645,865,520,()=>{
  yta([[-688,862],[-676,861],[-655,863],[-640,870],[-652,874],[-676,874],[-676,906],[-686,908]],GRUS,.11)
  {const y=max(h(-667,870),h(-667,902),h(-674,886),h(-660,886)),S=vid(-667,886,PI/2,y+.05),{b,solid,roof,wall,win,sign,light}=S,B=7,L=17,H=3.6
   b(0,0,-.5,2*L+.2,1.1,2*B+.2,0x8d8a83)
   wall(-L,-B,L,-B,H,ROD,[],0x9a7a55,-1,.18);wall(-L,B,L,B,H,ROD,[[-3.2,-1.2,0,2.5],[4.5,7.7,0,3,'open']],0x9a7a55,1,.18,VIT)
   wall(-L,-B,-L,B,H,ROD,[[-1.5,1.5,0,3,'open']],0x9a7a55,-1,.18,VIT);wall(L,-B,L,B,H,ROD,[],0x9a7a55,1,.18)
   roof(0,0,H,2*L+1,2*B+1.2,4.3,0,0,0xa8503a,ROD);S.pad(0,0,2*L-.2,2*B-.2,.06);b(0,0,.03,2*L-.2,.06,2*B-.2,0x8c8478)
   for(const f of [-L,L])for(const r of [-B,B])b(f,r,H/2,.3,H,.3,VIT)
   for(let f=-15;f<16;f+=1.1)for(const r of [-B-.1,B+.1])if(!(r>0&&(f>-3.6&&f<-.8||f>4.1&&f<8.1)))b(f,r,H/2,.05,H,.04,0x7d2820)
   for(const f of [-13,-9.5,-6,10.5,13.5]){b(f,B+.13,1.9,1.1,.9,.06,VIT);b(f,B+.16,1.9,.95,.75,.05,0x3f5560);b(f,-B-.13,1.9,1.1,.9,.06,VIT);b(f,-B-.16,1.9,.95,.75,.05,0x3f5560)}
   for(let i=0;i<7;i++){const f=-14+i*4;if(i<6){b(f,-3.6,.75,.08,1.5,6.4,TRA);solid(f,-3.6,.1,6.4)}b(f+2,-.5,.7,3.9,1.3,.08,TRA);solid(f+2,-.5,3.9,.12)}
   for(const [f,r] of [[12,3.5],[13.4,3.5],[12.7,5]])b(f,r,.45,1.3,.9,.9,0xd2b35c);solid(12.7,4.2,2.8,2.4)
   light(0,2.5,3.2,0xffd9a0,1.1);light(-3,B+.6,2.8,0xffd9a0,.9);b(-2.2,B+.35,2.75,.2,.2,.3,SVART)}
  {const y=max(h(-621,872),h(-597,872),h(-621,914),h(-597,914),h(-609,893)),S=vid(-609,893,PI/2,y+.05),{b,wall,roof,light}=S,B=12,L=21,H=5
   b(0,0,-.8,2*L+.2,1.7,2*B+.2,0x8d8a83);S.pad(0,0,2*L,2*B,.06);b(0,0,.03,2*L-.3,.08,2*B-.3,SAND)
   wall(-L,-B,L,-B,H,0xe5e3dc,[],0xcfcabd,-1,.2);wall(-L,B,L,B,H,0xe5e3dc,[],0xcfcabd,1,.2);wall(L,-B,L,B,H,0xe5e3dc,[],0xcfcabd,1,.2);wall(-L,-B,-L,B,H,0xe5e3dc,[[-2.5,2.5,0,4,'open']],0xcfcabd,-1,.2,SVART)
   roof(0,0,H,2*L+1,2*B+1.4,3.2,0,0,0x1f2733,0xe5e3dc)
   for(let i=-9;i<=9;i++)for(const k of [-1,1])for(const q of [.3,.55,.8])b(i*2.1,k*B*q*1.04,H+3.2*(1-q)+.2,1.95,.07,2.7,0x17233a,k*atan2(3.2,B+.7))
   for(const f of [-12,0,12])light(f,0,4.5,0xfff0d0,1.1)
   const g=h(-609,870)-y;if(g<0)S.pad(-L-1.6,0,3.4,5,g,.06)}
  {const p=[[-613,776],[-583,774],[-581,848],[-611,850]];yta(p,SAND,.08);staket(p,{farg:VIT,hojd:1.15,slanor:[.5,1],sluten:true,hal:(x,z)=>z>845&&x>-600&&x<-594})
   for(const [x,z,a] of [[-598,795,.3],[-592,815,-.4],[-603,830,1.4]]){const S=vid(x,z,a);for(const k of [-1,1])S.b(k*1.6,0,.6,.12,1.2,.4,VIT);for(let i=0;i<2;i++)S.b(0,0,.4+i*.35,3,.09,.09,i?0x2f64c8:0xd8362c);S.solid(0,0,3.2,.3)}}
  staket([[-700,775],[-664,776],[-682,846],[-745,843],[-722,800]],{hojd:1.25,slanor:[.6,1.15],tjock:.04,farg:0x9a8f7c})
  staket([[-648,880],[-634,880],[-634,930],[-650,930],[-650,900]],{hojd:1.25,slanor:[.6,1.15],tjock:.04,farg:0x9a8f7c,sluten:true})
 })
 for(const [x,z,a,c,man,hage] of [[-705,812,1.2,0x6e4327,0x1d1714,[-700,815,26,40,-1]],[-692,826,-.6,0xb9b6ae,0xe8e4da,[-700,815,26,40,1]],[-642,905,2.1,0x9a5a2c,0x6e3517,[-642,905,9,40,0]]]){const nr=HASTAR.length;HASTAR.push({nr,x,z,a,c,man,hage,blas:nr%3===0,fas:nr*2.1})}
}
