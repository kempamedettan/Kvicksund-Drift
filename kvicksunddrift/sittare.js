// William 0.150: folk som sitter och äter. Glass på Odd Jenny's uteservering och på bänkarna vid Pottskär, mat på
// Kvicksundsgrillen. Varje plats är {x,z,y (sitsens höjd), yaw (dit de tittar), vad}. Gubbarna byggs först när man kommer nära.
const {cos,sin,hypot,PI,max,min}=Math
const GLASS=['Den här glassen smälter snabbare än jag hinner äta.','Odd Jenny’s har Mälardalens bästa glass.','Päron eller lakrits? Jag tog båda.','Två kulor räcker aldrig.','Mmm, polkagris!','Akta måsarna, de snor allt.','Jag tar en till sen. Säg inget hemma.']
const BAD=['Vattnet är 14 grader. Perfekt.','Har du doppat dig än?','Pottskär slår Medelhavet.','Vi sitter kvar tills solen går ner.','Glass först, bad sen.']
const MAT=['Kebabtallriken här är oslagbar.','Mer sås!','Hörde du smällen på 56:an?','Halv special med räksallad, tack.','Vi åker hit varje fredag.','Pizzan är större än bordet.','Har du smakat pommesen?','Parkera lite snällare nästa gång.']
const PIR=['Vilken utsikt, va?','Någon borde fixa det där bordet.','Ser du bron öppna sig?']
const STAD=['Har du sett vad bensinen kostar?','Nej men tjena! Länge sen.','Det kör som galningar här numera.','Ses vi på Papa Jun sen?','Jag skulle bara köpa mjölk.','Hörde du att bron fastnade igen?','Mina barn vill bara åka elsparkcykel.']
const TAG=['Tåget är sent. Igen.','Går det här till Eskilstuna?','Ersättningsbuss, sa de.','Fem minuter till, står det.']
const SKOLA=['Vi har prov på måndag.','Slöjden är bäst.','Var håller alla hus?']
const GOLF=['Tre putt på nian. Igen.','Bollen ligger i vattnet nu.','Vinden var emot mig på varje hål.']
export function sittare({T,D,person,speak,heightAt}){
 const S=[]
 const ram=(x,z,a)=>({P:(f,r)=>[x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r],a,y:heightAt(D,x,z)})
 // riktning: 'r' = utåt i ramens r-led, 'f' = längs f. d = ±1
 const satt=(R,f,r,h,led,d,vad,prat)=>{const [x,z]=R.P(f,r),a=R.a,dx=led==='r'?-sin(a)*d:cos(a)*d,dz=led==='r'?cos(a)*d:sin(a)*d;S.push({x,z,y:R.y+h,yaw:Math.atan2(dx,dz),vad,prat})}
 // Odd Jenny's: tre runda bord med två stolar var (cafe() i world.js)
 {const M=ram(127.36,-214.68,1.7375);for(const [f,js] of [[-4,[-1,1]],[0,[1]],[4,[-1,1]]]){const [x,z]=M.P(f,8),C=ram(x,z,1.81);for(const j of js)satt(C,0,j*.88,.525,'r',-j,'glass',GLASS)}}
 // Pottskärs och Sandas bänkar, och bänkarna i Tegelviken
 for(const [x,z,a,l] of [[-592,-184,0,[-.55,.5]],[-600,-166,PI,[-.45,.55]],[-1562,-2167,.43,[.3]],[-1533,-2142,.56,[-.5,.45]],[954,231,-.21,[.4]],[1010,253,0,[-.5,.5]]])for(const f of l)satt(ram(x,z,a),f,.02,.55,'r',1,'glass',x<0?BAD:GLASS)
 // Kvicksundsgrillen: altanen, tälten och borden inne vid fönstren
 {const G=ram(-268.99,-1061.89,-.124)
  for(const [f,ks] of [[0,[-1,1]],[3.3,[1]]])for(const k of ks)satt(G,f+k*1.07,8,.92,'f',-k,'mat',MAT)
  for(const [f,j] of [[8.55,-1],[9.25,1],[12.25,1],[12.95,-1]])satt(G,f,4.6+j*.62,.38+.465,'r',-j,f<9?'mat':f<12.5?'mat':'dricka',MAT)
  for(const [f,r,k] of [[4.65,1.85,1],[5.25,-.95,-1]])satt(G,f,r+k*.62,.38+.52,'r',-k,'mat',MAT)}
 // picknickborden vid Piren
 for(const [x,z,a,f,r] of [[54.1,-237.2,1.95,.3,-1],[57.2,-232.4,2.05,-.4,1],[57.2,-232.4,2.05,.35,-1]])satt(ram(x,z,a),f,r*.68,.465,'r',-r,'dricka',PIR)
 // William 0.151: folk som står och pratar två och två, väntar eller kollar mobilen
 const sta=(x,z,yaw,vad,prat)=>S.push({x,z,y:null,yaw,vad,prat,star:true}),par=(x,z,a,prat)=>{sta(x+sin(a)*.62,z+cos(a)*.62,a+PI,'prata',prat);sta(x-sin(a)*.62,z-cos(a)*.62,a,'prata',prat)}
 par(62.6,-146.9,1.2,STAD);par(64.2,-213.4,.3,STAD);par(18.2,-80,2.2,TAG);par(-262.6,-1048.5,.8,STAD);par(884,190,.5,SKOLA);par(1606,652,2,GOLF);par(1067,2609,1,STAD)
 for(const [x,z,a,p] of [[97.4,-175.2,2.4,STAD],[14.4,-76,1.1,TAG],[21.5,-86,.8,TAG],[-596,-172,-.6,BAD],[-206,-1358,1,STAD],[107,-95,-.8,STAD],[888,193,2.6,SKOLA]])sta(x,z,a,'mobil',p)
 const mat=new Map(),M=c=>{if(!mat.has(c))mat.set(c,new T.MeshLambertMaterial({color:c}));return mat.get(c)}
 const lada=new T.BoxGeometry(1,1,1),kula=new T.SphereGeometry(.5,8,6),kon=new T.ConeGeometry(.5,1,8),ror=new T.CylinderGeometry(.5,.5,1,8)
 const bit=(g,geo,x,y,z,w,h,d,c)=>{const m=new T.Mesh(geo,M(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;g.add(m);return m}
 function sak(vad,i){
  const g=new T.Group()
  if(vad==='glass'){const s=bit(g,kon,0,.02,0,.085,.17,.085,0xd9a35c);s.rotation.x=PI;const F=[0xf3e3b5,0xe88fa5,0x6b4430,0x9fd3b0,0xf6f1e6];bit(g,kula,0,.13,0,.115,.105,.115,F[i%5]);if(i%2)bit(g,kula,0,.205,0,.1,.095,.1,F[(i+2)%5])}
  else if(vad==='mat'){if(i%2){bit(g,kula,0,.075,0,.13,.075,.13,0xc88a45);bit(g,ror,0,.045,0,.135,.02,.135,0x6fa04a);bit(g,ror,0,.026,0,.13,.026,.13,0x5a3423);bit(g,ror,0,0,0,.125,.03,.125,0xc88a45)}
   else{bit(g,lada,0,.03,0,.07,.05,.2,0xd9a45f);bit(g,lada,0,.06,0,.035,.035,.24,0xb1492f);bit(g,lada,0,.078,0,.012,.01,.18,0xf0c22e)}}
  else{bit(g,ror,0,.04,0,.07,.13,.07,[0xc8102e,0xf28a2c,0x2f7d4a][i%3]);bit(g,ror,0,.108,0,.058,.012,.058,0xd8dadd)}
  return g
 }
 function bygg(s,i){
  const r=s.r=person(410+i*3);s.fas=i*1.7
  if(s.star){const y=heightAt(D,s.x,s.z);r.g.position.set(s.x,(globalThis.KVfoot?.(s.x,s.z,y+.4)??y),s.z);r.g.rotation.set(0,s.yaw,0,'YXZ');if(s.vad==='mobil'){s.sak=new T.Group();bit(s.sak,lada,0,0,0,.075,.15,.014,0x16181c);bit(s.sak,lada,0,0,.009,.066,.13,.004,0x9fd0ff);r.arms[1][2].add(s.sak);s.sak.position.set(0,-.34,.07);s.sak.rotation.x=.9}return}
  r.g.position.set(s.x-sin(s.yaw)*.05,s.y+.085-.874*r.g.scale.y,s.z-cos(s.yaw)*.05);r.g.rotation.set(0,s.yaw,0,'YXZ')
  for(const [hip,knee,k] of r.legs){hip.rotation.set(-1.5,0,k*.07);knee.rotation.x=1.48}
  s.sak=sak(s.vad,i);r.arms[1][2].add(s.sak);s.sak.position.set(0,-.36,.05);r.prat=1.75
 }
 let nasta=0,forra=null
 return function tick(P,dt){
  const t=(globalThis.KVM?.now?.()??Date.now())/1000;let bast=null   // Kevin 0.156: alla ser samma tugga
  for(let i=0;i<S.length;i++){const s=S[i],d=hypot(P.x-s.x,P.z-s.z)
   if(d>130){if(s.r)s.r.g.visible=false;continue}
   if(!s.r)bygg(s,i);const r=s.r;r.g.visible=true
   if(d>70)continue
   if(d<6&&P.park&&s!==forra&&(!bast||d<bast.d))bast={s,d}
   if(s.star){const [a1,,e1]=r.arms[1],[a0,,e0]=r.arms[0],g=max(0,sin(t*1.9+s.fas))*max(0,sin(t*.31+s.fas))
    if(s.vad==='mobil'){a1.rotation.set(-.75,0,-.1);e1.rotation.x=-1.25;r.head.rotation.x=.38;a0.rotation.set(0,0,-.05);e0.rotation.x=-.12}
    else{a1.rotation.set(-.95*g,0,.12*g);e1.rotation.x=-.25-.9*g;a0.rotation.set(-.1,0,-.05);e0.rotation.x=-.35;r.head.rotation.x=.06*sin(t*2.3+s.fas)}
    let v=0;if(d<4.5&&s.vad!=='mobil'){v=Math.atan2(P.x-s.x,P.z-s.z)-s.yaw;v=max(-1.1,min(1.1,Math.atan2(sin(v),cos(v))))}
    r.head.rotation.y+=(v-r.head.rotation.y)*min(1,dt*5);r.g.rotation.z=.02*sin(t*.8+s.fas);continue}
   // tar en tugga ungefär var femte sekund
   const c=(t+s.fas)%5.2,k=c<.6?c/.6:c<1.5?1:c<2.1?1-(c-1.5)/.6:0,q=k*k*(3-2*k),[arm,,el]=r.arms[1],[a2,,e2]=r.arms[0]
   arm.rotation.set(-.72-.42*q,0,-.12*q);el.rotation.set(-.95-.95*q,0,0);s.sak.rotation.x=1.67+1.37*q-.25*q
   a2.rotation.set(-.62,0,-.06);e2.rotation.x=-.62
   // tittar på dig när du går förbi, annars omkring sig
   let v=.35*sin(t*.37+s.fas);if(d<7){v=Math.atan2(P.x-s.x,P.z-s.z)-s.yaw;v=max(-1.1,min(1.1,Math.atan2(sin(v),cos(v))))}
   r.head.rotation.y+=(v*(1-q)-r.head.rotation.y)*min(1,dt*5);r.head.rotation.x=.12*q
  }
  if(bast&&t>nasta){nasta=t+6+Math.random()*7;forra=bast.s;bast.s.r.prat=bast.s.star?2.2:1.75;speak(bast.s.r,bast.s.prat[Math.random()*bast.s.prat.length|0],3600)}
 }
}
