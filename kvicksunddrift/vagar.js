// Oskar 0.246: vägar med mjuka kurvor, välvd asfalt, grusiga kanter, rundade korsningar och slitage, efter gatubilder.
// Prov på Södra Kvicksundsvägen förbi nr 27 och korsningen med Gösvägen. Fler vägar läggs till i PROV.
// forbered(D) räknar ut linjen (game.js, före vägbitarna), bygg(...) ritar den (world.js). Vägens egna punkter i D.roads ändras inte:
// trafiken och GPS:en använder dem som förut. #gamlavagar i adressen visar den gamla vägen, för jämförelse.
import {struktur} from './mark.js'   // Oskar 0.258
const {hypot,min,max,floor,round,sin,cos,atan2,PI}=Math
// väg, första och sista punkten i vägen, första punktens läge (kontroll) och sidovägarna: [väg, hur långt in den nya ytan går, hörnens längd]
const PROV=[{id:120,fran:6,till:14,koll:[406.75,10.43],sido:[[28,14,8]]}]
const HALV=3                                         // halva vägbredden i måtten nedan
const KANT=.084,MITT=.1                              // asfaltens höjd över marken vid kanten och i mitten
const ASFALT=0x444957,GATA=0x57595e,GRUS=0x928977,VIT=0xeee9d9

// samma slump för alla spelare
const h1=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)}
const brus=(x,s=0)=>{const i=floor(x),t=x-i,u=t*t*(3-2*t);return (h1(i+s*57)*(1-u)+h1(i+1+s*57)*u)*2-1}
const brus2=(x,z,s=0)=>{const i=floor(x),j=floor(z),a=x-i,b=z-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(m,n)=>h1(m*1.7+n*41.3+s*9.1)
 return ((q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v)*2-1}

// en mjuk linje genom punkterna (centripetal Catmull-Rom), en punkt per meter
function mjuk(p,a,b){
 const ut=[]
 for(let i=a;i<b;i++){
  const P=[p[i-1]||p[i],p[i],p[i+1],p[i+2]||p[i+1]],t=[0];for(let k=1;k<4;k++)t.push(t[k-1]+max(1e-3,hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1])**.5))
  const n=max(2,round(hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])*2)),mix=(A,B,u,v,s)=>[0,1].map(q=>(A[q]*(v-s)+B[q]*(s-u))/(v-u))
  for(let k=0;k<n;k++){const s=t[1]+(t[2]-t[1])*k/n,A1=mix(P[0],P[1],t[0],t[1],s),A2=mix(P[1],P[2],t[1],t[2],s),A3=mix(P[2],P[3],t[2],t[3],s)
   ut.push(mix(mix(A1,A2,t[0],t[2],s),mix(A2,A3,t[1],t[3],s),t[1],t[2],s))}}
 ut.push(p[b]);return jamn(ut)}
function jamn(p){
 let L=0;for(let i=1;i<p.length;i++)L+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])
 const n=round(L),d=L/n,ut=[p[0]];let s=0
 for(let i=1;i<p.length;i++){const l=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);while(ut.length<n&&s+l>=ut.length*d){const t=(ut.length*d-s)/l;ut.push([p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t])}s+=l}
 ut.push(p.at(-1));return ut}
const langd=(p,n)=>{let s=0;for(let i=1;i<=n;i++)s+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s}

const AKTIVA=[]
export function forbered(D){
 if(/gamlavagar/i.test(location.hash))return
 for(const q of PROV){
  const v=D.roads[q.id],p=v?.[0];if(!p?.[q.till]||hypot(p[q.fran][0]-q.koll[0],p[q.fran][1]-q.koll[1])>.5)continue   // kartan har ändrats: rita som förut
  const linje=mjuk(p,q.fran,q.till),n=linje.length-1
  const vink=linje.map((_,i)=>{const a=linje[max(0,i-1)],b=linje[min(n,i+1)];return atan2(b[1]-a[1],b[0]-a[0])})
  // läget f meter fram och r åt höger
  const at=(f,r)=>{const i=max(0,min(n-1,floor(f))),t=max(0,min(1,f-i)),x=linje[i][0]+(linje[i+1][0]-linje[i][0])*t,z=linje[i][1]+(linje[i+1][1]-linje[i][1])*t,a=vink[i]+(vink[i+1]-vink[i])*t;return [x-sin(a)*r,z+cos(a)*r]}
  const till=(x,z)=>{let b=1e9,ut=[0,0];for(let i=0;i<n;i++){const [X,Z]=linje[i],u=linje[i+1][0]-X,w=linje[i+1][1]-Z,l=u*u+w*w,t=max(0,min(1,((x-X)*u+(z-Z)*w)/l)),e=x-X-u*t,g=z-Z-w*t,d=hypot(e,g);if(d<b){b=d;ut=[i+t,d*((u*g-w*e)>=0?1:-1)]}}return ut}
  v.ny=[langd(p,q.fran),langd(p,q.till)]
  v.slat=[...p.slice(0,q.fran),...linje.filter((_,i)=>i%4===0&&i<n-2),...p.slice(q.till)]   // bilarna känner av samma mjuka linje
  const munnar=[]
  for(const [id,djup,horn] of q.sido){const s=D.roads[id];if(!s)continue
   const [C,E]=s[0],l=hypot(E[0]-C[0],E[1]-C[1]),d=[(E[0]-C[0])/l,(E[1]-C[1])/l],m=[-d[1],d[0]],sida=till(C[0]+d[0]*9,C[1]+d[1]*9)[1]<0?-1:1,h=s[1]/2
   // var sidovägens kanter möter vägkanten
   const kanter=[-1,1].map(k=>{let t=0;while(t<12){const [,r]=till(C[0]+m[0]*h*k+d[0]*t,C[1]+m[1]*h*k+d[1]*t);if(r*sida>=HALV)break;t+=.05}
    const X=[C[0]+m[0]*h*k+d[0]*t,C[1]+m[1]*h*k+d[1]*t];return {k,X,f:till(...X)[0],t}})
   const [e1,e2]=kanter[0].f<kanter[1].f?kanter:[kanter[1],kanter[0]]
   e1.A=round(e1.f-horn);e2.A=round(e2.f+horn)
   munnar.push({id,sida,C,d,m,h,djup,horn,kanter:[e1,e2]});s.ny=[0,djup]
   D.fillets=D.fillets.filter(([P])=>hypot(P[0][0]-C[0],P[0][1]-C[1])>12)
   // inget växer på asfalten i korsningens hörn
   const forr=D.noTree;D.noTree=(x,z)=>{if(hypot(x-C[0],z-C[1])<18){const [f,r]=till(x,z),o=r*sida-HALV;if(o>-1&&o<horn+1&&f>e1.A-1&&f<e2.A+1&&imun(munnar.find(q=>q.id===id),at,x,z))return true}return forr?.(x,z)}
  }
  AKTIVA.push({...q,linje,n,at,till,munnar})}
}
// hörnens bågar: från vägkanten (A) runt hörnet (X) till sidovägens kant (B)
const bage=(q,at,e,u)=>{const A=at(e.A,q.sida*HALV),X=e.X,B=[X[0]+q.d[0]*q.horn,X[1]+q.d[1]*q.horn],w=1-u;return [0,1].map(i=>w*w*A[i]+2*w*u*X[i]+u*u*B[i])}
function imun(q,at,x,z){const P=[];for(const [e,ner] of [[q.kanter[0],0],[q.kanter[1],1]])for(let i=0;i<=8;i++)P.push(bage(q,at,e,ner?1-i/8:i/8))
 let b=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [u,v]=P[i],[r,t]=P[j];if(v>z!==t>z&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}

export function bygg({T,D,scene,H}){
 const mat=struktur(new T.MeshLambertMaterial({vertexColors:true})),mat2=struktur(new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}))
 const farg=k=>{const c=new T.Color(k);return [c.r,c.g,c.b]},blanda=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),A0=farg(ASFALT),G0=farg(GATA),S0=farg(GRUS),V0=farg(VIT)
 for(const V of AKTIVA){
  const {at,n,munnar}=V,mun=(f,s)=>munnar.some(q=>q.sida===s&&f>q.kanter[0].A&&f<q.kanter[1].A)
  const pos=[],nor=[],col=[],pos2=[],col2=[]
  // ett rutnät [rad][kolumn] av {p:[x,y,z],c}: mjukt ljus, och rutor med egen färg (linjerna) får skarpa kanter
  const nat=(R,egen,hoppa)=>{
   const N=R.map((r,i)=>r.map((_,j)=>{const a=R[min(R.length-1,i+1)][j].p,b=R[max(0,i-1)][j].p,c=r[min(r.length-1,j+1)].p,d=r[max(0,j-1)].p,u=a.map((v,k)=>v-b[k]),w=c.map((v,k)=>v-d[k])
    let m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=hypot(...m)||1;if(m[1]<0)m=m.map(v=>-v);return m.map(v=>v/l)}))
   for(let i=1;i<R.length;i++)for(let j=1;j<R[i].length;j++){if(hoppa?.(i-1,j-1))continue
    const e=egen?.(i-1,j-1),q=[[i-1,j-1],[i-1,j],[i,j],[i,j-1]],y=([a,b])=>R[a][b].p
    const [P,Q,S]=[y(q[0]),y(q[1]),y(q[2])],upp=(Q[2]-P[2])*(S[0]-P[0])-(Q[0]-P[0])*(S[2]-P[2])>0
    for(const k of upp?[0,1,2,0,2,3]:[0,2,1,0,3,2]){const [a,b]=q[k];pos.push(...R[a][b].p);nor.push(...N[a][b]);col.push(...(e||R[a][b].c))}}}
  // ---- asfalten och gruskanterna
  const LIN=.065,KOL=[-3.7,-3.32,-3.03,-3,-2.76,-2.64,-2.1,-1.4,-.75,-LIN,LIN,.75,1.4,2.1,2.64,2.76,3,3.03,3.32,3.7]
  const ute=f=>min(1,f/4,(n-f)/4),hojd=(f,r)=>{const k=max(0,ute(f));return .072+(KANT-.072+(MITT-KANT)*(1-min(1,(r/HALV)**2)))*k}
  const ton=(x,z,r)=>1+.08*brus2(x/7,z/7)+.05*brus2(x/1.9,z/1.9,3)+(r==null?0:Math.abs(Math.abs(r)-1.4)<.1?.09:Math.abs(r)>.5&&Math.abs(r)<2.4?-.07:0)
  const R=[]
  for(let i=0;i<=n;i++)R.push(KOL.map(r=>{
   const s=r<0?-1:1,o=Math.abs(r),m=mun(i,s)||mun(i-1,s)||mun(i+1,s);let u=r,y,c
   if(o>3.5)u=s*(o+.22*brus(i/2.3,s+2)),y=-.03;else if(o>3.2)u=s*(o+.08*brus(i/1.3,s+5)),y=.045
   else if(o>3.01)u=s*(o+(m?0:.05*brus(i/1.1,s+8))),y=.052;else if(o>2.9)u=s*(o+(m?0:.05*brus(i/1.1,s+8)))
   const [x,z]=at(i,u);y??=hojd(i,u)
   if(o>3.01)c=S0.map(v=>v*(1+.12*brus2(x/1.2,z/1.2,5)));else{const t=ton(x,z,r);c=A0.map(v=>v*t);if(o>2.9)c=blanda(c,S0,.22+.12*brus(i/1.7,s))}
   return {p:[x,H(x,z)+y,z],c}}))
  const mitten=KOL.indexOf(-LIN),kv=KOL.indexOf(-2.76),kh=KOL.indexOf(2.64),slit=(i,s)=>{const t=.93+.07*brus(i*1.7,s);return V0.map(v=>v*t)}
  nat(R,(i,j)=>j===mitten&&i%9<3?slit(i,1):(j===kv||j===kh)&&i%4===0?slit(i,2):null,(i,j)=>{const s=j<3?-1:j>KOL.length-5?1:0;return s&&mun(i+.5,s)})
  // ---- korsningens mynning: rader från vägkanten in på sidovägen, med rundade hörn
  for(const q of munnar){
   const [e1,e2]=q.kanter,rader=[],N=14,B=q.horn,slut=q.djup,bort=[]
   for(let i=0;i<=N;i++){const u=i/N;rader.push([bage(q,at,e1,u),bage(q,at,e2,u),u])}
   // resten är rak, fram till den gamla ytan
   const kvar=max(...[e1,e2].map(e=>slut-e.t-B));for(let i=1,m=max(1,round(kvar));i<=m;i++)rader.push([...[e1,e2].map(e=>{const t=e.t+B+(slut-e.t-B)*i/m;return [q.C[0]+q.m[0]*q.h*e.k+q.d[0]*t,q.C[1]+q.m[1]*q.h*e.k+q.d[1]*t]}),1+i/m])
   const K=12
   const rad=rader.map(([L,M,u],i)=>{const k=min(1,u/2),ut=[],norm=([a,b])=>{const l=hypot(a,b)||1;return [a/l,b/l]}
    const sid=w=>{const a=rader[max(0,i-1)][w],b=rader[min(rader.length-1,i+1)][w],t=norm([b[0]-a[0],b[1]-a[1]]);let v=i?[-t[1],t[0]]:norm([at(0+(w?e2:e1).A,q.sida*4)[0]-at((w?e2:e1).A,q.sida*3)[0],at((w?e2:e1).A,q.sida*4)[1]-at((w?e2:e1).A,q.sida*3)[1]])
     const o=w?L:M,h=w?M:L;if(i&&v[0]*(o[0]-h[0])+v[1]*(o[1]-h[1])>0)v=[-v[0],-v[1]];return v}
    const vL=sid(0),vM=sid(1),grus=(P,v,w)=>[[.7+.2*brus(i/1.6,w+20),-.03],[.32,.045],[.03,.05]].map(([o,y])=>{const x=P[0]+v[0]*o,z=P[1]+v[1]*o;return {p:[x,H(x,z)+y,z],c:S0.map(c=>c*(1+.12*brus2(x/1.2,z/1.2,5)))}})
    ut.push(...grus(L,vL,0))
    for(let j=0;j<=K;j++){let x=L[0]+(M[0]-L[0])*j/K,z=L[1]+(M[1]-L[1])*j/K,y
     if(!i){const f=e1.A+(e2.A-e1.A)*j/K;[x,z]=at(f,q.sida*2.95);y=hojd(f,HALV)-.004}
     else y=KANT*(1-k)+.052*k+.02*(1-(2*j/K-1)**2)*min(1,u)
     const t=ton(x,z);ut.push({p:[x,H(x,z)+y,z],c:blanda(A0,G0,k).map(v=>v*t)})}
    ut.push(...grus(M,vM,1).reverse());return ut})
   nat(rad)
  }
  // ---- slitaget: skarven i mitten, sprickor, lagningar och brunnslock, tunna ytor ovanpå asfalten
  const lapp=(P,c)=>{for(let i=1;i<P.length-1;i++){const t=[P[0],P[i],P[i+1]].map(([f,r])=>{const [x,z]=at(f,r);return [x,H(x,z)+hojd(f,r)+.004,z]})
    if((t[1][2]-t[0][2])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][2]-t[0][2])<0)t.reverse();for(const v of t){pos2.push(...v);col2.push(...c)}}}
  const spricka=(P,b,c)=>{for(let i=1;i<P.length;i++){const [f,r]=P[i-1],[F,Q]=P[i],l=hypot(F-f,Q-r)||1,u=-(Q-r)/l*b/2,v=(F-f)/l*b/2;lapp([[f-u,r-v],[F-u,Q-v],[F+u,Q+v],[f+u,r+v]],c)}}
  const MORK=farg(0x2b2e38),LAG=farg(0x3a3e4b),LOCK=farg(0x2f3238),RING=farg(0x5a5d63)
  for(let f=3;f<n-4;f+=.9)if(brus(f/11,31)>-.35)spricka([[f,.3+.05*brus(f*1.9,32)],[f+.9,.3+.05*brus((f+.9)*1.9,32)]],.02,MORK)
  for(let i=0,f=5;f<n-6;f+=5+h1(i)*13,i++){const s=h1(i+70)<.5?-1:1,a=s*(.4+h1(i+90)*1.2),b=s*2.95,m=6,P=[];for(let k=0;k<=m;k++)P.push([f+.45*brus(k*1.3+i*7,33),a+(b-a)*k/m]);spricka(P,.02,MORK)
   if(h1(i+40)<.4)spricka([P[3],[P[3][0]+.7,P[3][1]+.25*s],[P[3][0]+1.6,P[3][1]+.1*s]],.017,MORK)}
  for(const [f,r,l,b] of LAGNING)if(f+l<n)for(let k=0;k<l;k++)lapp([[f+k,r-b/2],[f+k+1,r-b/2],[f+k+1,r+b/2],[f+k,r+b/2]],LAG.map(v=>v*(1+.04*brus(k,f))))
  for(const [f,r] of BRUNN)if(f<n-1)for(const [R0,c] of [[.4,RING],[.33,LOCK]])lapp([...Array(14)].map((_,i)=>[f+cos(i*PI/7)*R0,r+sin(i*PI/7)*R0]),c)
  const [mx,mz]=at(n/2,0)
  for(const [P,C,N,m] of [[pos,col,nor,mat],[pos2,col2,null,mat2]]){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
   if(N)g.setAttribute('normal',new T.Float32BufferAttribute(N,3));else{const u=new Float32Array(P.length);for(let i=1;i<u.length;i+=3)u[i]=1;g.setAttribute('normal',new T.BufferAttribute(u,3))}
   g.computeBoundingSphere();const o=new T.Mesh(g,m);o.receiveShadow=true;o.matrixAutoUpdate=false;o.still=true;o.userData.chunk=[mx,mz];o.name='vag'+V.id;scene.add(o)}
 }
}
// lagningar [fram, åt sidan, längd, bredd] och brunnslock [fram, åt sidan], i meter från provbitens början
const LAGNING=[[22,1.7,7,1.1],[61,-1.9,4,1.3],[88,1.2,9,.6],[118,-1.3,5,1.6],[150,1.8,6,1.2]]
const BRUNN=[[34,-1.45],[79,1.5],[127,-.9],[163,1.4]]
