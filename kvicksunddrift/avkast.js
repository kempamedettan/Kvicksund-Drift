// William 0.225: kör man in i någon på moppe eller fyrhjuling flyger den av. Föraren blir en ragdoll, reser sig, går tillbaka till
// sin moppe och kör vidare. Den som kör på skickar det till de andra (KVM.x 'avkast'), så att alla ser det. Byggs i life.js.
const {hypot,sin,cos,atan2,PI,min,max,round}=Math
export const SITTER={moped:1,quad:1,golf:1}
export function avkast({D,heightAt,person,pose,ragStart,ragBody,ragEnd,rise,splat,speak}){
 const ute=[],pool=[],SVAR=['Är du inte klok?','Aj! Se dig för!','Min moppe!','Vad håller du på med?!','Du är ju helt dum i huvudet!','Tur att jag har hjälm.','Aj aj aj …']
 const pn=()=>performance.now(),mark=(x,z,y)=>globalThis.KVfoot?.(x,z,y+1)??heightAt(D,x,z)
 function kast(nr,vx,vz,sand){
  const o=globalThis.KVPLAYER?.cars?.[nr];if(!o||!SITTER[o.kind]||o.utan>pn())return
  if(sand)globalThis.KVM?.x.send('*','avkast',[nr,round(vx*100)/100,round(vz*100)/100].join(' '))
  const v=hypot(vx,vz),y=mark(o.x,o.z,heightAt(D,o.x,o.z)+(o.niva||0));o.utan=pn()+30000
  if(hypot(o.x-(globalThis.KVPLAYER.x),o.z-(globalThis.KVPLAYER.z))>260){o.utan=pn()+9000;return}
  if(v*3.6>115){splat({},o.x,y,o.z,{vx:vx*.8,vz:vz*.8});o.utan=pn()+25000;return}
  const b=pool.pop()||person(400+nr%40);b.g.visible=true;b.up=null;pose(b,o.x,o.z,y+.3,PI/2-o.a,0,0,0)
  for(const [hip,knee] of b.legs){hip.rotation.x=-1.3;knee.rotation.x=1.2}
  ragStart(b,{hit:true,vx,vz,vy:2+min(5,v*.17)});ute.push({b,o,t:0,fas:0,nr})}
 function klar(q){q.b.g.visible=false;if(q.b.rag)ragEnd(q.b);q.b.up=null;pool.push(q.b);q.o.utan=0}
 let lyss=false
 function tick(dt){
  if(!lyss&&globalThis.KVM?.x?.on){lyss=true;KVM.x.on(d=>{if(d.k!=='avkast')return;const [n,a,b]=String(d.text).split(' ').map(Number);if([n,a,b].every(Number.isFinite)&&hypot(a,b)<70)kast(n|0,a,b)})}
  for(let i=ute.length-1;i>=0;i--){const q=ute[i],b=q.b,o=q.o;q.t+=dt
   if(q.fas===0){const R=ragBody(b,dt);if(R.still>1.5||q.t>8){q.x=R.x;q.z=R.z;q.a=ragEnd(b);q.fas=1;q.t=0;if(Math.random()<.75)speak(b,SVAR[Math.floor(Math.random()*SVAR.length)],3200)}continue}
   const y=mark(q.x,q.z,b.g.position.y)
   if(q.fas===1){pose(b,q.x,q.z,y,q.a,0,0,0);rise(b,dt);if(q.t>1.7){q.fas=2;q.t=0;b.up=null}continue}
   const dx=o.x-q.x,dz=o.z-q.z,d=hypot(dx,dz);if(d<1||q.t>14||d>70){klar(q);ute.splice(i,1);continue}
   const m=atan2(dx,dz);q.a+=atan2(sin(m-q.a),cos(m-q.a))*(1-Math.exp(-dt*6));const v=d>12?3.6:1.9;q.x+=dx/d*v*dt;q.z+=dz/d*v*dt;pose(b,q.x,q.z,y,q.a,q.t*(d>12?10:6.5),1,d>12?.7:0)}
 }
 return globalThis.KVAV={kast,tick,ute}
}
// mopedgängen: tre eller fyra moppar som åker runt i en slinga på småvägarna. Fordonen är vanlig trafik (fleet i drive.js)
export const GANG=[[[828,208],[931,183],[1090,65],[1102,-31],[938,-65],[849,98]],[[788,248],[660,110],[652,16],[520,81],[336,-30],[677,248],[710,289],[745,272]],[[-562,-1276],[-546,-1371],[-554,-1626],[-442,-1561],[-485,-1413]]]
export function gangvagar(D,nav){for(const W of GANG){let p=[];for(let i=0;i<W.length;i++){const a=W[i],b=W[(i+1)%W.length],r=nav.path(a[0],a[1],b[0],b[1]);if(r)p.push(...r.pts.slice(p.length?1:0))}
 if(p.length>5)D.routes.push(p.map(([x,z])=>[x,z,32,1.45]))}}
