// William 0.272: hästarna på Ramsjö gård. De går runt i sina hagar, stannar och betar, och man kan hoppa upp och rida dem.
// ramsjo.js säger var de bor (HASTAR), var staketen står (HOPP) och vilka som tittar ut ur stallet (LUCKOR). Var en häst som ingen har rört
// befinner sig räknas ut ur rummets gemensamma klocka, så alla ser samma sak. En häst man rider är ett fordon av sort 5 (som cyklarna)
// med typ 9: då sköter spelet redan körningen, nätet och hur man kliver på och av. Måtten: framåt är +z, marken är 0.
import * as T from './three.js'
import {Bygg} from './trafikbilar.js'
import {MOT} from './mot.js'
const {PI,sin,cos,min,max,abs,hypot,atan2,floor,exp,round}=Math
export const TYP=9
// ---------- allt som går att ställa in
export const HASTSPEC=['Häst','Hö och morötter',4.4,46,1.15,.35,1.6,.1,.45,.9,.5]   // samma ordning som cykeln i ride() i game.js. Fjärde talet är toppfarten i km/h
const GANG=1.05,BYTE=34        // hur fort de går i hagen (m/s) och hur ofta (s) de går till ett nytt ställe
const HOPPH=1.25,HOPPL=2.9     // hur högt och hur långt före staketet hästen hoppar
const HEM=180                  // så länge (s) står en häst man har lämnat kvar innan den är hemma i hagen igen
export const HASTAR=[],HOPP=[],LUCKOR=[],VAND=[]
const NAMN=['Stjärna','Balder','Lakrits','Molly','Zorro','Saga','Kakan','Prins','Smulan','Texas','Freja','Bamse','Vilda','Knut','Pärlan','Rocky','Lova','Greven','Nougat','Tindra','Loke','Muffin','Sigge','Ronja']
const kl=(v,a,b)=>max(a,min(b,v)),nu=()=>(globalThis.KVM?.now?.()??Date.now())/1e3,slump=(a,b)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)},mjuk=t=>t*t*(3-2*t)

// ---------- delarna. Vitt i modellen = hästens egen färg, mörkare = hovar, mule och ögon
const V=0xffffff,M=0xb9b0a8,MORK=0x3a3230
const ring=(cx,cy,cz,rx,ry,lut=0,n=10)=>Array.from({length:n+1},(_,i)=>{const a=i/n*PI*2,u=cos(a)*rx,v=sin(a)*ry;return [cx+u,cy+v*cos(lut),cz+v*sin(lut)]})
// mjuka ytor: hörn på samma ställe delar normal, om ytorna inte viker sig för tvärt
const geo=f=>{const b=new Bygg();f(b);const g=b.geo(),p=g.attributes.position,n=g.attributes.normal,M=new Map(),k=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>round(v*500)).join()
 for(let i=0;i<p.count;i++){const q=k(i);if(!M.has(q))M.set(q,[]);M.get(q).push([n.getX(i),n.getY(i),n.getZ(i)])}
 const ny=[];for(let i=0;i<p.count;i++){const a=[n.getX(i),n.getY(i),n.getZ(i)],s=[0,0,0];for(const b of M.get(k(i))){const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];if(abs(d)<.45)continue;const t=d<0?-1:1;for(let j=0;j<3;j++)s[j]+=b[j]*t}const l=hypot(...s)||1;ny.push(s[0]/l,s[1]/l,s[2]/l)}
 g.setAttribute('normal',new T.Float32BufferAttribute(ny,3));return g}
const G={
 kropp:geo(b=>b.loft([[-1.06,1.25,.1,.13],[-1.0,1.25,.22,.27],[-.82,1.25,.31,.36],[-.55,1.22,.335,.37],[-.2,1.17,.335,.36],[.15,1.16,.335,.37],[.45,1.2,.31,.38],[.68,1.24,.25,.35],[.84,1.24,.17,.25],[.9,1.24,.08,.12]].map(([z,y,x,h])=>ring(0,y,z,x,h)),(i,j)=>j>=6&&j<=9&&i>3&&i<8?0xe6e0da:V)),
 hals:geo(b=>{   // halsen och huvudet, nollan är där halsen börjar
  b.loft([[-.02,-.12,.17,.33],[.2,.1,.135,.25],[.46,.3,.105,.19],[.68,.44,.09,.15],[.79,.5,.075,.11]].map(([y,z,x,h])=>ring(0,y,z,x,h,-.85)),V)
  b.loft([[.82,.42,.08,.1],[.78,.52,.115,.155],[.69,.68,.105,.145],[.56,.87,.075,.1],[.47,1.0,.066,.078],[.42,1.07,.055,.06]].map(([y,z,x,h])=>ring(0,y,z,x,h,.62)),(i)=>i>3?0x8d837c:V)
  for(const s of [-1,1]){b.stav([s*.06,.88,.44],[s*.075,1.05,.45],.06,.035,V);b.stav([s*.075,1.05,.45],[s*.07,1.1,.46],.03,.02,V);b.box(s*.108,.76,.62,.02,.045,.05,0x15100e);b.box(s*.055,.47,1.02,.025,.035,.03,0x2a211e)}}),
 man:geo(b=>{const L=[[.12,-.2],[.32,-.04],[.52,.12],[.7,.25],[.86,.38]];for(let i=1;i<L.length;i++){const [y,z]=L[i-1],[Y,Z]=L[i];b.stav([.0,y,z],[0,Y,Z],.085,.2,V);b.box(.115-.01*i,(y+Y)/2-.07,(z+Z)/2+.07,.055,.36,.21,i%2?V:0xe0e0e0,-.5);b.box(-.07,(y+Y)/2+.0,(z+Z)/2+.05,.04,.16,.2,V,-.6)}
  b.stav([0,.9,.4],[0,.77,.6],.08,.045,V)}),
 blas:geo(b=>{b.stav([0,.86,.6],[0,.6,.96],.055,.02,V)}),
 svans:geo(b=>b.loft([[0,0,.05,.05],[-.1,-.1,.075,.075],[-.42,-.18,.12,.1],[-.75,-.17,.1,.08],[-.98,-.14,.03,.03]].map(([y,z,x,h])=>ring(0,y,z,x,h,PI/2,7)),(i,j)=>j%2?V:0xe2e2e2)),
 ovre:geo(b=>b.loft([[.12,0,.1,.15],[-.05,0,.105,.15],[-.28,.0,.075,.1],[-.5,0,.052,.062]].map(([y,z,x,h])=>ring(0,y,z,x,h,PI/2,8)),V)),
 nedre:geo(b=>{b.loft([[.03,0,.056,.066],[-.06,0,.052,.06],[-.3,0,.036,.042],[-.41,.01,.047,.055],[-.46,.03,.045,.055]].map(([y,z,x,h])=>ring(0,y,z,x,h,PI/2,8)),(i)=>i>2?0xa89f98:V);b.loft([[-.46,.03,.052,.06],[-.55,.05,.068,.08]].map(([y,z,x,h])=>ring(0,y,z,x,h,PI/2,8)),MORK)}),
 sadel:geo(b=>{b.loft([[-.42,1.55,.2],[-.3,1.6,.2],[-.05,1.575,.2],[.12,1.63,.17],[.17,1.66,.1]].map(([z,y,w])=>[[-w,y-.05,z],[-w*.6,y,z],[w*.6,y,z],[w,y-.05,z]]),0x5a3218)
  b.loft([[-.45,.35],[.2,.35]].map(([z,w])=>[[-w,1.18,z],[-w*.93,1.4,z],[-w*.55,1.545,z],[w*.55,1.545,z],[w*.93,1.4,z],[w,1.18,z]]),0xf2efe6,false)
  for(const s of [-1,1]){b.stav([s*.34,1.45,.0],[s*.39,.98,.06],.02,.05,0x3c2110);b.box(s*.4,.93,.08,.05,.035,.14,0xb4babf);b.stav([s*.345,1.4,.02],[s*.345,1.0,.02],.015,.09,0x6a4022)}b.stav([-.33,.98,.05],[.33,.98,.05],.03,.09,0x3c2110)}),
 trans:geo(b=>{for(const s of [-1,1]){b.stav([s*.12,.84,.5],[s*.085,.5,.95],.015,.03,0x3c2110);b.stav([s*.09,.5,.95],[s*.16,.42,-.25],.014,.02,0x3c2110)}b.stav([-.1,.62,.9],[.1,.62,.9],.02,.03,0x3c2110);b.stav([-.115,.87,.52],[.115,.87,.52],.02,.03,0x3c2110)})}
const FASTA=new Set(['sadel','trans']),BEN=[[.17,1.05,.6,1],[-.17,1.05,.6,1],[.18,1.09,-.72,1.04],[-.18,1.09,-.72,1.04]]

// ---------- gångarterna: när varje ben (vänster fram, höger fram, vänster bak, höger bak) sätts ner, hur långt de svingar och steglängden
const ART={skritt:{t:[.25,.75,0,.5],a:.34,b:.75,L:1.75,mark:.62},trav:{t:[0,.5,.5,0],a:.46,b:1.2,L:2.7,mark:.5},galopp:{t:[.62,.78,.05,.24],a:.72,b:1.5,L:4.4,mark:.36}}
const art=v=>v<2.1?ART.skritt:v<5.2?ART.trav:ART.galopp
// ställer hästen. s: {ph steg (varv), v fart, bet 0–1 huvudet i gräset, nick, t tid}. ut(del, matrisen, nummer) får varje del i hästens egna mått
const E=new T.Euler(),Q=new T.Quaternion(),P0=new T.Vector3(),S0=new T.Vector3(),mA=new T.Matrix4(),mB=new T.Matrix4(),mC=new T.Matrix4()
const led=(m,x,y,z,rx,ry=0,rz=0,sy=1)=>m.compose(P0.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),S0.set(1,sy,1))
export function stallning(s){const g=art(s.v),k=min(1,s.v/.6),p=s.ph*PI*2
 return g===ART.skritt?{y:.012*sin(p*2)*k,x:0}:g===ART.trav?{y:.045*abs(sin(p*2)),x:-.02}:{y:.1*sin(p+.6)+.03,x:.075*sin(p+2.2)}}
function rita(s,ut){
 const g=art(s.v),k=min(1,s.v/.6),K=stallning(s);led(mA,0,K.y,0,-K.x)
 ut('kropp',mA,0);if(s.sadel)ut('sadel',mA,0)
 const gung=g===ART.galopp?.13*sin(s.ph*PI*2+1.1):.05*sin(s.ph*PI*4)*k
 mB.multiplyMatrices(mA,led(mC,0,1.38,.62,s.bet*1.78+(g===ART.galopp?.32:0)+gung+(s.nick||0),(s.vrid||0)*(1-s.bet)));ut('hals',mB,0);ut('man',mB,0);if(s.blas)ut('blas',mB,0);if(s.sadel)ut('trans',mB,0)
 mB.multiplyMatrices(mA,led(mC,0,1.42,-1.0,min(.95,.1+s.v*.09),0,.16*sin(s.t*1.7+s.nr)*(1-.6*k)));ut('svans',mB,0)
 for(let i=0;i<4;i++){const [x,y,z,h]=BEN[i],q=(s.ph+g.t[i])%1;let a,b
  if(q<g.mark){a=-g.a+2*g.a*q/g.mark;b=.04}else{const r=(q-g.mark)/(1-g.mark);a=g.a-2*g.a*mjuk(r);b=.04+g.b*sin(r*PI)}
  a*=k;b*=k;if(s.hopp>.05){const e=min(1,s.hopp*1.4);a+=((i<2?-1.05:.75)-a)*e;b+=((i<2?1.75:.9)-b)*e}
  mB.multiplyMatrices(mA,led(mC,x,y,z,a,0,0,h));ut('ovre',mB,i)
  mB.multiply(led(mC,0,-.49,0,b));ut('nedre',mB,i)}}

// ---------- hoppet: nära ett staket lyfter hästen, om den är på väg rakt mot det. Räknas ur läget, så alla ser samma hopp
export function hojdHopp(x,z,yaw){
 if(x<-60||x>260||z<-2190||z>-1860)return 0;const fx=sin(yaw),fz=cos(yaw);let b=0
 for(const q of HOPP){const dx=x-q[0],dz=z-q[1];if(abs(dx)>6||abs(dz)>6)continue;const c=cos(q[3]),s=sin(q[3]),lang=dx*c+dz*s,tvar=dz*c-dx*s;if(abs(lang)>q[2]/2+.25||abs(tvar)>HOPPL)continue
  const rakt=abs(fz*c-fx*s);if(rakt<.35)continue;const u=tvar/HOPPL,h=1-u*u;if(h>b)b=h}
 return b}

// ---------- en egen häst (den man rider, och de andras). u.tramp(ph,rull) är samma krok som cykeln har: rull ökar med sträckan/.345
export function hastModell(nr=0){
 const h=HASTAR[nr]||{c:0x6e4327,man:0x2b2624,nr:0},m=new T.Group(),delar={},matc=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,color:h.c}),matm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,color:h.man}),matf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const inre=new T.Group();m.add(inre)
 for(const d in G){const n=d==='ovre'||d==='nedre'?4:1;delar[d]=Array.from({length:n},()=>{const q=new T.Mesh(G[d],FASTA.has(d)||d==='blas'?matf:d==='man'||d==='svans'?matm:matc);q.matrixAutoUpdate=false;q.castShadow=q.receiveShadow=true;inre.add(q);return q})}
 delar.blas[0].visible=!!h.blas
 const s={ph:0,v:0,bet:0,t:0,nr,sadel:true,blas:h.blas,hopp:0},u=m.userData;let rull=null,sist=performance.now(),lyft=0,takt=-1
 u.s=s;u.inre=inre
 u.tramp=(_,r)=>{const t=performance.now(),dt=min(.1,(t-sist)/1e3);if(dt<.002&&rull!=null)return;const d=rull==null?0:kl((r-rull)*.345,0,3);rull=r;sist=t
  if(dt>0)s.v+=(d/dt-s.v)*(1-exp(-dt*7));s.ph+=d/art(s.v).L;s.t=t/1e3
  const mal=s.v>1?hojdHopp(m.position.x,m.position.z,m.rotation.y):0;lyft+=(mal-lyft)*(1-exp(-dt*14));s.hopp=lyft;inre.position.y=lyft*HOPPH-.06
  rita(s,(del,M4,i)=>delar[del][i].matrix.copy(M4))
  const n=floor(s.ph*(s.v>5.2?3:4));if(n!==takt){takt=n;if(s.v>.4&&lyft<.3&&u.egen)MOT.ton(118+(n%3)*22,min(.16,.05+s.v*.009),.05,'triangle')}}
 u.tramp(0,0);return m}
// ryttaren: höften i sadeln, ett ben på var sida och händerna om tyglarna
const cq=new T.Quaternion(),cx=new T.Vector3(1,0,0),cv=new T.Vector3()
export function ryttare(r,m){
 const u=m.userData,q=m.position,l=u.sist;if(l){const d=hypot(q.x-l[0],q.z-l[1]);if(d<3)u.rull=(u.rull||0)+d/.345}
 u.sist=[q.x,q.z];u.tramp(0,u.rull||0)
 const s=u.s,K=stallning(s),L=.05+(s.v>5.2?.3:0)+s.hopp*.25,g=r.g,st=g.scale.y,hy=1.63+K.y+u.inre.position.y+(s.v>2.1&&s.v<5.2?.05*max(0,sin(s.ph*PI*4)):0),hz=-.1
 g.visible=m.visible;g.quaternion.copy(m.quaternion).multiply(cq.setFromAxisAngle(cx,L));cv.set(0,hy-.874*st*cos(L),hz-.874*st*sin(L)).applyQuaternion(m.quaternion);g.position.copy(q).add(cv)
 for(const [hip,knee,k] of r.legs){hip.position.z=0;hip.rotation.set(-.62-L,0,k*.44);knee.rotation.x=.78}
 for(const [arm,k,e] of r.arms){arm.position.z=0;arm.rotation.set(-.72+.05*sin(s.ph*PI*2),0,-k*.12);e.rotation.x=-.62;e.rotation.z=0}
 if(r.head)r.head.rotation.x=-L*.8}

// ---------- var en fri häst är just nu: [x,z,a,fart,steg,bet]
function vandra(h,t){
 if(h.ring){const [cx,cz,rx,rz,vr,v]=h.ring,om=v/((rx+rz)/2),w=(t*om+h.fas)%(PI*2),X=rx*cos(w),Z=rz*sin(w),dX=-rx*sin(w),dZ=rz*cos(w),c=cos(vr),s=sin(vr)
  return [cx+X*c-Z*s,cz+X*s+Z*c,atan2(dX*s+dZ*c,dX*c-dZ*s),v*hypot(dX,dZ)/((rx+rz)/2),t*v/art(v).L+h.nr*.37,0]}
 const [cx,cz,w,d,del]=h.hage,T0=BYTE+slump(h.nr,3)*12,u=t/T0+slump(h.nr,5),n=floor(u),s=(u-n)*T0
 const mal=i=>{i%=9973;const a=slump(h.nr+1,i+.5),b=slump(h.nr+7,i+.25);return [cx+w*(del<0?-.32+a*.26:del>0?.06+a*.26:-.3+a*.6),cz+d*(-.1+b*.42)]}
 const p=mal(n-1),q=mal(n),o=mal(n-2),L=hypot(q[0]-p[0],q[1]-p[1]),a=atan2(q[1]-p[1],q[0]-p[0]),a0=atan2(p[1]-o[1],p[0]-o[0]),dv=atan2(sin(a-a0),cos(a-a0)),TV=1.2+abs(dv)*.8,TG=L/GANG
 if(s<TV)return [p[0],p[1],a0+dv*mjuk(s/TV),.45,s*.3,0]
 if(s<TV+TG)return [p[0]+(q[0]-p[0])*(s-TV)/TG,p[1]+(q[1]-p[1])*(s-TV)/TG,a,GANG,(s-TV)*GANG/ART.skritt.L,0]
 const r=s-TV-TG,kvar=T0-s,tittar=slump(h.nr,n)<.4&&r%11>7?.75:0
 return [q[0],q[1],a,0,0,mjuk(kl(r/1.5,0,1))*mjuk(kl(kvar/1.5,0,1))*(1-tittar*mjuk(kl((r%11-7)/.8,0,1))*mjuk(kl((11-r%11)/.8,0,1)))]}

// ---------- det som ritas: alla hästar på en gång, en InstancedMesh per kroppsdel
let A=null,nat=null,karusell=null,sistHem=0
const MAXN=70,bas=new T.Matrix4(),tot=new T.Matrix4(),farg=new T.Color(),ett=new T.Vector3(1,1,1)
function bygg(){
 nat={};for(const d in G){if(FASTA.has(d))continue;const n=MAXN*(d==='ovre'||d==='nedre'?4:1),m=new T.InstancedMesh(G[d],new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),n);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=0;globalThis.KVscene.add(m);nat[d]=m}
 if(VAND[0]){const [x,z,y]=VAND[0],b=new Bygg();for(let i=0;i<4;i++){const t=i/4*PI*2,c=cos(t),s=sin(t);b.stav([0,2.5,0],[c*8.7,2.5,s*8.7],.1,.1,0x3a3d42);b.stav([c*5,1.3,s*5],[c*8.7,1.3,s*8.7],.05,1.5,0x55606a);for(const r of [5.2,8.5])b.stav([c*r,2.5,s*r],[c*r,2,s*r],.05,.05,0x3a3d42)}
  karusell=new T.Mesh(b.geo(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));karusell.position.set(x,y,z);karusell.castShadow=true;globalThis.KVscene.add(karusell)}}
function lagg(h,x,y,z,yaw,s,bara){
 bas.compose(P0.set(x,y,z),Q.setFromEuler(E.set(0,yaw,0)),ett)
 rita(s,(d,m,i)=>{const n=nat[d];if(!n||bara&&!bara.has(d)||n.count>=n.instanceMatrix.count)return;tot.multiplyMatrices(bas,m);n.setMatrixAt(n.count,tot);n.setColorAt(n.count,farg.set(d==='blas'?0xf2ede4:d==='man'||d==='svans'?h.man:h.c));n.count++})}
const HUVUD=new Set(['hals','man','blas'])
export const HAST=globalThis.KVHAST={
 init(a){A=a;for(const v of globalThis.PL?.rides||[])if(v.typ===TYP)HASTAR[v.f].v=v},
 pa:P=>P.small===5&&!P.park&&P.loan?.ride?.typ===TYP,   // sitter jag på en häst?
 hem:v=>!!v.hem,
 // körs före att spelet ritar och letar efter fordon
 tick(P){
  if(!A||A.home()||!globalThis.KVscene)return
  const t=nu(),nara=hypot(P.x-90,P.z+2020)<620;if(!nat){if(!nara)return;bygg()}
  for(const d in nat)nat[d].count=0
  for(const h of HASTAR){const v=h.v;if(!v)continue
   if(v.x>=19999)v.hem=true   // ägaren har släppt hem hästen
   else if(v.ts&&v.mine&&P.loan?.ride===v){v.hem=false;v.lamT=0}
   if(v.ts&&v.mine&&!v.hem&&P.loan?.ride!==v){v.lamT||=t;if(t-v.lamT>HEM&&hypot(P.x-v.x,P.z-v.z)>60)v.hem=true}
   const fri=!v.ts||v.hem;let s
   if(fri&&!v.flak){if(!nara)continue;const [x,z,a,fart,ph,bet]=vandra(h,t);v.x=x;v.z=z;v.a=a;s={ph,v:fart,bet,t,nr:h.nr,blas:h.blas,hopp:h.ring?hojdHopp(x,z,PI/2-a):0}}
   else s={ph:0,v:0,bet:.5+.5*sin(t*.23+h.nr)>.35?1:0,t,nr:h.nr,blas:h.blas,hopp:0}
   h.bet=(h.bet??s.bet)+(s.bet-(h.bet??s.bet))*.05;if(!fri)s.bet=h.bet
   if(P.loan?.ride===v||v.remote||v.flak||hypot(v.x-P.x,v.z-P.z)>420)continue
   lagg(h,v.x,A.hojd(v.x,v.z)+.03+s.hopp*HOPPH,v.z,PI/2-v.a,s)}
  if(nara){for(const l of LUCKOR)lagg(l,l.x,l.y,l.z,PI/2-l.a,{ph:0,v:0,bet:0,t,nr:l.nr,blas:l.blas,nick:.12*sin(t*.7+l.nr)+.1,vrid:.45*sin(t*.31+l.nr*2)},HUVUD)
   if(karusell){const [x,z,y]=VAND[0],w=(t*.17)%(PI*2);karusell.rotation.y=-w;for(let i=0;i<2;i++){const h=VAND[0][3][i],u=w+PI/4+i*PI;lagg(h,x+6.9*cos(u),y,z+6.9*sin(u),-u,{ph:t*.17*6.9/ART.skritt.L+i*.4,v:1.17,bet:0,t,nr:i,blas:i===1})}}}
  for(const d in nat){const n=nat[d];n.instanceMatrix.needsUpdate=true;n.instanceColor.needsUpdate=true;n.visible=n.count>0}},
 namn:i=>NAMN[i%NAMN.length],_:{vandra,HASTAR,HOPP,LUCKOR}}
export const hastRides=()=>HASTAR.map((h,i)=>({kind:5,typ:TYP,f:i,name:NAMN[i%NAMN.length],x:h.x,z:h.z,a:h.a}))
