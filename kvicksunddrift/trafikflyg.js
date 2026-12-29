// William 0.254: då och då flyger ett passagerarplan förbi högt uppe på himlen. Banan räknas ur rummets klocka, så alla ser samma plan.
import {bygge} from './tag.js'
const {sin,cos,floor,hypot,PI,min,max}=Math
const VAR=210,TID=95,FART=150,HOJD=780,BORT=1050      // ett plan var 210:e sekund, syns i 95 s, 150 m/s, 780 m upp. Längre bort än BORT ritas det mindre men närmare (kameran ser 1300 m)
const LINJER=[['#1f4e8c','#f5d34c'],['#b63a2e','#f3f1ea'],['#2f7d4a','#d6ff36'],['#23272f','#ff8a3c']]
const slump=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-floor(v)}
export function trafikflyg({T,scene,cam}){
 const klocka=()=>(globalThis.KVM?.now?.()??Date.now())/1000;let g=null,mal=null,rok=null
 function bygg(i){
  const B=bygge(T),[f,k]=LINJER[i],V='#f4f5f6'
  B.ror(0,0,0,2,26,V,'z',8,V)
  const kon=(z0,r0,y0,z1,r1,y1)=>{for(let n=0;n<8;n++){const P=(a,z,r,y)=>[cos(a/8*2*PI)*r,y+sin(a/8*2*PI)*r,z];B.quad(P(n,z0,r0,y0),P(n+1,z0,r0,y0),P(n+1,z1,r1,y1),P(n,z1,r1,y1),z1>0?V:V)}}
  kon(13,2,0,16.5,.5,-.5);kon(-13,2,0,-20,.4,1.1)
  for(const s of [-1,1]){B.quad([s*1.8,-.8,4],[s*17,.9,-5.5],[s*17,.9,-7.6],[s*1.8,-.8,-3],'#d5d9dd');B.quad([s*.5,1,-15.5],[s*6.4,1.5,-19],[s*6.4,1.5,-20.4],[s*.5,1,-19],'#d5d9dd');B.quad([s*17,.9,-5.5],[s*17.3,2.7,-7],[s*17.3,2.7,-8],[s*17,.9,-7.6],f)
   B.ror(s*6,-1.7,1,.95,3.6,f,'z',6,'#2b2f35');B.box(s*2.01,.45,0,.04,.5,22,'#33424e')}
  B.quad([0,1.6,-13.5],[0,7.4,-19],[0,7.4,-21.4],[0,1.3,-19.4],f);B.quad([.05,4.6,-16.4],[.05,6.4,-18.1],[.05,6.4,-21],[.05,4.6,-20.6],k);B.quad([-.05,4.6,-16.4],[-.05,6.4,-18.1],[-.05,6.4,-21],[-.05,4.6,-20.6],k)
  return B.klar()}
 const geo=[]
 function start(){g=new T.Group();g.userData.ingenSno=true;mal=new T.Mesh(bygg(0),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false,emissive:0x5a646c}));mal.castShadow=false;g.add(mal)
  // två vita strimmor bakom motorerna
  const p=[],c=[];for(const s of [-1,1])for(const [z0,z1,a0,a1,w0,w1] of [[-6,-60,.0,.55,.5,1],[-60,-210,.55,.4,1,2.2],[-210,-420,.4,0,2.2,3.6]]){const q=[[s*6-w0,z0,a0],[s*6+w0,z0,a0],[s*6+w1,z1,a1],[s*6-w1,z1,a1]];for(const n of [0,1,2,0,2,3]){p.push(q[n][0],-1.7,q[n][1]);c.push(1,1,1,q[n][2])}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(c,4))
  rok=new T.Mesh(G,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));g.add(rok);g.traverse(o=>{o.frustumCulled=false});scene.add(g)}
 let nr=-1
 // var planet är: [x, z, höjd, riktning] eller null
 const lage=t=>{const n=floor(t/VAR),u=t-n*VAR;if(u>TID)return null;const a=slump(n)*2*PI,s=(u-TID/2)*FART,o=(slump(n+.3)-.5)*900;return {n,x:300+cos(a)*s-sin(a)*o,z:-100+sin(a)*s+cos(a)*o,y:HOJD+slump(n+.6)*160,a}}
 return globalThis.KVFLYGTUR={lage,klocka,tick(){
  const q=lage(klocka()+(globalThis.KVFLYGTUR.hopp||0));if(!q){if(g)g.visible=false;return}
  if(!g)start();g.visible=true;if(nr!==q.n){nr=q.n;const i=floor(slump(q.n+.9)*LINJER.length);mal.geometry=geo[i]||(geo[i]=bygg(i))}
  const c=cam.position,dx=q.x-c.x,dy=q.y-c.y,dz=q.z-c.z,d=hypot(dx,dy,dz),k=min(1,BORT/d),natt=globalThis.KVT?.night||0
  g.position.set(c.x+dx*k,c.y+dy*k,c.z+dz*k);g.scale.setScalar(k*2.3);g.rotation.y=PI/2-q.a;rok.material.opacity=max(.06,.75*(1-natt));mal.material.emissiveIntensity=1-natt*.8}}}
