// Oskar 0.249: levande trädstammar i testområdet (testband.js): bark, rötter vid marken, böj, och grenar upp i kronan.
// 'stam' = lövträd med grenar (ritas lika stor åt alla håll, storleken är trädets höjd, foten i origo). 'tall', 'granstam' och 'bjork' = rak stam
// som sträcks till rätt längd och bredd. Varje träd får en egen ton efter var det står, mörkare fot och ljusare topp.
// Bilderna är omgjorda från Poly Haven (bark_brown_02, CC0) och laddas först när man går in i området. lov.js visar och släcker.
import * as T from './three.js'
const {sin,cos,PI,exp,max}=Math
export const har=t=>t==='stam'||t==='granstam'||t==='tall'||t==='bjork'
const klar={value:0},tom=()=>{const t=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1,T.RGBAFormat);t.needsUpdate=true;return t}
const bark={value:null},barkN={value:null};let laddat=false
export function ladda(ren){if(laddat)return;laddat=true;let kvar=2
 const hamta=(f,till,srgb)=>new T.TextureLoader().load('./'+f,t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;ren.initTexture?.(t);till.value=t;if(!--kvar)klar.value=1})
 hamta('stam-bark.jpg',bark,true);hamta('stam-bark-n.jpg',barkN,false)}
const ytor={}
function yta(k){if(ytor[k])return ytor[k]
 bark.value||=tom();barkN.value||=tom()
 const m=ytor[k]=new T.MeshLambertMaterial();m.userData.nyckel='stam'+k
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{sBark:bark,sNorm:barkN,sKlar:klar})
  s.vertexShader='attribute vec3 su;varying vec3 vS;varying vec4 vT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vS=su;vT=vec4(.5);
#ifdef USE_INSTANCING
{vec3 q=instanceMatrix[3].xyz;vS.y*=length(instanceMatrix[1].xyz);vT=vec4(fract(sin(dot(q.xz,vec2(12.9898,78.233)))*43758.5453),fract(sin(dot(q.xz,vec2(39.346,11.135)))*24634.6345),fract(q.x*.731+q.z*.417),length(instanceMatrix[1].xyz));}
#endif`)
  s.fragmentShader='uniform sampler2D sBark,sNorm;uniform float sKlar;varying vec3 vS;varying vec4 vT;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec2 u=vec2(vS.x+vT.z*3.,vS.y/1.15+vT.x*5.);vec3 b=texture2D(sBark,u).rgb/vec3(.127,.104,.0625);float l=dot(b,vec3(.33)),h=vS.z;
vec3 ton=vT.x<.25?vec3(1.18,1.2,1.24):vT.x<.5?vec3(1.22,1.,.78):vT.x<.72?vec3(.74,.72,.72):vT.x<.88?vec3(1.02,1.1,.86):vec3(1.42,1.26,1.04);   // grå, varmbrun, mörk, grönaktig, ljus
ton*=.86+.28*vT.y;
${k===2?`float r=texture2D(sBark,vec2(vS.y*.9+vT.x*3.,vS.x*.35)).g/.104,st=smoothstep(.62,.38,r)*(.55+.45*smoothstep(.1,.5,h));
vec3 c=mix(vec3(1.),vec3(.93,.96,1.)*(.9+.12*l),sKlar);c=mix(c,vec3(.09,.085,.08),st*sKlar);c=mix(vec3(.16,.14,.12)*(.5+.6*l),c,mix(1.,smoothstep(.0,.13,h+.03*(l-1.)),sKlar));diffuseColor.rgb*=c;`
:`vec3 c=mix(vec3(1.),mix(vec3(l),b,.55),.92*sKlar);
${k===1?`float t=smoothstep(.3,.58,h+.05*(l-1.));ton=mix(mix(vec3(1.),ton,.6),vec3(2.1,1.12,.68)*(.9+.2*vT.y),t);c=mix(c,vec3(1.)+(c-1.)*.6,t);`:''}
diffuseColor.rgb*=c*ton*mix(.66,1.2,smoothstep(0.,${k===1?'.5':'.55'},h));
float m=(1.-smoothstep(.02,.16,h))*smoothstep(-.2,.7,sin(vS.x*6.283/max(1.,floor(vS.x+1.))+vT.z*6.))*smoothstep(.55,1.25,l);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.115,.03),m*.55*sKlar);`}}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 u=vec2(vS.x+vT.z*3.,vS.y/1.15+vT.x*5.);vec3 t=texture2D(sNorm,u).xyz*2.-1.;t.xy*=${k===2?'.35':'1.15'}*sKlar;
vec3 e=dFdx(-vViewPosition),f=dFdy(-vViewPosition),N=normal,x=cross(f,N),y=cross(N,e);vec2 p=dFdx(u),q=dFdy(u);
vec3 A=x*p.x+y*q.x,B=x*p.y+y*q.y;float d=max(dot(A,A),dot(B,B)),g=d==0.?0.:inversesqrt(d);normal=normalize(A*(t.x*g)+B*(t.y*g)+N*t.z);}`)}
 m.userData.egen=m.onBeforeCompile;m.customProgramCacheKey=()=>'stam'+k;return m}

// ett rör genom punkterna P [x,y,z,radie], n sidor. su = [varv runt, längd uppåt, höjd 0-1]
function ror(ut,P,n,varv,hojd,form=()=>1){
 const R=[];let L=0;P.forEach((p,i)=>{const a=P[max(0,i-1)],b=P[Math.min(P.length-1,i+1)],D=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),U=new T.Vector3(1,0,0);if(Math.abs(D.x)>.8)U.set(0,0,1)
  const X=U.addScaledVector(D,-U.dot(D)).normalize(),Z=D.clone().cross(X).negate();if(i)L+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1],p[2]-P[i-1][2])
  const ring=[];for(let j=0;j<=n;j++){const v=j/n*2*PI,r=p[3]*form(v,i);const N=X.clone().multiplyScalar(cos(v)).addScaledVector(Z,sin(v));ring.push([[p[0]+N.x*r,p[1]+N.y*r,p[2]+N.z*r],N,[j/n*varv,L,hojd(p[1])]])}R.push(ring)})
 const bas=ut.p.length/3;for(const g of R)for(const [q,N,s] of g){ut.p.push(...q);ut.n.push(N.x,N.y,N.z);ut.s.push(...s)}
 for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=bas+i*(n+1)+j,b=a+1,c=a+n+1,d=c+1;ut.i.push(a,c,b,b,c,d)}}
function klar_(ut,k){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ut.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(ut.n,3));g.setAttribute('su',new T.Float32BufferAttribute(ut.s,3));g.setIndex(ut.i)
 // trianglarna ska vändas utåt
 const p=ut.p,I=ut.i;for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i],I[i+1],I[i+2]].map(q=>new T.Vector3(p[q*3],p[q*3+1],p[q*3+2])),N=new T.Vector3(ut.n[I[i]*3]+ut.n[I[i+1]*3]+ut.n[I[i+2]*3],ut.n[I[i]*3+1]+ut.n[I[i+1]*3+1]+ut.n[I[i+2]*3+1],ut.n[I[i]*3+2]+ut.n[I[i+1]*3+2]+ut.n[I[i+2]*3+2]);if(b.sub(a).cross(c.sub(a)).dot(N)<0)[I[i+1],I[i+2]]=[I[i+2],I[i+1]]}
 g.setIndex(I);g.userData={lov:true,hus:true,mat:yta(k)};return g}
const rot=(k,a)=>(v,i)=>1+k*exp(-i*.95)*(.5+.5*cos(a*v+.7))+.05*sin(3*v+i*1.3)
function lovstam(){const ut={p:[],n:[],s:[],i:[]},H=y=>y,mitt=t=>[.022*sin(t*3.4+.4)-.0085,.46*t,.018*sin(t*2.7+1.9)-.017]
 const P=[-.05,0,.05,.12,.24,.4,.58,.78,1].map(t=>[...mitt(t),.0235*(1-.42*max(0,t))+.012*exp(-max(0,t)*13)]);ror(ut,P,10,1,H,rot(.55,5))
 const top=mitt(1);ror(ut,[[...top,.0137],[top[0]+.012,.55,top[2]-.01,.0105],[top[0]-.006,.65,top[2]+.012,.007],[top[0]+.012,.79,top[2],.002]],6,1,H)
 for(let i=0;i<7;i++){const t=.55+.44*(i/6),a=i*2.4+.5,q=mitt(t),L=.23-.05*(i/6)+.03*sin(i*3),X=cos(a),Z=sin(a),r=.0115-.004*(i/6),pt=(u,dy,v=0)=>[q[0]+cos(a+v)*L*u,q[1]+dy,q[2]+sin(a+v)*L*u]
  const G=[[...pt(0,-.012),r*1.15],[...pt(.22,.03),r],[...pt(.5,.088,.12),r*.74],[...pt(.78,.135,-.06),r*.46],[...pt(1,.2,.08),r*.15]];ror(ut,G,5,1,H)
  for(const [f,v,l] of [[2,.8,.1],[3,-.85,.075]]){const s=G[f];ror(ut,[[s[0],s[1],s[2],r*.5],[s[0]+cos(a+v)*l*.55,s[1]+.03,s[2]+sin(a+v)*l*.55,r*.34],[s[0]+cos(a+v)*l,s[1]+.085,s[2]+sin(a+v)*l,r*.1]],4,1,H)}}
 return klar_(ut,0)}
function rakstam(k){const ut={p:[],n:[],s:[],i:[]}
 const P=[0,.02,.06,.14,.3,.48,.66,.84,1].map(t=>[k===0?0:.55*sin(t*3.6)*t+.25*sin(t*8)*t*(1-t),t-.5,k===0?0:.5*sin(t*2.9+1)*t*(1-t)*1.6,.5*(1-(k===0?.3:.55)*t)+.17*exp(-t*22)])
 ror(ut,P,10,1,y=>y+.5,rot(k===2?.2:.4,5));return klar_(ut,k)}
const F={}
export const geo=t=>F[t]||=t==='stam'?lovstam():rakstam(t==='tall'?1:t==='bjork'?2:0)
