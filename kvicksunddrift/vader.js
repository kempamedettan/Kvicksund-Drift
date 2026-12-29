// Kevin 1.11: vädret. Välj i telefonens Väder-app: riktigt väder (som det är i Kvicksund just nu, från Open-Meteo),
// sol, mulet, regn eller snö. Valet sparas i webbläsaren (kvd.vader).
// Kevin 1.15: vädret är samma för alla i rummet. Bara värden (lobbyns ägare) kan ändra det. Värden skickar det med världen
// (va i worldState i world.js): [läge, regn, snö, moln, snötäcke]. Tar någon annan över som värd fortsätter samma väder.
// Andersson 1.28: alla i rummet kan ändra vädret. Den som väljer skickar valet till alla (meddelandet 'vader' i KVM.x),
// värden byter till det och skickar det med världen som förut. Alla får en rad om vem som ändrade.
// Regn och snö är små partiklar runt kameran. Mulet gör himlen grå och solen svagare.
// Snö lägger sig på gräs, åkrar och träd (gröna och gula färger blir vita). Grepp: regn sämre, snö mycket sämre,
// och i regn över 90 km/h kan bilen vattenplana (game.js/drive.js frågar KVVADER.grip).
import * as T from './three.js'

const LAT=59.45,LON=16.33   // Kvicksund
const MODES=[['real','Riktigt väder','📡'],['sol','Sol','☀️'],['mulet','Mulet','☁️'],['regn','Regn','🌧️'],['sno','Snö','❄️'],['storm','Storm','⛈️']]   // Oskar: storm
let mode='real';try{const v=localStorage.getItem('kvd.vader');if(MODES.some(m=>m[0]===v))mode=v}catch(e){}
let real=null,realAt=0,realErr=''   // real = {temp,code,rain,snow,cloud,wind,depth}
// det som faktiskt visas, glider mjukt mot målet
const now={rain:0,snow:0,cloud:0,cover:0,vind:.05,rikt:.35}   // Oskar: vind 0-1 (1 = 22 m/s), rikt = åt vilket håll det blåser. Styr vågorna (sjogang.js)
let pts=null,dome=null,mats=new WeakMap(),geos=new WeakMap(),scanT=0,coverDone=-1,lights=new Map(),fogBase=null,aquaT=0

async function fetchReal(){
 realAt=Date.now()
 try{
  const u='https://api.open-meteo.com/v1/forecast?latitude='+LAT+'&longitude='+LON+'&current=temperature_2m,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&hourly=snow_depth&forecast_days=1&timezone=Europe%2FStockholm'
  const r=await fetch(u);if(!r.ok)throw 0
  const d=await r.json(),c=d.current||{},h=new Date().getHours()
  real={temp:c.temperature_2m,code:c.weather_code|0,rain:(c.rain||0)+(c.showers||0),snow:c.snowfall||0,cloud:c.cloud_cover??0,wind:c.wind_speed_10m||0,fran:c.wind_direction_10m??250,depth:d.hourly?.snow_depth?.[h]||0}
  realErr=''
 }catch(e){realErr='Kunde inte hämta vädret just nu'}
 if(page)draw(page)
}
const DESC=c=>c===0?'Klart':c<=2?'Lätt molnigt':c===3?'Mulet':c<=48?'Dimma':c<=57?'Duggregn':c<=67?'Regn':c<=77?'Snöfall':c<=82?'Regnskurar':c<=86?'Snöbyar':'Åska'
let host=null   // {mode,t} från värden
const guest=()=>!!globalThis.KVM?.isGuest
let hooked=false   // Andersson 1.28: tar emot andras väderval
function onX(d){
 const m=d&&d.k==='vader'&&MODES.find(m=>m[0]===d.text);if(!m)return
 globalThis.KVnote?.(d.name+' ändrade vädret: '+m[1])
 if(!guest()){mode=m[0];if(mode==='real')fetchReal()}else if(host)host.mode=m[0]   // värden byter, gästerna visar valet tills världen kommer
 if(page?.offsetParent)draw(page)
}
function pack(){const t=target();return [mode,...['rain','snow','cloud','cover','vind','rikt'].map(k=>Math.round(t[k]*100)/100)]}
function unpack(a){
 if(!Array.isArray(a)||!MODES.some(m=>m[0]===a[0]))return
 const n=i=>Math.max(0,Math.min(1,+a[i]||0)),old=host?.mode
 host={mode:a[0],t:{rain:n(1),snow:n(2),cloud:n(3),cover:n(4),vind:a[5]===undefined?.05+.3*Math.max(n(1),n(2)):n(5),rikt:Number.isFinite(+a[6])?Math.max(-7,Math.min(7,+a[6])):.35}}
 if(!old&&globalThis.KVSJO){KVSJO.snabb=4;now.vind=host.t.vind;now.rikt=host.t.rikt}   // Oskar: den som kommer in får sjön som den är
 if(old!==host.mode&&page?.offsetParent)draw(page)
}
// målet för det som ska visas
const VIND={sol:.04,mulet:.25,regn:.42,sno:.34,storm:.92}   // Oskar: vinden i de valda vädren
function target(){
 if(guest()&&host)return host.t
 const t=mal();t.vind=mode==='real'?Math.min(1,(real?.wind||0)/3.6/22):VIND[mode]??.05;t.rikt=mode==='real'&&real?(real.fran+90)*Math.PI/180:.35   // vädret säger varifrån det blåser, 0 = norr
 if(t.rikt>Math.PI)t.rikt-=2*Math.PI
 return t}
function mal(){
 if(mode==='sol')return {rain:0,snow:0,cloud:0,cover:0}
 if(mode==='mulet')return {rain:0,snow:0,cloud:.85,cover:0}
 if(mode==='regn')return {rain:1,snow:0,cloud:.95,cover:0}
 if(mode==='storm')return {rain:1,snow:0,cloud:1,cover:0}
 if(mode==='sno')return {rain:0,snow:1,cloud:.8,cover:1}
 if(!real)return {rain:0,snow:0,cloud:0,cover:0}
 const c=real.code,snowing=real.snow>0||(c>=71&&c<=77)||c===85||c===86,raining=!snowing&&(real.rain>0||(c>=51&&c<=67)||(c>=80&&c<=82)||c>=95)
 return {rain:raining?Math.min(1,.45+real.rain*.4):0,snow:snowing?Math.min(1,.45+real.snow*.6):0,cloud:Math.max(real.cloud/100,raining||snowing?.85:0),
  cover:real.depth>.01||snowing&&real.temp<1?1:0}
}

// ---- partiklar runt kameran. Kevin 1.11: små 3D-former (InstancedMesh) i stället för punkter,
// med alla ritare (WebGPU ritar bara punkter en pixel stora).
const N=3200,BOX=46,HB=26
function makePts(scene){
 const base=new Float32Array(N*3)
 for(let i=0;i<N;i++){base[i*3]=Math.random()*BOX;base[i*3+1]=Math.random()*HB;base[i*3+2]=Math.random()*BOX}
 const mk=(geo,color,op)=>{const m=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,fog:true}),N)
  m.frustumCulled=false;m.visible=false;m.instanceMatrix.setUsage?.(T.DynamicDrawUsage);scene.add(m);return m}
 pts={snow:mk(new T.OctahedronGeometry(.055,0),0xffffff,.9),rain:mk(new T.BoxGeometry(.014,.5,.014),0xc4d6e4,.55),base,t:0}
 dome=new T.Mesh(new T.SphereGeometry(900,24,12),new T.MeshBasicMaterial({color:0x8d949b,side:T.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false}))
 dome.renderOrder=-1;scene.add(dome)
}
// snö på marken: gröna och gula ytor (gräs, träd, åkrar) blir vita
const SNOW=new T.Color(0xf4f7fa),hsl={h:0,s:0,l:0}
const snowy=(r,g,b)=>{const c=new T.Color(r,g,b);c.getHSL(hsl);return hsl.h>.07&&hsl.h<.47&&hsl.s>.14&&hsl.l>.06&&hsl.l<.82?Math.min(1,(hsl.s-.14)*4):0}
// Kevin 0.152: fordon, folk och båtar behåller sina färger (bussarna blev vita). De är märkta med userData.ingenSno.
// Kevin 0.193: marken färgas vit av grafikkortet. Förut räknades hela kartans färger om och skickades om för varje steg, och det hackade.
let ljus=[];const snoK={value:0},patchade=new WeakSet()
const GLSL=`#include <color_vertex>
#ifdef USE_COLOR
{vec3 q=color.rgb;float a=max(q.r,max(q.g,q.b)),b=min(q.r,min(q.g,q.b)),l=(a+b)*.5,d=a-b;
if(d>0.){float s=l<=.5?d/(a+b):d/(2.-a-b),h=a==q.r?(q.g-q.b)/d+(q.g<q.b?6.:0.):a==q.g?(q.b-q.r)/d+2.:(q.r-q.g)/d+4.;h/=6.;
if(h>.07&&h<.47&&s>.14&&l>.06&&l<.82)vColor.rgb=mix(vColor.rgb,SNOFARG,min(1.,(s-.14)*4.)*snoK*.9);}}
#endif`
function patcha(scene){
 if(globalThis.KVCPU)return
 const fordon=new Set(),mark=new Set()
 ;(function ga(o,f){f||=!!o.userData.ingenSno;const m=o.material;if(m&&m.vertexColors&&!m.transparent&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial)&&o.geometry?.attributes.color)(f?fordon:mark).add(m);for(const b of o.children)ga(b,f)})(scene,false)
 for(const m of mark)if(!fordon.has(m)&&!patchade.has(m)){patchade.add(m)
  const egen=m.userData.nyckel&&m.onBeforeCompile   // Oskar 0.249: marken har egen struktur (mark.js)
  m.onBeforeCompile=s=>{egen&&egen(s);s.uniforms.snoK=snoK;s.vertexShader='uniform float snoK;\n'+s.vertexShader.replace('#include <color_vertex>',GLSL.replace('SNOFARG',`vec3(${SNOW.r.toFixed(5)},${SNOW.g.toFixed(5)},${SNOW.b.toFixed(5)})`))}
  m.customProgramCacheKey=()=>'sno'+(m.userData.nyckel||'');m.needsUpdate=true}
}
function cover(scene,k,force){
 patcha(scene)
 ;(function ga(o){if(o.userData.ingenSno)return;for(const b of o.children)ga(b)
  if(!o.isMesh||o===dome)return
  const m=o.material;if(m&&!Array.isArray(m)&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial)&&!m.transparent){
   let s=mats.get(m);if(!s){s={c:m.color.clone(),w:snowy(m.color.r,m.color.g,m.color.b),k:-1};mats.set(m,s)}
   if(s.w&&(s.k!==k||force)){m.color.copy(s.c).lerp(SNOW,k*s.w*.92);s.k=k}}
  const ca=globalThis.KVCPU&&o.geometry?.attributes?.color;if(ca&&ca.itemSize>=3&&ca.count<400000){
   let s=geos.get(o.geometry);if(!s){const orig=ca.array.slice(),w=new Float32Array(ca.count);for(let i=0;i<ca.count;i++)w[i]=snowy(orig[i*ca.itemSize],orig[i*ca.itemSize+1],orig[i*ca.itemSize+2]);s={orig,w,k:0,any:w.some(v=>v>0)};geos.set(o.geometry,s)}
   if(s.any&&s.k!==k){const A=ca.array,n=ca.itemSize;for(let i=0;i<ca.count;i++){const q=s.w[i]*k*.9;if(!q&&!s.k)continue;for(let j=0;j<3;j++){const v=s.orig[i*n+j];A[i*n+j]=v+((j?j===1?SNOW.g:SNOW.b:SNOW.r)-v)*q}}ca.needsUpdate=true;s.k=k}}
 })(scene)
}

function forbered(scene){if(!pts){makePts(scene);patcha(scene)}}   // Kevin 0.193: körs innan världen visas (world.js)
function tick(cam,scene,dt,menu){
 if(!hooked&&globalThis.KVM?.x?.on){hooked=true;globalThis.KVM.x.on(onX)}   // Andersson 1.28
 if(host&&!guest()){mode=host.mode;host=null}   // man har blivit värd eller lämnat rummet: vädret fortsätter som det var
 if(mode==='real'&&Date.now()-realAt>10*60e3)fetchReal()
 if(!pts)forbered(scene)
 snoK.value=now.cover
 dt=Math.min(.1,dt||.016)
 const t=target(),ease=1-Math.exp(-dt*.5)
 for(const k of ['rain','snow','cloud'])now[k]+=(t[k]-now[k])*ease
 now.cover+=(t.cover-now.cover)*(1-Math.exp(-dt*.08))
 now.vind+=(t.vind-now.vind)*(1-Math.exp(-dt*.25));now.rikt+=Math.atan2(Math.sin(t.rikt-now.rikt),Math.cos(t.rikt-now.rikt))*(1-Math.exp(-dt*.15))
 // partiklarna
 const P=globalThis.KVPLAYER,inside=menu||P?.shop||P?.golf||P?.casino||cam.position.y<-20||Math.abs(cam.position.z)>5000
 const wet=Math.max(now.rain,now.snow),on=!inside&&wet>.03
 const sn=now.snow>now.rain,M=sn?pts.snow:pts.rain,other=sn?pts.rain:pts.snow
 other.visible=false;M.visible=on
 if(on){
  const n=Math.round(N*Math.min(1,wet*1.1));M.count=n;M.material.opacity=(sn?.9:.55)*Math.min(1,wet*1.4)
  const a=M.instanceMatrix.array,b=pts.base;pts.t+=dt;const t=pts.t
  const fall=sn?1.7:17,ox=cam.position.x-BOX/2,oy=cam.position.y-HB*.55,oz=cam.position.z-BOX/2,dy=(t*fall)%HB,wx=(sn?.6:2.2)*t
  for(let i=0;i<n;i++){const j=i*3,k=i*16
   let x=b[j]+wx+(sn?Math.sin(t*.9+i)*.5:0)-ox,y=b[j+1]-dy-oy+HB*4,z=b[j+2]+(sn?Math.cos(t*.7+i*1.3)*.5:0)-oz
   x=((x%BOX)+BOX)%BOX;y=y%HB;z=((z%BOX)+BOX)%BOX
   a[k]=1;a[k+1]=0;a[k+2]=0;a[k+3]=0;a[k+4]=sn?0:.1;a[k+5]=1;a[k+6]=0;a[k+7]=0;a[k+8]=0;a[k+9]=0;a[k+10]=1;a[k+11]=0   // regnet lutar lite i vinden
   a[k+12]=x+ox;a[k+13]=y+oy;a[k+14]=z+oz;a[k+15]=1}
  M.instanceMatrix.needsUpdate=true
 }
 // grå himmel och svagare sol
 dome.position.copy(cam.position);dome.material.opacity=menu?0:now.cloud*.78;dome.visible=dome.material.opacity>.01&&!globalThis.KVNATUR   /* Oskar: den kantiga himlen gör sig grå själv */
 // Kevin 0.193: solen och himmelsljuset ligger direkt i scenen. Förut letades hela världen igenom varje bildruta (en femtedel av tiden)
 if(!ljus.length)ljus=scene.children.filter(o=>o.isDirectionalLight||o.isHemisphereLight)
 ljus.forEach(o=>{
  let L=lights.get(o);if(!L){L={base:o.intensity,set:o.intensity};lights.set(o,L)}
  if(Math.abs(o.intensity-L.set)>1e-6)L.base=o.intensity
  o.intensity=L.base*(1-now.cloud*(o.isDirectionalLight?.62:.22));L.set=o.intensity})
 if(scene.fog){const f=scene.fog   // grundfärgen och tätheten sätts av spelet; vi minns dem så att det inte blir grått för alltid
  if(!fogBase)fogBase={c:f.color.clone(),set:f.color.clone(),d:f.density,dset:f.density}
  if(!f.color.equals(fogBase.set))fogBase.c.copy(f.color);if(f.density!==fogBase.dset)fogBase.d=f.density
  f.color.copy(fogBase.c);if(!menu)f.color.lerp(new T.Color(now.snow>now.rain?0xdfe5ea:0x9aa3ab),now.cloud*.7).multiplyScalar(1-.25*now.cloud*Math.min(1,Math.max(0,(now.vind-.5)/.35)));fogBase.set.copy(f.color)
  f.density=fogBase.d*(menu?1:1+now.cloud*.6+wet*.9);fogBase.dset=f.density}
 // snön på marken: uppdatera när mängden ändrats, och då och då för nya delar av kartan
 scanT-=dt;const ck=Math.round(now.cover*20)/20
 if(ck!==coverDone||scanT<0&&ck>0){cover(scene,ck,false);coverDone=ck;scanT=2}
 if(aquaT>0)aquaT-=dt
}
// greppet: 1 = torrt. speed i m/s
function grip(speed){
 let g=1-now.rain*.16-now.snow*.4-now.cover*.08
 if(now.rain>.3&&speed>25){const q=Math.min(1,(speed-25)/12)*now.rain;g*=1-.45*q;if(q>.4&&aquaT<=0){aquaT=8;globalThis.KVnote?.('Vattenplaning!')}}
 return Math.max(.35,g)
}

// ---- Väder-appen i telefonen
let page=null
function draw(box){
 page=box;if(!box)return
 if(mode==='real'&&!real&&!realErr&&Date.now()-realAt>5000)fetchReal()
 const row=(ico,bg,n,l,extra='')=>`<div class="row" ${extra}><div class="av" style="background:${bg}">${ico}</div><div style="flex:1"><div class="n">${n}</div><div class="l" style="white-space:normal;max-width:none">${l}</div></div></div>`
 const las=guest(),vald=las?host?.mode||'real':mode
 let h=real?row('🌡️','#3a7bd5',Math.round(real.temp)+' °C · '+DESC(real.code),'Kvicksund just nu · moln '+Math.round(real.cloud)+' % · vind '+Math.round(real.wind/3.6)+' m/s'+(real.depth>.01?' · '+Math.round(real.depth*100)+' cm snö':''),'style="cursor:default"')
  :row('🌡️','#3a7bd5','Kvicksund',realErr||'Hämtar vädret …','style="cursor:default"')
 for(const [k,n,ico] of MODES)h+=row(ico,k===vald?'#0a84ff':'#c7c7cc',n+(k===vald?' ✓':''),k==='real'?'Samma väder som i Kvicksund nu':k==='sno'?'Snö faller och lägger sig, halt':k==='storm'?'Hård vind, höga vågor och ösregn':k==='regn'?'Blött, sämre grepp, vattenplaning i hög fart':k==='mulet'?'Grå himmel':'Klart och torrt','data-vader="'+k+'"')   // Andersson 1.28: inte grått för gäster, alla kan välja
 if(globalThis.KVADMIN?.on)h+=row('☀️','#f5a623','Gör det till dag','Klockan blir 12:00 för alla i rummet','data-tid="12"')+row('🌙','#2b2f55','Gör det till natt','Klockan blir 23:00 för alla i rummet','data-tid="23"')   // Oskar 0.246: admin.js
 h+='<div class="l" style="padding:8px 12px 0;font-size:10.5px;color:#777">'+(las||globalThis.KVM?.x?.me?'Alla i rummet kan ändra vädret. Det är samma för alla.':'')   // Andersson 1.28+'</div>'
 h+='<div class="l" style="padding:8px 12px;font-size:10px;color:#999">Väderdata: Open-Meteo.com</div>'
 box.innerHTML=h
 for(const r of box.querySelectorAll('[data-tid]'))r.onclick=()=>KVADMIN.klocka(null,+r.dataset.tid,0)
 for(const r of box.querySelectorAll('[data-vader]'))r.onclick=()=>{const k=r.dataset.vader,x=globalThis.KVM?.x   // Andersson 1.28: gästen skickar valet, värden byter själv och berättar för alla
  if(guest()){if(!x?.send||!x.send('*','vader',k)){globalThis.KVnote?.('Kunde inte skicka vädret till de andra');return}if(host)host.mode=k}
  else{mode=k;if(mode==='real')fetchReal();if(x?.me)x.send('*','vader',k)}
  try{localStorage.setItem('kvd.vader',k)}catch(e){};draw(box)}
}
if(mode==='real')fetchReal()
globalThis.KVVADER={tick,forbered,grip,draw,pack,unpack,get mode(){return mode},get now(){return now}}
