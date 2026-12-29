// Oskar 0.249: lövklasar i stället för kantiga bollar i träd och buskar. Prov på Stensjöpärlan (rutan OMR).
// En klump är lika stor som bollen den ersätter (1 i diameter): en mörk kärna och omkring 60 små bitar med löv eller barr på, som är
// ljusa upptill och mörka nedtill. Den ritas som bollarna genom obj() i world.js, så buskarna går sönder som förut.
// geometry.userData.mat är klumpens egna yta (flush i world.js och KR.bygg i krossbart.js). #gammaltrad i adressen visar de gamla träden.
import * as T from './three.js'
import {inne} from './testband.js'
import {har as husyta,geo as husgeo} from './fasad.js'
import {har as arstam,geo as stamgeo,ladda as stamladda} from './stam.js'
const {sin,cos,sqrt,PI,max,min,abs,round}=Math
const OMR=[-113,-584,106,-341]
export const pa=()=>!globalThis.KVCPU&&!/gammaltrad/i.test(location.hash)
export const inom=(x,z)=>pa()&&x>OMR[0]&&x<OMR[2]&&z>OMR[1]&&z<OMR[3]
const tid={value:0},vind={value:.2}

// ---- de nya träden visas bara när man är i testområdet (testband.js). Båda sorterna läggs ut från början, men den som inte visas har
// antalet 0 och kostar då ingenting, och grafikkortet får de nya först när man går in: några högar per bildruta, så att det inte hackar.
let pa_=false,ko=null,varm=0
const slag=o=>{const u=o.geometry.userData;return u.lov?1:u.gammal?2:0},satt=(o,v)=>{o.count=v?o.kvAntal:0}
// körs på varje ny hög (flush i world.js, KR.bygg i krossbart.js). Högen är full när den kommer hit
export function hog(o){const k=slag(o);if(!k||!pa())return;o.computeBoundingSphere();o.kvAntal=o.count;satt(o,k===1?pa_:!pa_)}
export const visas=()=>pa_
export function tick(t,v,P,ren,scene,cam){
 tid.value=t%3600;vind.value+=(v-vind.value)*.02;if(!pa()||!P)return
 const vill=inne(P.x,P.z,pa_)
 if(vill)stamladda(ren)
 if(vill!==pa_){pa_=vill;varm=0;const L=scene.children.filter(o=>o.isInstancedMesh&&o.kvAntal!==undefined),av=o=>{const s=o.boundingSphere?.center;return s?Math.hypot(s.x-P.x,s.z-P.z):0}
  ko={ny:L.filter(o=>slag(o)===(vill?1:2)).sort((a,b)=>av(a)-av(b)),gammal:L.filter(o=>slag(o)===(vill?2:1)),vantar:null}
  if(vill&&ren.compile){ko.vantar=[...new Map(ko.ny.map(o=>[o.material,o])).values()];for(const o of ko.vantar)ren.compile(o,cam,scene)}}   // ytorna görs klara i bakgrunden först
 if(!ko)return
 if(ko.vantar&&varm++<240&&!ko.vantar.every(o=>ren.properties.get(o.material).currentProgram?.isReady()!==false))return
 ko.vantar=null
 for(let i=0;i<4&&ko.ny.length;i++)satt(ko.ny.shift(),true)
 if(!ko.ny.length){for(const o of ko.gammal)satt(o,false);ko=null}}

const slump=f=>()=>(f=f*16807%2147483647)/2147483647
// ---- bilderna ritas här: grå löv på genomskinligt, färgen kommer från klumpen
function bild(rita){
 const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true});rita(c,slump(77),N)
 const d=c.getImageData(0,0,N,N).data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=d[i+1]=d[i+2]=205;d[i+3]=0}   // annars blir kanterna svarta på håll
 const t=new T.DataTexture(new Uint8Array(d),N,N,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
const gra=(R,a,b)=>{const v=a+R()*(b-a)|0;return `rgb(${v},${v},${v})`}
const RITA={
 lov(c,R){for(let i=0;i<48;i++){const a=R()*2*PI,q=sqrt(R())*90,l=17+R()*10;c.save();c.translate(128+cos(a)*q,128+sin(a)*q);c.rotate(a+(R()-.5)*1.7);c.fillStyle=gra(R,185,255);c.beginPath();c.moveTo(-l,0);c.quadraticCurveTo(0,-l*.8,l,0);c.quadraticCurveTo(0,l*.8,-l,0);c.fill();c.restore()}},
 barr(c,R){c.lineCap='round';for(let i=0;i<17;i++){const a=R()*2*PI,q=sqrt(R())*74,x=128+cos(a)*q,z=128+sin(a)*q;for(let j=0;j<26;j++){const v=R()*2*PI,l=22+R()*22;c.strokeStyle=gra(R,165,255);c.lineWidth=3+R()*2;c.beginPath();c.moveTo(x,z);c.lineTo(x+cos(v)*l,z+sin(v)*l);c.stroke()}}},
 gren(c,R){c.lineCap='round';for(let g=0;g<9;g++){const y=18+g*24,L=(1-g/9)*104+14;for(const k of [-1,1])for(let t=0;t<1;t+=.045){const x=128+k*L*t,z=y+L*t*.42;for(const s of [-1,1]){c.strokeStyle=gra(R,165,255);c.lineWidth=5;c.beginPath();c.moveTo(x,z);c.lineTo(x+k*9+s*3*k,z+s*13+7);c.stroke()}}}
  c.strokeStyle='rgb(150,150,150)';c.lineWidth=7;c.beginPath();c.moveTo(128,2);c.lineTo(128,236);c.stroke()}}
const ytor={}
function yta(k){
 if(ytor[k])return ytor[k]
 const m=ytor[k]=new T.MeshLambertMaterial({map:bild(RITA[k]),alphaTest:.42,side:T.DoubleSide,vertexColors:true});m.userData.nyckel='lov'
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{lTid:tid,lVind:vind})
  s.vertexShader='uniform float lTid,lVind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec3 q=instanceMatrix[3].xyz;transformed.xz+=vec2(sin(lTid*1.6+q.x*.5+position.y*5.),cos(lTid*1.25+q.z*.6+position.x*5.))*(.006+.05*lVind);}
#endif`)
  // samma ljus på båda sidorna av ett löv, och löven krymper inte bort på håll
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <map_fragment>','{vec4 l=texture2D(map,vMapUv);l.a*=1.+.35*max(0.,log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*256.+1e-6));if(vMapUv.x<-.5)l=vec4(vec3(.8),1.);diffuseColor*=l;}')}
 m.customProgramCacheKey=()=>'lov';return m}

// ---- formerna
function form(k,fyll){
 const p=[],n=[],u=[],c=[],V=(q,nn,uv,l)=>{p.push(...q);const L=Math.hypot(...nn)||1;n.push(nn[0]/L,nn[1]/L,nn[2]/L);u.push(...uv);c.push(l,l,l)}
 fyll((a,b,d,e,na,l,l2=l)=>{V(a,na,[0,0],l);V(b,na,[1,0],l);V(d,na,[1,1],l2);V(a,na,[0,0],l);V(d,na,[1,1],l2);V(e,na,[0,1],l2)},V)
 const g=new T.BufferGeometry();for(const [s,A,d] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(s,new T.Float32BufferAttribute(A,d))
 g.userData={lov:true,mat:yta(k)};return g}
const skugga=y=>.5+.5*min(1,max(0,(y+.5)*1.15))
function klump(k,antal,s0,fro){const R=slump(fro)
 return form(k,(ruta,V)=>{
  const g=new T.IcosahedronGeometry(k==='barr'?.27:.31,0).attributes.position.array;for(let i=0;i<g.length;i+=3){const q=[g[i],g[i+1],g[i+2]];V(q,[q[0],q[1]+.12,q[2]],[-1,-1],.62*skugga(q[1]))}
  for(let i=0;i<antal;i++){const y=1-2*(i+.5)/antal,a=i*2.39996,r=sqrt(1-y*y),N=new T.Vector3(cos(a)*r,y,sin(a)*r),q=N.clone().multiplyScalar(.27+R()*.21)
   const U=new T.Vector3(R()-.5,R()-.5,R()-.5).cross(N).normalize(),W=N.clone().cross(U),s=s0*(.8+R()*.45);U.addScaledVector(N,(R()-.5)*1.3);W.addScaledVector(N,(R()-.5)*1.3)
   const h=(a,b)=>[q.x+(U.x*a+W.x*b)*s,q.y+(U.y*a+W.y*b)*s,q.z+(U.z*a+W.z*b)*s];ruta(h(-1,-1),h(1,-1),h(1,1),h(-1,1),[N.x,N.y+.3,N.z],skugga(q.y)*(.88+R()*.2))}})}
function gran(){const R=slump(5)
 return form('gren',(ruta,V)=>{
  const M=7,kon=(y0,y1,r)=>{for(let i=0;i<M;i++){const a=i/M*2*PI,b=(i+1)/M*2*PI;V([0,y1,0],[cos(a),.5,sin(a)],[-1,-1],.6);V([cos(b)*r,y0,sin(b)*r],[cos(b),.5,sin(b)],[-1,-1],.34);V([cos(a)*r,y0,sin(a)*r],[cos(a),.5,sin(a)],[-1,-1],.34)}}
  kon(-.46,.46,.27)
  const L=13;for(let j=0;j<L;j++){const t=j/(L-1),y=-.42+.85*t,r=.5*(1-t)**.85+.045,n=round(9-4*t);for(let i=0;i<n;i++){const a=(i+R()*.4)/n*2*PI+j*1.3,rr=r*(.84+R()*.26),w=rr*.62+.03,X=cos(a),Z=sin(a),fall=.05+.13*(1-t),y0=y+.045
   const h=(d,s,yy)=>[X*d-Z*s,yy,Z*d+X*s];ruta(h(.02,-w,y0),h(.02,w,y0),h(rr,w,y0-fall),h(rr,-w,y0-fall),[X,.75,Z],.55,.98+R()*.1)}}
  for(let i=0;i<3;i++){const a=i*PI/3,X=cos(a)*.06,Z=sin(a)*.06;ruta([-X,.5,-Z],[X,.5,Z],[X,.36,Z],[-X,.36,-Z],[Z,.6,-X],1)}})}
const F={}
// t = 'lov', 'barr' eller 'gran'. Utan lövklasar: den vanliga bollen
// 'gammal' = den vanliga formen, men i en egen hög som går att släcka
const gamla=new Map()
export const gammal=g=>{if(!pa())return g;let k=gamla.get(g);if(!k){k=g.clone();k.type=g.type;k.userData={gammal:true};gamla.set(g,k)}return k}
export function geo(t,boll){if(!t||!pa())return boll;if(t==='gammal')return gammal(boll);if(husyta(t))return husgeo(t,boll);if(arstam(t))return stamgeo(t);return F[t]||=t==='gran'?gran():t==='barr'?klump('barr',40,.19,31):klump('lov',66,.19,9)}

// ---- träden i skogen som ritas i rutor om 144 m (world.js): [x, z, höjd], k = slumptal för sorten
const GRAN=[0x2f5a40,0x3a6446,0x456b3d],LOV=[[0x7d9440,0x92a24a,0x6b8338],[0x5a8a40,0x6b9a48,0x4c7836],[0xa8923c,0xb8a046,0x8f8238]]
export function skog(x,z,h,tat,k,y,obj,kub,boll){
 const v=x*1.7%6.28,q=abs(x*7.3+z*3.1)%1
 if(k<(tat?.83:.63)){obj(geo('granstam',kub),x,y+h*.1,z,.03*h+.1,h*.26+.4,.03*h+.1,0x5f4a3a,v);obj(geo('gran',boll),x,y+h*.55,z,h*.46,h*.92,h*.46,GRAN[k<.32?0:k<.57?1:2],v);return}
 const C=LOV[k<.76?0:k<.93?1:2],W=min(10,h*.72);obj(geo('stam',kub),x,y-.05,z,h*.98,h*.98,h*.98,0x6b5746,v)
 obj(geo('lov',boll),x,y+h*.62,z,W*.8,h*.62,W*.8,C[0],v)
 for(let i=0;i<11;i++){const t=i/10,a=v+i*2.4,R=W*(i===10?0:.29-.13*t),d=W*(.46-.1*t)*(1+.14*sin(i*2.3+q*6));obj(geo('lov',boll),x+cos(a)*R,y+h*(.4+.47*t),z+sin(a)*R,d,d*.86,d,C[i%3],a)}
}
