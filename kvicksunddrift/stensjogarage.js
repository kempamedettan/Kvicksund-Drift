// Oskar 0.199: garagen, parkeringen och grönskan utanför Stensjöpärlan efter fyra bilder från Street View och flygbilden.
// Tre röda garagelängor med tegelpannor och solceller (hus 16, 17 och 18 i D.houses), rött spjälstaket mellan dem, gatan längs
// Riksväg 56 med trottoar, parkeringen, planteringen med stenarna, tallarna, häckarna, masten och skyltarna. Inga bilar ritas här.
// Punkterna är avlästa ur flygbilden, som är inpassad mot bryggorna och husen (felet är ungefär en meter).
import {HOPP} from './stensjohopp.js'   // William 0.226
import {stall} from './parkerade.js'
import {heightAt} from './terrain.js'
const {cos,sin,abs,max,min,hypot,PI,atan2,round,sqrt}=Math
const VIT=0xf1f0ea,ROD=0x8e3028,ROD2=0x74251f,LIST=0xa43c2d,TEGEL=0x5b4338,TEGEL2=0x4a362d,SOL=0x2d394d,SOL2=0x9aa7b6,STAL=0x8f999f,KANT=0xa39f98
const GATA=0x67666a,GANG=0x5e5e61,YTA=0x646569,LINJE=0xdedbd2,TORRT=0x9c9a58,GRAS=0x6f9a48,STIG=0x96897f
const LOV=[0x44682f,0x527a38,0x3a5b2a,0x5f8741],BARR=[0x2c4a2e,0x365636,0x274228,0x40623c]
// [plats i D.houses, x, z, riktningen (f mot söder, r mot väster), längd och bredd över taket, portarna från söder: [mitten, bredden]]
const HUS=[
 [16,-51.8,-401.74,1.29,13.26,7.48,[[4.75,2.45],[2,2.45],[-.75,2.45],[-3.95,1.25]]],
 [17,-58.58,-435.37,1.44,15.04,7.26,[[5.6,2.45],[2.85,2.45],[.1,2.45],[-2.65,2.45],[-5.55,1.25]]],
 [18,-65.74,-471.63,1.4516,12.46,7.42,[[4.45,2.3],[1.85,2.3],[-.95,2.7],[-3.9,1.3]]]]
// parkeringens östra kant (häcken står utanför), från norr till söder
const OST=[[-50.4,-481],[-50,-476],[-48.9,-468],[-47.4,-458],[-45,-447],[-42.3,-433],[-40.9,-420.2],[-40,-414.6],[-38.9,-407],[-37.2,-402.5]]
const YTAN=[[-61.4,-482.6],[-57.4,-482.6],...OST,[-42.1,-399],[-48,-397.2],[-50.2,-396],[-56.7,-406.9],[-60.7,-427.8],[-62.6,-442.1],[-68.2,-465.4],[-69.2,-478.6],[-61.6,-478.6]]
// gatan mellan garagen och Riksväg 56: västra och östra kanten
const VAST=[[-80.4,-488.9],[-78.4,-486],[-77.3,-479],[-76.2,-470],[-74.8,-462],[-72.6,-450],[-70.4,-440],[-69.6,-426.5],[-68.8,-420],[-65.4,-410.5],[-62.3,-402],[-59,-393],[-56,-385],[-53,-376.6],[-50.7,-372.3]]
const TROTT=[[-70.2,-490.6],[-70.9,-487],[-70.9,-479],[-69.8,-465.2],[-64.2,-442],[-62.3,-427.6],[-58.3,-406.6],[-54.8,-394.4],[-52.4,-388],[-50.6,-381],[-48.2,-373.2]]
const HACK=.75

const langs=(p,d)=>{let s=0;for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[X,Z]=p[i],l=hypot(X-x,Z-z);if(d<=s+l||i===p.length-1){const t=(d-s)/l,a=atan2(Z-z,X-x);return [x+(X-x)*t,z+(Z-z)*t,a]}s+=l}}
const langd=p=>p.slice(1).reduce((s,q,i)=>s+hypot(q[0]-p[i][0],q[1]-p[i][1]),0)
const inne=(x,z,p)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
const PL=[[-57.2,-481.9],[-57.2,-486.6],[-56.4,-487.7],[-54,-487.6],[-51.6,-486.8],[-50,-484.8],[-49.9,-481.9]]   // planteringen med stenarna
const REMSA=[[-61.6,-481.2],[-61.4,-487.6],[-62.2,-489],[-63.4,-489.1],[-64.2,-488],[-64.3,-481.2]]   // gräset bredvid platserna vid gaveln
const FICKA=[[-50.4,-487.6],[-48.9,-485],[-45.3,-477.3],[-39,-472.2],[-33,-467.5],[-29.6,-466.2],[-23.4,-466],[-30.3,-474.3],[-37,-480.2],[-42.5,-483.8]]   // platserna längs Kvicksundsstigen
const NORR=[[[-70.4,-496.4],[-70,-502.6],[-58.4,-502.2],[-57.4,-498.6],[-51.5,-497.8],[-47,-497.3],[-43,-496.4],[-41.4,-492.2],[-42.7,-489],[-50,-492.9],[-57.5,-495],[-68.5,-496.2]],[[-40.2,-487.3],[-38.5,-488.5],[-35.8,-488.3],[-32.4,-487.4],[-31,-483.2],[-32.8,-481.1],[-37,-484.9]]]   // asfalten norr om korsningen
const O=[[-91.9,-484.6],[-88.4,-487],[-82.4,-488.6],[-79.6,-487.9],...VAST.slice(1,10)]

// det gamla som kartan har på platsen: villorna, tomterna, häckarna och vägräcket. Körs före world.js
function rensa(D){
 for(const [i,x,z] of [...HUS,[2060,-39.82,-405.22]]){const h=D.houses[i];if(h&&hypot(h[0]-x,h[1]-z)<.6){h.gone=true;h.hem=i!==2060}}
 for(const p of D.yards)if([[-55.8,-386.4],[-64.6,-419.9],[-66.4,-449],[-70.8,-457.7],[-58.1,-465.1]].some(([x,z])=>hypot(p[0][0]-x,p[0][1]-z)<.3)){p.utan=true;const [x,z]=p[0];p.forEach((q,i)=>{q[0]=x+(i%2)*.02;q[1]=z+(i>1?.02:0)})}
 for(const e of D.entries)if([[-55,-435.8],[-62,-472.1]].some(([x,z])=>hypot(e[0][0]-x,e[0][1]-z)<.3))e.gone=true
 const plan=D.plots.find(([p])=>hypot(p[0][0]+46.8,p[0][1]+485)<.3);if(plan){plan[0]=YTAN;plan[1]=YTA}
 const infart=D.roads[36];if(infart&&hypot(infart[0][0][0]+57.1,infart[0][0][1]+492.1)<.3){infart[0]=[infart[0][0],[-58.9,-486],[-59.2,-482]]}
 D.fillets=D.fillets.filter(([p])=>!(hypot(p[0][0]+65.2,p[0][1]+489.6)<.3||hypot(p[0][0]+54,p[0][1]+488.6)<.3||hypot(p[0][0]+80.8,p[0][1]+488.1)<.3))
 D.fences=D.fences.filter(([a])=>hypot(a[0]+27.9,a[1]+482.55)>.3)
 const ost=([x,z])=>x>-84&&x<-64&&z<-411&&z>-476&&x>-58.3+(z+369.7)*.3615   // räcket slutar där gräset börjar
 D.rails=D.rails.filter(r=>!(r[2]===351&&ost(r[0])&&ost(r[1])))
 const ort=D.towns.find(t=>t[3]==='Nyckelön'&&hypot(t[0]+69.1,t[1]+427.54)<.3);if(ort){ort[0]=-86.8;ort[1]=-483.4}   // den blå skylten står vid korsningen på bilden, inte mitt i gatan
 const c=D.cycles[8];if(c&&hypot(c[0][0][0]+75.3,c[0][0][1]+494.5)<.3)c.egen=true   // cyklisterna är kvar, men gatan ritas här
 const forr=D.noTree,fri=(x,z)=>x>-94&&x<-28&&z>-505&&z<-376&&x>-58.3+(z+369.7)*.3615;D.trees=D.trees.filter(([x,z])=>!fri(x,z));D.noTree=(x,z)=>!!forr?.(x,z)||fri(x,z)
 const lf=D.utanLykta;D.utanLykta=(x,z)=>!!lf?.(x,z)||x>-86&&x<-66&&z>-470&&z<-405   // här står fackverksmasten i stället
 D.parks.push(...NORR,YTAN,[...VAST,...TROTT.slice().reverse()],FICKA)   // asfalt att köra på, och på kartan
}

export function garagen(D,K){
 rensa(D)
 const Y=(x,z)=>heightAt(D,x,z),plats=(x,z,a=0,y=Y(x,z))=>K.site(x,z,a,y,D)
 // ---------------------------------------------------------------- marken
 const band=(p,q,y,c)=>{for(let i=1;i<p.length;i++)K.area([p[i-1],p[i],q[i],q[i-1]],y,c)}
 const jamn=(p,n)=>{const l=langd(p);return Array.from({length:n+1},(_,i)=>langs(p,l*i/n).slice(0,2))}
 K.area(O,.03,TORRT)
 band(jamn(VAST,40),jamn(TROTT,40),.06,GATA)
 K.area([[-80.4,-488.9],[-83,-490.6],[-75.3,-494.5],[-68,-491.9],[-70.2,-490.6]],.058,GATA)
 for(const p of NORR)K.area(p,.056,YTA)
 K.area(YTAN,.055,YTA);K.area(FICKA,.052,YTA)
 K.area([[-70.9,-487],[-70.2,-490.4],[-63,-490.4],[-57,-489.4],[-57,-482.4],[-61.4,-477.6],[-70.5,-477.6]],.056,YTA)
 {const inre=[[-69.4,-487],[-69.2,-479],[-68.1,-465.2],[-62.5,-442],[-60.6,-427.6],[-56.6,-406.6],[-53.1,-394.4]];band(TROTT.slice(1,8),inre,.066,GANG)}
 K.area([[-62,-490.8],[-57.1,-490.3],[-50.9,-488.8],[-49.3,-486],[-50.2,-484],[-57.6,-484]],.0565,YTA);K.area(PL,.07,GRAS);K.area(REMSA,.07,GRAS)
 const stig=(p,w,c=STIG)=>{for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[X,Z]=p[i],l=hypot(X-x,Z-z),u=-(Z-z)/l*w/2,v=(X-x)/l*w/2;K.area([[x+u,z+v],[X+u,Z+v],[X-u,Z-v],[x-u,z-v]],.05,c)}}
 stig([[-47.6,-457.6],[-41,-458.6],[-33.8,-460]],1.3);stig([[-38.4,-401.6],[-36.2,-403.4],[-35.6,-407],[-35.6,-414.2],[-30,-416]],1.5)
 stig([[-50,-394.8],[-44,-398],[-40.4,-397.2],[-38,-393.4],[-33.4,-390.4],[-28.6,-390.8],[-25.4,-393]],1.9)
 {const flack=(x,z,a,l,w,c)=>{const n=9;K.area(Array.from({length:n},(_,i)=>{const v=i/n*2*PI,k=.75+.25*sin(i*2.3+x),f=cos(v)*l/2*k,r=sin(v)*w/2*k;return [x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r]}),.072,c)}
  for(const [x,z,a,l,w,c] of [[-73.2,-484.4,1.7,2.6,.5,0x4d3f3d],[-73.6,-481.2,1.5,1.9,.55,0x4a3836],[-72.6,-487,1.9,2.4,.28,0x515053],[-73,-478.6,1.65,3.2,.2,0x505053],[-71.4,-466.6,1.5,2.7,1,0x573f3a],[-73.4,-470.8,1.4,2,.24,0x515053],[-67.8,-447,1.45,3.4,.22,0x515053],[-66.4,-431,1.5,2.2,.8,0x4f4442],[-65.2,-418,1.3,3,.24,0x515053],[-62.4,-486.4,.4,2.6,.2,0x505053]])flack(x,z,a,l,w,c)}
 // parkeringsrutornas linjer (inte i D.paint, där parkerade.js ställer bilar)
 const linje=(x,z,a,l)=>{const u=-sin(a)*.05,v=cos(a)*.05,X=x+cos(a)*l,Z=z+sin(a)*l;K.area([[x+u,z+v],[X+u,Z+v],[X-u,Z-v],[x-u,z-v]],.074,LINJE)}
 for(let d=1.6,l=langd(OST);d<l-2;d+=2.5){const [x,z,a]=langs(OST,d);linje(x+cos(a+PI/2)*.1,z+sin(a+PI/2)*.1,a+PI/2,4.7)}
 for(const p of [[[-67.6,-464.6],[-63.1,-443.4]],[[-60.1,-427],[-57,-408.2]]])for(let d=.4,l=langd(p);d<l;d+=2.5){const [x,z,a]=langs(p,d);linje(x+cos(a-PI/2)*.5,z+sin(a-PI/2)*.5,a-PI/2,4.6)}
 {const p=[[-45.3,-477.3],[-39,-472.2],[-33,-467.5]];for(let d=.2;d<langd(p);d+=2.55){const [x,z,a]=langs(p,d);linje(x,z,a-PI/2-.12,4.9)}}
 // William 0.219: några parkerade bilar i rutorna. De går att köra, precis som de andra parkerade bilarna (parkerade.js)
 const bil=(x,z,a,l,n)=>stall(x+cos(a)*l,z+sin(a)*l,n%3===1?a+PI:a)
 for(const n of [1,2,4,7,8,11,13,16,17,20]){const d=1.6+2.5*n+1.25;if(d>langd(OST)-3)break;const [x,z,a]=langs(OST,d);bil(x,z,a+PI/2,2.5,n)}
 for(const [p,l] of [[[[-67.6,-464.6],[-63.1,-443.4]],[0,3,4,6]],[[[-60.1,-427],[-57,-408.2]],[1,2,5]]])for(const n of l){const [x,z,a]=langs(p,.4+2.5*n+1.25);bil(x,z,a-PI/2,2.7,n)}
 linje(-66.9,-488.9,PI/2,8.2);linje(-69.4,-488.9,PI/2,8.2)

 K.zon(-62,-440,480,()=>{
  const S=K.site(0,0,0,0,D),{b,s,cyl,quad,solid}=S
  const balk=(p,q,t,c,s)=>{const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],h=hypot(dx,dz),l=hypot(h,dy);b((p[0]+q[0])/2,(p[2]+q[2])/2,(p[1]+q[1])/2,l,t,t,c,0,atan2(dy,h),atan2(dz,dx),s)}
  let fro=11;const slump=()=>(fro=fro*16807%2147483647)/2147483647

  // ---------------------------------------------------------------- garagen
  for(const [nr,x,z,a,TL,TB,portar] of HUS){
   const L=TL-.8,B=TB-1.1,H=2.42,RI=1.85,[lo,hi]=K.span(D,x,z,a,L,B),Q=K.site(x,z,a,hi+.07,D),G=lo-hi-.35,h2=TB/2,TK=H-RI*(h2-B/2)/h2+.12   // TK: takfotens höjd, så att taket möter väggen
   const tak=r=>TK+RI*(1-abs(r)/h2),gav=r=>tak(r)-.06
   Q.b(0,0,G/2,L+.04,-G,B+.04,0x8d8a84);Q.b(0,0,H/2,L,H,B,ROD);D.fixtures.push([x,z,L,B,a,4.4])
   // stående panel med lockläkt, även på gavelspetsarna
   for(let f=-L/2+.14;f<L/2;f+=.27)Q.b(f,B/2+.012,H/2,.05,H,.03,ROD2)
   for(const k of [-1,1]){const n=round(B/.27);for(let i=0;i<=n;i++){const r=-B/2+B*i/n,t=gav(r);Q.b(k*(L/2+.012),r,t/2,.03,t,.05,ROD2)}
    Q.quad([[k*L/2,-B/2,H-.02],[k*L/2,B/2,H-.02],[k*L/2,B/2,gav(B/2)],[k*L/2,0,gav(0)]],ROD);Q.quad([[k*L/2,-B/2,H-.02],[k*L/2,0,gav(0)],[k*L/2,-B/2,gav(B/2)],[k*L/2,-B/2,H-.02]],ROD)
    for(const e of [-1,1])Q.b(k*(L/2+.02),e*(B/2+.02),H/2,.15,H,.15,ROD2)}
   // taket: bruna tegelpannor i rader, röda vindskivor med plåt, nock
   for(const e of [-1,1]){Q.quad([[-TL/2,e*h2,TK],[TL/2,e*h2,TK],[TL/2,0,TK+RI],[-TL/2,0,TK+RI]],TEGEL);Q.quad([[-TL/2,e*h2,TK-.1],[TL/2,e*h2,TK-.1],[TL/2,0,TK+RI-.1],[-TL/2,0,TK+RI-.1]],0x6d5a4c)
    for(let i=1;i<12;i++){const r=e*h2*i/12;Q.b(0,r,tak(r)+.02,TL-.1,.045,.07,i%2?TEGEL2:0x6a5044)}
    for(let f=-TL/2+.3;f<TL/2;f+=.3)Q.quad([[f-.03,e*h2,TK+.035],[f+.03,e*h2,TK+.035],[f+.03,e*h2*.62,tak(h2*.62)+.035],[f-.03,e*h2*.62,tak(h2*.62)+.035]],TEGEL2)
    for(const k of [-1,1]){const f=k*TL/2;Q.quad([[f,e*(h2+.04),TK-.2],[f,e*(h2+.04),TK+.07],[f,0,TK+RI+.09],[f,0,TK+RI-.18]],LIST);Q.quad([[f-k*.2,e*(h2+.04),TK+.07],[f,e*(h2+.04),TK+.07],[f,0,TK+RI+.09],[f-k*.2,0,TK+RI+.09]],LIST)}
    // vit hängränna med stuprör som viker in mot väggen
    Q.b(0,e*(h2+.06),TK-.04,TL-.1,.12,.13,VIT);Q.b(0,e*(h2-.02),TK-.13,TL-.2,.13,.03,ROD2)
    for(const k of nr===16?[-1,1]:[1]){const f=k*(L/2-.12),r0=e*(h2+.05),r1=e*(B/2+.09),p=(r,h)=>{const [u,v]=Q.P(f,r);return [u,Q.y0+h,v]};balk(p(r0,TK-.1),p(r1,TK-.55),.085,VIT);balk(p(r1,TK-.5),p(r1,.12),.085,VIT)}
    // solcellerna: två rader på den övre delen av taket
    {const n=round((TL-1.5)/1.12),w=n*1.12,r0=e*.22,r1=e*h2*.66,q=(f,r,o)=>[f,r,tak(r)+o];Q.quad([q(-w/2,r0,.1),q(w/2,r0,.1),q(w/2,r1,.1),q(-w/2,r1,.1)],SOL)
     for(let i=0;i<=n;i++){const f=-w/2+i*1.12;Q.quad([q(f-.022,r0,.122),q(f+.022,r0,.122),q(f+.022,r1,.122),q(f-.022,r1,.122)],SOL2)}
     for(const t of [0,.5,1]){const r=r0+(r1-r0)*t;Q.quad([q(-w/2,r-.018,.122),q(w/2,r-.018,.122),q(w/2,r+.018,.122),q(-w/2,r+.018,.122)],SOL2)}
     Q.quad([q(-w/2,r1,.1),q(w/2,r1,.1),q(w/2,r1,.01),q(-w/2,r1,.01)],0x3a424e)}}
   Q.b(0,0,TK+RI+.05,TL-.06,.11,.24,TEGEL2)
   // de vita portarna mot parkeringen, med röda stolpar mellan
   for(const [f,w] of portar){const smal=w<1.5,h=smal?2.02:2.1;Q.b(f,-B/2-.015,h/2+.02,w,h,.05,VIT);Q.b(f,-B/2-.03,h+.08,w+.16,.12,.07,ROD2);for(const k of [-1,1])Q.b(f+k*(w/2+.06),-B/2-.03,h/2,.12,h,.08,ROD2)
    if(!smal){for(let y=.42;y<h;y+=.42)Q.b(f,-B/2-.045,y,w-.04,.02,.01,0xcfcdc6);Q.b(f,-B/2-.05,.78,.16,.05,.03,0x3c4044)}else{Q.b(f+.42,-B/2-.05,1,.05,.14,.04,0x3c4044)}}
   for(let f=-L/2+.14;f<L/2;f+=.27)if(!portar.some(([p,w])=>abs(f-p)<w/2+.12))Q.b(f,-B/2-.012,H/2,.05,H,.03,ROD2)
   // strålkastarna vid hörnen
   Q.b(-L/2-.07,-B/2+.25,2.12,.12,.2,.16,VIT);Q.b(-L/2+.25,B/2+.07,2.12,.16,.2,.12,VIT)
   if(nr===18){   // emblemet med segelbåten, klotlampan och papperskorgen på norra gaveln
    const f=-L/2-.075,r0=-.55,y0=2.28,w=.66,h=.92,p=(r,y,o=0)=>[f-o,r0+r*w,y0+y*h]
    Q.quad([p(-1.09,0,-.02),p(0,1.09,-.02),p(1.09,0,-.02),p(0,-1.09,-.02)],VIT)
    Q.quad([p(-1,0),p(0,1),p(1,0),p(0,-.0)],0xa9c8e6);Q.quad([p(-1,0),p(0,0),p(1,0),p(0,-1)],0x1f4c9a)
    Q.quad([p(.04,.8,.012),p(.04,-.12,.012),p(.5,-.12,.012),p(.3,.3,.012)],0xffffff);Q.quad([p(-.04,.62,.012),p(-.04,-.12,.012),p(-.44,-.12,.012),p(-.22,.2,.012)],0xffffff);Q.quad([p(-.52,-.17,.012),p(.56,-.17,.012),p(.4,-.3,.012),p(-.4,-.3,.012)],0xffffff)
    for(const [y,l] of [[-.42,.5],[-.56,.36],[-.7,.22]])for(let i=-2;i<2;i++)Q.quad([p(i*l/2,y,.012),p((i+.5)*l/2,y+.05,.012),p((i+1)*l/2,y,.012),p((i+.5)*l/2,y-.03,.012)],0xffffff)
    Q.b(f+.03,.35,2.42,.05,.05,.6,VIT);Q.b(f-.12,.64,2.42,.3,.05,.05,VIT);Q.b(f-.26,.64,2.32,.05,.2,.05,VIT);Q.s(f-.26,.64,2.12,.27,.27,.27,0xf3ead2)
    Q.b(-L/2-.3,B/2-.45,.26,.36,.56,.36,0x8f918f);Q.solid(-L/2-.3,B/2-.45,.36,.36)}
  }

  // ---------------------------------------------------------------- det röda spjälstaketet mellan garagen
  for(const [p,q] of [[[-68.15,-465.3],[-62.7,-442.2]],[[-60.75,-427.7],[-56.8,-407]]]){
   const l=hypot(q[0]-p[0],q[1]-p[1]),a=atan2(q[1]-p[1],q[0]-p[0]),n=round(l/2.3)
   for(let i=0;i<n;i++){const t=(i+.5)/n,m=l/n,Q=plats(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,a),k=round(m/.175);D.fixtures.push([...Q.P(0,0),m+.05,.16,a,1.5])
    for(const y of [.38,1.08])Q.b(0,-.05,y,m+.02,.1,.05,ROD2);Q.b(-m/2,-.09,.66,.1,1.32,.1,ROD2)
    for(let j=0;j<k;j++)Q.b(-m/2+m*(j+.5)/k,0,.74,.115,1.26+(j%2)*.015,.03,j%5===2?0x96302a:0x9d352c)}}

  // ---------------------------------------------------------------- kantsten
  const kantsten=(p,h=.11,w=.16)=>{for(let j=1;j<p.length;j++){const q=[p[j-1],p[j]],l=langd(q),n=max(1,round(l/1.6));for(let i=0;i<n;i++){const [x,z,a]=langs(q,l*(i+.5)/n);b(x,z,Y(x,z)+h/2-.02,l/n+(n>1?.02:.06),h+.1,w,i%3?KANT:0x96928b,0,0,a)}}}
  kantsten(TROTT.slice(0,8));kantsten([...PL,PL[0]]);kantsten([...REMSA,REMSA[0]]);kantsten(OST.slice(1).map(([x,z])=>[x+.08,z]));kantsten([[-37.2,-402.5],[-42.1,-399],[-48,-397.2]]);kantsten(FICKA.slice(0,6))

  // ---------------------------------------------------------------- träden
  // gamla tallar: grova krokiga stammar, gles och bred krona i flera våningar
  const tall=(x,z,h,v0,lag=.3)=>{const y=Y(x,z)-.15,r=.013*h+.05,lx=cos(v0)*h*.035,lz=sin(v0)*h*.035;balk([x,y,z],[x+lx*.5,y+h*.5,z+lz*.5],r*2,0x5d4a3e,'gammal');balk([x+lx*.5,y+h*.48,z+lz*.5],[x+lx,y+h*.94,z+lz],r*1.4,0x99613d,'gammal');cyl(x+lx*.2,z+lz*.2,y+h*.47,r*1.25,h*.95,0x6a5546,0,0,'tall');solid(x,z,r*2.8,r*2.8)
   const n=24;for(let i=0;i<n;i++){const t=i/(n-1),v=v0+i*2.4+slump()*.6,q=h*(lag+(.98-lag)*t+slump()*.03),R=h*(.29-.23*t*t)*[1,.55,.85,.35][i%4]*(.8+slump()*.35),e=lx*q/h,g=lz*q/h,u=x+e+cos(v)*R,w=z+g+sin(v)*R,d=h*(.115-.03*t)
    if(i%2===0&&i<n-3)balk([x+e,y+q-h*.06,z+g],[u,y+q,w],.09,0x6d4c38)
    s(u,w,y+q,d*1.8,d*.95,d*1.8,BARR[i%4]+0x0c100a,'barr')   // Oskar 0.249
    for(let j=0;j<4;j++){const a=v+j*1.7+slump(),o=j?d*(.55+slump()*.45):0,m=d*(j?.75+slump()*.45:1.25);s(u+cos(a)*o,w+sin(a)*o,y+q+(slump()-.35)*d*.55,m*1.1,m*.72,m,BARR[(i+j)%4],'gammal')}}}
  for(const p of [[-83.4,-483.6,12.5,.4,.26],[-88.1,-481.8,12,2,.32],[-80.4,-480.4,13.5,1,.24],[-85,-477.8,14,3.4,.36],[-80.6,-474.6,13,5,.3],[-83.6,-471.8,13.5,2.6,.34],[-79.2,-469.2,12,.2,.28],[-81.2,-465.6,11,4.2,.3]])tall(...p)
  // breda, täta lövträd (oxlar och lönnar)
  const lov=(x,z,h,W,C=LOV,n=58)=>{const y=Y(x,z)-.1,st=h*.27;cyl(x,z,y+st*.6,.02*h+.05,st*1.3,0x54463a,0,0,'gammal');cyl(x,z,y,h*.52,h*1.04,0x6b5746,0,0,'stam');solid(x,z,.5,.5)
   for(let i=0;i<5;i++){const v=i*1.257+x;balk([x,y+st*.95,z],[x+cos(v)*W*.26,y+h*.55,z+sin(v)*W*.26],.12,0x54463a,'gammal')}
   s(x,z,y+h*.62,W*.82,h*.6,W*.82,C[1],'lov');s(x,z,y+h*.58,W*.52,h*.42,W*.52,C[2],'gammal')
   const m=9;for(let i=0;i<m;i++){const topp=i>6,v=i*(topp?PI:2*PI/7)+z,R=W*(topp?.12:.3+slump()*.06),cx=x+cos(v)*R,cz=z+sin(v)*R,cy=y+h*(topp?.83:.46+(i%3)*.12+slump()*.04),D1=W*(topp?.36:.4)
    s(cx,cz,cy,D1*1.28,D1*1.12,D1*1.28,C[i%C.length],'lov')
    s(cx,cz,cy,D1*.8,D1*.7,D1*.8,C[2],'gammal');for(let j=0;j<n/m*2.7;j++){const t=(j+.5)/(n/m*2.7),k=1-2*t,u=j*2.4+i,q=sqrt(1-k*k)*D1*.46*(.85+slump()*.35),d=D1*(.24+slump()*.2);s(cx+cos(u)*q,cz+sin(u)*q,cy+k*D1*.42,d,d*.78,d*.95,C[(i+j*3+(k>.1?1:0))%C.length],'gammal')}}}
  const OXEL=[0x4b6a35,0x5d7440,0x3c5a2c,0x7a7a45]
  lov(-54.6,-484.8,7.4,5.6,OXEL);lov(-51,-483.4,7.2,5.8);lov(-44.4,-471.4,7.6,6.8,[0x5a8a35,0x6b9a3f,0x4a752e,0x7aa648])
  lov(-72.3,-437.2,6.2,4.4,[0x5f9438,0x6fa544,0x4d7d30,0x7fb24f],44);lov(-37.4,-408.8,5.8,3.6);lov(-37.7,-412.8,5.4,3.4);lov(-27.2,-464.4,5,3.8)
  lov(-38.8,-495.8,8,6.6,[0x5a8a35,0x6b9a3f,0x4a752e,0x7aa648]);lov(-34.4,-492.2,6.4,4.8);lov(-24.8,-482.6,5.6,4.4)
  const buske=(...q)=>K.kross('buske',q[0],q[1],()=>buske0(...q),{r:q[2]*.55})
  const buske0=(x,z,d,c,h=.8)=>{const y=Y(x,z);s(x,z,y+d*h*.4,d,d*h,d,c,'par');s(x+d*.24,z-d*.16,y+d*h*.58,d*.66,d*h*.62,d*.66,c+0x0a0c04,'par');s(x-d*.22,z+d*.2,y+d*h*.5,d*.6,d*h*.6,d*.6,c-0x060804,'par')}
  for(const [x,z,d] of [[-36,-396.4,1.9],[-33.6,-394.6,1.8]])if(!HOPP.fri(x,z))buske(x,z,d,0x3f5f2c,.95)
  // sly och buskar under tallarna, tätast mot gatan
  for(let i=0;i<46;i++){const t=(i+.5)/46,z=-486.4+t*24,k=VAST.findIndex(p=>p[1]>z),[a,c]=[VAST[k-1],VAST[k]],xo=a[0]+(c[0]-a[0])*(z-a[1])/(c[1]-a[1]),x=xo-1.5-(i*37%10)*.62;buske(x,z,1.2+(i*13%7)*.2,LOV[i%4],.72+(i%3)*.16)}
  for(const [x,z,d] of [[-49.4,-390.8,1.8],[-48.4,-388.2,2],[-48.9,-385,1.7],[-47.4,-382.4,1.9],[-46.9,-379.4,1.6]])buske(x,z,d,d>1.8?0x4a5e31:0x66583a,.75)

  // ---------------------------------------------------------------- häckarna: lummiga och ojämna, med luckor för gångarna
  const ut=OST.map(([x,z],i)=>{const [a,c]=OST[max(0,i-1)],[e,f]=OST[min(OST.length-1,i+1)],l=hypot(e-a,f-c);return [x+(f-c)/l*HACK,z-(e-a)/l*HACK]}),HL=langd(ut)
  for(let d=5.4;d<HL-1;d+=.62){const [x,z,a]=langs(ut,d);if(abs(z+457.7)<1.5||z>-417.4)continue
   const brun=z>-466&&z<-461||z>-437&&z<-433,h=brun?.85:1.05+.12*sin(d*1.7)+.06*sin(d*4.1),y=Y(x,z),c=brun?[0x6b6335,0x7a5f38,0x5c6a35][round(d*2)%3]:LOV[round(d*1.6)%4]
   s(x,z,y+h*.45,1.15,h*1.12,1.2,c,'par');s(x+cos(a)*.3+slump()*.3-.15,z+sin(a)*.3+slump()*.3-.15,y+h*.74,.72,h*.6,.78,brun?c:LOV[round(d*3)%4],'par');if(round(d/.62)%4===0)D.fixtures.push([x,z,2.55,1,a,1.2])}
  for(let d=0,p=[[-39.2,-404.6],[-36.4,-401.6]];d<=langd(p);d+=.7){const [x,z]=langs(p,d);if(!HOPP.fri(x+1,z))buske(x+1,z,1.1,LOV[round(d)%4],.8)}
  // motorvärmare: låga stolpar med vita lådor framför häcken och gräset
  const varmare=(x,z,a)=>{const Q=plats(x,z,a);Q.cyl(0,0,.5,.035,1,STAL);Q.b(0,0,1.02,.34,.26,.2,VIT);Q.b(0,0,1.17,.4,.04,.26,0xc9ccca)}
  for(let d=9;d<HL-14;d+=5){const [x,z,a]=langs(ut,d);if(abs(z+457.7)>1.6)varmare(x-.62*sin(a+PI)*-1,z,a)}
  {const p=[[-45.3,-477.3],[-39,-472.2],[-33,-467.5]];for(let d=1.4;d<langd(p);d+=5.1){const [x,z,a]=langs(p,d);varmare(x-sin(a)*.55,z+cos(a)*.55,a)}}

  // ---------------------------------------------------------------- planteringen vid infarten: stenblock och blommor
  for(const [x,z,w,h] of [[-56.7,-486.9,1.1,.8],[-55.5,-487.2,.85,.6],[-54.4,-487.1,1.05,.7],[-53,-486.9,1.2,.5],[-51.7,-486.3,.9,.75],[-50.6,-485.1,1.15,.7],[-56.8,-484.2,.9,.65],[-50.2,-483.1,.8,.6]]){const y=Y(x,z);s(x,z,y+h*.3,w,h,w*.78,[0x9a938b,0x857f79,0xa79f95][round(w*20)%3]);s(x+.16,z-.08,y+h*.42,w*.6,h*.7,w*.55,0xada69c)}
  for(let i=0;i<15;i++){const x=-56+i*.42,z=-482.6-(i%3)*.32;s(x,z,Y(x,z)+.4,.7,.75,.7,[0x4f7535,0x5d833c,0x456a30][i%3]);if(i>6)for(let j=0;j<3;j++)s(x+(j-1)*.2,z-.16,Y(x,z)+.7+j%2*.1,.2,.18,.2,[0xb062b4,0xc98bd0,0x9a4fa3][j])}

  // ---------------------------------------------------------------- det höga torra gräset mellan Riksväg 56 och gatan
  {const vag=z=>{const t=z>-460.7?(z+369.7)*.3615-58.3:-91.2+(z+460.7)*.3887;return t+7.2};let n=0
   for(let i=0;i<1300&&n<620;i++){const z=-487+slump()*103,k=VAST.findIndex(p=>p[1]>z);if(k<1)continue;const a=VAST[k-1],c=VAST[k],xo=a[0]+(c[0]-a[0])*(z-a[1])/(c[1]-a[1])-.25,xv=vag(z);if(xo-xv<.15)continue
    const x=xv+(xo-xv)*slump(),y=Y(x,z),h=.35+slump()*.55,v=slump()*3;n++
    for(let j=0;j<5;j++){const w=v+j*1.26,u=x+cos(w)*.13,q=z+sin(w)*.13,l=.05+slump()*.18,o=.028+slump()*.02,t=y+h*(.65+slump()*.5);quad([[u-sin(w)*o,q+cos(w)*o,y],[u+sin(w)*o,q-cos(w)*o,y],[u+cos(w)*l,q+sin(w)*l,t],[u+cos(w)*l,q+sin(w)*l,t]],[0xa79d5c,0x7f9449,0xb8ac6c,0x6d8a3e,0x8d9a50][(n+j)%5])}}}

  // ---------------------------------------------------------------- stolpar och skyltar
  const lykta=(...q)=>K.kross('lykta',q[0],q[1],()=>lykta0(...q))
  const lykta0=(x,z,a,skylt)=>{const Q=plats(x,z,a);Q.cyl(0,0,.55,.075,1.1,0x8b949b);Q.cyl(0,0,2.55,.048,4.1,0x98a1a8);Q.b(.28,0,4.6,.72,.09,.2,0x8b949b);Q.b(.34,0,4.54,.46,.03,.15,0xfff0cc);Q.solid(0,0,.2,.2)
   if(skylt){const V=plats(x,z,skylt);V.b(0,.07,2.35,.72,.44,.03,0xe9b51f);for(const [i,t] of ['Privat','område'].entries())V.sign(t,0,.095,2.44-i*.18,.56,.15,0,'#e9b51f','#1b1d21');V.b(0,.07,1.35,.14,.7,.1,0x2a2d30)}}
  lykta(-56.6,-485.4,2.2,PI+.35);lykta(-42.4,-472.9,-1.2,PI+.6);lykta(-48.1,-467.4,3,0);lykta(-44.2,-445,3,0);lykta(-39.8,-418.6,3,0);lykta(-49.8,-476.8,3,0)
  // fackverksmasten vid Riksväg 56
  {const x=-74.6,z=-434.2,y=Y(x,z),H=18,w=t=>.42-.2*t,c=0xa4adb2,v0=.35,P3=(i,h)=>{const t=h/H,v=v0+i*2.0944;return [x+cos(v)*w(t),y+h,z+sin(v)*w(t)]};b(x,z,y+.12,1.3,.4,1.3,0x9d9a94);solid(x,z,.9,.9)
   for(let i=0;i<3;i++){for(let h=0;h<H;h+=6)balk(P3(i,h),P3(i,h+6),.065,c);for(let h=.3,j=0;h<H-.9;h+=.95,j++){balk(P3(j%2?i:(i+1)%3,h),P3(j%2?(i+1)%3:i,h+.95),.032,c)}}
   balk([x,y+H-.1,z],[x-1.7,y+H+.35,z+.55],.09,c);b(x-2,z+.65,y+H+.42,.95,.16,.4,0xbcc4c8,0,0,-.32);b(x-2,z+.65,y+H+.33,.7,.03,.3,0xfff0cc,0,0,-.32);b(x+.4,z,y+6.6,.3,.42,.2,0xc9cfd2)}
  // gatuskylten på hörnet
  K.kross('skylt',-79.9,-487.2,()=>{const Q=plats(-79.9,-487.2,-.1);Q.cyl(0,0,1.35,.04,2.7,STAL);Q.b(0,0,2.55,1.5,.3,.04,0x2f4f3c);for(const k of [0,2]){const e=k?-1:1;Q.b(0,e*.024,2.55,1.44,.24,.01,0xf6f6f2);Q.sign('Kvicksundsvägen',0,e*.035,2.55,1.34,.2,k,'#f6f6f2','#17191c')};Q.solid(0,0,.15,.15)})
  // sopkärlet och planket vid Kvicksundsstigen
  {const Q=plats(-29.6,-488,.735);Q.b(0,0,.72,2.5,1.3,1.5,0x1f4a35);for(let f=-1.05;f<1.2;f+=.42)Q.b(f,.77,.7,.07,1.2,.05,0x173a29);Q.b(0,0,.06,2.2,.14,1.3,0x202325);Q.quad([[-1.3,-.82,1.62],[1.3,-.82,1.62],[1.3,.82,1.36],[-1.3,.82,1.36]],0x7a6a58);Q.b(0,-.76,1.46,2.5,.3,.06,0x1f4a35);Q.solid(0,0,2.5,1.5)
   const V=plats(-28,-484.7,.735);for(let y=.2;y<1.75;y+=.2)V.b(0,.2,y,3.4,.15,.04,(y*10|0)%4?0x6f5d4a:0x7d6a55);for(const f of [-1.7,0,1.7])V.b(f,.12,.95,.12,1.95,.12,0x8a7a66);V.solid(0,.2,3.4,.2)}
 })
}
