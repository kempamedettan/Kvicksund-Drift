// William 0.160: Lindströms fiske (garaget på Västra Rasholmsvägen 4, efter Street View).
// William 0.160: Småbåtshamnen (Båtklubb Kvicksund, väster om Kvicksundsbron), byggd efter satellitbild och bilder från väg 56:
// bryggan längs östra kanten med privata båtar, bryggan med tvärbommar i väster, den gröna båtkranen längst ut (trasig sedan många år),
// båtar på bockar, folk på bryggorna, en båt som kommer på besök och det polska fiskegänget på udden.
//
// lindstrom(D,K) och smabat(D,K) körs i platser.js och lägger ut allt som står still. hamnen(api) körs i life.js: folket, porten och
// besöksbåten. K är byggverktygen från platser.js.
import {HINDER} from './stensjostrand.js'
import {heightAt} from './terrain.js'
import {stall} from './parkerade.js'
import {BAT} from './batar.js'
const {cos,sin,atan2,hypot,PI,min,max,abs,floor}=Math
const at=(x,z,a,f,r)=>[x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r]

// en smal balk mellan två punkter, som en lista trianglar
function stang(p,q,t){
 const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=hypot(...d)||1,u=d.map(v=>v/l),n=abs(u[1])<.9?[u[2],0,-u[0]]:[1,0,0],nl=hypot(...n),a=n.map(v=>v/nl*t/2)
 const b=[u[1]*a[2]-u[2]*a[1],u[2]*a[0]-u[0]*a[2],u[0]*a[1]-u[1]*a[0]],h=[],o=[]
 for(const e of [p,q])for(const [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]])h.push([0,1,2].map(k=>e[k]+a[k]*i+b[k]*j))
 for(let i=0;i<4;i++){const j=(i+1)%4;o.push(...h[i],...h[j],...h[j+4],...h[i],...h[j+4],...h[i+4])}
 return o}

// ---------------------------------------------------------------- Lindströms fiske
const LF={a:-2.02,L:6.6,W:6.4,H:2.4,port:[-2.8,-.2],portH:2.08}
export function lindstrom(D,K){
 const {a,L,W,H}=LF,x=-345.2,z=-1297,[lo,hi]=K.span(D,x,z,a,L,W),y0=hi+.03,S=K.site(x,z,a,y0,D),{b,cyl,s,solid,pad,room,sign,light,glow,roof}=S
 Object.assign(LF,{x,z,y0});globalThis.KVLIND={x:S.P(-.9,-1.5)[0],z:S.P(-.9,-1.5)[1],r:3.4,port:S.P(L/2,-1.5)}
 const PANEL=0xcfcabd,MORK=0x2f3236,VIT=0xf6f5f0,INNE=0xe6e0d2
 for(let i=D.fences.length-1;i>=0;i--){const [u,v]=D.fences[i][0];if(abs(u+356.5)<.2&&abs(v+1303.46)<.2)D.fences.splice(i,1)}   // häcken som stod tvärs över uppfarten
 K.GLANTOR.push([[-9,-6.5],[14,-6.5],[14,7],[-9,7]].map(([f,r])=>S.P(f,r)))
 b(0,0,-(hi-lo)/2-.1,L+.1,hi-lo+.3,W+.1,0x8b8780)                               // sockel
 for(const k of [-1,1]){b(0,k*W/2,H/2,L,H,.14,PANEL);b(0,k*(W/2-.09),H/2,L-.1,H,.03,INNE);solid(0,k*W/2,L,.25);for(let f=-L/2+.2;f<L/2;f+=.3)b(f,k*(W/2+.08),H/2,.03,H,.02,0xb9b4a6)}
 b(-L/2,0,H/2,.14,H,W,PANEL);b(-L/2+.09,0,H/2,.03,H,W-.1,INNE);solid(-L/2,0,.25,W)
 // fronten mot gatan: vit garageport till höger, dörr med rött draperi till vänster (sett från gatan)
 const F=L/2,[p0,p1]=LF.port,PH=LF.portH,ruta=(r0,r1,h0,h1)=>b(F,(r0+r1)/2,(h0+h1)/2,.14,h1-h0,r1-r0,PANEL)
 ruta(-W/2,p0,0,H);ruta(p0,p1,PH,H);ruta(p1,W/2,0,H);solid(F,(-W/2+p0)/2,.25,p0+W/2);solid(F,(p1+W/2)/2,.25,W/2-p1)
 for(let r=-W/2+.15;r<W/2;r+=.3)if(r<p0||r>p1)b(F+.08,r,H/2,.02,H,.03,0xb9b4a6);else b(F+.08,r,(PH+H)/2,.02,H-PH,.03,0xb9b4a6)
 for(const r of [p0,p1])b(F+.09,r,PH/2,.05,PH,.12,VIT);b(F+.09,(p0+p1)/2,PH+.05,.05,.12,p1-p0+.12,VIT)
 b(F+.1,1.6,1.02,.05,2.04,1.3,VIT);b(F+.13,1.6,1.12,.02,1.6,1.02,0x9c2230);for(const r of [1.25,1.45,1.65,1.85])b(F+.145,r,1.12,.01,1.6,.05,0x7d1824);b(F+.15,1.6,1.12,.02,1.66,.05,VIT);b(F+.17,2.12,1,.06,.05,.12,0x8f9498)
 // taket: mörkt och lågt med vita vindskivor
 roof(0,0,H,L+.9,W+.9,1.35,0,0,MORK,PANEL)
 for(const f of [-1,1])for(const k of [-1,1])S.quad([[f*(L/2+.47),k*(W/2+.47),H-.02],[f*(L/2+.47),0,H+1.36],[f*(L/2+.47),0,H+1.16],[f*(L/2+.47),k*(W/2+.47),H-.22]],VIT)
 b(F+.53,0,H+.42,.05,.62,4,0x1d4e7a);sign('Lindströms fiske',F+.57,0,H+.42,3.9,.56,1,'#1d4e7a','#ffffff')
 light(F+1,-1.5,2.3,0xffe2b8,.8);light(0,0,2.2,0xfff1d6,1.1);glow(0,0,H-.05,3.4,.05,.16,0xffffff)
 // inne: golv, disk med vågen, hylla med drag och spön på bakväggen
 b(0,0,.01,L-.2,.04,W-.2,0x8d8c88);pad(0,0,L-.1,W-.1,.03);room(0,0,L-.3,W-.3)
 b(-1.9,-1.4,.5,.6,1,2.2,0x9b7653);b(-1.9,-1.4,1.02,.72,.05,2.4,0xc9a57c);b(-1.9,-2.1,1.13,.3,.16,.34,0xd6dadd);b(-1.9,-2.1,1.24,.34,.03,.42,0xaab0b5);solid(-1.9,-1.4,.7,2.4)
 b(-1.95,-.7,1.09,.34,.1,.24,0x7c8b94);for(let i=0;i<4;i++)cyl(-1.8+.12*(i%2),-1.55+i*.16,1.1,.05,.1,[0xe8302a,0xfab623,0x2f7d4a,0x2964d8][i])
 for(const [i,c] of [0xb0773f,0x2f6fd0,0x1d1f26,0x8a2f2a,0x3b7d4f,0xb0773f].entries()){const r=-2.7+i*.36;b(-L/2+.2,r,1.35,.03,2.1,.03,c);b(-L/2+.24,r,.75,.07,.08,.09,0x9aa5ad)}b(-L/2+.18,-1.8,1.7,.05,.06,2.4,0x6b4a2f);b(-L/2+.18,-1.8,.5,.05,.06,2.4,0x6b4a2f)
 for(const h of [.6,1.15,1.7]){b(-L/2+.35,1.6,h,.45,.04,2.4,0xb28a60);for(let i=0;i<6;i++)b(-L/2+.35,.65+i*.38,h+.12,.28,.2,.26,[0xe05a2b,0x2c6fa8,0xf0c22e,0x3b7d4f,0xd8d4c8,0x8a2f2a][(i+h*4|0)%6])}
 b(1.4,2.75,.45,1.5,.85,.65,0xf4f6f7);b(1.4,2.75,.89,1.52,.04,.67,0xdfe6ea);sign('MASK',1.4,2.41,.5,.7,.24,2,'#f4f6f7','#8a2f2a');solid(1.4,2.75,1.5,.7)
 // en uppstoppad gädda på väggen
 b(.2,W/2-.13,1.85,1.5,.5,.04,0x6b4a2f);s(.1,W/2-.2,1.85,1,.24,.12,0x55793f);s(.68,W/2-.2,1.84,.42,.14,.1,0x55793f);b(-.5,W/2-.2,1.85,.22,.3,.04,0x7c5a30)
 // utanför: gatsten, sopkärl, fiskelådor, hinkar, ett lågt skärmtak med ved, blodboken och poolen
 K.area([[F,-3.4],[F,3],[14,2.6],[14,-6],[F+2.6,-6],[F+2,-3.4]].map(([f,r])=>S.P(f,r)),.035,0x9d9389)
 for(let f=F+1;f<13.5;f+=1.1)K.area([[f,-5],[f,2.4],[f+.05,2.4],[f+.05,-5]].map(([f,r])=>S.P(f,r)),.045,0x877d74)
 const g=(f,r)=>S.ground(f,r)
 for(let i=0;i<4;i++){const r=-3.75-i*.68,f=F-.5,h=g(f,r);K.kross('tunna',...S.P(f,r),()=>{b(f,r,h+.52,.62,.92,.56,0x2f6b3c);b(f,r,h+1.02,.68,.08,.6,0x285a33)});solid(f,r,.65,.6)}
 for(const [f,r,h] of [[F+.5,.35,0],[F+.5,.35,.32],[F+1.05,.4,0]]){b(f,r,g(f,r)+h+.16,.5,.3,.62,0x2f7d4a);b(f,r,g(f,r)+h+.27,.4,.1,.52,0x1e5532)}
 for(const [f,r,c] of [[F+.5,2.65,0x2964d8],[F+.85,2.8,0xf2f2ef],[F+.45,3.05,0x2f7d4a]])cyl(f,r,g(f,r)+.17,.16,.34,c)
 for(const f of [-2.6,0,2.6])b(f,W/2+1.75,1,.1,2.1,.1,0x6b4a2f);S.quad([[-3,W/2+.05,2.32],[3,W/2+.05,2.32],[3,W/2+2,1.98],[-3,W/2+2,1.98]],0x4a4d50)
 for(let i=0;i<14;i++)for(let j=0;j<4;j++)cyl(-2.4+j*1.1,W/2+.4+(i%5)*.2,g(-2,W/2+.5)+.12+floor(i/5)*.2,.095,1,i%2?0xb98a5c:0x9a7048,0,PI/2)
 {const [f,r]=[5.2,6.4],h=g(f,r);cyl(f,r,h+1.8,.32,3.6,0x5b4a42);for(const [p,q,u,w] of [[0,0,5.6,5.6],[1.5,1,4.7,3.6],[-1.4,.9,4.9,3.8],[.4,-1.6,4.6,3.6],[-.3,.3,7.4,3.6]])s(f+p,r+q,h+u,w,w*.8,w,p?0x5e2429:0x6b2a2f);solid(f,r,.7,.7)}
 {const [f,r]=[8.6,-9],h=g(f,r);cyl(f,r,h+.45,1.9,.9,0x9aa3a8);cyl(f,r,h+.86,1.78,.06,0x4fb3d6);solid(f,r,3.4,3.4)}
 stall(...S.P(8.2,-4.3),a)
 K.labels.push(['Lindströms fiske',x,z])
}

// ---------------------------------------------------------------- Småbåtshamnen
// båtens skrov som trianglar, i egna koordinater: f framåt, h upp från vattnet, r åt höger
function skrov(typ,farg,rand){
 const ut=[],T=(c,...p)=>ut.push([c,p]),fyr=(c,p,q,r,s)=>T(c,...p,...q,...r,...p,...r,...s)
 const [L,W,H]=typ==='segel'?[7.4,2.4,.95]:typ==='eka'?[4,1.55,.5]:[5.8,2.2,.85]
 const kant=k=>[[-L/2,-W*.4],[-L*.1,-W/2],[L*.22,-W*.4],[L/2,0],[L*.22,W*.4],[-L*.1,W/2],[-L/2,W*.4]].map(([f,r])=>[f*(k?.86:1),k?-.35:H*(f>L*.3?1.16:1),r*(k?.55:1)])
 const o=kant(0),u=kant(1),mitt=o.map((p,i)=>p.map((v,j)=>v*.72+u[i][j]*.28))
 for(let i=0;i<7;i++){const j=(i+1)%7;fyr(farg,mitt[i],mitt[j],u[j],u[i]);fyr(rand,o[i],o[j],mitt[j],mitt[i])}
 const dh=H-(typ==='eka'?.3:.1),d=o.map(([f,,r])=>[f*.97,dh,r*.93]);for(let i=1;i<6;i++)T(typ==='eka'?0xa9794a:0xe9e2d2,...d[0],...d[i],...d[i+1])
 const lada=(c,f,h,r,l,b,w)=>{const p=(i,j,k)=>[f+i*l/2,h+j*b/2,r+k*w/2];for(const [n,m] of [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const q=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>n===0?p(m,s,t):n===1?p(s,m,t):p(s,t,m));fyr(c,...q)}}
 if(typ==='segel'){lada(0xf6f5f0,.5,H+.18,0,2.6,.5,1.3);lada(0x365364,.5,H+.2,0,2.2,.2,1.33);lada(0x7a5634,-2.2,H+.02,0,1.7,.1,1.2);T(0xd9dde0,...stang([.9,H,0],[.9,9.2,0],.11));T(0xd9dde0,...stang([.9,1.95,0],[-2.6,1.9,0],.09));T(0xf3efe4,...stang([.7,2.08,0],[-2.5,2.03,0],.24));for(const q of [[L/2,H,0],[-L/2,H,0],[.7,H,W/2],[.7,H,-W/2]])T(0x9aa3a8,...stang([.9,9.1,0],q,.02))}
 else if(typ==='eka'){for(const f of [-1,.4])lada(0xc49a68,f,H-.08,0,.32,.05,1.35);lada(0x22262a,-2.05,H+.1,0,.3,.5,.26)}
 else{lada(0xf6f5f0,.7,H+.12,0,1.7,.3,1.6);fyr(0x2d5167,[.75,H+.28,-.85],[.75,H+.28,.85],[.35,H+.85,.78],[.35,H+.85,-.78]);for(const r of [-.45,.45])lada(0x8a5a34,-.6,H+.12,r,.6,.5,.55);lada(0x8a5a34,-2,H+.06,0,.6,.34,1.6);lada(0x22262a,-3.05,H+.05,0,.42,.85,.42);if(typ==='ruff'){lada(0xf6f5f0,.3,H+.75,0,2,1,1.7);lada(0x365364,.3,H+.88,0,2.04,.42,1.74)}}
 return {ut,L,W,H}}
const FARG=[[0xf4f2ea,0x235378],[0xf4f2ea,0xb0322b],[0x1f3a5c,0xf4f2ea],[0xf4f2ea,0x2f6b4a],[0xe9dfc8,0x7a4a2a],[0xf4f2ea,0x374051]]
// William 0.180: båtplatserna räknas ut här, så att batar.js kan lägga dit båtarna direkt när spelet startar
const PLATS=[[3,'liten'],[7,'segel'],[11,'stor'],[14.8,'liten'],[18.4,'stor'],[48,'liten'],[51.6,'segel'],[55.2,'segel'],[59,'stor'],[62.6,'segel'],[66,'liten'],[69.2,'liten']]
const LANGD={liten:6.4,segel:8.8,stor:9.4}
const utelinje=()=>KAJ.map(([x,z],i)=>{const [a,b]=KAJ[max(0,i-1)],[c,d]=KAJ[min(KAJ.length-1,i+1)],l=hypot(c-a,d-b),nx=(d-b)/l,nz=-(c-a)/l;return [x+nx*6.4,z+nz*6.4,nx,nz]})
const langsmed=(ute,t)=>{let i=0;while(i<ute.length-2&&t>hypot(ute[i+1][0]-ute[i][0],ute[i+1][1]-ute[i][1])){t-=hypot(ute[i+1][0]-ute[i][0],ute[i+1][1]-ute[i][1]);i++}
 const [x,z]=ute[i],[X,Z]=ute[i+1],l=hypot(X-x,Z-z);return [x+(X-x)*t/l,z+(Z-z)*t/l,atan2(-(X-x),Z-z)]}
export const hamnPlatser=()=>{const ute=utelinje();return PLATS.map(([t,typ])=>[...langsmed(ute,t),typ])}
export const KAJ=[[-80.4,-217],[-75,-200],[-70,-185],[-64,-172],[-60,-166],[-55,-160],[-47,-153.2]]
const GANG=[],POSER=[],BRYGGOR=[]   // fiskegänget, andra som är i hamnen, bryggorna att krocka med
const nara=([x,z,X,Z,w],u,v,r)=>{const a=X-x,b=Z-z,t=max(0,min(1,((u-x)*a+(v-z)*b)/(a*a+b*b)));return hypot(u-x-a*t,v-z-b*t)<w+r}
const HAMN=globalThis.KVHAMN={
 // William 0.180: bryggorna i småbåtshamnen och vid båtuthyrningen stoppar båtarna
 brygga(u,v,r){if(u>40&&u<93&&v>-470&&v<-382)return HINDER.some(q=>nara(q,u,v,r))   // Oskar 0.194: Stensjöpärlan
  if(!BRYGGOR.length){const q=utelinje();for(let i=1;i<q.length;i++)BRYGGOR.push([...q[i-1].slice(0,2),...q[i].slice(0,2),1]);BRYGGOR.push([-88,-168.6,-113,-169.6,.9],[138.1,-244.4,153.9,-241.6,1.18],[142,-222,145.8,-243.6,1.2]);for(const x of [-100,-106,-112.2]){const z=-169.1-(x+94.5)*-.038;BRYGGOR.push([x,z-3.6,x,z+3.6,.55])}}
  if(!(u>-130&&u<-20&&v>-235&&v<-140||u>130&&u<162&&v>-256&&v<-215))return false
  return BRYGGOR.some(q=>nara(q,u,v,r))},
 stopp:(x,z)=>porten.o<.75&&LF.x!=null&&(()=>{const dx=x-LF.x,dz=z-LF.z,f=dx*cos(LF.a)+dz*sin(LF.a),r=dz*cos(LF.a)-dx*sin(LF.a);return abs(f-LF.L/2)<.28&&r>LF.port[0]-.1&&r<LF.port[1]+.1})()}
const porten={o:0}
export function smabat(D,K){
 for(const i of [141,396])if(D.roads[i])D.roads[i][4]=1   // grusvägen
 D.fillets=D.fillets.filter(q=>q[1]!==141)   // asfaltshörnen i korsningen följer inte med till en grusväg
 const S=K.site(0,0,0,0,D),{b,cyl,s,solid,pad}=S,PLANK=[0xb8936b,0xc7a37e,0xbe9d75,0xa98660],TRA=0x6f5138
 const H=(x,z)=>heightAt(D,x,z),poly=(c,p)=>K.POLY.push([c,p]),balk=(p,q,t,c)=>poly(c,stang(p,q,t))
 K.zon(-75,-185,420,()=>{
  // ---- bryggor: raka plankbitar mellan punkter. h = [höjd i början, höjd i slutet]
  const brygga=(x,z,X,Z,w,h0,h1=h0,stolpar=true)=>{const a=atan2(Z-z,X-x),l=hypot(X-x,Z-z),n=max(1,Math.round(l/.5)),st=l/n
   for(let i=0;i<n;i++){const t=(i+.5)*st,k=t/l;b(x+cos(a)*t,z+sin(a)*t,h0+(h1-h0)*k-.06,st-.02,.12,w,PLANK[(i*7)%4],0,0,a)}
   const m=pad((x+X)/2,(z+Z)/2,l+.1,w,h0,h1,a);for(const k of [-1,1])b((x+X)/2-sin(a)*k*w*.42,(z+Z)/2+cos(a)*k*w*.42,min(h0,h1)-.22,l*.98,.2,.12,TRA,0,0,a)
   if(stolpar)for(let t=.4;t<l;t+=3.4)for(const k of [-1,1]){const u=x+cos(a)*t-sin(a)*k*(w/2+.06),v=z+sin(a)*t+cos(a)*k*(w/2+.06);cyl(u,v,.1,.09,h0*2+1.1,0x4a3a2c)}
   return a}
  // östra bryggan följer stranden 6,4 m ut
  const ute=utelinje()
  HAMN.ute=ute
  for(let i=1;i<ute.length;i++)brygga(ute[i-1][0],ute[i-1][1],ute[i][0],ute[i][1],2,.72)
  for(const [x,z] of ute)cyl(x,z,.66,1.02,.12,0xb8936b)
  // landgångar från gräset
  for(const i of [0,2,4,6]){const [x,z,nx,nz]=ute[i],[u,v]=[KAJ[i][0]-nx*1.2,KAJ[i][1]-nz*1.2];brygga(u,v,x-nx*.6,z-nz*.6,1.5,H(u,v)+.05,.74,false)
   for(const k of [-1,1]){const p=[u-nz*k*.72,H(u,v)+.95,v+nx*k*.72],q=[x-nx*.8-nz*k*.72,1.65,z-nz*.8+nx*k*.72];balk(p,q,.06,0xe8e4d8);for(const t of [0,.5,1])balk(p.map((e,j)=>e+(q[j]-e)*t),p.map((e,j)=>e+(q[j]-e)*t-(j===1?.95:0)),.06,0xe8e4d8)}}
  // båtarna: fem vid udden, tomma platser i mitten och sju längs södra kajen
  const langs=t=>langsmed(ute,t)
  const boj=(x,z)=>{s(x,z,.12,.42,.42,.42,0xe0442c);cyl(x,z,.4,.025,.3,0x333333)}
  const laggBat=(x,z,a,typ,i,y=.02)=>{const q=skrov(typ,...FARG[i%6]),c=cos(a),n=sin(a);for(const [f,p] of q.ut){const o=[];for(let k=0;k<p.length;k+=3)o.push(x+c*p[k]-n*p[k+2],y+p[k+1],z+n*p[k]+c*p[k+2]);poly(f,o)}return q}
  // William 0.180: själva båtarna ritas i batar.js, eftersom man kan ta dem. Här ligger bojarna de är förtöjda vid
  for(const [t,typ] of PLATS){const [x,z,n]=langs(t),d=1.35+LANGD[typ]+1.4;boj(x+cos(n)*d,z+sin(n)*d)}
  const TOM=[23.5,27.5,31.5,35.5,39.5];for(const t of TOM){const [x,z,n]=langs(t);for(const k of [-1,1])for(const d of [3.5,7]){cyl(x+cos(n)*d-sin(n)*k*1.6,z+sin(n)*d+cos(n)*k*1.6,.2,.1,2.6,0x5a4a3a)}boj(x+cos(n)*8.4,z+sin(n)*8.4)}
  HAMN.gast=langs(31.5)
  {const [x,z,n]=langs(57);HAMN.seglare={x,z,n}}
  // båtuthyrningen vid Piren: bryggan går att gå på
  pad(146,-243,16,2.36,.55,.55,.173);{const a=.173-PI/2,p=j=>[142-sin(.173)*-j,-222-cos(.173)*j],h=max(.5,H(142,-222)),n=min(18,(h-.49)/.18),[x,z]=p(n/2);pad(x,z,n+.6,2.4,h+.06,.56,a);const [u,v]=p((n+20.4)/2);pad(u,v,20.4-n+.4,2.4,.56,.56,a)}
  // västra bryggan med tvärbommar
  {const y=H(-88,-168.6)+.04;brygga(-88,-168.6,-94.5,-168.9,1.8,y,.72);brygga(-94.5,-168.9,-113,-169.6,1.8,.72);for(const x of [-100,-106,-112.2]){const z=-169.1-(x+94.5)*-.038;brygga(x,z-3.6,x,z+3.6,1.1,.7)}}
  // ---- betongplattan längst ut och kranen
  const TIPP=[[-80.6,-214.6],[-83,-222.4],[-88,-220.6],[-92.6,-219.6],[-93.4,-214.8]];K.area(TIPP,.03,0xaaa69c)
  for(let i=0;i<3;i++){const [x,z]=TIPP[i],[X,Z]=TIPP[i+1];const a=atan2(Z-z,X-x),l=hypot(X-x,Z-z);b((x+X)/2,(z+Z)/2,(H(x,z)+H(X,Z))/2+.08,l,.22,.34,0x2f7a58,0,-atan2(H(X,Z)-H(x,z),l),a)}
  {const x=-84.6,z=-217.6,y=H(x,z)+.04,a=-.55,G=0x2f7d5b,M=0x256348,P=(f,h,r)=>{const [u,v]=at(x,z,a,f,r);return [u,y+h,v]},B=(p,q,t=.07,c=G)=>balk(P(...p),P(...q),t,c)
   for(const [f,r] of [[2.3,.9],[-2,1.3],[-1.1,-2.2]]){B([0,.18,0],[f,.14,r],.24);B([f*.97,.14,r*.97],[f*1.06,.14,r*1.06],.3,M)}   // tre ben av grova rör
   cyl(x,z,y+.3,.95,.14,0x6d5a44);cyl(x,z,y+.44,.8,.16,G);cyl(x,z,y+.55,.9,.06,M)                                         // vridkransen
   const V=[[.36,.36],[-.36,.36],[-.36,-.36],[.36,-.36]],torn=(h0,h1,w,st)=>{for(const [f,r] of V)B([f*w,h0,r*w],[f*w,h1,r*w],.08);for(let h=h0;h<=h1+.01;h+=st)for(let i=0;i<4;i++){const p=V[i],q=V[(i+1)%4];B([p[0]*w,h,p[1]*w],[q[0]*w,h,q[1]*w],.05)}}
   torn(.6,6.1,1,.78);torn(5.4,10.4,.74,.62);B([.36,.7,.36],[1.5,.65,.36],.07);B([.36,2.3,.36],[1.5,.7,.36],.07);B([.36,2.3,-.36],[1.5,.7,-.36],.07)
   b(...at(x,z,a,1.35,0),y+.85,.7,.55,.8,G,0,0,a);b(...at(x,z,a,1.75,.1),y+1.05,.4,.3,.5,M,0,0,a);cyl(...at(x,z,a,1.35,0),y+1.15,.2,.5,0x8f9498,PI/2)
   // armen: ett fackverk som lutar uppåt utåt
   const A=(t,o,r)=>[-4+9.6*t,9.5+3.1*t+o,r],n=15;for(const r of [-.25,.25])B(A(0,0,r),A(1,0,r),.07);B(A(0,.05,0),A(.36,.95,0),.07);B(A(.36,.95,0),A(1,.15,0),.07)
   const topp=t=>t<.36?.05+.9*t/.36:.95-.8*(t-.36)/.64;for(let i=0;i<n;i++){const t=i/n,q=(i+1)/n;for(const r of [-.25,.25]){B(A(t,0,r),A(t,topp(t),0),.04);B(A(t,topp(t),0),A(q,0,r),.04)}B(A(t,0,-.25),A(t,0,.25),.04)}
   b(...at(x,z,a,5.65,0),y+12.75,.2,.3,.3,0xa5603a,0,0,a)
   for(const r of [-.05,.05])B([5.55,12.6,r],[5.55,r>0?1.6:3.1,r],.02,0x2b2f33);B([5.55,1.6,.05],[5.55,1.3,.05],.12,0xd8dadd);B([-3.95,9.5,0],[-1.6,1.2,0],.02,0x2b2f33)
   solid(x,z,2.4,2.4,a)
   const [u,v]=[-86.6,-215.2],h=H(u,v);b(u,v,h+.65,.08,1.3,.08,0x6b4a2f);S.sign('KRANEN ÄR TRASIG',u,v,h+1.25,1.5,.36,1,'#f2e9c8','#8a1f1a');S.sign('KRANEN ÄR TRASIG',u,v,h+1.25,1.5,.36,3,'#f2e9c8','#8a1f1a')}
  // ---- gräset: båtar på bockar, presenningar och ett förråd
  for(const [x,z,a,typ,i,pres] of [[-70,-124,.1,'segel',1,1],[-69,-128.5,.1,'motor',2,0],[-70,-133,.05,'ruff',3,1],[-81,-126,.12,'motor',4,1],[-81.5,-131,.05,'segel',5,0],[-80.5,-136,.1,'eka',2,0],[-71,-138,-.1,'motor',0,1]]){
   const y=H(x,z),q=laggBat(x,z,a,typ,i,y+.95);solid(x,z,q.L,q.W,a)
   for(const f of [-q.L*.28,q.L*.22])for(const k of [-1,1]){const p=at(x,z,a,f,k*.95),t=at(x,z,a,f,k*.5);balk([p[0],y,p[1]],[t[0],y+.85,t[1]],.1,0x8a6844)}
   if(pres){const c=[0x2c6fa8,0x3b7d4f,0x8f9aa0][i%3],e=(f,h,r)=>{const [u,v]=at(x,z,a,f*q.L/2,r*q.W*.56);return [u,y+.95+h,v]},h=q.H+(typ==='ruff'?1.35:.75),k=q.H-.12
    for(const r of [-1,1])poly(c,[...e(-1,k,r),...e(.55,k,r),...e(.5,h,0),...e(-1,k,r),...e(.5,h,0),...e(-1,h,0),...e(.55,k,r),...e(1.03,k+.1,0),...e(.5,h,0)]);poly(c,[...e(-1,k,-1),...e(-1,k,1),...e(-1,h,0)])}}
  {const x=-90,z=-137,y=H(x,z);b(x,z,y+1.15,4,2.3,3,0x9c3a2c);for(const k of [-1,1])poly(0x33373b,[x-2.2,y+2.25,z+k*1.75,x+2.2,y+2.25,z+k*1.75,x+2.2,y+3.1,z,x-2.2,y+2.25,z+k*1.75,x+2.2,y+3.1,z,x-2.2,y+3.1,z]);for(const k of [-1,1])poly(0x9c3a2c,[x+k*2,y+2.3,z-1.5,x+k*2,y+2.3,z+1.5,x+k*2,y+3.05,z]);b(x+2.02,z,y+1,.05,1.9,.95,0xf4f2ea);solid(x,z,4,3)}
  {const x=-72.5,z=-157.5,y=H(x,z);for(const k of [-1.1,1.1])b(x+k,z,y+.95,.1,1.9,.1,0x6b4a2f);S.sign('Båtklubb Kvicksund',x,z+.06,y+1.65,2.6,.5,0,'#1d4e7a','#ffffff');S.sign('Båtklubb Kvicksund',x,z-.06,y+1.65,2.6,.5,2,'#1d4e7a','#ffffff')}
  // picknickfilten på bryggan vid södra kajen och en korg
  {const [x,z,n]=langs(44);HAMN.filt=[x,z,n];b(x,z,.74,2,.03,1.5,0xc8372d,0,0,n+PI/2);for(const k of [-.5,0,.5])b(x-sin(n)*k,z+cos(n)*k,.757,.12,.01,1.5,0xf6f2e6,0,0,n+PI/2);b(x,z,.87,.34,.24,.24,0xb98a5c,0,0,n);cyl(x-sin(n)*.35,z+cos(n)*.35,.87,.05,.26,0x2f6b4a)}
  // ---- fiskegängets läger på udden: spön i hållare längs kanten, brassestolar, kylväska, ölburkar, vodka och flaggan
  const KANT=[[-83.1,-223],[-88,-221],[-93,-219.8],[-94.2,-214.6],[-94.4,-209]],kant=t=>{let i=0;while(i<3&&t>1){t--;i++}const [x,z]=KANT[i],[X,Z]=KANT[i+1];return [x+(X-x)*t,z+(Z-z)*t,atan2(X-x,-(Z-z))]}   // William 0.180: ut mot Mälaren (förut stod de vända mot kranen)
  HAMN.kant=kant
  for(const [i,t] of [.35,.7,1.05,1.6,2.12,2.3,2.62,2.95,3.3,3.7].entries()){const [x,z,n]=kant(t),y=H(x,z),c=cos(n),q=sin(n),X=x-c*.35,Z=z-q*.35;balk([X,y,Z],[X+c*.12,y+.75,Z+q*.12],.05,0x4a4d50);balk([X+c*.05,y+.55,Z+q*.05],[X+c*2.6,y+2.05+.15*(i%3),Z+q*2.6],.035,[0x1d1f26,0xb0322b,0x2f6fd0][i%3]);balk([X+c*2.6,y+2.05+.15*(i%3),Z+q*2.6],[X+c*(13+i%4),.02,Z+q*(13+i%4)],.012,0xf4f8fa);s(X+c*(13+i%4),Z+q*(13+i%4),.04,.14,.14,.14,0xe8302a)}
  const stol=(x,z,yaw,c)=>{const y=H(x,z),f=sin(yaw),q=cos(yaw),p=(u,h,v)=>[x+f*u+q*v,y+h,z+q*u-f*v];poly(c,[...p(-.26,.42,-.28),...p(.28,.46,-.28),...p(.28,.46,.28),...p(-.26,.42,-.28),...p(.28,.46,.28),...p(-.26,.42,.28)]);poly(c,[...p(-.26,.42,-.28),...p(-.26,.42,.28),...p(-.46,.98,.28),...p(-.26,.42,-.28),...p(-.46,.98,.28),...p(-.46,.98,-.28)]);for(const k of [-.3,.3]){balk(p(-.28,0,k),p(.28,.62,k),.03,0x9aa3a8);balk(p(.28,0,k),p(-.46,.98,k),.03,0x9aa3a8);balk(p(-.3,.64,k),p(.28,.64,k),.045,0x30343a)}}
  const G=[[-88.6,-217.4],[-90.6,-216.8]];GANG.push(...G.map(([x,z],i)=>({x,z,yaw:PI-.35+i*.5,sitter:true})));for(const [i,g] of GANG.entries())stol(g.x,g.z,g.yaw,[0xc8202f,0x2c4f8a][i]);stol(-86.8,-218,PI+.2,0xf2f2ef)
  for(const t of [.42,1.35,2.45]){const [x,z,n]=kant(t);GANG.push({x:x-cos(n)*.7,z:z-sin(n)*.7,yaw:atan2(cos(n),sin(n))})}
  {const x=-89.7,z=-215.6,y=H(x,z);b(x,z,y+.22,.7,.42,.45,0x2964d8);b(x,z,y+.46,.72,.07,.47,0xf4f6f7);for(const [i,k] of [-.2,.05].entries()){cyl(x+k,z,y+.64,.045,.26,0xdfeef5);cyl(x+k,z,y+.8,.02,.08,0xc8202f)}
   for(let i=0;i<34;i++){const r=.15+((i*37)%50)/60,w=i*2.4,u=x+1.5+cos(w)*r,v=z+.4+sin(w)*r,h=H(u,v)+.045+(r<.4?.09*(i%3):0);cyl(u,v,h,.036,.12,[0xc9ced2,0xd8b02e,0xc8202f,0x2f7d4a][i%4],i%4?PI/2:0,i%3)}
   for(const [u,v,c] of [[-85.6,-219.5,0x2f7d4a],[-91.8,-217.6,0xf2f2ef]]){const h=H(u,v);cyl(u,v,h+.17,.17,.34,c)}
   // en liten bok som ligger halvt gömd bakom kylväskan
   {const u=x+.12,v=z-.36,h=H(u,v),c=cos(.25),q=sin(.25);b(u,v,h+.022,.2,.03,.28,0xf1ead8,0,0,.25);b(u,v,h+.042,.21,.012,.29,0x6b1f24,0,0,.25);b(u,v,h+.006,.21,.012,.29,0x6b1f24,0,0,.25);HAMN.bok=[u,h+.05,v,.25]}
   const fx=-92.3,fz=-215.8,fy=H(fx,fz);cyl(fx,fz,fy+1.7,.03,3.4,0xd8dadd);b(fx+.55,fz,fy+3.2,1.05,.33,.02,0xffffff);b(fx+.55,fz,fy+2.87,1.05,.33,.02,0xdc143c)}
 })
 K.GLANTOR.push([[-79,-226],[-96,-222],[-95,-205],[-88,-186],[-68,-168],[-46,-150],[-60,-140],[-64,-119],[-96,-119],[-97,-142],[-78,-152],[-84,-172],[-72,-180]])
 for(const [x,z,h,k] of [[-67,-180,8,1],[-92,-158,11,0],[-86,-161,10,1],[-101,-154,13,0],[-104,-147,14,1],[-84,-146,9,1]])K.TREES.push([x,z,h,k])
 K.labels.push(['Småbåtshamnen',-80,-190])
}

// ---------------------------------------------------------------- det som rör sig (life.js)
const PL_PRAT=[ // de pratar polska med varandra: [en säger, en annan svarar]
 ['Bierze?','Nie. Ale piwo bierze.'],['To legendarna ryba, mówię ci!','Trzy lata tak mówisz, Zbyszek.'],['Gdzie jest moja kiełbasa?','Ryba zjadła.'],['Ciszej, bo spłoszysz legendę!','Jaką legendę? To był but.'],
 ['Kto wziął ostatnie piwo?','To było przedostatnie.'],['Dzisiaj ją złapiemy. Czuję to.','Czujesz wczorajszą wódkę.'],['Moja żona myśli, że jestem w pracy.','Moja też. Od wtorku.'],['Widziałeś? Coś wielkiego! Tam!','To jest boja, Marek.'],
 // William 0.180: de tror att de är ensamma om det
 ['Mam nadzieję, że on nie wie, że tu można złapać legendarną rybę.','Cicho. Udawaj, że łowimy płotki.'],['Ktoś idzie! Mów, że tu nic nie ma.','Tu nie ma żadnej ryby. Żadnej!'],['Schowaj książkę! Ktoś idzie.','Leży za lodówką. Nikt jej nie zobaczy.'],['W książce piszą, że ona bierze tylko o świcie.','W książce piszą też o syrenach.'],['Jak ją złapiemy, kupię nowy dźwig.','Kup lepiej nowe wędki.'],['On na nas patrzy.','Nic nie mów o rybie!'],
 ['Na zdrowie!','Na zdrowie, panowie!'],['Legendarna ryba lubi ten cypel.','Cicho! Szwed słucha!'],['Dźwig znowu nie działa.','On nigdy nie działał.'],['Jaka była ta ryba?','Taaaka! Nie, większa!']]
const SV_PRAT=['Stick härifrån!','Fiska absolut inte här!','Här finns ingen legendarisk fisk. Absolut inte. Gå hem!','Stick! Det nappar aldrig just här, på udden.','Vem har sagt legendarisk fisk? Ingen har sagt legendarisk fisk!','Lägg undan spöet! Här finns bara småmört.','Vi står här för utsikten. Inte för någon jättefisk. Stick!','Fiska någon annanstans, kompis. Var som helst utom här!']
const KLADER=[['#c8202f','#2b3440','#2a2320','#ffffff','','1.1','180.88.2.0.2'],['#f4f4f2','#3a4a35','#2a2320','#c8202f','','2.4','176.96.2.0.1'],['#c8202f','#1f2937','#e8edeb','#f4f4f2','','1.4','186.90.2.0.2'],['#3d5a45','#4a4438','#2a2320','#c8202f','','1.2','174.84.2.0.1'],['#f4f4f2','#23324a','#2a2320',null,'','3.3','190.99.2.0.2']]
export function hamnen({T,D,person,speak}){
 HAMN.gastbat=BAT.levande('liten',()=>HAMN.gastPos)
 const mats=new Map(),M=c=>{if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)},scen=()=>globalThis.KVscene
 const lada=new T.BoxGeometry(1,1,1),ror=new T.CylinderGeometry(.5,.5,1,8),kula=new T.SphereGeometry(.5,8,6)
 const bit=(g,geo,x,y,z,w,h,d,c)=>{const m=new T.Mesh(geo,M(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;g.add(m);return m}
 const nu=()=>(globalThis.KVM?.now?.()??Date.now())/1000
 const gubbe=kl=>{const r=globalThis.KVrider();r.dress(kl);r.g.visible=true;return r}
 const led=r=>r.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a),hoger=r=>led(r).find(a=>a[2]<0),vanster=r=>led(r).find(a=>a[2]>0)
 const sitt=(r,rak)=>{for(const [hip,knee,k] of r.legs){hip.rotation.set(rak?-1.42:-1.5,0,k*(rak?.16:.07));knee.rotation.x=rak?.12:1.4}}
 // ---- Lindström och porten
 let lind=null,port=null
 function lindTick(P,dt){
  if(LF.x==null)return;const d=hypot(P.x-LF.x,P.z-LF.z);if(d>150){if(lind)lind.g.visible=port.visible=false;return}
  if(!lind){const L=globalThis.KVLIND;lind=gubbe(['#3f6b4a','#4b4335','#2a2320','#3a5a40','','2.3','179.92.2.0.2']);lind.g.position.set(L.x,LF.y0+.03,L.z);lind.g.rotation.y=PI/2-LF.a
   port=new T.Group();for(let i=0;i<5;i++){const m=new T.Group();bit(m,lada,0,0,0,.06,LF.portH/5-.02,LF.port[1]-LF.port[0]-.06,0xf6f5f0);bit(m,lada,.035,0,0,.01,.03,LF.port[1]-LF.port[0]-.1,0xd8d6cc);port.add(m)}
   bit(port.children[0],lada,.05,.05,0,.04,.05,.3,0x33373b);const [x,z]=at(LF.x,LF.z,LF.a,LF.L/2-.02,(LF.port[0]+LF.port[1])/2);port.position.set(x,LF.y0,z);port.rotation.y=-LF.a;scen().add(port)}
  lind.g.visible=port.visible=true
  // porten rullar upp när någon är nära, och ner igen när alla har gått
  const [px,pz]=globalThis.KVLIND.port,nara=hypot(P.x-px,P.z-pz)<7.5||(globalThis.KVM?.spelare||[]).some(q=>hypot(q.x-px,q.z-pz)<7.5);porten.o+=((nara?1:0)-porten.o)*min(1,dt*2.4)
  port.children.forEach((m,i)=>{const s=(i+.5)*LF.portH/5+porten.o*(LF.portH+.02),o=s-LF.portH;if(o<=0){m.position.set(0,s,0);m.rotation.z=0}else{m.position.set(-min(o,2.3),LF.portH+.08,0);m.rotation.z=PI/2}})
  const t=nu(),[arm,fore]=hoger(lind),[a2,f2]=vanster(lind),g=max(0,sin(t*1.3))*max(0,sin(t*.23));arm.rotation.set(-.3-.8*g,0,-.05);fore.rotation.set(-.4-.8*g,0,0);a2.rotation.set(-.35,0,.1);f2.rotation.set(-.9,0,0)
  let v=0;if(d<11){v=atan2(P.x-lind.g.position.x,P.z-lind.g.position.z)-lind.g.rotation.y;v=max(-1,min(1,atan2(sin(v),cos(v))))}lind.head.rotation.y+=(v-lind.head.rotation.y)*min(1,dt*5);lind.g.position.y=LF.y0+.03+.004*sin(t*2)
 }
 // ---- fiskegänget: tre står och fiskar, två sitter och röker och skålar
 let gang=null,rok=[],senast=-1
 function gangTick(P,dt,d){
  if(!gang){{const c=document.createElement('canvas');c.width=128;c.height=176;const k=c.getContext('2d');k.fillStyle='#6b1f24';k.fillRect(0,0,128,176);k.strokeStyle='#d9b35a';k.lineWidth=3;k.strokeRect(7,7,114,162);k.fillStyle='#e8cf8a';k.textAlign='center';k.font='bold 17px Georgia';['Jakten','på den','legendariska','fisken'].forEach((s,i)=>k.fillText(s,64,48+i*24,104))
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.2,.28),new T.MeshLambertMaterial({map:tx}));m.rotation.set(-PI/2,0,PI-HAMN.bok[3],'XYZ');m.position.set(...HAMN.bok.slice(0,3));scen().add(m)}
   gang=GANG.map((g,i)=>{const r=gubbe(KLADER[i%5]);r.prat=g.sitter?1.8:2.3;const y=heightAt(D,g.x,g.z)
    if(g.sitter){sitt(r);r.g.position.set(g.x-sin(g.yaw)*.02,y+.47+.085-.874*r.g.scale.y,g.z-cos(g.yaw)*.02)}else r.g.position.set(g.x,y+.03,g.z)
    r.g.rotation.set(0,g.yaw,0,'YXZ');r.yaw=g.yaw;r.sitter=g.sitter;r.fas=i*2.1
    const [,fore]=hoger(r),[,f2]=vanster(r)
    if(g.sitter){const s=new T.Group();if(i%2){bit(s,ror,0,.04,0,.075,.24,.075,0xdfeef5);bit(s,ror,0,.2,0,.035,.09,.035,0xc8202f)}else bit(s,ror,0,.03,0,.07,.13,.07,0xd8b02e);fore.add(s);s.position.set(0,-.36,.05);s.rotation.x=1.6;r.sak=s}
    else{const s=new T.Group(),k=globalThis.KVFISKE.byggSpo([0x1d1f26,0xb0322b,0x2f6fd0][i%3]);s.add(k);fore.add(s);s.position.set(0,-.35,.02);s.rotation.x=2.6
     r.lina=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(6),3)),new T.LineBasicMaterial({color:0xf4f8fa,transparent:true,opacity:.7}));r.lina.frustumCulled=false;r.topp=k.topp;scen().add(r.lina);r.flote=bit(scen(),kula,0,0,0,.16,.16,.16,0xe8302a)}
    // cigarett i vänster hand
    const c=new T.Group();bit(c,ror,0,0,0,.014,.09,.014,0xf6f2e6);r.glod=bit(c,ror,0,.05,0,.016,.014,.016,0xff7a1a);f2.add(c);c.position.set(0,-.37,.06);c.rotation.x=1.5;r.cigg=c
    return r})
   const rm=new T.MeshBasicMaterial({color:0xdfe6ea,transparent:true,opacity:.35,depthWrite:false});for(let i=0;i<12;i++){const m=new T.Mesh(kula,rm.clone());m.visible=false;scen().add(m);rok.push({m,t:9})}}
  const t=nu(),pos=new T.Vector3()
  gang.forEach((r,i)=>{r.g.visible=true;const [arm,fore]=hoger(r),[a2,f2]=vanster(r)
   const c=(t+r.fas*3)%(r.sitter?7:11),bl=c<.7?c/.7:c<1.8?1:c<2.5?1-(c-1.8)/.7:0,q=bl*bl*(3-2*bl)   // bloss
   a2.rotation.set(-.35-.75*q,0,.12);f2.rotation.set(-.7-1.35*q,0,0)
   if(c>2&&c<2+dt*1.5){const m=rok.find(o=>o.t>3);if(m){r.head.getWorldPosition(pos);m.t=0;m.x=pos.x+sin(r.g.rotation.y)*.2;m.y=pos.y+.02;m.z=pos.z+cos(r.g.rotation.y)*.2}}
   if(r.sitter){const e=(t+r.fas)%6.4,k=e<.6?e/.6:e<1.6?1:e<2.2?1-(e-1.6)/.6:0,s=k*k*(3-2*k);arm.rotation.set(-.65-.55*s,0,-.1*s);fore.rotation.set(-.8-1.1*s,0,0);r.sak.rotation.x=1.5+1.1*s;r.head.rotation.x=-.18*s}
   else{const e=(t+r.fas*5)%19,kast=e<1?sin(e*PI):0,vev=e>14?.05*sin(t*16):0;arm.rotation.set(-.85-1.15*kast+vev,0,0);fore.rotation.set(-.75+vev,0,0)
    r.g.updateWorldMatrix(true,true);r.topp.getWorldPosition(pos);const l=e<1?2:e<1.7?2+14*(e-1)/.7:e>14?16-6*(e-14)/5:16,fx=r.g.position.x+sin(r.yaw)*l,fz=r.g.position.z+cos(r.yaw)*l,p=r.lina.geometry.attributes.position,fy=e<1.7?1.2*(1.7-e):.03+.03*sin(t*2+i);p.setXYZ(0,pos.x,pos.y,pos.z);p.setXYZ(1,fx,fy,fz);p.needsUpdate=true;r.lina.visible=true;r.flote.visible=true;r.flote.position.set(fx,fy,fz)}
   let v=.3*sin(t*.4+r.fas);if(d<9&&P.park){v=atan2(P.x-r.g.position.x,P.z-r.g.position.z)-r.yaw;v=max(-1.2,min(1.2,atan2(sin(v),cos(v))))}r.head.rotation.y+=(v-r.head.rotation.y)*min(1,dt*4)})
  for(const o of rok){o.t+=dt;const k=o.t/2.6;o.m.visible=k<1;if(k<1){o.m.position.set(o.x+.25*k,o.y+.9*k,o.z+.1*k);o.m.scale.setScalar(.08+.4*k);o.m.material.opacity=.4*(1-k)}}
  // pratet följer den gemensamma klockan, så att alla hör samma sak
  const n=floor(t/6.5);if(n!==senast){senast=n;const a=(n*7)%5,b=(a+1+n%3)%5
   if(n%2===0&&d<14&&P.park)speak(gang[a],SV_PRAT[floor(n/2)%SV_PRAT.length],4600)   // William 0.185: varannan gång svenska till den som kommer nära, annars polska
   else if(d<45){const [x,y]=PL_PRAT[(n*7)%PL_PRAT.length];speak(gang[a],x,3300);setTimeout(()=>{if(gang[b].g.visible)speak(gang[b],y,3000)},2600)}}
 }
 // ---- picknicken, seglaren och bryggpratarna
 let folk=null,folkT=0
 const SEGLARE=['De här polackerna pratar om någon legendarisk fisk.','Fin bris i dag, va?','Hon läcker lite, men bara när hon ligger i vattnet.','Jag ska ut i helgen. Som jag har sagt sedan maj.'],PICK=['Vill du ha en macka till?','Det här är livet, alltså.','Akta kaffet!','Polackerna snackar någonting om någon legendarisk fisk?','Jag förstår inte vad gubbarna på udden säger.'],BRYGG=['Polackerna försöker fånga någon legendarisk fisk.','De sitter där ute på udden dygnet runt. För en fisk?','Kranen har inte fungerat på åratal.','Har du betalat båtplatsen än?','Vem har lagt en ölburk i min båt?']
 function folkTick(P,dt){
  if(!folk){folk=[];const [x,z,n]=HAMN.filt,ta=-sin(n),tz=cos(n)
   for(const k of [-1,1]){const r=person(520+k);sitt(r,true);r.prat=1.6;r.g.position.set(x+ta*k*.62,.745+.085-.874*r.g.scale.y+.06,z+tz*k*.62);r.g.rotation.set(0,atan2(-ta*k,-tz*k),0,'YXZ');const s=new T.Group();if(k>0)bit(s,ror,0,.02,0,.08,.1,.08,0xf4f6f7);else{bit(s,lada,0,.02,0,.12,.04,.1,0xe3c08a);bit(s,lada,0,.03,0,.11,.02,.09,0x6fa04a)}hoger(r)[1].add(s);s.position.set(0,-.36,.05);folk.push({r,s,k,typ:'pick',prat:PICK,fas:k*2})}
   {const q=HAMN.seglare,d=.2,r=gubbe(['#f4f4f2','#23324a','#ffffff','#23324a','','1.2','184.82.2.0.2']);r.prat=2.3;r.g.position.set(q.x+cos(q.n)*d,.75,q.z+sin(q.n)*d);r.g.rotation.set(0,atan2(cos(q.n),sin(q.n)),0,'YXZ');folk.push({r,typ:'sta',prat:SEGLARE,fas:1})}
   {const [ax,az,nx,nz]=HAMN.ute[3];for(const k of [-1,1]){const r=person(530+k);r.prat=2.3;const u=ax-nz*k*.6,v=az+nx*k*.6;r.g.position.set(u,.75,v);r.g.rotation.set(0,atan2(nz*k,-nx*k),0,'YXZ');folk.push({r,typ:'sta',prat:BRYGG,fas:4+k})}}}
  const t=nu();let bast=null
  for(const f of folk){const r=f.r;r.g.visible=true;const d=hypot(P.x-r.g.position.x,P.z-r.g.position.z);if(d<6&&(!bast||d<bast.d))bast={f,d}
   const [arm,fore]=hoger(r),[a2,f2]=vanster(r)
   if(f.typ==='pick'){const c=(t+f.fas)%5.6,k=c<.6?c/.6:c<1.5?1:c<2.1?1-(c-1.5)/.6:0;arm.rotation.set(-.72-.42*k,0,-.12*k);fore.rotation.set(-.95-.95*k,0,0);f.s.rotation.x=1.67+1.1*k;a2.rotation.set(.35,0,.25);f2.rotation.set(-.1,0,0)}
   else{const g=max(0,sin(t*1.7+f.fas))*max(0,sin(t*.33+f.fas));arm.rotation.set(-.95*g,0,.1*g);fore.rotation.set(-.25-.9*g,0,0);a2.rotation.set(-.1,0,.05);f2.rotation.set(-.35,0,0)}
   let v=.25*sin(t*.4+f.fas);if(d<6){v=atan2(P.x-r.g.position.x,P.z-r.g.position.z)-r.g.rotation.y;v=max(-1.1,min(1.1,atan2(sin(v),cos(v))))}r.head.rotation.y+=(v-r.head.rotation.y)*min(1,dt*5)}
  if(bast&&t>folkT){folkT=t+6+Math.random()*6;speak(bast.f.r,bast.f.prat[Math.random()*bast.f.prat.length|0],3600)}
 }
 // ---- besöksbåten: kommer från Mälaren, lägger till vid en tom plats, stannar en stund och åker igen (samma för alla)
 let bat=null,vag=null;const VARV=210,INN=38,STA=95
 function batTick(P){
  if(!bat){const q=skrov('motor',0xf4f2ea,0xc4312b);bat=new T.Group();const by=new Map();for(const [c,p] of q.ut){const o=by.get(c)||[];o.push(...p);by.set(c,o)}
   for(const [c,p] of by){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));m.castShadow=true;bat.add(m)}
   bat.gubbe=gubbe(['#e8b02e','#23324a','#ffffff','#23324a','','2.2','181.84.2.0.2']);bat.add(bat.gubbe.g);bat.gubbe.g.position.set(-1.1,.72,-.3);bat.gubbe.g.rotation.set(0,PI/2,0);bat.vag=new T.Mesh(new T.PlaneGeometry(7,3.4),new T.MeshBasicMaterial({color:0xe8f4fa,transparent:true,opacity:.35,depthWrite:false}));bat.vag.rotation.x=-PI/2;bat.vag.position.set(-5.2,.03,0);bat.add(bat.vag);scen().add(bat)
   const [x,z,n]=HAMN.gast,c=cos(n),s=sin(n),e=1.4+2.9;vag=[[-330,-330],[-230,-300],[-140,-262],[-84,-248],[-50,-225],[x+c*20,z+s*20],[x+c*11,z+s*11],[x+c*e,z+s*e]]}
  const t=nu()%VARV;bat.visible=t<INN*2+STA&&!!globalThis.KVPLAYER&&!BAT.tagen(HAMN.gastbat);HAMN.gastPos=null   // William 0.180: någon har tagit den
  if(!bat.visible)return
  let k=t<INN?t/INN:t<INN+STA?1:1-(t-INN-STA)/INN;const ute=t>INN+STA;k=1-(1-k)**1.7
  const n=vag.length-1,pkt=u=>{u=max(0,min(1,u))*n;const i=min(n-1,floor(u)),w=u-i,p=[vag[max(0,i-1)],vag[i],vag[i+1],vag[min(n,i+2)]];return [0,1].map(j=>.5*(2*p[1][j]+(p[2][j]-p[0][j])*w+(2*p[0][j]-5*p[1][j]+4*p[2][j]-p[3][j])*w*w+(3*p[1][j]-p[0][j]-3*p[2][j]+p[3][j])*w**3))}
  const [x,z]=pkt(k),[u,v]=pkt(k-.012),[X,Z]=k>.985?[x+(x-u),z+(z-v)]:pkt(k+.012);let a=atan2(Z-v,X-u)
  if(ute&&k<.8)a+=PI;else if(ute&&k<.9)a+=PI*(.9-k)/.1   // backar ut från platsen och vänder
  const g=nu();bat.position.set(x,.02+.03*sin(g*1.4),z);bat.rotation.set(0,-a,.02*sin(g*1.1),'YXZ');bat.vag.visible=t<INN*.85||ute&&k<.8
  bat.ligger=t>INN&&t<INN+STA;if(bat.ligger)HAMN.gastPos={x,z,a};const [arm,fore]=hoger(bat.gubbe);if(bat.ligger){const w=max(0,sin(g*.5));arm.rotation.set(-2.6*w,0,-.25*w);fore.rotation.x=-.3-.4*w*sin(g*7)}else{arm.rotation.set(-1,0,0);fore.rotation.x=-.5}
 }
 return (P,dt)=>{
  lindTick(P,dt)
  if(!GANG.length)return;const d=hypot(P.x+86,P.z+218),dh=hypot(P.x+70,P.z+185)
  if(d<150)gangTick(P,dt,d);else if(gang?.[0].g.visible){for(const r of gang){r.g.visible=false;if(r.lina)r.lina.visible=r.flote.visible=false}for(const o of rok)o.m.visible=false}
  if(dh<140)folkTick(P,dt);else if(folk?.[0].r.g.visible)for(const f of folk)f.r.g.visible=false
  if(dh<420)batTick(P);else if(bat)bat.visible=false}
}
