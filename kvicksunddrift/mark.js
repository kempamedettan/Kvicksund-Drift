// Oskar 0.249: markens struktur, slitage och grusiga kanter. Från 0.258 på hela kartan: strukturen ligger överallt, och kanterna, hjulspåren och
// skuggorna räknar grafikkortet ut runt spelaren (folj, ritas av kartor() i natur.js). Rutorna i OMR har en egen, noggrannare mask.
// Marken ritas som förut av surface() i world.js. Här får dess material två svaga bilder ovanpå färgerna (mark-asfalt.jpg och
// mark-grus.jpg, omgjorda till grått från Poly Haven: asphalt_04 och floor_pebbles_01, CC0) och en mask som räknas ut ur ytorna:
// röd = hur mycket grus som ligger vid kanten mellan asfalt och grus eller gräs, grön = slitage (hjulspår och oljefläckar).
// Sorten avgörs av färgen: grön = gräs, varm = grus, ljus = målning, annars asfalt. #gammalmark i adressen visar marken som förut.
const {hypot,min,max,floor,abs,sin,cos,PI}=Math
const N=1024
// [mitten], halva sidan, brunnar [x,z], lagningar [x, z, riktning, längd, bredd, färg], hur många sprickor, linjer där bilar står parkerade [x,z,x,z]
const OMR=[
 {mitt:[-8,-462],halv:116,sprickor:60,
  brunn:[[-53.5,-430],[-57,-462],[-24,-459.5],[-17.4,-430],[12,-392],[-66.3,-452]],
  lagning:[[-55,-446,1.36,6,1.5,0x57585b],[-60.5,-470,1.4,4.5,1.8,0x57585b],[-14.8,-438,1.4,5,1.1,0x505257],[-67,-433,1.35,7,1,0x58575b]],
  park:[[-53.4,-479],[-52.4,-468],[-50.9,-458],[-48.5,-447],[-45.8,-433],[-44.3,-420.2]]}]
for(const o of OMR){o.m=2*o.halv/N;o.x0=o.mitt[0]-o.halv;o.z0=o.mitt[1]-o.halv;o.pa={value:o.test?0:1}}
// v = är man i testområdet? Strukturen tonas fram på en sekund
export function tick(v,dt){for(const o of OMR)if(o.test){o.pa.value=max(0,min(1,o.pa.value+(v?1:-1)*min(.1,dt||0)));if(o.smatt)o.smatt.visible=o.pa.value>.5}}
let O=OMR[0],M,X0,Z0,slag,hojd;const valj=o=>{O=o;M=o.m;X0=o.x0;Z0=o.z0;slag=o.slag;hojd=o.hojd}
const PA=!/gammalmark/i.test(location.hash)
// masken som följer med spelaren: karta (röd grus, grön slitage, blå skugga) och plats (mitten x, z, sidan, 1 när den är ritad)
export const folj=PA&&!globalThis.KVCPU?{karta:{value:null},plats:{value:{x:0,y:0,z:320,w:0}},spar:null}:null
// knappen Grafik på startsidan: hög är nya marken och gräset, låg är den gamla släta marken och det enklare gräset. Byts direkt, sparas i webbläsaren
export const kval={hog:true}
try{kval.hog=localStorage.getItem('kvd.grafik')!=='lag'}catch{}
const bilder={value:0};let laddat=false
function satt(){bilder.value=laddat&&kval.hog?1:0;for(const o of OMR){o.pa.value=kval.hog?1:0;if(o.smatt)o.smatt.visible=kval.hog}
 const b=globalThis.document?.getElementById?.('kval');if(b){b.hidden=!folj;b.textContent='Grafik: '+(kval.hog?'Hög':'Låg');b.onclick=()=>{kval.hog=!kval.hog;try{localStorage.setItem('kvd.grafik',kval.hog?'hog':'lag')}catch{}satt()}}}
satt()
// samma sorter som sort() nedan, i shadern. Mättat gult och rött (sand, åkrar, tegel) räknas varken som grus eller asfalt
export const KLASS=`vec4 klass(vec3 q){float l=dot(q,vec3(.3,.59,.11)),s=(q.r-q.b)/max(1e-4,max(q.r,max(q.g,q.b)));bool g=q.g>q.r*1.02&&q.g>q.b*1.3||q.b<q.r*.36&&q.g>q.r*.9,r=!g&&s>.3&&s<.56&&l>.1,a=!g&&!r&&s<.56&&(l<=.42||l>.6);return vec4(g||r?1.:0.,r||a?1.:0.,0.,0.);}`
// hjulspåren på alla vägar, som remsor sedda uppifrån
function hjulspar(D){const p=[],ix=[]
 for(const v of D.roads){const [q,w,,,grus]=v;if(grus||w<5||v.hide)continue;const f=w>=6?w/4:0
  for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[c,d]=q[i],l=hypot(c-a,d-b);if(l<.01)continue;const u=-(d-b)/l,t=(c-a)/l
   for(const s of f?[-1,1]:[0])for(const k of [-.78,.78]){const r=s*f+k,n=p.length/3;for(const [x,z,o] of [[a,b,-.3],[c,d,-.3],[c,d,.3],[a,b,.3]])p.push(x+u*(r+o),0,z+t*(r+o));ix.push(n,n+1,n+2,n,n+2,n+3)}}}
 return {p:new Float32Array(p),ix:new Uint32Array(ix)}}
// mjuka skuggor där hus, buskar och träd möter marken, och tätare grus. #gammalmys stänger av (mys.js)
export const MYS=PA&&!/gammalmys/i.test(location.hash)
export const plattor=[],buskar=[]   // [x, z, radie, styrka], fylls av site() i platser.js. plattor: [x, z, bredd, djup, vinkel], hus och uteplatser från stensjo.js
export const grasu={gKarta:{value:null},gPa:OMR[0].pa},gplats=[OMR[0].mitt[0]-OMR[0].halv,OMR[0].mitt[1]-OMR[0].halv,2*OMR[0].halv]   // gräset i natur.js läser samma karta
// vad som finns i en punkt i testområdet: sort, hur mycket grus, hur mycket skugga, och om det står något där
export function vid(x,z){const o=OMR[0];if(!o.kvar)return null;const i=floor((x-o.x0)/o.m),j=floor((z-o.z0)/o.m);if(i<0||j<0||i>=N||j>=N)return null;const k=j*N+i,u=o.kvar.ut;return {sort:o.kvar.slag[k],kant:u[k*4]/255,skugga:u[k*4+2]/255,tak:o.kvar.tak[k]>.5}}
const h1=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)}   // samma slump för alla spelare
const sort=(r,g,b)=>g>r*1.02&&g>b*1.3||b<r*.36&&g>r*.9?1:(r-b)/max(r,g,b)>.3&&.3*r+.59*g+.11*b>.1?2:.3*r+.59*g+.11*b>.42?0:3   // 1 gräs, 2 grus, 3 asfalt, 0 annat (linjära färger)
export const hela=PA&&!globalThis.KVCPU
const iRutan=(x0,z0,x1,z1)=>OMR.some(o=>x1>o.x0&&x0<o.x0+2*o.halv&&z1>o.z0&&z0<o.z0+2*o.halv)

// vilken sort som ligger överst i varje punkt, och på vilken höjd. Vägmålning räknas inte
let matt=null   // matt = samma struktur för lagningar och lock, som ligger strax ovanpå
function rita(rutor){
 slag=O.slag=new Uint8Array(N*N);hojd=O.hojd=new Float32Array(N*N).fill(-1e9)
 for(const {p,c} of rutor)for(let i=0;i<p.length;i+=9){
  const ax=(p[i]-X0)/M-.5,az=(p[i+2]-Z0)/M-.5,bx=(p[i+3]-X0)/M-.5,bz=(p[i+5]-Z0)/M-.5,cx=(p[i+6]-X0)/M-.5,cz=(p[i+8]-Z0)/M-.5
  const x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(N-1,floor(max(ax,bx,cx))),z0=max(0,Math.ceil(min(az,bz,cz))),z1=min(N-1,floor(max(az,bz,cz)));if(x0>x1||z0>z1)continue
  const r=c[i],g=c[i+1],b=c[i+2];if(.3*r+.59*g+.11*b>.6)continue
  const d=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);if(abs(d)<1e-9)continue
  const s=sort(r,g,b)
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
   const v=((x-ax)*(cz-az)-(cx-ax)*(z-az))/d,w=((bx-ax)*(z-az)-(x-ax)*(bz-az))/d;if(v<-1e-4||w<-1e-4||v+w>1.0001)continue
   const y=p[i+1]+(p[i+4]-p[i+1])*v+(p[i+7]-p[i+1])*w,k=z*N+x;if(y>hojd[k]){hojd[k]=y;slag[k]=s}}}
}
const ruta=(x,z)=>{const i=floor((x-X0)/M),j=floor((z-Z0)/M);return i<0||j<0||i>=N||j>=N?-1:j*N+i}
// medelvärde över (2r+1)² rutor, två gånger blir det mjukt
function sudda(a,r){const b=new Float32Array(N*N),n=2*r+1
 for(const [d,e] of [[1,N],[N,1]]){for(let j=0;j<N;j++){let s=0;const o=j*e;for(let i=-r;i<=r;i++)s+=a[o+max(0,i)*d];for(let i=0;i<N;i++){b[o+i*d]=s/n;s+=a[o+min(N-1,i+r+1)*d]-a[o+max(0,i-r)*d]}}a.set(b)}
 return a}

function slitage(D){
 const cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true});c.fillStyle='#000';c.fillRect(0,0,N,N);c.setTransform(1/M,0,0,1/M,-X0/M,-Z0/M);c.lineCap='round';c.lineJoin='round'
 const spar=(p,r,w,a)=>{c.strokeStyle='rgba(255,255,255,'+a+')';c.lineWidth=w;c.beginPath();p.forEach(([x,z],i)=>{const A=p[max(0,i-1)],B=p[min(p.length-1,i+1)],l=hypot(B[0]-A[0],B[1]-A[1])||1,u=x-(B[1]-A[1])/l*r,v=z+(B[0]-A[0])/l*r;i?c.lineTo(u,v):c.moveTo(u,v)});c.stroke()}
 // hjulspåren i körfälten
 for(const [p,w,,,grus] of D.roads){if(grus||w<5||!p.some(([x,z])=>ruta(x,z)>=0))continue;const f=w>=6?w/4:0;for(const s of f?[-1,1]:[0])for(const k of [-.78,.78])for(const [b,a] of [[.75,.12],[.38,.16]])spar(p,s*f+k,b,a)}
 // parkeringsrutorna: två linjer bredvid varandra. Mörkt där motorn står, och spår av däcken
 const L=(D.paint||[]).filter(([x,z,,l,w])=>w<=.11&&l>4.4&&l<5.2&&ruta(x,z)>=0)
 L.forEach(([x,z,a],i)=>{const q=L.find(([u,v,b],j)=>j>i&&abs(sin(a-b))<.05&&hypot(u-x,v-z)<3.1);if(!q)return
  const mx=(x+q[0])/2,mz=(z+q[1])/2,n=i*7+floor(abs(mx)*3),at=(f,r)=>[mx+cos(a)*f-sin(a)*r,mz+sin(a)*f+cos(a)*r]
  for(const k of [-.7,.7])spar([at(-2.3,k),at(2.3,k)],0,.24,.1)
  for(let k=0;k<4;k++){const [u,v]=at((h1(n+k)<.5?-1:1)*(1.1+h1(n+k+9)*.5),(h1(n+k+20)-.5)*.8),r=.16+h1(n+k+30)**2*.55,g=c.createRadialGradient(u,v,0,u,v,r),s=.25+.45*h1(n+k+40);g.addColorStop(0,'rgba(255,255,255,'+s+')');g.addColorStop(.6,'rgba(255,255,255,'+s*.6+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(u-r,v-r,2*r,2*r)}})
 // raderna utan målade rutor i D.paint
 if(O.park)for(let i=1;i<O.park.length;i++){const [a,b]=O.park[i-1],[e,f]=O.park[i],l=hypot(e-a,f-b);for(let d=1.3;d<l;d+=2.6){const n=i*50+d*3,x=a+(e-a)*d/l+(h1(n)-.5)*1.4,z=b+(f-b)*d/l+(h1(n+1)-.5),r=.2+h1(n+2)**2*.55,s=.25+.45*h1(n+3),g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,'rgba(255,255,255,'+s+')');g.addColorStop(.6,'rgba(255,255,255,'+s*.6+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)}}
 return c.getImageData(0,0,N,N).data}

// skuggan intill det som står på marken: smal och mörk närmast, bred och svag längre ut
function skuggor(D){
 const cv=document.createElement('canvas');cv.width=cv.height=N;const rit=(f)=>{const c=cv.getContext('2d',{willReadFrequently:true});c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,N,N);c.setTransform(1/M,0,0,1/M,-X0/M,-Z0/M);f(c);const d=c.getImageData(0,0,N,N).data,a=new Float32Array(N*N);for(let k=0;k<N*N;k++)a[k]=d[k*4]/255;return a}
 const nara=(x,z,r)=>x+r>X0&&x-r<X0+N*M&&z+r>Z0&&z-r<Z0+N*M
 const hus=rit(c=>{c.fillStyle='#fff';for(const [x,z,w,d,a] of [...D.fixtures,...plattor]){if(!(w*d>.5)||!nara(x,z,w+d))continue;c.save();c.translate(x,z);c.rotate(a);c.fillRect(-w/2,-d/2,w,d);c.restore()}})
 const mjuk=rit(c=>{const boll=(x,z,r,s)=>{if(!nara(x,z,r))return;const g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,'rgba(255,255,255,'+s+')');g.addColorStop(.55,'rgba(255,255,255,'+s*.8+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)}
  for(const q of buskar)boll(...q);for(const [x,z,h] of D.trees||[])if(h>0&&h<40)boll(x,z,min(4.5,h*.34),.3)})
 const a=sudda(sudda(Float32Array.from(hus),1),2),b=sudda(sudda(Float32Array.from(hus),6),5)
 for(let k=0;k<N*N;k++)a[k]=min(1,a[k]*.95+b[k]*.95+mjuk[k])
 return [a,hus]}

// ground = markrutorna i world.js, innan de slås ihop
export function material(T,D,ground){
 const t0=performance.now(),masker=OMR.map(o=>{valj(o);rita([...ground].filter(({i,j})=>iRutan(i*144,j*144,i*144+144,j*144+144)))
 const e1=new Float32Array(N*N),e2=new Float32Array(N*N),ut=new Uint8Array(N*N*4),w=slitage(D),[sk,tak]=MYS?skuggor(D):[null,null]
 for(let k=0;k<N*N;k++){e1[k]=slag[k]===1||slag[k]===2?1:0;e2[k]=slag[k]===2||slag[k]===3?1:0}
 for(const a of [e1,e2]){sudda(a,4);sudda(a,2)}
 for(let k=0;k<N*N;k++){const s=slag[k],e=s===3?e1[k]:s===1?e2[k]*.8:s===2?.55:0;ut[k*4]=255*min(1,e*1.9);ut[k*4+1]=s===3?w[k*4]:0;ut[k*4+2]=sk?255*sk[k]:0;ut[k*4+3]=255}
 if(MYS)o.kvar={slag,ut,tak}
 const mask=new T.DataTexture(ut,N,N,T.RGBAFormat);mask.magFilter=T.LinearFilter;mask.minFilter=T.LinearMipmapLinearFilter;mask.generateMipmaps=true;mask.needsUpdate=true;return mask})
 if(MYS)grasu.gKarta.value=masker[0]
 folj.spar=hjulspar(D)
 const pa=bilder;let kvar=2
 const bild=f=>{const t=new T.TextureLoader().load(f,()=>{if(!--kvar){laddat=true;satt()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}   // saknas en bild ser marken ut som förut
 const asf=bild('./mark-asfalt.jpg'),gru=bild('./mark-grus.jpg'),m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.userData.nyckel='mark'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{mAsf:{value:asf},mGru:{value:gru},mFolj:folj.karta,mFp:folj.plats,...Object.fromEntries(masker.map((q,i)=>['mMask'+i,{value:q}])),mPa:pa,snoK:{value:0}})   // vader.js lägger in sin egen snoK
  s.vertexShader='varying vec2 vMark;varying vec3 vRen;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMark=position.xz;vRen=color.rgb;')
  s.fragmentShader=(/uniform float snoK/.test(s.fragmentShader)?'':'uniform float snoK;\n')+'varying vec2 vMark;varying vec3 vRen;uniform sampler2D mAsf,mGru,'+OMR.map((_,i)=>'mMask'+i)+',mFolj;uniform vec4 mFp;uniform float mPa;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec2 p=vMark,r=vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6),px=dFdx(p),py=dFdy(p),rx=dFdx(r),ry=dFdy(r);float av=distance(cameraPosition.xz,p),k=mPa*(1.-smoothstep(220.,300.,av));vec4 m=vec4(0.);
if(mPa>0.&&mFp.w>.5&&av<112.){vec2 q=(p-mFp.xy)/mFp.z;m=textureGrad(mFolj,vec2(q.x+.5,.5-q.y),vec2(px.x,-px.y)/mFp.z,vec2(py.x,-py.y)/mFp.z)*(1.-smoothstep(80.,112.,av));}
${OMR.map((o,i)=>`{vec2 o=abs(p-vec2(${o.mitt[0].toFixed(1)},${o.mitt[1].toFixed(1)}));float a=max(o.x,o.y);if(mPa>0.&&a<${(o.halv-1).toFixed(1)})m=mix(m,textureGrad(mMask${i},(p-vec2(${o.x0.toFixed(1)},${o.z0.toFixed(1)}))/${(2*o.halv).toFixed(1)},px/${(2*o.halv).toFixed(1)},py/${(2*o.halv).toFixed(1)}),1.-smoothstep(${(o.halv-16).toFixed(1)},${(o.halv-1).toFixed(1)},a));}`).join('\n')}
if(k>0.){
 vec3 q=vRen,c=diffuseColor.rgb;float l=dot(q,vec3(.3,.59,.11)),mat=(q.r-q.b)/max(1e-4,max(q.r,max(q.g,q.b))),torr=1.-step(.56,mat),gras=max(step(q.r*1.02,q.g)*step(q.b*1.3,q.g),step(q.b,q.r*.36)*step(q.r*.9,q.g)),grus=(1.-gras)*torr*step(.3,mat)*step(.1,l),mal=step(.6,l)*step(mat,.3),asf=(1.-gras)*(1.-grus)*torr*step(l,.42);
 float a1=textureGrad(mAsf,p/4.,px/4.,py/4.).r-.5,a2=textureGrad(mAsf,r/19.,rx/19.,ry/19.).r-.5,g1=textureGrad(mGru,p/2.6,px/2.6,py/2.6).r-.5,g2=textureGrad(mAsf,r/9.,rx/9.,ry/9.).r-.5;
 c*=1.+asf*(a1*.6+a2*.75)+grus*(g1*.95+g2*.5)*(1.-.8*snoK)+gras*a2*.45*(1.-snoK);
 c*=1.-asf*m.g*(.62+a1);
 c=mix(c,vec3(.1,.1,.11),mal*smoothstep(.04,.2,a1+a2*.6)*.4);
 float s=(asf+gras)*smoothstep(-.07,.07,g1+.5-mix(.95,.2,m.r))*step(.03,m.r)*(1.-.85*snoK);
 c=mix(c,vec3(.33,.285,.205)*(1.+g1*1.1+g2*.5),s*.9);
 ${MYS?`// gruset: varje sten har sin egen ton och en ljus och en mörk sida
 float gs=max(s,grus);if(gs>.02){vec2 w=p*17.+vec2(g2,a2)*2.,ci=floor(w);float fin=1.-smoothstep(.25,.9,max(length(px),length(py))*17.),h=fract(sin(dot(ci,vec2(127.1,311.7)))*43758.5453),h3=fract(h*57.3),st=smoothstep(.62,.3,length((fract(w)-.5)*vec2(1.,1.2+h3*.6)));
  float rel=textureGrad(mGru,(p+vec2(.03,.018))/1.3,px/1.3,py/1.3).r-textureGrad(mGru,(p-vec2(.03,.018))/1.3,px/1.3,py/1.3).r;
  vec3 ton=mix(vec3(.88,.93,1.06),vec3(1.12,.99,.84),h3);
  c*=mix(vec3(1.),ton*(.74+.5*h*st+.22*st),gs*fin*.75*(1.-.8*snoK));c*=1.+gs*rel*1.1*(1.-.8*snoK);c*=1.+gs*a2*.5;}
 c*=1.-m.b*vec3(.64,.6,.52)*(1.-.35*snoK);`:''}
 diffuseColor.rgb=mix(diffuseColor.rgb,c,k);
}}`)}
 m.customProgramCacheKey=()=>'mark'
 matt=new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});matt.userData.nyckel='mark';matt.onBeforeCompile=m.onBeforeCompile;matt.customProgramCacheKey=m.customProgramCacheKey
 globalThis.KVmark={ms:performance.now()-t0,pa}
 return m}

// samma struktur på andra ytor (de nya vägarna i vagar.js)
export function struktur(m){if(matt){m.userData.nyckel='mark';m.onBeforeCompile=matt.onBeforeCompile;m.customProgramCacheKey=matt.customProgramCacheKey}return m}

// sprickor, lagningar och brunnslock: tunna ytor ovanpå asfalten
export function smasaker(T,scene){if(matt)for(const o of OMR){valj(o);smatt(T,scene)}}
function smatt(T,scene){
 const pos=[],col=[],farg=k=>{const c=new T.Color(k);return [c.r,c.g,c.b]},asfalt=(x,z)=>slag[ruta(x,z)]===3
 const lapp=(P,c)=>{if(!P.every(([x,z])=>asfalt(x,z)))return;for(let i=1;i<P.length-1;i++){const t=[P[0],P[i],P[i+1]].map(([x,z])=>[x,hojd[ruta(x,z)]+.01,z]);if((t[1][2]-t[0][2])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][2]-t[0][2])<0)t.reverse();for(const v of t){pos.push(...v);col.push(...c)}}}
 const MORK=farg(0x35363c)
 const spann=O.halv*1.15;for(let i=0,n=0;i<1500&&n<O.sprickor;i++){let x=O.mitt[0]+(h1(i)-.5)*spann,z=O.mitt[1]+(h1(i+500)-.5)*spann,a=h1(i+900)*6.28;if(!asfalt(x,z))continue;n++
  const l=5+floor(h1(i+1300)*9);for(let k=0;k<l;k++){a+=(h1(i*31+k)-.5)*1.1;const d=.35+h1(i*17+k)*.45,b=(.012+.012*h1(i+k))*(1-k/l*.6),X=x+cos(a)*d,Z=z+sin(a)*d,u=-sin(a)*b,v=cos(a)*b;lapp([[x-u,z-v],[X-u,Z-v],[X+u,Z+v],[x+u,z+v]],MORK);x=X;z=Z}}
 for(const [x,z,a,l,b,k] of O.lagning){const P2=farg(k);for(let f=0;f<l;f+=.5)for(let r=-b/2;r<b/2-.01;r+=b/2){const at=(f,r)=>[x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r],e=min(l,f+.5);lapp([at(f,r),at(e,r),at(e,r+b/2),at(f,r+b/2)],P2)}}
 for(const [x,z] of O.brunn)for(const [R,c] of [[.4,0x7a7a7a],[.33,0x3c3e43]])lapp([...Array(14)].map((_,i)=>[x+cos(i*PI/7)*R,z+sin(i*PI/7)*R]),farg(c))
 const g=new T.BufferGeometry(),n=new Float32Array(pos.length);for(let i=1;i<n.length;i+=3)n[i]=1
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.computeBoundingSphere()
 const o=new T.Mesh(g,matt);o.receiveShadow=true;o.matrixAutoUpdate=false;o.still=true;o.userData.chunk=[...O.mitt];o.name='marksmatt';O.smatt=o;o.visible=kval.hog;scene.add(o)
 O.slag=O.hojd=null}
