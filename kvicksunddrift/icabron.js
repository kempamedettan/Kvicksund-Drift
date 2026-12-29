// Oskar 0.267: ICA Nära Bron utifrån, i Grafik Hög. Byggt efter ett foto framifrån: gul stående panel, korrugerad mörk plåt, röd entré, bandet med
// öppettiderna. Det gamla huset (icaUte i platser.js) ligger kvar och visas i Grafik Låg. Väggar man krockar med, dörrarna och insidan är samma.
// Bilderna ica-*.jpg och modellerna i ica-saker.bin är omgjorda från Poly Haven (CC0): white_planks_clean, box_profile_metal_sheet, concrete_wall_004,
// weathered_brown_planks, exterior_aircon_unit, wooden_picnic_table, moon_rock_02 och cement_bag. De laddas när man är inom 280 m.
// Mått: f längs fasaden (öster är plus), h uppåt, r inåt, som i icaUte. Allt räknas om till kartans mått direkt. #gammalica visar det gamla.
import * as T from './three.js'
import {kval} from './mark.js'
import {geo as lovgeo} from './lov.js'
import {RUM} from './icagarage.js'
const {sin,cos,PI,hypot,abs,min,max,floor,atan2,sqrt}=Math
export const pa=()=>!globalThis.KVCPU&&!/gammalica/i.test(location.hash)

// ---------------------------------------------------------------- det gamla: märks i platser.js och släcks när det nya visas
const gamla=[],nya=[],tag=new Map();let plats=null
export function start(L){const n=L.map(l=>l.length);return ()=>{if(pa())L.forEach((l,i)=>{for(let j=n[i];j<l.length;j++)if(!l[j].kross)l[j].ica=true})}}
export function geo(q,g,mat){if(!q.ica)return g;let k=tag.get(g);if(!k){k=g.clone();k.type=g.type;k.userData={...g.userData,ica:true,mat:g.userData.mat||mat.clone()};tag.set(g,k)}return k}
export const gammal=o=>{gamla.push(o);if(o.isInstancedMesh)o.kvAntal=o.count;return o}
export const samla=scene=>{for(const o of scene.children)if(o.geometry?.userData.ica&&!gamla.includes(o))gammal(o)}
export const satt=(x,z,w,d,a,y0,mark,stenar)=>{plats={x,z,hw:w/2,hd:d/2,a,y0,mark,stenar}}

// ---------------------------------------------------------------- ytorna. Bilderna är ljusa runt 0,4, så att hörnens färg ger tonen
const ICAROD='#e3000f',YT={},vantar=[];let kvarBild=0
const tom=farg=>{const t=new T.Texture();t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(farg)t.colorSpace=T.SRGBColorSpace;return t}
const bild=(f,farg)=>{const t=tom(farg);vantar.push([t,f]);return t}
function ytorna(){
 const L=(f,n)=>{const m=new T.MeshLambertMaterial({vertexColors:true,map:bild(f,true),normalMap:bild(f+'-n')});m.color.setRGB(2.5,2.5,2.5);m.normalScale.set(n,n);return m}
 YT.panel=L('panel',1.5);YT.betong=L('betong',.9);YT.tra=L('tra',1.2)
 YT.plat=new T.MeshPhongMaterial({vertexColors:true,map:bild('plat',true),normalMap:bild('plat-n'),specular:0x2c3034,shininess:26});YT.plat.color.setRGB(2.5,2.5,2.5);YT.plat.normalScale.set(.5,.5)
 YT.slat=new T.MeshPhongMaterial({vertexColors:true,specular:0x24272a,shininess:40})
 YT.saker=new T.MeshLambertMaterial({vertexColors:true,map:bild('saker',true)})
 const t=skyltar();YT.skylt=new T.MeshPhongMaterial({vertexColors:true,map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3,specular:0x141414,shininess:50})
 YT.ljus=new T.MeshBasicMaterial({vertexColors:true})
 // fönster: mörkt glas som speglar himlen, samma spegling som på Stensjöpärlan (fasad.js)
 YT.glas=new T.MeshLambertMaterial({vertexColors:true});YT.glas.customProgramCacheKey=()=>'icaglas'
 YT.glas.onBeforeCompile=s=>{s.vertexShader='varying vec3 iW,iN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\niW=(modelMatrix*vec4(position,1.)).xyz;iN=normal;')
  s.fragmentShader='varying vec3 iW,iN;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 v=normalize(iW-cameraPosition),n=normalize(iN),r=reflect(v,n);float fr=.2+.7*pow(1.-abs(dot(v,n)),3.);r.x+=sin(iW.y*3.1+iW.x*1.7)*.02;
vec3 him=mix(vec3(.1,.14,.08),mix(vec3(.62,.72,.8),vec3(.2,.38,.62),smoothstep(0.,.6,r.y)),smoothstep(-.12,.16+.05*sin(atan(r.z,r.x)*17.),r.y));
diffuseColor.rgb=mix(diffuseColor.rgb,him,fr);}`)}}

// ---------------------------------------------------------------- skyltarna och affischerna, ritade på en gemensam bild
const RUTA={}   // namn: [x, y, bredd, höjd] på bilden
function skyltar(){
 const N=2048,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,N,N)
 const ruta=(n,x,y,w,h,bg,fn)=>{RUTA[n]=[x,y,w,h];c.save();c.beginPath();c.rect(x-3,y-3,w+6,h+6);c.clip();c.fillStyle=bg;c.fillRect(x-3,y-3,w+6,h+6);c.translate(x,y);fn?.(w,h);c.restore()}
 const text=(t,x,y,s,f,o={})=>{c.fillStyle=f;c.font=(o.v||'bold')+' '+s+'px '+(o.f||'"Arial Narrow",Arial,sans-serif');c.textAlign=o.a||'center';c.textBaseline='alphabetic';c.fillText(t,x,y,o.m||1e4)}
 // ordet ICA med tjocka streck
 const ica=(x,y,w,f=ICAROD)=>{const h=w*.42,l=w*.125;c.save();c.translate(x-w/2,y);c.strokeStyle=c.fillStyle=f;c.lineWidth=l
  c.fillRect(w*.02,0,l,h);c.beginPath();c.ellipse(w*.4,h/2,w*.17,h/2-l/2,0,-PI*.27,PI*.27,true);c.stroke()
  c.beginPath();c.moveTo(w*.6,h);c.lineTo(w*.74,0);c.lineTo(w*.86,0);c.lineTo(w,h);c.lineTo(w*.875,h);c.lineTo(w*.85,h*.79);c.lineTo(w*.75,h*.79);c.lineTo(w*.725,h);c.fill()
  c.globalCompositeOperation='source-over';c.fillStyle=f===ICAROD?'#fbfaf7':'#d3121f';c.beginPath();c.moveTo(w*.77,h*.6);c.lineTo(w*.8,h*.26);c.lineTo(w*.83,h*.6);c.fill();c.restore();return h}
 const nara=(w,y,k,bron)=>{const h=ica(w/2,y,w*k);c.fillStyle=ICAROD;c.fillRect(w*(1-k)/2,y+h+w*.055,w*k,w*.03);text('nära',w/2,y+h+w*.29,w*.25,ICAROD,{f:'Arial,sans-serif'});if(bron)text('BRON',w/2,y+h+w*.6,w*.31,'#1c3f7a',{v:'900',f:'Arial,sans-serif',m:w*.86})}
 const R=['#d8131f','#c60f1a'],band=w=>{const g=c.createLinearGradient(0,0,0,232);g.addColorStop(0,R[0]);g.addColorStop(1,R[1]);c.fillStyle=g;c.fillRect(-3,-3,w+6,240);c.fillStyle='rgba(0,0,0,.16)';for(let x=0;x<=w;x+=683)c.fillRect(x-1,0,3,232)}
 // bandet är 15,3 m långt och ligger på två rader. Den stora ICA-skylten sitter framför skarven i första delen
 ruta('band1',4,4,2040,226,R[0],w=>{band(w);c.fillStyle='#fbfaf7';c.fillRect(40,42,280,142);ica(180,62,236);text('BRON',560,178,176,'#fff',{v:'900',f:'Arial,sans-serif',m:430})
  text('Mån-Fre',1600,164,78,'#fff',{a:'right',m:215});text('7:30-20:00',1620,176,132,'#fff',{a:'left',m:405})})
 ruta('band2',4,240,2040,226,R[0],w=>{band(w);text('Lör',250,160,84,'#fff',{a:'right'});text('9:00-20:00',285,176,140,'#fff',{a:'left',m:620});text('Sön',1190,160,84,'#fff',{a:'right'});text('9:00-19:00',1225,176,140,'#fff',{a:'left',m:620})})
 ruta('stor',4,480,496,404,'#fbfaf7',w=>nara(w,34,.84));ruta('bron',512,480,380,440,'#fbfaf7',w=>nara(w,30,.84,true))
 ruta('postnord',904,480,320,108,'#1c9ad6',()=>{text('postnord',150,68,58,'#fff',{f:'Arial,sans-serif'});c.fillStyle='#fff';c.beginPath();c.arc(292,54,13,0,7);c.fill()})
 ruta('dhl',904,598,320,108,'#ffcc00',()=>{c.fillStyle='#d40511';for(let i=0;i<3;i++){c.fillRect(8,58+i*8,50,4);c.fillRect(262,58+i*8,50,4)}text('DHL',160,80,74,'#d40511',{v:'italic 900',f:'Arial,sans-serif'})})
 ruta('dsv',904,716,320,108,'#00205b',()=>text('DSV',160,82,82,'#fff',{v:'900',f:'Arial,sans-serif'}));ruta('rsec',904,834,320,86,'#f6f5f1',()=>text('R-SEC',160,62,58,'#22303c'))
 ruta('tider',1236,480,290,440,'#d3121f',w=>{text('Öppet',w/2,84,76,'#fff');[['Mån–Fre','7:30–20'],['Lördag','9–20'],['Söndag','9–19']].forEach(([a,b],i)=>{text(a,20,170+i*96,38,'#ffd9d9',{a:'left'});text(b,w-18,176+i*96,50,'#fff',{a:'right'})})})
 ruta('besok',1538,480,340,440,'#f6f5f1',w=>{text('Väl värt',w/2,72,58,'#26292b');text('ett besök!',w/2,128,58,'#26292b');c.translate(50,170);nara(240,0,.9,true)})
 // erbjudandena i röda ramar. Maten är enkla former
 const MAT={korv(){for(let i=0;i<4;i++){c.strokeStyle=i%2?'#a8432e':'#bd5236';c.lineWidth=34;c.lineCap='round';c.beginPath();c.moveTo(-74,-50+i*36);c.quadraticCurveTo(0,-22+i*36,74,-50+i*36);c.stroke()}},
  tomat(){for(const [x,y] of [[-46,14],[44,16],[0,-28]]){const g=c.createRadialGradient(x-14,y-16,4,x,y,48);g.addColorStop(0,'#ff8d6a');g.addColorStop(1,'#c91f17');c.fillStyle=g;c.beginPath();c.arc(x,y,44,0,7);c.fill();c.fillStyle='#3d7a2c';for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+cos(k*1.26)*10,y-34+sin(k*1.26)*5,13,4,k*1.26,0,7);c.fill()}}},
  brod(){for(const [y,f] of [[-30,'#b87834'],[28,'#cf8f45']]){c.fillStyle=f;c.beginPath();c.ellipse(0,y,92,32,-.12,0,7);c.fill();c.strokeStyle='#f0cf98';c.lineWidth=7;for(let k=-2;k<3;k++){c.beginPath();c.moveTo(k*32-8,y-18);c.lineTo(k*32+12,y+14);c.stroke()}}},
  ost(){c.fillStyle='#f3c545';c.beginPath();c.moveTo(-90,40);c.lineTo(80,-52);c.lineTo(92,40);c.fill();c.fillStyle='#e0a92c';c.fillRect(-90,40,182,30);c.fillStyle='#d79c22';for(const [x,y,r] of [[-10,22,12],[42,-6,14],[60,26,9]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}},
  kaffe(){c.fillStyle='#5b1f1c';c.fillRect(-52,-70,104,140);c.fillStyle='#d9b36a';c.fillRect(-52,-20,104,44);c.fillStyle='#3b1311';c.fillRect(-52,-70,104,18);text('KAFFE',0,14,32,'#3b1311')},
  mjolk(){for(const x of [-42,42]){c.fillStyle='#f2f5f8';c.fillRect(x-34,-40,68,110);c.fillStyle=x<0?'#2f7fc0':'#3f9a4a';c.fillRect(x-34,0,68,34);c.beginPath();c.moveTo(x-34,-40);c.lineTo(x,-76);c.lineTo(x+34,-40);c.fill()}}}
 ;[['korv','Grillkorv','2 för 45:-'],['tomat','Tomater','25:-/kg'],['brod','Färskt bröd','19:90'],['ost','Hushållsost','89:-/kg'],['kaffe','Bryggkaffe','49:90'],['mjolk','Mjölk','3 för 45:-'],['tomat','Veckans','-30%'],['korv','Fredagsmys','99:-']].forEach(([m,n,p],i)=>
  ruta('e'+i,4+i*255,936,246,350,'#fbfaf7',(w,h)=>{c.fillStyle=ICAROD;c.fillRect(-3,-3,w+6,52);text(i<6?'STAMMIS':'ERBJUDANDE',w/2,38,34,'#fff',{m:w-20});text(n,w/2,92,38,'#26292b',{m:w-20});c.save();c.translate(w/2,170);c.scale(.92,.92);MAT[m]();c.restore()
   c.fillStyle=i%3===1?'#ffd400':ICAROD;c.fillRect(12,258,w-24,78);text(p,w/2,318,62,i%3===1?'#26292b':'#fff',{v:'900',f:'Arial,sans-serif',m:w-40})}))
 // breda remsor till fönstren, och en vit ruta för sidorna
 ruta('rem1',4,1300,1000,170,ICAROD,w=>{text('Välkommen in!',w/2,122,124,'#fff',{v:'900',f:'Arial,sans-serif'})});ruta('rem2',1020,1300,1000,170,'#ffd400',w=>{text('Post · Paket · Apotek · Spel',w/2,112,84,'#26292b',{m:w-60})})
 ruta('spel',4,1486,300,200,'#f7f4ec',w=>{text('Spel & Lotter',w/2,70,46,'#1a5fa8',{m:w-20});text('Hämta paket här',w/2,140,38,'#26292b',{m:w-20})});ruta('vit',320,1490,40,40,'#fbfaf7')
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t}

// ---------------------------------------------------------------- byggklossar. Allt hamnar i en hög per yta
const H={};let CA,SA,ram=null
const hog=k=>H[k]||={P:[],N:[],U:[],C:[]},fc=new T.Color(),farg=(c,s=1)=>{fc.set(c);return [fc.r*s,fc.g*s,fc.b*s]}
const V=(f,h,r)=>new T.Vector3(f,h,r)
const horn=(k,p,n,u,c)=>{const o=hog(k);if(ram){p=p.clone().applyMatrix4(ram);n=n.clone().transformDirection(ram)}
 o.P.push(plats.x+CA*p.x-SA*p.z,plats.y0+p.y,plats.z+SA*p.x+CA*p.z);o.N.push(CA*n.x-SA*n.z,n.y,SA*n.x+CA*n.z);o.U.push(u[0],u[1]);o.C.push(...c)}
// en ruta: fyra hörn runt kanten, ut = åt vilket håll den vetter, u = hörnens plats på bilden, c = en färg eller fyra
function ruta(k,p,ut,u,c){const e=p[1].clone().sub(p[0]),n=e.cross(p[2].clone().sub(p[0]));if(n.length()<1e-9){n.copy(p[2]).sub(p[0]).cross(p[3].clone().sub(p[0]))}n.normalize();const v=n.dot(ut)<0;if(v)n.negate()
 const C=Array.isArray(c[0])?c:[c,c,c,c];for(const i of v?[0,2,1,0,3,2]:[0,1,2,0,2,3])horn(k,p[i],n,u[i],C[i])}
const SK={panel:2.7,plat:2,betong:2,tra:1.8,slat:1,glas:1,ljus:1,skylt:1}
// en låda. Bilden ligger i meter: u längs väggen, v uppåt. Trä läggs längs den längsta sidan
function lada(k,f,r,h,w,l,d,c,{yaw=0,rx=0,rz=0,utan=''}={}){
 const spar=ram;if(yaw||rx||rz){const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,-yaw,rz,'YXZ')).setPosition(f,h,r);ram=spar?spar.clone().multiply(m):m;f=h=r=0}
 const q=farg(c),s=SK[k],[a,b,e]=[w/2,l/2,d/2],slump=(f*3.7+r*5.1+h*1.3)%1,F=(p,n,W,L)=>{const lang=k==='tra'&&L>W,U=lang?[[0,0],[0,W],[L,W],[L,0]]:[[0,0],[W,0],[W,L],[0,L]];ruta(k,p,n,U.map(([x,y])=>[x/s+slump,y/s+slump*.7]),q)}
 F([V(f+a,h-b,r-e),V(f-a,h-b,r-e),V(f-a,h+b,r-e),V(f+a,h+b,r-e)],V(0,0,-1),w,l);if(!utan.includes('b'))F([V(f-a,h-b,r+e),V(f+a,h-b,r+e),V(f+a,h+b,r+e),V(f-a,h+b,r+e)],V(0,0,1),w,l)
 F([V(f-a,h-b,r-e),V(f-a,h-b,r+e),V(f-a,h+b,r+e),V(f-a,h+b,r-e)],V(-1,0,0),d,l);F([V(f+a,h-b,r+e),V(f+a,h-b,r-e),V(f+a,h+b,r-e),V(f+a,h+b,r+e)],V(1,0,0),d,l)
 F([V(f-a,h+b,r-e),V(f-a,h+b,r+e),V(f+a,h+b,r+e),V(f+a,h+b,r-e)].map((p,i,A)=>A[i]),V(0,1,0),d,w);if(!utan.includes('u'))F([V(f-a,h-b,r-e),V(f-a,h-b,r+e),V(f+a,h-b,r+e),V(f+a,h-b,r-e)],V(0,-1,0),d,w)
 ram=spar}
// ett rör mellan två punkter
function ror(p,q,R,c,n=8,k='slat'){const d=q.clone().sub(p),L=d.length();d.normalize();const x=abs(d.y)>.9?V(1,0,0):V(0,1,0).cross(d).normalize(),y=d.clone().cross(x).normalize();x.copy(y).cross(d);const C=farg(c),P=(i,o)=>{const t=i/n*2*PI;return [o.clone().addScaledVector(x,cos(t)*R).addScaledVector(y,sin(t)*R),x.clone().multiplyScalar(cos(t)).addScaledVector(y,sin(t))]}
 for(let i=0;i<n;i++){const [a,na]=P(i,p),[b,nb]=P(i+1,p),[e]=P(i+1,q),[g]=P(i,q);for(const [w,m] of [[a,na],[b,nb],[e,nb],[a,na],[e,nb],[g,na]])horn(k,w,m,[0,0],C)
  for(const [o,s] of [[p,-1],[q,1]]){const [w]=P(i,o),[z]=P(i+1,o),m=d.clone().multiplyScalar(s);for(const u of s>0?[o,w,z]:[o,z,w])horn(k,u,m,[0,0],C)}}}
// en vägg med stående panel eller betong, i flera band så att den blir mörkare nere vid marken och uppe under taket
function vagg(k,f0,r0,f1,r1,h0,h1,c,ut,{ner=.72,upp=.62,djup=.75}={}){
 const L=hypot(f1-f0,r1-r0),s=SK[k],R=[h0,min(h1,h0+.35),max(h0,h1-djup),h1].filter((v,i,A)=>!i||v>A[i-1]+.01),S=h=>h<=h0+.01?ner:h>=h1-.01?upp:1,q=farg(c)
 for(let i=1;i<R.length;i++){const [a,b]=[R[i-1],R[i]],A=q.map(v=>v*S(a)),B=q.map(v=>v*S(b)),U=(f0+r0)*.37;ruta(k,[V(f0,a,r0),V(f1,a,r1),V(f1,b,r1),V(f0,b,r0)],ut,[[U,a/s],[U+L/s,a/s],[U+L/s,b/s],[U,b/s]],[A,A,B,B])}}
// korrugerad plåt mellan en nederkant p-q och en överkant m-n (p och m i samma ände). Veck var 20 cm, med riktig höjd
function plat(p,q,m,n,ut,c,{D=.035,ner=1,upp=1}={}){
 const L=p.distanceTo(q),Q=farg(c),cn=Q.map(v=>v*ner),cu=Q.map(v=>v*upp),N=L/.2,o=ut.clone().normalize().multiplyScalar(D),hh=p.distanceTo(m),pr=[[0,0],[.36,0],[.42,1],[.66,1],[.72,0],[1,0]]
 const P=(a,b,t,l)=>a.clone().lerp(b,min(1,t)).addScaledVector(o,l)
 for(let i=0;i<N;i++)for(let j=1;j<pr.length;j++){const [a,x]=pr[j-1],[b,y]=pr[j],s=(i+a)/N,t=(i+b)/N;if(s>=1)break
  const k=x!==y?.72:x?1.06:.92,A=cn.map(v=>v*k),B=cu.map(v=>v*k),u=(i+a)*.1,w=(i+b)*.1;ruta('plat',[P(p,q,s,x),P(p,q,t,y),P(m,n,t,y),P(m,n,s,x)],ut,[[u,0],[w,0],[w,hh/2],[u,hh/2]],[A,A,B,B])}}
// en skylt på en vägg. k: 2 framsidan, 3 mot 56:an, 1 mot Tumbovägen, 0 baksidan. u = läget längs väggen, o = hur långt ut
const HALL={2:[V(-1,0,0),V(0,0,-1)],3:[V(0,0,1),V(-1,0,0)],1:[V(0,0,-1),V(1,0,0)],0:[V(1,0,0),V(0,0,1)]}
function skylt(k,f,r,h,W,L,namn,{tjock=.03,kant=0xe9e7e1}={}){
 const [x,n]=HALL[k],m=V(f,h,r),b=k%2;lada('slat',f-n.x*tjock/2,r-n.z*tjock/2,h,b?tjock:W,L,b?W:tjock,kant)
 const P=(i,j)=>m.clone().addScaledVector(x,i*W/2).addScaledVector(n,.006).add(V(0,j*L/2,0)),[X,Y,w,l]=RUTA[namn],N=2048;ruta('skylt',[P(-1,-1),P(1,-1),P(1,1),P(-1,1)],n,[[X/N,1-(Y+l)/N],[(X+w)/N,1-(Y+l)/N],[(X+w)/N,1-Y/N],[X/N,1-Y/N]],[1,1,1])}

// ---------------------------------------------------------------- modellerna från Poly Haven
let MOD=null
function lasModeller(b){MOD={};const n=new DataView(b).getUint32(0,true),L=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));for(const [namn,v,i,s,o] of L){let a=4+n+o;const p=new Int16Array(b,a,v*3);a+=v*6;const u=new Uint16Array(b,a,v*2);a+=v*4;const x=new Uint16Array(b,a,i);a+=i*2;MOD[namn]={p,u,x,n:new Int8Array(b,a,v*3),s:s/32767}}}
function modell(namn,f,r,h,yaw,sx,sy=sx,sz=sx,c=0xffffff,rx=0,rz=0){const m=MOD[namn],C=farg(c),spar=ram;ram=new T.Matrix4().compose(V(f,h,r),new T.Quaternion().setFromEuler(new T.Euler(rx,-yaw,rz,'YXZ')),V(1,1,1))
 for(const i of m.x)horn('saker',V(m.p[i*3]*m.s*sx,m.p[i*3+1]*m.s*sy,m.p[i*3+2]*m.s*sz),V(m.n[i*3]/sx,m.n[i*3+1]/sy,m.n[i*3+2]/sz).normalize(),[m.u[i*2]/65535,m.u[i*2+1]/65535],C);ram=spar}
const VAXT=[],vaxt=(f,r,h,w,l,c)=>VAXT.push([f,h,r,w,l,c])

// ---------------------------------------------------------------- huset
function* hus(){
 const {hw,hd,mark}=plats,GUL=0xe9c078,ROD=0xc3202c,STOLP=0xb53a48,PLAT=0x515a61,TEGEL=0xa8402c,SVART=0x24282b,ALU=0xb9bec2,GRA=0x8b8983,TRA=0x9a8468
 const fr=-hd-.05,CF=-hd-2.6,V1=9.2,O=-hw-.1,ut=V(0,0,-1)
 // ---- väggarna: gul panel, röd panel runt entrén, sockel av betong
 vagg('panel',-hw-.05,fr,-9.3,fr,.28,3.45,GUL,ut);vagg('panel',-.85,fr,hw+.05,fr,.28,3.45,GUL,ut)
 for(const s of [-1,1]){vagg('panel',s*(hw+.05),-hd-.05,s*(hw+.05),hd+.05,.9,3.1,GUL,V(s,0,0));vagg('betong',s*(hw+.09),-hd-.09,s*(hw+.09),hd+.09,-1.3,.92,GRA,V(s,0,0),{ner:.7,upp:1});lada('slat',s*(hw+.1),0,.93,.12,.04,2*hd+.2,0x5a5e61)}
 for(const [a,b] of [[-hw-.05,RUM.f0-.1],[RUM.f1+.1,hw+.05]]){vagg('panel',a,hd+.05,b,hd+.05,.9,3.1,GUL,V(0,0,1));vagg('betong',a,hd+.09,b,hd+.09,-1.3,.92,GRA,V(0,0,1),{ner:.7,upp:1})}
 vagg('betong',-hw-.05,fr-.03,-9.3,fr-.03,-1,.3,GRA,ut,{ner:.7,upp:1});vagg('betong',-.85,fr-.03,V1+.4,fr-.03,-1,.3,GRA,ut,{ner:.7,upp:1});vagg('betong',V1+.4,fr-.04,hw+.09,fr-.04,-1.3,.92,GRA,ut,{ner:.7,upp:1})
 lada('slat',(V1+.4+hw)/2,fr-.05,.93,hw-V1-.4,.04,.1,0x5a5e61);for(const s of [-1,1])for(const r of [-hd-.05,hd+.05])lada('panel',s*(hw+.04),r,2,.16,2.2,.16,0xdcb068)
 yield
 // ---- entrén: röd panel, fönster med ram och post, affischer innanför glaset
 vagg('panel',-9.3,-hd-.1,-5.36,-hd-.1,.02,3.45,ROD,ut);vagg('panel',-1.04,-hd-.1,-.85,-hd-.1,.02,3.45,ROD,ut);vagg('panel',-5.36,-hd-.1,-1.04,-hd-.1,2.94,3.45,ROD,ut,{ner:1})
 for(const f of [-9.3,-.85])lada('slat',f,-hd-.08,1.75,.1,3.45,.12,0xa91a25)
 for(const f of [-5.33,-1.07])lada('slat',f,-hd-.13,1.47,.12,2.94,.1,0xd93340);lada('slat',-3.2,-hd-.13,2.93,4.4,.12,.1,0xd93340)
 for(const f of [-8.35,-6.4]){const y=1.62,W=1.74,L=1.96,r=-hd-.12;lada('glas',f,r,y,W,L,.02,0x141b20)
  for(const [x,h,w,l] of [[0,L/2,W+.16,.09],[0,-L/2,W+.16,.09],[W/2,0,.09,L],[-W/2,0,.09,L],[0,.42,W,.05]])lada('slat',f+x,r-.035,y+h,w,l,.1,0xd8303d);lada('slat',f,r-.09,y-L/2-.03,W+.24,.04,.16,0xa91a25)}
 skylt(2,-8.35,-hd-.155,1.44,.92,1.07,'bron',{tjock:.012});skylt(2,-6.82,-hd-.155,1.42,.62,.88,'e2',{tjock:.012});skylt(2,-6.02,-hd-.155,1.42,.62,.88,'e6',{tjock:.012});skylt(2,-6.4,-hd-.155,2.29,1.45,.25,'rem2',{tjock:.012});skylt(2,-8.35,-hd-.155,2.29,1.45,.25,'rem1',{tjock:.012})
 lada('slat',-3.2,-hd-.24,2.76,.3,.1,.14,0x1d2023)   // dörrens rörelsevakt
 // ---- gula väggen väster om entrén: ombuden, som på fotot
 skylt(2,-10.45,fr-.06,2.86,1.2,.4,'postnord');skylt(2,-11.95,fr-.06,2.86,1.2,.4,'dhl');skylt(2,-15.5,fr-.06,2.86,1.12,.4,'dsv');skylt(2,-13.55,fr-.06,1.72,1.46,1.69,'bron');skylt(2,-10.4,fr-.04,1.72,.72,1.02,'e7');skylt(2,-11.5,fr-.04,1.9,.75,.5,'spel')
 // ---- öster om entrén: erbjudandena på rad, som på fotot
 for(let i=0;i<6;i++){const f=3.75+i*.98;lada('slat',f,fr-.02,1.82,.86,1.2,.04,0xc8202c);skylt(2,f,fr-.05,1.82,.78,1.11,'e'+i,{tjock:.01})}
 skylt(2,-.34,fr-.05,1.78,.82,.95,'bron');skylt(2,15.4,fr-.05,2.62,.86,.23,'rsec')
 lada('ljus',12.6,fr-.1,2.84,1.2,.05,.1,0xe8ebe6);lada('slat',12.6,fr-.08,2.89,1.26,.05,.16,ALU)
 yield
 // västra gavelns övre del under skärmtaket
 vagg('panel',-hw-.05,-hd-.05,-hw-.05,-hd+3.12,3.05,3.72,GUL,V(-1,0,0),{ner:1})
 // en rad plattor längs väggen där gräset stack fram
 for(let f=-hw-.35;f<hw+.4;f+=.5){if(f>-5.7&&f<-1)continue;const P=(x,z)=>V(x,mark(x,z)+.035,z),F=min(hw+.7,f+.49),a=-hd-.75,b=-hd-.05;ruta('betong',[P(f,b),P(F,b),P(F,a),P(f,a)],V(0,1,0),[[f/2,0],[F/2,0],[F/2,.35],[f/2,.35]],farg(0xa39f97))}
 // ---- taket: brant mansardtak av korrugerad plåt runt om, med röd takfot, rännor och stuprör
 const B=[[-hw-.6,-hd+3.1],[-hw-.6,hd+.6],[hw+.6,hd+.6],[hw+.6,-hd-.6],[V1,-hd-.6]],K=[[-hw+.3,-hd+3.1],[-hw+.3,hd-.3],[hw-.3,hd-.3],[hw-.3,-hd+.3],[V1,-hd+.3]],H0=3.05,H1=4.88
 for(let i=1;i<B.length;i++){const P=(q,h)=>V(q[0],h,q[1]),[p,q,m,n]=[B[i-1],B[i],K[i-1],K[i]],nx=[-1,0,1,0][i-1],nr=[0,1,0,-1][i-1],L=hypot(q[0]-p[0],q[1]-p[1]),mf=(p[0]+q[0])/2,mr=(p[1]+q[1])/2,l=(x,w)=>nx?x:w
  plat(P(p,H0),P(q,H0),P(m,H1),P(n,H1),V(nx,.45,nr),PLAT,{ner:.86,upp:1.12});yield
  // undersidan, listen, rännan
  const dj=.6;lada('tra',mf-nx*dj/2,mr-nr*dj/2,H0-.03,l(dj,L),.04,l(L,dj),0x9c6a50);lada('slat',mf+nx*.02,mr+nr*.02,H0-.01,l(.05,L+.08),.19,l(L+.08,.05),TEGEL)
  ror(P(p,H0-.02).add(V(nx*.1,0,nr*.1)),P(q,H0-.02).add(V(nx*.1,0,nr*.1)),.062,0x2f3438)
  // nockplåten, och täcklisten på hörnet
  const N0=P(m,H1+.02),N1=P(n,H1+.02);ror(N0,N1,.07,0x33393d,6);if(i<4)ror(P(q,H0).add(V(0,.03,0)),P(n,H1).add(V(0,.03,0)),.075,0x33393d,6)}
 for(const [f,r] of [[hw+.13,-hd+.4],[hw+.13,hd-.4],[-hw-.13,hd-.4],[-hw-.13,-hd+3.5]]){const s=f>0?1:-1;ror(V(f,-.2,r),V(f,2.62,r),.045,0x2f3438);ror(V(f,2.62,r),V(f+s*.52,2.98,r),.045,0x2f3438);for(const h of [.6,1.9])lada('slat',f-s*.04,r,h,.12,.03,.13,0x23272a)}
 for(const [f,s] of [[V1,-1]]){ruta('plat',[V(f,H0,-hd-.6),V(f,H1,-hd+.3),V(f,H1,-hd+3.1),V(f,3.4,-hd+3.1)],V(s,0,0),[[0,0],[0,1],[1,1],[1,0]],farg(PLAT,.8))}
 // platta taket med papp, huvar och kanten bakom skärmtaket
 lada('betong',0,1.55,H1-.1,2*hw-.6,.14,2*hd-3.1,0x54585b);lada('betong',(V1+hw-.3)/2,-hd+1.7,H1-.1,hw-V1-.3,.14,2.8,0x54585b)
 for(const [f,r,w,h] of [[-6,3,1.3,.7],[4,-2,.9,.5],[9,5,1.6,.8]]){lada('slat',f,r,H1+h/2,w,h,w*.8,0x8d9498);lada('slat',f,r,H1+h+.04,w+.2,.07,w*.8+.2,0x6d7478)}
 for(const f of [-9.5,1.5,7]){ror(V(f,H1-.1,6),V(f,H1+.6,6),.09,0x5a6064);ror(V(f,H1+.6,6),V(f,H1+.68,6),.16,0x43494d)}
 yield
 plat(V(-hw-.6,3.62,-hd+3.1),V(V1,3.62,-hd+3.1),V(-hw-.6,H1,-hd+3.1),V(V1,H1,-hd+3.1),ut,0x2a2e31);lada('slat',(V1-hw-.6)/2,-hd+3.1,H1+.02,V1+hw+.7,.08,.16,0x33393d)
 yield
 // ---- skärmtaket: korrugerat uppe, ljus undersida med balkar och lysrör, mörk plåtkant framåt och röda stolpar
 plat(V(-hw-.15,3.6,CF-.1),V(V1+.05,3.6,CF-.1),V(-hw-.15,3.74,-hd+3.1),V(V1+.05,3.74,-hd+3.1),V(0,1,0),0x353b3f)
 yield
 plat(V(-hw-.15,3.3,CF-.1),V(V1+.05,3.3,CF-.1),V(-hw-.15,3.66,CF-.1),V(V1+.05,3.66,CF-.1),ut,0x2d3235)
 for(const f of [-hw-.13,V1+.03])lada('slat',f,CF/2-hd/2+.2,3.48,.05,.34,2.95,0x2d3235)
 {const y=3.46,q=farg(0xc9bda9,.62),L=V1+hw+.1,m=-hw-.1;ruta('panel',[V(m,y,CF),V(m,y,-hd),V(V1,y,-hd),V(V1,y,CF)],V(0,-1,0),[[0,0],[0,2.6/2.7],[L/2.7,2.6/2.7],[L/2.7,0]],q)}
 const ST=[9,5,.75,-.75,-9.4,-12.3,-16.1]
 lada('slat',(V1-hw)/2,CF+.15,3.36,V1+hw,.16,.12,0x8e2f39);lada('slat',(V1-hw)/2,-hd-.12,3.38,V1+hw,.12,.1,0x8e2f39);for(const f of [...ST,2.9,7,-3.2,-5.4,-7.4])lada('slat',f,CF/2-hd/2,3.4,.09,.12,2.4,0x9a3640)
 for(const f of ST){lada('slat',f,CF+.15,1.66,.11,3.32,.11,STOLP,{utan:'u'});lada('slat',f,CF+.15,mark(f,CF+.15)+.02,.24,.04,.24,0x7d2630);lada('slat',f,CF+.15,3.24,.2,.05,.2,0x7d2630)}
 for(const f of [3.9,-4.3,-7,-10.8,-14.2,7.6]){lada('slat',f,-hd-1.35,3.43,1.36,.05,.17,0xd9dcda);lada('ljus',f,-hd-1.35,3.395,1.26,.03,.11,0xf4f6ee)}
 yield
 // ---- röda bandet: två delar med text, ram av plåt runt om, och den stora ICA-skylten framför
 {const y=4.03,L=.86,W=7.65,r=CF-.16;for(const [i,m] of [[1,-.85-W/2],[2,-.85-W*1.5]])skylt(2,m,r,y,W,L,'band'+i,{tjock:.2,kant:0xb0101b})
  for(const h of [y+L/2+.02,y-L/2-.02])lada('slat',-8.5,r+.09,h,15.36,.045,.24,0x7d0d15);for(let f=-1.4;f>-16;f-=2.4){ror(V(f,y,r+.2),V(f,3.66,CF+.9),.025,SVART,5);lada('slat',f,r+.22,y,.06,L,.05,SVART)}
  skylt(2,-5.05,r-.2,4.26,1.72,1.4,'stor',{tjock:.2,kant:0xf1f0ec});lada('slat',-5.05,r-.1,4.98,1.78,.04,.24,0xc9ccce);lada('slat',-5.05,r-.1,3.545,1.78,.04,.24,0xc9ccce)}
 // ---- ICA-skylten på taket mot bron och 56:an, antennen och parabolen
 for(const [f,r] of [[-14.8,-1],[-12.4,-1],[-14.8,1.2]]){ror(V(f,H1-.1,r),V(f,6.4,r),.055,0x6a6f72);ror(V(f,H1,r+1.1),V(f,5.9,r),.03,0x6a6f72,5)}
 lada('slat',-13.6,-1.1,6.3,2.2,1.76,.18,0xe9e8e4);skylt(2,-13.6,-1.21,6.3,2.08,1.69,'stor',{tjock:.02});skylt(0,-13.6,-.99,6.3,2.08,1.69,'stor',{tjock:.02});lada('slat',-15.05,.3,6.3,.18,1.76,2.2,0xe9e8e4);skylt(3,-15.16,.3,6.3,2.08,1.69,'stor',{tjock:.02})
 ror(V(-14.6,3.7,-11),V(-14.6,6.9,-11),.045,0x8b9094);ror(V(-14.2,3.7,-10.3),V(-14.2,9.2,-10.3),.035,0x8b9094);for(const [h,l] of [[9,1.5],[8.6,1.1],[8.2,.8]])ror(V(-14.2-l/2,h,-10.3),V(-14.2+l/2,h,-10.3),.014,0xa9aeb1,5);ror(V(-14.2,8.8,-11.2),V(-14.2,8.8,-9.4),.014,0xa9aeb1,5)
 {const spar=ram;ram=new T.Matrix4().makeRotationFromEuler(new T.Euler(-.5,PI-.5,0,'YXZ')).setPosition(-14.72,5.75,-11.12);const R=.62,q=[farg(0xd3d6d6),farg(0xb2b7b8)],P=(i,j)=>{const s=i/3*R,t=j/14*2*PI;return V(cos(t)*s,sin(t)*s,s*s*.3)};for(let i=0;i<3;i++)for(let j=0;j<14;j++)for(const s of [0,1])ruta('slat',[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)].map(v=>v.add(V(0,0,-s*.012))),V(0,0,s?-1:1),[[0,0],[0,0],[0,0],[0,0]],q[s]);ror(V(0,-.6,.16),V(0,0,.62),.014,0x8b9094,5);ror(V(0,0,.58),V(0,0,.7),.04,0x4a4e51);ram=spar}
 yield
 // ---- kundvagnarna, instuckna i varandra
 for(let i=0;i<6;i++){const f=.75+i*.31,r=-hd-.8,t=(x,h,z,w,l,d,c=0xaab0b5)=>lada('slat',f+x,r+z,h,w,l,d,c),sn=k=>f+k   // korgen längs r, handtaget utåt
  for(const h of [.42,.6,.78,.95]){const b=.24+(h-.42)*.1;for(const s of [-1,1])t(s*b,h,0,.012,.012,.86);t(0,h,.43,b*2,.012,.012);t(0,h,-.43,b*2,.012,.012)}
  for(let k=-4;k<=4;k++)for(const s of [-1,1])t(s*.265,.69,k*.105,.01,.54,.01);for(let k=-3;k<=3;k++){t(k*.075,.42,0,.01,.01,.86);t(k*.08,.69,.43,.01,.54,.01)}
  for(const s of [-1,1]){t(s*.22,.2,0,.025,.03,.92,0x7d8388);t(s*.24,.6,-.44,.025,.84,.025,0x7d8388);for(const z of [-.4,.4])ror(V(f+s*.22-.012,.08,r+z),V(f+s*.22+.012,.08,r+z),.07,0x1e2124,8)}
  ror(V(f-.27,1.03,r-.5),V(f+.27,1.03,r-.5),.018,0xd3121f,6);t(0,1.01,-.42,.34,.09,.012,0xd3121f)}
 for(const f of [.44,2.75])ror(V(f,.05,-hd-1.3),V(f,.95,-hd-1.3),.025,ALU);for(const f of [.44,2.75]){ror(V(f,.95,-hd-1.3),V(f,.95,-hd-.1),.025,ALU);ror(V(f,.45,-hd-1.3),V(f,.45,-hd-.1),.02,ALU,6)}
 yield
 // papperskorgen
 ror(V(-.35,.04,-hd-1.1),V(-.35,.86,-hd-1.1),.23,0x23282b,14);ror(V(-.35,.86,-hd-1.1),V(-.35,.93,-hd-1.1),.25,0x3a4044,14);ror(V(-.35,.93,-hd-1.1),V(-.35,.935,-hd-1.1),.13,0x08090a,12)
 // ---- blomvagnen till höger om dörren, med krukor och blommor i tre våningar
 for(const h of [.3,.82,1.34]){lada('slat',-7.3,-hd-.78,h,2.3,.03,.6,0x2c3135);for(const z of [-.3,.3])ror(V(-8.45,h+.08,-hd-.78+z),V(-6.15,h+.08,-hd-.78+z),.012,0x2c3135,5)
  for(let i=0;i<8;i++)for(const z of [-.14,.15]){const f=-8.27+i*.277,r=-hd-.78+z,c=[0xe2456a,0xf0c03a,0xf3efe8,0xa656c2,0xe8793a][(i+floor(h*3)+(z>0?2:0))%5];ror(V(f,h+.015,r),V(f,h+.15,r),.068,i%3?0x8a4a32:0x2e3336,8);vaxt(f,r,h+.24,.25,.26,0x4f7f3a);if((i+(z>0?1:0))%4)vaxt(f,r-.02,h+.34,.17,.15,c)}}
 for(const f of [-8.47,-6.13])for(const z of [-.29,.29]){ror(V(f,.02,-hd-.78+z),V(f,1.95,-hd-.78+z),.02,0x2c3135,6)}ror(V(-8.47,1.95,-hd-.49),V(-6.13,1.95,-hd-.49),.02,0x2c3135,6)
 // säckar med jord bredvid, som på fotot
 for(let i=0;i<5;i++)modell('sack',-9.05+(i%2)*.03,-hd-.72,.03+i*.155,.04*(i%3),1,.95,1)
 // ---- blomlådan av betong framför entrén
 {const f=-3.2,r=-hd-3.5,g=mark(f,r),W=2.6,D=1,L=.92-g,m=g+L/2;for(const s of [-1,1]){lada('betong',f,r+s*(D/2-.06),m,W,L,.12,0xb3ada3);lada('betong',f+s*(W/2-.06),r,m,.12,L,D-.24,0xb3ada3);lada('betong',f,r+s*(D/2-.07),.95,W+.1,.09,.2,0xa39d93);lada('betong',f+s*(W/2-.07),r,.95,.2,.09,D-.3,0xa39d93)}
  lada('betong',f,r,.86,W-.2,.04,D-.2,0x3a2c22);for(let i=0;i<20;i++){const x=f-1.12+(i%10)*.25,z=r+(i>9?.2:-.2)+sin(i*3.1)*.06;vaxt(x,z,1.02+sin(i*1.7)*.05,.42,.42,i%3?0x55803c:0x456f35);if(i%2||i%5===0)vaxt(x+.05,z-.08,1.2+sin(i*2.3)*.05,.2,.17,[0xd8455a,0xe9a13a,0xf1ead8,0xb35ac0][i%4])}}
 yield
 // ---- pallarna med jord i nordöstra hörnet
 for(const [f,r,n,c] of [[15.6,-hd-1.15,2,0xd8f0d4],[14.2,-hd-1.05,5,0xffffff],[12.75,-hd-1.05,6,0xffffff],[11.35,-hd-1.2,4,0xe4e0ff]]){const g=mark(f,r)
  for(const z of [-.42,0,.42])lada('tra',f,r+z,g+.13,1.2,.022,.11,TRA);for(const x of [-.53,0,.53])lada('tra',f+x,r,g+.065,.1,.1,1,0x84705a);for(let i=-2;i<=2;i++)lada('tra',f,r+i*.21,g+.15,1.2,.02,.13,TRA)
  for(let i=0;i<n;i++)for(const x of [-.29,.29])for(const z of [-.01])modell('sack',f+x+(i%2-.5)*.03,r+z,g+.16+i*.158,(i*.7%.12)-.05,1.18,.92,1.32,c)}
 // ---- gavlarna: affischer, värmepumpar från Poly Haven, kablar
 skylt(1,hw+.12,-10.6,1.95,1.5,1.74,'bron');skylt(1,hw+.12,-8.95,1.95,1.14,1.74,'tider')
 for(const r of [-8.1,-1.8,-.1,4.1,5.8])skylt(3,-hw-.12,r,2.02,1.35,1.56,'bron');skylt(3,-hw-.12,-9.95,1.95,1.35,1.75,'besok')
 for(const [r,h] of [[-11.6,1.55],[-11.6,.45]]){modell('pump',-hw-.36,r,h,PI/2,1.15);for(const z of [-.25,.25]){lada('slat',-hw-.28,r+z,h-.02,.5,.04,.04,0x9aa0a4);lada('slat',-hw-.08,r+z,h-.14,.04,.26,.04,0x9aa0a4)}}ror(V(-hw-.1,.6,-11.05),V(-hw-.1,2.9,-11.05),.035,0xe6e6e2,6)
 lada('slat',hw+.16,3.2,1.6,.2,.7,.5,0x9da3a6);ror(V(hw+.12,1.9,3.2),V(hw+.12,3,3.2),.025,0x6d7478,6)
 yield
 // ---- den låga beigea utbyggnaden på baksidan
 {const f=-13.4,r=hd+2.4,g=mark(f,r),w=5.4,d=4.8,t=g+2.66;for(const [a,b,c,e,n] of [[f-w/2,r-d/2,f-w/2,r+d/2,V(-1,0,0)],[f+w/2,r-d/2,f+w/2,r+d/2,V(1,0,0)],[f-w/2,r+d/2,f+w/2,r+d/2,V(0,0,1)]])vagg('panel',a,b,c,e,g-.4,t,0xd6c8a6,n)
  lada('plat',f,r,t+.06,w+.36,.14,d+.36,0x474d51);skylt(3,f-w/2-.04,r,g+1.75,1.3,1.5,'bron');lada('slat',f-w/2-.02,r+1.5,g+1.05,.06,2.1,.95,0x6d7478)}
 yield
 // ---- uteplatsen mot 56:an: betonglådor med växter, räcket, altanen av bräder och Poly Havens bänkbord
 for(const [f,r] of [[-21.2,-14.4],[-20.6,-7.8]]){const g=mark(f,r);for(const s of [-1,1]){lada('betong',f+s*.33,r,g+.28,.09,.6,1.7,0xb3ada3);lada('betong',f,r+s*.8,g+.28,.58,.6,.09,0xb3ada3)}lada('betong',f,r,g+.5,.6,.04,1.55,0x3a2c22);for(let i=0;i<6;i++){vaxt(f+(i%2-.5)*.24,r-.6+i*.24,g+.68,.46,.4,0x55803c);if(i%2)vaxt(f,r-.6+i*.24,g+.86,.2,.17,0xe0708e)}}
 {const g=mark(-21.2,-13);for(const r of [-15.4,-13.7,-12.1])lada('tra',-21.2,r,g+.55,.12,1.1,.12,TRA);for(const h of [1.05,.6])lada('tra',-21.2,-13.75,g+h,.06,.14,3.5,TRA)}
 {const f=-19.3,r=-1.6,g=mark(f,r)+.1,L=9.4,W=4;for(let i=0;i<28;i++)lada('tra',f-W/2+.07+i*.143,r,g+.03,.13,.06,L,i%3?0xa08a6c:0x93805f);lada('tra',f,r,g-.12,W-.04,.24,L-.04,0x6b5a44)
  for(const [p,q,l,v] of [[-W/2,0,L,1],[0,-L/2,W,0],[0,L/2,W,0]]){for(const h of [.42,.72,1.02])lada('tra',f+p,r+q,g+h,v?.045:l,.12,v?l:.045,TRA);lada('tra',f+p,r+q,g+1.1,v?.14:l+.1,.04,v?l+.1:.14,0xa89272);for(let i=0;i<=(v?6:2);i++){const t=-l/2+i*l/(v?6:2);lada('tra',f+p+(v?0:t),r+q+(v?t:0),g+.52,.1,1.08,.1,0x84705a)}}
  for(const q of [-3,0,3])modell('bord',f,r+q,g+.06,PI/2,.68,1,.66,0xffffff)}
 yield
 // ---- stenarna i gruset mot vägen
 for(const [x,z,y,e,k] of plats.stenar){const dx=x-plats.x,dz=z-plats.z,f=dx*CA+dz*SA,r=dz*CA-dx*SA,s=e/.24;modell('sten1',f,r,y-plats.y0-e*.14,k*2.3,s*1.1,s*(.72+.3*k%.25),s*.95,0xd9d5cd)}
}

// ---------------------------------------------------------------- laddning och byte
let steg=0,gen=null,synlig=false,vaxter=null
function bygg(scene){
 for(const k in H){const h=H[k],g=new T.BufferGeometry();for(const [n,A,d] of [['position',h.P,3],['normal',h.N,3],['uv',h.U,2],['color',h.C,3]])g.setAttribute(n,new T.Float32BufferAttribute(A,d));g.computeBoundingSphere();delete H[k]
  const m=new T.Mesh(g,YT[k]);m.castShadow=k!=='ljus'&&k!=='skylt';m.receiveShadow=k!=='ljus';nya.push(m)}
 const g=lovgeo('busk');if(g?.userData.mat){const m=new T.InstancedMesh(g,g.userData.mat,VAXT.length),o=new T.Object3D(),c=new T.Color();VAXT.forEach(([f,h,r,w,l,q],i)=>{o.position.set(plats.x+CA*f-SA*r,plats.y0+h,plats.z+SA*f+CA*r);o.scale.set(w,l,w);o.rotation.y=i*2.4;o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(q))});m.computeBoundingSphere();m.castShadow=true;nya.push(m);vaxter=m}
 for(const m of nya){m.name='icabron';m.matrixAutoUpdate=false;m.still=true;m.userData.ingenSno=true;m.visible=false;scene.add(m)}}
function visa(v){synlig=v;for(const o of nya)o.visible=v;for(const o of gamla)if(o.isInstancedMesh)o.count=v?0:o.kvAntal;else o.visible=!v}
const lage=()=>({steg,synlig,nya:nya.length,gamla:gamla.length,trianglar:nya.reduce((s,m)=>s+(m.geometry.index?.count??m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1),0)|0})
globalThis.KVICA={lage}
let fel=false,varm=0
export function tick(P,ren,scene,cam,natt){
 if(!plats||!P||fel||!pa())return
 if(steg===0){if(!kval.hog||hypot(P.x-plats.x,P.z-plats.z)>280)return
  steg=1;CA=cos(plats.a);SA=sin(plats.a);ytorna();kvarBild=vantar.length+1;const klar=()=>kvarBild--,miss=()=>{fel=true}   // saknas en fil står det gamla huset kvar
  for(const [t,f] of vantar)new T.ImageBitmapLoader().setOptions({imageOrientation:'flipY'}).load('./ica-'+f+'.jpg',b=>{t.image=b;t.flipY=false;t.klar=true;klar()},undefined,miss)
  fetch('./ica-saker.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{lasModeller(b);klar()}).catch(miss);return}
 if(steg===1){if(kvarBild)return;steg=2;gen=hus();return}
 if(steg===2){const t=performance.now();while(performance.now()-t<4)if(gen.next().done){bygg(scene);steg=3;break}return}
 if(steg===3){const t=vantar.pop();if(t){t[0].needsUpdate=true;ren.initTexture?.(t[0]);return}   // en bild per bildruta till grafikkortet
  for(const o of nya)ren.compile(o,cam,scene);steg=4;return}
 if(steg===4){if(varm++<240&&!nya.every(o=>ren.properties.get(o.material).currentProgram?.isReady()!==false))return;steg=5}
 if(kval.hog!==synlig)visa(kval.hog)
 if(synlig){YT.skylt.emissiveIntensity=.3+.6*natt;YT.ljus.color.setScalar(.82+.6*natt)}}
