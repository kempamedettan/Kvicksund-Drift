// Finare bilar (Filip 0.189): mjuka ytor och lack som speglar himlen. Används av Horisont GT.
// mjuk(): slår ihop hörnen där plåten böjer sig mjukt och behåller skarpa kanter, så att ljuset rinner över karossen.
// blank(): lägger en enkel spegling av himlen, horisonten och marken på lack, glas och metall. Den följer spelets ljus, så den slocknar på natten.
export function mjuk(T,g,vinkel=34){
 const p=g.attributes.position,uv=g.attributes.uv,n=p.count,F=new Float32Array(n),cos=Math.cos(vinkel*Math.PI/180),plats=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),fn=[]
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);b.cross(c);const l=b.length()||1;fn.push([b.x,b.y,b.z,b.x/l,b.y/l,b.z/l])}
 const nyckel=i=>Math.round(p.getX(i)*2500)+','+Math.round(p.getY(i)*2500)+','+Math.round(p.getZ(i)*2500)
 for(let i=0;i<n;i++){const k=nyckel(i),l=plats.get(k);if(l)l.push(i);else plats.set(k,[i])}
 const pos=[],nor=[],u=[],ix=new Array(n)
 for(const l of plats.values()){const gr=[]
  for(const i of l){const f=fn[i/3|0];let x=0,y=0,z=0;for(const j of l){const h=fn[j/3|0];if(f[3]*h[3]+f[4]*h[4]+f[5]*h[5]>cos){x+=h[0];y+=h[1];z+=h[2]}}
   const s=Math.hypot(x,y,z)||1;x/=s;y/=s;z/=s;const U=uv?uv.getX(i):0,V=uv?uv.getY(i):0
   let q=gr.find(q=>q[1]*x+q[2]*y+q[3]*z>.999&&Math.abs(q[4]-U)<1e-5&&Math.abs(q[5]-V)<1e-5)
   if(!q){q=[pos.length/3,x,y,z,U,V];gr.push(q);pos.push(p.getX(i),p.getY(i),p.getZ(i));nor.push(x,y,z);if(uv)u.push(U,V)}
   ix[i]=q[0]}}
 const ut=new T.BufferGeometry();ut.setAttribute('position',new T.Float32BufferAttribute(pos,3));ut.setAttribute('normal',new T.Float32BufferAttribute(nor,3));if(uv)ut.setAttribute('uv',new T.Float32BufferAttribute(u,2));ut.setIndex(ix);return ut
}
// styrka: rakt framifrån, kant: extra där man ser ytan snett, dis: hur suddig speglingen är
const YTA={paint:[.07,.55,.42],glass:[.10,.75,.05],lins:[.10,.80,.03],silver:[.20,.40,.25],spegel:[.80,.2,.02],black:[.012,.10,.35],carbon:[.05,.40,.16],trim:[.012,.10,.4],tail:[.05,.35,.06],head:[.03,.2,.05],disk:[.30,.3,.25],ok:[.05,.35,.12]}
export function blank(m,k){
 const y=YTA[k];if(!y||!m.isMeshPhongMaterial)return m
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 #if NUM_HEMI_LIGHTS > 0
 {vec3 V=normalize(vViewPosition),R=inverseTransformDirection(reflect(-V,normal),viewMatrix),hs=hemisphereLights[0].skyColor;float h=R.y,q=${y[2].toFixed(3)};
  vec3 topp=vec3(.30,.47,.78),rand=vec3(1.02,1.0,.95),mark=vec3(.20,.20,.19),trad=vec3(.12,.15,.12);
  float kant=.055+.030*sin(atan(R.z,R.x)*9.)+.018*sin(atan(R.z,R.x)*23.);
  vec3 hi=mix(rand,topp,smoothstep(.02,.75,h));hi=mix(trad,hi,smoothstep(kant-q*.5,kant+q,h));hi=mix(mark,hi,smoothstep(-.06-q,.0,h));
  float f=${y[0].toFixed(3)}+${y[1].toFixed(3)}*pow(1.-clamp(dot(V,normal),0.,1.),4.);
  outgoingLight+=hi*hs*f*.62;${k==='glass'||k==='lins'?'diffuseColor.a=min(1.,diffuseColor.a+f*.8);':''}}
 #endif
 #include <opaque_fragment>`)}
 m.customProgramCacheKey=()=>'finbil-'+k
 const clone=m.clone;m.clone=function(){return blank(clone.call(this),k)}   // andras bilar är kopior och ska blänka likadant
 return m
}
const GLANS={paint:[90,0x55504c],glass:[140,0xaab4bd],lins:[160,0xffffff],silver:[60,0x9aa0a6],carbon:[50,0x555b63],black:[18,0x1c1d20],tail:[120,0xffffff],rubber:[8,0x0c0c0c],liner:[6,0x080808]}
export function finbil(T,root){
 root.traverse(o=>{if(!o.isMesh||o.userData.livery||!o.userData.sund||o.userData.fin)return
  const k=o.userData.sund;o.userData.fin=1;o.geometry=mjuk(T,o.geometry,k==='rubber'?50:34);const m=o.material;if(!m.isMeshPhongMaterial)return
  m.flatShading=false;if(GLANS[k]){m.shininess=GLANS[k][0];m.specular.setHex(GLANS[k][1])}
  if(k==='lins'){m.transparent=true;m.opacity=.10;m.depthWrite=false;o.castShadow=false;o.renderOrder=2}
  blank(m,k);m.needsUpdate=true})
}
