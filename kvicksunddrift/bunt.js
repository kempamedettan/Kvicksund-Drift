// Kevin 0.211: ritar många små delar i en enda omgång. En gubbe är runt tjugo lösa bitar och en bil åtta, och varje bit kostade ett eget
// anrop till grafikkortet. Här samlas de som har samma form och samma sorts yta, varje bildruta, och ritas tillsammans med var sin
// plats och färg. Det ser likadant ut. Sådant som är genomskinligt, har bild på sig eller lyser ritas som förut.
// KVBUNT.pa=false stänger av det (för att jämföra).
import * as T from './three.js'
const MINST=3,egen=Object.prototype.hasOwnProperty
// bygg(mesh) ber grafikkortet förbereda en ny sorts bunt i bakgrunden, klar(mesh) säger om det är färdigt. Tills dess ritas delarna var för sig,
// annars stod bilden still nästan en tiondels sekund första gången en ny sort dök upp.
export function bunt(bygg,klar){
 const B={pa:true,buntar:0,delar:0},par=new Map(),dolda=[],anv=[];let varv=0
 const duger=m=>m.visible&&!m.transparent&&m.opacity===1&&!m.map&&!m.alphaMap&&!m.envMap&&!m.lightMap&&!m.aoMap&&!m.emissiveMap&&!m.normalMap&&!m.bumpMap&&!m.specularMap&&!m.wireframe&&!m.alphaTest&&!m.alphaHash&&!m.polygonOffset&&m.depthTest&&m.depthWrite&&m.colorWrite&&m.blending===T.NormalBlending&&!m.clippingPlanes&&!m.stencilWrite&&!m.defines&&(egen.call(m,'onBeforeCompile')===egen.call(m,'customProgramCacheKey'))
 const sorten=new WeakMap()   // material -> sort som text, eller '' om det inte går
 function sort(m){let s=sorten.get(m);if(s===undefined||s.v!==m.version){
   const t=m.isMeshLambertMaterial?'l':m.isMeshPhongMaterial?'p':m.isMeshBasicMaterial?'b':''
   s={v:m.version,t:t&&duger(m)?[t,m.flatShading|0,m.side,m.shadowSide??'',m.vertexColors|0,m.fog|0,m.toneMapped|0,m.specular?.getHex()??'',m.shininess??'',m.dithering|0,egen.call(m,'customProgramCacheKey')?m.customProgramCacheKey():''].join():''};sorten.set(m,s)}return s.t}
 // hör delen till en bunt? Svaret sparas på delen tills form, yta eller skugga byts
 function plats(o){
  const m=o.material,g=o.geometry;let b=o.kvBunt
  if(b&&b.g===g&&b.m===m&&b.v===m.version&&b.c===o.castShadow&&b.r===o.receiveShadow&&!(b.p?.bort))return b.p
  const s=!Array.isArray(m)&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.morphTargetInfluences&&!o.customDepthMaterial&&!egen.call(o,'onBeforeRender')&&!egen.call(o,'onAfterRender')&&!g.isInstancedBufferGeometry?sort(m):''
  let p=null;if(s){const k=g.id+'|'+s+'|'+(o.castShadow|0)+(o.receiveShadow|0);p=par.get(k);if(!p)par.set(k,p={k,g,l:[],m,cs:o.castShadow,rs:o.receiveShadow,mesh:null,tak:0,varv:0,bort:false})}
  o.kvBunt={g,m,v:m.version,c:o.castShadow,r:o.receiveShadow,p};return p}
 // sneda lägen (skjuvning) och spegelvända delar får fel ljus i en bunt
 function rak(e){
  const a=e[0],b=e[1],c=e[2],d=e[4],f=e[5],g=e[6],h=e[8],i=e[9],j=e[10],x=a*a+b*b+c*c,y=d*d+f*f+g*g,z=h*h+i*i+j*j,p=a*d+b*f+c*g,q=a*h+b*i+c*j,r=d*h+f*i+g*j
  return p*p<1e-6*x*y&&q*q<1e-6*x*z&&r*r<1e-6*y*z&&a*(f*j-g*i)-b*(d*j-g*h)+c*(d*i-f*h)>0}
 let F=null,mask=1
 function ga(o){
  if(!o.visible)return
  if(o.isMesh&&o.layers.mask&mask&&o.renderOrder===0){const m=o.material;
   if(m.visible&&!m.transparent&&m.opacity===1&&!(m.emissive&&m.emissive.r+m.emissive.g+m.emissive.b>0)){const p=plats(o)
    if(p&&rak(o.matrixWorld.elements)){
     if(!o.frustumCulled||F.intersectsObject(o)){if(p.varv!==varv){p.varv=varv;p.l.length=0;anv.push(p)}p.l.push(o)}
     else if(!o.castShadow){dolda.push(o,o.layers.mask);o.layers.mask=0}}}}   // syns inte och kastar ingen skugga: three.js behöver inte kolla en gång till
  const c=o.children;for(let i=0,n=c.length;i<n;i++)ga(c[i])}
 function mesh(p,n){
  const gammal=p.mesh?.material;p.mesh?.dispose()
  p.tak=Math.max(16,Math.ceil(n*1.5));const m=gammal||p.m.clone();if(!gammal&&egen.call(p.m,'onBeforeCompile')){m.onBeforeCompile=p.m.onBeforeCompile;m.customProgramCacheKey=p.m.customProgramCacheKey}   // snön på marken och blänket i lacken följer med
  m.color.setRGB(1,1,1);if(m.emissive)m.emissive.setRGB(0,0,0);m.userData={}
  const o=p.mesh=new T.InstancedMesh(p.g,m,p.tak);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(p.tak*3),3)
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor.setUsage(T.DynamicDrawUsage)
  o.frustumCulled=false;o.matrixAutoUpdate=false;o.castShadow=p.cs;o.receiveShadow=p.rs;o.userData.ingenSno=o.userData.bunt=true
  if(!gammal){p.klar=false;setTimeout(()=>{try{bygg(o)}catch(e){console.error(e)}})}}
 // före bilden: samla delarna ur listan L med det som syns, göm originalen och lägg buntarna i listan
 B.fore=(kamera,frustum,L)=>{
  B.efter();if(!B.pa)return
  varv++;F=frustum;mask=kamera.layers.mask;anv.length=0;B.buntar=B.delar=0
  for(let i=0,n=L.length;i<n;i++){const o=L[i];if(o.isGroup&&o.visible)ga(o)}
  for(const p of anv){const l=p.l,n=l.length;if(n<MINST)continue
   if(!p.mesh||p.tak<n)mesh(p,n)
   if(!p.klar&&!(p.klar=klar(p.mesh)))continue
   const o=p.mesh,A=o.instanceMatrix,K=o.instanceColor,a=A.array,k=K.array
   for(let i=0,j=0,q=0;i<n;i++){const d=l[i],e=d.matrixWorld.elements,c=d.material.color;for(let z=0;z<16;z++)a[j++]=e[z];k[q++]=c.r;k[q++]=c.g;k[q++]=c.b;dolda.push(d,d.layers.mask);d.layers.mask=0}
   A.clearUpdateRanges();A.addUpdateRange(0,n*16);A.needsUpdate=true;K.clearUpdateRanges();K.addUpdateRange(0,n*3);K.needsUpdate=true
   o.count=n;o.layers.mask=mask;L.push(o);B.buntar++;B.delar+=n}
  if(varv%600===0)for(const p of par.values()){   // buntar som inte har använts på länge
   if(varv-p.varv>1800){if(p.mesh){p.mesh.dispose();p.mesh.material.dispose()}p.bort=true;p.l.length=0;par.delete(p.k)}}}
 // efter bilden: allt som det var
 B.efter=()=>{for(let i=0;i<dolda.length;i+=2)dolda[i].layers.mask=dolda[i+1];dolda.length=0}
 return globalThis.KVBUNT=B}
