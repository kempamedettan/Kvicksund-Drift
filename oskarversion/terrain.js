// Platser (platser.js): golv i hus, bryggor och trappor ligger ovanpå marken när spelet väl är igång.
export function heightAt(D,x,z){
 const g=groundAt(D,x,z)
 if(D.padsOn){const h=D.pads(x,z,g);if(h!=null)return h}
 return g
}
export function groundAt(D,x,z){
 // Kevin: egna höjdnät vid Piren och cykeltunneln (D.pt, D.pf) och ett större rutnät för den större kartan (D.grid)
 if(D.pt&&x>-20&&x<30&&z>-205&&z<-175){const h=D.pt(x,z);if(h!=null)return h}
 if(D.pf&&x>=-40&&x<100&&z>=-290&&z<-150){const S=D.pfS||2.5,N=D.pf.length-2;let u=(x+40)/S,v=(z+290)/S,i=Math.min(u|0,N),j=Math.min(v|0,N),row=D.pf[j],next=D.pf[j+1];u-=i;v-=j;return .01*(u>=v?(1-u)*row[i]+(u-v)*row[i+1]+v*next[i+1]:(1-v)*row[i]+(v-u)*next[i]+u*next[i+1])}
 let fine=x>=-300&&x< -60&&z>=-910&&z< -510
 let G=D.grid||{x0:-3000,z0:-4290,nx:300,nz:346}
 let u=fine?(x+300)/5:Math.max(0,Math.min(G.nx-1e-6,(x-G.x0)/20))
 let v=fine?(z+910)/5:Math.max(0,Math.min(G.nz-1e-6,(z-G.z0)/20))
 let i=u|0,j=v|0,arr=fine?D.cut:D.elev,row=arr[j],next=arr[j+1]
 u-=i;v-=j
 let y=.01*(u>=v?(1-u)*row[i]+(u-v)*row[i+1]+v*next[i+1]:(1-v)*row[i]+(v-u)*next[i]+u*next[i+1])
 if(Math.abs(x+133)<9&&z> -1258&&z< -1230){
  let t=Math.max(0,Math.min(1,(9-Math.abs(x+133))/4,(z+1258)/7))
  y+=(Math.max(.06,(-1235-z)*.098)-y)*t
 }
 // A common smooth grade for the road, embankments and rail track at each crossing.
 if(z< -3260&&x< -770){
  let d=Math.min(Math.hypot(x+854.7,z+3351)-19,Math.hypot(x+2045.4,z+3562)-17,Math.hypot(x+2090.5,z+3580)-24)
  if(d<52){
   let t=Math.max(0,d/52)
   y+=(4.48-y)*(1-t*t*(3-2*t))
  }
 }
 return y
}
export function deck(D,id,x,z){
 if(id===-1||id==null)return 0
 if(id===-2)return -subway(D,x,z).depth
 let y=D.tun?D.tun(id,x,z):0
 for(let [u,v,h,start,end,ids,cycles] of D.decks){
  if(Math.abs(x-u)>end||Math.abs(z-v)>end)continue
  if(id>=0?!ids.includes(id):!cycles.includes(-id-2))continue
  let t=Math.max(0,Math.min(1,(end-Math.hypot(x-u,z-v))/(end-start)))
  y=Math.max(y,h*t*t*(3-2*t))
 }
 // Lower the spur to the station forecourt before the driveway.
 if(id===75&&z< -1300&&x> -242){
  const k=Math.max(0,Math.min(1,(-203-x)/39))
  y*=k*k*(3-2*k)
 }
 return y
}
export function roadHeight(D,id,x,z){return heightAt(D,x,z)+deck(D,id,x,z)}
export function trafficRoad(o){
 if(o.lot)return -1
 if(globalThis.KVTUN?.(o.x,o.z))return 10
 if(o.z< -875&&o.z> -1420&&o.index<2)return o.z< -1160?352:390
 if(o.index===2||o.index===3)return 113
 if(o.index===4||o.index===5)return 75
 if(o.index===6||o.index===7)return 116
 if(o.index===8)return 22
 return -1
}

// Nearest point and interpolated depth along the lowered station passage.
export function subway(D,x,z){
 let best=Infinity,at=null,path=z< -600?D.grill:D.passage
 for(let i=1;i<path.length;i++){
  let [[a,b],h]=path[i-1],[[c,d],k]=path[i]
  let u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
  let X=a+t*u,Z=b+t*v,r=(X-x)**2+(Z-z)**2
  if(r<best){best=r;at={x:X,z:Z,dist:Math.sqrt(r),angle:Math.atan2(v,u),depth:h+(k-h)*t,index:i-1+t,path}}
 }
 return at
}
