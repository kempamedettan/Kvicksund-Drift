// William 0.238: lackerna till Pilen RS som man låser upp med achievements (ACH i game.js). Varje lack är en egen färg (c), som
// sparas och skickas till de andra som en vanlig färg. Mönstret ritas på samma ytor som himmelslacken (world.js) första gången
// någon har den. ach = achievementet som låser upp den. knapp = hur den lilla rutan i garaget ser ut.
export const LACKER=[
 {c:'#d9a521',ach:'alla',namn:'Guld',knapp:'linear-gradient(135deg,#8a5a08,#ffe38a 40%,#d9a521 55%,#fff6c8 70%,#9a6a10)',glans:[150,0xffe9a8]},
 {c:'#2a9fd6',ach:'fiskmax',namn:'Mälaren',knapp:'radial-gradient(circle at 30% 30%,#d8fbff 12%,transparent 13%),radial-gradient(circle at 65% 60%,#d8fbff 9%,transparent 10%),linear-gradient(#5fd6e8,#0b4f8a)',glans:[120,0x8fd8ee]},
 {c:'#f2efe6',ach:'last15',namn:'Olles åkeri',knapp:'linear-gradient(160deg,#f7f4ea 38%,#c8262c 38% 56%,#173a6b 56% 72%,#f7f4ea 72%)',glans:[70,0x4a4a48]},
 {c:'#ffc30b',ach:'taxi30',namn:'Taxi',knapp:'repeating-conic-gradient(#15161a 0 25%,#ffc30b 0 50%) 50%/14px 14px',glans:[90,0x6a5a20]},
 {c:'#e9eef4',ach:'wanted',namn:'Polis',knapp:'repeating-conic-gradient(#1746b8 0 25%,#ffe23a 0 50%) 50%/16px 16px',glans:[70,0x4a4e55]}]
export const lackAv=c=>{c=String(c).toLowerCase();return LACKER.find(l=>l.c===c)||null}
// S = pixlar per meter, W = bredden. Bilden: sidorna överst (512 höga), sedan huven och taket/bakluckan (1024 var), sist fram och bak
const S=418,W=2048,TYP='italic 900 '
function yta(){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=1280;const c=cv.getContext('2d');c.scale(.5,.5);let fro=29
 const o={cv,c,rnd:()=>{fro=fro*16807%2147483647;return fro/2147483647},
  box(x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()},
  // fn(X,Y,dir): X(z) och Y(höjd) i meter. z är negativt framåt
  sidor(fn){for(const [y0,d] of [[0,1],[512,-1]])o.box(0,y0,W,512,()=>fn(z=>W/2+d*z*S,y=>512-(y-.15)*S,d))},
  huv(fn){o.box(0,1024,1024,1024,()=>fn(z=>-z*S,false))},tak(fn){o.box(1024,1024,1024,1024,()=>fn(z=>z*S,true))},
  andar(fn){o.box(0,2048,1024,512,()=>fn(y=>512-(y-.15)*S,true));o.box(1024,2048,1024,512,()=>fn(y=>512-(y-.15)*S,false))},
  form(col,L){c.fillStyle=col;c.beginPath();for(const q of L)c.lineTo(...q);c.fill()},
  text(t,x,y,h,col,kant,wide=9e3,font='Arial Black,Arial'){c.font=TYP+h+'px '+font;c.textAlign='center';c.textBaseline='middle';if(kant){c.lineJoin='round';c.lineWidth=h*.16;c.strokeStyle=kant;c.strokeText(t,x,y,wide)}c.fillStyle=col;c.fillText(t,x,y,wide)}}
 return o}
const RITA={
 alla(o){const {c,rnd}=o
  const guld=(w,h,v)=>{const g=c.createLinearGradient(0,0,v?w*.35:0,h);for(const [t,k] of [[0,'#fff3bd'],[.18,'#e6b83a'],[.36,'#a87212'],[.5,'#ffe48c'],[.66,'#c98f1c'],[.84,'#8a5a08'],[1,'#e2b13a']])g.addColorStop(t,k);c.fillStyle=g;c.fillRect(0,0,w,h)
   c.globalAlpha=.2;for(let i=0;i<220;i++){c.fillStyle=i%2?'#fffbe0':'#7a4e06';c.fillRect(rnd()*w,rnd()*h,40+rnd()*160,1.5)}c.globalAlpha=1}
  const facett=(x,y,r)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4;o.form(['#fff6cf','#f4cf5a','#b67c14','#8a5a08','#a87212','#e2b13a','#ffe9a0','#fffbe8'][i],[[x,y],[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(b)*r,y+Math.sin(b)*r]])}}
  o.sidor((X,Y,d)=>{guld(W,512,1)
   for(const z of [-1.7,-.75,.75,1.75])o.form('#fff8d8aa',[[X(z),0],[X(z+.16),0],[X(z-.2),512],[X(z-.36),512]])
   o.form('#5a3a04',[[X(-2.6),Y(.33)],[X(2.6),Y(.42)],[X(2.6),Y(.4)],[X(-2.6),Y(.31)]]);o.text('100 %',X(.08),Y(.62),150,'#fff6cf','#6a4406');o.text('THE COMPLETIONIST',X(1.62),Y(.55),34,'#5a3a04',null,330);facett(X(-1.95),Y(.62),46)})
  o.huv(y=>{guld(1024,1024);facett(512,y(-1.45),170);facett(512,y(-1.45),110);for(const s of [-1,1])o.form('#6a440699',[[512+s*210,0],[512+s*230,0],[512+s*330,1024],[512+s*290,1024]])})
  o.tak(y=>{guld(1024,1024,1);facett(512,y(.8),190);facett(512,y(.8),120);o.text('PILEN RS',512,y(1.95),92,'#fff6cf','#6a4406')})
  o.andar(()=>guld(1024,512,1))},
 fiskmax(o){const {c,rnd}=o
  const vatten=(w,h,upp)=>{const g=c.createLinearGradient(0,upp?h:0,0,upp?0:h);for(const [t,k] of [[0,'#8ff0ee'],[.25,'#34b6d8'],[.65,'#1474b4'],[1,'#07376e']])g.addColorStop(t,k);c.fillStyle=g;c.fillRect(0,0,w,h)
   // solnätet i vattnet
   c.strokeStyle='#d6fbff';c.lineCap='round';for(let i=0;i<w*h/5200;i++){const x=rnd()*w,y=rnd()*h,r=22+rnd()*46;c.globalAlpha=.12+.3*rnd()*(1-(upp?0:y/h)*.7);c.lineWidth=2+rnd()*4;c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x-r*.4,y-r*.5,x,y+(rnd()-.5)*18);c.quadraticCurveTo(x+r*.5,y+r*.45,x+r,y-r*.12);c.stroke()}c.globalAlpha=1}
  const bubblor=(x,y,n,k)=>{for(let i=0;i<n;i++){const r=(4+rnd()*13)*k,u=x+(rnd()-.5)*150*k,v=y-i*24*k;c.globalAlpha=.75;c.strokeStyle='#eaffff';c.lineWidth=3;c.beginPath();c.arc(u,v,r,0,7);c.stroke();c.fillStyle='#ffffff';c.beginPath();c.arc(u-r*.35,v-r*.35,r*.24,0,7);c.fill()}c.globalAlpha=1}
  const fisk=(x,y,k,d,col)=>{c.save();c.translate(x,y);c.scale(k*d,k);c.fillStyle=col;c.beginPath();c.moveTo(58,0);c.quadraticCurveTo(14,-34,-42,-4);c.lineTo(-72,-26);c.lineTo(-62,0);c.lineTo(-72,26);c.lineTo(-42,4);c.quadraticCurveTo(14,34,58,0);c.fill();c.fillStyle='#e8ffff';c.beginPath();c.arc(36,-6,4.5,0,7);c.fill();c.restore()}
  const skum=(X,y,a,b,h)=>{for(const [dy,col] of [[14,'#7fdff0'],[0,'#ffffff']]){c.fillStyle=col;c.beginPath();c.moveTo(X(a),-10);for(let i=0;i<=26;i++){const z=a+(b-a)*i/26;c.quadraticCurveTo(X(z-(b-a)/52),y+dy+h*(i%2?1:.15)+8*Math.sin(i*1.7),X(z),y+dy+h*(i%2?.2:.9)*.6)}c.lineTo(X(b),-10);c.fill()}}
  o.sidor((X,Y,d)=>{vatten(W,512);skum(X,Y(1.02),-2.6,2.6,34);fisk(X(-1.55),Y(.45),1.5,-d,'#06305ecc');fisk(X(-.95),Y(.68),.8,-d,'#06305eaa');fisk(X(1.05),Y(.42),1.1,-d,'#06305ecc');fisk(X(.2),Y(.62),2.3,-d,'#042649');bubblor(X(-.35),Y(.55),6,.8);bubblor(X(1.8),Y(.32),8,1)})
  o.huv(y=>{vatten(1024,1024,true);for(let r=70;r<470;r+=62){c.globalAlpha=.85-r/620;c.strokeStyle='#f2ffff';c.lineWidth=11;c.beginPath();c.ellipse(512,y(-1.4),r,r*.72,0,0,7);c.stroke()}c.globalAlpha=1;bubblor(300,y(-.9),6,1.2);bubblor(760,y(-1.7),6,1.2)})
  o.tak(y=>{vatten(1024,1024,true);fisk(512,y(.75),4,1,'#042649');bubblor(760,y(.8),7,1.3);fisk(360,y(1.9),1.6,1,'#06305ecc');fisk(640,y(2.05),1.3,1,'#06305ecc')})
  o.andar(Y=>{vatten(1024,512);bubblor(200,Y(.35),6,1);bubblor(820,Y(.35),6,1)})},
 last15(o){const {c}=o,VIT='#f7f4ea',ROD='#c8262c',BLA='#173a6b',GUL='#f0b43a',bg=(w,h)=>{c.fillStyle=VIT;c.fillRect(0,0,w,h)}
  // lastbilsränderna: tre band som sveper uppåt bakåt
  o.sidor((X,Y)=>{bg(W,512);const b=(y,t,col)=>{const u=[],n=[];for(let i=0;i<=20;i++){const z=-2.6+5.2*i/20,h=y+.42*Math.max(0,(z-.1)/2.5)**1.6;u.push([X(z),Y(h+t)]);n.unshift([X(z),Y(h)])}o.form(col,[...u,...n])}
   b(.3,.16,ROD);b(.255,.035,GUL);b(.1,.145,BLA);b(.47,.02,BLA);o.text('OLLES ÅKERI',X(.1),Y(.66),92,BLA,'#ffffff',560);o.text('KVICKSUND · TUMBO',X(.1),Y(.53),26,ROD,null,400);o.text('15',X(-1.72),Y(.6),70,ROD)})
  o.huv(y=>{bg(1024,1024);for(const s of [-1,1])for(const [a,b,col] of [[150,250,ROD],[262,284,GUL],[296,400,BLA]])o.form(col,[[512+s*a,0],[512+s*b,0],[512+s*(b+60),1024],[512+s*(a+20),1024]]);o.text('OLLES',512,y(-1.45),84,BLA,VIT,270)})
  o.tak(y=>{bg(1024,1024);for(const s of [-1,1])for(const [a,b,col] of [[190,290,ROD],[302,322,GUL],[334,440,BLA]])o.form(col,[[512+s*a,0],[512+s*b,0],[512+s*b,1024],[512+s*a,1024]]);o.text('ÅKERI',512,y(.75),96,BLA,VIT,330);o.text('LÅNGTRADARE PÅ RIKTIGT',512,y(1.95),30,ROD,null,360)})
  o.andar(Y=>{bg(1024,512);c.fillStyle=ROD;c.fillRect(0,Y(.44),1024,60);c.fillStyle=BLA;c.fillRect(0,Y(.29),1024,300)})},
 taxi30(o){const {c}=o,GUL='#ffc30b',SV='#141519',bg=(w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffd84a');g.addColorStop(1,'#f5a800');c.fillStyle=g;c.fillRect(0,0,w,h)}
  const rutor=(x,y,n,r,s,tona)=>{for(let i=0;i<n;i++)for(let j=0;j<r;j++)if((i+j)%2===0){const k=tona?Math.max(0,1-i/n*1.15):1,q=s*Math.sqrt(k);c.fillStyle=SV;c.fillRect(x+tona*i*s+(tona<0?s-q:0)+(tona?0:i*s),y+j*s+(s-q)/2,q,q)}}
  const eld=(X,Y,pal)=>{for(const [k,col] of pal){c.fillStyle=col;c.beginPath();c.moveTo(X(-2.7),Y(.05));for(let i=0;i<9;i++){const z=-2.5+i*.36,h=(.98-i*.075)*k;c.quadraticCurveTo(X(z),Y(h),X(z+.42*k),Y(h-.06));c.quadraticCurveTo(X(z+.06),Y(h-.1),X(z+.2),Y(h-.24*k))}c.lineTo(X(.9),Y(.05));c.fill()}}
  o.sidor((X,Y,d)=>{bg(W,512);eld(X,Y,[[1,SV],[.86,'#e2401a'],[.68,'#ff8a1a'],[.46,GUL]]);rutor(X(2.6)-(d>0?46:0),Y(.5),30,3,46,-d);o.text('TAXI',X(.42),Y(.66),150,SV,'#ffffff');o.text('30',X(1.95),Y(.82),58,SV)})
  o.huv(y=>{bg(1024,1024);for(const s of [-1,1])for(const [k,col] of [[1,SV],[.8,'#e2401a'],[.58,'#ff8a1a'],[.34,GUL]]){c.fillStyle=col;c.beginPath();c.moveTo(512+s*520,1024);for(let i=0;i<6;i++){const v=1024-i*165,b=s*(520-i*30),t=s*(520-(330-i*34)*k);c.quadraticCurveTo(512+t,v-20,512+t*.97,v-110*k);c.quadraticCurveTo(512+t*1.15,v-60,512+b*.9,v-150)}c.lineTo(512+s*520,0);c.fill()}o.text('TAXI',512,y(-1.35),130,SV,'#ffffff',330)})
  o.tak(y=>{bg(1024,1024);for(let i=0;i<18;i++)for(let j=0;j<18;j++)if((i+j)%2===0){const k=Math.min(1,Math.abs(j-8.5)/8.5+.12),q=58*k;c.fillStyle=SV;c.fillRect(i*58+(58-q)/2,j*58+(58-q)/2,q,q)}o.text('TAXI',512,y(.85),190,SV,'#ffffff');o.text('LEDIG',512,y(1.98),84,'#e2401a','#ffffff')})
  o.andar(Y=>{bg(1024,512);rutor(0,Y(.42),23,3,46,0)})},
 wanted(o){const {c}=o,VIT='#eef2f6',BLA='#1746b8',GUL='#ffe23a',ROD='#d12a2a',bg=(w,h)=>{c.fillStyle=VIT;c.fillRect(0,0,w,h)}
  const rutor=(x,y,n,r,w,h)=>{for(let i=0;i<n;i++)for(let j=0;j<r;j++){c.fillStyle=(i+j)%2?BLA:GUL;c.fillRect(x+i*w,y+j*h,w+1,h+1)}}
  // skotthål med sprickor i lacken
  const hal=(x,y,r)=>{c.strokeStyle='#5a616a';c.lineWidth=2.4;for(let i=0;i<7;i++){const a=i*.9+x;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r*2.5,y+Math.sin(a)*r*2.5);c.stroke()}c.fillStyle='#aab3bc';c.beginPath();c.arc(x,y,r*1.4,0,7);c.fill();c.fillStyle='#14171b';c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  o.sidor((X,Y)=>{bg(W,512);rutor(0,Y(.55),22,2,94,62);c.fillStyle=ROD;c.fillRect(0,Y(.215),W,9);o.text('POLIS',X(.12),Y(.72),104,BLA,VIT,500);o.text('MOST WANTED',X(1.72),Y(.7),36,ROD,null,300);for(const [z,y] of [[-1.62,.72],[-1.35,.6],[-.8,.4],[1.1,.66],[1.3,.34]])hal(X(z),Y(y),9)})
  o.huv(y=>{bg(1024,1024);rutor(0,y(-.5)-40,11,2,94,62);o.text('POLIS',512,y(-1.4),150,BLA,null,520);o.text('★ ★ ★',512,y(-1.75),70,'#e8a800',null);hal(360,y(-1.1),13);hal(690,y(-1.95),13)})
  o.tak(y=>{bg(1024,1024);rutor(0,y(1.42),11,2,94,62);o.text('POLIS',512,y(.75),170,BLA,null,560);o.text('MOST WANTED',512,y(2.02),60,ROD,null,420)})
  o.andar(Y=>{bg(1024,512);rutor(0,Y(.52),11,2,94,62);for(const x of [260,620])hal(x,Y(.62),10)})}}
const mat={}
export function lackMaterial(T,c){const l=lackAv(c);if(!l)return null
 return mat[l.c]??=(()=>{const o=yta();RITA[l.ach](o);const t=new T.CanvasTexture(o.cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return new T.MeshPhongMaterial({map:t,shininess:l.glans[0],specular:l.glans[1],flatShading:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})})()}
