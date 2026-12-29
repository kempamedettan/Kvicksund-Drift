// William 0.253: straffkast och trepoängare på basketplanen vid Tegelvikens skola, mot bot eller kompis. Meny och inbjudan: mot.js.
// Man kastar varannan gång från fem platser. Först lås riktningen (mätaren går vänster–höger), sedan kraften (löst–hårt), som i golfen.
// Varje kast är en händelse {n,av,plats,rikt,kraft,t0}. Alla räknar ut samma bana ur den, så bollen och poängen blir lika hos alla.
import * as T from './three.js'
import {MOT} from './mot.js'
const {min,max,abs,hypot,sin,cos,atan2,sign,random,PI,exp,round}=Math
// ---------- allt som går att ställa in
const KORG=[1056.3,268.5],HOJD=3.05,TAVLA=.27          // korgens mitt (den östra), höjd, och hur långt bakom mitten tavlan sitter
const R=.23,B=.12,G=9.8                                // ringens och bollens radie
const PLATSER=[[4.2,0,2],[4.6,-3.1,2],[5.1,3.2,2],[6.6,-1.6,3],[7.2,1.4,3]]   // [avstånd ut från korgen, åt sidan, poäng]
const RIKT=.17,KRAFT=.16                               // hur mycket (radianer, andel) man missar längst ut på mätarna
const TEMPO=[1.25,1.05]                                // sekunder för mätaren att gå från ena sidan till den andra
const LAGOM=.13                                        // så stor del av mätaren är helt grön
const BOT=[{s:.62},{s:.4},{s:.21}]                     // botarnas spridning på mätarna (0 = perfekt)
const NAMN=['Kim','Sebbe','Långe Leif'],KLADER=[['#e8743b','#2b3444','#f2f2f2',null,'','0.3','165.75.1.1.2'],['#23262b','#23262b','#d6ff36','#d6ff36','','0.1','180.80.1.0.1'],['#f2f2f2','#b03a2e','#f2f2f2',null,'','0.4','198.92.1.0.3']]
const kl=(v,a,b)=>max(a,min(b,v)),nu=()=>MOT.klocka(),X=()=>globalThis.KVM?.x,DT=1/120
let P=null,A=null,M=null,boll=null,skugga=null,kopplad=false
const golv=(x,z)=>A.hojd(x,z)+.055,HY=()=>golv(...KORG)
const stallning=i=>{const [d,s,p]=PLATSER[i%PLATSER.length];return {x:KORG[0]-d,z:KORG[1]+s,p,a:atan2(-s,d),d:hypot(d,s)}}
const utanfor=v=>sign(v)*max(0,abs(v)-LAGOM)/(1-LAGOM)

// ---------- bollens bana, 120 steg i sekunden. Den kan studsa i tavlan och på ringen, och räknas när den går ner genom ringen
function bana(k){
 const s=stallning(k.plats),y0=HY(),a=s.a+k.rikt*RIKT,d=s.d+.03,v0=.93+d*.012   // utkastvinkeln
 let x=s.x+cos(s.a)*.35,z=s.z+sin(s.a)*.35,y=2.28;const D=d-.35,dy=HOJD-y,fart=Math.sqrt(G*D*D/(2*cos(v0)**2*(D*Math.tan(v0)-dy)))*(1+k.kraft*KRAFT*.62)
 let vx=cos(a)*cos(v0)*fart,vz=sin(a)*cos(v0)*fart,vy=sin(v0)*fart,t=0,i_=0,ner=0,tid=0;const L=[x,y,z],hand=[]
 for(let i=0;i<120*5;i++){const y1=y;t+=DT;vy-=G*DT;x+=vx*DT;y+=vy*DT;z+=vz*DT
  if(!i_){
   if(vx>0&&x>KORG[0]+TAVLA-B&&x<KORG[0]+TAVLA+.12&&abs(z-KORG[1])<.92&&y>2.85&&y<4){x=KORG[0]+TAVLA-B;vx*=-.55;vz*=.85;hand.push([t,'tavla'])}
   const dx=x-KORG[0],dz=z-KORG[1],q=hypot(dx,dz)||1e-6,rx=KORG[0]+dx/q*R,rz=KORG[1]+dz/q*R,ex=x-rx,ey=y-HOJD,ez=z-rz,e=hypot(ex,ey,ez)
   if(e<B&&e>1e-6){const nx=ex/e,ny=ey/e,nz=ez/e,f=vx*nx+vy*ny+vz*nz;if(f<0){vx-=1.52*f*nx;vy-=1.52*f*ny;vz-=1.52*f*nz;x=rx+nx*B;y=HOJD+ny*B;z=rz+nz*B;hand.push([t,'ring'])}}
   if(y1>=HOJD&&y<HOJD&&hypot(x-KORG[0],z-KORG[1])<R-.03){i_=1;tid=t;vx*=.12;vz*=.12;vy*=.45;hand.push([t,'i'])}}
  if(y<B&&vy<0){y=B;vy*=-.68;vx*=.75;vz*=.75;ner++;hand.push([t,'golv']);if(!tid)tid=t;if(ner>3)break}
  L.push(x,y,z)}
 return {L,n:L.length/3,i:!!i_,tid:tid||t,hand,ren:!!i_&&!hand.some(h=>h[1]==='ring'||h[1]==='tavla'),slut:t}}
const lage=(k,t)=>{const q=k.bana,u=kl(t/DT,0,q.n-1.001),i=Math.floor(u)*3,f=u%1;return [0,1,2].map(j=>q.L[i+j]+(q.L[i+3+j]-q.L[i+j])*f)}
function nyBoll(){if(boll||!globalThis.KVscene)return
 const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#d9702b';g.fillRect(0,0,128,64);g.strokeStyle='#3a1f12';g.lineWidth=2.4;g.beginPath();g.moveTo(0,32);g.lineTo(128,32);for(const x of [0,32,64,96,128]){g.moveTo(x,0);g.lineTo(x,64)}g.stroke()
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;boll=new T.Mesh(new T.SphereGeometry(B,18,12),new T.MeshLambertMaterial({map:t}));boll.visible=false
 skugga=new T.Mesh(new T.CircleGeometry(.14,18),new T.MeshBasicMaterial({color:0x04121a,transparent:true,opacity:.45,depthWrite:false}));skugga.rotation.x=-PI/2;skugga.visible=false;globalThis.KVscene.add(boll,skugga)}
function ritaBoll(p){nyBoll();if(!boll)return;boll.visible=skugga.visible=!!p;if(!p)return;const y=HY();boll.position.set(p[0],y+p[1],p[2]);boll.rotation.z=-p[0]*4;boll.rotation.x=p[2]*4;skugga.position.set(p[0],golv(p[0],p[2])+.012,p[2])}

// ---------- kroppen: håller bollen framför sig och kastar över huvudet
const armar=b=>b.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a)
function hall(b,har,kast,ladd=0){
 for(const [o,u,k] of armar(b)){if(kast!=null&&kast<.75){const q=min(1,kast/.16);o.rotation.set(-1.9-1.05*q,-k*.18,0);u.rotation.set(-1.1+1.0*q,0,0)}
  else if(har){o.rotation.set(-1.15-.85*ladd,-k*.3,0);u.rotation.set(-1.05-.35*ladd,0,0)}}}

const skicka=(...a)=>{const x=X();if(x?.on&&M)x.send('*','bk',JSON.stringify([a[0],M.id,...a.slice(1).map(v=>typeof v==='number'?round(v*1e4)/1e4:v)]))}
const titta=new Map()
function koppla(){const x=X();if(kopplad||!x?.on)return;kopplad=true
 x.on(d=>{if(d.k!=='bk')return;let a;try{a=JSON.parse(d.text)}catch{return}if(!Array.isArray(a)||typeof a[1]!=='string')return
  const [k,id,...v]=a,min_=M&&M.o.mot===d.from&&M.id===id
  if(k==='k'&&v.length>=6&&v.every(Number.isFinite)){const q={n:v[0],av:v[1]?1:0,plats:kl(v[2]|0,0,99),rikt:kl(v[3],-1,1),kraft:kl(v[4],-1,1),t0:v[5]};if(min_){if(q.av!==M.jag&&q.n===M.n)nyttKast(q)}else{q.bana=bana(q);titta.set(id,{k:q,t:nu()})}}
  else if(k==='l'&&min_&&!M.klar)MOT.slut(true,'',M.o.namn+' lämnade matchen.')})}

// ---------- matchen: n räknar alla kast. Spelare n%2 kastar, från plats n/2. Är det lika efter fem kast var fortsätter man två i taget
function borja(o){
 koppla();const jag=o.mot?o.vard?0:1:0;M={o,id:o.mot?o.vard?X()?.me:o.mot:(X()?.me||'jag')+'b',jag,n:0,p:[0,0],hist:[[],[]],k:null,steg:0,mt:0,rikt:0,klarT:0,start:nu()+900,cam:null,bild,tang,stad,net,lamna(){skicka('l')}}
 if(!o.mot){const g=M.bot=botKropp(o.niva);M.niva=BOT[o.niva]||BOT[1];M.botG=g}
 MOT.igang(M);const s=stallning(0);A.res(...plats(jag),null);P.a=s.a;tavla();MOT.sag(tur()===jag?'Du börjar':o.namn+' börjar',1.5)}
const tur=()=>M.n%2,platsNr=n=>Math.floor(n/2)
// den som inte kastar står bredvid
const plats=i=>{const s=stallning(platsNr(M.n));return i===tur()?[s.x,s.z]:[s.x+1.6,s.z+(s.z>KORG[1]?-3.4:3.4)]}
const botK=[]
function botKropp(i){let g=botK[i];if(!g){if(!globalThis.KVrider)return null;g=botK[i]=globalThis.KVrider();g.dress(KLADER[i]);globalThis.KVscene.add(g.g)}g.g.visible=true;return g}
function stad(){if(M?.botG)M.botG.g.visible=false;ritaBoll(null);M=null;A.res(KORG[0]-10.2,KORG[1]+7.8,null,-PI/2)}
function tavla(){const j=M.jag,rad=i=>'<tr'+(tur()===i?' class="tur"':'')+'><td>'+MOT.fri(i===j?'Du':M.o.namn)+'</td>'+Array.from({length:max(5,M.hist[0].length,M.hist[1].length)},(_,k)=>{const v=M.hist[i][k];return '<td style="color:'+(v?'#d6ff36':v===0?'#ff8d7a':'#ffffff55')+'">'+(v==null?'·':v||'miss')+'</td>'}).join('')+'<td class="po">'+M.p[i]+'</td></tr>'
 MOT.text('tavla','<table>'+rad(j)+rad(1-j)+'</table>')}
const nal=()=>{const t=(nu()-M.mt)/1e3/TEMPO[M.steg-1]%2;return 1-2*abs(t-1)}
function matare(){
 const v=M.steg===2,gron='#d6ff36';MOT.extra('<div style="position:absolute;left:50%;bottom:11vh;transform:translateX(-50%);width:min(420px,72vw);height:22px;border-radius:11px;background:linear-gradient(90deg,#ff5a46,#ffb43c 32%,'+gron+' '+(50-LAGOM*50)+'%,'+gron+' '+(50+LAGOM*50)+'%,#ffb43c 68%,#ff5a46);box-shadow:0 2px 10px #0008"><i id="bknal" style="position:absolute;top:-7px;width:6px;height:36px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 5px #000"></i><span style="position:absolute;left:0;top:-26px;font-size:14px;text-shadow:0 1px 3px #000">'+(v?'Löst':'Vänster')+'</span><span style="position:absolute;right:0;top:-26px;font-size:14px;text-shadow:0 1px 3px #000">'+(v?'Hårt':'Höger')+'</span></div>')}
function tang(k,ner){if(ner&&(k==='Space'||k==='Mus'||k==='Enter'))tryck()}
function tryck(){
 if(!M||M.klar||M.k||tur()!==M.jag||nu()<M.start)return
 if(!M.steg){M.steg=1;M.mt=nu()-500*TEMPO[0]*(random()<.5?0:2);matare();return}
 const v=utanfor(nal());if(M.steg===1){M.rikt=v;M.steg=2;M.mt=nu();matare();MOT.ton(620,.08,.06);return}
 M.steg=0;MOT.extra('');kasta(M.rikt,v)}
function kasta(rikt,kraft){const k={n:M.n,av:tur(),plats:platsNr(M.n),rikt,kraft,t0:nu()};skicka('k',k.n,k.av,k.plats,k.rikt,k.kraft,k.t0);nyttKast(k)}
function nyttKast(k){k.bana=bana(k);k.hi=0;M.k=k;MOT.ton(300,.08,.1,'sine')}
function raknat(){
 const k=M.k,b=k.bana,p=stallning(k.plats).p;M.hist[k.av].push(b.i?p:0);if(b.i)M.p[k.av]+=p
 k.raknat=true;tavla();const jag=k.av===M.jag;MOT.sag(b.i?(b.ren?'Swish! ':'')+'+'+p:'Miss',1.3);if(b.i)MOT.ton(jag?700:330,.14,.25,'sine',1.4)}
function nasta(){
 M.n++;M.k=null;const varv=M.n%2===0?M.n/2:0
 if(varv>=5&&M.p[0]!==M.p[1])return MOT.slut(M.p[M.jag]>M.p[1-M.jag],M.p[M.jag]+'–'+M.p[1-M.jag])
 M.start=nu()+700;M.bt=0;tavla();MOT.sag(varv===5&&M.p[0]===M.p[1]?'Lika! Ett kast var till':tur()===M.jag?'Din tur · '+stallning(platsNr(M.n)).p+' poäng':'',1.2)}
function bild(dt,cam){
 const t=nu();nyBoll()
 if(M.klar){kameran(cam,dt);return}
 // jag går till min plats
 const [x,z]=plats(M.jag),dx=x-P.x,dz=z-P.z,d=hypot(dx,dz),v=min(4.2,d*5);if(d>.04&&!(M.k&&!M.k.raknat)){P.x+=dx/d*min(d,v*dt);P.z+=dz/d*min(d,v*dt);P.vx=dx/d*v;P.vz=dz/d*v;P.step=(P.step||0)+v*dt*2.35}else P.vx=P.vz=0
 P.level=golv(P.x,P.z)-A.hojd(P.x,P.z);P.jumpY=0;P.camA=0;const s=stallning(platsNr(M.n)),mal=v>1?atan2(dz,dx):atan2(KORG[1]-P.z,KORG[0]-P.x);P.a+=atan2(sin(mal-P.a),cos(mal-P.a))*min(1,dt*9)
 if(M.steg){const e=MOT.hitta('#bknal');if(e)e.style.left=50+nal()*50+'%'}
 if(M.botG){const b=M.b||(M.b={x:plats(1)[0],z:plats(1)[1],a:s.a,st:0}),[u,w]=plats(1),ex=u-b.x,ez=w-b.z,e=hypot(ex,ez),q=min(3.8,e*5);if(!(M.k&&!M.k.raknat)&&e>.04){b.x+=ex/e*min(e,q*dt);b.z+=ez/e*min(e,q*dt);b.st+=q*dt*2.35}
  const m=q>1?atan2(ez,ex):atan2(KORG[1]-b.z,KORG[0]-b.x);b.a+=atan2(sin(m-b.a),cos(m-b.a))*min(1,dt*9);const gar=M.k&&!M.k.raknat?0:q;globalThis.KVpose(M.botG,b.x,b.z,golv(b.x,b.z),PI/2-b.a,b.st,min(1,gar*.66),0)
  hall(M.botG,tur()===1&&!M.k,M.k?.av===1?(t-M.k.t0)/1e3:null,M.bt&&t>M.bt-500?1:0)
  if(tur()===1&&!M.k&&t>M.start){if(!M.bt)M.bt=t+1100+random()*900;else if(t>M.bt){const n=()=>kl((random()+random()+random()-1.5)*1.35*M.niva.s,-1,1);kasta(utanfor(n()),utanfor(n()))}}}
 // bollen
 const k=M.k;if(k){const u=(t-k.t0)/1e3;ritaBoll(lage(k,u));while(k.hi<k.bana.hand.length&&k.bana.hand[k.hi][0]<=u){const h=k.bana.hand[k.hi++][1];if(h==='ring'||h==='tavla')MOT.ton(h==='ring'?880:260,.16,.12,'triangle');else if(h==='golv')MOT.ton(120,.24,.1,'sine');else MOT.ton(1900,.05,.16,'sine',.5)}
  if(!k.raknat&&u>k.bana.tid+.15)raknat();if(u>min(k.bana.slut,k.bana.tid+1.5))nasta()}
 else{const i=tur(),q=i===M.jag?[P.x,P.z,P.a]:M.b?[M.b.x,M.b.z,M.b.a]:(o=>o?[o.x,o.z,o.a]:[...plats(i),s.a])((globalThis.KVM?.spelare||[]).find(o=>o.id===M.o.mot)),l=i===M.jag&&M.steg===2?1:0;ritaBoll([q[0]+cos(q[2])*(.42-.12*l),1.32+.72*l,q[1]+sin(q[2])*(.42-.12*l)])}
 if(M)MOT.text('tips',M.k?'':tur()!==M.jag?M.o.namn+' kastar':!M.steg?'Mellanslag eller klick: sikta':M.steg===1?'Stanna i mitten för ett rakt kast':'Stanna i mitten för lagom kraft')
 if(M)kameran(cam,dt)}
function kameran(cam,dt){
 const s=stallning(platsNr(M.k?M.k.n:M.n)),a=s.a,y=HY(),smal=cam.aspect<1,b=smal?4.6:3.3,sida=.75,mal={x:s.x-cos(a)*b-sin(a)*-sida,y:y+2.55,z:s.z-sin(a)*b+cos(a)*-sida,u:KORG[0],h:y+2.55,v:KORG[1]}
 const k=M.cam||(M.cam={...mal}),q=1-exp(-dt*3.6);for(const n in mal)k[n]+=(mal[n]-k[n])*q
 cam.position.set(k.x,k.y,k.z);cam.lookAt(k.u,k.h,k.v);cam.fov=smal?64:52;cam.near=.1;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
// det de andra behöver: [2, håller bollen, laddar, när jag kastade, bot (nivå+1), botens x, z, vinkel, håller, när den kastade]
const r2=v=>round(v*100)/100
function net(){const k=M.k,b=M.b,har=i=>!k&&tur()===i?1:0,nar=i=>k?.av===i?round(k.t0):0;return [2,har(M.jag),M.steg===2?1:0,nar(M.jag),...(M.botG&&b?[M.o.niva+1,r2(b.x),r2(b.z),r2(b.a),har(1),nar(1)]:[0])]}
const sedda=new Map()
function annanKropp(b,m,id){
 if(!m||m[0]!==2){const s=sedda.get(id);if(s){if(s.g)s.g.g.visible=false;sedda.delete(id)}return}
 hall(b,m[1],m[3]?(nu()-m[3])/1e3:null,m[2]);if(!m[4]||m.length<10||M)return
 let s=sedda.get(id);if(!s){sedda.set(id,s={x:m[5],z:m[6],st:0,t:performance.now()});if(![...sedda.values()].some(o=>o!==s&&o.g))s.g=botKropp(kl(m[4]-1,0,2)|0)}
 const t=performance.now(),dt=min(.1,(t-s.t)/1e3),x=s.x,z=s.z,k=1-exp(-dt*9);s.t=t;s.x+=(m[5]-s.x)*k;s.z+=(m[6]-s.z)*k;const v=dt?hypot(s.x-x,s.z-z)/dt:0;s.st+=v*dt*2.35;if(!s.g)return
 globalThis.KVpose(s.g,s.x,s.z,golv(s.x,s.z),PI/2-m[7],s.st,min(1,v*.66),0);hall(s.g,m[8],m[9]?(nu()-m[9])/1e3:null)}
function alltid(){koppla();if(M)return;let ny=null;for(const [id,q] of titta){if(nu()-q.t>5e3)titta.delete(id);else ny=q}if(ny){const u=(nu()-ny.k.t0)/1e3;ritaBoll(u<ny.k.bana.slut?lage(ny.k,max(0,u)):null)}else if(boll?.visible)ritaBoll(null)}
// spelar någon här just nu? Då väntar barnen med den korgen (barn.js)
const upptagen=()=>!!M||titta.size>0
export const BASKET=globalThis.KVBASKET={init(a){A=a;P=a.P
 MOT.sport('basket',{rubrik:'Basket',namn:'basket',plats:'basketplanen i Tegelviken',info:'Ni kastar fem gånger var, från fem platser. Lås först riktningen och sedan kraften. Flest poäng vinner.',botar:NAMN,borja,alltid,annanKropp,
  egenKropp(b){if(M&&!M.klar)hall(b,tur()===M.jag&&!M.k,M.k?.av===M.jag?(nu()-M.k.t0)/1e3:null,M.steg===2?1:0)},
  label:()=>abs(P.x-1046)<13.4&&abs(P.z-268.5)<8.2?'Spela basket':''})},upptagen,_test:{get M(){return M},bana,tryck,kasta,stallning}}
