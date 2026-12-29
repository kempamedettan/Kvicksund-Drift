// Oskar 0.249: testområdet på Stensjöpärlan. Gul avspärrningstejp med TEST-OMRÅDE runt hela kanten, öppen där vägar och stigar går in.
// Innanför tejpen (inne) ritas de nya träden (lov.js) och den nya asfalten (mark.js). Utanför ritas de gamla. Tejpen går att gå och köra igenom.
import * as T from './three.js'
const {hypot,min,max,atan2,cos,sin,PI}=Math
// Oskar: börjar när man svänger in på Kvicksundsstigen vid de röda garagen. Riksväg 56, gatan bakom garagen och Kvicksundsvägen ligger utanför
export const KANT=[[-98,-566],[-74,-566],[-62,-557],[-47,-562],[-42,-572],[-6,-572],[4,-562],[10,-552],[19,-540],[20,-512],[23,-489],[31,-478],[38,-463],[50,-436],[54.6,-428],[54.6,-398],[52,-364],[46,-356.5],[36,-352.5],[-22,-342.5],[-31,-343.5],[-37.5,-354],[-44.6,-373],[-47.8,-373.3],[-50.2,-381.1],[-52,-388.1],[-54.4,-394.5],[-57.9,-406.7],[-61.9,-427.7],[-63.8,-442.1],[-69.4,-465.3],[-70.5,-479],[-70.5,-487],[-70.9,-497],[-71,-502],[-74.6,-517],[-78.2,-529],[-81.6,-537],[-89,-549.6],[-94.6,-555.8],[-100.4,-561]]
const inuti=(x,z)=>{let b=false;for(let i=0,j=KANT.length-1;i<KANT.length;j=i++){const [u,v]=KANT[i],[r,t]=KANT[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
const till=(x,z,a,b,c,d)=>{const l=(c-a)**2+(d-b)**2,t=l?max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/l)):0;return hypot(x-a-(c-a)*t,z-b-(d-b)*t)}
const kant=(x,z)=>{let m=1e9;for(let i=0,j=KANT.length-1;i<KANT.length;j=i++)m=min(m,till(x,z,...KANT[i],...KANT[j]));return m}
// innanför? Den som redan är inne måste gå tre meter ut innan det släcks, så att det inte blinkar på gränsen
export const inne=(x,z,var_)=>x>-112&&x<60&&z>-576&&z<-336?inuti(x,z)||var_&&kant(x,z)<3:false

export function band(D,scene,H){
 if(globalThis.KVCPU)return
 const vagar=[...D.roads.map(([p,w])=>[p,w/2+1.4]),...(D.cycles||[]).map(([p,w])=>[p,(+w||3)/2+1.2])].filter(([p])=>p.some(([x,z])=>x>-260&&x<220&&z>-740&&z<-200))
 // bara vägar som korsar tejpen ger en öppning, inte de som går längs med den
 const vag=(x,z,a)=>vagar.some(([p,r])=>{for(let i=1;i<p.length;i++)if(till(x,z,...p[i-1],...p[i])<r&&Math.abs(sin(atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0])-a))>.45)return true})||(D.parks||[]).some(p=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b})
 const st=[],bit=[]   // stolpar och tejpbitar
 for(let i=0;i<KANT.length;i++){const [a,b]=KANT[i],[c,d]=KANT[(i+1)%KANT.length],l=hypot(c-a,d-b),n=Math.ceil(l/4)
  for(let k=0;k<n;k++){const P=t=>[a+(c-a)*t,b+(d-b)*t],p=P(k/n),q=P((k+1)/n);let fri=true;for(let t=0;t<=1;t+=.125)if(vag(...P((k+t)/n),atan2(d-b,c-a)))fri=false
   if(!fri)continue;bit.push([p,q]);for(const s of [p,q])if(!st.some(o=>hypot(o[0]-s[0],o[1]-s[1])<.1))st.push(s)}}
 const g=new T.CylinderGeometry(.045,.055,1.35,8),m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0x2b2d31}),st.length),fot=new T.InstancedMesh(new T.CylinderGeometry(.16,.2,.09,10),new T.MeshLambertMaterial({color:0xf2b90c}),st.length),M=new T.Matrix4()
 st.forEach(([x,z],i)=>{const y=H(x,z);m.setMatrixAt(i,M.makeTranslation(x,y+.66,z));fot.setMatrixAt(i,M.makeTranslation(x,y+.04,z))})
 const cv=document.createElement('canvas');cv.width=1024;cv.height=96;const c=cv.getContext('2d');c.fillStyle='#ffd012';c.fillRect(0,0,1024,96);c.fillStyle='#16171a'
 for(const x0 of [0,512]){for(let k=0;k<3;k++){const x=x0+8+k*34;c.beginPath();c.moveTo(x,96);c.lineTo(x+18,96);c.lineTo(x+44,0);c.lineTo(x+26,0);c.fill()}c.font='bold 62px Arial';c.textBaseline='middle';c.fillText('TEST-OMRÅDE',x0+138,51,360)}
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=T.RepeatWrapping;tx.anisotropy=8
 // två sidor, så att texten går att läsa från båda hållen. Tejpen hänger lite på mitten
 const pos=[],uv=[],nor=[],B=.21,rad=6
 for(const [p,q] of bit){const l=hypot(q[0]-p[0],q[1]-p[1]),yp=H(...p)+1.12,yq=H(...q)+1.12,nx=(q[1]-p[1])/l,nz=-(q[0]-p[0])/l,V=t=>[p[0]+(q[0]-p[0])*t,yp+(yq-yp)*t-.16*4*t*(1-t),p[1]+(q[1]-p[1])*t]
  for(const s of [1,-1])for(let i=0;i<rad;i++){const t0=i/rad,t1=(i+1)/rad,a=V(t0),b=V(t1),u0=s>0?1-t0:t0,u1=s>0?1-t1:t1,o=.012*s,hor=[[a,0,u0],[b,0,u1],[b,B,u1],[a,B,u0]].map(([v,h,u])=>[v[0]+nx*o,v[1]+h-B/2,v[2]+nz*o,u,h?1:0])
   for(const k of s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3]){const w=hor[k];pos.push(w[0],w[1],w[2]);uv.push(w[3]*max(1,Math.round(l/4)),w[4]);nor.push(nx*s*.5,.8,nz*s*.5)}}}
 const G=new T.BufferGeometry();for(const [n,A,k] of [['position',pos,3],['uv',uv,2],['normal',nor,3]])G.setAttribute(n,new T.Float32BufferAttribute(A,k))
 const tejp=new T.Mesh(G,new T.MeshLambertMaterial({map:tx,side:T.DoubleSide,emissive:0x3a2f00}));G.computeBoundingSphere()
 for(const o of [m,fot,tejp]){if(o.isInstancedMesh)o.computeBoundingSphere();o.matrixAutoUpdate=false;o.still=true;o.castShadow=o!==fot;o.userData.ingenSno=true;o.userData.testband=true;scene.add(o)}
}
