// Oskar: RP, sista stoppet på uppdraget i Nyfors (brak.js): hans jacka, affischerna i lägenheten och filmen när han får påsen.
// Lägenheten och möblerna byggs i nyfors.js (trapphuset). Filmen räknas ur tiden: KVRP.vid(6) visar sekund 6, KVRP.vid(null) släpper den.
import * as T from './three.js'
const {sin,cos,PI,abs,min,max,sign,hypot,atan2}=Math
const mj=(t,a,b)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u
export const RPSTIL=['#e4dccd','#4a4d53','#57524b',null,'','0.1.0','186.84.2.2.0.0.0.0.0.1']

// ---------------------------------------------------------------- jackan: ljus vindjacka med grå krage, öppen i halsen över en ljusblå polo. Ritas i figurens viloläge och följer skelettet (som parka.js)
export function jacka(m,{ben,skiva}){
 const P=[],C=[],I=[],W=[],c=new T.Color(),k0=m.r.matt?.arm||1,LJ=0xe4dccd,LJ2=0xd9d0c0,GRA=0x8c857b,BLA=0x9dc0e4,SV=0x2c2d30
 const punkt=(p,f,b)=>{c.set(f);P.push(...p);C.push(c.r,c.g,c.b);const [a,d]=[].concat(b);I.push(ben(a),d?ben(d):0,0,0);W.push(d?.5:1,d?.5:0,0,0)}
 const tri=(a,b,d,f,x,y=x,z=x)=>{punkt(a,f,x);punkt(b,f,y);punkt(d,f,z)}
 const ror=R=>{for(let i=0;i<R.length-1;i++){const [A,x,f]=R[i],[B,y]=R[i+1],n=A.length;for(let j=0;j<n;j++){const q=(j+1)%n;tri(A[j],B[j],B[q],f,x,y,y);tri(A[j],B[q],A[q],f,x,y,x)}}}
 const kub=new T.BoxGeometry(1,1,1).toNonIndexed().attributes.position,e=new T.Euler(),v=new T.Vector3()
 const lada=(x,y,z,w,h,d,f,b,rx=0,ry=0,rz=0)=>{e.set(rx,ry,rz);for(let i=0;i<36;i++){v.fromBufferAttribute(kub,i);v.set(v.x*w,v.y*h,v.z*d).applyEuler(e);punkt([v.x+x,v.y+y,v.z+z],f,b)}}
 const N=16,supe=(a,p)=>{const s=sin(a),q=cos(a);return [sign(s)*abs(s)**p,sign(q)*abs(q)**p]},benet=y=>y<1.03?'pelvis':y<1.14?'spine_01':y<1.23?'spine_02':'spine_03'
 const ring=(y,ut,sk=1)=>{const [w,a,b]=skiva(m,y);return Array.from({length:N},(_,j)=>{const [s,q]=supe(j/N*2*PI,.6);return [s*(w+ut)*sk,y,-.02+(q>0?q*(a+ut):q*(b+ut))*sk]})}
 ror([[.885,.012],[.9,.022],[.945,.02],[.95,.036],[1.04,.04],[1.13,.034],[1.24,.03],[1.34,.026],[1.42,.016,.97],[1.47,.006,.8],[1.495,-.01,.6]].map(([y,u,s],i)=>[ring(y,u,s),benet(y),i<2?LJ2:LJ]))
 const F=(x,y,ut=0)=>{const [w,a]=skiva(m,y),t=min(.99,abs(x)/(w+.03));return -.02+(a+.036)*(1-t**3.3)**(1/3.3)+ut}
 for(let y=.9;y<1.33;y+=.04)lada(0,y,F(0,y,.002),.012,.042,.008,SV,benet(y))                         // dragkedjan
 lada(0,1.315,F(0,1.31,.012),.016,.036,.012,0x17181a,'spine_03')
 for(const s of [-1,1])lada(s*.125,1.06,F(s*.125,1.06,-.002),.012,.12,.012,LJ2,'spine_01',0,0,s*.2)   // sneda fickor
 lada(.09,1.33,F(.09,1.33,.001),.06,.012,.006,LJ2,'spine_03')
 // polon: kilen i öppningen och den höga kragen
 {const z=y=>F(0,y,.008);tri([-.075,1.47,z(1.42)-.03],[0,1.325,z(1.325)],[.075,1.47,z(1.42)-.03],BLA,'spine_03');lada(0,1.41,F(0,1.41,.0),.008,.11,.012,0x7fa3c9,'spine_03')}
 const hals=(y,r)=>Array.from({length:14},(_,j)=>{const a=j/14*2*PI;return [sin(a)*.088*r,y,-.022+cos(a)*.092*r]});ror([[hals(1.44,1.2),'spine_03',BLA],[hals(1.5,1.06),['spine_03','neck_01'],BLA],[hals(1.545,1.02),'neck_01',0x8fb4db],[hals(1.55,.9),'neck_01',BLA]])
 // jackans krage, nedvikt åt sidorna och uppfälld bak
 for(const s of [-1,1]){lada(s*.088,1.468,.075,.03,.085,.11,GRA,'spine_03',.35,s*.35,s*-.55);lada(s*.112,1.487,-.02,.028,.075,.13,GRA,'spine_03',0,0,s*-.45)}
 lada(0,1.5,-.118,.2,.075,.03,GRA,'spine_03',-.25)
 for(const [s,n] of [[1,'l'],[-1,'r']]){const u='upperarm_'+n,l='lowerarm_'+n,a=(x,ry,rz)=>Array.from({length:12},(_,j)=>{const [p,q]=supe(j/12*2*PI,.8);return [s*x,1.482+p*ry*k0,-.068+(s>0?-q:q)*rz*k0]})
  ror([[a(.12,.055,.065),'spine_03',LJ],[a(.16,.086,.1),['spine_03',u],LJ],[a(.22,.096,.11),u,LJ],[a(.33,.092,.106),u,LJ2],[a(.42,.086,.1),u,LJ],[a(.48,.082,.094),[u,l],LJ],[a(.58,.084,.092),l,LJ2],[a(.68,.078,.086),l,LJ],[a(.715,.078,.086),l,LJ2],[a(.717,.068,.074),l,LJ2],[a(.755,.07,.076),l,LJ2],[a(.757,.05,.055),l,LJ2]])}
 const g=new T.BufferGeometry();for(const [n,a,k] of [['position',P,3],['color',C,3],['skinWeight',W,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(I,4));g.computeVertexNormals()
 const n=new T.SkinnedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));n.bindMode='detached';n.bind(m.sk,new T.Matrix4());n.castShadow=true;n.frustumCulled=false;g.boundingSphere=n.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4);n.raycast=()=>{};n.userData.ingenSno=true
 m.r.g.add(n);return n}

// hans glasögon med tunna bågar. De sitter på själva ansiktet (ansikte.js) och mäts efter det: ögonen, näsryggen och tinningarna, så de passar även om huvudet byts
export function ansikte(r){const A=r.ansikte;if(!A?.f||!A.m.parent||r.rpglas===A.f)return;r.rpglas=A.f;A.m.getObjectByName('rpglas')?.removeFromParent()
 const p=A.f.bas,c=A.f.g.attributes.color.array,vit=new T.Color(0xeeece4),oga=[9,-9,9,-9,-9]   // ögonvitan: minsta och största x, minsta och största y, största z
 for(let i=0;i<p.length;i+=3)if(p[i]>.02&&abs(p[i+1])<.06&&abs(c[i]-vit.r)+abs(c[i+1]-vit.g)+abs(c[i+2]-vit.b)<.004){oga[0]=min(oga[0],p[i]);oga[1]=max(oga[1],p[i]);oga[2]=min(oga[2],p[i+1]);oga[3]=max(oga[3],p[i+1]);oga[4]=max(oga[4],p[i+2])}
 if(oga[1]<0)return
 const ox=(oga[0]+oga[1])/2,oy=(oga[2]+oga[3])/2-.004,w=min(.042,ox-.012),h=w*.78,djup=(x0,x1,y0,y1)=>{let z=-9;for(let i=0;i<p.length;i+=3)if(p[i]>=x0&&p[i]<=x1&&p[i+1]>=y0&&p[i+1]<=y1)z=max(z,p[i+2]);return z}
 let tx=0;for(let i=0;i<p.length;i+=3)if(abs(p[i+1]-oy)<.03&&p[i+2]>.0&&p[i+2]<.08)tx=max(tx,p[i])
 const z=max(oga[4],djup(ox-w,ox+w,oy-h,oy+h))+.004,nz=max(z,djup(-.012,.012,oy-.004,oy+.02)+.003),bx=max(tx+.004,ox+w+.006)
 const g=new T.Group();g.name='rpglas';const B=new T.MeshLambertMaterial({color:0x3a3431}),gl=new T.MeshLambertMaterial({color:0xdfeaf2,transparent:true,opacity:.16,depthWrite:false}),ring=new T.TorusGeometry(1,.075,5,20),lins=new T.CircleGeometry(1,20),kub=new T.BoxGeometry(1,1,1)
 const L=(a,b,t)=>{const n=new T.Mesh(kub,B),u=new T.Vector3(...a),v=new T.Vector3(...b);n.position.copy(u).add(v).multiplyScalar(.5);n.scale.set(t,t,u.distanceTo(v)+t*.5);n.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.sub(u).normalize());g.add(n)}
 for(const k of [-1,1]){for(const [q,m,d] of [[ring,B,.04],[lins,gl,1]]){const n=new T.Mesh(q,m);n.position.set(k*ox,oy,z);n.scale.set(w,h,d);g.add(n)}
  L([k*(ox+w),oy+h*.35,z],[k*bx,oy+h*.35,z-.012],.005);L([k*bx,oy+h*.35,z-.012],[k*(tx+.004),oy+h*.3,.0],.005)}   // från bågen bak till örat
 L([-(ox-w),oy+h*.3,z],[0,oy+h*.42,nz],.005);L([0,oy+h*.42,nz],[ox-w,oy+h*.3,z],.005)
 g.traverse(o=>{o.raycast=()=>{};o.userData.ingenSno=true});A.m.add(g)}

// ---------------------------------------------------------------- affischerna: påhittade byggare i olika poser
export const AFF={};for(let i=0;i<8;i++)AFF['a'+i]=[i%4*256,(i/4|0)*368,256,360];AFF.vimpel=[0,744,1024,136];AFF.burk=[0,890,256,128]
const POS={bicep:[[88,-92],[62,-134]],most:[[70,-46],[16,-34]],lat:[[84,-44],[28,-14]],press:[[80,-112],[74,-164]],lyft:[[60,-42],[52,6]],curl:[[56,-38],[48,-84]]}
function byggare(c,x,y,s,{hud,byxa,pose,har,bak}){const [[ex,ey],[hx,hy]]=POS[pose];c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round'
 const L=(f,w,...p)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()},O=(f,a,b,r,q=r,v=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(a,b,r,q,v,0,7);c.fill()},M='rgba(40,15,0,.32)',LJ='rgba(255,240,215,.3)'
 const stang=b=>{L('#c9ced2',5,[-112,b],[112,b]);for(const k of [-1,1])for(const [d,h,w] of [[92,34,11],[104,28,9]]){c.fillStyle=w>10?'#1b1d20':'#b3261e';c.beginPath();c.roundRect(k*d-w/2,b-h,w,h*2,4);c.fill()}}
 for(const k of [-1,1]){L(hud,36,[k*17,4],[k*27,56]);L(hud,25,[k*28,66],[k*29,112]);O(hud,k*33,82,12,19);L(byxa==='#f2f2f2'?'#222':'#e9e6df',15,[k*28,128],[k*38,132]);L(M,3,[k*22,20],[k*30,58]);L(LJ,5,[k*32,14],[k*38,48])}
 c.fillStyle=hud;c.beginPath();c.moveTo(-22,8);c.lineTo(-20,-24);c.quadraticCurveTo(-52,-58,-46,-98);c.lineTo(46,-98);c.quadraticCurveTo(52,-58,20,-24);c.lineTo(22,8);c.closePath();c.fill()
 c.fillStyle=hud;c.beginPath();c.moveTo(-42,-96);c.lineTo(-12,-116);c.lineTo(12,-116);c.lineTo(42,-96);c.fill()
 c.fillStyle=byxa;c.beginPath();c.moveTo(-25,-6);c.lineTo(25,-6);c.lineTo(17,14);c.lineTo(0,22);c.lineTo(-17,14);c.fill()
 if(bak){L(M,3,[0,-104],[0,-12]);for(const k of [-1,1]){L(M,3,[k*8,-92],[k*34,-66],[k*14,-34]);L(LJ,6,[k*30,-84],[k*36,-62])}}
 else{for(const k of [-1,1]){O(LJ,k*19,-80,17,12,k*.2);L(M,3,[k*3,-68],[k*20,-64],[k*36,-74]);for(let i=0;i<3;i++){c.fillStyle=LJ;c.beginPath();c.roundRect(k>0?2:-13,-56+i*15,11,12,4);c.fill()}L(M,2,[k*15,-54],[k*14,-14])}L(M,2.5,[0,-92],[0,-10])}
 O(hud,0,-126,14,17);O(har,0,-136,14.5,9);L(hud,17,[0,-116],[0,-108]);if(!bak){O('#241a16',-5,-127,1.8);O('#241a16',5,-127,1.8);L('#fff',2.6,[-5,-117.5],[5,-117.5])}
 for(const k of [-1,1]){L(hud,27,[k*48,-88],[k*ex,ey]);L(hud,19,[k*ex,ey],[k*hx,hy]);O(hud,k*50,-90,19);const mx=(48+ex)/2,my=(-88+ey)/2;O(hud,k*mx,my-(pose==='bicep'||pose==='press'?9:0),17,14);O(LJ,k*mx,my-(pose==='bicep'?12:5),8,5);O(LJ,k*52,-97,9,6);L(M,2.5,[k*38,-80],[k*44,-74]);O(hud,k*hx,hy,10)}
 if(pose==='press')stang(-166);if(pose==='lyft')stang(8);if(pose==='curl')stang(-86);c.restore()}
export function affischer(){const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d')
 const B=[['#c8281e','#4d0d0b','TUNGT','#ffe9b8',{hud:'#b9744a',byxa:'#1d1f24',pose:'bicep',har:'#1c1512'}],['#1f5fa8','#0c2444','MR NYFORS','#fff',{hud:'#8a5436',byxa:'#d8232a',pose:'most',har:'#0e0c0b'}],['#f0b32c','#a8480f','PUMP','#22130a',{hud:'#c98a5e',byxa:'#1f4f9a',pose:'press',har:'#c9a04e'}],['#2f3338','#0c0d0f','STÅL','#e0453a',{hud:'#a7663f',byxa:'#f2f2f2',pose:'lyft',har:'#2a1c15'}],
  ['#1f8f86','#0a3a39','BRED RYGG','#fff',{hud:'#c17f55',byxa:'#1b1d20',pose:'lat',har:'#3a261a',bak:1}],['#7a3f8f','#26123a','REP FÖR REP','#ffd9f2',{hud:'#5f3a27',byxa:'#f0b32c',pose:'curl',har:'#0c0a09'}],['#e9e2d2','#b7a98d','SOMMAR -87','#c8281e',{hud:'#cf9264',byxa:'#1f8f86',pose:'bicep',har:'#e2c063'}],['#d8642a','#5e1d0c','LYFT MER','#fff',{hud:'#9a5d3a',byxa:'#101114',pose:'most',har:'#4b2f1f'}]]
 B.forEach(([a,b,t,f,q],i)=>{const [x,y,w,h]=AFF['a'+i];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const g=c.createRadialGradient(x+128,y+140,20,x+128,y+170,250);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,w,h)
  c.globalAlpha=.16;c.fillStyle='#fff';for(let k=0;k<10;k++){const v=k*PI/5;c.beginPath();c.moveTo(x+128,y+150);c.arc(x+128,y+150,320,v,v+PI/10);c.fill()}c.globalAlpha=1
  byggare(c,x+128,y+(q.pose==='press'?188:172),q.pose==='press'||q.pose==='lyft'?.94:1.04,q);c.fillStyle='#0007';c.fillRect(x,y+h-52,w,52);c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.font='900 '+(t.length>8?34:46)+'px Arial Black,Arial,sans-serif';c.fillText(t,x+128,y+h-25,236);c.strokeStyle='#f4f1e8';c.lineWidth=8;c.strokeRect(x+4,y+4,w-8,h-8);c.restore()})
 {const [x,y,w,h]=AFF.vimpel;c.fillStyle='#15171a';c.fillRect(x,y,w,h);c.fillStyle='#c8281e';c.fillRect(x,y,w,12);c.fillRect(x,y+h-12,w,12);c.fillStyle='#f4f1e8';c.textAlign='center';c.textBaseline='middle';c.font='900 76px Arial Black,Arial,sans-serif';c.fillText('INGA GENVÄGAR. BARA VIKTER.',x+w/2,y+h/2+4,w-60)}
 {const [x,y,w,h]=AFF.burk;c.fillStyle='#15171a';c.fillRect(x,y,w,h);c.fillStyle='#c8281e';c.fillRect(x,y+84,w,44);c.fillStyle='#fff';c.font='900 50px Arial Black,Arial,sans-serif';c.fillText('PROTEIN',x+w/2,y+44,w-20);c.font='700 26px Arial';c.fillText('CHOKLAD 5 KG',x+w/2,y+107,w-20)}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

// ---------------------------------------------------------------- filmen
let A=null,F=null,typ='',t0=0,fast=null,klar=null,ui=null,S=null,ljudat=0
// IN = så länge går du in med påsen innan han tar emot den. Resten av tiderna räknas från det (t), så REP kan vara negativ
const VY=4.2,IN=3.7,LANGD=17.2,PLING=12.1
const REP=[[-.7,1.9,'Tjena! Ge hit påsen, då.'],[5.2,7.8,'Jag har alltid kunnat lita på Digge.'],[8,11.6,'Jag har väntat på de här sen nian. Äntligen får jag tillbaka dem.']]
const M=(q,f,p)=>{const m=new T.Mesh(q,new T.MeshLambertMaterial({color:f}));m.position.set(...p);m.castShadow=true;return m}
function saker(){const g=new T.Group(),pase=new T.Group(),bricka=new T.Group(),BR=[0xb08250,0xa17444,0xa97b4a]
 for(const [w,d,x,z,f] of [[.25,.008,0,.07,0],[.25,.008,0,-.07,1],[.008,.14,.125,0,2],[.008,.14,-.125,0,2]])pase.add(M(new T.BoxGeometry(w,.3,d),BR[f],[x,.15,z]));pase.add(M(new T.BoxGeometry(.25,.008,.14),0x8f6539,[0,.004,0]))
 const flik=new T.Group();flik.position.set(0,.3,-.07);flik.add(M(new T.BoxGeometry(.252,.01,.146),0xb98c5a,[0,.004,.07]),M(new T.BoxGeometry(.252,.05,.01),0xb98c5a,[0,-.02,.146]));pase.add(flik);pase.flik=flik
 // lådan med nio små flaskor
 bricka.add(M(new T.BoxGeometry(.17,.022,.13),0xf1efe8,[0,.011,0]));const glas=new T.CylinderGeometry(.018,.018,.044,10),kork=new T.CylinderGeometry(.012,.012,.012,10),et=new T.CylinderGeometry(.0186,.0186,.022,10,1,true)
 for(let i=0;i<9;i++){const x=(i%3-1)*.051,z=((i/3|0)-1)*.04;bricka.add(M(glas,0xe8c98a,[x,.044,z]),M(et,0xffffff,[x,.042,z]),M(kork,[0xc8281e,0x1f5fa8,0x2f7d53][i/3|0],[x,.072,z]))}
 const cv=document.createElement('canvas');cv.width=256;cv.height=40;const c=cv.getContext('2d');c.fillStyle='#c8281e';c.fillRect(0,0,256,40);c.fillStyle='#fff';c.font='900 28px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('STEROIDER',128,21);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
 const e=new T.Mesh(new T.PlaneGeometry(.165,.021),new T.MeshBasicMaterial({map:tx}));e.position.set(0,.011,.0656);bricka.add(e);g.add(pase,bricka);g.traverse(o=>{o.raycast=()=>{};o.userData.ingenSno=true;o.frustumCulled=false});A.scene().add(g);return {g,pase,bricka}}
const a_=new T.Vector3(),b_=new T.Vector3(),X_=new T.Vector3(1,0,0),NER=new T.Vector3(0,-1,0),c_=new T.Vector3()
// handens mitt till en punkt i världen (som hand() i tagfilm.js). Svarar var handen hamnade
function hand(r,k,p){const [arm,,fo]=r.arms.find(q=>q[1]===k),H=globalThis.KVMANNE?.arm(r.g,k),f=r.langd||1,l=H?H.l:.29*f,v=H?H.v:c_.copy(NER).multiplyScalar(.3),ax=H?H.axel:arm.position
 r.g.updateWorldMatrix(true,false);r.g.worldToLocal(a_.copy(p)).sub(ax);const d=a_.length();let a=.02,b=2.75;const ut=e=>b_.copy(v).applyAxisAngle(X_,-e).addScaledVector(NER,l)
 for(let i=0;i<22;i++){const e=(a+b)/2;if(ut(e).length()>d)a=e;else b=e}const n=ut(a).length();a_.multiplyScalar(n/d);const mal=a_.clone();arm.quaternion.setFromUnitVectors(b_.normalize(),a_.normalize());fo.rotation.set(-a,0,0);return r.g.localToWorld(mal.add(ax))}
function rutan(){if(ui)return;const s=document.createElement('style');s.textContent=`#rpfilm{position:fixed;inset:0;z-index:38;pointer-events:none;font-family:Arial,sans-serif;color:#fff}#rpfilm[hidden]{display:none}#rpfilm .b{position:absolute;left:0;right:0;height:10vh;background:#000}#rpfilm .u{top:0}#rpfilm .n{bottom:0}#rpfilm p{position:absolute;left:8%;right:8%;bottom:12vh;margin:0;text-align:center;font-size:clamp(18px,2.1vw,30px);line-height:1.3;text-shadow:0 2px 6px #000,0 0 2px #000}#rpfilm p b{color:#9dc0e4}
#rpfilm i{position:absolute;inset:0;background:#000;opacity:0}#rpfilm h1{position:absolute;left:0;right:0;top:50%;margin:0;transform:translateY(-62%);text-align:center;font:900 clamp(34px,7.6vw,132px)/1 "Arial Black",Arial,sans-serif;letter-spacing:.02em;opacity:0;text-shadow:0 6px 30px #000}#rpfilm h1 small{display:block;margin-top:.7em;font:600 clamp(16px,1.7vw,26px)/1.3 Arial,sans-serif;letter-spacing:.04em;color:#cfd6dc}
body.rpfilm #hud,body.rpfilm #tools,body.rpfilm #kvp,body.rpfilm #nyruta,body.rpfilm #vkors{visibility:hidden!important}`;document.head.append(s);ui=document.createElement('div');ui.id='rpfilm';ui.hidden=true;ui.innerHTML='<div class="b u"></div><div class="b n"></div><p></p><i></i><h1>STORY COMPLETE<small>RP har fått påsen</small></h1>';document.body.append(ui)
 addEventListener('keydown',e=>{if(!typ)return;if(e.code==='Space'&&!e.repeat&&nu()>.8){if(typ==='vy')slut(true);else if(nu()<IN+11.6)t0=performance.now()-(IN+11.6)*1000;else if(nu()>IN+13.6)slut(true)}if(e.code!=='F11'&&e.code!=='F12'){e.preventDefault();e.stopImmediatePropagation()}},true)}
const nu=()=>fast??(performance.now()-t0)/1000
// ---- du själv: från trapphuset genom dörren och fram till RP, i dina egna kläder. Vägen i lägenhetens mått [s,r] (nyfors.js)
let JAG=null
const GANG=3.5,MOT=[-1.2/1.806,-1.35/1.806],HORN=[2.55,1.4],FRAM=[4.1+MOT[0],2.9+MOT[1]]   // GANG = sekunder att gå, MOT = från RP mot dörren, FRAM = där du stannar, en meter framför honom
const VAG=(()=>{const l=[[.45,1.4]],q=hypot(FRAM[0]-HORN[0],FRAM[1]-HORN[1]),B=[HORN[0]+(FRAM[0]-HORN[0])*.6/q,HORN[1]+(FRAM[1]-HORN[1])*.6/q],A_=[HORN[0]-.6,HORN[1]]
 for(let i=0;i<=12;i++){const k=i/12;l.push([0,1].map(j=>(1-k)**2*A_[j]+2*k*(1-k)*HORN[j]+k*k*B[j]))}l.push(FRAM);let d=0;return l.map((p,i)=>{if(i)d+=hypot(p[0]-l[i-1][0],p[1]-l[i-1][1]);return [...p,d]})})(),VLANG=VAG.at(-1)[2]
function vid(d){d=max(0,min(VLANG,d));let i=1;while(i<VAG.length-1&&VAG[i][2]<d)i++;const [a,b]=[VAG[i-1],VAG[i]],k=(d-a[2])/(b[2]-a[2]);return [mix(a[0],b[0],k),mix(a[1],b[1],k)]}
const gatt=t=>VLANG*(1-(1-max(0,min(1,t/GANG)))**1.35)
// plats, riktning, steg och fart när man har gått d meter vid tiden t
function steget(t,efter=0){const d=max(0,gatt(t)-efter),P=F.plats,p=P(...vid(d),0),a=P(...vid(d-.12),0),c=P(...vid(d+.12),0);return {p,a:atan2(c.z-a.z,c.x-a.x),st:d*2.35,v:(gatt(t+.05)-gatt(t-.05))/.1}}
function jagFigur(){if(!JAG){JAG=globalThis.KVrider?.();if(!JAG)return null;JAG.g.traverse(o=>{o.raycast=()=>{};o.userData.ingenSno=true})}const st=A.P.style||globalThis.KVOUTFIT,k=JSON.stringify(st);if(JAG.stil!==k){JAG.stil=k;JAG.dress(st)}JAG.g.visible=false;return JAG}
// tre toner när rubriken kommer
function pling(){const L=globalThis.KVljud?.();if(!L?.ac||!L.out)return;const a=L.ac;[[0,196],[.16,247],[.32,294],[.52,392]].forEach(([d,f],i)=>{for(const m of [1,2.003]){const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+d;o.type='triangle';o.frequency.value=f*m;g.gain.setValueAtTime(.0004,t);g.gain.exponentialRampToValueAtTime(m>1?.04:.14,t+.03);g.gain.exponentialRampToValueAtTime(.0004,t+(i===3?2.6:1.1));o.connect(g).connect(L.out);o.start(t);o.stop(t+2.7)}})}
// hel = filmen gick klart. Efter slutfilmen ligger rutan kvar svart tills resan hem har tonat in (nyfors.js)
function slut(hel){if(!typ)return;const k=klar,s=typ;typ='';klar=null;fast=null;const bort=()=>{if(typ)return;ui.hidden=true;document.body.classList.remove('rpfilm')};if(hel===true&&s==='pase'){ui.querySelector('p').textContent='';ui.querySelector('p').dataset.h='';ui.querySelector('h1').style.opacity=0;ui.querySelector('i').style.opacity=1;setTimeout(bort,620)}else bort()
 if(S)S.g.visible=false;if(JAG)JAG.g.visible=false;A.P.talk=false;if(hel===true)k?.();A.cursor()}
export const RPFILM=globalThis.KVRP={get pa(){return typ},LANGD:IN+LANGD,vid(t){fast=t},slut,
 // kompisen: går in efter dig, stannar i trapphuset medan kameran är i dörren och ställer sig sedan vid dörren (null)
 van(){if(typ!=='pase')return null;const t=nu();if(t>=4)return null;if(t<2.5)return steget(t,1.25);const p=F.plats(.7,1.15,0);return {p,a:steget(0).a,st:0,v:0}},
 // sort 'vy' = kameran sveper över lägenheten, 'pase' = han får påsen. f = {rp:figuren, plats(s,r,h) ger en punkt i lägenheten}
 start(a,sort,f,fardig){A=a;F=f;rutan();typ=sort;t0=performance.now();klar=fardig;ljudat=0;a.P.talk=true;a.stanna();jagFigur();if(sort==='pase'){S??=saker();S.g.visible=true}document.body.classList.add('rpfilm');ui.hidden=false;ui.querySelector('i').style.opacity=0;ui.querySelector('h1').style.opacity=0},
 kamera(cam){if(!typ)return false;const T_=nu(),t=typ==='vy'?T_:T_-IN,P=F.plats
  if(!A.P.park||A.dod()){slut();return false}if(t>(typ==='vy'?VY:LANGD)&&fast==null){slut(true);return false}
  if(globalThis.KVgubbe?.g)KVgubbe.g.visible=false;cam.up.set(0,1,0);cam.near=.05;const [u,n]=[ui.querySelector('p'),ui.querySelector('i')],h1=ui.querySelector('h1');let txt=''
  if(typ==='vy'){const k=mj(t,0,VY);cam.position.copy(P(mix(2.75,3.15,k),mix(.75,1.0,k),mix(2.15,1.85,k)));cam.lookAt(P(mix(6.6,4.9,k),mix(1.6,6.2,k),mix(1.25,1.15,k)));cam.fov=68}
  else{const r=F.rp.r,p0=r.g.position,v=F.rp.a,f=new T.Vector3(cos(v),0,sin(v)),s=new T.Vector3(-sin(v),0,cos(v)),y=p0.y,L=(fr,si,h)=>new T.Vector3(p0.x+f.x*fr+s.x*si,y+h,p0.z+f.z*fr+s.z*si)   // fr = framför honom, si = åt sidan, h = höjd
   // påsen: från dig till hans hand, in mot bröstet, öppnas. Sedan upp med lådan
   const tag=mj(t,.35,1.3),hem=mj(t,1.5,2.4),opp=mj(t,2.6,3.3),ner=mj(t,3.3,3.8),upp=mj(t,3.95,4.8),bort=mj(t,4.5,5.2)
   // du bär påsen i höger hand, sträcker fram den och släpper när han har tagit den
   const pf=mix(.5,.36,hem),pp=L(mix(.5,.36,hem),mix(.1,.06,hem)-.1*bort,mix(1.02,.93,hem)-.12*bort)
   if(JAG){const q=steget(T_),g=JAG.g,l=JAG.langd||1,gar=min(1,q.v*.66);globalThis.KVpose?.(JAG,q.p.x,q.p.z,y,PI/2-q.a,q.st,gar,0);g.visible=t<4.9
    const slapp=mj(t,1.35,1.95),ram=(fr,si,h)=>new T.Vector3(q.p.x+cos(q.a)*fr-sin(q.a)*si,y+h,q.p.z+sin(q.a)*fr+cos(q.a)*si),ned=ram(.05+.1*gar*sin(q.st),.27,.86*l),m=ned.clone().lerp(pp.clone().add(new T.Vector3(0,.3,0)),tag*(1-slapp));m.y+=.04*sin(PI*slapp)
    const h=hand(JAG,-1,m);JAG.head.rotation.set(.02+.16*tag*(1-slapp),0,0);if(t<1.3)pp.lerpVectors(h.add(new T.Vector3(0,-.3,0)),pp,mj(t,1,1.3))}
   S.pase.position.copy(pp);S.pase.rotation.set(0,mix(-v,PI/2-v,tag),0);S.pase.flik.rotation.x=-2.3*opp
   const in_=pp.clone().add(new T.Vector3(0,.2,0)),visa=L(.4,-.14,1.24),B=new T.Vector3().lerpVectors(in_,visa,upp);S.bricka.visible=t>3.7;S.bricka.position.copy(B);S.bricka.rotation.set(.35*upp,PI/2-v,0,'YXZ')
   r.head.rotation.set(t<1.6?.02:t<7.6?.3:t<8.2?mix(.3,.02,mj(t,7.6,8.2)):.02+.05*sin(t*2.2),.06*sin(t*.9),.03*sin(t*1.3))
   // vänster hand (1, vid si < 0) tar emot, öppnar och tar upp lådan, höger (-1, vid si > 0) håller påsen underifrån. Byts de korsas armarna
   const vh=pp.clone().addScaledVector(s,.1).add(new T.Vector3(0,.06,0)),hh=new T.Vector3().lerpVectors(L(.2,-.28,.92),L(pf,-.12,mix(1.2,1.26,hem)),mj(t,.2,1.1));if(opp)hh.lerp(L(.36,-.05,1.3),opp);if(ner)hh.lerp(in_.clone().add(new T.Vector3(0,.12,0)),ner);if(upp)hh.lerp(B.clone().addScaledVector(s,-.1).add(new T.Vector3(0,-.015,0)),upp)
   const kv=r.arms.map(q=>q[1]);if(kv.length){hand(r,1,hh);hand(r,-1,new T.Vector3().lerpVectors(L(.12,.3,.86),vh,mj(t,1.3,2.1)))}
   const q=REP.find(q=>t>=q[0]&&t<q[1]);if(q)txt='<b>RP:</b> '+q[2]
   // klippen: halvbild, närbild på lådan, närbild på RP
   // först du: in genom dörren sett från rummet, bakom ryggen fram till RP, och från sidan när han får påsen
   if(T_<2.5){const k=T_/2.5;cam.position.copy(P(mix(5.65,5.4,k),mix(2.62,2.5,k),1.62));cam.lookAt(P(2.8,1.78,1.15));cam.fov=46}
   else if(T_<4){const k=(T_-2.5)/1.5;cam.position.copy(P(mix(3.12,3.3,k),mix(.62,.72,k),1.6));cam.lookAt(P(mix(3.5,3.7,k),mix(2.4,2.5,k),1.14));cam.fov=54}
   else if(t<2.2){const k=(T_-4)/(IN+2.2-4);cam.position.copy(P(mix(5.2,5.05,k),mix(1.29,1.38,k),1.45));cam.lookAt(P(3.78,2.52,1.17));cam.fov=44}
   else if(t<4.9){const k=(t-2.2)/2.7;cam.position.copy(L(mix(1.5,1.38,k),mix(.74,.68,k),1.58));cam.lookAt(L(.22,-.02,1.2));cam.fov=46}
   else if(t<7.9){const k=(t-4.9)/3;cam.position.copy(L(mix(.98,.86,k),mix(.14,.04,k),1.62));cam.lookAt(L(.4,-.12,1.26));cam.fov=38}
   else{const k=mj(t,7.9,12);cam.position.copy(L(mix(1.55,1.3,k),mix(-.45,-.32,k),1.58));cam.lookAt(L(.12,-.02,1.42));cam.fov=46}
   n.style.opacity=max(1-mj(T_,.05,.5),mj(t,11.6,12.3)*.82,mj(t,LANGD-.6,LANGD));h1.style.opacity=mj(t,PLING,PLING+.35)*(1-mj(t,LANGD-.6,LANGD-.1));h1.style.transform='translateY(-62%) scale('+(1+.35*(1-mj(t,PLING,PLING+.35)))+')';if(t>PLING&&!ljudat&&fast==null){ljudat=1;pling()}}
  if(u.dataset.h!==txt){u.dataset.h=txt;u.innerHTML=txt}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();return true}}
