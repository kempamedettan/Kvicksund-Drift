// Blackjackbordet i casinot (Filip 0.158): reglerna och rundan. Ritas och styrs i bjbord.js.
// Sex platser, sex kortlekar. Dealern tittar efter blackjack och stannar på alla 17. Blackjack betalar 3 till 2, försäkring 2 till 1.
// Man får dubbla på två valfria kort (även efter delning), dela par upp till tre händer, och delade ess får ett kort var.
// Online kör värden (den som skapade rummet) bordet. De andra skickar vad de vill göra (gor) och får bordets läge (pack/unpack).
// Pengarna räknas alltid hos spelaren själv, i bjbord.js, utifrån läget här.
export const MIN=10,MAX=1000,PLATSER=6
const INSATS=15000,TUR=25000,FORSAK=9000,VISA=5600,LEKAR=6,KLIPP=78   // tider i ms, antal kortlekar, blandar när så här många kort är kvar
export const FASER=['bet','deal','ins','play','dealer','pay']
// kort: 0–51. valör = kort%13 (0 = ess, 12 = kung), färg = kort/13 (0 ♠ 1 ♥ 2 ♦ 3 ♣). -1 = kortet som ligger upp och ner
export const varde=c=>c%13===0?11:Math.min(10,c%13+1)
export function summa(kort){let t=0,e=0;for(const [,c] of kort){if(c<0)continue;t+=varde(c);if(c%13===0)e++}while(t>21&&e){t-=10;e--}return {t,mjuk:e>0}}
export const arBJ=(h,delad)=>!delad&&h.length===2&&summa(h).t===21
const rnd=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n}
export function lek(n=LEKAR){const s=[];for(let d=0;d<n;d++)for(let c=0;c<52;c++)s.push(c);for(let i=s.length-1;i>0;i--){const j=rnd(i+1);[s[i],s[j]]=[s[j],s[i]]}return s}

export function bord(nu){
 const tom=()=>({r:Math.floor(nu()),p:'bet',t:0,s:Array(PLATSER).fill(null),d:[],tu:null,b:0})
 let S=tom(),sko=[],vanta=0,nr=1,steg=0
 const drag=()=>{if(!sko.length)sko=lek();return [nr++,sko.pop()]}
 const plats=id=>S.s.findIndex(q=>q&&q.id===id)
 const med=()=>S.s.map((q,i)=>i).filter(i=>S.s[i]?.h.length)
 const klar=h=>!!h.k
 // vad man får göra med sin hand just nu
 function val(i){
  const q=S.s[i];if(!q||S.p!=='play'||!S.tu||S.tu[0]!==i)return []
  const h=q.h[S.tu[1]];if(!h||klar(h)||h.c.length<2)return []
  const l=['kort','stanna'];if(h.c.length===2)l.push('dubbla')
  if(h.c.length===2&&q.h.length<3&&varde(h.c[0][1])===varde(h.c[1][1]))l.push('dela')
  return l
 }
 function gor(id,namn,vad,x,y){
  const i=plats(id),q=S.s[i],t=nu()
  if(vad==='sitt'){
   x=Math.floor(+x);if(!(x>=0&&x<PLATSER))return
   if(q){q.g=0;q.n=namn;if(i===x||S.p!=='bet'||S.s[x])return;S.s[x]=q;S.s[i]=null;return}
   if(!S.s[x])S.s[x]={id,n:namn,ok:0,b:0,h:[],i:0,ia:0,w:0,g:0}
   return}
  if(!q)return
  if(vad==='res'){if(S.p==='bet'||!q.h.length)S.s[i]=null;else q.g=1;return}
  if(vad==='bet'){if(S.p==='bet'&&+x===S.r){y=Math.floor(+y);q.b=y>=MIN&&y<=MAX?y:0;q.ok=0;if(q.b&&!S.t)S.t=t+INSATS;if(!S.s.some(k=>k?.b))S.t=0}return}
  if(vad==='ok'){if(S.p==='bet'&&q.b)q.ok=1;return}
  if(vad==='fors'){if(S.p==='ins'&&q.h.length&&!q.ia){q.ia=1;if(+x===1)q.i=Math.floor(q.b/2)}return}
  if(t<vanta||!val(i).includes(vad))return
  const h=q.h[S.tu[1]]
  if(vad==='kort'){h.c.push(drag());const v=summa(h.c).t;if(v>21)h.k='over';else if(v===21)h.k='stannar'}
  if(vad==='stanna')h.k='stannar'
  if(vad==='dubbla'){h.b*=2;h.c.push(drag());h.k=summa(h.c).t>21?'over':'dubblad'}
  if(vad==='dela'){const ny={c:[h.c.pop()],b:h.b,k:'',x:''};h.e=ny.e=h.c[0][1]%13===0?1:0;q.h.splice(S.tu[1]+1,0,ny)}
  S.t=t+TUR;vanta=t+(h.k?750:420)
 }
 function utdelning(){
  const D=summa(S.d).t,dBJ=arBJ(S.d)
  for(const i of med()){const q=S.s[i];q.w=dBJ?q.i*3:0
   for(const h of q.h){const v=summa(h.c).t,bj=arBJ(h.c,q.h.length>1)
    h.x=v>21?'over':bj&&dBJ?'lika':bj?'bj':dBJ?'forlust':D>21||v>D?'vinst':v===D?'lika':'forlust'
    q.w+=h.x==='bj'?Math.ceil(h.b*2.5):h.x==='vinst'?h.b*2:h.x==='lika'?h.b:0}}
  S.p='pay';S.tu=null;S.t=nu()+VISA
 }
 const vand=()=>{for(const k of S.d)if(k[1]<0)k[1]=drag()[1]}   // (ny värd mitt i en runda vet inte dolda kortet och drar ett nytt)
 // nästa hand som ska spelas, annars dealern
 function nasta(){
  for(const i of med())for(let j=0;j<S.s[i].h.length;j++)if(!klar(S.s[i].h[j])){S.tu=[i,j];return}
  S.tu=null;S.p='dealer';steg=0
 }
 function tick(finns){
  const t=nu()
  // den som har lämnat rummet reser sig
  if(finns)S.s.forEach((q,i)=>{if(q&&!finns(q.id)){if(S.p==='bet'||!q.h.length)S.s[i]=null;else q.g=1}})
  if(S.p==='bet'){
   const sitter=S.s.filter(Boolean),b=sitter.filter(q=>q.b)
   if(!b.length){S.t=0;return}
   if(!(sitter.every(q=>q.b&&q.ok)||S.t&&t>S.t))return
   S.b=sko.length<KLIPP?1:0;if(S.b)sko=lek()
   for(const q of b)q.h=[{c:[],b:q.b,k:'',x:''}]
   S.d=[];S.p='deal';S.t=0;steg=0;vanta=t+(S.b?2600:650);return
  }
  if(t<vanta)return
  if(S.p==='deal'){
   const m=med(),n=m.length+1,k=steg%n,varv=Math.floor(steg/n)
   if(varv<2){if(k<m.length)S.s[m[k]].h[0].c.push(drag());else S.d.push(drag());steg++;vanta=t+430;return}
   for(const i of m){const h=S.s[i].h[0];if(arBJ(h.c))h.k='bj'}
   if(S.d[0][1]%13===0){S.p='ins';S.t=t+FORSAK;return}
   titta(t);return
  }
  if(S.p==='ins'){if(med().every(i=>S.s[i].ia||S.s[i].g)||t>S.t)titta(t);return}
  if(S.p==='play'){
   if(!S.tu)return nasta()
   const [i,j]=S.tu,q=S.s[i],h=q?.h[j]
   if(!h||klar(h)){nasta();if(S.tu){S.t=t+TUR;vanta=t+250}return}
   if(h.c.length<2){h.c.push(drag());if(h.e||summa(h.c).t===21)h.k='stannar';S.t=t+TUR;vanta=t+600;return}   // delad hand får sitt andra kort
   if(q.g||t>S.t){h.k='stannar';vanta=t+400}
   return
  }
  if(S.p==='dealer'){
   if(!steg){steg=1;vand();S.v=1;vanta=t+1100;return}
   const lever=med().some(i=>S.s[i].h.some(h=>h.k!=='over'&&!(h.k==='bj')))
   if(lever&&summa(S.d).t<17){S.d.push(drag());vanta=t+1000;return}
   utdelning();return
  }
  if(S.p==='pay'&&t>S.t){
   S.s=S.s.map(q=>q&&!q.g?{...q,ok:0,b:0,h:[],i:0,ia:0,w:0}:null)
   S.d=[];S.v=0;S.b=0;S.p='bet';S.t=0;S.r=Math.max(S.r+1,Math.floor(t))
  }
 }
 // dealern tittar på sitt dolda kort när det synliga är ess eller tio
 function titta(t){
  S.t=0
  if(varde(S.d[0][1])>=10){for(const k of S.d)if(k[1]<0)k[1]=drag()[1];if(arBJ(S.d)){S.p='dealer';S.tu=null;for(const i of med())for(const h of S.s[i].h)h.k=h.k||'stannar';steg=0;vanta=t+900;return}}
  S.p='play';S.tu=null;nasta();if(S.p==='play')S.t=t+TUR;vanta=t+500
 }
 // läget som alla får se. Dealerns andra kort är dolt tills det vänds (S.v).
 const syn=()=>({...S,d:S.d.map(([n,c],i)=>i===1&&!S.v?[n,-1]:[n,c])})
 return {gor,tick,val,plats,syn,get S(){return S},
  pack(){if(!S.s.some(Boolean))return 0;const s=syn();return [s.r,FASER.indexOf(s.p),Math.round(s.t),s.s.map(q=>q?[q.id,q.n,q.ok,q.b,q.h.map(h=>[h.c.flat(),h.b,h.k,h.x]),q.i,q.ia,q.w,q.g]:0),s.d.flat(),s.tu||0,s.b,s.v||0]},
  // gästen tar emot läget. Allt kontrolleras, det kommer från en annan dator.
  unpack(d){
   if(d===0||d==null){S=tom();return}
   if(!Array.isArray(d)||d.length!==8||!Array.isArray(d[3])||d[3].length!==PLATSER)return
   const tal=(v,a,b)=>{v=Math.floor(+v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):a},kort=l=>{const o=[];if(Array.isArray(l))for(let i=0;i+1<l.length&&i<44;i+=2)o.push([tal(l[i],0,1e9),tal(l[i+1],-1,51)]);return o},ord=(v,l)=>l.includes(v)?v:''
   S={r:tal(d[0],0,1e15),p:FASER[tal(d[1],0,5)],t:tal(d[2],0,1e15),b:d[6]?1:0,v:d[7]?1:0,d:kort(d[4]),tu:Array.isArray(d[5])?[tal(d[5][0],0,5),tal(d[5][1],0,2)]:null,
    s:d[3].map(q=>!Array.isArray(q)||typeof q[0]!=='string'?null:{id:q[0].slice(0,80),n:String(q[1]).slice(0,24),ok:q[2]?1:0,b:tal(q[3],0,MAX),
     h:(Array.isArray(q[4])?q[4]:[]).slice(0,3).filter(Array.isArray).map(h=>({c:kort(h[0]),b:tal(h[1],0,MAX*2),k:ord(h[2],['over','stannar','dubblad','bj']),x:ord(h[3],['over','lika','bj','forlust','vinst'])})),
     i:tal(q[5],0,MAX),ia:q[6]?1:0,w:tal(q[7],0,MAX*20),g:q[8]?1:0})}
   nr=Math.max(nr,1+Math.max(0,...S.d.map(k=>k[0]),...S.s.flatMap(q=>q?q.h.flatMap(h=>h.c.map(k=>k[0])):[])))   // tar jag över som värd fortsätter kortens nummer
   steg=S.p==='deal'?S.d.length*(med().length+1)+(med().filter(i=>S.s[i].h[0].c.length>S.d.length).length):S.p==='dealer'?S.v?1:0:0
  },
  namn(a,b){const q=S.s.find(q=>q&&q.id===a);if(q)q.id=b},
  _sko:l=>{sko=l}}
}
