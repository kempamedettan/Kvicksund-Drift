// Oskar: filmscenen på tåget mot Eskilstuna (uppdraget i nyfors.js). Digge sitter mitt emot dig och din kompis, lämnar över påsen och skjuter
// två pistoler över bordet. Sist åker tåget iväg. Allt ritas direkt i spelet, så din egen gubbe är med i sina egna kläder.
// Scenen ligger utanför kartan (SX, SZ). Tåget står still och landskapet rör sig, utom i sista bilden där det är tvärtom.
// Allt räknas ur tiden t (sekunder), så TAGFILM.vid(t) visar vilken bild som helst. Fram i tåget är -z.
import * as T from './three.js'
import {bygge} from './tag.js'
import {geo as lovgeo} from './lov.js'
import {parka} from './parka.js'
const {sin,cos,PI,min,max,acos,abs,floor}=Math
const Y=14,GOLV=1.15,BORD=GOLV+.74,VARV=240,FART=34
export const SX=60,SZ=9600
export const LANGD=38.6
const REPLIK=[[3.7,8,'Digge','Ni måste lämna den här påsen åt mig. Till en person.'],[8.4,12,'Digge','Ta in den i Nyfors och lämna påsen, bara. Enkelt.'],[12.4,14,'Digge','Men grabbar …'],[14.3,17.8,'Digge','Kom ihåg. Det här är farligt.'],[19.4,21.8,'Digge','Ta de här.']]
const mj=(t,a,b)=>{const v=max(0,min(1,(t-a)/(b-a)));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k,V=(x,y,z)=>new T.Vector3(x,y,z)
let S=null,A=null,t0=0,pa=false,last=null,klar=null,ui=null,ljud=null,smallt=0
export const DIGGE=['#17181b','#222a38','#f2f2ee','#111214','','1.0','180.76.1.1.0.0.0.0.0.1']
export const KOMPIS=['#59636b','#23272f','#e9e6df',null,'huvtryck','7.2.0','182.77.1.0.0.0.0.0.0.1']

// ---------------------------------------------------------------- vagnen inifrån
// lådor med rundade kanter: [mitt x,y,z, bredd, höjd, djup, färg, rundning, lutning]. Allt blir ett enda nät
function mjuka(){const P=[],N=[],C=[],c=new T.Color(),p=new T.Vector3(),n=new T.Vector3()
 const rund=(x,y,z,w,h,d,f,r=.04,rx=0)=>{r=min(r,w/2,h/2,d/2);c.set(f);const H=[w/2,h/2,d/2],co=cos(rx),si=sin(rx),D=r>.045?[0,.293,1]:[0,1]   // stora rundningar får en extra rad
  const led=k=>[...D.map(v=>-H[k]+v*r),...D.map(v=>H[k]-v*r).reverse()],hor=q=>{n.set(...q.map((v,k)=>v-max(-H[k]+r,min(H[k]-r,v))));if(!n.lengthSq())n.set(1,0,0);n.normalize();p.set(...q.map((v,k)=>max(-H[k]+r,min(H[k]-r,v)))).addScaledVector(n,r);P.push(x+p.x,y+p.y*co-p.z*si,z+p.y*si+p.z*co);N.push(n.x,n.y*co-n.z*si,n.y*si+n.z*co);C.push(c.r,c.g,c.b)}
  for(let a=0;a<3;a++){const u=(a+1)%3,v=(a+2)%3,U=led(u),W=led(v);for(const s of [-1,1])for(let i=0;i<U.length-1;i++)for(let j=0;j<W.length-1;j++){const q=(e,g)=>{const o=[0,0,0];o[a]=s*H[a];o[u]=U[e];o[v]=W[g];return o},l=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)];for(const k of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])hor(l[k])}}}
 const ror=(x,y,z,r,l,f,ax='z',k=12)=>{c.set(f);const q=(i,s)=>{const a=i/k*2*PI,u=cos(a),v=sin(a);P.push(...(ax==='z'?[x+u*r,y+v*r,z+s*l/2]:ax==='x'?[x+s*l/2,y+u*r,z+v*r]:[x+u*r,y+s*l/2,z+v*r]));N.push(...(ax==='z'?[u,v,0]:ax==='x'?[0,u,v]:[u,0,v]));C.push(c.r,c.g,c.b)};for(let i=0;i<k;i++)for(const [a,s] of [[i,-1],[i+1,-1],[i+1,1],[i,-1],[i+1,1],[i,1]])q(a,s)}
 const klar=()=>{const g=new T.BufferGeometry();for(const [k,l] of [['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(l,3));return g}
 return {rund,ror,klar}}
// efter foton av riktiga regionaltåg: mörkblå säten i ekskal, svarta nackkuddar, silverhandtag, svart golv och vita väggar
function vagnen(){
 const B=bygge(T),R=mjuka(),G=bygge(T),L=bygge(T),TYG=0x2b2c3b,TYG2=0x34364a,LADER=0x1b1c1e,EK=0xc99a5f,EKL=0xd8ab70,SILVER=0xb4b9bd,GRA=0x3a3d42,VAGG=0xf0efea,RAM=0x1a1c1f,z0=-7.6,z1=7.6,l=z1-z0
 B.box(0,GOLV-.05,0,2.9,.1,l,0x1d2022);B.box(0,GOLV+.004,0,.6,.012,l,0x25282b)
 for(const s of [-1,1]){B.box(s*1.44,GOLV+.36,0,.08,.74,l,VAGG);R.rund(s*1.37,GOLV+.7,0,.15,.05,l,VAGG,.025);R.rund(s*1.385,GOLV+.1,0,.1,.18,l,0x8d9397,.045)
  B.box(s*1.44,GOLV+1.94,0,.08,.4,l,VAGG)
  // vita stolpar mellan fönstren, svart ram med rundade hörn
  for(let z=-6.65;z<7;z+=1.9){R.rund(s*1.42,GOLV+1.24,z,.1,1.12,.3,VAGG,.04)
   for(const k of [-1,1]){R.rund(s*1.425,GOLV+1.24,z+k*.17,.06,1.04,.045,RAM,.02)
    for(const [y,u] of [[GOLV+.725,1],[GOLV+1.755,-1]])for(let i=0;i<4;i++){const h=a=>[s*1.42,y+u*(.15-.15*sin(a)),z+k*(.19+.15-.15*cos(a))],c=[s*1.42,y,z+k*.19];B.quad(c,h(i*PI/8),h((i+1)*PI/8),c,RAM)}}}
  for(const y of [GOLV+.735,GOLV+1.745])R.rund(s*1.425,y,0,.06,.045,l,RAM,.02)
  for(const z of [-4.75,2.85]){R.rund(s*1.35,GOLV+1.5,z,.05,.09,.07,0x7d8286,.02);R.rund(s*1.345,GOLV+1.36,z,.035,.2,.05,0xe8622a,.015)}   // nödhammare
  G.quad([s*1.45,GOLV+.72,z0],[s*1.45,GOLV+.72,z1],[s*1.45,GOLV+1.76,z1],[s*1.45,GOLV+1.76,z0],0xffffff)
  // bagagehyllan: slät och vit med en rundad kant och ljus på väggen under
  R.rund(s*1.17,GOLV+1.88,0,.52,.035,l,0xe4e4e0,.017);R.ror(s*.92,GOLV+1.885,0,.03,l,0xcfd2d3);L.box(s*1.385,GOLV+1.85,0,.02,.03,l-.4,0xffe9c4)
  L.box(s*.42,GOLV+2.155,0,.12,.02,l-.4,0xfffaf0);for(const k of [-1,1])R.ror(s*.42+k*.075,GOLV+2.16,0,.015,l-.4,0xd8dada)
  for(let i=0;i<5;i++){const h=a=>[s*(1.06+.36*sin(a)),GOLV+1.83+.34*cos(a)],[a,b]=h(i*PI/10),[c,d]=h((i+1)*PI/10);B.quad([a,b,z0],[a,b,z1],[c,d,z1],[c,d,z0],0xf4f3ef)}}
 B.box(0,GOLV+2.2,0,2.9,.06,l,0xf4f3ef)
 // gavlarna: glasdörr med ljusa cirklar, skärm på ena sidan och lucka på den andra
 for(const z of [z0,z1]){const u=-Math.sign(z);for(const s of [-1,1])B.box(s*.93,GOLV+1.1,z,1.02,2.2,.08,VAGG);B.box(0,GOLV+2.1,z,.86,.2,.08,GRA)
  for(const s of [-1,1])R.rund(s*.41,GOLV+1,z+u*.03,.07,2,.08,GRA,.02);B.box(0,GOLV+1,z-u*.03,.78,2,.01,0x6d8794)
  for(const [x,y,r] of [[-.2,1.52,.1],[-.05,1.42,.12],[.13,1.5,.11],[.2,1.28,.12],[-.14,1.2,.13],[.06,1.1,.1],[-.25,1.02,.08],[.22,1.02,.09]])R.ror(x,GOLV+y,z-u*.02,r,.008,0xc9d3d6,'z',16),B.quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*r*.7,GOLV+y+b*r*.7,z-u*.015]),0xc9d3d6)
  for(const s of [-1,1])R.rund(s*.9,GOLV+1.6,z+u*.06,.72,.42,.05,0x101113,.015);R.rund(1.0,GOLV+1.95,z+u*.06,.13,.14,.06,0xe8622a,.015);R.ror(.3,GOLV+1,z+u*.05,.016,.34,0xd9dde0,'y')}
 // stolen: v = åt vilket håll man tittar, g = åt vilken sida gången är. Skalet är ek, och bak sitter fällbord och nät
 const stol=(x,z,v,bak=true)=>{const a=v*-.12,g=x>0?-1:1,yt=abs(x)<.8
  R.rund(x,GOLV+.38,z+v*.01,.47,.15,.52,TYG,.06);R.rund(x,GOLV+.45,z+v*.03,.41,.04,.44,TYG2,.02);R.rund(x,GOLV+.3,z,.45,.05,.46,EK,.02)
  R.rund(x,GOLV+.82,z-v*.27,.43,.78,.13,TYG,.055,a);R.rund(x,GOLV+.6,z-v*.185,.35,.26,.04,TYG2,.019,a);R.rund(x,GOLV+.9,z-v*.222,.35,.28,.04,TYG2,.019,a)
  R.rund(x,GOLV+.84,z-v*.345,.48,.92,.028,EKL,.013,a);for(const s of [-1,1])R.rund(x+s*.232,GOLV+.78,z-v*.275,.02,.74,.14,EK,.009,a)
  R.rund(x,GOLV+1.28,z-v*.315,.43,.27,.13,LADER,.06,a);for(const s of [-1,1])R.rund(x+s*.2,GOLV+1.27,z-v*.265,.07,.25,.13,LADER,.032,a);R.rund(x,GOLV+1.31,z-v*.245,.27,.2,.012,0xb9b4b2,.005,a)
  if(!bak){for(const s of [-1,1])R.rund(x+s*.262,GOLV+.63,z-v*.03,.045,.05,.4,LADER,.022);return}
  for(const [p,q,r] of [[-.07,1.34,.035],[.05,1.36,.045],[.08,1.27,.03],[-.04,1.26,.04]])R.rund(x+p,GOLV+q,z-v*.2385,r*2,r*2,.006,0xd8d4d2,.003,a)
  {R.rund(x,GOLV+.86,z-v*.372,.36,.3,.022,SILVER,.01,a);R.rund(x,GOLV+.86,z-v*.384,.33,.26,.014,0x2a2c2f,.006,a);R.ror(x,GOLV+.7,z-v*.365,.014,.34,SILVER,'x');R.rund(x,GOLV+1.03,z-v*.405,.04,.05,.03,SILVER,.014);R.rund(x,GOLV+.5,z-v*.325,.34,.18,.02,0x17181a,.008,a);R.ror(x-.12,GOLV+1.13,z-v*.405,.016,.03,SILVER,'z')}
  // silverhandtagen: en arm mot grannen med läslampa, och en båge ut mot gången
  R.rund(x-g*(yt?1:-1)*.2,GOLV+1.37,z-v*.37,.2,.035,.04,SILVER,.017);R.rund(x-g*(yt?1:-1)*.265,GOLV+1.38,z-v*.35,.05,.04,.06,0x15171a,.018)
  if(yt)for(const [p,q,w,h] of [[.27,1.38,.1,.03],[.27,1.18,.1,.03],[.31,1.28,.03,.22]])R.rund(x+g*p,GOLV+q,z-v*.33,w,h,.035,SILVER,.014)
  for(const s of [-1,1]){R.rund(x+s*.262,GOLV+.63,z-v*.03,.045,.05,.4,LADER,.022);R.rund(x+s*.262,GOLV+.59,z-v*.2,.04,.12,.09,SILVER,.018)}
  R.rund(x,GOLV+.15,z,.1,.28,.26,GRA,.04);R.rund(x,GOLV+.02,z,.3,.04,.38,GRA,.02)}
 for(const x of [-1.1,-.57,.57,1.1])for(const v of [1,-1])for(let i=0;i<7;i++)stol(x,-v*(.8+(i?.08:0)+i*.9),v,i<4)
 // ekborden mellan sätena som är vända mot varandra
 for(const s of [-1,1]){R.rund(s*.86,BORD-.02,0,1.08,.04,.62,EK,.018);R.rund(s*.86,BORD-.045,0,1.04,.02,.58,0x24262a,.01);R.rund(s*.86,BORD+.0005,0,.012,.003,.6,0x5b4326,.001);R.ror(s*1.12,GOLV+.36,0,.04,.7,SILVER,'y')}
 const g=new T.Group(),a=new T.Mesh(B.klar(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x2b2925})),m=new T.Mesh(R.klar(),new T.MeshLambertMaterial({vertexColors:true,emissive:0x100f0e})),lj=new T.Mesh(L.klar(),new T.MeshBasicMaterial({vertexColors:true})),w=new T.Mesh(G.klar(),new T.MeshLambertMaterial({color:0x8fb0bd,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}))
 a.receiveShadow=m.receiveShadow=true;g.add(a,m,lj,w);return g}
// en vanlig brun papperspåse, igenvikt upptill så att man inte ser vad som är i. Handen håller i vecket (PASH över botten)
const PASH=.315
function pasen(){const B=bygge(T),n=5,F=[0xa97b4a,0xb08250,0xa17444,0xb58856],prof=[[0,.15,.088],[.07,.153,.093],[.14,.15,.088],[.2,.148,.07],[.25,.143,.042],[.29,.14,.02]]
 const p=(s,i,k)=>{const [y,w,d]=prof[i],j=(i&&i<5&&k%n?1:0)*.009*sin(i*5.3+k*3.7+s*2);if(s<2){const u=s?-1:1;return [u*w*(k/n*2-1),y+(i===5?0:j*.5),u*(d+j)]}const u=s===2?1:-1,q=1-abs(k/n*2-1);return [u*(w+j-(i>1?q*.035*i/5:0)),y,-u*d*(k/n*2-1)]}
 for(let s=0;s<4;s++)for(let i=0;i<5;i++)for(let k=0;k<n;k++)B.quad(p(s,i,k),p(s,i,k+1),p(s,i+1,k+1),p(s,i+1,k),F[(i*3+k*2+s)%4]);B.box(0,.004,0,.29,.008,.17,0x8f6539)
 B.box(0,.302,.006,.286,.05,.03,0xb98c5a);B.box(0,.327,.004,.284,.014,.036,0xa17444);B.box(0,.28,.022,.286,.006,.006,0x8f6539)
 const m=new T.Mesh(B.klar(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.castShadow=true;return m}

// ---------------------------------------------------------------- landskapet utanför, i varv om 240 m
function landskap(){const g=new T.Group(),mark=new T.Mesh(new T.PlaneGeometry(900,1100),new T.MeshLambertMaterial({color:0x6f8a45}));mark.rotation.x=-PI/2;mark.position.y=-.35;g.add(mark)
 const rull=new T.Group();g.add(rull);const B=bygge(T),slump=n=>{const v=sin(n*91.7+13.1)*43758.5453;return v-floor(v)}
 for(let v=-2;v<3;v++){const o=v*VARV
  B.box(0,-.22,o,4.6,.3,VARV,0x857f78);for(const s of [-.72,.72])B.box(s,.0,o,.07,.14,VARV,0x8d7a6d)
  for(let z=0;z<VARV;z+=1.5)B.box(0,-.05,o-VARV/2+z,2.5,.1,.26,0x6f6a62)
  for(const [x,w,z,l,c] of [[-60,70,-50,90,0xb9a65a],[-70,90,60,100,0x86a04e],[55,60,-10,120,0xa3a855],[70,80,85,60,0x7d9648]])B.box(x,-.33,o+z,w,.06,l,c)
  for(let z=-VARV/2+20;z<VARV/2;z+=60){B.box(3.6,3.6,o+z,.18,7.6,.18,0x59616a);B.box(1.8,6.6,o+z,3.6,.08,.08,0x59616a);B.box(0,5.55,o+z+30,.03,.03,60,0x2a2e33)}
  B.box(-46,2.2,o+30,9,4.4,7,0xa8402f);B.box(-46,5,o+30,9.6,1.4,5,0x3a3d42);B.box(-34,1.2,o+42,4,2.4,4,0xa8402f);B.box(48,2.4,o-70,10,4.8,8,0xe6cf8a);B.box(48,5.4,o-70,10.6,1.4,5.6,0x8a3f2f)}
 const m=new T.Mesh(B.klar(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;rull.add(m)
 const hog=new Map(),kula=new T.IcosahedronGeometry(.5,1),lagg=(gg,...q)=>{let l=hog.get(gg);if(!l)hog.set(gg,l=[]);l.push(q)}
 for(let i=0;i<44;i++){const s=i%2?1:-1,x=s*(13+slump(i)*slump(i+9)*70),z=-VARV/2+slump(i+.4)*VARV,h=6+slump(i+.7)*7,gran=slump(i+.2)>.5
  for(let v=-2;v<3;v++){const Z=z+v*VARV;if(gran)lagg(lovgeo('gran',kula),x,h*.5-.3,Z,h*.44,h,h*.44,[0x2f5a40,0x3a6446,0x456b3d][i%3],i)
   else{lagg(lovgeo('stam',new T.CylinderGeometry(.02,.03,1,6)),x,-.35,Z,h,h,h,0x6b5746,i);for(let k=0;k<5;k++)lagg(lovgeo('lov',kula),x+cos(k*2.4+i)*h*.17,h*(.5+.1*k),Z+sin(k*2.4+i)*h*.17,h*.5,h*.42,h*.5,[0x6b9a48,0x7d9440,0x5a8a40][(i+k)%3],k)}}}
 const o=new T.Object3D(),c=new T.Color();for(const [gg,l] of hog){const n=new T.InstancedMesh(gg,gg.userData.mat||new T.MeshLambertMaterial(),l.length);l.forEach(([x,y,z,w,h,d,f,v],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,v,0);o.updateMatrix();n.setMatrixAt(i,o.matrix);n.setColorAt(i,c.set(f))});n.frustumCulled=false;rull.add(n)}
 return {g,rull}}

// ---------------------------------------------------------------- figurerna
function figur(st,x,z,v){const r=globalThis.KVrider();r.dress(st);r.g.rotation.order='YXZ';r.g.visible=true;S.g.add(r.g);r.bas=[x,z,v]
 const m=new T.Mesh(new T.SphereGeometry(.5,10,6),new T.MeshBasicMaterial({color:0x32100f}));m.position.set(0,-.047,.157);m.scale.set(.04,.001,.012);r.head.add(m);r.munnen=m;return r}
function sitt(r,lut=0,gung=0,fram=0){const [x,z,v]=r.bas,L=r.langd||1;r.g.position.set(x,GOLV-.36+.6*(1-L)+gung,z+v*(fram-.905*L*sin(lut)));r.g.rotation.set(lut,v>0?0:PI,0)
 for(const [h,k,s] of r.legs){h.rotation.set(-1.5-lut,0,s*.07);k.rotation.set(1.42,0,0)}}
const a_=V(0,0,0),b_=V(0,0,0)
// handens mitt (sida k: -1 = höger) till en punkt i vagnen. Mannekängen har egna armlängder (KVMANNE.arm). Svaret är var handen hamnade
const X_=V(1,0,0),NER=V(0,-1,0),c_=V(0,0,0)
function hand(r,k,x,y,z){const [arm,,fo]=r.arms.find(q=>q[1]===k),M=globalThis.KVMANNE?.arm(r.g,k),f=r.langd||1,l=M?M.l:.29*f,v=M?M.v:c_.copy(NER).multiplyScalar(.3),ax=M?M.axel:arm.position
 S.g.updateWorldMatrix(true,false);r.g.updateWorldMatrix(false,false);a_.set(x,y,z);S.g.localToWorld(a_);r.g.worldToLocal(a_).sub(ax);const d=a_.length();let a=.02,b=2.75
 const ut=e=>b_.copy(v).applyAxisAngle(X_,-e).addScaledVector(NER,l);for(let i=0;i<22;i++){const e=(a+b)/2;if(ut(e).length()>d)a=e;else b=e}
 const n=ut(a).length();a_.multiplyScalar(n/d);const mal=a_.clone();arm.quaternion.setFromUnitVectors(b_.normalize(),a_.normalize());fo.rotation.set(-a,0,0)
 r.g.localToWorld(mal.add(ax));S.g.worldToLocal(mal);if(globalThis.KVFILMFEL)KVFILMFEL(r,k,mal.distanceTo(c_.set(x,y,z)));return mal}
const huvud=(r,ner,vrid,luta=0)=>r.head.rotation.set(ner,vrid,luta)
// oroliga ögonbryn: innerkanten upp och ytterkanten ner. Körs en gång när ansiktet finns
function orolig(r,k){const A=r.ansikte;if(!A?.f||r.oro===k&&r.oroA===A.f)return;const p=A.m.geometry.attributes.position,c=A.m.geometry.attributes.color,h=r.hairBase?.material.color;if(!h)return;r.oro=k;r.oroA=A.f
 const b=A.f.bas;for(let i=0;i<p.count;i++){const x=abs(b[i*3]),y=b[i*3+1],z=b[i*3+2];if(y>.012&&y<.075&&z>.08&&x>.012&&x<.1&&abs(c.getX(i)-h.r)+abs(c.getY(i)-h.g)+abs(c.getZ(i)-h.b)<.01)p.setY(i,y+k*(.011-(x-.012)*.24))}p.needsUpdate=true}

// Digges joint: rullat papper med glöd längst fram, röken från glöden och det han blåser ut. Den sitter i vänster hand, eller i mungipan när handen behövs
// LYFT = när handen går upp till munnen [från, till]. I MUN sitter den kvar i munnen [från, till]. BLAS = när han blåser ut
const LYFT=[[.8,2.8],[4.8,6],[8.5,9.7],[12.2,13.8],[15.2,17.2]],IMUN=[[5.4,9.1],[16.2,99]],BLAS=[2.5,9.8,13.6,17.1,23]
function jointen(){const g=new T.Group(),m=(q,f,y,G=T.MeshLambertMaterial)=>{const n=new T.Mesh(q,new G({color:f}));n.rotation.x=PI/2;n.position.z=y;g.add(n);return n}
 m(new T.CylinderGeometry(.0085,.005,.08,8),0xf1ecdf,.04);m(new T.CylinderGeometry(.0082,.0086,.01,8),0x77736c,.085);g.glod=m(new T.SphereGeometry(.0085,8,6),0xff5a1c,.09,T.MeshBasicMaterial)
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.8)');r.addColorStop(.5,'rgba(255,255,255,.3)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64)
 const tx=new T.CanvasTexture(c);S.rok=Array.from({length:26},()=>{const q=new T.Sprite(new T.SpriteMaterial({map:tx,color:0xdfe3e6,transparent:true,opacity:0,depthWrite:false}));S.g.add(q);return q});return g}
const lyfter=t=>LYFT.reduce((m,[a,b])=>max(m,mj(t,a,a+.55)*(1-mj(t,b-.55,b))),0),iMun=t=>IMUN.some(([a,b])=>t>=a&&t<b)
const mun_=V(0,0,0),tipp=V(0,0,0),q1_=new T.Quaternion(),q2_=new T.Quaternion(),e_=new T.Euler()
function munPlats(D){S.g.updateWorldMatrix(true,false);D.head.updateWorldMatrix(true,false);return S.g.worldToLocal(D.head.localToWorld(mun_.set(.02,-.047,.154)))}
function roka(t,D,h){const J=S.joint,m=munPlats(D),u=iMun(t)?1:mj(lyfter(t),.7,1)
 S.g.getWorldQuaternion(q2_).invert();D.head.getWorldQuaternion(q1_).premultiply(q2_).multiply(q2_.setFromEuler(e_.set(.22,.18,0)));q2_.setFromEuler(e_.set(-.5,PI-.5,0));J.quaternion.copy(q2_).slerp(q1_,u)
 J.position.set(h.x+.005,h.y+.045,h.z-.035).lerp(m,u);const drag=lyfter(t)>.9?1:0;J.glod.scale.setScalar(1+.35*drag);J.glod.material.color.setRGB(1,.3+.25*drag,.08+.1*drag)
 tipp.set(0,0,.095).applyQuaternion(J.quaternion).add(J.position)
 const sl=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-floor(v)}
 S.rok.forEach((q,i)=>{let a,x,y,z,s,o;if(i<12){a=(t*.42+i/12)%1;x=tipp.x+.018*sin(a*9+i)*a;y=tipp.y+.3*a;z=tipp.z+.05*a;s=.014+.085*a;o=.34*(1-a)*min(1,a*8)}
  else{const n=BLAS.filter(b=>t>=b).at(-1),k=(i-12)/14;a=n==null?1:(t-n-k*.55)/1.9;if(a<0||a>1)a=1;x=m.x+(sl(i)-.5)*.16*a;y=m.y+.02+.13*a*(.4+sl(i+.5));z=m.z-.05-.34*(1-(1-a)**2);s=.03+.2*a;o=.3*(1-a)}
  q.visible=o>.004;q.position.set(x,y,z);q.scale.setScalar(s);q.material.opacity=o})}
function bygg(){S={g:new T.Group()};S.g.position.set(SX,Y,SZ);S.vagn=vagnen();const l=landskap();S.land=l.g;S.rull=l.rull;S.g.add(S.vagn,l.g)
 const P=A.P;S.digge=figur(DIGGE,-.86,.8,-1);S.jag=figur(P.style||globalThis.KVOUTFIT,-1.1,-.8,1);S.kompis=figur(KOMPIS,-.56,-.8,1)
 S.pase=pasen();S.joint=jointen();S.g.add(S.pase,S.joint);const W=globalThis.KVVAPEN,nr=(W?.VAPNEN||[]).findIndex(w=>w?.id==='v_glock');S.vapen=[0,1].map(()=>{const g=new T.Group();if(nr>0)g.add(W.modell(nr));S.g.add(g);return g})
 S.tag=globalThis.KVTAG?.vagnset?.()||[];S.tagG=new T.Group();S.tagG.add(...S.tag);S.g.add(S.tagG)
 S.g.traverse(o=>{o.raycast=()=>{};o.userData.ingenSno=true});A.scene().add(S.g)}

// ---------------------------------------------------------------- bilden vid tiden t: figurerna, sakerna och kameran
const KLIPP=[   // [till, kamera från, till, tittar från, till, fov]
 [3.2,[.12,3.02,-4.4],[.06,2.9,-3.3],[-.42,2.1,.6],[-.5,2.1,.6],54],
 [8.2,[1.12,2.5,-.35],[1.02,2.42,-.12],[-.95,2.05,.0],[-.95,2.05,.05],56],
 [12.2,[-.5,2.42,-.62],[-.52,2.4,-.5],[-.88,2.28,.8],[-.88,2.28,.8],38],
 [14.2,[-.45,2.4,.62],[-.48,2.38,.55],[-.86,2.24,-.8],[-.86,2.24,-.8],52],
 [18,[-.66,2.36,-.46],[-.72,2.34,-.28],[-.87,2.3,.75],[-.87,2.3,.75],36],
 [22.6,[.42,2.72,.02],[.3,2.62,-.08],[-.86,1.96,.12],[-.86,1.94,-.05],52],
 [26,[.02,2.5,.5],[-.05,2.38,.42],[-.86,1.98,-.4],[-.86,2.05,-.5],46],
 [31,[-.7,2.36,.52],[-.76,2.34,.34],[-.84,2.27,-.8],[-.84,2.27,-.8],44],
 [LANGD,[8.6,1.9,-34],[9.4,4.6,-36],null,null,46]]
function stall(t,cam){
 const ute=t>=31,gung=.0035*sin(t*13)+.002*sin(t*21.3),sida=.004*sin(t*3.1);S.vagn.visible=!ute;S.tagG.visible=ute
 for(const r of [S.digge,S.jag,S.kompis])r.g.visible=!ute;S.pase.visible=!ute&&t>3.4;S.joint.visible=!ute;if(ute)for(const q of S.rok)q.visible=false;for(const g of S.vapen)g.visible=!ute&&t>17.8
 S.rull.position.z=ute?0:(t*FART)%VARV
 if(!ute){
  const and=.004*sin(t*1.7),pr=REPLIK.find(r=>t>=r[0]&&t<r[1]-.25),mun=pr?abs(sin(t*9.5)*sin(t*4.3+1)):0
  // Digge lyfter upp påsen på bordet, lutar sig fram, drar upp pistolerna (en i varje hand) och skjuter över dem
  const lyft=mj(t,3.5,4.9),slapp=mj(t,5.6,6.2),fram=mj(t,13.6,15),tag=mj(t,17.2,17.8),upp1=mj(t,18.1,18.8),ner1=mj(t,18.7,19.25),skjut=mj(t,19.6,21.1),slappt=mj(t,21.9,22.3),bak=mj(t,21.9,22.7)
  const D=S.digge;if(!S.parka){const M=globalThis.KVMANNE,m=M?.av(D.g);if(m?.nyckel)S.parka=parka(m,M)}
  sitt(D,.03+.09*mj(t,3.4,4.2)*(1-mj(t,7.9,8.6))+.1*fram+.1*tag*(1-bak)+.2*skjut*(1-bak)-.06*bak,gung+and,.13*mj(t,3.2,4)*(1-mj(t,7.9,8.6))+(.05*fram+.05*tag+.1*skjut)*(1-bak));D.munnen.visible=mun>.12;D.munnen.scale.set(.034+.01*mun,.002+.016*mun,.012)
  // påsen: hänger i handen tills den står på bordet, skjuts sedan in mot fönstret
  const px=mix(-.4,-.66,lyft),py=mix(GOLV+.5,BORD,lyft)+.12*sin(lyft*PI),pz=mix(.58,.18,lyft),und=mj(t,6.7,7.8),bx=mix(px,-1.235,und),bz=mix(pz,.15,und),vr=mix(.2,PI/2,und)
  const gest=(t>8.6&&t<12.2?mj(t,8.6,9)*(1-mj(t,11.8,12.2)):0)*(.5+.5*sin(t*2.6)),pek=mj(t,14.4,14.9)*(1-mj(t,16.6,17.1)),nara=mj(t,3.1,3.5)
  // pistolerna: G = där de ska ligga. Pipan mot Digge och kolven mot er, på sidan
  const GX=[-1.03,-.655],Gz=mix(mix(.44,.13,ner1),-.135,skjut),Gy=BORD+.018+mix(mix(-.26,.1,upp1),0,ner1),H=[]
  const nick=()=>huvud(D,.02+.05*sin(t*2.1)*(pr?1:.2)+.1*skjut*(1-bak),(t>8.2&&t<14?.16*sin(t*.9):.05*sin(t*.6)),.03*sin(t*1.3));nick()
  for(const k of [1,-1]){const i=k===1?0:1;let x=k===1?-1.05:-.66,y=BORD+.066,z=.27
   if(k===-1){if(t<6.3){const u=nara*(1-slapp);x=mix(x,px,u);y=mix(y,py+PASH,u);z=mix(z,pz,u)}
    y+=.07*gest+.09*pek;x+=.08*gest+.08*pek;z-=.02*gest+.04*pek}
   else{const f=mj(t,6,6.6)*(1-mj(t,7.9,8.5));x=mix(x,bx,f);y=mix(y,BORD+PASH,f)+.05*sin(f*PI);z=mix(z,bz,f)}   // vänster hand drar undan påsen
   const m=tag*(1-bak);x=mix(x,GX[i]+.05,m);y=mix(y,Gy+.05,m);z=mix(z,Gz+.1,m);y+=.05*sin(bak*PI);if(tag>0&&tag<1)z+=.16*sin(tag*PI)   // handen går runt bordskanten
   if(k===1){const u=lyfter(t);if(u>0){const p=munPlats(D);x=mix(x,p.x-.012,u);y=mix(y,p.y-.045,u);z=mix(z,p.z-.02,u)}}
   H[i]=hand(D,k,x,y,z)}
  if(t<5.6)S.pase.position.set(H[1].x,H[1].y-PASH,H[1].z);else S.pase.position.set(bx,BORD,bz);if(t<nara*3.5)S.pase.position.set(px,py,pz);S.pase.rotation.y=vr
  nick();roka(t,D,H[0])
  // du och kompisen: tittar ut, lyssnar, tar pistolerna, tittar på varandra
  // händerna möter pistolerna, håller i kolven medan Digge släpper och lyfter upp dem. Pistolen följer alltid handen som håller i den
  const ta=mj(t,20.3,21.2),upp=mj(t,23.7,25),mot=mj(t,26.5,27.5)*(1-mj(t,30.2,30.9)),oro=t>12.2,tag2=t>=21.9
  ;[[S.jag,0,1],[S.kompis,1,-1]].forEach(([r,i,s])=>{const f=i?.7:0,q=S.vapen[i],hx=r.bas[0]
   sitt(r,.02+.36*ta*(1-upp*.8),gung+.004*sin(t*(oro?2.9:1.6)+f),.13*ta*(1-upp*.7));orolig(r,t>20?1:t>14.5?.6:0)
   const sv=mj(t,28.4,28.7)*(1-mj(t,28.9,29.3)),lx=mix(GX[i]-.034,hx-.05,upp),ly=mix(BORD+.068,BORD+.15,upp),lz=mix(-.135,-.36,upp)
   let x=mix(hx-.13,lx,ta),y=mix(BORD+.066,ly,ta)+.05*sin(ta*PI),z=mix(-.36,lz,ta);const h=hand(r,-1,x,y,z)
   hand(r,1,mix(hx+.13+.02*sin(t*1.1+f),h.x+.085,upp),mix(BORD+.066,h.y-.035,upp),mix(-.36,h.z+.02,upp))
   q.rotation.set(.1*upp,(i?-.12:.12)*upp,-PI/2*(1-upp),'YXZ')
   if(tag2){a_.set(0,mix(-.034,-.055,upp),0).applyEuler(q.rotation);q.position.set(h.x-a_.x,h.y-a_.y-.05*(1-upp),h.z-a_.z)}else q.position.set(H[i].x-.05,H[i].y-.05,H[i].z-.1)
   const ut=i?0:(1-mj(t,3,3.9))*-.95,pases=mj(t,4.2,4.8)*(1-mj(t,7,7.6)),vap=mj(t,18.6,19.2)*(1-mot)
   huvud(r,.03+.2*pases+.3*vap+.06*sv-(i?0:.0),ut+(i?-.16:.1)*(1-mot)*mj(t,3.4,4.2)+s*mot*(i?1.05:1.05),(i?-1:1)*.05*mot)
   r.munnen.visible=false})
 }else{const s=t-31;S.tagG.position.z=26-s*FART*mix(.92,1.25,s/7.6)}
 const n=KLIPP.findIndex(k=>t<k[0]),K=KLIPP[n<0?KLIPP.length-1:n],s0=n>0?KLIPP[n-1][0]:0,u=min(1,(t-s0)/(K[0]-s0)),k=u*u*(3-2*u)*.6+u*.4
 cam.position.set(SX+mix(K[1][0],K[2][0],k)+sida*(ute?0:1),Y+mix(K[1][1],K[2][1],k)+gung*(ute?0:.7),SZ+mix(K[1][2],K[2][2],k));cam.up.set(0,1,0)
 if(ute)cam.lookAt(SX,Y+2.1,SZ+max(-330,min(20,S.tagG.position.z+18)));else cam.lookAt(SX+mix(K[3][0],K[4][0],k),Y+mix(K[3][1],K[4][1],k),SZ+mix(K[3][2],K[4][2],k))
 cam.fov=K[5];cam.near=.05;cam.updateProjectionMatrix();cam.updateMatrixWorld()}

// ---------------------------------------------------------------- texten, ljudet och styrningen
function rutan(){if(ui)return;const s=document.createElement('style');s.textContent=`#tagfilm{position:fixed;inset:0;z-index:38;pointer-events:none;font-family:Arial,sans-serif;color:#fff}#tagfilm[hidden]{display:none}#tagfilm .b{position:absolute;left:0;right:0;height:10vh;background:#000}#tagfilm .u{top:0}#tagfilm .n{bottom:0}
#tagfilm p{position:absolute;left:8%;right:8%;bottom:12vh;margin:0;text-align:center;font-size:clamp(18px,2.1vw,30px);line-height:1.3;text-shadow:0 2px 6px #000,0 0 2px #000}#tagfilm p b{color:#ffd23f}#tagfilm button{position:absolute;right:24px;bottom:2.6vh;pointer-events:auto;border:1px solid #fff6;border-radius:8px;background:#0008;color:#fff;font:600 14px Arial;padding:8px 14px;cursor:pointer}
#tagfilm i{position:absolute;inset:0;background:#000;opacity:0}body.tagfilm #hud,body.tagfilm #tools,body.tagfilm #kvp,body.tagfilm #nyruta{visibility:hidden!important}`;document.head.append(s)
 ui=document.createElement('div');ui.id='tagfilm';ui.hidden=true;ui.innerHTML='<i></i><div class="b u"></div><div class="b n"></div><p></p><button>Hoppa över (mellanslag)</button>';document.body.append(ui);ui.querySelector('button').onclick=()=>slut()
 addEventListener('keydown',e=>{if(!pa)return;if(e.code==='Space'&&!e.repeat&&nu()>1)slut();if(e.code!=='F11'&&e.code!=='F12'){e.preventDefault();e.stopImmediatePropagation()}},true)}
const nu=()=>last??(performance.now()-t0)/1000
function mullra(on){const L=globalThis.KVljud?.();if(!on){if(ljud){const g=ljud.g,a=ljud.a;g.gain.setTargetAtTime(0,a.currentTime,.25);const o=ljud.o;setTimeout(()=>{try{o.stop()}catch{}},1500);ljud=null}return}
 if(ljud||!L?.ac||!L.out)return;const a=L.ac,b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),q=b.getChannelData(0);let y=0;for(let i=0;i<q.length;i++){y+=((Math.random()*2-1)-y)*.05;const s=(i/a.sampleRate)%1;q[i]=y*(1+1.6*(Math.exp(-s*24)+Math.exp(-max(0,s-.16)*24)*(s>.16)))}
 const o=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();o.buffer=b;o.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=0;g.gain.setTargetAtTime(.5,a.currentTime,.4);o.connect(f).connect(g).connect(L.out);o.start();ljud={a,o,g,f}}
function skrap(l,v,fr){const L=globalThis.KVljud?.();if(!L?.ac||!L.out)return;const a=L.ac,n=a.sampleRate*l|0,b=a.createBuffer(1,n,a.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*sin(i/n*PI);const o=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();o.buffer=b;f.type='bandpass';f.frequency.value=fr;g.gain.value=v;o.connect(f).connect(g).connect(L.out);o.start()}
const SMALL=[[4.85,.12,.35,500],[19.2,.12,.3,1700],[19.6,1.5,.12,1500],[23.7,.1,.3,2600],[24.4,.12,.25,1900]]
function slut(){if(!pa)return;pa=false;last=null;mullra(false);document.body.classList.remove('tagfilm');ui.hidden=true;if(S)S.g.visible=false;const k=klar;klar=null;k?.()}
export const TAGFILM=globalThis.KVTAGFILM={LANGD,get pa(){return pa},
 start(a,fardig){A=a;rutan();if(!S)bygg();else S.jag.dress(A.P.style||globalThis.KVOUTFIT);S.g.visible=true;klar=fardig;last=null;t0=performance.now();smallt=0;pa=true;document.body.classList.add('tagfilm');ui.hidden=false;ui.querySelector('i').style.opacity=1;mullra(true)},
 forbered(a){A=a;if(!S&&globalThis.KVrider&&a.scene()){bygg();S.g.visible=false}},   // redan när uppdraget börjar, så att inget hackar när man kliver på
 vid(t){last=t},slut,
 // körs sist i bildrutan (world.js), så att kameran vinner över allt annat
 kamera(cam){if(!pa||!S)return false;const t=nu();if(t>=LANGD&&last==null){slut();return false}
  if(globalThis.KVgubbe?.g)KVgubbe.g.visible=false;stall(t,cam)
  while(smallt<SMALL.length&&t>=SMALL[smallt][0]){const [,l,v,f]=SMALL[smallt++];if(last==null)skrap(l,v,f)}if(ljud)ljud.f.frequency.value=t>31?900:420
  const r=REPLIK.find(q=>t>=q[0]&&t<q[1]),p=ui.querySelector('p'),h=r?'<b>'+r[2]+':</b> '+r[3]:'';if(p.dataset.h!==h){p.dataset.h=h;p.innerHTML=h}
  ui.querySelector('i').style.opacity=max(1-mj(t,.1,.7),mj(t,LANGD-.9,LANGD-.2));return true}}
