// Andersson 1.41: polisbilen, en Volvo V70 i svensk polismålning (vit med blå och gulgröna fält). Nosen pekar mot −z som på
// trafikbilarna i world.js. Sidorna, huven och taket är målade på canvas. v70() svarar samma sak som commuter() i world.js.
import * as T from './three.js'

const VIT='#f4f6f7',BLA='#1c47c4',GUL='#d3ea1c',MORK='#15191f',GLAS='#17232d'
// profilen från sidan: [z,y]. Kåpan (under rutorna) och kupén (rutorna och taket).
const KAROSS=[[-2.3,.24],[-2.35,.5],[-2.27,.7],[-2.02,.79],[-.98,.95],[2.24,1.0],[2.33,.72],[2.3,.26]]
const KUPE=[[-1.02,.95],[-.2,1.42],[.5,1.47],[1.72,1.44],[2.2,1.0]]
const bredd=y=>y<=.95?.9-Math.max(0,.45-y)*.12:.86-(y-.95)*.4   // smalare uppåt
const Z0=-2.4,ZL=4.8,YH=1.5   // canvasen täcker z −2,4 till 2,4 och y 0 till 1,5

const tex=(w,h,rita)=>{const c=document.createElement('canvas');c.width=w;c.height=h;rita(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// sidan: nos anger om nosen är till höger (höger sida) eller vänster på bilden
function sida(nosHoger){
 return tex(2048,640,x=>{
  const X=z=>{const u=(z-Z0)/ZL;return (nosHoger?1-u:u)*2048},Y=y=>640-y/YH*640
  const yta=(p,f)=>{x.fillStyle=f;x.beginPath();p.forEach(([z,y],i)=>i?x.lineTo(X(z),Y(y)):x.moveTo(X(z),Y(y)));x.closePath();x.fill()}
  const linje=(p,f,b)=>{x.strokeStyle=f;x.lineWidth=b;x.lineJoin='round';x.beginPath();p.forEach(([z,y],i)=>i?x.lineTo(X(z),Y(y)):x.moveTo(X(z),Y(y)));x.stroke()}
  x.fillStyle=VIT;x.fillRect(0,0,2048,640)
  // nedre fälten: blått och gulgrönt om vartannat, bakskärmen blå över gulgrön
  for(const [a,b,f] of [[-.98,-.42,BLA],[-.42,-.02,GUL],[-.02,.36,GUL],[.36,.92,BLA]])yta([[a,.3],[b,.3],[b,.5],[a,.5]],f)
  yta([[1.0,.52],[1.0,.3],[1.05,.3],[1.05,.52]],BLA)
  yta([[1.0,.94],[1.55,.94],[1.55,.72],[1.72,.72],[1.72,.5],[1.02,.76]],GUL);yta([[1.72,.92],[2.24,.92],[2.27,.7],[1.72,.7]],BLA);yta([[1.72,.5],[2.4,.5],[2.4,.68],[1.72,.68]],GUL)
  yta([[-2.4,.62],[-1.85,.62],[-1.25,.86],[-1.0,.93],[-1.35,.92],[-2.1,.78],[-2.4,.74]],BLA);yta([[-2.4,.5],[-1.86,.5],[-1.86,.6],[-2.4,.6]],GUL);yta([[-2.4,.36],[-1.88,.36],[-1.88,.48],[-2.4,.48]],BLA)
  yta([[-2.4,.2],[2.4,.2],[2.4,.28],[-2.4,.28]],MORK)
  // rutorna med gulgröna ramar
  yta([[-1.02,.95],[-.2,1.42],[.5,1.5],[1.75,1.5],[2.24,1.0]],GUL)
  yta([[-.76,1.0],[-.14,1.36],[.1,1.375],[.1,1.0]],GLAS);yta([[.2,1.0],[.2,1.38],[.95,1.385],[1.0,1.02]],GLAS);yta([[1.1,1.03],[1.06,1.385],[1.68,1.365],[2.04,1.05]],GLAS)
  yta([[-.7,1.03],[-.4,1.2],[-.4,1.03]],'#2c4252');yta([[.25,1.03],[.25,1.16],[.6,1.03]],'#2c4252')
  // dörrspringor och handtag
  for(const p of [[[-.98,.93],[-1.0,.32]],[[.15,1.4],[.15,.3]],[[1.02,1.0],[.98,.72],[.86,.3]]])linje(p,'#8d959b',5)
  linje([[-1,.96],[2.24,1.0]],'#5b646b',6);for(const z of [-.06,.82])yta([[z-.1,.86],[z+.1,.86],[z+.1,.89],[z-.1,.89]],'#c4cace')
  // hjulhusen
  for(const z of [-1.42,1.34]){x.fillStyle='#0d0f12';x.beginPath();x.ellipse(X(z),Y(.33),.4/ZL*2048,.42/YH*640,0,0,7);x.fill()}
  // POLIS på framdörren, vapnet på bakdörren, bilens nummer på skärmen
  x.fillStyle=BLA;x.textAlign='center';x.textBaseline='middle';x.font='900 126px Arial Black,Arial';x.fillText('POLIS',X(-.46),Y(.69),385)
  x.font='bold 34px Arial';x.fillText('35-9110',X(-1.32),Y(.9),150)
  {const u=X(.5),v=Y(.7);x.fillStyle='#1d3f9a';x.beginPath();x.moveTo(u-34,v-34);x.lineTo(u+34,v-34);x.lineTo(u+34,v+8);x.quadraticCurveTo(u+28,v+44,u,v+54);x.quadraticCurveTo(u-28,v+44,u-34,v+8);x.fill();x.strokeStyle='#e0b73a';x.lineWidth=7;x.stroke()
   x.fillStyle='#e0b73a';x.fillRect(u-28,v-58,56,18);for(const q of [-22,0,22]){x.beginPath();x.arc(u+q,v-62,8,0,7);x.fill()}for(const [q,w] of [[-14,-14],[14,-14],[0,12]]){x.beginPath();x.arc(u+q,v+w,8,0,7);x.fill()}}
 })
}
let delat=null
function material(){
 if(delat)return delat
 const L=o=>new T.MeshLambertMaterial(o),D2=T.DoubleSide
 return delat={
  hoger:L({map:sida(true),side:D2}),vanster:L({map:sida(false),side:D2}),vit:L({color:VIT,side:D2}),glas:L({color:GLAS,side:D2}),mork:L({color:MORK}),svart:L({color:0x0e0f12}),
  bla:L({color:BLA,side:D2}),gul:L({color:GUL,side:D2}),falg:L({color:0xaeb4b9}),krom:L({color:0xc9ced2}),lampa:new T.MeshBasicMaterial({color:0xfff6dc}),
  // huven: POLIS läses framifrån. u går från vänster till höger på bilen, v från nosen till vindrutan
  huv:L({side:D2,map:tex(512,384,x=>{x.fillStyle=VIT;x.fillRect(0,0,512,384);x.fillStyle=BLA;for(const k of [0,1]){x.beginPath();x.moveTo(k*512,0);x.lineTo(k?492:20,0);x.lineTo(k?440:72,384);x.lineTo(k*512,384);x.fill()}
   x.translate(256,215);x.scale(-1,1);x.textAlign='center';x.textBaseline='middle';x.font='900 122px Arial Black,Arial';x.fillText('POLIS',0,0,340)})}),
  tak:L({side:D2,map:tex(512,768,x=>{x.translate(0,768);x.scale(1,-1);x.fillStyle=VIT;x.fillRect(0,0,512,768);x.fillStyle=GUL;x.fillRect(0,0,34,768);x.fillRect(478,0,34,768);x.fillRect(0,0,512,26)
   x.fillStyle='#22262b';x.textAlign='center';x.textBaseline='middle';x.font='900 150px Arial Black,Arial';x.fillText('519',256,170,330);x.fillText('110',256,580,330)})}),
  skylt:L({map:tex(256,64,x=>{x.fillStyle='#fffdf6';x.fillRect(0,0,256,64);x.fillStyle='#14181c';x.font='bold 50px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('UWU 294',128,35,230)})}),
  bak:L({side:D2,map:tex(512,256,x=>{x.translate(0,256);x.scale(1,-1);x.fillStyle=VIT;x.fillRect(0,0,512,256);x.fillStyle=BLA;x.font='900 96px Arial Black,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('POLIS',256,92,330);for(let i=0;i<6;i++){x.fillStyle=i%2?GUL:BLA;x.fillRect(i*86,178,86,78)}})})}
}
function skiva(p,s,mat){   // sidan: profilen som en yta, utflyttad efter bredden
 const g=new T.ShapeGeometry(new T.Shape(p.map(([z,y])=>new T.Vector2(z,y)))),q=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<q.count;i++){const z=q.getX(i),y=q.getY(i),u=(z-Z0)/ZL;q.setXYZ(i,s*bredd(y),y,z);uv.setXY(i,s>0?1-u:u,y/YH)}
 g.computeVertexNormals();return new T.Mesh(g,mat)
}
function band([z,y],[Z,Y],mat){   // ytan tvärs över bilen mellan två punkter på profilen
 const a=bredd(y),b=bredd(Y),g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-a,y,z,a,y,z,b,Y,Z,-b,Y,Z],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals()
 return new T.Mesh(g,mat)
}
const kub=new T.BoxGeometry(1,1,1),hjul=new T.CylinderGeometry(.33,.33,.22,18),falg=new T.CylinderGeometry(.21,.21,.23,10)
let sken=null
export function v70(){
 const M=material(),m=new T.Group(),lamps=[],bla=[]
 const b=(x,y,z,w,h,d,mat)=>{const p=new T.Mesh(kub,mat);p.position.set(x,y,z);p.scale.set(w,h,d);m.add(p);return p}
 for(const s of [1,-1]){m.add(skiva(KAROSS,s,s>0?M.hoger:M.vanster),skiva(KUPE,s,s>0?M.hoger:M.vanster))}
 const kar=[M.bla,M.vit,M.vit,M.huv,null,M.bak,M.vit];kar.forEach((q,i)=>q&&m.add(band(KAROSS[i],KAROSS[i+1],q)))
 m.add(band(KUPE[0],KUPE[1],M.glas),band(KUPE[1],KUPE[2],M.vit),band(KUPE[2],KUPE[3],M.tak),band(KUPE[3],KUPE[4],M.glas))
 b(0,.24,0,1.72,.12,4.5,M.svart)
 // fronten: mörk list, grill med det sneda strecket, lyktor och extraljus
 b(0,.5,-2.345,1.7,.07,.06,M.svart);b(0,.64,-2.3,.62,.17,.08,M.svart);{const p=b(0,.64,-2.345,.64,.022,.02,M.krom);p.rotation.z=.27}b(0,.64,-2.35,.09,.09,.02,M.krom)
 for(const s of [-1,1]){
  b(s*.62,.67,-2.27,.42,.15,.1,M.svart);b(s*.62,.67,-2.325,.32,.1,.02,M.lampa)
  const e=new T.Mesh(new T.CylinderGeometry(.085,.085,.07,14),M.krom);e.rotation.x=Math.PI/2;e.position.set(s*.27,.56,-2.41);m.add(e);b(s*.27,.56,-2.45,.1,.1,.01,M.lampa)
  b(s*1.0,1.02,-.72,.2,.13,.09,M.vit);b(s*.9,.99,-.72,.08,.05,.06,M.svart)   // backspeglar
  const l=b(s*.775,.95,2.235,.11,.46,.1,new T.MeshBasicMaterial({color:0xbc2018}));l.rotation.x=-.2;lamps.push(l)   // de höga baklyktorna
  b(s*.6,1.49,.75,.04,.045,1.9,M.krom)   // takreling
  for(const z of [-1.42,1.34]){for(const [g,q,x] of [[hjul,M.svart,.8],[falg,M.falg,.805]]){const w=new T.Mesh(g,q);w.rotation.z=Math.PI/2;w.position.set(s*x,.335,z);m.add(w)}}}
 const sk=(z,r,y)=>{const p=new T.Mesh(new T.PlaneGeometry(.5,.115),M.skylt);p.position.set(0,y,z);p.rotation.y=r;m.add(p)};sk(-2.39,Math.PI,.4);sk(2.36,0,.56);b(0,.42,2.33,1.7,.08,.06,M.svart)
 // ljusrampen
 b(0,1.52,.25,1.16,.05,.3,M.svart);b(0,1.6,.25,.2,.1,.24,M.krom);b(0,1.548,.25,1.14,.02,.31,M.gul)
 for(const s of [-1,1])for(const k of [0,1]){const p=b(s*(.23+k*.24),1.61,.25,.225,.13,.27,new T.MeshBasicMaterial({color:0x173a9e}));p.sida=s;bla.push(p)}
 sken||=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(190,215,255,1)');g.addColorStop(.25,'rgba(50,100,255,.65)');g.addColorStop(1,'rgba(20,50,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()
 const glod=[-1,1].map(s=>{const p=new T.Sprite(new T.SpriteMaterial({map:sken,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));p.position.set(s*.36,1.68,.25);p.scale.setScalar(2.4);p.visible=false;p.raycast=()=>{};m.add(p);return p})
 m.traverse(o=>{if(o.isMesh)o.castShadow=true})
 m.userData.v70={bla,glod,pa:false}
 const hinge=new T.Group(),lining=new T.Mesh(kub,M.svart);hinge.visible=false;return {m,lamps,hinge,lining}
}
// blåljusen: dubbelblink, vänster och höger om vartannat. Tiden är gemensam, så det blinkar lika för alla.
export function blink(m,pa,ms=Date.now()){
 const V=m?.userData.v70;if(!V||!pa&&!V.pa)return;V.pa=!!pa
 const t=ms%560,h=pa?(t<280?1:-1):0,on=pa&&(t%280<80||t%280>125&&t%280<205)
 for(const p of V.bla)p.material.color.setHex(on&&p.sida===h?0xb9d0ff:0x173a9e)
 V.glod.forEach((p,i)=>p.visible=!!on&&(i?1:-1)===h)
}
