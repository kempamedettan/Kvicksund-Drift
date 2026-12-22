// Andersson 1.10: vattnet. Bygger på threejs-water-free (Florin Badita, MIT, mappen threejs-water-free/, version 4a2dd82):
// vågorna räknas fram med FFT (JONSWAP-spektrum) och ytan bryter ljuset, så man ser botten nära land. Vattnet speglar
// himlen, och en del av solljuset lyser igenom vågtopparna (subsurface scattering). Biblioteket är byggt för hav,
// så här är vågorna gjorda för Mälaren: korta vågor från vinden över sjön, ingen dyning, och grumligare vatten.
// Himlen kommer från himmel.js (sky.uniforms och sky.time), så att speglingen och himlen alltid är lika.
import * as T from './three.js'
import {Ocean} from './threejs-water-free/core/ocean.js'
import {createWaterMaterial} from './threejs-water-free/material/waterMaterial.js'
import {createOceanGeometry} from './threejs-water-free/geometry/oceanPlane.js'

// Ett lager vågor, 48 m i ruta och 64 punkter (minsta våglängd 1,5 m). Toppen av spektrumet ligger kring 4–5 m våglängd
// (vind 5 m/s över 4 km sjö). waveHeight är den signifikanta våghöjden i meter. foamThreshold högt: inga vita gäss en vanlig dag.
// Ett andra lager med 9 m rutor (14 cm per punkt) gav vitt brus på avstånd: vågtexturerna har inga mipmaps, och biblioteket
// slätar bara ut ytan på kilometerskala (havsavstånd), så de korta vågorna blev mindre än en pixel redan 50–100 m bort.
const SJO={cascades:[
 {size:64,patchSize:48,windSpeed:5,windDir:.5,fetch:4000,gamma:3.3,waveHeight:.2,choppiness:.8,shortWaves:.08,foamThreshold:.97,seed:7}],gerstner:[]}
// Utseendet. extinction: hur fort ljuset dör per meter vatten (röd, grön, blå). Mälaren är grumlig, så botten syns bara nära land.
const LOOK={waterColor:0x16505a,sssColor:0x1a9b7a,foamColor:0xffffff,absorptionColor:[.8,.5,.6],fresnelF0:.02,refractionStrength:.8,
 shoreDepth:1,shoreFoamStrength:.35,foamScale:.6,crestFoam:0,sunShininess:700,sssStrength:.4}
const DAY={waterColor:0x16505a,sssColor:0x1a9b7a,foamColor:0xffffff},DUSK={waterColor:0x244055,sssColor:0xc26a3a,foamColor:0xffe6cf},NIGHT={waterColor:0x06222e,sssColor:0x0e4a52,foamColor:0xc8d6e6}
// Hur mycket som räknas. simSize 64 i stället för bibliotekets 128 (FFT:n körs på processorn varje bildruta).
// detail (småkrusningar som brus) och sparkle (solglitter) lågt, av samma skäl: högt gav vitt brus på avstånd.
const QUALITY={refraction:true,foamDetail:false,clouds:true,detail:.15,sparkle:.5}

export function vatten(scene,sky){
 const ocean=new Ocean(SJO)
 const {material,uniforms:u}=createWaterMaterial({ocean,skyUniforms:sky.uniforms,timeNode:sky.time,preset:LOOK,features:QUALITY})
 const mesh=new T.Mesh(createOceanGeometry({resolution:256,extent:6000,lodPower:3}),material)
 mesh.frustumCulled=false;mesh.name='Vatten';scene.add(mesh)
 const col=Object.fromEntries(Object.keys(DAY).map(k=>[k,[new T.Color(DAY[k]),new T.Color(DUSK[k]),new T.Color(NIGHT[k])]]))
 return {
  mesh,ocean,uniforms:u,
  // vattenytans höjd där (vågorna går upp och ner runt 0)
  height:(x,z)=>ocean.getHeight(x,z),
  light(nt,dusk){const s=dusk*.8;for(const k in col){const [a,b,c]=col[k];u[k].value.copy(a).lerp(b,s).lerp(c,nt)}},
  // varje bildruta: vågorna till tiden t (sekunder), ytan följer kameran (den räcker 6 km åt alla håll)
  update(t,cam){
   ocean.update(t)
   const {x,y,z}=cam.position
   mesh.position.set(x,0,z);u.origin.value.set(x,z)
   const under=y<ocean.getHeight(x,z)?1:0
   u.submerged.value+=(under-u.submerged.value)*.25
  }
 }
}
