// Oskar 0.281: allt runt ICA och bron i Grafik Hög: Piren med räcket, hoppet, borden, vinschen och kedjan, vita huset, staketen, garagelängan,
// släpkärran och stenarna vid vattnet. Modellerna ligger i piren-saker.bin och byggs i Blender av bygg-piren.py (ändra där, inte i binärfilen).
// Allt annat som är byggt av lådor i området (OMR) får rundade kanter och en riktig yta efter sin färg, se sort().
// Det gamla ligger kvar och visas i Grafik Låg. Där står också krockytorna: flyttar man något måste det göras i world.js, platser.js eller garagelangan.js.
// Bilderna pir-*.jpg är omgjorda från Poly Haven (CC0): rough_wood, concrete_floor_worn_001, grey_roof_tiles, rusty_metal_02, green_metal_rust,
// lifebuoy och namaqualand_boulder_04. ica-panel och ica-betong är samma som på ICA. #gammalpir visar det gamla.
import * as T from './three.js'
import {kval} from './mark.js'
import {V as SIX} from './sixtenbas.js'
import {GRIND,HALV} from './garagelangan.js'
const {sin,cos,PI,hypot,abs,min,max,atan2,round}=Math
const pa=()=>!globalThis.KVCPU&&!/gammalpir/i.test(location.hash)
const MITT=[70,-210],NARA=[240,280]   // tänds innanför det första avståndet, släcks utanför det andra
// området [x0,x1,z0,z1], och det som lämnas i fred (ICA har egen modell i icabron.js)
const OMR=[-12,152,-262,-155],INTE=[[44,94,-154,-106]]
const PIR=[[33.5,-238.4],[40.4,-245.6],[52,-250.4],[57.2,-241],[48,-236.2]],HUS=[36.75,-229.12,1.1105],LANGA=[77.63,-238.97,-.8655,2.35],KARRA=(()=>{const [X,Z,A]=LANGA;return [X+cos(A)*8-sin(A)*7.4,Z+sin(A)*8+cos(A)*7.4,A+.35]})()

// ---------------------------------------------------------------- ytorna. Bilderna är ljusa runt 0,4, så att färgen ger tonen
const YT={},bilder=new Map();let kvarBild=0
const bild=(f,farg)=>{if(bilder.has(f))return bilder.get(f);const t=new T.Texture();t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(farg)t.colorSpace=T.SRGBColorSpace;bilder.set(f,t);return t}
const LADUV={   // var på bilden varje punkt på en låda hamnar, i meter. q = punkten, S = lådans mått, n = sidan
 tra:'bool X=S.x>=S.y&&S.x>=S.z,Y=!X&&S.y>=S.z;float l=X?q.x:Y?q.y:q.z,a=X?(abs(n.y)>.5?q.z:q.y):Y?(abs(n.x)>.5?q.z:q.x):(abs(n.y)>.5?q.x:q.y);if(X?abs(n.x)>.5:Y?abs(n.y)>.5:abs(n.z)>.5){l=X?q.y:Y?q.x:q.y;a=X||Y?q.z:q.x;}U=vec2(a,l)/1.1;',
 panel:'U=(abs(n.y)>.5?q.xz:abs(n.x)>.5?vec2(q.z,q.y):vec2(q.x,q.y))/2.7;',
 liggande:'U=(abs(n.y)>.5?q.xz:abs(n.x)>.5?vec2(q.y,q.z):vec2(q.y,q.x))/2.7;',
 pannor:'bool Z=abs(instanceMatrix[2].y)*S.x>abs(instanceMatrix[0].y)*S.z;U=(abs(n.y)>.5?(Z?q.xz:q.zx):abs(n.x)>.5?vec2(q.z,q.y):vec2(q.x,q.y))/2.4;',
 betong:'U=(abs(n.y)>.5?q.xz:abs(n.x)>.5?vec2(q.z,q.y):vec2(q.x,q.y))/2.2;',
 lack:'U=(abs(n.y)>.5?q.xz:abs(n.x)>.5?vec2(q.z,q.y):vec2(q.x,q.y))/1.4;',slat:''}
// lådans kanter rundas i shadern, så att fasen blir lika bred (1,4 cm) hur stor lådan än är
function lador(k,m){const uv=LADUV[k];m.customProgramCacheKey=()=>'pirlada'+k
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{vec3 S=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));float f=min(.014,.28*min(S.x,min(S.y,S.z)));
transformed=position-sign(position)*(1.-abs(normal))*f/S;
${uv?`vec3 q=transformed*S,n=normal;vec2 U;${uv}U+=fract(instanceMatrix[3].xz*vec2(.731,.417));vMapUv=U;vNormalMapUv=U;`:''}}`)}
 return m}
function ytorna(){
 const L=(f,n,hv=true,K=T.MeshLambertMaterial,o={})=>{const m=new K({vertexColors:hv,map:bild(f,true),normalMap:bild(f+'-n'),...o});m.color.setRGB(2.5,2.5,2.5);m.normalScale.set(n,n);return m},P=T.MeshPhongMaterial
 for(const hv of [1,0]){const s=hv?'':'L',v=(k,m)=>YT[k+s]=hv?m:lador(k,m)
  v('tra',L('pir-tra',1.1,!!hv));v('panel',L('ica-panel',1.3,!!hv));v('betong',L('ica-betong',1,!!hv));v('lack',L('pir-lack',.5,!!hv,P,{specular:0x3a3e42,shininess:42}));v('slat',new P({vertexColors:!!hv,specular:0x2a2d30,shininess:38}))
  if(!hv){v('liggande',L('ica-panel',1.3,false));v('pannor',L('pir-pannor',1.4,false))}}
 YT.golv=L('pir-golv',1.3);YT.tak=L('pir-golv',.9);YT.rost=L('pir-rost',1.1,true,P,{specular:0x24221f,shininess:22})
 YT.gummi=new T.MeshLambertMaterial({vertexColors:true});YT.duk=new P({vertexColors:true,specular:0x2c2624,shininess:26,side:T.DoubleSide});YT.ljus=new T.MeshBasicMaterial({vertexColors:true})
 YT.boj=new P({map:bild('pir-boj',true),specular:0x333333,shininess:40});YT.sten=new T.MeshLambertMaterial({map:bild('pir-sten',true),normalMap:bild('pir-sten-n')});YT.sten.color.setRGB(1.5,1.55,1.6)
 YT.rund=new P({specular:0x34383c,shininess:46});YT.slatrund=new P({specular:0x202224,shininess:30})
 YT.grus=new T.MeshLambertMaterial({map:bild('mark-grus',true),side:T.DoubleSide,color:0xd8cdbb})
 // fönsterglas som speglar himlen, samma som på ICA
 YT.glas=new T.MeshLambertMaterial({vertexColors:true});YT.glas.customProgramCacheKey=()=>'pirglas'
 YT.glas.onBeforeCompile=s=>{s.vertexShader='varying vec3 iW,iN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmat4 iM=modelMatrix;\n#ifdef USE_INSTANCING\niM=modelMatrix*instanceMatrix;\n#endif\niW=(iM*vec4(position,1.)).xyz;iN=mat3(iM)*normal;')
  s.fragmentShader='varying vec3 iW,iN;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 v=normalize(iW-cameraPosition),n=normalize(iN),r=reflect(v,n);float fr=.2+.7*pow(1.-abs(dot(v,n)),3.);r.x+=sin(iW.y*3.1+iW.x*1.7)*.02;
vec3 him=mix(vec3(.1,.14,.08),mix(vec3(.62,.72,.8),vec3(.2,.38,.62),smoothstep(0.,.6,r.y)),smoothstep(-.12,.16+.05*sin(atan(r.z,r.x)*17.),r.y));diffuseColor.rgb=mix(diffuseColor.rgb,him,fr);}`)}
 // nätet i staketen: flätad tråd med 5 cm rutor, en bild är 40 cm
 const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d'),q=64
 for(const [w,f] of [[6,'#5f676a'],[3.4,'#c3c9cb']]){c.strokeStyle=f;c.lineWidth=w;for(let i=-8;i<17;i++)for(const s of [1,-1]){c.beginPath();for(let k=0;k<=16;k++){const y=k*q/2,x=i*q+(s>0?y:512-y);k?c.lineTo(x+(k%2?1.5:-1.5),y):c.moveTo(x,y)}c.stroke()}}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=16
 YT.nat=new T.MeshLambertMaterial({map:t,transparent:true,alphaTest:.02,side:T.DoubleSide,depthWrite:false});YT.natgron=YT.nat.clone();YT.natgron.color.set(0x6d8a72)}

// ---------------------------------------------------------------- formerna: en låda med fas, ett rör längs x, och modellerna från Blender
const FL={}
function former(){
 const p=[],n=[],ix=[],id=(s,a)=>((s[0]>0?4:0)+(s[1]>0?2:0)+(s[2]>0?1:0))*3+a
 for(let i=0;i<8;i++)for(let a=0;a<3;a++){const s=[i&4?1:-1,i&2?1:-1,i&1?1:-1];p.push(...s.map(v=>v/2));n.push(...[0,1,2].map(k=>k===a?s[a]:0))}
 const tri=(a,b,c)=>{const v=i=>new T.Vector3(p[i*3]+n[i*3]*.1,p[i*3+1]+n[i*3+1]*.1,p[i*3+2]+n[i*3+2]*.1),A=v(a),N=v(b).sub(A).cross(v(c).sub(A));N.dot(A)>0?ix.push(a,b,c):ix.push(a,c,b)},ruta=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)}
 for(let a=0;a<3;a++){const u=(a+1)%3,w=(a+2)%3;for(const s of [-1,1]){const h=(i,j)=>{const q=[0,0,0];q[a]=s;q[u]=i;q[w]=j;return q};ruta(id(h(-1,-1),a),id(h(1,-1),a),id(h(1,1),a),id(h(-1,1),a))}
  for(const i of [-1,1])for(const j of [-1,1]){const h=s=>{const q=[0,0,0];q[a]=s;q[u]=i;q[w]=j;return q};ruta(id(h(-1),u),id(h(1),u),id(h(1),w),id(h(-1),w))}}
 for(let i=0;i<8;i++)tri(i*3,i*3+1,i*3+2)
 const g=FL.lada=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(48),2));g.setIndex(ix)
 FL.rund=new T.CylinderGeometry(.5,.5,1,12).rotateZ(PI/2)}
const MOD=new Map()   // namn: [[yta, form]]
function lasModeller(b){const n=new DataView(b).getUint32(0,true),L=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))
 for(const [namn,yta,v,i,s,o] of L){let a=4+n+o;const p=new Int16Array(b,a,v*3);a+=v*6;const u=new Int16Array(b,a,v*2);a+=v*4;const x=new Uint16Array(b.slice(a,a+i*2));a+=i*2;const m=new Int8Array(b,a,v*3);a+=v*3;const c=new Uint8Array(b,a,v*3),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,q=>q*s),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(m,q=>q/127),3));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(u,q=>q/1024),2));g.setAttribute('color',new T.BufferAttribute(Float32Array.from(c,q=>(q/255)**2),3))
  g.setIndex(new T.BufferAttribute(x,1));if(!MOD.has(namn))MOD.set(namn,[]);MOD.get(namn).push([yta,g])}}

// ---------------------------------------------------------------- vilken yta en låda får, efter färg och form (a, b, c = måtten från störst till minst)
function sort(r,g,b,h,a,B,c){
 const m=max(r,g,b),n=min(r,g,b),s=m?(m-n)/m:0,l=(.3*r+.59*g+.11*b)/255
 if(b>r*1.12&&s>.18&&l<.62)return a>1.2&&B<.3||c>.2?'lack':null   // blått: glas lämnas som det är
 if(l<.24&&s<.35)return c<.4&&a*B>4?'pannor':'slat'
 if(r>g*1.75&&l<.55)return c<.4&&B>1.5&&a>2.5&&h<.5&&r<g*2.25?'pannor':B>.55&&a>1.2&&r<0xc8?'panel':'slat'
 if(r>g&&g>b&&s>.27&&s<.66&&l<.68)return 'tra'
 if(l>.72)return B>.8&&a>1.2?'panel':'slat'
 if(s<.22)return B>.45&&a>.9?'betong':a>.8&&c<.2?'lack':'slat'
 return 'slat'}

// ---------------------------------------------------------------- bygget
const nya=[],dolda=[],byt=[],PLATS=new Map(),HOG=new Map(),M=new T.Matrix4(),NOLL=new T.Matrix4().makeScale(0,0,0),C=new T.Color(),O=new T.Object3D()
const stall=(namn,x,y,z,a=0,sx=1,sy=sx,sz=sx)=>{O.position.set(x,y,z);O.rotation.set(0,-a,0);O.scale.set(sx,sy,sz);O.updateMatrix();satt(namn,O.matrix)},satt=(namn,m)=>{if(!PLATS.has(namn))PLATS.set(namn,[]);PLATS.get(namn).push(m.clone())}
const lagg=(form,yta,m,c)=>{const k=yta+'|'+form.uuid;if(!HOG.has(k))HOG.set(k,[form,yta,[],[]]);const h=HOG.get(k);h[2].push(m.clone());h[3].push(c)}
const inuti=(x,z,p)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
const kant=(x,z,p)=>{let m=99;for(let i=0;i<p.length;i++){const [a,b]=p[i],[c,d]=p[(i+1)%p.length],l=(c-a)**2+(d-b)**2,t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/l));m=min(m,hypot(x-a-(c-a)*t,z-b-(d-b)*t))}return m}
const HUSF=new Set([0x8e8b84,0xf2f1ec,0x2a2d30,0x1c1f22,0xffffff,0x2e3236,0xfff1c0,0x9b9b97,0x34404a]),LANGF=new Set([0x7f8d98,0x8d9ba6,0x64717b,0x9b9a94,0x4a4f54,0x565c61,0x3a3d40,0x26282b,0x2c3033]),KARF=new Set([0x7c8184,0xd9dcdc,0xc22b2b,0xb8322c,0xc63d35,0x2c3033,0x1d1f21,0xa9adae]),STENF=new Set([0x7a776f,0x8c8880,0x6c6a64,0x9a968d])
const PIRT=0x8f979a,STAL=0x9aa0a2,GRON=0x4c6650,lik=(a,b,e=.012)=>abs(a-b)<e
const vajrar=new Map(),runda=new Map()
// svarar true om lådan byts ut (eller ska bort)
function en(x,y,z,w,h,d,f,m,box){
 if(STENF.has(f)&&box&&x<62&&z<-190&&w<1.35&&w>.4&&lik(h,w*.62,.02)){m.decompose(O.position,O.quaternion,O.scale);O.position.y-=h*.12;O.scale.set(w*1.45,h*1.75,d*1.45);O.updateMatrix();satt('sten',O.matrix);return true}
 if(hypot(x-HUS[0],z-HUS[1])<4.6&&HUSF.has(f)){if(f===0x8e8b84)stall('hus',HUS[0],y-.12,HUS[1],HUS[2]);return true}
 if(box&&f===0x9a6b45&&lik(w,1.8)&&lik(h,.06)&&lik(d,.8)){stall('bord',x,y-.74,z,atan2(m.elements[2],m.elements[0]));return true}
 if(box&&(f===0x8f6340&&lik(w,1.8)&&lik(d,.28)||f===0x6b4a31&&(lik(w,.08)&&lik(h,.74)||lik(d,1.62)))&&x<62&&z<-222&&hypot(x-41.5,z+241.3)>2.5)return true
 if(box&&y>-.7&&y<7.2&&(inuti(x,z,PIR)||kant(x,z,PIR)<.62)&&f!==PIRT)return true
 if(hypot(x-KARRA[0],z-KARRA[1])<3.1&&KARF.has(f)&&y<4.2&&!(hypot(x-LANGA[0],z-LANGA[1])<9.4&&LANGF.has(f)&&f!==0x2c3033))return true
 if(hypot(x-LANGA[0],z-LANGA[1])<11.6&&LANGF.has(f))return true
 if(f===STAL&&box&&z<-200&&x>80){
  if(lik(w,.12)&&lik(h,2.2)){stall('gstolpe',x,y-1,z,atan2(m.elements[2],m.elements[0]));return true}
  if(lik(w,2.7)&&d<.06||lik(w,.06)&&lik(h,1.7)||lik(w,.02)&&lik(h,1.65))return true}
 if(box&&(f===STAL||f===GRON||f===PIRT)&&z<-200){
  if((lik(w,.07)||lik(w,.12))&&lik(w,d)&&h>1.5){const g=f===GRON?'stolpe2':'stolpe';stall(g,x,y-h/2,z,0,w/.07,h/2,w/.07);return true}
  if(max(w,d)>.5&&h<.06&&d<.06){lagg(FL.rund,'rund',m,f===GRON?0x3f5a45:0xa6adaf);if(f!==PIRT){const k=round(x*4)+','+round(z*4),o=vajrar.get(k);if(!o)vajrar.set(k,{f,y0:y,y1:y,m0:m.clone(),m1:m.clone()});else{if(y<o.y0){o.y0=y;o.m0.copy(m)}if(y>o.y1){o.y1=y;o.m1.copy(m)}}}return true}}
 return false}
function* bygget(){
 const scene=KVscene,KR=globalThis.KVKROSS,mat=KR.mat,rora=new Set();for(const g of KR.alla.values())for(const [o] of g.inst)rora.add(o)
 let n=0
 for(const o of [...scene.children]){
  if(o.isInstancedMesh){const typ=o.geometry.type,box=typ==='BoxGeometry';if(o.material!==mat||!o.still||!box&&typ!=='CylinderGeometry'||rora.has(o)||!o.instanceColor||o.geometry.userData.lov||o.geometry.userData.ica)continue
   for(let i=0;i<o.count;i++){if(!(++n%3000))yield
    const e=o.instanceMatrix.array,k=i*16,x=e[k+12],z=e[k+14];if(x<OMR[0]||x>OMR[1]||z<OMR[2]||z>OMR[3]||INTE.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d))continue
    o.getMatrixAt(i,M);const y=e[k+13],w=hypot(e[k],e[k+1],e[k+2]),h=hypot(e[k+4],e[k+5],e[k+6]),d=hypot(e[k+8],e[k+9],e[k+10]);if(!(w*h*d>0))continue
    o.getColorAt(i,C);const f=C.getHex(),bort=()=>dolda.push([o,i,M.clone()])
    if(en(x,y,z,w,h,d,f,M,box)){bort();continue}
    if(!box){if(max(w,h,d)<.05)continue;const q=o.geometry.parameters,K=[q.radiusTop,q.radiusBottom,q.height,q.openEnded,q.thetaLength].join();if(!runda.has(K))runda.set(K,new T.CylinderGeometry(q.radiusTop,q.radiusBottom,q.height,20,1,q.openEnded,q.thetaStart,q.thetaLength));lagg(runda.get(K),'slatrund',M,f);bort();continue}
    const [a,B,c]=[w,h,d].sort((p,q)=>q-p);if(a<.3||a*B<.015||a>40)continue
    let s=sort(f>>16,f>>8&255,f&255,h,a,B,c);if(!s)continue
    if(s==='panel'&&hypot(x-127.36,z+214.68)<11)s='liggande'   // Odd Jenny's har liggande panel
    lagg(FL.lada,s+'L',M,f);bort()}
   yield;continue}
  if(!o.isMesh||!o.geometry.attributes.position)continue
  const F=o.material.color?.getHex?.(),t=o.geometry.type
  // jordvägarna (färgen .44 .32 .16) är för gula för att marken ska rita dem som grus, se KLASS i mark.js. Här får de en gråare ton
  if(o.userData.chunk&&o.geometry.attributes.color){const c=o.geometry.attributes.color,p=o.geometry.attributes.position,L=[];for(let i=0;i<p.count;i++){if(!(++n%60000))yield;const x=p.getX(i),z=p.getZ(i);if(x>OMR[0]&&x<OMR[1]&&z>OMR[2]&&z<OMR[3]&&lik(c.getX(i),.44,.02)&&lik(c.getY(i),.319,.02)&&lik(c.getZ(i),.162,.02))L.push([i,c.getX(i),c.getY(i),c.getZ(i)])}
   if(L.length)byt.push(v=>{for(const [i,r,g,b] of L)v?c.setXYZ(i,.4,.335,.235):c.setXYZ(i,r,g,b);c.needsUpdate=true});continue}
  if(t==='ExtrudeGeometry'&&F===0xb9b5ab){byt.push(v=>o.visible=!v);stall('piren',45,0,-243);continue}
  if(t==='PlaneGeometry'&&F===0xb4bcbf&&lik(o.material.opacity,.3)&&hypot(o.position.x-35,o.position.z+222)<18){const {width:W,height:H}=o.geometry.parameters,g=new T.PlaneGeometry(W,H),u=g.attributes.uv,gm=[o.geometry,o.material];for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*W/.4+o.position.x,u.getY(i)*H/.4);byt.push(v=>{[o.geometry,o.material]=v?[g,YT.nat]:gm});continue}
  if(t==='BufferGeometry'&&(F===0x26282b||F===0x8f887c)&&o.userData.zon){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const s=o.geometry.boundingSphere;if(hypot(s.center.x-LANGA[0],s.center.z-LANGA[1])>14||s.radius>16)continue
   if(F===0x26282b)byt.push(v=>o.visible=!v);else{const g=o.geometry.clone(),p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getX(i)/3;u[i*2+1]=p.getZ(i)/3}g.setAttribute('uv',new T.BufferAttribute(u,2));const gm=[o.geometry,o.material];byt.push(v=>{[o.geometry,o.material]=v?[g,YT.grus]:gm})}}}
 yield
 // det som har en fast plats
 stall('langa',LANGA[0],LANGA[3],LANGA[1],LANGA[2]);stall('slap',KARRA[0],LANGA[3],KARRA[1],KARRA[2])
 {const [gx,gz,ga]=GRIND;for(const m of PLATS.get('gstolpe')||[]){const x=m.elements[12],z=m.elements[14],k=hypot(x-gx-cos(ga)*HALV,z-gz-sin(ga)*HALV)<.5?1:-1;stall('blad2',x,m.elements[13]+.15,z,ga-PI/2+k*.12)}}
 {const [a,b]=[PIR[1],PIR[2]],v=atan2(b[1]-a[1],b[0]-a[0]),f=9.9,r=.42;stall('boj',a[0]+cos(v)*f-sin(v)*r,3.5,a[1]+sin(v)*f+cos(v)*r,v,.76)}
 // nätet mellan översta och understa tråden
 {const H={};for(const {f,y0,y1,m0,m1} of vajrar.values()){if(y1-y0<.6)continue;const h=H[f]||={p:[],u:[]},P=(m,s)=>new T.Vector3(s*.5,0,0).applyMatrix4(m),a=P(m0,-1),b=P(m0,1),c=P(m1,1),d=P(m1,-1),L=a.distanceTo(b)/.4,hh=(y1-y0)/.4,o=(a.x+a.z)%1
   for(const [q,u,v] of [[a,0,0],[b,L,0],[c,L,hh],[a,0,0],[c,L,hh],[d,0,hh]]){h.p.push(q.x,q.y,q.z);h.u.push(u+o,v)}}
  for(const f in H){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(H[f].p,3));g.setAttribute('uv',new T.Float32BufferAttribute(H[f].u,2));g.computeVertexNormals();ny(new T.Mesh(g,+f===GRON?YT.natgron:YT.nat),false)}}
 yield
 for(const [namn,L] of PLATS)for(let [yta,g] of MOD.get(namn==='stolpe2'?'stolpe':namn)||[]){if(namn==='stolpe2'){g=g.clone();const c=g.attributes.color;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*.13,c.getY(i)*.24,c.getZ(i)*.15)}const m=new T.InstancedMesh(g,YT[yta],L.length);L.forEach((q,i)=>m.setMatrixAt(i,q));ny(m,yta!=='ljus')}
 yield
 for(const [g,yta,L,F] of HOG.values()){const m=new T.InstancedMesh(g,YT[yta],L.length);L.forEach((q,i)=>{m.setMatrixAt(i,q);m.setColorAt(i,C.set(F[i]))});ny(m,true);yield}
 // vinschen: samma grupper som i sixtenplatser.js, så att trumman snurrar och kedjan rör sig som förut
 const till=(grupp,namn)=>{if(!grupp)return;const gammal=grupp.children[0],L=(MOD.get(namn)||[]).map(([y,g])=>{const m=new T.Mesh(g,YT[y]);m.castShadow=m.receiveShadow=true;m.visible=false;grupp.add(m);return m});byt.push(v=>{gammal.visible=!v;for(const m of L)m.visible=v})}
 till(SIX.vinschg,'vinsch');till(SIX.trumma,'trumma')
 if(SIX.kedja){const k=SIX.kedja,gm=[k.geometry,k.material],[[yta,g]]=MOD.get('lank');byt.push(v=>{[k.geometry,k.material]=v?[g,YT[yta]]:gm})}
}
function ny(m,skugga){if(m.isInstancedMesh)m.computeBoundingSphere();else m.geometry.computeBoundingSphere();m.name='piren';m.castShadow=skugga;m.receiveShadow=true;m.matrixAutoUpdate=false;m.still=true;m.userData.ingenSno=true;m.visible=false;nya.push(m)}

// ---------------------------------------------------------------- laddning och byte
let steg=0,gen=null,synlig=false,fel=false,varm=0,ko=[]
function visa(v){synlig=v;for(const o of nya)o.visible=v;const s=new Set();for(const [o,i,m] of dolda){o.setMatrixAt(i,v?NOLL:m);s.add(o)}for(const o of s)o.instanceMatrix.needsUpdate=true;for(const f of byt)f(v)}
globalThis.KVPIREN={lage:()=>({steg,fel,synlig,nya:nya.length,dolda:dolda.length,ytor:Object.fromEntries([...HOG.values()].map(h=>[h[1]+h[0].uuid.slice(0,3),h[2].length])),platser:Object.fromEntries([...PLATS].map(([k,l])=>[k,l.length])),trianglar:nya.reduce((s,m)=>s+(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1),0)|0})}
export function tick(P,ren,scene,cam,natt){
 if(!P||fel||!pa())return
 const d=hypot(P.x-MITT[0],P.z-MITT[1])
 if(steg===0){if(!kval.hog||d>NARA[1]||!globalThis.KVKROSS?.mat)return
  steg=1;ytorna();former();kvarBild=bilder.size+1;const klar=()=>kvarBild--,miss=()=>{fel=true}   // saknas en fil står det gamla kvar
  for(const [f,t] of bilder)new T.ImageBitmapLoader().setOptions({imageOrientation:'flipY'}).load('./'+f+'.jpg',b=>{t.image=b;t.flipY=false;ko.push(t);klar()},undefined,miss)
  fetch('./piren-saker.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{lasModeller(b);klar()}).catch(miss);return}
 if(steg===1){if(!kvarBild){steg=2;gen=bygget()}return}
 if(steg===2){const t=performance.now();while(performance.now()-t<4)if(gen.next().done){for(const m of nya)scene.add(m);steg=3;break}return}
 if(steg===3){const t=ko.pop();if(t){t.needsUpdate=true;ren.initTexture?.(t);return}for(const o of nya)ren.compile(o,cam,scene);steg=4;return}   // en bild per bildruta till grafikkortet
 if(steg===4){if(varm++<240&&!nya.every(o=>ren.properties.get(o.material).currentProgram?.isReady()!==false))return;steg=5}
 const v=kval.hog&&d<NARA[synlig?1:0];if(v!==synlig)visa(v)
 if(synlig)YT.ljus.color.setScalar(.8+.7*natt)}
