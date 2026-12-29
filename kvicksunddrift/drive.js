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
 P.burnout=false;P.gas=!!gas;P.grade=grade;P.stop=!!(hand||brake)
 let [, ,power,top,grip,rough,turnRate,roll]=P.spec||[0,0,10.7,175,1,1,1,1]
 if(P.dmg){let d=P.dmg,tot=Math.min(1,(d.front+d.rear+d.left+d.right)/2.2);power*=1-.42*tot-.22*d.front;top*=1-.33*tot;grip*=1-.2*tot}
 grip*=globalThis.KVVADER?.grip(speed)??1   // Kevin 1.11: regn, snö och vattenplaning (vader.js)
 if(P.airTime>0){
  // Free flight keeps the momentum at takeoff. Steering still turns the front wheels.
  spring(P,'steer',turn,14,.87,dt)
  P.wheel=P.steer*turnRate*(.075+.49/(1+.012*speed*speed))
  P.yaw*=Math.exp(-dt*.68)
  P.slip=false;P.distance+=speed*dt;P.shake*=Math.exp(-dt*6.4)
  spring(P,'lean',0,6,.64,dt);spring(P,'dive',0,6,.64,dt)
  return [a+P.yaw*dt,vx,vz]
 }
 // Gilliniels 0.171: Bromsa till stillastående med W + S och låt bakhjulen spinna.
 const car=!P.small&&!P.park&&!P.craft&&(P.loan||P.model!==5&&P.model!==8)
 // William 0.255: W + mellanslag stillastående bränner också däck. Ju längre man laddar (upp till 1,5 s), desto snabbare start när man släpper
 const start=gas&&hand&&!brake&&car&&(speed<1||P.startl&&speed<2.5),both=gas&&brake&&car||start;P.startl=start
 if(!gas)P.ladd=0
 // Gilliniels 0.172: Ett kort tryck ger hjulspinn i fart. Håll kvar för att bromsa.
 if(keys.rull){
  keys.rull=car&&gas&&!hand&&f>0&&(!brake||keys.rull>1.1-.25)?Math.max(0,keys.rull-dt):0
  P.burnout=keys.rull>0
 }
 if(both&&(speed<1||start)){
  P.ladd=Math.min(1.5,(P.ladd||0)+dt)
  keys.rull=0;P.burnout=true;P.slide=P.grip=0;P.slip=false
  spring(P,'steer',turn,14,.87,dt);P.wheel=P.steer*turnRate*.565
  spring(P,'lean',0,10,.53,dt);spring(P,'dive',0,12,.57,dt)
  P.shake*=Math.exp(-dt*6.4)
  // Gilliniels 0.172: Låt bakänden svänga ut när föraren rattar från stillastående.
  P.yaw+=((turn&&!start?P.steer*2.35:0)-P.yaw)*(1-Math.exp(-9*dt))
  const v=-P.yaw*.4
  return [a+P.yaw*dt,-s*v,c*v]
 }
 let engine=brake?(f>0?-17*(globalThis.KVVERK?.BROMS()??1):-6.5):gas?(f<0?15:power):-Math.sign(f)*Math.min(2.15,Math.abs(f)/dt)
 if(P.ladd>0){if(gas&&!brake&&f>=-.5)engine*=1+.62*Math.min(1,P.ladd/1.2);P.ladd=Math.max(0,P.ladd-dt*.62)}   // skjutsen efter en burnout
 if(P.burnout)engine=brake?-2:power*.48
 else if(both)engine=-Math.sign(f)*Math.min(17,Math.abs(f)/dt)
 let acc=engine-f*(.036+((power/(top/3.6)-.036)/(top/3.6))*speed+drag*rough+(hand?.43:0))
 if(Math.abs(f)>.7||brake||gas)acc-=9.81*grade
 f=Math.max(-11,Math.min(top/3.6,f+acc*dt))
 const abs=Math.abs(f),slow=Math.max(0,1-abs/6)
 // Gilliniels 0.50: Fördröjd styrning och sidodrift när bilen rullar.
 const sway=P.small?0:(P.junSway||0)
 const drift=sway?.23*sway*Math.min(1,speed/5)*Math.sin(P.junTime*2.35):0
 spring(P,'steer',turn*(1-.18*sway)+drift,(turn?14:19)*(1-.55*sway),.87,dt)
 const delta=(P.steer+(P.dmg?(P.dmg.right-P.dmg.left)*.12:0))*turnRate*(.075+.49/(1+.012*speed*speed))*(speed>40?(40/speed)**2.6:1)
 P.wheel=delta
 P.grip=P.burnout||hand&&speed>3?Math.min(1,P.grip+dt*9):Math.max(0,P.grip-dt*1.12)
 const slide=P.grip,off=grip*Math.max(.47,1-grass*.43*rough)*(P.model===1||P.model===9?1+.6*Math.min(1.7,(speed/100)**2):1)
 if(P.model===6&&gas&&!brake&&!hand&&f>0){
  const pull=Math.min(.52,Math.abs(lateral)/(abs+1)*.92+grass*.22)
  lateral+=(f*Math.sin(delta)-lateral)*pull*dt*1.72
 }
 const frontSlip=lateral+P.yaw*1.44-f*Math.tan(delta)
 const rearSlip=lateral-P.yaw*1.46
 const front=off*8.9*Math.tanh(-frontSlip*.86)*(1-.7*(P.tapp?.f||0))
 // Kevin 0.45: Sidvind GT (elbil) har fått bra grepp bak – förut .76 som en driftbil
 // Kevin: Gnistan släpper bakdäcken lätt (mindre grepp bak, ännu mindre med gas och ratt)
 const gn=P.model===3,easy=gn?(gas&&turn&&abs>7?.52:.75):1
 const rear=easy*(1-.82*(P.tapp?.b||0))*off*(P.model===4?1.12:P.model===7?.82:P.model===6?1.09:1)*(9.6-7.5*slide)*Math.tanh(-rearSlip*(.87-.54*slide))
 let torque=(front*1.44-rear*1.46)/1.82-P.yaw*(.96+slide*.8)
 // Recovery torque pulls the nose toward the velocity vector as grip returns.
 // William 0.146: P.tapp = tappat grepp efter en krock (fram och bak för sig). Då hjälper inte det här till, så bilen kan snurra ut.
 const tb=P.tapp?.b||0,tf=P.tapp?.f||0,los=Math.max(tb,tf)
 torque+=Math.sign(f)*Math.atan2(lateral,abs+1)*6.8*(1-.83*slide)*(1-.9*los)
 // Gnistan: sladden hålls lagom stor av sig själv – över ca 40° vrids nosen tillbaka, så att bilen inte snurrar
 if(gn&&abs>3){const ang=Math.atan2(lateral,abs+1),over=Math.max(0,Math.abs(ang)-.7);torque+=Math.sign(f)*Math.sign(ang)*over*24-P.yaw*over*2.2}
 P.yaw+=torque*dt
 P.yaw+=(f*Math.tan(delta)/2.9-P.yaw)*(1-Math.exp(-dt*slow*17*(1-.8*los)))
 // Gilliniels 0.172: Med lösa bakhjul kan man hålla kvar sladden eller styra emot.
 if(car&&turn&&(P.burnout||P.slip||hand&&speed>3)){
  const target=P.steer*Math.min(2.2,32/Math.max(1,speed))
  P.yaw+=(target-P.yaw)*(1-Math.exp(-dt*(P.burnout?9:5)))*(1-los)
 }
 const mx=2.2+3.2*los;P.yaw=Math.max(-mx,Math.min(mx,P.yaw))
 if(P.tapp){P.tapp.f=Math.max(0,P.tapp.f-dt*.75);P.tapp.b=Math.max(0,P.tapp.b-dt*.62);if(!P.tapp.f&&!P.tapp.b)P.tapp=null}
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
 let texture=(.004+grass*(P.model===6?.022:.05))*(Math.sin(dist*.82)+Math.sin(dist*1.57)*.57)*pace
 let lift=(front+back)*.5
 if(lift>.005&&P.lift<.005)P.shake=Math.max(P.shake,pace*.68)
 P.lift=lift;P.front=front;P.back=back
 spring(P,'heave',P.airTime?.046:lift*1.28+texture,P.model===7?14:P.model===6?21:18,P.recover?.54:.39,dt)
 spring(P,'bumpPitch',(front-back)*.48+texture*.16,15,.36,dt)
}
export function hit(P,force,nx,nz,arm=0,bil=false,racke=false){   // bil: krock mot en annan bil (vridningen räknas ut i stot, game.js)
 if(force<1.6)return
 globalThis.KVDdent?.(P,force,nx,nz)
 let side=-Math.sin(P.a)*nx+Math.cos(P.a)*nz
 P.shake=Math.min(1,force/11)
 if(!bil)P.yaw+=Math.max(-1.6,Math.min(1.6,side*arm*force*.083))
 // William 0.235: påhittad G-kraft. Karossen kastas mot det man krockar i, fjädrarna slungar sedan tillbaka den åt andra hållet
 P.leanRate-=side*Math.min(3.4,force*.15)
 P.diveRate+=Math.cos(P.a-Math.atan2(nz,nx))*Math.min(2.1,force*.12)
 P.heaveRate+=Math.min(1.45,force*.087)
 P.gx=(P.gx||0)-nx*Math.min(1.5,force*.07);P.gz=(P.gz||0)-nz*Math.min(1.5,force*.07)   // kameran fortsätter framåt och fjädrar tillbaka (world.js)
 if(!racke)tumble(P,force*(bil?.55:1),nx,nz,side)   // William 0.255: vägräcken kastar aldrig upp bilen i luften
}
// William 0.235: bilen är tyngre i luften än förut (9,81)
export const TYNGD=12.5
// En riktigt hård smäll: rakt framifrån lyfter bara bakdelen, från sidan kan bilen rulla. Inga volter framåt längre.
function tumble(P,force,nx,nz,side){
 if(P.small||P.craft||P.park||P.splash||P.under||P.airTime>0||P.tumble)return
 if(force<22)return
 const k=Math.max(0,Math.min(1,(force-22)/20)),head=-(Math.cos(P.a)*nx+Math.sin(P.a)*nz)   // 1 = rakt framifrån
 const sideways=Math.abs(side)>.6,v0=sideways?2.4+k*4.4:1.3+k*1.7,T=2*v0/TYNGD
 P.airTime=.001;P.vertical=v0;P.peak=0;P.launchPitch=0
 P.tumble={t:0,T,p:0,r:0,np:0,nr:sideways&&force>28?(side>0?1:-1):0,
  ap:sideways?0:(head>0?-1:1)*(.16+.22*k),ar:sideways?(side>0?.4:-.4):0}
}
// Kör varje bildruta: vinklarna under luftfärden, och sedan tillbaka på hjulen efter landningen
export function tumbling(P,dt){
 const T=P.tumble;if(!T)return
 T.t+=dt
 if(P.airTime>0&&T.t<T.T*1.6){const f=Math.min(1,T.t/T.T),e=f*f*(3-2*f)
  T.p=T.np*2*Math.PI*e+T.ap*Math.sin(Math.PI*f);T.r=T.nr*2*Math.PI*e+T.ar*Math.sin(Math.PI*f);return}
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
 T.p=wrap(T.p)*Math.exp(-dt*9);T.r=wrap(T.r)*Math.exp(-dt*9)
 if(Math.abs(T.p)<.01&&Math.abs(T.r)<.01)P.tumble=null
}
// William 0.79: trafiken har olika fordon. L = halva längden, W = halva bredden, h = höjden (taket man kan stå på).
// Lastbilen drar ett släp som är en egen del med egen hitbox (trailer). Varje del är en låda (units).
export const KINDS={car:{L:2.13,W:.92,h:1.45},truck:{L:3.05,W:1.25,h:3.15,ratio:.84,vmax:80/3.6},bus:{L:6.1,W:1.28,h:3.2,ratio:.86,vmax:80/3.6},
 moped:{L:.95,W:.42,h:1.3,ratio:.9,vmax:45/3.6},quad:{L:1.08,W:.64,h:1.25,ratio:.9,vmax:60/3.6},
 pickup:{L:2.35,W:.95,h:1.62},van:{L:2.85,W:1.1,h:2.65,ratio:.86,vmax:90/3.6},golf:{L:1.3,W:.62,h:1.8,ratio:.9,vmax:24/3.6}}
// Kevin 0.161: måtten på släpet från Blender: L = halva längden, hitch = kopplingen bakom dragbilens mitt, mid = släpets mitt bakom kopplingen, ax = punkten som dras
export const TRAIL={L:5.76,W:1.28,h:3.75,hitch:1.93,mid:4.58,ax:6.5}
export const BERG=globalThis.KVBERGID=4997   // Kevin 0.161: numret på en lastbil från Berglunds som någon har tagit (William 0.162: 4998 är polisbilen)
// William 0.91: på de stora vägarna (56:an och E20) personbilar, pickuper, lätta och stora lastbilar. På småvägarna
// personbilar (sedan, SUV, kombi), och ibland en moppe, fyrhjuling eller golfbil. Inga bussar i trafiken: länsbussen är en egen sak (KVBUS).
// William 0.147: varje rutt har en klass. 'stor' = 56:an och E20, 'lv' = Tumbovägen, väg 939 och väg 940 (lastbilar får köra där),
// 'mellan' = Nyckelövägen, Stensjövägen och Södra Kvicksundsvägen, 'liten' = småvägarna. Fyrhjulingar och golfbilar kör bara på småvägarna.
export const KLASS=['stor','stor','mellan','mellan','liten','liten','liten','liten','mellan','lv','mellan','mellan']
// Kevin 0.195: Tumbovägen (rutt 16 och 17) tar slut vid ICA, där lastbilarna blev stående i kö. De kör inte där längre. index = ruttens nummer
export const farKora=(kind,klass,index)=>klass==='gang'?false:kind==='truck'&&(index===16||index===17)?false:kind==='truck'||kind==='bus'?klass==='stor'||klass==='lv':kind==='quad'||kind==='golf'?klass==='liten':kind==='moped'?klass!=='stor':true
const kindOf=(n,klass)=>{
 if(klass==='stor'){const k=n%10;return k===5||k===6?'pickup':k===7?'van':k===8||k===9?'truck':'car'}
 if(klass==='lv')return ['car','truck','car','pickup','car','van','truck','car'][n%8]
 if(klass==='liten')return ['car','quad','golf','car','moped','pickup','car'][n%7]
 return ['car','car','pickup','car','moped','car','van','car'][n%8]}
export function trailer(o){
 const c=Math.cos(o.a),s=Math.sin(o.a),hx=o.x-c*TRAIL.hitch,hz=o.z-s*TRAIL.hitch
 let T=o.tr
 if(!T||Math.hypot(T.x-hx,T.z-hz)>TRAIL.ax*1.6)T=o.tr={x:hx-c*TRAIL.mid,z:hz-s*TRAIL.mid,a:o.a}
 // släpet dras: mitten ligger alltid en släplängd bakom kopplingen, i riktning mot den
 // Kevin 0.161: punkten som dras sitter längre bak än mitten (ax)
 const k=TRAIL.ax-TRAIL.mid,dx=hx-(T.x-Math.cos(T.a)*k),dz=hz-(T.z-Math.sin(T.a)*k),l=Math.hypot(dx,dz)||1
 T.a=Math.atan2(dz,dx);T.x=hx-dx/l*TRAIL.mid;T.z=hz-dz/l*TRAIL.mid
 return T
}
export function units(o){
 const K=KINDS[o.kind]||KINDS.car,l=[{x:o.x,z:o.z,a:o.a,L:K.L,W:K.W,h:K.h,o}]
 if(o.kind==='truck'){const T=trailer(o);l.push({x:T.x,z:T.z,a:T.a,L:TRAIL.L,W:TRAIL.W,h:TRAIL.h,o,tr:true})}
 return l
}
globalThis.KVUNITS=units
// Length-parametrised traffic. Speeds are taken from the matched road segments.
// from: börja på den rutten och lägg till i listan (mopedgängen läggs till när vägnätet finns, William 0.225)
export function fleet(D,from=0,cars=[]){
 let antal={}
 for(let [index,path] of D.routes.entries()){if(index<from)continue
  const gang=KLASS[index]==='gang'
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
   let a=Math.atan2(Z-v,X-u),offset=(q.offset*2+next.offset+prev.offset)/4+(o.sid||0)
   o.x=(x*4+X+u)/6-Math.sin(a)*offset;o.z=(z*4+Z+v)/6+Math.cos(a)*offset;o.a=a
   let [fx,fz,look]=at(o.t+14)
   let bend=Math.abs(Math.sin(Math.atan2(fz-Z,fx-X)-a))
   o.target=Math.min(q.limit,look.limit,76/(1+bend*3.2))*o.ratio/3.6
   if(o.vmax)o.target=Math.min(o.target,o.vmax)
  }
  let n=Math.max(1,Math.round(length/(index<2?400:index<12?420:KLASS[index]==='lv'?620:480)))   // William 0.225: tätare trafik (förut 570, 610, 900 och 700)
  if(index>=2)n=Math.max(1,Math.round(n*.7))   // William 0.225
  if(gang)n=3+index%2   // Oskar 0.149: hälften så mycket trafik utanför 56:an och E20
  let origin=0
  if(index<2)origin=way.reduce((a,b)=>Math.hypot(a.x,a.z+220)<Math.hypot(b.x,b.z+220)?a:b).s
  for(let i=0;i<n;i++){
   const klass=KLASS[index]||(KLASS[index]='liten'),sort=index===16&&!i?'van':kindOf(antal[klass]=(antal[klass]??-1)+1,klass),kind=gang?'moped':farKora(sort,klass,index)?sort:'van'   // Kevin 0.195: skåpbil i stället för lastbil på Tumbovägen
   const K=KINDS[kind]
   let o={index,t:(origin+(index===0?length-102:index===1?184:100+index*17)+(gang?-i*4.4+length:i*length/n))%length,length,place,ratio:K.ratio?K.ratio-(cars.length%3)*.03:.79+(cars.length%5)*.041,cool:0,
    kind,W:K.W,front:K.L,back:K.L+(kind==='truck'?TRAIL.hitch+TRAIL.mid+TRAIL.L-K.L:0),vmax:K.vmax}
   if(gang){o.gang=index;o.sid=[-.55,.45,-.3,.6][i];o.ratio=i?1.2:1.05;o.vmax=i?11:9.4}
   place(o);o.speed=o.target;cars.push(o)
  }
 }
 return cars
}
// William 0.146: vikt i kilo per sort, för krockarna
export const VIKT={car:1400,pickup:1900,van:2300,truck:9500,bus:13000,moped:230,quad:380,golf:420}
// En trafikbil som blivit påkörd lämnar sin bana: den glider, bromsas av däcken och kan snurra. När den står still kör den tillbaka
// till vägen (KVTR.back). o.knuff={vx,vz,w,t,still}. w = hur fort den snurrar.
export function knuffTick(o,dt,cars){
 const k=o.knuff;k.t+=dt;o.cool=Math.max(0,o.cool-dt)
 if(k.still<=0||Math.hypot(k.vx,k.vz)>.3){
  let c=Math.cos(o.a),s=Math.sin(o.a),f=k.vx*c+k.vz*s,r=k.vz*c-k.vx*s
  const los=Math.max(0,1-k.t/(1+Math.min(1.6,k.sl||0))),spin=Math.min(1,Math.abs(k.w)/1.6)
  f-=Math.sign(f)*Math.min(Math.abs(f),dt*(2.4+spin*3.2));r-=Math.sign(r)*Math.min(Math.abs(r),dt*(8.2-4.6*los))
  // däcken vill rikta upp bilen när den har fått fäste igen
  k.w+=Math.sign(f)*Math.atan2(r,Math.abs(f)+1)*5*(1-los)*dt;k.w*=Math.exp(-dt*(.3+2.3*(1-los)));if(Math.hypot(f,r)<1.2)k.w*=Math.exp(-dt*6)
  k.vx=f*c-r*s;k.vz=f*s+r*c
  const x=o.x+k.vx*dt,z=o.z+k.vz*dt
  if(globalThis.KVbilBlocked?.(x,z)&&!globalThis.KVbilBlocked(o.x,o.z)){k.vx*=-.25;k.vz*=-.25;k.w*=.6}else{o.x=x;o.z=z}
  o.a+=k.w*dt
  // William 0.161: hela karossen räknas, mot trafiken, parkerade bilar och bilar som någon har lämnat
  const U=units(o)[0],A={x:o.x,z:o.z,a:o.a,vx:k.vx,vz:k.vz,w:k.w,m:VIKT[o.kind]||1400,L:U.L,W:U.W}
  for(const b of cars){
   if(b===o||b.hideUntil>performance.now()||Math.abs(b.x-o.x)>16||Math.abs(b.z-o.z)>16)continue
   for(const u of units(b)){
    const K=b.knuff,fart=b.speed||0,r=krocka(A,{x:u.x,z:u.z,a:u.a,vx:K?K.vx:fart*Math.cos(u.a),vz:K?K.vz:fart*Math.sin(u.a),w:K?K.w:0,m:(VIKT[b.kind]||1400)*(u.tr?1.6:1),L:u.L,W:u.W})
    if(!r)continue
    if(r.d&&!u.tr&&(K||Math.hypot(r.d[0],r.d[1])>.4))knuffa(b,...r.d)
   }
  }
  for(const q of globalThis.KVstillbilar?.(o.x,o.z)||[]){const r=krocka(A,q);if(r?.d)q.knuff?.(...r.d)}
  o.x=A.x;o.z=A.z;k.vx=A.vx;k.vz=A.vz;k.w=Math.max(-5,Math.min(5,A.w))
 }
 o.speed=Math.hypot(k.vx,k.vz);o.braking=true
 k.still=o.speed<.35&&Math.abs(k.w)<.15?k.still+dt:0
 return k.still>2.2
}
// William 0.161: krock mellan två bilar. Varje bil är tre cirklar längs karossen. A flyttas ut ur B och får sin nya fart direkt,
// och svaret är stöten på B: d=[vx,vz,w] (null om de bara nuddar varandra).
export function krocka(A,B){
 const ca=Math.cos(A.a),sa=Math.sin(A.a),cb=Math.cos(B.a),sb=Math.sin(B.a),la=Math.max(0,A.L-A.W),lb=Math.max(0,B.L-B.W),R=A.W+B.W
 if(Math.hypot(A.x-B.x,A.z-B.z)>la+lb+R)return null
 let t=null
 for(const i of [-la,0,la]){const x=A.x+ca*i,z=A.z+sa*i,dx=x-B.x,dz=z-B.z,g=Math.max(-lb,Math.min(lb,dx*cb+dz*sb)),nx=dx-cb*g,nz=dz-sb*g,l=Math.hypot(nx,nz)
  if(l<R&&(!t||R-l>t.in))t=l>1e-4?{in:R-l,nx:nx/l,nz:nz/l,g}:{in:R,nx:-sb,nz:cb,g}}
 if(!t)return null
 const {nx,nz,g}=t
 A.x+=nx*t.in;A.z+=nz*t.in
 const px=B.x+cb*g+nx*B.W,pz=B.z+sb*g+nz*B.W,r1x=px-A.x,r1z=pz-A.z,r2x=px-B.x,r2z=pz-B.z
 const vn=(A.vx-A.w*r1z-B.vx+B.w*r2z)*nx+(A.vz+A.w*r1x-B.vz-B.w*r2x)*nz
 if(vn>-.15)return {d:null}
 const I1=A.m*2.1,I2=B.m*Math.max(1.3,B.L*B.L*.33),t1=r1x*nz-r1z*nx,t2=r2x*nz-r2z*nx,j=-1.18*vn/(1/A.m+1/B.m+t1*t1/I1+t2*t2/I2)
 A.vx+=nx*j/A.m;A.vz+=nz*j/A.m;A.w+=j*t1/I1
 return {d:[-nx*j/B.m,-nz*j/B.m,-j*t2/I2]}
}
export function knuffa(o,vx,vz,w){
 if(!o.knuff){const s=o.speed||0;o.knuff={vx:s*Math.cos(o.a),vz:s*Math.sin(o.a),w:0,t:0,still:0};o.lot=true;o.dodge=0;o.dodgeTo=null}
 const k=o.knuff;k.vx+=vx;k.vz+=vz;k.w=Math.max(-5,Math.min(5,k.w+w));k.t=0;k.still=0;k.sl=Math.abs(k.w)   // ju mer den vrids, desto längre släpper däcken
}
// Kevin 0.152: bärgningsbilen (bil 5) är lång och fäller ner flaket bakåt, så trafiken håller mer avstånd till den
const extraBak=q=>q.model===99||q.traffic===BERG||q.loan?.id===BERG?10:globalThis.KVTJANST?.lastbil(q.traffic??q.loan?.id)?(q.loan&&globalThis.KVSLAP?.hooked?10:1.5):(q.model??q.m)===5&&!(q.traffic>=0&&q.traffic!==true&&q.traffic!==false)&&!q.loan&&!q.small?5.6:0
// Kevin 0.178: förra läget sparas (fx, fz, fa), så att bilderna mellan två uträkningar kan ritas mjukt (displayTraffic i world.js)
// Kevin 0.209: väjning. Förut såg en bil bara bilar på sin egen rutt, så där två rutter korsas eller går ihop, och där bilar svänger av
// eller ut, körde de igenom varandra. Nu tittar varje bil några sekunder framåt längs sin egen väg (o.vaj = så fort den får köra).
// Rätt ordning: den som redan står i vägen, sedan bilar på vägen före bilar som svänger, sedan 56:an och E20 före andra vägar.
const STEG=9,TID=.45
function framat(o){   // var bilen är om 0, .45, .9 … s: [x,z,a] för hela fordonets mitt, och sträckan dit
 const b=o.busy,L=b?.legs?.[b.k],v=o.buss?o.speed:Math.max(o.speed||0,2.6),mitt=(o.front-o.back)/2,l=[],q={ratio:1}
 const still=o.buss?o.speed<.3:b&&!L
 for(let i=0;i<=STEG;i++){const d=i*TID*v;let x=o.x,z=o.z,a=o.a
  if(o.buss){x+=Math.cos(a)*d;z+=Math.sin(a)*d}
  else if(i&&!still){
   if(L){const c=L.c,s=L.s+d;let k=1;while(k<c.length-1&&c[k][2]<s)k++;const p=c[k-1],r=c[k],u=Math.min(1,(s-p[2])/Math.max(1e-6,r[2]-p[2])),h=Math.atan2(r[1]-p[1],r[0]-p[0]);x=p[0]+(r[0]-p[0])*u;z=p[1]+(r[1]-p[1])*u;a=h+(L.rev?Math.PI:0)
    const mer=s-c[c.length-1][2];if(mer>0&&!L.rev&&!(b.legs[b.k+1])){x+=Math.cos(h)*mer;z+=Math.sin(h)*mer}}
   else{q.t=Math.min(o.t+d,o.length-.1);o.place(q);x=q.x-Math.sin(q.a)*(o.dodge||0);z=q.z+Math.cos(q.a)*(o.dodge||0);a=q.a}}
  l.push([x+Math.cos(a)*mitt,z+Math.sin(a)*mitt,a,d])}
 l.L=(o.front+o.back)/2;l.still=still;return l}
function over(A,p,B,q,m){   // ligger de två rutorna i varandra?  m = extra luft
 const dx=q[0]-p[0],dz=q[1]-p[1],r=A.L+B.L+3;if(dx*dx+dz*dz>r*r)return false
 for(const h of [p[2],q[2]])for(const [c,s] of [[Math.cos(h),Math.sin(h)],[-Math.sin(h),Math.cos(h)]]){
  const ra=Math.abs(c*Math.cos(p[2])+s*Math.sin(p[2]))*(A.L+m)+Math.abs(c*Math.sin(p[2])-s*Math.cos(p[2]))*(A.W+m*.4),rb=Math.abs(c*Math.cos(q[2])+s*Math.sin(q[2]))*B.L+Math.abs(c*Math.sin(q[2])-s*Math.cos(q[2]))*B.W
  if(Math.abs(dx*c+dz*s)>ra+rb)return false}
 return true}
const rang=o=>o.buss?-1:o.busy?(o.busy.legs?2:3):o.index<2?0:1
function vajning(cars,dt){
 const G=new Map(),l=[],nu=performance.now()
 for(const o of cars){
  // har man väntat länge får man köra ändå en stund, så att ingen blir stående för alltid
  if(o.vaj!=null&&o.speed<.4){if((o.vajT=(o.vajT||0)+dt)>14){o.vajT=0;o.vajFri=nu+3500}}else if(o.speed>1)o.vajT=0
  o.vaj=null
  if(o.knuff||o.x>5e4||o.hideUntil>nu||!o.front)continue
  const k=Math.floor(o.x/60)+','+Math.floor(o.z/60);(G.get(k)||G.set(k,[]).get(k)).push(o);o.fram=null;l.push(o)}
 for(const [i,q] of (globalThis.KVBUS?.list()||[]).entries()){const o={buss:true,x:q.x,z:q.z,a:q.a,speed:q.v||0,index:-9,nr:1e5+i,front:5.9,back:5.9,W:1.2},k=Math.floor(o.x/60)+','+Math.floor(o.z/60);(G.get(k)||G.set(k,[]).get(k)).push(o)}   // länsbussen har alltid företräde
 const F=o=>{if(!o.fram){o.fram=framat(o);o.fram.W=o.W+.05}return o.fram}
 const stopp=(o,k,luft)=>{const d=Math.max(0,(k?F(o)[k-1][3]:0)-luft),v=d<.4?0:Math.sqrt(2*3.2*d);if(!(o.vajFri>nu)&&(o.vaj==null||v<o.vaj))o.vaj=v}
 for(const o of l){const gx=Math.floor(o.x/60),gz=Math.floor(o.z/60)
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const b of G.get((gx+i)+','+(gz+j))||[]){
   if(b.nr<=o.nr||Math.abs(b.x-o.x)>58||Math.abs(b.z-o.z)>58)continue
   if(o.index===b.index&&!o.busy&&!b.busy&&!o.lot&&!b.lot)continue
   const A=F(o),B=F(b);if(A.still&&B.still)continue
   const niva=(p,q)=>globalThis.KVnivaSkild?.(o,p,b,q)   // bro över en annan väg
   if(over(A,A[0],B,B[0],0)&&!niva(A[0],B[0])){   // redan i varandra: den bakom väntar tills den främre har kommit loss
    const f=(b.x-o.x)*Math.cos(o.a)+(b.z-o.z)*Math.sin(o.a),lika=Math.cos(o.a-b.a)>.5;if(lika){const q=f>0?o:b;if(!(q.vajFri>nu))q.vaj=Math.min(q.vaj??99,1)}continue}
   let ho=0,hb=0,hk=0
   for(let k=1;k<=STEG&&!ho;k++)if(!A.still&&over(A,A[k],B,B[0],.5))ho=k
   for(let k=1;k<=STEG&&!hb;k++)if(!B.still&&over(B,B[k],A,A[0],.5))hb=k
   if(ho&&niva(A[ho],B[0]))ho=0;if(hb&&niva(A[0],B[hb]))hb=0
   if(ho&&!hb){stopp(o,ho,1);continue}
   if(hb&&!ho){stopp(b,hb,1);continue}
   for(let k=1;k<=STEG&&!hk;k++)if(over(A,A[k],B,B[k],.6)||k<STEG&&(over(A,A[k],B,B[k+1],.6)||over(A,A[k+1],B,B[k],.6)))hk=k
   if(!hk||niva(A[hk],B[hk]))continue
   const ro=rang(o),rb=rang(b);let q=ro!==rb?(ro>rb?o:b):o
   if(q.vajFri>nu)q=q===o?b:o
   stopp(q,hk,1.5)
  }}
}
// är det tomt bredvid? m = så långt åt sidan (meter) bilen ska flytta sig
function fri(o,m,cars,c,s,hopp){
 const koll=(x,z,L)=>{const u=x-o.x,v=z-o.z,f=u*c+v*s,r=v*c-u*s;return f>-6-L&&f<30&&Math.abs(r-m)<2.3}
 for(const b of cars)if(b!==o&&b.x<5e4&&!(b.hideUntil>performance.now())&&koll(b.x,b.z,b.back||2))return false
 for(const b of globalThis.KVstillbilar?.(o.x+c*8,o.z+s*8,16)||[])if((b.x!==hopp.x||b.z!==hopp.z)&&koll(b.x,b.z,2))return false
 for(let k=2;k<13;k+=2.5)if(globalThis.KVbilBlocked?.(o.x+c*k-s*m,o.z+s*k+c*m))return false
 const P=globalThis.KVPLAYER;return !(P&&koll(P.x,P.z,2))}
export function advanceTraffic(cars,ME,dt,bumps){
 for(const o of cars){o.fx=o.x;o.fz=o.z;o.fa=o.a}
 cars.steg=dt
 if(globalThis.KVM?.follow(cars,dt))return
 globalThis.KVTR?.natt(dt,ME,cars)   // Kevin 0.159: ICA stänger på natten
 if((cars.vajT=(cars.vajT||0)+dt)>=.1){for(let i=0;i<cars.length;i++)cars[i].nr=i;vajning(cars,cars.vajT);cars.vajT=0}   // Kevin 0.209
 const buses=(globalThis.KVBUS?.list()||[]).concat(globalThis.KVKONV?.lador()||[])   // Kevin 0.208: och militärkonvojen
 const stilla=(globalThis.KVCARS||[]).concat((globalThis.KVM?.leftRemote||[]).filter(e=>!globalThis.KVtakenUids?.has(e.who+e.uid)),globalThis.KVstillbilar?.flyttade()||[]).filter(q=>!q.tak).concat(ME.park&&!ME.park.gone&&!ME.rig?.hook&&Math.abs(ME.park.x)<1e5&&!ME.park.tak&&!ME.park.flak?[ME.park]:[])   // William 0.235: även kompisarnas bilar
 for(let o of cars){
  if(o.knuff){if(knuffTick(o,dt,cars)&&!(o.utan>performance.now())){o.knuff=null;globalThis.KVTR?.back(o)}continue}   // William 0.146: påkörd
  if(globalThis.KVTR?.busy(o,dt,ME,cars))continue
  let P=globalThis.KVM?.blocker(o,ME)||ME
  let dx=P.x-o.x,dz=P.z-o.z,c=Math.cos(o.a),s=Math.sin(o.a),ahead=dx*c+dz*s,across=dz*c-dx*s
  let wanted=o.target
  if(ME.park&&ME.roofOn!==o){   // William 0.79: står man på bilens tak kör den ändå
   let u=ME.x-o.x,v=ME.z-o.z,f=u*c+v*s,a=v*c-u*s
   if(Math.abs(a)<3.9&&f> -2.6&&f<16+o.front)wanted=Math.min(wanted,Math.max(0,(f-o.front-1.32)*.43))
  }
  for(const q of buses){   // William 0.86: länsbussen
   const x=q.x-o.x,z=q.z-o.z,f=x*c+z*s
   if(Math.abs(z*c-x*s)<2.1&&f>0&&f<45)wanted=Math.min(wanted,Math.max(0,(f-o.front-6.5)*.74))
  }
  let hinder=null
  for(const q of stilla){   // William 0.82: bilar som står kvar där man lämnade dem
   const x=q.x-o.x,z=q.z-o.z,f=x*c+z*s
   if(o.runt&&o.runt.x===q.x&&o.runt.z===q.z)continue   // kör just om den
   if(Math.abs(z*c-x*s)<1.88&&f>0&&f<41){wanted=Math.min(wanted,Math.max(0,(f-o.front-2.9-extraBak(q))*.74));if(f<(hinder?.f??o.front+7+extraBak(q)))hinder={q,f,r:z*c-x*s}}
  }
  // William 0.235: inga evighetsköer. Bilen svänger ut runt det som står i vägen om det är fritt, annars puttar den undan det
  if(o.runt){const q=o.runt,x=q.x-o.x,z=q.z-o.z,f=x*c+z*s;wanted=Math.min(wanted,5.5);if(f<-o.front-(o.back||2)-2.5||f>30||(q.t+=dt)>14){o.runt=null;o.dodgeTo=0}}
  else if(hinder&&o.speed<.7){
   if((o.stopp=(o.stopp||0)+dt)>2.5){
    const abs=(o.dodge||0)+hinder.r,sida=hinder.r>=0?-1:1,mal=[sida,-sida].map(k=>Math.max(-4.4,Math.min(4.4,abs+k*(o.W+2.2)))).find(m=>Math.abs(m-abs)>o.W+1&&fri(o,m-(o.dodge||0),cars,c,s,hinder.q))
    if(mal!=null&&o.stopp<11){o.runt={x:hinder.q.x,z:hinder.q.z,t:0};o.dodgeTo=mal;o.stopp=0}
    else if(o.stopp>7){o.stopp=4;const B=globalThis.KVstillbilar?.(hinder.q.x,hinder.q.z,1.5)?.find(b=>b.x===hinder.q.x&&b.z===hinder.q.z)||hinder.q===ME.park&&{knuff(vx,vz,va){Object.assign(ME.park,{vx,vz,va})}};if(B?.knuff){const k=hinder.r>=0?1:-1,v=o.kind==='truck'||o.kind==='bus'?5.5:4;B.knuff(c*v*.8-s*k*v,s*v*.8+c*k*v,k*.9);o.speed=1.5;globalThis.KVtuta?.(o)}}
   }
  }else if(!hinder)o.stopp=0
  if(ME.loan){
   let q=ME.loan.park,x=q.x-o.x,z=q.z-o.z,f=x*c+z*s
   if(Math.abs(z*c-x*s)<1.88&&f>0&&f<41)wanted=Math.min(wanted,Math.max(0,(f-5)*.74))
  }
  if(ME.park){
   const kor=!!o.runt&&o.runt.x===ME.park.x&&o.runt.z===ME.park.z
   let u=ME.park.x-o.x,v=ME.park.z-o.z,f=u*c+v*s,w=ME.x-o.x,y=ME.z-o.z,g=w*c+y*s
   if(!kor&&Math.abs(v*c-u*s)<1.95&&f>0&&f<41)wanted=Math.min(wanted,Math.max(0,(f-5-extraBak(ME))*.73))
   if(!kor&&Math.abs(v*c-u*s)<1.95&&f>0&&f<5)o.speed=0
   else if(ME.roofOn!==o&&!ME.rag&&Math.abs(y*c-w*s)<1.55&&g>0&&g<9)o.speed=Math.max(0,o.speed-9*dt)   // William 0.145: tvärnitar, men hinner inte alltid
  }
  let still=Math.hypot(P.vx,P.vz)<1.5
  if(Math.abs(across)<o.W+.94&&ahead>0&&ahead<36+o.front){
   if(o.dodgeTo==null||ahead<o.front+1.4)wanted=Math.min(wanted,Math.max(0,(ahead-o.front-2.9-extraBak(P))*.7))
   // Kevin: står spelaren still precis framför och bilen har stått i kö en stund: sväng ut och kör förbi
   if(still&&!ME.park&&ahead<16&&o.speed<1&&o.dodgeTo==null&&(o.wait=(o.wait||0)+dt)>(extraBak(P)?9:2.5)){
    let side=across>=0?1:-1,abs=(o.dodge||0)+across
    o.dodgeTo=Math.max(-4,Math.min(4,abs-side*3));o.wait=0
   }
  }else if(o.dodgeTo==null)o.wait=0
  if(o.dodgeTo!=null){
   wanted=Math.min(wanted,Math.abs(o.dodgeTo-(o.dodge||0))>.3?(ahead>0&&ahead<7&&Math.abs(across)<2.4?.8:3.2):6.5)
   if(o.dodgeTo!==0&&ahead< -7-extraBak(P)*.3)o.dodgeTo=0
  }
  if(o.mil>performance.now()){wanted=Math.abs(3.1-(o.dodge||0))>.4?Math.min(wanted,4.5):0;o.dodgeTo=3.1;o.stannad=true}   // Kevin 0.208: släpper fram militären
  else if(o.polis>performance.now()){wanted=Math.abs(1.9-(o.dodge||0))>.25?Math.min(wanted,2.6):0;o.dodgeTo=1.9;o.stannad=true}   // Andersson 1.41: blåljus bakom, stannar vid kanten (polis.js)
  else if(o.stannad){o.stannad=false;o.dodgeTo=0}
  for(let b of cars)if(b.knuff){const x=b.x-o.x,z=b.z-o.z,f=x*c+z*s;if(Math.abs(z*c-x*s)<2.2&&f>0&&f<40)wanted=Math.min(wanted,Math.max(0,(f-o.front-3.2)*.7))}   // köar bakom en krockad bil
  else if(b!==o&&(!b.busy||b.busy.wait!=null)&&!b.lot&&b.x<5e4&&b.index===o.index&&b.t>o.t&&b.t-o.t<30+b.back)wanted=Math.min(wanted,o.gang&&b.gang?Math.max(0,(b.t-o.t-2.1)*4):Math.max(0,(b.t-o.t-o.front-b.back-1.7)*.8))
  let kb=globalThis.KB?.hold(o);if(kb!=null)wanted=Math.min(wanted,kb)
  kb=globalThis.KVTAG?.hold(o);if(kb!=null)wanted=Math.min(wanted,kb)   // William 0.224: bommarna är nere
  if(bumps&&o.index>=4)for(let [x,z] of bumps)if(Math.abs(x-o.x)<13&&Math.abs(z-o.z)<13)wanted=Math.min(wanted,4.6)
  if(o.vaj!=null)wanted=Math.min(wanted,o.vaj)   // Kevin 0.209
  o.braking=wanted<o.speed-1
  o.speed+=Math.min(2.6*dt,Math.max(-7*dt,wanted-o.speed));o.t+=dt*o.speed
  if(o.t>o.length){o.cool=0;if(!o.gang&&globalThis.KVTR?.end(o,cars,ME))continue;o.t=o.gang?o.t-o.length:0}
  if(o.t===0)o.dodge=0,o.dodgeTo=null
  o.place(o)
  if(o.dodgeTo!=null||o.dodge){
   let goal=o.dodgeTo??0,cur=o.dodge||0,step=Math.max(-1,Math.min(1,goal-cur))*Math.min(Math.abs(goal-cur),dt*Math.max(.9,o.speed*.35))
   o.dodge=cur+step
   if(o.dodgeTo===0&&Math.abs(o.dodge)<.02){o.dodge=0;o.dodgeTo=null}
   o.x-=Math.sin(o.a)*o.dodge;o.z+=Math.cos(o.a)*o.dodge
   o.a+=Math.atan2(step/Math.max(dt,1e-3),Math.max(o.speed,2))*.8
  }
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
  // William 0.255: långa krön, till exempel upp ur en tunnel: är backen brant och farten hög lättar bilen i stället för att klistra sig fast
  const upp=(along(-1)-along(-9))/8,ner=(along(9)-along(1))/8,kron=speed>19&&upp>.045&&upp<.48&&speed*speed*(upp-ner)/10>TYNGD*1.1
  if(kron?exit>upp+.02:approach<.008||excess<.87+10/speed||approach>.48||exit<-.55)return
  P.altitude=kron?y:prev;P.vertical=Math.min(6.7,speed*(kron?upp:approach))
  P.launchPitch=Math.atan(approach)*(vx*Math.cos(P.a)+vz*Math.sin(P.a))/speed
  P.peak=0;P.airTime=0
 }
 P.altitude+=P.vertical*dt-TYNGD/2*dt*dt
 P.vertical-=TYNGD*dt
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
