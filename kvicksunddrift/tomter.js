// William 1.08: buskar och staket längs tomtgränserna. Tomterna är D.yards i karta.json (en polygon per tomt).
// Två tomter som ligger kant i kant får en gemensam gräns: den tomt som tar gränsen först bestämmer om det blir
// en buske eller ett staket, och grannen hoppar över bitar som redan ligger inom 2,6 m. Vägar, vatten, hus och de
// staket som redan finns (D.fences) hoppas över.
// Buskar går att köra igenom: de plattas till i en minut. Trästaket exploderar när man kör in i dem och kommer
// tillbaka efter en minut. Bara ens egen bil (den man kör) krockar, och bara hos en själv (inget skickas online).
export function tomter({T,D,scene,height,blocked,wet,onHit}){
 const STEP=2.5,TILE=128,SHOW=230,BACK=60
 const pieces=[],taken=new Map(),fine=new Map(),byTile=new Map()
 const k4=(x,z)=>Math.floor(x/4)*100000+Math.floor(z/4)
 const mark=(x,z,owner)=>{const k=k4(x,z);if(!taken.has(k))taken.set(k,[]);taken.get(k).push(x,z,owner)}
 const near=(x,z,owner)=>{const i0=Math.floor(x/4),j0=Math.floor(z/4)
  for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const l=taken.get(i*100000+j);if(!l)continue
   for(let n=0;n<l.length;n+=3)if(l[n+2]!==owner&&(l[n]-x)**2+(l[n+1]-z)**2<6.8)return true}
  return false}
 for(const [[x,z],[X,Z]] of D.fences||[]){const l=Math.hypot(X-x,Z-z),n=Math.max(1,Math.ceil(l/1.5));for(let i=0;i<=n;i++)mark(x+(X-x)*i/n,z+(Z-z)*i/n,-1)}
 const hash=n=>{n=Math.imul(n^0x9e3779b9,0x85ebca6b);n^=n>>>13;n=Math.imul(n,0xc2b2ae35);return ((n^n>>>16)>>>0)/4294967296}
 // tomterna räknas fram först när man kommer nära, ruta för ruta (annars tar laddningen flera sekunder)
 // Oskar 0.187: uppfarter märkta oppen får en öppning i häcken
 const oppna=(D.entries||[]).filter(e=>e.oppen),infart=(x,z)=>oppna.some(([[u,v],[U,W],w])=>{if(Math.abs(x-u)>90||Math.abs(z-v)>90)return false;const l=(U-u)**2+(W-v)**2||1,t=Math.max(0,Math.min(1,((x-u)*(U-u)+(z-v)*(W-v))/l));return Math.hypot(x-u-(U-u)*t,z-v-(W-v)*t)<w/2+1.2})
 const yardTile=new Map(),done=new Set()
 for(const [k,p] of (D.yards||[]).entries()){let x=0,z=0;for(const q of p){x+=q[0];z+=q[1]}
  const id=Math.floor(x/p.length/TILE)*10000+Math.floor(z/p.length/TILE);if(!yardTile.has(id))yardTile.set(id,[]);yardTile.get(id).push(k)}
 function lay(id){if(done.has(id))return;done.add(id)
 for(const k of yardTile.get(id)||[]){const p=D.yards[k]
  // ungefär var tionde tomt har ingen gräns alls ("i princip alla")
  if(p.utan||hash(k*7+1)<.1)continue   // Oskar 0.187: utan = tomten har egna staket (hemhus.js)
  // vattnet kollas bara bit för bit om något hörn av tomten ligger i vattnet (KM.wet är långsam)
  let cx=0,cz=0;for(const q of p){cx+=q[0];cz+=q[1]}
  const shore=wet(cx/p.length,cz/p.length)||p.some(q=>wet(q[0],q[1]))
  const fence=hash(k*13+5)<.4
  for(let e=0;e<p.length;e++){
   const [x,z]=p[e],[X,Z]=p[(e+1)%p.length],len=Math.hypot(X-x,Z-z);if(len<1)continue
   const n=Math.max(1,Math.round(len/STEP)),a=Math.atan2(Z-z,X-x),l=len/n
   for(let i=0;i<n;i++){
    const mx=x+(X-x)*(i+.5)/n,mz=z+(Z-z)*(i+.5)/n
    if(near(mx,mz,k)||blocked(mx,mz)||shore&&wet(mx,mz)||infart(mx,mz))continue
    const pc={x:mx,z:mz,a,l,fence,y:height(mx,mz),t:0,tile:Math.floor(mx/TILE)*10000+Math.floor(mz/TILE),idx:-1,shade:hash(pieces.length*3+2)}
    pieces.push(pc);if(!byTile.has(pc.tile))byTile.set(pc.tile,[]);byTile.get(pc.tile).push(pc)
    const f=Math.floor(mx/16)*100000+Math.floor(mz/16);if(!fine.has(f))fine.set(f,[]);fine.get(f).push(pc)
   }
   // markeras efter hela kanten, så att tomtens egna hörn inte klipper varandra
   for(let i=0;i<=n*2;i++)mark(x+(X-x)*i/(n*2),z+(Z-z)*i/(n*2),k)
  }
 }}
 // ---- utseende: en enhetsbuske och ett enhetsstaket (längd 1 längs x), skalas per bit
 function merged(parts){
  const pos=[],nor=[]
  for(const [w,h,d,x,y,z] of parts){const g=new T.BoxGeometry(w,h,d).toNonIndexed();g.translate(x,y,z)
   pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g}
 const hedgeGeo=merged([[1,1,.85,0,.55,0],[.9,.25,.7,0,1.15,0]])
 const fenceGeo=merged([[1,.07,.05,0,.34,0],[1,.07,.05,0,.82,0],...[-.375,-.125,.125,.375].map(u=>[.085,1,.035,u,.55,.03]),[.1,1.15,.1,-.5,.575,0]])
 const hedgeMat=new T.MeshLambertMaterial({flatShading:true}),fenceMat=new T.MeshLambertMaterial({flatShading:true})
 const tiles=new Map(),o=new T.Object3D(),col=new T.Color()
 function place(m,pc){
  const flat=pc.t>0
  o.position.set(pc.x,pc.y,pc.z);o.rotation.set(0,-pc.a,0)
  if(pc.fence)o.scale.set(flat?0:pc.l,flat?0:1,flat?0:1)
  else o.scale.set(pc.l*1.02,flat?.18:.82+.3*pc.shade,1)
  o.updateMatrix();m.setMatrixAt(pc.idx,o.matrix)
  if(pc.fence)col.setHex(pc.shade<.5?0x9a6b45:0xb98a5c)
  else col.setHex(flat?0x5a6b2e:pc.shade<.5?0x3f7a35:0x4a8a3c)
  m.setColorAt(pc.idx,col)
 }
 function build(id,i,j){
  const list=byTile.get(id)||[],t={meshes:[],i,j};tiles.set(id,t);if(!list.length)return t
  for(const fence of [false,true]){const mine=list.filter(p=>p.fence===fence);if(!mine.length)continue
   const m=new T.InstancedMesh(fence?fenceGeo:hedgeGeo,fence?fenceMat:hedgeMat,mine.length);m.castShadow=true;m.receiveShadow=true
   mine.forEach((pc,i)=>{pc.idx=i;pc.mesh=m;place(m,pc)})
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
   m.computeBoundingSphere();scene.add(m);t.meshes.push(m)}
  tiles.set(id,t);return t
 }
 // ---- skräp när ett staket exploderar och löv när man kör igenom en buske
 const bits=[],plank=new T.BoxGeometry(1,1,1),bitMat=new T.MeshLambertMaterial({color:0x9a6b45,flatShading:true}),leafMat=new T.MeshLambertMaterial({color:0x4f9a3e,flatShading:true})
 function burst(pc,n,leaf,vx,vz){for(let i=0;i<n;i++){const m=new T.Mesh(plank,leaf?leafMat:bitMat)
  if(leaf)m.scale.setScalar(.12+Math.random()*.12);else m.scale.set(.09,.6+Math.random()*.5,.04)
  const u=(Math.random()-.5)*pc.l;m.position.set(pc.x+Math.cos(pc.a)*u,pc.y+.3+Math.random()*.7,pc.z+Math.sin(pc.a)*u);scene.add(m)
  bits.push({m,vx:vx*.6+(Math.random()-.5)*6,vy:(leaf?2:4)+Math.random()*4,vz:vz*.6+(Math.random()-.5)*6,rx:(Math.random()-.5)*14,rz:(Math.random()-.5)*14,t:0,life:leaf?1.4:2.6,y0:pc.y})}}
 const active=[]
 let showT=0
 const tick=(P,dt,inCar)=>{
  // vilka rutor som syns
  if((showT-=dt)<=0){showT=.5;let todo=0
   const ci=Math.floor(P.x/TILE),cj=Math.floor(P.z/TILE),R=Math.ceil(SHOW/TILE)
   // högst en ny ruta per bildruta, närmast först, så att det inte hackar
   let best=null,bd=1e9
   for(let i=ci-R;i<=ci+R;i++)for(let j=cj-R;j<=cj+R;j++){const id=i*10000+j;if(tiles.has(id))continue;todo++;const d=(i-ci)**2+(j-cj)**2;if(d<bd){bd=d;best=[id,i,j]}}
   if(best){const [id,i,j]=best
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)lay((i+a)*10000+j+b)   // grannrutornas tomter kan nå in hit
    build(id,i,j);if(todo>1)showT=0}
   for(const t of tiles.values()){const dx=(t.i+.5)*TILE-P.x,dz=(t.j+.5)*TILE-P.z,on=Math.hypot(dx,dz)<SHOW+TILE*.7;for(const m of t.meshes)m.visible=on}}
  // tillbaka efter en minut
  for(let i=active.length-1;i>=0;i--){const pc=active[i];pc.t-=dt;if(pc.t<=0){pc.t=0;active.splice(i,1);if(pc.mesh){place(pc.mesh,pc);pc.mesh.instanceMatrix.needsUpdate=true;if(pc.mesh.instanceColor)pc.mesh.instanceColor.needsUpdate=true}}}
  // skräpet
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=dt;b.vy-=12*dt;b.m.position.x+=b.vx*dt;b.m.position.y=Math.max(b.y0+.05,b.m.position.y+b.vy*dt);b.m.position.z+=b.vz*dt
   if(b.m.position.y<=b.y0+.05){b.vx*=.8;b.vz*=.8;b.vy=0}else{b.m.rotation.x+=b.rx*dt;b.m.rotation.z+=b.rz*dt}
   if(b.t>b.life){scene.remove(b.m);bits.splice(i,1)}}
  // krockar med ens egen bil
  if(!inCar)return
  const sp=Math.hypot(P.vx||0,P.vz||0);if(sp<1.5)return
  const i0=Math.floor(P.x/16),j0=Math.floor(P.z/16)
  for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const l=fine.get(i*100000+j);if(!l)continue
   for(const pc of l){if(pc.t>0)continue
    const c=Math.cos(pc.a),s=Math.sin(pc.a),dx=P.x-pc.x,dz=P.z-pc.z,along=dx*c+dz*s,side=-dx*s+dz*c
    if(Math.abs(along)>pc.l/2+.9||Math.abs(side)>1.5)continue
    pc.t=BACK;active.push(pc)
    if(pc.mesh){place(pc.mesh,pc);pc.mesh.instanceMatrix.needsUpdate=true;if(pc.mesh.instanceColor)pc.mesh.instanceColor.needsUpdate=true}
    if(pc.fence){burst(pc,9,false,P.vx,P.vz);P.vx*=.86;P.vz*=.86}
    else{burst(pc,6,true,P.vx*.3,P.vz*.3);P.vx*=.95;P.vz*=.95}
    onHit?.(pc.fence,sp)}}
 }
 tick.pieces=pieces   // för tester i konsolen
 return tick
}
