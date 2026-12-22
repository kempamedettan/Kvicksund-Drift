// Kevin 1.43: speedwaybanan i Gröndal från grunden, efter Lantmäteriets ortofoto och bilder från läktaren:
// en rak oval med två halvcirklar, brun jordbana med hjulspår, luftkuddar i kurvorna, startgrind, läktare man kan gå upp på,
// ståplatser, resultattavla, flaggor och depå med hojar. Lilla ovalen bredvid är gjord på samma sätt.
// speedway(D,K) körs från resort() i racebana.js. jord(x,z) frågar game.js efter: jordbanan bromsar mindre än gräs.
import {heightAt} from './terrain.js'
import {vagAvstand} from './tumbo.js'
import {VAN} from './resorthus.js'
const {cos,sin,atan2,hypot,PI,floor,ceil,round,max,min,abs,sqrt}=Math

// En oval: två halvcirklar runt p och q och raksträckor emellan. inre/yttre: jordbanans kanter
const oval=(p,q,inre,yttre)=>{const L=hypot(q[0]-p[0],q[1]-p[1]);return {p,q,inre,yttre,L,ux:(q[0]-p[0])/L,uz:(q[1]-p[1])/L,t:atan2(q[1]-p[1],q[0]-p[0])}}
export const STOR=oval([3215.5,3704.5],[3229.5,3765],30,45.6),LITEN=oval([3321,3709],[3335,3741.5],10.5,20.4)
// avstånd från ovalens mittlinje
const mitt=(o,x,z)=>{const dx=x-o.p[0],dz=z-o.p[1],s=max(0,min(o.L,dx*o.ux+dz*o.uz));return hypot(dx-o.ux*s,dz-o.uz*s)}
// runt ovalen på avståndet r. Samma antal punkter för alla r, så att två ringar kan sys ihop till ett band
function ring(o,r,k=16,n=8){
 const l=[],px=o.uz,pz=-o.ux
 for(let i=0;i<=k;i++){const t=o.t-PI/2+PI*i/k;l.push([o.q[0]+cos(t)*r,o.q[1]+sin(t)*r])}
 for(let i=1;i<n;i++)l.push([o.q[0]-px*r-o.ux*o.L*i/n,o.q[1]-pz*r-o.uz*o.L*i/n])
 for(let i=0;i<=k;i++){const t=o.t+PI/2+PI*i/k;l.push([o.p[0]+cos(t)*r,o.p[1]+sin(t)*r])}
 for(let i=1;i<n;i++)l.push([o.p[0]+px*r+o.ux*o.L*i/n,o.p[1]+pz*r+o.uz*o.L*i/n])
 return l}
export const jord=(x,z)=>{if(x<3150||x>3370||z<3640||z>3830)return false
 for(const o of [STOR,LITEN]){const d=mitt(o,x,z);if(d>o.inre-.5&&d<o.yttre+.6)return true}return false}
export const FORMER={speed:[ring(STOR,STOR.inre)],liten:[ring(LITEN,LITEN.inre)],yta:[ring(STOR,STOR.yttre),ring(LITEN,LITEN.yttre)]}

const VIT=0xf1f1ec,SVART=0x1b1d21,STAL=0x8d959a,ROD=0xa8332a,ORANGE=0xf07a1c,GRUS=0x8c8780,MORK=0x33373c

export function speedway(D,K){
 VAN.D=D
 const Y=(x,z)=>heightAt(D,x,z)
 // ---- marken: hela stadion är plan i verkligheten
 {const g=D.grid,nod=(o,R)=>{const l=[];for(let j=floor((3600-g.z0)/20);j<=(3860-g.z0)/20;j++)for(let i=floor((3110-g.x0)/20);i<=(3400-g.x0)/20;i++){const x=g.x0+i*20,z=g.z0+j*20;if(mitt(o,x,z)<R&&vagAvstand(D,x,z)>16)l.push([i,j])}return l}
  const plan=(o,R,R0)=>{const l=nod(o,R0),h=round(l.reduce((s,[i,j])=>s+D.elev[j][i],0)/max(1,l.length)),fast=new Set();for(const [i,j] of nod(o,R)){D.elev[j][i]=h;fast.add(i+','+j)}return fast}
  const a=plan(STOR,64,46),b=plan(LITEN,30,24)
  const runt=[...nod(STOR,96),...nod(LITEN,60)].filter(([i,j])=>!a.has(i+','+j)&&!b.has(i+','+j))
  for(let k=0;k<10;k++)for(const [i,j] of runt)D.elev[j][i]=round((D.elev[j][i]*2+D.elev[j-1][i]+D.elev[j+1][i]+D.elev[j][i-1]+D.elev[j][i+1])/6)}
 K.GLANTOR.push(ring(STOR,68),ring(LITEN,27))
 // villorna som kartan gissade på är depåer, lador och tält i verkligheten
 for(const h of D.houses)if([[3280.48,3658.78],[3297.51,3654.15],[3284.13,3637.48],[3259.55,3665.28],[3246.64,3636],[3207.95,3817.99],[3153.68,3656.01],[3151.01,3722.83],[3161.38,3707.16],[3294.12,3772.47],[3291.81,3782.38],[3364.1,3709.92]].some(([x,z])=>hypot(h[0]-x,h[1]-z)<1))h.gone=true
 // ---- ytorna
 const band=(o,r0,r1,y,c,k,n)=>{const a=ring(o,r0,k,n),b=ring(o,r1,k,n);for(let i=0;i<a.length;i++){const j=(i+1)%a.length;K.area([a[i],b[i],b[j],a[j]],y,c)}}
 const punkt=(o,s,n)=>[o.p[0]+o.ux*s+o.uz*n,o.p[1]+o.uz*s-o.ux*n]   // s längs mittlinjen, n åt öster
 const linje=(l,w,y,c)=>{for(let i=1;i<l.length;i++){const [x,z]=l[i-1],[X,Z]=l[i],a=atan2(Z-z,X-x),L=hypot(X-x,Z-z);K.area([[0,-w/2],[L,-w/2],[L,w/2],[0,w/2]].map(([f,r])=>K.pt(x,z,a,f,r)),y,c)}}
 band(STOR,46.2,51.2,.018,GRUS,16,8)
 // klippta ränder i innerplanens gräs
 {const o=STOR,R=30.4,B=s=>sqrt(max(0,R*R-(s<0?s*s:s>o.L?(s-o.L)**2:0)));let n=0
  for(let s=-R;s<o.L+R-.1;s+=5.12){const e=min(o.L+R,s+5.12),l=[],h=[];for(let k=0;k<=4;k++){const q=s+(e-s)*k/4,b=max(.05,B(q));l.push(punkt(o,q,b));h.unshift(punkt(o,q,-b))}K.area([...l,...h],.022,n++%2?0x6b8a45:0x769750)}}
 for(const [r0,r1,c] of [[30,30.7,0xd6d2c6],[30.7,33.4,0x6b5341],[33.4,36.2,0x745b47],[36.2,38.2,0x66503e],[38.2,41.6,0x775f4a],[41.6,43.9,0x6d5643],[43.9,45.7,0x866f58]])band(STOR,r0,r1,.03,c)
 for(const [r,w] of [[31.7,.3],[32.6,.22],[34.6,.3],[35.3,.2],[37.1,.35],[39.4,.2],[40.6,.25],[42.7,.2]])band(STOR,r,r+w,.036,0x5b4535)
 band(LITEN,20.4,23.4,.018,0x7d8a55)
 K.area(ring(LITEN,10.6),.022,0x7b7a74)
 for(const [r0,r1,c] of [[10.5,10.9,0xd6d2c6],[10.9,13.6,0x9a8468],[13.6,16.4,0xa68f72],[16.4,20.4,0x9f896c]])band(LITEN,r0,r1,.03,c)
 for(const r of [12.2,14.8,17.6])band(LITEN,r,r+.22,.036,0x877258)
 // gången över innerplanen och vägen in från depån
 linje([[3190.6,3726.6],[3216,3711.8],[3243.6,3695.4]],1.7,.034,0xa39f96)
 K.area([[3251,3672.5],[3264,3678],[3275,3682.5],[3300,3679],[3300,3686],[3276,3690],[3262,3690.5],[3256.5,3689]],.026,0x857b6f)
 K.area([[3262,3646],[3316,3632],[3322,3664],[3310,3676],[3276,3683],[3262,3678],[3255,3664]],.016,GRUS)

 const S0=(x,z,a)=>K.site(x,z,a,Y(x,z),D)
 // en sarg runt en oval med en öppning. tavla(i,S,sida,L) ritar varje del; sidan är riktningen in mot banan
 const sarg=(o,r,fri,tavla,k,n)=>{const l=ring(o,r,k,n);let nr=0
  for(let i=0;i<l.length;i++){const [x,z]=l[i],[X,Z]=l[(i+1)%l.length],mx=(x+X)/2,mz=(z+Z)/2;if(fri(mx,mz))continue
   const a=atan2(Z-z,X-x),L=hypot(X-x,Z-z),S=S0(mx,mz,a),c=[o.p[0]+o.ux*o.L/2-mx,o.p[1]+o.uz*o.L/2-mz],sida=(c[1]*cos(a)-c[0]*sin(a))>0?1:-1
   S.solid(0,0,L+.15,.35);tavla(nr++,S,sida,L,hypot(mx-o.p[0],mz-o.p[1])>r+1&&hypot(mx-o.q[0],mz-o.q[1])>r+1)}}
 const REKLAM=[['ICA NÄRA BRON','#e2001a','#ffffff'],['PAPA JUN','#203570','#ffffff'],['OKQ8 KVICKSUND','#ffffff','#1b3f8f'],['BÅT-SAM','#14507a','#ffffff'],['TUMBO HUSVAGNAR','#f2c22e','#1b1d20'],['KVICKSUND DRIFT','#1b1d20','#cff73b']]
 const GRIND=(x,z)=>hypot(x-3256.2,z-3683)<6.2

 K.zon(3222.5,3735,900,()=>{
  // luftkuddar i kurvorna, reklamsarg på raksträckorna
  sarg(STOR,46,GRIND,(i,S,s,L,rak)=>{
   if(rak){S.b(0,0,.62,L+.04,1.24,.14,VIT);S.b(0,0,1.28,L+.04,.1,.2,0xc8332a);const [t,b,c]=REKLAM[i%6];S.sign(t,0,s*.1,.64,L-.5,.95,s>0?0:2,b,c)}
   else{for(const q of [-L/4,L/4]){const c=(i*2+(q>0?1:0))%3;S.b(q,0,.6,L/2-.05,1.16,.62,[ORANGE,ORANGE,0xe9e7df][c]);S.b(q,0,1.2,L/2-.12,.1,.5,[0xff9440,0xff9440,VIT][c])}
    if(i%2)S.sign('SPEEDWAY',0,s*.33,.66,L-.8,.7,s>0?0:2,'#f07a1c','#ffffff')
    S.b(0,-s*.55,.8,.1,1.6,.1,STAL)}
   if(i%3===0)S.cyl(L/2-.4,-s*.45,.42,.4,.22,SVART,PI/2)})
  // öppningens stolpar
  for(const [x,z] of [[3252.8,3677.4],[3259,3688.6]]){const S=S0(x,z,0);S.cyl(0,0,1.1,.12,2.2,0xc8332a);S.b(0,0,2.25,.3,.12,.3,VIT)}
  // start: vitt streck, fyra spår och startgrinden med tre band som hissats upp
  {const s=STOR.L*.46,vid=(s,n)=>punkt(STOR,s,n),a=STOR.t
   linje([vid(s,-45.3),vid(s,-30.8)],.32,.045,0xf2f0e8)
   for(let i=0;i<=4;i++)linje([vid(s-2.2,-44.6+i*3.4),vid(s+.6,-44.6+i*3.4)],.12,.045,0xf2f0e8)
   linje([vid(s+3,-45.3),vid(s+3,-30.8)],.12,.045,0xd8d2c2)
   const S=S0(...vid(s-.4,-38),a);for(const r of [-7.9,8.1]){S.cyl(0,r,1.5,.09,3,0xc8332a);S.b(0,r,.12,.6,.24,.5,0x5a5e63);S.solid(0,r,.3,.3)}
   for(let i=0;i<3;i++)S.b(0,.1,2.35+i*.22,.04,.05,15.8,VIT)
   for(const [r,c] of [[-6.9,0xd8261c],[-6.4,0x3bd16f]])S.b(-.6,r-.3,2.9,.2,.34,.34,c)
   const T=S0(...vid(s+3,-28.6),a);T.b(0,0,1.7,1.7,.12,1.5,0xb9a27c);for(const f of [-.75,.75])for(const r of [-.65,.65])T.b(f,r,.85,.09,1.7,.09,0x8a7a5c);T.b(0,.7,2.2,1.7,.08,.06,VIT);T.b(0,-.7,2.2,1.7,.08,.06,VIT);T.solid(0,0,1.7,1.5)}   // startdomarens torn
  // reklamskyltar på innerplanen (raderna på flygbilden) och den lilla ringen av däck
  {let n=0;for(const [p,q] of [[[3198,3730],[3202,3746]],[[3203,3723],[3209,3751]],[[3220,3711],[3223,3730]],[[3236,3702],[3242,3740]],[[3227,3754],[3229,3764]]]){const L=hypot(q[0]-p[0],q[1]-p[1]),a=atan2(q[1]-p[1],q[0]-p[0])
    for(let d=1.5;d<L;d+=3.7){const [x,z]=K.pt(...p,a,d,0),S=S0(x,z,a),[t,b,c]=REKLAM[n++%6];for(const r of [-.28,.28])S.b(0,r,.45,2.9,.95,.06,parseInt(b.slice(1),16),r>0?-.5:.5);if(n%2)S.sign(t,0,.42,.45,2.7,.6,0,b,c);S.sign(t,0,-.42,.45,2.7,.6,2,b,c)}}
   const o=oval([3224.6,3740.5],[3226,3747],2.6,3);for(const [x,z] of ring(o,2.7,6,3)){const S=S0(x,z,0);for(let h=0;h<2;h++)S.cyl(0,0,.13+h*.25,.35,.24,h?0x26282c:0x17181b)}}
  // strålkastarmasterna, med lampor riktade mot banan
  for(const [x,z] of [[3181,3666.5],[3167.6,3687],[3200,3655],[3226,3654],[3246.5,3663.5],[3263.5,3692],[3270,3726.4],[3277.6,3757.4],[3277.5,3785],[3264,3804.5],[3244,3814.5],[3221,3815.5],[3200.5,3807]]){
   const a=atan2(3735-z,3222.5-x),S=S0(x,z,a);S.solid(0,0,.7,.7);S.b(0,0,.3,.9,.6,.9,0xb9b7ae)
   for(const f of [-.22,.22])for(const r of [-.22,.22])S.b(f,r,9,.09,18,.09,STAL);for(let h=1.2;h<18;h+=1.7)S.b(0,0,h,.5,.06,.5,STAL)
   S.b(0,0,18.1,.7,.12,3.4,STAL);for(let i=0;i<4;i++)for(const h of [18.5,19.3]){S.b(.1,-1.3+i*.87,h,.3,.62,.7,0x3b3f44);S.glow(.27,-1.3+i*.87,h,.04,.5,.58,0xf2f4ea)}}
  // resultattavlan och flaggorna i södra kurvan
  {const t=STOR.t+.12,x=STOR.q[0]+cos(t)*67,z=STOR.q[1]+sin(t)*67,S=S0(x,z,t+PI/2);for(const f of [-3.4,3.4]){S.b(f,0,2.6,.3,5.2,.3,STAL);S.solid(f,0,.4,.4)}
   S.b(0,0,6.6,10,4.4,.5,SVART);const k=0,r=.27
   S.sign('GRÖNDAL SPEEDWAY',0,r,8.2,9.2,.8,k,'#1b1d21','#f2c22e');S.sign('HEMMA   48  –  42   GÄST',0,r,7,9.2,1.1,k,'#0c0d0f','#ffb21a');S.sign('HEAT 15   59,4 s',0,r,5.7,9.2,.9,k,'#0c0d0f','#7dff8a')}
  for(let i=0;i<9;i++){const t=STOR.t-.95+i*.2+(i>4?.32:0),x=STOR.q[0]+cos(t)*66,z=STOR.q[1]+sin(t)*66,S=S0(x,z,.4);S.cyl(0,0,4,.05,8,VIT)
   const [c,d]=[[0x1f5fae,0xf4c92b],[0xc8102e,VIT],[VIT,0x1f3f8f],[VIT,0xd22c3a],[0x203a78,VIT]][i%5];S.b(.85,0,7.3,1.6,1,.03,c);S.b(.55,0,7.3,.22,1.02,.04,d);S.b(.85,0,7.3,1.62,.22,.04,d)}
 })

 // ---- läktarna: man går upp från framkanten. Publiken sitter på bänkarna.
 K.zon(3222.5,3745,620,()=>{
  const TR=[0x23408a,0xb8322a,0xe8e3d6,0x2c2f35,0xd98a2b,0x3d6b4a,0x7a3f6d,0x7d8a94],HUD=[0xe7bd98,0xc99470,0x8d5f42,0xf0cba8],HAR=[0x3a2a1e,0x6d4b2c,0x1c1816,0xc9a45c]
  const folk=(S,f,r,h,k)=>{S.b(f,r,h+.36,.42,.56,.28,TR[k%8]);S.s(f,r,h+.82,.27,.3,.27,HUD[k%4]);S.s(f,r-.03,h+.9,.29,.24,.29,k%5?HAR[k%4]:TR[(k*3)%8]);S.b(f,r+.24,h+.1,.36,.16,.46,0x2b3242)}
  const lakt=(x,z,L,W,a)=>{
   const s=((3222.5-x)*-sin(a)+(3735-z)*cos(a))>0?1:-1,S=S0(x,z,s>0?a:a+PI),n=9,d=(W-1.6)/n   // r+ är alltid mot banan
   for(let i=0;i<n;i++){const r=W/2-1.2-(i+.5)*d,h=.1+i*.4;S.b(0,r,h/2+.02,L,h+.04,d,i%2?0x9a9da0:0x8f9296)
    for(let f=-L/2+1.7,m=0;f<L/2-1;f+=3.4,m++){if(m%5===3)continue;S.b(f,r-.12,h+.42,3.1,.08,.42,[0xb8352b,0xe6e4dc,0x2a5fa8][floor(m/5)%3]);S.b(f,r-.32,h+.68,3.1,.34,.05,[0xa52e25,0xd4d2ca,0x24538f][floor(m/5)%3]);for(const q of [-1.2,1.2])S.b(f+q,r-.14,h+.2,.06,.4,.3,0x44484d)}
    for(let k=0;k<7;k++){const f=-L/2+2+((k*9.7+i*5.3+a*7)%(L-4)),m=floor((f+L/2-0)/3.4);if(m%5!==3)folk(S,f,r-.1,h+.42,k*3+i*5)}}
   const topp=.1+(n-1)*.4
   // bakvägg, gavlar, stolpar och taket som lutar uppåt mot banan
   S.b(0,-W/2+.1,3.6,L,7.2,.2,ROD);for(let f=-L/2+1;f<L/2;f+=1.5)S.b(f,-W/2-.02,3.6,.05,7.2,.05,0x8d2820)
   for(const f of [-L/2+.1,L/2-.1]){S.b(f,-W/4,3.7,.2,7.4,W/2,ROD);S.b(f,W/8,1.4,.16,2.8,W/4,ROD)}
   for(let f=-L/2+3;f<L/2;f+=7.6){S.b(f,-.6,4.1,.2,8.2,.2,MORK);S.b(f,.6,7.95,.14,.2,W,MORK,-.1)}
   S.b(0,.5,8.15,L+1,.16,W+2,0xb5392e,-.1);S.b(0,W/2+1.45,8.72,L+1,.5,.12,VIT);S.b(0,.5,8.05,L+.6,.06,W+1.6,0xd8d3c8,-.1)
   S.sign('ESKILSTUNA MOTORSTADION',0,W/2+1.53,8.72,17,.42,0,'#f1f1ec','#a8332a');S.sign('ESKILSTUNA MOTORSTADION',0,-W/2-.08,5.2,20,1.5,2,'#a8332a','#ffffff')
   S.b(0,W/2-.15,.95,L,.06,.06,STAL);for(let f=-L/2;f<=L/2;f+=3.4)if(floor((f+L/2)/3.4)%5!==3)S.b(f,W/2-.15,.48,.06,.96,.06,STAL)
   for(let m=0,f=-L/2+1.7;f<L/2-1;f+=3.4,m++)if(m%5===3)for(let i=0;i<n;i++){const r=W/2-1.2-(i+.2)*d;S.b(f,r,.1+i*.4-.02,1.3,.2,.4,0xe0c04a)}
   // golvet: en sluttning från framkanten till översta raden
   const p=S.pad(0,W/2-1.2-(W-1.6)/2,W-1.6,L-.3,topp+.1,.05,PI/2);p.over=true;const q=S.pad(0,W/2-.4,2.2,L-.3,.03,.03,PI/2);q.over=true
   VAN.sparr(S,()=>{S.solid(0,-W/2+.25,L,.3);for(const f of [-L/2+.1,L/2-.1])S.solid(f,-.5,.25,W-1)},null)
  }
  for(const b of globalThis.KVRACE.blds)if(b[5]==='lakt')lakt(...b)
  // ståplatserna i sydöstra kurvan: fem rader runt kurvan
  {const o=STOR.q;for(let i=0;i<5;i++){const r=56+i*1.5,n=16;for(let k=0;k<n;k++){const t=.42+(1.72-.42)*(k+.5)/n,x=o[0]+cos(t)*r,z=o[1]+sin(t)*r,S=S0(x,z,t+PI/2);S.b(0,0,.17+i*.17,r*1.3/n+.08,.34+i*.34,1.5,i%2?0x8c8579:0x99917f);if(!i)S.solid(0,-3,r*1.3/n+.5,7.4)
     if(i%2&&k%3!==1)S.b(0,.2,.34+i*.34+.95,r*1.3/n+.05,.06,.06,STAL);if(i%2&&k%3!==1)S.b(0,.2,.34+i*.34+.48,.06,.95,.06,STAL)
     if((k*7+i*3)%5<2){const f=((k*3+i)%5-2)*.5,h=.34+i*.34,c=k+i*4;S.b(f,0,h+.42,.3,.84,.24,0x2b3242);S.b(f,0,h+1.13,.44,.6,.28,TR[c%8]);S.s(f,0,h+1.6,.27,.3,.27,HUD[c%4]);S.s(f,.02,h+1.68,.29,.24,.29,HAR[c%4])}}}}
 })

 // ---- depån: ladorna, garagen med hojar och kiosken
 K.zon(3260,3670,560,()=>{
  const lada=(x,z,a,L,W,h,vagg,tak,o={})=>{const S=S0(x,z,a);S.b(0,0,h/2-.2,L,h+.4,W,vagg);S.solid(0,0,L,W);const v=.12
   for(const r of [-1,1])S.b(0,r*W/4,h+W/4*Math.tan(v)+.06,L+.7,.14,W/2/cos(v)+.45,tak,r*v);for(const f of [-L/2+.02,L/2-.02])S.b(f,0,h+W/8*Math.tan(v),.1,W/4*Math.tan(v)*1.5,W*.6,vagg)
   for(let f=-L/2+.6;f<L/2;f+=1.2)for(const r of [-W/2-.02,W/2+.02])S.b(f,r,h/2,.05,h,.03,vagg-0x080808)
   for(const [f,w,k] of o.port||[]){S.b(f,k*(W/2+.03),1.5,w,3,.06,0xd9d9d3);for(let i=1;i<5;i++)S.b(f,k*(W/2+.07),i*.6,w,.04,.03,0xb4b4ae)}
   for(const [f,k] of o.dorr||[])S.b(f,k*(W/2+.04),1.05,.95,2.1,.06,0x6c2a22)
   for(const [t,f,k,l,b='#1b1d20',c='#ffffff'] of o.skylt||[])S.sign(t,f,k*(W/2+.09),h-.65,l,.8,k>0?0:2,b,c);return S}
  lada(3289,3640,-.27,52,7,3.6,0x4a4f55,0x2f3338,{port:[[-20,3.4,1],[-12,3.4,1],[-4,3.4,1],[4,3.4,1],[12,3.4,1],[20,3.4,1]],dorr:[[-16,1],[0,1],[16,1]],skylt:[['DEPÅ',0,1,6]]})
  lada(3164,3654,-.67,36,13,5,0x26292e,0x33373c,{port:[[-8,4,-1],[0,4,-1],[8,4,-1]],dorr:[[13,1]],skylt:[['MOTORHALLEN',0,1,9,'#26292e','#f2c22e']]})
  lada(3149.5,3725.5,-.56,30,8,3.4,0x2c3035,0x33373c,{dorr:[[-9,1],[4,-1]],skylt:[['KLUBBSTUGAN',0,1,8,'#a8332a']]})
  lada(3363.5,3711,1.27,22,8,3.6,0x4a4f55,0x2f3338,{port:[[-5,4,1],[5,4,1]]})
  {const S=lada(3161.5,3708,1.53,5,3.4,2.6,VIT,0xd6d6d0);S.sign('BILJETTER',0,1.8,2.1,3,.5,0,'#a8332a','#ffffff');S.sign('BILJETTER',0,-1.8,2.1,3,.5,2,'#a8332a','#ffffff')}
  // kiosken vid södra kurvan: tak på stolpar, disk och meny
  {const S=S0(3209,3819.5,.27);S.b(0,0,3.3,15,.16,7.4,0x2f3338);for(const f of [-7,0,7])for(const r of [-3.3,3.3]){S.b(f,r,1.6,.16,3.2,.16,0x5a4632);S.solid(f,r,.2,.2)}
   S.b(0,2.6,1.6,14.6,3.2,.14,0x7a2a22);S.solid(0,2.6,14.6,.2);S.b(0,-.6,.52,11,1.04,.7,0x9b8a72);S.b(0,-.6,1.07,11.2,.06,.85,0xd8d5cc);S.solid(0,-.6,11,.7)
   S.sign('KORV  ·  KAFFE  ·  GLASS',0,-3.76,3.05,11,.7,2,'#a8332a','#ffffff');for(const [t,f] of [['KORV MED BRÖD 25 KR',-3.4],['KAFFE 15 KR',0],['GLASS 20 KR',3.4]])S.sign(t,f,2.5,2.1,3,.5,2,'#1b1d20','#ffffff')
   for(let i=0;i<5;i++)S.cyl(-4+i*.5,-.6,1.22,.08,.26,[0xc8261c,0xf2c22e,0xc8261c,VIT,0x3a6fb5][i]);S.b(3.5,-.6,1.3,.7,.42,.5,STAL);S.b(4.6,1.9,1,.8,2,.7,VIT);S.solid(4.6,1.9,.8,.7)}
  // hojarna: speedwaymotorcyklar utan bromsar, i lagens färger
  const hoj=(S,f,r,c,yaw=0)=>{const B=(u,v,h,w,l,d,q,rz=0)=>S.b(f+u*cos(yaw)-v*sin(yaw),r+u*sin(yaw)+v*cos(yaw),h,w,l,d,q,0,rz,yaw)
   for(const u of [-.68,.72]){const p=[f+u*cos(yaw),r+u*sin(yaw)];S.cyl(...p,.36,.36,u>0?.08:.12,0x17181b,PI/2,0);S.cyl(...p,.36,.26,.14,0x9aa1a8,PI/2,0)}
   B(-.05,0,.5,.75,.07,.07,0x9aa1a8,.1);B(0,0,.42,.3,.4,.2,0x8d959a);B(.1,0,.72,.42,.2,.22,c,-.2);B(-.35,0,.76,.55,.08,.2,SVART);B(-.72,0,.78,.5,.05,.2,c,-.2);B(.58,0,.62,.06,.75,.09,0x9aa1a8,.35);B(.46,0,.98,.05,.05,.78,SVART);B(.62,0,.88,.04,.28,.26,c,.3)}
  // två öppna garage med rött tak: ett bås för varje förare
  for(const [x,z,a,namn] of [[3281,3661.5,1.322,'HEMMALAGET'],[3297.6,3657.5,1.345,'GÄSTERNA']]){const S=S0(x,z,a),L=18,W=7.2,C=namn[0]==='H'?[0x23408a,0xf2c22e]:[0xc8332a,VIT]
   for(const r of [-1,1])S.b(0,r*W/4,3.35,L+.6,.12,W/2+.5,0xa8332a,r*.14);S.b(0,0,1.35,L,2.7,.1,0xd8d3c8);S.solid(0,0,L,.2)
   for(let i=0;i<=5;i++){const f=-L/2+.1+i*(L-.2)/5;for(const r of [-3.4,3.4]){S.b(f,r,1.5,.12,3,.12,VIT);S.solid(f,r,.16,.16)}for(const r of [-1.6,1.6])S.b(f,r,.65,.06,1.3,3,0xc9c4b8)
    VAN.sparr(S,()=>{for(const r of [-1.6,1.6])S.solid(f,r,.1,3)},null)}
   for(let i=0;i<5;i++)for(const r of [-1,1]){const f=-L/2+.1+(i+.5)*(L-.2)/5;if((i*3+(r>0?1:0))%4!==3)hoj(S,f-.3,r*1.9,C[(i+(r>0?1:0))%2],r*1.45);S.b(f+1.2,r*.45,.5,.8,1,.5,i%2?0xc8332a:0x33373c);S.b(f+1.2,r*.45,1.04,.9,.05,.6,STAL);S.s(f+1.05,r*.45,1.2,.27,.27,.3,C[i%2]);S.sign('FÖRARE '+(i+1+(r>0?0:5)),f,r*.07,2.3,1.7,.32,r>0?0:2,'#ffffff','#1b1d20')}
   for(const k of [0,2])S.sign(namn,0,k?-3.7:3.7,2.95,7,.55,k,k&&namn[0]==='H'?'#23408a':namn[0]==='H'?'#23408a':'#c8332a','#ffffff')}
  // randigt tält vid infarten till banan
  {const S=S0(3259.5,3666,.97);for(let i=0;i<6;i++)for(const r of [-1,1])S.b(-4.4+i*1.76,r*2.2,3,1.76,.08,4.7,i%2?VIT:0x8d959a,r*.25);for(const f of [-5.2,0,5.2])for(const r of [-4.3,4.3]){S.b(f,r,1.2,.1,2.4,.1,STAL);S.solid(f,r,.15,.15)}
   hoj(S,-3,-1.2,0x23408a,.3);hoj(S,-1,1.4,0xc8332a,-.2);for(let i=0;i<4;i++)for(let h=0;h<3-i%2;h++)S.cyl(3+i%2*.8,-1.5+floor(i/2)*.8,.13+h*.25,.35,.24,SVART);S.b(2.5,2.6,.75,2.4,.06,.8,0x9b8a72);for(const f of [1.5,3.5])S.b(f,2.6,.37,.06,.74,.7,0x6f624f);S.solid(2.5,2.6,2.4,.8)}
  // traktorn med sladd på innerplanen
  {const S=S0(3206,3691,.5);S.b(0,0,.95,2.3,.75,1,0xd8602a);S.b(-.5,0,1.8,1,1,1,0x22303a);S.b(-.5,0,2.36,1.15,.08,1.15,0xd8602a);for(const r of [-.75,.75]){S.cyl(-.75,r,.62,.62,.36,SVART,PI/2);S.cyl(.8,r,.38,.38,.28,SVART,PI/2)}S.b(-2.4,0,.35,1.2,.12,3,0xb39a2e);for(let i=0;i<8;i++)S.b(-2.6,-1.4+i*.4,.18,.06,.3,.06,SVART);S.solid(0,0,2.6,1.8);S.solid(-2.4,0,1.2,3)}
 })
 // ---- lilla ovalen: låg sarg, två stolpar vid infarten och ett litet domartorn
 K.zon(3328,3725,480,()=>{
  sarg(LITEN,20.7,(x,z)=>hypot(x-3335.8,z-3694.6)<4.6||hypot(x-3337,z-3695.2)<4,(i,S,s,L)=>{S.b(0,0,.45,L+.05,.9,.1,i%2?VIT:0xdcdcd4);S.b(0,0,.92,L+.05,.07,.14,i%2?0x2a5fa8:0xf2c22e);S.b(L/2,-s*.1,.5,.09,1,.09,STAL)},10,5)
  const o=LITEN;linje([punkt(o,o.L*.5,-20),punkt(o,o.L*.5,-11)],.28,.045,0xf2f0e8)
  const S=S0(...punkt(o,o.L*.5,-4),o.t);S.b(0,0,1.5,1.8,.12,1.8,0xb9a27c);for(const f of [-.8,.8])for(const r of [-.8,.8])S.b(f,r,1.4,.1,2.8,.1,0x8a7a5c);S.b(0,0,2.85,2.2,.1,2.2,ROD);S.solid(0,0,1.8,1.8)
 })
}
