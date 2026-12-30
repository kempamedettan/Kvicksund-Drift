// Oskar: vattnet och gräset. Efter github.com/boona13/threejs-grass-water-shaders (MIT, licensen i grass-water-shaders-LICENSE.txt),
// översatt från TypeScript till spelets three.js. Från paketet: vindbruset, hur stråna böjs och trycks undan, och vattnets
// speglingsfärg (Fresnel och himmelsgradient). Vågorna: sjogang.js. Eget: de kantiga ytorna, gräset som följer med kameran och
// kartorna uppifrån. #gammalnatur i adressen visar det gamla vattnet och den gamla himlen utan gräs.
import * as T from './three.js'
import {PA as TUVPA,FORM as TUVA} from './grastuva.js'   // Oskar 0.249
import {grasu,gplats,MYS,folj,KLASS,kval} from './mark.js'   // Oskar 0.249: vindbyar, motljus och skugga i testområdet. Vindbyarna och motljuset efter github.com/Steve245270533/three-stylized (MIT, three-stylized-LICENSE.txt)
import {BANK,N as NV,VARV,SLUT,SIDA,RUTA as LARUTA,vat,SVN,SVR} from './sjogang.js'   // vågorna, som styrs av vädret

const NARA=160,STRAND=1200          // meter som kartorna uppifrån täcker: gräset (färg och höjd) och stranden (land eller vatten)
const RUTA=64,TATHET=.325            // gräset: sidan på rutan runt kameran och avståndet mellan tuvorna
const CELL=3,CELLER=150             // vattnets rutnät runt kameran

// ---------------------------------------------------------------- kartorna uppifrån
// Grafikkortet ritar marken rakt uppifrån när man har flyttat sig en bit. Då vet gräset vad som är gräs (grönt) och hur högt marken
// ligger, och vattnet hur nära land det är. Höjden ligger i alfa, plus 10. 0 är vatten.
function kartor(scene,ren){
 const ut=(f,o={},tak=999)=>new T.ShaderMaterial({side:T.DoubleSide,blending:T.NoBlending,...o,
  vertexShader:`varying vec3 vF;varying float vH;void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;vH=p.y;
#ifdef USE_COLOR
vF=color;
#else
vF=vec3(0.);
#endif
gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`varying vec3 vF;varying float vH;void main(){if(${tak<0?'false':`vH<-.02||vH>${tak}.`})discard;gl_FragColor=${f};}`})
 const kl={value:0},mark=ut('kl>.5?klass(vF):vec4(vF,vH+10.)',{vertexColors:true}),sak=ut('kl>.5?vec4(0.,0.,1.,0.):vec4(0.,0.,0.,vH+10.)'),stolpe=ut('vec4(1.)',{},-1),land=ut('vec4(1.)')
 mark.uniforms={kl};sak.uniforms={kl};mark.fragmentShader='uniform float kl;'+KLASS+'\n'+mark.fragmentShader;sak.fragmentShader='uniform float kl;'+sak.fragmentShader
 // broarna är också mark i spelet. Det som är högre än 2 m räknas bara som land om det inte är vatten där enligt spelets egen karta (vat)
 const VN=STRAND/LARUTA+2,vk=new Uint8Array(VN*VN),vt=new T.DataTexture(vk,VN,VN,T.RedFormat),vo={value:new T.Vector2()};vt.unpackAlignment=1
 land.uniforms={vt:{value:vt},vo};land.vertexShader=land.vertexShader.replace('varying float vH;','varying float vH;varying vec2 vXZ;').replace('vH=p.y;','vH=p.y;vXZ=p.xz;')
 land.fragmentShader=`varying vec3 vF;varying float vH;varying vec2 vXZ;uniform sampler2D vt;uniform vec2 vo;void main(){if(vH<-.02||vH>2.&&texelFetch(vt,clamp(ivec2(floor(vXZ/${LARUTA}.))-ivec2(vo),ivec2(0),ivec2(${VN-1})),0).r>.5)discard;gl_FragColor=vec4(1.);}`
 // högst 2 ms per bildruta, så att det inte hackar
 function* vattenkarta(x,z){const i0=Math.floor((x-STRAND/2)/LARUTA),j0=Math.floor((z-STRAND/2)/LARUTA);for(let j=0;j<VN;j++){for(let i=0;i<VN;i++){vk[j*VN+i]=vat(i0+i,j0+j)*255;if(i%16===15)yield}}
  vo.value.set(i0,j0);vt.needsUpdate=true}
 let jobb=null

 const S1=new T.Scene(),S2=new T.Scene(),S3=new T.Scene();let klar=false,saker=[]
 const lagg=(S,o,m)=>{const q=o.isInstancedMesh?new T.InstancedMesh(o.geometry,m,0):new T.Mesh(o.geometry,m)
  if(o.isInstancedMesh){q.instanceMatrix=o.instanceMatrix;q.count=o.count}
  q.matrixAutoUpdate=false;q.matrix.copy(o.matrix);q.matrixWorld.copy(o.matrixWorld);q.frustumCulled=false;S.add(q);return q}
 function bygg(){klar=true
  for(const o of scene.children){if(!o.isMesh||o.material.transparent||o.isInstancedMesh&&o.userData.chunk)continue   // rutorna med träd och staket byts ut hela tiden
   const g=o.geometry
   if(o.isInstancedMesh&&o.still&&!o.userData.chunk){o.boundingSphere||o.computeBoundingSphere();saker.push([lagg(S3,o,stolpe),o.boundingSphere])}
   if(o.userData.chunk){g.boundingSphere||g.computeBoundingSphere();for(const [S,m] of [[S1,mark],[S2,land]])saker.push([lagg(S,o,m),g.boundingSphere])}
   // hus, golv, bryggor och staket: där växer inget gräs. Lövverk (allt som inte är lådor) räknas inte.
   else if(o.isInstancedMesh?o.still&&g.type==='BoxGeometry':o.material.isMeshLambertMaterial&&!o.userData.ingenSno&&o.position.lengthSq()===0){
    if(o.isInstancedMesh)o.boundingSphere||o.computeBoundingSphere();else g.boundingSphere||g.computeBoundingSphere()
    saker.push([lagg(S1,o,sak),o.isInstancedMesh?o.boundingSphere:g.boundingSphere])}}}
 const karta=(S,sida,px,o)=>{const rt=new T.WebGLRenderTarget(px,px,{depthBuffer:true,...o}),h=sida/2,c=new T.OrthographicCamera(-h,h,h,-h,1,260)
  c.up.set(0,0,-1);return {S,sida,rt,c,x:1e9,z:1e9}}
 const nara=karta(S1,NARA,1024,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const strand=karta(S2,STRAND,1024,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
 // det som sticker upp genom vattenytan: stolpar, stenar och pelare. Kameran börjar .25 m över ytan, så bryggdäcken är bortskurna
 const stolpar=karta(S3,NARA,1024,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true});stolpar.c.near=199.75;stolpar.c.far=203;stolpar.c.updateProjectionMatrix()
 // avståndet till stranden, i meter: varje punkt letar upp närmaste strandkant (jump flooding), sju varv
 const fl=()=>new T.WebGLRenderTarget(1024,1024,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),fa=fl(),fb=fl()
 const avst=new T.WebGLRenderTarget(1024,1024,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
 const steg=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{k:{value:null},m:{value:strand.rt.texture},s:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D k,m;uniform float s;
float L(ivec2 p){return texelFetch(m,clamp(p,ivec2(0),ivec2(1023)),0).r;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);
 if(s<-.5){vec4 q=texelFetch(k,p,0);float d=q.z>.5?min(distance(q.xy,vec2(p)),51.):51.;d=max(d-.5,0.)*${(STRAND/1024).toFixed(5)};gl_FragColor=vec4(L(p)>.5?-d:d,0.,0.,1.);return;}
 if(s<.5){float a=L(p);bool e=L(p+ivec2(1,0))!=a||L(p-ivec2(1,0))!=a||L(p+ivec2(0,1))!=a||L(p-ivec2(0,1))!=a;gl_FragColor=e?vec4(vec2(p),1.,1.):vec4(0.);return;}
 vec4 b=vec4(0.);float n=1e9;int j=int(s);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=p+ivec2(x,y)*j;if(any(lessThan(q,ivec2(0)))||any(greaterThan(q,ivec2(1023))))continue;vec4 t=texelFetch(k,q,0);if(t.z>.5){float d=distance(t.xy,vec2(p));if(d<n){n=d;b=t;}}}
 gl_FragColor=b;}`})
 const S4=new T.Scene(),hel=new T.Mesh(new T.PlaneGeometry(2,2),steg),c4=new T.Camera();hel.frustumCulled=false;S4.add(hel)
 function avstand(){const rt=ren.getRenderTarget(),sk=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;let a=fa,b=fb
  const kor=(s,in_,ut)=>{steg.uniforms.s.value=s;steg.uniforms.k.value=in_?.texture||null;ren.setRenderTarget(ut);ren.render(S4,c4)}
  kor(0,null,a);for(const s of [64,32,16,8,4,2,1]){kor(s,a,b);[a,b]=[b,a]}
  kor(-1,a,avst);ren.setRenderTarget(rt);ren.shadowMap.autoUpdate=sk}
 const fargen=new T.Color()
 function rita(k,x,z){
  if(!klar)bygg()
  k.x=x;k.z=z;k.c.position.set(x,200,z);k.c.lookAt(x,0,z);k.c.updateMatrixWorld()
  const r=k.sida*.7072;for(const [m,s] of saker)if(m.parent===k.S)m.visible=Math.hypot(s.center.x-x,s.center.z-z)<s.radius+r
  const rt=ren.getRenderTarget(),a=ren.getClearAlpha(),sk=ren.shadowMap.autoUpdate;ren.getClearColor(fargen)
  ren.shadowMap.autoUpdate=false;ren.setClearColor(0,0);ren.setRenderTarget(k.rt);ren.clear();ren.render(k.S,k.c)
  ren.setRenderTarget(rt);ren.setClearColor(fargen,a);ren.shadowMap.autoUpdate=sk}
 // Oskar 0.258: gruskanter, hjulspår och skuggor vid hus runt spelaren (mark.js). Sorterna ritas uppifrån, suddas och blir en mask
 const FP=1024,kant=folj&&karta(S1,folj.plats.value.z,FP,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});let S5=null
 const mellan=kant&&new T.WebGLRenderTarget(FP,FP,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),mask=kant&&new T.WebGLRenderTarget(FP,FP,{depthBuffer:false,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
 const sudd=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{k:{value:null},o:{value:null},sista:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D k,o;uniform float sista;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),d=sista>.5?ivec2(0,1):ivec2(1,0);vec4 a=vec4(0.);float n=0.;
 for(int i=-7;i<=7;i++){float w=exp(-float(i*i)*.096);a+=w*texelFetch(k,clamp(p+d*i,ivec2(0),ivec2(${FP-1})),0);n+=w;}a/=n;
 if(sista<.5){gl_FragColor=a;return;}
 vec4 s=texelFetch(o,p,0);bool mjuk=s.r>.5,hard=s.g>.5;float e=hard&&!mjuk?a.r:mjuk&&!hard?a.g*.8:mjuk?.29:0.;
 gl_FragColor=vec4(min(1.,e*1.9),s.a,${MYS?'smoothstep(.12,1.,a.b)*.6':'0.'},1.);}`})
 const S6=new T.Scene(),hel6=new T.Mesh(hel.geometry,sudd);hel6.frustumCulled=false;S6.add(hel6)
 function kanter(x,z){
  if(!S5){S5=new T.Scene();const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(folj.spar.p,3));g.setIndex(new T.BufferAttribute(folj.spar.ix,1));folj.spar=null
   const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendEquationAlpha:T.MaxEquation,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,
    vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.,0.,0.,.24);}'}));m.frustumCulled=false;S5.add(m)}
  kl.value=1;rita(kant,x,z);kl.value=0
  const rt=ren.getRenderTarget(),sk=ren.shadowMap.autoUpdate,ac=ren.autoClear;ren.shadowMap.autoUpdate=false;ren.autoClear=false
  ren.setRenderTarget(kant.rt);ren.render(S5,kant.c)
  const u=sudd.uniforms;u.k.value=kant.rt.texture;u.o.value=null;u.sista.value=0;ren.setRenderTarget(mellan);ren.render(S6,c4)
  u.k.value=mellan.texture;u.o.value=kant.rt.texture;u.sista.value=1;ren.setRenderTarget(mask);ren.render(S6,c4)
  ren.setRenderTarget(rt);ren.shadowMap.autoUpdate=sk;ren.autoClear=ac
  folj.karta.value=mask.texture;const q=folj.plats.value;q.x=x;q.y=z;q.w=1}
 return {nara,strand,stolpar,avst,kant,folj(cam,gras){const {x,z}=cam.position
  if(kant&&kval.hog&&cam.position.y<150&&Math.max(Math.abs(x-kant.x),Math.abs(z-kant.z))>45)kanter(x,z)
  if(gras&&Math.max(Math.abs(x-nara.x),Math.abs(z-nara.z))>NARA/2-RUTA/2-4)rita(nara,x,z)
  const bort=Math.max(Math.abs(x-strand.x),Math.abs(z-strand.z))
  if(!jobb&&bort>110)jobb={x,z,g:vattenkarta(x,z)}
  if(jobb){if(bort>450&&Math.hypot(x-jobb.x,z-jobb.z)>200)jobb={x,z,g:vattenkarta(x,z)};let r;const t=performance.now();do r=jobb.g.next();while(!r.done&&(bort>450||performance.now()-t<2));if(r.done){rita(strand,jobb.x,jobb.z);avstand();jobb=null}}
  else if(cam.position.y<60&&Math.max(Math.abs(x-stolpar.x),Math.abs(z-stolpar.z))>28)rita(stolpar,x,z)}}
}

// ---------------------------------------------------------------- vattnet
// Vågorna kommer från sjogang.js och styrs av vädret. Färgerna och strandvågorna är gjorda efter Cozywater (Civax, MIT, licensen i
// cozywater-LICENSE.txt): vågor som bromsar och bryter in mot land, sköljer upp på sanden, rinner tillbaka och lämnar blöt sand.
const f=v=>v.toFixed(6)
const DELAT=`uniform float tid,damm,ljus,hs,vind,regn,moln;uniform vec3 plats,farg;uniform sampler2D avst;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.);}
float brus(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h2(i),h2(i+vec2(1.,0.)),u.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),u.x),u.y);}
// meter till stranden: plus ute i vattnet, minus på land
float strandAvst(vec2 p,float l){vec2 q=(p-plats.xy)/plats.z;if(max(abs(q.x),abs(q.y))>.495)return 60.;return textureLod(avst,vec2(q.x+.5,.5-q.y),l).r;}
// skum som trasig spets: c = hur tätt, 0-1
float spets(vec2 p,float c){float a=abs(brus(p*1.5+tid*.05)-.5)*2.,b=abs(brus(p*3.7-tid*.07)-.5)*2.,n=1.-min(a*.75+b*.45,1.);return smoothstep(1.-c,1.-c+.16,n*.86+.07);}
// strandvågornas klocka: varje bit av stranden har sin egen takt, och varje våg sin egen kraft
vec3 klocka(vec2 p){float n=sin(dot(p,vec2(.213,-.161))+.7*sin(dot(p,vec2(.155,.31))));float s=dot(p,vec2(.29,.19))+n;
 return vec3(tid*${f(120/VARV)}+.4*(dot(p,vec2(.037,.053))+.12*n)+.2*sin(tid*${f(24*2*Math.PI/VARV)}+s),s,n);}
float kraft(float n,vec3 c){return (.8+.27*sin(.74*n+c.y-1.1)+.08*c.z)*(.8+.4*fract(n*.618034));}
`
const VATTEN_V=`#include <common>
#include <fog_pars_vertex>
${DELAT}uniform vec3 laPlats;uniform sampler2D la;uniform float amp[${NV}];uniform vec3 svPlats;uniform sampler2D svall;varying vec3 vP;varying float vK,vS;
float svallet(vec2 p){vec2 q=(p-svPlats.xy)/svPlats.z+${f(SVN/2-.5)};if(min(q.x,q.y)<0.||max(q.x,q.y)>${f(SVN-1.01)})return 0.;ivec2 i=ivec2(q);vec2 a=fract(q);
 return mix(mix(texelFetch(svall,i,0).r,texelFetch(svall,i+ivec2(1,0),0).r,a.x),mix(texelFetch(svall,i+ivec2(0,1),0).r,texelFetch(svall,i+ivec2(1),0).r,a.x),a.y);}
void main(){vec4 w=modelMatrix*vec4(position,1.);vK=vS=0.;
 if(damm<.5&&abs(position.x)<${f(CELL*CELLER/2-1)}&&abs(position.z)<${f(CELL*CELLER/2-1)}){
  vec2 c=floor(w.xz/${f(CELL)}+.5);w.xz+=(vec2(h2(c+500.),h2(c.yx+917.))-.5)*${f(CELL*.6)};
  float d=distance(w.xz,cameraPosition.xz);
  float nd=1.-smoothstep(${f(SLUT[0])},${f(SLUT[1])},d);vS=nd*svallet(w.xz);vK=nd*textureLod(la,(w.xz-laPlats.xy)/laPlats.z+.5,0.).r;
  float y=0.;${BANK.map(([a,b,k,n,,,fas],i)=>`y+=amp[${i}]*sin(dot(w.xz,vec2(${f(a)},${f(b)}))*${f(k)}-tid*${f(n*2*Math.PI/VARV)}+${f(fas)});`).join('')}
  float D=strandAvst(w.xz,1.);w.y+=clamp(y*vK+vS,-1.7,.02+max(D,0.)*.09);}   // intill land går vattnet inte över gräskanten
 vP=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`
const VATTEN_F=`#include <common>
#include <fog_pars_fragment>
${DELAT}uniform float glans;uniform int antal;uniform vec4 skrov[8],skrov2[8];uniform vec3 stolpPlats,solen,solfarg,lag,hog;uniform sampler2D stolpar;varying vec3 vP;varying float vK,vS;
void main(){
 vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec2 p=vP.xz;float nara=1.-smoothstep(150.,240.,d),sk=0.;
 // båtarna: inget vatten inne i skrovet, skum runt det och svall bakom
 if(damm<.5)for(int i=0;i<antal;i++){vec4 a=skrov[i],b=skrov2[i];vec2 q=p-a.xy;float R=b.x+(abs(b.z)>.6?40.:2.);if(dot(q,q)>R*R)continue;
  float g=dot(q,a.zw),r=abs(q.y*a.z-q.x*a.w),fart=abs(b.z),s=b.z<0.?-1.:1.,u=g*s/b.x,bred=b.y*(u>0.?1.-.8*pow(min(u,1.),b.w):1.);
  if(abs(u)<.86&&r<bred*.8)discard;
  float kant=max(r-bred,(abs(u)-1.)*b.x),go=smoothstep(.6,5.,fart),n=brus(p*2.3+tid*.4);
  sk=max(sk,(1.-smoothstep(.05,.28+.35*go+hs*.2,kant+n*.2))*(.45+.4*go));
  float bak=b.x*.6-g*s;if(bak>0.&&fart>.6){float arm=b.y*.7+bak*(.2+.12*go),t=1.-smoothstep(6.,10.+fart*1.9,bak),w=.16+bak*.045;
   sk=max(sk,(1.-smoothstep(w*.5,w,abs(r-arm)+(n-.5)*w))*t*go*.75);
   sk=max(sk,spets(p*.8,.62*t*go*(1.-smoothstep(b.y*.5,b.y*(1.+bak*.03),r))*step(b.x*1.5,bak+b.x*.9))*.8);}}
 vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));if(n.y<0.)n=-n;
 float upp=2.2+.4/(hs+.12);n=normalize(mix(vec3(n.x*upp,n.y,n.z*upp),vec3(0.,1.,0.),damm>.5?1.:1.-nara));   // kantiga ytor nära, slätt långt bort
 // små krusningar från vinden
 if(damm<.5&&d<120.){float k=(.02+.10*vind)*(1.-smoothstep(40.,120.,d));vec2 e=p*.9+vec2(tid*.55,tid*.2);float a=brus(e),b=brus(e+vec2(.35,0.)),c=brus(e+vec2(0.,.35));n=normalize(n+vec3(a-b,0.,a-c)*k*3.);}
 float D=damm>.5?30.:strandAvst(p,1.3);
 // färgen efter hur långt ut man är: ljus sand, turkos hylla, blått djup
 vec3 djup=farg*vec3(.58,.20,.34),hylla=farg*vec3(1.0,.36,.44),grund=farg*vec3(1.5,.40,.20)+vec3(.085,.068,.045)*ljus;   // som Mälaren: mörkt gråblått, brungrönt vid stranden
 float dj=D+(brus(p*.06)-.5)*9.*smoothstep(4.,14.,D);
 vec3 c=mix(mix(grund,hylla,smoothstep(.2,5.,D)),djup,smoothstep(6.,34.,dj));
 float gr=dot(c,vec3(.25,.5,.25));c=mix(c,vec3(gr*.86,gr*.95,gr),moln*(.22+.4*vind));c*=1.-.16*moln*vind;
 float topp=vK>.02?(vP.y-vS)/(hs*.5+.05):0.;
 c*=.82+.3*dot(n,solen)+(.5+.5*vind)*(n.x*.6-n.z*.4);c+=hylla*max(topp,0.)*.22*smoothstep(.1,.6,hs);   // ljuset lyser igenom vågtopparna
 float e=1.-max(dot(n,v),0.),fr=.04+.96*e*e*e*e*e;vec3 r=reflect(-v,n);r.y=abs(r.y);
 float t=pow(clamp(1.-pow(1.-clamp(r.y+.2,0.,1.),14.),0.,1.),.65);
 c=mix(c,mix(lag,hog,t*.75),clamp(fr*(.8-.35*vind)+.05,0.,.48));
 c+=solfarg*pow(max(dot(n,normalize(v+solen)),0.),160.)*glans;
 if(damm<.5&&d<260.){
  // strandvågorna: kammar som tätnar in mot land, bryter till skum och lämnar spets efter sig
  float ute=5.+13.*vind;if(D<ute&&D>-1.){vec3 k=klocka(p);float psi=k.x+.625*(sqrt(max(D,0.)+1.)-1.),m=floor(psi),g=psi-m,sh=1.-smoothstep(0.,ute,D);
   float K=mix(kraft(m,k),kraft(m+1.,k),g),st=(.35+.65*smoothstep(.03,.5,vind)),bryt=smoothstep(.25,.7,sh*K*(.7+.6*vind));
   c*=1.+(max(smoothstep(.45,.97,g),1.-smoothstep(0.,.3,g))-.45)*.3*sh*st;
   float lapp=smoothstep(.72,.97,g)*K+(1.-smoothstep(0.,.1,g));
   sk=max(sk,spets(p,bryt*st*min(lapp,1.)*.98)*.95);sk=max(sk,spets(p*.8+7.,bryt*st*exp(-2.2*g)*.8)*.7);
   sk=max(sk,(1.-smoothstep(.0,.35+.25*brus(p*1.3+tid*.2),D))*.7);}
  c=mix(vec3(.30,.27,.13)*ljus,c,smoothstep(-2.4,-1.3,D));if(D<-1.3)sk=0.;   // springan mellan gräskanten och sanden
  // skumringar runt stolpar, stenar och bryggor
  vec2 q=(p-stolpPlats.xy)/stolpPlats.z;if(max(abs(q.x),abs(q.y))<.49){vec2 o=vec2(q.x+.5,.5-q.y);float a=textureLod(stolpar,o,1.6).r,b=textureLod(stolpar,o,3.2).r;
   float ring=max(smoothstep(.03,.2,a),smoothstep(.05,.16,b)*(.25+.75*vind)*step(.45,brus(p*3.+tid*.5)));sk=max(sk,ring*(.55+.3*vind)*(1.-smoothstep(60.,78.,d)));}
  // svallet bryter på topparna, och mest när det når land
  if(vS>.05)sk=max(sk,spets(p*.7+3.,.85*max(smoothstep(.55,1.2,vS),smoothstep(.08,.4,vS)*(1.-smoothstep(1.,9.,D))))*.9);
  // vita gäss på topparna när det blåser hårt
  float gas=smoothstep(.38,.85,vind);if(gas>0.)sk=max(sk,spets(p*.45+tid*.12,gas*.92*smoothstep(.35,1.15,topp+(brus(p*.11+tid*.05)-.5)*.9))*.9);
  // regnet gör ringar
  if(regn>.05&&d<45.){for(int i=0;i<2;i++){vec2 o=p*1.7+float(i)*vec2(.5,17.3),z=floor(o),y=fract(o)-.5;float a=fract(tid*1.1+h2(z+31.*float(i))),b=h2(z+floor(tid*1.1+h2(z+31.*float(i)))+5.);
   y+=(vec2(b,fract(b*7.7))-.5)*.5;float l=length(y);c+=vec3(.5,.55,.6)*ljus*smoothstep(.05,.0,abs(l-a*.32))*(1.-a)*step(b,regn*.8)*.35*(1.-d/45.);}}
  c=mix(c,vec3(.87,.94,.95)*ljus*(1.-.28*moln*(.5+.5*vind)),clamp(sk,0.,1.)*(1.-smoothstep(170.,260.,d)));}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 #include <fog_fragment>
}`
// sanden vid vattnet: vågen som sköljer upp, skumkanten längst fram och den blöta sanden efteråt. Ritas ovanpå strandkanten i strand.js.
const SAND_V=`#include <common>
#include <fog_pars_vertex>
varying vec3 vP;
void main(){vP=position;vec4 mvPosition=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`
const SAND_F=`#include <common>
#include <fog_pars_fragment>
${DELAT}varying vec3 vP;
void main(){vec2 p=vP.xz;float d=distance(vP,cameraPosition);if(d>140.||vP.y<-.03)discard;
 float s=max(.35-strandAvst(p,1.),0.)+(brus(p*.8)-.5)*.35;s=max(s,vP.y*2.6);vec3 k=klocka(p);float m=floor(k.x),g=k.x-m,lopp=(.5+2.3*vind);   // s: meter upp på sanden
 float film=0.,skum=0.,blot=1.-smoothstep(lopp*.55,lopp*1.05,s);
 for(int j=0;j<3;j++){float K=kraft(m-float(j),k),langd=lopp*K,topp=max(langd*.625,.05),alder=g+float(j),fram;   // rusar upp, bromsar, och rinner tillbaka saktare
  if(alder<topp){float u=1.-alder/topp;fram=langd*(1.-u*u);}else{float u=(alder-topp)/(1.3*topp);fram=u<1.?langd*(1.-u*u):-1.;}
  float in_=fram-s;film=max(film,smoothstep(0.,.12,in_));
  float liv=smoothstep(0.,.3*topp,alder)*(1.-clamp((alder-topp)/(1.3*topp),0.,1.));
  skum=max(skum,smoothstep(0.,.05,in_)*(1.-smoothstep(.12,.5+.5*vind,in_+(brus(p*2.6+tid*.1)-.5)*.35))*liv);
  skum=max(skum,smoothstep(0.,.05,in_)*spets(p*1.1,.55*liv));}
 vec3 vat=farg*vec3(1.5,.45,.25)+vec3(.09,.072,.048)*ljus;
 float a=blot*.34;vec3 c=vec3(.10,.075,.045)*ljus;
 c=mix(c,vat,film);a=mix(a,.52,film);c=mix(c,vec3(.88,.95,.96)*ljus*(1.-.2*moln),skum);a=mix(a,.93,skum);
 gl_FragColor=vec4(c,a*(1.-smoothstep(100.,140.,d)));
 #include <colorspace_fragment>
 #include <fog_fragment>
}`

function vattnet(K){
 const S=globalThis.KVSJO,la=new T.DataTexture(S.karta.nu,SIDA,SIDA,T.RedFormat);la.minFilter=la.magFilter=T.LinearFilter;la.unpackAlignment=1;la.needsUpdate=true
 const v=x=>({value:x}),sv=new T.DataTexture(S.svall.h,SVN,SVN,T.RedFormat,T.FloatType),fyra=()=>Array.from({length:8},()=>new T.Vector4())
 const u={tid:v(0),ljus:v(1),glans:v(1),hs:v(0),vind:v(0),regn:v(0),moln:v(0),plats:v(new T.Vector3(1e9,1e9,STRAND)),avst:v(K.avst.texture),la:v(la),laPlats:v(new T.Vector3(0,0,SIDA*LARUTA)),amp:v(S.amp),svall:v(sv),svPlats:v(new T.Vector3(0,0,SVR)),
  stolpar:v(K.stolpar.rt.texture),stolpPlats:v(new T.Vector3(1e9,1e9,NARA)),antal:v(0),skrov:v(fyra()),skrov2:v(fyra()),farg:v(new T.Color(0x338ba1)),
  solen:v(new T.Vector3(0,1,0)),solfarg:v(new T.Color(0xfff0d8)),lag:v(new T.Color()),hog:v(new T.Color())}
 const mat=(damm,V=VATTEN_V,F=VATTEN_F,o={})=>new T.ShaderMaterial({fog:true,vertexShader:V,fragmentShader:F,...o,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...u,damm:{value:damm}}})
 const pos=[],idx=[],n=CELLER,h=n*CELL/2
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)pos.push(i*CELL-h,0,j*CELL-h)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;(i+j)%2?idx.push(a,c,b,b,c,d):idx.push(a,c,d,a,d,b)}
 // utanför rutnätet: fyra stora släta ytor ut till kartans kant
 for(const [x,z,X,Z] of [[-6250,-6250,6250,-h],[-6250,h,6250,6250],[-6250,-h,-h,h],[h,-h,6250,h]]){const k=pos.length/3;pos.push(x,0,z,X,0,z,x,0,Z,X,0,Z);idx.push(k,k+2,k+1,k+1,k+2,k+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx)
 const m=mat(0);m.color=u.farg.value   // KVT.apply i world.js sätter färgen efter dagsljuset
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=5   // sist av det täta: vatten som ligger under mark eller bakom hus räknas då inte
 // sanden: samma trekanter som strand.js ritar, i rutor så att bara de nära ritas
 const rutor=new Map(),sm=mat(0,SAND_V,SAND_F,{transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),sand=[]
 globalThis.KVSTRAND?.rita((a,b,c)=>{if(Math.max(a[1],b[1],c[1])<-.05)return;const k=Math.floor(a[0]/96)+','+Math.floor(a[2]/96);let l=rutor.get(k);if(!l)rutor.set(k,l=[]);l.push(...a,...b,...c)})
 for(const l of rutor.values()){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(l,3));q.computeBoundingSphere();const o=new T.Mesh(q,sm);o.visible=false;o.matrixAutoUpdate=false;o.renderOrder=-1;o.userData.ingenSno=true;sand.push(o)}
 return {mesh,u,damm:mat(1),sand,la,sv}
}

// ---------------------------------------------------------------- gräset
const GRAS_V=`uniform vec4 hal;uniform float tid,sno,vind;uniform vec4 tryck;uniform vec3 plats;uniform sampler2D karta,gKarta,mFolj;uniform vec4 mFp;uniform float gPa;uniform vec2 vr;uniform vec4 gSol;attribute vec4 tuva;varying vec3 vG;
float windHash(uvec2 p){uint y=p.y;uint h=y+(y<<10u);h^=h>>6u;h+=h<<3u;h^=h>>11u;uint x=p.x;h=((x*1664525u)+(h+(h<<15u))+1013904223u)*1664525u;
 h^=h>>11u;h^=(h<<7u)&2636928640u;h^=(h<<15u)&4022730752u;h^=h>>18u;return uintBitsToFloat((h&8388607u)|1065353216u)-1.;}
float windNoise(vec2 p,float t){vec2 uv=p*.1+vec2(t*1.2,0.);ivec2 i=ivec2(floor(uv));vec2 f=fract(uv),s=f*f*(3.-2.*f);
 return mix(mix(windHash(uvec2(i)),windHash(uvec2(i+ivec2(1,0))),s.x),mix(windHash(uvec2(i+ivec2(0,1))),windHash(uvec2(i+ivec2(1))),s.x),s.y);}
`
const GRAS_P=`vec3 transformed=vec3(0.,-999.,0.);vG=vec3(0.);
{vec2 r=tuva.xy+${f(RUTA)}*floor((cameraPosition.xz-tuva.xy)/${f(RUTA)}+.5);vec2 q=(r-plats.xy)/plats.z;float d=distance(r,cameraPosition.xz);
 float s=1.-smoothstep(${f(RUTA*.33)},${f(RUTA*.5)},d);
 if(s>.01&&max(abs(q.x),abs(q.y))<.5){vec4 k=texture2D(karta,vec2(q.x+.5,.5-q.y));
  bool golf=r.x>1560.&&r.x<2380.&&r.y>340.&&r.y<1090.||distance((r-hal.xy)/max(hal.zw,.01),vec2(0.))<1.;   // golfbanan är klippt, bollen ska synas
  if(k.a>1.&&!golf&&k.g>k.r*1.08&&k.g>k.b*1.5){
   float byar=0.,bak=0.;if(gPa>0.){float v1=dot(r,vr),v2=dot(r,vec2(-vr.y,vr.x));byar=gPa*smoothstep(.25,1.,.5+.36*sin(v1*.42-tid*(1.5+2.2*vind)+windNoise(r*.7,tid*.25)*4.)+.14*sin(v2*.7+tid*.9));
    bak=gPa*gSol.w*pow(max(dot(normalize(vec3(r.x,k.a-10.,r.y)-cameraPosition),gSol.xyz),0.),3.);
    vec2 gq=(r-vec2(${f(gplats[0])},${f(gplats[1])}))/${f(gplats[2])};if(min(gq.x,gq.y)>0.&&max(gq.x,gq.y)<1.)k.rgb*=1.-.5*gPa*textureLod(gKarta,gq,0.).b;
    else if(mFp.w>.5){vec2 fq=(r-mFp.xy)/mFp.z;k.rgb*=1.-.5*gPa*textureLod(mFolj,vec2(fq.x+.5,.5-fq.y),0.).b;}}
   float flack=windNoise(r*1.3+900.,0.),h=(.11+.16*tuva.w)*(.55+1.1*flack)*s*(1.-.8*sno);
   vec2 bort=r-tryck.xy;float l=length(bort),falt=tryck.z>0.?1.-smoothstep(tryck.z*.45,tryck.z,l):0.;
   float a=tuva.z,t=uv.y,c=cos(a),e=sin(a);vec2 b=vec2(c*position.x-e*position.z,e*position.x+c*position.z)*(.7+.3*s);
   float sway=(.55+1.5*vind)*(sin(windNoise(r,tid*1.1)*3.14159-1.27)*.4+sin(windNoise(r+vec2(13.7,-9.1),tid*1.01)*3.14159-1.27)*.22)+.35*vind;
   vec2 lut=vec2(e,c)*.12+vec2(.9,.4)*sway*.55+vr*byar*(.2+.95*vind)+(l>.001?bort/l:vec2(0.))*falt*1.1;
   h*=1.-falt*tryck.w;
   transformed=vec3(r.x+b.x+lut.x*t*h,k.a-10.+t*h*(1.-.25*falt)-.01,r.y+b.y+lut.y*t*h);
   vec3 topp=k.rgb*(1.12+.3*tuva.w)+vec3(.035,.03,.0)*(.4+flack);
   vG=mix(mix(k.rgb*.9,topp,t),vec3(.9,.93,.96),sno*.9);vG*=1.+t*(byar*.3+bak*1.5)*(1.-sno);}}}`

function graset(K){
 const u={hal:{value:new T.Vector4(0,0,0,0)},mFolj:folj?.karta||{value:null},mFp:folj?.plats||{value:{x:0,y:0,z:1,w:0}},...grasu,...(MYS?{}:{gPa:{value:0}}),vr:{value:new T.Vector2(.9,.4)},gSol:{value:new T.Vector4(0,1,0,0)},tid:{value:0},vind:{value:0},sno:{value:0},tryck:{value:new T.Vector4()},plats:{value:new T.Vector3(1e9,1e9,NARA)},karta:{value:K.nara.rt.texture}}
 const pos=[],uv=[];for(let i=0;i<3;i++){const a=i/3*Math.PI*2,x=Math.cos(a),z=Math.sin(a),ox=-z*.05,oz=x*.05   // tre strån, ett enda trekant var: kantigt
  pos.push(ox-x*.035,0,oz-z*.035,ox+x*.035,0,oz+z*.035,ox*2.2,1,oz*2.2);uv.push(0,0,1,0,.5,1)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('normal',new T.Float32BufferAttribute(new Array(9).fill([0,1,0]).flat(),3))
 const n=Math.floor(RUTA/TATHET),tuva=new Float32Array(n*n*4);let s=7;const slump=()=>(s=s*16807%2147483647)/2147483647   // egen slump, världens rnd() rörs inte
 for(let i=0;i<n*n;i++)tuva.set([((i%n)+slump())*RUTA/n,(Math.floor(i/n)+slump())*RUTA/n,slump()*6.283,slump()],i*4)
 g.setAttribute('tuva',new T.InstancedBufferAttribute(tuva,4));g.instanceCount=n*n
 const m=new T.MeshLambertMaterial({side:T.DoubleSide})
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u)
  q.vertexShader=GRAS_V+q.vertexShader.replace('#include <begin_vertex>',GRAS_P)
  q.fragmentShader='varying vec3 vG;\n'+q.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
 m.defines={USE_UV:''};m.customProgramCacheKey=()=>'gras'
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.userData.ingenSno=true
 return {mesh,u}
}

// William 0.219: blommor i gräset. Samma rutnät som gräset men glesare, i fläckar: vitt, gult, lila, rosa och blått. Ett strå med en kantig blomma
const BLOM=.72
function blommorna(K,u){
 const pos=[],uv=[];pos.push(-.012,0,0,.012,0,0,0,1,0);uv.push(0,0,0,0,0,1)
 const R=.078;for(let i=0;i<5;i++){const p=j=>{const a=j/5*Math.PI*2;return [Math.cos(a)*R,1+Math.sin(a)*.12,Math.sin(a)*R]};pos.push(0,1.04,0,...p(i+1),...p(i),0,.72,0,...p(i),...p(i+1));uv.push(2,1,1,1,1,1,1,1,1,1,1,1)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('normal',new T.Float32BufferAttribute(new Array(pos.length/3).fill([0,1,0]).flat(),3))
 const n=Math.floor(RUTA/BLOM),tuva=new Float32Array(n*n*4);let s=77;const slump=()=>(s=s*16807%2147483647)/2147483647
 for(let i=0;i<n*n;i++)tuva.set([((i%n)+slump())*RUTA/n,(Math.floor(i/n)+slump())*RUTA/n,slump()*6.283,slump()],i*4)
 g.setAttribute('tuva',new T.InstancedBufferAttribute(tuva,4));g.instanceCount=n*n
 const m=new T.MeshLambertMaterial({side:T.DoubleSide})
 // höjden blir högre, bara fläckarna blir kvar, och färgen väljs efter var i världen fläcken ligger
 const P=GRAS_P.replace('if(k.a>1.&&!golf','float sang=windNoise(r*.55+vec2(311.,97.),0.);if(k.a>1.&&!golf&&sang>.56-.14*tuva.w&&sno<.2')
  .replace('h=(.11+.16*tuva.w)*(.55+1.1*flack)*s*(1.-.8*sno)','h=(.24+.2*tuva.w)*s')
  .replace('*(.7+.3*s);','*(.7+.3*s)*(1.-.5*gPa);')
  .replace(/vec3 topp=[^;]*;[\s\S]*$/,`float ton=fract(windNoise(r*.3+vec2(40.,700.),0.)*3.+floor(tuva.w*2.)*.31);
   vec3 blad=ton<.3?vec3(.93,.93,.88):ton<.55?vec3(.95,.78,.16):ton<.72?vec3(.52,.32,.72):ton<.87?vec3(.86,.42,.58):vec3(.28,.42,.82);
   vG=uv.x<.5?k.rgb*.95:uv.x>1.5?vec3(.86,.62,.1)*(ton>=.3&&ton<.55?.75:1.):blad;}}}`)
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u)
  q.vertexShader=GRAS_V+q.vertexShader.replace('#include <begin_vertex>',P)
  q.fragmentShader='varying vec3 vG;\n'+q.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
 m.defines={USE_UV:''};m.customProgramCacheKey=()=>'blommor'
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.userData.ingenSno=true
 return mesh}

// Oskar 0.249: större tuvor (grastuva.js), en och en halv per kvadratmeter som mest, i fläckar. Hela kartan från 0.258, men inte på fotbollsplanerna (mättat grönt)
const STOR=.8
function tuvorna(u){
 const uv=[];for(let i=0;i<TUVA.length;i+=3)uv.push(Math.floor(i/36),TUVA[i+1])
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(TUVA,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('normal',new T.Float32BufferAttribute(new Array(TUVA.length/3).fill([0,1,0]).flat(),3))
 const n=Math.floor(RUTA/STOR),tuva=new Float32Array(n*n*4);let s=191;const slump=()=>(s=s*16807%2147483647)/2147483647
 for(let i=0;i<n*n;i++)tuva.set([((i%n)+slump())*RUTA/n,(Math.floor(i/n)+slump())*RUTA/n,slump()*6.283,slump()],i*4)
 g.setAttribute('tuva',new T.InstancedBufferAttribute(tuva,4));g.instanceCount=n*n
 const byt=(q,a,b)=>{if(!q.includes(a))throw Error('tuvorna: hittar inte '+a);return q.replace(a,b)}
 let P=byt(GRAS_P,'h=(.11+.16*tuva.w)*(.55+1.1*flack)*s*(1.-.8*sno)','h=(.34+.3*fract(tuva.w*7.))*(.5+.9*flack)*s*(1.-.75*sno)')
 P=byt(P,'*(.7+.3*s);','*h*(1.45+.6*fract(tuva.w*23.));');P=byt(P,'if(k.a>1.&&!golf','if(k.a>1.&&k.g<k.r*2.4&&tuva.w<.2+windNoise(r*1.3+900.,0.)*.9&&!golf')
 P=byt(P,'vG=mix(mix(k.rgb*.9,topp,t)','vG=mix(mix(k.rgb*vec3(.5,.62,.5),topp*vec3(1.08,1.06,.8),t)*(.86+.09*uv.x)')
 const m=new T.MeshLambertMaterial({side:T.DoubleSide})
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u)
  q.vertexShader=GRAS_V+q.vertexShader.replace('#include <begin_vertex>',P)
  q.fragmentShader='varying vec3 vG;\n'+q.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
 m.defines={USE_UV:''};m.customProgramCacheKey=()=>'grastuva'
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.userData.ingenSno=true;mesh.name='grastuvor';mesh.visible=false
 return mesh}

export function natur(scene,ren){
 const K=kartor(scene,ren),V=vattnet(K),G=graset(K)
 const BL=blommorna(K,G.u),TU=TUVPA?tuvorna(G.u):null;if(TU)scene.add(TU);scene.add(V.mesh,G.mesh,BL,...V.sand);globalThis.KVwater=V.mesh;const S=globalThis.KVSJO;S.pa=true;let version=-1,svv=-1
 const N={vatten:V,gras:G,kartor:K,damm:V.damm,
  // himlen: uniforms från himmelpoly.js. natt: 0 dag, 1 natt
  tick(cam,P,sol,natt,himlen,menu,dt=.016){
   const W=globalThis.KVVADER?.now,moln=W?.cloud||0,c=cam.position
   S.tick(dt,W?.vind||0,W?.rikt||0,c.x,c.z);const t=S.tid
   const gras=!P.aerial&&!P.golf&&!P.shop&&!P.casino&&c.y<90&&!N.utanGras
   G.mesh.visible=gras;if(TU)TU.visible=gras&&kval.hog;K.folj(cam,gras)
   V.mesh.position.set(Math.round(c.x/CELL/2)*CELL*2,0,Math.round(c.z/CELL/2)*CELL*2)
   if(S.version!==version){version=S.version;V.la.needsUpdate=true;V.u.laPlats.value.set(S.karta.x,S.karta.z,SIDA*LARUTA)}
   if(S.svall.version!==svv){svv=S.svall.version;V.sv.needsUpdate=true;V.u.svPlats.value.set(S.svall.x,S.svall.z,SVR)}
   V.u.hs.value=S.hs;V.u.vind.value=W?.vind||0;V.u.regn.value=W?.rain||0;V.u.moln.value=moln
   V.u.stolpPlats.value.set(K.stolpar.x,K.stolpar.z,NARA)
   // de åtta närmaste båtarna
   const B=S.skrov;const langt=q=>Math.hypot(q[0]-c.x,q[1]-c.z)-q[4]-(Math.abs(q[6])>1?60:0);if(B.length>8)B.sort((a,b)=>langt(a)-langt(b))   // de som kör går före
   const n=V.u.antal.value=Math.min(8,B.length);for(let i=0;i<n;i++){const q=B[i];V.u.skrov.value[i].set(q[0],q[1],q[2],q[3]);V.u.skrov2.value[i].set(q[4],q[5],q[6],q[4]>20?8:2)}B.length=0
   for(const o of V.sand){const s=o.geometry.boundingSphere;o.visible=c.y<100&&Math.hypot(s.center.x-c.x,s.center.z-c.z)<s.radius+140}
   V.u.tid.value=t;V.u.plats.value.set(K.strand.x,K.strand.z,STRAND);V.u.solen.value.copy(sol);if(sol.y<.1)V.u.solen.value.setY(.1).normalize()
   V.u.ljus.value=1-.93*natt;V.u.glans.value=(1-natt)*(1-moln)*.28
   if(himlen){V.u.lag.value.copy(himlen.uniforms.horizonColor.value);V.u.hog.value.copy(himlen.uniforms.zenithColor.value);V.u.solfarg.value.copy(himlen.uniforms.sunColor.value)}
   if(moln){const g=.42*(1-natt*.9);for(const q of [V.u.lag.value,V.u.hog.value]){q.r+=(g-q.r)*moln*.7;q.g+=(g-q.g)*moln*.7;q.b+=(g*1.08-q.b)*moln*.7}}
   G.u.tid.value=t;G.u.vind.value=W?.vind||0;if(MYS){const r=W?.rikt||0;G.u.vr.value.set(Math.cos(r),Math.sin(r));G.u.gSol.value.set(sol.x,sol.y,sol.z,(1-natt)*(1-moln*.85))}G.u.plats.value.set(K.nara.x,K.nara.z,NARA);G.u.sno.value=W?.cover||0
   const fot=!!P.park||!!P.foot;G.u.tryck.value.set(P.x,P.z,menu?0:fot?.8:2.9,fot?.45:.97)   // fötterna trycker undan gräset, bilen plattar till det
  }}
 return globalThis.KVNATUR=N
}
