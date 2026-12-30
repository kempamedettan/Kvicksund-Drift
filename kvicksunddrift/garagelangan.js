// Oskar 0.232: garagelängan vid vattnet nedanför Södra Kvicksundsvägen, byggd efter gatubilder.
// Låg gråblå länga med portar på rad och svart tak, grusplan, grind, trådstängsel och en släpkärra.
// plan(D) körs i game.js (planen skärs in i slänten; backens höjder kommer från Lantmäteriet, sodrahojd.js), garagelangan(D,K) körs i platser.js.
// f = längs längan mot vattnet, r = ut från portarna mot vägen.
import {heightAt} from './terrain.js'
import {stangsel} from './tumbo.js'
const {cos,sin,hypot,max,min}=Math
const X=77.63,Z=-238.97,A=-.8655,L=19.1,W=9.67,Y=2.35
const P=(f,r)=>[X+cos(A)*f-sin(A)*r,Z+sin(A)*f+cos(A)*r]
const PLAN=[-11,11,-6,14],SLANT=6   // den plana ytan (f0,f1,r0,r1) och hur bred slänten runt om är
export function plan(D){
 for(const v of D.roads)if(hypot(v[0][0][0]-116.53,v[0][0][1]+203.51)<.1&&v[0].length===12)v[4]=1   // infarten är grus
 const forr=D.bank,nara=(x,z)=>x>50&&x<106&&z>-275&&z<-203
 D.bank=(x,z,y)=>{if(forr)y=forr(x,z,y);return nara(x,z)?jamna(x,z,y):y}
}
function jamna(x,z,h){
 const u=x-X,v=z-Z,f=u*cos(A)+v*sin(A),r=v*cos(A)-u*sin(A)
 if(f>PLAN[1])h=min(h,h+(Y-h)*(1-min(1,max(PLAN[2]-r,r-PLAN[3],0)/SLANT)))   // mot sjön: ingen vall kvar mellan planen och stranden
 const t=hypot(max(PLAN[0]-f,f-PLAN[1],0),max(PLAN[2]-r,r-PLAN[3],0))/SLANT
 return t>=1?h:h+(Y-h)*(1-t*t*(3-2*t))
}
const VAGG=0x7f8d98,PORT=0x8d9ba6,SKARV=0x64717b,TAK=0x26282b,STAL=0x9aa0a2,GRUS=0x8f887c,BETONG=0x9b9a94
// grinden står tvärs över infarten: mitt, och riktningen från vänster till höger stolpe (sett nerför backen)
export const GRIND=[107.5,-217.7,Math.atan2(-.67,.742)],HALV=3.1

export function garagelangan(D,K){
 for(const h of D.houses)if(Math.abs(h[0]-X)<.2&&Math.abs(h[1]-Z)<.2)h.gone=true
 K.GLANTOR.push([P(-13,-8),P(13,-8),P(13,17),P(-13,17)])
 K.zon(92,-228,420,()=>{
  const S=K.site(X,Z,A,Y,D),r=W/2
  // grusplanen framför portarna
  S.quad([[-10,r-.1,.03],[-10,11.5,.03],[10,11.5,.03],[10,r-.1,.03]],GRUS)
  // huset: sockel, väggar och sex dubbelportar
  S.b(0,0,-.35,L+.12,1,W+.12,BETONG);S.b(0,0,1.4,L,2.5,W,VAGG)
  for(let i=0;i<6;i++){
   const f=-L/2+.35+(L-.7)*(i+.5)/6
   S.b(f,r+.03,1.25,2.76,2.2,.08,SKARV)
   for(const k of [-1,1]){
    S.b(f+k*.68,r+.07,1.25,1.31,2.12,.07,PORT)
    for(const h of [.55,1.95])S.b(f+k*1.12,r+.12,h,.42,.06,.03,SKARV)
   }
   S.b(f+.12,r+.13,1.2,.05,.24,.05,0x2c3033)
  }
  for(const k of [-1,1])for(let j=-4;j<=4;j++)S.b(k*(L/2+.02),j,1.4,.04,2.45,.05,SKARV)
  for(let j=-9;j<=9;j+=1.5)S.b(j,-r-.02,1.4,.05,2.45,.04,SKARV)
  // lågt valmat tak med takfot, hängränna och två ventiler
  S.b(0,0,2.68,L+.9,.14,W+.9,0x4a4f54);S.roof(0,0,2.75,L+1,W+1,1.15,4.2,4.2,TAK)
  S.b(0,r+.52,2.66,L+1,.1,.12,0x565c61)
  for(const f of [-3,4]){S.b(f,1.4,3.62,.5,.35,.5,0x3a3d40);S.b(f,1.4,3.82,.66,.06,.66,TAK)}
  S.solid(0,0,L+.15,W+.15)
  // släpkärran med röd kapell
  {const [x,z]=P(8,7.4),T=K.site(x,z,A+.35,Y,D)
   T.b(0,0,.62,2.5,.1,1.4,0x7c8184)
   for(const k of [-1,1]){T.b(0,k*.7,.86,2.5,.4,.05,0xd9dcdc);T.b(k*1.25,0,.86,.05,.4,1.4,0xd9dcdc);T.cyl(0,k*.82,.33,.33,.16,0x1d1f21,Math.PI/2);T.cyl(0,k*.86,.33,.17,.12,0xa9adae,Math.PI/2);T.b(0,k*.84,.68,.86,.06,.28,0x2c3033);T.b(1.28,k*.58,.72,.03,.1,.18,0xc22b2b)}
   T.b(0,0,1.16,2.56,.24,1.46,0xb8322c);T.b(0,0,1.3,2.3,.06,1.2,0xc63d35)
   T.b(-1.85,0,.58,1.3,.08,.08,0x7c8184);T.b(-2.1,0,.28,.07,.56,.07,0x7c8184)
   T.solid(0,0,2.6,1.8)}
  // björkarna vid strandkanten (ritas här: kartans vanliga träd syns inte i det här området)
  for(const [x,z,H,v] of [[98,-241.5,7.5,.4],[103.5,-238.5,6.5,2.1]]){const T=K.site(x,z,v,heightAt(D,x,z),D)
   T.cyl(0,0,H*.35,.11,H*.72,0xe6e3da);for(let i=0;i<5;i++)T.b(.02*(i%2?1:-1),0,.6+i*.75,.2,.07,.2,0x35332f,0,0,i)
   for(const [f,r,h,w,c] of [[0,0,.8,.34,0x7d9a45],[.9,.3,.66,.27,0x6d8a3c],[-.8,.5,.62,.27,0x88a44c],[.1,-.9,.6,.26,0x74923f],[-.2,.1,.95,.22,0x90ab52]])T.s(f,r,H*h,H*w,H*w*.95,H*w,c)
   T.solid(0,0,.35,.35)}
  // grinden: uppställd så att man kan köra in
  const [gx,gz,ga]=GRIND,G=k=>[gx+cos(ga)*k,gz+sin(ga)*k]
  for(const k of [-1,1]){
   const [x,z]=G(k*HALV),T=K.site(x,z,ga,heightAt(D,x,z),D)
   T.b(0,0,1,.12,2.2,.12,STAL);T.solid(0,0,.25,.25)
   const v=-Math.PI/2+k*.12,B=K.site(x,z,ga+v,heightAt(D,x,z)+.15,D),w=2.7,m=w/2+.1   // bladet pekar in mot gården
   for(const h of [.1,1.75])B.b(m,0,h,w,.06,.05,STAL)
   for(const f of [.1,w+.1])B.b(f,0,.92,.06,1.7,.05,STAL)
   for(let i=1;i<9;i++)B.b(.1+w*i/9,0,.92,.02,1.65,.02,STAL)
   for(const h of [.5,.92,1.33])B.b(m,0,h,w,.02,.02,STAL)
   B.solid(m,0,w,.15)
  }
  // trådstängslet: mot sjösidan och upp längs gräskanten till längans gavel
  const N=K.site(0,0,0,0,D)   // stangsel ritar i kartans koordinater
  stangsel(D,K,N,[G(HALV),[112.4,-222],[118,-222.4],[123.5,-221.3]],1.7,STAL,[],3,6)
  stangsel(D,K,N,[G(-HALV),[98,-219.5],[91,-221.5],[83,-219.5],P(-11.5,4)],1.5,0x4c6650,[],3,5)
  // snedstag och betongklumpen vid grinden
  for(const [x,z,v] of [[112.4,-222,.6],[118,-222.4,3.2],[98,-219.5,2.6],[83,-219.5,.9]]){const T=K.site(x,z,v,heightAt(D,x,z),D);T.b(.5,0,.75,.06,1.8,.06,0xc9ccca,0,.6)}
  {const [x,z]=G(-HALV-1.2),T=K.site(x,z,ga,heightAt(D,x,z),D);T.b(0,0,.22,1.2,.5,.5,BETONG);T.solid(0,0,1.2,.5)}
  // Odd Jenny's: vita staketsektioner med sneda ribbor i brun ram mot vägen
  {const O=[127.36,-214.68,1.7375]
   K.site(...O,0,D).solid(-1.6,-5.77,5.1,1.6)   // utbyggnaden åt öster (ritas i premises() i world.js)
   {const T=K.site(...O,heightAt(D,O[0],O[1]),D);T.cyl(3.4,-2.6,5.35,.035,1.3,0xa9b8bd);T.s(3.52,-2.6,5.95,.16,.8,.8,0xe4e7e8);T.b(3.85,-2.6,5.9,.6,.04,.04,0x8d979b)}   // parabolen
   for(const rr of [7.9,9.6]){
    const x=O[0]+cos(O[2])*6.1-sin(O[2])*rr,z=O[1]+sin(O[2])*6.1+cos(O[2])*rr,T=K.site(x,z,O[2]+Math.PI/2,heightAt(D,x,z),D),BRUN=0x4a3a2c
    for(const k of [-1,1])T.b(k*.8,0,.65,.09,1.5,.09,BRUN)
    T.b(0,0,1.36,1.7,.07,.12,BRUN);T.b(0,0,.72,1.52,1.02,.03,0xe4e0d3)
    for(const h of [.22,1.2])T.b(0,0,h,1.55,.12,.07,0xf5f2e8)
    for(const k of [-1,1])T.b(k*.71,0,.71,.12,1.02,.07,0xf5f2e8)
    for(let i=-2;i<=2;i++)T.b(i*.24,0,.71,.05,1.02,.06,0xf8f6ee,0,-.55)
    T.solid(0,0,1.7,.15)
   }}
 })
}
