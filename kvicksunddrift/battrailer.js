// William 0.220: båtar på släp. Varje släp har ett eget nummer och en båt. Kör fram, koppla (E), backa mot en strandkant och sjösätt (E).
// Tomma släp drar upp en båt som ligger i vattnet bakom släpet (E). Det går vid alla stränder, inte bara vid Båt-Sams ramp.
// Den som senast kopplade ett släp äger dess läge och skickar det (bsl i myState). Slutar ägaren spela åker släpet hem med sin egen båt.
// bts = när båten lades på släpet. Är det nyare än båtens egen tid (b.ts i batar.js) ligger båten på släpet, annars i vattnet.
import {BAT} from './batar.js'
const {cos,sin,atan2,hypot,PI,min,max,abs,exp}=Math
// [båt, x, z, a]. a = åt vilket håll släpets nos pekar. Nya läggs sist, så att de andras nummer inte ändras
const S45=-PI+.78
const PLATSER=[
 // Båt-Sams baksida, snett in mot rampen
 ['stor',-112,-1255.5,S45],['segel',-112,-1261.2,S45],['liten',-113,-1266.6,S45],['eka',-113.6,-1271.4,S45],['jetski',-113.8,-1275.6,S45],
 // bredvid Xtreme Cargo
 ['liten',-187.5,-1399.5,PI/2],['stor',-191.7,-1398.5,PI/2],['jetski',-195.4,-1400.5,PI/2],['segel',-199.2,-1398.8,PI/2],['eka',-203,-1400.3,PI/2],
 // vid badplatserna: Pottskär och Sanda
 ['liten',-571,-161.5,.35],['jetski',-1526,-2146,-PI/4]]
const T=[],klocka=()=>globalThis.KVM?.now?.()??Date.now(),r3=v=>Math.round(v*1000)/1000,vrid=v=>atan2(sin(v),cos(v))
let A=null,P=null
const TOM={x:1e7,z:1e7,a:0,level:0,hook:false,H:3.25,L:5.6,W:2.2,tom:true}   // P.rig när inget är kopplat
const bat=t=>t.bat>=0?BAT.lista[t.bat]:null
function hem(t){if(P.rig===t)P.rig=TOM;Object.assign(t,{agare:null,hook:false,ts:0,bts:0,mal:null,bat:t.orig,id:-1});[t.x,t.z,t.a]=t.hem;t.level=0;t.v=null}
// vilka båtar ligger på släp just nu?
function ordna(){
 const har=new Map();for(const t of T)if(t.agare&&t.bat>=0){const b=bat(t);if(b.agare&&b.ts>t.bts){if(!b.slid)t.bat=-1}else if(!har.has(b)||har.get(b).bts<t.bts)har.set(b,t)}
 for(const t of T)if(!t.agare){const b=BAT.lista[t.orig];if(!b.agare&&!har.has(b)){t.bat=t.orig;har.set(b,t)}else t.bat=-1}
 for(const b of BAT.lista){const t=har.get(b)||null
  if(t&&b.agare&&!b.slid){const ts=t.bts;BAT.hem(b);b.ts=ts}
  if(t){b.x=t.x;b.z=t.z;b.a=t.a}
  b.slap=t;b.borta=!t&&b.trailer&&!b.agare}}
const bak=(t,d)=>[t.x-cos(t.a)*d,t.z-sin(t.a)*d]
// var hamnar båten om den glider rakt bakåt av släpet? null = för långt till vattnet eller något i vägen
function sjoplats(t){
 const b=bat(t);if(!b)return null;const L=b.t.L,k=L>5?-.34:L>4?-.26:-.22,ST=globalThis.KVSTRAND
 for(let d=L*.5+1;d<=L*.9+8;d+=.5){const [x,z]=bak(t,d);let ok=true
  for(const n of [-.45,0,.45]){const u=x+cos(t.a)*L*n,v=z+sin(t.a)*L*n;if(ST.torr(u,v)||ST.mark(u,v)>k){ok=false;break}}
  if(ok&&!BAT.tar(b,x,z,t.a))return [x,z,t.a]}
 return null}
function upptag(t){let m=null,d=1e9;const [x,z]=bak(t,t.L/2)
 for(const b of BAT.lista){if(b.lever||b===BAT.jet||b.slap||b.borta||b.slid||b.t.L>t.L+.3||BAT.upptagen(b))continue
  const dx=b.x-x,dz=b.z-z,l=hypot(dx,dz);if(l>b.t.L/2+9||-(dx*cos(t.a)+dz*sin(t.a))<0)continue;if(l<d){d=l;m=b}}
 return m}
const pose=t=>({x:t.x,z:t.z,a:t.a})
const LAB=['Koppla båtsläp','Koppla loss','Sjösätt båten','Dra upp båten']
let svar={t:0,l:''}
export const BTR=globalThis.KVBTR={T,TOM,LAB,
 init(a){A=a;P=a.P;P.rig=TOM
  for(const [typ,x,z,h] of [...PLATSER,...(a.fler||[])]){const m=BAT.TYP[typ],b=BAT.pa(typ,x,z,h)
   T.push({nr:T.length,typ,L:m.L,W:m.W,H:m.L/2+1.05,x,z,a:h,level:0,id:-1,hem:[x,z,h],orig:b.id,bat:b.id,agare:null,hook:false,ts:0,bts:0,mal:null,v:null})}
  ordna()},
 // släpet som bilen står rätt framför
 nara(){let m=null,d=2.3;const q=2.25;for(const t of T){if(t.hook||abs(t.x-P.x)>14||abs(t.z-P.z)>14||abs(P.level-t.level)>1.5||cos(P.a-t.a)<.72)continue
   const l=hypot(P.x-q*cos(P.a)-t.x-t.H*cos(t.a),P.z-q*sin(P.a)-t.z-t.H*sin(t.a));if(l<d){d=l;m=t}}return m},
 // bilen står still. Räknas om några gånger i sekunden
 label(){
  const nu=performance.now();if(nu-svar.t<180&&svar.r===P.rig)return svar.l
  let l='';const r=P.rig
  if(r.hook){r.plats=r.bat>=0?sjoplats(r):null;r.nasta=r.bat<0&&!r.arbetar?upptag(r):null;l=r.arbetar?'':r.plats?'Sjösätt båten':r.nasta?'Dra upp båten':'Koppla loss'}else if(BTR.nara())l='Koppla båtsläp'
  svar={t:nu,l,r:P.rig};return l},
 use(l){
  if(!LAB.includes(l))return false;svar.t=0
  const r=P.rig
  if(l==='Koppla båtsläp'){const t=BTR.nara();if(!t)return true
   const b=bat(t);if(!t.agare&&b)t.bts=klocka()
   Object.assign(t,{agare:'mig',hook:true,ts:max(klocka(),t.ts+1),mal:null});P.rig=t
   if(!A.tow()){t.hook=false;P.rig=TOM;A.notify('Räta upp bilen framför släpet',2.5);return true}
   A.lang();A.notify(b?b.t.namn+' på släp · backa mot en strandkant och tryck E för att sjösätta':'Tomt släp · backa mot en båt i vattnet och tryck E för att dra upp den',3.6);return true}
  if(l==='Koppla loss'){r.hook=false;r.ts=max(klocka(),r.ts+1);P.rig=TOM;A.notify('Släpet står kvar',2);return true}
  if(l==='Sjösätt båten'){const b=bat(r),p=r.plats||sjoplats(r);if(!b||!p)return true
   r.bat=-1;r.ts=max(klocka(),r.ts+1);b.slap=null;Object.assign(b,pose(r));BAT.min_(b);r.arbetar=true
   const f=pose(r);b.slid={t:0,T:2.2,fran:f,till:()=>({x:p[0],z:p[1],a:p[2]}),pa:k=>1-k,slap:r,klar(){r.arbetar=false;BAT.plums(b.x,b.z,3);A.notify('Båten ligger i sjön · gå ut och hoppa ombord med F',3.4)}};return true}
  if(l==='Dra upp båten'){const b=r.nasta;if(!b||BAT.upptagen(b))return true
   BAT.min_(b);r.arbetar=true;b.slid={t:0,T:2.8,fran:{x:b.x,z:b.z,a:b.a},till:()=>pose(r),pa:k=>k,slap:r,klar(){r.arbetar=false;r.bat=b.id;r.bts=max(klocka(),b.ts+1);r.ts=max(klocka(),r.ts+1);ordna();A.notify(b.t.namn+' är på släpet',2.4)}};return true}
  return true},
 // texten längst ner medan man drar
 hint(){const r=P.rig;return r.arbetar?'Vänta …':r.bat>=0?r.plats?'Rätt läge · E för att sjösätta':'Backa mot en strandkant för att sjösätta':'Tomt släp · backa mot en båt för att dra upp den'},
 slapp(){const r=P.rig;if(r.hook){r.hook=false;r.ts=max(klocka(),r.ts+1)}P.rig=TOM},
 tick(dt){
  for(const t of T){if(t.agare&&t.agare!=='mig'&&t.mal){const m=t.mal,k=max(0,min(.4,(klocka()-m.at)/1000)),x=m.x+m.vx*k,z=m.z+m.vz*k,l=hypot(x-t.x,z-t.z)>14?1:1-exp(-dt*10);t.x+=(x-t.x)*l;t.z+=(z-t.z)*l;t.a+=vrid(m.a-t.a)*l;t.level+=(m.level-t.level)*l}}
  const r=P.rig
  if(r.hook){const q=P.park&&!P.park.gone?P.park:P;if(P.park?.gone||hypot(q.x-r.x,q.z-r.z)>r.H+9)BTR.slapp()}
  ordna()},
 // står punkten (med radien r) i ett släp? För den som går och för bilarna
 krock:(x,z,lv,e=0)=>T.some(t=>{if(abs(x-t.x)>8||abs(z-t.z)>8||abs(lv-t.level)>1.6)return false;const c=cos(t.a),s=sin(t.a),f=(x-t.x)*c+(z-t.z)*s,r=(z-t.z)*c-(x-t.x)*s;return abs(f)<t.L/2+e&&abs(r)<t.W/2+e}),
 // bilen mot släpen som står: svarar [nx,nz,djup] ut ur släpet
 stot(x,z,lv,e){for(const t of T){if(t===P.rig&&t.hook||abs(x-t.x)>8||abs(z-t.z)>8||abs(lv-t.level)>1.6)continue
   const c=cos(t.a),s=sin(t.a),f=(x-t.x)*c+(z-t.z)*s,r=(z-t.z)*c-(x-t.x)*s,df=t.L/2+e-abs(f),dr=t.W/2+e-abs(r);if(df<=0||dr<=0)continue
   if(df<dr){const k=Math.sign(f)||1;return [c*k,s*k,df]}const k=Math.sign(r)||1;return [-s*k,c*k,dr]}return null},
 nollstall(){for(const t of T)hem(t);ordna()},
 net(){const l=T.filter(t=>t.agare==='mig').sort((a,b)=>b.ts-a.ts);for(const t of l.slice(4))if(t!==P.rig)hem(t);return l.length?l.slice(0,4).map(t=>[t.nr,r3(t.x),r3(t.z),r3(t.a),r3(t.level),Math.round(t.ts),t.hook?1:0,t.bat,Math.round(t.bts)]):0},
 tvatta(l){const n=(v,a,b)=>max(a,min(b,+v));return Array.isArray(l)?l.slice(0,4).filter(q=>Array.isArray(q)&&q.length===9&&q.every(v=>Number.isFinite(+v))&&T[q[0]]&&(+q[7]===-1||BAT.lista[q[7]])).map(q=>[q[0]|0,n(q[1],-2e4,2e4),n(q[2],-2e4,2e4),n(q[3],-1e3,1e3),n(q[4],-5,30),n(q[5],0,1e14),q[6]?1:0,q[7]|0,n(q[8],0,1e14)]):0},
 in(id,s){const har=new Set(),at=s.ts||klocka()
  for(const [i,x,z,a,level,ts,hook,b,bts] of s.bsl||[]){const t=T[i];har.add(t)
   if(t.agare!==id){if(ts<=t.ts)continue;if(P.rig===t)P.rig=TOM;if(!t.agare)Object.assign(t,{x,z,a,level});t.agare=id;t.mal=null}
   const m=t.mal,d=m?(at-m.at)/1000:0;let vx=0,vz=0;if(m&&d>.02&&d<1&&hook){vx=(x-m.x)/d;vz=(z-m.z)/d;if(hypot(vx,vz)>45)vx=vz=0}else if(m&&d<=.02){vx=m.vx;vz=m.vz}
   Object.assign(t,{ts,hook:!!hook,bat:b,bts,mal:{x,z,a,level,vx,vz,at}})}
  for(const t of T)if(t.agare===id&&!har.has(t))hem(t)},
 bort(id){for(const t of T)if(t.agare===id)hem(t)}}
// ---- utseendet. Ett nät per sort, plus en båt utan mast för segelbåtarna (batar.js ritar båtarna själva)
export function vagn(T3,typ,penna,geo){
 const {pos,col,lada,stang}=penna(T3),t=BAT.TYP[typ],{L,W}=t,H=L/2+1.05,B=W*.36,STAL=0x9aa7ae,GUMMI=0x1c2126,ROD=0xd23a2c,M=0x4a545c,h=.52,ax=L>7.5?[-.32,-1.18]:[-.09*L]
 for(const s of [-1,1]){lada(STAL,-L*.06,h,s*B,L*.8,.13,.1);stang(STAL,[L*.34,h,s*B],[H-.35,h,0],.11);lada(0x2f3a42,-L*.12,h+.16,s*B*.72,L*.62,.09,.16)
  for(const f of ax){const R=.33,r=s*(W/2-.02);for(let i=0;i<10;i++){const a=i*PI/5,b=(i+1)*PI/5,p=(q,k,rr)=>[f+cos(q)*rr,.35+sin(q)*rr,r+k*.11];
    const Q=(c,a1,b1,c1,d1)=>{lada.Q(c,a1,b1,c1,d1)};Q(GUMMI,p(a,-1,R),p(b,-1,R),p(b,1,R),p(a,1,R));for(const k of [-1,1]){lada.TR(GUMMI,f,.35,r+k*.11,...p(a,k,R),...p(b,k,R));lada.TR(0xd6dbdf,f,.35,r+k*.118,...p(a,k*1.08,R*.55),...p(b,k*1.08,R*.55))}}
   lada(M,f,.76,r,.86,.05,.3);for(const e of [-1,1])lada(M,f+e*.45,.66,r,.05,.24,.3)}
  lada(ROD,-L*.5+.02,h+.05,s*W*.4,.07,.14,.3);lada(0xf0b43a,-L*.5+.02,h+.05,s*(W*.4-.24),.07,.14,.14)}
 for(const f of [-L*.42,-L*.1,L*.24])lada(STAL,f,h,0,.1,.11,B*2);for(const f of ax)lada(M,f,.38,0,.09,.09,W-.1)
 lada(STAL,-L*.5+.05,h+.04,0,.08,.13,W*.98);lada(0xf4f4ee,-L*.5,h+.05,0,.05,.15,.5)
 // vinschen vid nosen, kulkopplingen och stödhjulet
 const v=min(H-.5,L*.5-.05);stang(M,[v,h,0],[v-.05,h+.95,0],.1);lada(ROD,v-.02,h+.86,0,.22,.2,.24);lada(GUMMI,v-.2,h+.72,0,.12,.14,.3)
 lada(GUMMI,H-.12,h+.02,0,.42,.13,.15);stang(M,[H-.62,.2,.13],[H-.62,h+.42,.13],.06);lada(GUMMI,H-.62,.14,.13,.26,.26,.08)
 return geo(T3,pos,col)}
