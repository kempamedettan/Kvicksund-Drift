// William 0.274: scenerna i taxiuppdragen. Allt räknas ut från klockslaget då scenen började, så alla spelare ser samma sak.
// Ett uppdrag i taxi.js säger vilken scen det är: stopp:[{scen:'namn',x,z,...}] = på vägen (den man kör kliver ur och kommer tillbaka),
// slut:'namn' = när man har släppt av. hela = sekunder. rita(E,H): H är hjälpen från taxihandelse.js: H.fram = sekunder, H.bil = [x,z,vinkel],
// H.gubbe(plats,kläder,namn), H.stall(plats,x,y,z,vinkel), H.sag(nr,figur,text). vantar(E,H) ritas medan man är på väg dit.
import * as T from './three.js'
import {ou,TJEJ} from './taxi.js'
import {TPLAN} from './tennisplan.js'
import {udden} from './taxislap.js'   // William 0.275
const {sin,cos,min,max,hypot,atan2,PI,abs}=Math
const box=new T.BoxGeometry(1,1,1),mat=c=>new T.MeshLambertMaterial({color:c})
const lada=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(box,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.raycast=()=>{};p.add(m);return m}
const armar=(f,fn)=>f.arms.forEach(a=>{const [o,u,s]=typeof a[1]==='number'?[a[0],a[2],a[1]]:a;fn(o,u,s)})
const nolla=f=>armar(f,(o,u)=>{o.rotation.set(0,0,0);u.rotation.set(0,0,0)})
const mot=(p,q)=>atan2(q[0]-p[0],q[1]-p[1])
// saker man håller i: skapas en gång per figur och göms av gubbe() i taxihandelse.js
export const SAK={
 cigg(f){if(!f.saker.cigg){const g=new T.Group();lada(g,.035,-.075,.19,.016,.016,.09,0xf4f1e8);lada(g,.035,-.075,.24,.018,.018,.014,0xff6a1f);f.head.add(g);f.saker.cigg=g}f.saker.cigg.visible=true;f.saker.cigg.position.y=globalThis.KVMANNEHOG?.()?-.045:0},
 burk(f){if(!f.saker.burk){armar(f,(o,u,s)=>{if(s>0||f.saker.burk)return;const g=new T.Group();lada(g,0,-.36,.08,.075,.16,.075,0x15171a);lada(g,0,-.35,.119,.05,.1,.004,0xff8a1c);lada(g,0,-.276,.08,.06,.012,.06,0xc7ccd0);u.add(g);f.saker.burk=g})}f.saker.burk&&(f.saker.burk.visible=true)},
 kikare(f){if(!f.saker.kikare){const g=new T.Group();for(const k of [-1,1]){lada(g,k*.06,.02,.2,.075,.075,.16,0x1b1d20);lada(g,k*.06,.02,.285,.062,.062,.012,0x5b7f9c)}lada(g,0,.02,.17,.06,.04,.06,0x1b1d20);f.head.add(g);f.saker.kikare=g}f.saker.kikare.visible=true}}
const PYJ=ou('#8fa9d6','#8fa9d6','#f0ece2',null,'2.0','167.62.1.1.0.1.0.0.0'),STALL=ou('#3f5f4a','#2b2f3a','#3a2a1e',null,'5.0','158.58.1.1.0.1.0.0.0')
const TENNIS=[['#f4f4f0','#f4f4f0','5.2'],['#f2c7d6','#ffffff','2.0'],['#cfe6f5','#f4f4f0','9.3'],['#f4f4f0','#22324f','5.1'],['#dff0c8','#ffffff','8.0']].map(([a,b,h],i)=>ou(a,b,'#ffffff',null,h,(163+i*3)+'.58.1.1.'+(i%3)+'.1.0.0.0'))
export const SCEN={
 // ---------- på vägen
 handla:{hela:19,rita(E,H){   // in på ICA, handla, och ut med en burk
  const t=H.fram,ut=H.bil,dorr=[59.2,-146.2],inne=[60.6,-141],v=[ut,dorr,inne],L=H.langd(v),t1=L/5
  if(t>t1&&t<19-L/5-1){H.bort(E,0);return}
  const hem=t>=t1,f=H.gubbe(0,H.sc.folk[0][1],H.sc.folk[0][0]),r=H.langs(hem?[...v].reverse():v,(hem?t-(19-L/5-1):t)*5);nolla(f)
  H.stall(0,r[0],null,r[1],r[2]);H.ben(f,r[3]?0:sin(t*13)*.8);if(hem){SAK.burk(f);armar(f,(o,u,s)=>{if(s<0){o.rotation.x=-.7;u.rotation.x=-.9}})}}},
 tennis:{hela:34,oppnar:15.5,
  tjejer(E,H,t){const g=TPLAN.plats,in_=t>17;for(let i=0;i<5;i++){
    const f=H.gubbe(4+i,TENNIS[i],'');if(!f)continue
    const s=TPLAN.at(-10.2+i*1.25,10.8+(i%2)*1.0),mal=TPLAN.at(-9+i*3.4,(i%2?-2.6:3.2)),v=[s,g,TPLAN.at(-7,7),mal],r=in_?H.langs(v,max(0,t-17-i*.55)*3.2):[s[0],s[1],0,true]
    H.stall(4+i,r[0],null,r[1],r[3]?(in_&&t>17+i*.55+1?mot(mal,TPLAN.at(0,0)):mot(s,H.tommen||H.bil)):r[2]);H.ben(f,r[3]?0:sin(t*12+i)*.7);nolla(f)
    if(!in_&&t>=0)armar(f,(o,u,k)=>{if(k>0&&t>.8&&t<9){o.rotation.set(-2.6,0,.3);u.rotation.z=sin(t*8+i)*.4}})
    if(!f.saker.rack){armar(f,(o,u,k)=>{if(k>0||f.saker.rack)return;const q=new T.Group();lada(q,0,-.42,.05,.03,.24,.03,0x22262a);const ring=new T.Mesh(new T.TorusGeometry(.13,.014,6,16),mat([0xd8362c,0x2f64c8,0x2ba84a][i%3]));ring.position.set(0,-.66,.05);ring.scale.y=1.2;ring.raycast=()=>{};q.add(ring);u.add(q);f.saker.rack=q})}
    if(f.saker.rack)f.saker.rack.visible=true}},
  vantar(E,H){H.tommen=null;SCEN.tennis.tjejer(E,H,-1)},
  rita(E,H){const t=H.fram,g=TPLAN.plats,v=[H.bil,g],L=H.langd(v),fart=max(3.4,L/11),t1=L/fart,hem=t>19.5
   const f=H.gubbe(0,H.sc.folk[0][1],H.sc.folk[0][0]),r=hem?H.langs([g,H.bil],(t-19.5)*fart):H.langs(v,t*fart);nolla(f)
   const p=H.tommen=[r[0],r[1]];if(t>19.5+t1+.3){H.bort(E,0)}else{H.stall(0,r[0],null,r[1],r[3]&&!hem?mot(g,TPLAN.at(-7,8)):r[2]);H.ben(f,r[3]?0:sin(t*10)*.65)
    if(!hem&&t>t1&&t<16)armar(f,(o,u,s)=>{if(s<0){o.rotation.set(-1.1+sin(t*9)*.08,0,0);u.rotation.x=-.3}})}
   SCEN.tennis.tjejer(E,H,t)
   if(t>1)H.sag(1,E.figs[5],'Hej Tommen, hej Tommen!');if(t>4.2)H.sag(2,E.figs[4],'Kan du låsa upp tennisplanen åt oss?');if(t>8)H.sag(3,E.figs[0],'Jajamän. Vänta, jag har nyckeln här någonstans.');if(t>16)H.sag(4,E.figs[6],'Tack Tommen, du är bäst!');if(t>19.8)H.sag(5,E.figs[0],'Hej då. Glöm inte att låsa efter er!')}},
 macken:{hela:15,tand:8.6,rita(E,H){   // William 0.275: bort till pumparna, ner på knä, och springa tillbaka
  const t=H.fram,m=globalThis.KVMACK.tntPlats(),n=[m[0]+(H.bil[0]-m[0])*.12+.4,m[1]+(H.bil[1]-m[1])*.12+.4],L=H.langd([H.bil,n]),v1=max(2.8,L/4.5),t1=L/v1,hem=t>9.2,v2=max(4.5,L/4.5),f=H.gubbe(0,H.sc.folk[0][1],H.sc.folk[0][0]);if(!f)return
  if(hem&&t>9.2+L/v2){H.bort(E,0);return}
  const r=hem?H.langs([n,H.bil],(t-9.2)*v2):H.langs([H.bil,n],t*v1),k=!hem&&t>t1?min(1,(t-t1)/.5):0;nolla(f);H.stall(0,r[0],k?H.golvet(...n)-.36*k:null,r[1],k?mot(n,m):r[2],k*.35)
  H.ben(f,k?0:sin(t*(hem?14:9))*(hem?.9:.6));if(k){f.legs.forEach((l,i)=>{l[0].rotation.x=i?-1.5*k:.2;l[1].rotation.x=1.6*k});armar(f,(o,u,s)=>{o.rotation.set(-1.0+sin(t*8+s)*.18,0,0);u.rotation.x=-.4})}
  if(!E.tnt){E.tnt=new T.Group();for(let i=0;i<14;i++)lada(E.tnt,(i%5-2)*.19+(i/5|0)*.06,.1+(i/5|0)*.17,0,.17,.17,.95,0xc6261d);for(const z of [-.28,.28])lada(E.tnt,0,.27,z,1.08,.56,.07,0x1a1a1a);E.tnt.userData.ingenSno=true;globalThis.KVscene.add(E.tnt)}
  E.tnt.visible=t<8.9;if(k>.4)E.tnt.position.set(m[0],H.golvet(...m),m[1]);else E.tnt.position.set(r[0]+sin(r[2])*.45,H.golvet(r[0],r[1])+.75,r[1]+cos(r[2])*.45);E.tnt.rotation.y=r[2]+PI/2
  if(!k&&!hem)armar(f,(o,u)=>{o.rotation.set(-.95,0,0);u.rotation.x=-.5})
  if(t>t1+.6)H.sag(1,f,'Den här är lite större än förra.');if(t>9.3)H.sag(2,f,'SPRING! Eller, jag springer. Du kör!')},
  stada(E){if(E.tnt)E.tnt.visible=false}},
 // ---------- när man är framme
 udden:{hela:13,rita:(E,H)=>udden(E,H,H.K)},   // William 0.275
 trean:{hela:12,rita(E,H){   // tre tuffa grabbar som inte är så tuffa längre
  const t=H.fram;H.sc.folk.forEach((p,i)=>{const f=H.gubbe(i,p[1],p[0]);if(!f)return;nolla(f);const m=[H.bil[0]+(i-1)*1.5,H.bil[1]-3-i%2],b=[m[0]+12,m[1]-26],r=t<7.5?H.langs([H.bil,m],max(0,t-i*.4)*2.4):H.langs([m,b],(t-7.5)*4.5);H.stall(i,r[0],null,r[1],r[3]&&t<7.5?mot(m,[917,220]):r[2]);H.ben(f,r[3]?0:sin(t*10+i)*.6);if(r[3]&&t<7.5)armar(f,(o,u,q)=>{o.rotation.set(-2.5,0,q*.25);u.rotation.z=q*1.2})})
  if(t>2)H.sag(1,E.figs[1],'Benny skulle ju bara fixa den …');if(t>5)H.sag(2,E.figs[0],'Vi har aldrig ägt en Volvo.')}},
 dorren:{hela:17,rita(E,H){   // hon öppnar dörren till det gula huset
  const t=H.fram,dorr=[-1096.4,345],ute=[-1093.4,345.2],f=H.gubbe(0,H.sc.folk[0][1],H.sc.folk[0][0]),w=t>1.5&&H.gubbe(5,PYJ,'');nolla(f)
  const framme=[-1091.9,345.1],L=H.langd([H.bil,framme])/2.6
  if(w){const r=t<11.5?H.langs([dorr,ute],(t-1.5)*1.6):H.langs([ute,dorr],(t-11.5)*1.8);nolla(w);if(t>13.6)H.bort(E,5);else{H.stall(5,r[0],null,r[1],t<11.5?(r[3]?mot(ute,framme):PI/2):-PI/2);H.ben(w,r[3]?0:sin(t*8)*.45);if(t>3&&t<6)armar(w,(o,u,s)=>{if(s>0){o.rotation.set(-2.5,0,.35);u.rotation.z=sin(t*9)*.4}})}}
  const r=t<12.2?H.langs([H.bil,framme],t*2.6):H.langs([framme,dorr],(t-12.2)*1.8);if(t>15)H.bort(E,0);else{H.stall(0,r[0],null,r[1],r[3]&&t<12.2?-PI/2:r[2]);H.ben(f,r[3]?0:sin(t*9)*.6)}
  if(t>3.2)H.sag(1,E.figs[5],'Hej Oskar.');if(t>max(6.4,L))H.sag(2,E.figs[0],'Schh! Andersson. Jag heter Andersson.');if(t>10)H.sag(3,E.figs[5],'Ja ja. Kom in, det är fika.')}},
 stallet:{hela:20,rita(E,H){   // hon kommer ut ur stallet
  const t=H.fram,dorr=[-673.2,883.8],ute=[-678.5,880],f=H.gubbe(0,H.sc.folk[0][1],H.sc.folk[0][0]),w=H.gubbe(5,STALL,''),framme=[-680,878.6],fart=max(2.8,H.langd([H.bil,framme])/7);nolla(f);nolla(w)
  const a=t<13?H.langs([dorr,ute],t*2):H.langs([ute,dorr],(t-13)*2.2);if(t>17)H.bort(E,5);else{H.stall(5,a[0],null,a[1],a[3]?mot(ute,framme):a[2]);H.ben(w,a[3]?0:sin(t*10)*.55);if(t>2&&t<5)armar(w,(o,u,s)=>{if(s>0){o.rotation.set(-2.5,0,.35);u.rotation.z=sin(t*9)*.4}})}
  const r=t<13.5?H.langs([H.bil,framme],t*fart):H.langs([framme,dorr],(t-13.5)*2.2);if(t>18.4)H.bort(E,0);else{H.stall(0,r[0],null,r[1],r[3]&&t<13.5?mot(framme,ute):r[2]);H.ben(f,r[3]?0:sin(t*10)*.6)}
  if(t>2.6)H.sag(1,E.figs[5],'Hej Olle, vad kul att du kunde komma!');if(t>7)H.sag(2,E.figs[5],'Men glöm inte, håll det low key.');if(t>10.4)H.sag(3,E.figs[0],'Low key är mitt mellannamn.')}},
 stugan:{hela:24,rita(E,H){   // stigen genom skogen
  const t=H.fram,v=[H.bil,[102.5,3055.5],[108.4,3049.8],[113.2,3042.5],[118.6,3037],[120.4,3032],[120.1,3028.4]],f=H.gubbe(0,H.sc.folk[0][1],H.sc.folk[0][0]),r=H.langs(v,t*H.langd(v)/21);nolla(f)
  if(r[3]){H.bort(E,0);return}H.stall(0,r[0]+sin(t*1.7)*.25,null,r[1],r[2]+sin(t*1.7)*.2);H.ben(f,sin(t*7)*.5);SAK.cigg(f);H.rok(E,f,t)
  if(t>4)H.sag(1,f,'Skogen dömer ingen.');if(t>11)H.sag(2,f,'Olle … vilken Olle?')}},
 kikaren:{hela:26,rita(E,H){   // in bland buskarna, sätt sig och titta på fåglar
  const t=H.fram,s=H.sc.kikplats,L=H.langd([H.bil,s]),fart=max(1.8,L/7),f=H.gubbe(0,H.sc.folk[0][1],H.sc.folk[0][0]),r=H.langs([H.bil,s],t*fart),v=H.sc.kikmot;nolla(f)
  if(!r[3]){H.stall(0,r[0],null,r[1],r[2]);H.ben(f,sin(t*8)*.5)}
  else{const k=min(1,(t-L/fart)/.8);H.stall(0,s[0],H.golvet(...s)-.42*k,s[1],v);f.legs.forEach((l,i)=>{l[0].rotation.x=-1.5*k;l[1].rotation.x=1.6*k})
   if(t>L/fart+1.2){SAK.kikare(f);armar(f,(o,u,q)=>{o.rotation.set(-1.45,0,q*-.12);u.rotation.x=-1.35});f.g.rotation.y=v+sin(t*.5)*.35}}
  if(t>9)H.sag(1,f,'Där är den. En skäggdopping. Den har också blivit lämnad.');if(t>15)H.sag(2,f,'Nej, skojar. Den har ju en kompis där.')}},
 rusa:{hela:9,rita(E,H){   // av med tröjan, och benen snurrar som ett hjul
  const t=H.fram,kl=H.sc.folk[0][1],dorr=H.sc.dorr,f=H.gubbe(0,t<1.5?kl:['#e6b184',kl[1],kl[2],kl[3],null,kl[5],kl[6]],H.sc.folk[0][0]),v0=mot(H.bil,dorr),L=H.langd([H.bil,dorr]),t2=3.4,s=max(0,t-t2),d=min(L,s*s*22);nolla(f)
  if(!E.troja){E.troja=new T.Group();lada(E.troja,0,0,0,.5,.55,.1,kl[0]);for(const k of [-1,1])lada(E.troja,k*.33,.12,0,.2,.32,.1,kl[0]).rotation.z=k*.7;globalThis.KVscene.add(E.troja)}
  if(!E.hjul){E.hjul=new T.Group();for(let i=0;i<8;i++){const g=new T.Group();g.rotation.x=i*PI/4;lada(g,i%2?.09:-.09,-.33,0,.15,.6,.16,kl[1]);lada(g,i%2?.09:-.09,-.66,.05,.15,.09,.27,kl[2]);E.hjul.add(g)}globalThis.KVscene.add(E.hjul)}
  const tr=t-1.5;E.troja.visible=tr>0&&t<8.8;if(tr>0){const a=v0+2.4,q=min(tr,1.35),x=H.bil[0]+sin(a)*q*3,z=H.bil[1]+cos(a)*q*3;E.troja.position.set(x,max(H.golvet(x,z)+.06,H.golvet(...H.bil)+1.3+q*3.4-q*q*3.4),z);if(tr<1.35)E.troja.rotation.set(tr*5,tr*4,0);else E.troja.rotation.set(-PI/2,0,.6)}
  const x=H.bil[0]+(dorr[0]-H.bil[0])*d/L,z=H.bil[1]+(dorr[1]-H.bil[1])*d/L
  if(d>=L){H.bort(E,0);E.hjul.visible=false;if(E.small!==1){E.small=1;for(let i=0;i<16;i++)H.slapp(dorr[0],H.golvet(...dorr)+.4+(i%5)*.35,dorr[1],sin(i*2.4)*3,1+(i%3),cos(i*2.4)*3,1.2,.22,0xe8e2d4,0,2)}return}
  E.small=0;const snurr=t>2.1;H.stall(0,x,H.golvet(x,z)+(snurr?.12:0),z,v0,s>0?.5:0);if(t>1&&t<1.6)armar(f,(o,u,q)=>o.rotation.set(-2.9,0,q*.2))
  f.legs.forEach(l=>{l[0].visible=!snurr;l[0].rotation.x=l[1].rotation.x=0});E.hjul.visible=snurr
  if(snurr){E.hjul.position.set(x,H.golvet(x,z)+.86,z);E.hjul.rotation.set(t*26,0,0);E.hjul.rotation.order='YXZ';E.hjul.rotation.y=v0;armar(f,(o,u,q)=>{o.rotation.set(sin(t*24+(q>0?PI:0))*1.1,0,0);u.rotation.x=-1.4});for(let i=0;i<2;i++)H.slapp(x-sin(v0)*.6,H.golvet(x,z)+.15,z-cos(v0)*.6,-sin(v0)*2+sin(t*37+i)*.8,.8,-cos(v0)*2+cos(t*31+i)*.8,.9,.16,0xd8d0bf,0,2.2)}
  if(t>.3)H.sag(1,f,'Tack bror. Jag är den lyckligaste mannen i livet!')},
  stada(E){for(const k of ['troja','hjul'])if(E[k])E[k].visible=false;E.figs[0]?.legs.forEach(l=>l[0].visible=true)}}}
export const scenen=(sc,fas,i)=>SCEN[fas===12?sc?.slut:sc?.stopp?.[i]?.scen]
// grinden till tennisplanen är låst medan någon är på väg dit med Tommen, tills hen har låst upp
export function grinden(lagen,sek){let las=false,upp=false;for(const [sc,q] of lagen){const s=scenen(sc,q[1],q[5]);if(s!==SCEN.tennis)continue;const t=sek(q[4]);if(q[1]===11&&t>s.oppnar){if(t<s.hela)upp=true}else las=true}TPLAN.last=las&&!upp;TPLAN.oppen=upp}
