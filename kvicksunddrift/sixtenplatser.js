// SPOILERVARNING (Filip 0.200): hör till mysteriet i sixten.js. Läs inte om du vill lösa det själv!
// Platserna i mysteriet. De nya ligger i skogen i väster, långt från byn: stigen, sågen, stugan, båten och stenarna.
import {T,PI,sin,cos,min,max,abs,hypot,atan2,floor,round,sqrt,ceil,random,A,P,G,D,Y,V,S,satt,duk,marke,nat,skylt,lys,sprit,lagg,klam,mjuk} from './sixtenbas.js'
import {eldlaga,flamma} from './sixtenfilm.js'
// ---------------------------------------------------------------- var allt ligger
export const TORN={u:4.55,v:4.05,hyg:[5.69,3.62]}             // loggboken i kontrollrummet (tornets mått, se brotorn.js)
export const GRAV=[1112.2,2702.6],GRAV2=[1114.3,2702.5],SCHACK=[1106.2,2698.4]
export const KIOSK=[-243.5,-1021.5,-.55],LUCKA=[-1083,-712],KLOCKA=[37.4,-241.2],KY=2.7
export const LADA=[68.6,-233.4],BANK=[68.3,-238.7,2.6],HEMMA=[66.5,-237.5,2.6]
export const KAJ=[33.2,-246.6,-.806],LAND=[38.8,-242.4]
export const RX=560,RZ=6400,RU=4.6,RV=3.3,RH=2.55,DACK=.74
export const LASORDN=[2,0,3,1]
export const POST=[-1188.5,745.5,-.35],MOPPE=[-1184.6,749.5]                       // Siv och hennes moppe där stigen börjar
export const STIG=[[-1181,741],[-1214,766],[-1255,790],[-1295,801],[-1336,815],[-1374,839],[-1404,853],[-1419,860]]
export const SAG=[-1392,924],STUGA=[-1433,861,.06],BRUNN=[-1421,873],CYKEL=[-1427.2,866.6],VEGA=[-1478,838,.45],RING=[-1478,1112]
export const SAGVAG=[[-1405,855],[-1401,880],[-1396,905],[-1395,916]],KULLVAG=[[-1398,932],[-1414,957],[-1434,1000],[-1458,1058],[-1476,1102]],BATVAG=[[-1424,853],[-1443,849],[-1460,844],[-1474,841]]
export const SMA={torn:[-1296,780],bil:[-1352,846],hund:[-1448,874],mila:[-1418,975]}
export const VINSCH=[51.4,-245.6,-2.2]                                             // sågens gamla vinsch, i hörnet av betongen vid Piren
export const DJUP={x:720,z:6420}                                                  // under vattnet, bara i filmerna
export let WALL=null
export const RUM1={x:RX,z:RZ,u:RU,v:RV,h:RH,hind:[[-RU,-.2,-RV,-RV+.85],[2.1,RU,-RV,-RV+1.0],[RU-1.1,RU,1.2,RV],[-RU,-RU+1.0,.9,RV]]}
const nara=(x,z,l,r)=>{for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,d]=l[i],u=c-a,v=d-b,t=klam(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);if(hypot(x-a-t*u,z-b-t*v)<r)return true}return false}
const vid=(x,z,[a,b],r)=>hypot(x-a,z-b)<r
// träden bort från stigen och gläntorna (anropas från platser.js när resten av gallringen är klar)
export function gallra(){
 const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||vid(x,z,LUCKA,3.3)||vid(x,z,KIOSK,2.5)||x<-1165&&x>-1515&&z>720&&z<1140&&(nara(x,z,STIG,5)||nara(x,z,SAGVAG,4.6)||nara(x,z,KULLVAG,3.9)||nara(x,z,BATVAG,4.2)||vid(x,z,SAG,19)||vid(x,z,[SAG[0]+2,SAG[1]+10],17)||vid(x,z,STUGA,17)||vid(x,z,VEGA,13)||vid(x,z,RING,21)||GLANTOR.some(q=>vid(x,z,q[0],10))||Object.values(SMA).some(q=>vid(x,z,q,7)))||vid(x,z,POST,8)||vid(x,z,MOPPE,6)}
export function plats(D_,{addPad,inside,height}){
 satt({D:D_,Y:height});for(const q of [RUM1,RUM2]){addPad(q.x,q.z,0,q.u*2+2,q.v*2+2,height);inside.push({x:q.x,z:q.z,c:1,s:0,w:q.u+1,d:q.v+1})}
 D.fixtures.push([...GRAV,1.1,.3,0,1.6],[...GRAV2,.9,.3,0,1.4],[...SCHACK,.8,.8,0,1],[KIOSK[0],KIOSK[1],.95,.95,KIOSK[2],2.4],[...KLOCKA,.35,.35,0,5],[LADA[0],LADA[1],.3,.3,0,1.2],[BANK[0],BANK[1],1.7,.5,-BANK[2],.8],[VINSCH[0],VINSCH[1],1.7,1.2,VINSCH[2],4.2],...VISARE.map(q=>[q[0],q[1],.25,.25,0,2.2]),
  [STUGA[0],STUGA[1],8.4,6.6,STUGA[2],4],[...BRUNN,1.7,1.7,0,1.4],[VEGA[0],VEGA[1],5.8,2.2,VEGA[2],2],[SAG[0]+4.6,SAG[1]+1.9,1.2,1.2,0,5],[SAG[0]-5.8,SAG[1]-3.6,1.6,.7,0,1.2],[SAG[0]+2.8,SAG[1]-3.6,7.4,.7,0,1.2],[SAG[0]-6.3,SAG[1],.7,7,0,1.2],[SAG[0]+6.3,SAG[1],.7,7,0,1.2],[SMA.bil[0],SMA.bil[1],4.1,1.7,.5,1.4],[...SMA.mila,3.4,3.4,0,1.5],
  ...STENAR.map(([x,z,h])=>[RING[0]+x,RING[1]+z,.9,.9,0,h]),...GLANTOR.flatMap((q,i)=>q[1].map((_,j)=>{const [x,z]=djurplats(i,j);return [x,z,.7,.7,0,1.4]})))
 if(D.wings?.[0]){const [x,z,w,,a]=D.wings[0],k=a+PI/2,wx=x-cos(a)*w/2,wz=z-sin(a)*w/2,f=-1.15,r=.17;WALL={x:wx+cos(k)*f-sin(k)*r,z:wz+sin(k)*f+cos(k)*r,nx:-cos(a),nz:-sin(a),bx:x,bz:z}}}
// ================================================================ skogen i väster: stigen, sågen, stugan, båten och stenarna
const vag=(l,b,steg=1.6)=>{   // en trampad stig som följer marken
 const p=[],ix=[],c=new T.CatmullRomCurve3(l.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),N=ceil(c.getLength()/steg),q=c.getSpacedPoints(N);
 for(let i=0;i<=N;i++){const a=q[max(0,i-1)],e=q[min(N,i+1)],l=hypot(e.x-a.x,e.z-a.z)||1,nx=-(e.z-a.z)/l,nz=(e.x-a.x)/l,w=b*(.85+.22*sin(i*1.7)+.12*sin(i*.63));for(const k of [-1,-.35,.35,1]){const x=q[i].x+nx*w*k,z=q[i].z+nz*w*k;p.push(x,A.mark(x,z)+(abs(k)<1?.075:.02),z)}
  if(i)for(let j=0;j<3;j++){const a=i*4+j,b=a-4;ix.push(b,b+1,a,b+1,a+1,a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:0x7a6240,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.receiveShadow=true;return [m,q]}
// snidade djur på stubbar. Alla tittar åt +z
const DJ={
 rav(n){n.geo(new T.ConeGeometry(.17,.62,7),0,.34,0,0xb5642c);n.geo(new T.SphereGeometry(.15,8,6),0,.70,.04,0xc06d30);n.geo(new T.ConeGeometry(.07,.20,6),0,.67,.22,0xe8d6b8,PI/2);n.geo(new T.SphereGeometry(.025,5,4),0,.68,.33,0x1c1510);for(const k of [-1,1]){n.geo(new T.ConeGeometry(.055,.17,4),k*.09,.87,.02,0x8a4a20);n.geo(new T.SphereGeometry(.018,5,4),k*.06,.74,.17,0x1c1510)}n.geo(new T.ConeGeometry(.10,.46,6),.20,.25,-.14,0xd98a48,-.5,0,-.7)},
 uggla(n){n.geo(new T.SphereGeometry(.21,9,8).scale(1,1.45,.9),0,.36,0,0x6e5236);n.geo(new T.SphereGeometry(.17,9,7),0,.74,.02,0x7d5f40);for(const k of [-1,1]){n.ror(k*.075,.76,.155,.068,.03,0xeadfc0,PI/2);n.ror(k*.075,.76,.175,.032,.02,0x17120c,PI/2);n.geo(new T.ConeGeometry(.04,.14,4),k*.11,.92,0,0x54402a);n.geo(new T.SphereGeometry(.12,7,6).scale(.5,1.5,1),k*.19,.36,0,0x54402a)}n.geo(new T.ConeGeometry(.028,.09,4),0,.70,.19,0xc99a3c,PI*.75)},
 hare(n){n.geo(new T.SphereGeometry(.19,8,7).scale(.9,1.1,1.25),0,.26,-.04,0x9a8468);n.geo(new T.SphereGeometry(.125,8,6),0,.55,.13,0xa89274);for(const k of [-1,1]){n.lada(k*.05,.80,.07,.05,.36,.03,0xa89274,-.18,0,-k*.10);n.geo(new T.SphereGeometry(.017,5,4),k*.07,.58,.23,0x17120c);n.lada(k*.09,.06,.18,.07,.08,.26,0x8a7458)}n.geo(new T.SphereGeometry(.06,6,5),0,.24,-.30,0xefe6d2)},
 alg(n){for(const [x,z] of [[-.12,.20],[.12,.20],[-.12,-.24],[.12,-.24]])n.lada(x,.22,z,.06,.44,.06,0x4a3826);n.lada(0,.58,-.02,.30,.32,.66,0x5b452e);n.lada(0,.80,.32,.16,.30,.20,0x5b452e,.5);n.lada(0,.90,.50,.14,.16,.32,0x6b5338,.25);for(const k of [-1,1]){n.lada(k*.20,1.09,.40,.24,.05,.05,0xd8c8a2,0,0,k*.35);n.lada(k*.38,1.20,.40,.20,.05,.22,0xd8c8a2,0,0,k*.6);for(const q of [-.08,.02,.12])n.lada(k*.46,1.30,.40+q,.035,.14,.035,0xd8c8a2)}},
 bjorn(n){n.geo(new T.SphereGeometry(.26,8,7).scale(1,1.25,.95),0,.34,0,0x4a3424);n.geo(new T.SphereGeometry(.17,8,6),0,.80,.05,0x543c2a);n.geo(new T.SphereGeometry(.08,6,5),0,.76,.20,0x8a6a48);for(const k of [-1,1]){n.geo(new T.SphereGeometry(.05,5,4),k*.13,.94,.02,0x4a3424);n.lada(k*.24,.42,.10,.10,.34,.12,0x432f20,-.3)}},
 igel(n){n.geo(new T.SphereGeometry(.24,8,6).scale(1,.75,1.2),0,.17,-.02,0x4c3c2c);for(let i=0;i<34;i++){const a=i*2.4,h=(i%6)/6,r=.22*sqrt(1-h*h*.8);n.geo(new T.ConeGeometry(.018,.12,3),cos(a)*r,.16+h*.17,sin(a)*r*1.15-.05,0x7a6448,sin(a)*.9,0,-cos(a)*.9)}n.geo(new T.ConeGeometry(.075,.18,6),0,.13,.31,0xb89a70,PI/2);n.geo(new T.SphereGeometry(.025,5,4),0,.13,.41,0x17120c)},
 snigel(n){n.geo(new T.SphereGeometry(.10,7,5).scale(1,.6,3.2),0,.07,.05,0xb7a07a);n.geo(new T.TorusGeometry(.12,.085,7,14),0,.25,-.06,0x8a5a34,0,PI/2);n.geo(new T.SphereGeometry(.07,6,5),0,.25,-.06,0xa9743f);for(const k of [-1,1]){n.ror(k*.03,.20,.33,.010,.17,0xb7a07a,.25);n.geo(new T.SphereGeometry(.022,5,4),k*.03,.29,.35,0x17120c)}},
 gris(n){n.geo(new T.SphereGeometry(.22,8,6).scale(1,.95,1.5),0,.32,-.02,0x5d4a3c);n.ror(0,.32,.36,.075,.10,0x7d6554,PI/2);for(const [x,z] of [[-.11,.16],[.11,.16],[-.11,-.20],[.11,-.20]])n.lada(x,.09,z,.06,.18,.06,0x463629);for(const k of [-1,1]){n.geo(new T.ConeGeometry(.05,.12,4),k*.11,.53,.18,0x463629);n.geo(new T.ConeGeometry(.018,.10,4),k*.06,.29,.40,0xeadfc0,-.4)}},
 ekorre(n){n.geo(new T.SphereGeometry(.12,7,6).scale(1,1.4,1),0,.20,.02,0xa2532a);n.geo(new T.SphereGeometry(.09,7,6),0,.44,.08,0xb05c30);for(const k of [-1,1])n.geo(new T.ConeGeometry(.025,.12,4),k*.05,.55,.06,0x8a4522);n.geo(new T.SphereGeometry(.10,7,6).scale(.8,2.6,1),0,.38,-.19,0xc4703a,-.25);n.geo(new T.SphereGeometry(.035,5,4),0,.27,.17,0x6b4a22)}}
export const DJURNAMN={rav:'räven',uggla:'ugglan',hare:'haren',alg:'älgen',bjorn:'björnen',igel:'igelkotten',snigel:'snigeln',gris:'vildsvinet',ekorre:'ekorren'}
// fyra gläntor längs stigen: [plats, åt vilket håll man går, djuren från vänster till höger, vilket som är rätt]
export const GLANTOR=[[[-1232,778],['igel','rav','gris'],1],[[-1282,798],['bjorn','snigel','uggla'],2],[[-1326,812],['hare','igel','snigel'],0],[[-1367,836],['bjorn','ekorre','alg'],2]]
export const djurplats=(g,i)=>{const [[x,z]]=GLANTOR[g],a=.33+(g===3?.25:0),fx=-cos(a),fz=sin(a),r=(i-1)*3.1;return [x+fx*2.2-fz*r*-1,z+fz*2.2+fx*r*-1,atan2(-fx,-fz)]}
// vägvisarna i skogen: [x, z, [[text, riktning (0 = öster, PI/2 = söder)]…]]
export const VISARE=[[-1402.6,850.6,[['STUGAN',PI],['SÅGEN',PI/2]]],[-1400.6,930.6,[['KULLEN',2.0],['STUGAN',-PI/2]]],[-1420.6,850.6,[['DALEN',PI],['SÅGEN',.35]]],[-1470.4,1099,[['SÅGEN',-1.28]]],[-1177.6,744.6,[['SÅGEN',2.55],['BYN',0]]]]
function vagvisare(g){for(const [x,z,l] of VISARE){const y=A.mark(x,z),n=nat();n.lada(x,y+1.05,z,.13,2.3,.13,0x5a4630);n.geo(new T.ConeGeometry(.11,.16,4),x,y+2.27,z,0x4a3826,0,PI/4);g.add(n.klar())
  l.forEach(([t,a],i)=>{const h=y+1.95-i*.34,q=new T.Group();q.position.set(x,h,z);q.rotation.y=-a;const b=new T.Shape();b.moveTo(-.18,-.13);b.lineTo(.78,-.13);b.lineTo(.95,0);b.lineTo(.78,.13);b.lineTo(-.18,.13);const m=new T.Mesh(new T.ExtrudeGeometry(b,{depth:.045,bevelEnabled:false}),new T.MeshLambertMaterial({color:0x8a6a44}));m.position.z=-.022+.075;q.add(m);const m2=m.clone();m2.position.z=-.022-.075;q.add(m2);for(const k of [0,PI])skylt(q,duk(256,64,(c,W,H)=>{c.fillStyle='#f4ead0';c.font='bold 44px Georgia';c.textAlign='center';c.fillText(t,W/2,48)}),.82,.205,.33,0,k?-.101:.101,k);g.add(q)})}}
function skogen(scene){
 V.skog=new T.Group();G.add(V.skog);const g=V.skog;vagvisare(g)
 for(const [l,b] of [[STIG,.95],[SAGVAG,.8],[KULLVAG,.7],[BATVAG,.7]]){const [m,q]=vag(l,b);g.add(m);if(l===STIG)V.stig=q}
 // skylten och bommen där stigen börjar
 {const [x,z]=[-1184,739],y=A.mark(x,z),n=nat();n.lada(x-.10,y+.8,z-.03,.12,1.6,.12,0x5a4630);n.lada(x-.02,y+1.35,z,.08,.42,1.3,0x6d5438,0,.35,.04);g.add(n.klar());skylt(g,duk(384,128,(c,W,H)=>{c.fillStyle='#e8dcc0';c.font='bold 44px Georgia';c.textAlign='center';c.fillText('SÅGEN  1 km',W/2,56);c.font='italic 28px Georgia';c.fillText('avstängd 1979',W/2,100)}),1.2,.4,x+.05,y+1.35,z+.02,PI/2+.35)}
 // djuren och lyktorna
 V.lyktor=GLANTOR.map(([,d],i)=>d.map((namn,j)=>{const [x,z,a]=djurplats(i,j),y=A.mark(x,z),h=new T.Group();h.position.set(x,y,z);h.rotation.y=a;const n=nat();n.ror(0,.28,0,.34,.62,0x6b4e33,0,0,0,.30,10);n.ror(0,.595,0,.29,.02,0xb99a6c,0,0,0,.29,10);h.add(n.klar());const k=nat();DJ[namn](k);const q=k.klar();q.position.y=.6;q.scale.setScalar(1.15);h.add(q);lys(q.material,0x3a2c1c)
  const s=nat();s.lada(.62,.75,.05,.06,1.5,.06,0x4a3826);s.lada(.50,1.46,.05,.30,.05,.05,0x4a3826);h.add(s.klar());const L=lykta();L.position.set(.38,1.14,.05);h.add(L);tand(L,false);g.add(h);return {x,z,L,namn,h}}))
 // lyktorna längs stigen, som tänds när gåtan är löst
 V.stiglyktor=[];for(let i=6;i<V.stig.length;i+=7){const p=V.stig[i],q=V.stig[min(V.stig.length-1,i+1)],s=i%2?1:-1,l=hypot(q.x-p.x,q.z-p.z)||1,x=p.x-(q.z-p.z)/l*1.7*s,z=p.z+(q.x-p.x)/l*1.7*s,y=A.mark(x,z),n=nat();n.lada(x,y+.6,z,.07,1.2,.07,0x4a3826,0,i);g.add(n.klar());const L=lykta();L.position.set(x,y+1.2,z);g.add(L);tand(L,false);V.stiglyktor.push(L)}
 sagen(g);stugan(g);baten(g);stenarna(g);smasaker(g)}
export function lykta(){const g=new T.Group(),n=nat();n.ror(0,-.09,0,.075,.03,0x2c3032);n.ror(0,.12,0,.08,.03,0x2c3032);for(let i=0;i<4;i++)n.ror(cos(i*PI/2+.7)*.066,.015,sin(i*PI/2+.7)*.066,.006,.2,0x2c3032);g.add(n.klar());const l=new T.Mesh(new T.CylinderGeometry(.045,.045,.13,8),new T.MeshBasicMaterial({color:0xffe2a0,fog:false}));l.position.y=.015;g.add(l);const s=sprit('#ffcf80',2.4);g.add(s);g.ljus=[l,s];return g}
export const tand=(L,pa)=>{L.pa=pa;L.ljus[1].visible=pa;L.ljus[0].material.color.setHex(pa?0xffe2a0:0x3a3a34)}

// sågen som brann 1979. Ruinen står kvar, och hela sågen syns bara i tillbakablicken
function sagen(g){
 const [X,Z]=SAG,y=max(...[[-6,-4],[6,-4],[-6,4],[6,4]].map(([a,b])=>A.mark(X+a,Z+b)))+.15,R=V.sagruin=new T.Group(),H=V.saghel=new T.Group();V.sagY=y;for(const q of [R,H]){q.position.set(X,y,Z);g.add(q)}H.visible=false
 const n=nat(),S=0x6d6b64,K=0x1d1916,K2=0x2b2420;let fro=3;const sl=()=>(fro=fro*16807%2147483647)/2147483647
 for(const [x,z,w,d] of [[0,-3.6,13,.6],[0,3.6,13,.6],[-6.3,0,.6,7],[6.3,0,.6,7]]){const N=round(max(w,d)/.9);for(let i=0;i<N;i++){const k=(i+.5)/N-.5,h=.5+.5*sl();if(z===-3.6&&w>d&&k*w>-5.1&&k*w<-.8)continue;n.lada(x+(w>d?k*w:0),h/2-.9,z+(w>d?0:k*d),w>d?w/N*.96:.62,h+1.4,w>d?.62:d/N*.96,[S,0x5d5b55,0x787569][i%3],0,(sl()-.5)*.1)}}
 n.lada(0,-.06,0,12.2,.12,6.8,0x2c2722)
 for(let i=0;i<26;i++)n.geo(new T.SphereGeometry(.16+.3*sl(),6,4).scale(1.4,.4,1),(sl()-.5)*11,.02,(sl()-.5)*6,[0x3a342e,0x211d1a,0x4a443c][i%3])
 for(const [x,z,h,l] of [[-5.6,-3.1,2.6,.1],[-5.6,3.1,1.5,-.12],[-1.8,-3.1,3.1,.05],[2.2,-3.1,1.9,-.2],[5.6,-3.1,2.9,.08],[5.6,3.1,1.1,.2],[1.6,3.1,2.3,-.06]])n.lada(x,h/2,z,.26,h,.26,K,l,sl(),l*.7)
 n.lada(-3.6,2.6,-3.1,4.4,.22,.22,K2,0,0,-.10);n.lada(-2.6,1.0,.4,5.6,.24,.24,K,0,.5,.34);n.lada(3.4,.8,-1.2,4.8,.22,.22,K2,0,-.6,.26);n.lada(.6,.35,1.8,6.0,.22,.24,K,0,.2,.05)
 // skorstenen
 for(let i=0;i<13;i++)n.lada(4.6+(i%2)*.03,.25+i*.42,1.9,1.15-.02*i,.42,1.15-.02*i,[0x7a3f30,0x6d382b,0x54302a][i%3]);n.lada(4.6,.4,1.3,.7,.8,.1,0x14100e)
 // sågbordet, rälsen och den stora klingan
 for(const k of [-.55,.55])n.lada(-1.0,.42,-1.2+k,7.4,.10,.12,0x5b3a26);for(let i=0;i<6;i++)n.lada(-4.2+i*1.28,.2,-1.2,.16,.4,1.4,0x3a2c22)
 {const b=new T.CylinderGeometry(.95,.95,.05,40);n.geo(b,.2,.95,-1.2,0x7d5a3e,PI/2);for(let i=0;i<40;i++){const a=i/40*2*PI;n.geo(new T.ConeGeometry(.055,.13,3),.2+cos(a)*.99,.95+sin(a)*.99,-1.2,0x8a6646,0,0,a-PI/2+.5)}n.ror(.2,.95,-1.2,.14,.3,0x3c3430,PI/2)}
 // minnesstenen och det som ligger kvar
 n.lada(-7.6,.35,4.9,.9,1.1,.25,0x74766f,-.08,-.5);const q=n.klar();R.add(q)
 skylt(R,duk(320,320,(c,W,H)=>{c.fillStyle='#23271f';c.textAlign='center';c.font='bold 40px Georgia';c.fillText('SÅGEN',W/2,80);c.font='bold 30px Georgia';c.fillText('1921–1979',W/2,124);c.font='italic 24px Georgia';c.fillText('Elden tog allt',W/2,190);c.fillText('utom en pojke',W/2,222)}),.78,.78,-7.6-.13*sin(.5),.44,4.9+.135*cos(.5),-.5,-.08)
 const t=nat();t.lada(0,.05,0,.16,.05,.10,0xc9ccc8);t.lada(0,.08,0,.16,.012,.10,0xa9aca8);const et=t.klar();et.position.set(3.2,.02,2.4);et.rotation.y=.6;R.add(et)
 const l=nat();l.lada(0,.10,0,.34,.13,.13,0x8a3a2c);l.lada(-.10,.21,0,.13,.12,.13,0x6b2d22);l.ror(.11,.20,0,.028,.10,0x2a2420);for(const k of [-1,1])for(const u of [-.11,0,.11])l.ror(u,.045,k*.07,.04,.02,0x1c1815,PI/2);const tg=l.klar();tg.position.set(-4.4,.03,1.6);tg.rotation.y=-.7;tg.rotation.z=.12;R.add(tg)
 // hela sågen, 1979
 const h=nat(),RO=0x7a2f22;h.lada(0,-.3,0,13,.8,7.6,S);h.lada(0,1.6,-3.7,12.8,3.2,.16,RO);for(const x of [-5.1,5.1])h.lada(x,1.6,3.7,2.6,3.2,.16,RO);h.lada(0,2.9,3.7,8,.6,.16,RO);for(const k of [-1,1]){h.lada(k*6.35,1.6,0,.16,3.2,7.4,RO);h.geo(new T.CylinderGeometry(.01,4.3,2.0,3,1),k*6.35,4.0,0,RO,0,0,0);h.lada(0,4.15,k*2.05,13.6,.14,4.7,0x2c2a2a,k*.47)}
 for(const x of [-3.9,3.9])h.lada(x,1.4,3.72,.2,2.8,.24,0xe6dfcf);h.lada(0,2.7,3.75,8,.2,.24,0xe6dfcf);for(const x of [-4.6,-1.6,1.6,4.6])h.lada(x,1.9,-3.8,1.1,1.0,.06,0xffb24a);for(let i=0;i<11;i++)h.lada(4.6,.25+i*.6,1.9,1.1,.6,1.1,0x7a3f30)
 for(let i=0;i<7;i++)h.ror(-9.5+(i%4)*.62+(i>3?.31:0),.32+(i>3?.52:0)-.4,1,.3,5,0x8a6a48,PI/2);H.add(h.klar());skylt(H,duk(512,72,(c,W,H)=>{c.fillStyle='#e6dfcf';c.font='bold 50px Georgia';c.textAlign='center';c.fillText('KVICKSUNDS SÅG',W/2,57)}),2.85,.40,0,3.0,3.80,0)
 V.eldar=[];for(const [x,yy,z,s] of [[-4.6,1.4,-3.4,2.6],[-1.6,1.6,-3.4,3.2],[1.6,1.4,-3.4,2.8],[4.6,1.5,-3.4,2.5],[-3,4.4,-.6,3.8],[.4,4.8,.3,4.4],[3.6,4.5,-.4,3.6],[-5.6,.2,2,2.0],[1.4,.2,-1,2.4],[-1.4,.1,.6,1.7]]){const e=eldlaga(s);e.position.set(x,yy,z);H.add(e);V.eldar.push(e);const q=sprit('#ff8a2c',s*3.2);q.position.y=s*.4;e.add(q)}}

// Elofs stuga
function stugan(g){
 const [X,Z,a]=STUGA,hj=[[-4,-3.2],[4,-3.2],[-4,3.2],[4,3.2]].map(([f,r])=>A.mark(X+f*cos(a)-r*sin(a),Z+f*sin(a)+r*cos(a))),y=max(...hj)+.22,g0=min(...hj),h=new T.Group();h.position.set(X,y,Z);h.rotation.y=-a;g.add(h);V.stugaY=y;const n=nat(),T1=0x4e3a28,T2=0x5a442f,GR=0x3f5a45
 const d=y-g0+.5;n.lada(0,-d/2,0,8.2,d,6.4,0x6d6b64)
 // stockväggar: framsidan är +x (dörren), nocken går längs z
 for(let i=0;i<9;i++){const h_=.16+i*.29,c=i%2?T1:T2;for(const k of [-1,1])n.lada(0,h_,k*3.0,8.3,.27,.24,c);n.lada(-3.9,h_,0,.24,.27,6.3,c);if(i<8){n.lada(3.9,h_,-2.1,.24,.27,1.9,c);n.lada(3.9,h_,1.9,.24,.27,2.4,c)}else n.lada(3.9,h_,0,.24,.27,6.3,c)}
 for(const k of [-1,1]){const t=new T.Shape();t.moveTo(-3.15,0);t.lineTo(3.15,0);t.lineTo(0,1.75);n.geo(new T.ExtrudeGeometry(t,{depth:.2,bevelEnabled:false}),k*3.9-.1,2.62,0,T1,0,PI/2,0)}
 // torvtaket, med lite gräs
 for(const k of [-1,1]){n.lada(0,3.52,k*1.72,9.2,.24,3.98,0x4f6b32,k*.507);n.lada(0,3.40,k*1.72,9.0,.08,3.9,0x3a2c20,k*.507);n.lada(0,2.63,k*3.44,9.2,.18,.12,0x3a2c20)}let fro=11;const sl=()=>(fro=fro*16807%2147483647)/2147483647;for(let i=0;i<90;i++){const k=i%2?1:-1,q=sl()*3.3;n.geo(new T.ConeGeometry(.05,.18+.22*sl(),3),(sl()-.5)*8.8,4.50-q*.553+.05,k*q,[0x6b8a3e,0x587a34,0x84994a][i%3])}
 for(let i=0;i<6;i++)n.lada(-1.6,3.6+i*.36,.9,.72,.36,.72,[0x74706a,0x66625c][i%2]);n.lada(-1.6,5.74,.9,.86,.1,.86,0x55524c)
 // dörren, fönstren, farstubron
 n.lada(3.95,1.12,-.22,.10,2.1,1.0,GR);for(const k of [-.55,.55])n.lada(3.98,1.15,-.22+k,.14,2.3,.12,0xe8e0cc);n.lada(3.98,2.28,-.22,.14,.14,1.25,0xe8e0cc);n.ror(4.05,1.08,.18,.035,.07,0xb89a4a,0,0,PI/2)
 for(const [x,z,r] of [[4.04,1.85,0],[4.04,-2.05,0],[-1.6,3.14,1],[1.8,3.14,1],[1.8,-3.14,1]]){const w=(px,ph,ww,hh,c,o=0)=>r?n.lada(x+px,ph,z+(z>0?o:-o),ww,hh,.08,c):n.lada(x+o,ph,z+px,.08,hh,ww,c);w(0,1.5,.98,1.0,0xe8e0cc);w(0,1.5,.80,.82,0xf4c860,.02);w(0,1.5,.06,.84,0xe8e0cc,.04);w(0,1.5,.82,.06,0xe8e0cc,.04)}
 n.lada(5.0,-.06,0,2.2,.14,4.2,0x7a5c3c);n.lada(6.3,-.34,-.2,.5,.16,1.6,0x7a5c3c);n.lada(6.7,-.6,-.2,.5,.16,1.6,0x6d5236);for(const z of [-1.95,1.95]){n.lada(5.95,1.1,z,.14,2.3,.14,T1);n.lada(5.95,-.7,z,.14,1.3,.14,T1)}n.lada(5.0,2.38,0,2.5,.12,4.5,0x3a2c20,0,0,-.13);n.lada(5.0,2.48,0,2.5,.12,4.5,0x4f6b32,0,0,-.13)
 n.lada(4.5,.42,1.35,.45,.07,1.3,0x8a6a48);for(const z of [.8,1.9])n.lada(4.5,.2,z,.4,.4,.07,0x6d5236)
 const m=n.klar();h.add(m);skylt(h,duk(256,80,(c,W,H)=>{c.fillStyle='#6d5438';c.fillRect(0,0,W,H);c.fillStyle='#e8dcc0';c.font='italic bold 48px Georgia';c.textAlign='center';c.fillText('Vega',W/2,56)}),.62,.2,4.02,2.02,-.22,PI/2)
 for(const [x,z] of [[4.3,1.85],[4.3,-2.05]])h.add(lagg(sprit('#ffb64a',2.2),x,1.5,z));V.dorrlykta=lykta();V.dorrlykta.position.set(5.9,1.95,-1.7);h.add(V.dorrlykta)
 V.rok=[];for(let i=0;i<6;i++){const s=new T.Sprite(new T.SpriteMaterial({map:duk(64,64,(c,W)=>{const q=c.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#d8d8d4aa');q.addColorStop(1,'#d8d8d400');c.fillStyle=q;c.fillRect(0,0,W,W)}),transparent:true,depthWrite:false}));s.fas=i/6;h.add(s);V.rok.push(s)}
 // masten bakom stugan, brunnen, vedboden och cykeln
 const w=(f,r)=>[X+f*cos(a)-r*sin(a),Z+f*sin(a)+r*cos(a)],b=nat();{const [x,z]=w(-6.6,-1),q=A.mark(x,z);for(const [u,v] of [[-.3,-.17],[.3,-.17],[0,.35]])b.ror(x+u*.5,q+5.5,z+v*.5,.03,11,0x8c9694,v*.05,0,-u*.05,.02,5);for(let i=1;i<14;i++)b.lada(x,q+i*.8,z,.5-.02*i,.03,.03,0x8c9694,0,i*1.05);b.lada(x,q+10.6,z,1.8,.04,.04,0x8c9694,0,.4);b.lada(x,q+10.2,z,1.3,.04,.04,0x8c9694,0,.4);V.mastljus=sprit('#ff4030',1.5);V.mastljus.position.set(x,q+11.1,z);g.add(V.mastljus)}
 {const [x,z]=BRUNN,q=A.mark(x,z);for(let i=0;i<12;i++){const u=i/12*2*PI;for(const k of [0,1,2])b.lada(x+cos(u+k*.26)*.72,q+.15+k*.27,z+sin(u+k*.26)*.72,.30,.27,.40,[0x74766f,0x66685f,0x83857c][(i+k)%3],0,-u-k*.26)}b.ror(x,q+.5,z,.58,.04,0x14282c);for(const k of [-1,1])b.lada(x+k*.8,q+1.0,z,.1,2.0,.1,T1);b.ror(x,q+1.75,z,.07,1.7,0x7a5c3c,0,0,PI/2);for(const k of [-1,1])b.lada(x,q+2.14,z+k*.42,2.1,.06,.98,0x5a442f,k*.6);b.ror(x+.1,q+1.2,z,.13,.24,0x8a8d88,0,0,0,.15);b.ror(x+.1,q+1.52,z,.008,.45,0xd8c79a)}
 {const [x,z]=w(-1.5,-5.4),q=A.mark(x,z);for(let i=0;i<9;i++)for(let j=0;j<5;j++)b.ror(x-1.2+i*.29+(j%2)*.14,q+.14+j*.25,z,.135,.9,[0x8a6a48,0x9c7a54,0x7a5c3c][(i+j)%3],PI/2,0,0,.135,7);b.lada(x,q+1.75,z,3.4,.08,1.6,0x3a2c20,.18);for(const u of [-1.5,1.5])b.lada(x+u,q+.85,z-.6,.1,1.7,.1,T1)}
 {const [x,z]=CYKEL,q=A.mark(x,z),B=0xb8402f;for(const k of [-.52,.52]){b.geo(new T.TorusGeometry(.33,.022,6,20),x+k,q+.35,z,0x1c1c1e,.14);for(let i=0;i<4;i++)b.ror(x+k,q+.35,z,.006,.62,0x9a9d9a,.14,0,i*PI/4,.006,4)}b.ror(x-.24,q+.58,z,.018,.66,B,.14,0,-1.05);b.ror(x+.10,q+.60,z,.018,.60,B,.14,0,.55);b.ror(x+.06,q+.82,z+.02,.018,.62,B,.14,0,PI/2);b.ror(x+.44,q+.66,z+.02,.018,.66,B,.14,0,.28);b.lada(x-.20,q+.98,z+.05,.26,.07,.15,0x3a2618,.14);b.ror(x+.36,q+1.02,z+.05,.014,.5,0x9a9d9a,PI/2)}
 const bm=b.klar();g.add(bm)}

// båten mitt i skogen, under en presenning
export function vegabat(){const g=new T.Group(),n=nat(),V_=0xe6dfcd,B=0x2f5a7a
 const S=[[-2.7,.62,.75],[-1.6,.92,.86],[0,1.0,.90],[1.5,.80,.86],[2.4,.38,.80],[2.85,.03,.86]],K=8   // spant: fram, halva bredden, relingens höjd
 for(let i=1;i<S.length;i++)for(const s of [-1,1])for(let k=0;k<K;k++){const p=(q,j)=>{const t=j/K;return [q[0],q[2]*t*t*.55+q[2]*t*.45-.0,s*q[1]*sin(t*PI/2)**.75]},a=p(S[i-1],k),b=p(S[i],k),c=p(S[i],k+1),d=p(S[i-1],k+1);n.C.set(k>5?B:k<3?0x7d3a2a:V_);for(const q of s>0?[a,b,c,a,c,d]:[a,c,b,a,d,c]){n.pos.push(...q);n.col.push(n.C.r,n.C.g,n.C.b)}}
 {const p=S[0];for(let k=0;k<K;k++){const f=j=>{const t=j/K;return [p[2]*t*t*.55+p[2]*t*.45,p[1]*sin(t*PI/2)**.75]},[y0,w0]=f(k),[y1,w1]=f(k+1);n.C.set(k>5?B:V_);for(const q of [[-2.7,y0,-w0],[-2.7,y1,w1],[-2.7,y0,w0],[-2.7,y0,-w0],[-2.7,y1,-w1],[-2.7,y1,w1]]){n.pos.push(...q);n.col.push(n.C.r,n.C.g,n.C.b)}}}
 n.lada(-.4,.52,0,4.2,.05,1.5,0xa98458);n.lada(-1.9,.70,0,.35,.06,1.35,0x8a6a48);n.lada(.75,1.05,0,1.5,.75,1.1,V_);n.lada(.75,1.45,0,1.7,.07,1.25,B);for(const k of [-1,1])n.lada(.75,1.15,k*.56,.9,.32,.02,0x9fc4cc);n.ror(1.0,2.3,0,.035,1.7,0x8a6a48);n.lada(-2.85,.75,0,.3,.7,.28,0x3a3d40)
 const m=n.klar();m.material.side=T.DoubleSide;lys(m.material,0x1e2024);g.add(m);for(const s of [-1,1])skylt(g,duk(256,72,(c,W,H)=>{c.fillStyle='#f4efe0';c.font='italic bold 58px Georgia';c.textAlign='center';c.fillText('VEGA',W/2,54)}),.80,.225,1.35,.71,s*.835,s>0?.13:PI-.13,.17)
 g.lykta=lykta();g.lykta.position.set(1.0,2.95,0);g.lykta.scale.setScalar(1.5);g.add(g.lykta);return g}
function baten(g){
 const [X,Z,a]=VEGA,y=A.mark(X,Z)+.40,b=V.vega=vegabat();b.position.set(X,y,Z);b.rotation.y=-a;b.rotation.x=.04;g.add(b);tand(b.lykta,false);b.visible=false
 const n=nat();for(const f of [-1.7,1.3]){const x=X+cos(a)*f,z=Z+sin(a)*f;n.lada(x,A.mark(x,z)+.25,z,.22,.7,1.9,0x5a442f,0,-a);for(const k of [-1,1])n.lada(x-sin(a)*k*.85,A.mark(x,z)+.55,z+cos(a)*k*.85,.16,1.2,.16,0x5a442f,k*.3,-a)}g.add(n.klar())
 // presenningen
 const p=V.presenning=new T.Group();p.position.set(X,y,Z);p.rotation.y=-a;const q=nat();for(let i=0;i<9;i++)for(let j=0;j<8;j++){const f=(u,v)=>{const x=-3.1+u*.72,w=(v/8-.5)*2,h=(1.75-.95*abs(w)**1.6)*(1-.10*abs(u/9*2-1)**3)+.05*sin(u*2.1+v*1.7)-(abs(w)>.9?.75:0);return [x,h,w*1.45*(1-.25*max(0,u/9-.6)*2)]},A_=f(i,j),B_=f(i+1,j),C_=f(i+1,j+1),D_=f(i,j+1);q.C.set([0x4f5f4a,0x47563f,0x566750][(i+j)%3]);for(const r of [A_,C_,B_,A_,D_,C_]){q.pos.push(...r);q.col.push(q.C.r,q.C.g,q.C.b)}}const m=q.klar();m.material.side=T.DoubleSide;p.add(m);g.add(p)
 // samma båt på vattnet i tillbakablickarna
 V.vegavatten=vegabat();V.vegavatten.visible=false;G.add(V.vegavatten)}

// stenarna på kullen, i samma mönster som stjärnbilden Lyran
export const STENAR=[[-2.6,-6.0,2.3,'Vega'],[-6.0,-4.4,1.0,'Epsilon'],[-1.4,-2.8,1.15,'Zeta'],[2.0,-1.9,1.05,'Delta'],[4.2,4.6,1.55,'Gamma'],[1.0,4.2,1.45,'Beta']]
function stenarna(g){
 const [X,Z]=RING,n=nat();V.stenar=STENAR.map(([x,z,h],i)=>{const y=A.mark(X+x,Z+z),q=nat();q.geo(new T.CylinderGeometry(.34+h*.05,.52+h*.08,h,6,1),0,h/2-.1,0,0x74766f,.04*(i%3-1),i*1.1,.05*(i%2?1:-1));q.geo(new T.SphereGeometry(.3,6,4).scale(1.5,.4,1.2),.3,.1,.3,0x55702f);q.geo(new T.SphereGeometry(.2,6,4).scale(1.2,.3,1),-.05,h-.08,0,0x5d7a3a);const m=q.klar();lys(m.material,0x20242a);const s=new T.Group();s.position.set(X+x,y,Z+z);s.add(m);const l=sprit('#a8d8ff',1.2+h*.9);l.position.y=h+.15;l.visible=false;s.add(l);s.ljus=l;s.h=h;g.add(s);return s})
 {const y=A.mark(X,Z+.6);n.ror(X,y+.02,Z+.6,1.15,.3,0x66685f,0,0,0,1.1,8);for(let i=0;i<30;i++){const a=i*2.4,r=8.5+(i%5)*.35;n.geo(new T.SphereGeometry(.22+.1*(i%3),6,4).scale(1,.6,1),X+cos(a)*r,A.mark(X+cos(a)*r,Z+sin(a)*r)+.05,Z+sin(a)*r,[0x74766f,0x5d5f58,0x83857c][i%3])}g.add(n.klar());const h=nat();h.ror(0,.05,0,.55,.14,0x83857c,0,0,0,.52,8);h.geo(new T.TorusGeometry(.36,.02,5,24),0,.125,0,0x3f4a52,PI/2);V.hall=h.klar();V.hall.position.set(X,y+.16,Z+.6);g.add(V.hall);skylt(V.hall,duk(128,128,(c,W,H)=>{c.strokeStyle=c.fillStyle='#2a3238';c.lineWidth=5;c.beginPath();for(let i=0;i<16;i++){const a=i/16*2*PI,r=i%2?16:52;c.lineTo(64+cos(a)*r,64+sin(a)*r)}c.closePath();c.fill()}),.5,.5,0,.128,0,0,-PI/2);V.hallpos=[X,y+.16,Z+.6]}
 // linjerna mellan stenarna, och strålen mot båten
 V.linjer=[];for(let i=1;i<=STENAR.length;i++){const m=new T.Mesh(new T.BoxGeometry(1,.03,.03),new T.MeshBasicMaterial({color:0xa8d8ff,transparent:true,opacity:.85,fog:false,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;g.add(m);V.linjer.push(m)}
 V.pil=new T.Mesh(new T.CylinderGeometry(.5,.12,1,10,1,true),new T.MeshBasicMaterial({color:0xa8d8ff,transparent:true,opacity:.35,fog:false,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));V.pil.visible=false;g.add(V.pil)}
export function linje(i,a,b){const m=V.linjer[i],p=V.stenar[a],q=V.stenar[b],A_=new T.Vector3(p.position.x,p.position.y+p.h+.1,p.position.z),B_=new T.Vector3(q.position.x,q.position.y+q.h+.1,q.position.z);m.position.copy(A_).add(B_).multiplyScalar(.5);m.scale.x=A_.distanceTo(B_);m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),B_.sub(A_).normalize());m.visible=true}

// sådant man kan hitta om man går runt i skogen
function smasaker(g){
 const n=nat();let x,z,y
 ;[x,z]=SMA.torn;y=A.mark(x,z);for(const u of [-.8,.8])for(const v of [-.8,.8])n.lada(x+u,y+2,z+v,.13,4.2,.13,0x5a4630,v*.04,0,-u*.04);n.lada(x,y+4,z,2.1,.12,2.1,0x6d5438);for(const [u,v,w,d] of [[0,-1,2.1,.08],[-1,0,.08,2.1],[1,0,.08,2.1]])n.lada(x+u,y+4.6,z+v,w,1.1,d,0x6d5438);n.lada(x,y+6.0,z,2.5,.1,2.5,0x3a2c20,.1);for(const u of [-.95,.95])for(const v of [-.95,.95])n.lada(x+u,y+5.2,z+v,.08,1.7,.08,0x5a4630);for(let i=0;i<9;i++)n.lada(x,y+.35+i*.43,z+1.25-i*.03,.8,.06,.06,0x6d5438);for(const u of [-.4,.4])n.lada(x+u,y+2,z+1.13,.07,4.2,.07,0x5a4630,-.07)
 ;[x,z]=SMA.bil;y=A.mark(x,z);{const R=0x6b4430,r=.5,c=cos(r),s=sin(r),b=(f,h,q,w,hh,d,k,rz=0)=>n.lada(x+f*c-q*s,y+h,z+f*s+q*c,w,hh,d,k,0,-r,rz);b(0,.55,0,4.1,.5,1.6,R);b(-.3,1.05,0,2.1,.55,1.45,0x5d3a2a);b(-.3,1.35,0,1.7,.08,1.4,0x74503a);b(1.45,.86,0,1.1,.06,1.5,0x7a5a40,.25);for(const f of [-1.3,1.3])for(const q of [-.75,.75])n.ror(x+f*c-q*s,y+.28,z+f*s+q*c,.32,.2,0x1c1a18,PI/2,0,r);for(let i=0;i<9;i++)n.geo(new T.SphereGeometry(.25,6,4).scale(1.4,.4,1),x+(i%3-1)*1.2,y+(i%2?.8:1.36),z+((i*7)%5-2)*.25,0x5d7a3a);for(const f of [2.05])b(f,.62,.55,.05,.2,.2,0xd8d4c4)}
 ;[x,z]=SMA.hund;y=A.mark(x,z);n.lada(x,y+.45,z,.09,.9,.09,0x8a6a48);n.lada(x,y+.62,z,.5,.09,.08,0x8a6a48);for(let i=0;i<9;i++)n.geo(new T.SphereGeometry(.13,6,4),x+cos(i*.7)*.45,y+.05,z+.55+sin(i*.7)*.7,0x83857c);n.geo(new T.SphereGeometry(.06,7,6),x+.1,y+.12,z+.6,0xc8b02e)
 ;[x,z]=SMA.mila;y=A.mark(x,z);n.geo(new T.ConeGeometry(2.6,1.7,14),x,y+.7,z,0x2c2722);for(let i=0;i<14;i++){const u=i/14*2*PI;n.ror(x+cos(u)*2.1,y+.6,z+sin(u)*2.1,.09,1.8,0x3a3028,sin(u)*.75,0,-cos(u)*.75,.07,5)}for(let i=0;i<12;i++)n.geo(new T.SphereGeometry(.4,6,4).scale(1.4,.4,1),x+cos(i*2.4)*(1+.12*i),y+.9-.05*i,z+sin(i*2.4)*(1+.12*i),0x4a5d2c)
 g.add(n.klar())
 // undervegetationen: ormbunkar, svampar, stubbar, stockar och stenar längs stigarna
 let fro=77;const sl=()=>(fro=fro*16807%2147483647)/2147483647,u=nat(),alla=[STIG,SAGVAG,KULLVAG,BATVAG];const fritt=(x,z)=>!D.fixtures.some(q=>hypot(q[0]-x,q[1]-z)<max(q[2],q[3])/2+.6)
 for(const l of alla){const c=new T.CatmullRomCurve3(l.map(([a,b])=>new T.Vector3(a,0,b)),false,'centripetal'),N=round(c.getLength()/1.15),q=c.getSpacedPoints(N);for(let i=0;i<N;i++){const a=q[i],b=q[i+1],k=hypot(b.x-a.x,b.z-a.z)||1,s=sl()<.5?-1:1,r=(1.5+sl()*5.5)*s,x=a.x-(b.z-a.z)/k*r,z=a.z+(b.x-a.x)/k*r;if(!fritt(x,z))continue;const y=A.mark(x,z),t=sl()
  if(t<.55)for(let j=0;j<6;j++){const v=j/6*2*PI+sl(),h=.28+.22*sl();u.geo(new T.ConeGeometry(.075,h*2,3).scale(1,1,.25),x+cos(v)*h*.55,y+h*.42,z+sin(v)*h*.55,[0x4f7a34,0x5f8a3c,0x426a2e][j%3],sin(v)*.95,-v,-cos(v)*.95)}
  else if(t<.70)for(let j=0;j<4;j++){const e=x+(sl()-.5)*.6,f=z+(sl()-.5)*.6,h=.08+.09*sl();u.ror(e,y+h/2,f,.018,h,0xefe6d2,0,0,0,.018,6);u.geo(new T.SphereGeometry(.045+.03*sl(),7,4,0,2*PI,0,PI/2),e,y+h*.9,f,sl()<.3?0xb8302a:0xc98a3c)}
  else if(t<.84)u.geo(new T.SphereGeometry(.16+.32*sl(),6,4).scale(1.3,.7,1),x,y+.04,z,[0x74766f,0x5d5f58,0x83857c][i%3],0,sl()*6)
  else if(t<.94){u.ror(x,y+.16,z,.22,.42,0x5a442f,0,0,0,.18,9);u.ror(x,y+.375,z,.175,.02,0xb99a6c,0,0,0,.175,9);u.geo(new T.SphereGeometry(.12,6,4).scale(1.4,.4,1),x+.14,y+.32,z,0x5d7a3a)}
  else if(abs(r)>3.2){u.ror(x,y+.18,z,.17,2.4+sl(),0x5a442f,PI/2,0,sl()*6,.14,8);u.geo(new T.SphereGeometry(.2,6,4).scale(2,.5,1),x,y+.33,z,0x5d7a3a)}}}
 g.add(u.klar())}

// ---------------------------------------------------------------- inne i stugan (utanför kartan, som bunkern)
export const RUM2={x:640,z:6400,u:3.9,v:3.0,h:2.5,hind:[[-3.9,-2.2,-3.0,-1.5],[-.6,1.6,-3.0,-2.25],[-3.9,-3.1,.2,2.2],[1.7,3.9,1.75,3.0],[-1.0,.5,.35,1.35]]}
function stugrum(scene){
 const g=V.rum2=new T.Group();g.position.set(RUM2.x,Y,RUM2.z);g.visible=false;scene.add(g);const n=nat(),{u:U,v:W,h:H}=RUM2,T1=0x6d5236,T2=0x7a5c3c
 for(let i=0;i<13;i++)n.lada(-U+.3+i*.6,-.05,0,.585,.1,W*2,[0x8a6a48,0x7d5f40,0x937350][i%3]);n.lada(0,H+.05,0,U*2,.1,W*2,0x5a442f);for(let i=0;i<9;i++){const h=.14+i*.29,c=i%2?T1:T2;for(const k of [-1,1]){n.lada(0,h,k*(W+.1),U*2+.4,.28,.2,c);n.lada(k*(U+.1),h,0,.2,.28,W*2,c)}}for(const x of [-2.4,0,2.4])n.lada(x,H-.09,0,.2,.2,W*2,0x4a3826)
 // sängen
 n.lada(-3.05,.42,-2.25,1.6,.16,1.4,0xd8cdb4);n.lada(-3.05,.25,-2.25,1.7,.3,1.5,0x5a442f);n.lada(-2.85,.52,-2.25,1.15,.08,1.42,0x7a3f3a);for(let i=0;i<4;i++)n.lada(-3.2+i*.3,.565,-2.25,.12,.01,1.42,[0xd8b04a,0x3a5fa8][i%2]);n.lada(-3.62,.56,-2.25,.36,.12,.9,0xf4efe0)
 // spisen med eld i
 n.lada(.5,.45,-2.62,2.1,.9,.75,0x74706a);n.lada(.5,1.75,-2.70,1.5,1.7,.6,0x7d7972);n.lada(.5,.92,-2.55,2.2,.08,.9,0x55524c);n.lada(.5,.45,-2.235,.85,.55,.03,0x120e0c);n.ror(-.2,1.06,-2.5,.14,.2,0x2c3032);n.ror(-.2,1.18,-2.5,.05,.05,0x2c3032);n.lada(1.2,1.02,-2.5,.3,.12,.2,0xb87a3c)
 // bordet med två koppar, stolarna
 n.lada(-.25,.72,.85,1.3,.06,.8,0x9c7a54);for(const [x,z] of [[-.8,.55],[.3,.55],[-.8,1.15],[.3,1.15]])n.lada(x,.36,z,.07,.72,.07,0x7a5c3c);for(const [x,s] of [[-1.35,-1],[.85,1]]){n.lada(x,.44,.85,.44,.05,.44,0x8a6a48);n.lada(x+s*.2,.78,.85,.05,.66,.44,0x8a6a48);for(const u of [-.17,.17])for(const v of [-.17,.17])n.lada(x+u,.22,.85+v,.05,.44,.05,0x7a5c3c)}for(const x of [-.65,.15])n.ror(x,.79,.8,.045,.09,0xf4f1e6)
 // radion på bänken
 n.lada(-3.5,.70,1.2,.8,.06,2.0,0x8a6a48);for(const z of [.3,2.1])n.lada(-3.5,.35,z,.7,.7,.07,0x6d5236);n.lada(-3.55,.98,1.1,.42,.5,.9,0x3d4a3c);n.lada(-3.33,1.10,1.0,.02,.12,.42,0xf0c860);for(let i=0;i<4;i++)n.ror(-3.32,.86,.82+i*.16,.035,.04,0xd9d2bd,0,0,PI/2);n.lada(-3.45,.78,1.95,.2,.09,.12,0x2b2e33);n.ror(-3.4,.85,1.95,.012,.08,0xb89a4a)
 // byrån med speldosan
 n.lada(2.85,.48,2.55,1.7,.96,.75,0x5d4630);for(const h of [.25,.52,.79])n.lada(2.85,h,2.16,1.55,.22,.03,0x6d5438);for(const h of [.25,.52,.79])n.ror(2.85,h,2.13,.025,.05,0xb89a4a,PI/2);n.lada(3.35,1.10,2.6,.34,.24,.2,0xb8402f)
 // fönstret, hyllan med böckerna, mattan
 for(const [x,z,r] of [[3.98,-.6,1]]){n.lada(x-.02,1.45,z,.06,1.05,1.15,0xe8e0cc);n.lada(x-.05,1.45,z,.03,.88,.98,0x22384a);n.lada(x-.07,1.45,z,.03,.9,.05,0xe8e0cc);n.lada(x-.07,1.45,z,.03,.05,1.0,0xe8e0cc)}
 n.lada(-1.7,1.55,2.86,1.7,.05,.24,0x6d5236);for(let i=0;i<13;i++)n.lada(-2.42+i*.115,1.70+.02*(i%3),2.88,.09,.24+.05*(i%3),.17,[0x7a3f3a,0x3a5fa8,0x46543a,0x8a6a48,0x2b2e33][i%5]);n.lada(-.1,.006,.9,2.6,.012,2.0,0x7a3f3a);n.lada(-.1,.012,.9,2.3,.012,1.7,0x9a5a4a)
 n.lada(3.88,1.05,1.25,.08,2.1,.9,0x3f5a45);n.ror(3.82,1.05,.9,.03,.07,0xb89a4a,0,0,PI/2)   // dörren
 const m=n.klar();m.castShadow=false;g.add(m);V.spis=eldlaga(.42);V.spis.position.set(.5,.2,-2.24);g.add(V.spis);g.add(lagg(sprit('#ff9a3c',2.6),.5,.5,-2.1))
 // speldosan
 {const d=V.dosa=new T.Group(),q=nat();q.lada(0,.09,0,.34,.18,.24,0x7a2f3a);q.lada(0,.185,0,.36,.02,.26,0xd8b04a);q.ror(.21,.10,0,.012,.10,0xb89a4a,0,0,PI/2);d.add(q.klar());d.position.set(2.5,.97,2.5);d.rotation.y=PI;g.add(d);const l=new T.Group(),k=nat();k.lada(0,.02,.13,.36,.05,.26,0x8a3844);l.add(k.klar());skylt(l,duk(192,136,(c,W,H)=>{c.fillStyle='#14203c';c.fillRect(0,0,W,H);const p=[[132,34],[150,64],[120,62],[92,58],[52,104],[84,112]];c.strokeStyle='#9fb8e0';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();for(const i of [0,1,2,3,4,5,2])c.lineTo(...p[i]);c.stroke();c.fillStyle='#fff';p.forEach(([x,y],i)=>{c.beginPath();c.arc(x,y,i?4:8,0,7);c.fill()})}),.32,.23,0,-.008,.13,0,PI/2);l.position.set(0,.19,-.13);d.add(l);d.lock=l}
 // almanackan med kryssen, fotot och kartan
 skylt(g,duk(420,560,(c,W,H)=>{c.fillStyle='#efe6cf';c.fillRect(0,0,W,H);c.fillStyle='#a3261c';c.fillRect(0,0,W,70);c.fillStyle='#fff';c.font='bold 40px Georgia';c.textAlign='center';c.fillText('NOVEMBER',W/2,50);c.strokeStyle='#8a7a5a';c.lineWidth=2;for(let i=0;i<30;i++){const x=20+(i%6)*64,y=90+(i/6|0)*88;c.strokeRect(x,y,60,82);c.fillStyle='#2c2417';c.font='20px Georgia';c.fillText(i+1,x+14,y+24);c.strokeStyle='#a3261c';c.lineWidth=5;if(i!==13){c.beginPath();c.moveTo(x+14,y+32);c.lineTo(x+48,y+72);c.moveTo(x+48,y+32);c.lineTo(x+14,y+72);c.stroke()}else{c.beginPath();c.arc(x+30,y+48,30,0,7);c.stroke()}c.strokeStyle='#8a7a5a';c.lineWidth=2}}),.75,1.0,-2.3,1.55,-W+.012,0)
 skylt(g,duk(280,215,(c,W,H)=>{c.fillStyle='#f7f2e4';c.fillRect(0,0,W,H)}),.56,.43,-1.4,1.7,-W+.012,0);V.stugfoto=[g,-1.4,1.715,-W+.018]
 const L=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshBasicMaterial({color:0xffe2a0}));L.position.set(-.25,1.75,.85);g.add(L);g.add(lagg(sprit('#ffcf80',2.2),-.25,1.75,.85));g.add(new T.Mesh(new T.CylinderGeometry(.008,.008,.7,5),new T.MeshBasicMaterial({color:0x141414})).translateX(-.25).translateY(2.15).translateZ(.85))}

export function bygg(scene){
 satt({G:new T.Group()});scene.add(G)
 // 1. loggboken på bordet i kontrollrummet och märket på ett papper på skåpet
 {const v=globalThis.TORN?.varld;if(v){const [x,z]=v(TORN.u,TORN.v),A0=-1.92865,h=4.85+8.5;V.torn=v(TORN.u,TORN.v-.55);const n=nat(),[bx,bz]=v(TORN.u,4.93);n.lada(bx,h+.79,bz,.34,.03,.26,0x4a2c1c,0,-A0);n.lada(bx,h+.812,bz,.31,.012,.235,0xefe6cf,0,-A0);G.add(n.klar())
   const [px,pz]=v(...TORN.hyg);const m=skylt(G,duk(256,320,(c,W,H)=>{c.fillStyle='#efe6cf';c.fillRect(0,0,W,H);marke(c,0,W/2,H*.42,78,'#a3261c',.1);c.fillStyle='#2c2417';c.textAlign='center';c.font='italic bold 30px Georgia';c.fillText('1 av 4',W/2,H*.82);c.font='italic 17px Georgia';c.fillText('Fortsättning på baksidan av min sten',W/2,H*.91,W-16);c.globalCompositeOperation='destination-out';c.beginPath();c.moveTo(0,0);for(let i=0;i<=16;i++)c.lineTo(i*16,8+(i*7919%13));c.lineTo(W,0);c.fill()}),.46,.575,px,h+1.35,pz,0);const [qx,qz]=v(TORN.hyg[0]-1,TORN.hyg[1]);m.rotation.y=atan2(qx-px,qz-pz);V.lapp=m}}
 // 2. gravstenen: framsidan mot söder, märket på baksidan
 {const [x,z]=GRAV,y=A.mark(x,z),n=nat(),G_=V.gravgrupp=new T.Group();G.add(G_);n.lada(x,y+.62,z,.95,1.3,.22,0x6f756f,.05);n.geo(new T.CylinderGeometry(.475,.475,.22,18,1,false,PI/2,PI),x,y+1.27,z+.032,0x6f756f,PI/2+.05,0,0);n.lada(x,y+.06,z,1.2,.16,.42,0x59605a);for(const [u,v,s] of [[-.4,.2,.2],[.42,.35,.17],[-.3,1.45,.13],[.36,1.1,.11]])n.geo(new T.SphereGeometry(s,7,5).scale(1,.6,.5),x+u,y+v,z+.1,0x5d7a3a);G_.add(n.klar())
  skylt(G_,duk(384,400,(c,W,H)=>{c.fillStyle='#23271f';c.textAlign='center';c.font='bold 42px Georgia';c.fillText('SIXTEN',W/2,70);c.fillText('BROMAN',W/2,120);c.font='bold 26px Georgia';c.fillText('BROVAKT',W/2,170);c.fillText('* 1953      †',W/2,226);c.font='italic 24px Georgia';c.fillText('Har inte bråttom',W/2,284);c.font='15px Georgia';c.fillText('SE ÄVEN BAKSIDAN',W/2,376)}),.86,.90,x,y+.80,z+.130,0,.05)
  skylt(G_,duk(256,256,(c,W,H)=>marke(c,1,W/2,H/2,92,'#1c2019',.12)),.74,.74,x,y+.80,z-.103,PI,-.05)}
 // 3. blixten på skolans gavel: nästan osynlig tills strålkastarna träffar den
 if(WALL){const y=A.mark(WALL.bx,WALL.bz)+5.05,m=skylt(G,duk(512,640,(c,W,H)=>{marke(c,2,W/2,H*.42,190,'#f4ffd0',.10);c.fillStyle='#f4ffd0';c.textAlign='center';c.font='bold 27px Georgia';c.fillText('RESTEN TAR JAG PÅ TELEFON.',W/2,H*.86);c.fillText('KIOSKEN DÄR DET LUKTAR PIZZA.',W/2,H*.93)}),2.7,3.37,WALL.x,y,WALL.z,atan2(WALL.nx,WALL.nz),0,true);m.material.opacity=.02;m.material.depthWrite=false;V.blixt=m;WALL.y=y}
 // 4. telefonkiosken
 {const [x,z,a]=KIOSK,y=A.mark(x,z),g=new T.Group();g.position.set(x,y,z);g.rotation.y=PI/2-a;G.add(g);const n=nat(),R=0xb3352a,w=.46;n.lada(0,.06,0,1.02,.14,1.02,0x777b78);for(const i of [-1,1])for(const k of [-1,1])n.lada(i*w,1.2,k*w,.08,2.2,.08,R);n.lada(0,2.36,0,1.06,.20,1.06,R);n.lada(0,2.49,0,.86,.08,.86,0x8d2a21);for(const k of [-1,1])for(const h of [.34,1.05])n.lada(k*w,h,0,.05,.06,.9,R);for(const h of [.34,1.05])n.lada(0,h,-w,.9,.06,.05,R)
  n.lada(0,1.32,-.36,.36,.52,.14,0x2c3032);n.lada(-.09,1.42,-.26,.07,.26,.07,0x111314);n.lada(.07,1.40,-.28,.14,.15,.02,0xc9ccc8);n.lada(0,1.02,-.32,.46,.03,.24,0x8b8f8c);g.add(n.klar())
  const glas=new T.MeshLambertMaterial({color:0xbfe0e6,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});for(const [px,pz,r] of [[-w,0,PI/2],[w,0,PI/2],[0,-w,0]]){const m=new T.Mesh(new T.PlaneGeometry(.86,2.0),glas);m.position.set(px,1.25,pz);m.rotation.y=r;m.renderOrder=2;g.add(m)}
  for(const r of [0,PI/2,PI,-PI/2])skylt(g,duk(256,48,(c,W,H)=>{c.fillStyle='#f2efe4';c.fillRect(0,0,W,H);c.fillStyle='#1d2326';c.font='bold 32px Arial';c.textAlign='center';c.fillText('TELEFON',W/2,36)}),.8,.15,sin(r)*.535,2.36,cos(r)*.535,r);skylt(g,duk(256,256,(c,W,H)=>marke(c,3,W/2,H/2,95,'#f4fbff',.07)),.4,.4,w+.01,1.55,0,PI/2);skylt(g,duk(256,256,(c,W,H)=>marke(c,3,W/2,H/2,95,'#f4fbff',.07)),.4,.4,w-.012,1.55,0,-PI/2)
  V.lur=new T.Mesh(new T.BoxGeometry(.72,.02,.72),new T.MeshBasicMaterial({color:0xfff0c4}));V.lur.position.set(0,2.24,0);g.add(V.lur)}
 // 5. luckan i skogen
 {const [x,z]=LUCKA,y=A.mark(x,z),n=nat();n.ror(x,y+.08,z,.98,.34,0x7f837b,0,0,0,.92,20);n.ror(x,y+.27,z,.78,.08,0x4e5a52,0,0,0,.76,20);n.lada(x+.35,y+.36,z,.10,.10,.62,0x2d3330);for(const [u,v,s] of [[-.75,.4,.3],[.6,-.75,.34],[-.5,-.8,.26],[.85,.55,.28]])n.geo(new T.SphereGeometry(s,7,5).scale(1,.45,1),x+u,y+.14,z+v,0x55702f);for(let i=0;i<16;i++){const a=i*2.4,q=1.2+(i%5)*.3;n.lada(x+cos(a)*q,y+.03,z+sin(a)*q,.32,.02,.09,i%2?0x7a5a2c:0x8a6a34,0,a)}G.add(n.klar())
  skylt(G,duk(512,128,(c,W,H)=>{c.fillStyle='#1b211d';c.fillRect(0,0,W,H);LASORDN.forEach((m,i)=>marke(c,m,64+i*128,H/2,44,'#d9dfc9',.12))}),.9,.225,x-.14,y+.316,z+.08,PI/2,-PI/2)}
 // 7. skeppsklockan på betongen vid Piren
 {const [x,z]=KLOCKA,y=KY,n=nat();   // Filip 0.200: betongen ligger 2,7 m över marken, klockan hamnade under den
  n.lada(x,y+2.06,z,.24,.04,.24,0x2c3032);n.lada(x,y+2.40,z,.27,.05,.27,0x2c3032);const lj_=new T.Mesh(new T.BoxGeometry(.17,.28,.17),new T.MeshBasicMaterial({color:0xffe2a0,fog:false}));lj_.position.set(x,y+2.22,z);G.add(lj_)
  const w=duk(64,64,(c,W)=>{const g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#ffdf9acc');g.addColorStop(1,'#ffc86000');c.fillStyle=g;c.fillRect(0,0,W,W)}),sken=new T.Sprite(V.skmat=new T.SpriteMaterial({map:w,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));sken.scale.setScalar(2.2);sken.position.copy(lj_.position);G.add(sken)
  n.lada(x,y+1.0,z,.16,2.0,.16,0x4b3a2a);n.lada(x+.24,y+1.92,z,.64,.10,.12,0x4b3a2a,0,0,0);n.lada(x+.16,y+1.74,z,.36,.06,.08,0x4b3a2a,0,0,.7);n.ror(x,y+.05,z,.26,.10,0x565b58);G.add(n.klar());V.klocka=new T.Group();V.klocka.position.set(x+.42,y+1.86,z);const k=nat();k.geo(new T.LatheGeometry([[.0,-.02],[.07,-.03],[.10,-.10],[.12,-.24],[.17,-.33],[.18,-.36],[.15,-.36]].map(q=>new T.Vector2(...q)),18),0,0,0,0x7f9a63);k.ror(0,-.34,0,.018,.12,0x3a3f35);k.geo(new T.SphereGeometry(.035,8,6),0,-.40,0,0x3a3f35);k.ror(0,-.56,0,.010,.32,0xd8c79a);const m=k.klar();m.material.side=T.DoubleSide;V.klocka.add(m);G.add(V.klocka)}
 // 8. hemma hos Bromans: brevlådan, bänken med två kaffekoppar och lampan som alltid är tänd
 {const [x,z,a]=BANK,y=A.mark(x,z),n=nat(),c=cos(a),s_=sin(a),b=(f,r,h,w,hh,d,k)=>n.lada(x+c*f-s_*r,y+h,z+s_*f+c*r,w,hh,d,k,0,PI/2-a,0);for(const r_ of [-.7,.7])b(0,r_,.22,.08,.44,.40,0x4a4d4a);for(const f of [-.13,.02,.17])b(f,0,.46,1.7,.05,.12,0x8a5c34);for(const h of [.66,.84])b(-.24,0,h,1.7,.12,.04,0x8a5c34);for(const r_ of [-.7,.7])b(-.24,r_,.66,.06,.5,.05,0x4a4d4a);for(const r_ of [-.12,.12])n.ror(x+c*.05-s_*r_,y+.53,z+s_*.05+c*r_,.04,.09,0xf4f1e6)
  const [u,v]=LADA,q=A.mark(u,v);n.lada(u,q+.5,v,.08,1.0,.08,0x5d4630);n.lada(u,q+1.12,v,.30,.28,.44,0x2f6b4f,0,-a,0);n.lada(u,q+1.28,v,.34,.05,.48,0x24523d,0,-a,0);const lx=x-s_*1.35,lz=z+c*1.35,ly=A.mark(lx,lz);n.lada(lx,ly+.55,lz,.07,1.1,.07,0x2c3032);n.lada(lx,ly+1.12,lz,.24,.04,.24,0x2c3032);n.lada(lx,ly+1.43,lz,.26,.05,.26,0x2c3032);G.add(n.klar())
  const ljus=new T.Mesh(new T.BoxGeometry(.17,.26,.17),new T.MeshBasicMaterial({color:0xffe2a0,fog:false}));ljus.position.set(lx,ly+1.27,lz);G.add(ljus);const w=duk(64,64,(c,W)=>{const g=c.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#ffdf9acc');g.addColorStop(1,'#ffc86000');c.fillStyle=g;c.fillRect(0,0,W,W)}),sken=new T.Sprite(new T.SpriteMaterial({map:w,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sken.scale.setScalar(1.5);sken.position.copy(ljus.position);G.add(sken)
  skylt(G,duk(256,96,(c,W,H)=>{c.fillStyle='#f2efe4';c.fillRect(0,0,W,H);c.fillStyle='#1d2326';c.textAlign='center';c.font='bold 25px Georgia';c.fillText('S & M-B',W/2,40);c.fillText('BROMAN',W/2,74)}),.27,.10,u+c*.155,q+1.12,v+s_*.155,PI/2-a)}
 // 9. Elofs sten bredvid Sixtens, och schackbordet där Harald brukar sitta
 {const [x,z]=GRAV2,y=A.mark(x,z),n=nat();n.lada(x,y+.5,z,.78,1.06,.18,0x8a8c86,.04);n.lada(x,y+.05,z,1.0,.14,.36,0x6d6f69);n.ror(x+.55,y+.12,z+.32,.06,.16,0xe8e0cc);G.add(n.klar());G.add(lagg(sprit('#ffcf80',.8),x+.55,y+.26,z+.32));skylt(G,duk(320,360,(c,W,H)=>{c.fillStyle='#1c2019';c.textAlign='center';c.font='bold 44px Georgia';c.fillText('ELOF',W/2,74);c.fillText('BROMAN',W/2,124);c.font='bold 30px Georgia';c.fillText('1960 – 1979',W/2,184);c.font='italic 25px Georgia';c.fillText('Vattnet tog honom',W/2,246);c.font='17px Georgia';c.fillText('f ö r l å t',W/2,330)}),.66,.74,x,y+.55,z+.106,0,.04)
  {const k=nat();k.lada(0,.34,0,.62,.40,1.9,0x5a3a22);k.lada(0,.58,0,.52,.10,1.7,0x6b4629);k.lada(0,.12,.6,.9,.10,.12,0x2c2417);k.lada(0,.12,-.6,.9,.10,.12,0x2c2417);for(let i=0;i<9;i++)k.geo(new T.SphereGeometry(.07,6,5),(i%3-1)*.13,.67,(i/3|0)*.16-.16,[0xf4efe0,0xe8dcc0,0x5d7a3a][i%3]);V.kista=k.klar();V.kista.position.set(x,y,z+1.35);V.kista.rotation.y=PI/2;V.kista.visible=false;G.add(V.kista)}
  const [u,v]=SCHACK,q=A.mark(u,v),s=nat();s.ror(u,q+.33,v,.14,.7,0x74766f);s.ror(u,q+.70,v,.42,.07,0x83857c,0,0,0,.42,20);for(let i=0;i<8;i++)for(let j=0;j<8;j++)s.lada(u-.245+i*.07,q+.74,v-.245+j*.07,.07,.012,.07,(i+j)%2?0x4a3826:0xe0d0ac);for(const [i,j,c,h] of [[7,0,0,.10],[6,0,0,.07],[6,1,0,.05],[7,1,0,.05],[2,2,0,.09],[6,3,1,.07],[4,6,1,.09],[5,7,1,.10],[5,6,1,.05],[6,6,1,.05],[7,6,1,.05]])s.ror(u-.245+i*.07,q+.745+h/2,v-.245+j*.07,.022,h,c?0xf0e6cc:0x231c16,0,0,0,.013,8);for(const k of [-1,1]){s.ror(u+k*.85,q+.22,v,.2,.46,0x6b4e33,0,0,0,.2,9)}G.add(s.klar())}
 // 10. Sivs moppe
 {const [x,z]=MOPPE,y=A.mark(x,z),g=new T.Group(),n=nat(),B=0x2f4a78;g.position.set(x,y,z);g.rotation.y=.5;for(const k of [-.62,.62]){n.geo(new T.TorusGeometry(.25,.05,7,18),k,.30,0,0x1c1c1e);n.ror(k,.30,0,.10,.08,0x9a9d9a,PI/2)}n.lada(0,.42,0,.62,.14,.2,B);n.lada(.42,.62,0,.12,.62,.3,B,0,0,.28);n.lada(-.25,.72,0,.62,.12,.26,0x2a1c14);n.lada(-.45,.55,0,.5,.3,.22,B);n.ror(.52,1.02,0,.018,.62,0x2c3032,PI/2);n.ror(.60,.86,0,.085,.06,0xf4efe0,0,0,PI/2);for(const k of [-1,1])n.lada(-.55,.62,k*.24,.42,.34,.14,0x7a5528);n.lada(-.62,.92,0,.46,.30,.42,0xe8c040);g.add(n.klar());G.add(g);for(const k of [0,PI])skylt(g,duk(128,80,(c,W,H)=>{c.fillStyle='#2f4a78';c.font='bold 44px Georgia';c.textAlign='center';c.fillText('POST',W/2,55)}),.36,.22,-.62,.92,k?-.215:.215,k)}
 bunker(scene);stugrum(scene);ubat(scene);skogen(scene);vinschen();djupet(scene)}

// ---------------------------------------------------------------- bunkern
function bunker(scene){
 const g=V.rum=new T.Group();g.position.set(RX,Y,RZ);g.visible=false;scene.add(g);const n=nat(),B=0x8b8d84,M=0x6e7169
 n.lada(0,-.05,0,RU*2,.1,RV*2,0x5a564c);n.lada(0,RH+.05,0,RU*2,.1,RV*2,0x74766e);for(const k of [-1,1]){n.lada(0,RH/2,k*(RV+.05),RU*2+.2,RH,.1,k<0?B:0x83857c);n.lada(k*(RU+.05),RH/2,0,.1,RH,RV*2,M)}
 for(let i=-4;i<=4;i+=2)n.lada(i,RH-.06,0,.12,.12,RV*2,0x5c5f57);for(const [z,h,r] of [[-2.9,2.2,.05],[-2.72,2.3,.035]])n.ror(0,h,z,r,RU*2,0x9a5a35,0,0,PI/2)
 // arbetsbänken med bandspelaren och radion
 n.lada(-2.4,.78,-RV+.40,4.3,.06,.78,0x7a5836);for(const u of [-4.4,-2.4,-.4])n.lada(u,.38,-RV+.4,.07,.76,.7,0x5a4028)
 n.lada(-3.2,.88,-RV+.42,.52,.14,.38,0x2b2e33);for(const k of [-1,1])n.ror(-3.2+k*.13,.965,-RV+.40,.10,.02,0xb9b4a4);n.lada(-3.2,.955,-RV+.57,.40,.02,.05,0xc9ccc8)
 n.lada(-1.7,1.0,-RV+.30,.70,.40,.32,0x3d4a3c);for(let i=0;i<4;i++)n.ror(-1.95+i*.16,.92,-RV+.47,.035,.03,0xd9d2bd,PI/2);n.lada(-1.62,1.10,-RV+.465,.34,.10,.01,0xf0c860);n.lada(-.95,.815,-RV+.4,.30,.012,.22,0xefe6cf,0,.2);n.ror(-.45,.86,-RV+.55,.045,.10,0xb3352a)
 // sängen, säckarna, hyllan med sylt och stegen upp
 n.lada(3.35,.42,-RV+.52,2.3,.14,.95,0x4c5a44);n.lada(3.35,.2,-RV+.52,2.2,.3,.85,0x3a3128);n.lada(4.2,.54,-RV+.52,.5,.12,.7,0xcfc7b0)
 for(const [u,v,s] of [[-4.1,1.6,.42],[-4.0,2.4,.46],[-4.15,2.9,.38],[-3.95,1.95,.36]])n.geo(new T.SphereGeometry(s,9,7).scale(1,1.15,.9),u,s*.95,v,0x9c8152);for(let i=0;i<9;i++)n.geo(new T.SphereGeometry(.06,6,5).scale(1.3,.8,1),-3.5+(i*37%10)*.05,.06,1.3+(i*53%17)*.1,0xb08a4e)
 for(const h of [.6,1.15,1.7])n.lada(RU-.24,h,2.2,.42,.04,1.9,0x6b4e30);for(const v of [1.28,3.1])n.lada(RU-.24,.95,v,.42,1.9,.05,0x6b4e30);for(let i=0;i<8;i++)n.ror(RU-.24,[.70,1.25][i%2],1.5+(i>>1)*.42,.07,.16,[0xc9ccc8,0x9d2f3c][i>3?1:0])
 for(const v of [-.42,.02])n.lada(RU-.12,RH/2,v,.05,RH,.05,0x7d8480);for(let h=.3;h<RH;h+=.32)n.lada(RU-.12,h,-.2,.04,.035,.44,0x7d8480);n.lada(RU-.45,RH-.02,-.2,.8,.04,.8,0x1c211e)
 n.lada(-RU+.06,1.75,-.9,.05,.10,1.2,0x5a4028);{const q=nat();q.lada(-RU+.11,1.82,-1.05,.05,.05,.95,0x26282b);q.lada(-RU+.11,1.78,-.42,.06,.13,.36,0x6b4a2c);V.vagggevar=q.klar();g.add(V.vagggevar)}for(const k of [-1.35,-.6])n.lada(-RU+.12,1.76,k,.08,.03,.03,0x2c3032);n.lada(1.4,1.45,RV-.07,.62,.8,.12,0x59625f);n.lada(1.4,1.45,RV-.14,.54,.7,.02,0x6d7774);const m=n.klar();m.castShadow=false;g.add(m)
 // lampan
 const L0=V.bunklampa=new T.Mesh(new T.SphereGeometry(.08,10,8),new T.MeshBasicMaterial({color:0xfff1c2}));L0.position.set(.2,RH-.42,0);g.add(L0);V.sladd=new T.Mesh(new T.CylinderGeometry(.008,.008,.4,5),new T.MeshBasicMaterial({color:0x141414}));V.sladd.position.set(.2,RH-.2,0);g.add(V.sladd)
 // konspirationsväggen
 skylt(g,duk(1024,768,(c,W,H)=>{
  c.fillStyle='#7d6545';c.fillRect(0,0,W,H);for(let i=0;i<2600;i++){c.fillStyle=i%2?'#6d573a33':'#94795433';c.fillRect(random()*W,random()*H,3,3)}
  const lapp=(x,y,w,h,r,f,farg='#efe6cf')=>{c.save();c.translate(x,y);c.rotate(r);c.fillStyle='#0004';c.fillRect(-w/2+5,-h/2+7,w,h);c.fillStyle=farg;c.fillRect(-w/2,-h/2,w,h);f(w,h);c.fillStyle='#b3261c';c.beginPath();c.arc(0,-h/2+9,7,0,7);c.fill();c.restore()}
  const text=(t,y,s,farg='#2c2417')=>{c.fillStyle=farg;c.font='bold '+s+'px "Comic Sans MS",Georgia';c.textAlign='center';c.fillText(t,0,y)}
  const P4=[[165,170,-.06,'DERAS GALAX'],[860,165,.05,'ÖGAT SOM SER ALLT'],[160,590,.05,'MOTORN'],[865,585,-.05,'LANDNINGSPLATSEN']]
  P4.forEach(([x,y,r,t],i)=>lapp(x,y,215,235,r,(w,h)=>{marke(c,i,0,-14,68,'#1c1a17',.11);text(t,h/2-16,t.length>14?18:22,'#a3261c')}))
  lapp(512,370,400,290,.01,(w,h)=>{c.fillStyle='#223347';c.fillRect(-w/2+14,-h/2+20,w-28,h-70);c.strokeStyle='#c9d4dd';c.lineWidth=7;c.beginPath();c.moveTo(-w/2+16,-46);c.lineTo(w/2-16,-46);for(const k of [-120,0,120]){c.moveTo(k,-46);c.lineTo(k,60)}c.stroke();c.fillStyle='#9dff7a';c.beginPath();c.ellipse(46,24,78,20,0,0,7);c.fill();c.beginPath();c.ellipse(46,10,32,20,0,PI,0);c.fill();c.fillStyle='#9dff7a44';c.beginPath();c.moveTo(6,34);c.lineTo(86,34);c.lineTo(140,88);c.lineTo(-48,88);c.fill();text('14 NOV · 03.12',h/2-18,27,'#a3261c')})
  c.fillStyle='#efe6cf';c.font='bold 46px "Comic Sans MS",Georgia';c.textAlign='center';c.fillText('VAD GICK UNDER BRON?',512,72);c.font='bold 40px "Comic Sans MS",Georgia';c.fillStyle='#ffd24a';c.fillText('DE KOMMER TILLBAKA',512,705)
  c.strokeStyle='#c4241a';c.lineWidth=4;for(const [x,y] of P4){c.beginPath();c.moveTo(x,y-104);c.lineTo(512,236);c.stroke()}
  lapp(512,600,170,62,-.04,()=>{c.fillStyle='#2c2417';c.font='13px "Comic Sans MS",Georgia';c.textAlign='center';c.fillText('Sven tror att det är mat.',0,2);c.fillText('Sven får inte vara med längre.',0,20)},'#ffe86b')}),2.5,1.87,.95,1.42,-RV+.012,0)
 skylt(g,duk(400,560,(c,W,H)=>{c.fillStyle='#e9e2c8';c.fillRect(0,0,W,H);c.strokeStyle='#2c2417';c.lineWidth=8;c.strokeRect(12,12,W-24,H-24);c.fillStyle='#2c2417';c.textAlign='center';c.font='bold 44px Georgia';c.fillText('MORSE',W/2,72);c.textAlign='left';c.font='bold 42px monospace';[['H','····'],['I','··'],['J','·–––'],['K','–·–'],['L','·–··'],['M','––'],['N','–·']].forEach(([a,b],i)=>{c.fillText(a,62,142+i*58);c.fillText([...b].join(' '),130,142+i*58)})}),.72,1.0,3.4,1.62,-RV+.012,0)
 skylt(g,duk(512,128,(c,W,H)=>{c.fillStyle='#d9d4c2';c.font='bold 40px Georgia';c.textAlign='center';c.fillText('SÄLLSKAPET ÖPPEN BRO',W/2,56);c.font='italic 28px Georgia';c.fillText('möte varje tisdag, ta med fika',W/2,100)}),2.2,.55,-2.4,1.9,-RV+.012,0)}
// ---------------------------------------------------------------- ubåten
function ubat(scene){
 const g=V.sub=new T.Group();g.rotation.order='YXZ';g.visible=false;scene.add(g);const n=nat(),GR=0x47585a,DK=0x37474a,RO=0x7d3a2a
 // skrovet: ovala tvärsnitt från aktern till fören [f, bredd, höjd]
 const SN=[[-6.4,.05,.08],[-5.8,.36,.42],[-4.8,.80,.80],[-3.2,1.12,1.02],[0,1.24,1.10],[3.0,1.18,1.06],[4.6,.96,.90],[5.6,.60,.62],[6.15,.22,.26],[6.3,.02,.03]],K=14,cy=-.38
 for(let i=1;i<SN.length;i++)for(let k=0;k<K;k++){const p=(s,j)=>{const a=j/K*2*PI;return [s[0],cy+s[2]*cos(a),s[1]*sin(a)]},a=p(SN[i-1],k),b=p(SN[i],k),c=p(SN[i],k+1),d=p(SN[i-1],k+1),y=(a[1]+c[1])/2;n.C.set(y<-.75?RO:(i*7+k*5)%23===0?0x7a5b41:GR);for(const q of [a,c,b,a,d,c]){n.pos.push(...q);n.col.push(n.C.r,n.C.g,n.C.b)}}
 n.lada(-.3,DACK-.10,0,8.4,.16,1.42,DK);n.lada(4.3,DACK-.12,0,1.2,.12,.9,DK);n.lada(-4.8,DACK-.13,0,.9,.1,.9,DK);for(let f=-4.2;f<.4;f+=.3)n.lada(f,DACK-.012,0,.03,.02,1.36,0x2b383a)
 // tornet med luckan, periskopet och radioantennen
 n.geo(new T.CylinderGeometry(.62,.72,1.35,18).scale(1.65,1,1),1.6,DACK+.62,0,GR);n.geo(new T.TorusGeometry(.60,.045,7,22).scale(1.65,1,1),1.6,DACK+1.30,0,DK,PI/2);n.lada(1.6,DACK+1.27,0,1.75,.04,1.0,0x1a2223);n.ror(2.35,DACK+2.0,.1,.05,1.5,0x8c9694);n.lada(2.42,DACK+2.76,.1,.24,.13,.12,0x8c9694);n.lada(2.55,DACK+2.76,.1,.02,.09,.09,0x9fd8e8);n.ror(.86,DACK+1.95,-.22,.012,1.35,0x20282a,0,0,.12,.005,5);n.geo(new T.CylinderGeometry(.36,.36,.05,18),2.72,DACK+1.60,0,DK,0,0,PI/2+.25)
 for(const s of [-1,1]){n.lada(5.0,cy,s*1.05,.9,.06,.9,DK);n.lada(-5.4,cy,s*.8,.8,.06,1.0,DK);for(const f of [-4.2,-3.1,-2.0,-.9,.2])n.ror(f,DACK+.42,s*.68,.016,.86,0x8c9694);n.lada(-2,DACK+.84,s*.68,4.4,.025,.025,0x8c9694);n.lada(-2,DACK+.46,s*.68,4.4,.018,.018,0x8c9694)}
 n.lada(-5.7,.2,0,.8,1.2,.07,DK);n.ror(-6.45,cy,0,.10,.3,0xa98a4a,0,0,PI/2);for(let k=0;k<4;k++)n.lada(-6.5,cy+cos(k*PI/2)*.15,sin(k*PI/2)*.15,.05,k%2?.10:.30,k%2?.30:.10,0xa98a4a)
 n.lada(-.45,DACK+.17,.42,.34,.32,.18,0xe0d8c4);n.ror(-.45,DACK+.38,.42,.09,.015,0xe0d8c4,PI/2)   // en matkasse som hänger på relingen, tom
 n.lada(3.8,DACK+1.52,.05,3.55,.012,.012,0x20282a,0,0,-.625)   // tråden till ljusslingan mot fören
 const m=n.klar();m.material.side=T.DoubleSide;g.add(m)
 for(const s of [-1,1]){skylt(g,duk(512,150,(c,W,H)=>{c.fillStyle='#e6e2d2';c.font='bold 118px Arial';c.textAlign='center';c.fillText('U-56',W/2,112)}),1.3,.38,1.6,DACK+.72,s*.705,s>0?0:PI,s>0?-.07:-.07);skylt(g,duk(512,110,(c,W,H)=>{c.fillStyle='#e6e2d2';c.font='italic bold 74px Georgia';c.textAlign='center';c.fillText('BULLEN',W/2,80)}),1.3,.28,4.2,.16,s*(1.02),s>0?0:PI,-.28)}
 // Filip 0.200: en lampa på tornet, och ett svagt sken på däcket och folket när det är mörkt (inget riktigt ljus, det hade kostat för hela kartan)
 lys(m.material,0x1e2830)
 {const b=new T.Mesh(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:0xffe8b8,fog:false}));b.position.set(.62,DACK+1.98,.1);g.add(b);const k=new T.Sprite(V.skmat);k.scale.setScalar(1.1);k.position.copy(b.position);g.add(k)}
 // julgransbelysningen runt relingen, tornet och fören
 const pt=[];for(const s of [-1,1])for(let f=-4.2;f<=.25;f+=.28)pt.push([f,DACK+.90-.10*abs(sin((f+4.2)/1.1*PI)),s*.68]);for(let i=0;i<20;i++){const a=i/20*2*PI;pt.push([1.6+cos(a)*1.05,DACK+1.36,sin(a)*.64])}for(let i=0;i<9;i++)pt.push([2.35+i*.36,DACK+2.55-i*.26,.1-.01*i])
 V.ljus=new T.InstancedMesh(new T.SphereGeometry(.045,6,5),new T.MeshBasicMaterial({fog:false}),pt.length);const o=new T.Object3D(),c=new T.Color(),F=[0xff4d3d,0xffd24a,0x55e06a,0x59b8ff,0xff8ad8];pt.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.updateMatrix();V.ljus.setMatrixAt(i,o.matrix);V.ljus.setColorAt(i,c.set(F[i%5]))});V.ljus.frustumCulled=false;V.lf=F;g.add(V.ljus)
 // skenet under vattnet: en ring av ljus och en stråle
 const glod=duk(64,64,(c,W)=>{const q=c.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,'#ffffff');q.addColorStop(.35,'#b8ffd0aa');q.addColorStop(1,'#60ff9000');c.fillStyle=q;c.fillRect(0,0,W,W)}),gm=V.gm=new T.MeshBasicMaterial({map:glod,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:0});V.ring=new T.Group();V.ring.visible=false;scene.add(V.ring)
 for(let i=0;i<13;i++){const q=new T.Mesh(new T.PlaneGeometry(1,1),gm);q.rotation.x=-PI/2;q.scale.setScalar(i?3.4:13);q.renderOrder=3;V.ring.add(q)}
 V.sm=new T.MeshBasicMaterial({color:0x8dffb0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});V.strale=new T.Mesh(new T.CylinderGeometry(6.5,3.2,34,24,1,true),V.sm);V.strale.position.y=17;V.strale.renderOrder=3;V.ring.add(V.strale)
 // skummet när den bryter ytan, och svallet
 V.skum=new T.Mesh(new T.RingGeometry(.72,1,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));V.skum.rotation.x=-PI/2;V.skum.renderOrder=2;scene.add(V.skum)
 {const N=V.N=22,gs=new T.BufferGeometry(),ix=[];gs.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3*3),3));gs.setAttribute('color',new T.BufferAttribute(new Float32Array(N*3*4),4));for(let i=1;i<N;i++)for(let j=0;j<2;j++){const a=i*3+j,b=a-3;ix.push(b,b+1,a,b+1,a+1,a)}gs.setIndex(ix);V.svall=new T.Mesh(gs,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));V.svall.frustumCulled=false;V.svall.renderOrder=1;V.svall.visible=false;scene.add(V.svall)}}

// ---------------------------------------------------------------- sågens gamla vinsch, och kedjan ner i vattnet
function vinschen(){const [x,z,a]=VINSCH,g=new T.Group(),n=nat(),J=0x3c4244,R=0x6b3f2c,TR=0x5a4630;g.position.set(x,KY,z);g.rotation.y=-a;G.add(g)
 for(const k of [-1,1]){n.lada(-.05,.06,k*.52,1.7,.12,.16,TR);n.lada(-.35,.62,k*.52,.14,1.15,.12,TR,0,0,-.32);n.lada(.28,.62,k*.52,.14,1.15,.12,TR,0,0,.32);n.ror(0,1.02,k*.54,.10,.10,J,PI/2)}
 n.ror(0,1.02,0,.05,1.5,J,PI/2);for(const k of [-1,1])n.ror(0,1.02,k*.40,.40,.05,R,PI/2,0,0,.40,20);
 {const t=new T.TorusGeometry(.44,.04,5,26);n.geo(t,0,1.02,.62,J);for(let i=0;i<20;i++){const v=i/20*2*PI;n.lada(cos(v)*.49,1.02+sin(v)*.49,.62,.07,.05,.06,J,0,0,v)}for(let i=0;i<3;i++)n.lada(0,1.02,.62,.84,.05,.04,J,0,0,i*PI/3)}
 const m=n.klar();g.add(m);lys(m.material,0x20262a);const tr=V.trumma=new T.Group(),k=nat();k.ror(0,0,0,.24,.74,R,PI/2,0,0,.24,16);for(let i=0;i<9;i++)k.geo(new T.TorusGeometry(.265,.035,5,14),0,0,-.32+i*.08,0x7a7f80);k.lada(.26,0,-.86,.52,.05,.05,J);k.ror(.5,0,-.98,.035,.24,TR,PI/2);tr.add(k.klar());tr.position.set(0,1.02,0);g.add(tr);V.vinschg=g
 skylt(g,duk(384,150,(c,W,H)=>{c.fillStyle='#2b2f2e';c.fillRect(0,0,W,H);c.strokeStyle='#b89a4a';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#e6d9a8';c.textAlign='center';c.font='bold 44px Georgia';c.fillText('KVICKSUNDS SÅG',W/2,66);c.font='italic 34px Georgia';c.fillText('1921',W/2,116)}),.62,.24,-.05,.30,.595,0)
 // kedjan från trumman över räcket och ner
 const p=(f,h,q)=>[x+cos(a)*f-sin(a)*q,KY+h,z+sin(a)*f+cos(a)*q],l=new T.CatmullRomCurve3([p(.2,1.22,0),p(1.8,1.42,0),p(3.75,1.34,0),p(4.35,.1,0),p(4.7,-3.2,0)].map(q=>new T.Vector3(...q))),N=62,c=new T.InstancedMesh(new T.TorusGeometry(.055,.017,5,9).scale(1.45,1,1),new T.MeshLambertMaterial({color:0x6d7274}),N),o=new T.Object3D(),v=new T.Vector3(),w=new T.Vector3();for(let i=0;i<N;i++){l.getPointAt(i/(N-1),v);l.getTangentAt(i/(N-1),w);o.position.copy(v);o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),w);o.rotateX(i%2?PI/2:0);o.updateMatrix();c.setMatrixAt(i,o.matrix)}c.frustumCulled=false;G.add(c);V.kedja=c}
// ---------------------------------------------------------------- under vattnet: ubåten sitter fast i sågens stockkedjor
function djupet(scene){const g=V.djup=new T.Group();g.position.set(DJUP.x,Y,DJUP.z);g.visible=false;scene.add(g);V.djupy=Y+3.2
 const lada=new T.Mesh(new T.SphereGeometry(34,24,16),new T.MeshBasicMaterial({side:T.BackSide,fog:false,vertexColors:true}));{const q=lada.geometry.attributes.position,c=[],k=new T.Color();for(let i=0;i<q.count;i++){const h=klam((q.getY(i)+10)/40,0,1);k.setRGB(.004+.03*h,.03+.17*h*h,.055+.24*h*h);c.push(k.r,k.g,k.b)}lada.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))}g.add(lada)
 const n=nat();let fro=9;const sl=()=>(fro=fro*16807%2147483647)/2147483647;n.geo(new T.CylinderGeometry(33,33,.4,24),0,-.4,0,0x1c2f2f);for(let i=0;i<70;i++){const v=sl()*7,q=2+sl()*18;n.geo(new T.SphereGeometry(.2+.8*sl(),6,4).scale(1.3,.5,1),cos(v)*q,-.1,sin(v)*q,[0x24393a,0x2b4242,0x1f3230][i%3])}
 for(let i=0;i<11;i++){const v=sl()*7,q=3.5+sl()*9;n.ror(cos(v)*q,.15+.25*sl(),sin(v)*q,.28,5+3*sl(),0x3a3226,PI/2,sl()*3,.06*(sl()-.5),.24,8)}for(let i=0;i<60;i++){const v=sl()*7,q=3+sl()*14;n.geo(new T.ConeGeometry(.05,.7+1.4*sl(),3),cos(v)*q,.4,sin(v)*q,[0x2f5a3e,0x27503a][i%2],.2*sl())}g.add(n.klar())
 // kedjorna runt skrovet
 const kl=(pt,N)=>{const l=new T.CatmullRomCurve3(pt.map(q=>new T.Vector3(...q))),c=new T.InstancedMesh(new T.TorusGeometry(.13,.04,5,9).scale(1.45,1,1),new T.MeshLambertMaterial({color:0x56666a}),N),o=new T.Object3D(),v=new T.Vector3(),w=new T.Vector3();for(let i=0;i<N;i++){l.getPointAt(i/(N-1),v);l.getTangentAt(i/(N-1),w);o.position.copy(v);o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),w);o.rotateX(i%2?PI/2:0);o.updateMatrix();c.setMatrixAt(i,o.matrix)}c.frustumCulled=false;g.add(c);return c}
 V.djupked=[kl([[-7,.1,-5],[-3.2,1.2,-1.6],[-2.6,4.2,0],[-2.2,2.4,1.5],[1,.3,4],[6,.1,6]],70),kl([[8,.1,-4],[3.6,1.6,-1.5],[3.0,4.5,-.2],[2.6,2.2,1.6],[-2,.2,5],[-8,.1,4]],74),kl([[2.8,4.6,0],[5,7.5,1.5],[9,14,4],[13,24,7]],80)]
 for(const [x,z,w,o] of [[-6,-9,3,.05],[2,-12,4,.06],[9,-7,2.4,.05],[-12,-4,3.4,.045]]){const m=new T.Mesh(new T.CylinderGeometry(w*.35,w,30,12,1,true),new T.MeshBasicMaterial({color:0x8fe0e8,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.position.set(x,13,z);m.rotation.z=.16;g.add(m)}}
// ubåten där nere: en kopia som byggs först när den behövs
export function djupbat(){if(V.djupsub)return V.djupsub;const b=V.djupsub=V.sub.clone(true);b.visible=true;b.traverse(o=>{if(o.isMesh)o.castShadow=false});for(const q of [...b.children])if(q.userData?.gubbe)b.remove(q);V.djup.add(b);b.position.set(0,3.1,0);b.rotation.set(.10,.35,-.08);return b}
