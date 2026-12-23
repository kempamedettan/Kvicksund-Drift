// Kevin 0.195: bilskroten i hallen vid Heidelberg i södra Kvicksund. Man kör in med ett fordon på Mälaren XL:s flak, eller i själva
// fordonet, och trycker E. Kranen lyfter det till pressen och det blir en kub. Portarna fälls upp när någon kommer nära.
//
// Allt är synkat: portarna räknas ut från allas lägen. Skrotningen ligger i sk i myState (world.js):
// [sort, nr, färg, f, r, a, höjd, start], där start är rummets klocka. Alla räknar ut kranen och pressen från samma start.
// bygg(D,K) körs i platser.js, init, tick, label och use i game.js. Måtten är husets: f längs hallen (+ = framsidan), r tvärs över.
const {cos,sin,hypot,PI,min,max,abs,round}=Math
const HUS=[502.2,303],PORTAR=[0,1,2,3,4].map(i=>-15+i*7.25),BRED=5.5,HOJD=5.65,LAM=10
const BADD=-20,GOLV=.6,LADA=[-20,15.4],HEM=[-10,0],TOPP=8.55   // pressbädden, dess höjd, containern för kuberna, kranens plats, kranbanan
const TID=15.5,KROSS=9
const G={x:0,z:0,a:0,y:0,w:0,d:0},portar=PORTAR.map(()=>({o:0}))
const ut=(f,r)=>[G.x+cos(G.a)*f-sin(G.a)*r,G.z+sin(G.a)*f+cos(G.a)*r]
const lok=(x,z)=>{const u=x-G.x,v=z-G.z;return [u*cos(G.a)+v*sin(G.a),v*cos(G.a)-u*sin(G.a)]}
const mjuk=(t,a,b)=>{const k=max(0,min(1,(t-a)/(b-a)));return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k

export function bygg(D,{site,zon,heightAt}){
 const h=D.houses.find(o=>o[5]===42&&hypot(o[0]-HUS[0],o[1]-HUS[1])<3);if(!h)return
 const [x,z,w,d,a]=h;h.open=h.skrot=true   // väggarna ritas i world.js (o.skrot)
 Object.assign(G,{x,z,a,y:heightAt(D,x,z),w,d})
 const F=w/2,R=d/2,Q=site(x,z,a,G.y,D),{b,cyl,solid,light,sign,glow,ground,quad}=Q
 const STAL=0x6b747b,MORK=0x2a2f34,GUL=0xf0b429,ROST=0x8a4b2a,RAD=0xb5352b
 // väggarna man krockar med: sidorna, baksidan och pelarna mellan portarna
 for(const s of [-1,1])D.fixtures.push([...ut(0,s*(R-.15)),w,.4,a,9])
 D.fixtures.push([...ut(-F+.15,0),.4,d,a,9])
 for(const [u,v] of skrotPelare(d))D.fixtures.push([...ut(F-.1,(u+v)/2),.5,v-u,a,9])

 zon(x,z,240,()=>{
  // golvet följer marken
  const N=60,M=36,H=(f,r)=>max(ground(f,r),ground(f+.8,r),ground(f-.8,r),ground(f,r+.8),ground(f,r-.8))+.075
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const f0=-F+i*w/N,f1=f0+w/N,r0=-R+j*d/M,r1=r0+d/M;quad([[f0,r1,H(f0,r1)],[f1,r1,H(f1,r1)],[f1,r0,H(f1,r0)],[f0,r0,H(f0,r0)]],((i/3|0)+(j/3|0))%2?0x84888a:0x7c8082)}
  for(const r of [-18.4,...PORTAR.slice(1).map(r=>r-3.62),17.6])for(let i=0;i<5;i++)b(F-3-i*4,r,H(F-3-i*4,r)+.01,2.6,.02,.16,GUL)
  // innertak med balkar och lysrör
  b(0,0,9.25,w-.4,.12,d-.4,0x4c5358)
  for(let i=0;i<7;i++){const f=-F+4+i*8.7;b(f,0,9.02,.3,.34,d-.5,STAL);if(i<6)for(const r of [-13,-4.4,4.4,13])glow(f+4,r,9.15,4,.06,.22,0xf6fbff)}
  // kranbanan längs hallen
  for(const s of [-1,1])b(0,s*(R-.75),8.72,w-.8,.3,.36,GUL)
  // pressen: bädden, två balkar och fyra pelare
  b(BADD,0,GOLV/2,5.4,GOLV,21,MORK);b(BADD,0,GOLV+.01,4.9,.03,20.4,STAL)
  for(const s of [-1,1]){b(BADD+s*2.75,0,.42,.16,.84,21,GUL);for(let i=0;i<14;i++)b(BADD+s*2.84,-9.8+i*1.5,.42,.03,.8,.5,0x17191b,.6)
   for(const k of [-1,1])b(BADD+s*2.1,k*10.9,3.7,.7,7.4,.7,GUL);b(BADD,s*10.9,7.55,5.2,.7,.9,GUL)}
  solid(BADD,0,5.7,22.6)
  // containern dit kuberna går, och kuber på golvet bredvid
  const [cf,cr]=LADA;for(const s of [-1,1]){b(cf+s*2.6,cr,1.35,.14,2.7,4.6,0x2c5b8a);b(cf,cr+s*2.3,1.35,5.3,2.7,.14,0x2c5b8a)}b(cf,cr,.1,5.2,.2,4.6,0x24303a);solid(cf,cr,5.5,4.8)
  const kub=(f,r,h,c,v=0)=>{b(f,r,h,1.5,1,1.5,c,0,0,v);b(f,r,h+.22,1.53,.1,1.52,STAL,0,0,v);b(f,r,h-.2,1.52,.13,1.54,MORK,0,0,v)}
  const LACK=[0xb5352b,0x2c5b8a,0xd8dcdc,0x3b6b45,0xc79a2e,0x5a5f66,0x8a4b2a]
  for(let i=0;i<4;i++)for(let k=0;k<3-(i>2);k++)for(let j=0;j<2;j++)kub(-11.5+i*1.75,17.6-j*1.7,.55+k*1.02,LACK[(i*3+k*2+j)%7],(i+k)%3*.05)
  solid(-8.9,16.75,7.2,3.6)
  // skrothögen till vänster: plåtar, däck, fälgar och motorer
  for(let i=0;i<46;i++){const u=(i*37%100)/100,v=(i*61%100)/100,k=1-hypot(u-.5,v-.5)*1.2;b(-24+u*12,-17.2+v*4.6,.25+max(0,k)*((i*13%10)/10)*2.6,.5+(i%5)*.35,.09+(i%3)*.12,.4+(i%4)*.3,[ROST,STAL,RAD,MORK,0x9aa1a5,0x3f5f7a][i%6],(i%7-3)*.17,(i%5-2)*.2,i)}
  solid(-18,-15.3,12.4,5.4)
  for(let i=0;i<5;i++)for(let j=0;j<5-(i%2);j++)cyl(-9.6+i*.92,-18.1,.16+j*.27,.36,.25,0x1a1c1e)
  solid(-7.8,-18.1,4.8,1)
  // kontoret i hörnet: disk
  b(21.5,-18.3,.55,3.4,1.1,.7,0x3c454c);b(21.5,-18.3,1.13,3.6,.07,.85,0xa9794a);b(20.7,-18.3,1.35,.5,.36,.3,MORK);solid(21.5,-18.3,3.6,.9)
  sign('KÖR IN OCH TRYCK E',BADD+2.63,0,7.55,8,.62,1,'#f0b429','#15181b')
 })
 sign('KVICKSUNDS BILSKROT',F+.12,0,7.55,17,1.75,1,'#15181b','#f0b429')
 for(const [f,r] of [[18,-9],[18,9],[2,-9],[2,9],[-14,0]])light(f,r,7.5,0xf4f8ff,1.6)
 globalThis.KVSKROT.plats={x:ut(F+6,-.5)[0],z:ut(F+6,-.5)[1]}
}
// pelarna mellan portarna: [från,till] tvärs över hallen
export function skrotPelare(d){const l=[],R=d/2;let fran=-R;for(const r of PORTAR){l.push([fran,r-BRED/2]);fran=r+BRED/2}l.push([fran,R]);return l}
export const SKROTHOJD=HOJD

// ---------------------------------------------------------------- vem skrotar vad
let A=null,min_=null,klar=true
const nu=()=>round(globalThis.KVM?.now?.()??Date.now())
const alla=()=>[min_,...(globalThis.KVM?.spelare||[]).map(o=>o.sk)].filter(s=>s&&nu()-s[7]>-500&&nu()-s[7]<TID*1000)
const pagar=()=>alla().sort((p,q)=>p[7]-q[7])[0]||null
const KVSKROT=globalThis.KVSKROT={plats:null,
 net:()=>min_||0,
 tvatta(v){return Array.isArray(v)&&v.length===8&&v.every((q,i)=>i===2||Number.isFinite(+q))&&(+v[0]===1||+v[0]===2)?
  [+v[0],round(max(0,min(+v[0]===1?1e4:40,+v[1]))),/^#[0-9a-f]{6}$/i.test(v[2])?v[2]:'#ed3925',max(-31,min(40,+v[3])),max(-20,min(20,+v[4])),max(-1e3,min(1e3,+v[5])),max(0,min(3,+v[6])),max(0,min(1e14,+v[7]))]:0},
 inne(x,z,kant=0){if(!G.w)return null;const [f,r]=lok(x,z);return abs(f)<G.w/2-kant&&abs(r)<G.d/2-kant?[f,r]:null},
 // en stängd port stoppar
 stopp(x,z){if(!G.w||abs(x-G.x)>45||abs(z-G.z)>45)return false;const [f,r]=lok(x,z);return abs(f-G.w/2+.1)<.3&&portar.some((p,i)=>p.o<.6&&abs(r-PORTAR[i])<BRED/2+.05)},
 // bilkameran stannar i hallen när bilen är inne, och ser ut eller in under den öppna porten i stället för genom väggen
 kamera(p,x,z,h){
  if(!G.w||abs(p.x-G.x)>50||abs(p.z-G.z)>50)return
  const inne=KVSKROT.inne(x,z),F=G.w/2;let [f,r]=lok(p.x,p.z);if(!inne&&(abs(r)>G.d/2||f<F-24||f>F+1))return
  if(inne&&f<F+.3){f=max(-F+.7,min(F-.7,f));r=max(-G.d/2+.7,min(G.d/2-.7,r));[p.x,p.z]=ut(f,r)}
  if(f<F+1)p.y=min(p.y,G.y+(f>F-7?5.3:8.3))},
 get lage(){const s=pagar();return {portar:portar.map(p=>+p.o.toFixed(2)),t:s?(nu()-s[7])/1000:null,sak:s}}}
// det som går att skrota just nu: b = [sort,nr,färg] som på flaket, q = var det står
function mal(){
 const P=A.P;if(P.park||P.craft||P.passenger||P.bus||P.jet||P.doorSeq||P.airTime||P.flak||P.golf||hypot(P.vx,P.vz)>1.1||!KVSKROT.inne(P.x,P.z,1))return null
 if(P.model===5&&!P.loan)return P.last?{b:P.last,flak:true}:null
 return P.loan?.ride?{b:[2,globalThis.PL.rides.indexOf(P.loan.ride),'#ed3925']}:P.loan?{b:[1,P.loan.id,'#ed3925']}:{b:[0,P.model,'']}
}
export const SKROT={
 init(a){A=a;hem=globalThis.PL.rides.map(v=>[v.x,v.z,v.a])},
 label(){const m=G.w&&A?mal():null;return m?'Skrota '+A.namn(m.b):''},
 use(label){
  if(!label.startsWith('Skrota '))return false
  const m=mal(),P=A.P;if(!m)return true
  if(!m.b[0]){A.notify('Personliga bilar går inte att skrota');return true}
  if(!A.far(m.b)){A.notify('Det här fordonet tar skroten inte emot');return true}
  if(min_||pagar()){A.notify('Pressen är upptagen, vänta lite');return true}
  const d=m.flak?A.flak():0,[f,r]=lok(P.x-cos(P.a)*d,P.z-sin(P.a)*d)
  min_=[m.b[0],m.b[1],m.b[2]||'#ed3925',...[f,r,P.a-G.a,m.flak?1.3:0].map(v=>round(v*1000)/1000),nu()];klar=false
  if(m.b[0]===2){const i=m.b[1];A.bort(m.flak);const v=globalThis.PL.rides[i],h=hem[i]   // fordonet kommer tillbaka där det brukar stå
   if(v)Object.assign(v,{x:h[0],z:h[1],a:h[2],flak:false,ts:nu(),mine:true,remote:null,owner:null})}
  else A.bort(m.flak)
  A.notify(A.namn(m.b)+' skrotas!');return true
 },
 tick(P,dt){
  if(!G.w||!globalThis.KVscene)return
  if(min_){const t=(nu()-min_[7])/1000
   if(!klar&&t>KROSS){klar=true;A.notify('Skrotad!')}
   if(t>TID+1)min_=null}
  const d=hypot(P.x-G.x,P.z-G.z);if(d>260){if(grupp)grupp.visible=false;slapp();return}
  if(!grupp)maskin();grupp.visible=true
  // portarna: en bil med släp håller porten öppen tills släpet är inne, och den öppnar i god tid för den som är på väg ut
  const F=G.w/2,folk=[{x:P.x,z:P.z,vx:P.vx,vz:P.vz,foot:!!P.park},...(globalThis.KVM?.spelare||[])].map(o=>[...lok(o.x,o.z),o.foot,(o.vx||0)*cos(G.a)+(o.vz||0)*sin(G.a)])
  const bilar=[...(globalThis.KVCARS||[]),...(globalThis.KVM?.leftRemote||[])].filter(e=>abs(e.x-G.x)<50&&abs(e.z-G.z)<50).map(e=>lok(e.x,e.z))
  portar.forEach((p,i)=>{const r0=PORTAR[i],upp=folk.some(([f,r,fot,v])=>abs(r-r0)<(fot?3.2:4.4)&&f>F-(fot?5:v>1?40:20)&&f<F+(fot?5:22))||bilar.some(([f,r])=>abs(r-r0)<3.4&&abs(f-F)<5)
   p.o=max(0,min(1,p.o+(upp?dt/1.1:-dt/2)))
   const o=p.o*p.o*(3-2*p.o)*(HOJD+.1);if(p.sist===o)return;p.sist=o
   p.blad.forEach((m,k)=>{const h=HOJD/LAM,s=(k+.5)*h+o,ov=s-HOJD;m.position.y=ov<=0?s:HOJD+.12;m.position.x=F-.32-(ov<=0?0:ov);m.rotation.z=ov<=0?0:PI/2})})
  if(d<130)rita(P);else slapp()
 }}

// ---------------------------------------------------------------- maskinen
let T=null,hem=[],grupp=null,K=null,sak=null,sakNyckel='',lat=-1
function maskin(){
 T=A.T;grupp=new T.Group();grupp.position.set(G.x,G.y,G.z);grupp.rotation.y=-G.a;globalThis.KVscene.add(grupp)
 const lada=new T.BoxGeometry(1,1,1),rund=new T.CylinderGeometry(.5,.5,1,18),mt=c=>new T.MeshLambertMaterial({color:c})
 const VIT=mt(0xd9d8cf),BLA=mt(0x3f626b),GUL=mt(0xf0b429),MORK=mt(0x2a2f34),STAL=mt(0x7d868c),ROD=mt(0xb5352b)
 const del=(g,geo,mat,x,y,z,w,h,d)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;g.add(o);return o}
 portar.forEach((p,i)=>{p.blad=[];for(let k=0;k<LAM;k++){const m=new T.Group(),h=HOJD/LAM;del(m,lada,k===5?BLA:VIT,0,0,0,.08,h-.025,BRED);del(m,lada,MORK,0,-h/2+.015,0,.06,.03,BRED-.06)
  if(!k)del(m,lada,GUL,0,-h/2+.05,0,.11,.1,BRED);m.position.z=PORTAR[i];grupp.add(m);p.blad.push(m)}})
 const bro=new T.Group();for(const s of [-.7,.7])del(bro,lada,GUL,s,TOPP-.2,0,.3,.5,G.d-1.3)
 const vagn=new T.Group();del(vagn,lada,MORK,0,TOPP-.45,0,2,.45,1.1);del(vagn,lada,ROD,.5,TOPP-.1,0,.6,.4,.7)
 const magnet=new T.Group();del(magnet,rund,ROD,0,.24,0,1.9,.3,1.9);del(magnet,rund,MORK,0,.05,0,2.05,.12,2.05);del(magnet,lada,STAL,0,.5,0,.4,.3,.4)
 const vajer=[-.3,.3].map(s=>del(vagn,rund,MORK,s,0,0,.06,1,.06))
 const press=new T.Group();del(press,lada,MORK,0,.3,0,4.6,.6,19.6);for(const r of [-6.5,0,6.5]){const c=del(press,rund,STAL,0,2.9,r,.7,4.6,.7);c.castShadow=false}del(press,lada,GUL,2.32,.3,0,.03,.5,19.4)
 const sidor=[-1,1].map(()=>{const g=new T.Group();del(g,lada,ROD,0,.7,0,3.4,1.4,.5);grupp.add(g);return g})
 const kub=new T.Group(),lack=mt(0xffffff);del(kub,lada,lack,0,.5,0,1.6,1,1.6);del(kub,lada,STAL,0,.72,0,1.63,.1,1.62);del(kub,lada,MORK,0,.3,0,1.62,.13,1.64);del(kub,lada,STAL,.3,.5,0,.2,1.02,1.64)
 const gnistor=new T.InstancedMesh(lada,new T.MeshBasicMaterial({color:0xffc04a}),36);gnistor.frustumCulled=false
 // balken pressen hänger i
 del(grupp,lada,GUL,BADD,7.55,0,1.2,.6,21);grupp.add(bro,vagn,magnet,press,kub,gnistor)
 K={bro,vagn,magnet,vajer,press,sidor,kub,lack,gnistor,o:new T.Object3D()}
}
function slapp(){if(sak){sak.g.parent?.remove(sak.g);sak=null}sakNyckel=''}
// en egen modell av fordonet, i en ram med mitten i fordonets mitt, så att den går att lyfta och trycka ihop
function hamta(s){
 const n=s.join();if(sakNyckel===n)return;slapp();sakNyckel=n
 const L=globalThis.KVlastModell?.([s[0],s[1],s[2],'','']);if(!L)return
 const g=new T.Group(),i=new T.Group();L.g.parent?.remove(L.g);L.g.visible=true;L.g.position.set(0,0,0);L.g.rotation.set(0,L.y||0,0);i.add(L.g);g.add(i);g.updateMatrixWorld(true)
 const B=new T.Box3(),q=new T.Box3();L.g.traverseVisible(o=>{if(!o.isMesh||!o.geometry?.attributes.position||o.material?.transparent&&o.material.opacity<.05)return;o.geometry.boundingBox||o.geometry.computeBoundingBox();q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(!q.isEmpty())B.union(q)})
 const c=B.getCenter(new T.Vector3());i.position.set(-c.x,0,-c.z);grupp.add(g)
 let farg=[0xb5352b,0x2c5b8a,0xd8dcdc,0x3b6b45,0xc79a2e,0x5a5f66][s[1]%6],stor=0
 L.g.traverseVisible(o=>{const m=o.material;if(o.isMesh&&m?.color&&!m.vertexColors&&!m.transparent&&!m.map){const k=o.geometry.boundingSphere?.radius||0;if(k>stor&&m.color.getHSL({}).s>.25){stor=k;farg=m.color.getHex()}}})
 sak={g,cx:c.x,cz:c.z,W:min(3.4,B.max.x-B.min.x),H:min(4.4,max(.6,B.max.y)),L:min(19,B.max.z-B.min.z),farg,k:B.max.z-B.min.z>9?1.7:B.max.z-B.min.z<2.6?.55:1}
}
function magnetTill(f,r,y){K.bro.position.x=K.vagn.position.x=K.magnet.position.x=f;K.vagn.position.z=K.magnet.position.z=r;K.magnet.position.y=y
 for(const v of K.vajer){v.position.y=(TOPP-.6+y+.6)/2;v.scale.y=max(.05,TOPP-.6-y-.6)}}
function rita(P){
 const s=pagar(),t=s?(nu()-s[7])/1000:-1;K.kub.visible=K.gnistor.visible=false
 if(s)hamta(s);else slapp()
 let pressY=5.2,ram=9.6
 if(!s||!sak){magnetTill(...HEM,6.4)}
 else{
  // var fordonets mitt stod från början. Fordonets längd ligger längs z i modellen med fronten mot -z
  const a0=s[5],yaw0=-a0-PI/2,y0=s[6],f0=s[3]+cos(yaw0)*sak.cx+sin(yaw0)*sak.cz,r0=s[4]-sin(yaw0)*sak.cx+cos(yaw0)*sak.cz
  const yaw1=round(yaw0/PI)*PI,lyft=max(1.3,min(3.6,TOPP-1.4-sak.H)),gor=mjuk(t,3.6,6)   // på bädden ligger det tvärs över hallen
  const bort=mjuk(t,2.3,3.6),ner=mjuk(t,6,7),f=mix(f0,BADD,gor),r=mix(r0,0,gor),y=mix(mix(y0,lyft,bort),GOLV,ner)
  const platt=mjuk(t,8.2,9),ihop=mjuk(t,9.1,10.1),k=sak.k,kh=1.02*k
  const hy=mix(sak.H,kh,platt)
  sak.g.position.set(f,y,r);sak.g.rotation.y=mix(yaw0,yaw1,gor);sak.g.scale.set(mix(1,1.6*k/sak.W,ihop),hy/sak.H,mix(1,1.6*k/sak.L,ihop));sak.g.visible=t<10.1
  // magneten: till fordonet, med det till bädden, undan medan pressen går, och sedan med kuben till containern
  const lada=mjuk(t,12.2,14)
  if(t<7.2){const dit=mjuk(t,0,1.5),ner1=mjuk(t,1.4,2.2);magnetTill(t<2.2?mix(HEM[0],f0,dit):f,t<2.2?mix(HEM[1],r0,dit):r,t<2.2?mix(6.4,y0+sak.H,ner1):y+sak.H)}
  else if(t<10.8){const u=mjuk(t,7.2,8);magnetTill(mix(BADD,HEM[0],u),0,min(6.4,mix(GOLV+sak.H,6.4,min(1,u*2))))}
  else{const till=mjuk(t,10.8,11.5),n=mjuk(t,11.4,12),upp=mjuk(t,12,12.8),slap=mjuk(t,14.1,14.6),hem=mjuk(t,14.6,15.5)
   const ky=mix(GOLV,4,upp),mf=mix(BADD,LADA[0],lada),mr=mix(0,LADA[1],lada)
   magnetTill(t<12?mix(HEM[0],BADD,till):mix(mf,HEM[0],hem),t<12?0:mix(mr,HEM[1],hem),t<12?mix(6.4,GOLV+kh,n):mix(ky+kh,6.4,hem))
   K.kub.position.set(mf,t>14.1?max(.2,ky-11*(t-14.1)**2):ky,mr)}
  if(t>=10.1){K.kub.visible=true;K.kub.scale.setScalar(k);K.lack.color.setHex(sak.farg);if(t<10.8)K.kub.position.set(BADD,GOLV,0)}
  const pn=mjuk(t,7.6,8.25),pu=mjuk(t,10.1,10.8);pressY=mix(mix(5.2,GOLV+hy,max(pn,platt)),5.2,pu);ram=mix(mix(9.6,.85*k+.25,ihop),9.6,pu)
  // gnistor när plåten viker sig, samma för alla
  if(t>8.2&&t<10.2){K.gnistor.visible=true;const l=sak.L*mix(1,.2,ihop);for(let i=0;i<36;i++){const fas=(t*1.7+i*.137)%1,v=i*2.4,n=(i*53%36)/36-.5,o=K.o
    o.position.set(BADD+(i%2?1:-1)*(1+fas*2.4),GOLV+.5+fas*2.2-fas*fas*3.4,n*l+sin(v)*fas);o.scale.setScalar(.09*(1-fas)+.001);o.rotation.set(v,v,0);o.updateMatrix();K.gnistor.setMatrixAt(i,o.matrix)}K.gnistor.instanceMatrix.needsUpdate=true}
  // ljuden: magneten hugger, pressen krossar, kuben dunsar i containern
  for(const [vid,f_,tid,v] of [[2.2,900,.18,.5],[7.6,140,1.2,.35],[8.25,620,1.5,1],[9.1,380,1.1,.9],[14.45,260,.5,.9]])if(lat<vid&&t>=vid&&t<vid+.5)ljud(P,f_,tid,v)
 }
 lat=t
 K.press.position.set(BADD,pressY,0);K.sidor[0].position.set(BADD,GOLV,-ram);K.sidor[1].position.set(BADD,GOLV,ram)
}
let brus=null
function ljud(P,hz,tid,v){
 const S=A.ljud();if(!S?.ac||!S.out)return
 const [f,r]=ut(BADD,0),ac=S.ac,n=ac.currentTime,styrka=v*.7*max(0,1-hypot(P.x-f,P.z-r)/75)**2;if(styrka<.004)return
 if(!brus){brus=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=brus.getChannelData(0);let k=1;for(let i=0;i<d.length;i++){if(i%900===0)k=.25+Math.random()*1.1;d[i]=(Math.random()*2-1)*k}}   // hackigt brus = plåt som viker sig
 const b=ac.createBufferSource(),flt=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),og=ac.createGain()
 b.buffer=brus;flt.type='bandpass';flt.frequency.setValueAtTime(hz*1.6,n);flt.frequency.exponentialRampToValueAtTime(hz*.6,n+tid);flt.Q.value=.8
 g.gain.setValueAtTime(styrka,n);g.gain.exponentialRampToValueAtTime(.001,n+tid);b.connect(flt).connect(g).connect(S.out);b.start(n);b.stop(n+tid)
 o.frequency.setValueAtTime(70,n);o.frequency.exponentialRampToValueAtTime(34,n+.35);og.gain.setValueAtTime(styrka*.8,n);og.gain.exponentialRampToValueAtTime(.001,n+.4);o.connect(og).connect(S.out);o.start(n);o.stop(n+.42)
}
