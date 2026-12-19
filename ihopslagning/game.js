import {golfControls} from './golf.js'
import {flight,controls,suspension,hit,fleet,advanceTraffic} from './drive.js'
import {garage,points} from './garage.js'
import {subway,heightAt,deck,roadHeight,trafficRoad} from './terrain.js'
import {world} from './world.js'
const $=id=>document.getElementById(id),D=await (await fetch('karta.json')).json(),PI=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),cos=Math.cos,sin=Math.sin
const H=(x,z)=>heightAt(D,x,z)
let P={},home=true,paused=false,far=0,selected=0,save,road,clock=0,message=0,playing=false,keys={},sound=null
const score=points(),cars=fleet(D)
garage(P,$)
let traffic=true,humps=false,trafficTick=0
P.cars=cars;P.traffic=traffic;P.humps=humps;P.day=0;P.nextBird=38
const grid=new Map()
function cell(x,z){return Math.floor(x/64)*1000+Math.floor(z/64)}
function add(x,z,X,Z,item){for(let i=Math.floor((x-8)/64);i<=Math.floor((X+8)/64);i++)for(let j=Math.floor((z-8)/64);j<=Math.floor((Z+8)/64);j++){let k=i*1000+j;if(!grid.has(k))grid.set(k,{r:[],b:[],rail:[]});grid.get(k)[item.kind].push(item)}}
let segments=[]
for(let [id,[p,w,name,main,dirt,bridge,limits]] of D.roads.entries())for(let i=1;i<p.length;i++){
 let [x,z]=p[i-1],[X,Z]=p[i],u=X-x,v=Z-z,l=u*u+v*v
 if(!l)continue
 let s={kind:'r',id,x,z,u,v,l,w,name,main,dirt,bridge,limit:limits[i-1]}
 segments.push(s);add(Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z),s)}
// Do not collide with the empty courtyard of a multi-wing house.
const outlines=D.houses.flatMap((o,i)=>D.ny?.[i]?.parts||[o])
for(let [x,z,w,d,a] of [...outlines,...D.fixtures]){let m=Math.hypot(w,d)/2;add(x-m,z-m,x+m,z+m,{kind:'b',x,z,w:w/2,d:d/2,c:cos(a),s:sin(a)})}
for(let [[x,z],[X,Z],id] of D.rails){
 let u=X-x,v=Z-z,l=u*u+v*v
 add(Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z),{kind:'rail',x,z,u,v,l,id})
}
function nearest(x,z,list=segments,angle=null,level=null){
 let best=Infinity,res
 for(let s of list){
 let t=clamp(((x-s.x)*s.u+(z-s.z)*s.v)/s.l,0,1),X=s.x+t*s.u,Z=s.z+t*s.v,dist=Math.hypot(x-X,z-Z)
 if(level!=null&&Math.abs(deck(D,s.id,x,z)-level)>1.65)continue
 // Prefer the road the car follows while crossing a side street.
 let rank=dist
 if(angle!==null&&level!==null&&dist<s.w/2+.4){
  const alignment=Math.abs((s.u*cos(angle)+s.v*sin(angle))/Math.sqrt(s.l))
  rank+=2.32*(1-alignment)
 }
 if(rank<best-1e-5||(Math.abs(rank-best)<1e-5&&s.main&&!res?.s.main)){best=rank;let a=Math.atan2(s.v,s.u);if(angle!=null&&cos(angle-a)<0)a+=PI
 res={x:X,z:Z,a,dist,s}}}
 return res}
function inside(x,z,p){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
const parks=D.parks.map(p=>[p,Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))])
function parking(x,z){return parks.some(([p,l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b&&inside(x,z,p))}
let starts=[['Kvicksundsbron',.05,-220,-1.928],['ICA Nära',54,-158,1.145],['Nyckelövägen',-813.34,-1574.15,-2.502],['Rasholmsvägen',629.25,-1566.81,-.2],['Väsbyvägen',-152.3,499.13,.462],['Mellansundet',-2048.48,-3552.58,1.94],
 ['Slänten vid 56:an',-125.64,-552.14,-1.915],['Grillen · Pizzerian',-261,-1034,-1.84],['Båt-Sam verkstad',-197,-1355,1.04],['Trafikplatsen',708.1,412.45,1.936],['Under bron',598,453,.344],['Papa Jun',82,-171,-.28],['Tumbo kyrka',1114,2602,2.09]]
starts.push(['OKQ8',-212,-1362,-2.51],['Båt-Sam butik',-215,-1378,-1.89],['Gym 1337',102,-98,2.36],['Sjögrävning',106,-31,-2.12],["Odd Jennys",113,-203,-.62],['Kvicksund Padel',89,-228,-.6],['VÅG Båtuthyrning',119,-225,.12],['Kvicksund Golf',1601,638,-.26])
const ridge=starts.length
starts.push(['Krönet på Nyckelövägen',-908.1,-1643.24,.645])
const trapStart=starts.length
starts.push(['Fartkamera 56',-175.91,-715.11,-1.7695])
const places=starts.length
starts.push(['Pottskärs badplats',-567,-170.53,-3.11],['Sanda badplats',-1532,-2159,2.117],['Tegelviken',929,193,1.10],['Backastigen 4',-474,-1400,1.22],['Båt-Sam båtgård',-219,-1274,-.052])
const newPlaces=starts.length
starts.push(['Kvicksund station',15,-74,.59],['Stationstunneln',46,-204,2.818],['Stensjöpärlan',-14.12,-455.38,.71],['Piren',65.6,-210,-2.137],['Heidelberg Materials',479,208,.51],['Sedenborgs',-791,-1564,-1.75],['Azitas salong',108,-54,-2.08])
const extras=starts.length
starts.push(['Navet',106,-57.7,3.05],['Kyrkan',86,-55.5,-.091],['Grilltunneln',-263.65,-995.69,.79],['Båt-Sam · Släp',-133,-1270,-PI/2],['Vattenskoter',-116,-1249,PI/2],['Golfbil',1601,638,1.27],['Moppe',54,-158,-.37])
// Partition each shoreline into 32 m strips for fast ray crossings at boat speed.
const shoreBands=new Map()
for(const ring of D.land){
 const byBand=new Map()
 for(let j=ring.length-1,i=0;i<ring.length;j=i++){
  let [x,z]=ring[j],[u,v]=ring[i]
  if(v===z)continue
  for(let k=Math.floor(Math.min(z,v)/32);k<=Math.floor(Math.max(z,v)/32);k++){
   if(!byBand.has(k))byBand.set(k,[])
   byBand.get(k).push([x,z,u,v])
  }
 }
 for(const [k,edges] of byBand){
  if(!shoreBands.has(k))shoreBands.set(k,[])
  shoreBands.get(k).push(edges)
 }
}
function onShore(x,z){
 for(let ring of shoreBands.get(Math.floor(z/32))||[]){
  let inRing=false
  for(let [a,b,u,v]of ring)if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inRing=!inRing
  if(inRing)return true
 }
 return false
}
starts.push(['Kvicksunds förskola',-472,-1484,-.052])
const villas=starts.length
starts.push(['Nyckelövägen · Villorna',-425.84,-1278.56,2.88],['Nyckelövägen · Norr',-1550.42,-2281.88,-2.83],['Nyckelövägen · Sundet',-2067.7,-3498.89,-.59])
const lakeside=starts.length
starts.push(['Norra kanalen',-2170,-3592.5,.139],['Vargholmen',2406,-769,.42],['Nyckelön runt',93,-356,2.52])
function district(){
 if(P.x>2210&&P.z< -570&&P.z> -1050)return 'Vargholmen'
 if(marinaDistance(2165.94,-493.87)<130)return 'Kattskär'
 if(P.z< -2770){
  if(marinaDistance(-855,-3351)<130)return 'Vid 56:an'
  if(marinaDistance(-2072,-3573)<62)return 'Nyckelövägen'
  if(marinaDistance(-310,-3079)<210)return 'Bockholmen'
  return 'Norra kanalen'
 }
 if(marinaDistance(-32,-299)<168)return 'Kvicksundsbron'
 if(marinaDistance(-118,-1210)<130)return 'Båt-Sam'
 if(marinaDistance(951,-2010)<260)return 'Rasholmen'
 if(marinaDistance(-2580,-3350)<290)return 'Galtholmen'
 return 'Mälaren'
}
// Use visible collision radii for the large stones. Reeds and floating vegetation are soft.
const rockGrid=new Map()
for(const stone of D.lake.stones){
 const [x,z,r]=stone
 for(let i=Math.floor((x-r-2)/64);i<=Math.floor((x+r+2)/64);i++)
  for(let j=Math.floor((z-r-2)/64);j<=Math.floor((z+r+2)/64);j++){
   const k=i*1000+j
   if(!rockGrid.has(k))rockGrid.set(k,[])
   rockGrid.get(k).push(stone)
  }
}
function rockHit(x,z,r){
 for(let [u,v,w] of rockGrid.get(cell(x,z))||[])if((x-u)**2+(z-v)**2<(w+r)**2)return true
 return false
}
function bridgeHit(x,z,r){
 if(Math.abs(x+32)>130||Math.abs(z+299)>106)return false
 const c=cos(1.211),s=sin(1.211),f=(x+31.55)*c+(z+299)*s,k=(z+299)*c-(x+31.55)*s
 if([25,-25,68,-71,99].some(u=>Math.abs(f-u)<2.57+r)&&(Math.abs(k+1.82)<8.88+r||Math.abs(k-10.78)<3.39+r))return true
 for(const wall of D.lake.walls)for(let i=1;i<wall.length;i++){
  const [u,v]=wall[i-1],[a,b]=wall[i],dx=a-u,dz=b-v,t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1)
  if(Math.hypot(x-u-t*dx,z-v-t*dz)<.66+r)return true
 }
 return false
}
const customIndex=starts.length
const sights=[[-595,-173,61,2.76],[-1548,-2142,90,2.17],[1008,214,171,1.68],[-467,-1377,49,1.34],[-194,-1275,58,2.79],[41,-61,82,2.94],[7,-191,65,1.18],[1,-415,107,1.08],[58,-225,53,-.74],[550,267,183,-.83],[-811,-1635,96,1.08],[93,-75,45,.1],[98,-57,34,.04],[92,-56,35,3.14],[-220,-953,58,1.9],[-133,-1240,82,-.88],[-110,-1222,75,-.42],[1601,638,56,.66],[54,-158,41,.24],[-446,-1485,46,.2],[-473,-1285,65,-.67],[-1585,-2290,61,.17],[-2036,-3511,53,1.3],[-2115,-3585,130,2.2],[2535,-800,235,2.84],[-32,-299,112,-.8],[-204,-1414,76,.99],[-28,-291,132,-.52]]
function closestView(){
 let local=-1,closest=6
 for(let i=places;i<customIndex;i++){
  const [,x,z]=starts[i],d=Math.hypot(P.x-x,P.z-z)
  if(d<closest){closest=d;local=i-places}
 }
 if(local>=0)return sights[local]
 if(P.z< -212&&P.z> -353&&Math.abs(P.x-.374*(P.z+214))<15)return sights.at(-1)
 let target=sights.find(([x,z,r])=>Math.hypot(P.x-x,P.z-z)<r*.83)
 return target||[P.x,P.z,47,P.a+Math.PI]
}
function aerial(){
 P.dragging=false;P.zoom=1;P.aerial=P.aerial?null:closestView()
 P.orbit=P.look=0;P.warp=true
 if(P.aerial){if(!P.airTime)P.vx=P.vz=P.yaw=0;keys={};notify('Fågelvy · Dra för att rotera')}
 else notify(P.park?'Till fots':'Körläge')
}
// OSM 1730033103. The roadside camera faces south, the timed crossing is northbound.
const trap={x:-203.315,z:-866.17,a:-1.73,road:9,best:0,time:0,armed:true,dist:0}
try{trap.best=clamp(parseInt(localStorage.getItem('kvd.radar56'))||0,0,350)}catch{}
const radarPosition=(x,z)=>(x-trap.x)*cos(trap.a)+(z-trap.z)*sin(trap.a)
function radarCheck(x,z,dt){
 trap.time=Math.max(0,trap.time-dt)
 if(P.park||P.splash||P.aerial)return
 const d=radarPosition(P.x,P.z)
 if(d< -20)trap.armed=true
 if(!trap.armed||d<0||d>2||radarPosition(x,z)>=0||P.roadId!==trap.road)return
 const side=(P.z-trap.z)*cos(trap.a)-(P.x-trap.x)*sin(trap.a)
 const along=P.vx*cos(trap.a)+P.vz*sin(trap.a),speed=Math.hypot(P.vx,P.vz)
 if(side< -9.65||side>-.92||along<Math.max(1.3,speed*.62)||P.airTime>.12)return
 trap.armed=false;trap.speed=Math.round(speed*3.6);trap.time=5.5
 trap.record=trap.speed>trap.best
 if(trap.record){
  trap.best=trap.speed
  try{localStorage.setItem('kvd.radar56',String(trap.best))}catch{}
 }
}
function parkedDistance(){return P.park?Math.hypot(P.park.x-P.x,P.park.z-P.z):Infinity}
function inBody(x,z,b,w,d){
 let dx=x-b.x,dz=z-b.z
 return Math.abs(dx*cos(b.a)+dz*sin(b.a))<d&&Math.abs(dz*cos(b.a)-dx*sin(b.a))<w
}
function nearDoor(){
 if(!P.park||parkedDistance()>3.8||Math.abs(P.level-P.park.level)>1.1)return false
 return true
}
function solidAt(x,z,extra=.27){
 const list=grid.get(cell(x,z))
 for(let b of list?.b||[]){
  let dx=x-b.x,dz=z-b.z
  if(Math.abs(dx*b.c+dz*b.s)<b.w+extra&&Math.abs(dz*b.c-dx*b.s)<b.d+extra)return true
 }
 return false
}
function passageHere(x,z){return (x>-19&&x<55&&z>-211&&z< -143)||(x>-272&&x< -195&&z>-1004&&z< -942)}
function openCut(p){return p.z< -600?Math.abs(p.x+219.55-.106*(p.z+954))>6.28:Math.abs((p.x-7)*.931-(p.z+191)*.365+2.5)>16}
function walkSurface(x,z,exit=false){
 if(x< -2990||x>2990||z< -4280||z>2628||solidAt(x,z))return null
 const list=grid.get(cell(x,z)),land=()=>D.land.some(p=>inside(x,z,p))
 const sub=passageHere(x,z)?subway(D,x,z):null
 let under=sub&&(P.under||sub.depth<.17&&sub.dist<2.48)
 if(under&&sub.dist>2.42){if(sub.depth>.11)return null;under=false}
 if(sub&&!under&&sub.depth>.25&&sub.dist<3.12&&openCut(sub))return null
 let r=under?null:nearest(x,z,list?.r||[],null,P.level)
 const on=r&&r.dist<r.s.w*.5+.15
 let id=under?-2:on?r.s.id:-1
 const level=deck(D,id,x,z)
 if(Math.abs(level-P.level)>(exit?.85:.22))return null
 if(!under&&!on&&!land())return null
 for(let b of list?.rail||[]){
  if(Math.abs(deck(D,b.id,x,z)-level)>1.25)continue
  let dx=x-b.x,dz=z-b.z,u=clamp((dx*b.u+dz*b.v)/b.l,0,1)
  if(Math.hypot(dx-b.u*u,dz-b.v*u)<.39)return null
 }
 if(P.rig&&Math.abs(level-(P.rig.level||0))<1.6&&inBody(x,z,P.rig,1.45,3.18))return null
 if(P.loan&&Math.abs(level-P.loan.park.level)<1.6&&inBody(x,z,P.loan.park,1.26,2.58))return null
 if(P.park&&Math.abs(level-P.park.level)<1.6&&inBody(x,z,P.park,1.04*P.spec[10]+.28,2.38*P.spec[8]+.25))return null
 if(traffic)for(let o of cars)if(Math.abs(o.x-x)<4&&Math.abs(o.z-z)<4&&inBody(x,z,o,1.28,2.65)&&Math.abs(deck(D,trafficRoad(o),x,z)-level)<1.5)return null
 return {x,z,roadId:id,level,under:!!under}
}
function returnToCar(){
 let car=P.park
 if(!car)return
 far=car.far
 Object.assign(P,{...car,park:null,eye:false,step:0,vx:0,vz:0,warp:true,look:0,orbit:0,aerial:null,dragging:false})
 road=nearest(P.x,P.z,segments,P.a,P.level)
 keys={};clock=0;notify('Tillbaka i bilen')
}
function door(){
 if(home||P.loan&&P.departed&&P.day-P.departed.at<.82||P.craft||P.splash||P.aerial||!$('overlay').hidden)return
 if(P.park){
  if(nearDoor())returnToCar()
  else notify('Gå närmare bilen eller tryck R')
  return
 }
 if(Math.hypot(P.vx,P.vz)>.85||P.airTime){notify('Stanna bilen först');return}
 let {x,z,a,roadId,level,under}=P
 // Prefer the driver's side. Check across the door swing as well as the landing.
 for(let f of [.28,-.85,1.42])for(let sign of [-1,1]){
  let spot=r=>walkSurface(x+cos(a)*f-sign*r*sin(a),z+sin(a)*f+sign*r*cos(a),true)
  let q=spot(Math.max(1.11,1.79*P.spec[10]))
  if(!q||!spot(1.2))continue
  P.park={x,z,a,far,roadId,level,under}
  Object.assign(P,{...q,eye:false,step:0,walkV:0,warp:true,dragging:false,vx:0,vz:0,steer:0,wheel:0,yaw:0,lean:0,dive:0,heave:0,shake:0,front:0,back:0,bumpPitch:0,look:0,orbit:0,gas:false,stop:false,slip:false,bird:0,grade:0})
  far=0;road=null;keys={};clock=0;trap.time=0
  notify('Till fots');return
 }
 notify('För trångt här. Prova längre fram.')
}
function walkTick(dt){
 const drive=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
 const turn=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 P.a+=turn*dt*2.52
 const target=drive<0?-1.63:drive*(keys.ShiftLeft||keys.ShiftRight||keys.Space?5.3:2.06)
 P.walkV+=(target-P.walkV)*(1-Math.exp(-dt*15))
 let x=P.x,z=P.z,u=x+P.walkV*cos(P.a)*dt,v=z+P.walkV*sin(P.a)*dt
 let next=walkSurface(u,v)||walkSurface(u,z)||walkSurface(x,v)
 if(next)Object.assign(P,next)
 P.vx=(P.x-x)/dt;P.vz=(P.z-z)/dt
 const dist=Math.hypot(P.x-x,P.z-z)
 P.step+=dist*(P.walkV<0?-1:1)*(4.03-1.84*clamp((Math.abs(P.walkV)-2)/3.3,0,1))
 P.day+=dt
 if(traffic){
  trafficTick+=dt
  if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.bumps:null);trafficTick=0}
 }
 road=null
 score.tick(P,[],dt,false,D)
 // Keep the chase camera on the accessible side of walls.
 P.chase=4.75
 for(let t=.42;t<=4.75;t+=.28){
  let X=P.x-t*cos(P.a),Z=P.z-t*sin(P.a)
  if(solidAt(X,Z,.13)||P.under&&subway(D,X,Z).dist>2.53){P.chase=Math.max(.16,t-.36);break}
 }
}

// Marina actions are local to the slipway. A quick travel reset brings the rig home.
function ride(kind){
 if(!P.small)P.regular=P.spec
 P.small=kind;far=0
 P.spec=kind===1?['Golfbil','El',4.15,32,1.28,.18,1.16,.65,.51,.89,.64]:['Moppe','50 cc',5.38,51,1.09,.75,1.44,.41,.42,.71,.39]
 notify(kind===1?'Golfbil · El':'Moppe · ICA')
}
function leaveRide(){
 if(P.small){P.spec=P.regular;P.small=0}
}
function nearbyCar(){
 if(!P.park||!traffic||P.under||P.rig?.hook)return null
 let found=null,dist=4.8
 for(let o of cars){
  let d=marinaDistance(o.x,o.z)
  if(d<dist&&o.speed<5&&Math.abs(deck(D,trafficRoad(o),o.x,o.z)-P.level)<1.1){found=o;dist=d}
 }
 return found
}
function originalCar(){
 if(!P.loan)return
 P.spec=P.loan.spec;P.loan=null
}
function changeCar(o){
 if(!o){
  let q=P.loan.park
  originalCar();P.park=q;returnToCar();return
 }
 const id=cars.indexOf(o),{x,z,a}=o
 const roadId=trafficRoad(o),level=deck(D,roadId,x,z)
 // Exit on the driver's side where possible. Test both directions along the verge.
 let trail=[],side=-1,best=-1
 let ref=nearest(x,z,grid.get(cell(x,z))?.r||[],a,level)
 for(let sign of [-1,1])for(let dir of [1,-1]){
  let route=[],u=x,v=z,heading=ref?.a??a,dist=0,edge=false
  let offset=ref?(x-ref.x)*-sin(heading)+(z-ref.z)*cos(heading):0
  let verge=Math.abs(cos(heading-a))<.65?Math.sign(offset)||sign:sign
  let width=verge===sign&&Math.abs(cos(heading-a))>.65?clamp((ref?.s.w||6)*.5+1.12-sign*offset,2.42,8.75):2.44
  for(let i=0;i<148;i++){
   let step=i===0?1.69:.49
   if(i===0||dist<width){
    step=Math.min(step,width-dist)
    u-=sign*step*sin(a);v+=sign*step*cos(a)
   }else{
    let rd=nearest(u,v,grid.get(cell(u,v))?.r||[],heading,level)
    if(rd&&rd.dist<rd.s.w*.5+3){
     let turn=Math.atan2(sin(rd.a-heading),cos(rd.a-heading))
     heading+=clamp(turn,-.085,.085)
     let offset=(u-rd.x)*-sin(heading)+(v-rd.z)*cos(heading)
     let adjust=edge?0:clamp(rd.s.w*.5+1.12-verge*offset,-.23,.23)
     u-=verge*adjust*sin(heading);v+=verge*adjust*cos(heading)
    }
    u+=dir*step*cos(heading);v+=dir*step*sin(heading)
   }
   let spot=walkSurface(u,v,true)
   if(!spot||i&&Math.abs(spot.level-route.at(-1)[2])>.25){
    if(i>2&&dist<width){
     ;[u,v]=route.at(-1);width=dist;edge=true;continue
    }
    break
   }
   if(i&&ref&&dist>width+5){
    let rd=nearest(u,v,grid.get(cell(u,v))?.r||[],heading,level)
    if(rd&&rd.dist<rd.s.w*.5-(edge?1.1:.16))break
   }
   let prev=route.at(-1)
   route.push([u,v,spot.level,prev?prev[3]+Math.hypot(u-prev[0],v-prev[1]):0])
   dist+=step
  }
  let merit=route.length+(sign<0&&route.length>10?23:0)
  if(merit>best){trail=route;side=sign;best=merit}
 }
 if(trail.length<2){notify('Ingen plats vid dörren');return}
 P.departed={trail,at:P.day,side,a,x,z,level}
 const spec=P.loan?.spec||P.spec,park=P.loan?.park||P.park
 P.loan={id,spec,park}
 const wagon=id%3===0,tall=id%4===2
 P.spec=[wagon?'Civil kombi':tall?'Civil SUV':'Civil sedan','Trafik',wagon?8.3:tall?7.8:10.1,wagon?159:tall?148:176,1.03,tall?.34:.86,.97,1,.95,1,.98]
 P.park={x,z,a,roadId,level,under:false,far:0}
 o.t=(o.t+Math.min(400,o.length*.48))%o.length
 o.place(o);o.speed=o.target;o.pass=null
 returnToCar();save={x,z,a}
 notify('Föraren  ·  Hallå!');message=2.3
}
function rig(){return {x:-133,z:-1264.5,a:-PI/2,hook:false}}
function marinaDistance(x,z){return Math.hypot(P.x-x,P.z-z)}
function launchReady(){
 const r=P.rig
 return r.hook&&Math.abs(r.x+133)<1.86&&r.z> -1238.5&&r.z< -1234.5&&sin(r.a)<-.96
}
const harbor=[
 ...D.marina.docks.map(([x,z,X,Z])=>[(x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x),Math.hypot(X-x,Z-z)/2,.97]),
 ...D.marina.boats.map(([x,z,a])=>[x,z,a,2.95,1.09]),
 ...[-1,1].flatMap(k=>[0,1,2].map(n=>[-133+k*3.55,-1234+n*4.9,0,.1,.1]))
].map(([x,z,a,w,d])=>({x,z,c:cos(a),s:sin(a),w,d}))
function action(){
 if(P.aerial||P.splash||P.shop)return ''
 if(P.craft)return P.craft==='Vattenskoter'?'Till Båt-Sam':!P.launch&&!P.winch&&approach().ready?'Vinscha upp båten':''
 if((P.park||Math.hypot(P.vx,P.vz)<1&&!P.airTime)&&
    (marinaDistance(1601,638)<32||P.x>1575&&D.course.holes.some(h=>marinaDistance(...h.tee)<14)))return 'Spela golf'
 if(P.park&&marinaDistance(100.9,-56.9)<3.15&&P.x>99.9)return 'Gå in på Navet'
 if(P.park&&P.loan&&marinaDistance(P.loan.park.x,P.loan.park.z)<3.8&&Math.abs(P.level-P.loan.park.level)<1.1)return 'Din egen bil'
 if(nearbyCar())return 'Ta bilen'
 if(P.park||Math.hypot(P.vx,P.vz)>1.1||P.airTime)return ''
 if(launchReady())return 'Sjösätt båten'
 if(P.small)return ''
 if(P.rig.hook)return 'Koppla loss'
 if(marinaDistance(-116,-1249)<8)return 'Kör vattenskoter'
 const r=P.rig
 if(Math.hypot(P.x-2.25*cos(P.a)-r.x-3.25*cos(r.a),P.z-2.25*sin(P.a)-r.z-3.25*sin(r.a))<2.1&&cos(P.a-r.a)>.72)return 'Koppla båtsläp'
 return ''
}
// Test the trailer separately from the towing vehicle, including the stern and bow.
function trailerBlocked(x,z,a,id){
 let c=cos(a),s=sin(a)
 for(let f of [-1.97,-1,0,1,1.93]){
  let u=x+c*f,v=z+s*f,r=f>1.8?.99:1.13,list=grid.get(cell(u,v))
  for(let b of list?.b||[]){
   let dx=u-b.x,dz=v-b.z
   let h=Math.max(0,Math.abs(dx*b.c+dz*b.s)-b.w),k=Math.max(0,Math.abs(dz*b.c-dx*b.s)-b.d)
   if(h*h+k*k<r*r)return true
  }
  for(let b of list?.rail||[]){
   if(Math.abs(deck(D,b.id,u,v)-deck(D,id,u,v))>1.55)continue
   let dx=u-b.x,dz=v-b.z,t=clamp((dx*b.u+dz*b.v)/b.l,0,1)
   if(Math.hypot(dx-b.u*t,dz-b.v*t)<r+.11)return true
  }
 }
 return false
}
function tow(){
 let r=P.rig
 if(!r.hook||P.park||P.craft)return true
 let x=P.x-2.25*cos(P.a),z=P.z-2.25*sin(P.a)
 let b=Math.atan2(z-r.z,x-r.x)
 let a=P.a+clamp(Math.atan2(sin(b-P.a),cos(b-P.a)),-1.03,1.03)
 x-=3.25*cos(a);z-=3.25*sin(a)
 let delta=Math.atan2(sin(a-r.a),cos(a-r.a))
 let steps=Math.max(1,Math.ceil((Math.hypot(x-r.x,z-r.z)+3*Math.abs(delta))/.42))
 for(let i=1;i<=steps;i++){
  let t=i/steps
  if(trailerBlocked(r.x+t*(x-r.x),r.z+t*(z-r.z),r.a+t*delta,P.roadId))return false
 }
 Object.assign(r,{x,z,a,id:P.roadId})
 return true
}
function approach(){
 let r=P.rig,dx=P.x-r.x,dz=P.z-r.z
 let along=-dx*cos(r.a)-dz*sin(r.a),side=dz*cos(r.a)-dx*sin(r.a),distance=Math.hypot(dx,dz)
 let heading=cos(r.a-P.a),speed=Math.hypot(P.vx,P.vz)*3.6
 let near=along>=3&&along<13&&Math.abs(side)<2.82
 return {distance,along,side,heading,speed,near,ready:near&&heading>.84&&speed<=10}
}
function seaGuide(){
 if(marinaDistance(-84.75,-1239.9)<16)return 'Båt-Sam · Sjömack'
 if(P.craft==='Vattenskoter')return P.precise?'Lågfart · '+district():district()
 if(P.winch)return 'Vinschar upp båten · '+Math.floor(100*P.winch)+' %'
 let q=approach()
 if(q.distance>19||q.heading<-.4)return 'Båt-Sam · '+Math.round(q.distance)+' m till släpet'
 if(q.heading<=.84)return 'Vänd fören mot släpet'
 if(!q.near)return 'Sikta mellan röd och grön stolpe'
 if(!q.ready)return 'Bromsa · Högst 10 km/h'
 return 'Rätt läge · E för att vinscha'
}
function moor(){
 let c=P.dock
 if(!c)return
 const rig=P.rig
 warp(c.x,c.z,c.a);far=c.far;keys={};clock=0
 P.rig=rig
 notify('Tillbaka vid Båt-Sam')
}
function interact(){
 const label=action()
 if(home||!label||!$('overlay').hidden)return
 keys={};clock=0
 if(P.craft){
  if(P.craft==='Vattenskoter')return moor()
  P.winch=.001;P.vx=P.vz=P.lean=P.throttle=P.steer=0
  return
 }
 if(label==='Spela golf')return openGolf()
 if(label==='Ta bilen')return changeCar(nearbyCar())
 if(label==='Din egen bil')return changeCar(null)
 if(P.park)return dress(true)
 if(launchReady()||label==='Kör vattenskoter'){
  const jet=!P.rig.hook
  P.dock={x:P.x,z:P.z,a:P.a,far,level:P.level,roadId:P.roadId}
  Object.assign(P,{craft:jet?'Vattenskoter':'Motorbåt',x:jet?D.marina.ski[0]:-133,z:jet?D.marina.ski[1]:-1222,a:jet?D.marina.ski[2]:1.17,throttle:0,vx:0,vz:0,steer:0,yaw:0,level:0,roadId:-1,warp:true,look:0,orbit:0,lean:0,dive:0,slip:false,gas:false,stop:false,heave:0,grade:0,launch:jet?0:1})
  road=null;far=0;score.clear()
  notify(jet?'Vattenskoter · Mälaren':'Båten är i sjön')
 }else{
  P.rig.hook=!P.rig.hook
  if(!tow()){P.rig.hook=false;notify('Räta upp bilen framför släpet');return}
  if(P.rig.hook){far=1;notify(marinaDistance(-133,-1256)<26?'Backa rakt mot rampen':'Båtsläp kopplat')}
  else notify('Släpet står kvar')
 }
}
function sail(dt){
 const jet=P.craft==='Vattenskoter'
 P.precise=!!(keys.ShiftLeft||keys.ShiftRight)
 P.day+=dt
 if(traffic){trafficTick+=dt;if(trafficTick>=.04){advanceTraffic(cars,P,trafficTick,null);trafficTick=0}}
 const oldHeading=P.a
 if(P.winch){
  P.winch=Math.min(1,P.winch+dt/2.1)
  if(P.winch===1){moor();P.rig.secured=true;notify('Båten säkrad · Kör upp med W')}
  return
 }
 const fwd=keys.KeyW||keys.ArrowUp,back=keys.KeyS||keys.ArrowDown
 let turn=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 P.gas=!!fwd;P.stop=!!back
 let speed=P.throttle,top=jet?29:22
 P.launch=Math.max(0,P.launch-dt)
 speed+=dt*(keys.Space?-speed*4:back?(speed>0?-13:-4):fwd?(jet?10:6.7):0)
 speed*=Math.exp(-dt*(fwd||back?.12:.69))
 // Precision speed inside the markers, with manual steering all the way in.
 if(!jet&&approach().near&&cos(P.a-P.rig.a)>.8&&speed>2.42)speed=Math.max(2.42,speed-dt*18)
 if(P.precise&&speed>7.5)speed=Math.max(7.5,speed-dt*21)
 speed=clamp(speed,-4,top)
 P.steer+=(turn-P.steer)*(1-Math.exp(-dt*5.7))
 P.a+=P.steer*dt*(P.precise?.67:1)*(jet?1.83:1.04)*(speed<-.4?-1:1)*(.46+Math.min(.54,Math.abs(speed)*.13))
 let mix=1-Math.exp(-dt*(jet?5.8:3.3))
 P.vx+=(cos(P.a)*speed-P.vx)*mix;P.vz+=(sin(P.a)*speed-P.vz)*mix
 let x=P.x+P.vx*dt,z=P.z+P.vz*dt
 // Circle chain across the hull against rotated piers and moored boats.
 const radius=jet?.56:1.09
 let contactNote='Strand eller brygga'
 function blocked(u,v){
  if(rockHit(u,v,radius)){contactNote='Sten';return true}
  if(bridgeHit(u,v,radius)){contactNote='Brostöd';return true}
  if(Math.abs(u)>=2990||v>=2622||v<=-4280||onShore(u,v))return true
  if(v< -1092&&v> -1270&&u> -197&&u< -20){
   for(let b of harbor){
    let dx=u-b.x,dz=v-b.z
    let h=Math.max(0,Math.abs(dx*b.c+dz*b.s)-b.w),k=Math.max(0,Math.abs(dz*b.c-dx*b.s)-b.d)
    if(h*h+k*k<radius*radius)return true
   }
  }
  return false
 }
 function contact(x,z,a){
  let dx=(jet?1.12:2.03)*cos(a),dz=(jet?1.12:2.03)*sin(a)
  return blocked(x,z)||blocked(x+dx,z+dz)||blocked(x-dx,z-dz)
 }
 if(contact(x,z,P.a)){
  if(contact(P.x,P.z,P.a))P.a=oldHeading
  if(Math.abs(speed)>2)notify(contactNote+' · Backa')
  speed=0;P.vx=P.vz=0
 }else{
  P.x=x;P.z=z
 }
 P.throttle=speed;P.lean=P.steer*Math.min(.39,Math.abs(speed)*.025)*(jet?1:.4)
}

function warp(x,z,a){
 originalCar();leaveRide();P.departed=null
 if(P.dock)far=P.dock.far
 P.craft=null;P.dock=null;P.waterStart=null;P.precise=false;P.chart=true;P.rig=rig();P.launch=P.winch=0
 if(P.park)far=P.park.far
 P.park=null;P.eye=false;trap.time=0;trap.armed=true
 Object.assign(P,{x,z,a,airTime:0,clearance:0,altitude:0,vertical:0,peak:0,landed:0,recover:0,aerial:null,vx:0,vz:0,steer:0,slip:false,stop:false,warp:true,yaw:0,grip:0,steerRate:0,wheel:0,shake:0,lean:0,leanRate:0,dive:0,diveRate:0,heave:0,heaveRate:0,bumpPitch:0,bumpPitchRate:0,distance:0,front:0,back:0,lift:0,gas:false,slide:0,grade:0})
 for(let o of cars)if(Math.hypot(o.x-x,o.z-z)<12){o.t=(o.t+65)%o.length;o.place(o)}
 P.under=false
 if(Math.hypot(x-15,z+74)<1)P.arrival=P.day
 road=nearest(x,z,segments,a)
 P.roadId=road&&road.dist<=road.s.w/2+1.6?road.s.id:-1;P.level=deck(D,P.roadId,x,z);P.splash=P.bird=0;P.look=P.orbit=0;P.dragging=false
 score.clear();for(let o of cars)o.pass=null
 save={x,z,a};message=0;$('note').textContent=''
 if(starts.slice(lakeside,customIndex).some(q=>q[1]===x&&q[2]===z)){
  // The actual car remains by the marina even for a start out on the lake.
  P.dock={x:-116,z:-1249,a:PI/2,far:0,level:0,roadId:-1}
  P.waterStart=[x,z,a];P.craft='Vattenskoter';P.throttle=0
  P.level=0;P.roadId=-1;road=null;far=0;keys={}
 }
}
function reset(){if(P.waterStart){warp(...P.waterStart);notify('Tillbaka till startplatsen');return}if(P.craft)return moor();if(P.park)return returnToCar();let small=P.small;warp(save.x,save.z,save.a);if(small)ride(small);notify('Tillbaka på vägen')}
function notify(t){message=1.6;$('note').textContent=t}
function update(dt){
 if(P.shop)return
 if(P.splash){
  P.splash+=dt;P.day+=dt
  P.x+=P.vx*dt;P.z+=P.vz*dt;P.vx*=Math.exp(-dt*2.3);P.vz*=Math.exp(-dt*2.3)
  if(P.splash>2.25)reset()
  return
 }
 if(P.aerial){
  if(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight){
   P.aerial=null;P.look=P.orbit=0;P.warp=true
  }else{P.day+=dt;P.gas=false;P.slip=false;return}
 }
 if(!P.dragging){
  const k=Math.exp(-dt*(far===2?6.6:5.7));P.look*=k;P.orbit*=k
 }
 if(P.craft)return sail(dt)
 if(P.park)return walkTick(dt)
 if(P.loan&&P.departed&&P.day-P.departed.at<.82){P.day+=dt;return}
 let oldX=P.x,oldZ=P.z,oldA=P.a
 let {x,z,a,vx,vz}=P,list=grid.get(cell(x,z)),r=nearest(x,z,list?.r||[],a,P.level)
 if(!r&&P.level<1.6)r=nearest(x,z,list?.r||[],a,0)
 let sub=passageHere(x,z)?subway(D,x,z):null
 if(!sub||sub.dist>4)P.under=false
 else if(sub.depth<.37&&sub.dist<2.8)P.under=true
 if(P.under){
  let dir=sub.angle+(cos(a-sub.angle)<0?PI:0)
  r={...sub,a:dir,s:{id:-2,w:5.72,name:z< -600?'Grilltunneln':'Stationstunneln',limit:0}}
  if(sub.depth<.02&&sub.dist>2.3)P.under=false
 }
 if(r&&r.dist<r.s.w*.5+1.6)P.roadId=r.s.id
 else if(P.level<.4)P.roadId=-1
 P.level=deck(D,P.roadId,x,z)
 let Y=(u,v)=>roadHeight(D,P.roadId,u,v)
 road=r
 let track=r&&r.dist<=r.s.w*.5+.8
 let grass=track||parking(x,z)?0:r?clamp((r.dist-r.s.w*.5-.8)/3,0,1):1
 if(P.small===1&&x>1580&&x<2365&&z>360&&z<1070)grass*=.26
 let grade=(Y(x+cos(a)*3,z+sin(a)*3)-Y(x-cos(a)*3,z-sin(a)*3))/6
 let drag=(r?.s.dirt?.092:0)+grass*.38
 ;[a,vx,vz]=controls(P,keys,dt,grade,drag,grass)
 if(P.rig.hook){
  if(P.z< -1244&&(keys.KeyS||keys.ArrowDown))P.rig.secured=false
  let s=Math.hypot(vx,vz),k=Math.min(1,(vx*cos(a)+vz*sin(a)<0?4.7:23)/Math.max(.01,s))
  vx*=k;vz*=k
  if(Math.abs(x+133)<3.15&&z>=-1242.4&&vz>0&&sin(a)<-.75){vx=vz=0;P.yaw=0}
 }
 let speed=Math.hypot(vx,vz)
 suspension(P,dt,humps?D.bumps:null,Math.max(grass,r?.s.dirt?.48:0))
 P.day+=dt
 if(traffic){
  trafficTick+=dt
  if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.bumps:null);trafficTick=0}
 }
 x+=vx*dt;z+=vz*dt
 function repel(nx,nz,over,arm=0){x+=nx*over;z+=nz*over;let impact=vx*nx+vz*nz;if(impact<0){if(impact< -1.5)score.crash();hit(P,-impact,nx,nz,arm);vx-=nx*impact*1.3;vz-=nz*impact*1.3}}
 if(sub&&sub.depth>.12){
  for(let f of [-1.12,1.12,0]){
   let X=x+cos(a)*f,Z=z+sin(a)*f,p=subway(D,X,Z)
   if(p.depth<.08||p.dist<.001)continue
   let over=P.under?p.dist-1.84:3.72-p.dist
   if(over>0&&(P.under||p.depth>1&&openCut(p))){
    let m=(P.under?1:-1)/p.dist
    repel((p.x-X)*m,(p.z-Z)*m,over,f)
   }
  }
 }
 // Capsules against mapped rails. Height prevents collisions under bridges.
 for(let bar of list?.rail||[]){
  if(Math.abs(deck(D,bar.id,x,z)-P.level)>1.55)continue
  for(let f of [-1.23,1.23,0]){
   let dx=x+f*cos(a)-bar.x,dz=z+f*sin(a)-bar.z,t=clamp((dx*bar.u+dz*bar.v)/bar.l,0,1)
   dx-=bar.u*t;dz-=bar.v*t
   let d=Math.hypot(dx,dz),radius=.97*P.spec[10]+.105
   if(d<radius&&d>.0001)repel(dx/d,dz/d,radius-d,f)
  }
 }
 if(P.level>.65&&r&&r.dist>r.s.w*.5-.91&&r.dist<r.s.w*.5+2&&!D.junctions.some(([X,Z,g])=>Math.hypot(X-x,Z-z)<g)){
  let dx=r.x-x,dz=r.z-z,d=Math.hypot(dx,dz)
  if(d>r.s.w*.5-.91)repel(dx/d,dz/d,d-r.s.w*.5+.91)
 }
 for(let b of list?.b||[]){
 for(let i of [-1.23*P.spec[8],1.23*P.spec[8]]){
 let dx=x+i*cos(a)-b.x,dz=z+i*sin(a)-b.z,u=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
 let extra=.94*P.spec[10],du=b.w+extra-Math.abs(u),dv=b.d+extra-Math.abs(v)
 if(du>0&&dv>0){
 if(du<dv)repel(b.c*Math.sign(u),b.s*Math.sign(u),du,i);else repel(-b.s*Math.sign(v),b.c*Math.sign(v),dv,i)}}}
 const rack=P.rig
 if(!rack.hook&&Math.abs(P.level-(rack.level||0))<1.6&&Math.hypot(rack.x-x,rack.z-z)<7){
  for(let i of [-1.13,0,1.13])for(let f of [-1.85,0,1.72]){
   let dx=x+i*cos(a)-rack.x-f*cos(rack.a),dz=z+i*sin(a)-rack.z-f*sin(rack.a),d=Math.hypot(dx,dz)
   if(d>.001&&d<2.04)repel(dx/d,dz/d,2.04-d,i)
  }
 }
 if(P.loan&&Math.abs(P.level-P.loan.park.level)<1.55){
  let q=P.loan.park
  for(let i of [-1.23,0,1.23])for(let f of [-1.23,0,1.23]){
   let dx=x+i*cos(a)-q.x-f*cos(q.a),dz=z+i*sin(a)-q.z-f*sin(q.a),d=Math.hypot(dx,dz)
   if(d>.001&&d<1.88)repel(dx/d,dz/d,1.88-d,i)
  }
 }
 if(traffic)for(let o of cars){
  if(Math.abs(x-o.x)>6||Math.abs(z-o.z)>6||Math.abs(deck(D,trafficRoad(o),x,z)-P.level)>1.65)continue
  let c=cos(o.a),s=sin(o.a)
  for(let arm of [-1.22,0,1.22]){
   let dx=x+arm*cos(a)-o.x,dz=z+arm*sin(a)-o.z,b=clamp(dx*c+dz*s,-1.23,1.23)
   let nx=dx-b*c,nz=dz-b*s,d=Math.hypot(nx,nz)
   if(d>=1.87||d<.00001)continue
   score.crash();o.pass=null
   nx/=d;nz/=d
   x+=nx*(1.87-d);z+=nz*(1.87-d)
   let approach=(o.speed*c-vx)*nx+(o.speed*s-vz)*nz
   if(approach>0){
    let impulse=Math.min(24,approach*.86)
    vx+=nx*impulse;vz+=nz*impulse
    if(!o.cool){hit(P,approach,nx,nz,arm);o.cool=.36}
    o.speed=clamp(o.speed-(c*nx+s*nz)*impulse*.7,0,34)
   }
  }
 }
 Object.assign(P,{x,z,a,vx,vz})
 if(!tow()){
  if(speed>1.8){notify('Släpet tog i');score.crash()}
  Object.assign(P,{x:oldX,z:oldZ,a:oldA,vx:0,vz:0,yaw:0})
 }
 P.rig.level=deck(D,P.rig.id,P.rig.x,P.rig.z)
 flight(P,dt,Y)
 radarCheck(oldX,oldZ,dt)
 score.tick(P,traffic?cars:[],dt,track&&!P.airTime&&!r.s.dirt,D)
 if(P.bird>0){
  P.bird+=dt
  if(P.bird>1.17&&!P.flap){P.flap=true;P.shake=Math.max(P.shake,.75)}
  if(P.bird>2.75)P.bird=0
 }else if(P.day>=P.nextBird&&speed>15&&track&&P.level<.3){
  P.nextBird=P.day+96+Math.random()*65;P.flap=false;P.bird=.001
 }
 if(track&&!P.airTime&&!P.under&&P.level<.2&&r.dist<r.s.w*.35&&!r.s.bridge&&speed>2)save={x:r.x,z:r.z,a:r.a}
 if(Math.abs(x)>2990||z>2726||(z>2620&&(x<986||x>1190))||z< -4280){reset();notify('Kartans kant')}
 else if(!track&&z<2630&&!D.land.some(p=>inside(x,z,p))){
  P.splash=.001;P.entry=Y(x,z)+P.clearance;P.gas=P.slip=false;score.crash();notify('Plask!')
 }
}
let map=document.createElement('canvas');map.width=3000;map.height=3460
const ctx=map.getContext('2d')
ctx.scale(.5,.5);ctx.translate(3000,4290);ctx.fillStyle='#13516a';ctx.fillRect(-3000,-4290,6000,6920)
function path(p,c,w=0){ctx.beginPath();for(let [x,z] of p)ctx.lineTo(x,z);if(w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}}
for(let p of D.land)path(p,'#28463e')
const canopy=atob(D.cover)
ctx.fillStyle='#103a2d'
for(let n=0;n<103800;n++)if(canopy.charCodeAt(n>>3)&(1<<(n%8)))ctx.fillRect(-3000+n%300*20,-4290+Math.floor(n/300)*20,20,20)
for(let p of D.fields)path(p,'#365345')
for(let [p,k] of D.golf)path(p,['#41664e','#609353','#90c967','#13516a','#ead19f','#7ec667'][k])
for(let p of D.sand)path(p,'#f8d189')
path(D.pier,'#e7ede3',3)
for(let [x,z,X,Z] of D.marina.docks)path([[x,z],[X,Z]],'#f7e0b0',3)
for(let p of D.parks)path(p,'#838f8b')
for(let [x,z,w,d,a,type] of outlines){ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.fillStyle=type===1||type>=10?'#ffab54':'#597068';ctx.fillRect(-w/2,-d/2,w,d);ctx.restore()}
for(let p of D.rail)path(p,'#172728',6)
for(let [p,w,n,m,d] of D.roads)path(p,m?'#ffcd6a':d?'#809285':'#d7e5df',m?16:d?5:9)
for(let [p,lane] of D.cycles)path(p,'#5de9ed',lane?7:13)
function mapSymbol(c,x,z,kind,size){
 c.save();c.translate(x,z);c.scale(size,size)
 c.fillStyle='#0a1a29';c.beginPath();c.arc(0,0,1.12,0,2*PI);c.fill()
 c.fillStyle=kind?'#52e0fa':'#ffb144';c.beginPath();c.arc(0,0,.98,0,2*PI);c.fill()
 c.fillStyle='#0a1a29';c.fillRect(-.65,-.33,1.3,.81)
 if(kind){c.fillRect(-.45,-.58,.9,.42);c.fillStyle='#52e0fa';c.fillRect(-.33,-.43,.66,.23)}
 else{c.fillRect(-.34,-.53,.68,.26);c.fillStyle='#ffb144';c.beginPath();c.arc(0,.05,.31,0,2*PI);c.fill()}
 c.restore()
}
function pin(c,x,z,a){c.save();c.translate(x,z);c.rotate(a);c.beginPath();c.moveTo(20,0);c.lineTo(-14,-13);c.lineTo(-7,0);c.lineTo(-14,13);c.closePath();c.fillStyle='#d6ff36';c.strokeStyle='#122536';c.lineWidth=5;c.stroke();c.fill();c.restore()}
function routeInk(c,X,Z,wide){
 c.save();c.lineJoin='round';c.lineCap='round'
 for(let [i,path] of [D.lake.loop,D.lake.feeder,D.lake.varg].entries()){
  c.beginPath()
  for(let j=0;j<path.length;j++){
   let [x,z]=path[j];if(j)c.lineTo(X(x),Z(z));else c.moveTo(X(x),Z(z))
  }
  c.setLineDash([]);c.lineWidth=wide?8:7;c.strokeStyle='#073448';c.stroke()
  c.setLineDash(i?[6,8]:[]);c.lineWidth=wide?4.7:3.6;c.strokeStyle=i?'#fff1c6':'#57fff1';c.stroke()
 }
 c.restore()
}
// Overhead guide with north up. All geometry is in metres relative to the trailer.
function slipGuide(c){
 const r=P.rig,boat=P.craft==='Motorbåt'
 if(!r.hook||P.park||P.aerial||P.craft&&!boat||r.secured)return false
 if(boat?marinaDistance(r.x,r.z)>25:Math.abs(r.x+133)>10||Math.abs(r.z+1236.5)>33)return false
 const q=boat?approach():null
 const ready=boat?q.ready:launchReady()
 const dx=boat?P.x-r.x:r.x+133,dz=boat?P.z-r.z:r.z+1236.5
 const scale=Math.min(15,194/(Math.abs(dz)+6))
 const centerX=180,centerY=180-dz*scale*.5
 c.save();c.fillStyle='#0c2430';c.fillRect(0,0,360,360)
 c.translate(centerX,centerY);c.scale(scale,scale)
 function rect(x,z,w,d,color){c.fillStyle=color;c.fillRect(x-w/2,z-d/2,w,d)}
 rect(0,50,126,100,'#1a6274')
 rect(0,-24,8,48,'#465661')
 for(let k of [-1,1]){
  rect(k*3.2,-23,.14,46,'#ffecad')
  for(let n=0;n<3;n++)rect(3.55*k,2.5+4.9*n,.65,.65,k>0?'#62f9bf':'#ff785f')
 }
 if(boat){
  c.save();c.rotate(r.a+PI/2);rect(0,8,5.64,10,'#357e77')
  rect(0,0,2.3,6.5,'#9babae');c.restore()
 }else rect(0,0,3.72,4,'#47a790')
 c.strokeStyle='#c9f8df';c.lineWidth=.11;c.setLineDash([.48,.46])
 c.beginPath();c.moveTo(0,-45);c.lineTo(0,30);c.stroke()
 c.translate(dx,dz);c.rotate((boat?P.a:r.a)+PI/2)
 const color=ready?'#d6ff36':'#ffffff'
 c.beginPath();c.moveTo(0,-3.15);c.lineTo(1.09,-1.47);c.lineTo(1.09,2.66);c.lineTo(-1.09,2.66);c.lineTo(-1.09,-1.47);c.closePath();c.fillStyle=color;c.fill()
 rect(0,.15,1.6,2.36,'#204051')
 c.restore()
 const dist=boat?q.distance:Math.abs(dz)
 const label=ready?(boat?'VINSCHA':'SJÖSÄTT'):boat?'TILL SLÄPET':'TILL RAMPEN'
 c.save();c.textAlign='center';c.font='bold 23px Arial';c.fillStyle='#081e29';c.fillRect(0,273,360,87)
 c.fillStyle=ready?'#d6ff36':'#ffffff';c.fillText(label,180,300)
 c.font='bold 24px Arial';c.fillText(ready?'E':dist.toFixed(1).replace('.',',')+' m',180,331);c.restore()
 return true
}
function mini(){
 let c=$('mini').getContext('2d'),scale=P.craft?(P.z< -2760?2.16:1.04):.85
 if(slipGuide(c))return
 c.save();c.fillStyle='#133b48';c.fillRect(0,0,360,360);c.translate(180,180);c.rotate(-P.a-PI/2)
 let extent=131.75/scale
 c.drawImage(map,(P.x+3000)/2-extent,(P.z+4290)/2-extent,2*extent,2*extent,-263.5,-263.5,527,527)
 if(P.craft){
  if(marinaDistance(-84.75,-1239.9)<155){
   let u=(-84.75-P.x)*scale,v=(-1239.9-P.z)*scale
   c.save();c.translate(u,v);c.rotate(P.a+PI/2)
   c.fillStyle='#f9c149';c.fillRect(-12,-13,24,26);c.fillStyle='#123441';c.fillRect(-8,-9,16,10);c.fillRect(12,-5,4,13);c.fillRect(9,5,7,4)
   c.restore()
  }
  if(P.chart)routeInk(c,x=>(x-P.x)*scale,z=>(z-P.z)*scale,false)
  for(let [x,z,r]of D.lake.stones)if(Math.abs(P.x-x)*scale<182&&Math.abs(P.z-z)*scale<182){
   c.fillStyle='#ffe2a6';c.beginPath();c.arc((x-P.x)*scale,(z-P.z)*scale,Math.max(3,r*scale),0,PI*2);c.fill()
  }
 }else if(humps){c.fillStyle='#ffb12b';for(let [x,z] of D.bumps){c.beginPath();c.arc((x-P.x)*scale,(z-P.z)*scale,5,0,PI*2);c.fill()}}
 c.restore()
 for(let item of [trap,P.loan?.park,P.park||P.dock])if(item){
  let dx=item.x-P.x,dz=item.z-P.z,d=Math.hypot(dx,dz)
  if(item===trap&&(d>223||P.craft))continue
  let b=Math.atan2(dz,dx)-P.a-PI/2,r=clamp(scale*d,31,151)
  mapSymbol(c,180+r*cos(b),180+r*sin(b),item!==trap,17)
 }
 pin(c,180,180,-PI/2)}
let opts=[]
const groups=['Vägar','Företag','Platser','Sjö']
let activeGroup=-1
function filterStarts(kind){
 activeGroup=kind
 for(let [i,b] of opts.entries()){
  let shop=[1,7,8,11].includes(i)||i>=13&&i!==ridge&&i!==trapStart
  b.hidden=kind===3?!(i>=lakeside||i===extras+3||i===extras+4):kind!==-1&&(i===extras+2||i>=villas&&i<lakeside?0:i>extras&&i!==extras+3?2:i>=newPlaces+4?1:i>=places?2:Number(shop))!==kind
 }
 document.querySelectorAll('#groups button').forEach((b,j)=>b.classList.toggle('active',kind===j-1))
}
function pick(i){selected=i;opts.forEach((b,j)=>b.classList.toggle('active',i===j))
 $('desc').textContent=i>=lakeside&&i<customIndex?'Starta på vattenskoter. Följ den turkosa linjen runt Nyckelön eller gör en avstickare längs en streckad linje.':'Välj en startplats eller klicka på en väg på kartan.'
 let c=$('big').getContext('2d');c.drawImage(map,0,0,960,1060)
 let X=x=>(x+3000)*.16,Z=z=>(z+4290)*1060/6920
 if((i>=lakeside&&i<customIndex||i===extras+4||i===extras+3||P.craft)&&P.chart)routeInk(c,X,Z,true)
 c.fillStyle='#fff';c.font='34px UI';c.shadowColor='#14262c';c.shadowBlur=6
 for(let [n,x,z] of [['NYCKELÖN',-1440,-2120],['SÖDRA KVICKSUND',-760,1170],['Mälaren',1390,-1400],['Tumbo',1260,2280]])c.fillText(n,X(x),Z(z))
 for(let [j,[name,x,z]] of starts.entries()){if(activeGroup===3&&opts[j]?.hidden)continue;c.beginPath();c.arc(X(x),Z(z),i===j?19:8,0,PI*2);c.fillStyle=i===j?'#d6ff36':'white';c.fill()}
 if(humps){c.fillStyle='#ffb12b';for(let [x,z] of D.bumps){c.beginPath();c.arc(X(x),Z(z),5,0,PI*2);c.fill()}}
 c.shadowBlur=0
 mapSymbol(c,X(trap.x),Z(trap.z),false,21)
 if(P.loan)mapSymbol(c,X(P.loan.park.x),Z(P.loan.park.z),true,20)
 if(P.park||P.dock){let q=P.park||P.dock;mapSymbol(c,X(q.x),Z(q.z),true,20)}
 pin(c,X(P.x),Z(P.z),P.a)
 let [n,x,z]=starts[i];c.font='bold 27px UI';let w=c.measureText(n).width+25,u=clamp(X(x)-w/2,4,955-w),v=Z(z)>75?Z(z)-65:Z(z)+20;c.fillStyle='#122536';c.fillRect(u,v,w,41);c.fillStyle='white';c.fillText(n,u+12,v+30)}
let tabs=document.createElement('div');tabs.id='groups';$('go').before(tabs)
;['Alla',...groups].forEach((name,j)=>{
 let b=document.createElement('button');b.textContent=name;tabs.appendChild(b)
 b.onclick=()=>{filterStarts(j-1);if(j===4){pick(lakeside);document.querySelector('aside').scrollTop=0}else if(!opts[selected]||opts[selected].hidden)pick(opts.findIndex(o=>!o.hidden))}
})
starts.forEach(([n],i)=>{let b=document.createElement('button');b.textContent=n;$('go').before(b);opts.push(b);b.onclick=()=>pick(i)})
filterStarts(-1)
$('big').onclick=e=>{let b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*6000-3000,z=(e.clientY-b.top)/b.height*6920-4290,r=nearest(x,z);starts[customIndex]=[r.s.name||'Egen startplats',r.x,r.z,r.a];pick(customIndex)}
function option(id,enabled,label){
 let b=$(id);b.setAttribute('aria-pressed',String(enabled));b.textContent=label+(enabled?' på':' av')
}
function settings(){
 option('traffic',traffic,'Trafik');option('humps',humps,'Spelgupp')
 P.traffic=traffic;P.humps=humps
}
$('traffic').onclick=()=>{traffic=!traffic;settings()}
$('humps').onclick=()=>{humps=!humps;settings()}
settings()
function show(src=false){P.dragging=false;keys={};$('overlay').hidden=false;$('big').hidden=document.querySelector('aside').hidden=src;$('src').hidden=!src;if(!src)pick(selected)}
$('info').onclick=()=>show(true);$('close').onclick=()=>$('overlay').hidden=true
$('choose').onclick=$('mapbtn').onclick=$('mini').onclick=()=>show()
$('reset').onclick=reset
function menu(on){
 if(P.garage)$('done').click();home=on;keys={};$('home').hidden=!on;for(let n of ['hud','mapbtn','camera','reset','pause'])$(n).hidden=on
 $('overlay').hidden=true;P.warp=true;clock=0
 $('air').hidden=on
 if(on){P.dragging=false;P.aerial=null;P.orbit=P.look=0}
 if(on)$('ready').textContent='Fortsätt'}
$('start').onclick=()=>menu(false)
$('pause').onclick=()=>menu(true)
$('go').onclick=()=>{warp(...starts[selected].slice(1));if(selected===extras+5||selected===extras+6)ride(selected-extras-4);menu(false)}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('mute').onclick=()=>{
 if(!sound){let ac=new AudioContext(),osc=ac.createOscillator(),gain=ac.createGain(),low=ac.createBiquadFilter();osc.type='sawtooth';low.frequency.value=265;gain.gain.value=0;osc.connect(low).connect(gain).connect(ac.destination);osc.start();let wind=ac.createGain(),filter=ac.createBiquadFilter(),noise=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),arr=buf.getChannelData(0)
 for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
 noise.buffer=buf;noise.loop=true;wind.gain.value=0;filter.type='lowpass';noise.connect(filter).connect(wind).connect(ac.destination);noise.start()
 sound={ac,osc,gain,low,wind,filter}}
 playing=!playing;sound.ac.resume();$('mute').classList.toggle('on',playing)}
function audio(s=0){if(!sound)return;if(P.park){sound.gain.gain.value=sound.wind.gain.value=0;return}let {ac,osc,gain,low}=sound
 let gas=keys.KeyW||keys.ArrowUp,rev=(s%13)*5+(gas?22:0)+(P.slip?40:0)
 osc.frequency.setTargetAtTime(38+rev,ac.currentTime,.075);low.frequency.value=180+rev*3
 sound.filter.frequency.setTargetAtTime(P.slip?3600:420+s*34,ac.currentTime,.12)
 sound.wind.gain.setTargetAtTime(playing&&!home&&$('overlay').hidden?Math.min(.18,(s/44)**2*.14+(P.slip?.083:0)):0,ac.currentTime,.12)
 gain.gain.setTargetAtTime(playing&&$('overlay').hidden?(gas?.105:.055):0,ac.currentTime,.05)}
function cameraMode(){
 if(P.craft){far=far?0:1;P.aerial=null;P.look=P.orbit=0;return}
 if(P.small&&!P.park&&!P.loan){far=far?0:1;P.aerial=null;P.look=P.orbit=0;return}
 if(P.park){P.eye=!P.eye;P.aerial=null;P.look=0;P.dragging=false;notify(P.eye?'Förstaperson':'Följkamera');return}
 P.dragging=false;P.aerial=null;far=(far+1)%3;P.warp=true;P.orbit=P.look=0;notify(['Följkamera','Översikt','Förarplats'][far])}
$('camera').onclick=cameraMode
$('air').onclick=()=>{if(!home&&!P.splash)aerial()}
viewZoom()
function viewZoom(){
 $('view').addEventListener('wheel',e=>{
  if(!P.aerial||home||!$('overlay').hidden)return
  e.preventDefault();P.zoom=Math.max(.31,Math.min(1.38,(P.zoom||1)*Math.exp(e.deltaY*.0011)))
 },{passive:false})
}
let view=$('view'),anchor
view.onpointerdown=e=>{
 if(P.golf)return
 if(home||e.button!==0||P.splash)return
 view.setPointerCapture(e.pointerId);P.dragging=true;anchor=[e.clientX,e.clientY,P.orbit,P.look]
}
view.onpointermove=e=>{
 if(!P.dragging||!view.hasPointerCapture(e.pointerId))return
 if(P.park&&!P.aerial){
  P.a+=(e.clientX-anchor[0])*.005
  P.look=clamp(P.look+(e.clientY-anchor[1])*.003,-.44,.44)
  anchor[0]=e.clientX;anchor[1]=e.clientY
  return
 }
 if(!P.aerial&&far===2){
  // Incremental travel lets the player reverse immediately at a yaw or pitch stop.
  const scale=3.1/Math.max(520,Math.min(1060,innerHeight))
  P.orbit=clamp(P.orbit+(e.clientX-anchor[0])*scale,-1.47,1.47)
  P.look=clamp(P.look+(e.clientY-anchor[1])*scale*.65,-.33,.49)
  anchor[0]=e.clientX;anchor[1]=e.clientY
  return
 }
 P.orbit=anchor[2]-(e.clientX-anchor[0])*.008
 P.look=clamp(anchor[3]+(e.clientY-anchor[1])*.005,-.32,.93)

}
view.onpointercancel=view.onlostpointercapture=()=>{P.dragging=false;P.orbit=Math.atan2(sin(P.orbit),cos(P.orbit))}
const fabrics=[['Benvit','#e3dfd1'],['Grafit','#34383c'],['Sand','#b39b7a'],['Denim','#406180'],['Oliv','#535f40'],['Vinröd','#893b40'],['Marinblå','#203047'],['Svart','#17191c']]
const fields=['jumper','jeans','trainers','cap']
let look=[0,1,0,8]
try{let v=JSON.parse(localStorage.getItem('kvd.look'));if(Array.isArray(v)&&v.length===4&&v.every((n,i)=>Number.isInteger(n)&&n>=0&&n<(i===3?9:8)))look=v}catch{}
function fit(){
 P.style=fields.map(k=>fabrics[$(k).selectedIndex]?.[1]||null)
}
for(let [i,k]of fields.entries()){
 $(k).innerHTML=fabrics.map(([n])=>'<option>'+n+'</option>').join('')+(i===3?'<option>Utan keps</option>':'')
 $(k).selectedIndex=look[i];$(k).onchange=fit
}
fit()
function dress(open,saveLook=false){
 if(saveLook){
  look=fields.map(k=>$(k).selectedIndex)
  try{localStorage.setItem('kvd.look',JSON.stringify(look))}catch{}
 }
 keys={};P.dragging=false;P.shop=open;P.turntable=-.16
 $('boutique').hidden=!open;$('hud').classList.toggle('shopOn',open)
 fields.forEach((k,i)=>$(k).selectedIndex=look[i]);fit()
 if(!open)notify(saveLook?'Ny stil sparad':'Tillbaka utanför Navet')
}
$('outfitOK').onclick=()=>dress(false,true)
$('outfitExit').onclick=()=>dress(false)
$('rotateLook').onclick=()=>P.turntable+=Math.PI/2

$('use').onclick=interact
const openGarage=$('garageBtn').onclick
$('garageBtn').onclick=()=>{originalCar();leaveRide();openGarage()}
$('takeCart').onclick=()=>{
 const where=P.craft||P.splash||P.under||P.airTime?starts[1].slice(1):P.park?[P.park.x,P.park.z,P.park.a]:[P.x,P.z,P.a]
 $('done').click();warp(...where);ride(1);menu(false)
}
window.onkeydown=e=>{
 if(P.golf)return golfUI.key(e,true)
 if(P.shop){
  if(e.code==='Escape')dress(false)
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON')dress(false,true)
  return
 }
 if(P.garage){if(e.target?.id==='takeCart'&&['Enter','Space'].includes(e.code))return;if(e.code==='Escape'||e.code==='Enter')$('done').click();return}
 let k=e.code;if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(k))e.preventDefault()
 if(e.repeat){
  if(!home&&$('overlay').hidden&&['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k))keys[k]=true
  return
 }
 if(k==='Escape'){if(!$('overlay').hidden)$('close').click();else if(!home)menu(true);return}
 if(k==='KeyT'){$('traffic').click();notify($('traffic').textContent);return}
 if(k==='KeyG'){$('humps').click();notify($('humps').textContent);return}
 if(k==='KeyM'){if($('overlay').hidden)show();else $('close').click();return}
 if(!$('overlay').hidden){if(k==='Enter'&&$('src').hidden)$('go').click();return}
 if(home&&['Enter','KeyW','ArrowUp','Space'].includes(k))menu(false)
 if(!home&&k==='KeyE')interact()
 if(!home&&k==='KeyF')door()
 if(!home&&k==='KeyJ'&&trap.time>0)retryTrap()
 if(!home&&k==='KeyR')reset()
 if(k==='KeyN'&&!home&&P.craft){toggleRoute();return}
 if(k==='KeyV'&&!home&&!P.splash)aerial()
 if(k==='KeyC'&&!home)cameraMode()
 keys[k]=true}
window.onkeyup=e=>{if(P.golf)return golfUI.key(e,false);if(!e.repeat)keys[e.code]=false}
window.onblur=()=>{if(P.golf)return golfUI.blur();if(P.shop)return;keys={};P.dragging=false;if(!home&&$('overlay').hidden)menu(true);if(sound)sound.gain.gain.value=0}
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true;b.classList.add('active')}
 b.onlostpointercapture=()=>{keys[b.dataset.key]=false;b.classList.remove('active')};b.oncontextmenu=e=>e.preventDefault()}
warp(...starts[0].slice(1))
function topDown(P,menu){
 const cv=$('view');cv.width=innerWidth;cv.height=innerHeight;let c=cv.getContext('2d')
 if(P.golf){
  const g=P.golf,[x,z]=g.ball
  c.translate(cv.width/2,cv.height*.63);c.rotate(-g.aim-PI/2);let scale=innerHeight/Math.max(28,g.dist*2.7);c.scale(scale,scale);c.translate(-x,-z)
  c.drawImage(map,-3000,-4290,6000,6920)
  for(let [p,color] of [[g.hole.pin,'#ff4328'],[g.end,'#deff32'],[g.ball,'white']]){
   c.beginPath();c.arc(...p,7/scale,0,2*PI);c.fillStyle=color;c.fill()
  }
  return
 }
 c.fillStyle='#13516a';c.fillRect(0,0,cv.width,cv.height);c.translate(cv.width*(menu?.7:.5),cv.height*.65);c.rotate(-P.a-PI/2);c.scale(4,4);c.translate(-P.x,-P.z);c.drawImage(map,-3000,-4290,6000,6920)
 c.translate(P.x,P.z);c.rotate(P.a);c.fillStyle='#ed3c22';c.fillRect(-6,-3,12,6);c.fillStyle='#1b2b34';c.fillRect(-2,-2.6,5,5.2)}
let draw
try{draw=world($('view'),D)}catch(e){console.error(e);let replacement=document.createElement('canvas');$('view').replaceWith(replacement);replacement.id='view';draw=topDown;$('eyebrow').textContent='2D-läge · WebGL saknas'}
$('ready').textContent='Kör nu';$('start').disabled=false
const doorButton=$('door'),radarUI=$('radar')
doorButton.onclick=door
function retryTrap(){
 if(home||P.park||!$('overlay').hidden)return
 warp(...starts[trapStart].slice(1));keys={};clock=0;notify('Fartkamera · Norrut')
}
$('retry').onclick=retryTrap
function toggleRoute(){
 P.chart=!P.chart;notify(P.chart?'Sjörutt på':'Sjörutt av')
}
$('chart').onclick=toggleRoute
function updateMode(speed){
 $('chart').hidden=!P.craft||!!P.aerial
 $('chart').setAttribute('aria-pressed',String(P.chart))
 $('chart').textContent='N · Sjörutt '+(P.chart?'på':'av')
 let onFoot=!!P.park
 let label=action()
 $('use').hidden=!label;$('use').textContent=label?'E · '+label:''
 $('hud').classList.toggle('onSea',!!P.craft)
 const hint=P.small&&!P.park&&!P.loan?P.spec[0]:P.loan&&!P.park&&!P.craft?P.spec[0]+'  /  Lånebil':P.craft?seaGuide():P.rig.hook&&!P.park?(P.rig.secured?(P.z> -1245?'Båt säkrad · Kör upp med W':'Båtsläp · Båten säkrad'):launchReady()?'Rätt läge · E för att sjösätta':marinaDistance(-133,-1256)<26?(P.z> -1243?'Räta upp släpet mellan linjerna':'Håll S · Backa mot vattnet'):'Båtsläp · Båt-Sams ramp'):P.x<92.7&&marinaDistance(90,-56)<9?'Kyrkan · Bakom Navet':!P.park&&marinaDistance(101,-57)<10?'Navet · Kliv ur med F':P.park&&marinaDistance(101,-57)<15?'Navet · Gå till den gröna entrén':''
 $('activity').hidden=!hint||!!P.aerial;$('activity').textContent=hint
 $('hud').classList.toggle('walking',onFoot)
 doorButton.hidden=!!P.craft||!!P.aerial||!!P.splash||!onFoot&&(speed>.85||P.airTime>0)
 const close=nearDoor()
 $('doorLabel').textContent=onFoot?close?'Sätt dig':P.small&&!P.loan?'Tillbaka':'Till bilen':P.small&&!P.loan?'Kliv av':'Kliv ur'
 doorButton.onclick=onFoot&&!close?returnToCar:door
 $('doorKey').textContent=onFoot&&!close?'R':'F'
 $('footDist').textContent=onFoot?(P.small&&!P.loan?P.spec[0]:'Bilen')+' · '+Math.round(parkedDistance())+' m':''
 $('hint').textContent=P.craft?'WASD · Skift Lågfart · Mellanslag Bromsa · C Kamera · R '+(P.waterStart?'Börja om':'Till bilen'):onFoot?'W / S Gå · A / D Vänd · Skift Spring · C Kamera · R Till bilen':'WASD · Mellanslag Sladd · F Kliv ur · C Kamera · V Fågelvy · M Karta · R Återställ'
 if($('run').textContent!==(onFoot?'Spring':'Sladd')){
  $('run').textContent=onFoot?'Spring':'Sladd'
  $('forward').textContent=onFoot?'Gå':'Gas';$('reverse').textContent=onFoot?'Backa':'Broms'
 }
 let remain=-radarPosition(P.x,P.z),result=trap.time>0
 let near=remain>=-6&&remain<315&&P.roadId===9&&cos(P.a-trap.a)>.4
 radarUI.hidden=onFoot||!!P.aerial||!!P.splash||!result&&!near
 $('flash').style.opacity=trap.time>5.28?Math.max(0,(trap.time-5.28)*1.48):0
 if(radarUI.hidden)return
 radarUI.classList.toggle('record',result&&trap.record)
 $('radarTitle').textContent=result?trap.record?'Nytt rekord':'Uppmätt fart':'Fartkamera · 56'
 $('radarValue').textContent=result?trap.speed+' km/h':Math.max(0,Math.round(remain))+' m'
 $('radarBest').textContent=trap.best?'Rekord '+trap.best+' km/h':'Inget rekord än'
 $('retry').hidden=!result
}

const golfUI=golfControls(D,H,$,P,()=>{
 golfUI.blur();P.golf=null;keys={};P.warp=true;clock=0
 $('golf').hidden=true;document.body.classList.remove('golfing')
})
function openGolf(){
 keys={};P.dragging=false;message=0
 if(sound)sound.gain.gain.value=sound.wind.gain.value=0
 document.body.classList.add('golfing');$('golf').hidden=false
 golfUI.start()
}
let lastMenu=0,t0=performance.now()
function loop(t){
 let dt=Math.min(.32,(t-t0)*.001);t0=t
 if(P.golf){
  golfUI.update(dt);draw(P,false,dt,far);golfUI.paint();P.warp=false
  requestAnimationFrame(loop);return
 }
 if($('overlay').hidden){
 if(!home){clock+=dt
 for(let rem=dt;rem>0;rem-=.009)update(Math.min(.009,rem))
 let speed=Math.hypot(P.vx,P.vz)
 updateMode(speed)
 const limit=road&&road.dist<=road.s.w/2+1.6?road.s.limit:0
 let s=score.s
 $('sum').textContent=s.total.toLocaleString('sv-SE')+' P';$('best').textContent='REKORD  '+s.best.toLocaleString('sv-SE')
 $('chain').hidden=!s.raw&&s.toast<=0
 $('combo').textContent=s.raw?s.raw+' × '+Number(s.mult.toFixed(2)).toLocaleString('sv-SE'):''
 $('event').textContent=s.tag
 $('chain').style.setProperty('--pct',Math.max(0,s.time/3.3*100)+'%')
 $('hud').classList.toggle('skyview',!!P.aerial)
 $('air').classList.toggle('on',!!P.aerial)
 $('hud').classList.toggle('cabin',far===2&&!P.splash&&!P.aerial)
 $('limit').textContent=limit||'–'
 $('limit').classList.toggle('over',!!limit&&Math.round(speed*3.6)>limit)
 $('limit').title=limit?'Hastighetsgräns '+limit+' km/h':'Uppgift saknas'
 $('num').textContent=Math.round(speed*3.6);$('bar').style.setProperty('--s',Math.min(100,speed*2.15)+'%')
 let place,nearestPlace=Infinity
 for(let [i,p]of starts.slice(places,extras+5).entries()){
  const d=marinaDistance(p[1],p[2])
  if(d<nearestPlace&&d<[37,53,64,31,34,32,12,45,19,65,56,5,7,8,7,15,12][i]){nearestPlace=d;place=p}
 }
 $('loc').textContent=P.craft||P.under?(P.craft|| (P.z< -600?'Grilltunneln':'Stationstunneln')):place?.[0]||(limit&&road?.s.name)|| (parking(P.x,P.z)?(P.z< -1300?(P.z< -1385?'Båt-Sam':'OKQ8'):P.x>1580&&P.z>580&&P.z<690?'Kvicksund Golf':Math.abs(P.x-60)<55?(P.z< -95?'ICA Nära':'Gym 1337'):'Parkering'):P.z< -340?'Nyckelön':'Södra Kvicksund')
 let grade=Math.round((P.grade||0)*100)
 $('grade').textContent=Math.round(H(P.x,P.z)+P.level+(P.clearance||0))+' m över sjön   ·   '+(grade>0?'+':'')+grade+' %'
 $('drive').classList.toggle('on',!!P.gas)
 $('hint').style.opacity=clock<8?1:0
 message-=dt;if(message<0)$('note').textContent=P.airTime>.13?'LUFT  '+P.airTime.toFixed(1).replace('.',',')+' s':P.slip?'SLADD  '+Math.round(Math.abs(Math.atan2(-P.vx*sin(P.a)+P.vz*cos(P.a),Math.abs(P.vx*cos(P.a)+P.vz*sin(P.a))))*180/PI)+'°':''
 mini()}
 if(!home||t-lastMenu>67||P.warp){draw(P,home,dt,far);lastMenu=t}P.warp=false}
 audio(Math.hypot(P.vx,P.vz));requestAnimationFrame(loop)}
requestAnimationFrame(loop)
