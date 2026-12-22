// William 0.148: alla fordon som NPC:er kör (sedan, halvkombi, kombi, SUV, pickup, skåpbil, golfbil, moppe, fyrhjuling) och cykeln.
// Nosen pekar mot −z, höger är +x, marken är y = 0. Varje bil är några få hopslagna nät med färg per yta, så de är billigare att rita än förut.
import * as T from './three.js'
const DARK=0x1a1d22,RUB=0x15161a,CHR=0xc4cacf,GLAS=0x22343f,PLAST=0x2a2e34
const LACK=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,shininess:48,specular:0x2b2f33})
const MATT=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
const RUTA=new T.MeshPhongMaterial({color:0x1d3440,transparent:true,opacity:.55,side:T.DoubleSide,shininess:95,specular:0x9fb4c0,flatShading:true,depthWrite:false})
const LYS=new T.MeshBasicMaterial({vertexColors:true})
const C=new T.Color(),v1=new T.Vector3(),v2=new T.Vector3(),mx=new T.Matrix4(),UP=new T.Vector3(0,1,0)
export class Bygg{
 constructor(){this.p=[];this.c=[]}
 tri(a,b,c,col){C.set(col);for(const q of [a,b,c]){this.p.push(q[0],q[1],q[2]);this.c.push(C.r,C.g,C.b)}return this}
 quad(a,b,c,d,col){return this.tri(a,b,c,col).tri(a,c,d,col)}
 box(x,y,z,w,h,d,col,rx=0,rz=0){const cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz)
  const q=[];for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){let X=i*w/2,Y=j*h/2,Z=k*d/2;const y1=Y*cx-Z*sx,z1=Y*sx+Z*cx,x1=X*cz-y1*sz,y2=X*sz+y1*cz;q.push([x+x1,y+y2,z+z1])}
  const f=(a,b,c,d)=>this.quad(q[a],q[b],q[c],q[d],col);f(0,1,3,2);f(4,6,7,5);f(0,4,5,1);f(2,3,7,6);f(0,2,6,4);f(1,5,7,3);return this}
 // en stång mellan två punkter
 stav(a,b,w,h,col){v1.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=v1.length();if(l<1e-4)return this
  v1.normalize();mx.lookAt(v2.set(0,0,0),v1,Math.abs(v1.y)>.98?new T.Vector3(1,0,0):UP)
  const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],q=[]
  for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){v2.set(i*w/2,j*h/2,k*l/2).applyMatrix4(mx);q.push([m[0]+v2.x,m[1]+v2.y,m[2]+v2.z])}
  const f=(a,b,c,d)=>this.quad(q[a],q[b],q[c],q[d],col);f(0,1,3,2);f(4,6,7,5);f(0,4,5,1);f(2,3,7,6);f(0,2,6,4);f(1,5,7,3);return this}
 // skiva (cylinder) med axeln längs x
 skiva(x,y,z,r,w,col,n=14,side=col){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,A=[y+r*Math.sin(a),z+r*Math.cos(a)],B=[y+r*Math.sin(b),z+r*Math.cos(b)]
   for(const s of [-1,1])this.tri([x+s*w/2,y,z],[x+s*w/2,...A],[x+s*w/2,...B],side);this.quad([x-w/2,...A],[x+w/2,...A],[x+w/2,...B],[x-w/2,...B],col)}return this}
 // ringar med lika många punkter binds ihop
 loft(R,col,cap=true){for(let i=1;i<R.length;i++)for(let j=1;j<R[i].length;j++)this.quad(R[i-1][j-1],R[i-1][j],R[i][j],R[i][j-1],typeof col==='function'?col(i,j):col)
  if(cap)for(const r of [R[0],R.at(-1)])for(let j=1;j<r.length-1;j++)this.tri(r[0],r[j],r[j+1],typeof col==='function'?col(1,2):col);return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.computeVertexNormals();g.computeBoundingSphere();return g}
}
const cache=new Map(),spara=(k,f)=>{let g=cache.get(k);if(!g)cache.set(k,g=f());return g}
const nat=(g,mat,parent,skugga=true)=>{const m=new T.Mesh(g,mat);m.castShadow=skugga;m.receiveShadow=true;parent.add(m);return m}
// ---- hjul: däck, fälg med ekrar. Ligger som egna nät så att de kan rulla
const hjulGeo=(r,w,ekrar=5,falg=CHR)=>spara('h'+r+w+ekrar+falg,()=>{const b=new Bygg();b.skiva(0,0,0,r,w,RUB,16,0x1b1c20);b.skiva(0,0,0,r*.66,w+.012,0x30353a,14,0x23272b)
 for(let i=0;i<ekrar;i++){const a=i/ekrar*6.2832;for(const s of [-1,1])b.stav([s*(w/2+.008),0,0],[s*(w/2+.008),Math.sin(a)*r*.63,Math.cos(a)*r*.63],.02,r*.2,falg)}
 b.skiva(0,0,0,r*.17,w+.04,0x8d9499,8);return b.geo()})
function hjul(m,x,y,z,r,w,ekrar,falg){const h=nat(hjulGeo(r,w,ekrar,falg),MATT,m);h.position.set(x,y,z);h.userData.r=r;return h}
// ---- en sittande gubbe (förare, passagerare, någon på en moppe). Leder: höft, händer, knän och fötter i bilens mått.
const SKIN=[0xe6b184,0xc6845a,0xd9a077,0x86543a],HAR=[0x4a2f1e,0x211d1c,0xb98a3a,0x6d6a66],TROJA=[0x2f4f7a,0x8a3a34,0xe2ddd0,0x3f5c43,0x2b2f38,0xc08a2e,0x5c3d63]
export function gubbe(b,i,o){const [x,y,z]=o.hip,lean=o.lean||0,S=TROJA[(i*5+1)%7],K=SKIN[i%4],H=o.hjalm||HAR[(i*3)%4],top=[x,y+.5*Math.cos(lean),z-.5*Math.sin(lean)]
 b.stav([x,y,z],top,.36,.22,S);b.box(x,top[1]+.045,top[2],.12,.1,.12,K);const hy=top[1]+.2,hz=top[2]-.03
 b.box(x,hy,hz,.2,.23,.22,K);b.box(x,hy+(o.hjalm?.06:.09),hz+.015,o.hjalm?.28:.225,o.hjalm?.24:.1,o.hjalm?.3:.25,H);if(!o.hjalm)b.box(x,hy+.01,hz+.1,.215,.18,.05,H);else b.box(x,hy,hz-.13,.2,.1,.05,0x22303a)
 for(const s of [-1,1]){const sk=[x+s*.215,top[1]-.06,top[2]],h=[x+s*o.hand[0],o.hand[1],o.hand[2]],e=[(sk[0]+h[0])/2+s*.05,(sk[1]+h[1])/2-.09,(sk[2]+h[2])/2+.03]
  b.stav(sk,e,.1,.1,S);b.stav(e,h,.085,.085,S);b.box(...h,.08,.08,.09,K)
  const hf=[x+s*.1,y+.02,z],k=[x+s*o.kna[0],o.kna[1],o.kna[2]],f=[x+s*o.fot[0],o.fot[1],o.fot[2]];b.stav(hf,k,.14,.14,0x2b3442);b.stav(k,f,.115,.115,0x2b3442);b.box(f[0],f[1]-.02,f[2]-.05,.1,.08,.24,0x17181b)}}
// ---- personbilarna. z-lägen: vf/tf = vindrutans nederkant/överkant, tb/vb = bakrutans, h = takhöjd, by = midjans höjd
const F={
 sedan:{by:.93,h:1.42,vf:-1.0,tf:-.36,tb:.72,vb:1.32,rw:.6,huv:.84,bak:.94,b:.12,c:.86},
 halv:{by:.95,h:1.45,vf:-1.05,tf:-.42,tb:1.12,vb:1.86,rw:.61,huv:.86,bak:.9,b:.1,c:.98},
 kombi:{by:.94,h:1.46,vf:-1.0,tf:-.36,tb:1.66,vb:2.0,rw:.63,huv:.85,bak:.9,b:.12,c:.98,racke:true},
 suv:{by:1.04,h:1.68,vf:-1.08,tf:-.5,tb:1.6,vb:1.97,rw:.66,huv:.99,bak:1.0,b:.06,c:.94,racke:true,hog:.09,skarm:true}}
export const sort=id=>id%3===0?'kombi':id%4===2?'suv':id%5<3?'sedan':'halv'
export const NAMN={kombi:'Civil kombi',suv:'Civil SUV',sedan:'Civil sedan',halv:'Civil halvkombi'}
const LACKER=[0x235285,0xe9e7e0,0x373f4a,0x8a9aa3,0x7c2a26,0xb9a988,0x35493c,0xaeb3b6,0x16181c,0x9c2f24,0x3f6f8f]
const morkare=(c,k)=>C.set(c).multiplyScalar(k).getHex()
function kropp(b,S,body,o={}){   // S = [z, undersida, midja, bredd vid sidan, bredd vid midjan]
 const mork=morkare(body,.82),R=S.map(([z,yb,ys,w,ws])=>[[-w*.95,yb,z],[-w,yb+.15,z],[-w,(yb+ys)/2+.1,z],[-ws,ys,z],[0,ys+.022,z],[ws,ys,z],[w,(yb+ys)/2+.1,z],[w,yb+.15,z],[w*.95,yb,z]])
 for(let i=1;i<R.length;i++)for(let j=1;j<9;j++){if((j===4||j===5)&&o.oppen&&S[i-1][0]>=o.oppen[0]-.01&&S[i][0]<=o.oppen[1]+.01)continue
  b.quad(R[i-1][j-1],R[i-1][j],R[i][j],R[i][j-1],j===1||j===8?PLAST:j===2||j===7?mork:body)}
 for(const r of [R[0],R.at(-1)])for(let j=1;j<8;j++)b.tri(r[0],r[j],r[j+1],body)
 b.quad(R[0][0],R[0][8],R.at(-1)[8],R.at(-1)[0],DARK)}
function hytt(b,g,o,body,w){   // rutor, stolpar och tak
 const {by,h,vf,tf,tb,vb,rw}=o,P=(x,y,z)=>[x,y,z],y=by+.01
 g.quad(P(-w+.05,y,vf),P(w-.05,y,vf),P(rw-.03,h-.03,tf),P(-rw+.03,h-.03,tf),0);g.quad(P(-w+.05,y,vb),P(w-.05,y,vb),P(rw-.03,h-.03,tb),P(-rw+.03,h-.03,tb),0)
 for(const s of [-1,1]){const a=[s*w,y,vf],d=[s*rw,h,tf],e=[s*rw,h,tb],f=[s*w,y,vb]
  g.quad([s*(w-.012),y,vf+.04],[s*(rw-.012),h-.02,tf],[s*(rw-.012),h-.02,tb],[s*(w-.012),y,vb-.04],0)
  b.stav(a,d,.06,.05,body);b.stav(f,e,.075,.06,body);b.stav(d,e,.05,.06,body)
  for(const z of [o.b,o.c])if(z!=null&&z<vb-.2){const zt=Math.min(z,tb-.02);b.stav([s*(w-.003),y,z],[s*(rw+.004),h-.01,zt+(z>zt?0:0)],.03,.075,z===o.b?0x15171b:body)}
  b.stav([s*(w+.004),y+.005,vf+.1],[s*(w+.004),y+.005,vb-.1],.014,.022,0x15171b)
  b.box(s*(w+.085),y+.075,vf+.33,.17,.12,.09,body);b.box(s*(w+.085),y+.075,vf+.378,.14,.09,.012,0x9fb2bd)}   // backspegel
 b.quad([-rw,h,tf],[0,h+.035,tf+.02],[0,h+.035,tb-.02],[-rw,h,tb],body).quad([rw,h,tf],[0,h+.035,tf+.02],[0,h+.035,tb-.02],[rw,h,tb],body)
 b.quad([-rw,h-.015,tf],[rw,h-.015,tf],[rw,h-.015,tb],[-rw,h-.015,tb],0xb9b4a8)
 b.stav([-rw,h,tf],[rw,h,tf],.05,.05,body);b.stav([-rw,h,tb],[rw,h,tb],.05,.05,body)
 if(o.racke)for(const s of [-1,1])b.stav([s*(rw-.07),h+.07,tf+.2],[s*(rw-.07),h+.07,tb-.15],.03,.03,0x9aa1a6)}
function inredning(b,o,w,bak=true){const sy=o.by-.47,D=0x2a2c31,E=0x3b3e45
 b.box(0,o.by-.62,.2,w*1.86,.05,2.5,D);b.box(0,o.by-.1,o.vf+.36,w*1.8,.2,.34,0x202226);b.box(-.36,o.by-.02,o.vf+.4,.34,.08,.24,0x15161a)
 b.stav([-.36,o.by-.02,o.vf+.52],[-.36,o.by+.03,o.vf+.62],.3,.27,0x121317)
 for(const z of bak?[.02,.92]:[.02])for(const s of [-1,1]){b.box(s*.36,sy,z,.48,.14,.5,E);b.box(s*.36,sy+.32,z+.27,.46,.56,.12,E,-.16);b.box(s*.36,sy+.68,z+.33,.24,.14,.08,E)}
 if(bak)b.box(0,sy,.92,.3,.13,.5,E)}
function dorrar(b,o,w,zs,y0=.36){for(const s of [-1,1]){for(const z of zs)b.box(s*(w+.002),(y0+o.by)/2,z,.012,o.by-y0-.04,.013,0x14161a);
  b.box(s*(w+.002),y0+.01,(zs[0]+zs.at(-1))/2,.012,.012,zs.at(-1)-zs[0],0x14161a);for(let i=1;i<zs.length;i++)b.box(s*(w+.012),o.by-.1,zs[i]-.14,.03,.028,.15,0x1a1c20)}}
const SKYLT=(b,z,y,s)=>{b.box(0,y,z,.5,.115,.014,0xf4f3ec);b.box(-.225,y,z+s*.004,.05,.115,.014,0x1f4fa8);for(let i=0;i<6;i++)b.box(-.13+i*.062+(i>2?.03:0),y,z+s*.008,.034,.066,.008,0x1a1a1a)}
const hjulhus=(b,x,z,r,yc,y0,lip)=>{for(const s of [-1,1]){const n=14,pt=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI;pt.push([s*x,Math.max(y0,yc+Math.sin(a)*r),z+Math.cos(a)*r])}
  for(let i=1;i<=n;i++){b.tri([s*x,y0,z],pt[i-1],pt[i],0x0c0d10);if(lip)b.stav(pt[i-1],pt[i],.03,.05,PLAST)}b.quad([s*x,y0,z+r],[s*x,y0,z-r],[s*x,yc,z-r],[s*x,yc,z+r],0x0c0d10)}}
function personbil(vr,c){const o=F[vr],body=LACKER[c],b=new Bygg(),g=new Bygg(),l=new Bygg(),q=new Bygg(),H=o.hog||0,by=o.by,gam=c%2
 const S=[[-2.13,.34+H,o.huv-.17,.74,.68],[-2.06,.26+H,o.huv-.06,.85,.79],[-1.62,.22+H,o.huv,.905,.85],[o.vf,.21+H,by-.01,.92,.875],[o.b,.21+H,by,.92,.88],[o.vb,.21+H,by,.915,.87]]
 if(vr==='sedan')S.push([1.78,.23+H,o.bak,.895,.85],[2.06,.28+H,o.bak-.03,.85,.8],[2.13,.36+H,o.bak-.1,.78,.74]);else S.push([2.08,.28+H,by-.04,.86,.83],[2.13,.36+H,by-.12,.8,.77])
 kropp(b,S,body,{oppen:[o.vf,o.vb]});hytt(b,g,o,body,.872);inredning(b,o,.88);dorrar(b,o,.92,[o.vf+.12,o.b,o.c+.06])
 for(const z of [-1.34,1.34])hjulhus(b,.926,z,.395,.345,.2+H,o.skarm)
 // front: grill, stötfångare, dimljus. bak: list, avgasrör
 const gy=o.huv-.2+H*.2;b.box(0,gy,-2.125,gam?.9:.62,.13,.05,0x101215);for(let i=-1;i<2;i++)b.box(0,gy+i*.04,-2.152,gam?.88:.6,.012,.012,CHR);b.box(0,gy,-2.156,.09,.09,.012,CHR)
 b.box(0,.42+H,-2.12,1.3,.1,.05,0x101215);b.box(0,.33+H,-2.08,1.5,.07,.12,PLAST);b.box(0,.4+H,2.11,1.45,.15,.08,PLAST);b.box(.5,.3+H,2.12,.1,.06,.08,0x8d9499);b.box(0,by-.03,2.1,.3,.02,.06,vr==='sedan'?body:CHR)
 if(vr!=='sedan'){b.stav([0,by+.06,o.vb+.03],[.3,by+.1,o.vb],.02,.02,0x111317);b.stav([-o.rw,o.h+.02,o.tb+.04],[o.rw,o.h+.02,o.tb+.04],.05,.16,body)}
 b.box(.3,o.h+.09,o.tb-.12,.05,.08,.12,0x15171b)
 for(const s of [-1,1]){b.stav([s*.1,by+.03,o.vf-.02],[s*.1+.5,by+.05,o.vf+.01],.018,.018,0x111317)
  l.box(s*.61,gy+.02,-2.085,gam?.27:.36,.12,.07,0xfff6da);l.box(s*.82,gy+.02,-2.02,.07,.1,.1,0xffb34a);l.box(s*.55,.42+H,-2.146,.12,.06,.012,0xfff3cf)
  if(vr==='sedan'||vr==='halv')q.box(s*.64,by-.16,2.095,.32,.13,.05,0xffffff);else{q.box(s*.79,by-.08,2.09,.11,.34,.05,0xffffff)}
  l.box(s*.4,by-.17,2.112,.12,.09,.02,0xf4f1e6)}
 SKYLT(l,-2.158,.42+H,-1);SKYLT(l,2.14,vr==='sedan'?.6:.62+H,1)
 return {b:b.geo(),g:g.geo(),l:l.geo(),q:q.geo()}}
function figurGeo(vr,i,plats){return spara('f'+vr+i%28+plats,()=>{const o=F[vr]||{by:.98,vf:-1.05},b=new Bygg(),sy=o.by-.4,[x,z]=[[-.36,.1],[.36,.1],[-.38,.98],[.38,.98],[0,1.0]][plats]
 gubbe(b,i,plats?{hip:[x,sy,z],lean:-.12,hand:[.12,sy+.12,z-.3],kna:[.12,sy+.1,z-.44],fot:[.12,sy-.24,z-.58]}:{hip:[x,sy,z],lean:-.12,hand:[.13,o.by+.05,o.vf+.62],kna:[.12,sy+.12,z-.46],fot:[.1,sy-.24,z-.7]});return b.geo()})}
export const sattPassagerare=(r,n,fro=0)=>{r.pass??=[];if(n&&r.fro!==fro){for(const p of r.pass)if(p)r.m.remove(p);r.pass=[];r.fro=fro}for(let i=0;i<4;i++){if(i<n&&!r.pass[i])r.pass[i]=nat(figurGeo(r.sort,fro+i*3+2,i+1),MATT,r.m,false);if(r.pass[i])r.pass[i].visible=i<n}}
const lampa=()=>new T.MeshBasicMaterial({color:0xbc2018})
export function bil(id,borrow=false){
 const m=new T.Group(),vr=sort(id),c=(id*7+(id>>3))%LACKER.length,G=spara('b'+vr+c,()=>personbil(vr,c)),H=F[vr].hog||0
 nat(G.b,LACK,m);const ruta=nat(G.g,RUTA,m,false);ruta.renderOrder=2;nat(G.l,LYS,m,false)
 const lamps=[nat(G.q,lampa(),m,false)],r=.335+H*.45,ek=[5,6,8,5][id%4],W=[-1.34,1.34].flatMap(z=>[-1,1].map(s=>hjul(m,s*.835,r,z,r,.215,ek,id%3?0xb4babf:0x6c7278)))
 const forare=nat(figurGeo(vr,id,0),MATT,m,false),out={m,lamps,hjul:W,forare,sort:vr,hinge:null,lining:null}
 if(borrow){const h=out.hinge=new T.Group(),o=F[vr];m.add(h);nat(spara('d'+vr+c,()=>{const b=new Bygg(),B=LACKER[c];b.box(0,(.34+o.by)/2+H/2,.58,.07,o.by-.34-H,1.1,B);b.box(-.0,o.by-.1,.95,.1,.03,.15,DARK)
   b.stav([0,o.by,.08],[0,o.h-.05,.5],.04,.05,B);b.stav([0,o.h-.05,.5],[0,o.h-.05,1.1],.04,.05,B);b.stav([0,o.h-.05,1.1],[0,o.by,1.12],.04,.05,DARK);return b.geo()}),LACK,h)
  const li=out.lining=nat(spara('dl'+vr,()=>{const b=new Bygg();b.box(0,(.34+o.by)/2+H/2,-.44,.017,o.by-.36-H,1.1,0x15191f);return b.geo()}),MATT,m,false);li.visible=false}
 if(globalThis.KVTAXIIDN?.includes(id)){   // William 0.153: taxiskylten på taket och rutiga dekaler
  taxiMat??=(()=>{const cv=document.createElement('canvas');cv.width=128;cv.height=48;const x=cv.getContext('2d');x.fillStyle='#ffd21f';x.fillRect(0,0,128,48);x.fillStyle='#14181c';x.font='900 36px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('TAXI',64,26);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const s=new T.MeshBasicMaterial({map:t}),g=new T.MeshLambertMaterial({color:0xffd21f});return [g,g,g,g,s,s]})()
  const tak=new T.Mesh(new T.BoxGeometry(.62,.2,.2),taxiMat);tak.position.set(0,F[vr].h+.13,.35);m.add(tak)
  for(const s of [-1,1])for(let i=0;i<14;i++){const r=new T.Mesh(rutGeo,i%2?svart:taxiMat[0]);r.position.set(s*.965,F[vr].by-.14,-1+i*.16);m.add(r)}}
 return out}
let taxiMat=null
const rutGeo=new T.BoxGeometry(.012,.09,.16),svart=new T.MeshLambertMaterial({color:0x14181c})
// ---- pickup, skåpbil, golfbil, moppe och fyrhjuling
const VLACK=[0x1f4e8c,0xe9e7e0,0x7c2a26,0x2a2f36,0x9a7b45,0x3d5a45]
export function fordon(kind,id){
 const m=new T.Group(),lamps=[],W=[],k=id%28
 const klar=(key,f)=>{const G=spara(key,()=>{const b=new Bygg(),g=new Bygg(),l=new Bygg(),q=new Bygg();f(b,g,l,q);return {b:b.geo(),g:g.p.length?g.geo():null,l:l.geo(),q:q.geo()}});nat(G.b,LACK,m);if(G.g){const r=nat(G.g,RUTA,m,false);r.renderOrder=2}nat(G.l,LYS,m,false);lamps.push(nat(G.q,lampa(),m,false))}
 let forare=null
 if(kind==='pickup'){const c=id%6,B=VLACK[c],o={by:1.06,h:1.74,vf:-1.08,tf:-.55,tb:.5,vb:.62,rw:.68,b:null,c:null}
  klar('pu'+c,(b,g,l,q)=>{kropp(b,[[-2.35,.42,.86,.8,.74],[-2.26,.34,.98,.9,.84],[-1.75,.32,1.02,.945,.89],[-1.08,.32,1.05,.95,.9],[.62,.32,1.06,.95,.9],[.7,.32,1.06,.95,.91],[2.24,.34,1.06,.94,.91],[2.35,.42,1.04,.9,.88]],B,{oppen:[-1.08,2.24]})
   hytt(b,g,o,B,.89);inredning(b,o,.9,false);dorrar(b,o,.95,[-.94,.34],.44)
   b.box(0,.68,1.47,1.62,.05,1.6,0x24272c);b.box(0,.86,.68,1.78,.42,.05,B);b.box(0,.88,2.24,1.76,.38,.05,0x24272c);for(const s of [-1,1]){b.box(s*.81,.86,1.47,.05,.4,1.6,0x24272c);b.box(s*.88,1.075,1.47,.13,.03,1.62,0x1a1c20);b.stav([s*.7,1.09,.75],[s*.62,1.6,.62],.05,.05,0x1a1c20)}
   for(let i=-3;i<4;i++)b.box(i*.22,.712,1.47,.05,.014,1.56,0x1a1c20)
   if(c%2){b.box(-.35,.88,1.1,.6,.34,.5,0x8d6a3f);b.box(.35,.85,1.6,.45,.28,.7,0x3c5f8a)}
   for(const z of [-1.45,1.45])hjulhus(b,.956,z,.46,.42,.32,true)
   b.box(0,.8,-2.34,1.0,.2,.05,0x101215);b.box(0,.8,-2.37,.96,.03,.02,CHR);b.box(0,.5,-2.36,1.7,.17,.12,0x9aa1a6);b.box(0,.5,2.38,1.6,.13,.1,0x9aa1a6)
   for(const s of [-1,1]){l.box(s*.69,.83,-2.31,.3,.17,.06,0xfff6da);l.box(s*.86,.83,-2.25,.06,.15,.1,0xffb34a);q.box(s*.86,.86,2.345,.13,.3,.05,0xffffff)}SKYLT(l,-2.43,.5,-1);SKYLT(l,2.44,.52,1)})
  for(const z of [-1.45,1.45])for(const s of [-1,1])W.push(hjul(m,s*.85,.4,z,.4,.25,6,0xb4babf))
  forare=nat(spara('fpu'+k,()=>{const b=new Bygg();gubbe(b,id,{hip:[-.36,.68,.1],lean:-.1,hand:[.13,1.1,-.46],kna:[.12,.78,-.36],fot:[.1,.5,-.6]});return b.geo()}),MATT,m,false)
 }else if(kind==='van'){const c=id%6,B=[0xeceae4,0xeceae4,0x1f4e8c,0xb9bec2,0xeceae4,0x7c2a26][c],D=VLACK[(c+2)%6],o={by:1.22,h:2.3,vf:-2.2,tf:-1.62,tb:-.9,vb:-.86,rw:.84,b:null,c:null}
  klar('va'+c,(b,g,l,q)=>{kropp(b,[[-2.85,.42,.98,.86,.8],[-2.76,.34,1.08,.96,.9],[-2.2,.3,1.2,1.05,.99],[-.86,.3,1.22,1.07,1.03],[2.76,.3,1.22,1.07,1.05],[2.85,.36,1.22,1.05,1.03]],B,{oppen:[-2.2,2.8]})
   hytt(b,g,o,B,.99);inredning(b,{...o,by:1.22,vf:-2.2},.98,false)
   const R=z=>[[-1.05,1.2,z],[-1.03,2.38,z],[-.9,2.58,z],[.9,2.58,z],[1.03,2.38,z],[1.05,1.2,z]];b.loft([R(-.9),R(2.8)],B);b.stav([-.84,2.32,-1.6],[-.9,2.56,-.88],.05,.05,B);b.stav([.84,2.32,-1.6],[.9,2.56,-.88],.05,.05,B)
   b.quad([-.84,2.31,-1.6],[.84,2.31,-1.6],[.9,2.57,-.88],[-.9,2.57,-.88],B);b.box(0,1.6,2.83,.015,1.7,.02,0x14161a)
   for(const s of [-1,1]){b.box(s*1.055,1.75,1.0,.012,.34,2.6,D);b.box(s*1.075,1.18,.95,.02,.09,3.5,PLAST);b.box(s*.36,1.95,2.815,.5,.4,.02,GLAS);b.box(s*1.062,1.4,.35,.012,1.7,.014,0x14161a);b.box(s*1.075,.8,-.86,.014,1.0,.014,0x14161a)
    l.box(s*.7,.88,-2.81,.32,.2,.07,0xfff6da);l.box(s*.9,.88,-2.72,.07,.18,.1,0xffb34a);q.box(s*.97,1.12,2.85,.13,.42,.05,0xffffff)}
   b.box(0,.86,-2.84,.9,.16,.05,0x101215);b.box(0,.52,-2.83,1.75,.2,.12,PLAST);b.box(0,.45,2.86,1.9,.14,.12,PLAST);for(const z of [-1.95,1.75])hjulhus(b,1.076,z,.44,.4,.3);SKYLT(l,-2.9,.55,-1);SKYLT(l,2.93,.78,1)})
  for(const z of [-1.95,1.75])for(const s of [-1,1])W.push(hjul(m,s*.97,.38,z,.38,.24,8,0x8d9499))
  forare=nat(spara('fva'+k,()=>{const b=new Bygg();gubbe(b,id,{hip:[-.36,.84,-.02],lean:-.08,hand:[.14,1.26,-1.55],kna:[.12,.94,-.46],fot:[.1,.62,-.7]});for(let i=2;i<b.p.length;i+=3)b.p[i]-=.95;return b.geo()}),MATT,m,false)
  }else if(kind==='golf'){const B=[0xf0ede2,0x2f6b45,0x1f4e8c,0xb63a2e][id%4]
  klar('go'+id%4,(b,g,l,q)=>{golfKaross(b,l,q,B);g.quad([-.5,.98,-.98],[.5,.98,-.98],[.48,1.74,-.76],[-.48,1.74,-.76],0)})
  for(const z of [-.8,.78])for(const s of [-1,1])W.push(hjul(m,s*.5,.23,z,.23,.19,5,0xd8dcdf))
  forare=nat(spara('fgo'+k,()=>{const b=new Bygg();gubbe(b,id,{hip:[-.25,.8,.28],lean:-.06,hand:[.12,1.06,-.32],kna:[.11,.86,-.2],fot:[.1,.46,-.42]});return b.geo()}),MATT,m)
 }else if(kind==='moped'){const c=[0xb63a2e,0x1f5e8c,0x20242a,0xd8a025,0x3f7a58][id%5]
  klar('mo'+id%5,(b,g,l,q)=>moppeKaross(b,l,q,c))
  for(const z of [-.7,.62])W.push(hjul(m,0,.29,z,.29,.1,8,0xb4babf))
  forare=nat(spara('fmo'+k,()=>{const b=new Bygg();gubbe(b,id,{hip:[0,.84,.3],lean:.1,hand:[.3,1.1,-.42],kna:[.17,.74,-.12],fot:[.17,.34,-.06],hjalm:[0xd23b2b,0x23272f,0xe9e7e0][id%3]});return b.geo()}),MATT,m)
 }else{const c=[0xb63a2e,0x3a6b2e,0x2a2f36,0xd8a025][id%4]
  klar('qu'+id%4,(b,g,l,q)=>{
   b.loft([[-.86,.62,.2],[-.6,.8,.24],[-.1,.78,.2],[.3,.78,.2],[.9,.74,.26]].map(([z,y,w])=>[[-w,.46,z],[-w,y,z],[w,y,z],[w,.46,z]]),c)
   b.box(0,.42,0,.4,.16,1.3,0x1d2024);b.box(0,.86,.3,.34,.13,.76,0x15171b);b.box(0,.6,-.98,.5,.05,.1,0x15171b);b.stav([-.28,.42,-1.02],[.28,.42,-1.02],.04,.22,0x15171b)
   for(const s of [-1,1]){for(const z of [-.7,.7])b.loft([[z-.38,.62],[z-.2,.78],[z+.2,.78],[z+.38,.6]].map(([a,y])=>[[s*.2,y+.03,a],[s*.72,y,a]]),c,false);b.box(s*.42,.4,0,.34,.05,.46,0x1d2024)
    b.stav([s*.15,.42,-.7],[s*.5,.33,-.7],.06,.06,0x6c7278);b.stav([s*.15,.42,.7],[s*.5,.33,.7],.06,.06,0x6c7278);l.box(s*.17,.72,-.9,.15,.1,.06,0xfff6da);b.stav([s*.05,1.08,-.5],[s*.36,1.12,-.42],.04,.04,0x15171b)}
   b.stav([0,.74,-.62],[0,1.09,-.48],.08,.08,0x15171b);for(const z of [-.72,.86])for(let i=-2;i<3;i++)b.box(i*.13,.87,z,.025,.025,.42,0x15171b);for(const z of [-.92,-.52,.66,1.06])b.box(0,.87,z,.58,.025,.025,0x15171b);q.box(0,.7,.93,.34,.07,.04,0xffffff);SKYLT(l,1.0,.55,1)})
  for(const z of [-.7,.7])for(const s of [-1,1])W.push(hjul(m,s*.58,.31,z,.31,.27,5,0x8d9499))
  forare=nat(spara('fqu'+k,()=>{const b=new Bygg();gubbe(b,id,{hip:[0,.94,.24],lean:.12,hand:[.34,1.13,-.4],kna:[.3,.84,-.16],fot:[.38,.46,.0],hjalm:[0xe9e7e0,0x23272f,0xd23b2b][id%3]});return b.geo()}),MATT,m)
 }
 return {m,lamps,hjul:W,forare,sort:kind}}
function golfKaross(b,l,q,B){
 const R=[[-1.24,.5,.36],[-1.18,.66,.48],[-.96,.86,.53],[-.74,.92,.53],[-.66,.36,.53],[-.02,.36,.53],[.02,.66,.53],[.7,.7,.53],[1.16,.62,.5],[1.24,.46,.44]].map(([z,y,w])=>[[-w,.28,z],[-w,y,z],[w,y,z],[w,.28,z]])
 b.loft(R,(i,j)=>i===5&&j===2?0x2a2e34:B);b.box(0,.7,.3,1.0,.13,.56,0xd9cfb8);b.box(0,1.02,.6,1.0,.46,.1,0xd9cfb8,-.14);b.box(0,.94,-.74,1.0,.1,.12,0x2a2e34)
 b.stav([-.25,.92,-.7],[-.25,1.06,-.36],.05,.05,0x1a1c20);b.stav([-.25,1.05,-.37],[-.25,1.08,-.3],.34,.3,0x1a1c20)
 for(const s of [-1,1]){b.stav([s*.5,.9,-.98],[s*.48,1.8,-.74],.045,.045,0x1a1c20);b.stav([s*.5,.68,1.0],[s*.48,1.8,.86],.045,.045,0x1a1c20);l.box(s*.36,.68,-1.21,.18,.1,.05,0xfff6da);q.box(s*.38,.58,1.225,.15,.09,.04,0xffffff)}
 const T0=z=>[[-.56,1.79,z],[-.5,1.86,z],[.5,1.86,z],[.56,1.79,z]];b.loft([T0(-.94),T0(1.08)],0xf4f2ea);b.quad([-.56,1.79,-.94],[.56,1.79,-.94],[.56,1.79,1.08],[-.56,1.79,1.08],0xd9d6cc)
 for(const s of [-1,1]){b.box(s*.2,.95,1.02,.26,.62,.24,s<0?0x7c2a26:0x1f3f66,-.12);for(let i=0;i<4;i++)b.stav([s*.2+(i-1.5)*.05,1.2,1.04],[s*.2+(i-1.5)*.06,1.44+.05*(i%2),1.1],.016,.016,0xb4babf)}
 b.box(0,.62,1.05,.9,.06,.3,0x1a1c20)}
function moppeKaross(b,l,q,c){
 b.loft([[-.2,.46,.13],[.02,.62,.15],[.3,.74,.17],[.7,.78,.13],[.86,.76,.07]].map(([z,y,w])=>[[-w,.4+(z>.4?.18:0),z],[-w,y,z],[w,y,z],[w,.4+(z>.4?.18:0),z]]),c)
 b.box(0,.83,.36,.26,.1,.72,0x17191c);b.box(0,.33,-.18,.3,.06,.44,0x2a2e34);b.loft([[-.42,.34,.2],[-.52,.7,.19],[-.56,.98,.12]].map(([z,y,w])=>[[-w,y,z+.05],[0,y,z-.05],[w,y,z+.05]]),c,false)
 b.stav([0,.36,-.7],[0,1.08,-.5],.06,.06,0x6c7278);for(const s of [-1,1]){b.stav([s*.075,.29,-.7],[s*.06,.72,-.6],.03,.03,0x9aa1a6);b.stav([s*.06,1.09,-.5],[s*.32,1.12,-.42],.032,.032,0x1a1c20);b.stav([s*.18,1.13,-.46],[s*.24,1.32,-.5],.014,.014,0x1a1c20);b.box(s*.26,1.34,-.5,.12,.08,.02,0x1a1c20);b.stav([s*.09,.29,.62],[s*.1,.62,.5],.035,.035,0x9aa1a6)}
 b.box(0,.56,-.71,.13,.03,.42,c);b.box(0,.62,.66,.14,.03,.36,c);b.stav([.13,.3,.1],[.14,.36,.78],.07,.07,0x9aa1a6);b.box(0,.38,.18,.22,.2,.34,0x3a3f45);b.box(0,1.0,-.6,.17,.16,.12,c)
 l.box(0,1.0,-.665,.13,.12,.02,0xfff6da);q.box(0,.73,.87,.14,.07,.04,0xffffff);b.box(0,.6,.88,.16,.13,.015,0xf4f3ec)}
// ---- cykeln: ram, hjul som snurrar, vevparti. Pedalernas läge räknas av pedal(ph, sida).
export const VEV=[0,.29,-.02],SADEL=.95
export const pedal=(ph,s)=>[s*.12,VEV[1]+.17*Math.sin(ph+(s>0?0:Math.PI)),VEV[2]+.17*Math.cos(ph+(s>0?0:Math.PI))]
export function cykel(c,typ=0){   // framåt är +z här, som på gubbarna i life.js
 const m=new T.Group(),G=spara('cy'+c+typ,()=>{const b=new Bygg(),V=[0,.29,-.02],bak=[0,.34,-.5],fram=[0,.34,.56],sad=[0,.84,-.2],styr=[0,.86,.4],DK=0x1b1d21
  b.stav(V,sad,.036,.036,c);b.stav(V,[0,.72,.42],.042,.042,c);b.stav(typ?[0,.5,-.1]:[0,.76,-.17],[0,.8,.405],.036,.036,c);b.stav([0,.7,.43],styr,.045,.045,c);b.stav(sad,[0,.92,-.22],.026,.026,0xb4babf)
  for(const s of [-1,1]){b.stav([s*.05,.29,-.04],[s*.06,.34,-.5],.02,.02,c);b.stav([s*.03,.76,-.19],[s*.06,.34,-.5],.018,.018,c);b.stav([s*.05,.7,.44],[s*.055,.34,.56],.024,.024,c)}
  b.stav(styr,[0,1.0,.37],.028,.028,0xb4babf);for(const s of [-1,1]){b.stav([0,1.0,.37],[s*.19,1.05,.33],.024,.024,0xb4babf);b.stav([s*.19,1.05,.33],[s*.27,1.05,.2],.024,.024,0xb4babf);b.stav([s*.265,1.05,.22],[s*.28,1.05,.12],.036,.036,DK)}
  b.loft([[-.4,.09],[-.3,.1],[-.16,.045],[-.02,.03]].map(([z,w])=>[[-w,.915,z],[-w,.95,z],[w,.95,z],[w,.915,z]]),DK)
  const st=(z0,a0,a1)=>{let p=null;for(let i=0;i<=7;i++){const a=a0+(a1-a0)*i/7,q=[0,.34+.375*Math.sin(a),z0+.375*Math.cos(a)];if(p)b.stav(p,q,.06,.012,typ?DK:c);p=q}};st(-.5,.6,2.9);st(.56,.5,2.2)
  b.box(0,.76,-.6,.15,.02,.38,DK);for(const s of [-1,1])b.stav([s*.06,.75,-.62],[s*.06,.36,-.5],.012,.012,DK);b.stav([.05,.3,-.04],[.05,.36,-.5],.012,.05,0x35393e)
  if(typ){b.box(0,.93,.6,.36,.24,.26,0x9a7748);b.box(0,1.03,.6,.31,.05,.21,0x4a3823)}return b.geo()});nat(G,LACK,m)
 const hg=spara('cyh',()=>{const b=new Bygg(),n=20;for(let i=0;i<n;i++){const a=i/n*6.2832,d=(i+1)/n*6.2832,p=(r,t)=>[0,r*Math.sin(t),r*Math.cos(t)];b.stav(p(.33,a),p(.33,d),.034,.03,RUB);b.stav(p(.308,a),p(.308,d),.022,.014,0xb4babf);if(i%2)b.stav([0,0,0],p(.3,a),.005,.005,0xc4cacf)}b.skiva(0,0,0,.03,.09,0x8d9499,8);return b.geo()})
 const hj=[-.5,.56].map(z=>{const h=nat(hg,MATT,m);h.position.set(0,.34,z);return h})
 const vev=nat(spara('cyv',()=>{const b=new Bygg();b.skiva(.05,0,0,.09,.012,0x3a3f45,12);b.stav([.075,0,0],[.075,0,.17],.018,.026,0x9aa1a6);b.stav([-.075,0,0],[-.075,0,-.17],.018,.026,0x9aa1a6);return b.geo()}),MATT,m);vev.position.set(...VEV)
 const ped=[1,-1].map(()=>nat(spara('cyp',()=>{const b=new Bygg();b.box(0,0,0,.09,.022,.08,0x1b1d21);return b.geo()}),MATT,m,false))
 const lyk=new Bygg();lyk.box(0,.92,.45,.05,.05,.04,0xfff6da).box(0,.7,-.8,.05,.05,.02,0xff2a1a);nat(spara('cyl',()=>lyk.geo()),LYS,m,false)
 m.userData.tramp=(ph,rull)=>{vev.rotation.x=-ph;ped[0].position.set(...pedal(ph,1));ped[1].position.set(...pedal(ph,-1));for(const h of hj)h.rotation.x=rull};m.userData.tramp(0,0)
 return m}
