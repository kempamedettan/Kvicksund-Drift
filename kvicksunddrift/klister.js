// Isak 1.38: klistermärken på bilarna. Väljs i garaget under fliken Klistermärken (KVKIT i world.js), sparas och skickas till
// de andra i samma kod som de andra tillvalen (mhuv, mdorr, mtak, mbak: numret i MARKEN, 0 = inget).
// Nytt märke: lägg bilden (kvadratisk, märket ska fylla hela cirkeln) i marken/ och en rad sist i MARKEN. Ändra aldrig ordningen.
// las: achievementet (ACH i game.js) som låser upp märket. hur: det som står i garaget så länge det är låst.
export const MARKEN=[null,
 {id:'rb1',namn:'RB1',bild:'marken/rb1.jpg',las:'isak',hur:'åk hem till Isaks stuga och dansa'}
]
export const markeOk=i=>{const m=MARKEN[i];if(!m||!m.las)return true
 if(globalThis.KVachHas)return globalThis.KVachHas(m.las)
 try{return JSON.parse(localStorage.getItem('kvd.ach')||'[]').includes(m.las)}catch{return false}}
// Var märkena sitter på varje bil, i meter från bilens mitt: [riktning, x, y, z, radie]. z är negativt framåt.
// Sist kan det stå platt: en egen rund skylt framför bilen (lastbilens grill är för randig att klistra på).
// upp: syns uppifrån, läses framifrån. tak: uppifrån, läses bakifrån. fram, bak och sida (båda sidorna).
export const PLATSER={
 0:{mhuv:['upp',0,.88,-1.55,.52],mdorr:['sida',.95,.62,.05,.24],mtak:['tak',0,1.49,.42,.38],mbak:['tak',0,.91,1.82,.3]},      // Sund 56
 1:{mhuv:['upp',0,.82,-1.45,.54],mdorr:['sida',.97,.58,.05,.23],mtak:['tak',0,1.34,.92,.28],mbak:['tak',0,.87,2,.2]},         // Pilen RS
 2:{mhuv:['upp',0,1.31,-1.75,.6],mdorr:['sida',.98,.88,0,.28],mtak:['tak',0,2.01,.42,.48],mbak:['bak',.48,1.06,2.66,.2]},      // Viken 4×4
 3:{mhuv:['upp',0,.84,-1.38,.5],mdorr:['sida',.92,.6,.1,.23],mtak:['tak',0,1.44,.5,.4],mbak:['tak',0,.92,1.76,.17]},          // Gnistan
 4:{mhuv:['upp',0,.77,-1.55,.52],mdorr:['sida',.98,.58,.1,.23],mbak:['tak',0,.85,2,.2]},                                       // Sidvind GT (glastak)
 5:{mhuv:['upp',0,1.16,-1.8,.55],mdorr:['sida',.95,.82,0,.25],mtak:['tak',0,1.67,.2,.52],mbak:['bak',0,1.06,2.52,.17]},          // Mälaren XL
 6:{mhuv:['upp',0,.98,-1.5,.53],mdorr:['sida',.95,.72,.05,.25],mtak:['tak',0,1.63,.95,.45],mbak:['bak',0,1.29,1.85,.19]},        // Sund WR
 7:{mhuv:['upp',0,1.24,-1.97,.55],mdorr:['sida',1.02,.86,0,.27],mtak:['tak',0,1.8,-.1,.5],mbak:['bak',0,1.22,2.64,.22]},      // Bryggan V8
 8:{mhuv:['fram',0,1.57,-5.3,.42,'platt'],mdorr:['sida',1.24,1.95,-3.9,.38],mtak:['tak',0,3.86,-3.55,.65]},                            // Lastbilen
 9:{mhuv:['upp',0,.68,-1.42,.4],mdorr:['sida',.94,.6,-.02,.21],mtak:['tak',0,1.25,.42,.34],mbak:['tak',0,.985,2.1,.16]}           // Tjuren V12
}
const RIKT={upp:[[0,1,0],[0,0,1]],tak:[[0,1,0],[0,0,-1]],fram:[[0,0,-1],[0,1,0]],bak:[[0,0,1],[0,1,0]],hoger:[[1,0,0],[0,1,0]],vanster:[[-1,0,0],[0,1,0]]}
const N=48,UT=.011,DJUP=.3   // hörn på cirkeln, hur långt utanför lacken märket ligger (över ränderna), hur djupt det letar efter ytor

// Lådbilarnas (5 och 7) märken sitter på själva lådan, så att de följer med när lådan flyttas vid en krock.
const fast=m=>m.userData.sund?m.parent:m
// Klipper ut en cirkel ur trianglarna i ytor. skala: bilens mått i garage.js, så att cirkeln blir rund på riktigt.
// Ger en mesh per grupp, så att det som sitter på dörren följer med dörren.
function klipp(T,car,ytor,skala,[rikt,cx,cy,cz,r,platt],mat){
 const D=new T.Vector3(...RIKT[rikt][0]),V=new T.Vector3(...RIKT[rikt][1]),U=new T.Vector3().crossVectors(V,D),C=new T.Vector3(cx,cy,cz)
 const inv=car.matrixWorld.clone().invert(),S=new T.Matrix4().makeScale(...skala),per=new Map(),e=new T.Vector3(),f=new T.Vector3()
 if(platt){const m=new T.Mesh(new T.PlaneGeometry(r*2.2,r*2.2));m.parent=ytor[0].parent;m.userData.sund='platt'
  m.matrixWorld.copy(S.clone().multiply(inv).invert()).multiply(new T.Matrix4().makeBasis(U,V,D).setPosition(C));ytor=[m]}
 for(const m of ytor){
  const M=S.clone().multiply(inv).multiply(m.matrixWorld),p=m.geometry.attributes.position,ix=m.geometry.index,n=ix?ix.count:p.count
  for(let i=0;i<n;i+=3){
   const t=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(M))
   const nor=e.subVectors(t[1],t[0]).cross(f.subVectors(t[2],t[0])).normalize();if(nor.dot(D)<.3)continue
   let q=t.map(v=>{const d=v.clone().sub(C);return [d.dot(U)/r,d.dot(V)/r,d.dot(D)]})
   if(q.every(v=>v[2]>DJUP)||q.every(v=>v[2]<-DJUP)||q.every(v=>v[0]>1)||q.every(v=>v[0]<-1)||q.every(v=>v[1]>1)||q.every(v=>v[1]<-1))continue
   for(let k=0;k<N&&q.length;k++){   // en kant av cirkeln i taget
    const a=(k+.5)*2*Math.PI/N,c=Math.cos(a),s=Math.sin(a),h=Math.cos(Math.PI/N),ut=[]
    for(let j=0;j<q.length;j++){const A=q[j],B=q[(j+1)%q.length],da=A[0]*c+A[1]*s-h,db=B[0]*c+B[1]*s-h
     if(da<=0)ut.push(A);if(da<=0!==db<=0){const w=da/(da-db);ut.push(A.map((v,l)=>v+(B[l]-v)*w))}}
    q=ut}
   if(q.length<3)continue
   let g=per.get(fast(m));if(!g)per.set(fast(m),g={p:[],uv:[],M:S.clone().multiply(inv).multiply(fast(m).matrixWorld).invert()})
   for(let j=2;j<q.length;j++)for(const v of [q[0],q[j-1],q[j]]){
    e.copy(C).addScaledVector(U,v[0]*r).addScaledVector(V,v[1]*r).addScaledVector(D,v[2]+UT).applyMatrix4(g.M)
    g.p.push(e.x,e.y,e.z);g.uv.push(.5+v[0]*.5,.5+v[1]*.5)}
  }
 }
 return [...per].map(([parent,g])=>{
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));geo.computeVertexNormals()
  const o=new T.Mesh(geo,mat.clone());o.receiveShadow=true;o.visible=false;parent.add(o);return o})
}
// modeller: {nr:{ytor:[mesh],bak:[mesh],fore(){}}}. bak är ytorna baktill, om de inte är samma som ytor. skalor: vehicles i garage.js. Ger tillbaka visa(M,värden,modell).
export function klister(T,car,modeller,vehicles){
 const lada=new T.TextureLoader(),bilder=MARKEN.map(m=>{if(!m)return null;const t=lada.load(m.bild);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})
 const mat=new T.MeshPhongMaterial({color:0xffffff,shininess:12,specular:0x1a1a1a,flatShading:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})
 const alla=[]
 for(const nr in modeller){const v=vehicles[nr];modeller[nr].fore?.();car.updateMatrixWorld(true)
  for(const [plats,rad] of Object.entries(PLATSER[nr]||{})){
   const [rikt,x,y,z,r]=rad,L=rikt==='sida'?[['hoger',x,y,z,r],['vanster',-x,y,z,r]]:[rad]
   for(const q of L)for(const o of klipp(T,car,plats==='mbak'&&modeller[nr].bak||modeller[nr].ytor,[v[10],v[9],v[8]],q,mat))alla.push({o,nr:+nr,plats})}}
 return {alla,visa(M,varde,modell){for(const {o,nr,plats} of alla){const c=M(o);if(!c)continue;const i=nr===modell?varde(plats):0
  c.visible=i>0&&!!bilder[i];if(c.visible&&c.material.map!==bilder[i]){c.material.map=bilder[i];c.material.needsUpdate=true}}}}
}
