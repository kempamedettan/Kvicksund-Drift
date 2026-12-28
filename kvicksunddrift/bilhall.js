// William 0.229: Bilsalongen, den exklusiva bilhandlaren i Xtreme Cargos hus vid riksväg 56. Orange hus med glas mot vägen och en stor
// glasport åt söder som alltid står öppen. Alla bilar står uppradade i hallen med en skylt var. Man går fram till skylten och köper bilen (E).
// platser.js bygger huset (bilhall), life.js ställer in bilarna (bilsalong), game.js sköter köpet (bilInit, KVBILAR.label, use, tick).
// f = längs huset åt norr, r = åt öster (bort från vägen), h = uppåt från golvet.
import {vehicles} from './garage.js'
import {BILPRIS,BILRACE} from './racing.js'
const {cos,sin,hypot,PI,atan2,max}=Math
const HUS=[-223.64,-1426.01,-1.6423],L=60,W=18,H=6.6,PORT=4.2
const at=(f,r)=>[HUS[0]+cos(HUS[2])*f-sin(HUS[2])*r,HUS[1]+sin(HUS[2])*f+cos(HUS[2])*r]
// Fakta på skyltarna. Priset och racinglevel står i racing.js, toppfarten i garage.js. bil -> [hästkrafter, 0–100 km/h, drivning, färg i hallen]
const FAKTA={0:[165,'7,4 s','Framhjulsdrift','#ed3925'],1:[510,'3,3 s','Bakhjulsdrift','#fab623'],2:[190,'9,8 s','Fyrhjulsdrift','#2f6f4f'],3:[210,'6,6 s','Bakhjulsdrift','#a47aea'],
 4:[620,'2,6 s','Fyrhjulsdrift, el','#f0f3f5'],5:[240,'14,2 s','Bakhjulsdrift','#e08a1e'],6:[320,'4,4 s','Fyrhjulsdrift','#2055cd'],7:[345,'6,1 s','Bakhjulsdrift','#d87632'],
 8:[540,'19 s','Bakhjulsdrift','#2964d8'],9:[770,'2,9 s','Bakhjulsdrift','#c4fc37'],11:[420,'3,6 s','Fyrhjulsdrift','#28c7b2']}
// bil, f, r, vridning från husets riktning. Nosen pekar in mot gången och ut mot porten
const V=2.27,S=[-22.5,-13.5,-4.5,4.5,14]
const PLATS=[[9,S[0],-5.2,V],[1,S[1],-5.2,V],[4,S[2],-5.2,V],[11,S[3],-5.2,V],[6,S[4],-5.2,V],
 [0,S[0],5.2,-V],[3,S[1],5.2,-V],[2,S[2],5.2,-V],[7,S[3],5.2,-V],[5,S[4],6,PI],[8,24,.5,PI/2]]
// skylten står vid nosen, vid gången: [f, r, vridning] och platsen där man läser den
const SKYLT=PLATS.map(([m,f,r])=>m===8?[21,-4.2,PI]:[f-3.7,Math.sign(r)*3.1,PI-Math.sign(r)*.45])
export const BILHALL={hus:HUS,at,y:0,port:at(-L/2,0),ut:[...at(-L/2-9,.5),HUS[2]+PI],lada:(x,z)=>{const u=x-HUS[0],v=z-HUS[1],c=cos(HUS[2]),s=sin(HUS[2]);return [u*c+v*s,v*c-u*s]}}
const ORANGE=0xe86f16,OR2=0xc9590c,SVART=0x1d1f23,GOLV=0xd5d7d8,LED=0xfff1d8

export function bilhall(D,{site,span,area,labels,GLANTOR}){
 const [x,z,a]=HUS,h0=D.houses.find(h=>hypot(h[0]-x,h[1]-z)<1);if(!h0)return
 h0.open=h0.bilhall=true
 const [lo,hi]=span(D,x,z,a,L+1,W+1),y0=hi+.1,S=site(x,z,a,y0,D),{b,wall,pad,room,light,sign,solid,glass,glow,cyl}=S,djup=y0-lo+.5
 BILHALL.y=y0
 GLANTOR.push([at(-46,-11),at(32,-11),at(32,11),at(-46,11)])
 b(0,0,-.1-djup/2,L+.3,djup,W+.3,0x6b6d70);b(0,0,-.05,L,.1,W,GOLV);pad(0,0,L,W,0);room(0,0,L-.4,W-.4)
 for(let f=-27;f<30;f+=3)b(f,0,.003,.03,.004,W-.4,0xb9bcbe);for(const r of [-6,-3,0,3,6])b(0,r,.003,L-.4,.004,.03,0xb9bcbe)
 // mot vägen: glas från golv till tak nästan hela vägen. Söder: porten i mitten med glas på sidorna
 const g=[];for(let i=0;i<17;i++)g.push([-29.2+i*3.44,-29.2+i*3.44+3.3,.35,5.3])
 wall(-L/2,-W/2,L/2,-W/2,H,ORANGE,g,0xf2efe9,-1,.3,SVART)
 wall(-L/2,-W/2,-L/2,W/2,H,ORANGE,[[-8.5,-PORT-.25,.35,5.3],[-PORT,PORT,0,5.3,'open'],[PORT+.25,8.5,.35,5.3]],0xf2efe9,-1,.3,SVART)
 wall(L/2,-W/2,L/2,W/2,H,ORANGE,[],0xf2efe9,1,.3);wall(-L/2,W/2,L/2,W/2,H,ORANGE,[],0xf2efe9,1,.3)
 for(let f=-28;f<=28;f+=4)b(f,W/2+.2,H/2,.18,H,.12,OR2)
 // porten: karm och fyra glasblad som är skjutna åt sidorna framför fönstren
 for(const k of [-1,1]){b(-L/2,k*PORT,2.7,.5,5.4,.2,SVART)
  for(const [i,r] of [[0,PORT+1.1],[1,PORT+3.15]]){const f=-L/2-.28-i*.12;glass(f,k*r,2.65,.04,5.1,2);for(const h of [.12,2.65,5.2])b(f,k*r,h,.07,.1,2.05,SVART);for(const e of [-1,1])b(f,k*r+e,2.65,.07,5.2,.09,SVART);b(f-.06,k*r-k*.75,1.2,.06,.7,.05,0xd8dadd)}}
 b(-L/2-.35,0,5.42,.5,.24,17.6,SVART)
 // uppfart och plattor framför porten
 {const m=S.ground(-L/2-3,0),d=max(.06,-m);pad(-L/2-1.55,0,3,9,-d,-.01);b(-L/2-1.55,0,-d/2-.12,3.02,.22,9,0x8e9092,0,atan2(d,3))}
 area([at(-44,-8.6),at(-30.2,-8.6),at(-30.2,8.6),at(-44,8.6)],.045,0x55585c)
 for(const r of [-PORT-.6,PORT+.6])for(let f=-42;f<-31;f+=2.5){const y=S.ground(f,r);cyl(f,r,y+.3,.07,.6,SVART);glow(f,r,y+.62,.15,.06,.15,LED)}
 // tak, takfot och skyltar
 b(0,0,H+.2,L+1.4,.4,W+1.4,SVART);b(0,0,H-.04,L-.5,.06,W-.5,0xf4f2ee);b(0,0,H+.44,L+.6,.1,W+.6,0x33363b)
 for(const [f,r,w,d] of [[0,-W/2-.72,L+1.4,.04],[-L/2-.72,0,.04,W+1.4]])glow(f,r,H+.04,w,.07,d,0xffb060)
 b(-6,-W/2-.62,H+1.15,19,1.7,.2,SVART);sign('BILSALONGEN',-6,-W/2-.74,H+1.15,18,1.45,2,'#1d1f23','#ffb347')
 b(-L/2-.62,0,H+1.05,.2,1.5,13,SVART);sign('BILSALONGEN',-L/2-.74,0,H+1.05,12.4,1.25,-1,'#1d1f23','#ffb347')
 sign('ÖPPET',-L/2-.42,PORT+1.1,2.7,1.2,.42,-1,'#e86f16','#ffffff')
 // ljus: rader av lysrör i taket
 for(const r of [-5.4,0,5.4]){b(0,r,H-.1,L-4,.07,.5,0x2a2d31);for(let f=-26;f<=26;f+=4)glow(f,r,H-.15,3.4,.03,.28,0xfffaf0)}
 for(const f of [-24,-12,0,12,24])light(f,0,H-1,0xfff0dc,1.15)
 // plattformen under varje bil, med en ljusslinga runt kanten
 for(const [m,f,r,v] of PLATS){const [l,w]=m===8?[11.4,4]:m===5?[9.9,4]:m===2||m===7?[6.4,3.2]:[5.5,2.9]
  S.b(f,r,.05,l,.1,w,0x23262a,0,0,v);for(const k of [-1,1]){const p=(u,t)=>[f+cos(v)*u-sin(v)*t,r+sin(v)*u+cos(v)*t]
   b(...p(0,k*w/2),.075,l,.05,.03,ORANGE,0,0,v);b(...p(k*l/2,0),.075,.03,.05,w,ORANGE,0,0,v)}
  solid(f,r,l-.5,w-.4,v)}
 for(const [f,r,v] of SKYLT){b(f,r,.03,.5,.06,.7,SVART,0,0,v);b(f,r,.5,.07,.95,.12,0x9a9ea3,0,0,v);b(f,r,1.5,.06,1.32,1.12,SVART,0,0,v);solid(f,r,.35,.8,v)}
 // disken, soffan och växter
 b(-27,7.2,.55,2.6,1.1,.8,SVART);b(-27,7.15,1.13,2.8,.07,1,0xd9a86c);b(-27,6.78,.55,2.6,.08,.03,ORANGE);solid(-27,7.2,2.7,1);b(-26.4,7.3,1.36,.5,.36,.05,0x15171a);b(-26.4,7.3,1.18,.1,.1,.1,0x55585c)
 b(-27.2,-7.4,.32,2.6,.36,.9,0x2b2e33);b(-27.2,-7.8,.72,2.6,.6,.2,0x2b2e33);for(const k of [-1.2,1.2])b(-27.2+k,-7.4,.52,.2,.3,.9,0x2b2e33);solid(-27.2,-7.5,2.7,1);cyl(-27.2,-6.2,.34,.5,.05,0xd9a86c);cyl(-27.2,-6.2,.17,.05,.34,SVART)
 for(const [f,r] of [[-29,-5.4],[-29,5.4],[28.6,-7.8],[28.6,7.8],[19,-7.6]]){cyl(f,r,.3,.3,.6,0x33363b);S.s(f,r,1.15,.9,1.3,.9,0x4b7a45);S.s(f+.15,r-.1,1.7,.6,.8,.6,0x5c8f52);solid(f,r,.6,.6)}
 labels.push(['Bilsalongen',...at(-20,0)])
}

// ---------------------------------------------------------------- bilarna och skyltarna i hallen
let A=null
export const bilInit=a=>{A=a}
const las=m=>{const G=globalThis.KVGARAGE;if(m===8)return G?.open(8)?'DIN':'Klara 5 lastbilsuppdrag';return G?.open(m)?m===0?'INGÅR':'DIN':''}
function ritaSkylt(c,m,st){
 const v=vehicles[m],[hk,noll,driv]=FAKTA[m],w=512,h=600
 c.fillStyle='#17191d';c.fillRect(0,0,w,h);c.fillStyle='#e86f16';c.fillRect(0,0,w,12)
 c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#fff';c.font='italic 900 62px Arial';c.fillText(v[0],30,88,w-60)
 c.fillStyle='#a9b0b8';c.font='26px Arial';c.fillText(v[1].split('•')[0].trim(),32,126,w-60)
 c.fillStyle='#e86f16';c.font='900 96px Arial';c.fillText(String(hk),30,238);const b=c.measureText(String(hk)).width;c.fillStyle='#fff';c.font='bold 34px Arial';c.fillText('hästkrafter',44+b,238,w-74-b)
 const rad=(t,s,y)=>{c.fillStyle='#8e959d';c.font='27px Arial';c.textAlign='left';c.fillText(t,32,y);c.fillStyle='#fff';c.font='bold 29px Arial';c.textAlign='right';c.fillText(s,w-32,y,300);c.fillStyle='#30343a';c.fillRect(32,y+14,w-64,2)}
 rad('Toppfart',v[3]+' km/h',296);rad('0–100 km/h',noll,346);rad('Drivning',driv,396)
 if(BILRACE[m])rad('Kräver','racinglevel '+BILRACE[m],446);else if(m===4)rad('Kräver','270 km/h i kameran',446)
 c.fillStyle=st?'#2f9e5b':'#e86f16';if(m===8&&st!=='DIN')c.fillStyle='#4a5058';c.fillRect(0,h-112,w,112);c.textAlign='center';c.fillStyle='#fff'
 c.font='900 '+(st.length>8?38:62)+'px Arial';c.fillText(st||BILPRIS[m].toLocaleString('sv-SE')+' kr',w/2,h-(st.length>8?42:34),w-40)
}
// En bil som bara står: allt som inte syns tas bort och delarna slås ihop till några få, så att elva bilar inte blir tungt att rita
export function slaIhop(T,g){
 g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),grupper=new Map(),M=new T.Matrix4(),N=new T.Matrix3(),v=new T.Vector3(),ut=new T.Group()
 g.traverseVisible(o=>{if(!o.isMesh||Array.isArray(o.material))return;const m=o.material;if(m.opacity<.02)return
  const enkel=!m.map&&!m.transparent&&!m.alphaMap,ny=[m.type,m.side,m.flatShading,enkel?'':m.uuid,m.emissive?.getHex(),(m.roughness*5|0),(m.metalness*5|0),(m.shininess/20|0)].join()
  let q=grupper.get(ny);if(!q)grupper.set(ny,q={m,enkel,p:[],n:[],u:[],c:[]})
  const G=o.geometry,P=G.attributes.position,NO=G.attributes.normal,U=G.attributes.uv,C=m.vertexColors&&G.attributes.color,ix=G.index,k=m.color||{r:1,g:1,b:1}
  M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);const flip=M.determinant()<0,n=ix?ix.count:P.count
  for(let i=0;i<n;i+=3)for(const d of flip?[0,2,1]:[0,1,2]){const j=ix?ix.getX(i+d):i+d
   v.fromBufferAttribute(P,j).applyMatrix4(M);q.p.push(v.x,v.y,v.z)
   if(NO){v.fromBufferAttribute(NO,j).applyMatrix3(N).normalize();q.n.push(v.x,v.y,v.z)}else q.n.push(0,1,0)
   U?q.u.push(U.getX(j),U.getY(j)):q.u.push(0,0)
   const cr=C?C.getX(j):1,cg=C?C.getY(j):1,cb=C?C.getZ(j):1;enkel?q.c.push(k.r*cr,k.g*cg,k.b*cb):q.c.push(cr,cg,cb)}})
 for(const q of grupper.values()){const G=new T.BufferGeometry();for(const [n,l,s] of [['position',q.p,3],['normal',q.n,3],['uv',q.u,2],['color',q.c,3]])G.setAttribute(n,new T.Float32BufferAttribute(l,s))
  const m=q.m.clone();m.vertexColors=true;if(q.enkel)m.color.set(0xffffff);const x=new T.Mesh(G,m);x.receiveShadow=true;ut.add(x)}
 return ut
}
export function bilsalong({T,scene}){
 const G=new T.Group();G.visible=false;scene.add(G)
 const ledig=()=>PLATS.findIndex((_,i)=>!bilar[i]),bilar=[];let skyltar=null,sig='',saljare=null,vantar=0,halsad=0
 const lagg=i=>{const [m,f,r,v]=PLATS[i],L=globalThis.KVlastModell?.([0,m,FAKTA[m][3],'SALONG',globalThis.KVKIT.DEF]);if(!L)return
  if(L.ne)L.ne.material.opacity=0
  const sp=vehicles[m];L.g.position.set(0,0,0);L.g.rotation.set(0,0,0);L.g.scale.set(sp[10],sp[9],sp[8]);const g=new T.Group();g.add(slaIhop(T,L.g));L.g.removeFromParent()
  g.children[0].scale.set(sp[10],sp[9],sp[8]);const [x,z]=at(f,r);g.position.set(x,BILHALL.y+.105,z);g.rotation.y=-(HUS[2]+v)-PI/2;G.add(g);bilar[i]=g}
 const gorSkyltar=()=>{skyltar=SKYLT.map(([f,r,v],i)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=600;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  const m=new T.Mesh(new T.PlaneGeometry(1.06,1.24),new T.MeshBasicMaterial({map:t})),[x,z]=at(f+cos(v)*.045,r+sin(v)*.045);m.position.set(x,BILHALL.y+1.5,z);m.rotation.y=PI/2-(HUS[2]+v);G.add(m);return {cv,t,m:PLATS[i][0]}})}
 globalThis.KVBILAR={BILHALL,SKYLT,PLATS,bilar,
  label(){if(!A||!G.visible||!A.P.park)return '';const i=narmast();return i<0?'':(globalThis.KVGARAGE.open(PLATS[i][0])||PLATS[i][0]===8?'Titta på ':'Köp ')+vehicles[PLATS[i][0]][0]},
  use(l){if(!l||l!==this.label())return false;visa(PLATS[narmast()][0]);return true},
  tick(dt,P){
   const d=hypot(P.x-HUS[0],P.z-HUS[1]);G.visible=d<170;if(d>260)return
   // en bil i taget, så att det inte hackar när man kör förbi
   if((vantar-=dt)<0){vantar=.12;const i=ledig();if(i>=0)lagg(i)}
   if(d>90)return
   if(!skyltar)gorSkyltar()
   const s=PLATS.map(q=>las(q[0])).join('|');if(s!==sig){sig=s;for(const q of skyltar){ritaSkylt(q.cv.getContext('2d'),q.m,las(q.m));q.t.needsUpdate=true}}
   if(!saljare&&globalThis.KVrider){saljare=KVrider();saljare.dress(['#1c1f26','#1c1f26','#15161a',null,'knappar','3.0.1','184.80.1.1.1']);const [x,z]=at(-27.2,7.95);saljare.g.position.set(x,BILHALL.y+.02,z);G.add(saljare.g)}
   if(saljare){saljare.g.visible=true;const p=saljare.g.position,n=hypot(P.x-p.x,P.z-p.z);const [x,z]=n<14?[P.x,P.z]:at(-27,0);saljare.g.rotation.order='YXZ';saljare.g.rotation.y=atan2(x-p.x,z-p.z)
    const nu=performance.now();if(P.park&&n<9&&nu>halsad&&inne(P)){halsad=nu+240000;globalThis.KVspeak?.(saljare,'Välkommen till Bilsalongen! Gå fram till en skylt om du ser något du gillar.',5200)}}
  }}
}
const inne=P=>{const [f,r]=BILHALL.lada(P.x,P.z);return Math.abs(f)<L/2&&Math.abs(r)<W/2}
function narmast(){const P=A.P,[f,r]=BILHALL.lada(P.x,P.z);if(!inne(P))return -1;let b=-1,bd=2.3;SKYLT.forEach(([u,v,q],i)=>{const d=hypot(f-u-cos(q)*.8,r-v-sin(q)*.8);if(d<bd){bd=d;b=i}});return b}
function visa(m){
 const G=globalThis.KVGARAGE,[hk,noll,driv]=FAKTA[m],fakta=hk+' hästkrafter, '+vehicles[m][3]+' km/h, 0–100 på '+noll+'. '+driv+'.',hej={t:'Tack, jag tittar bara',h:'',go:A.stang}
 if(m===8)return A.val(vehicles[m][0],fakta+(G.open(8)?' Den är din.':' Den säljs inte. Du får den när du har klarat 5 lastbilsuppdrag för Olles åkeri.'),[hej])
 if(G.open(m))return A.val(vehicles[m][0],fakta+' Den här har du redan.',[{t:'Kör ut den',h:'',go:()=>ut(m)},hej])
 const sp=G.sparr(m),fattig=A.kr()<BILPRIS[m]
 A.val(vehicles[m][0],fakta+(sp?' Du får köpa den när du har '+sp+'.':fattig?' Du har '+A.kr()+' kr, så det räcker inte riktigt än.':''),[{t:'Köp den',h:BILPRIS[m]+' kr',av:!!sp||fattig,go(){if(!G.kop(m))return A.stang();A.val(vehicles[m][0],'Grattis till din nya '+vehicles[m][0]+'! Nyckeln är din. Den finns alltid i ditt garage.',[{t:'Kör ut den nu',h:'',go:()=>ut(m)},{t:'Den får stå i garaget',h:'',go:A.stang}])}},hej])
}
function ut(m){A.stang();const [x,z,a]=BILHALL.ut,fel=A.ut(m,{x,z,a});A.notify(fel||'Din '+vehicles[m][0]+' står utanför porten',3)}
