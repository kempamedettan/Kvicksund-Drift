// William 0.170: vägen från Väsbyvägen över järnvägen till Södra Kvicksundsvägen. Förut gick den upp 6,5 m, ner 3 m i korsningen
// och upp igen över 56:an. Nu ligger den i ett enda jämnt plan på en gräsbank, med öppningar för spåret och 56:an.
// Höjderna är meter över havet. D.bank höjer marken, D.bro ger vägens höjd över marken (terrain.js läser båda).
const {hypot,max,min}=Math,mjuk=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
const KORS=[676.03,540.91]
const BEN=[   // [punkter, höjd efter s meter, halva bankens krön]
 [[[573.9,587.8],[609.9,571],[628.5,562.9],[646.3,555.1],[668.3,544.6],KORS],s=>11.9+2.65*mjuk(s/62)-.3*mjuk((s-80)/30),5.6],
 [[KORS,[674.2,535.3],[672.4,525],[672.3,514.5],[673.2,509.6],[674.7,504.8],[680,488]],s=>14.25,8.6],
 [[KORS,[678.8,546.4],[682.5,552.5],[690.5,563.1],[751.3,628.7]],s=>14.25-5.7*mjuk((s-4)/110),6.4]]
const VAGAR=new Set([115,440,116,442,117,413,22,-21,-22,-36]),RUTA=[545,455,785,655]   // vägarna och cykelbanorna (−index−2) som följer planet
const LAGG=[115,440,116,442],BREDD=8.4
const seg=[];for(const [p,Y,k] of BEN){let s=0;for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b);seg.push({a,b,u:(c-a)/l,v:(d-b)/l,l,s,Y,k,sist:i===p.length-1,forst:i===1});s+=l}}
const inne=(x,z)=>x>RUTA[0]&&x<RUTA[2]&&z>RUTA[1]&&z<RUTA[3]
function narmast(x,z){let b=1e9,r=null;for(const q of seg){const f=(x-q.a)*q.u+(z-q.b)*q.v,t=max(0,min(q.l,f)),d=hypot(x-q.a-q.u*t,z-q.b-q.v*t);if(d<b-1e-6){b=d;r={d,y:q.Y(q.s+t),k:q.k,ute:q.sist&&f>q.l+.01||q.Y===BEN[0][1]&&q.forst&&f<-.01}}}return r}
export function bygg(D){
 const spar=[],lin=(p,r,k)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i];if(max(a,c)<RUTA[0]-30||min(a,c)>RUTA[2]+30||max(b,d)<RUTA[1]-30||min(b,d)>RUTA[3]+30)continue;const l=hypot(c-a,d-b)||1;spar.push([a,b,(c-a)/l,(d-b)/l,l,r,k])}}
 lin(D.train,5.5,.75);for(const r of D.roads)if(r[2]==='Riksväg 56')lin(r[0],11,.55)
 D.bank=(x,z,y)=>{   // marken: banken, men aldrig in över spåret eller 56:an
  if(!inne(x,z))return y
  const n=narmast(x,z);let h=n.y-.35-max(0,n.d-n.k)*.5;if(h<=y)return y
  for(const [a,b,u,v,l,r,k] of spar){const t=max(0,min(l,(x-a)*u+(z-b)*v));h=min(h,y+max(0,hypot(x-a-u*t,z-b-v*t)-r)*k)}
  return max(h,y)}
 D.bro=(id,x,z,g)=>{   // vägens höjd över marken, null = inte här
  if(!VAGAR.has(id)||!inne(x,z))return null
  const n=narmast(x,z);return n.ute||n.d>16?null:max(0,n.y-g)}
 D.pabank=(x,z)=>{if(!inne(x,z))return false;const n=narmast(x,z);return n.d<n.k+14}
 D.bankfri=(x,z)=>inne(x,z)&&narmast(x,z).d<9.5
 // bredare väg över spåret, broräckenas krock flyttas med
 for(const i of LAGG){D.roads[i][1]=BREDD;D.roads[i][3]=1}   // 1 = större väg: mörkare asfalt, kantlinjer och mittlinje
 D.decks.find(q=>q[0]===637&&q[1]===559)[2]=0   // den gamla kullen
 D.rails=D.rails.filter(q=>q[2]!==440)
 for(const j of D.junctions)if(hypot(j[0]-KORS[0],j[1]-KORS[1])<1)j[2]=15
 const natur=(x,z)=>D.mark(x,z)
 for(const [p,Y,,] of BEN){const bred=p===BEN[0][0]?BREDD/2:9.5/2;let s=0
  for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l
   for(const w of [-1,1]){const r=w*(bred+.55),n=max(1,Math.round(l/4.5))
    for(let k=0;k<n;k++){const P=f=>[a+u*f-v*r,b+v*f+u*r],A=P(l*k/n),B=P(l*(k+1)/n),m=[(A[0]+B[0])/2,(A[1]+B[1])/2],g=natur(...m)
     if(hypot(m[0]-KORS[0],m[1]-KORS[1])<15||hypot(m[0]-KORS[0],m[1]-KORS[1])<22&&p===BEN[1][0]&&w>0)continue
     if(p===BEN[1][0]&&m[1]<507)continue
     const lyft=Y(s+l*(k+.5)/n)-D.bank(...m,g),hojd=Y(s+l*(k+.5)/n)-g
     if(lyft>.75)D.rails.push([A,B,p===BEN[0][0]?440:413,1]);else if(hojd>1.3)D.rails.push([A,B,p===BEN[0][0]?440:413,0])}}
   s+=l}}
 // rundare hörn i korsningen
 D.fillets=D.fillets.filter(q=>hypot(q[0][0][0]-KORS[0],q[0][0][1]-KORS[1])>14)
 const vast=[-.901,.434],arm=(u,r,f)=>[KORS[0]+u[0]*f-u[1]*r,KORS[1]+u[1]*f+u[0]*r]
 const norr=[-.17,-.985],syd=[.52,.854]
 const kant=(uA,rA,uB,rB)=>{const A=arm(uA,rA,16),B=arm(uB,rB,16);const X=KORS,det=uA[0]*uB[1]-uA[1]*uB[0],a0=arm(uA,rA,0),b0=arm(uB,rB,0),t=((b0[0]-a0[0])*uB[1]-(b0[1]-a0[1])*uB[0])/det,C=[a0[0]+uA[0]*t,a0[1]+uA[1]*t],p=[];for(let i=0;i<=10;i++){const q=i/10;p.push([(1-q)*(1-q)*A[0]+2*q*(1-q)*C[0]+q*q*B[0],(1-q)*(1-q)*A[1]+2*q*(1-q)*C[1]+q*q*B[1]])}return [...p,X]}
 D.fillets.push([kant(vast,BREDD/2,norr,-4.75),117],[kant(vast,-BREDD/2,syd,4.75),117])
}
