// Oskar 0.181: sålda hus i Kvicksund som man kan gå in i. Adresserna kommer från Hemnets och Boolis slutpriser 2026,
// läget från Google Maps. Formen, höjden och färgerna är husets egna ur kartan (D.ny). Rumsindelningen och möblerna är påhittade.
// Nytt hus: en rad i HEM. x, z = adressens punkt på kartan, rum = antal rum enligt annonsen.
import {heightAt} from './terrain.js'
const {cos,sin,abs,max,min,hypot,PI,round,ceil}=Math

const HEM=[
 {namn:'Nyckelövägen 32',x:-1690,z:-2514,rum:5},
 {namn:'Nyckelövägen 78',x:-1168,z:-1810,rum:2},
 {namn:'Nyckelövägen 13',x:-1755,z:-2698,rum:4},
 {namn:'Rasholmsvägen 21',x:174,z:-1258,rum:4,vagg:0xb33e2b,tak:0x383846},
 {namn:'Rasholmsvägen 57',x:844,z:-1861,rum:5,vagg:0xf3ebd8,tak:0x924337},
]
const VAGG=0xeee9df,GOLV=0xb58d5e,TAK_IN=0xf4f2ec,STEN=0x77797a,VIT=0xf5f5f0,SVART=0x202226,EK=0x9b7048,TYG=0x4b6070,BADD=0xd9dde4,DORR=0x5a3a2a,SKARM=0x14161a

// punkt i världen -> ligger den inne i delen [x,z,w,d,a]?
const iDel=(X,Z,[x,z,w,d,a],m=0)=>{const u=X-x,v=Z-z;return abs(u*cos(a)+v*sin(a))<w/2-m&&abs(v*cos(a)-u*sin(a))<d/2-m}

export function hemhus(D,K){
 for(const h of HEM){
  // det största kartlagda bostadshuset nära adressen
  let i=-1,best=14
  D.houses.forEach((o,j)=>{if(D.ny?.[j]?.kind||o.gone||o.open||o[5]===1||o[5]>=10||o[2]*o[3]<50)return;const d=hypot(o[0]-h.x,o[1]-h.z);if(d<best){best=d;i=j}})
  if(i<0){console.warn('hemhus: hittar inget hus vid '+h.namn);continue}
  const o=D.houses[i];o.gone=o.hem=true   // world.js ritar inte det gamla massiva huset
  // hus utan detaljer i kartan: formen ur kartan, färgerna ur listan ovan
  const n=D.ny?.[i]||{parts:[o.slice(0,5)],height:3.2,entry:[0,1],wall:h.vagg,roof:h.tak}
  bygg(D,K,h,n)
 }
}

function bygg(D,K,h,n){
 const parts=n.parts
 let lo=Infinity,hi=-Infinity
 for(const [x,z,w,d,a] of parts){const [l,u]=K.span(D,x,z,a,w,d);lo=min(lo,l);hi=max(hi,u)}
 const y0=hi+.08,H=max(3,n.height),CH=min(2.7,H-.2),T=.18
 D.trees=D.trees.filter(([x,z])=>!parts.some(p=>iDel(x,z,p,-2.5)))

 // entrén: en långsida på huvuddelen, helst den som kartan säger
 const [,,mw,md,ma]=parts[0],[mx,mz]=parts[0]
 const fri=side=>{const [u,v]=K.pt(mx,mz,ma,0,(side===1?1:-1)*(md/2+.8));return !parts.some((p,j)=>j&&iDel(u,v,p,-.3))}
 let sida=n.entry[1]===3?3:1;if(!fri(sida))sida=4-sida
 const k=sida===1?1:-1   // entrésidan i r-led

 parts.forEach(([x,z,w,d,a],pi)=>{
  const S=K.site(x,z,a,y0,D),{b,wall,pad,room,light,solid,door,roof,win,sign,quad,glow}=S,hw=w/2,hd=d/2
  const HH=H-(pi?.2:0)
  // grund, golv, innertak
  b(0,0,(lo-y0)/2-.04,w+.04,y0-lo,d+.04,STEN);b(0,0,-.02,w-.1,.06,d-.1,GOLV);pad(0,0,w,d,0);room(0,0,w-.2,d-.2)
  glow(0,0,CH,w-.2,.05,d-.2,TAK_IN)
  // mellanväggar bara i huvuddelen: sovrum i ena änden, vardagsrum i mitten, kök i andra
  const F1=-w*.18,F2=w*.2,mellan=pi?[]:[F1,F2]
  const delat=!pi&&h.rum>=4&&d>6
  // ytterväggar: varje sida delas upp så att inget ritas inne i en annan del av huset
  for(const [langs,fast,ut] of [[true,hd,1],[true,-hd,-1],[false,hw,1],[false,-hw,-1]]){
   const L=langs?w:d,bitar=[];let fran=null
   const N=ceil(L/.1)
   for(let j=0;j<=N;j++){const t=-L/2+L*j/N,[u,v]=S.P(...(langs?[t,fast-ut*.05]:[fast-ut*.05,t])),ute=!parts.some((p,q)=>q!==pi&&iDel(u,v,p))
    if(ute&&fran===null)fran=t;if((!ute||j===N)&&fran!==null){const till=ute?t:t-L/N;if(till-fran>.3)bitar.push([fran,till]);fran=null}}
   const entre=!pi&&langs&&ut===k
   for(const [s0,s1] of bitar){
    const hal=[],upptaget=[]
    if(entre&&s0<-.6&&s1>.6){hal.push([-.55,.55,0,2.15]);upptaget.push(0)}
    const antal=max(0,round((s1-s0)/2.8))
    for(let j=0;j<antal;j++){const m=s0+(s1-s0)*(j+.5)/antal
     if(m-.7<s0+.15||m+.7>s1-.15||upptaget.some(t=>abs(m-t)<1.4)||(langs?mellan.some(f=>abs(m-f)<.75):delat&&abs(fast+hw)<.1&&abs(m)<.75)||!pi&&langs&&ut!==k&&m>F2)continue   // inga fönster bakom köksskåpen
     hal.push([m-.6,m+.6,.85,2.1])
     if(H>4.3)win(!langs,fast+ut*T/2,m,3,min(HH-.35,4.3),1.1,ut)}
    langs?wall(s0,fast,s1,fast,HH,n.wall,hal,VAGG,ut,T):wall(fast,s0,fast,s1,HH,n.wall,hal,VAGG,ut,T)
   }
  }
  // taket, med åsen längs den längsta sidan
  const vrid=w>=d?0:PI/2,L=max(w,d),W=min(w,d)
  roof(0,0,HH,L+.6,W+.7,min(3,W*.27),0,0,n.roof,n.wall,vrid)
  if(pi){light(0,0,CH-.3,0xffe2b8,.6);return}

  // ---- entrén: dörr, ramp ner till marken och adresskylt
  door(-.53,k*hd,true,1.06,2.12,DORR,-k)
  {const gh0=S.ground(0,k*(hd+1.4)),R=max(1,min(4,-gh0*2.6)),gh=S.ground(0,k*(hd+R))+.02
   pad(0,k*(hd+R/2),R,1.5,0,gh,k*PI/2)
   quad([[-.75,k*hd,.004],[.75,k*hd,.004],[.75,k*(hd+R),gh],[-.75,k*(hd+R),gh]],0x8c7356)
   quad([[-.75,k*hd,.004],[-.75,k*(hd+R),gh],[-.75,k*(hd+R),gh-.35],[-.75,k*hd,-.35]],0x6e5a43)
   quad([[.75,k*hd,.004],[.75,k*(hd+R),gh],[.75,k*(hd+R),gh-.35],[.75,k*hd,-.35]],0x6e5a43)}
  sign(h.namn,0,k*(hd+.13),2.42,1.3,.24,k>0?0:2,'#ffffff','#1b1d21')

  // ---- mellanväggarna, med öppningar
  const vagg=(f,hal)=>wall(f,-hd+T/2,f,hd-T/2,CH,VAGG,hal,null,1,.1)
  vagg(F2,[[-.6,.6,0,2.15,'open']])
  if(delat){vagg(F1,[[-hd/2-.5,-hd/2+.5,0,2.15,'open'],[hd/2-.5,hd/2+.5,0,2.15,'open']]);wall(-hw+T/2,0,F1,0,CH,VAGG,[],null,1,.1)}
  else vagg(F1,[[-.6,.6,0,2.15,'open']])

  // ---- möblerna
  const mob=(f,r,w2,d2,hh,c,stopp=true)=>{b(f,r,hh/2,w2,hh,d2,c);if(stopp)solid(f,r,w2,d2)}
  const sang=(f,r,br)=>{mob(f,r,2,br,.42,EK);b(f+.05,r,.5,1.85,.18,br-.1,BADD);b(f-.75,r,.64,.36,.12,br-.3,VIT);b(f-1.02,r,.6,.08,1.1,br,EK);b(f+.35,r,.61,1.2,.06,br-.06,TYG)}
  // sovrummen längst bort i -f
  if(delat){for(const s of [-1,1]){sang(-hw+1.22,s*(hd/2),min(1.5,hd-1.1));mob(F1-.35,s*(hd-.45),.5,.6,2,VIT)}}
  else{sang(-hw+1.22,-k*max(0,hd-1.5),1.6);mob(F1-.35,k*(hd-.75),.55,1.2,2,VIT)}
  // vardagsrummet: soffan mot väggen mitt emot dörren, tv:n vid väggen mot köket
  const vf=(F1+F2)/2,vb=F2-F1
  {const sw=min(2.3,vb-.7),r=-k*(hd-.65)
   mob(vf,r,sw,.85,.42,TYG);b(vf,r-k*.33,.66,sw,.5,.18,TYG);for(const s of [-1,1])b(vf+s*(sw/2-.09),r,.5,.18,.3,.85,TYG)
   b(vf,r+k*1.1,.01,min(2.4,vb-.5),.02,1.7,0x8f3b32);mob(vf,r+k*1.1,1,.6,.42,EK)
   mob(F2-.3,k*(hd-1.6),.45,1.5,.5,EK);b(F2-.2,k*(hd-1.6),1.05,.07,.7,1.25,SKARM)}
  // köket längst bort i +f
  const kf=(F2+hw)/2,kb=hw-F2
  {const r=-k*(hd-.45),len=max(1,kb-1.3)
   mob(F2+.3+len/2,r,len,.62,.9,VIT);b(F2+.3+len/2,r,.92,len+.04,.05,.66,SVART);b(F2+.3+len/2,r-k*.14,1.75,len,.7,.36,VIT)
   b(F2+.3+len*.7,r,.95,.55,.02,.5,0x55585e);b(F2+.3+len*.25,r,.94,.45,.02,.36,0xb8bec4)
   mob(hw-.5,r,.65,.65,1.85,0xd8dbde)
   const tr=k*max(0,hd-1.9)
   b(kf,tr,.74,1.3,.05,.85,EK);for(const u of [-.55,.55])for(const v of [-.33,.33])b(kf+u,tr+v,.36,.07,.72,.07,EK);solid(kf,tr,1.3,.85)
   for(const u of [-.35,.35])for(const s of [-1,1]){b(kf+u,tr+s*.65,.45,.42,.06,.42,SVART);b(kf+u,tr+s*.84,.72,.42,.5,.05,SVART);b(kf+u,tr+s*.65,.22,.06,.44,.06,SVART)}}
  for(const f of [-hw*.6,vf,kf]){b(f,0,CH-.07,.4,.06,.4,0xfff0c8);light(f,0,CH-.35,0xffe2b8,.8)}
 })
}
