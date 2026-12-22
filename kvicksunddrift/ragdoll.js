// William 0.145: ragdoll. Kroppen blir femton punkter som hänger ihop med pinnar (verlet-fysik): de har fart, faller,
// studsar, glider och stannar mot väggar. Efter varje steg ställs gubbens leder efter punkterna.
// Fungerar på alla gubbar från person() i life.js, även de andra spelarnas (PK.person i world.js).
//   const r=RAG.start(body,{vx,vy,vz,hit})   hit = påkörd: benen får mest fart, så kroppen slår runt
//   r.step(dt,{ground(x,z,y),solid(x,z,y),impact(fart)})   r.apply()   r.end() -> uppresningen, up.blend(k) efter pose()
import * as T from './three.js'
const G=9.81,STEP=1/120
// punkterna: huvud, nacke, höft, sedan vänster (k=1) och höger (k=-1) axel, armbåge, hand, höftled, knä, fot
const RAD=[.15,.1,.13, .09,.09,.06,.06,.06,.06, .1,.1,.08,.08,.075,.075]
const joints=b=>({g:b.g,head:b.head?.isObject3D?b.head:b.head[0],
 arms:b.arms.map(a=>a[1]?.isObject3D?{a:a[0],e:a[1],k:a[2]}:{a:a[0],e:a[2],k:a[1]}).sort((p,q)=>q.k-p.k),
 legs:b.legs.map(l=>({a:l[0],e:l[1],k:l[2]})).sort((p,q)=>q.k-p.k)})
const v=new T.Vector3(),u=new T.Vector3(),ax=new T.Vector3(),ay=new T.Vector3(),az=new T.Vector3(),m4=new T.Matrix4(),DOWN=new T.Vector3(0,-1,0)
const gq=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion()
function start(body,o){
 const J=joints(body),g=J.g,p=[],old=[],sc=g.scale.y
 g.updateMatrixWorld(true)
 const at=(obj,x,y,z)=>{const w=obj.localToWorld(v.set(x,y,z));p.push([w.x,w.y,w.z])}
 at(g,0,1.62,0);at(g,0,1.41,0);at(g,0,.9,0)
 for(const a of J.arms)at(a.a,0,0,0)
 for(const a of J.arms)at(a.e,0,0,0)
 for(const a of J.arms)at(a.e,0,-.3,0)
 for(const a of J.legs)at(a.a,0,0,0)
 for(const a of J.legs)at(a.e,0,0,0)
 for(const a of J.legs)at(a.e,0,-.38,0)
 const D=(i,j)=>Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1],p[i][2]-p[j][2]),S=[]
 for(const [i,j] of [[1,2],[3,4],[3,1],[4,1],[3,2],[4,2],[9,10],[9,2],[10,2],[9,1],[10,1],[9,3],[10,4],[9,4],[10,3],[0,1],[3,5],[4,6],[5,7],[6,8],[9,11],[10,12],[11,13],[12,14]])S.push([i,j,D(i,j),0])
 // mjuka gränser (minsta avstånd): huvudet viker sig inte in i bröstet, armar och ben inte dubbelt
 for(const [i,j,k] of [[0,3,.8],[0,4,.8],[0,2,.86]])S.push([i,j,D(i,j)*k,1])
 for(const [i,j,l] of [[7,3,.2],[8,4,.2],[13,9,.36],[14,10,.36],[11,12,.17],[13,14,.15],[7,2,.2],[8,2,.2],[5,2,.26],[6,2,.26]])S.push([i,j,l*sc,1])
 const foot=Math.min(p[13][1],p[14][1])
 const base=[o.vx||0,o.vy||0,o.vz||0],sp=Math.hypot(...base),wild=Math.min(2.4,.35+sp*.07)
 const tw=(Math.random()-.5)*Math.min(5,sp*.35)   // vrider sig i luften
 for(let i=0;i<p.length;i++){
  const h=(p[i][1]-foot)/(1.65*sc),k=o.hit?1.3-.62*h:1
  const rx=p[i][0]-p[2][0],rz=p[i][2]-p[2][2]
  const w=[base[0]*k-rz*tw+(Math.random()-.5)*wild,base[1]+(o.hit?0:(h-.5)*-.3)+(Math.random()-.5)*wild*.6,base[2]*k+rx*tw+(Math.random()-.5)*wild]
  old.push([p[i][0]-w[0]*STEP,p[i][1]-w[1]*STEP,p[i][2]-w[2]*STEP])
 }
 const headY=J.head.position.clone()
 const R={body,p,t:0,still:0,acc:0,air:true,landed:0,speed:sp,get x(){return p[2][0]},get y(){return p[2][1]},get z(){return p[2][2]}}
 // framåt för kroppen (används för knän och armbågar)
 const fwd=()=>{const X=[p[3][0]-p[4][0],p[3][1]-p[4][1],p[3][2]-p[4][2]],Y=[p[1][0]-p[2][0],p[1][1]-p[2][1],p[1][2]-p[2][2]]
  const f=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]],l=Math.hypot(...f)||1;return [f[0]/l,f[1]/l,f[2]/l]}
 R.step=(dt,env)=>{
  dt=Math.min(dt,.06);R.t+=dt;R.acc+=dt
  const gy=p.map(q=>env.ground(q[0],q[2],q[1]))
  let contact=false,hard=0,vmax=0
  while(R.acc>=STEP){R.acc-=STEP
   const drag=Math.exp(-STEP*.06)
   for(let i=0;i<p.length;i++){const q=p[i],w=old[i]
    for(let c=0;c<3;c++){const d=(q[c]-w[c])*drag;w[c]=q[c];q[c]+=d}
    q[1]-=G*STEP*STEP}
   for(let it=0;it<5;it++){
    for(const [i,j,l,min] of S){const a=p[i],b=p[j];let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];const d=Math.hypot(x,y,z)||1e-6
     if(min&&d>=l)continue
     const k=(d-l)/d*(min?.25:.5);x*=k;y*=k;z*=k;a[0]+=x;a[1]+=y;a[2]+=z;b[0]-=x;b[1]-=y;b[2]-=z}
   }
   // knäna böjs bakåt och armbågarna framåt, inte tvärtom
   const f=fwd()
   for(const [a,b,c,s] of [[9,11,13,1],[10,12,14,1],[3,5,7,-1],[4,6,8,-1]]){
    const e=((p[b][0]-(p[a][0]+p[c][0])/2)*f[0]+(p[b][1]-(p[a][1]+p[c][1])/2)*f[1]+(p[b][2]-(p[a][2]+p[c][2])/2)*f[2])*s
    if(e<0){const k=Math.min(.02,-e*.25)*s;for(let n=0;n<3;n++){p[b][n]+=f[n]*k;p[a][n]-=f[n]*k*.5;p[c][n]-=f[n]*k*.5}}}
   vmax=0
   for(let i=0;i<p.length;i++){const q=p[i],w=old[i],r=RAD[i]
    if(env.solid?.(q[0],q[2],q[1])){const vx=q[0]-w[0],vz=q[2]-w[2];hard=Math.max(hard,Math.hypot(vx,vz)/STEP*.6);q[0]=w[0];q[2]=w[2];w[0]=q[0]+vx*.25;w[2]=q[2]+vz*.25}
    if(q[1]<gy[i]+r){
     const vy=(q[1]-w[1])/STEP;contact=true;if(-vy>hard)hard=-vy
     q[1]=gy[i]+r;w[1]=q[1]+Math.min(0,vy)*STEP*.22
     const vx=q[0]-w[0],vz=q[2]-w[2],l=Math.hypot(vx,vz),stop=(.72*G*STEP+Math.max(0,-vy)*.12)*STEP,k=l>stop?(l-stop)/l:0
     w[0]=q[0]-vx*k;w[2]=q[2]-vz*k}
    vmax=Math.max(vmax,Math.hypot(q[0]-w[0],q[1]-w[1],q[2]-w[2])/STEP)}
  }
  if(contact){if(!R.landed)R.landed=R.t}
  if(hard>3)env.impact?.(hard,R)
  R.speed=vmax;if(vmax<.55&&contact||R.t>12)R.still+=dt;else R.still=Math.max(0,R.still-dt)
  R.air=!contact
 }
 R.move=(x,y,z)=>{for(const q of [...p,...old]){q[0]+=x;q[1]+=y;q[2]+=z}}
 R.apply=()=>{
  ax.set(p[3][0]-p[4][0],p[3][1]-p[4][1],p[3][2]-p[4][2]).normalize();ay.set(p[1][0]-p[2][0],p[1][1]-p[2][1],p[1][2]-p[2][2]).normalize()
  az.crossVectors(ax,ay).normalize();ax.crossVectors(ay,az)
  gq.setFromRotationMatrix(m4.makeBasis(ax,ay,az));g.quaternion.copy(gq)
  v.set(0,.9*sc,0).applyQuaternion(gq);g.position.set(p[2][0]-v.x,p[2][1]-v.y,p[2][2]-v.z)
  const limb=(L,i,j,k)=>{L.a.position.z=0
   u.set(p[j][0]-p[i][0],p[j][1]-p[i][1],p[j][2]-p[i][2]).normalize().applyQuaternion(q2.copy(gq).invert());L.a.quaternion.setFromUnitVectors(DOWN,u)
   q1.copy(gq).multiply(L.a.quaternion).invert();u.set(p[k][0]-p[j][0],p[k][1]-p[j][1],p[k][2]-p[j][2]).normalize().applyQuaternion(q1);L.e.quaternion.setFromUnitVectors(DOWN,u)}
  J.arms.forEach((L,n)=>limb(L,3+n,5+n,7+n));J.legs.forEach((L,n)=>limb(L,9+n,11+n,13+n))
  // huvudet följer nacken
  u.set(p[0][0]-p[1][0],p[0][1]-p[1][1],p[0][2]-p[1][2]).normalize().applyQuaternion(q2.copy(gq).invert());J.head.quaternion.setFromUnitVectors(v.set(0,1,0),u)
  J.head.position.copy(headY).add(v.set(u.x*.14,(u.y-1)*.14,u.z*.14))
 }
 // åt vilket håll gubben reser sig: ligger han på rygg sätter han sig upp mot fötterna, på mage mot huvudet
 R.yaw=()=>{const f=fwd(),s=f[1]>0?-1:1;return Math.atan2((p[1][0]-p[2][0])*s,(p[1][2]-p[2][2])*s)}
 // klart: tillbaka till vanliga leder. Svarar med blend(k), som glider från hur han låg till ställningen pose() just satte.
 R.end=()=>{
  const all=[g,J.head,...J.arms.flatMap(L=>[L.a,L.e]),...J.legs.flatMap(L=>[L.a,L.e])],from=all.map(o=>o.quaternion.clone()),pos=g.position.clone(),hp=J.head.position.clone()
  J.head.position.copy(headY)
  for(const o of all)if(o!==g)o.rotation.set(0,0,0)
  return {t:0,blend(k){
   if(k>=1){J.head.position.copy(headY);for(const L of [...J.arms,...J.legs]){L.a.rotation.y=L.e.rotation.y=0}for(const L of J.legs)L.a.rotation.z=L.e.rotation.z=0;J.head.rotation.z=0;return}
   const e=k*k*(3-2*k)
   for(const L of J.legs){L.a.rotation.z=0;L.e.rotation.y=L.e.rotation.z=0}
   for(const L of J.arms){L.a.rotation.y=0;L.e.rotation.y=0}
   J.head.rotation.z=0
   all.forEach((o,i)=>{q1.copy(o.quaternion);o.quaternion.copy(from[i]).slerp(q1,e)})
   v.copy(g.position);g.position.lerpVectors(pos,v,e);J.head.position.lerpVectors(hp,headY,e)}}}
 return R
}
export const RAG=globalThis.KVRAG={start}
