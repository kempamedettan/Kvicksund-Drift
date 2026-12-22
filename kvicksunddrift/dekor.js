// Kevin 0.152: dekaler till Pilen RS (tillvalet dekor i KVKIT, world.js). De ritas ovanpå lacken på genomskinlig botten, så att de går att
// blanda med vilken färg som helst. Bilden har samma uppdelning som Coral Ivory-lacken i world.js: vänster sida, höger sida, huven,
// taket med bakluckan, fronten och bakdelen. S = pixlar per meter, z = -2.45 fram till 2.45 bak, y = höjd i meter.
// Ny dekal: en rad sist i DEKOR och en funktion med samma plats i RITA. Ändra aldrig ordningen (numret skickas till de andra), högst tio.
export const DEKOR=['Ingen','Racing 56','Flammor','Kamouflage','Schackrutor','Blixtar','Retroränder','Sverige','Körsbärsblom','Neonlinjer']
const S=418,W=2048
let fro=7;const rnd=()=>{fro=(fro*16807)%2147483647;return fro/2147483647}   // egen slump: samma mönster hos alla
const text=(c,t,x,y,s,f,w,font='italic 900 ')=>{c.font=font+s+'px Arial Black,Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.fillText(t,x,y,w)}
const form=(c,f,p)=>{c.fillStyle=f;c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));c.closePath();c.fill()}
// d: {sida(fn(X,Y,dir)), huv(fn(y)), tak(fn(y)), fram(fn(Y)), bak(fn(Y))}
const RITA=[null,
 (c,d)=>{   // Racing 56: rally-ränder och startnummer
  const nr=(x,y,r)=>{c.fillStyle='#f6f4ec';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.lineWidth=r*.09;c.strokeStyle='#15171c';c.stroke();text(c,'56',x-r*.04,y+r*.05,r*1.05,'#15171c',r*1.6)}
  d.sida((X,Y)=>{for(const [a,b,f] of [[1.0,1.28,'#f6f4ec'],[1.36,1.46,'#15171c'],[1.54,1.60,'#f6f4ec']])form(c,f,[[X(a),Y(.15)],[X(b),Y(.15)],[X(b+.75),Y(1.35)],[X(a+.75),Y(1.35)]]);nr(X(.05),Y(.6),84);text(c,'KVICKSUND',X(.62),Y(.42),38,'#f6f4ec',250);text(c,'RACING',X(.62),Y(.33),30,'#15171c',170)})
  d.huv(y=>{for(const [x,w,f] of [[360,120,'#f6f4ec'],[500,34,'#15171c']]){c.fillStyle=f;c.fillRect(x,0,w,1024)}})
  d.tak(y=>{for(const [x,w,f] of [[544,120,'#f6f4ec'],[490,34,'#15171c']]){c.fillStyle=f;c.fillRect(x,0,w,1024)}nr(330,y(.85),90)})},
 (c,d)=>{   // flammor från fronten
  const lagor=[['#d8261c',1],['#ff7a1a',.8],['#ffc928',.55],['#fff3b0',.28]]
  d.sida((X,Y)=>{for(const [f,k] of lagor){c.fillStyle=f;c.beginPath();c.moveTo(X(-2.5),Y(.1));c.lineTo(X(-2.5),Y(.95));const T=[[-.4,.92],[-1.0,.74],[.75,.72],[-.55,.58],[.35,.52],[-.7,.42],[1.0,.36],[-.4,.26],[.3,.2],[-1.2,.1]]
   let py=.95;for(const [z,y] of T){const zz=-2.5+(z+2.5)*k;c.quadraticCurveTo(X(-2.5+(zz+2.5)*.55),Y((py+y)/2+.03),X(zz),Y(y));py=y}c.fill()}})
  d.huv(y=>{for(const [f,k] of lagor){c.fillStyle=f;c.beginPath();c.moveTo(0,1024);const T=[[60,-.5],[150,-1.3],[260,-.2],[380,-1.35],[512,-.1],[644,-1.35],[764,-.2],[874,-1.3],[964,-.5]];let px=0;for(const [x,z] of T){const zz=-2.45+(z+2.45)*k;c.quadraticCurveTo((px+x)/2,y(-2.45+(zz+2.45)*.4),x,y(zz));px=x}c.lineTo(1024,1024);c.fill()}})
  d.fram(Y=>{c.fillStyle='#ffc928';c.fillRect(0,0,1024,512)})},
 (c,d)=>{   // kamouflage
  const flack=(w,h)=>{c.fillStyle='#59633f';c.fillRect(0,0,w,h);for(const f of ['#2f3a26','#8b7d55','#1d2119']){c.fillStyle=f;for(let i=0;i<w*h/42000;i++){const x=rnd()*w,y=rnd()*h,r=34+rnd()*62;c.beginPath();for(let k=0;k<=9;k++){const a=k/9*6.283,q=r*(.62+.5*Math.abs(Math.sin(k*2.1+i)));c.lineTo(x+Math.cos(a)*q*1.6,y+Math.sin(a)*q)}c.fill()}}}
  d.sida(()=>flack(W,512));d.huv(()=>flack(1024,1024));d.tak(()=>flack(1024,1024));d.fram(()=>flack(1024,512));d.bak(()=>flack(1024,512))},
 (c,d)=>{   // schackrutor som löses upp framåt
  const q=52
  d.sida((X,Y,dir)=>{for(let i=0;i<24;i++)for(let j=0;j<10;j++){if((i+j)%2)continue;const z=2.45-i*q/S;if(rnd()<(i-9)/12)continue;c.fillStyle='#f6f4ec';c.fillRect(X(z)-(dir>0?q:0),j*q,q,q)}
   for(let i=0;i<24;i++)for(let j=0;j<10;j++){if(!((i+j)%2)||rnd()<(i-9)/12)continue;c.fillStyle='#15171c';c.fillRect(X(2.45-i*q/S)-(dir>0?q:0),j*q,q,q)}})
  d.tak(()=>{for(let i=0;i<20;i++)for(let j=0;j<20;j++){c.fillStyle=(i+j)%2?'#15171c':'#f6f4ec';c.fillRect(i*q-8,j*q,q,q)}})
  d.huv(y=>{for(let i=0;i<4;i++)for(let j=0;j<20;j++){c.fillStyle=(i+j)%2?'#15171c':'#f6f4ec';c.fillRect(408+i*q,j*q,q,q)}})
  d.bak(()=>{for(let i=0;i<20;i++)for(let j=0;j<10;j++){c.fillStyle=(i+j)%2?'#15171c':'#f6f4ec';c.fillRect(i*q-8,j*q,q,q)}})},
 (c,d)=>{   // blixtar
  const blixt=(P,w)=>{for(const [f,k] of [['#15171c',w*2.1],['#ffd21f',w*1.35],['#fffbe0',w*.4]]){c.strokeStyle=f;c.lineWidth=k;c.lineJoin='miter';c.beginPath();P.forEach(p=>c.lineTo(p[0],p[1]));c.stroke()}}
  d.sida((X,Y)=>{blixt([[X(-2.6),Y(.55)],[X(-1.2),Y(.78)],[X(-1.0),Y(.5)],[X(.35),Y(.72)],[X(.55),Y(.4)],[X(1.7),Y(.8)],[X(1.85),Y(.6)],[X(2.6),Y(.95)]],34);blixt([[X(-.6),Y(.55)],[X(-.35),Y(.3)],[X(-.1),Y(.38)],[X(.2),Y(.1)]],16)})
  d.huv(y=>blixt([[300,y(0)],[620,y(-.85)],[430,y(-1.0)],[760,y(-2.6)]],38));d.tak(y=>blixt([[724,y(0)],[404,y(.9)],[600,y(1.05)],[300,y(2.6)]],38))},
 (c,d)=>{   // 70-talsränder i orange, gult och brunt
  const F=['#5a2d17','#c8481c','#f08a24','#ffd070']
  d.sida((X,Y)=>F.forEach((f,i)=>{c.strokeStyle=f;c.lineWidth=31;c.beginPath();const o=i*.074;c.moveTo(X(-2.6),Y(.3+o));c.lineTo(X(-.3),Y(.3+o));c.bezierCurveTo(X(.5),Y(.3+o),X(.75),Y(.62+o),X(1.35),Y(.66+o));c.lineTo(X(2.6),Y(.66+o));c.stroke()}))
  const rakt=()=>F.forEach((f,i)=>{c.fillStyle=f;c.fillRect(446+i*33,0,33,1024)});d.huv(rakt);d.tak(rakt)
  d.bak(Y=>F.forEach((f,i)=>{c.fillStyle=f;c.fillRect(446+(3-i)*33,0,33,512)}));d.fram(Y=>F.forEach((f,i)=>{c.fillStyle=f;c.fillRect(446+(3-i)*33,0,33,512)}))},
 (c,d)=>{   // Sverige: blått med gult kors
  const B='#0b5fae',G='#ffcd00',kors=(w,h,x,y,t)=>{c.fillStyle=B;c.fillRect(0,0,w,h);c.fillStyle=G;c.fillRect(x-t/2,0,t,h);c.fillRect(0,y-t/2,w,t)}
  d.sida((X,Y)=>{kors(W,512,X(-.62),Y(.56),74);text(c,'SVERIGE',X(.28),Y(.38),50,'#ffffff',330)});d.huv(y=>kors(1024,1024,512,y(-1.35),110));d.tak(y=>kors(1024,1024,512,y(.8),110))
  d.fram(Y=>{c.fillStyle=B;c.fillRect(0,0,1024,512);c.fillStyle=G;c.fillRect(457,0,110,512)});d.bak(Y=>{c.fillStyle=B;c.fillRect(0,0,1024,512);c.fillStyle=G;c.fillRect(457,0,110,512)})},
 (c,d)=>{   // körsbärsblom
  const blom=(x,y,r)=>{for(let k=0;k<5;k++){const a=k*1.2566+r;c.fillStyle=k%2?'#ffb3cf':'#ffc9de';c.beginPath();c.ellipse(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.6,r*.42,a,0,7);c.fill()}c.fillStyle='#d8357a';c.beginPath();c.arc(x,y,r*.2,0,7);c.fill()}
  const kvist=(P,n,h)=>{c.strokeStyle='#3b2322';c.lineCap='round';c.lineWidth=11;c.beginPath();P.forEach(p=>c.lineTo(p[0],p[1]));c.stroke();for(let i=0;i<n;i++){const k=rnd()*(P.length-1),j=Math.floor(k),t=k-j,a=P[j],b=P[j+1]||a;blom(a[0]+(b[0]-a[0])*t+(rnd()-.5)*h,a[1]+(b[1]-a[1])*t+(rnd()-.5)*h,17+rnd()*21)}}
  d.sida((X,Y)=>{kvist([[X(2.5),Y(.78)],[X(1.5),Y(.7)],[X(.7),Y(.5)],[X(-.2),Y(.56)],[X(-1.0),Y(.38)]],44,120);for(let i=0;i<22;i++){c.fillStyle='#ffc9de';c.beginPath();c.ellipse(X(-.6-rnd()*1.7),Y(.25+rnd()*.5),11,6,rnd()*3,0,7);c.fill()}})
  d.huv(y=>kvist([[1000,y(-.1)],[720,y(-.7)],[560,y(-1.3)],[250,y(-1.8)]],34,150));d.tak(y=>kvist([[40,y(2.3)],[330,y(1.8)],[480,y(1.0)],[760,y(.5)]],34,150))},
 (c,d)=>{   // neonlinjer
  const lin=(P,f,w)=>{for(const [k,a] of [[4.2,.16],[2.4,.35],[1,1]]){c.globalAlpha=a;c.strokeStyle=k===1?'#ffffff':f;c.lineWidth=w*k;c.lineJoin='round';c.beginPath();P.forEach(p=>c.lineTo(p[0],p[1]));c.stroke()}c.globalAlpha=1;c.strokeStyle=f;c.lineWidth=w*.95;c.stroke()}
  d.sida((X,Y)=>{[['#19e3ff',0],['#ff2bd6',.09],['#8d5bff',.18]].forEach(([f,o])=>lin([[X(-2.6),Y(.34+o)],[X(-.9+o),Y(.34+o)],[X(-.65+o),Y(.5+o)],[X(.9+o),Y(.5+o)],[X(1.15+o),Y(.62+o)],[X(2.6),Y(.62+o)]],f,9));for(let i=0;i<7;i++)lin([[X(.1+i*.12),Y(.2)],[X(.2+i*.12),Y(.34)]],'#19e3ff',6)})
  const rut=()=>{for(const [f,x] of [['#19e3ff',330],['#ff2bd6',400],['#ff2bd6',624],['#19e3ff',694]])lin([[x,0],[x,420],[x+(x<512?-90:90),560],[x+(x<512?-90:90),1024]],f,9)};d.huv(rut);d.tak(rut)}]
const klara=[]
export function dekorMat(T,i){
 if(!RITA[i])return null
 if(klara[i])return klara[i]
 const cv=document.createElement('canvas');cv.width=W/2;cv.height=1280;const c=cv.getContext('2d');c.scale(.5,.5);fro=7+i*131
 const box=(x,y,w,h,fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn();c.restore()},Y=y=>512-(y-.15)*S
 RITA[i](c,{sida(fn){for(const [y0,dir] of [[0,1],[512,-1]])box(0,y0,W,512,()=>fn(z=>W/2+dir*z*S,Y,dir))},huv:fn=>box(0,1024,1024,1024,()=>fn(z=>-z*S)),tak:fn=>box(1024,1024,1024,1024,()=>fn(z=>z*S)),fram:fn=>box(0,2048,1024,512,()=>fn(Y)),bak:fn=>box(1024,2048,1024,512,()=>fn(Y))})
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return klara[i]=new T.MeshPhongMaterial({map:t,transparent:true,alphaTest:.02,depthWrite:false,shininess:60,specular:0x3a332e,flatShading:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
}
