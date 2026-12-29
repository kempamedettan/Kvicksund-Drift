// William 0.263: hemmafesten hos William på Backastigen 4. Den pågår jämt: poolen är öppen, musiken dunkar ur huset, grabbarna hänger där
// och gästerna springer, dansar, badar och solar.
//
// Allt räknas ut från den gemensamma klockan (klocka), så alla spelare ser samma sak på samma ställe utan att något skickas.
// Gästerna är lådor i en enda InstancedMesh (GAST), grabbarna är vanliga figurer (KVrider) med sina egna kläder från grabbar.js.
// Mått: (f, r) är husets egna meter, samma som i world.js ("Backastigen"): f längs huset, r ut mot poolen. L(f,r) ger kartans punkt.
import * as T from './three.js'
import {GRABBAR} from './grabbar.js'
const {sin,cos,atan2,hypot,PI,min,max,abs,floor}=Math
const HUS=[-467.1,-1381.9,-.148],CA=cos(HUS[2]),SA=sin(HUS[2])
const L=(f,r)=>[HUS[0]+CA*f-SA*r,HUS[1]+SA*f+CA*r],inv=(x,z)=>{const u=x-HUS[0],v=z-HUS[1];return [CA*u+SA*v,CA*v-SA*u]}
const POOL=[4.05,14.8,2.7,4.67]                 // mitten och halva måtten
const DACK=[-.21,8.31,3.56,21.6],DACKH=.565     // trädäcket och hur högt det är över huset
const YTAN=.36                                  // vattnet, över huset
const HOR=130,SYN=190,ROR=140                   // meter: så långt hörs musiken, syns festen och rör sig folk
const BPM=124,VOLYM=.34
const klocka=()=>globalThis.KVM?.now?.()??Date.now()

let A=null,P=null,D=null,Y0=0,klar=false,G=null,GAST=null,LYS=null,natt=0
const mark=(x,z)=>A.hojd(x,z)

// ---------------------------------------------------------------- däcket och poolen (anropas när kartan byggs)
export function golv(D_,groundAt){
 D=D_;const f0=D.pads;Y0=groundAt(D,HUS[0],HUS[1])
 D.pads=(x,z,g)=>{if(x>-472&&x<-452&&z<-1358&&z>-1382){const [f,r]=inv(x,z);if(r>DACK[2]&&r<DACK[3]&&f<DACK[1]&&f>DACK[0]-1.1){const k=min(1,(f-DACK[0]+1.1)/1.1);return max(g,g+(Y0+DACKH-g)*k)}}return f0?.(x,z,g)}}
const ipool=(x,z)=>{const [f,r]=inv(x,z);return abs(f-POOL[0])<POOL[2]&&abs(r-POOL[1])<POOL[3]}

// ---------------------------------------------------------------- gästerna: [hud, hår, topp, byxor, långt hår, längd, bar mage och armar]
const HUD=[0xe6b184,0xc6845a,0x86543a,0xf0c8a0,0xe2a276],HAR=[0x563421,0x211d1c,0xe0b04a,0xf0d890,0x8a3a1c,0x2a1c14]
const BAD=[0xe8327c,0x2aa8ff,0xffd21f,0x35c46a,0xff6a2a,0x8a4cff,0xf4f4f4,0x16181c,0x19c0b8,0xd8261c]
const tjej=i=>({hud:HUD[i*3%5],har:HAR[i*5%6],topp:BAD[i*7%10],byx:BAD[i*7%10],lang:1,s:.93+(i%4)*.02,bad:1})
const kille=i=>({hud:HUD[(i*2+1)%5],har:HAR[(i*3+1)%6],topp:0,byx:BAD[(i*3+2)%10],lang:0,s:1+(i%3)*.03,bad:2})
const gast=i=>({hud:HUD[(i+2)%5],har:HAR[(i*5+2)%6],topp:BAD[(i*3+4)%10],byx:[0x2a3142,0x24272d,0xcdb58a][i%3],lang:i%2,s:.95+(i%4)*.03,bad:0})
// slingor: [f, r, m/s till nästa punkt, sekunder still, vad man gör då]
const SLINGOR=[
 // runt poolen på däcket, med en runda i vattnet
 [[.55,9.3,3.6],[.55,14.8,0,.5,'hopp'],[3.2,14.8,1.1,2.4,'sim'],[5.2,17.6,.9,2,'sim'],[4.6,11.6,1,1.5,'sim'],[4.05,10.4,0,.6,'upp'],[4.05,9.3,2.2,2.5,'vinka']],
 [[7.65,9.4,3.9],[7.65,20.5,3.9],[.5,20.5,3.9,1.5,'jubla'],[.5,9.4,3.9]],
 // hela varvet runt huset
 [[11,-7.5,4.2],[11,8,4],[10,23,3.8],[-11.4,23,4.2,2,'jubla'],[-11.4,-8,4.2],[-3,-9,3.6]],
 // gräset mot poolen
 [[-1.9,14.4,3.4],[-1.9,19.2,3],[-9.2,19.2,3.6,2.5,'vinka'],[-9.2,14.4,3.2]],
 // framsidan
 [[-8,-9,3.8],[-2,-17,3.8,2,'dansa'],[6,-15,3.6],[9,-9,3.4,2.2,'jubla']]]
const LOPARE=[[0,3],[1,3],[2,4],[3,2],[4,2]]        // [slinga, antal]
const DANS=[[-3,8.4],[-4.6,9.2],[-6.3,8.3],[-7.6,9.6],[-3.4,10.6],[-5.4,11.2]]
const SOL=[[-10.6,8.4],[-10.6,10.2],[-10.6,12],[-10.6,13.8]]
const BADAR=[[3,12.2,1],[5.4,13.4,1],[3.3,16.8,2],[5.3,17.9,2]]
const STAR=[[-1.4,-7.6],[0,-8.6],[8.9,-5.4],[9.9,-4.2],[-9.6,5.8],[-8.8,16.7],[-7.2,17.9],[-1.2,22.6],[.4,23.4],[-12.2,2.4]]
const TJ=['Var är min mugg?','Vem kör hem?','Höj!','Vattnet är iskallt!','Sista låten! Nej, jag skojade.','Bäst i hela Kvicksund!','Vem bor här egentligen?','Akta poolkanten!']
// grabbarna: [namn, f, r, vad, tittar mot f, r, repliker]
const G_=[
 ['William',-.9,9.6,'mugg',-4,10,['Välkommen! Skorna av på altanen.','Det är alltid fest här.','Grannarna? De är också här.']],
 ['Kevin',-2.4,6.6,'dj',-4,12,['En låt till!','Hör du basen?','Inga önskelåtar.']],
 ['Isak',-5.6,9.8,'dansa',-4,6,['Dansa då!','Det här är min låt!']],
 ['Olle',-8.9,15.3,'mugg',-7.6,15.8,['Finns det mer chips?','Någon har ätit upp chokladen.']],
 ['Elliot',-7.7,14.3,'mugg',-8.2,15.6,['Vem tog min mugg?','Jag kör inte i dag.']],
 ['Markus',-6.6,15.6,'mugg',-8,15.4,['Vem utmanar i pingis?','Skål!']],
 ['Andersson',-3,17.5,'grill',-3.1,18.6,['Korv om fem minuter.','Ingen rör grillen.']],
 ['Tim',-4.3,16.9,'mugg',-3.1,18,['Är korven klar än?','Säg inget om strumpan.']],
 ['Wille',-4.2,7.9,'jubla',-4,12,['WOOO!','Vilket drag!']],
 ['Jamie',-7,10.9,'dansa',-4,7,['Titta på mig!','Jag kan den här dansen.']],
 ['J-K',1.4,22.6,'prata',-.6,23,['Så jag sa till honom …','Fin tomt det här.']],
 ['Oskar',8,-6.9,'vinka',12,-12,['Här är det!','Kom in, kom in!']]]

const figurer=[]          // {k: utseendet, typ, ...}
function slinga(P_){      // räkna ut tiderna: [start, slut, från, till, sort]
 const n=P_.length,bitar=[];let t=0
 for(let i=0;i<n;i++){const a=P_[i],b=P_[(i+1)%n]
  if(a[3]){bitar.push([t,t+=a[3],a,a,a[4]==='hopp'||a[4]==='upp'?'vila':a[4]])}
  const l=hypot(b[0]-a[0],b[1]-a[1]),d=a[4]==='hopp'?.75:a[4]==='upp'?.8:l/a[2];bitar.push([t,t+=d,a,b,a[4]==='hopp'?'hopp':a[4]==='upp'?'upp':a[4]==='sim'?'sim':'spring'])}
 return {bitar,T:t}}
function lista(){
 let i=0;const S=SLINGOR.map(slinga)
 for(const [s,n] of LOPARE)for(let k=0;k<n;k++)figurer.push({typ:'lop',S:S[s],o:k/n,k:tjej(i++)})
 for(const [f,r] of DANS)figurer.push({typ:'dans',f,r,k:tjej(i++)})
 for(const [f,r] of SOL)figurer.push({typ:'sol',f,r,k:tjej(i++)})
 for(const [f,r,b] of BADAR)figurer.push({typ:'bad',f,r,k:b===1?tjej(i++):kille(i++)})
 STAR.forEach(([f,r],j)=>figurer.push({typ:j%3===2?'dans':'star',f,r,mot:STAR[j^1]||[f-1,r],k:j%4===1?kille(i++):gast(i++)}))
 figurer.forEach((q,j)=>q.nr=j)}

// ---------------------------------------------------------------- kroppen av lådor
const E=new T.Euler(),Q=new T.Quaternion(),V=new T.Vector3(),ETT=new T.Vector3(1,1,1),SK=new T.Matrix4(),M=new T.Matrix4()
const BAS=new T.Matrix4(),L1=new T.Matrix4(),L2=new T.Matrix4(),DELAR=17,C=new T.Color()
let n=0
const led=(ut,far,x,y,z,rx,rz=0,ry=0)=>{E.set(rx,ry,rz);ut.compose(V.set(x,y,z),Q.setFromEuler(E),ETT);ut.premultiply(far)}
const lada=(far,x,y,z,w,h,d)=>{SK.makeScale(w,h,d);SK.setPosition(x,y,z);M.multiplyMatrices(far,SK);GAST.setMatrixAt(n++,M)}
function farga(q){   // samma ordning som i kropp
 const k=q.k,hud=k.hud,b=k.bad,t=b===2?hud:k.topp,arm=b?hud:k.topp,ben=b?hud:k.byx,sko=b?hud:0xf2f2f2
 const l=[hud,k.har,k.har,b===1?hud:t,b===1?k.topp:t,b===2?k.byx:k.byx,ben,sko,ben,sko,arm,hud,arm,hud,ben,ben,0xd8261c]
 l.forEach((c,i)=>GAST.setColorAt(q.nr*DELAR+i,C.set(c)))}
// arm och ben: [vänster, höger], varje [framåt, ut, böj]
function kropp(q,x,y,z,v,luta,ar,be,huv=0,mugg=0,rulla=0){
 const k=q.k,s=k.s;n=q.nr*DELAR
 if(P.park&&q.typ!=='sol'){const dx=x-P.x,dz=z-P.z,d=hypot(dx,dz);if(d<.75){const u=d>.05?dx/d:cos(v),w=d>.05?dz/d:-sin(v);x=P.x+u*.75;z=P.z+w*.75}}   // de väjer för mig
 E.set(luta,v,rulla,'YXZ');BAS.compose(V.set(x,y,z),Q.setFromEuler(E),ETT.set(s,s,s));E.order='XYZ';ETT.set(1,1,1)
 led(L1,BAS,0,1.42,0,huv);lada(L1,0,.15,.01,.25,.27,.25);lada(L1,0,.3,-.01,.28,.09,.29);k.lang?lada(L1,0,.06,-.13,.28,.46,.08):lada(L1,0,.2,-.12,.28,.2,.06)
 lada(BAS,0,1.13,0,.38,.52,.23);k.bad===1?lada(BAS,0,1.24,0,.392,.13,.242):lada(BAS,0,1.13,0,.386,.5,.236);lada(BAS,0,k.bad===2?.84:.9,0,k.bad===2?.4:.392,k.bad===2?.16:.13,k.bad===2?.26:.242)
 const knan=[]
 for(let i=0;i<2;i++){const e=i?1:-1,b=be[i];led(L1,BAS,e*.1,.874,0,b[0],e*(b[1]||0));lada(L1,0,-.21,0,.155,.42,.17);led(L2,L1,0,-.42,0,b[2]);lada(L2,0,-.4,.05,.14,.08,.26);knan.push(L2.clone())}
 for(let i=0;i<2;i++){const e=i?1:-1,a=ar[i];led(L1,BAS,e*.245,1.34,0,a[0],e*a[1]);lada(L1,0,-.14,0,.105,.3,.13);led(L2,L1,0,-.28,0,a[2]);lada(L2,0,-.15,0,.095,.32,.11);if(i)knan.push(L2.clone())}
 lada(knan[0],0,-.19,0,.13,.38,.14);lada(knan[1],0,-.19,0,.13,.38,.14)
 mugg?lada(knan[2],0,-.33,.07,.08,.12,.08):lada(BAS,0,1,0,.01,.01,.01)}
const STA=[[0,.03,0],[0,.03,0]]
function dansen(q,x,z,v,t,b){   // fyra olika danser i takt (b = slag)
 const w=sin(b*PI),h=abs(w),s=q.nr%4,g=[[-.3*h,.05,.6*h],[-.3*h,.05,.6*h]],y=mark(x,z)-.045*h
 if(s===0)kropp(q,x,y,z,v+.35*sin(b*PI/2),0,[[-2.7+.3*w,.25,-.4],[-2.7-.3*w,.25,-.4]],g)
 else if(s===1)kropp(q,x,y,z,v+.2*w,.06,[[-1.2+.6*w,.25,-1.2],[-1.2-.6*w,.25,-1.2]],g,.08*w)
 else if(s===2)kropp(q,x,y+.16*max(0,sin(b*PI*2)),z,v,0,[[-2.9,.35,-.15],[-.5,.4,-1.4]],STA,-.1)
 else kropp(q,x+.12*w,y,z,v+b*PI/8,0,[[-.4,.9+.3*w,-.6],[-.4,.9-.3*w,-.6]],g)}
const vattnet=()=>Y0+YTAN
function ligg(q,t){const v=vattnet()-1.12+.05*sin(t*2+q.nr);return v}
function rita(q,ms){
 const t=ms/1000,b=t*BPM/60
 if(q.typ==='dans'){const [x,z]=L(q.f,q.r);return dansen(q,x,z,-HUS[2]+(q.nr%3-1)*.7,t,b+q.nr*.25*0)}
 if(q.typ==='sol'){const [x,z]=L(q.f,q.r),v=PI/2-HUS[2];kropp(q,x-cos(HUS[2])*.85,mark(x,z)+.5,z-SA*.85,v,-PI/2,[[-.05,.12,-.05],[q.nr%2?-3:-.05,.15,-.2]],[[0,.05,0],[q.nr%2?-.7:0,.05,q.nr%2?1.3:0]]);return}
 if(q.typ==='star'){const [x,z]=L(q.f,q.r),[u,v]=L(...q.mot),p=max(0,sin(t*.7+q.nr*2));return kropp(q,x,mark(x,z),z,atan2(u-x,v-z),0,[[-.15+.35*max(0,sin(t*1.3+q.nr)),.1,-.4],[-.7-.7*p*p,.05,-1.1-.8*p*p]],STA,.05*sin(t*1.1+q.nr),1,.02*sin(t*.8+q.nr))}
 if(q.typ==='bad'){const w=sin(t*.35+q.nr*1.7),[x,z]=L(q.f+.35*w,q.r+.4*cos(t*.3+q.nr)),[u,v]=L(4.3,15);const boll=(t/1.6+q.nr)%4<.7
  return kropp(q,x,ligg(q,t),z,atan2(u-x,v-z),0,boll?[[-2.6,.1,-.3],[-2.6,.1,-.3]]:[[-1.3+.3*sin(t*3),.5,-.3],[-1.3-.3*sin(t*3),.5,-.3]],[[-.3*sin(t*4),.1,.4],[.3*sin(t*4),.1,.4]])}
 // löpare
 const S=q.S,l=(t+q.o*S.T)%S.T,B=S.bitar;let i=0;while(i<B.length-1&&l>=B[i][1])i++
 const [t0,t1,a,c,sort]=B[i],k=(l-t0)/(t1-t0),[x,z]=L(a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k)
 // riktningen vrids mjukt in i svängen
 const n0=B[(i+1)%B.length],rikt=q=>{const [X,Z]=L(q[3][0],q[3][1]),[U,W]=L(q[2][0],q[2][1]);return hypot(X-U,Z-W)>.01?atan2(X-U,Z-W):null}
 let v=rikt(B[i])??rikt(B[(i+B.length-1)%B.length])??0;const nv=rikt(n0),kv=max(0,1-(t1-l)/.28);if(nv!=null&&a!==c)v+=atan2(sin(nv-v),cos(nv-v))*.5*kv
 {const f=B[(i+B.length-1)%B.length],fv=rikt(f),fk=max(0,1-(l-t0)/.28);if(fv!=null&&a!==c)v+=atan2(sin(fv-v),cos(fv-v))*.5*fk}
 if(sort==='spring'){const m=a[2]||3,f=t*m*2.35+q.nr,s=sin(f),A_=min(1,m/3.6);return kropp(q,x,mark(x,z)+.05*abs(cos(f))*A_,z,v,.1*A_,[[-.9*s*A_-.1,.12,-1.1],[.9*s*A_-.1,.12,-1.1]],[[.85*s*A_,.02,.35+.75*max(0,-cos(f))*A_],[-.85*s*A_,.02,.35+.75*max(0,cos(f))*A_]])}
 if(sort==='hopp'){const y0=Y0+DACKH,y1=vattnet()-1.12,y=y0+(y1-y0)*k+1.5*4*k*(1-k)*.55;if(k>.86&&t-(q.plask||0)>2){q.plask=t;plaska(x,z)}return kropp(q,x,y,z,v,.15,[[-2.7,.4,-.2],[-2.7,.4,-.2]],[[-1.2*sin(k*PI),.1,1.5*sin(k*PI)],[-1.2*sin(k*PI),.1,1.5*sin(k*PI)]])}
 if(sort==='upp'){const y=vattnet()-1.12+(Y0+DACKH-vattnet()+1.12)*min(1,k*1.15);return kropp(q,x,y,z,v,.2*(1-k),[[-1+.8*k,.15,-.8],[-1+.8*k,.15,-.8]],[[-.9*sin(k*PI),.05,1.1*sin(k*PI)],[0,.05,0]])}
 if(sort==='sim')return kropp(q,x,ligg(q,t),z,v,.12,[[-1.5+.7*sin(t*4),.35,-.3],[-1.5-.7*sin(t*4),.35,-.3]],[[.35*sin(t*6),.05,.3],[-.35*sin(t*6),.05,.3]])
 if(sort==='vinka')return kropp(q,x,mark(x,z),z,v+.5,0,[[0,.1,-.2],[-2.8,.3+.25*sin(t*9),-.3]],STA)
 if(sort==='jubla'){const j=max(0,sin(t*7));return kropp(q,x,mark(x,z)+.25*j,z,v,0,[[-2.9,.3+.1*sin(t*14),-.1],[-2.9,.3-.1*sin(t*14),-.1]],STA)}
 if(sort==='dansa')return dansen(q,x,z,v,t,b)
 kropp(q,x,mark(x,z),z,v,0,[[0,.1,-.2],[0,.1,-.2]],STA)}

// ---------------------------------------------------------------- vattenstänket
const DROPP=60,dropp=[];let SP=null,di=0
function plaska(x,z){if(!SP)return;const y=vattnet();for(let i=0;i<20;i++){const a=i/20*PI*2,s=.8+(i*7%5)*.35;dropp[di++%DROPP]={x,y,z,vx:cos(a)*s,vy:2.2+(i*3%4)*.6,vz:sin(a)*s,t:0}}
 const d=hypot(P.x-x,P.z-z);if(d<45)brus(.28,900,.13*(1-d/45))}
function dropparna(dt){let m=0;for(let i=0;i<DROPP;i++){const p=dropp[i];let s=0;if(p&&p.t<1.1){p.t+=dt;p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;s=.09*(1-p.t/1.2);m=1}SK.makeScale(s,s,s);if(p)SK.setPosition(p.x,p.y,p.z);SP.setMatrixAt(i,SK)}
 SP.visible=!!m;SP.instanceMatrix.needsUpdate=true}

// ---------------------------------------------------------------- sakerna: DJ-bord, dansgolv, bar, grill, solstolar, lampor och ballonger
const golvrutor=[],lampor=[],fonster=[],skuggor=[]
let boll=null,ringar=[]
function bygg(){
 klar=true;const sc=globalThis.KVscene;G=new T.Group();G.name='fest';sc.add(G)
 const lad=[],rot=new T.Quaternion().setFromEuler(new T.Euler(0,-HUS[2],0))
 const b=(f,r,h,w,l,d,c,mk)=>{const [x,z]=L(f,r);lad.push([x,(mk??mark(x,z))+h,z,w,l,d,c])}
 // DJ-bordet och högtalarna mot husväggen
 b(-3.6,6,.5,2.4,1,.7,0x1d2026);b(-3.6,6,1.04,2.6,.08,.85,0x2f343c);for(const k of [-.7,.7]){b(-3.6+k,6,1.1,.6,.06,.6,0x0d0f12);b(-3.6+k,6,1.14,.42,.03,.42,0xb9c0c7)}b(-3.6,6,1.12,.4,.1,.5,0x46e0ff)
 for(const f of [-6,-1.3])for(let i=0;i<2;i++){b(f,6,.5+i*.98,.95,.94,.8,0x15171b);b(f,6.41,.38+i*.98,.6,.5,.04,0x3a3f47);b(f,6.41,.78+i*.98,.3,.2,.04,0x3a3f47)}
 // baren med muggar, hink med is och skålar
 b(-8,15.6,.46,2.6,.92,.9,0xb88c64);b(-8,15.6,.96,2.8,.08,1.1,0xe8d2ae);for(let i=0;i<12;i++)b(-9.1+i%6*.3,15.35+(i>5?.4:0),1.06,.09,.14,.09,i%3?0xd8261c:0xf4f4f4);b(-7,15.6,1.13,.5,.26,.5,0xb9c0c7);b(-7,15.6,1.27,.42,.05,.42,0xd8f2ff)
 // grillen
 b(-3.1,18.7,.42,.1,.8,.1,0x24272c);b(-3.1,18.7,.88,.95,.22,.6,0x24272c);b(-3.1,18.7,1,.85,.03,.5,0x8a8f96);for(let i=0;i<5;i++)b(-3.4+i*.15,18.7,1.04,.06,.06,.34,0xa4502a)
 // solstolarna
 for(const [f,r] of SOL){b(f,r,.3,2.05,.1,.72,0xf4efe2);b(f,r,.37,2,.05,.66,BAD[floor(r*3)%6]);for(const k of [-.85,.85])b(f+k,r,.13,.07,.26,.6,0x9a7a50)}
 // parasoll, handdukar och badtofflor
 for(const [f,r] of [[-11.7,9.3],[-11.7,12.9]]){b(f,r,1.2,.06,2.4,.06,0xf4f4f4);b(f,r,2.4,2.2,.1,2.2,0xe8327c);b(f,r,2.52,1.4,.12,1.4,0xf4f4f4)}
 for(let i=0;i<5;i++)b(-2.2-i*.35,21.3+i%2*.9,.03,.7,.03,1.5,BAD[i*3%10])
 // vimplarna och stolparna till ljusslingorna
 const STO=[[-1.1,7.4],[-10,7.4],[-10,19.6],[-1.1,19.6],[8.1,21.2],[8.1,4.4]],TOPP=STO.map(([f,r])=>{const [x,z]=L(f,r),y=mark(x,z);lad.push([x,y+1.6,z,.09,3.2,.09,0x56493c]);return [x,y+3.15,z]})
 const PAR=[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[0,2],[1,3]]
 PAR.forEach(([i,j],m)=>{const a=TOPP[i],c=TOPP[j],l=hypot(c[0]-a[0],c[2]-a[2]),N=max(4,floor(l/.75));for(let q=1;q<N;q++){const k=q/N,x=a[0]+(c[0]-a[0])*k,z=a[2]+(c[2]-a[2])*k,y=a[1]+(c[1]-a[1])*k-.55*sin(k*PI);if(m<6&&q%2)lad.push([x,y-.16,z,.22,.24,.02,BAD[(q+m)%6]]);else lampor.push([x,y-.05,z,(q+m*3)%4])}})
 // lampor längs takfoten
 for(let i=0;i<=22;i++)for(const s of [-1,1]){const [x,z]=L(-6.8+i*.62,s*4.05);lampor.push([x,Y0+3.78,z,i%4])}
 // ballonger i klasar
 const kl=[];for(const [f,r,h] of [[-1.2,4.1,3.2],[6.7,4.1,3.2],[.1,21.3,2.1],[8.1,21.3,3.6],[-7,-4.1,3.2],[7,-4.1,3.2]])for(let i=0;i<6;i++){const [x,z]=L(f+.24*cos(i*1.05),r+.24*sin(i*1.05));kl.push([x,Y0+h+(i%3)*.22,z,BAD[(i+floor(f))%6+(i<0?0:0)]??0xe8327c])}
 const kub=new T.BoxGeometry(1,1,1),O=new T.Object3D()
 const SM=new T.InstancedMesh(kub,new T.MeshLambertMaterial({color:0xffffff}),lad.length);lad.forEach(([x,y,z,w,l,d,c],i)=>{O.position.set(x,y,z);O.quaternion.copy(rot);O.scale.set(w,l,d);O.updateMatrix();SM.setMatrixAt(i,O.matrix);SM.setColorAt(i,C.set(c))})
 const BM=new T.InstancedMesh(new T.SphereGeometry(.17,8,7),new T.MeshLambertMaterial({color:0xffffff}),kl.length);O.quaternion.identity();O.scale.set(1,1.15,1);kl.forEach(([x,y,z,c],i)=>{O.position.set(x,y,z);O.updateMatrix();BM.setMatrixAt(i,O.matrix);BM.setColorAt(i,C.set(c))})
 // det som lyser: dansgolvet, lamporna och fönstren med folk som dansar där inne
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){const f=-7.9+i*1,r=7.9+j*1,[x,z]=L(f,r);golvrutor.push([x,mark(x,z)+.045,z,.96,.05,.96,i+j])}
 for(const [f,r,h,w,l] of [[-5.13,1,2.13,1.34,1.73],[-2.61,1,2.13,1.34,1.73],[.34,1,2.13,1.34,1.73],[4.71,1,2.13,1.34,1.73],[2.53,1.045,1.98,1.2,1.91],[-5.2,-1,2.22,1.15,1.55],[-3.22,-1,2.22,1.15,1.55],[5.69,-1,2.22,1.15,1.55]]){const [x,z]=L(f,r*3.858);fonster.push([x,Y0+h,z,w,l,.02]);for(let i=0;i<2;i++)skuggor.push([f+(i-.5)*w*.48,r*3.872,Y0+h-l/2,w,l,r>0?1:-1,skuggor.length])}
 LYS=new T.InstancedMesh(kub,new T.MeshBasicMaterial({color:0xffffff}),golvrutor.length+lampor.length+fonster.length)
 ;[...golvrutor,...lampor.map(([x,y,z])=>[x,y,z,.09,.11,.09]),...fonster].forEach(([x,y,z,w,l,d],i)=>{O.position.set(x,y,z);O.quaternion.copy(rot);O.scale.set(w,l,d);O.updateMatrix();LYS.setMatrixAt(i,O.matrix);LYS.setColorAt(i,C.set(0xffffff))})
 SKU=new T.InstancedMesh(kub,new T.MeshBasicMaterial({color:0x14101c}),skuggor.length*3)
 GAST=new T.InstancedMesh(kub,new T.MeshLambertMaterial({color:0xffffff}),figurer.length*DELAR);GAST.castShadow=true
 SP=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xd8f6ff}),DROPP);SP.visible=false
 SM.castShadow=true;SM.receiveShadow=true
 for(const m of [SM,BM,LYS,SKU,GAST,SP]){m.frustumCulled=false;m.raycast=()=>{};G.add(m)}
 for(const q of figurer)farga(q);GAST.instanceColor.needsUpdate=true
 // badringar och badboll
 for(const [f,r,c] of [[2.6,18.2,0xff7ab0],[5.6,11.4,0xffd21f]]){const m=new T.Mesh(new T.TorusGeometry(.42,.15,7,16),new T.MeshLambertMaterial({color:c}));m.rotation.x=PI/2;m.castShadow=true;G.add(m);ringar.push([m,f,r])}
 boll=new T.Mesh(new T.SphereGeometry(.19,10,8),new T.MeshLambertMaterial({color:0xff5a4a}));G.add(boll)
 // skylten på huset
 {const c=document.createElement('canvas');c.width=1024;c.height=110;const x=c.getContext('2d');x.fillStyle='#16181c';x.fillRect(0,0,1024,110);x.font='italic 900 84px Arial';x.textAlign='center';x.textBaseline='middle';'HEMMAFEST'.split('').forEach((t,i)=>{x.fillStyle=['#ff5a9a','#46e0ff','#ffd21f','#7dff6a'][i%4];x.fillText(t,150+i*91,58)})
  const m=new T.Mesh(new T.PlaneGeometry(4.6,.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)})),[u,v]=L(-2.4,3.99);m.position.set(u,Y0+3.42,v);m.rotation.y=-HUS[2];m.raycast=()=>{};G.add(m)}}
let SKU=null

// ---------------------------------------------------------------- grabbarna
const lapp=text=>{const c=document.createElement('canvas');c.width=512;c.height=80;const x=c.getContext('2d');x.font='bold 40px Arial';const b=min(504,x.measureText(text).width+44);x.fillStyle='#0a1a30d9';x.beginPath();x.roundRect((512-b)/2,8,b,64,18);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,42)
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(512/80*.26,.26,1);s.raycast=()=>{};return s}
const GR=G_.map(([namn,f,r,vad,mf,mr,sager],i)=>({namn,f,r,vad,mf,mr,sager,i,b:null}))
let sagT=0
function grabbarna(ms,d0){
 const t=ms/1000,b=t*BPM/60
 for(const g of GR){
  if(!g.b){if(d0>90||!globalThis.KVrider)continue;g.b=globalThis.KVrider();g.b.dress(GRABBAR[g.namn]);g.b.prat=1.95;const l=g.lapp=lapp(g.namn);l.position.y=2.12;g.b.g.add(l)
   if(g.vad==='mugg'){const m=new T.Mesh(new T.CylinderGeometry(.045,.035,.12,8),new T.MeshLambertMaterial({color:0xd8261c})),a=g.b.arms.find(a=>a[1]<0);m.position.set(0,-.32,.08);a?.[2].add(m)}}
  const o=g.b.g;o.visible=d0<120;if(!o.visible)continue
  const [x,z]=L(g.f,g.r),[u,w]=L(g.mf,g.mr),d=hypot(P.x-x,P.z-z),mot=d<4.5&&g.vad!=='dansa'&&g.vad!=='dj'?atan2(P.x-x,P.z-z):atan2(u-x,w-z)
  g.v??=mot;g.v+=atan2(sin(mot-g.v),cos(mot-g.v))*.08;g.lapp.visible=d<14
  o.rotation.set(0,g.v,0);let y=mark(x,z)
  const id={dansa:g.i%2?9:1,jubla:2,vinka:0}[g.vad]
  if(id!=null&&(id!==0||t%9<3.5))y+=g.b.emote(id,id===0?t:b/2*1.142)||0   // dansen går i takt med musiken
  else{const p=max(0,sin(t*.6+g.i*1.9))**2,arb=g.vad==='dj'||g.vad==='grill'
   for(const [a,k,e] of g.b.arms){a.position.z=0;if(arb){a.rotation.set(-.85+.12*sin(b*PI+k),0,-k*.12);e.rotation.set(-.55,0,0)}else if(k<0&&g.vad==='mugg'){a.rotation.set(-.62-.6*p,0,.08);e.rotation.set(-1-.9*p,0,0)}else{a.rotation.set(-.06+.05*sin(t*1.4+g.i),0,k*.08);e.rotation.set(-.2,0,0)}}
   for(const [h,kn] of g.b.legs){h.rotation.set(0,0,0);kn.rotation.x=0}
   const h=Array.isArray(g.b.head)?g.b.head[0]:g.b.head;h.rotation.set(g.vad==='dj'?.12+.1*sin(b*PI*2):0,.15*sin(t*.5+g.i*2),0)}
  o.position.set(x,y,z)
  if(d<8&&d>1.2&&P.park&&performance.now()>sagT){sagT=performance.now()+9000;const s=g.sager.concat(TJ[floor(t)%TJ.length]);globalThis.KVspeak?.(g.b,s[floor(Math.random()*s.length)],3400)}}}

// ---------------------------------------------------------------- musiken: dunk, dunk, dunk. Långt bort hörs bara basen
let nod=null,nasta=0
function brus(tid,f,v){const S=A.ljud();if(!S?.ac||!S.out)return;const a=S.ac,l=floor(a.sampleRate*tid),B=a.createBuffer(1,l,a.sampleRate),q=B.getChannelData(0);for(let i=0;i<l;i++)q[i]=(Math.random()*2-1)*(1-i/l)**2;const s=a.createBufferSource(),fi=a.createBiquadFilter(),g=a.createGain();s.buffer=B;fi.type='bandpass';fi.frequency.value=f;g.gain.value=v;s.connect(fi).connect(g).connect(S.out);s.start()}
const BASG=[45,45,41,41,48,48,43,43],MEL=[69,72,76,72,69,72,77,76,67,72,76,79,67,71,74,71],hz=m=>440*2**((m-69)/12)
function musik(ms,d){
 const S=A.ljud(),pa=S?.ac&&S.out&&d<HOR
 if(!pa){if(nod){nod.g.gain.value=0;nasta=0}return}
 const a=S.ac;if(!nod||nod.a!==a){const g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.Q.value=.6;f.connect(g).connect(S.out);g.gain.value=0;nod={a,g,f}}
 const k=max(0,1-d/HOR);nod.g.gain.setTargetAtTime(VOLYM*k*k,a.currentTime,.15);nod.f.frequency.setTargetAtTime(d<14?6500:max(130,6500*Math.exp(-(d-14)/9)),a.currentTime,.2)
 const slag=60000/BPM/2,nu=ms/slag;if(!(nasta>=nu-1&&nasta<nu+6))nasta=Math.ceil(nu)
 while(nasta<nu+1.6){const N=nasta++,t=a.currentTime+max(0,(N-nu)*slag/1000),n=N%1024   // N är för stort för >>
  const ton=(typ,f0,f1,l,v)=>{const o=a.createOscillator(),g=a.createGain();o.type=typ;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+.09);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(nod.f);o.start(t);o.stop(t+l+.02)}
  if(n%2===0)ton('sine',150,46,.26,1.1);else ton('sawtooth',hz(BASG[(n>>3)%8]),hz(BASG[(n>>3)%8]),.2,.3)
  if(d<45){if(n%2)ton('square',7800,7800,.035,.035);if((n>>6)%4!==3&&n%16<13)ton('triangle',hz(MEL[(n+(n>>4)*3)%16]),hz(MEL[(n+(n>>4)*3)%16]),.17,.13)}}}

// ---------------------------------------------------------------- varje bildruta
const FARG=[0xff3c8a,0x35d0ff,0xffd21f,0x6aff5a,0xa45cff,0xff7a2a].map(c=>new T.Color(c)),SVART=new T.Color(0x0c0e14)
let lysT=-1,varv=0
function lyset(ms){
 const s=floor(ms/(60000/BPM));if(s===lysT)return;lysT=s;let i=0
 for(const q of golvrutor)LYS.setColorAt(i++,C.copy(FARG[(q[6]*2+s*(1+q[6]%3))%6]).lerp(SVART,(q[6]+s)%2?.55:.05))
 for(const q of lampor)LYS.setColorAt(i++,C.copy(FARG[(q[3]+s)%6]).lerp(SVART,(q[3]+s)%4===0?.5:0))
 for(let k=0;k<fonster.length;k++)LYS.setColorAt(i++,C.copy(FARG[(k*2+s)%6]).lerp(SVART,.18))
 LYS.instanceColor.needsUpdate=true}
function inne(ms){   // skuggorna som dansar innanför fönstren
 const b=ms/60000*BPM;let i=0
 for(const [f,r,y,w,l,s,k] of skuggor){const g=.06*sin(b*PI+k),h=.05*abs(sin(b*PI+k*.5)),arm=(floor(b/8)+k)%3===0
  for(const [df,dy,W,H] of [[g,.48+h,.3,.95],[g*1.5,1.12+h,.2,.22],[g+(k%2?.17:-.17),arm?1.2+h:.62+h,.08,.42]]){const [x,z]=L(f+df,r);SK.makeRotationY(-HUS[2]);SK.scale(V.set(W,H,.012));SK.setPosition(x,y+dy,z);SKU.setMatrixAt(i++,SK)}}
 SKU.instanceMatrix.needsUpdate=true}
function tick(dt){
 if(!A||!globalThis.KVscene||!D)return
 const [cx,cz]=L(0,8),d=hypot(P.x-cx,P.z-cz),hem=A.home(),ms=klocka()
 musik(ms,hem?1e9:d)
 if(!klar){if(d>SYN+60)return;lista();bygg()}
 G.visible=d<SYN;for(const g of GR)if(g.b&&(d>120||hem))g.b.g.visible=false
 if(!G.visible||hem)return
 lyset(ms);if(d<60)inne(ms)
 if(d<ROR&&(d<60||++varv%3===0)){for(const q of figurer)rita(q,ms);GAST.instanceMatrix.needsUpdate=true}
 grabbarna(ms,d);dropparna(min(dt,.05))
 const t=ms/1000,y=vattnet();for(const [m,f,r] of ringar){const [x,z]=L(f+.3*sin(t*.21+f),r+.4*cos(t*.17+r));m.position.set(x,y+.06+.03*sin(t*1.7+f),z);m.rotation.z=t*.12}
 {const k=(t/1.6)%1,i=floor(t/1.6)%4,a=BADAR[(i*3)%4],c=BADAR[((i+1)*3)%4],[x,z]=L(a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k);boll.position.set(x,y+.75+1.5*4*k*(1-k)*.6,z);boll.rotation.x=t*3}}

export const FEST=globalThis.KVFEST={init(a){A=a;P=a.P},tick,pool:ipool,get yta(){return Y0+YTAN},_:{L,inv,figurer,GR,get G(){return G}}}
