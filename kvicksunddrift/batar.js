// William 0.180: alla båtar som ligger i vattnet går att ta. Tre sorter: liten motorbåt, stor motorbåt och segelbåt, med sex platser var.
// Man kan sitta vid rodret eller på en annan plats, eller stå och gå på däcket medan någon kör (P.dack = båten, P.sits = platsens nummer, 0 = står).
// Den som senast tog en båt äger dess läge och skickar det (ba i myState). Slutar ägaren spela åker båten hem till sin plats,
// om ingen annan är ombord. bo = var på båten man är, så att de andra ritar en på rätt ställe även när båten rör sig.
// Egna koordinater på båten: f framåt, h upp från vattnet, r åt höger.
import {BATPLATS} from './stensjostrand.js'
import {vagn} from './battrailer.js'
const {cos,sin,atan2,hypot,PI,min,max,abs,exp}=Math
const TYP={
 liten:{namn:'Liten motorbåt',L:6.4,W:2.5,H:.9,dh:.44,top:19,acc:6.5,sv:1.15,hz:[46,120],
  plats:[[-.35,.52,0],[-.35,-.52,0],[-2.05,.58,0],[-2.05,-.58,0],[1.55,.46,PI],[1.55,-.46,PI]],hinder:[[.35,.85,.2,1.2],[.35,.85,-1.2,-.2]]},
 stor:{namn:'Stor motorbåt',L:9.4,W:3.1,H:1.2,dh:.6,top:15.5,acc:4.4,sv:.82,hz:[34,88],
  plats:[[.1,.66,0],[.1,-.66,0],[-3.6,.62,0],[-3.6,-.62,0],[-2.2,1.12,-PI/2],[-2.2,-1.12,PI/2]],hinder:[[.75,4.7,-1.6,1.6]]},
 segel:{namn:'Segelbåt',L:8.8,W:2.8,H:1.05,dh:.55,top:8.6,acc:1.9,sv:.72,hz:[0,0],
  plats:[[-3.45,.5,0],[-3.45,-.5,0],[-1.35,.94,-PI/2],[-1.35,-.94,PI/2],[-2.25,.94,-PI/2],[-2.25,-.94,PI/2]],hinder:[[-.7,2.6,-.82,.82]]}}
// Oskar 0.192: Hampus Nemis jetski vid Stensjöpärlan (missions.js). Två platser, efter varandra
TYP.jetski={namn:'Jetski',L:3.3,W:1.3,H:.62,dh:.42,top:25,acc:9.5,sv:1.75,hz:[62,172],plats:[[-.52,0,0],[-1.2,0,0]],hinder:[]}
// William 0.220: liten eka med utombordare
TYP.eka={namn:'Eka',L:4.3,W:1.7,H:.62,dh:.3,top:12.5,acc:5,sv:1.35,hz:[52,128],plats:[[-1.35,0,0],[-.1,0,0],[1,0,PI]],hinder:[]}
const FARG={eka:[[0xc9a06a,0x7a4a2a],[0xf4f2ea,0x2f6b4a],[0x7fa7bd,0xf4f2ea]],jetski:[[0xf4f2ea,0xe2543a],[0xf4f2ea,0xe2543a],[0xf4f2ea,0xe2543a]],liten:[[0xf4f2ea,0x235378],[0xf4f2ea,0xb0322b],[0xe9dfc8,0x7a4a2a]],stor:[[0xf4f2ea,0x374051],[0x1f3a5c,0xf4f2ea],[0xf4f2ea,0x2f6b4a]],segel:[[0xf4f2ea,0x235378],[0xf4f2ea,0xb05a3b],[0x29413f,0xf4f2ea]]}
export const MATT=t=>TYP[t]
const kontur=t=>[[-t.L/2,.42*t.W],[-.1*t.L,.5*t.W],[.22*t.L,.42*t.W],[t.L/2,0]]
const halv=(t,f)=>{const k=kontur(t);if(f<k[0][0]||f>k[3][0])return -1;let i=0;while(i<2&&f>k[i+1][0])i++;const u=(f-k[i][0])/(k[i+1][0]-k[i][0]);return k[i][1]+(k[i+1][1]-k[i][1])*u}
const lista=[],folk=new Map();let A=null,P=null,D=null
const klocka=()=>globalThis.KVM?.now?.()??Date.now(),r3=v=>Math.round(v*1000)/1000
const vrid=v=>atan2(sin(v),cos(v))
const lokal=(b,x,z)=>{const dx=x-b.x,dz=z-b.z,c=cos(b.a),s=sin(b.a);return [dx*c+dz*s,dz*c-dx*s]}
const varld=(b,f,r)=>[b.x+cos(b.a)*f-sin(b.a)*r,b.z+sin(b.a)*f+cos(b.a)*r]
const SJ=()=>globalThis.KVSJO
// Oskar: båten följer vågorna (sjogang.js): b.sj = {y,stamp,rull} mäts under skrovet
// Oskar 0.204: den som är ute och åker har egen tyngd (b.hopp) och kan lätta från vågorna
const flyt=b=>b.hopp&&b.agare?Object.assign(b.sj||={},{y:b.hopp.y,stamp:b.hopp.stamp,rull:b.hopp.rull}):SJ()?.pa?SJ().flyt(b.x,b.z,b.a,b.t.L,b.t.W,b.sj||={}):b.sj||={y:0,stamp:0,rull:0}
const gr=b=>b.agare&&b.hopp?.grund||0   // Oskar 0.206: 0 = flyter, 1 = står på land
const gung=b=>.02+(1-gr(b))*.028*sin(klocka()/1000%6283*1.3+b.id*1.7)*(SJ()?.gung()??1)+min(.12,abs(b.v)*.008)*(1-gr(b))+flyt(b).y
// höjden medan båten glider mellan släpet och vattnet
const hojd=b=>{const s=b.slid,k=s.pa(s.t*s.t*(3-2*s.t)),u=max(0,min(1,(k-.45)/.5)),g=gung(b);return g+(A.mark(s.slap.x,s.slap.z)+s.slap.level+.96-g)*u*u*(3-2*u)}
const dack=(b,f,r)=>b.t.dh+gung(b)+f*sin(b.sj.stamp)-r*sin(b.sj.rull)   // däckets höjd på en plats i båten
const finns=b=>!b.slap&&!b.borta&&(!b.lever||!!b.agare)   // William 0.220: slap = ligger på ett släp (battrailer.js)
// en båt till. lever: funktion som ger läget {x,z,a} så länge en gubbe själv kör den (annars null)
function ny(typ,x,z,a,rygg,lever){const b={id:lista.length,typ,t:TYP[typ],x,z,a,v:0,w:0,rygg,lever,agare:null,kor:null,ts:0,mal:null,hem:[x,z,a]};lista.push(b);return b}
// båten ligger med ena änden mot bryggan i (x,z): d = hur långt ut från bryggans mitt, n = riktningen ut, for = fören utåt
const vidBrygga=(typ,x,z,n,d,for_)=>{const l=d+TYP[typ].L/2;return ny(typ,x+cos(n)*l,z+sin(n)*l,for_?n:vrid(n+PI),for_?-1:1)}
function hemma(b){b.slid=null;b.hopp=b.ut=null;b.fast=b.loss=0;b.agare=b.kor=b.mal=null;b.ts=0;b.v=b.w=0;[b.x,b.z,b.a]=b.hem;if(P.dack===b)av()}
function av(){P.dack=null;P.sits=0;P.sitsU=null}
const antal=b=>[...folk.values()].filter(q=>q.id===b.id).length+(P.dack===b?1:0)
const ledig=(b,i)=>![...folk.values()].some(q=>q.id===b.id&&q.sits===i+1)&&!(P.dack===b&&P.sits===i+1)
// avståndet från en punkt till skrovet (ungefär), 0 = ombord
function avstand(b,x,z){const [f,r]=lokal(b,x,z),F=max(-b.t.L/2,min(b.t.L/2-.2,f));return hypot(f-F,max(0,abs(r)-halv(b.t,F)))}
const gang=(b,f,r)=>{const t=b.t;return f>-t.L/2+.25&&f<t.L/2-.7&&abs(r)<halv(t,f)-.2&&!t.hinder.some(([a,c,d,e])=>f>a&&f<c&&r>d&&r<e)}
function tag(b){   // jag äger båten nu
 if(b.lever&&!b.agare){const q=b.lever();if(!q)return false;Object.assign(b,q)}
 b.agare='mig';b.ts=max(klocka(),b.ts+1);b.mal=null;return true}
function sitt(b,i){
 if(!i&&!tag(b))return
 if(i&&b.lever&&!b.agare)return
 P.dack=b;P.sits=i+1;if(!i)b.kor='mig'
 Object.assign(P,{strand:true,djupt:false,swim:false,simOff:0,roadId:-1,under:false,jumpY:0,jumpV:0,walkV:0,sideV:0,vx:0,vz:0,kbx:0,kbz:0,emote:null,roofY:0,look:0,camA:0});P.a=b.a+(i?b.t.plats[i][2]:0);stall()
 if(!i)A.notify(b.t.namn+' · W och S gasar · A och D styr · F reser dig upp',3.4)}
// spelaren hamnar på sin plats, eller står på däcket i rätt höjd
function stall(){const b=P.dack;if(!b)return;if(P.sits){const [f,r]=b.t.plats[P.sits-1];[P.x,P.z]=varld(b,f,r)}[P.df,P.dr]=lokal(b,P.x,P.z);P.level=dack(b,P.df,P.dr)-A.mark(P.x,P.z);P.roadId=-1;P.strand=true;P.djupt=P.swim=false}
function kor(b,dt){
 const t=b.t,styr=b.kor==='mig'&&P.dack===b&&P.sits===1,k=styr&&A.fri()?A.keys():{}
 const fram=k.KeyW||k.ArrowUp,bak=k.KeyS||k.ArrowDown,sv=Number(!!(k.KeyD||k.ArrowRight))-Number(!!(k.KeyA||k.ArrowLeft)),lugn=k.ShiftLeft||k.ShiftRight,luft=b.hopp?.luft>.08,g=luft?0:gr(b),fast=g>.5   // propellern tar inte i luften
 if(styr&&abs(b.v)<.6&&(fast||bak&&g>.015)){if(b.fast!==1&&fast){b.fast=1;A.notify('Båten har fastnat på land · håll S för att ta dig loss',4)}
  if(bak){b.loss=(b.loss||0)+dt;if(b.loss>1.1)loss(b,dt)}else b.loss=0;b.v=b.w=0;return}
 if(g<.01){b.fast=b.loss=0;b.ut=null}else if(g>.3&&abs(b.v)>3&&!b.fast){b.fast=2;BAT.plums(b.x,b.z,min(5,abs(b.v)*.3))}
 let v=b.v+dt*(luft||fast?0:k.Space?-b.v*2.4:bak?(b.v>0?-t.acc*1.3:-2.2):fram?t.acc:0);v*=exp(-dt*(luft?.04:fram||bak?.1:.45));if(lugn&&v>4)v=max(4,v-dt*12);v=max(-3,min(t.top,v));if(!fram&&!bak&&abs(v)<.04)v=0
 v=SJ()?SJ().skrap(v,g,dt):v
 b.styr=(b.styr||0)+(sv-(b.styr||0))*(1-exp(-dt*4))
 const w=b.styr*t.sv*min(1,abs(v)*.22)*(v<-.2?-1:1)*(lugn?.8:1)*(luft?.3:1-.85*g),a=b.a+w*dt,x=b.x+cos(a)*v*dt,z=b.z+sin(a)*v*dt
 if(v||abs(w)>1e-3){const nu=krockar(b,b.x,b.z,b.a),sen=krockar(b,x,z,a)
  if(sen>nu+1e-4){if(krockar(b,x,z,b.a)<=nu+1e-4)Object.assign(b,{x,z,w:0,v:v*.98});else if(krockar(b,b.x,b.z,a)<=nu+1e-4)Object.assign(b,{a,w,v:-v*.2});else{b.v=-v*.25;b.w=0;if(abs(v)>5&&styr)A.small()}}
  else Object.assign(b,{x,z,a,v,w})}else{b.v=0;b.w=0}}
// Oskar 0.206: en strandad båt kanar sakta ut mot närmaste djupa vatten
function loss(b,dt){
 const nu=krockar(b,b.x,b.z,b.a),d=min(4,1.5+(b.loss-1.1)*.9)*dt,fri=a=>a!=null&&krockar(b,b.x+cos(a)*d,b.z+sin(a)*d,b.a)<=nu+1e-4
 if(!fri(b.ut)){const l=globalThis.KVSTRAND.utat(b.x,b.z,b.a,b.t.L);b.ut=l.find(fri)??l[0]}   // håller samma riktning tills något är i vägen. Är det stopp åt alla håll tar den ändå kortaste vägen
 if(b.ut!=null){b.x+=cos(b.ut)*d;b.z+=sin(b.ut)*d}}
// William 0.220: båten glider av eller på ett släp
function glid(b,dt){const s=b.slid,m=s.till();s.t=min(1,s.t+dt/s.T);const k=s.t*s.t*(3-2*s.t),x=b.x,z=b.z;b.x=s.fran.x+(m.x-s.fran.x)*k;b.z=s.fran.z+(m.z-s.fran.z)*k;b.a=s.fran.a+vrid(m.a-s.fran.a)*k
 const v=((b.x-x)*cos(b.a)+(b.z-z)*sin(b.a))/max(dt,.001);b.v=max(-4,min(4,v));b.w=0;if(s.t>=1){b.slid=null;b.v=0;s.klar()}}
// hur mycket skrovet tar i: summan av punkter längs båten som träffar något
function krockar(b,x,z,a){const t=b.t;let n=0;for(let i=0;i<6;i++){const f=-t.L/2+.4+(t.L-.9)*i/5,r=max(.25,halv(t,f)*.8),u=x+cos(a)*f,v=z+sin(a)*f;if(A.stopp(u,v,r))n+=1;n+=batKrock(u,v,r,b)}return n}
// andra båtar. Svarar hur djupt inne punkten är (0 = fri)
function batKrock(u,v,r,ej){let m=0;for(const b of lista){if(b===ej||!finns(b)||abs(u-b.x)>9||abs(v-b.z)>9)continue;const [f,q]=lokal(b,u,v),h=halv(b.t,max(-b.t.L/2,min(b.t.L/2-.3,f)))+r,d=min(b.t.L/2+r-abs(f),h-abs(q));if(d>0)m=max(m,d)}return m}
const JET={'Ta båten':'Kör jetskin','Kör båten':'Sätt dig på jetskin','Sätt dig i båten':'Sätt dig bakom','Kliv ombord':'Sätt dig där bak','Lämna rodret':'Släpp styret','Båten är full':'Jetskin är full'}
export const BAT=globalThis.KVBAT={lista,TYP,
 init(a){A=a;P=a.P;D=a.D;P.dack=null;P.sits=0
  // Båt-Sam: aktern mot bryggan, samma platser som förut
  D.marina.boats.forEach(([x,z,n],i)=>{const typ=i%5===2?'segel':i%3?'stor':'liten',k=(TYP[typ].L-5.9)/2;ny(typ,x+cos(n)*k,z+sin(n)*k,n,-1)})
  for(const [x,z,n,typ] of a.hamn)vidBrygga(typ,x,z,n,1.35,false)
  for(let j=0;j<3;j++){const w=.173,f=5*j-5,x=146+cos(w)*f+sin(w)*1.2,z=-243+sin(w)*f-cos(w)*1.2;vidBrygga(['liten','stor','liten'][j],x,z,w-PI/2,.35,true)}
  BAT.jet=ny('jetski',80.75,-457.3,1.26,0)   // Oskar 0.192: sist, så att de andras nummer inte ändras
  for(const [typ,x,z,n] of BATPLATS)vidBrygga(typ,x,z,n,1.4,false)   // Oskar 0.194: båtarna vid Stensjöpärlans bryggor, sist av samma skäl
  BAT.fasta=lista.length},
 ta:b=>sitt(b,0),hem:b=>hemma(b),upptagen:b=>antal(b)>0,
 // William 0.220: båtarna på släp. pa = en båt som hör till ett släp, tar = tar skrovet i något där, min_ = jag äger båten nu
 pa(typ,x,z,a){const b=ny(typ,x,z,a,0);b.trailer=true;return b},tar:(b,x,z,a)=>krockar(b,x,z,a)>0,min_:b=>tag(b),
 levande:(typ,fn)=>ny(typ,0,0,0,0,fn),
 tagen:b=>!!b?.agare,krock:(u,v,r)=>batKrock(u,v,r)>0,
 nara:(x,z,m=3)=>lista.some(b=>abs(x-b.x)<7+m&&abs(z-b.z)<7+m&&finns(b)),
 // går punkten att stå på? Svarar båten
 dack:(x,z)=>lista.find(b=>abs(x-b.x)<6&&abs(z-b.z)<6&&finns(b)&&gang(b,...lokal(b,x,z)))||null,
 skrov:(x,z)=>lista.find(b=>abs(x-b.x)<6&&abs(z-b.z)<6&&finns(b)&&avstand(b,x,z)<=0)||null,
 // ett steg ut över relingen från punkten
 ut(b,x,z){const [f,r]=lokal(b,x,z),h=halv(b.t,f),t=b.t;return f<-t.L/2+.3?varld(b,-t.L/2-.75,r):h-abs(r)<.35||h<0?varld(b,f+(f>t.L*.3?.3:0),(r<0?-1:1)*(max(0,h)+.6)):null},
 hojd:b=>b.t.dh+gung(b),grund:gr,
 // Oskar 0.204: kameran följer bara med lite, så att man ser båten lyfta. plums: smällen när skrovet slår i
 kam:()=>P.dack&&P.sits?(P.dack.sj?.y||0)*.75*(1-gr(P.dack)):0,
 plums(x,z,k){const S=A?.ljud();if(!S?.ac||!S.out)return;const d=hypot(x-P.x,z-P.z);if(d>120)return;const ac=S.ac,t=ac.currentTime
  if(!BAT.brus){const n=ac.sampleRate*.6|0;BAT.brus=ac.createBuffer(1,n,ac.sampleRate);const q=BAT.brus.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n)**2}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=BAT.brus;f.type='lowpass';f.frequency.setValueAtTime(1500,t);f.frequency.exponentialRampToValueAtTime(260,t+.45);g.gain.value=min(.5,.09*k)/(1+(d/18)**2);s.connect(f).connect(g).connect(S.out);s.start(t)},
 golv:(x,z)=>{const b=BAT.dack(x,z);return b?{b,h:dack(b,...lokal(b,x,z))}:null},
 tick(dt){
  if(P.dack&&hypot(P.x-P.dack.x,P.z-P.dack.z)>12){av();P.level=0;P.strand=false}   // flyttad någon annanstans
  const b=P.dack,o=b&&[b.x,b.z,b.a]
  for(const q of lista){if(!q.agare)continue
   if(q.agare==='mig'){if(q.kor==='mig'&&!(P.dack===q&&P.sits===1))q.kor=null;q.slid?glid(q,dt):kor(q,dt)}
   else if(q.mal){const m=q.mal,t=max(0,min(1,(klocka()-m.at)/1000)),am=m.a+m.w*t/2,x=m.x+cos(am)*m.v*t,z=m.z+sin(am)*m.v*t,l=hypot(x-q.x,z-q.z)>12?1:1-exp(-dt*7);q.v=m.v;q.w=m.w
    q.a+=m.w*dt;q.x+=cos(q.a)*m.v*dt;q.z+=sin(q.a)*m.v*dt;q.x+=(x-q.x)*l;q.z+=(z-q.z)*l;q.a+=vrid(m.a+m.w*t-q.a)*l}
   if(SJ()){q.hopp=SJ().hopp(q.hopp,q.x,q.z,q.a,q.t.L,q.t.W,q.v,dt);if(q.agare==='mig'&&q.hopp?.small>1.6&&!q.hopp.grund)q.v*=1-min(.16,q.hopp.small*.022)}}
  if(!P.park||P.passenger||P.bus||P.boj||P.gote||P.jet){if(b)av();return}
  if(b&&P.dack){const d=b.a-o[2],c=cos(d),s=sin(d),x=P.x-o[0],z=P.z-o[1];P.x=b.x+x*c-z*s;P.z=b.z+x*s+z*c;P.a+=d;if(!P.rag)stall()}},
 sitter(dt){const b=P.dack;P.vx=cos(b.a)*b.v;P.vz=sin(b.a)*b.v;P.chase=b.t.L+(P.sits===1?3:1.5)},
 // Oskar 0.192: det heter jetskin på knapparna när det är jetskin
 label(){const l=BAT.lab(),b=P.dack||BAT.vald;return b?.typ==='jetski'?JET[l]||l:l},
 use(l){for(const k in JET)if(JET[k]===l)l=k;return BAT.anv(l)},
 lab(){
  if(!P.park||P.rag||P.knock>0||P.foot||P.passenger||P.bus||P.gote||P.jet)return ''
  const b=P.dack
  if(b){if(P.sits)return P.sits===1?'Lämna rodret':'Res dig upp';let m=null,d=2.6;if(ledig(b,0)&&hypot(b.t.plats[0][0]-P.df,b.t.plats[0][1]-P.dr)<4.2)m=0;else b.t.plats.forEach(([f,r],i)=>{const l=hypot(f-P.df,r-P.dr);if(i&&l<d&&ledig(b,i)){d=l;m=i}});P.sitsU=m;return m===null?'':m?'Sätt dig i båten':'Kör båten'}
  let m=null,d=2.1;for(const q of lista){if(!finns(q)&&!q.lever||q.slid)continue;if(q.lever&&!q.agare){const h=q.lever();if(!h||hypot(h.x-P.x,h.z-P.z)>7||P.swim&&hypot(h.x-P.x,h.z-P.z)>5)continue;m=q;d=0;continue}
   if(abs(P.x-q.x)>9||abs(P.z-q.z)>9)continue;const l=avstand(q,P.x,P.z);if(l<d&&abs(A.hojd()-q.t.dh-gr(q)*gung(q))<2){d=l;m=q}}
  BAT.vald=m;if(!m)return '';return m.lever&&!m.agare||ledig(m,0)?'Ta båten':antal(m)>=m.t.plats.length||!m.t.plats.some((_,i)=>ledig(m,i))?'Båten är full':'Kliv ombord'},
 anv(l){
  const b=P.dack
  if(l==='Lämna rodret'||l==='Res dig upp'){if(P.sits===1&&b.kor==='mig')b.kor=null;P.sits=0;P.walkV=P.sideV=0;P.vx=P.vz=0;stall();if(l==='Lämna rodret')A.notify(b.typ==='jetski'?'Hoppa av med mellanslag och W':gr(b)>.5?'Gå ut över relingen för att kliva i land':'Du kan gå runt på båten och fiska · hoppa över relingen för att bada',3);return true}
  if(l==='Kör båten'){sitt(b,0);return true}
  if(l==='Sätt dig i båten'){if(P.sitsU!=null)sitt(b,P.sitsU);return true}
  if(l==='Båten är full'){A.notify('Båten är full');return true}
  if(l==='Ta båten'||l==='Kliv ombord'){const m=BAT.vald;if(!m)return true;const i=m.lever&&!m.agare?0:m.t.plats.findIndex((_,i)=>ledig(m,i));if(i>=0)sitt(m,i);return true}
  return false},
 LABELS:['Ta båten','Kliv ombord','Kör båten','Sätt dig i båten','Lämna rodret','Res dig upp','Båten är full',...Object.values(JET)],
 av,hemma(){for(const b of lista)hemma(b)},
 // Oskar: hur den som sitter lutar med båten: rotation.x och rotation.z när man är vänd åt v
 lut(v,b=P.dack){if(!b?.sj)return [0,0];const d=v-b.a,c=cos(d),s=sin(d);return [-(b.sj.stamp*c-b.sj.rull*s),b.sj.rull*c+b.sj.stamp*s]},
 lutning:q=>BAT.lut(lista[q[0]].a+q[4],lista[q[0]]),
 sate(){const b=P.dack;return b&&P.sits?b.a+b.t.plats[P.sits-1][2]:0},
 // ---- nätet
 net:()=>{const l=lista.filter(b=>b.agare==='mig').sort((a,b)=>b.ts-a.ts);for(const b of l.slice(6))if(P.dack!==b)hemma(b);return l.length?l.slice(0,6).map(b=>[b.id,r3(b.x),r3(b.z),r3(b.a),r3(b.v),r3(b.w),Math.round(b.ts),b.kor==='mig'?1:0]):0},
 min:()=>P.dack?[P.dack.id,r3(P.df),r3(P.dr),P.sits|0,r3(P.sits?P.dack.t.plats[P.sits-1][2]:vrid(P.a-P.dack.a)),r3(P.jumpY||0)]:0,
 tvatta(l){const n=(v,a,b)=>max(a,min(b,+v));return Array.isArray(l)?l.slice(0,6).filter(q=>Array.isArray(q)&&q.length===8&&q.every(v=>Number.isFinite(+v))&&lista[q[0]]).map(q=>[q[0]|0,n(q[1],-2e4,2e4),n(q[2],-2e4,2e4),n(q[3],-1e3,1e3),n(q[4],-5,25),n(q[5],-2,2),n(q[6],0,1e14),q[7]?1:0]):0},
 tvattaMin:q=>Array.isArray(q)&&q.length===6&&q.every(v=>Number.isFinite(+v))&&lista[q[0]]?[q[0]|0,max(-6,min(6,+q[1])),max(-3,min(3,+q[2])),max(0,min(6,q[3]|0)),max(-1e3,min(1e3,+q[4])),max(0,min(30,+q[5]))]:0,
 in(id,s){
  if(s.bo)folk.set(id,{id:s.bo[0],sits:s.bo[3]});else folk.delete(id)
  const har=new Set()
  for(const [i,x,z,a,v,w,ts,k] of s.ba||[]){const b=lista[i];har.add(b)
   if(b.agare!==id&&ts<=b.ts)continue
   if(b.agare!==id){if(!b.agare)Object.assign(b,{x,z,a});if(b.agare==='mig'&&P.dack===b&&P.sits===1)P.sits=0;b.agare=id}
   b.ts=ts;b.kor=k?id:null;b.mal={x,z,a,v,w,at:s.ts||klocka()}}
  for(const b of lista)if(b.agare===id&&!har.has(b))slapp(b)},
 bort(id){folk.delete(id);for(const b of lista)if(b.agare===id)slapp(b)},
 varld(q){const b=lista[q[0]];if(!b)return null;return [...varld(b,q[1],q[2]),dack(b,q[1],q[2])+q[5],PI/2-b.a-q[4]]},
 rita}
// ägaren är borta: är jag ombord tar jag över båten där den är, annars åker den hem
function slapp(b){if(P.dack===b){tag(b);b.kor=P.sits===1?'mig':null}else hemma(b)}

// ---------------------------------------------------------------- modellerna
function penna(T){
 const pos=[],col=[],C=new T.Color(),TR=(c,...p)=>{C.set(c);pos.push(...p);for(let i=0;i<p.length/3;i++)col.push(C.r,C.g,C.b)},Q=(c,a,b,d,e)=>TR(c,...a,...b,...d,...a,...d,...e)
 const lada=(c,f,h,r,l,b,w,lut=0)=>{const p=(i,j,k)=>[f+i*l/2+lut*j*b/2,h+j*b/2,r+k*w/2];for(const s of [-1,1]){Q(c,p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1));Q(c,p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1));Q(c,p(-1,-1,s),p(1,-1,s),p(1,1,s),p(-1,1,s))}}
 const stang=(c,a,b,w)=>{const d=[0,1,2].map(i=>b[i]-a[i]),l=hypot(...d),u=d.map(v=>v/l),n=abs(u[1])<.9?[u[2],0,-u[0]]:[1,0,0],k=hypot(...n),p=n.map(v=>v/k*w/2),q=[u[1]*p[2]-u[2]*p[1],u[2]*p[0]-u[0]*p[2],u[0]*p[1]-u[1]*p[0]],h=e=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>e.map((v,m)=>v+p[m]*i+q[m]*j)),A=h(a),B=h(b);for(let i=0;i<4;i++){const j=(i+1)%4;Q(c,A[i],A[j],B[j],B[i])}}
 lada.Q=Q;lada.TR=TR;return {pos,col,TR,Q,lada,stang}}
function bygg(T,typ,[farg,rand],ned){
 const t=TYP[typ],{L,W,H,dh}=t,{pos,col,TR,Q,lada,stang}=penna(T)
 const VIT=0xf6f5f0,TEAK=0xb98a5c,GLAS=0x2d5167,MORK=0x22262a,DYNA=typ==='segel'?0x2f5f86:0xc9a27a
 // skrovet: utsida, rand, relingens ovansida, insida och däck
 if(typ==='jetski'){   // Oskar 0.192: egen form: smalt skrov, fotbrunnar, lång sadel, huv och styre. [f, köl, slag-bredd, relings-bredd, relings-höjd, brunn, sadel-bredd, topp, topp-bredd]
  const X=[[-1.62,-.1,.4,.5,.4,.36,.25,.5,.2],[-1.05,-.2,.46,.6,.44,.32,.23,.84,.18],[-.25,-.24,.47,.63,.5,.32,.22,.8,.17],[.25,-.24,.45,.62,.6,.44,.3,.92,.2],[.75,-.2,.37,.54,.68,.68,.38,1.02,.24],[1.22,-.04,.22,.38,.7,.74,.27,.9,.17],[1.64,.34,.05,.1,.68,.71,.07,.74,.04]]
  const Y=X.map(([f,h0,w1,w2,h2,h3,w3,h4,w4])=>[[f,h0,0],[f,h0+.16,w1],[f,h2-.14,w2*.97],[f,h2,w2],[f,h2+.02,w2*.88],[f,h3,w3+.03],[f,h4-.05,w3*.95],[f,h4,w4],[f,h4+.01,0]]),fl=p=>[p[0],p[1],-p[2]]
  for(let i=0;i<6;i++)for(let n=0;n<8;n++){const c=n===0?MORK:n===1?farg:n===2?rand:n===3?farg:n===4?i<3?MORK:farg:i<3?MORK:n===5?rand:n===6?farg:i===3?MORK:rand,q=[Y[i][n],Y[i+1][n],Y[i+1][n+1],Y[i][n+1]];Q(c,...q);Q(c,...q.map(fl))}
  for(let n=0;n<8;n++)for(const m of [p=>p,fl])TR(n<2?MORK:rand,-1.62,.3,0,...m(Y[0][n]),...m(Y[0][n+1]))
  stang(MORK,[.62,.96,0],[.3,1.2,0],.13);stang(MORK,[.26,1.22,-.4],[.26,1.22,.4],.05);for(const e of [-1,1]){lada(rand,.26,1.22,e*.36,.075,.075,.14);stang(MORK,[.72,.98,e*.3],[.66,1.12,e*.42],.04);lada(farg,.65,1.14,e*.44,.06,.1,.16)}
  Q(GLAS,[.86,1,-.2],[.86,1,.2],[.6,1.2,.17],[.6,1.2,-.17]);lada(rand,-1.12,.88,0,.1,.09,.34);lada(MORK,-1.68,.12,0,.14,.2,.26);return geo(T,pos,col)}
 const k=kontur(t),bog=f=>f>L*.3?1.2:f>0?1.06:1,ring=(m,h,s=1)=>[...k.map(([f,r])=>[f*s,h(f),r*m]),...k.slice(0,3).reverse().map(([f,r])=>[f*s,h(f),-r*m])]
 const o=ring(1,f=>H*bog(f)),u=ring(.6,()=>-.35,.88),mm=o.map((p,i)=>p.map((v,j)=>v*.74+u[i][j]*.26)),inn=ring(.9,f=>H*bog(f),.97),bot=ring(.86,()=>dh,.95)
 for(let i=0;i<7;i++){const j=(i+1)%7;Q(farg,mm[i],mm[j],u[j],u[i]);Q(rand,o[i],o[j],mm[j],mm[i]);Q(VIT,o[i],o[j],inn[j],inn[i]);Q(0xe4dfd2,inn[i],inn[j],bot[j],bot[i]);if(i&&i<6)TR(TEAK,...bot[0],...bot[i],...bot[i+1])}
 const sits=(f,r,w=.6,yaw=0)=>{lada(DYNA,f,dh+.21,r,yaw?w:.52,.42,yaw?.46:w);if(!yaw)lada(DYNA,f-.27,dh+.62,r,.1,.46,w);if(yaw===2)lada(DYNA,f+.27,dh+.62,r,.1,.46,w)}
 const ratt=(f,r,h)=>{for(let i=0;i<8;i++){const p=n=>[f-.1*sin(n*PI/4),h+.19*sin(n*PI/4),r+.19*cos(n*PI/4)];stang(MORK,p(i),p(i+1),.04)}stang(MORK,[f+.2,h-.05,r],[f,h,r],.05)}
 const lykta=(f,h)=>{lada(0x2f9e55,f,h,.12,.14,.1,.1);lada(0xc8372d,f,h,-.12,.14,.1,.1)}
 if(typ==='liten'){
  for(const r of [-.75,.75]){lada(VIT,.62,dh+.42,r,.5,.84,.9);Q(GLAS,[.85,dh+.84,r-.45],[.85,dh+.84,r+.45],[.5,dh+1.35,r+.42],[.5,dh+1.35,r-.42])}
  ratt(.3,.52,dh+.72);for(const r of [-.52,.52]){sits(-.35,r);sits(1.55,r*.88,.5,2)}lada(DYNA,-2.05,dh+.21,0,.55,.42,1.9);lada(DYNA,-2.33,dh+.62,0,.1,.44,1.9)
  lada(MORK,-3.42,.62,0,.46,.95,.46);lada(rand,-3.42,1.0,0,.48,.16,.48);lykta(2.6,H*1.2+.06);stang(0xc8ced2,[-2.9,H,0.9],[-2.9,H+.9,.9],.03);lada(0xfff2c8,-2.9,H+.93,.9,.09,.09,.09)
 }else if(typ==='eka'){   // tre sittbräden, åror och en liten utombordare
  for(const f of [-1.35,-.1,1])lada(TEAK,f,dh+.2,0,.3,.06,W*(f>.5?.66:.84));for(const s of [-1,1]){stang(TEAK,[-1.5,H+.05,s*.5],[1.2,H+.08,s*.42],.05);lada(TEAK,1.35,H+.09,s*.41,.55,.03,.14)}
  lada(MORK,-2.28,.52,0,.32,.62,.3);lada(rand,-2.28,.86,0,.36,.18,.34);stang(MORK,[-2.1,.86,0],[-1.55,.92,.1],.05)
 }else if(typ==='stor'){
  // förpiken med lucka, vindrutan och taket på fyra stolpar
  Q(VIT,[.8,H+.42,-1.32],[.8,H+.42,1.32],[3.5,H*1.2+.12,.62],[3.5,H*1.2+.12,-.62]);Q(VIT,[.8,dh,-1.32],[.8,dh,1.32],[.8,H+.42,1.32],[.8,H+.42,-1.32]);for(const s of [-1,1])Q(VIT,[.8,H*.95,s*1.36],[.8,H+.42,s*1.32],[3.5,H*1.2+.12,s*.62],[3.5,H*1.1,s*.64]);Q(VIT,[3.5,H*1.1,-.64],[3.5,H*1.1,.64],[3.5,H*1.2+.12,.62],[3.5,H*1.2+.12,-.62])
  Q(GLAS,[1.1,H+.4,-1.28],[1.1,H+.4,1.28],[.45,dh+2.12,1.12],[.45,dh+2.12,-1.12]);for(const s of [-1,1]){TR(GLAS,1.1,H+.4,s*1.3,.45,dh+2.12,s*1.14,-.5,H+.42,s*1.36,.45,dh+2.12,s*1.14,-.5,H+.42,s*1.36,-.6,dh+2.12,s*1.16);for(const f of [-1.45])stang(VIT,[f,H,s*1.36],[f+.15,dh+2.12,s*1.18],.09);stang(VIT,[-.55,H,s*1.37],[-.55,dh+2.12,s*1.18],.07)}
  lada(VIT,-.5,dh+2.18,0,2.5,.11,2.55);lada(rand,-.5,dh+2.12,0,2.54,.05,2.6);lada(MORK,-.9,dh+2.45,0,.1,.42,.1);lada(VIT,-.9,dh+2.68,0,.22,.09,1.05);stang(0xc8ced2,[-1.5,dh+2.2,.9],[-1.9,dh+4,.9],.03)
  lada(VIT,.72,dh+.45,.66,.32,.9,.95);ratt(.5,.66,dh+.86);for(const r of [-.66,.66])sits(.1,r,.62)
  lada(DYNA,-3.6,dh+.21,0,.6,.42,2);lada(DYNA,-3.93,dh+.62,0,.1,.44,2);for(const s of [-1,1]){lada(DYNA,-2.2,dh+.21,s*1.15,1.5,.42,.5);lada(DYNA,-2.2,dh+.5,s*1.39,1.5,.26,.06);stang(0xc8ced2,[.9,H+.95,s*1.3],[4.2,H*1.2+.62,s*.2],.035);for(const [f,r,h] of [[.9,1.3,H+.35],[2.6,.86,H*1.2],[4.2,.2,H*1.2]])stang(0xc8ced2,[f,h,s*r],[f,h+(f<1?.6:.62),s*r],.03);lada(MORK,-4.88,.62,s*.5,.5,1.05,.46);lada(rand,-4.88,1.06,s*.5,.52,.16,.48)}
  lada(TEAK,-4.6,.3,0,.4,.07,2.2);lykta(3.9,H*1.2+.08);for(const f of [1.5,2.2])for(const s of [-1,1])lada(GLAS,f,H+.1,s*(1.36-(f-.8)*.27),.42,.2,.05)
 }else{
  // ruffen, sittbrunnen, masten, bommen och staget
  lada(VIT,.95,dh+.48,0,3.3,.96,1.6);lada(0xece7da,.95,dh+.99,0,3.1,.07,1.45);for(const f of [0,1,2])for(const s of [-1,1])lada(GLAS,f,dh+.66,s*.81,.5,.24,.03);lada(TEAK,-.71,dh+.45,0,.04,.8,.62)
  for(const s of [-1,1]){lada(TEAK,-1.8,dh+.21,s*.97,2.3,.42,.48);lada(DYNA,-1.8,dh+.44,s*.97,2.2,.06,.42);sits(-3.45,s*.5,.7);stang(0xc8ced2,[-4,H+.62,s*1.1],[3.4,H*1.2+.62,s*.45],.022);for(const [f,r] of [[-4,1.1],[-1.6,1.35],[.9,1.32],[3.4,.45]])stang(0xc8ced2,[f,H*(f>2?1.2:1),s*r],[f,H*(f>2?1.2:1)+.62,s*r],.03);if(!ned)stang(0x9aa3a8,[.9,9.3,0],[.8,H*1.05,s*1.3],.02)}
  stang(0xb8bec2,[-2.9,dh,.5],[-2.9,dh+.8,.5],.08);ratt(-2.95,.5,dh+.82)
  if(ned){stang(0xd9dde0,[4.6,H+1.05,0],[-5.2,H+1.2,0],.13);stang(0xd9dde0,[1.2,H+1.02,.22],[-3,H+1.1,.22],.1);for(const f of [4,-3.9])lada(TEAK,f,H+.8,0,.12,.5,.5)}else{stang(0xd9dde0,[.9,dh+.9,0],[.9,9.6,0],.13);stang(0xd9dde0,[.9,2.95,0],[-3,2.9,0],.1);for(const f of [4.3,-4.2])stang(0x9aa3a8,[.9,9.5,0],[f,H*(f>0?1.2:1),0],.02);lada(rand,.75,9.75,0,.4,.2,.02)}lykta(4,H*1.2+.06)
 }
 return geo(T,pos,col)}
function geo(T,pos,col){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function duk(T,upp){   // segelbåtens segel: hissade ute på sjön, hoprullade vid bryggan
 const pos=[],TR=(...p)=>pos.push(...p)
 if(upp){const n=6,m=(u,v)=>{const y=3.1+6.2*v,b=(1-v)*3.75*u;return [.82-b,y,.34*sin(PI*u)*(1-v)]};for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=m(i/n,j/n),b=m((i+1)/n,j/n),c=m((i+1)/n,(j+1)/n),d=m(i/n,(j+1)/n);TR(...a,...b,...c,...a,...c,...d)}
  const f=(u,v)=>{const F=4.15+(1.0-4.15)*v,y=1.5+7.3*v;return [F-(1-v)*3.0*u,y+.25*u*(1-v),.42*sin(PI*u)*(1-v)]};for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=f(i/n,j/n),b=f((i+1)/n,j/n),c=f((i+1)/n,(j+1)/n),d=f(i/n,(j+1)/n);TR(...a,...b,...c,...a,...c,...d)}}
 else for(let i=0;i<6;i++){const p=n=>[0,.17*sin(n*PI/3)+3.12,.13*cos(n*PI/3)],a=p(i),b=p(i+1);TR(.7,a[1],a[2],.7,b[1],b[2],-2.8,b[1]-.05,b[2],.7,a[1],a[2],-2.8,b[1]-.05,b[2],-2.8,a[1]-.05,a[2])}
 return geo(T,pos)}
let R=null
function rita(T,scen,dt){
 if(!R){const mat=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,shininess:18,specular:0x222222}),vit=new T.MeshPhongMaterial({color:0xf6f3e8,side:T.DoubleSide,flatShading:true,shininess:4,emissive:0x2a2926})
  const inst=(g,m,n,skugga=true)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;q.castShadow=skugga;q.receiveShadow=true;q.userData.ingenSno=true;scen.add(q);return q}
  R={d:new T.Object3D(),o:new T.Object3D(),grupp:[],noll:new T.Matrix4().makeScale(0,0,0)}
  for(const typ in TYP)for(let i=0;i<3;i++){const l=lista.filter(b=>b.typ===typ&&b.id%3===i);if(l.length)R.grupp.push({l,m:inst(bygg(T,typ,FARG[typ][i]),mat,l.length)})}
  const s=lista.filter(b=>b.typ==='segel');R.seg=[{l:s,m:inst(duk(T,true),vit,s.length),ute:true},{l:s,m:inst(duk(T,false),vit,s.length),ute:false}]
  R.lin={l:lista.filter(b=>b.rygg),m:null};R.lin.m=inst(new T.BoxGeometry(1,.03,.03),new T.MeshLambertMaterial({color:0xe8e4d8}),R.lin.l.length*2,false)
  const vg=[];for(const s of [-1,1])for(const [a,b] of [[0,1]])vg.push(-.1,0,s*.35,-1,0,s*1,-1,0,s*.72,-.1,0,s*.35,-1,0,s*.72,-.1,0,s*.12);R.vag=inst(geo(T,vg),new T.MeshBasicMaterial({color:0xe8f4fa,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}),lista.length,false)
  // William 0.220: släpen, och segelbåten med masten nerfälld
  const TR=globalThis.KVBTR?.T||[];R.slap=[];for(const typ in TYP){const l=TR.filter(t=>t.typ===typ);if(l.length)R.slap.push({l,m:inst(vagn(T,typ,penna,geo),mat,l.length)})}
  for(let i=0;i<3;i++){const l=s.filter(b=>b.id%3===i);if(l.length&&TR.length)R.grupp.push({l,ned:true,m:inst(bygg(T,'segel',FARG.segel[i],true),mat,l.length)})}
  R.o.rotation.order='YXZ'}
 const nara=lista.some(b=>(finns(b)||b.slap)&&hypot(b.x-P.x,b.z-P.z)<700);R.pa=nara
 for(const g of [...R.grupp,...R.slap,...R.seg,R.lin])g.m.visible=nara;R.vag.visible=nara;if(!nara){R.klar=0;return ljud(dt)}
 const O=R.o,lagg=(b,m,i)=>{O.position.set(b.x,b.slid?hojd(b):gung(b),b.z);const g=klocka()/1000%6283;const u=SJ()?.gung()??1;O.rotation.set(b.sj.rull+.012*u*sin(g*1.1+b.id)+(b.styr||b.w)*-.07*min(1,abs(b.v)/8),-b.a,b.sj.stamp+min(.07,abs(b.v)*.005)+.008*u*sin(g*1.4+b.id*2),'YXZ');O.scale.setScalar(1);O.updateMatrix();m.setMatrixAt(i,O.matrix);}
 const pose=(t,m,i,y)=>{const c=cos(t.a),s=sin(t.a),h=k=>A.mark(t.x+c*k,t.z+s*k);O.position.set(t.x,A.mark(t.x,t.z)+t.level+y,t.z);O.rotation.set(0,-t.a,atan2(h(1.5)-h(-1.5),3),'YXZ');O.scale.setScalar(1);O.updateMatrix();m.setMatrixAt(i,O.matrix)}
 // båtar långt bort som ligger still behöver inte räknas om varje bildruta
 const alla=!R.klar||(R.n=(R.n||0)+1)%240===0;R.klar=1
 const ror=b=>alla||b.agare||b.slap?.agare||b.slap!==b.slapV||b.var||!b.slap&&hypot(b.x-P.x,b.z-P.z)<170||b.slap?.ritV
 for(const {l,m} of R.slap){m.instanceMatrix.needsUpdate=true;l.forEach((t,i)=>{if(alla||t.agare||t.ritV)pose(t,m,i,.01)})}
 for(const {l,m,ned} of R.grupp){let andr=false;l.forEach((b,i)=>{if(!ror(b))return;andr=true;if(!ned&&finns(b)&&!(b.agare&&(b.hopp?.luft>.08||gr(b)>.7)))SJ()?.bat(b.x,b.z,b.a,b.t.L,b.t.W,b.v);b.slap&&(b.typ!=='segel'||ned)?pose(b.slap,m,i,b.t.L<4?.86:.96):finns(b)&&!ned?lagg(b,m,i):m.setMatrixAt(i,R.noll)});if(andr)m.instanceMatrix.needsUpdate=true}
 for(const {l,m,ute} of R.seg){l.forEach((b,i)=>{if(!ror(b))return;const u=!!b.agare&&(!!b.kor||abs(b.v)>.5);u===ute&&finns(b)?lagg(b,m,i):m.setMatrixAt(i,R.noll)});m.instanceMatrix.needsUpdate=true}
 {const m=R.lin.m;R.lin.l.forEach((b,i)=>{if(!ror(b))return;for(const s of [0,1]){if(b.agare){m.setMatrixAt(i*2+s,R.noll);continue}
   const k=b.rygg,r=s?1:-1,p=[...varld(b,k*(b.t.L/2-.35),r*.3*(k<0?b.t.W*.35/.3:1))],q=varld(b,k*(b.t.L/2+.75),r*1.05),h0=b.t.H*(k>0?1.2:1)+gung(b),h1=.66,dx=q[0]-p[0],dz=q[1]-p[1],l=hypot(dx,dz);O.position.set((p[0]+q[0])/2,(h0+h1)/2,(p[1]+q[1])/2);O.rotation.set(0,-atan2(dz,dx),atan2(h1-h0,l),'YXZ');O.scale.set(hypot(l,h1-h0),1,1);O.updateMatrix();m.setMatrixAt(i*2+s,O.matrix)}});m.instanceMatrix.needsUpdate=true}
 {let n=0;for(const b of lista)if(b.agare&&abs(b.v)>1){const t=b.t,k=min(1,abs(b.v)/12);O.position.set(b.x+cos(b.a)*t.L*.2,.06,b.z+sin(b.a)*t.L*.2);O.rotation.set(0,-b.a+(b.v<0?PI:0),0,'YXZ');O.scale.set(t.L*(.9+1.5*k),1,t.W*(.8+1.1*k));O.updateMatrix();R.vag.setMatrixAt(n++,O.matrix)}R.vag.count=SJ()?.pa?0:n;R.vag.instanceMatrix.needsUpdate=true}
 for(const b of lista){b.var=!!b.agare;b.slapV=b.slap}for(const t of globalThis.KVBTR?.T||[])t.ritV=!!t.agare   // William 0.236: släp som står still räknas inte om
 ljud(dt)}
// motorljudet från den närmaste båten som är i gång (segelbåten hörs inte)
let L=null
function ljud(dt){
 const S=A.ljud();if(!S?.ac)return;let m=null,d=130;for(const b of lista)if(b.agare&&b.kor&&b.t.hz[0]){const l=hypot(b.x-P.x,b.z-P.z);if(l<d){d=l;m=b}}
 if(!L){if(!m)return;const ac=S.ac,g=ac.createGain(),f=ac.createBiquadFilter(),a=ac.createOscillator(),b=ac.createOscillator(),q=ac.createGain();a.type='sawtooth';b.type='square';q.gain.value=.4;f.type='lowpass';f.frequency.value=300;g.gain.value=0;a.connect(f);b.connect(q).connect(f);f.connect(g).connect(S.out);a.start();b.start();L={g,f,a,b}}
 const t=S.ac.currentTime,k=m?min(1,abs(m.v)/m.t.top):0;L.g.gain.setTargetAtTime(m?(.05+.09*k)/(1+(d/14)**2):0,t,.12);if(m){const z=m.t.hz[0]+(m.t.hz[1]-m.t.hz[0])*k;L.a.frequency.setTargetAtTime(z,t,.1);L.b.frequency.setTargetAtTime(z*.5,t,.1);L.f.frequency.setTargetAtTime(240+700*k,t,.1)}}
