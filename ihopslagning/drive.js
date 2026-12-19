// Planar chassis with separate lateral tire forces at the two axles.
// All distances in metres, seconds, m/s and radians.
export function spring(q,k,target,frequency,damping,dt){
 let v=k+'Rate'
 q[v]=((q[v]||0)+(target-q[k])*frequency*frequency*dt)*Math.exp(-2*damping*frequency*dt)
 q[k]+=q[v]*dt
}
export function controls(P,keys,dt,grade,drag,grass){
 let {a,vx,vz}=P,c=Math.cos(a),s=Math.sin(a),f=c*vx+s*vz,lateral=-s*vx+c*vz
 const speed=Math.hypot(f,lateral),gas=keys.KeyW||keys.ArrowUp,brake=keys.KeyS||keys.ArrowDown,hand=keys.Space
 const turn=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 P.gas=!!gas;P.grade=grade;P.stop=!!(hand||brake)
 let [, ,power,top,grip,rough,turnRate,roll]=P.spec||[0,0,10.7,175,1,1,1,1]
 if(P.airTime>0){
  // Free flight keeps the momentum at takeoff. Steering still turns the front wheels.
  spring(P,'steer',turn,14,.87,dt)
  P.wheel=P.steer*turnRate*(.075+.49/(1+.012*speed*speed))
  P.yaw*=Math.exp(-dt*.68)
  P.slip=false;P.distance+=speed*dt;P.shake*=Math.exp(-dt*6.4)
  spring(P,'lean',0,6,.64,dt);spring(P,'dive',0,6,.64,dt)
  return [a+P.yaw*dt,vx,vz]
 }
 let engine=brake?(f>0?-17:-6.5):gas?(f<0?15:power*(keys.ShiftLeft?1.18:1)):-Math.sign(f)*Math.min(2.15,Math.abs(f)/dt)
 let acc=engine-f*(.036+((power/(top/3.6)-.036)/(top/3.6))*speed+drag*rough+(hand?.43:0))
 if(Math.abs(f)>.7||brake||gas)acc-=9.81*grade
 f=Math.max(-11,Math.min(top/3.6,f+acc*dt))
 const abs=Math.abs(f),slow=Math.max(0,1-abs/6)
 spring(P,'steer',turn,turn?14:19,.87,dt)
 const delta=P.steer*turnRate*(.075+.49/(1+.012*speed*speed))
 P.wheel=delta
 P.grip=hand&&speed>3?Math.min(1,P.grip+dt*9):Math.max(0,P.grip-dt*1.12)
 const slide=P.grip,off=grip*Math.max(.47,1-grass*.43*rough)
 if(P.model===6&&gas&&!brake&&!hand&&f>0){
  const pull=Math.min(.52,Math.abs(lateral)/(abs+1)*.92+grass*.22)
  lateral+=(f*Math.sin(delta)-lateral)*pull*dt*1.72
 }
 const frontSlip=lateral+P.yaw*1.44-f*Math.tan(delta)
 const rearSlip=lateral-P.yaw*1.46
 const front=off*8.9*Math.tanh(-frontSlip*.86)
 const rear=off*(P.model===4?.76:P.model===7?.82:P.model===6?1.09:1)*(9.6-7.5*slide)*Math.tanh(-rearSlip*(.87-.54*slide))
 let torque=(front*1.44-rear*1.46)/1.82-P.yaw*(.96+slide*.8)
 // Recovery torque pulls the nose toward the velocity vector as grip returns.
 torque+=Math.sign(f)*Math.atan2(lateral,abs+1)*6.8*(1-.83*slide)
 P.yaw+=torque*dt
 P.yaw+=(f*Math.tan(delta)/2.9-P.yaw)*(1-Math.exp(-dt*slow*17))
 P.yaw=Math.max(-2.2,Math.min(2.2,P.yaw))
 const da=P.yaw*dt,sideAcc=front+rear
 a+=da
 lateral+=sideAcc*dt
 let u=f*Math.cos(da)+lateral*Math.sin(da),v=(lateral*Math.cos(da)-f*Math.sin(da))*Math.exp(-dt*(.31+slow*4.5+grass*rough*2.7))
 P.slip=speed>4&&(Math.abs(v)>3.15||slide>.56)
 P.slide=Math.atan2(Math.abs(v),Math.abs(u)+.1)
 spring(P,'lean',Math.max(-.057,Math.min(.057,roll*sideAcc*.00345)),10,.53,dt)
 spring(P,'dive',Math.max(-.082,Math.min(.065,acc*.0043)),12,.57,dt)
 P.shake*=Math.exp(-dt*6.4)
 P.distance+=dt*speed
 return [a,u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)]
}
export function suspension(P,dt,bumps,grass){
 const c=Math.cos(P.a),s=Math.sin(P.a)
 let front=0,back=0
 if(bumps&&!P.airTime)for(let [x,z,a,w] of bumps){
  let dx=P.x-x,dz=P.z-z
  if(Math.abs(dx)>9||Math.abs(dz)>9)continue
  let ca=Math.cos(a),sa=Math.sin(a)
  for(let f of [-1.46,1.44])for(let right of [-.9,.9]){
   let u=dx+c*f-s*right,v=dz+s*f+c*right,along=u*ca+v*sa
   if(Math.abs(along)>1.85||Math.abs(v*ca-u*sa)>w*.49)continue
   let y=.0375*(1+Math.cos(Math.PI*along/1.85))
   if(f>0)front+=y;else back+=y
  }
 }
 let pace=Math.min(1,Math.hypot(P.vx,P.vz)/25),dist=P.distance
 let texture=(.004+grass*.05)*(Math.sin(dist*.82)+Math.sin(dist*1.57)*.57)*pace
 let lift=(front+back)*.5
 if(lift>.005&&P.lift<.005)P.shake=Math.max(P.shake,pace*.68)
 P.lift=lift;P.front=front;P.back=back
 spring(P,'heave',P.airTime?.046:lift*1.28+texture,P.model===7?14:P.model===6?21:18,P.recover?.54:.39,dt)
 spring(P,'bumpPitch',(front-back)*.48+texture*.16,15,.36,dt)
}
export function hit(P,force,nx,nz,arm=0){
 if(force<1.6)return
 let side=-Math.sin(P.a)*nx+Math.cos(P.a)*nz
 P.shake=Math.min(1,force/11)
 P.yaw+=Math.max(-1.6,Math.min(1.6,side*arm*force*.083))
 P.leanRate-=side*Math.min(1.5,force*.095)
 P.diveRate+=Math.cos(P.a-Math.atan2(nz,nx))*Math.min(1.25,force*.086)
 P.heaveRate+=Math.min(1.45,force*.087)
}
// Length-parametrised traffic. Speeds are taken from the matched road segments.
export function fleet(D){
 let cars=[]
 for(let [index,path] of D.routes.entries()){
  let length=0,way=[]
  for(let i=1;i<path.length;i++){
   let [x,z,limit,offset]=path[i-1],[X,Z]=path[i],l=Math.hypot(X-x,Z-z)
   if(!l)continue
   way.push({x,z,limit,offset,s:length,l,c:(X-x)/l,d:(Z-z)/l})
   length+=l
  }
  function at(dist){
   let lo=0,hi=way.length
   while(hi-lo>1){let k=(lo+hi)>>1;if(way[k].s>dist)hi=k;else lo=k}
   let q=way[lo],t=dist-q.s
   return [q.x+t*q.c,q.z+t*q.d,q]
  }
  function place(o){
   let [x,z,q]=at(o.t),[X,Z,next]=at(o.t+3.4),[u,v,prev]=at(o.t-3.4)
   let a=Math.atan2(Z-v,X-u),offset=(q.offset*2+next.offset+prev.offset)/4
   o.x=(x*4+X+u)/6-Math.sin(a)*offset;o.z=(z*4+Z+v)/6+Math.cos(a)*offset;o.a=a
   let [fx,fz,look]=at(o.t+14)
   let bend=Math.abs(Math.sin(Math.atan2(fz-Z,fx-X)-a))
   o.target=Math.min(q.limit,look.limit,76/(1+bend*3.2))*o.ratio/3.6
  }
  let n=Math.max(1,Math.round(length/(index<2?570:610)))
  let origin=0
  if(index<2)origin=way.reduce((a,b)=>Math.hypot(a.x,a.z+220)<Math.hypot(b.x,b.z+220)?a:b).s
  for(let i=0;i<n;i++){
   let o={index,t:(origin+(index===0?length-102:index===1?184:100+index*17)+i*length/n)%length,length,place,ratio:.79+(cars.length%5)*.041,cool:0}
   place(o);o.speed=o.target;cars.push(o)
  }
 }
 return cars
}
export function advanceTraffic(cars,P,dt,bumps){
 for(let o of cars){
  let dx=P.x-o.x,dz=P.z-o.z,c=Math.cos(o.a),s=Math.sin(o.a),ahead=dx*c+dz*s,across=dz*c-dx*s
  let wanted=o.target
  if(P.park&&Math.abs(across)<3.9&&ahead> -2.6&&ahead<16)wanted=Math.min(wanted,Math.max(0,(ahead-3.45)*.43))
  if(P.loan){
   let q=P.loan.park,x=q.x-o.x,z=q.z-o.z,f=x*c+z*s
   if(Math.abs(z*c-x*s)<1.88&&f>0&&f<41)wanted=Math.min(wanted,Math.max(0,(f-5)*.74))
  }
  if(P.park){
   let u=P.park.x-o.x,v=P.park.z-o.z,f=u*c+v*s
   if(Math.abs(v*c-u*s)<1.95&&f>0&&f<41)wanted=Math.min(wanted,Math.max(0,(f-5)*.73))
   if(Math.abs(across)<1.55&&ahead>0&&ahead<4.4||Math.abs(v*c-u*s)<1.95&&f>0&&f<5)o.speed=0
  }
  if(Math.abs(across)<1.86&&ahead>0&&ahead<38)wanted=Math.min(wanted,Math.max(0,(ahead-5)*.7))
  for(let b of cars)if(b!==o&&b.index===o.index&&b.t>o.t&&b.t-o.t<32)wanted=Math.min(wanted,Math.max(0,(b.t-o.t-6)*.8))
  if(bumps&&o.index>=4)for(let [x,z] of bumps)if(Math.abs(x-o.x)<13&&Math.abs(z-o.z)<13)wanted=Math.min(wanted,4.6)
  o.braking=wanted<o.speed-1
  o.speed+=Math.min(2.6*dt,Math.max(-7*dt,wanted-o.speed));o.t+=dt*o.speed
  if(o.t>o.length){o.t=0;o.cool=0}
  o.place(o)
  o.cool=Math.max(0,o.cool-dt)
 }
}

// The tyres can push up on the car, never pull it down over a crest.
// Estimate the approach tangent over roughly one wheelbase, independent of frame rate.
export function flight(P,dt,ground){
 const {x,z,vx,vz}=P,speed=Math.hypot(vx,vz),y=ground(x,z)
 P.landed=0
 P.recover=Math.max(0,(P.recover||0)-dt)
 if(P.under||P.splash){
  P.clearance=P.airTime=P.vertical=0;P.altitude=y
  return
 }
 const c=vx/(speed||1),s=vz/(speed||1),along=d=>ground(x+d*c,z+d*s)
 if(!P.airTime){
  P.clearance=0;P.altitude=y
  if(speed<12||P.recover>0)return
  const step=Math.max(.0001,speed*dt),prev=along(-step),approach=(prev-along(-step-2.8))/2.8,exit=(y-prev)/step
  const excess=Math.min(6.7,speed*approach)-speed*exit
  if(approach<.008||excess<.87+10/speed||approach>.48||exit<-.55)return
  P.altitude=prev;P.vertical=Math.min(6.7,speed*approach)
  P.launchPitch=Math.atan(approach)*(vx*Math.cos(P.a)+vz*Math.sin(P.a))/speed
  P.peak=0;P.airTime=0
 }
 P.altitude+=P.vertical*dt-4.905*dt*dt
 P.vertical-=9.81*dt
 P.clearance=Math.max(0,P.altitude-y)
 if(P.clearance>0){
  P.airTime+=dt
  P.peak=Math.max(P.peak,P.clearance)
  P.slip=false
 }else{
  const impact=Math.max(0,speed*(y-along(-1.6))/1.6-P.vertical)
  if(P.airTime>.075&&P.peak>.025){
   P.landed=P.airTime
   P.heaveRate-=Math.min(3.1,impact*.48)
   P.diveRate-=Math.min(.78,impact*.102)
   P.shake=Math.max(P.shake,Math.min(.83,impact*.068))
  }
  P.airTime=P.vertical=0;P.altitude=y;P.recover=.18
 }
}
