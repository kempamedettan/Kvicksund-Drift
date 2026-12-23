// Oskar 0.192: biljardbordet i lokalen på Stensjöpärlan: kulornas fysik och reglerna. Ritas och styrs i biljard.js.
// Åtta-boll: hela (1–7) mot halva (9–15), sist åttan. Online kör värden bordet, de andra skickar vad de vill göra (gor) och får läget (pack/unpack).
// En stöt räknas bara med + − × ÷ och roten ur från heltal (tiondels millimeter), så att kulorna rullar exakt likadant på allas datorer.
// Bordets mått i meter: x längs långsidan, y längs kortsidan, origo mitt på duken.
const {abs,min,max,sqrt,floor,round}=Math
export const HL=1.12,HW=.56,R=.0286,HOG=.082,SID=.066   // halva längden och bredden mellan vallarna, kulans radie, hålens öppning i hörn och sida
export const LINJE=-HL/2,FOT=HL/2,E4=1e4
export const HAL=[[-1,-1],[0,-1],[1,-1],[-1,1],[0,1],[1,1]].map(([i,j])=>i?[i*(HL+.02),j*(HW+.02),.052]:[0,j*(HW+.045),.045])
// vallarna, och hålens kanter
export const VALL=[]
for(const j of [-1,1]){for(const i of [-1,1]){
  VALL.push([i*SID,j*HW,i*(HL-HOG),j*HW,1],[i*(HL-HOG),j*HW,i*(HL-HOG+.045),j*(HW+.045)],[i*SID,j*HW,i*(SID-.014),j*(HW+.05)],[i*HL,j*(HW-HOG),i*(HL+.045),j*(HW-HOG+.045)])}}
for(const i of [-1,1])VALL.push([i*HL,-HW+HOG,i*HL,HW-HOG,1])
const DT=1/600,PER=10,G=9.82,MS=.2,MR=.011,SLUT=26
export const RAM=DT*PER   // en bild var sextiondels sekund

// b: 16 platser, [x,y] i tiondels mm eller 0 (nere). skott: [dx,dy] i miljondelar, fart i mm/s, träffpunkt i sidled och höjdled −100..100
export function kor(b,[dx,dy,fart,sida,hojd]){
 const X=new Float64Array(16),Y=new Float64Array(16),U=new Float64Array(16),V=new Float64Array(16),S=new Float64Array(16),Q=new Float64Array(16),W=new Float64Array(16),ute=new Uint8Array(16)
 for(let i=0;i<16;i++){if(b[i]){X[i]=b[i][0]/E4;Y[i]=b[i][1]/E4}else ute[i]=1}
 const l=sqrt(dx*dx+dy*dy)||1,v0=fart/1000;U[0]=dx/l*v0;V[0]=dy/l*v0
 const topp=hojd/100*1.15;S[0]=U[0]*topp;Q[0]=V[0]*topp;W[0]=-sida/100*v0*1.1   // S,Q: ytans fart av rullningen. W: skruven i sidled
 const ram=[],hand=[],ner=[];let forst=-1,steg=0
 const spara=()=>{const f=new Float32Array(32);for(let i=0;i<16;i++){f[i*2]=ute[i]?99:X[i];f[i*2+1]=Y[i]}ram.push(f)}
 spara()
 for(;steg<SLUT/DT;steg++){
  let ror=false
  for(let i=0;i<16;i++){if(ute[i])continue
   const du=U[i]-S[i],dv=V[i]-Q[i],g=sqrt(du*du+dv*dv)
   if(g>.02){   // glider
    const a=MS*G*DT/g;U[i]-=du*a;V[i]-=dv*a;S[i]+=2.5*du*a;Q[i]+=2.5*dv*a
   }else{const f=sqrt(U[i]*U[i]+V[i]*V[i]);if(f<.006){U[i]=V[i]=S[i]=Q[i]=0}else{const k=max(0,1-MR*G*DT/f);S[i]=U[i]*=k;Q[i]=V[i]*=k}}
   W[i]*=.9994
   if(U[i]||V[i]){ror=true;X[i]+=U[i]*DT;Y[i]+=V[i]*DT}
  }
  if(!ror)break
  for(let i=0;i<16;i++){if(ute[i]||!U[i]&&!V[i])continue
   const x=X[i],y=Y[i]
   if(abs(x)<HL-R&&abs(y)<HW-R)continue
   let nere=abs(x)>HL+.05||abs(y)>HW+.055
   if(!nere)for(const [hx,hy,hr] of HAL){const p=x-hx,q=y-hy;if(p*p+q*q<hr*hr){nere=true;break}}
   if(nere){ute[i]=1;ner.push(i);hand.push([steg*DT,2,i,sqrt(U[i]*U[i]+V[i]*V[i])]);U[i]=V[i]=S[i]=Q[i]=0;continue}
   for(const [ax,ay,bx,by] of VALL){
    const ex=bx-ax,ey=by-ay,t=min(1,max(0,((X[i]-ax)*ex+(Y[i]-ay)*ey)/(ex*ex+ey*ey))),px=X[i]-ax-ex*t,py=Y[i]-ay-ey*t,d=sqrt(px*px+py*py)
    if(d>=R||d<1e-9)continue
    const nx=px/d,ny=py/d,vn=U[i]*nx+V[i]*ny;X[i]+=nx*(R-d);Y[i]+=ny*(R-d);if(vn>=0)continue
    const e=.8-.1*min(1,-vn/4),Nx=-nx,Ny=-ny,tx=-Ny,ty=Nx,vt=U[i]*tx+V[i]*ty,gr=.18*(1+e)*-vn,J=-max(-gr,min(gr,(vt+W[i])*2/7)),un=-vn*e
    U[i]=nx*un+tx*(vt+J);V[i]=ny*un+ty*(vt+J);W[i]=(W[i]+2.5*J)*.9
    const st=S[i]*tx+Q[i]*ty;S[i]=nx*un*.4+tx*st;Q[i]=ny*un*.4+ty*st
    if(vn<-.05)hand.push([steg*DT,1,i,-vn])}
  }
  for(let i=0;i<16;i++)if(!ute[i])for(let j=i+1;j<16;j++){if(ute[j])continue
   const px=X[j]-X[i];if(px>2*R||px<-2*R)continue
   const py=Y[j]-Y[i],d2=px*px+py*py;if(d2>=4*R*R||d2<1e-12)continue
   const d=sqrt(d2),nx=px/d,ny=py/d,o=(2*R-d)/2;X[i]-=nx*o;Y[i]-=ny*o;X[j]+=nx*o;Y[j]+=ny*o
   const vn=(U[i]-U[j])*nx+(V[i]-V[j])*ny;if(vn<=0)continue
   if(i===0&&forst<0)forst=j
   const J=vn*.98;U[i]-=J*nx;V[i]-=J*ny;U[j]+=J*nx;V[j]+=J*ny
   if(vn>.03)hand.push([steg*DT,0,i,vn])}
  if((steg+1)%PER===0)spara()
 }
 for(let i=0;i<16;i++)if(!ute[i]&&(abs(X[i])>HL||abs(Y[i])>HW)){ute[i]=1;ner.push(i);hand.push([steg*DT,2,i,.2])}   // stannade i hålets öppning: den ramlar ner
 spara()
 const slut=[];for(let i=0;i<16;i++)slut.push(ute[i]?0:[round(X[i]*E4),round(Y[i]*E4)])
 return {ram,hand,ner,forst,slut,tid:steg*DT}
}

// ---------------------------------------------------------------- reglerna
export const INSATSER=[0,10,50,100,500,1000],TUR=60000,FASER=['fri','bjud','spel','rull','slut']
const MEDD=['','start','vit','miss','fel','ny','tid','gav','atta','attafel','hela','halva','igen','rack','brak8']
export const grupp=i=>i===8||i<1?0:i<8?1:2
const krock=(b,x,y,hopp=0)=>b.some((q,i)=>q&&i!==hopp&&(q[0]/E4-x)**2+(q[1]/E4-y)**2<4*R*R*1.0001)
// får vita läggas här? bakom linjen vid sprängning
export const okPlats=(b,x,y,brak)=>abs(x)<=HL-R&&abs(y)<=HW-R&&(!brak||x<=LINJE+1e-4)&&!krock(b,x,y)
export function uppstallning(){
 const l=[1,2,3,4,5,6,7,9,10,11,12,13,14,15];for(let i=l.length-1;i>0;i--){const j=floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
 // åttan i mitten, en hel och en halv i de bakre hörnen
 const p=Array(15);p[4]=8;const h=l.findIndex(q=>q<8);p[10]=l.splice(h,1)[0];p[14]=l.splice(l.findIndex(q=>q>8),1)[0];if(Math.random()<.5)[p[10],p[14]]=[p[14],p[10]]
 for(let i=0;i<15;i++)if(!p[i])p[i]=l.pop()
 const b=Array(16).fill(0);b[0]=[round(LINJE*E4),0];let n=0
 for(let r=0;r<5;r++)for(let k=0;k<=r;k++){const s=()=>(Math.random()-.5)*3;b[p[n++]]=[round((FOT+r*(R*1.7335))*E4+s()),round((k-r/2)*(2*R+.0004)*E4+s())]}
 return b
}
export function bord(nu){
 const tom=()=>({r:0,p:'fri',t:0,kr:0,s:[null,null],tu:0,fri:0,brak:0,ova:0,b:uppstallning(),sk:0,v:-1,m:['',0],bo:0})
 let S=tom(),dold=0,raknat=null
 const plats=id=>S.s.findIndex(q=>q&&q.id===id),sp=(id,n)=>({id,n,g:0,f:0,ok:0})
 const res_=()=>{const k=S.sk&&S.sk.join();if(raknat?.k!==k)raknat={k,...kor(S.b,S.sk)};return raknat}
 const varv=()=>{const r=max(S.r+1,floor(nu()));S.r=r}
 function borja(){varv();S.b=uppstallning();S.p='spel';S.brak=1;S.fri=1;S.sk=0;S.v=-1;S.m=['start',S.tu];S.t=S.ova?0:nu()+TUR;for(const q of S.s)if(q)q.g=q.f=q.ok=0}
 const klar=(v,m)=>{S.p='slut';S.v=v;S.m=[m,v];S.t=0;S.sk=0;for(const q of S.s)if(q)q.ok=0}
 function gor(id,namn,vad,a=[]){
  let i=plats(id)
  if(i>=0)S.s[i].n=namn
  if(vad==='ova'){if(S.p==='fri'||S.p==='bjud'&&i===0){S={...tom(),r:S.r,s:[sp(id,namn),null],ova:1};borja()}return}
  if(vad==='bjud'){const kr=INSATSER.includes(a[0])?a[0]:0;if(S.p==='fri'||S.p==='bjud'&&i===0){S={...tom(),r:S.r,s:[sp(id,namn),null],kr,p:'bjud'}}return}
  if(vad==='med'){if(S.p==='bjud'&&i<0&&a[0]===S.kr){S.s[1]=sp(id,namn);S.tu=Math.random()<.5?0:1;S.bo=S.tu;borja()}return}
  if(i<0)return
  if(vad==='res'){
   if((S.p==='spel'||S.p==='rull')&&!S.ova){S.s[i]=null;klar(1-i,'gav')}else S.s[i]=null
   if(!S.s.some(Boolean)||S.p==='bjud'||S.ova)S={...tom(),r:S.r+1};return}
  if(vad==='igen'){if(S.p!=='slut')return;S.s[i].ok=1;if(S.s[0]?.ok&&S.s[1]?.ok){S.tu=S.bo=1-S.bo;borja()}return}
  if(vad==='nyrack'){if(S.ova&&S.p==='spel')borja();return}
  if(vad==='skjut'){
   if(S.p!=='spel'||i!==S.tu)return
   const [dx,dy,fart,sx,sy,cx,cy]=a.map(v=>round(+v)||0)
   if(!dx&&!dy)return
   if(S.fri){if(!okPlats(S.b.map((q,j)=>j?q:0),cx/E4,cy/E4,S.brak))return;S.b[0]=[cx,cy]}
   const g=v=>min(100,max(-100,v));S.sk=[max(-1e6,min(1e6,dx)),max(-1e6,min(1e6,dy)),min(8000,max(100,fart)),g(sx),g(sy),floor(nu())+350];S.p='rull';S.fri=0;S.s[i].f=0
   S.t=S.sk[5]+res_().tid*1000+350}
 }
 function domslut(){
  const r=res_(),jag=S.tu,q=S.s[jag],fore=S.b,vit=r.ner.includes(0),andra=r.ner.filter(k=>k>0),brak=S.brak;S.b=r.slut;S.sk=0;S.p='spel';S.brak=0
  const vitTillbaka=()=>{let x=LINJE,y=0,n=0;while(krock(S.b.map((o,j)=>j?o:0),x,y)&&n++<60)y=(n%2?1:-1)*ceilHalv(n)*.03;S.b[0]=[round(x*E4),round(y*E4)]}
  const attaTillbaka=()=>{let x=FOT;while(krock(S.b,x,0,8)&&x<HL-R-.01)x+=.004;S.b[8]=[round(x*E4),0]}
  if(S.ova){if(vit){vitTillbaka();S.fri=1}S.m=[vit?'vit':'',0];if(S.b.slice(1).every(o=>!o)){borja();S.m=['rack',0]}return}
  const kvar=g=>fore.reduce((n,o,i)=>n+(o&&grupp(i)===g?1:0),0),paAtta=!!q.g&&!kvar(q.g)
  let fel=vit?'vit':r.forst<0?'miss':''
  if(!fel&&!brak){if(!q.g?r.forst===8:paAtta?r.forst!==8:grupp(r.forst)!==q.g)fel='fel'}
  if(andra.includes(8)){if(!brak)return paAtta&&!fel?klar(jag,'atta'):klar(1-jag,'attafel');attaTillbaka()}
  const bollar=andra.filter(k=>k!==8);let ny=''
  if(!q.g&&!brak&&!fel&&bollar.length){q.g=grupp(bollar[0]);const a=S.s[1-jag];if(a)a.g=3-q.g;ny=q.g===1?'hela':'halva'}
  if(fel){S.tu=1-jag;S.fri=1;if(vit)vitTillbaka();S.m=[fel,jag]}
  else if(bollar.some(k=>brak||!q.g||grupp(k)===q.g))S.m=[ny||'igen',jag]
  else{S.tu=1-jag;S.m=['ny',1-jag]}
  if(brak&&andra.includes(8)&&!fel)S.m=['brak8',S.tu]
  S.t=nu()+TUR
 }
 const ceilHalv=n=>floor((n+1)/2)
 // lista: alla som är i rummet [{id,name}]. Den som är borta i 20 sekunder har gett upp
 function tick(lista){
  const t=nu()
  S.s.forEach((q,i)=>{if(!q||!lista||lista.some(o=>o.id===q.id)){if(q)q.bort=0;return}
   const samma=lista.filter(o=>o.name===q.n&&plats(o.id)<0);if(samma.length===1){q.id=samma[0].id;q.bort=0;return}   // samma person med nytt nummer efter ett avbrott
   if(!q.bort)q.bort=t;else if(t-q.bort>(S.p==='bjud'||S.p==='slut'||S.ova?4000:20000))gor(q.id,q.n,'res')})
  if(S.p==='rull'&&t>S.t)domslut()
  else if(S.p==='spel'&&S.t&&t>S.t){const q=S.s[S.tu],i=S.tu;if(q&&++q.f>=2)klar(1-i,'tid');else{S.tu=1-i;S.fri=S.brak?1:S.fri;S.m=['tid',i];S.t=t+TUR}}
  if(dold!==S.r)dold=S.r
 }
 return {gor,tick,plats,res:res_,get S(){return S},
  namn(a,b){const q=S.s.find(q=>q&&q.id===a);if(q)q.id=b},
  avbryt(){S={...tom(),r:S.r+1}},
  pack(){if(S.p==='fri')return 0;return [S.r,FASER.indexOf(S.p),round(S.t),S.kr,S.s.map(q=>q?[q.id,q.n,q.g,q.f,q.ok]:0),S.tu,S.fri,S.brak,S.ova,S.b.flatMap(q=>q||[99999,0]),S.sk,S.v,MEDD.indexOf(S.m[0]),S.m[1],S.bo]},
  // gästen tar emot läget. Allt kontrolleras, det kommer från en annan dator
  unpack(d){
   if(d===0||d==null){if(S.p!=='fri')S=tom();return}
   if(!Array.isArray(d)||d.length!==15||!Array.isArray(d[4])||d[4].length!==2||!Array.isArray(d[9])||d[9].length!==32)return
   const T=(v,a,b)=>{v=floor(+v);return Number.isFinite(v)?min(b,max(a,v)):a},b=[];for(let i=0;i<16;i++)b.push(+d[9][i*2]>20000?0:[T(d[9][i*2],-12000,12000),T(d[9][i*2+1],-6500,6500)])
   S={r:T(d[0],0,1e15),p:FASER[T(d[1],0,4)],t:T(d[2],0,1e15),kr:INSATSER.includes(d[3])?d[3]:0,s:d[4].map(q=>!Array.isArray(q)||typeof q[0]!=='string'?null:{id:q[0].slice(0,80),n:String(q[1]).slice(0,24),g:T(q[2],0,2),f:T(q[3],0,3),ok:q[4]?1:0}),
    tu:d[5]?1:0,fri:d[6]?1:0,brak:d[7]?1:0,ova:d[8]?1:0,b,sk:Array.isArray(d[10])&&d[10].length===6?[T(d[10][0],-1e6,1e6),T(d[10][1],-1e6,1e6),T(d[10][2],100,8000),T(d[10][3],-100,100),T(d[10][4],-100,100),T(d[10][5],0,1e15)]:0,
    v:T(d[11],-1,1),m:[MEDD[T(d[12],0,MEDD.length-1)],T(d[13],0,1)],bo:d[14]?1:0}
   if(S.p==='rull'&&!S.sk)S.p='spel'}}
}
