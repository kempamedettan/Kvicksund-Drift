// Coordinates in metres, +z south. A shot is sampled independently of the display frame rate.
export function golfRound(D,H,index=0,practice=false,tee=55){
 const holes=D.course.holes.map(h=>({...h,...h.tees[tee]})),clubs=[['Driver',235,.88,.12],['Trä 3',197,.91,.16],['Järn 7',151,.94,.21],['Pitch',102,.96,.26],['Sandwedge',60,.98,.31],['Putter',28,0,0]]
 const s={holes,tee,clubs,practice,results:[],index,phase:'ready',notice:''}
 const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const inside=([x,z],p)=>{
  let ok=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   let [u,v]=p[i],[X,Z]=p[j]
   if((v>z)!==(Z>z)&&x<(X-u)*(z-v)/(Z-v)+u)ok=!ok
  }
  return ok
 }
 const shapes=D.golf.map(([p,k])=>{let xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);return {p,k,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...zs),b:Math.max(...zs)}})
 function lie(q){
  let k=-1
  for(let a of shapes)if(q[0]>=a.l&&q[0]<=a.r&&q[1]>=a.t&&q[1]<=a.b&&inside(q,a.p))k=Math.max(k,a.k)
  return ['Ruff','Fairway','Green','Vatten','Bunker','Tee'][k]||'Utanför'
 }
 function setup(i){
  s.index=i;s.hole=holes[i];s.strokes=0;s.phase='ready';s.notice='';s.sunk=false
  s.wind=[2.6,-1.7,3.8,-1.4,-3.3,1.9,-2.1,2.1,1.5][i]
  s.ball=s.hole.tee.slice();s.trail=[];ready()
 }
 function capacity(j){
  return clubs[j][1]*(s.lie==='Bunker'?(j===4?.82:.31):s.lie==='Ruff'?.78:1)
 }
 function ready(){
  s.phase='ready';s.y=H(...s.ball);s.dist=len(s.ball,s.hole.pin);s.lie=lie(s.ball)
  s.club=s.lie==='Green'||s.dist<=4&&s.lie!=='Bunker'?5:s.lie==='Bunker'?4:0
  if(s.club===0)while(s.club<4&&capacity(s.club+1)>=s.dist*1.04)s.club++
  const target=s.dist>245&&s.hole.via&&s.strokes===0?s.hole.via:s.hole.pin
  s.aim=Math.atan2(target[1]-s.ball[1],target[0]-s.ball[0])
  s.power=s.club===5?(s.dist<2?6:s.dist<7?18:s.dist<14?40:65):
   s.dist>=capacity(s.club)?100:s.dist<12?15:s.dist<30?40:85
  preview()
 }
 function preview(scale=1){
  const club=clubs[s.club],putt=s.club===5,d=capacity(s.club)*s.power/100*scale,c=Math.cos(s.aim),v=Math.sin(s.aim)
  const [x,z]=s.ball,cross=(H(x-v*2,z+c*2)-H(x+v*2,z-c*2))/4
  const drift=putt?Math.max(-.1,Math.min(.1,-cross*1.35))*d:s.wind*d/71
  s.line=(t)=>[x+c*d*t-v*drift*t*t,z+v*d*t+c*drift*t*t]
  s.length=d;s.end=s.line(1);s.carry=club[2];s.apex=d*club[3];s.drift=drift
 }
 function adjust(a,p,j=0){
  if(s.phase!=='ready')return
  s.aim+=a;s.club=(s.club+j+6)%6;s.power=Math.max(1,Math.min(100,Math.round(s.power+p)))
  preview()
 }
 function hit(offset=0,scale=1){
  if(s.phase!=='ready')return
  s.aim+=offset
  preview(scale)
  s.strokes++;s.phase='swing';s.timer=0;s.notice='';s.trail=[]
  let d=s.length,carry=d*s.carry,touch=s.line(s.carry),surface=lie(touch)
  let roll=(d-carry)*(s.club===5?1:surface==='Bunker'?.02:surface==='Ruff'?.37:1)
  s.shot={from:s.ball,base:s.y,land:H(...touch),air:s.carry?.53+Math.sqrt(d)*.147:0,
   time:0,carry,roll,ground:.32+Math.sqrt(roll)*.31,prev:0}
 }
 function finish(sunk){
  s.phase='score';s.sunk=sunk;s.y=H(...s.ball);s.dist=len(s.ball,s.hole.pin)
  s.results.push(s.strokes)
  s.total=s.results.reduce((n,k)=>n+k,0)
  s.relative=s.total-s.results.reduce((n,_,i)=>n+holes[s.practice?s.index:i].par,0)
  s.done=s.practice||s.index===8
 }
 function tick(dt){
  if(s.phase==='swing'){s.timer+=dt;if(s.timer<.44)return;dt=s.timer-.44;s.phase='flight'}
  if(s.phase!=='flight')return
  let f=s.shot
  f.time+=dt
  const t=f.air?Math.min(1,f.time/f.air):1,r=Math.max(0,Math.min(1,(f.time-f.air)/f.ground))
  const travel=t*f.carry+f.roll*r*(2-r)
  // Traverse the whole rolling segment, including the point of first contact.
  if(t===1){
   let start=Math.max(f.prev,f.carry),steps=Math.ceil((travel-start)/.1)
   for(let i=0;i<=steps;i++){
    let u=start+(travel-start)*i/(steps||1),q=s.line(u/s.length),k=lie(q)
    if(k==='Vatten'||k==='Utanför'){
     s.ball=f.from;s.strokes++;s.notice=k+' · +1 pliktslag'
     return s.strokes>=s.hole.par+5?finish(false):ready()
    }
    if(len(q,s.hole.pin)<.31&&f.roll+f.carry-u<1.6){
     s.ball=s.hole.pin.slice();return finish(true)
    }
    if(k==='Bunker'&&s.lie!=='Bunker'){
     s.ball=q;return s.strokes>=s.hole.par+5?finish(false):ready()
    }
   }
  }
  f.prev=travel;s.ball=s.line(travel/s.length)
  s.y=Math.max(H(...s.ball),f.base+(f.land-f.base)*t+4*s.apex*t*(1-t))
  if(t===1)s.y=H(...s.ball)
  s.trail.push([...s.ball,s.y]);if(s.trail.length>16)s.trail.shift()
  if(r===1)return s.strokes>=s.hole.par+5?finish(false):ready()
 }
 setup(index)
 return Object.assign(s,{adjust,hit,tick,lieAt:lie,next(){if(s.phase==='score'&&!s.done)setup(s.index+1)}})
}
// The same camera, terrain and shadows as free driving.
export function golfView(T,scene,cam,H){
 const group=parent=>{const g=new T.Group();parent.add(g);return g}
 const root=group(scene),player=group(root),torso=group(player),swing=group(torso)
 const box=new T.BoxGeometry(),round=new T.DodecahedronGeometry(.5,1)
 function part(parent,color,x,y,z,w,h,d,geo=box,lit=true){
  const m=new T.Mesh(geo,lit?new T.MeshLambertMaterial({color,flatShading:true}):new T.MeshBasicMaterial({color}))
  parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=lit;return m
 }
 const chalk=0xfffdf1,navy=0x152636,skin=0xd59667,top=0x165555,lime=0xd6ff36
 for(let k of [-1,1]){
  part(player,navy,k*.21,.48,-1,.19,.85,.23).rotation.z=k*.087
  part(player,chalk,k*.25,.095,-.936,.22,.14,.4)
  part(player,navy,k*.25,.041,-.936,.225,.042,.41)
 }
 part(player,navy,0,.89,-1,.54,.24,.31)
 part(player,0x96673b,0,.99,-1,.55,.055,.32)
 torso.position.set(0,1,-1)
 part(torso,top,0,.27,.078,.558,.59,.35).rotation.x=.22
 part(torso,skin,0,.592,.15,.17,.19,.18)
 part(torso,skin,0,.77,.21,.33,.41,.37,round).rotation.x=.38
 part(torso,0x503329,0,.797,.096,.32,.32,.24,round)
 part(torso,chalk,0,.91,.2,.39,.2,.43,round)
 part(torso,chalk,0,.855,.405,.32,.034,.23).rotation.x=.32
 swing.position.set(0,.48,.12)
 for(let k of [-1,1]){
  const arm=part(swing,skin,k*.151,-.27,.205,.135,.675,.132)
  arm.rotation.set(-.6,0,-k*.68)
  part(swing,top,k*.259,-.074,.065,.222,.31,.259).rotation.x=-.48
 }
 part(swing,chalk,0,-.52,.38,.215,.21,.176,round)
 part(swing,0xa9bbc0,0,-.944,.586,.035,1.08,.035).rotation.x=-.42
 part(swing,navy,0,-.56,.418,.061,.3,.061).rotation.x=-.42
 const head=part(swing,navy,0,-1.383,.876,.175,.145,.286,round)
 for(let k of [-1,1])part(player,0x405e2d,k*.25,.005,-.925,.305,.036,.49,round,false)
 const orb=part(root,0xffffff,0,0,0,.147,.147,.147,round,false)
 const others=Array.from({length:3},()=>part(root,0xffffff,0,0,0,.147,.147,.147,round,false))
 const shadow=part(root,0x395333,0,0,0,.21,.019,.19,round,false)
 const dots=Array.from({length:25},()=>part(root,lime,0,0,0,1,1,1,round,false))
 const target=new T.Vector3()
 root.visible=false
 return function place(s){
  root.visible=!!s
  if(!s)return
  let [x,z]=s.ball,[u,v]=s.hole.pin,c=Math.cos(s.aim),a=Math.sin(s.aim),flight=s.phase==='flight',putt=s.club===5
  const moving=flight?Math.min(1,s.shot.time*2,Math.max(0,(s.shot.air+s.shot.ground-s.shot.time)*1.5)):0
  const height=s.y+.115,back=(putt?3.95:5.1)+moving*(putt?1:6),up=(putt?2.8:2.44)+moving*(putt?1:4.8)
  const yaw=s.aim-(putt?.086:.133)*(1-moving),cx=Math.cos(yaw),cz=Math.sin(yaw)
  const dx=x-cx*back,dz=z-cz*back
  cam.position.set(dx,Math.max(H(dx,dz)+1.2,height+up),dz)
  cam.fov=innerWidth<innerHeight?65:53
  let pitch=Math.atan2(cam.position.y-height,back)-(innerHeight<500||innerWidth<600?.025:.119)
  cam.lookAt(dx+cx,cam.position.y-Math.tan(pitch),dz+cz)
  const [bx,bz]=flight?s.shot.from:s.ball
  player.visible=s.phase==='ready'||s.phase==='swing'||flight&&s.shot.time<.54
  player.position.set(bx,H(bx,bz)+.048,bz);player.rotation.y=-s.aim
  const t=s.phase==='swing'?s.timer/.44:0
  swing.rotation.z=-.266-(putt?.35:1.85)*Math.sin(t*Math.PI)*(1.3-.6*t)+(flight?(putt?.42:2.07)*Math.min(1,s.shot.time*4):0)
  head.scale.x=putt?.078:.175
  orb.material.color.set(s.color||0xffffff)
  others.forEach((m,i)=>{
   const o=s.others?.[i]
   m.visible=!!o&&Math.hypot(x-o.q[0],z-o.q[1])>.16
   if(m.visible){m.material.color.set(o.color);m.position.set(o.q[0],H(...o.q)+.115,o.q[1])}
  })
  orb.visible=shadow.visible=!s.sunk
  orb.position.set(x,height,z);shadow.position.set(x,H(x,z)+.062,z)
  orb.scale.setScalar(.147+.15*moving)
  dots.forEach((m,i)=>{
   let q=(i+1)/dots.length,trail=s.trail[s.trail.length-2-i]
   m.visible=flight?!!trail:s.phase==='ready'
   if(!m.visible)return
   let [X,Z,Y]=flight?trail:s.line(q*q)
   let r=Math.min(1,q*q/(s.carry||1)),size=flight?.145*(1-q):.049+Math.hypot(X-x,Z-z)*.0046
   m.position.set(X,flight?Y+.11:H(X,Z)+.095+(putt?0:1.25*s.apex*r*(1-r)),Z)
   m.scale.setScalar(i===24&&!flight?size*2:size)
   m.material.color.set(flight?0xffffff:lime)
  })
  cam.updateMatrixWorld();cam.updateProjectionMatrix()
  target.set(u,H(u,v)+4.2,v).project(cam)
  s.pinScreen=target
 }
}
// Players share one course and wind. Each owns their ball, club, aim and score.
export function golfMatch(D,H,{names=['Spelare 1'],tee=55,order=[0,1,2,3,4,5,6,7,8]}={}){
 const colors=['#d6ff36','#59d9ff','#ff9976','#e2a2ff']
 const players=names.map((name,i)=>({name:name.trim().slice(0,14)||'Spelare '+(i+1),color:colors[i],scores:[],total:0,relative:0}))
 const match={players,tee,order,at:0,turn:0,complete:false,done:false}
 function focus(i){
  match.turn=i
  match.active=players[i].ball
  const s=match.active
  s.color=players[i].color
  s.others=players.filter(p=>p!==players[i]&&p.ball.phase!=='score'&&p.ball.strokes).map(p=>({q:p.ball.ball,color:p.color}))
 }
 function setup(){
  match.complete=false
  for(const p of players)p.ball=golfRound(D,H,order[match.at],true,tee)
  focus(match.at%players.length)
 }
 function update(dt){
  const s=match.active
  if(match.complete||s.phase==='ready')return false
  s.tick(dt)
  if(s.phase!=='score'&&s.phase!=='ready')return false
  if(s.phase==='score'){
   const p=players[match.turn]
   p.scores.push(s.strokes);p.total+=s.strokes;p.relative+=s.strokes-s.hole.par
  }
  for(let n=1;n<=players.length;n++){
   const j=(match.turn+n)%players.length
   if(players[j].ball.phase==='ready'){focus(j);return true}
  }
  match.complete=true
  match.done=match.at===order.length-1
  if(match.done){
   const lowest=Math.min(...players.map(p=>p.total))
   match.winners=players.filter(p=>p.total===lowest)
  }
  return true
 }
 function next(){if(!match.complete||match.done)return;match.at++;setup()}
 setup()
 return Object.assign(match,{update,next})
}
// The click samples the last visible needle, including on slow displays.
export function swingMeter(){
 const meter={phase:0,dir:-1,speed:-1}
 let t=0
 const miss=x=>Math.sign(x)*Math.max(0,Math.abs(x)-.18)/.82
 function reset(){meter.phase=t=0;meter.dir=meter.speed=-1}
 function tick(dt){
  if(!meter.phase)return
  t+=dt
  const p=(t/(meter.phase===1?1.32:1.16))%2
  meter[meter.phase===1?'dir':'speed']=1-2*Math.abs(p-1)
 }
 function press(putt=false){
  if(meter.phase<2){meter.phase++;t=0;return null}
  const x=miss(meter.dir),v=miss(meter.speed)
  reset()
  return {offset:x*(putt?.086:.133),scale:1+v*(v<0?.29:.19)}
 }
 return Object.assign(meter,{reset,press,tick})
}
export function golfControls(D,H,$,P,leave){
 const panel=$('gShade'),canvas=$('gMap'),ctx=canvas.getContext('2d')
 const text=(id,value)=>{let el=$(id);if(el.textContent!==value)el.textContent=value}
 const metres=n=>(n<30?n.toFixed(1).replace('.',','):Math.round(n))+' m'
 const rel=n=>n>0?'+'+n:n===0?'E':String(n)
 let s,held={},drag=null,mode='',last=''
 let match,settings,config,noticeTime=0,notice='',recordMessage=''
 const palette=['#d6ff36','#59d9ff','#ff9976','#e2a2ff']
 const fields=palette.map((tint,i)=>{
  const el=document.createElement('input')
  el.type='text';el.autocomplete='off';el.placeholder='Spelare '+(i+1);el.maxLength=14
  el.style.setProperty('--tint',tint);el.setAttribute('aria-label','Namn på spelare '+(i+1))
  $('gNames').append(el);return el
 })
 for(let i=1;i<=9;i++){let b=document.createElement('button');b.textContent=i;$('gSingle').append(b)}
 function group(id,value,fn){
  Array.from($(id).children).forEach((el,i)=>{
   el.setAttribute('aria-pressed',String(i===value));el.onclick=()=>{fn(i);redraw()}
  })
 }
 function overview(){
  const c=$('gOverview').getContext('2d')
  c.clearRect(0,0,840,760)
  const pt=([x,z])=>[x-1547,z-331]
  for(let [p,k] of D.golf){
   c.beginPath();p.forEach(q=>c.lineTo(...pt(q)));c.closePath()
   c.fillStyle=['#306142','#5e9d55','#a3cc63','#268eb2','#f4c996','#8eb765'][k];c.fill()
  }
  for(const [i,h] of D.course.holes.entries()){
   const [x,y]=pt(h.tees[config.tee].tee),[u,v]=pt(h.pin)
   c.globalAlpha=config.order.includes(i)?1:.28
   c.beginPath();c.moveTo(x,y)
   if(h.via)c.lineTo(...pt(h.via))
   c.lineTo(u,v);c.setLineDash([6,7]);c.lineWidth=3;c.strokeStyle='#e2f0c3';c.stroke();c.setLineDash([])
   c.beginPath();c.arc(x,y,8,0,Math.PI*2);c.fillStyle='#d6ff36';c.fill()
   c.beginPath();c.arc(u,v,22,0,Math.PI*2);c.fillStyle='#10242b';c.fill()
   c.strokeStyle='#f0fff2';c.lineWidth=2;c.stroke()
   c.fillStyle='white';c.font='bold 26px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,u,v+1)
  }
  c.globalAlpha=1
 }
 function redraw(){
  const {count,round,hole,tee}=config
  config.order=round===0?[0,1,2,3,4,5,6,7,8]:round===1?[0,3,8]:[hole]
  group('gCount',count-1,i=>config.count=i+1)
  group('gRounds',round,i=>config.round=i)
  group('gSingle',hole,i=>config.hole=i)
  group('gTees',[41,47,55].indexOf(tee),i=>config.tee=[41,47,55][i])
  $('gNames').hidden=count===1
  fields.forEach((f,i)=>f.hidden=i>=count)
  $('gSingle').hidden=round!==2
  const holes=config.order.map(i=>D.course.holes[i])
  text('gMeta',(round===0?'Alla nio hål':round===1?'Hål 1, 4 och 9':'Hål '+(hole+1))+'  ·  Par '+holes.reduce((n,h)=>n+h.par,0)+'  ·  '+holes.reduce((n,h)=>n+h.tees[tee].length,0).toLocaleString('sv-SE')+' m')
  text('gBegin',count>1?'Starta matchen':round===2?'Spela hålet':'Starta rundan')
  overview()
 }
 function lobby(){
  blur();mode='setup';panel.hidden=true;$('gSetup').hidden=false
  config={count:settings?.names.length||1,round:settings?.round??0,hole:settings?.hole??0,tee:settings?.tee||55}
  if(!s)s=P.golf=golfRound(D,H)
  redraw();$('gLobby').scrollTop=0
 }
 function closePanel(){document.activeElement?.blur();mode='';panel.hidden=true;$('gSetup').hidden=true;blur()}
 const meter=swingMeter()
 let timingResult=''
 function blur(){
  held={};drag=null;meter.reset();last='';$('gTiming').hidden=true
 }
 function animateMeter(){
  $('gArrow').style.left=((1+meter.dir)*50)+'%'
  $('gNeedle').style.bottom=((1+meter.speed)*50)+'%'
 }
 function strike(){
  held={};drag=null;last='';notice='';noticeTime=0
  const shot=meter.press(s.club===5)
  if(shot){
   $('gTiming').hidden=true
   timingResult=shot.offset===0&&shot.scale===1?'Perfekt träff!':[
    shot.offset<0?'Vänster':shot.offset>0?'Höger':'Rakt',
    shot.scale===1?'rätt fart':(shot.scale>1?'+':'')+Math.round((shot.scale-1)*100)+' % längd'
   ].join('  ·  ')
   return s.hit(shot.offset,shot.scale)
  }
  const speed=meter.phase===2
  $('gTiming').hidden=false;$('gTiming').classList.toggle('speed',speed)
  text('gStep',speed?'2 / 2   Svingfart':'1 / 2   Riktning')
  text('gTip',speed?'Lås i grönt. Upp ger mer längd.':'Lås i mitten för ett rakt slag.')
  animateMeter()
 }
 // William 0.253: runda mot en kompis (inbjudan: mot.js). Båda går samma hål samtidigt på var sin skärm, och den med minst slag vinner
 let duell=null,duellHor=false
 const M=()=>globalThis.KVMOT,skickaD=(...a)=>duell&&globalThis.KVM?.x.send(duell.mot,'gd',JSON.stringify([...a]))
 const fritt=q=>String(q).slice(0,24)
 function duellText(){
  if(!duell)return ''
  const d=duell,g=golfers().find(q=>q[0]===d.namn)
  if(d.res)return d.res
  return d.min==null?'Du spelar mot '+d.namn+(M()?.stall('golf',d.namn).some(Boolean)?' · ställningen är '+M().rad('golf',d.namn):''):'Väntar på '+d.namn+(g?' · hål '+(g[1][0]+1)+', '+(g[1][7]+(g[1][5]===3?0:g[1][6]))+' slag':'')
 }
 function duellKlar(gav){
  const d=duell;if(!d||d.res||!gav&&(d.min==null||d.andra==null))return
  const vann=gav||d.min<d.andra,lika=!gav&&d.min===d.andra
  if(lika)d.res='Lika mot '+d.namn+' · '+d.min+' slag var'
  else{const r=M().spara('golf',d.namn,vann);d.res=(gav?d.namn+' lämnade rundan, du vann':(vann?'Du vann mot '+d.namn:d.namn+' vann')+' · '+d.min+' mot '+d.andra+' slag')+' · ställningen är '+r.join('–')}
  globalThis.notify?.(d.res);if(mode==='score'&&match?.done)text('gBest',d.res)
 }
 function duellSlapp(){if(duell&&!duell.res){if(duell.min==null){skickaD('l');M()?.spara('golf',duell.namn,false)}}duell=null}
 function lyssna(){
  const x=globalThis.KVM?.x;if(duellHor||!x?.on)return;duellHor=true
  x.on(d=>{if(d.k!=='gd'||!duell||d.from!==duell.mot)return;let a;try{a=JSON.parse(d.text)}catch{return}
   if(a?.[0]==='k'&&Number.isFinite(a[1])){duell.andra=a[1];duellKlar()}else if(a?.[0]==='l')duellKlar(true)})
 }
 function starta(o){   // o = {mot,namn,d:{r,h,t}}
  duellSlapp();lyssna();const q=o.d||{},tee=[41,47,55].includes(q.t)?q.t:55,round=[0,1,2].includes(q.r)?q.r:1,hole=Math.max(0,Math.min(8,q.h|0))
  config={count:1,round,hole,tee};redraw();duell={mot:o.mot,namn:fritt(o.namn),d:q,min:null,andra:null,res:''};begin()
  notice='Du spelar mot '+duell.namn;noticeTime=3.2
 }
 $('gVan').onclick=()=>M()?.meny('golf')
 function focus(message=''){
  s=P.golf=match.active;last='';blur()
  notice=message;noticeTime=message?2.45:0
  $('gMode').style.setProperty('--tint',s.color)
  const roster=$('gRoster');roster.replaceChildren();netSig=''
  if(match.players.length===1)return
  for(const [i,p] of match.players.entries()){
   const row=document.createElement('div'),name=document.createElement('b'),score=document.createElement('span')
   row.style.setProperty('--tint',p.color);row.className=i===match.turn?'active':''
   name.textContent=(i===match.turn?'▸ ':'')+p.name
   score.textContent=p.ball.phase==='score'?'✓ '+p.ball.strokes:'Slag '+(p.ball.strokes+1)
   row.append(name,score);roster.append(row)
  }
 }
 // Kevin 0.64: golf online. Var och en spelar sin egen boll samtidigt, och listan visar hur det går för alla.
 let netSig=''
 const golfers=()=>globalThis.KVM?.golfers||[]
 const standing=([name,g])=>name+' · hål '+(g[0]+1)+' · '+(g[7]+(g[5]===3?0:g[6]))+' slag'
 function online(){
  const l=golfers(),sig=JSON.stringify(l.map(([n,g])=>[n,g[0],g[5]===3,g[6],g[7]]))
  if(sig===netSig)return;netSig=sig
  const roster=$('gRoster');for(const r of [...roster.querySelectorAll('.net')])r.remove()
  for(const [name,g] of l){
   const row=document.createElement('div'),b=document.createElement('b'),sc=document.createElement('span')
   row.className='net';row.style.setProperty('--tint','#59d9ff');b.textContent=name
   sc.textContent='Hål '+(g[0]+1)+' · '+(g[5]===3?'✓ '+g[6]:'slag '+(g[6]+1))+' · tot '+(g[7]+(g[5]===3?0:g[6]));row.append(b,sc);roster.append(row)}
 }
 // det som de andra får veta: [hål,x,z,y,sikte,läge (0 redo, 1 sving, 2 i luften, 3 klar),slag,total,klara hål,mot par]
 globalThis.KVGOLF={me(){
  if(!P.golf||!match||!s)return 0
  const p=match.players[match.turn],r=v=>Math.round(v*100)/100
  return [s.index,r(s.ball[0]),r(s.ball[1]),r(s.y),r(s.aim),{ready:0,swing:1,flight:2,score:3}[s.phase]??0,s.strokes,p.total,p.scores.length,p.relative]}}
 function begin(){
  if(duell&&duell.min!=null)duell=null
  settings={...config,names:fields.slice(0,config.count).map(f=>f.value.trim()||f.placeholder)}
  match=golfMatch(D,H,settings);recordMessage='';closePanel()
  globalThis.KVM?.x.send('*','golf','')
  focus(match.players.length>1?match.players[0].name+' börjar · Turas om efter varje slag':'')
 }
 $('gBegin').onclick=begin
 $('gCancel').onclick=()=>match?card(match.complete?'score':'menu'):leave()
 function start(){
  match=null;s=null;settings=null
  fields.forEach(f=>f.value='')
  lobby()
 }
 function record(){
  if(!match.done||match.order.length!==9)return
  const key='kvicksund.golf.9.v1'+(match.tee===55?'':'.'+match.tee)
  try{
   const best=Number(localStorage.getItem(key)),low=match.winners[0].total
   if(!best||low<best){localStorage.setItem(key,low);recordMessage='Nytt rekord på tee '+match.tee+'!  '+low+' slag'}
   else recordMessage='Rekord på tee '+match.tee+'  ·  '+best+' slag'
  }catch{recordMessage='Kunde inte spara rekordet i webbläsaren.'}
 }
 function card(type){
  document.activeElement?.blur();blur();mode=type;panel.hidden=false;$('gSetup').hidden=true;$('gCard').scrollTop=0
  const grid=$('gGrid'),score=type==='score',help=type==='help',done=match.done
  const n=s.index+1,delta=s.strokes-s.hole.par,group=match.players.length>1
  const name=!s.sunk?'Slaggräns':s.strokes===1?'Hole in one!':({'-3':'Albatross','-2':'Eagle','-1':'Birdie',0:'Par',1:'Bogey',2:'Dubbelbogey'})[delta]||rel(delta)+' mot par'
  const winner=done&&group?(match.winners.length>1?'Delad seger!':match.winners[0].name+' vann!'):''
  text('gEyebrow','KVICKSUND GK  /  TEE '+match.tee+'  /  HÅL '+n)
  text('gTitle',help?'Så spelar du':done&&group?winner:score?(group?'Hål '+n+' klart':done&&match.at?'Rundan klar!':name):'Scorekort')
  const p=match.players[match.turn]
  text('gSummary',help?'Dra eller tryck A och D för att sikta. F siktar mot flaggan. Byt klubba med Q och E. Ändra styrkan med reglaget eller W och S. Tryck Slå eller mellanslag för att starta. Tryck igen i det gröna för att låsa riktningen och en tredje gång för svingfarten. Över mitten ger mer längd, under ger mindre. Esc avbryter före slaget. Den gula ringen visar ungefär var bollen stannar. Tänk på vinden och greenens lutning. Vatten och slag utanför banan ger ett pliktslag. Vid fem över par går du vidare.':done&&group?match.winners.map(q=>q.name).join(' och ')+'  ·  '+match.winners[0].total+' slag':score&&!group?'Hål '+n+'  ·  '+p.ball.strokes+' slag  ·  Totalt '+p.total+' slag ('+rel(p.relative)+')':group?'Ni turas om efter varje slag. Lägst antal slag vinner.':'Hål '+n+'  ·  Par '+s.hole.par+'  ·  '+s.hole.length+' m')
  grid.replaceChildren();grid.style.setProperty('--holes',match.order.length)
  function cell(value,cls='',tint){
   const el=document.createElement('span');el.textContent=value;el.className=cls
   if(tint){el.style.setProperty('--tint',tint);el.title=value}
   grid.append(el)
  }
  if(!help){
   cell('Hål');for(const j of match.order)cell(j+1,j===s.index?'on':'');cell('Tot')
   cell('Par');for(const j of match.order)cell(s.holes[j].par);cell(match.order.reduce((n,j)=>n+s.holes[j].par,0))
   for(let player of match.players){
    cell(group?player.name:'Slag','person',player.color)
    match.order.forEach((j,i)=>{
     let strokes=player.scores[i],par=s.holes[j].par
     cell(strokes??(i===match.at?player.ball.strokes:'–'),strokes?(strokes<par?'below':strokes>par?'above':''):'')
    })
    cell(player.total+(player.ball.phase==='score'?0:player.ball.strokes),done&&match.winners.includes(player)?'won':'')
   }
  }
  text('gBest',!help&&duell?duellText():!help&&golfers().length?(done?'Resultat online: ':'Online just nu: ')+[...(done?[(globalThis.KVM?.x.name||'Du')+' '+match.players[0].total+' slag']:[]),...golfers().map(standing)].join('  ·  '):help?'Ge skärmen till nästa spelare när namnet byts. Banan bygger på OpenStreetMap och längder från Caddee. Utslag och bunkrar är uppskattade.':recordMessage||(done?'Rekord sparas för hela niohålsrundor.':score?'Nästa utslag på hål '+(match.order[match.at+1]+1)+'  ·  '+match.players[(match.at+1)%match.players.length].name:'Välj Ny runda för att byta spelare, hål eller tee.'))
  text('gNext',!score?'Fortsätt spela':done?duell?'Bjud på revansch':'Spela igen':'Nästa hål  ›  '+(match.order[match.at+1]+1))
  $('gNext').onclick=()=>{
   if(done){if(duell){const q=duell;return M()?.bjudNamn('golf',q.mot,q.d)}config=settings;match=golfMatch(D,H,settings);recordMessage='';closePanel();focus();return}
   if(score){match.next();focus()}
   closePanel()
  }
  text('gSelect','Ny runda')
  $('gSelect').onclick=()=>{duellSlapp();lobby()}
 }
 function course(){
  const [x,z]=s.ball,[u,v]=s.hole.pin,d=Math.hypot(u-x,v-z)
  let a=Math.atan2(v-z,u-x),c=Math.cos(a),r=Math.sin(a),scale=372/Math.max(28,d)
  const pt=([X,Z])=>[150+((Z-z)*c-(X-x)*r)*scale,255+(d*.5-(X-x)*c-(Z-z)*r)*scale]
  ctx.clearRect(0,0,300,510)
  for(const [p,k] of D.golf){
   ctx.beginPath();p.forEach(q=>ctx.lineTo(...pt(q)));ctx.closePath()
   ctx.fillStyle=['#23553d','#509657','#99cd62','#2495b6','#f3d09c','#71ac53'][k];ctx.fill()
  }
  const dot=(q,size,col,outline)=>{
   ctx.beginPath();ctx.arc(...pt(q),size,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()
   if(outline){ctx.strokeStyle=outline;ctx.lineWidth=4;ctx.stroke()}
  }
  if(s.phase==='ready'){
   ctx.beginPath();ctx.moveTo(...pt(s.ball))
   for(let i=1;i<=30;i++)ctx.lineTo(...pt(s.line(i/30)))
   ctx.setLineDash([9,6]);ctx.strokeStyle='#e2ff69';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([])
   dot(s.end,12,'#233c38a0','#d6ff36')
  }
  let [X,Y]=pt(s.hole.pin)
  dot(s.hole.pin,7,'#102321','#fff')
  ctx.fillStyle='white';ctx.fillRect(X-2,Y-44,4,43)
  ctx.beginPath();ctx.moveTo(X+2,Y-44);ctx.lineTo(X+34,Y-34);ctx.lineTo(X+2,Y-23);ctx.fillStyle='#ff6133';ctx.fill()
  for(const o of s.others||[])dot(o.q,9,o.color,'#0d272c')
  for(const [,g] of golfers())if(g[0]===s.index&&g[5]!==3)dot([g[1],g[2]],9,'#59d9ff','#0d272c')
  dot(s.ball,10,s.color||'white','#0d272c')
 }
 function tap(key){
  if(mode){
   if(mode==='setup'){
    if(key==='Escape')$('gCancel').click()
    if(key==='Enter'||key==='Space')begin()
    return
   }
   if(key==='Escape')mode==='score'?leave():closePanel()
   else if(['Enter','Space'].includes(key))$('gNext').click()
   return
  }
  if(key==='Escape')return meter.phase?blur():card('menu')
  if(s.phase!=='ready')return
  if(key==='Space'||key==='Enter')return strike()
  if(meter.phase)return
  if(key==='KeyF')s.adjust(Math.atan2(s.hole.pin[1]-s.ball[1],s.hole.pin[0]-s.ball[0])-s.aim,0)
  else if(key==='KeyQ'||key==='KeyE')s.adjust(0,0,key==='KeyQ'?-1:1)
  else if(['KeyA','KeyD','KeyW','KeyS'].includes(key)){
   held[key]=0;s.adjust(key==='KeyA'?-.006:key==='KeyD'?.006:0,key==='KeyW'?1:key==='KeyS'?-1:0)
  }
 }
 const code=e=>({ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW',ArrowDown:'KeyS'})[e.code]||e.code
 function key(e,down){
  if(!down){delete held[code(e)];return}
  if(e.code==='Tab')return
  if(e.target.tagName==='INPUT'&&e.target.type==='text'){
   if(e.code==='Enter'||e.code==='Escape'){e.preventDefault();e.target.blur();tap(e.code)}
   return
  }
  if(e.code==='Enter'&&e.target.tagName==='BUTTON'&&$('golf').contains(e.target)&&e.target.offsetWidth)return
  e.preventDefault();if(!e.repeat)tap(code(e))
 }
 for(let b of document.querySelectorAll('[data-g]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);tap(b.dataset.g)}
  b.onlostpointercapture=()=>delete held[b.dataset.g]
  b.onclick=e=>{if(!e.detail){tap(b.dataset.g);delete held[b.dataset.g]}}
 }
 $('gSlider').oninput=e=>!meter.phase&&s.adjust(0,Number(e.target.value)-s.power)
 $('gStrike').onclick=()=>tap('Space')
 const lamna=leave;leave=()=>{duellSlapp();lamna()}
 $('gExit').onclick=$('gBack').onclick=()=>leave()
 $('gMenu').onclick=()=>card('menu')
 $('gHelp').onclick=()=>card('help')
 $('golf').onpointerdown=e=>{
  if(mode||meter.phase||e.target!==$('golf')||s.phase!=='ready')return
  e.target.setPointerCapture(e.pointerId);drag=e.clientX
 }
 $('golf').onpointermove=e=>{if(drag!==null){s.adjust((e.clientX-drag)*.002,0);drag=e.clientX}}
 $('golf').onlostpointercapture=()=>drag=null
 function update(dt){
  if(mode)return
  if(meter.phase){meter.tick(dt);animateMeter();return}
  if(noticeTime>0&&(noticeTime-=dt)<=0){notice='';last=''}
  for(let k in held){
   held[k]+=dt
   if(held[k]<.2)continue
   if(k==='KeyW'||k==='KeyS'){
    let n=Math.floor((held[k]-.2)*46);held[k]-=n/46;s.adjust(0,k==='KeyS'?-n:n)
   }else s.adjust((k==='KeyA'?-1:1)*dt*Math.min(1.7,held[k]**2+.15),0)
  }
  const before=match.turn
  if(!match.update(dt))return
  if(s.phase==='score'&&s.sunk&&s.strokes===1)globalThis.KVach?.('hio')   // William 0.253
  const p=match.players[before],after=match.players[match.turn]
  if(match.complete){record();if(match.done&&duell&&duell.min==null){duell.min=match.players[0].total;skickaD('k',duell.min);duellKlar()}return card('score')}
  const result=s.phase==='score'?p.name+' · '+s.strokes+' slag':s.notice
  focus(match.players.length===1?'':(result?result+'  /  ':'')+after.name+' slår nu')
 }
 function paint(){
  if(match)online()
  if(duell&&!duell.res&&duell.min!=null&&mode==='score')text('gBest',duellText())
  if(mode)return
  const ready=s.phase==='ready',putt=s.club===5,d=Math.hypot(s.ball[0]-s.hole.pin[0],s.ball[1]-s.hole.pin[1])
  let pt=s.pinScreen,pin=$('gPin')
  pin.hidden=!pt||pt.z>1||Math.abs(pt.x)>.95||Math.abs(pt.y)>.82||!ready
  if(!pin.hidden){
   pin.style.left=(pt.x+1)*50+'%';pin.style.top=(1-pt.y)*50+'%'
   text('gPin',metres(d))
  }
  const signature=[s.phase,s.index,s.club,s.power,s.aim,s.strokes,s.practice,...golfers().map(q=>(q[1][1]|0)+','+(q[1][2]|0))].join('/')
  if(ready&&signature===last)return
  last=signature
  course()
  text('gMode',(match.players.length>1?match.players[match.turn].name:'KVICKSUND GK')+'  ·  TEE '+match.tee)
  text('gHole','Hål '+(s.index+1)+'  ·  Par '+s.hole.par+'  ·  '+s.hole.length+' m')
  text('gTotal',rel(match.players[match.turn].relative))
  text('gNote',ready?(meter.phase?'':notice||s.notice):timingResult)
  text('gLie',(ready?'Slag '+(s.strokes+1)+' · '+s.lie:'Slag '+s.strokes)+'  /  '+metres(d)+' kvar')
  text('gWind',putt?Math.abs(s.drift)<.15?'Rak putt':s.drift>0?'Lutning →':'Lutning ←':(s.wind>0?'Vind → ':'Vind ← ')+Math.abs(s.wind).toFixed(1).replace('.',',')+' m/s')
  text('gClub',s.clubs[s.club][0]);text('gPct',s.power+' %');text('gRange','≈ '+metres(s.length))
  $('gSlider').value=s.power
  text('gStrike',meter.phase===1?'Lås sikte':meter.phase===2?'Lås fart':ready?putt?'Putta':'Slå':s.phase==='swing'?'Sving':putt?'Rullar':'I spel')
  $('gStrike').disabled=!ready;$('gSlider').disabled=!ready||!!meter.phase
 }
 return {start,starta,key,blur,paint,update,val:()=>({r:config?.round??1,h:config?.hole??0,t:config?.tee??55})}
}
