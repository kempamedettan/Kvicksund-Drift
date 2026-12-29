// William 0.225: mer liv på vattnet: segelbåtar, motorbåtar, roddbåtar och vattenskotrar. De åker i slingor efter klockan
// (KVM.now), så att alla ser dem på samma ställe. Kör man på en vattenskoter flyger föraren i. Byggs i life.js.
import {bygge} from './tag.js'
const {cos,sin,hypot,atan2,PI,min,max,floor}=Math
const BATAR=[
 {s:'segel',v:3.1,f:0x1f4e8c,p:[[-700,-380],[-500,-330],[-300,-320],[-250,-380],[-450,-430],[-650,-450]]},
 {s:'segel',v:2.7,f:0xb63a2e,fas:.5,p:[[-700,-380],[-500,-330],[-300,-320],[-250,-380],[-450,-430],[-650,-450]]},
 {s:'segel',v:3.4,f:0x2f7d4a,p:[[250,-450],[500,-560],[800,-640],[850,-580],[550,-480],[300,-380]]},
 {s:'segel',v:2.9,f:0xd8a025,fas:.45,p:[[250,-450],[500,-560],[800,-640],[850,-580],[550,-480],[300,-380]]},
 {s:'segel',v:3.2,f:0x23272f,p:[[1700,-640],[2100,-680],[2500,-600],[2300,-560],[1900,-600]]},
 {s:'segel',v:2.6,f:0x6d4a8f,p:[[-680,-640],[-520,-670],[-370,-600],[-330,-520],[-450,-500],[-620,-560]]},
 {s:'motor',v:11,f:0x1f5e8c,p:[[-760,-360],[-400,-300],[-150,-280],[-200,-340],[-450,-390]]},
 {s:'motor',v:13,f:0xb63a2e,p:[[120,-300],[300,-390],[600,-620],[1000,-560],[700,-500],[350,-340]]},
 {s:'motor',v:8,f:0x3f7a58,fas:.5,p:[[120,-300],[300,-390],[600,-620],[1000,-560],[700,-500],[350,-340]]},
 {s:'motor',v:12,f:0xe0b030,fas:.6,p:[[1700,-640],[2100,-680],[2500,-600],[2300,-560],[1900,-600]]},
 {s:'rodd',v:1.1,f:0x7b4a2a,p:[[-110,-248],[-150,-262],[-190,-250],[-150,-238]]},
 {s:'rodd',v:.9,f:0x2f6b45,p:[[90,-290],[130,-310],[150,-340],[110,-335]]},
 {s:'rodd',v:1,f:0xb63a2e,p:[[-560,-215],[-600,-225],[-640,-240],[-590,-245]]},
 {s:'skoter',v:14,f:0xd8a025,p:[[90,-330],[180,-360],[240,-430],[160,-450],[80,-400]]},
 {s:'skoter',v:15,f:0xc0392b,fas:.35,p:[[90,-330],[180,-360],[240,-430],[160,-450],[80,-400]]},
 {s:'skoter',v:13,f:0x1f7f8c,p:[[-160,-290],[-260,-300],[-330,-360],[-230,-360],[-140,-330]]},
 {s:'skoter',v:14,f:0x6d4a8f,p:[[-560,-260],[-660,-270],[-700,-330],[-600,-340],[-520,-310]]},
 // William 0.236: motorbåtar som drar vattenskidåkare (drag: 'skidor') och badringar (drag: 'tub'). Nya läggs sist
 {s:'motor',v:11.5,f:0xf3f1ea,drag:'skidor',p:[[-1400,-420],[-1150,-380],[-900,-400],[-950,-470],[-1200,-490],[-1400,-480]]},
 {s:'motor',v:9.5,f:0xb63a2e,drag:'tub',p:[[-640,-440],[-480,-390],[-330,-400],[-300,-450],[-440,-480],[-600,-490]]},
 {s:'motor',v:10,f:0x23272f,drag:'skidor',p:[[120,-420],[260,-450],[420,-540],[480,-640],[360,-650],[200,-520]]},
 {s:'motor',v:10,f:0x1f7f8c,drag:'tub',fas:.5,p:[[120,-420],[260,-450],[420,-540],[480,-640],[360,-650],[200,-520]]},
 {s:'motor',v:9.5,f:0xe0b030,drag:'tub',p:[[900,-700],[1200,-650],[1500,-700],[1450,-800],[1150,-830],[950,-790]]},
 {s:'motor',v:12,f:0x1f5e8c,drag:'skidor',p:[[1700,-900],[2000,-850],[2300,-900],[2250,-1000],[1950,-1040],[1750,-980]]},
 // William 0.254: vindsurfare
 {s:'surf',v:6.2,f:0xe2543a,p:[[160,-325],[240,-305],[330,-330],[340,-395],[240,-405],[170,-370]]},
 {s:'surf',v:5.4,f:0x25a8a0,fas:.4,p:[[-560,-300],[-430,-400],[-300,-380],[-330,-300],[-460,-260]]},
 {s:'surf',v:5.8,f:0xf0b42c,fas:.7,p:[[260,-420],[420,-430],[560,-560],[470,-600],[330,-520]]}]
const LINA=15   // draglinan i meter
export function sjotrafik({T,scene,person,speak}){
 const klocka=()=>(globalThis.KVM?.now?.()??Date.now())/1000,mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),geo={}
 const cr=(p,n,t)=>{const N=p.length,[a,b,c,d]=[-1,0,1,2].map(k=>p[(n+k+N)%N]);return [0,1].map(i=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t))}
 for(const q of BATAR){q.b=[];q.L=0;for(let n=0;n<q.p.length;n++)for(let t=0;t<1;t+=.05){const c=cr(q.p,n,t),l=q.b.at(-1);if(l)q.L+=hypot(c[0]-l[0],c[1]-l[1]);q.b.push([...c,q.L])}q.L+=hypot(q.b[0][0]-q.b.at(-1)[0],q.b[0][1]-q.b.at(-1)[1])}
 const at=(q,d)=>{d=((d%q.L)+q.L)%q.L;let lo=0,hi=q.b.length;while(hi-lo>1){const m=(lo+hi)>>1;if(q.b[m][2]>d)hi=m;else lo=m}const a=q.b[lo],b=q.b[(lo+1)%q.b.length],l=(lo+1<q.b.length?b[2]:q.L)-a[2],k=l?(d-a[2])/l:0;return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
 // skrovet: spanten från fören (-z) till aktern: [z, halva bredden, relingens höjd, kölens djup]
 function skrov(B,S,f,rand,golv){for(let i=1;i<S.length;i++){const [z0,w0,h0,k0]=S[i-1],[z1,w1,h1,k1]=S[i];for(const s of [-1,1]){
   B.quad([s*w0*.8,0,z0],[s*w1*.8,0,z1],[s*w1,h1,z1],[s*w0,h0,z0],f);B.quad([0,-k0,z0],[0,-k1,z1],[s*w1*.8,0,z1],[s*w0*.8,0,z0],0x33383e);B.quad([s*w0,h0,z0],[s*w1,h1,z1],[s*w1*.86,h1+.02,z1],[s*w0*.86,h0+.02,z0],rand)}
   B.quad([-w0*.86,golv??h0,z0],[w0*.86,golv??h0,z0],[w1*.86,golv??h1,z1],[-w1*.86,golv??h1,z1],golv!=null?0xb08a5a:0xe9e2d0)}
  const [z,w,h,k]=S.at(-1);B.quad([-w,h,z],[w,h,z],[w*.8,0,z],[-w*.8,0,z],f);B.tri([-w*.8,0,z],[w*.8,0,z],[0,-k,z],0x33383e)}
 function bygg(q){const g=q.g=new T.Group();g.userData.ingenSno=true;scene.add(g);const B=bygge(T)
  if(q.s==='segel'){
   skrov(B,[[-4,.05,1.05,.1],[-3,.62,.98,.35],[-1.2,1.18,.9,.5],[1,1.25,.86,.5],[3.4,.95,.88,.3]],0xf3f1ea,q.f);B.box(0,1.12,-.6,1.35,.5,2.6,0xf7f5ee);for(const s of [-1,1])for(const z of [-1.3,-.5,.3])B.box(s*.68,1.15,z,.03,.18,.5,0x1d2a33);B.box(0,1,2.1,1.5,.12,2,0xb08a5a);B.box(0,-.7,.2,.12,1,1.2,0x33383e)
   B.box(0,5.1,-.9,.09,9,.09,0xc9cdd0);B.box(0,1.75,1.05,.08,.08,3.9,0xc9cdd0);B.box(0,1.3,2.6,.05,.05,1,0x5b3a22)
   // storsegel och fock, med en färgad rand
   const s=(y,z)=>[.28*sin(PI*min(1,max(0,(z+.8)/3.8)))*(1-(y-1.8)/8),y,z];for(let i=0;i<8;i++){const y0=1.85+i*.94,y1=y0+.94,w0=3.7*(1-i/8),w1=3.7*(1-(i+1)/8),f=i===4?q.f:0xfbfaf4;for(let j=0;j<3;j++)B.quad(s(y0,-.8+w0*j/3),s(y0,-.8+w0*(j+1)/3),s(y1,-.8+w1*(j+1)/3),s(y1,-.8+w1*j/3),f)}
   for(let i=0;i<5;i++){const k0=i/5,k1=(i+1)/5,p=(k,u)=>[.22*sin(PI*u)*(1-k),1.3+k*7,-3.85+k*2.85+u*2.7*(1-k)];for(let j=0;j<2;j++)B.quad(p(k0,j/2),p(k0,(j+1)/2),p(k1,(j+1)/2),p(k1,j/2),0xf4f2e8)}
   q.folk=[[.55,1.06,2.1,-1],[-.55,1.06,1.5,1]]
  }else if(q.s==='motor'){
   skrov(B,[[-3.2,.06,1.12,.1],[-2.3,.75,1.08,.35],[-.8,1.12,.98,.4],[1,1.15,.9,.35],[2.9,1.05,.88,.25]],q.f,0xf3f1ea,.42);B.box(0,1,-1.7,1.5,.1,1.7,0xf3f1ea)
   B.quad([-.95,1.05,-.85],[.95,1.05,-.85],[.8,1.75,-.45],[-.8,1.75,-.45],0x7fa6b8);B.box(.45,.85,-.35,.6,.6,.35,0xe7e2d6);for(const x of [-.45,.45]){B.box(x,.68,.55,.55,.35,.5,0xf3f1ea);B.box(x,1,.8,.55,.5,.12,0xf3f1ea)}B.box(0,.68,2.1,1.7,.35,.5,0xf3f1ea);B.box(0,.95,2.98,.42,.75,.4,0x23272f);B.box(0,.2,3.05,.18,.9,.2,0x23272f)
   q.folk=[[.45,.86,.5,0],[-.45,.86,.5,0]]
  }else if(q.s==='rodd'){
   skrov(B,[[-1.9,.05,.62,.05],[-1.3,.45,.52,.15],[0,.68,.45,.18],[1.1,.6,.46,.15],[1.75,.4,.52,.08]],q.f,0xe9e2d0,.14);for(const z of [-.85,.15,1.1])B.box(0,.36,z,1.15,.05,.28,0xc79a6a);q.folk=[[0,.38,.15,2]]
   q.ar=[-1,1].map(s=>{const A=bygge(T);A.box(s*1.1,0,0,2.2,.045,.045,0xc79a6a);A.box(s*2.3,0,0,.55,.03,.16,0xe9e2d0);const m=new T.Mesh(A.klar(),mat);m.position.set(s*.6,.52,-.3);g.add(m);return [m,s]})
  }else if(q.s==='surf'){
   B.quad([-.3,.1,-.6],[.3,.1,-.6],[.34,.1,1.25],[-.34,.1,1.25],0xf3f1ea);B.quad([-.3,.1,-.6],[.3,.1,-.6],[.08,.24,-1.45],[-.08,.24,-1.45],q.f);B.quad([-.3,.02,-.6],[.3,.02,-.6],[.34,.02,1.25],[-.34,.02,1.25],q.f);for(const s of [-1,1])B.quad([s*.3,.02,-.6],[s*.3,.1,-.6],[s*.34,.1,1.25],[s*.34,.02,1.25],q.f)
   // seglet lutar mot den som står: mast, bom och fem våder
   const P=(k,u)=>[.12+k*1.25-.32*sin(PI*u)*(1-k*.6),.3+k*4.1,-.45+k*.55+u*(k<.18?1.1+k*5.6:2.15*(1-(k-.18)/.86))];for(let i=0;i<6;i++)for(let j=0;j<2;j++)B.quad(P(i/6,j/2),P(i/6,j/2+.5),P(i/6+1/6,j/2+.5),P(i/6+1/6,j/2),i%2?0xf7f5ee:q.f)
   for(let i=0;i<6;i++){const a=P(i/6,0),b=P(i/6+1/6,0);B.quad([a[0]-.03,a[1],a[2]-.03],[a[0]+.03,a[1],a[2]+.03],[b[0]+.03,b[1],b[2]+.03],[b[0]-.03,b[1],b[2]-.03],0x23272f)}
   {const a=P(.3,0),b=P(.3,1);B.quad([a[0]+.12,a[1]-.03,a[2]],[a[0]+.12,a[1]+.03,a[2]],[b[0]+.12,b[1]+.03,b[2]],[b[0]+.12,b[1]-.03,b[2]],0x23272f)};q.folk=[[.12,.1,.62,4]]
  }else{
   skrov(B,[[-1.5,.08,.62,.06],[-.9,.42,.6,.16],[.2,.52,.42,.16],[1.4,.46,.42,.1]],q.f,0x23272f);B.box(0,.66,.35,.34,.3,1.3,0x1b1d21);B.box(0,.74,-.62,.42,.42,.7,0xf3f1ea,-.35);B.box(0,1.02,-.46,.72,.05,.05,0x15171b);q.folk=[[0,.84,.25,3]]
  }
  const m=new T.Mesh(B.klar(),mat);m.castShadow=true;g.add(m)
  // vita svallvågor efter de snabba
  if(q.v>5){const W=bygge(T);for(const s of [-1,1])for(let i=0;i<5;i++)W.quad([s*(.5+i*.34),.05,2+i*1.5],[s*(.9+i*.34),.05,2+i*1.5],[s*(1.24+i*.34),.05,3.5+i*1.5],[s*(.84+i*.34),.05,3.5+i*1.5],0xf4fbff);q.svall=new T.Mesh(W.klar(),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.55,depthWrite:false}));g.add(q.svall)}
  q.gubbar=q.folk.map(([x,y,z,sort],i)=>{const b=person(440+BATAR.indexOf(q)*3+i);b.sort=sort;g.add(b.g);const S=.92;b.g.scale.setScalar(S);b.bas=[x,y+.085-.874*S,z];b.g.position.set(...b.bas);b.g.rotation.set(0,sort===2?0:sort===-1?PI/2:sort===1?-PI/2:PI,0)
   for(const [hip,knee,k] of b.legs){hip.rotation.set(sort===3?-1.15:-1.5,0,k*(sort===3?.42:.06));knee.rotation.x=sort===3?1.35:1.2}
   for(const [arm,,e] of b.arms){arm.rotation.set(sort===3?-1.1:sort===0?-1:-.6,0,0);e.rotation.x=-.4}
   // vindsurfaren står upp, lutar sig utåt och håller i bommen
   if(sort===4){b.g.position.y=y+.02;b.bas[1]=y+.02;b.g.rotation.set(-.42,-PI/2-.25,0,'YXZ');for(const [hip,knee,k] of b.legs){hip.rotation.set(-.2-k*.12,0,k*.24);knee.rotation.x=.32}for(const [arm,,e] of b.arms){arm.rotation.set(-1.35,0,0);e.rotation.x=-.25}}
   b.g.traverse(o=>{o.castShadow=false});return b})
 }
 // det som dras efter båten, i en egen grupp: skidåkaren eller badringen, och linan
 function byggDrag(q){const g=q.dg=new T.Group();g.userData.ingenSno=true;scene.add(g);const B=bygge(T),nr=700+BATAR.indexOf(q)*5
  const pers=(i,S)=>{const b=person(nr+i);b.g.scale.setScalar(S);b.g.traverse(o=>{o.castShadow=false});g.add(b.g);return b}
  if(q.drag==='skidor'){for(const s of [-1,1]){B.box(s*.17,.03,-.1,.13,.035,1.7,q.f===0xf3f1ea?0xd23a2c:0xe0b030);B.quad([s*.17-.065,.04,-.95],[s*.17+.065,.04,-.95],[s*.17+.065,.24,-1.25],[s*.17-.065,.24,-1.25],0xf3f1ea)}B.box(0,1.3,-.66,.5,.045,.045,0x23272f)
   const b=pers(0,.95);b.g.position.set(0,.05,.12);b.g.rotation.set(.2,PI,0)   // lutar sig bakåt med böjda knän
   for(const [hip,knee,k] of b.legs){hip.rotation.set(-.62,0,k*.05);knee.rotation.x=.7}for(const [arm,,e] of b.arms){arm.rotation.set(-1.35,0,0);e.rotation.x=-.12}q.akare=[b]}
  else{const N=14;for(let i=0;i<N;i++)for(let j=0;j<6;j++){const p=(a,b)=>{const u=a/N*PI*2,v=b/6*PI*2,r=.95+.34*cos(v);return [r*cos(u),.3+.34*sin(v),r*sin(u)]};B.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),i%4<2?q.f===0xb63a2e?0xf0b43a:0xe2543a:0xf3f1ea)}B.box(0,.32,0,1.5,.06,1.5,0x23272f)
   q.akare=[0,1].map(i=>{const b=pers(i,.82);b.g.position.set(i?.36:-.36,.5-.874*.82,.25);b.g.rotation.set(-.35,PI,0);for(const [hip,knee,k] of b.legs){hip.rotation.set(-1.5,0,k*.12);knee.rotation.x=.75}for(const [arm,,e] of b.arms){arm.rotation.set(-.5,0,0);e.rotation.x=-.4}return b})}
  const m=new T.Mesh(B.klar(),mat);m.castShadow=true;g.add(m)
  q.lina=new T.Mesh(new T.BoxGeometry(1,.035,.035),new T.MeshBasicMaterial({color:0xf4f2e8}));q.lina.userData.ingenSno=true;scene.add(q.lina)
  const W=bygge(T);for(const s of [-1,1])for(let i=0;i<4;i++)W.quad([s*(.2+i*.22),.04,.6+i*.9],[s*(.5+i*.22),.04,.6+i*.9],[s*(.72+i*.22),.04,1.5+i*.9],[s*(.42+i*.22),.04,1.5+i*.9],0xf4fbff);g.add(new T.Mesh(W.klar(),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.5,depthWrite:false})))}
 function dra(q,i,d,t,a,x,z,y,SJ){if(!q.dg)byggDrag(q);const g=q.dg,tub=q.drag==='tub',w=tub?.75:.5,ut=(tub?3.6:4.6)*sin(t*w+i),[bx,bz]=at(q,d-3-LINA),[fx,fz]=at(q,d-LINA+1),b=atan2(fz-bz,fx-bx),X=bx-sin(b)*ut,Z=bz+cos(b)*ut
  const s=SJ?.pa?SJ.flyt(X,Z,b,2,1.4):{y:0,stamp:0,rull:0},hopp=tub?max(0,sin(t*2.3+i))**6*.55:0,sv=cos(t*w+i)   // svänger ut åt sidorna och studsar till
  g.visible=q.lina.visible=true;g.position.set(X,s.y+.02+hopp,Z);g.rotation.set(s.stamp+hopp*.3,-b-PI/2-sv*.35,-s.rull-sv*(tub?.12:.3),'YXZ')
  const ax=x-cos(a)*3.1,az=z-sin(a)*3.1,ay=y+1.1,hy=s.y+hopp+(tub?.35:1.3),k=tub?1.2:.66,hx=X+cos(b)*k,hz=Z+sin(b)*k,l=hypot(ax-hx,az-hz);q.lina.position.set((ax+hx)/2,(ay+hy)/2,(az+hz)/2);q.lina.rotation.set(0,-atan2(az-hz,ax-hx),atan2(ay-hy,l),'YXZ');q.lina.scale.x=hypot(l,ay-hy)
  for(const [n,o] of q.akare.entries()){if(tub){for(const [arm,,e] of o.arms){const upp=max(0,sin(t*.9+n*2+i));arm.rotation.x=n?-.5:-.5-2*upp**4;e.rotation.x=-.4}}else o.g.rotation.x=.2+.05*sin(t*3+i)}}
 let sist=0
 function tick(P,dt){const t=klocka(),SJ=globalThis.KVSJO
  for(const [i,q] of BATAR.entries()){
   if(q.stopp){q.stopp.t+=dt}
   const stannad=q.stopp?q.stopp.d:null,d=stannad??(t*q.v+(q.fas||0)*q.L+i*37);let [x,z]=at(q,d);const av=hypot(x-P.x,z-P.z)
   if(av>620){if(q.g)q.g.visible=false;if(q.dg)q.dg.visible=q.lina.visible=false;continue}
   if(!q.g)bygg(q);const g=q.g,nyss=!g.visible;g.visible=true;const [u,v]=at(q,d+3),[m,n]=at(q,d-3),a=atan2(v-n,u-m)
   const [LB,BB]=q.s==='segel'?[7.4,2.4]:q.s==='motor'?[6,2.2]:[3.2,1.1],s=SJ?.pa?SJ.flyt(x,z,a,LB,BB):{y:0,stamp:0,rull:0}
   const [e,f]=at(q,d+12),kurva=atan2(sin(atan2(f-v,e-u)-a),cos(atan2(f-v,e-u)-a))
   g.position.set(x,s.y+(q.s==='motor'||q.s==='skoter'?.06:0),z);g.rotation.set(s.stamp+(q.stopp?0:q.v>5?.07:0),-a-PI/2,-s.rull+(q.s==='segel'?.16:q.v>5?-kurva*.9:0),'YXZ')
   if(!q.stopp&&q.v>5&&av<220)SJ?.bat?.(x,z,a,LB,BB,q.v);if(q.svall)q.svall.visible=!q.stopp
   if(q.drag)av<420?dra(q,i,d,t,a,x,z,s.y,SJ):q.dg&&(q.dg.visible=q.lina.visible=false)
   if(q.ar){const w=t*1.7+i,k=sin(w);for(const [o,s] of q.ar)o.rotation.set(0,s*(-.1+k*.5),s*(-.16-max(0,cos(w))*.18));const b=q.gubbar[0];b.g.rotation.x=-k*.22;for(const [arm,,e] of b.arms){arm.rotation.x=-1.15+k*.35;e.rotation.x=-.5-k*.45}}
   if(q.s!=='skoter')continue
   // vattenskotern: kör jag på den i fart flyger föraren i vattnet och får simma tillbaka
   const b=q.gubbar[0]
   if(!q.stopp&&P.craft&&!P.splash&&av<2.9&&hypot(P.vx,P.vz)>5){sand(i,P.vx,P.vz,d);trilla(q,P.vx,P.vz,d)}
   if(q.stopp){const S=q.stopp,k=min(S.t,1.1),hem=max(0,min(1,(S.t-7)/3)),fx=S.vx*k*.5*(1-hem),fz=S.vz*k*.5*(1-hem),yy=S.t<1.1?1.2+3.2*S.t-4.9*S.t*S.t:-1.15+.08*sin(S.t*3)
    const c=cos(a),si=sin(a),r=-fx*si+fz*c,l=fx*c+fz*si;b.g.position.set(r,max(-1.15,yy),-l);b.g.rotation.set(S.t<1.1?S.t*4:0,S.t,0);for(const [arm,k] of b.arms){arm.rotation.set(S.t<1.1?-2:-2.6-.4*sin(S.t*7+k),0,k*.4)}
    if(S.t>10.2){q.stopp=null;q.fas=(q.fas||0)-S.t*q.v/q.L;b.g.position.set(...b.bas);b.g.rotation.set(0,PI,0);for(const [arm,,e] of b.arms){arm.rotation.set(-1.1,0,0);e.rotation.x=-.4}}}
  }}
 const sand=(i,vx,vz,d)=>globalThis.KVM?.x.send('*','sjokast',[i,vx.toFixed(1),vz.toFixed(1),d.toFixed(1)].join(' '))
 function trilla(q,vx,vz,d){q.stopp={t:0,vx:max(-22,min(22,vx)),vz:max(-22,min(22,vz)),d};if(q.gubbar)speak(q.gubbar[0],['Hallå! Simmar du eller?','Vad gör du?!','Blubb …'][floor(Math.random()*3)],3000)}
 let lyss=false;const lyssna=()=>{if(lyss||!globalThis.KVM?.x?.on)return;lyss=true;KVM.x.on(m=>{if(m.k!=='sjokast')return;const [i,a,b,d]=String(m.text).split(' ').map(Number),q=BATAR[i];if(q?.s==='skoter'&&!q.stopp&&[a,b,d].every(Number.isFinite))trilla(q,a,b,d)})}
 return globalThis.KVSJOT={tick(P,dt){lyssna();tick(P,dt)},BATAR,at}
}
