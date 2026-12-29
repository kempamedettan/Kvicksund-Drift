import {batsam,PLAN} from './batsam.js'
import {HEMNET} from './hemhus.js'   // Oskar 0.188
import {OLLESLAP} from './tjansteplatser.js'
import {tjanstebil} from './tjanstebilar.js'   // William 0.169
import {golfView} from './golf.js'
import {DEKOR,dekorMat} from './dekor.js'
import {PILEN,SUND56,GNISTAN,LASTBIL,SIDVIND,VIKEN,SUNDWR,BARGARE} from './kevin-bilar.js'
import {BERGLUND} from './berglund.js'   // Kevin 0.161: Berglunds lastbil
import {skrotPelare,SKROTHOJD} from './skrot.js'   // Kevin 0.195
import {RUM} from './icagarage.js'
import {TRAIL} from './drive.js'
import {BUSS} from './buss.js'   // Kevin 0.159: länsbussen
import {TJUREN} from './tjuren.js'
import {HORISONT} from './horisont.js'   // Filip 0.189
import {finbil} from './finbil.js'
import {SKAPBIL,skapText} from './skapbil.js'   // William 0.180
import * as NPCBIL from './trafikbilar.js'   // William 0.148
import {subway,heightAt,groundAt,deck,roadHeight,trafficRoad} from './terrain.js'
import {KR} from './krossbart.js'   // William 0.218: saker som går sönder
import {ground as placesGround,build as placesBuild} from './platser.js'
import {RUM as BRUM,butikKamera} from './butiker.js'   // William 0.239
import {lackAv,lackMaterial} from './lacker.js'   // William 0.238
import {livery,arRb1} from './livery.js'   // Isak 0.167: RB1-liveryn
import {vehicles} from './garage.js'
import {FALGAR,falgGeo,falgNat} from './falgar.js'   // William 0.222
import {verkKamera} from './verkstad.js'
import {soft} from './soft.js'
import * as T from './three.js'
import {v70} from './polisbil.js'   // Andersson 1.41: polisbilen
import {life} from './life.js'
import {himmel as polyhimmel} from './himmelpoly.js';import {natur} from './natur.js'   // Oskar: kantig himmel, vatten med vågor och gräs
import {bunt} from './bunt.js'
import {speltid,klocka,veckodag,stall as stallTid,kalender,KALCSS} from './kalender.js'   // Kevin 0.213: spelets tid och kalendern
import {flygshow} from './flygshow.js'   // Kevin 0.215
import {material as markMaterial,hela as nyMark,smasaker,tick as markTick} from './mark.js'   // Oskar 0.249: markens struktur på Stensjöpärlan
import {bygg as vagarna} from './vagar.js'   // Oskar 0.246: vägar med mjuka kurvor och rundade korsningar
import * as LOV from './lov.js'   // Oskar 0.249: lövklasar på Stensjöpärlan
import {band as testband} from './testband.js'
import {tick as husTick} from './fasad.js'
import {tick as icaTick} from './icabron.js'   // Oskar 0.267
import {bygg as mysBygg,tick as mysTick} from './mys.js'   // Oskar 0.249: löv, stenar, rök och ljud
import * as SKOG from './icaskog.js'   // Oskar: skogen runt Ica
import * as OSM from './osmnatur.js'   // Oskar: buskmarker, trädrad och stenar från OpenStreetMap
import {himmel} from './himmel.js'   // Andersson 1.27: himlen (GLSL)
export function world(view,D){
let layer=-1
const H=(x,z)=>groundAt(D,x,z)+deck(D,layer,x,z)
const lifted=new Set(D.decks.flatMap(q=>[...q[5],...q[6].map(i=>-i-2)]))
function nearestLayer(x,z){
 let best=14,id=-1
 for(let q of D.decks){
  if(Math.hypot(x-q[0],z-q[1])>q[3]+q[4])continue
  for(let i of q[5])link(D.roads[i][0],(u,v,a,l)=>{
   let dx=x-u,dz=z-v,f=Math.max(0,Math.min(l,dx*Math.cos(a)+dz*Math.sin(a))),d=Math.hypot(dx-f*Math.cos(a),dz-f*Math.sin(a))
   if(d<best){best=d;id=i}
  })
 }
 return id
}
const ren=!view.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})?soft(view):new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'})
// Andersson 1.27: mätning. #fps visar bilder per sekund och den längsta bildrutan. #utanhimmel visar den gamla himlen och
// #pr1 ritar med en bildpunkt per skärmpunkt (annars upp till 1,5), för att jämföra vad som tar tid.
if(!ren.cpu&&/fps/i.test(location.hash)){const el=document.createElement('div');el.style.cssText='position:fixed;left:8px;bottom:8px;z-index:9999;font:600 14px/1.3 monospace;color:#fff;background:rgba(0,0,0,.6);padding:4px 8px;border-radius:4px;pointer-events:none';document.body.append(el)
 const typ=(/utanhimmel/i.test(location.hash)?'gamla himlen':'nya himlen');let n=0,t0=performance.now(),last=t0,worst=0
 ;(function tick(){const t=performance.now();worst=Math.max(worst,t-last);last=t;n++;if(t-t0>=1000){el.textContent=typ+' · '+Math.round(n*1000/(t-t0))+' fps · längsta '+Math.round(worst)+' ms · '+ren.getPixelRatio()+'x';n=0;t0=t;worst=0}requestAnimationFrame(tick)})()}
globalThis.KVCPU=!!ren.cpu;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap
// det som står still har sin plats färdig: syns det i bild? kan svaras direkt
// Kevin 0.193: det som är mindre än en bildpunkt, eller helt försvunnet i dimman, ritas inte alls (SIKT räknas om för varje kamera)
const SIKT={x:0,y:0,z:0,k:0,far:1e9}
{const F=T.Frustum.prototype,vanlig=F.intersectsObject,kul=new T.Sphere()
 F.intersectsObject=function(o){
  let s=o.boundingSphere===undefined?o.geometry.boundingSphere:o.boundingSphere
  if(!s||globalThis.KVFYR?.minne||globalThis.KVSMEDJA?.oppen)return vanlig.call(this,o)   // Filip 0.202: i fyrens rum är allt litet men nära
  if(!o.still)s=kul.copy(s).applyMatrix4(o.matrixWorld)
  const c=s.center,dx=c.x-SIKT.x,dy=c.y-SIKT.y,dz=c.z-SIKT.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz),m=o.material
  if(o.still?d-s.radius>SIKT.far:s.radius*SIKT.k<d*(m.isMeshBasicMaterial&&!m.map?.3:.7)||m.fog===true&&d-s.radius>SIKT.far)return false
  return this.intersectsSphere(s)}}
let jobBeam=null   // Kevin 1.11: ljuspelaren för lastbilsjobbet
// Kevin 0.196: titta uppåt. uppLut = lutningen i förstaperson (brantare ju högre man tittar), uppVrid = hur mycket kameran bakom vrids
// uppåt när den redan är nere vid marken, lagom = P.look för kamerans höjd, som inte ska ner under marken
const uppLut=(l,k=1)=>l<0?Math.tan(Math.min(1.4,-l*k)):-l*k,uppVrid=(l,fran)=>Math.max(0,-l-fran)*1.25,lagom=(l,lagst)=>Math.max(l,-lagst)
const scene=new T.Scene();globalThis.KVscene=scene;const cam=globalThis.KVcam=new T.PerspectiveCamera(61,1,.12,1300),sun=new T.DirectionalLight(0xffe6c1,2.4)
// Kevin 1.40: högre fps. Förut räknades läget om för alla saker i världen varje bildruta, även de osynliga (två av tre). Nu hoppas de över
// och räknas om när de syns igen. Marken och husen står still och räknas inte om alls.
scene.matrixAutoUpdate=false
scene.onBeforeRender=(r,s,c)=>{if(hela){scene.children=hela;hela=null}
 const e=c.matrixWorld.elements;SIKT.x=e[12];SIKT.y=e[13];SIKT.z=e[14]
 SIKT.k=c.isPerspectiveCamera?c.projectionMatrix.elements[5]*view.height/2:1e9
 SIKT.far=scene.fog&&e[13]<90?2.9/scene.fog.density:1e9
 // Kevin 0.193: fordon, folk och båtar som varken syns i bild eller kan kasta skugga dit hoppas över helt (förut räknades varje hjul och arm)
 if(ren.cpu)return
 vyM.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);vyF.setFromProjectionMatrix(vyM);dolda.length=0
 const L=scene.children,S=sun.target.position
 for(let i=0,n=L.length;i<n;i++){const o=L[i];if(!o.visible||!o.isGroup||!o.userData.ingenSno||o===car)continue
  const p=o.position;if(!p.x&&!p.z)continue
  let r=o.userData.radie;if(!r){vyB.setFromObject(o);r=o.userData.radie=vyB.isEmpty()?30:Math.max(4,1.3*Math.max(vyB.min.distanceTo(p),vyB.max.distanceTo(p)))}
  vyS.center.copy(p);vyS.radius=r
  if(vyF.intersectsSphere(vyS))continue
  if(Math.abs(p.x-S.x)<55+r&&Math.abs(p.z-S.z)<55+r&&r>4.1)continue
  if(Math.abs(p.x-S.x)<12&&Math.abs(p.z-S.z)<12)continue
  o.visible=false;dolda.push(o)}
 // Kevin 0.211: av cirka 5 000 saker i världen syns några hundra. De plockas ut här, så att three.js slipper gå igenom alla flera gånger
 // per bild (läge, synlighet och skugga). Den fulla listan läggs tillbaka i onAfterRender
 kort.length=0
 for(let i=0,n=L.length;i<n;i++){const o=L[i];if(!o.visible)continue
  if(!o.still||!o.isMesh||o.children.length||o.matrixWorldNeedsUpdate||!o.frustumCulled){lagen(o,false);kort.push(o);continue}
  if(vyF.intersectsObject(o)){kort.push(o);continue}
  if(!o.castShadow)continue
  const s=(o.boundingSphere===undefined?o.geometry.boundingSphere:o.boundingSphere);if(!s||Math.abs(s.center.x-S.x)<130+s.radius&&Math.abs(s.center.z-S.z)<130+s.radius)kort.push(o)}
 BUNT.fore(c,vyF,kort)
 hela=L;scene.children=kort}   // Kevin 0.211: smådelarna ritas i buntar
const BUNT=bunt(o=>ren.compile(o,cam,scene),o=>!!ren.properties.get(o.material).currentProgram?.isReady()),kort=[];let hela=null
const vyM=new T.Matrix4(),vyF=new T.Frustum(),vyS=new T.Sphere(),vyB=new T.Box3(),dolda=[]
scene.onAfterRender=()=>{if(hela){scene.children=hela;hela=null}BUNT.efter();for(const o of dolda)o.visible=true;dolda.length=0}
function lagen(o,f){
 if(!o.visible){if(f)o.matrixWorldNeedsUpdate=true;return}
 if(o.isCamera||o.isSkinnedMesh){o.updateMatrixWorld(f);return}
 if(o.matrixAutoUpdate)o.updateMatrix()
 if(o.matrixWorldNeedsUpdate||f){if(o.matrixWorldAutoUpdate){if(o.parent===scene||!o.parent)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix)}o.matrixWorldNeedsUpdate=false;f=true}
 const c=o.children;for(let i=0,n=c.length;i<n;i++)lagen(c[i],f)
}
if(!ren.cpu)scene.matrixWorldAutoUpdate=false
if(!ren.cpu)scene.updateMatrixWorld=()=>{const c=scene.children;for(let i=0,n=c.length;i<n;i++)lagen(c[i],false)}
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:170});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002
const hemi=new T.HemisphereLight(0xe4efff,0xc0ad9c,1.67);scene.add(sun,sun.target,hemi)
scene.fog=new T.FogExp2(0xffe4bd,.0031)
let seed=44;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const sunVector=new T.Vector3()
scene.userData.sun=sunVector
// Andersson 1.27: himlen ligger i himmel.js. Den gamla här under ritas av reserven utan grafikkort (soft), som inte kan rita
// den nya, och med #utanhimmel.
const himlen=ren.cpu||/utanhimmel/i.test(location.hash)?null:(/gammalnatur/i.test(location.hash)?himmel:polyhimmel)(scene)
const sky=himlen?null:new T.Mesh(new T.SphereGeometry(1100,48,32),new T.ShaderMaterial({uniforms:{sunDir:{value:sunVector},night:{value:0}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 dir;uniform vec3 sunDir;uniform float night;
void main(){
vec3 d=normalize(dir);float h=max(d.y,0.);
vec3 c=mix(vec3(1.,.839,.645),vec3(.39,.748,.901),smoothstep(.0,.32,h));c=mix(c,vec3(.072,.35,.672),smoothstep(.23,.82,h));
float s=distance(d,sunDir);
c+=vec3(.43,.248,.085)*exp(-s*5.);c=mix(c,vec3(1.,1.,.87),1.-smoothstep(.041,.043,s));
vec3 n=mix(vec3(.035,.055,.12),vec3(.006,.01,.03),smoothstep(0.,.55,h));c=mix(c,n,night);
c+=vec3(.42,.17,.05)*exp(-s*2.6)*night*(1.-night)*4.*(1.-h);
vec3 q=floor(d*230.);float r=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);
c+=vec3(.9,.92,1.)*step(.9965,r)*smoothstep(.03,.15,h)*smoothstep(.5,.9,night)*(.4+.6*fract(r*97.));
gl_FragColor=vec4(c,1.);}`}))
if(sky){sky.renderOrder=-5;scene.add(sky)}
// Kevin: solen står där den står i Kvicksund just nu (59,45° N, 16,32° Ö). När solen gått ner blir det
// mörkt: stjärnor, blå natthimmel, gatlyktor som lyser och strålkastare på bilen. "Riktig tid av" ger
// spelets gamla dygn igen.
const KVT=(()=>{
 const rad=Math.PI/180,cl=v=>Math.min(1,Math.max(0,v)),sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)}
 function sunPos(ms){
  let d=ms/864e5-10957.5,g=(357.529+.98560028*d)*rad,q=280.459+.98564736*d
  let L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*rad,e=(23.439-36e-8*d)*rad
  let ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L))
  let gmst=(18.697374558+24.06570982441908*d)%24,ha=(gmst*15+16.32)*rad-ra,la=59.45*rad
  let alt=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(ha))
  let az=Math.atan2(-Math.sin(ha),Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(ha))
  return [alt,az]
 }
 const dayFog=new T.Color(0xffe4bd),nightFog=new T.Color(0x0a1120),duskFog=new T.Color(0xd9906c)
 const daySun=new T.Color(0xffe6c1),moon=new T.Color(0x9fb3e0),lowSun=new T.Color(0xffb27a)
 const dayWater=new T.Color(0x338ba1),nightWater=new T.Color(0x0c2633),duskWater=new T.Color(0x4f6f8a)
 const daySky=new T.Color(0xe4efff),nightSky=new T.Color(0x5a6c9c),dayGround=new T.Color(0xc0ad9c),nightGround=new T.Color(0x2a2722)
 let heads=null,pools=null,beam=null
 function build(){
  let L=globalThis.KVlamps||[],o=new T.Object3D()
  heads=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xfff2c8}),Math.max(1,L.length))
  pools=new T.InstancedMesh(new T.CircleGeometry(4.6,18),new T.MeshBasicMaterial({color:0xffb860,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}),Math.max(1,L.length))
  L.forEach(([x,y,z,a,top],i)=>{
   o.position.set(x,top??y+7.41,z);o.rotation.set(0,-a,0);o.scale.set(.42,.035,.9);o.updateMatrix();heads.setMatrixAt(i,o.matrix)
   o.position.set(x,y+.09,z);o.rotation.set(-Math.PI/2,0,0);o.scale.set(1,1,1);o.updateMatrix();pools.setMatrixAt(i,o.matrix)
  })
  heads.count=pools.count=L.length;pools.renderOrder=2;scene.add(heads,pools)
  // Kevin: två strålkastare, en från varje lykta, lite utåtriktade
  beam=[-1,1].map(k=>{const b=new T.SpotLight(0xfff0d0,0,0,.5,.6,2);b.position.set(k*.62,.75,-2.35);b.target.position.set(k*1.5,-1.6,-18);car.add(b,b.target);return b})
 }
 // Kevin 0.174: kör man åkeriets lastbil flyttas strålkastarna dit, annars sitter de på den egna bilen (lika många lampor hela tiden)
 const sitt=(m,v)=>{if(!beam||beam[0].parent===m)return;beam.forEach((b,i)=>{const k=i?1:-1;m.add(b,b.target);b.position.set(k*(v?v[0]:.62),v?v[1]:.75,v?v[2]:-2.35);b.target.position.set(k*1.5,v?-1.1:-1.6,-18)})}
 const K={skjut:0,lyse:0,sitt,
  // William 0.218: en omkullkörd lyktstolpe lyser inte
  slack(i,av){const q=(globalThis.KVlamps||[])[i];if(!heads||!q)return;const [x,y,z,a,top]=q,o=new T.Object3D(),s=av?1e-4:1
   o.position.set(x,top??y+7.41,z);o.rotation.set(0,-a,0);o.scale.set(.42*s,.035*s,.9*s);o.updateMatrix();heads.setMatrixAt(i,o.matrix);heads.instanceMatrix.needsUpdate=true
   o.position.set(x,y+.09,z);o.rotation.set(-Math.PI/2,0,0);o.scale.setScalar(s);o.updateMatrix();pools.setMatrixAt(i,o.matrix);pools.instanceMatrix.needsUpdate=true},
  real:true,mode:globalThis.KVLIGHT||'cycle',at:null,night:0,sunPos,
  // Var solen står i varje läge. Dygnet följer datorns klocka, så alla som spelar tillsammans har samma tid.
  sky(){
   if(K.mode==='real')return sunPos(K.at??Date.now())
   if(K.mode==='night')return [-.42,Math.PI]
   if(K.mode==='cycle'){
    const t=((K.at??((globalThis.KVM?.now?.()??Date.now())+K.skjut))/1000)%1800   // Kevin 0.156: rummets klocka
    if(t<1200){const f=t/1200;return [Math.sin(f*Math.PI)*.78-.02,(70+f*220)*rad]}   // 20 min dag: upp i nordost, ner i nordväst
    const f=(t-1200)/600;return [-.02-Math.sin(f*Math.PI)*.45,(290+f*140)*rad]       // 10 min natt
   }
   return [.7,200*rad]
  },
  apply(){
   if(!heads)build()
   if(K.real){
    let [alt,az]=K.sky()
    sunVector.set(Math.cos(alt)*Math.sin(az),Math.sin(alt),-Math.cos(alt)*Math.cos(az))
   }
   let y=sunVector.y,day=K.real?sm(-.11,.05,y):1,night=1-day,dusk=K.real?4*day*night:0
   K.night=night
   let lit=K.real?sm(-.035,.06,y):1
   sun.intensity=(1.18+Math.max(0,y)*1.95)*lit+.28*night
   sun.color.copy(daySun).lerp(lowSun,K.real?cl(1-y/.15)*lit:0).lerp(moon,night)
   hemi.intensity=1.67*(.14+.86*day)
   hemi.color.copy(daySky).lerp(nightSky,night);hemi.groundColor.copy(dayGround).lerp(nightGround,night)
   scene.fog.color.copy(dayFog).lerp(duskFog,dusk*.6).lerp(nightFog,night)
   if(sky)sky.material.uniforms.night.value=night
   if(himlen){himlen.light(sunVector,night,dusk);himlen.horizon(scene.fog.color)}   // Andersson 1.27: dimman får himlens färg vid horisonten
   if(globalThis.KVwater)KVwater.material.color.copy(dayWater).lerp(duskWater,dusk*.5).lerp(nightWater,night)
   let on=K.lyse=sm(.25,.6,night)
   heads.visible=pools.visible=on>0;pools.material.opacity=.32*on
   for(const b of beam){b.intensity=on*260;b.color.set(globalThis.KVKIT?.lamp()??0xfff0d0)}
  }}
 return K
})()
globalThis.KVT=KVT   // William 0.232: dygnet följer den riktiga klockan: :00–:20 dag, :20–:30 natt, :30–:50 dag, :50–:00 natt   // Kevin 0.215: klockan som admin har ställt
const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(.5,1,7),ball=new T.DodecahedronGeometry(.5),mat=new T.MeshLambertMaterial({flatShading:true}),base=new T.Object3D(),col=new T.Color()
let batches=new Map()
KR.boll=ball;KR.kub=cube;KR.H=(x,z)=>heightAt(D,x,z)
function obj(geo,x,y,z,w,h,d,c,rot=0,rx=0,rz=0){
if((KR.nu||KR.auto)&&KR.del(geo,[x,y,z,w,h,d,c,rot,rx,rz]))return
let list=batches.get(geo);if(!list)batches.set(geo,list=[])
list.push([x,y,z,w,h,d,c,rot,rx,rz])}
function box(...a){obj(cube,...a)}
function flush(shadows=true){
// Kevin 1.40: stora högar delas i rutor om 300 m, så att det som är bakom ryggen eller långt bort inte ritas (inte heller i skuggorna)
for(let [geo,B] of batches){const rutor=new Map()
if(B.length<150)rutor.set(0,B)
else for(const q of B){const k=Math.floor(q[0]/300)*1000+Math.floor(q[2]/300);let r=rutor.get(k);if(!r)rutor.set(k,r=[]);r.push(q)}
for(const A of rutor.values()){const m=new T.InstancedMesh(geo,geo.userData.mat||mat,A.length);let i=0
for(let [x,y,z,w,h,d,c,rot,rx,rz] of A){base.position.set(x,y,z);base.scale.set(w,h,d);base.rotation.set(rx,rot,rz,'YXZ');base.updateMatrix();m.setMatrixAt(i,base.matrix);m.setColorAt(i++,col.set(c))}
m.receiveShadow=m.castShadow=shadows;if(geo.userData.lov&&!geo.userData.hus)m.receiveShadow=false;m.matrixAutoUpdate=false;m.still=true;LOV.hog(m);scene.add(m)}}batches.clear()}
// Andersson 1.27: molnen ritas av himlen (himmel.js) när den finns. Slumptalen dras ändå, så att resten av världen hamnar där den låg.
for(let i=0;i<(ren.cpu?0:76);i++){let a=rnd()*6.28,b=rnd()*125+50;for(let j=0;j<5;j++){const c=[ball,Math.cos(a)*680+rnd()*75,b+rnd()*12,Math.sin(a)*680,26+rnd()*100,6+rnd()*17,45,0xfffcf0];if(!himlen)obj(...c)}}
flush(false)
KR.auto=true
// Kevin 0.193: världen byggs i många omgångar och blev över tusen små högar med samma form. Här läggs de ihop, en hög per form och
// ruta om 300 m. Zonerna som släcks på långt håll (userData.zon) och guppen lämnas i fred.
function packa(){
 const G=new Map(),bort=new Set(),M=new T.Matrix4(),C=new T.Color(),V=new T.Vector3()
 for(const o of scene.children){if(!o.isInstancedMesh||!o.still||!o.visible||o.material!==mat||o.userData.bump||o.userData.zon||o.userData.chunk||!o.instanceColor||o.kvAntal!==undefined)continue
  let g=G.get(o.geometry);if(!g)G.set(o.geometry,g=[new Map(),new Map()]);g=g[+o.castShadow];bort.add(o)
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);V.setFromMatrixPosition(M);const k=Math.floor(V.x/300)*1000+Math.floor(V.z/300);let r=g.get(k);if(!r)g.set(k,r=[]);r.push(o,i)}}
 const nya=[]
 for(const [geo,par] of G)par.forEach((rutor,skugga)=>{for(const r of rutor.values()){const m=new T.InstancedMesh(geo,mat,r.length/2)
  for(let i=0;i<r.length;i+=2){r[i].getMatrixAt(r[i+1],M);m.setMatrixAt(i/2,M);r[i].getColorAt(r[i+1],C);m.setColorAt(i/2,C)}
  m.castShadow=m.receiveShadow=!!skugga;m.matrixAutoUpdate=false;m.still=true;nya.push(m)}})
 scene.children=scene.children.filter(o=>!bort.has(o));for(const o of bort){o.parent=null;o.dispose()}
 for(const m of nya)scene.add(m)
}
const ground=new Map()
function face(a,b,c,y,k){
 if(y===0&&layer===-1&&D.hideFace?.(a,b,c))return
 const i=Math.floor(a[0]/144),j=Math.floor(a[1]/144),key=i*1000+j
 let g=ground.get(key)
 if(!g){g={i,j,p:[],c:[]};ground.set(key,g)}
 const A=H(...a),B=H(...b),C=H(...c)
 g.p.push(a[0],y+A,a[1],b[0],y+B,b[1],c[0],y+C,c[1])
 if(k===0x7bb04c){
  // Fairway triangles are clipped on a ten-metre grid for alternating mowing bands.
  const X=(a[0]+b[0]+c[0])/3,Z=(a[1]+b[1]+c[1])/3
  if(Math.floor((X<1900?X:Z)/10)%2)k=0x75a749
 }
 col.set(k)
 for(let n=0;n<3;n++)g.c.push(col.r,col.g,col.b)
}
// Clip each surface to the terrain grid so even thin lane markings follow hills.
// The approaches to the canal crossings use a curved grade between DEM samples.
// Subdivide both turf and paving so the ground cannot cover a downhill driveway.
function canalGrade(x,z){
 return z < -3260 && x < -760 &&
  ((Math.abs(x+855)<97 && Math.abs(z+3351)<97) ||
   (Math.abs(x+2068)<127 && Math.abs(z+3571)<111))
}
function drape(p,y,k,stage=0,pir=false){
 if(p.length<3)return
 if(!pir&&p.every(([x,z])=>x>=-40.001&&x<=100.001&&z>=-290.001&&z<=-149.999)){pir=true;stage=0}
 // Gilliniels 0.168: Samma täta rutnät för asfalt, gräs och markeringar i nedfarten.
 const port=p.some(([x,z])=>x>=-310&&x<=-190&&z>=-1360&&z<=-1290)
 let step=port?1:pir?1.25:D.pabank&&p.some(([x,z])=>D.pabank(x,z))?2.5:k===0x7bb04c?10:p.some(([x,z])=>canalGrade(x,z)||x>-148&&x< -102&&z> -1288&&z< -1230)?2:(lifted.has(layer)||p.some(([x,z])=>x>=-310&&x<=-50&&z>=-920&&z<=-500))?5:20
 for(let axis=stage;axis<3;axis++){
  let min=Infinity,max=-Infinity
  for(let q of p){let t=axis===0?q[0]:axis===1?q[1]+4290:q[0]-q[1]-4290
   min=Math.min(min,t);max=Math.max(max,t)}
  let edge=step*Math.floor((min+max+step)/(2*step))
  if(edge<=min+.000001)edge+=step
  if(edge>=max-.000001)edge-=step
  if(edge<=min+.000001||edge>=max-.000001)continue
  let left=[],right=[]
  for(let i=0;i<p.length;i++){
   let a=p[i],b=p[(i+1)%p.length],u=(axis===0?a[0]:axis===1?a[1]+4290:a[0]-a[1]-4290)-edge,v=(axis===0?b[0]:axis===1?b[1]+4290:b[0]-b[1]-4290)-edge
   if(u<=0)left.push(a);if(u>=0)right.push(a)
   if(u*v<0){let t=u/(u-v),m=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];left.push(m);right.push(m)}
  }
  drape(left,y,k,axis,pir);drape(right,y,k,axis,pir);return
 }
 for(let i=2;i<p.length;i++)face(p[0],p[i-1],p[i],y,k)
}
function tri(a,b,c,y,k){drape([a,b,c],y,k)}
function area(p,y,k){for(let [a,b,c] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))tri(p[a],p[b],p[c],y,k)}
function surface(){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Kevin 0.193: nio markrutor blir en (samma ytor och färger), så att marken ritas med en niondel så många anrop
 let rutor=[...ground.values()],mark=null;if(!ren.cpu&&nyMark)mark=markMaterial(T,D,rutor)   // Oskar 0.249
 if(!ren.cpu){const by=new Map();for(const r of rutor){const k=Math.floor(r.i/3)*1000+Math.floor(r.j/3);let l=by.get(k);if(!l)by.set(k,l=[]);let q=l.at(-1);if(!q||q.n+r.p.length>9e5)l.push(q={n:0,d:[],i:r.i,j:r.j});q.d.push(r);q.n+=r.p.length}
  const ihop=(d,k,n)=>{const a=new Float32Array(n);let o=0;for(const r of d){a.set(r[k],o);o+=r[k].length}return a}
  rutor=[...by.values()].flat().map(q=>({i:q.i,j:q.j,p:ihop(q.d,'p',q.n),c:ihop(q.d,'c',q.n)}))}
 for(let {p,c,i,j} of rutor){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
  let m=new T.Mesh(g,mark||material);m.receiveShadow=true;m.matrixAutoUpdate=false;m.still=true;m.userData.chunk=[i*144+72,j*144+72];scene.add(m)
 }ground.clear()
}
const cells=atob(D.solidCells),canopy=atob(D.cover)
// Kevin: större karta (D.grid byggs i game.js av KX) och ett finare rutnät vid Piren
const G=D.grid
for(let j=0;j<G.nz;j++)for(let i=0;i<G.nx;i++){
 let n=j*G.nx+i;if(!G.solid[n])continue
 let x=i*20+G.x0,z=j*20+G.z0,a=[x,z],b=[x+20,z],c=[x+20,z+20],d=[x,z+20]
 let wood=G.wood[n],k=wood?0x4c723e:0x88aa53;
 if(x>=-330&&x< -110&&z>=-1430&&z< -1250){
  if(x>=-300&&x< -200&&z>=-1350&&z< -1310){drape([a,d,c,b],0,k);continue}
  for(let X=x;X<x+20;X+=5)for(let Z=z;Z<z+20;Z+=5){
   face([X,Z],[X+5,Z+5],[X+5,Z],0,k);face([X,Z],[X,Z+5],[X+5,Z+5],0,k)
  }
  continue
 }
 if(D.pabank&&[[0,0],[20,0],[0,20],[20,20],[10,10]].some(([a,b])=>D.pabank(x+a,z+b))){for(let X=x;X<x+20;X+=2.5)for(let Z=z;Z<z+20;Z+=2.5){face([X,Z],[X+2.5,Z+2.5],[X+2.5,Z],0,k);face([X,Z],[X,Z+2.5],[X+2.5,Z+2.5],0,k)}continue}   // William 0.170: banken
 const pir=x>=-40&&x<100&&z>=-290&&z<-150,st=pir?1.25:5;if(!pir&&(canalGrade(x+10,z+10)||x>=-160&&x< -100&&z>=-1270&&z< -1230)){
 drape([a,d,c,b],0,k)
 }else if(pir||x>=-300&&x< -60&&z>=-910&&z< -510){
 for(let X=x;X<x+20;X+=st)for(let Z=z;Z<z+20;Z+=st){
 let u=[X,Z],v=[X+st,Z],w=[X+st,Z+st],q=[X,Z+st],rise=Math.abs(H(...u)-H(...v))/st
 let color=rise>.29?0x918575:rise>.18?0x9b9a54:k
 face(u,w,v,0,color);face(u,q,w,0,color)}
 }else{face(a,c,b,0,k);face(a,d,c,0,k)}
}
for(let p of D.coast)area(p,0,0x88aa53)
area([[978,2630],[1198,2630],[1198,2880],[978,2880]],0,0x82984a)
for(let p of D.land)for(let j=0;j<p.length;j++){
 let [x,z]=p[j],[X,Z]=p[(j+1)%p.length],len=Math.hypot(X-x,Z-z),n=Math.ceil(len/9)
 for(let i=0;i<n;i++){let t=(i+.5)/n,u=x+t*(X-x),v=z+t*(Z-z),h=H(u,v)+1
 if(Math.abs(u-.37*(v+220))<29&&v< -135&&v> -407)continue
 if(v>2629||v<-4289||Math.abs(u)>2999)continue
 let t0=i/n,t1=(i+1)/n,aa=[x+t0*(X-x),z+t0*(Z-z)],bb=[x+t1*(X-x),z+t1*(Z-z)],a=Math.atan2(Z-z,X-x)
 if(!(v< -2760&&u> -2290&&u<690))continue   // William 0.157: sanden ritas av strand.js, här är bara kanalens klippor kvar
 for(let sign of [-1,1]){
 if(sign<0&&v< -141&&v> -200&&u<22&&u> -24)continue
 // Kevin 1.11: inte heller i viken nedanför stationen (där är marken omgjord, game.js). Sandremsorna stack ut som spetsar över vattnet.
 if(v< -158&&v> -200&&u<3&&u> -42)continue
 let g=H(...aa),b=H(...bb),depth=v< -2760&&u> -2290&&u<690?1.38:2+Math.min(5,h)
 let [U,V]=point(...aa,a,0,sign*depth),[W,Q]=point(...bb,a,0,sign*depth)
 let geo=ground.get(Math.floor(u/144)*1000+Math.floor(v/144))
 if(!geo)continue
 // A narrow turf lip, weathered rock face and dark waterline at the canal.
 if(v< -2760&&u> -2290&&u<690){
  const hash=Math.sin(17.3*u+v*7.1)*.5+.5,steep=Math.max(g,b)>2.7
  function band(start,end,color){
   const f=t=>[aa[0]+(U-aa[0])*t,g*(1-t)-.034-t*.08,aa[1]+(V-aa[1])*t]
   const k=t=>[bb[0]+(W-bb[0])*t,b*(1-t)-.034-t*.08,bb[1]+(Q-bb[1])*t]
   geo.p.push(...f(start),...k(start),...f(end),...f(end),...k(start),...k(end))
   col.set(color);for(let n=0;n<6;n++)geo.c.push(col.r,col.g,col.b)
  }
  band(0,.24,hash>.5?0x69813f:0x788d46)
  band(.24,.81,steep?hash>.46?0x89857a:0x828175:hash>.52?0x8c845d:0x808251)
  band(.81,1.04,0x514f43)
  if(sign===1){
   for(let j=0;j<3;j++){
    let t=(j+.5)/3,A=aa[0]+(bb[0]-aa[0])*t,B=aa[1]+(bb[1]-aa[1])*t
    let h=H(A,B),w=Math.hypot(bb[0]-aa[0],bb[1]-aa[1])/3
    for(let k of [-1,1]){
     let [ex,ez]=point(A,B,a,0,k*.81)
     obj(ball,ex,h*.27,ez,w*1.35,h*(.65+hash*.33),1.37,j===0?0x79796e:j===1?0x8a8778:0x777368,-a,.14,.08)
     if(!j&&hash>.3&&Math.abs(u+2090)>5&&Math.abs(u+2045)>6&&Math.abs(u+854)>8){
      obj(ball,ex,h*.92,ez,3.8,h*.47+.61,1.53,hash>.64?0x4a692d:0x718232,-a)
     }
    }
   }
  }
  continue
 }
 }}
}
KVSTRAND.rita((a,b,c,k)=>{
 const i=Math.floor(a[0]/144),j=Math.floor(a[2]/144),q=i*1000+j;let g=ground.get(q);if(!g)ground.set(q,g={i,j,p:[],c:[]})
 if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<0)[b,c]=[c,b]
 g.p.push(...a,...b,...c);col.set(k);for(let n=0;n<3;n++)g.c.push(col.r,col.g,col.b)})
for(let p of D.fields)area(p,.012,0xc3b75b)
for(let p of D.meadows||[])area(p,.012,0x9db552)

for(let [p,k] of D.golf){
 const colors=[0x53813e,0x7bb04c,0xa3ce59,0x3288aa,0xecc88a,0x84ba52]
 if(k===3)continue   // William 0.180: dammarna har en egen vattenyta (nedan)
 area(p,.018+k*.007,colors[k])
}
for(let {pin:[x,z],tee:[u,v],via,tees} of D.course.holes){
 let y=H(x,z),a=Math.atan2((via?.[1]??z)-v,(via?.[0]??x)-u)
 obj(ball,x,y+.05,z,.5,.055,.5,0x20331a)
 for(let i=0;i<5;i++)box(x,y+.34+i*.55,z,.052,.55,.052,i%2?0x263344:0xffffff)
 for(let i=0;i<7;i++)box(x+.056+i*.11,y+2.55,z+.045*Math.sin(i),.119,.49-.027*i,.07,0xf34024)
 for(let k of [-1,1]){
  for(let j of [41,47]){
   if(j===47&&tees[41].length===tees[47].length)continue
   const [f,r]=tees[j].tee,X=f-k*Math.sin(a)*2.38,Z=r+k*Math.cos(a)*2.38
   obj(ball,X,H(X,Z)+(j===41?.166:.127),Z,.28,.25,.28,j===41?0xf35235:0x50bafa)
  }
  let X=u-k*Math.sin(a)*2.46,Z=v+k*Math.cos(a)*2.46
  obj(ball,X,H(X,Z)+.148,Z,.29,.24,.29,0xffd12d)
 }
}
for(let p of D.yards)area(p,.019,0x8db952)
const nyDrives=new Map(Object.values(D.ny||{}).filter(n=>n.access!=null).map(n=>[n.access,n]))
for(let [id,[p,q,w]]of D.entries.entries())if(!D.entries[id].gone)link([p,q],(x,z,a,l)=>{
 const n=nyDrives.get(id)
 if(!n)return strip(x,z,a,l,w,0,.025,w>3?0x878787:0xb8ac95)
 let asphalt=n.kind===1||n.seed%4===0,c=asphalt?0x838484:0xc2b39e
 strip(x,z,a,l,w+.21,0,.036,0x938a76)
 strip(x,z,a,l,w,0,.044,c)
 if(n.kind===1){
  const [part,side]=n.entry,wall=n.parts[part],span=wall[side%2?2:3]
  const angle=wall[4]+side*Math.PI/2,depth=Math.min(3.2,l*.68)
  // Widen the paving at both doorposts even on an oblique approach.
  const approach=Math.cos(a-angle)
  if(approach>.55){
   const b=Math.min(6.14,span)*.5
   drape([point(x,z,angle,0,-b),point(x,z,angle,0,b),
          point(x,z,a,depth,w/2),point(x,z,a,depth,-w/2)],.052,0x93918a)
   strip(x,z,angle,.38,2*b,0,.058,0xafa99d)
  }
 }
 for(let k of [-1,1]){
  let s=k*(w/2-.03)
  drape([point(x,z,a,l-Math.min(2.45,l*.51),s),point(x,z,a,l,s+k*.91),point(x,z,a,l,s)],.045,c)
  if(w>2.6)strip(x,z,a,l,.23,k*w*.269,.046,asphalt?0x7d7e7e:0xb7aa97)
 }
})
for(let [p,c,h] of D.plots)area(p,h,c)
for(let p of D.sand)area(p,.037,0xe7c884)
for(let p of D.parks)if(!p.race)area(p,.026,0x66696b)
flush(false)
const nat=ren.cpu||/gammalnatur/i.test(location.hash)?null:natur(scene,ren)   // Oskar: natur.js
let water=nat?{material:nat.damm}:new T.Mesh(new T.PlaneGeometry(12500,12500),new T.MeshBasicMaterial({color:0x338ba1}));if(!nat){water.rotation.x=-Math.PI/2;water.position.y=0;scene.add(water);globalThis.KVwater=water}
for(const q of D.dammar){const m=new T.Mesh(new T.ShapeGeometry(new T.Shape(q.p.map(([x,z])=>new T.Vector2(x,-z)))),water.material);m.rotation.x=-Math.PI/2;m.position.y=q.Y;scene.add(m)}   // William 0.180: golfdammarna
for(let i=0;i<(ren.cpu?240:1600);i++){const q=[(rnd()-.5)*1400,.022,-280+(rnd()-.5)*365,1+rnd()*14,.01,.1+rnd()*.6,rnd()<.6?0x5ab1bc:0x9bdeda];if(!nat)box(...q)}
flush(false)
function point(x,z,a,f,r){return [x+Math.cos(a)*f-Math.sin(a)*r,z+Math.sin(a)*f+Math.cos(a)*r]}
function strip(x,z,a,l,w,r,y,c){let A=point(x,z,a,0,r-w/2),B=point(x,z,a,l,r-w/2),C=point(x,z,a,l,r+w/2),E=point(x,z,a,0,r+w/2);drape([A,E,C,B],y,c)}
function link(path,fn){for(let i=1;i<path.length;i++){let [x,z]=path[i-1],[X,Z]=path[i];fn(x,z,Math.atan2(Z-z,X-x),Math.hypot(X-x,Z-z))}}
function beam(x,z,a,f,r,y,w,h,d,c){let [X,Z]=point(x,z,a,f,r);let slope=w>2?(H(X+.5*w*Math.cos(a),Z+.5*w*Math.sin(a))-H(X-.5*w*Math.cos(a),Z-.5*w*Math.sin(a)))/w:0
 box(X,H(X,Z)+y,Z,w*Math.hypot(1,slope),h,d,c,-a,0,Math.atan(slope))}
function lamp(...q){KR.i('lykta',q[0],q[1],g=>{g.lampa=(globalThis.KVlamps||[]).length;lampa(...q)})}
function lampa(x,z,a,side){{let [X,Z]=point(x,z,a,0,-2*side);(globalThis.KVlamps||(globalThis.KVlamps=[])).push([X,H(X,Z),Z,a])}
 beam(x,z,a,0,0,3.8,.14,7.6,.14,0x475465);beam(x,z,a,0,-1*side,7.6,.12,.12,2.1,0x354050);beam(x,z,a,0,-2*side,7.55,.47,.16,1,0x273546);beam(x,z,a,0,-2*side,7.45,.39,.05,.95,0xffedb5)}
const onRoadGrid=new Map()
for(const [id,[p,w,,,,bridge]] of D.roads.entries()){if(bridge)continue
 for(let i=1;i<p.length;i++){const [x1,z1]=p[i-1],[x2,z2]=p[i],r=w/2+.45
  for(let cx=Math.floor((Math.min(x1,x2)-r)/40);cx<=Math.floor((Math.max(x1,x2)+r)/40);cx++)for(let cz=Math.floor((Math.min(z1,z2)-r)/40);cz<=Math.floor((Math.max(z1,z2)+r)/40);cz++){
   const k=cx*100000+cz;if(!onRoadGrid.has(k))onRoadGrid.set(k,[]);onRoadGrid.get(k).push([x1,z1,x2,z2,r,id])}}}
// ligger (x,z) på någon annan väg än id? (t.ex. den andra körbanan på en 2+1-väg)
function onOtherRoad(x,z,id){
 for(const [x1,z1,x2,z2,r,j] of onRoadGrid.get(Math.floor(x/40)*100000+Math.floor(z/40))||[]){
  if(j===id)continue
  const dx=x2-x1,dz=z2-z1,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/L))
  if(Math.hypot(x-x1-dx*t,z-z1-dz*t)<r)return true}
 return false}
// vägräckena i ett rutnät: ligger (x,z) inom 2,2 m från ett räcke?
const railGrid=new Map()
for(const [[x1,z1],[x2,z2],id,kind] of D.rails){if(kind===1)continue
 for(let cx=Math.floor((Math.min(x1,x2)-3)/40);cx<=Math.floor((Math.max(x1,x2)+3)/40);cx++)for(let cz=Math.floor((Math.min(z1,z2)-3)/40);cz<=Math.floor((Math.max(z1,z2)+3)/40);cz++){const k=cx*100000+cz;if(!railGrid.has(k))railGrid.set(k,[]);railGrid.get(k).push([x1,z1,x2,z2])}}
function nearRail(x,z){for(const [x1,z1,x2,z2] of railGrid.get(Math.floor(x/40)*100000+Math.floor(z/40))||[]){const dx=x2-x1,dz=z2-z1,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-x1)*dx+(z-z1)*dz)/L));if(Math.hypot(x-x1-dx*t,z-z1-dz*t)<2.2)return true}return false}
function gap(x,z,r=0){return D.junctions.some(([u,v,s])=>Math.abs(x-u)<s+r&&Math.hypot(x-u,z-v)<s+r)}
for(let [id,[p,w,name,main,dirt,bridge]] of D.roads.entries()){
 layer=id
 if(id===321||D.roads[id].hide)continue
 let steps=0
 link(p,(x,z,a,l)=>{
 let c=dirt?0xb19970:main?0x444957:0x57595e,y=dirt?.037:main?.063:.043
 // Oskar 0.246: hoppa = så många meter av biten som ritas av vagar.js i stället
 const ny=D.roads[id].ny,hoppa=ny&&steps>ny[0]-.1&&steps<ny[1]-.1?Math.min(l,ny[1]-steps):0
 if(hoppa<l-.1){const [x0,z0]=point(x,z,a,hoppa,0)
 strip(x0,z0,a,l-hoppa,w+1,0,.033,0x928977);strip(x0,z0,a,l-hoppa,w,0,y,c)
 for(let i=0;i<10;i++)tri([x0,z0],point(x0,z0,i*.62832,w/2,0),point(x0,z0,(i+1)*.62832,w/2,0),y,c)}
 // Isak 0.66: vägar med egen målning efter Street View (look sätts i platser.js, t.ex. Södra Kvicksundsvägen):
 // center = streckad mittlinje, edge = 'dash' (streckade kantlinjer) eller 'none', walk = heldragen linje för gångfältet
 // på den sidan (-1 vänster, 1 höger), lamps = vilken sida lyktstolparna står på
 const look=D.roads[id].look
 if(look&&!dirt){
  const paint=(r,dash,gapLen,width)=>{if(hoppa)return;for(let f=dash?(gapLen-steps%gapLen)%gapLen:0;f<l;f+=dash?gapLen:3){const n=Math.min(dash||3,l-f),[u,v]=point(x,z,a,f,0);if(!gap(...point(u,v,a,n/2,r)))strip(u,v,a,n,width,r,.086,0xeee9d9)}}
  if(look.center)paint(0,3,9,.13)
  if(look.edge==='dash')for(const s of [-1,1])paint(s*(w/2-.3),1,4,.12)
  else for(const s of [-1,1])if(s!==look.walk)paint(s*(w/2-.35),0,0,.13)
  if(look.walk)paint(look.walk*(w/2-1.25),0,0,.14)
  const ls=look.lamps||1
  if(Math.abs(z)<1350)for(let f=(48-steps%48)%48;f<l;f+=48){let [u,v]=point(x,z,a,f,ls*(w/2+.63));if(!gap(u,v,3))lamp(u,v,a,ls)}
 // Gilliniels 0.78: Avsmalningen vid Piren har egna kantlinjer i platser.js.
 }else if(main&&!dirt&&!D.roads[id].ownEdges){
 for(let side of [-1,1]){
 let start=0
 for(let f=0;f<l;f+=3){
 let n=Math.min(3,l-f)
 if(gap(...point(x,z,a,f+n/2,side*(w/2-.35)))){
 if(f>start)strip(...point(x,z,a,start,0),a,f-start,.13,side*(w/2-.35),.086,0xeee9d9)
 start=f+n
 }}
 if(l>start)strip(...point(x,z,a,start,0),a,l-start,.13,side*(w/2-.35),.086,0xeee9d9)
 }
 if(w>=7)for(let f=(9-steps%9)%9;f<l;f+=9){let [u,v]=point(x,z,a,f,0);if((id===352||id===353)&&Math.abs(v+1324)<29)continue;if(!gap(u,v))strip(u,v,a,Math.min(3.2,l-f),.16,0,.09,0xfff9ea)}
 if(name!=='Kvicksundsbron'&&Math.abs(z)<1350)for(let f=(48-steps%48)%48;f<l;f+=48){let [u,v]=point(x,z,a,f,w/2+.63);if(!gap(u,v,3)&&Math.hypot(u-682,v-478)>19&&!D.utanLykta?.(u,v))lamp(u,v,a,1)}
 }
 if(main&&!bridge&&!D.roads[id].noPosts)for(let f=(32-steps%32)%32;f<l;f+=32){
  for(let side of [-1,1]){
   let r=(w/2+.68)*side
   if(gap(...point(x,z,a,f,r),3)||onOtherRoad(...point(x,z,a,f,r),id)||nearRail(...point(x,z,a,f,r)))continue
   KR.i('pinne',...point(x,z,a,f,r),()=>{   // William 0.218
   beam(x,z,a,f,r,.46,.115,.96,.135,0xebeade)
   beam(x,z,a,f,r,.772,.122,.21,.139,0x1d2634)
   beam(x,z,a,f,r,.78,.135,.091,.143,0xf4de8c)})
  }
 }
 steps+=l
 if(lifted.has(id)){
 for(let f=0;f<l;f+=3.5){
 let len=Math.min(l-f,3.5),mid=f+len/2,[X,Z]=point(x,z,a,mid,0),rise=deck(D,id,X,Z)
 if(rise<.03)continue
 let thick=bridge?.74:Math.min(rise+.35,6.9)
 if(id===352||id===353)thick=Math.hypot(X+249.5,Z+1324)<10?.62:thick
 beam(x,z,a,mid,0,-thick/2-.03,len+.13,thick,w+.19,0x828784)
 if(!bridge&&rise>.75&&!gap(X,Z))for(let r of [-1,1]){
 beam(x,z,a,mid,r*(w/2),.73,len+.15,.18,.13,0x919ba3)
 beam(x,z,a,mid,r*(w/2),.4,.11,.82,.1,0x667581)}
 }}
 if(bridge&&name!=='Kvicksundsbron'){
 if(!lifted.has(id))beam(x,z,a,l/2,0,-.52,l+.1,1.1,w+.6,0x6d7376)
 for(let s of [-1,1]){
 let r=s*(w/2+.15)
 for(let h of [.22,.68,1.15])beam(x,z,a,l/2,r,h,l+.12,h==.22?.34:.105,h==.22?.45:.125,h==.22?0xb2b1a9:0x485866)
 for(let f=0;f<l;f+=2.6)beam(x,z,a,f,r,.73,.11,1.02,.1,0x526275)
 }
 if(name==='Kvicksundsbron'&&l>10){beam(x,z,a,0,0,-3.3,2.6,6,w,0x838579);for(let f=7;f<l;f+=32){let [u,v]=point(x,z,a,f,6.38);lamp(u,v,a,1)}}
 }
 })
}
// Gilliniels 0.164: Snedstrecken följer vägens höjd över cykelporten.
{
 const a=1.52
 for(let f=-19;f<27;f+=2.45){
  layer=f<2.9?353:352
  const [x,z]=point(-249.7,-1324.41,a,f,-.83)
  strip(x,z,a+.79,2.28,.27,0,.108,0xe9e5d7)
  for(const k of [-1,1])strip(x,z,a,2.47,.12,.83+k*.87,.106,0xeee9d9)
 }
}for(let [p,id] of D.fillets){layer=id;area(p,.068,D.roads[id][3]?0x444957:0x57595e)}
layer=-99
for(let p of D.rail)link(p,(x,z,a,l)=>{
if(Math.abs(x+28.21)<.1&&Math.abs(z+257.71)<.1)return
strip(x,z,a,l,3.4,0,.035,0x7d746d);for(let r of [-.76,.76])strip(x,z,a,l,.11,r,.039,0x343338)
if(z<-165&&z>-375&&Math.abs(x)>150){beam(x,z,a,l/2,0,-.65,l+.05,1.35,4.6,0x495963);for(let r of [-2,2])beam(x,z,a,l/2,r,.67,l,.18,.14,0x354654)
for(let f=0;f<l;f+=20){beam(x,z,a,f,-1.9,3.6,.2,7.2,.2,0x334456);beam(x,z,a,f,-.9,7,.16,.13,2.4,0x334456);beam(x,z,a,f,0,-3.45,2,6,3,0x55595a)}}
})
// Dedicated cycle tracks, shared paths and painted on-road lanes.
for(let [i,[p,lane,bridge,loose,tunnel]] of D.cycles.entries()){
 // Kevin: cykelväg 0 (ner i tunneln vid Piren) fick lager -2, samma som stationstunneln, och hamnade under marken
 layer=i===0?-200:-i-2
 if(i===29)continue
 // Kevin: cykelväg 3 är samma sträcka som Grilltunneln (ritas nedsänkt längre ner) – uppe på marken låg den ovanpå nedfarten
 if(i===3)continue
 // Isak 0.66: cykelfält som ritas som en del av vägen i stället (look.walk, t.ex. längs vattnet på Södra Kvicksundsvägen)
 if(D.cycles[i].hide||D.cycles[i].egen)continue   // egen: ritas i stensjogarage.js (Oskar 0.199)
 let offset=0
 link(p,(x,z,a,l)=>{
 if(lane){
  for(let s of [-1,1])for(let f=(4-offset%4)%4;f<l;f+=4){let [u,v]=point(x,z,a,f,0);strip(u,v,a,Math.min(2,l-f),.13,s*2.35,.103,0xfffcdb)}
 }else{
 let w=2.75
 if(bridge)beam(x,z,a,l/2,0,-.32,l+.15,.68,w+.38,0x67696a)
 strip(x,z,a,l,w+.39,0,.028,0xc0ad8e)
 let color=loose?0xb69b77:0x787777
 strip(x,z,a,l,w,0,.038,color)
 for(let i=0;i<10;i++)tri([x,z],point(x,z,i*.62832,w/2,0),point(x,z,(i+1)*.62832,w/2,0),.038,color)
 if(!loose){
 for(let f=(5-offset%5)%5;f<l;f+=5){let [u,v]=point(x,z,a,f,0);strip(u,v,a,Math.min(1.35,l-f),.072,0,.04,0xfff9df)}
 }
 // Kevin 0.75: räcket mellan cykelbanan och vägen gäller bara Kvicksundsbron. På broarna över 56 (cykelväg 19 och 22)
 // stod det inne på vägbanan, så där räcker kantens räcke.
 if(bridge&&i!==19&&i!==22){
 let s=Math.sign((x-.374*(z+214))*(-Math.sin(a)))||1
 beam(x,z,a,l/2,s*1.41,.94,l,.11,.09,0x3e555a)
 for(let f=0;f<l;f+=3)beam(x,z,a,f,s*1.41,.48,.08,1,.08,0x465b61)
 }
 }
 offset+=l
 })
}
layer=-1
// Backastigens stationstunnel är borttagen: Kevins cykeltunnel vid Piren ligger på samma ställe.

{
 let v=D.grill
 for(let i=1;i<v.length;i++){
  let [o,h,A,B]=v[i-1],[q,k,C,E]=v[i]
  for(let [a,b,c,ha,hb,hc]of [[A,B,E,h,h,k],[A,E,C,h,k,k]]){
   face(a,b,c,.042,0x666d71)
   const {p}=ground.get(Math.floor(a[0]/144)*1000+Math.floor(a[1]/144))
   p[p.length-8]-=ha;p[p.length-5]-=hb;p[p.length-2]-=hc
  }
  for(let [a,b]of [[A,C],[B,E]]){
   let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),angle=-Math.atan2(b[1]-a[1],b[0]-a[0]),y=H(x,z),g=(h+k)/2
   box(x,y-g/2-.06,z,l+.06,g+.18,.22,i%7?0xc4c4bf:0xa9aea9,angle)
   if(g>.4)box(x,y-g+.61,z,l+.04,.185,.27,0x368590,angle,0,Math.atan2(h-k,l))
   if(g>.35&&Math.abs(x+219.55-.106*(z+954))>6){
    box(x,y+.66,z,l+.07,.11,.14,0x415964,angle)
    if(i%2===0)box(x,y+.34,z,.1,.76,.1,0x415964,angle)
   }
  }
  if(i%4<2)box(o[0],H(...o)-h+.055,o[1],.98,.024,.075,0xf9f3cb,-Math.atan2(q[1]-o[1],q[0]-o[0]),0,Math.atan(h-k))
 }
 let a=.202
 beam(-219.54,-954.32,a,0,0,-.153,12.38,.29,6.28,0x858b8e)
 for(let f of [-5,0,5])beam(-219.54,-954.32,a,f,0,-.35,.17,.076,3.61,0xfffad6)
 for(let f of [-6.19,6.19])beam(-219.54,-954.32,a,f,0,-.16,.23,.39,6.17,0xc0c0b9)
 for(let side of [-1,1]){
  beam(-219.54,-954.32,1.466,0,5.02*side,.81,15.9,.13,.14,0x40525e)
  for(let f=-7.7;f<=8;f+=2.2)beam(-219.54,-954.32,1.466,f,5.02*side,.43,.105,.87,.105,0x52636c)
 }
}
const RANGE=[[1624,646],[1828,649],[1836,733],[1624,739]]
function inRange(x,z,m=0){return x>1621-m&&x<1838+m&&z>644-m&&z<741+m&&(x<1626||!(z<646+3*(x-1624)/212-m)&&!(z>739-6*(x-1624)/212+m))}
// Kvicksundsbron: väg 56 över en dubbel klaffbro, järnvägen över en fackverksklaff och det röda manöverhuset.
// Mått och lägen från OpenStreetMap (vägbro, klaffparti, manöverhus) och foton av bron.
;(()=>{
 const S=[9.79,-187.56],A=-1.92865,Y=4.85,ca=Math.cos(A),sa=Math.sin(A)
 const at=(s,r)=>[S[0]+ca*s-sa*r,S[1]+sa*s+ca*r]
 // s längs bron från södra fästet, r åt öster (cykelbanans sida), y över vägbanan
 const k=(s,r,y,w,h,d,c,tilt=0,roll=0)=>{let [x,z]=at(s,r);box(x,Y+y,z,w,h,d,c,-A,roll,tilt)}
 const run=(s0,s1,r,y,h,d,c)=>k((s0+s1)/2,r,y,s1-s0,h,d,c)
 const concrete=0xb3afa4,deckEdge=0xd0ccc0,dark=0x8f8b82,steel=0x66767d,leaf=0x7d8b91,guard=0xc6ced0,post=0x8a969b,truss=0xb2bdc1,red=0xd23a27,yellow=0xf3c331,ink=0x1d2429
 const SOUTH=[81.5,92.5],NORTH=[141.7,152.7],L=194.5,RAIL=[79,148.2]
 const rr=s=>-11.14+.00146*s
 // Vägbrons fasta spann
 for(let [s0,s1] of [[0,SOUTH[0]],[NORTH[1],L]]){
  run(s0,s1,2.5,-.29,.56,17.8,deckEdge)
  for(let r of [-3.6,1.2,5.6,9.8])run(s0,s1,r,-1.13,1.12,1.5,steel)
  for(let r of [-6.25,11.4])run(s0,s1,r,-.25,.78,.3,deckEdge)
 }
 // Pelare med pelarhuvud och mörk vattenlinje
 for(let s of [27,54,169,182]){
  k(s,2.5,-3.66,1.9,3.9,15.4,concrete);k(s,2.5,-1.6,2.5,.32,17.6,deckEdge);k(s,2.5,-5.1,2.5,.55,16,dark)
  k(s,rr(s),-3.4,2.1,4.4,5.4,concrete);k(s,rr(s),-5.1,2.6,.55,5.9,dark)
 }
 for(let s of [1.5,L-1.5]){k(s,2.5,-1.7,3,3.4,18,concrete);k(s,rr(s),-1.7,3,3.4,6,concrete)}
 // Klaffpelarna: stora betongkroppar under både väg och järnväg, med ledverk ut i farleden
 for(let [s0,s1] of [SOUTH,NORTH]){
  let m=(s0+s1)/2,w=s1-s0
  k(m,-1.5,-2.86,w,5.68,27.7,concrete);k(m,-1.5,-5.2,w+.6,.6,28.3,dark)
  k(m,-1.5,-.06,w,.1,27.7,0x9d9a92)
  let face=s0===SOUTH[0]?s1+.05:s0-.05
  for(let r of [-14.8,11.6]){k(face,r,-3.4,.1,.36,.36,r<0?0xe2382c:0x2fbf62);k(face,r,-3.1,.08,.5,.08,ink)}

 }
 // Pirerna (ledverken) längs farleden, uppmätta från flygfoto: träbrygga på pålar,
 // och sydostpiren slutar i ett runt betonghuvud med grönt farledsljus.
 {
  const wood=0x8a6a4c,pile=0x4a3b30,beamC=0x6b5440,rail=0x5f6a6e
  for(let [[s0,r0],[s1,r1],head] of [[[91,21],[85.1,48.5],1],[[140.6,13.8],[134.6,37.8],0],[[145.6,-13.6],[153.2,-38.1],0],[[98.9,-13.8],[102.5,-38.5],0]]){
   let [x0,z0]=at(s0,r0),[x1,z1]=at(s1,r1),a=Math.atan2(z1-z0,x1-x0),l=Math.hypot(x1-x0,z1-z0)
   const p=(f,r,y,w,h,d,c)=>{let [u,v]=point(x0,z0,a,f,r);box(u,Y+y,v,w,h,d,c,-a)}
   p(l/2,0,-3.75,l,.28,2.6,wood)
   for(let f=.6;f<l;f+=.9)p(f,0,-3.6,.06,.02,2.6,0x6e543d)
   for(let r of [-1,1])p(l/2,r*.95,-4.05,l,.32,.22,beamC)
   for(let f=.4;f<=l;f+=3)for(let r of [-1.2,1.2])p(f,r,-4.72,.32,1.85,.32,pile)
   for(let r of [-1.36,1.36])p(l/2,r,-4.42,l,.3,.2,beamC)
   for(let r of [-1.2,1.2]){p(l/2,r,-2.65,l,.07,.07,rail);for(let f=.4;f<=l;f+=1.6)p(f,r,-3.1,.07,1,.07,rail)}
   if(head){
    let [hx,hz]=at(79.9,52.1),c=new T.Mesh(new T.CylinderGeometry(5.3,5.7,2.3,18),new T.MeshLambertMaterial({color:0xb7b3a8}))
    c.position.set(hx,Y-3.6-1.15,hz);c.castShadow=c.receiveShadow=true;scene.add(c)
    let w=new T.Mesh(new T.CylinderGeometry(5.75,5.8,.5,18),new T.MeshLambertMaterial({color:0x8f8b82}));w.position.set(hx,Y-4.85+.05,hz);scene.add(w)
    for(let i=0;i<5;i++)box(hx,Y-3.6+.45+i*.7,hz,.32,.7,.32,i%2?0x1e2428:0xf4f4ee)
    box(hx,Y+.25,hz,.55,.5,.55,0x1e2428)
    let lamp=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x3bd16f}));lamp.position.set(hx,Y+.72,hz);lamp.scale.set(.42,.42,.42);scene.add(lamp)
    for(let k=0;k<12;k++){let t=k/12*Math.PI*2;box(hx+Math.cos(t)*5.05,Y-3.6+.5,hz+Math.sin(t)*5.05,.07,1,.07,rail)}
    for(let k=0;k<12;k++){let t=(k+.5)/12*Math.PI*2;box(hx+Math.cos(t)*5.05,Y-3.6+.98,hz+Math.sin(t)*5.05,2.66,.07,.07,rail,-t-Math.PI/2)}
   }
  }
 }
 k(87.6,17,-3.1,10,5.2,11,concrete)
 // Klaffarna: stålbalkar som blir grundare mot mitten, fogar tvärs över körbanan
 let joint=(SOUTH[1]+NORTH[0])/2
 for(let from of [SOUTH[1],NORTH[0]])k(from,2.5,-1.2,.5,1.6,17,dark)
 // Asfalt och cykelbana på klaffpelarna (vägen ritas här i stället för i vägloopen)
 for(let [s0,s1] of [SOUTH,NORTH]){
  run(s0,s1,0,.0165,.033,13,0x928977);run(s0,s1,0,.0315,.063,12,0x444957)
  for(let r of [-5.65,5.65])run(s0,s1,r,.07,.02,.13,0xeee9d9)
  if(s0===NORTH[0]){run(s0,s1,9.5,.014,.028,3.14,0xc0ad8e);run(s0,s1,9.5,.019,.038,2.75,0x787777)}
 }
 // Räcken: dubbla vägräcken mot cykelbanan, vägräcke och ledstång ytterst
 for(let [a0,a1] of [[5,SOUTH[1]],[NORTH[0],L-5]]){
  run(a0,a1,-5.95,.52,.3,.07,guard);run(a0,a1,-6.2,1.02,.07,.09,post)
  run(a0,a1,6.15,.49,.3,.07,guard);run(a0,a1,6.15,.8,.3,.07,guard)
  // Isak 1.13: räcket mot vattnet slutar vid brotornets vägg (87.35-91.8), som i verkligheten
  for(let [b0,b1] of a0<87?[[a0,87.35],[91.8,a1]]:[[a0,a1]]){run(b0,b1,11.05,1.05,.07,.09,post);run(b0,b1,11.05,.55,.05,.05,post)}
  for(let s=a0;s<=a1;s+=2){k(s,-6.05,.42,.12,.84,.12,post);k(s,-6.2,.62,.06,.8,.06,post);k(s,6.25,.46,.12,.92,.12,post)}
  for(let s=a0;s<=a1;s+=1.4)if(s<87.35||s>91.8)k(s,11.05,.55,.05,1,.05,post)
 }
 // Bommar (rödgula, uppfällda) och trafiksignaler vid klaffpartiet
 const booms=[],lamps=[]
 for(let [s,dir] of [[84,1],[150.2,-1]]){
  for(let r of [-7,6.9,11.9]){
   k(s,r,.62,.55,1.24,.55,yellow);k(s,r,1.3,.6,.1,.6,ink)
   booms.push([s,r])
  }
  for(let r of [-7.6,7.4]){
   let f=s-dir*1.6
   k(f,r,1.65,.11,3.3,.11,0x3b4650)
   k(f,r,3.25,.36,.62,1.15,ink)
   for(let j of [-.27,.27])lamps.push([f-dir*.19,r+j,j<0])
  }
 }
 // Höga belysningsmaster mellan vägbron och järnvägen
 for(let s=18;s<L;s+=38){
  k(s,-6.55,6.8,.24,13.6,.24,0x5a6770);k(s,-5.8,13.5,.12,.12,2.1,0x5a6770)
  k(s,-4.8,13.4,.95,.2,.5,0x2f3b45);k(s,-4.8,13.29,.8,.03,.38,0xfff1c0)
  {let [x,z]=at(s,-4.8);(globalThis.KVlamps||(globalThis.KVlamps=[])).push([x,Y,z,A+Math.PI/2,Y+13.27])}
 }
 // Järnvägsbron: plåtbalkar på de fasta spannen och gångbana med räcke
 for(let [s0,s1] of [[0,RAIL[0]],[RAIL[1],191.5]]){
  let m=(s0+s1)/2,r=rr(m)
  k(m,r,-.24,s1-s0,.42,4.5,0x7b8082)
  for(let j of [-1.2,1.2])k(m,r+j,-1.25,s1-s0,1.65,.32,steel)
  k(m,r-2.15,.95,s1-s0,.07,.07,post)
  for(let s=s0;s<=s1;s+=2.2)k(s,r-2.15,.5,.06,.95,.06,post)
 }
 // Kontaktledning och stolpar
 run(2,RAIL[0],rr(40),5.55,.04,.04,0x2b2f33);run(RAIL[1],190,rr(170),5.55,.04,.04,0x2b2f33)
 for(let s=12;s<190;s+=24){
  if(s>RAIL[0]-2&&s<RAIL[1]+2)continue
  let r=rr(s)
  k(s,r-2.4,3.7,.22,7.4,.22,0x334456);k(s,r-1.2,7.1,.14,.14,2.9,0x334456)
 }
 // Isak 1.13: manövertornet ligger i brotorn.js
 // Rörliga delar: två vägklaffar, järnvägens fackverksklaff, bommar och blinkande signaler.
 // Knappen eller B öppnar och stänger. Först blinkar signalerna, sedan fälls bommarna och till sist reser sig klaffarna.
 const hinge=(s,r,y)=>{let [x,z]=at(s,r),g=new T.Group(),h=new T.Group();g.position.set(x,Y+y,z);g.rotation.y=-A;g.add(h);scene.add(g);return h}
 const solid=(list,parent)=>{
  let m=new T.InstancedMesh(cube,mat,list.length),o=new T.Object3D()
  list.forEach(([x,y,z,w,h,d,c,rz=0,ry=0],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,rz);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,col.set(c))})
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;parent.add(m);return m
 }
 const leafLen=(NORTH[0]-SOUTH[1])/2,leaves=[]
 for(let [s0,dir] of [[SOUTH[1],1],[NORTH[0],-1]]){
  let L2=leafLen,p=[],m=dir*L2/2,q=(x,y,z,w,h,d,c)=>p.push([x,y,z,w,h,d,c])
  q(m,-.22,2.5,L2,.42,17.6,leaf);q(m,.0165,0,L2,.033,13,0x928977);q(m,.0315,0,L2,.063,12,0x444957)
  for(let r of [-5.65,5.65])q(m,.07,r,L2,.02,.13,0xeee9d9)
  for(let f=2;f<L2-3;f+=9)q(dir*(f+1.6),.072,0,3.2,.02,.16,0xfff9ea)
  q(m,.014,9.5,L2,.028,3.14,0xc0ad8e);q(m,.019,9.5,L2,.038,2.75,0x787777)
  let step=L2/6
  for(let i=0;i<6;i++){let depth=1.3-.7*i/5;for(let r of [-5.4,1.4,6.6,10.4])q(dir*step*(i+.5),-.42-depth/2,r,step+.02,depth,.42,steel)}
  for(let r of [-6.25,11.4])q(m,-.25,r,L2,.78,.3,0x8f9ba0)
  q(m,.52,-5.95,L2,.3,.07,guard);q(m,1.02,-6.2,L2,.07,.09,post);q(m,.49,6.15,L2,.3,.07,guard);q(m,.8,6.15,L2,.3,.07,guard)
  q(m,1.05,11.05,L2,.07,.09,post);q(m,.55,11.05,L2,.05,.05,post)
  for(let f=1;f<L2;f+=2){q(dir*f,.42,-6.05,.12,.84,.12,post);q(dir*f,.62,-6.2,.06,.8,.06,post);q(dir*f,.46,6.25,.12,.92,.12,post)}
  for(let f=.7;f<L2;f+=1.4)q(dir*f,.55,11.05,.05,1,.05,post)
  q(dir*(L2-.16),.072,0,.32,.02,12,0x2b2f33);q(dir*.16,.072,0,.32,.02,12,0x2b2f33)
  q(-dir*3,-1.7,2.5,5,2.4,16,dark)
  let h=hinge(s0,0,0);solid(p,h);leaves.push([h,dir])
 }
 // Järnvägens fackverksklaff vrids upp kring sin södra ände
 const trussLeaf=hinge(RAIL[0],rr((RAIL[0]+RAIL[1])/2),0)
 {
  let len=RAIL[1]-RAIL[0],n=10,p=len/n,h=6.4,diag=Math.hypot(p,h),ang=Math.atan2(h,p),list=[],q=(...a)=>list.push(a)
  q(len/2,-.3,0,len,.55,4.8,0x6f787c);q(len/2,.0175,0,len,.035,3.4,0x7d746d)
  for(let r of [-.76,.76])q(len/2,.045,r,len,.02,.11,0x343338)
  for(let f=.3;f<len;f+=.65)q(f,.04,0,.22,.03,2.5,0x5a4d42)
  q(len/2,5.55,0,len,.04,.04,0x2b2f33)
  for(let j of [-2.45,2.45]){
   q(len/2,.25,j,len,.5,.42,truss);q(len/2,h+.2,j,len-2*p,.5,.46,truss)
   for(let i=0;i<n;i++){let a=i*p;q(a+p/2,h/2+.2,j,diag,.34,.3,truss,i%2===0?ang:-ang);if(i>0)q(a,h/2+.2,j,.22,h,.24,truss)}
  }
  for(let i=1;i<n;i++)q(i*p,h+.25,0,.3,.3,5.3,truss)
  for(let i=1;i<n-1;i++)for(let sgn of [-1,1])q((i+.5)*p,h+.32,0,Math.hypot(p,4.9),.1,.1,truss,0,sgn*Math.atan2(4.9,p))
  q(-2.5,-1.6,0,4.5,2.4,5,dark)
  solid(list,trussLeaf)
 }
 // Bommarna: rödgula stänger som fälls ner över körfälten
 const bars=booms.map(([s,r])=>{let h=hinge(s,r,1.3),list=[];for(let i=0;i<8;i++)list.push([0,.42+i*.74,0,.15,.74,.15,i%2?yellow:red]);solid(list,h)
  const g=h.parent;return [h,r<0?1:-1,{s,r,g,pos:g.position.clone(),rot:g.rotation.clone(),v:null,spin:null,gone:false}]})
 const on=0xff3b2b,off=0x3a1a17,matA=new T.MeshBasicMaterial({color:off}),matB=new T.MeshBasicMaterial({color:off})
 for(let [s,r,a] of lamps){let [x,z]=at(s,r),m=new T.Mesh(cube,a?matA:matB);m.position.set(x,Y+3.25,z);m.rotation.y=-A;m.scale.set(.05,.34,.34);scene.add(m)}
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},T0=62   // hela öppningen tar ungefär en minut
 let time=0
 const local=(x,z)=>{let px=x-S[0],pz=z-S[1];return [px*ca+pz*sa,-px*sa+pz*ca]}
 const LEAFMAX=.63   // William 0.232: 36 grader (förut 26), så att man kan hoppa högre från klaffen
 // Bron kan fastna i öppet läge (Tim: "krascha bron", eller en slumphändelse): klaffarna stannar precis under
 // vägg-gränsen, ca 25 grader, så att de blir två hoppramper med ett glapp emellan. PSTUCK är KB.p för den vinkeln.
 const PSTUCK=(()=>{const want=(LEAFMAX-.02)/1.22;let lo=0,hi=1;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(smooth(m)<want)lo=m;else hi=m}return (lo*50+12)/T0})()
 // Tim (brovakten) skickar SMS till alla i rummet: varje spelare ser själv när bron eller fartyget ändras.
 // Den som själv bad om det (B eller Tim-appen, KB.mineAt) får inget extra SMS.
 function timSms(){
  const sh=globalThis.KVS,act=!!sh?.active,ph=sh?.phase,say=t=>globalThis.KVP?.broSay?.(t)
  if(KB._tg!==undefined){
   if(act&&!KB._act)say('Ett stort fartyg är på väg mot bron, så jag öppnar den nu. Den förblir öppen tills fartyget har passerat.')
   else if(KB._ph==='in'&&ph==='ut')say('Nu har fartyget passerat. Jag stänger bron igen.')
   else if(KB.target!==KB._tg&&!act&&!KB._act&&performance.now()-(KB.mineAt||0)>4000)
    say(KB.target?'Nu öppnar jag bron. Bommarna fälls ner och bron går upp om en stund.':'Nu stänger jag bron igen. Bommarna går upp när den ligger ner.')
  }
  // bron fastnar eller lagas: alla i rummet får veta (den som själv bad Tim får svaret i Tim-appen i stället)
  if(KB._st!==undefined&&!!KB.stuck!==KB._st&&performance.now()-(KB.mineAt||0)>4000)
   say(KB.stuck?'Bron har fastnat i öppet läge! Akta er – klaffarna står snett uppåt. Den som vågar kan nog hoppa över…':'Nu har jag lagat bron. Den stänger sig igen.')
  KB._act=act;KB._ph=ph;KB._tg=KB.target;KB._st=!!KB.stuck
 }   // brantare än ca 26 grader: klaffen är en vägg, flackare: en ramp man kan köra upp på och hoppa från
 // Bommarna går att köra sönder: de lossnar och flyger iväg i bilens riktning, och sätts tillbaka när bron har stängts
 function breakBars(dt){
  const P=globalThis.KVPLAYER,sp=P?Math.hypot(P.vx||0,P.vz||0):0
  for(const [h,sgn,b] of bars){
   if(!b.gone&&KB.boom>.55&&P&&!P.park&&sp>2.5){
    const [s,r]=local(P.x,P.z),r0=b.r,r1=b.r+sgn*6.2
    if(Math.abs(s-b.s)<1.6&&r>Math.min(r0,r1)-.8&&r<Math.max(r0,r1)+.8){
     b.gone=true;b.v=new T.Vector3(P.vx*.75+(Math.random()-.5)*3,3.5+sp*.12,P.vz*.75+(Math.random()-.5)*3)
     b.spin=new T.Vector3((Math.random()-.5)*8,(Math.random()-.5)*6,(Math.random()-.5)*8)
     P.vx*=.88;P.vz*=.88;P.shake=Math.max(P.shake||0,.35)
     globalThis.KVnote?.('Du körde sönder bommen!')
    }
   }
   if(b.gone&&b.v){
    const g=b.g;g.position.addScaledVector(b.v,dt);b.v.y-=9.81*dt
    g.rotation.x+=b.spin.x*dt;g.rotation.y+=b.spin.y*dt;g.rotation.z+=b.spin.z*dt
    const [s,r]=local(g.position.x,g.position.z),onDeck=r>-8&&r<13&&(s<SOUTH[1]||s>NORTH[0]),floor=onDeck?Y+.1:-1.5
    if(g.position.y<floor){g.position.y=floor;if(onDeck){b.v.multiplyScalar(.35);b.v.y=Math.abs(b.v.y)*.25;b.spin.multiplyScalar(.4);if(b.v.length()<.4)b.v=null}else b.v=null}
   }
   // nya bommar när bron är stängd och ingen står nära
   if(b.gone&&KB.p===0&&KB.target===0&&(!P||Math.hypot(P.x-b.pos.x,P.z-b.pos.z)>40)){b.gone=false;b.v=null;b.g.position.copy(b.pos);b.g.rotation.copy(b.rot)}
  }
 }
 const KB=globalThis.KB={p:0,target:0,leaf:0,boom:0,
  toggle(){if(KB.stuck){KB.fix();return 0}if(KB.ship&&KB.target)return 'ship';KB.target=KB.target?0:1;return KB.target},
  stuck:false,stuckT:0,local,klaff:[SOUTH[1],NORTH[0]],   // Kevin 0.208: local och klaff till konvoj.js
  // bron fastnar i öppet läge i några minuter, sedan lagar Tim den (bara värden eller den som kör ensam räknar ner)
  crash(sec=240){KB.stuck=true;KB.stuckT=sec;KB.target=1},
  fix(){KB.stuck=false;KB.stuckT=0;KB.target=0},
  tick(dt){
   time+=dt
   const mil=globalThis.KVKONV?.bro()??1e9;if(mil<50&&!KB.ship){KB.stuck=false;KB.target=0;if(KB.p>0)KB.p=Math.max(0,KB.p-dt/T0*1.5)}   // Kevin 0.208: bron är stängd när militären kommer
   if(KB.stuck){KB.target=1;if(!globalThis.KVM?.isGuest&&(KB.stuckT-=dt)<=0)KB.fix()}
   KB.p+=Math.sign(KB.target-KB.p)*Math.min(Math.abs(KB.target-KB.p),dt/T0*(KB.target&&KB.ship&&globalThis.KVS?.sakta?.()?1.35:1))
   if(KB.stuck&&KB.p>PSTUCK)KB.p=Math.max(PSTUCK,KB.p-2*dt/T0)   // var den redan helt uppe sjunker klaffarna ner till rampläget
   if(KB.target&&KB.trainBusy)KB.p=Math.min(KB.p,Math.max(KB.leaf>0?KB.p:0,9.5/T0))
   KB.boom=smooth((KB.p*T0-2)/7);KB.leaf=smooth((KB.p*T0-12)/50)
   for(let [h,dir] of leaves)h.rotation.z=dir*KB.leaf*1.22
   trussLeaf.rotation.z=KB.leaf*1.02
   for(let [h,sgn] of bars)h.rotation.x=sgn*KB.boom*Math.PI/2
   breakBars(dt)
   timSms()
   let blink=KB.p>0&&Math.sin(time*7)>0
   matA.color.setHex(KB.p>0&&blink?on:off);matB.color.setHex(KB.p>0&&!blink?on:off)
   globalThis.KVS?.tick(dt)
  },
  // Klaffarna går att köra på: lite uppfällda blir de en ramp att hoppa från, helt uppe en vägg.
  // Svarar med höjden över vägbanan (null = inte på klaffpartiet), -Y-1 i öppningen (vattnet) och wall när det är för brant.
  lift(x,z){
   if(KB.leaf<.015||globalThis.KVS?.on(x,z))return null
   let [s,r]=local(x,z);if(s<=SOUTH[1]||s>=NORTH[0]||r<-6.6||r>11.6)return null
   const ang=KB.leaf*1.22,reach=leafLen*Math.cos(ang),t=Math.tan(ang)
   const d=s-SOUTH[1]<=reach?s-SOUTH[1]:NORTH[0]-s<=reach?NORTH[0]-s:-1
   if(d<0)return -Y-1
   return ang>LEAFMAX&&d*t>.6?{wall:true,h:d*t}:d*t
  },
  // Mer om klaffen under (x,z): vinkel, höjd, om det är vägg och riktningen tillbaka mot gångjärnet
  leafInfo(x,z){
   if(KB.leaf<.015||globalThis.KVS?.on(x,z))return null
   let [s,r]=local(x,z);if(s<=SOUTH[1]||s>=NORTH[0]||r<-6.6||r>11.6)return null
   const ang=KB.leaf*1.22,reach=leafLen*Math.cos(ang),south=s-SOUTH[1]<=reach,north=!south&&NORTH[0]-s<=reach
   if(!south&&!north)return {gap:true,ang}
   const d=south?s-SOUTH[1]:NORTH[0]-s,h=d*Math.tan(ang),k=south?-1:1
   return {ang,d,h,wall:ang>LEAFMAX&&h>.6,hx:ca*k,hz:sa*k}
  },
  onRail(x,z){let [s,r]=local(x,z);return s>RAIL[0]-1&&s<RAIL[1]+1&&Math.abs(r-rr(s))<4},
  gap(x,z){if(KB.leaf<.015)return false;const l=KB.lift(x,z);return l===-Y-1},
  hold(o){
   if(KB.p<=0)return null
   let [s,r]=local(o.x,o.z);if(Math.abs(r)>8)return null
   let h=Math.cos(o.a)*ca+Math.sin(o.a)*sa
   if(h>0&&s>25&&s<80)return Math.max(0,(79-s)*.8)
   if(h<0&&s>154&&s<215)return Math.max(0,(s-156)*.8)
   return null
  }}
})()
// Rangen vid Kvicksund Golf: utslagsplatsen med tak ligger söder om klubbhuset och man slår österut.
// Läget är uppmätt från flygfoto; mått och detaljer i spelets lågpolygonstil.
;(()=>{
 const R=RANGE,x0=1624
 const edge=x=>{let t=(x-x0)/(1832-x0);return [646+3*t,739-6*t]}
 area(R,.03,0x86b44f)
 for(let x=x0+6,i=0;x<1828;x+=12,i++){
  if(i%2)continue
  let [n0,s0]=edge(x),[n1,s1]=edge(Math.min(x+12,1830))
  area([[x,n0+.5],[Math.min(x+12,1830),n1+.5],[Math.min(x+12,1830),s1-.5],[x,s0-.5]],.036,0x95c45c)
 }
 area([[x0,647],[x0+7,647],[x0+7,738],[x0,738]],.04,0xa4d067)
 const G=(x,z)=>H(x,z)
 // Utslagsbyggnaden: 16 bås under ett vitt pulpettak, faluröd bakvägg
 for(let i=0;i<16;i++){
  let z=641+i*3+1.5,y=G(1620,z)
  box(1619.5,y+.12,z,8.4,.34,3.02,0xb9b5aa)
  box(1615.6,y+1.55,z,.22,2.9,3.02,0x9b3a2c)
  box(1619.6,y+3.25,z,8.9,.2,3.08,0xeeefea,0,0,Math.atan2(.7,8.6))
  box(1623.95,y+3.35,z,.12,.5,3.08,0xeeefea)
  if(i>0)box(1617.9,y+.95,z-1.5,4.4,1.3,.1,0xc79a6a)
  box(1621.6,y+.31,z,1.6,.04,1.6,0x3f8c3c)
  box(1621.6,y+.38,z,.05,.1,.05,0xfafafa)
  box(1621.4,y+.46,z+1.05,.42,.3,.42,0x23548c)
  for(let k=0;k<5;k++)box(1621.3+(k%3)*.11,y+.64,z+.95+(k>2?.12:0),.07,.07,.07,0xf7f7ef)
  if(i%2===0)for(let f of [1616,1623.4])box(f,y+1.65,z-1.5,.18,f>1620?3.3:3,.18,0xf2f2ec)
 }
 for(let z of [641,689]){let y=G(1620,z);box(1617.7,y+1.55,z,4.2,2.9,.18,0x9b3a2c);box(1623.4,y+1.75,z,.18,3.4,.18,0xf2f2ec)}
 {let y=G(1620,665);label('KVICKSUND GK  ·  RANGE',1624.05,y+3.35,665,Math.PI/2,9,1,'#154b37','#fff3d4')
  label('RANGE',1615.45,y+2.2,665,-Math.PI/2,5,1.1,'#154b37','#fff3d4')}
 {let y=G(1619,639.2);box(1619.6,y+.95,639.2,1.3,1.9,.9,0x1f5f9e);box(1619.6,y+1.3,639.66,.9,.6,.03,0xe9eef2);box(1619.6,y+.55,639.68,.4,.25,.05,0x10202b)}
 // Mål: greener med flaggor och avståndsskyltar
 for(let [d,z,col,bg] of [[50,690,0xe0362b,'#c92a22'],[100,667,0xf2c230,'#d9a31a'],[150,709,0x2f6fd0,'#2457a8'],[200,686,0xffffff,'#5b6670']]){
  let x=x0+d,r=d<120?6:8,p=[]
  for(let k=0;k<10;k++){let t=k/10*Math.PI*2;p.push([x+Math.cos(t)*r*1.25,z+Math.sin(t)*r])}
  area(p,.045,0xa7d466)
  let y=G(x,z);box(x,y+1.3,z,.06,2.6,.06,0xffffff);box(x+.35,y+2.35,z,.7,.45,.03,col)
  let sx=x0+d,sz=651
  for(let s of [-.7,.7])box(sx,G(sx,sz)+.6,sz+s,.1,1.2,.1,0x5b4a3a)
  label(String(d),sx-.06,G(sx,sz)+1.45,sz,-Math.PI/2,1.8,.9,bg,'#ffffff')
 }
 // Bollar utspridda över fältet
 for(let i=0;i<520;i++){
  let d=25+Math.pow(rnd(),.8)*175,x=x0+d,[n,s]=edge(x),z=n+3+rnd()*(s-n-6)
  box(x,G(x,z)+.1,z,.13,.13,.13,0xf6f6ee)
 }
 // Skyddsnät mot klubbhuset och parkeringen
 for(let x=x0+2;x<=x0+72;x+=14){let y=G(x,645);box(x,y+5,645,.2,10,.2,0x2f3b33)}
 for(let h of [3,6,9.8]){let y=G(x0+37,645);box(x0+37,y+h,645,70,.05,.05,0x2f3b33)}
 for(let x=x0+2;x<x0+72;x+=1.4){let y=G(x,645);box(x,y+5,645,.03,9.8,.03,0x3c4a40)}
 // Bollplockaren
 {let x=1712,z=722,y=G(x,z)
  box(x,y+.55,z,2.2,.7,1.3,0x2e6b3a);box(x-.3,y+1.3,z,1.4,.9,1.2,0x9aa3a6);box(x-.3,y+1.78,z,1.5,.08,1.3,0x5c666b)
  for(let s of [-.6,.6])for(let f of [-.7,.7])box(x+f,y+.25,z+s,.5,.5,.18,0x1c1f22)
  box(x-2.2,y+.2,z,1.6,.3,3.6,0xe8c32a);box(x-1.4,y+.35,z,.9,.08,.12,0x444b4f)}
})()
// Piren (Kvicksunds utkik): den gamla bronfästet öster om Kvicksundsbron, nu en utsiktsplats.
// Betongplattform ut i vattnet med blått stålräcke, gångväg från parkeringen, bänkar och en lyktstolpe.
// Formen är uppmätt från flygfoto; utseendet från bilder på platsen.
;(()=>{
 const top=2.7,blue=0x2c78c8,P=[[33.5,-238.4],[40.4,-245.6],[52,-250.4],[57.2,-241],[48,-236.2]]
 const shape=new T.Shape(P.map(([x,z])=>new T.Vector2(x,-z)))
 const slab=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:top+.3,bevelEnabled:false}),new T.MeshLambertMaterial({color:0xb9b5ab}))
 slab.rotation.x=-Math.PI/2;slab.position.y=-.3;slab.castShadow=slab.receiveShadow=true;scene.add(slab)
 const edge=(a,b,fn)=>{let [x0,z0]=a,[x1,z1]=b,ang=Math.atan2(z1-z0,x1-x0),l=Math.hypot(x1-x0,z1-z0);fn((f,r,y,w,h,d,c)=>{let [u,v]=point(x0,z0,ang,f,r);box(u,y,v,w,h,d,c,-ang)},l)}
 // Mörk vattenlinje och kantbalk längs de tre sidorna mot vattnet
 for(let i=0;i<3;i++)edge(P[i],P[i+1],(p,l)=>{
  p(l/2,-.05,.35,l+.2,.7,.25,0x7e7a72)
  p(l/2,.1,top+.08,l+.1,.16,.3,0xcdc9bf)
  // Blått räcke: stolpar, överliggare, mellanliggare och tätt satta spjälor
  for(let f=.15;f<=l;f+=1.5)p(f,.3,top+.6,.08,1.1,.08,blue)
  p(l/2,.3,top+1.15,l,.07,.09,blue);p(l/2,.3,top+.3,l,.05,.07,blue)
  for(let f=.2;f<l;f+=.16)p(f,.3,top+.72,.025,.84,.025,blue)
 })
 // Gångväg från parkeringen ut till piren
 link([[46.1,-243.3],[44.6,-235.4],[48.1,-227.8],[56.4,-221.7],[63.3,-215.7],[67.4,-206.5]],(x,z,a,l)=>{
  strip(x,z,a,l+.4,2.3,0,.045,0xa7a196)
 })
 // Picknickbord (flygfoto/OpenStreetMap), och en lyktstolpe
 for(let [x,z,a] of [[45,-236.6,1.88],[54.1,-237.2,1.95],[57.2,-232.4,2.05],[47.8,-226.6,1.9]]){
  let y=H(x,z)
  const b=(f,r,h,w,l,d,c)=>{let [u,v]=point(x,z,a,f,r);box(u,y+h,v,w,l,d,c,-a)}
  b(0,0,.74,1.8,.06,.8,0x9a6b45)
  for(let r of [-.68,.68])b(0,r,.44,1.8,.05,.28,0x8f6340)
  for(let f of [-.72,.72]){b(f,0,.37,.08,.74,.1,0x6b4a31);b(f,0,.3,.08,.07,1.62,0x6b4a31)}
 }
 {let x=53.6,z=-246.2;box(x,top+2,z,.13,4,.13,0x2b2f33);box(x,top+4.05,z,.5,.18,.5,0x2b2f33);box(x,top+3.94,z,.38,.05,.38,0xfff1c0)}
 // ---- Marken runt Piren, huset, gården och cykeltunneln (höjderna räknas i 21-piren-mark.js) ----
 const K=globalThis.KVPIR
 if(K){
 const hash=(x,z)=>{let h=Math.sin(x*12.9898+z*78.233)*43758.5453;return h-Math.floor(h)}
 // Marken ritas om med egna färger: stenstrand vid vattnet, grus, gårdens asfalt, gräs och slänter
 for(let X=-40;X<100;X+=1.25)for(let Z=-290;Z<-150;Z+=1.25){   // Kevin 0.37: 1,25 m rutor, samma som höjdnätet
  const cx=X+.625,cz=Z+.625,u=[X,Z],v=[X+1.25,Z],w=[X+1.25,Z+1.25],q=[X,Z+1.25],zs=[u,v,w,q].map(p=>K.zone(...p)),zn=zs[0]
  if(cx>40?!zs.some(Boolean):!zn||zs.some(k=>k!==zn))continue   // Kevin 0.64: även rutorna i kanten (cx>40), annars syntes vattnet genom ett hål vid vägen
  const hs=[u,v,w,q].map(p=>H(...p))
  if(Math.max(...hs)<-.3)continue
  const hc=H(cx,cz),slope=(Math.max(...hs)-Math.min(...hs))/1.25,r=hash(cx,cz),fd=K.polyDist(cx,cz,K.FENCE)
  let c
  {const dx=cx-37.7,dz=cz+213.35,k=dx*.42+dz*.907;c=k>-6&&k<11&&Math.abs(dx*.907-dz*.42)<2.6?0xa7a196:null}   // Kevin 0.64: grusinfarten genom grinden
  if(c);else if(fd<0)c=0x9a968e
  else if(hc<1.15)c=[0x807d76,0x8b8780,0x75726c][r*3|0]
  else if(slope>.8)c=r<.5?0x8d8272:0x867b6c
  else if(cx<29&&cz<-204||fd<3&&cz>-217&&cz<-206)c=0xb2a58c
  else c=0x88aa53
  face(u,w,v,.02,c);face(u,q,w,.02,c)
 }
 let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 // Stenar längs strandkanten
 link(K.SHORE.slice(0,9),(x,z,a,l)=>{
  for(let f=0;f<l;f+=.9)for(let n=0;n<2;n++){
   const [u,v]=point(x,z,a,f+rnd()*.7,-1.4+rnd()*3.6),g=H(u,v),y=Math.max(-.35,g),s=.45+rnd()*.75
   // Kevin 0.37: bara på stranden (inte under bron där marken är dold, inte uppe på land eller ute i vattnet) – annars svävade de
   if(g>1.1||g<-.8||K.inF(...K.sr(u,v)))continue
   box(u,y+s*.22,v,s,s*.62,s*(.7+rnd()*.4),[0x7a776f,0x8c8880,0x6c6a64,0x9a968d][rnd()*4|0],rnd()*3,(rnd()-.5)*.5,(rnd()-.5)*.5)
  }
 })
 // Huset vid Piren (Street View): vit panel, svart sadeltak med nock längs huset, stor mörk port mot bron
 {const cx=36.75,cz=-229.12,a=1.1105,L=6.2,W=4.1,g=H(cx,cz),wall=2.55,p=.52,ov=.35
  const b=(f,r,y,w,h,d,c,rx=0)=>{const [u,v]=point(cx,cz,a,f,r);box(u,g+y,v,w,h,d,c,-a,rx)}
  const white=0xf2f1ec,roof=0x2a2d30,ink=0x1c1f22
  b(0,0,.12,L+.14,.3,W+.14,0x8e8b84)
  b(0,0,.27+wall/2,L,wall,W,white)
  const top=.27+wall,rise=W/2*Math.tan(p),hw=W/2+ov
  for(let k=0;k<6;k++)b(0,0,top+(k+.5)*rise/6,L,rise/6+.01,W*(1-(k+.5)/6),white)
  for(let sd of [-1,1])b(0,sd*hw/2,top+rise-hw/2*Math.tan(p)+.07,L+.55,.13,hw/Math.cos(p),roof,sd*p)
  b(0,0,top+rise+.1,L+.6,.1,.28,ink)
  for(let f of [-L/2,L/2])for(let sd of [-1,1])b(f,sd*W/2,.27+wall/2,.14,wall,.14,0xffffff)
  b(.45,W/2+.03,.27+1.08,1.7,2.16,.05,ink);b(.45,W/2+.05,.27+1.08,.04,2.12,.04,0x2e3236)
  b(.45,W/2+.13,2.62,.16,.22,.18,ink);b(.45,W/2+.16,2.48,.12,.05,.12,0xfff1c0)
  b(L/2+.03,0,top+.45,.05,.45,.6,0x9b9b97);b(-L/2-.03,0,top+.45,.05,.45,.6,0x9b9b97)
  b(-1.4,-W/2-.03,1.55,.9,.9,.05,0x34404a);b(-1.4,-W/2-.04,1.55,1.04,1.04,.03,0xffffff)
 }
 // Stängsel med grind runt gården (OpenStreetMap), galvat nät
 {const post=0x8f979a,net=new T.MeshLambertMaterial({color:0xb4bcbf,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false})
  const F=K.FENCE,n=F.length
  for(let i=0;i<n;i++){const [x,z]=F[i],[X,Z]=F[(i+1)%n],a=Math.atan2(Z-z,X-x),l=Math.hypot(X-x,Z-z),gate=i===n-1,cnt=Math.max(1,Math.round(l/2.5))
   // Kevin 0.64: grinden står öppen, två halvor uppslagna in mot gården
   if(gate){for(const [px,pz,dir,s] of [[x,z,a,1],[X,Z,a+Math.PI,-1]]){
     let t=dir+s*1.75;if(K.polyDist(px+Math.cos(t)*2,pz+Math.sin(t)*2,F)>0)t=dir-s*1.75
     const y=H(px,pz),L=l/2-.1,[mx,mz]=point(px,pz,t,L/2,0),[ex,ez]=point(px,pz,t,L,0),gy=Math.max(H(mx,mz),H(ex,ez))
     box(px,y+1.05,pz,.14,2.1,.14,post);box(ex,gy+1.02,ez,.07,1.8,.07,post)
     for(const h of [.14,1.02,1.92])box(mx,gy+h,mz,L,.05,.05,post,-t)
     box(mx,gy+1.02,mz,Math.hypot(L,1.75),.04,.04,post,-t,0,Math.atan2(1.75,L))
     const m=new T.Mesh(new T.PlaneGeometry(L,1.8),net);m.position.set(mx,gy+1.02,mz);m.rotation.y=-t;scene.add(m)}
    continue}
   for(let k=0;k<=cnt;k++){const [u,v]=point(x,z,a,l*k/cnt,0);box(u,H(u,v)+1,v,gate&&(k===0||k===cnt)?.12:.07,2,gate&&(k===0||k===cnt)?.12:.07,post)}
   for(let k=0;k<cnt;k++){const f0=l*k/cnt,f1=l*(k+1)/cnt,[u0,v0]=point(x,z,a,f0,0),[u1,v1]=point(x,z,a,f1,0),y=(H(u0,v0)+H(u1,v1))/2,mx=(u0+u1)/2,mz=(v0+v1)/2
    const m=new T.Mesh(new T.PlaneGeometry(f1-f0,1.88),net);m.position.set(mx,y+1.02,mz);m.rotation.y=-a;scene.add(m)
    box(mx,y+1.97,mz,f1-f0,.05,.05,post,-a);box(mx,y+.1,mz,f1-f0,.04,.04,post,-a)
    if(gate){box(mx,y+1.02,mz,f1-f0,.05,.05,post,-a);box(mx,y+1.02,mz,Math.hypot(f1-f0,1.8),.04,.04,post,-a,0,Math.atan2(1.8,f1-f0)*(k%2?1:-1))}
   }
  }
 }
 // Gång- och cykeltunneln under Kvicksundsbron, precis norr om brofästet
 {const S0=[9.79,-187.56],A=-1.92865,ca=Math.cos(A),sa=Math.sin(A)
  const k=(s,r,y,w,h,d,c)=>{const x=S0[0]+ca*s-sa*r,z=S0[1]+sa*s+ca*r;box(x,y,z,w,h,d,c,-A)}
  const conc=0xb9b4a9,dark=0x8f8a80,R0=-15.5,R1=12.5,RL=R1-R0,RM=(R0+R1)/2
  k(1.5,RM,1.75,3,5.1,RL,conc);k(7.85,RM,1.75,.5,5.1,RL,conc)
  k(5.3,RM,3.05,5.6,.2,RL,0xa9a499);k(5.3,RM,.4,4.7,.3,RL,0x8a867e)
  for(let r of [R0,R1]){k(5.3,r,3.95,5.6,1.8,.45,conc);k(5.3,r,3.1,5.7,.12,.5,dark)}
  k(7.85,RM,-.35,.7,.5,RL,dark)
  for(let r=R0+3;r<R1;r+=6){k(5.3,r,2.93,.3,.06,1,0xfff1c0);k(5.3,r,2.97,.42,.04,1.12,0x6f716f)}
 }
 // Stödmur längs cykelvägen där den går ner i marken mot tunneln (en sammanhängande mur, överkanten följer marken bakom)
 {const P=K.PATH,C=K.CUM,runs=[];let run=null
  for(let t=1;t<C[K.WALL];t+=.8){
   let i=1;while(i<C.length-1&&C[i]<t)i++
   const [ax,az]=P[i-1],[bx,bz]=P[i],l=C[i]-C[i-1],f=(t-C[i-1])/l,x=ax+(bx-ax)*f,z=az+(bz-az)*f,ux=(bx-ax)/l,uz=(bz-az)/l
   const nx=-uz,nz=ux,ox=x+nx*2.1,oz=z+nz*2.1,[s,r]=K.sr(ox,oz),top=Math.max(H(x+nx*2.6,z+nz*2.6),H(x+nx*3.4,z+nz*3.4))+.15,pt=K.prof(t)   // Kevin 0.37: följer marken som ritas bakom muren
   if(K.inF(s,r)||top-pt<.6){run=null;continue}
   if(!run)runs.push(run=[]);run.push([ox,oz,nx,nz,pt-.45,top])
  }
  // Kevin 0.37: jämn överkant – högsta punkten i närheten, sedan medelvärde, så att muren inte hackar och marken inte sticker över
  for(const R of runs){const t0=R.map(p=>p[5]),mx=t0.map((_,i)=>Math.max(...t0.slice(Math.max(0,i-2),i+3)))
   R.forEach((p,i)=>{const w=mx.slice(Math.max(0,i-1),i+2);p[5]=w.reduce((a,b)=>a+b,0)/w.length})}
  const pos=[],quad=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d)
  for(const R of runs)for(let i=1;i<R.length;i++){
   const [x0,z0,nx0,nz0,b0,t0]=R[i-1],[x1,z1,nx1,nz1,b1,t1]=R[i],o=.35
   const A0=[x0,b0,z0],A1=[x1,b1,z1],B0=[x0,t0,z0],B1=[x1,t1,z1]
   const C0=[x0+nx0*o,t0,z0+nz0*o],C1=[x1+nx1*o,t1,z1+nz1*o],E0=[x0+nx0*o,b0,z0+nz0*o],E1=[x1+nx1*o,b1,z1+nz1*o]
   quad(A0,B0,B1,A1);quad(B0,C0,C1,B1);quad(C0,E0,E1,C1)
  }
  if(pos.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshLambertMaterial({color:0xb9b4a9,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;scene.add(m)}
 }
 }
})()
// Stensjöpärlan: Backastigens version används (längre ner i filen).
// Eskilstuna Track & Resort (förr GTR Motorpark) i Gröndal: asfaltbanan med kartbana, driftplatta och depå,
// och speedwaystadion bredvid. Formerna kommer från OpenStreetMap (karta/bygg_karta.py -> KX.race) och är
// jämförda med flygfoto; husen och detaljerna är gjorda i spelets lågpolygonstil.
;(()=>{
 const R=globalThis.KVRACE;if(!R)return
 const G=(x,z)=>H(x,z),white=0xf3f3ee
 // Ytor
 // Kevin 1.37: färgerna efter flygbilden: brungrå asfalt, gråbrun speedwaybana, torrt gräs i mitten och en ljusare liten oval
 // Kevin 1.40: banan är avritad från Lantmäteriets flygbild (racebana.js)
 for(const p of R.pad)area(p,.024,0x77787a)
 for(const p of R.main)area(p,.03,0x685f5e)
 for(const p of R.kart)area(p,.031,0x6e6f73)
 for(const p of R.skid)area(p,.036,0x48484b)
 // Kevin 1.43: speedwaybanorna ritas i speedway.js och husen i resorthus.js
 // Vita kantlinjer
 for(const l of R.edges)link(l,(x,z,a,L)=>strip(x,z,a,L,.24,0,.045,white))
 // Kerbs: rand i gult/vitt (blått/vitt vid depåhärvan)
 for(const [l,c] of R.kerbs){let n=0
  link(l,(x,z,a,L)=>{for(let f=0;f<L-.05;f+=1.5){const s=Math.min(1.5,L-f),[u,v]=point(x,z,a,f,0)
   strip(u,v,a,s,1.2,0,.06,[[0xf0c22e,white],[0xf0c22e,0x2a63c9],[0x2a63c9,white]][c][n++%2])}})}
 // Betongväggar (depåmuren och muren mellan banorna)
 for(const l of R.walls)link(l,(x,z,a,L)=>{for(let f=0;f<L-.05;f+=3){const s=Math.min(3,L-f),[u,v]=point(x,z,a,f+s/2,0)
  box(u,G(u,v)+.5,v,s-.06,1,.6,0xb7babd,-a);box(u,G(u,v)+1.03,v,s-.06,.06,.62,0x9fa3a6,-a)}})
 // Kevin 1.40: rödvita plastbarriärer och rader av däck
 for(const l of R.plast){let n=0;link(l,(x,z,a,L)=>{for(let f=0;f<L-.3;f+=1.5){const [u,v]=point(x,z,a,f+.75,0);box(u,G(u,v)+.42,v,1.42,.84,.45,n++%3===2?0xd9482a:white,-a)}})}
 const dackG=new T.CylinderGeometry(.5,.5,1,10)
 for(const l of R.dack){let n=0;link(l,(x,z,a,L)=>{for(let f=.35;f<L;f+=.72){const [u,v]=point(x,z,a,f,0),vit=n++%9===4;for(let h=0;h<2;h++)obj(dackG,u,G(u,v)+.13+h*.25,v,.7,.24,.7,vit?0xdcdcd6:h?0x232528:0x191a1d)}})}
 // Räcke runt banan, med däckstaplar där det svänger mest
 for(const l of R.armco){let k=0
  link(l,(x,z,a,L)=>{box(...(([u,v])=>[u,G(u,v)+.62,v])(point(x,z,a,L/2,0)),L+.05,.32,.08,0xc8ccd0,-a)
   for(let f=0;f<L;f+=4){const [u,v]=point(x,z,a,f,0);box(u,G(u,v)+.4,v,.12,.8,.12,0x7c8288)}})
  for(let i=1;i<l.length-1;i++){const a1=Math.atan2(l[i][1]-l[i-1][1],l[i][0]-l[i-1][0]),a2=Math.atan2(l[i+1][1]-l[i][1],l[i+1][0]-l[i][0])
   let d=Math.abs(((a2-a1+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);if(d<.12||k++%2)continue
   for(let t=-2;t<=2;t++){const [u,v]=point(l[i][0],l[i][1],a1,t*.75,-.9);for(let h=0;h<3;h++)box(u,G(u,v)+.13+h*.25,v,.7,.24,.7,h===1?0xe8e8e2:0x1d1e20,-a1)}}}
 // Staket runt depån
 for(const l of R.fence)link(l,(x,z,a,L)=>{for(let f=0;f<L;f+=3){const [u,v]=point(x,z,a,f,0);box(u,G(u,v)+1,v,.08,2,.08,0x2f3b33)}
  const [u,v]=point(x,z,a,L/2,0);box(u,G(u,v)+1.95,v,L,.05,.05,0x2f3b33,-a);box(u,G(u,v)+1,v,L,1.9,.02,0x52605a,-a)})
 // Start och mål: rutig linje, startrutor och en portal med startljus
 {const [x,z,a]=R.grid,y=G(x,z)
  for(let i=-10;i<10;i++)for(let j=0;j<2;j++){const [u,v]=point(x,z,a,j*.5-.5,i*.5+.25);strip(u,v,a,.5,.5,0,.055,(i+j)%2?0x111111:white)}
  for(let k=0;k<9;k++)for(const r of [-3.4,3.1]){const [u,v]=point(x,z,a,-2.5-k*4-(r>0?2:0),r);strip(u,v,a,.13,2.3,0,.05,white);for(const s of [-1.1,1.1])strip(...point(u,v,a,-2.6,s),a,2.6,.13,0,.05,white)}   // Kevin 1.40: två rader startrutor
  for(const r of [-6.6,6.6]){const [u,v]=point(x,z,a,0,r);box(u,G(u,v)+3.2,v,.45,6.4,.45,0x2b2e33)}
  box(x,y+6.4,z,.9,1,14,0x2b2e33,-a)
  label('START  ·  MÅL',...point(x,z,a,-.47,0),y+6.4,-a-Math.PI/2,9,1,'#e0e0d8','#16181b').position.set(...(([u,v])=>[u,y+6.4,v])(point(x,z,a,-.47,0)))
  for(let i=0;i<5;i++){const [u,v]=point(x,z,a,.47,(i-2)*1.1);box(u,y+6.4,v,.12,.45,.45,0xd22c22,-a)}}
 // Hus
 const sp=R.speed[0],scx=sp.reduce((s,p)=>s+p[0],0)/sp.length,scz=sp.reduce((s,p)=>s+p[1],0)/sp.length
 for(const [x,z,L,W,a,k] of R.blds){if(k!=='lakt2')continue;const y=G(x,z),b=(f,r,h,w,hh,d,c,rx=0)=>{const [u,v]=point(x,z,a,f,r);box(u,y+h,v,w,hh,d,c,-a,rx,0)}   // Kevin 1.40: taken lutade åt fel håll
  { // läktare: steg som vetter mot speedwaybanan, rött tak (de små har inget tak)
   const s=Math.sign((scx-x)*-Math.sin(a)+(scz-z)*Math.cos(a))||1,steps=3
   for(let i=0;i<steps;i++)b(0,s*(W/2-(i+.5)*W/steps),.3+i*.42,L,.6+i*.84,W/steps,i%2?0x9b9ea2:0x8a8e92)
   for(let i=0;i<steps;i++)b(0,s*(W/2-(i+.5)*W/steps),.68+i*.84,L-.4,.12,.5,0x2a5fa8)
  }}
 // Ingångsskylt vid grinden
 {const x=2934,z=3924,a=-.35,y=G(x,z)
  for(const r of [-4.5,4.5]){const [u,v]=point(x,z,a,0,r);box(u,G(u,v)+2.2,v,.3,4.4,.3,0x2b2e33)}
  label('ESKILSTUNA TRACK & RESORT',x,y+4,z,-a-Math.PI/2,9.6,1.4,'#1b1d20','#f2c22e')
  label('ESKILSTUNA TRACK & RESORT',...point(x,z,a,-.02,0),y+4,-a+Math.PI/2,9.6,1.4,'#1b1d20','#f2c22e').position.set(...(([u,v])=>[u,y+4,v])(point(x,z,a,-.02,0)))}
})()
// Slumphändelse: ett stort fartyg åker genom Kvicksundsbron. Bron öppnas när fartyget närmar sig och kan inte
// stängas förrän fartyget har passerat (B-knappen och brovakten säger nej). Sedan stängs bron av sig själv.
// Bara värden (eller den som kör ensam) startar händelser; gästerna följer fartyget via KVM (fältet sh).
;(()=>{
 const KB=globalThis.KB;if(!KB)return
 // farleden: från västra Mälaren, rakt (vinkelrätt) genom klaffpartiet vid (-29,-298), ut i östra delen
 // Kevin 0.64: farleden följer vattnet hela vägen ut ur kartan åt båda håll (uträknad från kartans vatten), så att
 // fartyget aldrig stannar eller kör upp på land
 const W=[[-4720,-330],[-3000,-330],[-1660,-330],[-940,-330],[-560,-330],[-380,-318],[-230,-292],[-104,-270],[-29,-298],[22,-308],[80,-330],[170,-372],[360,-410],[540,-432],[720,-440],[900,-540],[1080,-552],[1440,-585],[1980,-592],[2250,-630],[2400,-622],[2600,-575],[2880,-590],[3400,-590]]
 const curve=new T.CatmullRomCurve3(W.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal')
 const LEN=(curve.arcLengthDivisions=3000,curve.getLength()),N=2400,pts=curve.getSpacedPoints(N)
 const GAP=(()=>{let b=0,d=1e9;pts.forEach((p,i)=>{const e=Math.hypot(p.x+29,p.z+298);if(e<d){d=e;b=i}});return b/N*LEN})()
 const SL=86,BEAM=12   // fartygets längd och bredd (m)
 const OUT=0,DECK=4.62,FREE=[-28.3,11]   // Kevin 0.64: däckets höjd, och den öppna delen av däcket (längs båten)
 const at=u=>{
  if(u<0||u>LEN){const e=u<0?0:N,o=u<0?1:N-1,a=pts[e],b=pts[o],l=Math.hypot(a.x-b.x,a.z-b.z),k=(u<0?-u:u-LEN)/l
   return [a.x+(a.x-b.x)*k,a.z+(a.z-b.z)*k,u<0?Math.atan2(b.z-a.z,b.x-a.x):Math.atan2(a.z-b.z,a.x-b.x)]}
  const f=u/LEN*N,i=Math.min(N-1,Math.floor(f)),k=f-i,a=pts[i],b=pts[i+1]
  return [a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k,Math.atan2(b.z-a.z,b.x-a.x)]}
 // ---- modellen (x framåt, z åt sidan, y upp), lågpolygon som resten av världen
 const g=new T.Group();g.visible=false;scene.add(g)
 const mats=new Map(),M=c=>{if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
 const B=(x,y,z,w,h,d,c,par=g)=>{const m=new T.Mesh(cube,M(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;par.add(m);return m}
 {const s=new T.Shape(),h=SL/2,b=BEAM/2
  s.moveTo(-h,-b+.8);s.lineTo(h-16,-b);s.quadraticCurveTo(h-3,-b+.6,h,0);s.quadraticCurveTo(h-3,b-.6,h-16,b);s.lineTo(-h,b-.8);s.lineTo(-h,-b+.8)
  const hull=(y0,y1,c,k=1)=>{const geo=new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});geo.rotateX(-Math.PI/2);geo.scale(k,1,k);geo.translate(0,y0,0)
   const m=new T.Mesh(geo,M(c));m.castShadow=m.receiveShadow=true;g.add(m)}
  hull(-3.2,-.3,0x5e1712,.985);hull(-.3,4.2,0xb3261e);hull(4.2,4.5,0xe8e6df,1.002)}
 B(-1,4.55,0,SL-14,.12,BEAM-1.2,0x6b6f72)               // däck
 // lastrum med containrar
 const box=[0xc0392b,0x2e86c1,0xe0a526,0x1e8449,0xd35400,0x7d8b91]
 // Kevin 0.64: bara containrar längst fram – resten är ett öppet lastdäck som man kan landa på, med reling runt om
 // Oskar 0.192: relingen, stegarna, lasten och kaptenens hytt byggs i missions.js
 for(const x of [-22,-12,-2,8])B(x,4.62,0,.25,.03,10.6,0xe0b12a)
 // akterns överbyggnad, brygga, skorsten
 B(-34,8.6,0,10,8.2,BEAM-1.6,0xf2f1ec)
 for(let k=0;k<3;k++)B(-28.95,6.4+k*2.3,0,.1,.8,BEAM-2.4,0x24394f)
 B(-37,18.2,0,2.6,5,2.6,0xf2f1ec);B(-37,21,0,2.8,.9,2.8,0x1d2226);B(-37,18.6,0,2.65,.8,2.65,0x2e86c1)
 B(-33,16.7,0,.15,2,.15,0x3b3f44);B(-33,17.7,0,1.6,.1,.1,0x3b3f44)
 B(SL/2-6,5.3,0,5,1.4,4,0xe8e6df)                       // fören
 for(const s of [-1,1])B(-31,14,s*(BEAM/2+.2),.3,.3,.3,s>0?0x2fbf62:0xe2382c)   // lanternor
 // namn på sidorna
 for(const s of [-1,1]){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const c=cv.getContext('2d');c.fillStyle='#b3261e';c.fillRect(0,0,512,96);c.fillStyle='#f2f1ec';c.font='bold 60px sans-serif';c.textAlign='center';c.fillText('CORAL IVORY',256,70)
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(11,2),new T.MeshBasicMaterial({map:tx}))
  m.position.set(SL/2-20,2.6,s*(BEAM/2+.05));m.rotation.y=s>0?0:Math.PI;g.add(m)}
 // kölvattnet
 const wake=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xe9f4f6,transparent:true,opacity:.55,depthWrite:false}))
 wake.rotation.x=-Math.PI/2;wake.position.set(-SL/2-14,.06,0);wake.scale.set(30,BEAM*.9,1);g.add(wake)
 // ---- läget
 const S=globalThis.KVS={g,gap:GAP,active:false,u:0,v:0,dir:1,phase:'',
  // starta (värden eller ensam): dir 1 = västerifrån, -1 = österifrån
  start(dir){if(S.active)return false
   S.dir=dir||(Math.random()<.5?1:-1);S.u=S.dir>0?GAP-420:GAP+420;S.v=6.5;S.active=true;S.phase='in';KB.ship=true;KB.target=1
   globalThis.KVnote?.('Ett stort fartyg närmar sig Kvicksundsbron – bron öppnas')

   return true},
  tick(dt){
   S.schedule?.(dt)
   if(!S.active){g.visible=false;return}
   const guest=globalThis.KVM?.isGuest
   if(!guest){
    // stanna före bron om klaffarna inte är helt uppe
    const bow=S.u+S.dir*SL/2,stop=GAP-S.dir*30,left=(stop-bow)*S.dir,open=KB.leaf>.985
    const q=S.u-GAP;let want=q>-20&&q<150?4.5:S.phase==='ut'&&Math.abs(q)>300?12:6.5;   // Kevin 0.64: sakta förbi Piren så att man hinner hoppa ombord, fortare långt ute
    if(S.phase==='in'&&!open&&left<160)want=Math.max(0,Math.min(6.5,left*.06))
    if(S.sakta?.()&&q>20)want=Math.min(want,4);else if(S.sakta?.()&&S.phase==='in'&&open&&q*S.dir<-60)want=9   // Oskar 0.192: fram till bron i god fart, och sakta medan någon har Hampus uppdrag (missions.js)
    S.v+=Math.max(-1.2*dt,Math.min(.6*dt,want-S.v));S.u+=S.dir*S.v*dt
    const stern=S.u-S.dir*SL/2
    if(S.phase==='in'&&(stern-GAP)*S.dir>34){S.phase='ut';KB.ship=false;KB.target=0
     globalThis.KVnote?.('Fartyget har passerat – Kvicksundsbron stängs')
}
    if(S.dir>0?S.u>LEN+OUT:S.u< -OUT)   // borta: långt utanför kartan
     {S.active=false;S.phase='';KB.ship=false}
   }else{S.u+=S.dir*S.v*dt}
   if(KB.ship)KB.target=1
   const [x,z,a]=at(S.u);S.x=x;S.z=z;g.visible=true;g.position.set(x,0,z);g.rotation.y=-(S.dir>0?a:a+Math.PI)
   wake.material.opacity=Math.min(.55,S.v*.09);wake.visible=!globalThis.KVSJO?.pa},   // Oskar: skum och stora svallvågor (sjogang.js)
 // Kevin 0.64: krockyta och däck. pose = var båten är och åt vilket håll fören pekar, local = plats på båten (f framåt, r åt sidan)
  DECK,FREE,
  pose(){const [x,z,a]=at(S.u);return {x,z,a:S.dir>0?a:a+Math.PI}},
  local(x,z){const p=S.pose(),dx=x-p.x,dz=z-p.z,c=Math.cos(p.a),s=Math.sin(p.a);return [dx*c+dz*s,dz*c-dx*s]},
  on(x,z){if(!S.active)return false;if(Math.abs(x-S.x)>50||Math.abs(z-S.z)>50)return false;const [f,r]=S.local(x,z);return Math.abs(f)<SL/2&&Math.abs(r)<(f<27?BEAM/2:BEAM/2*(1-((f-27)/16.4)**2))},
  pack(){return S.active?[S.dir,Math.round(S.u*10)/10,Math.round(S.v*100)/100,S.phase==='in'?1:0]:0},
  unpack(b,age){
   if(!Array.isArray(b)){if(S.active){S.active=false;KB.ship=false}return}
   const dir=b[0]>0?1:-1,u=+b[1]+dir*(+b[2])*age
   if(!S.active||dir!==S.dir||Math.abs(u-S.u)>40)S.u=u;else S.u+=(u-S.u)*.1
   S.active=true;S.dir=dir;S.v=+b[2];S.phase=b[3]?'in':'ut';KB.ship=!!b[3]}}
 // ---- slumpen: bara värden eller den som kör ensam, och bara när slumphändelser är på
 // William 0.232: en gång per speldygn, 10 och 40 minuter över på den riktiga klockan. Väldigt sällan fastnar bron i öppet läge i stället (STOPP)
 const STOPP=.01   // en gång på hundra öppningar, alltså ungefär varannan dag på riktigt
 let sist=null
 S.nasta=()=>{const t=(globalThis.KVM?.now?.()??Date.now())/60000;return Math.ceil((t-10)/30)*30+10}   // i minuter sedan 1970
 S.schedule=()=>{
  const n=Math.floor(((globalThis.KVM?.now?.()??Date.now())/60000-10)/30)
  if(sist===null)sist=n
  if(n===sist)return
  if(globalThis.KVM?.isGuest||S.active||KB.stuck){sist=n;return}
  if((globalThis.KVKONV?.bro()??1e9)<330)return   // Kevin 0.208: väntar tills militären har åkt över
  sist=n
  if(Math.random()<STOPP&&!KB.trainBusy)KB.crash();else S.start()}
})()
// Kevin: Båt-Sams båtupplag: grusplan, gallerstängsel runt båtarna och båtar på bockar. Data från 14-storre-karta.js (KVBS).
;(()=>{
 const S=globalThis.KVBS;if(!S)return
 area(S.yard,.024,0x9d9586);area(PLAN,.058,0x4b4e52)   // William 0.220
 // Gallret: genomskinlig rutig textur på ett enda nät som följer marken mellan stolparna
 const c=document.createElement('canvas');c.width=c.height=32
 const g=c.getContext('2d');g.strokeStyle='#d3d9db';g.lineWidth=2.4
 g.beginPath();g.moveTo(0,0);g.lineTo(32,32);g.moveTo(32,0);g.lineTo(0,32);g.stroke()
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const h=2,cell=.16,pos=[],uv=[],post=0x8f989c
 let s=0
 // Gilliniels 0.168: Grindens stående spjälor och nätet följer samma linjer som kollisionerna.
 for(const path of [S.fence,...S.gates])link(path,(x,z,a,L)=>{
  if(path!==S.fence){
   const [u,v]=point(x,z,a,L/2,0),y=H(u,v)
   for(let i=1;i<45;i++){
    const [X,Z]=point(x,z,a,L*i/45,0)
    box(X,y+1.09,Z,.034,1.87,.044,0xb6b9b9,-a)
   }
   for(const h of [.14,2.04])box(u,y+h,v,L,.085,.09,post,-a)
   for(const f of [0,L]){
    const [X,Z]=point(x,z,a,f,0)
    box(X,H(X,Z)+1.08,Z,f ? .1 : .22,f?2:2.35,f ? .1 : .22,0x646e73,-a)
   }
   return
  }
  const n=Math.max(1,Math.round(L/3))
  for(let k=0;k<n;k++){
   const [u0,v0]=point(x,z,a,L*k/n,0),[u1,v1]=point(x,z,a,L*(k+1)/n,0),y0=H(u0,v0)+.04,y1=H(u1,v1)+.04,s1=s+L/n
   if(S.ramp?.((u0+u1)/2,(v0+v1)/2)){s=s1;continue}   // öppningen mot båtrampen
   pos.push(u0,y0,v0,u1,y1,v1,u1,y1+h,v1, u0,y0,v0,u1,y1+h,v1,u0,y0+h,v0)
   uv.push(s/cell,0,s1/cell,0,s1/cell,h/cell, s/cell,0,s1/cell,h/cell,s/cell,h/cell)
   box(u0,y0+h/2,v0,.07,h+.08,.07,post);s=s1
   box((u0+u1)/2,(y0+y1)/2+h,(v0+v1)/2,L/n,.05,.05,post,-a)
  }
  const [u,v]=point(x,z,a,L,0);if(!S.ramp?.(u,v))box(u,H(u,v)+h/2,v,.07,h+.08,.07,post)
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 const net=new T.Mesh(geo,new T.MeshLambertMaterial({map:tex,transparent:true,alphaTest:.2,side:T.DoubleSide}))
 scene.add(net)
 const [gx,gz]=S.fence[0],gy=H(gx,gz)
 box(gx,gy+.07,gz,.54,.14,.56,0x939390)
 box(gx,gy+1.19,gz,.19,2.38,.21,0x707777)
})()
layer=-1
placesGround({area})
// Isak 0.66: vita fält på vägen från platser.js (övergångsställe, parkeringsrutor), före surface() så att de kommer med
for(const q of D.lamps||[])lamp(...q)   // Isak 1.29: lyktstolpar som inte följer en väg [x,z,a,sida]
for(const [x,z,a,l,w] of D.paint||[])strip(...point(x,z,a,-l/2,0),a,l,w,0,.088,0xf2efe4)
surface();vagarna({T,D,scene,H:(x,z)=>groundAt(D,x,z)});mysBygg(scene,(x,z)=>groundAt(D,x,z));smasaker(T,scene);testband(D,scene,(x,z)=>groundAt(D,x,z));flush()
const tiles=new Map()
// William 0.218: väldigt små träd går att köra omkull i hög fart
const smatt=o=>{if(!(o[2]<5.5))return false;KR.grupp('trad',o[0],o[1]);return true}
// Oskar 0.259: de stora träden, som får en ny form nära kameran (lov.js)
const nyttTrad=o=>o[2]>=5.5&&(o.length<=4?!SKOG.inom(o[0],o[1]):(o[6]==='skog'||o[6]==='osm')&&o[3]<4),fjarrobj=(g,...a)=>obj(LOV.fjarr(g,mat),...a)
const vildBuske=o=>(o[6]==='skog'||o[6]==='osm')&&o[3]===4,buskobj=(g,...a)=>obj(LOV.bytbar([g,...a])?LOV.fjarrbuske(g,mat):g,...a),ritare=o=>nyttTrad(o)?fjarrobj:vildBuske(o)?buskobj:obj   // Oskar 0.262
function put(o){
 if(o.length<=4&&D.noTree?.(o[0],o[1]))return
 if(!ren.cpu&&vildBuske(o))LOV.vildbuske(o)
 if(!ren.cpu&&nyttTrad(o))LOV.plantera(o,(x,z)=>groundAt(D,x,z))
 if(o.length<=4&&!SKOG.inom(o[0],o[1])&&!smatt(o))globalThis.KVtree?.(o[0],o[1])   // trädstammen går inte att köra igenom
 let id=Math.floor(o[0]/144)*1000+Math.floor(o[1]/144)
 if(!tiles.has(id))tiles.set(id,[]);tiles.get(id).push(o)}
for(let [[x,z],[X,Z],id,kind] of D.rails)if(kind!==1)put([x,z,X,Z,id,kind,'rail'])
for(let [[x,z],[X,Z],wood] of D.fences)put([x,z,X,Z,wood,0,'fence'])
for(let [x,z,a] of D.patios)put([x,z,a,0,0,0,'deck'])
for(let [x,z,a] of D.pools)put([x,z,a,0,0,0,'pool'])
for(let o of D.trees)if(!inRange(o[0],o[1],3))put(o);for(const o of SKOG.skog())if(!D.noTree?.(o[0],o[1])){put(o);if(o[3]!==4&&!smatt(o))globalThis.KVtree?.(o[0],o[1])}
globalThis.KVTRAD=[...D.trees,...SKOG.skog(),...OSM.lista()].filter(o=>o[2]>=5.5&&!D.noTree?.(o[0],o[1]))   // William 0.256: under dem ser polishelikoptern en inte (snut.js)
for(const o of OSM.lista())if(!D.noTree?.(o[0],o[1])){put(o);OSM.fast(o)}
// Nyckelövägen. The same oriented parts drive rendering, the map and collisions.
// Roof triangles are authored once in unit space and batched per streaming cell.
function nyGeometry(vertices){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(2),3))
 g.computeVertexNormals();g.userData.hus=true   // William 0.146: tak.js läser takformen
 return g
}
const nyGable=nyGeometry([
 [[.5,0,-.5],[.5,1,0],[.5,0,.5]],
 [[-.5,0,.5],[-.5,1,0],[-.5,0,-.5]]
])
function hipGeometry(t){
 let A=[-.5,0,-.5],B=[.5,0,-.5],C=[.5,0,.5],D=[-.5,0,.5],E=[t-.5,1,0],F=[.5-t,1,0]
 return nyGeometry([[A,E,F],[A,F,B],[B,F,C],[C,F,E],[C,E,D],[D,E,A],[A,B,C],[A,C,D]])
}
const nyHips=[hipGeometry(.19),hipGeometry(.32)]
// Isak 1.14: brutet tak (mansard) till husen i södra Kvicksund. Punkterna är (ut från mitten, höjd).
const MANS=[[.5,0],[.36,.62],[0,1]]
const nyMansard=nyGeometry([1,-1].flatMap(s=>{const p=[[.5*s,0,-.5],[.5*s,.62,-.36],[.5*s,1,0],[.5*s,.62,.36],[.5*s,0,.5]]
 return [[p[0],p[1],p[2]],[p[0],p[2],p[3]],[p[0],p[3],p[4]]].map(t=>s>0?t:t.reverse())}))
const nyFine=new Map(),nyLive=new Map()
function nyHouse(n,fine){
 const {parts,wall,roof,entry,kind,seed,style}=n
 const white=0xfffaeb,ink=0x323d42,metal=0x667074,wood=0xb88c64,stone=0x938e85
 const garage=kind===1,shed=kind===2,commercial=kind===3
 const trim=n.trim??([14,38,83,137,172,209,220,226,228,270].includes(seed)?0x384043:white)
 // Isak 1.14: sod = husen i söder (sodrahus.js). De har egen taklutning, brutet tak, takkupa eller entrégavel, solceller och tegel.
 const mansard=n.mansard,portico=!!n.sod&&!kind&&n.cross===n.entry[1]&&!n.entry[0]&&n.pitch<.4
 const glass=[0x476573,0x3e5967,0x4a6974,0x384d59][seed%4]
 const door=[0x384d47,0x873f31,0xb68752,0x384756,0xf0eade,0x744437][seed%6]
 const [part,front]=entry,[ax,az,aw,ad,aa]=parts[part]
 const theta=aa+front*Math.PI/2,offset=front%2?ad/2:aw/2
 const [ex,ez]=point(ax,az,theta,offset,0),outside=H(ex,ez)
 let highest=outside,lowest=outside
 for(let [x,z,w,d,a] of parts)for(let f of [-w/2,w/2])for(let r of [-d/2,d/2]){
  let y=H(...point(x,z,a,f,r))
  highest=Math.max(highest,y);lowest=Math.min(lowest,y)
 }
 let base=garage?outside+.08:Math.max(outside+.2,Math.min(outside+1.44,highest-.24))
 const below=base-lowest+.43
 for(let [index,[x,z,w,d,a]] of parts.entries()){
  let h=n.height-(index?Math.min(.44,.15*index):0)
  let rise=Math.min(3.47,d*(garage?.214:shed?.23:commercial?.16:seed%4===0?.34:.266))
  let hip=style===1&&!index,flat=style===2&&d>5&&seed!==209&&seed!==172&&seed!==83
  if(n.pitch)rise=Math.min(4.7,d*(index?Math.min(.32,n.pitch):n.pitch))
  const mans=mansard&&!index
  if(seed===66||seed===69)rise=d*.295
  if(seed===171||seed===173)rise=d*.21
  if(seed===267)rise=2.69
  let tilt=Math.atan2(rise,d/2),over=shed?.25:.41
  function b(f,r,y,W,L,D,c,rx=0,rz=0){
   const [u,v]=point(x,z,a,f,r);box(u,base+y,v,W,L,D,c,-a,rx,rz)
  }
  // Taket i ett brutet tak: en brant del nederst och en flack överst
  function mansSlab(k,f,t,c,W,up=0){
   for(let i=0;i<2;i++){
    let [r0,y0]=MANS[i],[r1,y1]=MANS[i+1],R0=r0*d+(i?0:.26),Y0=h+rise*y0-(i?0:.26*rise*.62/(d*.14)*.5),R1=r1*d,Y1=h+rise*y1
    b(f,k*(R0+R1)/2,(Y0+Y1)/2+.03+up,W,t,Math.hypot(R0-R1,Y1-Y0)+.1,c,k*Math.atan2(Y1-Y0,R0-R1))
   }
  }
  if(!fine&&n.sod&&!index&&!hip&&!flat&&n.cross%2===1&&!portico&&rise>1.3){
   // Takkupa med eget sadeltak, på den sida där den syns på flygbilden
   const k=n.cross===1?1:-1,W=Math.min(4.1,w*.36),g=W*.3,hh=Math.max(.15,Math.min(1.35,rise*.93-g)),t=Math.atan2(g,W/2)
   const dl=mans?d*.4:d/2*Math.min(1,(hh+g)/rise)+.25,r=k*(d/2+.06-dl/2),[u,v]=point(x,z,a,0,r)
   b(0,r,h+hh/2,W,hh+.1,dl,wall)
   obj(nyGable,u,base+h+hh,v,dl,g,W,wall,-a-Math.PI/2)
   for(let j of [-1,1])b(j*(W/4+.06),r+k*.14,h+hh+g/2+.06,Math.hypot(W/2,g)+.32,.12,dl+.3,roof,0,-j*t)
   if(hh+g>1.25){
    const y=h+(hh+g*.45)/2,H1=Math.min(1.25,hh+g*.45-.25)
    b(0,k*(d/2+.09),y,Math.min(1.9,W*.55),H1,.1,trim);b(0,k*(d/2+.14),y,Math.min(1.9,W*.55)-.16,H1-.16,.05,glass)
   }
  }
  if(!fine&&n.sol&&!index&&!hip&&!flat&&!mans){
   // Solceller: två rader på den sida av taket som ligger mest åt söder
   const L=Math.hypot(d/2,rise),m=Math.max(3,Math.floor(w*.62/1.1))
   for(let i=0;i<m;i++)for(let q of [.3,.68]){
    if(n.cross===(n.sol>0?1:3)&&Math.abs((i-(m-1)/2)*1.1)<2.4)continue
    b((i-(m-1)/2)*1.1,n.sol*d/2*(1-q),h+rise*q+.17,1.04,.07,L*.35,0x1d2b3d,n.sol*tilt)
   }
  }
  if(!fine){
   b(0,0,-below/2,w+.038,below+.06,d+.038,stone)
   b(0,0,h*.5,w,h,d,wall)
   if(hip){
    obj(nyHips[w>d*1.6?0:1],x,base+h-.025,z,w+over*2,rise+.16,d+over*2,roof,-a)
    b(0,0,h-.065,w+over*2,.15,d+over*2,ink)
   }else if(flat){
    b(0,0,h+.075,w+.62,.24,d+.62,roof)
    b(0,0,h-.093,w+.55,.1,d+.55,trim)
   }else if(mans){
    obj(nyMansard,x,base+h-.022,z,w,rise+.05,d,wall,-a)
    for(let k of [-1,1]){
     mansSlab(k,0,.16,roof,w+over*2)
     b(0,k*(d/2+.2),h-.12,w+over*2,.16,.13,ink)
    }
    b(0,0,h+rise+.053,w+over*2,.14,.19,roof)
   }else{
    obj(nyGable,x,base+h-.022,z,w,rise+.075,d,wall,-a)
    for(let k of [-1,1]){
     let span=Math.hypot(d/2,rise)+over*1.22
     b(0,k*d/4,h+rise/2,w+over*2,.16,span,roof,k*tilt)
     b(0,k*(d/2+over*.53),h-over*.28,w+over*2,.16,.13,ink)
    }
    b(0,0,h+rise+.053,w+over*2,.14,.19,roof)
   }
   if(!index&&!kind&&w>8.6){
    let h0=h+(flat?0:rise*.85)
    b(-w*.24,-.13*d,h0+.24,.67,1.58,.65,seed%2?0x764134:ink)
    b(-w*.24,-.13*d,h0+1.04,.81,.106,.82,ink)
   }
  }else if(mans){
   for(let k of [-1,1]){
    for(let f of [-1,1])mansSlab(k,(w/2+over)*f,.2,trim,.09)
    for(let f=-w/2+.24;f<w/2;f+=.83)mansSlab(k,f,.05,roof,.038,.1)
   }
  }else if(!flat&&!hip){
   for(let k of [-1,1])for(let f of [-1,1]){
    b((w/2+over)*f,d*.25*k,h+rise*.5,.087,.194,Math.hypot(d/2,rise)+over*1.25,trim,k*tilt)
   }
   if(index===0&&!shed&&w>7){
    for(let k of [-1,1])for(let f=-w/2+.24;f<w/2;f+=.83)b(f,k*d/4,h+rise/2+.084,.038,.044,Math.hypot(d/2,rise)+.34,roof,k*tilt)
    if([14,38,60,79,106,108,124,159,189,220,226,240,270].includes(seed)){
     for(let i=0;i<5;i++)b((i-2)*1.13,d*.24,h+rise*.52+.143,1.08,.089,Math.min(d*.45,3.8),0x293d54,tilt)
    }
   }
  }
  for(let side=0;side<4;side++){
   const end=side%2===0,angle=a+side*Math.PI/2,len=end?d:w
   const [u,v]=point(x,z,angle,end?w/2:d/2,0),isEntrance=index===part&&front===side
   const facePos=(f,r)=>point(u,v,angle,r,f)
   function panel(f,r,y,W,L,D,c,rx=0,rz=0){
    let [xx,zz]=facePos(f,r);box(xx,base+y,zz,D,L,W,c,-angle,rx,rz)
   }
   // Ignore the join where one wing touches another wall.
   function clear(f,r=.32){
    let [X,Z]=facePos(f,r)
    return !parts.some(([px,pz,pw,pd,pa],j)=>j!==index&&Math.abs((X-px)*Math.cos(pa)+(Z-pz)*Math.sin(pa))<pw*.5+.09&&Math.abs((Z-pz)*Math.cos(pa)-(X-px)*Math.sin(pa))<pd*.5+.09)
   }
   if(fine){
    if(!end){
     for(let k of [-1,1]){
      panel(k*(len/2-.078),.031,h/2,.165,h,.09,trim)
      panel(k*(len/2-.27),.155,h/2-.11,.084,h-.04,.085,metal)
     }
    }
    if(n.brick){
     let line=new T.Color(wall).multiplyScalar(1.22).getHex()
     for(let y=.3;y<h;y+=.3)panel(0,.004,y,len,.022,.016,line)
    }else if(isEntrance||n.sod&&!shed||seed===66||seed===267||seed===173){
     let line=new T.Color(wall).multiplyScalar(.81).getHex()
     for(let k=-len/2+.2;k<len/2-.1;k+=.363)panel(k,.009,h*.5,.038,h,.025,line)
    }
   }
   const win=(f,y,width,height)=>{
    if(!fine){
     panel(f,.034,y,width,height,.104,trim)
     panel(f,.103,y,width-.167,height-.183,.045,glass)
    }else{
     panel(f,.141,y,width-.135,.054,.041,trim)
     if(width>1.18)panel(f,.141,y,.064,height-.095,.047,trim)
     panel(f,.116,y-height/2,width+.104,.07,.224,white)
     panel(f,.135,y+height*.31,width-.148,.045,.036,0x80969b)
    }
   }
   if(isEntrance){
    if(garage||commercial&&len>=4.5){
     let span=Math.min(len-.4,commercial?5.4:5.72),count=span>4.9&&seed!==69?2:1
     for(let j=0;j<count;j++){
      let f=span*((j+.5)/count-.5),width=span/count-.07,high=garage?2.36:3.34
      if(!fine){
       panel(f,.07,high/2,width,high+.11,.12,ink)
       panel(f,.156,high/2,width-.15,high-.08,.09,n.port??(seed%3||seed===69?0xe7e6df:0x626568))
      }else{
       for(let row=1;row<=5;row++)panel(f,.212,high*row/6,width-.19,.024,.038,0x8e908d)
       for(let k of [-1,1])panel(f+k*(width/2-.006),.15,high/2,.11,high+.11,.15,trim)
       if(seed%2&&seed!==69)for(let k of [-1,0,1])panel(f+k*width*.26,.222,high*.74,width*.19,.21,.062,glass)
       panel(f,.224,.78,.28,.05,.058,ink)
       panel(f,.25,high+.22,.47,.105,.36,ink)
       panel(f,.27,high+.158,.35,.051,.23,0xffedb5)
      }
     }
    }else{
     let high=shed?1.99:2.22
     if(!fine){
      panel(0,.067,high/2,1.27,high+.11,.13,trim)
      panel(0,.145,high/2,1.051,high,.06,shed?0x614131:door)
      if(portico){
       // Entré med litet sadeltak på två vita stolpar, som på villorna längs Laxvägen och Karpvägen
       const W=3.1,g=.86,t=Math.atan2(g,W/2),y=2.62,inn=end?0:Math.max(0,Math.min(d/2,(y+g-h)/rise*d/2)),L=1.72+inn,r=1.72-L/2,[X,Z]=facePos(0,r)
       obj(nyGable,X,base+y,Z,L,g,W,wall,-angle)
       panel(0,r,y-.04,W,.14,L,white)
       for(let j of [-1,1]){
        panel(j*(W/4+.06),r+.1,y+g/2+.05,Math.hypot(W/2,g)+.3,.12,L+.2,roof,j*t)
        panel(j*(W/4+.06),1.86,y+g/2+.03,Math.hypot(W/2,g)+.3,.19,.06,trim,j*t)
       }
      }else if(!shed&&seed!==66)panel(0,.93,2.52,Math.min(len,2.72),.16,2.11,roof,0,-.11)
     }else{
      panel(0,.21,1.62,.67,.67,.068,glass)
      panel(0,.261,1.62,.041,.65,.032,trim)
      panel(.36,.262,1.04,.19,.058,.079,white)
      let width=Math.min(2.42,len-.16),steps=Math.max(1,Math.ceil((base-outside)/.174))
      let depth=seed===66?2.36:shed?.46:1.28
      panel(0,depth/2,-.12,width,.24,depth,wood)
      for(let j of [-1,1])panel(j*width*.42,depth*.69,-.27-(base-outside)*.5,.14,.58+base-outside,.18,stone)
      for(let k=1;k<=steps;k++){
       let r=depth+.302*(k-.5),bottom=H(...facePos(0,r))-base-.32,top=Math.max(bottom+.346,-(base-outside)*k/(steps+1))
       panel(0,r,(top+bottom)/2,width*.79,top-bottom,.322,k%2?wood:0xb09574)
      }
      if(!shed)for(let k of [-1,1]){
       panel(k*(width/2-.11),1.14,1.19,.114,2.42,.119,trim)
       panel(k*.84,.24,1.77,.17,.27,.25,ink)
       panel(k*.84,.377,1.78,.114,.166,.046,0xffdfa3)
       if(steps>2){
        let l=.3*steps,rise=base-outside
        panel(k*width*.39,depth+l*.5,.89-rise/2,.084,.085,Math.hypot(l,rise),metal,0,-Math.atan2(rise,l))
        panel(k*width*.39,depth+l,.39-rise,.085,1.06,.085,metal)
       }
      }
     }
    }
   }
   if(shed||garage)continue
   const count=Math.floor((len-.6)/(commercial?4.7:3.12)),row=h>5.04
   for(let i=0;i<count;i++){
    let f=(i+.5-count/2)*(len-.45)/count,width=Math.min(2.18,(len-.65)/count*.59)
    if(!clear(f)||!clear(f-width*.48)||!clear(f+width*.48))continue
    let entranceGap=isEntrance&&(Math.abs(f)<(commercial?3.45:1.32)+width*.49)
    if(!entranceGap)win(f,commercial?3.04:1.62,width,commercial?.81:1.48)
    if(row)win(f,h-1.11,width*.85,1.28)
    if(fine&&!entranceGap&&H(...facePos(f,.25))<base-1.16)winBase(f)
   }
   function winBase(f){
    panel(f,.056,-.54,1.01,.55,.09,trim)
    panel(f,.116,-.54,.88,.42,.07,glass)
   }
   if(end&&!row&&!hip&&!flat&&rise>1.62&&clear(0)&&len>4.8)win(0,h+.53,1.12,.87)
   if(fine&&!index&&!kind&&side===(front+2)%4&&clear(0,2.2)&&len>5.1&&(n.sod?n.deck:n.access!=null&&seed%3!==1)&&![171,173,267,307].includes(seed)){
    const l=Math.min(5.9,len-.84)
    panel(0,1.31,-.108,l,.246,2.65,wood)
    for(let k of [-1,1]){
     panel(k*(l/2-.12),1.3,.89,.078,.092,2.52,white)
     for(let z of [.12,1.28,2.52]){
      let h0=H(...facePos(k*l*.47,z))-base-.26
      panel(k*(l/2-.12),z,(.94+h0)*.5,.103,.94-h0,.107,trim)
     }
    }
    panel(0,2.54,.91,l,.088,.12,trim)
    for(let f=-l/2+.4;f<l/2;f+=.36)panel(f,2.54,.46,.046,.86,.066,trim)
    panel(0,.151,1.08,1.56,2.19,.13,trim)
    for(let k of [-.36,.36])panel(k,.25,1.26,.62,1.62,.092,glass)
   }
  }
 }
 // Individual street elevations, plus the lakeside terrace and the timber courtyard.
 if(fine){
  let [x,z,w,d,a]=parts[0]
  function detail(f,r,y,W,L,D,c,rx=0,rz=0){
   let [u,v]=point(x,z,a,f,r)
   box(u,base+y,v,W,L,D,c,-a,rx,rz)
  }
  function bush(f,r,size){
   let [u,v]=point(x,z,a,f,r)
   KR.i('buske',u,v,()=>obj(ball,u,H(u,v)+size*.43,v,size*1.35,size,size*1.25,seed%2?0x527035:0x566d35,-a),{r:size*.6})
  }
  if(seed===66){
   // Pale green timber house. A white-trimmed recessed glazed porch sits below a cross gable.
   let r=-d/2-1.08
   detail(0,r,2.77,7.51,.19,2.32,trim)
   let [u,v]=point(x,z,a,0,r+.76)
   obj(nyGable,u,base+2.84,v,4.27,1.71,7.46,wall,-a-Math.PI/2)
   for(let j of [-1,1]){
    detail(j*1.91,r+.67,3.69,4.42,.155,4.73,roof,0,-j*.43)
    detail(j*1.91,r-1.667,3.69,4.47,.201,.102,white,0,-j*.43)
    detail(j*3.51,r,1.39,.15,2.78,2.14,wall)
    detail(j*3.51,r,1.57,.223,1.72,1.64,glass)
    detail(j*3.51,r,1.57,.25,1.76,.073,white)
    detail(j*2.37,r-.98,1.32,2.45,2.64,.144,wall)
    detail(j*2.37,r-1.08,1.57,2.35,1.88,.124,white)
    detail(j*2.37,r-1.16,1.57,2.17,1.69,.062,glass)
    for(let k of [-.36,.36])detail(j*2.37+k,r-1.219,1.57,.078,1.73,.083,white)
    detail(j*2.37,r-1.22,1.98,2.24,.076,.073,white)
    for(let f of [1.13,3.56])detail(j*f,r-1.17,1.38,.137,2.73,.139,white)
    detail(j*2.36,r,-.47,2.5,1.04,2.12,stone)
    for(let i=0;i<5;i++)bush(j*(1.97+i*.96),r-2.28+.12*i,1.25+i*.075)
    for(let i=0;i<5;i++)bush(j*(2.18+i*.36),r-3.57-i*.63,.86)
    for(let i=0;i<6;i++)detail(j*(.27+i*.51),r-1.57,3.59-i*.221,.051,1.31-i*.211,.057,0x829c80)
   }
   let [X,Z]=point(x,z,a,2.41,r-5.38)
   let h=H(X,Z)
   box(X,h+1.53,Z,.09,3.16,.09,ink)
   box(X,h+3.16,Z,.39,.45,.39,0xffe6b1)
   obj(cone,X,h+3.49,Z,.74,.36,.74,ink)
  }
  if(seed===69){
   for(let j of [-1,1])detail(j*(w/2-.14),-d/2-.08,1.36,.21,2.81,.18,white)
   detail(0,-d/2-.21,2.56,6.1,.113,.2,white)
   for(let f=-3.48;f<3.51;f+=.37)detail(f,-d/2-.036,2.8+(3.5-Math.abs(f))*.27,.045,.099+(3.5-Math.abs(f))*.55,.061,0x77927a)
  }
  if([171,173,236,267].includes(seed)){
   for(let j of [-1,1])for(let i=1;i<n.height/.22;i++)detail(0,j*(d*.5+.013),i*.22,w,.025,.025,seed===267?0x344239:0x79382a)
   if(seed===173){
    for(let j of [-1,1])bush(j*3.85,-d/2-2.15,1.17)
    for(let k=0;k<6;k++)detail(-w*.26,-d*.5-1.37-k*.46,.593,.121,1.18,.083,wood)
   }
   if(seed===267){
    detail(0,-d*.5-1.2,2.72,6.84,.22,2.45,wood)
    for(let i=-3;i<=3;i++){
     detail(i*1.1,-d*.5-2.39,3.29,.076,1.12,.088,trim)
     if(i%3===0)detail(i*1.1,-d*.5-2.39,1.02,.16,3.24,.16,wall)
    }
    for(let h of [3.8,3.3,2.93])detail(0,-d*.5-2.39,h,6.81,.084,.085,trim)
   }
  }
  if(seed===108){
   const u=-600.15,v=-1382.12,h=H(u,v)
   obj(ball,u,h-.09,v,5.75,.91,4.49,0x957962,.61)
   obj(ball,u,h+.31,v,5.58,.2,4.29,white,.61)
   obj(ball,u,h+.39,v,5.25,.13,4.02,0x53b8c6,.61)
  }
  if(seed===307){
   for(let f of [-6.4,1.8,8.1]){
    detail(f,d/2+.24,1.23,1.98,2.54,.18,white)
    for(let k of [-1,1])detail(f+k*.45,d/2+.36,1.48,.78,1.69,.09,glass)
   }
   for(let i=0;i<10;i++)detail(0,d/2+.16+i*.265,-.04,w-.6,.155,.252,wood)
   for(let f of [-11,-7,-3,1,5,9,11])detail(f,d/2+2.56,-.44,.15,.86,.15,stone)
   for(let j of [-1,1])bush(w*.5+1,d*.42*j,1.3)
  }
 }
 if(fine&&n.post){
  let [x,z,a]=n.post,y=H(x,z);KR.i('brev',x,z,()=>{
  box(x,y+.58,z,.118,1.15,.12,wood,-a)
  box(x,y+1.03,z,.31,.44,.36,seed%2?0x364442:0x8a3830,-a)
  box(x,y+1.27,z,.38,.07,.41,ink,-a,0,.18)
  let [u,v]=point(x,z,a,-.17,0)
  box(u,y+1.06,v,.022,.09,.251,white,-a)})
 }
}
function nearNy(x,z){
 let u=Math.floor(x/48),v=Math.floor(z/48)
 for(let [id,e] of nyLive)if(Math.abs(e.i-u)>3||Math.abs(e.j-v)>3){
  for(let m of e.meshes){scene.remove(m);m.dispose()}
  nyLive.delete(id)
 }
 for(let i=u-2;i<=u+2;i++)for(let j=v-2;j<=v+2;j++){
  const id=i*1000+j,rows=nyFine.get(id)
  if(!rows||nyLive.has(id))continue
  let start=scene.children.length
  KR.strom=new Set();for(let n of rows)nyHouse(n,true)
  flush(false);KR.bygg(scene,mat,[...KR.strom],false);KR.strom=null
  const meshes=scene.children.slice(start)
  for(let m of meshes)m.userData.chunk=[i*48+24,j*48+24]
  nyLive.set(id,{i,j,meshes})
 }
}

const nyInfo=new WeakMap()
for(let [i,o] of D.houses.entries()){
 put(o)
 const n=D.ny?.[i]
 if(!n)continue
 nyInfo.set(o,n)
 if(o.hem)continue   // Oskar 0.184: ritas i hemhus.js
 const id=Math.floor(o[0]/48)*1000+Math.floor(o[1]/48)
 if(!nyFine.has(id))nyFine.set(id,[])
 nyFine.get(id).push(n)
}
const packed=atob(D.pine)
function coord(i){return (packed.charCodeAt(i)+256*packed.charCodeAt(i+1))*.2}
for(let i=0;i<packed.length;i+=4){let px=coord(i)-3000,pz=coord(i+2)-4290,ph=9+rnd()*11;if(!inRange(px,pz,3))put([px,pz,ph,1])}
{const q=atob(D.pine2||'');for(let i=0;i<q.length;i+=4)put([(q.charCodeAt(i)+256*q.charCodeAt(i+1))*.2+D.grid.x0,(q.charCodeAt(i+2)+256*q.charCodeAt(i+3))*.2+D.grid.z0,9+rnd()*11,1])}
for(let kind of ['stones','shelves','reeds','glints']){
 for(let [x,z,a,b] of D.lake[kind])put([x,z,a,b,0,0,kind])
}
// Generate local scenery on demand. Retain the nearest tiles only.
const active=new Map()
function scenery(x,z){
 nearNy(x,z)
 let cx=Math.floor(x/144),cz=Math.floor(z/144),dist=ren.cpu?2:5
 for(let [key,t] of active)if(Math.max(Math.abs(t.i-cx),Math.abs(t.j-cz))>dist+1){
  for(let m of t.meshes){scene.remove(m);m.dispose()}active.delete(key)}
 // Kevin 0.193: kör man in i ett nytt område byggdes elva rutor i samma bildruta och det hackade. Nu byggs de nära direkt och de
 // långt bort (i dimman) en i taget. Fattas nästan allt (start, teleport) byggs allt på en gång som förut.
 const nya=[];for(let i=cx-dist;i<=cx+dist;i++)for(let j=cz-dist;j<=cz+dist;j++){const id=i*1000+j;if(tiles.has(id)&&!active.has(id))nya.push([Math.max(Math.abs(i-cx),Math.abs(j-cz)),i,j,id])}
 if(nya.length>1&&nya.length<40&&!ren.cpu){nya.sort((a,b)=>a[0]-b[0]);let n=1;while(n<nya.length&&nya[n][0]<3)n++;nya.length=n}
 for(const [,i,j,id] of nya){
 let A=tiles.get(id)
 seed=1234567+id*13
 let start=scene.children.length
 KR.strom=new Set()
 for(let o of A){
 KR.nu=null
 if(typeof o[6]==='string'){if(o[6]==='skog'){if(o[3]!==4&&o[2]<5.5)KR.nu=KR.grupp('trad',o[0],o[1]);SKOG.rita(o,ritare(o),cube,H);continue}if(o[6]==='osm'){OSM.rita(o,ritare(o),cube,H);continue}
 let [x,z,X,Z,j,k,type]=o
 // Render the visible 144 m tiles only. Keep the centre line free of decoration.
 if(type==='stones'){
  let r=X
  obj(ball,x,r*.085,z,2.18*r,1.5*r,2.21*r,0x777870,x,.17,.1)
  obj(ball,x-.16*r,.49*r,z+.1*r,1.58*r,.63*r,1.41*r,0xa9a798,x,.13,.06)
  obj(ball,x,.043,z,2.64*r,.09,2.68*r,0x96d2cb,x)
  continue
 }
 if(type==='shelves'){
  let y=H(x,z)
  obj(ball,x,y*.49,z,Z*1.77,y*1.55+1.7,Z*1.55,0x777c76,-X,.05,.06)
  obj(ball,x,y*.9,z,Z*1.61,y*.92+.75,Z*1.24,0xa5a394,-X,.08)
  for(let k of [-1,1]){
   let [u,v]=point(x,z,X,Z*.42*k,-1.4)
   obj(ball,u,H(u,v)+.48,v,2.6,1.6,2.3,k>0?0x65772f:0x415e36)
  }
  continue
 }
 if(type==='reeds'){
  let tall=Z,n=ren.cpu?9:22
  for(let i=0;i<n;i++){
   let f=(rnd()-.5)*5.85,r=(rnd()-.5)*1.6,[u,v]=point(x,z,X,f,r)
   let h=tall*(.6+rnd()*.98)
   obj(cone,u,.38*h,v,.25+h*.17,h*1.27,.23+h*.16,[0x777a2c,0x9c9b3b,0x617236,0xc0ad58][i%4],-X,(rnd()-.5)*.51,.19)
   if(i%4===0){
    box(u,.47*h,v,.039,h*1.21,.04,0xa99a50)
    obj(ball,u,1.08*h,v,.11,.27,.11,0x875531)
   }
  }
  for(let i=0;i<6;i++){
   let [u,v]=point(x,z,X,rnd()*4-2,.67+rnd()*1.23)
   obj(ball,u,.035,v,.63,.079,.53,i%2?0x517f47:0x699149)
   if(i===2&&tall>1.17)obj(ball,u,.1,v,.19,.17,.19,0xfff3cc)
  }
  continue
 }
 if(type==='glints'){
  box(x,.02,z,Z,.011,.14,Z>3?0x579eae:0x88c8cd,-X)
  if(!ren.cpu)box(x+.8,.021,z+.41,Z*.5,.012,.09,0x88c3ca,-X)
  continue
 }
 if(type==='deck'||type==='pool'){
 let y=H(x,z),pool=type==='pool'
 box(x,y+.045,z,3.45,.31,5.75,pool?0xf9eedc:0xa27852,-X)
 if(pool)box(x,y+.21,z,3.06,.04,5.31,0x32c5d8,-X)
 else for(let side of [-1,1]){let [u,v]=point(x,z,X,0,side*2.7);box(u,y+.58,v,3.45,.83,.09,0xb58a61,-X)}
 }else{
 let a=Math.atan2(Z-z,X-x),l=Math.hypot(Z-z,X-x)
 if(type==='fence')KR.nu=KR.grupp(j?'staket':'buske',(x+X)/2,(z+Z)/2,{L:l,B:j?.12:.8,a})   // William 0.218
 if(type==='rail'){
 layer=j
 beam(x,z,a,l*.5,0,.67,l+.1,.27,.15,0x9aa9ae)
 beam(x,z,a,l*.5,0,.76,l+.12,.055,.18,0xe2e6df)
 for(let f=0;f<l;f+=3.4)beam(x,z,a,f,0,.38,.12,.79,.115,0x526372)
 layer=-1
 }else if(j){
 for(let h of [.4,.74])beam(x,z,a,l/2,0,h,l,.17,.1,0xf2e5d2)
 for(let f=0;f<=l;f+=1.38)beam(x,z,a,f,0,.45,.12,1,.12,0xfffaeb)
 }else{
 beam(x,z,a,l/2,0,.55,l,1.29,.8,0x356433)
 beam(x,z,a,l/2,0,1.19,l+.08,.31,.89,0x497e3c)
 }}
 continue}
 if(o.length<=4){
 let [x,z,h,dense]=o,k=rnd(),b=H(x,z);if(SKOG.inom(x,z))continue   // utbytt mot icaskog.js
 const G=h>=5.5?g=>LOV.fjarr(g,mat):g=>g;o.k=k   // Oskar 0.259: nära kameran byts trädet mot ett nytt (lov.js)
 let size=Math.min(9.4,h*(dense?.51:.53));if(h<5.5)KR.nu=KR.grupp('trad',x,z)
 obj(G(cube),x,b+h*.19-.3,z,.43,h*.44+.72,.43,0x624532)
 if(k<(dense?.83:.63)){
  obj(G(cone),x,b+h*.54,z,size,h*.72,size,k<.32?0x16483d:k<.57?0x20533d:0x375d36)
  if(!ren.cpu||!dense||k<.35)obj(G(cone),x,b+h*.76,z,size*.74,h*.57,size*.74,k<.32?0x26604b:0x436d41)
 }else obj(G(ball),x,b+h*.6,z,Math.min(10,h*.71),h*.76,Math.min(10,h*.72),k<.76?0x94a639:k<.93?0x548139:0xad9837)
 continue}
 let [x,z,w,d,a,type]=o,store=type===1,h=store?5:w>23?6:d<6?2.7:rnd()>.68?5.7:3.35
 if(type===1||type>=10)continue
 if(nyInfo.has(o)){if(!o.hem)nyHouse(nyInfo.get(o),false);continue}
 let garage=o[6]>=0
 if(garage)h=2.95
 let groundY=H(x,z),lower=groundY,upper=groundY
 for(let f of [-w/2,w/2])for(let r of [-d/2,d/2]){let y=H(...point(x,z,a,f,r));lower=Math.min(y,lower);upper=Math.max(y,upper)}
 groundY=(groundY+upper)*.5
 if(o.gone||Math.abs(x+5.79)<.2&&Math.abs(z+275.3)<.2){rnd();rnd();continue}
 let c=store?0xeed6aa:[0xb33e2b,0x982e22,0xffdfa1,0xecdcb9,0xf3ebd8,0x546166][Math.floor(rnd()*6)],roof=rnd()>.46?0x383846:0x924337
 const b=(f,r,y,W,H,D,k)=>{let [u,v]=point(x,z,a,f,r);box(u,groundY+y,v,W,H,D,k,-a)}
 // Kevin 0.61: det hemliga casinot (platser.js) – samma färger och mått, men väggarna har ett hål bakom garageporten
 if(o.casino){
  const ax=a+o[6]*Math.PI/2,L=o[6]%2?d:w,Wd=o[6]%2?w:d,t=.14,gw=Math.min(4.5,Wd-.45),side=(Wd-gw)/2
  const q=(f,r,y,F,Hh,R)=>{let [u,v]=point(x,z,ax,f,r);box(u,groundY+y,v,F,Hh,R,c,-ax)}
  q(-L/2+t/2,0,h/2,t,h,Wd);for(const s of [-1,1])q(0,s*(Wd/2-t/2),h/2,L-2*t,h,t)
  for(const s of [-1,1])q(L/2-t/2,s*(gw/2+side/2),h/2,t,h,side)
  q(L/2-t/2,0,2.52+(h-2.52)/2,t,h-2.52,gw)
 }else b(0,0,h/2,w,h,d,c)
 b(0,0,.16-(groundY-lower)/2,w+.08,.58+groundY-lower,d+.08,0x85807a)
 if(w>24||store)b(0,0,h,w+.6,.44,d+.6,store?0xbb2822:roof)
 else{let g=Math.min(2.9,d*.32);for(let s of [1,-1]){
 let [u,v]=point(x,z,a,0,s*d/4);obj(cube,u,groundY+h+g/2,v,w+.84,.24,Math.hypot(d/2,g)+.83,roof,-a,s*Math.atan2(g,d/2))}
 for(let i=0;i<4;i++)b(0,0,h+g*(i+.45)/4,w-.1,g/4+.06,d*(.76-i/4),c)
 b(w*.23,0,h+g,.65,1.4,.74,0x59453a)}
 if(garage&&o.casino)continue   // porten ritas i platser.js (den går att öppna)
 if(garage){
 let axis=a+o[6]*Math.PI/2,hw=o[6]%2?d:w,gw=Math.min(4.5,(o[6]%2?w:d)-.45)
 let [u,v]=point(x,z,axis,hw/2+.065,0)
 box(u,groundY+1.26,v,.14,2.52,gw,0xebe9dc,-axis)
 for(let j=1;j<=5;j++){let [r,t]=point(u,v,axis,.076,0);box(r,groundY+j*.45,t,.02,.031,gw,0x53606b,-axis)}
 continue}
 b(0,0,h-.23,w+.22,.22,d+.22,0xfff0d7)
 for(let s of [-1,1]){
 // Kevin: den vita skivan låg 1,5 cm innanför kortsidan och flimrade igenom väggen på långt håll (röda och grå hus).
 // Nu är det bara smala hörnbrädor i husets fyra hörn, som sticker ut 1 cm – väggen behåller sin färg.
 for(let k of [-1,1])b(s*(w/2-.09),k*(d/2-.09),h*.5,.2,h,.2,0xfffcea)
 for(let f=-w/2+1.6;f<w/2-.8;f+=3.4){
 b(f,s*d/2,h*.54,1.55,1.58,.12,0xfff6de);b(f,s*(d/2+.06),h*.54,1.29,1.32,.08,0x344c5a)}
 b(s*w/2,0,h*.53,.13,1.35,1.45,0x384f5c)
 b(s*(w/2+.074),0,h*.53,.04,1.35,.055,0xffffee)
 b(0,s*(d/2+.14),1.2,1.08,2.36,.14,0x684139)
 b(0,s*(d/2+.29),2.46,1.67,.12,.85,0xf0eee4)
 }
 }
 KR.nu=null;flush()
 const st=KR.strom;KR.bygg(scene,mat,[...st]);KR.strom=null
 let meshes=scene.children.slice(start)
 for(let m of meshes)m.userData.chunk=[i*144+72,j*144+72]
 active.set(id,{i,j,meshes})
 }
}
function label(t,x,y,z,a,w,h,bg,fg,frame=true,size=124){
let cv=document.createElement('canvas');cv.width=768;cv.height=192
let c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,768,192);c.strokeStyle=fg;c.lineWidth=7;if(frame)c.strokeRect(9,9,750,174)   // Andersson 0.59: frame=false ger skylt utan ram
c.fillStyle=fg;c.font='bold '+size+'px sans-serif';c.textAlign='center';c.fillText(t,384,96+size*.35,710)   // Andersson 0.59: size = textens storlek
let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,side:T.FrontSide}));m.userData.roadSign={w,h};m.position.set(x,y,z);m.rotation.y=a;scene.add(m);KR.nu?.skyltar.push(m);return m}
// Special premises. f follows the long axis, r points right along its normal.
function premises(x,z,w,d,a,type){
 const y=H(x,z),cream=0xfffaeb,ink=0x293744,glass=0x3e6475,metal=0xa9b8bd,red=0xc72d30,white=0xf8faf9
 function b(f,r,h,W,L,B,c,tilt=0){let [u,v]=point(x,z,a,f,r);box(u,y+h,v,W,L,B,c,-a,tilt)}
 function sign(text,f,r,h,W,L,side,bg,fg){
  let [u,v]=point(x,z,a,f,r)
  label(text,u,y+h,v,side*Math.PI/2-a,W,L,bg,fg)
 }
 function gable(top,rise,c,vagg=cream){
  for(let k of [-1,1])b(0,k*d/4,top+rise/2,w+.67,.21,Math.hypot(d/2,rise)+.6,c,k*Math.atan2(rise,d/2))
  for(let j=0;j<10;j++)b(0,0,top+rise*(j+.5)/10,w,rise/10+.01,d*(1-(j+.95)/10),vagg)
 }
 function pane(f,r,h,W,L,side){
  b(f,r,h,W,L,.13,white);b(f,r+.085*side,h,W-.17,L-.18,.06,glass)
  b(f,r+.13*side,h,.055,L-.15,.05,white)
 }
 if(type===25){
  // Gilliniels 0.164: Röd taklist, vita pelare och skyddsbågar vid automatpumparna.
  for(const k of [-1,1]){
   b(0,k*3.99,4.93,11.8,.14,.18,red)
   b(k*3.6,0,3.54,.8,2.77,1.02,white)
   for(const j of [-1,1]){
    b(k*3.6+j*.61,0,1.56,.055,.32,.54,ink)
    b(k*3.6,j*1.56,.64,1.42,.09,.09,red)
    b(k*3.6,j*1.56,.8,.25,.32,.12,white)
    b(k*3.6,j*2.35,4.84,1.72,.1,.7,0xfff9d5)
   }
  }
  b(0,0,5.08,w,.4,d,white);b(0,0,5.12,w+.065,.12,d+.065,red)
  for(let k of [-1,1]){
   b(3.6*k,0,2.38,.71,5.08,.94,metal)
   b(3.6*k,0,.03,1.42,.43,2.48,0xb7b9b3)
   b(3.6*k,0,.69,1.15,1.18,1.8,red)
   b(3.6*k,0,1.65,1.06,1.07,1.55,white)
   for(let j of [-1,1]){
    b(3.6*k+.54*j,0,1.76,.05,.57,.97,ink)
    b(3.6*k+.54*j,0,1.27,.065,.22,.71,0x469654)
    b(3.6*k,.8*j,1.26,.94,.18,.1,ink)
    b(3.6*k+.5*j,.75,1,.065,1.77,.065,ink)
    b(1.7*k,2.5*j,4.87,1.21,.06,.41,0xfffcde)
   }
   b(0,4.04*k,5.19,3.8,1,.12,white)
   sign('OKQ8',0,4.15*k,5.19,3.74,.94,k>0?0:2,'#fffdf7','#d51924')
  }
  b(-8,-4,2.88,2.12,6.6,.48,0xb41e29);b(-8,-4,5.86,2.36,1.57,.66,white)
  sign('OKQ8',-8,-3.62,5.86,2.24,1.15,0,'#fffdfa','#c82429')
  for(let j=0;j<3;j++)sign(['95  E10','98  E5','DIESEL'][j],-8,-3.68,4.5-j*.8,1.91,.56,0,'#ab1724','#fff0e4')
  return
 }
 b(0,0,-.8,w+.09,2.2,d+.09,0x807d72)
 if(type===20||type===21){
  let gym=type===20,top=gym?4.12:6.42
  // Kevin 0.79: gymmet går att gå in i. Väggarna ritas var för sig och östra gaveln med dörren byggs i platser.js (gym).
  if(gym){for(const k of [-1,1])b(0,k*(d/2-.06),top/2,w,top,.12,0xdedfd6);b(-w/2+.06,0,top/2,.12,top,d,0xdedfd6)}
  else{   // William 0.239: hålet för Navet och Azitas (butiker.js)
   const {f1,r1,h}=BRUM,C=0xdedfd6;b(0,0,(h+top)/2,w,top-h,d,C);b((f1-w/2)/2,(r1+d/2)/2,h/2,f1+w/2,h,d/2-r1,C);b((f1+w/2)/2,0,h/2,w/2-f1,h,d,C);b(-w/2+.05,0,h/2,.1,h,d,C)}
  b(0,0,top+.11,w+.56,.29,d+.59,0x37414a)
  for(let j=-w/2;j<=w/2;j+=.42)if(!gym&&j<BRUM.f1)b(j,-d/2-.025,(top+BRUM.h)/2,.055,top-BRUM.h,.06,0xbec5ba);else b(j,-d/2-.025,top/2,.055,top,.06,0xbec5ba)
  if(gym){
   for(let j of [-9,-6,-3,0,3])pane(j,-d/2-.12,1.96,2.36,1.83,-1)
   for(let j of [6.5,9])pane(j,-d/2-.12,1.96,2.36,1.83,-1)   // Kevin 0.79: ingången är flyttad till gaveln mot Tumbovägen
   sign('GYM 1337',7.54,-d/2-.25,3.71,4.78,.93,2,'#fffcef','#b82737')
   sign('1337',w/2+.11,-2.36,3.25,3.06,1.17,1,'#ffffff','#c92432')
   for(let j of [-5,0,5])pane(j,d/2+.13,2.2,2.22,1.72,1)
  }else{
   for(let j of [-6,-2,2,6,10,13])for(let s of [-1,1])pane(j,s*(d/2+.13),4.97,1.38,1.48,s)
   for(let j of [8,13])pane(j,-d/2-.13,1.87,1.82,1.67,-1)
   b(10.49,-d/2-.1,1.62,1.64,2.72,.23,white);b(10.49,-d/2-.25,1.95,.58,.58,.06,ink)
   b(10.5,-d/2-1,4.05,8.44,.2,2.55,cream)
   b(10.5,-d/2-1,.04,8.5,.57,2.59,0xb59372)
   sign('SJÖGRÄVNING',10.46,-d/2-.25,3.47,4.32,.82,2,'#242936','#ffffff')
   sign('SJÖGRÄVNING',w/2+.1,0,3.48,4.37,.93,1,'#242936','#ffffff')
  }
 }else if(type===22){
  b(0,0,3.69,w,7.44,d,0xd3d2c9);b(0,0,7.51,w+.48,.35,d+.46,ink)
  b(-w/2+2,5.4,3.75,4.14,7.42,7.46,0xad5943)

  for(let j=-25;j<=24;j+=3.8)pane(j,-d/2-.11,2.8,3.55,4.4,-1)

  sign('XTREME CARGO',-12,-d/2-.28,6.26,10.75,1.76,2,'#ffffff','#96382c')
 }else if(type===23){
  // Oskar 0.232: Odd Jenny's efter gatubilder: ljus liggande panel, vita knutar, svart tak, tvärgavel, hängrännor och skorsten
  const PAN=0xf7f8fa,SKUGG=0xd2d3d2,TAK=0x2b2c2f,e=-d/2-.75
  b(0,0,-.55,w+.1,1.3,d+.1,0x8d8b85);b(0,0,1.77,w,3.56,d,PAN);gable(3.57,2.26,TAK,PAN)
  // utbyggnaden åt öster med egen gavel
  b(-1.6,e,-.55,5.1,1.3,1.6,0x8d8b85);b(-1.6,e,1.6,5,3.2,1.5,PAN)
  for(let j=0;j<8;j++)b(-1.6,e+1.2,3.2+1.5*(j+.5)/8,5*(1-(j+.9)/8),1.5/8+.01,3.9,PAN)
  for(let k of [-1,1]){
   const [u,v]=point(x,z,a,-1.6+k*1.38,e+1.1);box(u,y+4,v,3.3,.17,4.5,TAK,-a,0,-k*Math.atan2(1.5,2.5))
   b(-1.6+k*2.5,e-.76,1.6,.16,3.2,.08,white)
  }
  // panelens skuggspringor runt om
  for(let h=.3;h<3.5;h+=.29){
   for(let k of [-1,1]){b(0,k*(d/2+.012),h,w,.035,.03,SKUGG);b(k*(w/2+.012),0,h,.03,.035,d,SKUGG)}
   if(h<3.1){b(-1.6,e-.76,h,5,.035,.03,SKUGG);for(let k of [-1,1])b(-1.6+k*2.51,e,h,.03,.035,1.5,SKUGG)}
  }
  for(let k of [-1,1]){
   for(let j of [-1,1]){b(k*(w/2-.06),j*(d/2+.03),1.77,.2,3.5,.08,white);b(k*(w/2+.03),j*(d/2-.06),1.77,.08,3.5,.2,white)}
   // hängränna och stuprör på långsidorna
   b(0,k*(d/2+.36),3.42,w+.6,.12,.13,white);b(w/2-.25,k*(d/2+.12),1.7,.1,3.4,.1,white)
   for(let j of k>0?[-4,-2,0,2,4]:[2.2,4.2])pane(j,k*(d/2+.12),1.81,1.54,1.88,k)
   b(5.36,k*1.94,2.06,3.42,4.12,.19,PAN)
   b(5.48,k*1.05,4.51,3.93,.19,2.7,TAK,k*.58)
   b(7.06,k*1.94,2.06,.17,4.12,.18,white)
  }
  pane(-1.6,e-.8,1.75,1.7,1.7,-1)
  // William 0.252: vårdcentralen i norra gaveln: dörr (bladet svänger i vard.js), fönster, ramp, räcke, lampa och skylt
  {const n=-w/2,g=H(...point(x,z,a,n-1,1.6))-y;b(n-.06,1.6,g+1.12,.1,2.24,1.3,white);b(n-.075,1.6,g+1.05,.1,2.06,1.04,0x20282c);b(n-.95,1.6,g+.01,1.8,.05,1.9,0xb9bab6);b(n-.45,1.6,g+2.5,.9,.09,2,0x2f7f8c)
   for(const k of [-1,1])b(n-.82,1.6+k*.9,g+1.25,.06,2.5,.06,white)
   b(n-.06,-1.9,1.75,.1,1.5,1.9,white);b(n-.1,-1.9,1.75,.06,1.3,1.7,glass);b(n-.13,-1.9,1.75,.05,1.3,.07,white)
   sign('ACHIMA CARE',n-.14,-.35,3.25,4.4,.72,-1,'#ffffff','#1f6f7c');sign('Vårdcentral',n-.12,-1.9,.72,1.7,.32,-1,'#1f6f7c','#ffffff')
   b(n-.35,3.7,g+.42,.5,.08,1.5,0x9a7650);for(const k of [-.55,.55])b(n-.35,3.7+k,g+.2,.4,.4,.07,0x4a4f53)}
  // luckor med sneda ribbor på gaveln mot vägen
  for(let k of [-1,1]){
   b(w/2+.06,k*3.45,1.75,.08,2.1,1.5,white)
   for(let i=-3;i<=3;i++)b(w/2+.11,k*3.45,1.75+i*.27,.04,.07,1.36,SKUGG,k*.5)
  }
  b(-2.6,1.1,5.55,.8,1.7,.8,0x8a4b3a);b(-2.6,1.1,6.45,.95,.12,.95,TAK)
  
  b(6.11,0,.02,3.37,.79,4.1,0xb29277)
  b(6.07,0,1.65,.18,2.6,2.52,glass)
  sign("Odd Jenny’s",7.57,0,3.34,4.15,.88,1,'#fff6dd','#bb3243')
  sign("Odd Jenny’s",0,d/2+.33,3.11,5.83,.74,0,'#fff6dd','#bb3243')
  for(let k=-5;k<=5;k++)b(k,d/2+.89,2.48,.99,.16,1.79,k%2?0xffead1:0xca5a60,.19)
  b(0,d/2+.54,1.18,7.91,.14,1.12,0xb58a61)
 }else if(type===24){
  b(0,0,1.71,w,3.44,d,0x99392a);gable(3.46,1.37,0xb95b36)
  for(let j of [-5,-3,3,5])pane(j,d/2+.1,1.54,1.64,1.6,1)
  b(0,d/2+.1,1.4,1.61,2.62,.23,cream);b(0,d/2+.23,1.7,1.26,1.42,.1,glass)
  sign('KVICKSUND GOLF',0,d/2+.59,3.08,7.67,.9,0,'#154b37','#fff3d4')
  for(let j of [-6.9,6.9])b(j,d/2+.12,1.75,.24,3.5,.26,cream)
  for(let j of [-3,3]){b(j,d/2+2,.84,2.22,.11,.99,0xb5926d);b(j,d/2+2,.44,.28,.84,.42,ink)}
 }
}
// Local frames follow the survey angles used by the road and collision layers.
{
 const ivory=0xfffaeb,ink=0x293941,timber=0xb38962,iron=0x50616a,blue=0x385d70,roof=0xb45336
 function frame(x,z,a,y=H(x,z)){
  let pos=(f,r)=>point(x,z,a,f,r)
  function b(f,r,h,w,l,d,c,rx=0,rz=0){
   let [u,v]=pos(f,r);box(u,y+h,v,w,l,d,c,-a,rx,rz)
  }
  function s(f,r,h,w,l,d,c){
   let [u,v]=pos(f,r);obj(ball,u,y+h,v,w,l,d,c,-a)
  }
  function sign(t,f,r,h,w,l,side,bg='#174268',fg='#ffffff'){
   let [u,v]=pos(f,r);label(t,u,y+h,v,side*Math.PI/2-a,w,l,bg,fg)
  }
  function pane(f,r,h,w,l,side,trim=ivory){
   b(f,r,h,w,l,.115,trim);b(f,r+.07*side,h,w-.14,l-.16,.052,blue)
   b(f,r+.109*side,h,.057,l-.08,.043,trim)
   b(f,r+.115*side,h+l*.13,w-.07,.05,.035,trim)
   b(f,r+.1*side,h-l/2,w+.14,.077,.22,trim)
  }
  function gable(w,d,top,rise,wall,c,detail=false){
   let len=Math.hypot(d/2,rise),pitch=Math.atan2(rise,d/2)
   for(let side of [-1,1]){
    let tilt=pitch*side
    b(0,side*d/4,top+rise/2,w+.66,.23,len+.61,c,tilt)
    b(0,side*(d/2+.24),top-.12,w+.71,.16,.16,iron)
    for(let k of [-1,1])b(k*(w/2+.32),side*d/4,top+rise/2,.095,.26,len+.63,detail?ivory:iron,tilt)
    if(detail)for(let f=-w/2;f<w/2;f+=.315)b(f,side*d/4,top+rise/2+.127,.054,.041,len+.47,0x96402b,tilt)
   }
   for(let j=0;j<16;j++)b(0,0,top+rise*(j+.5)/16,w,rise/16+.03,d*(1-(j+.79)/16),wall)
   b(0,0,top+rise+.09,w+.71,.21,.23,c)
  }
  return {b,s,sign,pane,gable,pos}
 }
 function tree(x,z,h,k=0){
  let y=H(x,z);const ny=!ren.cpu&&h>=5.5,o=ny?fjarrobj:obj;if(ny)LOV.plantera([x,z,h,k===2?1:3,0,0,'skog'],(x,z)=>groundAt(D,x,z))   // Oskar 0.262
  o(cube,x,y+h*.26,z,.045*h,h*.55,.045*h,k===2?0xdfd5bd:0x735139)
  for(let i=0;i<4;i++)o(ball,x+Math.cos(i*2.15)*h*.136,y+h*(.6+.079*i),z+Math.sin(i*2.15)*h*.13,h*.47,h*.51,h*.47,[0x54803b,0x689535,0x789840,0x436d3b][(i+k)%4])
 }
 placesBuild({T,scene,obj,box,ball,cube,flush,tree,label,D,mat})
 function hedge(x,z,X,Z,h,w=1){
  let count=Math.ceil(Math.hypot(X-x,Z-z)/w*1.35)
  for(let i=0;i<=count;i++){
   let u=x+(X-x)*i/count,v=z+(Z-z)*i/count
   obj(ball,u,H(u,v)+h*.46,v,w*1.54,h*(1.12+.09*Math.sin(i*4.5)),w*1.45,i%2?0x527f38:0x496e34)
  }
 }
 function bench(x,z,a,table=false){
  let {b}=frame(x,z,a)
  for(let k of [-.81,.81]){b(k,0,.19,.12,.65,.49,iron);b(k,-.21,.66,.08,.72,.08,iron)}
  for(let j=-1;j<2;j++)b(0,.162*j,.51,2.1,.07,.155,timber)
  for(let j=0;j<2;j++)b(0,-.25,.78+j*.178,2.1,.153,.083,timber)
  if(table){for(let k of [-.77,.77])b(k,.91,.36,.15,.96,.53,iron);b(0,.91,.85,2.1,.1,.76,timber)}
 }
 function notice(x,z,a,t,w=4.8){
  let {b,sign}=frame(x,z,a)
  for(let k of [-1,1])b(k*w*.35,0,1.02,.105,2.63,.105,iron)
  b(0,0,2.09,w+.08,1.01,.14,ivory)
  for(let k of [-1,1])sign(t,0,.1*k,2.09,w,.92,k<0?2:0)
 }
 for(let [i,h] of D.course.holes.entries()){
  let [x,z]=h.tee,[u,v]=h.via||h.pin,a=Math.atan2(v-z,u-x)
  const {b,sign}=frame(x-5.7*Math.sin(a),z+5.7*Math.cos(a),a+Math.PI/2)
  b(0,0,.62,.135,1.36,.13,timber)
  b(0,0,1.35,2.4,.74,.1,ivory)
  for(let k of [-1,1])sign((i+1)+'   PAR '+h.par+'   '+h.length+' m',0,.067*k,1.35,2.33,.68,k<0?2:0,'#174637','#ffffff')
 }
 // Northbound camera on road 56. Position from OpenStreetMap node 1730033103.
 {
  const x=-203.315,z=-866.17,a=-1.73
  const m=frame(x,z,a)
  m.b(0,0,.14,.67,.42,.67,0x838579)
  m.b(0,0,1.51,.19,2.93,.19,0x82919b)
  m.b(0,0,2.84,.69,1.49,.62,0x8799a6)
  m.b(-.34,0,2.86,.064,1.32,.56,0x2b4051)
  m.b(0,0,3.622,.81,.081,.7,0xd6dcd7)
  m.b(-.386,0,3.18,.047,.348,.384,0xe0e1db)
  m.s(-.405,0,2.59,.094,.375,.385,0x0b121e)
  m.s(-.452,0,2.59,.047,.199,.197,0x435766)
  m.b(-.4,0,2.22,.044,.124,.442,0x89b6cd)
  const mark=frame(-192.27,-799.55,-1.77)
  mark.b(0,0,1.59,.093,3.3,.09,iron)
  mark.b(0,0,2.77,.135,1.32,1.48,ivory)
  mark.b(-.081,0,2.77,.051,1.2,1.36,0x1363ab)
  mark.b(-.123,0,2.76,.052,.579,.931,ivory)
  mark.b(-.123,0,3.08,.046,.163,.373,ivory)
  mark.s(-.166,0,2.76,.054,.4,.4,0x103554)
  mark.s(-.198,0,2.76,.024,.202,.202,ivory)
 }

 // The railway and the two narrow road spans over the northern channel.
 for(let [x,z,a,l,w,rail] of [[-2090.54,-3578.35,1.5724,39.36,4.35,true],[-2045.46,-3560.36,1.941,16.69,6.6,false],[-854.71,-3347.52,1.614,19.5,9.6,false]]){
  const m=frame(x,z,a,4.48)
  if(rail){
   m.b(0,0,-.24,l,.46,w,0x454e56)
   for(let f=-l/2;f<l/2;f+=.83)m.b(f,0,.045,.23,.08,2.77,0x635148)
  }
  for(let k of [-1,1]){
   const edge=k*(w/2+.03)
   m.b(0,edge,rail?-.64:-.76,l,.68,.15,rail?0x345053:0x626e71)
   m.b(0,edge,-1.09,l,.11,.29,rail?0x3f6767:0x95a3a2)
   if(rail){
    m.b(0,edge,.98,l,.095,.095,0x455b61)
    m.b(0,edge,.53,l,.068,.068,0x455b61)
    for(let n=-18;n<=18;n+=3)m.b(n,edge,.48,.1,1.09,.1,0x455b61)
   }
   for(let f=-l/2+.42;f<l/2;f+=2.1)m.b(f,edge,-.7,.1,.79,.24,0x526266)
   for(let j of [-1,1]){
    let f=j*(l/2-.65)
    m.b(f,edge,-.67,.88,.86,.27,0xfff9ea)
    m.b(f,edge,-.67,.26,.84,.29,0xe34929,0,.29)
   }
  }
 }
 // OSM lateral and cardinal marks, original simplified geometry.
 for(let [x,z,kind] of D.lake.buoys){
  let m=frame(x,z,0,0),paint=[0xe83e2d,0x138152,0xffd435][kind]
  m.s(0,0,.16,1.61,.62,1.61,paint)
  m.b(0,0,1.13,.37,1.99,.37,paint)
  m.b(0,0,1.54,.4,.24,.4,kind===2?ink:ivory)
  if(!kind)m.b(0,0,2.4,.69,.78,.69,paint)
  else obj(cone,x,2.53,z,.89,1.17,.89,kind===1?paint:ink,0,kind===2?Math.PI:0)
  if(kind===2)obj(cone,x,3.54,z,.89,1.08,.89,ink,0,Math.PI)
 }
 // Kvicksundsbron: Kevins bro ritas tidigare i filen.
 // Platform on the west side of the track.
 {
  let a=1.214,x=22.7,z=-108.65
  for(let f=2;f<116;f+=4){
   beam(x,z,a,f,0,.28,4.04,.66,5.1,0x999b98)
   beam(x,z,a,f,-2.28,.63,4.02,.06,.5,ivory)
   beam(x,z,a,f,-1.71,.626,4.02,.05,.22,0xe9bd54)
   beam(x,z,a,f,2.42,1.28,4.05,.066,.086,iron)
   beam(x,z,a,f+1.94,2.42,1,.084,1.18,.084,iron)
  }
  for(let f=6;f<116;f+=16){
   let [u,v]=point(x,z,a,f,1.98)
   lamp(u,v,a,1)
   if(f%32===6){
    let m=frame(...point(u,v,a,2.7,-.15),a)
    for(let k of [-1.77,1.77])m.b(k,-.15,1.57,.087,2.76,.08,iron)
    m.b(0,-.15,2.99,4.75,.98,.18,ink)
    for(let i of [-1,1])m.sign('Kvicksund',0,-.15+.13*i,2.99,4.65,.89,i===1?0:2,'#163760')
   }
  }
  for(let f of [13,49]){
   let m=frame(...point(x,z,a,f,0),a)
   m.b(0,1.22,3.56,8.7,.21,2.97,ink)
   m.b(0,-.19,3.47,8.36,.071,.11,0xffe6ac)
   m.b(0,2.17,2,8.14,2.67,.092,0x558296)
   for(let k of [-4,-2,0,2,4])m.b(k,2.05,2,.115,3.16,.145,0x193b55)
   for(let j of [-1,1]){
    m.b(4*j,1.23,2,.103,2.78,1.96,blue)
    m.b(4*j,.25,2,.14,3.13,.14,ink)
    m.b(j*1.92,1.41,1.14,3.49,.12,.49,timber)
    m.b(j*1.92,1.7,1.49,3.49,.43,.09,timber)
    for(let k of [-1,1])m.b(j*1.92+k,1.41,.9,.13,.5,.36,iron)
   }
   m.b(.3,1.93,2.4,1.07,1.18,.11,ivory)
   for(let k=0;k<7;k++)m.b(.3,1.85,2.78-k*.11,.82,.04,.05,k===0?0xc92821:iron)
  }
  let m=frame(...point(x,z,a,35,0),a)
  m.b(0,1.66,2.71,.14,4.26,.14,iron)
  m.b(0,.35,3.46,.24,.96,2.97,ink)
  for(let j of [-1,1])m.sign('1   Eskilstuna',j*.138,.35,3.46,2.85,.88,j,'#161c26','#ffc450')
  m.s(0,1.56,4.73,.27,1.33,1.33,ink);m.s(0,1.56,4.73,.32,1.17,1.17,ivory)
  m.b(0,1.56,4.95,.35,.47,.055,ink);m.b(0,1.71,4.73,.36,.062,.36,ink)
  notice(15,-87,1.21,'Kvicksund',4.55)
  notice(38,-198,-1.945,'Station  →',3.44)
  for(let i=0;i<6;i++)beam(x,z,a,35,2.71+i*.32,.56-i*.11,3.24,.15,.365,0xb2b1ab)
 }
 // Five red-roofed apartment blocks with dormers, solar panels and balconies.
 for(let [x,z,w,d,a,type]of D.houses.filter(o=>!o.hem)){   // Oskar 0.188: Stensjöpärlan ritas i stensjo.js
  if(type!==40)continue
  let m=frame(x,z,a),wall=0xf0d4b0
  if(x===18.48)d=14.75
  m.b(0,0,2.39,w,7.45,d,wall)
  m.b(0,0,-.22,w+.22,1.42,d+.17,0xa08c7d)
  m.gable(w,d,6.1,3.98,wall,0xaa5038)
  for(let j of [-1,1]){
   let r=j*(d*.5+.09)
   for(let f=-w/2+2;f<w/2-.6;f+=3.77)for(let h of [1.71,4.64])m.pane(f,r,h,1.61,1.58,j)
   for(let f of [-11.4,0,11.4]){
    m.b(f,r*.55,7.79,3.73,2.45,3.55,0xe9c5a1)
    m.b(f,r*.55,9.08,4.02,.21,3.81,roof)
    m.pane(f,r*.55+j*1.78,8.15,2.38,1.41,j)
    m.b(f,r+j*.77,3.18,4.86,.19,1.85,ivory)
    m.b(f,r+j*1.64,3.77,4.86,.97,.11,0x899c9e)
    for(let k of [-2.32,0,2.32])m.b(f+k,r+j*1.65,2.15,.095,4.39,.14,ivory)
    m.b(f,r+j*1.65,4.28,4.95,.072,.16,iron)
   }
   for(let f of [-6,6])m.b(f,d*.224*j,8.5,6.42,.09,3.64,0x354752,Math.atan2(3.98,d/2)*j)
   for(let k of [-3,0,3])for(let y of [1.82,4.74])m.b(j*(w/2+.065),k,y,.097,1.47,1.27,blue)
  }
 }
 notice(-15,-477,.13,'Stensjöpärlan',5.86)
 for(let [x,z]of [[-3.6,-372.4]]){
  tree(x,z,6.45,2)
 }
 // Oskar 0.194: bryggan och två träd på gräsmattan byggs i stensjostrand.js
 // Dedicated factory halls instead of the bounding rectangle of the whole works.
 for(let o of D.houses){
  let [x,z,w,d,a,type]=o
  if(type!==42&&type!==43)continue
  let m=frame(x,z,a),ab=type===42,h=ab?(w>80?13.4:9.33):6.84
  let wall=ab?0xc2bdb2:0xb56744
  if(o.skrot){   // Kevin 0.195: bilskroten är ihålig, med fem portar i framsidan (skrot.js)
   for(let s of [-1,1])m.b(0,s*(d/2-.15),h*.5-1.6,w,h+3.2,.3,wall)
   m.b(-w/2+.15,0,h*.5-1.6,.3,h+3.2,d,wall);m.b(w/2-.15,0,(h+SKROTHOJD)/2,.3,h-SKROTHOJD,d,wall)
   for(let [u,v] of skrotPelare(d))m.b(w/2-.15,(u+v)/2,h*.5-1.6,.3,h+3.2,v-u,wall)
  }else m.b(0,0,h*.5-1.6,w,h+3.2,d,wall)
  m.gable(w,d,h,d*.094,wall,ab?0x4c575c:0x343e45)
  for(let j of [-1,1]){
   m.b(0,j*(d*.5+.06),h-1.6,w-.3,1.85,.14,0x375667)
   for(let f=-w*.5+.48;f<w*.5;f+=5.2)m.b(f,j*(d*.5+.12),h/2,.27,h,.28,ab?0xe0ded6:0x794634)
   for(let r=-d/2+4;r<d/2-2;r+=7.25){
    if(o.skrot&&j===1)continue
    m.b(j*(w*.5+.09),r,2.73,.19,5.61,5.69,iron)
    for(let i=0;i<10;i++)m.b(j*(w*.5+.21),r,.29+i*.528,.079,.49,5.28,i===5?blue:0xd9d8cf)
   }
   for(let f=-w*.5+4;f<w*.5-1;f+=9)m.b(f,0,h+d*.094+.49,2.43,.93,1.83,0x7d8b8b)
   if(x===-807&&j===1)m.sign("Sedenborgs",-12.6,d/2+.39,h-1.6,13.3,1.98,0,"#25313d","#fff3cd")
   if(w>100||x===-824){
    m.sign(ab?'Heidelberg Materials':'Sedenborgs',j*(w/2+.35),0,h-(ab?5.4:.96),ab?18.9:12.4,ab?2.54:1.89,j,ab?'#0c514d':'#25313d','#faf8ea')
    m.sign(ab?'ABETONG':'METALLGJUTERI',0,j*(d/2+.32),h-4,ab?13:10,1.76,j===1?0:2,'#174655')
   }
  }
 }
 notice(472,219,-.863,'Heidelberg Materials',7.4)
 notice(-760,-1617,-.115,'Sedenborgs',5.92)
 for(let j=0;j<4;j++){
  let m=frame(598+j*7,222+j*5,.724)
  for(let k=0;k<4;k++)m.b(0,0,.24+k*.48,6.72,.418,3.4,0xc0bcb2)
 }
 for(let i of [-1,1]){
  let m=frame(596,217,.724)
  for(let j of [-1,1])m.b(i*18,j*7,4.31,.56,9,.68,0xe6a13a)
  m.b(i*18,0,8.8,.76,.98,17.4,0xc58527)
  m.b(0,i*7,9.35,40,.87,.82,0xf5b247)
 }
 // Piren: Kevins Pir ritas tidigare i filen.
 // Street frontage of the salon and the grocery store loading side.
 {
  let m=frame(96.1,-56.5,1.479)
  m.b(-10.5,-4.94,3.15,7.85,.16,1.72,0x724451)
  m.sign('Azitas Salong',-10.54,-4.41,3.85,7.55,1.16,2,'#372835','#ffe2c4')
  for(let j of [-14.45,-6.61]){m.b(j,-4.92,.36,.71,.72,.68,ink);m.s(j,-4.92,1.02,1.06,1.17,1.04,0x496636)}
  // The old station block. Shopfront facing the street, meeting room at the rear.
  m.b(-.35,-5.02,2.94,10.67,.15,1.68,0x1b443d)
  m.b(-.35,-5.81,2.82,10.67,.23,.09,0xe0b886)
  m.sign('NAVET',-.35,-4.52,3.77,6.12,1.42,2,'#163a34','#fff1d2')
  m.b(0,4.27,1.42,2.38,2.82,.16,0x483e38)
  m.b(0,4.4,1.67,1.9,1.42,.12,0x789499)
  m.b(0,4.52,1.37,.074,2.52,.07,0xf5ebd2)
  for(let j of [-1,1]){
   m.b(j*.17,4.59,1.17,.045,.36,.065,0xe8c479)
   m.b(j*1.52,4.48,2.25,.18,.32,.11,ivory)
  }
  m.b(0,5.09,2.91,3.8,.12,1.78,0x35434a)
  m.b(0,5.09,.078,3.8,.15,1.84,0x9d9790)
  m.sign('KYRKAN',0,4.5,3.53,5.9,1.07,0,'#f8f2e5','#303c49')
  m.b(-3.48,4.41,3.43,.095,1.36,.06,0x56372e)
  m.b(-3.48,4.41,3.65,.78,.095,.06,0x56372e)
  // Rear entrance and wayfinding on the low shop block.
  for(let f of [-8.4,-5.7,3.8,6.6,9.4]){
   m.b(f,4.27,1.86,2.24,1.88,.18,0xf6efdb)
   for(let j of [-.5,.5]){
    m.b(f+j,4.389,1.89,.91,1.59,.08,0x476879)
    m.b(f+j,4.45,2.21,.93,.068,.04,ivory)
   }
   m.b(f,4.46,1.01,2.34,.08,.28,iron)
  }
  m.b(2.26,4.43,1.68,1.16,1.24,.11,timber)
  m.b(2.26,4.5,1.68,1.04,1.13,.052,0xe9ddb6)
  for(let k of [-1,1])m.b(2.26+k*.245,4.54,1.64,.41,.62,.03,k<0?ivory:0x9ac4bf)
  for(let f of [-2.7,2.62]){
   m.b(f,5.15,.22,.85,.46,.78,timber)
   m.s(f,5.15,.71,.96,.96,.96,0x496a42)
  }
  m.sign('KYRKAN  ›',-12.31,4.47,2.29,3.26,.78,0,'#1b4755','#fff9ec')
  // Fuel and fresh water on the east pier, kept inside the existing collision width.
  {
   const [x,z,X,Z]=D.marina.docks[3],pier=frame(x,z,Math.atan2(Z-z,X-x),0)
   for(const f of [15.5,22.5]){
    pier.b(f,0,2.1,.19,3.43,.2,ink)
    pier.b(f,0,1.2,.26,.23,.26,0xfaac28)
   }
   pier.b(19,0,3.91,8.35,.27,2.8,0x145179)
   pier.b(19,0,3.74,8.45,.11,2.94,ivory)
   for(const side of [-1,1])pier.sign('BÅT-SAM   SJÖMACK',19,side*1.41,3.95,7.99,.89,side<0?2:0,'#114a7e','#ffffff')
   for(const [i,title] of ['BENSIN','DIESEL','VATTEN'].entries()){
    const f=16.95+2.05*i,tint=[0x37a35b,0x22252c,0x228cc3][i]
    pier.b(f,0,1.32,1.17,1.61,.62,ivory)
    pier.b(f,0,.91,1.19,.71,.64,tint)
    for(const k of [-1,1]){
     pier.b(f,k*.33,1.61,.83,.34,.06,0x213341)
     pier.b(f,k*.37,1.61,.53,.105,.032,0xb7e6bf)
     pier.sign(title,f,k*.354,1.98,1.13,.32,k<0?2:0,'#173857','#fff9ec')
     pier.b(f+.67,k*.24,1.3,.069,1.12,.08,ink)
     pier.b(f+.59,k*.24,.76,.19,.075,.08,ink)
    }
   }
  }
  // Hoist by the slipway. The boom reaches over water, clear of the launch lane.
  {
   let crane=frame(-143.5,-1239,Math.PI/2),yellow=0xe7a729
   crane.b(0,0,.34,2.32,.72,2.26,0x71777a)
   crane.b(0,0,3.58,.86,6.13,.83,ink)
   crane.b(0,0,6.84,1.16,.83,1.07,yellow)
   crane.b(3.43,0,7.49,10.45,.61,.58,yellow)
   crane.b(-1.3,0,7.03,1.72,.88,1.15,iron)
   crane.b(2.51,0,6.37,5.5,.21,.23,yellow,0,.39)
   for(let k of [-1,1])crane.b(8.15,.14*k,5.4,.046,3.77,.046,ink)
   crane.b(8.15,0,3.43,.43,.48,.54,yellow)
   crane.b(8.15,0,3.09,.08,.27,.12,ink)
   crane.b(8.25,0,2.97,.29,.08,.13,ink)
  }
  // Surveyed pier axes. Keep the same centre lines and beam for hull contact.
  for(let [x,z,X,Z] of D.marina.docks){
   let a=Math.atan2(Z-z,X-x),len=Math.hypot(X-x,Z-z),m=frame(x,z,a,0)
   let count=Math.ceil(len/1.04),step=len/count
   const top=f=>.43+Math.max(0,1-f/Math.min(16,len))*(H(x,z)-.23)
   for(let n=0;n<count;n++){
    let f=(n+.5)*step,h=top(f)
    m.b(f,0,h,step-.012,.22,1.94,[0xb8936b,0xc7a37e,0xbe9d75,0xc4a17b][n%4])
    if(n%6===1||n===count-1)for(let k of [-1,1]){
     m.b(f,k*.92,h-.23,.16,1.47,.16,0x383c3b)
     m.b(f,k*.92,h+.52,.18,.13,.18,ivory)
     m.b(f,k*1.02,h-.19,.28,.67,.19,ink)
     m.b(f-.32,k*.75,h+.18,.32,.09,.08,iron)
    }
   }
   m.b(len-.56,0,1.04,.18,1.22,.18,0x283c4a)
   m.b(len-.56,0,1.73,.26,.24,.26,0xffd079)
  }
  // William 0.180: båtarna vid bryggorna ritas i batar.js, eftersom man kan ta dem
  batsam({frame,box,beam,H,PLATSER:(globalThis.KVBTR?.T||[]).map(t=>[t.typ,...t.hem])})   // William 0.220
  let ic=frame(70.52,-127.75,-.35)
  // Isak 1.29: taket, skyltarna och framsidan ritas i icaUte (platser.js). Här finns bara skärmtaket på baksidan (portarna och garaget: icagarage.js).
  ic.b(3,16.3,4.16,14,.32,3.43,ink)
 }

 // Street elevations and equipment. Keep lines and entrance steps on the playable grade.
 {
  const cream=0xfff8e6,steel=0x46525b,red=0xb32c28,windowBlue=0x365568
  function bays(x,z,a,n,space=2.64){
   for(let j=0;j<=n;j++){
    let [u,v]=point(x,z,a,(j-n/2)*space,0)
    beam(u,v,a+Math.PI/2,0,0,.082,4.8,.021,.093,cream)
   }
   beam(x,z,a,0,-2.36,.084,n*space,.023,.1,cream)
  }
  function pots(m,f,r){
   let [u,v]=m.pos(f,r),p=frame(u,v,0)
   p.b(0,0,.28,.8,.58,.73,0x938e82);p.s(0,0,.67,.95,.56,.87,0x597c3d)
   for(let j of [-1,0,1])p.s(.22*j,.16*j,.9,.23,.17,.22,j?cream:0xe35246)
  }
  // Backastigen 8. Separate gables, recessed entries, paved drop-off and play yard.
  {
   let x=-445.8,z=-1485.49,a=1.4926,y=H(x,z),m=frame(x,z,a),{b,pos,sign}=m,wall=0xa03b2e
   b(0,0,-.8,27.18,2,14.74,0x87847a);b(0,0,1.78,27,3.14,14.6,wall)
   m.gable(27,14.6,3.36,2.77,wall,0xbb5538,true)
   for(let k of [-1,1]){
    for(let f=-13.36;f<13.45;f+=.38)b(f,k*7.31,1.76,.05,3.1,.055,0x823326)
    for(let f of [-11.6,-8.85,-3.15,-.94,1.4,3.91,9.14,11.67])m.pane(f,k*7.41,1.72,1.78,1.59,k)
    for(let f of [-13.39,13.39])b(f,k*7.35,1.75,.22,3.4,.2,cream)
    let f=k*6.37,porch=frame(...pos(f,8.35),a-Math.PI/2,y)
    porch.gable(3.38,4.46,2.85,1.06,wall,0xaa492d)
    for(let j of [-1,1])b(f+2.09*j,9.84,1.36,.16,3.05,.17,cream)
    b(f,7.46,1.36,1.66,2.57,.22,cream)
    for(let j of [-1,1])for(let i of [1.43,1.98])b(f+j*.36,7.59,i,.45,.45,.05,windowBlue)
    b(f+.56,7.65,1.05,.05,.22,.07,steel)
    b(f,8.66,-.3,4.4,.92,2.78,0xbcb4a8)
    sign(k<0?'Bojen':'Trossen',f,10.09,3.08,2.28,.53,0,'#812620')
    let end=frame(...pos(k*13.53,0),a+Math.PI/2,y)
    for(let r of [-4,0,4])end.pane(r,-k*.08,1.79,2.18,1.7,-k)
   }
   for(let f of [-7,6])b(f,-1.7,6.3,1,1.53,.91,steel)
   let shed=frame(...pos(13.45,12),a)
   shed.b(0,0,1.09,4,2.55,3.2,wall);shed.gable(4,3.2,2.36,.91,wall,0xad4933)
   shed.b(0,1.64,1.1,1.42,2.2,.12,cream)
   for(let k of [-1,1])for(let i=0;i<6;i++)beam(x,z,a,k*(4.8+i*2.35),11.4,.59,.07,1.28,.07,steel)
   for(let k of [-1,1])for(let h of [.3,.64,1,1.24])beam(x,z,a,k*10.67,11.4,h,11.76,.045,.045,steel)
   let play=frame(...pos(0,-12),a)
   play.b(0,0,.04,5,.28,4,0xecc78d)
   for(let k of [-1,1]){play.b(k*2.51,0,.18,.18,.41,4.3,timber);play.b(0,k*2,.18,5,.41,.18,timber)}
   for(let j of [-12,11])bench(...pos(j,-10),a,true)
   hedge(...pos(-16,-16),...pos(16,-16),1.12)
   notice(...pos(-1.6,11.62),a,'Kvicksunds förskola',5.92)
   bays(...pos(-6,19.5),a,4)
  }
  // Roadside restaurant, veranda, ramp and outdoor seating.
  // Oskarversion: själva huset (väggar, knutar, fönster, dörrar och insidan) byggs nu i platser.js (grillen) och går att gå in i.
  {
   let m=frame(-268.99,-1061.89,-.124),{b,pos}=m
   for(let f=-5.4;f<=6.5;f+=.24)b(f,7.21,.363,.222,.036,4,0xc2986e)
   // Oskarversion: ingen pergola över altanen (Street View från sidan, juni 2026, visar svarta parasoller där).
   // Altanen går till östra hörnet, där en ramp utan räcken går ned mot parkeringen.
   b(-4.31,10.96,.204,2.15,.17,3.67,0xad875f,.105)
   b(6.0,10.9,.2,1.2,.17,3.4,0xad875f,.11)
   for(let k of [-1,1])b(-4.31+k,10.96,1.06,.08,.11,3.71,steel,.105)
   // Oskarversion: borden står närmare staketet (som på Street View), så att vägen längs fasaden till dörrarna är fri
   for(let f of [0,3.3])for(let k of [-1,1]){
    b(f+k*1.07,8.0,.64,.59,.56,.63,0x443832)
    b(f+k*1.33,8.0,1.13,.09,.63,.61,steel)
   }
   notice(...pos(16.5,10.5),-.124,'Grillen',3.3)   // Oskarversion: flyttad, altanen öster om huset står där skylten stod
   bays(...pos(12,18),Math.PI/2-.124,5)
   tree(...pos(-8.6,6),7.8,2)
  }
  {
   // Gilliniels 0.164: Xtreme Cargo bakom automaten, butiken vetter mot marinan.
   // William 0.229: huset är Bilsalongen nu (bilhall.js)
   // Gilliniels 0.164: Mörk panel, skyltfönster, skärmtak och märkesraden på Båt-Sams gavel.
   const shop=frame(...point(-168,-1318.14,.8196,-27.92,0),.8196+Math.PI/2,H(-168,-1318.14))
   shop.b(0,.05,3.5,28.2,7.34,.24,0x372f2e)
   for(let f=-13.8;f<14;f+=.48)shop.b(f,.19,3.51,.045,7.06,.08,0x493c34)
   for(let k of [-1,1]){
    for(let i=0;i<3;i++)shop.pane(k*(3.28+3.46*i),.27,1.98,3.35,1.72,1,steel)
    shop.pane(k*.65,.31,1.32,1.26,2.65,1,steel)
    shop.b(k*.17,.49,1.09,.05,.54,.06,0xeee9d9)
   }
   shop.b(0,.88,3.21,26.8,.18,1.85,0x292d30)
   for(const [i,t] of ['Båt-Sam','Buster','CROSS','YAMARIN','Jeanneau'].entries())
    shop.sign(t,(i-2)*5.24,.32,4.75,4.53,1.04,0,'#fffdf9',i<2?'#b53925':'#203f65')
   bays(...shop.pos(0,4.35),.8196+Math.PI/2,8)
   // Workshop service doors and intake.
   let w=frame(-168,-1318.14,.8196)
   for(let f=-22;f<=22;f+=7.3){
    for(let h of [1,1.83,2.66,4.18,5])w.b(f,14.31,h,5.52,.053,.08,steel)
    w.b(f,14.54,5.92,1.33,.16,.46,cream)
   }
   w.sign('Inlämning',-22,14.61,6.06,3.57,.79,0,'#20578b')
  }
  {
   let m=frame(-225.9,-1370.68,-.1364),{b,sign}=m
   for(let i=-5.6;i<=5.6;i+=.45)b(i,0,4.852,.056,.054,7.94,0x989d9a)
   for(let k of [-1,1]){
    sign('OKQ8',k*5.91,0,5.09,2.66,.47,k,'#ffffff','#154888')
    for(let j of [-1,1]){
     b(k*3.59,j*1.56,.58,.13,1.31,.13,red)
     b(k*3.59,j*1.56,1.01,.135,.21,.135,cream)
     b(k*3.6+j*.61,0,1.67,.061,.23,.49,0x9bcaaf)
     b(k*3.6+j*.59,-.76,1.13,.089,1.57,.095,0x202129)
     b(k*3.6+j*.71,-.79,1.73,.28,.34,.1,j===1?0x428951:0x282932)
    }
   }
   sign('Automat',0,4.18,4.59,2.88,.46,0,'#1c4785')
   sign('OKQ8',-8,-4.38,5.86,2.24,1.15,2,'#fffdfa','#c82429')
  }
  // School forecourt, brick plinths, sheltered cycle racks and entrance lettering.
  {
   for(let i of D.skola?[0]:[0,3,4,5]){
    let [x,z,w,d,a,h]=D.wings[i],m=frame(x,z,a)
    for(let k of [-1,1]){
     m.b(0,k*(d/2+.065),.46,w,.16,.1,0x7d4833)
     if(i===0)for(let f=-13;f<=13;f+=4.3)m.b(f,k*(d/2+.14),1.57,.28,2.82,.34,0x984f35)
     let end=frame(...m.pos(k*w/2,0),a+Math.PI/2,H(x,z))
     for(let r of [-d*.3,0,d*.3]){if(k<0&&(i===0||i===3&&r>0))continue;end.pane(r,-k*.12,i?1.89:5.25,2.16,1.52,-k,steel)}   // Andersson 0.59: hallens nordvästgavel och kaféet har egna fasader (platser.js)
    }
   }
   for(let j=0;j<2;j++){
    let m=frame(927+j*6,204+j*2,.28)
    for(let i=-3;i<=3;i++){
     for(let k of [-1,1])m.b(i*.74,k*.47,.39,.066,.95,.066,iron)
     m.b(i*.74,0,.84,.065,.067,1.01,iron)
    }
   }
   lamp(919,198,.24,1)
   bays(891,187,-.491,10)
  }
  // Factory loading bays, door seals and ventilation. Staging kept clear of gates.
  for(let [x,z,w,d,a,t] of D.houses){
   if(t!==42&&t!==43)continue
   let m=frame(x,z,a),ab=t===42,h=ab?(w>80?13.4:9.33):6.84
   for(let k of [-1,1]){
    m.b(0,k*(d/2+.08),.34,w,.65,.16,0x787874)
    for(let r=-d/2+4;r<d/2-2;r+=7.25){
     for(let j of [-1,1])m.b(k*(w/2+.23),r+2.81*j,2.78,.27,5.65,.18,ab?0x3f626b:steel)
     m.b(k*(w/2+.4),r,5.76,.86,.12,2.1,cream)
    }
    m.b(k*(w/2-3),0,h+d*.094+.96,1.06,2.02,1.19,iron)
    m.b(k*(w/2-3),0,h+d*.094+2.01,1.46,.16,1.53,steel)
   }
   if(w>100||x===-807){
    let f=w*.24,r=d*.5
    m.b(f,r+.16,1.5,2.29,3.02,.22,cream)
    m.b(f,r+.32,1.39,2.04,2.77,.16,steel)
    m.pane(f,r+.44,1.84,1.78,1.25,1)
    m.b(f,r+1.15,3.21,4.66,.25,2.58,iron)
    m.sign(ab?'Godsmottagning':'Kontor',f,r+2.53,3.27,4.32,.81,0,ab?'#125b50':'#263442')
   }
  }
  bays(-793,-1586,-.742,7);bays(498,215,.725,7)
  for(let i of [-1,1]){
   let m=frame(596,217,.724)
   m.b(i*4,0,10.02,.62,.76,15.37,steel)
   m.b(0,i*1.2,9.69,8.57,.39,.52,iron)
   m.b(0,i,7.85,.042,3.22,.042,ink)
   m.b(0,0,6.18,.5,.5,2.87,0xe68c2c)
  }
  // Ice cream terrace. Round tables with red, blue and white slatted chairs.
  function cafe(x,z,a,c){
   let m=frame(x,z,a)
   m.s(0,0,.81,1.14,.083,1.14,cream);m.b(0,0,.39,.11,.82,.11,cream)
   m.b(0,0,.074,.72,.07,.63,cream)
   for(let j of [-1,1]){
    let col=c?0xbd4133:j<0?0x305b74:cream
    m.b(0,j*.88,.49,.5,.068,.51,col)
    for(let k of [-1,1]){
     m.b(k*.21,j*1.08,.51,.041,1.03,.041,col)
     m.b(k*.21,j*.68,.23,.041,.5,.041,col)
    }
    for(let h of [.84,.98])m.b(0,j*1.09,h,.51,.096,.043,col)
   }
  }
  {
   let m=frame(127.36,-214.68,1.7375)
   for(let f of [-4,0,4])cafe(...m.pos(f,8),1.81,f===0)
   for(let k of [-1,1])pots(m,k*4.86,6.03)
   for(let f=-4;f<=4;f+=2){
    m.b(f,5.48,1.31,1.78,.16,.71,cream)
    for(let j of [-1,0,1])m.s(f+.46*j,5.49,1.41,.4,.16,.51,[0xefa488,0xf3daa3,0x966048][j+1])
   }
   m.sign('GLASS',-4,6.04,1.94,1.23,.51,0,'#bf3044')
   for(let f=-5;f<=5;f+=2){
    let [u,v]=m.pos(f,10.38)
    beam(u,v,1.7375,0,0,.49,.1,1.15,.1,timber)
    if(f<5){
     beam(u,v,1.7375,1,0,1,2.1,.084,.093,timber)
     for(let j of [-1,1])frame(u,v,1.7375).b(1,0,.54,2.19,.07,.068,timber,0,j*.41)
    }
   }
  }
  // (Williams gamla padelbana låg här. Borttagen: Kevins bana vid vattnet är den riktiga.)
  {
   let p=frame(48,-243,-.365)
   for(let j of [-1,1]){
    for(let h of [.48,.93,1.26])p.b(5.34*j,-1.34,h,.079,.065,5.72,steel)
    for(let r of [-3,-1.5,0,1.5])p.b(5.34*j,r,.16,.14,2.35,.14,steel)
    for(let k of [-1,1])p.b(j*4.55+k*.24,-3.7,.45,.12,.55,.16,iron)
    p.b(j*4.55,-3.7,.73,.92,.17,.22,iron)
   }
   for(let j=0;j<12;j++){
    let q=j*Math.PI/6
    p.b(3.9+.38*Math.cos(q),-4.09,.86+.38*Math.sin(q),.24,.13,.15,j%3?0xef4825:cream,0,q+Math.PI/2)
   }
   let m=frame(-31.55,-299,1.211)
   for(let k of [-1,1]){
    for(let j of [-1,1]){
     m.b(k*25,j*6.28,-2.36,5.3,3,1.26,0x85857f)
     m.b(k*26,j*6.28,-1.45,.49,1.27,1.35,0xf2bc3a)
     for(let i=0;i<5;i++)m.b(k*(2+i*4.8),j*6.31,1.15,.37,.11,.13,0xffdd85)
    }
    for(let r of [8.44,13.21])for(let f=0;f<=4;f++){
     m.b(k*f*6.25,r,f%2?6.26:.81,.72,.62,.44,0x546977)
    }
    for(let f of [39,59,80]){
     let [u,v]=m.pos(k*f,-7.76)
     lamp(u,v,1.211,-1)
    }
   }
  }
  // Roof vents, services and ground-level doors along Södra Kvicksundsvägen.
  for(let [x,z,w,d,a,type] of D.houses.filter(o=>!o.hem)){
   if(![11,20,21,40].includes(type))continue
   if(type===11){w=15;d=14;a=-.48}
   let m=frame(x,z,a,H(x,z)+(type===11?D.junLift:0)),top=type===11?6.54:type===20?4.12:type===21?6.42:6.1
   // William 0.97: den hemliga röda knappen på baksidan av Papa Jun återställer bilar och NPC:er för alla i rummet
   if(type===11&&!globalThis.KVresetSpot){const [bx,bz]=point(x,z,a,8.6,3.2),gy=H(bx,bz)
    box(bx,gy+.55,bz,.14,1.1,.14,0x7a7f84,-a);box(bx,gy+1.12,bz,.42,.26,.42,0x2a2d31,-a);box(bx,gy+1.27,bz,.26,.09,.26,0xe0141e,-a)
    const cv=document.createElement('canvas');cv.width=256;cv.height=96;const c=cv.getContext('2d');c.fillStyle='#e0141e';c.fillRect(0,0,256,96);c.fillStyle='#fff';c.font='bold 30px Arial';c.textAlign='center';c.fillText('RESET',128,40);c.font='bold 19px Arial';c.fillText('NPC:er och bilar',128,74)
    const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const sg=new T.Mesh(new T.PlaneGeometry(.6,.225),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}));sg.position.set(bx,gy+1.62,bz);sg.rotation.y=-a+Math.PI/2;scene.add(sg)
    globalThis.KVresetSpot=[bx,bz]}
   for(let k of [-1,1]){
    for(let j of [-1,1])m.b(k*(w/2-.23),j*(d/2+.11),top/2,.095,top+.11,.11,steel)
    if(type===20||type===21){
     m.b(k*w*.29,0,top+.58,1.96,.81,1.48,iron)
     m.b(k*w*.29,0,top+1.01,2.13,.14,1.68,steel)
     for(let i=0;i<4;i++)m.b(k*w*.29,-.76,top+.41+i*.14,1.73,.056,.046,steel)
    }
   }
   if(type===40){
    let r=d/2+.24
    m.b(-6,r,1.46,2.28,2.85,.21,ivory)
    m.b(-6,r+.12,1.4,1.93,2.62,.12,0x405661)
    m.b(-6,r+.21,1.77,1.62,1.3,.09,0x7d969c)
    m.b(-6,r+.25,1.34,.073,2.51,.12,ivory)
    m.b(-6,r+1.1,2.95,3.54,.18,2.62,0x4d5657)
    for(let k of [-1,1])m.b(-6+k*1.52,r+1.96,1.26,.14,3.44,.14,ivory)
    m.b(-6,r+.99,-.48,3.48,1.22,2.53,0x8e8d85)
   }
   if(type===11){
    // Gilliniels 0.50: Rampen ansluter mitt för entrédörren.
    const junY=H(x,z)+D.junLift
    let front=frame(...m.pos(-7.59,0),a+Math.PI/2,junY)
    for(let f of [-4.84,3.28,5.51])for(let h of [1.73,4.87])front.pane(f,.13,h,1.71,1.73,1)
    front.b(-1.3,.12,1.47,2.46,2.77,.25,cream)
    front.b(-1.3,.29,1.43,2.22,2.49,.12,steel)
    for(let k of [-1,1])front.b(-1.3+k*.54,.38,1.76,.85,1.41,.11,0x73949c)
    // Gilliniels 0.48: Papa Jun mäts längs fasaden och ut mot räcket.
    const trim=0xfffaeb, charcoal=0x323234
    front.b(0,1.76,.085,14.95,.16,3.54,0xad9480)
    for(let i=0;i<30;i++)front.b(i*.5-7.25,1.8,.169,.018,.012,3.42,0x806c60)
    function railing(f,r,n,angle){
     const rail=frame(...front.pos(f,r),a+Math.PI/2+angle,junY)
     for(let h of [.31,1.03,1.34])rail.b(0,0,h,n,.096,.14,trim)
     for(let i=1;i<n/.18;i++)rail.b(-n/2+i*.18,0,.66,.097,.71,.065,trim)
     for(let i=0;i<=3;i++){
      let u=n*(i/3-.5)
      rail.b(u,0,.81,.15,1.32,.15,trim)
      rail.b(u,0,1.49,.21,.08,.2,trim)
     }
    }
    railing(-5.18,3.47,4.52,0);railing(3.88,3.47,7.14,0)
    railing(7.4,1.8,3.32,Math.PI/2)
    for(let f of [1.92,5.24]){
     // Gilliniels 0.48: Bord och stolar placeras relativt parasollet.
     const table=frame(...front.pos(f,1.85),a+Math.PI/2,junY+.17)
     table.b(0,0,.39,.13,.78,.13,charcoal)
     table.b(0,0,.79,1.18,.1,1.08,trim)
     for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
      if((i+j)%2===0)table.b(i*.234,j*.214,.846,.233,.014,.213,0xae3835)
     for(let s of [-1,1]){
      table.b(s*.86,0,.26,.45,.5,.5,charcoal)
      table.b(s*1.07,0,.71,.09,.63,.52,charcoal)
     }
     table.b(0,0,1.28,.052,2.56,.052,steel)
     let [u,v]=front.pos(f,1.85)
     obj(cone,u,junY+2.79,v,3.24,.58,3.24,0x837f78,-a)
     table.s(0,0,2.93,.24,.1,.24,cream)
    }
    for(let f of [-6.9,-3.33,.75,3.44,6.81]){
     front.b(f,3.16,.45,.56,.58,.5,0x834b36)
     front.s(f,3.16,.97,.79,1.01,.71,0x466433)
    }
    for(let f of [-2.84,.26]){
     front.b(f,.37,2.31,.23,.47,.21,iron)
     front.b(f,.43,2.31,.16,.31,.23,0xffdc92)
    }
    front.sign('MENY',.61,.14,1.65,.91,1.21,0,'#1c3343')
   }
   if(type===20){
    for(let k of [4.6,10.66])pots(m,k,-7.29)
   }
   if(type===21){
    for(let f of [-13.76,-7.16,8.83,12.32])m.b(f,-4.49,2.48,.21,.16,.41,0xffe6ba)
    m.b(10.49,-4.5,1.14,.42,.061,.16,iron)
   }
  }
  flush()
 }

 // Backastigen. The main roof runs a few degrees north of east.
 {
  const x=-467.1,z=-1381.9,a=-.148,y=H(x,z),{b,s,pane,gable,sign,pos}=frame(x,z,a,y)
  const wall=0xe6debf,shade=0xc5b99c,tile=0xbb5333
  b(0,0,-.51,13.43,2.05,7.47,0x817e73);b(0,0,2.22,13.3,3.54,7.36,wall)
  gable(13.3,7.36,3.98,2.95,wall,tile,true)
  b(2.15,.22,6.91,.73,1.72,.79,0x853426);b(2.15,.22,7.82,.9,.16,.95,ink)
  for(let k of [-1,1]){
   for(let j=-6.54;j<=6.63;j+=.245)b(j,3.705*k,2.19,.034,3.42,.051,shade)
   for(let f of [-6.6,6.6]){b(f,3.73*k,2.23,.19,3.62,.17,ivory);b(f-.19,3.9*k,2.08,.085,3.75,.093,iron)}
   for(let j of [-2,2]){b(6.7*k,j,2.12,.14,1.82,1.34,ivory);b(6.79*k,j,2.12,.07,1.6,1.16,blue);b(6.84*k,j,2.12,.05,1.63,.064,ivory);b(6.84*k,j,2.36,.05,.062,1.16,ivory)}
   b(6.7*k,0,4.92,.17,1.34,1.3,ivory);b(6.8*k,0,4.92,.07,1.16,1.14,blue);b(6.85*k,0,4.92,.05,1.2,.06,ivory)
  }
  for(let f of [-5.13,-2.61,.34,4.71])pane(f,3.76,2.13,1.48,1.89,1)
  for(let f of [-5.2,-3.22,5.69])pane(f,-3.76,2.22,1.29,1.71,-1)
  b(2.53,3.78,1.79,1.56,2.68,.22,ivory);pane(2.53,3.94,1.98,1.34,2.07,1)
  b(1.11,-4.43,1.95,6.49,3.89,2.38,wall);b(1.11,-4.52,4.32,7.2,.2,3.73,0x9e442e,-.34)
  for(let f of [-1.17,3.36])pane(f,-5.65,2.05,1.31,1.7,-1)
  b(1.04,-5.68,1.7,1.48,2.65,.18,ivory);b(1.04,-5.79,1.7,1.29,2.52,.11,0x355954)
  b(1.04,-5.87,2.27,.84,.83,.09,0x94b0ac);sign('4',2.22,-5.83,2.49,.38,.38,2,'#183440','#ffffff')
  for(let j=0;j<3;j++)b(1,-6.02-j*.34,.07-j*.086,2.7,.85-j*.172,.79,0xaba598)
  b(7.59,0,1.56,1.94,3.16,7.31,ivory);b(7.62,0,3.33,2.29,.21,7.53,iron,0,-.12)
  for(let j=-3;j<=3;j++)b(8.61,j,1.92,.12,2.21,.88,0x73949e)
  // William 0.263: poolen är öppen (täcket är borta) och däcket går att gå på (golv i fest.js). Festen finns i fest.js.
  let deck=.53
  for(const [f,r,w,d] of [[.57,12.58,1.56,18.05],[7.53,12.58,1.56,18.05],[4.05,6.84,5.4,6.57],[4.05,20.54,5.4,2.13]])b(f,r,deck-.58,w,1.11,d,0x9d7753)
  for(let j=0;j<76;j++){
   let r=3.68+j*.236,part=(r>=10.18&&r<=19.39)
   if(part)for(let k of [-1,1])b(4.05+3.46*k,r,deck,1.54,.085,.23,j%3?0xd4b68c:0xd9bf9f)
   else b(4.05,r,deck,8.48,.085,.23,j%3?0xd4b68c:0xd9bf9f)
  }
  b(4.05,14.8,.28,5.4,.15,9.34,0x35bfe0);for(let j=0;j<3;j++)b(4.05,12+j*2.8,.352,4.6,.012,.1,0x8fe4f6)
  for(let k of [-1,1]){b(4.05+k*2.62,14.8,.44,.16,.3,9.34,0xf4f7f4);b(4.05,14.8+k*4.59,.44,5.4,.3,.16,0xf4f7f4);b(2.4+k*1.17,7.26,.79,1.01,.28,2.4,ivory);b(2.4+k*1.17,6.38,1.1,1,.12,.94,ivory,.52)}
  for(let j=0;j<2;j++)b(-.21-.55+j*.4,12.58,-.02+j*.2,.42,.36,18.05,0xb08a60)
  for(let k of [-.25,.25]){b(4.05+k,10.2,.85,.05,.7,.05,0xc9d0d4);b(4.05+k,10.35,1.18,.05,.05,.35,0xc9d0d4)}
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){const [u,v]=pos(-7.9+i,7.9+j);b(-7.9+i,7.9+j,H(u,v)-y,1,.05,1,0x24272c)}   // under dansgolvet, så att gräset inte växer där
  for(let i=0;i<=20;i++)b(-10+i*.49,20.33,1.15,.11,2.57,.14,0x56493c)
  for(let j=0;j<3;j++)b(-5.1,20.33,.5+j*.75,10,.11,.14,0x7d664a)
  for(let j=0;j<4;j++)s(-6.8+1.67*j,4.54,.54,1.65,1.2,1.54,j%2?0x759355:0x487340)
 }
 for(let [x,z,w,d,a,type] of D.houses){
  if(type<31||type>35)continue
  let {b,s,pane,sign,gable}=frame(x,z,a),garage=type===31,beach=type>=34,wall=garage?0xe4e1d3:beach?0x9e4532:0x815341,h=garage?3.5:2.73
  b(0,0,-.47,w+.05,1.36,d+.05,0x777369);b(0,0,h/2,w,h,d,wall)
  gable(w,d,h,garage?1.77:1.04,wall,garage?0x484441:beach?0x343d46:0x504843)
  if(garage){
   b(-w/2-.09,0,1.59,.19,3.14,5.65,0x616362);b(-w/2-.21,0,1.59,.08,3.06,5.41,ivory)
   for(let i=1;i<=9;i++)b(-w/2-.26,0,.31*i,.026,.034,5.39,0xbfbeb6)
   s(-w/2-.16,0,3.92,.23,.87,1.09,ivory);s(-w/2-.27,0,3.92,.18,.64,.89,ink)
   b(-w/2-.36,0,3.7,.12,.42,1.25,wall)
   for(let i=-1;i<=1;i++)pane(i*3.1,-d/2-.09,1.87,1.19,1.16,-1)
   for(let i=-4;i<=4;i++)for(let k of [-1,1])b(i*.99,k*1.57,4.52,.93,.1,3.26,0x273344,k*.5)
  }else{
   b(0,d/2+.06,1.19,1.19,2.41,.2,ivory)
   if(beach){
    sign(type===34?'KIOSK  •  WC':'WC',0,d/2+.41,2.53,type===34?3.68:1.37,.64,0)
    if(type===34)pane(-1.75,d/2+.13,1.67,1.89,1.14,1)
   }
  }
 }
 hedge(-483,-1405,-481,-1392,2.14,1.45);hedge(-482,-1406,-463,-1411,2.38,1.5)
 hedge(-454,-1379,-452,-1359,2,1.28);hedge(-489,-1377,-483,-1363,1.38,1.44)
 for(let [i,p]of [[-477,-1409,11],[-471,-1402,9],[-481,-1394,7],[-481,-1383,6],[-462,-1392,7.6],[-451,-1408,7],[-448,-1382,9],[-477,-1369,6.3],[-483,-1366,8],[-476,-1350,8],[-489,-1375,8],[-491,-1360,10],[-448,-1370,8]].entries())tree(...p,i%3)
 // Tegelviken: brick wings, gym hall, entry roofs and schoolyard.
 for(let [i,[x,z,w,d,a,h,rise]] of D.wings.entries()){
  if(D.skola&&i>2&&i<14)continue   // Oskar 0.244: tegelvikenskola.js
  let {b,pane,gable,sign}=frame(x,z,a),wall=i===14?0x775241:0xb76d50
  b(0,0,-.55,w+.09,2.1,d+.08,0x848382);if(i!==2)b(0,0,h/2+.11,w,h-.2,d,wall)
  if(i===0){   // Andersson 0.59: förut även längorna 3 och 4, men fotona visar tegel ända upp där
    b(0,0,(h+2.86)/2,w+.08,h-2.86,d+.09,0x30363b)
    for(let k of [-1,1])for(let f=-w/2+.24;f<w/2;f+=1.26)b(f,k*(d/2+.06),(h+2.86)/2,.046,h-2.86,.046,0x46494a)
   }
  if(i===2){
   // Andersson 0.59: entréhuset efter Anderssons foto (dec 2026). Mot norr en hög del med pulpettak som stiger mot söder,
   // mot söder en låg entrédel med platt tak. Entrén, skärmtaket och fönstren på västra gaveln byggs i platser.js (tegelviken).
   const N=-d/2,M=1.1,S=d/2,lo=3.9,hi=6.6,ent=3.3,trim=0x5c6166,pitch=Math.atan2(hi-lo,M-N),len=Math.hypot(M-N,hi-lo)
   b(0,(N+M)/2,lo/2+.11,w,lo-.2,M-N,wall)
   for(let j=0;j<24;j++){const r0=N+(M-N)*(j+.5)/24;b(0,(r0+M)/2,lo+(hi-lo)*(j+.5)/24,w,(hi-lo)/24+.02,M-r0,wall)}
   b(0,(N+M)/2,(lo+hi)/2+.15,w+.6,.2,len+.45,0xb95532,-pitch)
   for(let k of [-1,1])b(k*(w/2+.31),(N+M)/2,(lo+hi)/2+.08,.1,.48,len+.47,trim,-pitch)
   b(0,N-.25,lo-.08,w+.62,.15,.15,trim);b(0,M+.14,hi+.12,w+.62,.26,.14,trim)
   b(0,(M+S)/2,ent/2+.11,w,ent-.2,S-M,wall);b(0,(M+S)/2,ent+.08,w+.4,.18,S-M+.35,0x3a3f44);b(0,S+.2,ent+.02,w+.42,.22,.06,trim)
   // ventilationshuven på taken (svarta med galler, som på fotot)
   for(const [f,r,y,W,L,Dd] of [[w/4,-1.2,lo+(hi-lo)*(-1.2-N)/(M-N),1.8,2.5,1.6],[-w*.12,3.3,ent,2.4,1.5,1.7]]){
    b(f,r,y+L/2-.1,W,L,Dd,ink);b(f,r,y+L-.02,W+.18,.12,Dd+.18,iron)
    for(let t=0;t<5;t++)for(const q of [-1,1])b(f,r+q*(Dd/2+.02),y+L*.35+t*L*.11,W-.24,.05,.04,0x59636a)
   }
  }else gable(w,d,h,rise,i===0?0x30363b:wall,i===14?ink:0xb95532)
  for(let k of [-1,1]){
   let n=Math.floor(w/4.55)
   for(let j=0;j<n;j++){
    let f=(j+.5-n/2)*w/n
    if(i===3&&k===1&&Math.abs(f)<5)continue
    pane(f,k*(d/2+.07),i===0?5.4:i===2&&k>0?1.95:2.33,i===0?2.45:2.02,i===0?1.37:i===2&&k>0?1.5:1.88,k,0xe9e9d8)
   }
   {const hh=i===2?(k<0?3.9:3.3):h;for(let f of [-w/2+.33,w/2-.33])b(f,k*(d/2+.14),hh*.5,.135,hh,.16,iron)}
  }
  if(i===3||i===4||i===5||i===0||i===7||i===10){
   for(let j of [-1,1]){
    b(j*w*.29,-1.62,h+rise-.23,1.97,3.38,1.81,ink)
    b(j*w*.29,-1.62,h+rise+1.49,2.1,.19,2,iron)
    for(let t=0;t<6;t++)for(const q of [-1,1])b(j*w*.29,-1.62+q*.93,h+rise+.35+t*.17,1.7,.055,.04,0x59636a)   // Andersson 0.59: galler som på fotona
   }
   b(0,0,h+rise+.48,w*.36,1.24,2.52,0x46525a)
   b(0,0,h+rise+1.08,w*.36+.41,.18,2.71,0x252f35)
   for(let j=-2;j<=2;j++)b(j*w*.066,1.28,h+rise+.55,w*.05,.65,.1,0x708896)
  }
  if(i===3||i===0||i===4){
   let k=i===0?-1:1
   b(0,k*(d/2+.12),1.78,5.63,3.52,.38,ink)
   for(let j of [-1.76,0,1.76])pane(j,k*(d/2+.35),1.77,1.66,3.19,k)
   b(0,k*(d/2+1.54),3.57,8.35,.27,3.92,0x313d44)
   for(let j of [-3.6,3.6])b(j,k*(d/2+3.26),1.58,.2,4.15,.22,0x765633)
   sign(i===0?'TEGELVIKEN  •  IDROTT':'TEGELVIKEN',0,k*(d/2+3.61),3.7,7.88,1,k>0?0:2,'#272e33','#f8c46b')
  }
  // Andersson 0.59: den blå porten och skylten TEGELVIKEN på entréhusets gavel är borttagna. Där sitter nu entrén från fotot (platser.js).
 }
 notice(941,170,1.34,'Tegelviken',5.28)
 // Kevin 0.75: fem träd stod på vägen eller i vägkanten (Sundbyviksvägen och Ringvägen) och är flyttade ut på gräset, 6,8 m från vägens mitt
 for(let p of [[920,212.3],[951,229],[963,189],[982,244],[1010,260],[1061,257],[1095,262],[962,273],[905,270],[884,271],[887.6,166.4],[904.9,159.7],[920.4,155.2],[939.4,152.4]])tree(...p,7.8,1)
 for(let p of [[954,231,-.21],[978,249,-.15],[1010,253,0],[934,255,1.9]])bench(...p)
 {
  let {b}=frame(897,304,.78)
  for(let k of [-1,1]){
   b(k*14,0,.063,.14,.035,15,ivory);b(0,k*7.5,.063,28,.035,.15,ivory)
   b(k*14.8,0,1.85,.16,3.8,.16,iron);b(k*14,0,3.25,.12,1,1.86,ivory);b(k*13.66,0,3,.59,.08,.56,0xc65826)
  }
  b(0,0,.064,.13,.04,15,ivory)
 }
 for(let [x,z]of [[968,255],[975,255],[982,255]]){
  let {b}=frame(x,z,.15)
  for(let k of [-1,1]){b(k*1.6,0,1.13,.14,2.58,.14,0xc34229);b(k*.68,0,1.55,.055,1.64,.06,iron)}
  b(0,0,2.38,3.61,.14,.15,0xc34229);b(0,0,.75,1.51,.1,.4,ink)
 }
 // Timber piers with a graded shore connection and ladder rails.
 function jetty(p,width){
  let y0=H(...p[0])+.13,yn=H(...p.at(-1))+.13
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i],a=Math.atan2(v-z,u-x),l=Math.hypot(u-x,v-z),n=Math.ceil(l/.43)
   function level(s){return .54+(i===1?Math.max(0,1-s/8)*(y0-.54):0)+(i===p.length-1?Math.max(0,1-(l-s)/8)*(yn-.54):0)}
   let {b}=frame(x,z,a,0)
   for(let j=0;j<n;j++){
    let d=l/n,t=d*(j+.5)
    b(t,0,level(t),d-.006,.19,width,j%4?0xbb9b73:0xc9a882,0,Math.atan2(level(t+d/2)-level(t-d/2),d))
   }
   for(let k of [-1,1])for(let s=1;s<l;s+=4)b(s,k*(width*.5-.16),.14,.18,level(s)*2+.22,.18,0x50493d)
   if(i===2)for(let k of [-1,1]){
    let f=l*.5+k*.37
    for(let r of [-width*.5-.12,-width*.5+.32])b(f,r,.76,.072,1.37,.072,0xbec9c8)
    b(f,-width*.5+.1,1.45,.077,.079,.52,0xbec9c8)
   }
  }
 }
 jetty(D.pier,1.92)
 jetty([[-605,-174],[-617,-174],[-617,-167],[-605,-167]],1.54)
 for(let [x,z,u,v] of [[-1574,-2121,-1546,-2106],[-620,-177,-620,-164]]){
  for(let i=0;i<=12;i++){
   let f=i/12
   obj(ball,x+(u-x)*f,.12,z+(v-z)*f,.52,.46,.52,i%2?ivory:0xe65924)
  }
 }
 for(let [x,z,a] of [[-1569,-2157,.53],[-1546,-2145,.52],[-1550,-2147,.57],[-1524,-2130,.68],[-598,-171,1.33],[-589,-176,1.3]]){
  let {b}=frame(x,z,a)
  b(0,0,.074,1.71,.072,.84,x%2?0x55a19d:0xdf7451)
  for(let f of [-.68,.68])b(f,0,.118,.098,.03,.845,ivory)
 }
 for(let i=0;i<8;i++){
  let a=i*1.81
  obj(ball,-613+Math.cos(a)*4,.16,-185+Math.sin(a)*3,6,2.79,4.5,i%2?0x847e76:0x9b9082)
 }
 notice(-579,-177,-1.31,'Pottskärs badplats',5.44)
 notice(-1548,-2166,-.84,'Sanda badplats',5.18)
 bench(-592,-184,0,true);bench(-600,-166,Math.PI);bench(-1562,-2167,.43);bench(-1533,-2142,.56)
 for(let [x,z] of [[-594,-186],[-1555,-2160]]){
  let {b,s}=frame(x,z,.26)
  b(0,0,.5,.18,1,.18,ink);s(0,.01,1,1.3,.6,1.23,0x333537)
  for(let j=-3;j<=3;j++)b(j*.138,0,1.24,.048,.045,.93,iron)
 }
 for(let [x,z,a]of [[-603,-176,1.4],[-1556,-2151,-2.62]]){
  let {b,s}=frame(x,z,a);b(0,0,1.25,.097,2.52,.097,iron)
  for(let j=0;j<20;j++){let t=j*Math.PI/10;s(.47*Math.cos(t),.13,1.71+.47*Math.sin(t),.23,.23,.22,j%5===0?ivory:0xf05e25)}
 }
 for(let p of [[-605,-184],[-598,-191],[-580,-185],[-577,-166],[-593,-160],[-604,-160],[-1573,-2170],[-1578,-2163],[-1559,-2176]])tree(...p,8.92)
 // Berths are shared with collision geometry so the driving aisles stay clear.
 for(let [j,[x,z,a]] of D.berths.entries()){
  let {b,s}=frame(x,z,a),color=[0x235276,0x8c322a,0x315055,0x202c44][j%4]
  b(0,0,.43,6.22,.16,1.54,iron)
  for(let k of [-1,1]){
   b(1,k*.88,.33,.68,.67,.24,ink);b(1,k*1.01,.33,.33,.33,.09,0xb7bdbe)
   b(0,k*1.83,.082,7.62,.064,.11,0xece9d3)
  }
  b(.5,0,.92,5.19,.88,2.26,ivory);s(-1.65,0,1.14,3.51,1.18,2.57,ivory)
  b(.55,0,1.32,5.34,.27,2.47,color);b(.4,0,1.54,5.52,.15,2.5,ivory)
  b(.46,0,1.67,4.43,.17,2.06,0x877b69)
  b(-.56,0,2.06,1.23,.84,1.86,blue,0,.23)
  if(j%3){b(.1,0,2.17,1.32,1,1.93,blue);b(.02,0,2.77,2.43,.15,2.1,ivory)}
  b(3.21,0,1.18,.53,1.04,.62,ink)
 }
 flush()
}

for(let o of D.houses)if(o[5]>=20&&o[5]<30&&!o.bilhall)premises(...o)   // William 0.229: bilhall.js
premises(-225.9,-1370.68,11.66,8.03,-.1364,25)
{
 // Water court, floating landing and small rental boats
 const a=.03,x=155.8,z=-216.9,y=Math.max(...[[-10.7,-5.7],[10.7,-5.7],[-10.7,5.7],[10.7,5.7],[0,0]].map(([f,r])=>H(...point(155.8,-216.9,.03,f,r))))+.12;globalThis.KVPADEL={x,z,a,y:y+.13}   // William 0.253: tennis.js
 function stage(f,r,h,w,d,l,c){let [u,v]=point(x,z,a,f,r);box(u,y+h,v,w,d,l,c,-a)}
 stage(0,0,-2.5,21.4,5,11.4,0x8f8c86);stage(0,0,.06,20,.14,10,0x2d819d)
 for(let s of [-1,1]){
  stage(s*6.92,0,.15,.07,.03,10,0xfaf8eb);stage(0,s*4.91,.15,20,.03,.07,0xfaf8eb)
  for(let j=-10;j<=10;j+=2)stage(j,5*s,1.66,.08,3.33,.08,0x16333d)
  for(let j=1;j<=4;j++)stage(0,5*s,j*.82,20,.05,.06,0x193a45)
  for(let j=-5;j<=5;j+=2)stage(10*s,j,1.66,.08,3.33,.08,0x153845)
  stage(10*s,0,3.31,.1,.1,10,0x16323f)
 }
 stage(0,0,.158,14,.024,.08,0xf9fcf8);stage(0,0,.61,.09,.92,10,0x193443);stage(0,0,1.08,.12,.08,10,0xffffff)
 let [u,v]=point(x,z,a,0,5.15)
 label('KVICKSUND PADEL',u,y+2.38,v,-a,6.32,.82,'#112841','#fffdfa')
}
{
 let a=.173
 for(let j=0;j<20;j++){
  let [u,v]=point(142,-222,a,0,-j*1.14)
  box(u,Math.max(.49,H(142,-222)-j*.21)-.09,v,2.4,.29,1.17,0xb88a59,-a,.18)
 }
 box(146,.38,-243,16,.32,2.36,0xb38a5a,-a)
 for(let s of [-1,1])box(137,H(137,-223)+.99,-223+2*s,.12,2.76,.12,0x473b30)
 label('VÅG BÅTUTHYRNING',136.88,H(137,-223)+2.22,-223,-Math.PI/2,5.88,1.01,'#124761','#fbecce')
 label('VÅG BÅTUTHYRNING',137.12,H(137,-223)+2.22,-223,Math.PI/2,5.88,1.01,'#124761','#fbecce')
}

// Named landmarks use hand-built silhouettes with an entrance on the street side.
for(let o of D.houses){
 let [x,z,w,d,a,type]=o
 if(type>=20||type!==1&&type<10)continue
 if(o.gone)continue   // Isak 1.35: byggd på nytt i platser.js / tumbo.js (Tumbo kyrka)
 if(type===11){a=-.48;w=15;d=14}
 if(type===12)continue   // Grillen: byggs i platser.js (grillen) så att man kan gå in
 let y=H(x,z)+(type===11?D.junLift:0)
 function block(f,r,h,W,L,B,c,rot=0){
  let [u,v]=point(x,z,a,f,r)
  box(u,y+h,v,W,L,B,c,-a,rot)
 }
 function textboard(t,f,r,h,W,L,bg,fg,s=1){
  let [u,v]=point(x,z,a,f,r)
  let m=label(t,u,h+y,v,(s<0?Math.PI:0)-a,W,L,bg,fg)
  m.userData.roadSign={a:a-s*Math.PI/2,w:W,h:L};return m
 }
 function roof(height,rise,c,wall){
  for(let s of [-1,1])block(0,s*d/4,height+rise/2,w+.62,.31,Math.hypot(d/2,rise)+.58,c,s*Math.atan2(rise,d/2))
  for(let i=0;i<8;i++)block(0,0,height+rise*(i+.48)/8,w,rise/8+.04,d*(1-(i+1)/8)+.15,wall)
 }
 function windows(height,zside,number){
  for(let i=0;i<number;i++){
   let f=(i-(number-1)/2)*(w/(number+1))
   block(f,zside*(d/2+.03),height,1.71,1.94,.16,0xfffcf2)
   block(f,zside*(d/2+.12),height,1.48,1.71,.1,0x325263)
   block(f,zside*(d/2+.19),height,.065,1.71,.05,0xf6f2e6)
  }
 }
 // William 0.163: sockeln och väggen har ett hål där garaget är (icagarage.js)
 const runt=(h,l,c,e)=>{const {f0,f1,r0}=RUM,W=w/2+e,R=d/2+e;block((f0-W)/2,R/2,h,f0+W,l,R,c);block((f1+W)/2,R/2,h,W-f1,l,R,c);block((f0+f1)/2,r0/2,h,f1-f0,l,r0,c)}
 if(type===1){runt(-.7,2,0x736e67,.06);block(0,-d/4-.03,-.7,w+.12,2,d/2+.06,0x736e67)}else block(0,0,-.7,w+.12,2,d+.12,0x736e67)
 if(type===1){
  // Isak 1.29: här ritas bara de gula väggarna med öppningen för entrén. Tak, skärmtak, skyltar och allt runt om finns i
  // icaUte(D) i platser.js, och insidan i ica(D). Huset är ihåligt framtill (Isak 0.54).
  const YEL=0xe3b866,E0=-5.3,E1=-1.1
  runt(1.8,3.6,YEL,0)
  for(let s of [-1,1])block(s*(w/2-.15),-d/4,1.8,.3,3.6,d/2,YEL)
  block((-w/2+E0)/2,-d/2+.15,1.8,E0+w/2,3.6,.3,YEL);block((E1+w/2)/2,-d/2+.15,1.8,w/2-E1,3.6,.3,YEL)
  block((E0+E1)/2,-d/2+.15,3.25,E1-E0,.7,.3,YEL)
  for(let k=-w/2+.4;k<w/2-.2;k+=.42)for(let s of [-1,1])if(s>0?k<RUM.f0-.1||k>RUM.f1+.1:k<-9.4||k>-.8)block(k,s*(d/2+.02),1.78,.05,3.46,.05,0xc99c4f)
  for(let k=-d/2+.4;k<d/2-.2;k+=.42)for(let s of [-1,1]){let [u,v]=point(x,z,a,s*(w/2+.02),k);box(u,y+1.78,v,.05,3.46,.05,0xc99c4f,-a)}
  // Kevin 0.64: busskuren som stod mitt på parkeringen är flyttad till Södra Kvicksundsvägen (busStops i platser.js)
 }else if(type===11){
  block(0,0,1.65,w,3.3,d,0xf4eee1);block(0,0,4.92,w,3.26,d,0xac4936)
  roof(6.54,3.1,0x313d45,0xa44130)
  windows(1.67,-1,5);windows(4.9,-1,4)
  block(-1,-1.3,3.22,w+5,.3,d+4.4,0xfaf6e7)
  // Gilliniels 0.48: Räckena följer balkongens ytterkant.
  for(let h of [3.47,4.14,4.39]){
   block(-1,-10.28,h,19.86,.095,.13,0xfffaeb)
   block(-10.87,-1.13,h,.13,.095,18.43,0xfffaeb)
  }
  for(let i=0;i<80;i++)block(-10.8+i*.247,-10.28,3.8,.087,.67,.075,0xfffaeb)
  for(let i=0;i<76;i++)block(-10.87,-10.28+i*.243,3.8,.075,.67,.087,0xfffaeb)
  for(let i=0;i<=6;i++){
   let f=-10.87+i*3.28
   block(f,-10.28,3.84,.15,1.3,.15,0xfffaeb)
   block(-10.87,-10.28+i*3.03,3.84,.15,1.3,.15,0xfffaeb)
   block(f,-10.28,1.61,.18,3.19,.18,0xfffaeb)
  }
  // Gilliniels 0.48: Uteserveringen och dess gångytor byggs ihop i platser.js.
  for(let f of [-6.4,0,6.4]){
   block(f,-8.72,.59,2.48,.2,.59,0x855536)
   block(f,-8.99,.98,2.48,.72,.11,0x79492c)
   for(let s of [-1,1])block(f+s*.95,-8.72,.38,.14,.46,.41,0x333837)
  }
  block(0,-7.95,2.74,14.9,.12,1.92,0x253d60,-.18)
  let m=textboard('PAPA  JUN',-11.14,-2,3.89,5,1.28,'#203570','#ffffff',-1);m.rotation.y=-Math.PI/2-a;m.userData.roadSign.a=a
  // Gilliniels 0.48: Panel, knutbrädor och entrétak.
  for(let i=-34;i<=34;i++)block(-7.52,i*.2,4.92,.057,3.16,.035,0x963c2e)
  for(let s of [-1,1]){
   block(-7.58,s*6.92,3.33,.17,6.44,.22,0xfffaeb)
   block(0,s*7.22,6.54,15.7,.24,.16,0xfffaeb)
  }
  block(0,0,9.67,15.7,.17,.24,0x252e34)
  block(3,1.6,9.19,1,2.5,.87,0x723e34)
  block(3,1.6,10.48,1.15,.18,1.02,0x373a3d)
  block(-8.18,-1.3,2.97,1.17,.12,3.15,0x293f5d)
  block(-8.76,-1.3,2.86,.07,.17,3.15,0x22334b)
  for(let i=0;i<9;i++){
   let f=-6.66+i*1.66
   block(f,-10.51,3.21,1.63,.18,.11,0xf5eddb)
   block(f,-10.55,3.03,.095,.2,.1,0x343c42)
   block(f,-10.55,2.88,.115,.14,.12,0xffda86)
  }
 }else if(type===13){
  block(0,0,3.65,w,7.3,d,0x463d3a);roof(7.31,2,0x30353b,0x53463f)
  for(let j=-22;j<=22;j+=7.3){
   block(j,d/2+.12,2.84,5.7,5.56,.18,0x7d8486)
   block(j,d/2+.27,3.4,5.42,.84,.12,0x293b45)
  }
  textboard('BÅT-SAM  VERKSTAD',-16,d/2+.35,6.42,12,1.54,'#ffffff','#114a7e')
 }else{
  block(0,0,3.7,w,7.4,d,0xf2e5c7);roof(7.41,5,0x304244,0xf1dfbd)
  for(let j=-5;j<13;j+=4)for(let s of [-1,1]){
   block(j,s*5.61,3.95,1.5,3.94,.17,0x304658)
   block(j,s*5.71,3.95,.09,3.94,.07,0xd3cec4)
  }
  block(-10.5,0,7,8,14,9,0xede0c5)
  for(let s of [-1,1])for(let f of [-12,-9])block(f,s*4.52,12,1.5,2.35,.14,0x222937)
  let [u,v]=point(x,z,a,-10.5,0)
  obj(cone,u,y+21,v,12,15,12,0x254749);block(-10.5,0,28.9,.18,3,.18,0xd5a64c);block(-10.5,0,29.24,1.6,.18,.18,0xd5a64c)
  for(let j of [-27,27])for(let f of [-25,-12,6,24]){
   let [u,v]=point(x,z,a,j,f)
   box(u,y+2.6,v,.7,5.8,.7,0x63533c);obj(ball,u,y+6,v,7,9,7,0x507135)
  }
  for(let j of [-35,35])block(j,0,.63,1.05,1.35,72,0x847f73)
  for(let k of [-1,1])block(19*k,-33,.6,30,1.29,1,0x817d72)
  for(let f of [-1.6,1.6])block(f,-31.85,.29,.15,2.2,.15,0x605443)
  textboard('Tumbo kyrka',0,-32,1.34,4.3,.78,'#142d4a','#fffbee',-1)
 }
}
// Layered outcrops and scrub along the west bank. Leave Lyckåsvägen clear.
for(let i=0;i<130;i++){
 let z=-613-i*1.94,p=D.roads[9][0],j=p.findIndex(v=>v[1]<z)
 let [x0,z0]=p[j-1],[x1,z1]=p[j],cx=x0+(x1-x0)*(z-z0)/(z1-z0)
 if(z>-677&&z< -630)continue
 let x=cx-10-rnd()*5,y=H(x,z)
 if(D.roads[43][0].some(([u,v])=>Math.hypot(u-x,v-z)<7.8))continue
 if(i%8<5)obj(ball,x,y-.56,z,4+rnd()*3,2.13+rnd()*2,4.7+rnd()*4,[0x948779,0x756e65,0x847b71][i%3],rnd(),rnd()*.45)
 let u=x-3-rnd()*4
 obj(ball,u,H(u,z)+.45,z,3.8,1+rnd()*3.5,4.5,i%2?0x637b36:0x416330)
}
flush()

const roadSigns=[],signMats=new Map(),humpMeshes=[]
let guppSkylt=false
function board(...q){const [x,z,,,kind]=q;KR.skylt(x,z,()=>tavla(...q),{gupp:guppSkylt,...(kind==='town'?{r:1.3}:{})})}   // William 0.218: skyltarna går sönder
function tavla(x,z,a,text,kind,y=2.2,id=-1){
 const speed=kind==='speed',warning=kind==='hump',street=kind==='street',key=kind+text
 // Isak 0.66: fyrkantiga skyltar (övergångsställe, parkering, busshållplats) och tilläggstavlan "Farthinder"
 const square=kind==='cross'||kind==='park'||kind==='bus',plaque=kind==='plaque',rund=kind==='keep'||kind==='yield'||kind==='gc'   // Isak 1.29: påbjuden körbana och väjningsplikt
 let w=rund?.8:square?.7:plaque?.95:speed?1.06:warning?1.25:street?Math.max(2.7,text.length*.188):4.4,h=rund?.8:square?.7:plaque?.3:speed?w:warning?1.16:street?.56:1.04
 if(!signMats.has(key)){
  let cv=document.createElement('canvas');cv.width=speed||warning||square||rund?256:768;cv.height=speed||warning||square||rund?256:160
  let c=cv.getContext('2d')
  if(rund){
   // Gilliniels 0.164: Gemensam gång- och cykelbana vid mynningen.
   if(kind==='gc'){
    c.fillStyle='#1464aa';c.strokeStyle='#fff';c.lineWidth=9
    c.beginPath();c.arc(128,128,120,0,7);c.fill();c.stroke()
    for(const x of [88,168]){c.beginPath();c.arc(x,169,25,0,7);c.stroke()}
    c.stroke(new Path2D('M88 169L112 134H150L128 169H88M128 169L105 122H94M168 169L144 119H158M128 60V83M108 78L128 67L148 78M114 104L128 83L142 104'))
    c.fillStyle='#fff';c.beginPath();c.arc(128,44,10,0,7);c.fill()
   }else if(kind==='keep'){c.fillStyle='#ffffff';c.beginPath();c.arc(128,128,126,0,7);c.fill();c.fillStyle='#1364a0';c.beginPath();c.arc(128,128,114,0,7);c.fill()
    c.translate(128,128);c.rotate(Math.PI/4);c.fillStyle='#ffffff';c.fillRect(-84,-15,110,30);c.beginPath();c.moveTo(92,0);c.lineTo(22,-52);c.lineTo(22,52);c.fill()}
   else{c.lineJoin='round';c.beginPath();c.moveTo(20,32);c.lineTo(236,32);c.lineTo(128,226);c.closePath();c.fillStyle='#ffdb36';c.strokeStyle='#d21b21';c.lineWidth=30;c.fill();c.stroke()}
  }else if(square){
   c.fillStyle=kind==='bus'?'#3f9a46':'#1364a0';c.fillRect(0,0,256,256);c.strokeStyle='#ffffff';c.lineWidth=10;c.strokeRect(8,8,240,240)
   c.fillStyle='#ffffff';c.textAlign='center'
   if(kind==='park'){c.font='bold 200px sans-serif';c.fillText('P',128,200)}
   else if(kind==='bus'){c.fillRect(48,70,160,96);c.fillStyle='#3f9a46';c.fillRect(62,84,58,34);c.fillRect(136,84,58,34);c.beginPath();c.arc(84,176,16,0,7);c.arc(172,176,16,0,7);c.fill();c.fillStyle='#ffffff';c.font='bold 44px sans-serif';c.fillText('BUSS',128,238)}
   else{
    c.beginPath();c.moveTo(128,34);c.lineTo(226,214);c.lineTo(30,214);c.closePath();c.fill()
    c.fillStyle='#12181c';c.beginPath();c.arc(132,98,13,0,7);c.fill();c.lineWidth=13;c.lineCap='round';c.strokeStyle='#12181c';c.beginPath()
    c.moveTo(128,118);c.lineTo(120,160);c.lineTo(100,196);c.moveTo(120,160);c.lineTo(148,196);c.moveTo(126,130);c.lineTo(104,150);c.moveTo(126,130);c.lineTo(152,146);c.stroke()
    c.fillStyle='#f2f2ea';for(let i=0;i<5;i++)c.fillRect(54+i*32,200,18,8)
   }
  }else if(plaque){
   c.fillStyle='#ffdb36';c.fillRect(0,0,768,160);c.strokeStyle='#12181c';c.lineWidth=8;c.strokeRect(8,8,752,144)
   c.fillStyle='#12181c';c.font='bold 104px sans-serif';c.textAlign='center';c.fillText(text||'Farthinder',384,116,700)
  }else if(speed){
   c.fillStyle='#cc1e20';c.beginPath();c.arc(128,128,127,0,Math.PI*2);c.fill()
   c.fillStyle='#ffdc33';c.beginPath();c.arc(128,128,100,0,Math.PI*2);c.fill()
   c.fillStyle='#131416';c.textAlign='center';c.font='bold 130px sans-serif';c.fillText(String(text),128,174,174)
  }else if(warning){
   c.lineJoin='round';c.beginPath();c.moveTo(128,18);c.lineTo(239,231);c.lineTo(17,231);c.closePath()
   c.fillStyle='#ffdb36';c.strokeStyle='#d21b21';c.lineWidth=24;c.fill();c.stroke()
   c.fillStyle='#12181c';c.beginPath();c.moveTo(60,191);c.bezierCurveTo(100,191,90,137,128,137);c.bezierCurveTo(166,137,156,191,196,191);c.lineTo(196,199);c.lineTo(60,199);c.fill()
  }else{
   c.fillStyle=street?'#f7f5ed':'#1364a0';c.fillRect(0,0,768,160);c.strokeStyle=c.fillStyle=street?'#152032':'#ffffff';c.lineWidth=7;c.strokeRect(8,8,752,144)
   c.font='bold 106px sans-serif';c.textAlign='center';c.fillText(text,384,117,702)
  }
  let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
  signMats.set(key,new T.MeshBasicMaterial({map:tx,alphaTest:.4}))
 }
 let baseY=roadHeight(D,id,x,z)
 function facePanel(angle,back){
  let mat=signMats.get(key)
  if(back){
   if(!signMats.has('back'+kind)){
    const src=mat.map.image,cv=document.createElement('canvas')
    cv.width=src.width;cv.height=src.height
    const c=cv.getContext('2d')
    c.drawImage(src,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#909a9e';c.fillRect(0,0,cv.width,cv.height)
    let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
    let rear=new T.MeshBasicMaterial({map:tx,alphaTest:.4})
    signMats.set('back'+kind,rear)
   }
   mat=signMats.get('back'+kind)
  }
  let m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
  m.position.set(x-.097*Math.cos(angle),baseY+y,z-.097*Math.sin(angle));m.rotation.y=-angle-Math.PI/2
  m.userData.roadSign={w,h,warning,back};roadSigns.push(m);KR.nu.skyltar.push(m);scene.add(m)
 }
 facePanel(a,false);facePanel(a+Math.PI,!street)
 if(plaque)return   // tilläggstavlan sitter på samma stolpe som skylten ovanför
 for(let r of kind==='town'?[-1.28,1.28]:[0]){
  let [u,v]=point(x,z,a,0,r),foot=heightAt(D,u,v)-.28
  // Isak 0.66: övergångsstället har svartvita stolpar, som på riktigt
  if(kind==='cross'){for(let k=0,top=baseY+y-.36;foot+k*.4<top;k++){const b=foot+k*.4,e=Math.min(top,b+.4);box(u,(b+e)/2,v,.1,e-b,.1,k%2?0x15171a:0xf2f2ee)}}
  else box(u,(foot+baseY+y)/2,v,.093,baseY+y-foot,.093,0x69757a)
 }
}
for(let [x,z,a,val,id] of D.signs)board(x,z,a,val,'speed',2.2,id)
for(let [x,z,a,n,id] of D.blades)board(x,z,a,n,'street',2.58,id)
for(let [x,z,a,n,id] of D.towns)board(x,z,a,n,'town',2.95,id)
for(const [[x1,z1],[x2,z2]] of D.closures||[]){
 const a=Math.atan2(z2-z1,x2-x1),l=Math.hypot(x2-x1,z2-z1),n=Math.ceil(l/3),seg=l/n
 for(let i=0;i<n;i++){
  const at=f=>point(x1,z1,a,i*seg+f,0),[u,v]=at(seg/2),y=heightAt(D,u,v)
  if(globalThis.KVKONV?.egenBit(u,v))continue   // Kevin 0.208: bitarna som militären lyfter undan ritas i konvoj.js
  for(let k=0;k<6;k++){const [p,q]=at((k+.5)*seg/6);box(p,y+1.02,q,seg/6+.005,.3,.07,k%2?0xffffff:0xd51f1a,-a);box(p,y+.58,q,seg/6+.005,.22,.07,k%2?0xd51f1a:0xffffff,-a)}
  for(const s of [.18,seg-.18]){const [p,q]=at(s);box(p,y+.62,q,.09,1.24,.09,0xeeeeee,-a);box(p,y+.04,q,.18,.08,.9,0x2e3138,-a)
   box(p,y+1.27,q,.17,.17,.17,0xffb21c,-a)}
  if(i%2===0||n===1){const [p,q]=at(seg/2);box(p,y+1.75,q,.08,1.1,.08,0x9aa0a6,-a);box(p,y+2.45,q,.78,.78,.05,0xd51f1a,-a);box(p,y+2.45,q,.56,.56,.07,0xffffff,-a)}
 }
}
flush()
// Independent geometry for optional fictional humps. Their cross sections match the tire contacts.
function hump(x,z,a,w){
 let n=14
 for(let i=0;i<n;i++){
  let f=-1.85+3.7*(i+.5)/n
  beam(x,z,a,f,0,.063+.075*(1+Math.cos(Math.PI*f/1.85))-.038,3.7/n+.01,.076,w*.975,0x343a43)
  if(i===2||i===11)for(let k=-4;k<=4;k++)beam(x,z,a,f,k*w*.1,.063+.075*(1+Math.cos(Math.PI*f/1.85))+.014,.32,.022,w*.062,0xfff4da)
 }
}
// Isak 0.66: riktiga gupp, skyltar och vägmålning från Street View (platser.js) syns alltid, inte bara med låtsasguppen på.
// D.realBumps [x,z,a,bredd], D.realSigns [x,z,a,sort,väg,höjd,text], D.paint [x,z,a,längd,bredd] (vita fält på vägen)
for(const [x,z,a,w] of D.realBumps||[])hump(x,z,a,w)
for(const [x,z,a,kind,id,y,text] of D.realSigns||[])board(x,z,a,text||'',kind,y||2.2,id)
flush()
let beforeBumps=scene.children.length
for(let [x,z,a,w] of D.bumps)hump(x,z,a,w)
guppSkylt=true;for(let [u,v,a,id] of D.warning)board(u,v,a,'','hump',2.21,id);guppSkylt=false
flush()
for(let m of scene.children.slice(beforeBumps))if(m.isInstancedMesh){m.userData.bump=true;humpMeshes.push(m)}
if(!ren.cpu)packa()
KR.auto=false;for(const m of KR.bygg(scene,mat))if(m.userData.gupp)humpMeshes.push(m)
const car=new T.Group();scene.add(car)
const red=0xe52b18,black=0x141724,glass=0x183249,trim=0x282f3e,silver=0xb6b8bf
function part(x,y,z,w,h,d,c,rx=0,light=false){
 let m=new T.Mesh(cube,light?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:45,specular:c===red?0x885544:0x444444}))
 m.position.set(x,y,z);m.rotation.x=rx;m.scale.set(w,h,d);m.castShadow=!light;m.receiveShadow=true;car.add(m);return m}
part(0,.41,0,1.8,.35,4.35,black);part(0,.698,0,1.89,.59,4.51,red)
part(0,.992,-1.58,1.82,.12,1.37,red,-.038);part(0,.996,1.74,1.85,.13,1.03,red)
const greenhouse=part(0,1.2,.22,1.66,.52,1.97,glass);const hardtop=part(0,1.47,.21,1.69,.105,1.91,red)
part(0,1.23,-.88,1.61,.71,.09,glass,.79);const backGlass=part(0,1.23,1.31,1.61,.62,.09,glass,-.6)
part(0,.416,2.25,1.94,.2,.17,black);part(0,.455,-2.26,1.94,.18,.18,black)
part(0,.769,2.264,1.88,.313,.05,0x56141b);part(0,.77,2.298,.85,.27,.03,black)
part(0,.72,2.32,.551,.146,.025,0xfdfded)
part(0,.72,2.34,.04,.14,.012,0x0c5de9).position.x=-.25
let plate=label('KVD  056',.016,.724,2.355,0,.46,.115,'#ffffff','#111525');car.add(plate)
const lowWing=part(0,1.15,2.17,1.94,.065,.24,black);part(-.6,.273,2.24,.23,.12,.19,silver)
part(-.6,.269,2.34,.189,.09,.03,black)
// Gilliniels 0.171: Bara bakhjulen spinner, även på lånade bilar och för andra spelare.
// Gilliniels 0.172: Bakhjulen ska snurra fortare än bilen även i fart.
// William 0.218: hur mycket framhjulen ser ut att svänga (radianer). Mycket när bilen står still, mindre i fart, men så att det alltid syns
const hjulVinkel=(st,v)=>Math.max(-.62,Math.min(.62,(st||0)*(.17+.42/(1+.006*v*v))))
// framhjulen på en NPC-bil eller lånad bil, och förarens armar om det är en riktig gubbe som kör
function styrBil(r,st,v,dt){
 if(!r.hjul)return;const k=1-Math.exp(-dt*12);r.st=(r.st||0)+((st||0)-(r.st||0))*k
 r.fram??=Math.min(...r.hjul.map(w=>w.position.z));const a=-hjulVinkel(r.st,v)
 for(const w of r.hjul)if(w.position.z<r.fram+.3){w.rotation.order='YXZ';w.rotation.y=a}
 const p=r.folk?.[0];if(p?.g.visible)styrArmar(p.arms.map(q=>typeof q[1]==='number'?[q[0],q[2],q[1]]:q),r.st,-1.4)}
// händerna följer ratten: den ena går upp och den andra ner
function styrArmar(arms,st,bas){st=Math.max(-1,Math.min(1,st||0));for(const [arm,fore,k] of arms){arm.rotation.set(bas-k*st*.28,0,-k*(.12+.16*Math.abs(st)));fore.rotation.x=-.12-.2*Math.abs(st)}}
const hjulFart=(w,burnout,v)=>burnout&&w.position.z>0?Math.max(16,v+10):v
let wheels=[],brakes=[],rearPillars=[]
for(let s of [-1,1]){
 part(s*.65,1.079,2.16,.06,.12,.12,black)
 part(.846*s,1.222,.15,.062,.5,.122,black);part(.839*s,1.21,-.882,.076,.731,.079,red,.8);rearPillars.push(part(.835*s,1.21,1.29,.116,.68,.18,red,-.59))
 rearPillars.push(part(.83*s,1.215,1.112,.1,.521,.18,red));part(.95*s,1.115,-.72,.29,.135,.18,black)
 part(.95*s,.62,0,.04,.078,4.52,black);part(.96*s,.413,0,.1,.125,4.48,red)
 part(.95*s,.89,.83,.03,.051,.23,black);part(.95*s,.89,-.06,.03,.051,.23,black)
 part(.7*s,.77,-2.271,.49,.224,.042,0xfffbd1,0,true)
 brakes.push(part(.676*s,.784,2.299,.45,.185,.049,0xff2821,0,true))
 part(.843*s,.817,2.327,.095,.089,.02,0xff9a27,0,true);part(.51*s,.817,2.327,.092,.089,.023,0xffdac2,0,true)
 for(let z of [-1.44,1.46]){
 let wh=new T.Group();car.add(wh);wh.position.set(.9*s,.357,z);wheels.push(wh)
 for(let [r,d,c] of [[.361,.304,0x10111a],[.257,.314,0xdee0e2],[.214,.323,0x272935],[.076,.36,0xb7bdbe]]){
 let m=new T.Mesh(new T.CylinderGeometry(r,r,d,24),new T.MeshPhongMaterial({color:c}));m.rotation.z=Math.PI/2;wh.add(m);m.castShadow=true}
 for(let i=0;i<5;i++){let b=part(0,0,0,.34,.049,.43,silver,i*.628);wh.add(b)}
 }}
const shade=new T.Mesh(new T.PlaneGeometry(2.14,4.7),new T.MeshBasicMaterial({color:0x10131a,transparent:true,opacity:.52}));shade.rotation.x=-Math.PI/2;shade.position.y=.009;car.add(shade)
let marks=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0x11151d,transparent:true,opacity:.55}),1300),smoke=new T.InstancedMesh(ball,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.24,depthWrite:false}),80)
// Kevin 0.152: varje rökmoln har sin egen färg (tillvalet Däckrökens färg), även andras. Färgen sätts en gång här så att shadern är klar från början
const rokF=new T.Color(),rokFarg=(m,i,f)=>m.setColorAt(i,rokF.set(f||0xfff7f0));rokFarg(smoke,0)
scene.add(marks,smoke);marks.frustumCulled=smoke.frustumCulled=false;smoke.count=marks.count=0
// Cars share parts and materials. Only visible traffic occupies a render slot.
const commuters=[]
const paint=[0x235285,0xf2eee6,0x373f4a,0x7993a1,0x80362c,0xdbc69e,0x394b44,0xbbbdbf]
// Kevin 1.37: den hemliga husbilen i Gröndal (nummer KVHUSBILID, se game.js). Nosen pekar mot −z som på bilarna nedanför.
function husbilRig(){
 const m=new T.Group(),lamps=[],V=0xf2f0e8,O=0xd9702b,B=0x7a3f22,GL=0x1b3544
 const c=(x,y,z,w,h,d,col,lit=false,rx=0)=>{const p=new T.Mesh(cube,lit?new T.MeshBasicMaterial({color:col}):new T.MeshLambertMaterial({color:col}));p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.x=rx;p.castShadow=true;m.add(p);return p}
 c(0,.5,.1,2.0,.3,6.5,0x23262d);c(0,1.72,.75,2.26,2.25,5.1,V);c(0,2.88,.75,2.1,.1,4.9,0xdcdad2)   // bodelen
 c(0,2.42,-2.2,2.24,.86,1.5,V);c(0,2.5,-2.96,1.7,.42,.04,GL)   // alkoven över hytten
 c(0,1.02,-2.55,2.0,.9,1.7,V);c(0,1.62,-2.5,1.86,.8,1.3,GL,false,.3);c(0,.78,-3.42,2.02,.42,.1,0x2a2f36);c(0,1.18,-3.41,1.1,.28,.04,0x2a2f36)
 for(const [y,h,k] of [[1.18,.2,O],[1.0,.1,B],[1.36,.08,0xf0b53a]]){c(0,y,.75,2.28,h,5.1,k);c(0,y-.02,-2.55,2.02,h,1.68,k)}   // ränderna från 70-talet
 for(const s of [-1,1]){
  c(s*1.135,1.95,-.6,.03,.6,1.2,GL);c(s*1.135,1.95,2.2,.03,.55,1.0,GL);c(s*1.0,1.55,-2.5,.03,.55,.9,GL);c(s*1.16,1.7,-3.0,.1,.34,.16,0x2a2f36)
  c(s*.74,1.0,-3.42,.36,.24,.05,0xfff7ce,true);lamps.push(c(s*.95,1.05,3.31,.18,.42,.05,0xb51d11,true))
  for(const f of [-2.35,1.9]){const t=new T.Mesh(new T.CylinderGeometry(.37,.37,.26,12),new T.MeshLambertMaterial({color:0x15161e}));t.rotation.z=Math.PI/2;t.position.set(s*.95,.37,f);m.add(t);c(s*1.085,.37,f,.02,.3,.3,0xc9ced3)}}
 c(1.14,1.5,.95,.03,1.75,.62,0xe0ddd2);c(1.17,2.75,.9,.12,.14,3.2,O);c(0,1.95,3.31,1.3,.55,.03,GL)   // dörr, markis och bakruta
 c(-.72,1.7,3.34,.05,2.0,.05,0x9aa1a5);c(-.36,1.7,3.34,.05,2.0,.05,0x9aa1a5);for(let y=.9;y<2.7;y+=.32)c(-.54,y,3.34,.36,.05,.05,0x9aa1a5)   // stegen
 c(.4,3.0,1.6,.7,.16,.7,0x8fa9b5);c(-.3,2.98,-.3,.9,.08,1.4,0x1d2b45)   // taklucka och solcell
 c(0,.02,.1,2.1,.01,6.4,0x292a30)
 m.userData.ingenSno=true;scene.add(m);return {m,lamps,hinge:new T.Group(),lining:new T.Mesh(cube,mat)}
}
function commuter(id,borrow=false){
 if(id===globalThis.KVHUSBILID)return husbilRig()
 if(id===globalThis.KVBERGID)return bergRig(7)   // Kevin 0.161
 if(globalThis.KVTJANST?.ar(id)){const r=tjanstebil(id);if(id===4996)bergText(r.m);r.m.userData.ingenSno=true;scene.add(r.m);return r}
 if(id===globalThis.KVPOLISBILID){const r=v70();r.m.userData.ingenSno=true;scene.add(r.m);return r}
 const r=NPCBIL.bil(id,borrow);r.m.userData.ingenSno=true;scene.add(r.m);return r   // William 0.148: nya modeller i trafikbilar.js
}
// William 0.79: fler fordon i trafiken. Nosen pekar mot −z, som personbilarna ovanför.
globalThis.KVvrakModell=(kind,id)=>trafficRig(kind,id)   // Oskar 0.230: bilvraken (rpg.js)
function trafficRig(kind,id){
 if(kind==='car'||!kind)return commuter(id)
 if(kind==='truck')return bergRig(id)   // Kevin 0.161: lastbilen från Blender
 if(kind!=='bus'){const r=NPCBIL.fordon(kind,id);scene.add(r.m);return r}
 const m=new T.Group(),lamps=[]
 function box(g,x,y,z,w,h,d,c,lit=false){
  const mat=lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c})
  const p=new T.Mesh(cube,mat);p.position.set(x,y,z);p.scale.set(w,h,d);p.castShadow=true;g.add(p);return p}
 function wheel(g,x,y,z,r,w){const t=new T.Mesh(new T.CylinderGeometry(r,r,w,12),new T.MeshLambertMaterial({color:0x15161e}));t.rotation.z=Math.PI/2;t.position.set(x,y,z);g.add(t);return t}
 function rider(g,y,z,c){   // föraren på moppen och fyrhjulingen
  box(g,0,y+.36,z,.42,.62,.3,c);box(g,0,y+.83,z-.02,.27,.27,.29,0xd9b08c);box(g,0,y+.95,z,.31,.19,.33,id%2?0xd23b2b:0x23272f)
  for(const s of [-1,1]){box(g,s*.27,y+.42,z-.26,.11,.11,.46,c);box(g,s*.13,y+.02,z-.24,.13,.13,.5,0x2b3442)}}
 const cols=[0xd9d4c4,0x1f4e8c,0xb83a2e,0x2a2f36,0xe0a526,0x3b6fb0]
 let tr=null
 if(kind==='truck'){   // dragbil med hytt framtill, släpet är en egen grupp
  // William 0.97: Berglunds Åkeri: vit hytt och vitt släp, röd text i skrivstil, röd rand, krom, solskydd och takspoiler
  const W=0xf4f4f1,RED=0xc8141e,CHR=0xc9ced3,DK=0x23262d,GL=0x1b3544
  box(m,0,.62,0,2.2,.42,6.0,DK)
  box(m,0,1.95,-1.95,2.46,2.3,2.0,W);box(m,0,2.47,-2.96,2.22,.95,.05,GL)
  box(m,0,3.38,-1.85,2.36,.48,1.7,W);box(m,0,3.15,-2.86,2.3,.12,.3,W)   // hög hytt och solskydd
  box(m,0,3.86,-1.2,2.3,.5,.9,W,false).rotation.x=-.35   // takspoiler upp mot släpet
  box(m,0,1.35,-2.98,1.5,.7,.06,CHR);for(let y=1.1;y<=1.6;y+=.12)box(m,0,y,-3.0,1.42,.04,.03,0x8b9095)   // kylargrill
  box(m,0,.88,-3.02,2.44,.4,.14,DK);box(m,0,1.82,-2.97,2.46,.07,.04,RED)
  for(const s of [-1,1]){lamps.push(box(m,s*.9,1.0,3.0,.3,.16,.05,0xb51d11,true));box(m,s*.92,1.1,-3.06,.38,.2,.04,0xfff7ce,true)
   box(m,s*1.25,2.3,-2.4,.05,1.2,1.0,GL);box(m,s*1.29,1.0,-.9,.06,.55,1.8,CHR)   // sidofönster och tank
   box(m,s*1.42,2.4,-3.0,.06,.42,.18,DK);box(m,s*1.24,1.55,-1.95,.04,.1,2.0,RED)   // backspegel och röd rand
   box(m,s*.95,3.66,-2.7,.12,.12,.12,0xffb020,true)
   for(const f of [-2.0,1.4,2.45])wheel(m,s*1.05,.52,f,.52,.36)}
  tr=new T.Group()
  box(tr,0,2.35,0,2.56,2.8,9.6,W);box(tr,0,.82,0,2.2,.34,9.2,DK)
  box(tr,0,2.35,-4.81,2.42,2.6,.04,0xe4e4e0);box(tr,0,3.77,0,2.58,.06,9.62,0xdcdcd8)
  for(const s of [-1,1]){lamps.push(box(tr,s*1.0,1.0,4.82,.32,.17,.05,0xb51d11,true))
   box(tr,s*1.285,1.08,0,.03,.14,9.6,RED);box(tr,s*1.285,3.62,0,.03,.07,9.6,RED)
   box(tr,s*1.12,.72,-.6,.04,.32,3.2,0xd6d6d2)   // sidoskydd
   for(const f of [2.4,3.4,4.3-.1])wheel(tr,s*1.05,.52,f,.52,.36)}
  // texten på släpets sidor: röd skrivstil på vitt
  if(!trafficRig.logo){const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const c=cv.getContext('2d')
   c.fillStyle='#f4f4f1';c.fillRect(0,0,1024,256);c.fillStyle='#c8141e';c.textAlign='center';c.textBaseline='middle'
   c.font='italic bold 128px "Brush Script MT","Segoe Script","Lucida Handwriting",cursive';c.fillText('Berglunds Åkeri',512,120,960)
   c.fillRect(150,205,724,8)
   const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;trafficRig.logo=new T.MeshBasicMaterial({map:tx})}
  for(const s of [-1,1]){const p=new T.Mesh(new T.PlaneGeometry(7.6,1.9),trafficRig.logo);p.position.set(s*1.29,2.45,0);p.rotation.y=s*Math.PI/2;tr.add(p)}
  {const p=new T.Mesh(new T.PlaneGeometry(2.2,.55),trafficRig.logo);p.position.set(0,2.85,4.82);tr.add(p)}
  tr.userData.ingenSno=true;scene.add(tr)
 }else if(kind==='bus'){   // grön länsbuss
  const g=0x2f8f46
  box(m,0,1.75,0,2.55,2.75,12.2,g);box(m,0,.46,0,2.45,.3,12.0,0x23262d)
  box(m,0,2.2,.3,2.57,.95,10.6,0x16303c);box(m,0,2.05,-6.1,2.3,1.5,.04,0x16303c)
  box(m,0,2.98,-6.11,1.9,.28,.04,0xffb020,true);box(m,0,1.05,0,2.57,.16,12.0,0xeef2ea)
  box(m,0,3.16,1.5,2.2,.2,5.0,0x3aa055)
  for(const s of [-1,1]){lamps.push(box(m,s*1.05,.95,6.1,.3,.22,.05,0xb51d11,true));box(m,s*.95,.8,-6.11,.4,.2,.04,0xfff7ce,true)
   for(const f of [-3.9,3.4])wheel(m,s*1.08,.5,f,.5,.34)}
 }
 m.userData.ingenSno=true;scene.add(m);return {m,lamps,tr}
}
// Kevin 0.161: Berglunds Åkeris lastbil och trailer från Blender (berglund.js). Allt ogenomskinligt är en enda form med färger per hörn,
// så att en hel lastbil bara är några få saker att rita. Släpet (slap) sitter i kopplingen på dragbilen och vrids av bergSlap.
const bergDel=(()=>{const lit=['head','amber','lamp'],C=new T.Color(),mats={
  solid:new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:45,specular:0x2c2f33}),lit:new T.MeshBasicMaterial({vertexColors:true}),
  glass:new T.MeshPhongMaterial({color:0xa9d0e2,transparent:true,opacity:.24,depthWrite:false,shininess:90,specular:0x8899aa})}
 const delar={};for(const d of ['truck','slap']){const p={};
  for(const [k,arr] of Object.entries(BERGLUND[d])){const n=k==='glass'||k==='tail'?k:lit.includes(k)?'lit':'solid',q=p[n]??={v:[],c:[]};C.set(BERGLUND.colors[k])
   for(let i=0;i<arr.length;i+=3){q.v.push(arr[i],arr[i+1],arr[i+2]);q.c.push(C.r,C.g,C.b)}}
  delar[d]=Object.entries(p).map(([n,q])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.v,3));g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));g.computeVertexNormals();return [n,g]})}
 const m=k=>new T.MeshPhongMaterial({color:BERGLUND.colors[k],shininess:k==='rubber'?8:80,specular:k==='rubber'?0x111111:0x8899aa}),R=m('rubber'),V=m('silver'),K=m('chrome')
 const hjul=BERGLUND.wheels.map(w=>[w,[[w.r,w.w,R,20],[w.r*.62,w.w+.02,V,14],[w.r*.24,w.w+.08,K,8]].map(([r,b,mt,n])=>[new T.CylinderGeometry(r,r,b,n),mt])])
 // Texten och ränderna är ritade efter bilder på de riktiga bilarna: "Berglunds" i skrivstil, ÅKERI på snedden, orten under, webbadressen fram och bak
 const ROD='#c9182a',GRA='#a9adb3',bild=(w,h,rita)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';rita(c,w,h)
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;return new T.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false})}
 const ord=(c,t,x,y,font,max,kant)=>{c.font=font;if(kant){c.strokeStyle='#f4f4f1';c.lineWidth=kant;c.strokeText(t,x,y,max)}c.fillStyle=ROD;c.fillText(t,x,y,max)}
 const SKR='"Brush Script MT","Segoe Script","Lucida Handwriting",cursive'
 const logga=(c,x,y,s,ort=true)=>{c.save();c.translate(x,y);c.scale(s,s);c.save();c.transform(1,-.2,0,1,0,0)
  ord(c,'Berglunds',0,0,'bold 170px '+SKR,560,18);ord(c,'ÅKERI',78,112,'bold 104px "Arial Narrow",Arial,sans-serif',300,14);c.restore()
  if(ort)ord(c,'ESKILSTUNA',30,186,'bold 50px Arial,sans-serif',330,10);c.restore()}
 // ett band som börjar vid fronten (f=0) och sveper uppåt bakåt (f=1). fram = på vilken kant av bilden fronten är
 const band=(c,w,h,hoger,y0,y1,b,farg,knyck)=>{const X=f=>(hoger?1-f:f)*w;c.fillStyle=farg;c.beginPath();c.moveTo(X(-.01),y0);c.bezierCurveTo(X(knyck),y0,X(knyck+.12),y0,X(1.01),y1);c.lineTo(X(1.01),y1+b*1.7);c.bezierCurveTo(X(knyck+.14),y0+b,X(knyck),y0+b,X(-.01),y0+b);c.fill()}
 const sida=h=>bild(2048,416,(c,W,H)=>{band(c,W,H,h,262,-6,26,ROD,.42);band(c,W,H,h,302,52,9,GRA,.42);logga(c,h?W*.36:W*.62,190,1.02)})
 const hytt=h=>bild(512,256,(c,W,H)=>{band(c,W,H,h,222,36,17,ROD,.2);band(c,W,H,h,250,66,6,GRA,.2);logga(c,h?W*.62:W*.36,120,.42,false)})
 const webb=bild(1024,80,(c,W)=>ord(c,'WWW.BERGLUNDSAKERI.SE',W/2,60,'bold 62px Arial,sans-serif',W-20))
 return {mats,delar,hjul,K,ekrar:new T.BoxGeometry(1,1,1),sida:[sida(false),sida(true)],hytt:[hytt(false),hytt(true)],webb,bak:bild(512,360,c=>logga(c,240,170,.78))}})()
// Kevin 0.174: Berglunds text och ränder på åkeriets vita dragbil (4996)
function bergText(m){
 const {hytt,webb}=bergDel,skylt=(w,h,mt,x,y,z,ry,rx=0)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),mt);p.position.set(x,y,z);p.rotation.set(rx,ry,0);p.renderOrder=2;m.add(p)}
 for(const s of [-1,1])skylt(1.8,.86,hytt[s>0?1:0],s*1.262,1.5,-1.68,s*Math.PI/2)
 skylt(1.7,.133,webb,0,3.06,-2.66,Math.PI,.56)
}
// Kevin 0.193: ett hjul var sju lösa delar (84 per lastbil). Nu är det en del med samma form och färger, delad av alla hjul av samma sort.
const hjulNat=new Map(),hjulMat=new T.MeshPhongMaterial({vertexColors:true,shininess:30})
function hjulIhop(g,sort){
 let geo=hjulNat.get(sort)
 if(!geo){const P=[],N=[],C=[]
  for(const o of g.children){o.updateMatrix();const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix),c=o.material.color;if(o.material.flatShading)q.computeVertexNormals()
   const a=q.attributes;for(const v of a.position.array)P.push(v);for(const v of a.normal.array)N.push(v);for(let i=0;i<a.position.count;i++)C.push(c.r,c.g,c.b);q.dispose()}
  geo=new T.BufferGeometry();for(const [n,v] of [['position',P],['normal',N],['color',C]])geo.setAttribute(n,new T.Float32BufferAttribute(v,3));hjulNat.set(sort,geo)}
 g.clear();g.add(new T.Mesh(geo,hjulMat))
}
function bergRig(nr){
 const m=new T.Group(),slap=new T.Group(),{mats,delar,hjul,K,ekrar,sida,hytt,webb,bak}=bergDel,tail=new T.MeshBasicMaterial({color:0xbc2018}),lamps=[],snurr=[]
 for(const d in delar){const g=d==='slap'?slap:m
  for(const [k,geo] of delar[d]){const o=new T.Mesh(geo,k==='tail'?tail:mats[k]);o.castShadow=k==='solid';o.receiveShadow=k==='solid';if(k==='glass')o.renderOrder=3;if(k==='tail')lamps.push(o);g.add(o)}}
 for(const [w,l] of hjul){const g=new T.Group();for(const [geo,mt] of l){const o=new T.Mesh(geo,mt);o.rotation.z=Math.PI/2;g.add(o)}
  for(let i=0;i<4;i++){const b=new T.Mesh(ekrar,K);b.scale.set(w.w+.05,.05,.42);b.rotation.x=i*Math.PI/4;g.add(b)}
  hjulIhop(g,l);g.position.set(w.x,w.y,w.z);g.userData.r=w.r;(w.del==='slap'?slap:m).add(g);snurr.push(g)}
 const skylt=(g,w,h,mt,x,y,z,ry)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),mt);p.position.set(x,y,z);p.rotation.y=ry;p.renderOrder=2;g.add(p)}
 for(const s of [-1,1]){const h=s>0?1:0;skylt(slap,11.3,2.295,sida[h],s*1.287,2.42,TRAIL.mid,s*Math.PI/2);skylt(m,1.8,.86,hytt[h],s*1.25,1.5,-1.68,s*Math.PI/2)}
 skylt(m,1.9,.148,webb,0,2.93,-3.16,Math.PI);skylt(slap,2.0,.156,webb,0,3.36,TRAIL.mid+TRAIL.L+.115,0);skylt(slap,1.9,1.336,bak,0,2.35,TRAIL.mid+TRAIL.L+.115,0)
 slap.position.set(0,0,TRAIL.hitch);m.add(slap)
 const forare=globalThis.KVbussfolk([[-.6,1.5,-1.45,Math.abs(nr*5+2)%36,true]]);m.add(forare)
 m.userData.ingenSno=true;scene.add(m);return {m,lamps,slap,hjul:snurr,forare,satH:.95,forplats:[-.6,-1.45]}
}
// William 0.169: Olles åkeris släp: samma släp som Berglunds, men med Olles åkeri på sidorna. Kopplingen är i origo.
let olleBild=null
function olleSlap(){
 const g=new T.Group(),{mats,delar,hjul,K,ekrar}=bergDel,snurr=[]
 if(!olleBild){
  const bild=(w,h,rita)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;rita(cv.getContext('2d'),w,h);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshLambertMaterial({map:t})}
  const namn=(c,x,y,s)=>{c.textAlign='center';c.lineJoin='round';c.font='italic 900 '+s+'px "Arial Black",Arial';c.strokeStyle='#0d2438';c.lineWidth=s*.13;c.strokeText('OLLES ÅKERI',x,y);c.fillStyle='#ffd12e';c.fillText('OLLES ÅKERI',x,y)}
  const sida=h=>bild(2048,416,(c,W,H)=>{c.fillStyle='#f4f5f2';c.fillRect(0,0,W,H);const X=f=>(h?1-f:f)*W   // f=0 vid fronten
   for(const [y,b,k] of [[300,60,'#123f6b'],[366,22,'#ffd12e']]){c.fillStyle=k;c.beginPath();c.moveTo(X(0),y);c.lineTo(X(.55),y);c.lineTo(X(.72),y-230);c.lineTo(X(1),y-230);c.lineTo(X(1),y-230+b);c.lineTo(X(.74),y-230+b);c.lineTo(X(.57),y+b);c.lineTo(X(0),y+b);c.fill()}
   namn(c,X(.3),205,150);c.fillStyle='#123f6b';c.font='700 44px Arial';c.fillText('KVICKSUND  ·  VI KÖR NÄR ANDRA SOVER',X(.3),272)})
  olleBild={sida:[sida(false),sida(true)],bak:bild(512,360,(c,W,H)=>{c.fillStyle='#f4f5f2';c.fillRect(0,0,W,H);c.fillStyle='#123f6b';c.fillRect(0,250,W,34);c.fillStyle='#ffd12e';c.fillRect(0,290,W,12);c.save();c.translate(W/2,170);c.scale(.82,1);namn(c,0,0,72);c.restore()})}}
 for(const [k,geo] of delar.slap){const o=new T.Mesh(geo,k==='tail'?new T.MeshBasicMaterial({color:0xbc2018}):mats[k]);o.castShadow=k==='solid';g.add(o)}
 for(const [q,l] of hjul)if(q.del==='slap'){const h=new T.Group();for(const [geo,mt] of l){const o=new T.Mesh(geo,mt);o.rotation.z=Math.PI/2;h.add(o)}
  for(let i=0;i<4;i++){const b=new T.Mesh(ekrar,K);b.scale.set(q.w+.05,.05,.42);b.rotation.x=i*Math.PI/4;h.add(b)}
  hjulIhop(h,l);h.position.set(q.x,q.y,q.z);h.userData.r=q.r;g.add(h);snurr.push(h)}
 for(const s of [-1,1]){const p=new T.Mesh(new T.PlaneGeometry(11.3,2.295),olleBild.sida[s>0?1:0]);p.position.set(s*1.287,2.42,TRAIL.mid);p.rotation.y=s*Math.PI/2;g.add(p)}
 {const p=new T.Mesh(new T.PlaneGeometry(1.9,1.336),olleBild.bak);p.position.set(0,2.35,TRAIL.mid+TRAIL.L+.115);g.add(p)}
 g.visible=false;scene.add(g);return {g,snurr}
}
// vrid släpet: rel = släpets riktning minus dragbilens. Det följer marken själv, så att det lutar rätt i backar och på broar
function bergSlap(r,rel,x,z,a,road){
 if(!r?.slap)return
 const h=(u,v)=>roadHeight(D,road??-1,u,v),c=Math.cos(a),s=Math.sin(a),b=a+rel,hx=x-c*TRAIL.hitch,hz=z-s*TRAIL.hitch,L=TRAIL.ax+2
 const lut=Math.atan2(h(hx,hz)-h(hx-Math.cos(b)*L,hz-Math.sin(b)*L),L),mig=Math.atan2(h(x+c*1.34,z+s*1.34)-h(x-c*1.34,z-s*1.34),2.68)
 r.slap.rotation.set(lut-mig,-rel,0,'YXZ')
}
const borrowed=new Map(),EGENRAM={m:car}
// William 0.161: riktiga gubbar i NPC-bilarna: den som kör (plats 0) och passagerarna (1–4), med samma kläder och grafik som till fots
const SATEN=[[-.36,.1],[.36,.1],[-.38,.98],[.38,.98],[0,1]]
function folkIBil(r,plats,q){   // q: [kläder, storlek] eller null = tomt
 const L=r.folk??=[];let p=L[plats]
 if(!q){if(p)p.g.visible=false;return}
 if(!p){
  if(!globalThis.KVrider||!globalThis.KVD?.parts?.person)return
  p=L[plats]=KVD.parts.person(r.m);const kor=!plats
  for(const [hip,knee] of p.legs){hip.rotation.x=-1.42;knee.rotation.x=1.2}
  for(const v of p.arms){const [arm,fore]=typeof v[1]==='number'?[v[0],v[2]]:v;arm.rotation.set(kor?-1.4:-.75,0,0);fore.rotation.set(kor?-.12:-.55,0,0)}
  p.g.traverse(o=>{o.castShadow=false})}
 const [x,z]=!plats&&r.forplats||r.saten?.[plats]||SATEN[plats],s=.9*(q[1]||1);p.dress(q[0]||globalThis.KVOUTFIT);p.g.visible=true
 p.g.scale.setScalar(s);p.g.position.set(x,.587-.874*s+(r.satH||0),z);p.g.rotation.set(0,Math.PI,0)
}
// passagerarna i taxin: q=[antal, vilken körning]. Alla räknar ut samma gubbar från körningen
function taxiFolk(r,q){globalThis.KVTAXISPY?.(r,q?.[2]===1);globalThis.KVTAXITRANG?.(r,q?.[2]===2,q?.[1]);const f=q&&globalThis.KVPASSOU?.(q[1])||[];for(let i=0;i<4;i++)if(r.folk?.[i+1]||q&&i<q[0])folkIBil(r,i+1,q&&i<q[0]?[f[i]?.[1],f[i]?.[2]]:null)}
const lineBuses=[]
// William 0.92: länsbussen i detalj: genomskinliga fönster, säten, förare och passagerare, skylt med linje 61.
// Fram är -z, höger är +x (samma som trafikfordonen). Sätena och vilka som är upptagna kommer från KVBUS i game.js.
// Kevin 0.159: karossen och inredningen kommer från Blender (buss.js). Dörrarna öppnas vid hållplatserna och hjulen snurrar.
const busDel=(()=>{const mats={},hex=k=>parseInt(BUSS.colors[k].slice(1),16)
 for(const k in BUSS.colors)mats[k]=k==='glass'?new T.MeshPhongMaterial({color:hex(k),transparent:true,opacity:.26,depthWrite:false,shininess:90,specular:0x8899aa}):
  ['head','amber','reverse','lamp'].includes(k)?new T.MeshBasicMaterial({color:hex(k)}):
  new T.MeshPhongMaterial({color:hex(k),flatShading:true,shininess:k==='paint'||k==='dark'?45:k==='chrome'||k==='silver'?80:10,specular:k==='paint'||k==='dark'?0x2c3a2c:k==='chrome'||k==='silver'?0x8899aa:0x222222})
 const geo=arr=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();return g}
 const delar={};for(const d of ['static','dorrf','dorrb'])delar[d]=Object.entries(BUSS[d]).map(([k,arr])=>[k,geo(arr)])
 const hjul=BUSS.wheels.map(w=>[w,[[w.r,w.w,mats.rubber,20],[w.r*.62,w.w+.02,mats.silver,14],[w.r*.22,w.w+.07,mats.chrome,8]].map(([r,b,m,n])=>[new T.CylinderGeometry(r,r,b,n),m])])
 const text=(w,rita)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=96;const c=cv.getContext('2d');c.fillStyle='#111';c.fillRect(0,0,w,96);c.fillStyle='#ffb020';c.textBaseline='middle';rita(c);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:tx})}
 return {mats,delar,hjul,fram:text(416,c=>{c.font='bold 70px Arial';c.fillText('61',16,51);c.font='bold 56px Arial';c.fillText('TUMBO',140,52)}),bak:text(160,c=>{c.textAlign='center';c.font='bold 78px Arial';c.fillText('61',80,52)})}})()
function busRig(id){
 const m=new T.Group(),{mats,delar,hjul}=busDel,tail=new T.MeshBasicMaterial({color:0xb51d11}),dorr=[]
 for(const d in delar){const g=d==='static'?m:new T.Group();if(g!==m){m.add(g);dorr.push(g)}
  for(const [k,geo] of delar[d]){const o=new T.Mesh(geo,k==='tail'?tail:mats[k]);o.castShadow=k==='paint'||k==='dark';o.receiveShadow=k!=='glass';if(k==='glass')o.renderOrder=3;g.add(o)}}
 const snurr=[];for(const [w,l] of hjul){const g=new T.Group();for(const [geo,mt] of l){const o=new T.Mesh(geo,mt);o.rotation.z=Math.PI/2;g.add(o)}
  for(let i=0;i<8;i++){const b=new T.Mesh(cube,mats.chrome);b.scale.set(w.w+.045,.04,.04);b.position.set(0,Math.cos(i*Math.PI/4)*w.r*.42,Math.sin(i*Math.PI/4)*w.r*.42);g.add(b)}
  hjulIhop(g,l);g.position.set(w.x,w.y,w.z);m.add(g);snurr.push(g)}
 {const p=new T.Mesh(new T.PlaneGeometry(1.3,.3),busDel.fram);p.position.set(0,2.69,-6.03);p.rotation.set(.167,Math.PI,0,'YXZ');m.add(p)
  const q=new T.Mesh(new T.PlaneGeometry(.5,.3),busDel.bak);q.position.set(0,2.69,6.135);m.add(q)}
 // Kevin 0.159: passagerarna och föraren är samma folk som går på stan (KVbussfolk i life.js). Numret avgör utseendet, så alla ser samma
 const B=globalThis.KVBUS,l=[[-.72,.9,-5.08,Math.abs(id*7+3)%36,true]]
 for(const [i,[f,r]] of (B?.SEATS||[]).entries())if(B.busy(id,i))l.push([r,.93,-f-.02,Math.abs(id*5+i*7+1)%36])
 const folk=globalThis.KVbussfolk(l)
 m.add(folk);m.userData.ingenSno=true;scene.add(m);return {m,tail,dorr,snurr,folk,opp:0}
}
let trafikT=performance.now(),dtTrafik=0
function displayTraffic(P){
 dtTrafik=Math.min(.1,(performance.now()-trafikT)/1000);trafikT=performance.now()
 for(let q of borrowed.values())q.m.visible=false
 let i=0
 if(P.traffic)for(let [id,o] of P.cars.entries()){
  let {x,z,a}=o
  if(Math.abs(x-P.x)>340||Math.abs(z-P.z)>340)continue
  // Kevin 0.178: trafiken räknas ut var 25:e ms men ritas oftare. Förut stod Berglunds lastbilar stilla varannan bild och ryckte fram
  if(o.fx!=null&&P.cars.steg>0&&P.roofOn!==o){const k=Math.min(1.5,trafficTick/P.cars.steg),u=x-o.fx,v=z-o.fz
   if(u*u+v*v<16){x+=u*k;z+=v*k;a+=Math.atan2(Math.sin(a-o.fa),Math.cos(a-o.fa))*k}}
  let lk=(o.kind||'car')+(o.look??id),slot=commuters[id];if(!slot||slot.look!==lk){if(slot){scene.remove(slot.m);if(slot.tr)scene.remove(slot.tr)}slot=commuters[id]=trafficRig(o.kind,o.look??id);slot.look=lk}
  let {m,lamps,tr}=slot
  m.visible=!globalThis.KB?.gap(x,z)&&!(o.hideUntil>performance.now());slot.used=true
  layer=trafficRoad(o);let delta=(f,r)=>H(...point(x,z,a,f,r))
  m.position.set(x,H(x,z)+.10,z)
  m.rotation.set(Math.atan2(delta(1.34,0)-delta(-1.34,0),2.68),-a-Math.PI/2,Math.atan2(delta(0,.85)-delta(0,-.85),1.7),'YXZ')
  if(tr){const S=globalThis.KVUNITS?.(o)?.[1]   // William 0.79: lastbilens släp
   if(S){tr.position.set(S.x,H(S.x,S.z)+.10,S.z);tr.rotation.set(0,-S.a-Math.PI/2,0,'YXZ');tr.visible=m.visible&&!globalThis.KB?.gap(S.x,S.z)}}
  if(slot.slap){const S=globalThis.KVUNITS?.(Object.assign(slot.rit??={},{kind:'truck',x,z,a}))?.[1];if(S)bergSlap(slot,Math.atan2(Math.sin(S.a-a),Math.cos(S.a-a)),x,z,a,layer)}   // Kevin 0.161
  layer=-1;for(let b of lamps)b.material.color.set(o.braking?0xff6343:0xbc2018)
  if(slot.hjul)for(const h of slot.hjul)h.rotation.x-=(o.speed||0)*dtTrafik/h.userData.r
  if(slot.hjul&&dtTrafik>.001){const da=slot.pa==null?0:Math.atan2(Math.sin(a-slot.pa),Math.cos(a-slot.pa))/dtTrafik,v=o.speed||0;slot.pa=a;if(v>.6&&Math.abs(da)<3)slot.stm=Math.max(-1,Math.min(1,Math.atan(2.7*da/v)/.45));styrBil(slot,slot.stm||0,Math.min(v,4),dtTrafik)}
  if(slot.forare)slot.forare.visible=!(o.walker||o.tom||o.utan>performance.now())
  // William 0.225: moppen ligger på sidan när föraren flugit av, och mopedgängen stegrar ibland (samma hos alla, efter klockan)
  if(o.kind==='moped'){const nu=performance.now();slot.lig=(slot.lig||0)+((o.utan>nu?1:0)-(slot.lig||0))*Math.min(1,dtTrafik*7);if(slot.lig>.01){m.rotation.z+=1.32*slot.lig;m.position.y+=.12*slot.lig}
   if(o.gang&&!o.lot&&o.speed>4){const q=((globalThis.KVM?.now?.()??Date.now())/1000+id*2.9)%9.5,w=q<3.4?.72*Math.sin(Math.PI*Math.min(1,q/.5)/2)*Math.min(1,(3.4-q)/.5)*(1+.1*Math.sin(q*9)):0;if(w>.01){m.rotation.x+=w;m.position.y+=Math.sin(w)*.6}}}
 }
 for(let o of commuters)if(o){o.m.visible=!!o.used;if(o.tr&&!o.used)o.tr.visible=false;o.used=false}
 // William 0.86: länsbussen (linje 61) efter tidtabellen i game.js (KVBUS). Ritas för alla, även när trafiken är avstängd.
 for(const b of lineBuses)b.used=false
 for(const o of globalThis.KVBUS?.list()||[]){
  if(Math.abs(o.x-P.x)>500||Math.abs(o.z-P.z)>500)continue
  let s=lineBuses.find(b=>b.id===o.id);if(!s){s=busRig(o.id);s.id=o.id;lineBuses.push(s)}
  s.used=true;s.m.visible=!globalThis.KB?.gap(o.x,o.z);layer=o.road
  let delta=(f,r)=>H(...point(o.x,o.z,o.a,f,r))
  s.m.position.set(o.x,H(o.x,o.z)+.10,o.z)
  s.m.rotation.set(Math.atan2(delta(1.34,0)-delta(-1.34,0),2.68),-o.a-Math.PI/2,0,'YXZ')
  s.tail.color.set(o.v<3?0xff6343:0xbc2018)
  for(const h of s.snurr)h.rotation.x-=o.v*dtTrafik/.5
  // Kevin 0.159: dörrarna står öppna när bussen väntar vid en hållplats. Bladen glider ut och åt var sitt håll
  s.opp+=Math.max(-dtTrafik/.9,Math.min(dtTrafik/.9,(o.at&&o.v<.3?1:0)-s.opp));{const ut=Math.min(1,s.opp*3),sid=Math.max(0,s.opp*1.4-.4);s.dorr[0].position.set(.09*ut,0,-.5*sid);s.dorr[1].position.set(.09*ut,0,.5*sid)}
 }
 for(let i=lineBuses.length-1;i>=0;i--)if(!lineBuses[i].used){scene.remove(lineBuses[i].m);lineBuses[i].tail.dispose();lineBuses[i].folk.geometry.dispose();lineBuses.splice(i,1)}
 globalThis.KVKONV?.rita(scene,(x,z,vag)=>{layer=vag;const y=H(x,z);layer=-1;return y},dtTrafik)   // Kevin 0.208
 layer=-1;globalThis.KVTRH??=(x,z)=>H(x,z);globalThis.KVTR?.draw(P,scene)
}
// Pilen RS: sportbil modellerad i Blender (blender/PilenRS.blend). Raden nedan skrivs av blender/build_pilen.py –
// ändra bilen där, inte här. Används av 05-sund56-bil.js (blenderCar) på samma sätt som SUND56.
// Sund 56 och Pilen RS: lågpolykarosser modellerade i Blender (blender/Sund56.blend, byggs av build_car.py).
// Hjulen och nummerplåten är spelets egna. Vänster framdörr är en egen del som kan öppnas.
// Version 3: urholkad kaross med riktig dörröppning, dörrsida och stolpklädsel/innertak på insidan.
// Blender-bilar (Sund 56 och Pilen RS) byggs på samma sätt: en mesh per material, förardörren i en egen grupp
// runt gångjärnet. Hjulen och nummerplåten är spelets egna.
const oldParts=car.children.filter(o=>!wheels.includes(o)&&o!==plate)
const BASE={paint:red,black:0x16181f,rubber:0x0e1015,glass:0x1d3a4c,silver:0xc9cdd2,head:0xfff6d8,amber:0xffa22e,tail:0x8a121c,reverse:0xf4f4ee,well:0x0b0c10,trim:0x2a2f3a,liner:0xb7b0a3,white:0xf2f1ea}
function blenderCar(DATA,pal){
 const body=new T.Group(),door=new T.Group(),out={body,door,tail:null,head:null}
 function mesh(k,arr,parent,off){
  const g=new T.BufferGeometry(),p=off?arr.map((v,i)=>v-off[i%3]):arr
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
  const c=k==='paint'?red:pal[k]??BASE[k]??0x16181f
  const lit=k==='head'||k==='amber'||k==='reverse'||k==='tail'
  const shiny=k==='paint'||k==='glass'||k==='silver'||k==='cage'
  const m=new T.Mesh(g,lit?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:k==='paint'?55:k==='glass'?90:shiny?80:15,specular:k==='paint'?0x2c2521:shiny?0x8899aa:0x222222,flatShading:true}))
  m.castShadow=!lit&&k!=='glass';m.receiveShadow=true;m.userData.sund=k;parent.add(m)
  if(k==='tail'&&(parent===body||parent===door))out.tail=m   // Kevin 1.22: bara bilens egna lyktor, inte tillvalens
  if(k==='head'&&(parent===body||parent===door))out.head=m
  return m
 }
 for(const [k,arr] of Object.entries(DATA.static))mesh(k,arr,body)
 door.position.set(...DATA.hinge);body.add(door)
 for(const [k,arr] of Object.entries(DATA.doorL))mesh(k,arr,door,DATA.hinge)
 // tillval från Blender (opt_<sort>_<nr>): en grupp per tillval, garaget (20-tillval.js) väljer vilka som syns
 out.opt={}
 for(const [key,mats] of Object.entries(DATA.opt||{})){const g=new T.Group();g.name='opt_'+key;g.visible=key==='spoiler_1'
  for(const [k,arr] of Object.entries(mats))mesh(k,arr,g);body.add(g);out.opt[key]=g}
 // Kevin 1.20: dekor som sitter på förardörren följer med när den öppnas (Sund WR)
 for(const [key,mats] of Object.entries(DATA.optDoor||{})){const g=new T.Group();g.name='opt_'+key+'_d';g.visible=false
  for(const [k,arr] of Object.entries(mats))mesh(k,arr,g,DATA.hinge);door.add(g);out.opt[key+'_d']=g}
 car.add(body)
 return out
}
const S56=blenderCar(SUND56,{})
// Pilen RS: orange i Blender men lackeras som de andra (paint), kolfiber, rollbur i stål, mörkt glas, ljusbalk bak
const PRS=blenderCar(PILEN,{carbon:0x22252c,cage:0x9aa1aa,glass:0x13222e,liner:0x3a3d44,tail:0xb0101e,head:0xf4fbff})
const sundBody=S56.body,sundDoor=S56.door,pilenBody=PRS.body,pilenDoor=PRS.door
// Kevin 1.11: bakruta på Sund 56 och Pilen RS (där var bara ett svart hål), från takets bakkant ner till sidorutornas bakre hörn
function rearGlass(B,top,low){
 const [tx,ty,tz]=top,[lx,ly,lz]=low,o=.012,g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-tx,ty+o,tz-o,tx,ty+o,tz-o,lx,ly+o,lz-o,-tx,ty+o,tz-o,lx,ly+o,lz-o,-lx,ly+o,lz-o],3));g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshPhongMaterial({color:BASE.glass,shininess:90,specular:0x8899aa,flatShading:true,side:T.DoubleSide}));m.userData.sund='glass';m.receiveShadow=true;B.add(m)}
rearGlass(sundBody,[.597,1.434,-.113],[.748,.89,-.795]);rearGlass(pilenBody,[.541,1.301,.384],[.747,.78,-.638])
// Kevin 1.11: luftintag på taket på Pilen RS. Kevin 1.22: de breda skärmarna (skarm_1, skarm_2) kommer nu från Blender,
// och hjulen flyttas ut under dem
const HJUL_UT={0:[0,.04,.11],1:[0,.05,.13],2:[0,.02,.09],3:[.03,.08,.15]},hjulX=(m,k)=>.9+(HJUL_UT[m]?.[+(k||'')[6]||0]||0)
// Kevin 1.22: skylten sitter olika långt bak på bilarna, och lågt under flaket på lastbilen (vars mått är uppskalade)
function platta(p,m){if(m===5){p.position.set(0,.65/1.55,3.425/1.8);p.scale.set(1/1.2,1/1.55,1/1.8)}else if(m===8){p.position.set(0,.985/1.75,5.03/2.25);p.scale.set(1/1.3,1/1.75,1/2.25)}else{p.position.set(.016,.724,{2:2.29,3:2.13,6:2.228,9:2.3,10:2.12,11:2.314}[m]??2.355);p.scale.set(1,1,1)}}
{const g=new T.Group();g.name='opt_tak_1';g.visible=false;const cb=new T.MeshPhongMaterial({color:0x1b1d22,shininess:70,specular:0x556677,flatShading:true})
 const sc=new T.Mesh(new T.BoxGeometry(.56,.13,.62),cb);sc.position.set(0,1.37,.85);sc.rotation.x=-.06;g.add(sc)
 const mouth=new T.Mesh(new T.BoxGeometry(.46,.085,.02),new T.MeshBasicMaterial({color:0x050506}));mouth.position.set(0,1.375,1.165);g.add(mouth)
 pilenBody.add(g);PRS.opt.tak_1=g}
// William 0.160: hemlig takdel till Pilen RS (låses upp av ett achievement): en jättestor gammal gädda surrad på taket.
{const g=new T.Group();g.name='opt_takfisk_1';g.visible=false;const L=3.5,N=26,R=16,pos=[],col=[],K=c=>new T.Color(c),rygg=K(0x3c4f26),sida=K(0x6b7d35),flack=K(0xd2cf7a),buk=K(0xe9e2bd),gam=K(0x8d9678)
 // [läge längs kroppen 0 = nos .. 1 = stjärtrot, halva höjden, halva bredden, mittens höjd]
 const PR=[[0,.035,.1,-.02],[.05,.06,.15,-.02],[.12,.09,.165,0],[.19,.15,.19,.02],[.25,.23,.235,.03],[.36,.29,.275,.02],[.5,.315,.29,0],[.64,.285,.255,0],[.76,.21,.18,.01],[.87,.125,.09,.02],[1,.085,.04,.03]]
 const prof=t=>{let i=0;while(i<PR.length-2&&t>PR[i+1][0])i++;const a=PR[i],b=PR[i+1],k=(t-a[0])/(b[0]-a[0]),s=k*k*(3-2*k);return [1,2,3].map(j=>a[j]+(b[j]-a[j])*s)}
 const boj=t=>.1*Math.sin(t*3.6),pkt=(i,j)=>{const t=i/N,[h,b,m]=prof(t),v=j/R*2*Math.PI;return [Math.sin(v)*b+boj(t),m+Math.cos(v)*h,L*(.5-t)]}
 const farg=(i,j)=>{const v=Math.abs(Math.sin((j+.5)/R*Math.PI)),u=1-Math.cos((j+.5)/R*2*Math.PI)*.5-.5,q=((i*7+j*13)%11);const c=u<.22?rygg.clone():u<.74?sida.clone().lerp(rygg,.35*(1-v)):buk.clone();if(u>.12&&u<.72&&i>5&&(q===0||q===4||q===8))c.lerp(flack,.8);if(i>4&&(i*5+j*3)%17===0)c.lerp(gam,.6);return c}
 const tri=(a,b,c,f)=>{pos.push(...a,...b,...c);for(let i=0;i<3;i++)col.push(f.r,f.g,f.b)}
 for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=pkt(i,j),b=pkt(i+1,j),c=pkt(i+1,j+1),d=pkt(i,j+1),f=farg(i,j);tri(a,c,b,f);tri(a,d,c,f)}
 for(let j=0;j<R;j++)tri(pkt(0,j),[boj(0),-.02,L/2+.03],pkt(0,j+1),sida)
 // fenor: ryggfena och analfena långt bak, kluven stjärt, bröst- och bukfenor. Varje fena är en solfjäder med strålar.
 const fena=(p,rad,ben=0xa8592c)=>{const a=K(ben),b=K(0x5a4a26);for(let i=0;i<rad.length-1;i++)tri(p,rad[i],rad[i+1],i%2?a:a.clone().lerp(b,.45))}
 const X=t=>boj(t),Z=t=>L*(.5-t)
 fena([X(.74),.17,Z(.74)],[[X(.7),.2,Z(.7)],[X(.72),.5,Z(.735)],[X(.76),.56,Z(.78)],[X(.8),.53,Z(.82)],[X(.84),.42,Z(.85)],[X(.86),.14,Z(.86)]])
 fena([X(.78),-.12,Z(.78)],[[X(.74),-.18,Z(.74)],[X(.78),-.36,Z(.79)],[X(.83),-.38,Z(.83)],[X(.87),-.27,Z(.86)],[X(.87),-.09,Z(.87)]])
 fena([X(.96),.03,Z(.96)],[[X(1),.1,Z(1)],[X(1)+.03,.34,Z(1.06)],[X(1)+.07,.46,Z(1.13)],[X(1)+.05,.24,Z(1.1)],[X(1)+.03,.04,Z(1.065)],[X(1)+.05,-.16,Z(1.1)],[X(1)+.07,-.38,Z(1.13)],[X(1)+.03,-.26,Z(1.06)],[X(1),-.05,Z(1)]])
 for(const s of [-1,1]){fena([X(.28)+s*.2,-.1,Z(.28)],[[X(.28)+s*.27,-.04,Z(.29)],[X(.3)+s*.46,-.1,Z(.34)],[X(.3)+s*.44,-.17,Z(.37)],[X(.3)+s*.3,-.18,Z(.35)]]);fena([X(.55)+s*.17,-.24,Z(.55)],[[X(.55)+s*.24,-.2,Z(.56)],[X(.57)+s*.36,-.25,Z(.61)],[X(.57)+s*.3,-.29,Z(.63)]])}
 const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('color',new T.Float32BufferAttribute(col,3));ge.computeVertexNormals()
 const kropp=new T.Mesh(ge,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:55,specular:0x55604a,side:T.DoubleSide})),f=new T.Group();f.add(kropp)
 const M=c=>new T.MeshPhongMaterial({color:c,flatShading:true,shininess:60}),bit=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);f.add(q);return q},kub=new T.BoxGeometry(1,1,1),kl=new T.SphereGeometry(1,10,8)
 const mun=M(0x5a1f1c),tand=M(0xf4f0dc),svart=M(0x0c0d0e),guld=M(0xe8b92e),stal=M(0xb9c0c7),rem=M(0xd8662a),mork=M(0x24272c)
 for(const s of [-1,1]){bit(kub,mun,X(.08)+s*.15,-.035,Z(.08),.03,.035,.44).rotation.y=s*.1;for(let i=0;i<7;i++){const q=bit(new T.ConeGeometry(.014,.055,4),tand,X(.03+i*.018)+s*(.118+i*.008),-.02+(i%2?.02:-.03),Z(.02+i*.019));if(i%2)q.rotation.x=Math.PI}
  bit(kl,guld,X(.17)+s*.155,.1,Z(.165),.035,.05,.055);bit(kl,svart,X(.17)+s*.178,.102,Z(.163),.018,.03,.03)
  const lock=bit(new T.TorusGeometry(.17,.012,5,12,2.6),M(0x4a5a2a),X(.25)+s*.232,.02,Z(.255));lock.rotation.set(0,Math.PI/2,0);lock.rotation.z=s>0?-1.3:-1.3}
 // gamla drag som sitter kvar i käften, ett ärr och surrningen över taket
 {const d=bit(kl,stal,X(.05)-.2,-.1,Z(.06),.02,.075,.035);d.rotation.z=.3;bit(kl,M(0xd23a2a),X(.09)+.21,-.11,Z(.09),.03,.03,.08);bit(new T.TorusGeometry(.03,.006,4,8,4),stal,X(.09)+.21,-.17,Z(.1));bit(kub,M(0xc9b9a0),X(.45)+.265,.09,Z(.45),.02,.02,.3).rotation.x=.5}
 for(const t of [.4,.66]){const [h,b,m]=prof(t),q=new T.Mesh(new T.TorusGeometry(1,.035,4,18),rem);q.position.set(X(t),m-.01,Z(t));q.scale.set(b+.02,h+.02,1.1);f.add(q);bit(kub,mork,X(t),-.32,Z(t),1.02,.05,.07);for(const s of [-1,1])bit(kub,mork,X(t)+s*.42,-.36,Z(t),.07,.1,.12)}
 f.position.set(0,1.72,.75);f.rotation.y=Math.PI;f.traverse(m=>{if(m.isMesh)m.castShadow=true});g.add(f);pilenBody.add(g);PRS.opt.takfisk_1=g}
// William 0.263: hemlig takdel nummer två: en festhatt (låses upp av ett achievement)
{const g=new T.Group();g.name='opt_takhatt_1';g.visible=false;const M=c=>new T.MeshPhongMaterial({color:c,flatShading:true,shininess:50}),H=1.25,R=.46,N=8
 for(let i=0;i<N;i++){const a=R*(1-i/N),b=R*(1-(i+1)/N),m=new T.Mesh(new T.CylinderGeometry(Math.max(.012,b),a,H/N,18,1,true),M([0xffd21f,0xe8327c,0x2aa8ff,0xf4f4f4][i%4]));m.position.y=H/N*(i+.5);g.add(m)}
 for(let i=0;i<14;i++){const k=.1+(i*5%14)/18,r=R*(1-k)+.01,m=new T.Mesh(new T.SphereGeometry(.04,8,6),M([0xf4f4f4,0x46e06a,0xff7a2a][i%3]));m.position.set(Math.cos(i*2.4)*r,H*k,Math.sin(i*2.4)*r);g.add(m)}
 for(let i=0;i<12;i++){const m=new T.Mesh(new T.IcosahedronGeometry(.075,0),M([0xff5a9a,0x46e0ff,0xffe04a][i%3]));m.position.set(Math.cos(i*2.4)*.08,H+.02+(i%4)*.035,Math.sin(i*2.4)*.08);g.add(m)}
 {const m=new T.Mesh(new T.TorusGeometry(R,.035,6,20),M(0xe8b92e));m.rotation.x=Math.PI/2;m.position.y=.02;g.add(m);for(const s of [-1,1]){const q=new T.Mesh(new T.BoxGeometry(.5,.02,.05),M(0x24272c));q.position.set(s*.42,-.02,0);q.rotation.z=-s*.12;g.add(q)}}
 const f=new T.Group();f.add(...g.children.slice());f.position.set(0,1.36,.55);f.rotation.x=-.1;f.traverse(m=>{if(m.isMesh)m.castShadow=true});g.add(f);pilenBody.add(g);PRS.opt.takhatt_1=g}
// William 1.07 / Kevin 1.17: Coral Ivory-lacken på Pilen RS (när lacken är #ff5a2d). Hela karossen får en ritad lackering:
// korall, marinblått, elfenben och turkos i vågor, med sponsortext på dörrar, huv, tak och bak. Bilden läggs på samma ytor
// som lacken (samma geometri), så att den följer med när dörren öppnas och när bilen blir bucklig.
const CORAL='#ff5a2d',coralTxt=[]
{const S=418,W=2048,cv=document.createElement('canvas');cv.width=W;cv.height=2560;const c=cv.getContext('2d')   // S = pixlar per meter
 const NAVY='#14263a',IVORY='#fff3e2',TEAL='#1fb6ad'
 const box=(x,y,w,h,fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.fillStyle=CORAL;c.fillRect(0,0,w,h);fn();c.restore()}
 const text=(t,x,y,size,col,wide,font='italic 900 ')=>{c.font=font+size+'px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,wide)}
 const wave=z=>{const k=Math.max(0,Math.min(1,(z+2.3)/3)),e=k*k*(3-2*k);return .36+.52*e+.045*Math.sin(z*2.6)}   // höjd (m) där det blå slutar, z = -2.3 fram, 2.3 bak
 // sidorna: dir 1 = fronten till vänster i bilden, -1 = fronten till höger
 const side=(y0,dir)=>box(0,y0,W,512,()=>{
  const X=z=>W/2+dir*z*S,Y=y=>512-(y-.15)*S
  const fill=(col,off)=>{c.fillStyle=col;c.beginPath();c.moveTo(X(-2.45),512);for(let z=-2.45;z<=2.46;z+=.05)c.lineTo(X(z),Y(wave(z)+off));c.lineTo(X(2.45),512);c.fill()}
  fill(TEAL,.115);fill(CORAL,.085);fill(IVORY,.06);fill(NAVY,0)
  text('CORAL IVORY',X(.2),Y(.6),88,IVORY,600)
  text('REDERI · KVICKSUND',X(.2),Y(.465),32,TEAL,500)
  text('PAPA',X(2.13),Y(.62),42,IVORY,135);text('JUN',X(2.13),Y(.51),42,IVORY,135);text('PIREN',X(-2.12),Y(.64),32,IVORY,130);text('RACING',X(-2.12),Y(.56),32,IVORY,130)
 })
 side(0,1);side(512,-1)
 // huven: läses när man står framför bilen (z från -2.45 till 0)
 const ship=(x,y,k,col)=>{c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=col;c.beginPath();c.moveTo(-60,0);c.lineTo(66,0);c.lineTo(48,24);c.lineTo(-50,24);c.fill();c.fillRect(-46,-34,26,30);c.fillRect(-40,-48,10,12);for(let i=0;i<4;i++)c.fillRect(-12+i*15,-16,12,13);c.lineWidth=5;c.strokeStyle=col;c.beginPath();for(let i=-70;i<=76;i+=4)c.lineTo(i,36+4*Math.sin(i*.16));c.stroke();c.restore()}
 const curve=(col,x,w,h)=>{c.fillStyle=col;c.beginPath();const f=y=>x+70*Math.sin(y/h*2.6);for(let y=0;y<=h;y+=16)c.lineTo(f(y),y);for(let y=h;y>=0;y-=16)c.lineTo(f(y)+w,y);c.fill()}
 box(0,1024,1024,1024,()=>{
  curve(NAVY,600,190,1024);curve(IVORY,800,26,1024);curve(TEAL,836,14,1024)
  const y=z=>(-z)*S   // nära vindrutan = överst
  c.fillStyle=NAVY;c.fillRect(512-310,y(-1.97)-50,620,100);c.fillStyle=IVORY;c.fillRect(512-310,y(-1.97)-58,620,8);c.fillRect(512-310,y(-1.97)+50,620,8)
  text('CORAL IVORY',512,y(-1.97)+4,70,IVORY,570)
  ship(330,y(-1.0),1.25,IVORY)
 })
 // taket och bakluckan: läses när man kör bakom bilen (z från 0 till 2.45)
 box(1024,1024,1024,1024,()=>{
  curve(NAVY,250,190,1024);curve(IVORY,450,26,1024);curve(TEAL,486,14,1024)
  const y=z=>z*S
  c.fillStyle=NAVY;c.fillRect(0,y(1.62),1024,1024)
  c.fillStyle=IVORY;c.fillRect(0,y(1.62)-14,1024,14)
  c.fillStyle=NAVY;c.fillRect(512-240,y(.82)-60,480,120)
  text('CORAL IVORY',512,y(.82)+4,60,IVORY,440)
  text('MÄLAREN RUNT',512,y(2.08),54,IVORY,560)
 })
 // fram och bak
 box(0,2048,1024,512,()=>{const Y=y=>512-(y-.15)*S;c.fillStyle=TEAL;c.fillRect(0,Y(.475),1024,512);c.fillStyle=CORAL;c.fillRect(0,Y(.445),1024,512);c.fillStyle=IVORY;c.fillRect(0,Y(.42),1024,512);c.fillStyle=NAVY;c.fillRect(0,Y(.36),1024,512)})
 box(1024,2048,1024,512,()=>{c.fillStyle=NAVY;c.fillRect(0,0,1024,512)})
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const mat=new T.MeshPhongMaterial({map:tex,shininess:60,specular:0x3a332e,flatShading:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 car.updateMatrixWorld(true);const inv=pilenBody.matrixWorld.clone().invert(),paint=[]
 pilenBody.traverse(m=>{if(m.isMesh&&m.material.color?.getHex()===red)paint.push(m)})
 for(const m of paint){
  if(m.geometry.index)m.geometry=m.geometry.toNonIndexed()
  const p=m.geometry.attributes.position,uv=new Float32Array(p.count*2),M=inv.clone().multiply(m.matrixWorld),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],e=new T.Vector3(),f=new T.Vector3()
  for(let i=0;i<p.count;i+=3){
   for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,i+k).applyMatrix4(M)
   const n=e.subVectors(v[1],v[0]).cross(f.subVectors(v[2],v[0])).normalize(),ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z),mz=(v[0].z+v[1].z+v[2].z)/3,mx=v[0].x+v[1].x+v[2].x
   for(let k=0;k<3;k++){const {x,y,z}=v[k];let X,Y
    if(ay>=ax&&ay>=az*.6){if(mz<-.3){X=512-x*S;Y=1024+Math.max(0,-z)*S}else{X=1536+x*S;Y=1024+Math.max(0,z)*S}}
    else if(ax>=az){const l=mx<0;X=W/2+(l?1:-1)*z*S;Y=(l?0:512)+512-(y-.15)*S}
    else{X=mz<0?512-x*S:1536+x*S;Y=2560-(y-.15)*S}
    uv[(i+k)*2]=X/W;uv[(i+k)*2+1]=1-Y/2560}
  }
  m.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  const o=new T.Mesh(m.geometry,mat);o.position.copy(m.position);o.rotation.copy(m.rotation);o.scale.copy(m.scale);o.receiveShadow=true;o.visible=false;o.userData.livery=true
  m.parent.add(o);coralTxt.push(o)}}
// Kevin 1.40: ICA-lacken (när lacken är #e2001a). Pilen RS får en ritad lackering på samma ytor som Coral Ivory. Lastbilen blir vit med
// röd hytt och ICA på skåpet, dörrarna och släpet.
const FAGEL='#6fc3f7',fagTxt=[],arFagel=c=>String(c).toLowerCase()===FAGEL||!!lackAv(c)   // William 0.226
const ICARED='#e2001a',icaTxt=[],dekTxt=[],dekDolj=c=>arFagel(c)||arIca(c)||arRb1(c)||String(c).toLowerCase()===CORAL,arIca=c=>String(c).toLowerCase()===ICARED
const icaLoggan=(c,x,y,w,bg=ICARED,fg='#ffffff')=>{const h=w*.44;c.save();c.translate(x,y);if(bg){c.fillStyle=bg;c.beginPath();c.ellipse(0,0,w/2,h/2,0,0,7);c.fill()}c.fillStyle=fg;c.font='italic 900 '+h*.74+'px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('ICA',-w*.015,h*.05,w*.78);c.restore()}
{const S=418,W=2048,cv=document.createElement('canvas');cv.width=W;cv.height=2560;const c=cv.getContext('2d'),VIT='#fbfaf6',MORK='#a30013',GUL='#ffcb2e',GRON='#3f9b3a'
 const box=(x,y,w,h,fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.fillStyle=ICARED;c.fillRect(0,0,w,h);fn();c.restore()}
 const text=(t,x,y,size,col,wide)=>{c.font='italic 900 '+size+'px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,wide)}
 const varor=(x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k)   // äpple, banan och morot
  c.fillStyle='#d8261c';c.beginPath();c.arc(-60,0,24,0,7);c.fill();c.fillStyle=GRON;c.beginPath();c.ellipse(-50,-27,13,6,-.6,0,7);c.fill()
  c.strokeStyle=GUL;c.lineWidth=17;c.lineCap='round';c.beginPath();c.arc(0,-28,36,.5,2.6);c.stroke()
  c.fillStyle='#f28a1e';c.beginPath();c.moveTo(42,-14);c.lineTo(68,-22);c.lineTo(86,28);c.fill();c.fillStyle=GRON;for(const q of [-10,0,10]){c.beginPath();c.ellipse(52+q*.6,-30,5,15,q*.04,0,7);c.fill()}c.restore()}
 const sida=(y0,dir)=>box(0,y0,W,512,()=>{const X=z=>W/2+dir*z*S,Y=y=>512-(y-.15)*S
  const svep=(col,a,b)=>{c.fillStyle=col;c.beginPath();c.moveTo(X(a),0);c.lineTo(X(a+.55),0);c.quadraticCurveTo(X(a+.2),Y(.6),X(b),512);c.lineTo(X(b-.6),512);c.quadraticCurveTo(X(a-.35),Y(.6),X(a),0);c.fill()}
  c.fillStyle=VIT;c.beginPath();c.moveTo(X(1.05),0);c.quadraticCurveTo(X(.6),Y(.6),X(-.3),512);c.lineTo(X(2.45),512);c.lineTo(X(2.45),0);c.fill()
  svep(MORK,.6,-.35);c.fillStyle=GUL;c.fillRect(X(dir>0?-2.45:2.45),Y(.3),W,10)
  icaLoggan(c,X(-.02),Y(.6),310,VIT,ICARED);icaLoggan(c,X(2.06),Y(.68),170);text('NÄRA BRON',X(.72),Y(.5),40,ICARED,225)
  text('JOCKES RACING',X(-1.95),Y(.6),26,VIT,190)})
 sida(0,1);sida(512,-1)
 box(0,1024,1024,1024,()=>{const y=z=>-z*S;c.fillStyle=VIT;c.beginPath();c.moveTo(300,0);c.lineTo(724,0);c.lineTo(860,1024);c.lineTo(164,1024);c.fill();icaLoggan(c,512,y(-1.9),330);varor(512,y(-1.0),1.5);c.fillStyle=GUL;c.fillRect(160,y(-2.2),704,12)})
 box(1024,1024,1024,1024,()=>{const y=z=>z*S;c.fillStyle=VIT;c.fillRect(0,y(1.5),1024,1024);icaLoggan(c,512,y(.72),420,VIT,ICARED);icaLoggan(c,512,y(1.98),330);c.fillStyle=GUL;c.fillRect(0,y(1.5)-12,1024,12)})
 box(0,2048,1024,512,()=>{c.fillStyle=VIT;c.fillRect(0,512-(.42-.15)*S,1024,512);c.fillStyle=GUL;c.fillRect(0,512-(.44-.15)*S,1024,9)})
 box(1024,2048,1024,512,()=>{icaLoggan(c,512,512-(.62-.15)*S,230,VIT,ICARED)})
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const mat=new T.MeshPhongMaterial({map:tex,shininess:60,specular:0x3a332e,flatShading:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 for(const m of coralTxt){const o=m.clone();o.material=mat;o.visible=false;o.userData={livery:true};m.parent.add(o);icaTxt.push(o)}
 // William 0.226: himmelslacken. Ljusblå med vita moln, ritas första gången någon har den
 fagTxt.rita=()=>{if(fagTxt.mat)return;const cv=document.createElement('canvas');cv.width=1024;cv.height=1280;const c=cv.getContext('2d');c.scale(.5,.5);let fro=11;const rnd=()=>{fro=(fro*16807)%2147483647;return fro/2147483647}
  const him=(x,y,w,h,fn,uppat)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2f8fe0');g.addColorStop(uppat?1:.62,uppat?'#58b1f2':'#7fcbfa');if(!uppat)g.addColorStop(1,'#d3effd');c.fillStyle=g;c.fillRect(0,0,w,h);fn();c.restore()}
  const moln=(x,y,r)=>{const P=[[-1.5,.12,.55],[-.85,-.22,.75],[0,-.5,1],[.9,-.2,.8],[1.6,.14,.5],[.35,.1,.8],[-.5,.14,.7]];c.fillStyle='#b9dcf2';for(const [a,b,k] of P){c.beginPath();c.arc(x+a*r,y+b*r+r*.16,k*r,0,7);c.fill()}c.fillStyle='#ffffff';for(const [a,b,k] of P){c.beginPath();c.arc(x+a*r,y+b*r-r*.04,k*r*.95,0,7);c.fill()}}
  const fagel=(x,y,k,f='#12324f')=>{c.strokeStyle=f;c.lineWidth=k*.16;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-k,y-k*.18);c.quadraticCurveTo(x-k*.45,y-k*.62,x,y);c.quadraticCurveTo(x+k*.45,y-k*.62,x+k,y-k*.18);c.stroke()}
  const sida=(y0,dir)=>him(0,y0,W,512,()=>{const X=z=>W/2+dir*z*S,Y=y=>512-(y-.15)*S
   for(const [z,y,r] of [[-2.1,.4,58],[-1.35,.7,40],[-.75,.32,62],[1.0,.3,70],[1.75,.72,52],[2.3,.36,60],[.35,1.02,34]])moln(X(z),Y(y),r)
   c.font='italic 900 104px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.lineWidth=16;c.strokeStyle='#ffffff';c.strokeText('FÅGELN',X(.16),Y(.62),560);c.fillStyle='#12324f';c.fillText('FÅGELN',X(.16),Y(.62),560)
   for(const [z,y,k] of [[-1.75,.62,34],[-1.5,.52,22],[1.35,.62,26]])fagel(X(z),Y(y),k)})
  sida(0,1);sida(512,-1)
  him(0,1024,1024,1024,()=>{const y=z=>-z*S;for(let i=0;i<9;i++)moln(150+(i*317)%760,y(-.4-i*.24),44+rnd()*44);fagel(512,y(-1.35),190);fagel(512,y(-1.35)-10,170,'#ffffff')},true)
  him(1024,1024,1024,1024,()=>{const y=z=>z*S;for(let i=0;i<10;i++)moln(140+(i*421)%760,y(.15+i*.24),42+rnd()*46);fagel(512,y(.95),200);fagel(512,y(.95)-10,180,'#ffffff')},true)
  him(0,2048,1024,512,()=>{for(let i=0;i<6;i++)moln(90+i*170,512-(.28+(i%2)*.14-.15)*S,46)});him(1024,2048,1024,512,()=>{for(let i=0;i<6;i++)moln(90+i*170,512-(.3+(i%2)*.2-.15)*S,46)})
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;fagTxt.mat=new T.MeshPhongMaterial({map:t,shininess:70,specular:0x3a4048,flatShading:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})}
 for(const m of coralTxt){const o=m.clone();o.visible=false;o.userData={livery:true};m.parent.add(o);fagTxt.push(o)}
 // Kevin 0.152: dekalerna (dekor.js) ligger på samma ytor. Bilden ritas först när någon väljer den
 for(const m of coralTxt){const o=m.clone();o.visible=false;o.userData={livery:true};m.parent.add(o);dekTxt.push(o)}}
// skyltarna på lastbilen och släpet. De heter ica_last / ica_hytt, så att slap() hittar dem även i kopior (andra spelares lastbilar)
function icaLastbil(){
 const duk=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;fn(cv.getContext('2d'),w,h);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshLambertMaterial({map:t})}
 const text=(c,t,x,y,s,f,w)=>{c.font='italic 900 '+s+'px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(t,x,y,w)}
 const lang=duk(2048,700,(c,w,h)=>{c.fillStyle='#fbfaf6';c.fillRect(0,0,w,h);c.fillStyle=ICARED;c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.72);c.quadraticCurveTo(w*.45,h*1.02,w,h*.62);c.lineTo(w,h);c.fill();c.fillStyle='#ffcb2e';c.beginPath();c.moveTo(0,h*.72);c.quadraticCurveTo(w*.45,h*1.02,w,h*.62);c.lineTo(w,h*.58);c.quadraticCurveTo(w*.45,h*.98,0,h*.69);c.fill();icaLoggan(c,w*.29,h*.4,900);text(c,'NÄRA BRON',w*.74,h*.32,120,ICARED,900);text(c,'Alltid nära i Kvicksund',w*.74,h*.51,56,'#2c2f35',860)})
 const kort=duk(700,760,(c,w,h)=>{c.fillStyle='#fbfaf6';c.fillRect(0,0,w,h);icaLoggan(c,w/2,h*.4,600);text(c,'NÄRA BRON',w/2,h*.72,76,ICARED,560);c.fillStyle='#ffcb2e';c.fillRect(0,h*.86,w,14);c.fillStyle=ICARED;c.fillRect(0,h*.88,w,h)})
 const dorr=duk(512,226,(c,w,h)=>{c.fillStyle=ICARED;c.fillRect(0,0,w,h);icaLoggan(c,w/2,h/2,480,'#fbfaf6',ICARED)})
 const skylt=(p,n,m,w,h,x,y,z,r)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.y=r;o.name=n;o.visible=false;o.receiveShadow=true;p.add(o)}
 for(const s of [-1,1]){skylt(truckBody,'ica_last',lang,7.1,2.3,s*1.312,2.68,1.25,s*Math.PI/2);skylt(trailerBody,'ica_last',lang,8,2.3,s*1.312,2.68,11.6,s*Math.PI/2);skylt(truckBody,'ica_hytt',dorr,.95,.42,s*1.3,1.83,-4.25,s*Math.PI/2)}
 skylt(truckBody,'ica_last',kort,2.1,2.28,0,2.66,5.085,0);skylt(trailerBody,'ica_last',kort,2.1,2.28,0,2.66,15.885,0)
}
// Kevin 1.17: avgasrören på Pilen RS. Korta blanka pipor med rullad kant på en mörk platta. Insidan är sotig och blir svart inåt.
{const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),q=c.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#000');q.addColorStop(.62,'#050506');q.addColorStop(.8,'#1a1614');q.addColorStop(1,'#4a413a');c.fillStyle=q;c.fillRect(0,0,64,64)
 const hole=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv)}),steel=new T.MeshPhongMaterial({color:0xaab0b8,shininess:110,specular:0xffffff,side:T.DoubleSide}),plateM=new T.MeshPhongMaterial({color:0x0c0d11,shininess:20,specular:0x222222})
 const prof=[[.049,0],[.049,.036],[.0475,.042],[.044,.044],[.041,.041],[.040,.012]].map(([r,y])=>new T.Vector2(r,y))
 for(const s of [-1,1]){
  const pg=new T.BoxGeometry(.27,.135,.012);pg.translate(s*.31,.41,2.344);const pm=new T.Mesh(pg,plateM);pm.userData.stel=[s*.31,.41,2.35];pilenBody.add(pm)
  for(const x of [.255,.365]){
   const g=new T.LatheGeometry(prof,20);g.rotateX(Math.PI/2);g.translate(s*x,.41,2.349);const t=new T.Mesh(g,steel);t.castShadow=true;t.userData.stel=[s*.31,.41,2.35];pilenBody.add(t)
   const d=new T.CircleGeometry(.0415,20);d.translate(s*x,.41,2.362);const dm=new T.Mesh(d,hole);dm.userData.stel=[s*.31,.41,2.35];pilenBody.add(dm)}}}
// lite tomgångsrök ur rören när en Pilen RS står still med motorn igång (egen bil och andras)
const idle={list:[],m:null,last:new WeakMap(),v:new T.Vector3(),d:new T.Object3D()}
function idleSmoke(g,t){
 if(t-(idle.last.get(g)||0)<.2||idle.list.length>=90)return
 idle.last.set(g,t);g.updateMatrixWorld()
 for(const s of [-1,1]){const p=g.localToWorld(idle.v.set(s*.31,.41,2.42)).clone(),q=g.localToWorld(idle.v.set(s*.31,.41,3.42)).sub(p)
  idle.list.push({p,q,t,r:Math.random()-.5,r2:Math.random()})}
}
function idleFrame(t){
 idle.list=idle.list.filter(o=>t-o.t<1.7)
 if(!idle.m){if(!idle.list.length)return;idle.m=new T.InstancedMesh(new T.IcosahedronGeometry(.5,2),new T.MeshBasicMaterial({color:0xd9dade,transparent:true,opacity:.075,depthWrite:false}),92);idle.m.frustumCulled=false;scene.add(idle.m)}
 idle.m.count=idle.list.length
 idle.list.forEach((o,i)=>{const b=(t-o.t)/1.7,d=idle.d,k=1-(1-b)**2;d.position.copy(o.p).addScaledVector(o.q,.42*k);d.position.y+=.28*b*b+.05*b;d.position.x+=o.r*.22*b;d.position.z+=o.r2*.12*b
  d.scale.setScalar((.06+.15*k)*(.8+.4*o.r2)*(b>.65?(1-b)/.35:1));d.updateMatrix();idle.m.setMatrixAt(i,d.matrix)})
 idle.m.instanceMatrix.needsUpdate=true
}
// Kevin: Gnistan är en lätt driftbil från Blender. Kevin 1.22: ny modell (blender/build_gnistan_ny.py) med intercooler, störtbåge och dragöglor
const GNS=blenderCar(GNISTAN,{carbon:0x22252c,liner:0x3a3d44,cage:0xb9bfc6,hook:0xe02020,core:0x8f979f,motor:0x5a6068}),gnistanBody=GNS.body,gnistanDoor=GNS.door
let gnistanTail=GNS.tail,gnistanHead=GNS.head
// Kevin 0.43: Sidvind GT är en elbil från Blender (slät nos, ljuslister, glastak, blå detaljer)
const SVD=blenderCar(SIDVIND,{accent:0x29d6ff,carbon:0x1b1e24,liner:0x3a3d44,glass:0x13222e,tail:0xb0101e,head:0xf2fbff}),sidvindBody=SVD.body,sidvindDoor=SVD.door
let sidvindTail=SVD.tail,sidvindHead=SVD.head
// Kevin 1.15: Viken 4×4 är en stor pickup från Blender (flakkåpa, dragspeglar, ljusramp). Den är byggd i riktig storlek,
// så den skalas tillbaka med Vikens mått i garaget (bredd 1.04, höjd 1.25, längd 1.16). Hjulen är spelets vanliga.
const VKC=Object.fromEntries(Object.entries(VIKEN.colors).map(([k,v])=>[k,parseInt(v.slice(1),16)]));delete VKC.paint
const VKN=blenderCar(VIKEN,VKC),vikenBody=VKN.body,vikenDoor=VKN.door   // Kevin 1.16: egen förardörr och urholkad kupé
vikenBody.scale.set(1/1.04,1/1.25,1/1.16)
let vikenTail=VKN.tail
// Kevin 1.20: Sund WR är en rallybil från Blender (skärmbreddare, störtbur, hasplåt). Den står högre och har större hjul.
const WRC=blenderCar(SUNDWR,{plastic:0x24272d,cage:0xd9dde2,accent:0xf2b632,flap:0xb42123}),wrBody=WRC.body,wrDoor=WRC.door
let wrTail=WRC.tail,wrHead=WRC.head
// Filip 1.42: Tjuren V12, en låg sportbil med motorn i mitten (tjuren.js, byggd av bygg-tjuren.py). Dörrarna öppnas uppåt.
const TJU=blenderCar(TJUREN,{carbon:0x1d2026,glass:0x13222e,liner:0x2c2f36,trim:0x23262d,tail:0xb0101e,head:0xf4fbff}),tjurBody=TJU.body,tjurDoor=TJU.door
let tjurTail=TJU.tail,tjurHead=TJU.head
// William 0.180: skåpbilen. Verklig storlek, så den skalas tillbaka med måtten i garage.js
const SKP=blenderCar(SKAPBIL,{vit:0xf4f3ee,glass:0x13222e,liner:0x4a4d52,tail:0x9a121c}),skapBody=SKP.body,skapDoor=SKP.door,skapTail=SKP.tail,skapHead=SKP.head
skapBody.scale.set(1/1.04,1/1.2,1/1.16);skapBody.add(skapText(T))
// Filip 0.189: Horisont GT (horisont.js, byggd av bygg-horisont.py). Mjuka ytor och lack som speglar himlen (finbil.js), och egna hjul
const HOR=blenderCar(HORISONT,{carbon:0x1d2026,glass:0x13222e,liner:0x2c2f36,trim:0x23262d,tail:0xb0101e,head:0xf4fbff,lins:0xe8f2fa,tail2:0x5a0c12,spegel:0x9fb0be,ok:0xb98a2c}),horBody=HOR.body,horDoor=HOR.door,horTail=HOR.tail,horHead=HOR.head
const horHjul=blenderCar({hinge:[0,0,0],static:HORISONT.hjul,doorL:{}},{silver,disk:0x8d9299,trim:0x23262d}).body;car.remove(horHjul);finbil(T,horHjul)
for(const w of wheels){w.userData.vanliga=[...w.children];const h=horHjul.clone();h.name='egnahjul';h.rotation.y=w.position.x<0?Math.PI:0;h.visible=false;h.traverse(o=>{if(o.isMesh)o.material=o.material.clone()});w.add(h);const f=falgNat(T);f.rotation.y=h.rotation.y;w.add(f)}
// William 0.222: typ = fälgen från verkstaden (falgar.js), 0 = bilens egna hjul. Däcket är det första i hjulet och syns alltid utom på Horisontens egna hjul
const hjulNu=new WeakMap()
function hjulVal(w,m,orig=w,typ=0){const sig=(m===11?1:0)+typ*2;if(hjulNu.get(w)===sig)return;hjulNu.set(w,sig);const h=w.children.find(o=>o.name==='egnahjul'),f=w.children.find(o=>o.name==='nyfalg'),n=orig.userData.vanliga?.length||0
 if(h)h.visible=m===11&&!typ;for(let i=0;i<n;i++)w.children[i].visible=typ?!i:m!==11
 if(f){f.visible=typ>0;if(typ)f.geometry=falgGeo(T,typ)}}
const TJ_CAB=[0,-.215,.3],tjurSwing=s=>s*.95   // kupén sitter lågt och långt bak, dörren vrids uppåt runt gångjärnet
const WR_CAB=[0,.1,0],WR_HJUL=.4/.361   // kupén sitter en decimeter högre upp, hjulen har radien 0,40 m
// Kevin 0.152: var kupén sitter i varje bil. Bärgningsbilen (5) har spelets kupé högt upp i hytten, i verklig storlek (bilens mått är uppskalade).
const kupePlats=(c,m)=>{if(m===10){c.position.set(0,.16,-.36);c.scale.set(1,1,1);return}
 if(m===5){c.position.set(0,.8/1.55,-2.85/1.8);c.scale.set(.93/1.2,.93/1.55,.93/1.8);return}
 c.scale.set(1,1,1);if(m===2)c.position.set(...VK_CAB);else if(m===6)c.position.set(...WR_CAB);else if(m===9)c.position.set(...TJ_CAB);else if(m===11)c.position.set(0,-.07,.03);else c.position.set(0,m===1?-.12:0,m===1?.30:0)}
const VK_CAB=[0,.1,-.17]   // där spelets kupé (stolar, ratt, förare) sitter i Viken: högre upp och lite längre fram
// Kevin: lastbil med släp (bil 8) från blender/build_lastbil.py. Karossen sitter i bilen men skalas tillbaka till verklig
// storlek (spelets bil skalas med fordonets mått i garage.js), släpet är en egen grupp som dras efter kopplingen.
const LBC=Object.fromEntries(Object.entries(LASTBIL.colors).map(([k,v])=>[k,parseInt(v.slice(1),16)]));delete LBC.paint
// Kevin 1.22: ny lastbil (blender/build_lastbil_ny.py) med riktig hytt och fyra sorters last. Lasten och motiven är tillval (TRK.opt)
const TRK=blenderCar({static:LASTBIL.truck,doorL:{},hinge:[0,0,0],opt:LASTBIL.truckOpt},LBC),truckBody=TRK.body
truckBody.scale.set(1/1.3,1/1.75,1/2.25)
const trailerBody=blenderCar({static:LASTBIL.trailer,doorL:{},hinge:[0,0,0],opt:LASTBIL.trailerOpt},LBC).body
car.remove(trailerBody);const trailer=new T.Group();trailer.add(trailerBody);trailerBody.position.z=-LASTBIL.hitch[2];trailer.visible=false;trailer.userData.ingenSno=true;scene.add(trailer)
// Kevin 0.152: bärgningsbilen (bil 5) från Blender (blender/build_bargare.py). Flaket är en egen del som skjuts bakåt (bargSlade) och
// fälls ner (bargFlak). flakStall ställer det, lastLage räknar ut var lasten står. u: 0 uppe–1 nere, w: 0 på flaket–1 på marken.
const BGC=Object.fromEntries(Object.entries(BARGARE.colors).map(([k,v])=>[k,parseInt(v.slice(1),16)]));delete BGC.paint
const BRG=blenderCar({static:BARGARE.static,doorL:{},hinge:[0,0,0],opt:BARGARE.opt},BGC),bargBody=BRG.body,bargFlak=new T.Group(),bargSlade=new T.Group(),bargWheels=[],bargBlink=[]
bargBody.scale.set(1/1.2,1/1.55,1/1.8)
{const f=blenderCar({static:BARGARE.flak,doorL:{},hinge:[0,0,0]},BGC).body,[px,py,pz]=BARGARE.pivot;car.remove(f);f.position.set(-px,-py,-pz);bargSlade.add(f);bargFlak.position.set(px,py,pz);bargFlak.add(bargSlade);bargBody.add(bargFlak)
 const tyre=new T.MeshPhongMaterial({color:BGC.rubber,flatShading:true,shininess:10}),rim=new T.MeshPhongMaterial({color:0xb9bec4,flatShading:true,shininess:60}),hub=new T.MeshPhongMaterial({color:BGC.chrome,flatShading:true,shininess:90})
 for(const w of BARGARE.wheels){const g=new T.Group();for(const [r,b,m] of [[w.r,w.w,tyre],[w.r*.62,w.w+.02,rim],[w.r*.22,w.w+.07,hub]]){const o=new T.Mesh(new T.CylinderGeometry(r,r,b,m===tyre?20:14),m);o.rotation.z=Math.PI/2;o.castShadow=m===tyre;if(m===rim)o.userData.sund='rim';g.add(o)}
  for(let i=0;i<6;i++){const b=new T.Mesh(new T.BoxGeometry(w.w+.045,.04,.04),hub);b.position.set(0,Math.cos(i*Math.PI/3)*w.r*.42,Math.sin(i*Math.PI/3)*w.r*.42);g.add(b)}
  g.position.set(w.x,w.y,w.z);g.rotation.order='YZX';bargBody.add(g);bargWheels.push(g)}
 // skylten på solskyddet
 const cv=document.createElement('canvas');cv.width=512;cv.height=80;const c=cv.getContext('2d');c.fillStyle='#16181d';c.fillRect(0,0,512,80);c.fillStyle='#ffd34a';c.font='900 58px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('BÄRGNING',256,43,480)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const sk=new T.Mesh(new T.PlaneGeometry(1.25,.195),new T.MeshBasicMaterial({map:t}));sk.position.set(0,2.526,-3.672);sk.rotation.set(-.86,Math.PI,0,'YXZ');bargBody.add(sk)
 bargBody.traverse(m=>{if(m.userData.sund==='blink')bargBlink.push(m)})}
const BARGSK=1.18   // hela bärgningsbilen är 18 % större än i Blender, så att den är lika stor som lastbilen (spec i garage.js)
const mjuk=(v,a,b)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)},FLAKUT=3.3,FLAKLUT=.281
function flakStall(M,u){const f=M(bargFlak),s=M(bargSlade);if(!f||!s)return;s.position.z=FLAKUT*mjuk(u,0,.62);f.rotation.x=FLAKLUT*mjuk(u,.38,1)
 const on=u>0&&performance.now()%560<280;for(const b of bargBlink){const c=M(b);if(c)c.material.color.set(u>0?on?0xffb43a:0x6b3206:0xd9821a)}}
// lastens läge i bilens egna mått: [höjd, bakåt, lutning]
globalThis.KVlastLage=lastLage   // Kevin 0.198: mekaniker.js
function lastLage(u,w){
 const lut=FLAKLUT*mjuk(u,.38,1),b=1.05-3.3+FLAKUT*mjuk(u,0,.62)+5.4*w,k=mjuk(b,2.35,4.75),c=Math.cos(lut),s=Math.sin(lut)
 return [BARGSK*Math.max(0,(1-b*s+.10*c)*(1-k)),BARGSK*(3.3+(b<=3.55?b*c+.10*s:3.55*c+b-3.55+.10*s*(1-k))),lut*(1-k)]}
const truckWheels=[],trailerWheels=[]
{const tyre=new T.MeshPhongMaterial({color:LBC.rubber,flatShading:true,shininess:10}),rims=[0,1].map(()=>new T.MeshPhongMaterial({color:LBC.rim,flatShading:true,shininess:60})),hub=new T.MeshPhongMaterial({color:LBC.chrome,flatShading:true,shininess:90})
 for(const w of LASTBIL.wheels){const g=new T.Group(),t=new T.Mesh(new T.CylinderGeometry(w.r,w.r,w.w,16),tyre),h=new T.Mesh(new T.CylinderGeometry(w.r*.58,w.r*.58,w.w+.02,14),rims[+(w.part==='trailer')]),n=new T.Mesh(new T.CylinderGeometry(w.r*.2,w.r*.24,w.w+.07,8),hub)
  t.rotation.z=h.rotation.z=n.rotation.z=Math.PI/2;t.castShadow=true;h.userData.sund='rim';g.add(t,h,n);g.position.set(w.x,w.y,w.z)
  const tr=w.part==='trailer';(tr?trailerBody:truckBody).add(g);(tr?trailerWheels:truckWheels).push(g)}}
// Kevin 1.22: hytten har en riktig insida i modellen (stolar, instrumentbräda, brits). Här läggs det som rör sig eller lyser till:
// ratt, mätare med nålar, skärm, växelspak, mugg, gardin och wunderbaum. Allt syns genom rutorna även utifrån.
const truckNeedles=[],truckTree=[],truckInside=new T.Group(),truckSpin=new T.Group();truckBody.add(truckInside)
{const lam=c=>new T.MeshLambertMaterial({color:c}),lit=c=>new T.MeshBasicMaterial({color:c}),dash=lam(0x1f2228),trim=lam(0x34373e),up=truckInside
 const b=(x0,x1,y0,y1,z0,z1,m)=>{const o=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);up.add(o);return o}
 const tilt=new T.Group();tilt.position.set(-.6,2.2,-4.18);tilt.rotation.x=-1.0;up.add(tilt);tilt.add(truckSpin)
 truckSpin.add(new T.Mesh(new T.TorusGeometry(.23,.02,8,28),dash));{const n=new T.Mesh(new T.CylinderGeometry(.075,.085,.05,16),dash);n.rotation.x=Math.PI/2;truckSpin.add(n)}
 for(const a of [Math.PI/2,-Math.PI/2,Math.PI]){const e=new T.Mesh(new T.BoxGeometry(.045,.18,.02),trim);e.rotation.z=a;e.position.set(Math.sin(-a)*.13,Math.cos(a)*.13,0);truckSpin.add(e)}
 {const c=new T.Mesh(new T.CylinderGeometry(.035,.05,.46,8),dash);c.rotation.x=Math.PI/2;c.position.z=-.25;tilt.add(c)}
 const panel=new T.Group();panel.position.set(-.6,2.27,-4.66);panel.rotation.x=-.55;up.add(panel)
 {const h=new T.Mesh(new T.BoxGeometry(.74,.3,.12),dash);h.position.z=-.062;panel.add(h);const k=new T.Mesh(new T.BoxGeometry(.78,.03,.2),dash);k.position.set(0,.16,-.01);panel.add(k)}
 for(const [x,r] of [[-.21,.11],[.21,.11]]){
  const ring=new T.Mesh(new T.RingGeometry(r,r+.014,28),lit(0xd9dde2));ring.position.set(x,0,.012);panel.add(ring)
  const face=new T.Mesh(new T.CircleGeometry(r,28),lit(0x0c1a24));face.position.set(x,0,.01);panel.add(face)
  for(let i=0;i<9;i++){const t=-2.3+i*4.6/8,m=new T.Mesh(new T.PlaneGeometry(.008,.025),lit(0xffffff));m.position.set(x+Math.sin(t)*r*.82,Math.cos(t)*r*.82,.014);m.rotation.z=-t;panel.add(m)}
  const nd=new T.Group();nd.position.set(x,0,.016);const n=new T.Mesh(new T.PlaneGeometry(.012,r*.85),lit(0xff7a1a));n.position.y=r*.42;nd.add(n);panel.add(nd);truckNeedles.push(nd)}
 for(let i=0;i<4;i++){const m=new T.Mesh(new T.PlaneGeometry(.028,.018),lit([0x3dff7c,0xffc23d,0x3dafff,0xff4242][i]));m.position.set(-.06+i*.04,-.09,.012);panel.add(m)}
 {const m=new T.Mesh(new T.PlaneGeometry(.15,.1),lit(0x14324a));m.position.set(0,.03,.012);panel.add(m)}
 const scr=new T.Group();scr.position.set(.1,2.28,-4.63);scr.rotation.set(-.5,-.3,0);up.add(scr)
 {const fr=new T.Mesh(new T.BoxGeometry(.38,.25,.04),trim);fr.position.z=-.022;scr.add(fr);const sc=new T.Mesh(new T.PlaneGeometry(.35,.21),lit(0x14324a));sc.position.z=.003;scr.add(sc)
  const road=new T.Mesh(new T.PlaneGeometry(.03,.19),lit(0x4fc3ff));road.position.set(.02,-.005,.006);road.rotation.z=.4;scr.add(road)
  const me=new T.Mesh(new T.CircleGeometry(.012,10),lit(0xd6ff36));me.position.set(0,-.05,.008);scr.add(me)}
 for(let i=0;i<6;i++)b(.42+i*.08,.47+i*.08,2.045,2.075,-4.605,-4.585,lit([0x5a6170,0xff5a3d,0x5a6170][i%3]))   // knappar
 b(-1.12,1.12,2.3,3.52,-2.80,-2.77,lam(0x26364a));for(let x=-1.08;x<1.1;x+=.16)b(x,x+.012,2.3,3.52,-2.81,-2.80,lam(0x1b2736))   // gardin framför britsen
 {const st=new T.Mesh(new T.CylinderGeometry(.018,.018,.4,6),trim);st.position.set(.05,1.93,-4.4);st.rotation.x=.3;up.add(st)
  const kn=new T.Mesh(new T.SphereGeometry(.045,10,8),lam(0x15161a));kn.position.set(.05,2.12,-4.34);up.add(kn)}   // växelspak
 {const mug=new T.Mesh(new T.CylinderGeometry(.04,.035,.1,12),lam(0xf1ede4));mug.position.set(.62,2.2,-4.74);up.add(mug)
  const cof=new T.Mesh(new T.CircleGeometry(.034,12),lam(0x3b2416));cof.rotation.x=-Math.PI/2;cof.position.set(.62,2.252,-4.74);up.add(cof)}
 {const g=new T.Group();g.position.set(.3,3.16,-4.6);up.add(g);truckTree.push(g)
  const s1=new T.Mesh(new T.CylinderGeometry(.003,.003,.16,4),lit(0xeeeeee));s1.position.y=-.08;g.add(s1)
  const gr=lam(0x2f9e3a),tr=new T.Mesh(new T.ConeGeometry(.055,.15,3),gr);tr.position.y=-.24;g.add(tr)
  const tr2=new T.Mesh(new T.ConeGeometry(.04,.1,3),gr);tr2.position.y=-.17;g.add(tr2)}
}
icaLastbil()   // Kevin 1.40
const tow={x:0,z:0,ok:false},hv=new T.Vector3()
// William 0.73 (Kevins lista): lastbilen har inget släp från början. Släpet står vid varumottagningen bakom ICA.
// Backa fram till det och tryck E för att koppla (game.js). Frikopplat står det kvar där man lämnade det och är hårt att köra in i.
// hx,hz = kopplingen (släpets främre ände), b = släpets riktning bakifrån och fram, tx,tz = lastbilens koppling just nu.
// Kevin 1.16: det finns alltid fyra släp, samma för alla. Varje spelare kan ha ett (SL.id, -1 = inget) och skickar det i sitt läge (tl).
// Ett släp som ingen har står på sin plats bakom ICA. Lämnar man av det, eller går ut ur spelet, står det där igen.
// Vill två ha samma släp vinner den som har det kopplat, annars den som tog det först.
// William 0.169: släpen är Olles åkeris och står på åkeriets gård (OLLESLAP i platser.js). olle = Berglundssläpets mått och Olles ränder.
// Kör man lastbilen från garaget ser släpet ut som man har valt där, som förut.
const SLAP_HOME=OLLESLAP.map(([x,z,b])=>({x,z,b}))
const SL=globalThis.KVSLAP={id:-1,ts:0,hooked:false,hx:0,hz:0,b:0,L:9.55,olle:true,tx:null,tz:null,of:null,tow,
 list:SLAP_HOME.map((h,i)=>({i,...h,on:true,home:true,ghost:false,box:null,m:null})),
 // släpen som står still (inte bakom någon lastbil) och som man krockar med
 get boxes(){return SL.list.filter(q=>q.on&&!q.ghost&&q.box).map(q=>q.box)},
 // släpet som lastbilen står rätt framför
 near(a){if(SL.tx==null)return null;let r=null,bd=2.4;for(const q of SL.list){if(!q.on)continue;const d=Math.hypot(SL.tx-q.x,SL.tz-q.z);if(d<bd&&Math.cos(a-q.b)>.8){bd=d;r=q}}return r},
 take(q){Object.assign(SL,{id:q.i,ts:globalThis.KVM?.now?.()||Date.now(),hooked:true,hx:q.x,hz:q.z,b:q.b,away:0,olle:!!globalThis.KVPLAYER.loan});SL.L=SL.olle?TRAIL.ax:9.55;tow.x=q.x-Math.cos(q.b)*SL.L;tow.z=q.z-Math.sin(q.b)*SL.L;tow.ok=true},
 drop(){SL.hooked=false},
 home(){SL.id=-1;SL.hooked=false;tow.ok=false}}
function towTrailer(P,menu,dt){
 const show=!menu&&!P.golf&&!P.shop,lan=!!globalThis.KVTJANST?.lastbil(P.loan?.id),drive=(lan||P.model===8&&car.visible&&!P.loan)&&!menu&&!P.small&&!P.golf&&!P.shop
 const L=SL.L,q=P.park||P,a=q.a
 if(P.model===8||!SL.c)SL.c=P.tint;SL.k=KVKIT.kod(8);KVKIT.slap(trailer,SL.k,SL.c)
 if(drive){if(lan){const x=q.x-Math.cos(a)*TRAIL.hitch,z=q.z-Math.sin(a)*TRAIL.hitch;hv.set(x,roadHeight(D,q.roadId??-1,x,z)+.104+(P.park?0:P.airTime?Math.max(0,(P.altitude||0)-roadHeight(D,q.roadId??-1,q.x,q.z)):0),z)}
  else{car.updateMatrixWorld(true);truckBody.localToWorld(hv.set(0,LASTBIL.hitch[1],LASTBIL.hitch[2]))}
  const dx=hv.x-q.x,dz=hv.z-q.z;SL.tx=hv.x;SL.tz=hv.z;SL.of=[dx*Math.cos(a)+dz*Math.sin(a),dz*Math.cos(a)-dx*Math.sin(a)]}
 else{SL.tx=SL.tz=null;if(SL.hooked&&!globalThis.KVTJANST?.drar())SL.hooked=false}   // bytte bil: släpet blir stående där det är
 // vem har vilket släp?
 const own=SLAP_HOME.map(()=>null),better=(p,q)=>!q||p.h>q.h||p.h===q.h&&(p.ts<q.ts||p.ts===q.ts&&p.who<q.who)
 const claims=(globalThis.KVM?.trailers||[]).slice()
 if(SL.id>=0)claims.push({i:SL.id,h:SL.hooked?1:0,x:SL.hx,z:SL.hz,b:SL.b,ts:SL.ts,who:globalThis.KVM?.me||'',me:true,k:SL.k,c:SL.c,olle:SL.olle})
 for(const c of claims)if(better(c,own[c.i]))own[c.i]=c
 if(SL.id>=0&&!own[SL.id].me){SL.home();globalThis.KVslapLost?.('Någon annan tog släpet')}
 // ett släp man ställt av och kört ifrån hamnar på åkeriet igen efter tre minuter, så att det inte är borta för de andra
 if(SL.id>=0&&!SL.hooked){SL.away=Math.hypot(P.x-SL.hx,P.z-SL.hz)>60?(SL.away||0)+dt:0;if(SL.away>180){SL.home();globalThis.KVslapLost?.('Släpet du lämnade står på Olles åkeri igen')}}
 for(const t of SL.list){
  const c=own[t.i],was=t.home;t.home=!c;t.on=!c||!c.h
  const p=c||SLAP_HOME[t.i];t.x=p.x;t.z=p.z;t.b=p.b
  t.olle=!c||!!c.olle
  if(t.olle)t.o??=olleSlap();else if(!t.m){t.m=trailer.clone(true);t.m.traverse(o=>o.layers.set(0));t.m.visible=false;scene.add(t.m)}
  if(!t.olle)KVKIT.slap(t.m,c.k,c.c)   // Kevin 1.22: ett släp ser ut som den som har det har valt, annars vitt
  const M=t.olle?t.o.g:t.m;if(t.m&&t.olle)t.m.visible=false;if(t.o&&!t.olle)t.o.g.visible=false
  M.visible=show&&t.on&&Math.hypot(P.x-t.x,P.z-t.z)<600
  if(!t.on){t.box=null;t.sig='';t.ghost=false;continue}
  const co=Math.cos(t.b),si=Math.sin(t.b),m=t.olle?TRAIL.mid:SL.mid??L/2,w=t.olle?TRAIL.L:SL.half??L/2+1,sig=t.x+','+t.z+','+t.b+t.olle
  if(t.sig!==sig){t.sig=sig;const L=t.olle?TRAIL.ax:9.55,g0=roadHeight(D,-1,t.x,t.z);M.position.set(t.x,g0+.104,t.z);M.rotation.set(Math.atan2(g0-roadHeight(D,-1,t.x-co*L,t.z-si*L),L),-t.b-Math.PI/2,0,'YXZ')
   t.box={x:t.x-co*m,z:t.z-si*m,w,d:1.3,c:co,s:si,h:4,b:t.b}}
  // står man där släpet kommer tillbaka går det att köra igenom tills man har flyttat sig
  if(t.home&&!was)t.ghost=true
  if(t.ghost){const dx=P.x-t.box.x,dz=P.z-t.box.z;if(Math.abs(dx*co+dz*si)>w+4.5||Math.abs(dz*co-dx*si)>4)t.ghost=false}
 }
 trailer.visible=show&&SL.id>=0&&SL.hooked&&!SL.olle;if(SL.olle&&SL.hooked)SL.min??=olleSlap();if(SL.min)SL.min.g.visible=show&&SL.id>=0&&SL.hooked&&SL.olle
 if(drive&&SL.hooked&&SL.id>=0){
  let dx=tow.x-hv.x,dz=tow.z-hv.z,d=Math.hypot(dx,dz)
  if(!tow.ok||Math.abs(d-L)>3){tow.x=hv.x-Math.cos(a)*L;tow.z=hv.z-Math.sin(a)*L;tow.ok=true}
  else{tow.x=hv.x+dx/d*L;tow.z=hv.z+dz/d*L}
  const b=Math.atan2(hv.z-tow.z,hv.x-tow.x),gy=hv.y-(lan?0:LASTBIL.hitch[1]),ay=roadHeight(D,q.roadId??-1,tow.x,tow.z)+.104,M=SL.olle?SL.min.g:trailer
  M.position.set(hv.x,gy,hv.z);M.rotation.set(Math.atan2(gy-ay,L),-b-Math.PI/2,0,'YXZ')
  SL.hx=hv.x;SL.hz=hv.z;SL.b=b
  const roll=P.park?0:(P.vx*Math.cos(a)+P.vz*Math.sin(a))*dt/.52
  for(const w of SL.olle?SL.min.snurr:trailerWheels)w.rotation.x-=roll
 }
 if(drive&&!lan){const roll=P.park?0:(P.vx*Math.cos(a)+P.vz*Math.sin(a))*dt/.52;const sv=-hjulVinkel(P.park?0:P.steer,Math.hypot(P.vx,P.vz));for(const w of truckWheels){w.rotation.x-=roll;if(w.position.z<-2){w.rotation.order='YXZ';w.rotation.y=sv}}}
}
// släpets längd mätt på modellen: hur långt bakom kopplingen mitten är, och halva längden
{const bx=new T.Box3().setFromObject(trailerBody),mn=bx.min.z,mx=bx.max.z;SL.mid=(mn+mx)/2;SL.half=(mx-mn)/2}   // +z i släpet är bakåt
let sundTail=S56.tail,sundHead=S56.head,pilenTail=PRS.tail,pilenHead=PRS.head
// vilken bil som är byggd i Blender (de andra är spelets egna lådbilar)
const isBlender=m=>m===0||m===1||m===2||m===3||m===4||m===5||m===6||m===8||m===9||m===10||m===11
// Kevin: tillval för Sund 56 i garaget – spoiler, luftintag på huven, sidokjolar, extraljus, racingränder och fälgfärg.
// Delarna är modellerade i Blender (blender/build_car.py, objekten opt_<sort>_<nr>) och ligger som dolda grupper i bilen.
// Valen sparas i localStorage (kvd.tillval) och skickas till andra spelare som en sifferkod (en siffra per sort).
const KVKIT=(()=>{
 // Kevin 0.52: tillvalen finns nu för Sund 56 (bil 0) och Pilen RS (bil 1). Samma sorter och antal val,
 // men Pilen har egna namn (NAMES) och egna delar (PRS.opt). Var bil sparar sin egen kod.
 // [nyckel, rubrik, val, förval, flik, färgprickar]. Flikar: 0 färg, 1 delar, 2 hjul och ljus, 3 vid skylten.
 // Ordningen är koden som skickas till de andra spelarna: nya sorter läggs alltid sist, korta koder fylls på med nollor.
 const SORTS=[
  ['spoiler','Spoiler',['Ingen','Läpp','Vinge','Racingvinge'],1,1],   // här står alla val som finns på någon bil (ok räknar dem), choices visar bara dem bilen har
  ['huv','Huv',['Vanlig','Luftintag','Kåpa'],0,1],
  ['kjol','Sidokjolar',['Nej','Ja'],0,1],
  ['ljus','Extraljus',['Nej','Ja'],0,1],
  ['rand','Ränder',['Inga','Vita','Svarta','Röda','Gula','Blå','Lime','Rosa','Orange','Turkosa'],0,0,[,'#f0f3f5','#15171c','#d8261c','#fab623','#2964d8','#c4fc37','#f07db0','#ff7a1a','#28c7b2']],
  ['falg','Fälgens färg',['Silver','Svarta','Guld','Vita','Röda','Blå','Lime','Rosa','Brons','Lila'],0,2,['#b6b8bf','#1b1d22','#c9a24a','#eeeeea','#c8231a','#2964d8','#b6ee30','#f07db0','#8a5a34','#7a3fd0']],
  ['skarm','Skärmar',['Vanliga','Breda','Extra breda'],0,1],   // Kevin 1.11
  ['tak','Tak',['Vanligt','Takluftintag','Ljusramp','Surfbräda'],0,1],
  // Kevin 1.22: finns till alla bilar
  ['lack','Lackens yta',['Blank','Matt','Metallic','Satin','Krom'],0,0],
  ['rutor','Rutor',['Klara','Tonade'],0,0],
  ['lyktor','Strålkastare',['Vita','Gula','Blå','Lila','Gröna','Röda','Orange','Rosa','Turkosa','Isblå'],0,2,['#fff6d8','#ffc928','#4aa8ff','#b06bff','#5dff7a','#ff3a2e','#ff8a1c','#ff6fc4','#2ff0d8','#cfeaff']],
  ['neon','Neonljus under bilen (lyser på natten)',['Inget','Blått','Lila','Grönt','Rött','Vitt','Orange','Rosa','Turkost','Gult'],0,2,[,'#1f7bff','#a03cff','#2bff5a','#ff2323','#ffffff','#ff8a1c','#ff4fb8','#1fffe0','#ffe21f']],
  ['skylt','Skyltens färg',['Vit','Gul','Svart','Blå','Röd','Rosa'],0,3,['#fffcf6','#ffcf2b','#15171c','#1d57b8','#b3201c','#f79ac4']],
  ['flak','Flak',['Öppet','Flakkåpa','Flakbåge med lampor','Kapell'],1,1],
  ['fram','Fronten',['Vanlig','Splitter','Extraljus på båge'],0,1],
  ['bak','Avgasrör',['Vanligt','Dubbla','Fyra'],0,1],
  ['krok','Dragöglor',['Inga','Röda','Gula','Blå','Lime','Rosa','Svarta','Orange','Lila','Vita'],0,1,[,'#e02020','#fab623','#2964d8','#c4fc37','#f07db0','#15171c','#ff7a1a','#a03cff','#f0f3f5']],
  ['camber','Negativ camber (lutande hjul)',['Ingen','Lite','Mycket'],0,2],
  // lastbilen: lasten på bilen och släpet (flik 4)
  ['last','Last på bil och släp',['Skåp','Kapell','Timmer','Tank'],0,4],
  ['lastfarg','Lastens färg',['Vit','Som hytten','Svart','Silver','Röd','Gul','Blå','Grön','Lime','Rosa'],0,4,['#f2f1ec',,'#1b1e24','#b9c0c7','#c8231a','#fab623','#2964d8','#2c6b3f','#c4fc37','#f07db0']],
  ['motiv','Motiv på sidorna (skåp och kapell)',['Inget','Ränder','Vågor','Pilar','Flammor','Rutor'],1,4],
  ['motivfarg','Motivets färg',['Blå','Vit','Svart','Röd','Gul','Orange','Grön','Lime','Rosa'],0,4,['#1f4f8f','#f2f1ec','#15171c','#d8261c','#fab623','#ff7a1a','#2c6b3f','#c4fc37','#f07db0']],
  // Isak 0.167: fyra platser som var klistermärken. Visas inte, men måste stå kvar så att sparade koder stämmer
  ...['mhuv','mdorr','mtak','mbak'].map(k=>[k,'',['',''],0,5]),
  // Kevin 0.152: dekaler på Pilen RS (dekor.js), neonljusets läge, höjden, däckens sidor och färgen på däckröken
  ['dekor','Dekaler (ovanpå lacken)',DEKOR,0,0],
  ['neonlage','Neonljusets läge',['Fast','Pulserar','Blinkar','Regnbåge'],0,2],
  ['hojd','Höjd',['Vanlig','Sänkt','Mycket sänkt','Höjd'],0,2],
  ['dack','Däckens sidor',['Svarta','Vita','Röda','Gula','Blå','Gröna','Orange','Rosa'],0,2,['#15171c','#f0f3f5','#d8261c','#fab623','#2964d8','#3bbf5a','#ff7a1a','#f07db0']],
  ['rok','Däckrökens färg',['Vit','Röd','Blå','Grön','Rosa','Lila','Gul','Orange','Svart'],0,2,['#fff7f0','#ff4a3a','#4a90ff','#4be06a','#ff7ac4','#a45cff','#ffe04a','#ff9a3a','#2a2a2e']],
  ['takfisk','Gammelgäddan på taket',['Nej','Ja'],0,1],
  // William 0.222: fälgarna (falgar.js) och tutan (verkstad.js)
  ['falgtyp','Fälgtyp',FALGAR,0,2],['tuta','Tuta',['Vanlig','Ljus','Lastbil','Trestämmig','Melodi 1','Melodi 2'],0,1],
  ['takhatt','Festhatt på taket',['Nej','Ja'],0,1]]   // takfisk: William 0.160: bara Pilen RS, låst tills man har klarat ett achievement
 const GENERIC=['falg','lack','rutor','lyktor','neon','skylt'],AT=Object.fromEntries(SORTS.map((s,i)=>[s[0],i]))
 const hexes=k=>[...SORTS[AT[k]][5]].map(c=>c?parseInt(c.slice(1),16):0),RIM=hexes('falg'),LAMP=hexes('lyktor'),NEON=hexes('neon'),RAND=hexes('rand'),DACK=hexes('dack'),ROK=hexes('rok'),KROK=hexes('krok'),LAST=hexes('lastfarg'),MOTIV=hexes('motivfarg')
 const SKYLT=[['#fffcf6','#0c1922'],['#ffcf2b','#0c1922'],['#15171c','#f4f6f8'],['#1d57b8','#ffffff'],['#b3201c','#ffffff'],['#f79ac4','#2a1420']]
 const DEF=SORTS.map(s=>s[3]).join('')
 const ok=c=>typeof c==='string'&&c.length>=6&&c.length<=SORTS.length&&[...c].every((d,i)=>+d<SORTS[i][2].length)
 const CARS={0:S56.opt,1:PRS.opt,2:VKN.opt,3:GNS.opt,5:BRG.opt,6:WRC.opt,8:TRK.opt,9:TJU.opt,11:HOR.opt},KEY={0:'kvd.tillval',1:'kvd.tillval.pilen',2:'kvd.tillval.viken',3:'kvd.tillval.gnistan',4:'kvd.tillval.sidvind',5:'kvd.tillval.malaren',6:'kvd.tillval.wr',7:'kvd.tillval.bryggan',8:'kvd.tillval.lastbil',9:'kvd.tillval.tjuren',10:'kvd.tillval.skap',11:'kvd.tillval.horisont'}
 const NAMES={5:{kjol:['Sidokjolar',['Nej','Ja']],tak:['Tak',['Vanligt','Stor varningsramp','Ljusramp']],fram:['Fronten',['Vanlig','Frontbåge med ljus','Vinsch och varningsränder']],bak:['Avgasrör',['Vanligt','Höga kromade']]},
  9:{spoiler:['Spoiler',['Ingen','Vinge','Racingvinge']],kjol:['Kanarder',['Nej','Ja']]},
  11:{spoiler:['Spoiler',['Ingen','Vinge','Racingvinge']],huv:['Huv',['Vanlig','Kolfiber med gälar']],kjol:['Framläpp och kanarder',['Nej','Ja']],bak:['Avgasrör',['Ett','Dubbla','Fyra']]},
  1:{spoiler:['Spoiler',['Ingen','Vinge','Stor vinge']],kjol:['Kanarder',['Nej','Ja']],ljus:['Ljusramp',['Nej','Ja']]},
  0:{spoiler:['Spoiler',['Ingen','Läpp','Vinge','Racingvinge']],huv:['Huv',['Vanlig','Luftintag','Kåpa med gälar']],tak:['Tak',['Vanligt','Ljusramp','Takbox','Surfbräda']],bak:['Avgasrör',['Vanligt','Ett på var sida','Två på var sida']]},
  2:{huv:['Huv',['Vanlig','Luftintag','Snorkel']],kjol:['Stänkskydd',['Nej','Ja']],ljus:['Fyra runda extraljus',['Nej','Ja']],skarm:['Skärmar',['Svarta','I bilens färg','Extra breda']],tak:['Tak',['Vanligt','Ljusramp','Takräcke']],fram:['Fronten',['Vanlig','Viltfångare','Vinsch']]},
  3:{spoiler:['Spoiler',['Ingen','Läpp','Driftvinge']],huv:['Huv',['Vanlig','Luftintag','Motorn genom huven']],kjol:['Kanarder',['Nej','Ja']],bak:['Avgasrör',['Ett','Dubbla','Fyra']]},
  8:{kjol:['Sidokjolar på bil och släp',['Nej','Ja']],tak:['Tak',['Vanligt','Ljusramp','Luftavvisare och tutor']],fram:['Fronten',['Vanlig','Frontbåge med ljus']],bak:['Avgasrör',['Vanligt','Höga kromade']]},
  6:{spoiler:['Vinge',['Ingen','Takspoiler','Rallyvinge']],kjol:['Stänkskydd',['Nej','Ja']],rand:['Dekor',['Ingen','Vit','Svart','Röd','Gul','Blå','Lime','Rosa']]}}
 // förvalen per bil. En kort kod (från en äldre version) fylls på med bilens förval
 const val=o=>SORTS.map(q=>o[q[0]]??q[3]).join(''),STD={2:val({tak:1}),3:val({krok:1,camber:1}),6:val({spoiler:2,huv:1,kjol:1,ljus:1,rand:1,falg:3,tak:1})},full=(c,m)=>c+(STD[m]||DEF).slice(c.length)
 const saved={...STD};let cur=-1
 for(const m in KEY){saved[m]??=DEF;try{const v=localStorage.getItem(KEY[m]);if(ok(v))saved[m]=full(v,m)}catch{}}
 let mine=saved[0]
 // finns sorten till bilen? Delar från Blender måste finnas i modellen (hur många av valen som har en del)
 function choices(m,i){
  const [key,label,names]=SORTS[i],o=CARS[m],own=NAMES[m]?.[key]
  if(GENERIC.includes(key))return own||[label,names]
  if(key==='dekor')return m===1?[label,names]:null
  if(key==='neonlage'||key==='rok'||key==='tuta')return [label,names]
  if(key==='falgtyp')return m===8||m===5?null:[label,names]
  if(SORTS[i][4]===5)return null
  if(key==='camber'||key==='hojd'||key==='dack')return m===8||m===5?null:[label,names]
  if(key==='lastfarg'||key==='motivfarg')return m===8?[label,names]:null
  if(!o?.[key+'_1'])return null
  if(own)return own
  return [label,key==='rand'||key==='krok'?names:names.filter((_,n)=>!n||o[key+'_'+n])]
 }
 // fälgarna: spelets hjul, de silverfärgade delarna
 const rims=[];for(const w of wheels)w.traverse(m=>{if(m.isMesh&&m.material?.color?.getHex()===silver)rims.push(m)})
 const nyFalg=wheels.map(w=>w.children.find(o=>o.name==='nyfalg'))   // William 0.222
 // Kevin 0.152: färgad rand på däckens sidor
 const sidor=[];{const g=new T.RingGeometry(.284,.326,28);for(const w of wheels)for(const s of [-1,1]){const m=new T.Mesh(g,new T.MeshLambertMaterial({color:0xffffff}));m.rotation.y=s*Math.PI/2;m.position.x=s*.1535;m.visible=false;w.add(m);sidor.push(m)}}
 // neonljus: ett mjukt sken på marken runt bilen, följer marken som bilens skugga (shade)
 const neon=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),im=g.createImageData(128,128)
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){const x=Math.abs(i-63.5)/64,y=Math.abs(j-63.5)/64,dx=Math.max(0,x-.42),dy=Math.max(0,y-.62),d=Math.hypot(dx/.58,dy/.38),k=(j*128+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255*Math.max(0,1-d)**1.8;im.data[k+3]=255}
  g.putImageData(im,0,0)
  const m=new T.Mesh(new T.PlaneGeometry(4.1,6.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.rotation.x=-Math.PI/2;m.position.y=.03;m.renderOrder=3;m.visible=false;return m})()
 let heads=null
 const truckRims=[];for(const w of [...truckWheels,...bargWheels])w.traverse(m=>{if(m.userData.sund==='rim')truckRims.push(m)})
 // Kevin 1.22: lastbilens last. root är bilens kaross eller ett släp (också kopior), k koden och tint hyttens färg.
 // Släpens kopior delar material, så den som får en egen färg får först egna material.
 const klara=new WeakMap()   // inte i userData, det följer med när släpet kopieras
 function slap(root,k,tint){
  if(!root)return
  k=full(ok(k)?k:DEF,8);tint=tint||'#f2f1ec';const sig=k+tint;if(klara.get(root)===sig)return
  const v=q=>+k[AT[q]]||0,forst=!klara.has(root);klara.set(root,sig)
  const ica=arIca(tint)   // Kevin 1.40: ICA-lacken
  root.traverse(m=>{
   if(m.name==='ica_last'){m.visible=ica&&v('last')<2;return}if(m.name==='ica_hytt'){m.visible=ica;return}
   const q=/^opt_(last|motiv|kjol)_(\d)$/.exec(m.name)
   if(q){m.visible=q[1]==='motiv'?!ica&&v('last')<2&&v('motiv')===+q[2]:v(q[1])===+q[2];return}
   const d=m.userData.sund;if(!m.isMesh||d!=='box'&&d!=='motif'&&d!=='paint'&&d!=='rim')return
   if(forst)m.material=m.material.clone()
   m.material.color.set(d==='box'&&ica?'#fbfaf6':d==='box'&&arRb1(tint)?tint:d==='motif'&&arRb1(tint)?'#ffffff':d==='box'?v('lastfarg')===1?tint:LAST[v('lastfarg')]:d==='motif'?MOTIV[v('motivfarg')]:d==='rim'?(v('falg')?RIM[v('falg')]:LBC.rim):tint)})
 }
 const CAMBER=[0,.065,.14]
 // M: bilens del -> motsvarande del i en kopia (för andra spelares bilar), code: sifferkoden, model: bilmodellen
 function apply(M,code,model){
  if(!ok(code))code=DEF;code=full(code,model)
  const v=k=>+code[AT[k]]||0
  for(const m in CARS)SORTS.forEach(([key],i)=>{if(GENERIC.includes(key))return
   let want=+code[i]||0;const stripe=key==='rand'&&want>2?RAND[want]:key==='rand'?RAND[1]:null;if(key==='rand'&&want>2)want=1;const hook=key==='krok'?KROK[want]:null;if(hook)want=1
   for(let n=0;n<9;n++){const g=CARS[m][key+'_'+n];if(!g)continue;for(const q of [g,CARS[m][key+'_'+n+'_d']]){const c=q&&M(q);if(!c)continue;c.visible=model===+m&&want===n
    if(stripe!=null&&n===1&&c.visible)for(const p of c.children)if(p.userData.sund==='white')p.material.color.set(stripe)
    if(hook&&c.visible)for(const p of c.children)if(p.userData.sund==='hook')p.material.color.set(hook)}}})
  const rim=RIM[v('falg')]
  for(const m of rims){const c=M(m);if(c)c.material.color.set(model===7&&!v('falg')?0x505664:rim)}
  for(const m of nyFalg){const c=M(m);if(c)c.material.color.set(rim)}
  for(const m of truckRims){const c=M(m);if(c)c.material.color.set(v('falg')?rim:LBC.rim)}
  for(const m of sidor){const c=M(m);if(c){c.visible=v('dack')>0;c.material.color.set(DACK[v('dack')])}}
  {const i=model===1?v('dekor'):0,mt=i&&dekorMat(T,i);for(const m of dekTxt){const c=M(m);if(c){c.visible=!!mt;if(mt)c.material=mt}}}
  if(!neon.parent)car.add(neon)   // läggs till här, så att den inte räknas som en av de gamla karossdelarna
  if(!heads){heads=[];car.traverse(m=>{if(m.isMesh&&(m.userData.sund==='head'||m.material?.color?.getHex?.()===0xfffbd1))heads.push([m,m.material.color.getHex()])})}
  for(const [m,c0] of heads){const c=M(m);if(c)c.material.color.set(v('lyktor')?LAMP[v('lyktor')]:c0)}
  const yta=v('lack')
  for(const m of painted){const c=M(m),q=c?.material;if(!q?.specular)continue
   const o=m.userData.yta??=[m.material.shininess,m.material.specular.getHex()]
   q.shininess=[o[0],3,26,12,150][yta];q.specular.setHex([o[1],0x050505,0x69727e,0x22252a,0xe6ecf2][yta])}
  const ne=M(neon);if(ne){ne.visible=v('neon')>0;ne.material.color.set(NEON[v('neon')])}
 }
 // William 0.222: menyn ligger i verkstad.js. Här svarar vi på vilka sorter bilen har och sätter på ett val (riktigt = sparas, annars bara för att titta)
 let flik=0
 const sorter=m=>SORTS.map((s,i)=>{const c=choices(m,i);return c&&{key:s[0],label:c[0],names:c[1],dots:s[5],std:+(STD[m]||DEF)[i],nu:+saved[m][i]||0}}).filter(Boolean)
 function satt(key,j,riktigt){const m=globalThis.KVPLAYER.model|0,a=[...saved[m]];a[AT[key]]=String(j);saved[m]=a.join('');if(m===cur)mine=saved[m];if(riktigt)try{localStorage.setItem(KEY[m],saved[m])}catch{}}
 // Kevin 1.23: neonljuset tänds i skymningen, samtidigt som strålkastarna
 const natt=()=>.85*Math.max(0,Math.min(1,((globalThis.KVT?.night||0)-.25)/.35))
 // Kevin 0.152: neonljusets läge. Räknas på den gemensamma klockan så att alla ser samma blink. Sätter färgen och ger styrkan
 const neonKor=(c,mesh)=>{c=c||mine;const l=+c[AT.neonlage]||0,i=+c[AT.neon]||0;if(!i)return 0
  const t=(globalThis.KVM?.now?.()??Date.now())%60000/1000;if(l===3)mesh.material.color.setHSL(t*.2%1,1,.55);else mesh.material.color.set(NEON[i])
  return l===1?.35+.65*(.5+.5*Math.sin(t*Math.PI)):l===2?(t*2.5%1<.5?1:.06):1}
 // Kevin 0.183: lan = tillvalen på en annan spelares bil som jag kör. Förut fick den mina egna tillval
 const nuKod=m=>API.lan!=null?full(API.lan,m):saved[m]
 const API={lan:null,rims:[...rims,...truckRims],code:()=>nuKod(globalThis.KVPLAYER?.model|0)||DEF,ok,DEF,apply,neon,natt,neonKor,hojd:(c,m)=>m===8||m===5?0:[0,-.045,-.08,.07][+(c??mine)[AT.hojd]||0],rok:c=>ROK[+(c??mine)[AT.rok]||0],slap,kod:m=>m===cur?mine:saved[m],get flik(){return flik},set flik(v){flik=v},sorter,satt,val:k=>+nuKod(globalThis.KVPLAYER?.model|0)[AT[k]]||0,falgtyp:(c,m)=>m===8||m===5?0:+full(ok(c)?c:DEF,m)[AT.falgtyp]||0,
  camber:(c,m)=>m===8||m===5?0:CAMBER[+full(c??mine,m)[AT.camber]||0],   // hur mycket hjulen lutar inåt upptill
  skylt:c=>SKYLT[+(c||'')[AT.skylt]||0],lamp:c=>LAMP[+(c??mine)[AT.lyktor]||0],
  glas:(c,fp)=>(fp?[.1,.2]:[.45,.72])[+(c??mine)[AT.rutor]||0],   // hur mörka rutorna är, inifrån alltid genomskinliga
  // anropas av customize: visa delarna och raderna i garaget
  own(model,tint){const v=nuKod(model);if(model!==cur||v!==mine){cur=model;mine=v}apply(o=>o,mine,model);if(model===8)slap(truckBody,mine,tint)},
  rita(){if(globalThis.KVPLAYER?.garage)globalThis.KVVERK?.rita()}}   // Isak 1.38: när ett märke har låsts upp
 return API
})()
globalThis.KVKIT=KVKIT

// Kevin 1.40: NPC-bilarna på racingbanan (KVNPC i racebana.js). Karossen bakas ihop till några få ytor, så att sex bilar är billiga att rita.
const npcRit=(()=>{
 const TILL={0:['spoiler_3','huv_1','skarm_1'],1:['spoiler_2','kjol_1'],3:['spoiler_2','huv_1','kjol_1'],6:['spoiler_2','huv_1','kjol_1','rand_1','rand_1_d','tak_1']},bas={}
 car.updateMatrixWorld(true)
 // samla alla synliga trekanter: grupp 0 = kaross (med plats för lackfärgen), 1 = glas, 2 = lyktor
 function baka(root,inv,syns){
  const ut=[0,1,2].map(()=>({p:[],c:[],lack:[]})),v=new T.Vector3()
  ;(function ga(o){
   const q=/^opt_(.+)$/.exec(o.name);if(q?!syns.includes(q[1]):!o.visible)return
   if(o.isMesh&&!o.userData.livery&&o.material.color){
    const m=o.material,g=o.geometry,p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,M=inv.clone().multiply(o.matrixWorld),k=m.isMeshBasicMaterial?2:o.userData.sund==='glass'||m.transparent?1:0,u=ut[k],lack=m.color.getHex()===red
    for(let i=0;i<n;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(M);u.p.push(v.x,v.y,v.z);u.c.push(m.color.r,m.color.g,m.color.b);u.lack.push(lack)}}
   for(const b of o.children)ga(b)})(root)
  return ut}
 const geo=(u,c)=>{const g=new T.BufferGeometry(),k=c&&new T.Color(c),a=new Float32Array(u.c);if(k)u.lack.forEach((l,i)=>{if(l){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}})
  g.setAttribute('position',new T.Float32BufferAttribute(u.p,3));g.setAttribute('color',new T.BufferAttribute(a,3));g.computeVertexNormals();return g}
 for(const [m,b] of [[0,sundBody],[1,pilenBody],[3,gnistanBody],[6,wrBody]]){const dolt=b.visible;b.visible=true;bas[m]=baka(b,b.parent.matrixWorld.clone().invert(),TILL[m]);b.visible=dolt}
 const hjul=wheels.map(w=>({b:baka(w,w.matrixWorld.clone().invert(),[]),x:w.position.x,z:w.position.z}))
 const lackM=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:50,specular:0x2c2c2c}),glasM=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:90,specular:0x8899aa,transparent:true,opacity:.55,depthWrite:false}),ljusM=new T.MeshBasicMaterial({vertexColors:true}),rigs=[],stra=new T.Raycaster()
 function rig(o){
  const g=new T.Group(),kar=new T.Group();g.userData.ingenSno=true;const sp=globalThis.KVVEH?.[o.m]||[0,0,0,0,0,0,0,0,1,1,1],B=bas[o.m],inre=new T.Group();g.add(inre);inre.scale.set(sp[10],sp[9],sp[8]);inre.add(kar)
  const paint=new T.Mesh(geo(B[0],o.c),lackM);paint.castShadow=paint.receiveShadow=true;kar.add(paint)
  if(B[1].p.length)kar.add(new T.Mesh(geo(B[1]),glasM));if(B[2].p.length)kar.add(new T.Mesh(geo(B[2]),ljusM))
  // föraren med hjälm
  const y=o.m===1?-.12:0,kropp=new T.Mesh(cube,new T.MeshLambertMaterial({color:0x23262d}));kropp.scale.set(.46,.5,.28);kropp.position.set(-.36,.72+y,.36);kar.add(kropp)
  const hj=new T.Mesh(new T.IcosahedronGeometry(.155,2),new T.MeshPhongMaterial({color:o.c,shininess:80}));hj.position.set(-.36,1.09+y,.3);kar.add(hj);const vis=new T.Mesh(cube,new T.MeshPhongMaterial({color:0x0c0f14,shininess:90}));vis.scale.set(.22,.09,.1);vis.position.set(-.36,1.1+y,.185);kar.add(vis)
  // startnumret på dörrarna och huven, lagt mot plåten
  {const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');c.fillStyle='#fbfaf4';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.fillStyle='#14161b';c.font='900 78px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(o.nr,64,69,104)
   const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const mt=new T.MeshLambertMaterial({map:tx,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),prov=new T.Mesh(paint.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));prov.updateMatrixWorld(true)
   for(const [p,d,s] of [[[-3,.68,.12],[1,0,0],.46],[[3,.68,.12],[-1,0,0],.46],[[0,3,-1.35],[0,-1,0],.6]].slice(o.m===6?2:0)){   // Sund WR har redan nummer på dörrarna
    stra.set(new T.Vector3(...p),new T.Vector3(...d));const h=stra.intersectObject(prov)[0];if(!h)continue
    const nn=h.face.normal.clone();if(nn.dot(stra.ray.direction)>0)nn.negate();const q=new T.Mesh(new T.PlaneGeometry(s,s),mt);q.position.copy(h.point).addScaledVector(nn,.012);if(Math.abs(d[1])){q.up.set(0,0,-1)}q.lookAt(q.position.clone().add(nn));kar.add(q)}}
  const hj4=hjul.map(w=>{const h=new T.Mesh(geo(w.b[0]),lackM);h.castShadow=true;h.rotation.order='YZX';h.position.set(Math.sign(w.x)*hjulX(o.m,''),o.m===6?.4:.357,w.z);if(o.m===6)h.scale.setScalar(WR_HJUL);inre.add(h);return h})
  scene.add(g);return {g,kar,hj4}}
 return (P,dt)=>{
  const N=globalThis.KVNPC;if(!N)return
  N.tick(P,dt,globalThis.KVM?.rides||[])
  if(!N.near){for(const r of rigs)r.g.visible=false;return}
  for(const o of N.cars){const r=rigs[o.i]??=rig(o),h=(f,s)=>H(...point(o.x,o.z,o.a,f,s))
   r.g.visible=true;r.g.position.set(o.x,H(o.x,o.z)+.1,o.z);r.g.rotation.set(Math.atan2(h(1.34,0)-h(-1.34,0),2.68),-o.a-Math.PI/2,Math.atan2(h(0,.85)-h(0,-.85),1.7),'YXZ')
   r.kar.rotation.set(o.nick,0,o.rull);for(const w of r.hj4){w.rotation.x-=o.v*dt*2.7;w.rotation.y=w.position.z<0?-Math.max(-.4,Math.min(.4,o.rull*7)):0}}}
})()

const chassis=new T.Group()
for(let o of [...car.children])if(!wheels.includes(o)&&o!==shade)chassis.add(o)
car.add(chassis)
car.userData.ingenSno=true;scene.userData.player=car;scene.userData.plate=plate
const painted=chassis.children.filter(m=>m.material?.color.getHex()===red)
for(const b of [sundBody,pilenBody,gnistanBody,sidvindBody,truckBody,vikenBody,wrBody,tjurBody,bargBody,horBody])b.traverse(m=>{if(m.isMesh&&m.material.color.getHex()===red)painted.push(m)})
const extras=[]
function kit(ids,x,y,z,w,h,d,c){
 let m=part(x,y,z,w,h,d,c)
 chassis.add(m);extras.push({ids,m})
 if(c===red)painted.push(m)
 return m
}
kit([2,3,5],0,1.23,1.63,1.65,.53,.99,glass)
kit([2,3,5],0,1.47,1.62,1.7,.105,1.12,red)
kit([2,5],0,1.21,2.13,1.76,.45,.07,glass)
for(let s of [-1,1]){
 kit([2,3,5],s*.8,1.23,2.09,.1,.55,.13,red)
 kit([2,5],s*.68,1.58,.44,.06,.12,2.9,silver)
 kit([1,4],s*.78,1.27,2.09,.06,.55,.11,black)
 kit([1,4],s*.98,1.56,2.12,.09,.24,.46,black)
 kit([2],s*.98,.62,1.43,.14,.53,1.07,black)
 kit([2],s*.98,.62,-1.43,.14,.53,1.07,black)
 kit([1],s*.18,1.07,-1.72,.19,.035,.94,0x181b24)
 kit([4],s*.33,1.535,.21,.17,.025,1.91,0xf9eedc)
 kit([5],s*.79,1.21,2.19,.17,.48,.06,0xbd1119)
}
kit([1,4],0,1.5,2.11,2,.085,.38,black)
kit([2],0,1.73,.42,1.46,.26,2.35,trim)
kit([2],0,1.91,.56,1.19,.23,1.98,0xbca374)
kit([3],0,1.55,2.05,1.67,.1,.41,black)
// Rally saloon with boxed arches, roof vane and a high rear wing.
for(let side of [-1,1]){
 kit([6],side*.69,1.30,2.035,.10,.55,.25,red)
 kit([6],side*.96,1.53,2.06,.072,.18,.42,red)
 kit([6],side*.532,.689,2.343,.068,.14,.026,black)
 kit([6],side*.655,.288,2.337,.241,.124,.088,trim)
 kit([6],side*.662,.292,2.394,.182,.093,.052,silver)
 kit([6],side*.962,.515,.045,.086,.093,2.08,black)
 kit([6],side*.983,.46,.045,.045,.055,2.12,0xeeb94a)
 kit([6],side*.39,.51,-2.323,.34,.086,.08,0xffd66a)
 kit([6],side*.62,1.53,.84,.075,.09,.26,black)
 for(let z of [-1.44,1.46]){
  kit([6],side*.961,.725,z,.13,.134,.88,red)
  kit([6],side*.926,.277,z+.398,.274,.32,.034,0xb42123)
  kit([7],side*.97,.747,z,.195,.19,1.12,trim)
  for(let k of [-1,1])kit([7],side*.976,.559,z+.467*k,.198,.39,.189,trim)
 }
 // Pickup with a ribbed open bed, bed rails and a cab guard.
 kit([7],side*.851,1.247,.496,.102,.573,.097,red)
 kit([7],side*.844,1.257,1.54,.065,.37,1.45,trim)
 kit([7],side*.859,1.47,1.54,.123,.068,1.51,silver)
 kit([7],side*.771,1.552,.811,.102,.792,.117,black)
 kit([7],side*.764,1.602,1.00,.094,.091,.65,black).rotation.x=.86
 kit([7],side*.997,.302,-.258,.178,.095,1.39,silver)
 kit([7],side*.799,.925,2.305,.2,.448,.058,0xad111a)
 kit([7],side*.799,1.012,2.341,.2,.084,.026,0xffefd9)
}
kit([6],0,1.532,2.06,1.99,.092,.322,red)
kit([6],0,1.595,2.112,1.96,.044,.16,black)
kit([6],0,1.119,-1.62,.742,.143,.54,red)
kit([6],0,1.114,-1.9,.661,.086,.042,black)
kit([6],0,.642,-2.283,.91,.287,.096,black)
kit([6],0,.333,-2.29,1.932,.093,.269,trim)
for(let i=-2;i<=2;i++)kit([6],i*.262,1.576,.996,.042,.101,.242,black)
kit([7],0,1.262,.51,1.682,.544,.092,red)
kit([7],0,1.288,.566,1.418,.347,.051,glass)
kit([7],0,1.079,1.454,1.658,.05,1.629,0x151b21)
for(let i=-5;i<=5;i++)kit([7],i*.14,1.111,1.45,.055,.024,1.566,trim)
kit([7],0,1.093,2.214,1.838,.354,.085,red)
kit([7],0,1.279,2.225,1.834,.065,.111,trim)
kit([7],0,1.14,2.27,.298,.076,.035,black)
kit([7],0,.411,2.291,2,.173,.206,silver)
kit([7],0,1.904,.801,1.588,.103,.119,black)
for(let i of [-.54,-.18,.18,.54]){
 kit([7],i,1.993,.794,.218,.173,.164,trim)
 kit([7],i,1.994,.699,.187,.136,.045,0xffde9d)
}
kit([7],0,.735,-2.32,1.211,.44,.113,black)
for(let h of [.6,.73,.86])kit([7],0,h,-2.389,1.19,.052,.086,silver)
// Isak 0.167: RB1-liveryn. Loggan klipps ut ur bilarnas lackade ytor (och ur huvarna som är tillval)
{const lack=(B,o={})=>{const L=[];B.traverse(m=>{if(m.isMesh&&m.userData.sund==='paint'&&(m.parent===B||!/^opt_/.test(m.parent.name)))L.push(m)})
  for(const k in o)if(/^huv_/.test(k))for(const m of o[k].children)if(['paint','carbon','black','trim'].includes(m.userData.sund))L.push(m);return L}
 const gammal=nr=>chassis.children.filter(m=>m.isMesh&&painted.includes(m)&&(extras.find(q=>q.m===m)?.ids.includes(nr)??(m!==lowWing||nr!==7)))
 const lador=nr=>chassis.children.filter(m=>m.isMesh&&!m.material.transparent&&m.material!==plate.material&&(extras.find(q=>q.m===m)?.ids.includes(nr)??(m!==lowWing||nr!==7)))
 const mod={0:{ytor:lack(sundBody,S56.opt)},1:{ytor:lack(pilenBody,PRS.opt)},2:{ytor:lack(vikenBody,VKN.opt)},3:{ytor:lack(gnistanBody,GNS.opt)},4:{ytor:lack(sidvindBody)},6:{ytor:lack(wrBody,WRC.opt)},8:{ytor:lack(truckBody)},9:{ytor:lack(tjurBody)},11:{ytor:lack(horBody)},
  5:{ytor:lack(bargBody)},7:{ytor:gammal(7),fore(){hardtop.position.z=-.111;hardtop.scale.z=1.30}}}
 for(const [nr,B] of Object.entries({0:sundBody,1:pilenBody,2:vikenBody,3:gnistanBody,4:sidvindBody,5:bargBody,6:wrBody,8:truckBody,9:tjurBody,11:horBody})){mod[nr].lack=[];B.traverse(m=>{if(m.isMesh&&!m.userData.livery&&painted.includes(m))mod[nr].lack.push(m)})}
 const MORK=['black','carbon','trim','plastic','frame','grey','flap'],BLANK=['silver','chrome','cage','accent'],delar=[]
 for(const B of [sundBody,pilenBody,vikenBody,gnistanBody,sidvindBody,bargBody,wrBody,truckBody,tjurBody,horBody])B.traverse(m=>{const k=m.userData.sund,l=BLANK.includes(k);if(m.isMesh&&(l||MORK.includes(k)))delar.push([m,l,m.material.color.getHex()])})
 for(const w of wheels)w.traverse(m=>{if(m.isMesh&&m.material.color?.getHex()===0xb7bdbe)delar.push([m,true,0xb7bdbe])})
 for(const m of lador(7)){const h=m.material.color.getHex();if([black,trim,0x151b21,silver].includes(h))delar.push([m,h===silver,h])}
 mod[7].lack=gammal(7);KVKIT.livery=livery(T,car,mod,vehicles,new Set(coralTxt.map(m=>m.geometry)),delar,KVKIT.rims,wheels.map(w=>w.children[1]),['rand_1','rand_2','rand_1_d','rand_2_d'].flatMap(k=>WRC.opt[k]?.children||[]))
 finbil(T,horBody)   // Filip 0.189: efter RB1-lacken, som delar upp ytorna
}
// Förarvyn: Kevins kupé (KVD) används i stället för Backastigens.
let previousLook=''
function customize(P){
 const signature=P.reg+P.tint+P.model+P.spec[0]+KVKIT.code()
 if(previousLook===signature)return
 previousLook=signature
 const truck=P.model===7,rally=P.model===6
 for(let m of [...rearPillars,backGlass])m.visible=!truck
 greenhouse.position.z=truck?-.15:.22;greenhouse.scale.z=truck?1.23:1.97
 hardtop.position.z=truck?-.111:.21;hardtop.scale.z=truck?1.30:1.91
 lowWing.visible=!truck&&!rally
 KVKIT.own(P.model,P.tint)
 for(let wh of wheels){
  if(rally)wh.children[1].material.color.copy(wh.children[4].material.color)   // Kevin 1.20: hela fälgen i den valda färgen
  else wh.children[1].material.color.set(truck||P.model===2?0x323d49:0xdee0e2)
  wh.scale.setScalar(rally?WR_HJUL:1);wh.position.x=Math.sign(wh.position.x)*hjulX(P.model,KVKIT.code())
 }
 platta(plate,P.model)
 car.scale.set(P.spec[10],P.spec[9],P.spec[8])
 for(let m of painted)m.material.color.set(P.tint)
 for(const t of coralTxt)t.visible=P.model===1&&P.tint.toLowerCase()===CORAL
 {const pa=P.model===1&&arFagel(P.tint);const lm=pa&&(lackMaterial(T,P.tint)||(fagTxt.rita(),fagTxt.mat));for(const t of fagTxt){t.visible=pa;if(pa)t.material=lm}}   // William 0.226
 for(const t of icaTxt)t.visible=P.model===1&&arIca(P.tint)   // Kevin 1.40
 KVKIT.livery.visa(o=>o,P.tint,P.model)   // Isak 0.167
 if(dekDolj(P.tint))for(const t of dekTxt)t.visible=false   // Kevin 0.152
 for(let {m,ids}of extras)m.visible=ids.includes(P.model)&&!isBlender(P.model)
 sundBody.visible=P.model===0;pilenBody.visible=P.model===1;gnistanBody.visible=P.model===3;sidvindBody.visible=P.model===4;vikenBody.visible=P.model===2;wrBody.visible=rally;tjurBody.visible=P.model===9;skapBody.visible=P.model===10;horBody.visible=P.model===11;for(const wh of wheels)hjulVal(wh,P.model,wh,KVKIT.falgtyp(KVKIT.code(),P.model));truckBody.visible=P.model===8;bargBody.visible=P.model===5;for(let wh of wheels)wh.visible=P.model!==8&&P.model!==5;plate.visible=true;for(let o of oldParts)o.visible=!isBlender(P.model)
 let c=plate.material.map.image.getContext('2d')
 const [bg,fg]=KVKIT.skylt(KVKIT.code())
 c.fillStyle=bg;c.fillRect(0,0,768,192);c.fillStyle=fg;c.font='bold 165px Arial';c.textAlign='center'
 c.fillText(P.reg,384,155,738);plate.material.map.needsUpdate=true
 scene.userData.reg=P.reg
}
// Kevin: riktig kupé i förarvyn, en förare i bilen, en gubbe man kan gå runt med och synliga skador på bilen.
const KVD=(()=>{
const mats={},M=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c,flatShading:true}))
const glow=c=>new T.MeshBasicMaterial({color:c})
function bx(p,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
 let m=new T.Mesh(cube,typeof c==='number'?M(c):c);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz)
 m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
const Z=new T.Vector3(0,0,1)
function rod(p,a,b,w,d,c){
 let A=new T.Vector3(...a),B=new T.Vector3(...b),m=new T.Mesh(cube,M(c))
 m.position.copy(A).add(B).multiplyScalar(.5);m.scale.set(w,d,A.distanceTo(B))
 m.quaternion.setFromUnitVectors(Z,B.clone().sub(A).normalize());m.castShadow=m.receiveShadow=true;p.add(m);return m}
function disc(p,x,y,z,r,c,basic){
 let m=new T.Mesh(new T.CylinderGeometry(r,r,.012,14),basic?glow(c):M(c));m.rotation.x=Math.PI/2;m.position.set(x,y,z);p.add(m);return m}

// ---------- Kupén (bilens koordinater: -z är framåt, föraren sitter till vänster) ----------
const cab=new T.Group();chassis.add(cab)
const dash=0x23272f,dark=0x16181d,seat=0x34302e,pillar=0x2b2e35,liner=0xb7b0a3
bx(cab,0,.41,.25,1.62,.04,2.1,0x1b1d22)                       // golv
bx(cab,0,.77,-.66,1.68,.22,.28,dash)                          // instrumentbräda
bx(cab,0,.875,-.68,1.7,.03,.26,dark)                          // ovansida
bx(cab,0,.58,-.6,1.62,.2,.14,0x1e2128)                        // knäskydd
bx(cab,.4,.76,-.515,.44,.12,.02,0x2c3038)                     // handskfack
bx(cab,0,.7,-.5,.34,.32,.1,0x1a1c21)                          // mittkonsol fram
bx(cab,0,.8,-.448,.15,.035,.01,glow(0x1f6f68))                // radiodisplay (liten och dämpad, syns inte som ett block)
for(let s of [-1,1])bx(cab,s*.06,.72,-.448,.05,.05,.01,0x8b9098) // vred
bx(cab,0,.52,-.02,.26,.18,.9,0x24272e)                        // mittkonsol
rod(cab,[0,.6,-.16],[0,.75,-.1],.03,.03,0x3a3d44)             // växelspak
bx(cab,0,.77,-.095,.065,.065,.065,0xc9cdd2)
rod(cab,[.09,.62,.12],[.09,.68,-.08],.04,.03,0x3a3d44)        // handbroms
for(let s of [-1,1])bx(cab,s*.56,.86,-.535,.14,.06,.02,0x0f1114) // luftmunstycken
// mätartavla
bx(cab,-.33,.91,-.6,.5,.1,.06,0x101216)
const gauges=[]
for(let [gx,c] of [[-.44,0xff6a2c],[-.22,0xff6a2c]]){
 disc(cab,gx,.915,-.565,.08,0xc9cdd2);disc(cab,gx,.915,-.558,.07,0x0b0d10,true)
 for(let i=0;i<7;i++){let a=2.3-i*4.6/6,m=bx(cab,gx-Math.sin(a)*.055,.915+Math.cos(a)*.055,-.551,.006,.016,.004,glow(i===6&&gx>-.3?0xff3b2a:0xe8eef2));m.rotation.z=a}
 let pivot=new T.Group();pivot.position.set(gx,.915,-.549);cab.add(pivot)
 bx(pivot,0,.028,0,.007,.062,.004,glow(c));bx(pivot,0,0,0,.014,.014,.006,0x202328)
 gauges.push(pivot)
}
// ratt
rod(cab,[-.33,.83,-.56],[-.33,.91,-.39],.07,.07,0x15171c)
const wheel=new T.Group();wheel.position.set(-.33,.93,-.37);wheel.rotation.x=-.35;cab.add(wheel)
const spin=new T.Group();wheel.add(spin)
let rim=new T.Mesh(new T.TorusGeometry(.17,.024,5,14),M(0x15171c));rim.castShadow=true;spin.add(rim)
bx(spin,0,-.11,0,.045,.12,.025,0x1d2026);for(let s of [-1,1])bx(spin,s*.085,0,0,.16,.04,.025,0x1d2026)
bx(spin,0,-.035,.005,.05,.035,.03,0x0f1114);bx(spin,0,-.035,.021,.025,.02,.006,0xc8281c)
bx(spin,0,.17,.0,.03,.022,.05,0xd6ff36)
const grip=[-1,1].map(k=>bx(spin,k*.168,.02,.025,.075,.11,.075,0xe3aa7c))
// stolar
for(let s of [-1,1]){
 let x=.33*s
 bx(cab,x,.57,.2,.46,.12,.5,seat)
 bx(cab,x,.87,.47,.46,.55,.11,seat,-.16)
 bx(cab,x,.87,.414,.12,.46,.012,0xc8281c,-.16)
 bx(cab,x,1.23,.53,.24,.15,.08,seat,-.16)
}
bx(cab,0,.55,.98,1.46,.12,.42,seat)
bx(cab,0,.8,1.13,1.46,.36,.1,seat,-.3)
// dörrsidor, stolpar och innertak för de gamla bilmodellerna (Sund 56 har egna från Blender, så de döljs där)
const gen=new T.Group();cab.add(gen)
const doorIn=new T.Group();doorIn.position.set(-.95,0,-.86);gen.add(doorIn)
bx(doorIn,.09,.7,.6,.05,.42,1.16,pillar)
bx(doorIn,.135,.78,.68,.07,.045,.46,0x1e2128)
painted.push(bx(doorIn,.115,.895,.6,.02,.03,1.12,red))
bx(doorIn,.12,.82,.32,.02,.03,.1,0xc9cdd2)
bx(gen,-.86,.7,.7,.05,.42,.62,pillar);painted.push(bx(gen,-.835,.895,.7,.02,.03,.6,red))
bx(gen,.86,.7,.07,.05,.42,1.78,pillar);painted.push(bx(gen,.835,.895,.07,.02,.03,1.74,red))
bx(gen,.815,.78,-.18,.07,.045,.46,0x1e2128)
// solskydd och backspegel i egna grupper: Pilen RS har lägre vindruta, där skulle de sticka ut genom glaset
const visors=new T.Group(),mirror=new T.Group();cab.add(visors,mirror)
for(let s of [-1,1]){
 rod(gen,[s*.84,.89,-.78],[s*.68,1.42,-.13],.05,.04,pillar)
 rod(gen,[s*.85,.9,.38],[s*.69,1.42,.38],.06,.11,pillar)
 rod(gen,[s*.83,.9,1.26],[s*.66,1.42,.98],.06,.16,pillar)
 bx(visors,s*.38,1.375,-.07,.34,.018,.15,0xa8a092,.35)
}
bx(gen,0,1.418,.42,1.38,.025,1.1,liner)
// backspegel
rod(mirror,[0,1.41,-.11],[0,1.35,-.15],.02,.02,dark)
bx(mirror,0,1.33,-.16,.2,.06,.025,dark);bx(mirror,0,1.33,-.146,.18,.045,.004,glow(0x9fb4c4))
const eye=new T.Object3D();eye.position.set(-.33,1.27,.13);cab.add(eye)

// ---------- Gubben ----------
const look={top:0x2f7fd8,stripe:0xd6ff36,pants:0x2b2f3a,shoe:0xeeeae0,skin:0xe3aa7c,hair:0x4a2f1f,cap:0xe23b24}
// Kevin 0.37: gubben i bilen ska vara samma modell som gubben man går med (life.js). life.js byggs efter den här
// delen, så de första gubbarna byts ut i frame() när KVrider finns. Armarna i life.js är [arm,k,armbåge].
function lifeBody(p){
 const r=globalThis.KVrider();p.add(r.g);r.g.visible=true
 return {g:r.g,legs:r.legs,arms:r.arms.map(([arm,k,elbow])=>[arm,elbow,k]),head:[r.head],dress:r.dress,emote:r.emote,punch:r.punch,hurt:r.hurt,life:true}
}
function person(p){
 if(globalThis.KVrider)return lifeBody(p)
 let g=new T.Group();p.add(g);let legs=[],arms=[],head=[]
 function joint(x,y){let j=new T.Group();j.position.set(x,y,0);g.add(j);return j}
 for(let k of [-1,1]){
  let hip=joint(k*.102,.874),arm=joint(k*.252,1.35)
  bx(hip,0,-.212,0,.172,.434,.19,look.pants)
  let knee=new T.Group();hip.add(knee);knee.position.y=-.42
  bx(knee,0,-.187,0,.145,.38,.16,look.pants);bx(knee,0,-.378,.04,.162,.102,.3,look.shoe)
  bx(arm,0,-.16,0,.134,.35,.183,look.top)
  let fore=new T.Group();arm.add(fore);fore.position.y=-.32
  bx(fore,0,-.11,0,.12,.24,.15,look.top);bx(fore,0,-.26,0,.085,.08,.095,look.skin)
  legs.push([hip,knee,k]);arms.push([arm,fore,k])
 }
 bx(g,0,1.14,0,.419,.567,.26,look.top)
 bx(g,0,1.2,.132,.42,.06,.012,look.stripe);bx(g,0,1.36,0,.2,.06,.2,look.skin)
 head.push(bx(g,0,1.535,0,.286,.337,.297,look.skin),bx(g,0,1.64,-.03,.31,.12,.31,look.hair),bx(g,0,1.5,-.135,.3,.24,.05,look.hair),
  bx(g,0,1.685,0,.32,.08,.32,look.cap),bx(g,0,1.655,.2,.28,.025,.15,look.cap),
  bx(g,-.07,1.56,.15,.045,.045,.01,0x15171c),bx(g,.07,1.56,.15,.045,.045,.01,0x15171c))
 return {g,legs,arms,head}
}
// Gubben i bilen och gubben man går med ska vara samma person: samma kläder (P.style eller standardkläderna),
// hud och hår som gubben i life.js. Varje gubbe får egna material så att färgerna kan bytas.
function dressable(p){
 if(p.dress)return p
 const parts=[]
 p.g.traverse(m=>{if(!m.isMesh)return;const c=m.material.color.getHex(),i=c===look.top||c===look.stripe?0:c===look.pants?1:c===look.shoe?2:c===look.cap?3:c===look.skin?4:c===look.hair?5:-1
  if(i<0)return;m.material=m.material.clone();parts.push([m,i])})
 p.dress=st=>{const k=(st||[]).join();if(p.sig===k)return;p.sig=k
  for(const [m,i] of parts){const c=i===4?'#e6b184':i===5?'#553320':st?.[i];m.visible=!!c;if(c)m.material.color.set(c)}}
 return p
}
globalThis.KVdressable=dressable
// Kevin 0.38: telefonen i handen. Höger arm (k<0) lyfts upp framför ansiktet och en telefon sitter i handen.
// Används för en själv (i bilen, till fots, på fordon) och för andra spelare (de skickar ph=1 när telefonen är uppe).
const phoneMat=[new T.MeshLambertMaterial({color:0x15181d}),new T.MeshBasicMaterial({color:0x9fd8ff})]
function phoneHold(arm,fore,on){
 let p=fore.userData.phone
 if(!p){if(!on)return
  p=new T.Group();const c=new T.Mesh(new T.BoxGeometry(.085,.17,.016),phoneMat[0]),sc=new T.Mesh(new T.BoxGeometry(.072,.148,.003),phoneMat[1])
  sc.position.z=.009;p.add(c,sc);p.position.set(0,-.33,.08);fore.add(p);fore.userData.phone=p}
 p.visible=on
 if(on){arm.rotation.set(-.95,0,.3);fore.rotation.set(-1.45,0,0)}
}
globalThis.KVphoneHold=phoneHold
const rightArm=b=>b.arms.find(a=>a[2]<0);globalThis.KVrightArm=rightArm
const driver=dressable(person(cab))
driver.g.scale.setScalar(.9);driver.g.position.set(-.33,.62-.874*.9,.24);driver.g.rotation.y=Math.PI
for(let [hip,knee] of driver.legs){hip.rotation.x=-1.42;knee.rotation.x=1.2}
// Kevin 1.22: lastbilens förare sitter i den egna hytten (kupén med den vanliga föraren döljs i lastbilen)
const trucker=dressable(person(truckBody));trucker.g.position.set(-.6,1.94-.874,-3.44);trucker.g.rotation.y=Math.PI
// Kevin 1.11: den som sitter bredvid (passagerarstolen, spegelvänd mot föraren)
const buddy=dressable(person(cab));buddy.g.scale.setScalar(.9);buddy.g.position.set(.33,.62-.874*.9,.24);buddy.g.rotation.y=Math.PI;buddy.g.visible=false
const walker=dressable(person(scene));walker.g.scale.setScalar(1.035);walker.g.visible=false   // Kevin 0.37: samma storlek som när man går

// ---------- Glas, skador ----------
const glassy=[],big=[],dent=[],boxes=[]
chassis.traverse(m=>{
 if(!m.isMesh||!m.material?.color)return
 let c=m.material.color.getHex()
 if(c===0x183249||c===0x1d3a4c||c===0x13222e){   // Kevin 1.18: 0x13222e är glaset på Pilen RS och Sidvind GT, som var helt svart
  m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.45;m.material.depthWrite=false;m.castShadow=false;glassy.push(m)}
})
for(let m of oldParts)if(m.isMesh&&m.scale.z>4)big.push(m)
// Kevin 1.22: rörbågar, extraljus och avgasrör flyttas hela vid krock, så att de behåller formen
for(const B of [S56,VKN,GNS])for(const k in B.opt)if(/^(fram|ljus|bak)_\d$/.test(k))B.opt[k].traverse(m=>{if(m.isMesh){m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new T.Vector3());m.userData.stel=[c.x,c.y,c.z]}})
sundBody.traverse(m=>{if(m.isMesh)dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===sundDoor?SUND56.hinge:null})})
pilenBody.traverse(m=>{if(m.isMesh&&!m.userData.livery)dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===pilenDoor?PILEN.hinge:null})})
gnistanBody.traverse(m=>{if(m.isMesh)dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===gnistanDoor?GNISTAN.hinge:null})})
sidvindBody.traverse(m=>{if(m.isMesh)dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===sidvindDoor?SIDVIND.hinge:null})})
vikenBody.traverse(m=>{if(m.isMesh)dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===vikenDoor?VIKEN.hinge:null})})
for(const k of ['ljus_1','tak_2'])WRC.opt[k].traverse(m=>{if(m.isMesh)m.userData.stel=k==='ljus_1'?[0,.8,-2.33]:[0,1.7,.07]})   // lamporna behåller formen vid krock
wrBody.traverse(m=>{if(m.isMesh)dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===wrDoor||m.parent.parent===wrDoor?SUNDWR.hinge:null})})
tjurBody.traverse(m=>{if(m.isMesh)dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===tjurDoor?TJUREN.hinge:null})})
skapBody.traverse(m=>{if(m.isMesh&&m.userData.sund!=='skylt')dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===skapDoor?SKAPBIL.hinge:null})})
horBody.traverse(m=>{if(m.isMesh&&!m.userData.livery)dent.push({m,orig:m.geometry.attributes.position.array.slice(),off:m.parent===horDoor?HORISONT.hinge:null})})
for(let m of chassis.children)if(m.isMesh)boxes.push({m,p:m.position.clone(),r:m.rotation.clone()})
const hz=(x,y,z)=>{let s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
const cl=v=>Math.min(1,Math.max(0,v))
let lastDent=''
// Kevin 0.156: bucklor för en del. Används för min bil och för de andras (geo = den bilens egen form)
function buckla(geo,orig,off,st,d){
  let pos=geo.attributes.position,a=pos.array
  for(let i=0;i<a.length;i+=3){
   // Kevin 1.17: avgasrören flyttas hela (st), så att de behåller formen
   let x=st?st[0]:orig[i]+(off?off[0]:0),y=st?st[1]:orig[i+1]+(off?off[1]:0),z=st?st[2]:orig[i+2]+(off?off[2]:0)
   let j=.55+.9*hz(Math.round(x*18),Math.round(y*18),Math.round(z*18))
   let wf=cl((-z-1.3)/1.05),wb=cl((z-1.3)/1.05),band=Math.max(0,1-Math.abs(y-.72)/.55)
   let wl=cl((-x-.5)/.45)*band,wr=cl((x-.5)/.45)*band,end=d.front*wf+d.rear*wb
   let dz=(d.front*.34*wf*wf-d.rear*.3*wb*wb)*j
   let dy=-end*.08*j*(y>.62?1:.25)
   let dx=(d.left*.12*wl-d.right*.12*wr)*j*(.7+.3*Math.cos(z*2.1))-Math.sign(x)*end*.06*j*Math.abs(x)
   a[i]=orig[i]+dx;a[i+1]=orig[i+1]+dy;a[i+2]=orig[i+2]+dz
  }
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
}
// Kevin 0.156: alla bilar av samma modell delade form, så mina bucklor syntes på de andras. Min bil får en egen form vid första bucklan.
let egenForm=false
function crumple(d){
 const hel=!(d.front||d.rear||d.left||d.right)
 if(!egenForm&&!hel){egenForm=true;for(const e of dent){e.hel=e.m.geometry;e.m.geometry=e.m.geometry.clone()}}
 if(egenForm)for(let {m,orig,off} of dent)buckla(m.geometry,orig,off,m.userData.stel,d)
 for(let {m,p,r} of boxes){
  let j=.5+hz(p.x*7,p.y*7,p.z*7),wf=cl((-p.z-1.2)),wb=cl(p.z-1.2),wl=p.x<-.6?1:0,wr=p.x>.6?1:0,end=d.front*wf+d.rear*wb
  m.position.set(p.x+(d.left*wl-d.right*wr)*.07*j,p.y-end*.05*j,p.z+(d.front*.24*wf-d.rear*.22*wb)*j)
  m.rotation.set(r.x+(j-.9)*.3*end,r.y+(j-.9)*.25*(d.left*wl+d.right*wr+end),r.z+(j-1)*.2*(d.left*wl+d.right*wr))
 }
 if(sundHead)sundHead.material.color.set(d.front>.45?0x3d3a33:KVKIT.lamp())
 if(pilenHead)pilenHead.material.color.set(d.front>.45?0x3d3a33:0xf4fbff)
 if(gnistanHead)gnistanHead.material.color.set(d.front>.45?0x3d3a33:KVKIT.lamp())
 if(sidvindHead)sidvindHead.material.color.set(d.front>.45?0x3d3a33:0xf2fbff)
 if(wrHead)wrHead.material.color.set(d.front>.45?0x3d3a33:KVKIT.lamp())
if(skapHead)skapHead.material.color.set(d.front>.45?0x3d3a33:KVKIT.lamp())
 if(horHead)horHead.material.color.set(d.front>.45?0x3d3a33:KVKIT.lamp())
 if(tjurHead)tjurHead.material.color.set(d.front>.45?0x3d3a33:KVKIT.lamp())
}
const tmp=new T.Vector3(),stepDoor={v:0}
function frame(P,far,dt,menu,t){
 if(!driver.life&&globalThis.KVrider)for(const o of [driver,walker,trucker]){
  const par=o.g.parent,n=lifeBody(par);n.g.position.copy(o.g.position);n.g.rotation.copy(o.g.rotation);n.g.scale.copy(o.g.scale);n.g.visible=o.g.visible
  par.remove(o.g);Object.assign(o,n)}
 // film: den filmiska kameran (11-filmkamera.js) tittar utifrån, så då ska föraren och gubbens huvud synas
 let film=!!globalThis.KVC?.active,fp=far===2&&!P.foot&&!menu&&!P.aerial&&!P.splash&&!film,d=P.dmg||{front:0,rear:0,left:0,right:0}
 // dörren
 stepDoor.v+=((P.doorOpen||0)-stepDoor.v)*(1-Math.exp(-dt*10))
 let swing=-1.1*stepDoor.v*stepDoor.v*(3-2*stepDoor.v)
 sundDoor.rotation.y=swing;pilenDoor.rotation.y=swing;gnistanDoor.rotation.y=swing;sidvindDoor.rotation.y=swing;vikenDoor.rotation.y=swing;wrDoor.rotation.y=swing;tjurDoor.rotation.x=tjurSwing(swing);skapDoor.rotation.y=swing;horDoor.rotation.y=swing;doorIn.rotation.y=0;gen.visible=!isBlender(P.model)
 // Pilen RS är låg: kupén (stolar, ratt, förare) sitter lägre och längre bak, under det låga taket
 kupePlats(cab,P.model)
 if(P.model===5&&!menu&&!P.park){const v=(P.vx*Math.cos(P.a)+P.vz*Math.sin(P.a))*dt/(.45*BARGSK);for(const w of bargWheels){w.rotation.x-=v;if(w.position.z<0)w.rotation.y=-hjulVinkel(P.steer,Math.hypot(P.vx,P.vz))}}
 // Sund 56 och Pilen: inga solskydd. I Pilen hänger backspegeln i taket strax bakom vindrutans överkant
 visors.visible=!isBlender(P.model);mirror.position.set(0,P.model===9?-.02:0,P.model===1?.31:P.model===9?.2:0)
 // förare och ratt
 driver.dress(P.style||globalThis.KVOUTFIT)
 driver.g.visible=!P.foot&&!P.park&&!P.small&&!fp
 if(P.model===8){trucker.dress(P.style||globalThis.KVOUTFIT);trucker.g.visible=driver.g.visible;for(const [hip,knee] of trucker.legs){hip.rotation.x=-1.5;knee.rotation.x=1.25}
  styrArmar(trucker.arms,P.steer,-1.25);{const [arm,fore]=rightArm(trucker);phoneHold(arm,fore,!!globalThis.KVP?.isOpen)}}
 // Sund 56 har golvbaljan högre upp (0,40 m) – där sträcker föraren fram benen som i en låg sportbil,
 // annars går skorna igenom golvet. Övriga bilar har lägre golv och behåller den gamla ställningen.
 for(let [hip,knee] of driver.legs){hip.rotation.x=isBlender(P.model)?-1.7:-1.42;knee.rotation.x=isBlender(P.model)?.55:1.2}
 for(let m of driver.head)m.visible=!fp
 {const bo=globalThis.KVM?.buddyOf?.()||globalThis.KVTAXI;buddy.g.visible=!!bo&&!P.foot&&!P.park&&!P.small&&P.model!==8   // Kevin 1.11: kompisen bredvid
  if(bo)buddy.dress(bo.ou||globalThis.KVOUTFIT);for(let [hip,knee] of buddy.legs){hip.rotation.x=isBlender(P.model)?-1.7:-1.42;knee.rotation.x=isBlender(P.model)?.55:1.2}}
 // ögat: i Sund 56 lite lägre och längre bak, så att taket och vindrutans överkant inte ligger mot pannan
 if(isBlender(P.model))eye.position.set(-.33,1.19,.27);else eye.position.set(-.33,1.27,.13)
 // lastbilen: ögat sitter vid förarstolen i den egna hytten (räknat i bilens skalade mått), spelets kupé och förare döljs
 if(P.model===8)eye.position.set(-.6/1.3,2.72/1.75,-3.45/2.25)
 cab.visible=P.model!==8
 truckSpin.rotation.z=-(P.steer||0)*2.4;if(P.model===8){const v=Math.hypot(P.vx||0,P.vz||0),t=performance.now()/1000;if(truckNeedles[0])truckNeedles[0].rotation.z=2.3-Math.min(4.6,v*3.6/110*4.6);if(truckNeedles[1])truckNeedles[1].rotation.z=2.3-Math.min(4.6,.6+(P.gas?2.4:0)+v*.06);for(const g of truckTree)g.rotation.z=Math.sin(t*1.7)*.12+(P.steer||0)*.3}
 spin.rotation.z=-(P.steer||0)*1.7
 styrArmar(driver.arms,P.steer,-1.5);for(const [arm] of driver.arms)arm.visible=!fp
 {const [arm,fore]=rightArm(driver);phoneHold(arm,fore,!!globalThis.KVP?.isOpen&&!fp)}
 for(let m of grip)m.visible=fp&&!P.foot
 let kmh=Math.hypot(P.vx,P.vz)*3.6*(globalThis.KVSPEED??1)
 gauges[0].rotation.z=2.3-Math.min(1,(P.rpm||800)/((P.rpmMax||7000)*1.1))*4.6
 gauges[1].rotation.z=2.3-Math.min(1,kmh/240)*4.6
 // förarvyn: dölj stora lådor i de gamla modellerna, tunnare glas
 for(let m of big)m.visible=!isBlender(P.model)&&!fp
 for(let m of glassy)m.material.opacity=KVKIT.glas(null,fp)
 // skador
 let sig=[d.front,d.rear,d.left,d.right].map(v=>v.toFixed(2)).join()
 if(sig!==lastDent){lastDent=sig;crumple(d)}
 for(let w of wheels){let side=w.position.x<0?d.left:d.right;w.rotation.z=Math.sign(w.position.x)*(KVKIT.camber(null,P.model)+side*.2*(w.position.z<0?1+d.front:1))}
 if(sundTail&&d.rear>.45)sundTail.material.color.set(P.stop?0x5a1a14:0x2a0a0c)
 if(pilenTail&&d.rear>.45)pilenTail.material.color.set(P.stop?0x5a1a14:0x2a0a0c)
 if(gnistanTail&&d.rear>.45)gnistanTail.material.color.set(P.stop?0x5a1a14:0x2a0a0c)
 if(sidvindTail&&d.rear>.45)sidvindTail.material.color.set(P.stop?0x5a1a14:0x2a0a0c)
 if(wrTail&&d.rear>.45)wrTail.material.color.set(P.stop?0x5a1a14:0x2a0a0c)
 if(horTail&&d.rear>.45)horTail.material.color.set(P.stop?0x5a1a14:0x2a0a0c)
 if(tjurTail&&d.rear>.45)tjurTail.material.color.set(P.stop?0x5a1a14:0x2a0a0c)
 if(d.front>.6&&!menu&&!P.aerial&&Math.random()<dt*2.5){let [u,v]=point(P.x,P.z,P.a,1.9,(Math.random()-.5)*.8);plumes.push([u,v,t,Math.random()-.5])}
 // gubben till fots
 let F=P.foot;walker.g.visible=!!F
 if(F)walker.dress(P.style||globalThis.KVOUTFIT)
 if(F){
  if(F.anim!=null&&F.door){
   // kliva i/ur: från förarstolen, upp över tröskeln och ut genom dörren
   let s=F.anim,k=cl((s-.12)/.78),HIP=.874*(.9+.135*k*k*(3-2*k));k=k*k*(3-2*k)
   tmp.set(-.33,.62,.24);cab.localToWorld(tmp)
   let [u,v]=F.door,gy=roadHeight(D,F.road,u,v)+HIP
   F.x=tmp.x+(u-tmp.x)*k;F.z=tmp.z+(v-tmp.z)*k
   F.y=tmp.y+(gy-tmp.y)*k+Math.sin(k*Math.PI)*.1-HIP
   let k2=cl((s-.04)/.55),fa=P.a+Math.atan2(Math.sin(F.a-P.a),Math.cos(F.a-P.a))*k2,sit=1-cl((s-.3)/.6)
   walker.g.scale.setScalar(.9+.135*k)   // Kevin 0.37: lika stor som föraren i bilen och som gångaren ute, så att huvudet inte går genom taket
   walker.g.position.set(F.x,F.y,F.z);walker.g.rotation.y=Math.atan2(Math.cos(fa),Math.sin(fa))
   for(let [hip,knee,k3] of walker.legs){let b=Math.pow(sit,k3<0?1:.55);hip.rotation.x=-1.42*b-(k3<0?Math.sin(k*Math.PI)*.35:0);knee.rotation.x=1.2*b+(k3<0?Math.sin(k*Math.PI)*.5:0)}
   for(let [arm,fore,k3] of walker.arms){let r=Math.sin(k*Math.PI)*(k3>0?1:.35);arm.rotation.set(-.25-1.7*r,0,-k3*(.08+.25*r));fore.rotation.x=-.3-.3*r}
   for(let m of walker.head)m.visible=far!==2||film
  }else{
  F.y=roadHeight(D,F.road,F.x,F.z)+(F.jump||0)
  walker.g.scale.setScalar(1.035)
  walker.g.position.set(F.x,F.y+.03,F.z);walker.g.rotation.y=Math.atan2(Math.cos(F.a),Math.sin(F.a))
  let stride=Math.min(1.25,F.v/2),ph=(F.dist||0)*(F.v>3?2.2:2.9),air=F.jump>0?1:0
  for(let [hip,knee,k] of walker.legs){hip.rotation.x=air?-.5+k*.2:stride*(k*.45*Math.sin(ph)-.05);knee.rotation.x=air?.9:stride*(.15+.65*Math.max(0,k*Math.cos(ph)))}
  for(let [arm,fore,k] of walker.arms){arm.rotation.set(air?-2.4:-k*stride*.55*Math.sin(ph),0,air?-k*.3:-k*.05);fore.rotation.x=-.25-stride*.5}
  globalThis.KVMANNE?.gang(walker.g,ph,Math.min(1,stride),Math.min(1,Math.max(0,(F.v-2.1)/3)),!!air)
  {const [arm,fore]=rightArm(walker);phoneHold(arm,fore,!!globalThis.KVP?.isOpen&&!globalThis.KVFISKE?.hand())}
  for(let m of walker.head)m.visible=far!==2||film
  }
 }
}
function footCam(cam,P,far){
 let F=P.foot,h=F.cam+P.orbit,y=F.y??roadHeight(D,F.road,F.x,F.z)
 if(far===2){
  cam.fov=72;cam.position.set(F.x+Math.cos(h)*.12,y+1.58,F.z+Math.sin(h)*.12)
  cam.lookAt(cam.position.x+Math.cos(h)*9,cam.position.y+9*(uppLut(P.look)-.06),cam.position.z+Math.sin(h)*9)
 }else{
  let dist=far===1?8.5:4.4,alt=Math.min(1.25,Math.max(.02,.3+P.look*.7))
  let px=F.x-Math.cos(h)*dist*Math.cos(alt),pz=F.z-Math.sin(h)*dist*Math.cos(alt)
  cam.fov=far===1?55:62
  cam.position.set(px,Math.max(y+1.2+dist*Math.sin(alt),roadHeight(D,-1,px,pz)+.45),pz)
  cam.lookAt(F.x,y+1.3,F.z);cam.rotateX(uppVrid(P.look,.4))
 }
}
function eyePos(){car.updateMatrixWorld(true);return eye.getWorldPosition(tmp)}
// delar som 12-tillsammans.js behöver för att rita andra spelares bilar och gubbar
return {frame,footCam,eye:eyePos,parts:{spin,truckSpin,cab,gen,driver,trucker,buddy,walker,person,grip,big,glassy,stepDoor,dent,boxes,buckla}}
})()
globalThis.KVD=KVD
// Kevin: spela tillsammans över nätet med en rumskod. En spelare skapar ett rum och får en kod, de andra skriver in
// koden. Kopplingen går direkt mellan webbläsarna (WebRTC) via den gratis kopplingstjänsten PeerJS, som laddas från
// nätet först när man skapar eller går med i ett rum (resten av spelet fungerar fortfarande utan internet).
// Den som skapar rummet är värd: alla skickar sin bil till värden, och värden skickar direkt vidare till alla andra.
// Man ser de andras bilar (rätt modell, färg och skylt, föraren bakom ratten, dörren som öppnas), deras gubbe när de
// kliver ur, och namnet ovanför. Bilarna krockar med varandra. Allt som kommer från andra kontrolleras innan det används.
// För att det ska kännas som realtid: 30 uppdateringar i sekunden, värden skickar vidare varje bil direkt, kanalen
// väntar inte på borttappade paket, och alla har en gemensam klocka (synkas mot värden) så att varje bil kan räknas
// fram till där den är just nu (fart och svängning), och små fel rättas mjukt i stället för att bilen hoppar.
// Världen är gemensam: värden bestämmer över trafikbilarna, tågen, bron och tiden på dygnet (folk, båtar, solen),
// och gästerna följer värdens värld. Trafiken stannar och kör om för alla spelare, inte bara för värden.
// Felsökning: lägg #lokal sist i adressen – då kopplas flikar i samma webbläsare ihop utan nätet.
const KVM=(()=>{
 const PK=KVD.parts
 const PEER_URL='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
 const MAX=10,RATE=1/20,LOCAL=/lokal/i.test(location.hash)   // Kevin 0.41: 20 gånger i sekunden räcker (förutsägelsen fyller i), mindre att skicka
 // Kevin 0.41: skicka inte mer till någon vars uppkoppling inte hinner med – annars växer kön och pingen blir hög hela tiden
 const free=c=>c.open&&(c.dataChannel?.bufferedAmount||0)<48000
 // Kevin 0.41: det som sällan ändras (kläder, färg, skylt, kit, bilmodell, fordon man tagit) skickas bara när det ändras och en gång i sekunden
 const SLOW=['ou','dm','c','r','k','m','ag','tp','rd','lc'];let slowSig='',slowAt=0
 function slim(s){const sig=JSON.stringify(SLOW.map(k=>s[k])),now=performance.now()
  if(sig!==slowSig||now-slowAt>1000){slowSig=sig;slowAt=now;return s}
  const t={...s};for(const k of SLOW)delete t[k];return t}
 const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 // riktig slump: spelet gör Math.random förutsägbar (samma värld varje gång), då skulle alla få samma rumskod
 const rnd=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n
 let net=null,sendT=0,lastHit=0,busy=false
 // gemensam klocka i millisekunder: väggklocka + rättning mot värdens klocka (värden har rättning 0)
 let lastClean=null,clockFix=0,bestRtt=1e9,pingT=0,myBud=null   // myBud: kompisen som sitter bredvid mig (Kevin 1.11)
 const clock=()=>performance.timeOrigin+performance.now()+clockFix
 function pong(t0,h){const now=performance.timeOrigin+performance.now(),rtt=now-t0;if(rtt<0||rtt>5000)return
  // Kevin 0.67: den snabbaste av de senaste 20 mätningarna styr klockan. En mätning som fick vänta på att spelet ritade
  // klart gör klockan fel, och då ser alla ut att ligga efter.
  rtts.push([rtt,h+rtt/2-now]);if(rtts.length>20)rtts.shift()
  const b=rtts.reduce((p,q)=>q[0]<p[0]?q:p);bestRtt=b[0];clockFix=b[1]}
 let rtts=[]
 const others=new Map()   // id -> {name,s,at,r(bil),w(gubbe),tag}
 const num=(v,lo,hi,d=0)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d
 const cleanName=n=>String(n??'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,16)||'Spelare'
 let myName=cleanName(localStorage.getItem('kvd.namn')||'')
 if(myName==='Spelare')myName=''
 // ---------- det som skickas: bilens läge och utseende, och gubben om man gått ur
 // Andersson 0.63: bråk med fotgängare och den utkastade föraren (life.js, KVbrawlState), med tiderna i den gemensamma klockan
 function brawls(){
  const B=globalThis.KVbrawlState?.();if(!B)return {nb:null,dr:null}
  const r3=v=>Math.round(v*1000)/1000,T=v=>v?Math.round(clock()-(performance.now()-v)):0
  return {nb:B.nb.length?B.nb.map(([id,t,ox,oz,yaw,st,run,hit,hs,pu,ps,dn,gu])=>[id,r3(t),r3(ox),r3(oz),r3(yaw),r3(st),r3(run),T(hit),hs,T(pu),ps,T(dn),r3(gu)]):null,
   dr:B.dr?(([x,y,z,yaw,st,run,hit,hs,pu,ps,dn,gu])=>[r3(x),r3(y),r3(z),r3(yaw),r3(st),r3(run),T(hit),hs,T(pu),ps,T(dn),r3(gu)])(B.dr):null}
 }
 // Kevin 0.156: bucklorna i steg om 0,05, så att de inte skickas i onödan
 const dmNet=d=>{const v=d?[d.front,d.rear,d.left,d.right].map(q=>Math.round((q||0)*20)/20):[];return v.some(Boolean)?v:0}
 const dmTvatt=v=>Array.isArray(v)&&v.length===4&&v.every(q=>Number.isFinite(+q))?dmNet({front:num(+v[0],0,1),rear:num(+v[1],0,1),left:num(+v[2],0,1),right:num(+v[3],0,1)}):0
 function myState(){
  const q=P.loan&&!P.loan.ride&&borrowed.has(P.loan.id)?borrowed.get(P.loan.id).m.quaternion:car.quaternion,w=PK.walker.g,r3=v=>Math.round(v*1000)/1000
  // Gubben man går med (P.park betyder att bilen står parkerad och man går), och fordonet man åker på
  const go=P.golf&&globalThis.KVGOLF?.me()||0,walk=!!P.park&&!P.craft&&!go&&!(P.shop&&!P.shopAt&&!P.skapar)&&!P.passenger&&!P.bus&&!P.jet,   // Kevin 0.64: go = golfrundan
   ride=P.small&&!P.park?P.small:0
  // Kevin 1.16: har jag tagit en trafikbil är det den som skickas (min egen bil finns inte då)
  const lent=!!P.loan&&!P.loan.ride&&borrowed.has(P.loan.id),cp=lent?borrowed.get(P.loan.id).m.position:car.position
  const foot=go?[r3(go[1]+Math.sin(go[4])),r3(heightAt(D,go[1],go[2])),r3(go[2]-Math.cos(go[4])),r3(-go[4])]:walk?[r3(P.x),r3(P.swim?(P.yta||0)-.06:(P.strand?heightAt(D,P.x,P.z)+P.level:roadHeight(D,P.roadId??-1,P.x,P.z))+(P.jumpY||0)),r3(P.z),r3(Math.PI/2-P.a)]:P.jet?[r3(P.x),r3(globalThis.KVJET.J.y+1.2),r3(P.z),r3(Math.PI/2-P.a)]:P.bus&&P.park?[r3(P.x),r3(heightAt(D,P.x,P.z)+(P.level||0)+.36),r3(P.z),r3(Math.PI/2-P.a)]:P.foot&&w.visible?[r3(w.position.x),r3(w.position.y),r3(w.position.z),r3(w.rotation.y)]:null
  // fordonen jag har tagit: där de faktiskt står (åker jag eller har ställt av den: min plats, inte där jag tog den)
  const rd=[];(globalThis.PL?.rides||[]).forEach((v,i)=>{if(!v.mine||!v.ts)return
   const q=P.loan?.ride===v?P.park||P:v;rd.push([i,r3(q.x),r3(q.z),r3(q.a),P.loan?.ride===v&&!P.park?1:0,v.ts,...(v.reserv&&v.f!=null?[v.f,v.typ|0]:[])])})
  return {v:ride,ou:P.style||globalThis.KVOUTFIT||null,   // Kevin: kläderna heter ou (sy är bilens höjd – samma namn gjorde andras bilar platta)
  jp:globalThis.KVJET?.net()||0,rd,x:r3(cp.x),y:r3(cp.y),z:r3(cp.z),qx:r3(q.x),qy:r3(q.y),qz:r3(q.z),qw:r3(q.w),
   sx:r3(car.scale.x),sy:r3(car.scale.y),sz:r3(car.scale.z),m:P.model|0,c:P.tint,r:P.reg,k:KVKIT.code(),ag:globalThis.KVag?.()||'',   // Kevin 0.183: ag = vems bil det är
   px:r3(P.x),pz:r3(P.z),a:r3(P.a),vx:r3(P.vx||0),vz:r3(P.vz||0),st:r3(P.steer||0),d:r3(P.doorOpen||0),
   // Gilliniels 0.171: Skicka hjulspinn separat så att bilen kan stå still i nätverket.
   burnout:P.burnout&&!walk&&!P.foot&&!home?1:0,bs:P.stop&&!walk&&!P.foot&&!home?1:0,   // Kevin 0.174: bs = bromsar (bromsljusen)
   g:!P.foot&&!walk&&!ride&&!P.craft&&!go&&!home&&!!(keys.KeyW||keys.ArrowUp)?1:0,sl:P.slip&&!P.foot&&!walk?1:0,   // Kevin 0.75: ingen gas när man har klivit ur
   tp:Math.round(P.spec?.[3]||175),
   go,f:foot,lu:P.jumpY>(P.roofY||0)+.02?1:0,du:walk&&P.duck&&!P.shop?1:0,rl:walk&&P.rull&&performance.now()-P.rull.t0<1000?[Math.round(clock()-(performance.now()-P.rull.t0)),r3(P.rull.a)]:0,wh:ride===2?r3(P.wheelie||0):0,ph:globalThis.KVP?.isOpen&&!(walk&&globalThis.KVFISKE?.hand())?1:0,   // Kevin 0.38: telefonen är uppe
   fl:P.flat>performance.now()&&walk?1:0,   // William 0.94: tillplattad av en bil
   pu:P.punch&&walk?[P.punch.side,Math.round(clock()-(performance.now()-P.punch.t0))]:null,hu:P.hurt&&walk&&!(P.knock>0)&&performance.now()-P.hurt<600?[Math.round(clock()-(performance.now()-P.hurt)),P.hurtSide]:0,   // Andersson 0.63: slag (hand, när) och träff (när, handen som slog)
   ci:globalThis.KVCORAL?.net()||0,   // Oskar 0.192: uppdraget på Coral Ivory (missions.js)
   wz:globalThis.KVWATZ?.net()||0,po:globalThis.KVPOLIS?.net()||0,   // Andersson 1.41: polisen (polis.js)
   ra:P.rag&&walk?[Math.round(clock()-(performance.now()-P.rag.t0)),...P.rag.v,P.rag.hit?1:0]:0,   // William 0.145: ragdoll (när, farten, påkörd). De andra räknar ut fallet själva
   em:P.emote&&walk?[P.emote.id,Math.round(clock()-(performance.now()-P.emote.t0))]:null,   // Kevin 0.49: emote (nummer, när den började)
   cr:P.craft?(P.craft==='Vattenskoter'?2:1):0,   // sitter i båten eller på vattenskotern
   tl:SL.id>=0?[SL.id,(SL.hooked&&globalThis.KVTJANST?.drar()?1:0)+(SL.olle?2:0),r3(SL.hx),r3(SL.hz),r3(SL.b),Math.round(SL.ts)]:0,tk:SL.id>=0?[SL.k,SL.c]:0,   // Kevin 1.16: vilket släp jag har, om det är kopplat och var det står
   ri:P.park?P.park.roadId??-1:P.roadId??-1,ln:lent?P.loan.id|0:-1,ai:P.airTime&&!P.park?[r3(P.vertical||0)]:0,   // Kevin 1.16: vägen jag är på (broar), och trafikbilen jag har tagit
   bt:lent&&P.loan.id===globalThis.KVBERGID?r3(globalThis.KVBERG?.rel()||0):0,   // Kevin 0.161: hur Berglunds släp är vridet
   tx:lent&&globalThis.KVPASS?.bil===P.loan.id?[KVPASS.n,KVPASS.fro,KVPASS.spy]:0,th:globalThis.KVTAXIH?.net()||0,pk:globalThis.KVparkNet?.ut()||[],   // Kevin 0.156: taxikunderna i bilen
   ly:walk&&globalThis.KVFYR?.net()||0,   // Filip 0.202: stormlyktan i handen
   ub:walk&&globalThis.KVSIXTEN?.net()||0,   // Filip 0.197
   ob:walk&&globalThis.KVOLLEB?.net()||0,gb:walk&&globalThis.KVGOTE?.net()||0,   // Filip 0.176: var på Götes båt jag står
   ba:globalThis.KVBAT?.net()||0,bsl:globalThis.KVBTR?.net()||0,bo:walk&&globalThis.KVBAT?.min()||0,   // William 0.180: båtarna jag har tagit, och var på en båt jag är
   hv:(q=>q&&q.hp<q.hpMax?Math.max(1,Math.round(q.hp/q.hpMax*100)):0)(globalThis.KVstats?.()),   // Oskar 0.250: livet i procent, för bioskannern (0 = fullt)
   sn:globalThis.KVSNUT?.net()||0,se:globalThis.KVSEDLAR?.net()||0,   // William 0.252: poliserna efter mig (snut.js) och sedlarna jag har tappat (sedlar.js)
   hd:globalThis.KVFOLK?.net()||0,fp:globalThis.KVFOLK?.pass()&&!P.park?1:0,kg:globalThis.KVgang?.net()||0,   // William 0.255: maten i handen, Isak i bilen och kidsen som jagar mig (folk.js, life.js)
   mo:globalThis.KVMOT?.net()||0,   // William 0.253: matchen jag spelar (tennis.js, basket.js)
   vp:walk&&globalThis.KVVAPEN?.net()||0,   // William 0.240: vapnet i handen (vapen.js)
   rp:walk&&globalThis.KVRPG?.net()||0,   // Oskar 0.230: RPG:n på axeln
   fi:walk&&globalThis.KVFISKE?.net()||0,   // William 0.160: fiskespöet (spö, läge, flötets plats)
   kv:globalThis.KVKONV?.net()||0,   // Kevin 0.208: militärkonvojens händelser
   mx:globalThis.KVMEK?.xl()||0,   // Kevin 0.198: Mickes Mälaren XL
   mk:globalThis.KVMEK?.lage()||0,   // Kevin 0.156: mekanikern som kör fram min bil
   dm:lent?0:dmNet(P.dmg),sp:P.splash&&!walk?r3(Math.min(9,P.splash)):0,sw:walk&&P.swim?r3(P.swimPh||0)||.001:0,bu:P.bus&&P.park?[P.bus.id,P.bus.seat]:0,kr:walk&&(P.krymp??1)<1?r3(P.krymp):1,   // Kevin 0.156: bucklor, plask, simning, bussen och krympt
   sk:globalThis.KVSKROT?.net()||0,   // Kevin 0.195: det jag skrotar just nu
   bl:flakNet(P.last,P.flak),   // Kevin 0.152: flaket på bärgningsbilen och det som står på det
   ps:P.passenger&&!P.passenger.lc?String(P.passenger.who):0,   // Kevin 1.11: vems bil jag sitter bredvid i
   lc:(globalThis.KVCARS||[]).map(e=>[e.uid||'',r3(e.x),r3(e.z),r3(e.a),e.traffic!=null?0:e.m|0,e.c||'#ed3925',e.r||'',e.traffic??-1,r3(e.level||0),e.k||'',flakNet(e.b),e.traffic!=null?0:dmNet(e.dmg),r3(e.tb||0),e.traffic!=null?'':e.ag||'']),   // William 0.83: mina lämnade bilar
   tj:globalThis.KVTJANST?.stallning?.()||0,lv:globalThis.KVSTATS?.lv||1,pg:globalThis.KVSTATS?.pg||0,sc:globalThis.KVSTATS?.sc||0,   // William 0.75: poängtavlan (level, pengar, bästa drift)
   rg:null,
   cs:globalThis.KVCASINO?.me()||0,   // Kevin 0.61: vid vilket casinobord (1 roulette, 2 lyckohjulet) och hur mycket man satsat
   ...brawls(),   // Andersson 0.63: fotgängarna och föraren man slåss med
   ts:Math.round(clock())}
 }
 // allt från andra spelare tvättas: bara siffror inom rimliga gränser, färg som #rrggbb, skylt med tillåtna tecken
 // Kevin 0.62: insatserna per ruta vid casinots bord (bara kända rutor och rimliga belopp)
 const BETKEY=/^(n([0-9]|[12][0-9]|3[0-6])|[dc][123]|lo|hi|ev|od|re|bl|1|2|5|10|20|J|K)$/
 function cleanBets(b){const o={};if(b&&typeof b==='object')for(const [k,v] of Object.entries(b).slice(0,60))if(BETKEY.test(k)&&+v>0)o[k]=Math.round(num(+v,0,1e6));return o}
 // Kevin 0.152: flaket: [sort,nr,färg,skylt,tillval,u,w,mix,x,z,a], sort -1 = tomt men på väg upp eller ner
 const flakNet=(b,f)=>b||f?[...(b?b.slice(0,5):[-1,0,'','','']),...[f?.u||0,f?.w||0,f?.mix??1,f?.from?.x||0,f?.from?.z||0,f?.from?.a||0].map(v=>Math.round(v*1000)/1000),b?.[6]||'']:0
 const agTvatt=v=>/^[a-z0-9]{10,12}$/.test(v)?v:''
 function tvattaFlak(b){
  if(!Array.isArray(b)||b.length<11||b.length>12||!b.every((v,i)=>i>1&&i<5||i===11||Number.isFinite(+v)))return 0
  const k=Math.round(num(+b[0],-1,3)),nr=Math.round(num(+b[1],0,k===1?1e4:k===2?40:k===3?0:11));if(k===0&&(nr===5||nr===8))return 0
  return [k,nr,/^#[0-9a-f]{6}$/i.test(b[2])?b[2]:'#ed3925',String(b[3]??'').toUpperCase().replace(/[^A-Z0-9ÅÄÖ ]/g,'').slice(0,9),KVKIT.ok(b[4])?b[4]:KVKIT.DEF,num(+b[5],0,1),num(+b[6],0,1),num(+b[7],0,1),num(+b[8],-2e4,2e4),num(+b[9],-2e4,2e4),num(+b[10],-1e3,1e3),agTvatt(b[11])]}
 function clean(s){
  if(!s||typeof s!=='object')return null
  const n=(k,lo,hi,d=0)=>num(+s[k],lo,hi,d)
  const lc=Array.isArray(s.lc)?s.lc.slice(0,8).filter(c=>Array.isArray(c)&&typeof c[0]==='string'&&c[0]).map(c=>[c[0].replace(/[^a-z0-9]/g,'').slice(0,10),num(+c[1],-2e4,2e4),num(+c[2],-2e4,2e4),num(+c[3],-10,10),Math.round(num(+c[4],0,(globalThis.KVVEH?.length||10)-1)),
   /^#[0-9a-f]{6}$/i.test(c[5])?c[5]:'#ed3925',String(c[6]??'').toUpperCase().replace(/[^A-Z0-9ÅÄÖ ]/g,'').slice(0,9),Math.round(num(+c[7],-1,1e4,-1)),num(+c[8],-50,300),KVKIT.ok(c[9])?c[9]:KVKIT.DEF,tvattaFlak(c[10]),dmTvatt(c[11]),num(+c[12],-2.2,2.2),agTvatt(c[13])]):[]
  const pk=Array.isArray(s.pk)?s.pk.slice(0,12).filter(q=>Array.isArray(q)&&q.length===5&&q.every(v=>Number.isFinite(+v))).map(q=>[Math.round(num(+q[0],0,1e4)),num(+q[1],-2e4,2e4),num(+q[2],-2e4,2e4),num(+q[3],-1e3,1e3),num(+q[4],0,1e14)]):[]
  return {hd:globalThis.KVFOLK?.tvatta(s.hd)||0,fp:s.fp?1:0,kg:Array.isArray(s.kg)&&s.kg.length===9&&s.kg.every(v=>Number.isFinite(+v))?s.kg.map((v,i)=>i%3===2?num(+v,-1e3,1e3):num(+v,-2e4,2e4)):0,mo:globalThis.KVMOT?.tvatta(s.mo)||0,sn:globalThis.KVSNUT?.tvatta(s.sn)||0,se:globalThis.KVSEDLAR?.tvatta(s.se)||0,lc,pk,hv:Math.max(0,Math.min(100,s.hv|0)),vp:globalThis.KVVAPEN?.tvatta(s.vp)||0,rp:globalThis.KVRPG?.tvatta(s.rp)||0,bsl:globalThis.KVBTR?.tvatta(s.bsl)||0,kv:globalThis.KVKONV?.tvatta(s.kv)||0,mx:globalThis.KVMEK?.xlTvatta(s.mx)||0,sk:globalThis.KVSKROT?.tvatta(s.sk)||0,jp:globalThis.KVJET?.tvatta(s.jp)||0,gb:globalThis.KVGOTE?.tvatta(s.gb)||0,ub:globalThis.KVSIXTEN?.tvatta(s.ub)||0,ly:s.ly?1:0,ob:globalThis.KVOLLEB?.tvatta(s.ob)||0,mk:Array.isArray(s.mk)&&s.mk.length===5&&s.mk.every(v=>Number.isFinite(+v))?s.mk.map((v,i)=>i===3?Math.round(num(+v,0,2)):num(+v,-20000,20000)):0,tx:Array.isArray(s.tx)&&(s.tx.length===2||s.tx.length===3)&&s.tx.every(v=>Number.isFinite(+v))?[Math.round(num(+s.tx[0],0,4)),Math.round(num(+s.tx[1],0,500)),Math.round(num(+s.tx[2]||0,0,2))]:0,th:globalThis.KVTAXIH?.tvatta(s.th)||0,dm:dmTvatt(s.dm),bt:n('bt',-2.2,2.2),fi:globalThis.KVFISKE?.tvatta(s.fi)||0,ba:globalThis.KVBAT?.tvatta(s.ba)||0,bo:globalThis.KVBAT?.tvattaMin(s.bo)||0,sp:n('sp',0,9),sw:n('sw',0,1e7),kr:n('kr',.2,1,1),bu:Array.isArray(s.bu)&&s.bu.length===2&&s.bu.every(v=>Number.isFinite(+v))?[Math.round(num(+s.bu[0],-1e12,1e12)),Math.round(num(+s.bu[1],0,60))]:0,bl:tvattaFlak(s.bl),tk:Array.isArray(s.tk)&&KVKIT.ok(s.tk[0])&&/^#[0-9a-f]{6}$/i.test(s.tk[1])?[s.tk[0],s.tk[1]]:0,tl:Array.isArray(s.tl)&&s.tl.length===6&&s.tl.every(v=>Number.isFinite(+v))?[num(+s.tl[0],0,5)|0,num(+s.tl[1],0,3)|0,num(+s.tl[2],-2e4,2e4),num(+s.tl[3],-2e4,2e4),num(+s.tl[4],-1e3,1e3),num(+s.tl[5],0,1e14)]:0,
   ri:Math.round(n('ri',-1e4,1e4,-1)),ln:Math.round(n('ln',-1,1e4,-1)),ai:Array.isArray(s.ai)&&Number.isFinite(+s.ai[0])?[num(+s.ai[0],-60,60)]:0,ps:typeof s.ps==='string'&&/^[\w-]{1,80}$/.test(s.ps)?s.ps:'',tj:Array.isArray(s.tj)&&s.tj.length===3?s.tj.map((v,i)=>num(+v||0,0,[15,30,5][i])|0):0,lv:n('lv',1,100,1)|0,pg:n('pg',0,1e9)|0,sc:n('sc',0,1e9)|0,x:n('x',-2e4,2e4),y:n('y',-50,800),z:n('z',-2e4,2e4),qx:n('qx',-1,1),qy:n('qy',-1,1),qz:n('qz',-1,1),qw:n('qw',-1,1,1),
   sx:n('sx',.5,2,1),sy:n('sy',.5,2,1),sz:n('sz',.5,2.5,1),m:Math.round(n('m',0,11)),
   c:/^#[0-9a-f]{6}$/i.test(s.c)?s.c:'#ed3925',r:String(s.r??'').toUpperCase().replace(/[^A-Z0-9ÅÄÖ ]/g,'').slice(0,9),k:KVKIT.ok(s.k)?s.k:KVKIT.DEF,ag:agTvatt(s.ag),
   px:n('px',-2e4,2e4),pz:n('pz',-2e4,2e4),a:n('a',-1e3,1e3),vx:n('vx',-140,140),vz:n('vz',-140,140),st:n('st',-1.5,1.5),d:n('d',0,1),g:s.g?1:0,sl:s.sl?1:0,burnout:s.burnout===1?1:0,bs:s.bs?1:0,tp:n('tp',60,520,175),ts:n('ts',0,1e14),
   f:Array.isArray(s.f)&&s.f.length===4?s.f.map(v=>num(+v,-2e4,2e4)):null,
   v:Math.round(n('v',0,5)),wh:n('wh',0,1.2),cr:Math.round(n('cr',0,2)),ph:s.ph?1:0,lu:s.lu?1:0,du:s.du?1:0,rl:Array.isArray(s.rl)&&s.rl.length===2&&s.rl.every(v=>Number.isFinite(+v))?[num(+s.rl[0],0,1e14),num(+s.rl[1],-1e4,1e4)]:0,ra:Array.isArray(s.ra)&&s.ra.length===5&&s.ra.every(v=>Number.isFinite(+v))?[num(+s.ra[0],0,1e14),num(+s.ra[1],-90,90),num(+s.ra[2],-40,60),num(+s.ra[3],-90,90),s.ra[4]?1:0]:0,fl:s.fl?1:0,ci:globalThis.KVCORAL?.tvatta(s.ci)||0,wz:globalThis.KVWATZ?.tvatta(s.wz)||0,po:globalThis.KVPOLIS?.tvatta(s.po)||0,pu:Array.isArray(s.pu)&&s.pu.length===2?[(+s.pu[0]>0?1:-1)*(Math.abs(+s.pu[0])===2?2:1),num(+s.pu[1],0,1e14)]:null,hu:Array.isArray(s.hu)&&s.hu.length===2?[num(+s.hu[0],0,1e14),(+s.hu[1]>0?1:-1)*(Math.abs(+s.hu[1])===2?2:1)]:0,em:Array.isArray(s.em)&&s.em.length===2?[Math.round(num(+s.em[0],0,20)),num(+s.em[1],0,1e14)]:null,
   rg:Array.isArray(s.rg)&&s.rg.length===4?[num(+s.rg[0],-2e4,2e4),num(+s.rg[1],-2e4,2e4),num(+s.rg[2],-1e3,1e3),num(+s.rg[3],-5,30)]:null,ou:Array.isArray(s.ou)?s.ou.slice(0,4).map(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:null).concat(typeof s.ou[4]==='string'&&/^[a-z.]{0,40}$/.test(s.ou[4])?[s.ou[4]].concat(typeof s.ou[5]==='string'&&/^\d{1,2}\.\d(\.\d)?$/.test(s.ou[5])?[s.ou[5]].concat(typeof s.ou[6]==='string'&&/^\d{3}\.\d{2,3}(\.\d){3}((\.\d){4,5})?$/.test(s.ou[6])?[s.ou[6]]:[]):[]):[]):null,   // Isak 0.58: ou[4] = trycken på merch-kläderna
   go:Array.isArray(s.go)&&s.go.length===10&&s.go.every(v=>Number.isFinite(+v))?(g=>[num(g[0],0,8)|0,num(g[1],-2e4,2e4),num(g[2],-2e4,2e4),num(g[3],-50,900),num(g[4],-1e3,1e3),num(g[5],0,3)|0,num(g[6],0,99)|0,num(g[7],0,999)|0,num(g[8],0,9)|0,num(g[9],-99,999)|0])(s.go.map(Number)):0,   // Kevin 0.64: golf
   cs:Array.isArray(s.cs)&&s.cs.length>=2?[Math.round(num(+s.cs[0],0,2)),Math.round(num(+s.cs[1],0,1e7)),cleanBets(s.cs[2])]:0,
   nb:Array.isArray(s.nb)?s.nb.slice(0,4).filter(b=>Array.isArray(b)&&b.length===13&&b.every(v=>Number.isFinite(+v))).map(b=>b.map(Number)).map(([id,t,ox,oz,yaw,st,run,hit,hs,pu,ps,dn,gu])=>   // Andersson 0.63: bråk med fotgängare
    [Math.round(num(id,0,999)),num(t,0,1e6),num(ox,-80,80),num(oz,-80,80),num(yaw,-1e3,1e3),num(st,0,1),num(run,0,1),num(hit,0,1e14),(hs>0?1:-1)*(Math.abs(hs)===2?2:1),num(pu,0,1e14),ps>0?1:-1,num(dn,0,1e14),num(gu,0,1)]):null,
   dr:Array.isArray(s.dr)&&s.dr.length===12&&s.dr.every(v=>Number.isFinite(+v))?(([x,y,z,yaw,st,run,hit,hs,pu,ps,dn,gu])=>   // och den utkastade föraren
    [num(x,-2e4,2e4),num(y,-50,800),num(z,-2e4,2e4),num(yaw,-1e3,1e3),num(st,0,1),num(run,0,1),num(hit,0,1e14),(hs>0?1:-1)*(Math.abs(hs)===2?2:1),num(pu,0,1e14),ps>0?1:-1,num(dn,0,1e14),num(gu,0,1)])(s.dr.map(Number)):null,
   rd:Array.isArray(s.rd)?s.rd.slice(0,8).filter(r=>Array.isArray(r)&&(r.length===6||r.length===8)).map(r=>[Math.round(num(+r[0],0,60)),num(+r[1],-2e4,2e4),num(+r[2],-2e4,2e4),num(+r[3],-1e3,1e3),r[4]?1:0,num(+r[5],0,1e14),...(r.length===8?[Math.round(num(+r[6],0,0xffffff)),Math.round(num(+r[7],0,3))]:[])]):[]}
 }
 // ---------- andras bilar: en kopia av spelets bil med egna material, samma regler som garaget (customize)
 function buildCar(){
  const g=car.clone(true),pairs=new Map(),a=[],b=[];g.traverse(o=>o.layers.set(0))   // Kevin 1.23: en kopia ska inte synas i mitt garage (lager 7)
  car.traverse(o=>a.push(o));g.traverse(o=>b.push(o));a.forEach((o,i)=>pairs.set(o,b[i]))
  g.traverse(o=>{if(o.isMesh&&o.material)o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone()})
  const M=o=>pairs.get(o),each=(list,fn)=>{for(const o of list){const c=M(o);if(c)fn(c,o)}}
  for(const e of PK.dent){const c=M(e.m);if(c&&e.hel)c.geometry=e.hel}for(const e of PK.boxes){const c=M(e.m);if(c){c.position.copy(e.p);c.rotation.copy(e.r)}}   // Kevin 0.156: utan mina bucklor
  const cv=document.createElement('canvas');cv.width=768;cv.height=192
  const tex=new T.CanvasTexture(cv),pl=M(plate)
  if(pl){const old=plate.material.map;tex.colorSpace=old.colorSpace;tex.anisotropy=old.anisotropy;pl.material.map=tex}
  each(PK.grip,c=>c.visible=false)
  each(PK.driver.head,c=>c.visible=true)
  // föraren byts mot en egen gubbe som kan få den andra spelarens kläder
  let dp=null
  {const dg=M(PK.driver.g);if(dg){dp=globalThis.KVdressable(PK.person(dg.parent));dp.g.position.copy(dg.position);dp.g.rotation.copy(dg.rotation);dp.g.scale.copy(dg.scale)
   for(const [hip,knee] of dp.legs){hip.rotation.x=-1.42;knee.rotation.x=1.2};for(const [arm,fore] of dp.arms){arm.rotation.set(-1.5,0,0);fore.rotation.x=-.12};dg.parent.remove(dg)}}
  let tp=null   // Kevin 1.22: lastbilens förare
  {const dg=M(PK.trucker.g);if(dg){tp=globalThis.KVdressable(PK.person(dg.parent));tp.g.position.copy(dg.position);tp.g.rotation.copy(dg.rotation);tp.g.scale.copy(dg.scale)
   for(const [hip,knee] of tp.legs){hip.rotation.x=-1.5;knee.rotation.x=1.25};for(const [arm,fore] of tp.arms){arm.rotation.set(-1.25,0,0);fore.rotation.x=-.25};dg.parent.remove(dg)}}
  let bp=null   // Kevin 1.11: passageraren
  {const bg=M(PK.buddy.g);if(bg){bp=globalThis.KVdressable(PK.person(bg.parent));bp.g.position.copy(bg.position);bp.g.rotation.copy(bg.rotation);bp.g.scale.copy(bg.scale);bp.g.visible=false
   for(const [hip,knee] of bp.legs){hip.rotation.x=-1.42;knee.rotation.x=1.2};bg.parent.remove(bg)}}
  each(PK.glassy,c=>c.material.opacity=.45)
  const ch=M(chassis);if(ch){ch.position.set(0,0,0);ch.rotation.set(0,0,0)}
  // framlysena: en egen strålkastare per bil (en kopia skulle peka mot min bils mål) och två lysande lyktor
  const lights=[];g.traverse(o=>{if(o.isLight)lights.push(o)});for(const o of lights)o.parent?.remove(o)
  const glowMat=new T.MeshBasicMaterial({color:0xfff4d6,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})
  const glow=new T.Group();g.add(glow)
  for(const x of [-.62,.62]){const m=new T.Mesh(new T.SphereGeometry(.17,10,8),glowMat);m.position.set(x,.72,-2.3);glow.add(m)}
  const cone=new T.Mesh(new T.ConeGeometry(2.6,14,18,1,true),new T.MeshBasicMaterial({color:0xfff0c8,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
  cone.rotation.x=-Math.PI/2+.06;cone.position.set(-.62,.6,-9.3);glow.add(cone)
  // Kevin: en ljuskägla från varje lykta
  {const c2=new T.Mesh(cone.geometry,cone.material);c2.rotation.copy(cone.rotation);c2.position.set(.62,.6,-9.3);glow.add(c2)}
  g.visible=true;scene.add(g)
  return {g,ch,lit:0,ljusfarg:0xfff0d0,glow,glowMat,cone,M,each,cv,tex,look:'',door:0,wheels:wheels.map(M).filter(Boolean),sundDoor:M(sundDoor),pilenDoor:M(pilenDoor),gnistanDoor:M(gnistanDoor),sidvindDoor:M(sidvindDoor),vikenDoor:M(vikenDoor),wrDoor:M(wrDoor),tjurDoor:M(tjurDoor),skapDoor:M(skapDoor),horDoor:M(horDoor),plate:M(plate),cab:M(PK.cab),driver:dp?.g,dp,bp,dpBil:dp,dpLast:tp}
 }
 // Kevin 1.40: spelet frös när någon gick med. Varje ny bil hade egna strålkastare, och när antalet lampor i världen ändras måste
 // grafikkortet bygga om alla material. Nu finns alltid lika många lampor (två), och de flyttas till de två närmaste bilarna med ljuset på.
 const STRALAR=[0,1].map(()=>{const b=new T.SpotLight(0xfff0d0,0,0,.6,.6,2);scene.add(b,b.target);return b})
 function stralar(){
  const l=[];for(const o of others.values())if(o.r?.lit>0&&o.r.g.visible)l.push([o.r.g.position.distanceToSquared(cam.position),o.r])
   else if(o.lq?.stral&&o.lm.visible&&KVT.lyse>0)l.push([o.lm.position.distanceToSquared(cam.position),{g:o.lm,lit:KVT.lyse,ljusfarg:0xfff0d0,stral:o.lq.stral}])   // Kevin 0.174: åkeriets lastbilar
  for(const r of mxar.values())if(r.lit>0)l.push([r.g.position.distanceToSquared(cam.position),r])   // Kevin 0.198: Micke
  l.sort((a,b)=>a[0]-b[0])
  STRALAR.forEach((b,i)=>{const r=l[i]?.[1];if(!r){b.intensity=0;return}
   r.g.updateMatrixWorld();b.intensity=r.lit*190;b.color.set(r.ljusfarg);r.g.localToWorld(b.position.set(0,r.stral?.[1]??.75,r.stral?.[2]??-2.35));r.g.localToWorld(b.target.position.set(0,-1.6,-18))})
 }
 // Två bilar byggs i förväg i menyn och görs klara för grafikkortet, så att det inte hackar när någon går med. Nya reserver byggs i lugn och ro.
 const reserv=[];let reservT=0
 function nyReserv(){const r=buildCar();r.g.visible=false;try{ren.compile?.(r.g,cam,scene)}catch(e){}reserv.push(r)}
 function nyBil(){const r=reserv.pop()||buildCar();r.g.visible=true;reservT=performance.now()+4000;return r}
 function fyllReserv(menu,P){if(reserv.length>=2||performance.now()<reservT||!menu&&Math.hypot(P.vx||0,P.vz||0)>1&&reserv.length)return;reservT=performance.now()+1500;nyReserv()}
 // William 0.82: bilar som står kvar där man lämnade dem (KVCARS i game.js), egna saker i världen
 const leftRigs=new Map()
 function left(list,P){
  const seen=new Set()
  // William 0.83: de andra spelarnas lämnade bilar ritas också (nyckel: spelare + bilens id)
  const taken=globalThis.KVtakenUids
  list=list.concat(KVM.leftRemote.filter(e=>!taken?.has(e.who+e.uid)).map(e=>({...e,id:e.who+':'+e.uid,traffic:e.traffic>=0?e.traffic:null,spec:globalThis.KVVEH?.[e.m]||[0,0,0,0,0,0,0,0,1,1,1]})))
  for(const e of list){seen.add(e.id);let r=leftRigs.get(e.id)
   if(!r){r=e.traffic!=null?commuter(e.traffic):buildCar();leftRigs.set(e.id,r);if(r.driver)r.driver.visible=false;if(r.forare)r.forare.visible=false;if(r.dpLast)r.dpLast.g.visible=false;if(r.glow)r.glow.visible=false}
   const g=r.g||r.m
   if(r.slap)bergSlap(r,e.tb||0,e.x,e.z,e.a,e.roadId)   // Kevin 0.161
   g.visible=Math.hypot(e.x-P.x,e.z-P.z)<400
   g.position.set(e.x,roadHeight(D,e.roadId??-1,e.x,e.z)+(e.traffic!=null?.10:.104)+(e.tak&&globalThis.KVTAK?.at(e.x,e.z)!=null?KVTAK.at(e.x,e.z)-roadHeight(D,e.roadId??-1,e.x,e.z):0),e.z);g.rotation.set(0,-e.a-Math.PI/2,0,'YXZ')
   if(e.traffic==null){g.scale.set(e.spec[10],e.spec[9],e.spec[8]);look(r,{m:e.m,c:e.c,r:e.r,k:e.k});skador(r,e.m,Array.isArray(e.dm)?e.dm:dmNet(e.dmg));const ne=r.M(KVKIT.neon);if(ne)ne.material.opacity=KVKIT.natt()*KVKIT.neonKor(e.k,ne)}
  }
  for(const e of list)if(e.traffic==null&&e.m===5){const r=leftRigs.get(e.id);flakLista.push(['v'+e.id,r.g,r.M,e.b&&e.b.length>10?e.b:flakNet(e.b),r.g.visible])}
  for(const [id,r] of leftRigs)if(!seen.has(id)){scene.remove(r.g||r.m);leftRigs.delete(id)}
 }
 // Kevin 0.152: det som står på bärgningsbilarnas flak (mitt eget, de andras och de lämnade). Lasten är en egen modell som följer flaket.
 const flakLista=[],lastRigs=new Map(),fq=new T.Quaternion(),fr=new T.Quaternion(),fv=new T.Vector3(),fb=new T.Vector3()
 function lastModell(b){
  if(b[0]===1){const r=commuter(b[1]);return {g:r.m,y:0}}
  if(b[0]===2){const v=globalThis.PL?.rides?.[b[1]],R=globalThis.KVRIDEMODELS;if(!v||!R)return null
   if(v.kind===5){const g=R.cykel(v.f,v.typ);g.visible=true;if(!g.parent)scene.add(g);return {g,y:Math.PI}}
   const src=v.kind===4?R.kart(v.f):v.kind===3?globalThis.PL.tractor:v.kind===2?R.moped:R.cart;if(!src)return null
   const g=src.clone();g.visible=true;scene.add(g);return {g,y:Math.PI}}
  const r=nyBil(),sp=globalThis.KVVEH?.[b[1]];if(r.driver)r.driver.visible=false;if(r.dpLast)r.dpLast.g.visible=false;r.glow.visible=false
  look(r,{m:b[1],c:b[2],r:b[3],k:b[4]});if(r.driver)r.driver.visible=false;if(sp)r.g.scale.set(sp[10],sp[9],sp[8]);return {g:r.g,y:0,ne:r.M(KVKIT.neon)}}
 globalThis.KVlastModell=lastModell   // Kevin 0.195: skroten ritar fordonet i pressen
 function lastRita(P){
  if(P.model===5)flakLista.push(['jag',car,o=>o,flakNet(P.last,P.flak),car.visible])
  const sett=new Set();let flygplan=false
  for(const [id,g,M,b,syns] of flakLista){
   flakStall(M,b?b[5]:0);if(!b||b[0]<0)continue
   const jet=b[0]===3,sig=b.slice(0,5).join();let L=lastRigs.get(id)   // Kevin 0.198: sort 3
   if(L&&L.sig!==sig){scene.remove(L.g);lastRigs.delete(id);L=null}
   if(!L&&!jet){const n=lastModell(b);if(!n)continue;L={...n,sig};lastRigs.set(id,L)}
   if(!jet){sett.add(id);L.g.visible=syns;if(L.ne)L.ne.material.opacity=0}
   const [y,z,lut]=lastLage(b[5],b[6]),mix=mjuk(b[7],0,1)
   fv.set(0,y,z).applyQuaternion(g.quaternion).add(g.position);fq.copy(g.quaternion).multiply(fr.setFromAxisAngle(sideX,lut))
   if(mix<1){fb.set(b[8],roadHeight(D,P.roadId??-1,b[8],b[9])+.1,b[9]);fv.lerp(fb,1-mix);fq.slerp(fr.setFromAxisAngle(upY,-b[10]-Math.PI/2),1-mix)}
   if(jet){flygplan=true;globalThis.KVJET?.flak(fv,fq);continue}
   L.g.position.copy(fv);L.g.quaternion.copy(fq);if(L.y)L.g.quaternion.multiply(fr.setFromAxisAngle(upY,L.y))
  }
  if(!flygplan)globalThis.KVJET?.flak(null)
  for(const [id,L] of lastRigs)if(!sett.has(id)){scene.remove(L.g);lastRigs.delete(id)}
  flakLista.length=0
 }
 // Kevin 0.198: Mickes Mälaren XL (mx från mekaniker.js). Samma ritning för min och de andras, så att alla ser samma sak.
 // bil = bilen som står på flaket (min egen eller den andra spelarens)
 const mxar=new Map()
 function mxRita(id,m,age,dt,bil){
  let r=mxar.get(id);if(!m){if(r){scene.remove(r.g);mxar.delete(id)}return}
  if(!r){r=nyBil();r.stral=[0,.95,-4.7];mxar.set(id,r)}
  look(r,{m:5,c:'#e08a1e',r:'MICKE',k:KVKIT.DEF});const sp=globalThis.KVVEH?.[5];if(sp)r.g.scale.set(sp[10],sp[9],sp[8])
  r.dp?.dress(globalThis.KVMEK.KLADER);if(r.driver)r.driver.visible=!!(m[6]&2);r.glow.visible=false;const ne=r.M(KVKIT.neon);if(ne)ne.material.opacity=0
  const nx=m[0]+Math.cos(m[2])*m[3]*age,nz=m[1]+Math.sin(m[2])*m[3]*age,q=r.mx,mj=id==='jag'||!q||Math.hypot(q[0]-nx,q[1]-nz)>9?1:1-Math.exp(-dt*12)
  if(!q)r.mx=[nx,nz,m[2],m[4],m[5]];else{q[0]+=(nx-q[0])*mj;q[1]+=(nz-q[1])*mj;q[2]+=Math.atan2(Math.sin(m[2]-q[2]),Math.cos(m[2]-q[2]))*mj;q[3]+=(m[4]-q[3])*mj;q[4]+=(m[5]-q[4])*mj}
  const [x,z,a,u,w]=r.mx,c=Math.cos(a),s=Math.sin(a),h=f=>roadHeight(D,m[7],x+c*f,z+s*f)
  r.g.position.set(x,(h(2.7)+h(-2.7))/2+.104,z);r.g.rotation.set(Math.atan2(h(2.7)-h(-2.7),5.4),-a-Math.PI/2,0,'YXZ')
  r.lit=Math.max(0,Math.min(1,((globalThis.KVT?.night||0)-.25)/.35))
  for(const o of bargWheels){const b=r.M(o);if(b)b.rotation.x-=m[3]*dt/(.45*BARGSK)}
  flakStall(r.M,u)
  if(m[6]&1&&bil){const [y,zz,lut]=lastLage(u,w);fv.set(0,y,zz).applyQuaternion(r.g.quaternion).add(r.g.position);bil.position.copy(fv);bil.quaternion.copy(r.g.quaternion).multiply(fr.setFromAxisAngle(sideX,lut))}
 }
 // Kevin 0.156: bucklorna på de andras bilar och på bilar som står kvar. dm = [fram,bak,vänster,höger], 0 = hel
 const KROPP=()=>({0:sundBody,1:pilenBody,2:vikenBody,3:gnistanBody,4:sidvindBody,6:wrBody,9:tjurBody,10:skapBody,11:horBody}),LYKTA=()=>({0:sundHead,1:pilenHead,3:gnistanHead,4:sidvindHead,6:wrHead,9:tjurHead,10:skapHead,11:horHead})
 function skador(r,m,dm){
  const sig=dm?m+':'+dm.join():'';if((r.dm||'')===sig)return;r.dm=sig
  const d=dm?{front:dm[0],rear:dm[1],left:dm[2],right:dm[3]}:null,K=KROPP()[m]
  for(const e of PK.dent){const c=r.M(e.m);if(!c)continue
   let q=e.m;while(q&&q!==K)q=q.parent
   const hel=e.hel||e.m.geometry
   if(d&&K&&q){if(!c.userData.egen)c.userData.egen=c.geometry=hel.clone();else c.geometry=c.userData.egen;PK.buckla(c.geometry,e.orig,e.off,e.m.userData.stel,d)}
   else{c.geometry=hel;if(c.userData.egen){c.userData.egen.dispose();c.userData.egen=null}}}
  const h=LYKTA()[m],l=h&&r.M(h);if(l){if(d&&d.front>.45)l.material.color.set(0x3d3a33);else l.material.color.set(m===1?0xf4fbff:m===4?0xf2fbff:r.ljusfarg||0xfff0d0)}
 }
 function look(r,s){
  const sig=s.m+s.c+s.r+s.k;if(r.look===sig)return;r.look=sig;if(r.dm)r.dm='ny'   // Kevin 0.156: lyktorna får rätt färg igen efter byte
  KVKIT.apply(r.M,s.k,s.m)   // tillvalen (20-tillval.js)
  r.each(PK.glassy,c=>c.material.opacity=KVKIT.glas(s.k||'',false));r.ljusfarg=KVKIT.lamp(s.k||'')||0xfff0d0   // Kevin 1.22
  r.each(painted,c=>c.material.color.set(s.c))
  r.each(coralTxt,c=>c.visible=s.m===1&&String(s.c).toLowerCase()===CORAL)
  {const pa=s.m===1&&arFagel(s.c);const lm=pa&&(lackMaterial(T,s.c)||(fagTxt.rita(),fagTxt.mat));r.each(fagTxt,c=>{c.visible=pa;if(pa)c.material=lm})}   // William 0.226
  r.each(icaTxt,c=>c.visible=s.m===1&&arIca(s.c))   // Kevin 1.40
  if(dekDolj(s.c))r.each(dekTxt,c=>c.visible=false)   // Kevin 0.152
  for(const {m,ids} of extras){const c=r.M(m);if(c)c.visible=ids.includes(s.m)&&!isBlender(s.m)}
  if(r.M(truckBody))r.M(truckBody).visible=s.m===8
  for(const w of r.wheels)w.visible=s.m!==8&&s.m!==5
  if(r.M(wrBody))r.M(wrBody).visible=s.m===6
  if(r.M(tjurBody))r.M(tjurBody).visible=s.m===9
  if(r.M(skapBody))r.M(skapBody).visible=s.m===10
  if(r.M(horBody))r.M(horBody).visible=s.m===11
  wheels.forEach(w=>{const c=r.M(w);if(c)hjulVal(c,s.m,w,KVKIT.falgtyp(s.k,s.m))})   // Filip 0.189
  for(const w of r.wheels){const q=s.m===6;w.scale.setScalar(q?WR_HJUL:1);w.position.x=Math.sign(w.position.x)*hjulX(s.m,s.k);w.position.y=q?.4:.357;if(q)w.children[1].material.color.copy(w.children[4].material.color);else w.children[1].material.color.set(s.m===2||s.m===7?0x323d49:0xdee0e2)}
  KVKIT.livery.visa(r.M,s.c,s.m)   // Isak 0.167, efter hjulen
  if(r.plate)platta(r.plate,s.m)
  if(s.m===8)KVKIT.slap(r.M(truckBody),s.k,s.c)
  r.cam=KVKIT.camber(s.k||'',s.m);if(r.dpBil){r.dp=s.m===8?r.dpLast:r.dpBil;r.driver=r.dp?.g}   // Kevin 1.22: lastbilen har en egen förare högt upp i hytten
  if(r.M(PK.cab))r.M(PK.cab).visible=s.m!==8
  if(r.M(sundBody))r.M(sundBody).visible=s.m===0
  if(r.M(pilenBody))r.M(pilenBody).visible=s.m===1
  if(r.M(gnistanBody))r.M(gnistanBody).visible=s.m===3
  if(r.M(sidvindBody))r.M(sidvindBody).visible=s.m===4
  if(r.M(vikenBody))r.M(vikenBody).visible=s.m===2
  r.each(oldParts,c=>c.visible=!isBlender(s.m))
  if(r.M(PK.gen))r.M(PK.gen).visible=!isBlender(s.m)
  r.each(PK.big,c=>c.visible=!isBlender(s.m))
  if(r.cab)kupePlats(r.cab,s.m)
  if(r.M(bargBody))r.M(bargBody).visible=s.m===5
  if(r.ch)r.ch.position.y=KVKIT.hojd(s.k,s.m)
  for(const b of [r.dp,r.bp])if(b)for(const [h,k] of b.legs){h.rotation.x=isBlender(s.m)?-1.7:-1.42;k.rotation.x=isBlender(s.m)?.55:1.2}
  const c=r.cv.getContext('2d')
  const [bg,fg]=KVKIT.skylt(s.k)
  c.fillStyle=bg;c.fillRect(0,0,768,192);c.fillStyle=fg;c.font='bold 165px Arial';c.textAlign='center'
  c.fillText(s.r,384,155,738);r.tex.needsUpdate=true
 }
 function tag(name){
  const cv=document.createElement('canvas');cv.width=320;cv.height=72
  const c=cv.getContext('2d');c.font='bold 38px Arial'
  const w=Math.min(312,c.measureText(name).width+34)
  c.fillStyle='rgba(8,26,40,.82)';if(c.roundRect){c.beginPath();c.roundRect(160-w/2,6,w,60,14);c.fill()}else c.fillRect(160-w/2,6,w,60)
  c.fillStyle='#d6ff36';c.fillRect(160-w/2+12,30,8,12)
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(name,166,37,w-40)
  const tex=new T.CanvasTexture(cv)
  const sp=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,depthWrite:false,transparent:true}))
  sp.scale.set(2.7,.61,1);sp.renderOrder=20
 sp.raycast=()=>{}   // namnskylten ska inte räknas när spelet kollar siktlinjer (t.ex. filmkameran)
 scene.add(sp);return sp
 }
 // William 0.181: rutan under pengarna: bara vilka som går med och lämnar
 let tystVem=0
 // William 0.182: achievements syns också där, för alla
 function achRad(namn,id){const a=globalThis.KVACH?.namn(id);if(a)rad(namn+' tog achievement ',a,'ach')}
 function rad(text,slut,klass){const el=document.getElementById('vem');if(!el)return;const d=document.createElement('div'),i=document.createElement('i');i.textContent=slut;i.className=klass;d.append(text,i);el.append(d);while(el.children.length>5)el.firstChild.remove();setTimeout(()=>d.classList.add('bort'),14000);setTimeout(()=>d.remove(),15200)}
 function vem(namn,ut){if(performance.now()>=tystVem)rad(namn+' ',ut?'lämnade':'gick med',ut?'ut':'')}
 function remove(id){
  const o=others.get(id);if(!o)return
  vem(o.name,true)
  for(const v of globalThis.PL?.rides||[])if(v.remote===id)v.remote=null
  if(o.plask)scene.remove(o.plask.g)
  if(o.mek)scene.remove(o.mek.g);mxRita(id,0)
  if(o.ride)scene.remove(o.ride)
  if(o.rider)o.rider.g.removeFromParent()
  o.boat?.remove();if(o.gb)scene.remove(o.gb)
  if(o.trl)scene.remove(o.trl);if(o.lm)scene.remove(o.lm);if(o.r)scene.remove(o.r.g);if(o.w)scene.remove(o.w.g);if(o.tag)scene.remove(o.tag)
  dropEngine(o)
  others.delete(id);globalThis.KVBTR?.bort(id);globalThis.KVBAT?.bort(id);roster()
 }
 function clearAll(){tystVem=performance.now()+4000;for(const id of [...others.keys()])remove(id)}
 function upd(id,name,s){
  if(!id||id===net?.me)return
  const raw=others.get(id)?.raw;if(raw&&s&&typeof s==='object'&&!('m' in s))s={...raw,...s}   // Kevin 0.41: det som inte kom med är som förra gången
  const rs=s
  s=clean(s);if(!s)return
  let o=others.get(id)
  if(!o){if(others.size>=MAX)return;o={name:cleanName(name),fresh:true,ph:0};others.set(id,o);vem(o.name);roster()}
  const nn=cleanName(name)
  if(nn!==o.name){o.name=nn;if(o.tag){scene.remove(o.tag);o.tag=null}roster()}
  const old=o.s
  if(old&&s.ts&&old.ts&&s.ts<=old.ts)return   // ett äldre paket som kom fram sent
  if(old&&s.ts>old.ts){const gap=(s.ts-old.ts)/1000
   if(s.f||old.f)o.yr=0;else{let da=s.a-old.a;da=Math.atan2(Math.sin(da),Math.cos(da));const yr=num(da/gap,-6,6);o.yr=(o.yr||0)+(yr-(o.yr||0))*.5}
   // hur farten ändras (gasar/bromsar), så att förutsägelsen inte skjuter över när bilen bromsar
   if(s.f){o.ax=o.az=0}else{const ax=num((s.vx-old.vx)/gap,-20,20),az=num((s.vz-old.vz)/gap,-20,20);o.ax=(o.ax||0)+(ax-(o.ax||0))*.4;o.az=(o.az||0)+(az-(o.az||0))*.4}}
  if(s.ts){const lat=num(clock()-s.ts,0,2000);o.lat=o.lat==null?lat:o.lat+(lat-o.lat)*.1}   // nätets fördröjning (ms)
  if(!o.newS)o.prevS=o.s;o.s=s;o.raw=rs;o.at=performance.now();o.newS=true;lastClean=s
  globalThis.KVBTR?.in(id,s);globalThis.KVBAT?.in(id,s)   // William 0.180
  const R=globalThis.PL?.rides
  if(R)for(const [i,x,z,a,riding,ts,fg,ty] of s.rd){const v=R[i];if(!v)continue
   if(fg!=null&&v.reserv){v.f=fg;v.typ=ty}   // Kevin 0.156: en snodd cykel har samma färg hos alla
   if(ts<(v.ts||0)||ts===v.ts&&v.owner!==id)continue
   if(v.mine&&P.loan?.ride===v&&ts>v.ts&&!P.park)continue   // jag sitter på den just nu
   if(P.loan?.ride===v&&ts>v.ts)globalThis.KVlostRide?.(v)   // någon annan tog fordonet jag hade ställt av
   Object.assign(v,{x,z,a,ts,owner:id,mine:false,remote:riding?id:null})}
 }
 // ---------- varje bildruta: skicka mitt läge, flytta de andra mjukt, krockar
 const tq=new T.Quaternion(),yq=new T.Quaternion(),upY=new T.Vector3(0,1,0)
 // hur gammalt senaste läget är i sekunder, med den gemensamma klockan (inklusive nätets fördröjning)
 // Kevin 0.41: följ bilens sväng (kurva i stället för rak linje), och bara gas/broms längs färdriktningen
 function guess(o,s,age){
  if(s.f&&s.mk&&s.mk[3]===0){const v=num(s.mk[4],0,20)*Math.min(age,.6);return [s.x+Math.cos(s.mk[2])*v,s.y,s.z+Math.sin(s.mk[2])*v]}   // Kevin 0.156: Micke kör fram bilen
  if(s.f||s.v&&s.m===5)return [s.x,s.y,s.z]   // William 0.84: personen går, bilen står still (annars flyttades den med gubbens fart)
  const sp=Math.hypot(s.vx,s.vz),ux=sp>.5?s.vx/sp:0,uz=sp>.5?s.vz/sp:0,al=(o.ax||0)*ux+(o.az||0)*uz,ta=Math.min(age,.25)
  const w=sp>2?num(o.yr||0,-3,3):0,th=w*age,cs=Math.abs(w)>1e-3?Math.sin(th)/w:age,cc=Math.abs(w)>1e-3?(1-Math.cos(th))/w:0
  const ac=.5*ta*ta*al;return [s.x+cs*s.vx-cc*s.vz+ux*ac,s.y,s.z+cs*s.vz+cc*s.vx+uz*ac]}
 function ageOf(o,now){const s=o.s;if(s.ts)return num((clock()-s.ts)/1000,0,1);return Math.min(.5,(now-o.at)/1000)}   // Kevin 0.41: räkna framåt upp till 1 s, så att bilen inte släpar efter vid hög ping
 // Kevin 0.64: andra som spelar golf: klubban, svingen och bollen (go = [hål,x,z,y,sikte,läge 0–3,slag,total,klara hål,mot par])
 function golfer(o,go,dt){
  if(!go){if(o.club)o.club.visible=false;if(o.gb)o.gb.visible=false;return}
  if(!o.club){
   const c=o.club=new T.Group(),m=(y,z,w,h,d,col)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col}));b.position.set(0,y,z);c.add(b);return b}
   c.position.set(0,.95,.4);m(-.45,.28,.03,1.02,.03,0xa9bbc0).rotation.x=-.55;m(-.9,.57,.16,.1,.24,0x152636);o.w.g.add(c)
   o.gb=new T.Mesh(new T.SphereGeometry(.5,10,8),new T.MeshBasicMaterial({color:0x59d9ff}));scene.add(o.gb);o.gs=0}
  const want=go[5]===1?1.9:go[5]===2?-1.7:0;o.gs+=(want-o.gs)*(1-Math.exp(-dt*(go[5]===2?16:7)))
  for(const [arm,fore,kk] of o.w.arms){arm.rotation.set(-.75,0,-kk*.4+o.gs);fore.rotation.set(-.15,0,0)}
  o.club.visible=true;o.club.rotation.z=o.gs
  const B=o.gb,k=1-Math.exp(-dt*12),d=Math.hypot(go[1]-cam.position.x,go[2]-cam.position.z)
  if(!B.visible||Math.hypot(B.position.x-go[1],B.position.z-go[2])>90)B.position.set(go[1],go[3]+.115,go[2])
  B.position.x+=(go[1]-B.position.x)*k;B.position.y+=(go[3]+.115-B.position.y)*k;B.position.z+=(go[2]-B.position.z)*k
  B.scale.setScalar(Math.max(.15,Math.min(1.2,d*.008)));B.visible=go[5]!==3
 }
 // Kevin 1.16: andras bilar följer marken där de ritas. Förut användes höjden från senaste paketet, och i hög fart hann
 // bilen långt på en tiondel: då åkte den ner i backen eller svävade över krönet. o.oh = hur högt över vägen bilen är.
 const RH=(s,x,z)=>{const l=globalThis.KB?.lift(x,z);return roadHeight(D,s.ri,x,z)+(l==null?0:typeof l==='number'?l:l.h)}
 const pq=new T.Quaternion(),sideX=new T.Vector3(1,0,0)
 function ground(o,s,x,z,age,dt){
  const h=RH(s,x,z),off=s.y-RH(s,s.x,s.z);let want=s.sp?s.y-h:off   // Kevin 0.156: bilen sjunker
  if(s.ai){const t=Math.min(age,.6);want=Math.max(.104,s.y+s.ai[0]*t-4.9*t*t-h)}   // i luften: kastbana
  o.oh=o.fresh||o.oh==null||Math.abs(want-o.oh)>6?want:o.oh+(want-o.oh)*(1-Math.exp(-dt*(s.ai?30:14)))
  return h+o.oh
 }
 // hur mycket mer vägen lutar där bilen ritas än där senaste paketet kom ifrån
 function tilt(s,x,z,a){if(s.ai||s.f)return 0
  const p=(u,v,b)=>{const c=Math.cos(b)*1.46,d=Math.sin(b)*1.46;return Math.atan2(RH(s,u+c,v+d)-RH(s,u-c,v-d),2.92)}
  return num(p(x,z,a)-p(s.x,s.z,s.a),-.5,.5)}
 let lastF=0
 function frame(P,dt,menu){
  if(!net)return
  // i menyn ritas spelet bara några gånger i sekunden: räkna med verklig tid, annars skickas läget för sällan och allt hackar
  const now=performance.now(),rdt=lastF?Math.min(.5,(now-lastF)/1000):dt;lastF=now
  dt=Math.min(Math.max(dt,rdt),.1)
  sendT-=dt;if(sendT<=0){sendT=Math.max(RATE*.5,sendT+RATE);try{net.state(slim(myState()))}catch(e){}}
  pingT-=dt;if(pingT<=0&&net.ping){pingT=rtts.length<8?.2:1;try{net.ping()}catch(e){}}
  if(net.host&&net.world){worldT-=dt;if(worldT<=0){worldT=WRATE;try{net.world(worldState(P))}catch(e){}}}
  else followWorld(P,dt)
  stralar();fyllReserv(menu,P)   // Kevin 1.40
  // Kevin 1.11: passagerarna sitter i förarens bil (deras egen bil ritas inte och krockar inte)
  myBud=null
  for(const o of others.values())if(o.r?.bp)o.r.bp.g.visible=false
  for(const o of others.values()){const p=o.s?.ps;if(!p)continue;if(p===net.me){myBud={ou:o.s.ou};continue}
   const d=others.get(p);if(d?.r?.bp&&d.s?.m!==8){d.r.bp.g.visible=true;d.r.bp.dress(o.s.ou||globalThis.KVOUTFIT)}}
  if(P.passenger&&!P.passenger.lc){const d=others.get(P.passenger.who);if(d?.r?.bp&&d.s?.m!==8){d.r.bp.g.visible=!P.eye;d.r.bp.dress(P.style||globalThis.KVOUTFIT)}}
  for(const [id,o] of others){
   if(now-o.at>8000){remove(id);continue}   // ingen kontakt på länge
   const s=o.s;if(!s)continue
   if(!o.r){o.r=nyBil();o.w=PK.person(scene);o.w.g.scale.setScalar(1.035);o.w.g.visible=false}
   if(!o.tag)o.tag=tag(o.name)
   globalThis.KVKONV?.annan(s.kv,s.ou)   // Kevin 0.208, 0.210
   globalThis.KVJET?.annan(s.jp,ageOf(o,now),id,s.f,s.ou)   // Kevin 0.178
   const age=ageOf(o,now),k=o.fresh?1:1-Math.exp(-dt*14),g=o.r.g
   // där bilen borde vara just nu: senaste läget + fart × hur gammalt det är
   const [tx,ty,tz]=guess(o,s,age)
   if(o.newS){   // nytt paket: rätta skillnaden mjukt
    if(s.pk?.length)globalThis.KVparkNet?.in(s.pk)   // William 0.161: knuffade parkerade bilar
    o.newS=false
    // Kevin 0.41: jämför med vad förra paketet förutsade för JUST NU (inte förra bildrutans läge) – annars stod bilen still en bildruta vid varje paket
    if(o.fresh||!o.err||!o.prevS?.ts||!s.ts){o.err=[0,0,0]}
    else{const q=guess(o,o.prevS,num((clock()-o.prevS.ts)/1000,0,1)),e0=o.err
     o.err=[q[0]+e0[0]-tx,q[1]+e0[1]-ty,q[2]+e0[2]-tz];if(Math.hypot(o.err[0],o.err[2])>Math.max(8,Math.hypot(s.vx,s.vz)*.4))o.err=[0,0,0]}
   }
   const e=o.err||[0,0,0],em=Math.hypot(e[0],e[2]),fade=Math.exp(-dt*(em>2?10:em>.5?6:4));e[0]*=fade;e[1]=0;e[2]*=fade
   g.position.set(tx+e[0],ground(o,s,tx+e[0],tz+e[2],age,dt),tz+e[2])
   tq.set(s.qx,s.qy,s.qz,s.qw).normalize();yq.setFromAxisAngle(upY,s.v&&s.m===5?0:-(o.yr||0)*Math.min(age,.6));tq.premultiply(yq)
   tq.multiply(pq.setFromAxisAngle(sideX,tilt(s,g.position.x,g.position.z,s.a+(o.yr||0)*Math.min(age,.6))))
   if(o.fresh)g.quaternion.copy(tq);else g.quaternion.slerp(tq,1-Math.exp(-dt*24))
   g.scale.set(s.sx,s.sy,s.sz)
   globalThis.KVMEK?.visa(o,s.mk,g.position,dt);mxRita(id,s.mx,Math.min(age,.6),dt,g)
   look(o.r,s);skador(o.r,s.m,s.dm)
   // framlysen när det är mörkt
   {const on=Math.max(0,Math.min(1,((globalThis.KVT?.night||0)-.25)/.35)),lit=s.f||s.v?0:on
    {const ne=o.r.M(KVKIT.neon);if(ne)ne.material.opacity=KVKIT.natt()*KVKIT.neonKor(s.k,ne)}
    o.r.lit=lit;o.r.glow.visible=false}   // Kevin: inga lysande bollar eller ljuskäglor – bilens egna lyktor lyser och strålkastarna lyser upp vägen, som på den egna bilen
   // golfbil, moppe eller traktor i stället för bilen
   const RM=globalThis.KVRIDEMODELS
   if(o.rideKind!==s.v){o.rideKind=s.v;if(o.ride){scene.remove(o.ride);o.ride=null}
    if(s.v===5&&RM){const v=(globalThis.PL?.rides||[])[(s.rd||[]).find(q=>q[4])?.[0]];o.ride=RM.cykel(v?.f,v?.typ)}
    const src=s.v===5?null:s.v===4?RM?.kart((globalThis.PL?.rides||[])[(s.rd||[]).find(q=>q[4])?.[0]]?.f):s.v===3?globalThis.PL?.tractor:s.v===2?RM?.moped:s.v===1?RM?.cart:null   // Kevin 1.43: gokart
    if(src){o.ride=src.clone();o.ride.visible=true;scene.add(o.ride)}}
   // Kevin 1.16: någon kör en trafikbil den har tagit (förut syntes den inte alls)
   if(o.ln!==s.ln){o.ln=s.ln;if(o.lm){scene.remove(o.lm);o.lm=null}o.lq=null;if(s.ln>=0){o.lq=commuter(s.ln,true);o.lm=o.lq.m;scene.add(o.lm)}}
   // Kevin 0.156: hjulen snurrar, föraren försvinner när den kliver ur och taxikunderna syns, precis som för den som kör
   if(o.lq){if(o.lq.hjul)for(const w of o.lq.hjul)w.rotation.x-=hjulFart(w,s.burnout,s.vx*Math.cos(s.a)+s.vz*Math.sin(s.a))*dt/w.userData.r
    styrBil(o.lq,s.f?0:s.st,Math.hypot(s.vx,s.vz),dt);o.lq.inne?.(s.f?null:{steer:s.st,vx:s.vx,vz:s.vz},false)   // Kevin 0.174: ratten vrids för alla
    if(o.lq.ljus)o.lq.ljus(KVT.lyse,!!s.bs);else for(const b of o.lq.lamps||[])b.material.color.set(s.bs?0xff6343:0xbc2018)
    if(o.lq.forare)o.lq.forare.visible=false
    if(o.lq.slap){o.bt=o.bt==null||Math.abs(s.bt-o.bt)>1?s.bt:o.bt+(s.bt-o.bt)*(1-Math.exp(-dt*12));bergSlap(o.lq,o.bt,g.position.x,g.position.z,s.a,s.ri)}   // Kevin 0.161: samma släp som den som kör ser
    folkIBil(o.lq,0,!s.f&&s.ln!==globalThis.KVHUSBILID?[s.ou||globalThis.KVOUTFIT]:null);taxiFolk(o.lq,s.tx||null);if(s.fp&&!s.f&&globalThis.KVFOLK)folkIBil(o.lq,1,KVFOLK.PASS)}
   if(globalThis.KVFOLK&&(s.fp||o.egenRam)){KVFOLK.sett(id,s.fp);folkIBil(o.egenRam??={m:o.r.g},1,s.fp&&!s.f&&!o.lm?KVFOLK.PASS:null)}   // William 0.255
   if(o.lm&&s.ln===globalThis.KVPOLISBILID)KVPOLIS.blinka(o.lm,!!s.po?.[1])
   if(o.lm){o.lm.visible=!s.ps;o.lm.position.copy(g.position);o.lm.quaternion.copy(g.quaternion)}
   g.visible=(!o.ride||s.m===5)&&!s.ps&&!o.lm   // Kevin 0.152: bärgningsbilen syns där den står när man kör till exempel gokarten till den
   if(s.m===5&&!o.lm){const b=s.bl&&[...s.bl];if(b){for(const i of [5,6,7]){const q=o['bl'+i]??b[i];b[i]=o['bl'+i]=Math.abs(b[i]-q)>.5?b[i]:q+(b[i]-q)*(1-Math.exp(-dt*12))}}else o.bl5=o.bl6=o.bl7=undefined
    flakLista.push(['s'+id,g,o.r.M,b,g.visible])}
   // Kevin: andra spelares lastbil drar ett eget släp (samma koppling som den egna i towTrailer)
   if(s.m===8&&g.visible&&s.tl&&(s.tl[1]&3)===1){   // William 0.73: bara när släpet är kopplat
    if(!o.trl){o.trl=trailer.clone(true);o.trl.traverse(o=>o.layers.set(0));o.trl.visible=true;scene.add(o.trl);o.tw={x:0,z:0,ok:false}}
    KVKIT.slap(o.trl,s.k,s.c)
    const tb=o.r.M(truckBody),tw=o.tw,L=9.55
    if(tb){g.updateMatrixWorld(true);tb.localToWorld(hv.set(0,LASTBIL.hitch[1],LASTBIL.hitch[2]))
     const dx=tw.x-hv.x,dz=tw.z-hv.z,d=Math.hypot(dx,dz)
     if(!tw.ok||Math.abs(d-L)>3){tw.x=hv.x-Math.cos(s.tl[4])*L;tw.z=hv.z-Math.sin(s.tl[4])*L;tw.ok=true}
     else{tw.x=hv.x+dx/d*L;tw.z=hv.z+dz/d*L}
     const b=Math.atan2(hv.z-tw.z,hv.x-tw.x),gy=hv.y-LASTBIL.hitch[1],ay=roadHeight(D,s.ri,tw.x,tw.z)+.104
     o.trl.position.set(hv.x,gy,hv.z);o.trl.rotation.set(Math.atan2(gy-ay,L),-b-Math.PI/2,0,'YXZ');o.trl.visible=true}
   }else if(o.trl){o.trl.visible=false;if(o.tw)o.tw.ok=false}
   // William 0.169: Olles släp bakom en dragbil som någon annan kör
   if(s.tl&&(s.tl[1]&3)===3&&globalThis.KVTJANST?.lastbil(s.ln)&&o.lm?.visible){
    o.otr??=olleSlap();const tw=o.otw??={x:0,z:0,ok:false},x=g.position.x-Math.cos(s.a)*TRAIL.hitch,z=g.position.z-Math.sin(s.a)*TRAIL.hitch,L=TRAIL.ax,dx=tw.x-x,dz=tw.z-z,d=Math.hypot(dx,dz)
    if(!tw.ok||Math.abs(d-L)>3){tw.x=x-Math.cos(s.tl[4])*L;tw.z=z-Math.sin(s.tl[4])*L;tw.ok=true}else{tw.x=x+dx/d*L;tw.z=z+dz/d*L}
    const b=Math.atan2(z-tw.z,x-tw.x),gy=roadHeight(D,s.ri,x,z)+.104,ay=roadHeight(D,s.ri,tw.x,tw.z)+.104
    o.otr.g.position.set(x,gy,z);o.otr.g.rotation.set(Math.atan2(gy-ay,L),-b-Math.PI/2,0,'YXZ');o.otr.g.visible=true
    for(const w of o.otr.snurr)w.rotation.x-=(s.vx*Math.cos(s.a)+s.vz*Math.sin(s.a))*dt/w.userData.r
   }else if(o.otr){o.otr.g.visible=false;o.otw.ok=false}
   if(o.ride){const x=s.px+s.vx*age,z=s.pz+s.vz*age
    const wh=s.v===2?(o.wh=(o.wh||0)+((s.wh||0)-(o.wh||0))*(1-Math.exp(-dt*10))):0   // stegring på moppen, vrids kring bakhjulet
    o.ride.position.set(x-Math.cos(s.a)*.66*(1-Math.cos(wh)),roadHeight(D,s.ri,x,z)+.079+.66*Math.sin(wh),z-Math.sin(s.a)*.66*(1-Math.cos(wh)));o.ride.rotation.set(-wh,Math.PI/2-s.a,0,'YXZ')}
   // båten, vattenskotern och båttrailern
   let boatAt=null
   if(s.cr||s.rg||o.boat){if(!o.boat&&globalThis.KVboat)o.boat=globalThis.KVboat();boatAt=o.boat?.set(s,now/1000)}
   if(!o.w.dress){globalThis.KVdressable(o.w)}
   o.w.dress(s.ou||globalThis.KVOUTFIT);o.r.dp?.dress(s.ou||globalThis.KVOUTFIT)
   const fwd=s.vx*Math.cos(s.a)+s.vz*Math.sin(s.a)
   // William 0.218: ratten, armarna och hjulen svänger för alla, även på bärgningsbilen och lastbilen
   o.st=(o.st||0)+((s.f?0:s.st||0)-(o.st||0))*(1-Math.exp(-dt*12))
   if(!s.f){const q=o.r.M(PK.spin),q2=o.r.M(PK.truckSpin);if(q)q.rotation.z=-o.st*1.7;if(q2)q2.rotation.z=-o.st*2.4}
   if(!o.lq&&(s.m===5||s.m===8))for(const w of s.m===5?bargWheels:truckWheels){const c=o.r.M(w);if(c){c.rotation.order='YXZ';if(w.position.z<(s.m===5?0:-2))c.rotation.y=-hjulVinkel(o.st,fwd);c.rotation.x-=fwd*dt/(s.m===5?.45*BARGSK:.52)}}
   for(const w of o.r.wheels){w.rotation.order='YZX';w.rotation.z=Math.sign(w.position.x)*(o.r.cam||0);w.rotation.y=w.position.z<0?-hjulVinkel(o.st,fwd):0;w.rotation.x-=hjulFart(w,s.burnout,fwd)*dt*2.7}
   o.r.door+=(s.d-o.r.door)*(1-Math.exp(-dt*10))
   {const v=o.r.door,sw=-1.1*v*v*(3-2*v);if(o.r.sundDoor)o.r.sundDoor.rotation.y=sw;if(o.r.pilenDoor)o.r.pilenDoor.rotation.y=sw;if(o.r.gnistanDoor)o.r.gnistanDoor.rotation.y=sw;if(o.r.sidvindDoor)o.r.sidvindDoor.rotation.y=sw;if(o.r.vikenDoor)o.r.vikenDoor.rotation.y=sw;if(o.r.skapDoor)o.r.skapDoor.rotation.y=sw;if(o.r.horDoor)o.r.horDoor.rotation.y=sw;if(o.r.wrDoor)o.r.wrDoor.rotation.y=sw;if(o.r.tjurDoor)o.r.tjurDoor.rotation.x=tjurSwing(sw)}
   if(o.r.driver)o.r.driver.visible=!s.f&&!s.v&&!s.cr&&!s.ps
   // Kevin 0.156: plasket när någon kör i vattnet
   if(s.sp&&!s.f&&globalThis.KVplask){o.plask??=KVplask();o.plask.set(s.sp+age,g.position.x,g.position.z)}else if(o.plask)o.plask.g.visible=false
   if(o.r.dp){const [arm,fore]=globalThis.KVrightArm(o.r.dp);styrArmar(o.r.dp.arms,o.st,o.r.dp===o.r.dpLast?-1.25:-1.5);globalThis.KVphoneHold(arm,fore,!!s.ph)}
   // gubben
   const W=o.w.g
   if(o.rider)o.rider.g.visible=false
   if(s.f){
    let [fx,fy,fz,fa]=s.f
    if(s.bu&&globalThis.KVBUS){const b=KVBUS.list().find(q=>q.id===s.bu[0]),q=KVBUS.SEATS[s.bu[1]];if(b&&q){fx=b.x+Math.cos(b.a)*q[0]-Math.sin(b.a)*q[1];fz=b.z+Math.sin(b.a)*q[0]+Math.cos(b.a)*q[1];fa=Math.PI/2-b.a;W.position.x=fx;W.position.z=fz;W.rotation.y=fa}}   // Kevin 0.156: sitter på samma säte i bussen hos alla
    // William 0.180: på en båt: platsen på däcket, så att gubben inte släpar efter när båten rör sig
    o.boV=0;if(s.bo&&globalThis.KVBAT&&!s.ra){const m=o.boL&&o.boL[0]===s.bo[0]?o.boL:o.boL=[...s.bo],k=1-Math.exp(-dt*10),a=m[1],b=m[2];for(const i of [1,2,5])m[i]+=(s.bo[i]-m[i])*k;m[3]=s.bo[3];m[4]+=Math.atan2(Math.sin(s.bo[4]-m[4]),Math.cos(s.bo[4]-m[4]))*k;o.boV=Math.hypot(m[1]-a,m[2]-b)/Math.max(dt,1e-3)
     const q=KVBAT.varld(m);if(q){[fx,fz,fy,fa]=q;if(s.bo[3])fy-=.39+.9*((globalThis.KVMANNE?.av(W)?.r.langd||1)-1);W.position.set(fx,fy,fz);W.rotation.y=fa;o.lut=s.bo[3]?KVBAT.lutning(m):null}}else o.boL=o.lut=null
    // William 0.145: ragdoll. Fallet räknas ut här från samma fart, och kroppen dras mjukt till där den andra säger att den är.
    if(s.ra&&o.raT!==s.ra[0]&&globalThis.KVRAG&&o.w.life){o.raT=s.ra[0];o.emDy=o.emTurn=0;W.visible=true;W.position.set(fx,fy,fz);W.rotation.set(0,fa,0);o.rag=KVRAG.start(o.w,{vx:s.ra[1],vy:s.ra[2],vz:s.ra[3],hit:!!s.ra[4]})}
    if(o.rag){const R=o.rag,k2=1-Math.exp(-dt*4),lag=Math.min(age,.3);R.step(dt,{ground:(x,z,y)=>globalThis.KVfoot?.(x,z,y)??heightAt(D,x,z),solid:(x,z,y)=>!!globalThis.KVsolid?.(x,z,y)})
     if(R.t>.25)R.move((fx+s.vx*lag-R.x)*k2,0,(fz+s.vz*lag-R.z)*k2)
     if(!s.ra&&R.t>.4){o.up=R.end();o.rag=null;W.position.set(fx,fy,fz);W.rotation.set(0,fa,0)}
     else{R.apply();o.tag.position.set(R.x,R.y+1.6,R.z);continue}}
    if(!W.visible||o.fresh){W.position.set(fx,fy,fz);W.rotation.y=fa;W.visible=true}
    if(o.du){W.position.x-=o.du[0];W.position.y-=o.du[1];W.position.z-=o.du[2];o.du=null}   // Oskar 0.242: duckar
    W.position.y-=o.emDy||0;W.rotation.y-=o.emTurn||0;o.emDy=o.emTurn=0;W.rotation.x=W.rotation.z=0;if(o.lut){W.rotation.order='YXZ';W.rotation.x=o.lut[0];W.rotation.z=o.lut[1]}
    const jet=globalThis.KVJET?.sitter(id);if(jet){const J=KVJET.J;[fx,fy,fz]=[J.x,J.y+2,J.z];W.position.set(fx,fy,fz)}   // Kevin 0.178: namnet följer med planet, gubben sitter i det
    W.scale.setScalar(jet||s.kv?.[1]?.001:1.035*(s.kr||1))   // Kevin 0.156: krympt av drinken på IBIS.   Kevin 1.11: tillplattad visas som att man ramlar (emote 10)
    const ox=W.position.x,oz=W.position.z
    W.position.x+=(fx-W.position.x)*k;W.position.y+=(fy-W.position.y)*k;W.position.z+=(fz-W.position.z)*k
    let da=fa-W.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));W.rotation.y+=da*k
    const sp=Math.hypot(W.position.x-ox,W.position.z-oz)/Math.max(dt,1e-3)+o.boV
    o.stride=(o.stride||0)+(Math.min(1,sp/2.2)-(o.stride||0))*(1-Math.exp(-dt*8))
    o.ph+=dt*Math.min(sp,9)*2.4
    const st=o.stride,ph=o.ph
    for(const [hip,knee,kk] of o.w.legs){hip.rotation.x=st*(kk*.45*Math.sin(ph)-.05);knee.rotation.x=st*(.15+.65*Math.max(0,kk*Math.cos(ph)))}
    for(const [arm,fore,kk] of o.w.arms){arm.rotation.set(-kk*st*.55*Math.sin(ph),0,-kk*.05);fore.rotation.set(-.25-st*.5,0,0)}
    {const v=Math.min(sp,9);o.gph=(o.gph||0)+dt*v*(4.03-1.84*Math.min(1,Math.max(0,(v-2)/3.3)));globalThis.KVMANNE?.gang(W,o.gph,Math.min(1,st*1.45),Math.min(1,Math.max(0,(v-2.1)/3)),!!s.lu)}   // Oskar 0.237: mannekängens egna steg
    if(s.rl&&!s.sw)globalThis.KVMANNE?.rulla(W,Math.max(0,(clock()-s.rl[0])/1000),Math.PI/2-W.rotation.y-s.rl[1])   // Oskar: rullar
    o.duQ=(o.duQ||0)+((s.du&&!s.sw&&!s.go?1:0)-(o.duQ||0))*(1-Math.exp(-dt*10))
    if(o.duQ>.01&&globalThis.KVduck&&!KVMANNE.duck(W,o.duQ)){const q=o.duQ,[ner,fram,lut]=KVduck(o.w,q,o.gph,Math.min(1,st*1.6)),r=W.rotation.y,k=W.scale.y*q;o.duckat=true;W.rotation.order='YXZ';W.rotation.x+=lut*q
     o.du=[Math.sin(r)*fram*k,ner*k,Math.cos(r)*fram*k];W.position.x+=o.du[0];W.position.y+=o.du[1];W.position.z+=o.du[2]}   // Oskar 0.242
    else if(o.duckat){o.duckat=false;o.w.head[0].rotation.set(0,0,0)}
    golfer(o,s.go,dt)
    // Kevin 0.156: simmar (samma rörelser som man ser på sig själv i life.js) och sitter på bussen
    if(s.sw){const p2=o.swPh=(o.swPh||s.sw)+dt*(Math.hypot(s.vx,s.vz)>.2?4.2:1.6);W.rotation.order='YXZ';W.rotation.x=1.38
     for(const [arm,fore,kk] of o.w.arms){arm.rotation.set(-((p2+(kk>0?Math.PI:0))%(2*Math.PI)),0,kk*.15);fore.rotation.x=-.25}
     for(const [hip,knee,kk] of o.w.legs){hip.rotation.x=.25*Math.sin(p2*2.6+(kk>0?Math.PI:0));knee.rotation.x=.15}}
    else o.swPh=0
    if(s.bu||s.bo&&s.bo[3]){for(const [hip,knee] of o.w.legs){hip.rotation.x=-1.45;knee.rotation.x=1.45}for(const [arm,fore] of o.w.arms){arm.rotation.x=-.35;fore.rotation.x=-.6}}
    {const [arm,fore]=globalThis.KVrightArm(o.w);if(!s.sw)globalThis.KVphoneHold(arm,fore,!!s.ph&&!s.em)}
    // Kevin 0.49: andra spelares emote
    if(s.em&&o.w.emote){const ry=W.rotation.y;o.emDy=o.w.emote(s.em[0],Math.max(0,(clock()-s.em[1])/1000));W.position.y+=o.emDy;o.emTurn=W.rotation.y-ry;o.emWas=true}
    else if(o.emWas){o.emWas=false;o.w.head[0].rotation.set(0,0,0);for(const [hip] of o.w.legs){hip.rotation.y=hip.rotation.z=0}}
    // Andersson 0.63: andras slag och när de blir träffade (vridningen tas bort nästa bildruta, som för emotes)
    if(!s.em&&(s.pu||s.hu)){const ry=W.rotation.y;o.puWas=true;o.w.head[0].rotation.set(0,0,0)
     if(s.pu&&o.w.punch)o.w.punch(s.pu[0],(clock()-s.pu[1])/1000)
     if(s.hu&&o.w.hurt)o.w.hurt((clock()-s.hu[0])/1000,s.hu[1])
     o.emTurn=(o.emTurn||0)+W.rotation.y-ry}
    else if(o.puWas){o.puWas=false;if(!s.em)o.w.head[0].rotation.set(0,0,0)}
    if(o.up){o.up.t+=dt;const k3=Math.min(1,o.up.t/.85),px=W.position.x,pz=W.position.z;o.up.blend(k3);if(k3>=1)o.up=null;else W.position.x=px,W.position.z=pz}
    globalThis.KVVAPEN?.annan(o.name+s.r,o.w,s,id);globalThis.KVMOT?.annan(o.w,s,id);globalThis.KVRPG?.annan(o.w,s);globalThis.KVFISKE?.annan(o.w,s)   // William 0.160
    globalThis.KVFOLK?.annan(o.w,s);globalThis.KVPOLIS?.annan(o.name+s.r,o.w,s);globalThis.KVWATZ?.annan(o.w,s);globalThis.KVCORAL?.annan(o.w,s)   // Andersson 1.41, Oskar 0.192
    globalThis.KVFYR?.annan(o.w,s);globalThis.KVSIXTEN?.annan(o.w,s);globalThis.KVOLLEB?.annan(o.w,s);globalThis.KVGOTE?.annan(o.w,s)   // Filip 0.176
    if(globalThis.KVBJ?.sitt(o.w,id))o.bjWas=true;else if(o.bjWas){o.bjWas=false;o.w.head[0].rotation.set(0,0,0);for(const [hip] of o.w.legs)hip.rotation.y=hip.rotation.z=0}   // Filip 0.158: sitter vid blackjackbordet
    o.tag.position.set(W.position.x-(o.du?.[0]||0),W.position.y+2.35-(o.du?.[1]||0)-.4*(o.duQ||0),W.position.z-(o.du?.[2]||0))
   }else if(o.ride){
    // sitter på fordonet: samma förare och ställning som man ser på sig själv (life.js)
    W.visible=false
    if(!o.rider&&globalThis.KVrider)o.rider=globalThis.KVrider()
    if(o.rider){o.rider.dress(s.ou);o.rider.seat(o.ride,s.v);o.rider.phone(!!s.ph)}
    o.tag.position.set(o.ride.position.x,o.ride.position.y+2.3,o.ride.position.z)
   }else if(boatAt){
    W.visible=false
    o.tag.position.set(boatAt.x,boatAt.y+2.4,boatAt.z)
   }else{
    W.visible=false
    o.tag.position.set(g.position.x,g.position.y+2.35,g.position.z)
   }
   if(!s.f)golfer(o,0,dt)
   o.tag.visible=Math.hypot(o.tag.position.x-cam.position.x,o.tag.position.z-cam.position.z)<260
   // Kevin 0.156: slag och träffar hörs för alla i närheten
   {const L=t=>{const d=Math.hypot(W.position.x-cam.position.x,W.position.z-cam.position.z);return clock()-t<900&&d<45?1/(1+d*d/50):0},t1=s.pu?s.pu[1]:0,t2=s.hu?s.hu[0]:0
    if(t1&&t1!==o.slT){o.slT=t1;const v=L(t1);if(v)globalThis.KVslagljud?.(false,v)}
    if(t2&&t2!==o.trT){o.trT=t2;const v=L(t2);if(v)globalThis.KVslagljud?.(true,v)}
    const t3=s.nb?Math.max(0,...s.nb.map(b=>b[7])):0;if(t3&&t3>(o.nbT||0)){o.nbT=t3;const v=L(t3);if(v)globalThis.KVslagljud?.(true,v)}}
   engine(o,dt)
   if(!menu)tyres(o,now)
  if(!menu&&s.m===1&&!s.f&&!s.v&&!(s.ln>=0)&&o.r?.g.visible&&Math.hypot(s.vx,s.vz)<1)idleSmoke(o.r.g,performance.now()/1000)   // Kevin 1.17
   o.fresh=false
  }
  // Andersson 0.63: de andras bråk med fotgängare och utkastade förare till life.js, med tiderna i den här datorns performance.now
  if(globalThis.KVbrawlRemote){const L=v=>v?now-(clock()-v):0,nb=[],dr=[]
   for(const [id,o] of others){const s=o.s;if(!s)continue
    if(s.nb)for(const b of s.nb)nb.push([...b.slice(0,7),L(b[7]),b[8],L(b[9]),b[10],L(b[11]),b[12]])
    if(s.dr){const q=s.dr;dr.push([id,...q.slice(0,6),L(q[6]),q[7],L(q[8]),q[9],L(q[10]),q[11]])}}
   globalThis.KVbrawlRemote(nb,dr)}
  ear();smokeFrame(now)
  if(!menu)collide(P,now)
  hud()
 }

 // ---------- andras motorljud: samma sorts motor som ens egen (ENGINES per bilmodell), men enklare och placerad i 3D
 // Ljudet hörs bara när man själv har ljudet på. Det låter starkare nära, åt rätt håll i högtalarna och
 // byter tonhöjd när bilen kör förbi (dopplereffekt).
 let noiseBuf=null
 function engine(o,dt){
  const S=sound;if(!S||!o.r)return
  const ac=S.ac,T0=ac.currentTime,s=o.s
  if(!o.eng){
   if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
   const osc=t=>{const x=ac.createOscillator();x.type=t;x.start();return x},amp=v=>{const g=ac.createGain();g.gain.value=v;return g}
   const fire=osc('sawtooth'),half=osc('square'),sub=osc('sine'),gHalf=amp(.4),gSub=amp(.5),mix=amp(1)
   fire.connect(mix);half.connect(gHalf).connect(mix);sub.connect(gSub).connect(mix)
   const shaper=ac.createWaveShaper(),tone=ac.createBiquadFilter(),gain=amp(0),pan=ac.createPanner()
   tone.type='lowpass';tone.Q.value=1.4
   pan.panningModel='equalpower';pan.distanceModel='inverse';pan.refDistance=7;pan.rolloffFactor=1.3;pan.maxDistance=400
   mix.connect(shaper).connect(tone).connect(gain).connect(pan).connect(S.out)
   const tyre=ac.createBufferSource();tyre.buffer=noiseBuf;tyre.loop=true;tyre.start()
   const tf=ac.createBiquadFilter();tf.type='bandpass';tf.frequency.value=1650;tf.Q.value=6
   const gTyre=amp(0);tyre.connect(tf).connect(gTyre).connect(pan)
   o.eng={fire,half,sub,gHalf,gSub,shaper,tone,gain,pan,tyre,gTyre,model:-1,rpm:800,gear:0}
  }
  const e=o.eng,mod=KVmotor.nyckel(s.m,s.ln,s.v),E=KVmotor.siffror(mod),g=s.v&&o.ride?o.ride:o.r.g   // Kevin 0.156: gokart, moppe och traktor hörs där de är
  // Kevin 0.75: har kompisen klivit ur (går, åker moppe, sitter i båten eller spelar golf) är motorn avstängd.
  // Förut räknades varvet från gångfarten och W-tangenten, så den parkerade bilen varvade medan de gick.
  const out=!!(s.f||s.v===5||s.cr||s.go||s.ps)
  if(e.model!==mod){e.model=mod;e.shaper.curve=shapeCurve(E.drive);e.gHalf.gain.value=E.half;e.gSub.gain.value=E.sub;e.rpm=E.idle}
  // varvtal från farten och en femväxlad låda, som för ens egen bil
  const v=Math.hypot(s.vx,s.vz),top=s.tp/3.6,G=E.G||[.26,.42,.6,.8,1.02],rpmAt=k=>E.red*.97*v/(top*G[k])
  let k=Math.min(e.gear,G.length-1)
  while(k<G.length-1&&rpmAt(k)>E.red*.9)k++
  while(k>0&&rpmAt(k-1)<E.red*.68)k--
  e.gear=k
  let want=E.ev?E.idle+(E.red-E.idle)*Math.min(1,v/top):Math.max(E.idle,rpmAt(k))
  if(!E.ev&&s.g&&k===0&&v<top*G[0]*.6)want=Math.max(want,E.idle+(E.red*.5-E.idle)*(.6+.4*Math.min(1,v/4)))
  if(!E.ev&&s.g&&s.sl)want=Math.min(E.red,want+E.red*.16)
  if(s.burnout)want=E.red*.91
  const stopp=E.v12&&s.g?(s.burnout?2:s.sl?1:0):0;if(stopp)want=E.red   // Filip 0.190: varvstoppet hörs för alla
  e.rpm+=(want-e.rpm)*(1-Math.exp(-dt*(want>e.rpm?(s.g?6:3):4)))
  // dopplereffekt: bilens fart mot/från kameran
  const dx=cam.position.x-g.position.x,dz=cam.position.z-g.position.z,dist=Math.hypot(dx,dz)||1
  const mx=P.foot?0:P.vx||0,mz=P.foot?0:P.vz||0,toward=((s.vx-mx)*dx+(s.vz-mz)*dz)/dist
  const dop=Math.max(.75,Math.min(1.3,343/(343-Math.max(-150,Math.min(150,toward)))))
  const fire=e.rpm/60*E.cyl/2*dop
  e.fire.frequency.setTargetAtTime(fire,T0,.03);e.half.frequency.setTargetAtTime(fire/2,T0,.03);e.sub.frequency.setTargetAtTime(fire/4,T0,.03)
  const load=s.g?1:.32
  e.tone.frequency.setTargetAtTime(E.tone+e.rpm*E.toneRpm*(.55+load*.6),T0,.05)
  const live=playing&&!home&&$('overlay').hidden&&dist<400&&!out
  const vol=E.vol*1.4*(.55+.45*load)*(.8+.4*e.rpm/E.red)*(E.ev?Math.min(1,.15+v/12):1)
  // Kevin 0.156: Tjurens V12 låter som V12 för alla (förut hörde bara föraren den)
  if(E.v12&&!e.v)e.v={ac,cabin:e.pan}
  const v12=!!e.v&&globalThis.KVv12?.(e.v,live&&dist<250&&E.v12,e.rpm,s.g?1:0,k+1,live?1.4:0,stopp,E.red)
  e.gain.gain.setTargetAtTime(live&&!v12?vol:0,T0,.06)
  e.gTyre.gain.setTargetAtTime(live&&(s.sl||s.burnout)&&!s.f?(s.burnout ? .08 : Math.min(.09,v*.005)):0,T0,.06)
  const p=e.pan
  if(p.positionX){p.positionX.setTargetAtTime(g.position.x,T0,.03);p.positionY.setTargetAtTime(g.position.y+.6,T0,.03);p.positionZ.setTargetAtTime(g.position.z,T0,.03)}
  else p.setPosition(g.position.x,g.position.y+.6,g.position.z)
 }
 // örat sitter i kameran
 const fwdV=new T.Vector3(),upV=new T.Vector3()
 function ear(){
  const S=sound;if(!S||!others.size)return
  const L=S.ac.listener,T0=S.ac.currentTime
  cam.getWorldDirection(fwdV);upV.set(0,1,0).applyQuaternion(cam.quaternion)
  if(L.positionX){
   L.positionX.setTargetAtTime(cam.position.x,T0,.02);L.positionY.setTargetAtTime(cam.position.y,T0,.02);L.positionZ.setTargetAtTime(cam.position.z,T0,.02)
   L.forwardX.setTargetAtTime(fwdV.x,T0,.02);L.forwardY.setTargetAtTime(fwdV.y,T0,.02);L.forwardZ.setTargetAtTime(fwdV.z,T0,.02)
   L.upX.setTargetAtTime(upV.x,T0,.02);L.upY.setTargetAtTime(upV.y,T0,.02);L.upZ.setTargetAtTime(upV.z,T0,.02)
  }else{L.setPosition(cam.position.x,cam.position.y,cam.position.z);L.setOrientation(fwdV.x,fwdV.y,fwdV.z,upV.x,upV.y,upV.z)}
 }
 function dropEngine(o){
  const e=o.eng;if(!e)return
  for(const x of [e.fire,e.half,e.sub,e.tyre])try{x.stop()}catch(_){}
  for(const q of Object.values(e.v?.motorer||{}))try{q.node?.parameters.get('on').setValueAtTime(0,sound.ac.currentTime);q.gain?.disconnect();q.node?.disconnect()}catch(_){}
  try{e.pan.disconnect()}catch(_){}
  o.eng=null
 }
 // ---------- andras däckrök och sladdspår: samma utseende som ens egen (spelets marks/smoke), men egna instanser
 const rMarks=new T.InstancedMesh(marks.geometry,marks.material,1500),rSmoke=new T.InstancedMesh(smoke.geometry,smoke.material,240);rokFarg(rSmoke,0)
 rMarks.count=0;rSmoke.count=0;rMarks.frustumCulled=false;rSmoke.frustumCulled=false;scene.add(rMarks,rSmoke)
 const dum=new T.Object3D();let rmi=0,rPlumes=[]
 const hh=(u,v)=>heightAt(D,u,v)
 function tyres(o,now){
  const s=o.s,g=o.r.g
  if(!(s.sl||s.burnout)||s.f){o.last=null;return}
  const x=g.position.x,z=g.position.z,a=s.a,t=now/1000
  o.last=o.last||[]
  for(let i=0;i<2;i++){
   const [u,v]=point(x,z,a,-1.46*s.sz,(i?-.9:.9)*s.sx),[m,n]=o.last[i]||[u,v],d=Math.hypot(m-u,n-v)
   if(d<5&&d>.01){
    dum.position.set((m+u)/2,hh((m+u)/2,(n+v)/2)+.098,(n+v)/2);dum.scale.set(d+.08,.002,.22)
    dum.rotation.set(0,-Math.atan2(n-v,m-u),Math.atan2(hh(m,n)-hh(u,v),d),'YXZ');dum.updateMatrix()
    rMarks.setMatrixAt(rmi++%1500,dum.matrix);rMarks.count=Math.min(rmi,1500);rMarks.instanceMatrix.needsUpdate=true
   }
   o.last[i]=[u,v]
   if(t-(o.puff||0)>.038&&rPlumes.length<238)rPlumes.push([u,v,t,rnd(1000)/1000-.5,o.s.v?0:KVKIT.rok(o.s.k)])
  }
  if(t-(o.puff||0)>.038)o.puff=t
 }
 function smokeFrame(now){
  const t=now/1000
  rPlumes=rPlumes.filter(p=>t-p[2]<1.13)
  rSmoke.count=rPlumes.length
  rPlumes.forEach(([u,v,start,r],i)=>{const b=t-start;dum.rotation.set(0,0,0);dum.position.set(u+r*b*2,hh(u,v)+.31+b,v+b*r);dum.scale.setScalar(.43+b*1.53);dum.updateMatrix();rSmoke.setMatrixAt(i,dum.matrix);rokFarg(rSmoke,i,rPlumes[i][4])})
  rSmoke.instanceMatrix.needsUpdate=rSmoke.instanceColor.needsUpdate=true
 }

 // ---------- gemensam värld: värden skickar trafik, tåg, bro och tid 10 gånger i sekunden
 const WRATE=1/10
 let worldT=0,world=null,kbSeen=null,kbHold=0,stSeen=false
 const r2=v=>Math.round(v*100)/100
 // ---------- inställningarna (trafik, fartgupp, skador, ljus): bara den som skapade rummet kan ändra dem,
 // och värdens val gäller för alla i rummet. Gästens egna val kommer tillbaka när den lämnar rummet.
 const SET_IDS=['traffic','humps','damage','realtime','events'],SET_KEYS={KeyT:1,KeyG:1,KeyK:1}
 const mySet=()=>({tr:traffic?1:0,hu:humps?1:0,dm:damageOn?1:0,li:lightMode,ev:eventsOn?1:0,ti:KVT.skjut})   // Kevin 0.215: ti = klockan som admin har ställt
 let setLocked=false,ownSet=null,setSeen=false
 function applySet(s,tell){
  // William 0.232: inställningarna är borta, alla kör med samma fasta val och klockan är den riktiga
  if(Number.isFinite(s.ti))KVT.skjut=s.ti   // Oskar 0.246: utom när någon i adminläget har ställt den (admin.js)
 }
 function lockSettings(on){
  return
  if(on===setLocked)return
  setLocked=on
  if(on){ownSet=mySet();setSeen=false}
  for(const id of SET_IDS){const b=$(id);if(!b)continue
   if(on){b.dataset.kvmTitle=b.title;b.title='Bara den som skapade rummet kan ändra det här'}else if(b.dataset.kvmTitle!=null)b.title=b.dataset.kvmTitle
   b.disabled=on;b.classList.toggle('kvm-locked',on)}
  if(!on&&ownSet){ownSet.ti=null;applySet(ownSet,false);ownSet=null}   // klockan står kvar om den som skapade rummet går ut
 }
 addEventListener('keydown',e=>{if(setLocked&&SET_KEYS[e.code]&&!e.repeat&&!(e.target&&e.target.tagName==='INPUT')){e.stopImmediatePropagation();notify('Bara den som skapade rummet kan ändra inställningarna')}},true)
 // ---------- värden pausar (meny eller karta): trafiken, bron och dygnet fortsätter ändå, så att det rullar på för de andra
 function hostIdle(dt){
  if(!net||!net.host)return
  dt=Math.min(dt,.32)
  if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.bumps:null);trafficTick=0}}
  globalThis.KB?.tick(dt)
  P.day+=dt
 }
 function worldState(P){
  const KB=globalThis.KB,rail=KB?.rail
  return {t:'v',ts:Math.round(clock()),day:r2(P.day||0),on:P.traffic?1:0,
   kb:KB?[KB.target?1:0,Math.round(KB.p*1000)/1000,KB.stuck?1:0]:null,bb:globalThis.KVNPC?.on?1:0,sh:globalThis.KVS?.pack()||0,
   rl:rail?.pack?.()||null,
   c:(P.cars||[]).map(o=>[r2(o.t),r2(o.speed),r2(o.dodge||0),o.braking?1:0,o.index,o.look??-1,globalThis.KVTR?.pack(o)||0]),set:mySet(),
   dr:globalThis.PL?.packDoors?.()||'',   // Kevin 0.64: dörrarnas läge
   va:globalThis.KVVADER?.pack()||0,   // Kevin 1.15: vädret, samma för alla i rummet
   sx:globalThis.KVSIXTEN?.pack()||0,   // Filip 0.197
   ot:globalThis.KVOLLEB?.pack()||0,gt:globalThis.KVGOTE?.pack()||0,   // Filip 0.176: när Göte åkte från bryggan
   bj:globalThis.KVBJ?.pack()||0,   // Filip 0.158: blackjackbordet (korten, insatserna och vems tur)
   bl:globalThis.KVBILJ?.pack()||0,   // Oskar 0.192: biljardbordet i lokalen
   ca:globalThis.KVCASINO?.pack()||0,ib:globalThis.KVTR?.borta()||[]}   // Kevin 0.159: ib = bilarna som åkt hem från ICA. Kevin 0.61: casinots roulette och lyckohjul (resultaten värden slumpat)
 }
 // bil utanför rutten (parkering, U-sväng): [x,z,a,gubbe|0]
 function cleanB(b){if(!Array.isArray(b))return 0;const w=Array.isArray(b[3])?[num(+b[3][0],-1e5,1e5),num(+b[3][1],-1e5,1e5),num(+b[3][2],-10,10),num(+b[3][3],0,2)|0,b[3][4]?1:0]:0;return [num(+b[0],-1e5,1e5),num(+b[1],-1e5,1e5),num(+b[2],-10,10),w]}
 function gotWorld(d){
  if(!d||typeof d!=='object'||net?.host)return
  const w={ts:num(+d.ts,0,1e14),day:num(+d.day,0,1e9),on:!!d.on,
   kb:Array.isArray(d.kb)?[d.kb[0]?1:0,num(+d.kb[1],0,1),d.kb[2]?1:0]:null,
   sh:Array.isArray(d.sh)?[d.sh[0]>0?1:-1,num(+d.sh[1],-100,2e4),num(+d.sh[2],0,20),d.sh[3]?1:0]:0,
   rl:Array.isArray(d.rl)&&d.rl.length===3?d.rl.map(v=>num(+v,0,1500)):null,
   c:Array.isArray(d.c)?d.c.slice(0,600).map(a=>Array.isArray(a)?[num(+a[0],0,1e6),num(+a[1],0,80),num(+a[2],-6,6),a[3]?1:0,num(+a[4]||0,0,99)|0,num(+(a[5]??-1),-1,1e4)|0,cleanB(a[6])]:null):[]}
  if(world&&w.ts<world.ts)return
  world=w;world.at=performance.now()
 globalThis.KVVADER?.unpack(d.va)   // Kevin 1.15
 globalThis.PL?.unpackDoors?.(d.dr);globalThis.KVBJ?.unpack(d.bj);globalThis.KVBILJ?.unpack(d.bl);globalThis.KVGOTE?.unpack(d.gt);globalThis.KVSIXTEN?.unpack(d.sx);globalThis.KVOLLEB?.unpack(d.ot);globalThis.KVCASINO?.unpack(d.ca);if(Array.isArray(d.ib))globalThis.KVTR?.bortaIn(d.ib.slice(0,40).map(v=>num(+v,0,1e4)|0))   // Kevin 0.61: samma hjul för alla
  if(d.set&&typeof d.set==='object'){lockSettings(true);applySet({tr:d.set.tr?1:0,hu:d.set.hu?1:0,dm:d.set.dm?1:0,li:String(d.set.li||''),ev:d.set.ev==null?null:d.set.ev?1:0,ti:Number.isFinite(+d.set.ti)&&Math.abs(+d.set.ti)<1e14?+d.set.ti:0},setSeen);setSeen=true}
 }
 const wAge=()=>world?num((clock()-world.ts)/1000,0,1):0
 const following=()=>!!(net&&!net.host&&world&&performance.now()-world.at<3000)
 const wrap=(d,L)=>d>L/2?d-L:d< -L/2?d+L:d
 // gäst: trafikbilarna kör där värdens bilar kör (anropas i stället för spelets egen trafik)
 function follow(cars,dt){
  if(!following()||!world.on)return false
  const age=wAge(),k=Math.min(1,dt*6)
  if(globalThis.KVTR&&!KVTR.routes)KVTR.init(cars)
  cars.forEach((o,i)=>{
   const c=world.c[i];if(!c)return
   o.look=c[5]>=0?c[5]:undefined;o.busy=null;o.knuff=null   // Kevin 0.195: värdens läge gäller helt, inget eget ärende ligger kvar
   if(globalThis.KVTR){KVTR.setRoute(o,c[4]);if(KVTR.unpack(o,c[6],dt)){o.t=c[0]%o.length;o.speed=c[1];o.braking=!!c[3];o.kvm=null;return}}
   const L=o.length,want=(c[0]+c[1]*age)%L
   if(o.kvm==null){o.t=want;o.dodge=c[2];o.kvm=1}
   else{o.t+=o.speed*dt;const d=wrap(want-o.t,L);if(Math.abs(d)>30)o.t=want;else o.t+=d*k}
   o.t=((o.t%L)+L)%L
   o.speed=c[1];o.braking=!!c[3];o.dodgeTo=null
   o.place(o)
   o.dodge=(o.dodge||0)+(c[2]-(o.dodge||0))*k
   if(o.dodge){o.x-=Math.sin(o.a)*o.dodge;o.z+=Math.cos(o.a)*o.dodge}
  })
  return true
 }
 // värd: varje trafikbil bromsar och kör om för den spelare som står i vägen för just den bilen
 function blocker(o,ME){
  if(!net||!net.host||!others.size)return null
  const c=Math.cos(o.a),s=Math.sin(o.a),now=performance.now()
  let best=null,score=1e9
  const test=(x,z,vx,vz,model)=>{
   const dx=x-o.x,dz=z-o.z,ahead=dx*c+dz*s,across=dz*c-dx*s
   const sc=Math.abs(across)<2.4&&ahead>0&&ahead<40?ahead:1e6+Math.hypot(dx,dz)
   if(sc<score){score=sc;best={x,z,vx,vz,model}}
  }
  test(ME.x,ME.z,ME.vx||0,ME.vz||0,ME.loan?.id===globalThis.KVBERGID||globalThis.KVTJANST?.lastbil(ME.loan?.id)?99:ME.loan||ME.small?-1:ME.model)
  for(const q of others.values()){const t=q.s;if(!t)continue;const a=ageOf(q,now);test(t.px+t.vx*a,t.pz+t.vz*a,t.vx,t.vz,t.ln===globalThis.KVBERGID||globalThis.KVTJANST?.lastbil(t.ln)?99:t.v?-1:t.m)}
  return best
 }
 // gäst: tid, bro och tåg följer värden (mjukt, utan hopp)
 function followWorld(P,dt){
  if(!following()){kbSeen=null;return}
  const age=wAge(),KB=globalThis.KB,now=performance.now()
  const day=world.day+age,dd=day-(P.day||0)
  if(Math.abs(dd)>3)P.day=day;else P.day+=dd*Math.min(1,dt*2)
  globalThis.KVS?.unpack(world.sh,age)
  if(world.bb!=null&&globalThis.KVNPC&&now-(KVNPC.tryckt||-1e9)>3000)KVNPC.on=!!world.bb   // William 0.232: knappen vid racingbanan
  if(KB&&world.kb){
   if(now>kbHold){KB.target=world.kb[0];KB.stuck=!!world.kb[2];const dp=world.kb[1]-KB.p;if(Math.abs(dp)>.02)KB.p+=dp*Math.min(1,dt*3)}
   kbSeen=KB.target;stSeen=!!KB.stuck
  }
  const rail=KB?.rail
  if(rail?.fran&&world.rl)rail.fran(world.rl)
 }
 function hostAsk(d){
  const KB=globalThis.KB
  // William 0.232: ingen kan öppna eller stänga bron själv längre
 }
 // två cirklar per bil (fram och bak) räcker för att bilarna ska studsa mot varandra i stället för att åka igenom
 function collide(P,now){
  if(P.foot||P.park||P.splash||P.aerial||home)return
  const c=Math.cos(P.a),s=Math.sin(P.a)
  for(const o of others.values()){
   const q=o.s;if(!q||!o.r||q.f||q.ps)continue   // Kevin 1.11: passagerare (ps) sitter i min bil och ska inte knuffa den
   const age=ageOf(o,now),qx=q.px+q.vx*age,qz=q.pz+q.vz*age
   if((qx-P.x)**2+(qz-P.z)**2>49)continue
   const qc=Math.cos(q.a),qs=Math.sin(q.a);let best=null
   for(const i of [-1.2,0,1.2])for(const j of [-1.2,0,1.2]){
    const dx=P.x+c*i-(qx+qc*j),dz=P.z+s*i-(qz+qs*j),d=Math.hypot(dx,dz),over=1.86-d
    if(over>0&&(!best||over>best.over))best={over,arm:i,nx:d>1e-4?dx/d:Math.cos(P.a+1.57),nz:d>1e-4?dz/d:Math.sin(P.a+1.57)}
   }
   if(!best)continue
   P.x+=best.nx*best.over*.6;P.z+=best.nz*best.over*.6
   const rel=(P.vx-q.vx)*best.nx+(P.vz-q.vz)*best.nz
   if(rel<0){
    // knuffen: lite studs, och en träff bak eller fram på sidan vrider bilen (en "boop" i rumpan ger sladd)
    const imp=-rel*.95+.6;P.vx+=best.nx*imp;P.vz+=best.nz*imp
    const side=-best.nx*s+best.nz*c,spin=Math.max(-1.6,Math.min(1.6,best.arm*side*imp*.32))
    P.yaw=(P.yaw||0)+spin;if(Math.abs(spin)>.25)P.slip=true
    if(-rel>2.2&&now-lastHit>450){lastHit=now;P.shake=Math.min(1,-rel/11);globalThis.KVDdent?.(P,-rel,best.nx,best.nz)}
   }
  }
 }
 // ---------- nätverket
 function loadPeer(){
  if(window.Peer)return Promise.resolve()
  return new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=PEER_URL;sc.crossOrigin='anonymous'
   sc.onload=()=>window.Peer?ok():no(new Error('peer'));sc.onerror=()=>no(new Error('peer'));document.head.appendChild(sc)})
 }
 const newCode=()=>Array.from({length:2},   // två tecken räcker: det är bara kompisarna som går med
 ()=>ABC[rnd(ABC.length)]).join('')
 const pid=code=>'kvicksund-drift-'+code.toLowerCase()
 function makeHost(code,tries=0,fixed=false){
  const peer=new Peer(pid(code)),conns=new Map()
  peer.on('open',id=>{
   net={host:true,code,me:id,peer,conns,
    state(s){const msg={t:'f',id,n:myName,s};for(const c of conns.values())if(free(c))c.send(msg)
     if(clock()-rosterAt>1000){rosterAt=clock();const r={t:'w',l:roster4()};for(const c of conns.values())if(c.open)c.send(r)}},
    world(m){for(const c of conns.values())if(free(c))c.send(m)},
    x(m,skip){for(const [k,c] of conns)if(k!==skip&&c.open&&(m.to==='*'||m.to===k))c.send(m)},
    close(){for(const c of conns.values())try{c.close()}catch(e){};peer.destroy()}}
   busy=false;status('');if(!fixed)notify('Rum '+code+' skapat – ge koden till dina kompisar');ui()
  })
  let rosterAt=0
  const roster4=()=>[{id:net.me,n:myName},...[...others].map(([k,o])=>({id:k,n:o.name}))]
  peer.on('connection',conn=>{
   conn.on('open',()=>{
    if(conns.size>=MAX-1){conn.send({t:'full'});setTimeout(()=>conn.close(),400);return}
    conns.set(conn.peer,conn)
   })
   conn.on('data',d=>{
    if(!d||typeof d!=='object'||!conns.has(conn.peer))return
    if(d.t==='hi'||d.t==='s'){
     upd(conn.peer,d.n,d.s)
     // skicka vidare direkt till de andra (inte vänta på värdens nästa uppdatering)
     const o=others.get(conn.peer);if(!o||o.s!==lastClean)return
     const f={t:'f',id:conn.peer,n:o.name,s:d.s};for(const [k,c] of conns)if(k!==conn.peer&&free(c))c.send(f)
    }
    if(d.t==='p'&&typeof d.k==='number')conn.send({t:'q',k:d.k,h:clock()})
    if(d.t==='bt')hostAsk(d)
    if(d.t==='x')gotX(d,conn.peer)
   })
   conn.on('close',()=>{conns.delete(conn.peer);remove(conn.peer)})
  })
  peer.on('error',e=>{
   if(e.type==='unavailable-id'&&fixed){peer.destroy();busy=false;again(300+rnd(900));return}   // någon annan hann bli värd: gå med hos den
   if(e.type==='unavailable-id'&&tries<4){peer.destroy();makeHost(newCode(),tries+1);return}
   if(!net){busy=false;peer.destroy();status(netError(e));ui();if(fixed)again(8000)}
  })
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}})
 }
 function makeGuest(code,fixed=false){
  const peer=new Peer()
  let ok=false
  // Kevin 0.67: gästerna kopplas också direkt till varandra, så att bilarna slipper omvägen via värden. Värden skickar
  // fortfarande vidare allt: går den direkta kopplingen inte att få fungerar det som förut (dubbletter kastas i upd).
  const mesh=new Map(),tried=new Map();let known=new Set()
  function link(c){
   c.on('open',()=>{if(net?.peer!==peer||!known.has(c.peer)&&known.size){c.close();return}const old=mesh.get(c.peer);if(old&&old!==c)old.close();mesh.set(c.peer,c)})
   c.on('data',d=>{if(d&&typeof d==='object'&&d.t==='s'&&mesh.get(c.peer)===c&&others.has(c.peer))upd(c.peer,d.n,d.s)})
   c.on('close',()=>{if(mesh.get(c.peer)===c)mesh.delete(c.peer)});c.on('error',()=>{})}
  function linkAll(){   // den med lägst id ringer upp den andra; nytt försök var 20:e sekund
   for(const id of known)if(id!==net.me&&id!==net.conn.peer&&net.me<id&&!mesh.has(id)&&performance.now()-(tried.get(id)||-1e9)>20000&&!peer.disconnected){
    tried.set(id,performance.now());try{const c=peer.connect(id,{serialization:'json',reliable:false});if(c)link(c)}catch(e){}}
   for(const [id,c] of mesh)if(!known.has(id)){mesh.delete(id);c.close()}}
  peer.on('connection',link)
  peer.on('disconnected',()=>{if(net?.peer===peer)setTimeout(()=>{try{if(net?.peer===peer&&peer.disconnected)peer.reconnect()}catch(e){}},2000)})
  peer.on('open',me=>{
   const conn=peer.connect(pid(code),{serialization:'json',reliable:false})   // oordnad: ett borttappat paket stoppar inte nästa
   const t=setTimeout(()=>{if(!ok){busy=false;peer.destroy();if(fixed){again(1000);return}status('Fick ingen kontakt med rum '+code+'. Kolla koden och att värden är kvar.');ui()}},15000)
   // Kevin 1.34: kraschar värdens flik säger kopplingen inte alltid till. Svarar värden inte på 8 frågor i rad (en i sekunden)
   // räknas den som borta och någon tar över. Svaren kommer även när värdens flik ligger i bakgrunden.
   let tyst=0
   const borta=()=>{if(!net||net.conn!==conn)return;leave(true);if(fixed)again(400+rnd(1600));else notify('Rummet stängdes av värden')}
   conn.on('open',()=>{
    ok=true;clearTimeout(t)
    const vakt=setInterval(()=>{if(net?.conn!==conn){clearInterval(vakt);return}if(++tyst>8){clearInterval(vakt);borta();return}try{net.ping()}catch(e){}},1000)
    rtts=[];bestRtt=1e9;pingT=0
    net={host:false,code,me,peer,conn,mesh,
     state(s){const m={t:'s',n:myName,s};if(free(conn))conn.send(m);for(const c of mesh.values())if(free(c))c.send(m)},
     ping(){if(conn.open)conn.send({t:'p',k:performance.timeOrigin+performance.now()})},
     ask(m){if(conn.open)conn.send(m)},
     x(m){if(conn.open)conn.send(m)},
     close(){try{conn.close()}catch(e){};peer.destroy()}}
    conn.send({t:'hi',n:myName,s:myState()})
    busy=false;status('');tystVem=performance.now()+2500;if(!fixed)notify('Du är med i rum '+code);ui()
   })
   conn.on('data',d=>{
    tyst=0
    if(!d||typeof d!=='object')return
    if(d.t==='full'){status('Rummet är fullt (max '+MAX+' spelare)');leave(true);return}
    if(d.t==='q'&&typeof d.k==='number'&&typeof d.h==='number'){pong(d.k,d.h);return}
    if(d.t==='f'&&typeof d.id==='string'&&d.id.length<80){upd(d.id,d.n,d.s);return}
    if(d.t==='v'){gotWorld(d);return}
    if(d.t==='x'){gotX(d);return}
    if(d.t!=='w'||!Array.isArray(d.l))return
    // namnlistan (varje sekund): den som inte finns med har lämnat
    const seen=new Set()
    for(const p of d.l.slice(0,MAX+1))if(p&&typeof p.id==='string'&&p.id.length<80)seen.add(p.id)
    if(net?.conn===conn){known=seen;linkAll()}
    for(const id of [...others.keys()])if(!seen.has(id)&&performance.now()-others.get(id).at>1500)remove(id)
   })
   conn.on('close',borta)   // värden försvann: någon av oss tar över
  })
  peer.on('error',e=>{
   if(ok)return   // Kevin 0.67: en gäst som inte går att nå direkt ska inte bryta kopplingen till värden
   if(e.type==='peer-unavailable'){peer.destroy();if(fixed){makeHost(code,0,true);return}status('Hittade inget rum med koden '+code);busy=false;ui();return}   // ingen värd än: bli värd själv
   if(!net){busy=false;peer.destroy();status(netError(e));ui();if(fixed)again(8000)}
  })
 }
 // flikar i samma webbläsare (felsökning med #lokal): alla skickar till alla på en BroadcastChannel
 function makeLocal(code,host){
  const me='lokal-'+rnd(1e9).toString(36),bc=new BroadcastChannel('kvm-'+code)
  bc.onmessage=e=>{const d=e.data;if(d&&d.t==='p'&&d.id!==me)upd(d.id,d.n,d.s);if(d&&d.t==='bye')remove(d.id)
   if(d&&d.t==='v'&&!host){net.hid=d.hid;gotWorld(d)}if(d&&d.t==='bt'&&host)hostAsk(d);if(d&&d.t==='x'&&d.from!==me)gotX(d,null,true)}
  net={host,code,me,bc,state(s){bc.postMessage({t:'p',id:me,n:myName,s})},close(){bc.postMessage({t:'bye',id:me});bc.close()},
   world(m){bc.postMessage({...m,hid:me})},ask(m){bc.postMessage(m)},x(m){bc.postMessage(m)}}
  busy=false;status('');notify((host?'Lokalt rum ':'Med i lokalt rum ')+code);ui()
 }
 function netError(e){
  const t=e&&e.type
  if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed')return 'Ingen kontakt med kopplingstjänsten. Kolla internet och försök igen.'
  if(t==='browser-incompatible')return 'Webbläsaren stöder inte samspel (WebRTC).'
  return 'Något gick fel ('+(t||'okänt')+'). Försök igen.'
 }
 async function create(){
  if(busy||net)return;saveName();busy=true;status('Skapar rum …');ui()
  if(LOCAL){makeLocal(newCode(),true);return}
  try{await loadPeer()}catch(e){busy=false;status('Kunde inte ladda kopplingen (PeerJS). Kolla internet.');ui();return}
  makeHost(newCode())
 }
 async function join(code){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)
  if(code.length<2){status('Koden har två tecken');return}
  if(busy||net)return;saveName();busy=true;status('Ansluter till '+code+' …');ui()
  if(LOCAL){makeLocal(code,false);return}
  try{await loadPeer()}catch(e){busy=false;status('Kunde inte ladda kopplingen (PeerJS). Kolla internet.');ui();return}
  makeGuest(code)
 }
 // Ett enda rum för alla: man kommer in automatiskt när spelet startar, utan rumskod.
 // Finns ingen där blir man värd själv. Försvinner värden tar någon av de andra över, och resten går med hos den.
 const ROOM=(location.hash.match(/rum=(\w+)/)||[])[1]||'Kvicksund'   // #rum=test ger ett eget testrum
 let retry=0
 function again(ms){clearTimeout(retry);retry=setTimeout(auto,ms)}
 async function auto(){
  if(busy||net)return
  if(!myName){myName='Spelare '+(100+rnd(900))}
  busy=true;ui()
  if(LOCAL){makeLocal(ROOM,/host|värd/i.test(location.hash));return}
  try{await loadPeer()}catch(e){busy=false;status('Ingen kontakt med nätet. Försöker igen …');ui();again(15000);return}
  makeGuest(ROOM,true)
 }
 setTimeout(auto,800)
 // Kevin 0.39: rutan öppnas inte längre av sig själv när man inte har sparat ett namn – man öppnar den med Online-knappen
 function leave(quiet){
  if(net){try{net.close()}catch(e){}}
  net=null;busy=false;world=null;kbSeen=null;clearAll();lockSettings(false);if(!quiet)status('Du lämnade rummet');ui()
 }
 addEventListener('pagehide',()=>{if(net)try{net.close()}catch(e){}})   // Oskar: inte beforeunload, för där kan man välja att stanna kvar
 // ---------- meny: knapp på startskärmen, en ruta för rummet och en liten rad i spelet
 const st=document.createElement('style')
 st.textContent=`#kvm{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#05101acc;backdrop-filter:blur(6px);font-family:inherit}
#kvm[hidden]{display:none}
#kvm .box{width:min(440px,92vw);background:#0d1924f2;color:#fff;border-radius:14px;padding:22px 24px;box-shadow:0 18px 60px #0009;display:grid;gap:12px}
#kvm h2{margin:0;font-size:22px;letter-spacing:.06em}#kvm label{font-size:13px;opacity:.8}
#kvm input{font:inherit;font-size:17px;padding:9px 11px;border-radius:8px;border:1px solid #ffffff30;background:#06121c;color:#fff;width:100%;box-sizing:border-box}
#kvm .row{display:flex;gap:8px}#kvm .row input{flex:1}
#kvm button{font:inherit;cursor:pointer;border:none;border-radius:8px;padding:10px 14px;background:#1d3446;color:#fff;text-transform:uppercase;font-weight:700;letter-spacing:.04em}
#kvm button.main{background:#d6ff36;color:#0b1720}#kvm button:disabled{opacity:.45;cursor:default}
#kvm .code{font-size:40px;font-weight:800;letter-spacing:.18em;text-align:center;color:#d6ff36;user-select:all}
#kvm .msg{min-height:1.2em;font-size:14px;color:#ffd38a}#kvm ul{margin:0;padding-left:18px;font-size:15px}
#kvm .small{font-size:12px;opacity:.65;line-height:1.4}
#kvm-hud{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:5;font:600 13px Arial;color:#fff;background:#0a1e2cc8;padding:5px 12px;border-radius:20px;pointer-events:none}
#kvm-hud.slow{background:#8a2a12d8}
.kvm-locked{opacity:.5;cursor:not-allowed!important}
.kvm-locked:after{content:' 🔒';font-size:.85em}
#kvm-hud[hidden],body.kvc-film #kvm-hud{display:none}
#kvm-watch{position:fixed;top:92px;left:50%;transform:translateX(-50%);z-index:6;font:600 13px Arial;color:#fff;background:#0a1e2cd8;border:1px solid #ffffff40;padding:6px 14px;border-radius:20px;cursor:pointer}
#kvm-watch.on{background:#d6ff36;color:#0a1e2c;border-color:#d6ff36}
#kvm-watch[hidden]{display:none}`
 document.head.appendChild(st)
 const box=document.createElement('div');box.id='kvm';box.hidden=true
 box.innerHTML=`<div class="box"><h2>ONLINE I KVICKSUND</h2>
<label for="kvm-name">Ditt namn</label><div class="row"><input id="kvm-name" maxlength="16" autocomplete="off" placeholder="Namn som syns ovanför bilen"><button class="main" id="kvm-save">Spara</button></div>
<label>Online just nu</label><ul id="kvm-list"></ul>
<div class="msg" id="kvm-msg"></div>
<button id="kvm-close">Stäng</button>
<div class="small">Alla som spelar hamnar i samma rum automatiskt. Den som var först är värd; går värden tar någon annan över. Upp till ${MAX} spelare. Kopplingen går direkt mellan webbläsarna via den gratis tjänsten PeerJS och fungerar inte på alla nätverk, t.ex. vissa skol- och jobbnät.</div></div>`
 document.body.appendChild(box)
 const hudEl=document.createElement('div');hudEl.id='kvm-hud';hudEl.hidden=true;document.body.appendChild(hudEl)
 const Q=id=>document.getElementById(id)
 // tangenter i rutan ska inte styra spelet
 for(const ev of ['keydown','keyup','keypress'])box.addEventListener(ev,e=>{e.stopPropagation();if(ev==='keydown'&&e.key==='Escape')close();if(ev==='keydown'&&e.key==='Enter'&&e.target.id==='kvm-name'){saveName();notify('Ditt namn är '+myName);close()}})
 function saveName(){myName=cleanName(Q('kvm-name').value);if(myName==='Spelare')myName='Spelare '+(100+rnd(900));Q('kvm-name').value=myName;try{localStorage.setItem('kvd.namn',myName)}catch(e){}}
 function status(t){Q('kvm-msg').textContent=t||''}
 function roster(){
  const ul=Q('kvm-list');if(!ul)return;ul.textContent=''
  const add=t=>{const li=document.createElement('li');li.textContent=t;ul.appendChild(li)}
  add(myName+' (du'+(net?.host?', värd':'')+')'+(net?'':' – inte ansluten än'))
  for(const [id,o] of others){const w=links().get(id)
   add(o.name+(w&&w.rtt!=null?' · '+Math.max(1,Math.round(w.rtt))+' ms'+(w.relay?' (via en server på nätet)':''):net&&!net.host&&!net.bc?' · via värden':''))}
 }
 // Kevin 0.67: riktig ping: webbläsarens egen mätning av tiden fram och tillbaka på nätet, för varje direkt koppling
 function links(){const m=new Map();if(!net)return m;if(net.conns)for(const [k,c] of net.conns)m.set(k,c.kv||{});if(net.conn)m.set(net.conn.peer,net.conn.kv||{});if(net.mesh)for(const [k,c] of net.mesh)m.set(k,c.kv||{});return m}
 setInterval(async()=>{
  if(!net||net.bc)return
  const l=[...(net.conns?.values()||[]),...(net.mesh?.values()||[])];if(net.conn)l.push(net.conn)
  for(const c of l){try{
   const st=await c.peerConnection?.getStats();if(!st)continue
   let pair=null;st.forEach(s=>{if(s.type==='transport'&&s.selectedCandidatePairId)pair=st.get(s.selectedCandidatePairId)})
   if(!pair)st.forEach(s=>{if(s.type==='candidate-pair'&&(s.selected||s.nominated&&s.state==='succeeded'))pair=s})
   if(pair?.currentRoundTripTime!=null)c.kv={rtt:pair.currentRoundTripTime*1000,relay:st.get(pair.localCandidateId)?.candidateType==='relay'||st.get(pair.remoteCandidateId)?.candidateType==='relay'}}catch(e){}}
  roster();hud()},2000)
 function ui(){
  if(!net)status(busy?'Ansluter …':Q('kvm-msg').textContent)
  roster();hud()
  const b=Q('together');if(b)knapp(b)
 }
 // William 0.232: hur många andra som är inne, och en symbol som är grön när man är uppkopplad
 function knapp(b){const t=net?'Online '+others.size+' spelare':busy?'Ansluter …':'Offline';if(b.sig===t)return;b.sig=t;b.classList.toggle('pa',!!net);b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M2.5 9.2a14 14 0 0 1 19 0M5.8 12.9a9 9 0 0 1 12.4 0M9 16.5a4.4 4.4 0 0 1 6 0"/><circle cx="12" cy="20" r="1.3" fill="currentColor"/></svg>'+t}
 let hudSig=''
 function hud(){
  watchUi?.()
  // Kevin 0.67: gästen ser pingen till värden, värden ser mitten av gästernas. En enda långsam spelare höjer inte siffran för alla.
  const all=net?.conn?[net.conn.kv?.rtt]:[...(net?.conns?.values()||[])].map(c=>c.kv?.rtt),v=all.filter(q=>q!=null).sort((a,b)=>a-b)
  const ms=v.length?v[(v.length-1)>>1]:0
  const ping=others.size&&v.length?' · '+Math.max(1,Math.round(ms))+' ms':''
  // William 0.232: rutan uppe i mitten syns bara när anslutningen är seg. Annars står det på Tab
  const t=ms>150?'Seg anslutning'+ping:'';if(t!==hudSig){hudSig=t;hudEl.textContent=t;hudEl.classList.toggle('slow',!!t)}
  {const b=Q('together');if(b)knapp(b)}
  hudEl.hidden=!t||!net||home
 }
 function open(){Q('kvm-name').value=myName;ui();box.hidden=false;setTimeout(()=>Q('kvm-name').focus(),30)}
 function close(){box.hidden=true}
 Q('kvm-save').onclick=()=>{saveName();notify('Ditt namn är '+myName);close()}
 Q('kvm-close').onclick=close
 box.addEventListener('pointerdown',e=>{if(e.target===box)close()})
 const btn=document.createElement('button');btn.id='together';btn.title='Vilka som är online, och ditt namn';btn.textContent='Ansluter …'
 btn.onclick=open
 const opts=Q('big2')||Q('options');if(opts)opts.insertBefore(btn,opts.firstChild)   // Kevin: stor knapp bredvid Garage
 // ---------- meddelanden mellan spelarna (telefonen: chatt och samtal). Skickas om tills mottagaren kvitterar,
 // eftersom spelets anslutning får tappa paket. Värden skickar vidare till rätt spelare.
 const xHandlers=[],xSeen=new Map(),xWait=new Map()
 let xN=0
 function cleanX(d){
  if(!d||typeof d!=='object'||typeof d.from!=='string'||typeof d.to!=='string'||typeof d.u!=='string')return null
  if(d.from.length>80||d.to.length>80||d.u.length>40)return null
  const k=typeof d.k==='string'?d.k.slice(0,12):'',text=typeof d.text==='string'?d.text.slice(0,500):''
  return {t:'x',from:d.from,to:d.to,u:d.u,k,text,ch:typeof d.ch==='string'?d.ch.slice(0,80):'',ts:num(+d.ts||0,0,1e14)}
 }
 function gotX(raw,fromConn,local){
  const d=cleanX(raw);if(!d||!net)return
  if(fromConn&&d.from!==fromConn)return                 // en gäst får bara skicka i eget namn
  if(net.host&&!local&&d.to!==net.me)net.x(d,fromConn)    // värden skickar vidare
  if(d.to!=='*'&&d.to!==net.me)return
  if(d.k==='ack'){xWait.delete(d.text);return}
  if(d.to!=='*')sendRaw({t:'x',from:net.me,to:d.from,u:'a'+(xN++)+net.me.slice(-4),k:'ack',text:d.u,ts:clock()})
  if(xSeen.has(d.u))return
  xSeen.set(d.u,performance.now());if(xSeen.size>400)for(const k of [...xSeen.keys()].slice(0,200))xSeen.delete(k)
  const o=others.get(d.from),who=o?o.name:'Spelare'
  for(const h of xHandlers)try{h({...d,name:who})}catch(e){console.error(e)}
 }
 function sendRaw(m){if(!net)return;if(net.host)net.x(m);else net.x?.(m)}
 function send(to,k,text,ch){
  if(!net)return false
  const m={t:'x',from:net.me,to,u:(Date.now()%1e9).toString(36)+(xN++)+net.me.slice(-5),k,text:String(text||'').slice(0,500),ch:ch||'',ts:Math.round(clock())}
  sendRaw(m)
  if(to!=='*')xWait.set(m.u,{m,n:0,at:performance.now()})
  if(to==='*')for(const ms of [400,1200])setTimeout(()=>sendRaw(m),ms)
  return m.u
 }
 setInterval(()=>{const now=performance.now();for(const [u,w] of xWait){if(now-w.at<900)continue;if(++w.n>6||!net){xWait.delete(u);continue}w.at=now;sendRaw(w.m)}},300)
 // Andersson 0.63: slag. Den som slår avgör träffen utifrån det den själv ser, och skickar 'hit' till den som blev träffad.
 // Bara den närmaste som går och står framför (inom 1,6 m och 60° åt sidorna) kan träffas. Den som ligger ner kan inte träffas.
 function punch(side){
  if(!net||!P.park)return null
  const x=P.x,z=P.z,y=roadHeight(D,P.roadId??-1,x,z)+(P.jumpY||0),c=Math.cos(P.a),sn=Math.sin(P.a)
  let best=null
  for(const [id,o] of others){
   const s=o.s,W=o.w?.g;if(!s?.f||!W?.visible||s.em?.[0]===10||s.em?.[0]===18)continue
   const dx=W.position.x-x,dz=W.position.z-z,d=Math.hypot(dx,dz)
   if(d>1.6||Math.abs(W.position.y-y)>1.2)continue
   if(d>.3&&(dx*c+dz*sn)/d<.5)continue
   if(!best||d<best.d)best={id,o,d}
  }
  if(!best)return null
  send(best.id,'hit',(side>0?1:-1)+' '+r2(x)+' '+r2(z))
  return best.o.name
 }
 // Oskar 0.248: spark mot en annan spelare på cykel eller moppe. prov = svara bara var hen är, annars ramlar hen av (KVsparkad)
 function spark(prov=false){
  if(!net||!P.park)return null
  let b=null;for(const [id,o] of others){const s=o.s,q=o.ride?.position;if(!s||s.f||s.v!==2&&s.v!==5||!q||!o.ride.visible)continue
   const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz),y=roadHeight(D,P.roadId??-1,P.x,P.z)+(P.jumpY||0)
   if(d>2.1||Math.abs(q.y-y)>1.3||!prov&&d>.3&&(dx*Math.cos(P.a)+dz*Math.sin(P.a))/d<.4)continue
   if(!b||d<b.d)b={id,d,x:q.x,z:q.z}}
  if(b&&!prov)send(b.id,'spark',r2(P.x)+' '+r2(P.z))
  return b}
 xHandlers.push(d=>{
  if(d.k!=='spark'||!net||d.to!==net.me||!others.get(d.from)?.s?.f)return
  const [x,z]=d.text.split(' ').map(Number);if(Number.isFinite(x)&&Number.isFinite(z))globalThis.KVsparkad?.(d.name,x,z)
 })
 // den som blir träffad: bara slag från någon som går (avståndet kollas i game.js, KVgotHit)
 xHandlers.push(d=>{
  if(d.k!=='hit'||!net||d.to!==net.me||!others.get(d.from)?.s?.f)return
  const [side,x,z]=d.text.split(' ').map(Number)
  if(Number.isFinite(x)&&Number.isFinite(z))globalThis.KVgotHit?.(d.name,x,z,side>0?1:-1)
 })
 // Kevin 0.64: någon öppnade eller stängde en dörr, eller började spela golf
 xHandlers.push(d=>{
  if(d.k==='door'){const m=/^(-?\d{1,3}) ([01])$/.exec(d.text);if(m)globalThis.PL?.setDoor(+m[1],m[2]==='1')}
  if(d.k==='golf')notify(d.name+' spelar golf på Kvicksund Golf – gå dit och spela med')
  if(d.k==='knuff'&&net?.host)globalThis.KVknuff?.(d.text)   // William 0.146: en gäst körde på en trafikbil
  if(d.k==='bump'&&net&&d.to===net.me)globalThis.KVbumped?.(d.text,d.name)   // William 0.89: någon körde på mig
  if(d.k==='steal'&&net?.host)globalThis.KVstolen?.(+d.text)   // William 0.88: en gäst tog en trafikbil
  if(d.k==='ach')achRad(d.name,d.text)   // William 0.182
  if(d.k==='tuta')globalThis.KVtuta?.(d.text)   // William 0.222
  if(d.k==='kross')globalThis.KVkross?.(d.text)   // William 0.218: någon körde på en skylt
  if(d.k==='claim')globalThis.KVclaim?.(d.text,d.name,d.from)   // William 0.97: två tog samma bil samtidigt
  if(d.k==='egen')globalThis.KVegen?.(String(d.text||''))   // Kevin 0.183: någon hämtade ut sin personliga bil
  if(d.k==='reset')globalThis.KVresetWorld?.(d.name)   // William 0.97: röda knappen bakom Papa Jun
  if(d.k==='take'&&net&&d.to===net.me)globalThis.KVtaken?.(d.text,d.name)
  if(d.k==='nudge'&&net&&d.to===net.me&&typeof d.text==='string')globalThis.KVnudged?.(d.text)   // William 1.00
  if((d.k==='kick'||d.k==='grab'||d.k==='pass')&&net&&d.to===net.me)globalThis.KVkicked?.(d.k,d.name,String(d.text||''))   // William 0.87: någon tog bilen jag sitter i, eller satte sig bredvid   // William 0.83: någon klev in i en bil jag hade lämnat
 })
 xHandlers.push(d=>{if(d.k==='banb'&&globalThis.KVNPC){KVNPC.on=d.text==='1';KVNPC.tryckt=performance.now()}})   // William 0.232: knappen vid racingbanan
 const xApi={send,on(fn){xHandlers.push(fn)},get me(){return net?.me||null},get host(){return net?net.host?net.me:net.conn?.peer||net.hid||null:null},get name(){return myName||'Jag'},
  pending:u=>xWait.has(u),get peer(){return net?.peer||null},get list(){return [...others].map(([id,o])=>({id,name:o.name}))}}
 // ---------- följ en annan spelare med kameran (knappen överst i mitten när man är minst två)
 // Bakom bilen när den kör sakta; i fart väljer kameran ibland en plats vid vägkanten en bit framåt och
 // zoomar in medan bilen närmar sig och kör förbi. Filmkameran (15 s stillastående) startar inte medan man följer.
 let watch=null,shot=null,wc=null
 const wbtn=document.createElement('button');wbtn.id='kvm-watch';wbtn.hidden=true;document.body.appendChild(wbtn)
 for(const ev of ['pointerdown','mousedown','click'])wbtn.addEventListener(ev,e=>e.stopPropagation())
 function watchLabel(){const o=watch&&others.get(watch);wbtn.textContent=o?'Följer '+o.name+' · klicka för nästa':'Följ en spelare';wbtn.classList.toggle('on',!!o)}
 wbtn.onclick=e=>{e.stopPropagation();const ids=[...others.keys()],i=ids.indexOf(watch);watch=i+1<ids.length?ids[i+1]:null;shot=null;wc=null;watchLabel()
  notify(watch?'Kameran följer '+others.get(watch).name:'Kameran följer dig igen')}
 function watched(){const o=watch&&others.get(watch);if(!o||!o.r||!o.s){if(watch){watch=null;shot=null;wc=null;watchLabel()}return null}return o}
 function watchAt(){const o=watched();if(!o)return null;const g=o.s.f?o.w.g:o.r.g;return [g.position.x,g.position.z]}
 function watchCam(c,dt,H){
  const o=watched();if(!o)return false
  globalThis.KVC?.wake()                      // ingen filmkamera medan man följer någon
  const s=o.s,foot=!!s.f,g=foot?o.w.g:o.r.g,x=g.position.x,y=g.position.y,z=g.position.z
  const sp=Math.hypot(s.vx||0,s.vz||0)
  if(!shot)shot={mode:'chase',t:0,ha:sp>1.5?Math.atan2(s.vz,s.vx):s.a||0}
  if(sp>1.5){let d=Math.atan2(s.vz,s.vx)-shot.ha;d=Math.atan2(Math.sin(d),Math.cos(d));shot.ha+=d*(1-Math.exp(-dt*3))}
  const fx=Math.cos(shot.ha),fz=Math.sin(shot.ha),rx=-fz,rz=fx
  shot.t+=dt
  let px,py,pz,lx=x,ly=y+(foot?1.1:.7),lz=z,fov,snap=!wc
  if(shot.mode==='chase'){
   const back=foot?4.6:7.4,up=foot?1.9:2.5
   px=x-fx*back;pz=z-fz*back;py=Math.max(y+up,H(px,pz)+1);lx+=fx*2;lz+=fz*2
   fov=58+Math.min(14,sp*.22)                 // lite vidare ju fortare det går
   if(!foot&&sp>14&&shot.t>6){                // byt till en vinkel vid vägkanten framför bilen
    const ahead=Math.max(35,Math.min(95,sp*2.6)),side=Math.random()<.5?-1:1
    const cx=x+fx*ahead+rx*side*7.5,cz=z+fz*ahead+rz*side*7.5
    shot={mode:'pass',t:0,ha:shot.ha,cx,cz,cy:H(cx,cz)+1.3};snap=true
    return watchCam(c,0,H)
   }
  }else{
   px=shot.cx;pz=shot.cz;py=shot.cy
   const dx=x-px,dz=z-pz,d=Math.hypot(dx,dz)
   fov=Math.max(9,Math.min(55,2*Math.atan(4.2/Math.max(d,.1))*180/Math.PI))   // zoomar in på långt håll, vidare när bilen är nära
   if(dx*fx+dz*fz>14||shot.t>9||d>160||sp<6){shot={mode:'chase',t:0,ha:shot.ha};wc=null;return watchCam(c,0,H)}
  }
  if(snap||!wc)wc={px,py,pz,lx,ly,lz,fov}
  else{
   const k=shot.mode==='pass'?1:1-Math.exp(-dt*5),kl=1-Math.exp(-dt*(shot.mode==='pass'?12:8)),kf=1-Math.exp(-dt*4)
   wc.px+=(px-wc.px)*k;wc.py+=(py-wc.py)*k;wc.pz+=(pz-wc.pz)*k
   wc.lx+=(lx-wc.lx)*kl;wc.ly+=(ly-wc.ly)*kl;wc.lz+=(lz-wc.lz)*kl;wc.fov+=(fov-wc.fov)*kf
  }
  c.near=.12;c.fov=wc.fov;c.up.set(0,1,0);c.position.set(wc.px,wc.py,wc.pz);c.lookAt(wc.lx,wc.ly,wc.lz);c.updateProjectionMatrix()
  return true
 }
 function watchUi(){const show=!!(net&&others.size&&!home&&$('overlay').hidden);if(wbtn.hidden===show)wbtn.hidden=!show;if(!others.has(watch)&&watch){watch=null;shot=null;wc=null}watchLabel()}
 return {ach(id){achRad(myName||'Du',id);send('*','ach',id)},now:clock,buddyOf:()=>myBud,carOf:(who,tom)=>{const o=others.get(who);return o?.r&&o.s&&(tom||!o.s.f)?o.r:null},   // Kevin 1.11: passagerare
  get online(){return !!net},get isGuest(){return !!net&&!net.host},get spots(){const l=[];for(const o of others.values())if(o.r){const g=o.s?.f?o.w.g:o.r.g;l.push([g.position.x,g.position.z,!!o.s?.f&&!o.s.bu])}return l},
  get olleRiders(){const l=[];for(const [id,o] of others)if(o.s?.ob&&o.s.f)l.push([id,o.s.ob[0],o.s.ob[1]]);return l},   // Oskar 0.194
  get sixRiders(){const l=[];for(const [id,o] of others)if(o.s?.ub&&o.s.f)l.push([id,o.s.ub[0],o.s.ub[1]]);return l},   // Filip 0.197
  get goteRiders(){const l=[];for(const [id,o] of others)if(o.s?.gb&&o.s.f)l.push([id,o.s.gb[0],o.s.gb[1]]);return l},   // Filip 0.176
  get busRiders(){const l=[];for(const o of others.values())if(o.s?.bu)l.push(o.s.bu);return l},   // Kevin 0.156: upptagna säten på bussen
  // prickarna på kartorna: var de andra är, vad de heter och åt vilket håll de kör
  // William 0.79: de andra spelarnas bilar som lådor (hitbox), även när de står parkerade
  // William 0.83: de andra spelarnas lämnade bilar
  get leftRemote(){const l=[],mina=new Set((globalThis.KVCARS||[]).map(e=>e.uid));   // Kevin 1.24: samma bil ritas aldrig två gånger
   for(const [who,o] of others)for(const [uid,x,z,a,m,c,r,traffic,level,k,b,dm,tb,ag] of o.s?.lc||[])if(!mina.has(uid)&&mina.add(uid))l.push({who,name:o.name,uid,x,z,a,m,c,r,traffic,level,k,b:b||null,dm:dm||0,tb:tb||0,ag:ag||''});return l},
  get lasterRemote(){const l=[];for(const o of others.values())if(o.s){if(o.s.bl)l.push(o.s.bl);for(const c of o.s.lc||[])if(c[10])l.push(c[10])}return l},   // Kevin 0.152: allt som står på andras flak
  last:lastRita,
  lanade:()=>[...others.values()].map(o=>o.s?.ln).filter(n=>n>=5000),   // William 0.149: parkerade bilar som andra kör
  harLan:id=>[...others.values()].some(o=>o.s?.ln===id),   // Kevin 1.37: kör någon annan den här tagna bilen?
  mxRita,get mxar(){return [...others.values()].map(o=>o.s?.mx).filter(Boolean)},   // Kevin 0.198
  get rides(){const l=[],e=new T.Euler();for(const [who,o] of others){const s=o.s;if(!o.r||!s||s.cr||!(o.r.g.visible||o.lm?.visible))continue
   if(s.mx&&s.mx[6]&1)continue   // Kevin 0.198: bilen står på Mickes flak
   const g=o.r.g;e.setFromQuaternion(g.quaternion,'YXZ');const bg=s.ln===globalThis.KVBERGID,tj=globalThis.KVTJANST?.lastbil(s.ln),big=s.m===8&&!(s.ln>=0)||bg||tj,barg=s.m===5&&!(s.ln>=0)
   if(bg)l.push({...globalThis.KVBERG.lada(g.position.x,g.position.z,-e.y-Math.PI/2,o.bt||0),vx:s.f?0:s.vx||0,vz:s.f?0:s.vz||0,trailer:true})   // Kevin 0.161: Berglunds släp
   l.push({x:g.position.x,y:g.position.y,z:g.position.z,a:-e.y-Math.PI/2,L:barg?4.58:big?3.3:2.2,W:barg?1.3:big?1.25:.95,h:barg?2.6:big?3.15:1.45,k:s.k,bl:s.bl,vx:s.f?0:s.vx||0,vz:s.f?0:s.vz||0,
    who,name:o.name,m:s.m|0,c:s.c,r:s.r,ag:s.ag,dm:s.dm,empty:!!s.f,small:!!s.v||s.ln>=0,berg:bg&&!s.v,rel:o.bt||0})
   // Kevin 1.11: släpet efter de andras lastbil är också en låda man krockar med (utan who, så att man inte kan ta det eller sätta sig i det)
   if(o.trl?.visible){const b=-o.trl.rotation.y-Math.PI/2,m=SL.mid??4.8;l.push({x:o.trl.position.x-Math.cos(b)*m,z:o.trl.position.z-Math.sin(b)*m,a:b,L:SL.half??5.8,W:1.3,h:3.9,vx:s.vx||0,vz:s.vz||0,trailer:true})}
   if(o.otr?.g.visible){const p=o.otr.g,b=-p.rotation.y-Math.PI/2,m=TRAIL.mid;l.push({x:p.position.x-Math.cos(b)*m,z:p.position.z-Math.sin(b)*m,a:b,L:TRAIL.L,W:TRAIL.W,h:TRAIL.h,vx:s.vx||0,vz:s.vz||0,trailer:true})}}return l},   // William 0.87: vem som kör, för Ta bilen och Sätt dig bredvid
  // William 0.89: de andra som går till fots (för att kunna köra på dem)
  // Andersson 1.41: de andra spelarna för polisen: var de är, om de går och polisens läge (po)
  snutar:()=>[...others].filter(([,o])=>o.s?.sn).map(([id,o])=>({id,sn:o.s.sn})),sedlar:()=>[...others].flatMap(([,o])=>o.s?.se||[]),   // William 0.252
  get spelare(){const l=[];for(const [id,o] of others)if(o.s&&o.r){const g=o.s.f?o.w.g:o.r.g,d=o.s.f&&o.du||[0,0,0];l.push({id,name:o.name,du:o.s.f&&o.s.du?1:0,x:g.position.x-d[0],y:g.position.y-d[1],z:g.position.z-d[2],vx:o.s.vx,vz:o.s.vz,th:o.s.th,a:o.s.a||0,foot:!!o.s.f,po:o.s.po,wz:o.s.wz,ci:o.s.ci,sk:o.s.sk||0,hv:o.s.hv||0,kg:o.s.kg||0})}return l},
  get walkersRemote(){const l=[];for(const [who,o] of others){if(!o.s?.f||o.s.bu||!o.w?.g.visible)continue;l.push({who,x:o.w.g.position.x,z:o.w.g.position.z})}return l},
  // William 0.75: poängtavlan, jag själv först och sedan de andra
  // Kevin 1.32: ad = lobbyns admin (värden). Gästerna är kopplade till värden, så dess id är känt.
  get board(){const S=globalThis.KVSTATS,hid=net?.host?net.me:net?.conn?.peer||net?.hid,l=[{me:true,po:globalThis.KVPOLIS?.pa,ad:!!net?.host,n:myName||'Du',tj:globalThis.KVTJANST?.stallning?.(),lv:S?.lv||1,pg:S?.pg||0,sc:S?.sc||0}];for(const [who,o] of others)if(o.s)l.push({po:!!o.s.po?.[0],ad:who===hid,n:o.name,tj:o.s.tj,lv:o.s.lv||1,pg:o.s.pg||0,sc:o.s.sc||0});return l},
  left,
  // Kevin 1.16: släpen de andra har (vilket, kopplat, var, när de tog det)
  get trailers(){const l=[];for(const [who,o] of others){const t=o.s?.tl;if(t)l.push({i:t[0],h:t[1]&1,olle:!!(t[1]&2),x:t[2],z:t[3],b:t[4],ts:t[5],who,k:o.s.tk?.[0],c:o.s.tk?.[1]})}return l},get me(){return net?.me||''},
  get dots(){const l=[];for(const o of others.values())if(o.r&&o.s){const g=o.s.f?o.w.g:o.r.g;l.push([g.position.x,g.position.z,o.name,o.s.a||0])}return l},hostIdle,frame,open,leave,follow,blocker,watchCam,watchAt,x:xApi,spark,punch,get watching(){return !!watched()},get room(){return net?.code||null},
  get table(){const l=[];for(const o of others.values())if(o.s?.cs)l.push([o.name,o.s.cs[0],o.s.cs[1],o.s.cs[2]||{}]);return l},   // Kevin 0.61: vilka som sitter vid casinots bord (0.62: och var de har lagt markerna)
  get players(){return others.size+1},
  get golfers(){const l=[];for(const o of others.values())if(o.s?.go)l.push([o.name,o.s.go]);return l},   // Kevin 0.64: vilka som spelar golf nu
  get debug(){return {net,others,clockFix,bestRtt}}}   // för felsökning i konsolen
})()
globalThis.KVM=KVM
// Kevin: en mobiltelefon till vänster om hastighetsmätaren. Bara toppen syns; klick (eller P) fäller upp hela.
// Appar: Ring, Meddelanden (chatt med de andra spelarna, som en vanlig telefonchatt) och Kamera.
// Meddelanden och samtal går över Spela tillsammans (KVM.x i 12-tillsammans.js). När telefonen är uppe släpps
// musen så att man kan klicka och skriva; tangenterna går då inte till spelet medan man skriver.
const KVP=(()=>{
 // Kevin 0.65: Swish-appens märke, egen ritning: två bågar i lila och grönt som möts
 const SWLOGO='<svg viewBox="0 0 40 40" style="fill:none;stroke-width:6px;stroke-linecap:round"><path d="M8 24a12.5 12.5 0 0 1 19-13" stroke="#6d2e9e"/><path d="M32 16a12.5 12.5 0 0 1-19 13" stroke="#2fb36b"/></svg>'
 const X=()=>globalThis.KVM?.x
 const st=document.createElement('style')
 st.textContent=`
#kvp{position:fixed;bottom:0;width:250px;height:min(560px,calc(100vh - 70px));z-index:8;transform:translateY(calc(100% - 44px));transition:transform .35s cubic-bezier(.3,1.25,.5,1),opacity .6s;font-family:-apple-system,'Segoe UI',Arial,sans-serif;user-select:none}
#kvp.open{transform:translateY(-3vh)}
#kvp[hidden],body.kvc-film #kvp{display:none}
#kvp .body{position:absolute;inset:0;background:#111;border-radius:34px;padding:9px;box-shadow:0 10px 40px #000a,inset 0 0 0 2px #3a3d44}
#kvp .scr{position:relative;height:100%;border-radius:26px;overflow:hidden;background:linear-gradient(160deg,#2a4b7c,#7a3f6d 60%,#d07a4a);color:#fff}
#kvp .notch{position:absolute;top:7px;left:50%;transform:translateX(-50%);width:64px;height:18px;background:#000;border-radius:12px;z-index:5}
#kvp .bar{position:absolute;top:0;left:0;right:0;height:32px;display:flex;justify-content:space-between;align-items:center;padding:0 14px 0 18px;font:600 12px Arial;z-index:4;pointer-events:none}
#kvp .bat{display:inline-block;width:20px;height:9px;border:1.5px solid currentColor;border-radius:3px;position:relative;vertical-align:-1px;pointer-events:auto}#kvp .bat:before{content:'';position:absolute;inset:-9px -9px -9px -4px}
#kvp .bat:after{content:'';position:absolute;inset:1px;right:5px;background:currentColor;border-radius:1px}
#kvp .peek{position:absolute;top:0;left:0;right:0;height:44px;cursor:pointer;z-index:6}
#kvp .banner{position:absolute;top:42px;left:17px;right:17px;z-index:9;transition:top .35s;background:#f2f2f7ee;color:#111;border-radius:14px;padding:7px 10px;font-size:12px;z-index:6;box-shadow:0 4px 14px #0005;cursor:pointer;display:none}
#kvp .banner b{display:block;font-size:11px;color:#555;font-weight:600;margin-bottom:1px}
#kvp:not(.open) .banner{top:-70px;left:0;right:0}
#kvp:not(.open) .banner.show~.tip{display:none}
#kvp .banner.show{display:block}
#kvp .tip{position:absolute;top:-24px;left:50%;transform:translateX(-50%);font:600 11px Arial;color:#fff;background:#0a1e2cc8;padding:3px 9px;border-radius:10px;white-space:nowrap;pointer-events:none}
#kvp.open .peek{pointer-events:none}   /* William 0.160: ett tryck högst upp stängde mobilen av misstag */
#kvp.open .tip{pointer-events:auto;cursor:pointer;top:-30px;font-size:12px;padding:5px 14px;border-radius:14px;background:#0a1e2cee}
#kvp .tip .t1{display:none}#kvp.open .tip .t0{display:none}#kvp.open .tip .t1{display:inline}
#kvp .page{position:absolute;inset:0;padding-top:34px;display:none;flex-direction:column}
#kvp .page.on{display:flex}
#kvp .home{align-items:center}
#kvp .clock{font:200 42px/1 Arial;margin-top:8px;letter-spacing:-1px}
#kvp .date{font-size:12px;opacity:.85}
#kvp .grid,#kvp .dock{display:grid;grid-template-columns:repeat(3,1fr);justify-items:center}   /* Kevin 1.15: tre raka spalter, samma i dockan */
/* Kevin 0.152: hemskärmen har sidor med högst nio appar som man bläddrar mellan, så att dockan alltid får plats */
#kvp .sidor{flex:1;min-height:0;align-self:stretch;display:flex;overflow:auto hidden;scroll-snap-type:x mandatory;scrollbar-width:none;cursor:grab;user-select:none}
#kvp .sidor::-webkit-scrollbar{display:none}
#kvp .sidor.drar{scroll-snap-type:none;cursor:grabbing}
#kvp .grid{flex:0 0 100%;box-sizing:border-box;padding:10px 10px 0;row-gap:7px;align-content:start;scroll-snap-align:start;scroll-snap-stop:always}
#kvp .prickar{display:flex;gap:2px;margin:4px 0 6px;flex:none}
#kvp .prickar i{padding:4px;cursor:pointer}
#kvp .prickar i::before{content:'';display:block;width:6px;height:6px;border-radius:50%;background:#fff6}
#kvp .prickar i.on::before{background:#fff}
#kvp .home .app{width:100%}
#kvp .dock{flex:none;align-self:stretch;margin:0 10px 16px;padding:8px 0;background:#ffffff33;border-radius:22px;backdrop-filter:blur(8px)}
#kvp .app{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;cursor:pointer;position:relative}
#kvp .ico{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font-size:24px;box-shadow:0 2px 6px #0004}
#kvp .badge{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;border-radius:9px;background:#ff3b30;color:#fff;font:700 11px/18px Arial;text-align:center;padding:0 4px;display:none}
#kvp .badge.show{display:block}
#kvp .light{background:#f2f2f7;color:#111}
#kvp .head{display:flex;align-items:center;gap:6px;padding:6px 10px 8px;border-bottom:1px solid #0001;font-weight:600;font-size:14px;background:#f8f8fa}
#kvp .back{color:#0a84ff;cursor:pointer;font-size:14px;font-weight:600;min-width:44px;padding:5px 4px;margin:-3px 0}
#kvp .head .t{flex:1;text-align:center;margin-right:44px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#kvp .list{flex:1;overflow-y:auto}
#kvp .row{display:flex;align-items:center;gap:9px;padding:9px 12px;border-bottom:1px solid #0000000f;cursor:pointer}
#kvp .row:hover{background:#0000000a}
#kvp .av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:700 14px Arial;color:#fff;flex:none}
#kvp .row .n{font-weight:600;font-size:13px}
#kvp .row .l{font-size:11px;color:#777;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:140px}
#kvp .row .dot{margin-left:auto;width:9px;height:9px;border-radius:50%;background:#0a84ff;display:none}
#kvp .row .dot.show{display:block}
#kvp .empty{padding:24px 16px;text-align:center;color:#888;font-size:12px;line-height:1.5}
#kvp .msgs{flex:1;overflow-y:auto;padding:8px 8px 4px;display:flex;flex-direction:column;gap:3px;background:#fff}
#kvp .msg{max-width:78%;padding:6px 10px;border-radius:17px;font-size:13px;line-height:1.3;word-wrap:break-word;user-select:text}
#kvp .me{align-self:flex-end;background:#0a84ff;color:#fff;border-bottom-right-radius:5px}
#kvp .them{align-self:flex-start;background:#e9e9eb;color:#111;border-bottom-left-radius:5px}
#kvp .who{font-size:10px;color:#888;margin:4px 0 0 10px}
#kvp .when{font-size:10px;color:#999;text-align:center;margin:6px 0 2px}
#kvp .stat{font-size:10px;color:#999;align-self:flex-end;margin-right:4px}
#kvp .send{display:flex;gap:6px;padding:6px 8px 12px;background:#f8f8fa;border-top:1px solid #0001}
#kvp .send input{flex:1;border:1px solid #ccc;border-radius:16px;padding:6px 11px;font-size:13px;outline:none;background:#fff;color:#111;min-width:0}
#kvp .send button{width:30px;height:30px;border-radius:50%;border:0;background:#0a84ff;color:#fff;font-size:15px;cursor:pointer;flex:none}
#kvp .send button:disabled{background:#b9d6f5}
#kvp .call{align-items:center;background:linear-gradient(#1c2b3a,#0b1118)}
#kvp .call .big{width:82px;height:82px;font-size:34px;margin:40px 0 12px}
#kvp .call .nm{font-size:22px;font-weight:500}
#kvp .call .cs{font-size:13px;opacity:.75;margin-top:4px}
#kvp .cb.mute{background:#ffffff33}#kvp .cb.mute.on{background:#fff;filter:grayscale(1)}
#kvp .call .btns{margin-top:auto;margin-bottom:34px;display:flex;gap:46px}
#kvp .fv,#kvp .fme{display:none}   /* Kevin 1.30: FaceTime */
#kvp .ft .fv{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s}#kvp .ft.bild .fv{opacity:1}
#kvp .ft.bild .big,#kvp .ft.stor .big{visibility:hidden}
#kvp .ft .fme{display:block;position:absolute;top:38px;right:10px;width:66px;height:88px;object-fit:cover;border-radius:12px;box-shadow:0 2px 10px #0008;z-index:2;background:#223}
#kvp .ft.stor .fme{inset:0;width:100%;height:100%;border-radius:0;z-index:0}#kvp .ft.dolj .fme{display:none}
#kvp .ft .nm,#kvp .ft .cs,#kvp .ft .btns{position:relative;z-index:3;text-shadow:0 1px 5px #000c}
#kvp .ft.bild .big{margin:0;height:14px}#kvp .ft.bild .nm{font-size:15px;align-self:flex-start;margin-left:14px;max-width:115px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#kvp .ft.bild .cs{align-self:flex-start;margin-left:14px;font-size:11px;max-width:115px}
#kvp .call.ft .btns{gap:16px;margin-bottom:28px}#kvp .ft .cb{width:48px;height:48px;font-size:20px;text-shadow:none}
#kvp .row .fcam{margin-left:auto;width:30px;height:30px;border-radius:50%;background:#34c759;display:grid;place-items:center;font-size:14px}#kvp .row .fcam+.dot{margin-left:4px}
#kvp .cb{width:58px;height:58px;border-radius:50%;border:0;color:#fff;font-size:24px;cursor:pointer;display:grid;place-items:center}
#kvp .red{background:#ff3b30}#kvp .green{background:#34c759}
#kvp .cam{background:#000}
#kvp .vf{position:relative;flex:1;background:#000;overflow:hidden}
#kvp .vf canvas{width:100%;height:100%;object-fit:cover;display:block}
#kvp .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .25s}
#kvp .camb{height:86px;display:flex;align-items:center;justify-content:space-between;padding:0 22px}
#kvp .shut{width:56px;height:56px;border-radius:50%;background:#fff;border:4px solid #000;box-shadow:0 0 0 3px #fff;cursor:pointer}
#kvp .thumb{width:40px;height:40px;border-radius:8px;background:#333 center/cover;cursor:pointer;border:2px solid #fff3}
#kvp .gal{display:grid;grid-template-columns:1fr 1fr 1fr;gap:2px;padding:2px;overflow-y:auto;flex:1;align-content:start;background:#fff}
#kvp .gal div{aspect-ratio:1;background:#ddd center/cover;cursor:pointer}
#kvp .photo{flex:1;background:#000 center/contain no-repeat}
#kvp .sig{display:inline-flex;align-items:flex-end;gap:1.5px;height:9px;vertical-align:-1px;margin-right:2px}#kvp .sig i{width:3px;background:currentColor;border-radius:1px}
#kvp .sig i:nth-child(1){height:3px}#kvp .sig i:nth-child(2){height:5px}#kvp .sig i:nth-child(3){height:7px}#kvp .sig i:nth-child(4){height:9px;opacity:.35}
#kvp .net5{font-size:10px;font-weight:700;margin-right:5px}
#kvp .cmode{position:absolute;top:8px;left:8px;right:8px;display:flex;justify-content:space-between;z-index:2}
#kvp .cmode span{background:#0008;color:#fff;font:600 11px Arial;padding:5px 9px;border-radius:12px;cursor:pointer}
#kvp .cmode span.on{background:#ffd60a;color:#000}
#kvp .vf.land canvas{object-fit:contain}
#kvp .msg img{display:block;max-width:150px;max-height:170px;border-radius:12px;cursor:pointer}#kvp .msg.pic{padding:3px;background:none!important}
#kvp .send .pic{background:#e5e5ea;color:#111;font-size:13px}
#kvp .mystat{display:flex;align-items:center;gap:6px;padding:8px 12px;border-bottom:1px solid #0000000f;font-size:12px;color:#555}
#kvp .mystat input{flex:1;min-width:0;border:1px solid #ccc;border-radius:10px;padding:4px 8px;font-size:12px;color:#111;background:#fff;outline:none}
#kvp .pickhint{padding:6px 10px;font-size:11px;color:#0a84ff;background:#eef5ff;text-align:center}
#kvp .pbar{display:grid;grid-template-columns:repeat(6,1fr);padding:9px 4px 17px;background:#f8f8fa;border-top:1px solid #0001}   /* Kevin 1.15: knappar med ikon och text i stället för en textrad */
#kvp .pbar>*{display:flex;flex-direction:column;align-items:center;gap:4px;color:#0a84ff;font-size:9px;line-height:1;white-space:nowrap;cursor:pointer;text-decoration:none}
#kvp .pbar>[hidden]{display:none}#kvp .pbar i{width:30px;height:30px;border-radius:50%;background:#e4effc;display:grid;place-items:center}
#kvp .pbar svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#kvp .pbar .on i{background:#0a84ff;color:#fff}#kvp .pbar .del{color:#ff3b30}#kvp .pbar .del i{background:#ffe5e3}
#kvp .setlist{padding-bottom:18px}#kvp .sh{padding:12px 14px 4px;font-size:10.5px;font-weight:600;color:#777}
#kvp .srow{display:flex;align-items:center;gap:9px;padding:9px 12px;background:#fff;border-bottom:1px solid #0000000f;font-size:12.5px;color:#111}
#kvp .srow[data-s]{cursor:pointer}#kvp .srow .v{margin-left:auto;color:#0a84ff;font-size:12px;white-space:nowrap}#kvp .srow.red{color:#ff3b30}
#kvp .srow .pv{width:34px;height:34px;border-radius:9px;background:#d5d8de center/cover;flex:none}#kvp .srow .pv.rund{border-radius:50%}
#kvp .sw2{margin-left:auto;width:40px;height:24px;border-radius:12px;background:#d1d1d6;position:relative;flex:none}#kvp .sw2:after{content:'';position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0004;transition:left .15s}
#kvp .sw2.on{background:#34c759}#kvp .sw2.on:after{left:18px}#kvp .srow input[type=range]{flex:1;min-width:0;margin:0;touch-action:auto;accent-color:#0a84ff}
#kvp .srow input[type=text]{flex:1;min-width:0;border:1px solid #ccc;border-radius:10px;padding:5px 8px;font-size:12px;color:#111;background:#fff;outline:none}#kvp .snote{padding:6px 14px;font-size:10.5px;line-height:1.35;color:#777}
#kvp .hb{position:absolute;bottom:5px;left:50%;transform:translateX(-50%);width:84px;height:4px;border-radius:2px;background:#fff9;z-index:6;cursor:pointer}
#kvp .hb::before{content:'';position:absolute;inset:-9px -26px -6px}
#kvp .hb.dark{background:#0007}
#kvp .cardbox{display:flex;flex-direction:column;align-items:center;padding:22px 14px;gap:4px;background:#f2f2f7;flex:1}
#kvp .big2{width:72px;height:72px;font-size:30px}
#kvp .nm2{font-size:19px;font-weight:600;margin-top:6px}
#kvp .sub2{font-size:12px;color:#777;margin-bottom:14px}
#kvp .acts{display:flex;gap:10px}
#kvp .acts div{background:#fff;border-radius:10px;padding:8px 10px;font-size:11px;color:#0a84ff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:58px}
#kvp .acts div b{font-size:18px}
#kvp .brostat{display:flex;align-items:center;gap:9px;padding:8px 12px;background:#fff;border-bottom:1px solid #0000000f}
#kvp .brostat .n{font-weight:600;font-size:13px}
#kvp .brostat .l{font-size:11px;color:#777}
#kvp .broacts{display:flex;flex-direction:column;gap:6px;padding:8px 10px 14px;background:#f8f8fa;border-top:1px solid #0001}
#kvp .broacts button{border:0;border-radius:12px;padding:9px;font-size:13px;font-weight:600;cursor:pointer;color:#fff;background:#0a84ff}
#kvp .broacts .bc{background:#ff3b30}
#kvp .mkl{display:flex;flex-direction:column;gap:6px;max-height:168px;overflow-y:auto}#kvp .mkl button{display:flex;align-items:center;gap:8px;text-align:left;padding:8px 10px}#kvp .mkl i{width:13px;height:13px;border-radius:50%;border:2px solid #fff;flex:none}#kvp .mkl small{margin-left:auto;font-size:11px;font-weight:500;opacity:.9}
#kvp .broacts .bk{background:#1c1c1e}
#kvp .broacts button:disabled{opacity:.45;cursor:default}

#kvp .mtop{padding:8px 12px;font-size:12px;background:#fff;border-bottom:1px solid #0000000f}#kvp .mtop b{color:#2b8a00}
#kvp .mnote{padding:6px 12px;font-size:11px;background:#fff7d6;color:#6b5400}
#kvp .mrow{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #0000000f;background:#fff}
#kvp .mico{width:38px;height:38px;border-radius:9px;display:grid;place-items:center;font-size:20px;flex:none;box-shadow:inset 0 0 0 1px #0002}
#kvp .minfo{flex:1;min-width:0}#kvp .minfo .n{font-size:11.5px;font-weight:600;line-height:1.2}
#kvp .dots{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}#kvp .dots i{width:11px;height:11px;border-radius:50%;cursor:pointer;box-shadow:0 0 0 1px #0003}
#kvp .dots i.on{box-shadow:0 0 0 2px #0a84ff}
#kvp .mrow button{border:0;border-radius:12px;padding:6px 8px;font-size:11px;font-weight:700;background:#0a84ff;color:#fff;cursor:pointer;flex:none}
#kvp .mrow button:disabled{background:#c7c7cc;cursor:default}
#kvp .jobblist .how{font-size:10.5px;color:#666;line-height:1.25;margin-top:2px}#kvp .jobblist .gives{font-size:10.5px;color:#1a7f37;font-weight:600;margin-top:2px}
/* William 0.160: achievements öppnas med ett tryck, ett i taget */
#kvp .ach{flex-wrap:wrap;cursor:pointer;padding:10px}#kvp .ach .n{font-size:13px}#kvp .ach .s{font-size:11px;color:#777;margin-top:2px}
#kvp .ach .pil{flex:none;color:#9a9aa2;font-size:15px;transition:transform .15s}#kvp .ach.on .pil{transform:rotate(90deg)}#kvp .ach.on{background:#f3f6ff}
#kvp .ach .mer{flex:0 0 100%;display:none;font-size:12.5px;line-height:1.4;color:#222;padding:2px 2px 4px}#kvp .ach.on .mer{display:block}#kvp .ach .mer b{display:block;font-size:11px;color:#6b6b73;margin-top:4px}
#kvp .achdel{padding:10px 12px 4px;font-size:11px;font-weight:700;color:#6b6b73;text-transform:uppercase;letter-spacing:.4px}#kvp .achbar{height:8px;border-radius:4px;background:#0000001a;margin-top:6px;overflow:hidden}#kvp .achbar i{display:block;height:100%;background:#34c759}
#kvp .ach.ok .n{color:#1a7f37}
#kvp .mrow .lk{font-size:10px;color:#888;margin-top:3px}#kvp .mrow.locked{opacity:.75}
#kvp .mfoot{padding:10px 12px 18px;font-size:10px;color:#888;text-align:center}
#kvp.lightbar .bar{color:#111}
#kvp .swlogo{width:100%;height:100%;border-radius:inherit;display:grid;place-items:center;background:#fff}#kvp .swlogo svg{width:72%;height:72%}
#kvp .sw{background:#fff;color:#1d1230;flex:1;display:flex;flex-direction:column;overflow-y:auto;padding:12px 14px 22px;gap:8px}
#kvp .sw .top{display:flex;align-items:center;gap:8px;font-weight:700;font-size:17px}#kvp .sw .top i{width:30px;height:30px;display:block}
#kvp .sw .sal{margin-left:auto;font-size:12px;font-weight:600;color:#6b6078}
#kvp .sw label{font-size:11px;font-weight:600;color:#6b6078;margin-bottom:-4px}
#kvp .sw>*{flex:none}#kvp .sw .ppl{display:flex;overflow-y:hidden;gap:10px;overflow-x:auto;padding:3px 2px 5px}
#kvp .sw .ppl>div{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10px;cursor:pointer;width:50px;flex:none;text-align:center}
#kvp .sw .ppl span{max-width:50px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#kvp .sw .ppl .on .av{box-shadow:0 0 0 3px #fff,0 0 0 5px #6d2e9e}
#kvp .sw .amt{display:flex;align-items:baseline;justify-content:center;gap:5px;border-bottom:2px solid #e6e0ee;font-size:15px;color:#6b6078}
#kvp .sw input{border:0;outline:none;background:none;color:#1d1230;font-family:inherit;min-width:0}
#kvp .sw .amt input{width:118px;font-size:36px;font-weight:700;text-align:right}
#kvp .sw .txt{border-radius:12px;background:#f4f1f8;padding:9px 12px;font-size:13px}
#kvp .sw .go,#kvp .swk button{text-transform:none;letter-spacing:0}
#kvp .swk svg path{stroke-width:3.5px}#kvp .swk.vantar svg path{stroke-width:6px}
#kvp .sw .go{border:0;border-radius:24px;padding:12px;font-size:15px;font-weight:700;color:#fff;background:#6d2e9e;cursor:pointer;margin-top:4px;flex:none}
#kvp .sw .go:disabled{background:#cfc3dc;cursor:default}
#kvp .sw .err{font-size:11px;color:#c22b2b;min-height:13px;text-align:center}
#kvp .sw .h{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #0000000f;font-size:12px}
#kvp .sw .h small{display:block;color:#888;font-size:10px}#kvp .sw .h b{margin-left:auto;white-space:nowrap}#kvp .sw .h .in{color:#1f9d55}
#kvp .swk{flex:1;background:#fff;color:#1d1230;display:flex;flex-direction:column;align-items:center;padding:34px 16px 24px;gap:5px;text-align:center}
#kvp .swk .ring{width:84px;height:84px;margin-bottom:8px}#kvp .swk .ring svg{width:100%;height:100%}
#kvp .swk.vantar .ring svg{animation:swsnurr 1s linear infinite}#kvp .swk.klar .ring{animation:swpop .45s cubic-bezier(.3,1.7,.5,1)}
@keyframes swsnurr{to{transform:rotate(360deg)}}@keyframes swpop{from{transform:scale(.3)}}
#kvp .swk .st{font-size:17px;font-weight:700}#kvp .swk .kr{font-size:34px;font-weight:700}#kvp .swk .wh{font-size:14px}
#kvp .swk .ms{font-size:12px;color:#6b6078;word-break:break-word}#kvp .swk .ti{font-size:11px;color:#888}
#kvp .swk button{margin-top:auto;width:100%;border:0;border-radius:24px;padding:12px;font-size:14px;font-weight:700;background:#f4f1f8;color:#6d2e9e;cursor:pointer}
${KALCSS}
#kvp .light{padding-top:30px}
#kvp .light .head{background:#f8f8fa}
`
 document.head.appendChild(st)
 const el=document.createElement('div');el.id='kvp';el.hidden=true
 el.innerHTML=`<div class="banner"><b></b><span></span></div><div class="tip"><span class="t0">Telefon (P)</span><span class="t1">▾ Stäng mobilen (P)</span></div><div class="body"><div class="scr">
 <div class="notch"></div><div class="bar"><span class="tm">12:00</span><span><span class="sig"><i></i><i></i><i></i><i></i></span><span class="net5">5G</span><span class="bat"></span></span></div>
 <div class="peek" title="Telefon (P)"></div>
 <div class="page home on" data-p="home"><div class="clock">12:00</div><div class="date"></div>
  <div class="sidor"><div class="grid">
   <div class="app" data-go="contacts"><div class="ico" style="background:linear-gradient(#b8bcc4,#8e939c)">👤</div>Kontakter</div>
   <div class="app" data-go="kal"><div class="ico kalico"><span></span></div>Kalender</div>
   <div class="app" data-go="shop"><div class="ico" style="background:linear-gradient(#d6ff36,#7fae12)">🛍️</div>Merch</div>
  <div class="app" data-go="swish"><div class="ico"><div class="swlogo">${SWLOGO}</div></div>Swish<div class="badge" data-b="swish"></div></div>
   <div class="app" data-go="mail"${globalThis.KVBOTPAUS?' style="display:none"':''}><div class="ico" style="background:linear-gradient(#6ac8ff,#1b6fd8)">✉️</div>Mailkorg<div class="badge" data-b="mail"></div></div>
   ${HEMNET?'<div class="app" data-go="hemnet"><div class="ico" style="background:linear-gradient(#4fc27a,#1f7a3d)">🏠</div>Hemnet</div>':''}
   <div class="app" data-go="jobb"><div class="ico" style="background:linear-gradient(#5b8def,#2a4fb0)">💼</div>Jobb</div>
   <div class="app" data-go="ach"><div class="ico" style="background:linear-gradient(#ffd34a,#e08a00)">🏆</div>Achievements</div>
   <div class="app" data-go="stats"><div class="ico" style="background:linear-gradient(#ff5a4a,#b3121b);font:900 17px Arial;color:#fff">♥</div>Stats</div>
   <div class="app" data-go="ft"><div class="ico" style="background:linear-gradient(#5df07a,#1fb141)">📹</div>FaceTime</div>
   </div><div class="grid">
   <div class="app" data-go="grupp"><div class="ico" style="background:linear-gradient(#4a90e8,#1552ad)">👥</div>Gruppen<div class="badge" data-b="grupp"></div></div><div class="app" data-go="fisk"><div class="ico" style="background:linear-gradient(#4fc3ff,#0e5a86)">🐟</div>Fiskopedia</div>
   <div class="app" data-go="vader"><div class="ico" style="background:linear-gradient(#5ab8ff,#2a6cd6)">⛅</div>Väder</div>
   <div class="app" data-go="set"><div class="ico" style="background:linear-gradient(#a3a7af,#5f636b)">⚙️</div>Inställningar</div>
  </div></div>
  <div class="prickar"></div>
  <div class="dock">
   <div class="app" data-go="ring"><div class="ico" style="background:#34c759">📞</div>Ring<div class="badge" data-b="ring"></div></div>
   <div class="app" data-go="sms"><div class="ico" style="background:#30d158">💬</div>Meddelanden<div class="badge" data-b="sms"></div></div>
   <div class="app" data-go="cam"><div class="ico" style="background:#8e8e93">📷</div>Kamera</div>
  </div></div>
 <div class="page light" data-p="ring"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Ring</span></div><div class="list"></div></div>
 <div class="page light" data-p="ft"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">FaceTime</span></div><div class="list"></div></div>
 <div class="page light" data-p="sms"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Meddelanden</span></div><div class="list"></div></div>
 <div class="page light" data-p="chat"><div class="head"><span class="back" data-go="sms">‹ Tillbaka</span><span class="t"></span></div>
  <div class="msgs"></div><div class="send"><input maxlength="300" placeholder="Meddelande"><button title="Skicka">↑</button><button class="pic" title="Skicka en bild">📷</button></div></div>

 <div class="page light" data-p="contacts"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Kontakter</span></div><div class="list"></div></div>
 <div class="page light" data-p="card"><div class="head"><span class="back" data-go="contacts">‹ Kontakter</span><span class="t"></span></div>
  <div class="cardbox"><div class="av big2"></div><div class="nm2"></div><div class="sub2"></div><div class="acts"></div></div></div>
 <div class="page light" data-p="bro"><div class="head"><span class="back" data-go="contacts">‹ Kontakter</span><span class="t">Tim</span></div>
  <div class="brostat"><div class="av" style="background:#c9341a">🌉</div><div><div class="n">Tim</div><div class="l bs">Brovakt · Kvicksundsbron</div></div></div>
  <div class="msgs bromsgs"></div>
  <div class="broacts"><button class="bo">När öppnar bron?</button></div></div>
 <div class="page light" data-p="mek"><div class="head"><span class="back" data-go="contacts">‹ Kontakter</span><span class="t">Micke</span></div>
  <div class="brostat"><div class="av" style="background:#e08a1e">🔧</div><div><div class="n">Micke</div><div class="l ms">Mekaniker</div></div></div>
  <div class="msgs mekmsgs"></div>
  <div class="broacts"><div class="mkl"></div><button class="mg">Visa vägen till Kvickan Customs</button></div></div>
 <div class="page light" data-p="stats"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Mina stats</span></div><div class="list statlist"></div></div>
 <div class="page light" data-p="kal"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Kalender</span></div><div class="list kal"></div></div>
 <div class="page light" data-p="vader"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Väder</span></div><div class="list vaderlist"></div></div>
 <div class="page light" data-p="set"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Inställningar</span></div><div class="list setlist"></div><input class="fil" type="file" accept="image/*" hidden></div>
 <div class="page light" data-p="mail"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Mailkorg</span></div><div class="list maillist"></div></div>
 <div class="page light" data-p="grupp"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Gruppen</span></div><div class="list grupplist"></div></div> <div class="page light" data-p="hemnet"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Hemnet</span></div><div class="list hemnetlist"></div></div>
 <div class="page light" data-p="jobb"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Jobb</span></div><div class="list jobblist"></div></div>
 <div class="page light" data-p="ach"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Achievements</span></div><div class="list achlist"></div></div>
 <div class="page light" data-p="fisk"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Fiskopedia</span></div><div class="list pedia"></div></div>
 <div class="page light" data-p="shop"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Kvicksund Merch</span></div><div class="list shoplist"></div></div>
 <div class="page light" data-p="swish"><div class="head"><span class="back" data-go="home">‹ Hem</span><span class="t">Swish</span></div><div class="sw">
  <div class="top"><i>${SWLOGO}</i>Swisha<span class="sal"></span></div>
  <label>Till</label><div class="ppl"></div><label>Belopp</label><div class="amt"><input class="kr" inputmode="numeric" maxlength="6" placeholder="0" aria-label="Belopp">kr</div>
  <input class="txt" maxlength="50" placeholder="Meddelande" aria-label="Meddelande"><button class="go">Swisha</button><div class="err"></div><label>Historik</label><div class="hist"></div></div></div>
<div class="page light" data-p="swkv"><div class="swk"><div class="ring"></div><div class="st"></div><div class="kr"></div><div class="wh"></div><div class="ms"></div><div class="ti"></div><button>Klar</button></div></div>
<div class="page call" data-p="call"><video class="fv" playsinline muted autoplay></video><canvas class="fme" width="240" height="320"></canvas><div class="av big"></div><div class="nm"></div><div class="cs"></div><div class="btns"></div></div>
 <div class="page cam" data-p="cam"><div class="vf"><canvas width="360" height="640"></canvas><div class="flash"></div><div class="cmode"><span data-c="self">🤳 Selfie</span><span data-c="land">▭ Liggande</span></div></div>
  <div class="camb"><div class="thumb" title="Bilder"></div><div class="shut" title="Ta bild"></div><span class="back" data-go="home" style="color:#ffd60a">Klar</span></div></div>
 <div class="page light" data-p="gal"><div class="head"><span class="back galb">‹ Kamera</span><span class="t">Bilder</span></div><div class="pickhint" hidden>Välj en bild att skicka</div><div class="gal"></div></div>
 <div class="page light" data-p="photo"><div class="head"><span class="back phb">‹ Bilder</span><span class="t">Bild</span></div><div class="photo"></div>
  <div class="pbar"><a class="dl" download="kvicksund-drift.jpg"><i><svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/></svg></i>Spara</a><span class="sendp"><i><svg viewBox="0 0 24 24"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg></i>Skicka</span><span class="grp"><i><svg viewBox="0 0 24 24"><path d="M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c.6-4 3-5.500 6.500-5.500s5.900 1.500 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 6.300M18 14.800c2 .7 3.200 2.300 3.500 5.200"/></svg></i>Gruppen</span><span class="prof"><i><svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-5.5 8-5.5s7 1.5 8 5.5"/></svg></i>Profilbild</span><span class="wall"><i><svg viewBox="0 0 24 24"><path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4"/></svg></i>Bakgrund</span><span class="del"><i><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg></i>Ta bort</span><span class="keep" hidden><i><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></i>Behåll</span></div></div>
 <div class="hb" title="Hem"></div>
 </div></div>`
 document.body.appendChild(el)
 const q=s=>el.querySelector(s),qa=s=>[...el.querySelectorAll(s)]
 // klick och tangenter på telefonen ska inte styra spelet (pekarlås, paus, kamera, körning)
 for(const ev of ['pointerdown','mousedown','click','wheel','touchstart'])el.addEventListener(ev,e=>e.stopPropagation(),{passive:ev==='wheel'||ev==='touchstart'})
 const input=q('.send input')
 for(const ev of ['keydown','keyup','keypress'])input.addEventListener(ev,e=>{
  e.stopPropagation()
  if(ev==='keydown'&&e.key==='Enter'){e.preventDefault();sendMsg()}
  if(ev==='keydown'&&e.key==='Escape'){input.blur()}
 })
 let isOpen=false,page='home',chat=null,callS=null,photos=[],photoI=-1
 // Kevin 1.11: bilderna sparas i webbläsaren (kvd.foton) och finns kvar efter omladdning. Max 24, äldsta försvinner först.
 // Kevin 1.15: bilderna är privata. De skickas bara när man själv väljer det. Är spelet öppet i flera flikar i samma webbläsare
 // (två spelare på samma dator) får varje flik en egen telefon: den första använder kvd.foton, nästa kvd.foton.2 och så vidare.
 let telNr=1
 const K=k=>'kvd.'+k+(telNr>1?'.'+telNr:''),mine=k=>{try{return localStorage.getItem(K(k))||''}catch(e){return ''}}
 const keep=(k,v)=>{try{if(v)localStorage.setItem(K(k),v);else localStorage.removeItem(K(k));return true}catch(e){return false}}
 function loadMine(){
  photos=[];try{const v=JSON.parse(mine('foton')||'[]');if(Array.isArray(v))photos=v.filter(u=>typeof u==='string'&&u.startsWith('data:image/')).slice(0,24)}catch(e){}
  myStatus=mine('status').slice(0,40);myAv=mine('profil');setWall(mine('bakgrund'));q('.thumb').style.backgroundImage=photos[0]?`url(${photos[0]})`:''
 }
 function claim(n){navigator.locks.request('kvd-telefon-'+n,{ifAvailable:true},l=>{if(!l){if(n<8)claim(n+1);return};telNr=n;loadMine();return new Promise(()=>{})}).catch(()=>loadMine())}
 function savePhotos(){for(let n=0;n<30;n++){if(keep('foton',JSON.stringify(photos))||!photos.length)return;photos.pop()}}
 const addPhoto=u=>{photos.unshift(u);if(photos.length>24)photos.pop();savePhotos();q('.thumb').style.backgroundImage=`url(${u})`}
 let pickFor=null,photoExt=null,photoBack='gal'   // väljer bakgrund/profilbild från Inställningar, tittar på en bild från chatten
 let camSelf=false,camLand=false,galPick=null,sendPick=null
 const statuses=new Map()   // Kevin 1.11: andras egna status-text (id -> text)
 let myStatus=''
 const statusOf=id=>statuses.get(id)||'I rummet'
 // Kevin 1.11: profilbilder. Man väljer en egen bild (kvd.profil, 96 px), den skickas i bitar som bilderna i chatten (k 'avt').
 const avatars=new Map();let myAv=''
 const avBg=(id,col)=>{const u=id===X()?.me?myAv:avatars.get(id);return u?`background:${col} url(${u}) center/cover;color:transparent`:'background:'+col}
 const chats=new Map()   // id ('*' = alla i rummet) -> {name,msgs:[{me,text,ts,name,ok}],unread}
 const colors=['#ff9500','#5856d6','#ff2d55','#34c759','#007aff','#af52de','#ff3b30','#30b0c7']
 const colorOf=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))|0;return colors[Math.abs(h)%colors.length]}
 const initial=n=>(String(n||'?').trim()[0]||'?').toUpperCase()
 const hhmm=t=>klocka(speltid(t))   // Kevin 0.213: spelets tid, samma som klockan högst upp
 function chatOf(id,name){let c=chats.get(id);if(!c){c={name:id==='*'?'Alla i rummet':name||'Spelare',msgs:[],unread:0};chats.set(id,c)}if(name&&id!=='*')c.name=name;return c}
 // ---- öppna/stänga
 function setOpen(on){
  if(on===isOpen)return
  isOpen=on;el.classList.toggle('open',on)
  if(on){try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}   // spelet ser att telefonen är uppe och pausar inte
  else{input.blur();swKr.blur();swTxt.blur();if(page==='cam')go('home')}
 }
 function go(p){
  page=p;for(const pg of qa('.page'))pg.classList.toggle('on',pg.dataset.p===p)
  const light=['ring','ft','sms','chat','gal','photo','contacts','card','bro','shop','swish','swkv','stats','ach','fisk','vader','set','jobb','mek','mail','hemnet','grupp','kal'].includes(p)
  q('.hb').classList.toggle('dark',light);el.classList.toggle('lightbar',light)
  if(p==='home'||p==='cam')pickFor=galPick=sendPick=photoExt=null   // avbrutet val
  if(p==='set')drawSet()
  if(p==='mail')globalThis.KVMAIL?.draw(q('.maillist'))   // Oskar 0.177: Mailkorg (boter.js)
 if(p==='grupp')globalThis.KVGRUPP?.draw(q('.grupplist'));if(p==='hemnet')globalThis.KVHEMNET?.draw(q('.hemnetlist'))   // Oskar 0.184: husen (hus.js)
  if(p==='jobb')globalThis.KVJOBB?.draw(q('.jobblist'))   // Andersson 1.39: jobbappen (jobb.js)
  if(p==='ach')globalThis.KVACH?.draw(q('.achlist'))   // William 1.07
  if(p==='fisk')globalThis.KVFISKE?.pedia(q('.pedia'))   // William 0.180
  if(p==='kal')kalender.oppna(q('.kal'),stallFor())   // Kevin 0.213: kalendern (kalender.js)
  if(p==='vader')globalThis.KVVADER?.draw(q('.vaderlist'))   // Kevin 1.11: väder-appen (vader.js)
  if(p==='shop')globalThis.KVSHOP?.draw(q('.shoplist'))   // Isak 0.58: merch-shoppen (MERCH i game.js)
  if(p==='ring'||p==='sms'||p==='ft')lists()
  if(p==='swish'){swNew=0;swDraw(true)}
  if(p==='chat')drawChat(true)
  if(p==='gal')drawGal()
  if(p==='cam')camLoop()
  if(p==='contacts')contacts()
  if(p==='bro')broDraw()
  if(p==='mek')mekDraw()
  if(p==='stats')statsDraw()
 }
 // William 0.94: stats-appen. Visar grundvärdena; att uppgradera dem kommer senare.
 function statsDraw(){
  const S=globalThis.KVstats?.(),box=q('.statlist');if(!S||!box)return
  const bar=(v,max,c)=>`<div style="height:7px;border-radius:4px;background:#0000001a;margin-top:4px"><div style="height:100%;width:${Math.max(0,Math.min(100,v/max*100)).toFixed(0)}%;background:${c};border-radius:4px"></div></div>`
  const row=(ico,bg,n,val,extra='')=>`<div class="row" style="cursor:default"><div class="av" style="background:${bg}">${ico}</div><div style="flex:1"><div class="n">${n} <span style="float:right;font-weight:700">${val}</span></div>${extra}</div></div>`
  box.innerHTML=row('★','#6b5bd6','Level',S.lv)
   +row('🏁','#c8231a','Racinglevel',KVRLEVEL.lv+' / '+KVRLEVEL.max,bar(KVRLEVEL.lv,KVRLEVEL.max,'#ff6a3a')+'<div class="l" style="white-space:normal;max-width:none">Låser upp motordelar och några bilar. Racen kommer senare</div>')
   +row('♥','#d93b30','Hälsa (HP)',S.hp+' / '+S.hpMax,bar(S.hp,S.hpMax,'#5be36b')+'<div class="l" style="white-space:normal;max-width:none">100 från början, +1 för varje level</div>')
   +row('⚡','#1e88d6','Stamina',S.st+' / '+S.stMax,bar(S.st,S.stMax,'#4fc3ff')+`<div class="l" style="white-space:normal;max-width:none">100 från början, +1 för varje level. Räcker till ${S.sprint} s sprint</div>`)
   +row('👊','#e07b20','Styrka',S.dmg+' skada per slag','<div class="l" style="white-space:normal;max-width:none">5 från början, blir högre när du tränar på gymmet</div>')
   +row('👟','#2a9d5c','Snabbhet',S.speed+' %')
   +row('🏋️','#444','Gym',S.reps+' reps','<div class="l" style="white-space:normal;max-width:none">Hela karaktären ser du på Azitas</div>')
 }
 let statT=0
 q('.peek').onclick=()=>setOpen(!isOpen)
 // William 0.160: hemknappen går alltid hem och stänger aldrig mobilen. Mobilen stängs med P, Esc eller knappen ovanför den.
 q('.hb').onclick=()=>go('home')
 q('.tip').onclick=()=>setOpen(!isOpen)
 for(const b of qa('[data-go]'))b.addEventListener('click',()=>go(b.dataset.go))
 // Kevin 0.152: bläddra mellan sidorna med appar: dra med musen eller fingret, snurra på mushjulet eller tryck på prickarna
 {const S=q('.sidor'),D=q('.prickar'),n=S.children.length;let drag=null,flytt=false,hjulT=0
  const sida=()=>Math.round(S.scrollLeft/Math.max(1,S.clientWidth)),till=i=>S.scrollTo({left:Math.max(0,Math.min(n-1,i))*S.clientWidth,behavior:'smooth'})
  D.innerHTML='<i></i>'.repeat(n);const mark=()=>[...D.children].forEach((p,i)=>p.classList.toggle('on',i===sida()));mark();S.addEventListener('scroll',mark)
  ;[...D.children].forEach((p,i)=>p.onclick=()=>till(i))
  S.addEventListener('pointerdown',e=>{flytt=false;if(e.pointerType==='mouse'&&!e.button)drag={x:e.clientX,s:S.scrollLeft,p:sida()}})
  addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;if(Math.abs(d)>6){flytt=true;S.classList.add('drar')}if(flytt)S.scrollLeft=drag.s-d})
  const slapp=e=>{if(!drag)return;const d=e.clientX-drag.x,p=drag.p;drag=null;if(!flytt)return;till(p+(d<-30?1:d>30?-1:0));setTimeout(()=>S.classList.remove('drar'),350)}
  addEventListener('pointerup',slapp);addEventListener('pointercancel',slapp)
  S.addEventListener('click',e=>{if(flytt){flytt=false;e.stopPropagation();e.preventDefault()}},true)
  S.addEventListener('dragstart',e=>e.preventDefault())
  S.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(d)<4||performance.now()<hjulT)return;hjulT=performance.now()+350;till(sida()+Math.sign(d))},{passive:false})}
 addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT')return
  if(e.code==='KeyP'&&!e.repeat&&!home&&$('overlay').hidden){setOpen(!isOpen);return}
  if(e.code==='Escape'&&isOpen){e.stopImmediatePropagation();e.preventDefault();setOpen(false)}
 },true)
 // ---- listor: kontakter (Ring) och konversationer (Meddelanden)
 function lists(){
  const x=X(),people=x&&x.me?x.list:[]
  for(const p of people)chatOf(p.id,p.name)
  const ring=q('[data-p="ring"] .list'),sms=q('[data-p="sms"] .list'),ft=q('[data-p="ft"] .list')
  const none='<div class="empty">Ingen att '+'%s'+' än.<br>Starta <b>Spela tillsammans</b> på startskärmen och bjud in dina kompisar med rumskoden.</div>'
  ring.innerHTML=ft.innerHTML=people.length?'':none.replace('%s','ringa')
  {const r=document.createElement('div');r.className='row';r.innerHTML='<div class="av" style="background:#e08a1e">🔧</div><div><div class="n">Micke</div><div class="l">Mekaniker · kör fram din bil</div></div><div class="dot show" style="background:#34c759"></div>';r.onclick=()=>go('mek');ring.prepend(r)}   // William 0.154
  for(const p of people){
   const r=document.createElement('div');r.className='row'
   r.innerHTML=`<div class="av" style="${avBg(p.id,colorOf(p.id))}">${esc(initial(p.name))}</div><div><div class="n">${esc(p.name)}</div><div class="l">${esc(statusOf(p.id))}</div></div><div class="dot show" style="background:#34c759"></div>`
   r.onclick=()=>startCall(p.id,p.name);ring.appendChild(r)
   const f=r.cloneNode(true);f.querySelector('.dot').insertAdjacentHTML('beforebegin','<div class="fcam">📹</div>');f.onclick=()=>startCall(p.id,p.name,true);ft.appendChild(f)
  }
  sms.innerHTML=x&&x.me?'':none.replace('%s','skriva till')
  if(!(x&&x.me))return
  const ids=['*',...people.map(p=>p.id)]
  for(const [id,c] of chats)if(!ids.includes(id)&&c.msgs.length)ids.push(id)
  ids.sort((a,b)=>(chats.get(b)?.msgs.at(-1)?.ts||0)-(chats.get(a)?.msgs.at(-1)?.ts||0))
  for(const id of ids){
   const c=chatOf(id),last=c.msgs.at(-1),r=document.createElement('div');r.className='row'
   r.innerHTML=`<div class="av" style="${id==='*'?'background:#8e8e93':avBg(id,colorOf(id))}">${id==='*'?'👥':esc(initial(c.name))}</div><div><div class="n">${esc(c.name)}</div><div class="l">${last?esc((last.me?'Du: ':id==='*'?last.name+': ':'')+last.text):'Inga meddelanden än'}</div></div><div class="dot ${c.unread?'show':''}"></div>`
   r.onclick=()=>{chat=id;go('chat');if(sendPick){const u=sendPick;sendPick=null;sendPic(id,u)}};sms.appendChild(r)
  }
 }
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 // ---- chatten
 function drawChat(focus){
  const c=chatOf(chat);c.unread=0;badges()
  q('[data-p="chat"] .t').textContent=c.name
  const box=q('.msgs');box.innerHTML='';let lastT=0,lastWho=null
  if(!c.msgs.length)box.innerHTML='<div class="when">Skriv något till '+esc(c.name)+'</div>'
  for(const m of c.msgs){
   if(m.ts-lastT>5*60e3){const w=document.createElement('div');w.className='when';w.textContent=hhmm(m.ts);box.appendChild(w);lastWho=null}
   lastT=m.ts
   if(chat==='*'&&!m.me&&lastWho!==m.name){const w=document.createElement('div');w.className='who';w.textContent=m.name;box.appendChild(w)}
   lastWho=m.me?null:m.name
   const b=document.createElement('div');b.className='msg '+(m.me?'me':'them')+(m.img?' pic':'');if(m.img){const im=document.createElement('img');im.src=m.img;im.onclick=()=>{photoExt=m.img;photoBack='chat';showPhoto()};b.appendChild(im)}else b.textContent=m.text;box.appendChild(b)
  }
  const mine=c.msgs.filter(m=>m.me).at(-1)
  if(mine&&chat!=='*'&&mine===c.msgs.at(-1)){const s=document.createElement('div');s.className='stat';s.textContent=mine.ok?'Levererat':'Skickas …';box.appendChild(s)}
  box.scrollTop=box.scrollHeight
  q('.send button').disabled=!X()?.me
  if(focus)setTimeout(()=>input.focus(),60)
 }
 function sendMsg(){
  if(chat==='hampus'){const t=input.value.trim();if(t){chatOf(chat).msgs.push({me:true,text:t,ts:Date.now(),ok:true});input.value='';drawChat(false);if(globalThis.KVCORAL?.kontakt)KVCORAL.svara()}return}   // Oskar 0.192
  const text=input.value.trim(),x=X();if(!text||!x||!x.me||chat==null)return
  const u=x.send(chat,'msg',text);if(!u)return
  chatOf(chat).msgs.push({me:true,text,ts:Date.now(),ok:chat==='*',u});input.value='';drawChat(false)
 }
 q('.send button').onclick=sendMsg

 // ---- kontakter: Brovakten finns alltid, sedan de andra i rummet
 function contacts(){
  const x=X(),people=x&&x.me?x.list:[],box=q('[data-p="contacts"] .list');box.innerHTML=''
  const row=(bg,ico,n,l,fn)=>{const r=document.createElement('div');r.className='row'
   r.innerHTML=`<div class="av" style="${bg.includes(':')?bg:'background:'+bg}">${ico}</div><div><div class="n">${esc(n)}</div><div class="l">${esc(l)}</div></div>`;r.onclick=fn;box.appendChild(r)}
  row('#e08a1e','🔧','Micke',globalThis.KVMEK?.status()||'Mekaniker',()=>go('mek'))
  row('#c9341a','🌉','Tim','Brovakt på Kvicksundsbron · vet när bron öppnar',()=>go('bro'))
  if(globalThis.KVCORAL?.kontakt)row('#e2543a','🎞️','Hampus Nemi','Stensjöpärlan · skickar bilder ibland',()=>{chatOf('hampus','Hampus Nemi');chat='hampus';go('chat')})   // Oskar 0.192
  for(const p of people)row(avBg(p.id,colorOf(p.id)),esc(initial(p.name)),p.name,statusOf(p.id),()=>card(p))
  {const d=document.createElement('div');d.className='mystat';d.innerHTML='Min status <input maxlength="40" placeholder="Vad gör du?">';const i=d.querySelector('input');i.value=myStatus
   i.onchange=()=>setStatus(i.value)
   i.onkeydown=e=>{if(e.key==='Enter')i.blur()};box.prepend(d)}
  if(!people.length){const e=document.createElement('div');e.className='empty';e.innerHTML='Dina kompisar dyker upp här när ni spelar tillsammans.';box.appendChild(e)}
 }
 function card(p){
  q('[data-p="card"] .t').textContent=p.name
  const av=q('.big2');av.style.cssText=avBg(p.id,colorOf(p.id));av.textContent=initial(p.name)
  q('.nm2').textContent=p.name;q('.sub2').textContent=statusOf(p.id)
  const acts=q('.acts');acts.innerHTML=''
  const act=(ico,t,fn)=>{const d=document.createElement('div');d.innerHTML=`<b>${ico}</b>${t}`;d.onclick=fn;acts.appendChild(d)}
  act('💬','Meddelande',()=>{chat=p.id;chatOf(p.id,p.name);go('chat')})
  act('📞','Ring',()=>startCall(p.id,p.name))
  act('📹','FaceTime',()=>startCall(p.id,p.name,true))
  act('💸','Swisha',()=>{swTo=p.id;go('swish')})
  go('card')
 }
 // ---- Swish (Kevin 0.65): skicka pengar till en spelare i rummet. Pengarna dras direkt, mottagaren svarar 'swok' när de
 // har kommit fram. Kommer inget svar inom 9 s får man tillbaka dem (och kommer svaret senare dras de igen).
 let swTo=null,swNew=0,swSig='',swShown=null
 const swHist=(()=>{try{const h=JSON.parse(localStorage.getItem('kvd.swish'));return Array.isArray(h)?h.filter(e=>e&&typeof e.name==='string'&&Number.isFinite(e.kr)).slice(0,20):[]}catch{return []}})()
 const swWait=new Map(),swSave=()=>{try{localStorage.setItem('kvd.swish',JSON.stringify(swHist))}catch{}}
 const swKr=q('.sw .kr'),swTxt=q('.sw .txt'),swGo=q('.sw .go'),swErr=q('.sw .err')
 const swAdd=e=>{swHist.unshift(e);swHist.length=Math.min(20,swHist.length);swSave();return e}
 const swTime=t=>veckodag(speltid(t).dygn)+' '+hhmm(t)
 function swCheck(){
  const n=+swKr.value||0,cash=globalThis.KVCASH?.get()??0,x=X(),ok=x?.me&&x.list.some(p=>p.id===swTo)
  q('.sw .sal').textContent=cash+' kr';swErr.textContent=n>cash?'Du har bara '+cash+' kr':''
  swGo.disabled=!(ok&&n>=1&&n<=cash);swGo.textContent=n>=1?'Swisha '+n+' kr':'Swisha'
 }
 function swDraw(force){
  const x=X(),people=x&&x.me?x.list:[],sig=JSON.stringify([people,swTo,swHist.length,swHist[0]?.st,swHist[0]?.t])
  if(!people.some(p=>p.id===swTo))swTo=people.length===1?people[0].id:null
  swBadge();swCheck();if(!force&&sig===swSig)return;swSig=sig
  const box=q('.sw .ppl');box.innerHTML=people.length?'':'<span style="max-width:none;white-space:normal;font-size:12px;color:#888">Här syns dina kompisar när ni spelar tillsammans.</span>'
  for(const p of people){const d=document.createElement('div');d.className=p.id===swTo?'on':''
   d.innerHTML=`<div class="av" style="background:${colorOf(p.id)}">${esc(initial(p.name))}</div><span>${esc(p.name)}</span>`;d.onclick=()=>{swTo=p.id;swDraw(true)};box.appendChild(d)}
  const h=q('.sw .hist');h.innerHTML=swHist.length?'':'<div class="empty" style="padding:8px">Inga betalningar än</div>'
  for(const e of swHist){const d=document.createElement('div');d.className='h'
   d.innerHTML=`<div>${esc(e.name)}<small>${esc(e.st==='fel'?'Gick inte fram':e.st==='vantar'?'Skickas …':swTime(e.t))}${e.text?' · '+esc(e.text):''}</small></div><b class="${e.in?'in':''}">${e.in?'+':'−'}${e.kr} kr</b>`;h.appendChild(d)}
 }
 function swBadge(){const b=q('[data-b="swish"]');b.textContent=swNew;b.classList.toggle('show',swNew>0)}
 function swReceipt(e){
  swShown=e;const k=q('.swk');k.className='swk '+(e.st||'klar')
  q('.swk .ring').innerHTML=e.st==='vantar'?SWLOGO:e.st==='fel'?'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#d64545"/><path d="M14 14l12 12M26 14L14 26" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#2fb36b"/><path d="M12 20.5l6 6L29 15" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  q('.swk .st').textContent=e.st==='vantar'?'Skickar …':e.st==='fel'?'Gick inte fram':e.in?'Du har fått pengar':'Betalt'
  q('.swk .kr').textContent=e.kr+' kr';q('.swk .wh').textContent=(e.in?'Från ':'Till ')+e.name
  q('.swk .ms').textContent=e.st==='fel'?'Pengarna är tillbaka på ditt konto':e.text||'';q('.swk .ti').textContent=swTime(e.t)
  if(page!=='swkv')go('swkv')
 }
 function swSend(){
  swCheck();if(swGo.disabled)return
  const x=X(),p=x.list.find(p=>p.id===swTo),kr=Math.floor(+swKr.value),text=swTxt.value.trim().slice(0,50)
  const nr=Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36)
  if(!p||!x.send(p.id,'swish',nr+' '+kr+' '+text))return
  KVCASH.add(-kr);swKr.value='';swTxt.value=''
  const e=swAdd({name:p.name,kr,text,t:Date.now(),st:'vantar'}),w={e,to:p.id}
  swWait.set(nr,w);w.tm=setTimeout(()=>{e.st='fel';KVCASH.add(kr);swSave();if(page==='swkv'&&swShown===e)swReceipt(e);else notify('Swish till '+e.name+' gick inte fram')},9000)
  swReceipt(e)
 }
 swGo.onclick=swSend
 q('.swk button').onclick=()=>go('swish')
 swKr.oninput=()=>{swKr.value=swKr.value.replace(/\D/g,'').replace(/^0+/,'');swCheck()}
 for(const i of [swKr,swTxt])for(const ev of ['keydown','keyup','keypress'])i.addEventListener(ev,e=>{
  e.stopPropagation();if(ev==='keydown'&&e.key==='Escape')i.blur()
  if(ev==='keydown'&&e.key==='Enter'){e.preventDefault();if(i===swKr)swTxt.focus();else swSend()}})
 function swGot(d){
  const x=X();if(!x?.me||d.to!==x.me)return
  if(d.k==='swok'){
   const w=swWait.get(d.text);if(!w||w.to!==d.from)return
   swWait.delete(d.text);clearTimeout(w.tm);if(w.e.st==='fel')KVCASH.add(-w.e.kr)
   w.e.st='klar';swSave();ping('swish');if(page==='swkv'&&swShown===w.e)swReceipt(w.e);return}
  const m=/^([a-z0-9]{4,20}) (\d{1,6}) ?(.{0,50})$/.exec(d.text);if(!m||+m[2]<1)return
  KVCASH.add(+m[2]);x.send(d.from,'swok',m[1])
  const e=swAdd({name:d.name,kr:+m[2],text:m[3],t:Date.now(),in:1,st:'klar'})
  globalThis.KVC?.wake();ping('swish')
  if(!(isOpen&&page==='swish')){swNew++;swBadge();banner('SWISH · nu',d.name+' har skickat '+e.kr+' kr till dig'+(e.text?': '+e.text:''),()=>{swNew=0;swBadge();swReceipt(e)})}
 }
 // ---- Brovakten: be honom öppna eller stänga Kvicksundsbron (samma som B; i ett rum frågar spelet värden)
 const broLog=[{me:false,text:'Hej! Det är Tim, brovakt på Kvicksundsbron. Bron öppnar en gång per dag, mitt på dagen, när det kommer en båt. Fråga mig om du undrar när.',ts:Date.now()}]
 function broState(){
  const KB=globalThis.KB;if(!KB)return 'Bron syns inte här'
  if(KB.stuck)return 'Bron har fastnat i öppet läge'
  if(KB.target&&KB.p>=1)return 'Bron är öppen'
  if(KB.target)return 'Bron öppnas …'
  if(KB.p>0)return 'Bron stängs …'
  return 'Bron är stängd'
 }
 let broSig=''
 function broDraw(force){
  const KB=globalThis.KB,st=broState(),sig=st+broLog.length
  if(!force&&sig===broSig)return;broSig=sig
  q('.bs').textContent='Kvicksundsbron · '+st
  const box=q('.bromsgs');box.innerHTML=''
  for(const m of broLog){const b=document.createElement('div');b.className='msg '+(m.me?'me':'them');b.textContent=m.text;box.appendChild(b)}
  box.scrollTop=box.scrollHeight
 }
 const broTid=()=>{const n=globalThis.KVS?.nasta?.();if(n==null)return '';const d=new Date(n*60000);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
 function askBro(){   // William 0.232: Tim öppnar inte på begäran längre, han berättar när nästa öppning är
  const KB=globalThis.KB;if(!KB)return
  broLog.push({me:true,text:'När öppnar bron nästa gång?',ts:Date.now()});broDraw(true)
  setTimeout(()=>{
   const reply=KB.stuck?'Just nu har den fastnat i öppet läge. Jag jobbar på det!':KB.target?'Den är uppe just nu. Nästa gång efter det blir '+broTid()+'.':'Nästa öppning är '+broTid()+'. Då kommer det en båt.'
   broLog.push({me:false,text:reply,ts:Date.now()});if(broLog.length>40)broLog.splice(1,2)
   if(isOpen&&page==='bro')broDraw(true);else{banner('TIM · nu','Tim: '+reply,()=>go('bro'));ping('msg')}
  },900+Math.random()*700)
 }
 // William 0.154: Micke, mekanikern (mekaniker.js)
 const mekLog=[{me:false,text:'Hej! Jag kör fram din personliga bil dit du är. Vill du ha en annan av dina bilar som personlig byter du här. Den personliga bilen står framme nästa gång du loggar in. Nya bilar köper du i Bilsalongen.',ts:Date.now()}]
 let mekSig='',mekByt=false   // mekByt: listan där man väljer personlig bil (William 0.253)
 function mekDraw(){const st=globalThis.KVMEK?.status()||'Mekaniker',G=globalThis.KVGARAGE,mina=G?.mina()||[],sig=st+mekByt+mekLog.length+G?.personlig+mina.map(q=>q.i+q.c);if(sig===mekSig)return;mekSig=sig
  q('.ms').textContent=st;{const l=q('.mkl'),nu=mina.find(c=>c.i===G.personlig)||mina[0],rad=(t,f,g,p)=>{const b=document.createElement('button');b.innerHTML=(f?'<i></i>':'')+t;if(f)b.firstChild.style.background=f;b.disabled=!!p;b.onclick=g;l.append(b)};l.innerHTML=''
   if(!mekByt){if(nu)rad('📞 Kör fram min '+nu.n+'<small>★ personlig</small>',nu.c,()=>mekRing(nu),globalThis.KVMEK?.pa);if(mina.length>1)rad('★ Byt personlig bil',null,()=>{mekByt=true;mekDraw()})}
   else{for(const c of mina.sort((a,b)=>(b.i===G.personlig)-(a.i===G.personlig)))rad(c.n+(c.i===G.personlig?'<small>★ nu</small>':''),c.c,()=>mekValj(c));rad('‹ Tillbaka',null,()=>{mekByt=false;mekDraw()})}}
  const box=q('.mekmsgs');box.innerHTML='';for(const m of mekLog){const b=document.createElement('div');b.className='msg '+(m.me?'me':'them');b.textContent=m.text;box.appendChild(b)}box.scrollTop=box.scrollHeight}
 setInterval(()=>{if(isOpen&&page==='mek')mekDraw()},500)
 const mekValj=c=>{mekByt=false;const samma=c.i===globalThis.KVGARAGE.personlig;globalThis.KVGARAGE.personligBil(c.i);mekLog.push({me:true,text:samma?'Jag behåller min '+c.n+'.':'Jag vill ha '+c.n+' som personlig bil.',ts:Date.now()},{me:false,text:samma?'Det blir bra!':'Fixat! '+c.n+' är din personliga bil nu. Ring när du vill ha den.',ts:Date.now()});ping('msg');mekDraw()}
 const mekRing=c=>{mekLog.push({me:true,text:'📞 Kan du köra fram min '+c.n+'?',ts:Date.now()});mekDraw()
  setTimeout(()=>{const t=globalThis.KVMEK.ring(c.i);mekLog.push({me:false,text:t,ts:Date.now()});if(mekLog.length>30)mekLog.splice(1,2)
   if(isOpen&&page==='mek')mekDraw();else banner('MICKE · nu','Micke: '+t,()=>go('mek'));ping('msg')},900)}
 q('.broacts .mg').onclick=()=>{globalThis.KVMEK.garage();globalThis.KVP?.close?.()}
 q('.broacts .bo').onclick=()=>askBro()
 // ---- notiser
 let bannerT=0,bannerGo=null
 function banner(title,text,goFn){
  if(goFn!==undefined&&!ljud('notiser')&&title!=='SAMTAL')return   // Kevin 1.15: notiser avstängda (svar på egna knapptryck visas ändå)
  const b=q('.banner');b.querySelector('b').textContent=title;b.querySelector('span').textContent=text
  b.classList.add('show');bannerGo=goFn;clearTimeout(bannerT);bannerT=setTimeout(()=>b.classList.remove('show'),5000)
 }
 q('.banner').onclick=()=>{q('.banner').classList.remove('show');setOpen(true);bannerGo?.()}
 function badges(){
  let n=0;for(const c of chats.values())n+=c.unread
  const b=q('[data-b="sms"]');b.textContent=n;b.classList.toggle('show',n>0)
 }
 let ac=null
 function ping(kind){
  if(globalThis.KVVOL&&!KVVOL.on()||!ljud('telljud'))return   // Kevin: ljudet avstängt = inga notisljud
  try{
   ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime
   const notes=kind==='swish'?[[1047,0],[1319,.07],[1568,.14],[2093,.23]]:kind==='ring'?[[784,0],[988,.16],[784,.5],[988,.66]]:kind==='shot'?[[2400,0],[1600,.04]]:[[1318,0],[1760,.09]]
   for(const [f,at] of notes){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f
    g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(.13*(globalThis.KVVOL?.v??1)+1e-4,t+at+.015);g.gain.exponentialRampToValueAtTime(.001,t+at+.22)
    o.connect(g).connect(ac.destination);o.start(t+at);o.stop(t+at+.25)}
  }catch(e){}
 }
 // ---- samtal (visar samtalet hos båda; inget ljud går över nätet)
 function callPage(){
  if(!callS){if(page==='call')go('home');return}
  const c=callS;q('.call .av').style.cssText=avBg(c.id,colorOf(c.id));q('.call .av').textContent=initial(c.name)
  q('.call .nm').textContent=c.name
  const btns=q('.call .btns');btns.innerHTML=''
  const btn=(cls,ico,fn)=>{const b=document.createElement('button');b.className='cb '+cls;b.textContent=ico;b.onclick=fn;btns.appendChild(b)}
  faceUi()
  if(c.state==='in'){q('.call .cs').textContent=c.video?'FaceTime …':'Ringer dig …';btn('red','✕',()=>endCall('no'));btn('green',c.video?'📹':'📞',answer)}
  else{btn('red','✕',()=>endCall('end'));if(c.state==='on')btn(muted?'mute on':'mute','🎤',()=>{muted=!muted;mic?.getAudioTracks().forEach(t=>t.enabled=!muted);callPage()})
   if(c.video)btn(camOff?'mute on':'mute','📷',()=>{camOff=!camOff;X()?.send(c.id,'ftcam',camOff?'0':'1');callPage()})}
  if(page!=='call')go('call')
 }
 function callText(){
  if(!callS)return
  const c=callS,cs=q('.call .cs')
  if(c.state==='out')cs.textContent='Ringer …'
  if(c.state==='on'){const s=Math.floor((Date.now()-c.at)/1000);cs.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+(voiceErr?' · '+voiceErr:muted?' · ljudlös':'')}
 }
 let ringT=0
 function startCall(id,name,video=false){
  const x=X();if(!x||!x.me||callS)return
  camOff=false;callS={id,name,state:'out',at:Date.now(),video};x.send(id,'call',video?'video':'');callPage();micOn()   // Kevin 1.30: fråga om mikrofonen redan medan det ringer
  clearTimeout(ringT);ringT=setTimeout(()=>{if(callS&&callS.state==='out'){x.send(id,'hang','');endLocal('Inget svar')}},30000)
 }
 function answer(){const x=X();if(!callS||!x)return;const c=callS;clearInterval(ringI);q('.call .cs').textContent='Kopplar …'
  micOn().finally(()=>{if(callS!==c)return;c.state='on';c.at=Date.now();x.send(c.id,'ans','');callPage()})}   // Kevin 1.11: svara först när mikrofonen är klar
 // Kevin 1.11: röst i samtalen över PeerJS (WebRTC). Den som ringde ringer upp med ljud när den andra har svarat.
 // I lokalt läge (#lokal) finns ingen PeerJS, då blir det ett tyst samtal som förut.
 let mic=null,media=null,voiceErr='',muted=false,peerSeen=null
 const ear=new Audio();ear.autoplay=true
 async function micOn(){if(mic)return mic;voiceErr='';if(!X()?.peer){voiceErr='Ingen röst i lokalt läge';return null}
  try{const m=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});if(!callS||mic){m.getTracks().forEach(t=>t.stop());return mic}mic=m;mic.getAudioTracks().forEach(t=>t.enabled=!muted);return mic}catch(e){voiceErr='Ingen mikrofon';return null}}
 function hear(c){media=c;const samtal=callS;c.on('stream',st=>{if(callS!==samtal||media!==c)return;if(samtal)samtal.hor=true;ear.srcObject=st;ear.play?.().catch(()=>{});if(st.getVideoTracks().length){fv.srcObject=st;fv.play?.().catch(()=>{})}faceUi()});c.on('close',()=>{if(media===c)media=null})}
 function voiceOff(){try{media?.close()}catch(e){};media=null;ear.srcObject=null;fv.srcObject=null;if(faceSt){faceSt.getTracks().forEach(t=>t.stop());faceSt=null};if(mic){mic.getTracks().forEach(t=>t.stop());mic=null}}
 setInterval(()=>{const p=X()?.peer;if(!p||p===peerSeen)return;peerSeen=p
  p.on('call',c=>{if(callS&&c.peer===callS.id&&callS.state==='on'){const gammal=media;hear(c);c.answer(minStrom(callS));if(gammal)try{gammal.close()}catch(e){}}else try{c.close()}catch(e){}})},1000)
 async function voiceCall(c){await micOn();const p=X()?.peer;if(!p||callS!==c)return;c.forsok=(c.forsok||0)+1
  try{const g=media,k=p.call(c.id,minStrom(c));if(k)hear(k);if(g)g.close()}catch(e){}
  setTimeout(()=>{if(callS===c&&!c.hor&&c.forsok<3)voiceCall(c)},8000)}   // Kevin 1.30: kom inget ljud fram, försök igen
 // Kevin 1.30: FaceTime. Bilden är gubben i spelet, filmad med telefonens frontkamera (selfieRita), aldrig datorns kamera.
 // Den ritas på .fme och skickas som video tillsammans med rösten.
 const fv=q('.fv'),fme=q('.fme'),fctx=fme.getContext('2d');let faceSt=null,camOff=false,tystSpar=null
 // utan mikrofon skickas ett tyst ljudspår, annars hör man inte den andra heller
 function tyst(){try{if(!tystSpar||tystSpar.readyState==='ended'){ac=ac||new (window.AudioContext||window.webkitAudioContext)();tystSpar=ac.createMediaStreamDestination().stream.getAudioTracks()[0]}return tystSpar}catch(e){return null}}
 function minStrom(c){const s=new MediaStream(),a=mic?.getAudioTracks()[0]||tyst();if(a)s.addTrack(a)
  if(c?.video){try{if(!faceSt)faceSt=fme.captureStream(15);s.addTrack(faceSt.getVideoTracks()[0])}catch(e){}}
  return s}
 const face=()=>!!callS?.video&&callS.state!=='in'&&!camOff
 function faceFrame(v){try{fctx.drawImage(v,0,v.height-320,240,320,0,0,240,320)}catch(e){}}
 function faceUi(){const k=q('.call').classList,c=callS;k.toggle('ft',!!c?.video);k.toggle('stor',!!c?.video&&c.state==='out');k.toggle('dolj',!!c?.video&&(c.state==='in'||camOff))
  k.toggle('bild',!!c?.video&&c.state==='on'&&!c.utanBild&&!!fv.srcObject&&fv.videoWidth>0)
  if(camOff){fctx.fillStyle='#111';fctx.fillRect(0,0,240,320)}}
 for(const e of ['playing','resize','emptied'])fv.addEventListener(e,()=>faceUi())
 function endCall(why){const x=X();if(callS&&x)x.send(callS.id,why==='no'?'no':'hang','');endLocal(why==='no'?'Avvisat':'Samtalet avslutat')}
 function endLocal(text){clearInterval(ringI);clearTimeout(ringT);voiceOff();if(!callS)return;q('.call .cs').textContent=text;q('.call .btns').innerHTML='';callS=null;camOff=false;faceUi();setTimeout(()=>{if(!callS&&page==='call')go('home')},1400)}
 let ringI=0
 // ---- det som kommer från de andra
 function onX(d){
  if(d.k==='img'||d.k==='avt')return gotPic(d)
  if(d.k==='stat'){statuses.set(d.from,String(d.text||'').slice(0,40));if(isOpen&&(page==='ring'||page==='contacts'))(page==='ring'?lists:contacts)();return}
  if(d.k==='swish'||d.k==='swok')return swGot(d)
  if(d.k==='msg'||d.k==='call')globalThis.KVC?.wake()   // filmkameran döljer telefonen: väck den så notisen syns
  if(d.k==='msg'){
   const id=d.to==='*'?'*':d.from,c=chatOf(id,d.to==='*'?null:d.name)
   c.msgs.push({me:false,text:d.text,ts:Date.now(),name:d.name,img:d.img||null})
   const reading=isOpen&&page==='chat'&&chat===id
   if(reading)drawChat(false)
   else{c.unread++;badges();banner('MEDDELANDEN · '+(id==='*'?'Alla':'nu'),d.name+': '+d.text,()=>{chat=id;go('chat')});ping('msg');if(page==='sms')lists()}
  }
  if(d.k==='call'){
   const x=X();if(callS){x?.send(d.from,'busy','');return}
   callS={id:d.from,name:d.name,state:'in',at:Date.now(),video:d.text==='video'};camOff=false;setOpen(true);callPage()
   ping('ring');clearInterval(ringI);ringI=setInterval(()=>ping('ring'),2200)
   clearTimeout(ringT);ringT=setTimeout(()=>{if(callS&&callS.state==='in')endLocal('Missat samtal')},30000)
  }
  if(!callS||d.from!==callS.id)return
  if(d.k==='ans'&&callS.state==='out'){callS.state='on';callS.at=Date.now();clearTimeout(ringT);callPage();voiceCall(callS)}
  if(d.k==='ftcam'){callS.utanBild=d.text==='0';faceUi()}
  if(d.k==='no')endLocal('Upptaget – avvisat')
  if(d.k==='busy')endLocal('Upptaget')
  if(d.k==='hang')endLocal(callS.state==='in'?'Missat samtal':'Samtalet avslutat')
 }
 // kvitton: ett meddelande räknas som levererat när det inte längre väntar på svar (se KVM.x)
 // ---- kameran: sökaren visar spelet, slutaren tar en bild i full storlek
 // (WebGL-bilden finns bara kvar precis efter att spelet ritat, så sökaren och bilden tas i frame() direkt efter ren.render)
 const vf=q('.vf canvas'),vctx=vf.getContext('2d')
 let shoot=false
 function camLoop(){}
 function frame(v){
  if(isOpen&&page==='stats'&&performance.now()-statT>1000){statT=performance.now();statsDraw()}
  if(!isOpen||!v||!v.width)return
  if(page==='cam'){
   const r=vf.width/vf.height,sw=Math.min(v.width,v.height*r),sh=sw/r
   try{vctx.drawImage(v,(v.width-sw)/2,(v.height-sh)/2,sw,sh,0,0,vf.width,vf.height)}catch(e){}
  }
  if(shoot){
   shoot=false
   const r=camLand?16/9:9/16,sw=Math.min(v.width,v.height*r),sh=sw/r,s=Math.min(1,(camLand?1024:576)/sw)   // Kevin 1.11: stående eller liggande bild
   const c=document.createElement('canvas');c.width=Math.round(sw*s);c.height=Math.round(sh*s)
   try{c.getContext('2d').drawImage(v,(v.width-sw)/2,(v.height-sh)/2,sw,sh,0,0,c.width,c.height)}catch(e){return}
   addPhoto(c.toDataURL('image/jpeg',.8))
   const f=q('.flash');f.style.transition='none';f.style.opacity=.9;requestAnimationFrame(()=>{f.style.transition='opacity .35s';f.style.opacity=0})
   ping('shot')
  }
 }
 q('.shut').onclick=()=>{shoot=true}
 // Kevin 1.11: selfie (kameran vänds mot gubben, Kevin 1.30: även när man kör) och liggande sökare
 function camModes(){q('[data-c="self"]').classList.toggle('on',camSelf);q('[data-c="land"]').classList.toggle('on',camLand);q('[data-c="land"]').textContent=camLand?'▭ Liggande':'▯ Stående'
  q('.vf').classList.toggle('land',camLand);vf.width=camLand?640:360;vf.height=camLand?360:640}
 globalThis.KVselfie=()=>isOpen&&page==='cam'&&camSelf?'cam':face()?'ft':false
 q('[data-c="self"]').onclick=()=>{camSelf=!camSelf;camModes()}
 q('[data-c="land"]').onclick=()=>{camLand=!camLand;camModes()}
 camModes()
 // Kevin 1.11: egen bakgrundsbild på telefonen (kvd.bakgrund)
 let wall=''
 function setWall(u){wall=u||'';keep('bakgrund',wall)
  q('.scr').style.background=wall?`url(${wall}) center/cover`:''}
 if(navigator.locks)claim(1);else loadMine()
 const cur=()=>photoExt||photos[photoI]
 q('.wall').onclick=()=>{const u=cur();if(!u)return;setWall(u===wall?'':u);q('.wall').classList.toggle('on',u===wall);banner('BAKGRUND',u===wall?'Bilden är din bakgrund nu':'Bakgrunden är borttagen')}
 q('.prof').onclick=()=>setProf(cur())
 q('.keep').onclick=()=>{if(!photoExt)return;addPhoto(photoExt);photoExt=null;photoI=0;showPhoto();banner('BILDER','Sparad i dina bilder')}
 q('.phb').onclick=()=>{const b=photoBack;photoExt=null;photoBack='gal';go(b)}
 q('.galb').onclick=()=>{const b=pickFor==='grupp'?'grupp':pickFor?'set':galPick!=null?'chat':'cam';pickFor=galPick=null;go(b)}
 function setStatus(v){myStatus=String(v).trim().slice(0,40);keep('status',myStatus);X()?.me&&X().send('*','stat',myStatus||'I rummet')}
 // Kevin 1.15: inställningsappen
 const ljud=k=>{try{const v=localStorage.getItem('kvd.'+k);return v==null?k!=='tema':v!=='0'}catch(e){return k!=='tema'}}   // bakgrundsmusiken är av från början
 globalThis.KVtema=ljud('tema')   // Kevin 1.19: temamelodin (themeMusic i game.js) går att stänga av
 function drawSet(){
  globalThis.KVtema=ljud('tema')
  const box=q('.setlist'),av=myAv?`background-image:url(${myAv})`:'',bg=wall?`background-image:url(${wall})`:'background:linear-gradient(160deg,#2a4b7c,#7a3f6d 60%,#d07a4a)'
  box.innerHTML=`<div class="sh">Profil</div>
   <div class="srow" data-s="prof"><div class="pv rund" style="${av}"></div>Profilbild<span class="v">Välj ›</span></div>${myAv?'<div class="srow red" data-s="noprof">Ta bort profilbilden</div>':''}
   <div class="srow">Status <input type="text" maxlength="40" placeholder="Vad gör du?"></div>
   <div class="sh">Bakgrund</div>
   <div class="srow" data-s="wall"><div class="pv" style="${bg}"></div>Bakgrundsbild<span class="v">Välj ›</span></div>${wall?'<div class="srow red" data-s="nowall">Ta bort bakgrunden</div>':''}
   <div class="sh">Bilder</div>
   <div class="srow" data-s="gal">Mina bilder<span class="v">${photos.length} ›</span></div>
   <div class="srow" data-s="fil">Lägg till från datorn<span class="v">Välj ›</span></div>
   <div class="snote">Bara du ser dina bilder. De andra får en bild först när du skickar den eller väljer den som profilbild.</div>
   <div class="sh">Ljud och notiser</div>
   <div class="srow" data-s="telljud">Ljud på telefonen<span class="sw2 ${ljud('telljud')?'on':''}"></span></div>
   <div class="srow" data-s="notiser">Visa notiser<span class="sw2 ${ljud('notiser')?'on':''}"></span></div>
   <div class="srow" data-s="tema">Bakgrundsmusik<span class="sw2 ${ljud('tema')?'on':''}"></span></div>`
  const st=box.querySelector('input[type=text]')
  st.value=myStatus;st.onchange=()=>setStatus(st.value)
  for(const ev of ['keydown','keyup','keypress'])st.addEventListener(ev,e=>{e.stopPropagation();if(ev==='keydown'&&(e.key==='Enter'||e.key==='Escape'))st.blur()})
  const pick=k=>{if(!photos.length){banner('BILDER','Ta en bild eller lägg till en från datorn först');return}pickFor=k;go('gal')}
  const act={prof:()=>pick('prof'),wall:()=>pick('wall'),noprof:()=>{myAv='';keep('profil','');X()?.me&&X().send('*','avt','bort');drawSet()},nowall:()=>{setWall('');drawSet()},gal:()=>go('gal'),fil:()=>q('.fil').click()}
  for(const r of box.querySelectorAll('[data-s]'))r.onclick=()=>{const k=r.dataset.s;if(act[k])return act[k]();try{localStorage.setItem('kvd.'+k,ljud(k)?'0':'1')}catch(e){};drawSet()}
 }
 q('.fil').onchange=()=>{const f=q('.fil').files[0];q('.fil').value='';if(!f)return;const u=URL.createObjectURL(f),im=new Image()
  im.onload=()=>{const s=Math.min(1,1024/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);addPhoto(c.toDataURL('image/jpeg',.8));drawSet();banner('BILDER','Bilden ligger i dina bilder')}
  im.onerror=()=>{URL.revokeObjectURL(u);banner('BILDER','Den filen går inte att öppna som bild')};im.src=u}
 function setProf(u){if(!u)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const s=Math.min(im.width,im.height)
  c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);myAv=c.toDataURL('image/jpeg',.7);keep('profil',myAv);sendAv('*');if(page==='set')drawSet();banner('PROFILBILD','Din nya profilbild syns för de andra')};im.src=u}
 function sendAv(to){const x=X();if(!x?.me||!myAv)return;const id=Math.random().toString(36).slice(2,8),n=Math.ceil(myAv.length/460);for(let i=0;i<n;i++)x.send(to,'avt',id+'|'+i+'|'+n+'|'+myAv.slice(i*460,i*460+460))}
 q('.grp').onclick=()=>{const u=cur();if(!u)return;photoExt=null;globalThis.KVGRUPP?.bild(u);go('grupp')}   // William 0.205
 q('.sendp').onclick=()=>{const u=cur();if(!u)return;if(!X()?.me){banner('MEDDELANDEN','Starta Spela tillsammans för att skicka bilder');return}sendPick=u;go('sms')}
 q('.send .pic').onclick=()=>{if(!X()?.me||chat==null)return;if(!photos.length){go('cam');return}galPick=chat;pickFor=null;go('gal')}
 // Kevin 1.11: bilder i chatten. Bilden görs liten (360 px) och skickas i bitar om 460 tecken (ett meddelande får vara högst 500).
 const picIn=new Map()
 function sendPic(to,u){
  const x=X();if(!x||!x.me)return
  const im=new Image();im.onload=()=>{
   const s=Math.min(1,360/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s)
   c.getContext('2d').drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.6),id=Math.random().toString(36).slice(2,8),n=Math.ceil(d.length/460)
   for(let i=0;i<n;i++)x.send(to,'img',id+'|'+i+'|'+n+'|'+d.slice(i*460,i*460+460))
   chatOf(to).msgs.push({me:true,img:d,text:'📷 Bild',ts:Date.now(),ok:true});if(page==='chat'&&chat===to)drawChat(false)}
  im.src=u
 }
 function gotPic(d){
  if(d.k==='avt'&&d.text==='bort'){avatars.delete(d.from);if(isOpen&&(page==='ring'||page==='contacts'))(page==='ring'?lists:contacts)();return}
  const m=/^([a-z0-9]{1,8})\|(\d{1,3})\|(\d{1,3})\|(.*)$/s.exec(d.text);if(!m)return
  const key=d.from+m[1],n=+m[3];if(n>200)return
  let p=picIn.get(key);if(!p){p={parts:[],got:0,at:Date.now()};picIn.set(key,p);for(const [k,v] of picIn)if(Date.now()-v.at>120e3)picIn.delete(k)}
  if(p.parts[+m[2]]==null){p.parts[+m[2]]=m[4];p.got++}
  if(p.got<n)return
  picIn.delete(key);const img=p.parts.join('');if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img))return
  if(d.k==='avt'){avatars.set(d.from,img);if(isOpen&&(page==='ring'||page==='contacts'))(page==='ring'?lists:contacts)();return}
  onX({...d,k:'msg',text:'📷 Bild',img})
 }
 q('.thumb').onclick=()=>{if(photos.length)go('gal')}
 function drawGal(){
  q('.pickhint').hidden=galPick==null&&!pickFor;q('.pickhint').textContent=pickFor==='wall'?'Välj en bakgrundsbild':pickFor==='grupp'?'Välj en bild till Kvicksundsgruppen':pickFor?'Välj en profilbild':'Välj en bild att skicka';q('.galb').textContent=pickFor||galPick!=null?'‹ Tillbaka':'‹ Kamera'
  const g=q('.gal');g.innerHTML=photos.length?'':'<div class="empty" style="grid-column:1/-1;aspect-ratio:auto;background:none">Inga bilder än</div>'
  photos.forEach((u,i)=>{const d=document.createElement('div');d.style.backgroundImage=`url(${u})`;d.onclick=()=>{if(galPick!=null){const to=galPick;galPick=null;chat=to;go('chat');sendPic(to,u);return}if(pickFor){const k=pickFor;pickFor=null;if(k==='grupp'){globalThis.KVGRUPP?.bild(u);go('grupp');return}if(k==='wall')setWall(u);else setProf(u);go('set');return}photoI=i;photoExt=null;photoBack='gal';showPhoto()};g.appendChild(d)})
 }
 function showPhoto(){const u=cur();if(!u){go('gal');return}q('.keep').hidden=!photoExt;q('.del').hidden=!!photoExt;q('.phb').textContent=photoBack==='chat'||photoBack==='grupp'?'‹ Tillbaka':'‹ Bilder';q('.photo').style.backgroundImage=`url(${u})`;q('.dl').href=u;q('.dl').download='kvicksund-drift-'+Date.now()+'.jpg';q('.wall').classList.toggle('on',u===wall);go('photo')}
 q('.del').onclick=()=>{if(photos[photoI]===wall)setWall('');photos.splice(photoI,1);savePhotos();q('.thumb').style.backgroundImage=photos[0]?`url(${photos[0]})`:'';go(photos.length?'gal':'cam')}
 // ---- varje halvsekund: läge bredvid hastighetsmätaren, klocka, synlighet, kopplingen till nätet
 let hooked=false
 let avSeen=new Set()
 setInterval(()=>{const x=X();if(x?.me&&myStatus)x.send('*','stat',myStatus)
  if(x?.me&&myAv)for(const p of x.list)if(!avSeen.has(p.id)){avSeen.add(p.id);sendAv(p.id)}},15000)   // Kevin 1.11: min status till de andra
 setInterval(()=>{
  const x=X()
  if(x&&!hooked){hooked=true;x.on(onX)}
  const show=!home&&!globalThis.KVPLAYER?.garage
  if(el.hidden===show)el.hidden=!show
  if(!show&&isOpen)setOpen(false)
  const sp=$('speed')?.getBoundingClientRect()
  if(sp&&sp.width)el.style.right=Math.max(8,innerWidth-sp.left+18)+'px'
  else if(!el.style.right)el.style.right='18px'   // Filip 0.158: börjar man till fots finns ingen hastighetsmätare, då hamnade telefonen över kartan
  const now=speltid(),dag=veckodag(now.dygn),t=klocka(now)   // Kevin 0.213: klockan och dagen följer dygnet i spelet
  q('.bar .tm').textContent=t;q('.clock').textContent=t;q('.date').textContent=dag
  q('.kalico span').textContent=dag.slice(0,3);if(isOpen&&page==='kal')kalender.rita(q('.kal'),stallFor())
  callText()
  if(isOpen&&page==='bro')broDraw()
  if(isOpen&&page==='swish')swDraw()
  for(const [id,c] of chats)for(const m of c.msgs)if(m.me&&!m.ok&&x&&!x.pending(m.u))m.ok=true
  if(isOpen&&page==='chat'){const s=el.querySelector('.stat');const mine=chatOf(chat).msgs.filter(m=>m.me).at(-1);if(s&&mine)s.textContent=mine.ok?'Levererat':'Skickas …'}
 },500)
 // Kevin 0.215: bara lobbyns admin (eller den som spelar ensam) ställer klockan. Ljuset blir Dygn 20+10, och allt går till de andra med rummets inställningar
 const stallFor=()=>globalThis.KVADMIN?.on?KVADMIN.klocka:null   // William 0.232: klockan är den riktiga. Oskar 0.246: utom i adminläget (admin.js)
 // brovakten skriver själv (t.ex. när ett fartyg kommer)
 function broSay(text){broLog.push({me:false,text,ts:Date.now()});if(broLog.length>40)broLog.splice(1,2);if(isOpen&&page==='bro')broDraw(true);else{banner('TIM · nu','Tim: '+text,()=>go('bro'));ping('msg')}}
 // Isak 0.54: notis på telefonen från något annat än en person, till exempel Ollkens Åkeri (paket på ICA)
 function note(title,text,sida){banner(title,text,sida?()=>go(sida):null);ping('msg')}
 // Oskar 0.192: ett sms från någon som inte är en spelare, med eller utan bild
function sms(id,name,text,img){
 const c=chatOf(id,name),t=Date.now();c.msgs.push({me:false,text,ts:t,name});if(img)c.msgs.push({me:false,text:'📷 Bild',ts:t+1,name,img});c.unread++;badges()
 globalThis.KVC?.wake();banner('MEDDELANDEN · nu',name+': '+text,()=>{chat=id;go('chat')});ping('msg');if(isOpen&&page==='chat'&&chat===id)drawChat(false);if(page==='sms')lists()}
return {visa:go,valjBild(){if(!photos.length){banner('BILDER','Ta en bild med kameran först');go('cam');return}pickFor='grupp';go('gal')},visaBild(u){photoExt=u;photoBack='grupp';showPhoto()},   // William 0.205: Kvicksundsgruppen (gruppen.js)
  broSay,sms,note,ping,frame,face,faceFrame,get isOpen(){return isOpen},open:()=>setOpen(true),close:()=>setOpen(false)}
})()
globalThis.KVP=KVP
const animate=life(T,scene,D,cube,ball,heightAt)

const placeGolf=golfView(T,scene,cam,(x,z)=>heightAt(D,x,z))
let cameraSpeed=0,selfieT=0,faceT=0,selfieCam=null
// Kevin 1.22: garaget. Bilen står i en egen studio (lager 7, så att kartan inte ritas) mitt i rutan #garCar och man kan snurra på den.
const GAR=7,garBox=document.getElementById('garCar');let studio=null
function garageCam(P,dt,x,h,z,a){
 const G=P.gar,r=garBox.getBoundingClientRect(),W=innerWidth,Hh=innerHeight
 if(G.rum)return verkKamera(cam,x,h,z,W,Hh,r,dt)   // William 0.222: inne i garaget på ICA
 const fov=30,k=Hh/(2*Math.tan(fov*Math.PI/360))
 if(G.auto)G.yaw+=dt*.3
 if(G.goal!=null){let d=G.goal-G.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));G.yaw+=d*(1-Math.exp(-dt*6));G.tilt+=(.16-G.tilt)*(1-Math.exp(-dt*6));if(Math.abs(d)<.004)G.goal=null}
 const ek=P.model===8&&KVKIT.flik===4;G.ek=(G.ek||0)+((ek?1:0)-(G.ek||0))*(1-Math.exp(-dt*5));x-=Math.cos(a)*5.3*G.ek;z-=Math.sin(a)*5.3*G.ek   // Kevin 1.22: hela ekipaget med släp
 const [len,hgt]=P.model===8?[8.6+8.4*G.ek,4]:P.model===5?[9.5,3.9]:[5.3,2.5],d=(Math.max(len/(r.width*.98),hgt/(r.height*.78))*k+len*.3)/G.zoom,th=a+G.yaw,c=Math.cos(G.tilt)*d,mid=P.model===8?1.5:P.model===5?1.4:.68
 cam.fov=fov;cam.position.set(x+Math.cos(th)*c,h+Math.max(.25,mid+Math.sin(G.tilt)*d),z+Math.sin(th)*c);cam.lookAt(x,h+mid,z)
 cam.setViewOffset(W,Hh,W/2-(r.left+r.width/2),Hh/2-(r.top+r.height/2),W,Hh)
}
function garageRender(x,h,z,a){
 if(!studio){studio=new T.Group()
  const wall=new T.SphereGeometry(90,32,24),p=wall.attributes.position,c=[];for(let i=0;i<p.count;i++){const y=p.getY(i)/90,k=Math.max(0,Math.min(1,(y-.0)/.5)),q=new T.Color(0x3d4c58).lerp(new T.Color(0x0c1a26),k);c.push(q.r,q.g,q.b)}
  wall.setAttribute('color',new T.Float32BufferAttribute(c,3))
  studio.add(new T.Mesh(wall,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false})))
  const floor=new T.Mesh(new T.CircleGeometry(88,64),new T.MeshLambertMaterial({color:0x3a4b58,fog:false}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;studio.add(floor)
  const disc=new T.Mesh(new T.CircleGeometry(4.2,72),new T.MeshLambertMaterial({color:0x4c5e6b,fog:false}));disc.rotation.x=-Math.PI/2;disc.position.y=.012;disc.receiveShadow=true;disc.name='skiva';studio.add(disc)
  const ring=new T.Mesh(new T.RingGeometry(4.2,4.27,96),new T.MeshBasicMaterial({color:0xd6ff36,fog:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.014;ring.name='ring';studio.add(ring)
  studio.traverse(o=>o.layers.set(GAR));scene.add(studio)}
 const ek=PLAYERTRUCK()?globalThis.KVPLAYER.gar.ek||0:0,big=PLAYERTRUCK()?1.9+1.0*ek:globalThis.KVPLAYER?.model===5?1.5:1;for(const o of studio.children)if(o.name)o.scale.set(big,big,1)
 studio.visible=true;studio.position.set(x-Math.cos(a)*5.3*ek,h+.095,z-Math.sin(a)*5.3*ek);car.rotation.set(0,-a-Math.PI/2,0,'YXZ')
 const slapSyns=trailer.visible;trailer.visible=ek>.3
 if(trailer.visible){car.updateMatrixWorld(true);truckBody.localToWorld(hv.set(0,LASTBIL.hitch[1],LASTBIL.hitch[2]));trailer.position.set(hv.x,hv.y-LASTBIL.hitch[1],hv.z);trailer.rotation.set(0,-a-Math.PI/2,0,'YXZ');trailer.traverse(o=>o.layers.enable(GAR))}
 car.traverse(o=>o.layers.enable(GAR))
 for(const o of [sun,hemi])o.layers.enable(GAR)
 const s0=[sun.intensity,sun.color.getHex(),hemi.intensity,hemi.color.getHex(),hemi.groundColor.getHex()]
 sun.intensity=2.5;sun.color.set(0xfff4e6);hemi.intensity=1.9;hemi.color.set(0xeaf2ff);hemi.groundColor.set(0x8b949c)
 sun.position.set(x+Math.cos(a+1.1)*30,h+52,z+Math.sin(a+1.1)*30);sun.target.position.set(x,h,z)
 cam.layers.set(GAR);ren.render(scene,cam);cam.layers.set(0);studio.visible=false;trailer.visible=slapSyns
 sun.intensity=s0[0];sun.color.set(s0[1]);hemi.intensity=s0[2];hemi.color.set(s0[3]);hemi.groundColor.set(s0[4])
}
const PLAYERTRUCK=()=>globalThis.KVPLAYER?.model===8
const selfieP=new T.Vector3()
// Kevin 1.30: vem som ska synas i selfien och i FaceTime: gubben som går, föraren i bilen, den på moppen eller i båten,
// eller mig själv som passagerare. En tagen trafikbil har ingen egen förare, så där sätts en gubbe in bara för bilden.
let lanad=null
// Kevin 0.174: ögat i en lånad bil som har egen inredning (åkeriets lastbilar), annars null
const lanOgaV=new T.Vector3(),lanOga=P=>{const q=P.loan&&!P.loan.ride&&borrowed.get(P.loan.id);if(!q?.oga)return null;q.m.updateWorldMatrix(true,false);return q.m.localToWorld(lanOgaV.set(...q.oga))}
function selfieVem(P){
 if(P.golf||P.shop||P.splash||P.foot||P.junDown||P.casino)return null
 if(P.passenger){const r=globalThis.KVM?.carOf?.(P.passenger.who);return r?.bp?{b:r.bp,sitter:true,glas:KVD.parts.glassy.map(r.M).filter(Boolean)}:null}
 if(P.craft)return globalThis.KVsjoman?{b:KVsjoman,sitter:true}:null
 if(P.park)return globalThis.KVgubbe?{b:KVgubbe}:null
 if(P.small)return globalThis.KVakare?{b:KVakare,sitter:true}:null
 if(P.loan){const m=borrowed.get(P.loan.id)?.m;if(!m||!globalThis.KVrider)return null
  if(!lanad){lanad=KVD.parts.person(scene);lanad.g.visible=false;for(const [hip,knee] of lanad.legs){hip.rotation.x=-1.42;knee.rotation.x=1.2}for(const [arm,fore] of lanad.arms){arm.rotation.set(-1.4,0,0);fore.rotation.x=-.12}}
  lanad.dress(P.style||globalThis.KVOUTFIT);lanad.g.scale.setScalar(.9);lanad.g.position.set(-.36,-.2,.1).applyQuaternion(m.quaternion).add(m.position);lanad.g.quaternion.copy(m.quaternion).multiply(selfieVand)
  return {b:lanad,sitter:true}}
 return {b:P.model===8?KVD.parts.trucker:KVD.parts.driver,sitter:true,glas:KVD.parts.glassy}
}
const selfieVand=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),selfieQ=new T.Quaternion(),selfieU=new T.Vector3()
// ritar bilden från frontkameran. ruta = [bredd,höjd] i bildpunkter ritar bara i ett hörn (FaceTime), annars hela skärmen.
function selfieRita(P,ruta,klar){
 const v=selfieVem(P);if(!v)return false
 const b=v.b,arms=b.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a),hog=arms.find(a=>a[2]<0),heads=[].concat(b.head),grip=KVD.parts.grip,walker=KVD.parts.walker.g
 const spar=[[b.g,b===globalThis.KVgubbe?!!b.syns:b.g.visible],...heads.map(m=>[m,m.visible]),...arms.map(a=>[a[0],a[0].visible]),...grip.map(m=>[m,m.visible]),...(v.glas||[]).map(m=>[m,m.visible]),[walker,walker.visible]],ljus=hemi.intensity
 for(const m of v.glas||[])m.visible=false   // vindrutan ska inte hamna mellan telefonen och ansiktet
 if(v.sitter)hemi.intensity=ljus*1.6+(globalThis.KVT?.night||0)*5   // skärmen lyser upp ansiktet inne i bilen
 for(const m of grip)m.visible=false;walker.visible=false;b.g.visible=true;for(const m of heads)m.visible=true;for(const a of arms)a[0].visible=true
 const [arm,fore]=hog,ar=arm.rotation.clone(),fr=fore.rotation.clone(),ph=fore.userData.phone,pv=ph?.visible,sk=ren.shadowMap?.autoUpdate
 if(ph)ph.visible=false
 if(v.sitter){arm.rotation.set(-1.12,0,-.1);fore.rotation.set(-.5,0,0)}else{arm.rotation.set(-1.5,0,.12);fore.rotation.set(-.08,0,0)}
 b.g.updateWorldMatrix(true,true)
 if(!selfieCam)selfieCam=new T.PerspectiveCamera(58,1,.05,1000)
 const C=selfieCam;C.aspect=ruta?ruta[0]/ruta[1]:cam.aspect;C.far=cam.far;C.fov=v.sitter?66:58;C.up.set(0,1,0)
 if(v.sitter){   // telefonen följer med bilen, så att bilden lutar med i kurvor och backar
  b.g.getWorldQuaternion(selfieQ);C.up.copy(selfieU.set(0,1,0).applyQuaternion(selfieQ))
  C.position.copy(b.g.localToWorld(selfieP.set(-.16,1.6,.68)));b.g.localToWorld(selfieP.set(0,1.47,0));C.lookAt(selfieP)
 }else{
  heads[0].getWorldPosition(selfieP);const ga=P.a
  C.position.set(selfieP.x+Math.cos(ga)*1.05-Math.sin(ga)*.2,selfieP.y+.16,selfieP.z+Math.sin(ga)*1.05+Math.cos(ga)*.2);C.lookAt(selfieP.x,selfieP.y-.1,selfieP.z)
 }
 C.updateProjectionMatrix()
 if(sk)ren.shadowMap.autoUpdate=false
 if(ruta){const p=ren.getPixelRatio();ren.setViewport(0,0,ruta[0]/p,ruta[1]/p);ren.setScissor(0,0,ruta[0]/p,ruta[1]/p);ren.setScissorTest(true)}
 try{ren.render(scene,C);klar()}finally{
  if(ruta){ren.setScissorTest(false);ren.setViewport(0,0,innerWidth,innerHeight)}
  if(sk)ren.shadowMap.autoUpdate=true
  for(const [m,s] of spar)m.visible=s
  hemi.intensity=ljus
  if(ph)ph.visible=pv;arm.rotation.copy(ar);fore.rotation.copy(fr)
 }
 return true
}
let mi=0,plumes=[],last=[],cameraYaw=0,previous=0,backTurn=0,backGoal=0
// Kevin 0.193: hinner inte grafikkortet med (under 45 bilder i sekunden fast datorn i övrigt är klar i tid) sänks upplösningen ett steg i taget.
// Hjälper det inte (skärmen eller webbläsaren håller igen) går den tillbaka och lämnas i fred.
const SKARPA={k:1,n:0,t:0,cpu:0,av:false,fore:0,skala(start,slut){
 if(this.av||ren.cpu||document.hidden)return
 if(!this.t||start-this.sist>250){this.t=start;this.n=0;this.cpu=0}
 this.sist=start;this.n++;this.cpu+=slut-start
 if(start-this.t<4000)return
 const ms=(start-this.t)/this.n,cpu=this.cpu/this.n;this.t=0
 if(this.fore&&ms>this.fore*.93){this.k=Math.min(1,this.k/.82);this.av=true;return}
 this.fore=0
 if(ms>22&&cpu<ms*.6&&this.k>.6){this.fore=ms;this.k*=.82}
}}
let prNu=0
function draw(P,menu,dt,far){const bild0=performance.now();rita(P,menu,dt,far);if(!menu)SKARPA.skala(bild0,performance.now())}
globalThis.KVskarpa=SKARPA
function rita(P,menu,dt,far){
if(globalThis.KVFYR?.minne)return   // Filip 0.202: fyrens rum och minnen ritar sin egen bild
globalThis.KVJET?.frame(menu,dt,scene)   // Kevin 0.178
flygshow(scene,cam,menu)   // Kevin 0.215
let {x,z,a,vx,vz,steer,slip,stop}=P,t=performance.now()/1000
const pr=Math.min(devicePixelRatio,/pr1/i.test(location.hash)?1:1.5)*SKARPA.k
if(ren.cpu||prNu!==pr||view.width!==Math.floor(innerWidth*pr)||view.height!==Math.floor(innerHeight*pr)){prNu=pr
ren.setPixelRatio(pr);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight}
layer=-1;scenery(...(globalThis.KVM?.watchAt()||P.golf?.ball||[x,z]))
P.footMenu=menu;P.closeCam=P.chase<1.12&&!KVVAPEN.vap(KVVAPEN.nr)?.mag
displayTraffic(P);customize(P);animate(P,menu,t);layer=P.roadId
for(let m of humpMeshes)m.visible=P.humps
for(let m of roadSigns){
 let {warning}=m.userData.roadSign,dx=m.position.x-x,dz=m.position.z-z
 m.visible=(!warning||P.humps)&&dx*dx+dz*dz<245*245
}
// Sunrise in the north-east, through the southern sky, setting in the north-west.
// The short below-horizon part retains ambient daylight for uninterrupted driving.
let phase=P.golf?.52:(.936+P.day/540)%1,arc=Math.min(1,phase/.99),bearing=-.86+arc*(Math.PI+1.72)
if(phase>.99)bearing+=(phase-.99)*100*(Math.PI-1.72)
let altitude=phase<=.99?Math.sin(arc*Math.PI)*.77:-.09*Math.sin((phase-.99)*Math.PI*100)
sunVector.set(Math.cos(bearing)*Math.cos(altitude),Math.sin(altitude),Math.sin(bearing)*Math.cos(altitude))
sun.intensity=1.18+Math.max(0,sunVector.y)*1.95
if(!P.golf)KVT.apply()
globalThis.KLUBB?.light(sun,hemi,scene,cam,P)   // Isak 1.09: klubbens ljus
globalThis.KVSIXTEN?.light(sun,hemi,scene,cam)   // Filip 0.197
globalThis.KVHANDELSER?.light(sun,hemi,scene,cam)   // Oskar 0.192
const personX=x,personZ=z,personA=a,personHeight=P.park?(P.swim?(P.yta||0)-1.2:heightAt(D,x,z)+(P.level||0)+(P.jumpY||0))+(P.simOff||0):H(x,z)   // William 1.03: simmar i ytan
const parked=menu&&P.park?.gone?{x:53.9,z:-158.7,a:-1.89,roadId:-1,level:0}:P.park||P.dock   // William 0.154: står bilen i garaget visas den ändå i startmenyn
if(parked){x=parked.x;z=parked.z;a=parked.a;layer=parked.roadId}
const HC=(u,v)=>{const tk=(parked?parked.tak:P.onTak)?globalThis.KVTAK?.at(u,v):null;if(tk!=null&&tk>heightAt(D,u,v)+1)return tk;const l=globalThis.KB?.lift(u,v);return roadHeight(D,layer,u,v)+(l==null?0:typeof l==='number'?l:l.h)}
let h=HC(x,z),slope=(f,r)=>HC(...point(x,z,a,f,r))
let pitch=Math.atan2(slope(1.46,0)-slope(-1.46,0),2.92),roll=Math.atan2(slope(0,.92)-slope(0,-.92),1.84)
const air=parked?parked.lift||0:P.clearance||0,free=parked?0:P.airTime||0   // William 0.145: bilen man hoppade ur i luften flyger klart
const surfacePitch=pitch
if(free){
 const mix=Math.min(1,air*6,free*9)
 pitch+=(Math.max(-.28,P.launchPitch-.164*free)-pitch)*mix
 roll*=1-mix
}
if(P.tumble){pitch+=P.tumble.p;roll+=P.tumble.r}   // krasch-volt
shade.position.y=(.009-air)/P.spec[9]
shade.rotation.x=-Math.PI/2+surfacePitch-pitch
shade.material.opacity=.52/(1+air*.78)
KVKIT.neon.position.y=shade.position.y+.02;KVKIT.neon.rotation.x=shade.rotation.x;KVKIT.neon.material.opacity=(menu&&P.garage?.85:KVKIT.natt())*KVKIT.neonKor(null,KVKIT.neon)/(1+air)   // i garaget syns det alltid, så att man kan välja färg

car.visible=true;car.position.set(x,P.splash?Math.max((P.yta||0)-2.6,P.entry+.1-.38*Math.min(1,P.splash*2.1)-Math.max(0,P.splash-.44)**1.5*3.1):h+air+.104,z);car.rotation.set(pitch-Math.min(.72,P.splash*.44),-a-Math.PI/2,roll,'YXZ')
if(P.golf||P.small&&!P.loan)car.visible=false
folkIBil(EGENRAM,1,!P.loan&&!P.park&&globalThis.KVFOLK?.pass()?KVFOLK.PASS:null)   // William 0.255
if(P.loan?.ride){
 // Du kör en golfbil, moppe eller traktor: din egen bil står parkerad.
 let b=P.loan.park
 car.visible=Math.hypot(x-b.x,z-b.z)<280
 car.scale.set(P.loan.spec[10],P.loan.spec[9],P.loan.spec[8])
 car.position.set(b.x,roadHeight(D,b.roadId,b.x,b.z)+.104,b.z);car.rotation.set(0,-b.a-Math.PI/2,0,'YXZ')
 previousLook=''
}else if(P.loan){
 let id=P.loan.id,q=borrowed.get(id)
 if(!q){q=commuter(id,true);borrowed.set(id,q)}
 q.m.visible=car.visible;q.m.position.copy(car.position);q.m.rotation.copy(car.rotation)
 if(q.hjul)for(const w of q.hjul)w.rotation.x-=hjulFart(w,P.burnout,vx*Math.cos(a)+vz*Math.sin(a))*dt/w.userData.r
 styrBil(q,P.park?0:P.steer,Math.hypot(vx,vz),dt)
 if(q.forare)q.forare.visible=false
 if(q.slap){const c=P.park||P;bergSlap(q,globalThis.KVBERG?.rel()||0,c.x,c.z,c.a,c.roadId)}   // Kevin 0.161: Berglunds släp
 const fp=!!q.oga&&far===2&&!menu&&!P.park&&!P.aerial&&!P.splash&&!P.junDown   // Kevin 0.174: förstaperson i åkeriets lastbilar
 folkIBil(q,0,!P.park&&!fp&&id!==globalThis.KVHUSBILID?[P.style||globalThis.KVOUTFIT]:null)   // William 0.161: ens egen gubbe kör
 q.inne?.(P.park?null:P,fp)
 {const g=globalThis.KVPASS;taxiFolk(q,g?.bil===id?[g.n,g.fro,g.spy]:null);if(!P.park&&globalThis.KVFOLK?.pass())folkIBil(q,1,KVFOLK.PASS)}   // William 0.153: taxikunderna
 if(id===globalThis.KVPOLISBILID)KVPOLIS.blinka(q.m,KVPOLIS.bla)
 for(let b of q.lamps)b.material.color.set(stop?0xff6343:0xbc2018)
 if(q.ljus){q.ljus(KVT.lyse,!!stop&&!P.park);KVT.sitt(q.m,q.stral)}else KVT.sitt(car)   // Kevin 0.174
 let b=P.loan.park
 car.visible=!P.golf&&!P.small&&Math.hypot(x-b.x,z-b.z)<280
 car.scale.set(P.loan.spec[10],P.loan.spec[9],P.loan.spec[8])
 car.position.set(b.x,roadHeight(D,b.roadId,b.x,b.z)+.104,b.z);car.rotation.set(0,-b.a-Math.PI/2,0,'YXZ')
 previousLook=''
}
if(!P.loan||P.loan.ride)KVT.sitt(car)
chassis.position.y=(P.loan?0:P.heave)+KVKIT.hojd(null,P.model);chassis.rotation.x=P.loan?0:P.dive+P.bumpPitch;chassis.rotation.z=P.loan?0:P.lean
for(let w of wheels){w.position.y=(P.model===6?.4:.357)+(w.position.z<0?P.front:P.back);w.rotation.order='YZX';w.rotation.y=w.position.z<0?-hjulVinkel(P.steer,Math.hypot(vx,vz)):0;if((!menu||globalThis.KVVERK?.rullar)&&!parked)w.rotation.x-=hjulFart(w,P.burnout,vx*Math.cos(a)+vz*Math.sin(a))*dt*2.7}
for(let b of brakes)b.material.color.set(stop?0xff7966:0xf11812)
if(sundTail)sundTail.material.color.set(stop?0xff5a44:0x8a121c)
globalThis.PL?.frame(P,dt)
KVD.frame(P,menu||P.park||P.dock||P.craft||P.golf||P.shop||P.loan?0:far,dt,menu,t)
if(P.park||P.dock||P.craft||P.golf||P.loan)KVD.parts.driver.g.visible=false
towTrailer(P,menu,dt)
KVM.left((globalThis.KVCARS||[]).concat(globalThis.KVhusbil?.()||[],globalThis.KVPARK?.()||[]),P);KVM.mxRita('jag',menu?0:globalThis.KVMEK?.xl(),0,dt,car);KVM.frame(P,dt,menu);KVM.last(P)
npcRit(P,dt)   // Kevin 1.40: bilarna på racingbanan
if(P.model===1&&!menu&&!parked&&!P.loan&&!P.craft&&!P.dock&&!P.airTime&&Math.hypot(vx,vz)<1)idleSmoke(car,performance.now()/1000)   // Kevin 1.17
idleFrame(performance.now()/1000)
if(pilenTail)pilenTail.material.color.set(stop?0xff5a44:0xb0101e)
if(gnistanTail)gnistanTail.material.color.set(stop?0xff5a44:0x8a121c)
if(sidvindTail)sidvindTail.material.color.set(stop?0xff5a44:0xb0101e)
if(vikenTail)vikenTail.material.color.set(stop?0xff5a44:0x8a121c)
if(wrTail)wrTail.material.color.set(stop?0xff5a44:0x8a121c)
if(horTail)horTail.material.color.set(stop?0xff5a44:0xb0101e)
if(tjurTail)tjurTail.material.color.set(stop?0xff5a44:0xb0101e)
if(skapTail)skapTail.material.color.set(stop?0xff5a44:0x9a121c)
if((slip||P.burnout)&&!menu&&!free){
 for(let i=0;i<2;i++){
 let [u,v]=point(x,z,a,-1.46,i?-.9:.9),[m,n]=last[i]||[u,v],d=Math.hypot(m-u,n-v)
 if(d<5&&d>.01){base.position.set((m+u)/2,H((m+u)/2,(n+v)/2)+.098,(n+v)/2);base.scale.set(d+.08,.002,.22);base.rotation.set(0,-Math.atan2(n-v,m-u),Math.atan2(H(m,n)-H(u,v),d),"YXZ");base.updateMatrix();marks.setMatrixAt(mi++%1300,base.matrix);marks.count=Math.min(mi,1300);marks.instanceMatrix.needsUpdate=true}
 last[i]=[u,v];if(t-previous>.038)plumes.push([u,v,t,rnd()-.5,P.loan||P.small?0:KVKIT.rok()])}
 if(t-previous>.038)previous=t
}else last=[]
plumes=plumes.filter(o=>t-o[2]<1.13)
smoke.count=plumes.length
plumes.forEach(([u,v,start,r],i)=>{let b=t-start;base.position.set(u+r*b*2,H(u,v)+.31+b,v+b*r);base.scale.setScalar(.43+b*1.53);base.updateMatrix();smoke.setMatrixAt(i,base.matrix);if(i<80)rokFarg(smoke,i,plumes[i][4])});smoke.instanceMatrix.needsUpdate=smoke.instanceColor.needsUpdate=true
if(cam.view?.enabled&&!(menu&&P.garage))cam.clearViewOffset()
if(menu&&P.garage&&!ren.cpu){cameraYaw=a;cameraSpeed=0;garageCam(P,dt,x,h,z,a)}
else if(menu&&P.skapar){   // Oskar: gör din gubbe (nygubbe.js). Rutan är till vänster, på stående skärm nedtill
 cameraYaw=a;cameraSpeed=0
 const nara=P.skapar==='huvud',smal=cam.aspect<.8,L=P.langd||1,d=nara?(smal?2.7:2.05):(smal?7.4:Math.max(3.9,3.1/cam.aspect))*Math.max(1,L),y=400+(nara?1.6*L:.93),hh=d*Math.tan(19*Math.PI/180),cx=smal?0:-hh*cam.aspect*.42
 cam.fov=38;cam.position.set(cx,y+.08,d);cam.lookAt(cx,y,0);if(smal)cam.setViewOffset(cam.aspect*1000,1000,0,280,cam.aspect*1000,1000)
}else if(menu){
 cameraYaw=a;cameraSpeed=0
 let portrait=cam.aspect<.82,theta=a-(P.garage?.59:portrait?.61:.69)+Math.sin(t*.27)*(P.garage?.19:.053),d=portrait?9:Math.max(8.35,12.6/cam.aspect)
 cam.fov=portrait?64:48
 cam.position.set(x-d*Math.cos(theta),portrait?2.54:2.08,z-d*Math.sin(theta))
 cam.position.y+=Math.max(h,H(cam.position.x,cam.position.z));cam.lookAt(x,h+(portrait?2.8:1.5),z)
 cam.rotateY(portrait?0:Math.min(.41,cam.aspect*.184))
 if(P.garage&&portrait)cam.rotateX(-.46)
}else{
 if(P.splash){
 let d=6+P.splash*5
 cam.position.set(x-d*Math.cos(a),P.entry+4+P.splash*5,z-d*Math.sin(a));cam.lookAt(x,P.yta||0,z);cam.fov=65
 }else if(P.aerial){
  let [u,v,r,theta]=P.aerial,ang=theta+P.orbit,alt=Math.min(1.43,Math.max(.18,.67+P.look))
  cam.fov=52
  let size=r*(P.zoom||1)*Math.max(1,1.26/cam.aspect),baseY=heightAt(D,u,v)
  cam.position.set(u+Math.cos(ang)*size*Math.cos(alt),baseY+size*Math.sin(alt)+1.2,v+Math.sin(ang)*size*Math.cos(alt))
  cam.lookAt(u,baseY+1.1,v)
 }else if(P.shop&&P.shopAt)butikKamera(cam,P,dt,T)   // William 0.239
 else if(P.shop){
  cam.fov=38
  let offset=cam.aspect<.87?.49:.43
  let zoom=Math.max(3.72,2.83/cam.aspect)*Math.max(1,P.langd||1)
  let cx=-offset*zoom*cam.aspect*.344
  cam.position.set(cx,401.11,zoom);cam.lookAt(cx,400.92,0)
 }else if(P.craft){
  let angle=P.a+P.orbit,sp=Math.hypot(vx,vz),d=far?12:P.craft==='Motorbåt'?8.55:6.05
  if(P.launch)d+=4*P.launch
  if(P.winch)d+=2*P.winch
  let X=P.x-d*Math.cos(angle),Z=P.z-d*Math.sin(angle)
  cam.fov=60+sp*.62
  cam.position.set(X,Math.max(1.33,(far?7.2:3.07)+d*lagom(P.look,.32)+P.launch*3+P.winch*3.7),Z)
  // Blend down before the span and remain below it until the camera is clear.
  let clearance=Math.min(Math.hypot(X+2090,Z+3580)-22,Math.hypot(X+2045,Z+3562)-18,Math.hypot(X+855,Z+3351)-21,Math.hypot(X+34,Z+299)-48)
  if(clearance<32){
   let t=Math.max(0,clearance/32)
   cam.position.y=Math.min(cam.position.y,2.37+10*t*t*(3-2*t))
  }
  let focus=P.winch?P.winch*P.winch*(3-2*P.winch):0
  cam.lookAt(P.x+(P.rig.x-P.x)*focus+Math.cos(angle)*3*(1-focus),.77,P.z+(P.rig.z-P.z)*focus+Math.sin(angle)*3*(1-focus));cam.rotateX(uppVrid(P.look,.3))
 }else if(P.junDown){
  // Gilliniels 0.53: Visa fallet ovanifrån även om spelaren stod i förstaperson.
  const c=Math.cos(personA),s=Math.sin(personA)
  cam.fov=65
  cam.position.set(personX+c*.64,personHeight+2.92,personZ+s*.64)
  cam.lookAt(personX-c*.62,personHeight+.36,personZ-s*.62)
 }else if(P.passenger&&!P.passenger.lc&&globalThis.KVM?.carOf?.(P.passenger.who,1)){
  // Kevin 1.11: sitter bredvid någon: förstaperson från passagerarstolen, annars bakom förarens bil
  const r=globalThis.KVM.carOf(P.passenger.who,1),g=r.g,fw=new T.Vector3(0,0,-1).applyQuaternion(g.quaternion),yaw=Math.atan2(fw.z,fw.x)+(P.camA||0)
  if(P.eye&&r.bp&&r.cab?.visible!==false){const h=r.bp.head[0]||r.bp.g;h.getWorldPosition(cam.position);cam.position.y+=.08
   cam.fov=73;cam.lookAt(cam.position.x+Math.cos(yaw)*9,cam.position.y-.5+uppLut(P.look)*9,cam.position.z+Math.sin(yaw)*9)}
  else{const d=g.scale.z>1.6?11:6.2,cx=g.position.x-Math.cos(yaw)*d,cz=g.position.z-Math.sin(yaw)*d
   cam.fov=62;cam.position.set(cx,Math.max(g.position.y+2.2+lagom(P.look,.44)*3,roadHeight(D,-1,cx,cz)+1.2),cz);cam.lookAt(g.position.x+Math.cos(yaw)*3,g.position.y+1.1,g.position.z+Math.sin(yaw)*3);cam.rotateX(uppVrid(P.look,.4))}
 }else if(P.park&&globalThis.KVVAPEN?.kamera(cam,personX,personHeight,personZ,personA,dt)){   // William 0.240: över axeln med vapnet framme
 }else if(P.park){
  const eye=P.eye||P.closeCam,dist=eye?0:P.chase||4.75
  let c=Math.cos(personA+(P.eye?0:P.camA||0)),s=Math.sin(personA+(P.eye?0:P.camA||0))   // Kevin 0.38: kameran kan snurra runt gubben. Oskar 0.246: även intill väggar (closeCam), annars hoppade bilden
  let cx=personX-c*dist,cz=personZ-s*dist
  cam.fov=eye?73:62
  const sway=eye?Math.sin(P.step*2)*.018:0
  const kamH=personHeight-(eye?0:globalThis.KVBAT?.kam()||0)   // Oskar 0.204: ser båten lyfta från vågorna
  const lk=lagom(P.look,P.dack||P.ship||P.gote||P.swim?.44:.65),lagt=P.dack||P.ship||P.gote||P.swim?1.55:1.55-Math.max(0,Math.min(1,(-P.look-.3)/.35))*.95   // Kevin 0.196: kameran går ner mot marken när man tittar upp
  const duk=P.duckQ||0,y=eye?personHeight+(1.6-.5*duk)*(P.krymp||1)*(P.langd||1)+sway:-.35*duk+Math.min(kamH+(P.under?2.17:4.7),Math.max(kamH+2.35+(P.dack&&P.sits?1.5:0)+lk*(P.dack&&P.sits?7:2.7),(P.strand?KVSTRAND.vat(cx,cz)?0:heightAt(D,cx,cz):roadHeight(D,P.roadId,cx,cz))+lagt))-(P.ship&&P.takH&&!eye?Math.max(0,Math.max(0,P.look*2.7)-.1):0)
  cam.position.set(cx,!eye&&!P.under&&KVSTRAND.vat(cx,cz)?Math.max(y,.45):y,cz)
  cam.lookAt(personX+c*2,eye?y-.11+uppLut(P.look,1.1)*2:kamH+1.01-.3*duk,personZ+s*2);if(!eye)cam.rotateX(uppVrid(P.look,.4))
 }else if(far===2&&(!P.loan||lanOga(P))){
 let e=P.loan?lanOga(P):KVD.eye(),u=e.x,v=e.z,dir=a+P.orbit
 cam.position.copy(e);cam.near=.06
 cam.fov=76+Math.min(9,Math.hypot(vx,vz)*.24)
 cam.lookAt(u+Math.cos(dir)*9,cam.position.y+9*(pitch+P.dive*.4-.042+uppLut(P.look)),v+Math.sin(dir)*9)
 cam.rotateZ(-P.lean*.38)
 }else{
 let vel=Math.atan2(vz,vx),sp=Math.hypot(vx,vz)
 let dir=a+(sp>3&&Math.cos(a-vel)>0?.67*Math.sin(vel-a):0)
 if(P.warp){cameraYaw=a;cameraSpeed=0;backTurn=backGoal=0}
 // Kevin: när man backar vrids kameran mjukt runt och tittar bakåt, kör man framåt igen vrids den tillbaka
 {const fwd=vx*Math.cos(a)+vz*Math.sin(a);if(fwd< -1.6)backGoal=Math.PI;else if(fwd>.8)backGoal=0;backTurn+=(backGoal-backTurn)*(1-Math.exp(-dt*2.6))}
 cameraYaw+=Math.atan2(Math.sin(dir-cameraYaw),Math.cos(dir-cameraYaw))*(1-Math.exp(-dt*8))
 cameraSpeed+=(sp-cameraSpeed)*(1-Math.exp(-dt*5))
 const tj=globalThis.KVTJANST?.lastbil(P.loan?.id)&&!(SL.olle&&SL.near(a)),bl=globalThis.KVTJANST?.lastbil(P.loan?.id)||P.loan?.id===globalThis.KVBERGID   // Kevin 0.161: Berglunds lastbil (William 0.169: och åkeriets)
 const hb=P.loan?.id===globalThis.KVHUSBILID   // Kevin 1.37: husbilen är hög, kameran längre bak
 let rush=Math.min(1.17,cameraSpeed/32),dist=tj&&!SL.hooked?(far?20:13.5):bl?(far?28:21):hb?(far?17:12.5):P.rig?.hook?(far?11.5:9.5)+(P.rig.L||5.6)*.75:P.model===8?(far?28:22):P.model===5?(far?22:16):far?11.2:6.52-rush*.64
 cam.fov=(far?60:57)+rush*20
 let wobble=P.shake*.115+rush*rush*.014
 let sway=wobble*Math.sin(64*t)
 
 let angle=cameraYaw+P.orbit+backTurn+(P.rig?.hook?.34:0)
 cam.position.set(x-Math.cos(angle)*dist-sway*Math.sin(angle),hb?(far?9:5.4):P.model===8?(far?12:8.6):P.model===5?(far?10.5:6.6):(far?7.4:3.02-.88*rush)+P.heave*.48+wobble*Math.cos(t*57),z-Math.sin(angle)*dist+sway*Math.cos(angle))
 if(bl)cam.position.y=tj&&!SL.hooked?(far?9.5:6.2):far?12:8.2
 // Kevin 0.64: uppe på vägen över passagen mäts kamerans höjd från vägen, aldrig från tunnelgolvet (annars dök kameran ner och upp)
 // William 0.96: över tunneln mäts kamerans höjd från tunneltaket (fast mark), så att kameran inte dyker ner när man kör över
 const CH=(u,v)=>{const g=H(u,v);if(P.ship)return Math.max(g,KVS.DECK);const top=h+air>2.5?globalThis.KVPIR?.top(u,v):null;return top!=null?Math.max(g,top):g}
 cam.position.y=air*.54+Math.max(.84,cam.position.y+lagom(P.look,.32)*dist)+CH(cam.position.x,cam.position.z)
 if(P.level<.3&&[D.decks[0],D.decks[1]].some(([u,v])=>Math.hypot(x-u,z-v)<19))cam.position.y=Math.min(cam.position.y,h+3.65)
 if(P.level<.3&&h<3.5&&globalThis.KVPIR?.under(x,z))cam.position.y=Math.min(cam.position.y,h+1.95)
 // William 0.96: i luften (till exempel hopp över den öppna bron) följer kameran bilen och stannar inte kvar vid vägen
 // William 0.235: vid en krock fortsätter kameran åt smällens håll och fjädrar tillbaka
 if(P.gx||P.gz){const kg=Math.exp(-dt*5);cam.position.x+=P.gx;cam.position.z+=P.gz;P.gx*=kg;P.gz*=kg;if(Math.hypot(P.gx,P.gz)<.004)P.gx=P.gz=0}
 const carY=h+air;if(free||air>.4)cam.position.y=Math.max(cam.position.y,carY+2.3-.7*rush)
 globalThis.KVSKROT?.kamera(cam.position,x,z,h);globalThis.KVICAGAR?.kamera(cam.position,x,z,h)   // William 0.163: kameran stannar inne i garaget
 let targetAhead=P.rig?.hook?-2.8:4,tx=x+Math.cos(angle)*targetAhead,tz=z+Math.sin(angle)*targetAhead
 cam.lookAt(tx,Math.max(CH(tx,tz)+air*.76+.64+.12*rush,free||air>.4?carY+.5:-1e9),tz);cam.rotateX(uppVrid(P.look,.25));cam.rotateZ(-P.lean*.18+wobble*.048*Math.sin(t*46))}}
 cam.near=!menu&&far===2&&(!P.loan||lanOga(P))&&!P.park&&!P.dock&&!P.craft&&!P.golf&&!P.shop&&!P.aerial&&!P.splash?.06:.12
 if(!menu&&!globalThis.KVM?.watchCam(cam,dt,H)&&globalThis.KVC&&!P.park&&!P.dock&&!P.craft&&!P.golf&&!P.shop&&!P.loan)KVC.cam(cam,P,x,h,z,a,t,dt,H,scene)
 scene.userData.lakeView=!!P.craft&&!P.aerial&&!menu;scene.userData.waveTime=P.day
 scene.userData.aerial=!!P.aerial;scene.fog.density=P.aerial?.0012:.0031
 if(!P.park&&P.under&&!P.aerial&&!P.splash&&!menu&&far!==2){
  let p=subway(D,x,z),d=Math.cos(a-p.angle)>0?1:-1
  let i=Math.max(0,Math.min(p.path.length-1.001,p.index-7*d)),t=i%1
  let behind=p.path[i|0][0].map((k,j)=>k+(p.path[(i|0)+1][0][j]-k)*t)
  let X=x-7*Math.cos(a),Z=z-7*Math.sin(a),q=subway(D,X,Z)
  if(q.dist>1&&q.depth>.05){
   let m=Math.min(1,(q.dist-1)/1.2)
   X+=(behind[0]-X)*m;Z+=(behind[1]-Z)*m
  }
  cam.position.set(X,H(X,Z)+(z< -600?2.16:2.64),Z)
  cam.lookAt(x+2*Math.cos(a),h+(z< -600?1.64:2.15),z+2*Math.sin(a));cam.fov=76
 }
 if(P.craft&&!menu){x=P.x;z=P.z;h=0}
 if(P.shop&&!P.shopAt){x=0;z=0;h=400}
 placeGolf(P.golf)
 if(P.golf){
  [x,z]=P.golf.ball;h=P.golf.y
  scene.fog.density=.0022
 }
 // Gilliniels 0.164: Håll följekameran under taket även på väg ut ur porten.
 if(!menu&&!P.aerial&&!P.shop&&!P.golf&&!P.splash&&!P.craft&&P.level<1&&Math.abs(P.x+250)<23&&Math.abs(P.z+1324)<8){
  const [f,r]=D.batPort(P.x,P.z),near=Math.max(0,Math.min(1,(18-Math.abs(f))/5,(5-Math.abs(r))/2))
  if(near&&(P.park?!P.eye&&!P.closeCam:far!==2)&&!globalThis.KVM?.watchAt()){
   const [u,v]=D.batPort(cam.position.x,cam.position.z)
   const k=Math.min(1,8/Math.max(.01,Math.abs(u-f)),Math.max(0,1.95-Math.abs(r))/Math.max(.01,Math.abs(v-r)))
   cam.position.x+=(P.x-cam.position.x)*(1-k)*near
   cam.position.z+=(P.z-cam.position.z)*(1-k)*near
   cam.position.y-=Math.max(0,cam.position.y-groundAt(D,P.x,P.z)-2.27)*near
   const yaw=P.a+(P.park?P.camA||0:P.orbit||0)
   cam.lookAt(P.x+Math.cos(yaw)*2,groundAt(D,P.x,P.z)+1.16,P.z+Math.sin(yaw)*2)
  }
 }
 // Gilliniels 0.50: Gunga bara spelkameran, inte menyer och kartor.
 if(P.junSway&&!menu&&!P.aerial&&!P.shop&&!P.golf&&!P.splash&&!globalThis.KVM?.watchAt()){
  cam.rotateZ(.047*P.junSway*Math.sin(P.junTime*1.93))
  cam.rotateY(.021*P.junSway*Math.sin(P.junTime*1.37))
 }
 // Isak 0.67: hög (weed från skjulet): kameran gungar långsamt och mjukt
 // Isak 0.70: och zoomar långsamt in och ut (ett varv på ungefär 9 s)
 if(P.hangK&&!menu&&!P.aerial&&!P.golf&&!P.splash){const t=performance.now()/1000;cam.rotateZ(.016*P.hangK*Math.sin(t*.42));cam.rotateY(.008*P.hangK*Math.sin(t*.29))}   // William 1.04: bakis
 // Isak 1.09: synfältet ändras mycket mer, och varje weed till förstärker (P.highN = hur många, P.highPh = var i gungningen man är)
 if(P.highK&&!menu&&!P.aerial&&!P.golf&&!P.splash){const k=P.highK,n=Math.min(6,Math.max(1,P.highN||1))-1,q=P.highPh||0
  cam.rotateZ(.035*k*(1+.6*n)*Math.sin(q*.79));cam.rotateY(.016*k*(1+.5*n)*Math.sin(q*.53))
  cam.fov=Math.max(18,Math.min(138,cam.fov*(1+k*(.36+.07*n)*Math.sin(q)+k*.03*n*Math.sin(q*2.7))))}
 if(P.vrid&&!menu&&!P.aerial&&!P.golf&&!P.splash)cam.rotateZ(P.vrid)   // Isak 1.09: mystisk drink, upp och ner
 if(!menu)globalThis.KVBJ?.kamera(cam)   // Filip 0.158: glider ner till blackjackbordet
 globalThis.KVMOT?.kamera(cam,menu);if(!menu){globalThis.KVBILJ?.kamera(cam);globalThis.KVLAG?.kamera(cam)}   // Oskar 0.192: biljarden, 0.193: när man inreder
 if(!menu)globalThis.KVJET?.kamera(cam,scene)   // Kevin 0.178
 
 if(!menu)globalThis.KVSIXTEN?.kamera(cam,globalThis.KVgubbe?.g)   // Filip 0.200: filmkameran i mysteriet
 cam.updateProjectionMatrix();globalThis.KVRPG?.frame(cam,menu);globalThis.KVVAPEN?.frame(cam,menu);if(!menu)globalThis.KVVARD?.frame(cam);globalThis.KVSNUT?.frame(menu);globalThis.KVSEDLAR?.frame();if(sky)sky.position.copy(cam.position)
 if(nat)nat.tick(cam,P,sunVector,KVT.night,himlen,menu,dt)   // Oskar: natur.js
 LOV.tick(performance.now()/1000,globalThis.KVVADER?.now.vind??.1,menu?null:P,ren,scene,cam);markTick(LOV.visas(),dt);husTick(menu?null:P,dt);icaTick(P,ren,scene,cam,KVT.night||0);mysTick(performance.now()/1000,dt,menu?null:P,KVT.night,scene,cam)   // Oskar 0.249
 if(himlen)himlen.update(performance.now()/1000,cam)   // Andersson 1.27
 sun.position.set(x+sunVector.x*76,h+Math.max(.115,sunVector.y)*76,z+sunVector.z*76);sun.target.position.set(x,h,z)
 // Kevin 1.11: ljuspelare där lastbilsjobbet ska (globalThis.KVJOBMARK = {x,z} från game.js). Syns långt bort och pulserar.
 {const M=globalThis.KVJOBMARK
  if(!jobBeam){const g=new T.Group(),mat=new T.MeshBasicMaterial({color:0xc4fc37,transparent:true,opacity:.45,depthWrite:false,fog:false})
   const pole=new T.Mesh(new T.CylinderGeometry(1.8,1.8,120,12,1,true),mat);pole.position.y=60;g.add(pole)
   const ring=new T.Mesh(new T.RingGeometry(5,6.2,32),new T.MeshBasicMaterial({color:0xc4fc37,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.25;g.add(ring)
   g.userData={mat,ring};g.visible=false;scene.add(g);jobBeam=g}
  jobBeam.visible=!!M&&!menu
  if(M){const t=performance.now()/1000;jobBeam.position.set(M.x,H(M.x,M.z),M.z);jobBeam.userData.mat.opacity=.5+.18*Math.sin(t*3);jobBeam.userData.ring.scale.setScalar(1+.08*Math.sin(t*2.2))}}
 globalThis.KVVADER?.tick(cam,scene,dt,menu)   // Kevin 1.11: vädret (vader.js)
 if(!menu)globalThis.TORN?.bilder(ren,scene,PL)   // Isak 1.13: kameraskärmarna i brotornet
 // Kevin 1.15: selfie. Telefonens skärm visar det frontkameran ser (gubben framifrån, på en arms avstånd). Spelets egen vy ändras inte,
 // och gubben syns i telefonen även i förstaperson. Ritas först, kopieras till telefonen, sedan ritas den vanliga bilden över.
 // Kevin 1.30: fungerar även i bilen, och FaceTime ritar en liten bild 15 gånger i sekunden.
 let selfie=false
 if(!menu&&globalThis.KVselfie?.()==='cam'){if(performance.now()-selfieT>30){selfie=selfieRita(P,null,()=>globalThis.KVP?.frame(view));if(selfie)selfieT=performance.now()}else selfie=!!selfieVem(P)}
 if(!menu&&!ren.cpu&&globalThis.KVP?.face?.()&&performance.now()-faceT>64&&view.width>=240&&view.height>=320){faceT=performance.now();selfieRita(P,[240,320],()=>KVP.faceFrame(view))}
 if(menu&&P.garage&&!P.gar.rum&&!ren.cpu)garageRender(x,h,z,a)
 else ren.render(scene,cam,menu)
 if(!selfie)globalThis.KVP?.frame(view)}
// Kevin 0.193: grafikkortet får alla sina program på en gång och förbereder dem samtidigt, i stället för ett i taget i första bilden
if(!ren.cpu)try{KVT.apply();globalThis.KVVADER?.forbered(scene)
 // sorterna som annars dyker upp först när man kommer till racingbanan (och då stod bilden still en femtedels sekund)
 const prov=new T.Group(),yta=new T.BoxGeometry(),tx=new T.Texture();prov.visible=false
 yta.setAttribute('color',new T.Float32BufferAttribute(new Array(72).fill(1),3))
 for(const m of [new T.MeshPhongMaterial({vertexColors:true,flatShading:true}),new T.MeshPhongMaterial({vertexColors:true,flatShading:true,transparent:true}),new T.MeshPhongMaterial({vertexColors:true}),
  new T.MeshLambertMaterial({map:tx,alphaTest:.5}),new T.MeshBasicMaterial({vertexColors:true})]){const o=new T.Mesh(yta,m);o.receiveShadow=true;prov.add(o)}
 tx.colorSpace=T.SRGBColorSpace;scene.add(prov);ren.compile(scene,cam)}catch(e){console.error(e)}
return draw}
