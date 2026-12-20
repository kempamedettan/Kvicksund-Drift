export function life(T,scene,D,cube,ball,heightAt){
 function group(){let g=new T.Group();scene.add(g);return g}
 const colors=new Map()
 function piece(g,x,y,z,w,h,d,c,round=false){
  if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c}))
  let m=new T.Mesh(round?ball:cube,colors.get(c))
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;g.add(m);return m
 }
 function route(p){
  let lines=[],length=0
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[u,v]=p[i],d=Math.hypot(u-x,v-z)
   if(d===0)continue
   lines.push([length,x,z,(u-x)/d,(v-z)/d]);length+=d
  }
  function at(t){
   let i=lines.length-1
   while(i>0&&lines[i][0]>t)i--
   let [k,x,z,c,s]=lines[i]
   return [x+c*(t-k),z+s*(t-k)]
  }
  return {length,at}
 }
 let rail=route(D.train),trains=[]
 const stop=route(D.train.slice(0,D.train.findIndex(([x,z])=>z>0&&x>40)+0).concat([[58.13,-26]])).length
 const dwell=12,ramp=11,period=dwell+ramp+rail.length/24
 function journey(t){
  let q=(t%period+period)%period
  if(q<dwell)return 0
  if(q<dwell+ramp)return 12*(q-dwell)**2/ramp
  if(q>period-ramp)return rail.length-12*(period-q)**2/ramp
  return 24*(q-dwell-ramp/2)
 }
 for(let j=0;j<2;j++)for(let n=0;n<4;n++){
  let g=group(),paint=j?0x14748e:0x264278
  piece(g,0,1.94,0,2.95,2.91,16.9,0xedeee9)
  piece(g,0,2.38,0,3.01,1.04,16.97,0x243848)
  piece(g,0,1.11,0,3.04,.5,16.91,paint)
  piece(g,0,3.57,0,2.54,.35,14.4,0x8e989e)
  for(let sign of [-1,1]){
   piece(g,0,.47,sign*5.7,2.66,.94,3.9,0x333b42)
   for(let f=-6;f<7;f+=2)piece(g,1.51*sign,2.31,f,.05,1.22,.19,0xf6f7ed)
   piece(g,1.51*sign,1.82,-6.79,.075,2.67,1.33,paint)
   piece(g,sign,1.37,-8.49,.47,.36,.15,0xffffbf)
  }
  trains.push({g,j,n})
 }
 // Simplified sector light on Kattskär, OSM 11336027442.
 const beacon=group()
 beacon.position.set(2165.94,heightAt(D,2165.94,-493.87),-493.87)
 piece(beacon,0,.24,0,3.8,.74,3.8,0x848582)
 piece(beacon,0,2.52,0,1.59,4.36,1.59,0xfffaeb)
 piece(beacon,0,3.25,0,1.63,.69,1.63,0x953c30)
 piece(beacon,0,4.78,0,2.25,.25,2.25,0x2d3e48)
 const lens=piece(beacon,0,5.38,0,1.33,.96,1.33,0xeafdfa)
 lens.material=new T.MeshBasicMaterial({color:0xffffff})
 piece(beacon,0,5.95,0,1.76,.21,1.76,0x973935)
 let boats=[]
 for(let [i,path] of [[[-780,-350],[-350,-290],[70,-285],[350,-385],[1200,-560]],[[100,-482],[540,-823],[820,-550]],[[330,-340],[550,-461],[900,-716]],[[-645,-504],[-410,-350],[-196,-266]],[[1556,-618],[1994,-653],[2260,-645],[2480,-562],[2780,-572]],[[2188,-1285],[2305,-1076],[2347,-806],[2410,-689]]].entries()){
  let g=group(),jet=i%2===1,c=[0x28738b,0xff9834,0x9a3225,0xe4f146,0x245162,0x009d9b][i]
  piece(g,0,.36,0,2.55,.94,6,0xfff7e3)
  piece(g,0,.28,-2.62,2.73,1.35,3.7,0xfff7e3,true)
  piece(g,0,.73,0,2.61,.32,6.2,c)
  piece(g,0,1.17,0,1.97,.91,2.63,0x29465a)
  if(jet){
   piece(g,0,1.94,.37,1.1,2.14,1.35,0xff7626,true)
   piece(g,0,3.2,.04,1.08,1.14,1.1,0x161b2b,true)
   g.scale.setScalar(.52)
  }else{
   piece(g,0,1.71,0,2.17,.23,3.06,0xfffcf0)
   piece(g,0,2.25,.78,.08,1.27,.1,0x293042)
  }
  for(let s of [-1,1])piece(g,s*2,.03,6,.45,.15,9,0xc0ebe4).rotation.y=s*.35
  boats.push({g,r:route(path),i})
 }
 let birds=[]
 for(let i=0;i<20;i++){
  let g=group(),wings=[]
  piece(g,0,0,0,.3,.28,.92,0xfffdf4,true)
  for(let s of [-1,1]){
   let m=piece(g,s*.53,0,0,1.13,.09,.38,0xf6f6eb)
   wings.push([m,s]);piece(g,s*1.05,0,0,.23,.09,.32,0x283644)
  }
  birds.push({g,wings,i})
 }
 let gull=group(),feathers=group()
 piece(gull,0,0,0,.24,.21,.56,0xf6f5ea,true)
 piece(gull,0,.07,.27,.15,.15,.17,0xfaf7ed,true)
 piece(gull,0,.055,.39,.069,.056,.11,0xf9aa24)
 for(let s of [-1,1])piece(gull,s*.33,0,0,.56,.05,.22,0xf8f7ea)
 for(let i=0;i<11;i++)piece(feathers,0,0,0,.04,.018,.16,0xfffcf4,true)
 let splash=group()
 for(let n=0;n<70;n++)piece(splash,0,0,0,1,1,1,n%3?0xe8feff:0x72d0e4,true)
 const walkers=[]
 function person(index,player=false){
  const g=group(),legs=[],arms=[]
  const top=player?0x183757:[0xcc4a2a,0x346897,0xeaab32,0xd7e3ed,0x376859,0x733868,0x11858e][index%7]
  const skin=[0xc6845a,0xe6b184,0x86543a,0xe2a276][index%4]
  const hair=[0x563421,0x211d1c,0xcc9334,0x553320][(index*3)%4]
  const pants=player?0x222837:index%3?0x29354a:0x594e42
  const accent=player?0xcff73b:0xf2eee6
  function joint(parent,x,y,z=0){
   let pivot=new T.Group();pivot.position.set(x,y,z);parent.add(pivot);return pivot
  }
  for(let k of [-1,1]){
   const hip=joint(g,k*.102,.874),arm=joint(g,k*.249,1.35)
   piece(hip,0,-.212,0,.172,.434,.19,pants)
   const knee=joint(hip,0,-.42)
   piece(knee,0,-.187,0,.145,.38,.16,pants)
   piece(knee,0,-.378,.04,.162,.102,.3,player?0xe8edeb:0x423e38)
   piece(knee,0,-.422,.043,.168,.034,.305,accent)
   piece(arm,0,-.147,0,.137,.327,.182,top)
   piece(arm,0,-.098,0,.141,.04,.185,accent)
   const elbow=joint(arm,0,-.29)
   piece(elbow,0,-.123,0,.119,.265,.133,player||index%2?top:skin)
   piece(elbow,0,-.297,0,.119,.153,.136,skin,true)
   legs.push([hip,knee,k]);arms.push([arm,k,elbow])
  }
  piece(g,0,1.12,0,.409,.554,.277,top)
  piece(g,0,.889,0,.426,.081,.29,pants)
  piece(g,0,1.289,.146,.392,.042,.016,accent)
  if(!player)piece(g,0,1.14,.145,.013,.446,.013,0x293341)
  piece(g,0,1.412,0,.16,.154,.16,skin)
  const head=joint(g,0,1.55)
  piece(head,0,0,0,.303,.351,.322,skin,true)
  piece(head,0,.112,-.032,.334,.194,.337,hair,true)
  for(let k of [-1,1]){
   piece(head,.148*k,-.004,0,.044,.075,.069,skin,true)
   piece(head,.056*k,.006,.136,.024,.024,.025,0x253339)
  }
  if(player||index%3===0){
   piece(head,0,.15,-.005,.34,.147,.36,top,true)
   piece(head,0,.127,.144,.303,.03,.24,accent)
  }else if(index%3===1)piece(head,0,-.025,-.15,.282,.318,.156,hair,true)
  if(!player&&index%2===0)piece(g,0,1.165,-.17,.339,.411,.159,0x584135,true)
  g.scale.setScalar(player?1.035:.91+.034*(index%5))
  return {g,legs,arms,head,index}
 }
 // Isak 0.58: tryck på merch-kläderna (köps i telefonens shop, se MERCH i game.js). Kläderna är st=[tröja,byxor,skor,keps]
 // i färg, och st[4] är trycken som text: "tröja.byxor.skor.keps", till exempel "olken...keps". Trycken sitter som
 // tunna skyltar med text framför bitarna på gubben, och ritas en gång per tryck på en canvas.
 const PRINTS={
  olken:{part:0,lines:['I ♥','OLLKEN']},
  kv:{part:0,lines:['I ♥','KVICKSUND']},
  kvd:{part:0,lines:['JAG ♥','KVICKSUND','DRIFT']},
  byx:{part:1,lines:['KVICKSUND'],side:true},
  sko:{part:2,stripe:true},
  keps:{part:3,lines:['KVD']},
 }
 const printMats=new Map()
 function printMat(id){
  if(printMats.has(id))return printMats.get(id)
  const p=PRINTS[id],c=document.createElement('canvas');c.width=256;c.height=p.part===3||p.side?96:256
  const x=c.getContext('2d')
  if(p.stripe){x.fillStyle='#d6ff36';x.beginPath();x.moveTo(10,170);x.quadraticCurveTo(140,200,246,60);x.lineTo(246,110);x.quadraticCurveTo(140,240,10,210);x.fill()}
  else{
   const n=p.lines.length,size=p.part===3?70:p.side?60:Math.min(64,210/n)
   x.textAlign='center';x.textBaseline='middle';x.lineJoin='round'
   p.lines.forEach((t,i)=>{
    const y=c.height/2+(i-(n-1)/2)*size*1.08
    x.font='900 '+size+'px Arial Black,Arial,sans-serif'
    let w=x.measureText(t).width;if(w>240){x.font='900 '+Math.floor(size*240/w)+'px Arial Black,Arial,sans-serif'}
    x.lineWidth=size*.16;x.strokeStyle='#14181d';x.strokeText(t,128,y)
    // hjärtat blir rött, resten vitt
    if(t.includes('♥')){const parts=t.split('♥'),ww=x.measureText(t).width;let cx=128-ww/2;x.textAlign='left'
     for(const [j,s] of [parts[0],'♥',parts[1]].entries()){x.fillStyle=j===1?'#ff3355':'#ffffff';x.fillText(s,cx,y);cx+=x.measureText(s).width}
     x.textAlign='center'}
    else{x.fillStyle='#ffffff';x.fillText(t,128,y)}
   })
  }
  const tex=new T.CanvasTexture(c);tex.anisotropy=4
  const m=new T.MeshLambertMaterial({map:tex,transparent:true,alphaTest:.1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
  printMats.set(id,m);return m
 }
 const plane=new T.PlaneGeometry(1,1)
 function decal(parent,x,y,z,w,h,ry=0,rz=0){const m=new T.Mesh(plane);m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.set(0,ry,rz);m.visible=false;parent.add(m);return m}
 function printOn(body,st){
  const str=typeof st?.[4]==='string'?st[4]:'',cap=!!st?.[3]
  if(body.printSig===str+cap)return
  body.printSig=str+cap
  if(!body.decals){
   const L=body.legs,head=body.head
   body.decals=[
    [decal(body.g,0,1.1,.1395,.3,.3)],
    L.map(([hip,,k])=>decal(hip,0,-.2,.0955,.32,.12,0,k<0?Math.PI/2:-Math.PI/2)).slice(0,1),   // längs ena låret
    L.flatMap(([,knee,k])=>[decal(knee,k*.0815,-.378,.04,.29,.12,k*Math.PI/2)]),
    [decal(head,0,.171,.177,.22,.055)],
   ]
  }
  const ids=str.split('.')
  body.decals.forEach((ms,part)=>{const id=ids[part],p=PRINTS[id]
   for(const m of ms){m.visible=!!p&&p.part===part&&(part!==3||cap);if(m.visible)m.material=printMat(id)}})
 }
 // Swing from the shoulders and hips, with knee recovery after toe-off.
 function pose(body,x,z,y,yaw,phase,stride,run,wave=0){
  let {g,legs,arms,head}=body
  const swing=Math.sin(phase),push=Math.cos(phase),lift=Math.sin(phase*2-.55)
  const lean=.018+run*.135
  g.rotation.set(lean,yaw,-.035*swing*stride,'YXZ')
  g.position.set(x,y+.018+stride*((.026+run*.056)*lift+.014+run*.038),z)
  for(let [hip,knee,k] of legs){
   let drive=k*swing,fold=Math.max(0,k*push)
   hip.rotation.x=stride*((.43+.38*run)*drive-.088-.21*run-.17*run*fold)
   hip.rotation.y=k*.067*stride
   knee.rotation.x=stride*(.125+.18*run+(.56+run*.93)*fold**1.4)
   hip.position.z=-drive*.041*stride
  }
  for(let [arm,k,elbow]of arms){
   let beat=Math.sin(phase-.22)
   arm.rotation.x=-k*stride*(.46+run*.31)*beat+.095+run*.54
   arm.position.z=k*.062*beat*stride
   arm.rotation.z=k*(.092+.048*run+(k>0?wave*1.94:0))
   elbow.rotation.x=-.22-run*1.04-.14*stride*k*beat
   elbow.rotation.z=k>0?wave*(.87+.34*Math.sin(phase*1.48)):0
  }
  head.rotation.x=-lean*.73;head.rotation.y=.064*Math.sin(phase*.4)
 }
 // Kevin 0.49: tio emotes (X till fots). Ställer om lederna efter pose(); t = sekunder sedan emoten började.
 // Returnerar hur mycket kroppen ska lyftas/sänkas. Fungerar på alla gubbar från person() (egen gubbe och andra spelare).
 const EMOTES=['Vinka','Dansa','Jubla','Klappa','Tumme upp','Peka','Sitta','Armhävningar','Facepalm','Flossa']
 globalThis.KVEMOTES=EMOTES
 function emote(body,id,t){
  const {g,legs,arms,head}=body,S=Math.sin,PI=Math.PI
  let dy=0,tiltX=0,tiltZ=0,turn=0
  const A={},L={}
  for(const [arm,k,elbow] of arms)A[k]={arm,elbow,x:.09,z:k*.09,ex:-.22,ez:0}
  for(const [hip,knee,k] of legs)L[k]={hip,knee,x:0,kx:0,hz:0}
  const R=A[-1],Lf=A[1]   // höger och vänster arm
  let hx=0,hy=0,hz=0
  switch(id){
   // Gilliniels 0.52: Knäna viker sig först, sedan faller kroppen bakåt.
   case 10:{
    const u=Math.min(1,t/1.05),fall=u*u*(3-2*u),bend=S(PI*Math.sqrt(u))
    tiltX=-PI/2*fall;dy=.18*fall
    hx=.28*bend;hy=.3*fall
    for(const k of [-1,1]){
     L[k].x=-.73*bend-.14*fall;L[k].kx=1.38*bend+.24*fall
     A[k].z=k*(.12+.55*bend+.22*fall);A[k].ex=-.48*bend-.12
    }
    break
   }
   case 0: R.z=-2.55;R.x=-.2;R.ex=-.15;R.ez=-.55-.45*S(t*9);hz=.08;break   // vinka
   case 1:{const b=S(t*5.5);tiltZ=.13*b;turn=.18*S(t*2.75);dy=-.05*Math.abs(b)   // dansa
    Lf.x=-1.1-.5*b;R.x=-1.1+.5*b;Lf.ex=R.ex=-1.3;Lf.z=.35;R.z=-.35
    L[1].x=-.25*Math.max(0,b);L[1].kx=.5*Math.max(0,b);L[-1].x=-.25*Math.max(0,-b);L[-1].kx=.5*Math.max(0,-b);hx=-.1;hz=-.15*b;break}
   case 2:{const j=Math.max(0,S(t*6.5));dy=.28*j;for(const k of [-1,1]){A[k].z=k*(2.7+.15*S(t*13));A[k].ex=-.1}   // jubla
    for(const k of [-1,1]){L[k].x=-.35*(1-j);L[k].kx=.7*(1-j)}hx=-.25;break}
   case 3:{const c=.5+.5*S(t*15);for(const k of [-1,1]){A[k].x=-1.25;A[k].z=-k*(.18+.22*c);A[k].ex=-.55}hx=.05;break}   // klappa
   case 4: R.x=-1.3;R.z=-.25;R.ex=-1.1;hy=.15;break   // tumme upp
   case 5: R.x=-1.55;R.z=.12;R.ex=0;hy=-.25;hx=-.05;break   // peka
   case 6: dy=-.43;for(const k of [-1,1]){L[k].x=-1.55;L[k].kx=1.5;L[k].hz=k*.12;A[k].x=-.55;A[k].ex=-.6}hx=-.05;break   // sitta
   case 7:{const p=.5+.5*S(t*4.5);tiltX=1.32-.1*p;dy=.04+.1*p   // armhävningar
    for(const k of [-1,1]){A[k].x=-1.45+.1*p;A[k].z=k*.32;A[k].ex=-.95*(1-p)}hx=-.9;break}
   case 8: R.x=-2.15;R.z=.45;R.ex=-1.95;hx=.35;hy=.1*S(t*3);break   // facepalm
   case 9:{const f=S(t*8);tiltZ=-.1*f;turn=.1*f   // flossa
    for(const k of [-1,1]){A[k].z=.75*f;A[k].x=(k>0?1:-1)*.45*Math.sign(Math.cos(t*8))*-.9;A[k].ex=-.05}hz=.1*f;break}
  }
  for(const k in A){const a=A[k];a.arm.rotation.set(a.x,0,a.z);a.arm.position.z=0;a.elbow.rotation.set(a.ex,0,a.ez)}
  for(const k in L){const l=L[k];l.hip.rotation.set(l.x,0,l.hz);l.hip.position.z=0;l.knee.rotation.x=l.kx}
  head.rotation.set(hx,hy,hz)
  g.rotation.x=tiltX;g.rotation.z=tiltZ;g.rotation.y+=turn
  return dy
 }
 const player=person(1,true),room=group()
 const outfit=['#e3dfd1','#34383c','#e3dfd1',null],wardrobe=[]
 globalThis.KVOUTFIT=outfit
 function colorsFor(subject){subject.g.traverse(m=>{
  if(!m.isMesh)return
  let i=[0x183757,0x222837,0xe8edeb,0xcff73b].indexOf(m.material.color.getHex())
  if(i<0)return
  if(m.parent===subject.head)i=3
  else if(i===3)i=m.position.y<0&&m.scale.z>.2?2:0
  m.material=m.material.clone();wardrobe.push([m,i])
 })}
 colorsFor(player)
 room.position.set(0,400,0)
 piece(room,0,1.8,-2,18,6,.2,0x244643)
 piece(room,0,-.08,0,18,.16,9,0xc7ab85)
 piece(room,0,.006,0,2.4,.022,2.4,0xf2e5cc)
 for(let k of [-1,1]){
  piece(room,1.37*k,1.57,-1.84,.041,3.8,.12,0xffedc4)
  piece(room,k*2.7,1.77,-1.19,2.1,.04,.05,0xbca16e)
  for(let i=0;i<6;i++){
   let x=k*(1.73+i*.346)
   piece(room,x,1.62,-1.19,.025,.31,.035,0xbca16e)
   piece(room,x,1.05,-1.19,.285,.93,.56,[0xb4784f,0x92a6af,0xe9dbc8,0x57705a,0x354352,0x9c5e40][i])
  }
 }
 // Player craft, road trailer and spray. The bows point down local +Z.
 const hull=group(),ski=group(),rack=group(),wash=group()
 const whiteHull=0xf2eee3,blueHull=0x136092,rubber=0x1c2531
 for(let k of [-1,1]){
  piece(rack,k*.74,.43,-.44,.115,.15,4.32,0x8999a0)
  piece(rack,k*.37,.43,2.06,.105,.15,2.42,0x96a7ad).rotation.y=-k*.32
  piece(rack,k*.83,.56,-2.62,.29,.15,.13,0xe4492e)
  piece(rack,k*1.04,.38,-.34,.31,.74,.81,rubber,true)
  piece(rack,k*1.21,.38,-.34,.08,.44,.47,0xdbe0d9,true)
  piece(rack,k*1.05,.77,-.34,.41,.09,1.05,0x586776)
  piece(hull,k*1.04,.55,-.33,.16,.66,4.1,whiteHull)
  piece(hull,k*1.135,.51,-.33,.04,.16,4.1,blueHull)
  piece(hull,k*.69,.54,2.05,.16,.63,1.95,whiteHull).rotation.y=-k*.4
  piece(hull,k*.76,.49,2.09,.19,.16,1.96,blueHull).rotation.y=-k*.4
  piece(hull,k*.49,.88,-.2,.65,.31,.62,0x99624a)
  piece(hull,k*.49,1.11,-.49,.65,.64,.15,0xc18960)
  piece(ski,k*.455,.34,0,.24,.31,2.24,0xf79328)
  piece(ski,k*.43,.24,0,.29,.13,2.43,rubber)
 }
 piece(rack,0,.48,-2.52,2.14,.11,.14,0x52626d)
 piece(rack,0,.43,3.18,.19,.16,.51,rubber)
 piece(hull,0,.14,-.27,2.15,.59,4.34,whiteHull)
 piece(hull,0,.17,1.46,2.27,.68,3.13,whiteHull,true)
 piece(hull,0,.54,-.27,2.01,.26,4.11,0xac825b)
 piece(hull,0,.65,1.81,2.09,.43,2.51,whiteHull,true)
 piece(hull,0,.85,.69,1.94,.48,.56,whiteHull)
 piece(hull,0,1.32,.68,1.92,.55,.09,0x517c8d).rotation.x=-.36
 piece(hull,0,.79,-2.35,2.1,.38,.16,whiteHull)
 piece(hull,0,.51,-2.61,.62,1.23,.56,rubber,true)
 piece(hull,0,.76,-2.63,.65,.15,.56,0xc24532)
 piece(ski,0,.25,0,1.21,.85,3.37,0xfaf8f1,true)
 piece(ski,0,.61,.68,1.04,.82,1.56,0xed6122,true)
 piece(ski,0,.66,-.41,.63,.36,1.72,rubber,true)
 piece(ski,0,.96,.58,.94,.085,.11,rubber)
 for(let i=0;i<34;i++)piece(wash,0,0,0,1,1,1,i%4===0?0x67bfd0:0xc2ece9,true)
 const sailor=person(1,true)
 colorsFor(sailor)
 function boating(P,t){
  const r=P.rig
  if(!r)return
  let wet=!!P.craft,jet=P.craft==='Vattenskoter',sp=Math.hypot(P.vx,P.vz)
  let Y=heightAt(D,r.x,r.z)+(r.level||0)
  let pitch=-Math.atan2(heightAt(D,r.x+Math.cos(r.a),r.z+Math.sin(r.a))-heightAt(D,r.x-Math.cos(r.a),r.z-Math.sin(r.a)),2)
  rack.position.set(r.x,Y+.04,r.z);rack.rotation.set(pitch,Math.PI/2-r.a,0,'YXZ')
  rack.visible=hull.visible=Math.hypot(P.x-r.x,P.z-r.z)<265
  hull.position.copy(rack.position);hull.position.y+=.68;hull.rotation.copy(rack.rotation)
  const [sx,sz,sa]=D.marina.ski
  ski.position.set(sx,.05*Math.sin(t*2),sz);ski.rotation.set(0,Math.PI/2-sa,0)
  ski.visible=Math.hypot(P.x-sx,P.z-sz)<265
  wash.visible=wet&&sp>.6&&!P.footMenu
  sailor.g.visible=wet&&!P.footMenu
  if(!wet)return
  const m=jet?ski:hull
  let yaw=Math.PI/2-P.a,heave=.07*Math.sin(t*(3+sp*.37))+.005*sp
  m.visible=true
  m.position.set(P.x,heave,P.z)
  m.rotation.set(-.013*Math.min(9,sp)+.022*Math.sin(t*4.5),yaw,-P.lean,'YXZ')
  if(P.launch||P.winch){
   let t=P.launch||P.winch,blend=t*t*(3-2*t)
   m.position.lerp(rack.position,blend);m.position.y+=.68*blend
   m.rotation.y+=Math.atan2(Math.sin(P.a-r.a),Math.cos(P.a-r.a))*blend
   m.rotation.x+=(pitch-m.rotation.x)*blend
  }
  let g=sailor.g
  g.position.copy(m.position);g.rotation.copy(m.rotation)
  g.translateX(jet?0:.46);g.translateY(jet?-.13:.154);g.translateZ(jet?-.23:-.16)
  g.rotateX(jet?.22:.06)
  for(let [hip,knee,k]of sailor.legs){hip.rotation.x=-1.24;hip.rotation.z=k*.34;knee.rotation.x=1.42}
  for(let [arm,k,e]of sailor.arms){arm.rotation.x=-1.06;arm.rotation.z=.16*k;e.rotation.x=-.42}
  wash.position.set(P.x,.05,P.z);wash.rotation.y=yaw
  wash.children.forEach((v,i)=>{
   let a=(t*1.48+i*.117)%1,side=i%2?1:-1,f=Math.min(1,sp/12)
   v.position.set(side*((jet?.4:.96)+a*(1+2*f)),.09+Math.sin(a*3.14)*f*(i%3?.26:.86),-(jet?1.13:2.17)-a*(2+sp*.54))
   v.scale.set(.29+f*.42,.071+f*.17,(.77+sp*.076)*(1-.5*a))
  })
 }
 // Andra spelares båt, vattenskoter och båttrailer i Spela tillsammans (world.js anropar set varje bildruta).
 // s.rg = trailerns läge [x,z,a,höjd], s.cr = 1 motorbåt / 2 vattenskoter, båten ligger då vid s.px, s.pz.
 globalThis.KVboat=()=>{
  const R=rack.clone(true),B=hull.clone(true),J=ski.clone(true),sea=globalThis.KVrider?.()
  for(const m of [R,B,J]){scene.add(m);m.visible=false}
  return {set(s,t){
    R.visible=B.visible=J.visible=false;if(sea)sea.g.visible=false
    if(s.rg){const [x,z,a,lv]=s.rg,Y=heightAt(D,x,z)+lv
     const pitch=-Math.atan2(heightAt(D,x+Math.cos(a),z+Math.sin(a))-heightAt(D,x-Math.cos(a),z-Math.sin(a)),2)
     R.position.set(x,Y+.04,z);R.rotation.set(pitch,Math.PI/2-a,0,'YXZ');R.visible=true
     if(s.cr!==1){B.position.copy(R.position);B.position.y+=.68;B.rotation.copy(R.rotation);B.visible=true}}
    if(!s.cr)return null
    const m=s.cr===2?J:B,sp=Math.hypot(s.vx,s.vz),jet=s.cr===2
    m.visible=true;m.position.set(s.px,.07*Math.sin(t*(3+sp*.37))+.005*sp,s.pz)
    m.rotation.set(-.013*Math.min(9,sp)+.022*Math.sin(t*4.5),Math.PI/2-s.a,0,'YXZ')
    if(sea){const g=sea.g;sea.dress(s.ou);g.visible=true;g.position.copy(m.position);g.rotation.copy(m.rotation)
     g.translateX(jet?0:.46);g.translateY(jet?-.13:.154);g.translateZ(jet?-.23:-.16);g.rotateX(jet?.22:.06)
     for(let [hip,knee,k]of sea.legs){hip.rotation.x=-1.24;hip.rotation.z=k*.34;knee.rotation.x=1.42}
     for(let [arm,k,e]of sea.arms){arm.rotation.x=-1.06;arm.rotation.z=.16*k;e.rotation.x=-.42}}
    return m.position},
   remove(){for(const m of [R,B,J])m.removeFromParent();sea?.g.removeFromParent()}}
 }
 // Footpaths by the station, waterfront, shops and Stensjöpärlan.
 const paths=D.walks.concat([
  [[19.2,-103],[23,-92],[28,-79],[32,-68]],
  [[8,-128],[11,-119],[14,-105],[16,-99]],
  [[49,-243],[53,-234],[58,-227],[63,-218],[65,-209]],
  [[43,-239],[43,-231],[46,-224],[51,-218]],
  [[83,-164],[87,-156],[90,-148],[92,-143]],
  [[45,-158],[51,-160],[61,-165],[70,-169]],
  [[-33,-471],[-38,-458],[-38,-447],[-38,-424]],
  [[44,-389],[46,-398],[47,-414],[47,-424]],
  [[-40,-386],[-36,-376],[-30,-369],[-18,-363]],
  [[102,-64],[102,-58],[103,-50],[103,-42]]
 ])
 for(let [i,path]of paths.entries()){
  let line=route(path)
  for(let j=0;j<(line.length>23?2:1);j++){
   let personOnPath=person(walkers.length),index=personOnPath.index
   walkers.push({...personOnPath,line,lane:j?-.27:.27,t:(.14+.52*j+.07*(i%4))*line.length,speed:1.04+.095*(index%5),wave:0})
  }
 }
 // Lightweight vehicles use the road physics and the player's jointed character.
 const cart=group(),moped=group(),rider=person(1,true),paints=[],front=[]
 const tyre=new T.CylinderGeometry(.26,.26,1,16),hub=new T.CylinderGeometry(.14,.14,1,14)
 function wheel(g,x,z,width){
  let fork=new T.Group();fork.position.set(x,.26,z);g.add(fork)
  for(let [geo,color,w] of [[tyre,rubber,width],[hub,0xb7bdbe,width+.015]]){
   const part=new T.Mesh(geo,new T.MeshLambertMaterial({color}))
   part.scale.y=w;part.rotation.z=Math.PI/2;fork.add(part)
  }
  if(z>0)front.push(fork)
 }
 function coat(g,...parts){
  const m=piece(g,...parts)
  m.material=m.material.clone();paints.push(m)
 }
 for(let s of [-1,1]){
  wheel(cart,s*.524,.81,.213);wheel(cart,s*.524,-.83,.213)
  piece(cart,.578*s,1.19,.688,.046,1.26,.051,rubber).rotation.x=-.14
  piece(cart,.578*s,1.19,-.72,.046,1.29,.051,rubber)
  piece(cart,.37*s,.66,1.135,.24,.122,.043,0xfffcdd)
  piece(cart,.38*s,.66,-1.12,.21,.123,.052,0xdf4237)
  piece(cart,.22*s,1.16,-1.053,.312,.928,.31,s>0?0x31405c:0x9b4436,true)
  for(let j=0;j<3;j++){
   let x=.22*s+(j-1)*.067,y=1.65+j*.051
   piece(cart,x,y,-1.05,.02,.56,.024,0xabb4b6)
   piece(cart,x,y+.26,-1.07,.072,.077,.148,0xc3c8c6,true)
  }
 }
 coat(cart,0,.378,0,1.17,.179,2.24,0x427756)
 coat(cart,0,.594,.86,1.18,.39,.543,0x427756)
 coat(cart,0,.596,-.767,1.18,.416,.663,0x427756)
 piece(cart,0,.573,-.236,1.069,.36,.549,0x444846)
 piece(cart,0,.76,-.218,1.11,.147,.56,0xefdfbd)
 piece(cart,0,.987,-.51,1.12,.4,.122,0xefdfbd)
 piece(cart,0,1.862,0,1.391,.12,2.062,0xf5ebd6)
 piece(cart,-.24,.863,.423,.064,.525,.079,rubber).rotation.x=-.52
 piece(cart,-.24,1.075,.288,.354,.058,.259,rubber,true)
 for(let s of [-1,1]){
  wheel(moped,0,s*.65,.142)
  piece(moped,s*.086,.48,.635,.048,.722,.05,0xb1b5b4).rotation.x=-.165
  piece(moped,s*.184,.789,-.295,.025,.085,.33,0xf5e9d8)
  piece(moped,s*.22,1.217,.46,.017,.24,.025,rubber)
  piece(moped,s*.22,1.333,.46,.116,.085,.069,0x617982,true)
 }
 coat(moped,0,.559,-.413,.51,.527,1.055,0x39848e,true)
 coat(moped,0,.343,.066,.424,.142,.893,0x39848e)
 coat(moped,0,.735,.492,.48,.743,.325,0x39848e,true)
 piece(moped,0,.824,-.262,.431,.2,.872,rubber,true)
 piece(moped,0,.652,-.871,.251,.117,.086,0xd64631)
 piece(moped,0,.457,-.868,.236,.13,.044,0xf7f1dc)
 piece(moped,0,1.1,.481,.711,.069,.083,rubber)
 piece(moped,0,1.105,.549,.276,.24,.25,0xfff0cc,true)
 const parked=new Map()
 function riding(P,t,menu){
  const PL=globalThis.PL,ridden=P.loan?.ride
  const bike=P.small===2,body=P.small===3&&PL?.tractor||(bike?moped:cart),spot=ridden?P.park||P:P.loan?.park||P.park||P
  cart.visible=moped.visible=rider.g.visible=false
  if(PL?.tractor)PL.tractor.visible=false
  // Golfbilen, mopeden och traktorn står parkerade ute på kartan tills du tar dem.
  if(PL)for(const v of PL.rides){
   let m=parked.get(v)
   if(!m){m=(v.kind===3?PL.tractor:v.kind===2?moped:cart).clone();m.visible=true;scene.add(m);parked.set(v,m)}
   const show=ridden!==v&&!v.remote&&!(P.small===v.kind&&!ridden)&&Math.hypot(v.x-P.x,v.z-P.z)<400
   m.visible=show
   if(show){m.position.set(v.x,heightAt(D,v.x,v.z)+.079,v.z);m.rotation.set(0,Math.PI/2-v.a,0,'YXZ')}
  }
  if(!P.small||P.craft||P.shop||P.golf)return
  let {x,z,a,level}=spot
  const y=heightAt(D,x,z)+level+(P.clearance||0)+.079
  const tilt=bike?Math.min(1,Math.hypot(P.vx,P.vz)*.2)*P.steer*.31:0
  const wh=bike?P.wheelie||0:0   // stegring: moppen vrids upp kring bakhjulet
  body.visible=true;body.position.set(x-Math.cos(a)*.66*(1-Math.cos(wh)),(P.splash?Math.max(-2.6,P.entry+.08-P.splash*2.7):y)+.66*Math.sin(wh),z-Math.sin(a)*.66*(1-Math.cos(wh)))
  body.rotation.set(-Math.atan(P.grade||0)-P.dive-wh,Math.PI/2-a,tilt-P.lean,'YXZ')
  for(let f of front)f.rotation.y=-P.wheel
  for(let m of paints)m.material.color.set(P.tint)
  if(P.park||P.loan&&!ridden)return
  seat(rider,body,P.small);phone(rider,!!globalThis.KVP?.isOpen)
 }
 // Föraren på golfbil, moppe eller traktor: samma ställning för dig själv och för andra i Spela tillsammans
 function seat(r,body,kind){
  const g=r.g,bike=kind===2,trac=kind===3
  g.visible=true;g.rotation.copy(body.rotation);g.position.copy(body.position)
  g.translateX(bike||trac?0:-.24);g.translateY(bike?-.014:trac?.33:-.082);g.translateZ(bike?-.15:trac?-.5:-.16)
  if(bike)g.rotateX(.092)
  for(let [hip,knee,k]of r.legs){hip.rotation.x=-1.38;hip.rotation.z=k*(bike?.294:.12);knee.rotation.x=1.36}
  for(let [arm,k,e]of r.arms){arm.rotation.x=bike?-1.039:-.711;arm.rotation.z=-k*.13;e.rotation.x=-.58}
 }
 // Kevin 0.38: telefonen i höger hand (world.js ritar telefonen och lyfter armen)
 function phone(b,on){const r=b.arms.find(a=>a[1]<0);if(r)globalThis.KVphoneHold?.(r[0],r[2],on)}
 // en förare till en annan spelare (world.js): egna kläder, sätts på fordonet med seat
 globalThis.KVrider=()=>{
  const r=person(1,true),mats=[]
  r.g.traverse(m=>{if(!m.isMesh)return
   let i=[0x183757,0x222837,0xe8edeb,0xcff73b].indexOf(m.material.color.getHex());if(i<0)return
   if(m.parent===r.head)i=3;else if(i===3)i=m.position.y<0&&m.scale.z>.2?2:0
   m.material=m.material.clone();mats.push([m,i])})
  r.g.visible=false
  r.dress=st=>{for(const [m,i] of mats){const c=(st||outfit)[i];m.visible=!!c;if(c)m.material.color.set(c)}printOn(r,st||outfit)}
  r.seat=(body,kind)=>seat(r,body,kind);r.phone=on=>phone(r,on);r.emote=(id,t)=>emote(r,id,t)
  return r}
 colorsFor(rider)
 globalThis.KVRIDEMODELS={cart,moped}
 const driver=person(4)
 let lastTime=0
 function stroll(P,time){
  let dt=Math.min(.35,Math.max(0,time-lastTime));lastTime=time
  boating(P,time);riding(P,time,P.footMenu)
  driver.g.visible=false
  if(P.departed){
   const e=P.departed,{trail,at,side}=e,t=time-at,n=trail.length-1
   let out=Math.max(0,Math.min(1,(t-.19)/.58))
   out=out*out*(3-2*out)
   let distance=Math.min(trail[n][3],Math.max(0,t-1.11)*1.46)
   let i=0
   while(i<n-1&&trail[i+1][3]<distance)i++
   const a=trail[i],b=trail[i+1],f=(distance-a[3])/Math.max(.0001,b[3]-a[3])
   let [x,z,h]=a.map((v,j)=>v+(b[j]-v)*f)
   let inward=Math.atan2(e.x-x,e.z-z),yaw=Math.atan2(b[0]-a[0],b[1]-a[1])
   let turn=Math.min(1,Math.max(0,(t-.79)/.44))
   yaw=inward+turn*Math.atan2(Math.sin(yaw-inward),Math.cos(yaw-inward))
   x-=(x-e.x)*.58*(1-out);z-=(z-e.z)*.58*(1-out)
   driver.g.visible=t>.22&&Math.hypot(P.x-x,P.z-z)<140
   let stride=Math.min(1,distance*3,(trail[n][3]-distance)*3)
   pose(driver,x,z,heightAt(D,x,z)+h-.26*(1-out),yaw,distance*4.55,stride,0,Math.max(0,1-Math.abs(t-1.02)*1.7))
   driver.g.rotation.x+=.39*(1-out)
  }
  room.visible=!!P.shop
  if(P.wardrobeChange!==P.style||!P.style){
   for(let [m,i] of wardrobe){
    const c=(P.style||outfit)[i]
    m.visible=!!c;if(c)m.material.color.set(c)
   }
   for(const b of [player,rider])printOn(b,P.style||outfit)   // Isak 0.58: trycken på merch-kläderna
   P.wardrobeChange=P.style
  }
  if(P.shop){
   player.g.visible=true
   pose(player,0,0,400,P.turntable,0,0,0)
   return
  }
  player.g.visible=!P.golf&&!!P.park&&!P.foot&&!P.footMenu&&(!!P.junDown||(!P.eye||!!P.aerial)&&(!P.closeCam||!!P.aerial))
  if(player.g.visible){
   let v=Math.hypot(P.vx,P.vz)
   pose(player,P.x,P.z,heightAt(D,P.x,P.z)+P.level+(P.jumpY||0),Math.PI/2-P.a,P.step,P.jumpY>0?.35:Math.min(1,v*.66),Math.min(1,Math.max(0,(v-2.1)/3)))
   // Kevin 0.49: emote – avbryts när man går eller hoppar
   if(P.emote&&(v>.4||P.jumpY>0))P.emote=null
   if(P.emote)player.g.position.y+=emote(player,P.emote.id,(performance.now()-P.emote.t0)/1000)
   else phone(player,!!globalThis.KVP?.isOpen)
  }
  for(let w of walkers){
   let {g,line,index,speed,t}=w,L=line.length,d=t<L?t:t<L+1.5?L:Math.max(0,2*L+1.5-t)
   let [x,z]=line.at(d),distance=Math.hypot(P.x-x,P.z-z)
   g.visible=distance<155
   if(!g.visible){w.t=(t+dt*speed)%(2*L+3);continue}
   let [u,v]=line.at(Math.max(0,d-.5)),[a,b]=line.at(Math.min(L,d+.5))
   let turn=Math.min(1,Math.max(0,(t-L)/1.5))+Math.max(0,(t-2*L-1.5)/1.5)
   let forward=Math.atan2(a-u,b-v),yaw=forward+Math.PI*turn
   x+=w.lane*Math.cos(forward);z-=w.lane*Math.sin(forward)
   const parked=P.park||P,dy=heightAt(D,x,z)
   const blocked=Math.hypot(parked.x-x,parked.z-z)<3.05&&Math.abs(parked.level||0)<1.9
   const greet=P.park&&distance<4.2&&Math.abs(P.level)<1.5
   let pause=blocked||greet
   if(!pause)w.t=(t+dt*speed)%(2*L+3)
   w.wave+=((greet?1:0)-w.wave)*(1-Math.exp(-dt*5.5))
   let target=greet?Math.atan2(P.x-x,P.z-z):yaw
   w.angle=w.angle??target
   w.angle+=Math.atan2(Math.sin(target-w.angle),Math.cos(target-w.angle))*(1-Math.exp(-dt*9))
   let stride=pause?0:Math.min(1,d*2,(L-d)*2)
   pose(w,x,z,dy,w.angle,greet?time*4.7:t*4.68+index,stride,0,w.wave)
  }
 }
 return function animate(P,menu,t){
  stroll(P,P.day)
  let time=P.day
  // Trains: Backastigen's timetable (12 s at Kvicksund station) with Kevin's bridge stop.
  // Each train has a front position and a speed so that Spela tillsammans can share them (KB.rail).
  const KB=globalThis.KB,L=rail.length
  if(!rail.front||rail.arrival!==P.arrival){
   rail.arrival=P.arrival
   rail.front=[0,1].map(j=>(stop+journey(time-(P.arrival??0)-5+j*period/2))%L)
   rail.v=rail.front.map(f=>(stop-f+L)%L<1?0:24);rail.wait=[0,0];rail.left=[false,false];rail.last=time
   if(!rail.spans){rail.spans=[];if(KB){let inside=false,start=0;for(let d=0;d<=L;d+=2){let on=KB.onRail(...rail.at(d));if(on&&!inside){start=d;inside=true}if(!on&&inside){rail.spans.push([start,d]);inside=false}}}}
  }
  let dt=Math.min(.5,Math.max(0,time-rail.last)),busy=false;rail.last=time
  for(let j=0;j<2;j++){
   let want=24,st=(stop-rail.front[j]+L)%L
   if(rail.wait[j]>0){want=0;rail.wait[j]-=dt;if(rail.wait[j]<=0)rail.left[j]=true}
   else if(!rail.left[j]&&st<260){want=Math.min(want,Math.sqrt(4.4*st));if(st<.6&&rail.v[j]<.4){rail.v[j]=0;rail.wait[j]=dwell}}
   if(rail.left[j]&&st>260)rail.left[j]=false
   if(KB&&KB.p>0)for(let [a] of rail.spans){let ds=(a-rail.front[j]+L)%L;if(ds<200)want=Math.min(want,ds>14?Math.sqrt(10*(ds-14)):0)}
   rail.v[j]+=Math.max(-6*dt,Math.min(2.2*dt,want-rail.v[j]));if(want===0&&rail.v[j]<.5)rail.v[j]=0
   rail.front[j]=(rail.front[j]+rail.v[j]*dt)%L
   for(let n=0;n<4;n++){let d=(rail.front[j]-n*17.54+L)%L;for(let [a,b] of rail.spans)if(d>a-10&&d<b+10)busy=true}
  }
  if(KB){KB.trainBusy=busy;KB.rail=rail}
  // Tågets vagnar som hinder (game.js krockar mot dem): mitt, riktning och fart längs spåret
  const tb=globalThis.KVTRAINBOX||(globalThis.KVTRAINBOX=[]);tb.length=0
  for(let {g,n,j}of trains){
   let d=(rail.front[j]-n*17.54+L)%L
   let [x,z]=rail.at(d)
   {const [u,v]=rail.at(d-7),[m,w]=rail.at(d+7),l=Math.hypot(m-u,w-v)||1;tb.push({x,z,cx:(m-u)/l,cz:(w-v)/l,v:rail.v[j]})}
   if(!(g.visible=Math.hypot(x-P.x,z-P.z)<520))continue
   let a=rail.at(d-7),b=rail.at(d+7),h=heightAt(D,...a)+(D.tun?D.tun(-99,...a):0),k=heightAt(D,...b)+(D.tun?D.tun(-99,...b):0)
   g.position.set(x,.07+(h+k)/2,z)
   g.rotation.set(Math.atan2(k-h,14),-Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2,0,'YXZ')
  }
  beacon.visible=Math.hypot(P.x-2165.94,P.z+493.87)<530
  if(beacon.visible){
   let bearing=(Math.atan2(2165.94-P.x,P.z+493.87)*180/Math.PI+360)%360
   const color=bearing<52||bearing>277?0x344653:bearing<96.1?0x57f899:bearing<204.1?0xfffee4:bearing<232?0xff4539:bearing<258.3?0x57f899:bearing<265.3?0xfffee4:0xff4539
   lens.material.color.set(time%3<1.5?color:0x344653)
  }
  for(let {g,r,i}of boats){
   let theta=(time*(i%2?16:9)+[507,145,307,211,825,507][i])% (2*r.length),dir=theta>r.length?-1:1,d=dir<0?2*r.length-theta:theta
   let [x,z]=r.at(d)
   if(!(g.visible=Math.hypot(x-P.x,z-P.z)<540))continue
   let [u,v]=r.at(d-dir*4),[m,n]=r.at(d+dir*4)
   g.position.set(x,.065+.042*Math.sin(time*4+i),z)
   g.rotation.set(.03*Math.sin(time*3),-Math.atan2(n-v,m-u)-Math.PI/2,.055*Math.sin(time*2.7),'YXZ')
  }
  for(let {g,wings,i} of birds){
   let a=t*.076+i*1.618,r=65+7*(i%8)
   g.position.set(P.x+r*Math.cos(a),23+P.level+7*Math.sin(t*.23+i)+i%4*3+heightAt(D,P.x,P.z),P.z+r*Math.sin(a))
   g.rotation.y=-a-Math.PI
   for(let [m,s] of wings){
    let ang=.54*Math.sin(t*7+i)*Math.max(0,Math.cos(t+i))+.13
    m.rotation.z=s*ang;m.position.y=.53*Math.sin(ang);g.children[s<0?2:4].position.y=1.04*Math.sin(ang)
   }
  }
  gull.visible=!!P.bird&&!P.splash&&!menu;feathers.visible=gull.visible&&P.bird>1.17
  if(gull.visible){
   let u=P.bird-1.17,d=Math.max(0,-u),v=Math.max(0,u),a=P.a
   let f=1.07+26*d-12*v,r=-.27+4*d-7*v
   let h=heightAt(D,P.x,P.z)+P.level+1.35*P.spec[9]
   gull.position.set(P.x+Math.cos(a)*f-Math.sin(a)*r,h+5*d*d+v*9,P.z+Math.sin(a)*f+Math.cos(a)*r)
   gull.rotation.y=-a-Math.PI/2
   for(let i of [2,3])gull.children[i].rotation.z=(i===2?-1:1)*.52*Math.sin(P.bird*17)
   feathers.position.set(P.x,h,P.z);feathers.rotation.y=-a-Math.PI/2
   feathers.children.forEach((m,i)=>{m.position.set(-.21+Math.sin(i*3.7)*v*4,v*(2+i%4)-v*v*3,-1+v*(.65+i%3));m.rotation.x=v*9+i})
  }
  splash.visible=!!P.splash
  if(P.splash){
   splash.position.set(P.x,0,P.z)
   splash.children.forEach((m,i)=>{
    let t=P.splash-.12-(i%6)*.075,v=3+i%11*.56,r=.7+t*(1.34+i%9*.6),a=i*2.4
    m.visible=t>=0&&t<1.78
    let h=Math.max(.08,v*t-6*t*t)
    m.position.set(r*Math.cos(a),h,r*Math.sin(a));m.scale.set(.36+(i%3)*.14,h>.1?.77:.12,.48)
   })
  }
 }
}
