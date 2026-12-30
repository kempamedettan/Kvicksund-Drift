// William 0.275: släpvagnen vid skolan, grabbarna med mopederna och den röda Volvon (taxiuppdragen grabbarna och volvon i taxi.js).
// Alla spelare räknar ut samma sak. Faserna (th i world.js, se taxihandelse.js):
// 14 = kör med grabbarna på vagnen, 15 = någon flyger av [x,z,när,riktning], 17 = går tillbaka [x,z,när], 18 = kliver på [x,z,när,vinkel],
// 19 = väntar vid skolan medan vagnen är kopplad, 20 = Volvon står kvar vid vägen. Kraschen är en egen händelse ('volvo') till alla.
import * as T from './three.js'
const {sin,cos,min,max,hypot,atan2,PI,random,floor}=Math
export const VAGN=[912,186,-2.2]              // där vagnen står när ingen har den: kopplingens x, z och åt vilket håll den pekar
export const KURVA=[-536,629],KORS=[828,208]  // svängen där någon ramlar av, och korsningen där Volvon kommer
const L=3.2,KROK=2.35,GOLV=.66,HALL=[917.6,220.7,.71]   // vagnens längd till hjulen, bilens dragkrok, flaket, hålet i idrottshallens vägg
export const PASLID=9.5,FLYG=1.6,TRAFF=1.7,BRANN=70
const FLYGER=8                                // numret i folk på den som ramlar av
const nu=()=>globalThis.KVM?.now?.()??Date.now(),fx=()=>globalThis.KVRPG?.fx
const box=new T.BoxGeometry(1,1,1)
let A=null
export const initSlap=a=>{A=a}
const del=(p,x,y,z,w,h,d,c,lys)=>{const m=new T.Mesh(box,lys?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:35,specular:0x222222}));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.raycast=()=>{};p.add(m);return m}
const hjul=(p,x,y,z,r,b)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,b,12),new T.MeshLambertMaterial({color:0x15161a}));m.rotation.z=PI/2;m.position.set(x,y,z);m.raycast=()=>{};p.add(m);del(p,x+(x>0?b/2:-b/2),y,z,.03,r*.9,r*.9,0xc3c8cc)}
const iScen=g=>{g.userData.ingenSno=true;globalThis.KVscene.add(g);return g}

// ---------------------------------------------------------------- vagnen: nosen mot −z, kopplingen i mitten av världen
function nyVagn(){
 const g=new T.Group(),B=0x2f62a8,TRA=0xa9794a
 del(g,0,.48,.62,.1,.09,1.35,0x2b2f33);del(g,0,.48,.02,.2,.13,.24,0x15171a);del(g,.14,.3,.5,.06,.55,.06,0x8b9196)
 del(g,0,.54,3.3,1.9,.1,4.3,0x2b2f33);del(g,0,GOLV-.05,3.3,1.84,.06,4.24,TRA);for(let i=0;i<6;i++)del(g,0,GOLV-.015,1.5+i*.72,1.8,.02,.03,0x6e4c2c)
 for(const s of [-1,1]){del(g,s*.95,.86,3.3,.06,.36,4.3,B);del(g,s*.985,.92,3.3,.01,.07,4.2,0xf2f2ee);for(const z of [1.2,3.3,5.4])del(g,s*.97,.86,z,.08,.42,.08,0x23262a);hjul(g,s*1.02,.32,L,.32,.2);del(g,s*1.02,.7,L,.26,.05,.86,0x23262a);del(g,s*.7,.6,5.49,.3,.11,.04,0xd0281c,true)}
 del(g,0,.86,1.17,1.9,.36,.06,B);del(g,0,.86,5.43,1.9,.36,.06,B)
 for(const s of [-1,1])del(g,s*.66,GOLV+.14,3.3,.42,.28,3.7,0xd9b85a)   // halmbalar att sitta på
 const t=new T.Mesh(new T.CircleGeometry(.2,3),new T.MeshBasicMaterial({color:0xff5a1f,side:T.DoubleSide}));t.rotation.z=PI/2;t.position.set(0,.88,5.48);t.raycast=()=>{};g.add(t)
 return iScen(g)}
const mark=(x,z)=>globalThis.KVfoot?.(x,z,A.hojd(x,z)+1.2)??A.hojd(x,z)
function stallVagn(m,x,z,b){const y=mark(x,z),h=mark(x-cos(b)*L,z-sin(b)*L);m.visible=true;m.position.set(x,y,z);m.rotation.set(atan2(y-h,L),-b-PI/2,0,'YXZ')}
// vagnen följer efter kroken, hjulen rullar bara framåt och bakåt
function dra(E,q){const x=q.x-cos(q.a)*KROK,z=q.z-sin(q.a)*KROK;let s=E.sl
 if(!s||hypot(s.x-x,s.z-z)>14)s=E.sl={x,z,b:q.a,u:x-cos(q.a)*L,v:z-sin(q.a)*L}
 let b=atan2(z-s.v,x-s.u),d=atan2(sin(b-q.a),cos(b-q.a));d=max(-1.15,min(1.15,d));b=q.a+d;Object.assign(s,{x,z,b,u:x-cos(b)*L,v:z-sin(b)*L});return s}
const visaVagn=(E,s)=>{E.vagn??=nyVagn();stallVagn(E.vagn,s.x,s.z,s.b)}
const pa=(s,f,r)=>[s.x-cos(s.b)*f-sin(s.b)*r,s.z-sin(s.b)*f+cos(s.b)*r]
const PLATS=[[1.9,-.62],[1.9,.62],[3.2,-.62],[3.2,.62],[4.5,-.62],[4.5,.62]]
const hojdPa=(s,f)=>{const y=mark(s.x,s.z);return y+(mark(s.u,s.v)-y)*f/L}
const sitt=(f,v)=>f.legs.forEach(l=>{l[0].rotation.x=-1.5;l[1].rotation.x=v??1.4})
const armar=(f,fn)=>f.arms.forEach(a=>{const [o,u,s]=typeof a[1]==='number'?[a[0],a[2],a[1]]:a;fn(o,u,s)})
const nolla=f=>{armar(f,(o,u)=>{o.rotation.set(0,0,0);u.rotation.set(0,0,0)});if(f.head)f.head.rotation.x=0}
function sitter(E,K,sc,i,t,namn=''){   // folk nummer i på sin plats på vagnen
 const s=E.sl,[f,r]=PLATS[i-4],p=sc.folk[i],g=K.gubbe(E,i,p,namn);if(!g)return
 const [x,z]=pa(s,f,r);nolla(g);K.stall(E,i,x,hojdPa(s,f)+GOLV+.28-.80*p[2]+.03*sin(t*9+i*2),z,atan2(sin(s.b)*Math.sign(r),-cos(s.b)*Math.sign(r)));sitt(g)
 if((t*.4+i*.37)%3<.9)armar(g,(o,u,q)=>{o.rotation.set(-2.8+sin(t*10+i)*.2,0,q*.3)})}

// ---------------------------------------------------------------- skolgården: fem mopeder på rad, en som stegrar och några som sitter och dricker läsk
const GARD=[[-3.6,-1.2],[-1.9,-1.5],[-.1,-1.6],[1.7,-1.5],[3.4,-1.2]],SITTER=[[-2.6,1.9],[-.9,2.5],[.9,2.5],[2.5,1.8]],RAD=6.5
function moppe(E,i){return (E.mopeder??=[])[i]??=(()=>{const m=globalThis.KVRIDEMODELS?.moped?.clone();if(!m)return null;m.visible=true;return iScen(m)})()}
function skolgard(E,K,sc,x,z,t,med,SAK){
 GARD.forEach(([u,v],i)=>{const m=moppe(E,i);if(m){m.visible=true;m.position.set(x+u,mark(x+u,z+v)+.02,z+v);m.rotation.set(0,PI+.25*(i-2)*.4,.09,'YXZ')}})
 const m=moppe(E,5),a=t*.95,mx=x+cos(a)*RAD,mz=z+.4+sin(a)*RAD*.85,h=atan2(-sin(a),cos(a)*.85),q=t%6.5,w=q<4?.85*sin(PI*min(1,q/.5)/2)*min(1,(4-q)/.5)*(1+.08*sin(q*9)):0,y=mark(mx,mz)
 if(m){m.visible=med;m.position.set(mx,y+sin(w)*.6,mz);m.rotation.set(-w,h,0,'YXZ');m.rotation.x=E.mopVand?w:-w}
 if(!med)return
 for(let i=0;i<10;i++){const p=sc.folk[i],f=K.gubbe(E,i,p,p[0]);if(!f)continue;nolla(f)
  if(i<5){const [u,v]=GARD[i];K.stall(E,i,x+u,mark(x+u,z+v)+.12,z+v-.12,.1*(i-2));sitt(f,1.1);SAK.burk(f)}
  else if(i===5){K.stall(E,i,mx-sin(h)*.15,y+.14+sin(w)*.62,mz-cos(h)*.15,h,-w*.8);sitt(f,1.1);armar(f,(o,u)=>{o.rotation.x=-1.25})}
  else{const [u,v]=SITTER[i-6];K.stall(E,i,x+u,mark(x+u,z+v)-.42*p[2],z+v,atan2(-u,-v));sitt(f,1.5);SAK.burk(f)}
  if(i!==5&&f.saker.burk){const d=max(0,sin(t*.8+i*1.7));armar(f,(o,u,s)=>{if(s<0){o.rotation.x=-.75-.5*d;u.rotation.x=-.9-1.0*d}});f.head.rotation.x=-.3*d*d}}}
const doljGard=E=>{for(const m of E.mopeder||[])if(m)m.visible=false}
export function doljSlap(E){doljGard(E);if(E.vagn)E.vagn.visible=false;if(E.volvo)E.volvo.visible=false}
export function rensaSlap(E){for(const m of [...E.mopeder||[],E.vagn,E.volvo])m?.removeFromParent()}

// ---------------------------------------------------------------- den röda Volvon: påhittad, fyrkantig och trött
function nyVolvo(){const g=new T.Group(),R=0xa8241b,GL=0x1c262e,K=0x17191c
 del(g,0,.62,0,1.72,.5,4.7,R);del(g,0,.4,0,1.66,.16,4.6,K);del(g,0,1.12,.35,1.5,.52,2.5,GL);del(g,0,1.41,.4,1.46,.07,2.2,R)
 for(const s of [-1,1]){for(const z of [-.85,.4,1.55])del(g,s*.755,1.12,z,.04,.54,.09,R);for(const z of [-1.45,1.4])hjul(g,s*.8,.33,z,.33,.2);del(g,s*.875,.62,0,.02,.07,4.2,K);del(g,s*.6,.68,-2.36,.34,.2,.04,0xfff3cf,true);del(g,s*.62,.7,2.36,.36,.24,.04,0xc2241a,true)}
 del(g,0,.68,-2.36,.72,.24,.05,0x9aa1a5);del(g,0,.44,-2.42,1.78,.15,.16,K);del(g,0,.44,2.42,1.78,.15,.16,K);g.huv=del(g,0,.89,-1.65,1.6,.05,1.35,R);return iScen(g)}
let rT=0
const rokH=(x,y,z,dt,k=1)=>{if((rT-=dt)>0)return;rT=.12;fx()?.puff(x+random()*.4,y,z+random()*.4,(.16+random()*.12)*k,2.2,.2+random()*.2,{vy:1.3+random(),vax:2,vx:.3})}
function vidVagen(E,K,sc,x,z,t,dt,alla,SAK){   // står och ryker med huven uppe
 const v=sc.volvo,g=E.volvo??=nyVolvo(),y=mark(v[0],v[1]);g.visible=true;g.position.set(v[0],y,v[1]);g.rotation.set(0,-v[2]-PI/2,0);g.huv.rotation.x=.75;g.huv.position.set(0,1.32,-1.45)
 rokH(v[0]+cos(v[2])*1.5,y+1.1,v[1]+sin(v[2])*1.5,dt)
 const c=cos(v[2]),s=sin(v[2]),st=[[.9,1.7],[-.4,1.65],[-1.7,1.75],[2.9,.5]],l=[...sc.folk,sc.kvar]
 l.forEach((p,i)=>{if(!alla&&i<3)return;if(!alla&&E.figs[3])K.sag(E,1,E.figs[3],'Bara vänta, jag väntar kvar här. Jag ska fixa den.');const f=K.gubbe(E,i,p,p[0]);if(!f)return;nolla(f);const [a,b]=st[i],X=v[0]+c*a-s*b,Z=v[1]+s*a+c*b
  K.stall(E,i,X,null,Z,i===3?atan2(-c,-s):atan2(-s*1,c*1)+(i-1)*.35);K.ben(f,0);SAK.cigg(f);E.dt=dt;if(i===floor(t)%4)K.rok(E,f)
  armar(f,(o,u,q)=>{if(q<0){const d=max(0,sin(t*.7+i*1.9));o.rotation.x=-.4-.9*d;u.rotation.x=-.7-1.2*d}})})}

// ---------------------------------------------------------------- alla faser
export function slapfas(E,sc,q,agare,sek,dt,K,SAK){
 const [,fas,x,z,,dir]=q,t=nu()/1000%1e5
 if(sc.volvo){if(hypot(agare.camx-sc.volvo[0],agare.camz-sc.volvo[1])>240){K.dolj(E);return}vidVagen(E,K,sc,x,z,t,dt,fas===1,SAK);return}
 const vid=hypot(agare.camx-x,agare.camz-z)<260
 if(fas===1||fas===19){if(fas===19)visaVagn(E,dra(E,agare));if(vid)skolgard(E,K,sc,x,z,t,true,SAK);else{K.gom(E);doljGard(E)}return}
 const s=dra(E,agare);visaVagn(E,s)
 if(fas===18){   // fyra till bilens dörrar, sex upp på vagnen
  skolgard(E,K,sc,sc.fran.x,sc.fran.z,t,false,SAK)
  sc.folk.forEach((p,i)=>{const start=i<5?[sc.fran.x+GARD[i][0],sc.fran.z+GARD[i][1]]:i===5?[sc.fran.x+3,sc.fran.z-4]:[sc.fran.x+SITTER[i-6][0],sc.fran.z+SITTER[i-6][1]],T0=.2+i*.22
   const mal=i<4?K.lokal(dir,x,z,...K.DORR[i]):pa(s,PLATS[i-4][0],Math.sign(PLATS[i-4][1])*1.5),d=hypot(mal[0]-start[0],mal[1]-start[1]),r=K.langs([start,mal],max(0,sek-T0)*max(3.2,d/4.6)),f=K.gubbe(E,i,p,p[0]);if(!f)return
   if(r[3]&&sek>T0){if(i<4){K.bort(E,i);return}
    const h=min(1,(sek-T0-d/max(3.2,d/4.6))/.6);if(h>=1){sitter(E,K,sc,i,t,p[0]);return}
    const [u,v]=pa(s,...PLATS[i-4]);nolla(f);K.stall(E,i,mal[0]+(u-mal[0])*h,mark(...mal)+(GOLV+.1)*h+sin(h*PI)*.7,mal[1]+(v-mal[1])*h,atan2(u-mal[0],v-mal[1]));return}
   nolla(f);K.stall(E,i,r[0],null,r[1],r[2]);K.ben(f,sin(t*13+i)*.8)});return}
 const nara=hypot(agare.camx-s.x,agare.camz-s.z)<220;for(let i=0;i<10;i++){if(i<4||!nara||i===FLYGER&&(fas===15||fas===17))K.bort(E,i);else sitter(E,K,sc,i,t)}
 if(fas!==15&&fas!==17)return
 const p=sc.folk[FLYGER],f=K.gubbe(E,FLYGER,p,p[0]);if(!f)return;nolla(f)
 if(fas===15){   // PJONG: rakt upp och tio meter bort
  const k=min(1,sek/FLYG),X=x+cos(dir)*10*k,Z=z+sin(dir)*10*k,y0=A.hojd(x,z)+GOLV,y=y0+(mark(X,Z)-y0)*k+sin(k*PI)*6.5
  if(k<1){K.stall(E,FLYGER,X,y+.4,Z,atan2(cos(dir),sin(dir))+sek*3,sek*8.5);armar(f,(o,u,q)=>{o.rotation.set(-2.6+sin(sek*30)*.5,0,q*.8)});f.legs.forEach((l,i)=>{l[0].rotation.x=sin(sek*26+i*3)*1.1;l[1].rotation.x=.5});if(sek<.25)for(let i=0;i<3;i++)K.slapp(x,y0,z,(random()-.5)*4,1+random()*2,(random()-.5)*4,.8,.12,0xe8dfc0,2)
   K.sag(E,1,f,'WAAAAAAH!')}
  else{if(E.duns!==q[4]){E.duns=q[4];for(let i=0;i<22;i++)K.slapp(X,mark(X,Z)+.15,Z,(random()-.5)*6,.8+random()*2.2,(random()-.5)*6,1.3,.2,0xcbbf9f,1.5,2.2)}
   const upp=max(0,min(1,(sek-FLYG-2.2)/.7));f.legs.forEach(l=>{l[0].rotation.x=l[1].rotation.x=0});K.stall(E,FLYGER,X,mark(X,Z)+.16*(1-upp),Z,atan2(x-X,z-Z),-(1-upp)*PI/2);if(sek<FLYG+2)armar(f,(o,u,q)=>o.rotation.set(0,0,q*1.4));else if(upp>=1)armar(f,(o,u,q)=>{if(q>0)o.rotation.set(-2.6,0,.3+sin(t*9)*.3)})
   if(sek>FLYG+.5)K.sag(E,2,f,'Aj … min rumpa.');if(sek>FLYG+3.4)K.sag(E,3,f,'Hallå! Vänta på mig!')}}
 else{const m=pa(s,PLATS[FLYGER-4][0],PLATS[FLYGER-4][1]*2.4),d=hypot(m[0]-x,m[1]-z),v=max(3,d/9),r=K.langs([[x,z],m],sek*v);if(sek*v>d+1.2){sitter(E,K,sc,FLYGER,t,p[0]);return}K.stall(E,FLYGER,r[0],null,r[1],r[2]);K.ben(f,r[3]?0:sin(t*9)*.6)}}
export const gangTid=(x,z,P)=>{const d=hypot(P.x-x,P.z-z)+4;return d/max(3,d/9)+.9}
// framme på udden: vagnen står kvar medan alla springer in på festen
export function udden(E,H,K){
 const t=H.fram,s=E.sl||={x:H.bil[0],z:H.bil[1],b:PI,u:H.bil[0]+L,v:H.bil[1]};visaVagn(E,s)
 H.sc.folk.forEach((p,i)=>{const fr=i<4?H.bil:pa(s,PLATS[i-4][0],Math.sign(PLATS[i-4][1])*1.5),T0=.2+i*.3,f=H.gubbe(i,p[1],p[0]);if(!f)return;f.g.scale.setScalar(p[2]);if(t<T0){if(i<4)H.bort(E,i);else sitter(E,K,H.sc,i,t,p[0]);return}
  const r=H.langs([[fr[0]+(i<4?1.5:0),fr[1]],[-585+(i%3),-180-(i%4)],[-606+(i%4)*1.6,-190-(i%5)*1.5]],(t-T0)*4.6);nolla(f);H.stall(i,r[0],null,r[1],r[2]);H.ben(f,r[3]?0:sin(t*13+i)*.85);armar(f,(o,u,q)=>o.rotation.set(-2.8+sin(t*9+i)*.25,0,q*.3))})
 if(t>.8)H.sag(1,E.figs[8],'FEST! Och jag lever!')}

// ---------------------------------------------------------------- Volvon kör på taxin och rakt in i idrottshallen. Alla ser samma sak
let kr=null,volvo=null,hal=null,lyss=false,brT=0
export const krasch={
 borja(P){   // 35 meter bort åt ett håll där inget står i vägen, helst bakifrån sett från hallen
  const b0=atan2(P.z-HALL[1],P.x-HALL[0]);let b=b0;for(const o of [0,.3,-.3,.6,-.6,.9,-.9,1.2,-1.2]){let fri=true;for(let d=4;d<=35;d+=3)if(globalThis.KVsolid?.(P.x+cos(b0+o)*d,P.z+sin(b0+o)*d,1.1)){fri=false;break}if(fri){b=b0+o;break}}
  const r=v=>Math.round(v*10)/10,t0=floor(nu()),x=r(P.x+cos(b)*35),z=r(P.z+sin(b)*35);kr={t0,x,z,id:'jag'};globalThis.KVM?.x?.send('*','volvo',t0+':'+x+':'+z)},
 get sek(){return kr?(nu()-kr.t0)/1000:-1},get smallt(){return !!kr?.small},_:()=>kr,
 // det min egen bil gör: snurrar av vägen
 snurra(P,h,dt){const u=(krasch.sek-TRAFF)/1.5;if(u<0||u>1||kr?.id!=='jag')return
  if(!h.traff){h.traff=1;const a=atan2(P.z-kr.z,P.x-kr.x),v=[cos(a+.9),sin(a+.9)];P.vx=v[0]*8;P.vz=v[1]*8;P.boomT=.5}
  P.a+=15*(1-u)*(1-u*.3)*min(dt,.05)}}
function nyttHal(){const g=new T.Group(),S=new T.Shape(),N=16;for(let i=0;i<N;i++){const a=i/N*2*PI,k=i%2?1:.78,x=cos(a)*3.6*k,y=max(.02,2.3+sin(a)*2.9*k);i?S.lineTo(x,y):S.moveTo(x,y)}
 const m=new T.Mesh(new T.ShapeGeometry(S),new T.MeshBasicMaterial({color:0x0a0807,side:T.DoubleSide}));m.raycast=()=>{};g.add(m)
 for(let i=0;i<N;i++){const a=i/N*2*PI,y=2.3+sin(a)*3;if(y<.2)continue;const q=del(g,cos(a)*3.6,y,.1,.9+random()*.7,.4+random()*.4,.24,[0x2b3034,0x8f3f2a,0x9c4a30][i%3]);q.rotation.z=a+random()}
 for(let i=0;i<34;i++){const q=del(g,(random()-.5)*9,.1+random()*.2,.4+random()*4.5,.25+random()*.6,.2+random()*.3,.25+random()*.5,[0x8f3f2a,0x9c4a30,0x2b3034,0xb9b5ad][i%4]);q.rotation.set(random(),random()*3,random())}
 return iScen(g)}
export function kraschTick(P,andra,dt,K){
 if(!lyss&&globalThis.KVM?.x?.on){lyss=true;KVM.x.on(d=>{if(d.k!=='volvo')return;const [t,x,z]=String(d.text).split(':').map(Number);if([t,x,z].every(Number.isFinite)&&Math.abs(nu()-t)<BRANN*1000&&Math.abs(x)<2e4&&Math.abs(z)<2e4)kr={t0:t,x,z,id:d.from}})}
 if(!kr)return
 const t=krasch.sek;if(t>BRANN){if(volvo)volvo.visible=false;if(hal)hal.visible=false;kr=null;return}
 volvo??=nyVolvo();volvo.visible=true;const c=cos(HALL[2]),s=sin(HALL[2]),mal=[HALL[0]-c*1.1,HALL[1]-s*1.1]
 const v=kr.id==='jag'?P:andra.find(o=>o.id===kr.id);let x,z,a
 if(!kr.hit&&(t<TRAFF||!v)){const m=v||{x:KORS[0],z:KORS[1]},k=max(0,min(1,t/TRAFF));x=kr.x+(m.x-kr.x)*k;z=kr.z+(m.z-kr.z)*k;a=atan2(m.z-kr.z,m.x-kr.x);if(!v&&t>=TRAFF)kr.hit=[m.x,m.z]}
 else{if(!kr.hit){kr.hit=[v.x,v.z];fx()?.small(v.x,mark(v.x,v.z)+.8,v.z,.3)}
  const [hx,hz]=kr.hit,d=hypot(mal[0]-hx,mal[1]-hz),k=min(1,(t-TRAFF)/(d/32));x=hx+(mal[0]-hx)*k;z=hz+(mal[1]-hz)*k;a=k<1?atan2(mal[1]-hz,mal[0]-hx):HALL[2]
  if(k>=1&&!kr.small){kr.small=1;const y=mark(HALL[0]-c*3,HALL[1]-s*3);hal??=nyttHal();hal.visible=true;hal.position.set(HALL[0]-c*.17,y,HALL[1]-s*.17);hal.rotation.y=atan2(-c,-s)
   fx()?.small(HALL[0]-c*1.5,y+2.5,HALL[1]-s*1.5,4);fx()?.small(HALL[0]+c*8,y+9,HALL[1]+s*8,5);if(hypot(P.x-x,P.z-z)<250)P.boomT=.9
   for(let i=0;i<80;i++){const v=random()*2-1,f=6+random()*14;K.slapp(HALL[0]-c*.6,y+1+random()*4,HALL[1]-s*.6,-c*f-s*v*9,3+random()*10,-s*f+c*v*9,3.5,.1+random()*.22,[0x8f3f2a,0x9c4a30,0x2b3034,0xd9dbd7][i%4],11,0,y+.1)}}}
 const y=mark(x,z);volvo.position.set(x,y,z);volvo.rotation.set(kr.small?-.12:0,-a-PI/2,0,'YXZ');volvo.huv.rotation.x=kr.small?1.1:0;volvo.huv.position.set(0,kr.small?1.4:.89,kr.small?-1.3:-1.65)
 if(!kr.small)rokH(x+cos(a)*1.6,y+1,z+sin(a)*1.6,dt,1.3)
 else if((brT-=dt)<0&&hypot(P.x-x,P.z-z)<900){brT=.05;const F=fx(),k=min(1,(BRANN-t)/12),r=random;if(!F)return
  F.puff(x+(r()-.5)*2,y+.9+r()*.6,z+(r()-.5)*2,(.35+r()*.5)*k,.6+r()*.4,0,{eld:1,vy:2.6+r()*2,vax:.4})
  const v=(r()-.5)*5;F.puff(HALL[0]-c*.5-s*v,y+1+r()*3,HALL[1]-s*.5+c*v,(.5+r()*.6)*k,.7+r()*.4,0,{eld:1,vy:2.6+r()*2,vx:-c*1.2,vz:-s*1.2,vax:.4})
  if(r()<.7){const f=4+r()*7,w=(r()-.5)*7;F.puff(HALL[0]+c*f-s*w,y+7.6+r(),HALL[1]+s*f+c*w,(.8+r()*.9)*k,.8+r()*.5,0,{eld:1,vy:3.4+r()*2.4,vax:.5})}
  if(r()<.6)F.puff(HALL[0]+c*6+(r()-.5)*5,y+9.5,HALL[1]+s*6+(r()-.5)*5,(1.3+r()*1.2)*k,4+r()*2,.07+r()*.08,{vy:5+r()*2.5,vx:.8+r(),vax:2.2})}}

// ---------------------------------------------------------------- vagnen när ingen har den: den står på skolgården för alla
let hem=null,kamK=0
const TAGEN=new Set([14,15,17,18,19])
export function hemma(lagen,jagHamtar,dolt){
 const borta=!jagHamtar&&lagen.some(([sc,q])=>sc?.vagn&&(TAGEN.has(q[1])||q[1]===12))
 if(!hem){if(dolt)return;hem=nyVagn();stallVagn(hem,...VAGN)}
 hem.visible=!borta&&!dolt}
globalThis.KVTAXISLAP={lada:()=>hem?.visible?{x:VAGN[0]-cos(VAGN[2])*3.3,z:VAGN[1]-sin(VAGN[2])*3.3,a:VAGN[2],L:2.2,W:.98,h:1.1,level:null}:null,krasch,
 kamera(dt){const U=globalThis.KVJOBB?.U,k=U?.kopplad===2&&globalThis.KVPLAYER?.loan?.id===U.bil?1:0;kamK+=(k-kamK)*min(1,dt*2);return kamK<.01?0:kamK}}
export const kanKoppla=P=>hypot(P.x-cos(P.a)*KROK-VAGN[0],P.z-sin(P.a)*KROK-VAGN[1])<3.2&&cos(P.a-VAGN[2])>.55
