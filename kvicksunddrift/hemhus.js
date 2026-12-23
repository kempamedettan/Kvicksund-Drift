// Oskar 0.181: sålda hus i Kvicksund som man kan gå in i. Adresserna kommer från Hemnets och Boolis slutpriser 2026,
// läget från Google Maps. Formen, höjden och färgerna är husets egna ur kartan (D.ny). Rumsindelningen och möblerna är påhittade.
// Nytt hus: en rad i HEM. x, z = adressens punkt på kartan, rum = antal rum enligt annonsen.
import {heightAt} from './terrain.js'
const {cos,sin,abs,max,min,hypot,PI,round,ceil}=Math

// yta (m²) ger priset. mark = platsen huset räknas från i hus.js, om den inte är x, z. Raden räcker för att huset ska gå att köpa på auktion,
// få lås, ägarnamn på kartan, startplats och bilruta. Ändra inte platsen på ett hus som är publicerat (se FLYTTADE i hus.js).
// garage:true = kartan har märkt huset som garage, ta det ändå.
// En egen byggfunktion (eget) måste själv sätta las=h.namn på alla ytterdörrar och D.hem[h.namn] = startplatsen.
// Oskar 0.188: hela Hemnet är pausat. true = appen i telefonen, auktionerna, notiserna och skyltarna är tillbaka.
export const HEMNET=false
export const HEM=[
 {namn:'Nyckelövägen 13',x:-1778,z:-2729.5,mark:[-1775,-2730],yta:150,eget:nyckelo13},   // Oskar 0.187: det röda huset, efter mäklarens ritning och flygbild
 {namn:'Nyckelövägen 32',x:-1690,z:-2514,yta:118,rum:5},
 {namn:'Nyckelövägen 78',x:-1173.27,z:-1813.05,mark:[-1168,-1810],yta:70,eget:nyckelo78},   // Oskar 0.187: den röda stugan, efter mäklarens ritning och foton
 {namn:'Rasholmsvägen 21',x:174,z:-1258,yta:155,rum:4,vagg:0xb33e2b,tak:0x383846},
 {namn:'Rasholmsvägen 57',x:844,z:-1861,yta:180,rum:5,vagg:0xf3ebd8,tak:0x924337},
 {namn:'Strandvägen 1B',x:322.13,z:-123.93,yta:253,garage:true,eget:strand1b},   // Oskar 0.187: villan vid sjön med pool, bastu och brygga, efter foton och satellitbild
]
const VAGG=0xeee9df,GOLV=0xb58d5e,TAK_IN=0xf4f2ec,STEN=0x77797a,VIT=0xf5f5f0,SVART=0x202226,EK=0x9b7048,TYG=0x4b6070,BADD=0xd9dde4,DORR=0x5a3a2a,SKARM=0x14161a

// punkt i världen -> ligger den inne i delen [x,z,w,d,a]?
const iDel=(X,Z,[x,z,w,d,a],m=0)=>{const u=X-x,v=Z-z;return abs(u*cos(a)+v*sin(a))<w/2-m&&abs(v*cos(a)-u*sin(a))<d/2-m}

export function hemhus(D,K){
 for(const h of HEM){
  // det största kartlagda bostadshuset nära adressen
  let i=-1,best=14
  D.houses.forEach((o,j)=>{if(D.ny?.[j]?.kind&&!h.garage||o.gone||o.open||o[5]===1||o[5]>=10||o[2]*o[3]<50)return;const d=hypot(o[0]-h.x,o[1]-h.z);if(d<best){best=d;i=j}})
  if(i<0){console.warn('hemhus: hittar inget hus vid '+h.namn);continue}
  const o=D.houses[i];o.gone=o.hem=true   // world.js ritar inte det gamla massiva huset
  // hus utan detaljer i kartan: formen ur kartan, färgerna ur listan ovan
  if(h.eget){h.eget(D,K,h,o,D.ny?.[i]);continue}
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
  door(-.53,k*hd,true,1.06,2.12,DORR,-k).las=h.namn   // låst för alla utom ägaren (hus.js)
  {const gh0=S.ground(0,k*(hd+1.4)),R=max(1,min(4,-gh0*2.6)),gh=S.ground(0,k*(hd+R))+.02
   pad(0,k*(hd+R/2),R,1.5,0,gh,k*PI/2);(D.hem||={})[h.namn]=[...S.P(0,k*(hd+R+1.2)),ma-k*PI/2]   // där ägaren börjar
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

// ---------------------------------------------------------------- Nyckelövägen 13
// f går längs huset: +f är entrégaveln (sydost), -f utbyggnaden med takterrassen och boden. +r är vägsidan.
// Måtten är ritningens, i skala så att huset, utbyggnaden och boden blir 17 m som i kartan. Övervåningen går inte att nå.
function nyckelo13(D,K,h,o,n){
 const [x,z,,,a]=n?.parts?.[0]||[-1775.12,-2730.29,17.05,9.12,1.31]
 const ROD=0x8e2f26,ROD2=0x7d2820,TEGEL=0xc8713f,TEGEL2=0xb05f33,BLA=0x4c8fc9,PLAT=0x3a3d42,TRA=0x8d8378,GRUS=0xa9a49a
 const hd=3.8,F0=-8.5,FU=-5.2,FM=-2.32,F9=8.5,V=.2,HU=2.75,HM=2.95,CH=2.45,RISE=3.2
 const [lo,hi]=K.span(D,x,z,a,17,7.6),y0=hi+.08,S=K.site(x,z,a,y0,D)
 const {b,s,wall,pad,room,light,solid,door,roof,sign,quad,glow,cyl,ground}=S
 // inget växer i huset eller på gården framför dörren
 D.trees=D.trees.filter(([u,v])=>!iDel(u,v,[...S.P(1.5,0),24,11,a]))
 const mf=(F9+FU)/2,ml=F9-FU
 b(0,0,(lo-y0)/2-.06,17.05,y0-lo-.02,7.64,STEN);b(mf,0,-.02,ml-.1,.06,7.5,GOLV);pad(mf,0,ml,7.6,0);room(mf,0,ml-.2,7.4);glow(mf,0,CH,ml-.2,.05,7.4,TAK_IN)
 // ytterväggarna: vägsidan, baksidan, entrégaveln och utbyggnadens kortsida
 const ut=(f0,r0,f1,r1,hh,hal,side)=>wall(f0,r0,f1,r1,hh,ROD,hal,VAGG,side,V)
 ut(FM,hd,F9,hd,HM,[[-1.3,.44,.8,2.1],[2.86,4.59,.8,2.1]],1);ut(FU,hd,FM,hd,HU,[[-4.68,-3.1,.8,2.1]],1)
 ut(FM,-hd,F9,-hd,HM,[[-.7,.72,.95,2.1],[4.56,5.97,.8,2.1]],-1);ut(FU,-hd,FM,-hd,HU,[[-4.68,-3.5,.8,2.1]],-1)
 ut(F9,-hd,F9,hd,HM,[[-2.32,-1.22,0,2.15]],1);ut(FU,-hd,FU,hd,HU,[[1.95,3.06,1.05,2.1]],-1)
 // liggande panel: tunna mörka fogar på de släta delarna, och vita knutar
 for(let y=.35;y<.8;y+=.22){b(3.09,hd+.105,y,10.6,.02,.01,ROD2);b(3.09,-hd-.105,y,10.6,.02,.01,ROD2)}
 for(let y=2.3;y<2.9;y+=.22){b(3.09,hd+.105,y,10.6,.02,.01,ROD2);b(3.09,-hd-.105,y,10.6,.02,.01,ROD2)}
 for(const r of [-1,1])for(const [f,y] of [[F9,HM],[FM,HM],[FU,HU]])b(f,r*hd,y/2,.24,y,.24,VIT)
 // taket: tegel med pannrader, vita vindskivor, skorsten och takstege
 const T0=FM-.12,T1=F9+.3,TW=hd+.35
 roof((T0+T1)/2,0,HM-.12,T1-T0,TW*2,RISE,0,0,TEGEL,ROD)
 for(const k of [-1,1]){
  for(let f=T0+.25;f<T1;f+=.42)quad([[f,k*TW,HM-.105],[f+.09,k*TW,HM-.105],[f+.09,0,HM-.105+RISE],[f,0,HM-.105+RISE]],TEGEL2)
  for(const [f,g] of [[T0-.03,-.05],[T1+.03,.05]]){quad([[f,k*TW,HM-.36],[f,k*TW,HM-.08],[f,0,HM-.08+RISE],[f,0,HM-.36+RISE]],VIT);quad([[f-g,k*TW,HM-.07],[f+g,k*TW,HM-.07],[f+g,0,HM-.07+RISE],[f-g,0,HM-.07+RISE]],VIT)}
  b((T0+T1)/2,k*(TW+.05),HM-.15,T1-T0,.12,.12,SVART)
 }
 b(1.95,.35,HM+RISE+.1,.8,1.7,.7,0xb5653c);b(1.95,.35,HM+RISE+1,.9,.14,.8,SVART);b(1.95,.35,HM+RISE-.35,1,.3,.95,SVART)
 {const S1=1.05,S2=1.45,y=r=>HM-.12+RISE*(1-r/TW)+.1
  for(const f of [S1,S2])quad([[f-.03,.15,y(.15)],[f+.03,.15,y(.15)],[f+.03,TW,y(TW)],[f-.03,TW,y(TW)]],0xd8d5cc)
  for(let r=.4;r<TW;r+=.32)b(S1+.2,r,y(r),.4,.04,.05,0xd8d5cc)}
 // utbyggnadens takterrass med blå dörr, räcke och möbler
 b((FU+FM)/2,0,HU+.06,FM-FU+.1,.12,7.7,TRA);for(let r=-3.6;r<3.8;r+=.3)b((FU+FM)/2-.05,r,HU+.125,FM-FU-.1,.01,.02,0x6e655b)
 b(T0-.05,-.2,HU+1.12,.06,2,.95,BLA);b(T0-.09,-.2,HU+1.45,.04,.9,.6,0x9fc4d8);for(const r of [-.72,.32])b(T0-.07,r,HU+1.15,.06,2.1,.09,VIT);b(T0-.07,-.2,HU+2.2,.06,.09,1.13,VIT)
 for(const [f,r,l,d] of [[FU,0,.05,7.6],[(FU+FM)/2,hd,FM-FU,.05],[(FU+FM)/2,-hd,FM-FU,.05]]){b(f,r,HU+1.05,l,.05,d,SVART);const nn=round(max(l,d)/.28);for(let i=0;i<=nn;i++){const t=i/nn-.5;b(f+(l>d?t*l:0),r+(d>l?t*d:0),HU+.58,.025,.95,.025,SVART)}}
 cyl(-3.9,2,HU+.8,.5,.04,0x4a4c50);cyl(-3.9,2,HU+.46,.04,.7,SVART);for(const [f,r] of [[-3.1,2],[-4.7,2],[-3.9,2.85],[-3.9,1.15]]){b(f,r,HU+.55,.4,.05,.4,SVART);b(f+(f+3.9)*.24,r+(r-2)*.24,HU+.8,.4,.5,.05,SVART)}
 b(-3.9,-2.2,HU+.8,1.4,.05,.8,0xc9c6bf);for(const u of [-.6,.6])b(-3.9+u,-2.2,HU+.46,.06,.68,.7,SVART)
 // boden längst bort, med lutande plåttak och blå dubbeldörr mot vägen
 {const fb=(F0+FU)/2,lb=FU-F0,r0=-hd,r1=1.8,rb=(r0+r1)/2,db=r1-r0
  b(fb,rb,1,lb,2.02,db,ROD);solid(fb,rb,lb,db);for(const r of [r0,r1])b(F0,r,1,.16,2,.16,VIT)
  quad([[F0-.35,r0-.25,2],[FU,r0-.25,2.6],[FU,r1+.3,2.6],[F0-.35,r1+.3,2]],PLAT)
  for(const r of [r0,r1])quad([[F0,r,2],[FU,r,2],[FU,r,2.6],[F0,r,2.04]],ROD);quad([[F0-.35,r1+.3,1.86],[FU,r1+.3,2.46],[FU,r1+.3,2.6],[F0-.35,r1+.3,2]],VIT)
  for(let r=r0;r<r1+.2;r+=.3)quad([[F0-.35,r,2.015],[F0-.35,r+.05,2.015],[FU,r+.05,2.615],[FU,r,2.615]],0x2c2f33)
  b(fb,r1+.04,.93,1.7,1.8,.06,BLA);b(fb,r1+.08,.93,.03,1.8,.02,0x34699a);for(const f of [-.9,.9])b(fb+f,r1+.05,.95,.09,1.95,.07,VIT)}
 // entrén i gaveln med ramp ner till gruset
 door(F9,-2.27,false,1.0,2.12,0x4c8fc9,-1).las=h.namn
 {const re=-1.77,gh0=ground(F9+1.4,re),R=max(1,min(4,-gh0*2.6)),gh=ground(F9+R,re)+.02
  pad(F9+R/2,re,R,1.6,0,gh);quad([[F9,re-.8,.004],[F9,re+.8,.004],[F9+R,re+.8,gh],[F9+R,re-.8,gh]],0x8c8a85)
  for(const k of [-.8,.8])quad([[F9,re+k,.004],[F9+R,re+k,gh],[F9+R,re+k,gh-.35],[F9,re+k,-.35]],0x6e6c68)
  ;(D.hem||={})[h.namn]=[...S.P(F9+R+1.2,re),a+PI]}
 sign('13',7.6,hd+.13,2.35,.5,.34,0,'#8e2f26','#ffffff');sign(h.namn,F9+.13,-1.77,2.5,1.3,.24,1,'#ffffff','#1b1d21')

 // ---- innerväggarna efter ritningen
 const iv=(f0,r0,f1,r1,hal=[],t=.12)=>wall(f0,r0,f1,r1,CH,VAGG,hal,null,1,t),I=hd-V/2
 iv(FM,-I,FM,I,[[1.55,2.96,0,2.15,'open']],.24)                       // tjocka väggen till sovrummet
 iv(FU+.1,-.81,FM,-.81,[[-4.35,-3.35,0,2.1,'open']])                  // sovrum | tvättstuga
 iv(1.92,-I,1.92,I,[[1.04,3.2,0,2.2,'open']])                         // matrum | vardagsrum, kök | badrum
 iv(FM,0,1.92,0,[[-1.08,.74,0,2.2,'open']])                           // matrum | kök
 iv(1.92,0,F9-.1,0,[[4.1,5.36,0,2.2,'open']])                         // vardagsrum | hall
 iv(3.2,-1.44,4.02,-1.44);iv(3.2,-1.44,3.2,0);iv(4.02,-I,4.02,-1.38,[[-2.82,-1.97,0,2.1,'open']])   // badrummet och trapphuset

 const mob=(f,r,w,d,hh,c)=>{b(f,r,hh/2,w,hh,d,c);solid(f,r,w,d)}
 // trappan upp från hallen
 for(let i=0;i<8;i++)b(4.0-i*.1,-.72,.15+i*.3,.12,.05,1.26,EK);b(3.98,-.12,1.1,.06,2.2,.06,VIT);solid(3.65,-.72,.8,1.3)
 // hallen: garderober, matta, krokar
 for(let i=0;i<3;i++){mob(6.35+i*.72,-3.36,.7,.62,2.1,VIT);b(6.35+i*.72+.25,-3.03,1.05,.03,.2,.03,SVART)}
 b(7.4,-1.8,.012,1.3,.02,.8,0x55606a);b(6.9,-.1,1.65,1.2,.08,.05,EK);for(let i=0;i<4;i++)b(6.45+i*.3,-.16,1.6,.04,.1,.08,SVART)
 // badrummet: dusch, handfat, wc och varmvattenberedare
 b(2.97,-1.9,.012,1.9,.02,3.5,0x9aa3a6);b(2.4,-3.3,.05,.8,.08,.8,VIT);b(2.82,-3.3,1,.03,1.9,.8,0xbfd6de);solid(2.42,-3.3,.8,.8);b(2.05,-3.3,2.05,.12,.04,.12,0xb8bec4)
 mob(3.5,-3.4,.55,.5,.85,VIT);b(3.5,-3.66,1.5,.5,.7,.03,0xc4d6dd);mob(2.4,-.55,.38,.62,.42,VIT);b(2.4,-.2,.65,.42,.4,.18,VIT);b(3.02,-.45,1.3,.25,1.1,.5,0xe4e6e7);solid(2.95,-.45,.35,.6)
 // köket: bänk med ho och diskmaskin mot tvättstugan, bänk under fönstret, kyl, skåp och spis mot badrummet
 mob(-1.82,-1.85,.62,3.5,.9,VIT);b(-1.82,-1.85,.92,.66,.05,3.56,SVART);b(-1.82,-1.35,.95,.42,.02,.9,0xb8bec4);b(-2,-1.85,1.75,.34,.7,3.5,VIT);b(-1.5,-2.5,.45,.02,.75,.6,0xd8dbde)
 mob(-.1,-3.4,2.8,.6,.9,VIT);b(-.1,-3.4,.92,2.84,.05,.66,SVART)
 mob(1.5,-.45,.66,.72,1.95,0xd8dbde);b(1.15,-.7,1.1,.03,.5,.03,SVART);mob(1.52,-1.45,.62,1.1,.9,VIT);b(1.52,-1.45,.92,.66,.05,1.14,SVART);mob(1.52,-2.5,.62,.9,.91,0x2b2d31);b(1.52,-2.5,.93,.5,.02,.7,0x55585e);b(1.7,-2.5,1.8,.4,.35,.8,0x8f9498)
 // matrummet: bord med stolar och kakelugnen i hörnet
 {const f=-.4,r=1.95;b(f,r,.74,1.7,.05,.9,EK);solid(f,r,1.6,.8);for(const u of [-.72,.72])for(const v of [-.36,.36])b(f+u,r+v,.36,.07,.72,.07,EK)
  for(const u of [-.45,.45])for(const k of [-1,1]){b(f+u,r+k*.68,.45,.42,.05,.42,VIT);b(f+u,r+k*.87,.72,.42,.5,.05,VIT);b(f+u,r+k*.68,.22,.06,.44,.06,VIT)}}
 cyl(1.5,.45,1.15,.38,2.3,0xe9ece6);for(const y of [.12,1.2,2.25])cyl(1.5,.45,y,.42,.09,0xd3d8cf);b(1.13,.45,.6,.03,.42,.34,0xb08a3e);solid(1.5,.45,.72,.72)
 // vardagsrummet: öppna spisen, soffan, bordet och tv:n
 mob(2.35,.46,.72,.76,1.05,0xb0a79b);b(2.35,.4,1.75,.55,1.4,.6,VIT);b(2.73,.46,.45,.03,.55,.5,SVART);b(2.75,.46,.3,.03,.18,.34,0xff9a3c)
 mob(6.4,3.15,2.2,.85,.42,TYG);b(6.4,3.5,.66,2.2,.5,.18,TYG);for(const u of [-1,1])b(6.4+u*1.02,3.15,.5,.18,.3,.85,TYG)
 b(6.4,2,.012,2.6,.02,1.7,0x8f3b32);mob(6.4,1.95,1.05,.6,.42,EK);mob(6.8,.35,1.5,.4,.5,EK);b(6.8,.3,1.05,1.25,.7,.07,SKARM);mob(8.1,1.7,.35,1.3,1.8,EK)
 // sovrummet: säng och byrå, och tvättstugan med ho och tvättmaskin
 mob(-4.45,2.6,1.2,1.95,.42,EK);b(-4.45,2.55,.5,1.1,.18,1.85,BADD);b(-4.45,3.28,.64,.8,.12,.4,VIT);b(-4.45,2.2,.61,1.12,.06,1.15,TYG);b(-4.45,3.62,.4,1.2,.8,.08,EK)
 mob(-2.75,.35,.45,1.4,.85,EK)
 mob(-2.8,-2.45,.62,.65,.88,VIT);b(-2.8,-2.45,.9,.42,.03,.44,0xb8bec4);mob(-2.8,-3.25,.62,.65,.86,VIT);b(-3.12,-3.25,.45,.03,.4,.4,0x3a4048);mob(-4.8,-2.3,.5,1.3,1.9,VIT)
 for(const [f,r] of [[-3.8,1.6],[-3.8,-2.3],[-.3,1.9],[-.2,-1.9],[4,1.9],[6.8,1.5],[6.2,-1.8],[2.9,-2]]){b(f,r,CH-.07,.36,.06,.36,0xfff0c8);light(f,r,CH-.35,0xffe2b8,.8)}

 // ---- gården: grusplan och vitgrått staket vid entrén, tujor och ett litet uthus med mossigt tak
 const platta=(f,r,w,d,c)=>{for(let i=0;i<w;i++)for(let j=0;j<d;j++){const g=(u,v)=>[f-w/2+u,r-d/2+v,ground(f-w/2+u,r-d/2+v)+.03];quad([g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)],c)}}
 platta(13,-1,8,7,GRUS)
 // uppfarten går från gruset till vägen, med ett trästaket längs vägen. Kartans påhittade uppfart och häck vid huset tas bort
 const kant=f=>f<12.5?20.4-(f+10.1)*.165:16.7-(f-12.5)*.276
 {const e=D.entries[n?.access];if(e){e[0]=S.P(15,1.5);e[1]=S.P(15,kant(15)+.4);e[2]=4}
  D.fences=D.fences.filter(([[u,v],[U,V]])=>!iDel((u+U)/2,(v+V)/2,[...S.P(4,8),32,30,a]))
  for(let f=-9;f<20;f+=4.2)if(f<8||f>16.5)D.fences.push([S.P(f,kant(f)-1.4),S.P(f+4.1,kant(f+4.1)-1.4),1])
  // tomten går ända bort till det lilla uthuset, så att ingen häck hamnar mellan gruset och uppfarten
  for(const p of D.yards)if(p.some(([u,v])=>hypot(u+1767.9,v+2748.2)<1))for(const q of p){if(hypot(q[0]+1786.2,q[1]+2711.3)<1)[q[0],q[1]]=S.P(22,12.5);else if(hypot(q[0]+1760,q[1]+2718.2)<1)[q[0],q[1]]=S.P(22,-8)}
  ;(D.bilruta||={})[h.namn]=[...S.P(15,8),a+PI/2]}
 for(let f=8.8;f<12.4;f+=.16){const g=ground(f,3.6);b(f,3.6,g+.5,.12,1,.03,0xc9cac6)}
 for(const y of [.25,.8])b(10.6,3.56,ground(10.6,3.6)+y,3.7,.07,.04,0xb9bab6);solid(10.6,3.6,3.7,.1)
 const tuja=(f,r,hh,w=1.5)=>{const g=ground(f,r);s(f,r,g+hh*.42,w,hh*.95,w,0x2f4a26);s(f,r,g+hh*.72,w*.62,hh*.62,w*.62,0x36542b);cyl(f,r,g+.2,.12,.6,0x5a4632);solid(f,r,.5,.5)}
 tuja(-5.2,-6.2,4.2);tuja(11.5,-7.4,5.2);tuja(13.4,-7.6,5.8,1.7);tuja(9.6,-7,3.6,1.2)
 {const f=19,r=-1.5,g=ground(f,r);b(f,r,g+.85,2.2,1.9,1.7,ROD);solid(f,r,2.2,1.7);roof(f,r,g+1.75,2.8,2.4,.6,0,0,0x6b7042,ROD)}
}

// ---------------------------------------------------------------- Nyckelövägen 78
// f går längs huset: -f är gaveln med den takade altanen och dörren, +f köksgaveln. -r är sidan mot vägen, +r den stora altanen.
// Måtten är ritningens. Kartans andra hus, som stod rakt genom det här, är i verkligheten altanen: den byggs här.
function nyckelo78(D,K,h,o,n){
 const [x,z,,,a]=n?.parts?.[0]||[-1173.27,-1813.05,13.29,7.6,.51]
 const ROD=0xb5301f,ROD2=0x8f2417,BLA=0x3e6486,KARM=0x5f7486,TAK=0x474c57,TAK2=0x363a44,TRA=0x958a7d,TRA2=0x766c61,BRUN=0xa9713c,GRUS=0xb9aaa0,LUCKA=0xe9e6dc,GRON=0x4a7a34
 const F0=-6.645,FI=-4.01,F1=6.645,hd=3.78,V=.16,HM=2.55,CH=2.42,RISE=1.65,fm=(FI+F1)/2,fl=F1-FI
 const [lo,hi]=K.span(D,x,z,a,13.3,7.6),y0=hi+.12,S=K.site(x,z,a,y0,D)
 const {b,s,wall,pad,room,light,solid,door,roof,sign,quad,glow,cyl,glass,ground}=S
 // kartans andra hus tas bort, med uppfart och tomt, och inget växer i huset, på altanen eller på gården
 D.houses.forEach((q,j)=>{if(hypot(q[0]+1170.19,q[1]+1805.96)>1)return;q.gone=q.hem=true;const e=D.entries[D.ny?.[j]?.access];if(e)e.gone=true})
 D.trees=D.trees.filter(([u,v])=>!iDel(u,v,[...S.P(1,0),25,19,a]))
 D.fences=D.fences.filter(([[u,v],[U,W]])=>!iDel((u+U)/2,(v+W)/2,[...S.P(4,-14),20,12,a]))
 {const nar=(p,u,v)=>p.some(q=>hypot(q[0]-u,q[1]-v)<1),min=D.yards.find(p=>nar(p,-1156.08,-1815.74)),g=D.yards.find(p=>nar(p,-1172.38,-1823.15))
  if(min&&g){g.length=0;g.push(...min.map(q=>[...q]))}}

 // ---- grund, golv och ytterväggar (fönstren sitter som på ritningen)
 b(0,0,(lo-y0)/2-.06,13.24,y0-lo-.02,7.5,0x8f9091);b(fm,0,-.02,fl-.1,.06,7.4,GOLV);pad(fm,0,fl,7.56,0);room(fm,0,fl-.2,7.3);glow(fm,0,CH,fl-.2,.05,7.3,TAK_IN)
 const ut=(f0,r0,f1,r1,hal,side)=>wall(f0,r0,f1,r1,HM,ROD,hal,VAGG,side,V,KARM)
 ut(FI,-hd,F1,-hd,[[-1.4,-.3,.95,2.05],[2.6,3.7,.95,2.05]],-1)
 ut(FI,hd,F1,hd,[[-1.3,.5,.85,2.05],[2.5,3.12,1.25,2.05],[4.2,5.4,.95,2.05]],1)
 ut(F1,-hd,F1,hd,[[-2.55,-1.25,.95,2.05]],1)
 ut(FI,-hd,FI,hd,[[-1.5,-.44,0,2.15],[-.26,.72,.95,2.05]],-1)
 // stockpanel: mörka fogar där väggen är hel, och knutarna
 for(const y of [.12,.32,.52,.72,2.24,2.4])for(const k of [-1,1])b(fm,k*(hd+V/2),y,fl,.025,.02,ROD2)
 for(const y of [.12,.32,.52,.72,2.24,2.4]){b(F1+V/2,0,y,.02,.025,7.5,ROD2)}
 for(let y=.92;y<2.2;y+=.2)for(const [f0,f1,k] of [[FI,-1.5,-1],[-.2,2.5,-1],[3.8,F1,-1],[FI,-1.4,1],[.6,2.4,1],[3.22,4.1,1],[5.5,F1,1]])b((f0+f1)/2,k*(hd+V/2),y,f1-f0,.025,.02,ROD2)
 for(let y=.92;y<2.2;y+=.2)for(const [r0,r1] of [[-hd,-2.65],[-1.15,hd]])b(F1+V/2,(r0+r1)/2,y,.02,.025,r1-r0,ROD2)
 for(const f of [FI,1.236,F1])for(const k of [-1,1])b(f===F1?f+.03:f,k*(hd+.07),HM/2,.2,HM,.16,ROD2)

 // ---- taket: ett enda sadeltak som också täcker altanen, med pannrader och blå vindskivor
 const T0=F0-.45,T1=F1+.45,TW=hd+.55
 roof((T0+T1)/2,0,HM-.08,T1-T0,TW*2,RISE,0,0,TAK,ROD)
 for(const k of [-1,1]){
  for(let f=T0+.2;f<T1-.1;f+=.38)quad([[f,k*TW,HM-.06],[f+.09,k*TW,HM-.06],[f+.09,0,HM-.06+RISE],[f,0,HM-.06+RISE]],TAK2)
  for(const [f,g] of [[T0-.03,-.07],[T1+.03,.07]]){quad([[f,k*TW,HM-.34],[f,k*TW,HM-.03],[f,0,HM-.03+RISE],[f,0,HM-.34+RISE]],BLA);quad([[f-g,k*TW,HM-.03],[f+g,k*TW,HM-.03],[f+g,0,HM-.03+RISE],[f-g,0,HM-.03+RISE]],BLA)}
  b((T0+T1)/2,k*(TW+.04),HM-.12,T1-T0,.13,.12,TAK2)
 }
 b((T0+T1)/2,0,HM+RISE-.05,T1-T0,.1,.24,TAK2)
 cyl(2.6,-1.2,HM+RISE+.1,.05,2.2,0x9a9da0);for(const y of [.75,1,1.18])b(2.6,-1.2,HM+RISE+y,1.1-y*.4,.03,.03,0x9a9da0)   // antennen

 // ---- den takade altanen: golv, bröstning, stolpar, tak och steg
 {const m=(F0+FI)/2,l=FI-F0
  b(m,0,-.02,l,.06,7.5,TRA);for(let f=F0+.15;f<FI;f+=.22)b(f,0,.013,.02,.01,7.3,TRA2);pad(m,0,l,7.56,0);b(m,0,CH+.03,l,.05,7.5,0xa8543f)
  const br=(f0,r0,f1,r1,hal=[])=>wall(f0,r0,f1,r1,.92,ROD,hal,ROD2,-1,.1)
  br(F0+.05,-hd,F0+.05,-.72);br(F0+.05,.42,F0+.05,hd);br(F0,-hd+.02,FI,-hd+.02);br(F0,hd-.02,FI,hd-.02)
  for(const [f,r,w,d] of [[F0+.05,-2.25,.16,3.06],[F0+.05,2.1,.16,3.36],[m,-hd+.02,l,.16],[m,hd-.02,l,.16]])b(f,r,.94,w,.05,d,BLA)
  for(const r of [-hd+.04,-.72,.42,hd-.04])b(F0+.06,r,CH/2,.15,CH,.15,ROD2)
  b(F0+.05,0,CH-.02,.14,.24,7.5,ROD);for(const k of [-1,1])b(m,k*(hd-.02),CH-.02,l,.24,.14,ROD)
  const g0=ground(F0-1.2,-.15),R=max(.9,min(3.4,-g0*2.6)),gh=ground(F0-R,-.15)+.02
  pad(F0-R/2,-.15,R,1.14,gh,0);const N=max(2,ceil((0-gh)/.17));for(let i=0;i<N;i++)b(F0-R*(i+.5)/N,-.15,gh*(i+.5)/N-.06,R/N+.03,.12,1.14,TRA)
  ;(D.hem||={})[h.namn]=[...S.P(F0-R-1.2,-.15),a]
  // bänk och lampor
  b(-5.3,3.2,.42,1.7,.06,.5,TRA);for(const u of [-.7,.7])b(-5.3+u,3.2,.2,.08,.4,.44,TRA2);solid(-5.3,3.2,1.7,.5);for(const r of [-2.2,1.6])b(FI-.13,r,1.85,.1,.2,.16,0xd9b25a);light(-5.3,0,CH-.3,0xffd9a8,.6)}
 door(FI,-1.47,false,1.0,2.12,LUCKA,1).las=h.namn
 sign(h.namn,F0-.06,-.15,CH-.02,1.3,.22,3,'#ffffff','#1b1d21')

 // ---- innerväggarna efter ritningen
 const iv=(f0,r0,f1,r1,hal=[],t=.12)=>wall(f0,r0,f1,r1,CH,VAGG,hal,null,1,t),I=hd-V/2,FW=1.236,FS=3.42
 iv(FW,-I,FW,I,[[-1.07,.43,0,2.2,'open']])            // vardagsrum | kök och badrum
 iv(FW,.49,2.37,.49);iv(2.31,.49,2.31,1.24)            // runt duschen
 iv(2.31,1.24,FS,1.24,[[2.4,3.3,0,2.1,'open']])       // badrummets dörr
 iv(FS,-.67,FS,I,[[-.55,.4,0,2.1,'open']])            // sovrummets dörr
 iv(FS,-.61,F1-.08,-.61)                               // kök | sovrum

 // ---- möblerna
 const mob=(f,r,w,d,hh,c)=>{b(f,r,hh/2,w,hh,d,c);solid(f,r,w,d)}
 // köket: bänk med spis och ho mot vardagsrummet, kyl och skafferi, bänkskåp, bord vid gavelfönstret
 mob(1.64,-2.41,.68,2.5,.9,VIT);b(1.65,-2.41,.92,.72,.05,2.54,EK);b(1.65,-2.66,.95,.52,.02,.72,SVART);for(const u of [-.13,.13])for(const v of [-.18,.18])cyl(1.65+u,-2.66+v,.965,.09,.015,0x4d5056)
 b(1.65,-1.9,.95,.46,.02,.6,0xb8bec4);b(1.44,-1.9,1.07,.03,.24,.03,0xd0d4d8);b(1.48,-2.41,1.75,.34,.65,2.5,VIT)
 mob(4.05,-3.36,.68,.62,1.95,0xd8dbde);b(3.76,-3.03,1.2,.03,.5,.03,SVART);mob(4.7,-3.36,.52,.62,1.95,VIT)
 mob(3.98,-.98,1.18,.6,.9,VIT);b(3.98,-.98,.92,1.22,.05,.64,EK)
 {const f=5.75,r=-1.95;b(f,r,.74,.8,.05,1.2,EK);solid(f,r,.75,1.15);for(const u of [-.32,.32])for(const v of [-.5,.5])b(f+u,r+v,.36,.06,.72,.06,EK)
  for(const v of [-.3,.3]){b(f-.62,r+v,.45,.4,.05,.4,VIT);b(f-.8,r+v,.7,.05,.5,.4,VIT);b(f-.62,r+v,.22,.06,.44,.06,VIT)}}
 // sovrummet: fyra garderober, säng och nattduksbord
 for(let i=0;i<4;i++){mob(4.55+i*.55,-.25,.54,.56,2.05,VIT);b(4.55+i*.55+.18,.05,1.05,.03,.2,.03,SVART)}
 mob(5.5,2.2,2,1.5,.42,EK);b(5.45,2.2,.5,1.85,.18,1.4,BADD);b(6.2,2.2,.64,.36,.12,1.2,VIT);b(6.5,2.2,.6,.08,1.1,1.5,EK);b(5.1,2.2,.61,1.15,.06,1.44,TYG);mob(6.3,3.3,.4,.4,.5,EK);cyl(6.3,3.3,.62,.09,.24,0xf0dfb0)
 // badrummet: dusch, handfat och toalett
 b(2.35,2.45,.012,2,.02,2.4,0x9aa3a6);b(1.78,.9,.05,.9,.08,.66,VIT);b(1.78,1.24,1,.9,1.9,.03,0xbfd6de);solid(1.78,.9,.92,.68);cyl(1.8,.62,2,.09,.03,0xb8bec4);cyl(1.8,.58,1.5,.02,1,0xb8bec4)
 mob(1.55,2.35,.48,.62,.82,VIT);b(1.36,2.35,1.5,.03,.7,.55,0xc4d6dd);b(3,3.05,.21,.4,.42,.55,VIT);b(3.05,3.5,.6,.45,.42,.2,VIT);solid(3.02,3.25,.48,.75)
 // vardagsrummet: soffa under det breda fönstret, tv, kamin, matbord och hylla
 mob(-.4,3.2,2.3,.85,.42,TYG);b(-.4,3.54,.62,2.3,.46,.16,TYG);for(const u of [-1,1])b(-.4+u*1.07,3.2,.5,.18,.3,.85,TYG)
 b(-.4,1.7,.012,2.6,.02,1.8,0x8f3b32);mob(-.4,1.85,1.05,.6,.4,EK);mob(.98,1.7,.36,1.4,.5,EK);b(1.02,1.7,1,.07,.68,1.2,SKARM)
 cyl(-3.4,3.1,.62,.3,1.1,SVART);b(-3.16,2.92,.6,.03,.36,.34,0xff9a3c,0,0,.6);cyl(-3.4,3.1,1.75,.08,1.35,SVART);solid(-3.4,3.1,.65,.65);b(-3.4,3.1,.02,1,.03,1,0x4b4e52)
 {const f=-1.1,r=-2.5;b(f,r,.74,1.6,.05,.85,EK);solid(f,r,1.55,.8);for(const u of [-.7,.7])for(const v of [-.33,.33])b(f+u,r+v,.36,.07,.72,.07,EK)
  for(const u of [-.42,.42])for(const k of [-1,1]){b(f+u,r+k*.64,.45,.42,.05,.4,VIT);b(f+u,r+k*.82,.7,.42,.48,.05,VIT);b(f+u,r+k*.64,.22,.06,.44,.06,VIT)}}
 mob(-3.62,-3.1,.4,1,1.8,EK)
 for(const [f,r] of [[-1.4,-1.6],[-1.4,1.7],[3,-1.9],[2.7,.35],[2.6,2.4],[5,1.6]]){b(f,r,CH-.07,.36,.06,.36,0xfff0c8);light(f,r,CH-.35,0xffe2b8,.8)}

 // ---- den stora altanen på +r-sidan: brun panel, rött band, grått räcke och en gång upp från altangaveln
 {const A0=1.7,A1=8.3,R0=hd+.14,R1=9.7,Y=.34,am=(A0+A1)/2,al=A1-A0,rm=(R0+R1)/2,rl=R1-R0,G0=1.15,g=min(ground(A0,R1),ground(A1,R1),ground(A0,R0),ground(A1,R0))-.1
  b(am,rm,(g+Y-.1)/2,al-.1,Y-.1-g,rl-.1,BRUN);b(am,rm,Y-.05,al+.1,.1,rl+.06,TRA);for(let r=R0+.15;r<R1;r+=.24)b(am,r,Y+.004,al,.01,.02,TRA2);pad(am,rm,al,rl,Y)
  for(let f=A0+.1;f<A1;f+=.3)b(f,R1-.04,(g+Y)/2-.06,.03,Y-g-.12,.03,0x855528);for(let r=R0+.1;r<R1;r+=.3)b(A1-.04,r,(g+Y)/2-.06,.03,Y-g-.12,.03,0x855528)
  b(am,R1+.02,Y-.12,al+.12,.12,.05,ROD);b(A1+.04,rm,Y-.12,.05,.12,rl,ROD)
  const racke=(f0,r0,f1,r1)=>{const l=hypot(f1-f0,r1-r0),N=round(l/.17),lf=f0!==f1;for(let i=0;i<=N;i++)b(f0+(f1-f0)*i/N,r0+(r1-r0)*i/N,Y+.5,lf?.12:.03,.86,lf?.03:.12,i%3?TRA:0x877c70)
   for(const y of [.15,.95])b((f0+f1)/2,(r0+r1)/2,Y+y,lf?l+.1:.08,.07,lf?.08:l+.1,TRA2);solid((f0+f1)/2,(r0+r1)/2,lf?l:.12,lf?.12:l)}
  racke(A0,R1-.06,A1,R1-.06);racke(A1-.06,R0,A1-.06,R1);racke(A0+.06,R0+G0+.25,A0+.06,R1);racke(F1+.2,R0-.05,A1,R0-.05)
  // gången upp
  const rg=R0+.1+G0/2,L=max(1.6,(Y-ground(A0-2,rg))*2.8),gh=ground(A0-L,rg)+.02
  pad(A0-L/2,rg,L,G0,gh,Y);quad([[A0-L,rg-G0/2,gh],[A0,rg-G0/2,Y+.004],[A0,rg+G0/2,Y+.004],[A0-L,rg+G0/2,gh]],TRA)
  for(const k of [-1,1])quad([[A0-L,rg+k*G0/2,gh],[A0,rg+k*G0/2,Y],[A0,rg+k*G0/2,g],[A0-L,rg+k*G0/2,g]],BRUN)
  quad([[A0-L,rg+G0/2,gh+.35],[A0,rg+G0/2,Y+.35],[A0,rg+G0/2,Y+.95],[A0-L,rg+G0/2,gh+.95]],TRA);quad([[A0-L,rg+G0/2+.02,gh+.95],[A0,rg+G0/2+.02,Y+.95],[A0,rg+G0/2+.02,Y+.35],[A0-L,rg+G0/2+.02,gh+.35]],TRA);solid(A0-L/2,rg+G0/2,L,.1)
  // bord, stolar och grill
  cyl(5.2,7,Y+.72,.6,.05,TRA2);cyl(5.2,7,Y+.36,.05,.7,SVART);solid(5.2,7,.9,.9);for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){b(5.2+u*.95,7+v*.95,Y+.42,.45,.05,.45,0x2f3338);b(5.2+u*1.16,7+v*1.16,Y+.68,u?.05:.45,.5,v?.05:.45,0x2f3338)}
  s(7.6,5,Y+.85,.55,.45,.55,SVART);for(const u of [-.15,.15])b(7.6+u,5,Y+.35,.04,.7,.04,SVART);solid(7.6,5,.5,.5)}

 // ---- gården mot vägen: grus, trädgång med pergola, rabatter, stenar och flaggstång
 const platta=(f,r,w,d,c,y=.03)=>{for(let i=0;i<w;i++)for(let j=0;j<d;j++){const g=(u,v)=>[f-w/2+u,r-d/2+v,ground(f-w/2+u,r-d/2+v)+y];quad([g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)],c)}}
 platta(-.5,-6.4,23,5,GRUS);platta(9.5,-1.5,5,5,GRUS);platta(-9,-1.5,6,5,GRUS)
 {const e=D.entries[n?.access];if(e){e[0]=S.P(9.5,-3);e[1]=S.P(9.5,-19);e[2]=3.2;e.oppen=true}   // oppen: ingen häck över uppfarten (tomter.js)
  ;(D.bilruta||={})[h.namn]=[...S.P(9.6,-3.6),a+PI/2]}
 {const f=4.6,r=-6.1,g=ground(f,r);b(f,r,g+.08,1.5,.14,3.2,TRA);for(let i=-1.5;i<1.6;i+=.2)b(f,r+i,g+.155,1.5,.01,.02,TRA2)   // spången med snedribbade räcken
  for(const k of [-.78,.78]){for(const v of [-1.5,0,1.5])b(f+k,r+v,g+.55,.09,1,.09,TRA2);b(f+k,r,g+1,.1,.06,3.1,TRA);b(f+k,r,g+.3,.06,.06,3,TRA);for(let i=-1.3;i<1.4;i+=.22)b(f+k,r+i,g+.65,.03,.9,.05,TRA,.6);solid(f+k,r,.1,3.1)}
  for(const k of [-.78,.78])for(const v of [-.1,1.5])b(f+k,r+v,g+1.65,.09,1.3,.09,TRA2);b(f,r+.7,g+2.32,1.9,.06,2,0x7d8790)
  for(const [u,v,y] of [[-.8,-.1,2.3],[.8,.2,2.25],[.8,-.15,1.6],[-.8,1.2,2.3]])s(f+u,r+v,g+y,.55,.4,.55,GRON)}
 const sten=(f,r,w,hh,c=0x8b8a86)=>{s(f,r,ground(f,r)+hh*.3,w,hh,w*.85,c)}
 for(const [f0,r0,n0] of [[-3.2,-7.6,9],[8.2,3.2,0]])for(let i=0;i<n0;i++){const t=i/n0*2*PI;sten(f0+cos(t)*2,r0+sin(t)*.85,.45,.35,i%2?0xb5b1a8:0x9b9890)}
 for(const [f,r,w,hh,c] of [[-4.2,-7.6,.95,.75,GRON],[-3.1,-7.4,1.1,.9,0x5c9340],[-2.1,-7.7,.8,.6,0x6b3b4a],[-6.9,-6.8,1.1,1,0x4a7a34],[11.2,4.5,1.2,1.1,0x3f6d2e]])s(f,r,ground(f,r)+hh*.35,w,hh,w,c)
 // det stora klippblocket vid altangaveln
 {const g=ground(-8.7,3.4);s(-8.7,3.4,g+.55,2.7,2.1,2.2,0x87857f);s(-8.3,3.9,g+.35,2.2,1.5,2,0x7a7872);s(-9,3,g+1.2,1.5,.7,1.2,0x6f7a48);solid(-8.7,3.5,2.1,1.8);sten(-10.6,2.2,1,.7);sten(-9.8,5.2,.8,.6,0xa8a59c)}
 {const f=11.7,r=1.2,g=ground(f,r);cyl(f,r,g+4,.055,8,0xf4f4f0);cyl(f,r,g+.12,.22,.25,0x9b9890);s(f,r,g+8.05,.16,.16,.16,0xd9b25a);solid(f,r,.3,.3)   // flaggstång med vimpel
  for(const [y0,y1,c] of [[7.75,7.62,0x1f5fa8],[7.62,7.52,0xf6c928],[7.52,7.39,0x1f5fa8]]){const q=[[f+.06,r,g+y0],[f+1.9,r+.5,g+7.2+(y0-7.57)*.2],[f+1.9,r+.5,g+7.2+(y1-7.57)*.2],[f+.06,r,g+y1]];quad(q,c);quad([...q].reverse(),c)}}
 for(const [f,r,hh] of [[-13,9.5,12],[12.8,10.2,12],[1,14,13]])D.trees.push([...S.P(f,r),hh])
}

// ---------------------------------------------------------------- Strandvägen 1B
// f = österut, +r = söderut mot vägen, -r = norrut mot sjön. Läget är kartans, formen från mäklarens foton och satellitbilden.
// Planritning saknas, så rummen är påhittade. Övervåningen går inte att nå. Uthuset, carporten och badplatsen vid sjön hör till.
function strand1b(D,K,h,o,n){
 const X=320.5,Z=-121.2,ROD=0x9c2b22,ROD2=0x7c2019,TEGEL=0xb4552f,TEGEL2=0x964223,PUTS=0xd9b9a6,TRA=0x9d958b,TRA2=0x7d766d,PLANK=0xb5814d,PLANK2=0x8f6237,GRUS=0xb3afa8,GUL=0xc9a75a,VITT=0xf3f1ea,KORG=0xc99f63
 const M0=-9.9,M1=2.6,MR0=-3,MR1=7.5,W1=8.9,WR0=-7.4,WR1=2,E0=-5.6,V=.2,HM=3.1,HW=2.9,HE=2.72,CH=2.5
 const [lo,hi]=K.span(D,X-.5,Z,0,18.8,14.8),y0=hi+.1,S=K.site(X,Z,0,y0,D)
 const {b,s,wall,pad,room,light,solid,door,roof,win,sign,quad,glow,cyl,ground}=S
 // carporten och uthuset byggs om här, och det lilla kartskjulet på gräset finns inte i verkligheten. Tomterna slås ihop till en gräsmatta ner till sjön, utan häck runt om (tomter.js)
 for(const [u,v] of [[335,-104.24],[340.54,-120.63],[328.02,-146.81],[323.56,-147.1]])D.houses.forEach(q=>{if(hypot(q[0]-u,q[1]-v)<1)q.gone=q.hem=true})
 for(const p of D.yards)if([[299.3,-136.1],[344.1,-112.5],[332.8,-88.9]].some(([u,v])=>hypot(p[0][0]-u,p[0][1]-v)<1))p.utan=true
 {const p=[[305,-111],[326,-109],[346,-110],[346,-127],[338,-137],[322,-165],[304,-181],[299,-182],[288,-178],[305,-156]];p.utan=true;D.yards.push(p)}
 D.fences=D.fences.filter(([[u,v],[U,W]])=>!iDel((u+U)/2,(v+W)/2,[X+2,Z-8,38,46,0]))
 D.trees=D.trees.filter(([u,v])=>!iDel(u,v,[X-2,Z-8,30,44,0]));D.patios=D.patios.filter(([u,v])=>hypot(u-303.08,v+121.59)>1)

 // ---- grund, golv, innertak
 const golv=(f0,r0,f1,r1)=>{const f=(f0+f1)/2,r=(r0+r1)/2,w=f1-f0,d=r1-r0;b(f,r,(lo-y0)/2-.05,w+.06,y0-lo,d+.06,0xa9a9a6);b(f,r,-.02,w-.05,.06,d-.05,GOLV);pad(f,r,w,d,0);room(f,r,w-.1,d-.1);glow(f,r,CH,w-.1,.05,d-.1,TAK_IN)}
 golv(M0,MR0,M1,MR1);golv(M1,WR0,W1,WR1);golv(E0,WR0,M1,MR0)
 // ---- ytterväggar
 const ut=(f0,r0,f1,r1,hh,hal,side)=>{wall(f0,r0,f1,r1,hh,ROD,hal,VAGG,side,V)
  for(const [p,q,y] of hal)if(y>0&&y<=.3)r0===r1?solid((p+q)/2,r0,q-p,.24):solid(f0,(p+q)/2,.24,q-p)   // stora glaspartier går inte att gå igenom
  // lockpanel: stående ribbor där väggen är hel
  const a=r0===r1,u0=a?f0:r0,u1=a?f1:r1;for(let u=u0+.2;u<u1-.1;u+=.42){if(hal.some(([p,q])=>u>p-.12&&u<q+.12))continue;a?b(u,r0+side*(V/2+.012),hh/2,.05,hh,.025,ROD2):b(f0+side*(V/2+.012),u,hh/2,.025,hh,.05,ROD2)}}
 ut(M0,MR1,M1,MR1,HM,[[-7.5,-6.3,0,2.2,'open'],[-3.8,-2.7,.15,2.2]],1)
 ut(M0,MR0,M0,MR1,HM,[[-1.6,-.2,.9,2.1],[2.3,2.9,1.35,2.1],[4.8,6.2,.9,2.1]],-1)
 ut(M0,MR0,E0,MR0,HM,[[-8.6,-7,.15,2.2]],-1);ut(M1,WR1,M1,MR1,HM,[[4,5.7,.95,2.1]],1)
 ut(M1,WR0,W1,WR0,HW,[[4.1,7.4,.8,2.15]],-1);ut(W1,WR0,W1,WR1,HW,[[-3.4,-2.1,.9,2.15]],1);ut(M1,WR1,W1,WR1,HW,[[3,4,0,2.15],[5.6,7,.85,2.1]],1)
 ut(E0,WR0,M1,WR0,HE,[[-5.4,-3.7,.12,2.35],[-3.55,-1.85,.12,2.35],[-1.6,-.6,0,2.15],[-.35,1,.12,2.35],[1.12,2.4,.12,2.35]],-1);ut(E0,WR0,E0,MR0,HE,[[-6.9,-3.6,.12,2.35]],-1)
 wall(E0,MR0,M1,MR0,CH,VAGG,[[-5.1,2.2,0,2.3,'open']],null,1,.2);wall(M1,MR0,M1,WR1,CH,VAGG,[[-2,.6,0,2.25,'open']],null,1,.2);wall(M1,WR0,M1,MR0,CH,VAGG,[],null,1,.2)
 for(const [f,r,y] of [[M0,MR1,HM],[M0,MR0,HM],[M1,MR1,HM],[W1,WR0,HW],[W1,WR1,HW]])b(f+(f>0?.05:-.05),r+(r>0?.05:-.05),y/2,.2,y,.2,ROD2)

 // ---- taken: tvåkupigt tegel, röda vindskivor
 const tak=(f0,f1,rm,hw2,hh,rise)=>{const y=hh-.1
  roof((f0+f1)/2,rm,y,f1-f0,hw2*2,rise,0,0,TEGEL,ROD)
  for(const k of [-1,1]){for(let f=f0+.1;f<f1-.1;f+=.36)quad([[f,rm+k*hw2,y+.02],[f+.1,rm+k*hw2,y+.02],[f+.1,rm,y+.02+rise],[f,rm,y+.02+rise]],TEGEL2)
   for(const [f,g] of [[f0-.03,-.05],[f1+.03,.05]]){quad([[f,rm+k*hw2,y-.28],[f,rm+k*hw2,y+.03],[f,rm,y+.03+rise],[f,rm,y-.28+rise]],0xa63a2c);quad([[f-g,rm+k*hw2,y+.03],[f+g,rm+k*hw2,y+.03],[f+g,rm,y+.03+rise],[f-g,rm,y+.03+rise]],0xa63a2c)}
   b((f0+f1)/2,rm+k*(hw2+.04),y-.05,f1-f0,.12,.12,ROD2)}
  b((f0+f1)/2,rm,y+rise+.03,f1-f0,.12,.26,TEGEL2)}
 const RM=2.25,TW=5.7,RISE=4.3,T0=M0-.35,T1=M1+.35;tak(T0,T1,RM,TW,HM,RISE);tak(M1,W1+.35,-2.7,5.1,HW,3)
 // gavelfönstren på övervåningen och det runda längst upp
 for(const r of [.9,3.6])win(true,T0,r,3.55,4.75,1,-1);win(true,T1,5.1,3.45,4.2,.75,1);win(true,T1,2.5,3.6,4.8,1.35,1)
 for(const [f,k] of [[T0,-1],[T1,1]]){cyl(f+k*.03,RM,6,.42,.06,VITT,0,PI/2);cyl(f+k*.06,RM,6,.33,.06,0x4f6b7a,0,PI/2);b(f+k*.1,RM,6,.03,.66,.05,VITT);b(f+k*.1,RM,6,.03,.05,.66,VITT)}
 win(true,W1+.35,-2.7,3.55,4.75,1,1)
 // två putsade tegelskorstenar, ett svart rökrör och en liten röd huv
 for(const f of [-4.3,-1.7]){b(f,RM,HM+RISE+.35,.85,1.3,.85,PUTS);b(f+.2,RM+.43,HM+RISE+.4,.3,.2,.01,0xb0674f);b(f-.2,RM-.43,HM+RISE+.6,.25,.2,.01,0xb0674f);b(f,RM,HM+RISE+.96,1.02,.12,1.02,ROD);b(f,RM,HM+RISE+1.14,.7,.24,.7,ROD)}
 b(3.6,-2.9,HW+3.4,.45,1.3,.45,0x35383d);b(3.6,-2.9,HW+4.1,.55,.1,.55,0x35383d);b(7.4,.3,HW+1.75,.42,.9,.42,ROD);b(7.4,.3,HW+2.24,.54,.1,.54,ROD2)
 // takkupan mot söder och den stora mot sjön, med balkong över glasrummet
 {const f=-6.9,rf=RM+4.1;b(f,(rf+RM+1)/2,HM+1.85,2.3,2,rf-RM-1,ROD);roof(f,(rf+RM)/2+.1,HM+2.8,rf-RM+.5,2.9,.95,0,0,TEGEL,ROD,PI/2);win(false,rf,f,HM+1.15,HM+2.5,1.1,1)}
 {const f=-1.6;b(f,(MR0+RM-1)/2,HM+1.25,3.2,2.9,RM-1-MR0,ROD);roof(f,(MR0+RM)/2-.1,HM+2.65,RM-MR0+.6,3.9,1.3,0,0,TEGEL,ROD,PI/2);win(false,MR0,f,HM-.1,HM+2.05,1.5,-1)
  for(const u of [-1.15,1.15])b(f+u,MR0-.1,HM+1.5,.12,.22,.16,0xffe2a8)
  const m=(E0+M1)/2,l=M1-E0;b(m,(WR0+MR0)/2-.1,HE+.06,l+.1,.14,MR0-WR0+.3,0x5d6066);b(m,WR0-.25,HE+.02,l+.1,.2,.1,VITT)
  for(let u=E0+.08;u<M1;u+=.16)b(u,WR0-.2,HE+.6,.12,.9,.03,VITT);for(let r=WR0-.1;r<MR0-.1;r+=.16)b(E0+.02,r,HE+.6,.03,.9,.12,VITT);b(m,WR0-.2,HE+1.08,l+.1,.06,.12,VITT);b(E0+.02,(WR0+MR0)/2,HE+1.08,.12,.06,MR0-WR0,VITT)
  for(const u of [-3.4,.4]){b(u,WR0-.36,HE+1,1,.18,.2,0x8a6a48);s(u,WR0-.36,HE+1.16,.9,.25,.3,0xd86a7a)}}

 // ---- farstun: glasad mot söder, vita dörrar mot öster
 const P0=-8.2,P1=-5.6,PR=9.5
 golv(P0,MR1,P1,PR);ut(P0,PR,P1,PR,2.35,[[-7.9,-5.9,.85,2.05]],1);ut(P0,MR1,P0,PR,2.35,[],-1);wall(P1,MR1,P1,PR,2.35,ROD,[[7.72,8.72,0,2.1]],VAGG,1,V)
 roof((P0+P1)/2,(MR1+PR)/2+.1,2.32,2.5,P1-P0+.6,.75,0,0,TEGEL,ROD,PI/2);b(P1+.06,9.02,1.05,.08,2.05,.5,VITT);solid(P1,9.02,.2,.5)
 door(P1,7.74,false,.96,2.08,VITT,1).las=h.namn
 const steg=(f,r,du,dv,w)=>{const g=ground(f+du*1.3,r+dv*1.3),R=max(.9,min(3,-g*2.6)),gh=ground(f+du*R,r+dv*R)+.02,N=max(2,ceil(-gh/.17));pad(f+du*R/2,r+dv*R/2,R,w,0,gh,du?0:PI/2);for(let i=0;i<N;i++){const t=R*(i+.5)/N;b(f+du*t,r+dv*t,gh*(i+.5)/N-.08,du?R/N+.03:w,.16,du?w:R/N+.03,0x9a9a97)};return R}
 steg(P1,8.22,1,0,1.2)
 door(-1.6,WR0,true,1,2.12,VITT,1).las=h.namn   // altandörren i glasrummet
 // gula dörren i vinkeln: här börjar ägaren
 door(3,WR1,true,1,2.12,GUL,-1).las=h.namn
 {const R=steg(3.5,WR1,0,1,1.3);(D.hem||={})[h.namn]=[...S.P(3.6,WR1+R+1),-PI/2]}
 sign(h.namn,4.95,WR1+.13,2.45,1.3,.24,0,'#ffffff','#1b1d21')
 for(const f of [-4.3,-2.2])b(f,MR1+.2,2.1,.14,.26,.16,VITT)
 {const q=[[2.95,WR1+.2,2.1],[2.55,WR1+1,2.55],[2.55,WR1+1,2.05],[2.95,WR1+.2,1.6]];quad(q,0x1f5fa8);quad([...q].reverse(),0x1f5fa8);b(2.75,WR1+.6,2.08,.03,.1,.9,0xf6c928)}
 // uteplatsen i vinkeln, värmepumpen på gaveln
 for(const f of [4.9,6.8]){const g=ground(f,6);b(f,6,g+.42,.55,.08,.55,KORG);b(f,6.27,g+.68,.55,.5,.06,KORG);for(const u of [-.22,.22])for(const v of [-.2,.2])b(f+u,6+v,g+.2,.04,.4,.04,KORG)}
 {const f=5.85,r=6.3,g=ground(f,r);cyl(f,r,g+1.1,.03,2.2,0xe8e2d2);cyl(f,r,g+.06,.22,.12,0x777777);roof(f,r,g+2,1.7,1.7,.4,.85,.85,VITT);solid(f,r,.2,.2);cyl(2.95,5,ground(2.95,5)+.2,.17,.4,0x2f56a0);s(2.95,5,ground(2.95,5)+.6,.4,.45,.4,0x4c8a3c)}
 b(W1+.45,-1.2,.35,.6,.9,1.5,0xeceae2);for(let i=0;i<6;i++)b(W1+.76,-1.2,.02+i*.13,.02,.05,1.4,0xc9c6bc);solid(W1+.45,-1.2,.6,1.5)

 // ---- innerväggar
 const iv=(f0,r0,f1,r1,hal=[])=>wall(f0,r0,f1,r1,CH,VAGG,hal,null,1,.12)
 iv(-5.2,MR0+.1,-5.2,3.9,[[-1,0,0,2.1,'open'],[1.6,3.4,0,2.2,'open']]);iv(-5.2,3.9,-5.2,MR1-.1)
 iv(M0+.1,1.2,-5.2,1.2);iv(-6.9,1.2,-6.9,3.9);iv(M0+.1,3.9,-5.2,3.9,[[-9.3,-8.4,0,2.1,'open'],[-6.7,-5.5,0,2.2,'open']])
 iv(-5.2,3.9,-1.2,3.9,[[-4.9,-4,0,2.1,'open']]);iv(-1.2,3.9,-1.2,MR1-.1)
 const mob=(f,r,w,d,hh,c)=>{b(f,r,hh/2,w,hh,d,c);solid(f,r,w,d)}
 const sang=(f,r,k)=>{mob(f,r,1.6,2,.42,EK);b(f,r,.5,1.5,.18,1.85,BADD);b(f,r+k*.75,.64,1.3,.12,.36,VIT);b(f,r+k*1.02,.6,1.6,1.1,.08,EK);b(f,r-k*.3,.61,1.54,.06,1.2,TYG)}
 const stol=(f,r,u,v,c)=>{b(f,r,.45,.42,.05,.42,c);b(f+u*.2,r+v*.2,.72,u?.05:.42,.5,v?.05:.42,c);b(f,r,.22,.06,.44,.06,c)}
 // hall, badrum och de två sovrummen
 mob(-9.45,5.6,.6,1.8,2.1,VIT);b(-7,5.6,.012,1.4,.02,2.2,0x55606a);mob(-5.5,6.6,.4,1.1,.45,EK)
 b(-8.35,2.55,.012,2.8,.02,2.6,0x9aa3a6);b(-7.45,1.8,.05,.9,.08,.95,VIT);b(-7.92,1.8,1,.03,1.9,.95,0xbfd6de);solid(-7.45,1.8,.95,1);mob(-9.5,1.75,.5,.8,.85,VIT);b(-9.75,1.75,1.5,.03,.7,.6,0xc4d6dd);b(-9.35,3.3,.21,.55,.42,.4,VIT);b(-9.62,3.3,.6,.2,.42,.45,VIT);solid(-9.45,3.3,.7,.5)
 sang(-7.6,.05,1);mob(-9.4,.6,.6,1,2,VIT);mob(-5.6,-2.2,.45,1,.85,EK)
 sang(-2.3,6.2,1);mob(-4.75,5.9,.55,1.6,2.05,VIT)
 // vardagsrummet med kakelugn, glasrummet med matbord
 mob(-2.2,3.35,2.5,.85,.42,TYG);b(-2.2,3.7,.66,2.5,.5,.18,TYG);for(const u of [-1,1])b(-2.2+u*1.17,3.35,.5,.18,.3,.85,TYG)
 b(-2.2,1.6,.012,3,.02,2.2,0x8f3b32);mob(-2.2,1.7,1.1,.7,.42,EK);mob(-2.2,-.6,1.8,.4,.5,EK);b(-2.2,-.6,1.02,1.4,.75,.07,SKARM)
 cyl(-4.65,.75,1.2,.4,2.4,0xe9ece6);for(const y of [.1,1.25,2.35])cyl(-4.65,.75,y,.45,.09,0xcfd6cd);b(-4.24,.75,.6,.03,.42,.36,0xb08a3e);solid(-4.65,.75,.8,.8)
 {const f=-1.6,r=-4.9;b(f,r,.74,2.6,.06,1,EK);solid(f,r,2.5,.9);for(const u of [-1.15,1.15])for(const v of [-.38,.38])b(f+u,r+v,.36,.08,.72,.08,EK);for(const u of [-.8,0,.8])for(const v of [-1,1])stol(f+u,r+v*.75,0,v,0x2f3338)}
 // trappan upp, i hörnet mot gaveln
 for(let i=0;i<9;i++)b(-.95+i*.32,6.75,.14+i*.28,.34,.06,1.1,EK);b(.4,6.18,1.3,3,.05,.05,VIT);solid(.4,6.75,3,1.15);mob(2.2,2.7,.45,1.1,1.9,EK)
 // köket i flygeln: bänk mot öster, köksö och bord vid fönstret mot sjön
 mob(8.48,-1.6,.62,4.6,.9,VIT);b(8.46,-1.6,.92,.68,.05,4.64,SVART);b(8.46,-2.75,.95,.45,.02,.7,0xb8bec4);b(8.46,-.8,.95,.5,.02,.6,0x55585e);b(8.65,-.2,1.75,.34,.65,1.6,VIT);mob(8.45,1.35,.7,.75,1.95,0xd8dbde)
 mob(6.2,-1.4,.9,2,.9,VIT);b(6.2,-1.4,.92,1,.05,2.1,EK);for(const v of [-.5,.5]){cyl(5.4,-1.4+v,.62,.18,.06,EK);cyl(5.4,-1.4+v,.3,.03,.6,SVART)}
 {const f=5.7,r=-5.5;b(f,r,.74,1.9,.05,.95,EK);solid(f,r,1.8,.85);for(const u of [-.85,.85])for(const v of [-.36,.36])b(f+u,r+v,.36,.07,.72,.07,EK);for(const u of [-.5,.5])for(const v of [-1,1])stol(f+u,r+v*.7,0,v,VIT)}
 for(const [f,r] of [[-7.4,5.6],[-7.5,-.9],[-8.3,2.5],[-6,2.5],[-3.2,5.6],[-2,1.5],[1,3],[-1.6,-5],[5.8,-4.8],[5.8,-.6],[-6.9,8.4]]){const y=r>7.6?2.2:CH;b(f,r,y-.07,.4,.06,.4,0xfff0c8);light(f,r,y-.35,0xffe2b8,.8)}

 // ---- altanen mot sjön i två plan med poolen
 {const D0=-9.9,D1=3,R1=-10.9,R2=-20.3,Y1=-.03,Y2=-.42,g=min(ground(D0,R2),ground(D1,R2),ground(D1,R1),ground(D0,MR0))-.15
  const dack=(f0,r0,f1,r1,y)=>{b((f0+f1)/2,(r0+r1)/2,y-.08,f1-f0,.16,r1-r0,TRA);for(let f=f0+.2;f<f1;f+=.28)b(f,(r0+r1)/2,y+.004,.02,.01,r1-r0,TRA2)}
  const under=(f0,r0,f1,r1,y)=>{b((f0+f1)/2,(r0+r1)/2,(g+y)/2,f1-f0-.12,y-g,r1-r0-.12,PLANK)
   for(let h2=g+.2;h2<y;h2+=.2){b((f0+f1)/2,r0+.05,h2,f1-f0-.1,.02,.02,PLANK2);b(f0+.05,(r0+r1)/2,h2,.02,.02,r1-r0-.1,PLANK2);b(f1-.05,(r0+r1)/2,h2,.02,.02,r1-r0-.1,PLANK2)}}
  under(D0,R1,D1,WR0-.12,Y1-.16);under(D0,WR0-.12,E0-.12,MR0-.12,Y1-.16);dack(D0,R1,D1,WR0-.1,Y1);dack(D0,WR0-.1,E0-.1,MR0-.1,Y1)
  pad((D0+D1)/2,(R1+WR0-.1)/2,D1-D0,WR0-.1-R1,Y1);pad((D0+E0-.1)/2,(WR0+MR0-.2)/2,E0-.1-D0,MR0-WR0,Y1)
  // pooldäcket: ett hål i mitten med vatten
  const p0=-7.6,p1=.4,q0=-18,q1=-13.6;under(D0,R2,D1,R1,Y2-.6)
  for(const [a0,c0,a1,c1] of [[D0,R2,p0,R1],[p1,R2,D1,R1],[p0,R2,p1,q0],[p0,q1,p1,R1]])dack(a0,c0,a1,c1,Y2);pad((D0+D1)/2,(R2+R1)/2,D1-D0,R1-R2,Y2)
  b((D0+D1)/2,R2+.03,Y2-.4,D1-D0,.8,.06,PLANK);for(const f of [D0+.03,D1-.03])b(f,(R1+R2)/2,Y2-.4,.06,.8,R1-R2,PLANK)
  b((p0+p1)/2,(q0+q1)/2,Y2-.3,p1-p0,.3,q1-q0,0x35b4d8);for(const r of [q0,q1])b((p0+p1)/2,r,Y2+.03,p1-p0+.4,.07,.3,0xe6e6e2);for(const f of [p0,p1])b(f,(q0+q1)/2,Y2+.03,.3,.07,q1-q0+.4,0xe6e6e2);solid((p0+p1)/2,(q0+q1)/2,p1-p0,q1-q0)
  for(const r of [-15.2,-15.8])cyl(p1,r,Y2+.35,.03,.8,0xd8dcdf)
  // trappsteget mellan planen och räcken med rep mellan stolparna
  b(-3.2,R1-.2,Y2+.1,6.4,.2,.4,TRA);pad(-3.2,R1-.3,.6,6.4,Y2,Y1,PI/2)
  const rep=(f0,r0,f1,r1,y)=>{const l=hypot(f1-f0,r1-r0),N=max(1,round(l/1.9)),lf=f0!==f1;for(let i=0;i<=N;i++){const f=f0+(f1-f0)*i/N,r=r0+(r1-r0)*i/N;b(f,r,y+.5,.1,1,.1,PLANK);if(i<N)for(const top of [.92,.55])for(let j=0;j<6;j++){const t=(j+.5)/6,e=l/N/6+.03;b(f+(f1-f0)/N*t,r+(r1-r0)/N*t,y+top-.6*t*(1-t),lf?e:.04,.06,lf?.04:e,VITT)}};solid((f0+f1)/2,(r0+r1)/2,lf?l:.12,lf?.12:l)}
  rep(D0+.1,R2+.1,D1-.1,R2+.1,Y2);rep(D0+.1,R2+.1,D0+.1,R1,Y2);rep(D1-.1,R2+.1,D1-.1,-13,Y2);rep(D0+.1,R1+.05,-6.6,R1+.05,Y1);rep(.2,R1+.05,D1-.1,R1+.05,Y1);rep(D1-.1,R1+.05,D1-.1,WR0-.2,Y1);rep(D0+.1,R1,D0+.1,MR0-.2,Y1)
  // trappan ner till gräset
  {const r=-12,gh0=ground(D1+2,r),R=max(1,min(4,(Y2-gh0)*2.4)),gh=ground(D1+R,r)+.02,N=max(2,ceil((Y2-gh)/.17));pad(D1+R/2,r,R,1.5,Y2,gh);for(let i=0;i<N;i++)b(D1+R*(i+.5)/N,r,Y2+(gh-Y2)*(i+.5)/N-.07,R/N+.03,.14,1.5,TRA)}
  // möbler: soffor och matbord på övre planet, parasoller, solstolar och badflamingon vid poolen
  mob(-8.6,-5.6,.9,2.6,.45,0x8d8375);b(-8.95,-5.6,.65,.2,.5,2.6,0x8d8375);b(-8.55,-5.6,.5,.75,.14,2.4,0xe8e2d4);mob(-7,-5.6,.8,1.1,.4,0x8d8375)
  b(1.3,-9.3,.72,1.8,.05,.9,TRA2);solid(1.3,-9.3,1.7,.8);for(const u of [-.75,.75])b(1.3+u,-9.3,.36,.07,.7,.7,TRA2);for(const u of [-.45,.45])for(const v of [-1,1])stol(1.3+u,-9.3+v*.68,0,v,0x3a3d42)
  for(const [f,r,y] of [[-6.3,-9.6,Y1],[-.6,-10,Y1]]){cyl(f,r,y+1.25,.04,2.5,0xe8e6e0);roof(f,r,y+2.3,3,3,.6,1.5,1.5,VITT);b(f,r,y+.05,.6,.1,.6,0x55585c);solid(f,r,.25,.25)}
  for(const f of [-6,-4.2]){b(f,-19.1,Y2+.3,.65,.07,1.5,0x2f4f8c);for(const u of [-.2,.05,.3])b(f+u-.05,-19.1,Y2+.34,.1,.01,1.5,VITT);b(f,-19.75,Y2+.6,.65,.65,.07,0x2f4f8c);solid(f,-19.2,.65,1.5)}
  b(-8.8,-16,Y2+.2,1.3,.4,2.4,0x2b74d6);s(-1.2,-14.8,Y2+.08,1.3,.35,1.3,0xf6a6c0);s(-1.2,-15.2,Y2+.5,.22,.7,.22,0xf8f4f4);for(const [f,r,y] of [[-9.3,-11.6,Y2],[2.3,-19.6,Y2],[2.3,-14,Y2]]){cyl(f,r,y+.22,.2,.44,0x33363a);s(f,r,y+.8,.5,.8,.5,0x4d8a44)}}

 // ---- gården mot vägen: grus, uppfart, uthus och carport
 const platta=(f,r,w,d,c)=>{for(let i=0;i<w;i++)for(let j=0;j<d;j++){const g=(u,v)=>[f-w/2+u,r-d/2+v,ground(f-w/2+u,r-d/2+v)+.03];quad([g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1)],c)}}
 platta(2,8.5,16,7,GRUS);platta(5.6,3.6,6,3,GRUS)
 {const e=D.entries[n?.access];if(e){e[0]=[326,-114.4];e[1]=[349.5,-108.4];e[2]=3.4;e.oppen=true}(D.bilruta||={})[h.namn]=[330.6,-113.2,.25]}
 for(const [f0,r0,f1,r1] of [[-9.5,5,-9.5,12]])for(let r=r0;r<r1;r+=.9)s(f0-1.6,r,ground(f0-1.6,r)+.7,1.3,1.9,1.3,0x3f6d33)
 {const [u,v]=[340.54,-120.63],a2=-1.6096+PI/2,[l2,h2]=K.span(D,u,v,a2,5.6,7.4),q=K.site(u,v,a2,h2+.05,D)   // det röda uthuset i två delar med lutande tak
  for(const [r,d,hh] of [[-1.9,3.4,2.5],[1.7,3.8,2.1]]){q.b(0,r,hh/2-.15,4.6,hh+.3,d,ROD);q.solid(0,r,4.6,d);for(let f=-2.2;f<2.3;f+=.3)for(const k of [-1,1])q.b(f,r+k*(d/2+.01),hh/2,.05,hh,.02,ROD2)
   for(let v2=-d/2+.15;v2<d/2;v2+=.3)q.b(-2.31,r+v2,hh/2,.02,hh,.05,ROD2);for(const f of [-2.3,2.3])for(const k of [-1,1])q.b(f,r+k*d/2,hh/2,.16,hh,.16,VITT)
   const k=[[-2.6,r-d/2-.25,hh+.45],[2.6,r-d/2-.25,hh],[2.6,r+d/2+.25,hh],[-2.6,r+d/2+.25,hh+.45]];q.quad(k,0x8b8f92);q.quad([...k].reverse(),0x8b8f92);q.b(-2.6,r,hh+.35,.08,.2,d+.5,VITT)}
  q.b(-2.33,1.7,1,.05,1.9,.95,ROD2);q.b(-2.7,-1.8,.25,.35,.4,1.2,0x7d766d);q.s(-2.7,-1.8,.55,.4,.35,1.1,0x5c9340)}
 {const a2=-2.4836+PI,[u,v]=[335,-104.24],[l2,h2]=K.span(D,u,v,a2,8.6,8),q=K.site(u,v,a2,h2+.04,D),HC=2.3   // den vita carporten, öppen mot vägen
  q.b(0,0,(l2-h2)/2-.03,8.4,h2-l2+.05,7.8,0x6d6e70);q.pad(0,0,8.4,7.8,0);q.wall(-4,-3.6,-4,3.6,HC,VITT,[],null,-1,.14);q.wall(-4,-3.6,1.2,-3.6,HC,VITT,[],null,-1,.14);q.wall(-4,3.6,-1.5,3.6,HC,VITT,[],null,1,.14)
  for(const [f,r] of [[4,-3.6],[4,0],[4,3.6],[1.2,3.6]]){q.b(f,r,HC/2,.16,HC,.16,VITT);q.solid(f,r,.2,.2)}q.b(4,0,HC-.12,.2,.3,7.4,VITT)
  q.roof(0,0,HC,9.2,8.6,1.35,0,0,0x3b3e44,VITT);for(const k of [-1,1])for(let f=-4.4;f<4.5;f+=.4)q.quad([[f,k*4.3,HC+.02],[f+.1,k*4.3,HC+.02],[f+.1,0,HC+1.37],[f,0,HC+1.37]],0x2c2f34)
  q.sign('Strandv. 1B',4.65,1.9,HC+.32,1.2,.24,1,'#f3f1ea','#1b1d21');q.b(-3.5,-2.6,.55,.7,1.1,.7,0x2c6b45);q.solid(-3.5,-2.6,.7,.7);q.b(-3.4,1.6,.35,.8,.5,.7,0xc3282a);q.b(-3,1.6,.35,.3,.7,.9,0x8e1c1e);q.solid(-3.3,1.6,1,.9);q.s(-3.75,0,1.7,.5,.35,2.8,0x1d1f22)
  q.b(4.7,-4.4,.5,.4,1,.4,0xb9b5ab);q.b(4.7,-4.4,1.08,.55,.2,.55,0xa9a59b);q.s(4.7,-4.4,1.35,.6,.45,.6,0x8d7fc0);q.solid(4.7,-4.4,.5,.5)}

 // ---- tomten: trädraden i öster, gärdsgård mot grannen, rabatten med fontänen, gungorna
 for(const [u,v,t] of [[342.5,-130.5,9],[339.5,-138.5,10],[334,-151,9.5],[329,-157.5,11],[322.5,-164.5,10],[316.5,-171,10.5],[310,-177,9]])D.trees.push([u,v,t])
 {let p=[305.2,-113];for(const q of [[305,-134],[305,-156],[297.5,-165.7]]){const l=hypot(q[0]-p[0],q[1]-p[1]),N=round(l/4);for(let i=0;i<N;i++)D.fences.push([[p[0]+(q[0]-p[0])*i/N,p[1]+(q[1]-p[1])*i/N],[p[0]+(q[0]-p[0])*(i+1)/N,p[1]+(q[1]-p[1])*(i+1)/N],1]);p=q}}
 {const f=8.5,r=-19,g=ground(f,r);cyl(f,r,g+.08,1.6,.3,0x9b9890);cyl(f,r,g+.16,1.45,.2,0x4a7a34);cyl(f,r,g+.55,.1,.8,0xe8e6df);cyl(f,r,g+.98,.4,.1,0xe8e6df);solid(f,r,1,1)}
 {const f=-11,r=-27,g=ground(f,r);for(const u of [-1.4,1.4])for(const v of [-.5,.5])b(f+u,r+v*.6,g+.95,.07,2,.07,0x2f7a4a);b(f,r,g+1.95,2.9,.07,.07,0x2f7a4a);for(const u of [-.6,.6]){for(const v of [-.18,.18])b(f+u+v,r,g+1.2,.015,1.45,.015,0x888888);b(f+u,r,g+.48,.45,.05,.2,0x2b74d6)}}

 // ---- badplatsen: trädäck med bastustuga, loungesoffa och solsegel, ett steg ner till bryggan
 {const u=291.5,v=-174,a2=-2.52,[l2,h2]=K.span(D,u,v,a2,9,10),yb=h2+.08,q=K.site(u,v,a2,yb,D),J=1-yb,B0=4.5,B1=8.4,B2=23,SJO=-1.8-yb
  const dack=(f0,r0,f1,r1,y)=>{q.b((f0+f1)/2,(r0+r1)/2,y-.08,f1-f0,.16,r1-r0,TRA);for(let r=r0+.2;r<r1;r+=.28)q.b((f0+f1)/2,r,y+.004,f1-f0,.01,.02,TRA2);q.b((f0+f1)/2,r0,y-.14,f1-f0,.26,.06,PLANK);q.b((f0+f1)/2,r1,y-.14,f1-f0,.26,.06,PLANK)}
  q.b(0,0,(l2-yb)/2-.2,8.8,yb-l2+.1,9.8,PLANK2);dack(-4.5,-5,B0,5,0);q.pad(0,0,9,10,0);q.b(B0,0,-.14,.06,.26,10,PLANK)
  // ingång från gräset
  {const g=q.ground(-6.5,-2),R=max(.8,min(3,-g*2.4)),gh=q.ground(-4.5-R,-2)+.02;q.pad(-4.5-R/2,-2,R,2.4,gh,0);const N=max(1,ceil(-gh/.18));for(let i=0;i<N;i++)q.b(-4.5-R*(i+.5)/N,-2,gh*(i+.5)/N-.08,R/N+.03,.16,2.4,TRA)}
  // trappan ner och den långa bryggan
  const N=max(2,ceil(-J/.18));q.pad((B0+B1)/2,0,B1-B0,6,0,J);for(let i=0;i<N;i++)q.b(B0+(B1-B0)*(i+.5)/N,0,J*(i+.5)/N-.09,(B1-B0)/N+.03,.18,6,TRA)
  dack(B1,-3,B2,3,J);q.pad((B1+B2)/2,0,B2-B1,6,J);q.b(B2,0,J-.14,.06,.26,6,PLANK);for(let f=B1+.6;f<B2;f+=3.4)for(const r of [-2.7,2.7])q.cyl(f,r,(SJO+J)/2,.13,J-SJO,PLANK2)
  for(let f=B1+1;f<B2;f+=2.4)for(const r of [-2.8,2.8])q.cyl(f,r,J+.015,.07,.03,0xffe2a0);for(const r of [-1.8,0,1.8])q.cyl(B2-.4,r,J+.2,.06,.4,0x3a3d42)
  // bastustugan
  {const f=-2.7,r=3.1,w=3,d=3.4,H=2.1,BR=0x8a5a34;q.b(f,r,H/2,w,H,d,BR);q.solid(f,r,w,d);for(let y=.15;y<H;y+=.17){q.b(f,r-d/2-.01,y,w,.02,.02,0x6b4426);q.b(f+w/2+.01,r,y,.02,.02,d,0x6b4426)}
   q.roof(f,r,H,d+.7,w+.8,.8,0,0,0x3a3d42,BR,PI/2);for(const k of [-1,1])q.quad([[f+k*(w/2+.4),r-d/2-.37,H-.1],[f+k*(w/2+.4),r-d/2-.37,H+.1],[f,r-d/2-.37,H+.9],[f,r-d/2-.37,H+.7]],VITT)
   q.b(f+w/2+.03,r-.6,.98,.06,1.95,.85,VITT);q.win(true,f+w/2,r+.85,.95,1.7,.8,1);q.win(false,r-d/2,f,.9,1.75,.8,-1)}
  // soffgruppen, solseglet och krukorna
  q.b(-3.6,-3.6,.22,.9,.44,2.4,0xb9b3a8);q.b(-4,-3.6,.6,.18,.5,2.4,0xb9b3a8);q.b(-3.5,-3.6,.5,.75,.14,2.2,VITT);q.solid(-3.6,-3.6,.95,2.4);q.b(-1.9,-4.4,.22,2.2,.44,.9,0xb9b3a8);q.b(-1.9,-4.8,.6,2.2,.5,.18,0xb9b3a8);q.b(-1.9,-4.35,.5,2,.14,.75,VITT);q.solid(-1.9,-4.4,2.2,.9);q.b(-1.9,-2.9,.22,.9,.44,.7,0xb9b3a8);q.solid(-1.9,-2.9,.9,.7)
  q.cyl(2,3.4,.35,.95,.6,0xb9b3a8);q.s(2.3,3.5,.95,1.9,1.5,1.9,0xe6e1d6);q.solid(2,3.4,1.7,1.7)
  for(const [f,r] of [[-4.2,-.6],[3.9,-4.6],[3.9,1]]){q.cyl(f,r,1.35,.08,2.7,0xc8944f);q.solid(f,r,.2,.2)}{const k=[[-4.2,-.6,2.6],[3.9,-4.6,2.5],[3.9,1,2.6]];q.quad([...k,k[2]],0xe2e4e6);q.quad([k[2],k[1],k[0],k[0]],0xe2e4e6)}
  for(const [f,r] of [[3.9,-2.6],[3.9,4.4]]){q.cyl(f,r,.25,.33,.5,0x6b4a30);q.s(f,r,.62,.7,.45,.7,0x7a68b8);q.solid(f,r,.6,.6)}
  {const k=[[.0,3,2.9],[0,2.1,2.9],[0,2.1,2.35],[0,3,2.35]].map(([f,r,y])=>[-.9,r-.6,y-.2]);q.quad(k,VITT);q.quad([...k].reverse(),VITT);q.b(-.9,2.3,2.42,.03,.12,.9,0x2456a6);q.b(-.9,2.65,2.42,.03,.55,.12,0x2456a6);q.b(-.95,2.95,2.2,.04,1.2,.04,VITT)}}   // finska flaggan
}
