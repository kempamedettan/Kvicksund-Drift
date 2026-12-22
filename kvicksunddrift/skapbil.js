// William 0.180: en liten vit skåpbil med röd text på sidan. Samma format som kevin-bilar.js (trianglar per material, -z är framåt, meter),
// men allt räknas ut här. skapText(T) ger skyltarna på sidorna.
const {min,max,hypot,sqrt,abs}=Math,X0=.965,X1=.885,MID=1.12,TAK=1.86,HJUL=1.69,HR=.47,HY=.43
const st={},dv={};let mal=st
const tri=(k,a,b,c,ut)=>{const u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>c[i]-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];(mal[k]??=[]).push(...a,...(n[0]*ut[0]+n[1]*ut[1]+n[2]*ut[2]<0?[...c,...b]:[...b,...c]))}
const q=(k,a,b,c,d,ut)=>{tri(k,a,b,c,ut);tri(k,a,c,d,ut)}
const lada=(k,x,y,z,w,h,l)=>{const p=(i,j,m)=>[x+i*w/2,y+j*h/2,z+m*l/2];for(const s of [-1,1]){q(k,p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1),[s,0,0]);q(k,p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1),[0,s,0]);q(k,p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s),[0,0,s])}}
const huv=z=>z<-1.72?min(MID,.84+(z+2.36)*.42):MID                       // sidans överkant framme vid huven
const ner=z=>{let y=.36;for(const h of [-HJUL,HJUL]){const d=abs(z-h);if(d<HR)y=max(y,HY+sqrt(HR*HR-d*d))}return y}
const sx=y=>y<MID?X0-(MID-y)*.03:X0+(X1-X0)*(y-MID)/(TAK-MID)            // sidan lutar inåt uppåt
export const DORR=[-1.17,.1],ut=[1,.1,0]
const sida=(s,z0,z1,o=0)=>{const n=max(1,Math.ceil((z1-z0)/.06));for(let i=0;i<n;i++){const a=z0+(z1-z0)*i/n,b=z0+(z1-z0)*(i+1)/n
 for(const [l,h] of [[z=>ner(z),z=>max(ner(z),min(.62,huv(z)))],[z=>max(ner(z),.62),huv]])q('vit',[s*(sx(l(a))+o),l(a),a],[s*(sx(l(b))+o),l(b),b],[s*(sx(h(b))+o),h(b),b],[s*(sx(h(a))+o),h(a),a],[s,0,0])
 const w=.66;if(ner(a)>.37||ner(b)>.37)q('black',[s*sx(ner(a)),ner(a),a],[s*sx(ner(b)),ner(b),b],[s*w,ner(b),b],[s*w,ner(a),a],[0,-1,0])}}
const stolpe=(s,z)=>[s*X0+(s*(X1-X0))*min(1,(z+1.72)/.8),MID+(TAK-.04-MID)*min(1,(z+1.72)/.8)]   // vindrutans kant
function ruta(s,z0,z1){   // sidorutan: från huven upp längs stolpen
 const T=TAK-.07,x=y=>s*(sx(y)-.012),zt=max(z0,-.94);q('glass',[x(MID),MID,z0],[x(MID),MID,z1],[x(T),T,z1],[x(T),T,zt],[s,0,0])}
for(const s of [-1,1]){
 if(s>0)sida(s,-2.36,2.4);else{sida(s,-2.36,DORR[0]);sida(s,DORR[1],2.4);mal=dv;sida(s,DORR[0]+.012,DORR[1]-.012,.004);mal=st}
 q('vit',[s*X0,MID,DORR[1]],[s*X0,MID,2.4],[s*X1,TAK,2.36],[s*X1,TAK,DORR[1]],[s,0,0])                                 // skåpets sida
 q('vit',[s*X1,TAK,-.92],[s*X1,TAK,2.36],[s*.76,1.95,2.32],[s*.76,1.95,-.8],[s,1,0])                                   // takets kant
 q('vit',[s*X0,MID,-1.72],[s*(X0-.004),MID,-1.6],[s*X1,TAK,-.8],[s*X1,TAK,-.92],[s,0,0])                                // vindrutestolpen
 {const m=s<0;if(m)mal=dv;ruta(s,m?DORR[0]+.02:-1.6,DORR[1]-.03);mal=st;if(m)tri('glass',[s*(X0-.012),MID,-1.6],[s*(X0-.012),MID,DORR[0]],[s*(sx(1.6)-.012),1.55,DORR[0]],[s,0,0])}
 for(const [z,a] of [[DORR[1],1],[-1.18,0]]){if(a)lada('black',s*(X0-.002),.78,z,.012,.66,.014)}
 lada('black',s*(X0+.004),.6,1.06,.03,.09,1.0);lada('black',s*(X0+.004),.6,-.55,.03,.09,1.2)                             // listen
 lada('black',s*(X0-.03),.31,0,.07,.12,2.5)                                                                               // tröskeln
 lada('black',s*(X0+.006),.98,1.1,.02,.025,1.9)                                                                           // skjutdörrens skena
 mal=s<0?dv:st;lada('black',s*(X0+.015),.98,-.05,.03,.04,.16);lada('black',s*1.05,1.2,-1.2,.17,.24,.1);lada('glass',s*1.05,1.2,-1.147,.13,.19,.01);mal=st
 lada('head',s*.74,.74,-2.37,.3,.2,.04);lada('amber',s*.93,.74,-2.33,.05,.17,.09);lada('silver',s*.74,.74,-2.355,.35,.25,.04)
 lada('tail',s*.9,1.02,2.405,.1,.42,.03);lada('amber',s*.9,1.3,2.405,.1,.1,.03);lada('reverse',s*.9,.75,2.405,.1,.08,.03)
 lada('black',s*.03,.75,2.412,.015,1.0,.01)
 for(const h of [-HJUL,HJUL]){q('black',[s*.66,.2,h-HR],[s*.66,.2,h+HR],[s*.66,HY+HR,h+HR],[s*.66,HY+HR,h-HR],[s,0,0])}}
// huven, vindrutan, taket, fronten, baken och golvet
q('vit',[-sx(.84),.84,-2.36],[sx(.84),.84,-2.36],[X0,huv(-1.721),-1.72],[-X0,huv(-1.721),-1.72],[0,1,0]);q('vit',[-X0,huv(-1.721),-1.72],[X0,huv(-1.721),-1.72],[X0,MID,-1.7],[-X0,MID,-1.7],[0,1,-1])
q('glass',[-.95,MID,-1.712],[.95,MID,-1.712],[X1-.01,TAK-.01,-.925],[-X1+.01,TAK-.01,-.925],[0,1,-1])
q('vit',[-X1,TAK,-.92],[X1,TAK,-.92],[.76,1.95,-.8],[-.76,1.95,-.8],[0,1,-1]);q('vit',[-.76,1.95,-.8],[.76,1.95,-.8],[.76,1.95,2.32],[-.76,1.95,2.32],[0,1,0])
for(let z=-.3;z<2.2;z+=.42)lada('vit',0,1.955,z,1.3,.02,.06)
q('vit',[-sx(.36),.36,-2.36],[sx(.36),.36,-2.36],[sx(.84),.84,-2.36],[-sx(.84),.84,-2.36],[0,0,-1])
lada('black',0,.42,-2.4,1.9,.26,.1);lada('black',0,.68,-2.372,1.0,.17,.03);for(const y of [.64,.7])lada('silver',0,y,-2.39,.94,.014,.01);lada('silver',0,.79,-2.378,.17,.06,.02);lada('black',0,1.135,-1.7,1.5,.02,.1)
q('vit',[-X0,.36,2.4],[X0,.36,2.4],[X0,MID,2.4],[-X0,MID,2.4],[0,0,1]);q('vit',[-X0,MID,2.4],[X0,MID,2.4],[X1,TAK,2.36],[-X1,TAK,2.36],[0,0,1]);q('vit',[-X1,TAK,2.36],[X1,TAK,2.36],[.76,1.95,2.32],[-.76,1.95,2.32],[0,1,1])
lada('black',0,.42,2.43,1.9,.22,.1);lada('black',.16,1.0,2.415,.05,.16,.02);q('black',[-X0,.3,-2.3],[X0,.3,-2.3],[X0,.3,2.4],[-X0,.3,2.4],[0,-1,0])
// väggen bakom sätena, så att man inte ser rakt genom bilen
for(const s of [-1,1])q('liner',[-.9,.4,.16],[.9,.4,.16],[.84,1.84,.16],[-.84,1.84,.16],[0,0,s])
export const SKAPBIL={static:st,doorL:dv,hinge:[-X0,.7,DORR[0]],opt:{}}
export function skapText(T){
 const cv=document.createElement('canvas');cv.width=768;cv.height=256;const c=cv.getContext('2d');c.fillStyle='#d4141c';c.textAlign='center';c.font='italic 900 118px Arial';c.fillText('Lindströms',384,108,700)
 c.font='italic 900 104px Arial';c.fillText('fiske',330,222,330);c.beginPath();c.moveTo(520,190);c.quadraticCurveTo(580,140,660,186);c.lineTo(706,154);c.lineTo(694,190);c.lineTo(706,226);c.lineTo(660,194);c.quadraticCurveTo(580,240,520,190);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(550,184,6,0,7);c.fill()
 c.fillStyle='#d4141c';c.fillRect(60,238,648,8)
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const mat=new T.MeshPhongMaterial({map:tx,transparent:true,shininess:10,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,depthWrite:false}),g=new T.Group()
 for(const s of [-1,1]){const y0=1.17,y1=1.76,a=.24,b=2.28,x=y=>s*(sx(y)+.006),[l,r]=s>0?[b,a]:[a,b],G=new T.BufferGeometry()
  G.setAttribute('position',new T.Float32BufferAttribute([x(y0),y0,l,x(y0),y0,r,x(y1),y1,r,x(y0),y0,l,x(y1),y1,r,x(y1),y1,l],3));G.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));G.computeVertexNormals()
  const m=new T.Mesh(G,mat);m.userData.sund='skylt';m.receiveShadow=true;g.add(m)}
 return g}
