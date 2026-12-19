import {golfView} from './golf.js'
import {subway,heightAt,deck,roadHeight,trafficRoad} from './terrain.js'
import {soft} from './soft.js'
import * as T from './three.js'
import {life} from './life.js'
export function world(view,D){
let layer=-1
const H=(x,z)=>roadHeight(D,layer,x,z)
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
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(61,1,.12,1300),sun=new T.DirectionalLight(0xffe6c1,2.4)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:170});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002
scene.add(sun,sun.target,new T.HemisphereLight(0xe4efff,0xc0ad9c,1.67))
scene.fog=new T.FogExp2(0xffe4bd,.0031)
let seed=44;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const sunVector=new T.Vector3()
scene.userData.sun=sunVector
const sky=new T.Mesh(new T.SphereGeometry(1100,48,32),new T.ShaderMaterial({uniforms:{sunDir:{value:sunVector}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 dir;uniform vec3 sunDir;
void main(){
vec3 d=normalize(dir);float h=max(d.y,0.);
vec3 c=mix(vec3(1.,.839,.645),vec3(.39,.748,.901),smoothstep(.0,.32,h));c=mix(c,vec3(.072,.35,.672),smoothstep(.23,.82,h));
float s=distance(d,sunDir);
c+=vec3(.43,.248,.085)*exp(-s*5.);c=mix(c,vec3(1.,1.,.87),1.-smoothstep(.041,.043,s));gl_FragColor=vec4(c,1.);}`}))
sky.renderOrder=-5;scene.add(sky)
const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(.5,1,7),ball=new T.DodecahedronGeometry(.5),mat=new T.MeshLambertMaterial({flatShading:true}),base=new T.Object3D(),col=new T.Color()
let batches=new Map()
function obj(geo,x,y,z,w,h,d,c,rot=0,rx=0,rz=0){
let list=batches.get(geo);if(!list)batches.set(geo,list=[])
list.push([x,y,z,w,h,d,c,rot,rx,rz])}
function box(...a){obj(cube,...a)}
function flush(shadows=true){
for(let [geo,A] of batches){const m=new T.InstancedMesh(geo,mat,A.length);let i=0
for(let [x,y,z,w,h,d,c,rot,rx,rz] of A){base.position.set(x,y,z);base.scale.set(w,h,d);base.rotation.set(rx,rot,rz,'YXZ');base.updateMatrix();m.setMatrixAt(i,base.matrix);m.setColorAt(i++,col.set(c))}
m.receiveShadow=m.castShadow=shadows;scene.add(m)}batches.clear()}
for(let i=0;i<(ren.cpu?0:76);i++){let a=rnd()*6.28,b=rnd()*125+50;for(let j=0;j<5;j++)obj(ball,Math.cos(a)*680+rnd()*75,b+rnd()*12,Math.sin(a)*680,26+rnd()*100,6+rnd()*17,45,0xfffcf0)}
flush(false)
const ground=new Map()
function face(a,b,c,y,k){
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
function drape(p,y,k,stage=0){
 if(p.length<3)return
 let step=k===0x7bb04c?10:p.some(([x,z])=>canalGrade(x,z)||x>-148&&x< -102&&z> -1288&&z< -1230)?2:(lifted.has(layer)||p.some(([x,z])=>x>=-310&&x<=-50&&z>=-920&&z<=-500))?5:20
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
  drape(left,y,k,axis);drape(right,y,k,axis);return
 }
 for(let i=2;i<p.length;i++)face(p[0],p[i-1],p[i],y,k)
}
function tri(a,b,c,y,k){drape([a,b,c],y,k)}
function area(p,y,k){for(let [a,b,c] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))tri(p[a],p[b],p[c],y,k)}
function surface(){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 for(let {p,c,i,j} of ground.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
  let m=new T.Mesh(g,material);m.receiveShadow=true;m.userData.chunk=[i*144+72,j*144+72];scene.add(m)
 }ground.clear()
}
const cells=atob(D.solidCells),canopy=atob(D.cover)
for(let j=0;j<346;j++)for(let i=0;i<300;i++){
 let n=j*300+i;if(!(cells.charCodeAt(n>>3)&(1<<(n%8))))continue
 let x=i*20-3000,z=j*20-4290,a=[x,z],b=[x+20,z],c=[x+20,z+20],d=[x,z+20]
 let wood=canopy.charCodeAt(n>>3)&(1<<(n%8)),k=wood?0x4c723e:0x88aa53;if(canalGrade(x+10,z+10)||x>=-160&&x< -100&&z>=-1270&&z< -1230){
 drape([a,d,c,b],0,k)
 }else if(x>=-300&&x< -60&&z>=-910&&z< -510){
 for(let X=x;X<x+20;X+=5)for(let Z=z;Z<z+20;Z+=5){
 let u=[X,Z],v=[X+5,Z],w=[X+5,Z+5],q=[X,Z+5],rise=Math.abs(H(...u)-H(...v))/5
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
 for(let sign of [-1,1]){
 if(sign<0&&v< -141&&v> -200&&u<22&&u> -24)continue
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
 geo.p.push(aa[0],g-.04,aa[1],bb[0],b-.04,bb[1],U,-.1,V,U,-.1,V,bb[0],b-.04,bb[1],W,-.1,Q)
 col.set(0xbba477);for(let n=0;n<6;n++)geo.c.push(col.r,col.g,col.b)
 }}
}
for(let p of D.fields)area(p,.012,0xc3b75b)

for(let [p,k] of D.golf){
 const colors=[0x53813e,0x7bb04c,0xa3ce59,0x3288aa,0xecc88a,0x84ba52]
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
for(let [id,[p,q,w]]of D.entries.entries())link([p,q],(x,z,a,l)=>{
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
for(let p of D.parks)area(p,.026,0x66696b)
flush(false)
let water=new T.Mesh(new T.PlaneGeometry(12500,12500),new T.MeshBasicMaterial({color:0x338ba1}));water.rotation.x=-Math.PI/2;water.position.y=0;scene.add(water)
for(let i=0;i<(ren.cpu?240:1600);i++)box((rnd()-.5)*1400,.022,-280+(rnd()-.5)*365,1+rnd()*14,.01,.1+rnd()*.6,rnd()<.6?0x5ab1bc:0x9bdeda)
flush(false)
function point(x,z,a,f,r){return [x+Math.cos(a)*f-Math.sin(a)*r,z+Math.sin(a)*f+Math.cos(a)*r]}
function strip(x,z,a,l,w,r,y,c){let A=point(x,z,a,0,r-w/2),B=point(x,z,a,l,r-w/2),C=point(x,z,a,l,r+w/2),E=point(x,z,a,0,r+w/2);drape([A,E,C,B],y,c)}
function link(path,fn){for(let i=1;i<path.length;i++){let [x,z]=path[i-1],[X,Z]=path[i];fn(x,z,Math.atan2(Z-z,X-x),Math.hypot(X-x,Z-z))}}
function beam(x,z,a,f,r,y,w,h,d,c){let [X,Z]=point(x,z,a,f,r);let slope=w>2?(H(X+.5*w*Math.cos(a),Z+.5*w*Math.sin(a))-H(X-.5*w*Math.cos(a),Z-.5*w*Math.sin(a)))/w:0
 box(X,H(X,Z)+y,Z,w*Math.hypot(1,slope),h,d,c,-a,0,Math.atan(slope))}
function lamp(x,z,a,side){
 beam(x,z,a,0,0,3.8,.14,7.6,.14,0x475465);beam(x,z,a,0,-1*side,7.6,.12,.12,2.1,0x354050);beam(x,z,a,0,-2*side,7.55,.47,.16,1,0x273546);beam(x,z,a,0,-2*side,7.45,.39,.05,.95,0xffedb5)}
function gap(x,z,r=0){return D.junctions.some(([u,v,s])=>Math.abs(x-u)<s+r&&Math.hypot(x-u,z-v)<s+r)}
for(let [id,[p,w,name,main,dirt,bridge]] of D.roads.entries()){
 layer=id
 let steps=0
 link(p,(x,z,a,l)=>{
 let c=dirt?0xb19970:main?0x444957:0x57595e,y=main?.063:.043
 strip(x,z,a,l,w+1,0,.033,0x928977);strip(x,z,a,l,w,0,y,c)
 for(let i=0;i<10;i++)tri([x,z],point(x,z,i*.62832,w/2,0),point(x,z,(i+1)*.62832,w/2,0),y,c)
 if(main&&!dirt){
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
 if(w>=7)for(let f=(9-steps%9)%9;f<l;f+=9){let [u,v]=point(x,z,a,f,0);if(!gap(u,v))strip(u,v,a,Math.min(3.2,l-f),.16,0,.09,0xfff9ea)}
 if(name!=='Kvicksundsbron'&&Math.abs(z)<1350)for(let f=(48-steps%48)%48;f<l;f+=48){let [u,v]=point(x,z,a,f,w/2+.63);if(!gap(u,v,3)&&Math.hypot(u-682,v-478)>19)lamp(u,v,a,1)}
 }
 if(main&&!bridge)for(let f=(32-steps%32)%32;f<l;f+=32){
  for(let side of [-1,1]){
   let r=(w/2+.68)*side
   if(gap(...point(x,z,a,f,r),3))continue
   beam(x,z,a,f,r,.46,.115,.96,.135,0xebeade)
   beam(x,z,a,f,r,.772,.122,.21,.139,0x1d2634)
   beam(x,z,a,f,r,.78,.135,.091,.143,0xf4de8c)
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
 if(bridge){
 if(!lifted.has(id))beam(x,z,a,l/2,0,-.52,l+.1,1.1,w+.6,0x6d7376)
 for(let s of [-1,1]){
 let r=s*(w/2+.15)
 for(let h of [.22,.68,1.15])beam(x,z,a,l/2,r,h,l+.12,h==.22?.34:.105,h==.22?.45:.125,h==.22?0xb2b1a9:0x485866)
 for(let f=0;f<l;f+=2.6)beam(x,z,a,f,r,.73,.11,1.02,.1,0x526275)
 }
 if(name==='Kvicksundsbron'&&l>10){for(let f=7;f<l;f+=32){let [u,v]=point(x,z,a,f,6.38);lamp(u,v,a,1)}}
 }
 })
}
for(let [p,id] of D.fillets){layer=id;area(p,.068,D.roads[id][3]?0x444957:0x57595e)}
layer=-1
for(let p of D.rail)link(p,(x,z,a,l)=>{
strip(x,z,a,l,3.4,0,.035,0x7d746d);for(let r of [-.76,.76])strip(x,z,a,l,.11,r,.039,0x343338)
if(z<-165&&z>-375){beam(x,z,a,l/2,0,-.65,l+.05,1.35,4.6,0x495963);for(let r of [-2,2])beam(x,z,a,l/2,r,.67,l,.18,.14,0x354654)
for(let f=0;f<l;f+=20){beam(x,z,a,f,-1.9,3.6,.2,7.2,.2,0x334456);beam(x,z,a,f,-.9,7,.16,.13,2.4,0x334456)}}
})
// Dedicated cycle tracks, shared paths and painted on-road lanes.
for(let [i,[p,lane,bridge,loose,tunnel]] of D.cycles.entries()){
 layer=-i-2
 if(i===3)continue
 if(i===0){p=p.slice(0,6)}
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
 if(bridge){
 let s=Math.sign((x-.374*(z+214))*(-Math.sin(a)))||1
 beam(x,z,a,l/2,s*1.41,.94,l,.11,.09,0x3e555a)
 for(let f=0;f<l;f+=3)beam(x,z,a,f,s*1.41,.48,.08,1,.08,0x465b61)
 }
 }
 offset+=l
 })
}
layer=-1
{
 // The two edges of every section follow the same cut as the terrain mesh.
 let v=D.passage
 for(let i=1;i<v.length;i++){
  let [o,h,A,B]=v[i-1],[q,k,C,E]=v[i]
  for(let [a,b,c,ha,hb,hc]of [[A,B,E,h,h,k],[A,E,C,h,k,k]]){
   face(a,b,c,.042,0x646b70)
   const {p}=ground.get(Math.floor(a[0]/144)*1000+Math.floor(a[1]/144))
   p[p.length-8]-=ha;p[p.length-5]-=hb;p[p.length-2]-=hc
  }
  for(let [a,b]of [[A,C],[B,E]]){
   let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),angle=-Math.atan2(b[1]-a[1],b[0]-a[0]),y=H(x,z),g=(h+k)/2
   box(x,y-g/2-.06,z,l+.06,g+.18,.22,i%7?0xb7b8b2:0xa9aea9,angle)
   if(g>.62)box(x,y-g+.43,z,l+.04,.18,.27,0x36778b,angle,0,Math.atan2(h-k,l))
   if(g>.18)box(x,y-g+.11,z,l+.05,.16,.41,0xe4ddca,angle,0,Math.atan2(h-k,l))
  }
  if(i%4<2)box(...[o[0],H(...o)-h+.055,o[1]],1.03,.024,.075,0xf5ebca,-Math.atan2(q[1]-o[1],q[0]-o[0]),0,Math.atan(h-k))
 }
 let a=-.374
 beam(7,-191,a,-1,0,-.28,27,.53,6.35,0x878e90)
 for(let f=-13;f<=12;f+=4){
  beam(7,-191,a,f,0,-1.43,.31,.095,3.8,0x364856)
  beam(7,-191,a,f,0,-1.50,.24,.055,3.3,0xfff8d2)
  for(let j of [-1,1])beam(7,-191,a,f,j*2.7,-2.36,.24,3.94,.18,0x6a8087)
 }
 for(let f of [-14.45,12.43])beam(7,-191,a,f,0,-.55,.39,1.12,6.09,0x929a9a)
 link(D.cycles[0][0].slice(-5),(x,z,a,l)=>strip(x,z,a,l,3.51,0,.039,0x747676))
}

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
layer=-1
surface();flush()
const tiles=new Map()
function put(o){
 let id=Math.floor(o[0]/144)*1000+Math.floor(o[1]/144)
 if(!tiles.has(id))tiles.set(id,[]);tiles.get(id).push(o)}
for(let [[x,z],[X,Z],id,kind] of D.rails)if(kind!==1)put([x,z,X,Z,id,kind,'rail'])
for(let [[x,z],[X,Z],wood] of D.fences)put([x,z,X,Z,wood,0,'fence'])
for(let [x,z,a] of D.patios)put([x,z,a,0,0,0,'deck'])
for(let [x,z,a] of D.pools)put([x,z,a,0,0,0,'pool'])
for(let o of D.trees)put(o)
// Nyckelövägen. The same oriented parts drive rendering, the map and collisions.
// Roof triangles are authored once in unit space and batched per streaming cell.
function nyGeometry(vertices){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(2),3))
 g.computeVertexNormals()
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
const nyFine=new Map(),nyLive=new Map()
function nyHouse(n,fine){
 const {parts,wall,roof,entry,kind,seed,style}=n
 const white=0xfffaeb,ink=0x323d42,metal=0x667074,wood=0xb88c64,stone=0x938e85
 const garage=kind===1,shed=kind===2,commercial=kind===3
 const trim=([14,38,83,137,172,209,220,226,228,270].includes(seed)?0x384043:white)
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
  if(seed===66||seed===69)rise=d*.295
  if(seed===171||seed===173)rise=d*.21
  if(seed===267)rise=2.69
  let tilt=Math.atan2(rise,d/2),over=shed?.25:.41
  function b(f,r,y,W,L,D,c,rx=0,rz=0){
   const [u,v]=point(x,z,a,f,r);box(u,base+y,v,W,L,D,c,-a,rx,rz)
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
    if(isEntrance||seed===66||seed===267||seed===173){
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
       panel(f,.156,high/2,width-.15,high-.08,.09,seed%3||seed===69?0xe7e6df:0x626568)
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
      if(!shed&&seed!==66)panel(0,.93,2.52,Math.min(len,2.72),.16,2.11,roof,0,-.11)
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
   if(fine&&!index&&!kind&&side===(front+2)%4&&clear(0,2.2)&&len>5.1&&n.access!=null&&seed%3!==1&&![171,173,267,307].includes(seed)){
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
   obj(ball,u,H(u,v)+size*.43,v,size*1.35,size,size*1.25,seed%2?0x527035:0x566d35,-a)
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
  let [x,z,a]=n.post,y=H(x,z)
  box(x,y+.58,z,.118,1.15,.12,wood,-a)
  box(x,y+1.03,z,.31,.44,.36,seed%2?0x364442:0x8a3830,-a)
  box(x,y+1.27,z,.38,.07,.41,ink,-a,0,.18)
  let [u,v]=point(x,z,a,-.17,0)
  box(u,y+1.06,v,.022,.09,.251,white,-a)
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
  for(let n of rows)nyHouse(n,true)
  flush(false)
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
 const id=Math.floor(o[0]/48)*1000+Math.floor(o[1]/48)
 if(!nyFine.has(id))nyFine.set(id,[])
 nyFine.get(id).push(n)
}
const packed=atob(D.pine)
function coord(i){return (packed.charCodeAt(i)+256*packed.charCodeAt(i+1))*.2}
for(let i=0;i<packed.length;i+=4)put([coord(i)-3000,coord(i+2)-4290,9+rnd()*11,1])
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
 for(let i=cx-dist;i<=cx+dist;i++)for(let j=cz-dist;j<=cz+dist;j++){
 let id=i*1000+j,A=tiles.get(id)
 if(!A||active.has(id))continue
 seed=1234567+id*13
 let start=scene.children.length
 for(let o of A){
 if(typeof o[6]==='string'){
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
 let [x,z,h,dense]=o,k=rnd(),b=H(x,z)
 let size=Math.min(9.4,h*(dense?.51:.53))
 box(x,b+h*.19-.3,z,.43,h*.44+.72,.43,0x624532)
 if(k<(dense?.83:.63)){
  obj(cone,x,b+h*.54,z,size,h*.72,size,k<.32?0x16483d:k<.57?0x20533d:0x375d36)
  if(!ren.cpu||!dense||k<.35)obj(cone,x,b+h*.76,z,size*.74,h*.57,size*.74,k<.32?0x26604b:0x436d41)
 }else obj(ball,x,b+h*.6,z,Math.min(10,h*.71),h*.76,Math.min(10,h*.72),k<.76?0x94a639:k<.93?0x548139:0xad9837)
 continue}
 let [x,z,w,d,a,type]=o,store=type===1,h=store?5:w>23?6:d<6?2.7:rnd()>.68?5.7:3.35
 if(type===1||type>=10)continue
 if(nyInfo.has(o)){nyHouse(nyInfo.get(o),false);continue}
 let garage=o[6]>=0
 if(garage)h=2.95
 let groundY=H(x,z),lower=groundY,upper=groundY
 for(let f of [-w/2,w/2])for(let r of [-d/2,d/2]){let y=H(...point(x,z,a,f,r));lower=Math.min(y,lower);upper=Math.max(y,upper)}
 groundY=(groundY+upper)*.5
 if(Math.abs(x+5.79)<.2&&Math.abs(z+275.3)<.2)lower=-1
 let c=store?0xeed6aa:[0xb33e2b,0x982e22,0xffdfa1,0xecdcb9,0xf3ebd8,0x546166][Math.floor(rnd()*6)],roof=rnd()>.46?0x383846:0x924337
 const b=(f,r,y,W,H,D,k)=>{let [u,v]=point(x,z,a,f,r);box(u,groundY+y,v,W,H,D,k,-a)}
 b(0,0,h/2,w,h,d,c);b(0,0,.16-(groundY-lower)/2,w+.08,.58+groundY-lower,d+.08,0x85807a)
 if(w>24||store)b(0,0,h,w+.6,.44,d+.6,store?0xbb2822:roof)
 else{let g=Math.min(2.9,d*.32);for(let s of [1,-1]){
 let [u,v]=point(x,z,a,0,s*d/4);obj(cube,u,groundY+h+g/2,v,w+.84,.24,Math.hypot(d/2,g)+.83,roof,-a,s*Math.atan2(g,d/2))}
 for(let i=0;i<4;i++)b(0,0,h+g*(i+.45)/4,w-.1,g/4+.06,d*(.76-i/4),c)
 b(w*.23,0,h+g,.65,1.4,.74,0x59453a)}
 if(garage){
 let axis=a+o[6]*Math.PI/2,hw=o[6]%2?d:w,gw=Math.min(4.5,(o[6]%2?w:d)-.45)
 let [u,v]=point(x,z,axis,hw/2+.065,0)
 box(u,groundY+1.26,v,.14,2.52,gw,0xebe9dc,-axis)
 for(let j=1;j<=5;j++){let [r,t]=point(u,v,axis,.076,0);box(r,groundY+j*.45,t,.02,.031,gw,0x53606b,-axis)}
 continue}
 b(0,0,h-.23,w+.22,.22,d+.22,0xfff0d7)
 for(let s of [-1,1]){
 b(s*(w/2-.12),0,h*.5,.21,h,d+.09,0xfffcea)
 for(let f=-w/2+1.6;f<w/2-.8;f+=3.4){
 b(f,s*d/2,h*.54,1.55,1.58,.12,0xfff6de);b(f,s*(d/2+.06),h*.54,1.29,1.32,.08,0x344c5a)}
 b(s*w/2,0,h*.53,.13,1.35,1.45,0x384f5c)
 b(s*(w/2+.074),0,h*.53,.04,1.35,.055,0xffffee)
 b(0,s*(d/2+.14),1.2,1.08,2.36,.14,0x684139)
 b(0,s*(d/2+.29),2.46,1.67,.12,.85,0xf0eee4)
 }
 }
 flush()
 let meshes=scene.children.slice(start)
 for(let m of meshes)m.userData.chunk=[i*144+72,j*144+72]
 active.set(id,{i,j,meshes})
 }
}
function label(t,x,y,z,a,w,h,bg,fg){
let cv=document.createElement('canvas');cv.width=768;cv.height=192
let c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,768,192);c.strokeStyle=fg;c.lineWidth=7;c.strokeRect(9,9,750,174)
c.fillStyle=fg;c.font='bold 124px sans-serif';c.textAlign='center';c.fillText(t,384,139,710)
let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,side:T.FrontSide}));m.userData.roadSign={w,h};m.position.set(x,y,z);m.rotation.y=a;scene.add(m);return m}
// Special premises. f follows the long axis, r points right along its normal.
function premises(x,z,w,d,a,type){
 const y=H(x,z),cream=0xfffaeb,ink=0x293744,glass=0x3e6475,metal=0xa9b8bd,red=0xc72d30,white=0xf8faf9
 function b(f,r,h,W,L,B,c,tilt=0){let [u,v]=point(x,z,a,f,r);box(u,y+h,v,W,L,B,c,-a,tilt)}
 function sign(text,f,r,h,W,L,side,bg,fg){
  let [u,v]=point(x,z,a,f,r)
  label(text,u,y+h,v,side*Math.PI/2-a,W,L,bg,fg)
 }
 function gable(top,rise,c){
  for(let k of [-1,1])b(0,k*d/4,top+rise/2,w+.67,.21,Math.hypot(d/2,rise)+.6,c,k*Math.atan2(rise,d/2))
  for(let j=0;j<10;j++)b(0,0,top+rise*(j+.5)/10,w,rise/10+.01,d*(1-(j+.95)/10),cream)
 }
 function pane(f,r,h,W,L,side){
  b(f,r,h,W,L,.13,white);b(f,r+.085*side,h,W-.17,L-.18,.06,glass)
  b(f,r+.13*side,h,.055,L-.15,.05,white)
 }
 if(type===25){
  // Unmanned OKQ8 with a clear lane between the pump islands.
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
  b(-8,-4,2.88,2.12,6.6,.48,ink);b(-8,-4,5.86,2.36,1.57,.66,white)
  sign('OKQ8',-8,-3.62,5.86,2.24,1.15,0,'#fffdfa','#c82429')
  for(let j=0;j<3;j++)sign(['95  E10','98  E5','DIESEL'][j],-8,-3.68,4.5-j*.8,1.91,.56,0,'#263448','#ffdcb8')
  return
 }
 b(0,0,-.8,w+.09,2.2,d+.09,0x807d72)
 if(type===20||type===21){
  let gym=type===20,top=gym?4.12:6.42
  b(0,0,top/2,w,top,d,0xdedfd6)
  b(0,0,top+.11,w+.56,.29,d+.59,0x37414a)
  for(let j=-w/2;j<=w/2;j+=.42)b(j,-d/2-.025,top/2,.055,top,.06,0xbec5ba)
  if(gym){
   for(let j of [-9,-6,-3,0,3])pane(j,-d/2-.12,1.96,2.36,1.83,-1)
   for(let j of [6.8,8.35])pane(j,-d/2-.12,1.94,1.56,2.78,-1)
   for(let j=0;j<4;j++)b(7.6,-d/2-.53-j*.36,.3-j*.078,4,.63-j*.156,1,0xaba9a1)
   for(let j of [5.55,9.65]){
    b(j,-d/2-1.42,.99,.1,1.39,.11,0x806244)
    b(j,-d/2-.85,1.68,.14,.12,1.73,0x947758)
   }
   sign('GYM 1337',7.54,-d/2-.25,3.71,4.78,.93,2,'#fffcef','#b82737')
   sign('1337',w/2+.11,-2.36,3.25,3.06,1.17,1,'#ffffff','#c92432')
   for(let j of [-5,0,5])pane(j,d/2+.13,2.2,2.22,1.72,1)
  }else{
   for(let j of [-6,-2,2,6,10,13])for(let s of [-1,1])pane(j,s*(d/2+.13),4.97,1.38,1.48,s)
   for(let j of [-4,0,4,8,13])pane(j,-d/2-.13,1.87,1.82,1.67,-1)
   b(10.49,-d/2-.1,1.62,1.64,2.72,.23,white);b(10.49,-d/2-.25,1.95,.58,.58,.06,ink)
   b(10.5,-d/2-1,4.05,8.44,.2,2.55,cream)
   b(10.5,-d/2-1,.04,8.5,.57,2.59,0xb59372)
   sign('SJÖGRÄVNING',10.46,-d/2-.25,3.47,4.32,.82,2,'#242936','#ffffff')
   sign('SJÖGRÄVNING',w/2+.1,0,3.48,4.37,.93,1,'#242936','#ffffff')
  }
 }else if(type===22){
  b(0,0,3.69,w,7.44,d,0x5a4a40);b(0,0,7.51,w+.48,.35,d+.46,ink)
  b(-w/2+2,5.4,3.75,4.14,7.42,7.46,0x56443a)

  for(let j=-25;j<=24;j+=3.8)pane(j,-d/2-.11,2.8,3.55,4.4,-1)

  sign('BÅT-SAM',-w/2-.27,0,5.97,9.19,1.62,-1,'#ffffff','#184873')
  sign('BÅT-SAM',-12,-d/2-.28,6.26,10.75,1.76,2,'#ffffff','#184873')
 }else if(type===23){
  b(0,0,1.77,w,3.56,d,0xe6e1d4);gable(3.57,2.26,0x39383a)
  for(let k of [-1,1]){
   for(let j of [-4,-2,0,2,4])pane(j,k*(d/2+.12),1.81,1.54,1.88,k)
   b(5.36,k*1.94,2.06,3.42,4.12,.19,cream)
   b(5.48,k*1.05,4.51,3.93,.19,2.7,0x414044,k*.58)
   b(7.06,k*1.94,2.06,.17,4.12,.18,white)
  }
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
  let y=H(x,z)
  box(x,y+h*.26,z,.045*h,h*.55,.045*h,k===2?0xdfd5bd:0x735139)
  for(let i=0;i<4;i++)obj(ball,x+Math.cos(i*2.15)*h*.136,y+h*(.6+.079*i),z+Math.sin(i*2.15)*h*.13,h*.47,h*.51,h*.47,[0x54803b,0x689535,0x789840,0x436d3b][(i+k)%4])
 }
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
 // Kvicksundsbron and the adjacent railway truss. Local f points south.
 {
  const x=-31.55,z=-299,a=1.211,steel=0x78949a,light=0xb1c3c0
  let {b,s,sign,pos}=frame(x,z,a)
  for(let f of [-71,-25,25,68,99]){
   for(let [r,d]of [[-1.82,16.9],[10.78,5.9]]){
    b(f,r,-3.3,3.7,5.95,d,0x797d79);b(f,r,-1.39,4.7,.73,d+.54,0xb6b8ae)
    b(f,r,-4.58,5.15,.85,d+.87,0x465455)
   }
  }
  // Twin bascule leaves, joints, hinge housings and warning equipment.
  for(let f of [-22.5,0,22.5]){
   b(f,0,.084,.29,.034,11.86,0x242d36)
   for(let j of [-1,1])b(f+j*.153,0,.106,.045,.02,11.9,light)
  }
  for(let j of [-1,1]){
   b(j*11.25,0,-.95,22.4,.85,12.6,0x485d68)
   for(let r of [6.43,-6.43]){
    b(j*11.2,r,-.52,22.4,1.52,.25,steel)
    for(let n=0;n<11;n++)b(j*(2*n+1),r,-.54,.15,1.49,.4,light)
    b(j*23.4,r,.42,3.63,1.46,1.24,0xadb7b4)
    b(j*23.4,r,1.2,3.75,.12,1.36,0x354855)
    b(j*31,r,2.4,.18,5,.18,iron)
    b(j*31,r,3.7,.48,1.27,.81,ink)
    for(let h of [3.44,4])s(j*30.99,r,h,.64,.41,.42,h===4?0x712a27:0x5acf9b)
    b(j*28,r,1.05,.71,2,.61,0xe0aa37)
    for(let n=0;n<10;n++)b(j*28,r,2.21+n*.484,.19,.49,.156,n%2?ivory:0xcc3827)
   }
   for(let r of [8.44,13.21]){
    b(0,r,6.38,50.7,.36,.33,light)
    b(0,r,.63,50.62,.65,.41,steel)
    for(let i=0;i<8;i++)b(i*6.25-21.875,r,3.58,8.52,.27,.25,light,0,(i%2?1:-1)*.74)
    b(j*25,r,3.22,.47,6.65,.44,steel)
   }
   for(let i=0;i<4;i++){let [u,v]=pos(i*12.5-18.75,10.8),beamAngle=a+j*.365;box(u,H(x,z)+6.45,v,13.35,.17,.22,steel,-beamAngle)}
  }
  for(let f=-25;f<=25;f+=6.25)b(f,10.81,6.59,.32,.28,5.13,light)
  for(let f=-69;f<112;f+=5)beam(x,z,a,f,-7.11,-.22,5.07,.52,2.15,0x949c9d)
  for(let p of D.lake.walls)
   link(p,(u,v,t,l)=>{
    let m=frame(u,v,t,0);m.b(l/2,0,.6,l,1.1,1.22,0x665344)
    for(let k=0;k<l;k+=4)m.b(k,0,.62,.56,1.65,1.39,0x423e38)
    m.b(0,0,1.51,.84,.74,1.26,ivory)
   })
  // Glazed control room, maintenance gallery and antenna.
  let t=frame(-5.79,-275.3,1.249),red=0xd13826
  t.b(0,0,-2.68,6.69,5.86,5.55,0x75797b)
  t.b(0,0,2.92,5.3,6.2,4.57,red)
  t.b(0,0,6.21,7.66,.47,6.95,ivory)
  t.b(0,0,6.84,6.74,1.01,5.65,red)
  t.b(0,0,8.04,6.66,1.54,5.53,0x274559)
  t.b(0,0,8.97,7.34,.4,6.16,red)
  t.gable(7.05,5.88,9.12,1.23,red,0x722d26)
  for(let j of [-1,1]){
   for(let f=-3.3;f<3.4;f+=1.1){
    t.b(f,2.79*j,8.04,.105,1.61,.12,ivory)
    t.b(f,3.37*j,6.89,.062,1.05,.065,iron)
   }
   for(let r=-2.7;r<2.8;r+=1.08)t.b(3.34*j,r,8.04,.12,1.64,.11,ivory)
   t.b(0,j*3.37,7.4,7.66,.074,.09,ivory)
   t.b(j*3.79,0,7.4,.09,.074,6.81,ivory)
   for(let h of [1.73,4.33])t.pane(j*1.63,2.32,h,1.05,1.42,1)
  }
  t.b(1,0,11,.092,4.72,.092,ink);t.s(1,0,13.41,.29,.31,.29,0xff4821)
  t.b(0,3.42,.09,3.22,.28,2.71,steel)
 }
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
 for(let [x,z,w,d,a,type]of D.houses){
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
 for(let [x,z]of [[-63,-476],[-58,-445],[-52,-413]]){
  let m=frame(x,z,1.385)
  m.b(0,0,1.07,18,3.34,5.97,0xaa5944);m.gable(18,6,2.73,1.1,ivory,0x6a5650)
  for(let k=-2;k<=2;k++)m.b(k*3.48,-3.04,1.31,3.17,2.53,.1,ivory)
 }
 for(let [x,z]of [[-4,-427],[1,-407],[7,-398],[45,-421],[42,-386],[-36,-388],[-8,-367]]){
  tree(x,z,6.45,2)
 }
 jetty([[49,-384],[71,-386.3],[89,-387.71],[85,-435.16],[58,-431]],1.83)
 for(let i=0;i<8;i++)box(91+i*-.42,.5,-390-i*5.7,5.75,.17,.28,timber,.081)
 // Dedicated factory halls instead of the bounding rectangle of the whole works.
 for(let [x,z,w,d,a,type] of D.houses){
  if(type!==42&&type!==43)continue
  let m=frame(x,z,a),ab=type===42,h=ab?(w>80?13.4:9.33):6.84
  let wall=ab?0xc2bdb2:0xb56744
  m.b(0,0,h*.5-1.6,w,h+3.2,d,wall)
  m.gable(w,d,h,d*.094,wall,ab?0x4c575c:0x343e45)
  for(let j of [-1,1]){
   m.b(0,j*(d*.5+.06),h-1.6,w-.3,1.85,.14,0x375667)
   for(let f=-w*.5+.48;f<w*.5;f+=5.2)m.b(f,j*(d*.5+.12),h/2,.27,h,.28,ab?0xe0ded6:0x794634)
   for(let r=-d/2+4;r<d/2-2;r+=7.25){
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
 // Piren: central promenade with a timber viewing platform and park furniture.
 {
  let m=frame(48,-243,-.365)
  for(let i=0;i<22;i++)m.b(0,2.2-i*.31,.094,11,.17,.303,i%4?timber:0xc39a70)
  for(let k=-5;k<=5;k+=2){
   m.b(k,-4.21,.1,.19,2.48,.19,iron)
   m.b(k,-4.21,1.35,.24,.14,.24,ivory)
  }
  for(let h of [.59,1.07,1.29])m.b(0,-4.22,h,10.36,.063,.071,iron)
  for(let j of [0,1,2]){
   for(let k of [-1,1])bench(52+j*3+k*4,-236+j*6-k*2,k>0?1.115:4.256,true)
   lamp(54+j*4,-242+j*9,1.18,1)
  }
  for(let x of [44,49,54])tree(x,-222,5.74)
  notice(58,-213,-.45,'Piren',3.24)
  for(let j=0;j<8;j++){
   let x=69+j*2.7,z=-216+j*.8
   beam(x,z,.29,0,0,.105,.094,.023,4.92,ivory)
  }
 }
 // Street frontage of the salon and the grocery store loading side.
 {
  let m=frame(96.1,-56.5,1.479)
  m.b(-10.52,-4.29,1.58,7.45,3.13,.14,0x272d36)
  for(let k of [-13,-10.55,-8.1]){
   m.b(k,-4.4,1.64,2.14,2.53,.12,0x527483)
   m.b(k,-4.48,2.59,2.14,.45,.05,0xb6cbd0)
  }
  m.b(-10.5,-4.94,3.15,7.85,.16,1.72,0x724451)
  m.sign('Azitas Salong',-10.54,-4.41,3.85,7.55,1.16,2,'#372835','#ffe2c4')
  for(let j of [-14.45,-6.61]){m.b(j,-4.92,.36,.71,.72,.68,ink);m.s(j,-4.92,1.02,1.06,1.17,1.04,0x496636)}
  // The old station block. Shopfront facing the street, meeting room at the rear.
  m.b(-.35,-4.38,1.58,10.5,3.16,.22,0x213d39)
  for(let f of [-3.61,2.95]){
   m.b(f,-4.54,1.64,3.72,2.37,.1,0x8db3b7)
   m.b(f,-4.64,1.42,.09,2.49,.12,0xffefd7)
   for(let j of [-.85,.85]){
    m.b(f+j,-4.64,1.5,.76,.92,.07,j<0?0xc5714c:0xf5ebd2)
    m.b(f+j,-4.64,1.81,1.21,.34,.07,j<0?0xc5714c:0xf5ebd2)
   }
  }
  m.b(-.35,-4.59,1.36,1.96,2.73,.11,0xf4e8d0)
  m.b(-.35,-4.66,1.44,1.7,2.4,.08,0x294750)
  m.b(.26,-4.77,1.25,.06,.47,.08,0xd5a64c)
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
  for(let [i,[x,z,a]] of D.marina.boats.entries()){
   let m=frame(x,z,a,0),stripe=[0x235378,0xb05a3b,0x29413f,0x374051,0x759ca5][i%5]
   m.b(-.39,0,.33,4.55,.72,2.16,ivory)
   m.s(1.38,0,.36,2.95,.84,2.16,ivory)
   m.b(-.36,0,.58,4.62,.16,2.19,stripe)
   m.b(-.36,0,.78,4.64,.24,2.19,ivory)
   m.b(-.57,0,.92,3.92,.1,1.85,0xb79576)
   m.b(.48,0,1.18,.34,.55,1.8,0x2d5167,0,.24)
   if(i%3){
    m.b(-.38,0,1.39,1.74,.91,1.76,0x365364)
    m.b(-.38,0,1.89,2.17,.14,1.99,ivory)
    for(let k of [-1,1])m.b(-.9,k*.89,1.38,.1,.91,.06,ivory)
   }
   m.b(-2.81,0,.64,.5,.92,.57,ink)
  }
  // The posts mark the approach lane. Green is to starboard when heading inland.
  for(let k of [-1,1])for(let n=0;n<3;n++){
   let x=-133+k*3.55,z=-1234+n*4.9
   box(x,.34,z,.15,1.49,.15,ink)
   box(x,.95,z,.25,.49,.25,k>0?0x19cd86:0xeb5338)
   box(x,1.21,z,.25,.09,.25,ivory)
  }
  for(let [x,z,title]of [[-138,-1246,'BÅT-SAM  /  RAMP'],[-115,-1252,'VATTENSKOTER'],[-138,-1266,'BÅTSLÄP']]){
   const stand=frame(x,z,0)
   for(let j of [-1.57,1.57])stand.b(j,0,1.31,.1,2.62,.1,ink)
   for(let j of [-1,1])stand.sign(title,0,j*.11,2.5,4.5,.94,j>0?0:2,'#124670','#ffffff')
  }
  for(let k of [-1,1])for(let n=0;n<13;n++)beam(-133,-1277,Math.PI/2,n*2.83,k*3.2,.074,1.71,.033,.115,0xf9ebb4)
  for(let k of [-1,1])for(let n=0;n<4;n++){
   let x=-133+4.3*k,z=-1246+n*2.58
   box(x,H(x,z)+.39,z,.17,.82,.17,0xde6635)
   box(x,H(x,z)+.65,z,.18,.12,.18,ivory)
  }
  let ic=frame(70.52,-127.75,-.35)
  ic.b(0,0,4.92,33.23,.23,29.88,0x414f55)
  for(let j of [-1,1])ic.b(0,7.43*j,5.71,32.9,.18,15.1,0x596668,j*.11)
  for(let i of [-11,5,11])ic.b(i,5,6.39,1.53,1.48,1.29,iron)
  ic.b(3,14.91,1.91,12,3.87,.21,iron)
  for(let f of [0,6])for(let i=0;i<8;i++)ic.b(f,15.11,.22+i*.45,5.35,.41,.38,i===4?blue:ivory)
  ic.b(3,16.3,4.16,14,.32,3.43,ink)
  ic.sign('Varumottagning',3,18.07,4.23,6,.87,0,'#a11a1b')
  ic.sign('ICA Nära',16.43,0,3.12,8.33,2.07,1,'#fff9ee','#cc1725')
  for(let f of [-12,-9,4,8,11])ic.b(f,-15.08,1.56,.075,1.84,.086,ivory)
  for(let j=0;j<10;j++)ic.b(-14.6+j*3.21,-21.55,.069,.089,.018,4.9,ivory)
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
  // ICA Bron. Board siding, canopy lights, red sliding frames and side returns.
  {
   let m=frame(70.52,-127.75,-.35),{b,sign}=m
   for(let i=-16;i<=16;i+=.4)b(i,-14.83,2.38,.062,4.13,.052,0xb88135)
   for(let k of [-1,1]){
    for(let r=-14.4;r<14.5;r+=.71)b(k*16.31,r,2.37,.063,4.14,.084,0xc18939)
    for(let r of [-14.45,14.45])b(k*16.41,r,2.22,.16,4.54,.18,steel)
   }
   for(let f of [-12,-9,4,8,11])for(let h of [.77,2.45])b(f,-15.04,h,2.68,.083,.086,cream)
   for(let f of [-4.25,-2.14]){
    b(f,-15.22,.46,1.95,.58,.08,cream)
    for(let h of [1.03,1.19])b(f,-15.23,h,1.98,.06,.08,cream)
    b(f,-15.24,2.71,1.95,.1,.06,red)
   }
   for(let f=-14;f<16;f+=3.46)b(f,-16.37,3.951,2.51,.045,.23,0xffefb9)
   for(let f=-16;f<16;f+=.52)b(f,-17.777,4.16,.045,.57,.046,0x963b33)
   for(let f of [-6.65,1.4])pots(m,f,-15.89)
   for(let k=0;k<6;k++){
    let f=12.8+k*.39
    b(f,-16,.73,.52,.52,.68,0x9daeb4);b(f,-16,.38,.07,.63,.54,iron)
    b(f+.26,-16,1.06,.08,.08,.79,red)
   }
   sign('P',15.17,-17.89,2.62,.82,.9,2)
   bays(...m.pos(22,0),Math.PI/2-.35,8)
  }
  // Roadside restaurant, veranda, ramp and outdoor seating.
  {
   let m=frame(-268.99,-1061.89,-.124),{b,pos}=m
   for(let j of [-1,1]){
    for(let k of [-1,1])b(j*5.69,k*5.19,1.56,.19,3.21,.2,cream)
    let side=frame(...pos(j*5.72,0),Math.PI/2-.124,H(-268.99,-1061.89))
    for(let r of [-3,0,3])side.pane(r,-j*.08,1.66,1.77,1.66,-j)
   }
   for(let f=-5.4;f<=5.4;f+=.24)b(f,7.21,.363,.222,.036,4,0xc2986e)
   for(let f of [-2.9,1.4,5.48]){
    b(f,9.09,1.58,.093,2.52,.092,cream)
    b(f,7.3,2.88,.094,.1,3.88,cream,.11)
   }
   b(1.28,9.1,2.73,8.52,.11,.12,cream)
   for(let j=0;j<14;j++)b(-2.51+j*.585,7.57,2.955,.575,.059,3.13,j%2?0xe9dfca:cream,.11)
   b(-4.31,10.96,.204,2.15,.17,3.67,0xad875f,.105)
   for(let k of [-1,1])b(-4.31+k,10.96,1.06,.08,.11,3.71,steel,.105)
   for(let f of [0,3.3])for(let k of [-1,1]){
    b(f+k*1.07,7.1,.64,.59,.56,.63,0x443832)
    b(f+k*1.33,7.1,1.13,.09,.63,.61,steel)
   }
   notice(...pos(7.7,10.6),-.124,'Grillen',3.3)
   bays(...pos(12,18),Math.PI/2-.124,5)
   tree(...pos(-8.6,6),7.8,2)
  }
  // The shop faces south. Brand plates above a dark, horizontal timber front.
  {
   let m=frame(-223.64,-1426.01,-1.6423),{b,pos}=m
   let front=frame(...pos(-29.97,0),-1.6423+Math.PI/2,H(-223.64,-1426.01))
   for(let i=0;i<24;i++)front.b(0,.034,i*.19+.22,18,.035,.038,0x423731)
   for(let k of [-1,1]){
    front.pane(3.59*k,.14,2.07,4.42,1.51,1,0x493c30)
    front.b(.55*k,.15,1.44,1.07,2.8,.22,0x302a25)
    for(let i of [.91,2.09])front.b(.55*k,.29,i,.88,1.02,.08,0x897d62)
    front.b(.14*k,.37,1.41,.054,.43,.09,cream)
    pots(front,k*6.66,1.09)
   }
   front.b(0,1.07,.15,3.29,.34,1.87,steel,.074)
   front.b(0,1.13,3.26,17.92,.17,2.46,0x342f2b)
   for(let j=0;j<5;j++)front.sign(['BÅTAR','MOTORER','SERVICE','MARIN','TILLBEHÖR'][j],(j-2)*3.36,.16,4.04,3.05,.78,0,'#efece6',j%2?'#a43628':'#21507b')
   front.sign('BÅT-SAM',-3.59,.34,.97,4.37,.81,0,'#f8f7ed','#196ca4')
   for(let k of [-1,1])b(0,k*4.54,7.93,60.27,.13,9.34,0x454b4d,k*.064)
   for(let k of [-1,1])b(k*29.57,9.21,3.56,.17,7.21,.15,iron)
   bays(...front.pos(0,4.39),-.0715,6)
   // Workshop service doors and intake.
   let w=frame(-168,-1318.14,.8196)
   for(let f=-22;f<=22;f+=7.3){
    for(let h of [1,1.83,2.66,4.18,5])w.b(f,14.31,h,5.52,.053,.08,steel)
    w.b(f,14.54,5.92,1.33,.16,.46,cream)
   }
   w.sign('Inlämning',-28.68,1,3.68,3.57,.79,-1,'#20578b')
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
   for(let i of [0,3,4,5]){
    let [x,z,w,d,a,h]=D.wings[i],m=frame(x,z,a)
    for(let k of [-1,1]){
     m.b(0,k*(d/2+.065),.46,w,.16,.1,0x7d4833)
     if(i===0)for(let f=-13;f<=13;f+=4.3)m.b(f,k*(d/2+.14),1.57,.28,2.82,.34,0x984f35)
     let end=frame(...m.pos(k*w/2,0),a+Math.PI/2,H(x,z))
     for(let r of [-d*.3,0,d*.3])end.pane(r,-k*.12,i?1.89:5.25,2.16,1.52,-k,steel)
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
  {
   let m=frame(102,-239.6,.344,H(102,-239.6)+.48)
   for(let k of [-1,1]){
    for(let j=1;j<=9;j++)m.b(10*k,0,.32*j,.034,.027,10,steel)
    for(let r=-4.5;r<5;r+=.5)m.b(10*k,r,1.69,.035,3.21,.025,steel)
    for(let j=-9.5;j<10;j+=.5)if(Math.abs(j)>1)m.b(j,5*k,1.66,.024,3.22,.029,steel)
    for(let f of [-9,9]){
     m.b(f,5.35*k,2.03,.135,5.37,.135,steel)
     m.b(f,5.12*k,4.59,1.2,.39,.32,iron)
     m.b(f,4.93*k,4.59,1.05,.29,.12,cream)
    }
    for(let i=0;i<18;i++){
     let f=i-8.5,h=4.14+.005*f*f
     m.b(f,5.35*k,h,1.06,.033,.031,ink,0,.01*f)
     m.s(f,5.35*k,h-.12,.15,.23,.15,0xffe6a3)
    }
   }
   for(let i=0;i<4;i++)m.b(0,5.3+.38*i,-.41-.079*i,2,.98,.4,timber)
   for(let f of [-7,6])cafe(...m.pos(f,7.15),.344,true)
   let board=frame(...m.pos(3,7.12),.344)
   for(let i=0;i<5;i++)board.b(0,i*.16,.31,1.28,.075,.16,i%2?cream:red,0,.25)
   board.s(.37,.33,.447,.215,.019,.215,ink)
  }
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
   let t=frame(-5.79,-275.3,1.249)
   for(let k of [-1,1]){
    t.b(k*2.52,2.32,2.98,.12,5.97,.11,cream)
    for(let i=-2;i<=2;i++)t.b(k*3.79,i*1.16,6.88,.069,1.05,.069,iron)
    t.b(k*3.79,0,6.98,.073,.08,6.8,iron)
   }
   t.b(0,2.37,1.41,1.39,2.7,.128,cream);t.b(0,2.46,1.48,1.11,2.43,.08,steel)
   t.b(0,2.53,1.91,.73,.78,.09,0x799899)
   t.b(0,2.78,2.94,1.91,.16,1.21,cream)
   for(let k of [-1,1])t.b(-.79+k*.33,-2.47,3.21,.06,6.31,.08,iron)
   for(let i=0;i<17;i++)t.b(-.79,-2.47,.34+i*.346,.71,.043,.064,iron)
   t.b(1,0,12.37,1.26,.084,.083,iron)
  }
  // Roof vents, services and ground-level doors along Södra Kvicksundsvägen.
  for(let [x,z,w,d,a,type] of D.houses){
   if(![11,20,21,40].includes(type))continue
   if(type===11){w=15;d=14;a=-.48}
   let m=frame(x,z,a),top=type===11?6.54:type===20?4.12:type===21?6.42:6.1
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
    let front=frame(...m.pos(-7.59,0),a+Math.PI/2,H(x,z))
    for(let f of [-4.84,3.28,5.51])for(let h of [1.73,4.87])front.pane(f,.13,h,1.71,1.73,1)
    front.b(-1.3,.12,1.47,2.46,2.77,.25,cream)
    front.b(-1.3,.29,1.43,2.22,2.49,.12,steel)
    for(let k of [-1,1])front.b(-1.3+k*.54,.38,1.76,.85,1.41,.11,0x73949c)
    for(let k of [-5,3])pots(front,k,3.71)
    for(let k of [-6.4,1.71,5.19])cafe(...front.pos(k,2),a,true)
    front.sign('MENY',.61,.14,1.65,.91,1.21,0,'#1c3343')
   }
   if(type===20){
    m.b(7.5,-7.36,3.13,4.72,.13,1.87,steel)
    for(let f of [6.9,8.3])m.b(f,-6.84,1.61,.071,.54,.11,cream)
    for(let k of [4.6,10.66])pots(m,k,-7.29)
   }
   if(type===21){
    for(let f of [-13.76,-7.16,8.83,12.32])m.b(f,-4.49,2.48,.21,.16,.41,0xffe6ba)
    m.b(-10.51,-4.62,1.3,1.77,2.69,.13,steel)
    m.b(-10.51,-4.72,1.6,1.49,1.82,.11,0x829fa3)
    m.b(-9.96,-4.85,1.17,.071,.46,.085,cream)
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
  // Two deck sections surround the pool. Segmented clear cover and ribs.
  let deck=.53
  b(4.05,12.58,deck-.58,8.52,1.11,18.05,0x9d7753)
  for(let j=0;j<76;j++){
   let r=3.68+j*.236,part=(r>=10.18&&r<=19.39)
   if(part)for(let k of [-1,1])b(4.05+3.46*k,r,deck,1.54,.085,.23,j%3?0xd4b68c:0xd9bf9f)
   else b(4.05,r,deck,8.48,.085,.23,j%3?0xd4b68c:0xd9bf9f)
  }
  b(4.05,14.8,.56,5.4,.15,9.34,0x27a5be)
  for(let j=-4;j<=4;j++){
   let f=j*.585,h=1.36-.033*j*j
   b(4.05+f,14.8,h,.61,.094,9.31,j%2?0x8dbdc7:0x81b3c0,0,-j*.109)
   for(let i=0;i<=8;i++)b(4.05+f,10.17+i*1.16,h+.066,.64,.07,.06,0xe5e8d9,0,-j*.109)
  }
  for(let k of [-1,1]){b(4.05+k*2.69,14.8,.744,.14,.31,9.45,0xbfc6bf);b(2.4+k*1.17,7.26,.79,1.01,.28,2.4,ivory);b(2.4+k*1.17,6.38,1.1,1,.12,.94,ivory,.52)}
  b(6.51,6.83,1.29,1.45,.14,1.52,0x966847);b(6.51,6.83,.92,.17,.82,.16,ink)
  for(let k of [-1,1])b(6.51,6.83+1.24*k,.86,.75,.66,.67,0x5c5246)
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
  let {b,pane,gable,sign}=frame(x,z,a),wall=i===14?0x775241:0xb76d50
  b(0,0,-.55,w+.09,2.1,d+.08,0x848382);b(0,0,h/2+.11,w,h-.2,d,wall)
  if(i===0||i===3||i===4){
    b(0,0,(h+2.86)/2,w+.08,h-2.86,d+.09,0x30363b)
    for(let k of [-1,1])for(let f=-w/2+.24;f<w/2;f+=1.26)b(f,k*(d/2+.06),(h+2.86)/2,.046,h-2.86,.046,0x46494a)
   }
   gable(w,d,h,rise,i===0?0x30363b:wall,i===14?ink:0xb95532)
  for(let k of [-1,1]){
   let n=Math.floor(w/4.55)
   for(let j=0;j<n;j++){
    let f=(j+.5-n/2)*w/n
    if(i===3&&k===1&&Math.abs(f)<5)continue
    pane(f,k*(d/2+.07),i===0?5.4:2.33,i===0?2.45:2.02,i===0?1.37:1.88,k,0xe9e9d8)
   }
   for(let f of [-w/2+.33,w/2-.33])b(f,k*(d/2+.14),h*.5,.135,h,.16,iron)
  }
  if(i===3||i===4||i===5||i===0||i===7||i===10){
   for(let j of [-1,1]){
    b(j*w*.29,-1.62,h+rise-.23,1.97,3.38,1.81,ink)
    b(j*w*.29,-1.62,h+rise+1.49,2.1,.19,2,iron)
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
  if(i===2){b(-w/2-.15,0,1.72,.3,3.42,5.54,blue);sign('TEGELVIKEN',-w/2-.34,0,3.64,6.83,1.18,-1,'#272e33','#f8c46b')}
 }
 notice(941,170,1.34,'Tegelviken',5.28)
 for(let p of [[916,208],[951,229],[963,189],[982,244],[1010,260],[1061,257],[1095,262],[962,273],[905,270],[884,271],[885,162],[904,157],[920,153],[939,149]])tree(...p,7.8,1)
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

for(let o of D.houses)if(o[5]>=20&&o[5]<30)premises(...o)
premises(-225.9,-1370.68,11.66,8.03,-.1364,25)
{
 // Water court, floating landing and small rental boats
 const a=.344,x=102,z=-239.6,y=H(x,z)+.48
 function stage(f,r,h,w,d,l,c){let [u,v]=point(x,z,a,f,r);box(u,y+h,v,w,d,l,c,-a)}
 stage(0,0,-1.92,21,3.8,11,0x80634b);stage(0,0,.06,20,.14,10,0x398955)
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
 for(let j=0;j<3;j++){
  let [u,v]=point(146,-243,a,5*j-5,-4.59)
  box(u,.45,v,2.35,.93,5.56,0xfaf9e9,-a);box(u,.67,v,2.46,.33,5.67,0x087681,-a)
  box(u,1.22,v,1.68,.78,1.39,0x325574,-a)
 }
 for(let s of [-1,1])box(137,H(137,-223)+.99,-223+2*s,.12,2.76,.12,0x473b30)
 label('VÅG BÅTUTHYRNING',136.88,H(137,-223)+2.22,-223,-Math.PI/2,5.88,1.01,'#124761','#fbecce')
 label('VÅG BÅTUTHYRNING',137.12,H(137,-223)+2.22,-223,Math.PI/2,5.88,1.01,'#124761','#fbecce')
}

// Named landmarks use hand-built silhouettes with an entrance on the street side.
for(let o of D.houses){
 let [x,z,w,d,a,type]=o
 if(type>=20||type!==1&&type<10)continue
 if(type===11){a=-.48;w=15;d=14}
 if(type===12){a=-.124;w=11.4;d=10.4}
 let y=H(x,z)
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
 block(0,0,-.7,w+.12,2,d+.12,0x736e67)
 if(type===1){
  block(0,0,2.24,w,4.52,d,0xdfad50)
  block(0,0,4.7,w+.75,.55,d+.6,0x535e5d)
  block(0,-d/2-1,4.14,w+.21,.35,3.8,0x202c34)
  block(0,-d/2-2.85,4.18,w,.65,.2,0xbb2822)
  for(let k of [-15,-10,-6,1,6,11,15])block(k,-d/2-2.75,2,.128,4,.128,0x403a37)
  for(let k of [-12,-9,4,8,11])block(k,-d/2-.14,1.6,2.6,1.7,.1,0x345061)
  block(-3,-d/2-.17,1.54,5.5,3.12,.28,0x9c2021)
  for(let k of [-4.25,-2.14])block(k,-d/2-.34,1.52,1.95,2.78,.11,0x365568)
  textboard('ICA NÄRA BRON',-3,-d/2-3.1,4.74,9.3,1.5,'#fff9ec','#c9141d',-1)
  textboard('ICA',-w/2-.55,0,4.57,5,2,'#fffafa','#cc1521',-1).rotation.y=-Math.PI/2-a
  block(-3,-d/2-5,.033,6,.06,7,0x9a8f84)
  for(let k of [-8,6]){block(k,-d/2-3.5,.51,1.47,.9,.92,0x805645);let [u,v]=point(x,z,a,k,-d/2-3.5);obj(ball,u,y+1.06,v,1.6,1.2,1.13,0x577942)}
  // bus shelter
  block(-9,-36,2.57,5,.18,2,0x273b42);block(-9,-36.8,1.24,5,2.52,.12,0x526771)
  for(let f of [-11.4,-6.6])block(f,-36,1.26,.15,2.52,1.75,0x2a373b)
  block(-9,-36,.54,4,.15,.57,0x886345)
 }else if(type===12){
  block(0,0,1.56,w,3.12,d,0x9c382b)
  roof(3.14,1.82,0x483e38,0x9c382b)
  windows(1.7,1,3)
  block(-4.3,d/2+.2,1.26,1.35,2.5,.22,0xfaf0dc)
  block(-4.3,d/2+.35,1.18,1.15,2.3,.14,0x354956)
  block(0,d/2+2,.16,w+.4,.38,4,0xab8762)
  block(1.3,d/2+3.99,.75,w-2.4,.95,.18,0x846045)
  textboard('Kvicksunds Restaurang',1.28,d/2+4.05,3.19,8.35,.9,'#fff9e9','#173d65')
  for(let j of [0,3.3]){block(j,d/2+1.9,.87,1.5,.16,1.12,0x403833);block(j,d/2+1.9,.57,.17,.7,.17,0x293342)}
 }else if(type===11){
  block(0,0,1.65,w,3.3,d,0xf4eee1);block(0,0,4.92,w,3.26,d,0xac4936)
  roof(6.54,3.1,0x313d45,0xa44130)
  windows(1.67,-1,5);windows(4.9,-1,4)
  block(-1,-1.3,3.22,w+5,.3,d+4.4,0xfaf6e7)
  for(let k=-10;k<=8;k+=.57)block(k,-d/2-3.4,3.83,.08,1.1,.08,0xfff0df)
  for(let k=-10;k<=7;k+=3)block(k,-d/2-3.4,1.68,.22,3.38,.22,0xf2f1e2)
  block(-1,-d/2-3.4,4.35,w+5,.12,.17,0xfff8ec)
  block(-10.8,-1,4.3,.16,.17,d+4,0xfff6eb)
  for(let j=-9;j<7;j+=.55)block(-10.8,j,3.8,.1,1.1,.08,0xfff6eb)
  let m=textboard('PAPA  JUN',-11.14,-2,3.89,5,1.28,'#203570','#ffffff',-1);m.rotation.y=-Math.PI/2-a;m.userData.roadSign.a=a
  block(-w/2-.12,0,1.36,.3,2.75,2.8,0x3c5960)
 }else if(type===13){
  block(0,0,3.65,w,7.3,d,0x463d3a);roof(7.31,2,0x30353b,0x53463f)
  for(let j=-22;j<=22;j+=7.3){
   block(j,d/2+.12,2.84,5.7,5.56,.18,0x7d8486)
   block(j,d/2+.27,3.4,5.42,.84,.12,0x293b45)
  }
  block(-w/2-.24,0,2,.5,4,d-.6,0x284153)
  let front=textboard('BÅT-SAM  VERKSTAD',-w/2-.77,0,5.63,10,1.65,'#ffffff','#114a7e')
  front.rotation.y=-Math.PI/2-a;front.userData.roadSign.a=a
  for(let r=-12;r<=12;r+=3)block(-w/2-.54,r,2,.19,4.1,.16,0xa5aaa2)
  block(-w/2-.61,1,1.64,.12,3,2.37,0x2353a2)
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
function board(x,z,a,text,kind,y=2.2,id=-1){
 const speed=kind==='speed',warning=kind==='hump',street=kind==='street',key=kind+text
 let w=speed?1.06:warning?1.25:street?Math.max(2.7,text.length*.188):4.4,h=speed?w:warning?1.16:street?.56:1.04
 if(!signMats.has(key)){
  let cv=document.createElement('canvas');cv.width=speed||warning?256:768;cv.height=speed||warning?256:160
  let c=cv.getContext('2d')
  if(speed){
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
  m.userData.roadSign={w,h,warning,back};roadSigns.push(m);scene.add(m)
 }
 facePanel(a,false);facePanel(a+Math.PI,!street)
 for(let r of kind==='town'?[-1.28,1.28]:[0]){
  let [u,v]=point(x,z,a,0,r),foot=heightAt(D,u,v)-.28
  box(u,(foot+baseY+y)/2,v,.093,baseY+y-foot,.093,0x69757a)
 }
}
for(let [x,z,a,val,id] of D.signs)board(x,z,a,val,'speed',2.2,id)
for(let [x,z,a,n,id] of D.blades)board(x,z,a,n,'street',2.58,id)
for(let [x,z,a,n,id] of D.towns)board(x,z,a,n,'town',2.95,id)
flush()
// Independent geometry for optional fictional humps. Their cross sections match the tire contacts.
let beforeBumps=scene.children.length
for(let [x,z,a,w] of D.bumps){
 let n=14
 for(let i=0;i<n;i++){
  let f=-1.85+3.7*(i+.5)/n
  beam(x,z,a,f,0,.063+.075*(1+Math.cos(Math.PI*f/1.85))-.038,3.7/n+.01,.076,w*.975,0x343a43)
  if(i===2||i===11)for(let k=-4;k<=4;k++)beam(x,z,a,f,k*w*.1,.063+.075*(1+Math.cos(Math.PI*f/1.85))+.014,.32,.022,w*.062,0xfff4da)
 }
 }
for(let [u,v,a,id] of D.warning)board(u,v,a,'','hump',2.21,id)
flush()
for(let m of scene.children.slice(beforeBumps))if(m.isInstancedMesh){m.userData.bump=true;humpMeshes.push(m)}
for(let i=0;i<13;i++)beam(38,-163,-.38,i*3.1,1,.065,.105,.02,5.25,0xfff7dc)
flush()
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
let marks=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0x11151d,transparent:true,opacity:.55}),1300),smoke=new T.InstancedMesh(ball,new T.MeshBasicMaterial({color:0xfff7f0,transparent:true,opacity:.24,depthWrite:false}),80)
scene.add(marks,smoke);marks.frustumCulled=smoke.frustumCulled=false;smoke.count=marks.count=0
// Cars share parts and materials. Only visible traffic occupies a render slot.
const commuters=[]
const paint=[0x235285,0xf2eee6,0x373f4a,0x7993a1,0x80362c,0xdbc69e,0x394b44,0xbbbdbf]
function commuter(id,borrow=false){
 let m=new T.Group(),body=paint[id%paint.length],estate=id%3===0,tall=id%4===2,top=tall?1.46:1.26
 function chunk(x,y,z,w,h,d,c,lit=false){
  let mat=lit?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c})
  let part=new T.Mesh(cube,mat);part.position.set(x,y,z);part.scale.set(w,h,d);part.castShadow=true;m.add(part);return part
 }
 chunk(0,.51,0,1.79,.43,4.22,0x222836)
 chunk(0,.74,0,1.84,.49,4.26,body)
 chunk(0,top-.12,estate?.29:.11,1.61,top-.86,estate?2.99:2.44,0x1b3544)
 chunk(0,top+.14,estate?.29:.11,1.68,.112,estate?2.91:2.37,body)
 chunk(0,.75,-2.14,.91,.19,.055,0x171b21)
 chunk(0,.669,2.15,.52,.142,.03,0xf1eddc)
 const lamps=[]
 for(let s of [-1,1]){
  chunk(.625*s,.82,-2.146,.47,.153,.045,0xfff7ce,true)
  lamps.push(chunk(.661*s,.806,2.143,.433,.168,.044,0xb51d11,true))
  chunk(.814*s,top-.12,.15,.07,top-.78,.105,body)
  for(let f of [-1.34,1.34]){
   let tire=new T.Mesh(new T.CylinderGeometry(.339,.339,.244,12),new T.MeshLambertMaterial({color:0x15161e}))
   tire.rotation.z=Math.PI/2;tire.position.set(s*.842,.346,f);m.add(tire)
   chunk(.967*s,.346,f,.025,.278,.278,0x9ca6ad)
  }
 }
 chunk(0,.016,0,1.81,.01,4.14,0x292a30)
 // Hinged side panel in the borrowed vehicle's local frame.
 let hinge=null,lining=null
 if(borrow){
  hinge=new T.Group();m.add(hinge)
  function panel(y,z,w,h,d,c){
   const part=chunk(0,y,z,w,h,d,c)
   hinge.add(part)
  }
  panel(.703,.562,.082,.55,1.12,body)
  panel(.465,.562,.097,.083,1.13,0x202530)
  panel((top+1.02)/2,.562,.047,top-.9,1.06,0x345260)
  panel(top+.065,.56,.071,.061,1.14,body)
  for(let f of [.02,1.09])panel((top+1)/2,f,.073,top-.8,.052,body)
  panel(.84,.927,.116,.047,.18,0xd1d8da)
  lining=chunk(0,.717,-.45,.017,.527,1.118,0x1b2530)
 }
 scene.add(m);return {m,lamps,hinge,lining}

}
const borrowed=new Map()
function displayTraffic(P){
 for(let q of borrowed.values())q.m.visible=false
 let i=0
 if(P.traffic)for(let [id,o] of P.cars.entries()){
  let {x,z,a}=o
  if(Math.abs(x-P.x)>340||Math.abs(z-P.z)>340)continue
  let slot=commuters[id]??(commuters[id]=commuter(id)),{m,lamps}=slot
  m.visible=true;slot.used=true
  layer=trafficRoad(o);let delta=(f,r)=>H(...point(x,z,a,f,r))
  m.position.set(x,H(x,z)+.10,z)
  m.rotation.set(Math.atan2(delta(1.34,0)-delta(-1.34,0),2.68),-a-Math.PI/2,Math.atan2(delta(0,.85)-delta(0,-.85),1.7),'YXZ')
  layer=-1;for(let b of lamps)b.material.color.set(o.braking?0xff6343:0xbc2018)
 }
 for(let o of commuters)if(o){o.m.visible=!!o.used;o.used=false}
}

const chassis=new T.Group()
for(let o of [...car.children])if(!wheels.includes(o)&&o!==shade)chassis.add(o)
car.add(chassis)
scene.userData.player=car;scene.userData.plate=plate
const painted=chassis.children.filter(m=>m.material?.color.getHex()===red)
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
// Driver-centred, left-hand-drive interior. Local -Z points down the bonnet.
const cab=new T.Group(),rim=new T.Group(),column=new T.Group()
scene.add(cab);cab.add(column);column.add(rim)
const dark=0x101621,vinyl=0x253241,alloy=0x84919b,stitch=0xe6b144
function interior(x,y,z,w,h,d,c,rx=0,parent=cab,shape=cube){
 let m=new T.Mesh(shape,new T.MeshBasicMaterial({color:c}))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.x=rx;parent.add(m);return m
}
const hood=interior(.355,-.425,-1.7,1.81,.086,1.44,red,-.047)
const scoop=interior(.355,-.338,-1.69,.49,.091,.53,red,-.083)
const lip=interior(.355,-.316,-1.935,.45,.065,.044,black)
for(let i of [-1,1]){
 let x=.355+i*.847
 interior(x,-.354,-1.77,.093,.017,1.22,0x263344,-.048)
 interior(x,-.52,.04,.113,.52,2.4,dark)
 interior(x-i*.055,-.33,0,.063,.071,2.18,alloy)
 interior(x-i*.066,-.49,-.48,.06,.22,.21,vinyl)
 interior(x-i*.09,-.48,-.48,.04,.037,.164,silver)
 interior(x,.48,-.05,.125,.23,1.37,dark)
 let post=interior(x,-.005,-.79,.084,1.02,.087,vinyl,.69)
 post.rotation.z=.116*i
 interior(x,.014,-.78,.108,.99,.063,dark,.69).rotation.z=.116*i
 interior(x,.023,.386,.107,1.02,.11,vinyl)
 interior(x+i*.099,-.145,-.758,.238,.139,.11,dark).rotation.y=-i*.3
 interior(x+i*.106,-.14,-.699,.197,.101,.016,0x69889b).rotation.y=-i*.3
}
interior(.35,.454,-.073,1.79,.153,1.15,dark)
interior(.35,.391,-.578,1.64,.073,.114,vinyl)
interior(.36,-.56,-.96,1.82,.54,.585,vinyl)
interior(.36,-.287,-.958,1.8,.046,.53,0x364554)
for(let [x,length]of [[-.395,.28],[.75,.98]]){
 interior(x,-.35,-.65,length,.037,.053,alloy)
 interior(x,-.378,-.65,length,.016,.051,0x141b25)
}
for(let x of [-.365,.355,.583,1.04]){
 interior(x,-.33,-.638,.197,.083,.061,dark)
 for(let i=0;i<4;i++)interior(x,-.355+.016*i,-.601,.171,.005,.022,0x566270)
 interior(x,-.33,-.584,.033,.011,.014,alloy)
}
interior(.465,-.51,-.619,.44,.24,.13,dark)
for(let k of [-1,0,1]){
 let x=.465+k*.125
 for(let [r,c,z]of [[.045,alloy,-.547],[.038,black,-.53]])interior(x,-.463,z,1,1,1,c,Math.PI/2,cab,new T.CylinderGeometry(r,r,.027,24))
 interior(x,-.444,-.515,.005,.022,.006,stitch)
}
interior(.466,-.37,-.586,.046,.021,.022,0xd95144)
interior(.41,.342,-.514,.026,.209,.028,dark)
interior(.41,.216,-.519,.318,.091,.041,dark).rotation.y=-.17
interior(.41,.216,-.494,.302,.073,.007,0x52667a).rotation.y=-.17
// Raised instrument binnacle, recessed display and aluminium bezels.
interior(0,-.309,-.784,.52,.201,.176,0x121921,-.14)
interior(0,-.216,-.78,.525,.021,.215,vinyl,-.12)
interior(0,-.306,-.676,.49,.176,.02,0x47535d,-.14)
const lcd=document.createElement('canvas');lcd.width=512;lcd.height=168
const gauges=lcd.getContext('2d',{willReadFrequently:true}),gaugeTex=new T.CanvasTexture(lcd)
gaugeTex.colorSpace=T.SRGBColorSpace;gaugeTex.generateMipmaps=false;gaugeTex.minFilter=T.LinearFilter
const panel=new T.Mesh(new T.PlaneGeometry(.479,.16),new T.MeshBasicMaterial({map:gaugeTex}))
panel.position.set(0,-.306,-.658);panel.rotation.x=-.14;panel.userData.roadSign={w:.479,h:.16,live:true}
cab.add(panel);scene.userData.cluster=panel
column.position.set(0,-.346,-.54);column.rotation.x=-.278
const donut=(r,t,c,arc=2*Math.PI)=>interior(0,0,0,1,1,1,c,0,rim,new T.TorusGeometry(r,t,9,56,arc))
donut(.196,.023,0x0a0c11)
donut(.178,.004,0x606d79)
donut(.196,.024,stitch,.096).rotation.z=Math.PI/2-.048
for(let dir of [-1,1]){
 let arm=interior(.122*dir,-.021,.001,.137,.051,.023,0x444f59,0,rim)
 arm.rotation.z=dir*.125
 interior(dir*.114,-.017,.017,.064,.03,.012,black,0,rim)
 for(let i of [-1,0,1])interior(dir*.114+i*.017,-.015,.026,.009,.005,.004,0xf3f1df,0,rim)
 interior(dir*.158,-.037,-.038,.023,.094,.012,alloy,0,column)
 interior(dir*.025,-.126,0,.024,.113,.018,alloy,0,rim).rotation.z=-dir*.19
}
interior(0,-.028,.013,.162,.126,.055,dark,0,rim)
interior(0,-.029,.044,.116,.087,.013,vinyl,0,rim)
for(let i=0;i<3;i++)interior(-.019+i*.019,-.027,.053,.011,.029,.006,i===0?stitch:0xe6edf2,0,rim).rotation.z=-.42
let reading=''
function instruments(P){
 const km=Math.round(Math.hypot(P.vx,P.vz)*3.6),reverse=P.vx*Math.cos(P.a)+P.vz*Math.sin(P.a)<-.3
 const gear=reverse?'R':km===0?'N':Math.min(6,1+Math.floor(km/(P.spec[3]*.174)))
 let key=[km,gear,P.model,P.airTime>.06,P.stop].join()
 if(key===reading)return
 reading=key
 const c=gauges,green='#d6ff36'
 c.fillStyle='#06121b';c.fillRect(0,0,512,168)
 c.textAlign='center';c.textBaseline='middle'
 function txt(s,x,y,size,color){c.font='bold '+size+'px Arial';c.fillStyle=color;c.fillText(s,x,y)}
 const load=km/P.spec[3],rpm=km===0?.12:.36+.58*(load*5.74%1)
 for(let i=0;i<26;i++){
  c.fillStyle=i/26>rpm?'#293b4a':i>21?'#fa6549':green
  c.fillRect(119+i*10.6,13,8,16)
 }
 txt(km,255,80,92,'#f9ffff');txt('KM/H',255,134,17,'#9bb2bf')
 txt(gear,121,86,60,green);txt(P.airTime>.06?'LUFT':P.stop?'BROMS':P.spec[0].toUpperCase(),390,82,16,P.stop?'#ff785f':'#eaf6ff')
 for(let x of [116,396]){
  for(let i=0;i<30;i++){
   let a=(.75+i*.051)*Math.PI
   c.beginPath();c.arc(x,85,66,a,a+.101);c.lineWidth=i%5?4:8
   c.strokeStyle=i/30<=(x===116?rpm:load)?green:'#395069';c.stroke()
  }
 }
 gaugeTex.needsUpdate=true
}
const eyeOffset=new T.Vector3(),neck=new T.Quaternion(),head=new T.Euler()

let previousLook=''
function customize(P){
 const signature=P.reg+P.tint+P.model+P.spec[0]
 if(previousLook===signature)return
 previousLook=signature
 const truck=P.model===7,rally=P.model===6
 for(let m of [...rearPillars,backGlass])m.visible=!truck
 greenhouse.position.z=truck?-.15:.22;greenhouse.scale.z=truck?1.23:1.97
 hardtop.position.z=truck?-.111:.21;hardtop.scale.z=truck?1.30:1.91
 lowWing.visible=!truck&&!rally
 for(let wh of wheels){
  for(let m of wh.children.slice(4))m.material.color.set(rally?0xeeb643:truck?0x505664:silver)
  wh.children[1].material.color.set(rally?0xf9cb65:truck?0x323d49:0xdee0e2)
 }
 hood.material.color.set(P.tint);scoop.material.color.set(P.tint)
 lip.visible=scoop.visible=rally
 car.scale.set(P.spec[10],P.spec[9],P.spec[8])
 for(let m of painted)m.material.color.set(P.tint)
 for(let {m,ids}of extras)m.visible=ids.includes(P.model)
 let c=plate.material.map.image.getContext('2d')
 c.fillStyle='#fffcf6';c.fillRect(0,0,768,192);c.fillStyle='#0c1922';c.font='bold 165px Arial';c.textAlign='center'
 c.fillText(P.reg,384,155,738);plate.material.map.needsUpdate=true
 scene.userData.reg=P.reg
}
const animate=life(T,scene,D,cube,ball,heightAt)

const placeGolf=golfView(T,scene,cam,(x,z)=>heightAt(D,x,z))
let cameraSpeed=0
let mi=0,plumes=[],last=[],cameraYaw=0,previous=0
function draw(P,menu,dt,far){
let {x,z,a,vx,vz,steer,slip,stop}=P,t=performance.now()/1000
if(ren.cpu||view.width!==Math.round(innerWidth*Math.min(devicePixelRatio,1.5))||view.height!==Math.round(innerHeight*Math.min(devicePixelRatio,1.5))){
ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight}
layer=-1;scenery(...(P.golf?.ball||[x,z]))
P.footMenu=menu;P.closeCam=P.chase<1.12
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
const personX=x,personZ=z,personA=a,personHeight=H(x,z)
const parked=P.park||P.dock
if(parked){x=parked.x;z=parked.z;a=parked.a;layer=parked.roadId}
let h=H(x,z),slope=(f,r)=>H(...point(x,z,a,f,r))
let pitch=Math.atan2(slope(1.46,0)-slope(-1.46,0),2.92),roll=Math.atan2(slope(0,.92)-slope(0,-.92),1.84)
const air=P.clearance||0,free=P.airTime||0
const surfacePitch=pitch
if(free){
 const mix=Math.min(1,air*6,free*9)
 pitch+=(Math.max(-.28,P.launchPitch-.164*free)-pitch)*mix
 roll*=1-mix
}
shade.position.y=(.009-air)/P.spec[9]
shade.rotation.x=-Math.PI/2+surfacePitch-pitch
shade.material.opacity=.52/(1+air*.78)
car.visible=!!P.dock||!!P.park||menu||!!P.aerial||far!==2||!!P.splash;car.position.set(x,P.splash?Math.max(-2.6,P.entry+.1-.38*Math.min(1,P.splash*2.1)-Math.max(0,P.splash-.44)**1.5*3.1):h+air+.104,z);car.rotation.set(pitch-Math.min(.72,P.splash*.44),-a-Math.PI/2,roll,'YXZ')
if(P.golf||P.small&&!P.loan)car.visible=false
if(P.loan){
 let id=P.loan.id,q=borrowed.get(id)
 if(!q){q=commuter(id,true);borrowed.set(id,q)}
 q.m.visible=car.visible;q.m.position.copy(car.position);q.m.rotation.copy(car.rotation)
 const side=P.departed?.side||-1,t=P.day-(P.departed?.at??-10)
 let fraction=Math.max(0,Math.min(1,t/.35,(1.18-t)/.41))
 q.hinge.position.set(side*.93,0,-1.02)
 q.hinge.rotation.y=side*1.17*fraction*fraction*(3-2*fraction)
 q.lining.position.x=side*.923;q.lining.visible=fraction>.02
 for(let b of q.lamps)b.material.color.set(stop?0xff6343:0xbc2018)
 let b=P.loan.park
 car.visible=!P.golf&&!P.small&&Math.hypot(x-b.x,z-b.z)<280
 car.scale.set(P.loan.spec[10],P.loan.spec[9],P.loan.spec[8])
 car.position.set(b.x,roadHeight(D,b.roadId,b.x,b.z)+.104,b.z);car.rotation.set(0,-b.a-Math.PI/2,0,'YXZ')
 previousLook=''
}
chassis.position.y=P.loan?0:P.heave;chassis.rotation.x=P.loan?0:P.dive+P.bumpPitch;chassis.rotation.z=P.loan?0:P.lean
for(let w of wheels){w.position.y=.357+(w.position.z<0?P.front:P.back);w.rotation.order='YXZ';w.rotation.y=w.position.z<0?-P.wheel:0;if(!menu&&!parked)w.rotation.x-=(vx*Math.cos(a)+vz*Math.sin(a))*dt*2.7}
for(let b of brakes)b.material.color.set(stop?0xff7966:0xf11812)
if(slip&&!menu&&!free){
 for(let i=0;i<2;i++){
 let [u,v]=point(x,z,a,-1.46,i?-.9:.9),[m,n]=last[i]||[u,v],d=Math.hypot(m-u,n-v)
 if(d<5&&d>.01){base.position.set((m+u)/2,H((m+u)/2,(n+v)/2)+.098,(n+v)/2);base.scale.set(d+.08,.002,.22);base.rotation.set(0,-Math.atan2(n-v,m-u),Math.atan2(H(m,n)-H(u,v),d),"YXZ");base.updateMatrix();marks.setMatrixAt(mi++%1300,base.matrix);marks.count=Math.min(mi,1300);marks.instanceMatrix.needsUpdate=true}
 last[i]=[u,v];if(t-previous>.038)plumes.push([u,v,t,rnd()-.5])}
 if(t-previous>.038)previous=t
}else last=[]
plumes=plumes.filter(o=>t-o[2]<1.13)
smoke.count=plumes.length
plumes.forEach(([u,v,start,r],i)=>{let b=t-start;base.position.set(u+r*b*2,H(u,v)+.31+b,v+b*r);base.scale.setScalar(.43+b*1.53);base.updateMatrix();smoke.setMatrixAt(i,base.matrix)});smoke.instanceMatrix.needsUpdate=true
cab.visible=false
if(menu){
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
 cam.position.set(x-d*Math.cos(a),P.entry+4+P.splash*5,z-d*Math.sin(a));cam.lookAt(x,0,z);cam.fov=65
 }else if(P.aerial){
  let [u,v,r,theta]=P.aerial,ang=theta+P.orbit,alt=Math.min(1.43,Math.max(.18,.67+P.look))
  cam.fov=52
  let size=r*(P.zoom||1)*Math.max(1,1.26/cam.aspect),baseY=heightAt(D,u,v)
  cam.position.set(u+Math.cos(ang)*size*Math.cos(alt),baseY+size*Math.sin(alt)+1.2,v+Math.sin(ang)*size*Math.cos(alt))
  cam.lookAt(u,baseY+1.1,v)
 }else if(P.shop){
  cam.fov=38
  let offset=cam.aspect<.87?.49:.43
  let zoom=Math.max(3.72,2.83/cam.aspect)
  let cx=-offset*zoom*cam.aspect*.344
  cam.position.set(cx,401.11,zoom);cam.lookAt(cx,400.92,0)
 }else if(P.craft){
  let angle=P.a+P.orbit,sp=Math.hypot(vx,vz),d=far?12:P.craft==='Motorbåt'?8.55:6.05
  if(P.launch)d+=4*P.launch
  if(P.winch)d+=2*P.winch
  let X=P.x-d*Math.cos(angle),Z=P.z-d*Math.sin(angle)
  cam.fov=60+sp*.62
  cam.position.set(X,Math.max(1.33,(far?7.2:3.07)+d*P.look+P.launch*3+P.winch*3.7),Z)
  // Blend down before the span and remain below it until the camera is clear.
  let clearance=Math.min(Math.hypot(X+2090,Z+3580)-22,Math.hypot(X+2045,Z+3562)-18,Math.hypot(X+855,Z+3351)-21,Math.hypot(X+34,Z+299)-48)
  if(clearance<32){
   let t=Math.max(0,clearance/32)
   cam.position.y=Math.min(cam.position.y,2.37+10*t*t*(3-2*t))
  }
  let focus=P.winch?P.winch*P.winch*(3-2*P.winch):0
  cam.lookAt(P.x+(P.rig.x-P.x)*focus+Math.cos(angle)*3*(1-focus),.77,P.z+(P.rig.z-P.z)*focus+Math.sin(angle)*3*(1-focus))
 }else if(P.park){
  const eye=P.eye||P.closeCam,dist=eye?0:P.chase||4.75
  let c=Math.cos(personA),s=Math.sin(personA)
  let cx=personX-c*dist,cz=personZ-s*dist
  cam.fov=eye?73:62
  const sway=eye?Math.sin(P.step*2)*.018:0
  const y=eye?personHeight+1.65+sway:Math.min(personHeight+(P.under?2.17:4.7),Math.max(personHeight+2.35+P.look*2.7,roadHeight(D,P.roadId,cx,cz)+1.55))
  cam.position.set(cx,y,cz)
  cam.lookAt(personX+c*2,eye?y-.11-P.look*2.2:personHeight+1.01,personZ+s*2)
 }else if(far===2){
  cab.visible=true
  // The head pivots at the left seat, independently of car orientation.
  cab.rotation.set(pitch+P.dive*.38+P.bumpPitch*.52,-a-Math.PI/2,roll*.8+P.lean*.42,'YXZ')
  eyeOffset.set(-.355*P.spec[10],1.39+(P.spec[9]-1)*.84+P.heave*.67,-.052).applyQuaternion(cab.quaternion)
  cab.position.set(x,h+air+.05,z).add(eyeOffset)
  cam.position.copy(cab.position)
  neck.setFromEuler(head.set(-.111-P.look,-P.orbit,0,'YXZ'))
  cam.quaternion.copy(cab.quaternion).multiply(neck)
  cam.fov=67+Math.min(5,Math.hypot(vx,vz)*.11)
  rim.rotation.z=-P.steer*1.99
  instruments(P)
 }else{
 let vel=Math.atan2(vz,vx),sp=Math.hypot(vx,vz)
 let dir=a+(sp>3&&Math.cos(a-vel)>0?.67*Math.sin(vel-a):0)
 if(P.warp){cameraYaw=a;cameraSpeed=0}
 cameraYaw+=Math.atan2(Math.sin(dir-cameraYaw),Math.cos(dir-cameraYaw))*(1-Math.exp(-dt*8))
 cameraSpeed+=(sp-cameraSpeed)*(1-Math.exp(-dt*5))
 let rush=Math.min(1.17,cameraSpeed/32),dist=P.rig?.hook?(far?15.6:13.6):far?11.2:6.52-rush*.64
 cam.fov=(far?60:57)+rush*20
 let wobble=P.shake*.115+rush*rush*.014
 let sway=wobble*Math.sin(64*t)
 
 let angle=cameraYaw+P.orbit+(P.rig?.hook?.34:0)
 cam.position.set(x-Math.cos(angle)*dist-sway*Math.sin(angle),(far?7.4:3.02-.88*rush)+P.heave*.48+wobble*Math.cos(t*57),z-Math.sin(angle)*dist+sway*Math.cos(angle))
 cam.position.y=air*.54+Math.max(.84,cam.position.y+P.look*dist)+H(cam.position.x,cam.position.z)
 if(P.level<.3&&[D.decks[0],D.decks[1]].some(([u,v])=>Math.hypot(x-u,z-v)<19))cam.position.y=Math.min(cam.position.y,h+3.65)
 let targetAhead=P.rig?.hook?-2.8:4,tx=x+Math.cos(angle)*targetAhead,tz=z+Math.sin(angle)*targetAhead
 cam.lookAt(tx,H(tx,tz)+air*.76+.64+.12*rush,tz);cam.rotateZ(-P.lean*.18+wobble*.048*Math.sin(t*46))}}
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
 if(P.shop){x=0;z=0;h=400}
 placeGolf(P.golf)
 if(P.golf){
  cab.visible=false;[x,z]=P.golf.ball;h=P.golf.y
  scene.fog.density=.0022
 }
 cam.updateProjectionMatrix();sky.position.copy(cam.position);sun.position.set(x+sunVector.x*76,h+Math.max(.115,sunVector.y)*76,z+sunVector.z*76);sun.target.position.set(x,h,z)
 ren.render(scene,cam,menu)}
return draw}
