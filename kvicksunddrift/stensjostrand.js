// Oskar 0.194: stranden vid Stensjöpärlan efter tre av mäklarens foton och flygbilden: stigarna, stenkajen med picknickborden,
// de två båtbryggorna med y-bommar, den röda boden, stenskoningen, tallarna, björken och lyktstolparna.
// Så är fotona tagna: bild 1 från stigen norr om husen mot sydost, bild 2 och 3 från hörnet på norra bryggan (mot kajen i söder och mot husen i sydväst).
import {heightAt} from './terrain.js'
import {HOPP} from './stensjohopp.js'   // William 0.226
const {cos,sin,abs,max,min,hypot,PI,atan2,ceil,round}=Math
const VIT=0xf4f3ee,ROD=0x9c2f28,ROD2=0x7f241f,TAK=0xa3402f,ASF=0x7b7a7c,BETONG=0xb5afa2,TRA=0x9a7c58,TRA2=0x6f5840,STAL=0xaab3b9,BLA=0x2453b8,BANK=0xc9a765
// Bryggornas mittlinjer: från land och ut. Båtarna (batar.js) och krockarna (hamnen.js) använder samma siffror
export const NORR=[[42.89,-454.21],[55.1,-458.66],[76.04,-466.29],[83.26,-443.82]],SODER=[[56.12,-385.2],[62.6,-385.7],[89.04,-387.7],[85.01,-435.16]],BRED=2.1
const HALV=BRED/2,VN=atan2(-7.63,20.94),VS=atan2(-2,26.44)
const langs=([x,z],a,t)=>[x+cos(a)*t,z+sin(a)*t]
const BOM_N=[6.2,9.6,13,16.4],BOM_S=[2,5.4,8.8,12.2,15.6,19,22.4]
export const PALAR=[-428,-423.3,-418.6,-413.9,-409.2,-404.6].map(z=>[72.6,z])
// [sort, x, z, riktningen ut från bryggan]
export const BATPLATS=[['stor',...langs(NORR[1],VN,3.6),VN+PI/2],['liten',...langs(NORR[1],VN,7.9),VN+PI/2],['liten',...langs(NORR[1],VN,14.7),VN+PI/2],['liten',...langs(SODER[1],VS,7.1),VS-PI/2],['liten',...langs(SODER[1],VS,17.3),VS-PI/2]]
// det som stoppar båtar: [x, z, x, z, halva bredden]
export const HINDER=[...[NORR,SODER].flatMap(p=>p.slice(1).map((q,i)=>[...p[i],...q,HALV])),...PALAR.map(([x,z])=>[x,z,x+.01,z,.16])]
const KAJ=[[55.4,-429.3],[63.8,-426],[65.4,-401],[58.6,-397.6]],KAJH=.78
// strandlinjen från norra bryggan och runt udden till bron
const LAND=[[43.07,-458.59],[61.07,-416.09],[55.78,-362.52],[48.76,-353.66],[37.68,-348.87],[-22,-338.94]]

export function strand(D,K){
 const Y=(x,z)=>heightAt(D,x,z),plats=(x,z,a=0,y=Y(x,z))=>K.site(x,z,a,y,D)
 // ingen skog på gräsmattan och stigarna
 const fri=(x,z)=>x>6&&x<70&&z>-479&&z<-343||x>-20&&x<=6&&z>-480&&z<-466,forr=D.noTree
 D.trees=D.trees.filter(([x,z])=>!fri(x,z));D.noTree=(x,z)=>!!forr?.(x,z)||fri(x,z)
 for(let i=0;i<4;i++)for(let j=0;j<8;j++){const G=D.grid;G.wood[round((-490+j*20-10-G.z0)/20)*G.nx+round((-20+i*20-G.x0)/20)]=0}   // gräs i stället för mörk skogsmark

 // ---- stigarna: asfalt med rundade hörn
 const stig=(p,w)=>{const q=[p[0]];for(let i=1;i<p.length-1;i++)for(let k=0;k<=4;k++){const t=k/4,A=p[i-1],B=p[i],C=p[i+1],a=[(A[0]+B[0])/2,(A[1]+B[1])/2],b=[(B[0]+C[0])/2,(B[1]+C[1])/2];q.push([0,1].map(j=>(1-t)*(1-t)*a[j]+2*t*(1-t)*B[j]+t*t*b[j]))}q.push(p.at(-1))
  const n=q.map((e,i)=>{const [a,b]=q[max(0,i-1)],[c,d]=q[min(q.length-1,i+1)],l=hypot(c-a,d-b)||1;return [-(d-b)/l*w/2,(c-a)/l*w/2]})
  for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[c,d]=q[i],[e,f]=n[i-1],[g,h]=n[i];if(hypot(c-a,d-b)>.05)K.area([[a+e,b+f],[c+g,d+h],[c-g,d-h],[a-e,b-f]],.06,ASF)}}
 stig([[-18.5,-470],[-12,-474],[-1.6,-476.3],[11,-472.7],[18,-469.5],[25.1,-464],[30.5,-458],[34.5,-449]],3.3)
 K.area([[29.4,-459.5],[32.6,-459.3],[37.4,-449],[36.6,-442],[32.2,-444],[30.4,-450]],.065,ASF)
 stig([[31,-459],[36,-457],[40.5,-451.5],[44.6,-442],[48,-431],[51.2,-417],[51.6,-409],[49.8,-396],[48.8,-385],[48.4,-367]],1.9)
 stig([[19.5,-389.4],[24.5,-388.1],[34,-387.2],[44,-386],[56.5,-385.2]],1.9)
 stig([[46.6,-435.5],[51,-431],[56,-427.5]],1.6);stig([[50.4,-401.5],[54,-402.5],[58.5,-401]],1.6)

 K.zon(45,-420,430,()=>{
  const S=K.site(0,0,0,0,D),{b,s,cyl,quad,solid}=S
  // en balk mellan två punkter [x, y, z]
  const balk=(p,q,t,c)=>{const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],h=hypot(dx,dz),l=hypot(h,dy);b((p[0]+q[0])/2,(p[2]+q[2])/2,(p[1]+q[1])/2,l,t,t,c,0,atan2(dy,h),atan2(dz,dx))}

  // ---- bryggorna: smal landgång av trä, sedan breda flytbryggor i betong med träkant
  const TOP=.62,del=([x,z],[X,Z],w,sort,h0=TOP)=>{const a=atan2(Z-z,X-x),l=hypot(X-x,Z-z),mx=(x+X)/2,mz=(z+Z)/2,lut=atan2(TOP-h0,l),mh=(TOP+h0)/2
   if(sort==='tra'){const n=round(l/.42);for(let i=0;i<n;i++){const t=(i+.5)/n;b(x+(X-x)*t,z+(Z-z)*t,h0+(TOP-h0)*t-.05,l/n-.03,.1,w,i%4?0xa8957a:0x9a876c,0,0,a)}
    for(const k of [-1,1])b(mx-sin(a)*k*w*.42,mz+cos(a)*k*w*.42,mh-.2,l,.2,.12,TRA2,0,lut,a)}
   else{b(mx,mz,TOP-.29,l,.56,w-.24,BETONG,0,0,a);for(let t=5.5;t<l-1;t+=5.5)b(x+cos(a)*t,z+sin(a)*t,TOP-.005,.06,.03,w-.2,0x7d786d,0,0,a)
    for(const k of [-1,1]){b(mx-sin(a)*k*(HALV-.08),mz+cos(a)*k*(HALV-.08),TOP-.1,l,.24,.17,TRA,0,0,a);for(let t=1.2;t<l;t+=3.2)b(x+cos(a)*t-sin(a)*k*(HALV-.3),z+sin(a)*t+cos(a)*k*(HALV-.3),TOP+.05,.34,.09,.09,0x4b5157,0,0,a)}}
   const o=S.pad(mx,mz,l+.2,w,h0,TOP,a);o.lift=true;return a}
  // vita grindräcken med kryss
  const racke=(x,z,X,Z,h0,h1=h0)=>{const n=max(1,round(hypot(X-x,Z-z)/1.4)),p=(t,h)=>[x+(X-x)*t,h0+(h1-h0)*t+h,z+(Z-z)*t];for(const h of [.12,.55,1.02])balk(p(0,h),p(1,h),.06,VIT);for(let i=0;i<=n;i++)balk(p(i/n,0),p(i/n,1.05),.07,VIT);for(let i=0;i<n;i++)balk(p(i/n,.12),p((i+1)/n,1),.04,VIT)}
  for(const [p,w] of [[NORR,1.5],[SODER,1.5]]){
   const h0=max(TOP,Y(...p[0])+.06),a=del(p[0],p[1],w,'tra',h0);del(p[1],p[2],BRED,'bred');const e=del(p[2],p[3],BRED,'bred')
   b(...p[2],TOP-.29,BRED,.555,BRED,BETONG,0,0,e);S.pad(...p[2],BRED,BRED,TOP,TOP,e).lift=true
   for(const k of [-1,1]){const u=-sin(a)*k*(w/2-.05),v=cos(a)*k*(w/2-.05);racke(p[0][0]+u,p[0][1]+v,p[1][0]+u,p[1][1]+v,h0,TOP)}
   // räcket runt ytterändan, mot öppningen mellan bryggorna
   {const [x,z]=p[3],u=-sin(e)*(HALV-.12),v=cos(e)*(HALV-.12),c=cos(e)*2.6,d=sin(e)*2.6;racke(x+u,z+v,x-u,z-v,TOP);racke(x+u,z+v,x+u-c,z+v-d,TOP);racke(x-u,z-v,x-u-c,z-v-d,TOP)}
   for(const [i,j] of [[1,2],[2,3]]){const A=p[i],B=p[j],l=hypot(B[0]-A[0],B[1]-A[1]),t=atan2(B[1]-A[1],B[0]-A[0]);for(let q=2;q<l;q+=8)for(const k of [-1,1])cyl(A[0]+cos(t)*q-sin(t)*k*(HALV+.14),A[1]+sin(t)*q+cos(t)*k*(HALV+.14),.1,.12,2.9,0x5c5247)}}
  // y-bommar: vita rör, blå flöten ytterst på norra bryggan
  const bom=([x,z],n,bla)=>{const p=(f,r,h)=>[x+cos(n)*f-sin(n)*r,h,z+sin(n)*f+cos(n)*r],L=HALV+4.8;for(const k of [-1,1])balk(p(HALV,k*.55,.5),p(HALV+1.9,0,.42),.07,STAL);balk(p(HALV,0,.5),p(L,0,.36),.09,VIT)
   const [u,,v]=p(L,0,0);if(bla){b(u,v,.22,.75,.62,.95,BLA,0,0,n);b(u,v,.56,.5,.08,.7,0x3a68cf,0,0,n)}else b(u,v,.16,.7,.42,.5,0x8d979d,0,0,n)}
  for(const t of BOM_N)bom(langs(NORR[1],VN,t),VN+PI/2,true);for(const t of BOM_S)bom(langs(SODER[1],VS,t),VS-PI/2,false)
  for(const [x,z] of PALAR){cyl(x,z,.2,.16,3.2,0x40362d);cyl(x,z,1.82,.17,.06,0x2b2520)}

  // ---- stenkajen
  {const kant=z=>{let lo=1e9,hi=-1e9;for(let i=0;i<4;i++){const [x,a]=KAJ[i],[u,c]=KAJ[(i+1)%4];if((a>z)!==(c>z)){const q=x+(u-x)*(z-a)/(c-a);lo=min(lo,q);hi=max(hi,q)}}return [lo,hi]}
   const z0=-429.3,z1=-397.6,n=32,st=(z1-z0)/n
   for(let i=0;i<n;i++){const z=z0+(i+.5)*st,[lo,hi]=kant(z);b((lo+hi)/2,z,KAJH-.9,hi-lo,1.8,st+.01,i%4?0xbdb8ac:0xb2ada1)}
   for(let i=0;i<3;i++){const [x,z]=KAJ[i],[X,Z]=KAJ[i+1],a=atan2(Z-z,X-x),l=hypot(X-x,Z-z);b((x+X)/2,(z+Z)/2,KAJH-.02,l+.3,.2,.4,0x9b9588,0,0,a);b((x+X)/2,(z+Z)/2,-.35,l,1.6,.24,0x77726a,0,0,a)}
   const o=K.addPolyPad(KAJ,KAJH);o.lift=true
   for(const [x,z] of [[63.6,-424],[64.4,-413.5],[65,-403]]){cyl(x,z,KAJH+.16,.12,.32,0x2c2f33);cyl(x,z,KAJH+.34,.18,.07,0x2c2f33)}}
  // picknickborden på kajen
  for(const [x,z,a] of [[61.6,-420.5,1.5],[62,-416.3,1.55],[62.3,-412.1,1.5],[62.6,-407.9,1.53],[62.8,-403.8,1.5]]){const Q=K.site(x,z,a,KAJH,D);for(let i=-2;i<=2;i++)Q.b(0,i*.16,.74,1.8,.045,.145,i%2?BANK:0xbd9a58);for(const k of [-1,1]){Q.b(0,k*.68,.44,1.8,.045,.26,BANK);for(const f of [-.65,.65]){Q.b(f,k*.4,.37,.08,.82,.07,TRA,k*.42)}}for(const f of [-.65,.65])Q.b(f,0,.4,.08,.07,1.5,TRA);Q.solid(0,0,1.8,1.5)}
  // vita blomkrukor
  const kruka=(x,z,y)=>{cyl(x,z,y+.22,.3,.44,VIT);cyl(x,z,y+.46,.4,.1,VIT);s(x,z,y+.62,.62,.4,.62,0x6c8a3f);for(let i=0;i<5;i++)s(x+cos(i*1.26)*.2,z+sin(i*1.26)*.2,y+.76,.16,.14,.16,i%2?0xc23b4b:0xe2a13a);solid(x,z,.7,.7)}
  kruka(58.4,-427,KAJH);kruka(59,-399.6,KAJH)
  // flaggstången med vimpel
  {const x=55.6,z=-394.6,y=Y(x,z),a=.5;cyl(x,z,y+.2,.28,.4,0x9d9a94);cyl(x,z,y+5.6,.065,11,VIT);s(x,z,y+11.2,.22,.22,.22,0xd9b13b);solid(x,z,.3,.3)
   const p=(f,h)=>[x+cos(a)*f,z+sin(a)*f,y+h];quad([p(.08,10.7),p(.5,9.6),p(.55,8.7),p(.08,9.7)],0x1f5fae);quad([p(.08,9.95),p(.52,8.95),p(.55,8.45),p(.08,9.45)],0xf2c62e);quad([p(.08,9.45),p(.55,8.45),p(.62,7.2),p(.5,7.1)],0x1f5fae)}

  // ---- den röda boden vid norra bryggan (hus 105 på kartan)
  {const h=D.houses.find(q=>hypot(q[0]-33,q[1]+436.19)<.6);if(h){h.gone=h.hem=true;const [x,z]=h,a=1.157,w=10,d=5.6,H=2.35,[lo,hi]=K.span(D,x,z,a,w,d),Q=K.site(x,z,a,hi+.1,D),B=lo-hi-.3,R=-d/2
   Q.b(0,0,B/2,w+.06,-B,d+.06,0x8f8c85);Q.b(0,0,H/2,w,H,d,ROD);Q.solid(0,0,w,d)
   for(let f=-w/2+.2;f<w/2;f+=.24)for(const k of [-1,1])Q.b(f,k*(d/2+.012),H/2,.045,H,.03,ROD2);for(let r=-d/2+.2;r<d/2;r+=.24)for(const k of [-1,1])Q.b(k*(w/2+.012),r,H/2,.03,H,.045,ROD2)
   for(const k of [-1,1])for(const e of [-1,1])Q.b(k*(w/2+.02),e*(d/2+.02),H/2,.17,H,.17,ROD2)
   Q.roof(0,0,H,w+.9,d+1.1,1.55,0,0,TAK,ROD);for(const k of [-1,1]){Q.b(0,k*(d/2+.55),H-.02,w+.9,.13,.09,ROD2)
    for(const e of [-1,1]){const f=k*(w/2+.45);Q.quad([[f,e*(d/2+.55),H-.12],[f,e*(d/2+.55),H+.08],[f,0,H+1.63],[f,0,H+1.43]],ROD2)}}
   for(let i=1;i<15;i++)for(const e of [-1,1]){const t=i/15,r=e*(d/2+.55)*(1-t);Q.b(0,r,H+1.55*t+.03,w+.88,.05,.05,0x8c3527)}
   Q.b(0,0,H+1.6,w+.9,.09,.2,0x8c3527)
   // mot vattnet, från vänster: tre vita luckor, livbojen, dörren och det lilla fönstret
   const ut=R-.03;for(const [f,b_] of [[4.3,1.05],[2.45,.95],[.35,1.1]]){Q.b(f,ut,1.35,b_+.14,1.2,.06,VIT);Q.b(f,ut-.03,1.35,b_,1.04,.05,0xe3e2dc);Q.b(f,ut-.06,1.35,.04,1.04,.02,0xc9c8c2)}
   for(let i=0;i<12;i++){const t=i*PI/6;Q.b(-.95+cos(t)*.27,ut-.05,1.65+sin(t)*.27,.13,.16,.1,i%3?0xe0532d:VIT,0,t+PI/2)}
   Q.b(-2.1,ut,1.05,1.12,2.1,.07,VIT);Q.b(-2.1,ut-.04,1.03,.94,1.96,.05,0xdedfdc);Q.b(-1.75,ut-.08,1.02,.05,.05,.08,STAL)
   Q.win(false,R,-3.7,1.45,1.95,.7,-1);Q.b(-4.55,ut-.03,1.9,.14,.2,.12,0x33363a)
   Q.win(false,d/2,2,1,1.9,1.1,1);Q.win(false,d/2,-2,1,1.9,1.1,1)
   // basketkorgen på gaveln mot stigen
   Q.b(-w/2-.05,-.2,2.35,.06,.85,1.25,VIT);Q.b(-w/2-.09,-.2,2.25,.02,.36,.5,0xc8402c);Q.b(-w/2-.095,-.2,2.25,.02,.28,.42,VIT);for(let i=0;i<10;i++){const t=i*PI/5;Q.b(-w/2-.36+cos(t)*.22,-.2+sin(t)*.22,2.05,.03,.03,.15,0xd8562a,0,0,t)}
   // bersån bredvid: gröna och röda buskar
   for(let i=0;i<7;i++){const f=-3.6+i*1.2,r=d/2+1.6,g=Q.ground(f,r);Q.s(f,r,g+.6,1.5,1.4,1.4,[0x5b7334,0x8a4a2c,0x6f8038][i%3])}}}

  // ---- stenskoningen längs vattnet, inte där kajen står
  let fro=7;const slump=()=>(fro=fro*16807%2147483647)/2147483647
  for(let i=1;i<LAND.length;i++){const [x,z]=LAND[i-1],[X,Z]=LAND[i],l=hypot(X-x,Z-z),nx=-(Z-z)/l,nz=(X-x)/l   // n pekar in mot land eller ut, spelar ingen roll: raderna ligger runt linjen
   const inat=(x+X)/2-15,in2=(z+Z)/2+415,k=nx*inat+nz*in2>0?-1:1
   const P0=(t,d,h)=>[x+(X-x)*t/l-nx*k*d,z+(Z-z)*t/l-nz*k*d,h],bred=g=>3+min(4,g)   // d = meter ut från gräskanten, samma lutning som sanden i strand.js
   const nej=(u,v)=>v>-430.5&&v<-396.8&&u>50||hypot(u-NORR[0][0],v-NORR[0][1])<1.6||hypot(u-SODER[0][0],v-SODER[0][1])<1.6
   for(let t=.3;t<l;t+=1){const g=max(.1,Y(...P0(t,0,0))),w=bred(g),hog=g>2
    for(let d=hog?w*.55:-.3;d<w+.2;d+=.95){const q=d+(slump()-.5)*.5,[u,v]=P0(t+(slump()-.5)*.5,q,0),m=(.75+slump()*.7)*(hog?1.15:1);if(!nej(u,v))s(u,v,g*(1-max(0,q)/w)+.04,m*1.2,m*.72,m,[0x8d8a86,0x79777a,0x9a948c,0x6c6a68][slump()*4|0])}}
   // höga slänter är gräs ner till stenarna
   for(let t=0;t<l;t+=3){const t1=min(l,t+3),g0=Y(...P0(t,0,0)),g1=Y(...P0(t1,0,0));if(min(g0,g1)>1.6){const h=(t,g,f)=>P0(t,bred(g)*f,g*(1-f)+.07);quad([h(t,g0,-.02),h(t1,g1,-.02),h(t1,g1,.6),h(t,g0,.6)],0x7f9f4e)}}}

  // ---- träden
  const tall=(x,z,h,lag,vrid=0)=>{const y=Y(x,z)-.15,r=.012*h+.04;cyl(x,z,y+h*.27,r,h*.54,0x7b6050,0,0,'gammal');cyl(x+.05,z,y+h*.68,r*.72,h*.5,0xa8663f,0,0,'gammal');cyl(x,z,y+h*.47,r*1.25,h*.94,0x6a5546,0,0,'tall');solid(x,z,r*2.6,r*2.6)
   const n=lag?30:22,h0=lag?.36:.54;for(let i=0;i<n;i++){const t=i/(n-1),v=i*2.4+vrid,q=h*(h0+(.97-h0)*t),R=h*(.24-.17*t)*[1,.55,.8,.3][i%4],u=x+cos(v)*R,w=z+sin(v)*R,D1=h*(.135-.04*t);if(i%2&&i<n-3)balk([x,y+q-h*.06,z],[u,y+q,w],.07,0x8a5a40)
    s(u,w,y+q,D1*1.75,D1*.95,D1*1.7,[0x4c6b3c,0x587a45,0x426036,0x64864c][i%4],'barr')   // Oskar 0.249
    s(u,w,y+q,D1*1.5,D1*.62,D1*1.3,[0x4c6b3c,0x587a45,0x426036,0x64864c][i%4],'gammal');s(u+cos(v+1)*D1*.5,w+sin(v+1)*D1*.5,y+q+D1*.3,D1*.95,D1*.5,D1*.9,[0x587a45,0x6a8c50][i%2],'gammal')}}
  for(const p of [[21.6,-474.6,17,1,.4],[26.2,-471.6,16.5,0,1],[26.6,-459.8,17.5,0,2],[24.9,-458.6,17,0,3.3],[16.2,-477.4,15,1,5],[21.5,-463,15,0,4]])tall(...p)
  // björken vid boden: vit stam och gula, hängande grenar
  const bjork=(x,z,h)=>{const y=Y(x,z)-.1;cyl(x,z,y+h*.33,.17,h*.66,0xe6e2d8,0,0,'gammal');cyl(x+.05,z+.05,y+h*.76,.09,h*.36,0xd8d3c6,0,0,'gammal');cyl(x,z,y+h*.46,.2,h*.92,0xe6e2d8,0,0,'bjork');for(let i=0;i<7;i++)b(x+.16,z,y+.5+i*h*.08,.04,.09,.2,0x3a3733,0,0,i*1.7,'gammal');solid(x,z,.45,.45)
   for(let i=0;i<120;i++){const t=(i+.5)/120,v=i*2.4,q=h*(.24+.75*t),R=h*.33*Math.sqrt(max(0,1-((t-.36)/.68)**2))*Math.sqrt(((i*7)%10+.6)/10),u=x+cos(v)*R,w=z+sin(v)*R,D1=h*(.088-.028*t);if(i%6===0)balk([x,y+q+h*.05,z],[u,y+q,w],.045,0x8d8377);s(u,w,y+q-h*.02,D1,D1*(1.5+R/h*2),D1,[0xdcae3f,0xcd9c34,0xe4bc55,0xc4902f,0xb3a645][i%5],'gammal');if(i%3===1)s(x+(u-x)*.85,z+(w-z)*.85,y+q-h*.03,D1*1.9,D1*2.7,D1*1.9,[0xdcae3f,0xcd9c34,0xe4bc55,0xc4902f,0xb3a645][i%5],'lov')}}
  bjork(43.6,-437,12.5);for(const [t,w,q] of [[.44,.4,.42],[.68,.3,.4]])s(43.6,-437,Y(43.6,-437)+12.5*t,12.5*w,12.5*q,12.5*w,0xc2952f,'lov')
  const buske=(...q)=>HOPP.fri(q[0],q[1])||K.kross('buske',q[0],q[1],()=>buske0(...q),{r:q[2]*.55})
  const buske0=(x,z,d,c,h=.85)=>{const y=Y(x,z);s(x,z,y+d*h*.42,d,d*h,d,c,'par');s(x+d*.2,z-d*.12,y+d*h*.6,d*.65,d*h*.62,d*.65,c+0x0a0a04,'par')}
  const GUL=0xb98a2c,BRUN=0x8a5228,GRON=0x5f7434,VIN=0x7a3f30
  for(const [x,z,d,c] of [[33.6,-463.6,1.9,GUL],[36.6,-459.8,1.7,GUL],[41.4,-460.2,.9,BRUN],[29.4,-455.6,2.1,BRUN],[28.2,-452,2,VIN],[27,-449,2.1,BRUN],[25.6,-446.4,2,GRON],[27.8,-446,1.8,GUL],[45.2,-425.4,1.9,0x3f5130],[38,-390.6,1.9,VIN],[36.2,-390.4,1.6,VIN],[41,-384,1.2,GRON]])buske(x,z,d,c)
  for(const [x,z] of [[44.5,-383.6],[46,-377],[44.8,-372.2],[46,-367]]){const y=Y(x,z);cyl(x,z,y+.9,.07,1.8,0x5b4636);s(x,z,y+2.3,1.7,1.5,1.7,GRON,'par');s(x+.3,z,y+2.7,1.1,1,1.1,GUL,'par');solid(x,z,.3,.3)}
  for(let i=0;i<34;i++){const t=i/33,x=-10+t*49,z=-347.6-t*3.4-sin(t*3)*1.4-(i%2)*1.2;buske(x,z,1.7+(i%3)*.25,[VIN,BRUN,0x6a3a2c,GRON][i%4],.7)}
  // buskarna längs husen mot gräsmattan (flygbilden)
  for(const [x,z,d,c] of [[33,-425.5,1.7,GRON],[35.6,-419.5,1.5,VIN],[40.6,-409.5,1.6,GRON],[42,-405.5,1.5,GUL],[43.4,-399.6,1.6,GRON],[42.6,-394.6,1.7,VIN],[34.6,-437,1.4,GRON],[29.8,-441.6,1.6,GRON],[26.6,-443.4,1.5,VIN],[37.8,-368.6,1.6,GRON],[35.6,-361.4,1.7,VIN],[40.4,-379,1.4,GUL],[50.8,-450.6,.8,BRUN],[52.2,-398.2,1.1,GRON],[53.4,-392.6,1,GUL]])if(Y(x,z)>.4)buske(x,z,d,c)
  // den ovala rabatten sydväst om husen, med klippt häck runt om och låga buskar i mitten
  for(let i=0;i<30;i++){const t=i/30*2*PI,f=cos(t)*8.4,q=sin(t)*4,a=.75,x=-32.6+cos(a)*f-sin(a)*q,z=-371.5+sin(a)*f+cos(a)*q;if(x>-41)buske(x,z,1.35,i%4?0x4f6b34:GRON,.72)}
  for(let i=0;i<16;i++){const t=i*2.4,R=Math.sqrt((i+.5)/16),f=cos(t)*R*6.6,q=sin(t)*R*2.7,a=.75;buske(-32.6+cos(a)*f-sin(a)*q,-371.5+sin(a)*f+cos(a)*q,1.3,[VIN,0x6a3a2c,BRUN][i%3],.6)}
  // häcken i kurvan vid husets norra gavel
  for(let i=0;i<12;i++){const t=i/11,x=2+t*13.5,z=-471.6+t*4.2+sin(t*3.1)*1.1;buske(x,z,1.8,[GRON,0x7b8238,0x6a7a35,BRUN][i%4],.7)}
  // stenblocket vid norra stranden
  for(const [x,z,w,h,d,c] of [[25.6,-482.4,3.4,3,2.8,0x8f7a70],[27.2,-481.6,2.4,2,2.2,0x7d6b64],[24.3,-483.6,2.2,2.2,2.4,0x9b867a]])s(x,z,Y(x,z)+h*.3,w,h,d,c);solid(25.8,-482.4,3.6,2.8)

  // ---- lyktstolpar, skylt, livbojar, bänkar
  const lykta=(...q)=>K.kross('lykta',q[0],q[1],()=>lykta0(...q))
  const lykta0=(x,z,a)=>{const Q=plats(x,z,a);Q.cyl(0,0,.6,.085,1.2,0x9aa4aa);Q.cyl(0,0,2.75,.05,4,0xa3adb3);Q.b(.42,0,4.72,1.05,.1,.2,0xb3bcc1);Q.b(.5,0,4.66,.7,.03,.15,0xfff0cc);Q.solid(0,0,.2,.2)}
  for(const [x,z,a] of [[12.2,-475.4,1.2],[23.4,-468.4,1],[33.8,-459.9,.8],[42.2,-452.6,.4],[48.6,-434.2,3.3],[53.2,-413.5,3.1],[51.2,-391,3.1],[46,-388,-1.4]])lykta(x,z,a)
  K.kross('skylt',19.4,-473.6,()=>{const Q=plats(19.4,-473.6,-2.2);Q.b(0,0,1,.07,2,.07,0x8f979c);Q.b(0,0,1.95,.78,.44,.04,0xe8c62f);Q.sign('Privat område',0,.03,1.95,.74,.3,0,'#e8c62f','#1b1d21');Q.sign('Privat område',0,-.03,1.95,.74,.3,2,'#e8c62f','#1b1d21');Q.solid(0,0,.15,.15)})
  const livboj=(x,z,a)=>{const Q=plats(x,z,a);Q.b(0,0,.75,.09,1.5,.09,VIT);Q.b(0,.05,1.45,.5,.75,.03,VIT);for(let i=0;i<12;i++){const t=i*PI/6;Q.b(cos(t)*.29,.1,1.45+sin(t)*.29,.14,.17,.1,i%3?0xe0532d:VIT,0,t+PI/2)}Q.solid(0,0,.2,.2)}
  livboj(29.5,-473.5,-.6);livboj(54,-408.6,-1.5);livboj(57.4,-428.6,-1.2)
  const bank=(x,z,a)=>{const Q=plats(x,z,a);for(const k of [-.75,.75]){Q.b(k,0,.22,.08,.44,.42,0x4a4f54);Q.b(k,-.22,.66,.07,.5,.06,0x4a4f54)}for(let j=-1;j<2;j++)Q.b(0,j*.15,.46,1.9,.05,.13,BANK);for(const h of [.66,.84])Q.b(0,-.25,h,1.9,.13,.05,BANK);Q.solid(0,0,1.9,.55)}
  bank(47.6,-425,-1.45);bank(37.6,-461.6,-.7);bank(47.4,-404.5,-1.55);bank(17.6,-465.4,-1.1)
  // anslagstavlan och bommen vid norra bryggan
  {const Q=plats(41,-455.6,-1);for(const k of [-.5,.5])Q.b(k,0,.95,.07,1.9,.07,0x9aa4aa);Q.b(0,0,1.45,1.15,1.05,.07,VIT);Q.sign('Stensjöpärlans båtbrygga',0,.045,1.75,1,.2,0,'#f4f3ee','#26343f');Q.sign('Stensjöpärlans båtbrygga',0,-.045,1.75,1,.2,2,'#f4f3ee','#26343f');Q.solid(0,0,1.2,.2)}
 })
}
