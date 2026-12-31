// Isak 1.13: det röda manövertornet på Kvicksundsbron, efter Street View (juli 2026) och foton på Wikimedia Commons.
// Ett smalt rött schakt intill gångvägen och en större överdel som skjuter ut åt söder och öster. Grå dörr mot gångvägen,
// två balkonger och en spiraltrappa på södra sidan, fönsterband högst upp och en hög fackverksmast bredvid.
// Man går in genom dörren, uppför trapporna (två varv i schaktet) till maskinrummet och kontrollrummet med kameraskärmarna.
//
// Mått i meter: u = söderut från norra väggen, v = österut från väggen mot gångvägen, h = uppåt från gångvägen.
// Trapporna ligger ovanpå varandra, så höjden beror på var man kom ifrån: `nu` är höjden man står på, och yta(u,v) väljer
// den högsta ytan som går att kliva upp på därifrån. (Resten av spelet har bara en höjd per plats på kartan.)
//
// plats(D) och bygg(…) anropas från platser.js, walk från walkSurface i game.js, bilder(ren,scene) från world.js.
const {sin,cos,abs,min,max,hypot,floor,PI,random}=Math
const A=-1.92865,ca=Math.cos(A),sa=Math.sin(A),S0=[9.79,-187.56],Y=4.85      // samma linje som bron i world.js
const at=(s,r)=>[S0[0]+ca*s-sa*r,S0[1]+sa*s+ca*r]
const NORR=91.8,VAST=11.1,[OX,OZ]=at(NORR,VAST)                               // tornets nordvästra hörn
const lokal=(x,z)=>{const px=x-OX,pz=z-OZ;return [-(px*ca+pz*sa),-px*sa+pz*ca]}
const varld=(u,v)=>[OX-ca*u-sa*v,OZ-sa*u+ca*v]
const LU=6.2,LV=5.35,SU=4.45,SV=3.5,H1=5.6,H2=8.5,HT=11.9,UNDER=5.45          // överdelen, schaktet, våningarna och taket
const DORR=[2.15,3.05],BDORR=[.18,1.02]

// ytor man kan gå på: [u0,u1,v0,v1,h, (h1, längs)] där längs 'u' eller 'v' är en trappa från h till h1
const YTOR=[
 [.36,4.1,.36,1.15,.04],[.36,3.1,1.15,2.1,.04],[2.3,2.9,-.02,.4,.04],
 [3.3,4.1,1.15,2.4,.04,1.02,'v'],[3.3,4.1,2.4,3.1,1.02],[1.15,3.3,2.4,3.1,2.84,1.02,'u'],[.36,1.15,2.3,3.1,2.84],
 [.36,1.15,1.15,2.3,3.8,2.84,'v'],[.36,1.15,.36,1.15,3.8],[1.15,3.3,.36,1.15,3.8,H1,'u'],
 [3.3,5.85,.36,1.15,H1],[4.65,5.85,1.1,4.9,H1],[.5,4.7,3.7,4.6,H1],
 [3.3,4.1,1.15,2.4,H1,6.62,'v'],[3.3,4.1,2.4,3.1,6.62],[1.15,3.3,2.4,3.1,H2,6.62,'u'],
 [.36,1.15,2.05,3.45,H2],[.36,2.6,.98,2.1,H2],[2.5,3.1,.36,2.1,H2],[3,5.85,.36,.95,H2],[4.65,5.85,.9,4.2,H2],[.36,5.85,3.4,4.2,H2],
 [5.8,6.4,.36,.86,H2],[6.35,7.1,.2,2.45,H2]]
let nu=0,inne=false,G=null,lampa=null,YTA=null,POL=null
function yta(u,v,ref){
 let best=null
 for(const [u0,u1,v0,v1,h,h1,l] of YTOR){
  if(u<u0||u>u1||v<v0||v>v1)continue
  const y=h1==null?h:h+(h1-h)*(l==='u'?(u-u0)/(u1-u0):(v-v0)/(v1-v0))
  if(y<=ref+.65&&(best==null||y>best))best=y
 }
 return best
}
const hojd=(x,z)=>{if(abs(x-OX)>14||abs(z-OZ)>14)return null;const y=yta(...lokal(x,z),inne?nu:0);return y==null?null:Y+y}
// walkSurface i game.js: undefined = tornet har inget med saken att göra, null = stopp
// Gångvägen på bron: r 7,6-11 öster om vägens mitt. Spelet räknade den som vatten för den som går.
const bana=(x,z)=>{const px=x-S0[0],pz=z-S0[1];return [px*ca+pz*sa,-px*sa+pz*ca]}
const pagang=(x,z)=>{const [s,r]=bana(x,z);return s>-4&&s<198&&r>7.4&&r<11}
const gang=(x,z,P)=>!!P.park&&!P.swim&&!P.craft&&pagang(x,z)
function walk(x,z,P,cur,wet){
 // räcket mot vattnet
 if(P.park&&!P.swim&&!inne&&abs(cur-Y)<1.4&&pagang(P.x,P.z)&&wet(x,z)&&bana(x,z)[1]>=10.75){const [u,v]=lokal(x,z);if(!(u>2.3&&u<2.9&&v<.5))return null}
 if(abs(x-OX)>14||abs(z-OZ)>14||!P.park||P.swim)return undefined
 const [u,v]=lokal(x,z),[pu,pv]=lokal(P.x,P.z)
 if(!inne&&abs(cur-Y)>1.4)return undefined                                    // under bron eller i vattnet
 const dorr=u>2.3&&u<2.9&&v>-.8&&v<0
 if(dorr&&pv<.6&&(!inne||nu<1))return {x,z,roadId:-1,level:0,under:false}
 if(!inne){if(u<-.25||u>SU+.25||v<-.2||v>SV+.25)return undefined;if(!(u>2.3&&u<2.9&&v<.5&&pv>-1))return null}
 const y=yta(u,v,inne?nu:0)
 if(y==null||abs(y-(inne?nu:0))>.6)return null
 if(u>5.95&&pu<=5.95&&G&&G.bdorr.open<.5)return null
 return {x,z,roadId:-1,level:0,under:false}
}
const inomhus=()=>inne

function plats(D,{LIGHTS}){
 const f=D.pads;D.pads=(x,z,g)=>{const h=hojd(x,z);return h!=null?h:f(x,z,g)}
 const [x,z]=varld(3,2.6);lampa=[x,Y+H2+2.7,z,0xdfeaff,.5];LIGHTS.push(lampa)
}

// ------------------------------------------------------------ allt som syns
function bygg({T,scene,cube,pol}){
 POL=pol
 const g=new T.Group();g.position.set(OX,Y,OZ);g.rotation.y=-A-PI;scene.add(g)
 // i gruppen: x = u, y = h, z = -v
 const L=[],E=[],o=new T.Object3D(),col=new T.Color()
 const bx=(u,h,v,du,dh,dv,c,rx=0,ry=0,rz=0)=>L.push([u,h,v,du,dh,dv,c,rx,ry,rz])
 const lys=(u,h,v,du,dh,dv,c)=>E.push([u,h,v,du,dh,dv,c,0,0,0])
 const samla=(list,m,skugga)=>{const q=new T.InstancedMesh(cube,m,list.length);list.forEach(([u,h,v,du,dh,dv,c,rx,ry,rz],i)=>{o.position.set(u,h,-v);o.scale.set(du,dh,dv);o.rotation.set(rx,ry,rz);o.updateMatrix();q.setMatrixAt(i,o.matrix);q.setColorAt(i,col.set(c))});q.castShadow=q.receiveShadow=skugga;q.frustumCulled=false;g.add(q);return q}
 // en stång mellan två punkter [u,h,v]
 const V0=new T.Vector3(1,0,0),V1=new T.Vector3(),QQ=new T.Quaternion(),EU=new T.Euler()
 const stang=(a,b,t,c)=>{V1.set(b[0]-a[0],b[1]-a[1],-(b[2]-a[2]));const l=V1.length();QQ.setFromUnitVectors(V0,V1.normalize());EU.setFromQuaternion(QQ);L.push([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,l,t,t,c,EU.x,EU.y,EU.z])}
 const ROD=0xcb2a1c,FOG=0x7d150d,INNE=0xe4e1d6,GRA=0x9aa0a3,STAL=0x7e878b,MORK=0x3b4146,VIT=0xe9ebea

 // En vägg med hål. pl(x,h,ut) ger platsen: x längs väggen, ut = avstånd utåt från fasaden. Hål: [x0,x1,h0,h1,sort]
 function vagg(x0,x1,h0,h1,pl,langs,ut,hal){
  const xs=[...new Set([x0,x1,...hal.flatMap(q=>[q[0],q[1]])])].filter(x=>x>=x0&&x<=x1).sort((p,q)=>p-q)
  const put=(a,b,c,d,off,t,farg)=>{if(b-a<.005||d-c<.005)return;const [u,v]=pl((a+b)/2,off);langs==='u'?bx(u,(c+d)/2,v,b-a,d-c,t,farg):bx(u,(c+d)/2,v,t,d-c,b-a,farg)}
  const fria=(a,b)=>{let s=[[h0,h1]];for(const q of hal)if(q[0]<b-.001&&q[1]>a+.001)s=s.flatMap(([c,d])=>q[3]<=c||q[2]>=d?[[c,d]]:[[c,q[2]],[q[3],d]].filter(([e,f])=>f-e>.005));return s}
  for(let i=0;i+1<xs.length;i++)for(const [c,d] of fria(xs[i],xs[i+1])){put(xs[i],xs[i+1],c,d,-.035,.07,ROD);put(xs[i],xs[i+1],c,d,-.105,.07,INNE)}
  // plåtskivornas fogar: lodräta var 0,78 m och vågräta var 1,36 m
  for(let x=x0+.775;x<x1-.1;x+=.775)for(const [c,d] of fria(x-.01,x+.01))put(x-.011,x+.011,c,d,.002,.012,FOG)
  for(let h=UNDER-1.36*3;h<h1-.1;h+=1.36){if(h<h0+.05)continue
   let s=[[x0,x1]];for(const q of hal)if(q[2]<h&&q[3]>h)s=s.flatMap(([c,d])=>q[1]<=c||q[0]>=d?[[c,d]]:[[c,q[0]],[q[1],d]].filter(([e,f])=>f-e>.005))
   for(const [c,d] of s)put(c,d,h-.011,h+.011,.002,.012,FOG)}
  // fönster: karm, poster och glas
  for(const [a,b,c,d,sort,n=1,delat] of hal){if(!sort)continue
   const k=sort==='band'?.05:.07,kf=sort==='band'?0xc3cbd0:VIT
   put(a,b,c-.03,c+k,0,.17,kf);put(a,b,d-k,d+.03,0,.17,kf);for(let i=0;i<=n;i++){const x=a+(b-a)*i/n,q=i===0?k/2:i===n?-k/2:0;put(x+q-k/2,x+q+k/2,c,d,0,.17,kf)}
   for(const [p,q] of delat?[[a,(a+b)/2],[(a+b)/2,b]]:[[a,b]]){const m=new T.Mesh(cube,glas),[u,v]=pl((p+q)/2,-.06);m.position.set(u,(c+d)/2,-v);langs==='u'?m.scale.set(q-p,d-c,.02):m.scale.set(.02,d-c,q-p);g.add(m);if(delat)RUTOR.push(m)}}
 }
 const glas=new T.MeshPhongMaterial({color:0x5d86a8,transparent:true,opacity:.34,shininess:90,specular:0x99bbcc,depthWrite:false})
 const B0=9.75,B1=10.68,RUTOR=[]
 vagg(0,LU,0,HT,(x,k)=>[x,-k],'u',-1,[[SU,LU,0,UNDER],[...DORR,0,2.08],[2.15,2.95,6.95,7.85,'ruta'],[.14,LU-.14,B0,B1,'band',4]])                      // mot gångvägen
 vagg(0,LV,0,HT,(x,k)=>[-k,x],'v',-1,[[SV,LV,0,UNDER],[.14,.8,8.72,B0-.03,'band'],[.14,.8,B0,B1,'band'],[1.8,5.1,B0,B1,'band',2,1],[1.35,2.2,6.8,7.75,'ruta'],[3.7,4.5,6.8,7.75,'ruta'],[1.5,2.3,1.5,2.5,'ruta']])   // norra
 vagg(0,LV,UNDER,HT,(x,k)=>[LU+k,x],'v',1,[[...BDORR,H2,B1],[1.35,2.3,6.75,7.85,'ruta']])                                                              // södra överdelen
 vagg(0,SV,0,UNDER,(x,k)=>[SU+k,x],'v',1,[])                                                                                                           // schaktets södra
 vagg(0,LU,UNDER,HT,(x,k)=>[x,LV+k],'u',1,[]);vagg(0,SU,0,UNDER,(x,k)=>[x,SV+k],'u',1,[])                                                             // östra
 const platta=(u0,u1,v0,v1,h0,h1,c)=>bx((u0+u1)/2,(h0+h1)/2,(v0+v1)/2,u1-u0,h1-h0,v1-v0,c)
 platta(SU,LU,0,LV,UNDER-.02,UNDER+.06,ROD);platta(0,SU,SV,LV,UNDER-.02,UNDER+.06,ROD)
 platta(.05,LU-.05,.05,LV-.05,11.5,HT-.02,0xefeee8);platta(-.05,LU+.05,-.05,LV+.05,HT-.02,HT+.06,0xb9c0c3)
 platta(0,SU,0,SV,-.7,.04,0x8f8f8b)                                            // schaktets golv ner till bropelaren
 for(const [v0,v1] of [[.14,LV-.14]])platta(4.3,LU-.14,v0,v1,UNDER+.06,H1,0x74797b)
 platta(.14,4.3,SV-.14,LV-.14,UNDER+.06,H1,0x74797b);platta(3.3,4.3,.14,1.15,H1-.14,H1,0x74797b)
 for(const q of [[.14,3.2,.14,2.28],[.14,1.15,2.28,3.4],[.14,LU-.14,3.4,LV-.14],[4.4,LU-.14,.14,3.4],[3.2,4.4,.14,1.12]])platta(...q,H2-.14,H2,0x5a6468)
 platta(.14,4.36,3.36,3.44,UNDER,H2-.14,INNE);platta(4.32,4.4,1.15,3.4,UNDER,H2-.14,INNE)

 // dörrar: den grå mot gångvägen och den vita till balkongen. De öppnas när någon kommer nära
 const blad=(u,h,v,w,hh,c,ry0,sv)=>{const q=new T.Group();q.position.set(u,h,-v);g.add(q)
  const m=(x,y,z,a,b,d,k)=>{const e=new T.Mesh(cube,k);e.position.set(x,y,z);e.scale.set(a,b,d);e.castShadow=true;q.add(e)}
  const mm=new T.MeshLambertMaterial({color:c});m(w/2,hh/2,0,w,hh,.05,mm);m(w-.1,1.02,0,.12,.03,.14,new T.MeshLambertMaterial({color:0x2b2f33}))
  return {q,m,ry0,sv,open:0}}
 const ddorr=blad(DORR[0]+.02,.03,.05,DORR[1]-DORR[0]-.04,2.03,0x8a949b,0,1.75)
 ddorr.m(.28,1.35,.03,.2,.28,.012,new T.MeshBasicMaterial({color:0xf0c61e}))   // gul varningsskylt
 const bdorr=blad(LU-.05,H2+.02,BDORR[0]+.02,BDORR[1]-BDORR[0]-.04,2.1,0xeef0ef,PI/2,-1.7)
 bdorr.m(.42,1.35,.005,.5,1.1,.055,glas)
 for(const [a,b] of [DORR])for(const x of [a,b])bx(x,1.04,.03,.05,2.08,.12,0x6d767b)
 for(const x of BDORR)bx(LU-.03,H2+1.09,x,.12,2.18,.05,VIT)

 // trapporna: steg, plan och ledstång
 for(const [u0,u1,v0,v1,h,h1,l] of YTOR){if(h1==null)continue
  const lo=min(h,h1),n=Math.round(abs(h1-h)/.19),len=l==='u'?u1-u0:v1-v0,upp=h1>h
  // hela bredden ut till väggen
  const w0=l==='u'?(v0<1?.14:2.3):(u0<1?.14:3.3),w1=l==='u'?(v0<1?1.15:3.36):(u0<1?1.15:4.31)
  for(let i=0;i<n;i++){const y=lo+(i+1)*abs(h1-h)/n,t=(i+.5)/n,p=(l==='u'?u0:v0)+len*(upp?t:1-t);l==='u'?bx(p,y-.1,(w0+w1)/2,len/n+.02,.2,w1-w0,0x83898b):bx((w0+w1)/2,y-.1,p,w1-w0,.2,len/n+.02,0x83898b)
   l==='u'?bx(p+(upp?-1:1)*(len/n/2-.02),y+.004,(w0+w1)/2,.04,.012,w1-w0,0xe0b52a):bx((w0+w1)/2,y+.004,p+(upp?-1:1)*(len/n/2-.02),w1-w0,.012,.04,0xe0b52a)}
  const k=l==='u'?(v0<1?1.12:2.33):(u0<1?1.12:3.33),P=(q,y)=>l==='u'?[q,y,k]:[k,y,q],q0=l==='u'?u0:v0,q1=l==='u'?u1:v1
  for(const r of [.5,.95])stang(P(q0,h+r),P(q1,h1+r),.04,0xd9a514)
  for(let i=0;i<=3;i++){const t=i/3;bx(...(([a,b,c])=>[a,b+.48,c])(P(q0+(q1-q0)*t,h+(h1-h)*t)),.03,.96,.03,0xd9a514)}
 }
 for(const [u0,u1,v0,v1,h] of [[3.3,4.31,2.3,3.36,1.02],[.14,1.15,2.3,3.36,2.84],[.14,1.15,.14,1.15,3.8],[3.3,4.31,2.3,3.36,6.62]])platta(u0,u1,v0,v1,h-.14,h,0x74797b)
 // räcket runt trapphålet i kontrollrummet
 for(const [a,b] of [[[1.15,3.4],[4.38,3.4]],[[4.38,3.4],[4.38,1.1]],[[4.38,1.1],[3.22,1.1]],[[3.22,1.1],[3.22,2.26]],[[3.22,2.26],[1.15,2.26]]]){
  for(const r of [.5,1])stang([a[0],H2+r,a[1]],[b[0],H2+r,b[1]],.04,0xd9a514)
  const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/1.1);for(let i=0;i<=n;i++)bx(a[0]+(b[0]-a[0])*i/n,H2+.5,a[1]+(b[1]-a[1])*i/n,.04,1,.04,0xd9a514)}

 // balkongerna på södra sidan, markisen, stegen med skyddsbur och utrustningen på taket
 for(const h of [H1,H2]){
  platta(LU,LU+1.1,0,2.65,h-.2,h-.02,STAL);platta(LU,LU+1.12,-.02,2.67,h-.24,h-.1,MORK)
  for(const r of [.38,.74,1.1]){stang([LU+1.07,h+r,.03],[LU+1.07,h+r,2.62],.045,STAL);stang([LU,h+r,.03],[LU+1.07,h+r,.03],.045,STAL)}
  for(const v of [.03,.68,1.33,1.98,2.62])bx(LU+1.07,h+.55,v,.05,1.1,.05,STAL);bx(LU+.5,h+.55,.03,.05,1.1,.05,STAL)}
 bx(LU+.5,11.05,.85,1,.04,1.7,0xa7a294,0,0,-.12);for(const v of [.1,1.6])stang([LU,10.75,v],[LU+.95,10.98,v],.03,STAL)
 for(const v of [1.75,2.2])bx(LU+.2,11.1,v,.05,4.9,.05,STAL)
 for(let h=8.9;h<13.4;h+=.3)bx(LU+.2,h,1.975,.03,.03,.45,STAL)
 for(let h=11;h<13.7;h+=.62){const R=.42;let p=null;for(let i=0;i<=6;i++){const t=PI*i/6,q=[LU+.2+R*1.5*sin(t),h,1.975-R*cos(t)];if(p)stang(p,q,.03,STAL);p=q}}
 for(let i=1;i<6;i+=2){const t=PI*i/6;bx(LU+.2+.63*sin(t),12.24,1.975-.42*cos(t),.03,2.5,.03,STAL)}
 bx(LU+.12,10.95,3,.22,.42,.42,0x23272b)                                       // strålkastaren/högtalaren på väggen
 bx(4.4,HT+.32,1.5,.7,.55,.9,0xd9d9d4);bx(4.4,HT+.34,1.04,.5,.4,.02,0x8a8f92)
 bx(5.6,13.6,1.5,.05,3.4,.05,STAL);bx(5.6,14.7,1.5,.05,.04,1.1,STAL);bx(5.6,14.2,1.5,.9,.03,.04,STAL);for(const k of [-1,1])bx(5.6,14.82,1.5+k*.5,.1,.2,.1,VIT)
 for(const k of [-.3,0,.3])bx(5.6+k,14.2,1.5,.03,.03,.7,STAL);bx(5.9,14.4,2.6,.025,5,.025,VIT)

 // spiraltrappan: ett varv per våning, så att den går in på båda balkongerna
 const SP=[LU+1.32,3.78],vink=h=>PI+(h-H1)*PI*2/2.9;let fp=null
 bx(SP[0],4.6,SP[1],.12,10.2,.12,MORK)
 for(let i=0;i<=44;i++){const h=.16+i*(H2-.2)/44,w=vink(h),cu=sin(w)*-1,cv=cos(w),R=1.02
  bx(SP[0]+cu*.55,h,SP[1]+cv*.55,1,.05,.3,MORK,0,Math.atan2(cv,cu),0)
  const p=[SP[0]+cu*R,h,SP[1]+cv*R];stang(p,[p[0],h+1.05,p[2]],.028,STAL)
  if(fp)for(const r of [.55,1.05])stang([fp[0],fp[1]+r,fp[2]],[p[0],h+r,p[2]],.04,STAL)
  fp=p}

 // staketet runt tornets södra sida
 const spjal=(a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.15);for(let i=0;i<=n;i++)bx(a[0]+(b[0]-a[0])*i/n,.75,a[1]+(b[1]-a[1])*i/n,.03,2.6,.03,0xa3abae);for(const r of [.1,1.85])stang([a[0],r,a[1]],[b[0],r,b[1]],.05,0xa3abae)}
 spjal([SU,.06],[7.5,.06]);spjal([8.05,.06],[9.1,.06]);spjal([9.1,.06],[9.1,6.4])
 bx(5.4,1.15,-.02,.3,.5,.08,0xf1f1ef);bx(SU+.3,.8,.06,.06,2.7,.06,STAL)
 platta(LU-1.5,9.1,.1,6.4,-.52,-.46,0x9d9a92)

 // den höga fackverksmasten på sitt elskåp, med strålkastare i toppen
 {const m=[8.3,5.1],TOP=25,b=h=>.44-.2*h/TOP
  bx(m[0],.35,m[1],1.05,1.7,1.05,0x8d9699)
  const hr=(h,i)=>[m[0]+(i&1?1:-1)*b(h),h,m[1]+(i&2?1:-1)*b(h)]
  for(let i=0;i<4;i++)stang(hr(1.2,i),hr(TOP,i),.06,0x8b9396)
  let k=0;for(let h=1.4;h<TOP-.9;h+=1.05,k++)for(const [p,q] of [[0,1],[1,3],[3,2],[2,0]])stang(hr(h,k&1?p:q),hr(h+1.05,k&1?q:p),.03,0x8b9396)
  bx(m[0],TOP+.1,m[1],.7,.08,.7,MORK);for(const [du,dv] of [[-.35,-.3],[.3,-.45]])bx(m[0]+du,TOP+.38,m[1]+dv,.4,.34,.5,0x23272b,.5,0,0)
  for(const h of [9,14,19])bx(m[0]-.1,h,m[1]-.6,.05,.05,.7,0x8b9396)
  stang([m[0]-.3,14.2,m[1]-.3],[5.65,13.4,1.6],.018,0x2b2f33)}

 // ------------------------------------------------------------ inredningen
 const duk=(w,h,rita)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');rita(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return {c,x,t}}
 const skiva=(w,h,m,u,y,v,ry,rx=0)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(u,y,-v);q.rotation.set(rx,ry,0,'YXZ');g.add(q);return q}
 // lampor i taket
 for(const [u,v] of [[1.6,4.3],[4.6,4.3],[5.2,1.7],[1.4,1.2]])lys(u,11.48,v,1.1,.04,.18,0xf4f8ff)
 for(const [h,u,v] of [[5.38,2.2,.2],[8.3,5.2,2.6],[8.3,2.4,4.4]])lys(u,h,v,h<6?1:.9,.05,h<6?.08:.16,0xfff1cf)
 // maskinrummet på mellanvåningen: elskåp, rör och en varningsskylt
 for(let i=0;i<4;i++){const u=.8+i*.95;bx(u,H1+.95,LV-.38,.88,1.9,.46,i%2?0x6f7b80:0x7c888d);bx(u,H1+.95,LV-.62,.8,1.8,.02,0x8d999d);bx(u+.3,H1+1,LV-.645,.04,.2,.03,0x22262a);for(let k=0;k<3;k++)lys(u-.25+k*.14,H1+1.68,LV-.635,.05,.05,.02,[0x47ff7a,0xffc23c,0xff4a3c][(i+k)%3])}
 for(const h of [H1+2.3,H1+2.5])stang([.2,h,LV-.25],[LU-.2,h,LV-.25],.09,h>8?0xc33:0x3a6ea5)
 {const s=duk(256,128,(x,w,h)=>{x.fillStyle='#ffd21c';x.fillRect(0,0,w,h);x.fillStyle='#111';x.font='900 40px Arial';x.textAlign='center';x.fillText('⚡ 15 000 V',w/2,55);x.font='700 24px Arial';x.fillText('LIVSFARA',w/2,98)});skiva(.7,.35,new T.MeshBasicMaterial({map:s.t}),2.7,H1+1.75,3.455,PI)}

 // panelerna: ritade knappar, mätare och etiketter. Lamporna är egna lådor som blinkar
 const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(42)
 const ORD=['BOM NORD','BOM SYD','KLAFF NORD','KLAFF SYD','LÅS 1','LÅS 2','SIGNAL VÄG','SIGNAL JVG','HYDRAUL','PUMP A','PUMP B','NÖDSTOPP','FARLED','LJUS','MISTLUR','VHF 68']
 function panel(w,h,bas){return duk(w,h,x=>{
  x.fillStyle=bas;x.fillRect(0,0,w,h);const f=128
  for(let j=0;j<h/f;j++)for(let i=0;i<w/f;i++){const X=i*f,Yy=j*f,k=floor(rnd()*4)
   x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=2;x.strokeRect(X+4,Yy+4,f-8,f-8);x.fillStyle='#f3f1e4';x.fillRect(X+14,Yy+10,f-28,17);x.fillStyle='#151515';x.font='700 13px Arial';x.textAlign='center';x.fillText(ORD[floor(rnd()*ORD.length)],X+f/2,Yy+23,f-32)
   if(k===0){x.fillStyle='#f7f5ea';x.beginPath();x.arc(X+64,Yy+76,36,0,7);x.fill();x.strokeStyle='#111';x.lineWidth=3;x.stroke();for(let q=0;q<=8;q++){const a=PI*.8+q*PI*1.4/8;x.beginPath();x.moveTo(X+64+cos(a)*26,Yy+76+sin(a)*26);x.lineTo(X+64+cos(a)*33,Yy+76+sin(a)*33);x.stroke()}const a=PI*(.9+rnd()*1.2);x.strokeStyle='#d0201a';x.lineWidth=4;x.beginPath();x.moveTo(X+64,Yy+76);x.lineTo(X+64+cos(a)*28,Yy+76+sin(a)*28);x.stroke()}
   else if(k===1)for(let r=0;r<3;r++)for(let c=0;c<4;c++){x.fillStyle=['#d8322a','#2f9e4b','#e6b31f','#dcdcd4','#3a6ea5'][floor(rnd()*5)];x.fillRect(X+16+c*25,Yy+36+r*28,19,21);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(X+16+c*25,Yy+36+r*28,19,5)}
   else if(k===2)for(let c=0;c<4;c++){x.fillStyle='#15181b';x.fillRect(X+22+c*24,Yy+38,8,72);x.fillStyle='#dfe3e4';x.fillRect(X+16+c*24,Yy+44+rnd()*50,20,11)}
   else{x.fillStyle='#06170c';x.fillRect(X+14,Yy+36,f-28,f-52);x.strokeStyle='#41ff7d';x.lineWidth=2;x.beginPath();for(let q=0;q<50;q++)x.lineTo(X+15+q*2,Yy+74+sin(q*.35+k)*14*sin(q*.09)+rnd()*4);x.stroke()}}})}
 const pan=(w,h,u,y,v,ry,rx,bas='#7f8d8c')=>skiva(w,h,new T.MeshLambertMaterial({map:panel(Math.round(w/.32)*128,max(1,Math.round(h/.32))*128,bas).t}),u,y,v,ry,rx)
 const LED=[],led=(u,h,v)=>LED.push([u,h,v])
 // stora pulpeten under skärmarna (östra väggen). ry = 0 i gruppen betyder att skivan vänder sig mot väster
 const SK=3.05                                                                  // skärmväggens mitt
 bx(SK,H2+.36,LV-.42,4.9,.72,.55,0x5d696c);bx(SK,H2+.74,LV-.5,5,.05,.72,0x2f3639)
 {const q=pan(4.8,.62,SK,H2+.92,LV-.5,0,-.95);q.position.y=H2+.9;for(let i=0;i<14;i++)led(SK-2.25+i*.346,H2+1.16,LV-.33)}
 for(const k of [-1,1]){const u=SK+k*1.85;bx(u,H2+1.95,LV-.24,1.05,1.75,.2,0x4b5659);pan(.96,1.6,u,H2+1.95,LV-.345,0,0,'#6d7a79');for(let i=0;i<5;i++)led(u-.36+i*.18,H2+2.77,LV-.35)}
 // pulpeten under fönstren mot vägen, med utsikt över bron
 bx(1.25,H2+.36,.42,2.1,.72,.5,0x5d696c);bx(1.25,H2+.74,.45,2.2,.05,.62,0x2f3639);pan(2.06,.5,1.25,H2+.9,.45,PI,-1.05);for(let i=0;i<7;i++)led(.35+i*.3,H2+1.08,.3)
 // skåp mot söder och norr
 bx(LU-.32,H2+1,3.6,.34,2,1.5,0x56625f);pan(1.4,1.9,LU-.5,H2+1.02,3.6,-PI/2,0,'#74807d');for(let i=0;i<6;i++)led(LU-.52,H2+2.05,3.05+i*.22)
 // stol, kaffekopp, radio och telefonlur
 {const u=3.05,v=3.98;bx(u,H2+.38,v,.46,.08,.46,0x20242a);bx(u,H2+.76,v-.24,.42,.7,.07,0x20242a);bx(u,H2+.2,v,.06,.32,.06,0x777d80);bx(u,H2+.05,v,.5,.05,.08,0x33383c);bx(u,H2+.05,v,.08,.05,.5,0x33383c)}
 bx(5.25,H2+.83,LV-.72,.09,.12,.09,0xf2f0ea);bx(5.25,H2+.885,LV-.72,.07,.012,.07,0x3a2010);bx(.95,H2+.84,LV-.72,.3,.13,.16,0x1c1f22);bx(.85,H2+1.05,LV-.72,.015,.36,.015,0x1c1f22);bx(2.05,H2+.83,.62,.09,.1,.09,0xc3352a)

 // de fyra kameraskärmarna: gamla tjock-tv i en hållare, 2 x 2
 const KAM=[{n:'KAM 1  ICA'},{n:'KAM 2  TÅGBRON'},{n:'KAM 3  STENSJÖPÄRLAN'},{n:'KAM 4  HUSVAGNEN',rec:true}]
 const SW=.96,SH=.68
 bx(SK,H2+1.92,LV-.2,2.5,1.75,.12,0x30373a)
 KAM.forEach((k,i)=>{
  const u=SK+(i%2?1:-1)*.56,h=H2+(i<2?2.31:1.52),v=LV-.36
  bx(u,h,v+.03,SW+.12,SH+.1,.26,0xb9b4a2);bx(u,h,v-.1,SW+.03,SH+.03,.02,0x111315)
  led(u+SW/2-.02,h-SH/2-.022,v-.105)
  k.rt=new T.WebGLRenderTarget(384,270,{samples:0});k.cam=new T.PerspectiveCamera(60,SW/SH,.1,2500)
  k.d=duk(512,360,()=>{});k.start=Date.now()-random()*4e6
  k.m=new T.ShaderMaterial({uniforms:{bild:{value:k.rt.texture},txt:{value:k.d.t},t:{value:0},nr:{value:i},rec:{value:k.rec?1:0},on:{value:0}},
   vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D bild,txt;uniform float t,nr,rec,on;varying vec2 p;
float r(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec2 c=p-.5;vec2 q=.5+c*(1.+dot(c,c)*.16);                       // buktigt glas
 float T=floor(t*18.),hopp=step(.985,r(vec2(floor(t*3.),nr)));    // ibland hoppar bilden till
 float y=fract(q.y+hopp*(.12+.2*r(vec2(T,nr))));
 float rad=floor(y*135.),stor=step(.93,r(vec2(floor(y*9.),floor(t*5.)+nr*7.)));
 float x=q.x+(r(vec2(rad,T+nr))-.5)*(.004+.05*stor*hopp+.012*stor)+.004*sin(y*30.+t*4.);
 vec3 f=vec3(texture2D(bild,vec2(x+.004,y)).r,texture2D(bild,vec2(x,y)).g,texture2D(bild,vec2(x-.004,y)).b);
 float g=dot(f,vec3(.3,.59,.11));
 f=mix(vec3(g)*vec3(.82,1.06,.93),f,rec>.5?.75:.55);f=max((f-.3)*(rec>.5?1.15:1.55)+.27,0.);
 f+=(r(vec2(floor(q.x*256.),rad)+fract(t*7.13))-.5)*.085;           // brus
 float band=fract(q.y+t*.11+nr*.3);f+=.09*smoothstep(.12,0.,abs(band-.5));   // ljus rand som rullar
 vec4 o=texture2D(txt,q);f=mix(f,o.rgb,o.a);
 f*=.8+.2*sin(q.y*3.14159*170.);                                  // linjer
 f*=.93+.07*sin(t*37.+nr)+.05*step(.97,r(vec2(T,nr+3.)));          // flimmer
 f*=1.-dot(c,c)*1.15;
 f=mix(vec3(r(vec2(floor(p.x*200.),floor(p.y*140.))+fract(t*3.7)))*.35,f,on);
 if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)f=vec3(0.);
 gl_FragColor=vec4(f,1.);
 #include <colorspace_fragment>
}`})
  k.mesh=skiva(SW,SH,k.m,u,h,v-.115,0);k.sag=0})
 // blinkande lampor
 const ledM=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffffff}),LED.length);LED.forEach(([u,h,v],i)=>{o.position.set(u,h,-v);o.rotation.set(0,0,0);o.scale.setScalar(.035);o.updateMatrix();ledM.setMatrixAt(i,o.matrix);ledM.setColorAt(i,col.set(0))});ledM.frustumCulled=false;g.add(ledM)
 samla(L,new T.MeshLambertMaterial(),true);samla(E,new T.MeshBasicMaterial(),false)
 G={T,g,RUTOR,cube,glas,KAM,ddorr,bdorr,ledM,LED,col,t:0,ledT:0}
 // vart kamerorna är riktade
 const rikta=(k,p,m,fov)=>{k.cam.position.set(...p);k.cam.lookAt(...m);k.cam.fov=fov;k.cam.updateProjectionMatrix()}
 const B=(s,r,y)=>{const [x,z]=at(s,r);return [x,Y+y,z]}
 rikta(KAM[0],[42,Y+6,-172],B(108,4,3),31)
 rikta(KAM[1],B(66,-40,6),B(112,-11,2.5),46)
 rikta(KAM[2],B(160,32,9),B(98,8,3.5),44)
 if(pol?.kam)rikta(KAM[3],pol.kam,[pol.x,pol.y+.95,pol.z],74)
}

// ------------------------------------------------------------ varje bildruta (från PL.frame i platser.js)
function frame(P,dt){
 const [u,v]=lokal(P.x,P.z)
 if(!P.park||P.swim)inne=false
 else if(!inne)inne=v>=0&&u>=2.2&&u<=3&&v<.6&&yta(u,v,0)!=null&&abs(u-2.6)<.4
 else if(yta(u,v,nu)==null)inne=false
 if(inne)nu=yta(u,v,nu)??0;else nu=0
 if(lampa)lampa[1]=Y+(nu>H2-1?H2+2.7:nu>4?H1+2.4:3.2)
 if(!G)return
 const nara=(a,b,h)=>[[P.x,P.z,P.park?(inne?nu:0):9],...(globalThis.KVM?.spots||[]).map(q=>[q[0],q[1],h])].some(([x,z,y])=>{const [p,q]=lokal(x,z);return hypot(p-a,q-b)<1.9&&abs(y-h)<1.5})
 for(const [d,n] of [[G.ddorr,nara(2.6,0,0)],[G.bdorr,nara(6.1,.6,H2)]]){d.open+=((n?1:0)-d.open)*min(1,dt*6);d.q.rotation.y=d.ry0+d.sv*d.open}
}
// Kamerabilderna: bara när man är uppe i kontrollrummet, en kamera i taget (ca 8 bilder/s var, hackigt som gammal övervakning)
let kNr=0,kT=0,klocka=0,forra=0
function bilder(ren,scene,PL){
 if(!G||!inne||nu<H2-.4||!ren.setRenderTarget||!ren.getRenderTarget)return
 const T=performance.now()/1000,dt=min(.1,T-forra);forra=T;G.t+=dt;kT+=dt;klocka-=dt;G.ledT-=dt
 for(const k of G.KAM)k.m.uniforms.t.value=G.t%600
 if(G.ledT<0){G.ledT=.22;const F=[0x3cff6a,0x3cff6a,0xffb52b,0xff3b2b,0x6ac8ff];G.LED.forEach((_,i)=>{if(random()<.3)G.ledM.setColorAt(i,G.col.set(random()<.35?0x20261f:F[i*7%5]))});G.ledM.instanceColor.needsUpdate=true}
 if(klocka<0){klocka=.5;for(const k of G.KAM)text(k)}
 if(kT<.032)return
 kT=0
 const k=G.KAM[kNr=(kNr+1)%4],sk=ren.shadowMap.autoUpdate,rt=ren.getRenderTarget(),L=PL.lamp;let sp=null
 if(k.rec){
  if(!POL?.kam)return
  // dansaren rör sig annars bara när man är i närheten, och husvagnens lampa är spelets enda flyttbara lampa
  PL.dancer?.step(min(.2,k.sist?T-k.sist:.03));k.sist=T
  if(L){sp=[L.position.clone(),L.color.getHex(),L.intensity];L.position.set(POL.x+.2,POL.y+1.8,POL.z);L.color.setHex(0xffc4a0);L.intensity=9}
 }
 for(const q of G.KAM)q.mesh.visible=false
 ren.shadowMap.autoUpdate=false;const dis=scene.fog?.density;if(dis!=null)scene.fog.density=dis*.25   // kamerorna ser längre genom diset
 try{ren.setRenderTarget(k.rt);ren.clear();ren.render(scene,k.cam)}finally{
  if(dis!=null)scene.fog.density=dis;ren.setRenderTarget(rt);ren.shadowMap.autoUpdate=sk;for(const q of G.KAM)q.mesh.visible=true
  if(sp){L.position.copy(sp[0]);L.color.setHex(sp[1]);L.intensity=sp[2]}}
 k.m.uniforms.on.value=1
}
const tva=n=>String(floor(n)).padStart(2,'0')
function text(k){
 const x=k.d.x,w=512,h=360,d=new Date();x.clearRect(0,0,w,h)
 x.font='700 25px Consolas,monospace';x.textBaseline='middle';x.lineJoin='round'
 const s=(t,X,Yy,c='#f4fff4',al='left')=>{x.textAlign=al;x.strokeStyle='rgba(0,0,0,.75)';x.lineWidth=5;x.strokeText(t,X,Yy);x.fillStyle=c;x.fillText(t,X,Yy)}
 if(k.rec){
  // som sökaren i en videokamera: hörn, kryss, REC med blinkande prick, speltid och batteri
  const q=floor((Date.now()-k.start)/1000);x.strokeStyle='#fff';x.lineWidth=4
  for(const [a,b,i,j] of [[62,66,1,1],[450,66,-1,1],[62,294,1,-1],[450,294,-1,-1]]){x.beginPath();x.moveTo(a+i*40,b);x.lineTo(a,b);x.lineTo(a,b+j*32);x.stroke()}
  x.lineWidth=2;x.beginPath();x.moveTo(244,180);x.lineTo(268,180);x.moveTo(256,168);x.lineTo(256,192);x.stroke()
  if(floor(Date.now()/500)%2){x.fillStyle='#ff2020';x.beginPath();x.arc(48,38,12,0,7);x.fill()}
  x.font='900 32px Consolas,monospace';s('REC',70,39,'#ff3a3a');x.font='700 25px Consolas,monospace'
  s(tva(q/3600)+':'+tva(q/60%60)+':'+tva(q%60),400,39,'#fff','right');x.strokeStyle='#fff';x.lineWidth=3;x.strokeRect(424,27,42,22);x.fillStyle='#fff';x.fillRect(466,33,5,10);x.fillStyle='#8dff6a';x.fillRect(428,31,18,14)
  s(k.n,36,326)
 }else s(k.n,36,36)
 s((k.rec?'':d.toISOString().slice(0,10)+' ')+tva(d.getHours())+':'+tva(d.getMinutes())+':'+tva(d.getSeconds()),476,k.rec?326:326,'#f4fff4','right')
 k.d.t.needsUpdate=true
}
// Isak: den vänstra rutan mot norr går att öppna utåt (0 = stängd, 1 = öppen). Används i gooner.js
function fonster(k){
 if(!G||!k&&!G.sash)return
 if(!G.sash){const {T,g,cube,glas}=G,s=G.sash=new T.Group();s.position.set(-.05,10.215,-3.42);g.add(s);const vit=new T.MeshLambertMaterial({color:0xe9ebea}),b=(y,z,h,d,m,t=.06)=>{const q=new T.Mesh(cube,m);q.position.set(0,y,z);q.scale.set(t,h,d);s.add(q)}
  b(.43,.79,.07,1.58,vit);b(-.43,.79,.07,1.58,vit);b(0,.035,.93,.07,vit);b(0,1.545,.93,.07,vit);b(0,.79,.8,1.45,glas,.02);const q=new T.Mesh(cube,new T.MeshLambertMaterial({color:0x2b2f33}));q.position.set(.06,0,1.53);q.scale.set(.05,.16,.03);s.add(q)}
 G.RUTOR[0].visible=!k;G.sash.visible=!!k;G.sash.rotation.y=-1.9*k}
export const TORN=globalThis.TORN={plats,bygg,walk,gang,inomhus,frame,bilder,lokal,varld,kam:()=>G?.KAM,upp(){inne=true;nu=H2},fonster,nu:()=>inne?nu:null}
