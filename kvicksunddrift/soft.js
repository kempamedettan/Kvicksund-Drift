import * as T from './three.js'
// Depth buffered, software rendering path for browsers without WebGL2
export function soft(canvas){
const ctx=canvas.getContext('2d',{alpha:false}),mat=new T.Matrix4(),vp=new T.Matrix4(),matrix=new T.Matrix4(),color=new T.Color(),up=new T.Vector3(),v=new T.Vector3()
let width,height,frame,pixels,depth,tiles=new Map(),moving=[],first=true,chunk=null,cacheMap=new Map()
function resize(menu){
 let scale=Math.min(1,(menu?1180:760)/innerWidth,(menu?820:480)/innerHeight),w=Math.ceil(innerWidth*scale),h=Math.ceil(innerHeight*scale)
 if(width===w&&height===h)return
 canvas.width=width=w;canvas.height=height=h;frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)}
function rgb(r,g,b){return (255<<24)|(b<<16)|(g<<8)|r}
function shade(c,s){
 return rgb(Math.min(255,c.r*s*255)|0,Math.min(255,c.g*s*255)|0,Math.min(255,c.b*s*255)|0)}
function prepare(m,dynamic){
 if(m.userData.roadSign)return
 if(!m.material?.color&&!(m.isInstancedMesh&&m.instanceColor))return   // Andersson 1.27: material utan färg (t.ex. brotornets skärmar) ritas inte, i stället för att reserven kraschar
 let g=m.geometry,attr=g.attributes,idx=g.index,pts=attr.position.array,colors=attr.color?.array,n=idx?idx.count:pts.length/3,inst=m.isInstancedMesh
 let cache=new Float64Array(pts.length),group
 for(let k=0;k<(inst?m.count:1);k++){
 if(inst){m.getMatrixAt(k,mat);mat.premultiply(m.matrixWorld)}else mat.copy(m.matrixWorld)
 let e=mat.elements
 if(inst&&!dynamic&&m.geometry.type==='BoxGeometry'&&Math.abs(e[5])<.11&&Math.abs(e[0])+Math.abs(e[2])<.2)continue; if(inst&&dynamic&&Math.hypot(e[12]-camera.x,e[14]-camera.z)>(m.userData.bump?155:85))continue
 if(inst&&m.instanceColor)m.getColorAt(k,color);else color.copy(m.material.color)
 if(m.material.map)color.set(0xeee9cd)
 if(m.material.transparent)color.set(m.material.opacity<.45?0xd4d3cf:0x23252d)
 color.convertLinearToSRGB()
 for(let i=0;i<pts.length;i+=3){v.fromArray(pts,i).applyMatrix4(mat).toArray(cache,i)}
 for(let i=0;i<n;i+=3){
 let a=idx?idx.array[i]*3:i*3,b=idx?idx.array[i+1]*3:a+3,c=idx?idx.array[i+2]*3:b+3
 let x=cache[a],y=cache[a+1],z=cache[a+2],X=cache[b],Y=cache[b+1],Z=cache[b+2],u=cache[c],p=cache[c+1],q=cache[c+2]
 if(chunk)group=chunk;else if(!dynamic){
 let key=(Math.abs(X-x)+Math.abs(u-x)+Math.abs(Z-z)+Math.abs(q-z)>98)?'far':Math.floor(x/72)+','+Math.floor(z/72)
 group=tiles.get(key);if(!group){group=[];tiles.set(key,group)}
 }else group=moving
 if(colors)color.fromArray(colors,a).convertLinearToSRGB()
 let dx=X-x,dy=Y-y,dz=Z-z,ex=u-x,ey=p-y,ez=q-z
 up.set(dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex).normalize()
 let light=colors?1:m.material.isMeshBasicMaterial?1:.74+.42*Math.max(0,up.y*.74-up.x*.56-up.z*.47)+.06*up.y
 group.push(x,y,z,X,Y,Z,u,p,q,shade(color,light))
 }
 }
}
function raster(x,y,z,X,Y,Z,u,v,w,c){
 if(y>Y){let t=x;x=X;X=t;t=y;y=Y;Y=t;t=z;z=Z;Z=t}
 if(y>v){let t=x;x=u;u=t;t=y;y=v;v=t;t=z;z=w;w=t}
 if(Y>v){let t=X;X=u;u=t;t=Y;Y=v;v=t;t=Z;Z=w;w=t}
 if(v<=0||y>=height||v-y<.01)return
 let end=Math.min(height,Math.ceil(v)),sx=(u-x)/(v-y),sz=(w-z)/(v-y),s1=(X-x)/(Y-y),s2=(u-X)/(v-Y),z1=(Z-z)/(Y-y),z2=(w-Z)/(v-Y)
 for(let row=Math.max(0,Math.ceil(y));row<end;row++){
 let a=x+(row-y)*sx,b=row<Y?x+(row-y)*s1:X+(row-Y)*s2
 if(a<0&&b<0||a>=width&&b>=width)continue
 let h=z+(row-y)*sz,j=row<Y?z+(row-y)*z1:Z+(row-Y)*z2
 if(a>b){let t=b;b=a;a=t;t=h;h=j;j=t}
 let l=Math.max(0,Math.ceil(a)),r=Math.min(width,Math.ceil(b)),inc=(j-h)/(b-a)
 h+=(l-a)*inc
 for(let n=row*width+l,f=row*width+r;n<f;n++,h+=inc)if(h>depth[n]){depth[n]=h;pixels[n]=c}
 }}
function clip(x,y,z,X,Y,Z,u,v,w,c){
 const d=.15
 if(z<d&&Z<d&&w<d)return
 if(z<d||Z<d||w<d){
 let arr=[[x,y,z],[X,Y,Z],[u,v,w]],out=[]
 for(let i=0;i<3;i++){let a=arr[i],b=arr[(i+1)%3]
 if(a[2]>=d)out.push(a)
 if((a[2]<d)!=(b[2]<d)){let t=(d-a[2])/(b[2]-a[2]);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),d])}}
 for(let i=2;i<out.length;i++)clip(...out[0],...out[i-1],...out[i],c)
 return}
 raster(width*.5*(1+x/z),height*.5*(1-y/z),1/z,width*.5*(1+X/Z),height*.5*(1-Y/Z),1/Z,width*.5*(1+u/w),height*.5*(1-v/w),1/w,c)}
function draw(A){
 let e=vp.elements
 for(let i=0;i<A.length;i+=10){
 let a=A[i],b=A[i+1],c=A[i+2],d=A[i+3],f=A[i+4],g=A[i+5],h=A[i+6],j=A[i+7],k=A[i+8]
 let z=e[3]*a+e[7]*b+e[11]*c+e[15],Z=e[3]*d+e[7]*f+e[11]*g+e[15],w=e[3]*h+e[7]*j+e[11]*k+e[15]
 if(z<.15&&Z<.15&&w<.15)continue
 let x=e[0]*a+e[4]*b+e[8]*c+e[12],X=e[0]*d+e[4]*f+e[8]*g+e[12],u=e[0]*h+e[4]*j+e[8]*k+e[12]
 if(x< -z&&X< -Z&&u< -w||x>z&&X>Z&&u>w)continue
 let y=e[1]*a+e[5]*b+e[9]*c+e[13],Y=e[1]*d+e[5]*f+e[9]*g+e[13],v=e[1]*h+e[5]*j+e[9]*k+e[13]
 if(y< -z&&Y< -Z&&v< -w||y>z&&Y>Z&&v>w)continue
 clip(x,y,z,X,Y,Z,u,v,w,A[i+9])
 }}
// Project each sign through its actual world transform. Invert the planar
// homography per pixel so occlusion, foreshortening and clipping match the wall.
const inks=new WeakMap()
function printPanel(m){
 const {w,h,back}=m.userData.roadSign,tx=m.material.map
 matrix.multiplyMatrices(vp,m.matrixWorld)
 const e=matrix.elements
 if(e[15]< -w-h||e[15]>204)return
 const ax=e[0]*w,ay=e[1]*w,az=e[3]*w,bx=-e[4]*h,by=-e[5]*h,bz=-e[7]*h,cx=e[12],cy=e[13],cz=e[15]
 const det=ax*(by*cz-bz*cy)-bx*(ay*cz-az*cy)+cx*(ay*bz-az*by)
 if(det>=0)return
 let l=width,r=0,t=height,b=0
 for(let i of [-.5,.5])for(let j of [-.5,.5]){
  let z=cz+i*az+j*bz
  if(z<.15){l=t=0;r=width;b=height;continue}
  let x=width*.5*(1+(cx+i*ax+j*bx)/z),y=height*.5*(1-(cy+i*ay+j*by)/z)
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 if(l>=r||t>=b||r-l<.65||b-t<.6)return
 let ink=inks.get(tx),cv=tx.image
 if(!ink||ink.version!==tx.version){
  ink={version:tx.version,levels:[]};inks.set(tx,ink)
  do{
   const W=cv.width,H=cv.height,data=cv.getContext('2d').getImageData(0,0,W,H)
   if(!data?.data)return
   ink.levels.push([W,H,new Uint32Array(data.data.buffer)])
   if(H<=12||m.userData.roadSign.live)break
   let c=document.createElement('canvas');c.width=W>>1;c.height=H>>1
   c.getContext('2d').drawImage(cv,0,0,c.width,c.height);cv=c
  }while(true)
 }
 if(!ink.levels.length)return
 const [W,H,buf]=ink.levels.find(q=>q[0]<=2*(r-l))||ink.levels.at(-1)
 for(let y=Math.max(0,Math.ceil(t));y<Math.min(b,height);y++){
  const Y=1-2*y/height,A=ay-Y*az,B=by-Y*bz,C=cy-Y*cz
  for(let x=Math.max(0,Math.ceil(l));x<Math.min(r,width);x++){
   const X=2*x/width-1,D=ax-X*az,E=bx-X*bz,F=cx-X*cz,k=D*B-E*A
   if(k>=0)continue
   const u=.5+(E*C-F*B)/k,v=.5+(F*A-D*C)/k
   if(u<0||u>=1||v<0||v>=1)continue
   const idx=y*width+x,iz=k/det
   if(iz<=depth[idx]||iz>1/.15)continue
   const color=buf[(v*H|0)*W+(u*W|0)]
   if((color>>>24)<100)continue
   depth[idx]=iz;pixels[idx]=back?rgb(144,154,158):color|0xff000000
  }
 }
}

let camera
return {cpu:true,shadowMap:{},setPixelRatio(){},setSize(){},render(scene,cam,menu){
 resize(menu);camera=cam.position;cam.updateMatrixWorld();scene.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 if(first){
 for(let m of scene.children)if(!m.userData.bump&&!m.userData.chunk&&m.isMesh&&!m.material.isShaderMaterial&&!m.material.transparent&&m.geometry.type!=='PlaneGeometry')prepare(m,false)
 for(let [key,arr] of tiles)tiles.set(key,new Float32Array(arr))
 first=false}
 depth.fill(0);moving.length=0
 let horizon=height*.5*(1-vp.elements[9]/vp.elements[11])
 let dir=new T.Vector3();cam.getWorldDirection(dir);let sun=scene.userData.sun.clone().multiplyScalar(750).add(camera).project(cam)
 horizon=height*.5*(1+dir.y*cam.projectionMatrix.elements[5]/Math.sqrt(1-dir.y*dir.y))
 for(let i=0;i<height;i++){
 let h=Math.min(1,Math.max(0,(horizon-i)/(.42*height))),q=h**.72
 let haze=Math.min(1,Math.max(0,(i-horizon)/(height*.022+camera.y*height/220)))
 pixels.fill(i>horizon?rgb(250-184*haze,211-63*haze,170+haze):rgb(255-178*q,220-58*q,172+45*q),i*width,(i+1)*width)
 // The depth buffer stores 1 / view-space distance. Intersect each camera ray
 // with y=0 to conceal submerged hulls and rocks also in the software renderer.
 if(scene.userData.lakeView&&camera.y>0&&i>horizon){
  let inv=(2*i/height-1)*Math.sqrt(1-dir.y*dir.y)/cam.projectionMatrix.elements[5]-dir.y
  let d=inv/camera.y
  if(d>.004){
   depth.fill(d,i*width,(i+1)*width)
   let wave=scene.userData.waveTime,dist=1/d
   let t=.5+.5*Math.sin(dist*2.35+wave*1.47+Math.sin(dist*.87-wave))
   let shade=Math.min(1,dist/61),s=4*t+12*shade
   pixels.fill(rgb(48+s,133+s,151+s),i*width,(i+1)*width)
   if(t>.87&&dist<68){
    let shift=Math.floor(width*(.5+.48*Math.sin(dist*1.14+.52*wave+dir.z*4)))
    pixels.fill(rgb(87,167,179),i*width+shift,i*width+Math.min(width,shift+Math.floor(3+17*t*t)))
   }
  }
 }
 }
 let cx=width*(.5+sun.x*.5),cy=height*(.5-sun.y*.5),rad=height*.021*cam.projectionMatrix.elements[5]
 if(sun.z<1&&sun.z>0)for(let i=Math.max(0,Math.ceil(cy-rad));i<Math.min(height,cy+rad);i++){let half=Math.sqrt(rad*rad-(i-cy)**2);if(cx+half>0&&cx-half<width)pixels.fill(rgb(255,255,220),i*width+Math.max(0,cx-half),i*width+Math.min(width,cx+half))}
 if(tiles.has('far'))draw(tiles.get('far'))
 let near=new Set(),aerial=scene.userData.aerial
 for(let m of scene.children){
  if(!m.userData.chunk)continue
  let [u,v]=m.userData.chunk,x=u-camera.x,z=v-camera.z,d=Math.hypot(x,z)
  if(d>(aerial?540:365))continue
  near.add(m)
  if(!aerial&&(d>318||x*dir.x+z*dir.z<d*.45-156))continue
  if(!cacheMap.has(m)){chunk=[];prepare(m,false);cacheMap.set(m,new Float32Array(chunk));chunk=null}
  draw(cacheMap.get(m))
 }
 for(let m of cacheMap.keys())if(!near.has(m))cacheMap.delete(m)
 for(let i=Math.floor(camera.x/72)-4;i<=Math.floor(camera.x/72)+4;i++)for(let j=Math.floor(camera.z/72)-4;j<=Math.floor(camera.z/72)+4;j++){
 let arr=tiles.get(i+','+j);if(!arr)continue
 let x=i*72+36-camera.x,z=j*72+36-camera.z,dist=Math.hypot(x,z)
 if(aerial||dist<235&&(x*dir.x+z*dir.z>dist*.55-100))draw(arr)}
 for(let m of scene.children)if(m.visible&&m.isGroup)m.traverseVisible(o=>{if(o.isMesh)prepare(o,true)});else if(m.visible&&m.isInstancedMesh&&(m.userData.bump||m.material.transparent))prepare(m,true)
 draw(moving)
 for(let i=0;i<depth.length;i++)if(depth[i]&&depth[i]<.025){
 let k=aerial?Math.min(1,Math.max(0,(1/depth[i]-120)/520)):Math.min(1,(1/depth[i]-40)/198),p=pixels[i],r=p&255,g=(p>>8)&255,b=(p>>16)&255
 pixels[i]=rgb(r+(250-r)*k,g+(211-g)*k,b+(170-b)*k)}
 for(let m of scene.children)if(m.visible&&m.userData.roadSign)printPanel(m)
 if(scene.userData.cluster?.parent.visible)printPanel(scene.userData.cluster)
 if(scene.userData.player.visible)printPanel(scene.userData.plate)
 ctx.putImageData(frame,0,0)
}}}
