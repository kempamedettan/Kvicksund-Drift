// William 0.277: tio vanliga bilar som folk har hemma på uppfarten. Påhittade märken. De körs, står parkerade och finns i trafiken,
// precis som bilarna i trafikbilar.js (som anropar vardagsbil() härifrån). Nosen pekar mot −z, höger är +x, marken är y = 0.
// Karossen räknas ut: prof = karossens överkant [z, höjd] från nosen till bakluckan, w = hur bred den är, resten är detaljer per modell.
// Bajer Sport är den ovanliga.
const SV=0x15171b,PL=0x24272c,KR=0xc9ced2,GR=0x3a3f45
const {abs,sqrt,max,min,cos,sin,PI}=Math
export const VARDAG={
 // lång svensk kombi med höga baklyktor bredvid bakrutan
 norrvik:{namn:'Norrvik V7',L:4.46,W:.9,h:1.5,vf:-.98,tf:-.3,tb:1.78,vb:2.06,rw:.63,cb:1.72,ct:1.6,rz:1.36,r:.335,nr:0,rd:.05,bp:[.1,.92],
  prof:[[0,.68],[.12,.76],[.5,.86],[1.2,.95],[2.2,.95],[4.1,1.0],[4.3,1.0],[4.46,.93]],rails:1,front:'galler',lykta:'fyr',bak:'hog',rand:1,farger:[0x1f2d44,0x8a9299,0x16181c,0xe9e7e0,0x5b2a2a,0x6c7a70],spec:[8.4,190,1.02,.72,1.0,1,1]},
 // svensk SUV
 bjork:{namn:'Norrvik X6',L:4.42,W:.93,h:1.68,vf:-1.0,tf:-.38,tb:1.6,vb:1.98,rw:.66,cb:1.5,ct:1.44,rz:1.34,r:.375,nr:1,rd:.07,hog:.08,bp:[.1,.9],
  prof:[[0,.82],[.1,.92],[.5,1.0],[1.15,1.07],[2.2,1.07],[4.05,1.14],[4.28,1.14],[4.42,1.04]],rails:1,skydd:1,front:'galler',lykta:'fyr',bak:'hog',farger:[0xe9e7e0,0x2b2f36,0x5f6a75,0x7a5b45,0x24405f],spec:[7.9,195,1.03,.5,1.05,1,1.03]},
 // liten fransk halvkombi
 renard:{namn:'Renard Clou',L:3.96,W:.87,h:1.45,vf:-1.0,tf:-.28,tb:1.36,vb:1.76,rw:.6,cb:1.16,ct:1.0,rz:1.23,r:.32,nr:2,rd:.07,bp:[.14,1.0],
  prof:[[0,.7],[.1,.8],[.45,.9],[.95,.97],[1.9,.95],[3.3,1.02],[3.82,1.02],[3.96,.94]],front:'smal',lykta:'droppe',bak:'bred',farger:[0xb0261f,0xe07b1d,0x2460a0,0xe9e7e0,0x2b2f36],spec:[7.6,172,1.05,.8,1.0,1,.97]},
 // rund fransk med annan färg på taket och plastskydd på dörrarna
 chevrel:{namn:'Chevrel C-tre',L:4.0,W:.89,h:1.52,vf:-1.04,tf:-.36,tb:1.3,vb:1.78,rw:.62,cb:1.2,ct:1.06,rz:1.24,r:.34,nr:1,rd:.06,bp:[.12,1.0],
  prof:[[0,.76],[.1,.88],[.4,.98],[.95,1.03],[1.9,1.01],[3.3,1.05],[3.84,1.05],[4.0,.96]],tak:0xe9e7e0,skydd:1,kudde:1,front:'delad',lykta:'delad',bak:'rund',farger:[0x7fa6ad,0xc64a2c,0x3c4a58,0xd9c9a4,0x5a6b45],spec:[7.2,168,1.0,.6,.97,1,.99]},
 // tysk halvkombi
 golv:{namn:'Wolfram Golv',L:4.14,W:.89,h:1.44,vf:-.98,tf:-.28,tb:1.54,vb:1.88,rw:.62,cb:1.2,ct:1.14,rz:1.28,r:.33,nr:0,rd:.05,bp:[.12,.98],
  prof:[[0,.72],[.1,.82],[.5,.89],[1.1,.95],[2.0,.95],[3.6,.99],[4.0,.99],[4.14,.91]],front:'smal',lykta:'rak',bak:'fyrkant',farger:[0x9aa1a7,0x16181c,0x1d3f73,0xe9e7e0,0x8c1f22,0x3f4a3c],spec:[8.6,192,1.06,.85,1.02,1,.99]},
 // tysk tjänstebil, sedan
 passage:{namn:'Wolfram Passage',L:4.46,W:.9,h:1.43,vf:-.92,tf:-.22,tb:.92,vb:1.56,rw:.61,cb:1.16,ct:.78,rz:1.36,r:.335,nr:1,rd:.05,bp:[.14,.96],sedan:1,
  prof:[[0,.7],[.12,.79],[.5,.87],[1.25,.95],[2.2,.94],[3.7,.98],[3.82,.99],[4.3,1.0],[4.46,.93]],front:'bred',lykta:'rak',bak:'bred',krom:1,farger:[0x2b2f36,0x8a9299,0x16181c,0x22334d,0xb8b09c],spec:[8.7,204,1.04,.8,1.03,1,1]},
 // rymlig tjeckisk kombi
 skoga:{namn:'Skoga Oktav',L:4.46,W:.89,h:1.47,vf:-.96,tf:-.26,tb:1.74,vb:2.08,rw:.62,cb:1.76,ct:1.6,rz:1.34,r:.33,nr:2,rd:.06,bp:[.12,.96],
  prof:[[0,.72],[.1,.81],[.5,.88],[1.2,.95],[2.2,.94],[4.0,.99],[4.3,.99],[4.46,.91]],rails:1,front:'ribbor',lykta:'rak',bak:'vinkel',farger:[0x3f6b46,0xe9e7e0,0x8a9299,0x1f3a5f,0x7c2a26],spec:[8.2,188,1.03,.72,1.0,1,1]},
 // liten japansk
 toyama:{namn:'Toyama Yari',L:3.86,W:.86,h:1.5,vf:-1.08,tf:-.34,tb:1.38,vb:1.72,rw:.6,cb:1.1,ct:1.0,rz:1.22,r:.31,nr:2,rd:.06,bp:[.12,.98],
  prof:[[0,.74],[.1,.86],[.35,.95],[.8,1.0],[1.8,.98],[3.2,1.04],[3.72,1.04],[3.86,.95]],front:'gap',lykta:'droppe',bak:'rund',farger:[0xd6d9db,0xa7262a,0x2b2f36,0x5f86a5,0xc7b58d],spec:[7.0,165,1.04,.8,.96,1,.96]},
 // elbil med glastak och utan galler
 volta:{namn:'Volta Tre',L:4.42,W:.91,h:1.42,vf:-1.18,tf:-.3,tb:.86,vb:1.72,rw:.6,cb:1.2,ct:.72,rz:1.4,r:.345,nr:1,mork:1,rd:.06,bp:[.1,.98],sedan:1,
  prof:[[0,.62],[.1,.74],[.45,.84],[1.0,.93],[2.0,.93],[3.7,.98],[3.95,1.0],[4.3,.99],[4.42,.9]],tak:0x101318,front:'slat',lykta:'springa',bak:'list',farger:[0xeceae6,0x16181c,0x8f1a20,0x27436b,0x6d747b],spec:[11.4,210,1.06,.8,1.05,1,1]},
 // den sportiga: låg tvådörrars kupé, ovanlig
 bajer:{namn:'Bajer Sport',L:4.36,W:.93,h:1.33,vf:-.84,tf:-.18,tb:.82,vb:1.56,rw:.58,cb:1.0,ct:.62,rz:1.36,r:.35,nr:1,mork:1,rd:.05,bp:[.42],sedan:1,kupe:1,
  prof:[[0,.64],[.12,.74],[.5,.82],[1.3,.89],[2.2,.88],[3.4,.93],[3.78,.95],[4.2,.99],[4.36,.88]],front:'njure',lykta:'ring',bak:'vinkel',sport:1,farger:[0x1d4fa0,0xf0c419,0x16181c,0xd9dcdf,0x2f7a4a],spec:[14.6,252,1.16,1.05,1.12,1,1.02]}}
export const VARDAGAR=Object.keys(VARDAG)
const linje=(P,z)=>{if(z<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(z<=P[i][0]){const [a,b]=P[i-1],[c,d]=P[i];return b+(d-b)*(z-a)/(c-a||1)}return P.at(-1)[1]}
export function vardagsKaross(Bygg,SKYLT,nyckel,c){
 const M=VARDAG[nyckel],b=new Bygg(),g=new Bygg(),l=new Bygg(),q=new Bygg(),zf=-M.L/2,zb=M.L/2,k=M.W/.9,golv=.2+(M.hog||0),ra=M.r+.055,wy=M.r
 const prof=M.prof.map(([z,y])=>[z+zf,y]),T=z=>linje(prof,z)
 const Wp=[[zf,.6],[zf+.05,.76],[zf+.15,.845],[zf+.42,.893],[-.2,.9],[zb-.5,.893],[zb-.16,.855],[zb-.05,.8],[zb,.68]].map(([z,w])=>[z,w*k]),w=z=>linje(Wp,z)
 const lo=z=>{let y=golv+.07*max(0,1-(z-zf)/.3)+.09*max(0,1-(zb-z)/.35);for(const s of [-1,1]){const d=abs(z-s*M.rz);if(d<ra)y=max(y,wy+sqrt(ra*ra-d*d))}return y}
 const X=(z,y)=>{const t=T(z),W=w(z);return W*linje([[golv,.95],[.5,1],[t-.12,.985],[t-.05,.955],[t,.9]],y)}
 // snitten längs bilen: tätare runt hjulhusen
 const Z=new Set([...prof.map(p=>p[0]),...Wp.map(p=>p[0]),M.vf,M.vb,zb-.3,zf+.3]);for(const s of [-1,1])for(let i=0;i<=8;i++)Z.add(s*M.rz-cos(i/8*PI)*ra)
 const st=[...Z].filter(z=>z>=zf-1e-6&&z<=zb+1e-6).sort((a,d)=>a-d).filter((z,i,A)=>!i||z-A[i-1]>.004||A[i]===zb)
 const snitt=z=>{const t=T(z),u=lo(z),y=[u,max(u+.012,golv+.1),0,0,0,t];y[2]=max(y[1]+.01,.5);y[3]=max(y[2]+.01,t-.12);y[4]=max(y[3]+.005,t-.05);return y.map(v=>[X(z,v),v])}
 const far=j=>j?c:PL
 let F=null
 for(let i=0;i<st.length;i++){const z=st[i],S=snitt(z);if(F){const y=st[i-1]
   for(const s of [-1,1]){for(let j=1;j<S.length;j++)b.quad([s*F[j-1][0],F[j-1][1],y],[s*F[j][0],F[j][1],y],[s*S[j][0],S[j][1],z],[s*S[j-1][0],S[j-1][1],z],far(j-1))
    // hjulhusets insida
    const m=(y+z)/2;if([-1,1].some(e=>abs(m-e*M.rz)<ra))b.quad([s*F[0][0],F[0][1],y],[s*S[0][0],S[0][1],z],[s*.52,S[0][1],z],[s*.52,F[0][1],y],SV).quad([s*.52,F[0][1],y],[s*.52,S[0][1],z],[s*.52,golv,z],[s*.52,golv,y],SV)
    // huv och baklucka
    if(m<M.vf||m>M.vb){const A=F.at(-1),B=S.at(-1);b.quad([s*A[0],A[1],y],[s*B[0],B[1],z],[s*B[0]*.6,B[1]+.018,z],[s*A[0]*.6,A[1]+.018,y],c).quad([s*A[0]*.6,A[1]+.018,y],[s*B[0]*.6,B[1]+.018,z],[0,B[1]+.024,z],[0,A[1]+.024,y],c)}}}
  else for(let j=1;j<S.length;j++)b.quad([-S[j-1][0],S[j-1][1],z],[S[j-1][0],S[j-1][1],z],[S[j][0],S[j][1],z],[-S[j][0],S[j][1],z],far(j-1))
  F=S}
 for(let j=1;j<F.length;j++)b.quad([-F[j-1][0],F[j-1][1],zb],[F[j-1][0],F[j-1][1],zb],[F[j][0],F[j][1],zb],[-F[j][0],F[j][1],zb],far(j-1))
 b.box(0,golv+.02,0,1.04,.05,M.L-.5,SV)
 // ---- hyttens övre del: rutor, stolpar och tak
 const by=z=>T(z),hy=z=>{const t=(z-M.tf)/(M.tb-M.tf);return M.h-.045*max(0,1-t/.28)**2-M.rd*max(0,(t-.45)/.55)**1.7},bk=(s,z)=>[s*(X(z,by(z))-.015),by(z),z],tk=(s,z)=>[s*M.rw*k,hy(z)-.055,z],TK=M.tak??c
 {const R=[];for(let i=0;i<=7;i++){const z=M.tf+(M.tb-M.tf)*i/7,y=hy(z),r=M.rw*k;R.push([[-r,y-.055,z],[-r*.95,y-.018,z],[-r*.6,y,z],[r*.6,y,z],[r*.95,y-.018,z],[r,y-.055,z]])}b.loft(R,(i,j)=>j===1||j===5?c:TK,false)
  for(const [z,e] of [[M.tf,-1],[M.tb,1]])b.box(0,hy(z)-.03,z+e*.005,M.rw*k*1.9,.045,.03,e<0?SV:c)}
 const mix=(p,r,t)=>p.map((v,i)=>v+(r[i]-v)*t)
 for(const s of [-1,1]){
  const A0=bk(s,M.vf),A1=tk(s,M.tf),D0=bk(s,M.vb),D1=tk(s,M.tb)
  b.stav(A0,A1,.055,.05,SV);b.stav(mix(A0,A1,-.02),A1,.03,.062,c);b.stav(D0,D1,.06,.05,c)
  // panelen bakom bakdörren
  const n=3;for(let i=0;i<n;i++){const f=i/n,e=(i+1)/n,z0=M.cb+(M.vb-M.cb)*f,z1=M.cb+(M.vb-M.cb)*e,t0=M.ct+(M.tb-M.ct)*f,t1=M.ct+(M.tb-M.ct)*e;b.quad(bk(s,z0),bk(s,z1),tk(s,t1),tk(s,t0),c)}
  // sidorutan i fyra bitar så att den följer listen
  for(let i=0;i<4;i++){const f=i/4,e=(i+1)/4,z=u=>M.vf+(M.cb-M.vf)*u,t=u=>M.tf+(M.ct-M.tf)*u;g.quad(bk(s,z(f)),bk(s,z(e)),tk(s,t(e)),tk(s,t(f)),0)}
  for(const z of M.bp)if(z<M.cb-.1){const u=(z-M.vf)/(M.cb-M.vf);b.stav(bk(s,z),tk(s,M.tf+(M.ct-M.tf)*u),.05,.075,SV)}
  for(let i=0;i<6;i++){const z=i=>M.vf+.02+(M.vb-M.vf-.04)*i/6,A=bk(s,z(i)),B=bk(s,z(i+1));A[0]+=s*.012;B[0]+=s*.012;b.stav(A,B,.02,.026,M.krom?KR:SV)}
  if(M.rails){const u=M.tf+.25,v=M.tb-.12;b.stav([s*M.rw*k*.9,hy(u)+.035,u],[s*M.rw*k*.9,hy(v)+.05,v],.03,.03,M.krom?KR:GR);for(const z of [u,(u+v)/2,v])b.box(s*M.rw*k*.9,hy(z)+.005,z,.035,.06,.08,SV)}
  // backspegel
  const sz=M.vf+.3,sx=X(sz,by(sz));b.box(s*(sx+.05),by(sz)+.03,sz,.12,.03,.05,SV);b.box(s*(sx+.13),by(sz)+.075,sz-.01,.17,.11,.09,M.kudde||M.sport?SV:c);b.box(s*(sx+.13),by(sz)+.075,sz+.037,.14,.085,.006,0x8fa2ac)
  // dörrspringor, handtag, tröskel
  const spr=z=>{const y=[max(lo(z)+.03,golv+.12),.5,by(z)-.12,by(z)-.02];for(let i=1;i<y.length;i++)if(y[i]>y[i-1])b.quad([s*(X(z,y[i-1])+.004),y[i-1],z-.006],[s*(X(z,y[i])+.004),y[i],z-.006],[s*(X(z,y[i])+.004),y[i],z+.006],[s*(X(z,y[i-1])+.004),y[i-1],z+.006],SV)}
  spr(M.vf+.22);const bakre=M.bp[0]+.03;spr(bakre);if(!M.kupe)spr(min(M.rz-.18,M.bp[1]??.98))
  for(const z of M.kupe?[bakre-.14]:[bakre-.14,min(M.rz-.3,(M.bp[1]??.98)-.16)])b.box(s*(X(z,by(z)-.17)+.012),by(z)-.17,z,.022,.026,.17,M.krom?KR:SV)
  const L0=-M.rz+ra+.02,L1=M.rz-ra-.02;b.box(s*(X(0,golv+.05)-.005),golv+.045,(L0+L1)/2,.05,.09,L1-L0,M.sport?SV:PL)
  if(M.skydd)for(const e of [-1,1]){let p=null;for(let i=0;i<=10;i++){const a=i/10*PI,z=e*M.rz-cos(a)*(ra+.022),y=wy+sin(a)*(ra+.022);if(z<zf+.12||z>zb-.12){p=null;continue}const u=[s*(X(z,y)+.006),max(y,golv+.04),z];if(p)b.stav(p,u,.028,.05,PL);p=u}}
  if(M.kudde){b.box(s*(X(0,.42)+.008),.42,.1,.03,.15,1.35,PL);for(let i=0;i<4;i++)b.box(s*(X(0,.42)+.024),.42,-.38+i*.32,.02,.09,.24,GR)}
  if(M.rand)b.box(s*(X(0,.5)+.004),.5,0,.018,.045,L1-L0,SV)
  if(M.krom)b.box(s*(X(0,.32)+.006),.33,0,.018,.025,L1-L0,KR)}
 {const a=mix(bk(1,M.vf),tk(1,M.tf),.02),d=tk(1,M.tf),e=bk(1,M.vb),f=tk(1,M.tb),sp=(p,v)=>[p[0]*v,p[1],p[2]];g.quad(sp(a,-.97),sp(a,.97),sp(d,.95),sp(d,-.95),0)
  const n=.05,E=mix(e,f,.06),H=mix(e,f,.93);g.quad(sp(E,-.93),sp(E,.93),sp(H,.92),sp(H,-.92),0);b.stav([-e[0],e[1],e[2]],e,.05,.04,c)
  if(!M.sedan)b.box(0,hy(M.tb)-.012,M.tb+.07,M.rw*k*1.82,.03,.2,M.tak??c)   // vinge över bakrutan
  b.stav([-.62*k,by(M.vf)+.03,M.vf-.02],[.02,by(M.vf)+.035,M.vf+.03],.018,.018,SV);b.stav([-.04,by(M.vf)+.03,M.vf-.02],[.56*k,by(M.vf)+.035,M.vf+.03],.018,.018,SV);b.stav([-a[0],a[1]-.005,M.vf-.02],[a[0],a[1]-.005,M.vf-.02],.05,.03,SV)}
 // ---- inne: instrumentbräda, ratt, stolar
 const di=M.sport?0x201d1d:0x2a2d32,ds=M.sport?0x6a2022:0x3a3d42,yb=T(0)-.42
 b.box(0,by(M.vf)-.08,M.vf+.28,1.42*k,.2,.42,di);b.box(0,yb-.02,.05,.2,.18,1.0,di)
 for(let i=0;i<10;i++){const a=i/10*2*PI,d=(i+1)/10*2*PI,P=t=>[-.36+.17*cos(t),by(M.vf)+.03+.16*sin(t),M.vf+.58+.05*sin(t)];b.stav(P(a),P(d),.028,.028,SV)}
 for(const s of [-1,1]){b.box(s*.36,yb-.03,.14,.48,.14,.5,ds);b.box(s*.36,yb+.24,.44,.46,.56,.12,ds,.2);b.box(s*.36,yb+.58,.51,.24,.14,.08,ds,.2)}
 {const z=M.sedan?.8:1.05;b.box(0,yb-.01,z,1.2,.14,.46,ds);b.box(0,yb+.23,z+.27,1.2,.46,.12,ds,.2)}
 // ---- lappar som ligger på karossen runt hörnen. s < 0: på nosen (från hörnet mot mitten), s > 0: bakåt längs sidan
 const lapp=(m,col,e,S,Y0,Y1,ut=.007)=>{const z0=e<0?zf:zb,p=(s,y,h)=>s<=0?[h*(X(z0,y)+s),y,z0+e*ut]:[h*(X(z0-e*s,y)+ut),y,z0-e*s+e*ut*.6]
  const R=5,u=(i,r)=>Y0[i]+(Y1[i]-Y0[i])*r/R;for(const h of [-1,1])for(let i=1;i<S.length;i++)for(let r=0;r<R;r++)m.quad(p(S[i-1],u(i-1,r),h),p(S[i],u(i,r),h),p(S[i],u(i,r+1),h),p(S[i-1],u(i-1,r+1),h),col)}
 const n=T(zf),VIT=0xfff6dc,GUL=0xffb347,S=[-.14,0,.05,.15,.32]
 const ram=(y,h,B,u=B,col=SV,z=zf-.006)=>{b.quad([-u/2,y-h/2,z],[u/2,y-h/2,z],[B/2,y+h/2,z],[-B/2,y+h/2,z],col)}
 const lyk=(a0,a1,S=[-.14,0,.05,.15,.32],m=0)=>{lapp(b,SV,-1,S,a0.map(v=>v-.012),a1.map(v=>v+.008),.004);lapp(l,VIT,-1,S.slice(0,S.length-m),a0.map((v,i)=>v+(a1[i]-v)*.22),a1.map((v,i)=>v-(v-a0[i])*.14),.009)}
 const y=n-.045
 if(M.lykta==='fyr')lyk([y-.11,y-.12,y-.12,y-.11,y-.08],[y+.015,y+.02,y+.03,y+.06,y+.1],S,1)
 else if(M.lykta==='rak')lyk([y-.07,y-.08,y-.08,y-.07,y-.03],[y+.01,y+.015,y+.03,y+.06,y+.09])
 else if(M.lykta==='droppe'){const Q=[-.1,0,.05,.15,.32,.46];lyk([y-.05,y-.09,y-.09,y-.06,y+.02,y+.1],[y,y+.02,y+.05,y+.1,y+.15,y+.14],Q,1)}
 else if(M.lykta==='delad'){lyk([y,y,y,y+.02,y+.05],[y+.025,y+.03,y+.045,y+.08,y+.1]);lapp(b,SV,-1,[-.16,0,.05,.13],[y-.2,y-.21,y-.2,y-.18],[y-.05,y-.04,y-.04,y-.06],.005);lapp(l,VIT,-1,[-.12,0,.05],[y-.16,y-.17,y-.16],[y-.09,y-.08,y-.08],.01)}
 else if(M.lykta==='springa')lyk([y-.035,y-.05,y-.05,y-.03,y+.03],[y+.005,y+.015,y+.04,y+.08,y+.12])
 else{lyk([y-.08,y-.1,y-.1,y-.07,y-.01],[y+.005,y+.01,y+.03,y+.07,y+.09]);for(const s of [-1,1])for(const x of [.1,.0]){const X0=s*(X(zf,y)-.05-x*.9);l.box(X0,y-.04,zf-.014,.05,.05,.01,0xffffff)}}
 lapp(l,GUL,-1,[.17,.3],[.52,.53],[.56,.56],.008)
 // galler och nedre luftintag
 const lag=golv+.17
 ram(lag,.12,.86*k,.7*k,SV);if(M.front!=='slat')for(let i=0;i<2;i++)b.box(0,lag-.025+i*.05,zf-.008,.76*k,.012,.012,GR)
 if(M.front==='galler'){ram(y-.06,.2,.66,.56,KR,zf-.005);ram(y-.06,.17,.62,.52,SV,zf-.009);for(let i=-5;i<=5;i++)b.box(i*.05,y-.06,zf-.012,.012,.155,.008,GR);b.stav([-.25,y-.13,zf-.018],[.25,y+.01,zf-.018],.014,.022,KR)}
 else if(M.front==='smal'){ram(y-.02,.07,.76,.72,SV);b.box(0,y-.02,zf-.01,.7,.014,.012,KR);b.box(0,y-.015,zf-.014,.12,.09,.012,KR);b.box(0,y-.015,zf-.02,.08,.055,.008,GR)}
 else if(M.front==='bred'){ram(y-.045,.14,.78,.7,SV);for(let i=0;i<4;i++)b.box(0,y-.1+i*.036,zf-.01,.7-.0*i,.013,.012,KR);b.box(0,y-.04,zf-.017,.11,.1,.012,KR)}
 else if(M.front==='ribbor'){ram(y-.05,.15,.7,.6,KR,zf-.005);ram(y-.05,.12,.65,.56,SV,zf-.009);for(let i=-7;i<=7;i++)b.box(i*.04,y-.05,zf-.012,.014,.11,.008,0x6c7278);b.box(0,y+.045,zf-.012,.1,.05,.014,KR)}
 else if(M.front==='delad'){for(const h of [0,-.035])b.box(0,y+.012+h,zf-.01,.92*k,.014,.014,KR);b.box(0,y-.005,zf-.014,.09,.075,.014,KR);ram(y-.15,.1,.62,.56,SV)}
 else if(M.front==='gap'){ram(y-.02,.035,.62,.58,SV);b.box(0,y,zf-.012,.12,.07,.012,KR);ram(lag+.05,.24,.62,.86,SV,zf-.007);for(let i=0;i<4;i++)b.box(0,lag-.03+i*.05,zf-.011,.6+.04*(3-i),.012,.01,GR)}
 else if(M.front==='njure'){for(const s of [-1,1]){b.box(s*.115,y-.06,zf-.008,.2,.17,.02,KR);b.box(s*.115,y-.06,zf-.012,.17,.14,.02,SV);for(let i=-2;i<3;i++)b.box(s*.115+i*.03,y-.06,zf-.024,.01,.13,.006,GR)}for(const s of [-1,1])b.box(s*.42,lag,zf-.008,.24,.16,.02,SV);b.box(0,golv+.05,zf+.02,1.3*k,.03,.2,SV)}
 // ---- bak
 const t=T(zb),yb2=t-.05,BK=[-.22,0,.05,.16,.3]
 const bakl=(S,a0,a1)=>{lapp(b,0x3a0d0d,1,S,a0.map(v=>v-.008),a1.map(v=>v+.008),.004);lapp(q,0xffffff,1,S,a0,a1,.009)}
 if(M.bak==='hog'){bakl([-.07,0,.05,.16],[yb2-.24,yb2-.25,yb2-.25,yb2-.2],[yb2+.03,yb2+.03,yb2+.04,yb2+.04]);for(const s of [-1,1]){const A=bk(s,M.vb),B=tk(s,M.tb),p=mix(A,B,.05),r=mix(A,B,.8);b.stav([p[0]-s*.01,p[1],p[2]+.025],[r[0]-s*.01,r[1],r[2]+.025],.075,.05,0x3a0d0d);q.stav([p[0]-s*.01,p[1],p[2]+.034],[r[0]-s*.01,r[1],r[2]+.034],.058,.05,0xffffff)}}
 else if(M.bak==='bred')bakl(BK,[yb2-.1,yb2-.12,yb2-.12,yb2-.09,yb2-.04],[yb2-.0,yb2+.01,yb2+.02,yb2+.03,yb2+.02])
 else if(M.bak==='rund')bakl([-.1,0,.05,.14],[yb2-.15,yb2-.17,yb2-.16,yb2-.1],[yb2-.01,yb2+.01,yb2+.03,yb2+.03])
 else if(M.bak==='fyrkant')bakl([-.18,0,.05,.18],[yb2-.14,yb2-.15,yb2-.15,yb2-.13],[yb2+.0,yb2+.01,yb2+.03,yb2+.04])
 else if(M.bak==='list'){bakl(BK,[yb2-.06,yb2-.09,yb2-.1,yb2-.07,yb2-.03],[yb2-.02,yb2,yb2+.02,yb2+.03,yb2+.01]);q.box(0,yb2-.035,zb+.008,.9*k,.02,.012,0xffffff)}
 else{bakl(BK,[yb2-.05,yb2-.14,yb2-.14,yb2-.1,yb2-.03],[yb2-.01,yb2,yb2+.02,yb2+.03,yb2+.02]);lapp(b,c,1,[-.22,-.05],[yb2-.1,yb2-.14],[yb2-.055,yb2-.08],.0095)}
 b.quad([-.6*k,golv+.12,zb+.006],[.6*k,golv+.12,zb+.006],[.6*k,golv+.24,zb+.006],[-.6*k,golv+.24,zb+.006],PL)
 lapp(l,0x7a1512,1,[-.12,0],[golv+.16,golv+.16],[golv+.2,golv+.2],.012)
 const sy=M.sedan?t-.2:t-.25
 b.box(0,sy,zb+.004,.62,.16,.012,SV);SKYLT(l,zb+.018,sy,1);b.box(0,sy+.1,zb+.012,.4,.02,.02,M.krom?KR:SV)
 b.box(0,sy+.155,zb+.008,.09,.05,.012,KR);SKYLT(l,zf-.022,golv+.17,-1)
 if(M.front!=='slat')for(const s of M.sport?[-.5,-.4,.4,.5]:[-.46])b.stav([s*k,golv+.05,zb-.25],[s*k,golv+.05,zb+.03],M.sport?.075:.055,M.sport?.075:.055,M.sport?KR:0x6c7278)
 if(M.sport){b.box(0,T(zb-.12)+.055,zb-.1,1.36*k,.025,.17,SV);for(const s of [-1,1]){b.box(s*.5*k,T(zb-.12)+.035,zb-.1,.04,.05,.1,SV);b.box(s*.28,T(zf+.7)+.03,zf+.8,.14,.012,.36,SV)}b.box(0,golv+.05,zb-.02,1.1*k,.05,.12,SV)}
 if(!M.kupe&&!M.sport)b.stav([0,hy(M.tb-.2)+.01,M.tb-.2],[0,hy(M.tb-.2)+(M.sedan?.07:.2),M.tb-(M.sedan?.12:.02)],.012,.02,SV)
 return {b,g,l,q}}
