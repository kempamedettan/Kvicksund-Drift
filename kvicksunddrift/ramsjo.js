// William 0.175: Ramsjö gård efter satellitbilder: ridhuset man kan gå och köra in i, två stallar med sedumtak runt en innergård,
// skrittmaskinen, rundkorallen, ridbanan med hinder, rasthagarna med svarta staket, boningshuset, hästar och infarten.
// mark(D) körs i game.js (gårdsplanen planas ut), ramsjo(D,K) körs i platser.js.
import {heightAt} from './terrain.js'
const {PI,sin,cos,min,max,hypot,ceil,floor,abs,atan2}=Math
const Y=8.6,PLAN=[[50,-2014,150,-1934],[69,-1935,95,-1911],[149,-1963,172,-1946]],SVANG=16
const C0=[99,-1983.1],A0=-.0416

export function mark(D){
 const infart=D.roads[189]?.[0];if(infart&&hypot(infart[0][0]-120,infart[0][1]+2032)<2){infart[0][0]=103;infart[0][1]=-2050}   // grusvägen norrut går mellan hagarna, inte genom dem
 const forr=D.bank,pa=D.pabank
 const ut=(x,z)=>{let d=1e9;for(const [a,b,c,e] of PLAN){const u=max(a-x,x-c,0),v=z<b?(b-z)*.55:max(z-e,0);d=min(d,hypot(u,v))}return d}
 const nara=(x,z)=>x>25&&x<195&&z>-2050&&z<-1890
 D.bank=(x,z,y)=>{if(forr)y=forr(x,z,y);if(!nara(x,z))return y;const t=min(1,ut(x,z)/SVANG);return y+(Y-y)*(1-t*t*(3-2*t))}
 D.pabank=(x,z)=>!!pa?.(x,z)||nara(x,z)&&ut(x,z)<SVANG+3
}

const SVART=0x24262a,LIST=0x3a3d42,TEGEL=0xb5583c,TEGEL2=0x9f4a33,SAND=0xc6b48f,GRUS=0x9d988e,VIT=0xf2f0e8,ROD=0x8f2d25,GRAS=0x5d8a3c,HACK=0x3d6a33,TRA=0x8a6a45
// rasthagarna: mitt, bredd, djup. Alla är rundade rutor med sand och svart staket. Ett sista 1 = gräs i stället för sand
const HAGE=[[80,-2070.9,21,10],[80.5,-2056.3,20,10.5],[92.8,-2035.1,16.5,29],[122.4,-2045.9,16,11.5],[124.5,-2032.1,20,11],[128.2,-2020.6,17,9.6],[144.5,-2048.8,11,11],
 [147.4,-2034.6,13.5,15],[148.3,-2020,13.5,14],[149.6,-2002.8,8.4,14],[159.6,-2004.1,10,12],[171.7,-2005.4,12.5,12.5],[172,-2018.3,16.5,11.5],[73.6,-2039.6,7,7],
 [104,-2113,22,15,1],[109,-2096.6,20,14,1],[4.2,-2092,26,22,1],[192,-2062,34,28,1],[166,-2066,14,24,1]]
const FALLA=[[65,-2118],[71,-2115],[79,-2098],[83,-2083],[75,-2079],[60,-2085],[61,-2104]]   // stora sandhagen vid infarten norrifrån
const BANA=[[-4,-2145],[56,-2129.5],[49,-2102.5],[-17,-2121.5]]

export function ramsjo(D,K){
 const h=(x,z)=>heightAt(D,x,z)
 for(const q of D.houses)if([[98.1,-1986.1],[111.2,-1957.6],[122.3,-1948.3],[132.9,-1946.6],[137.3,-1934.1],[206.1,-2026.8],[200.7,-2033.3]].some(([x,z])=>abs(q[0]-x)<.6&&abs(q[1]-z)<.6))q.gone=true
 K.GLANTOR.push([[52,-2016],[60,-2126],[118,-2126],[214,-2084],[218,-2010],[180,-1990],[174,-1944],[150,-1930],[97,-1932],[96,-1908],[68,-1908],[50,-1935]],[[-24,-2150],[64,-2134],[64,-2098],[20,-2078],[-14,-2080]],[[34,-2026],[56,-2026],[56,-1984],[30,-1984]],[[146,-1927],[158,-1917],[184,-1931],[186,-1940],[176,-1962],[146,-1940]])
 const rund=([cx,cz,w,d])=>{const p=[];for(let i=0;i<20;i++){const t=i/20*PI*2,e=.62,c=cos(t),s=sin(t);p.push([cx+w/2*Math.sign(c)*abs(c)**e,cz+d/2*Math.sign(s)*abs(s)**e])}return p}
 // en yta med valfri form (sedd från mitten) som följer backen
 const yta=(p,c,lyft=.08)=>{const n=p.length,cx=p.reduce((s,q)=>s+q[0],0)/n,cz=p.reduce((s,q)=>s+q[1],0)/n,R=max(...p.map(q=>hypot(q[0]-cx,q[1]-cz))),m=max(2,ceil(R/2.5)),q=[]
  const w=[];for(let i=0;i<n;i++){const [a,b]=[p[i],p[(i+1)%n]],l=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/3));for(let j=0;j<l;j++)w.push([a[0]+(b[0]-a[0])*j/l,a[1]+(b[1]-a[1])*j/l])}
  p=w;const N=p.length,V=(i,k)=>{const [x,z]=p[i%N],X=cx+(x-cx)*k/m,Z=cz+(z-cz)*k/m;return [X,h(X,Z)+lyft,Z]}
  for(let k=0;k<m;k++)for(let i=0;i<N;i++){const a=V(i,k),b=V(i+1,k),d=V(i+1,k+1),e=V(i,k+1);q.push(...a,...d,...b,...a,...e,...d)}
  K.POLY.push([c,q])}
 const vid=(x,z,a=0,y=h(x,z))=>K.site(x,z,a,y,D)
 // svart trästaket: stolpar och tre slanor, öppet där "hal" säger det
 const staket=(p,{sluten=true,hojd=1.35,farg=SVART,hal=null,krock=true}={})=>{
  for(let i=0;i<p.length-(sluten?0:1);i++){const a=p[i],b=p[(i+1)%p.length],L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(L/2.6)),v=atan2(b[1]-a[1],b[0]-a[0])
   for(let j=0;j<n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n,X=a[0]+(b[0]-a[0])*(j+1)/n,Z=a[1]+(b[1]-a[1])*(j+1)/n,mx=(x+X)/2,mz=(z+Z)/2
    if(hal?.(mx,mz))continue
    const y=h(x,z),y2=h(X,Z),S=vid(mx,mz,v,(y+y2)/2),l=L/n,lut=atan2(y2-y,l)
    S.b(-l/2,0,(y-y2)/2+hojd/2,.13,hojd+.1,.13,farg);for(const k of [.35,.68,.97])S.b(0,0,hojd*k-.03,l/cos(lut)+.03,.12,.045,farg,0,lut)
    if(krock)D.fixtures.push([mx,mz,l+.05,.22,v,1.5])}}}
 // häst av klossar: lång mage, hals, huvud, man och svans. bete: huvudet nere i gräset
 const hast=(x,z,a,c,man,bete=false,y=h(x,z)+.08)=>{const S=vid(x,z,a,y),{b,s}=S
  s(0,0,1.22,1.75,.72,.62,c);s(-.5,0,1.27,.8,.74,.64,c);s(.55,0,1.25,.7,.76,.58,c)
  for(const [f,r] of [[.62,.18],[.62,-.18],[-.66,.18],[-.66,-.18]]){b(f,r,.72,.17,.75,.16,c);b(f,r,.27,.12,.42,.12,c);b(f+.02,r,.06,.17,.12,.15,0x2a2320)}
  if(bete){b(1.05,0,.98,.34,.85,.24,c,0,.75);b(1.42,0,.42,.6,.24,.22,c,0,-1.05);b(1.0,0,1.14,.14,.8,.09,man,0,.75);for(const r of [-.08,.08])b(1.2,r,.72,.06,.14,.05,c)}
  else{b(.98,0,1.66,.34,.92,.24,c,0,-.62);b(1.42,0,1.95,.62,.25,.22,c,0,-.5);b(.85,0,1.78,.12,.92,.09,man,0,-.62);for(const r of [-.08,.08])b(1.16,r,2.16,.06,.17,.05,c)}
  b(-.95,0,1.0,.12,.85,.14,man,0,-.18);D.fixtures.push([x,z,1.9,.6,a,2])}
 const BRUN=0x6e4327,FUX=0x9a5a2c,SVA=0x2b2624,SKI=0xb9b6ae,ISA=0xc9a262
 const fr=(x,z)=>{const dx=x-C0[0],dz=z-C0[1];return [dx*cos(A0)+dz*sin(A0),dz*cos(A0)-dx*sin(A0)]}

 K.zon(100,-2010,620,()=>{
  // ------------------------------------------------ marken: grusplanen, vägen norrut, infarten från Ramsjövägen
  const S=K.site(...C0,A0,Y+.05,D),{b,cyl,solid,roof,sign,light,glow,win,wall,quad,s}=S,P=(f,r)=>S.P(f,r)
  yta([[56,-2008],[148,-2013],[150,-1964],[170,-1962],[170,-1947],[150,-1940],[140,-1934],[97,-1933],[94,-1911],[70,-1911],[68,-1934],[56,-1938]],GRUS,.05)
  yta([[112,-2012],[106,-2011],[99.5,-2028],[100,-2056],[106,-2056],[106.5,-2030]],GRUS,.06)
  yta([[101,-2014],[101,-2022],[72,-2014],[58,-2010],[60,-2004]],GRUS,.06)
  yta([[157,-1918.5],[167,-1922],[179,-1929.5],[168,-1947],[148,-1944]],GRUS,.07)
  yta([[45,-1998],[41,-1985],[35,-1984],[32,-1993],[36,-2002],[41,-2003]],0x6d9a48,.05)
  // ------------------------------------------------ ridhuset: svart panel, tegelrött plåttak, sandgolv inuti, öppna portar
  const HV=[-23,35],HR=[-16,11],EAVE=5.6
  const FON=(a,b0)=>{const q=[];for(let f=a;f<b0;f+=5.8)q.push([f,f+3.4,3.3,4.6]);return q}
  wall(-23,-16,35,-16,EAVE,SVART,[...FON(-21,4),[6.5,12.5,0,4.4,'open'],...FON(15,33)],0xb89a6c,-1,.2,LIST)
  wall(-23,11,35,11,EAVE,SVART,[...FON(-21,-2),[2,7,0,4.2,'open'],...FON(10,32)],0xb89a6c,1,.2,LIST)
  wall(35,-16,35,11,EAVE,SVART,[[-5,0,0,4.2,'open']],0xb89a6c,1,.2,LIST);wall(-23,-16,-23,11,EAVE,SVART,[[-3.4,-1,0,2.4,'open']],0xb89a6c,-1,.2,LIST)
  roof(6,-2.5,EAVE,59.6,29,3.4,0,0,TEGEL,SVART)
  for(let f=-23;f<=35.5;f+=2.4)for(const q of [-1,1])b(f,-2.5+q*7.25,EAVE+1.78,.09,.07,14.9,TEGEL2,q*.231)
  b(6,-2.5,EAVE+3.45,59.8,.14,.5,TEGEL2);for(let f=-16;f<34;f+=8){b(f,-5.5,EAVE+2.92,1.0,.5,1.0,LIST);b(f,-5.5,EAVE+3.2,1.2,.08,1.2,SVART)}
  for(let f=-22;f<35;f+=1.45)for(const [r,q] of [[-16.12,-1],[11.12,1]])if(!(r<0&&f>5.8&&f<13.2)&&!(r>0&&f>1.4&&f<7.6))b(f,r,1.6,.05,3.1,.03,LIST)
  // inuti: sand, sarg, takstolar, lampor, speglar, bokstäver, hinder och läktare
  {const q=[];const V=(f,r)=>{const [x,z]=P(f,r);return [x,Y+.13,z]};q.push(...V(-22.8,-15.8),...V(34.8,10.8),...V(34.8,-15.8),...V(-22.8,-15.8),...V(-22.8,10.8),...V(34.8,10.8));K.POLY.push([0xa98f68,q])}
  S.room(6,-2.5,57.6,26.6)
  for(const [r,l] of [[-15.7,[[-23,6.5],[12.5,35]]],[10.7,[[-23,2],[7,35]]]])for(const [a,c] of l)b((a+c)/2,r,.8,c-a,1.5,.12,TRA)
  for(let f=-17;f<34;f+=5.8){b(f,-2.5,EAVE+.05,.22,.26,26.8,0xb89a6c);b(f,-2.5,EAVE+1.7,.18,3.3,.2,0xb89a6c);for(const q of [-1,1])b(f,-2.5+q*6.6,EAVE+1.4,.16,.2,13.6,0xb89a6c,q*.23)}
  for(let f=-14;f<34;f+=11.6)for(const r of [-9,4]){glow(f,r,EAVE-.18,2.2,.06,.4,0xfff6dc);light(f,r,4.8,0xfff0cf,1.6)}
  for(let i=0;i<4;i++)b(34.8,-13.5+i*1.9+(i>1?0:0),2.1,.05,1.9,1.75,0xa9c4cf)
  for(const [t,f,r,q] of [['A',34.7,3,3],['C',-22.7,-6,1],['B',10,10.6,2],['E',16,-15.6,0],['K',24,-15.6,0],['F',24,10.6,2],['H',-14,-15.6,0],['M',-14,10.6,2]])sign(t,f,r,1.9,.6,.6,q,'#f4f2ea','#1c1e21')
  const hinder=(T,f,r,v,c)=>{for(const k of [-1.7,1.7]){T.b(f+cos(v)*k,r+sin(v)*k,.75,.1,1.5,.7,VIT,0,0,v)}for(const [q,i] of [[.45,0],[.95,1]])for(let k=-3;k<=3;k++)T.b(f+cos(v)*k*.46,r+sin(v)*k*.46,q,.47,.1,.1,(k+i)%2?VIT:c,0,0,v);T.solid(f,r,3.4,.4,v)}
  hinder(S,-12,-4,1.2,0xc03a30);hinder(S,20,-8,1.9,0x2f62a8);hinder(S,24,3,1.4,0xe0b32e)
  hast(...P(-4,3),2.6,FUX,0xe0c89a,false,Y+.13);hast(...P(-1,-9),.3,SVA,SVA,false,Y+.13)
  // den lägre delen i väster: foajé och läktare
  b(-29,-1.5,2.4,12,4.8,25,SVART);solid(-29,-1.5,12,25);roof(-29,-1.5,4.8,12.6,26.6,2.9,0,0,TEGEL,SVART);b(-29,-1.5,7.72,12.8,.14,.5,TEGEL2);for(let f=-34;f<-23;f+=2.4)for(const q of [-1,1])b(f,-1.5+q*6.6,6.3,.09,.07,13.6,TEGEL2,q*.215)
  for(const r of [-11,-7,3,7])win(true,-35,r,1,2.7,2.2,-1,1);b(-35.05,-2,1.15,.1,2.3,2.4,TRA);for(const r of [-2.55,-1.45])b(-35.12,r,1.4,.04,1.5,.8,0x8fb0c0);b(-36,-2,2.7,2,.12,3.4,LIST);light(-36.4,-2,2.4,0xffe0ae,1.2);sign('RIDHUS',-35.1,-2,3.4,3,.6,3,'#24262a','#f2f0e8')
  for(const f of [-32,-28,-25])win(false,-14,f,1,2.7,1.9,-1,1)
  // tak längs hela södra sidan: vit takduk på svarta stolpar
  quad([[-24,11,4.9],[35.4,11,4.9],[35.4,16.6,3.7],[-24,16.6,3.7]],0xe9ecec);for(let f=-23.5;f<36;f+=5.85){b(f,16.4,1.85,.16,3.7,.16,SVART);solid(f,16.4,.2,.2);b(f,13.8,4.27,.1,.14,5.7,SVART,.21)}b(6,16.6,3.66,59.6,.2,.12,SVART)
  // porten mot norr: gången med eget tak och de gröna trianglarna
  {const f=9.5;for(const r of [-18.6,-21.4,-24.2])for(const q of [-2.4,2.4]){b(f+q,r,1.8,.18,3.6,.18,SVART);solid(f+q,r,.25,.25)}roof(f,-20.6,3.5,9.4,6.2,1.5,0,0,TEGEL,SVART,PI/2);sign('RAMSJÖ GÅRD',f,-25.42,3.95,3.6,.6,2,'#24262a','#f2f0e8');light(f,-21,3,0xffe6bd,1.2)
   for(const q of [-1,1]){const p=[P(f+q*3.6,-24),P(f+q*3.6,-17),P(f+q*10,-17)];yta(p,GRAS,.09);for(let i=0;i<6;i++){const t=vid(...P(f+q*(4.6+i*.8),-17.6));t.s(0,0,.35,.8,.7,.8,HACK)}}}
  sign('RAMSJÖ GÅRD',22,-16.2,4.95,8,.8,2,'#24262a','#f2f0e8')

  // ------------------------------------------------ stallarna: svarta låga längor med sedumtak, takfönster och hästar i luckorna
  for(const [sx,sida] of [[82.4,1],[119.6,-1]]){const [f0,r0]=fr(sx,-1950.2)
   b(f0,r0,1.7,15,3.4,25,SVART);solid(f0,r0,15,25);b(f0,r0,3.5,15.9,.24,25.9,LIST);b(f0,r0,3.66,15.3,.12,25.3,0x75803f)
   for(let i=0;i<26;i++)b(f0-7+((i*5.3)%14),r0-12+((i*7.9)%24),3.73,1.1+(i%3)*.5,.05,1.3+(i%4)*.4,[0x8a8c48,0x66753a,0x96824a][i%3])
   for(const q of [-1.9,1.9]){b(f0+q,r0,3.9,2.3,.3,21,0x2b3a48);for(let k=-10;k<=10;k+=1.5)b(f0+q,r0+k,4.06,2.34,.04,.08,0x6f7c86)}b(f0,r0,4.2,1.7,1,2.2,LIST);b(f0,r0,4.75,1.9,.1,2.4,SVART)
   for(const k of [-1,1])for(let i=0;i<7;i++){const r=r0-9.6+i*3.2,f=f0+k*7.53
    b(f,r,1.15,.08,2.3,1.6,TRA);b(f+k*.05,r,1.72,.04,.95,1.3,0x17181a);b(f+k*.08,r,1.2,.05,.08,1.6,LIST);b(f+k*.1,r+1.45,1.72,.05,.95,1.2,TRA)
    for(const q of [-.55,.55])b(f+k*.07,r+q,.6,.04,1.0,.09,LIST)
    if(k===sida?i%2===0:i%3===1){const c=[BRUN,FUX,SVA,SKI,ISA][(i+(sida>0?0:2))%5];b(f+k*.3,r,1.75,.75,.34,.24,c,0,k*.5);b(f+k*.72,r,1.82,.5,.24,.2,c,0,-k*.55);for(const q of [-.07,.07])b(f+k*.52,r+q,2.06,.05,.15,.05,c);b(f+k*.76,r,1.84,.3,.03,.07,VIT,0,-k*.55)}}
   for(const k of [-1,1]){b(f0,r0+k*12.55,1.45,3.2,2.9,.1,TRA);for(const q of [-.8,.8])b(f0+q,r0+k*12.62,1.45,1.5,2.7,.05,0x745636);light(f0,r0+k*13.4,2.9,0xffe0ae,1);glow(f0,r0+k*12.75,3.05,.5,.12,.2,0xfff0c8);sign(sida>0?'STALL 1':'STALL 2',f0+3.6,r0+k*12.58,2.5,2,.5,k>0?0:2,'#24262a','#f2f0e8')}}
  // ------------------------------------------------ innergården: korsade gångar, gräs, häckar och den runda paviljongen
  {const [f0,r0]=fr(100.9,-1950.4),q=(f,r)=>P(f0+f,r0+r)
   yta([q(-9.3,-11.5),q(9.3,-11.5),q(9.3,11.5),q(-9.3,11.5)],GRAS,.07)
   for(const k of [-1,1])for(const m of [-1,1])yta([q(k*3.2,m*4.6),q(k*4.5,m*3.2),q(k*9.2,m*9.6),q(k*7.6,m*11.3)],0xb7ab98,.1)
   {const p=[];for(let i=0;i<20;i++)p.push(q(6.1*cos(i/20*PI*2),6.1*sin(i/20*PI*2)));yta(p,0xc3bbad,.12)}
   for(let i=0;i<8;i++){const t=i/8*PI*2+.39;b(f0+4.6*cos(t),r0+4.6*sin(t),1.4,.14,2.8,.14,SVART);solid(f0+4.6*cos(t),r0+4.6*sin(t),.2,.2)}
   const tak=[],tak2=[];for(let i=0;i<16;i++){const t=i/16*PI*2,u=(i+1)/16*PI*2,V=(a,R,y)=>{const [x,z]=P(f0+R*cos(a),r0+R*sin(a));return [x,Y+y,z]};(i<8?tak:tak2).push(...V(t,5.4,2.75),...V(0,0,4.1),...V(u,5.4,2.75))}K.POLY.push([0x8d9196,tak],[0xeceae4,tak2])
   for(let i=0;i<8;i++){const t=i/8*PI*2;if(i%2===0)b(f0+3.3*cos(t),r0+3.3*sin(t),.45,.45,.08,1.7,TRA,0,0,t),b(f0+3.3*cos(t),r0+3.3*sin(t),.22,.35,.4,1.5,LIST,0,0,t)}cyl(f0,r0,.45,.9,.9,0x8d857a);s(f0,r0,1.1,1.5,.9,1.5,HACK);for(let i=0;i<7;i++)s(f0+.55*cos(i),r0+.55*sin(i),1.35,.22,.22,.22,i%2?0xd9577b:VIT)
   for(const k of [-1,1])for(let r=-10.8;r<11;r+=1.2)if(abs(r)>1.6)b(f0+k*8.9,r0+r,.45,.7,.9,1.22,HACK);light(f0,r0,2.5,0xffe3b5,1.2)}

  // ------------------------------------------------ de runda byggnaderna
  const kon=(x,z,R,r1,y0,y1,yb)=>{const a=[],c=[];for(let i=0;i<24;i++){const t=i/24*PI*2,u=(i+1)/24*PI*2,V=(q,r,y)=>[x+r*cos(q),yb+y,z+r*sin(q)];const L=i%2?a:c;L.push(...V(t,R,y0),...V(t,r1,y1),...V(u,R,y0));if(r1>0)L.push(...V(u,R,y0),...V(t,r1,y1),...V(u,r1,y1))}K.POLY.push([TEGEL,a],[TEGEL2,c])}
  // skrittmaskinen: ringformat tak, två varv staket, drivningen i mitten och två hästar som går
  {const x=82.2,z=-1921.9,T=vid(x,z,0,Y);yta(rund([x,z,20,20]).map(([u,v],i)=>[x+9.6*cos(i/20*PI*2),z+9.6*sin(i/20*PI*2)]),SAND,.09);kon(x,z,10,4,2.9,4.3,Y)
   for(let i=0;i<20;i++){const t=i/20*PI*2;for(const R of [4.6,9.2]){const dor=R>5&&i===15;T.b(R*cos(t),R*sin(t),1.45,.13,2.9,.13,SVART);if(!dor){const u=t+PI/20,l=2*R*sin(PI/20)+.05;for(const q of [.5,.95,1.4])T.b(R*cos(u)*.99,R*sin(u)*.99,q,.05,.13,l,SVART,0,0,u);T.solid(R*cos(u),R*sin(u),.2,l,u)}}}
   T.cyl(0,0,1.6,.35,3.2,LIST);for(let i=0;i<4;i++){const t=i/4*PI*2+.2;T.b(3.6*cos(t),3.6*sin(t),2.5,7,.1,.1,LIST,0,0,t);T.b(6.9*cos(t),6.9*sin(t),1.3,3.8,1.5,.05,0x55606a,0,0,t)}
   for(const t of [.95,4.1])hast(x+6.9*cos(t),z+6.9*sin(t),t+PI/2,t<2?SKI:BRUN,t<2?0x8d8a84:SVA,false,Y+.1);T.sign('SKRITTMASKIN',0,-9.4,2.4,2.8,.42,2,'#24262a','#f2f0e8')}
  // rundkorallen med helt tak och låg svart brädvägg
  {const x=69,z=-2023.8,yb=max(...[0,1,2,3,4,5,6,7].map(i=>h(x+9.5*cos(i*PI/4),z+9.5*sin(i*PI/4))))+.05,T=vid(x,z,0,yb);{const p=[];for(let i=0;i<20;i++)p.push([x+9.4*cos(i/20*PI*2),z+9.4*sin(i/20*PI*2)]);yta(p,SAND,.09)}kon(x,z,10.2,0,3.1,6.2,yb);T.b(0,0,6.25,.7,.4,.7,LIST)
   for(let i=0;i<20;i++){const t=i/20*PI*2,u=t+PI/20,l=2*9.3*sin(PI/20)+.05;T.b(9.3*cos(t),9.3*sin(t),1.2,.18,3.9,.18,SVART);if(i!==2&&i!==3){T.b(9.3*cos(u),9.3*sin(u),.4,.12,2.4,l,SVART,0,0,u);T.b(9.3*cos(u),9.3*sin(u),1.63,.2,.08,l,TRA,0,0,u);T.solid(9.3*cos(u),9.3*sin(u),.25,l,u)}}
   T.light(0,0,2.9,0xffeccb,1.4);hast(x-2,z-2,.6,ISA,VIT)}

  // ------------------------------------------------ hagarna med hästar
  HAGE.forEach((q,i)=>{const p=rund(q),[cx,cz,w,d,gr]=q;if(!gr)yta(p,i%3?SAND:0xb9a681,.07);staket(p,{hojd:gr?1.3:1.4});{const T=vid(cx+w*.32,cz-d*.28);T.b(0,0,.32,1.1,.62,.6,0x6b7479);T.b(0,0,.6,.95,.04,.46,0x7fb0c8)}
   if(![1,4,9,13,16].includes(i)){const c=[BRUN,FUX,SVA,SKI,ISA,BRUN,FUX][i%7],m=[SVA,FUX,SVA,0x8d8a84,VIT,SVA,0xd9c08c][i%7];hast(cx-w*.12,cz+d*.1,i*1.7,c,m,i%2===0);if(gr)hast(cx+w*.2,cz+d*.18,i*2.3+1,[FUX,SKI,SVA][i%3],SVA,true)}
   if(!gr&&i%2)vid(cx-w*.3,cz-d*.2).cyl(0,0,.45,.75,.9,0xc9b25e)})
  yta(FALLA,0xa58f6e,.07);staket(FALLA);hast(74,-2100,2.2,BRUN,SVA,true);hast(69,-2090,.4,SKI,0x8d8a84)
  // ------------------------------------------------ ridbanan med hinder, domarhytten och häcken
  yta(BANA,0xd0bd97,.09);staket(BANA,{farg:VIT,hojd:1.2,hal:(x,z)=>hypot(x-50,z+2106)<4.5})
  {const g=(x,z,v,c)=>{hinder(vid(x,z),0,0,v,c)};g(4,-2132,.4,0xc03a30);g(18,-2128,1.5,0x2f62a8);g(30,-2130,.2,0xe0b32e);g(38,-2118,1.1,0x3f8f55);g(14,-2119,.9,0xe07b2e);g(-2,-2123,1.8,0x7a3f8f);g(27,-2114,2.3,0xc03a30)}
  hast(22,-2122,.5,FUX,0xe0c89a)
  for(let i=0;i<22;i++){const t=i/21,T=vid(61-t*7.5,-2129+t*26,1.3);T.b(0,0,.8,1.35,1.7,1.2,i%2?HACK:0x477a3b)}
  {const x=-3,z=-2106.5,T=vid(x,z,.24,h(x,z)+.15);T.b(0,0,1.4,5.4,2.8,3.4,SVART);T.roof(0,0,2.8,6.2,4.4,1.1,0,0,LIST,SVART);T.win(false,-1.7,0,1,2.2,3.6,-1,0);T.b(1.8,1.75,1.05,.95,2.1,.08,TRA);T.solid(0,0,5.4,3.4);T.sign('DOMARE',0,-1.8,2.5,1.8,.36,2,'#f2f0e8','#24262a')}

  // ------------------------------------------------ ekonomibyggnaderna
  const bod=(x,z,a,L,W,H,t,port=1)=>{const y=max(...[[-L/2,-W/2],[L/2,-W/2],[L/2,W/2],[-L/2,W/2]].map(([f,r])=>h(x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r)))+.05,T=vid(x,z,a,y);T.b(0,0,H/2-.4,L,H+.8,W,SVART);T.solid(0,0,L,W);T.roof(0,0,H,L+.9,W+1,1.3,0,0,0x2e3338,SVART);for(let f=-L/2+.4;f<L/2;f+=.8)for(const k of [-1,1])T.b(f,k*(W/2+.02),H/2,.05,H,.03,LIST);T.b(0,port*(W/2+.05),1.35,3.4,2.7,.08,TRA);if(t)T.sign(t,0,port*(W/2+.1),H-.25,2.6,.42,port>0?0:2,'#24262a','#f2f0e8');T.light(0,port*(W/2+1),2.7,0xffe0ae,.9);return T}
  bod(46,-2016,-.05,12,9,3.4,'FODER');bod(61.5,-1955,PI/2,12,4.6,2.9,'',-1);bod(161.5,-1953.5,-.12,14,7.5,3.1,'KLUBBSTUGA')
  // hästsläp, höbalar, gödselkärra och ställ
  for(const [x,z,a,c] of [[134.5,-1957,0,VIT],[134.5,-1953.4,0,0xb23a32],[134.5,-1949.8,0,0x2f4c6e],[74,-2009.6,1.5,VIT],[78,-2009.4,1.6,0x4d5257]]){const T=vid(x,z,a);T.b(0,0,1.55,3.1,1.9,1.7,c);T.b(1.62,0,1.35,.2,1.4,1.5,c);T.b(0,0,2.54,3.2,.1,1.76,0xd9dbdc);T.b(-1.58,0,1.4,.05,1.6,1.4,LIST);T.b(0,0,.56,3.3,.1,1.5,LIST);T.b(2.4,0,.55,1.4,.09,.12,LIST);T.cyl(3,.0,.28,.06,.55,LIST);for(const k of [-1,1])for(const f of [-.4,.4]){T.cyl(f,k*.92,.34,.33,.18,0x17181a,PI/2);T.b(0,k*.87,1.95,1.1,.45,.03,0x263139)}T.solid(0,0,3.4,2)}
  for(const [x,z,n] of [[56,-2008.5,4],[57.8,-2007.8,2],[66,-1960,3],[153,-1960,3]]){const T=vid(x,z,x);for(let i=0;i<n;i++)T.b((i%2)*.12,0,.42+i*.82,1.7,.8,.95,i%2?0xd2b964:0xc6ac55);T.solid(0,0,1.7,1)}
  // ------------------------------------------------ boningshuset: rött, vita knutar, tegeltak, uteplatsen mot hagarna
  {const x=206.4,z=-2025.4,a=-1.33,y=max(...[[-9,-4],[9,-4],[9,4],[-9,4]].map(([f,r])=>h(x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r)))+.15,T=vid(x,z,a,y)
   T.b(0,0,-.5,17.3,1.3,8.3,0x8a8680);T.b(0,0,2.5,17,4.9,8,ROD);T.solid(0,0,17,8);for(let f=-8.3;f<8.5;f+=.46)for(const k of [-1,1])T.b(f,k*4.015,2.5,.07,4.9,.03,0x7a2620);for(let r=-3.8;r<4;r+=.46)for(const k of [-1,1])T.b(k*8.515,r,2.5,.03,4.9,.07,0x7a2620)
   for(const f of [-8.5,8.5])for(const r of [-4,4])T.b(f,r,2.5,.22,4.9,.22,VIT);T.roof(0,0,4.85,18.2,9.4,3.3,0,0,0xb7653f,ROD);for(let i=0;i<11;i++)for(const k of [-1,1])T.b(0,k*(4.5-i*.41),5.06+i*.288,18.2,.05,.07,0x964a2f);for(const f of [-4,4.4]){T.b(f,0,8.3,.8,1.5,.8,0x9c4a34);T.b(f,0,9.08,.95,.1,.95,0x4f4a45)}
   for(const f of [-6.6,-3.4,3.4,6.6])for(const k of [-1,1])for(const q of [.9,3.1])T.win(false,k*4,f,q,q+1.35,1.15,k,1);for(const r of [-2,2])for(const k of [-1,1])for(const q of [.9,3.1])T.win(true,k*8.5,r,q,q+1.35,1.15,k,1)
   for(const k of [-1,1]){T.b(0,k*4.05,1.05,1.1,2.1,.08,VIT);T.b(0,k*4.1,1,.9,1.95,.06,0x2f5d46);T.b(0,k*5,-.05,2.6,.2,1.9,0x9b9a94);T.b(0,k*4.9,2.5,2.8,.12,2,0xb7653f);for(const f of [-1.25,1.25])T.b(f,k*5.75,1.2,.12,2.5,.12,VIT);T.light(0,k*5,2.2,0xffd9a8,1)}
   // uteplatsen med bord och staketet runt
   yta([[8,-4.6],[-8,-4.6],[-7,-12],[6,-12]].map(q=>T.P(...q)),0xb8ada0,.09);for(const f of [-4.5,3.5]){const [u,v]=T.P(f,-8.4),Q=vid(u,v,a+f);Q.b(0,0,.75,1.9,.07,.9,TRA);for(const k of [-.8,.8])Q.b(k,0,.37,.1,.74,.7,LIST);for(const k of [-1,1])Q.b(0,k*.85,.45,1.8,.06,.32,TRA);Q.solid(0,0,1.9,1.9)}}
  {const [x,z]=[199.5,-2036.5],T=vid(x,z,.1);T.b(0,0,1.2,4,2.6,3.6,ROD);T.roof(0,0,2.4,4.6,4.4,1.2,0,0,0xb7653f,ROD);T.b(0,1.85,1,.95,2,.08,VIT);T.solid(0,0,4,3.6)}

  // ------------------------------------------------ infarten från Ramsjövägen: grindstolpar, skylt, brevlådor, stenar och staket
  staket([[180,-1937],[190,-1949],[198,-1963.5]],{sluten:false});staket([[151,-1923.5],[140,-1921],[118,-1917.5],[104,-1914]],{sluten:false});staket([[172,-1965],[174,-1996]],{sluten:false})
  for(const [x,z] of [[153.5,-1925],[178,-1936.5]]){const T=vid(x,z,.6);T.b(0,0,1,.7,2,.7,0x8b867d);T.b(0,0,2.05,.9,.14,.9,0x5f5b55);T.glow(0,0,2.25,.24,.3,.24,0xfff0c8);T.solid(0,0,.7,.7);T.light(0,0,2.6,0xffe0ae,.9)}
  {const T=vid(149.5,-1921,.28);for(const f of [-1.6,1.6])T.b(f,0,1.2,.16,2.4,.16,SVART);T.b(0,0,1.75,3.6,1.1,.12,SVART);for(const k of [0,2])T.sign('RAMSJÖ GÅRD',0,k?-.08:.08,1.75,3.3,.85,k,'#24262a','#f2f0e8');T.solid(0,0,3.4,.3)}
  for(const q of [0,.7]){const T=vid(183+q,-1937-q*1.1,-.9);K.kross('brev',...T.P(0,0),()=>{T.b(0,0,.95,.42,.62,.34,SVART);T.b(0,0,.35,.08,.7,.08,LIST);T.b(0,.18,1.08,.3,.05,.02,VIT)})}
  for(let i=0;i<9;i++){const T=vid(145-i*5.1,-1920.3+i*.85,i);T.s(0,0,.22,1.3+(i%3)*.4,.8,1,i%2?0x8b857c:0x9b958b)}
  // lampor på gården
  for(const [x,z] of [[72,-1963],[134,-1963],[101,-1935.5],[150,-1990],[112,-2030],[104,-2072]]){const T=vid(x,z);T.cyl(0,0,2.3,.07,4.6,LIST);T.b(0,0,4.65,.5,.12,.5,SVART);T.glow(0,0,4.55,.36,.08,.36,0xfff3cf);T.light(0,0,4.2,0xffe8bd,1.5);T.solid(0,0,.3,.3)}
 })
 // ekarna mellan hagarna och längs vägen
 for(const [x,z,H,k] of [[160,-2042,15,1],[134,-2058,14,1],[178,-2034,16,1],[188,-2008,15,1],[181,-1981,14,1],[176,-1972,15,1],[178,-1943,16,1],[147,-1929,15,1],[131,-1925.5,14,1],[113,-1922,15,1],[215,-2040,15,1],[219,-2016,14,1],[60,-1944,14,1],[53,-1975,15,1],[136,-2088,15,1],[128,-2076,13,1],[118,-2066,14,1]])K.TREES.push([x,z,H,k])
 K.labels.push(['Ramsjö gård',112,-1990])
}
