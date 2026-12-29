// Oskar 0.249: de fem husen på Stensjöpärlan (HUS i stensjo.js) med tegel, takpannor, plåt, sockel och fönsterglas.
// Bilderna hus-*.jpg är omgjorda från Poly Haven (CC0): yellow_brick, roof_tiles_14, green_metal_rust och concrete_wall_003.
// De laddas först när man går innanför tejpen (testband.js), och tonas då in. Husets egen färg behålls, bilden ger bara variationen.
// Väggar och glas är lådor som byts ut som buskarna (lov.js). Tak och plåt läggs som en tunn yta ovanpå den gamla.
import * as T from './three.js'
import {inne} from './testband.js'
const {abs}=Math
export const pa=()=>!globalThis.KVCPU&&!/gammaltrad|gammalthus/i.test(location.hash)
// [bild, normalbild, meter per bild, bildens medelfärg i linjärt ljus, hur stark färgen är, hur stark formen är]
const SORT={
 tegel:['tegel','tegel-n',2,[.408,.281,.175],.55,.85],
 tak:['tak','tak-n',4,[.116,.083,.045],.7,1.1],
 plat:['plat',null,2.6,[.058,.058,.058],.55,0],
 betong:['betong',null,3,[.525,.525,.525],.8,0],
 glas:[null]}
export const FARG={0xd8b176:'tegel',0xaca89f:'betong',0x4f6b7a:'glas',0x5f443a:'tak',0xb4483c:'plat'}

// ---- bilderna: tomma tills man går in
const kvar=[];let begart=false,antal=0
const klar={value:0}
function bild(f,farg){
 const t=new T.Texture();t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(farg)t.colorSpace=T.SRGBColorSpace
 kvar.push([t,f]);antal++;return t}
function hamta(){begart=true;for(const [t,f] of kvar)new T.ImageBitmapLoader().setOptions({imageOrientation:'flipY'}).load('./hus-'+f+'.jpg',b=>{t.image=b;t.flipY=false;ko.push(t)})}   // saknas en bild ser huset ut som förut
const ko=[]
export function tick(P,dt){
 if(!kvar.length||!P)return
 if(!begart){if(inne(P.x,P.z))hamta();return}
 if(ko.length){ko.shift().needsUpdate=true;antal--}   // en bild per bildruta till grafikkortet
 else if(!antal&&klar.value<1)klar.value=Math.min(1,klar.value+(dt||0)*1.5)}

// ---- ytorna
const ytor={}
function yta(k){
 if(ytor[k])return ytor[k]
 const [f,n,m,medel,sf,sn]=SORT[k],M=ytor[k]=new T.MeshLambertMaterial({polygonOffset:k==='tak'||k==='plat',polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 M.userData.nyckel='hus'+k;const u={hKlar:klar};if(f)u.hBild={value:bild(f,true)};if(n)u.hNorm={value:bild(n)}
 M.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
  s.vertexShader='varying vec2 hU;varying vec3 hW,hN;varying float hB;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec3 g=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)),q=position*g;
hW=(instanceMatrix*vec4(position,1.)).xyz;hN=normalize(mat3(instanceMatrix)*(normal/(g*g)));hB=q.y+g.y*.5;
#ifdef USE_YTUV
hU=ytuv;
#else
hU=abs(normal.y)>.5?q.xz:abs(normal.x)>.5?vec2(q.z,hW.y):vec2(q.x,hW.y);
#endif
}
#endif`)
  s.vertexShader=s.vertexShader.replace('varying vec2 hU;','#ifdef USE_YTUV\nattribute vec2 ytuv;\n#endif\nvarying vec2 hU;')
  s.fragmentShader='varying vec2 hU;varying vec3 hW,hN;varying float hB;uniform float hKlar;'+(f?'uniform sampler2D hBild;':'')+(n?'uniform sampler2D hNorm;':'')+'\n'+s.fragmentShader
  if(f)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 mm=vec3(${medel.join(',')}),a=texture2D(hBild,hU/${m.toFixed(2)}).rgb/mm,b=texture2D(hBild,vec2(hU.y,hU.x)/${(m*5.3).toFixed(2)}+.37).rgb/mm;
float l=dot(b,vec3(.333));a=mix(vec3(dot(a,vec3(.333))),a,.6)*mix(1.,l,.35);
${k==='tegel'?'a*=1.-.22*(1.-smoothstep(0.,.9,hB))*(.6+.4*l);':''}
diffuseColor.rgb*=mix(vec3(1.),clamp(a,.15,2.4),${sf}*hKlar);}`)
  else s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 v=normalize(hW-cameraPosition),r=reflect(v,normalize(hN));float fr=.28+.6*pow(1.-abs(dot(v,normalize(hN))),3.);
r.x+=sin(hW.y*3.1+hW.x*1.7)*.02;vec3 him=r.y>0.?mix(vec3(.62,.72,.8),vec3(.2,.38,.62),smoothstep(0.,.6,r.y)):vec3(.1,.14,.08);
him=mix(vec3(.1,.14,.08),him,smoothstep(-.12,.16+.05*sin(atan(r.z,r.x)*17.),r.y));
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.035,.045,.05),him,fr),hKlar);}`)
  if(n)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 t=texture2D(hNorm,hU/${m.toFixed(2)}).xyz*2.-1.;t.xy*=${sn.toFixed(2)}*hKlar;
vec3 e=dFdx(-vViewPosition),f=dFdy(-vViewPosition),N=normal,x=cross(f,N),y=cross(N,e);vec2 p=dFdx(hU),q=dFdy(hU);
vec3 A=x*p.x+y*q.x,B=x*p.y+y*q.y;float d=max(dot(A,A),dot(B,B)),g=d==0.?0.:inversesqrt(d);normal=normalize(A*(t.x*g)+B*(t.y*g)+N*t.z);}`)}
 M.customProgramCacheKey=()=>'hus'+k;return M}

// ---- lådorna: samma form som den vanliga, med egen yta
const F={}
export const har=t=>t in SORT
export function geo(t,kub){if(F[t])return F[t];const g=F[t]=kub.clone();g.type=kub.type;g.userData={lov:true,hus:true,mat:yta(t)};return g}

// ---- skissen: allt som lagts i BOX och POLY från plats n och m. mitt = husets mitt
const LAGG=[]
export function skiss(BOX,n,POLY,m,mitt){
 if(!pa())return
 for(let i=n,L=BOX.length;i<L;i++){const q=BOX[i],t=FARG[q[6]];if(!t||q.lov)continue;const ny=[...q];ny.lov=t;q.lov='gammal';BOX.push(ny)}
 for(const [c,p] of POLY.slice(m)){const t=FARG[c];if(t)LAGG.push([t,c,p,mitt])}}
export function lagg(scene,hog){
 const hogar=new Map();for(const [t,c,p,mitt] of LAGG){const k=t+c;if(!hogar.has(k))hogar.set(k,[t,c,[],[],[]]);const [,,P,N,U]=hogar.get(k)
  for(let i=0;i<p.length;i+=9){let h=[0,3,6].map(j=>new T.Vector3(p[i+j],p[i+j+1],p[i+j+2]))
   const n=h[1].clone().sub(h[0]).cross(h[2].clone().sub(h[0]));if(n.length()<1e-6)continue;n.normalize()
   const mx=(h[0].x+h[1].x+h[2].x)/3-mitt[0],mz=(h[0].z+h[1].z+h[2].z)/3-mitt[1]
   if(abs(n.y)>.05?n.y<0:n.x*mx+n.z*mz<0){n.negate();h.reverse()}
   // u längs huset, v uppåt längs ytan
   const u=new T.Vector3(n.z,0,-n.x).normalize(),v=n.clone().cross(u);if(v.y<0){v.negate();u.negate()}
   for(const q of h){const x=q.x-mitt[0],z=q.z-mitt[1];U.push(x*u.x+z*u.z,x*v.x+q.y*v.y+z*v.z);P.push(q.x+n.x*.015,q.y+n.y*.015,q.z+n.z*.015);N.push(n.x,n.y,n.z)}}}
 for(const [t,c,P,N,U] of hogar.values()){const g=new T.BufferGeometry();for(const [s,A,d] of [['position',P,3],['normal',N,3],['ytuv',U,2]])g.setAttribute(s,new T.Float32BufferAttribute(A,d))
  g.userData={lov:true,hus:true};const M=yta(t),y=ytor[t+'yta']||=(()=>{const q=M.clone();q.onBeforeCompile=M.onBeforeCompile;q.customProgramCacheKey=()=>'hus'+t+'yta';q.defines={USE_YTUV:''};return q})()
  const o=new T.InstancedMesh(g,y,1);o.setMatrixAt(0,new T.Matrix4());o.setColorAt(0,new T.Color(c));o.receiveShadow=true;o.matrixAutoUpdate=false;o.still=true;hog(o);scene.add(o)}}
