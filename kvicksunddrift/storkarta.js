// William 0.182: den stora kartan (M) som vektorer. Allt ritas om från kartans egna punkter för det utsnitt man tittar på, så vägar,
// hus och stränder är lika skarpa hur långt man än zoomar in. Ju närmare man kommer desto fler detaljer: uppfarter, staket, träd,
// gatunamn och parkeringsrutor. Det ritade sparas i ett lager som används igen så länge vyn är densamma.
// Mått: världen är i meter, kartan är 960 x 1060 enheter (BV.zoom = 1 visar allt), S = bildpunkter per enhet på skärmen.
import {zoner,ritaZoner,ritaNamn} from './fiskekarta.js'   // William 0.263
const {min,max,abs,floor,ceil,hypot,PI,sin,cos}=Math

// konturen runt allt där f > iso i ett rutnät (marching squares). Hål går åt andra hållet, så att de blir hål när man fyller.
export function kontur(f,w,h,iso){
 const at=(i,j)=>i<0||j<0||i>=w||j>=h?0:f[j*w+i],W=w+2,nasta=new Map(),pt=new Map()
 const hor=(i,j)=>{const k=2*((j+1)*W+i+1);if(!pt.has(k)){const a=at(i,j),b=at(i+1,j);pt.set(k,[i+(iso-a)/(b-a),j])}return k}
 const ver=(i,j)=>{const k=2*((j+1)*W+i+1)+1;if(!pt.has(k)){const a=at(i,j),b=at(i,j+1);pt.set(k,[i,j+(iso-a)/(b-a)])}return k}
 const FALL=[0,'TL','RT','RL','BR','TLBR','BT','BL','LB','TB','RTLB','RB','LR','TR','LT',0]
 for(let j=-1;j<h;j++)for(let i=-1;i<w;i++){
  const s=FALL[(at(i,j)>iso)|(at(i+1,j)>iso)<<1|(at(i+1,j+1)>iso)<<2|(at(i,j+1)>iso)<<3];if(!s)continue
  const e=c=>c==='T'?hor(i,j):c==='B'?hor(i,j+1):c==='L'?ver(i,j):ver(i+1,j)
  for(let q=0;q<s.length;q+=2)nasta.set(e(s[q]),e(s[q+1]))}
 const ut=[]
 for(const start of [...nasta.keys()]){if(!nasta.has(start))continue
  const l=[];let k=start;while(nasta.has(k)){l.push(pt.get(k));const n=nasta.get(k);nasta.delete(k);k=n}
  if(l.length>2)ut.push(l)}
 return ut}
const ram=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,z] of p){if(x<a)a=x;if(x>c)c=x;if(z<b)b=z;if(z>d)d=z}return [a,b,c,d]}

export function storkarta({D,KX,BV,solid,wood,nx,nz,x0,z0,inOld,land,bs,box,boz,bx0,bz0,bx1,bz1,om}){
 let G=null,lager=null,nyckel='',vy=null,kostnad=0,oversikt=null,vantar=0
 // ---- förberedelser, en gång: listor med ram runt varje sak, så att bara det som syns ritas
 function bygg(){
  const L=l=>(l||[]).filter(p=>p.length>1).map(p=>[p,ram(p)]),mjuk=l=>l.map(p=>p.map(([i,j])=>[x0+i*20+10,z0+j*20+10])).map(p=>[p,ram(p)])
  const rader=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let k=i;while(k<nx&&solid[j*nx+k]&&!inOld(j*nx+k))k++;if(k>i){rader.push([x0+i*20,z0+j*20,(k-i)*20]);i=k}}
  // området man får köra i, med runda hörn: suddas ut och konturen tas där det är halvvägs
  const w=394,h=566,st=20;let m=new Float32Array(w*h)
  {const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});c.scale(1/st,1/st);c.translate(-bx0,-bz0);c.fillStyle='#fff'
   for(const p of KX.drive){c.beginPath();for(const [x,z] of p)c.lineTo(x,z);c.fill()}
   const q=c.getImageData(0,0,w,h).data;for(let i=0;i<m.length;i++)m[i]=q[i*4+3]/255}
  for(let v=0;v<3;v++)for(const [steg,n,rad,m2] of [[1,w,w,h],[w,h,1,w]]){const ny=new Float32Array(m.length),R=6
   for(let r=0;r<m2;r++){const o=r*rad;let s=0;for(let i=-R;i<=R;i++)s+=m[o+max(0,min(n-1,i))*steg]
    for(let i=0;i<n;i++){ny[o+i*steg]=s/(2*R+1);s+=m[o+min(n-1,i+R+1)*steg]-m[o+max(0,i-R)*steg]}}m=ny}
  const kant=new Path2D();for(const l of kontur(m,w,h,.5)){l.forEach(([i,j],k)=>{const x=bx0+(i+.5)*st,z=bz0+(j+.5)*st;k?kant.lineTo(x,z):kant.moveTo(x,z)});kant.closePath()}
  const vagar=D.roads.filter(r=>r[0].length>1).map(([p,b,n,stor,grus])=>({p,r:ram(p),b:b||6,n:typeof n==='string'?n:'',stor,grus}))
  const parks=D.parks.filter(p=>!p.race||p.race==='batsam'||p.race==='grondal'),R=globalThis.KVRACE,ica=globalThis.KVTR
  const hus=(globalThis.KM?.hus||D.houses).map(([x,z,b,d,a,t])=>[x,z,b,d,a,t===1||t>=10,hypot(b,d)/2])
  G={rader,land:L([...KX.coast,...land]),strand:L(KX.shore),strand2:L(land),skog:mjuk(kontur(wood,nx,nz,.5)),ang:L(D.meadows),aker:L(D.fields),golf:D.golf.map(([p,k])=>[p,ram(p),k]),sand:L(D.sand),dammar:L((D.dammar||[]).map(q=>q.p)),
   park:L(parks),bana:L(R?['main','kart','skid','pad'].flatMap(k=>R[k]):[]),hus,ral:L(D.rail),vagar,kant,
   tomt:L(D.yards),gang:L([...(D.cycles||[]).map(p=>Array.isArray(p[0]?.[0])?p[0]:p),...(D.walks||[])]),uppfart:(D.entries||[]).map(([a,b,v])=>[[a,b],ram([a,b]),v]),staket:L((D.fences||[]).map(q=>[q[0],q[1]])),
   brygga:[...L((D.marina?.docks||[]).map(([a,b,c,d])=>[[a,b],[c,d]])),...L([D.pier])],trad:D.trees,pool:D.pools||[],rutor:ica?[...Array.from({length:14},(_,i)=>ica.spot(i)),...(ica.extra||[])].filter(q=>q&&Number.isFinite(q.x)):[]}}
 function mala(c,W,H,zoom,ux,uy,S){
  const t0=performance.now(),k=bs*zoom,ox=480+(box-bx0*bs-ux)*zoom,oz=530+(boz-bz0*bs-uy)*zoom   // skärm = värld * k + o
  const vx0=-ox/k,vz0=-oz/k,vx1=(960-ox)/k,vz1=(1060-oz)/k,syns=(r,m=0)=>r[2]>vx0-m&&r[0]<vx1+m&&r[3]>vz0-m&&r[1]<vz1+m
  const fyll=(l,f)=>{c.fillStyle=f;c.beginPath();for(const q of l)if(syns(q[1])){const p=q[0];c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath()}c.fill()}
  const linje=(l,f,b,stang)=>{c.strokeStyle=f;c.lineWidth=b;c.beginPath();for(const q of l)if(syns(q[1]??q.r,b)){const p=q[0]??q.p;c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);if(stang)c.closePath()}c.stroke()}
  const px=n=>n/k,vx=zoom**.22   // px: så många kartenheter bred, i meter
  c.setTransform(S,0,0,S,0,0);c.fillStyle='#0d1b26';c.fillRect(0,0,960,1060)
  c.setTransform(S*k,0,0,S*k,S*ox,S*oz);c.lineJoin=c.lineCap='round'
  c.save();c.clip(G.kant)
  c.fillStyle='#35546f';c.fillRect(vx0,vz0,vx1-vx0,vz1-vz0)
  const fisk=globalThis.KVFISKE?.F.karta===1;if(fisk)ritaZoner(c,G.fisk??=zoner(q=>{for(const [x,z,b] of G.rader)q.fillRect(x,z,b,20);for(const [p] of G.land){q.beginPath();for(const [x,z] of p)q.lineTo(x,z);q.fill()}},nx,nz,x0,z0),px)   // William 0.263: fiskekartan
  const LAND='#2f3438',o=max(.3,px(.3));c.fillStyle=LAND;for(const [x,z,b] of G.rader)if(z<vz1&&z+20>vz0&&x<vx1&&x+b>vx0)c.fillRect(x-o,z-o,b+2*o,20+2*o)
  fyll(G.land,LAND);linje(G.strand2,'#4f6f8c',px(1.1*vx),true);linje(G.strand,'#4f6f8c',px(1.1*vx))
  // skogen: mjuk kant genom rutornas mittpunkter
  c.fillStyle='#2b4531';c.beginPath();for(const [p,r] of G.skog)if(syns(r)){const n=p.length,a=p[n-1],b=p[0];c.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=0;i<n;i++){const q=p[i],v=p[(i+1)%n];c.quadraticCurveTo(q[0],q[1],(q[0]+v[0])/2,(q[1]+v[1])/2)}c.closePath()}c.fill()
  fyll(G.ang,'#3a5537');fyll(G.aker,'#44563a')
  const F=['#365b3a','#3f6b40','#4f8248','#35546f','#c9b98a','#4a7a44'];for(const q of G.golf)fyll([q],F[q[2]]||F[0])
  fyll(G.dammar,'#35546f');fyll(G.sand,'#8f8565')
  if(k>.7)fyll(G.tomt,'#38443a')
  fyll(G.park,'#474d52');fyll(G.bana,'#3f4549')
  if(k>.7)for(const q of G.uppfart)if(syns(q[1],4))linje([q],'#4d5357',q[2]||2.8)
  if(k>.35)linje(G.gang,'#6d7276',max(1.6,px(.9)))
  linje(G.brygga,'#b7a781',max(2,px(1)))
  // vägarna: verklig bredd när man är nära, tjockare än på riktigt när man är långt ifrån
  const V=G.vagar.filter(v=>syns(v.r,30)),grupp=new Map();for(const v of V){const n=v.grus?2:v.stor?1:0,b=max(v.b,px([2.6,4.2,1.4][n]*vx)),q=n+'|'+b.toFixed(2);if(!grupp.has(q))grupp.set(q,[n,b,[]]);grupp.get(q)[2].push(v)}
  const lag=[...grupp.values()].sort((a,b)=>[1,2,0][a[0]]-[1,2,0][b[0]]||a[1]-b[1])
  for(const [n,b,l] of lag)if(n!==2)linje(l,'#1d2023',b+px(1.7*vx))
  // järnvägen: mörk linje med vita streck
  linje(G.ral,'#15181a',max(2.6,px(3.2*vx)));c.lineCap='butt';c.setLineDash([max(3,px(5)),max(3,px(5))]);linje(G.ral,'#6c7277',max(1.2,px(1.6*vx)));c.setLineDash([]);c.lineCap='round'
  for(const [n,b,l] of lag)linje(l,['#8b9096','#c3c7ca','#6f6a58'][n],b)
  if(k>2.2){c.lineCap='butt';c.setLineDash([3,3]);linje(V.filter(v=>v.b>6&&!v.grus),'#eef1f2',.16);c.setLineDash([]);c.lineCap='round'}
  // hus
  const nara=k>.9;for(const [x,z,b,d,a,oppet,r] of G.hus){if(x+r<vx0||x-r>vx1||z+r<vz0||z-r>vz1)continue
   c.save();c.translate(x,z);c.rotate(a);c.fillStyle=oppet?'#6b747b':'#525a60';c.fillRect(-b/2,-d/2,b,d);if(nara){c.strokeStyle='#20252a';c.lineWidth=max(.18,px(.8));c.strokeRect(-b/2,-d/2,b,d)}c.restore()}
  if(k>1.6){linje(G.staket,'#8a8272',max(.12,px(.8)))
   for(const [x,z,a] of G.pool)if(x>vx0-9&&x<vx1+9&&z>vz0-9&&z<vz1+9){c.save();c.translate(x,z);c.rotate(a||0);c.fillStyle='#59b4d6';c.fillRect(-3.6,-1.8,7.2,3.6);c.restore()}
   c.fillStyle='#3f6b44';c.beginPath();for(const [x,z,s] of G.trad)if(x>vx0-4&&x<vx1+4&&z>vz0-4&&z<vz1+4){const r=min(2.6,max(1,(s||6)*.24));c.moveTo(x+r,z);c.arc(x,z,r,0,2*PI)}c.fill()
   c.strokeStyle='#eef1f2';c.lineWidth=max(.12,px(.9));for(const q of G.rutor){c.save();c.translate(q.x,q.z);c.rotate(q.a);c.strokeRect(-2.6,-1.35,5.2,2.7);c.restore()}}
  c.restore()
  c.strokeStyle='#a9b2b866';c.lineWidth=px(2);c.stroke(G.kant)   // den diskreta kanten
  if(fisk){c.setTransform(S,0,0,S,0,0);ritaNamn(c,k,ox,oz)}
  // gatunamnen följer vägen
  if(k>.55){c.setTransform(S,0,0,S,0,0);c.font='600 '+min(19,13+k*.8).toFixed(1)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const satta=[]
   for(const v of V){if(!v.n)continue;const bredd=c.measureText(v.n).width
    let basta=null;for(let i=1;i<v.p.length;i++){const [a,b]=v.p[i-1],[e,f]=v.p[i],l=hypot(e-a,f-b)*k,x=(a+e)/2*k+ox,y=(b+f)/2*k+oz;if(x<30||x>930||y<20||y>1040)continue;if(!basta||l>basta[0])basta=[l,x,y,Math.atan2(f-b,e-a)]}
    if(!basta||basta[0]<bredd*.35||satta.some(q=>hypot(q[1]-basta[1],q[2]-basta[2])<(q[0]===v.n?420:46)))continue
    satta.push([v.n,basta[1],basta[2]]);let a=basta[3];if(a>PI/2)a-=PI;if(a<-PI/2)a+=PI
    c.save();c.translate(basta[1],basta[2]);c.rotate(a);c.lineWidth=4;c.strokeStyle='#14191dcc';c.strokeText(v.n,0,0);c.fillStyle='#f4f6f7';c.fillText(v.n,0,0);c.restore()}
   c.textAlign='start';c.textBaseline='alphabetic'}
  return performance.now()-t0}
 const duk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e}
 // c: kartans duk. Under en snabb zoom på en långsam dator visas det förra lagret så länge, och det skarpa ritas strax efter.
 function rita(c,S){
  if(!G)bygg()
  const W=960*S,H=1060*S,karta=globalThis.KVFISKE?.F.karta===1,q=[BV.zoom,BV.ux,BV.uy,S,karta].join();if(karta!==rita.karta){rita.karta=karta;oversikt=null}
  if(q!==nyckel){
   if(!lager||lager.width!==W)lager=duk(W,H),vy=null
   const nu=performance.now()
   if(vy&&kostnad>22&&vantar!==q){vantar=q
    if(!oversikt){oversikt=duk(960,1060);mala(oversikt.getContext('2d'),960,1060,1,480,530,1)}
    c.setTransform(S,0,0,S,0,0);const z=BV.zoom,[vz,vu,vv]=vy,r=z/vz
    c.fillStyle='#0d1b26';c.fillRect(0,0,960,1060);c.drawImage(oversikt,480-BV.ux*z,530-BV.uy*z,960*z,1060*z)
    c.drawImage(lager,480+(vu-BV.ux)*z-480*r,530+(vv-BV.uy)*z-530*r,960*r,1060*r)
    clearTimeout(rita.t);rita.t=setTimeout(om,70);return}
   kostnad=mala(lager.getContext('2d'),W,H,BV.zoom,BV.ux,BV.uy,S);nyckel=q;vy=[BV.zoom,BV.ux,BV.uy];vantar=0}
  c.setTransform(1,0,0,1,0,0);c.drawImage(lager,0,0);c.setTransform(S,0,0,S,0,0)}
 rita.info=()=>({kostnad,G})
 return rita}
