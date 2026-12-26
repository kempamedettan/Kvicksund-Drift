// Oskar: himlen i samma kantiga stil som resten av världen. Från 0.217 är bakgrunden en slät färgskala utan trekanter, så att den inte
// ser ut som insidan av en kupol. Det kantiga är molnen: riktiga klumpar som ligger på rad hela vägen bort mot horisonten.
// Kameran ser bara 1300 m, så det som ligger längre bort dras in rakt mot kameran. På skärmen blir det exakt lika stort och på samma ställe.
// Himlen ritas först och djupet nollställs efter molnen, så att allt i världen (även flygplan långt bort) hamnar framför dem.
// Samma funktioner utåt som himmel.js (light, horizon, update).
import * as T from './three.js'

const DAY={zenithColor:0x2f7fd0,horizonColor:0xc9e4f4,groundColor:0x35506a,sunColor:0xfff0cf,cloudColor:0xffffff}
const DUSK={zenithColor:0x33407f,horizonColor:0xffa268,groundColor:0x402b34,sunColor:0xff8a3c,cloudColor:0xffcfae}
const NIGHT={zenithColor:0x060a14,horizonColor:0x16243a,groundColor:0x05080d,sunColor:0xaecbff,cloudColor:0x27324c}
const COLORS=Object.keys(DAY),R=1100
const LADA=9000,RUTOR=10,SLOJA=16000   // molnen upprepas var LADA:e meter, ett per ruta. Slöjmolnen ligger högre och glesare

const FARG=`uniform vec3 sunDirection,sunColor,zenithColor,horizonColor,groundColor,cloudColor;uniform float night,gra,storm,time;
vec3 himlen(vec3 d){float up=max(d.y,0.);
 vec3 c=mix(horizonColor*1.12,zenithColor,(1.-exp(-3.*up))/.9502);
 float k=max(dot(d,sunDirection),0.);c=mix(c,horizonColor*1.12,(pow(k,5.)*.2+pow(k,34.)*.3)*(1.-night));c=mix(c,sunColor*1.1,pow(k,420.)*.6*(1.-night));
 c=mix(c,mix(vec3(.50,.54,.57),vec3(.27,.31,.36),pow(up,.6))*(1.-.93*night),gra*.72);c*=1.-.42*storm*(1.-.6*exp(-up*9.));   // mulet: samma grå som dimman i vader.js
 return mix(groundColor,c,smoothstep(-.45,-.25,d.y));}   // samma ljusa dis en bit under horisonten, så att det inte blir mörkt när man ser den från hög höjd
`
const NARA=`vec3 nara(vec3 v){float d=length(v);return v*(20.+900.*(1.-exp(-d/2500.)))/d;}   // dras in, men i rätt ordning
`
const BAK_V=`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`
const BAK_F=FARG+`varying vec3 vD;
void main(){vec3 d=normalize(vD),c=himlen(d);
 if(night>.5&&d.y>.03){vec3 q=floor(d*170.);float r=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);
  c+=vec3(.9,.92,1.)*step(.9968,r)*smoothstep(.03,.15,d.y)*smoothstep(.5,.9,night)*(fract(r*97.)*.6+.4)*(1.-gra*.9);
  q=floor(d*430.);r=fract(sin(dot(q,vec3(39.346,11.135,83.155)))*43758.5453);c+=vec3(.75,.82,1.)*step(.9975,r)*smoothstep(.03,.25,d.y)*smoothstep(.6,1.,night)*(fract(r*53.)*.5+.15)*(1.-gra*.9);}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;   // annars syns ränder i den släta färgskalan
}`
const MOLN_V=FARG+NARA+`attribute vec4 moln;attribute vec2 vrid;varying vec3 vP,vH;varying float vB,vS;
void main(){vec2 b=moln.xy+vec2(time*2.6,time*1.1),m=b+${LADA}.*floor((cameraPosition.xz-b)/${LADA}.+.5);
 float d=distance(m,cameraPosition.xz),s=moln.w*(1.-smoothstep(${LADA*.42}.,${LADA*.5}.,d))*smoothstep(0.,.12,.62+.5*gra-vrid.y)*(1.+.95*gra),c=cos(vrid.x),e=sin(vrid.x);
 vec3 p=position*vec3(s,s*(1.-.4*gra),s);vP=vec3(m.x+c*p.x-e*p.z,moln.z+p.y,m.y+e*p.x+c*p.z);vB=position.y;
 vec3 v=vP-cameraPosition;vH=himlen(normalize(v));vS=1.-exp(-max(0.,d-500.)/2600.);
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*nara(v),1.);}`
const MOLN_F=FARG+`varying vec3 vP,vH;varying float vB,vS;
void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP))),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;
 float l=clamp(.5+.5*dot(n,normalize(sunDirection+vec3(0.,.35,0.))),0.,1.);
 vec3 skugga=mix(cloudColor*.72,zenithColor,.2),c=mix(skugga,cloudColor,smoothstep(.15,.8,l)*.72+.28*smoothstep(0.,.4,vB));
 c+=sunColor*pow(max(dot(-v,sunDirection),0.),12.)*.16*(1.-night);
 c=mix(c,vec3(.36,.39,.42)*(1.-.9*night)*(.8+.3*l),gra*.75);c*=1.-.45*storm;
 gl_FragColor=vec4(mix(c,vH,vS*.86),1.);
 #include <colorspace_fragment>
}`
const SLOJ_V=FARG+NARA+`attribute float ton;attribute vec2 mitt;varying vec4 vF;
void main(){vec2 q=mitt+vec2(time*4.,time*1.7);vec3 p=position;p.xz+=q+${SLOJA}.*floor((cameraPosition.xz-q)/${SLOJA}.+.5);
 vec3 v=p-cameraPosition,h=himlen(normalize(v));float d=length(p.xz-position.xz-cameraPosition.xz);
 vF=vec4(mix(cloudColor,h,.25),ton*(1.-smoothstep(3000.,7500.,d))*(1.-gra)*(1.-.75*night));gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*nara(v),1.);}`
const SLOJ_F=`varying vec4 vF;void main(){gl_FragColor=vF;
 #include <colorspace_fragment>
}`

export function himmel(scene){
 const u={sunDirection:{value:new T.Vector3(.3,.5,-.6).normalize()},time:{value:0},night:{value:0},gra:{value:0},storm:{value:0}}
 for(const k of COLORS)u[k]={value:new T.Color(DAY[k])}
 let s=91;const slump=()=>(s=s*16807%2147483647)/2147483647
 // bakgrunden
 const mesh=new T.Mesh(new T.SphereGeometry(R,24,16),new T.ShaderMaterial({uniforms:u,vertexShader:BAK_V,fragmentShader:BAK_F,side:T.BackSide,depthWrite:false,precision:'highp'}))
 mesh.frustumCulled=false;mesh.renderOrder=-5
 // solen: en tiohörning. Skenet runt den ligger i bakgrundens färg
 const sol=new T.Mesh(new T.CircleGeometry(32,10),new T.MeshBasicMaterial({blending:T.CustomBlending,depthWrite:false,depthTest:false,fog:false}));sol.renderOrder=-4;sol.frustumCulled=false
 // molnen: stackmoln med platt undersida, höga på mitten. Undersidan plattas till, och trekanter som ligger inne i en annan boll tas bort
 const ico=new T.IcosahedronGeometry(1,1).attributes.position.array
 const former=[0,1,2,3,4].map(()=>{const bollar=[],n=8+Math.floor(slump()*4),sned=(slump()-.5)*.5
  for(let i=0;i<n;i++){const t=i/(n-1)*2-1,topp=Math.max(0,1-(t-sned)*(t-sned)*1.5),r=.13+.17*topp*(.6+.4*slump())+.03*slump();bollar.push([t*.72,r*(.25+slump()*.3)+topp*.1*slump(),(slump()-.5)*.42,r,slump()*6])}
  for(let i=0;i<3;i++)bollar.push([sned*.72+(slump()-.5)*.4,.2+slump()*.14,(slump()-.5)*.2,.13+slump()*.09,slump()*6])
  const ut=[]
  bollar.forEach(([x,y,z,r,a],i)=>{const c=Math.cos(a),e=Math.sin(a)
   for(let j=0;j<ico.length;j+=9){const h=[];for(let k=0;k<9;k+=3){const X=ico[j+k],Y=ico[j+k+1],Z=ico[j+k+2];h.push(x+(X*c-Z*e)*r,y+Y*r*.9,z+(X*e+Z*c)*r)}
    const inne=bollar.some(([X,Y,Z,Q],k)=>k!==i&&[0,3,6].every(o=>Math.hypot(h[o]-X,(h[o+1]-Y)/.9,h[o+2]-Z)<Q*.92));if(!inne)ut.push(...h.map((v,o)=>o%3===1&&v<0?v*.22:v))}})
  return ut})
 const molnmat=new T.ShaderMaterial({uniforms:u,vertexShader:MOLN_V,fragmentShader:MOLN_F,side:T.DoubleSide,precision:'highp'}),platser=former.map(()=>[])
 for(let i=0;i<RUTOR*RUTOR;i++)platser[Math.floor(slump()*5)].push([((i%RUTOR)+.1+.8*slump())*LADA/RUTOR,(Math.floor(i/RUTOR)+.1+.8*slump())*LADA/RUTOR,330+slump()*130,170+slump()*slump()*330,(slump()-.5)*1.6,slump()])
 const moln=former.map((ut,i)=>{const g=new T.InstancedBufferGeometry(),q=platser[i]
  g.setAttribute('position',new T.Float32BufferAttribute(ut,3));g.setAttribute('moln',new T.InstancedBufferAttribute(new Float32Array(q.flatMap(v=>v.slice(0,4))),4));g.setAttribute('vrid',new T.InstancedBufferAttribute(new Float32Array(q.flatMap(v=>v.slice(4))),2));g.instanceCount=q.length
  const m=new T.Mesh(g,molnmat);m.frustumCulled=false;m.renderOrder=-3.5+i*.01;return m})
 moln.at(-1).onAfterRender=ren=>ren.clearDepth()
 // slöjmoln högt upp: tunna stråk i knippen som tonar ut i kanterna och pekar åt samma håll
 {const pos=[],ton=[],mitt=[]
  for(let i=0;i<26;i++){const x=slump()*SLOJA,z=slump()*SLOJA,y=1500+slump()*500,a=.4+(slump()-.5)*.3,c=Math.cos(a),e=Math.sin(a)
   for(let j=0;j<5;j++){const L=500+slump()*900,B=22+slump()*38,mx=(slump()-.5)*700,mz=(j-2)*130+(slump()-.5)*90,n=6,o=.22+slump()*.2,rad=[]
    for(let k=0;k<=n;k++){const t=k/n,b=B*Math.sin(Math.PI*t)*(.6+.7*slump()),v=mz+(slump()-.5)*40+t*t*90,X=mx+(t-.5)*L;rad.push([[X,v-b,0],[X+slump()*40,v,o*Math.sin(Math.PI*t)],[X,v+b,0]])}
    for(let k=0;k<n;k++)for(const h of [0,1]){const A=rad[k][h],D=rad[k][h+1],C=rad[k+1][h],E=rad[k+1][h+1];for(const [p,q,w] of [A,D,C,D,E,C]){pos.push(p*c-q*e,y,p*e+q*c);mitt.push(x,z);ton.push(w)}}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('mitt',new T.Float32BufferAttribute(mitt,2));g.setAttribute('ton',new T.Float32BufferAttribute(ton,1))
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:SLOJ_V,fragmentShader:SLOJ_F,blending:T.CustomBlending,depthWrite:false,depthTest:false,side:T.DoubleSide,precision:'highp'}));m.frustumCulled=false;m.renderOrder=-4.5;moln.push(m)}
 scene.add(mesh,sol,...moln)
 const col=Object.fromEntries(COLORS.map(k=>[k,[new T.Color(DAY[k]),new T.Color(DUSK[k]),new T.Color(NIGHT[k])]]))
 return {uniforms:u,mesh,
  light(sun,nt,dusk){const s=dusk*.9
   u.sunDirection.value.copy(sun);for(const k of COLORS){const [a,b,c]=col[k];u[k].value.copy(a).lerp(b,s).lerp(c,nt)}u.night.value=nt},
  horizon(target){return target.copy(u.horizonColor.value).multiplyScalar(1.12)},
  update(t,cam){
   u.time.value=(globalThis.KVM?.now?.()??Date.now())/1000%200000;{const W=globalThis.KVVADER?.now;u.gra.value=W?.cloud||0;u.storm.value=u.gra.value*Math.min(1,Math.max(0,((W?.vind||0)-.5)/.35))}   // samma moln för alla i rummet
   const c=cam.position,d=u.sunDirection.value,syns=(1-u.night.value)*(1-u.gra.value*.9);mesh.position.copy(c)
   sol.visible=syns>.02&&d.y>-.1;sol.position.copy(c).addScaledVector(d,1050);sol.lookAt(c);sol.material.color.copy(u.sunColor.value);sol.material.opacity=syns
   const upp=!scene.userData.aerial&&c.y<280;for(const m of moln)m.visible=upp}
 }
}
