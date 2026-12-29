// Oskar 0.249: lövklasar i stället för kantiga bollar i träd och buskar. Prov på Stensjöpärlan (rutan OMR).
// En klump är lika stor som bollen den ersätter (1 i diameter): en mörk kärna och omkring 60 små bitar med löv eller barr på, som är
// ljusa upptill och mörka nedtill. Den ritas som bollarna genom obj() i world.js, så buskarna går sönder som förut.
// geometry.userData.mat är klumpens egna yta (flush i world.js och KR.bygg i krossbart.js). #gammaltrad i adressen visar de gamla träden.
import * as T from './three.js'
import {inne} from './testband.js'
import {kval} from './mark.js'
import {LOV as ICALOV,TOMT,BARR as ICABARR,rita as icarita} from './icaskog.js'
import {har as husyta,geo as husgeo} from './fasad.js'
import {har as arstam,geo as stamgeo,ladda as stamladda} from './stam.js'
const {sin,cos,sqrt,PI,max,min,abs,round}=Math
export const pa=()=>!globalThis.KVCPU&&!/gammaltrad/i.test(location.hash)
const tid={value:0},vind={value:.2}

// ---- de nya träden visas bara när man är i testområdet (testband.js). Båda sorterna läggs ut från början, men den som inte visas har
// antalet 0 och kostar då ingenting, och grafikkortet får de nya först när man går in: några högar per bildruta, så att det inte hackar.
let pa_=false,ko=null,varm=0
const slag=o=>{const u=o.geometry.userData;return u.lov?1:u.gammal?2:0},satt=(o,v)=>{o.count=v?o.kvAntal:0}
// körs på varje ny hög (flush i world.js, KR.bygg i krossbart.js). Högen är full när den kommer hit
export function hog(o){const k=slag(o);if(!k||!pa())return;o.computeBoundingSphere();o.kvAntal=o.count;satt(o,k===1?pa_:!pa_)}
export const visas=()=>pa_
export function tick(t,v,P,ren,scene,cam){
 tid.value=t%3600;vind.value+=(v-vind.value)*.02;if(!pa())return
 nara(ren,scene,cam);if(!P)return
 const vill=kval.hog&&inne(P.x,P.z,pa_)   // Grafik Låg: allt ser ut som förut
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
 m.userData.egen=m.onBeforeCompile;m.customProgramCacheKey=()=>'lov';return m}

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
export function geo(t,boll){if(!t||!pa())return boll;if(t==='gammal')return gammal(boll);if(husyta(t))return husgeo(t,boll);if(arstam(t))return stamgeo(t);return F[t]||=t==='gran'?gran():t==='barr'?klump('barr',40,.19,31):t==='busk'?klump('lov',36,.25,23):klump('lov',66,.19,9)}

// ---- träden i skogen som ritas i rutor om 144 m (world.js): [x, z, höjd], k = slumptal för sorten
const GRAN=[0x2f5a40,0x3a6446,0x456b3d],LOV=[[0x7d9440,0x92a24a,0x6b8338],[0x5a8a40,0x6b9a48,0x4c7836],[0xa8923c,0xb8a046,0x8f8238]]
function skog(x,z,h,tat,k,y,obj,kub,boll){
 const v=x*1.7%6.28,q=abs(x*7.3+z*3.1)%1
 if(k<(tat?.83:.63)){obj(geo('granstam',kub),x,y+h*.1,z,.03*h+.1,h*.26+.4,.03*h+.1,0x5f4a3a,v);obj(geo('gran',boll),x,y+h*.55,z,h*.46,h*.92,h*.46,GRAN[k<.32?0:k<.57?1:2],v);return}
 lovtrad(x,z,h,min(10,h*.72),y,LOV[k<.76?0:k<.93?1:2],obj)}
function lovtrad(x,z,h,W,y,C,obj){
 const v=x*1.7%6.28,q=abs(x*7.3+z*3.1)%1
 obj(geo('stam'),x,y-.05,z,h*.98,h*.98,h*.98,0x6b5746,v)
 obj(geo('lov'),x,y+h*.62,z,W*.8,h*.62,W*.8,C[0],v)
 for(let i=0;i<11;i++){const t=i/10,a=v+i*2.4,R=W*(i===10?0:.29-.13*t),d=W*(.46-.1*t)*(1+.14*sin(i*2.3+q*6));obj(geo('lov'),x+cos(a)*R,y+h*(.4+.47*t),z+sin(a)*R,d,d*.86,d,C[i%3],a)}
}
// träden runt ICA och de från OpenStreetMap (icaskog.js) har egna sorter: 0 lövträd, 1 björk, 2 tall, 3 träd på en tomt
function icatrad(x,z,h,sort,y,obj){
 const n=abs(round(x*7.3+z*13.7)),v=n%63*.1,val=L=>L[n%L.length]
 if(sort===2){const C=val(ICABARR);obj(geo('tall'),x,y+h*.47,z,.03*h+.12,h*.94,.03*h+.12,0x6a5546,v)
  for(let i=0;i<8;i++){const t=i/7,a=v+i*2.4,R=h*(i===7?0:.17-.08*t),d=h*(.27-.06*t);obj(geo('barr'),x+cos(a)*R,y+h*(.56+.4*t),z+sin(a)*R,d*1.15,d*.7,d*1.15,C[i%2],a)}return}
 if(sort===1){const C=[[0x5f7a34,0x9aa242],[0x6b8238,0xb5a540]][n%2];obj(geo('bjork'),x,y+h*.46,z,.018*h+.15,h*.92,.018*h+.15,0xe6e2d8,v)
  for(let i=0;i<10;i++){const t=i/9,a=v+i*2.4,R=h*(i===9?0:.15-.08*t),d=h*(.27-.08*t);obj(geo('lov'),x+cos(a)*R,y+h*(.36+.56*t),z+sin(a)*R,d,d*1.05,d,C[t>.5?1:i%2],a)}return}
 const [m,l]=val(sort===3?TOMT:ICALOV);lovtrad(x,z,h,min(11,h*(sort===3?.82:.75)),y,[m,l,l],obj)
}

// ---- hela kartan från 0.258, när Grafik står på Hög: de nya träden ritas nära kameran och de gamla längre bort. Skogen är delad i rutor om
// 48 m som byggs ett par millisekunder per bild. lR = hur långt ut de nya syns: aldrig längre än till närmaste ruta som inte är byggd.
// Träden krymper och växer i grafikkortet när gränsen passerar dem. Skuggan på marken kommer alltid från de gamla (billigare).
const RUTA=48,LANGT=130,lR={value:-20},plats=new Map(),byggda=new Map(),tonade=new Map(),lB={value:-20}
let HOJD=null,forra=0
const tona=(m,ny,gr=lR)=>{let l=tonade.get(gr);if(!l)tonade.set(gr,l=new Map());let n=l.get(m);if(n)return n
 n=m.clone();const egen=m.userData.egen;n.userData={}
 n.onBeforeCompile=s=>{egen&&egen(s);s.uniforms.lR=gr;s.vertexShader='uniform float lR;\n'+s.vertexShader.replace('#include <project_vertex>',`#ifdef USE_INSTANCING
{float d=distance(instanceMatrix[3].xz,cameraPosition.xz);transformed*=${ny?'1.-smoothstep(lR+4.,lR+14.,d)':'smoothstep(lR-4.,lR+4.,d)'};}
#endif
#include <project_vertex>`)}
 const nyckel=(ny?'nara'+m.customProgramCacheKey():'fjarr');n.customProgramCacheKey=()=>nyckel;l.set(m,n);return n}
// de gamla formerna, som krymper bort nära kameran. mat = världens vanliga yta
const fjarran=new Map();export function fjarr(g,mat){if(!pa())return g;let k=fjarran.get(g);if(!k){k=g.clone();k.type=g.type;k.userData={mat:tona(mat,false)};fjarran.set(g,k)}return k}
// o = [x, z, höjd, tät] eller [x, z, höjd, sort, 0, 0, 'skog'/'osm']. o.k sätts i world.js när trädets stora ruta ritas, så att sorten blir densamma
export function plantera(o,H){if(!pa())return;HOJD=H;const id=Math.floor(o[0]/RUTA)*10000+Math.floor(o[1]/RUTA);let l=plats.get(id);if(!l)plats.set(id,l=[]);l.push(o)}
const M=new T.Object3D(),F2=new T.Color()
function byggruta(l,scene,i,j){
 const hogar=new Map(),obj=(g,...q)=>{let h=hogar.get(g);if(!h)hogar.set(g,h=[]);h.push(q)}
 for(const o of l){const [x,z,h,s]=o,y=HOJD(x,z);if(o.length>4)icatrad(x,z,h,s,y-.1,obj);else skog(x,z,h,s,o.k,y,obj)}
 const ut=[];for(const [g,L] of hogar){const m=new T.InstancedMesh(g,tona(g.userData.mat,true),L.length)
  L.forEach(([x,y,z,w,h,d,c,v=0],n)=>{M.position.set(x,y,z);M.scale.set(w,h,d);M.rotation.set(0,v,0);M.updateMatrix();m.setMatrixAt(n,M.matrix);m.setColorAt(n,F2.set(c))})
  m.matrixAutoUpdate=false;m.still=true;m.userData.chunk=[i*RUTA+RUTA/2,j*RUTA+RUTA/2];m.userData.ingenSno=true;m.computeBoundingSphere();scene.add(m);ut.push(m)}
 return ut}
// lövträden i en ruta, åt löven på marken (mys.js): [x, z, höjd, färger]. null = sorterna är inte bestämda än
export const mark=(x,z)=>HOJD(x,z)
export const SIDA=RUTA
export function lovtraden(i,j){const l=plats.get(i*10000+j);if(!l)return []
 const ut=[];for(const o of l){const [x,z,h,s]=o;if(o.length>4){if(s!==2)ut.push([x,z,h,s===1?[0x9aa242,0xb5a540]:ICALOV[abs(round(x*7.3+z*13.7))%ICALOV.length]]);continue}
  if(o.k===undefined)return null;if(o.k>=(s?.83:.63))ut.push([x,z,h,LOV[o.k<.76?0:o.k<.93?1:2]])}
 return ut}
const slang=(id,scene)=>{for(const m of byggda.get(id)){scene.remove(m);m.dispose()}byggda.delete(id)}
function nara(ren,scene,cam){
 const nu=performance.now(),dt=min(.1,(nu-forra)/1000);forra=nu
 narabuskar(scene,cam,dt)
 if(!kval.hog){lR.value=-20;for(const id of [...byggda.keys()])slang(id,scene);return}
 stamladda(ren)
 const {x,z}=cam.position,av=(i,j)=>Math.hypot(max(i*RUTA-x,0,x-(i+1)*RUTA),max(j*RUTA-z,0,z-(j+1)*RUTA)),ci=Math.floor(x/RUTA),cj=Math.floor(z/RUTA),n=Math.ceil((LANGT+14)/RUTA)
 for(const id of byggda.keys()){const i=round(id/10000),j=id-i*10000;if(av(i,j)>LANGT+70)slang(id,scene)}
 const saknas=[];for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){const id=i*10000+j,d=av(i,j);if(d<LANGT+14&&plats.has(id)&&!byggda.has(id))saknas.push([d,id,i,j])}
 saknas.sort((a,b)=>a[0]-b[0]);let kvar=LANGT
 for(const [d,id,i,j] of saknas){const l=plats.get(id);if(performance.now()-nu<2&&l.every(o=>o.length>4||o.k!==undefined))byggda.set(id,byggruta(l,scene,i,j));else{kvar=d-14;break}}
 if(P_hog(cam))kvar=-20
 lR.value=kvar<lR.value?kvar:min(kvar,lR.value+70*dt)}

// ---- Oskar 0.262: buskar och klippta häckar, på samma sätt men bara 80 m ut (husens detaljer finns inte längre bort än så). Buskarna ligger i krossbart.js (g = gruppen) och går sönder som förut:
// de nya bitarna läggs i gruppens lista, så att de plattas till tillsammans med de gamla. De vilda i skogsrutorna ritas av icaskog.js
const BUSKT=80,buskplats=new Map(),buskbyggda=new Map(),fjarrbuskar=new Map(),mat4=new T.Matrix4()
const lovfarg=c=>{const r=c>>16&255,g=c>>8&255,b=c&255;return g>=r*.86&&r>g*.45&&b<g*.72&&g>0x40&&g<0xb0}
// bara gröna bitar byts. q = [form, x, y, z, bredd, höjd, djup, färg, vridning ...]
export const blomma=c=>{const r=c>>16&255,g=c>>8&255;return r>0xa0&&g<r*.75}   // rosa och röda blommor på en buske
export const bytbar=q=>pa()&&!q[0].userData.lov&&!q[0].userData.gammal&&(lovfarg(q[7])&&min(q[4],q[6])>=.3&&q[5]>=.2||q[4]<.5&&q[0].type!=='BoxGeometry'&&blomma(q[7]))
// de gula buskarna dras mot grönt, och varje klump får en egen ton
const gron=new T.Color(0x4f7038),ton=new T.Color(),buskfarg=(c,n)=>ton.set(c).lerp(gron,.38).multiplyScalar(.9+.24*(abs(sin(n*12.9898)*43758.5453)%1)).getHex()
export function fjarrbuske(g,mat){if(!pa())return g;let k=fjarrbuskar.get(g);if(!k){k=g.clone();k.type=g.type;k.userData={mat:tona(mat,false,lB)};fjarrbuskar.set(g,k)}return k}
export function buske(g){if(!pa())return;const id=Math.floor(g.x/RUTA)*10000+Math.floor(g.z/RUTA);let l=buskplats.get(id);if(!l)buskplats.set(id,l=new Set());l.add(g)}
export const vildbuske=o=>buske({x:o[0],z:o[1],vild:o})
// en gammal bit blir en eller flera lövklumpar
function klumpar(q,ut){
 const [f,x,y,z,w,h,d,c,v=0]=q,G=geo('busk'),lagg=(X,Y,Z,W,H,D)=>ut.push([G,X,Y,Z,W,H,D,buskfarg(c,X*3.1+Z*1.7+Y),(X*1.7+Z*2.3)%6.28])
 if(blomma(c)&&!lovfarg(c)){ut.push([G,x,y-.13,z,w*.75,h*.6,d*.75,c,x*7%6.28]);return}
 if(f.type==='BoxGeometry'){   // häck: en rad klumpar, i flera lager om den är hög
  const L=max(w,d),B=min(w,d),a=d>w?-v+PI/2:-v,n=max(1,round(L/.75)),m=max(1,round(h/.85)),D=max(.7,B*1.3),Hh=h/m*1.75
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const t=((i+(j%2?.95:.45))/n-.5)*(L-B*.3);lagg(x+cos(a)*t,y-h/2+h*(m>1?.36+.36*j/(m-1)*1.1:.5),z+sin(a)*t,D,Hh,D)}return}
 if(!f.boundingBox)f.computeBoundingBox();const b=f.boundingBox,W=(b.max.x-b.min.x)*w,H=(b.max.y-b.min.y)*h,D=(b.max.z-b.min.z)*d,Y=y+(b.min.y+b.max.y)/2*h
 // en stor klump som sitter en bit ner i gräset, och några mindre runt om i olika storlek
 const R=n=>abs(sin((x*3.7+z*5.3+n*17.1))*43758.5453)%1,B=(W+D)/2,s=x*2.1+z
 lagg(x,Y-H*.1,z,W*.86,H*.98,D*.86)
 const N=B<1.4?3:4;for(let i=0;i<N;i++){const a=s+i*6.283/N+(R(i)-.5)*.9,k=.5+.26*R(i+9),r=B*(.24+.12*R(i+20));lagg(x+cos(a)*r,Y-H*(.26-.3*R(i+30)),z+sin(a)*r,B*k,H*(.45+.3*R(i+40)),B*k)}}
const slangbuskar=(id,scene)=>{const e=buskbyggda.get(id);if(e.m){for(const g of e.l)if(g.inst)g.inst=g.inst.filter(q=>q[0]!==e.m);scene.remove(e.m);e.m.dispose()}buskbyggda.delete(id)}
function byggbuskar(id,i,j,scene){
 const KR=globalThis.KVKROSS,ut=[],agare=[],l=[]
 for(const g of buskplats.get(id)){let delar=g.delar;if(g.vild){delar=[];icarita(g.vild,(...q)=>delar.push(q),null,HOJD)}else if(!g.inst.length)continue
  const n=ut.length;for(const q of delar)if(bytbar(q))klumpar(q,ut);for(let k=n;k<ut.length;k++)agare.push(g);if(ut.length>n)l.push(g)}
 let m=null
 if(ut.length){m=new T.InstancedMesh(geo('busk'),tona(geo('busk').userData.mat,true,lB),ut.length)
  ut.forEach((q,n)=>{const g=agare[n];m.setMatrixAt(n,g.vild?mat4.copy(KR.lage(null,q)):KR.lage(g,q));m.setColorAt(n,F2.set(q[7]));if(!g.vild)g.inst.push([m,n,q])})
  m.matrixAutoUpdate=false;m.still=true;m.name='buskar';m.userData.chunk=[i*RUTA+RUTA/2,j*RUTA+RUTA/2];m.userData.ingenSno=true;m.computeBoundingSphere();scene.add(m)}
 buskbyggda.set(id,{m,l})}
function narabuskar(scene,cam,dt){
 if(!kval.hog||!HOJD){lB.value=-20;for(const id of [...buskbyggda.keys()])slangbuskar(id,scene);return}
 const {x,z}=cam.position,av=(i,j)=>Math.hypot(max(i*RUTA-x,0,x-(i+1)*RUTA),max(j*RUTA-z,0,z-(j+1)*RUTA)),ci=Math.floor(x/RUTA),cj=Math.floor(z/RUTA)
 for(const id of [...buskbyggda.keys()]){const i=round(id/10000),j=id-i*10000;if(av(i,j)>BUSKT+30)slangbuskar(id,scene)}
 const saknas=[];for(let i=ci-2;i<=ci+2;i++)for(let j=cj-2;j<=cj+2;j++){const id=i*10000+j,d=av(i,j);if(d<BUSKT+14&&buskplats.has(id)&&!buskbyggda.has(id))saknas.push([d,id,i,j])}
 saknas.sort((a,b)=>a[0]-b[0]);if(saknas.length)byggbuskar(saknas[0][1],saknas[0][2],saknas[0][3],scene)   // en ruta per bild
 const kvar=P_hog(cam)?-20:saknas.length>1?min(BUSKT,saknas[1][0]-14):BUSKT
 lB.value=kvar<lB.value?kvar:min(kvar,lB.value+70*dt)}
const P_hog=cam=>HOJD&&cam.position.y-HOJD(cam.position.x,cam.position.z)>110   // fågelvyn: bara de gamla
