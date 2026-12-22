// Andersson 1.27: himlen. Atmosfär från horisont till zenit, solen med gloria och glans, dis vid horisonten och moln som rör
// sig. Översatt rad för rad till GLSL från material/sky.js och material/noise.js i github.com/baditaflorin/threejs-water-free
// (Florin Badita, MIT, commit 4a2dd82; licensen i threejs-water-free-LICENSE.txt). Biblioteket är skrivet i TSL, som bara
// three.js r181 och WebGPURenderer kan rita, och det laggade på Oskars Mac. Den här versionen är en vanlig ShaderMaterial
// som WebGLRenderer i spelets three.js (r166) ritar. Egna tillägg: stjärnorna från den gamla himlen, dag, skymning och natt
// efter var solen står i Kvicksund (KVT i world.js), och horisontens färg till dimman, så att land och vatten långt bort går
// över i himlen utan kant.
import * as T from './three.js'

// Färgerna vid dag, skymning och natt. De blandas varje bildruta, som ljuset i KVT.apply.
// rayleigh styr glorian runt solen. Lägre än i biblioteket: spelet har ingen tonmappning (biblioteket använder ACES), så
// glorian klipptes till vitt över halva himlen när man tittade mot en lågt stående sol.
const DAY={zenithColor:0x2a6fc0,horizonColor:0xcfe4f5,groundColor:0x35506a,sunColor:0xfff1da,cloudColor:0xffffff,sunIntensity:1,rayleigh:.5,exposure:1}
const DUSK={zenithColor:0x2b3a76,horizonColor:0xff9d5c,groundColor:0x402b34,sunColor:0xff8a3c,cloudColor:0xffd9b0,sunIntensity:1.3,rayleigh:.7,exposure:1}
const NIGHT={zenithColor:0x05080f,horizonColor:0x16243a,groundColor:0x05080d,sunColor:0xaecbff,cloudColor:0x2a3550,sunIntensity:0,rayleigh:.6,exposure:.9}
const COLORS=['zenithColor','horizonColor','groundColor','sunColor','cloudColor'],NUMBERS=['sunIntensity','rayleigh','exposure']
const RADIUS=1100   // kameran ser 1300 m (cam.far i world.js), så kupolen måste ligga innanför. Färgen beror bara på riktningen.

const VERT=`varying vec3 vDir;
void main(){vec4 w=modelMatrix*vec4(position,1.);vDir=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}`

// Samma steg och tal som skyColor() i sky.js och fbm() i noise.js.
const FRAG=`uniform vec3 sunDirection,sunColor,zenithColor,horizonColor,groundColor,cloudColor;
uniform float sunIntensity,rayleigh,cloudCoverage,cloudSpeed,exposure,time,night;
varying vec3 vDir;
float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float valueNoise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
 return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),u.x),mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){return valueNoise(p)*.5+valueNoise(p*2.)*.25+valueNoise(p*4.)*.125+valueNoise(p*8.)*.0625;}
void main(){
 vec3 dir=normalize(vDir);float up=clamp(dir.y,0.,1.);
 // gradient från horisont till zenit, och under horisonten mot markens färg
 vec3 sky=mix(horizonColor,zenithColor,pow(up,.42));
 vec3 ground=mix(groundColor,horizonColor,smoothstep(-.15,0.,dir.y));
 vec3 color=mix(ground,sky,smoothstep(-.02,.06,dir.y));
 // solen: gloria (Rayleigh), glans och skiva
 float cosT=max(dot(dir,sunDirection),0.);
 color+=sunColor*(pow(cosT,8.)*rayleigh*.6)*(.75*(cosT*cosT+1.));
 color+=sunColor*(pow(cosT,256.)*.5+smoothstep(.9996,.9998,cosT)*8.)*sunIntensity;
 // dis mot horisonten
 color+=horizonColor*(exp(-3.*up)*.15);
 // moln som rör sig, projicerade på övre halvan av himlen och ljusare mot solen
 // Bruset (fyra lager per pixel) räknas bara över horisonten: under dir.y .04 är molnmasken ändå noll.
 if(dir.y>.04){
  float cloudMask=smoothstep(.04,.35,dir.y);
  vec2 proj=dir.xz/max(dir.y,.08),motion=vec2(time*cloudSpeed,time*cloudSpeed*.6);
  float cloud=smoothstep(1.-cloudCoverage,1.-cloudCoverage+.25,fbm(proj*1.6+motion))*cloudMask;
  color=mix(color,mix(cloudColor*.55,cloudColor,smoothstep(0.,.6,cosT)),cloud*.9);
 }
 color*=exposure;
 // stjärnorna, samma som i den gamla himlen: var 300:e ruta i ett rutnät över himlen lyser, starkare ju mörkare det är
 vec3 q=floor(dir*230.);float r=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);
 color+=vec3(.9,.92,1.)*step(.9965,r)*smoothstep(.03,.15,max(dir.y,0.))*smoothstep(.5,.9,night)*(fract(r*97.)*.6+.4);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`

export function himmel(scene){
 const u={sunDirection:{value:new T.Vector3(.3,.5,-.6).normalize()},cloudCoverage:{value:.3},cloudSpeed:{value:.006},time:{value:0},night:{value:0}}
 for(const k of COLORS)u[k]={value:new T.Color(DAY[k])}
 for(const k of NUMBERS)u[k]={value:DAY[k]}
 // highp: bruset och stjärnorna räknar med sin() av stora tal, som blir randiga med lägre precision (t.ex. på mobiler).
 // colorspace_fragment sist i FRAG gör om till sRGB som spelets andra material; annars blir himlen för mörk mot dimman.
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:FRAG,side:T.BackSide,depthWrite:false,precision:'highp'})
 const mesh=new T.Mesh(new T.SphereGeometry(RADIUS,48,32),mat);mesh.frustumCulled=false;mesh.renderOrder=-5
 scene.add(mesh)   // direkt i scenen, inte i en Group (soft.js går igenom grupper)
 const col=Object.fromEntries(COLORS.map(k=>[k,[new T.Color(DAY[k]),new T.Color(DUSK[k]),new T.Color(NIGHT[k])]]))
 return {
  uniforms:u,mesh,
  // sun: riktningen mot solen (sunVector). nt: 0 dag, 1 natt. dusk: 0–1, störst när solen står vid horisonten.
  light(sun,nt,dusk){
   const s=dusk*.9
   u.sunDirection.value.copy(sun)
   for(const k of COLORS){const [a,b,c]=col[k];u[k].value.copy(a).lerp(b,s).lerp(c,nt)}
   for(const k of NUMBERS)u[k].value=(DAY[k]+(DUSK[k]-DAY[k])*s)*(1-nt)+NIGHT[k]*nt
   u.night.value=nt
  },
  // himlens färg precis vid horisonten (bort från solen): horisontfärgen plus diset, gånger exposure
  horizon(target){return target.copy(u.horizonColor.value).multiplyScalar(1.15*u.exposure.value)},
  update(t,cam){u.time.value=t;mesh.position.copy(cam.position)}
 }
}
