// William 0.253: tennis på padelbanan. Banan är Kvicksund Padel, men reglerna är tennis: bollen får studsa en gång, väggarna är ute.
// Man styr med WASD och trycker mellanslag eller musknappen för att slå, som i ett enkelt tv-spelstennis. Meny och inbjudan: mot.js.
//
// Så fungerar bollen: varje slag är en händelse {n,av,t0,p,v} med startpunkt och fart. Alla räknar ut samma bana ur den, så bollen är exakt
// likadan hos alla. Den som ska ta emot bollen avgör om den träffade, och meddelar poängen. Då kan nätet aldrig ta ifrån en en träff.
//
// Banans mått: f längs banan (nätet = 0, baslinjerna ±10), r tvärs (väggarna ±5), h höjd över golvet. Sida 0 spelar på f<0, sida 1 på f>0.
import * as T from './three.js'
import {MOT} from './mot.js'
import {PLAN} from './tennisplan.js'
const {min,max,abs,hypot,sin,cos,atan2,sign,random,PI,exp,sqrt,round}=Math
// ---------- allt som går att ställa in
const GEM=2                    // så många gem krävs för att vinna matchen
const FART=6.1,ACC=11          // hur fort man springer (m/s), och hur fort man kommer upp i farten
const G=9.8,STUDS=.74,BROMS=.62,BOLL=.075   // tyngdkraft, studsens höjd och fart kvar, bollens radie
const NAT=1.12                 // nätets höjd
const NAR=1.85,HOGST=2.75      // racketens träffyta: hur långt från kroppen (m) och hur högt man når
const FONSTER=.34              // så länge (s) efter knapptrycket kan racketen träffa bollen
const PERFEKT=.075             // så nära (s) rätt ögonblick måste man slå för en perfekt träff
const TAKT=.42                 // så länge (s) tar det innan man kan slå igen
const SLAG=[12.4,17.2]         // bollens fart (m/s) vid en dålig och en perfekt träff
// botarna: fart, räckvidd, spridning (m), risk att slå bort bollen, hur ofta de siktar bort från en, och bollens fart
const BOT=[{fart:2.9,nar:1.4,spr:1.1,fel:.15,elak:.15,slag:.1},{fart:3.9,nar:1.6,spr:.8,fel:.07,elak:.5,slag:.45},{fart:5.2,nar:1.85,spr:.5,fel:.025,elak:.85,slag:.85}]
const TROTT=.012,STRACKT=.09   // så mycket oftare slår boten bort bollen för varje slag i bollen, och när den måste sträcka sig
const NAMN=['Barbro','Lennart','Jossan'],KLADER=[['#e9e4d6','#7d8a99','#f2f2f2','#d9cfae','','0.2','168.90.1.1.3'],['#2f6fb0','#f2f2f2','#f2f2f2',null,'','0.4','182.92.1.0.2'],['#d6ff36','#17212b','#ff5a3c','#ffffff','','0.1','174.74.1.0.4']]
// William 0.272: två banor. 0 = padelbanan, 1 = Tommens tennisplan. valj(i) bestämmer vilken som gäller just nu. vagg: var väggen eller stängslet stoppar bollen
const BANOR=[{x:155.8,z:-216.9,a:.03,y:0,vagg:[10,5],in_:[0,-6.4],ut:PI/2},{x:PLAN.x,z:PLAN.z,a:PLAN.a,y:PLAN.y+.012,vagg:PLAN.vagg,in_:[-7,6.9],ut:-PI/2}]
let C=BANOR[0],ca=cos(C.a),sa=sin(C.a)
const valj=i=>{const b=BANOR[i===1?1:0];if(b!==C){C=b;ca=cos(C.a);sa=sin(C.a)}}
const pa=(b,x,z,m=0)=>{const u=x-b.x,v=z-b.z,c=cos(b.a),s=sin(b.a);return abs(u*c+v*s)<b.vagg[0]+m&&abs(v*c-u*s)<b.vagg[1]+m}
const banan=(x,z)=>BANOR.findIndex(b=>hypot(x-b.x,z-b.z)<60)   // vilken bana någon är vid, -1 = ingen
const at=(f,r)=>[C.x+ca*f-sa*r,C.z+sa*f+ca*r]
const kl=(v,a,b)=>max(a,min(b,v)),nu=()=>MOT.klocka(),X=()=>globalThis.KVM?.x
let P=null,A=null,scen=null,M=null

// ---------- bollens bana: punkter 120 gånger i sekunden tills den är död. ut: null, 'nät' eller 'ut'
const DT=1/120
function bana(b){
 const [f0,r0,h0]=b.p;let [f,r,h]=b.p,[u,v,w]=b.v,t=0,studs=0,ut=null,s1=0,s1p=null,dod=0;const L=[f,r,h]
 for(let i=0;i<120*6;i++){const f1=f;t+=DT;w-=G*DT;f+=u*DT;r+=v*DT;h+=w*DT
  if(!ut&&sign(f1)!==sign(f)&&f1!==0){if(h<NAT+BOLL){ut='nät';f=sign(f1)*.12;u*=-.08;v*=.2;w=min(0,w)*.3;dod||=t+.5}}
  if(h<BOLL&&w<0){h=BOLL;w=-w*STUDS;u*=BROMS;v*=BROMS;studs++
   if(studs===1){s1=t;s1p=[f,r];if(!ut){const ratt=b.av===0?f>0:f<0,ruta=!b.serv||abs(f)<=6.98&&sign(r)===b.ruta;if(!ratt||abs(f)>9.97||abs(r)>4.96||!ruta){ut='ut';dod=t+.35}}}
   else if(!dod)dod=t}
  if(abs(r)>C.vagg[1]-BOLL){r=sign(r)*(C.vagg[1]-BOLL);v*=-.45;u*=.7;if(!studs&&!ut){ut='ut';dod=t+.35}else if(!dod)dod=t}
  if(abs(f)>C.vagg[0]-BOLL){f=sign(f)*(C.vagg[0]-BOLL);u*=-.4;v*=.7;if(!studs&&!ut){ut='ut';dod=t+.35}else if(!dod)dod=t}
  L.push(f,r,h);if(dod&&t>dod+1.1)break}
 return {L,ut,s1,s1p,dod:dod||t,n:L.length/3}}
const plats=(b,t)=>{const B=b.bana||(b.bana=bana(b)),k=kl(t/DT,0,B.n-1.001),i=Math.floor(k)*3,q=k%1,L=B.L;return [0,1,2].map(j=>L[i+j]+(L[i+3+j]-L[i+j])*q)}
// farten som får bollen att landa på (tf,tr). Går den i nätet lyfts den lite i taget
function kasta(p,tf,tr,fart,serv){
 const d=hypot(tf-p[0],tr-p[1]);let tid=d/fart,w=0
 for(let i=0;i<60;i++){w=(BOLL-p[2]+.5*G*tid*tid)/tid;if(sign(tf)===sign(p[0]))break;const k=p[0]/(p[0]-tf)*tid;if(p[2]+w*k-.5*G*k*k>NAT+(serv?.16:.3))break;tid*=1.035}
 return [(tf-p[0])/tid,(tr-p[1])/tid,w]}

// ---------- ställningen: p poäng, g gem, sv vem som servar, fel antal servfel
const POANG=['0','15','30','40']
const poang=(S,i)=>S.p[0]>=3&&S.p[1]>=3?S.p[i]===S.p[1-i]?'40':S.p[i]>S.p[1-i]?'F':'':POANG[min(3,S.p[i])]
function tilldela(S,i){const p=S.p.slice(),g=S.g.slice();let sv=S.sv;p[i]++;if(p[i]>=4&&p[i]-p[1-i]>=2){g[i]++;p[0]=p[1]=0;sv=1-sv}return {p,g,sv,fel:0}}

// ---------- figurerna med racket
const armar=b=>b.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a)
function racket(farg=0xff5a3c){
 const g=new T.Group(),m=c=>new T.MeshLambertMaterial({color:c}),sk=new T.Mesh(new T.CylinderGeometry(.017,.019,.27,8),m(0x23262b));sk.position.y=-.1;g.add(sk)
 const hals=new T.Mesh(new T.CylinderGeometry(.012,.014,.14,6),m(farg));hals.position.y=-.29;g.add(hals)
 const ring=new T.Mesh(new T.TorusGeometry(.135,.013,6,22),m(farg));ring.scale.y=1.24;ring.position.y=-.52;g.add(ring)
 const nat=new T.Mesh(new T.CircleGeometry(.13,20),new T.MeshBasicMaterial({color:0xf4f6ee,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}));nat.scale.y=1.24;nat.position.y=-.52;g.add(nat);return g}
// slag = sekunder in i svingen (träffen är vid .13), sida 1 forehand, -1 backhand, 2 serve, 3 kastar upp bollen
function hall(b,pa,slag,sida,h=1){
 const l=armar(b),[o,u]=l.find(a=>a[1+1]<0),[O,U]=l.find(a=>a[2]>0)
 if(!pa){if(b.racket){b.racket.parent.remove(b.racket);b.racket=null;for(const e of [o,u,O,U]){e.rotation.order='XYZ';e.rotation.y=0}}return}
 if(!b.racket){b.racket=racket();b.racket.position.set(0,-.33,.01);u.add(b.racket)}
 o.rotation.order=O.rotation.order='YXZ';U.rotation.set(-.9,0,0);O.rotation.set(-.55,-.35,.1)
 if(sida===3){O.rotation.set(-2.7,0,.1);U.rotation.set(-.1,0,0);o.rotation.set(.5,0,-.55);u.rotation.set(-1.3,0,0);return}
 if(slag!=null&&slag>=0&&slag<.42){const q=slag/.42,e=q<.31?q/.31:1+(q-.31)/.69,s=q<.31?e*e*.5:.5+.5*sin((e-1)*PI/2)
  if(sida===2){o.rotation.set(-3.75+3.1*s,0,-.12);u.rotation.set(-1.1*(1-s)**2-.05,0,0)}
  else{const ut=-kl(1.42+(h-1)*.75,.75,2.35);o.rotation.set(0,sida>0?-1.05+2.75*s:2.25-2.6*s,ut);u.rotation.set(-.22-.3*(1-s),0,0);O.rotation.set(-.8,.2,.3)}}
 else{o.rotation.set(-.62,.25,-.12);u.rotation.set(-.95,.1,0)}}
let bollG=null,skugga=null,marke=null,svans=[]
function nyBoll(){
 if(bollG||!(scen=globalThis.KVscene))return
 bollG=new T.Mesh(new T.SphereGeometry(BOLL*1.35,14,10),new T.MeshLambertMaterial({color:0xe2ff3d,emissive:0x5a6a10}));scen.add(bollG)
 const platt=(r,c,o,g)=>{const m=new T.Mesh(g||new T.CircleGeometry(r,18),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.visible=false;scen.add(m);return m}
 skugga=platt(.13,0x04121a,.5);marke=platt(0,0xffffff,.75,new T.RingGeometry(.2,.27,26))
 for(let i=0;i<7;i++){const m=new T.Mesh(bollG.geometry,new T.MeshBasicMaterial({color:0xf3ffb0,transparent:true,opacity:.34*(1-i/7),depthWrite:false}));m.visible=false;scen.add(m);svans.push(m)}
 bollG.visible=false}
function ritaBoll(p,v=null){
 nyBoll();if(!bollG)return;const syns=!!p;bollG.visible=skugga.visible=syns;if(!syns){for(const m of svans)m.visible=false;return}
 const [x,z]=at(p[0],p[1]);bollG.position.set(x,C.y+p[2],z);skugga.position.set(x,C.y+.036,z);skugga.scale.setScalar(kl(1.2-p[2]*.12,.5,1.2))
 svans.forEach((m,i)=>{const q=v?.(i+1);m.visible=!!q;if(q){const [a,b]=at(q[0],q[1]);m.position.set(a,C.y+q[2],b);m.scale.setScalar(1-i*.1)}})}
const golv=()=>{if(!C.y)C.y=globalThis.KVPADEL?.y||A.hojd(C.x,C.z)+.3}

// ---------- nätet. Allt går till alla i rummet, så att även de som tittar ser bollen. Första värdet efter sorten är matchens namn
const skicka=(...a)=>{if(M?.o.mot)X()?.send('*','tn',JSON.stringify([a[0],M.id,...a.slice(1).map(v=>typeof v==='number'?round(v*1e3)/1e3:v)]))
 else if(X()?.on&&M&&'st'.includes(a[0]))X().send('*','tn',JSON.stringify([a[0],M.id,...a.slice(1).map(v=>typeof v==='number'?round(v*1e3)/1e3:v)]))}
const titta=new Map()   // andras matcher: bollen just nu
let kopplad=false
function koppla(){const x=X();if(kopplad||!x?.on)return;kopplad=true
 x.on(d=>{if(d.k!=='tn')return;let a;try{a=JSON.parse(d.text)}catch{return}if(!Array.isArray(a)||typeof a[1]!=='string')return
  const [k,id,...v]=a,tal=n=>v.slice(0,n).every(Number.isFinite)
  const min_=M&&M.o.mot===d.from&&M.id===id
  if(k==='s'&&tal(10)){const b={n:v[0],av:v[1]?1:0,t0:v[2],p:v.slice(3,6),v:v.slice(6,9),serv:!!v[9],ruta:v[10]||0};if(b.p.concat(b.v).some(q=>abs(q)>60))return
   if(min_){if(b.av===M.jag||b.n<=(M.b?.n??-1))return;nySlag(b)}else titta.set(id,{b,t:nu(),fran:d.from})}
  else if(k==='t'&&tal(4)){const s={av:v[0]?1:0,t0:v[1],f:v[2],r:v[3]};if(min_){M.kast=s;M.b=null}else titta.set(id,{kast:s,t:nu(),fran:d.from})}
  else if(k==='p'&&min_&&tal(8)){const S={p:[v[1],v[2]],g:[v[3],v[4]],sv:v[5]?1:0,fel:v[6]};if(v[0]>M.nr){M.nr=v[0];M.S=S;visaPoang(v[7],String(v[8]||''))}}
  else if(k==='l'&&min_&&!M.klar)MOT.slut(true,'',M.o.namn+' lämnade matchen.')})}

// ---------- matchen
function borja(o){
 valj(o.d===1?1:0);golv();koppla();const jag=o.mot?o.vard?0:1:0
 M={o,id:o.mot?o.vard?X()?.me:o.mot:(X()?.me||'jag')+'b',jag,S:{p:[0,0],g:[0,0],sv:0,fel:0},nr:0,b:null,kast:null,vanta:0,sl:null,slT:-1e9,slS:1,slH:1,
  jf:0,jr:0,vf:0,vr:0,yaw:0,bot:null,niva:BOT[o.niva]||BOT[1],kam:null,tryck:0,resa:0,bild,tang,lamna(){skicka('l')},stad,net}
 if(!o.mot){const b=M.bot={f:9,r:-2,vf:0,vr:0,st:0,sl:-1e9,slS:1,slH:1,plan:null,nr:o.niva};b.g=botKropp(o.niva)}
 stallUpp();MOT.igang(M);A.res(...at(M.jf,M.jr),C.y);tavla();MOT.sag(M.S.sv===jag?'Du servar':o.namn+' servar',2)}
const botK=[]
function botKropp(i){let g=botK[i];if(!g){if(!globalThis.KVrider)return null;g=botK[i]=globalThis.KVrider();g.dress(KLADER[i]);(globalThis.KVscene).add(g.g)}g.g.visible=true;return g}
function stad(){if(M?.bot?.g)M.bot.g.g.visible=false;ritaBoll(null);if(marke)marke.visible=false;const q=M;M=null;if(q){const [x,z]=at(...C.in_);A.res(x,z,null,C.a+C.ut)}}
const sg=i=>i?1:-1
// alla ställer sig för nästa boll. Servar gör man från höger när poängen är jämn (0–0, 15–15, 30–0 …)
const jamn=S=>(S.p[0]+S.p[1])%2===0
function servPlats(S,i){const s=sg(S.sv),k=jamn(S)?1:-1,hoger=-s*k;return i===S.sv?[s*9.45,hoger*2.3]:[-s*8.8,-hoger*2.6]}
const servRuta=S=>-(-sg(S.sv)*(jamn(S)?1:-1))
function stallUpp(){
 const S=M.S;M.b=M.kast=null;M.sl=null;M.vanta=nu()+500;[M.jf,M.jr]=servPlats(S,M.jag);M.vf=M.vr=0;M.fas='serv'
 if(M.bot){[M.bot.f,M.bot.r]=servPlats(S,1);M.bot.plan=null;M.bot.vf=M.bot.vr=0;M.botServ=S.sv===1?nu()+1300+random()*700:0}}
function tavla(){const S=M.S,n=[0,1],jag=M.jag,rad=i=>'<tr'+(S.sv===i?' class="tur"':'')+'><td>'+MOT.fri(i===jag?'Du':M.o.namn)+'</td><td>'+S.g[i]+'</td><td class="po">'+poang(S,i)+'</td></tr>'
 MOT.text('tavla','<table>'+rad(jag)+rad(1-jag)+'</table>')}
// jag (eller botens dator) avgör en poäng. vem = vinnaren, -1 = servfel med ett försök kvar
function doma(vem,varfor){
 if(M.fas==='poang')return;M.S=vem<0?{...M.S,fel:1}:tilldela(M.S,vem);M.nr++
 skicka('p',M.nr,...M.S.p,...M.S.g,M.S.sv,M.S.fel,vem,varfor);visaPoang(vem,varfor)}
function visaPoang(vem,varfor){
 const S=M.S,jag=M.jag,g=max(...S.g),slut=g>=GEM&&S.g[0]!==S.g[1];M.fas='poang';M.nasta=nu()+(vem<0?1100:1900);M.sl=null;tavla()
 if(vem<0)return MOT.sag('Servfel · en serve till',1.2)
 MOT.ton(vem===jag?660:240,.16,.28,'sine',vem===jag?1.5:.7)
 const nyttGem=S.p[0]+S.p[1]===0
 if(slut){M.slut=true;return MOT.sag(vem===jag?'Gem, set och match!':'Matchen är slut',1.6)}
 MOT.sag((varfor?varfor+' · ':'')+(nyttGem?'Gem till '+(vem===jag?'dig':M.o.namn):vem===jag?'Din poäng':M.o.namn+' tar poängen'),1.7)}
function nySlag(b){b.bana=bana(b);M.b=b;M.kast=null;M.fas='boll';M.stod=false;if(M.sl&&!M.sl.traff)M.sl=null;MOT.ton(b.serv?520:430,.2,.07,'triangle');MOT.ton(1500,.05,.03)
 if(M.bot&&b.av===M.jag)botPlan(b)}
function sla(av,p,tf,tr,fart,serv=false){const b={n:(M.b?.n??0)+1,av,t0:nu(),p,v:kasta(p,tf,tr,fart,serv),serv,ruta:serv?servRuta(M.S):0}
 skicka('s',b.n,b.av,b.t0,...b.p,...b.v,serv?1:0,b.ruta);nySlag(b)}
const slagTid=()=>(nu()-M.b.t0)/1e3

// ---------- min gubbe
function tang(k,ner){if(ner&&(k==='Space'||k==='Mus'||k==='Enter'))tryck()}
function tryck(){
 if(!M||M.klar||M.fas==='poang'||nu()<M.vanta)return
 if(M.fas==='serv'){if(M.S.sv!==M.jag)return
  if(!M.kast){M.kast={av:M.jag,t0:nu(),f:M.jf,r:M.jr};skicka('t',M.jag,M.kast.t0,M.jf,M.jr);return}
  const t=(nu()-M.kast.t0)/1e3;if(t<.18)return;serva(M.jag,t,A.riktning?.()??((MOT.tang.KeyD?1:0)-(MOT.tang.KeyA?1:0))*-sg(M.jag));return}
 if(nu()-M.tryck<TAKT*1e3||M.sl)return;M.tryck=nu()
 // var är bollen som närmast kroppen de närmaste tiondelarna? Där träffar racketen, om den når
 const b=M.b;let bast=null
 if(b&&b.av!==M.jag){const t=slagTid()
  for(let u=0;u<=FONSTER;u+=DT){const q=plats(b,t+u);if(t+u>b.bana.dod||sign(q[0])!==sg(M.jag))continue;if(b.serv&&t+u<b.bana.s1||b.bana.ut==='nät')continue
   const kf=M.jf+M.vf*min(u,.12),kr=M.jr+M.vr*min(u,.12),d=hypot(q[0]-kf,(q[1]-kr));if(d>NAR||q[2]>HOGST)continue
   const v=abs(d-.8)+abs(q[2]-1)*.25;if(!bast||v<bast.v)bast={v,u,q,d}}}
 if(bast){M.sl={t:nu()+bast.u*1e3,u:bast.u,d:bast.d,n:b.n};M.slS=(bast.q[1]-M.jr)*-sg(M.jag)>=-.12?1:-1;M.slH=bast.q[2];M.slT=nu()+bast.u*1e3-130}
 else{M.slT=nu();const q=b&&plats(b,slagTid()+.13);M.slS=q&&(q[1]-M.jr)*-sg(M.jag)<0?-1:1;M.slH=q?kl(q[2],.4,2.4):1;MOT.ton(900,.05,.12,'sine',.4)}}
function serva(i,t,r){
 const h=.95+5.6*t-4.9*t*t,fel=abs(t-.57),s=sg(i),k=M.kast;if(h<1.75){M.kast=null;return}
 M.kast=null;const ruta=servRuta(M.S),p=[k.f-s*.35,k.r,h],bra=kl(1-fel/.3,0,1),mal=[-s*(5.9-1.1*(1-bra)),kl(ruta*2.4+(r||0)*1.9,ruta>0?.5:-4.5,ruta>0?4.5:-.5)]
 if(i===M.jag){M.slT=nu()-130;M.slS=2;if(fel>.3)mal[0]=-s*8.6}else{M.bot.sl=nu()-130;M.bot.slS=2}
 if(i===M.jag&&fel<.05)MOT.sag('Perfekt serve!',.8)
 sla(i,p,mal[0],mal[1],13+6.5*bra,true)}
function minTraff(){
 const s=M.sl,b=M.b;if(!s||!b||b.n!==s.n){M.sl=null;return}
 if(nu()<s.t)return
 M.sl=null;const t=(s.t-b.t0)/1e3,p=plats(b,t);if(t>b.bana.dod)return
 // rätt ögonblick: bollen träffas ungefär .13 s efter trycket. Tidigt drar bollen åt ena hållet, sent åt det andra
 const fel=s.u-.13,k=MOT.tang,s_=sg(M.jag),hall_=((k.KeyD?1:0)-(k.KeyA?1:0))*-s_,bra=abs(fel)<PERFEKT&&s.d<1.5,q=kl(1-abs(fel)/.25,0,1)*kl(1.25-s.d*.3,.5,1)
 let tr=hall_*3.4+(hall_?0:kl(fel*9,-1.9,1.9)*M.slS*-s_),tf=-s_*(k.KeyS?3.4:k.KeyW?8.7:7.3)
 const spr=(1-q)*1.05;tr=kl(tr+(random()-.5)*2*spr,-4.55,4.55);tf+=(random()-.5)*2*spr*1.1
 if(bra)MOT.sag('Perfekt!',.6)
 b.slog=true;sla(M.jag,p,tf,tr,k.KeyS?9.5:SLAG[0]+(SLAG[1]-SLAG[0])*(bra?1:q*.7))}
function minGubbe(dt){
 const k=MOT.tang,s=sg(M.jag),fast=M.fas==='serv'&&(M.S.sv===M.jag),t=nu()
 let u=(k.KeyW?1:0)-(k.KeyS?1:0),v=(k.KeyD?1:0)-(k.KeyA?1:0);const l=hypot(u,v)||1;u/=l;v/=l
 if(M.pek&&M.b&&M.b.av!==M.jag){const q=M.b.bana,p=plats(M.b,min(q.dod-.1,q.s1+.35)),df=p[0]+s*.4-M.jf,dr=p[1]-M.jr;if(hypot(df,dr)>.35){u=-s*df;v=-s*dr;const m=hypot(u,v);u*=.8/m;v*=.8/m}}   // på pekskärm springer gubben själv
 let tf=-s*u*FART,tr=-s*v*FART;if(M.sl||t-M.slT<220){tf*=.35;tr*=.35}
 if(fast||M.fas==='poang'&&M.slut||t<M.vanta){tf=0;tr=fast&&!M.kast&&t>=M.vanta?-s*v*2.4:0}
 M.vf+=(tf-M.vf)*(1-exp(-dt*ACC));M.vr+=(tr-M.vr)*(1-exp(-dt*ACC));M.jf+=M.vf*dt;M.jr+=M.vr*dt
 // står bollen precis utom räckhåll när man har tryckt lutar man sig efter den
 if(M.sl){const q=plats(M.b,(M.sl.t-M.b.t0)/1e3),d=hypot(q[0]-M.jf,q[1]-M.jr);if(d>1.05){const g=min(1,dt*7)*(d-1.05)/d;M.jf+=(q[0]-M.jf)*g;M.jr+=(q[1]-M.jr)*g}}
 M.jf=s*kl(s*M.jf,.7,C.vagg[0]-.4);M.jr=kl(M.jr,.4-C.vagg[1],C.vagg[1]-.4)
 if(fast){const [,r]=servPlats(M.S,M.jag);M.jr=r>0?kl(M.jr,.5,4.3):kl(M.jr,-4.3,-.5)}
 const fart=hypot(M.vf,M.vr),[x,z]=at(M.jf,M.jr);P.x=x;P.z=z;P.level=C.y-A.hojd(x,z);P.jumpY=0
 P.a=C.a+(s>0?PI:0);P.vx=ca*M.vf-sa*M.vr;P.vz=sa*M.vf+ca*M.vr;P.step=(P.step||0)+fart*dt*2.35;P.camA=0}

// ---------- boten räknar ut var den kan ta bollen, springer dit och slår
function botPlan(b){const B=b.bana,q=M.bot,n=M.niva;q.plan=null;if(B.ut)return
 let bast=null
 for(let t=max(B.s1+.08,.25);t<B.dod-.03;t+=.04){const p=plats(b,t);if(p[2]>2.3||p[2]<.25)continue;const mal=[p[0]+.45,p[1]+(p[1]>q.r?-.65:.65)],d=max(0,hypot(mal[0]-q.f,mal[1]-q.r)-.5),v=max(0,d/n.fart-(t-.22))*4+abs(p[2]-1.05)*.5+t*.12;if(!bast||v<bast.v)bast={v,t,p,mal}}
 if(bast)q.plan={...bast,n:b.n,fran:nu()+130+random()*120}}
function botTick(dt){
 const q=M.bot,n=M.niva,t=nu(),b=M.b;let mal=null
 if(M.fas==='serv'){if(M.S.sv===1&&t>M.botServ&&M.botServ){if(!M.kast){M.kast={av:1,t0:t,f:q.f,r:q.r};skicka('t',1,t,q.f,q.r);M.botSl=.57+(random()-.5)*.2*(1.1-n.slag)}else if((t-M.kast.t0)/1e3>=M.botSl){M.botServ=0;serva(1,M.botSl,(random()-.5)*2*n.elak)}}}
 else if(q.plan&&b?.n===q.plan.n&&M.fas==='boll'){if(t>q.plan.fran)mal=q.plan.mal
  const s=slagTid(),d=hypot(q.plan.p[0]-q.f,q.plan.p[1]-q.r)
  if(s>q.plan.t-.13&&!q.plan.sving&&d<n.nar+.25){q.plan.sving=true;q.sl=t;q.slS=q.plan.p[1]-q.r<0?1:-1;q.slH=q.plan.p[2]}
  if(s>=q.plan.t){const p=plats(b,q.plan.t);q.plan=null
   if(d<n.nar){const fel=random()<n.fel+b.n*TROTT+max(0,d-1)*STRACKT,bort=random()<n.elak?-sign(M.jr||1)*3.3:(random()-.5)*4;let tr=kl(bort+(random()-.5)*2*n.spr,-4.4,4.4),tf=-(6.6+random()*1.7);if(fel){if(random()<.5)tf=-10.9;else{b.slog=true;const v=kasta(p,-5,tr,13);v[2]*=.3;const b2={n:b.n+1,av:1,t0:t,p,v,serv:false,ruta:0};skicka('s',b2.n,1,t,...p,...v,0,0);return nySlag(b2)}}
    b.slog=true;sla(1,p,tf,tr,10.6+4*n.slag)}}}
 else if(b&&b.av===1||M.fas==='boll')mal=[8.1,kl(-(M.jr)*.15,-1.5,1.5)]
 let tf=0,tr=0;if(mal){const df=mal[0]-q.f,dr=mal[1]-q.r,d=hypot(df,dr);if(d>.08){const v=min(n.fart,d*6);tf=df/d*v;tr=dr/d*v}}
 const k=1-exp(-dt*9);q.vf+=(tf-q.vf)*k;q.vr+=(tr-q.vr)*k;q.f=kl(q.f+q.vf*dt,.8,C.vagg[0]-.3);q.r=kl(q.r+q.vr*dt,.4-C.vagg[1],C.vagg[1]-.4);q.st+=hypot(q.vf,q.vr)*dt*2.35
 botRita(q.g,q.f,q.r,q.st,hypot(q.vf,q.vr),q.sl,q.slS,q.slH,M.kast?.av===1)}
function botRita(g,f,r,st,v,sl,slS,h,kast){if(!g)return;const [x,z]=at(f,r);globalThis.KVpose(g,x,z,C.y,PI/2-(C.a+PI),st,min(1,v*.66),min(1,max(0,(v-2.1)/3)));hall(g,true,(nu()-sl)/1e3,kast?3:slS,h)}

// ---------- domaren: den som ska ta emot bollen avgör (mot bot avgör jag allt)
function domare(){
 const b=M.b;if(M.fas!=='boll'||!b||b.slog)return
 const min_=M.bot?true:b.av!==M.jag;if(!min_||M.sl)return
 const B=b.bana;if(slagTid()<B.dod+(b.av===M.jag?.02:.12))return
 if(B.ut){if(b.serv&&!M.S.fel)return doma(-1,'');return doma(1-b.av,b.serv?'Dubbelfel':B.ut==='nät'?'I nätet':'Ute')}
 doma(b.av,b.serv?'Serveess':'')}

// ---------- varje bild
function bild(dt,cam){
 const t=nu();if(M.klar){kameran(cam,dt);return}
 minGubbe(dt);if(M.fas==='boll')minTraff();if(M.bot)botTick(dt);domare()
 if(M.fas==='poang'&&t>M.nasta){if(M.slut){const S=M.S;return MOT.slut(S.g[M.jag]>S.g[1-M.jag],S.g[M.jag]+'–'+S.g[1-M.jag]+' i gem')}stallUpp();MOT.sag(M.S.fel?'Andra serven':M.S.sv===M.jag?'Du servar':'',1)}
 // bollen
 if(M.kast){const k=M.kast,u=(t-k.t0)/1e3,h=.95+5.6*u-4.9*u*u;ritaBoll([k.f-sg(k.av)*.35,k.r,max(BOLL,h)]);if(h<.9&&k.av===M.jag&&u>.5){M.kast=null}}
 else if(M.b){const s=slagTid(),b=M.b;ritaBoll(plats(b,s),i=>s-i*.022>0&&s<b.bana.dod+.2?plats(b,s-i*.022):null);if(!M.stod&&s>b.bana.s1){M.stod=true;MOT.ton(190,.2,.07,'sine')}}
 else{const i=M.S.sv,[f,r]=i===M.jag?[M.jf,M.jr]:M.bot?[M.bot.f,M.bot.r]:servPlats(M.S,i);ritaBoll([f-sg(i)*.3,r+.25,.95])}
 // ringen där bollen studsar på min sida
 nyBoll();if(marke){const b=M.b,pa=M.fas==='boll'&&b&&b.av!==M.jag&&b.bana.s1p&&!b.bana.ut&&slagTid()<b.bana.s1;marke.visible=!!pa;if(pa){const [x,z]=at(...b.bana.s1p);marke.position.set(x,C.y+.04,z);marke.scale.setScalar(1+.9*max(0,b.bana.s1-slagTid()))}}
 MOT.text('tips',M.fas==='serv'?M.S.sv===M.jag?M.kast?'Slå när bollen är som högst':'Mellanslag eller klick: kasta upp bollen':M.o.namn+' servar':'WASD: spring · Mellanslag eller klick: slå · A och D styr bollen, S slår kort')
 kameran(cam,dt)}
function kameran(cam,dt){
 const s=sg(M.jag),b=M.b?plats(M.b,slagTid()):null,smal=cam.aspect<1,[x,z]=at(s*(smal?17.5:15.2),M.jr*.55),[u,v]=at(s*1.9,M.jr*.3+(b?b[1]*.12:0)),mal={x,y:C.y+(smal?7.8:6.5),z,u,h:C.y+.35,v}
 const k=M.kam||(M.kam={...mal}),q=1-exp(-dt*5);for(const n in mal)k[n]+=(mal[n]-k[n])*q
 cam.position.set(k.x,k.y,k.z);cam.lookAt(k.u,k.h,k.v);cam.fov=smal?62:46;cam.near=.1;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
// det de andra behöver: [1, när jag svingade, sida, höjd, kastar upp, bot (nivå+1), botens f, r, sving, sida, höjd]
const r2=v=>round(v*100)/100
function net(){const q=M.bot;return [1,round(M.slT),M.slS,r2(M.slH),M.kast?.av===M.jag?1:0,...(q?[q.nr+1,r2(q.f),r2(q.r),round(q.sl),q.slS,r2(q.slH)]:[0])]}
const sedda=new Map(),VAR=new Map()   // VAR: vilken bana de andra spelar på
function annanKropp(b,m,id){
 if(!m||m[0]!==1){if(b.racket)hall(b,false);const s=sedda.get(id);if(s){if(s.g)s.g.g.visible=false;sedda.delete(id)}return}
 if(!M){const i=banan(b.g.position.x,b.g.position.z);if(i>=0){VAR.set(id,i);valj(i)}}golv();hall(b,true,(nu()-m[1])/1e3,m[4]?3:m[2],m[3])
 if(!m[5]||m.length<11||M)return   // boten i någon annans match
 let s=sedda.get(id);if(!s)sedda.set(id,s={g:null,f:m[6],r:m[7],st:0,t:performance.now()});const i=kl(m[5]-1,0,2)|0;if(!s.g){if(sedda.size>1&&[...sedda.values()].some(o=>o!==s&&o.g))return;s.g=botKropp(i)}
 const t=performance.now(),dt=min(.1,(t-s.t)/1e3);s.t=t;const f=s.f,r=s.r,k=1-exp(-dt*10);s.f+=(m[6]-s.f)*k;s.r+=(m[7]-s.r)*k;const v=dt?hypot(s.f-f,s.r-r)/dt:0;s.v=(s.v||0)+(v-(s.v||0))*.2;s.st+=v*dt*2.35;if(s.g)botRita(s.g,s.f,s.r,s.st,s.v,m[8],m[9],m[10],false)}
function alltid(){
 koppla();if(M)return
 let ny=null;for(const [id,q] of titta){if(nu()-q.t>7e3){titta.delete(id);continue}ny=q}
 if(!ny){if(bollG?.visible)ritaBoll(null);return}
 valj(VAR.get(ny.fran)??0);golv();if(ny.b){const s=(nu()-ny.b.t0)/1e3;ny.b.bana||=bana(ny.b);ritaBoll(s<ny.b.bana.dod+1?plats(ny.b,max(0,s)):null)}
 else{const k=ny.kast,u=(nu()-k.t0)/1e3;ritaBoll([k.f-sg(k.av)*.35,k.r,max(BOLL,.95+5.6*u-4.9*u*u)])}}
export const TENNIS=globalThis.KVTENNIS={init(a){A=a;P=a.P;addEventListener('pointerdown',e=>{if(M)M.pek=e.pointerType!=='mouse'},true)
 MOT.sport('tennis',{rubrik:'Tennis',namn:'tennis',plats:'tennisbanan',val:()=>max(0,banan(P.x,P.z)),info:'Vanliga tennisregler. Bollen får studsa en gång och allt utanför linjerna är ute. Först till '+GEM+' gem vinner.',botar:NAMN,borja,alltid,annanKropp,
  egenKropp(b){if(M)hall(b,true,(nu()-M.slT)/1e3,M.kast?.av===M.jag?3:M.slS,M.slH);else if(b.racket)hall(b,false)},
  label(){if(M)return '';const i=banan(P.x,P.z);if(i<0||i===1&&globalThis.KVTPLAN?.last)return '';const b=BANOR[i],[f,r]=b.in_,c=cos(b.a),s=sin(b.a);return hypot(P.x-b.x-c*f+s*r,P.z-b.z-s*f-c*r)<(i?3:4.2)||pa(b,P.x,P.z)?'Spela tennis':''}})},
 _test:{get M(){return M},bana,kasta,plats,tryck,at,valj,get C(){return C}}}
