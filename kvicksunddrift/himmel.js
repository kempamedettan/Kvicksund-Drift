// Andersson 1.10: himlen. Bygger på himlen i threejs-water-free (Florin Badita, MIT, mappen threejs-water-free/, version
// 4a2dd82): atmosfär från horisont till zenit, solen med glans och moln som rör sig. Egna tillägg här: stjärnorna från
// den gamla himlen, dag, skymning och natt efter var solen står i Kvicksund (KVT i world.js), och horisontens färg till
// dimman, så att land och vatten långt bort går över i himlen utan kant.
// Vattnet (vatten.js) speglar samma himmel: det får uniforms och time härifrån. Mer än så hänger filerna inte ihop.
import * as T from './three.js'
import {uniform,normalize,positionWorld,cameraPosition,max,floor,fract,sin,dot,vec3,step,smoothstep} from 'three/tsl'
import {createSkyUniforms,skyColor} from './threejs-water-free/material/sky.js'

// Färgerna vid dag, skymning och natt. De blandas varje bildruta, som ljuset i KVT.apply.
// rayleigh styr glorian runt solen. Lägre än i biblioteket: spelet har ingen tonmappning (biblioteket använder ACES), så
// glorian klipptes till vitt över halva himlen när man tittade mot en lågt stående sol.
const DAY={zenithColor:0x2a6fc0,horizonColor:0xcfe4f5,groundColor:0x35506a,sunColor:0xfff1da,cloudColor:0xffffff,sunIntensity:1,rayleigh:.5,exposure:1}
const DUSK={zenithColor:0x2b3a76,horizonColor:0xff9d5c,groundColor:0x402b34,sunColor:0xff8a3c,cloudColor:0xffd9b0,sunIntensity:1.3,rayleigh:.7,exposure:1}
const NIGHT={zenithColor:0x05080f,horizonColor:0x16243a,groundColor:0x05080d,sunColor:0xaecbff,cloudColor:0x2a3550,sunIntensity:0,rayleigh:.6,exposure:.9}
const COLORS=['zenithColor','horizonColor','groundColor','sunColor','cloudColor'],NUMBERS=['sunIntensity','rayleigh','exposure']
const RADIUS=1100   // kameran ser 1300 m (cam.far i world.js), så kupolen måste ligga innanför. Färgen beror bara på riktningen.

export function himmel(scene){
 const u=createSkyUniforms({...DAY,cloudCoverage:.3,cloudSpeed:.006}),time=uniform(0),night=uniform(0)
 const dir=normalize(positionWorld.sub(cameraPosition))
 // stjärnorna, samma som i den gamla himlen: var 300:e ruta i ett rutnät över himlen lyser, starkare ju mörkare det är
 const q=floor(dir.mul(230)),r=fract(sin(dot(q,vec3(12.9898,78.233,37.719))).mul(43758.5453))
 const stars=vec3(.9,.92,1).mul(step(.9965,r)).mul(smoothstep(.03,.15,max(dir.y,0))).mul(smoothstep(.5,.9,night)).mul(fract(r.mul(97)).mul(.6).add(.4))
 const mat=new T.MeshBasicNodeMaterial();mat.side=T.BackSide;mat.depthWrite=false;mat.fog=false
 mat.colorNode=skyColor(dir,u,time,true).add(stars)
 const mesh=new T.Mesh(new T.SphereGeometry(RADIUS,48,32),mat);mesh.frustumCulled=false;mesh.renderOrder=-5
 scene.add(mesh)
 const col=Object.fromEntries(COLORS.map(k=>[k,[new T.Color(DAY[k]),new T.Color(DUSK[k]),new T.Color(NIGHT[k])]]))
 return {
  uniforms:u,time,mesh,
  // sun: riktningen mot solen (sunVector). nt: 0 dag, 1 natt. dusk: 0–1, störst när solen står vid horisonten.
  light(sun,nt,dusk){
   const s=dusk*.9
   u.sunDirection.value.copy(sun)
   for(const k of COLORS){const [a,b,c]=col[k];u[k].value.copy(a).lerp(b,s).lerp(c,nt)}
   for(const k of NUMBERS)u[k].value=(DAY[k]+(DUSK[k]-DAY[k])*s)*(1-nt)+NIGHT[k]*nt
   night.value=nt
  },
  // himlens färg precis vid horisonten (bort från solen): horisontfärgen plus diset i skyColor, gånger exposure
  horizon(target){return target.copy(u.horizonColor.value).multiplyScalar(1.15*u.exposure.value)},
  update(t,cam){time.value=t;mesh.position.copy(cam.position)}
 }
}
