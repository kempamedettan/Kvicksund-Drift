// Isak 0.167: RB1-liveryn, en rosa lackering med loggan. Finns till alla bilar och väljs bland färgerna i garaget (garage.js).
// Lacken är färgen RB1 (#e0729e), så den sparas och skickas till de andra som en vanlig färg. Låses upp med achievementet
// "Hemma hos Isak" (ACH i game.js). Mönstret ritas i monster() och ligger direkt på lackens ytor. Loggan klipps ut ur
// karossen med klipp(), så att den följer formen, dörren och bucklorna.
export const RB1='#e0729e',arRb1=c=>String(c).toLowerCase()===RB1
// Var loggan sitter på dörrarna på varje bil, i meter från bilens mitt: [riktning, x, y, z, radie]. z är negativt framåt.
export const PLATSER={
 0:['sida',.95,.62,.05,.24],      // Sund 56
 1:['sida',.97,.58,.05,.23],         // Pilen RS
 2:['sida',.98,.88,0,.28],      // Viken 4×4
 3:['sida',.92,.6,.1,.23],          // Gnistan
 4:['sida',.98,.58,.1,.23],                                       // Sidvind GT (glastak)
 5:['sida',1.12,1.4,-2.95,.2],          // Mälaren XL
 6:['sida',.95,.72,.05,.25],        // Sund WR
 7:['sida',1.02,.86,0,.27],      // Bryggan V8
 8:['sida',1.24,1.95,-3.9,.38],                            // Lastbilen
 9:['sida',.94,.6,-.02,.21],           // Tjuren V12
 11:['sida',.95,.58,0,.23]           // Horisont GT (Filip 0.189)
}
const RIKT={hoger:[[1,0,0],[0,1,0]],vanster:[[-1,0,0],[0,1,0]]}
const N=48,UT=.011,DJUP=.3   // hörn på cirkeln, hur långt utanför lacken loggan ligger, hur djupt det letar efter ytor

// Lådbilarnas (7) loggor sitter på själva lådan, så att de följer med när lådan flyttas vid en krock.
const fast=m=>m.userData.sund?m.parent:m
// Klipper ut en cirkel ur trianglarna i ytor. skala: bilens mått i garage.js, så att cirkeln blir rund på riktigt.
// Ger en mesh per grupp, så att det som sitter på dörren följer med dörren.
function klipp(T,car,ytor,skala,[rikt,cx,cy,cz,r],mat){
 const D=new T.Vector3(...RIKT[rikt][0]),V=new T.Vector3(...RIKT[rikt][1]),U=new T.Vector3().crossVectors(V,D),C=new T.Vector3(cx,cy,cz)
 const inv=car.matrixWorld.clone().invert(),S=new T.Matrix4().makeScale(...skala),per=new Map(),e=new T.Vector3(),f=new T.Vector3()
 for(const m of ytor){
  const M=S.clone().multiply(inv).multiply(m.matrixWorld),p=m.geometry.attributes.position,ix=m.geometry.index,n=ix?ix.count:p.count
  for(let i=0;i<n;i+=3){
   const t=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(M))
   const nor=e.subVectors(t[1],t[0]).cross(f.subVectors(t[2],t[0])).normalize();if(nor.dot(D)<.3)continue
   let q=t.map(v=>{const d=v.clone().sub(C);return [d.dot(U)/r,d.dot(V)/r,d.dot(D)]})
   if(q.every(v=>v[2]>DJUP)||q.every(v=>v[2]<-DJUP)||q.every(v=>v[0]>1)||q.every(v=>v[0]<-1)||q.every(v=>v[1]>1)||q.every(v=>v[1]<-1))continue
   for(let k=0;k<N&&q.length;k++){   // en kant av cirkeln i taget
    const a=(k+.5)*2*Math.PI/N,c=Math.cos(a),s=Math.sin(a),h=Math.cos(Math.PI/N),ut=[]
    for(let j=0;j<q.length;j++){const A=q[j],B=q[(j+1)%q.length],da=A[0]*c+A[1]*s-h,db=B[0]*c+B[1]*s-h
     if(da<=0)ut.push(A);if(da<=0!==db<=0){const w=da/(da-db);ut.push(A.map((v,l)=>v+(B[l]-v)*w))}}
    q=ut}
   if(q.length<3)continue
   let g=per.get(fast(m));if(!g)per.set(fast(m),g={p:[],uv:[],M:S.clone().multiply(inv).multiply(fast(m).matrixWorld).invert()})
   for(let j=2;j<q.length;j++)for(const v of [q[0],q[j-1],q[j]]){
    e.copy(C).addScaledVector(U,v[0]*r).addScaledVector(V,v[1]*r).addScaledVector(D,v[2]+UT).applyMatrix4(g.M)
    g.p.push(e.x,e.y,e.z);g.uv.push(.5+v[0]*.5,.5+v[1]*.5)}
  }
 }
 return [...per].map(([parent,g])=>{
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geo.computeVertexNormals()
  const o=new T.Mesh(geo,mat.clone());o.receiveShadow=true;o.visible=false;parent.add(o);return o})
}
// ---------- mönstret. Samma uppdelning av bilden som Coral Ivory i world.js: sidorna överst (512 var), sedan huven och
// taket/bakluckan (1024 var), sist fram och bak. S = pixlar per meter.
const S=418,W=2048,HJ='#bf2f72',HET='#ff4f9a',LJUS='#ffb9d3',VIT='#ffffff',SVART='#16121a'
function monster(){
 const cv=document.createElement('canvas');cv.width=W;cv.height=2560;const c=cv.getContext('2d')
 const slump=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(56)
 const box=(x,y,w,h,fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.fillStyle=RB1;c.fillRect(0,0,w,h);fn();c.restore()}
 const form=(P,col,L)=>{c.fillStyle=col;c.beginPath();for(const q of L)c.lineTo(...P(...q));c.fill()}
 // en fartlinje: spets framåt, tjockast bak. z från a till b, höjden y och tjockleken t i meter
 const strimma=(P,a,b,y,t,col,lyft=.1)=>{const n=24,L=[],h=k=>y+lyft*k*k;for(let i=0;i<=n;i++)L.push([a+(b-a)*i/n,h(i/n)+t*i/n/2]);for(let i=n;i>=0;i--)L.push([a+(b-a)*i/n,h(i/n)-t*i/n/2]);form(P,col,L)}
 const sidor=fn=>{for(const [y0,d] of [[0,1],[512,-1]])box(0,y0,W,512,()=>fn((z,y)=>[W/2+d*z*S,512-(y-.15)*S]))}
 const huv=fn=>box(0,1024,1024,1024,()=>{for(const q of [-1,1])fn((z,y)=>[512+q*y*S,-z*S])})
 const tak=fn=>box(1024,1024,1024,1024,()=>{for(const q of [-1,1])fn((z,y)=>[512+q*y*S,z*S])})
 const andar=(fram,bak)=>{box(0,2048,1024,512,()=>{if(fram){c.fillStyle=fram;c.fillRect(0,512-.27*S,1024,512)}});box(1024,2048,1024,512,()=>{if(bak){c.fillStyle=bak;c.fillRect(0,512-.3*S,1024,512)}})}
 // svansen: linjerna börjar bakom hjärtat på dörren (z 0, y 0,6) och drar bakåt, så att loggan hör ihop med lacken
 const svans=P=>{strimma(P,-.05,2.6,.5,.15,HJ,.1);strimma(P,-.05,2.6,.6,.09,HET,.14);strimma(P,-.05,2.6,.68,.05,LJUS,.16)}
 {   // vita spetsiga kilar med mörkrosa kant och en tunn svart linje
  sidor(P=>{svans(P);const kil=(o,col)=>{form(P,col,[[-2.6,.3+o],[-1.1,.36+o],[-1.3,.5+o],[-.2,.36+o],[-.2,-.2],[-2.6,-.2]]);form(P,col,[[.35-o,.2],[1.5,.62+o],[1.25,.72+o],[2.6,1.02+o],[2.6,-.2],[.35-o,-.2]])}
   kil(.03,HJ);kil(0,VIT);kil(-.08,SVART);kil(-.11,RB1)
   form(P,SVART,[[-2.6,.27],[2.6,.27],[2.6,-.2],[-2.6,-.2]])})
  huv(P=>{for(const [o,col] of [[-.03,HJ],[-.07,VIT],[-.11,SVART],[-.14,VIT]])form(P,col,[[-2.6,.98+o],[-1.5,.62+o],[-1.7,.5+o],[-.6,.2+o],[-.6-o,0],[-1.25-o*2,0],[-2.6,.55-o]])})
  tak(P=>{for(const [o,col] of [[.01,HJ],[-.025,VIT],[-.055,SVART],[-.075,VIT]])form(P,col,[[-.2-o,0],[-.2,.12+o],[.7,.3+o],[.6,.4+o],[2.6,.62+o],[2.6,.36-o],[1+o,0]])})
  andar(SVART,SVART)}
 // glittret: små korn i olika rosa och några vita. Resten av glittret är korn() som blänker när bilen rör sig
 const under=c.getImageData(0,0,W,2560).data
 for(let i=0;i<9000;i++){const x=slump()*W|0,y=slump()*2560|0;if(under[(y*W+x)*4]<90)continue;   // inget glitter på det svarta
  c.globalAlpha=.3+.6*slump();c.fillStyle=[LJUS,VIT,HET,LJUS,HET][i%5];const s=2+slump()*2.5;c.fillRect(x,y,s,s)}
 return cv
}
// små korn som lutar åt olika håll (normalMap), så att lacken gnistrar i solen
function korn(){
 const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d');c.fillStyle='rgb(128,128,255)';c.fillRect(0,0,512,512)
 for(let x=0;x<512;x+=8)for(let y=0;y<512;y+=8)if(Math.random()<.17){const a=Math.random()*7,r=Math.random()*62;c.fillStyle='rgb('+Math.round(128+Math.cos(a)*r)+','+Math.round(128+Math.sin(a)*r)+','+Math.round(128+Math.sqrt(127*127-r*r))+')';c.fillRect(x,y,8,8)}
 return cv
}
// bildens läge (uv) på lackens ytor, i bilens egna mått. Höga bilar trycks ihop på höjden så att de får plats.
function lagg(T,car,ytor,klara){
 const inv=car.matrixWorld.clone().invert(),v=[0,1,2].map(()=>new T.Vector3()),e=new T.Vector3(),f=new T.Vector3(),b=new T.Box3()
 for(const m of ytor)b.expandByObject(m)
 b.applyMatrix4(inv);const h=Math.min(1,1.35/b.max.y)
 for(const m of ytor){if(klara.has(m.geometry))continue
  m.geometry=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  const p=m.geometry.attributes.position,uv=new Float32Array(p.count*2),M=inv.clone().multiply(m.matrixWorld)
  for(let i=0;i<p.count;i+=3){
   for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,i+k).applyMatrix4(M)
   const n=e.subVectors(v[1],v[0]).cross(f.subVectors(v[2],v[0])).normalize(),ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z),mz=v[0].z+v[1].z+v[2].z,l=v[0].x+v[1].x+v[2].x<0
   for(let k=0;k<3;k++){const {x,z}=v[k],y=v[k].y*h;let X,Y
    if(ay>=ax&&ay>=az*.6){if(mz<-.9){X=512-x*S;Y=1024+Math.max(0,-z)*S}else{X=1536+x*S;Y=1024+Math.max(0,z)*S}}
    else if(ax>=az){X=W/2+(l?1:-1)*z*S;Y=(l?0:512)+512-(y-.15)*S}
    else{X=mz<0?512-x*S:1536+x*S;Y=2560-(y-.15)*S}
    uv[(i+k)*2]=X/W;uv[(i+k)*2+1]=1-Y/2560}}
  m.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))}
}
// modeller: {nr:{lack:[mesh],ytor:[mesh],fore(){}}}. lack får mönstret, ytor är där loggan klipps ut.
// klara: geometrier som redan har rätt uv (Pilen RS). delar: [mesh,ljus,färg] som inte är lack, falgar och nav: hjulen, dolj: dekor som göms (startnumret på Sund WR). skalor: vehicles i garage.js. Ger tillbaka visa(M,färg,modell).
export function livery(T,car,modeller,vehicles,klara,delar,falgar,nav,dolj){
 const mat=new T.MeshPhongMaterial({color:0xffffff,emissive:0x303030,shininess:8,specular:0x000000,flatShading:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,transparent:true,depthWrite:false})
 const alla=[],lack=[];let bild=null,glitter=null
 for(const nr in modeller){const v=vehicles[nr],q=modeller[nr];q.fore?.();car.updateMatrixWorld(true)
  lagg(T,car,q.lack,klara);for(const m of q.lack)lack.push(m)
  const [,x,y,z,r]=PLATSER[nr]
  for(const a of [['hoger',x,y,z,r*1.2],['vanster',-x,y,z,r*1.2]])for(const o of klipp(T,car,q.ytor,[v[10],v[9],v[8]],a,mat))alla.push({o,nr:+nr})}
 return {alla,lack,visa(M,farg,modell){const pa=arRb1(farg)
  if(pa&&!bild){   // ritas och laddas först när någon väljer den
   bild=new T.CanvasTexture(monster());bild.colorSpace=T.SRGBColorSpace;bild.anisotropy=8
   glitter=new T.CanvasTexture(korn());glitter.wrapS=glitter.wrapT=T.RepeatWrapping;glitter.repeat.set(6,7.5);glitter.anisotropy=8
   mat.map=new T.TextureLoader().load('marken/rb1.png');mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=8}
  if(!bild)return
  for(const o of lack){const c=M(o)?.material;if(!c)continue
   if(c.map!==(pa?bild:null)){c.map=pa?bild:null;c.normalMap=pa?glitter:null;c.specularMap=pa?bild:null;c.needsUpdate=true}
   if(pa){c.color.set(0xffffff);c.specular?.set(0xb06a88);c.shininess=60}}
  // resten av bilen: framläpp, kjolar, diffuser och lister blir helt svarta och blanka delar ljusrosa. c.userData.rb = är rosa nu
  for(const [o,ljus,f0] of delar){const c=M(o);if(!c)continue
   if(pa){c.material.color.set(ljus?LJUS:SVART);c.userData.rb=1}else if(c.userData.rb){c.material.color.set(f0);c.userData.rb=0}}
  for(const o of dolj){const c=M(o);if(c)c.visible=!pa}
  if(pa){for(const o of falgar){const c=M(o);if(c)c.material.color.set(HET)}for(const o of nav){const c=M(o);if(c)c.material.color.set(VIT)}}
  for(const {o,nr} of alla){const c=M(o);if(!c)continue;c.visible=pa&&nr===modell;if(c.visible&&c.material.map!==mat.map){c.material.map=mat.map;c.material.needsUpdate=true}}}}
}
