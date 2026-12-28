// William 0.163: garaget i ICAs baksida. Där tar man fram sina bilar. Portarna rullar upp när någon kommer nära, och det räknas ut från
// allas lägen, så att alla ser dem öppna samtidigt. Micke står vid bänken och ger tips.
//
// bygg(D,K) körs i platser.js (allt som står still), init och tick i game.js (portarna och Micke). Rummet i ICA-husets mått: f längs
// huset, r ut mot baksidan. Väggarna runt om lämnar plats för rummet i world.js (type===1) och i ica(D) i platser.js.
const {cos,sin,hypot,PI,min,max,abs,atan2}=Math
export const RUM={f0:-3.3,f1:9.3,r0:3,r1:14.8,h:3.72,port:[0,6],bredd:5.3,hojd:3.5}
const G={x:0,z:0,a:0,y:0},portar=[{o:0},{o:0}]
const ut=(f,r)=>[G.x+cos(G.a)*f-sin(G.a)*r,G.z+sin(G.a)*f+cos(G.a)*r]
const TIPS=['Tappar du bort din bil kan du alltid ringa mig, så kommer jag med bilen.','Kör in med nosen genom porten, så tar vi hand om resten.',
 'Bilen är lagad och tvättad när du åker härifrån. Repa den inte!','Din egen bil syns på kartan. Tryck M så hittar du den.',
 'Fälgar, neon och dekaler? Allt sånt fixar vi här på Kvickan Customs.','Fastnar du med bilen? Vänta fem sekunder, så står den på vägen igen.',
 'Snor någon din bil? Ring mig, så ordnar jag en ny. Den kostar dock en slant.','Cyklar och mopeder får du hitta själv. Jag kan bara bilar.',
 'Rör inget på bänken. Det ser rörigt ut, men jag har koll.','Provkör gärna. Men inte inne på ICA den här gången.']
const KLADER=['#e08a1e','#27405e','#22262a','#1c3f7a',null,'0.1','181.86.1.1.0']   // samma som i mekaniker.js

export function bygg(D,house,S){
 const [x,z,,,a]=house;Object.assign(G,{x,z,a,y:S.y0})
 const {b,cyl,solid,light,sign,glow,ground}=S,R=RUM,W=R.f1-R.f0,L=R.r1-R.r0,fm=(R.f0+R.f1)/2,rm=(R.r0+R.r1)/2,H=R.h
 const VAGG=0x23282d,LIST=0xf0b429,STAL=0x8b9399,TURK=0x2fe0d0
 globalThis.KVGAR={x:ut(fm,rm)[0],z:ut(fm,rm)[1],a:a+PI/2,djup:L/2,bredd:W/2,rutor:R.port.map(f=>{const [u,v]=ut(f,8.7);return {x:u,z:v}}),
  utanfor:{x:ut(5,22)[0],z:ut(5,22)[1]}}
 // väggar, tak och golv
 b(fm,R.r0+.05,H/2,W,H,.1,VAGG);b(R.f0+.05,rm,H/2,.1,H,L,VAGG);b(R.f1-.05,rm,H/2,.1,H,L,VAGG);b(fm,rm,H+.05,W,.1,L,0x15181b)
 const n=12,m=11;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const f=R.f0+(i+.5)*W/n,r=R.r0+(j+.5)*(L+.35)/m;b(f,r,ground(f,r)+.012,W/n+.01,.03,(L+.35)/m+.01,(i+j)%2?0x33383e:0xc9ced1)}
 for(const f of R.port)for(const k of [-1.55,1.55])b(f+k,9.2,ground(f+k,9.2)+.032,.1,.012,8.4,LIST)   // rutorna där bilen står
 // portarnas karm, lampor över dem och lysande lister runt rummet
 for(const f of [R.f0+.2,3,R.f1-.2]){b(f,R.r1+.03,H/2,f===3?.7:.64,H,.3,0x343a40);solid(f,R.r1,f===3?.7:.64,.3);b(f,R.r1+.2,1.2,.16,2.4,.05,LIST);for(let i=0;i<4;i++)b(f,R.r1+.225,.3+i*.6,.17,.24,.02,0x15181b)}
 b(fm,R.r1+.03,(R.hojd+3.87)/2,W,3.87-R.hojd,.3,0x343a40)
 glow(R.f0+.12,rm,2.9,.05,.07,L-.4,TURK);glow(R.f1-.12,rm,2.9,.05,.07,L-.4,TURK);glow(fm,R.r0+.12,2.9,W-.4,.07,.05,TURK)
 for(const f of [-1.6,1.6,4.4,7.6])for(const r of [6,11.4])glow(f,r,H-.04,.16,.05,4,0xffffff)
 light(0,8.5,H-.5,0xf2f8ff,1.25);light(6,8.5,H-.5,0xf2f8ff,1.25);light(3,R.r1+1.6,3.4,0xffe2b8,.8)
 sign('KVICKAN CUSTOMS',3,R.r0+.13,3.25,4.6,.5,0,'#15181b','#d6ff36');sign('KVICKAN CUSTOMS',3.35,18.07,4.23,6.6,.87,0,'#15181b','#d6ff36')
 // sprayburken på skylten
 {const f=-.55,r=18.16,y=4.3;b(f,r,y,1.02,1.16,.1,0x15181b);cyl(f-.1,r+.1,y-.12,.2,.62,0xd6ff36);cyl(f-.1,r+.1,y+.23,.15,.1,0xc9ced2);cyl(f-.1,r+.1,y+.33,.08,.12,0xffffff);b(f-.1,r+.31,y-.1,.3,.2,.02,0x15181b);for(const [u,v,l] of [[.17,.36,.07],[.27,.44,.08],[.28,.31,.08],[.4,.5,.1],[.41,.36,.1],[.41,.23,.1]])b(f+u,r+.12,y+v,l,l,.04,0xff4fb8)}
 // racerränder på väggarna
 for(const f of [R.f0+.115,R.f1-.115]){b(f,rm,1.32,.03,.34,L-.3,LIST);b(f,rm,1.02,.03,.1,L-.3,0xe9ecec)}
 // bänken längst in med verktygstavla, skruvstäd, verktygsvagn och kylskåp
 b(3,R.r0+.62,.46,5.4,.9,.75,0x3c454c);b(3,R.r0+.64,.94,5.6,.07,.9,0xa9794a);solid(3,R.r0+.62,5.6,.95)
 for(let i=0;i<6;i++){b(.75+i*.9,R.r0+1.01,.5,.82,.7,.03,i%2?0xb5352b:0xd8dcdc);b(.75+i*.9,R.r0+1.04,.72,.4,.04,.03,STAL)}
 b(3,R.r0+.13,1.92,5.2,1.35,.05,0x2c5b8a)
 for(let i=0;i<14;i++){const f=.65+i*.36,l=.34+(i*7%5)*.12;b(f,R.r0+.18,2.4-l/2,.06,l,.03,[0xd8dcdc,0xb5352b,0xf0b429,0x1b1d20][i%4]);b(f,R.r0+.18,2.42,.15,.09,.035,0xc9ced2)}
 b(1.2,R.r0+.6,1.06,.3,.18,.24,0x2a2f36);b(1.2,R.r0+.78,1.12,.08,.1,.3,STAL);b(4.9,R.r0+.6,1.1,.5,.26,.3,0xb5352b);b(4.9,R.r0+.6,1.26,.3,.04,.05,0x1b1d20)
 cyl(3.9,R.r0+.55,1.05,.05,.16,0xf4f4f0);cyl(4.1,R.r0+.7,1.05,.05,.16,0x2fe0d0)
 b(-2.6,R.r0+.55,.95,.85,1.9,.8,0xd3121f);b(-2.6,R.r0+.97,1.15,.7,1.35,.04,0x9fc3d6);solid(-2.6,R.r0+.55,.9,.85);sign('LÄSK',-2.6,R.r0+1,1.96,.72,.2,0,'#ffffff','#d3121f')
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)cyl(-2.86+j*.17,R.r0+.99,.72+i*.42,.05,.22,[0xe3000f,0xf0b429,0x2f7d32,0x1f5fa8][(i+j)%4])
 // däckställ på ena väggen, fälgar med lysande ringar på den andra
 for(let i=0;i<3;i++){b(R.f1-.45,6.1,.5+i*.95,.6,.05,3.4,STAL);for(let j=0;j<8;j++)cyl(R.f1-.46,4.65+j*.41,.88+i*.95,.34,.3,0x1b1d20,PI/2)}
 for(const r of [4.4,7.8])b(R.f1-.45,r,1.35,.6,2.7,.06,STAL);solid(R.f1-.45,6.1,.7,3.5)
 for(let j=0;j<4;j++){const r=6+j*1.75;cyl(R.f0+.16,r,2.1,.4,.1,0x15181b,0,PI/2);cyl(R.f0+.2,r,2.1,.3,.1,[0xc9a24a,0xd9dcdc,0xc8231a,0x2964d8][j],0,PI/2);for(let i=0;i<5;i++){const v=i*PI*.4;b(R.f0+.27,r+sin(v)*.16,2.1+cos(v)*.16,.03,.3,.05,0x15181b,v)}}
 // en skinnsoffa av gamla bilsäten och ett bord av ett däck
 b(R.f0+.62,5.3,.3,.8,.34,1.9,0x7a2020);b(R.f0+.3,5.3,.72,.22,.66,1.9,0x8c2828);for(const k of [-1,1])b(R.f0+.62,5.3+k*.98,.42,.8,.5,.14,0x1b1d20);solid(R.f0+.6,5.3,.85,2.1)
 for(const [f,c] of [[R.f0+.5,0x2c5b8a],[R.f0+1.15,0xf0b429]]){cyl(f,13.7,.45,.29,.9,c);cyl(f,13.7,.66,.3,.05,0xe9ecec);solid(f,13.7,.55,.55)}
 solid(fm,R.r0,W,.2)
}
const KVICAGAR=globalThis.KVICAGAR={
 // var i rummet är punkten? null utanför
 inne(x,z,kant=.2){const dx=x-G.x,dz=z-G.z,f=dx*cos(G.a)+dz*sin(G.a),r=dz*cos(G.a)-dx*sin(G.a);return G.y&&f>RUM.f0+kant&&f<RUM.f1-kant&&r>RUM.r0+kant&&r<RUM.r1-kant?[f,r]:null},
 // hur många meter utanför porten är punkten? null om den inte är framför någon port
 port(x,z){const dx=x-G.x,dz=z-G.z,f=dx*cos(G.a)+dz*sin(G.a),r=dz*cos(G.a)-dx*sin(G.a);return G.y&&r-RUM.r1>-3&&r-RUM.r1<8&&RUM.port.some(p=>abs(f-p)<RUM.bredd/2-.1)?r-RUM.r1||.001:null},
 stopp(x,z){const dx=x-G.x,dz=z-G.z,r=dz*cos(G.a)-dx*sin(G.a);if(!G.y||abs(r-RUM.r1)>.25)return false
  const f=dx*cos(G.a)+dz*sin(G.a);return portar.some((p,i)=>p.o<.6&&abs(f-RUM.port[i])<RUM.bredd/2+.05)},
 // bilkameran: är bilen inne, eller precis på väg ut, hålls kameran kvar i rummet i stället för att hamna i väggen
 kamera(p,x,z,h){
  if(!G.y||hypot(x-G.x,z-G.z)>32||!KVICAGAR.inne(x,z,-.4)&&!KVICAGAR.inne(x-(p.x-x)*-.5,z-(p.z-z)*-.5,0))return
  const dx=p.x-G.x,dz=p.z-G.z,r=dz*cos(G.a)-dx*sin(G.a);if(r>RUM.r1+.4)return
  const f=max(RUM.f0+.5,min(RUM.f1-1,dx*cos(G.a)+dz*sin(G.a))),q=max(RUM.r0+1.3,r);[p.x,p.z]=ut(f,q);p.y=min(p.y,h+3.05)},
 get oppna(){return portar.map(p=>p.o)}}

let T=null,A=null,micke=null,grupp=null,nasta=1.5,sist=-1,kvar=[]
const mun={g:null,prat:2.15}
function bladen(){   // sju lameller per port, som rullas in under taket
 const lada=new T.BoxGeometry(1,1,1),mt=c=>new T.MeshLambertMaterial({color:c}),VIT=mt(0xe4e1d6),BLA=mt(0x1d3f6e),SVART=mt(0x2a2f34),GUL=mt(0xf0b429)
 grupp=new T.Group();grupp.position.set(G.x,G.y,G.z);grupp.rotation.y=-G.a
 portar.forEach((p,i)=>{p.blad=[];for(let k=0;k<7;k++){const m=new T.Group(),h=RUM.hojd/7,del=(w,l,d,y,z,mat)=>{const o=new T.Mesh(lada,mat);o.scale.set(w,l,d);o.position.set(0,y,z);m.add(o)}
  del(RUM.bredd,h-.02,.07,0,0,k===3?BLA:VIT);del(RUM.bredd-.1,.03,.09,-h/2+.02,0,SVART);if(!k)del(RUM.bredd,.07,.1,-h/2+.03,0,GUL)
  m.position.x=RUM.port[i];grupp.add(m);p.blad.push(m)}})
 globalThis.KVscene.add(grupp)
}
export const GARAGE={
 init(a){A=a;T=a.T},
 tick(P,dt){
  if(!G.y||!globalThis.KVscene)return
  const d=hypot(P.x-globalThis.KVGAR.x,P.z-globalThis.KVGAR.z),andra=globalThis.KVM?.spelare||[]
  if(d>260){if(grupp)grupp.visible=false;if(micke)micke.g.visible=false;return}
  if(!grupp)bladen();grupp.visible=true
  portar.forEach((p,i)=>{const [u,v]=ut(RUM.port[i],RUM.r1),nara=q=>hypot(q.x-u,q.z-v)<8.5,upp=nara(P)||andra.some(nara)
   p.o+=((upp?1:0)-p.o)*min(1,dt*(upp?3:1.6))
   p.blad.forEach((m,k)=>{const h=RUM.hojd/7,s=(k+.5)*h+p.o*(RUM.hojd+.05),o=s-RUM.hojd;m.position.y=o<=0?s:RUM.hojd+.1;m.position.z=RUM.r1-.12-(o<=0?0:min(o,3.6));m.rotation.x=o<=0?0:PI/2})})
  // Micke. Kör hen ut en bil åt mig står hen inte här
  if(!micke){micke=globalThis.KVrider?.();if(!micke)return;micke.dress(KLADER);mun.g=micke.g;micke.hem=-G.a}
  {const f=P.gar?.rum?(hypot(P.x-ut(0,8.7)[0],P.z-ut(0,8.7)[1])<hypot(P.x-ut(6,8.7)[0],P.z-ut(6,8.7)[1])?7.2:-1.2):3;if(micke.f!==f){micke.f=f;const [u,v]=ut(f,RUM.r0+(f===3?2:1.8));micke.g.position.set(u,globalThis.KVfoot?.(u,v)??G.y,v)}}   // William 0.222: ur vägen för kameran i verkstaden
  const g=micke.g;g.visible=d<90&&!globalThis.KVMEK?.ute;if(!g.visible)return
  const t=performance.now()/1000,mot=d<12?atan2(P.x-g.position.x,P.z-g.position.z):micke.hem
  g.rotation.y+=atan2(sin(mot-g.rotation.y),cos(mot-g.rotation.y))*min(1,dt*4);g.position.y=(globalThis.KVfoot?.(g.position.x,g.position.z)??G.y)+.02
  const vifta=max(0,sin(t*1.7))*max(0,sin(t*.37));for(const [arm,q] of micke.arms)arm.rotation.x=q>0?-.15-.9*vifta:-.1-.05*sin(t*1.1)
  for(const [h,kn] of micke.legs)h.rotation.x=kn.rotation.x=0
  if(KVICAGAR.inne(P.x,P.z,-1.2)&&!P.garage){nasta-=dt;if(nasta<=0){if(!kvar.length)kvar=TIPS.map((_,i)=>i).sort(()=>Math.random()-.5);let i=sist<0?0:kvar.pop();if(i===sist)i=(i+1)%TIPS.length;sist=i;globalThis.KVspeak?.(mun,TIPS[i],5200);nasta=9}}
  else nasta=min(nasta,1.2)
 }}
