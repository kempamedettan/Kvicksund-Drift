// William 0.169: tjänstebilarna. Tre taxibilar (rostig sedan, svart Londontaxi, silvrig lyxbil) och två dragbilar (rostig, vanlig).
// Den tredje dragbilen är Kevins Berglundsbil (bergRig i world.js) utan släp.
// Nosen pekar mot −z, höger är +x, marken är y = 0. En kaross är ett antal tvärsnitt (halva profilen) som binds ihop mjukt.
import * as T from './three.js'
import {Bygg} from './trafikbilar.js'
const {PI,sin,cos,min,max,abs,sqrt,hypot}=Math
// numren på bilarna (samma tanke som Kevins 4997 för Berglunds): de lånas, lämnas och syns online som trafikbilar
export const TAXINR=[4991,4992,4993],LASTNR=[4994,4995,4996]
export const TJANST={   // samma ordning som vehicles i garage.js: namn, text, acc, toppfart, grepp ... längd, höjd, bredd (gånger 2,13 / 1,4 / 0,95)
 4991:['Rosttaxin','Taxi · hänger ihop med tejp',7.2,132,.92,.7,1.12,1.02,1.04,1.04,.96],
 4992:['Londontaxin','Taxi · svart och rymlig',9.4,162,1.02,.5,.92,1.1,1.06,1.3,1.0],
 4993:['Silvertaxin','Taxi · lyxbil, 265 km/h',19,265,1.08,1.0,1.02,.8,1.09,.94,1.03],
 4994:['Rostlastbilen','Dragbil · gammal och trött',4.9,74,1.0,.3,.55,1.25,1.44,2.0,1.3],
 4995:['Åkeribilen','Dragbil · vanlig och pålitlig',6.4,90,1.05,.3,.55,1.25,1.44,2.35,1.3],
 4996:['Berglundsbilen','Dragbil · stark och fin',8.2,104,1.1,.3,.58,1.2,1.44,2.6,1.3]}
const ljud={   // motorljuden (KVmotor i game.js)
 4991:{cyl:4,idle:720,red:5000,half:.55,sub:.3,lope:.75,drive:3.1,tone:260,toneRpm:.12,ex:.19,clat:.09,vol:.11,pops:true},
 4992:{cyl:4,idle:690,red:3900,half:.22,sub:.4,lope:.12,drive:1.6,tone:180,toneRpm:.09,ex:.06,clat:.2,vol:.11,pops:false},
 4993:{cyl:8,idle:760,red:7000,half:.45,sub:.6,lope:.4,drive:2.7,tone:280,toneRpm:.15,ex:.17,clat:0,vol:.13,pops:true},
 4994:{cyl:6,idle:560,red:2300,half:.65,sub:.6,lope:.5,drive:2.4,tone:150,toneRpm:.08,ex:.17,clat:.3,vol:.14,pops:false},
 4995:{cyl:6,idle:600,red:2600,half:.45,sub:.7,lope:.18,drive:1.6,tone:140,toneRpm:.08,ex:.09,clat:.2,vol:.14,pops:false},
 4996:{cyl:8,idle:580,red:2500,half:.6,sub:.85,lope:.3,drive:1.9,tone:165,toneRpm:.1,ex:.13,clat:.12,vol:.15,pops:false}}
// nivåerna: vilka uppdrag man har klarat. Taxi: 10 uppdrag per nivå, lastbil: 5. En bil går att ta ut i garaget när man är på dess
// nivå och har klarat minst ett uppdrag i tjänsten.
const klart={taxi:[],last:[]};try{const s=JSON.parse(localStorage.getItem('kvd.tj')||'{}');for(const k in klart)if(Array.isArray(s[k]))klart[k]=s[k].filter(v=>typeof v==='string').slice(0,60)}catch{}
const STEG={taxi:10,last:5},lista={taxi:TAXINR,last:LASTNR}
const niva=k=>min(3,1+(klart[k].length/STEG[k]|0)),typ=id=>id>=4994?'last':'taxi'
globalThis.KVTJANST={taxi:TAXINR,last:LASTNR,spec:TJANST,ljud,STEG,klart,niva,typ,ar:id=>id>=4991&&id<=4996,lastbil:id=>id>=4994&&id<=4996,
 nivaFor:id=>lista[typ(id)].indexOf(id)+1,
 oppen:id=>{const k=typ(id);return klart[k].length>0&&niva(k)>=lista[k].indexOf(id)+1},   // får man ta ut den i garaget?
 krav:id=>{const k=typ(id),n=lista[k].indexOf(id),q=max(1,n*STEG[k]);return 'Klara '+q+(k==='taxi'?' taxiuppdrag':' lastbilsuppdrag')+' ('+min(q,klart[k].length)+' av '+q+')'},
 lagg(k,id){if(klart[k].includes(id))return false;klart[k].push(id);try{localStorage.setItem('kvd.tj',JSON.stringify(klart))}catch{};return true},
 // kör jag något som kan dra släpet? (tjänstens dragbilar eller lastbilen i garaget)
 drar(){const P=globalThis.KVPLAYER;return !!P&&(P.loan?!P.loan.ride&&P.loan.id>=4994&&P.loan.id<=4996:P.model===8&&!P.small)}}

// ---------------------------------------------------------------- material och verktyg
const LACK=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:85,specular:0x4a4f55})
const ROSTLACK=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:16,specular:0x1d1a17})
const MATT=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const KROM=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:120,specular:0xb8c2ca})
const RUTA=new T.MeshPhongMaterial({color:0x1a2b34,transparent:true,opacity:.42,side:T.DoubleSide,shininess:110,specular:0xb0c4d0,depthWrite:false})
const LYS=new T.MeshBasicMaterial({vertexColors:true})
const RUB=0x141519,DARK=0x1a1d22,PLAST=0x24272d,CHR=0xd2d8dd
// mjuka normaler, men skarpa kanter där ytorna möts i mer än ~38 grader
function mjuk(b,grad=38){
 const p=b.p,n=p.length/9,N=new Float32Array(n*3),K=new Map(),lim=cos(grad*PI/180),ut=new Float32Array(p.length)
 const key=i=>Math.round(p[i]*500)+','+Math.round(p[i+1]*500)+','+Math.round(p[i+2]*500)
 for(let f=0;f<n;f++){const i=f*9,ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2]
  N[f*3]=ay*bz-az*by;N[f*3+1]=az*bx-ax*bz;N[f*3+2]=ax*by-ay*bx
  for(let k=0;k<3;k++){const q=key(i+k*3);let l=K.get(q);if(!l)K.set(q,l=[]);l.push(f)}}
 for(let f=0;f<n;f++){const a=N[f*3],c=N[f*3+1],d=N[f*3+2],l=hypot(a,c,d)||1
  for(let k=0;k<3;k++){let x=0,y=0,z=0;for(const g of K.get(key(f*9+k*3))){const u=N[g*3],v=N[g*3+1],w=N[g*3+2],m=hypot(u,v,w)||1;if((u*a+v*c+w*d)/(m*l)>lim){x+=u;y+=v;z+=w}}
   const m=hypot(x,y,z)||1;ut[f*9+k*3]=x/m;ut[f*9+k*3+1]=y/m;ut[f*9+k*3+2]=z/m}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setAttribute('normal',new T.BufferAttribute(ut,3));g.computeBoundingSphere();return g}
const nat=(g,mat,parent,skugga=true)=>{const m=new T.Mesh(g,mat);m.castShadow=skugga;m.receiveShadow=true;parent.add(m);return m}
const cache=new Map(),spara=(k,f)=>{let g=cache.get(k);if(!g)cache.set(k,g=f());return g}
const C=new T.Color(),D=new T.Color(),blanda=(a,b,k)=>C.set(a).lerp(D.set(b),k).getHex()
const slump=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
function brus(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=x-X,v=y-Y,w=z-Z,s=t=>t*t*(3-2*t);let r=0
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)r+=slump(X+i,Y+j,Z+k)*(i?s(u):1-s(u))*(j?s(v):1-s(v))*(k?s(w):1-s(w));return r}
// mjuk kurva genom punkter som aldrig skjuter över (PCHIP)
function kurva(X,Y){const n=X.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=X[i+1]-X[i];d[i]=(Y[i+1]-Y[i])/h[i]}
 m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i])
 return x=>{let i=0;while(i<n-2&&x>X[i+1])i++;const t=max(0,min(1,(x-X[i])/h[i])),a=t*t*(3-2*t);return Y[i]*(1-a)+Y[i+1]*a+h[i]*(m[i]*t*(1-t)*(1-t)-m[i+1]*t*t*(1-t))}}
// halva tvärsnittet: från mitten under bilen, ut över tröskeln och upp till mitten av huven
const snitt=(w,yb,yt,k=.03,mage=0)=>[[0,yb],[w*.78,yb],[w*.95,yb+.045],[w-.006+mage*.4,yb+.17],[w+mage,(yb+yt)/2],[w-.004+mage*.5,yt-.13],[w-.03,yt-.055],[w-.075,yt-.015],[w-.15,yt],[w*.5,yt+k*.72],[0,yt+k]]
// karossen: K = [[z, snitt], ...], hjul = [z, radie, mitthöjd], oppen = [z0,z1] där kupén är
function kaross(b,K,{farg,hjul=[],oppen=null,steg=.09,under=DARK}){
 const Z=K.map(k=>k[0]),n=K[0][1].length,F=[];for(let j=0;j<n;j++)F.push([kurva(Z,K.map(k=>k[1][j][0])),kurva(Z,K.map(k=>k[1][j][1]))])
 const zs=new Set(Z);for(let z=Z[0];z<Z.at(-1);z+=steg)zs.add(+z.toFixed(4))
 for(const [zw,R] of hjul){for(let i=0;i<=16;i++)zs.add(+(zw+R*cos(i/16*PI)).toFixed(4));zs.add(+(zw-R-.004).toFixed(4));zs.add(+(zw+R+.004).toFixed(4))}
 if(oppen)for(const z of oppen)zs.add(z)
 let L=[...zs].sort((a,c)=>a-c);L=L.filter((z,i)=>!i||z-L[i-1]>.0025)
 const rad=(z,bage=true)=>{let A=-1;if(bage)for(const [zw,R,yc] of hjul)if(abs(z-zw)<=R+.0005)A=yc+sqrt(max(0,R*R-(z-zw)**2));return F.map(([x,y])=>{const Y=y(z);return [x(z),max(Y,A),z]})}
 const R=L.map(z=>rad(z))
 for(let i=1;i<R.length;i++)for(let j=1;j<n;j++){const z=(L[i]+L[i-1])/2;if(oppen&&j>=9&&z>oppen[0]&&z<oppen[1])continue
  const p=R[i-1][j-1],q=R[i-1][j],r=R[i][j],s=R[i][j-1],y=(p[1]+q[1]+r[1]+s[1])/4,x=(p[0]+q[0]+r[0]+s[0])/4
  for(const S of [1,-1]){const c=j<3?under:farg(x*S,y,z,j),m=v=>[v[0]*S,v[1],v[2]];if(S>0)b.quad(m(p),m(q),m(r),m(s),c);else b.quad(m(s),m(r),m(q),m(p),c)}}
 for(const r of [R[0],R.at(-1)]){const c=[0,(r[0][1]+r[n-1][1])/2,r[0][2]];for(let j=1;j<n;j++)for(const S of [1,-1]){const a=[r[j-1][0]*S,r[j-1][1],r[j-1][2]],d=[r[j][0]*S,r[j][1],r[j][2]];if((S>0)===(r===R[0]))b.tri(c,d,a,farg(S*.4,c[1],c[2],5));else b.tri(c,a,d,farg(S*.4,c[1],c[2],5))}}
 const x=(z,y)=>{const r=rad(z,false);let ut=0;for(let j=1;j<n;j++){const [a,p]=r[j-1],[c,q]=r[j];if((p-y)*(q-y)<=0&&p!==q)ut=max(ut,a+(c-a)*(y-p)/(q-p))}return ut||r[4][0]}
 const topp=z=>F[n-1][1](z),kant=z=>F[8][1](z)
 return {x,topp,kant,linje(B,pts,w,col,ut=.003){for(const s of [-1,1]){let p=null;for(const [z,y] of pts){const q=[s*(x(z,y)+ut),y,z];if(p)B.stav(p,q,w,w,col);p=q}}}}}
const tat=(a,b,n=8)=>Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])
// kupén: rutor, stolpar och tak. zf0/zf1 = vindrutans nederkant/överkant, zr1/zr0 = bakrutans
function kupe(b,g,o){
 const {by,h,zf0,zf1,zr1,zr0,w0,w1,bf=.12,br=.08,krona=.05,ram,tak,himmel=0xb9b0a0,pelare=[],t=.055}=o
 const yb=typeof by==='function'?by:()=>by,U=10,V=8,fr=(z,u,k)=>z-k*(1-u*u)
 const duk=(P,B,col,u0=U,v0=5)=>{for(let i=0;i<u0;i++)for(let j=0;j<v0;j++)B.quad(P(i/u0,j/v0),P((i+1)/u0,j/v0),P((i+1)/u0,(j+1)/v0),P(i/u0,(j+1)/v0),col)}
 const l=(a,c,k)=>a+(c-a)*k
 duk((i,v)=>{const u=i*2-1;return [u*l(w0-.03,w1-.03,v),l(yb(zf0)+.01,h-.01+krona*.5*(1-u*u),v)+.012*sin(v*PI),l(fr(zf0,u,bf),fr(zf1,u,bf*.6),v)]},g,0)
 duk((i,v)=>{const u=i*2-1;return [u*l(w0-.04,w1-.04,v),l(yb(zr0)+.01,h-.01+krona*.5*(1-u*u),v)+.012*sin(v*PI),l(zr0+br*(1-u*u),zr1+br*.6*(1-u*u),v)]},g,0)
 const TK=(d,ut)=>(i,v)=>{const u=i*2-1,z=l(fr(zf1,u,bf*.6),zr1+br*.6*(1-u*u),v),a=abs(u);return [u*(w1+ut),h+krona*(1-u*u)*(.55+.45*sin(v*PI))+.02*sin(v*PI)-.03*a**8-d,z]}
 duk(TK(0,.012),b,tak,14,V);duk(TK(.035,-.01),b,himmel,8,4)
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){const v=i/8,w=(i+1)/8,Z=(k,q)=>l(l(zf0+.03,zr0-.03,k),l(zf1,zr1,k),q),P=(k,q)=>[s*(l(w0,w1,q)-.012+.012*sin(q*PI)),l(yb(Z(k,0)),h-.012,q),Z(k,q)];for(let q=0;q<3;q++)g.quad(P(v,q/3),P(w,q/3),P(w,(q+1)/3),P(v,(q+1)/3),0)}
  b.stav([s*w0,yb(zf0),zf0],[s*w1,h,zf1],t,t*.9,ram);b.stav([s*w0,yb(zr0),zr0],[s*w1,h,zr1],t*1.7,t*1.1,ram);b.stav([s*w1,h-.004,zf1],[s*w1,h-.004,zr1],t,t,ram)
  for(const [z0,z1,bred,c] of pelare)b.stav([s*(w0+.002),yb(z0),z0],[s*(w1+.004),h-.02,z1],.028,bred,c??PLAST)}
 let p=null,q=null;for(let i=0;i<=8;i++){const u=i/4-1,a=[u*w1,h+krona*.5*(1-u*u),fr(zf1,u,bf*.6)],c=[u*w1,h+krona*.5*(1-u*u),zr1+br*.6*(1-u*u)];if(p){b.stav(p,a,t*.7,t*.7,ram);b.stav(q,c,t*.7,t*.7,ram)}p=a;q=c}
}
// hjulhuset innanför skärmen
function hjulhus(b,x,z,R,yc,lapp){for(const s of [-1,1]){let p=null;for(let i=0;i<=16;i++){const a=i/16*PI,q=[yc+R*sin(a),z+R*cos(a)];if(p){b.quad([s*(x-.36),...p],[s*(x-.36),...q],[s*x,...q],[s*x,...p],0x0d0e11);b.tri([s*(x-.36),yc-.12,z],[s*(x-.36),...p],[s*(x-.36),...q],0x0d0e11);if(lapp!=null)b.stav([s*(x+.004),...p],[s*(x+.004),...q],.02,.03,lapp)}p=q}}}
// ett hjul med rundat däck. sort: 'plat' (stålfälg), 'krom' (kapsel), 'flerekrad', 'tung' (lastbil)
const svarva=(prof,n,b,col)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,c=(i+1)/n*2*PI,P=([r,x],t)=>[x,r*sin(t),r*cos(t)];for(let j=1;j<prof.length;j++)b.quad(P(prof[j-1],a),P(prof[j],a),P(prof[j],c),P(prof[j-1],c),typeof col==='function'?col(j,i):col)}}
function hjulGeo(sort,r,w,o={}){return spara('h'+sort+r+w+(o.rost||0)+(o.falg||0),()=>{
 const b=new Bygg(),k=new Bygg(),h=w/2,f=r*(sort==='tung'?.6:sort==='flerekrad'?.76:.64),F=o.falg??CHR
 svarva([[f,-h],[r*.93,-h],[r*.985,-h*.82],[r,-h*.5],[r,h*.5],[r*.985,h*.82],[r*.93,h],[f,h]],28,b,RUB)
 for(const s of [-1,1]){const X=v=>s*v
  if(sort==='plat'||sort==='tung'){const c=(j,i)=>o.rost&&slump(j,i,s)>.45?blanda(F,0x7a3d1c,.35+.5*slump(i,j,2)):F
   svarva([[f,X(h)],[f*.94,X(h-.02)],[f*.9,X(h-.06)],[f*.55,X(h-.035)],[f*.34,X(h-.005)],[f*.3,X(h+.02)],[0,X(h+.024)]],24,k,c)
   for(let i=0;i<8;i++){const a=i/8*2*PI;k.box(X(h-.048),sin(a)*f*.73,cos(a)*f*.73,.012,f*.17,f*.17,0x15161a)}
   for(let i=0;i<(sort==='tung'?10:5);i++){const a=(i+.5)/(sort==='tung'?10:5)*2*PI;k.box(X(h-.008),sin(a)*f*.44,cos(a)*f*.44,.03,f*.07,f*.07,0x8d9499)}}
  else if(sort==='krom'){svarva([[f,X(h)],[f*.95,X(h-.015)],[f*.8,X(h-.03)],[f*.7,X(h-.005)],[f*.45,X(h+.02)],[0,X(h+.035)]],28,k,CHR);for(let i=0;i<16;i++){const a=i/16*2*PI;k.box(X(h-.018),sin(a)*f*.82,cos(a)*f*.82,.012,f*.06,f*.06,0x30343a)}}
  else{svarva([[f,X(h)],[f*.955,X(h-.012)],[f*.94,X(h-.05)]],32,k,F);svarva([[f*.94,X(h-.09)],[0,X(h-.09)]],20,b,0x1b1d21);svarva([[f*.7,X(h-.075)],[f*.3,X(h-.075)]],20,k,0x8b9096)
   for(let i=0;i<10;i++)for(const d of [-.09,.09]){const a=i/10*2*PI;k.stav([X(h-.03),sin(a)*f*.16,cos(a)*f*.16],[X(h-.02),sin(a+d)*f*.94,cos(a+d)*f*.94],.026,f*.055,F)}
   svarva([[f*.2,X(h-.03)],[f*.16,X(h-.005)],[0,X(h)]],16,k,F);k.box(X(h-.06),f*.5,f*.12,.03,f*.3,f*.2,0xc22a22)}}
 return [mjuk(b),mjuk(k)]})}
function satthjul(m,L,sort,r,w,o){return L.map(([x,z],i)=>{const g=new T.Group(),[d,f]=hjulGeo(sort,r,w,o?.[i]||o||{});nat(d,MATT,g);nat(f,sort==='flerekrad'||sort==='krom'?KROM:MATT,g,false);g.position.set(x,r,z);g.userData.r=r;m.add(g);return g})}
const skiva=(b,x,y,z,r,djup,col,s=-1,n=20)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,c=(i+1)/n*2*PI,p=[x+r*cos(a),y+r*sin(a)],q=[x+r*cos(c),y+r*sin(c)];b.tri([x,y,z+s*djup],[...p,z+s*djup*.6],[...q,z+s*djup*.6],col);b.quad([...p,z],[...q,z],[...q,z+s*djup*.6],[...p,z+s*djup*.6],col)}}
const ring=(b,x,y,z,r,t,col,n=22)=>{let p=null;for(let i=0;i<=n;i++){const a=i/n*2*PI,q=[x+r*cos(a),y+r*sin(a),z];if(p)b.stav(p,q,t,t,col);p=q}}
const rundbox=(b,x,y,z,w,h,d,col,f=.03)=>{const H=[[-w/2+f,-h/2],[w/2-f,-h/2],[w/2,-h/2+f],[w/2,h/2-f],[w/2-f,h/2],[-w/2+f,h/2],[-w/2,h/2-f],[-w/2,-h/2+f],[-w/2+f,-h/2]]
 const R=[[-d/2,1-f*.7/min(w,h)*2],[-d/2+f*.7,1],[d/2-f*.7,1],[d/2,1-f*.7/min(w,h)*2]].map(([v,k])=>H.map(([p,q])=>[x+p*k,y+q*k,z+v]));for(let i=1;i<4;i++)for(let j=1;j<9;j++)b.quad(R[i-1][j-1],R[i-1][j],R[i][j],R[i][j-1],col)
 for(const r of [R[0],R[3]])for(let j=1;j<7;j++)b.tri(r[0],r[j],r[j+1],col)}
const nrskylt=(l,z,y,s,text=6)=>{l.box(0,y,z,.5,.115,.014,0xf4f3ec);l.box(-.225,y,z+s*.004,.05,.115,.014,0x1f4fa8);for(let i=0;i<text;i++)l.box(-.13+i*.062+(i>2?.03:0),y,z+s*.008,.034,.066,.008,0x1a1a1a)}
const stol=(b,x,y,z,w,c,sida=c)=>{rundbox(b,x,y,z,w,.15,.52,c,.045);for(const s of [-1,1])rundbox(b,x+s*(w/2-.03),y+.03,z,.08,.17,.5,sida,.03)
 b.loft([0,.3,.55,.62].map((h,i)=>{const q=z+.25+h*.17,W=w/2*[1,1,.84,.7][i],t=.11-.02*i;return [[x-W,y+.05+h,q-t/2+.02],[x+W,y+.05+h,q-t/2+.02],[x+W,y+.05+h,q+t/2],[x-W,y+.05+h,q+t/2],[x-W,y+.05+h,q-t/2+.02]]}),c);rundbox(b,x,y+.78,z+.385,w*.52,.16,.08,sida,.03)}
function ratt(b,x,y,z,r=.185,lut=.45,c=0x15161a){let p=null;for(let i=0;i<=18;i++){const a=i/18*2*PI,q=[x+r*cos(a),y+r*sin(a)*cos(lut),z+r*sin(a)*-sin(lut)];if(p)b.stav(p,q,.026,.026,c);p=q}
 for(const a of [0,PI,-PI/2])b.stav([x,y,z],[x+r*cos(a),y+r*sin(a)*cos(lut),z-r*sin(a)*sin(lut)],.03,.02,c);b.stav([x,y,z],[x,y-.08,z-.24],.05,.05,c)}
// skyltar och text
const texter=new Map()
function duk(key,w,h,rita){let m=texter.get(key);if(!m){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.textAlign='center';c.textBaseline='middle';rita(c,w,h);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texter.set(key,m={lam:new T.MeshLambertMaterial({map:t,transparent:true,depthWrite:false}),lys:new T.MeshBasicMaterial({map:t})})}return m}
const lapp=(m,mt,w,h,x,y,z,ry=0,rz=0)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),mt);p.position.set(x,y,z);p.rotation.set(0,ry,rz,'YXZ');p.renderOrder=2;m.add(p);return p}
const lampa=()=>new T.MeshBasicMaterial({color:0xbc2018})
function klar(key,m,f,mat=LACK){const G=spara(key,()=>{const o={b:new Bygg(),d:new Bygg(),k:new Bygg(),g:new Bygg(),l:new Bygg(),q:new Bygg()};f(o);const u={};for(const n in o)if(o[n].p.length)u[n]=mjuk(o[n],n==='l'||n==='q'?5:38);return u})
 nat(G.b,mat,m);if(G.d)nat(G.d,MATT,m);if(G.k)nat(G.k,KROM,m,false);if(G.g)nat(G.g,RUTA,m,false).renderOrder=2;if(G.l)nat(G.l,LYS,m,false);return [nat(G.q,lampa(),m,false)]}

// ---------------------------------------------------------------- taxi 1: den rostiga sedanen
const ROST=[0x7a3c1b,0x5b2c16,0x94502a]
function rostTaxi(){
 const m=new T.Group(),LK=0xc9b583
 const farg=(x,y,z,j)=>{let c=LK
  if(x>0&&z>-.92&&z<.12&&j<9)c=0x5d7d8c               // ena framdörren kommer från en annan bil
  if(z<-1.02&&j>=8)c=0x9c927f                          // huven är blekt av solen
  const n=brus(x*5+9,y*7,z*5),nere=max(0,1-(y-.24)/.34),hj=max(0,1-abs(hypot(abs(abs(z)-1.36),y-.33)-.4)/.13)
  const v=n+nere*.42+hj*.4+(j>=8&&abs(x)<.7?brus(x*3,3,z*3)*.25-.06:0)
  if(v>1.0)return ROST[(slump(x,y,z)*3)|0]
  if(v>.9)return blanda(c,ROST[0],.55)
  return blanda(c,0x6e6048,n*.22)}
 const lamps=klar('t1',m,({b,d,k,g,l,q})=>{
  const HJ=[[-1.36,.4,.33],[1.36,.4,.33]],by=.93
  const K=[[-2.24,snitt(.80,.4,.76,.015)],[-2.19,snitt(.86,.32,.82,.02)],[-1.7,snitt(.905,.27,.875,.03)],[-1.0,snitt(.915,.25,by-.01,.035)],[0,snitt(.92,.25,by,.03)],[1.25,snitt(.915,.25,by,.03)],[1.6,snitt(.91,.27,by-.01,.03)],[2.12,snitt(.87,.32,by-.035,.025)],[2.2,snitt(.82,.4,by-.09,.015)]]
  const S=kaross(b,K,{farg,hjul:HJ,oppen:[-1.0,1.32],steg:.06});for(const z of [-1.36,1.36])hjulhus(d,.9,z,.395,.33,0x4a4338)
  kupe(b,g,{by,h:1.43,zf0:-1.0,zf1:-.42,zr1:.86,zr0:1.32,w0:.86,w1:.66,bf:.07,br:.05,krona:.035,ram:0xb7a476,tak:0xb39f70,pelare:[[.12,.12,.07],[1.0,.92,.05]]})
  for(let i=0;i<26;i++){const x=(slump(i,1,1)-.5)*1.1,z=-.35+slump(i,2,1)*1.1;d.box(x,1.478,z,.05+.12*slump(i,3,1),.004,.05+.1*slump(i,4,1),ROST[i%3])}   // rost på taket
  // dörrspringor, lister (en saknas) och handtag
  for(const z of [-.94,.12,1.02])S.linje(d,tat([z,.3],[z,by-.03],8),.012,0x1b1712);S.linje(d,tat([-.94,.31],[1.02,.31],14),.012,0x1b1712)
  for(const s of [-1,1])for(const [a,c] of s>0?[[.16,1.0],[1.05,2.1]]:[[-.9,.1],[.16,1.0],[1.05,2.1]]){let p=null;for(let i=0;i<=8;i++){const z=a+(c-a)*i/8,t=[s*(S.x(z,.62)+.008),.62,z];if(p)d.stav(p,t,.035,.014,0x2a2620);p=t}}
  for(const s of [-1,1])for(const z of [-.06,.86])k.box(s*(S.x(z,.82)+.018),.82,z,.03,.03,.16,0x8f8a80)
  // fronten: grill, en lykta med tejp, sne stötfångare
  d.box(0,.655,-2.235,.98,.2,.03,0x111215);for(let i=0;i<9;i++)k.box(-.44+i*.11,.655,-2.258,.02,.19,.02,0x8d8a82);k.box(0,.765,-2.25,1.02,.025,.03,0xa09b90);k.box(0,.548,-2.25,1.02,.025,.03,0xa09b90)
  for(const s of [-1,1]){rundbox(d,s*.645,.655,-2.225,.27,.2,.06,0x1a1a1a,.02);l.box(s*.645,.655,-2.258,.23,.165,.02,s>0?0x8f8a72:0xfff2cc);l.box(s*.845,.655,-2.16,.06,.15,.12,0xff9a30)}
  d.box(.6,.67,-2.272,.3,.035,.006,0xcfcabc,0,.5);d.box(.7,.64,-2.273,.28,.035,.006,0xcfcabc,0,-.6)   // silvertejp
  for(const [z,s] of [[-2.29,-1],[2.27,1]]){const v=s<0?.045:-.02;rundbox(d,0,.44,z,1.78,.13,.12,0x24231f,.03);k.stav([-.86,.45-v,z+s*.065],[.86,.45+v,z+s*.065],.02,.05,0x8f8b82)}
  d.box(-.52,.44,2.34,.5,.05,.01,0xc9c4b6,0,.08);l.box(.62,.5,-2.35,.13,.05,.02,0xfff0c4);nrskylt(l,-2.365,.43,-1);nrskylt(l,2.225,.72,1)
  for(const s of [-1,1]){q.box(s*.66,.72,2.205,.3,.15,.03,0xffffff);l.box(s*.44,.72,2.21,.12,.15,.02,s<0?0xd9cfae:0x24221e);l.box(s*.83,.72,2.18,.06,.15,.06,0xff9a30)}
  d.stav([.55,.27,1.7],[.55,.24,2.34],.06,.06,0x6b3a20);d.stav([.55,.24,2.3],[.55,.22,2.4],.075,.075,0x3a2a20)
  for(const s of [-1,1]){const y=1.02;rundbox(d,s*1.0,y,-.78,.17,.13,.09,s>0?0x1d1d1f:0xb7a476,.025);k.box(s*1.0,y,-.732,.14,.1,.008,0x9fb2bd);d.stav([s*.88,.95,-.8],[s*.95,1.0,-.78],.04,.04,0x1d1d1f)
   d.stav([s*.15,.955,-1.06],[s*.15+.5,1.0,-.98],.014,.014,0x111317)}
  d.stav([-.72,.93,-1.12],[-.7,1.62,-1.02],.008,.008,0x33363b)   // antennen
  // insidan
  d.box(0,.34,.2,1.6,.04,2.4,0x2b2620);d.box(0,.84,-.72,1.62,.2,.32,0x3a2f26);d.box(-.36,.95,-.7,.36,.07,.22,0x231d18);ratt(d,-.36,.98,-.42)
  for(const x of [-.36,.36])stol(d,x,.5,.1,.5,0x5a4634,0x6b543d);rundbox(d,0,.5,.98,1.4,.16,.5,0x5a4634,.04);d.box(0,.8,1.24,1.4,.5,.12,0x5a4634,-.2);d.box(0,.93,1.36,1.5,.02,.3,0x3a2f26)
  d.stav([.02,1.4,-.4],[.02,1.24,-.42],.004,.004,0xd8d8d8);d.box(.02,1.18,-.42,.06,.1,.01,0x3f9a42)},ROSTLACK)
 // skylten är sned och lite sprucken
 const t=duk('t1s',256,96,(c,w,h)=>{c.fillStyle='#e8bc2a';c.fillRect(0,0,w,h);c.fillStyle='#1b1a16';c.font='900 74px Arial';c.fillText('TAXI',w/2,h/2+5);c.strokeStyle='#7a6420';c.lineWidth=3;c.beginPath();c.moveTo(180,0);c.lineTo(196,34);c.lineTo(188,60);c.lineTo(204,96);c.stroke()}).lys,gul=spara('gul',()=>new T.MeshLambertMaterial({color:0xc39a1f}))
 const tak=new T.Mesh(spara('t1g',()=>new T.BoxGeometry(.62,.22,.16)),[gul,gul,gul,gul,t,t]);tak.position.set(.03,1.59,.05);tak.rotation.z=.07;tak.rotation.y=.05;m.add(tak)
 const d=duk('t1d',512,128,(c,w,h)=>{c.fillStyle='#1d1a15';c.font='900 78px Arial';c.fillText('TAXI',w/2,h*.36);c.font='bold 34px Arial';c.fillText('KVICKSUND · KANSKE FRAMME',w/2,h*.82,w-10);c.globalCompositeOperation='destination-out';for(let i=0;i<60;i++){c.beginPath();c.arc(slump(i,1,7)*w,slump(i,2,7)*h,2+slump(i,3,7)*7,0,7);c.fill()}}).lam
 for(const s of [-1,1])lapp(m,d,.8,.2,s*.932,.74,-.42,s*PI/2)
 const W=satthjul(m,[[-.81,-1.36],[.81,-1.36],[-.81,1.36],[.81,1.36]],'plat',.325,.2,[{falg:0x8b8478,rost:1},{falg:0x33353a,rost:1},{falg:0x8b8478,rost:1},{falg:0x8b8478,rost:1}])
 return {m,lamps,hjul:W,sort:'sedan',saten:[[-.36,.1],[.36,.1],[-.38,.94],[.38,.94],[0,.95]]}}

// ---------------------------------------------------------------- taxi 2: den svarta Londontaxin
function londonTaxi(){
 const m=new T.Group(),SV=0x101216
 const lamps=klar('t2',m,({b,d,k,g,l,q})=>{
  const HJ=[[-1.38,.42,.35],[1.42,.42,.35]],by=1.07,farg=()=>SV
  const K=[[-2.22,snitt(.60,.42,.80,.05)],[-2.14,snitt(.76,.34,.93,.075)],[-1.9,snitt(.87,.3,1.0,.09)],[-1.38,snitt(.925,.28,1.045,.085,.01)],[-.92,snitt(.935,.27,by,.06,.01)],[0,snitt(.94,.26,by,.03,.012)],[1.42,snitt(.945,.27,by,.03,.012)],[1.86,snitt(.93,.29,by-.01,.04)],[2.16,snitt(.87,.34,by-.09,.04)],[2.26,snitt(.76,.42,by-.2,.03)]]
  const S=kaross(b,K,{farg,hjul:HJ,oppen:[-.98,1.74],steg:.08});for(const [z,R,y] of HJ)hjulhus(d,.92,z,R-.005,y,SV)
  kupe(b,g,{by,h:1.76,zf0:-.98,zf1:-.5,zr1:1.42,zr0:1.74,w0:.885,w1:.72,bf:.13,br:.09,krona:.075,ram:SV,tak:SV,himmel:0x6b6f75,pelare:[[.12,.1,.09,SV],[1.12,1.06,.075,SV]],t:.065})
  for(const z of [-.9,.12,1.12])S.linje(d,tat([z,.33],[z,by-.03],10),.011,0x000000);S.linje(d,tat([-.9,.335],[1.12,.335],14),.011,0x000000)
  S.linje(k,tat([-1.95,.905],[2.0,.9],26),.012,0xaab1b8,.004)
  for(const s of [-1,1]){for(const z of [-.04,.26])k.box(s*(S.x(z,.88)+.022),.86,z,.028,.03,.17,CHR);k.stav([s*.93,.345,-.86],[s*.93,.345,.98],.03,.05,0x3a3e44)}
  // den höga kromgrillen, runda strålkastare och stötfångare med horn
  {const G=[[-.22,.5],[-.235,.84],[-.195,.92],[-.1,.96],[0,.97],[.1,.96],[.195,.92],[.235,.84],[.22,.5]];for(let i=1;i<G.length;i++)k.stav([...G[i-1],-2.275],[...G[i],-2.275],.034,.05,CHR);k.stav([-.22,.5,-2.275],[.22,.5,-2.275],.034,.05,CHR)
   d.box(0,.69,-2.235,.44,.44,.06,0x08090b);for(let i=-4;i<5;i++)k.box(i*.046,.69,-2.272,.009,.4+.06*(1-abs(i)/4),.014,0xb9c0c6);k.box(0,.7,-2.268,.43,.01,.012,0x9ba2a9);k.box(0,1.0,-2.262,.09,.03,.04,CHR)}
  for(const s of [-1,1]){skiva(b,s*.6,.8,-2.14,.165,.12,SV);b.loft([-1.6,-1.9,-2.14].map((z,i)=>Array.from({length:13},(_,j)=>{const a=j/12*2*PI,R=[.02,.13,.17][i];return [s*.6+R*cos(a),.8+R*sin(a)+[.1,.04,0][i],z]})),SV,false);ring(k,s*.6,.8,-2.275,.15,.03,CHR);skiva(l,s*.6,.8,-2.262,.142,.05,0xfff8e2);skiva(l,s*.66,.575,-2.24,.055,.05,0xffa032);skiva(l,s*.42,.56,-2.24,.05,.05,0xfff3cf)
   skiva(q,s*.72,.77,2.225,.075,.05,0xffffff,1);skiva(q,s*.72,.605,2.245,.06,.04,0xffffff,1);skiva(l,s*.72,.92,2.17,.06,.05,0xff9a30,1);ring(k,s*.72,.77,2.262,.08,.012,CHR)}
  for(const [z,s] of [[-2.33,-1],[2.33,1]]){let p=null;for(let i=0;i<=10;i++){const u=i/5-1,t=[u*.9,.43,z-s*.18*u*u*abs(u)];if(p)k.stav(p,t,.1,.07,CHR);p=t}for(const x of [-.3,.3])rundbox(d,x,.45,z+s*.05,.07,.17,.07,0x15161a,.02)}
  nrskylt(l,-2.385,.32,-1);nrskylt(l,2.3,.62,1);k.box(0,.72,2.27,.62,.035,.03,CHR)
  for(const s of [-1,1]){rundbox(b,s*1.07,1.19,-.7,.2,.15,.11,SV,.04);k.box(s*1.07,1.19,-.642,.16,.115,.008,0x9fb2bd);b.stav([s*.9,1.11,-.74],[s*1.0,1.17,-.71],.05,.05,SV);d.stav([s*.1,1.11,-1.12],[s*.1+.5,1.16,-1.03],.016,.016,0x08090b)}
  // insidan: förarplats, rymligt bak
  d.box(0,.36,.4,1.68,.04,2.7,0x1f2023);d.box(0,.97,-.68,1.66,.24,.36,0x1c1d21);d.box(-.36,1.09,-.68,.36,.07,.24,0x101114);ratt(d,-.36,1.1,-.4)
  for(const x of [-.36,.36])stol(d,x,.62,.1,.52,0x23262c,0x30343b);rundbox(d,0,.62,1.0,1.5,.18,.55,0x2a2d34,.05);d.box(0,.97,1.33,1.5,.6,.13,0x2a2d34,-.12);for(const x of [-.38,0,.38])d.box(x,1.32,1.38,.26,.16,.07,0x23262c)})
 const t=duk('t2s',256,72,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffd27a');g.addColorStop(1,'#ff9a1e');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#17130b';c.font='900 58px Arial';c.fillText('TAXI',w/2,h/2+4)}).lys,sv=spara('sv',()=>new T.MeshPhongMaterial({color:0x101216,shininess:80,specular:0x4a4f55}))
 const tak=new T.Mesh(spara('t2g',()=>new T.BoxGeometry(.5,.14,.13)),[sv,sv,sv,sv,sv,t]);tak.position.set(0,1.89,-.36);m.add(tak)
 const kupol=new T.Mesh(spara('t2k',()=>new T.BoxGeometry(.58,.17,.12)),sv);kupol.position.set(0,1.89,-.29);m.add(kupol)
 const d=duk('t2d',512,96,(c,w,h)=>{c.fillStyle='#e8c25a';c.font='600 40px Georgia,serif';c.fillText('KVICKSUND TAXI',w/2,h/2)}).lam;for(const s of [-1,1])lapp(m,d,.9,.17,s*.958,.7,.62,s*PI/2)
 const W=satthjul(m,[[-.83,-1.38],[.83,-1.38],[-.83,1.42],[.83,1.42]],'krom',.345,.21)
 return {m,lamps,hjul:W,sort:'suv',satH:.13,saten:[[-.36,.1],[.36,.1],[-.45,1.0],[.45,1.0],[0,1.0]]}}

// ---------------------------------------------------------------- taxi 3: den silvriga lyxbilen, lång huv och låg kupé
function silverTaxi(){
 const m=new T.Group(),SI=0xb9bfc5
 const lamps=klar('t3',m,({b,d,k,g,l,q})=>{
  const HJ=[[-1.5,.415,.35],[1.42,.425,.355]],farg=(x,y,z,j)=>SI,by=z=>.86+.045*max(0,min(1,(z+.4)/1.7))
  const K=[[-2.34,snitt(.70,.24,.56,.02)],[-2.27,snitt(.85,.17,.64,.05)],[-2.05,snitt(.935,.15,.71,.075)],[-1.5,snitt(.985,.15,.80,.07,.012)],[-1.0,snitt(.965,.15,.825,.07)],[-.42,snitt(.955,.15,.86,.05)],[.4,snitt(.955,.15,.875,.03)],[1.0,snitt(.975,.15,.90,.03,.01)],[1.42,snitt(1.0,.16,.92,.035,.018)],[1.85,snitt(.965,.19,.90,.05,.01)],[2.2,snitt(.9,.25,.84,.06)],[2.31,snitt(.80,.34,.76,.05)]]
  const S=kaross(b,K,{farg,hjul:HJ,oppen:[-.46,1.7],steg:.07});for(const [z,R,y] of HJ)hjulhus(d,.96,z,R-.005,y,0x9aa1a8)
  kupe(b,g,{by,h:1.265,zf0:-.46,zf1:.2,zr1:1.06,zr0:1.72,w0:.86,w1:.6,bf:.17,br:.12,krona:.05,ram:SI,tak:SI,himmel:0x1d1f24,pelare:[[.74,.72,.06,0x14161a]],t:.05})
  // dörrspringorna går upp i taket (dörrarna öppnas uppåt)
  for(const z of [-.36,.74])S.linje(d,tat([z,.24],[z,by(z)-.02],10),.009,0x2c3035);S.linje(d,tat([-.36,.245],[.74,.245],12),.009,0x2c3035);for(const s of [-1,1])for(const z of [.24,.7])d.stav([s*.6,1.272,z],[s*.24,1.305,z],.009,.009,0x2c3035)
  S.linje(b,tat([-1.0,.62],[1.0,.66],20),.02,SI,.004)
  // gälarna i framskärmen och krombladen
  for(const s of [-1,1]){d.box(s*.957,.6,-.72,.02,.22,.42,0x0e0f12);for(const y of [.55,.63])k.box(s*.973,y,-.72,.02,.022,.44,CHR);for(let i=0;i<4;i++)d.box(s*(.38+.02*i),.885,-1.25+i*.13,.3,.012,.045,0x15171b)
   d.box(s*(S.x(.2,.72)+.004),.72,.36,.012,.035,.2,0x6f767d)}
  for(const s of [-1,1])S.linje(k,tat([-.35,.19],[1.0,.19],10),.03,0x23262b)
  // fronten: brett gap, en stjärnlös ring i mitten och en vinge av krom
  rundbox(d,0,.43,-2.305,1.2,.25,.08,0x0a0b0d,.05);k.stav([-.6,.44,-2.37],[-.1,.44,-2.385],.03,.045,CHR);k.stav([.1,.44,-2.385],[.6,.44,-2.37],.03,.045,CHR);ring(k,0,.44,-2.385,.095,.022,CHR,24);k.stav([-.09,.44,-2.385],[.09,.44,-2.385],.018,.018,CHR)
  {const P=[[-.63,.31],[-.6,.55],[-.3,.585],[0,.59],[.3,.585],[.6,.55],[.63,.31],[0,.295],[-.63,.31]];for(let i=1;i<P.length;i++)k.stav([...P[i-1],-2.352+.03*abs(P[i-1][0])],[...P[i],-2.352+.03*abs(P[i][0])],.022,.03,0xaeb5bc)}
  for(const s of [-1,1]){rundbox(d,s*.79,.32,-2.2,.26,.16,.1,0x0a0b0d,.03);let p=null;for(let i=0;i<=7;i++){const t=i/7,a=[s*(.6+.29*t),.655+.045*t-.02*sin(t*PI),-2.335+.27*t*t];if(p)l.stav(p,a,.085-.03*t,.05,0xf4f9ff);p=a}
   l.stav([s*.7,.35,-2.27],[s*.9,.35,-2.2],.018,.03,0xffffff)
   p=null;for(let i=0;i<=7;i++){const t=i/7,a=[s*(.4+.46*t),.72+.03*t,2.325-.15*t*t];if(p)q.stav(p,a,.075-.02*t,.03,0xffffff);p=a}}
  // bak: diffusor, fyrkantiga avgasrör och en liten vinge
  rundbox(d,0,.29,2.27,1.4,.2,.14,0x15171b,.04);for(let i=-3;i<4;i++)d.box(i*.13,.245,2.33,.014,.07,.12,0x0a0b0d);for(const s of [-1,1]){rundbox(k,s*.56,.3,2.34,.24,.1,.1,CHR,.025);d.box(s*.56,.3,2.392,.19,.06,.004,0x060607)}
  {let p=null,r=null;for(let i=0;i<=10;i++){const u=i/5-1,a=[u*.72,.925-.05*u*u,2.12-.1*u*u];if(p)b.stav(p,a,.022,.13,SI);p=a}}
  nrskylt(l,-2.392,.27,-1);nrskylt(l,2.325,.55,1)
  for(const s of [-1,1]){rundbox(b,s*1.03,.98,-.22,.19,.11,.12,SI,.04);k.box(s*1.03,.98,-.157,.15,.08,.008,0x9fb2bd);d.stav([s*.88,.88,-.22],[s*.97,.95,-.22],.022,.06,0x15171b);d.stav([s*.05,.905,-.6],[s*.05+.52,.94,-.5],.014,.014,0x0c0d10)}
  // röda skinnsäten, mittkonsol och runda luftmunstycken
  d.box(0,.27,.6,1.7,.04,2.3,0x17181b);d.box(0,.76,-.17,1.66,.19,.36,0x1a1b1f);for(const x of [-.72,-.12,.12,.72])skiva(k,x,.8,.01,.045,.02,0x9aa1a8,1,14);d.box(-.36,.87,-.12,.34,.06,.22,0x0f1013);ratt(d,-.36,.86,.12,.17);rundbox(d,0,.48,.5,.24,.22,1.2,0x1d1f24,.04);k.box(0,.6,.3,.16,.012,.3,0x8b9298);k.stav([0,.6,.36],[0,.7,.38],.03,.03,CHR)
  for(const x of [-.38,.38]){stol(d,x,.37,.42,.5,0x8a1f22,0x6d1518);rundbox(d,x,.4,1.12,.46,.14,.46,0x8a1f22,.045);d.loft([[.45,1.3],[.72,1.38],[.86,1.4]].map(([y,z],i)=>{const W=[.23,.22,.16][i];return [[x-W,y,z-.05],[x+W,y,z-.05],[x+W,y,z+.05],[x-W,y,z+.05],[x-W,y,z-.05]]}),0x8a1f22)}d.box(0,.86,1.62,1.4,.02,.3,0x17181b)})
 // den lilla skylten på taket är vit och lyser
 const t=duk('t3s',256,72,(c,w,h)=>{c.fillStyle='#f7fafc';c.fillRect(0,0,w,h);c.fillStyle='#12161b';c.font='900 54px Arial';c.fillText('TAXI',w/2,h/2+4)}).lys,sv=spara('kr',()=>new T.MeshPhongMaterial({color:0x2a2e33,shininess:90,specular:0x8a9096}))
 const tak=new T.Mesh(spara('t3g',()=>new T.BoxGeometry(.42,.11,.1)),[sv,sv,sv,sv,t,t]);tak.position.set(0,1.375,.55);m.add(tak)
 const d=duk('t3d',1024,64,(c,w,h)=>{c.fillStyle='#22262b';c.font='600 36px Arial';if('letterSpacing' in c)c.letterSpacing='14px';c.fillText('KVICKSUND EXECUTIVE TAXI',w/2,h/2,w-20)}).lam;for(const s of [-1,1])lapp(m,d,.98,.061,s*.972,.37,.2,s*PI/2)
 const W=satthjul(m,[[-.86,-1.5],[.86,-1.5],[-.87,1.42],[.87,1.42]],'flerekrad',.35,.25,{falg:0xc3c9cf})
 return {m,lamps,hjul:W,sort:'sedan',satH:-.135,forplats:[-.38,.42],saten:[[-.38,.42],[.38,.42],[-.38,1.14],[.38,1.14],[0,1.14]]}}

// ---------------------------------------------------------------- dragbilarna
// hytten byggs av våningar: varje våning är en rundad rektangel. fonster(del,x,y,z) säger var det är glas
function hytt(b,g,V,fonster,farg,r=.17){
 const P=([y,zf,zb,w,rr=r])=>{const l=[];const kant=(x0,z0,x1,z1,n)=>{for(let i=0;i<n;i++)l.push([x0+(x1-x0)*i/n,y,z0+(z1-z0)*i/n])},horn=(cx,cz,a,q=rr)=>{for(let i=0;i<4;i++){const t=a+i/4*PI/2;l.push([cx+q*cos(t),y,cz+q*sin(t)])}}
  const rb=.05;kant(-w+rr,zf,w-rr,zf,8);horn(w-rr,zf+rr,-PI/2);kant(w,zf+rr,w,zb-rb,12);horn(w-rb,zb-rb,0,rb);kant(w-rb,zb,-w+rb,zb,6);horn(-w+rb,zb-rb,PI/2,rb);kant(-w,zb-rb,-w,zf+rr,12);horn(-w+rr,zf+rr,PI);l.push(l[0]);return l}
 const R=V.map(P),del=j=>j<=8?'F':j<=12?'C':j<=24?'S':j<=28?'B':j<=34?'B':j<=38?'B':j<=50?'S':'C'
 for(let i=1;i<R.length;i++)for(let j=1;j<R[i].length;j++){const a=R[i-1][j-1],c=R[i-1][j],d=R[i][j],e=R[i][j-1],x=(a[0]+c[0]+d[0]+e[0])/4,y=(a[1]+d[1])/2,z=(a[2]+c[2]+d[2]+e[2])/4,G=fonster(del(j),x,y,z);if(G)g.quad(a,c,d,e,0);else b.quad(a,c,d,e,farg(x,y,z))}
 const t=R.at(-1),m=[0,t[0][1]+.03,(V.at(-1)[1]+V.at(-1)[2])/2];for(let j=1;j<t.length;j++)b.tri(m,t[j-1],t[j],farg(m[0],m[1],m[2]))}
function ram(d,k,q,l,rost){   // ramen, tankarna, vändskivan och skärmarna bak. Samma mått som Kevins dragbil, så att släpet passar
 const F=rost?0x4a3326:0x22252b,G=rost?0x5e4330:0x565c64
 for(const s of [-1,1]){d.box(s*.42,.78,.1,.09,.26,5.9,F);d.box(s*.42,.9,.1,.16,.03,5.9,F)
  for(const z of [1.4,2.45]){let p=null;for(let i=0;i<=10;i++){const a=.12*PI+i/10*.76*PI,t=[.52+.63*sin(a),z+.63*cos(a)];if(p)d.quad([s*.82,...p],[s*.82,...t],[s*1.27,...t],[s*1.27,...p],PLAST);p=t}}
  d.box(s*1.05,.62,3.02,.42,.42,.02,0x15161a);q.box(s*.86,.84,3.08,.42,.13,.04,0xffffff);l.box(s*1.13,.84,3.08,.1,.13,.05,0xff9a30);d.box(s*.88,.84,3.05,.56,.17,.04,0x15161a)}
 for(const z of [-2.7,-.9,.3,1.9,2.95])d.box(0,.78,z,.8,.16,.12,F);for(const z of [1.4,2.45]){d.stav([-.9,.52,z],[.9,.52,z],.16,.16,F);d.box(0,.52,z,.4,.36,.36,F)}
 d.stav([-.95,.5,-2],[.95,.5,-2],.12,.12,F);d.box(0,.62,.2,.12,.12,3.6,0x16181c)
 // tankarna: rund kromtank på ena sidan, batterilåda på den andra
 for(const [s,z0,z1] of [[-1,-.95,.55],[1,-.95,.1]]){const n=18,K=rost?0x7d6a58:0xc6ccd2;for(let i=0;i<n;i++){const a=i/n*2*PI,c=(i+1)/n*2*PI,P=(t,z)=>[s*.93+.3*cos(t)*1.02,.68+.29*sin(t),z];k.quad(P(a,z0),P(c,z0),P(c,z1),P(a,z1),K);for(const z of [z0,z1])k.tri([s*.93,.68,z],P(a,z),P(c,z),K)}for(const z of [z0+.25,z1-.25])for(let i=0;i<n;i++){const a=i/n*2*PI,c=(i+1)/n*2*PI;d.stav([s*.93+.31*cos(a),.68+.3*sin(a),z],[s*.93+.31*cos(c),.68+.3*sin(c),z],.012,.05,0x2a2d33)}}
 d.box(1.0,.68,.42,.44,.46,.5,G);k.stav([-1.0,.98,-.7],[-1.0,1.02,-.7],.12,.12,0x8d9499)
 for(let i=0;i<9;i++)d.box(0,1.0,-.42+i*.12,.9,.03,.05,G);d.box(0,.98,.05,.9,.02,1.1,0x2c3036)
 // vändskivan
 d.box(0,1.02,1.93,.86,.12,.7,0x2f3238);k.box(0,1.09,1.86,.8,.03,.56,0x6c6e70);d.box(0,1.1,2.2,.12,.04,.3,0x17181b);for(const s of [-1,1])d.box(s*.24,1.07,2.3,.26,.05,.34,0x4b4e53,-.3)
 // slangarna till släpet
 for(const [x,c] of [[-.18,0xb52a22],[-.04,0x2d63b8],[.1,0xd9b22a]]){let p=null;for(let i=0;i<=16;i++){const t=i/16,a=[x+.05*sin(t*40),1.72-.52*sin(t*PI*.9)+.02*cos(t*40),-.6+.95*t];if(p)d.stav(p,a,.025,.025,c);p=a}}}
function dragbil(nr){
 const m=new T.Group(),rost=nr===4994,LK=rost?0x9a6a35:0x1f5b8f,VIT=rost?0xb8ad97:0xe9ebe8
 const topp=rost?2.86:3.3,zb=rost?-.92:-.72
 const farg=(x,y,z)=>{
  if(!rost)return y<1.02?0x24272d:y>1.42&&y<1.5?0xf0c020:y>1.34&&y<1.42?VIT:LK
  let c=y>1.3&&y<1.55?VIT:LK;if(x>1.1&&z<-1.3&&y>1.0&&y<1.75)c=0x6f7f63
  const n=brus(x*3+4,y*4,z*4),v=n+max(0,1-(y-.6)/.6)*.4+(y>2.75?.22:0);return v>.97?ROST[(slump(x,y,z)*3)|0]:v>.86?blanda(c,ROST[0],.55):blanda(c,0x5c4a34,n*.3)}
 const lamps=klar('l'+nr,m,({b,d,k,g,l,q})=>{
  ram(d,k,q,l,rost)
  const y0=1.76,y1=rost?2.56:2.62,Y=[.62,.72,.86,1.0,1.1,1.2,1.3,1.42,1.55,1.66,y0,(y0+y1)/2,y1,y1+.1,(y1+topp)/2,topp-.16,topp-.05,topp]
  const zf=y=>rost?-3.02+max(0,y-1.7)*.16:-3.06+max(0,y-1.62)*.2+max(0,y-2.75)*.45,V=Y.map(y=>{const t=max(0,y-(topp-.16))/.16;return [y,zf(y)+t*.16,zb-t*.08,1.24-t*.13,rost?.13:.22]})
  hytt(b,g,V,(e,x,y,z)=>y>y0&&y<y1&&(e==='F'&&abs(x)<1.1||(e==='C'&&!rost&&z<-2)||e==='S'&&z<-1.55&&z>-2.78),farg,rost?.13:.22)
  // hjulhuset i hytten: mörk båge och skärmkant
  for(const s of [-1,1]){let p=null;for(let i=0;i<=14;i++){const a=i/14*PI,t=[.52+.66*sin(a),-2+.66*cos(a)];if(p){d.tri([s*1.248,.5,-2],[s*1.248,...p],[s*1.248,...t],0x0c0d10);d.stav([s*1.255,...p],[s*1.255,...t],.05,.05,rost?0x3c342c:PLAST)}p=t}}
  // vindrutestolpar, dörrar, handtag och steg
  for(const s of [-1,1]){const X=s*1.246;for(const z of [-2.8,-1.5])d.box(X,(1.2+y1)/2,z,.008,y1-1.2+.1,.014,0x111316);d.box(X,y1+.06,-2.15,.008,.014,1.3,0x111316);d.box(X,1.2,-2.15,.008,.014,1.3,0x111316);d.box(X,1.6,-1.68,.035,.05,.16,0x1a1c20)
   for(const [y,z] of [[.62,-2.86],[.92,-2.82]])d.box(s*1.13,y,z,.26,.04,.3,0x5d636b);k.stav([s*1.27,1.3,-1.42],[s*1.27,2.3,-1.42],.03,.03,rost?0x7d6a58:CHR)
   // speglarna
   d.stav([s*1.2,2.5,-2.86],[s*1.5,2.48,-2.92],.03,.03,0x17181b);d.stav([s*1.2,1.86,-2.86],[s*1.5,1.88,-2.92],.03,.03,0x17181b);rundbox(rost?d:b,s*1.51,2.24,-2.92,.2,.44,.1,rost?0x26241f:LK,.04);k.box(s*1.51,2.24,-2.866,.16,.38,.006,0x9fb2bd);rundbox(rost?d:b,s*1.51,1.87,-2.92,.2,.2,.1,rost?0x26241f:LK,.04);k.box(s*1.51,1.87,-2.866,.16,.15,.006,0x9fb2bd)
   d.stav([s*.12,1.77,zf(1.77)-.03],[s*.12+.62,1.86,zf(1.86)-.03],.02,.02,0x0c0d10)}
  // fronten
  if(rost){d.box(0,1.25,-3.03,1.7,.62,.03,0x16130f);for(let i=0;i<7;i++)d.box(0,1.0+i*.085,-3.055,1.66,.03,.03,i===2?ROST[0]:0x4a443b);d.box(0,.74,-3.07,2.4,.3,.14,0x3a342c);k.stav([-1.15,.76,-3.15],[1.15,.7,-3.15],.03,.06,0x7f786c);d.box(-.7,.72,-3.15,.5,.2,.012,ROST[2])
   for(const s of [-1,1]){skiva(d,s*.98,1.16,-3.0,.17,.08,0x1a1815);ring(k,s*.98,1.16,-3.08,.155,.028,0x8d867a);skiva(l,s*.98,1.16,-3.05,.14,.05,s>0?0x9a937c:0xfff0c8);l.box(s*1.16,.94,-3.0,.1,.1,.06,0xff9a30)}
   d.box(0,2.72,-2.92,2.1,.03,.32,0x2a251f,.12)}
  else{d.box(0,1.2,-3.075,1.56,.5,.03,0x0c0d10);for(let i=0;i<6;i++)k.box(0,1.0+i*.085,-3.1,1.52,.018,.03,0xaab1b8);k.box(0,1.47,-3.09,1.6,.03,.04,CHR);rundbox(d,0,.62,-3.08,2.44,.36,.2,0x2a2e34,.06);d.box(0,.6,-3.19,1.2,.14,.01,0x0c0d10)
   for(const s of [-1,1]){rundbox(d,s*.95,.98,-3.07,.44,.24,.08,0x121418,.04);skiva(l,s*.85,.98,-3.1,.085,.03,0xf6fbff);skiva(l,s*1.04,.98,-3.09,.07,.03,0xf6fbff);l.stav([s*.74,1.085,-3.115],[s*1.14,1.085,-3.1],.016,.02,0xffffff);l.box(s*1.18,.98,-3.0,.05,.16,.1,0xff9a30);skiva(l,s*.8,.62,-3.18,.06,.03,0xfff2cf)}
   d.box(0,2.78,-2.98,2.2,.02,.34,0x14202b,.3)
   // vindavvisaren på taket och sidokjolarna
   b.loft([[-2.0,topp-.02,.96],[-1.5,topp+.3,1.02],[-.8,topp+.5,1.06]].map(([z,y,w])=>[[-w,topp-.06,z],[-w,y-.05,z],[-w+.1,y,z],[w-.1,y,z],[w,y-.05,z],[w,topp-.06,z]]),LK)
   for(const s of [-1,1])b.quad([s*1.24,.62,zb],[s*1.24,3.1,zb],[s*1.2,3.05,-.28],[s*1.22,.62,-.28],LK)}
  // tak: signalhorn, positionsljus, saftblandare
  for(const x of [-.8,-.4,0,.4,.8])l.box(x,topp-(rost?.03:.1),zf(topp-.1)+(rost?.14:.2),.12,.05,.06,rost&&x===.4?0x4a3a20:0xffb347)
  for(const x of rost?[-.5]:[-.45,-.3]){k.stav([x,topp+.1,-2.5],[x,topp+.1,-1.95],.05,.05,CHR);k.stav([x,topp+.1,-2.6],[x,topp+.1,-2.48],.12,.12,CHR)}
  if(rost){d.stav([1.0,.7,-.74],[1.0,3.15,-.74],.13,.13,0x5e4634);d.stav([1.0,3.1,-.74],[1.0,3.3,-.66],.11,.11,0x2c211a);for(let i=0;i<7;i++)d.box(1.0,1.7+i*.12,-.66,.18,.05,.02,0x8b8478)}
  nrskylt(l,rost?-3.17:-3.2,.62,-1)
  // insidan
  d.box(0,1.12,(zb-2.9)/2,2.3,.05,2.0,0x23252a);d.box(0,1.62,-2.72,2.28,.3,.36,rost?0x4a3a2a:0x2a2d34);d.box(-.6,1.8,-2.62,.6,.12,.28,rost?0x382c20:0x1d2025);l.box(-.6,1.84,-2.47,.4,.05,.01,0x2f6f8a);ratt(d,-.6,1.86,-2.12,.23,.95)
  for(const x of [-.6,.6]){const c=rost?0x5b4630:0x3b4452;stol(d,x,1.42,-1.42,.56,c,rost?0x6d5439:0x4a5566);d.box(x,1.24,-1.42,.4,.22,.4,0x1a1c20)}
  if(!rost){d.box(0,1.62,-.94,2.2,.16,.36,0x3b4452);for(let i=0;i<9;i++)d.box(-1.05+i*.05,2.35,-1.0+.02*(i%2),.045,1.1,.02,0x27405c)}
  d.box(0,y1+.16,-1.9,2.3,.03,1.9,rost?0x6b5a45:0xa7a9ab);if(rost){d.stav([0,2.55,-2.72],[0,2.36,-2.72],.004,.004,0xdddddd);d.box(0,2.29,-2.72,.08,.13,.012,0x3f9a42)}
 },rost?ROSTLACK:LACK)
 const logga=(key,f,k)=>duk(key,512,256,(c,w,h)=>{c.lineJoin='round';c.fillStyle=f;c.strokeStyle=k;c.lineWidth=12;c.font='italic 900 104px "Arial Black",Arial';c.strokeText('OLLES',w/2,h*.36,w-40);c.fillText('OLLES',w/2,h*.36,w-40);c.font='900 62px Arial';c.lineWidth=8;c.strokeText('ÅKERI',w/2,h*.74);c.fillText('ÅKERI',w/2,h*.74)
  if(rost){c.globalCompositeOperation='destination-out';for(let i=0;i<110;i++){c.beginPath();c.arc(slump(i,1,3)*w,slump(i,2,3)*h,2+slump(i,3,3)*11,0,7);c.fill()}}}).lam
 const L=logga('lg'+nr,rost?'#e8dfca':'#f0c020',rost?'#4a2e18':'#12314e');for(const s of [-1,1])lapp(m,L,.98,.49,s*1.256,1.34,-2.12+.02,s*PI/2)
 const pan=duk('lp'+nr,512,64,(c,w,h)=>{c.fillStyle=rost?'#d8ceb8':'#f4f4f1';c.font='900 46px Arial';c.fillText('OLLES ÅKERI',w/2,h/2+2)}).lam,p=lapp(m,pan,1.5,.19,0,rost?1.635:1.6,rost?-3.03:-3.075,PI);p.position.z-=.004
 const W=satthjul(m,[[-1.06,-2],[1.06,-2],[-1.06,1.4],[1.06,1.4],[-1.06,2.45],[1.06,2.45]],'tung',.52,.34,{falg:rost?0x7c7060:0xc3c9ce,rost:rost?1:0})
 return {m,lamps,hjul:W,sort:'truck',satH:.95,forplats:[-.6,-1.45],saten:[[-.6,-1.45],[.6,-1.45]]}}
// bygg en bil efter dess nummer. 4996 (Berglunds) byggs i world.js
export function tjanstebil(id){return id===4991?rostTaxi():id===4992?londonTaxi():id===4993?silverTaxi():id===4994||id===4995?dragbil(id):null}
