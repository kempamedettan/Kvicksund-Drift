// Oskar: en kantig himmel i samma stil som resten av världen. Kupolen är av trekanter med en färg var, solen är en månghörning och
// molnen är riktiga klumpar av kantiga bollar som driver med vinden. Samma funktioner utåt som himmel.js (light, horizon, update).
import * as T from './three.js'

const DAY={zenithColor:0x2f7fd0,horizonColor:0xc9e4f4,groundColor:0x35506a,sunColor:0xfff0cf,cloudColor:0xffffff}
const DUSK={zenithColor:0x33407f,horizonColor:0xffa268,groundColor:0x402b34,sunColor:0xff8a3c,cloudColor:0xffcfae}
const NIGHT={zenithColor:0x060a14,horizonColor:0x16243a,groundColor:0x05080d,sunColor:0xaecbff,cloudColor:0x27324c}
const COLORS=Object.keys(DAY),R=1100,LADA=1700,MOLN=33

const KUPOL_V=`attribute vec3 mitt;uniform vec3 sunDirection,sunColor,zenithColor,horizonColor,groundColor;uniform float night,gra,storm;varying vec3 vF,vD;
void main(){vec3 d=normalize(mitt);float up=max(d.y,0.),s=fract(sin(dot(d,vec3(12.9898,78.233,37.719)))*43758.5453)-.5;
 up=clamp(up+s*.05*smoothstep(.02,.2,up),0.,1.);   // lite olika ljusa trekanter
 vec3 c=mix(horizonColor*1.12,zenithColor,pow(up,.55));
 float k=max(dot(d,sunDirection),0.);c+=sunColor*(pow(k,7.)*.2+pow(k,40.)*.22)*(1.-night);
 c=mix(c,mix(vec3(.50,.54,.57),vec3(.27,.31,.36),pow(up,.6))*(1.-.93*night),gra*.72);c*=1.-.42*storm*(1.-.6*exp(-up*9.));   // mulet: samma grå som dimman i vader.js
 c=mix(groundColor,c,smoothstep(-.45,-.25,d.y));   // samma ljusa dis en bit under horisonten, så att det inte blir mörkt när man ser den från hög höjd
 
 vF=c;vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const KUPOL_F=`uniform float night;varying vec3 vF,vD;
void main(){vec3 c=vF,d=normalize(vD);
 if(night>.5&&d.y>.03){vec3 q=floor(d*170.);float r=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);
  c+=vec3(.9,.92,1.)*step(.9968,r)*smoothstep(.03,.15,d.y)*smoothstep(.5,.9,night)*(fract(r*97.)*.6+.4);}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
const MOLN_V=`attribute vec4 moln;attribute float vrid;uniform float time,gra;varying vec3 vP;varying float vB,vD;
void main(){vec2 b=moln.xy+vec2(time*2.6,time*1.1);vec2 m=b+${LADA}.*floor((cameraPosition.xz-b)/${LADA}.+.5);
 float d=distance(m,cameraPosition.xz),s=moln.w*(1.-smoothstep(${(LADA*.37).toFixed(1)},${(LADA*.46).toFixed(1)},d))*(1.+.35*gra),c=cos(vrid),e=sin(vrid);
 vec3 p=position*s;vP=vec3(m.x+c*p.x-e*p.z,moln.z+p.y,m.y+e*p.x+c*p.z);vB=position.y;vD=d;
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`
const MOLN_F=`uniform vec3 sunDirection,sunColor,zenithColor,horizonColor,cloudColor;uniform float night,gra,storm;varying vec3 vP;varying float vB,vD;
void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(n,cameraPosition-vP)<0.)n=-n;
 float l=clamp(.55+.45*dot(n,normalize(sunDirection+vec3(0.,.35,0.))),0.,1.);
 vec3 skugga=mix(cloudColor*.62,zenithColor,.22),c=mix(skugga,cloudColor,smoothstep(.12,.85,l)*.8+.2*smoothstep(-.02,.25,vB));
 c=mix(c,vec3(.36,.39,.42)*(1.-.9*night)*(.8+.3*l),gra*.75);
 c=mix(c,horizonColor*1.05,smoothstep(250.,800.,vD)*.72*(1.-gra*.5));c*=1.-.45*storm;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`

export function himmel(scene){
 const u={sunDirection:{value:new T.Vector3(.3,.5,-.6).normalize()},time:{value:0},night:{value:0},gra:{value:0},storm:{value:0}}
 for(const k of COLORS)u[k]={value:new T.Color(DAY[k])}
 let s=91;const slump=()=>(s=s*16807%2147483647)/2147483647
 // kupolen
 const g=new T.IcosahedronGeometry(R,9),p=g.attributes.position,mitt=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i+=3)for(let k=0;k<3;k++){const v=(p.array[i*3+k]+p.array[i*3+3+k]+p.array[i*3+6+k])/3;mitt[i*3+k]=mitt[i*3+3+k]=mitt[i*3+6+k]=v}
 g.setAttribute('mitt',new T.BufferAttribute(mitt,3))
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:KUPOL_V,fragmentShader:KUPOL_F,side:T.BackSide,depthWrite:false,precision:'highp'}))
 mesh.frustumCulled=false;mesh.renderOrder=-5
 // solen: en åttahörning med två svaga ringar utanför
 const sol=new T.Group(),skivor=[[34,8,1],[52,9,.3],[80,10,.14]].map(([r,n,o],i)=>{const m=new T.Mesh(new T.CircleGeometry(r,n),new T.MeshBasicMaterial({transparent:true,opacity:o,depthWrite:false,fog:false}));m.position.z=-i;m.renderOrder=-4;m.frustumCulled=false;m.userData.o=o;sol.add(m);return m})
 // molnen: tre olika klumpar, platt undersida
 const ico=new T.IcosahedronGeometry(1,1).attributes.position.array,former=[0,1,2].map(()=>{const ut=[],n=6+Math.floor(slump()*3)
  for(let i=0;i<n;i++){const t=n>1?i/(n-1)*2-1:0,r=(.17+.17*slump())*(1.15-.6*t*t),x=t*.62,z=(slump()-.5)*.36,y=r*(.42+slump()*.4),a=slump()*6,c=Math.cos(a),e=Math.sin(a)
   for(let j=0;j<ico.length;j+=3)ut.push(x+(ico[j]*c-ico[j+2]*e)*r,Math.max(0,y+ico[j+1]*r*.85),z+(ico[j]*e+ico[j+2]*c)*r)}
  return ut})
 const molnmat=new T.ShaderMaterial({uniforms:u,vertexShader:MOLN_V,fragmentShader:MOLN_F,side:T.DoubleSide,precision:'highp'})
 const moln=former.map((ut,i)=>{const g=new T.InstancedBufferGeometry(),n=Math.ceil(MOLN/3),a=new Float32Array(n*4),v=new Float32Array(n)
  for(let j=0;j<n;j++){a.set([slump()*LADA,slump()*LADA,185+slump()*140,60+slump()*95],j*4);v[j]=(slump()-.5)*1.2}
  g.setAttribute('position',new T.Float32BufferAttribute(ut,3));g.setAttribute('moln',new T.InstancedBufferAttribute(a,4));g.setAttribute('vrid',new T.InstancedBufferAttribute(v,1));g.instanceCount=n
  const m=new T.Mesh(g,molnmat);m.frustumCulled=false;m.renderOrder=-3;return m})
 scene.add(mesh,sol,...moln)
 const col=Object.fromEntries(COLORS.map(k=>[k,[new T.Color(DAY[k]),new T.Color(DUSK[k]),new T.Color(NIGHT[k])]]))
 return {uniforms:u,mesh,
  light(sun,nt,dusk){const s=dusk*.9
   u.sunDirection.value.copy(sun);for(const k of COLORS){const [a,b,c]=col[k];u[k].value.copy(a).lerp(b,s).lerp(c,nt)}u.night.value=nt},
  horizon(target){return target.copy(u.horizonColor.value).multiplyScalar(1.12)},
  update(t,cam){
   u.time.value=(globalThis.KVM?.now?.()??Date.now())/1000%200000;{const W=globalThis.KVVADER?.now;u.gra.value=W?.cloud||0;u.storm.value=u.gra.value*Math.min(1,Math.max(0,((W?.vind||0)-.5)/.35))}   // samma moln för alla i rummet
   const c=cam.position,d=u.sunDirection.value,syns=(1-u.night.value)*(1-u.gra.value*.9);mesh.position.copy(c)
   sol.visible=syns>.02&&d.y>-.1;sol.position.copy(c).addScaledVector(d,1000);sol.lookAt(c)
   for(const m of skivor){m.material.color.copy(u.sunColor.value);m.material.opacity=m.userData.o*syns}
   const upp=!scene.userData.aerial&&c.y<130;for(const m of moln)m.visible=upp}
 }
}
