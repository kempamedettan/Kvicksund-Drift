// Oskar: sjögången. Vågorna styrs av vädret och är desamma för grafikkortet (natur.js), båtarna och den som simmar.
// Så här fungerar det: sjön har 16 vågor med fasta längder och riktningar. Vinden (vader.js) bestämmer hur mycket kraft var och en ska ha:
// svag vind ger bara små vågor, hård vind ger långa och höga, och de som går med vinden får mest. Kraften ändras långsamt, korta vågor
// snabbt och långa sakta, så sjön växer upp när det blåser och det ligger kvar dyning efteråt. Vågornas fas rörs aldrig, därför hoppar
// inget när vinden vrider. Klockan är rummets, så att alla ser samma våg på samma plats.
// Lä: en karta runt kameran räknar hur långt vinden har blåst över öppet vatten. Bakom land är det lugnare.
export const VARV=600,N=16,RUTA=10,SIDA=96          // varvet i sekunder, antal vågor, läkartans ruta i meter och antal rutor
const {sin,cos,sqrt,exp,log,min,max,abs,floor,round,PI,atan}=Math,klam=(v,a,b)=>min(b,max(a,v)),mjuk=(a,b,v)=>{v=klam((v-a)/(b-a),0,1);return v*v*(3-2*v)}
// [riktning x, riktning z, vågtal, varv på VARV sekunder, våglängd, vinkel, fas]
export const BANK=[15,22,34,52].flatMap((l,i)=>[0,1,2,3].map(j=>{const w=j*PI/2+i*PI/8+.2,k=2*PI/l;return [cos(w),sin(w),k,round(.8*sqrt(9.81*k)*VARV/2/PI),l,w,(i*4+j)*2.4]}))
export const SLUT=[110,205]                          // här tonar vågorna bort på långt håll (rutnätet i natur.js tar slut)

const S={amp:new Float32Array(N),hs:0,vind:0,rikt:.35,tid:0,snabb:4,x:0,z:0,skrov:[],pa:false,version:0,
 karta:{x:1e9,z:1e9,nu:new Uint8Array(SIDA*SIDA).fill(255),mal:null,rikt:9}}
globalThis.KVSJO=S
const vikt=new Float32Array(N)
// hur höga vågorna ska bli (från dal till topp ungefär) vid vinden v, 0-1 där 1 är 22 m/s
export const hojdVid=v=>v<.02?0:2.5*v**1.5

S.tick=(dt,vind,rikt,x,z)=>{
 S.tid=(globalThis.KVM?.now?.()??Date.now())/1000%VARV;S.x=x;S.z=z;S.vind=vind;S.rikt=rikt;dt=min(.1,dt)
 const topp=11+15*vind,h=hojdVid(vind);let sum=0
 for(let i=0;i<N;i++){const b=BANK[i],c=cos(b[5]-rikt);sum+=vikt[i]=(c>0?c*c:0)*exp(-((log(b[4]/topp)/.55)**2))+1e-6}
 let e=0;const snabb=S.snabb>0;S.snabb-=dt
 for(let i=0;i<N;i++){const mal=h/4*sqrt(2*vikt[i]/sum),l=BANK[i][4],tau=snabb?.4:mal>S.amp[i]?5+l*.25:8+l*.6   // långa vågor växer och dör långsamt
  S.amp[i]+=(mal-S.amp[i])*(1-exp(-dt/tau));e+=S.amp[i]**2/2}
 S.hs=4*sqrt(e);lakarta(dt,x,z,rikt);svalla(dt,x,z)}

// ---------------------------------------------------------------- lä
const vatten=new Map()
export const vat=(i,j)=>{const k=i*65536+j;let v=vatten.get(k);if(v===undefined){if(vatten.size>2e5)vatten.clear();vatten.set(k,v=globalThis.KVSTRAND.vat((i+.5)*RUTA,(j+.5)*RUTA)?1:0)}return v}
let jobb=null
function* rakna(i0,j0,rikt){   // högst 1,5 ms per bildruta, så att det inte hackar
 const ut=new Uint8Array(SIDA*SIDA),ra=new Float32Array(SIDA*SIDA),stralar=[-.45,0,.45].map(a=>[-cos(rikt+a),-sin(rikt+a)])
 for(let j=0;j<SIDA;j++){for(let i=0;i<SIDA;i++){const I=i0+i,J=j0+j;let v=0
   if(vat(I,J)){for(const [a,b] of stralar){let n=1;while(n<18&&vat(floor(I+.5+a*n),floor(J+.5+b*n)))n++;v+=mjuk(1,17,n)}
    let land=0;for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++)land+=1-vat(I+q,J+r)
    v=(.4+.6*v/3)*(1-.45*min(1,land/8))}
   ra[j*SIDA+i]=v;if(i%8===7)yield}}
 for(let j=0;j<SIDA;j++)for(let i=0;i<SIDA;i++){let s=0,n=0;for(let q=max(0,j-1);q<=min(SIDA-1,j+1);q++)for(let r=max(0,i-1);r<=min(SIDA-1,i+1);r++){s+=ra[q*SIDA+r];n++}ut[j*SIDA+i]=round(255*s/n)}
 return ut}
function lakarta(dt,x,z,rikt){
 const K=S.karta;if(!globalThis.KVSTRAND)return
 const flytt=max(abs(x-K.x),abs(z-K.z))>90,langt=max(abs(x-K.x),abs(z-K.z))>200
 if(!jobb&&(flytt||abs(sin((rikt-K.rikt)/2))>.05)){const i=round(x/RUTA)-SIDA/2,j=round(z/RUTA)-SIDA/2;jobb={i,j,rikt,g:rakna(i,j,rikt)}}
 if(jobb){let r;const t=performance.now();do r=jobb.g.next();while(!r.done&&(langt||performance.now()-t<1.5))
  if(r.done){const x0=(jobb.i+SIDA/2)*RUTA,z0=(jobb.j+SIDA/2)*RUTA,di=round((x0-K.x)/RUTA),dj=round((z0-K.z)/RUTA)
   // kartan flyttas: samma plats behåller sitt värde och glider sedan mot det nya
   const ny=r.value.slice();for(let b=0;b<SIDA;b++)for(let a=0;a<SIDA;a++){const p=a+di,q=b+dj;if(p>=0&&q>=0&&p<SIDA&&q<SIDA)ny[b*SIDA+a]=K.nu[q*SIDA+p]}
   K.nu.set(ny);K.mal=r.value;K.x=x0;K.z=z0;K.rikt=jobb.rikt;K.steg=0;S.version++;jobb=null}}
 if(K.mal&&(K.steg=(K.steg||0)+dt)>.05){K.steg=0;let kvar=false;for(let i=0;i<K.nu.length;i++){const d=K.mal[i]-K.nu[i];if(d){K.nu[i]+=d>0?min(6,d):max(-6,d);kvar=true}}S.version++;if(!kvar)K.mal=null}}
// hur mycket av vågorna som når hit, 0-1. Samma uträkning som grafikkortet gör med kartan
S.la=(x,z)=>{const K=S.karta,u=(x-K.x)/RUTA+SIDA/2-.5,v=(z-K.z)/RUTA+SIDA/2-.5
 const i=klam(floor(u),0,SIDA-2),j=klam(floor(v),0,SIDA-2),a=klam(u-i,0,1),b=klam(v-j,0,1),q=j*SIDA+i,n=K.nu
 return ((n[q]*(1-a)+n[q+1]*a)*(1-b)+(n[q+SIDA]*(1-a)+n[q+SIDA+1]*a)*b)/255}

// ---------------------------------------------------------------- svallet efter båtar
// En ruta vatten runt kameran räknas som riktigt vatten: båtarna trycker undan det med fören, vågorna breder ut sig i ett V, går vidare
// när båten har åkt, dör mot land och lyfter det som flyter. Varje ställe båten passerar får en våg, en dal och två mindre till.
// Hur höga de blir beror på bredden och farten, så Coral Ivory (12 m bred) gör mycket större än en eka.
export const SVN=192,SVR=2                             // rutor och meter per ruta
const FART=3,KN=SVN*SVN,V={h:new Float32Array(KN),v:new Float32Array(KN),land:new Float32Array(KN),x:1e9,z:1e9,ko:[],tid:0,nasta:0,vaken:false,version:0}
S.svall=V
const landat=(x,z)=>{const u=x/RUTA-.5,w=z/RUTA-.5,i=floor(u),j=floor(w),a=u-i,b=w-j
 return 1-((vat(i,j)*(1-a)+vat(i+1,j)*a)*(1-b)+(vat(i,j+1)*(1-a)+vat(i+1,j+1)*a)*b)}
function flyttaSvall(x,z){   // rutan följer kameran, och vattnet ligger kvar där det är
 const di=round((x-V.x)/SVR),dj=round((z-V.z)/SVR),h=V.h.slice(),v=V.v.slice(),l=V.land.slice();V.x=x;V.z=z
 for(let j=0;j<SVN;j++)for(let i=0;i<SVN;i++){const q=j*SVN+i,a=i+di,b=j+dj
  if(a>=0&&b>=0&&a<SVN&&b<SVN){const p=b*SVN+a;V.h[q]=h[p];V.v[q]=v[p];V.land[q]=l[p]}
  else{V.h[q]=V.v[q]=0;V.land[q]=landat(x+(i+.5-SVN/2)*SVR,z+(j+.5-SVN/2)*SVR)}}
 V.version++}
function knuff(x,z,r,k){const u=(x-V.x)/SVR+SVN/2-.5,w=(z-V.z)/SVR+SVN/2-.5,n=r*2.6/SVR,s=SVR*SVR/(2*r*r)
 for(let j=max(1,floor(w-n));j<=min(SVN-2,w+n+1);j++)for(let i=max(1,floor(u-n));i<=min(SVN-2,u+n+1);i++)V.v[j*SVN+i]+=k*exp(-s*((i-u)**2+(j-w)**2))}
// hur högt svall en båt gör
export const svallHojd=(bredd,fart)=>min(1.5,.17*bredd)*mjuk(.8,6.5,fart)
function svalla(dt,x,z){
 if(!globalThis.KVSTRAND)return
 const K=globalThis.KVS;if(K?.active){const p=K.pose();S.bat(p.x,p.z,p.a,86,12,K.v)}   // Coral Ivory
 V.tid+=dt
 if(V.tid>=V.nasta){const d=min(.2,V.tid-V.nasta+1/15);V.nasta=V.tid+1/15
  for(const [bx,bz,c,s,l,w,fart] of S.skrov){const f=abs(fart),A=svallHojd(w*2,f);if(A<.02)continue
   const r=max(2.2,w*.7),t=r*2.2/FART,k=A*f*FART/(r*r)*.58*d,e=fart<0?-1:1
   for(const [u,del] of l>20?[[.82,1],[-.8,.6]]:[[.6,1]]){const px=bx+c*l*u*e,pz=bz+s*l*u*e;if(max(abs(px-x),abs(pz-z))>SVN*SVR/2-40)continue
    ;[1,-1.3,.75,-.45].forEach((g,i)=>V.ko.push([V.tid+i*t,px,pz,r,k*g*del]))}
   V.vaken=true}}
 if(!V.vaken)return
 if(max(abs(x-V.x),abs(z-V.z))>16)flyttaSvall(round(x/16)*16,round(z/16)*16)
 if(V.ko.length){const kvar=[];for(const q of V.ko)q[0]<=V.tid?knuff(q[1],q[2],q[3],q[4]):kvar.push(q);V.ko=kvar}
 const h=V.h,v=V.v,l=V.land,k=FART*FART/SVR/SVR*dt;let storst=0
 for(let j=1;j<SVN-1;j++){const kj=max(0,12-min(j,SVN-1-j))
  for(let i=1;i<SVN-1;i++){const q=j*SVN+i,kant=max(kj,12-min(i,SVN-1-i)),br=.05+l[q]*5+kant*kant*.02
   const n=(v[q]+k*(h[q-1]+h[q+1]+h[q-SVN]+h[q+SVN]-4*h[q]))/(1+br*dt);if(br>.06)h[q]*=1-min(.5,br*.5*dt);v[q]=n<1e-5&&n>-1e-5?0:n}}   // pyttesmå tal är väldigt långsamma att räkna med
 for(let q=0;q<KN;q++){let a=(h[q]+v[q]*dt)*(1-.015*dt);if(a<1e-6&&a>-1e-6)a=0;h[q]=a;if(a>storst)storst=a}
 V.version++;V.storst=storst;if(storst<.004&&!V.ko.length){h.fill(0);v.fill(0);V.vaken=false}}
S.svallVid=(x,z)=>{if(!V.vaken)return 0;const u=(x-V.x)/SVR+SVN/2-.5,w=(z-V.z)/SVR+SVN/2-.5,i=floor(u),j=floor(w);if(i<0||j<0||i>SVN-2||j>SVN-2)return 0
 const a=u-i,b=w-j,q=j*SVN+i,h=V.h;return (h[q]*(1-a)+h[q+1]*a)*(1-b)+(h[q+SVN]*(1-a)+h[q+SVN+1]*a)*b}

// ---------------------------------------------------------------- höjden, och hur något flyter
S.hojd=(x,z)=>{if(!S.pa)return 0
 const n=1-mjuk(SLUT[0],SLUT[1],Math.hypot(x-S.x,z-S.z)),sv=n*S.svallVid(x,z);if(S.hs<.004)return sv
 const k=n*S.la(x,z);if(k<=0)return sv
 let y=0;for(let i=0;i<N;i++){const a=S.amp[i];if(a<.0008)continue;const b=BANK[i];y+=a*sin((b[0]*x+b[1]*z)*b[2]-b[3]*2*PI/VARV*S.tid+b[6])}
 return y*k+sv}
// En båt på (x,z) med fören åt a, längd L och bredd W. Vågen mäts under för, akter och båda sidorna, så båten går upp och ner och
// lutar med vågens form. stamp > 0 = fören upp, rull = lutningen runt längdaxeln (rotation.x i båtarnas grupper).
S.flyt=(x,z,a,L,W,ut={})=>{const c=cos(a),s=sin(a),l=L*.36,w=W*.42
 const f=S.hojd(x+c*l,z+s*l),b=S.hojd(x-c*l,z-s*l),h=S.hojd(x-s*w,z+c*w),v=S.hojd(x+s*w,z-c*w),m=(f+b+h+v)/4
 ut.y=m+.3*(max(f,b,h,v)-m);ut.stamp=atan((f-b)/(2*l))*.92;ut.rull=-atan((h-v)/(2*w))*.7;return ut}
// Oskar 0.204: en båt med tyngd. Vattnet kan bara trycka uppåt, aldrig hålla fast. Går vågen ner fortare än båten hinner falla lättar
// den från toppen, flyger och slår i igen. o är båtens minne: {y,vy,stamp,rull, luft: sekunder i luften, small: hur hårt den slog i nyss}
const G=8.6,FJ=95,DM=10,FL={},FL2={}
// Oskar 0.206: sanden bär båten. Är botten högre än kölen lyfts skrovet och lutar som marken. grund: 0 = flyter, 1 = hela tyngden på land
S.grund=(q,x,z,a,L,W)=>{q.grund=0;const M=globalThis.KVSTRAND?.mark;if(!M)return q
 const c=cos(a),s=sin(a),l=L*.36,w=W*.35,k=L>5?.33:.22,t=Math.tan(q.stamp)*l,F=M(x+c*l,z+s*l)+k,B=M(x-c*l,z-s*l)+k,m=M(x,z)+k,wf=q.y+t,wb=q.y-t
 if(F<=wf&&B<=wb&&m<=q.y)return q
 const hf=max(wf,F),hb=max(wb,B),y=max((hf+hb)/2,m);q.grund=klam((y-q.y)/.32,0,1);q.y=y
 q.stamp=atan((hf-hb)/(2*l));q.rull+=(-atan((M(x-s*w,z+c*w)-M(x+s*w,z-c*w))/(2*w))*.8-q.rull)*q.grund
 return q}
// farten efter att skrovet har skrapat i sanden
S.skrap=(v,g,dt)=>g>.04?Math.sign(v)*max(0,abs(v)-(4+1.1*abs(v))*g*dt):v
S.hopp=(o,x,z,a,L,W,v,dt)=>{
 if(!(dt>0))return o
 const q=S.grund(S.flyt(x,z,a,L,W,FL),x,z,a,L,W),e=.04,t0=S.tid;S.tid+=e;const q2=S.flyt(x+cos(a)*v*e,z+sin(a)*v*e,a,L,W,FL2);S.tid=t0;S.grund(q2,x+cos(a)*v*e,z+sin(a)*v*e,a,L,W);const g=max(q.grund,q2.grund)
 const hv=klam((q2.y-q.y)/e,-9,5.6-4*g)   // hur fort vattnet under båten stiger
 if(!o||abs(o.y-q.y)>5||abs(x-o.x)+abs(z-o.z)>12)o={y:q.y,vy:hv,stamp:q.stamp,rull:q.rull,luft:0,small:0}
 o.x=x;o.z=z;o.small=0;o.grund=q.grund;dt=min(dt,.15);const n=max(1,round(dt/.008)),d=dt/n
 for(let i=1;i<=n;i++){const h=q.y-hv*(dt-i*d),djup=h-o.y+G/FJ,lyft=djup>0?max(0,FJ*djup+DM*(hv-o.vy)):0
  if(djup>0&&o.luft>.12){o.small=max(o.small,hv-o.vy);o.luft=0}
  else if(o.y-h>.14)o.luft+=d;else if(djup>0)o.luft=0
  o.vy=klam(o.vy+(lyft-G)*d,-14,5.8-4*g);o.y=max(h-.45*(1-q.grund),o.y+o.vy*d)}
 if(o.luft>.05){const k=1-exp(-dt*1.6);o.stamp+=(klam(atan(o.vy/max(5,abs(v)))*.8+.04,-.3,.4)*(v<0?-1:1)-o.stamp)*k;o.rull+=(0-o.rull)*k*.5}
 else{const k=1-exp(-dt*10);o.stamp+=(q.stamp-o.stamp)*k;o.rull+=(q.rull-o.rull)*k}
 if(o.small>1.6&&q.grund>.3)globalThis.KVBAT?.plums(x,z,o.small);else if(o.small>1.6&&S.pa)S.landa(x,z,a,L,W,o.small)
 return o}
// nedslaget: en ring på vattnet, stänk (life.js) och en smäll (batar.js)
S.landa=(x,z,a,L,W,k)=>{if(max(abs(x-S.x),abs(z-S.z))>SVN*SVR/2-40)return
 const r=max(2.2,W*.8);V.ko.push([V.tid,x,z,r,-.12*k],[V.tid+.3,x,z,r,.13*k]);V.vaken=true
 globalThis.KVskvatt?.(x,z,a,L,W,k);globalThis.KVBAT?.plums(x,z,k)}
S.gung=()=>S.pa?min(1,.06+S.hs*4):1   // hur mycket båtarnas egna små gungningar ska synas: nästan inget när det är stilla
// skrov som ritas den här bildrutan: natur.js gör skum och svall runt dem
S.skrov.max=8
S.bat=(x,z,a,L,W,v)=>{if(S.pa&&Math.hypot(x-S.x,z-S.z)<170+L*.6)S.skrov.push([x,z,cos(a),sin(a),L/2,W/2,v])}
