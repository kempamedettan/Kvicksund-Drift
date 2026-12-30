// Götes fiskebåt (Filip 0.176). Båten ligger vid den långa bryggan på Gösholmens sydöstra sida. Kliver någon ombord åker Göte efter en liten
// stund: 1 minut ut (han kör som han vill), 3 minuter fiske och 1 minut hem. Fyra får plats, och man går fritt på däcket.
// Turen kostar PRIS kronor. Här gäller samma fiskeregler som i andra båtar: öppet vatten (William 0.182, se FISKEREGLER.md).
//
// Allt räknas ut från en enda siffra: t0 = när båten lämnar bryggan (den gemensamma klockan, KVM.now). Värden bestämmer t0 och skickar den i
// worldState (gt i world.js), så att båten är på samma ställe hos alla. Den som är ombord skickar var på däcket hen står (gb).
// Båtens egna mått: f framåt, r åt höger (styrbord), y uppåt från vattenytan.
import * as T from './three.js'
const {PI,sin,cos,min,max,abs,hypot,atan2,floor,sqrt,exp}=Math
const UT=60,FISKA=180,HEM=60,TUR=UT+FISKA+HEM,VANTA=25   // sekunder
const PLATSER=4,DACK=.42,PRIS=50                              // PRIS: kronor per tur
const BRYGGA=[-987.72,-547.59]                            // mitten av trädäcket längst ut på bryggan
const KAJ=[-985.62,-544.90,142*PI/180]                    // båten vid bryggan: x, z och åt vilket håll den pekar
const STALLEN=[[-1.75,.72],[-1.75,-.72],[-2.75,.62],[0,-.72]]
const HINDER=[[-1.05,-.15,-.36,.36],[-3.4,-2.62,-1.3,-.5]]   // motorluckan och fisklådorna: f från, till, r från, till
const klam=(v,a,b)=>min(b,max(a,v)),mjuk=k=>{k=klam(k,0,1);return k*k*(3-2*k)},vinkel=v=>atan2(sin(v),cos(v))
let A=null,P=null,G=null,V=null

// ---------------------------------------------------------------- färden: två banor över vattnet, med tid för varje punkt
const UTBANA=[KAJ,[-997,-534],[-1003,-514],[-990,-490],[-1012,-462],[-972,-436],[-1008,-408],[-992,-380],'snurr',[-976,-352],[-945,-338],[-915,-322],[-885,-300],[-862,-280]]
const HEMBANA=['fram',[-832,-275],[-838,-318],[-880,-330],[-905,-368],[-880,-402],[-918,-425],'snurr2',[-945,-452],[-925,-482],[-950,-512],[-972,-530],KAJ]
const FART_UT=[[0,.2],[4,3],[9,10],[20,11],[25,9],[34,9],[39,13],[52,13],[57,4],[60,.3]],FART_HEM=[[0,.3],[5,8],[13,13],[24,12],[28,9],[37,9],[42,13],[51,11],[56,5],[60,.2]]
const mellan=(l,t)=>{for(let i=1;i<l.length;i++)if(t<=l[i][0]){const [a,b]=l[i-1],[c,d]=l[i];return b+(d-b)*(t-a)/(c-a)}return l.at(-1)[1]}
function bana(l,fart,tid,fran){
 const p=[];for(const q of l){
  if(q==='fram'){p.push([fran.x,fran.z],[fran.x+cos(fran.a)*9,fran.z+sin(fran.a)*9]);continue}
  if(typeof q==='string'){   // en hel piruett: rundar en punkt bredvid banan
   const [x,z]=p.at(-1),[u,v]=p.at(-2),a=atan2(z-v,x-u),s=q==='snurr'?1:-1,R=11,cx=x+cos(a)*6-sin(a)*s*R,cz=z+sin(a)*6+cos(a)*s*R
   for(let i=0;i<=9;i++){const w=a-s*PI/2+s*i*PI/4;p.push([cx+cos(w)*(R+i*.5),cz+sin(w)*(R+i*.5)])}continue}
  p.push([q[0],q[1]])}
 const c=new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal'),N=1400;c.arcLengthDivisions=3000;const pts=c.getSpacedPoints(N)
 const DT=.1,n=round(tid/DT),s=[0];for(let i=1;i<=n;i++)s.push(s[i-1]+mellan(fart,(i-.5)*DT))
 const u=[];for(let i=0;i<=n;i++){const k=s[i]/s[n]*N,j=min(N-1,floor(k)),f=k-j,a=pts[j],b=pts[j+1];u.push({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,a:0,v:0,w:0})}
 for(let i=0;i<=n;i++){const a=u[max(0,i-3)],b=u[min(n,i+3)];u[i].a=atan2(b.z-a.z,b.x-a.x);u[i].v=hypot(b.x-a.x,b.z-a.z)/((min(n,i+3)-max(0,i-3))*DT)}
 for(let i=1;i<=n;i++)u[i].a=u[i-1].a+vinkel(u[i].a-u[i-1].a)
 for(let i=0;i<=n;i++)u[i].w=(u[min(n,i+5)].a-u[max(0,i-5)].a)/((min(n,i+5)-max(0,i-5))*DT)
 for(let i=0;i<=n;i++)u[i].h=u[i].a+klam(u[i].w,-1.2,1.2)*.3   // aktern sladdar ut i svängarna
 u.langd=s[n]&&c.getLength();return u
}
const round=Math.round
let ut=null,hem=null,ankar=null
function banor(){
 ut=bana(UTBANA,FART_UT,UT);const e=ut.at(-1);ankar={x:e.x,z:e.z,a:e.h}
 for(let i=0;i<50;i++)ut[i].h=KAJ[2]+vinkel(ut[i].h-KAJ[2])*mjuk(i/50)
 hem=bana(HEMBANA,FART_HEM,HEM,ankar);const n=hem.length-1
 for(let i=0;i<40;i++)hem[i].h=ankar.a+vinkel(hem[i].h-ankar.a)*mjuk(i/40)
 for(let i=0;i<=45;i++){const q=hem[n-45+i];q.h+=vinkel(KAJ[2]-q.h)*mjuk(i/42)}   // lägger till med en handbromssväng
}
const SJ={}
const LAGE={x:0,z:0,a:0,v:0,w:0,y:0,rull:0,stamp:0}
function lage(t,L=LAGE,vag=true){   // var båten är t sekunder efter avgång
 const tab=t>0&&t<UT?ut:t>UT+FISKA&&t<TUR?hem:null
 if(tab){const k=(tab===ut?t:t-UT-FISKA)*10,j=min(tab.length-2,floor(k)),f=k-j,p=tab[j],q=tab[j+1];L.x=p.x+(q.x-p.x)*f;L.z=p.z+(q.z-p.z)*f;L.a=p.h+vinkel(q.h-p.h)*f;L.v=p.v+(q.v-p.v)*f;L.w=p.w+(q.w-p.w)*f}
 else if(t>=UT&&t<=UT+FISKA){const k=mjuk(min(t-UT,UT+FISKA-t)/12);L.x=ankar.x;L.z=ankar.z;L.a=ankar.a+k*.09*sin((t-UT)*.07);L.v=L.w=0}
 else{L.x=KAJ[0];L.z=KAJ[1];L.a=KAJ[2];L.v=L.w=0}
 if(vag){const s=A.nu()/1000%1e5,k=min(1,L.v/10),ute=t>0&&t<TUR?1:.45
  L.y=ute*(.045*sin(s*1.25)+.03*sin(s*2.1+1))+k*(.05+.10*abs(sin(s*2.3)));L.rull=ute*.028*sin(s*.95)-klam(L.w*L.v/10,-1,1)*.17;L.stamp=ute*.018*sin(s*.8+2)+k*(.055+.045*sin(s*2.3))
  const S=globalThis.KVSJO;if(S?.pa){const q=S.flyt(L.x,L.z,L.a,7.4,2.6,SJ),u=S.gung();L.y=L.y*u+q.y;L.rull=L.rull*(k>.2?1:u)+q.rull;L.stamp=L.stamp*(k>.2?1:u)+q.stamp}}   // Oskar: följer vågorna (sjogang.js)
 return L
}

// ---------------------------------------------------------------- vem bestämmer: värden har t0, de andra ber om det
let t0=0,gammal=true,kopplad=false,sistT=-1,klocka=null
const X=()=>globalThis.KVM?.x,jag=()=>X()?.me||'jag',vard=()=>!globalThis.KVM?.isGuest||gammal
const med=()=>P?.gote===lok   // Oskar 0.194: P.gote kan också vara Olles båt (ollebat.js)
const T_=()=>t0?(A.nu()-t0)/1000:-1e6,ute=t=>t>0&&t<TUR
const andra=()=>globalThis.KVM?.goteRiders||[],ombord=()=>andra().length+(med()?1:0)
function onskan(vad){const n=A.nu(),t=T_();if(ute(t))return;if(vad==='nu')t0=n+1200;else if(!t0||t>=TUR)t0=n+VANTA*1000}
function be(vad){if(vard())onskan(vad);else X().send(X().host,'gote',vad)}
function puls(){
 if(!P)return
 const x=X();if(!kopplad&&x?.on){kopplad=true;x.on(d=>{if(d.k==='gote'&&vard()&&d.to===x.me&&(d.text==='nu'||d.text==='vanta'))onskan(d.text)})}
 if(vard()&&t0){const t=T_();if(t>=TUR+1||t>-.6&&t<.6&&!ombord()&&t<0)t0=0}
 // turen är slut: nästa kostar igen. Står man kvar ombord när den åker betalar man, annars får man kliva av
 {const t=T_();if(betalt&&(!med()&&ute(t)||t>=TUR||nyss>0&&t<-1e5))betalt=false;nyss=t
  if(med()&&!betalt&&t>-2&&t<UT){if(t<0){if(!betala())av()}else if(A.kr()<PRIS)betalt=true;else betala()}}
 // blev fler än fyra ombord samtidigt får den som var sist kliva av
 if(med()&&!ute(T_())&&ombord()>PLATSER&&[jag(),...andra().map(q=>q[0])].sort().indexOf(jag())>=PLATSER){av();A.notify('Båten är full, den tar fyra personer')}
}
setInterval(puls,250)

// ---------------------------------------------------------------- på däcket
const lok={f:0,r:0,ga:0}
let batA=0
// man betalar när man kliver på. Kliver man av innan båten har åkt får man tillbaka pengarna
let betalt=false,nyss=-1e6
function betala(){
 if(betalt)return true
 if(A.kr()<PRIS){A.notify('Turen kostar '+PRIS+' kr, och du har '+A.kr()+' kr');sag('Femtio spänn, sen är du med.');return false}
 A.pengar(-PRIS);betalt=true;A.notify('Du betalade Göte '+PRIS+' kr för turen');return true}
function ga(){
 if(ombord()>=PLATSER)return A.notify('Båten är full, den tar fyra personer')
 const upptagna=andra(),s=STALLEN.find(([f,r])=>!upptagna.some(q=>hypot(q[1]-f,q[2]-r)<.6))||STALLEN[0]
 if(!betala())return
 lok.f=s[0];lok.r=s[1];lok.ga=0;P.gote=lok;P.vx=P.vz=P.walkV=P.sideV=0;P.jumpY=P.jumpV=0;batA=lage(T_(),{},false).a;P.a=batA+.35*(s[1]>0?-1:1);P.camA=0
 A.ljud2('duns');if(!t0||T_()>=TUR){be('vanta');sag(['Välkommen ombord! Vi drar strax.','Tjabba! Hitta en plats, kaffet är varmt.','Hopp i galoschen. Vi går om en liten stund.'][Math.random()*3|0])}
 else sag('Kliv på, kliv på! Det finns plats.')
}
function av(){
 if(!med())return
 if(ute(T_()))return A.notify('Vänta tills Göte lägger till vid bryggan')
 if(betalt&&T_()<0){A.pengar(PRIS);A.notify('Du fick tillbaka dina '+PRIS+' kr')}
 betalt=false;P.gote=null;V.lanat=false;A.stall(BRYGGA[0]+(Math.random()-.5),BRYGGA[1]+(Math.random()-.5));A.ljud2('duns')
}
const fri=(f,r)=>f>-3.2&&f<.32&&abs(r)<1.0-max(0,-2.6-f)*.3&&!HINDER.some(([a,b,c,d])=>f>a-.2&&f<b+.2&&r>c-.2&&r<d+.2)&&!(gote.sitter&&f>-1.45&&f<.1&&abs(r)<.5)
const gote={sitter:false}
const hojd=(L,f,r)=>L.y+DACK+f*sin(L.stamp)-r*sin(L.rull)
function tur(dt){   // anropas från walkTick i stället för den vanliga gången
 klocka=A.nu();const L=lage((t0?(klocka-t0)/1000:-1e6)),d=vinkel(L.a-batA);batA=L.a;P.a+=d
 const K=P.talk||P.vaska||A.fiskeLas()?{}:A.keys(),fram=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),sida=(K.KeyD?1:0)-(K.KeyA?1:0)
 P.a+=((K.ArrowRight?1:0)-(K.ArrowLeft?1:0))*dt*2.5;P.camA=vinkel(P.camA||0)
 let v=0;if(fram||sida){if(P.camA){const k=P.camA*(1-exp(-dt*7));P.a+=k;P.camA-=k}
  v=1.9;const l=hypot(fram,sida),w=P.a-L.a+atan2(sida,fram),df=cos(w)*v*dt,dr=sin(w)*v*dt;if(fri(lok.f+df,lok.r))lok.f+=df;if(fri(lok.f,lok.r+dr))lok.r+=dr}
 if(!fri(lok.f,lok.r)){const s=STALLEN.reduce((a,b)=>hypot(a[0]-lok.f,a[1]-lok.r)<hypot(b[0]-lok.f,b[1]-lok.r)?a:b);lok.f+=(s[0]-lok.f)*min(1,dt*4);lok.r+=(s[1]-lok.r)*min(1,dt*4)}
 lok.ga=v?1:0;const c=cos(L.a),s=sin(L.a);P.x=L.x+c*lok.f-s*lok.r;P.z=L.z+s*lok.f+c*lok.r
 P.vx=cos(P.a)*v;P.vz=sin(P.a)*v;P.walkV=v;P.sideV=0;P.step=(P.step||0)+v*dt*4.03
 P.roadId=-1;P.strand=P.djupt=P.swim=P.under=false;P.jumpY=0;P.level=hojd(L,lok.f,lok.r)-A.mark(P.x,P.z)
}
const nara=()=>hypot(lok.f-(gote.sitter?-.6:.95),lok.r)<(gote.sitter?1.7:2.1)
function label(bil){
 if(!P?.park||!G)return ''
 const t=T_()
 if(med()){
  if(ute(t))return bil?'':nara()?'Prata med Göte':''
  return bil?'Kliv av båten':t<0&&t>-1e5?'Kör nu!':'Åk ut och fiska · '+PRIS+' kr'}
 if(bil||hypot(P.x-BRYGGA[0],P.z-BRYGGA[1])>2.6||P.swim||P.level>2)return ''
 return ute(t)?'När kommer Göte?':'Åk med Göte · '+PRIS+' kr'
}
function use(l){
 if(l==='Åk med Göte · '+PRIS+' kr')ga()
 else if(l==='När kommer Göte?')A.notify('Göte är ute på sjön · tillbaka om '+tid(TUR-T_()))
 else if(l==='Kör nu!'||l==='Åk ut och fiska · '+PRIS+' kr'){if(!betala())return true;be('nu');sag(['Då kör vi! Håll i er.','Jajamensan. Håll i mössan!','Gasen i botten, kaffet i handen.'][Math.random()*3|0])}
 else if(l==='Prata med Göte')prata()
 else if(l==='Kliv av båten')av()
 else return false
 return true
}
const tid=s=>{s=max(0,Math.ceil(s));return floor(s/60)+':'+String(s%60).padStart(2,'0')}
const VISDOM=['"Stressa inte. Fisken har semester den också."','"Radar? Näe. Jag kör på känsla och en gnutta tur."','"Farsan sa alltid: kör rakt. Så jag svänger."','"Det är inte vingligt. Det är Mälaren som är sned."','"Kaffe, tystnad och en gädda. Mer behövs inte."','"Jag har aldrig kört på grund. Inte samma två gånger i alla fall."']
let vis=0
function prata(){
 const spo=A.harSpo()
 A.val('Göte',VISDOM[vis++%VISDOM.length],[
  ...(spo?[]:[{t:'Låna ett spö',h:'🎣',go:()=>{A.stang();V.lanat=true;A.tagSpo();sag('Här, ta mitt gamla. Det har tur i sig.')}}]),
  ...(globalThis.KVSIXTEN?.gote()||[]),   // Filip 0.197
  {t:'Hur fiskar jag?',h:'❓',go:()=>A.val('Göte','"Håll in vänster musknapp och släpp, så flyger draget. Vänta på napp. Håll sedan in knappen så går det gröna fältet upp, släpp så går det ner. Håll fisken i fältet tills mätaren är full. Fisken säljer du till Lindström."',[{t:'Tillbaka',h:'',go:prata}])},
  {t:'Vad nappar här?',h:'🐟',go:()=>A.val('Göte','"Det här är öppet vatten. Asp, öring, gös och lake, och har du tur en lax. Samma fisk som om du tar en egen båt, men här slipper du köra."',[{t:'Tillbaka',h:'',go:prata}])},
  {t:'När åker vi hem?',h:'⏱',go:()=>{const t=T_();A.val('Göte',t<UT+FISKA?'"Om '+tid(UT+FISKA-t)+' ungefär. Ingen stress."':'"Vi är ju på väg! Håll i dig."',[{t:'Tillbaka',h:'',go:prata}])}}])
}

// ---------------------------------------------------------------- vad Göte säger under turen (samma hos alla)
const REPLIKER=[[-9,'Hitta en plats, vi drar snart!'],[.4,'Då bär det av. Lugnt och fint.'],[8,'Eller … inte så lugnt.'],[14,'Slalom! Bojarna får man tänka sig.'],[23,'Radarn är trasig, men jag har ögon.'],[31,'Nu kommer min favorit. Håll i kaffet!'],[36,'Wiiiii!'],[41.5,'Oj. Var det någon som ramlade? Nä, bra.'],[47,'Full fart! Hon är från sjuttiotalet.'],[55,'Här. Här brukar dom stå.'],
 [61,'Motorn av. Här går laxen. Släng i!'],[88,'Aaah. Hör ni? Ingenting. Underbart.'],[120,'Nappar det inte så byter man sida på båten.'],[150,'Halvvägs. Jag har bullar om någon vill ha.'],[185,'Såg ni den? Den var som min arm!'],[210,'En halv minut till, sen drar vi hemåt.'],[231,'Veva in, veva in! Nu åker vi.'],
 [241,'Hemåt! Vi tar genvägen. Den är längre.'],[252,'Den här svängen är helt onödig. Titta!'],[266,'En till piruett, för gammal vänskaps skull.'],[274,'Jag bromsar när jag ser bryggan.'],[288,'Där är bryggan! Var är bromsen?'],[297,'Handbromssväng … nu!'],[301.5,'Perfekt. Nästan. Tack för idag!']]
const mun={g:null,prat:.62}
function sag(t){if(V?.gub&&A)globalThis.KVspeak?.(mun,t,3600)}

// ---------------------------------------------------------------- bygget
function bygg(T_unused,scene){
 G=new T.Group();G.rotation.order='YXZ';scene.add(G);V={lanat:false}
 const pos=[],col=[],C=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler()
 const tri=(a,b,c,f)=>{C.set(f);pos.push(...a,...b,...c);for(let i=0;i<3;i++)col.push(C.r,C.g,C.b)},fyr=(a,b,c,d,f)=>{tri(a,b,c,f);tri(a,c,d,f)}
 const geo=(g,f,y,r,farg,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;M.compose(new T.Vector3(f,y,r),Q.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(1,1,1));g.applyMatrix4(M);pos.push(...g.attributes.position.array);C.set(farg);for(let i=0;i<g.attributes.position.count;i++)col.push(C.r,C.g,C.b)}
 const lada=(f,y,r,l,h,w,c,rx,ry,rz)=>geo(new T.BoxGeometry(l,h,w),f,y,r,c,rx,ry,rz),ror=(f,y,r,R,h,c,rx,ry,rz,R2=R,n=10)=>geo(new T.CylinderGeometry(R2,R,h,n),f,y,r,c,rx,ry,rz),ring=(f,y,r,R,t,c,rx,ry,rz)=>geo(new T.TorusGeometry(R,t,6,14),f,y,r,c,rx,ry,rz)
 const VIT=0xf3f0e6,BLA=0x2b5f9c,ROD=0x8f2e27,SVART=0x20242a,TRA=0x9b6234,LJUST=0xb98d5c,GRA=0x9fb0b4,ORANGE=0xe2701f,STAL=0xa9b2b8
 // skrovet: tvärsnitt från aktern till fören [f, halva bredden, relingens höjd, halva bredden vid vattnet, kölens djup]
 const S=[[-3.7,1.06,.96,.93,-.32],[-2.6,1.28,.92,1.13,-.42],[-1,1.36,.91,1.21,-.46],[.6,1.34,.95,1.16,-.47],[1.9,1.16,1.06,.92,-.46],[2.9,.80,1.22,.52,-.42],[3.6,.42,1.37,.19,-.33],[4.15,.03,1.52,.01,-.1]]
 const P5=([f,b,y,w,k],s)=>[[f,k,0],[f,k*.82,w*.55*s],[f,0,w*s],[f+(f>4?-.02:0),.15,(w+(b-w)*.2)*s],[f,y-.24,(w+(b-w)*.86)*s],[f,y,b*s]],BAND=[ROD,ROD,SVART,VIT,BLA]
 const INRE=([f,b,y],s)=>[f,y,max(0,b-.08)*s],DK=([f,b,y],s)=>[f,f>1.95?y-.10:DACK,max(0,b-.10-(f>1.95?0:.03))*s]
 for(const s of [-1,1])for(let i=1;i<S.length;i++){
  const a=P5(S[i-1],s),b=P5(S[i],s),v=(p,q,r,t,c)=>s>0?fyr(p,t,r,q,c):fyr(p,q,r,t,c)
  for(let j=0;j<5;j++)v(a[j],b[j],b[j+1],a[j+1],BAND[j])
  v(a[5],b[5],INRE(S[i],s),INRE(S[i-1],s),TRA)                                     // relingen i lackat trä
  v(INRE(S[i-1],s),INRE(S[i],s),DK(S[i],s),DK(S[i-1],s),GRA)                       // insidan
  const m0=[S[i-1][0],DK(S[i-1],1)[1],0],m1=[S[i][0],DK(S[i],1)[1],0];v(DK(S[i-1],s),DK(S[i],s),m1,m0,S[i][0]>2?0x7f95a0:LJUST)   // däcket
 }
 {const a=P5(S[0],-1),b=P5(S[0],1);for(let j=0;j<5;j++)fyr(a[j],a[j+1],b[j+1],b[j],BAND[j]);const c=INRE(S[0],-1),d=INRE(S[0],1);fyr([-3.62,c[1],c[2]],[-3.62,DACK,c[2]],[-3.62,DACK,d[2]],[-3.62,d[1],d[2]],GRA);lada(-3.66,.97,0,.13,.05,2.1,TRA)}
 lada(1.95,.74,0,.06,.66,2.0,GRA)
 for(let r=-1.05;r<=1.06;r+=.21)lada(-1.5,DACK+.004,r,3.8,.006,.018,0x8d6a42)   // springorna mellan däcksplankorna
 for(const s of [-1,1]){for(let i=1;i<S.length;i++){const a=P5(S[i-1],s)[4],b=P5(S[i],s)[4],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);lada((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+s*.02,l+.02,.06,.06,TRA,0,-atan2(b[2]-a[2],b[0]-a[0]),atan2(b[1]-a[1],hypot(b[0]-a[0],b[2]-a[2])))}lada(-3.0,1.0,s*1.16,.1,.14,.1,STAL);lada(.9,1.08,s*1.27,.1,.14,.1,STAL)}
 ror(3.55,1.44,0,.05,.22,STAL);lada(3.0,1.16,0,.5,.07,.26,STAL,0,.3);ring(2.55,1.09,.28,.17,.035,0xd8c79a,PI/2);ring(2.55,1.14,.28,.13,.035,0xcdbb8c,PI/2)   // pollare, ankare och en tamp
 // styrhytten: öppen bakåt, fönster fram och på sidorna
 const HF0=.62,HF1=1.98,HR=.80,HY=2.42,vagg=(f,r,l,w)=>{lada(f,DACK+.50,r,l,1.0,w,VIT);lada(f,HY-.10,r,l,.22,w,VIT)}
 vagg(HF1,0,.07,HR*2);for(const s of [-1,1]){vagg((HF0+HF1)/2,s*HR,HF1-HF0,.07);for(const f of [HF0+.03,(HF0+HF1)/2,HF1-.03])lada(f,DACK+1.35,s*HR,.08,.75,.08,VIT)}
 lada(HF1,DACK+1.35,0,.08,.75,.06,VIT);lada((HF0+HF1)/2-.05,HY+.05,0,1.78,.09,1.92,BLA);lada((HF0+HF1)/2-.05,HY+.105,0,1.6,.03,1.74,0x3b74b3);lada(HF1+.045,DACK+1.02,0,.05,.05,1.62,TRA);for(const s of [-1,1])lada((HF0+HF1)/2,DACK+1.02,s*.845,1.36,.05,.05,TRA)
 lada(1.78,DACK+.92,0,.34,.08,1.5,TRA);lada(1.80,DACK+1.0,-.45,.16,.12,.24,SVART);ror(1.78,DACK+1.02,.5,.05,.09,0xc23a2a);ror(1.86,DACK+1.05,.25,.07,.1,0xd8b04a)   // instrumentbräda, ekolod, kaffemugg och kompass
 // masten med lanterna och bom, radiopiska, tuta, strålkastare och skorsten
 ror(1.0,HY+.75,0,.035,1.4,TRA,0,0,0,.025);lada(.45,HY+.95,0,1.1,.045,.045,TRA,0,0,.35);ror(1.75,HY+.62,.6,.008,1.1,SVART,0,0,.1,.004,5);ror(1.8,HY+.17,-.35,.05,.2,0xd8b04a,0,0,PI/2,.08);ror(1.72,HY+.17,.1,.09,.14,STAL,0,0,PI/2,.11)
 ror(.86,HY+.24,-.52,.06,.42,SVART);ror(.86,HY+.47,-.52,.085,.05,SVART)
 // motorluckan, fisklådorna, nätet, bojarna, livbojen, fendrarna och flaggstången
 lada(-.6,DACK+.21,0,.86,.42,.68,0x6f8a8f);lada(-.6,DACK+.435,0,.94,.04,.76,TRA);ror(-.95,DACK+.34,.36,.045,.05,STAL,PI/2)
 for(const [f,r,y,c] of [[-3.02,-.82,0,0x2f6fb0],[-3.0,-.80,.24,0xd8dde0]]){lada(f,DACK+.03+y,r,.62,.03,.46,c);for(const s of [-1,1]){lada(f+s*.3,DACK+.13+y,r,.03,.22,.46,c);lada(f,DACK+.13+y,r+s*.22,.62,.22,.03,c)}}
 for(const [f,r,a] of [[-3.12,-.86,.3],[-2.95,-.74,-.2],[-3.05,-.70,.7],[-2.85,-.9,.1]]){geo(new T.SphereGeometry(.06,7,5).scale(2.6,.6,1),f,DACK+.43,r,0x8fa6a4,0,a);geo(new T.ConeGeometry(.06,.1,4),f-cos(a)*.18,DACK+.43,r+sin(a)*.18,0x7d9593,0,a,-PI/2)}
 geo(new T.SphereGeometry(.26,8,6).scale(1.5,.55,1),-3.15,DACK+.10,.72,0x2f6f5a);geo(new T.SphereGeometry(.2,8,6).scale(1.3,.6,1),-2.95,DACK+.14,.86,0x3a7f68);for(const [f,r] of [[-3.3,.55],[-2.9,.7],[-3.1,.95]])geo(new T.SphereGeometry(.05,6,5),f,DACK+.24,r,ORANGE)
 geo(new T.SphereGeometry(.14,9,7),.42,1.2,-1.12,ORANGE);geo(new T.SphereGeometry(.12,9,7),.42,1.13,1.13,0xf2e24a)
 ring(1.3,1.0+DACK-.1,HR+.07,.24,.055,ORANGE);for(let k=0;k<4;k++){const w=k*PI/2+.4;lada(1.3+cos(w)*.24,.9+DACK+sin(w)*.24,HR+.07,.1,.13,.13,VIT,0,0,w)}
 for(const f of [-2.4,-.8,1.1])ring(f,.42,1.42,.17,.075,SVART);for(const f of [-2.4,-.8,1.1])lada(f,.76,1.38,.02,.4,.02,0xd8c79a)
 ror(-3.62,1.35,0,.02,.95,TRA)
 for(const s of [-1,1]){lada(-1.3,1.02,s*1.3,.05,.16,.05,STAL);ror(-1.3,1.14,s*1.3,.035,.1,STAL)}   // spöhållare
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 const skrov=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));skrov.castShadow=skrov.receiveShadow=true;G.add(skrov)
 // glaset, lanternan, flaggan och namnen
 const glas=new T.MeshLambertMaterial({color:0x9fd0de,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide}),ruta=(l,w,f,r,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(l,.75),glas);m.position.set(f,DACK+1.35,r);m.rotation.y=ry;m.renderOrder=2;G.add(m)}
 ruta(1.6,0,HF1,0,PI/2);for(const s of [-1,1])ruta(1.36,0,(HF0+HF1)/2,s*HR,0)
 V.lampa=new T.MeshBasicMaterial({color:0xfff2c0,fog:false});{const m=new T.Mesh(new T.SphereGeometry(.07,8,6),V.lampa);m.position.set(1.0,HY+1.5,0);G.add(m)}
 for(const [s,c] of [[-1,0xff3b30],[1,0x35e06a]]){const m=new T.Mesh(new T.BoxGeometry(.12,.08,.05),new T.MeshBasicMaterial({color:c,fog:false}));m.position.set(1.7,HY-.02,s*(HR+.06));G.add(m)}
 const duk=(w,h,rita)=>{const c=document.createElement('canvas');c.width=w;c.height=h;rita(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const text=(t,w,h,f,y,r,ry,rx=0,farg='#1d3557',st=1)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:duk(512,round(512*h/w),(c,W,H)=>{c.fillStyle=farg;c.textAlign='center';c.textBaseline='middle';c.font='italic bold '+round(H*.82*st)+'px Georgia,serif';c.fillText(t,W/2,H*.54,W-20)}),transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(f,y,r);m.rotation.set(rx,ry,0,'YXZ');G.add(m);return m}
 text('GÖTE',1.25,.3,-3.72,.53,0,-PI/2);text('Kvicksund',.9,.17,-3.72,.29,0,-PI/2)
 for(const s of [-1,1])text('KVK 56',.95,.26,2.45,.62,s*.93,s>0?.36:PI-.36,-.33)
 text('Götes fisketurer',1.25,.2,(HF0+HF1)/2,DACK+.72,-HR-.045,PI,0,'#1d3557',.9)
 {const t=duk(160,100,(c,W,H)=>{c.fillStyle='#1c5fa8';c.fillRect(0,0,W,H);c.fillStyle='#ffce1f';c.fillRect(50,0,20,H);c.fillRect(0,40,W,20)}),gf=new T.PlaneGeometry(.62,.39,6,1);gf.translate(-.31,0,0);V.flagga=new T.Mesh(gf,new T.MeshLambertMaterial({map:t,side:T.DoubleSide}));V.flagga.position.set(-3.64,1.6,0);G.add(V.flagga);V.flBas=gf.attributes.position.array.slice()}
 // ratten
 V.ratt=new T.Group();V.ratt.position.set(1.56,DACK+1.05,0);{const m=new T.MeshLambertMaterial({color:TRA}),r=new T.Mesh(new T.TorusGeometry(.2,.022,6,16),m);V.ratt.add(r);for(let k=0;k<3;k++){const e=new T.Mesh(new T.BoxGeometry(.52,.03,.03),m);e.rotation.z=k*PI/3;V.ratt.add(e)}}{const h=new T.Group();h.position.copy(V.ratt.position);h.rotation.y=PI/2;V.ratt.position.set(0,0,0);h.add(V.ratt);G.add(h)}
 // avgaserna ur skorstenen
 V.rok=[0,1,2,3,4].map(i=>{const m=new T.Mesh(new T.IcosahedronGeometry(.09,0),new T.MeshLambertMaterial({color:0x8d9499,transparent:true,opacity:.5,depthWrite:false}));m.visible=false;scene.add(m);return {m,t:i*.35,x:0,y:0,z:0}})
 // svallet: ett band av skum längs vägen båten just kört
 {const N=V.N=30,gs=new T.BufferGeometry(),ix=[];gs.setAttribute('position',new T.BufferAttribute(new Float32Array(N*5*3),3));gs.setAttribute('color',new T.BufferAttribute(new Float32Array(N*5*4),4));for(let i=1;i<N;i++)for(let j=0;j<4;j++){const a=i*5+j,b=a-5;ix.push(b,b+1,a,b+1,a+1,a)}gs.setIndex(ix)
  V.svall=new T.Mesh(gs,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));V.svall.frustumCulled=false;V.svall.renderOrder=1;scene.add(V.svall)}
 // skyltarna: en vid bryggan och en pil där vägen tar slut
 const skylt=(x,z,a,rader,w=1.7)=>{const s=new T.Group(),y=A.mark(x,z),m=new T.MeshLambertMaterial({color:0x7d5a36});s.position.set(x,y,z);s.rotation.y=PI/2-a;for(const k of [-1,1]){const p=new T.Mesh(new T.BoxGeometry(.09,1.7,.09),m);p.position.set(k*(w/2-.12),.85,0);p.castShadow=true;s.add(p)}
  const t=duk(512,round(512*.95/w),(c,W,H)=>{c.fillStyle='#f4efe0';c.fillRect(0,0,W,H);c.strokeStyle='#2b5f9c';c.lineWidth=14;c.strokeRect(9,9,W-18,H-18);c.textAlign='center';c.textBaseline='middle';rader.forEach(([t,st,y,f])=>{c.fillStyle=f||'#1d3557';c.font=(st>50?'italic ':'')+'bold '+st+'px Georgia,serif';c.fillText(t,W/2,H*y,W-44)})})
  const b=new T.Mesh(new T.BoxGeometry(w,.95,.06),[m,m,m,m,new T.MeshLambertMaterial({map:t}),m]);b.position.set(0,1.45,.04);b.castShadow=true;s.add(b);scene.add(s)}
 skylt(-1003.6,-563.0,atan2(-20,-32),[['Götes fisketurer',62,.24],['Ut och in på 5 minuter',34,.48],['50 kr · plats för 4 · spö ingår',32,.66],['Lax och finare fisk än från land!',28,.84,'#8f2e27']])
 skylt(-1040.5,-594.5,atan2(-12,-34),[['Götes fisketurer',60,.30],['60 m den vägen  →',42,.66,'#8f2e27']])
}
function gubben(){
 if(V.gub||!globalThis.KVrider)return
 const f=V.gub=globalThis.KVrider();G.add(f.g);f.dress(['#2f4a68','#e08a1e','#23262a','#22303f','','0.4','181.95.1.1.4']);f.g.visible=true
 const l=(x,y,z,w,h,d,c,p=f.g)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m}
 l(0,1.06,.04,.40,.36,.36,0xe08a1e);for(const k of [-1,1]){l(k*.13,1.29,.11,.05,.24,.16,0xe08a1e);l(k*.13,1.2,.225,.045,.045,.02,0xd8b04a)}   // hängslebyxor i galon
 const extra=[-1,1].map(k=>l(k*.13,1.2,.225,.045,.045,.02,0xd8b04a)),pipa=l(.09,-.09,.21,.02,.02,.14,0x3a2416,f.head);pipa.rotation.x=-.25;const huvud=l(.09,-.075,.285,.05,.07,.05,0x3a2416,f.head)
 V.mugg=l(0,-.36,.09,.075,.09,.075,0xc23a2a,f.arms.find(a=>a[1]<0)[2]);V.mugg.visible=false
 mun.g=f.head
 // varje kroppsdel blir en enda sak att rita, med färgerna i hörnen
 slaIhop(f);globalThis.KVmanna(f,{st:['#2f4a68','#e08a1e','#23262a','#22303f','','0.4','181.95.1.1.4'],farg:{fall:'#e08a1e',mage:'#e08a1e',brost:'#e08a1e'},extra,hatt:[pipa,huvud].map(m=>{const c=m.clone();c.position.y-=.1;c.position.x=.06;return c}),behall:[V.mugg],full:true})   // Oskar 0.279
}
export function slaIhop(f){   // Oskar 0.194: egen funktion, Olle använder den också
 const mat=new T.MeshLambertMaterial({vertexColors:true}),grupper=[];f.g.traverse(o=>{if(!o.isMesh)grupper.push(o)})
 for(const p of grupper){const l=p.children.filter(o=>o.isMesh&&o.visible&&!o.children.length&&!o.material.map&&!o.material.transparent);if(l.length<2)continue
  const P_=[],N_=[],C_=[];for(const o of l){o.updateMatrix();const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix),c=o.material.color;P_.push(...g.attributes.position.array);N_.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C_.push(c.r,c.g,c.b);p.remove(o)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));g.setAttribute('normal',new T.Float32BufferAttribute(N_,3));g.setAttribute('color',new T.Float32BufferAttribute(C_,3));p.add(new T.Mesh(g,mat))}
 f.g.traverse(o=>{if(o.isMesh)o.castShadow=false})
}

// ---------------------------------------------------------------- ljudet: en gammal tändkulemotor som dunkar
let dunk=null
function motorn(t,L,d){
 const S=A.ljud();if(!S?.ac||!S.out)return
 const pa=A.pa()&&d<150,vol=pa?.34/(1+(d/13)**2):0
 if(!dunk){if(!pa)return;const ac=S.ac,n=floor(ac.sampleRate*.3),b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);let lp=0
  for(let i=0;i<n;i++){const s=i/ac.sampleRate;lp+=((Math.random()*2-1)-lp)*.09;q[i]=sin(2*PI*(46*s+3.2*(1-exp(-s*22))))*exp(-s*15)*.95+lp*exp(-s*24)*1.6+lp*.10*exp(-((s-.15)**2)*900)}
  const k=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=900;g.gain.value=0;k.buffer=b;k.loop=true;k.connect(f).connect(g).connect(S.out);k.start();dunk={k,g,f}}
 const T0=S.ac.currentTime,stilla=t>UT+2&&t<UT+FISKA-3,v=stilla?0:.72+L.v/13*1.5
 dunk.k.playbackRate.setTargetAtTime(max(.3,v),T0,.35);dunk.f.frequency.setTargetAtTime(700+L.v*90,T0,.2);dunk.g.gain.setTargetAtTime(stilla?0:vol*(.75+L.v/26),T0,stilla?.5:.12)
}

// ---------------------------------------------------------------- varje bildruta
let hud=null,halsat=0,W0=new T.Vector3()
const SV={}
function frame(dt){
 if(!G)return
 dt=min(dt,.1);const nu=med()&&klocka!=null?klocka:A.nu();klocka=null
 const t=t0?(nu-t0)/1000:-1e6,L=lage(t),d=hypot(P.x-L.x,P.z-L.z);V.T=t
 panel(t);G.visible=d<900;if(!G.visible){V.svall.visible=false;for(const q of V.rok)q.m.visible=false;motorn(t,L,d);return}
 G.position.set(L.x,L.y,L.z);globalThis.KVSJO?.bat(L.x,L.z,L.a,7.4,2.6,L.v);G.rotation.set(L.rull,-L.a,L.stamp);G.updateMatrixWorld()
 motorn(t,L,d);svallet(t)
 // repliker
 if(d<55&&sistT>-1e5&&t>sistT&&t-sistT<2)for(const [k,s] of REPLIKER)if(sistT<k&&t>=k)sag(s)
 sistT=t
 if(d>140){for(const q of V.rok)q.m.visible=false;return}
 gubben();goteRor(t,L,dt)
 {const s=nu/1000%1e4,p=V.flagga.geometry.attributes.position,k=.05+min(.1,L.v*.01);for(let i=0;i<p.count;i++){const x=V.flBas[i*3];p.setZ(i,sin(x*9+s*(6+L.v))*k*-x*2.4)}p.needsUpdate=true}
 V.ratt.rotation.z=-klam(L.w,-1,1)*2.6
 const gar=!(t>UT+1&&t<UT+FISKA-3);for(const q of V.rok){q.t+=dt*(gar?.55+L.v*.05:.4);if(q.t>1){q.t-=1;q.pa=gar;W0.set(.86,2.95,-.52);G.localToWorld(W0);q.x=W0.x;q.y=W0.y;q.z=W0.z}
  q.m.visible=!!q.pa;q.m.position.set(q.x+q.t*.3,q.y+q.t*1.1,q.z+q.t*.15);q.m.scale.setScalar(.6+q.t*2.4);q.m.material.opacity=.45*(1-q.t)}
 if(!med()&&!ute(t)&&hypot(P.x-BRYGGA[0],P.z-BRYGGA[1])<11&&performance.now()-halsat>26000){halsat=performance.now();sag(['Tjabba! Ska du med ut och fiska?','Hallå där! Det finns plats i båten.','Fint väder för en sväng, va?','Tjena! Fem minuter, sen är vi hemma igen.'][Math.random()*4|0])}
}
function goteRor(t,L,dt){
 const f=V.gub;if(!f)return
 const s=A.nu()/1000%1e4,fiskar=t>UT+2&&t<UT+FISKA-5;gote.sitter=fiskar
 V.sk=(V.sk??0)+((fiskar?1:0)-(V.sk??0))*(1-exp(-dt*3));const k=V.sk
 const korr=t>0&&t<TUR&&!fiskar,koll=korr&&L.v>5&&sin(s*.55)>.55   // vänder sig om och pratar mitt i svängen
 f.g.position.set(1.02+(-.42-1.02)*k,DACK+.012+(-.36)*k,0);f.g.rotation.set(-L.stamp*.4,PI/2-PI*k,-klam(L.w,-1,1)*.10)
 for(const [h,kn,q] of f.legs){h.rotation.set(-1.45*k-.06*(1-k),0,q*.07);kn.rotation.x=1.45*k+.08*(1-k)}
 f.head.rotation.set(fiskar?-.05+.05*sin(s*.4):.02,koll?2.0:fiskar?.5*sin(s*.23):klam(L.w,-1,1)*-.4+(korr?0:.5*sin(s*.3)),0)
 const klunk=fiskar&&s%11<1.8?sin((s%11)/1.8*PI):0
 for(const [arm,q,e] of f.arms){
  if(fiskar){const hoger=q<0;arm.rotation.set(hoger?-.55-.75*klunk:-.55,0,-q*.08);e.rotation.set(hoger?-.95-1.05*klunk:-.75,0,hoger?.25*klunk:0)}
  else if(korr){const v=klam(L.w,-1,1)*.35,slapp=koll&&q>0;arm.rotation.set(slapp?-2.4+.35*sin(s*9):-1.12+v*q,0,-q*.10);e.rotation.set(slapp?-.4:-.38,0,0)}   // vinkar gärna med ena handen
  else{const vink=q<0&&hypot(P.x-BRYGGA[0],P.z-BRYGGA[1])<11&&!med()&&s%9<2;arm.rotation.set(vink?-2.6:-.12,0,vink?.2+.25*sin(s*8):-q*.09);e.rotation.set(vink?-.35:-.25,0,0)}}
 V.mugg.visible=k>.5
}
function svallet(t){
 const m=V.svall,ar=ute(t)&&(t<UT+3||t>UT+FISKA);m.visible=ar&&!globalThis.KVSJO?.pa;if(!m.visible)return
 const p=m.geometry.attributes.position,c=m.geometry.attributes.color,start=t<UT+FISKA?0:UT+FISKA
 for(let i=0;i<V.N;i++){
  const tt=max(start+.01,t-i*.16),L=lage(min(tt,start?TUR-.01:UT-.01),SV,false),ca=cos(L.a),sa=sin(L.a),b=(i===0?.75:.95)+i*.10,al=t-i*.16<start?0:.62*min(1,L.v/7)*(1-i/V.N)**1.3,x=L.x-ca*3.5,z=L.z-sa*3.5
  for(let j=0;j<5;j++){const w=(j-2)/2*b*1.25;p.setXYZ(i*5+j,x-sa*w,.05,z+ca*w);c.setXYZW(i*5+j,1,1,1,al*[0,1.25,.5+.5*(1-i/V.N),1.25,0][j])}}   // starkast längs kanterna
 p.needsUpdate=c.needsUpdate=true
}
function panel(t){
 if(!hud){const st=document.createElement('style');st.textContent='#gote{position:fixed;left:50%;top:max(21vh,218px);transform:translateX(-50%);padding:7px 16px;border-radius:16px;background:#0a1c2ed9;color:#fff;font:600 15px Arial;white-space:nowrap;z-index:6;pointer-events:none}#gote b{color:#d6ff36;font:italic 21px Race,Arial;margin:0 6px}#gote.snart{outline:2px solid #ffb52e}#gote[hidden]{display:none}';document.head.append(st);hud=document.createElement('div');hud.id='gote';hud.hidden=true;document.body.append(hud)}
 const vis=!!med()&&!A.home();if(hud.hidden===vis)hud.hidden=!vis;if(!vis)return
 const h=t<-1e5||t>=TUR?'⚓ '+(t>=TUR?'Framme! ':'')+'E åker ut igen ('+PRIS+' kr) · F kliver av':t<0?'⚓ Göte åker om<b>'+Math.ceil(-t)+' s</b>E kör nu · F kliver av':t<UT?'🌊 Ut mot fiskeplatsen<b>'+tid(UT-t)+'</b>':t<UT+FISKA?'🎣 Fiska! Göte åker hem om<b>'+tid(UT+FISKA-t)+'</b>'+(A.harSpo()?'':'Låna spö av Göte (E)'):'🌊 På väg hem<b>'+tid(TUR-t)+'</b>'
 if(V.txt!==h){V.txt=h;hud.innerHTML=h;hud.classList.toggle('snart',t>UT+FISKA-20&&t<UT+FISKA)}
}

// ---------------------------------------------------------------- online: de andra på däcket
function annan(w,s){   // world.js: ställer kompisens gubbe på båten i stället för där läget säger (som är en aning gammalt)
 const g=s.gb;if(!g||!G||!s.f)return false
 const L=LAGE,c=cos(L.a),q=sin(L.a);w.gbf=(w.gbf??g[0])+(g[0]-(w.gbf??g[0]))*.18;w.gbr=(w.gbr??g[1])+(g[1]-(w.gbr??g[1]))*.18
 w.g.position.set(L.x+c*w.gbf-q*w.gbr,hojd(L,w.gbf,w.gbr),L.z+q*w.gbf+c*w.gbr);w.g.rotation.y=PI/2-(L.a+g[2])
 const ph=performance.now()/1000*7.6;for(const [h,kn,k] of w.legs){h.rotation.x=g[3]?k*.4*sin(ph):0;kn.rotation.x=g[3]?.15+.5*max(0,k*cos(ph)):0}
 return true}
export const GOTE=globalThis.KVGOTE={
 init(a){A=a;P=a.P;banor()},bygg,frame,tur,label,use,av,annan,
 net:()=>med()?[round(lok.f*100)/100,round(lok.r*100)/100,round(vinkel(P.a-batA)*100)/100,lok.ga]:0,
 tvatta:v=>Array.isArray(v)&&v.length===4&&v.every(q=>Number.isFinite(+q))?[klam(+v[0],-3.3,.4),klam(+v[1],-1.1,1.1),klam(+v[2],-4,4),v[3]?1:0]:0,
 pack:()=>round(t0),unpack(d){gammal=d===undefined;if(!gammal){const v=+d;t0=Number.isFinite(v)&&v>0&&v<1e14?v:0}},
 // står båten stilla på fiskeplatsen eller vid bryggan, eller kör den?
 get kor(){const t=T_();return med()&&ute(t)&&!(t>UT-.2&&t<UT+FISKA)},get lanat(){return !!V?.lanat},
 inne(x,z){if(!G)return false;const L=LAGE,dx=x-L.x,dz=z-L.z,f=dx*cos(L.a)+dz*sin(L.a),r=dz*cos(L.a)-dx*sin(L.a);return f>-3.9&&f<4.3&&abs(r)<1.5},
 BRYGGA,_:{lage,satt:t=>{t0=A.nu()-t*1000},get t(){return T_()},get ut(){return ut},get hem(){return hem},get G(){return G},get V(){return V},lok}}
