// Olles båt (Oskar 0.194). Olle meckar med motorn vid Stensjöpärlans södra brygga. Frågar man honom tar han med en på en gratis tur runt
// Kvicksund. Han byter till badbyxor och hämtar Maja och Elin vid en brygga på Nyckelön. Under turen tänder han en cigg då och då, och ibland lämnar han rodret och dansar runt på däcket.
// Byggd som Götes fiskebåt (gote.js): allt räknas ut från t0 = när båten lämnar bryggan (KVM.now). Värden bestämmer t0 och skickar den i
// worldState (ot i world.js), den som är ombord skickar var på däcket hen står (ob). Ombord är P.gote = lok, så att spelets regler för Götes båt gäller här också.
// Båtens egna mått: f framåt, r åt höger (styrbord), y uppåt från vattenytan.
import {GRABBAR} from './grabbar.js'   // William 0.227
import * as T from './three.js'
import {slaIhop} from './gote.js'
const {PI,sin,cos,min,max,abs,hypot,atan2,floor,round,exp}=Math
const T1=70,STOPP=18,T2=T1+STOPP,TUR=322,VANTA=9,PLATSER=4                           // sekunder, och hur många som får plats
const VS=atan2(-2,26.44),KAJ=[74.76,-383.86,VS]           // båten vid bryggan: x, z och åt vilket håll den pekar
const BRYGGA=[74.57,-386.61]                              // där man står på bryggan
const DACK=.6,RODER=[.02,.66]
const STALLEN=[[-.8,-.6],[-.8,.6],[-1.45,-.62],[-1.45,.62]]
const BA=atan2(-5.59,16.69),BK=[-58.05,-938.98,BA-PI/2],DK=[-61.5,-937.83]   // tjejernas brygga (Nyckelön, en riktig brygga från kartan): båten längs soldäcket, och däckets mitt
// farleden, kollad mot land, grund, broar och bryggor
const BANA1=[[95,-387],[113,-425],[115,-480],[115,-560],[114,-640],[98,-700],[92,-770],[70,-835],[20,-880],[-25,-900],[-50,-915]]
const BANA2=[[-60,-958],[-48,-984],[-5,-1000],[55,-990],[110,-950],[142,-870],[165,-790],[188,-720],[190,-640],[190,-560],[182,-505],[150,-455],[105,-400],[70,-352],[35,-329],[5,-314.5],[-31.5,-299],[-69,-285],[-120,-291],[-190,-305],[-250,-330],[-330,-362],[-410,-390],[-480,-432],[-560,-444],[-650,-442],[-730,-428],[-742,-385],[-690,-338],[-625,-300],[-560,-252],[-480,-241],[-400,-243],[-320,-262],[-250,-286],[-170,-290],[-69,-285],[-31.5,-299],[5,-314.5],[42,-331],[64,-346],[72,-362]]
const FART1=[[0,0],[5,3],[13,13],[50,14],[60,6],[70,0]]
const FART2=[[0,0],[5,4],[13,13],[24,14],[29,8],[48,8],[53,14],[94,14],[99,8],[117,8],[122,14],[166,14],[171,8],[191,8],[196,14],[214,13],[226,6],[234,0]]
const DANS=[[117,138],[187,207],[259,281]],TANDER=[4,80,142,212,286]   // när han dansar och när han tänder en ny cigg. Han röker jämt
const klam=(v,a,b)=>min(b,max(a,v)),mjuk=k=>{k=klam(k,0,1);return k*k*(3-2*k)},vinkel=v=>atan2(sin(v),cos(v))
const mellan=(l,t)=>{let i=1;while(i<l.length-1&&t>l[i][0])i++;const [a,v]=l[i-1],[b,w]=l[i];return v+(w-v)*klam((t-a)/(b-a),0,1)}
const inom=(l,t)=>l.find(([a,b])=>t>=a&&t<b)
let A=null,P=null,G=null,V=null,tab=null

function bana(p0,l,p1,fart,tid){   // en etapp: läget var tiondels sekund
 const c=new T.CatmullRomCurve3([p0,...l,p1].map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),N=2400;c.arcLengthDivisions=5000
 const p=c.getSpacedPoints(N),n=tid*10,s=[0],u=[];for(let i=1;i<=n;i++)s.push(s[i-1]+mellan(fart,(i-.5)/10))
 for(let i=0;i<=n;i++){const k=s[i]/s[n]*N,j=min(N-1,floor(k)),f=k-j;u.push({x:p[j].x+(p[j+1].x-p[j].x)*f,z:p[j].z+(p[j+1].z-p[j].z)*f,a:0,v:0,w:0,h:0})}
 for(let i=0;i<=n;i++){const a=u[max(0,i-4)],b=u[min(n,i+4)],d=hypot(b.x-a.x,b.z-a.z);u[i].a=d>.02?atan2(b.z-a.z,b.x-a.x):i<n/2?p0[2]:p1[2];u[i].v=d/((min(n,i+4)-max(0,i-4))/10)}
 for(let i=1;i<=n;i++)u[i].a=u[i-1].a+vinkel(u[i].a-u[i-1].a)
 for(let i=0;i<=n;i++){const a=max(0,i-6),b=min(n,i+6);u[i].w=(u[b].a-u[a].a)/((b-a)/10);u[i].h=u[i].a+klam(u[i].w,-1,1)*.22}
 for(let i=0;i<50;i++)u[i].h=p0[2]+vinkel(u[i].h-p0[2])*mjuk(i/50)
 for(let i=0;i<=80;i++){const q=u[n-80+i];q.h+=vinkel(p1[2]-q.h)*mjuk(i/76)}   // glider in längs bryggan
 return u}
let tab2=null
function banor(){tab=bana(KAJ,BANA1,BK,FART1,T1);tab2=bana(BK,BANA2,KAJ,FART2,TUR-T2)}
const SJ={}
const LAGE={x:0,z:0,a:0,v:0,w:0,y:0,rull:0,stamp:0}
function lage(t,L=LAGE,vag=true){   // var båten är t sekunder efter avgång
 if(t>0&&t<T1||t>T2&&t<TUR){const b=t<T1?tab:tab2,k=(t<T1?t:t-T2)*10,j=min(b.length-2,floor(k)),f=k-j,p=b[j],q=b[j+1];L.x=p.x+(q.x-p.x)*f;L.z=p.z+(q.z-p.z)*f;L.a=p.h+vinkel(q.h-p.h)*f;L.v=p.v+(q.v-p.v)*f;L.w=p.w+(q.w-p.w)*f}
 else{[L.x,L.z,L.a]=t>=T1&&t<=T2?BK:KAJ;L.v=L.w=0}
 const D=inom(DANS,t),d=D?min(1,(t-D[0])/2,(D[1]-t)/2):0;if(d)L.a+=.05*d*sin((t-D[0])*.9)   // ingen håller i ratten
 if(vag){const s=A.nu()/1000%1e5,k=min(1,L.v/12),ute=t>0&&t<TUR?1:.45
  L.y=ute*(.04*sin(s*1.25)+.025*sin(s*2.1+1))+k*(.05+.05*abs(sin(s*2.3)));L.rull=ute*.02*sin(s*.95)-klam(L.w*L.v/10,-1,1)*.11+d*.03*sin(t*5.5);L.stamp=ute*.012*sin(s*.8+2)+k*(.035+.02*sin(s*2.3))
  const S=globalThis.KVSJO;if(S?.pa){const q=S.flyt(L.x,L.z,L.a,9.6,3.2,SJ),u=S.gung();L.y=L.y*u+q.y;L.rull=L.rull*(k>.2?1:u)+q.rull;L.stamp=L.stamp*(k>.2?1:u)+q.stamp}}   // Oskar: följer vågorna (sjogang.js)
 return L}

// ---------------------------------------------------------------- vem bestämmer: värden har t0, de andra ber om det
let t0=0,gammal=true,kopplad=false,sistT=-1e6,klocka=null
const X=()=>globalThis.KVM?.x,jag=()=>X()?.me||'jag',vard=()=>!globalThis.KVM?.isGuest||gammal
const T_=()=>t0?(A.nu()-t0)/1000:-1e6,ute=t=>t>0&&t<TUR,med=()=>P?.gote===lok
const andra=()=>globalThis.KVM?.olleRiders||[],ombord=()=>andra().length+(med()?1:0)
// Olle växlar mellan båten och ICA (tall i life.js). skift: när hans runda börjar om. Efter en tur meckar han en hel stund till, så värden flyttar fram den.
let skift=0
const aktiv=t=>t>-VANTA-1&&t<TUR
const runda=()=>{const m=globalThis.KVlang;if(!m)return null;const t=(((A.nu()-skift)/1000)%m.cycle+m.cycle)%m.cycle;return {l:m.legs.find(l=>t<l.t1)||m.legs.at(-1),t,m}}
const vidBaten=()=>{const q=runda();return !q||!!q.l.home}
const borta=t=>!aktiv(t)&&(globalThis.KVOLLE==='borta'||!vidBaten())   // KVOLLE: Hampus uppdrag, då är han på ICA
function onskan(vad){const n=A.nu(),t=T_();if(ute(t)||!aktiv(t)&&!vidBaten())return;if(vad==='nu')t0=n+1000;else if(!t0||t>=TUR)t0=n+VANTA*1000;skift=t0+TUR*1000}
function be(vad){if(vard())onskan(vad);else X().send(X().host,'olle',vad)}
function puls(){
 if(!P)return
 const x=X(),t=T_();if(!kopplad&&x?.on){kopplad=true;x.on(d=>{if(d.k==='olle'&&vard()&&d.to===x.me&&(d.text==='nu'||d.text==='vanta'))onskan(d.text)})}
 if(vard()&&t0&&(t>=TUR+14||t<0&&t>-1&&!ombord())){if(t<TUR)skift=A.nu();t0=0}
 if(med()&&!ute(t)&&ombord()>PLATSER&&[jag(),...andra().map(q=>q[0])].sort().indexOf(jag())>=PLATSER){av();A.notify('Båten är full, den tar fyra personer')}}
setInterval(puls,250)

// ---------------------------------------------------------------- på däcket
const FOLK=[{namn:'Maja',f:null,r:0},{namn:'Elin',f:null,r:0}]
const lok={f:0,r:0,ga:0,olle:true},OL={f:-2.75,r:0,y:0}
let batA=0
function ga(){
 A.stang()
 if(ute(T_()))return A.notify('Olle hann åka')
 if(ombord()>=PLATSER)return A.notify('Båten är full, den tar fyra personer')
 const s=STALLEN.find(([f,r])=>!andra().some(q=>hypot(q[1]-f,q[2]-r)<.6))||STALLEN[0]
 lok.f=s[0];lok.r=s[1];lok.ga=0;P.gote=lok;P.vx=P.vz=P.walkV=P.sideV=0;P.jumpY=P.jumpV=0;P.emote=null;batA=lage(T_(),{},false).a;P.a=batA;P.camA=0
 if(!t0||T_()>=TUR)be('vanta');sag(['Hoppa på! Hon startar. Nästan alltid.','Äntligen, jag behöver provköra ändå.','Kliv på! Rör inte den där sladden bara.'][Math.random()*3|0])}
function av(){
 if(!med())return
 if(ute(T_()))return A.notify('Prata med Olle om du vill hem')
 hem()}
function hem(){P.gote=null;A.stall(BRYGGA[0]+(Math.random()-.5)*2,BRYGGA[1]+(Math.random()-.5)*.6)}
const fri=(f,r)=>f>-3.1&&f<-.5&&abs(r)<.76
const hojd=(L,f,r)=>L.y+DACK+f*sin(L.stamp)-r*sin(L.rull)
function tur(dt){   // anropas från walkTick i stället för den vanliga gången
 klocka=A.nu();const L=lage(t0?(klocka-t0)/1000:-1e6);P.a+=vinkel(L.a-batA);batA=L.a
 const K=P.talk?{}:A.keys(),fram=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),sida=(K.KeyD?1:0)-(K.KeyA?1:0)
 P.a+=((K.ArrowRight?1:0)-(K.ArrowLeft?1:0))*dt*2.5;P.camA=vinkel(P.camA||0)
 let v=0;if(fram||sida){if(P.camA){const k=P.camA*(1-exp(-dt*7));P.a+=k;P.camA-=k}
  v=1.9;const w=P.a-L.a+atan2(sida,fram),df=cos(w)*v*dt,dr=sin(w)*v*dt;if(fri(lok.f+df,lok.r))lok.f+=df;if(fri(lok.f,lok.r+dr))lok.r+=dr}
 for(const q of [OL,...FOLK]){if(q.f==null)continue;const f=lok.f-q.f,r=lok.r-q.r,d=hypot(f,r)||.01;if(d<.55){const k=(.55-d)/d;lok.f=klam(lok.f+f*k,-3.09,-.51);lok.r=klam(lok.r+r*k,-.75,.75)}}   // Olle knuffar sig fram när han dansar
 lok.ga=v?1:0;const c=cos(L.a),s=sin(L.a);P.x=L.x+c*lok.f-s*lok.r;P.z=L.z+s*lok.f+c*lok.r
 P.vx=cos(P.a)*v;P.vz=sin(P.a)*v;P.walkV=v;P.sideV=0;P.step=(P.step||0)+v*dt*4.03
 P.roadId=-1;P.strand=P.djupt=P.swim=P.under=false;P.jumpY=0;P.level=hojd(L,lok.f,lok.r)-A.mark(P.x,P.z)}
function label(bil){
 if(!P?.park||!G)return ''
 const t=T_()
 if(med())return ute(t)?bil?'':'Prata med Olle':bil?'Kliv av båten':t<0&&t>-1e5?'Åk nu!':'Prata med Olle'
 if(bil||P.gote||P.swim||P.dack||P.level>2||hypot(P.x-BRYGGA[0],P.z-BRYGGA[1])>4.2)return ''
 return ute(t)||borta(t)?'Var är Olle?':'Prata med Olle'}
const tid=s=>{s=max(0,Math.ceil(s));return floor(s/60)+':'+String(s%60).padStart(2,'0')}
function use(l){
 const t=T_()
 if(l==='Prata med Olle')prata()
 else if(l==='Var är Olle?')A.notify(ute(t)?'Olle är ute med båten · tillbaka om '+tid(TUR-t):vart())
 else if(l==='Åk nu!'){be('nu');sag('Då drar vi!')}
 else return false
 return true}
function vart(){
 const q=runda();if(globalThis.KVOLLE==='borta'||!q||q.l.home)return 'Olle är på ICA'
 const hem=q.m.legs.find(l=>l.home&&l.t0>=q.t)?.t0??q.m.cycle
 return (q.l.line===q.m.legs[1].line?q.l.back?'Olle är på väg hem från ICA':'Olle är på väg till ICA':'Olle är på ICA')+' · tillbaka om '+tid(hem-q.t)}
// det Olle muttrar för sig själv, vid båten och på promenaden
const MUTTER=['My peepe is getting small in here.','Dom jävlarna köper barnvagnar för våra pengar?','Elvira … var är du nu?','En dubbelnougat hade suttit fint.','Elvira hade gillat den här dagen.','Sista ciggen. Sen är det slut. På riktigt.']
const ELVIRA=['"Elvira. Min eviga kärlek. Vi träffades på en brygga här i Kvicksund. Hon skrattade åt min båt, och jag var fast."','"Elvira och jag låg och guppade här ute en hel natt en gång. Motorn hade dött. Bästa natten i mitt liv."','"Hon sa: Olle, det är jag eller cigaretterna. Jag gick ut och tog en cigg för att tänka på saken."','"Jag bjöd Elvira på en dubbelnougat på ICA. Hon tog hela. Då visste jag att det var kärlek."','"Säger någon Elvira så stannar hjärtat på mig. Motorn också, men det är nog tändstiften."','"Kommer Elvira tillbaka en dag så ligger båten klar. Därför meckar jag."']
let el=0
const elvira=()=>A.val('Olle',ELVIRA[el++%ELVIRA.length],[{t:'Berätta mer',h:'❤️',go:elvira},{t:'Tillbaka',h:'',go:prata}])
const SNACK=['"Motorn låter konstigt. Fast det har den alltid gjort."','"Jag bytte tändstift igår. Eller om det var förra året."','"Det blev två skruvar över. Hon går bra ändå."','"Kvicksund från sjön, det slår det mesta."','"Håller du i rodret om jag … nä, skoja. Hon kör själv."']
let nr=0
function prata(){
 const t=T_(),hejda={t:'Tillbaka',h:'',go:prata}
 if(med()&&ute(t))return A.val('Olle',SNACK[nr++%SNACK.length],[{t:'Berätta om Elvira',h:'❤️',go:elvira},{t:'Hur länge är vi ute?',h:'⏱',go:()=>A.val('Olle','"'+tid(TUR-T_())+' till, sen är vi hemma."',[hejda])},{t:'Släpp av mig hemma',h:'⚓',go:()=>{A.stang();if(med()){hem();A.notify('Olle släppte av dig vid bryggan')}}}])
 A.val('Olle','"Tjena! Jag håller på och meckar med båten. Vill du följa med på en sväng?"',[{t:med()?'Kör en tur till':'Ta med mig på en tur',h:'🚤',go:()=>{if(!med())return ga();A.stang();be('vanta')}},{t:'Berätta om Elvira',h:'❤️',go:elvira},{t:'Vad är det för fel på den?',h:'🔧',go:()=>A.val('Olle',SNACK[nr++%3],[hejda])}])}

// ---------------------------------------------------------------- vad Olle säger (samma hos alla)
const REPLIKER=[[.5,'Badbyxorna på! Håll i er.'],[9,'Nu trycker vi på lite.'],[4.2,'Först en cigg.'],[20,'Dom jävlarna köper barnvagnar för våra pengar?'],[33,'Vi ska hämta två kompisar också.'],[56,'Där är bryggan! Maja och Elin, vi kommer!'],[T1+.8,'Hoppa ombord!'],[T2+.5,'Alla med? Då kör vi.'],[98,'Har jag berättat om Elvira? Min eviga kärlek.'],[103,'Vi träffades på en brygga här. Hon skrattade åt min båt.'],[109,'Jag väntar fortfarande på henne.'],[117.3,'Den här låten! Hon kör själv en stund.'],[127,'Kom igen, dansa!'],[139,'Var var vi? Jo, rodret.'],[142.5,'En till cigg, sen slutar jag.'],[156,'My peepe is getting small in here.'],[187.3,'Släpper rodret! Ingen fara!'],[198,'Styrbord, babord, styrbord, babord!'],[208,'Oj, där var det nära.'],[212.5,'Var la jag tändaren? Där.'],[222,'Elvira sa alltid att jag röker för mycket.'],[227,'Hon hade rätt. Men ändå.'],[259.3,'Sista dansen! Eller näst sista.'],[271,'Titta, inga händer!'],[286.5,'Den här är den sista. På riktigt.'],[312,'Lugnt och fint in till bryggan …'],[TUR+.4,'Hemma! Nu måste jag mecka lite till.']]
const SVAR=[[60,0,'Där är han! Hej Olle!'],[T1+3,1,'Äntligen, vi har väntat hela dagen!'],[T2+5,0,'Vilken fin båt! Går den verkligen?'],[121,1,'Woho! Höj!'],[131,0,'Vem är det som kör egentligen?'],[165,1,'Vad fint det är på sjön.'],[191,0,'Olle, rodret!'],[236,1,'Snart dags för ett dopp.'],[263,1,'En dans till!'],[TUR+1.5,0,'Tack för turen, Olle!'],[TUR+4.5,1,'Vi ses imorgon!']]
const mun={g:null,prat:.62}
function sag(t){if(V?.gub)globalThis.KVspeak?.(mun,t,3400)}

// ---------------------------------------------------------------- bygget
// Båten efter Oskars två bilder: mörkblått skrov med röd linje och vit botten, hög vit överdel, böjd vindruta med vit båge, vita säten och teak.
// Tvärsnitt från aktern till fören: [f, halva bredden, blå kantens höjd, däckets höjd, halva bredden vid vattnet, kölens djup]
const SEK=[[-4.7,1.36,.86,1.16,1.2,-.22],[-3.95,1.46,.87,1.18,1.29,-.3],[-2.4,1.54,.9,1.2,1.34,-.36],[-.8,1.55,.94,1.24,1.32,-.38],[.6,1.5,.99,1.3,1.22,-.38],[1.5,1.4,1.03,1.35,1.06,-.36],[2.4,1.2,1.08,1.4,.82,-.32],[3.2,.98,1.13,1.45,.55,-.26],[3.9,.73,1.17,1.48,.31,-.2],[4.35,.49,1.2,1.5,.14,-.14],[4.62,.27,1.21,1.5,.05,-.1],[4.76,.05,1.22,1.5,.01,-.06]]
const VIT=0xf5f4ef,MARIN=0x1a2456,ROD=0xb8202c,GRA=0x8b9096,TEAK=0xb07a48,KRAM=0xe9e6dc,KROM=0xc9d0d5,SVART=0x1d2024
function olleskrov(){
 const pos=[],col=[],C=new T.Color(),tri=(c,...p)=>{C.set(c);for(const q of p){pos.push(...q);col.push(C.r,C.g,C.b)}},Q=(c,a,b,d,e)=>tri(c,a,b,d,a,d,e)
 const lada=(c,f,y,r,l,h,w,lut=0)=>{const p=(i,j,k)=>[f+i*l/2+lut*j*h/2,y+j*h/2,r+k*w/2];for(const q of [-1,1]){Q(c,p(q,-1,-1),p(q,1,-1),p(q,1,1),p(q,-1,1));Q(c,p(-1,q,-1),p(1,q,-1),p(1,q,1),p(-1,q,1));Q(c,p(-1,-1,q),p(1,-1,q),p(1,1,q),p(-1,1,q))}}
 const v=new T.Vector3(),u=new T.Vector3(),n=new T.Vector3(),ror=(c,w,...p)=>{for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();u.set(0,1,0);if(abs(v.y)>.9)u.set(1,0,0);n.crossVectors(v,u).normalize();u.crossVectors(n,v);const R=e=>[0,1,2,3,4,5].map(k=>{const x=cos(k*PI/3)*w,y=sin(k*PI/3)*w;return [e[0]+n.x*x+u.x*y,e[1]+n.y*x+u.y*y,e[2]+n.z*x+u.z*y]}),A1=R(a),B1=R(b);for(let k=0;k<6;k++)Q(c,A1[k],A1[(k+1)%6],B1[(k+1)%6],B1[k])}}
 // skrovsidorna: linjerna följer hela båten
 const rand=([f,b,y,d,w,k],q)=>{const br=h=>w+(b-w)*mjuk(h/y)**.8,L=h=>[f,h,br(h)*q],over=b-.05-.05*(b>.3);const bak=1.15*mjuk((f-1.6)/3.1)   // stäven lutar framåt
  return [[f,k,0],[f,.06,w*q],L(.25),L(.285),L(.325),L(.375),L(y-.05),[f,y-.02,(b+.035)*q],[f,y+.045,(b+.03)*q],[f,y+.06,max(0,b-.03)*q],[f,(y+d)/2+.03,max(0,b-.07)*q],[f,d-.02,max(0,over-.05)*q],[f,d,max(0,over-.1)*q]].map(([a,h,c])=>[a-bak*max(0,1-h/y),h,c])}
 const FARG=[VIT,VIT,MARIN,VIT,ROD,MARIN,GRA,GRA,GRA,VIT,VIT,VIT]
 for(const q of [-1,1])for(let i=1;i<SEK.length;i++){const a=rand(SEK[i-1],q),b=rand(SEK[i],q);for(let j=0;j<12;j++)Q(FARG[j],a[j],b[j],b[j+1],a[j+1])}
 {const a=rand(SEK[0],1),b=rand(SEK[0],-1);for(let j=0;j<12;j++)Q(FARG[j],a[j],a[j+1],b[j+1],b[j])}
 // däcket: akterdäck, sittbrunnens kanter och fördäcket som välver sig lite
 const kant=(e,q)=>rand(e,q)[12],ID=e=>max(0,e[1]-.34),golv=(e,q)=>[e[0],DACK,(ID(e)-.03)*q],inre=(e,q)=>[e[0],e[3]-.01,ID(e)*q],mitt=e=>[e[0],e[3]+.1*min(1,e[1]),0]
 for(const q of [-1,1]){Q(VIT,kant(SEK[0],q),kant(SEK[1],q),[SEK[1][0],SEK[1][3]+.03,0],[SEK[0][0],SEK[0][3]+.03,0])
  for(let i=2;i<6;i++){const a=SEK[i-1],b=SEK[i];Q(VIT,kant(a,q),kant(b,q),inre(b,q),inre(a,q));Q(KRAM,inre(a,q),inre(b,q),golv(b,q),golv(a,q));Q(TEAK,golv(a,q),golv(b,q),[b[0],DACK,0],[a[0],DACK,0])}
  for(let i=6;i<SEK.length;i++){const a=SEK[i-1],b=SEK[i];Q(VIT,kant(a,q),kant(b,q),mitt(b),mitt(a))}
  Q(VIT,kant(SEK[5],q),mitt(SEK[5]),[1.5,DACK,0],[1.5,DACK,ID(SEK[5])*q]);Q(VIT,[-3.95,DACK,0],[-3.95,1.2,0],inre(SEK[1],q),golv(SEK[1],q))}
 tri(VIT,kant(SEK[0],1),kant(SEK[0],-1),[-4.7,SEK[0][3]+.03,0])
 for(let k=-5;k<=5;k++)lada(0x6e4a2b,-1.65,DACK+.004,k*.19,4.5,.006,.014)
 // badplattformen i teak, flaggstångens fäste och luftgallren
 lada(VIT,-5.02,.3,0,.66,.09,2.3);lada(TEAK,-5.02,.355,0,.6,.03,2.2);for(let k=-5;k<=5;k++)lada(0x6e4a2b,-5.02,.372,k*.2,.6,.006,.02)
 for(const q of [-1,1])for(const f of [-3.75,-2.95]){lada(KROM,f,.72,q*1.475,.52,.17,.05);for(const g of [-.12,.12])for(const h of [-.035,.035])lada(SVART,f+g,.72+h,q*1.5,.18,.03,.012)}
 // soffan i aktern, sidosofforna, stolarna fram och instrumentbrädan
 lada(KRAM,-3.55,DACK+.2,0,.62,.4,2.05);lada(VIT,-3.55,DACK+.42,0,.6,.06,1.95);lada(VIT,-3.9,DACK+.62,0,.14,.42,2.05,-.12)
 for(const q of [-1,1]){lada(KRAM,-2.3,DACK+.19,q*1.0,1.5,.38,.34);lada(VIT,-2.3,DACK+.4,q*1.0,1.46,.06,.36)
  lada(KRAM,.05,DACK+.17,q*.64,.42,.34,.44);lada(VIT,.05,DACK+.39,q*.64,.54,.11,.6);lada(VIT,-.24,DACK+.72,q*.64,.13,.62,.58,-.16);lada(KRAM,-.27,DACK+1.02,q*.64,.12,.1,.42)}
 lada(VIT,1.25,DACK+.45,.66,.5,.8,1.0);lada(KRAM,1.25,DACK+.45,-.72,.5,.8,.86);lada(SVART,.985,DACK+.76,.66,.03,.17,.78);for(const k of [-.24,0,.24])lada(0xe8edf0,.965,DACK+.77,.66+k,.012,.09,.1)
 {const o=[.72,DACK+.72,.66],p=k=>[o[0]-.09*sin(k*PI/5),o[1]+.18*sin(k*PI/5),o[2]+.19*cos(k*PI/5)];for(let k=0;k<10;k++)ror(SVART,.018,p(k),p(k+1));ror(SVART,.022,[1,DACK+.66,.66],o);for(const k of [0,5,7.5])ror(KROM,.012,o,p(k))}
 // vindrutans ram och den vita bågen som sveper bakåt till akterdäcket
 for(const q of [-1,1]){ror(VIT,.04,[1.62,1.52,0],[1.45,1.46,q*.62],[1.0,1.37,q*1.12],[-.1,1.3,q*1.33],[-1.3,1.25,q*1.37]);ror(VIT,.05,[.82,2.08,0],[.7,2.06,q*.56],[.32,2.0,q*1.0],[-.5,1.9,q*1.2],[-1.5,1.7,q*1.3],[-2.6,1.4,q*1.33],[-3.3,1.2,q*1.3])
  ror(VIT,.032,[1.45,1.46,q*.62],[.7,2.06,q*.56]);ror(VIT,.032,[1.0,1.37,q*1.12],[.32,2.0,q*1.0])
  // räckena på fördäcket och pollarna
  ror(KROM,.02,[1.9,1.42,q*1.05],[2.2,1.66,q*1.08],[3.2,1.72,q*.78],[4.1,1.75,q*.42],[4.5,1.72,q*.12],[4.52,1.72,0]);for(const [f,w,h] of [[2.6,.98,1.43],[3.4,.71,1.47],[4.1,.42,1.5]])ror(KROM,.016,[f,h,q*w],[f,1.72,q*w]);ror(VIT,.022,[2.1,1.5,q*.62],[2.3,1.6,q*.6],[3.4,1.62,q*.34],[3.6,1.56,q*.3])
  lada(KROM,-4.4,1.22,q*1.1,.2,.07,.06);lada(SVART,3.9,1.53,q*.4,.18,.06,.06)}
 lada(VIT,2.75,1.51,0,.66,.05,.72);lada(0x27303c,2.75,1.54,0,.54,.03,.6)
 ror(VIT,.018,[4.35,1.5,0],[4.2,2.15,0]);tri(ROD,[4.2,2.13,0],[4.29,1.8,0],[3.8,1.94,.03]);tri(VIT,[4.25,2.0,.006],[4.27,1.9,.006],[4.0,1.95,.02]);ror(TEAK,.022,[-4.6,1.15,.55],[-5.15,2.15,.55])
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function olleglas(){
 const p=[],Q=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);for(const q of [-1,1]){Q([1.62,1.52,0],[1.45,1.46,q*.62],[.7,2.06,q*.56],[.82,2.08,0]);Q([1.45,1.46,q*.62],[1.0,1.37,q*1.12],[.32,2.0,q*1.0],[.7,2.06,q*.56]);Q([1.0,1.37,q*1.12],[-.1,1.3,q*1.33],[-.5,1.9,q*1.2],[.32,2.0,q*1.0]);Q([-.1,1.3,q*1.33],[-1.3,1.25,q*1.37],[-1.5,1.7,q*1.3],[-.5,1.9,q*1.2])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
function bygg(scene){
 G=new T.Group();G.rotation.order='YXZ';scene.add(G);V={scene}
 const lam=(c,o)=>new T.MeshLambertMaterial({color:c,...o}),l=(p,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==='number'?lam(c):c);m.position.set(x,y,z);p.add(m);return m}
 const skrov=new T.Mesh(olleskrov(),new T.MeshPhongMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,shininess:30,specular:0x333333}));skrov.castShadow=skrov.receiveShadow=true;G.add(skrov)
 {const m=new T.Mesh(olleglas(),new T.MeshLambertMaterial({color:0xa9ccd8,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide}));m.renderOrder=2;G.add(m)}
 const duk=(t,W,H,f,bg)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.beginPath();g.roundRect(2,2,W-4,H-4,18);g.fill()}g.fillStyle=f;g.font='italic bold '+round(H*.68)+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,W/2,H*.54,W-16);const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;return q}
 const skylt=(t,w,h,f,y,r,ry,farg)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),lam(0xffffff,{map:duk(t,512,round(512*h/w),farg),transparent:true}));m.position.set(f,y,r);m.rotation.y=ry;G.add(m)}
 skylt('OLLE',1.1,.28,-4.715,.68,0,-PI/2,'#f5f4ef');for(const q of [-1,1])skylt('22 SPECTRA',1.25,.17,-3.3,.5,q*1.5,q>0?0:PI,'#f5f4ef')
 {const c=document.createElement('canvas');c.width=160;c.height=100;const g=c.getContext('2d');g.fillStyle='#1c4f9c';g.fillRect(0,0,160,100);g.fillStyle='#ffce1f';g.fillRect(50,0,20,100);g.fillRect(0,40,160,20);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  const gf=new T.PlaneGeometry(1.0,.62,8,1);gf.translate(-.5,0,0);V.flagga=new T.Mesh(gf,lam(0xffffff,{map:t,side:T.DoubleSide}));V.flagga.position.set(-5.02,1.85,.55);G.add(V.flagga);V.fl=gf.attributes.position.array.slice()}
 // motorluckan i durken: uppfälld när han meckar
 V.oppen=new T.Group();G.add(V.oppen);l(V.oppen,0x17191c,-1.8,DACK+.012,0,.95,.02,.84);l(V.oppen,0x8d9499,-1.8,DACK+.09,0,.62,.16,.4);l(V.oppen,0xb0322b,-1.72,DACK+.2,0,.34,.08,.26);l(V.oppen,0x2a2d31,-2.02,DACK+.2,.12,.16,.1,.16);l(V.oppen,0xd8b04a,-1.5,DACK+.17,-.16,.1,.08,.1)
 V.lucka=new T.Group();V.lucka.position.set(-1.33,DACK+.02,0);G.add(V.lucka);l(V.lucka,0xa77a4e,-.475,.012,0,.95,.03,.84);l(V.lucka,0x6d5038,-.86,.032,0,.05,.012,.22)
 // verktygslådan, trasan och en burk på däcket
 V.verktyg=new T.Group();G.add(V.verktyg);l(V.verktyg,0xc8372d,-2.0,DACK+.1,-.68,.44,.2,.22);l(V.verktyg,0x23262a,-2.0,DACK+.24,-.68,.3,.03,.03);l(V.verktyg,0xaab3b9,-1.55,DACK+.02,.6,.3,.025,.05);l(V.verktyg,0xaab3b9,-1.62,DACK+.02,.7,.22,.025,.04);l(V.verktyg,0xd6cfc0,-2.35,DACK+.02,.62,.26,.03,.2);l(V.verktyg,0x2f6fd0,-1.35,DACK+.07,.7,.07,.13,.07)
 // tamparna till bryggan
 V.tamp=new T.Group();G.add(V.tamp);for(const f of [-3.6,3.1]){const m=l(V.tamp,0xe8e4d8,f,.96,-1.95,.035,.035,1.35);m.rotation.x=-.42}
 const rok=lam(0xd4d8da,{transparent:true,opacity:.4,depthWrite:false}),kula=new T.IcosahedronGeometry(.05,0);V.rok=Array.from({length:7},(_,i)=>{const m=new T.Mesh(kula,rok.clone());m.visible=false;scene.add(m);return {m,t:i/7,x:0,y:0,z:0,pa:false}})
 {const N=V.N=26,g=new T.BufferGeometry(),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*9),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(N*12),4));for(let i=1;i<N;i++)for(let j=0;j<2;j++){const a=i*3+j,b=a-3;ix.push(b,b+1,a,b+1,a+1,a)}g.setIndex(ix)
  V.svall=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));V.svall.frustumCulled=false;V.svall.renderOrder=1;V.svall.visible=false;scene.add(V.svall)}
 V.namn=new T.Sprite(new T.SpriteMaterial({map:duk('Olle',160,72,'#ffffff','#0d1b26cc'),depthTest:false,depthWrite:false,transparent:true}));V.namn.scale.set(.62,.28,1);V.namn.renderOrder=9;V.namn.raycast=()=>{};G.add(V.namn)}
const lada=(p,c,x,y,z,w,h,d,lys)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),lys?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m}
const HUD=['#e6b184','#f3cfae','#c6845a']
// spelets vanliga gubbe i badkläder: badbyxor till knäna, eller bikini
const rott=f=>{f.hairBase?.material.color.set(0xe8661c);lada(f.head,0xe8661c,0,-.005,-.145,.25,.15,.06)}   // samma hår som när han går till ICA (life.js)
function badare(kropp,har,farg,bikini){
 const f=globalThis.KVrider(),hud=HUD[+kropp.split('.')[3]];f.dress([hud,farg,hud,null,null,har,kropp]);f.g.visible=true
 for(const [hip,kn] of f.legs)for(const o of bikini?[...hip.children,...kn.children]:kn.children)if(o.isMesh)o.material.color.set(hud)
 if(bikini)for(const [hip] of f.legs)lada(hip,farg,0,-.045,-.006,.176,.12,.215)
 if(bikini&&f.torso){   // överdelen är två varv av kroppens egen form, en aning utanför
  const p=f.torso.attributes.position.array,n=20*6*3,g=new T.BufferGeometry(),q=new Float32Array(p.slice(n*4,n*6));for(let i=0;i<q.length;i+=3){q[i]*=1.035;q[i+2]*=1.05}
  g.setAttribute('position',new T.BufferAttribute(q,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:farg}));m.scale.y=f.langd;f.g.add(m)
  for(const k of [-1,1])for(const z of [-.125,.135])lada(f.g,farg,k*.09,1.355*f.langd,z,.03,.1*f.langd,.02)}
 if(!bikini)rott(f);slaIhop(f)
 globalThis.KVmanna(f,{st:[hud,farg,hud,null,null,har,kropp],har:bikini?null:0xe8661c,full:true,farg:{bar:1,axel:hud,arm:hud,underarm:hud,mage:hud,vad:hud,fall:farg,brost:bikini?farg:hud,lar:bikini?hud:farg}});return f}   // Oskar 0.279
function gubben(){
 if(V.gub||!globalThis.KVrider)return
 const f=V.gub=globalThis.KVrider();f.dress(GRABBAR.Olle);rott(f);slaIhop(f);globalThis.KVmanna(f,{st:GRABBAR.Olle,har:0xe8661c,full:true});G.add(f.g)
 V.cGub=new T.Group();V.cGub.position.set(.04,-.09,.22);f.head.add(V.cGub);lada(V.cGub,0xf4f1e8,0,0,0,.02,.02,.09);lada(V.cGub,0xc98a4a,0,0,-.055,.021,.021,.035);lada(V.cGub,0xff6a1e,0,0,.05,.022,.022,.015,true)
 V.nyckel=lada(f.arms.find(a=>a[1]<0)[2],0xaab3b9,0,-.39,.12,.035,.03,.3)
 const b=V.bad=badare('200.88.1.1.0','0.8','#1f7fb8',false),hand=b.arms.find(a=>a[1]<0)[2],van=b.arms.find(a=>a[1]>0)[2];G.add(b.g)
 const cigg=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);lada(g,0xf4f1e8,0,0,0,.02,.02,.09);lada(g,0xc98a4a,0,0,-.055,.021,.021,.035);lada(g,0xff6a1e,0,0,.05,.022,.022,.015,true);return g}
 V.cMun=cigg(b.head,.04,-.09,.22);V.cHand=cigg(hand,0,-.38,.07);V.eld=lada(van,0xffc23a,0,-.44,.1,.03,.07,.03,true)}
// Maja och Elin: väntar på bryggan, åker med, dansar och går av hemma vid Stensjöpärlan
function tjejerna(t,L){
 const pa=t>=T1+5.5&&t<TUR+1.2,hemma=t>=TUR&&t<TUR+14,[x0,z0]=pa||hemma?[L.x,L.z]:DK,nara=hypot(P.x-x0,P.z-z0)<170
 if(nara&&!V.tjejer&&globalThis.KVrider){
  V.tjejer=[badare('172.66.1.0.0.1.3.1.0','5.2.1','#e8413c',true),badare('168.62.1.1.0.1.0.1.1','2.1','#f0b429',true)]
  for(const [k,c] of [[-1,0xe8413c],[1,0x2f6fd0]]){const m=lada(V.scene,c,DK[0]+cos(BA+PI/2)*k*.85-cos(BA)*.3,.655,DK[1]+sin(BA+PI/2)*k*.85-sin(BA)*.3,1.7,.03,.75);m.rotation.y=-BA}}   // badlakanen
 if(!V.tjejer)return
 const s=A.nu()/1000%1e4,D=inom(DANS,t),c=cos(L.a),q=sin(L.a),varld=(f,r)=>[L.x+c*f-q*r,L.z+q*f+c*r]
 V.tjejer.forEach((w,i)=>{
  const F=FOLK[i],k=i?1:-1;F.f=null;w.g.visible=nara;if(!nara)return
  w.g.rotation.set(0,0,0,'XYZ');for(const [h,b,e] of w.legs){h.rotation.set(0,0,0);b.rotation.set(0,0,0)}for(const [a,e,l] of w.arms){a.rotation.set(-.08,0,e*.1);l.rotation.set(-.2,0,0)}w.head.rotation.set(0,0,0)
  const ga=ph=>{for(const [h,b,e] of w.legs){h.rotation.x=e*.42*sin(ph);b.rotation.x=.12+.5*max(0,e*cos(ph))}for(const [a,e] of w.arms)a.rotation.x=-e*.35*sin(ph)}
  const D0=[DK[0]+cos(BA+PI/2)*k*.85,DK[1]+sin(BA+PI/2)*k*.85],[bx,bz]=varld(-2.2,k*.98),S=[-2.2,k*.98]   // platsen på bryggan och på båtens sidobänk
  let x,z,y=.635,yaw
  if(t>=T1+2+i*1.1&&t<T1+STOPP||pa||hemma){
   const kliv=klam((t-T1-2-i*1.1)/3.4,0,1)
   if(kliv<1){   // går från bryggan till bänken
    x=D0[0]+(bx-D0[0])*kliv;z=D0[1]+(bz-D0[1])*kliv;y=.635+(L.y+DACK-.635)*kliv+.55*sin(PI*kliv)**2;yaw=atan2(bx-D0[0],bz-D0[1]);ga(t*9)}
   else if(t<TUR+1+i*1.1){   // ombord: sitter på bänken, dansar när Olle dansar
    let f=S[0],r=S[1],b=0;if(D)b=mjuk((t-D[0]-1-i*.4)/1.2)*mjuk((D[1]-t-.4)/1.2)
    f+=(-3-f)*b;r+=(k*.6-r)*b;[x,z]=varld(f,r);y=hojd(L,f,r)
    if(b>.5){F.f=f;F.r=r;yaw=PI/2-L.a+k*.5*sin(s*.7+i);w.g.rotation.y=yaw;y+=w.emote([1,9,1,1][floor((t-D[0])/4.6+i)%4],t-D[0]+i*.3);w.g.position.set(x,y,z);return}
    yaw=PI/2-(L.a-k*PI/2);y-=.40*(1-b);for(const [h,n] of w.legs){h.rotation.x=-1.45*(1-b);n.rotation.x=1.4*(1-b)}for(const [a,e,l] of w.arms){a.rotation.x=-.5;l.rotation.x=-.5}w.head.rotation.y=.5*sin(s*.4+i*2)
    if(t<T2+7&&t>T2)for(const [a,e,l] of w.arms)if(e<0&&i===0){a.rotation.x=-2.7;a.rotation.z=.25*sin(s*9)}}
   else{   // hemma: går i land längs bryggan
    const m=(t-TUR-1-i*1.1)*1.7,[ax,az]=varld(S[0],S[1]),B=[BRYGGA[0]-2-i*.6,BRYGGA[1]-.15],l1=hypot(B[0]-ax,B[1]-az),E=[57,-385.35],l2=hypot(E[0]-B[0],E[1]-B[1]);ga(t*8)
    if(m<l1){const u=m/l1;x=ax+(B[0]-ax)*u;z=az+(B[1]-az)*u;y=.62+(L.y+DACK-.62)*(1-u)+.55*sin(PI*u)**2;yaw=atan2(B[0]-ax,B[1]-az)}
    else{const u=min(1,(m-l1)/l2);x=B[0]+(E[0]-B[0])*u;z=B[1]+(E[1]-B[1])*u;y=.62;yaw=atan2(E[0]-B[0],E[1]-B[1]);if(u>=1)w.g.visible=false}}}
  else{   // väntar på soldäcket
   const vink=t>T1-14&&t<T1+STOPP;[x,z]=D0;yaw=PI/2-BA
   if(!i&&!vink){w.g.rotation.set(-.12,yaw,0,'YXZ');for(const [h,b] of w.legs){h.rotation.x=-1.42;b.rotation.x=.12}for(const [a,e,l] of w.arms){a.rotation.set(.55,0,e*.22);l.rotation.x=-.05}w.head.rotation.set(-.1,.4*sin(s*.25),0);w.g.position.set(x,y-.79,z);return}   // sitter på badlakanet med benen utsträckta
   if(vink){yaw=atan2(L.x-x,L.z-z);w.g.rotation.y=yaw;w.emote(0,s+i);w.g.position.set(x,y,z);return}
   w.head.rotation.y=.6*sin(s*.3);for(const [a,e,l] of w.arms){a.rotation.z=e*.55;l.rotation.set(-.3,0,-e*1.5)}}   // händerna i sidan
  w.g.rotation.y=yaw;w.g.position.set(x,y,z)})
 if(t>sistT&&t-sistT<2)for(const [kl,i,text] of SVAR)if(sistT<kl&&t>=kl&&V.tjejer[i].g.visible&&hypot(P.x-V.tjejer[i].g.position.x,P.z-V.tjejer[i].g.position.z)<45)globalThis.KVspeak?.({g:V.tjejer[i].head,prat:.62},text,3000)}

// ---------------------------------------------------------------- vad Olle gör: meckar, kör, röker eller dansar
const W0=new T.Vector3()
let puff=0
function olle(t,L,dt,gar){
 if(!V.gub)return
 const kor=ute(t)||t>-2.5&&t<=0,f=kor?V.bad:V.gub,s=A.nu()/1000%1e4,D=kor&&inom(DANS,t),C=kor&&[(TANDER.filter(q=>q<=t).at(-1)??-9)],bort=borta(t);V.gub.g.visible=V.bad.g.visible=false;f.g.visible=V.namn.visible=!bort;mun.g=f.head
 const meck=!kor;V.oppen.visible=meck;V.verktyg.visible=meck;V.tamp.visible=t<=0||t>=TUR;V.lucka.rotation.z=meck?-1.75:0
 V.nyckel.visible=meck;V.cMun.visible=V.cHand.visible=V.eld.visible=false;V.cGub.visible=meck;if(bort){if(!gar)rokTick(dt,null);return}
 const arm=(k,x,z,e,ez=0)=>{for(const [a,q,el] of f.arms)if(q===k){a.position.z=0;a.rotation.set(x,0,z);el.rotation.set(e,0,ez)}},ben=(x,kn)=>{for(const [h,b,q] of f.legs){h.position.z=0;h.rotation.set(x,0,q*.07);b.rotation.x=kn}}
 let y=DACK+.012,yaw=PI/2,[pf,pr]=RODER
 if(meck){   // böjd över motorn: skruvar, och torkar pannan ibland
  const u=s%14,vila=u>10.5?mjuk((u-10.5)/.6)*mjuk((14-u)/.6):0,b=.92*(1-vila)+.04*vila,v=sin(s*5.2);pf=-2.72+.0*b;pr=.02
  f.g.rotation.set(b,yaw,0);f.g.rotation.order='YXZ';ben(-b-.12*(1-vila),.24*(1-vila));pf-=.78*sin(b)*.62
  arm(-1,-.75*(1-vila)-2.35*vila,.1*vila-.12+.16*v*(1-vila),-.25-.3*(1-vila)*abs(v)-1.5*vila);arm(1,-.65*(1-vila)-.1*vila,.12,-.35);f.head.rotation.set(.1*(1-vila)-.1*vila,vila*.5*sin(s*.9),.04*v*(1-vila))
  if(!med()&&!vila&&hypot(P.x-BRYGGA[0],P.z-BRYGGA[1])<5)f.head.rotation.y=-.7}
 else if(D){   // rodret får sköta sig självt
  const u=t-D[0],n=D[1]-D[0],k=mjuk(u/1.6)*mjuk((n-u)/1.6),w=u*.95,df=-1.95+.6*cos(w),dr=.52*sin(w);pf+=(df-pf)*k;pr+=(dr-pr)*k
  yaw=PI/2-(k<1?u<2?PI:0:w*1.6+sin(u*1.3)*.5);f.g.rotation.set(0,yaw,0);y+=f.emote(k<1?1:[1,9,1,9,1][floor(u/4.2)%5],u)}
 else{   // sitter vid ratten på styrbords sida
  f.g.rotation.set(0,yaw,-klam(L.w,-1,1)*.08);y-=.46;ben(-1.45,1.4);const v=klam(L.w,-1,1)*.35;arm(-1,-1.05-v,.1,-.45);arm(1,-1.05+v,-.1,-.45)
  f.head.rotation.set(.02,klam(L.w,-1,1)*-.4+.25*sin(s*.37),0)
  if(t>T1&&t<T1+8)arm(1,-2.6,.2+.25*sin(s*8),-.35)   // vinkar åt tjejerna
  if(C){const u=t-C[0];if(u<2.4){const k=mjuk(u/.5)*mjuk((2.4-u)/.5);arm(1,-1.05-.55*k,-.1-.28*k,-.45-1.35*k);f.head.rotation.set(.22*k,0,0);V.eld.visible=u>.7&&u<2;V.eld.scale.y=.8+.5*abs(sin(s*23))}   // tänder
   else{const q=(u-2.4)%6.5,k=q<2?mjuk(q/.6)*mjuk((2-q)/.6):0;arm(-1,-.85-.65*k,.08+.34*k,-.5-1.4*k)}}}
 f.g.position.set(pf,y,pr);OL.f=pf;OL.r=pr;V.namn.position.set(pf+(meck?.35:0),y+(meck?2.4:2.85),pr)
 if(C){const m=D||t-C[0]<2.4;V.cMun.visible=!!m;V.cHand.visible=!m}
 rokTick(dt,!kor?V.cGub:V.cMun.visible?V.cMun:V.cHand,cos(L.a)*L.v,sin(L.a)*L.v)}
// röken från ciggen: ligger kvar i luften bakom honom
function rokTick(dt,fran,vx=0,vz=0){
 for(const q of V.rok){q.t+=dt/1.5;if(q.t>1){q.t%=1;q.pa=!!fran;if(fran){fran.getWorldPosition(W0);q.x=W0.x;q.y=W0.y;q.z=W0.z}}
  q.m.visible=!!q.pa;if(q.pa){q.m.position.set(q.x+vx*1.1*q.t+q.t*.12,q.y+q.t*.55,q.z+vz*1.1*q.t);q.m.scale.setScalar(.6+q.t*3);q.m.material.opacity=.42*(1-q.t)}}}

// ---------------------------------------------------------------- ljudet och svallet
let mot=null
function motorn(t,L,d){
 const S=A.ljud();if(!S?.ac||!S.out)return
 const gar=t>-3&&t<TUR+1,vol=gar&&A.pa()&&d<150?(.05+.06*min(1,L.v/14))/(1+(d/13)**2):0
 if(!mot){if(!vol)return;const ac=S.ac,g=ac.createGain(),f=ac.createBiquadFilter(),a=ac.createOscillator(),b=ac.createOscillator(),q=ac.createGain();a.type='sawtooth';b.type='square';q.gain.value=.4;f.type='lowpass';g.gain.value=0;a.connect(f);b.connect(q).connect(f);f.connect(g).connect(S.out);a.start();b.start();mot={g,f,a,b}}
 const n=S.ac.currentTime,k=min(1,L.v/14),z=32+52*k+(k<.1?2*sin(t*9):0);mot.g.gain.setTargetAtTime(vol,n,.15);mot.a.frequency.setTargetAtTime(z,n,.1);mot.b.frequency.setTargetAtTime(z*.5,n,.1);mot.f.frequency.setTargetAtTime(230+600*k,n,.1)}
const SV={}
function svallet(t){
 const m=V.svall;m.visible=ute(t)&&!globalThis.KVSJO?.pa;if(!m.visible)return
 const p=m.geometry.attributes.position,c=m.geometry.attributes.color
 for(let i=0;i<V.N;i++){const tt=t-i*.18,L=lage(max(.01,tt),SV,false),q=cos(L.a),s=sin(L.a),b=1.1+i*.12,al=tt<0?0:.55*min(1,L.v/8)*(1-i/V.N)**1.3,x=L.x-q*4.9,z=L.z-s*4.9
  for(let j=0;j<3;j++){const w=(j-1)*b;p.setXYZ(i*3+j,x-s*w,.05,z+q*w);c.setXYZW(i*3+j,1,1,1,j===1?al:0)}}
 p.needsUpdate=c.needsUpdate=true}
let hud=null
function panel(t){
 const vis=med()&&!A.home();if(!hud){if(!vis)return;hud=document.createElement('div');hud.id='olletur';hud.style.cssText='position:fixed;left:50%;top:max(21vh,218px);transform:translateX(-50%);padding:7px 16px;border-radius:16px;background:#0a1c2ed9;color:#fff;font:600 15px Arial;white-space:nowrap;z-index:6;pointer-events:none';document.body.append(hud)}
 if(hud.hidden===vis)hud.hidden=!vis;if(!vis)return
 const h=ute(t)?'🚤 Tur med Olle · hemma om '+tid(TUR-t):t<0&&t>-1e5?'⚓ Olle åker om '+Math.ceil(-t)+' s · E åk nu · F kliv av':'⚓ Framme! · F kliv av'
 if(V.txt!==h)hud.textContent=V.txt=h}
let halsat=-1e6
function frame(dt){
 if(!G)return
 dt=min(dt,.1);const nu=med()&&klocka!=null?klocka:A.nu();klocka=null
 const t=t0?(nu-t0)/1000:-1e6,L=lage(t),d=hypot(P.x-L.x,P.z-L.z);panel(t);motorn(t,L,d);tjejerna(t,L);
 const ga=globalThis.KVlang,gar=!!ga?.on&&ga.body.g.visible&&ga.cigg.visible;if(gar)rokTick(dt,ga.cigg);G.visible=d<900
 if(!G.visible){V.svall.visible=false;if(!gar)for(const q of V.rok)q.m.visible=false;sistT=t;return}
 G.position.set(L.x,L.y,L.z);globalThis.KVSJO?.bat(L.x,L.z,L.a,9.6,3.2,L.v);G.rotation.set(L.rull,-L.a,L.stamp);G.updateMatrixWorld();svallet(t)
 if(d<55&&sistT>-1e5&&t>sistT&&t-sistT<2)for(const [k,s] of REPLIKER)if(sistT<k&&t>=k)sag(s)
 sistT=t;if(d>170){if(V.gub)V.gub.g.visible=V.bad.g.visible=false;V.namn.visible=false;if(!gar)for(const q of V.rok)q.m.visible=false;return}
 gubben();olle(t,L,dt,gar)
 {const p=V.flagga.geometry.attributes.position,s=nu/1000%1e4,k=.05+min(.09,L.v*.008);for(let i=0;i<p.count;i++){const x=V.fl[i*3];p.setZ(i,sin(x*7+s*(5+L.v*.7))*k*-x*1.6)}p.needsUpdate=true}
 if(!med()&&!ute(t)&&!borta(t)&&hypot(P.x-BRYGGA[0],P.z-BRYGGA[1])<9&&performance.now()-halsat>2e4){halsat=performance.now();sag(['Tjena! Kom och kolla på motorn.','Hallå! Ska du med på en sväng?','Var la jag tian? Jaså, i handen.',...MUTTER][Math.random()*(3+MUTTER.length)|0])}}

// ---------------------------------------------------------------- online: de andra på däcket
function annan(w,s){
 const g=s.ob;if(!g||!G||!s.f)return false
 const L=LAGE,c=cos(L.a),q=sin(L.a);w.obf=(w.obf??g[0])+(g[0]-(w.obf??g[0]))*.18;w.obr=(w.obr??g[1])+(g[1]-(w.obr??g[1]))*.18
 w.g.position.set(L.x+c*w.obf-q*w.obr,hojd(L,w.obf,w.obr),L.z+q*w.obf+c*w.obr);w.g.rotation.y=PI/2-(L.a+g[2])
 const ph=performance.now()/1000*7.6;for(const [h,kn,k] of w.legs){h.rotation.x=g[3]?k*.4*sin(ph):0;kn.rotation.x=g[3]?.15+.5*max(0,k*cos(ph)):0}
 return true}
// Isak: en båt till att ställa ut i en film (gooner.js). Samma skrov och glas, utan Olle och utan turen
export function filmbat(){
 const g=new T.Group(),m=new T.Mesh(olleskrov(),new T.MeshPhongMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,shininess:30,specular:0x333333})),r=new T.Mesh(olleglas(),new T.MeshLambertMaterial({color:0xa9ccd8,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;r.renderOrder=2;g.rotation.order='YXZ';g.add(m,r);return g}
export const OLLEB=globalThis.KVOLLEB={
 init(a){A=a;P=a.P;banor()},bygg,frame,tur,label,use,av,annan,med,BRYGGA,
 net:()=>med()?[round(lok.f*100)/100,round(lok.r*100)/100,round(vinkel(P.a-batA)*100)/100,lok.ga]:0,
 tvatta:v=>Array.isArray(v)&&v.length===4&&v.every(q=>Number.isFinite(+q))?[klam(+v[0],-3.3,.4),klam(+v[1],-1,1),klam(+v[2],-4,4),v[3]?1:0]:0,
 pack:()=>[round(t0),round(skift)],unpack(d){gammal=d===undefined;if(!gammal){const v=i=>{const q=+(Array.isArray(d)?d[i]:0);return Number.isFinite(q)&&q>0&&q<1e14?q:0};t0=v(0);skift=v(1)}},
 get skift(){return skift},get aktiv(){return !!A&&aktiv(T_())},MUTTER,
 get kor(){return med()&&ute(T_())},
 inne(x,z){if(!G)return false;const L=LAGE,dx=x-L.x,dz=z-L.z,f=dx*cos(L.a)+dz*sin(L.a),r=dz*cos(L.a)-dx*sin(L.a);return f>-5.4&&f<4.9&&abs(r)<1.75},
 _:{lage,satt:t=>{t0=A.nu()-t*1000},get t(){return T_()},get tab(){return tab},get G(){return G},get V(){return V},lok,OL,ga}}
