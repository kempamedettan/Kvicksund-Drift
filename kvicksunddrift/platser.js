// Platser: detaljerade ställen på kartan.
// Isaks hus på Blåsenbergsvägen 19 (går att gå in i), Gösholmen med träbron, riktiga bryggor runt sjön,
// KSK:s fotbollsplaner, Stora Kullen med rutschkanan, Tegelvikens lekplats, busshållplatsen Tumbo vägskäl
// och fordonen som står ute på kartan (golfbilen, mopeden, traktorn).
//
// prepare(D) körs i game.js innan kollisionerna byggs: den räknar ut allt och lägger väggar, golv och vägar i D.
// ground(api) och build(api) körs i world.js och ritar det som prepare räknade ut.
// globalThis.PL används av game.js och life.js medan man spelar (dörrar, fordon, golvhöjder).
import {inred} from './papajun.js'   // William 0.271
import {KR as KROSS} from './krossbart.js'   // William 0.218
import {heightAt} from './terrain.js'
import {stall} from './parkerade.js'   // William 0.149
import {GOTE} from './gote.js'
import {SIXTEN} from './sixten.js'   // Filip 0.197
import {OLLEB} from './ollebat.js'   // Oskar 0.194
import './bjbord.js'   // Filip 0.158: blackjackbordet i casinot (KVBJ)
import {golv as mackGolv} from './mack.js'   // William 0.235: bensinmackens krockytor
import {bygg as skrotHall} from './skrot.js'   // Kevin 0.195: bilskroten
import {bygg as icaGarage,RUM} from './icagarage.js'   // William 0.163: garaget i ICAs baksida
import {lindstrom,smabat} from './hamnen.js'   // William 0.160
import {akeri,taxistation,gata} from './tjansteplatser.js'   // William 0.169
import {garagelangan} from './garagelangan.js'   // Oskar 0.232
import {sodravillor} from './sodravillor.js'   // Oskar 0.237
import {tegelvikenhus} from './tegelvikenhus.js'   // Oskar 0.243
import {tegelvikenskola} from './tegelvikenskola.js'   // Oskar 0.244
import {tegelgarden} from './tegelgarden.js'   // Oskar 0.245
import {gaddlek} from './gaddlek.js'   // William 0.254
import {hastRides} from './hast.js'
import {plan as tennisplan} from './tennisplan.js'   // William 0.272
import {ramsjo} from './ramsjo.js'   // William 0.175
import {geo as LOVGEO,pa as LOVPA,hog as LOVHOG} from './lov.js'   // Oskar 0.249
import {buskar as MARKBUSK} from './mark.js'   // Oskar 0.249: mjuk skugga under buskarna
import * as ICABRON from './icabron.js'   // Oskar 0.267: nya ICA i Grafik Hög
import {skiss as husSkiss,lagg as husLagg} from './fasad.js'   // Oskar 0.249
import {stensjo,OLLES_PORT} from './stensjo.js'   // Oskar 0.188
import {hemhus} from './hemhus.js'   // Oskar 0.181: sålda hus man kan gå in i
import {VAN,skarmar} from './resorthus.js'   // Kevin 1.43: husen vid racingbanan
import {BANA} from './racebana.js'
import {plats as nodPlats} from './fibernod.js'
import {butiker} from './butiker.js'   // William 0.239
import {racePlats} from './streetrace.js'   // William 0.230
import {bilhall} from './bilhall.js'   // William 0.229
import {klubbhus} from './kskhus.js'   // William 0.227
import {golv as hoppGolv} from './stensjohopp.js'   // William 0.226
import {TORN} from './brotorn.js'   // Isak 1.13: tornet på Kvicksundsbron
import {vagnarna} from './nyckelhus.js'   // William 0.277
import {husvagn,husbil} from './tumbo.js'
import {uppdragsPlats} from './uppdragshus.js'   // William 0.274
import {plats as nyforsPlats} from './nyfors.js'   // Oskar: Nyfors och perrongen
import {HANDELSER} from './handelser.js'   // Oskar 0.192: Tommens lägenhet
import {KLUBB} from './klubb.js'   // Isak 1.09: klubben under skjulet
import {resort} from './racebana.js'   // Kevin 1.40
import {current as currentSong} from './band.js'   // Kevin 1.40: låten på tv:n vid bandet
import {grondal} from './grondal.js'   // Kevin 1.37: motorområdet i Gröndal
import {tumbo} from './tumbo.js'   // Isak 1.35: kyrkan, möbelaffären, husvagnarna och anstalten
import {GAS_WALK,GAS_BRIDGE,GAS_PATHS,GAS_ISLET,KSK_PITCHES,PIERS} from './platser-data.js'

const {cos,sin,atan2,hypot,max,min,abs,PI,floor}=Math
const pt=(x,z,a,f,r)=>[x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r]
function pip(x,z,p){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}

// Det som ritas: lådor, klot, cylindrar, glas, skyltar, mark, träd och lampor.
const BOX=[],BALL=[],CYL=[],CONE=[],SPOTS={},GLASS=[],SIGNS=[],GROUND=[],TREES=[],LIGHTS=[],GLOW=[]
// Sneda ytor (valmade tak och gavlar): [färg, trianglarnas hörn x,y,z efter varandra]
const POLY=[]
// William 0.218: det som ritas i fn går sönder när man kör på det (krossbart.js). k = sort: skylt, brev, tunna, lykta, trad, buske
function kross(k,x,z,fn,o){const L=[BOX,BALL,CYL,CONE,SIGNS],n=L.map(l=>l.length);fn();const q={k,x,z,o};L.forEach((l,i)=>{for(let j=n[i];j<l.length;j++)l[j].kross=q})}
const med=(b,fn)=>b.kross?KROSS.i(b.kross.k,b.kross.x,b.kross.z,fn,b.kross.o):fn()
// Golv som man kan gå på (hus, altaner, bryggor) och dörrar.
const pads=[],cells=new Map(),doors=[],inside=[],labels=[]

function addPad(x,z,a,w,d,y,y1=y,walk=true,lift=false){
 const o={x,z,c:cos(a),s:sin(a),w:w/2,d:d/2,y,y1,walk,lift},m=hypot(w,d)/2
 for(let i=floor((x-m)/32);i<=floor((x+m)/32);i++)for(let j=floor((z-m)/32);j<=floor((z+m)/32);j++){
  const k=i*100000+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o)}
 pads.push(o);return o
}
// Golv med valfri form (en lista hörn [x,z]) på höjden y, till exempel betongblocket vid Piren.
function addPolyPad(poly,y,walk=true){
 const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]),x0=min(...xs),x1=max(...xs),z0=min(...zs),z1=max(...zs)
 const o=addPad((x0+x1)/2,(z0+z1)/2,0,x1-x0,z1-z0,y,y,walk);o.poly=poly;return o
}
function inPoly(x,z,p){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [u,v]=p[i],[q,t]=p[j];if((v>z)!=(t>z)&&x<(q-u)*(z-v)/(t-v)+u)b=!b}return b}
function padHit(x,z){
 const L=cells.get(floor(x/32)*100000+floor(z/32));if(!L)return null
 let best=null
 for(const o of L){
  const dx=x-o.x,dz=z-o.z,f=dx*o.c+dz*o.s,r=dz*o.c-dx*o.s
  if(abs(f)>o.w||abs(r)>o.d||o.poly&&!inPoly(x,z,o.poly)||o.on&&!o.on())continue
  const y=o.y+(o.y1-o.y)*(f/o.w+1)/2
  if(o.upp&&!VAN.ok(y))continue   // Kevin 1.43: golv på övervåningen
  if(!best||y>best.y)best={y,o}
 }
 return best
}

// En byggarbetsplats i ett eget koordinatsystem: f längs vinkeln a, r åt sidan, h uppåt från y0.
function site(x,z,a,y0,D){
 const P=(f,r)=>pt(x,z,a,f,r)
 const b=(f,r,h,w,l,d,c,rx=0,rz=0,yaw=0,t)=>{const [u,v]=P(f,r),q=[u,y0+h,v,w,l,d,c,-(a+yaw),rx,rz];if(t)q.lov=t;BOX.push(q)}
 const s=(f,r,h,w,l,d,c,t)=>{const [u,v]=P(f,r),q=[u,y0+h,v,w,l,d,c,-a];if(t&&LOVPA()){if(t==='par'){const g=[...q];g.lov='gammal';BALL.push(g);t='lov'}q.lov=t;if(t!=='gammal'&&y0+h-l/2-heightAt(D,u,v)<.7)MARKBUSK.push([u,v,Math.max(w,d)*.72,.75])}else if(t==='lov'||t==='barr')return;BALL.push(q)}   // Oskar 0.249 (lov.js): t = 'lov' och 'barr' är de nya, 'gammal' de gamla, 'par' samma klump i båda
 const cyl=(f,r,h,rad,l,c,rx=0,rz=0,t)=>{if(t&&t!=='gammal'&&!LOVPA())return;const [u,v]=P(f,r),q=[u,y0+h,v,rad*2,l,rad*2,c,-a,rx,rz];if(t)q.lov=t;CYL.push(q)}
 const glass=(f,r,h,w,l,d)=>{const [u,v]=P(f,r);GLASS.push([u,y0+h,v,w,l,d,-a])}
 const solid=(f,r,w,d,yaw=0)=>{const [u,v]=P(f,r);D.fixtures.push([u,v,w,d,a+yaw])}
 const pad=(f,r,w,d,h,h1=h,yaw=0,walk=true)=>{const [u,v]=P(f,r);return addPad(u,v,a+yaw,w,d,y0+h,y0+h1,walk)}
 const sign=(t,f,r,h,w,l,face,bg,fg)=>{const [u,v]=P(f,r);SIGNS.push([t,u,y0+h,v,face*PI/2-a,w,l,bg,fg])}
 const ground=(f,r,h)=>heightAt(D,...P(f,r))-y0+(h||0)
 // Vägg längs f (r0===r1) eller längs r (f0===f1). Hål: [från,till,underkant,överkant]. side: utsidans riktning.
 function wall(f0,r0,f1,r1,h,c,holes=[],c2=null,side=1,t=.16,trim=0xffffff){
  const along=r0===r1,a0=along?min(f0,f1):min(r0,r1),a1=along?max(f0,f1):max(r0,r1),k=along?r0:f0
  const put=(m,len,y0,y1,off,th,col)=>along?b(m,k+off,(y0+y1)/2,len,y1-y0,th,col):b(k+off,m,(y0+y1)/2,th,y1-y0,len,col)
  const seg=(s0,s1,y0,y1,block)=>{
   if(s1-s0<.01||y1-y0<.01)return
   const m=(s0+s1)/2,len=s1-s0
   if(c2){put(m,len,y0,y1,side*t/4,t/2,c);put(m,len,y0,y1,-side*t/4,t/2,c2)}else put(m,len,y0,y1,0,t,c)
   if(block)along?solid(m,k,len,t+.04):solid(k,m,t+.04,len)
  }
  let at=a0
  for(const [h0,h1,y0,y1,kind] of [...holes].sort((p,q)=>p[0]-q[0])){
   seg(at,h0,0,h,true);seg(h0,h1,0,y0,y0>.3);seg(h0,h1,y1,h,false);at=h1
   const m=(h0+h1)/2,len=h1-h0
   if(y0>.05&&kind!=='open'){
    // fönster: glas och vita karmar på båda sidor
    along?glass(m,k,(y0+y1)/2,len-.08,y1-y0-.08,.03):glass(k,m,(y0+y1)/2,.03,y1-y0-.08,len-.08)
    for(const o of [-1,1]){
     const q=o*(t/2+.02)
     put(m,len+.1,y0-.06,y0+.02,q,.05,trim);put(m,len+.1,y1-.02,y1+.06,q,.05,trim)
     along?b(h0,k+q,(y0+y1)/2,.07,y1-y0,.05,trim):b(k+q,h0,(y0+y1)/2,.05,y1-y0,.07,trim)
     along?b(h1,k+q,(y0+y1)/2,.07,y1-y0,.05,trim):b(k+q,h1,(y0+y1)/2,.05,y1-y0,.07,trim)
     if(len>1.1)along?b(m,k+q,(y0+y1)/2,.05,y1-y0,.04,trim):b(k+q,m,(y0+y1)/2,.04,y1-y0,.05,trim)
    }
    along?b(m,k+side*(t/2+.1),y0-.03,len+.14,.05,.2,trim):b(k+side*(t/2+.1),m,y0-.03,.2,.05,len+.14,trim)
   }else if(kind!=='open'){
    for(const o of [-1,1]){const q=o*(t/2+.02);along?b(h0+.04,k+q,y1/2,.08,y1,.05,trim):b(k+q,h0+.04,y1/2,.05,y1,.08,trim);along?b(h1-.04,k+q,y1/2,.08,y1,.05,trim):b(k+q,h1-.04,y1/2,.05,y1,.08,trim);put(m,len,y1,y1+.08,q,.05,trim)}
   }
  }
  seg(at,a1,0,h,true)
 }
 // Dörrblad som går att öppna. Gångjärnet sitter vid (f,r) och bladet går längs f (along) eller längs r.
 function door(f,r,along,w,h,c,swing=1,knob=0xc9b27a,glassTop=false){
  const [u,v]=P(f,r),th=a+(along?0:PI/2)
  const o={x:u,z:v,y:y0,th,w,h,c,swing,open:0,target:0,knob,glassTop,cx:0,cz:0}
  const [mx,mz]=P(along?f+w/2:f,along?r:r+w/2);o.cx=mx;o.cz=mz
  doors.push(o);return o
 }
 // Ett golv som räknas som inomhus (då byter kameran till förstaperson).
 const room=(f,r,w,d)=>{const [u,v]=P(f,r);inside.push({x:u,z:v,c:cos(a),s:sin(a),w:w/2,d:d/2})}
 const light=(f,r,h,col=0xffd9a8,i=1)=>{const [u,v]=P(f,r);LIGHTS.push([u,y0+h,v,col,i])}
 // Tak med åsen längs L (vriden yaw från f), takfoten på höjden h. i0 och i1: hur långt in åsen börjar i varje ände
 // (0 = rak gavel i färgen end, större = valmat tak).
 function roof(f,r,h,L,W,rise,i0,i1,col,end=col,yaw=0){
  const Q=(df,dr,y)=>{const [u,v]=P(f+df*cos(yaw)-dr*sin(yaw),r+df*sin(yaw)+dr*cos(yaw));return [u,y0+y,v]}
  const e0=Q(-L/2,-W/2,h),e1=Q(L/2,-W/2,h),e2=Q(L/2,W/2,h),e3=Q(-L/2,W/2,h),k0=Q(-L/2+i0,0,h+rise),k1=Q(L/2-i1,0,h+rise)
  POLY.push([col,[...e0,...e1,...k1,...e0,...k1,...k0,...e2,...e3,...k0,...e2,...k0,...k1]])
  POLY.push([i0>0?col:end,[...e3,...e0,...k0]]);POLY.push([i1>0?col:end,[...e1,...e2,...k1]])
 }
 // Sned platta (fyra hörn [f,r,h]), till exempel en markis
 const quad=(q,col)=>{const p=q.map(([f,r,h])=>{const [u,v]=P(f,r);return [u,y0+h,v]});POLY.push([col,[...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]]])}
 // Fönster: glas, vita karmar och spröjs. perpF: väggen står vinkelrätt mot f (fönstret går längs r). k: utsidans riktning.
 function win(perpF,N,T,h0,h1,w,k,bars=0,col=0x4f6b7a){
  const B=(n,t,h,dn,dh,dt,c)=>perpF?b(n,t,h,dn,dh,dt,c):b(t,n,h,dt,dh,dn,c),o=N+k*.07,m=(h0+h1)/2
  B(N+k*.03,T,m,.05,h1-h0,w,col)
  for(const q of [h0,h1])B(o,T,q,.06,.08,w+.14,0xffffff)
  for(const q of [T-w/2,T+w/2])B(o,q,m,.06,h1-h0,.08,0xffffff)
  if(w>1)B(o,T,m,.05,h1-h0,.05,0xffffff)
  for(let j=1;j<=bars;j++)B(o,T,h0+(h1-h0)*j/(bars+1),.05,.05,w,0xffffff)
 }
 // Isak 0.59: ytor som lyser av sig själva (lysrör, tak i butiker): ingen skugga, samma färg från alla håll
 const glow=(f,r,h,w,l,d,c)=>{const [u,v]=P(f,r);GLOW.push([u,y0+h,v,w,l,d,c,-a])}
 return {P,b,s,cyl,glass,solid,pad,wall,door,room,light,sign,ground,roof,win,quad,glow,x,z,a,y0}
}
// Lägsta och högsta marken under en rektangel (provas varje halvmeter, så att backen aldrig sticker upp genom golvet).
function span(D,x,z,a,w,d){
 let lo=Infinity,hi=-Infinity
 for(let f=-w/2;f<=w/2+.01;f+=.5)for(let r=-d/2;r<=d/2+.01;r+=.5){const y=heightAt(D,...pt(x,z,a,f,r));lo=min(lo,y);hi=max(hi,y)}
 return [lo,hi]
}
const area=(p,y,c)=>GROUND.push([p,y,c])
const rectP=(x,z,a,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>pt(x,z,a,i*w/2,j*d/2))
const decal=(x,z,a,w,d,y,c)=>area(rectP(x,z,a,w,d),y,c)

// ---------------------------------------------------------------- färger
const WHITE=0xf6f4ee,TRIM=0xffffff,ROOF=0x2b2e33,PLINTH=0x8f8b83,DECK=0xb58c63,DECK2=0xa47d58,INT=0xebe4d9,CEIL=0xf7f4ee
const FLOOR=0xbb8f63,TILE=0x8d8f8e,DARKWOOD=0x473932,GREIGE=0xb8ab99,TOP=0x58524e,BLACK=0x1f2124,SOFA=0x7e817f,NAVY=0x24395a
const LEAF=0x4c5a4b,BRASS=0xc6a868,RAILC=0xf7f7f3

// ---------------------------------------------------------------- Isaks hus (Blåsenbergsvägen 19)
// Huvudhuset: 1,5 plan från 1989, vit panel, svart tak, altan med balkong mot sjön (sydväst) och veranda med entré.
// Planlösning efter mäklarens ritning: vardagsrum med kamin och burspråk, kök med köksö, badrum, sovrum och kontor.
function mainHouse(D){
 const x=-1167.5,z=-1359.84,a=2.353,hl=7.95,hw=4.7
 const [lo,hi]=span(D,x,z,a,2*hl+.5,2*hw+.5),y0=hi+.3,deep=y0-lo+.4
 const S=site(x,z,a,y0,D),{b,s,cyl,glass,wall,door,solid,pad,room,light,ground}=S
 const H1=3.1,rise=hw*Math.tan(40*PI/180),pitch=atan2(rise,hw),slope=hypot(hw,rise)
 // grund, golv och tak inomhus
 b(0,0,-.1-deep/2,2*hl+.12,deep,2*hw+.12,PLINTH);b(0,0,-.06,2*hl-.1,.12,2*hw-.1,FLOOR)
 b(-3.11,2.94,.01,3.1,.02,3.45,TILE)
 b(0,0,2.52,2*hl-.1,.1,2*hw-.1,CEIL)
 pad(0,0,2*hl,2*hw,0);room(0,0,2*hl,2*hw)
 // ytterväggar (vit panel ute, ljus vägg inne)
 const ext=(f0,r0,f1,r1,holes,side)=>wall(f0,r0,f1,r1,H1,WHITE,holes,INT,side,.2)
 ext(-hl,-hw,1.71,-hw,[[-2.04,-.86,0,2.1],[-6.4,-3.9,.8,2.05]],-1)
 ext(6.45,-hw,hl,-hw,[],-1)
 ext(-hl,hw,hl,hw,[[-.2,1.97,1.05,2.05],[-3.03,-1.78,1.3,2.0],[-6.5,-4.8,.9,2.05]],1)
 ext(hl,-hw,hl,hw,[[-2.53,.27,.45,2.15],[.27,1.53,0,2.15]],1)
 ext(-hl,-hw,-hl,hw,[[-3.4,-2.2,1.2,2.0],[2.4,3.6,1.2,2.0]],-1)
 // burspråket i vardagsrummet
 for(const [f0,r0,f1,r1] of [[1.71,-hw,2.76,-5.73],[5.33,-5.73,6.45,-hw]]){
  const m=[(f0+f1)/2,(r0+r1)/2],len=hypot(f1-f0,r1-r0),yaw=atan2(r1-r0,f1-f0)
  b(m[0],m[1],H1/2-.3,len,H1-.6,.2,WHITE,0,0,yaw);solid(m[0],m[1],len,.24,yaw)
 }
 wall(2.76,-5.73,5.33,-5.73,H1-.6,WHITE,[[2.95,5.15,.5,2.1]],INT,-1,.2)
 b(4.05,-5.2,H1-.55,4.2,.12,1.4,ROOF);b(4.05,-5.2,-.06,3.5,.12,1.1,FLOOR)
 // innerväggar
 const iw=(f0,r0,f1,r1,holes=[])=>wall(f0,r0,f1,r1,2.5,INT,holes,null,1,.12)
 iw(-2.99,-hw,-2.99,1.27,[[-1.65,-.53,0,2.05,'open']])
 iw(-1.55,-.07,-1.55,hw)
 iw(-4.67,1.17,-1.55,1.17,[[-2.83,-1.64,0,2.05,'open']])
 iw(-4.67,1.17,-4.67,hw)
 iw(-hl,1.17,-4.67,1.17,[[-6.18,-5.07,0,2.05,'open']])
 // dörrar: entrén (vit med fönster), altandörren och badrumsdörren
 door(-2.04,-hw,true,1.18,2.1,0xf5f3ee,1,BRASS,true)
 door(hl,.27,false,1.26,2.15,0xf5f3ee,-1,BRASS,true)
 door(-1.64,1.17,true,-1.19,2.05,0xf1efe9,1,0x9a9a9a)
 // kamin med mönstrad tapet runt (mörka blad)
 b(7.3,-3.5,1.25,.95,2.5,1.95,LEAF);solid(7.3,-3.5,.95,1.95)
 b(6.81,-3.5,.62,.05,.52,.72,0xff9a3c);b(6.8,-3.5,.62,.04,.64,.84,BLACK)
 b(6.4,-3.5,.03,.75,.05,1.4,0x6d6f72)
 for(const r of [-4.25,-2.75])for(const f of [2.2,3.4])b(f,r,.002,.5,.004,.5,LEAF)
 // trappan upp (övervåningen nås inte än)
 for(let i=0;i<12;i++){const r=-1.62-i*.24,h=.11+i*.205;b(.36,r,h/2,1.75,h,.25,i%2?0xc9a57c:0xc19c73)}
 b(.36,-1.5,1.05,.06,2.1,.06,TRIM);b(1.22,-3,1.55,.05,.05,3.1,TRIM,-.65)
 solid(.36,-3,1.78,2.95)
 // köket: ljusa luckor, mörka högskåp, köksö med vinkyl, svart fläkt
 b(1.645,4.27,.43,6.19,.86,.62,GREIGE);b(1.645,4.27,.885,6.19,.05,.68,TOP);solid(1.645,4.27,6.19,.66)
 b(3,4.27,.915,.78,.012,.56,BLACK);b(3,4.4,1.72,.75,.5,.38,BLACK);b(3,4.55,2.1,.22,.5,.12,BLACK)
 b(.36,4.3,.905,.75,.02,.46,0xb9bec4);b(.36,4.48,1.1,.04,.35,.04,0x2a2a2a)
 b(-1.14,1.7,1.15,.62,2.3,3.54,DARKWOOD);solid(-1.14,1.7,.66,3.54)
 for(let r=0;r<3.5;r+=.11)b(-.82,r,1.15,.02,2.25,.03,0x3a2d27)
 b(-.81,2.55,1.35,.02,.5,.56,0x111214);b(-.81,2.55,.75,.02,.5,.56,0x111214)
 b(2.565,1.04,.46,1.85,.92,1.55,0x8c8178);b(2.565,1.04,.95,1.95,.06,1.68,0x9c938c);solid(2.565,1.04,1.95,1.68)
 b(2.565,.27,.43,.58,.8,.02,0x15171a);b(2.565,.265,.43,.5,.7,.01,0x3b2526)
 for(const f of [1.95,3.15]){cyl(f,-.1,.35,.18,.04,0xd8cfc2);cyl(f,-.1,.17,.03,.34,BLACK)}
 for(const f of [2.1,2.57,3.04])s(f,1.04,1.95,.24,.24,.24,BRASS)
 // vardagsrum: grå soffa, soffbord, rutig fåtölj, runt matbord med svarta stolar
 b(4.05,-2.5,.24,.95,.48,3.1,SOFA);b(3.62,-2.5,.6,.2,.75,3.1,SOFA);b(4.95,-1.2,.24,2.2,.48,.95,SOFA);b(4.95,-.78,.6,2.2,.75,.2,SOFA)
 for(const r of [-3.55,-2.5,-1.45])b(4.1,r,.55,.75,.18,.95,0x8d908e)
 solid(4.3,-2.2,1.6,3.3)
 b(5.6,-2.6,.005,2.6,.01,2.4,0xd6ccbd);cyl(5.6,-2.7,.38,.42,.04,0x6e5a46);cyl(5.6,-2.7,.18,.06,.36,BLACK)
 b(6.75,-.5,.3,.8,.45,.8,0x9a9183);b(7.05,-.5,.65,.2,.6,.8,0x9a9183);solid(6.8,-.5,.85,.85)
 cyl(6.1,2.3,.74,.55,.04,0x26282b);cyl(6.1,2.3,.37,.05,.72,BLACK);solid(6.1,2.3,1.1,1.1)
 for(const t of [0,1.57,3.14,4.71]){const f=6.1+cos(t)*.85,r=2.3+sin(t)*.85;b(f,r,.45,.42,.05,.42,BLACK);b(f+cos(t)*.2,r+sin(t)*.2,.72,.04,.5,.42,BLACK,0,0,t)}
 for(const [f,r] of [[3.4,-5.3],[5,-5.3],[7.5,3.9],[-.2,-4.25]]){cyl(f,r,.2,.18,.4,0xd8d2c8);s(f,r,.75,.6,.7,.6,0x4f7d3a)}
 s(6.1,2.3,2.05,.35,.35,.35,0xe9dfc9);s(4.5,-2.5,2.1,.4,.25,.4,0xe9dfc9)
 // hallen: hatthylla, skobänk, rund spegel och matta
 b(-1.9,-3.5,.005,1.6,.01,1.1,0x6b6156);b(-2.85,-3.8,.22,.35,.44,1.1,0x3f3f40);b(-2.92,-4.2,1.6,.04,.05,.9,BLACK)
 cyl(-2.92,-2.7,1.45,.32,.02,0x9b8a65,0,PI/2)
 // sovrummet: säng med marinblått överkast, sängbord
 b(-6.83,-1.7,.22,2.05,.42,1.7,0xdcd5c9);b(-6.73,-1.7,.48,1.85,.12,1.66,NAVY);b(-7.82,-1.7,.75,.08,1,1.75,0xcdc3b5)
 for(const r of [-2.15,-1.25])s(-7.5,r,.6,.35,.16,.55,0x2f4a70)
 for(const r of [-3.1,-.3]){b(-7.6,r,.25,.42,.5,.42,0xe4dfd6);s(-7.6,r,.72,.2,.25,.2,0xfff1d8)}
 solid(-6.83,-1.7,2.1,1.75)
 b(-3.5,-3.6,1,.6,2,1.8,0xeeebe5);solid(-3.5,-3.6,.6,1.8)
 // kontoret: skrivbord med två skärmar
 b(-7.45,3.0,.74,.7,.04,1.7,0xd7c5a4);for(const r of [2.25,3.75])b(-7.45,r,.36,.6,.72,.04,BLACK)
 for(const r of [2.6,3.4])b(-7.65,r,1.05,.04,.38,.62,0x111214)
 b(-6.85,3,.48,.5,.06,.5,BLACK);b(-6.62,3,.8,.06,.6,.48,BLACK);solid(-7.4,3,.8,1.75)
 // badrummet: toalett, duschhörna, svart kommod med spegel
 b(-2.1,2.62,.22,.55,.44,.38,0xf4f4f2);b(-2.1,2.4,.6,.55,.5,.16,0xf4f4f2);solid(-2.1,2.6,.6,.45)
 glass(-3.66,2.48,1.05,1.26,2.0,.02);glass(-3.03,1.9,1.05,.02,2.0,1.26)
 b(-4.15,3.6,.55,.5,.5,1,0x1d1f22);b(-4.15,3.6,.82,.52,.04,1.02,0xf0f0ee);b(-4.55,3.6,1.6,.02,.7,.6,0xbcd0d8);solid(-4.15,3.6,.55,1.05)
 // takets insida syns inte: vind och övervåning är stängd
 // ute: ytterväggar till takfoten, sadeltak 40 grader, balkong mot sjön
 for(const side of [-1,1]){
  b(1.45,side*hw/2,H1+rise/2,2*hl+3.5,.24,slope+1.0,ROOF,pitch*side)
  b(1.45,side*(hw+.42),H1-.08,2*hl+3.5,.2,.1,TRIM)
  for(const f of [-hl-.33,hl+3.18])b(f,side*hw/2,H1+rise/2+.03,.1,.28,slope+1.0,TRIM,pitch*side)
 }
 for(let j=0;j<16;j++)b(0,0,H1+rise*(j+.5)/16,2*hl,rise/16+.03,2*hw*(1-(j+.79)/16),WHITE)
 b(1.45,0,H1+rise+.08,2*hl+3.55,.14,.3,ROOF)
 b(7.3,-3.4,H1+1.6,.75,3.4,.75,0xeeeeea);b(7.3,-3.4,H1+3.35,.9,.12,.9,BLACK)
 // balkongen (ovanpå altanen) med glasdörr i gaveln
 b(hl+1.55,0,2.77,3.1,.22,2*hw,DECK);b(hl+1.55,0,2.65,3.1,.02,2*hw,CEIL)
 glass(hl+.02,0,3.9,.03,2.0,.9);for(const r of [-2,2])glass(hl+.02,r,4.1,.03,1.1,1.0)
 for(const r of [-.5,.5])b(hl+.05,r,3.9,.06,2.05,.07,TRIM)
 const rail=(f0,r0,f1,r1,h,n=true)=>{
  const along=abs(r1-r0)<1e-6,len=hypot(f1-f0,r1-r0),mf=(f0+f1)/2,mr=(r0+r1)/2
  along?b(mf,mr,h+.95,len,.07,.09,RAILC):b(mf,mr,h+.95,.09,.07,len,RAILC)
  along?b(mf,mr,h+.1,len,.06,.06,RAILC):b(mf,mr,h+.1,.06,.06,len,RAILC)
  for(let t=0;t<=len;t+=.13){const f=along?min(f0,f1)+t:f0,r=along?r0:min(r0,r1)+t;b(f,r,h+.52,.035,.8,.035,RAILC)}
  if(n)along?solid(mf,mr,len,.12):solid(mf,mr,.12,len)
 }
 rail(hl+3.05,-hw,hl+3.05,hw,2.88,false);rail(hl,hw,hl+3.05,hw,2.88,false);rail(hl,-hw,hl+3.05,-hw,2.88,false)
 // altanen och verandan (på stolpar, marken sluttar mot sjön)
 b(hl+1.5,-1.45,-.08,3.0,.16,2*hw+2.9,DECK);b(0,-hw-1.45,-.08,2*hl,.16,2.9,DECK)
 for(let r=-hw-2.8;r<hw;r+=.22)b(hl+1.5,r,.005,2.95,.012,.02,DECK2)
 pad(hl+1.5,-1.45,3.0,2*hw+2.9,0);pad(0,-hw-1.45,2*hl,2.9,0)
 // trädäcket fram till attefallshuset, i samma höjd som altanen, på stolpar ner till marken
 {const f0=-4.65,r0=-9.75,L=7.4,W=4.4
  b(f0,r0,-.08,L,.16,W,DECK);for(let f=f0-L/2+.1;f<f0+L/2;f+=.2)b(f,r0,.005,.02,.012,W-.05,DECK2)
  for(const f of [f0-L/2+.3,f0,f0+L/2-.3])for(const r of [r0-W/2+.3,r0+W/2-.3]){const g=ground(f,r);b(f,r,(g-.16)/2,.14,max(.1,-.16-g),.14,0x6b5a45)}
  b(f0,r0-W/2+.04,-.3,L,.3,.06,DECK);pad(f0,r0,L,W,0)}
 rail(hl+3.0,-hw-2.9,hl+3.0,hw,0);rail(hl,hw,hl+3.0,hw,0)
 rail(-hl,-hw-2.9,hl+3.0,-hw-2.9,0);rail(-hl,-hw-2.9,-hl,-hw-2.55,0)
 for(let f=-hl;f<=hl+3.01;f+=2.65){b(f,-hw-2.85,1.5,.16,3.0,.16,TRIM);const g=ground(f,-hw-2.85);if(g<-.2)b(f,-hw-2.85,g/2,.2,-g,.2,TRIM)}
 for(const r of [-hw-2.85,0,hw-.1]){b(hl+2.95,r,1.4,.18,2.8,.18,TRIM);b(hl+2.95,r,4.2,.16,2.6,.16,TRIM);const g=ground(hl+2.95,r);if(g<-.2)b(hl+2.95,r,g/2,.22,-g,.22,TRIM)}
 for(const [f,r,w,d] of [[hl+3.0,-1.45,0,2*hw+2.9],[0,-hw-2.9,2*hl+6,0]]){
  const lo=min(ground(f,r),ground(f+w/2,r+d/2),ground(f-w/2,r-d/2))
  if(lo<-.25)b(f,r,lo/2-.08,max(w,.06),-lo-.1,max(d,.06),0xe5e1d7)
 }
 b(1.45,-hw-1.5,H1-.15,2*hl+3.1,.14,3.3,ROOF,-.1)
 // trappan från verandan ner till gruset
 const gs=ground(-hl-2.4,-hw-2)
 for(let i=0;i<6;i++){const t=(i+.5)/6,h=gs*t;b(-hl-t*2.4,-hw-2,h-.06,.42,.14,1.6,DECK)}
 pad(-hl-1.2,-hw-2,2.4,1.6,gs,0)
 rail(-hl-2.4,-hw-2.85,-hl,-hw-2.85,gs/2,false)
 // lampor inne och ute
 light(3.5,-.5,2.25);light(-5.2,-1.5,2.25,0xffe6c4,.6)
 s(-1.45,-hw-.3,2.3,.18,.25,.18,0xfff4d0)
 return S
}

// Gästhuset: rött plåttak, vit panel, stengrund, altan mot gruset och egen trappa.
function guestHouse(D){
 const x=-1152.63,z=-1353.55,a=3.956,hl=5,hw=3.5
 const [lo,hi]=span(D,x,z,a,2*hl+.5,2*hw+.5),y0=hi+.55,deep=y0-lo+.4
 const S=site(x,z,a,y0,D),{b,s,cyl,glass,wall,door,solid,pad,room,light,ground}=S
 const H1=2.6,rise=hw*Math.tan(27*PI/180),pitch=atan2(rise,hw),slope=hypot(hw,rise),RED=0xb6352c
 b(0,0,-.1-deep/2,2*hl+.12,deep,2*hw+.12,0x8d897f);b(0,0,-.06,2*hl-.1,.12,2*hw-.1,0x9c7a58)
 b(-2.65,1.55,.01,4.3,.02,3.4,TILE)
 b(0,0,2.45,2*hl-.1,.1,2*hw-.1,CEIL)
 pad(0,0,2*hl,2*hw,0);room(0,0,2*hl,2*hw)
 const ext=(f0,r0,f1,r1,holes,side)=>wall(f0,r0,f1,r1,H1,WHITE,holes,INT,side,.18)
 ext(-hl,-hw,hl,-hw,[[3.1,4.27,.8,2.0],[1.78,2.98,.8,2.0],[.5,1.6,0,2.05],[-.17,.35,1.1,1.9],[-3.5,-1.67,1.05,1.95]],-1)
 ext(-hl,hw,hl,hw,[[-1.8,-.84,1.4,2.0],[-3.8,-2.8,1.4,2.0]],1)
 ext(hl,-hw,hl,hw,[[-1,1,.9,2.0]],1)
 ext(-hl,-hw,-hl,hw,[],-1)
 const iw=(f0,r0,f1,r1,holes=[])=>wall(f0,r0,f1,r1,2.4,INT,holes,null,1,.12)
 iw(-.38,.8,1.19,.8);iw(1.19,.7,1.19,hw,[[1.06,2.09,0,2.0,'open']])
 iw(-.45,-.2,-.45,hw);iw(-hl,-.2,-.45,-.2,[[-2.83,-1.84,0,2.0,'open']])
 door(.5,-hw,true,1.1,2.05,0xf3f1ec,1,BRASS,true)
 // täljstenskamin
 cyl(.09,.13,.7,.3,1.4,0x8a8e88);cyl(.09,.13,1.9,.08,1.1,BLACK);b(.0,.13,.6,.02,.35,.3,0xff9a3c);solid(.09,.13,.65,.65)
 // köket (vitt med kyl/frys), allrum med säng och matbord, klädkammare, badrum med tvättmaskin
 b(-2.2,-2.95,.44,3.65,.88,.6,0xe9e6e0);b(-2.2,-2.95,.9,3.65,.04,.64,0x6d5a48);solid(-2.2,-2.95,3.65,.64)
 b(-.75,-2.95,1.0,.7,2.0,.62,0xdcdcdc)
 b(-4.42,-1.8,.44,.6,.88,2.9,0xe9e6e0);b(-4.42,-1.8,.9,.64,.04,2.9,0x6d5a48);solid(-4.42,-1.8,.64,2.9)
 b(2.9,1.6,.25,2.0,.5,1.6,0xe6e1d8);b(2.9,1.6,.52,1.9,.1,1.55,0x8e9381);b(3.9,1.6,.7,.08,.9,1.6,0x6f5a48);solid(2.9,1.6,2.05,1.65)
 b(2.6,-1.5,.74,1.6,.04,.9,0xc49a68);for(const [f,r] of [[2.0,-2.1],[3.2,-2.1],[2.0,-.9],[3.2,-.9]]){b(f,r,.45,.42,.05,.42,0xc07a45);b(f,r+(r<-1.5?-.2:.2),.75,.42,.5,.04,0xc07a45)}
 solid(2.6,-1.5,1.65,.95)
 b(-1.3,-1.05,.005,1.6,.01,1.2,0xbfb7aa)
 b(-3.7,2.75,.45,.62,.9,.62,0xf2f2f2);b(-3.0,2.75,.45,.62,.9,.62,0xf2f2f2);solid(-3.35,2.75,1.3,.65)
 b(-4.55,1.4,.22,.5,.44,.38,0xf4f4f2);solid(-4.55,1.4,.5,.42)
 b(-4.45,.6,.5,.5,.9,.9,0xc4925d);b(-4.45,.6,.95,.52,.04,.92,0xf0f0ee);solid(-4.45,.6,.55,.92)
 glass(-4.0,3.0,1.05,.02,2,1);glass(-3.5,2.5,1.05,1,2,.02)
 // ute: rött plåttak med falsar, skorsten, stengrund mot gruset
 for(const side of [-1,1]){
  b(0,side*hw/2,H1+rise/2,2*hl+.7,.16,slope+.9,RED,pitch*side)
  for(let f=-hl-.3;f<=hl+.3;f+=.5)b(f,side*hw/2,H1+rise/2+.09,.04,.04,slope+.88,0x9a2a22,pitch*side)
  b(0,side*(hw+.38),H1-.06,2*hl+.7,.16,.08,TRIM)
  for(const f of [-hl-.36,hl+.36])b(f,side*hw/2,H1+rise/2+.03,.09,.22,slope+.9,TRIM,pitch*side)
 }
 for(let j=0;j<12;j++)b(0,0,H1+rise*(j+.5)/12,2*hl,rise/12+.03,2*hw*(1-(j+.79)/12),WHITE)
 b(.09,.13,H1+rise,.7,2.2,.7,0x9a4a36);b(.09,.13,H1+rise+1.15,.85,.1,.85,BLACK)
 // altanen längs långsidan
 b(1.17,-5.31,-.08,11.1,.16,3.62,DECK);for(let f=-4.3;f<6.7;f+=.2)b(f,-5.31,.005,.02,.012,3.6,DECK2)
 pad(1.17,-5.31,11.1,3.62,0)
 const dl=ground(1.17,-7.1)
 if(dl<-.2)b(1.17,-7.1,dl/2,11.1,-dl,.3,0x87837a)
 for(const [f0,r0,f1,r1] of [[6.72,-7.12,-4.37,-7.12],[6.72,-7.12,6.72,-3.5],[-4.37,-7.12,-4.37,-5.0]]){
  const along=abs(r1-r0)<1e-6,len=hypot(f1-f0,r1-r0),mf=(f0+f1)/2,mr=(r0+r1)/2
  along?b(mf,mr,.95,len,.07,.09,RAILC):b(mf,mr,.95,.09,.07,len,RAILC)
  for(let t=0;t<=len;t+=.14){const f=along?min(f0,f1)+t:f0,r=along?r0:min(r0,r1)+t;b(f,r,.5,.035,.8,.035,RAILC)}
  along?solid(mf,mr,len,.12):solid(mf,mr,.12,len)
 }
 for(const [f,r] of [[4.5,-6],[3.4,-6],[-2.5,-6.2]])b(f,r,.4,.6,.8,.6,0x4c4f52)
 const gs=ground(-4.97,-4.22)
 for(let i=0;i<5;i++){const t=(i+.5)/5;b(-4.37-t*1.2,-4.22,gs*t-.06,.3,.14,1.4,0x9a9690)}
 pad(-4.97,-4.22,1.2,1.4,gs,0)
 light(1.5,0,2.2,0xffdcae,.8)
 return S
}

// Garaget med laddbox, attefallshuset framför berget, berget med trätrappan, grusplanen, staket och grind.
function lot(D){
 // grusplanen och uppfarten
 area([[-1187,-1322],[-1179,-1331],[-1170,-1341],[-1160,-1345],[-1146,-1341],[-1133,-1331],[-1136,-1317],[-1148,-1313],[-1166,-1314],[-1178,-1316]],.05,0xa8998a)
 area([[-1200,-1327],[-1188,-1318],[-1183,-1326],[-1193,-1334]],.05,0xa8998a)
 // gräsmattan ner mot vägen
 area([[-1196,-1338],[-1184,-1334],[-1172,-1344],[-1176,-1356],[-1186,-1368],[-1200,-1358]],.035,0x6f9a45)
 // garaget: vitt, mörkbrunt tak, trädäck med stolar framför
 {
  const x=-1140.5,z=-1323.5,a=.814,[lo,hi]=span(D,x,z,a,8.6,6.2),y0=hi+.1,S=site(x,z,a,y0,D),{b,s,solid,wall}=S
  b(0,0,-.1-(y0-lo+.3)/2,8.6,y0-lo+.3,6.2,PLINTH);b(0,0,1.25,8.4,2.5,6,WHITE);solid(0,0,8.6,6.2)
  const rise=1.4,pitch=atan2(rise,3)
  for(const side of [-1,1])b(0,side*1.5,2.5+rise/2,9,.16,hypot(3,rise)+.6,0x4a2f26,pitch*side)
  for(let j=0;j<8;j++)b(0,0,2.5+rise*(j+.5)/8,8.4,rise/8+.02,6*(1-(j+.79)/8),WHITE)
  b(0,-3.03,1.1,2.6,2.2,.05,0xe8e8e4);for(let h=.3;h<2.2;h+=.36)b(0,-3.06,h,2.5,.03,.02,0xcfcfcb)
  b(3.2,-3.03,1.35,.25,.38,.08,0x2c2f33);b(3.2,-3.08,1.35,.12,.12,.02,0x4ccf5a)
  for(const f of [-2.6,2.4])for(const k of [-1,1])b(f,k*3.03,1.5,.9,1,.05,0x7aa0b0)
  b(-6.3,-.5,-.06,4.2,.16,4.6,DECK);S.pad(-6.3,-.5,4.2,4.6,0)
  for(const [f,r] of [[-6.8,-1.4],[-5.6,-1.4]]){b(f,r,.35,.65,.7,.65,0x6b5d4c)}
  b(-6.2,-.2,.4,.9,.05,.9,0x3a3c3f)
 }
 // attefallshuset med glasdörrar och trädäck
 {
  const x=-1181.63,z=-1370.39,a=.343+PI,[lo,hi]=span(D,x,z,a,6.2,4.6),y0=hi+.25,S=site(x,z,a,y0,D),{b,solid,wall,door,pad,room}=S
  b(0,0,-.1-(y0-lo+.3)/2,6.2,y0-lo+.3,4.6,PLINTH);b(0,0,-.05,6,.1,4.4,0xc6a57e)
  wall(-3,-2.2,3,-2.2,2.9,WHITE,[[-2.4,-1.0,.6,2.3],[-.6,.5,0,2.2],[.9,2.5,.6,2.3]],INT,-1,.16)
  wall(-3,2.2,3,2.2,2.6,WHITE,[[-1,1,1.2,2.1]],INT,1,.16)
  wall(-3,-2.2,-3,2.2,2.75,WHITE,[[-1.2,.4,.9,2.2]],INT,-1,.16);wall(3,-2.2,3,2.2,2.75,WHITE,[],INT,1,.16)
  b(0,-.15,2.95,6.7,.14,5.3,WHITE,-.065)
  b(0,-.15,2.82,5.9,.02,4.3,CEIL)
  door(-.6,-2.2,true,1.1,2.2,0xf8f8f6,1,BRASS,true)
  pad(0,0,6,4.4,0);room(0,0,6,4.4)
  b(0,-3.6,-.1,6.2,.18,2.6,DECK);pad(0,-3.6,6.2,2.6,0)
  for(let i=0;i<3;i++)b(.0,-5.1-i*.3,-.25-i*.18,1.8,.14,.32,DECK)
  b(1.6,1.0,.45,1.9,.5,.9,0xd8d0c2);b(-1.8,.6,.74,1.2,.04,.7,0xf0ece4);S.light(0,0,2.4,0xffe2b8,.5)
 }
 // berget: stora rundslipade granithällar med trätrappa och repräcke upp till toppen
 {
  const rocks=[[-1171,-1381,9,3.4,6,.3],[-1163,-1379,10,4.6,7,.1],[-1154,-1377,9,5.2,7.5,-.2],[-1145,-1374,8,4.2,6.5,.4],[-1137,-1371,7,3,5.5,.2],[-1158,-1384,9,4,7,.5],[-1149,-1383,8,3.6,6,.1]]
  for(const [x,z,w,h,d,a] of rocks){
   const y=heightAt(D,x,z)
   BALL.push([x,y+h*.28,z,w,h,d,0xc9c4ba,a]);BALL.push([x+1.2,y+h*.38,z-.8,w*.55,h*.5,d*.5,0xb8b3a8,a+.7])
   D.fixtures.push([x,z,w*.8,d*.75,-a])
  }
  const top=heightAt(D,-1155,-1377)+4.1
  const base=heightAt(D,-1151,-1368)
  const n=14,sa=atan2(-6.5,-3),sl=hypot(3,6.5),ca=cos(sa),sn=sin(sa)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,x=-1151+ca*sl*t,z=-1368+sn*sl*t,y=base+(top-base)*t
   BOX.push([x,y-.06,z,sl/n+.02,.12,1.15,0x9d8466,-sa,0,0])
  }
  for(const k of [-1,1])for(let i=0;i<=n;i+=2){
   const t=i/n,x=-1151+ca*sl*t-sn*k*.6,z=-1368+sn*sl*t+ca*k*.6,y=base+(top-base)*t
   CYL.push([x,y+.45,z,.1,.9,.1,0x7b6a55,0,0,0])
   if(i<n)BOX.push([x+ca*sl/n,y+(top-base)/n+.85,z+sn*sl/n,hypot(sl*2/n,(top-base)*2/n),.045,.045,0xd8c7a0,-sa,0,atan2(top-base,sl)])
  }
  addPad(-1151+ca*sl/2,-1368+sn*sl/2,sa,sl+.6,1.3,base,top,true,true).over=true
  addPad(-1155,-1377,sa,5,5,top,top).over=true
  BOX.push([-1155.6,top+.45,-1377.4,1.6,.08,.45,0x8a6b4c,-.3,0,0]);BOX.push([-1155.6,top+.22,-1377.4,1.5,.44,.08,0x5b4a3a,-.3,0,0])
 }
 // svart staket mot Blåsenbergsvägen med öppen smidesgrind
 {
  const line=[[-1201.4,-1362.6],[-1191.6,-1343.6],[-1186.2,-1333.4]],line2=[[-1180.6,-1323.8],[-1176,-1315.6]]
  for(const L of [line,line2])for(let i=1;i<L.length;i++){
   const [x,z]=L[i-1],[u,v]=L[i],a=atan2(v-z,u-x),l=hypot(u-x,v-z)
   for(let t=0;t<l;t+=.16){const X=x+cos(a)*t,Z=z+sin(a)*t,y=heightAt(D,X,Z);BOX.push([X,y+.55,Z,.1,1.1,.03,0x1c1d1f,-a,0,0])}
   for(let t=0;t<=l;t+=2.4){const X=x+cos(a)*t,Z=z+sin(a)*t,y=heightAt(D,X,Z);BOX.push([X,y+.6,Z,.1,1.25,.1,0x141516,-a,0,0])}
   D.fixtures.push([(x+u)/2,(z+v)/2,l,.15,a])
  }
  for(const [x,z,a] of [[-1186.2,-1333.4,-.25],[-1180.6,-1323.8,-1.9]]){
   const y=heightAt(D,x,z)
   for(let t=0;t<1.9;t+=.12)BOX.push([x+cos(a)*t,y+.75,z+sin(a)*t,.025,1.4,.025,0x1a1b1d,-a,0,0])
   BOX.push([x+cos(a)*.95,y+1.42,z+sin(a)*.95,1.9,.05,.05,0x1a1b1d,-a,0,0])
  }
 }
 // träd: tallar bakom berget, björk och lönn vid gräsmattan, buskar
 for(const p of [[-1170,-1390,15],[-1160,-1392,17],[-1148,-1390,16],[-1136,-1384,15],[-1128,-1376,14],[-1176,-1388,13],[-1142,-1395,18]])TREES.push([...p,0])
 for(const p of [[-1186,-1382,11]])TREES.push([...p,1])
 for(const [x,z] of [[-1174,-1345],[-1170,-1349],[-1160,-1348],[-1157,-1360],[-1185,-1375],[-1147,-1348]]){const y=heightAt(D,x,z);BALL.push([x,y+.45,z,1.5,1.1,1.4,0x5e7f3c,0])}
 labels.push(['Isaks hus',-1167,-1356])
}

// ---------------------------------------------------------------- Gåsholmen
// Träbron ut till ön (precis bred nog för en bil), spången dit och grusstigarna. Stugorna ritas som sommarstugor.
function gasholmen(D){
 const roads=[]
 const road=(p,w,name,dirt,hide)=>{const r=[p,w,name,0,dirt,0,p.slice(1).map(()=>30)];r.hide=hide;D.roads.push(r);roads.push(D.roads.length-1);return D.roads.length-1}
 const walk=road(GAS_WALK,3.2,'Spången till Gösholmen',1,true)
 const bridge=road(GAS_BRIDGE,3.0,'Gösholmsbron',1,true)
 for(const p of GAS_PATHS)road(p,3.0,'Gösholmen',1,false)
 const deckY=.78,lifted=new Set([walk,bridge]),old=D.tun
 D.tun=(id,x,z)=>lifted.has(id)?max(0,deckY-heightAt(D,x,z)):old?old(id,x,z):0
 // träbron och spången: plankor tvärs över, räcken på båda sidor och pålar ner i vattnet
 for(const [p,w] of [[GAS_WALK,3.2],[GAS_BRIDGE,3.0]])for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[u,v]=p[i],a=atan2(v-z,u-x),l=hypot(u-x,v-z),n=Math.ceil(l/.5),c=cos(a),s=sin(a)
  for(let j=0;j<n;j++){
   const t=l*(j+.5)/n,X=x+c*t,Z=z+s*t,y=max(deckY,heightAt(D,X,Z)+.05)
   BOX.push([X,y-.07,Z,l/n-.03,.14,w+.2,j%5?0xa8875f:0x9a7a55,-a,0,0])
  }
  for(const k of [-1,1]){
   for(let t=0;t<=l;t+=2.2){
    const X=x+c*t-s*k*(w/2+.05),Z=z+s*t+c*k*(w/2+.05),g=heightAt(D,X,Z),y=max(deckY,g+.05)
    BOX.push([X,y+.5,Z,.14,1,.14,0x7d6244,-a,0,0])
    if(g<deckY-.3)CYL.push([X,(y+g)/2-.5,Z,.3,y-g+1,.3,0x4c4033,0,0,0])
   }
   const X=x+c*l/2-s*k*(w/2+.05),Z=z+s*l/2+c*k*(w/2+.05)
   const y0=max(deckY,heightAt(D,x-s*k*w/2,z+c*k*w/2)+.05),y1=max(deckY,heightAt(D,u-s*k*w/2,v+c*k*w/2)+.05)
   BOX.push([X,(y0+y1)/2+.98,Z,l+.1,.1,.16,0x8f7250,-a,0,atan2(y1-y0,l)])
   BOX.push([X,(y0+y1)/2+.55,Z,l+.1,.08,.08,0x8f7250,-a,0,atan2(y1-y0,l)])
  }
 }
 // stugorna på ön: falurött, gult, vitt och grönt med vita knutar
 const cottages=[]
 for(const [i,h] of D.houses.entries()){
  // Kevins detaljerade hus (D.ny) får stå kvar som de är
  if(h.gone||D.ny?.[i]||!pip(h[0],h[1],GAS_ISLET))continue
  h.gone=true;cottages.push(h.slice(0,5));D.fixtures.push(h.slice(0,5))
 }
 return {walk,bridge,cottages}
}
function cottage([x,z,w,d,a],i,D){
 const [lo,hi]=span(D,x,z,a,w,d),y0=hi+.3,S=site(x,z,a,y0,D),{b}=S,long=w>=d
 const L=long?w:d,W=long?d:w,yaw=long?0:PI/2
 const col=[0x9b2e25,0x9b2e25,0xe8cd7a,0xf1efe8,0x6f8f6a,0x9b2e25,0x7f9fb6][i%7],roof=[0x3a3b3d,0x8c3126,0x2f3a35][i%3]
 const B=(f,r,h,w,l,d,c,rx=0)=>long?b(f,r,h,w,l,d,c,rx):b(r,f,h,d,l,w,c,0,-rx)
 B(0,0,-.05-(y0-lo+.3)/2,L+.1,y0-lo+.3,W+.1,0x7d7a73);B(0,0,1.15,L,2.3,W,col)
 const rise=W*.36,pitch=atan2(rise,W/2),len=hypot(W/2,rise)
 for(const side of [-1,1]){
  if(long)b(0,side*W/4,2.3+rise/2,L+.6,.14,len+.5,roof,pitch*side);else b(side*W/4,0,2.3+rise/2,len+.5,.14,L+.6,roof,0,-pitch*side)
 }
 for(let j=0;j<8;j++)B(0,0,2.3+rise*(j+.5)/8,L,rise/8+.02,W*(1-(j+.79)/8),col)
 for(const f of [-L/2,L/2])for(const r of [-W/2,W/2])B(f,r,1.15,.14,2.3,.14,TRIM)
 for(const k of [-1,1]){B(L*.22,k*(W/2+.02),1.35,.9,.9,.06,TRIM);B(L*.22,k*(W/2+.05),1.35,.72,.72,.03,0x34566a)}
 B(-L*.2,-W/2-.02,1,.95,2,.06,TRIM);B(-L*.2,-W/2-.05,1,.8,1.9,.04,col===0x9b2e25?0x2f5b3a:0x8c3126)
 B(-L*.2,-W/2-1.1,-.1,Math.min(L,4),.14,2,DECK)
 S.pad(...(long?[-L*.2,-W/2-1.1,Math.min(L,4),2]:[-W/2-1.1,-L*.2,2,Math.min(L,4)]),-.03)
}

// ---------------------------------------------------------------- bryggor
// Riktiga bryggor från kartan: en gångbrygga ut i vattnet och ofta ett litet fyrkantigt soldäck längst ut.
function piers(D,wet){
 const top=.635
 for(const pier of PIERS){
  const p=pier[1];if(!p||p.length<2)continue
  // Kevin: ledverket under Kvicksundsbron ritas redan nere vid vattnet i world.js – här gick det upp över bron
  if(Math.abs(p[0][0]+2.28)<.1&&Math.abs(p[0][1]+327)<.1)continue
  if(p[0][0]===42.89||p[0][0]===56.12)continue   // Oskar 0.194: bryggorna vid Stensjöpärlan byggs i stensjostrand.js
  let len=0;for(let i=1;i<p.length;i++)len+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])
  const width=len>60?2.2:1.5
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[u,v]=p[i],a=atan2(v-z,u-x),l=hypot(u-x,v-z),n=Math.ceil(l/.45)
   for(let j=0;j<n;j++){
    const t=l*(j+.5)/n,X=x+cos(a)*t,Z=z+sin(a)*t,y=max(top-.095,heightAt(D,X,Z)+.05)
    BOX.push([X,y,Z,l/n-.012,.19,width,j%4?0xbb9b73:0xc9a882,-a,0,0])
   }
   for(let t=1;t<l;t+=3.5)for(const k of [-1,1]){const X=x+cos(a)*t-sin(a)*k*(width/2-.1),Z=z+sin(a)*t+cos(a)*k*(width/2-.1);CYL.push([X,.1,Z,.2,1.2,.2,0x50493d,0,0,0])}
   addPad((x+u)/2,(z+v)/2,a,l+.3,width,top,top,true,true)
  }
  // fyrkantigt soldäck längst ut på de privata bryggorna
  if(len<48){
   const first=p[0],last=p.at(-1),out=wet(...last)||!wet(...first)?[last,p.at(-2)]:[first,p[1]]
   const [[x,z],[u,v]]=out,a=atan2(z-v,x-u),S=3.4,cx=x+cos(a)*S/2,cz=z+sin(a)*S/2
   if(wet(cx,cz)){
    for(let j=0;j<8;j++){const t=(j+.5)/8*S-S/2;BOX.push([cx+cos(a)*t,top-.095,cz+sin(a)*t,S/8-.01,.19,S,j%3?0xbb9b73:0xc9a882,-a,0,0])}
    for(const k of [-1,1])for(const m of [-1,1])CYL.push([cx+cos(a)*k*1.5-sin(a)*m*1.5,.1,cz+sin(a)*k*1.5+cos(a)*m*1.5,.22,1.2,.22,0x50493d,0,0,0])
    const lx=cx+cos(a)*1.72,lz=cz+sin(a)*1.72
    for(const m of [-.25,.25])BOX.push([lx-sin(a)*m,.55,lz+cos(a)*m,.06,1.3,.06,0xbec9c8,-a,0,0])
    addPad(cx,cz,a,S,S,top,top,true,true)
   }
  }
 }
}

// ---------------------------------------------------------------- KSK
// Fem fotbollsplaner: A-planen längst norrut, konstgräsplanen och tre elvamannaplaner. Nya klubbhuset mellan dem.
function ksk(D){
 for(let [kind,x,z,w,d,a] of KSK_PITCHES){
  if(d>w){[w,d]=[d,w];a+=PI/2}
  const L=Math.min(w-6,kind==='A'?105:100),W=Math.min(d-5,kind==='A'?66:62)
  const turf=kind==='t',grass=turf?0x3f9441:0x5e9c3f,stripe=turf?0x3a8a3c:0x67a645
  decal(x,z,a,w,d,.03,grass)
  for(let i=-5;i<5;i+=2)decal(...pt(x,z,a,(i+.5)*L/10,0),a,L/10,W,.035,stripe)
  const line=(f0,r0,f1,r1)=>{const [p,q]=[pt(x,z,a,f0,r0),pt(x,z,a,f1,r1)],l=hypot(q[0]-p[0],q[1]-p[1]);decal((p[0]+q[0])/2,(p[1]+q[1])/2,atan2(q[1]-p[1],q[0]-p[0]),l+.12,.12,.05,0xf4f4ef)}
  line(-L/2,-W/2,L/2,-W/2);line(-L/2,W/2,L/2,W/2);line(-L/2,-W/2,-L/2,W/2);line(L/2,-W/2,L/2,W/2);line(0,-W/2,0,W/2)
  for(let i=0;i<24;i++){const t0=i/24*2*PI,t1=(i+1)/24*2*PI;line(cos(t0)*9.15,sin(t0)*9.15,cos(t1)*9.15,sin(t1)*9.15)}
  for(const k of [-1,1]){
   const e=k*L/2,p=e-k*16.5,g=e-k*5.5
   line(e,-20.16,p,-20.16);line(e,20.16,p,20.16);line(p,-20.16,p,20.16)
   line(e,-9.16,g,-9.16);line(e,9.16,g,9.16);line(g,-9.16,g,9.16)
   const S=site(x,z,a,heightAt(D,...pt(x,z,a,e,0)),D)
   for(const r of [-3.66,3.66]){S.b(e,r,1.22,.12,2.44,.12,0xffffff);S.b(e+k*1.2,r,.6,2.4,.05,.05,0xdddddd,0,k*.47)}
   S.b(e,0,2.44,.12,.12,7.44,0xffffff);S.b(e+k*1.1,0,1.25,.04,2.4,7.3,0xc9ced0)
  }
  if(kind==='A'){
   const S=site(x,z,a,heightAt(D,...pt(x,z,a,0,W/2+6)),D)
   for(let i=0;i<4;i++)S.b(0,W/2+5+i*.8,.3+i*.45,30,.12,.75,i%2?0x2f6db5:0xd8d8d8)
   S.b(0,W/2+7.6,1.6,30,3.2,.2,0x3a3f45);S.b(0,W/2+6.1,3.35,31,.15,4,0x3a3f45,-.08)
   S.sign('KVICKSUNDS SK',0,W/2+7.48,2.6,9,.9,-1,'#123c7a','#f5d34c')
   for(const [f,r] of [[-L/2-2,-W/2-3],[L/2+2,-W/2-3],[-L/2-2,W/2+3],[L/2+2,W/2+3]]){S.b(f,r,8,.35,16,.35,0x8e969c);S.b(f,r,16.2,2,.9,.5,0xe8e8e4)}
  }
 }
 // nya klubbhuset står i kskhus.js (William 0.227)
 labels.push(['KSK',1400,470])
}

// ---------------------------------------------------------------- Stora Kullen och Tegelviken
// Stora Kullen: en egen kulle, ungefär 9 m hög och 50 m bred, med en lång rutschkana nerför sydsidan.
const KULLE=[930,348],KR=25,KH=9
function hill(x,z){const d=hypot(x-KULLE[0],z-KULLE[1]);return d<KR?KH*(.5+.5*cos(PI*d/KR)):0}
// Lövträd som står på kullen (världens vanliga träd följer bara marken under kullen).
function leafTree(x,y,z,h){
 BOX.push([x,y+h*.26,z,.045*h,h*.55,.045*h,0x735139,0,0,0])
 for(let i=0;i<4;i++)BALL.push([x+cos(i*2.15)*h*.136,y+h*(.6+.079*i),z+sin(i*2.15)*h*.13,h*.47,h*.51,h*.47,[0x54803b,0x689535,0x789840,0x436d3b][(i+1)%4],0])
}
function kullen(D){
 const [cx,cz]=KULLE,Y=(x,z)=>heightAt(D,x,z)+hill(x,z)
 // rutschkanan: börjar uppe på toppen och går rakt söderut ner till foten av kullen
 const z0=cz+1.5,z1=cz+KR-1.5,n=Math.ceil((z1-z0)/.8),a=PI/2
 for(let i=0;i<n;i++){
  const za=z0+(z1-z0)*i/n,zb=z0+(z1-z0)*(i+1)/n,ya=Y(cx,za)+.3,yb=Y(cx,zb)+.3,l=hypot(zb-za,yb-ya),tilt=atan2(yb-ya,zb-za)
  const m=(za+zb)/2,y=(ya+yb)/2
  BOX.push([cx,y,m,l+.03,.06,.9,0xd5d9dc,-a,0,tilt])
  for(const k of [-1,1])BOX.push([cx+k*.47,y+.17,m,l+.03,.36,.06,0x2f7fc1,-a,0,tilt])
  if(i%3===1)for(const k of [-1,1])BOX.push([cx+k*.47,y-.12,m,.08,.36,.08,0x6b7075,-a,0,0])
 }
 // utloppet längst ner med sand att landa i
 const yb=Y(cx,z1)
 BOX.push([cx,yb+.25,z1+1,2,.06,.9,0xd5d9dc,-a,0,0])
 area(rectP(cx,z1+3,0,4,4.2),.03,0xe2cf9a)
 // startplattform på toppen med räcke och ett tak
 const yt=Y(cx,cz)
 BOX.push([cx,yt+.35,cz,2.6,.12,2.6,0x9c7a55,0,0,0])
 for(const [u,v] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]])BOX.push([cx+u,yt+1.3,cz+v,.12,2.2,.12,0x2f7fc1,0,0,0])
 for(const [u,v,w,d] of [[0,-1.2,2.5,.06],[-1.2,0,.06,2.5],[1.2,0,.06,2.5]])BOX.push([cx+u,yt+1.3,cz+v,w,.07,d,0x2f7fc1,0,0,0])
 BOX.push([cx,yt+2.45,cz,2.9,.1,2.9,0xd9472b,0,0,0])
 addPad(cx,cz,0,2.6,2.6,yt+.41,yt+.41)
 // fyra lövträd runt rutschkanan
 for(const [u,v,h] of [[-5,6,9.5],[5.5,7,8.5],[-6,16,10],[5,17,9]]){const x=cx+u,z=cz+v;leafTree(x,Y(x,z),z,h);D.fixtures.push([x,z,.6,.6,0])}
 // hitbox: rutschkanan, plattformens stolpar och sandlådan går inte att köra igenom
 D.fixtures.push([cx,(z0+z1)/2+.5,z1-z0+1,1,a])
 for(const [u,v] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]])D.fixtures.push([cx+u,cz+v,.25,.25,0])
 labels.push(['Stora Kullen',cx,cz])
}
function tegelviken(D){
 // grusplanen (den stora grå kvadraten) söder om gympasalen, med små mål
 {
  const x=896.6,z=303.8,a=.788
  area(rectP(x,z,a,40,40),.02,0xa49a87)
  const S2=site(x,z,a,heightAt(D,x,z),D)
  for(const k of [-1,1]){for(const f of [-1.5,1.5])S2.b(f,k*19,.6,.08,1.2,.08,0xffffff);S2.b(0,k*19,1.2,3.08,.08,.08,0xffffff);S2.b(0,k*19.5,.6,3,1.1,.03,0xc9ced0)}
 }
 // lekplatsen vid Tegelviken: gungställning, lekslott med rutschkana, sandlåda, gungdjur och gungbräda
 {
  const x=1018,z=265,a=.15,S=site(x,z,a,heightAt(D,x,z),D),{b,s,cyl,solid}=S
  area(rectP(x,z,a,22,16),.03,0xc9a874)
  for(const k of [-1,1]){b(-6,k*1.9,1.2,.12,2.6,.12,0x2e6b3c,0,k*.25);b(-6.6,k*1.9,1.2,.12,2.6,.12,0x2e6b3c,0,-k*.25)}
  b(-6.3,0,2.45,.14,.14,4.2,0x2e6b3c)
  for(const r of [-.9,.9]){b(-6.3,r-.25,1.5,.02,1.85,.02,0x777777);b(-6.3,r+.25,1.5,.02,1.85,.02,0x777777);b(-6.3,r,.55,.25,.05,.55,0x1c1c1c)}
  solid(-6.3,0,1.4,4.4)
  b(2,-3,1.2,2.2,.1,2.2,0xb6895c);for(const [f,r] of [[1,-4],[3,-4],[1,-2],[3,-2]])b(f,r,1.2,.12,2.4,.12,0x2e6b3c)
  b(2,-3,2.4,2.5,.12,2.5,0xd9472b,.0);b(2,-3,2.9,.12,1,.12,0x2e6b3c)
  for(const k of [-1,1])b(2,-3+k*1.1,1.6,2.2,.7,.05,0xf2c230)
  b(4.9,-3,.62,3.8,.05,.7,0xe8e8e8,0,-.33);for(const k of [-1,1])b(4.9,-3+k*.36,.74,3.8,.22,.04,0xd0d0d0,0,-.33)
  for(let i=0;i<5;i++)b(-.25,-3,.25+i*.24,.12,.05,.8,0x2e6b3c)
  solid(2,-3,2.4,2.4)
  b(2,3.5,.12,3,.24,3,0x9c7c56);b(2,3.5,.2,2.7,.1,2.7,0xe6d3a3)
  for(const [f,r,c] of [[-2,4,0xe94b3c],[-3.4,4.5,0x3f8fd8],[-2.7,3,0x6ac04a]]){cyl(f,r,.2,.05,.4,0x9a9a9a);s(f,r,.65,.4,.45,.75,c)}
  b(7,2.5,.5,3.4,.08,.3,0xf2c230,0,.18);b(7,2.5,.25,.2,.5,.2,0x2e6b3c)
  for(const p of [[-9,-6],[-9,6],[9,-6],[9,6.5]])TREES.push([...pt(x,z,a,...p),8.5,1])
  for(const p of [[0,-7.2,0],[4,7.2,PI]]){const [u,v]=pt(x,z,a,p[0],p[1]);BOX.push([u,heightAt(D,u,v)+.45,v,1.6,.08,.45,0x8a6b4c,-(a+p[2]),0,0])}
 }
 // Andersson 0.59: Tegelviken efter Anderssons foton (dec 2026): entrén med "Välkommen"-taket, kaféet,
 // idrottshallens gavel med loggan (Street View juni 2026) och flaggstången på gräsön.
 // Varje gavel får en egen site: f går längs gaveln (åt höger sett utifrån), r ut från väggen.
 const endSite=i=>{const [x,z,w,,a]=D.wings[i],[u,v]=pt(x,z,a,-w/2,0);return site(u,v,a+PI/2,heightAt(D,x,z),D)}
 const PINE=0xd2a058,GLAS=0x45606f,VIT=0xf3f3f0
 // skylt utan ram (label i world.js ritar annars en ram i textfärgen)
 const plain=(S,t,f,r,h,w,l,bg,fg,size=124)=>{const [u,v]=S.P(f,r);SIGNS.push([t,u,S.y0+h,v,-S.a,w,l,bg,fg,false,size])}
 // entréhusets västra gavel (huset byggs i world.js: hög del med pulpettak mot norr, låg entrédel mot söder)
 {
  const E=endSite(2),{b,s,cyl,solid}=E
  // två fönster på den höga delen: persienner i det vänstra, gardiner i det högra
  for(const [f,kind] of [[-3.5,0],[-1.05,1]]){
   b(f,.03,1.85,1.22,1.46,.06,VIT);b(f,.07,1.85,1.06,1.3,.03,GLAS)
   b(f,.09,1.85,.05,1.3,.02,VIT);b(f,.14,1.09,1.36,.05,.22,0x5d6166)
   if(kind===0)for(let t=0;t<9;t++)b(f,.09,1.28+t*.14,1.02,.035,.015,0xd6d9db)
   else for(const q of [-1,1])b(f+q*.36,.09,1.85,.3,1.26,.015,0xf1ece2)
  }
  // rabatt med kala buskar och två bänkar
  b(-3.1,.75,.06,4.4,.12,1.3,0x5b4a3c)
  // kala buskar: knippen av tunna kvistar
  for(let k=0;k<8;k++)for(let q=0;q<7;q++){const t=q*2.4+k,lean=.18+.12*(q%3);b(-4.9+k*.55,.75,.45,.035,.95,.035,[0x6e5644,0x7d6150,0x5f4a3a][(k+q)%3],sin(t)*lean,cos(t)*lean)}
  for(const f of [-4.2,-2.1]){b(f,2.05,.46,1.5,.06,.42,0x3d3631);for(const q of [-1,1])b(f+q*.62,2.05,.22,.06,.44,.38,0x1f2224)}
  // dörrpartiet i furu: dubbeldörr med smala glas, sidoljus, lappar på högra sidoljuset, dörrmatta och stuprör
  b(2.6,.04,1.27,2.56,2.54,.06,PINE)
  for(const q of [-1,1]){for(const o of [-.2,0,.2])b(2.6+q*.36+o,.08,1.35,.09,1.5,.02,GLAS);b(2.6+q*.07,.09,1.05,.03,.3,.03,0x2f3336)}
  b(2.6,.07,2.32,1.4,.06,.02,0xb88d3e)
  for(const q of [-1,1])b(2.6+q*1.05,.08,1.3,.26,2.0,.02,GLAS)
  b(3.65,.1,1.62,.17,.24,.01,0xffffff);b(3.65,.1,1.25,.17,.17,.01,0xe2e2e2)
  b(2.6,.65,.012,2.0,.02,1.0,0x2e3133)
  cyl(4.95,.12,1.65,.05,3.3,0xbfc3c6)
  // skärmtaket: stolpar och bjälkar i furu, plåttak som lutar åt höger och den mörka skylten "Välkommen"
  for(const [f,r] of [[1.0,3.3],[4.6,3.3],[4.6,.55]]){b(f,r,1.5,.18,3.0,.18,PINE);solid(f,r,.3,.3)}
  b(2.8,3.3,3.08,3.9,.22,.16,PINE);for(const f of [1.0,4.6])b(f,1.75,3.08,.16,.22,3.3,PINE)
  const tilt=-atan2(.45,4.3)
  b(2.83,1.85,3.52,4.55,.1,3.95,0x7b8186,0,tilt)
  for(let k=0;k<8;k++){const f=.75+k*.6;b(f,1.85,3.42+(2.83-f)*.105,.07,.12,3.95,0xc99a55,0,tilt)}
  b(2.8,3.42,2.66,3.55,.86,.05,0x3c4146)
  plain(E,'Välkommen',2.8,3.455,2.66,3.55,.86,'#3c4146','#ffffff',52)
  b(1.35,3.465,2.92,.13,.16,.01,0xffffff)
  // snedsträvan i trä till vänster om skärmtaket
  b(.2,2.3,1.8,.2,3.85,.24,0xa37d4e,0,-.43)
 }
 // kaféet: glasparti med vita profiler på gaveln bakom entréhuset, stort B och vit skylt "café", planteringslåda i tegel
 {
  const E=endSite(3),{b,solid}=E,F0=5.2,n=5,bw=.92
  for(let k=0;k<n;k++){
   const f=F0+bw*(k+.5),door=k===2||k===3
   b(f,.07,door?1.2:1.47,bw-.08,door?2.3:1.75,.04,GLAS)
   if(!door)b(f,.07,.32,bw-.08,.5,.05,0xb8bdc2)
   b(f,.07,2.58,bw-.08,.32,.04,GLAS)
   if(door)b(f+(k===2?.32:-.32),.11,1.1,.04,.5,.04,0xd0d4d8)
  }
  for(let k=0;k<=n;k++)b(F0+bw*k,.1,1.38,.07,2.78,.08,VIT)
  for(const y of [.03,.58,2.39,2.76])b(F0+bw*n/2,.1,y,bw*n+.07,.07,.08,VIT)
  // stort B i blågrått: stapel, två bågar och en snirkel
  {const BL=0x8ea3c6,bx=F0+.75,by=3.4
   b(bx,.08,by,.13,1.15,.03,BL);b(bx-.25,.08,by-.62,.5,.08,.03,BL,0,-.35)
   for(const [cy,rr] of [[by+.29,.27],[by-.27,.31]])for(let k=0;k<7;k++){const t=-PI/2+(k+.5)*PI/7;b(bx+.06+cos(t)*rr,.08,cy+sin(t)*rr,.12,.07+rr*PI/7,.03,BL,0,t)}}
  b(F0+2.45,.06,3.38,1.9,.5,.04,0xffffff);plain(E,'café',F0+2.45,.09,3.38,1.8,.45,'#ffffff','#3d4a63')
  b(8.8,1.6,.4,2.4,.8,.6,0xb76d50);b(8.8,1.6,.82,2.5,.06,.72,0x9d9a93);solid(8.8,1.6,2.4,.6)
 }
 // idrottshallens nordvästra gavel: ljusgrå paneler med mörka springor, mörkt fält med loggan och "Tegelviken" i guld
 {
  const E=endSite(0),{b}=E,DARK=0x2b3034,LJUS=0xe2e4e1,GOLD=0xc9a24f
  b(6.7,.05,3.72,12.5,7.3,.04,DARK)
  for(let f=1.2;f<12.7;f+=1.25){const top=f<4.3?3.75:7.3;b(f,.09,(top+.15)/2,.95,top-.15,.04,LJUS)}
  b(2.3,.1,5.6,.22,3.0,.02,GOLD);b(2.3,.1,6.5,1.9,.2,.02,GOLD)
  b(1.3,.1,5.15,.2,1.5,.02,GOLD);b(3.25,.1,5.05,.2,1.7,.02,GOLD,0,.35)
  plain(E,'Tegelviken',2.4,.11,4.15,2.6,.45,'#2b3034','#c9a24f')
 }
 // flaggstången på den ovala gräsön mitt på planen (Street View juni 2026)
 {
  const cx=944,cz=199,a=1.25,ell=(rx,rz)=>{const p=[];for(let k=0;k<24;k++){const t=k/24*2*PI;p.push(pt(cx,cz,a,cos(t)*rx,sin(t)*rz))}return p}
  area(ell(5.4,2.5),.04,0xb9b5ad);area(ell(5.1,2.2),.06,0x7fa14e)
  const S=site(cx,cz,a,heightAt(D,cx,cz),D)
  S.cyl(0,0,6.1,.075,12,0xf4f4f2);S.s(0,0,12.15,.2,.2,.2,0xd8b04a);S.solid(0,0,.3,.3)
 }
}

// ---------------------------------------------------------------- Watts gård
// Efter flygbilden: lång lösdriftsladugård med solceller, maskinhall, hall med solceller, silor, gödselbrunn,
// sandhög och rundbalar. Traktorn står på gårdsplanen.
function farm(D){
 const gone=[[1475.59,1604.84],[1527.49,1664.88],[1536.38,1685.5]]
 for(const h of D.houses)if(gone.some(([x,z])=>abs(h[0]-x)<.2&&abs(h[1]-z)<.2))h.gone=true
 // grus runt ladugården och på gårdsplanen
 area(rectP(1475.59,1604.84,-1.7577,166,52),.03,0xa89a82)
 area([[1452,1676],[1500,1676],[1532,1688],[1562,1688],[1562,1745],[1468,1748],[1445,1728]],.03,0xa89a82)
 // gable(): sadeltak med jämna gavlar
 const shed=(S,L,W,eave,pitch,wall,roof,trim=0xffffff)=>{
  const {b}=S,rise=W/2*Math.tan(pitch),len=hypot(W/2,rise)
  b(0,0,eave/2,L,eave,W,wall)
  for(const k of [-1,1]){b(0,k*W/4,eave+rise/2,L+.8,.25,len+.7,roof,k*pitch);b(0,k*(W/2+.3),eave-.1,L+.8,.18,.12,trim)}
  for(let j=0;j<10;j++)b(0,0,eave+rise*(j+.5)/10,L,rise/10+.02,W*(1-(j+.85)/10),wall)
  return rise
 }
 const place=(x,z,a,L,W)=>{const [lo,hi]=span(D,x,z,a,L,W),S=site(x,z,a,hi+.05,D);S.b(0,0,-.05-(hi-lo+.3)/2,L+.2,hi-lo+.3,W+.2,0xb9b5ad);D.fixtures.push([x,z,L,W,a]);return S}
 // ladugården: betongsockel, ljusa vindnät på långsidorna, röda gavlar, rödbrunt tak med ljusinsläpp i nocken
 {
  const L=157.8,W=37.9,S=place(1475.59,1604.84,-1.7577,L,W),{b}=S
  const rise=shed(S,L,W,4.3,15*PI/180,0xd8dad6,0x9e5440)
  for(const k of [-1,1]){
   b(0,k*(W/2+.02),.6,L,1.2,.06,0xb9b5ad)
   for(let f=-L/2+3;f<L/2;f+=6)b(f,k*(W/2+.05),2.7,.25,3.2,.08,0x8d9093)
   b(0,k*(W/2+.04),3.95,L,.3,.06,0x9b2e25)
  }
  for(const k of [-1,1]){
   b(k*(L/2+.03),0,2.15,.06,4.3,W,0x9b2e25)
   for(let r=-W/2+1;r<W/2;r+=.9)b(k*(L/2+.07),r,2.15,.04,4.3,.08,0x86271f)
   for(let j=0;j<9;j++)b(k*(L/2+.03),0,4.3+rise*(j+.5)/9,.06,rise/9+.02,W*(1-(j+.85)/9),0x9b2e25)
   for(const r of [-8,8]){b(k*(L/2+.1),r,2.1,.08,4.2,5,0xf2f0ea);b(k*(L/2+.13),r,2.1,.04,.15,5.2,0x9b2e25);b(k*(L/2+.13),r,2.1,.04,4.2,.15,0x9b2e25)}
  }
  b(0,0,4.3+rise+.08,L+.8,.12,1.6,0xe6e6df)
  // solceller på östra takhalvan
  const pitch=15*PI/180
  for(let f=-72;f<62;f+=5.2)for(const r of [4.5,10.2]){
   const h=4.3+rise*(1-r/(W/2))+.22
   b(f,r,h,5,.08,5.4,0x1f2d4a,pitch);b(f,r,h+.05,.05,.02,5.4,0x6d7f99,pitch)
  }
  // annexet i norra änden med mörkt tak
  const N=site(...pt(1475.59,1604.84,-1.7577,L/2+11.6,0),-1.7577,S.y0,D)
  shed(N,23,38,5,12*PI/180,0xc9ccc8,0x3a3f45);D.fixtures.push([...pt(1475.59,1604.84,-1.7577,L/2+11.6,0),23,38,-1.7577])
 }
 // maskinhallen söder om gårdsplanen
 {
  const S=place(1495,1725,-.08,44,24),{b}=S
  shed(S,44,24,6,14*PI/180,0xdedfda,0x3d4650)
  for(const f of [-14,0,14])b(f,-12.05,2.6,8,5.2,.08,0x50565c)
  for(const f of [-14,0,14])for(let h=.4;h<5.2;h+=.5)b(f,-12.1,h,8,.04,.04,0x60676e)
 }
 // hallen med solceller öster om ladugården
 {
  const S=place(1549.5,1630.4,1.48,39,21),{b}=S,rise=shed(S,39,21,5,14*PI/180,0x9b2e25,0x34383d)
  for(let f=-17;f<17;f+=4.4)b(f,5.2,5+rise*.5+.22,4.2,.08,9,0x1f2d4a,14*PI/180)
  b(0,-10.55,2.4,10,4.8,.08,0xf2f0ea)
 }
 // röd tillbyggnad och foderlada vid silorna
 {const S=place(1538.6,1669.3,0,21,12);shed(S,21,12,4.2,22*PI/180,0x9b2e25,0xc0573b)}
 {const S=place(1524,1655,-.17,18,14);shed(S,18,14,5,16*PI/180,0x8f9396,0x3a3f45)}
 // tornsilo och en låg tank med kontak
 {
  const x=1522.8,z=1675,y=heightAt(D,x,z)
  CYL.push([x,y+8,z,7,16,7,0xdcdedd,0,0,0]);BALL.push([x,y+16,z,7,3,7,0xc9cccb,0])
  for(let h=1;h<16;h+=1.6)CYL.push([x,y+h,z,7.12,.12,7.12,0xb9bcbb,0,0,0])
  BOX.push([x+3.6,y+8,z,.1,16,.4,0x8a8f93,0,0,0]);D.fixtures.push([x,z,6.6,6.6,0])
 }
 {
  const x=1541,z=1684,y=heightAt(D,x,z)
  CYL.push([x,y+2.5,z,12,5,12,0xcfd2d0,0,0,0]);CONE.push([x,y+6.2,z,12.6,2.4,12.6,0xe3e5e3,0,0,0])
  D.fixtures.push([x,z,11,11,0])
 }
 // gödselbrunnen vid vägen
 {
  const x=1411.4,z=1731,y=heightAt(D,x,z)
  CYL.push([x,y+1.5,z,13,3,13,0xa9a59d,0,0,0]);CYL.push([x,y+2.8,z,12.4,.1,12.4,0x5b4a33,0,0,0])
  D.fixtures.push([x,z,12,12,0])
 }
 // sandhögen och rundbalar i vitt plast längs ladugårdens östsida
 {const x=1520.4,z=1621.4,y=heightAt(D,x,z);BALL.push([x,y+1.2,z,14,5.5,11,0xd2b07a,.4])}
 for(let i=0;i<10;i++){
  const t=i/9,x=1498.5+6.1*t,z=1586+35*t,y=heightAt(D,x,z),a=atan2(35,6.1)
  for(const k of [0,1])CYL.push([x+cos(a+PI/2)*k*1.3,y+.65,z+sin(a+PI/2)*k*1.3,1.3,1.2,1.3,0xf1f2ee,-a,0,PI/2])
 }
 labels.push(['Watts gård',1490,1650])
}

// ---------------------------------------------------------------- grabbarnas hus
// Läge från OpenStreetMap (gatan) eller exakt koordinat från Google Maps. Huset närmast punkten får skylt och brevlåda.
// Har vi en exakt koordinat (lat, lon) från Google Maps: byt den här så hamnar skylten på rätt hus.
// Omräkning: x = (lon − 16.319913) · 56620, z = −(lat − 59.450002) · 111320 (samma som OL:s hus och Watts gård).
const FRIENDS=[
 ['Tims hus','Rasholmsvägen 28','TIM',59.4614026,16.3265789],
 ['Williams hus','Backastigen 4','WILLIAM',null,null,-474,-1400],
 ['Willes hus','Sandbadsstigen 8','WILLE',59.4666863,16.2947662],
 ['Olles lägenhet','Kvicksundsstigen 6','OLLE',null,null,0,0,OLLES_PORT],   // porten mitt på södra huset i Stensjöpärlan
 ['Anderssons hus','Sundbyviksvägen 19','ANDERSSON',59.4493144,16.3399888],
 ['Kevins hus','Laxvägen 7','KEVIN',59.4441114,16.3190689],
 ['Markus hus','Paradisvägen 18','MARKUS',59.4641279,16.3020532]]
const FRIEND_STARTS=[]
// Brevlåda på stolpe. a pekar från vägen mot huset; lådan ligger längs vägen och namnet står på båda långsidorna,
// så att hela namnet syns när man kör förbi.
function mailbox(...q){kross('brev',q[0],q[1],()=>brevlada(...q))}
function brevlada(mx,mz,y,a,tag,col,css){
 BOX.push([mx,y+.6,mz,.1,1.2,.1,0x3a3c3f,0,0,0]);BOX.push([mx,y+1.32,mz,.3,.36,.82,col,-a,0,0])
 for(const k of [-1,1])SIGNS.push([tag,mx+k*cos(a)*.155,y+1.32,mz+k*sin(a)*.155,k*PI/2-a,.78,.24,css,'#ffffff'])
}
// William 0.265: det lilla extra på Tims tomt (Rasholmsvägen 28). Själva huset ligger i rasholmshus.js.
// f går längs huset, r tvärs: minus mot vägens slut och dörren, plus mot vattnet.
function timsTomt(D){
 const L=site(374.5,-1275.13,-2.0027,0,D),{b,s,cyl,solid}=L,g=(f,r)=>L.ground(f,r)
 for(const k of [-1,1])for(let i=0;i<9;i++){   // rabatter längs framsidan
  const f=k*(2+i*.52),y=g(f,-6.15);b(f,-6.15,y+.08,.56,.22,.75,0x5b4a3c);s(f,-6.15+.12*Math.sin(i*2.1),y+.36,.42,.4,.42,[0xe25b8a,0xf2f2f2,0xf1c232,0x8a5fc4][(i+(k>0?1:0))%4])}
 for(const f of [-1.7,1.7]){const y=g(f,-8.4);cyl(f,-8.4,y+.45,.05,.9,0x2b2e33);s(f,-8.4,y+.98,.24,.26,.24,0xffe7b0)}   // lyktor vid gången
 {const f=-8.6,r=-7,y=g(f,r);cyl(f,r,y+4,.05,8,0xf4f3ee);s(f,r,y+8.05,.14,.14,.14,0xd8b545);solid(f,r,.2,.2)
  b(f,r-.85,y+7.35,.03,1,1.6,0x1f5fa8);b(f,r-.55,y+7.35,.04,1,.2,0xf5c400);b(f,r-.85,y+7.35,.04,.2,1.6,0xf5c400)}
 {const f=-3,r=10.4,y=g(f,r)   // grill, bord och bänkar på baksidan
  cyl(f-2.4,r,y+.45,.04,.9,0x2b2e33);s(f-2.4,r,y+.95,.62,.42,.62,0x23262b);b(f,r,y+.72,1.9,.06,.85,0x9a7650);solid(f,r,1.9,1.9)
  for(const k of [-1,1]){b(f,r+k*.72,y+.44,1.9,.05,.3,0x9a7650);b(f+k*.7,r,y+.36,.08,.72,.75,0x7d5f40)}}
}
function friends(D){
 for(const [name,addr,tag,lat,lon,gx,gz,door] of FRIENDS){
  if(door){   // lägenhet: namnskylt bredvid porten (huset från kartdata [x,z,vinkel,djup,porten längs huset])
   const [hx,hz,ha,hd,f]=door,at=(F,R)=>[hx+cos(ha)*F-sin(ha)*R,hz+sin(ha)*F+cos(ha)*R]
   const [px,pz]=at(f,hd/2+.24),[sx,sz]=at(f+2.35,hd/2+.3),[cx,cz]=at(f+2,hd/2+9)
   SIGNS.push([tag,sx,heightAt(D,sx,sz)+1.75,sz,-ha,.9,.26,'#c23b22','#ffffff'])
   FRIEND_STARTS.push([name,cx,cz,ha+PI]);labels.push([name,px,pz]);SPOTS[tag.toLowerCase()]=[px,pz];continue}
  let x=gx??(lon-16.319913)*56620,z=gz??-(lat-59.450002)*111320
  // närmaste bostadshus inom 70 m
  let h=null,hd=70
  if(BUILT[tag]){BUILT[tag](D);continue}   // hus som är byggda i detalj har egen brevlåda och start
  for(const o of D.houses){if(o.gone||o[2]*o[3]>600)continue;const d=hypot(o[0]-x,o[1]-z);if(d<hd){hd=d;h=o}}
  if(h){x=h[0];z=h[1]}
  // brevlåda vid närmaste väg, med namnet på
  let best=null,dist=60
  for(const r of D.roads){const p=r[0];for(let i=1;i<p.length;i++){
   const [u,v]=p[i-1],du=p[i][0]-u,dv=p[i][1]-v,L=du*du+dv*dv||1,t=max(0,min(1,((x-u)*du+(z-v)*dv)/L)),X=u+du*t,Z=v+dv*t,d=hypot(X-x,Z-z)-r[1]/2
   if(d<dist){dist=d;best=[X+(x-X)/(hypot(x-X,z-Z)||1)*r[1]/2,Z+(z-Z)/(hypot(x-X,z-Z)||1)*r[1]/2]}}}
  if(best){
   const a=atan2(z-best[1],x-best[0]),mx=best[0]+cos(a)*1.5,mz=best[1]+sin(a)*1.5,y=heightAt(D,mx,mz)
   mailbox(mx,mz,y,a,tag,0xc23b22,'#c23b22')
   FRIEND_STARTS.push([name,mx-cos(a)*4,mz-sin(a)*4,a+PI/2])   // bilen på vägen utanför, längs vägen
  }else FRIEND_STARTS.push([name,x,z,0])
  labels.push([name,x,z])
 }
}

// ---------------------------------------------------------------- Markus hus
// Paradisvägen 18, byggt efter Street View och satellitbilden. Ljusgult enplanshus med mörkt tegeltak (valmat),
// frontgavel med halvmånefönster och ett stort glasparti med markis, täckt veranda med vita stolpar på norra gaveln,
// uteplats med matbord. Stenlagd uppfart till höger om huset fram till ett gult dubbelgarage med vit port,
// ett litet gult förråd med "18" vid vägen, svart brevlåda vid uppfarten, soptunnor, flaggstång, hög klippt häck
// runt tomten och gräsmattan på hörnet mot Paradisvägen med stora runda träd och en släpvagn under presenning.
// f går från Halvhättevägen in mot huset, r längs vägen (minus mot Paradisvägen, plus mot uppfarten).
const MK=[-1015.3,-1576.1,.6458]
function markus(D){
 const [x,z,a]=MK,YEL=0xecdca2,RF=0x3b3e43,HEDGE=0x4b7533,HEDGE2=0x588a3b,WHITE2=0xf4f3ee
 // det som fanns på tomten förut: standardhuset, uppfarten rakt mot framsidan, ett staket och en altan
 for(const h of D.houses)if(abs(h[0]+1015.3)<.2&&abs(h[1]+1576.13)<.2)h.gone=true
 // grannhuset söderut står lite längre bort, så att häcken mellan tomterna får plats
 for(const h of D.houses)if(abs(h[0]+1025.06)<.2&&abs(h[1]+1558.61)<.2){h[0]-=sin(a)*2.2;h[1]+=cos(a)*2.2}
 for(const e of D.entries)if(abs(e[0][0]+1022.48)<.2&&abs(e[0][1]+1580.95)<.2)e.gone=true
 for(let i=D.fences.length-1;i>=0;i--){const [u,v]=D.fences[i][0];if(abs(u+1038.44)<.2&&abs(v+1571.36)<.2)D.fences.splice(i,1)}
 for(let i=D.patios.length-1;i>=0;i--){const [u,v]=D.patios[i];if(abs(u+1005.55)<.2&&abs(v+1569.58)<.2)D.patios.splice(i,1)}
 const L=site(x,z,a,0,D),{b:lb,s:ls,cyl:lc,solid:lsolid}=L,g=(f,r)=>L.ground(f,r)
 const flat=(f,r,w,d,y,c)=>area(rectP(...pt(x,z,a,f,r),a,w,d),y,c)
 // ---- huset
 {
  const [lo,hi]=span(D,x,z,a,20,22),y0=hi+.15,deep=y0-lo+.4,H=site(x,z,a,y0,D),{b,solid,roof,win}=H,W=2.7
  // grund och väggar: huvudhuset, frontgaveln och flygeln bakåt
  for(const [f,r,df,dr] of [[-4,-3.3,9.3,18.7],[-9,-2,.9,7.3],[4.6,-6,8.1,7.1]])b(f,r,-deep/2,df,deep,dr,PLINTH)
  for(const [f,r,df,dr] of [[-4,-1.75,9.2,15.5],[-9,-2,.8,7.2],[4.6,-6,8,7]]){b(f,r,W/2,df,W,dr,YEL);solid(f,r,df,dr)}
  for(const [f,r] of [[-8.6,-9.5],[-8.6,6],[.6,6],[-9.4,-5.6],[-9.4,1.6],[8.6,-9.5],[8.6,-2.5],[.6,-9.5]])b(f,r,W/2,.17,W,.17,WHITE2)
  // taken: valmat huvudtak (åsen längs r), frontgaveln och flygeln bakåt med valm mot trädgården
  roof(-4,-3.3,W,19.6,10.2,2.7,5.1,5.1,RF,RF,PI/2)
  roof(-6.825,-2,W,5.65,8,2.7,0,0,RF,YEL)
  roof(2.8,-6,W,12.6,8,2.4,0,4,RF)
  for(const [f,r,df,dr] of [[-9.1,-3.3,.07,19.6],[1.1,-.85,.07,14.7],[-4,-13.1,10.2,.07],[-4,6.5,10.2,.07],[5.1,-10,8,.07],[5.1,-2,8,.07],[9.1,-6,.07,8]])b(f,r,W-.06,df,.2,dr,WHITE2)
  b(-1.6,-6.2,W+3.2,.7,1.6,.6,0x2e2f31);b(-1.6,-6.2,W+4.05,.85,.1,.75,0x1d1e20)   // skorstenen
  // frontgaveln: vita vindskivor, halvmånefönstret och glaspartiet med markis
  for(const k of [-1,1])b(-9.72,-2+k*2,W+1.35,.08,.2,hypot(4,2.7)+.1,WHITE2,k*atan2(2.7,4))
  {const R=.8,h=W+.08
   for(let i=0;i<6;i++){const y=(i+.5)/6*R;b(-9.69,-2,h+y,.04,R/6+.01,2*Math.sqrt(R*R-y*y),0x4f6b7a)}
   b(-9.72,-2,h,.06,.08,2*R+.12,WHITE2);b(-9.72,-2,h+R/2,.05,R,.06,WHITE2)
   for(const k of [-1,1])b(-9.72,-2+k*R*.36,h+R*.36,.05,.06,R,WHITE2,-k*PI/4)}
  for(const t of [-4.175,-2.725,-1.275,.175])win(true,-9.4,t,.25,2.3,1.38,-1,2)
  H.quad([[-9.42,-5.1,2.45],[-9.42,1.1,2.45],[-10.9,1.1,2.02],[-10.9,-5.1,2.02]],0x55687c)
  b(-10.92,-2,1.92,.04,.2,6.2,0x6d8094)
  for(const k of [-1,1])H.quad([[-9.42,-2+k*3.1,2.45],[-10.9,-2+k*3.1,2.02],[-10.9,-2+k*3.1,2.0],[-9.42,-2+k*3.1,2.43]],0x9aa0a6)
  // fönster runt om
  win(true,-8.6,-7.6,.9,2.1,1.3,-1,1);win(true,-8.6,3,.9,2.1,1.5,-1,1);win(true,-8.6,5,.9,2.1,.8,-1)
  win(false,-9.5,-4,.9,2.1,1.4,-1,1);win(false,-9.5,-.9,1.1,2.1,.8,-1)
  win(false,6,-5,.9,2.1,1.3,1,1);win(false,6,-1.6,1.1,2.1,.9,1)
  win(true,8.6,-6,.9,2.1,1.6,1,1);win(true,.6,2.5,.9,2.1,1.3,1,1);win(false,-9.5,3,.9,2.1,1.3,-1,1);win(false,-2.5,5.5,.9,2.1,1.3,1,1)
  // verandan på norra gaveln: trägolv under takutsprånget, vita stolpar och en grå soffa
  b(-4,-11.05,-.06,9.2,.12,3.1,DECK);for(let f=-8.5;f<.6;f+=.2)b(f,-11.05,.005,.02,.012,3.05,DECK2)
  for(const f of [-8.35,-4,.35]){b(f,-12.45,W/2,.2,W,.2,WHITE2);solid(f,-12.45,.3,.3)}
  b(-6.3,-10,.25,2.2,.4,.85,0x8a8d8f);b(-6.3,-9.68,.6,2.2,.5,.2,0x8a8d8f);b(-4.6,-10.9,.22,.7,.35,.7,0x5b4a3a)
  H.light(-9.5,-2.3,2.5,0xffe2b8,.4)
 }
 // ---- garaget: gult dubbelgarage med vit port och fönsterrad, gaveln mot vägen
 {
  const [gx,gz]=pt(x,z,a,5.75,10.5),[lo,hi]=span(D,gx,gz,a,7.7,7.2),y0=hi+.1,G=site(gx,gz,a,y0,D),{b,solid,roof,win}=G
  b(0,0,-(y0-lo+.3)/2,7.6,y0-lo+.3,7.1,PLINTH)
  // William 0.240: garaget går att gå in i. Porten och vapenhandlaren ritas i vapen.js
  {const {wall,pad,room,light,sign,cyl}=G,IN=0x8a8272
   wall(-3.67,-3.5,-3.67,3.5,2.6,YEL,[[-2.5,2.5,0,2.2,'open']],IN,-1,.16);wall(3.67,-3.5,3.67,3.5,2.6,YEL,[],IN,1,.16);wall(-3.75,-3.42,3.75,-3.42,2.6,YEL,[],IN,-1,.16);wall(-3.75,3.42,3.75,3.42,2.6,YEL,[],IN,1,.16)
   b(0,0,.01,7.3,.03,6.8,0x6d6a64);b(0,0,2.57,7.4,.05,6.9,0x6b5a45);pad(0,0,7.6,7,.02);{const gr=G.ground(-4.6,0);pad(-4.4,0,1.5,5,gr,.02);G.quad([[-5.15,-2.5,gr+.02],[-5.15,2.5,gr+.02],[-3.7,2.5,.03],[-3.7,-2.5,.03]],0x9c968b)}room(.2,0,6.4,6.4)
   // disken med vapenmatta och kassalåda, vapenväggen bakom och hyllor med ammunition
   b(1.35,-.35,.5,.6,1,3.6,0x5a3d26);b(1.35,-.35,1.02,.72,.05,3.75,0x8a5f3a);solid(1.35,-.35,.72,3.75);b(1.32,-.6,1.05,.45,.015,1.3,0x2f4a33);b(1.4,1.1,1.12,.3,.16,.36,0x2b2e33)
   b(3.52,-.35,1.5,.06,1.7,4.4,0x3c2f22);for(let h=.8;h<2.3;h+=.16)b(3.48,-.35,h,.02,.02,4.3,0x57452f);sign('VAPEN',3.46,-.35,2.42,1.5,.28,2,'#1d2418','#ffb13d')
   for(const [r,h,L,c] of [[-1.6,1.95,1.1,0x8a5230],[-1.6,1.55,1.15,0x4d5a3a],[-1.6,1.15,.95,0x8a5230]]){b(3.42,r,h,.05,.07,L*.5,c);b(3.42,r+L*.42,h+.01,.035,.03,L*.55,0x1c1e22);b(3.42,r-L*.34,h-.05,.045,.12,L*.26,c)}
   for(const [r,h] of [[.1,1.95],[.1,1.6],[.1,1.25],[.75,1.95],[.75,1.6]]){b(3.43,r,h,.035,.05,.24,0x23262b);b(3.43,r-.08,h-.08,.035,.13,.055,0x23262b)}cyl(3.42,1.4,1.6,.035,.8,0xb98246);cyl(3.42,1.65,1.6,.02,.85,0xb9bec4)
   for(let q=0;q<3;q++){b(1.9,3.2,.5+q*.6,3,.04,.34,0x6b4c30);for(let k=0;k<8;k++)b(.6+k*.36,3.2,.6+q*.6,.24,.16,.22,[0x4d5a33,0xb5462e,0x8a8d8f,0xc9a063][(k+q)%4])}solid(1.9,3.2,3,.4)
   for(const [f,r,h] of [[-2.7,-2.9,.3],[-1.6,-2.9,.3],[-2.2,-2.9,.9]]){b(f,r,h,1,.58,.7,0x55613b);b(f,r,h+.2,1.02,.04,.72,0x3e482b);}solid(-2.15,-2.9,2.2,.8)
   b(-3,2.8,.55,.8,1.1,.7,0x9b2d25);for(const h of [.3,.55,.8])b(-3.41,2.8,h,.02,.03,.5,0xd8dade);solid(-3,2.8,.8,.7)
   for(const r of [-1.6,1.4]){b(.3,r,2.52,1.3,.05,.16,0xe5e2da);G.glow(.3,r,2.49,1.2,.02,.1,0xfff3da)}light(.4,0,2.2,0xffe6c0,1)}
  roof(0,0,2.6,8.3,7.8,1.9,0,0,RF,YEL)
  for(const [f,r] of [[-3.75,-3.5],[-3.75,3.5],[3.75,-3.5],[3.75,3.5]])b(f,r,1.3,.17,2.6,.17,WHITE2)
  for(const k of [-1,1])for(const f of [-4.17,4.17])b(f,k*1.95,2.6+.95,.08,.2,hypot(3.9,1.9)+.1,WHITE2,k*atan2(1.9,3.9))
  b(-3.82,0,2.27,.07,.1,5.2,WHITE2);for(const k of [-1,1])b(-3.82,k*2.55,1.1,.07,2.3,.1,WHITE2)
  for(const k of [-1,1]){b(-3.88,k*3.05,1.95,.12,.3,.15,0x222324);G.s(-3.9,k*3.05,1.9,.1,.12,.1,0xffe7b0)}
  win(false,-3.5,0,1,1.9,1.2,-1)
 }
 // ---- förrådet med "18" vid vägen, dörrarna mot uppfarten
 {
  const [sx,sz]=pt(x,z,a,-8,15.4),[lo,hi]=span(D,sx,sz,a,3.8,2.6),y0=hi+.1,S=site(sx,sz,a,y0,D),{b,solid,roof,sign}=S
  b(0,0,-(y0-lo+.3)/2,3.7,y0-lo+.3,2.5,PLINTH);b(0,0,1.1,3.6,2.2,2.4,YEL);solid(0,0,3.6,2.4)
  roof(0,0,2.2,4.1,2.9,1,0,0,RF,YEL)
  for(const [f,r] of [[-1.8,-1.2],[1.8,-1.2],[-1.8,1.2],[1.8,1.2]])b(f,r,1.1,.14,2.2,.14,WHITE2)
  b(.1,-1.22,.95,1.4,1.9,.05,0xf1ead6);b(.1,-1.25,.95,.04,1.9,.06,0xcfc6b0)
  for(const k of [-1,1])b(.1+k*.73,-1.25,1,.08,2,.08,WHITE2);b(.1,-1.25,1.95,1.54,.08,.08,WHITE2)
  sign('18',1.25,-1.26,1.75,.36,.3,2,'#f4f3ee','#222222')
  b(-1.25,-1.28,1.75,.14,.26,.12,0x222324)
 }
 // ---- uppfarten, stenmuren med rabatten, uteplatsen och gräsmattan på hörnet
 flat(-7.8,10.5,19.6,6.2,.05,0x9c968b)
 flat(-9.6,6.4,13,1.2,.045,0x5b4a3c)
 flat(-10.7,3.2,4.2,6.6,.045,0xb9b2a6)
 flat(0,-24.9,31.6,16.6,.019,0x8db952)
 for(let f=-16.2;f<-3.4;f+=1.6){const y=g(f+.8,7.15);lb(f+.8,7.15,y+.2,1.62,.55,.35,0x9a958b)}
 lsolid(-9.8,7.15,12.8,.35)
 for(let f=-15.6,i=0;f<-4;f+=.55,i++){const r=6.1+.5*Math.sin(i*2.3),y=g(f,r);ls(f,r,y+.3,.45,.4,.45,[0xf2f2f2,0xe25b8a,0xc8283a,0xf2f2f2,0xb04fc4][i%5])}
 mailbox(...pt(x,z,a,-16.6,7),g(-16.6,7),a,'MARKUS',0x1f2124,'#1f2124')
 // matbordet med sex stolar och två solstolar
 {const y=g(-10.7,3.3);lb(-10.7,3.3,y+.74,1,.05,2,0x2c2e31);for(const [f,r] of [[-11,2.6],[-10.4,2.6],[-11,4],[-10.4,4]])lb(f,r,y+.36,.06,.72,.06,0x2c2e31)
  for(const [f,r,o] of [[-11.45,2.7,-1],[-11.45,3.9,-1],[-9.95,2.7,1],[-9.95,3.9,1],[-10.7,1.95,0],[-10.7,4.65,0]]){
   lb(f,r,y+.45,.48,.05,.48,0x3a3c40);if(o)lb(f+o*.22,r,y+.75,.05,.6,.48,0x3a3c40);else lb(f,r+(r<3.3?-.22:.22),y+.75,.48,.6,.05,0x3a3c40)}
  for(const r of [-6.9,-5.9]){const y2=g(-12,r);lb(-12,r,y2+.32,1.6,.08,.65,0x2c2e31);lb(-12.95,r,y2+.55,.5,.08,.65,0x2c2e31,0,0,.9);for(const f of [-12.6,-11.3])lb(f,r,y2+.15,.06,.3,.6,0x2c2e31)}}
 // soptunnorna vid vägen
 for(const [r,c] of [[3.3,0x26282b],[4.1,0x6b4a2f],[4.9,0x4d6b3a]]){const y=g(-16.8,r);kross('tunna',...pt(x,z,a,-16.8,r),()=>{lb(-16.8,r,y+.5,.72,1,.62,c);lb(-16.8,r,y+1.03,.78,.06,.68,c)})}
 // bilen på uppfarten, framför garaget
 {const y=g(-3.6,10.5),c=0x3c4148
  lb(-3.6,10.5,y+.62,4.5,.72,1.8,c);lb(-3.9,10.5,y+1.22,2.5,.56,1.62,0x2a3038);lb(-3.9,10.5,y+1.52,2.3,.06,1.5,c)
  for(const f of [-5.05,-2.15])for(const k of [-1,1])lc(f,10.5+k*.85,y+.34,.34,.22,0x1b1c1e,PI/2)
  lsolid(-3.6,10.5,4.5,1.8)}
 // flaggstången med svensk flagga
 {const y=g(13,13);lc(13,13,y+4,.05,8,WHITE2);ls(13,13,y+8.05,.14,.14,.14,0xd8b545)
  lb(13,13.85,y+7.35,.03,1,1.6,0x1f5fa8);lb(13,13.55,y+7.35,.04,1,.2,0xf5c400);lb(13,13.85,y+7.35,.04,.2,1.6,0xf5c400)}
 // släpvagnen under grön presenning på hörnet
 {const y=g(-7.5,-28.5);lb(-7.5,-28.5,y+.55,3.2,.3,1.7,0x5a5d60);lb(-7.5,-28.5,y+1.05,3.3,.85,1.75,0x2f4c3c);ls(-7.5,-28.5,y+1.45,3.1,.35,1.6,0x2f4c3c)
  for(const k of [-1,1])lc(-7.5,-28.5+k*.95,y+.3,.3,.2,0x1b1c1e,PI/2);lb(-9.6,-28.5,y+.45,1.2,.08,.08,0x5a5d60);lsolid(-7.5,-28.5,3.4,1.9)}
 // klippt häck runt tomten och hörnet, i bitar som följer marken
 const hedge=(f0,r0,f1,r1,h=1.6,w=1.1)=>{
  const len=hypot(f1-f0,r1-r0),n=max(1,Math.ceil(len/3)),yaw=atan2(r1-r0,f1-f0),l=len/n
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,f=f0+(f1-f0)*t,r=r0+(r1-r0)*t,y=g(f,r)
   lb(f,r,y+h/2-.15,l+.1,h+.3,w,HEDGE,0,0,yaw);lsolid(f,r,l,w,yaw)
   for(let k=0;k<3;k++){const q=(i+(k+.5)/3)/n;ls(f0+(f1-f0)*q,r0+(r1-r0)*q,y+h,1.3,.55,1.3,k%2?HEDGE2:HEDGE)}
  }
 }
 hedge(-15.8,-32.6,-15.8,6.6);hedge(-15.8,14.2,-15.8,16.8);hedge(-15.8,-33.2,15.6,-33.2)
 hedge(15.6,-33.2,15.6,16.8);hedge(-15.2,16.8,15.6,16.8)
 // träd: stora runda lövträd på hörnet, rödbladiga träd framför huset, tallar och björkar bakom
 const round=(f,r,h,cols)=>{const y=g(f,r);lb(f,r,y+h*.2,.4,h*.4,.4,0x5b4433);lsolid(f,r,.6,.6)
  for(let i=0;i<4;i++){const t=i*1.9;ls(f+cos(t)*h*.1,r+sin(t)*h*.1,y+h*(.46+.06*i),h*.7,h*.72,h*.7,cols[i%cols.length])}}
 const green=[0x4f7d36,0x5d8b3d,0x476f31],red=[0x6a2c34,0x7a3940,0x5e2830]
 round(-5,-23,8.5,green);round(6,-27,9.5,green);round(-12.6,-30.3,5.5,green)
 round(-12.2,-10,4.4,red);round(-13.3,5.2,4.2,red)
 for(const [f,r,h] of [[-10.3,-5.9,1.1],[-10.2,1.9,1],[-9.4,-12.3,1.3],[-6,-13.4,1.4],[-1,7,1.2],[9.5,-11.4,1.5],[11,4,1.2]]){const y=g(f,r);ls(f,r,y+h*.45,h*1.4,h,h*1.3,0x5e7f3c)}
 for(const [f,r,h,k] of [[18,-14,16,0],[19,-3,18,0],[17.5,7,15,2],[19.5,15,17,0],[18.5,-27,14,1],[21,2,19,0]])TREES.push([...pt(x,z,a,f,r),h,k])
 // namnet på kartan och starten på vägen utanför
 labels.push(['Markus hus',x,z])
 FRIEND_STARTS.push(['Markus hus',...pt(x,z,a,-19.8,2.5),a+PI/2])
}

// ---------------------------------------------------------------- Anderssons hus
// Sundbyviksvägen 19, byggt efter Street View och satellitbilden. Vitt trähus i ett och ett halvt plan med rött
// tegeltak, frontkupa med balkong på vita stolpar över entrén och ett halvrunt solfjädersfönster i gaveln, veranda
// med vitt räcke och trappa, svart dörr med lampor och "19". Grusuppfart på södra sidan längs en hög tujahäck med två
// bilar, vitt garage med rött tak längst in, gräsmatta med stenkant, runda buskar och en rödbladig buske, häck mot norr.
// f går från Sundbyviksvägen in mot huset (västerut), r längs vägen (plus norrut, minus mot uppfarten).
const AN=[1134.62,76.59,-3.1118]
function andersson(D){
 const [x,z,a]=AN,WH=0xf1f0e8,TW=0xffffff,RT=0xb8532e,SOCK=0x55585a,THUJA=0x3f6b33,THUJA2=0x4c7a3a
 // det som fanns förut: standardhuset, staketet och gången mot vägen, altanen
 for(const h of D.houses)if(abs(h[0]-1134.62)<.2&&abs(h[1]-76.59)<.2)h.gone=true
 for(const e of D.entries)if(abs(e[0][0]-1139.14)<.2&&abs(e[0][1]-76.7)<.2)e.gone=true
 for(let i=D.fences.length-1;i>=0;i--){const [u,v]=D.fences[i][0];if(abs(u-1143.9)<.2&&abs(v-74.74)<.2||abs(u-1143.78)<.2&&abs(v-78.94)<.2)D.fences.splice(i,1)}
 for(let i=D.patios.length-1;i>=0;i--){const [u,v]=D.patios[i];if(abs(u-1127)<.2&&abs(v-76.41)<.2)D.patios.splice(i,1)}
 const L=site(x,z,a,0,D),{b:lb,s:ls,solid:lsolid,cyl:lc}=L,g=(f,r)=>L.ground(f,r)
 const flat=(f,r,w,d,y,c)=>area(rectP(...pt(x,z,a,f,r),a,w,d),y,c)
 // vitt räcke med spjälor (längs f eller r)
 const railing=(b,f0,r0,f1,r1,h,top=1)=>{
  const along=abs(r1-r0)<1e-6,len=hypot(f1-f0,r1-r0),mf=(f0+f1)/2,mr=(r0+r1)/2
  along?b(mf,mr,h+top,len,.07,.1,TW):b(mf,mr,h+top,.1,.07,len,TW)
  along?b(mf,mr,h+.1,len,.06,.06,TW):b(mf,mr,h+.1,.06,.06,len,TW)
  for(let t=0;t<=len+.01;t+=.15){const f=along?min(f0,f1)+t:f0,r=along?r0:min(r0,r1)+t;b(f,r,h+top/2+.05,.05,top-.05,.05,TW)}
 }
 // ---- huset
 {
  const [lo,hi]=span(D,x,z,a,10,14),y0=hi+.45,deep=y0-lo+.4,H=site(x,z,a,y0,D),{b,solid,roof,win,quad,sign}=H,W=3
  b(0,0,-deep/2,9.1,deep,13.5,SOCK);b(0,0,W/2,9,W,13.4,WH);solid(0,0,9,13.4)
  for(const [f,r] of [[-4.5,-6.7],[-4.5,6.7],[4.5,-6.7],[4.5,6.7]])b(f,r,W/2,.18,W,.18,TW)
  // taket: rött tegel, åsen längs vägen, vita gavlar mot norr och söder
  roof(0,0,W,14.6,10,4.2,0,0,RT,WH,PI/2)
  for(const k of [-1,1])for(const e of [-7.32,7.32])b(-k*2.5,e,W+2.1,hypot(5,4.2)+.1,.2,.08,TW,0,k*atan2(4.2,5))
  for(const [f,r,df,dr] of [[-5,0,.07,14.6],[5,0,.07,14.6]])b(f,r,W-.06,df,.2,dr,TW)
  // frontkupan med balkongdörrar och halvrunt fönster
  const R0=1.8,KW=5.4,KH=5.3,mainAt=f=>W+4.2*(5-abs(f))/5
  b(-4.47,R0,(W+KH)/2,.14,KH-W,KW,WH);b(-4.47,R0-KW/2,(W+KH)/2,.16,KH-W,.16,TW);b(-4.47,R0+KW/2,(W+KH)/2,.16,KH-W,.16,TW)
  const back=-(5-(KH-W)*5/4.2)
  for(const k of [-1,1])quad([[-4.5,R0+k*KW/2,mainAt(-4.5)],[-4.5,R0+k*KW/2,KH],[back,R0+k*KW/2,KH],[back,R0+k*KW/2,KH]],WH)
  roof(-2.375,R0,KH,4.75,KW+.6,1.7,0,0,RT,WH)
  for(const k of [-1,1])b(-4.78,R0+k*1.5,KH+.85,.08,.2,hypot(3,1.7)+.1,TW,k*atan2(1.7,3))
  {const R=.42,h=KH+.12
   for(let i=0;i<5;i++){const y=(i+.5)/5*R;b(-4.77,R0,h+y,.04,R/5+.01,2*Math.sqrt(R*R-y*y),0x4f6b7a)}
   b(-4.8,R0,h,.06,.07,2*R+.1,TW);for(const k of [-1,0,1])b(-4.8,R0+k*R*.38,h+R*.42,.05,R*.8,.05,TW,k?-k*.6:0)}
  for(const r of [.8,2.8])win(true,-4.5,r,3.35,4.75,.8,-1,1)
  b(-4.5,R0,4.1,.08,1.45,.85,0xe9e8e2);b(-4.54,R0,4.3,.04,.8,.5,0x4f6b7a)
  // balkongen på två vita stolpar, som är tak över verandan
  b(-5.4,R0,W-.05,1.85,.16,4.5,TW);railing(b,-6.28,R0-2.2,-6.28,R0+2.2,W+.03)
  for(const k of [-1,1])railing(b,-6.28,R0+k*2.2,-4.55,R0+k*2.2,W+.03)
  for(const k of [-1,1]){b(-6.2,R0+k*2.1,W/2,.2,W,.2,TW);solid(-6.2,R0+k*2.1,.3,.3)}
  // verandan med räcke och trappa, dörren, lamporna och husnumret
  b(-5.4,R0,-.08,1.8,.16,4.4,0xd9d6cc)
  railing(b,-6.28,R0-2.2,-6.28,R0-.65,0,.9);railing(b,-6.28,R0+.65,-6.28,R0+2.2,0,.9)
  for(let i=0;i<3;i++){const t=(i+.5)/3,h=-t*(y0-g(-7.2,R0)-.1);b(-6.45-i*.32,R0,h-.07,.34,.14,1.3,0x3a3c3e)}
  b(-4.53,R0,1.05,.06,2.1,1,0x262b2a);b(-4.56,R0,1.6,.03,.45,.4,0x4f6b7a)
  for(const k of [-1,1]){b(-4.55,R0+k*.75,1.25,.04,1.6,.35,0x4f6b7a);b(-4.6,R0+k*.75,1.25,.05,1.7,.45,TW)}
  for(const k of [-1,1]){b(-4.62,R0+k*1.3,2.15,.12,.3,.14,0x1d1e20);H.s(-4.68,R0+k*1.3,2.08,.1,.12,.1,0xffe7b0)}
  sign('19',-4.53,R0-1.8,2.2,.34,.3,3,'#f1f0e8','#222222')
  // fönster med spröjs: två till vänster om entrén, ett till höger, två på varje gavel och på baksidan
  for(const r of [-4.15,-1.6])win(true,-4.5,r,.95,2.15,1.1,-1,1)
  win(true,-4.5,5.3,.95,2.15,1,-1,1)
  for(const f of [-2.6,-.3])win(false,-6.7,f,.95,2.15,1.1,-1,1)
  for(const f of [-2.2,1.2])win(false,6.7,f,.95,2.15,1.1,1,1)
  for(const e of [-6.7,6.7])for(const f of [-1.1,1.1])win(false,e,f,3.5,4.6,.75,Math.sign(e),1)
  for(const r of [-4.5,-1.8,3.6])win(true,4.5,r,.95,2.15,1.1,1,1)
  win(true,4.5,1,0,2.15,1.6,1,1)
  // sidoingången mot uppfarten: liten veranda med räcke och trappa
  b(3.3,-7.33,-.08,2.2,.16,1.25,0xd9d6cc);railing(b,2.2,-7.9,3.9,-7.9,0,.9);railing(b,2.2,-6.75,2.2,-7.9,0,.9)
  for(let i=0;i<3;i++){const t=(i+.5)/3,h=-t*(y0-g(4.9,-7.3)-.1);b(4.55+i*.32,-7.3,h-.07,.34,.14,1.1,0x3a3c3e)}
  b(3.3,-6.73,1.05,.95,2.1,.06,0xf8f8f4)
  // altanen på baksidan med glastak på vita stolpar
  b(6.3,2,-.08,3.6,.16,6.5,DECK);for(let r=-1.15;r<5.2;r+=.22)b(6.3,r,.005,3.55,.012,.02,DECK2)
  H.quad([[4.55,-1.25,2.85],[4.55,5.25,2.85],[8.1,5.25,2.45],[8.1,-1.25,2.45]],0xc9dde4)
  for(const r of [-1.2,2,5.2]){b(8.05,r,1.22,.14,2.45,.14,TW);solid(8.05,r,.2,.2)}
  b(8.05,2,2.47,.14,.12,6.5,TW)
  b(6.5,2.6,.74,.9,.05,1.6,0x6b5643);for(const r of [2,3.2])b(6.5,r,.37,.06,.72,.06,0x6b5643)   // bordet på altanen
 }
 // ---- garaget längst in på uppfarten: vitt med rött tak och vit port, gaveln mot vägen
 {
  const [gx,gz]=pt(x,z,a,9.5,-8.8),[lo,hi]=span(D,gx,gz,a,5.8,4.4),y0=hi+.1,G=site(gx,gz,a,y0,D),{b,solid,roof}=G
  b(0,0,-(y0-lo+.3)/2,5.9,y0-lo+.3,4.5,SOCK);b(0,0,1.2,5.8,2.4,4.2,WH);solid(0,0,5.8,4.2)
  roof(0,0,2.4,6.4,4.9,1.5,0,0,RT,WH)
  for(const [f,r] of [[-2.9,-2.1],[-2.9,2.1],[2.9,-2.1],[2.9,2.1]])b(f,r,1.2,.15,2.4,.15,TW)
  for(const k of [-1,1])b(-3.22,k*1.22,2.4+.75,.08,.18,hypot(2.45,1.5)+.1,TW,k*atan2(1.5,2.45))
  b(-2.93,0,1.05,.05,2.1,2.7,0xf6f6f2);for(let h=.3;h<2;h+=.28)b(-2.96,0,h,.02,.03,2.6,0xd8d8d2)
  b(-2.95,0,2.15,.07,.1,2.9,TW);b(-2.98,1.75,1.9,.12,.26,.14,0x1d1e20)
 }
 // ---- uppfarten i grus, gången till entrén, gräsmattan med stenkant och rabatterna
 flat(-2.2,-8.8,18,3.9,.05,0xaaa39a)
 flat(-8.6,1.8,4.6,1.3,.045,0x9b968e)
 flat(-10.9,4.4,1.3,4.6,.045,0x9b968e)
 flat(-11.4,6.2,1.4,2.6,.045,0x9b968e)
 for(let f=-11.2;f<-6.2;f+=.7){const y=g(f,-6.85);lb(f+.35,-6.85,y+.12,.68,.3,.34,0x8f8a82)}
 for(let r=-6.6;r<1.2;r+=.7){const y=g(-11.2,r+.35);lb(-11.2,r+.35,y+.12,.34,.3,.68,0x8f8a82)}
 lsolid(-8.7,-6.85,5,.34);lsolid(-11.2,-2.6,.34,8)
 // bilarna på uppfarten: en grå kombi längst fram och en silverfärgad bakom
 for(const f of [.2,5.4])stall(...pt(x,z,a,f,-9.25),a)
 // brevlådan vid uppfarten
 mailbox(...pt(x,z,a,-11.7,-6.2),g(-11.7,-6.2),a,'ANDERSSON',0xc23b22,'#c23b22')
 // häckar: hög tujahäck mot söder längs uppfarten, lägre häck mot norr
 const hedge=(f0,r0,f1,r1,h,w,c1,c2)=>{
  const len=hypot(f1-f0,r1-r0),n=max(1,Math.ceil(len/3)),yaw=atan2(r1-r0,f1-f0),l=len/n
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,f=f0+(f1-f0)*t,r=r0+(r1-r0)*t,y=g(f,r)
   lb(f,r,y+h/2-.15,l+.1,h+.3,w,c1,0,0,yaw);lsolid(f,r,l,w,yaw)
   for(let k=0;k<3;k++){const q=(i+(k+.5)/3)/n;ls(f0+(f1-f0)*q,r0+(r1-r0)*q,y+h,1.2,.7,w*1.1,k%2?c2:c1)}
  }
 }
 hedge(-11,-11.4,12,-11.4,2.8,1.3,THUJA,THUJA2)
 hedge(-11,12.2,12,12.2,1.8,1.1,0x4b7533,0x588a3b)
 // buskar: stor rund buske framför fönstren, rödbladig buske och små buskar vid gången
 const bush=(f,r,w,h,d,c)=>{const y=g(f,r);ls(f,r,y+h*.42,w,h,d,c)}
 bush(-5.6,-2.9,3.2,1.3,1.5,0x3f6a34);bush(-7.4,9.3,2.2,1.9,2,0x6a2c34);bush(-8.2,7.6,1,1.4,1,0x4f7d36)
 bush(-5.5,5.6,.8,.7,.8,0x4f7d36);bush(-6.9,1.8,.5,.4,.5,0xf2d36b)
 for(const [f,r,h,k] of [[11,6,14,1],[10.5,-1,12,2],[13,10,16,0]])TREES.push([...pt(x,z,a,f,r),h,k])
 labels.push(['Anderssons hus',x,z])
 FRIEND_STARTS.push(['Anderssons hus',...pt(x,z,a,-13.6,-3),a+PI/2])
}
const BUILT={MARKUS:markus,ANDERSSON:andersson,KEVIN:kevin}

// ---------------------------------------------------------------- Kevins hus
// Laxvägen 7, byggt efter Street View och satellitbilden. Grått enplanshus med stående panel, vita knutar och
// fönster, brungrått betongpannetak med svart skorsten och parabol, en lägre flygel mot söder med egen dörr,
// litet gaveltak på två vita stolpar över entrén, vit dörr med fönster, värmepump och uteplats med bord och stolar.
// Stenlagd gång från vägen med pollarlampor och svart brevlåda, upphöjd rabatt med stenar, buskar, gräsmatta,
// uppfart på norra sidan längs häcken mot nummer 9 fram till ett garage, trädäck på baksidan och skog bakom.
// f går från Laxvägen in mot huset, r längs vägen (plus norrut mot nummer 9, minus mot flygeln).
const KV=[-58.16,653.26,2.6594]
function kevin(D){
 const [x,z,a]=KV,GR=0x6c7177,TW=0xf6f6f2,RF=0x5d5650
 for(const h of D.houses)if(abs(h[0]+58.16)<.2&&abs(h[1]-653.26)<.2||abs(h[0]+67.77)<.2&&abs(h[1]-644.53)<.2)h.gone=true
 for(const e of D.entries)if(abs(e[0][0]+52.07)<.2&&abs(e[0][1]-649.67)<.2||abs(e[0][0]+63.69)<.2&&abs(e[0][1]-642.21)<.2)e.gone=true
 for(let i=D.patios.length-1;i>=0;i--){const [u,v]=D.patios[i];if(abs(u+66.93)<.2&&abs(v-658.42)<.2)D.patios.splice(i,1)}
 const L=site(x,z,a,0,D),{b:lb,s:ls,solid:lsolid,cyl:lc}=L,g=(f,r)=>L.ground(f,r)
 const flat=(f,r,w,d,y,c)=>area(rectP(...pt(x,z,a,f,r),a,w,d),y,c)
 // ---- huset
 {
  const [lo,hi]=span(D,x,z,a,10,19),y0=hi+.25,deep=y0-lo+.4,H=site(x,z,a,y0,D),{b,solid,roof,win,sign}=H,W=2.6
  b(0,1.5,-deep/2,9.1,deep,12.1,0x4a4c4e);b(0,1.5,W/2,9,W,12,GR);solid(0,1.5,9,12)
  b(.5,-6.75,-deep/2,8.1,deep,4.6,0x4a4c4e);b(.5,-6.75,1.2,8,2.4,4.5,GR);solid(.5,-6.75,8,4.5)
  for(const [f,r,h] of [[-4.5,-4.5,W],[-4.5,7.5,W],[4.5,-4.5,W],[4.5,7.5,W],[-3.5,-9,2.4],[4.5,-9,2.4]])b(f,r,h/2,.17,h,.17,TW)
  // taken: gaveltak med åsen längs vägen, valmad flygel, litet gaveltak över entrén
  roof(0,1.5,W,13,10.2,2.6,0,0,RF,GR,PI/2)
  for(const k of [-1,1])b(-k*2.55,8.02,W+1.3,hypot(5.1,2.6)+.1,.2,.08,TW,0,k*atan2(2.6,5.1))
  for(const f of [-5.1,5.1])b(f,1.5,W-.06,.07,.2,13,TW)
  roof(.5,-6.7,2.4,5.4,8.6,1.8,2.5,0,RF,GR,PI/2)
  b(-3.8,-6.75,2.34,.07,.18,4.9,TW);b(4.8,-6.75,2.34,.07,.18,4.9,TW)
  roof(-4.3,2.9,2.5,3.6,4.6,1.3,0,0,RF,GR)
  for(const k of [-1,1])b(-6.12,2.9+k*1.15,2.5+.65,.08,.18,hypot(2.3,1.3)+.1,TW,k*atan2(1.3,2.3))
  b(-6.12,2.9,2.47,.08,.16,4.6,TW)
  for(const r of [1.3,4.5]){b(-5.95,r,1.25,.18,2.5,.18,TW);solid(-5.95,r,.25,.25)}
  b(-5.25,2.9,-.04,1.5,.12,4,0x8e8b86)
  for(let i=0;i<2;i++){const h=-(i+1)*(y0-g(-6.6,2.9))/3;b(-6.2-i*.38,2.9,h,.4,.14,2.2,0x8e8b86)}
  // skorsten, parabol och antenn
  b(.6,1.8,W+2.7,.45,1.1,.45,0x1d1e20)
  H.s(-1.6,6,W+1.95,.6,.6,.08,0xd9d9d6);b(-1.5,6,W+1.7,.06,.5,.06,0x777777)
  b(.3,6.6,W+3.4,.05,1.8,.05,0x8a8a8a);for(const h of [3.9,4.15,4.4])b(.3,6.6,W+h,.05,.04,1,0x8a8a8a)
  // entrén: vit dörr med fönster, smalt fönster bredvid och lampa
  b(-4.53,2.9,1.05,.06,2.1,1,TW);b(-4.57,2.9,1.55,.03,.45,.35,0x4f6b7a)
  b(-4.55,2.1,1.25,.04,1.6,.3,0x4f6b7a);b(-4.6,2.1,1.25,.05,1.7,.42,TW)
  b(-4.62,3.65,1.9,.1,.25,.12,0x1d1e20)
  // fönster med vita karmar
  win(true,-4.5,-2.5,.85,2.05,1,-1);win(true,-4.5,-.15,.85,2.05,1.9,-1);win(true,-4.5,5.4,.85,2.05,1.4,-1)
  for(const r of [-3,.5,4])win(true,4.5,r,.85,2.05,1.3,1)
  win(true,4.5,6.4,0,2.1,1,1)
  win(false,7.5,-2,.85,2.05,1.2,1);win(false,7.5,2,.85,2.05,1.2,1)
  win(false,-9,1.5,.85,1.9,1,-1)
  b(-3.53,-5.6,1,.06,2,.9,TW)   // flygelns dörr
  // värmepumpen och uteplatsen med bord och stolar
  b(-4.75,.8,.35,.35,.6,.9,0xeeeeea);b(-4.94,.8,.38,.02,.42,.42,0xa9abab)
  b(-5.6,-1.6,-.06,2,.1,4.6,0x8e8b86)
  b(-5.7,-2.3,.72,.8,.05,1.3,0x2b2c2e);for(const r of [-2.8,-1.8])b(-5.7,r,.36,.06,.72,.06,0x2b2c2e)
  for(const [f,r] of [[-5.7,-3.3],[-5.7,-1.2],[-6.35,-2.3]]){b(f,r,.45,.45,.05,.45,0x2b2c2e);b(f+(f<-6?-.2:0),r+(f<-6?0:(r<-2.3?-.2:.2)),.72,f<-6?.05:.45,.55,f<-6?.45:.05,0x2b2c2e)}
  // trädäck på baksidan
  b(6.6,-3.2,-.08,4.2,.16,11,DECK);for(let r=-8.6;r<2.2;r+=.22)b(6.6,r,.005,4.15,.012,.02,DECK2)
  for(const [f,r] of [[7,-6],[7,-4.6]]){b(f,r,.4,.7,.8,.7,0x6d6a66)}
  b(7.4,-1,.72,1,.05,1.8,0x6b5643)
 }
 // ---- garaget längst in på uppfarten
 {
  const [gx,gz]=pt(x,z,a,4.3,13.3),[lo,hi]=span(D,gx,gz,a,8.6,4.2),y0=hi+.1,G=site(gx,gz,a,y0,D),{b,solid,roof}=G
  b(0,0,-(y0-lo+.3)/2,8.6,y0-lo+.3,4.2,0x4a4c4e);b(0,0,1.2,8.5,2.4,4.1,GR);solid(0,0,8.5,4.1)
  roof(0,0,2.4,9.1,4.8,1.3,0,0,0x6b4e3f,GR)
  for(const [f,r] of [[-4.25,-2.05],[-4.25,2.05],[4.25,-2.05],[4.25,2.05]])b(f,r,1.2,.15,2.4,.15,TW)
  b(-4.28,0,1.05,.05,2.1,2.6,0xe9e9e5);for(let h=.3;h<2;h+=.3)b(-4.31,0,h,.02,.03,2.5,0xcacac4)
 }
 // ---- gången med pollarlampor, brevlådan, uppfarten och rabatterna
 flat(-10.35,2.9,8.7,1.5,.05,0xb4b0aa)
 flat(-9.2,1.9,6.2,.5,.045,0xd8d6d0)
 flat(-7.3,13.4,14.8,3.4,.05,0x9a958c)
 for(const f of [-13,-10.3,-7.6]){const y=g(f,1.95);lc(f,1.95,y+.35,.07,.7,0x5f6265);lb(f,1.95,y+.73,.16,.06,.16,0x3d3f42)}
 mailbox(...pt(x,z,a,-14.2,1.6),g(-14.2,1.6),a,'KEVIN',0x1f2124,'#1f2124')
 // upphöjd rabatt med stenkant och stora stenar till höger om gången
 for(let r=3.9;r<8.4;r+=.6){const y=g(-13.2,r+.3);lb(-13.2,r+.3,y+.2,.4,.45,.62,0x8c8478)}
 for(let f=-13.2;f<-9;f+=.6){const y=g(f+.3,3.85);lb(f+.3,3.85,y+.2,.62,.45,.4,0x8c8478)}
 flat(-11.2,6.1,4,4.4,.32,0x6a5a48)
 for(const [f,r,w] of [[-12.4,4.6,.6],[-11.8,5.4,.45],[-12.6,6.6,.5],[-10.4,4.5,.4]]){const y=g(f,r);ls(f,r,y+.45,w,w*.7,w,0x9d9890)}
 for(const [f,r] of [[-11.6,4.4],[-10.6,6.8],[-12,7.6]]){const y=g(f,r);ls(f,r,y+.55,.6,.5,.6,0x6f9a45)}
 lsolid(-11.2,6.1,4,4.4)
 // buskar och träd
 const bush=(f,r,w,h,d,c)=>{const y=g(f,r);ls(f,r,y+h*.42,w,h,d,c)}
 bush(-10.5,-1.4,3.6,1.4,2.6,0x3f6a34);bush(-12.3,-.4,1.6,1,1.4,0x4f7d36);bush(-9,9.6,4,2.2,3,0x4b7a34)
 bush(-5.3,-3.6,.5,.5,.5,0x5c8a3d);bush(-5.3,4.9,.45,.55,.45,0x5c8a3d);bush(-5.3,5.4,.45,.55,.45,0x5c8a3d)
 for(const [f,r,h,k] of [[-7,11.5,8,1],[9,-12,15,0],[12,-6,17,0],[13,3,16,1],[11,-15,14,0],[-6,-13,13,1],[14,10,15,2]])TREES.push([...pt(x,z,a,f,r),h,k])
 // häcken mot nummer 9 längs uppfarten
 for(let i=0;i<10;i++){const f=-14+i*2.9+1.45,y=g(f,15.9);lb(f,15.9,y+.85,2.95,1.9,1,0x46703a);lsolid(f,15.9,2.9,1)
  for(let k=0;k<3;k++)ls(f-1+k,15.9,y+1.75,1.2,.6,1.1,k%2?0x548540:0x46703a)}
 labels.push(['Kevins hus',x,z])
 FRIEND_STARTS.push(['Kevins hus',...pt(x,z,a,-17,-4),a+PI/2])
}

// ---------------------------------------------------------------- OL:s hus
// Oskars hus finns redan på Kevins karta. Här får det en brevlåda med OL på och en plats på kartan,
// så att uppdrag (till exempel "Kör OL till KSK") kan starta här senare.
function olsHus(D){
 const [x,z]=[1122.99,2891.97]
 let best=null,dist=70
 for(const r of D.roads){const p=r[0];for(let i=1;i<p.length;i++){
  const [u,v]=p[i-1],du=p[i][0]-u,dv=p[i][1]-v,L=du*du+dv*dv||1,t=max(0,min(1,((x-u)*du+(z-v)*dv)/L)),X=u+du*t,Z=v+dv*t,d=hypot(X-x,Z-z)-r[1]/2
  if(d<dist){dist=d;best=[X+(x-X)/hypot(x-X,z-Z)*r[1]/2,Z+(z-Z)/hypot(x-X,z-Z)*r[1]/2]}}}
 const a=best?atan2(z-best[1],x-best[0]):0,[mx,mz]=best?[best[0]+cos(a)*1.5,best[1]+sin(a)*1.5]:[x+9,z]
 const y=heightAt(D,mx,mz)
 mailbox(mx,mz,y,a,'OL',0x2f5ea8,'#2f5ea8')
 labels.push(['Oskars hus',x,z])
 SPOTS.ol=[mx,mz]
}

// ---------------------------------------------------------------- Tumbo vägskäl
function busStops(D){
 // Kevin 0.64: hållplatsen vid Södra Kvicksundsvägen 27 (läget från Google Maps). Kuren stod förut på ICA:s parkering.
 {const S=site(369.6,2.6,.54,heightAt(D,369.6,2.6),D),{b,sign,solid}=S
  b(2.9,-1.3,1.4,.08,2.8,.08,0x777d80);b(2.9,-1.3,2.95,.5,.5,.06,0x2a6c3a)
  for(const [r,k] of [[-1.26,0],[-1.34,2]])sign('Buss',2.9,r,2.95,.44,.3,k,'#2a6c3a','#ffffff')
  b(0,.75,1.24,5,2.5,.1,0x526771);b(0,.1,2.57,5.2,.16,2,0x273b42)
  for(const f of [-2.4,2.4])b(f,.1,1.26,.12,2.52,1.5,0x2a373b)
  b(0,.35,.5,4,.12,.5,0x886345);solid(0,.7,5,.3);for(const f of [-2.4,2.4])solid(f,.1,.2,1.5)}
 for(const [x,z,a,shelter] of [[1170,2956,1.62,true],[1158,3004,1.62+PI,false]]){
  const S=site(x,z,a,heightAt(D,x,z),D),{b,sign,solid}=S
  b(0,0,1.4,.08,2.8,.08,0x777d80);sign('Tumbo vägskäl',0,0,2.55,1.5,.42,0,'#f5c400','#1b1b1b');sign('Tumbo vägskäl',0,.01,2.55,1.5,.42,2,'#f5c400','#1b1b1b')
  b(0,0,2.95,.5,.5,.06,0x2a6c3a)
  if(shelter){
   b(-1,2.2,1.15,3.4,2.3,.05,0x9cc3d1);for(const f of [-2.7,.7])b(f,1.5,1.15,.05,2.3,1.4,0x9cc3d1)
   b(-1,1.5,2.35,3.7,.1,1.7,0x3b4045);b(-1,2.0,.45,2.6,.06,.4,0x8a6b4c)
   sign('TUMBO VÄGSKÄL',-1,2.16,2.05,2.4,.3,2,'#1e2a32','#f5c400')
   solid(-1,2.1,3.5,.3)
  }
 }
}

// ---------------------------------------------------------------- fordonen ute på kartan
// Ingen meny: man hittar dem. Gå fram till fordonet och tryck E.
const RIDES=[
 {kind:1,name:'golfbilen',x:1601,z:638,a:1.27},
 {kind:2,name:'mopeden',x:42.8,z:-234.4,a:1.9},
 {kind:3,name:'traktorn',x:1486,z:1693,a:PI},
 // Kevin 1.43: gokartarna vid kartbanan på Eskilstuna Track & Resort (f: färgen)
 ...[[2975.5,3690.5,0xd8261c],[2978.2,3690.4,0x2964d8],[2981,3690.2,0xfab623],[2983.7,3690,0x3b9a4a],[2986.4,3689.8,0xf07a1c]].map(([x,z,f])=>({kind:4,name:'gokarten',x,z,a:1.5,f})),
 // William 0.148: parkerade cyklar som går att sno (f: färg, typ 1 = damcykel med korg)
 // Kevin 0.212: de tre vid ICA står med framhjulet mot väggen under affischerna
 ...[[70.44,-144.75,1.22,0x2a63b8,0],[71.14,-145.01,1.22,0x7c2a26,1],[71.84,-145.27,1.22,0x2b2b2b,0],[24.5,-84,2.2,0x3a8a4a,1],[25.6,-82.6,2.2,0xe0a526,0],[125,-196,.4,0x2f6f8f,1]].map(([x,z,a,f,typ])=>({kind:5,name:'cykeln',x,z,a,f,typ})),
 // reservplatser: när man snor cykeln av en cyklist flyttas en av dem dit
 ...[0,1,2,3].map(i=>({kind:5,name:'cykeln',x:1e5,z:1e5+i*50,a:0,f:0x2a63b8,typ:0,reserv:true}))
]

// ---------------------------------------------------------------- Piren
// Betongblocket vid Piren (ritas i world.js, toppen 2,7 m över sjön) är hårt: man kan köra och gå ut på det.
// Det blå räcket längs de tre sidorna mot vattnet stoppar bilen. Landsidan är öppen.
// Hopprampen på Piren: någon har lämnat en stålramp vid kanten.
// Rampen pekar ut över sundet mot Stensjöpärlan. Ta sats längs grusvägen, kör uppför och flyg över (ca 130 km/h behövs).
const RAMPS=[]
function piren(D){
 const P=[[33.5,-238.4],[40.4,-245.6],[52,-250.4],[57.2,-241],[48,-236.2]]
 addPolyPad(P,2.7)
 // rampen: kanten mitt på norra sidan, rakt ut från piren
 const th=-1.96,c=cos(th),s=sin(th),lip=[46.2,-248],len=5.4,rise=1.75,wd=3.97,osyn=.6,top=2.7,ang=atan2(rise,len)
 const at=(f,r)=>[lip[0]+c*f-s*r,lip[1]+s*f+c*r]
 const [rx,rz]=at(-len/2,0),o=addPad(rx,rz,th,len,wd+osyn*2,top,top+rise)   // William 0.235: sju plankor, och en osynlig planka på varje sida
 RAMPS.push({o,c,s,ang:.47,max:19})   // Kevin 0.64: samma hopp som med den gamla stålrampen
 for(let i=0;i<3;i++){const [x,z]=P[i],[X,Z]=P[i+1],a=atan2(Z-z,X-x),l=hypot(X-x,Z-z)
  // räcket mot norr har ett hål där rampen står (räcket är bara 1,3 m högt, så i luften flyger man över det)
  const parts=i===1?[[0,l/2-wd/2-osyn-.4],[l/2+wd/2+osyn+.4,l]]:[[0,l]]
  for(const [f0,f1] of parts){const m=(f0+f1)/2
   D.fixtures.push([x+cos(a)*m-sin(a)*.3,z+sin(a)*m+cos(a)*.3,f1-f0+.3,.3,a,1.3])}}
 const b=(f,r,h,w,l,d,col,rz=0,yaw=0)=>{const [u,v]=at(f,r);BOX.push([u,h,v,w,l,d,col,-(th+yaw),0,rz])}
 // Kevin 0.64: rampen är ett trasigt picknickbord som ligger lutat mot det blå staketet
 const mid=-len/2,hy=top+rise/2,L=hypot(len,rise),sl=f=>top+rise*(len+f)/len
 const WOOD=[0x9a6b45,0x8f6340,0xa2744c,0x94663f,0x9d7048,0x8a5f3c]
 // bordsskivan: sju breda plankor, två avbrutna i nedre änden
 for(let k=0;k<7;k++){const r=-wd/2+.29+k*.565,cut=[0,.35,0,.1,.7,.05,.25][k],l=L-cut,f=mid+cut/2*cos(ang);b(f,r,sl(f)-.05,l,.1,.54,WOOD[k%6],ang)}
 for(const f of [-.7,-2.7,-4.4])b(f,0,sl(f)-.15,.16,.12,wd-.1,0x6b4a31,ang)
 // benen under skivan: ett helt kryss vid staketet och ett som har knäckts
 for(const r of [-1.25,1.25]){b(-.75,r,top+.68,.14,1.36,.14,0x6b4a31,.12);b(-1.7,r,top+.52,.12,1.1,.12,0x6b4a31,-.5)}
 b(-1.1,0,top+.45,.1,.12,wd-.5,0x6b4a31);b(-3.1,1.2,top+.09,1.3,.12,.12,0x6b4a31,.05,.5)
 // sittbänken som har lossnat och träflisor runt om
 b(-2.6,-2.35,top+.2,3.6,.07,.36,0x8f6340,.07,.12);b(-4.1,-2.5,top+.1,.1,.2,.34,0x6b4a31)
 b(-6,1.4,top+.03,.7,.04,.12,0x9a6b45,0,.7);b(-5.9,-.9,top+.03,.45,.04,.1,0xa2744c,0,-.5);b(-6.4,.3,top+.03,.3,.03,.08,0x8f6340,0,1.2)
 // det trasiga picknickbordet: avbrutet på mitten, ena halvan ligger på sidan
 {const x=41.5,z=-241.3,a=.6,t=(f,r,h,w,l,d,col,rz=0,rx=0)=>{const u=x+cos(a)*f-sin(a)*r,v=z+sin(a)*f+cos(a)*r;BOX.push([u,top+h,v,w,l,d,col,-a,rx,rz])}
  t(-.45,0,.55,.9,.06,.8,0x9a6b45,-.55);t(-.45,.68,.3,.9,.05,.28,0x8f6340,-.3);t(-.82,0,.37,.08,.74,.1,0x6b4a31)
  t(.75,.2,.42,.9,.06,.8,0x9a6b45,0,1.45);t(.75,-.5,.12,.9,.05,.28,0x8f6340);t(1.3,.5,.05,.08,.1,.74,0x6b4a31)
  t(.15,.1,.06,.5,.04,.12,0x9a6b45);t(.3,-.2,.04,.35,.03,.1,0x9a6b45)}
}

// ---------------------------------------------------------------- Tågbron
// Järnvägsbron bredvid Kvicksundsbron (ritas i world.js) går att köra och gå på: ett golv på brons höjd
// längs hela spåret, och kanter som håller kvar bilen ute över vattnet. Klaffen i mitten är bara golv
// när den ligger nere; fälls den upp ramlar man ner. Samma mått som i world.js: s längs bron, r åt öster.
function tagbron(D){
 const S=[9.79,-187.56],A=-1.92865,Y=4.85,ca=cos(A),sa=sin(A),rr=s=>-11.14+.00146*s,L=194.5,RAIL=[79,148.2]
 const at=(s,r)=>[S[0]+ca*s-sa*r,S[1]+sa*s+ca*r]
 // William 0.235: ledverken (träbryggorna ute i vattnet) och den runda stenpiren med fyren går att köra och stå på
 for(const [[s0,r0],[s1,r1]] of [[[91,21],[85.1,48.5]],[[140.6,13.8],[134.6,37.8]],[[145.6,-13.6],[153.2,-38.1]],[[98.9,-13.8],[102.5,-38.5]]]){const [x0,z0]=at(s0,r0),[x1,z1]=at(s1,r1);addPad((x0+x1)/2,(z0+z1)/2,atan2(z1-z0,x1-x0),hypot(x1-x0,z1-z0)+.6,2.6,1.25)}
 {const [hx,hz]=at(79.9,52.1);addPolyPad(Array.from({length:18},(_,i)=>[hx+cos(i*PI/9)*5.6,hz+sin(i*PI/9)*5.6]),1.26);D.fixtures.push([hx,hz,.7,.7,0,4])}
 const deck=(s0,s1,on)=>{const m=(s0+s1)/2,o=addPad(...at(m,rr(m)),A,s1-s0,4.5,Y-.03);if(on)o.on=on}
 // över cykeltunneln (s 2,5–8) är golvet bara på för den som redan är uppe på banvallen
 deck(-2,10.6,()=>(globalThis.KVPLAYER?.alt??0)>3);deck(10.6,RAIL[0]);deck(RAIL[0],RAIL[1],()=>!(globalThis.KB?.leaf>.02));deck(RAIL[1],L+2)
 // kanterna börjar efter cykeltunneln under brons södra ände
 for(let s0=12;s0<L-4;s0+=12){const s1=min(s0+12,L-4),m=(s0+s1)/2
  for(const k of [-2.35,2.35])D.fixtures.push([...at(m,rr(m)+k),s1-s0,.25,A,1.2])}
 // William 0.96: räcket på vägbrons västra kant och ytterkanten på gång- och cykelbanan (östra sidan) håller kvar bilen.
 // Förut körde man rakt igenom dem ner i vattnet.
 for(let s0=12;s0<L-4;s0+=12){const s1=min(s0+12,L-4),m=(s0+s1)/2
  for(const r of [-6.85,11.8])D.fixtures.push([...at(m,r),s1-s0,.25,A,1.2])}
}

// ---------------------------------------------------------------- Grillen / Kvicksunds Restaurang (Nyckelövägen)
// Oskarversion: man kan gå in. Utsidan efter Street View: grå liggande panel, rött tegeltak, vita knutar, två vita dörrar
// mot altanen och skylten på taket. Insidan efter två foton inifrån (från högra dörren):
//  - åt vänster en gång med stendisk (vit skiva, blå LED nertill), barbänk med röda barstolar vid fönstret,
//    glaskyl, Coca-Cola-kyl och glassfrys mot den lila väggen längst in;
//  - åt höger matsalen: vit buffé längs vänstra väggen, mörka bord med svarta stolar vid fönstren, kaffebord längst in.
// Köket bakom disken är gjort efter ett foto från disken. Förrådet bakom köket, och exakt var väggarna står, är gissat.
// f går längs fasaden (åt höger sett utifrån), r ut mot altanen. Golvet ligger i höjd med altanen.
// Stången i husvagnen: var figuren som dansar runt den ska stå (sätts i grillen, ritas i build).
let POLE=null
function grillen(D){
 const x=-268.99,z=-1061.89,a=-.124,hl=5.7,hw=5.2,H1=2.75,CH=2.55
 const y0=heightAt(D,x,z)+.38
 const S=site(x,z,a,y0,D),{b,s,cyl,glass,wall,door,solid,pad,room,light,sign,ground,roof}=S
 const GREY=0x6e7479,GROOVE=0x596065,WH=0xf6f5f1,RED=0xa5432c,INTW=0xe6e2f3,PURPLE=0x7f6fe0,PLANK=0x4f4547,PLANK2=0x5f5457
 const STONE=0x57514c,STEEL=0xb9bdc0,BLK=0x1d1d1f,LED=0x45d3ff,COKE=0xc8102e,TABLE=0x3b3537,WOOD=0x8a5a36
 // grund, golv och innertak
 b(0,0,-.24,2*hl+.1,.42,2*hw+.1,0x5f5b57)
 b(0,0,-.03,2*hl-.1,.06,2*hw-.1,PLANK)
 b(0,0,CH+.03,2*hl-.1,.06,2*hw-.1,0xf3f1f8)
 pad(0,0,2*hl,2*hw,0);room(0,0,2*hl-.2,2*hw-.2)
 // ytterväggar: grå panel ute, ljus vägg inne. Hål: [från,till,underkant,överkant]
 const LD=[-3.35,-2.3,0,2.1],RD=[2.6,3.65,0,2.1],FW=[0,1.5,.95,2.05]
 const ext=(f0,r0,f1,r1,holes,side)=>{wall(f0,r0,f1,r1,H1,GREY,holes,INTW,side,.2,WH);boards(f0,r0,f1,r1,side,holes)}
 ext(-hl,hw,hl,hw,[LD,FW,RD],1)
 ext(-hl,-hw,hl,-hw,[[-2.6,-1.4,1.05,1.85]],-1)
 ext(-hl,-hw,-hl,hw,[[.8,1.7,1.25,1.9]],-1)
 ext(hl,-hw,hl,hw,[[-.6,.9,.9,2.1],[1.1,2.6,.9,2.1]],1)
 // liggande panel: mörka spår var 20:e cm, inte över dörrar och fönster
 function boards(f0,r0,f1,r1,side,holes){
  const along=r0===r1,a0=along?min(f0,f1):min(r0,r1),a1=along?max(f0,f1):max(r0,r1),k=(along?r0:f0)+side*.105
  const put=(s0,s1,y)=>{if(s1-s0<.05)return;const m=(s0+s1)/2,len=s1-s0;along?b(m,k,y,len,.025,.012,GROOVE):b(k,m,y,.012,.025,len,GROOVE)}
  for(let y=.2;y<H1-.05;y+=.2){
   let at=a0
   for(const [h0,h1,u0,u1] of [...holes].sort((p,q)=>p[0]-q[0]))if(y>u0-.12&&y<u1+.12){put(at,h0-.1,y);at=h1+.1}
   put(at,a1,y)
  }
 }
 // vita knutar, vindskivor och takfot
 for(const f of [-1,1])for(const r of [-1,1])b(f*(hl+.07),r*(hw+.07),H1/2-.2,.17,H1+.4,.17,WH)
 const rise=2.1,run=hw+.45,slope=hypot(run,rise),tilt=atan2(rise,run)
 roof(0,0,H1,2*hl+.7,2*run,rise,0,0,RED,GREY)
 for(const r of [-1,1])b(0,r*run,H1-.07,2*hl+.78,.2,.05,WH)
 for(const f of [-1,1])for(const r of [-1,1])b(f*(hl+.37),r*run/2,H1+rise/2-.06,.06,.2,slope,WH,r*tilt)
 // muntiner i fönstret mellan dörrarna, som på bilden
 for(const y of [1.32,1.69])b(.75,hw+.12,y,1.5,.04,.04,WH)
 // dörrarna står öppna utåt som på bilden (vänster gångjärn till vänster, höger till höger)
 {const dl=door(LD[0],hw,true,1.05,2.1,0xf7f7f4,1,STEEL),dr=door(RD[1],hw,true,-1.05,2.1,0xf7f7f4,-1,STEEL)
  dl.open=dl.target=1;dr.open=dr.target=2.05}   // högra dörren står uppslagen mot väggen (Street View från sidan)
 // skylten på taket
 b(.9,1.52,H1+1.75,4.5,.8,.06,WH);for(const f of [-.9,2.7])b(f,1.45,H1+1.3,.08,.9,.08,0x9a9ea2)
 sign('Kvicksunds Restaurang',.9,1.57,H1+1.75,4.3,.62,0,'#ffffff','#2440a8')
 // utanpå: gul brevlåda, röd soptunna, luftvärmepumpen på gaveln
 b(-3.95,hw+.16,1.35,.36,.3,.22,0xe9c44a);kross('tunna',...S.P(-1.75,hw+.38),()=>cyl(-1.75,hw+.38,-.05,.22,.62,0xc8202a))
 b(-hl-.28,1.6,-.06,.32,.6,.85,0xe8e8e6);b(-hl-.45,1.6,-.06,.02,.42,.42,0x9a9ea2)

 // ---- altanen: trall, staket mot vägen, bord (vid staketet, så att vägen till dörrarna är fri) och ramperna ned (trallen och stolarna ritas i world.js)
 //      Street View från sidan (juni 2026): ingen pergola, svarta parasoller, staket av stående plank med lyktor vid öppningen,
 //      en ramp ned i östra hörnet och en altan till öster om huset med två vita partytält.
 b(.35,hw+2,-.22,2*hl+1.1,.38,4,0xab8762)
 // staket av stående plank från marken till en meter över trallen, med en överliggare
 const fence=(f0,r0,f1,r1)=>{const along=r0===r1,a0=min(along?f0:r0,along?f1:r1),a1=max(along?f0:r0,along?f1:r1),k=along?r0:f0,L=a1-a0,n=Math.round(L/.11)
  for(let i=0;i<n;i++){const m=a0+(i+.5)*L/n,c=i%2?0x8f6c48:0x9b7752;along?b(m,k,.29,L/n-.012,1.34,.03,c):b(k,m,.29,.03,1.34,L/n-.012,c)}
  along?b((a0+a1)/2,k,.97,L+.06,.05,.11,0x7d5d3d):b(k,(a0+a1)/2,.97,.11,.05,L+.06,0x7d5d3d)
  along?solid((a0+a1)/2,k,L,.14):solid(k,(a0+a1)/2,.14,L)}
 fence(-3.2,hw+4,5.4,hw+4);fence(6.6,hw+2.4,6.6,hw+4)
 for(const f of [0,3.3]){b(f,hw+2.8,.49,1.5,.16,1.12,0x403833);b(f,hw+2.8,.19,.17,.7,.17,0x293342);solid(f,hw+2.8,1.5,1.1)}
 pad(.35,hw+2,2*hl+1.1,4,0)
 pad(-4.31,hw+5.6,3.6,2.15,0,ground(-4.31,hw+7.4,-.02),PI/2)
 pad(6.0,hw+5.6,3.6,1.2,0,ground(6.0,hw+7.4,-.02),PI/2)   // rampen i östra hörnet (själva rampen ritas i world.js)
 // lyktor på stolpar vid öppningen och i hörnet
 const lantern=(f,r)=>{const DK=0x3a3c3e;b(f,r,.41,.1,1.58,.1,0x55585b);b(f,r,1.22,.2,.04,.2,DK);b(f,r,1.4,.15,.32,.15,0xfff1c2)
  for(const i of [-1,1])for(const j of [-1,1])b(f+i*.08,r+j*.08,1.4,.02,.32,.02,DK)
  b(f,r,1.59,.24,.05,.24,DK);b(f,r,1.66,.1,.1,.1,DK)}
 lantern(5.4,hw+4);lantern(6.6,hw+2.4)
 // aluminiumstolar
 const chair=(f,r,df,dr)=>{const C=0xc9cdd1;b(f,r,.45,.44,.03,.42,C);for(const i of [-1,1])for(const j of [-1,1])b(f+i*.19,r+j*.18,.22,.025,.45,.025,C)
  df?b(f+df*.21,r,.72,.025,.5,.42,C):b(f,r+dr*.21,.72,.42,.5,.025,C)}
 // litet bord med två stolar uppe vid rampen
 cyl(5.2,hw+3.4,.72,.3,.03,0xc9cdd1);cyl(5.2,hw+3.4,.36,.03,.72,0xc9cdd1);chair(4.95,hw+2.95,0,-1);chair(5.5,hw+2.95,0,-1)
 // svart Coca-Cola-parasoll över bordet närmast högra dörren
 {const [u,v]=S.P(3.3,hw+2.8);cyl(3.3,hw+2.8,1.25,.025,2.5,0xdddddd);CONE.push([u,y0+2.47,v,2.4,.42,2.4,0x1d1d1f,-a]);cyl(3.3,hw+2.8,2.24,1.2,.14,0x1d1d1f)}
 // långa lampor under takfoten ovanför högra dörren
 for(const [f,w] of [[3.15,1.7],[4.8,1.4]]){b(f,hw+.2,H1-.15,w,.05,.08,0xfffbe6);b(f,hw+.15,H1-.11,w+.05,.03,.05,0x9a9ea2)}
 // ---- altanen öster om huset: trall med staket runt om och två vita partytält med gröna ställningar
 //      Tälten står en bit från gaveln, så att man kan gå mellan altanerna.
 b(10.35,3.6,-.22,9.3,.38,8,0xab8762);for(let f=5.82;f<15;f+=.24)b(f,3.6,-.012,.222,.024,8,0xc2986e)
 pad(10.35,3.6,9.3,8,0)
 fence(6.6,hw+2.4,15,hw+2.4);fence(15,-.4,15,hw+2.4);fence(5.75,-.4,15,-.4)
 {const GREEN=0x2f4a37,TENT=0xf3f3ee,S=1.8,gr=4.6
  for(const gf of [8.9,12.6]){
   for(const i of [-1,1])for(const j of [-1,1]){const pf=gf+i*S,pr=gr+j*S
    b(pf,pr,1.15,.07,2.3,.07,GREEN);b(pf-i*.32,pr,1.15,.04,2.3,.04,GREEN);b(pf,pr-j*.32,1.15,.04,2.3,.04,GREEN)
    for(let h=.3;h<2.3;h+=.35){b(pf-i*.16,pr,h,.32,.03,.03,GREEN);b(pf,pr-j*.16,h,.03,.03,.32,GREEN)}
    solid(pf,pr,.12,.12)}
   for(const j of [-1,1]){b(gf,gr+j*S,2.3,2*S,.06,.06,GREEN);b(gf+j*S,gr,2.3,.06,.06,2*S,GREEN)
    b(gf,gr+j*(S+.05),2.22,2*S+.1,.22,.02,TENT);b(gf+j*(S+.05),gr,2.22,.02,.22,2*S+.1,TENT)}
   roof(gf,gr,2.33,2*S+.1,2*S+.1,1.05,S+.05,S+.05,TENT)
   b(gf,gr,.72,1.2,.04,.8,0x3b3b3b);b(gf,gr,.36,.08,.72,.08,0x3b3b3b);solid(gf,gr,1.2,.8)
   for(const i of [-1,1])for(const j of [-1,1])chair(gf+i*.35,gr+j*.62,0,j)
  }}

 // ---- innerväggar (lila LED-ljus gör väggarna ljust lila)
 const iw=(f0,r0,f1,r1,holes=[])=>wall(f0,r0,f1,r1,CH,INTW,holes,null,1,.1)
 iw(-3.6,2.6,-3.6,hw-.1)          // gången går mellan de två dörrarna; den lila väggen är längst in, bortom vänstra dörren
 iw(2.4,-hw+.1,2.4,2.6)           // mellan köket och matsalen
 b(-3.54,3.85,CH/2,.01,CH,2.48,PURPLE)
 // golvet: plankor längs gången och längs matsalen, klinker i köket
 for(let r=2.7;r<hw;r+=.21)b(-.6,r,.002,5.9,.004,.015,PLANK2)
 for(let f=2.55;f<hl;f+=.21)b(f,0,.002,.015,.004,2*hw-.2,PLANK2)
 b(-1.6,-1.25,.003,7.9,.004,7.6,0x9a9892);b(-4.6,3.85,.003,1.95,.004,2.45,0x9a9892)

 // ---- gången: stendisk i två delar med en lucka in till köket
 function counter(f0,f1){
  const m=(f0+f1)/2,len=f1-f0
  b(m,2.9,.55,len,1.1,.55,STONE);b(m,2.9,1.125,len+.08,.05,.64,WH);solid(m,2.9,len,.6)
  for(let h=.12;h<1.05;h+=.09)b(m,3.18,h,len-.04,.045,.012,[0x6b625a,0x48423e,0x60574f][Math.round(h*11)%3])
  b(m,3.19,.03,len,.025,.02,LED)
  for(const f of [f0,f1])b(f,3.0,.55,.05,1.1,.45,WH)
 }
 counter(-3.5,.1);counter(1.0,2.3)
 b(-1.05,2.85,1.22,.38,.14,.32,BLK);b(-.6,2.95,1.17,.1,.04,.16,0x33373b)         // kassan
 s(-.25,2.9,1.24,.32,.12,.32,0xe7a6c9);for(const [df,c] of [[-.07,0xffd24a],[.06,0x7bd36a],[0,0xff6b5a]])s(-.25+df,2.9,1.3,.1,.08,.1,c)
 b(-3.53,3.0,2.0,.05,.5,.85,BLK)                                                   // tv:n uppe vid väggen
 // mot fönstret: glaskyl, barbänk med röda barstolar, Coca-Cola-kylen och glassfrysen längst in
 b(2.05,4.77,.975,.8,1.95,.62,0x2a2c2f);glass(2.05,4.45,.97,.68,1.72,.02);solid(2.05,4.77,.8,.64)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)b(1.79+j*.17,4.6,.32+i*.42,.07,.26,.07,[COKE,0xf2a23a,0x2a7bd3,0x5fbf4a][(i+j)%4])
 b(.75,4.85,1.05,1.6,.05,.45,0x2b2729);solid(.75,4.85,1.6,.45)
 for(const f of [.35,1.15]){
  cyl(f,4.3,.78,.2,.08,0x7a1f2a);cyl(f,4.3,.4,.03,.75,0x5a3a24);b(f,4.12,1.05,.34,.4,.04,0x5a3a24)
  for(const k of [-1,1])b(f+k*.14,4.3,.38,.03,.76,.03,0x5a3a24)
 }
 b(-.6,4.77,1.0,.8,2.0,.62,COKE);glass(-.6,4.45,1.05,.66,1.6,.02);solid(-.6,4.77,.8,.64)
 for(const k of [-1,1])b(-.6+k*.36,4.45,1.05,.03,1.7,.02,0xeaf6ff)
 sign('Coca-Cola',-.6,4.44,1.62,.66,.24,2,'#c8102e','#ffffff')
 b(-3.3,3.75,.42,.45,.84,.9,0xd22030);b(-3.3,3.75,.86,.48,.04,.93,0xf4f4f2);glass(-3.3,3.75,.89,.4,.02,.82);solid(-3.3,3.75,.48,.95)

 // ---- matsalen
 // buffén längs väggen: vitt skåp, stålkanter, kantiner med mat och en hylla ovanför
 b(2.82,.3,.45,.66,.9,3.4,WH);b(2.82,.3,.92,.72,.04,3.46,STEEL);b(3.16,-.5,.35,.01,.45,.6,BLK);solid(2.82,.3,.68,3.4)
 const food=[0xe4c56a,0x8a3b2b,0xd9a441,0xb3c56b,0x9f6aa8,0xe6d9b8]
 for(let i=0;i<6;i++){const r=-1.05+i*.56;b(2.82,r,.95,.5,.03,.5,STEEL);b(2.82,r,.965,.42,.02,.42,food[i])}
 b(2.62,.3,1.5,.36,.04,3.3,0x6b5a3e);for(const r of [-1.3,1.9])b(2.62,r,1.22,.03,.55,.03,0xc9a85a)
 for(let i=0;i<3;i++)cyl(2.62,-1.0+i*.25,1.6,.06,.16,STEEL)
 // mörka bord med svarta stolar vid fönstren
 function table(r0){
  b(4.95,r0,.74,1.1,.04,.8,TABLE);b(4.95,r0,.37,.08,.72,.08,BLK);b(4.95,r0,.02,.5,.03,.5,BLK);solid(4.95,r0,1.1,.8)
  for(const f of [4.65,5.25])for(const k of [-1,1]){
   const r=r0+k*.62
   b(f,r,.47,.44,.1,.44,BLK);b(f,r+k*.22,.8,.44,.6,.07,BLK)
   for(const df of [-.18,.18])for(const dr of [-.18,.18])b(f+df,r+dr,.21,.04,.42,.04,WOOD)
  }
 }
 table(1.85);table(-.95)
 // kaffebordet längst in, och dörren i bortre väggen
 b(4.6,-4.78,1.0,1.4,.04,.5,0xc59a62);for(const f of [4.0,5.2])b(f,-4.78,.5,.05,1.0,.05,WH);solid(4.6,-4.78,1.4,.5)
 cyl(4.25,-4.8,1.12,.07,.2,0x2a2c2f);for(let i=0;i<5;i++)cyl(4.55+i*.12,-4.75,1.07,.03,.1,0xdff1ff)
 cyl(5.35,-4.65,.3,.17,.6,BLK)
 b(3.2,-hw+.115,1.03,.88,2.05,.03,WH);b(3.2,-hw+.13,1.03,.98,2.13,.01,0xe9e9ef);b(3.55,-hw+.15,1.0,.12,.03,.04,STEEL)
 // lila LED längs taket
 for(const f of [2.47,hl-.12])b(f,0,CH-.05,.03,.03,2*hw-.3,0x9d8cff)

 // ---- köket, efter fotot taget från disken in mot köket (ca 3,7 x 4,5 m): vitt kakel, köksö med träskiva
 //      och kantiner, en hylla som hänger ovanför, och längs högra väggen kebabgrill, gasspis och stekbord
 //      med lådor under en stålkåpa. Den mörka dörren i vänstra väggen går till förrådet.
 const KX0=-1.4,KX1=2.35,KR0=-1.9,KR1=2.6,TILE2=0xf3f3f0,GROUT=0xc9c9c6
 iw(KX0,KR0,2.4,KR0)                                   // köksväggen längst in
 iw(KX0,KR0,KX0,KR1,[[-1.65,-.75,0,2.05]])             // vänstra köksväggen, med dörren till förrådet
 iw(-3.6,KR1,KX0,KR1)                                  // bakom disken, mellan gången och förrådet
 door(KX0,-.75,false,-.9,2.05,0x3a3a3c,-1,STEEL)
 b((KX0+KX1)/2,(KR0+KR1)/2,.0045,KX1-KX0,.004,KR1-KR0,0x8e918f)
 // vitt kakel (stora plattor) på väggarna i köket
 const tiles=(f0,r0,f1,r1,face)=>{const along=r0===r1,m=along?(f0+f1)/2:(r0+r1)/2,len=along?f1-f0:r1-r0,k=(along?r0:f0)+face*.057
  along?b(m,k,CH/2,len,CH,.01,TILE2):b(k,m,CH/2,.01,CH,len,TILE2)
  for(let h=.3;h<CH;h+=.3)along?b(m,k+face*.006,h,len,.012,.004,GROUT):b(k+face*.006,m,h,.004,.012,len,GROUT)
  for(let q=(along?f0:r0)+.6;q<(along?f1:r1);q+=.6)along?b(q,k+face*.006,CH/2,.012,CH,.004,GROUT):b(k+face*.006,q,CH/2,.004,CH,.012,GROUT)}
 tiles(KX0,KR0,KX1,KR0,1);tiles(KX0,-.75,KX0,KR1,1);tiles(KX0,KR0,KX0,-1.65,1)
 // köksön: rostfri underdel, träskiva, kantiner längst in och två bägare med bestick
 b(-.2,-.75,.42,.8,.84,2.2,STEEL);b(-.2,-.75,.87,.92,.06,2.3,0xb7834f);solid(-.2,-.75,.92,2.3)
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){const f=-.4+i*.4,r=-1.68+j*.24;b(f,r,.905,.36,.03,.22,0xaab0b3);b(f,r,.915,.3,.01,.17,j%2?0x8fae5a:0xd9c27a)}
 for(const f of [-.32,-.1])cyl(f,-.55,1.0,.08,.22,STEEL)
 // hyllan som hänger från taket: vita formar och flaskor
 for(const df of [-.2,.2])for(const dr of [-.43,.43])b(-.45+df,-1.3+dr,1.85,.025,.62,.025,STEEL)
 for(const df of [-.2,.2])b(-.45+df,-1.3,2.35,.015,.4,.015,STEEL)
 for(const h of [1.55,2.12])b(-.45,-1.3,h,.45,.03,.9,STEEL)
 b(-.45,-1.3,1.67,.38,.2,.8,0xf4f4f0);b(-.45,-.98,2.22,.36,.16,.42,0xf4f4f0)
 cyl(-.45,-1.62,2.27,.04,.3,0x5c1a1d);cyl(-.45,-1.48,2.25,.05,.26,0xc8933a);cyl(-.45,-1.35,2.26,.04,.28,0xdcdccc)
 // högra väggen: mörk stänkskiva, stålkåpa, kebabgrill, gasspis och stekbord med lådor
 b(KX1-.015,-.3,1.55,.02,1.3,3.1,0x3d4043);b(1.9,-.3,2.25,.95,.5,3.2,STEEL)
 b(1.975,-1.5,.42,.7,.84,.62,STEEL);b(2.12,-1.5,1.4,.3,1.1,.5,0x9aa0a3);cyl(1.84,-1.5,1.32,.12,.6,0x8a5a3a)
 cyl(1.84,-1.5,1.64,.05,.06,STEEL);for(const h of [1.15,1.35,1.55])b(1.96,-1.23,h,.08,.05,.03,BLK)
 b(1.975,-.7,.42,.75,.84,.8,STEEL);b(1.975,-.7,.86,.7,.03,.75,BLK);cyl(1.85,-.6,.96,.18,.16,STEEL)
 b(1.975,.45,.42,.75,.84,1.5,0x5f6366);b(1.975,.45,.865,.72,.04,1.45,BLK);b(1.61,.45,.78,.03,.12,1.45,0x8c9093)
 for(const r of [.08,.82])for(const h of [.25,.55]){b(1.598,r,h,.02,.26,.68,0x6b6f72);b(1.585,r,h+.09,.03,.03,.5,STEEL)}
 solid(1.975,-.32,.78,3.1)

 // ---- förrådet bakom köket (gissat: inga bilder därifrån): hyllor med kartonger, kylar och frysbox
 b(-5.2,-2,.45,.7,.9,2.4,STEEL);b(-5.2,-2,.92,.74,.04,2.44,0xd4d7d9);solid(-5.2,-2,.7,2.4)
 {const p=pt(x,z,a,-5.18,-2),q=pt(x,z,a,-5.18,-1),st=pt(x,z,a,-3.95,-2);globalThis.KVRPGPLATS={x:p[0],z:p[1],y:y0+1.02,yaw:atan2(q[0]-p[0],q[1]-p[1]),sx:st[0],sz:st[1]}}   // Oskar 0.230: RPG:n ligger på bänken (rpg.js), sx,sz = där man står
 b(-5.15,.3,1.0,.7,2.0,.8,0xe8eaec);b(-4.79,.3,1.0,.02,1.9,.02,0x9a9ea2);solid(-5.15,.3,.7,.8)
 for(let i=0;i<8;i++)b(-4.7,4.6,.03+i*.05,.45,.05,.45,i%2?0xf2efe8:0xc44a35)
 for(const f of [-4.0,-2.2])for(const k of [-1,1])b(f,-4.75+k*.22,1.0,.03,2.0,.03,0x8c9093)
 for(const h of [.15,.8,1.45])b(-3.1,-4.75,h,1.85,.03,.5,0x8c9093)
 for(const [f,h,c] of [[-3.6,.32,0xc9a46a],[-2.9,.32,0xb88e55],[-3.4,.97,0xd7b37a],[-2.6,.97,0xc9a46a],[-3.2,1.62,0xb88e55]])b(f,-4.75,h,.55,.3,.42,c)
 solid(-3.1,-4.75,1.9,.5)
 b(.8,-4.65,.42,1.5,.84,.7,0xf2f2f0);b(.8,-4.32,.7,1.3,.04,.02,0x9a9ea2);solid(.8,-4.65,1.5,.7)
 for(let i=0;i<3;i++)b(-.6,-4.7,.15+i*.28,.6,.26,.4,0x2c5fa8)

 // ---- husvagnen bakom västra gaveln (Street View): vit med orange-bruna ränder, dragstången åt väster.
 //      Bredvid: blå tunna, Coca-Cola-parasoll med röd fot och ett litet bord, och det vita elskåpet vid husknuten.
 //      Oskarversion: man kan gå in genom dörren på norra sidan. Inne: soffgrupp med bord längst fram,
 //      stång med en figur som dansar runt den (sportig dräkt: linne och korta träningsbyxor), pentry och säng längst bak.
 {
  const [cx,cz]=pt(x,z,a,-9.4,-6.2),gy=heightAt(D,cx,cz),V=site(cx,cz,a,gy,D),I=site(cx,cz,a,gy+.55,D)
  const CREAM=0xf2ecdc,BAND=0xd8794a,BAND2=0x9a4f2c,FRAME=0x5d5f5c,INC=0xf1ebdd,WOOD=0xc49a6c,LOCK=0xe2d3b8,CUSH=0x5b6f8a,CURT=0xc98b5a
  // utsidan: chassi, golv, tak med takluckan, sned front nertill, ränder, hjul, stödben, baklyktor och dragstång
  V.b(0,0,.4,4.3,.1,1.9,0x3a3a3a);V.b(0,0,.5,4.6,.1,2.2,CREAM)
  V.b(0,0,2.6,4.66,.1,2.26,0xe6e0cf);V.b(.5,0,2.71,.42,.12,.42,0xdcd6c6)
  V.b(-2.45,0,.92,.22,.95,2.16,CREAM,0,-.22)
  for(const k of [-1,1]){
   V.b(0,k*1.105,1.06,4.62,.15,.012,BAND);V.b(0,k*1.105,.94,4.62,.05,.012,BAND2)
   V.cyl(0,k*1.02,.3,.3,.2,BLK,PI/2);V.b(0,k*1.112,.66,.9,.12,.02,0xbdb6a4)
   for(const f of [-2,2])V.b(f,k*.9,.22,.06,.44,.06,0x555555)
   V.b(2.31,k*.85,.75,.02,.12,.2,0xc8202a)
   V.b(-2.95,k*.275,.45,1.4,.08,.08,0x5a5a5a,0,0,k*.4)
  }
  V.b(2.305,0,1.06,.012,.15,2.22,BAND)
  V.b(-3.62,0,.45,.22,.12,.12,BLK);V.b(-2.7,0,.62,.4,.34,.75,CREAM)
  V.cyl(-3.3,0,.24,.02,.42,0x777777);V.cyl(-3.3,0,.08,.08,.06,BLK,PI/2)
  V.solid(-2.95,0,1.4,.9)
  // trappsteget utanför dörren
  V.b(.6,-1.4,.24,.7,.05,.44,0x8d8d8d);for(const f of [.32,.88])V.b(f,-1.4,.11,.04,.22,.4,0x6d6d6d)
  V.pad(.6,-1.35,.8,.5,.27)
  // väggarna (krämvita ute, ljusa inne) med fönster och dörrhål. Fönstren på södra sidan sitter där de är på bilden.
  I.wall(-2.3,1.065,2.3,1.065,2,INC,[[-1.675,-.925,.95,1.45],[.45,1.75,.95,1.45]],CREAM,-1,.07,FRAME)
  I.wall(-2.3,-1.065,2.3,-1.065,2,INC,[[-1.675,-.925,.95,1.45],[.2,1,0,1.8]],CREAM,1,.07,FRAME)
  I.wall(-2.265,-1.03,-2.265,1.03,2,INC,[[-.75,.75,.9,1.45]],CREAM,1,.07,FRAME)
  I.wall(2.265,-1.03,2.265,1.03,2,INC,[[-.55,.55,1,1.4]],CREAM,-1,.07,FRAME)
  I.door(.2,-1.065,true,.8,1.8,0xe8e0cc,-1,0x9a9a9a,true)
  I.pad(0,0,4.6,2.2,0);I.room(0,0,4.46,2.06)
  I.b(0,0,.005,4.46,.01,2.06,0xa98a64);I.b(0,0,1.995,4.46,.01,2.06,0xf6f3ec);I.b(.5,0,1.985,.5,.02,.5,0xffffff)
  I.b(.6,-.6,.012,.7,.01,.5,0x6a4b3a)
  // gardiner vid fönstren
  for(const [f0,f1,k] of [[-1.675,-.925,1],[.45,1.75,1],[-1.675,-.925,-1]])for(const f of [f0-.08,f1+.08])I.b(f,k*.99,1.18,.16,.62,.03,CURT)
  for(const r of [-.83,.83])I.b(-2.21,r,1.16,.03,.62,.16,CURT)
  for(const r of [-.63,.63])I.b(2.21,r,1.2,.03,.5,.16,CURT)
  // längst fram: soffa runt bordet (U-form) och skåp ovanför
  I.b(-2.0,0,.2,.46,.4,2.06,WOOD);I.b(-1.99,0,.46,.44,.12,2.0,CUSH);I.b(-2.17,0,.72,.1,.4,2.0,CUSH)
  for(const k of [-1,1]){
   I.b(-1.46,k*.8,.2,.62,.4,.46,WOOD);I.b(-1.46,k*.8,.46,.62,.12,.44,CUSH);I.b(-1.46,k*.975,.72,.62,.4,.1,CUSH)
   I.b(-1.51,k*.85,1.75,.72,.4,.36,WOOD);I.b(-1.51,k*.665,1.75,.66,.34,.01,LOCK)
  }
  I.b(-2.05,0,1.75,.36,.4,2.06,WOOD);I.b(-1.865,0,1.75,.01,.34,1.96,LOCK)
  I.b(-1.62,0,.72,.66,.04,1.0,0xd8cdb8);I.cyl(-1.62,0,.35,.04,.7,0x9a9a9a)
  I.cyl(-1.48,.22,.79,.04,.1,0xd0453a);I.cyl(-1.72,-.18,.79,.04,.1,0xf2f2f2);I.b(-1.64,.05,.745,.3,.01,.22,0xf0e6c8)
  I.solid(-1.69,0,1.08,2.06)
  // stången mitt i vagnen med en rund matta under
  const PF=-.55
  I.cyl(PF,0,.007,.62,.01,0x3a3346);I.cyl(PF,0,.02,.16,.03,0xb8b8b8);I.cyl(PF,0,1.98,.07,.04,0xb8b8b8)
  I.cyl(PF,0,1.0,.025,2.0,0xe2e2e2);I.solid(PF,0,1.24,1.24)
  {const [u,v]=I.P(PF,0);const [ku,kv]=I.P(1.3,-.86);POLE={x:u,z:v,y:I.y0,R:.4,kam:[ku,I.y0+1.86,kv]}}   // kam: övervakningskameran till brotornet (Isak 1.13)
  // pentry mitt emot dörren: skåp, bänkskiva med diskho och tvåplattsspis, väggskåp
  I.b(.6,.755,.43,1.1,.86,.55,0xf2eee6)
  for(const i of [0,1,2]){I.b(.235+i*.365,.475,.47,.33,.7,.01,0xe8e2d6);I.b(.235+i*.365,.468,.76,.12,.02,.015,0x888888)}
  I.b(.6,.75,.88,1.14,.04,.6,0xcfc6b6)
  I.b(.32,.78,.9,.38,.012,.34,0xb8bec2);I.b(.32,.78,.903,.3,.01,.26,0x8f969a)
  I.cyl(.32,.99,.98,.015,.16,0xc8c8c8);I.b(.32,.93,1.05,.03,.025,.14,0xc8c8c8)
  I.b(.85,.76,.905,.42,.012,.42,0x1d1d1f);for(const f of [.75,.95])I.cyl(f,.76,.915,.07,.008,0x555555)
  I.cyl(.95,.76,.99,.08,.14,0xc23b2b)
  I.b(.6,.85,1.75,1.1,.4,.36,WOOD);for(const f of [.33,.87])I.b(f,.665,1.75,.52,.34,.01,LOCK)
  I.solid(.6,.755,1.1,.6)
  // sängen längst bak, tvärs över vagnen, med skåp ovanför
  I.b(1.715,0,.22,1.03,.44,2.06,WOOD);I.b(1.715,0,.52,1.0,.16,2.0,0xf4f1ea)
  I.b(1.715,-.25,.61,1.02,.05,1.5,0x6f8fb3);I.b(1.715,.47,.625,1.02,.07,.1,0x6f8fb3)
  for(const f of [1.47,1.95])I.b(f,.78,.65,.42,.1,.36,0xffffff)
  I.b(2.05,0,1.75,.36,.4,2.06,WOOD);I.b(1.865,0,1.75,.01,.34,1.96,LOCK)
  I.solid(1.715,0,1.03,2.06)
  I.light(-.3,0,1.85,0xffd2b0,.9)
 }
 cyl(-6.7,-4.6,ground(-6.7,-4.6,.45),.29,.9,0x1d5fc8);solid(-6.7,-4.6,.6,.6)
 b(-6.05,-4.55,ground(-6.05,-4.55,.75),.32,1.5,.55,WH);solid(-6.05,-4.55,.35,.58)
 {
  const pf=-7.8,pr=-4.3,[u,v]=S.P(pf,pr)
  cyl(pf,pr,ground(pf,pr,.05),.28,.1,0xd0202a);cyl(pf,pr,ground(pf,pr,1.15),.025,2.2,0xdddddd)
  CONE.push([u,y0+ground(pf,pr,2.3),v,2.1,.45,2.1,0x1d1d1f,-a])
  cyl(pf+.55,pr-.3,ground(pf+.55,pr-.3,.7),.3,.03,0x6f6f6f);cyl(pf+.55,pr-.3,ground(pf+.55,pr-.3,.35),.03,.7,0x6f6f6f)
 }

 // ---- innertaket: spotlights med lila ring, och en lampa i varje del
 for(const [f,r] of [[3.3,-4],[4.8,-4],[3.3,-2],[4.8,-2],[3.3,0],[4.8,0],[3.3,2],[4.8,2],[3.3,4],[4.8,4],[-2.5,4],[-1,4],[.5,4],[2,4],[0,-.9],[1.5,-.9],[0,1.5],[1.5,1.5],[-3.5,-3],[-3.5,.5],[.5,-3.5]]){
  cyl(f,r,CH-.005,.13,.01,0x8a78ff);cyl(f,r,CH-.012,.08,.012,0xffffff)
 }
 light(4,0,2.3,0xc4b5ff,1);light(-.6,3.9,2.3,0xb7c6ff,.9);light(.5,.3,2.3,0xffffff,1);light(-3.5,-2.5,2.3,0xffe8cc,.6)
}

// ---------------------------------------------------------------- ICA Nära Bron (Isak 0.54)
// Butiken går att gå in i. Fasaden och lagret ritas av Kevins kod i world.js (type 1, huset får open = true så att
// det gamla massiva huset inte krockar). Här byggs insidan: golv, väggarnas insida, innertak, skjutdörrar av glas,
// frukt och grönt, hyllor, kylar med mejeri och drycker, frysboxar, bröd, lösgodis, kassan med ICA-Jocke och
// paketdisken för Ollkens Åkeri. f går längs fasaden (entrén vid f 1.1–5.3), r inåt från parkeringen
// (fasaden på r = -d/2, lagret börjar på r = 0). PL.ica(P) säger var i butiken man står (game.js sköter köpen).
let icaSite=null
const SLIDES=[]
function ica(D){
 const house=D.houses.find(o=>o[5]===1);if(!house)return
 house.open=true
 const [x,z,w,d,a]=house,hw=w/2,hd=d/2,y0=heightAt(D,x,z),FL=.32,CH=3.4,r0=-hd,mid=r0/2,depth=hd
 // Isak 1.29: hela insidan är spegelvänd (f blir -f), för på riktigt sitter entrén på västra halvan av fasaden.
 // Isak 1.31: ny planlösning som i den riktiga butiken. Bilderna kommer från butikens Instagram (december 2026) och Google Maps,
 // och Isak har berättat var allt står. Man står i dörren och tittar in: f minus är vänster, f plus är höger, r = 0 är längst in.
 //   slussen f 1.1..5.3 (in till vänster, ut till höger) · lösgodis på slussens baksida · frukt, ost och bröd till vänster
 //   frysar på vänstra kortsidan · kylar längs hela väggen längst in · läsken i mitten · kassor, kaffehörna och paket till höger
 const Q=site(x,z,a,y0,D),S={...Q,P:(f,r)=>Q.P(-f,r)}
 const b=(f,r,h,w,l,d,c,rx=0,rz=0,yaw=0)=>Q.b(-f,r,h,w,l,d,c,rx,-rz,-yaw),glass=(f,...q)=>Q.glass(-f,...q),solid=(f,r,w,d,yaw=0)=>Q.solid(-f,r,w,d,-yaw)
 const ball=(f,...q)=>Q.s(-f,...q),cyl=(f,r,h,rad,l,c,rx=0,rz=0)=>Q.cyl(-f,r,h,rad,l,c,rx,-rz)
 const pad=(f,r,w,d,h,h1=h,yaw=0)=>Q.pad(-f,r,w,d,h,h1,PI-yaw),room=(f,...q)=>Q.room(-f,...q),light=(f,...q)=>Q.light(-f,...q),glow=(f,...q)=>Q.glow(-f,...q)
 const sign=(t,f,r,h,w,l,face,...q)=>Q.sign(t,-f,r,h,w,l,(4-face)%4,...q),quad=(q,c)=>Q.quad(q.map(([f,r,h])=>[-f,r,h]).reverse(),c)
 icaSite={x,z,a,y0,hw,hd}
 const WALL=0xf4f1ea,FLOOR=0xd9d1c3,SHELF=0xc9ccce,RED=0xe3000f,DARK=0x2e3236,BODY=0x3a3f44,WOOD=0xb98a55
 const PROD=[0xe3000f,0xffc20e,0x2f7d32,0x1f5fa8,0xf28c28,0x7a3e9d,0xf4f4f0,0x8b5a2b]
 const twoSigns=(t,f,r,h,W,L,bg,fg)=>{sign(t,f,r-.012,h,W,L,2,bg,fg);sign(t,f,r+.012,h,W,L,0,bg,fg)}
 const KLIPP=['#ffd200','#e3000f'],ROD=['#e3000f','#ffffff']
 // ---- väggar som man krockar med: lagret, gavlarna och fasaden med öppning för entrén
 // William 0.163: lagret, med plats för garaget i baksidan (icagarage.js)
 {const {f0,f1,r0:g0}=RUM;Q.solid((f0-hw)/2,hd/2,f0+hw,hd);Q.solid((f1+hw)/2,hd/2,hw-f1,hd);Q.solid((f0+f1)/2,g0/2,f1-f0,g0)}
 Q.room((RUM.f0+RUM.f1)/2,(RUM.r0+hd)/2,RUM.f1-RUM.f0,hd-RUM.r0);icaGarage(D,house,{...Q,y0})
 for(const s of [-1,1])solid(s*(hw-.15),mid,.3,depth)
 solid((-hw+1.1)/2,r0+.15,1.1+hw,.34);solid((5.3+hw)/2,r0+.15,hw-5.3,.34)
 // ---- golvet: ljus terrazzo med små prickar
 b(0,mid,FL-.03,w-.6,.06,depth-.3,FLOOR)
 for(let i=0;i<1300;i++){const u=(i*.61803)%1,v=(i*.75488)%1,s=.022+(i%4)*.009
  b(-hw+.5+u*(w-1),r0+.4+v*(depth-.8),FL+.001,s,.003,s*.8,[0xa1978a,0xb7a48c,0xf1ebe0,0x857d73][i%4],0,0,i)}
 pad(0,mid,w-.6,depth-.3,FL);room(0,mid,w-.7,depth-.6)
 // ---- vitt tak, silvriga ventilationsrör, mörka skenor och rader med lysrör
 glow(0,mid,CH,w-.6,.06,depth-.3,0xdedcd6)
 for(const r of [-1.9,-4.4,-6.9,-9.8,-12.9])for(let f=-14;f<15;f+=4){glow(f,r,CH-.22,2.6,.05,.1,0xffffff);b(f,r,CH-.17,2.7,.05,.16,0xe9e9e6)}
 for(const r of [-3.1,-8.3])b(0,r,CH-.08,w-.8,.08,.07,0x54585c)
 for(const [r,rad] of [[-1.25,.24],[-10.35,.2]]){cyl(0,r,CH-.34,rad,w-1.4,0xb4b9be,0,PI/2)
  for(let f=-15;f<15.5;f+=1.5)cyl(f,r,CH-.34,rad+.012,.05,0x90969b,0,PI/2)}
 cyl(-4.2,-6.2,CH-.34,.18,9.9,0xb4b9be,PI/2)
 for(const f of [-9,0,9])light(f,-7,CH-.3,0xf4f7ff,1.15)
 // ---- väggarnas insida och det röda bandet högst upp
 const IH=(FL+CH)/2,IL=CH-FL
 b(0,-.03,IH,w-.62,IL,.04,WALL);b(0,-.06,FL+2.62,w-.64,.42,.03,RED)
 for(const s of [-1,1]){b(s*(hw-.32),mid,IH,.04,IL,depth-.3,WALL);b(s*(hw-.35),-5,FL+2.62,.03,.42,9.6,RED)}
 b((-hw+.3+1.1)/2,r0+.32,IH,1.1+hw-.3,IL,.04,WALL);b((5.3+hw-.3)/2,r0+.32,IH,hw-.3-5.3,IL,.04,WALL)
 b(3.2,r0+.32,(2.9+CH)/2,4.2,CH-2.9,.04,WALL)
 for(const f of [-4,-8,-11])b(f,r0+.35,1.75,2.6,1.4,.02,0x9fc3d6)
 // ---- entrén: ramp upp till golvet och skjutdörrar av glas som öppnas av sig själva
 pad(3.2,r0-.4,1.2,4.2,.02,FL,PI/2)
 quad([[1.1,r0-1,.03],[5.3,r0-1,.03],[5.3,r0+.2,FL+.005],[1.1,r0+.2,FL+.005]],0x9a9892)
 {const [u,v]=S.P(3.2,r0+.14);SLIDES.push({x:u,z:v,y:y0+FL,a,w:4.2,h:2.56,open:0})}
 sign('Ollkens Åkeri · Paketombud',-1.6,r0-.07,2.35,2.9,.42,2,'#1d3f6e','#ffffff')
 // ---- slussen: mörk matta, vit bakvägg, glas på sidorna. Dörren till vänster går in i butiken, dörren till höger går ut.
 const SB=-11.9,G0=-14.1,G1=-12.2
 b(3.2,(r0+SB)/2,FL+.006,4.1,.012,2.75,0x4a4d50)
 b(3.2,SB,IH,4.32,IL,.12,WALL);solid(3.2,SB,4.4,.16)
 for(const [f,inn] of [[1.1,1],[5.3,0]]){
  for(const [p,q] of [[r0+.3,G0],[G1,SB]]){const m=(p+q)/2,l=q-p;glass(f,m,FL+1.15,.04,2.2,l);b(f,m,FL+.12,.08,.24,l,0xb0222c);solid(f,m,.14,l)}
  for(const r of [G0,G1])b(f,r,FL+1.15,.1,2.3,.07,0xb0222c)
  b(f,(r0+.3+SB)/2,(FL+2.3+CH)/2,.1,CH-FL-2.3,SB-r0-.3,WALL)
  const [u,v]=S.P(f,(G0+G1)/2);SLIDES.push({x:u,z:v,y:y0+FL,a:a+PI/2,w:G1-G0,h:2.3,open:0})
  const e=inn?1:3,o=inn?.07:-.07
  sign(inn?'Välkommen in':'Utgång',f+o,(G0+G1)/2,FL+2.62,1.7,.34,e,...(inn?ROD:['#1f7a3a','#ffffff']))
  sign(inn?'Ingen utgång':'Utgång',f-o,(G0+G1)/2,FL+2.62,1.7,.34,(e+2)%4,...(inn?['#ffffff','#e3000f']:['#1f7a3a','#ffffff']))}
 glow(3.2,SB-.09,IH,4.1,IL,.01,0xe9e5dc);sign('Veckans bästa klipp!',2.2,SB-.11,FL+1.45,1.5,.6,2,...KLIPP);sign('Lågt pris varje dag',4.2,SB-.11,FL+1.45,1.5,.6,2,...ROD)
 sign('★ Kvalitetscertifierad butik',3.2,SB-.11,FL+2.35,2.3,.42,2,'#0f2a2a','#d8b65a')
 // röda kundkorgar innanför dörren till vänster
 for(let i=0;i<6;i++){b(.55,-11.55,FL+.12+i*.09,.5,.07,.36,0xd8121f);b(.55,-11.55,FL+.16+i*.09,.4,.02,.27,0x8e0d14)}
 solid(.55,-11.55,.55,.4)
 // ---- lösgodis på slussens baksida, precis bredvid kassan
 b(3.1,SB+.33,FL+.95,3.9,1.9,.5,0xf2f2f0);solid(3.1,SB+.33,3.9,.55)
 for(let i=0;i<4;i++)for(let j=0;j<7;j++){const f=1.44+j*.55,h=FL+.4+i*.42;b(f,SB+.6,h,.49,.34,.05,PROD[(i*5+j*3)&7]);b(f,SB+.64,h+.13,.49,.05,.03,0xffffff)}
 sign('Lösgodis',3.1,SB+.62,FL+2.15,1.8,.42,0,'#e64a8b','#ffffff')
 // ---- blommor, och frukt och grönt till vänster: backar längs fasaden och ett bord mitt på golvet
 for(let i=0;i<4;i++){const f=-1.2-i*.6;cyl(f,-14,FL+.2,.17,.4,0x3b4044);for(let j=0;j<5;j++)ball(f+(j-2)*.09,-14+(j%2-.5)*.14,FL+.55+(j%3)*.07,.13,.12,.13,[0xe64a8b,0xf6d046,0xf4f4f0,0xd8121f][(i+j)%4]);ball(f,-14,FL+.44,.34,.16,.3,0x3f7d3a)}
 solid(-2.1,-14,2.4,.5);sign('Blommor',-2.1,r0+.38,FL+1.5,1.4,.32,0,'#3f7d3a','#ffffff')
 const FR=[0x6aa84f,0xf2a33a,0xf6d046,0xd8342c,0x93c47d,0x8e5a33,0xd98a4a,0x7a2f4a]
 const crate=(f,r,k,s)=>{b(f,r,FL+.8,1.4,.14,.95,0x4a7a45,s*.2);for(let j=0;j<18;j++){const u=(j%6-2.5)*.21,v=(Math.floor(j/6)-1)*.27;ball(f+u,r+v,FL+.93-s*v*.2,.2,.18,.2,FR[k&7])}}
 b(-8.3,-13.95,FL+.36,8.8,.72,1.05,WOOD);solid(-8.3,-13.95,8.8,1.05);for(let i=0;i<6;i++)crate(-11.95+i*1.46,-13.9,i,-1)
 b(-7.6,-11.35,FL+.36,4.5,.72,1.05,WOOD);solid(-7.6,-11.35,4.5,1.05);for(let i=0;i<3;i++)crate(-9.06+i*1.46,-11.35,i+5,-1)
 sign('Frukt & grönt',-8.3,r0+.38,FL+2.6,3,.46,0,'#2f7d32','#ffffff');twoSigns('Frukt & grönt',-7.6,-11.35,2.85,2.2,.4,'#2f7d32','#ffffff')
 // ---- runda ostbordet med rödrutig duk, och kylen med ost bredvid (bild från december 2026)
 {const f=-2.4,r=-11.2
  cyl(f,r,FL+.42,.1,.8,0x9aa0a6);cyl(f,r,FL+.84,.62,.05,0xf6efe9)
  for(let i=0;i<16;i++){const v=i*PI/8;b(f+Math.cos(v)*.6,r+Math.sin(v)*.6,FL+.72,.03,.24,.22,i%2?0xe9a7a7:0xf8f4f0,0,0,v)}
  for(let i=0;i<3;i++)b(f-.3+i*.12,r+.12,FL+.94,.3,.12,.24,[0xf2c94c,0xe8b33a,0xf6d978][i],0,0,i*.6)
  b(f+.2,r-.15,FL+.89,.5,.04,.34,0xa8322a);b(f+.22,r+.22,FL+.89,.36,.05,.24,0xd9583c)
  for(const k of [0,1]){cyl(f-.02+k*.1,r-.02,FL+1.0,.035,.24,0x1d1512);cyl(f-.02+k*.1,r-.02,FL+1.15,.015,.08,0xd8b65a)}
  for(const [v,p] of [[0,'119:-'],[PI,'199:-']]){const s=v?-1:1;sign('KLIPP! '+p,f,r+s*.66,FL+.62,.8,.34,v?2:0,...KLIPP)}
  solid(f,r,1.25,1.25)
  b(f-1.15,r,FL+.32,.8,.64,.8,0x24428a);glass(f-1.15,r,FL+.86,.78,.44,.78);b(f-1.15,r,FL+1.1,.84,.06,.84,0x15171a);for(let i=0;i<6;i++)b(f-1.4+(i%3)*.25,r-.16+(i>2?.32:0),FL+.72,.2,.14,.24,i%2?0xf2c94c:0xf6d978)
  solid(f-1.15,r,.85,.85)
  twoSigns('Veckans bästa klipp!',f-.5,r,2.85,1.9,.5,...KLIPP)}
 // ---- hyllorna: tre rader som går åt samma håll som kylarna, med en gång tvärs över. Varje sida har sin sort.
 const JUL=[0x2a120e,0x2a120e,0x3a1a12,0x2a120e,0x111111],LASK=[0xf6d046,0xd8121f,0x111111,0xf28c28,0x9fd0e8,0x2f7d32,0xf6d046,0xe64a8b]
 const MAT=[0xc4252b,0xe8b93a,0x3f7d3a,0x2f5f9a,0xd98336,0xefe9dc,0x7a4a2a,0xd9d3c4,0x5f3d78,0x9fbfd0,0xb8c48a],ETI=[0xf6f2e8,0xf2d36a,0xf6f2e8,0xb0222c]
 const side=(f0,f1,r,k,H,kind)=>{const L=f1-f0,fc=(f0+f1)/2,n=5,dh=(H-.18)/n
  for(let i=0;i<n;i++){const h=FL+.16+i*dh
   b(fc,r+k*.26,h,L,.03,.44,SHELF);b(fc,r+k*.485,h+.005,L,.05,.02,0xffffff)
   if(kind==='lask'||kind==='must'){const m=Math.floor(L/.145),B=kind==='must'?JUL:LASK
    for(let j=0;j<m;j++){const big=i<1||i===n-1,g=big?.33:.25,u=f0+.08+j*.145,c=B[(Math.floor(j/6)+i*3)%B.length]
     b(u,r+k*.36,h+.015+g*.4,.105,g*.8,.2,c);b(u,r+k*.36,h+.015+g*.9,.045,g*.2,.05,kind==='must'?0xd8121f:0xf4f4f0)
     if(j%2)b(u,r+k*.463,h+.015+g*.4,.1,g*.3,.006,kind==='must'?0xf4f1ea:0xffffff)}}
   else if(kind==='brod'){const m=Math.floor(L/.34);for(let j=0;j<m;j++)b(f0+.2+j*.34,r+k*.32,h+.1,.29,.15,.26,[0xc98d4c,0xb4733a,0xdba868,0x7d4d28][(i*3+Math.floor(j/3))%4])}
   else{const m=Math.floor(L/.29),big=kind==='chips';for(let j=0;j<m;j++){const g=big?.29:.17+((Math.floor(j/3)+i)%3)*.05;const q=Math.floor(j/2)+i*3+(k>0?2:0)+Math.round(-r),u=f0+.16+j*.29;b(u,r+k*.33,h+.015+g/2,.2+(q%3)*.02,g,.24,MAT[q%MAT.length]);b(u,r+k*.452,h+.015+g*.55,.14,g*.36,.006,ETI[(q>>1)%4])}}}}
 const rad=(f0,f1,r,H,fram,bak,skylt,...farg)=>{const L=f1-f0,fc=(f0+f1)/2
  b(fc,r,FL+.07,L,.14,.98,DARK);b(fc,r,FL+H/2,L,H,.06,0xe3e4e3);side(f0,f1,r,-1,H,fram);side(f0,f1,r,1,H,bak)
  for(const s of [f0,f1])b(s,r,FL+H/2,.05,H,1,0xd9dbdb)
  solid(fc,r,L+.1,1.02);twoSigns(skylt,fc,r,2.86,2.3,.42,...farg)}
 rad(-12.2,-5,-8.1,1.9,'brod','mat','Bröd & kakor','#8b5a2b','#ffffff')
 rad(-3.4,3,-8.1,1.9,'chips','mat','Chips & snacks',...ROD)
 b(-.2,-8.66,FL+1.02,1.5,.3,.1,0xd8121f);for(let i=0;i<9;i++)b(-.8+i*.15,-8.72,FL+1.05,.11,.2,.03,i%2?0xd8121f:0xf4f4f0);sign('Kexchoklad 12:-',-.2,-8.73,FL+.72,1.5,.24,2,'#d8121f','#ffffff')   // Oskar 0.193
 rad(-12.2,-5,-5.6,1.9,'mat','mat','Skafferi',...ROD)
 rad(-3.4,3,-5.6,1.9,'mat','mat','Kaffe & frukost','#5a3a22','#ffffff')
 rad(-12.2,-5,-3.1,1.9,'mat','mat','Konserver',...ROD)
 rad(-3.4,3,-3.1,2.15,'lask','must','Läsk & julmust','#d8121f','#ffffff')
 rad(8.6,14.2,-3.5,1.9,'mat','mat','Hushåll','#1f5fa8','#ffffff')
 // hyllgavlar: röda ställ med dubbla flaskor julmust, och skyltar
 for(const f of [-3.78,3.38]){b(f,-3.1,FL+.55,.6,1.1,.8,0xd8121f);for(let i=0;i<3;i++)for(let j=0;j<5;j++)for(let q=0;q<2;q++)b(f-.14+q*.28,-3.4+j*.15,FL+.3+i*.42+.16,.1,.3,.1,0x2a120e);solid(f,-3.1,.62,.82)}
 sign('Lågt pris varje dag',-5+.04,-5.6,FL+1.3,.9,.5,1,'#ffffff','#e3000f');sign('Veckans bästa klipp!',-5+.04,-8.1,FL+1.3,.9,.5,1,...KLIPP)
 sign('Stammis pris',3.04,-8.1,FL+1.3,.9,.5,1,'#f7c6d9','#e3000f');sign('Lågt pris varje dag',3.04,-5.6,FL+1.3,.9,.5,1,'#ffffff','#e3000f')
 // vita pelare
 for(const f of [-10.8,2.05])for(const r of [-3.1,-8.1])b(f,r,(FL+CH)/2,.38,CH-FL,.38,0xf4f4f2)
 // ---- kylarna längst in: en lång rad med glasdörrar och ljus inuti
 const cooler=(f0,f1,cols,burk)=>{const L=f1-f0,fc=(f0+f1)/2
  b(fc,-.14,FL+1.05,L,2.1,.1,BODY);b(fc,-.5,FL+2.12,L,.24,.86,BODY);b(fc,-.5,FL+.07,L,.14,.86,BODY)
  for(const e of [f0,f1])b(e,-.5,FL+1.05,.06,2.1,.8,BODY)
  glow(fc,-.82,FL+1.98,L-.2,.025,.04,0xffffff);glow(fc,-.2,FL+1.05,L-.1,1.8,.01,0xdfe6ea);glass(fc,-.93,FL+1.08,L,1.9,.02)
  for(let i=0;i<5;i++){b(fc,-.5,FL+.16+i*.38,L-.1,.02,.7,0xc9ced2)
   const st=burk?.15:.23,n=Math.floor((L-.2)/st)
   for(let j=0;j<n;j++){const c=cols[(Math.floor(j/4)+i*2)%cols.length],g=burk?.2:.27,u=f0+.18+j*st
    b(u,-.6,FL+.17+i*.38+g/2,burk?.09:.17,g,burk?.09:.3,c);if(burk)b(u,-.552,FL+.17+i*.38+g*.55,.05,.09,.006,0xc4fc37)}}
  for(let f=f0+.8;f<f1-.3;f+=.8){b(f,-.95,FL+1.08,.045,1.9,.04,0x1c1e20);b(f-.08,-.98,FL+1.1,.025,.7,.03,0x9aa0a6)}
  solid(fc,-.5,L,.86)}
 cooler(-15.9,-9.5,[0xf4f4f0,0x2a6fb5,0xf4f4f0,0x8ab6d6,0x2f7d32]);cooler(-9.5,-3.1,[0xa8322a,0xe9b7a7,0xf4f4f0,0xd9583c,0xf6d046]);cooler(-3.1,3.3,[0xf6d046,0xf4f4f0,0xe64a8b,0xf2a33a,0x2f7d32])
 cooler(3.3,8.1,[0xd8121f,0xd8121f,0x2f7d32,0xf28c28,0x1f5fa8,0x111111]);cooler(8.1,13.7,[0x111111,0x1f5fa8,0xf4f4f0,0xd8121f,0x111111,0x7a3e9d,0xf28c28],true)
 sign('Mejeri',-12.7,-.95,FL+2.13,1.6,.24,2,'#1f5fa8','#ffffff');sign('Chark & kött',-6.3,-.95,FL+2.13,1.9,.24,2,...ROD);sign('Ost & färdigmat',.1,-.95,FL+2.13,2.1,.24,2,'#2f7d32','#ffffff')
 sign('Kall dricka',5.7,-.95,FL+2.13,1.7,.24,2,...ROD);sign('Energidryck 15:-',10.9,-.95,FL+2.13,2.3,.24,2,'#111111','#c4fc37')
 b(15,-.06,FL+1.05,1.2,2.1,.05,0x8b8f93);b(14.55,-.1,FL+1.0,.12,.04,.04,0xc9ccd0);sign('Personal',15,-.1,FL+2.27,.9,.22,2,'#2e3236','#ffffff')
 // ---- frysarna på vänstra kortsidan: låga boxar med glaslock, cola på hyllan bakom och en röd glassbox närmast frukten
 {const f=-15.15,L=8
  b(f,-6,FL+.42,1.15,.84,L,0xf2f2f0);b(f+.585,-6,FL+.62,.02,.1,L,0x9aa0a6);solid(f,-6,1.2,L)
  for(let i=0;i<4;i++){const r=-9+i*2;glass(f,r,FL+.9,1.05,.03,1.9);for(const e of [-1,1])b(f,r+e*.98,FL+.9,1.12,.05,.04,0x5d6367)
   for(let j=0;j<12;j++)b(f-.36+(j%3)*.36,r-.72+Math.floor(j/3)*.48,FL+.76,.33,.05,.44,[0xd8121f,0xf6d046,0x2f7d32,0x1f5fa8,0xf4f4f0][(j+i*2)%5])}
  b(-15.86,-6,FL+1.2,.34,.04,L,SHELF);for(let j=0;j<44;j++){b(-15.86,-9.85+j*.179,FL+1.35,.11,.26,.11,0x2a0f0c);b(-15.86,-9.85+j*.179,FL+1.32,.115,.09,.115,0xd8121f);b(-15.86,-9.85+j*.179,FL+1.51,.045,.07,.045,0xd8121f)}
  sign('Frysvaror',-hw+.4,-6,FL+2.1,2.2,.44,1,'#5fa8d8','#ffffff')
  b(f,-10.75,FL+.4,1.1,.8,1.2,0xd8121f);b(f,-10.75,FL+.85,1.14,.1,1.24,0xb9bfc3);glass(f,-10.75,FL+.92,1,.03,1.1);solid(f,-10.75,1.15,1.25)
  for(let j=0;j<6;j++)b(f+.56,-11.15+j*.16,FL+.5,.012,.26,.1,PROD[(j*3+1)&7]);sign('Glass',f+.57,-10.75,FL+.2,.7,.2,1,'#d8121f','#ffffff')}
 // ---- kassorna till höger: två band. ICA-Jocke står i den vänstra, den andra är stängd.
 for(const [f,k] of [[6.5,1],[10.7,-1]]){
  b(f,-7.6,FL+.44,.8,.88,3.4,0xe6e7e6);b(f,-7.6,FL+.9,.86,.04,3.46,0x2a2c2f);b(f-k*.08,-6.95,FL+.925,.5,.02,1.9,0x111111);b(f-k*.41,-7.6,FL+.5,.02,.16,3.4,RED)
  b(f+k*.12,-8.25,FL+1.16,.35,.32,.42,DARK);b(f+k*.3,-8.25,FL+1.18,.02,.24,.34,0x7fd3ff);b(f-k*.22,-8.35,FL+1.02,.14,.16,.1,0x222222);b(f-k*.1,-7.85,FL+.93,.3,.012,.3,0x7fd3ff)
  cyl(f+k*.3,-6,FL+1.45,.025,1.1,0x9aa0a6);solid(f,-7.6,.86,3.46)}
 twoSigns('Kassa 1',6.8,-6,FL+2.12,.8,.34,...ROD);twoSigns('Kassa 2 · Stängd',10.4,-6,FL+2.12,1.3,.34,'#5b6166','#ffffff')
 // disken bakom kassorna: tobaksskåp mot butiken och tidningar mot utgången
 b(8.6,-6.05,FL+1,2.4,2,.4,0x40464c);b(8.6,-5.84,FL+1,2.3,1.9,.02,0xe3e4e3);solid(8.6,-6.05,3.4,.42)
 for(let i=0;i<4;i++)for(let j=0;j<8;j++)b(7.6+j*.285,-5.76,FL+.3+i*.46,.2,.28,.14,PROD[(i*3+j)&7])
 b(8.6,-9.35,FL+.6,2.2,1.2,.36,DARK);solid(8.6,-9.35,2.3,.4);for(let i=0;i<3;i++)for(let j=0;j<6;j++)b(7.72+j*.35,-9.56,FL+.3+i*.36,.29,.32,.02,[0xf4f1ea,0xf6d046,0xf4f1ea,0xe64a8b,0x8ab6d6][(i*2+j)%5],.15)
 sign('Tidningar',8.6,-9.56,FL+1.36,1.1,.22,2,'#2e3236','#ffffff')
 // röda stället med nougat och chips där man köar (Olle tar sin dubbelnougat här)
 b(4.3,-6.9,FL+.75,.5,1.5,.62,0xd8121f);b(4.3,-6.9,FL+1.53,.54,.08,.66,0x1d2f7a);for(let i=0;i<4;i++)for(let j=0;j<3;j++)b(4.56,-7.1+j*.2,FL+.26+i*.36,.05,.24,.17,PROD[(i*2+j+1)&7]);solid(4.3,-6.9,.52,.64)
 // Isak 0.59: personalen på bilderna har svarta kläder med ett litet rött ICA-märke. Jocke tittar mot kunden (mot f minus).
 {const f=7.55,r=-7.9,SKIN=0xe0ac84,STAFF=0x1b1d20
  for(const k of [-1,1]){b(f,r+k*.11,FL+.45,.2,.9,.18,0x2b3440);b(f,r+k*.3,FL+1.18,.15,.58,.14,STAFF);b(f-.02,r+k*.3,FL+.84,.13,.14,.12,SKIN)}
  b(f,r,FL+1.2,.28,.62,.46,STAFF);b(f,r,FL+1.58,.12,.1,.12,SKIN);b(f-.142,r+.12,FL+1.38,.01,.06,.1,RED);b(f-.142,r-.12,FL+1.36,.01,.06,.15,0xffffff)
  b(f,r,FL+1.79,.3,.34,.3,SKIN);b(f+.02,r,FL+1.98,.33,.1,.32,0x5a3a22);b(f+.14,r,FL+1.85,.06,.22,.32,0x5a3a22)
  for(const k of [-1,1])b(f-.151,r+k*.07,FL+1.81,.01,.035,.035,0x15171c)
  for(const s of [-1,1])sign('ICA-Jocke',f+s*.012,r,FL+2.32,1.2,.3,s>0?1:3,'#ffffff','#e3000f')}
 // ---- vid utgången: kaffehörnan "coffee dreams" och det röda Svenska Spel-stället
 {const f=7.5,r=r0+.62
  b(f,r,FL+.45,1.7,.9,.6,WOOD);b(f,r,FL+.92,1.76,.04,.66,0xe9e2d6);b(f,r+.305,FL+.45,.015,.84,.01,0x6d4a28);b(f,r0+.38,FL+1.65,1.7,1.45,.04,0xd9782e)
  for(const e of [-1,1])b(f+e*.87,r-.05,FL+1.65,.05,1.45,.45,WOOD);b(f,r+.02,FL+2.42,1.84,.3,.6,WOOD)
  sign('coffee dreams',f,r+.33,FL+2.42,1.7,.26,0,'#2a1c14','#ffffff')
  b(f+.2,r0+.42,FL+1.95,1,.56,.05,0x111111)
  b(f-.35,r,FL+1.27,.62,.66,.46,0x1c1d20);b(f-.5,r+.235,FL+1.36,.24,.34,.01,0xb9a08a);b(f-.2,r+.235,FL+1.42,.2,.16,.01,0x7fd3ff);b(f-.35,r+.2,FL+.97,.4,.03,.2,0x3a3d41)
  for(let i=0;i<3;i++)cyl(f+.25+i*.15,r,FL+1.1+(i%2)*.05,.05,.32+(i%2)*.1,0xe8d9bd)
  solid(f,r,1.8,.66)
  b(6.02,r0+.55,FL+.85,.42,1.7,.4,0xc4161c);for(let i=0;i<4;i++)b(6.02,r0+.76,FL+.35+i*.38,.34,.3,.015,i%2?0xf4f1ea:0xf6d046)
  sign('Spel & lotter',6.02,r0+.77,FL+1.62,.42,.14,0,...ROD);solid(6.02,r0+.55,.44,.42)}
 // burvagnar med paket som ska packas upp
 for(const f of [9.2,10.25]){for(const e of [-.42,.42])for(const q of [-.3,.3])b(f+e,r0+.75+q,FL+.85,.03,1.6,.03,0x9aa0a6);b(f,r0+.75,FL+.14,.88,.04,.64,0x9aa0a6)
  for(let i=0;i<4;i++){b(f+(i%2-.5)*.06,r0+.75,FL+.32+i*.33,.62+(i%2)*.14,.31,.5,i%3?0xa47648:0xc49a6c);b(f,r0+1.005,FL+.34+i*.33,.16,.1,.01,0xf4f4f0)};solid(f,r0+.75,.92,.68)}
 // ---- paketdisken (Ollkens Åkeri) och hyllan med paket bakom
 b(12.9,-11.8,FL+.5,3.6,1.0,.75,0x2d4f7c);b(12.9,-11.8,FL+1.02,3.7,.04,.82,0xe9e7e2);solid(12.9,-11.8,3.6,.8)
 b(13,r0+.62,FL+1.05,3.6,2.1,.5,0x8a8f94)
 for(let i=0;i<4;i++){b(13,r0+.62,FL+.1+i*.55,3.6,.04,.5,0xb9bdc0);for(let j=0;j<6;j++)b(11.5+j*.6,r0+.68,FL+.3+i*.55,.42+(j%3)*.08,.3+(j%2)*.08,.46,j%3?0xa47648:0xc49a6c)}
 twoSigns('Ollkens Åkeri · Paket',12.9,-11.8,2.75,2.6,.42,'#1d3f6e','#ffffff')
 // den runda övervakningsspegeln i taket framför kassorna
 ball(4.4,-9.6,CH-.12,.9,.5,.9,0xc3ccd2)
}

// Gilliniels 0.164: Gångporten under 56:an. f följer cykelbanan, r följer riksvägen.
function batPort(D){
 const x=-249.7,z=-1324.41,a=-.0717,y=heightAt(D,x,z)
 const {P,b,s,cyl,ground,quad}=site(x,z,a,y,D)
 const wall=0xb3b1a6,steel=0x65727a
 D.batPort=(X,Z)=>[cos(a)*(X-x)+sin(a)*(Z-z),cos(a)*(Z-z)-sin(a)*(X-x)]
 area([[-17,-1.37],[-5.2,-2.46],[5.2,-2.46],[17,-1.37],[17,1.37],[5.2,2.46],[-5.2,2.46],[-17,1.37]].map(q=>P(...q)),.041,0x707173)
 D.realSigns.push([...P(19.2,2.35),a+PI,'gc',-1,2.15],[-241,-1354.65,PI-.07,'yield',75,2.15])
 b(0,0,3.32,10.36,.32,5.75,0x858681)
 for(const k of [-1,1]){
  b(0,2.73*k,1.42,10.4,3.68,.48,wall)
  b(0,2.48*k,.23,10.36,.44,.06,0x777971)
  b(0,2.27*k,.09,10.4,.15,.46,0xaaa79a)
  b(0,2.42*k,2.94,10.4,.48,.22,0x858781,k*PI/4)
  for(const f of [-3.5,0,3.5])b(f,2.47*k,1.53,.022,2.96,.028,0x848582)
  b(k*2,0,3.135,1.65,.07,.27,0xfff2c7)
  for(const h of [3.53,3.79])b(k*5.01,0,h,.52,.32,6.42,h<3.6?0xa9a89f:0xd1d0c7)
  for(let i=-2;i<=2;i++){
   b(k*4.86,i*1.16,4.38,.085,1.03,.095,steel)
   b(k*4.91,i*1.16,4.33,.06,.65,1.13,0xc0c5bf)
  }
  b(k*4.86,0,4.91,.094,.1,6.02,steel)
  // Gilliniels 0.164: Väggarna stoppar spelaren nere i porten men lämnar vägen ovanpå fri.
  const path=[P(-12,5.45*k),P(-5.2,2.5*k),P(5.2,2.5*k),P(12,5.45*k)]
  for(let i=1;i<path.length;i++)D.rails.push([path[i-1],path[i],-47,1])
  for(const j of [-1,1]){
   const wing=(u,v)=>[u*k,v*j]
   for(const u of [0,.28])quad([[5.15,2.5+u,-.45],[12,5.45+u,-.45],[12,5.45+u,.36],[5.15,2.5+u,3.86]].map(([f,r,h])=>[...wing(f,r),h]),wall)
   quad([[5.15*k,2.5*j,3.86],[5.15*k,2.8*j,3.86],[12*k,5.75*j,.36],[12*k,5.45*j,.36]],0xe0ded2)
   // Gilliniels 0.168: Buskar längs skärningen, utanför cykelbanan.
   for(let n=0;n<12;n++){
    const f=k*(9+n*1.82),r=j*(7.6+1.3*sin(n*3.4))
    s(f,r,ground(f,r)+.33,1.75,1.32,1.6,n%2?0x55713b:0x68803a)
   }
  }
 }
 // Gilliniels 0.164: Gräsremsan framför OKQ8 lämnar infarten från Rasholmsvägen öppen.
 const verge=[[-236,-1359],[-229,-1355],[-216,-1356.3],[-213,-1357.4],[-214,-1358.6],[-231,-1358.4]]
 area(verge,.054,0x809546)
 for(let i=0;i<6;i++){
  const X=-229+i*2.7,Z=-1356.3-i*.25,h=heightAt(D,X,Z)
  const post=site(X,Z,0,h,D)
  post.cyl(0,0,.54,.046,1.08,0xf6f5f2);post.cyl(0,0,.93,.05,.13,0x325691)
 }
 const fore=[[-214,-1354.95],[-205,-1364],[-183,-1366],[-181,-1357],[-190,-1356],[-194,-1358],[-200,-1357],[-204,-1355.2]]
 D.parks.push(fore)
 area(fore,.046,0x696b6c)
 const shop=pt(-168,-1318.14,.8196,-28,0)
 const lot=rectP(...pt(...shop,.8196,-5.7,0),.8196,11.8,28.5)
 D.parks.push(lot);area(lot,.047,0x737576)
 const gate=[[-199,-1353],[-184,-1355],[-177,-1346],[-191,-1337],[-200,-1335],[-203,-1341]]
 D.parks.push(gate);area(gate,.044,0x777878)
 // Gilliniels 0.168: Asfalten binder ihop parkeringen, grinden och Småbåtsvägen.
 const infart=[[-204.7,-1337.5],[-197.3,-1328.8],[-196,-1326],[-203,-1324],[-206.8,-1323],[-208,-1325]]
 D.parks.push(infart);area(infart,.049,0x737576)
 // Gilliniels 0.168: Skjulet och de tre blågula vimplarna innanför nätet.
 const bod=site(-206,-1318,1.99,heightAt(D,-206,-1318),D)
 bod.b(0,0,1.29,5.1,2.62,3.35,0x909897)
 bod.b(0,0,2.66,5.55,.16,3.74,0x545e60,.07)
 bod.b(-2.63,0,1.27,.28,1.15,1.28,0xd4d3c7)
 bod.solid(0,0,5.1,3.35)
 for(const f of [5,9,13]){
  bod.cyl(f,1,4.35,.055,8.7,0xf2f2ef)
  for(let i=0;i<9;i++){
   const t=i/9,h=8.55-.88*t+.09*sin(i)
   for(let j=0;j<2;j++)bod.b(f+t*2.7,1+.1*sin(i),h-j*.17*(1-t),.34,.19*(1-t),.05,j?0xffd836:0x236497)
  }
 }
}

// Gilliniels 0.77: Parkeringarna delar kontur med körunderlaget och kartan.
function pirPark(D){
 const S=site(0,0,0,0,D),Y=(x,z)=>heightAt(D,x,z)
 function asphalt(p){
  D.parks.push(p)
  area(p,.052,0x737477)
 }
 function curb(path){
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],a=atan2(v-z,u-x),l=hypot(u-x,v-z),n=Math.ceil(l/1.2)
   for(let j=0;j<n;j++){
    const [cx,cz]=pt(x,z,a,(j+.5)*l/n,0)
    const dy=Y(...pt(x,z,a,(j+1)*l/n,0))-Y(...pt(x,z,a,j*l/n,0))
    S.b(cx,cz,Y(cx,cz)+.055,hypot(l/n,dy)-.012,.17,.16,0xbab5a8,0,atan2(dy,l/n),a)
   }
  }
 }
 function hedge(path){
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(hypot(u-x,v-z)/.64)
   for(let j=0;j<n;j++){
    const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
    S.s(X,Z,Y(X,Z)+.38,1.56,1.04+.22*sin(4*j),1.52,[0x557039,0x697b3e,0x486736][j%3])
   }
  }
 }
 // Gilliniels 0.77: Lämna grusvägen fri från cykelbanan till hopprampen.
 const gravel=D.plots.find(([p])=>p[0][0]===45&&p[0][1]===-240)
 if(gravel)gravel[0]=[[45,-240],[54,-245],[66,-224],[68,-219],[63,-216],[60,-217]]
 const lake=[[60,-219],[62,-221],[66,-222],[71,-221.5],[78,-219],[84,-216],[86,-214],[85.6,-211],[88,-207.4]]
 asphalt([...lake,[93.4,-200],[88.4,-197.7],[83.3,-204],[80,-205],[74,-207.4],[67,-209],[61,-209],[59,-211]])
 curb(lake.slice(2))
 hedge([[68,-208.25],[73,-207.3],[78,-205.6],[81,-204]])
 D.realSigns.push([84.35,-215,-1.98,'park',246,2.1])
 // Gilliniels 0.77: Övergångsställe och rundade refuger på sjösidan av Södra Kvicksundsvägen.
 const a=-.55,R=(f,r)=>pt(69.75,-185.54,a,f,r)
 for(let i=0;i<6;i++)D.paint.push([...R(10,i-2.5),a,3,.51])
 D.realSigns.push([...R(7.9,4.76),a,'cross',438,2.15],[...R(12,-4),a+PI,'cross',438,2.15])
 for(const [f,len] of [[5,5.6],[12.7,2.7],[18.6,3.8]]){
  const p=[]
  for(const k of [1,-1])for(let i=-4;i<=4;i++)p.push(R(f+k*(len/2-.85+.85*cos(i*PI/8)),-4.13+k*.85*sin(i*PI/8)))
  area(p,.092,0x87964e);curb([...p,p[0]])
 }
 const limit=D.signs.find(([x,z,,v,id])=>id===119&&v===30&&abs(x-101.096)<.1&&abs(z+197.938)<.1)
 if(limit)limit.splice(0,3,...R(18.6,4.7),a)
 const [lx,lz]=R(13.45,-4.2),ly=Y(lx,lz)
 S.cyl(lx,lz,ly+3.6,.083,7.2,0x737b80)
 S.b(lx,lz,ly+7.13,.64,.14,.36,0x515964,0,0,a)
 D.signs.push([...R(18.6,-4.13),a,30,438])
 area([R(8,-2.95),R(8,-7.2),R(11.9,-7.2),R(11.9,-2.95)],.054,0x848382)
 area([R(13.9,-3),R(13.9,-8),R(23,-8),R(23,-3)],.055,0x7d7c7b)
 // Gilliniels 0.78: Gångbanan svänger runt häcken och fortsätter till entréns stenläggning.
 const T=(f,r)=>pt(69.75,-185.54,1.173,f,-r)
 const turn=r=>Array.from({length:9},(_,i)=>T(8+r*cos(i*PI/16),7.3-r*sin(i*PI/16)))
 const corner=[T(16.6,17.8),T(14,14),T(12.6,10),...turn(4.1),T(6.7,3.25),T(5.35,3.42),T(4.15,4.23),T(3.35,5.6)]
 const garden=[T(14.9,18.55),T(12.3,14.9),T(10.8,10.4),...turn(2.2),T(6.9,5.2),T(5.75,5.55),T(5.05,6.35)]
 const inner=[...corner,R(8.35,3.07),R(11.65,3.07),[92.4,-195.6],[98.2,-198.5],[105.2,-200],[111,-200.6],[116,-200.5]]
 const outer=[...garden,R(9,4.92),R(12,4.92),[93.4,-194],[98.9,-196.7],[105.5,-198.2],[111,-198.8],[116,-198.7]]
 area([...inner,...outer.reverse()],.081,0x94918b)
 curb(inner.slice(0,corner.length+1));curb(inner.slice(corner.length+1))
 curb(garden.slice(0,12))
 asphalt([...corner.slice(0,12).reverse(),T(17,19.5),T(22,14.5),T(22,9.3),T(41,9.3),T(41,2.95),T(8,2.95)])
 hedge([T(13.6,17),T(11.4,14),T(10,10),T(9.4,7.7),T(8.6,6.6),T(7.7,6.4),[79.1,-181.2],[82,-182],[85,-185],[89,-188],[95,-191.5],[100,-194.5]])
 area([T(16.6,17.8),T(14.9,18.55),T(17,20),T(19.2,19.7),T(22.35,14),T(20.3,13.65),T(17.25,16.3)],.075,0xb29c83)
 for(let i=0;i<=7;i++)D.paint.push([...T(22+i*2.6,6.45),1.173-PI/2,5.05,.095])
 hedge([T(22,10.05),T(41,10.05)])
 for(const f of [22,37.6])D.realSigns.push([...T(f,9.22),1.173-PI/2,'park',176,2.1])

 // Gilliniels 0.78: Grusinfarten slutar vid cykelbanan. Håll rampens körstråk öppet.
 const drive=D.plots.find(([p])=>p[0][0]===62&&p[0][1]===-214)
 if(drive)drive[0]=[[62,-210],[66,-210],[67.65,-193.4],[67.8,-192.9],[63.2,-190.7],[64.2,-192.8]]
 // Gilliniels 0.78: Mjuk avsmalning från nio till sex meter mot Tumbovägen.
 const W=(f,r)=>pt(54.24,-178.03,-.451,f,r)
 const start=r=>pt(54.24,-178.03,-.4,-.18,r)
 D.fillets.push([[start(-4.5),W(10,-3),W(10,3),start(4.5)],439])
 asphalt([W(1,4.38),W(10,2.9),W(13,3.2),W(14,5.4),W(1,5.3)])
 D.roads[439].ownEdges=true
 for(const side of [-1,1]){
  const [x,z]=start(side*4.15),[u,v]=W(10,side*2.65)
  D.paint.push([(x+u)/2,(z+v)/2,atan2(v-z,u-x),hypot(u-x,v-z),.13])
 }
 // Gilliniels 0.78: Räcke mot körbanan med fri passage förbi stationsskylten.
 const cycle=D.cycles[4][0]
 cycle.splice(2,4,[25.5,-181.7],[28.1,-180.2],[31.4,-179.3],[34.6,-179.1],[38,-179.5],[41.4,-180.45],[45.5,-182],[52,-185.25])
 const rail=[[33.6,-174.73],[39.8,-177.35],[46,-179.97],[52.21,-182.59],W(5,-4.25),W(8,-3.8)]
 for(let i=1;i<rail.length;i++)D.rails.push([rail[i-1],rail[i],i<4?11:439,0])

}

// ---------------------------------------------------------------- ICA Nära Bron utifrån, parkeringen och avfarten (Isak 1.29)
// Efter Google Street View (juni och juli 2026), flygbild och OpenStreetMap. Kartan ligger 5 m åt väster här jämfört med verkligheten.
// Fasaden: f längs fasaden (öster är plus), r inåt, entrén vid f -5.3 till -1.1 (samma öppning som i world.js och ica(D)).
function icaUte(D){
 const house=D.houses.find(o=>o[5]===1);if(!house)return
 const [x,z,w,d,a]=house,hw=w/2,hd=d/2,y0=heightAt(D,x,z),S=site(x,z,a,y0,D),{b,cyl,s,solid,quad,ground}=S
 const SLATE=0x43494d,RIB=0x2f3437,RED=0xc8202c,POST=0xb8404e,ORANGE=0xc9452e,GRAN=0x8f8c87,BLACK=0x25282b,WHITE=0xf6f5f1,WOOD=0x6b5442,IR='#e3000f'
 const gammal=()=>ICABRON.start([BOX,BALL,CYL,POLY,SIGNS,GLOW]),stenar=[];let klart=gammal();ICABRON.satt(x,z,w,d,a,y0,ground,stenar)   // Oskar 0.267: allt fram till klart() visas bara i Grafik Låg
 // ---- hjälp: skivor och text på en vägg. k: 2 = framsidan, 3 = mot 56:an, 1 = mot Tumbovägen, u = läget längs väggen
 const pos=(k,u,o)=>k===2?[u,-hd-o]:k===3?[-hw-o,u]:[hw+o,u]
 const plate=(k,u,h,W,L,c,o=.06)=>{const [f,r]=pos(k,u,o);(c===WHITE?S.glow:b)(f,r,h,k===2?W:.05,L,k===2?.05:W,c)}
 const word=(k,f,r,h,W,L,t,bg,fg)=>{const [u,v]=S.P(f,r);SIGNS.push([t,u,y0+h,v,k*PI/2-a,W,L,bg,fg,false,t==='ICA'?230:t.length<6?170:140])}
 const text=(k,u,h,W,L,t,bg,fg,o=.1)=>word(k,...pos(k,u,o),h,W,L,t,bg,fg)
 const nara=(k,u,h,W,o=.06)=>{
  plate(k,u,h,W,W*1.16,WHITE,o);text(k,u,h+W*.32,W*.84,W*.4,'ICA','#f6f5f1',IR,o+.04);plate(k,u,h+W*.09,W*.84,W*.05,0xe3000f,o+.02)
  text(k,u,h-W*.05,W*.72,W*.24,'nära','#f6f5f1',IR,o+.04);text(k,u,h-W*.33,W*.88,W*.3,'BRON','#f6f5f1','#1c3f7a',o+.04)}
 // ---- taket: brant mansardtak av svart korrugerad plåt runt om, men rakt och lågt på framsidans västra del
 const B=[[-hw-.6,-hd+3.1],[-hw-.6,hd+.6],[hw+.6,hd+.6],[hw+.6,-hd-.6],[9.2,-hd-.6]],K=[[-hw+.3,-hd+3.1],[-hw+.3,hd-.3],[hw-.3,hd-.3],[hw-.3,-hd+.3],[9.2,-hd+.3]]
 const H0=3.02,H1=4.85,mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
 for(let i=1;i<B.length;i++){
  const [p,q,m,n]=[B[i-1],B[i],K[i-1],K[i]],L=hypot(q[0]-p[0],q[1]-p[1]),nx=[-1,0,1,0][i-1],nr=[0,1,0,-1][i-1]
  quad([[...p,H0],[...q,H0],[...n,H1],[...m,H1]],SLATE)
  for(let k=.25;k<L;k+=.5){const t=k/L,e=.07/L,o=.05,P=(c,g,t,h)=>{const [f,r]=mix(c,g,t);return [f+nx*o,r+nr*o,h]};quad([P(p,q,t-e,H0),P(p,q,t+e,H0),P(m,n,t+e,H1),P(m,n,t-e,H1)],RIB)}
  // den orangeröda undersidan och listen längs takfoten
  const I=[p[0]-nx*.62,p[1]-nr*.62],J=[q[0]-nx*.62,q[1]-nr*.62];quad([[...p,H0],[...q,H0],[...J,H0],[...I,H0]],ORANGE)
  b((p[0]+q[0])/2,(p[1]+q[1])/2,H0+.03,nx?.06:L,.2,nx?L:.06,ORANGE)
 }
 quad([[...B[0],H0],[...K[0],H1],[-hw+.3,-hd+3.1,H0],[-hw+.3,-hd+3.1,H0]],SLATE);quad([[...B[4],H0],[...K[4],H1],[9.2,-hd+.3,H0],[9.2,-hd+.3,H0]],SLATE)
 b(0,1.55,H1-.07,w-.6,.14,d-3.1,0x4d5357);b((9.2+hw-.3)/2,-hd+1.7,H1-.07,hw-9.5,.14,2.8,0x4d5357)
 b((9.2-hw)/2,-hd+3.1,4.2,9.2+hw,1.25,.1,BLACK);b(9.2,-hd+1.7,4.2,.1,1.25,2.8,BLACK);b((9.2-hw)/2,-hd+1.5,3.66,9.2+hw,.12,3.2,0x33383b)
 // ---- skärmtaket framför med röda stolpar, och det röda bandet med öppettiderna
 const CF=-hd-2.6
 b((9.2-hw)/2,-hd-1.3,3.46,9.2+hw,.1,2.6,BLACK);b((9.2-hw)/2,CF,3.44,9.2+hw+.1,.2,.08,0x3b4043)
 for(let f=-hw+.2;f<9.2;f+=.36)b(f,CF-.05,3.44,.1,.2,.05,0x1c1f21)
 for(const f of [9,5,.75,-.75,-9.4,-12.3,-16.1]){b(f,CF+.15,1.7,.15,3.42,.15,POST);solid(f,CF+.15,.2,.2)}
 b(-8.5,CF-.02,4.02,15.3,.86,.12,0xd3121f)
 const band=(f,W,t,bg='#d3121f',fg='#ffffff',h=4.02,L=.62,o=.1)=>word(2,f,CF-o,h,W,L,t,bg,fg)
 band(-1.65,1.25,'ICA','#ffffff',IR);band(-3.25,1.85,'BRON');band(-8.05,3.5,'Mån–Fre 7:30–20:00');band(-11.35,2.75,'Lör 9:00–20:00');band(-14.45,2.75,'Sön 9:00–19:00')
 S.glow(-5.2,CF-.12,4.25,1.6,1.3,.12,WHITE);band(-5.2,1.4,'ICA','#f6f5f1',IR,4.5,.66,.2);b(-5.2,CF-.19,4.13,1.35,.07,.03,0xe3000f)
 {const [u,v]=S.P(-5.2,CF-.2);SIGNS.push(['nära',u,y0+3.88,v,PI-a,.9,.36,'#f6f5f1',IR,false])}
 // ---- den röda väggen runt entrén, med fönster och affischer
 const skin=(f0,f1,h0,h1,c=RED)=>b((f0+f1)/2,-hd-.06,(h0+h1)/2,f1-f0,h1-h0,.12,c)
 skin(-9.3,-5.36,0,3.4);skin(-1.04,-.85,0,3.4);skin(-5.36,-1.04,2.94,3.4)
 for(const f of [-8.35,-6.4]){plate(2,f,1.72,1.7,1.85,0x26333b,.13);for(const k of [-.88,.88])plate(2,f+k,1.72,.07,1.95,0xe04450,.16);nara(2,f,1.85,1.2,.17)}
 for(const h of [.62,2.72])plate(2,-7.35,h,3.8,.1,0xe04450,.16)
 // ---- gula väggen väster om entrén: ombuden och ICA-affischen
 text(2,-10.4,2.86,1.25,.42,'postnord','#1c86c8','#ffffff');text(2,-11.9,2.86,1.25,.42,'DHL','#ffcc00','#d40511');text(2,-15.4,2.86,1.15,.42,'DSV','#00205b','#ffffff');nara(2,-13.6,1.75,1.5)
 // ---- öster om entrén: ICA-affisch, veckans erbjudanden, kundvagnar, cyklar och gula brevlådan
 nara(2,-.05,1.8,.95)
 const OFFER=[[0x2f7fc0,'-30%'],[0xd3121f,'2 för 45'],[0xd3121f,'10:-'],[0x2f7fc0,'25:-'],[0xf2c230,'3 för 2']]
 OFFER.forEach(([c,t],i)=>{const f=4+i*1.02;plate(2,f,1.85,.78,1.15,c);plate(2,f,1.78,.68,.86,WHITE,.08);text(2,f,1.86,.6,.3,t,'#f6f5f1',IR);b(f,-hd-.1,1.55,.34,.24,.03,[0xe88a3a,0x7aa64a,0xb4483a,0xe6cf6a,0x8a5a3a][i])})
 text(2,3.15,1.75,.62,.2,'7:30–20:00','#c8202c','#ffffff')
 for(let i=0;i<6;i++){const f=.75+i*.33;b(f,-hd-.75,.72,.05,.5,.85,0x9aa1a6);b(f,-hd-.75,.5,.27,.05,.85,0x8b9297);b(f,-hd-1.2,1.02,.29,.06,.06,0xc8202c);for(const k of [-.1,.1])b(f+k,-hd-.75,.22,.04,.4,.7,0x6b7176)}
 solid(1.55,-hd-.75,2.1,.95)
 {const [f,r]=[.75,CF-.1];kross('brev',...S.P(f,r),()=>{b(f,r,1.2,.42,.5,.34,0xf5c400);b(f,r,.5,.08,1,.08,0x4a4e51)});solid(f,r,.42,.36)}
 cyl(-.35,-hd-1.1,.45,.24,.9,0x202325);solid(-.35,-hd-1.1,.45,.45)
 // blomvagnen till höger om dörren
 for(const h of [.35,.85,1.35]){b(-7.3,-hd-.75,h,2.3,.05,.6,0x35393c);for(let i=0;i<7;i++){s(-8.2+i*.3,-hd-.75,h+.2,.3,.36,.4,i%2?0x4f7a3a:0x6a9147);s(-8.2+i*.3,-hd-.8,h+.36,.18,.14,.2,[0xe64a6a,0xf2c230,0xf4f0ea,0xb35ac0][(i+floor(h*3))%4])}}
 for(const f of [-8.4,-6.2])b(f,-hd-.75,.8,.05,1.6,.6,0x35393c);solid(-7.3,-hd-.75,2.35,.65)
 // ---- blomlådan av betong mitt framför entrén (William 1.00: krocken är icaPot i game.js)
 b(-3.2,-hd-3.5,.5,2.6,.95,1,0x9c968d);b(-3.2,-hd-3.5,.98,2.7,.08,1.1,0x8a857d)
 for(let i=0;i<9;i++){const f=-4.25+i*.265,k=i%2?.18:-.18;s(f,-hd-3.5+k,1.12,.5,.42,.5,0x4f7a3a);s(f,-hd-3.5-k,1.27,.26,.2,.26,[0xd8455a,0xe9a13a,0xf1ead8][i%3])}
 // ---- sockeln av grå sten, och pallarna med jord och pellets i nordöstra hörnet
 b(-hw-.05,1.55,.42,.14,1.1,d-3.1,GRAN);b(hw+.05,0,.42,.14,1.1,d+.1,GRAN);b((10.2+hw)/2,-hd-.05,.42,hw-10.2,1.1,.14,GRAN);b(9.6,-hd-.3,.5,.8,1.1,.6,GRAN)
 for(const [f,r,n,c,m] of [[15.6,-hd-1.1,3,0xe9ece6,0x4d9a55],[14.2,-hd-.95,7,0xe6e6ea,0x9aa0b4],[12.7,-hd-.95,9,0xdfe0e6,0x6a5cae],[11.4,-hd-1.15,6,0xd9d6ea,0x5b45a8]]){
  b(f,r,.08,1.2,.14,1,0xa88455);for(let i=0;i<n;i++)for(const k of [-.29,.29]){b(f+k,r,.24+i*.17,.55,.155,.95,c,0,0,(i%2-.5)*.05);b(f+k,r-.49,.24+i*.17,.4,.08,.02,m)}
  solid(f,r,1.2,1)}
 text(2,15.4,2.66,.9,.24,'R-SEC','#f6f5f1','#22303c');b(12.6,-hd-.15,2.8,.9,.1,.16,WHITE)
 // ---- gaveln mot Tumbovägen: ICA-affischen och öppettiderna
 nara(1,-10.6,1.95,1.5);plate(1,-9,1.95,1.1,1.74,0xd3121f);['Öppet','7:30–20:00','9:00–20:00','9:00–19:00'].forEach((t,i)=>text(1,-9,2.55-i*.4,1,.3,t,'#d3121f','#ffffff'))
 // ---- mot 56:an: ICA-affischerna, "Väl värt ett besök!", fläkten, parabolen och antennen
 for(const r of [-8.1,-1.8,-.1,4.1,5.8])nara(3,r,2.02,1.35)
 plate(3,-9.9,1.9,1.4,1.85,WHITE);text(3,-9.9,2.66,1.2,.26,'Väl värt','#f6f5f1','#26292b');text(3,-9.9,2.42,1.2,.26,'ett besök!','#f6f5f1','#26292b');nara(3,-9.9,1.64,1.12,.08)
 for(const h of [.95,2.62,3.42])plate(3,-hd+1.55,h,3.1,.1,BLACK,.05)
 b(-hw-.22,-11.6,2,.36,.75,.9,0xd6d8d6);cyl(-hw-.42,-11.6,2,.28,.03,0x5a5f62,0,PI/2)
 cyl(-14.6,-11,5.2,.05,3.2,0x8b9094);cyl(-14.75,-11.1,5.7,.62,.08,0xcfd2d2,0,PI/2-.35);cyl(-14.2,-10.3,6.4,.04,5.5,0x8b9094)
 for(const [h,l] of [[9,1.5],[8.6,1.1],[8.2,.8]])b(-14.2,-10.3,h,l,.04,.04,0xa9aeb1,0,0,.5);b(-14.2,-10.3,8.8,.04,.04,1.8,0xa9aeb1,0,0,.5)
 // ICA nära-skylten på taket: en vit och en röd-vit tavla i vinkel på stolpar, så att den syns både från bron och från 56:an
 for(const [f,r] of [[-14.8,-1],[-12.4,-1],[-14.8,1.2]])b(f,r,5.6,.12,1.7,.12,0x6a6f72)
 S.glow(-13.6,-1.1,6.3,3,1.7,.14,WHITE);S.glow(-15.05,.1,6.3,.14,1.7,2.4,WHITE)
 const tak=(k,f,r)=>{word(k,f,r,6.62,1.7,.8,'ICA','#f6f5f1',IR);word(k,f,r,5.86,1.1,.42,'nära','#f6f5f1',IR);k===2?b(f,r+.02,6.17,1.7,.09,.02,0xe3000f):b(f+.02,r,6.17,.02,.09,1.7,0xe3000f)}
 tak(2,-13.6,-1.2);tak(3,-15.15,.1)
 // ---- uteplatsen mot 56:an: plattor, betonglådor, räcke och en altan med bänkbord
 decal(...S.P(-18.7,-10.9),a,4.8,8.2,.054,0xaaa69d);for(let i=1;i<8;i++)decal(...S.P(-18.7,-15+i*1.02),a,4.8,.04,.057,0x8b877f);for(let i=1;i<5;i++)decal(...S.P(-21.1+i*.96,-10.9),a,.04,8.2,.057,0x8b877f)
 for(const [f,r] of [[-21.2,-14.4],[-20.6,-7.8]]){const g=ground(f,r);b(f,r,g+.28,.75,.56,1.7,0xa7a299);b(f,r,g+.57,.6,.04,1.5,0x5a4a38);solid(f,r,.75,1.7)}
 {const g=ground(-21.2,-13);for(const r of [-15.4,-13.7,-12.1])b(-21.2,r,g+.55,.12,1.1,.12,WOOD);b(-21.2,-13.75,g+1.05,.1,.14,3.5,WOOD);b(-21.2,-13.75,g+.6,.1,.12,3.5,WOOD);solid(-21.2,-12.9,.2,1.9)}
 {const f=-19.3,r=-1.6,g=ground(f,r)+.1,L=9.4,W=4
  b(f,r,g,W,.14,L,0x8a7a68);for(let i=0;i<11;i++)b(f-W/2+.18+i*.365,r,g+.075,.03,.01,L,0x5e5143)
  for(const [p,q,l,v] of [[-W/2,0,L,1],[0,-L/2,W,0],[0,L/2,W,0]]){for(const h of [.42,.72,1.02])b(f+p,r+q,g+h,v?.06:l,.12,v?l:.06,WOOD);solid(f+p,r+q,v?.12:l,v?l:.12)
   for(let i=0;i<=(v?6:2);i++){const t=-l/2+i*l/(v?6:2);b(f+p+(v?0:t),r+q+(v?t:0),g+.5,.1,1.05,.1,WOOD)}}
  for(const q of [-3,0,3]){b(f,r+q,g+.8,1.9,.07,.8,0x8f7354);for(const k of [-.68,.68])b(f,r+q+k,g+.48,1.9,.06,.28,0x8f7354);for(const k of [-.65,.65])b(f+k,r+q,g+.42,.08,.75,1.3,0x5e4c3a);solid(f,r+q,1.9,1.5)}
  klart()   // buskarna är samma i båda
  const h=ground(f-.5,r+7.2);for(let i=0;i<7;i++){s(f-.9+i%3*.8,r+6.6+(i>>1)*.6,h+.55,1.5,1.4,1.5,0x4d7340);s(f-1.2+i%3*.85,r+6.4+(i>>1)*.62,h+1.05+i%2*.2,.24,.24,.24,0xe0708e)}klart=gammal()}
 // ---- den låga beigea utbyggnaden på baksidan med skylten mot 56:an
 {const f=-13.4,r=hd+2.4,g=ground(f,r);b(f,r,g+1.25,5.4,2.7,4.8,0xd9cdb0);b(f,r,g+2.66,5.7,.14,5.1,0x4d5357);solid(f,r,5.4,4.8)
  word(3,f-2.78,r,g+1.75,3.6,.8,'ICA nära BRON','#f6f5f1',IR)}
 klart()

 // ================================================ avfarten från 56:an (väg 11)
 const Y=(u,v)=>heightAt(D,u,v),A=atan2(-9.6,22.7),R=(f,r)=>pt(31.5,-168.4,A,f,r),G=site(0,0,0,0,D)
 const put=(u,v,q,h,w,l,d,c)=>G.b(u,v,Y(u,v)+h,w,l,d,c,0,0,q)
 const PAINT=0xf2efe4,TAR=0x444957
 const line=(p,W=.13,dash=0,gap=0)=>{let k=0;for(let i=1;i<p.length;i++){const [u,v]=p[i-1],[U,V]=p[i],l=hypot(U-u,V-v),q=atan2(V-v,U-u)
  if(!dash){D.paint.push([(u+U)/2,(v+V)/2,q,l+.03,W]);continue}
  for(let f=-k;f<l;f+=dash+gap){const s0=max(0,f),s1=min(l,f+dash);if(s1>s0+.1)D.paint.push([...pt(u,v,q,(s0+s1)/2,0),q,s1-s0,W])}
  k=(k+l)%(dash+gap)}}
 D.roads[11].ownEdges=D.roads[11].noPosts=true
 const tar=p=>{D.parks.push(p);area(p,.066,TAR)}
 // svängfältet från söder in mot ICA, och den mjuka rundningen på norra sidan
 tar([[27.6,-149],[30.9,-149.5],[31.8,-153],[33.4,-157.6],[36,-161.5],[39.6,-165],R(12,4.7),R(6,1),R(-6,1),[21,-163]])
 tar([[14.6,-172],[17.8,-181.5],[20.6,-179],[24.5,-175.7],[29.5,-173.9],R(3,-4.4),R(-2,-1),[20,-165]])
 for(let i=D.rails.length-1;i>=0;i--){const [[u,v],,id]=D.rails[i];if(id===105&&abs(u-31.23)<.1&&abs(v+149.65)<.1)D.rails.splice(i,1)}
 {const p=[[33.6,-174.73],[29.6,-174.8],[25.2,-176.8],[21.6,-180.2],[19.4,-184]];for(let i=1;i<p.length;i++)D.rails.push([p[i],p[i-1],11,0])}
 line([[30.4,-150],[31.3,-153.4],[32.9,-157.9],[35.6,-161.9],[39.2,-165.4],R(12,4.35),R(24,4.35)],.14,1.5,1.5)
 line([[20.8,-178.3],[24.7,-175.1],[29.5,-173.3],R(3,-4.05),R(24,-4.15)],.14,1.5,1.5)
 line([R(16.5,0),R(24.4,0)],.13,3,3)
 // droppformad refug med grus, vit kantlinje, spärrfält i spetsen och två stolpar med påbudsskyltar
 const drop=[[-5.5,0],[-5,-.55],[-3,-.85],[1,-.88],[6,-.72],[10,-.5],[15.5,0],[10,.5],[6,.72],[1,.88],[-3,.85],[-5,.55]]
 area(drop.map(q=>R(...q)),.072,TAR);area([[-5.2,0],[-4.8,-.4],[-3,-.68],[1,-.7],[6,-.54],[8,-.44],[8,.44],[6,.54],[1,.7],[-3,.68],[-4.8,.4]].map(q=>R(...q)),.078,0x9b948a)
 line([...drop,drop[0]].map(q=>R(...q)),.12)
 for(let f=8.6;f<14;f+=1.1){const h=.55-(f-8)*.06;line([R(f,-h),R(f+.7,h)],.16)}
 for(const [f,q] of [[-4.4,A],[7.4,A+PI]]){const [u,v]=R(f,0);for(let i=0;i<5;i++)put(u,v,A,.12+i*.24,.13,.24,.13,i%2?0xf4f4f2:0x1c5fb0);D.realSigns.push([u,v,q,'keep',11,1.55]);G.solid(u,v,.2,.2)}
 // väjningslinjen mot 56:an (hajtänderna pekar mot den som ska väja)
 {const p=[24.6,-168.2],q=[22,-176.2],l=hypot(q[0]-p[0],q[1]-p[1]),e=atan2(q[1]-p[1],q[0]-p[0]);for(let f=.3;f+.6<l;f+=.95)area([pt(...p,e,f,0),pt(...p,e,f+.6,0),pt(...p,e,f+.3,.85)],.088,PAINT)}
 {const [u,v]=[25.4,-178];D.realSigns.push([u,v,A+PI,'yield',11,2.1])}
 // 50-skylten står på högra sidan när man kommer in, och vägvisaren till Papa Jun
 {const q=D.signs.find(([u,v,,k,id])=>id===11&&k===50&&abs(u-30.13)<.1&&abs(v+161.72)<.1);if(q)q.splice(0,3,37.6,-160.4,A)}
 D.realSigns.push([42.6,-164.9,A,'street',11,2.2,'↖ Papa Jun'])

 // ================================================ parkeringen
 const LOT=0x857b77,WORN=0x8d837e,P2=D.parks.find(p=>p[0][0]===32&&p[0][1]===-165),P3=D.parks.find(p=>p[0][0]===45&&p[0][1]===-120)
 if(P2){P2.splice(0,P2.length,[37.5,-156.5],[55,-161.8],[66,-165.2],[62,-169],[60.8,-174.3],[64.5,-178.3],[68.6,-180.2],[76.7,-160.8],[82,-148.3],[42,-133.5]);area(P2,.052,LOT)}
 if(P3)P3[0]=[58,-118]
 D.fillets=D.fillets.filter(q=>q[1]!==118)
 area([[60.8,-174.3],[64.5,-178.3],[68.6,-180.2],[72,-172],[64,-170.5]],.0545,0x6b6866);area([S.P(-9,-22.5),S.P(9,-22.5),S.P(9,-hd-.2),S.P(-9,-hd-.2)],.0535,WORN)
 {const p=[R(20,3.8),R(20,5.2),R(27.4,5.4),[60.9,-174.2],[64.6,-178.2],[62.5,-179.6]];D.parks.push(p);area(p,.0615,TAR)}
 {const p=[R(27.4,4.7),R(27.4,11.9),[64.5,-164.7],[67.5,-165.5],[64.5,-178.3]];D.parks.push(p);area(p,.05,LOT)}
 {const p=[[80.2,-147.6],[82,-148.3],[84.9,-141.7],[91.3,-123.5],[90.2,-119.5]];D.parks.push(p);area(p,.05,LOT)}
 // rutorna närmast vägen (samma mått som KVTR och icaSpawn i game.js), och raden framför butiken
 const T=-1.89
 for(let i=0;i<=14;i++)D.paint.push([37.22+2.563*i,-153.17-.849*i,T,4.9,.1])
 for(const f of [2.2,4.9,7.6,10.3,13,15.7,-10.6,-13.3,-16])D.paint.push([...S.P(f,-20.2),a+PI/2,4.6,.1])
 line([S.P(-16,-22.5),S.P(-9.6,-22.5)],.1);line([S.P(2.2,-22.5),S.P(15.7,-22.5)],.1)
 line([S.P(-9,-22.5),S.P(1,-22.5),S.P(1,-19.6),S.P(-9,-19.6),S.P(-9,-22.5)],.1);for(let f=-8.6;f<-.9;f+=1.25)line([S.P(f,-22.5),S.P(f+1.7,-19.6)],.1)
 // grusremsan mellan vägen och parkeringen med de stora stenarna
 klart=gammal()
 area([R(5,8),R(28,8),[61.8,-168.7],[66,-165.2],[55,-161.8],[40,-157.3],[39,-160.6]],.045,0x94866d)
 for(const [f,r,e,k] of [[18.9,10.6,1.75,.3],[14.8,10.7,1.5,1.1],[11,10.6,1.1,.6],[8,10.2,1.3,2],[22.6,10.8,1.2,.9]]){const [u,v]=R(f,r),y=Y(u,v);stenar.push([u,v,y,e,k]);G.s(u,v,y+e*.22,e*1.2,e*.85,e,0x8e8880);G.s(u+.2,v+.12,y+e*.34,e*.8,e*.72,e*.75,0x9d968c);G.solid(u,v,e,e*.85,k)}
 klart()
 D.lamps=[[...R(16.6,9.6),A,1],[...S.P(10,-hd-3.3),a+PI,1]]
 for(const [u,v] of D.lamps)G.solid(u,v,.3,.3)
 // raden längs skogen på andra sidan Tumbovägen fortsätter söderut
 {const V=(f,r)=>pt(87.7,-142.9,1.23,f,-r),p=[V(-2,2.95),V(19,2.95),V(19,8.6),V(-2,8.6)];D.parks.push(p);area(p,.052,0x737477);for(let i=0;i<=7;i++)D.paint.push([...V(-1+i*2.7,5.9),1.23-PI/2,5,.095])}

 // ================================================ busshållplatsen Kvicksund (väderskyddet, plattformen, papperskorgen)
 area([R(5.5,4.7),R(27.5,4.7),R(27.5,8.1),R(9,8.1)],.069,0x55575c)
 for(const [r0,r1] of [[5.35,6],[7.45,8.05]])area([R(r0<6?7:9,r0),R(27.4,r0),R(27.4,r1),R(r0<6?7.4:9.6,r1)],.076,0xb8b4ab)
 for(let f=6.6;f<27;f+=1.2)put(...R(f+.6,5.2),A,.06,1.18,.16,.26,0xc9c5bb)
 for(let f=9;f<27;f+=1.4)area([R(f,5.35),R(f+.04,5.35),R(f+.04,6),R(f,6)],.08,0x8f8b83)
 {const [u,v]=R(24.1,7.15),C=site(u,v,A,Y(u,v),D),q=C.b
  for(const f of [-2.1,0,2.1])q(f,.62,1.2,.1,2.4,.1,BLACK);for(const f of [-2.1,2.1]){q(f,-.62,1.2,.1,2.4,.1,BLACK);q(f,0,2.3,.08,.1,1.3,BLACK);q(f,0,.3,.06,.08,1.2,BLACK);C.glass(f,0,1.3,.03,1.9,1.1);C.solid(f,.05,.15,1.35)}
  for(const h of [.28,1.2,2.3])q(0,.62,h,4.2,.08,.07,BLACK);C.glass(-1.05,.62,1.25,2,1.95,.03);C.glass(1.05,.62,1.25,2,1.95,.03);C.solid(0,.62,4.3,.15)
  q(0,-.05,2.46,4.75,.1,1.75,0xd3d6d4);q(0,-.05,2.55,4.5,.08,1.2,0xe2e4e2);q(0,-.92,2.42,4.75,.2,.06,BLACK)
  for(const k of [-.16,0,.16])q(-.4,.25+k,.5,2.6,.05,.13,0x9a7447);for(const f of [-1.5,.7])q(f,.25,.25,.07,.5,.4,BLACK)
  q(1.45,.55,1.4,.85,1.25,.04,WHITE)
  const say=(t,f,r,h,W,L,bg,fg)=>{const [m,n]=C.P(f,r);SIGNS.push([t,m,C.y0+h,n,PI-A,W,L,bg,fg,false])}
  say('Kvicksund',0,-.96,2.42,1.7,.17,'#25282b','#ffffff');say('Linje 61',1.45,.52,1.85,.7,.2,'#f5c400','#1b1b1b');say('Tidtabell',1.45,.52,1.55,.7,.16,'#f6f5f1','#26292b')
  // den gröna papperskorgen på stolpe väster om kuren
  kross('tunna',...C.P(-2.9,-.18),()=>{q(-2.9,-.1,.55,.08,1.1,.08,0x4a4e51);q(-2.9,-.18,.86,.44,.66,.38,0x1f3a2c);q(-2.9,-.18,1.21,.48,.06,.42,0x16291f)});C.solid(-2.9,-.15,.45,.4)}
 D.realSigns.push([...R(27,7.4),A,'bus',11,2.35])

 // ================================================ skylten vid 56:an och masten bakom
 {const [u,v]=[35.6,-152.6],C=site(u,v,.35,Y(u,v),D);C.b(0,0,1.6,.22,3.2,1.1,WHITE);C.solid(0,0,.35,1.2)
  for(const [t,h,bg,fg] of [['ICA',2.75,'#f6f5f1',IR],['Papa Jun',2.1,'#203570','#ffffff'],['Gym 1337',1.5,'#26292b','#ffffff']])for(const k of [1,3]){const [m,n]=C.P(k===1?.13:-.13,0);SIGNS.push([t,m,C.y0+h,n,k*PI/2-.35,1,.5,bg,fg,false])}
  const [m,n]=[36.8,-149.4],y=Y(m,n);G.cyl(m,n,y+5,.06,10,0xf2f2ee);G.solid(m,n,.2,.2)}
 {const u=53.7,v=-97,y=Y(u,v),N=10,leg=k=>[u+.55*cos(k*2.094),v+.55*sin(k*2.094)]
  for(let k=0;k<3;k++){const [m,n]=leg(k),[M,O]=leg(k+1),q=atan2(O-n,M-m),l=hypot(M-m,O-n);G.b(m,n,y+10,.09,20,.09,0x8f9699)
   for(let i=0;i<N;i++){G.b((m+M)/2,(n+O)/2,y+1+i*2,hypot(l,2),.05,.05,0x8f9699,0,(i+k)%2?atan2(2,l):-atan2(2,l),q);G.b((m+M)/2,(n+O)/2,y+(i+1)*2,l,.05,.05,0x8f9699,0,0,q)}}
  G.b(u,v,y+20.6,.06,2,.06,0x8f9699);G.b(u,v,y+13,1.8,.06,.06,0x8f9699);G.solid(u,v,1.3,1.3)}
}

// ---------------------------------------------------------------- Södra Kvicksundsvägen, ICA–Tegelviken (Isak 0.66)
// Efter Google Street View (juni 2026). Väg 119 går tätt längs vattnet från ICA: streckad mittlinje, ett gångfält med
// heldragen linje och vägräcke mot vattnet, lyktstolparna på vattensidan, stenmur och häckar på andra sidan, ett gupp med
// varningsskyltar "Farthinder". Väg 120/437 upp mot skolan: bredare, streckade kantlinjer, busshållplats, cykelbanan bakom en
// gräsremsa med egna låga lampor, en parkering och ett övergångsställe där cykelbanan korsar vägen.
// Vägmålningen och lyktstolparna ritas i world.js (D.roads[id].look), guppet och skyltarna via D.realBumps/D.realSigns/D.paint.
// Kidsgänget som går här finns i life.js (gang).
function sodra(D){
 const ids=[119,436,120,437]
 if(!ids.every(i=>D.roads[i]?.[2]==='Södra Kvicksundsvägen'))return
 const [r1,r2,r3,r4]=ids.map(i=>D.roads[i])
 r1.look={center:true,walk:-1,lamps:-1};r2.look={center:true,lamps:-1}
 r3.look={center:true,edge:'dash',lamps:-1};r4.look={center:true,edge:'dash',lamps:1}   // 437 är ritad baklänges
 if(D.cycles[6]?.[1])D.cycles[6].hide=true   // gångfältet längs vattnet är målat på vägen i stället (look.walk)
 // punkten f meter längs vägen p och r åt sidan (positivt = höger i färdriktningen), med vägens vinkel där
 const at=(p,f,r=0)=>{for(let i=1;i<p.length;i++){const [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z),a=atan2(v-z,u-x);if(f<=l||i===p.length-1)return [...pt(x,z,a,f,r),a];f-=l}}
 const len=p=>p.slice(1).reduce((s,q,i)=>s+hypot(q[0]-p[i][0],q[1]-p[i][1]),0)
 const gap=(x,z,r=0)=>D.junctions.some(([u,v,s])=>hypot(x-u,z-v)<s+r)
 const p1=r1[0],w1=r1[1],p3=r3[0],w3=r3[1],p4=r4[0]
 const S=site(0,0,0,0,D),Y=(x,z)=>heightAt(D,x,z)
 const piece=(x,z,a,h,w,l,d,c)=>S.b(x,z,Y(x,z)+h,w,l,d,c,0,0,a)
 // ---- vägräcke mot vattnet, från strax efter ICA till backen vid nr 31
 const wet=len(p1.slice(0,19))
 for(let f=22;f+5<=wet;f+=5){const [x,z]=at(p1,f,-(w1/2+.3)),[X,Z]=at(p1,f+5,-(w1/2+.3));if(!gap(x,z,2)&&!gap(X,Z,2))D.rails.push([[x,z],[X,Z],119,0])}
 // ---- guppet och skyltarna "Farthinder" åt båda hållen (de riktiga, syns alltid)
 D.realBumps=[];D.realSigns=[];D.paint=[]
 {const [x,z,a]=at(p1,72);D.realBumps.push([x,z,a,w1])
  const [ex,ez,ea]=at(p1,45,w1/2+.9),[vx,vz,va]=at(p1,100,-(w1/2+.9))
  D.realSigns.push([ex,ez,ea,'hump',119,2.21],[ex,ez,ea,'plaque',119,1.42,'Farthinder'])
  D.realSigns.push([vx,vz,va+PI,'hump',119,2.21],[vx,vz,va+PI,'plaque',119,1.42,'Farthinder'])}
 // ---- stenmur med häck ovanpå (nr 10) och fler häckar längre fram, på sidan bort från vattnet
 for(let f=50;f<77;f+=3){const [x,z,a]=at(p1,f+1.5,w1/2+.8);if(gap(x,z,4))continue
  piece(x,z,a,.45,3.05,.9,.55,0x8d8a83);piece(x,z,a,.93,3.05,.06,.6,0x9b978f)
  const [u,v]=at(p1,f+1.5,w1/2+1.45);piece(u,v,a,1.2,3.1,2.4,.9,0x3f7a35);S.solid(x,z,3.05,.6,a);D.fixtures.at(-1).fast=true}   // William 0.218: muren är hård, häcken bakom mjuk
 for(let f=150;f<225;f+=3.5){const [x,z,a]=at(p1,f+1.75,w1/2+1.6);if(gap(x,z,5)||f>169&&f<187)continue;piece(x,z,a,.9,3.6,1.8,1.1,0x3d7334);S.solid(x,z,3.6,1.1,a)}
 // soptunnor vid infarterna (två gröna och en brun) och en flaggstång på vattensidan
 for(const f of [188,236]){const [x,z,a]=at(p1,f,w1/2+1.1);[0x2f6b3a,0x2f6b3a,0x6b4a2e].forEach((c,i)=>{const [u,v]=pt(x,z,a,(i-1)*.75,0);kross('tunna',u,v,()=>{piece(u,v,a,.52,.62,1.04,.72,c);piece(u,v,a,1.06,.66,.06,.76,c)})})}
 {const [x,z]=at(p1,182,-(w1/2+4.5));piece(x,z,0,4.5,.12,9,.12,0xf2f2ee);piece(x+.7,z,0,8.3,1.3,.8,.04,0x2a63b8);piece(x+.7,z,0,8.3,1.32,.16,.05,0xf2c230);piece(x+.45,z,0,8.3,.16,.82,.05,0xf2c230)}
 // ---- busshållplatsen på högra sidan efter backen
 {const [x,z,a]=at(p3,72,w3/2+1.2);D.realSigns.push([x,z,a,'bus',120,2.05])}
 // ---- övergångsställe där cykelbanan korsar vägen vid parkeringen: vita block och skyltar på svartvita stolpar
 const cross=(a,b)=>{for(let i=1;i<a.length;i++)for(let j=1;j<b.length;j++){const [x1,z1]=a[i-1],[x2,z2]=a[i],[x3,z3]=b[j-1],[x4,z4]=b[j]
  const d=(x2-x1)*(z4-z3)-(z2-z1)*(x4-x3);if(abs(d)<1e-9)continue
  const t=((x3-x1)*(z4-z3)-(z3-z1)*(x4-x3))/d,u=((x3-x1)*(z2-z1)-(z3-z1)*(x2-x1))/d
  if(t>=0&&t<=1&&u>=0&&u<=1)return [x1+t*(x2-x1),z1+t*(z2-z1),atan2(z2-z1,x2-x1)]}
  // slutar cykelbanan strax bredvid vägen (som vid skolan): övergångsstället där den möter vägen
  let best=null
  for(const [qx,qz] of [b[0],b[b.length-1]])for(let i=1;i<a.length;i++){const [x1,z1]=a[i-1],[x2,z2]=a[i],l=hypot(x2-x1,z2-z1),t=max(0,min(l,((qx-x1)*(x2-x1)+(qz-z1)*(z2-z1))/l)),px=x1+(x2-x1)*t/l,pz=z1+(z2-z1)*t/l,d=hypot(qx-px,qz-pz)
   if(d<12&&(!best||d<best[3]))best=[px,pz,atan2(z2-z1,x2-x1),d]}
  return best}
 const gc=D.cycles[18]?.[0]
 for(const [p,w,id] of [[p3,w3,120],[p4,r4[1],437]]){const c=gc&&cross(p,gc);if(!c)continue
  const [x,z,a]=c
  for(let k=-(w/2-.6);k<=w/2-.55;k+=1)D.paint.push([...pt(x,z,a,0,k),a,3,.5])
  D.realSigns.push([...pt(x,z,a,-2,w/2+.9),a,'cross',id,2.05],[...pt(x,z,a,2,-(w/2+.9)),a+PI,'cross',id,2.05])}
 // ---- parkeringen till höger vid nr 9 (på väg mot skolan), med P-skylt. Väg 437 är ritad från skolan och nedåt,
 // så "höger på väg mot skolan" är vänster (r negativt) längs p4.
 {const [x,z,a]=at(p4,34,-(r4[1]/2+12))
  if(!D.houses.some(h=>hypot(h[0]-x,h[1]-z)<16)){area(rectP(x,z,a,30,18),.03,0x5c5e61)
   for(let i=-5;i<=5;i++){const [u,v]=pt(x,z,a,i*2.6,-3);D.paint.push([u,v,a+PI/2,5,.12])}}
  const [sx,sz]=at(p4,44,-(r4[1]/2+1.3));D.realSigns.push([sx,sz,a+PI,'park',437,2.05])}
 // ---- cykelbanans egna låga lampor, på sidan bort från vägen
 if(gc){const road=[...p3,...p4],far=(x,z)=>Math.min(...road.map(([u,v])=>hypot(x-u,z-v)))
  const L=len(gc)
  for(let f=12;f<L-8;f+=28){const A=at(gc,f,2.1),B=at(gc,f,-2.1),[x,z,a]=far(A[0],A[1])>far(B[0],B[1])?A:B
   if(far(x,z)<5)continue
   kross('lykta',x,z,()=>{piece(x,z,a,2.25,.11,4.5,.11,0x5d6670);const [u,v]=pt(x,z,a,0,(x===A[0]?-1:1)*.35);piece(u,v,a,4.45,.42,.14,.24,0x3e4650);piece(u,v,a,4.37,.36,.03,.2,0xfff0c4)})}}
}
// ---------------------------------------------------------------- Skjulet i skogen (Isak 0.67, "Tumbo-easteregg")
// Står där det riktiga skjulet står: i skogen norr om Väg 940 väster om Tumbo (59.422811, 16.322034), drygt 60 m från vägen.
// En smal stig går dit från grusvägen som svänger in i skogen från Väg 940 (kx.json), så man knappt ser skjulet från vägen.
// Skogen finns redan i kartan (D.pine2); SKJ.clear gör en glänta runt skjulet och längs stigen. Ingen skylt och inte på kartan, som casinot. Inne: säljaren (blå vinterjacka, svart keps, guldkedja), ett litet bord med
// tre stolar, dricka och snacks, och en högtalare som spelar musik (game.js). f går mot dörren (söderut), r åt sidan.
// PL.skjul(P) säger var i skjulet man står, PL.skjulSeat(i) var stol i är. Säljaren ritas och rör sig i build/frame.
let skjSite=null
const SKJ={seats:[],seller:null,speaker:null,path:[],clear:[]}
function skjul(D){
 if(!D.roads.some(r=>r[2]==='Väg 940'))return   // utanför kartan (gamla kartan utan kx.json)
 // Isak 0.70: kartdatan har två hus här (ett mitt där skjulet står). De tas bort, så att det bara är det röda skjulet.
 for(const h of D.houses)if(abs(h[0]-118.24)<.2&&abs(h[1]-3028.57)<.2||abs(h[0]-140.66)<.2&&abs(h[1]-3021.49)<.2)h.gone=true
 const x=120.1,z=3026.9,a=PI/2,L=3.6,W=4.8,H=2.25,FL=.14
 const [lo,hi]=span(D,x,z,a,L+1.4,W+.6),y0=hi+.04
 const S=site(x,z,a,y0,D),{b,cyl,solid,pad,wall,door,room,light,roof,glow,ground}=S
 skjSite={x,z,a,y0,L,W,FL}
 KLUBB.plats(D,{addPad,inside,skjul:skjSite,height:y0})
 SIXTEN.plats(D,{addPad,inside,height:y0})   // Filip 0.197
 nyforsPlats(D,{addPad})   // Oskar: Nyfors och perrongen i Kvicksund
 HANDELSER.plats(D,{addPad,inside,height:y0})   // Oskar 0.192
 const RED=0x8e2a20,WHITE=0xece6da,WOOD=0x8a6a4a,DARK=0x1b1a1a
 // grund, golv och trappsteg
 b(0,0,(FL+lo-y0)/2,L+.12,FL-(lo-y0)+.02,W+.12,0x5a524b)
 b(0,0,FL-.02,L-.12,.04,W-.12,0x6e5238)
 pad(0,0,L-.1,W-.1,FL)
 {const g=ground(L/2+.75,0);b(L/2+.32,0,(FL+g)/2,.62,max(.04,FL-g),1.3,0x6b5a48);pad(L/2+.35,0,.7,1.3,FL,max(g,FL-.4))}
 // falurött med vita knutar, en liten mörk ruta på ena sidan och papptak
 wall(L/2,-W/2,L/2,W/2,H,RED,[[-.45,.5,0,1.95]],WOOD,1,.12,WHITE)
 wall(-L/2,-W/2,-L/2,W/2,H,RED,[],WOOD,-1,.12)
 wall(-L/2,-W/2,L/2,-W/2,H,RED,[[-.9,-.1,1.05,1.6]],WOOD,-1,.12,WHITE)
 wall(-L/2,W/2,L/2,W/2,H,RED,[],WOOD,1,.12)
 for(const f of [-1,1])for(const r of [-1,1])b(f*(L/2+.02),r*(W/2+.02),H/2,.12,H,.12,WHITE)
 roof(0,0,H,L+.5,W+.5,.85,0,0,0x2a2a2c,RED)
 door(L/2,-.45,false,.95,1.95,0x7a2219,1,0x9a9a9a)
 room(0,0,L-.25,W-.25)
 light(0,.4,H-.35,0xffa860,.55)
 glow(-L/2+.09,0,H-.12,.03,.04,W-.5,0x8f3dff);glow(0,W/2-.09,H-.12,L-.5,.04,.03,0x8f3dff)   // lila ledslinga
 // matta, bordet och tre stolar
 b(-.25,1.05,FL+.005,1.9,.01,1.75,0x3c2f4f)
 const T0=[-.3,1.1]
 b(T0[0],T0[1],FL+.72,.86,.05,.86,0x5d4330);for(const i of [-1,1])for(const j of [-1,1])b(T0[0]+i*.36,T0[1]+j*.36,FL+.36,.05,.7,.05,0x3b2b1e)
 solid(T0[0],T0[1],.8,.8)
 SKJ.seats=[]
 for(const [f,r] of [[-.3,.28],[-.3,1.92],[.56,1.1]]){
  const df=T0[0]-f,dr=T0[1]-r,n=hypot(df,dr),bf=-df/n*.2,br=-dr/n*.2
  b(f,r,FL+.44,.4,.05,.4,0x2d3a46);for(const i of [-1,1])for(const j of [-1,1])b(f+i*.16,r+j*.16,FL+.21,.04,.42,.04,0x9aa0a6)
  b(f+bf,r+br,FL+.72,abs(df)>abs(dr)?.04:.4,.5,abs(df)>abs(dr)?.4:.04,0x2d3a46)
  const [u,v]=S.P(f,r),[tu,tv]=S.P(...T0)
  SKJ.seats.push({x:u,z:v,a:atan2(tv-v,tu-u),y:y0+FL})
 }
 // på bordet: burkar, en chipspåse och en skål
 for(const [f,r,c] of [[-.45,.85,0xd8232a],[-.1,1.3,0x1f8a3c],[-.5,1.35,0xf2c230],[-.05,.9,0x2a6fdb]])cyl(f,r,FL+.81,.033,.12,c)
 b(-.25,1.1,FL+.8,.22,.06,.3,0xe8a21c,0,0,.4);cyl(-.55,1.08,FL+.78,.12,.05,0xc8c2b8)
 for(let i=0;i<6;i++)S.s(-.55+cos(i)*.05,1.08+sin(i)*.05,FL+.82,.05,.03,.05,0xd9a640)
 // kylbox med dricka vid väggen
 b(-L/2+.4,W/2-.45,FL+.25,.5,.5,.4,0x2a62b8);b(-L/2+.4,W/2-.45,FL+.52,.52,.05,.42,0xf2f2f2);solid(-L/2+.4,W/2-.45,.5,.4)
 // säljarens plats: en back att ställa saker på och en gammal fåtölj i hörnet
 b(-1.35,-1.75,FL+.2,.5,.4,.4,0x2c6b3a);b(-1.35,-1.75,FL+.43,.3,.06,.2,0x6e8f2f);solid(-1.35,-1.75,.5,.4)
 b(.95,-1.75,FL+.25,.8,.5,.75,0x4a2f2a);b(.95,-2.05,FL+.65,.8,.5,.15,0x4a2f2a);solid(.95,-1.75,.8,.75)
 // högtalaren i hörnet, med baselement och diskant mot rummet
 const sp=[-L/2+.32,-W/2+.45]
 b(sp[0],sp[1],FL+.45,.42,.9,.42,0x121212);cyl(sp[0]+.215,sp[1],FL+.3,.14,.02,0x2c2c2c,0,PI/2);cyl(sp[0]+.215,sp[1],FL+.66,.06,.02,0x3a3a3a,0,PI/2)
 glow(sp[0]+.215,sp[1],FL+.86,.01,.02,.06,0x47ff6a);solid(sp[0],sp[1],.42,.42)
 {const [u,v]=S.P(...sp);SKJ.speaker=[u,y0+FL+.5,v]}
 {const [u,v]=S.P(-.95,-1.15),[du,dv]=S.P(L/2,-.2);SKJ.seller={x:u,z:v,y:y0+FL,a:atan2(dv-v,du-u)};solid(-.95,-1.15,.55,.55)}
 // stigen: från grusvägen (som går in i skogen från Väg 940) lite slingrigt fram till dörren
 const path=[[96.3,3063],[102.5,3055.5],[108.4,3049.8],[113.2,3042.5],[118.6,3037],[120.4,3032],[120.1,3029.8]]
 SKJ.path=path
 for(let i=1;i<path.length;i++){const [p,q]=path[i-1],[u,v]=path[i],l=hypot(u-p,v-q);decal((p+u)/2,(q+v)/2,atan2(v-q,u-p),l+.9,1.15,.03,0x7a6448)
  SKJ.clear.push([(p+u)/2,(q+v)/2,atan2(v-q,u-p),l+3,4.6])}   // inga träd mitt på stigen
 SKJ.clear.push([x,z,0,11,10])   // en liten glänta runt skjulet
 // några lövträd och granar i kanten av gläntan, så att skjulet syns ännu sämre
 for(const [u,v,h,p] of [[113.5,3031.5,8,0],[127,3033,13,1],[126.5,3021,15,1],[113,3021.5,12,1],[124.6,3036.4,7,0],[115.4,3035.6,10,1]])D.trees.push(p?[u,v,h,1]:[u,v,h])
}
// ---------------------------------------------------------------- Gym 1337 (Kevin 0.79, Tumbovägen 4 bakom ICA)
// Huset (type 20) ritas utifrån i world.js. Här byggs ingången på gaveln mot Tumbovägen (vit träpanel, dubbel glasdörr,
// betongtrappa med träräcken och en lång träramp till höger) och hela insidan. f går längs huset (gaveln med ingången
// på f = w/2), r åt sidan. GYM.spots är stationerna man kan träna vid: plats, vart man tittar, vilken rörelse (emote i
// life.js) och hur lång tid en rep tar. PL.gym(P) säger vilken station man står vid (game.js sköter träningen).
const GYM={spots:[]}
let gymSite=null
function gym(D){
 const house=D.houses.find(o=>o[5]===20);if(!house)return
 house.open=true
 const [x,z,w,d,a]=house,hw=w/2,hd=d/2,y0=heightAt(D,x,z),FL=.62,CH=3.85
 const S=site(x,z,a,y0,D),{b,cyl,glass,solid,pad,room,light,sign,glow,quad}=S
 gymSite={x,z,a,y0,hw,hd,FL}
 const WALL=0xf6f6f3,FLOOR=0x2b2d31,MAT=0x141516,STEEL=0x3a3d42,CHROME=0xc9ccd0,RED=0xc4222c,WOOD=0x9b7653,CONC=0xa9a79f,OUT=0xdedfd6
 const DOOR=[1.2,3.2]   // dörren i gaveln, r från och till
 // ---- väggarna man krockar med: långsidorna, västra gaveln och östra gaveln med hål för dörren
 for(const k of [-1,1])solid(0,k*(hd-.1),w,.2)
 solid(-hw+.1,0,.2,d)
 solid(hw-.1,(-hd+DOOR[0])/2,.2,DOOR[0]+hd);solid(hw-.1,(DOOR[1]+hd)/2,.2,hd-DOOR[1])
 // östra gaveln ritas här (world.js ritar de andra väggarna): utsidan i husets färg, insidan vit
 const IH=CH+.1
 b(hw-.04,(-hd+DOOR[0])/2,IH/2,.08,IH+.2,DOOR[0]+hd,OUT);b(hw-.04,(DOOR[1]+hd)/2,IH/2,.08,IH+.2,hd-DOOR[1],OUT)
 b(hw-.04,(DOOR[0]+DOOR[1])/2,(FL+2.35+IH)/2,.08,IH-FL-2.35,DOOR[1]-DOOR[0],OUT)
 b(hw-.04,(DOOR[0]+DOOR[1])/2,FL/2,.08,FL,DOOR[1]-DOOR[0],OUT)
 // ---- golv, gummimattor, innertak med lysrör
 b(0,0,FL-.03,w-.3,.06,d-.3,FLOOR);pad(0,0,w-.25,d-.25,FL);room(0,0,w-.4,d-.4)
 b(0,-4.85,FL+.005,9.5,.012,3,MAT);b(6.6,-5.2,FL+.005,4.4,.012,2.2,MAT)
 for(let f=-4.5;f<5;f+=1)b(f,-4.85,FL+.013,.015,.004,3,0x26282b)
 glow(0,0,CH,w-.3,.05,d-.3,0xe9e9e6)
 for(const r of [-3.5,0,3.5])glow(1,r,CH-.04,w-8,.05,.16,0xffffff)
 for(const r of [-3,1.5])glow(-9,r,CH-.04,4.2,.05,.16,0xffffff)
 for(const f of [-8,0,7])light(f,0,CH-.3,0xf4f7ff,1.1)
 // ---- väggarnas insida (vit) och vita pelare
 const IL=CH-FL
 for(const k of [-1,1])b(0,k*(hd-.22),(FL+CH)/2,w-.5,IL,.04,WALL)
 b(-hw+.22,0,(FL+CH)/2,.04,IL,d-.5,WALL)
 b(hw-.1,(-hd+DOOR[0])/2,(FL+CH)/2,.04,IL,DOOR[0]+hd-.3,WALL);b(hw-.1,(DOOR[1]+hd)/2,(FL+CH)/2,.04,IL,hd-DOOR[1]-.3,WALL)
 b(hw-.1,(DOOR[0]+DOOR[1])/2,(FL+2.35+CH)/2,.04,CH-FL-2.35,DOOR[1]-DOOR[0],WALL)
 for(const f of [-2.6,3.4]){b(f,2.7,(FL+CH)/2,.4,IL,.4,0xffffff);solid(f,2.7,.42,.42)}
 // ---- ingången utanför gaveln: vit träpanel, skylt, dubbel glasdörr, trappa och ramp
 const E=hw+.02
 {const P0=DOOR[0]-.8,P1=DOOR[1]+.8,TOP=FL+2.35,PH=3.6
  for(const [r0,r1] of [[P0,DOOR[0]],[DOOR[1],P1]]){b(E+.03,(r0+r1)/2,PH/2,.06,PH,r1-r0,0xffffff)
   for(let r=r0+.1;r<r1;r+=.2)b(E+.07,r,PH/2,.02,PH,.025,0xe8e8e4)}
  b(E+.03,(DOOR[0]+DOOR[1])/2,(TOP+PH)/2,.06,PH-TOP,DOOR[1]-DOOR[0],0xffffff)
  for(const r of DOOR)b(E+.08,r,(FL+TOP)/2,.06,TOP-FL,.08,0xd8d8d4)
  b(E+.08,(DOOR[0]+DOOR[1])/2,TOP+.03,.06,.08,DOOR[1]-DOOR[0]+.16,0xd8d8d4)}
 sign('1337 Health & Fitness',E+.1,(DOOR[0]+DOOR[1])/2,FL+2.75,3.0,.5,1,'#ffffff','#c92432')
 b(E+.45,(DOOR[0]+DOOR[1])/2,FL+2.5,.9,.08,DOOR[1]-DOOR[0]+.5,0xf2f2ef)
 light(hw+1,2.2,FL+2.4,0xffe2b8,.7)
 // betongtrappa (podest framför dörren, tre steg ut mot Tumbovägen) och lång träramp åt höger (sett utifrån)
 const LAND=[hw+.05,hw+1.55],LR=[DOOR[0]-.55,DOOR[1]+.65]
 b((LAND[0]+LAND[1])/2,(LR[0]+LR[1])/2,FL/2-.1,LAND[1]-LAND[0],FL+.2,LR[1]-LR[0],CONC)
 pad((LAND[0]+LAND[1])/2,(LR[0]+LR[1])/2,LAND[1]-LAND[0],LR[1]-LR[0],FL)
 const g0=S.ground(hw+3,2.2)
 for(let i=0;i<3;i++){const h=FL-(i+1)*(FL-g0)/4,f=LAND[1]+.17+i*.34
  b(f,(DOOR[0]+DOOR[1])/2,h/2+.02,.34,h+.04,DOOR[1]-DOOR[0]+.2,CONC);pad(f,(DOOR[0]+DOOR[1])/2,.34,DOOR[1]-DOOR[0]+.2,h)}
 // ramp: från podesten längs gaveln ner till marken (golvet lutar längs r)
 const R0=LR[0],R1=-hd+.3,rh=S.ground(hw+.8,R1)+.03,RF=(LAND[0]+LAND[1])/2-.15,RW=1.2,RL=R0-R1
 quad([[RF-RW/2,R0,FL],[RF+RW/2,R0,FL],[RF+RW/2,R1,rh],[RF-RW/2,R1,rh]],WOOD)
 for(let r=R1+.25;r<R0;r+=.3){const t=(r-R1)/RL;b(RF,r,rh+(FL-rh)*t-.04,RW,.08,.06,0x8a6747)}
 pad(RF,(R0+R1)/2,RW,RL,FL,rh)
 {const o=pads[pads.length-1],[u,v]=S.P(RF,(R0+R1)/2);o.x=u;o.z=v;o.c=cos(a+PI/2);o.s=sin(a+PI/2);o.w=RL/2;o.d=RW/2;o.y=rh;o.y1=FL}
 // träräcken: på rampens utsida, på trappans sidor och på podestens kant
 const rail=(f0,r0,h0,f1,r1,h1)=>{const L=hypot(f1-f0,r1-r0),fm=(f0+f1)/2,rm=(r0+r1)/2,yaw=atan2(r1-r0,f1-f0),tilt=atan2(h1-h0,L)
  for(const k of [.95,.5])b(fm,rm,(h0+h1)/2+k,L+.06,.07,.06,WOOD,0,tilt,yaw)
  const n=max(1,Math.round(L/1.2));for(let i=0;i<=n;i++){const t=i/n;b(f0+(f1-f0)*t,r0+(r1-r0)*t,h0+(h1-h0)*t+.5,.08,1,.08,0x7d5c3e)}
  const cnt=Math.ceil(L/1.25);for(let i=0;i<cnt;i++){const t=(i+.5)/cnt;solid(f0+(f1-f0)*t,r0+(r1-r0)*t,L/cnt+.05,.12,yaw)}}
 rail(RF+RW/2,R0,FL,RF+RW/2,R1,rh)
 rail(LAND[1]+1.1,DOOR[0]-.12,g0,LAND[1],DOOR[0]-.12,FL);rail(LAND[1]+1.1,DOOR[1]+.12,g0,LAND[1],DOOR[1]+.12,FL)
 rail(LAND[0]+.05,LR[1],FL,LAND[1],LR[1],FL)
 // dubbel glasdörr (öppnas med E, samma för alla online)
 {const S2=site(x,z,a,y0+FL,D),d1=S2.door(hw-.04,DOOR[0],false,1,2.3,0xffffff,1,CHROME,'glas'),d2=S2.door(hw-.04,DOOR[1],false,-1,2.3,0xffffff,-1,CHROME,'glas');d1.pair=d2;d2.pair=d1}
 // ---- receptionen innanför dörren
 b(9.9,-1.4,FL+.55,.8,1.1,2.4,0x1d1e21);b(9.9,-1.4,FL+1.12,.95,.05,2.55,0xffffff);solid(9.9,-1.4,.85,2.45)
 b(10.0,-1.9,FL+1.3,.05,.28,.4,0x111111);b(9.97,-1.9,FL+1.3,.01,.22,.34,0x7fd3ff)
 for(let i=0;i<4;i++)b(9.65,-.4,FL+1.17+i*.05,.14,.05,.14,[RED,0x111111,0xf2f2f2,RED][i])
 sign('1337',hw-.13,-1.4,FL+2.3,1.6,.6,3,'#111111','#c92432')
 // ---- speglar och hantelställ längs långväggen (r = -hd)
 glass(0,-hd+.27,FL+1.65,9,2,.02);b(0,-hd+.25,FL+1.65,9.1,2.1,.015,0xcfe3ea)
 for(const f of [-4.55,4.55])b(f,-hd+.29,FL+1.65,.05,2.1,.04,CHROME)
 const DB=[0x111111,0x1d1d1d,0x2a2a2a]
 for(const fc of [-2.2,2.2]){b(fc,-hd+.8,FL+.5,3.4,.06,.5,STEEL,.25);b(fc,-hd+.8,FL+.95,3.4,.06,.5,STEEL,.25)
  for(const e of [-1.65,1.65])b(fc+e,-hd+.8,FL+.5,.06,1,.5,STEEL)
  for(let i=0;i<8;i++)for(const [h,k] of [[.62,0],[1.07,1]]){const s=.09+i*.012
   for(const q of [-.13,.13])cyl(fc-1.45+i*.41+q,-hd+.8+(k?.05:-.05),FL+h,s,.07,DB[(i+k)%3],0,PI/2)
   cyl(fc-1.45+i*.41,-hd+.8+(k?.05:-.05),FL+h,.025,.3,CHROME,0,PI/2)}
  solid(fc,-hd+.8,3.5,.6)}
 // plana bänkar med röda dynor
 const bench=(f,r)=>{b(f,r,FL+.22,1.25,.07,.3,STEEL);for(const e of [-.5,.5])b(f+e,r,FL+.11,.08,.22,.38,STEEL);b(f,r,FL+.32,1.25,.12,.32,RED)}
 bench(-4.1,-3.7);bench(4.1,-3.7)
 // ---- två bänkpressar mitt i lokalen: bänk, rack och skivstång. Man ligger med huvudet vid racket.
 const press=(f,r)=>{bench(f,r)
  for(const k of [-1,1]){b(f-.62,r+k*.55,FL+.6,.08,1.2,.08,STEEL);b(f-.62,r+k*.55,FL+1.0,.18,.05,.06,CHROME)}
  cyl(f-.62,r,FL+1.06,.017,1.9,CHROME,PI/2);for(const k of [-1,1])for(const q of [.72,.8])cyl(f-.62,r+k*q,FL+1.06,.23,.06,DB[0],PI/2)
  solid(f-.62,r+.55,.14,.14);solid(f-.62,r-.55,.14,.14)
  GYM.spots.push({f:f+.78,r,tf:f+3,tr:r,id:11,rep:1.6,name:'bänkpress'})}
 press(-.8,0);press(1.9,0)
 // ---- kabelmaskiner vid fönsterväggen (r = +hd)
 const cable=f=>{const r=hd-.75
  for(const k of [-1,1])b(f+k*.55,r,FL+1.15,.1,2.3,.1,STEEL);b(f,r,FL+2.3,1.2,.1,.12,STEEL)
  b(f,r+.12,FL+1.1,.5,.9,.16,0x1b1c1f);for(let i=0;i<10;i++)b(f,r+.12,FL+.4+i*.07,.42,.05,.18,0x6c7177)
  b(f,r-.25,FL+2.05,.9,.05,.05,CHROME);for(const k of [-1,1])b(f+k*.4,r-.25,FL+1.95,.05,.2,.05,0x111111)
  b(f,r-.2,FL+2.18,.02,.25,.02,0x222222);b(f,r-.35,FL+.25,.5,.5,.4,RED);solid(f,r+.05,1.25,.4)
  GYM.spots.push({f,r:r-.95,tf:f,tr:hd+3,id:16,rep:2.2,name:'kabelmaskinen'})}
 cable(-1.2);cable(1.2)
 // ---- benpress: sned dyna, fotplatta på skenor
 {const f=5,r=hd-1.2
  b(f-.3,r,FL+.28,1.6,.3,.75,STEEL);b(f-.75,r,FL+.62,.55,.12,.62,RED);b(f-1.08,r,FL+.95,.12,.7,.62,RED,0,-.45)
  for(const k of [-1,1])b(f+.55,r+k*.38,FL+.9,1.1,.08,.08,CHROME,0,.75)
  b(f+.82,r,FL+1.2,.1,.55,.7,0x1b1c1f,0,.75);for(const k of [-1,1])cyl(f+.6,r+k*.55,FL+.95,.24,.06,DB[1],PI/2)
  solid(f+.4,r,1.1,.9)
  GYM.spots.push({f:f-.75,r,tf:f+3,tr:r,id:15,rep:2,name:'benpressen'})}
 // ---- tre crosstrainers vid fönsterväggen närmast ingången
 for(const f of [7.2,8.4,9.6]){const r=hd-1.1
  b(f,r+.55,FL+.3,.4,.6,.35,0x1b1c1f);b(f,r-.2,FL+.06,.5,.12,1.4,STEEL)
  for(const k of [-1,1]){b(f+k*.17,r,FL+.3,.14,.04,.4,0x222222);b(f+k*.22,r+.15,FL+1.0,.05,1.3,.05,0x8e9399,-.15)}
  b(f,r+.45,FL+1.15,.3,.2,.08,0x111111);b(f,r+.4,FL+1.22,.25,.14,.01,0x56e0a0)
  solid(f,r+.55,.45,.4)
  GYM.spots.push({f,r:r-.05,tf:f,tr:hd+3,id:13,rep:1.4,name:'crosstrainern'})}
 // ---- kettlebells på golvet vid graffitiväggen
 {const KB=[0x111111,0x2b6fd6,0xd8342c,0xf2c230,0x2f9e50,0x7a3e9d]
  for(let i=0;i<9;i++){const f=4.8+i*.42,s=.16+(i%3)*.03;cyl(f,-hd+.7,FL+s/2+.02,s,s,KB[i%6]);cyl(f,-hd+.7,FL+s+.06,.06,.09,KB[i%6])}
  for(const f of [5.8,7.4])GYM.spots.push({f,r:-hd+1.9,tf:f,tr:-hd-3,id:17,rep:1.3,name:'kettlebells'})}
 // hantlar vid speglarna
 for(const f of [-1.1,1.1])GYM.spots.push({f,r:-hd+1.8,tf:f,tr:-hd-3,id:12,rep:1.5,name:'hantlarna'})
 // ---- graffitiväggen (r = -hd, närmast ingången)
 {const G=[0xff3b6b,0x2be0ff,0xffd23b,0x7cff5a,0xb05bff,0xff8a2b]
  b(8.1,-hd+.25,FL+1.6,6.4,2.7,.03,0x1d1f24)
  for(let i=0;i<18;i++){const f=5.2+((i*37)%58)/10,h=FL+.5+((i*23)%21)/10,s=.25+((i*13)%7)/10
   b(f,-hd+.27,h,s,s*.6,.01,G[i%6]);if(i%3===0)b(f+.15,-hd+.272,h+.1,s*.5,s*.9,.01,G[(i+2)%6])}
  sign('1337',7.2,-hd+.29,FL+2.1,2.6,1.2,0,'#1d1f24','#ff3b6b')
  sign('NO PAIN NO GAIN',8.6,-hd+.29,FL+1.0,3.4,.55,0,'#1d1f24','#2be0ff')
  sign('LEET',10.5,-hd+.29,FL+2.5,1.2,.55,0,'#1d1f24','#ffd23b')}
 // ---- spinningrummet bakom en glasvägg (västra delen), öppning mot fönsterväggen
 {const WF=-6.3
  for(const [r0,r1] of [[-hd+.25,3.6],[5.2,hd-.25]]){const m=(r0+r1)/2,L=r1-r0
   glass(WF,m,(FL+CH)/2,.03,IL-.1,L);b(WF,m,CH-.05,.08,.1,L,STEEL);b(WF,m,FL+.05,.08,.1,L,STEEL)
   const n=max(1,Math.round(L/1.6));for(let i=0;i<=n;i++)b(WF,r0+L*i/n,(FL+CH)/2,.07,IL,.07,STEEL)
   solid(WF,m,.1,L)}
  sign('SPINNING',WF+.05,4.4,CH-.35,1.5,.35,1,'#111111','#ffd23b');sign('SPINNING',WF-.05,4.4,CH-.35,1.5,.35,3,'#111111','#ffd23b')
  glow(-9,0,CH-.06,4.8,.03,d-1,0x3b2be0)
  for(const f of [-9.6,-7.7])for(const r of [-4.2,-1.4,1.4]){
   // cyklarna står vända mot instruktören vid västra väggen (då får kameran plats bakom en)
   b(f,r,FL+.04,.9,.08,.5,STEEL);b(f-.12,r,FL+.45,.08,.8,.08,0x1b1c1f,0,.35);b(f+.05,r,FL+.92,.28,.06,.16,0x111111)
   b(f-.38,r,FL+.75,.08,.7,.08,0x1b1c1f,0,-.2);b(f-.48,r,FL+1.1,.08,.06,.5,CHROME);cyl(f-.2,r,FL+.35,.2,.06,0x2a2c30,PI/2)
   solid(f-.25,r,.2,.25)
   GYM.spots.push({f:f+.05,r,tf:f-3,tr:r,id:14,rep:.9,name:'spinningcykeln'})}
  b(-11.2,0,FL+.15,1.4,.3,1.6,0x1b1c1f)
  for(const r of [-4,4])b(-hw+.4,r,CH-.6,.3,.45,.3,0x111111)}
 // stationernas lägen i världen och vart man ska titta
 for(const s of GYM.spots){const [u,v]=S.P(s.f,s.r),[tu,tv]=S.P(s.tf,s.tr);s.x=u;s.z=v;s.a=atan2(tv-v,tu-u)}
}

// ---------------------------------------------------------------- körs från game.js
// ---------------------------------------------------------------- Hemliga casinot (Kevin 0.61)
// Det lilla röda garaget vid den långa byggnaden öster om ICA (huset vid x 270.23, z -70.11). Utifrån ser det ut som förut:
// world.js ritar väggarna med ett hål bakom garageporten (house.casino), och porten här är en vipport som man öppnar med E.
// Inne: mörkröd heltäckningsmatta, träpanel, grön tapet och sex spel. f går mot porten, r åt sidan. PL.casino(P) säger
// vilket spel man står vid, casino.js ritar spelen och game.js öppnar dem.
let casSite=null
const CAS={door:null,parts:[]}
function casino(D){
 const house=D.houses.find(o=>abs(o[0]-270.23)<.2&&abs(o[1]+70.11)<.2&&o[6]>=0);if(!house)return
 house.open=true;house.casino=true
 const [x,z,w,d,a0,,turn]=house
 // samma golvhöjd som world.js räknar ut för huset (mitten och högsta hörnet)
 let up=heightAt(D,x,z);for(const f of [-w/2,w/2])for(const r of [-d/2,d/2])up=max(up,heightAt(D,...pt(x,z,a0,f,r)))
 const y0=(heightAt(D,x,z)+up)/2,a=a0+turn*PI/2,L=turn%2?d:w,W=turn%2?w:d,gw=min(4.5,W-.45),FL=.47,CH=2.8
 const S=site(x,z,a,y0,D),{b,solid,pad,room,light,sign,ground}=S
 casSite={x,z,a,y0,L,W,gw,FL}
 const IN=L/2-.15,IW=W/2-.15
 // väggarna man krockar med (porten stoppar själv när den är stängd, se PL.blocked)
 solid(-L/2+.07,0,.18,W);for(const s of [-1,1])solid(0,s*(W/2-.07),L,.18)
 for(const s of [-1,1])solid(L/2-.07,s*(gw/2+(W-gw)/4),.18,(W-gw)/2)
 pad(0,0,L-.1,W-.1,FL)
 // en kort ramp från marken upp till golvet framför porten
 {const g=ground(L/2+.7,0);pad(L/2+.35,0,.7,gw,FL,max(g,FL-.5))}
 room(0,0,L-.3,W-.3)
 const CARPET=0x5c1420,GOLD=0xc9a24a,WOOD=0x3b2418,PAPER=0x183528,CEIL=0x17110e,FELT=0x17643a,DARK=0x120d0b
 // golv, väggar och tak
 b(0,0,FL-.03,L-.2,.06,W-.2,CARPET)
 for(const [f,r,ww,dd] of [[0,-IW+.35,L-.9,.05],[0,IW-.35,L-.9,.05],[-IN+.35,0,.05,W-.9],[IN-.35,0,.05,W-.9]])b(f,r,FL+.002,ww,.006,dd,GOLD)
 const panel=(f,r,ww,dd)=>{b(f,r,FL+.5,ww,1.0,dd,WOOD);b(f,r,FL+1.01,ww+.01,.05,dd+.01,GOLD);b(f,r,FL+1.03+(CH-FL-1.03)/2,ww,CH-FL-1.03,dd,PAPER)}
 panel(-IN+.01,0,.04,W-.3)
 for(const s of [-1,1])panel(0,s*(IW-.01),L-.3,.04)
 for(const s of [-1,1])panel(IN-.01,s*(gw/2+(IW-gw/2)/2),.04,IW-gw/2)
 b(IN-.01,0,(2.52+CH)/2,.04,CH-2.52,gw,PAPER)
 b(0,0,CH+.03,L-.2,.06,W-.2,CEIL)
 // tre lampor i taket
 for(const [f,r] of [[-1.6,.4],[.6,.6]]){b(f,r,CH-.05,.5,.06,.5,GOLD);b(f,r,CH-.11,.38,.05,.38,0xfff1c4);light(f,r,CH-.3,0xffcf8a,1.1)}
 // Filip 0.158: blackjackbordet för sex i hörnet vid porten (bjbord.js). Dealern står i hörnet, den tredje lampan hänger nu över bordet.
 casSite.bj=[2.25,-2.5,PI*.75]
 {const [f,r,v]=casSite.bj,c=cos(v),s=sin(v);light(f+c*.42,r+s*.42,2.0,0xffe2b8,.62)
  solid(f+c*.16,r+s*.16,.62,1.98,v);solid(f+c*.62,r+s*.62,.42,1.5,v);solid(f-c*.42,r-s*.42,.5,.7,v)}
 // ---- spelen
 // roulettebordet: bord i trä med grön filt, hjulet i ena änden (hjulet och filtens tryck ritas i build)
 b(-.5,.5,FL+.37,1.7,.74,.75,WOOD);b(-.5,.5,FL+.77,2.0,.06,1.06,WOOD);b(-.5,.5,FL+.805,1.9,.012,.96,FELT);solid(-.5,.5,2.0,1.06)
 // blackjack: halvrunt bord mot högra väggen (ritas i build), spelarnas pallar på den runda sidan
 solid(1.0,2.85,2.0,1.0)
 // baccarat
 b(-2.2,2.6,FL+.37,1.1,.74,1.0,WOOD);b(-2.2,2.6,FL+.77,1.45,.06,1.32,WOOD);b(-2.2,2.6,FL+.805,1.35,.012,1.22,FELT);solid(-2.2,2.6,1.45,1.32)
 // lyckohjulet på bakväggen (hjulet ritas i build), med en liten disk framför
 b(-IN+.3,-.3,FL+.5,.4,1.0,1.4,WOOD);b(-IN+.3,-.3,FL+1.02,.46,.04,1.46,GOLD);solid(-IN+.3,-.3,.4,1.4)
 // två enarmade banditer och en videopoker längs vänstra väggen (skärmarna ritas i build)
 for(const [f,c] of [[-2.3,0x8c1222],[-1.4,0x8c1222],[-.5,0x1d2c66]]){
  b(f,-IW+.3,FL+.55,.7,1.1,.55,c);b(f,-IW+.25,FL+1.45,.7,.7,.45,c);b(f,-IW+.3,FL+1.85,.72,.1,.57,GOLD)
  b(f,-IW+.62,FL+.98,.66,.05,.25,DARK)
  if(c!==0x1d2c66){b(f+.38,-IW+.45,FL+1.2,.05,.5,.05,0x9aa1aa)}
  solid(f,-IW+.3,.7,.6)
 }
 // pallar vid borden
 for(const [f,r] of [[-1.1,1.35],[-.3,1.35],[.5,1.35],[-1.1,-.35],[.2,-.35],[-2.7,1.65],[-1.7,1.65],[.2,1.9],[1.0,1.7],[1.8,1.9],[-2.6,-.9]]){b(f,r,FL+.33,.08,.66,.08,DARK);b(f,r,FL+.68,.4,.06,.4,0x7a1626)}
 // en neonskylt på högra väggen och en palm i hörnet
 sign('CASINO',-.4,IW-.05,FL+1.62,1.5,.38,2,'#16101a','#ff4fd8')
 b(IN-.4,IW-.4,FL+.25,.4,.5,.4,0x6b4a2e);for(let i=0;i<5;i++)b(IN-.4,IW-.4,FL+.6+i*.25,.08,.3,.08,0x5b3b20)   // Filip 0.158: palmen står nu i andra hörnet
 for(let k=0;k<5;k++){const t=k*1.25;b(IN-.4+cos(t)*.35,IW-.4+sin(t)*.35,FL+1.78,.65,.05,.2,0x2f7a3a,0,0,t)}
 CAS.door={f:L/2+.065,gw,open:0,target:0}
}
// ---------------------------------------------------------------- Tumbo och Gröndal (Isak 1.35, tumbo.js)
// Varje plats läggs i en egen zon, så att allt smått bara ritas när man är i närheten (PL.frame).
const ZONER=[],GLANTOR=[]   // GLANTOR: ytor där skogen inte får växa
function zon(x,z,R,bygg){
 const L=[BOX,BALL,CYL,CONE,GLASS,SIGNS,POLY,GLOW],n=L.map(l=>l.length)
 bygg();ZONER.push({x,z,R,L:L.map((l,i)=>l.splice(n[i])),m:[]})
}
function tumboPlatser(D){const K={site,zon,kross,area,span,pt,pip,addPolyPad,TREES,CONE,GLASS,SLIDES,labels,GLANTOR};tumbo(D,K);grondal(D,K);resort(D,K)}   // Kevin 1.40: resort   // Kevin 1.37: grondal
export function prepare(D,{wet}){
 mainHouse(D);guestHouse(D);lot(D)
 // husen som fanns här förut ersätts av de nya
 for(const h of D.houses)for(const [x,z] of [[-1167.5,-1359.84],[-1152.63,-1353.55],[-1181.63,-1370.39]])if(abs(h[0]-x)<.2&&abs(h[1]-z)<.2)h.gone=true
 const G=gasholmen(D)
 G.cottages.forEach((c,i)=>cottage(c,i,D))
 labels.push(['Gösholmen',-1010,-640],['Götes fiskebåt',-985,-528])
 piers(D,wet)
 piren(D);mackGolv(D);hoppGolv(D,addPad,RAMPS);tagbron(D)
 // Grillen (Kvicksunds Restaurang) går att gå in i: det gamla massiva huset ersätts
 grillen(D);papaJun(D);ica(D);casino(D)
 for(const h of D.houses)if(abs(h[0]+268.99)<.2&&abs(h[1]+1061.89)<.2)h.gone=true
 ksk(D);kullen(D);tegelviken(D);farm(D);olsHus(D);busStops(D);friends(D);timsTomt(D)
 // Isak 0.66: Södra Kvicksundsvägen efter Street View. Riktiga gupp gäller alltid, låtsasguppen bara med gupp på (game.js)
 D.realBumps=[];D.realSigns=[];D.paint=[];skrotHall(D,{site,zon,heightAt});sodra(D);pirPark(D);batPort(D);icaUte(D);D.allBumps=D.bumps.concat(D.realBumps)
 skjul(D)   // Isak 0.68: skjulet i skogen vid Väg 940
 tumboPlatser(D)   // Isak 1.35
 {const K={site,zon,kross,area,span,pt,pip,TREES,POLY,labels,GLANTOR};lindstrom(D,K);smabat(D,K);akeri(D,K);taxistation(D,K);gata(D,K);ramsjo(D,K);uppdragsPlats(D,K);RIDES.push(...hastRides());tennisplan(D,K);garagelangan(D,K);sodravillor(D,K);tegelvikenhus(D,K);tegelvikenskola(D,K);tegelgarden(D,K);gaddlek(D,K);vagnarna(D,K,husvagn,husbil)}   // William 0.160
 nodPlats(D,GLANTOR);klubbhus(D,{site,span,area,labels,GLANTOR});bilhall(D,{site,span,area,labels,GLANTOR});racePlats(D)   // William 0.227: ingen dörr, så numren flyttas inte
 gym(D)   // Kevin 0.79: Gym 1337 (sist, så att dörrarnas nummer online inte flyttas)
 butiker(D,{site,heightAt,labels})   // William 0.239
 // Inga skogsträd mitt på planerna, i husen, på lekplatsen eller runt rutschkanan (där står bara de fyra träden).
 const clear=[
  ...KSK_PITCHES.map(([,x,z,w,d,a])=>[x,z,a,w+6,d+6]),
  [-1167.5,-1359.84,2.353,24,18],[-1152.63,-1353.55,3.956,13,15],[-1181.63,-1370.39,.343,8,10],[-1140.5,-1323.5,.814,16,9],
  [1018,265,.15,24,18],
  [-268.99,-1061.89,-.124,14,22],   // Grillen med altanen
  [...pt(MK[0],MK[1],MK[2],0,-8.5),MK[2],34,52],   // Markus tomt och gräsmattan på hörnet
  [...pt(AN[0],AN[1],AN[2],.5,-.5),AN[2],25,27],   // Anderssons tomt
  [...pt(KV[0],KV[1],KV[2],0,0),KV[2],29,32],   // Kevins tomt
  ...SKJ.clear   // Isak 0.68: gläntan runt skjulet och stigen dit
 ]
 // Isaks tomt: gräsmattan mellan staketet mot vägen och berget
 const isak=[[-1203,-1364],[-1177,-1313],[-1136,-1316],[-1126,-1350],[-1150,-1371],[-1186,-1377]]
 // Kevin 0.193: gläntorna ligger i ett rutnät om 40 m. Förut provades alla gläntor för varje träd, och det var halva laddningstiden.
 let gRutor=null,gAntal=-1
 const iGlanta=(x,z)=>{
  if(gAntal!==GLANTOR.length){gAntal=GLANTOR.length;gRutor=new Map()
   for(const p of GLANTOR){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [u,v] of p){a=min(a,u);b=min(b,v);c=max(c,u);d=max(d,v)}
    for(let i=floor(a/40);i<=floor(c/40);i++)for(let j=floor(b/40);j<=floor(d/40);j++){const k=i*100000+j;let l=gRutor.get(k);if(!l)gRutor.set(k,l=[]);l.push(p)}}}
  const l=gRutor.get(floor(x/40)*100000+floor(z/40));return !!l&&l.some(p=>pip(x,z,p))}
 const klara=clear.map(([cx,cz,a,w,d])=>[cx,cz,cos(a),sin(a),w/2,d/2,hypot(w,d)/2])
 D.noTree=(x,z)=>D.bankfri?.(x,z)||iGlanta(x,z)||pip(x,z,isak)||hypot(x-KULLE[0],z-KULLE[1])<KR+4||klara.some(([cx,cz,c,s,w,d,r])=>{const dx=x-cx,dz=z-cz;return abs(dx)<=r&&abs(dz)<=r&&abs(dx*c+dz*s)<w&&abs(dz*c-dx*s)<d})
 SIXTEN.gallra()   // Filip 0.200
 D.trees=D.trees.filter(([x,z])=>!D.noTree(x,z))
 // golv, bryggor och trappor, och Stora Kullen som ligger ovanpå marken
 D.pads=(x,z,ground)=>{if(globalThis.KVS?.on(x,z))return KVS.DECK;   // Kevin 0.64: däcket på Coral Ivory
  const k=hill(x,z),h=padHit(x,z);if(!h)return k?ground+k:null;return h.o.lift?max(h.y,ground+k):h.y}
 TORN.plats(D,{LIGHTS})   // Isak 1.13
 const PL=globalThis.PL={
  rides:RIDES,labels,doors,G,spots:SPOTS,friendStarts:FRIEND_STARTS,
  railed:id=>id===G.walk||id===G.bridge,
  walk:(x,z)=>{if(globalThis.KVS?.on(x,z))return true;const h=padHit(x,z);return !!h&&h.o.walk},
  // hopprampen under (x,z): lutning och riktning, och hur långt upp på rampen man är (f från -w till w)
  ramp(x,z){const h=padHit(x,z);if(!h)return null;for(const R of RAMPS)if(R.o===h.o){const dx=x-R.o.x,dz=z-R.o.z;return {ang:R.ang,max:R.max,hopp:R.hopp,c:R.c,s:R.s,f:dx*R.c+dz*R.s,w:R.o.w}}return null},
  over:(x,z)=>{const h=padHit(x,z);return !!h&&!!h.o.over},
  // Oskar 0.187: husen man kan köpa (dörrar med las = adressen) är låsta för alla utom ägaren. Den som redan är inne kommer ut
  iDorr(o,x,z){const c=cos(o.th),s=sin(o.th),dx=x-o.x,dz=z-o.z,u=dx*c+dz*s,v=dz*c-dx*s,w=abs(o.w);return (o.w>0?u>-.1&&u<w+.1:u<.1&&u>-w-.1)&&abs(v)<.32},
  last(o,P){return !!o.las&&!!P&&globalThis.KVBOSTAD?.last(o.las)!==false&&!PL.inside(P.x,P.z)&&!PL.iDorr(o,P.x,P.z)},
  blocked(x,z){
   if(VAN.stopp(x,z)||KVHAMN.stopp(x,z)||KVICAGAR.stopp(x,z)||KVSKROT.stopp(x,z))return true   // Kevin 1.43, William 0.160: porten hos Lindström
   // Kevin 0.61: casinots vipport stoppar när den är stängd
   if(CAS.door&&CAS.door.open<.8){const {x:cx,z:cz,a}=casSite,dx=x-cx,dz=z-cz,f=dx*cos(a)+dz*sin(a),r=dz*cos(a)-dx*sin(a);if(abs(f-CAS.door.f)<.3&&abs(r)<CAS.door.gw/2+.1)return true}
   // Isak 0.54: ICA:s skjutdörrar stoppar bara när de är stängda
   for(const o of SLIDES){
    if(o.open>.7)continue
    const dx=x-o.x,dz=z-o.z,f=dx*cos(o.a)+dz*sin(o.a),r=dz*cos(o.a)-dx*sin(o.a)
    if(abs(f)<o.w/2&&abs(r)<.25)return true
   }
   for(const o of doors){
    if(o.las&&o.open>.55&&abs(x-o.cx)<2&&abs(z-o.cz)<2&&PL.iDorr(o,x,z)&&PL.last(o,PL.P))return true   // Oskar 0.187
    if(o.open>.55||abs(x-o.cx)>2||abs(z-o.cz)>2||VAN.ref!=null&&abs(o.y-VAN.ref)>1.6)continue
    const th=o.th+o.swing*o.open*1.5,c=cos(th),s=sin(th),dx=x-o.x,dz=z-o.z,u=dx*c+dz*s,v=dz*c-dx*s,w=abs(o.w)
    if((o.w>0?u>-.1&&u<w+.1:u<.1&&u>-w-.1)&&abs(v)<.32)return true
   }
   return false
  },
  inside(x,z){for(const o of inside){const dx=x-o.x,dz=z-o.z;if(abs(dx*o.c+dz*o.s)<o.w&&abs(dz*o.c-dx*o.s)<o.d)return true}return false},
  near(P){
   let best=null,dist=1.9
   for(const o of doors){const d=hypot(P.x-o.cx,P.z-o.cz);if(d<dist&&!(VAN.ref!=null&&abs(o.y-VAN.ref)>1.6)){dist=d;best=o}}
   return best
  },
  ride(P){let b=null,n=2.7;for(const v of RIDES)if(!v.remote&&!v.flak&&!(P.small===v.kind&&!P.park)){const d=hypot(P.x-v.x,P.z-v.z);if(d<n){n=d;b=v}}return b},   // Kevin 1.43: den närmaste (gokartarna står tätt)
  // Gilliniels 0.52: Fall längs bardisken mot mitten av gången.
  junFallAngle(P){
   const {x,z,a}=junSite,r=(P.z-z)*cos(a)-(P.x-x)*sin(a)
   return a+(r< -12.1?-1:1)*Math.PI/2
  },
  // Gilliniels 0.50: Bara framför disken, aldrig genom barens baksida.
  atJunBar(P){
   if(!junSite||!P.park||P.doorSeq||P.jumpY>0)return false
   const {x,z,a}=junSite,dx=P.x-x,dz=P.z-z
   const f=dx*cos(a)+dz*sin(a),r=dz*cos(a)-dx*sin(a)
   return f>4.56&&f<5.96&&abs(r+12.1)<1.56
  },
  // Isak 0.54: var i ICA Nära Bron man står (null utanför butiken). zone: cola, energi, pizza, bulle, godis, kassa, paket eller ''. Måtten följer ica(D).
  ica(P){
   if(!icaSite||!P.park||P.doorSeq)return null
   const {x,z,a,hw,hd}=icaSite,dx=P.x-x,dz=P.z-z,f=-dx*cos(a)-dz*sin(a),r=dz*cos(a)-dx*sin(a)
   if(abs(f)>hw-.3||r<-hd+.3||r>0)return null
   let zone=''
   if(r>-2.8&&f>8.1&&f<13.9)zone='energi'
   else if(r>-4.8&&f>-3.8&&f<=8.1)zone='cola'
   else if(f<-12.6&&r>-10.2&&r<-1.6)zone='pizza'
   else if(f>-12.4&&f<-4.6&&r>-10.4&&r<-8.5)zone='bulle'
   else if(f>-3.6&&f<3.2&&r>-9.8&&r<-8.55)zone='kex'   // Oskar 0.193
   else if(f>.9&&f<5.3&&r>-11.7&&r<-9.8)zone='godis'
   else if(f>4.4&&f<6.2&&r>=-9.8&&r<-5.6)zone='kassa'
   else if(f>10.8&&f<14.8&&r>-11.4&&r<-9.6)zone='paket'
   return {zone,f,r}
  },
  get icaDjup(){return icaSite?.hd},
  icaPunkt(f,r){if(!icaSite)return null;const {x,z,a}=icaSite;return [x-f*cos(a)-r*sin(a),z-f*sin(a)+r*cos(a)]},   // Oskar 0.192: tvärtom, från butikens mått till kartan
  // Isak 0.67: var i skjulet man står: zone = saljare, stol0, stol1, stol2 eller ''
  skjul(P){
   if(!skjSite||!P.park||P.doorSeq)return null
   const {x,z,a,L,W}=skjSite,dx=P.x-x,dz=P.z-z,f=dx*cos(a)+dz*sin(a),r=dz*cos(a)-dx*sin(a)
   if(abs(f)>L/2-.08||abs(r)>W/2-.08)return null
   let zone='';const sl=SKJ.seller
   if(sl&&hypot(P.x-sl.x,P.z-sl.z)<1.45)zone='saljare'
   else SKJ.seats.forEach((s,i)=>{if(!zone&&hypot(P.x-s.x,P.z-s.z)<.75)zone='stol'+i})
   return {zone,f,r}
  },
  skjulSeat:i=>SKJ.seats[i],
  // Kevin 0.79: var i Gym 1337 man står. spot = stationen man står vid (index i GYM.spots) eller -1
  gym(P){
   if(!gymSite||!P.park||P.doorSeq)return null
   const {x,z,a,hw,hd}=gymSite,dx=P.x-x,dz=P.z-z,f=dx*cos(a)+dz*sin(a),r=dz*cos(a)-dx*sin(a)
   if(abs(f)>hw-.2||abs(r)>hd-.2)return null
   let spot=-1,best=.85
   GYM.spots.forEach((s,i)=>{const d=hypot(P.x-s.x,P.z-s.z);if(d<best){best=d;spot=i}})
   return {spot,f,r}
  },
  gymSpot:i=>GYM.spots[i],
  skjulSpeaker:()=>SKJ.speaker,
  // Kevin 0.61: var i casinot man står: zone = roulette, blackjack, baccarat, hjulet, bandit1, bandit2, poker eller ''
  casino(P){
   if(!casSite||!P.park||P.doorSeq)return null
   const {x,z,a,L,W}=casSite,dx=P.x-x,dz=P.z-z,f=dx*cos(a)+dz*sin(a),r=dz*cos(a)-dx*sin(a)
   if(abs(f)>L/2-.15||abs(r)>W/2-.15)return null
   let zone=''
   if(r<-W/2+1.6&&abs(f+2.3)<.45)zone='bandit1'
   else if(r<-W/2+1.6&&abs(f+1.4)<.45)zone='bandit2'
   else if(r<-W/2+1.6&&abs(f+.5)<.45)zone='poker'
   else if(f<-L/2+1.85&&abs(r+.3)<1.0)zone='hjulet'
   else if(f>-1.75&&f<.75&&r>-.45&&r<1.75)zone='roulette'
   else if(casSite.bj&&hypot(f-casSite.bj[0],r-casSite.bj[1])<2.1)zone='bord'   // Filip 0.158
   else if(hypot(f-1.0,r-3.25)<1.85)zone='blackjack'
   else if(f>-3.2&&f<-1.2&&r>1.55)zone='baccarat'
   return {zone,f,r}
  },
  casinoDoor(P){
   if(!casSite||!P.park)return null
   const {x,z,a,L}=casSite,dx=P.x-x,dz=P.z-z,f=dx*cos(a)+dz*sin(a),r=dz*cos(a)-dx*sin(a)
   return abs(f-L/2)<1.7&&abs(r)<CAS.door.gw/2+.4?CAS.door:null
  },
  label(P){
   const v=PL.ride(P);if(v&&!(P.loan?.ride===v))return (v.typ===9?'Rid på ':v.kind===5?'Sno ':'Ta ')+v.name
   if(globalThis.KVcyklistNara?.(P))return 'Sno cykeln'
   {const o=PL.casinoDoor(P);if(o)return o.target?'Stäng porten':'Öppna porten'}
   const o=PL.near(P);if(o&&PL.last(o,P))return 'Låst dörr'
   if(o)return o.target?'Stäng dörren':'Öppna dörren'
   return ''
  },
  use(label,P,takeRide){
   if(label==='Sno cykeln'){const v=PL.ride(P)||globalThis.KVsnoCykel?.(P,RIDES);if(v){takeRide(v);return true}}
   if(label.startsWith('Ta ')||label.startsWith('Rid på ')){const v=PL.ride(P);if(v&&(label==='Ta '+v.name||label==='Rid på '+v.name)){takeRide(v);return true}}
   if(label==='Låst dörr'){const o=PL.near(P);if(o)globalThis.KVBOSTAD?.knacka(o.las);return true}   // Oskar 0.187
   if(label.endsWith('dörren')){const o=PL.near(P);if(o){const on=!o.target;PL.setDoor(doors.indexOf(o),on,true);if(o.pair)PL.setDoor(doors.indexOf(o.pair),on,true);return true}}   // Kevin 0.79: pair = dubbeldörr
   if(label.endsWith('porten')){const o=PL.casinoDoor(P);if(o){PL.setDoor(-1,!o.target,true);return true}}
   return false
  },
  // Kevin 0.64: alla dörrar är samma för alla online. Nummer = plats i listan, -1 = casinots port. own: jag öppnade den själv.
  setDoor(i,on,own){
   const o=i<0?CAS.door:doors[i];if(!o)return
   if(!o.t1)o.t1=o.target||1
   o.target=on?o.t1:0;o.at=performance.now()
   if(own)globalThis.KVM?.x.send('*','door',i+' '+(on?1:0))
  },
  // värden skickar alla dörrars läge då och då, så att den som kommer in senare ser samma sak
  packDoors:()=>[CAS.door,...doors].map(o=>o?.target?1:0).join(''),
  unpackDoors(s){if(typeof s!=='string'||!/^[01]{1,400}$/.test(s))return
   ;[CAS.door,...doors].forEach((o,i)=>{if(o&&i<s.length&&!!o.target!==(s[i]==='1')&&performance.now()-(o.at||-1e9)>2500)PL.setDoor(i-1,s[i]==='1')})},
  eye:null,
  frame(P,dt){
   PL.P=P   // Oskar 0.187
   VAN.ref=P.park&&VAN.nara(P.x,P.z)?heightAt(D,P.x,P.z):null;globalThis.KVSKARMAR?.tick(P)   // Kevin 1.43
   const others=globalThis.KVM?.spots||[]   // Kevin 0.64: automatiska dörrar känner av alla spelare
   if(PL.lamp){
    let best=null,dist=26
    for(const L of LIGHTS){const d=hypot(P.x-L[0],P.z-L[2])+(VAN.ref!=null?abs(L[1]-2.7-VAN.ref)*3:0);if(d<dist){dist=d;best=L}}
    if(best){PL.lamp.position.set(best[0],best[1],best[2]);PL.lamp.color.set(best[3]);PL.lamp.intensity=9*best[4]}else PL.lamp.intensity=0
   }
   for(const o of doors){
    o.open+=(o.target-o.open)*min(1,dt*5)
    if(o.mesh)o.mesh.rotation.y=-(o.th+o.swing*o.open*1.5)
   }
   // Isak 0.54: ICA:s skjutdörrar glider isär när någon är nära
   for(const o of SLIDES){
    const near=hypot(P.x-o.x,P.z-o.z)<3.6||others.some(q=>hypot(q[0]-o.x,q[1]-o.z)<3.6)||!!globalThis.KVlang?.on&&hypot(KVlang.x-o.x,KVlang.z-o.z)<3.6   // Kevin 0.81: den långa mannen
    o.open+=((near?1:0)-o.open)*min(1,dt*6)
    if(o.panes)o.panes.forEach((m,i)=>{const k=i?1:-1,off=k*(o.w/4+o.open*o.w/2*.9);m.position.set(o.x+cos(o.a)*off,o.y+o.h/2,o.z+sin(o.a)*off)})
   }
   if(PL.jun)PL.jun(P,dt)
   SIXTEN.frame(dt);globalThis.KVGOONER?.frame(dt);globalThis.KVFYR?.frame(dt);GOTE.frame(dt);OLLEB.frame(dt)   // Filip 0.176, Oskar 0.194
   for(const Z of ZONER){const v=hypot(P.x-Z.x,P.z-Z.z)<Z.R;if(v!==Z.v){Z.v=v;for(const m of Z.m)m.visible=v}}   // Isak 1.35
   // Kevin 0.61: vipporten fäller ut och upp, och stänger sig själv när man har gått därifrån. Roulettehjulet snurrar sakta.
   if(CAS.door){const o=CAS.door
    if(o.target&&hypot(P.x-casSite.x,P.z-casSite.z)>14&&!others.some(q=>hypot(q[0]-casSite.x,q[1]-casSite.z)<14))o.target=0
    o.open+=(o.target-o.open)*min(1,dt*2.2)
    if(o.mesh)o.mesh.rotation.z=o.open*PI/2*.98
    // Kevin 0.61: hjulen följer den gemensamma timern i casino.js, så att alla i rummet ser samma snurr
    const g=globalThis.KVCASINO?.angles?.()
    if(CAS.spin)CAS.spin.rotation.y=g?-g.rl:CAS.spin.rotation.y+dt*.6
    if(CAS.wheel&&g)CAS.wheel.rotation.z=-g.wh
    globalThis.KVBJ?.frame(P,dt)   // Filip 0.158
   }
   // figuren i husvagnen rör sig bara när man är i närheten
   if(PL.seller&&hypot(P.x-PL.seller.g.position.x,P.z-PL.seller.g.position.z)<45)PL.seller.step(min(dt,.1))   // Isak 0.67
   const Dn=PL.dancer;if(Dn&&abs(P.x-Dn.g.position.x)<40&&abs(P.z-Dn.g.position.z)<40)Dn.step(min(dt,.1))
   KLUBB.frame(P,dt)   // Isak 1.09
   TORN.frame(P,dt)   // Isak 1.13
   // inomhus byter kameran till förstaperson, och tillbaka när man går ut
   const inne=!!P.park&&(PL.inside(P.x,P.z)||TORN.inomhus()||!!globalThis.KVNYFORS?.inomhus())
   if(inne&&PL.eye===null){PL.eye=!!P.eye;P.eye=true}
   else if(!inne&&PL.eye!==null){P.eye=PL.eye;PL.eye=null}
  }
 }
 return PL
}

// Oskar 0.181: körs efter sodrahus och byggHus, så att husens form och färger finns (D.ny)
export function hemHus(D){hemhus(D,{site,span,pt});stensjo(D,{site,span,pt,area,zon,kross,addPolyPad,skiss:mitt=>{const n=BOX.length,m=POLY.length;return ()=>husSkiss(BOX,n,POLY,m,mitt)}})}

// ---------------------------------------------------------------- körs från world.js
// Mark: innan spelet gör om marken till ytor.
export function ground({area:fill}){for(const [p,y,c] of GROUND)fill(p,y,c)}
export function build({T,scene,obj,box,ball,cube,flush,tree,label,D,mat}){
 const IG=(q,g)=>ICABRON.geo(q,g,mat)   // Oskar 0.267
 for(const b of BOX)med(b,()=>b.lov||b.ica?obj(b.ica?IG(b,cube):LOVGEO(b.lov,cube),...b):box(...b))
 for(const b of BALL)med(b,()=>obj(b.ica?IG(b,ball):LOVGEO(b.lov,ball),...b))
 const cyl=new T.CylinderGeometry(.5,.5,1,14)
 if(junSite)globalThis.PL.jun=junBand(T,scene,cube,ball,cyl)
 for(const c of CYL)med(c,()=>obj(c.ica?IG(c,cyl):LOVGEO(c.lov,cyl),...c))
 const cone=new T.ConeGeometry(.5,1,16)
 for(const c of CONE)med(c,()=>obj(cone,...c))
 // Stora Kullen: ett eget gräsnät som ligger ovanpå marken
 {
  const [cx,cz]=KULLE,N=16,M=48,pos=[],col=[],c=new T.Color()
  const v=(k,s)=>{const r=KR*k/N,t=s/M*2*PI+(k%2)*PI/M,x=cx+cos(t)*r,z=cz+sin(t)*r,h=hill(x,z);return [x,heightAt(D,x,z)+h+.05,z,h]}
  const tri=(p,q,r)=>{
   pos.push(...p.slice(0,3),...q.slice(0,3),...r.slice(0,3))
   const t=(p[3]+q[3]+r[3])/3/KH,w=(pos.length/9%3)*.012
   c.setRGB(.533-t*.03+w,.667+t*.03+w,.325-t*.02,T.SRGBColorSpace);for(let m=0;m<3;m++)col.push(c.r,c.g,c.b)
  }
  for(let k=0;k<N;k++)for(let s=0;s<M;s++){
   const A=v(k,s),B=v(k,s+1),C=v(k+1,s),E=v(k+1,s+1)
   if(k===0)tri(A,E,C);else{tri(A,E,C);tri(A,B,E)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));m.receiveShadow=true;scene.add(m)
 }
 for(const [x,z,h,k] of TREES)if(h<5.5)KROSS.i('trad',x,z,()=>tree(x,z,h,k));else{tree(x,z,h,k);globalThis.KVtree?.(x,z)}
 // sneda tak och gavlar: en mesh per färg
 for(const del of [POLY.filter(q=>!q.ica),POLY.filter(q=>q.ica)]){const by=new Map();for(const [c,p] of del){if(!by.has(c))by.set(c,[]);by.get(c).push(...p)}
  for(const [c,p] of by){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;scene.add(m);if(del[0].ica)ICABRON.gammal(m)
  }}
 husLagg(scene,LOVHOG)   // Oskar 0.249
 for(const s of SIGNS)med(s,()=>{const m=label(...s);if(s.ica)ICABRON.gammal(m)})
 flush();ICABRON.samla(scene)
 // Isak 0.59: lysande ytor (glow i site), en mesh för alla med färg per bit
 for(const GL of [GLOW.filter(q=>!q.ica),GLOW.filter(q=>q.ica)])if(GL.length){
  const m=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),GL.length),o=new T.Object3D(),c=new T.Color()
  GL.forEach(([x,y,z,w,h,d,col,r],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,r,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(col))})
  scene.add(m);if(GL[0].ica)ICABRON.gammal(m)
 }
 // glasrutorna går att se igenom
 if(GLASS.length){
  const m=new T.InstancedMesh(cube,new T.MeshLambertMaterial({color:0xa9d2e2,transparent:true,opacity:.28,depthWrite:false}),GLASS.length),o=new T.Object3D()
  GLASS.forEach(([x,y,z,w,h,d,r],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,r,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)})
  m.renderOrder=2;scene.add(m)
 }
 SIXTEN.bygg(scene);globalThis.KVFYR?.bygg(scene);GOTE.bygg(T,scene);OLLEB.bygg(scene)   // Filip 0.176, Oskar 0.194
 // dörrarna
 if(casSite)casinoBuild(T,scene,cube,cyl)
 for(const o of doors){
  const g=new T.Group(),w=abs(o.w),k=Math.sign(o.w)
  g.position.set(o.x,o.y,o.z);g.rotation.y=-o.th
  // Kevin 0.79: helt glasad dörr (Gym 1337): vit ram runt glaset
  if(o.glassTop==='glas'){
   const pane=new T.Mesh(cube,new T.MeshLambertMaterial({color:0xa9d2e2,transparent:true,opacity:.3,depthWrite:false}));pane.scale.set(w-.16,o.h-.16,.03);pane.position.set(k*w/2,o.h/2,0);pane.renderOrder=2;g.add(pane)
   for(const [px,py,sx,sy] of [[.04,o.h/2,.08,o.h],[w-.04,o.h/2,.08,o.h],[w/2,.04,w,.08],[w/2,o.h-.04,w,.08],[w/2,1.0,w,.06]]){const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:o.c}));m.scale.set(sx,sy,.06);m.position.set(k*px,py,0);g.add(m)}
  }else{const leaf=new T.Mesh(cube,new T.MeshLambertMaterial({color:o.c}));leaf.scale.set(w-.04,o.h-.03,.05);leaf.position.set(k*w/2,o.h/2,0);g.add(leaf)}
  if(o.glassTop===true){const pane=new T.Mesh(cube,new T.MeshLambertMaterial({color:0x6f93a6}));pane.scale.set(w*.5,o.h*.3,.06);pane.position.set(k*w/2,o.h*.72,0);g.add(pane)}
  for(const side of [-1,1]){const knob=new T.Mesh(cube,new T.MeshLambertMaterial({color:o.knob}));knob.scale.set(.13,.03,.05);knob.position.set(k*(w-.12),1.0,side*.05);g.add(knob)}
  scene.add(g);o.mesh=g
 }
 // Isak 0.54: ICA:s skjutdörrar, två glasblad med röd ram som flyttas i PL.frame
 for(const o of SLIDES){
  o.panes=[0,1].map(()=>{
   const g=new T.Group();g.rotation.y=-o.a
   const pane=new T.Mesh(cube,new T.MeshLambertMaterial({color:0xa9d2e2,transparent:true,opacity:.32,depthWrite:false}));pane.scale.set(o.w/2-.04,o.h-.06,.03);pane.renderOrder=2;g.add(pane)
   for(const [px,py,sx,sy] of [[-o.w/4+.02,0,.05,o.h],[o.w/4-.02,0,.05,o.h],[0,o.h/2-.03,o.w/2,.06],[0,-o.h/2+.03,o.w/2,.06]]){const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:o.col??0xb0222c}));m.position.set(px,py,0);m.scale.set(sx,sy,.06);g.add(m)}
   scene.add(g);return g})
 }
 // Isak 1.35: zonerna i Tumbo och Gröndal (se zon ovan). m = det som hör till zonen och släcks på långt håll
 for(const Z of ZONER){
  const n0=scene.children.length,[bx,bl,cy,cn,gs,sg,po,gw]=Z.L
  for(const b of bx)med(b,()=>b.lov?obj(LOVGEO(b.lov,cube),...b):box(...b));for(const b of bl)med(b,()=>obj(LOVGEO(b.lov,ball),...b));for(const c of cy)med(c,()=>obj(LOVGEO(c.lov,cyl),...c));for(const c of cn)med(c,()=>obj(cone,...c))
  const by=new Map();for(const [c,p] of po){if(!by.has(c))by.set(c,[]);by.get(c).push(...p)}
  for(const [c,p] of by){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;scene.add(m)}
  for(const s of sg)med(s,()=>label(...s))
  flush()
  for(const [A,mat] of [[gw,()=>new T.MeshBasicMaterial()],[gs,()=>new T.MeshLambertMaterial({color:0xa9d2e2,transparent:true,opacity:.28,depthWrite:false})]]){if(!A.length)continue
   const m=new T.InstancedMesh(cube,mat(),A.length),o=new T.Object3D(),c=new T.Color()
   A.forEach((q,i)=>{const [x,y,z,w,h,d]=q;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,q[A===gw?7:6],0);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(A===gw)m.setColorAt(i,c.set(q[6]))})
   if(A===gs)m.renderOrder=2;scene.add(m)}
  Z.m=scene.children.slice(n0);Z.L=null;for(const o of Z.m)o.userData.zon=true   // Kevin 0.193: packa() i world.js rör dem inte
 }
 // en enda lampa som flyttar till närmaste rum (många lampor gör hela spelet långsamt)
 const lamp=new T.PointLight(0xffdcae,0,13,1.6);scene.add(lamp);globalThis.PL.lamp=lamp
 // traktorn (Watts gård): grön med stora bakhjul och hytt. Framåt är +z som golfbilen och mopeden.
 const tr=new T.Group(),M=c=>new T.MeshLambertMaterial({color:c,flatShading:true})
 const part=(geo,x,y,z,w,h,d,c,rx=0,rz=0)=>{const m=new T.Mesh(geo,M(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,0,rz);m.castShadow=true;tr.add(m);return m}
 part(cube,0,1.0,.5,.9,.8,2.4,0x2f7d32);part(cube,0,1.45,1.1,.82,.12,1.3,0x2f7d32)
 part(cube,0,1.1,1.75,.7,.55,.08,0x222222);part(cube,0,.82,-.45,1.5,.3,1.1,0x2f7d32)
 for(const k of [-1,1]){part(cyl,k*.92,.78,-.6,1.56,.5,1.56,0x1b1b1b,0,PI/2);part(cyl,k*.92,.78,-.6,1.0,.52,1.0,0xd8c341,0,PI/2);part(cyl,k*.72,.46,1.45,.9,.34,.9,0x1b1b1b,0,PI/2);part(cyl,k*.72,.46,1.45,.55,.36,.55,0xd8c341,0,PI/2)}
 for(const k of [-1,1])for(const f of [-1.05,.2])part(cube,k*.62,2.05,f,.06,1.6,.06,0x1b1b1b)
 part(cube,0,2.88,-.42,1.4,.08,1.45,0x2f7d32)
 for(const k of [-1,1])part(cube,k*.63,2.05,-.42,.02,1.3,1.2,0x8fb8c8)
 part(cube,0,2.05,.21,1.2,1.3,.02,0x8fb8c8)
 part(cube,0,1.05,-.42,.5,.12,.5,0x1b1b1b);part(cube,0,1.25,-.62,.5,.5,.1,0x1b1b1b)
 part(cyl,.32,2.0,1.05,.12,1.5,.12,0x333333)
 part(cube,0,.9,2.15,.5,.25,.25,0x777777)
 tr.visible=false;tr.userData.ingenSno=true;scene.add(tr);globalThis.PL.tractor=tr
 // Oskarversion: figuren som dansar runt stången i husvagnen. Sportig dräkt i starka färger: linne och korta träningsbyxor.
 // Den går runt stången med ena handen på den, och ibland lyfter den fötterna och snurrar (som i pole fitness).
 if(POLE)globalThis.PL.dancer=poleBuild(T,scene,cube,POLE)
 if(SKJ.seller)globalThis.PL.seller=sellerBuild(T,scene,cube)   // Isak 0.67: säljaren i skjulet
 skarmar({T,scene,BANA})   // Kevin 1.43
 TORN.bygg({T,scene,cube,pol:POLE})   // Isak 1.13
 KLUBB.bygg({T,scene,cube,dansare:(at,c)=>poleBuild(T,scene,cube,at,c)})   // Isak 1.09
}
// Isak 1.09: egen funktion, så att husvagnen och klubben använder samma figur. at = stångens plats och avståndet till den.
function poleBuild(T,scene,cube,POLE,{skin:SKIN=0xe0ac84,hair:HAIR=0x3b2416,top:TOP=0xe8247c,shorts:SHORTS=0x6a2bc4}={}){
 {
  const g=new T.Group(),body=new T.Group(),legs=[],arms=[]
  const bx=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;p.add(m);return m}
  g.position.set(POLE.x,POLE.y,POLE.z);body.position.x=POLE.R;body.rotation.y=PI;g.add(body)
  for(const k of [-1,1]){
   const hip=new T.Group();hip.position.set(k*.09,.87,0);body.add(hip)
   bx(hip,0,-.07,0,.16,.15,.18,SHORTS);bx(hip,0,-.27,0,.14,.29,.15,SKIN)
   const knee=new T.Group();knee.position.y=-.42;hip.add(knee)
   bx(knee,0,-.21,0,.12,.42,.13,SKIN);bx(knee,0,-.425,.04,.1,.05,.21,SKIN)
   const arm=new T.Group();arm.position.set(k*.23,1.33,0);body.add(arm)
   bx(arm,0,-.15,0,.1,.32,.11,SKIN)
   const fore=new T.Group();fore.position.y=-.3;arm.add(fore)
   bx(fore,0,-.13,0,.09,.26,.1,SKIN);bx(fore,0,-.29,0,.08,.08,.08,SKIN)
   legs.push([hip,knee,k]);arms.push([arm,fore,k])
  }
  bx(body,0,.94,0,.34,.17,.22,SHORTS);bx(body,0,1.18,0,.36,.34,.22,TOP)
  for(const k of [-1,1])bx(body,k*.12,1.37,0,.07,.05,.2,TOP)
  bx(body,0,1.39,0,.1,.08,.1,SKIN)
  bx(body,0,1.54,0,.25,.29,.26,SKIN);bx(body,0,1.67,-.02,.27,.08,.28,HAIR);bx(body,0,1.54,-.12,.26,.24,.05,HAIR);bx(body,0,1.46,-.18,.07,.24,.07,HAIR)
  for(const k of [-1,1])bx(body,k*.06,1.56,.131,.035,.035,.01,0x15171c)
  scene.add(g)
  // ett varv på tio sekunder: sex sekunder går den runt stången, sedan lyfter den fötterna och snurrar en stund
  const D0={g,body,legs,arms,t:0,th:0,ph:0,dx:.1}
  const e=q=>q<0?0:q>1?1:q*q*(3-2*q)
  D0.step=dt=>{
   D0.t+=dt;const t=D0.t%10,s=e((t-6)/.6)*e((9.2-t)/.6)
   D0.th+=dt*(1.1+2.6*s);D0.ph+=dt*(1-s)*3.3
   g.rotation.y=D0.th;body.position.set(POLE.R-s*D0.dx,s*.08,0);body.rotation.set(0,PI,s*.18)   // lutar ut från stången, handen kvar på den
   for(const [hip,knee,k] of legs){const w=sin(D0.ph+(k>0?0:PI));hip.rotation.x=-(1-s)*.42*w-s*(k>0?1.4:1.1);knee.rotation.x=(1-s)*max(0,-w)*.8+s*(k>0?1.9:1.5)}
   for(const [arm,fore,k] of arms){if(k>0){arm.rotation.set(0,0,2.85-s*.2);fore.rotation.z=.05-s*.6}else{arm.rotation.set(s*.8,0,-(2.8+.06*sin(D0.t*1.3))*(1-s)-s*3.15);fore.rotation.z=-.2-s*.2}}
  }
  D0.step(0);return D0
 }
}

// Isak 0.67: säljaren i skjulet. Blå vinterjacka (dunjacka med vaddering), svart keps, guldkedja, mörka jeans och vita skor.
// Han gungar lätt i takt med musiken (86 bpm, samma som högtalaren i game.js), nickar och gestikulerar ibland med ena handen.
function sellerBuild(T,scene,cube){
 const {x,z,y,a}=SKJ.seller,mats=new Map()
 const mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
 const bx=(p,X,Y,Z,w,h,d,c)=>{const m=new T.Mesh(cube,mat(c));m.position.set(X,Y,Z);m.scale.set(w,h,d);m.castShadow=true;p.add(m);return m}
 const joint=(p,X,Y,Z=0)=>{const g=new T.Group();g.position.set(X,Y,Z);p.add(g);return g}
 const JACKET=0x1d4fa0,QUILT=0x163d7d,JEANS=0x222a38,SKIN=0x8d5a3b,CAP=0x111214,GOLD=0xd9b03c
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=-a+PI/2;scene.add(g)
 const body=joint(g,0,0),legs=[],arms=[]
 for(const k of [-1,1]){
  const hip=joint(body,k*.11,.86);bx(hip,0,-.22,0,.17,.44,.19,JEANS)
  const knee=joint(hip,0,-.43);bx(knee,0,-.19,0,.15,.38,.16,JEANS);bx(knee,0,-.39,.04,.17,.09,.29,0xf2f2ee)
  legs.push([hip,knee,k])
 }
 const chest=joint(body,0,.9)
 bx(chest,0,.3,0,.5,.62,.33,JACKET)
 for(let i=0;i<4;i++)bx(chest,0,.06+i*.15,0,.52,.025,.35,QUILT)   // vadderingen
 bx(chest,0,.3,.167,.02,.6,.01,0xbfc4c8)                        // dragkedjan
 bx(chest,0,.66,0,.36,.12,.3,JACKET)                            // kragen
 bx(chest,0,.74,0,.12,.08,.12,SKIN)
 // guldkedjan: en V-formad kedja över jackan och en hänge
 for(const k of [-1,1])bx(chest,k*.075,.56,.175,.035,.17,.02,GOLD).rotation.z=k*.5
 bx(chest,0,.46,.18,.07,.07,.02,GOLD)
 for(const k of [-1,1]){
  const arm=joint(chest,k*.3,.56);bx(arm,0,-.17,0,.17,.36,.19,JACKET);bx(arm,0,-.02,0,.18,.04,.2,QUILT)
  const fore=joint(arm,0,-.34);bx(fore,0,-.13,0,.15,.28,.16,JACKET);bx(fore,0,-.31,0,.11,.11,.11,SKIN)
  arms.push([arm,fore,k])
 }
 const head=joint(chest,0,.92)
 bx(head,0,0,0,.27,.31,.28,SKIN)
 bx(head,0,.13,-.01,.3,.1,.31,CAP);bx(head,0,.11,.2,.27,.03,.16,CAP)   // kepsen med skärm framåt
 for(const k of [-1,1])bx(head,k*.06,.02,.141,.03,.03,.01,0x15171c)
 g.scale.setScalar(1.02)
 const S={g,t:0}
 S.step=dt=>{
  g.visible=!globalThis.KVTAXIH?.upptagen('digge')   // William 0.274: ute och åker
  S.t+=dt;const t=S.t,beat=t*86/60*PI,sw=sin(beat),bob=abs(sin(beat))
  const talk=max(0,sin(t*.7))**6   // då och då gestikulerar han med höger hand
  body.position.y=-.035*bob;body.rotation.z=.05*sin(beat/2);body.rotation.y=.12*sin(t*.4)
  chest.rotation.x=.04+.03*bob;chest.rotation.z=.03*sin(beat/2)
  for(const [hip,knee,k] of legs){hip.rotation.x=-.08*bob*(k>0?1:.6);knee.rotation.x=.16*bob}
  for(const [arm,fore,k] of arms){
   if(k>0){arm.rotation.set(-.15-.9*talk,0,.12+.1*talk);fore.rotation.x=-.3-1.1*talk+.25*talk*sin(t*7)}
   else{arm.rotation.set(-.05+.04*sw,0,-.12);fore.rotation.x=-.2}
  }
  head.rotation.x=-.04+.09*bob;head.rotation.y=.15*sin(t*.4+1)
 }
 S.step(0);return S
}
// Gilliniels 0.48: Papa Juns rundade terrass följer flygbilden ungefärligt.
// Gilliniels 0.48: f längs fasaden, r mot vägen (negativt). Höjd från husets grund.
let junSite
function papaJun(D){
 const house=D.houses.find(o=>o[5]===11)
 if(!house)return
 // Gilliniels 0.50: Hus och terrass delar sockel. Stegen anpassas till terrängen.
 D.junLift=.82
 const [x,z]=house,a=-.48,y=heightAt(D,x,z)+D.junLift
 house.splice(2,3,15,14,a)
 const {P,b,s,cyl,sign,pad,ground,quad}=site(x,z,a,y,D)
 const white=0xfffaeb,wood=0x875338,dark=0x262933,h=.32
 junSite=globalThis.KVJUN={x,z,a,y:y+h}
 house.open=true;inred(D,site,{x,z,a,y})   // William 0.271: man kan gå in
 const stop=(f,r,w,d,l,angle=0)=>D.fixtures.push([...P(f,r),w,d,a+angle,l])
 const edge=[[-14,-7],[-16.4,-8.9],[-17,-11],[-16.4,-13.5],[-14.6,-15.4],[-11.6,-16.2],[-5,-16],[2,-15.4],[4,-15],[5.6,-14.68],[9,-14],[9,-7]]
 addPolyPad(edge.map(q=>P(...q)),y+h)
 pad(-9.35,.24,3.54,14.5,.165)
 stop(-11.06,-5.18,.12,4.52,2.4);stop(-11.06,3.88,.12,7.14,2.4)
 stop(-9.35,7.4,3.42,.12,2.4)
 for(let r of [1.92,5.24])stop(-9.44,r,1.1,2.2,1.2)
 for(let f of [-6.4,0,6.4])stop(f,-8.72,2.48,.78,1.3)
 // Gilliniels 0.48: Samma kant för stenläggning, stödmur, häck och räcke.
 for(let i=0;i<edge.length;i++){
  const [u,v]=edge[i],[U,V]=edge[(i+1)%edge.length],l=hypot(U-u,V-v),angle=atan2(V-v,U-u)
  quad([[u,v,h],[U,V,h],[0,-11,h],[0,-11,h]],0xc3a68a)
  if(u===4&&v===-15)continue
  const E=site(...P(u,v),a+angle,y,D)
  const bottom=min(E.ground(0,0),E.ground(l,0),-D.junLift)-.45
  E.b(l/2,0,(bottom+h)/2,l,h-bottom,.14,0x948677)
  if(i===edge.length-1)continue
  stop((u+U)/2,(v+V)/2,l,.14,h-bottom+1,angle)
  for(const dh of [.14,.87,1.14])E.b(l/2,0,h+dh,l+.05,.09,.13,white)
  for(let j=0;j<l;j+=.2)E.b(j,0,h+.5,.105,.7,.07,white)
  const n=Math.ceil(l/2.1)
  for(let j=0;j<=n;j++){
   E.b(l*j/n,0,h+.62,.15,1.25,.15,white)
   E.b(l*j/n,0,h+1.26,.2,.08,.2,white)
  }
  for(let j=.24;j<l;j+=.61){
   const k=i*7+j,top=E.ground(j,-.57)
   E.s(j,-.57,top+.48,1.28,1.33+.36*sin(k),1.2,sin(k*2)>0?0x466730:0x62823c)
   E.s(j,-1,top+.27,.94,.86,.81,0x799446)
  }
 }
 // Gilliniels 0.50: Varje trappsteg har sin egen gångyta. Lokalt f går uppför.
 function approach(f,r,angle,width,length,top,count){
  const A=site(...P(f,r),a+angle,y,D)
  const low=A.ground(-length,0),rise=top-low,slope=atan2(rise,length)
  const level=t=>low+rise*t
  if(count){
   for(let i=0;i<count;i++){
    const run=length/count,mid=-length+(i+.5)*run,up=level((i+1)/count)
    A.b(mid,0,(low+up)/2-.18,run,up-low+.36,width,0x998e82)
    A.b(mid,0,up-.031,run+.012,.062,width+.04,0xd3c5ae)
    A.pad(mid,0,run+.002,width,up)
   }
  }else{
   A.pad(-length/2,0,length+.01,width,low,top)
   A.quad([[-length,-width/2,low],[0,-width/2,top],[0,width/2,top],[-length,width/2,low]],0xbf9a78)
   for(let i=1;i<20;i++)A.b(-length*(1-i/20),0,level(i/20)+.003,.016,.009,width,0x947257)
   for(let i=1;i<8;i++)A.b(-length/2,width*(i/8-.5),level(.5)+.003,hypot(length,rise),.008,.012,0x947257,0,slope)
  }
  for(const k of [-1,1]){
   const v=k*width/2
   stop(f-length/2*cos(angle)-v*sin(angle),r-length/2*sin(angle)+v*cos(angle),length,.12,top-low+1.15,angle)
   A.quad([[-length,v,low-.45],[0,v,low-.45],[0,v,top+.13],[-length,v,low+.13]],0xafa390)
   if(count===9)continue
   for(let dh of [.15,.98])A.b(-length/2,v,level(.5)+dh,hypot(length,rise),.095,.13,white,0,slope)
   let n=Math.ceil(length/.175)
   for(let i=0;i<=n;i++){
    const post=i===0||i===n||i===floor(n/2)
    A.b(length*(i/n-1),v,level(i/n)+.55,post?.15:.073,post?1.18:.82,post?.15:.07,white)
   }
  }
 }
 approach(-11.06,-1.3,0,3.2,6.6,.165,0)
 approach(-12.52,-7,-PI/2,2.76,2.8,h,8)
 // Gilliniels 0.50: Öppningen följer häckens vinkel. Avsatsen ligger innanför räcket.
 const gate=atan2(.32,1.6),G=site(...P(4.8,-14.84),a+gate,y,D)
 approach(4.8,-14.84,PI/2+gate,1.632,2.88,h,9)
 b(-9.35,0,-.58,3.42,1.19,14.78,0x928576)
 for(const k of [-1,1]){
  const u=k*.816
  G.b(u,.62,h+1.12,.1,.1,1.24,white)
  G.b(u,.62,h+.17,.11,.09,1.24,white)
  for(let i=1;i<8;i++)G.b(u,i*.155,h+.64,.067,.9,.085,white)
  G.b(u,1.24,h+.62,.14,1.24,.14,white)
  G.solid(u,.62,.12,1.24)
  G.cyl(k*1.14,.36,h+.21,.21,.42,0x988772)
  G.s(k*2.35,-1.19,G.ground(k*2.35,-1.19)+1.2,1.9,k>0?3.6:2.9,1.67,0x36592d)
  G.s(k*2.1,-1.6,G.ground(k*2.1,-1.6)+.92,1.54,2.1,1.37,0x557735)
  G.s(k*1.14,.36,h+.51,.55,.41,.5,0x477139)
  for(let i=0;i<6;i++)G.s(k*1.14+.16*cos(i),.36+.14*sin(i),h+.67,.115,.11,.115,0xf7cd54)
  for(let i=0;i<6;i++){
   const r=-.6-i*.49,u=k*(1.59+.13*sin(i)),g=G.ground(u,r)
   G.s(u,r,g+.52,1.29,1.57-i*.1,1.18,i%2?0x415e29:0x5e7935)
   G.s(u*1.46,r,g+.38,1.8,1.18,1.43,0x385729)
  }
 }
 for(let i=0;i<9;i++){
  const r=-3.04-i*.33,u=.052*i*i
  G.b(u,r,G.ground(u,r)+.008,2.24,.045,.58,0x827f78,0,0,.085*i)
 }
 for(let j=0;j<17;j++)b(-1,-7.4-j*.39,h+.003,19.7,.006,.014,0x987e69)
 for(let j=0;j<31;j++)b(-10.68+j*.63,-10.51,h+.003,.013,.006,6.98,0x987e69)
 for(let j=0;j<=6;j++)stop(-10.87+j*3.28,-10.28,.19,.19,3.2)
 // Gilliniels 0.48: Två flaggstänger med svensk och dansk flagga.
 for(const [f,r,sw] of [[-13.6,-15.32,true],[-6.3,-15.75,false]]){
  cyl(f,r,h+3.86,.053,7.72,white);s(f,r,h+7.78,.17,.17,.17,0xe5b955)
  const fabric=sw?0x0067a8:0xc42437,cross=sw?0xffcd14:white
  b(f+1.07,r,h+6.84,2.1,1.32,.04,fabric)
  b(f+.76,r,h+6.84,.24,1.32,.054,cross)
  b(f+1.07,r,h+6.84,2.1,.24,.055,cross)
 }
 // Gilliniels 0.48: Vita solsegel och hängande ljusslingor över spelplatsen.
 for(const f of [-15.35,-8.05]){
  for(const r of [-14.14,-8.57])cyl(f,r,h+1.95,.045,3.9,white)
  for(let i=0;i<13;i++){
   const k=i/12
   s(f,-14.14+k*5.57,h+3.51-.55*sin(k*PI),.105,.14,.105,0xffd686)
  }
 }
 quad([[-15.35,-14.14,4.2],[-8.05,-14.14,3.69],[-15.35,-8.57,3.95],[-15.35,-8.57,3.95]],white)
 quad([[-15.35,-8.57,3.73],[-8.05,-14.14,3.48],[-8.05,-8.57,4.04],[-8.05,-8.57,4.04]],0xfaf2d9)
 for(let i=0;i<16;i++){
  let t=i/16
  b(-15.35+t*7.3+.228,-14.14,3.99-.63*sin((t+.03125)*PI),.47,.026,.026,dark,0,-.27*cos(t*PI))
  s(-15.35+t*7.3,-14.14,3.91-.63*sin(t*PI),.13,.16,.13,0xffda86)
 }
 // Gilliniels 0.48: Lämna passagen från trappan öppen framför instrumenten.
 stop(-14.55,-11.43,2.38,4.94,1.98)
 stop(-11.98,-11.55,1.08,.91,2.05)
 for(const f of [-15.35,-8.05])for(const r of [-14.14,-8.57])stop(f,r,.09,.09,4.1)
 for(let r of [-13.84,-9.17]){
  b(-12.73,r,h+.67,.69,1.34,.66,dark)
  for(let u of [.43,.97])cyl(-12.37,r,h+u,.21,.05,0x11151c,0,PI/2)
  stop(-12.73,r,.69,.66,1.68)
 }
 // Gilliniels 0.48: Gästbord med rutiga dukar och fria gångar.
 for(const f of [-8.65,-4.65,-.7,2.92]){
  const r=-12.37
  b(f,r,h+.4,.12,.8,.12,dark);b(f,r,h+.8,1.26,.09,1.26,white)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if((i+j)%2===0)b(f+i*.25,r+j*.25,h+.855,.25,.021,.25,0xad413a)
  for(const k of [-1,1]){
   b(f+k,r,h+.23,.46,.46,.52,0x41342d)
   b(f+k*1.22,r,h+.69,.075,.65,.52,0x41342d)
   cyl(f+k*.44,r,h+.98,.082,.23,0xe7a33f);cyl(f+k*.44,r,h+1.1,.085,.044,white)
  }
  stop(f,r,2.55,1.24,1.2)
  if(f===-.7||f===-4.65){
   cyl(f,r,h+1.34,.038,2.68,dark)
   CONE.push([...junCone(f,r,h+2.86,3.46,.63),0x837f78,-a])
   cyl(f,r,h+2.49,1.73,.14,0x746e68)
  }
 }
 function junCone(f,r,level,w,l){const [u,v]=P(f,r);return [u,y+level,v,w,l,w]}
 // Gilliniels 0.48: Liten tikibar mot östra kortsidan.
 const bar=site(...P(6.93,-12.1),a+PI/2,y+h,D)
 for(const k of [-1,1]){
  bar.cyl(k*1.45,.8,1.25,.085,2.5,wood)
  bar.cyl(k*1.45,-.79,1.25,.085,2.5,wood)
 }
 for(let j=-13;j<=13;j++)bar.cyl(j*.105,.76,.53,.056,1.06,j%2?0xa35e2c:0xc4813a)
 bar.b(0,.76,1.08,3.05,.14,.6,0x583327)
 // Gilliniels 0.50: Kvicksundsraketen på disken med lime och sugrör.
 bar.cyl(-.68,.78,1.29,.085,.28,0xff7846)
 bar.cyl(-.68,.78,1.415,.087,.055,0xffcb43)
 bar.cyl(-.62,.78,1.45,.058,.022,0xaed845,PI/2)
 bar.b(-.73,.78,1.49,.018,.22,.018,white,0,.23)
 bar.sign('KVICKSUNDSRAKETEN',0,.84,.69,1.84,.39,'#173b38','#ffdf77')
 bar.b(0,-.8,1.14,2.95,.09,.32,wood)
 for(let j=-5;j<=5;j++){
  bar.cyl(j*.22,-.8,1.33,.061,.29,[0x418573,0xc45d33,0x438ab1][(j+6)%3])
  bar.cyl(j*.22,-.8,1.52,.028,.12,0x276045)
 }
 for(let k=0;k<8;k++)bar.b(0,0,2.4+k*.084,3.6-k*.28,.115,2.53-k*.29,k%2?0xc78632:0xe4ac51)
 for(let j=-18;j<=18;j++)bar.b(j*.095,1.24,2.29,.073,.29+.1*cos(j*5),.09,0xeaba61)
 bar.sign('TIKI BAR',0,1.32,2.22,1.87,.42,0,'#66361b','#ffea95')
 stop(6.93,-12.1,2.17,3.04,3.3)
}

// Gilliniels 0.48: Figurerna delar instansgrupper. Uppdatera bara nära Papa Jun.
// Kevin 0.61: casinots rörliga och målade delar: vipporten, roulettehjulet, lyckohjulet, filtarna och skärmarna
function casinoBuild(T,scene,cube,cyl){
 const {x,z,a,y0,L,W,gw,FL}=casSite,IN=L/2-.15,IW=W/2-.15
 const put=(m,f,r,h,yaw=0)=>{const [u,v]=pt(x,z,a,f,r);m.position.set(u,y0+h,v);m.rotation.y=-(a+yaw);scene.add(m);return m}
 const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const lam=c=>new T.MeshLambertMaterial(typeof c==='number'?{color:c}:{map:c})
 const top=(tx,w,d,geo)=>{const m=new T.Mesh(geo||new T.PlaneGeometry(w,d),lam(tx));m.rotation.x=-PI/2;m.receiveShadow=true;const g=new T.Group();g.add(m);return g}
 const felt=(g,w,h)=>{g.fillStyle='#17643a';g.fillRect(0,0,w,h);g.strokeStyle='#e9d48a';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20)}
 const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
 // ---- roulettebordets filt (2.0 x 1.06 m): spelplanen med nummer, dussin och enkla chanser
 put(top(tex(1024,544,(g,w,h)=>{
  felt(g,w,h)
  const X0=470,CW=40,RH=96,Y0=60
  g.font='bold 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='#f4ecd0'
  g.fillStyle='#1d8a4a';g.fillRect(X0-50,Y0,48,RH*3);g.strokeRect(X0-50,Y0,48,RH*3);g.fillStyle='#fff';g.fillText('0',X0-26,Y0+RH*1.5)
  for(let c=0;c<12;c++)for(let row=0;row<3;row++){const n=c*3+3-row,px=X0+c*CW,py=Y0+row*RH
   g.strokeRect(px,py,CW,RH);g.fillStyle=RED.has(n)?'#c8202e':'#14171a';g.beginPath();g.ellipse(px+CW/2,py+RH/2,17,26,0,0,7);g.fill();g.fillStyle='#fff';g.font='bold 20px sans-serif';g.fillText(n,px+CW/2,py+RH/2)}
  g.font='bold 22px sans-serif';g.fillStyle='#f4ecd0'
  for(let k=0;k<3;k++){g.strokeRect(X0+k*4*CW,Y0+RH*3,CW*4,56);g.fillText(['1–12','13–24','25–36'][k],X0+k*4*CW+CW*2,Y0+RH*3+28)}
  for(let k=0;k<6;k++){g.strokeRect(X0+k*2*CW,Y0+RH*3+56,CW*2,56);g.fillText(['1–18','JÄMN','RÖD','SVART','UDDA','19–36'][k],X0+k*2*CW+CW,Y0+RH*3+84)}
  g.fillStyle='#d8b25a';g.font='bold 34px serif';g.fillText('KVICKSUND',240,470)
 }),1.9,.96),-.5,.5,FL+.812)
 // ---- roulettehjulet: skål i trä och en snurrande skiva med 37 fack
 const order=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
 const bowl=new T.Mesh(cyl,lam(0x3b2418));bowl.scale.set(.66,.12,.66);put(bowl,-1.12,.5,FL+.86)
 const disc=new T.Mesh(new T.CircleGeometry(.29,37),lam(tex(512,512,(g,w)=>{
  const c=w/2;for(let i=0;i<37;i++){const t0=i/37*2*PI-PI/2,t1=(i+1)/37*2*PI-PI/2,n=order[i]
   g.fillStyle=n===0?'#1d8a4a':RED.has(n)?'#c8202e':'#14171a';g.beginPath();g.moveTo(c,c);g.arc(c,c,c,t0,t1);g.fill()
   g.save();g.translate(c,c);g.rotate((t0+t1)/2+PI/2);g.fillStyle='#fff';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText(n,0,-c+30);g.restore()}
  g.fillStyle='#8a6a3a';g.beginPath();g.arc(c,c,c*.45,0,7);g.fill();g.fillStyle='#d8b25a';g.beginPath();g.arc(c,c,c*.12,0,7);g.fill()
 })));disc.rotation.x=-PI/2
 const spin=new T.Group();spin.add(disc);put(spin,-1.12,.5,FL+.925)
 // ---- blackjackbordet: halvrunt, dealern står vid den raka sidan mot väggen
 const half=(r,h,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,32,1,false,PI/2,PI),lam(c));m.castShadow=true;return m}
 put(half(.85,.74,0x3b2418),1.0,3.25,FL+.37);put(half(1.0,.06,0x3b2418),1.0,3.25,FL+.77)
 put(top(tex(1024,512,(g,w,h)=>{
  g.fillStyle='#17643a';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle'
  g.strokeStyle='#e9d48a';g.lineWidth=5;g.beginPath();g.arc(w/2,h,h*.62,PI,2*PI);g.stroke()
  g.fillStyle='#e9d48a';g.font='bold 38px serif';g.fillText('BLACKJACK BETALAR 3 TILL 2',w/2,h*.56)
  g.font='24px sans-serif';g.fillText('Dealern måste stå på 17 och ta kort på 16',w/2,h*.68)
  for(let k=0;k<5;k++){const t=PI+PI*(k+.5)/5,px=w/2+Math.cos(t)*h*.86,py=h+Math.sin(t)*h*.86;g.beginPath();g.arc(px,py,34,0,7);g.stroke()}
 }),0,0,new T.CircleGeometry(.96,40,0,PI)),1.0,3.25,FL+.805)
 // ---- baccaratbordets filt
 put(top(tex(768,700,(g,w,h)=>{
  felt(g,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e9d48a';g.font='bold 64px serif';g.fillText('BACCARAT',w/2,110)
  g.lineWidth=4;g.strokeStyle='#e9d48a'
  for(const [t,y,c] of [['OAVGJORT · 8 TILL 1',300,'#e9d48a'],['BANK · 19 TILL 20',430,'#ff8a7a'],['SPELARE · 1 TILL 1',560,'#9fd3ff']]){g.strokeRect(90,y-50,w-180,100);g.fillStyle=c;g.font='bold 40px sans-serif';g.fillText(t,w/2,y)}
 }),1.35,1.22),-2.2,2.6,FL+.812)
 // ---- lyckohjulet på bakväggen: 54 fält, pekaren upptill
 const WH=globalThis.KVWHEEL||[]
 const wheel=new T.Mesh(new T.CircleGeometry(.62,54),lam(tex(1024,1024,(g,w)=>{
  const c=w/2,n=WH.length||54
  for(let i=0;i<n;i++){const s=WH[i]||{c:'#888',t:''},t0=i/n*2*PI-PI/2,t1=(i+1)/n*2*PI-PI/2
   g.fillStyle=s.c;g.beginPath();g.moveTo(c,c);g.arc(c,c,c-14,t0,t1);g.fill();g.strokeStyle='#f4e3b0';g.lineWidth=2;g.stroke()
   g.save();g.translate(c,c);g.rotate((t0+t1)/2+PI/2);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText(s.t,0,-c+70);g.restore()}
  g.lineWidth=14;g.strokeStyle='#c9a24a';g.beginPath();g.arc(c,c,c-8,0,7);g.stroke()
  g.fillStyle='#2a1a10';g.beginPath();g.arc(c,c,c*.2,0,7);g.fill();g.fillStyle='#c9a24a';g.font='bold 40px serif';g.textAlign='center';g.textBaseline='middle';g.fillText('KVICK',c,c)
 })))
 const hold=new T.Group(),face=new T.Group();face.rotation.y=PI/2;face.scale.x=-1;face.add(wheel);hold.add(face);put(hold,-IN+.06,-.3,FL+1.62)   // Kevin 0.61: rummet är spegelvänt, så texten blir rättvänd
 const rim=new T.Mesh(cyl,lam(0x3b2418));rim.scale.set(1.36,.05,1.36);rim.rotation.z=PI/2;const rg=new T.Group();rg.add(rim);put(rg,-IN+.025,-.3,FL+1.62)
 const pin=new T.Mesh(cube,lam(0xc9a24a));pin.scale.set(.05,.12,.12);pin.rotation.x=PI/4;const pg=new T.Group();pg.add(pin);put(pg,-IN+.1,-.3,FL+2.27)
 // ---- skärmarna på banditerna och videopokern
 const screen=(f,draw)=>{const m=new T.Mesh(new T.PlaneGeometry(.56,.44),new T.MeshBasicMaterial({map:tex(512,400,draw)}));put(m,f,-IW+.48,FL+1.45);return m}
 const reels=(g,w,h)=>{g.fillStyle='#fff8e8';g.fillRect(0,0,w,h);g.fillStyle='#8c1222';g.fillRect(0,0,w,70);g.fillStyle='#ffd54a';g.font='bold 44px serif';g.textAlign='center';g.fillText('BANDITEN',w/2,52)
  g.font='96px serif';g.textBaseline='middle';['🍒','7️⃣','🔔'].forEach((s,i)=>{g.strokeStyle='#333';g.lineWidth=3;g.strokeRect(20+i*162,100,148,260);g.fillStyle='#000';g.fillText(s,94+i*162,230)})}
 screen(-2.3,reels);screen(-1.4,reels)
 screen(-.5,(g,w,h)=>{g.fillStyle='#0b2a9c';g.fillRect(0,0,w,h);g.fillStyle='#ffe066';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('JACKS OR BETTER',w/2,56);
  ['A♠','K♥','Q♦','J♣','10♠'].forEach((s,i)=>{g.fillStyle='#fff';g.fillRect(16+i*98,110,88,130);g.fillStyle=/[♥♦]/.test(s)?'#c8202e':'#111';g.font='bold 34px sans-serif';g.fillText(s,60+i*98,190)})
  g.fillStyle='#fff';g.font='26px sans-serif';g.fillText('ROYAL FLUSH 250 · FYRTAL 25',w/2,320)})
 // ---- vipporten: ser ut som förut när den är stängd, fäller ut och upp när man öppnar
 const D0=CAS.door,pivot=new T.Group(),door=new T.Group()
 const panel=new T.Mesh(cube,lam(0xebe9dc));panel.scale.set(.14,2.52,gw);panel.position.y=-1.26;panel.castShadow=true;door.add(panel)
 for(let j=1;j<=5;j++){const m=new T.Mesh(cube,lam(0x53606b));m.scale.set(.02,.031,gw);m.position.set(.076,j*.45-2.52,0);door.add(m)}
 pivot.add(door);put(pivot,D0.f,0,2.52)
 D0.mesh=door;CAS.spin=spin;CAS.wheel=wheel
 {const [f,r,v]=casSite.bj,[u,w]=pt(x,z,a,f,r);globalThis.KVBJ?.bygg(T,scene,{x:u,y:y0+FL,z:w,a:a+v})}   // Filip 0.158
}
function junBand(T,scene,cube,ball,cyl){
 const haze=ball.clone(),lenses=cube.clone()
 const {x,z,a,y}=junSite,root=new T.Group(),pieces=new Map(),beats=[]
 root.position.set(x,y,z);root.rotation.y=-a
 const pivot=(p,u,v,w,angle=0)=>{
  const o=new T.Group();o.position.set(u,v,w);o.rotation.y=angle;p.add(o);return o
 }
 // Oskar 0.279: i Grafik Hög får var och en en mannekäng som följer lederna, och bitarna med agare ritas inte
 const manner=[],rigRot=new T.Group();rigRot.position.copy(root.position);rigRot.rotation.copy(root.rotation);scene.add(rigRot);let agare=null
 function manne(p,h,sitting,shirt,skin,hair){
  Object.assign(p,{r:null,h,sitting,klader:null,val:{shirt,skin,hair}});manner.push(p);return p}
 const upp=new T.Vector3()
 function manneFolj(near){for(const p of manner){const {h,base,body,head,arms,val}=p,r=p.r??=globalThis.KVrigg?.(rigRot);if(!r)return
  if(!p.klader){if(!globalThis.KVmanna)return;p.klader=1;const n=manner.indexOf(p),hex=c=>'#'+new T.Color(c).getHexString();globalThis.KVmanna(r,{st:[hex(val.shirt),'#243b52','#171822',null,'',[0,1,11,7][n%4]+'.0'+(p.glas?'.1':''),'180.78.1.'+(val.skin===0xc38960?2:0)+'.'+(n%3?0:1)],har:val.hair,full:true})}
  r.g.visible=near&&base.scale.x>.5;p.pa=r.g.visible&&!!globalThis.KVMANNE?.har(r.g);if(!r.g.visible)continue
  r.g.rotation.set(body.rotation.x,base.rotation.y,body.rotation.z);upp.set(0,-.874,0).applyEuler(r.g.rotation);r.g.position.set(base.position.x+upp.x,h+upp.y,base.position.z+upp.z)
  for(const [hip,knee] of r.legs){hip.rotation.set((sitting(p)?-1.5:0)-body.rotation.x,0,-body.rotation.z);knee.rotation.x=sitting(p)?1.5:0}
  r.head.rotation.copy(head.rotation);arms.forEach((a,i)=>{r.arms[i][0].rotation.copy(a.rotation);r.arms[i][2].rotation.copy(a.userData.elbow.rotation)})}}
 const sitting=p=>p.sitting
 function piece(p,u,v,w,W,L,B,color,geo=cube,tilt=0){
  const o=pivot(p,u,v,w);o.rotation.z=tilt;o.scale.set(W,L,B);o.userData.mk=agare
  if(!pieces.has(geo))pieces.set(geo,[])
  pieces.get(geo).push([o,color]);return o
 }
 const black=0x171822,denim=0x243b52,ivory=0xfff4da,brass=0xe6ae46
 function person(f,r,dir,shirt,skin,hair,sitting=false){
  const base=pivot(root,f,0,r,dir),body=pivot(base,0,sitting?.52:.89,0)
  const head=pivot(body,0,.63,0),arms=[],jag={base,body,head,arms};agare=jag
  piece(body,0,.24,0,.44,.57,.29,shirt)
  piece(head,0,.078,0,.32,.36,.33,skin)
  piece(head,0,.235,-.024,.36,.135,.36,hair)
  piece(head,0,.115,-.15,.33,.23,.09,hair)
  for(const k of [-1,1]){
   piece(head,k*.074,.094,.17,.032,.036,.018,black)
   const arm=pivot(body,.278*k,.45,0)
   arms.push(arm)
   piece(arm,0,-.12,0,.144,.27,.15,shirt)
   const elbow=pivot(arm,0,-.26,0);arm.userData.elbow=elbow
   piece(elbow,0,-.13,0,.12,.32,.13,skin)
   piece(elbow,0,-.28,.02,.14,.14,.15,skin,ball)
   if(sitting)piece(base,k*.11,.52,.15,.18,.17,.42,denim)
   const knee=sitting?.32:0
   piece(base,k*.11,sitting?.29:.46,knee,.18,sitting?.45:.87,.2,denim)
   piece(base,k*.11,.071,knee+.061,.19,.14,.31,black)
  }
  agare=null;return manne(jag,sitting?.52:.89,sitting,shirt,skin,hair)
 }
 const host=person(6.99,-12.1,-PI/2,0x098e8a,0xc38960,0x31221c)
 agare=host;for(let i=0;i<5;i++)piece(host.body,(i%2?1:-1)*.12,.08+i*.087,.15,.065,.054,.014,ivory)
 agare=null;const shaker=piece(host.arms[1],0,-.55,.03,.107,.32,.107,0xb6ccd4,cyl)
 shaker.rotation.x=1.12
 const guest=person(.3,-12.37,-PI/2,0xd8603c,0xe6a375,0x907663,true)
 // Gilliniels 0.50: Genomskinliga glas med svart brygga, bågar och skalmar.
 agare=guest;guest.glas=1;piece(guest.head,0,.112,.204,.049,.015,.015,black)
 for(const k of [-1,1]){
  const u=k*.087
  piece(guest.head,u,.095,.196,.134,.09,.009,0xc3eeff,lenses)
  for(const side of [-1,1]){
   piece(guest.head,u,.095+side*.05,.2,.153,.015,.015,black)
   piece(guest.head,u+side*.07,.095,.2,.014,.1,.015,black)
  }
  piece(guest.head,k*.165,.124,.076,.014,.018,.261,black)
 }
 agare=null;guest.arms[0].rotation.x=-1.24;guest.arms[1].rotation.x=-.83
 // William 1.06: fyllot har en Kvicksundsraket i handen och en framför sig, smuttar ibland och har gröna bubblor runt sig
 const sipEl=guest.arms[1].userData.elbow
 piece(sipEl,0,-.36,.06,.1,.2,.1,0xff7a2a,cyl);piece(sipEl,0,-.25,.06,.105,.02,.105,0xfff4da,cyl)
 piece(guest.base,-.2,.78,.55,.1,.22,.1,0xff7a2a,cyl);piece(guest.base,-.2,.9,.55,.105,.02,.105,0xfff4da,cyl);piece(guest.base,-.15,.92,.55,.012,.22,.012,0x2fb36b,cube,.3)
 beats.push(t=>{const sip=max(0,sin(t*.55))**10;guest.arms[1].rotation.x=-.83-1.15*sip;sipEl.rotation.x=-1.5*sip})
 beats.push(()=>guest.base.scale.setScalar(globalThis.KVTOMMEN?.001:1))   // Andersson 1.39: Tommen åker taxi (jobb.js)
 globalThis.KVdrunkGuy={head:guest.head,g:guest.base,prat:2.05}
 beats.push(t=>{
  host.arms[1].rotation.x=-1.42+.41*sin(7*t);host.arms[0].rotation.x=-.95
  host.head.rotation.y=.31*sin(1.7*t)
  guest.body.rotation.z=.08+.27*sin(1.87*t);guest.body.rotation.x=.16+.14*sin(1.14*t)
  guest.head.rotation.y=-.49;guest.head.rotation.x=.12+.36*sin(2.1*t);guest.head.rotation.z=.16*sin(1.4*t)
 })
 // Gilliniels 0.48: Några bordsgäster vänder sig mot musiken.
 for(const [f,dir,shirt,hair] of [[-7.65,-1,0x557ca1,0x402c20],[-3.65,-1,0xe4b35a,0xbfb8aa],[-5.65,1,0x89b69c,0x744838],[3.92,-1,0x994668,0xd4a067]]){
  const guest=person(f,-12.37,dir*PI/2,shirt,0xe1ac83,hair,true)
  guest.arms[0].rotation.x=-1.24;guest.arms[1].rotation.x=-1.3
  // Gilliniels 0.50: Två gäster tar ett bloss. Röken stiger i världsplanet.
  if(f===-7.65||f===3.92){
   const arm=guest.arms[0],elbow=arm.userData.elbow,tip=pivot(elbow,0,-.32,.045)
   piece(tip,0,-.066,0,.024,.15,.024,ivory)
   piece(tip,0,-.15,0,.026,.024,.026,0xff682a)
   const puffs=Array.from({length:6},()=>piece(root,0,0,0,.01,.01,.01,0xe1e5e7,haze))
   const pos=new T.Vector3()
   beats.push(t=>{
    const draw=max(0,sin(t*1.08+f))**3
    arm.rotation.x=-.83-.38*draw;arm.rotation.z=.45*draw
    elbow.rotation.x=-.58-1.11*draw;elbow.rotation.z=.19*draw
    tip.rotation.x=1.28*draw
    tip.updateWorldMatrix(true,false)
    pos.set(0,-.16,0).applyMatrix4(tip.matrixWorld);root.worldToLocal(pos)
    puffs.forEach((p,i)=>{
     const age=(t*.61+i/6+10+f)%1
     p.position.copy(pos);p.position.y+=age*.82;p.position.x+=age*(.13+.055*sin(i+t*2));p.position.z+=.08*sin(i+t)*age
     p.scale.setScalar(.032+.102*sin(age*PI))
    })
   })
  }
  beats.push(t=>{guest.head.rotation.y=.27*sin(t+f);guest.head.rotation.x=.09*sin(3.3*t+f)})
 }
 // Gilliniels 0.48: Bandet spelar under solseglen med publiken mot öster.
 const keys=person(-14.18,-13.19,PI/2,ivory,0xd5a47b,0x3c2b21)
 piece(keys.base,0,.99,.54,1.52,.15,.41,black)
 for(let i=-12;i<=12;i++)piece(keys.base,i*.054,1.075,.46,.05,.024,.185,ivory)
 for(let k of [-1,1])piece(keys.base,0,.49,.5,.055,1.32,.08,black,cube,.76*k)
 const drummer=person(-15.3,-11.27,PI/2,0xe2dacb,0xd89769,0xb7763b,true)
 piece(drummer.base,0,.23,0,.4,.46,.4,black,cyl)
 const bass=piece(drummer.base,0,.39,.87,.79,.64,.79,0x852f1c,cyl)
 bass.rotation.x=PI/2
 piece(drummer.base,0,.39,1.2,.72,.035,.72,ivory,cyl).rotation.x=PI/2
 for(let k of [-1,1]){
  piece(drummer.base,.42*k,.76,.62,.44,.31,.44,0xa44927,cyl)
  piece(drummer.base,.42*k,.93,.62,.46,.043,.46,ivory,cyl)
  piece(drummer.base,.73*k,.67,.53,.032,1.34,.032,black)
  piece(drummer.base,.73*k,1.34,.53,.58,.04,.58,brass,cyl)
  piece(drummer.arms[k===1?1:0],0,-.73,0,.026,.55,.026,0xd1a370)
 }
 beats.push(t=>{for(let k=0;k<2;k++){
  drummer.arms[k].rotation.x=-1.45+.32*sin(13*t+k*PI)
  keys.arms[k].rotation.x=-.95+.07*sin(10*t+k*PI)
 }})
 for(let i=0;i<2;i++){
  const g=person(i?-13.86:-12.23,i?-9.62:-11.56,PI/2+i*.45,i?0xbfdecc:ivory,0xdfa882,i?0xdbb676:0x694021)
  const guitar=pivot(g.body,0,.097,.285);guitar.rotation.z=.28
  piece(guitar,-.14,0,0,.53,.45,.15,i?0xab5226:0x328fb6,ball)
  piece(guitar,.42,.02,0,.86,.077,.055,0x5a3624)
  piece(guitar,.88,.02,0,.18,.103,.08,0xcb9650)
  piece(guitar,-.09,.02,.076,.18,.19,.023,ivory,ball)
  g.arms[1].rotation.x=-1.21;g.arms[1].rotation.z=.34
  beats.push(t=>{g.body.rotation.z=.076*sin(3.3*t+i);g.head.rotation.x=.15*sin(6.6*t+i);g.arms[0].rotation.x=-.85+.24*sin(13.2*t)})
  if(!i){
   piece(g.base,0,.79,.6,.026,1.58,.026,black)
   piece(g.base,0,1.56,.43,.075,.075,.41,black)
  }
 }
 // Kevin 1.40: en tv på golvet bredvid högtalaren. Tv:n visar vilken låt som spelas och hur långt den har kommit.
 const tv=(()=>{
  const s=pivot(root,-11.9,0,-15.15,PI/2-.12);for(const k of [-1,1])piece(s,k*.5,.05,.02,.1,.1,.5,black)
  piece(s,0,.56,0,1.6,.94,.08,black);piece(s,0,.56,-.07,.9,.5,.08,0x23262d)
  const cv=document.createElement('canvas');cv.width=768;cv.height=432;const g=cv.getContext('2d'),tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
  const m=new T.Mesh(new T.PlaneGeometry(1.52,.855),new T.MeshBasicMaterial({map:tx}));m.matrixAutoUpdate=false;m.visible=false;scene.add(m)   // root ligger inte i världen, så läget kopieras
  const plats=pivot(s,0,.56,.047)
  let nasta=0;return tid=>{
   if(!(m.visible=tid!=null))return
   m.matrix.copy(plats.matrixWorld);m.matrixWorldNeedsUpdate=true
   if(tid<nasta)return;nasta=tid+.25
   const c=currentSong((globalThis.KVM?.now?.()??Date.now())+(globalThis.KVbandHopp||0)),q=c.song,paus=c.at>=q.len,visa=paus?c.next:q,mm=v=>floor(v/60)+':'+String(floor(v%60)).padStart(2,'0')
   const gr=g.createLinearGradient(0,0,768,432);gr.addColorStop(0,'#1c2c63');gr.addColorStop(1,'#0c1024');g.fillStyle=gr;g.fillRect(0,0,768,432)
   g.textAlign='left';g.textBaseline='middle';g.fillStyle='#ffcf5a';g.font='bold 34px sans-serif';g.fillText(paus?'STRAX SPELAS':'NU SPELAS',44,58);g.textAlign='right';g.fillStyle='#8fa3d8';g.font='bold 28px sans-serif';g.fillText('PAPA JUN LIVE',724,58)
   g.textAlign='left';g.fillStyle='#fff';g.font='bold 74px sans-serif'
   const rader=[];let rad='';for(const o of visa.name.split(' ')){if(rad&&g.measureText(rad+' '+o).width>680){rader.push(rad);rad=o}else rad=rad?rad+' '+o:o}rader.push(rad)
   rader.slice(0,2).forEach((t,i)=>g.fillText(t,44,(rader.length>1?142:178)+i*80,680))
   if(visa.by){g.fillStyle='#b9c6ee';g.font='36px sans-serif';g.fillText(visa.by,44,rader.length>1?290:248,680)}
   if(!paus){for(let i=0;i<16;i++){const b=14+34*abs(sin(tid*(3+i%5)+i*1.7));g.fillStyle=i%3?'#4f7bff':'#ffcf5a';g.fillRect(470+i*16,322-b,10,b)}
    g.fillStyle='#33406f';g.fillRect(44,340,680,14);g.fillStyle='#ffcf5a';g.fillRect(44,340,680*min(1,c.at/q.len),14);g.fillStyle='#dfe6ff';g.font='28px sans-serif';g.fillText(mm(c.at)+' / '+mm(q.len),44,388)}
   g.textAlign='right';g.fillStyle='#8fa3d8';g.font='26px sans-serif';if(!paus)g.fillText('Sen: '+c.next.name,724,388,470);tx.needsUpdate=true}
 })()
 const batches=[],INGEN=new T.Matrix4().makeScale(0,0,0)
 for(const [geo,list] of pieces){
  const alpha=geo===haze?.24:geo===lenses?.13:1
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true,opacity:alpha,transparent:alpha<1,depthWrite:alpha===1}),list.length)
  list.forEach(([,color],i)=>mesh.setColorAt(i,new T.Color(color)))
  mesh.castShadow=alpha===1;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);batches.push([mesh,list])
 }
 let t=0
 // William 1.06: var bandet står (ljudet i game.js) och var fyllot sitter
 root.updateMatrixWorld(true)
 {const v=new T.Vector3(-14.5,0,-12);v.applyMatrix4(root.matrixWorld);globalThis.KVstage=[v.x,v.z]}
 {const v=new T.Vector3(.3,0,-12.37);v.applyMatrix4(root.matrixWorld);globalThis.KVdrunkAt=[v.x,v.z]}
 return (P,dt)=>{
  const near=hypot(P.x-x,P.z-z)<105
  for(const [mesh] of batches)mesh.visible=near
  if(!near)manneFolj(false)
  if(!near){tv(null);return}
  t+=min(dt,.1);for(const move of beats)move(t)
  tv(t);manneFolj(true)
  root.updateMatrixWorld(true)
  for(const [mesh,list] of batches){
   list.forEach(([o],i)=>mesh.setMatrixAt(i,o.userData.mk?.pa?INGEN:o.matrixWorld))
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
