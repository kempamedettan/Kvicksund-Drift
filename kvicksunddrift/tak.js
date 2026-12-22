// William 0.146: hustaken går att landa på, med samma form som de ritas: sadeltak är trekantiga, platta tak är platta.
// Formen läses ur klossarna som ritar världen (InstancedMesh i KVscene), så nya hus får rätt tak av sig själva.
// TAK.at(x,z) -> takets högsta punkt där (meter över sjön) eller null.
import * as T from './three.js'
import {heightAt} from './terrain.js'
const CELL=16,grid=new Map(),seen=new WeakSet(),key=(x,z)=>Math.floor(x/CELL)*100000+Math.floor(z/CELL)
let count=-1,at0=0,D=null,near=null
const m=new T.Matrix4(),v=new T.Vector3(),big=[]
function tris(g){   // små former (klossar, gavlar, valmade tak) räknas exakt, stora och runda hoppas över
 if(g.userData.tak!==undefined)return g.userData.tak
 const p=g.attributes.position,n=g.index?g.index.count:p.count;if(n>108)return g.userData.tak=null
 const t=[];for(let i=0;i<n;i+=3){const q=[];for(let j=0;j<3;j++){const k=g.index?g.index.getX(i+j):i+j;q.push(p.getX(k),p.getY(k),p.getZ(k))}t.push(q)}
 return g.userData.tak=t}
function scan(scene){
 scene.updateMatrixWorld?.()
 for(const o of scene.children){
  if(!o.isInstancedMesh||seen.has(o)||o.geometry.type!=='BoxGeometry'&&!o.geometry.userData.hus)continue
  seen.add(o);const list=tris(o.geometry);if(!list)continue
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);if(o.matrixAutoUpdate===false||true)m.premultiply(o.matrixWorld)
   const e=m.elements,ex=(Math.abs(e[0])+Math.abs(e[4])+Math.abs(e[8]))/2,ey=(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))/2,ez=(Math.abs(e[2])+Math.abs(e[6])+Math.abs(e[10]))/2
   if(ex<.9||ez<.9||ex*ez<1.6||ex>60||ez>60)continue
   const x=e[12],y=e[13],z=e[14],g=heightAt(D,x,z)
   if(y+ey*2<g+1.9||!near(x,z,Math.max(ex,ez)))continue
   const T3=list.map(q=>{const w=[];for(let j=0;j<9;j+=3){v.set(q[j],q[j+1],q[j+2]).applyMatrix4(m);w.push(v.x,v.y,v.z)}return w})
   // bara ytor som pekar uppåt eller nedåt (inte väggar)
   .filter(w=>{const a=Math.abs((w[3]-w[0])*(w[8]-w[2])-(w[6]-w[0])*(w[5]-w[2]));return a>.05})
   if(!T3.length)continue
   for(let X=Math.floor((x-ex*2)/CELL);X<=Math.floor((x+ex*2)/CELL);X++)for(let Z=Math.floor((z-ez*2)/CELL);Z<=Math.floor((z+ez*2)/CELL);Z++){const k=X*100000+Z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(T3)}}}
}
export const TAK=globalThis.KVTAK={
 init(d,nara){D=d;near=nara},
 tick(){const s=globalThis.KVscene;if(!s||!D||s.children.length===count||performance.now()<at0)return;at0=performance.now()+1500;count=s.children.length;scan(s)},
 at(x,z){
  let best=null
  for(const T3 of grid.get(key(x,z))||[])for(const w of T3){
   const x0=w[0]-x,z0=w[2]-z,x1=w[3]-x,z1=w[5]-z,x2=w[6]-x,z2=w[8]-z
   const a=x1*z2-x2*z1,b=x2*z0-x0*z2,c=x0*z1-x1*z0
   if(!(a>=0&&b>=0&&c>=0||a<=0&&b<=0&&c<=0))continue
   const s=a+b+c;if(!s)continue
   const y=(a*w[1]+b*w[4]+c*w[7])/s;if(best===null||y>best)best=y}
  return best},
 get cells(){return grid.size}}
