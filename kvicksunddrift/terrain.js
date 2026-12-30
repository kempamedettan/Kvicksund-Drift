// Platser (platser.js): golv i hus, bryggor och trappor ligger ovanpå marken när spelet väl är igång.
export function heightAt(D,x,z){
 const g=groundAt(D,x,z),h=D.padsOn?D.pads(x,z,g)??g:g
 return D.hal?h+D.hal(x,z):h   // William 0.275: kratern vid macken (mack.js), bara medan den finns
}
// Gilliniels 0.168: Håll vägarna i plan och skär ned cykelbanan fram till kurvan på västsidan.
function batDjup(x,z){
 const f=.99743*(x+249.7)-.07164*(z+1324.41)
 const r=Math.abs(.99743*(z+1324.41)+.07164*(x+249.7)+Math.max(0,-f-23.8)*.29)
 const t=Math.min(1,Math.max(0,(Math.abs(f)-5)/(f<0?27:33)))
 const k=Math.min(1,Math.max(0,(r-2.55)/5.8))
 return 3.85*(1-t*t*(3-2*t))*(1-k*k*(3-2*k))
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
 if(x> -330&&x< -110&&z> -1420&&z< -1250){
  const k=Math.min(1,(x+330)/45,(-110-x)/40,(z+1420)/45,(-1250-z)/39)
  y+=(4.2-y)*k*k*(3-2*k)-batDjup(x,z)
 }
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
 return D.bank?D.bank(x,z,y):y
}
export function deck(D,id,x,z){
 if(id===-1||id==null)return 0
 if(id===-2)return -subway(D,x,z).depth
 if(D.bro){const h=D.bro(id,x,z,groundAt(D,x,z));if(h!=null)return h}   // William 0.170: bron från Väsbyvägen (bro.js)
 let y=D.tun?D.tun(id,x,z):0
 for(let [u,v,h,start,end,ids,cycles] of D.decks){
  if(Math.abs(x-u)>end||Math.abs(z-v)>end)continue
  // Gilliniels 0.168: Brobanan kompenserar bara för skärningen under 56:an.
  if(u===-250&&v===-1324)return id===352||id===353?batDjup(x,z):0
  if(id>=0?!ids.includes(id):!cycles.includes(-id-2))continue
  let t=Math.max(0,Math.min(1,(end-Math.hypot(x-u,z-v))/(end-start)))
  y=Math.max(y,h*t*t*(3-2*t))
 }
 return y
}
// William 0.223: utanför vägarna kör man på sandkanten mot vattnet också (D.sandpa sätts av game.js, strand.js räknar höjden)
export function roadHeight(D,id,x,z){
 if((id===-1||id==null)&&D.sandpa){const s=D.sandpa(x,z);if(s!=null){const h=heightAt(D,x,z);return s>h?s:h}}
 return heightAt(D,x,z)+deck(D,id,x,z)}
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
