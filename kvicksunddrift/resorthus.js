// Kevin 1.43: husen på Eskilstuna Track & Resort som man kan gå in i, efter bilder på anläggningen (utsidan, glasgaveln och
// björken i den rostiga lådan) och Lantmäteriets ortofoto. Inredningen är fri efter bilderna.
// Huvudhuset: entréhall med böjd glasgavel, reception, kafé, konferensrum och en verkstad man kan köra in i.
// Tornet vid startrakan: två plan med trappa, förargenomgång, sekretariat, tävlingsledning och balkong mot banan.
// Karthallen: vita hallen med gokartverkstad, öppen att köra in i från depån. Depåtälten har öppna sidor.
//
//
// VAN: golv och väggar i flera plan. Spelet har annars bara en höjd per plats på kartan, så här jämförs golvets höjd med
// höjden man står på (VAN.ref): golv mer än 60 cm över fötterna räknas inte, och väggar gäller bara på sitt eget plan.
import {heightAt} from './terrain.js'
const {cos,sin,atan2,hypot,PI,floor,round,max,min,abs}=Math
export const VAN={ref:null,hus:[],sp:[],
 nara:(x,z)=>VAN.hus.some(([u,v,r])=>hypot(x-u,z-v)<r),
 ok:y=>VAN.ref!=null&&y<=VAN.ref+.6,
 // väggarna som fn bygger gäller bara gående och bara på höjden plan=[från,till] (null = alla höjder)
 sparr(S,fn,plan){const D=VAN.D,F=D.fixtures;D.fixtures=[];fn();const N=D.fixtures;D.fixtures=F
  for(const [x,z,w,d,a] of N)VAN.sp.push({x,z,c:cos(a),s:sin(a),w:w/2+.2,d:d/2+.2,y0:plan?S.y0+plan[0]:-1e9,y1:plan?S.y0+plan[1]:1e9,lag:!!plan&&plan[0]<=-1})},
 stopp(x,z){for(const b of VAN.sp){const dx=x-b.x,dz=z-b.z;if(abs(dx)>40||abs(dz)>40||abs(dx*b.c+dz*b.s)>b.w||abs(dz*b.c-dx*b.s)>b.d)continue
   if(b.y0<-1e8||(VAN.ref==null?b.lag:VAN.ref>=b.y0&&VAN.ref<b.y1))return true}return false}}
// bildskärmarna: [x,y,z,vridning,bredd,höjd,sort]
const SK=[]

const VIT=0xf1f1ec,SVART=0x1b1d21,PLAT=0x3b3f44,PLAT2=0x2a2d31,STAL=0x8d959a,BETONG=0xa3a5a4,GUL=0xf2c22e,EK=0xb58d5e,VAGG=0xe9e6dd,ROST=0x7d4a2c,TYG=0x4b5257
// tak och undertak ritas med glow, annars blir de bruna av markens ljus
const skarm=(S,f,r,h,w,l,k,sort)=>{const [x,z]=S.P(f,r);SK.push([x,S.y0+h,z,k*PI/2-S.a,w,l,sort])}
// möbler
const stol=(S,f,r,yaw=0,c=TYG)=>{const B=(u,v,h,w,l,d,q)=>S.b(f+u*cos(yaw)-v*sin(yaw),r+u*sin(yaw)+v*cos(yaw),h,w,l,d,q,0,0,yaw);B(0,0,.46,.44,.06,.44,c);B(-.2,0,.76,.05,.5,.42,c);for(const u of [-.18,.18])for(const v of [-.18,.18])B(u,v,.22,.03,.44,.03,SVART)}
const bord=(S,f,r,w,d,c=EK,h=.74)=>{S.b(f,r,h,w,.05,d,c);for(const u of [-1,1])for(const v of [-1,1])S.b(f+u*(w/2-.08),r+v*(d/2-.08),h/2,.05,h,.05,SVART);S.solid(f,r,w,d)}
const kafe=(S,f,r,n=3,vr=0)=>{S.cyl(f,r,.72,.42,.04,SVART);S.cyl(f,r,.36,.04,.72,STAL);S.cyl(f,r,.02,.25,.03,STAL);S.solid(f,r,.6,.6);S.cyl(f+.12,r-.1,.79,.045,.09,VIT);for(let i=0;i<n;i++){const t=vr+i/n*PI*2;stol(S,f+cos(t)*.78,r+sin(t)*.78,t+PI,i%2?GUL:TYG)}}
const soffa=(S,f,r,w,k,c=TYG)=>{S.b(f,r,.24,w,.3,.85,c);S.b(f,r-k*.36,.6,w,.55,.18,c);for(const u of [-1,1])S.b(f+u*(w/2-.09),r,.45,.18,.3,.85,c);for(let i=0;i<round(w/.8);i++)S.b(f-w/2+.5+i*.8,r+k*.06,.43,.74,.12,.62,c+0x0a0a0a);S.solid(f,r,w,.85)}

const vaxt=(S,f,r,h=1.5)=>{S.cyl(f,r,.25,.24,.5,VIT);for(let i=0;i<6;i++)S.s(f+cos(i*1.1)*.2,r+sin(i*1.1)*.2,.6+h*(.25+i*.1),.42,.5,.42,[0x4d6b3c,0x5b7a45,0x3f5c33][i%3]);S.solid(f,r,.45,.45)}
const dator=(S,f,r,h,k,sort='tid')=>{S.b(f,r,h+.06,.24,.03,.18,SVART);S.b(f,r-k*.02,h+.18,.05,.2,.04,SVART);S.b(f,r-k*.01,h+.44,.72,.42,.04,SVART);skarm(S,f,r+k*.02,h+.44,.67,.37,k>0?0:2,sort);S.b(f,r+k*.26,h+.035,.42,.02,.14,0x2b2e33)}
const lampa=(S,f,r,h,w=1.4,d=.16)=>{S.b(f,r,h+.05,w+.08,.06,d+.08,SVART);S.glow(f,r,h+.01,w,.03,d,0xfff3d8)}
const hjul=(S,f,r,n,c=0x17181b)=>{for(let i=0;i<n;i++)S.cyl(f,r,.12+i*.24,.31,.22,i%2?0x26282c:c);S.solid(f,r,.6,.6)}
const skap=(S,f,r,yaw,c)=>{const B=(u,v,h,w,l,d,q)=>S.b(f+u*cos(yaw)-v*sin(yaw),r+u*sin(yaw)+v*cos(yaw),h,w,l,d,q,0,0,yaw);B(0,0,.55,1.1,.9,.5,c);B(0,0,1.02,1.14,.05,.54,SVART);for(let i=0;i<5;i++)B(0,.26,.2+i*.17,1,.13,.02,c+0x101010);for(let i=0;i<5;i++)B(0,.28,.24+i*.17,.4,.02,.03,STAL);S.solid(f,r,abs(cos(yaw))*1.1+abs(sin(yaw))*.5,abs(sin(yaw))*1.1+abs(cos(yaw))*.5)}
const hjalm=(S,f,r,h,c)=>{S.s(f,r,h,.27,.27,.31,c);S.b(f,r+.13,h-.01,.2,.08,.06,0x15181c)}
// racerbilen på utställning
const racer=(S,f,r,h,c,nr,yaw=0)=>{const P=(u,v)=>[f+u*cos(yaw)-v*sin(yaw),r+u*sin(yaw)+v*cos(yaw)],B=(u,v,y,w,l,d,q,rz=0)=>S.b(...P(u,v),h+y,w,l,d,q,0,rz,yaw)
 B(0,0,.42,4.3,.34,1.8,c);B(.2,0,.2,4,.12,1.86,SVART);B(-.35,0,.82,1.9,.48,1.45,0x18222a);B(-.4,0,1.08,1.5,.06,1.4,c);B(.75,0,.72,.9,.05,1.42,0x18222a,-.5);B(1.5,0,.62,1.2,.08,1.7,c,-.07);B(-1.7,0,.64,.8,.12,1.7,c)
 for(const v of [-.6,.6])B(-1.95,v,.92,.08,.5,.06,SVART);B(-2,0,1.2,.36,.05,1.75,SVART);B(2.17,0,.42,.03,.14,1.5,0xf4f2e4);B(-2.16,0,.5,.03,.12,1.5,0xb3261e);B(.05,0,.6,4.2,.04,.4,VIT)
 for(const u of [-1.35,1.4])for(const v of [-.86,.86]){const p=P(u,v);if(!yaw){S.cyl(...p,h+.32,.32,.26,SVART,PI/2);S.cyl(...p,h+.32,.19,.28,0xc9ced2,PI/2)}else{B(u,v,.32,.6,.6,.26,SVART);B(u,v,.32,.3,.3,.28,0xc9ced2)}}
 S.solid(f,r,abs(cos(yaw))*4.3+abs(sin(yaw))*1.9,abs(sin(yaw))*4.3+abs(cos(yaw))*1.9)}
// en gokart på bock
const kart=(S,f,r,h,c)=>{S.b(f,r,h+.12,1.6,.06,.7,SVART);S.b(f+.85,r,h+.2,.3,.16,1.05,c);for(const k of [-.55,.55]){S.b(f,r+k,h+.18,.8,.16,.2,c);for(const u of [-.55,.6])S.cyl(f+u,r+k*1.05,h+.13,.13,.18,SVART,PI/2)}S.b(f-.2,r,h+.3,.42,.12,.42,SVART);S.b(f-.4,r,h+.5,.1,.45,.42,SVART,0,.2);S.b(f+.32,r,h+.42,.05,.26,.26,SVART,0,.6);S.b(f-.62,r+.28,h+.3,.34,.3,.3,STAL)}

export function resorthus(D,K){
 VAN.D=D
 const Y=(x,z)=>heightAt(D,x,z),hog=(x,z,a,w,d)=>K.span(D,x,z,a,w,d)[1]
 // en ramp från marken upp till golvet utanför en öppning. (f,r) är öppningens mitt, k: riktning ut (0 r+, 1 f+, 2 r-, 3 f-)
 const ramp=(S,f,r,k,w,L,c=0x6d6f71)=>{const [u,v]=[[0,1],[1,0],[0,-1],[-1,0]][k],h=S.ground(f+u*L,r+v*L)+.02,yaw=[PI/2,0,-PI/2,PI][k]
  const o=S.pad(f+u*L/2,r+v*L/2,L,w,0,h,yaw);const s=v?w:L,q=(x,y,z)=>[x,y,z];o.over=true
  const A=[f-abs(v)*w/2,r-abs(u)*w/2],B=[f+abs(v)*w/2,r+abs(u)*w/2]
  S.quad([[...A,.005],[...B,.005],[B[0]+u*L,B[1]+v*L,h],[A[0]+u*L,A[1]+v*L,h]],c)
  for(const e of [A,B]){S.quad([[...e,.005],[e[0]+u*L,e[1]+v*L,h],[e[0]+u*L,e[1]+v*L,h-.8],[...e,-.8]],0x55585a)}}

 // ================= huvudhuset =================
 {const x=2989.75,z=3898.25,a=-.2085,hl=18.15,hw=7.15,H=6.4,y0=hog(x-2.5,z+.6,a,44,16)+.04,S=K.site(x,z,a,y0,D),{b,wall,glass,solid,sign,glow}=S
  // glasgaveln: hörnen från taket på flygbilden
  const G=[[-18.15,-7.15],[-20.6,-7.15],[-22.6,-5.9],[-24,-3.9],[-24.7,-1.4],[-24.6,1.2],[-23.7,3.6],[-22.1,5.5],[-20.2,6.7],[-18.15,7.15]],GH=3.5
  K.zon(x,z,420,()=>{
   b(0,0,-.5,2*hl,.98,2*hw,0x77797a);b(0,0,-.03,2*hl-.1,.06,2*hw-.1,BETONG);S.pad(0,0,2*hl+.4,2*hw+.4,0);S.room(0,0,2*hl-.3,2*hw-.3)
   const pg=G.map(([f,r])=>S.P(f,r));K.addPolyPad(pg,y0);S.room(-21.3,-.2,6.6,12.6)
   const platta=(h,c,u=1)=>{for(let i=1;i<G.length;i++)S.quad([[-18.15,0,h],[-18.15,0,h],[-18.15+(G[i-1][0]+18.15)*u,G[i-1][1]*u,h],[-18.15+(G[i][0]+18.15)*u,G[i][1]*u,h]],c)}
   platta(0,0x9b9d9c);platta(GH+.95,PLAT2,1.03);platta(GH+.12,0x2b2d30)
   for(let i=1;i<G.length;i++){const p=G[i-1],q=G[i],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],L=hypot(q[0]-p[0],q[1]-p[1]),w=atan2(q[1]-p[1],q[0]-p[0]),D0=i===5
    b(m[0],m[1],GH+.5,L+.08,.95,.24,PLAT,0,0,w);b(m[0]*.992,m[1]*.99,GH-.25,L,.62,.05,0xcfc4ae,0,0,w);b(m[0],m[1],-.3,L+.05,.66,.3,0x77797a,0,0,w)
    const n=2;for(let j=0;j<=n;j++){if(j===n&&i<G.length-1)continue;const u=j/n;if(D0&&j===1)continue;b(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,GH/2,.09,GH,.16,SVART,0,0,w)}
    b(m[0],m[1],.06,L,.12,.14,SVART,0,0,w)
    if(!D0){const [u,v]=S.P(...m);K.GLASS.push([u,y0+GH/2,v,L-.06,GH-.1,.03,-(a+w)]);solid(m[0],m[1],L,.24,w)}   // glaset
    else{b(m[0],m[1],2.45,L,.1,.16,SVART,0,0,w);const [u,v]=S.P(...m);K.GLASS.push([u,y0+2.95,v,L-.1,.95,.03,-(a+w)]);K.SLIDES.push({x:u,z:v,y:y0,a:a+w,w:L-.12,h:2.36,open:0})}}
   ramp(S,-24.62,-.1,3,2.4,2.2,0x8b8d8e)
   // räfflat innertak i glasgaveln
   for(let i=0;i<15;i++){const r=-6.6+i*.94,f0=-18.3,e=-18.15-6.3*Math.sqrt(max(0,1-(r/7.3)**2));b((f0+e)/2,r,GH+.08,abs(f0-e),.05,.42,0x1f2124)}
   for(const [f,r] of [[-20,-4],[-22,-1.4],[-20,1.2],[-21.2,3.6]])lampa(S,f,r,GH-.02,1.2,.12)
   // ytterväggarna: mörk plåt med stående fogar
   const ut=(f0,r0,f1,r1,hal,s)=>wall(f0,r0,f1,r1,H,PLAT,hal,VAGG,s,.26,SVART)
   ut(-hl,-hw,hl,-hw,[[-16.4,-11.9,.9,3.3],[-10.6,-6.1,.9,3.3],[-3.6,.8,.9,2.7],[5.5,6.6,4.2,5],[8,9.1,4.2,5]],-1)
   ut(-hl,hw,hl,hw,[[-13,-11.1,0,2.5,'open'],[-9.6,-7,.9,2.7],[4.6,9.4,0,3.9,'open'],[11.6,16.4,0,3.9,'open']],1)
   ut(hl,-hw,hl,hw,[[-4.6,-3.6,2.6,3.5],[2.6,3.6,2.6,3.5]],1)
   wall(-hl,-hw,-hl,hw,H,VAGG,[[-6.1,6.1,0,GH+.05,'open']],null,-1,.26);b(-hl-.16,0,5.45,.06,1.9,2*hw,PLAT)
   for(const r of [-hw-.15,hw+.15])for(let f=-hl+.6;f<hl;f+=1.2)if(r<0?!(f>-16.8&&f<-5.8||f>-4&&f<1.2):!(f>-13.3&&f<-6.7||f>4.2&&f<16.8))b(f,r,H/2,.05,H,.04,0x33373b);else b(f,r,H-1.15,.05,2.2,.04,0x33373b)
   // taket lutar svagt mot gården
   S.quad([[-hl-.3,-hw-.3,H+.55],[hl+.3,-hw-.3,H+.55],[hl+.3,hw+.3,H+.05],[-hl-.3,hw+.3,H+.05]],0x4a5157);b(0,-hw-.28,H+.3,2*hl+.6,.55,.1,PLAT2);b(0,hw+.28,H,2*hl+.6,.3,.1,PLAT2);for(const f of [-hl-.28,hl+.28])b(f,0,H+.12,.1,.6,2*hw+.6,PLAT2)
   for(let i=0;i<8;i++)for(const r of [-3,2])b(-13+i*3.7,r,H+.55-(r+hw)*.035,3.4,.06,2.2,0x1c2f4a,.035)   // solceller
   sign('ESKILSTUNA TRACK & RESORT',1,-hw-.2,5.1,17,1.4,2,'#3b3f44','#ffffff');sign('ESKILSTUNA TRACK & RESORT',-2.6,hw+.2,5.1,15,1.3,0,'#3b3f44','#f2c22e');sign('ENTRÉ',-12.05,hw+.2,2.95,2.4,.5,0,'#f2c22e','#1b1d21');sign('VERKSTAD 1',7,hw+.2,4.35,3.6,.5,0,'#1b1d21','#ffffff');sign('VERKSTAD 2',14,hw+.2,4.35,3.6,.5,0,'#1b1d21','#ffffff')
   {const [u,v]=S.P(-12.05,hw);K.SLIDES.push({x:u,z:v,y:y0,a,w:1.86,h:2.46,open:0})}
   ramp(S,-12.05,hw+.05,0,2.6,3.4,0x8b8d8e);ramp(S,7,hw+.05,0,4.9,5);ramp(S,14,hw+.05,0,4.9,5)
   // innerväggar: hallen (västra delen), konferens i mitten, verkstaden längst österut
   const iv=(f0,r0,f1,r1,hal=[],h=4)=>wall(f0,r0,f1,r1,h,VAGG,hal,null,1,.14,SVART)
   wall(3,-hw,3,hw,H-.1,VAGG,[[2.3,3.4,0,2.15]],0x8a8f92,-1,.2,SVART);S.door(3,2.35,false,1,2.1,0xc8332a,1)
   iv(-5,-hw,-5,1.2,[[-5.8,-2.2,.1,2.7],[-.6,.5,0,2.15]]);S.door(-5,-.55,false,1,2.1,EK,-1)
   iv(-5,1.2,3,1.2,[[-1.4,-.3,0,2.15],[.4,2.6,.9,2.4]]);S.door(-1.35,1.2,true,1,2.1,EK,-1)
   iv(-5,4.6,3,4.6,[[-3.8,-2.8,0,2.1],[-.4,.6,0,2.1]]);iv(-1.6,4.6,-1.6,hw);S.door(-3.75,4.6,true,.95,2.05,EK,1);S.door(-.35,4.6,true,.95,2.05,EK,1)
   iv(-5,4.6,-5,hw)
   // innertaken: 4 m i hallen och 3,1 m i konferensen
   glow(-11.55,0,4.05,13,.1,2*hw-.2,0xd9d6cd);glow(-1,0,3.95,7.9,.1,2*hw-.2,0xd9d6cd);b(10.6,0,H-.2,14.9,.08,2*hw-.3,PLAT2);glow(10.6,0,H-.26,14.8,.04,2*hw-.4,0x9a9ea1)
   for(const f of [-16,-12.5,-9])for(const r of [-4.6,-.6,3.6])lampa(S,f,r,3.98,1.8,.16)
   S.light(-14,-2,3.4,0xffe9c4,1);S.light(-21,0,2.9,0xffe2b0,.8);S.light(-9,2,3.4,0xffe9c4,1);S.light(-1,-3,3.2,0xfff1da,1);S.light(0,3,2.8,0xffe9c4,.7);S.light(7,0,4.8,0xf2f6ff,1.3);S.light(14,0,4.8,0xf2f6ff,1.3)
   // --- björken i den rostiga lådan (som på bilden)
   {const f=-21.2,r=-2.9;b(f,r,.3,2.5,.6,1.7,ROST);b(f,r,.61,2.6,.05,1.8,0x935c37);b(f,r,.63,2.36,.06,1.56,0xb9b4a6);solid(f,r,2.5,1.7)
    for(let i=0;i<26;i++)S.s(f-1.1+(i*.37)%2.2,r-.68+(i*.53)%1.36,.69,.2+(i%3)*.06,.14,.2,[0xc9c5b8,0x9d998c,0xdedacd][i%3])
    for(const [q,w,t] of [[.35,-.1,.09],[.6,.12,-.06]]){for(let i=0;i<5;i++)S.cyl(f+q+t*i*.6,r+w,.95+i*.56,.075-i*.007,.58,i%2?0xe6e0d2:0xd8d0bf,0,-t);for(let i=0;i<4;i++)S.b(f+q+t*i*.6,r+w+.06,1+i*.6,.05,.05,.04,0x3a342c)}
    S.b(f-.6,r+.2,.86,1.2,.24,.28,0x7b6a55,.2,.12,.4);S.b(f-.95,r+.35,1,.5,.14,.16,0x8c7a63,0,.5,.7);for(let i=0;i<5;i++)S.s(f-.9+i*.45,r-.5+(i%2)*.9,.75,.26,.2,.24,0x6d8443)}
   kafe(S,-21.8,2.3,3,.4);kafe(S,-19.9,4.6,3,1.2);kafe(S,-19.6,1.4,2,.2);kafe(S,-19.6,-5.6,2,1)
   // --- hallen: racerbil på podium, reception, kafé, soffor och prisskåp
   b(-14.6,-3.6,.07,5.2,.14,2.9,SVART);b(-14.6,-3.6,.15,5,.02,2.7,0x2b2e33);racer(S,-14.6,-3.6,.15,0xf07a1c,7);sign('BANREKORD  ·  0:58,41',-14.6,-2.12,.075,3,.12,0,'#1b1d21','#f2c22e')
   b(-7.4,-3.4,.55,.75,1.1,5,PLAT2);b(-7.45,-3.4,1.12,.95,.06,5.2,EK);b(-7.82,-3.4,.55,.04,.9,4.9,GUL);solid(-7.4,-3.4,.75,5);sign('RECEPTION',-7.86,-3.4,.6,2.6,.42,3,'#f2c22e','#1b1d21')
   sign('ESKILSTUNA TRACK & RESORT',-5.1,-4,3.35,5.2,.55,3,'#e9e6dd','#1b1d21')
   for(const r of [-4.6,-2.4]){b(-7.2,r,1.4,.05,.42,.7,SVART);skarm(S,-7.17,r,1.4,.64,.37,1,'tid');b(-7.25,r,1.18,.18,.05,.2,SVART)}stol(S,-6.2,-3.2,PI);for(let i=0;i<6;i++)S.b(-7.55,-1.5+i*.12,1.2,.16,.1+(i%3)*.05,.1,[0xc8332a,VIT,0x2a5fa8][i%3])
   b(-6.1,3.2,.55,1.4,1.1,.7,PLAT2)
   b(-7.6,5.7,.5,3.4,1,.7,0x6b4a2e);b(-7.6,5.7,1.03,3.6,.06,.85,VIT);solid(-7.6,5.7,3.4,.7);sign('KAFÉ DEPÅN',-7.6,hw-.16,3.25,3.2,.6,2,'#1b1d21','#f2c22e')
   b(-8.8,5.8,1.32,.62,.52,.5,STAL);b(-8.8,5.53,1.3,.4,.16,.05,SVART);for(let i=0;i<5;i++)S.cyl(-8.1+i*.13,5.6,1.12,.045,.1,VIT);b(-6.9,5.7,1.24,1.1,.36,.5,0xbfd8e0);for(let i=0;i<4;i++)S.s(-7.25+i*.24,5.7,1.14,.18,.1,.16,[0xb87b3c,0x7a4a26,0xe3c07a,0xb87b3c][i])
   b(-6.1,3.2,1.13,1.5,.05,.8,EK);solid(-6.1,3.2,1.4,.7)
   soffa(S,-15.6,2.6,2.6,-1);soffa(S,-15.6,5.4,2.6,-1,0x3d4a57);b(-15.6,4,.36,1.5,.06,.7,EK);for(const u of [-.6,.6])b(-15.6+u,4,.17,.06,.34,.6,SVART);solid(-15.6,4,1.5,.7);for(let i=0;i<3;i++)b(-15.9+i*.3,3.95+(i%2)*.1,.4,.22,.02,.3,[0xc8332a,0x2a5fa8,GUL][i],0,0,i*.4)
   kafe(S,-10.3,3.1,4,.3);kafe(S,-10,-.4,3,.9);vaxt(S,-17.4,6.5);vaxt(S,-17.4,-6.5);vaxt(S,-5.6,.85,1.2)
   // prisskåpet mellan fönstren
   b(-11.25,-6.85,1.2,1.1,2.4,.35,SVART);solid(-11.25,-6.85,1.1,.4);for(let h=0;h<4;h++){glow(-11.25,-6.66,.5+h*.55,1,.02,.02,0xfff0c8);for(let i=0;i<3;i++){const c=[0xe0b646,0xc6ccd1,0xb87a45][(i+h)%3];S.cyl(-11.6+i*.35,-6.62,.36+h*.55,.05,.06,SVART);S.cyl(-11.6+i*.35,-6.62,.46+h*.55,.03,.16,c);S.s(-11.6+i*.35,-6.62,.57+h*.55,.13,.13,.13,c)}}
   // --- konferensrummet: långbord, tolv stolar och en stor skärm med banan
   b(-1,-3.1,.74,5,.06,1.5,EK);for(const u of [-1.8,1.8])b(-1+u,-3.1,.36,.5,.72,.9,SVART);solid(-1,-3.1,5,1.5);for(let i=0;i<5;i++)for(const k of [-1,1])stol(S,-2.9+i*.95,-3.1+k*1.15,k>0?-PI/2:PI/2,i%2?TYG:0x3d4a57)
   for(let i=0;i<5;i++)for(const k of [-1,1])b(-2.9+i*.95,-3.1+k*.45,.775,.3,.01,.21,VIT);S.cyl(-1,-3.1,.88,.07,.22,0x9fc4cf);b(2.86,-3.1,1.8,.06,1.75,3,SVART);skarm(S,2.82,-3.1,1.8,2.88,1.62,3,'karta');vaxt(S,2.3,-6.4);vaxt(S,-4.4,-6.4,1.1);sign('KONFERENS',-5.09,.02,2.4,1.1,.24,3,'#1b1d21','#ffffff')
   lampa(S,-1,-3.1,3.4,3.6,.18);for(const u of [-1.4,1.4])b(-1+u,-3.1,3.68,.02,.5,.02,SVART);b(1.4,1.05,1.35,1.4,.9,.04,VIT)
   // --- korridoren och toaletterna
   for(const [f,t] of [[-3.3,'WC'],[.1,'WC']]){sign(t,f,4.51,2.3,.6,.22,2,'#1b1d21','#ffffff')}
   for(const f of [-4.2,1.6]){S.b(f,6.55,.22,.42,.44,.6,VIT);S.b(f,6.85,.62,.44,.5,.2,VIT);S.cyl(f,6.4,.46,.2,.05,VIT);S.solid(f,6.6,.5,.8);S.b(f+1.3,6.8,.82,.6,.14,.45,VIT);S.b(f+1.3,7,1.5,.6,.8,.02,0xb9d0d8);S.b(f+1.3,6.9,1,.05,.2,.05,STAL);S.solid(f+1.3,6.85,.6,.5)}
   for(let i=0;i<3;i++){b(-3.6+i*2.4,1.29,1.7,1.5,1,.04,SVART);sign(['BANAN 2021','DRIFT','FRAMTIDENS BANA'][i],-3.6+i*2.4,1.32,1.7,1.4,.9,0,['#2a5fa8','#f07a1c','#4d7a3f'][i],'#ffffff')}
   // --- verkstaden: lyft med bil, kompressor, verktygsskåp, däckställ och målade platser
   b(10.6,0,.004,14.8,.01,2*hw-.4,0x6f7375);for(const f of [4.6,9.4,11.6,16.4])b(f,1.6,.012,.1,.01,9,GUL)
   for(const k of [-1,1]){b(7+k*1.55,-1.6,1.7,.28,3.4,.4,0xc8332a);solid(7+k*1.55,-1.6,.35,.45)}b(7,-1.6,3.42,3.4,.14,.3,0xc8332a);for(const k of [-1,1])for(const v of [-1.1,1.1])b(7+k*.95,-1.6+v*.9,1.5,1.1,.1,.12,STAL,0,0,k*v*.5)
   racer(S,7,-1.6,1.56,0x2a5fa8,21,PI/2)
   for(const [f,c] of [[4.2,0xc8332a],[5.5,0xc8332a],[9.9,0x2a5fa8],[11.2,0x2a5fa8]])skap(S,f,-6.7,0,c);b(13.8,-6.7,.88,3.4,.08,.75,EK);for(const u of [-1.5,0,1.5])b(13.8+u,-6.7,.42,.1,.84,.65,STAL);solid(13.8,-6.7,3.4,.75);b(13.8,-6.98,1.9,3.4,1.2,.05,0x6d7276)
   for(let i=0;i<9;i++)b(12.4+i*.35,-6.93,1.75+(i%3)*.22,.05,.4-(i%4)*.06,.04,[STAL,0xc8332a,SVART][i%3]);b(12.7,-6.7,1.05,.4,.26,.3,0x2a5fa8);b(14.6,-6.65,1,.3,.18,.3,STAL)
   for(let h=0;h<3;h++){b(17.6,1.2+.0,.35+h*.8,.7,.05,4.4,STAL);for(let i=0;i<6;i++)S.cyl(17.6,-.65+i*.74,.7+h*.8,.31,.24,i%2?0x17181b:0x24262a,PI/2)}for(const r of [-1,3.4])b(17.6,r,1.2,.7,2.4,.06,STAL);solid(17.6,1.2,.7,4.5)
   S.cyl(16.6,-5.8,.55,.32,1.1,0xc8332a);b(16.6,-5.8,1.2,.5,.3,.4,SVART);solid(16.6,-5.8,.7,.7);hjul(S,4,5.9,4);hjul(S,4.1,-4.9,3);hjul(S,10.5,6.3,4)
   for(const f of [5.5,8.5,12.5,15.5])for(const r of [-3.5,1,5])lampa(S,f,r,5.6,1.8,.22);sign('DEPÅ',3.12,-2,3.9,4,.9,1,'#1b1d21','#f2c22e')
   for(const f of [4.5,9.5,11.5,16.5])b(f,hw+.16,1.95,.12,3.9,.12,GUL)
   // flaggstänger och bänkar utanför entrén
  })
  K.zon(x,z,520,()=>{for(const [i,f] of [-22.5,-20.5,-18.5].entries()){const [u,v]=S.P(f,12.5),T=K.site(u,v,a,Y(u,v),D);T.cyl(0,0,3.6,.05,7.2,VIT);T.b(.75,0,6.5,1.4,.95,.03,[GUL,0x1f5fae,SVART][i]);if(i===1){T.b(.5,0,6.5,.2,.97,.04,0xf4c92b);T.b(.75,0,6.5,1.42,.2,.04,0xf4c92b)}T.solid(0,0,.2,.2)}
   for(const f of [-16.8,-9.4]){const [u,v]=S.P(f,8.3),T=K.site(u,v,a,Y(u,v),D);T.b(0,0,.44,1.9,.06,.45,EK);for(const k of [-.7,.7])T.b(k,0,.21,.08,.42,.4,SVART);T.solid(0,0,1.9,.45)}})
 }

 // ================= tornet vid startrakan: två plan =================
 {const x=3049.8,z=3807,a=-.52,hl=7.75,hw=6.5,V=3.4,y0=hog(x,z,a,15.5,13)+.04,S=K.site(x,z,a,y0,D),U=K.site(x,z,a,y0+V,D),NER=[-1,2.65]
  VAN.hus.push([x,z,24])
  const golv=(f0,f1,r0,r1,h,h1,upp)=>{const o=S.pad((f0+f1)/2,(r0+r1)/2,f1-f0,r1-r0,h,h1??h);o.over=true;if(upp)o.upp=true;return o}
  K.zon(x,z,420,()=>{
   const {b,sign,glow}=S,T=[.6,6.2]   // trapphålet längs f
   golv(-hl,hl,-hw,hw+.12,0);golv(1.1,6.3,5.1,6.4,0,V,true)
   golv(-hl,hl,-hw,5,V,V,true);golv(6.2,hl,5,hw,V,V,true);golv(-hl,.6,5,hw,V,V,true);golv(-6.6,6.6,-hw-1.75,-hw+.1,V,V,true)
   S.room(0,0,2*hl-.3,2*hw-.3)
   const lagg=(hal,y)=>hal.map(q=>[q[0],q[1],q[2],q[3],q[4]])
   const vagg=(Q,f0,r0,f1,r1,h,hal,s)=>Q.wall(f0,r0,f1,r1,h,0x24272c,hal,VAGG,s,.24,0xd8dadb)
   VAN.sparr(S,()=>{
    vagg(S,-hl,-hw,hl,-hw,V,[[-6.4,-3.4,1,2.4],[-1.6,1.4,1,2.4],[3.2,6.2,1,2.4]],-1)
    vagg(S,-hl,hw,hl,hw,V,[[-1.9,-.7,0,2.15],[-6,-3.6,1,2.3]],1)
    vagg(S,-hl,-hw,-hl,hw,V,[[-4,-2,1,2.3]],-1);vagg(S,hl,-hw,hl,hw,V,[[-3.6,-1.6,1,2.3]],1)
    // rummen nere
    const iv=(...q)=>S.wall(q[0],q[1],q[2],q[3],V-.15,VAGG,q[4]||[],null,1,.12,SVART)
    iv(-hl,1.6,hl,1.6,[[-3.2,-2.1,0,2.15],[3.4,4.5,0,2.15]]);iv(1.2,-hw,1.2,1.6);iv(-3.6,3.6,-3.6,hw,[]);iv(-hl,3.6,-3.6,3.6,[[-5.4,-4.4,0,2.1]])
    // förargenomgång: stolsrader och projektorduk
    for(let i=0;i<4;i++)for(let j=0;j<5;j++){if(i===3&&j>2)continue;stol(S,-4.6+i*1.15+.9,-5.4+j*1.15,PI,j%2?TYG:0x3d4a57);S.solid(-3.7+i*1.15,-5.4+j*1.15,.4,.4)}
    b(-7.58,-2.5,1.75,.05,2,3.7,VIT);skarm(S,-7.54,-2.5,1.75,3.5,1.85,1,'karta');b(-6.7,.6,.55,.6,1.1,.5,EK);S.solid(-6.7,.6,.6,.5)
    // sekretariatet: disk, datorer, hyllor med pärmar
    b(4.6,-.2,.52,4,1.04,.6,PLAT2);b(4.6,-.2,1.07,4.2,.06,.8,EK);S.solid(4.6,-.2,4,.6)
    bord(S,3.2,-4.4,2.2,.9);bord(S,6.1,-4.4,2.2,.9);dator(S,3.2,-4.6,.76,1,'tid');dator(S,6.1,-4.6,.76,1,'karta');stol(S,3.2,-3.4,-PI/2);stol(S,6.1,-3.4,-PI/2)
    b(1.45,-3,1.1,.35,2.2,2.6,VIT);S.solid(1.45,-3,.35,2.6);for(let h=0;h<4;h++)for(let i=0;i<11;i++)b(1.66,-4.15+i*.23,.42+h*.52,.1,.34,.17,[0xc8332a,0x2a5fa8,0x4d7a3f,GUL,SVART][(i*3+h)%5])
    // hallen: prispall och trappans sida
    for(const [f,h,c,t] of [[6,.55,GUL,'1:a'],[5.05,.38,0xc6ccd1,'2:a'],[6.95,.26,0xb87a45,'3:a']]){b(f,2.25,h/2,.95,h,.9,c);sign(t,f,2.71,h/2,.8,min(.24,h*.8),0,'#1b1d21','#ffffff')}S.solid(6,2.25,3,.9);sign('PRISUTDELNING',6.05,1.68,2.35,2.6,.42,0,'#1b1d21','#f2c22e')
    // toaletten och ett städskåp
    S.b(-6.9,6,.22,.6,.44,.42,VIT);S.b(-7.3,6,.62,.2,.5,.44,VIT);S.solid(-6.9,6,.8,.5);S.b(-4.2,6.1,.82,.45,.14,.5,VIT);S.solid(-4.2,6.1,.45,.5)
   },NER)
   S.door(-1.85,hw,true,1.1,2.1,0xf2c22e,-1,SVART,true);S.door(-3.15,1.6,true,1,2.1,EK,-1);S.door(3.45,1.6,true,1,2.1,EK,-1);S.door(-5.35,3.6,true,.95,2.05,EK,1)
   sign('SEKRETARIAT',3.95,1.68,2.35,1.6,.26,0,'#1b1d21','#ffffff');sign('FÖRARGENOMGÅNG',-2.65,1.68,2.35,2.1,.26,0,'#1b1d21','#ffffff');sign('TÄVLINGSLEDNING ↑',.35,hw-.14,2.4,2,.3,2,'#f2c22e','#1b1d21')
   ramp(S,-1.3,hw+.05,0,2.2,2.4,0x8b8d8e)
   // golv, bjälklag och trappa
   b(0,0,-.45,2*hl,.88,2*hw,0x77797a);b(0,0,-.02,2*hl-.2,.05,2*hw-.2,0x8f9294)
   for(const [f0,f1,r0,r1] of [[-hl+.1,hl-.1,-hw+.1,5],[6.2,hl-.1,5,hw-.1],[-hl+.1,.6,5,hw-.1]]){b((f0+f1)/2,(r0+r1)/2,V-.02,f1-f0,.05,r1-r0,0x6a5a4a);glow((f0+f1)/2,(r0+r1)/2,V-.1,f1-f0,.1,r1-r0,0xd6d2c8)}
   for(let i=0;i<18;i++){const h=(i+1)*V/18;b(1.1+(i+.5)*5.2/18,5.75,h-.03,5.2/18+.03,.06,1.25,EK);b(1.1+(i+1)*5.2/18,5.75,h-.12,.03,.17,1.25,VIT)}
   const lut=atan2(V,5.2),sl=hypot(V,5.2);for(const r of [5.08,6.36])b(3.7,r,V/2-.08,sl,.26,.06,SVART,0,lut);b(3.7,5.08,V/2+.95,sl,.05,.05,STAL,0,lut);for(let i=0;i<7;i++)b(1.4+i*.78,5.08,.5+(1.4+i*.78-1.1)*V/5.2,.03,.95,.03,STAL)
   VAN.sparr(S,()=>S.solid(3.95,5,4.7,.06),null)
   VAN.sparr(U,()=>{U.solid(1.1,5,1,.06);U.solid(.6,5.75,.06,1.4)},[-.75,3]);for(const f of [.6,2,3.4,4.8,6.2])U.b(f,5,.5,.05,1,.05,STAL);U.b(3.4,5,1,5.6,.05,.05,STAL);U.b(.6,5.75,1,.05,.05,1.5,STAL);U.b(.6,5.75,.5,.03,.04,1.5,STAL);U.b(3.4,5,.5,5.6,.04,.03,STAL)
   // --- övre planet: tävlingsledningen med fönsterband mot startrakan
   VAN.sparr(U,()=>{
    const H=3.3;vagg(U,-hl,-hw,hl,-hw,H,[[-7.1,-2.6,.95,2.6],[-2.4,2.1,.95,2.6],[4.7,5.8,0,2.15],[6,7.3,.95,2.6]],-1)
    vagg(U,-hl,hw,hl,hw,H,[[-6,-2.6,1,2.4]],1);vagg(U,-hl,-hw,-hl,hw,H,[[-5.6,-2,.95,2.6],[1.5,3.5,1,2.4]],-1);vagg(U,hl,-hw,hl,hw,H,[[-5.6,-2,.95,2.6],[1.5,3.5,1,2.4]],1)
    U.wall(-hl,0,hl,0,H-.15,VAGG,[[-6.6,-3.2,1,2.4],[-2.6,1,1,2.4],[3,4.1,0,2.15]],null,1,.12,SVART)
    U.b(-2.4,-5.4,.76,9,.06,.9,EK);U.b(-2.4,-5.75,.4,9,.76,.06,PLAT2);U.solid(-2.4,-5.4,9,.9)
    for(let i=0;i<6;i++){dator(U,-6.2+i*1.5,-5.5,.78,1,['karta','tid','film','tid','karta','film'][i]);if(i%2===0)stol(U,-5.6+i*1.5,-4.4,-PI/2)}
    for(const f of [-3,0])U.b(f,-5.1,.88,.1,.16,.06,SVART)
    // flaggorna och startljusets låda
    for(const [i,c] of [0xd8261c,GUL,0x3b9a4a,0x2a5fa8,VIT,SVART].entries()){U.b(7.45,-1.9+i*.28,1.3,.03,1.5,.03,EK);U.b(7.4,-1.78+i*.28,1.75,.03,.5,.24,c)}U.b(6.7,-5.9,1,.7,.5,.4,SVART)
    U.b(-7.5,-.9,1.5,.06,1.1,1.4,SVART);skarm(U,-7.46,-.9,1.5,1.3,.75,1,'tid')
    // funktionärsrummet: soffa, kök och pokaler
    soffa(U,-5.6,4.2,2.8,-1);U.b(-5.6,2.6,.36,1.3,.06,.7,EK);U.b(-5.6,2.6,.17,1,.34,.4,SVART);U.solid(-5.6,2.6,1.3,.7)
    U.b(-1.4,.42,.45,2.8,.9,.6,VIT);U.b(-1.4,.42,.92,2.9,.05,.65,SVART);U.solid(-1.4,.42,2.8,.6);U.b(-2.4,.4,1.1,.35,.32,.35,STAL);for(let i=0;i<5;i++)U.cyl(-1.6+i*.14,.45,.99,.045,.1,i%2?GUL:VIT);U.b(-.3,.42,1.08,.5,.3,.38,0x2b2e33)
    kafe(U,-1.6,3,4,.5);kafe(U,2.4,2.6,3,.2);vaxt(U,7.1,.7);vaxt(U,-7.1,6,1.2)
    // balkongens räcke mot banan
    U.solid(0,-hw-1.75,13.4,.1);for(const f of [-6.6,6.6])U.solid(f,-hw-.9,.1,1.8)
   },[-.75,3])
   U.door(4.75,-hw,true,1,2.1,0xf2c22e,-1,SVART,true);U.door(3.05,0,true,1,2.1,EK,1)
   U.sign('TÄVLINGSLEDNING',3.55,.08,2.35,1.9,.26,0,'#1b1d21','#ffffff');U.sign('BALKONG',5.25,-hw+.14,2.4,1.2,.24,0,'#1b1d21','#ffffff')
   U.b(0,-hw-.85,-.08,13.4,.16,1.9,0x5c6066);U.b(0,-hw-1.75,1.02,13.4,.06,.08,STAL);for(const f of [-6.65,6.65])U.b(f,-hw-.9,1.02,.08,.06,1.8,STAL);for(let f=-6.6;f<=6.61;f+=1.1)U.b(f,-hw-1.75,.5,.05,1,.05,STAL)
   for(let i=0;i<4;i++){const [u,v]=S.P(-4.95+i*3.3,-hw-1.75);K.GLASS.push([u,y0+V+.52,v,3.2,.8,.03,-a])}for(const f of [-6.2,0,6.2]){const g=S.ground(f,-hw-1.5);b(f,-hw-1.6,(V+g)/2-.1,.16,V-g-.1,.16,PLAT2);S.solid(f,-hw-1.6,.2,.2)}
   // taket med räcke, antenner och skylt mot banan
   U.glow(0,0,3.35,2*hl-.3,.1,2*hw-.3,0xd6d2c8);U.b(0,0,3.5,2*hl+.5,.22,2*hw+.5,0x16181b);U.b(4.6,1.2,3.85,5,.6,3,0x24272c);U.cyl(5.4,1.2,5.8,.05,4,STAL);U.cyl(3.6,1.6,5.2,.04,2.8,STAL);U.b(5.4,1.2,7.6,.9,.04,.04,STAL)
   for(const f of [-4,0,4])for(const r of [-3.4,3])U.b(f-1,r,3.68,3.4,.05,2,0x1c2f4a,.08)
   U.sign('ESKILSTUNA TRACK & RESORT',0,-hw-.2,2.97,11,.55,2,'#24272c','#f2c22e');sign('TÄVLINGSLEDNING',2.8,hw+.2,2.8,5.4,.6,0,'#24272c','#ffffff')
   for(const f of [-5,0,5])for(const r of [-3.4,2.4]){lampa(S,f,r===2.4?3:r,V-.24,1.5,.16);if(!(r>0&&f>3))lampa(U,f,r===2.4?3:r,3.2,1.5,.16)}
   S.light(0,3,2.7,0xffe9c4,.8);S.light(-4,-3,2.7,0xfff1da,.8);S.light(5,-3,2.7,0xfff1da,.8);U.light(0,3,2.7,0xffe9c4,.8);U.light(-3,-3,2.7,0xf2f6ff,.8);U.light(5,-3,2.7,0xf2f6ff,.8)
  })
 }

 // ================= karthallen: vit hall med öppen port mot depån =================
 {const x=3116,z=3798,a=1.34,hl=12.5,hw=5.75,y0=hog(x,z,a,25,11.5)+.03,S=K.site(x,z,a,y0,D),{b,wall,solid,sign}=S,H=3.9,ris=2.5,lut=atan2(ris,hw),sl=hypot(ris,hw)
  K.zon(x,z,420,()=>{
   b(0,0,-.5,2*hl,.96,2*hw,0x77797a);b(0,0,-.02,2*hl-.1,.05,2*hw-.1,0x85888a);S.pad(0,0,2*hl+.4,2*hw+.4,0);S.room(0,0,2*hl-.3,2*hw-.3)
   wall(-hl,-hw,hl,-hw,H,VIT,[],0xf6f5f0,-1,.12);wall(-hl,hw,hl,hw,H,VIT,[[-1.2,0,0,2.15]],0xf6f5f0,1,.12);S.door(-1.15,hw,true,1.1,2.1,0xc8332a,1)
   wall(-hl,-hw,-hl,hw,H,VIT,[[-2.3,2.3,0,3.5,'open']],0xf6f5f0,-1,.12);wall(hl,-hw,hl,hw,H,VIT,[[-3.6,-1.4,1.1,2.6],[1.4,3.6,1.1,2.6]],0xf6f5f0,1,.12)
   for(const f of [-hl,hl])S.quad([[f,-hw,H],[f,hw,H],[f,0,H+ris],[f,0,H+ris]],VIT)
   for(const k of [-1,1])b(0,k*hw/2,H+ris/2+.03,2*hl+.5,.08,sl+.3,0xe9e9e4,k*lut)
   for(let f=-hl;f<=hl+.1;f+=hl/3){for(const k of [-1,1]){b(f,k*(hw-.12),H/2,.12,H,.12,STAL);b(f,k*hw/2,H+ris/2-.1,.1,.12,sl,STAL,k*lut)}b(f,0,H-.05,.06,.06,2*hw-.3,STAL)}
   ramp(S,-hl-.05,0,3,4.6,4);ramp(S,-.6,hw+.05,0,1.8,2)
   for(const [f,k] of [[-hl-.08,3],[hl+.08,1]]){sign('KARTHALLEN',f,0,4.4,5,.8,k,'#1b1d21','#f2c22e')}
   // två rader gokartar på bockar, verkstadsbänk, hjälmar och overaller
   const F=[0xd8261c,0x2964d8,0xfab623,0x3b9a4a,0xf07a1c,VIT]
   for(let i=0;i<4;i++){const f=-8.4+i*3.1;for(const u of [-.5,.5]){b(f+u,-3.6,.3,.08,.6,.9,STAL)}b(f,-3.6,.62,1.5,.06,.7,STAL);kart(S,f,-3.6,.65,F[i]);solid(f,-3.6,1.9,1.2);sign('KART '+(i+11),f,-hw+.08,2.3,1.5,.36,0,'#1b1d21','#f2c22e')}
   for(let i=0;i<2;i++){kart(S,5.2+i*3,-3.7,0,F[4+i]);solid(5.2+i*3,-3.7,1.9,1.3)}
   b(6.5,5.1,.88,5,.08,.8,EK);for(const u of [-2.3,0,2.3])b(6.5+u,5.1,.42,.1,.84,.7,STAL);solid(6.5,5.1,5,.8);b(6.5,5.62,1.85,5,1.1,.05,0x6d7276);for(let i=0;i<13;i++)b(4.3+i*.36,5.57,1.75+(i%3)*.18,.05,.42-(i%4)*.07,.04,[STAL,0xc8332a,SVART,GUL][i%4]);b(5,5.1,1.05,.42,.28,.3,STAL);b(8.2,5.05,1.02,.6,.2,.4,0x2a5fa8);S.cyl(6.6,5,1.02,.13,.2,SVART)
   skap(S,10.6,5.2,0,0xc8332a);hjul(S,11.6,4.2,5);hjul(S,11.6,-4.9,4);hjul(S,10.9,-5,3,0x24262a)
   b(-6.6,5.45,1.35,6.2,2.7,.35,PLAT2);solid(-6.6,5.45,6.2,.4);for(let h=0;h<3;h++){b(-6.6,5.2,.62+h*.62,6,.04,.3,EK);for(let i=0;i<11;i++)hjalm(S,-9.3+i*.54,5.18,.8+h*.62,F[(i*2+h)%6])}
   b(-10.9,3.6,1.95,.05,.05,2.8,STAL);for(const r of [2.3,4.9]){b(-10.9,r,.98,.05,1.96,.05,STAL)}solid(-10.9,3.6,.4,2.8);for(let i=0;i<8;i++){b(-10.9,2.5+i*.32,1.3,.42,1.05,.1,[0x23262b,0xc8332a,0x2a5fa8][i%3]);b(-10.9,2.5+i*.32,1.75,.44,.12,.11,VIT)}
   b(-3,5.55,1.6,1.7,1,.05,SVART);skarm(S,-3,5.5,1.6,1.6,.9,2,'tid');bord(S,1.9,4.8,1.8,.9);dator(S,1.9,4.95,.76,-1,'karta');stol(S,1.9,3.8,PI/2);sign('BILJETTER OCH TIDER',1.9,hw-.08,2.5,2.6,.4,2,'#1b1d21','#ffffff')
   for(const f of [-4.2,4.2])b(0,f>0?1.7:-1.7,.012,2*hl-1,.01,.1,GUL);S.light(-7,0,3.6,0xf2f6ff,1.1);S.light(0,0,3.6,0xf2f6ff,1.1);S.light(7,0,3.6,0xf2f6ff,1.1);for(const f of [-9,-4.5,0,4.5,9])lampa(S,f,0,H-.12,1.8,.2)
  })
 }

 // ================= depåtälten: öppna, så att man kan gå och köra under taken =================
 {const x=3069.5,z=3790,a=-.57,L=36,W=5.4,n=8,w=L/n
  K.zon(x,z,520,()=>{for(let i=0;i<n;i++){const f=-L/2+w*(i+.5),[u,v]=K.pt(x,z,a,f,0),S=K.site(u,v,a,Y(u,v),D),c=i%2?0x9cbfe2:0x86aed8
   for(const s of [-1,1])for(const t of [-1,1]){S.b(s*(w/2-.12),t*(W/2-.2),1.4,.09,2.9,.09,0xd8d8d8);if(s<0||i===n-1)S.solid(s*(w/2-.12),t*(W/2-.2),.2,.2)}
   for(const t of [-1,1]){S.b(0,t*W/4,3.15,w-.08,.1,W/2+.3,c,t*.28);S.b(0,t*(W/2-.05),2.62,w-.08,.36,.04,c)}
   if(i%3===0){for(const q of [-.4,.4])for(let h=0;h<3;h++)S.cyl(-1.5,1.7+q,.13+h*.25,.33,.24,h%2?0x26282c:SVART);S.solid(-1.5,1.7,.7,1.5);S.b(1.2,2,.8,1.5,.06,.6,0x9b8a72);for(const q of [.6,1.8])S.b(q,2,.39,.05,.78,.5,STAL);S.solid(1.2,2,1.5,.6);S.b(1.4,2,.96,.5,.26,.3,0xc8332a)}
   else if(i%3===1){S.b(-1.4,2,.45,.9,.9,.5,0xc8332a);S.b(-1.4,2,.92,.94,.05,.54,SVART);S.solid(-1.4,2,.9,.5);S.cyl(1.4,2,.45,.2,.9,0x2a5fa8);S.solid(1.4,2,.45,.45)}}})}
}

// Bildskärmarna: banan uppifrån med bilarna där de är just nu, tidtagningen och en kamerabild från startrakan.
// En duk per sort delas av alla skärmar och ritas om fyra gånger i sekunden när någon är i närheten.
export function skarmar({T,scene,BANA}){
 if(!SK.length)return
 const W=512,H=288,duk={},geo=new T.PlaneGeometry(1,1),grupp=new T.Group();scene.add(grupp)
 for(const s of ['karta','tid','film']){const c=document.createElement('canvas');c.width=W;c.height=H;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;duk[s]={g:c.getContext('2d'),t,m:new T.MeshBasicMaterial({map:t,toneMapped:false})}}
 for(const [x,y,z,v,w,h,s] of SK){const m=new T.Mesh(geo,duk[s].m);m.position.set(x,y,z);m.rotation.y=v;m.scale.set(w,h,1);m.updateMatrix();m.matrixAutoUpdate=false;grupp.add(m)}
 const X=[2895,3120],Z=[3640,3890],k=min((W-190)/(X[1]-X[0]),(H-20)/(Z[1]-Z[0])),px=x=>14+(x-X[0])*k,pz=z=>10+(z-Z[0])*k
 const vag=(g,p)=>{g.beginPath();p.forEach(([x,z],i)=>i?g.lineTo(px(x),pz(z)):g.moveTo(px(x),pz(z)));g.closePath()}
 let nasta=0
 const rita=P=>{
  const C=globalThis.KVNPC,cars=C?.on&&C.near?C.cars:[],ordn=[...cars].sort((p,q)=>q.s-p.s)
  {const {g,t}=duk.karta;g.fillStyle='#10161c';g.fillRect(0,0,W,H);g.fillStyle='#5b6672';for(const p of BANA.main){vag(g,p);g.fill()}g.fillStyle='#3e4852';for(const p of BANA.kart){vag(g,p);g.fill()}
   g.font='bold 15px sans-serif';g.textAlign='center';for(const c of cars){g.fillStyle=c.c;g.beginPath();g.arc(px(c.x),pz(c.z),6,0,7);g.fill();g.fillStyle='#fff';g.fillText(c.nr,px(c.x),pz(c.z)-9)}
   g.fillStyle='#cff73b';g.beginPath();g.arc(px(P.x),pz(P.z),5,0,7);g.fill()
   g.textAlign='left';g.fillStyle='#f2c22e';g.font='bold 20px sans-serif';g.fillText('BANAN LIVE',W-165,34);g.font='15px sans-serif';g.fillStyle='#dfe6ea';ordn.forEach((c,i)=>{g.fillStyle=c.c;g.fillRect(W-165,52+i*30,10,18);g.fillStyle='#dfe6ea';g.fillText('Bil '+c.nr+'   '+round(c.v*3.6)+' km/h',W-147,67+i*30)});if(!cars.length)g.fillText('Ingen på banan',W-165,67);t.needsUpdate=true}
  {const {g,t}=duk.tid;g.fillStyle='#0c0f12';g.fillRect(0,0,W,H);g.fillStyle='#f2c22e';g.fillRect(0,0,W,40);g.fillStyle='#111';g.font='bold 24px sans-serif';g.textAlign='left';g.fillText('TIDTAGNING',14,29);g.textAlign='right';g.fillText(new Date().toLocaleTimeString('sv-SE'),W-14,29)
   g.font='22px monospace';ordn.forEach((c,i)=>{const y=76+i*36,v=(C.varv||60)+Math.sin(c.nr)*.8;g.textAlign='left';g.fillStyle=i?'#e8edf0':'#7dff8a';g.fillText((i+1)+'.  Bil '+c.nr,18,y);g.textAlign='right';g.fillText(floor(v/60)+':'+(v%60).toFixed(2).padStart(5,'0'),W-150,y);g.fillText(round(100*c.s/C.len)+' %',W-18,y)});if(!ordn.length){g.textAlign='center';g.fillStyle='#8b979f';g.fillText('Banan är öppen',W/2,160)}t.needsUpdate=true}
  {const {g,t}=duk.film,q=g.createLinearGradient(0,0,0,130);q.addColorStop(0,'#7fb0d6');q.addColorStop(1,'#cfe0ea');g.fillStyle=q;g.fillRect(0,0,W,130);g.fillStyle='#3f5c3a';for(let i=0;i<34;i++){g.beginPath();g.moveTo(i*16-8,132);g.lineTo(i*16,82+(i*37)%23);g.lineTo(i*16+10,132);g.fill()}g.fillStyle='#7c8557';g.fillRect(0,130,W,40);g.fillStyle='#6b6766';g.fillRect(0,165,W,80);g.fillStyle='#f1f1ec';g.fillRect(0,165,W,4);for(let i=0;i<16;i++){g.fillStyle=i%2?'#f1f1ec':'#d9482a';g.fillRect(i*32,241,32,8)}g.fillStyle='#7c8557';g.fillRect(0,249,W,39)
   for(const c of cars){let d=((c.s-(C.len*.0))%C.len+C.len)%C.len;if(d>C.len/2)d-=C.len;if(abs(d)>60)continue;const x=W/2+d*6,y=200+c.off*5;g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-34,y+14,68,6);g.fillStyle=c.c;g.fillRect(x-34,y-6,68,18);g.fillStyle='#1a2831';g.fillRect(x-18,y-18,36,13);g.fillStyle='#111';g.beginPath();g.arc(x-21,y+13,7,0,7);g.arc(x+21,y+13,7,0,7);g.fill();g.fillStyle='#fff';g.font='bold 14px sans-serif';g.textAlign='center';g.fillText(c.nr,x,y+8)}
   g.fillStyle='rgba(0,0,0,.55)';g.fillRect(8,8,150,26);g.fillStyle='#fff';g.font='bold 15px sans-serif';g.textAlign='left';g.fillText('● KAMERA 1  START',16,26);t.needsUpdate=true}}
 rita({x:0,z:0})
 globalThis.KVSKARMAR={tick(P){const d=min(hypot(P.x-2990,P.z-3898),hypot(P.x-3050,P.z-3807),hypot(P.x-3116,P.z-3798));grupp.visible=d<90;if(d>45||performance.now()<nasta)return;nasta=performance.now()+250;rita(P)}}
}
