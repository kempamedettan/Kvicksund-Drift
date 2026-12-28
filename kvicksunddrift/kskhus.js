// William 0.227: nya klubbhuset på KSK efter bilderna. Svart hus i skogsbrynet med KSK-skylt, tegeldel i östra änden, grusplan framför och
// fotbollsplanerna söder om. Där är det alltid lokalfest: dansgolv, dj, bar och ljus som alla ser och hör i samma takt.
// platser.js bygger huset (klubbhus), life.js ritar festen (kskfest), klubb.js spelar musiken (KVKSK.vol) och kör tick.
// f = längs huset åt öster, r = bort från vägen (söderut), h = uppåt från golvet.
const {cos,sin,hypot,PI,abs,max,min,floor}=Math
const HUS=[1444.6,512,.41],L=24,W=11,H=3.3
const at=(f,r)=>[HUS[0]+cos(HUS[2])*f-sin(HUS[2])*r,HUS[1]+sin(HUS[2])*f+cos(HUS[2])*r]
export const KSK={hus:HUS,at,y:0,dorr:at(-2.6,-5.5),framfor:at(-2.6,-11.4),dans:at(-6.4,.4),
 glanta:[at(-19,-11),at(17,-11),at(17,9),at(-19,9)]}
const SVART=0x24272b,SV2=0x2c3035,TRA=0x9a7449,TEGEL=0x8e3d2c,VIT=0xf1efe8

export function klubbhus(D,{site,span,area,labels,GLANTOR}){
 const [x,z,a]=HUS,[lo,hi]=span(D,x,z,a,L+1,W+1),y0=hi+.12,S=site(x,z,a,y0,D),{b,wall,pad,room,light,sign,solid,glass,glow,cyl}=S,djup=y0-lo+.5
 KSK.y=y0;GLANTOR.push(KSK.glanta)
 area([at(-17,-10.6),at(15.5,-10.6),at(15.5,-4.5),at(-17,-4.5)],.035,0xa39a89)   // grusplanen
 b(0,0,-.1-djup/2,L+.2,djup,W+.2,0x77736c);b(0,0,-.05,L,.1,W,0x6d5136);pad(0,0,L,W,0);room(0,0,L-.3,W-.3)
 // fram: stora fönster och entrén som alltid står öppen
 wall(-L/2,-W/2,L/2,-W/2,H,SVART,[[-10.6,-8.2,.7,2.6],[-7.4,-5,.7,2.6],[-3.8,-1.4,0,2.4],[-.2,2.2,.7,2.6],[3,5.4,.7,2.6]],SV2,-1,.2,0x15171a)
 wall(-L/2,W/2,L/2,W/2,H,SVART,[[-9.5,-6.5,.9,2.5],[-3,0,.9,2.5]],SV2,1,.2,0x15171a)
 wall(-L/2,-W/2,-L/2,W/2,H,SVART,[],SV2,-1,.2);wall(L/2,-W/2,L/2,W/2,H,TEGEL,[],SV2,1,.2)
 for(let f=-11.8;f<7.4;f+=.4)for(const k of [-1,1]){if(k<0&&[[-10.7,-8.1],[-7.5,-4.9],[-3.9,-1.3],[-.3,2.3],[2.9,5.5]].some(([p,q])=>f>p&&f<q))continue
  if(k>0&&[[-9.6,-6.4],[-3.1,.1]].some(([p,q])=>f>p&&f<q))continue
  b(f,k*(W/2+.12),H/2,.05,H,.05,0x34383e)}
 // tegeldelen i öster
 for(const k of [-1,1])b(9.7,k*(W/2+.13),H/2,4.8,H,.08,TEGEL);for(let i=0;i<9;i++){for(const k of [-1,1])b(9.7,k*(W/2+.175),.25+i*.36,4.8,.03,.02,0x6e2c1f);b(L/2+.11,0,.25+i*.36,.02,.03,W,0x6e2c1f)}
 b(9.7,-W/2-.2,1.05,1,2.1,.06,0x3b4046);cyl(10.05,-W/2-.26,1.05,.03,.1,0xc9ccd0)
 // platt tak med utstick, ränna och skorsten
 b(0,0,H+.16,L+1.6,.3,W+2.2,0x191b1e);b(0,0,H+.34,L+1,.08,W+1.4,0x2a2d31);b(0,0,H-.03,L-.3,.06,W-.3,0x1b1c20);b(9.6,1.5,H+.9,.9,1.2,.9,TEGEL)
 // altanen: trätrall, stolpar och ljusslinga
 const m=S.ground(-2.6,-9);pad(-2.6,-7,15,2.9,-.02);b(-2.6,-7,-.35,15,.66,2.9,TRA);for(let i=0;i<9;i++)b(-2.6,-8.4+i*.33,.0,15,.03,.02,0x7a5936)
 {const h=max(.05,-m);pad(-2.6,-8.95,3,1.1,-.02,-.02);for(let i=0;i<2;i++)b(-2.6,-8.75-i*.45,-.02-h*(i+1)/3-.2,3,.4,.5,TRA)}
 for(const f of [-9.8,-5.2,0,4.6]){b(f,-8.25,H/2,.14,H,.14,0x1b1d20);solid(f,-8.25,.2,.2)}
 b(-2.6,-7,H+.1,15.4,.12,3.2,0x191b1e)
 for(let i=0;i<22;i++)glow(-9.8+i*.686,-8.35,H-.12-abs(sin(i*PI/7.33))*.14,.09,.09,.09,[0xffd27a,0xff6f91,0x7ad1ff,0x9cff8a][i%4])
 // dörrbladen står uppslagna mot väggen
 for(const f of [-4.45,-.75]){b(f,-W/2-.16,1.2,1.15,2.35,.05,0x2f6db5);b(f,-W/2-.2,1.5,.7,1.1,.02,0x9cc4dc)}
 sign('KSK',4.2,-W/2-.9,H+1,3.4,1.15,-1,'#123c7a','#f5d34c');for(const f of [2.8,5.6])b(f,-W/2-.8,H+.5,.08,1,.08,0x1b1d20)
 sign('KVICKSUNDS SK',9.7,-W/2-.24,2.75,3.8,.5,-1,'#8e3d2c','#f5d34c');sign('LOKALFEST',-2.6,-8.68,H+.46,3.2,.6,-1,'#15171a','#ff5ccf')
 // inne: baren i öster, dj:n i väster, vimplar och bord
 b(8.6,0,.55,.8,1.1,6,0x3a2a1c);b(8.55,0,1.13,1.05,.07,6.2,0xb58a56);solid(8.6,0,.9,6.1);b(11.7,0,1.5,.35,2.1,5,0x2a1e14)
 for(let h=0;h<3;h++){b(11.55,0,.75+h*.62,.45,.05,5,0xb58a56);for(let i=0;i<13;i++)cyl(11.5,-2.3+i*.38,.93+h*.62,.05,.3,[0x2c7a3c,0x7a4a1c,0xc8d6dc,0xb8322c,0xe0b030][(i+h*2)%5])}
 for(const [f,r] of [[8.4,-2],[8.4,-.6],[8.5,.9],[8.4,2.1]])cyl(f,r,1.23,.045,.16,0xe8a628)
 for(const r of [-2.4,-1.1,.3,1.7]){cyl(7.5,r,.4,.05,.75,0x888d92);cyl(7.5,r,.78,.2,.07,0x1b1d20)}
 b(-10.6,.4,.5,.9,1,2.6,0x15161a);b(-10.55,.4,1.03,1,.06,2.8,0x33363c);for(const r of [-.4,1.2])cyl(-10.5,r,1.08,.32,.05,0x0c0d0f);b(-10.5,.4,1.1,.5,.1,.4,0x3f444b);solid(-10.6,.4,1,2.8)
 for(const r of [-2.4,3.2]){b(-11.2,r,1,.8,2,.85,0x0f1012);for(const h of [.55,1.35])cyl(-10.79,r,h,.28,.04,0x2b2d32,0,PI/2);solid(-11.2,r,.8,.85)}
 for(const [f,r] of [[2.6,3.7],[5.2,3.9],[3.4,-3.6]]){cyl(f,r,.52,.05,1.02,0x5a5f66);cyl(f,r,1.05,.4,.05,0xd9d4c8);cyl(f+.12,r,1.15,.04,.15,0xe8a628);cyl(f-.14,r+.1,1.15,.035,.16,0x2c7a3c);solid(f,r,.7,.7)}
 for(let k=0;k<3;k++)for(let i=0;i<15;i++)b(-9.5+i*1.15,-3+k*3,H-.32-abs(sin(i*PI/3.75))*.12,.22,.3,.02,[0xf5d34c,0x2f6db5][i%2],0,0,.2)
 sign('KSK',-11.86,.4,2.55,2.2,.75,0,'#123c7a','#f5d34c')
 light(-6.4,.4,H-.5,0xff5ccf,.9);light(0,0,H-.5,0x7ab0ff,.7);light(7,0,H-.5,0xffc27a,.9);light(-2.6,-7,H-.4,0xffd9a0,.7)
 labels.push(['Klubbhuset',...at(0,-4)])
}

// ---------------------------------------------------------------- festen
const BPM=124,nu=()=>globalThis.KVM?.now?.()??Date.now(),sag=[0,0]
const FOLK=[   // [f, r, kläder, emote]
 [-7.6,-1.6,['#f23c5a','#20263a','#f2f2f2',null,null,'2.2','168.60.1.1.0.1.1.2.1'],1],[-5.6,-2.2,['#3c8cf2','#2b2b30','#f2f2f2',null,null,'0.1','183.80.1.1.0'],2],
 [-4.4,-.5,['#f2d23c','#33455f','#f2f2f2',null,null,'5.0','170.62.1.0.0.1.1.1.0'],9],[-6.6,.6,['#ffffff','#20263a','#8a5a2a','#f5d34c',null,'1.0','179.92.2.0.3'],1],
 [-8.2,2.5,['#2f6db5','#1c1c26','#f2f2f2',null,null,'11.3','181.76.1.1.1'],3],[-5.2,2.3,['#b45cff','#2b2b30','#f2f2f2',null,null,'18.1','172.66.1.0.0.1.2.2.2'],1],
 [-3.2,2.9,['#3cf29a','#33455f','#f2f2f2',null,null,'20.4','176.101.1.1.3'],9],[2.5,-2.7,['#d8603c','#243b52','#171822',null,null,'8.2','166.61.1.1.0.1.1.1.0'],4],[7.2,-.4,['#3b5a3a','#2b2b30','#5b3a22',null,null,'13.4','185.98.2.1.4'],0]]
const DJ=[-11.3,.4,['#111116','#1c1c26','#e8e8ee','#111111',null,'0.1','182.77.1.2.5'],1],BAR=[10.2,.3,['#15171b','#15151a','#22262a',null,null,'9.0','171.63.1.1.0.1.1.2.1'],4]
export function kskfest({T,scene}){
 const G=new T.Group();G.visible=false;scene.add(G)
 const [cx,cz]=KSK.dans,N=6,cube=new T.BoxGeometry(1,1,1),o=new T.Object3D(),col=new T.Color()
 const golv=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffffff}),N*N);G.add(golv)
 for(let i=0;i<N*N;i++){const [x,z]=at(-6.4+(i%N-2.5)*1.12,.4+(floor(i/N)-2.5)*1.12);o.position.set(x,KSK.y+.012,z);o.scale.set(1.06,.02,1.06);o.rotation.y=-HUS[2];o.updateMatrix();golv.setMatrixAt(i,o.matrix)}
 golv.computeBoundingSphere?.()
 const boll=new T.Mesh(new T.IcosahedronGeometry(.28,1),new T.MeshPhongMaterial({color:0xdfe6ee,flatShading:true,shininess:120,emissive:0x404650}));boll.position.set(cx,KSK.y+H-.42,cz);G.add(boll)
 const STR=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.ConeGeometry(.55,3.1,10,1,true),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.geometry.translate(0,-1.55,0)
  const [x,z]=at(-9+i%3*2.6,i<3?-2.2:3);m.position.set(x,KSK.y+H-.15,z);G.add(m);STR.push(m)}
 let gang=null,t0=0
 const folk=()=>{gang=[...FOLK,DJ,BAR].map(([f,r,st,e],i)=>{const g=globalThis.KVrider(),[x,z]=at(f,r);g.dress(st);g.g.rotation.order='YXZ';g.g.scale.setScalar(1.03);G.add(g.g);g.g.visible=true
  // de flesta vänder sig mot dansgolvets mitt, dj:n och bartendern mot rummet
  const [mx,mz]=i>8||i===7?at(0,.4):i===8?at(10,.2):at(-6.4+(i%3-1)*.8,.4);return {g,x,z,e,yaw:Math.atan2(mx-x,mz-z),i}})}
 globalThis.KVKSK={KSK,
  vol(x,z){const d=hypot(x-HUS[0],z-HUS[1]);return d>75?0:d<9?.8:.42*(1-(d-9)/66)**1.6},
  tick(dt,x,z){
   const d=hypot(x-HUS[0],z-HUS[1]),pa=d<110;G.visible=pa;if(!pa)return
   if(!gang){if(!globalThis.KVrider)return;folk()}
   const s=nu()/1000,B=s*BPM/60,slag=B%1,takt=floor(B);t0+=dt;boll.rotation.y=s*.8%(2*PI)
   if(takt!==sag[0]||d<30){sag[0]=takt;for(let i=0;i<N*N;i++){const p=(i%N+floor(i/N)+takt)%2;golv.setColorAt(i,col.setHSL((takt*.137+(i%N+floor(i/N))*.035)%1,1,p?.5*(.6+.4*Math.exp(-slag*4)):.05))}golv.instanceColor.needsUpdate=true}
   STR.forEach((m,i)=>{m.material.color.setHSL((takt*.137+i*.16)%1,1,.6);m.rotation.set(.5*sin(s*1.3+i*1.1),0,.5*cos(s*1.1+i*1.7))})
   const nara=d<60;for(const q of gang){q.g.g.visible=nara;if(!nara)continue
    const t=s%600+q.i*.37,e=q.e===2&&floor(s/8)%2?1:q.e===3&&floor(s/9)%3?1:q.e;q.g.g.rotation.set(0,q.yaw,0);const y=q.g.emote(e,e===1?t*1.18:t);q.g.g.position.set(q.x,KSK.y+.02+(y||0),q.z)}
  }}
}
