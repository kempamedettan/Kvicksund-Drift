// William 0.154: den personliga bilen. Man börjar till fots. Micke är mekanikern man ringer i telefonen: hen kör fram bilen på
// närmaste väg, kliver ur och går därifrån. Vilken bil det är väljer man i garaget (platser.js bygger det, game.js öppnar det).
// P.lost: false = bilen står ute någonstans, 'hemma' = den står i garaget, true = någon har snott den (kostar A.pris).
const FART=15,KLADER=['#e08a1e','#27405e','#22262a','#1c3f7a',null,'0.1','181.86.1.1.0']
// Kevin 0.198: Micke kommer med bilen på flaket på en Mälaren XL (k.xl), lastar av den och kör hem igen. Är bilen själv en Mälaren XL
// eller en lastbil får den inte plats på flaket, och då kör Micke den som förut. Lastbilen skickas som mx, och world.js ritar den (mxRita)
const EGNA=[5,8],BAK=11.34
let A=null,P=null,k=null,fig=null   // k: leveransen {pts,s,hela,v,steg,t}
const mun={g:null,prat:2.15}
const hyp=Math.hypot,sag=t=>{mun.g=fig?.g;if(mun.g)globalThis.KVspeak?.(mun,t,4200)}
// Kevin 0.183: kör jag en annan spelares bil (P.fram) är det ändå min egen bil Micke pratar om
const snodd=()=>(P.fram?P.fram.lost:P.lost)===true
function status(){
 if(k?.xl&&k.steg==='av')return 'Lastar av din bil'
 if(k?.steg==='kor')return 'På väg med bilen · '+Math.max(10,Math.round((k.hela-k.s)/10)*10)+' m kvar'
 if(snodd())return 'Din bil är snodd · ring så fixar Micke en ny'
 if(P.lost)return A.ute()?'Din bil står kvar där du lämnade den':'Din bil står hos Micke'
 if(P.loan?.ride)return 'Mekaniker'
 if(!P.park&&!P.loan&&!P.fram)return 'Du sitter i din bil'
 return 'Mekaniker'
}
// punkten s meter in på rutten
function punkt(s){
 const L=k.pts;let i=1
 for(;i<L.length-1&&s>k.m[i];i++);
 const [x,z]=L[i-1],[u,v]=L[i],l=k.m[i]-k.m[i-1]||1,t=Math.max(0,Math.min(1,(s-k.m[i-1])/l))
 return [x+(u-x)*t,z+(v-z)*t]
}
function stall(s){
 const [x,z]=punkt(s),[u,v]=punkt(Math.min(k.hela,s+5)),[g,h]=punkt(Math.max(0,s-3)),a=Math.atan2(v-h,u-g),q=A.vag(x,z),b=(q?.s.w||6)/2
 const ut=Math.min(1.7,b*.5)+(Math.max(0,b-1.1)-Math.min(1.7,b*.5))*Math.max(0,1-(k.hela-s)/16)   // högra körfältet, och in mot kanten på slutet
 return {x:x-Math.sin(a)*ut,z:z+Math.cos(a)*ut,a,roadId:q&&q.dist<9?q.s.id:-1}
}
// i = vilken av mina bilar hen ska köra fram (William 0.221). Den blir min personliga bil. Utan i: den jag har nu
function ring(i=globalThis.KVGARAGE?.personlig??P.model){
 const samma=!P.fram&&!P.loan&&P.model===i
 if(k?.steg==='kor')return 'Lugn, jag är på väg!'
 if(k?.xl&&k.steg==='av')return 'Jag är ju redan här!'
 const nej=A.upptagen();if(nej)return nej
 if(!P.park)return P.loan||P.fram||P.small?'Kliv ur det du kör först, så kommer jag med din bil.':'Du sitter ju i bilen!'
 if(samma&&!P.lost&&!P.park.gone&&hyp(P.park.x-P.x,P.park.z-P.z)<35)return 'Den står ju precis där borta!'
 const v=A.vag(P.x,P.z);if(!v||v.dist>120)return 'Dit kan jag inte köra. Gå till en väg och ring igen.'
 const pts=nara(v,EGNA.includes(i))
 const m=[0];for(let i=1;i<pts.length;i++)m.push(m[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 const ny=snodd();A.hamta(ny?A.pris:0,i)
 k={pts,m,hela:m.at(-1),s:0,v:8,steg:'kor',t:0,vanta:0}
 if(!EGNA.includes(P.model)){k.xl=true;k.last=true;k.u=k.w=0}
 k.s=k.hela;k.v=0
 P.park={...stall(k.s),level:0,under:false,far:0};k.bil=P.park
 if(k.xl){k.b=stall(k.s);k.bil.flak=true;paFlaket()}
 return ny?'Jag har fixat fram en ny åt dig. Den står precis i närheten!':k.xl?'Jag är redan här! Lastar av den nu.':'Jag är redan här! Den står precis i närheten.'
}
// ---------- Kevin 0.198: Mälaren XL
const bakom=(b,d)=>({x:b.x-Math.cos(b.a)*d,z:b.z-Math.sin(b.a)*d,a:b.a})
function nara(v,ensam){   // William 0.223: hen dyker upp direkt på vägen nära mig, helst bakom ryggen och där det är fritt för både lastbilen och bilen
 const vy=P.a+(P.camA||0)+(P.orbit||0),L=[]
 const bana=(q,a)=>{const p=[[q.x,q.z]];let x=q.x,z=q.z;for(let i=0;i<5;i++){const n=A.vag(x-Math.cos(a)*6,z-Math.sin(a)*6);if(!n||n.dist>4)break;const l=hyp(x-n.x,z-n.z);if(l<3)break;a=Math.atan2(z-n.z,x-n.x);p.unshift([x=n.x,z=n.z])}
  if(p.length<4)return null;return p}
 for(let r=14;r<=62;r+=8)for(let i=0;i<14;i++){const w=vy+Math.PI+(i%2?1:-1)*Math.ceil(i/2)*.45,q=A.vag(v.x+Math.cos(w)*r,v.z+Math.sin(w)*r);if(!q||q.dist>12)continue
  for(const a of [q.a,q.a+Math.PI]){const p=bana(q,a);if(p)L.push([hyp(q.x-P.x,q.z-P.z),q,p])}}
 let bast=null,b0=1e9
 for(const [d,q,p] of L){if(d<9)continue
  const s=(Math.cos(vy)*(q.x-P.x)+Math.sin(vy)*(q.z-P.z))/d,e=d+(s>.35?90:0)
  if(e>=b0)continue
  k={pts:p,m:[0]};for(let i=1;i<p.length;i++)k.m.push(k.m[i-1]+hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));k.hela=k.m.at(-1)
  const b=stall(k.hela),h=bakom(b,ensam?5:BAK);if(A.hinder(b)||A.hinder(h)||hyp(h.x-P.x,h.z-P.z)<5)continue
  b0=e;bast=p}
 k=null
 return bast||[[v.x-Math.cos(v.a)*30,v.z-Math.sin(v.a)*30],[v.x,v.z]]
}
function paFlaket(){const L=globalThis.KVlastLage?.(k.u,k.w)||[0,1.24],b=k.b;Object.assign(k.bil,bakom(b,L[1]));k.bil.roadId=b.roadId;k.bil.level=A.level(k.bil)}
function avlastad(){k.last=false;k.bil.flak=false;const v=A.vag(k.bil.x,k.bil.z);k.bil.roadId=v&&v.dist<9?v.s.id:-1;k.bil.level=A.level(k.bil);A.sparad()}
// vägen hem: följ vägen framåt, så att lastbilen inte vänder genom bilen den nyss lastade av. Bara vid en återvändsgränd vänder den
function framat(){
 const b=k.b,v=A.vag(b.x,b.z);let x=v.x,z=v.z,a=b.a;const L=[[x,z]]
 for(let i=0;i<36;i++){let n=null
  for(const g of [0,.35,-.35,.7,-.7,1.1,-1.1]){const u=x+Math.cos(a+g)*8,w=z+Math.sin(a+g)*8,q=A.vag(u,w);if(!q||q.dist>3)continue
   const c=Math.atan2(q.z-z,q.x-x);if(hyp(q.x-x,q.z-z)<5||Math.cos(c-a)<.35)continue
   n=[q.x,q.z,c];break}
  if(!n)break
  ;[x,z,a]=n;L.push([x,z])}
 return L
}
function hemvag(){
 const b=k.b;let pts=framat()
 if(pts.length<33){   // vägen tog slut eller svängde tvärt: fortsätt på vägnätet, helst framåt
  const [x,z]=pts.at(-1),o=pts.at(-2),a=o?Math.atan2(z-o[1],x-o[0]):b.a;let p0=-1e9,mer=null
  for(let i=0;i<8;i++){const g=a+i*Math.PI/4,q=A.vag(x+Math.cos(g)*210,z+Math.sin(g)*210);if(!q||q.dist>90)continue
   const n=A.nav.path(x,z,q.x,q.z);if(!n||n.len<110||n.len>900)continue
   const L=n.pts.map(p=>[p[0],p[1]]);let j=0;while(j<L.length-1&&hyp(L[j][0]-x,L[j][1]-z)<9)j++
   const p=Math.cos(Math.atan2(L[j][1]-z,L[j][0]-x)-a)*3-n.len/400;if(p>p0){p0=p;mer=L.slice(j)}}
  if(mer)pts=pts.concat(mer)}
 if(pts.length<2)pts.push([b.x+Math.cos(b.a)*40,b.z+Math.sin(b.a)*40])
 const m=[0]
 for(let i=1;i<pts.length;i++)m.push(m[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 Object.assign(k,{pts,m,hela:m.at(-1)+30,s:0,vanta:0,trott:false,v:0,steg:'hem',t:0})
 const f=stall(0);k.off=[b.x-f.x,b.z-f.z,Math.atan2(Math.sin(b.a-f.a),Math.cos(b.a-f.a))]
}
const mot=(n,m,dt,t)=>{const s=dt/t;k[n]+=Math.max(-s,Math.min(s,m-k[n]));return Math.abs(k[n]-m)<1e-6}
const framfor=()=>hyp(P.x-k.b.x-Math.cos(k.b.a)*7.5,P.z-k.b.z-Math.sin(k.b.a)*7.5)<4.2
function gas(dt,vill,stopp){k.v=Math.max(0,k.v+Math.max(-14*dt,Math.min(3*dt,(stopp?0:vill)-k.v)));k.s=Math.min(k.hela,k.s+k.v*dt);k.vanta=stopp?k.vanta+dt:0}
function tickXL(dt){
 // jag tog något annat under tiden: bilen står kvar på marken där den är och Micke kör hem
 if(k.last&&P.park!==k.bil){avlastad();if(fig)fig.g.visible=false;hemvag()}
 if(k.steg==='kor'){
  const kvar=k.hela-k.s;gas(dt,Math.min(FART,Math.sqrt(2*2.6*Math.max(0,kvar))+.35),framfor());k.b=stall(k.s);paFlaket()
  if(fig)fig.g.visible=false
  if(kvar<.4||k.vanta>1.2){k.steg='av';k.t=0;k.v=0;k.f=2.4;k.sagt=false;A.notify('Micke är här med bilen',3)}
  return}
 if(k.steg==='av'){
  k.t+=dt;const b=k.b,q=bakom(b,BAK)
  // Micke går från hytten längs lastbilen till flaket, lastar av, säger något och går tillbaka
  const till=k.klar?2.4:-3,d=till-k.f,gar=Math.abs(d)>.05&&(!k.klar||k.klar>3)
  if(gar)k.f+=Math.sign(d)*Math.min(Math.abs(d),1.7*dt)
  if(k.last&&k.t>.4){
   if(k.u===0&&k.w===0&&hyp(P.x-q.x,P.z-q.z)<3.4){if(!k.bett){k.bett=true;A.notify('Flytta dig från flaket, så att Micke kan lasta av',3)}}
   else if(mot('u',1,dt,1.1)&&mot('w',1,dt,1.5))avlastad()
   if(k.last)paFlaket()}
  if(!k.last){mot('u',0,dt,1.9);k.klar=(k.klar||0)+dt}
  if(fig){const g=fig.g;g.visible=true;g.scale.setScalar(1);k.x=b.x+Math.cos(b.a)*k.f+Math.sin(b.a)*2.15;k.z=b.z+Math.sin(b.a)*k.f-Math.cos(b.a)*2.15
   g.position.set(k.x,globalThis.KVfoot?.(k.x,k.z)??0,k.z)
   if(gar){g.rotation.y=Math.PI/2-b.a+(d<0?Math.PI:0);ben(k.t*7)}
   else{ben(0);for(const [h,kn] of fig.legs)h.rotation.x=kn.rotation.x=0
    const m=k.last?q:P;g.rotation.y=Math.atan2(m.x-k.x,m.z-k.z)}
   k.gar=gar
   if(k.klar&&!k.sagt){k.sagt=true;sag(['Här är bilen. Nytvättad!','Varsågod! Kör försiktigt nu.','Så där, nu står den på marken.','Tanken är full. Repa den inte!'][Math.random()*4|0])}}
  if(k.klar>3&&k.u===0&&!gar){if(fig)fig.g.visible=false;hemvag()}
  return}
 // hem igen, utan bil på flaket
 k.w=0;if(!mot('u',0,dt,1.9))return
 k.t+=dt
 if(k.vanta>6)k.trott=true
 gas(dt,FART,!k.trott&&framfor());const f=stall(k.s),r=Math.max(0,1-k.s/22),e=r*r*(3-2*r)
 k.b={...f,x:f.x+k.off[0]*e,z:f.z+k.off[1]*e,a:f.a+k.off[2]*e}
 if(k.s>=k.hela-31||hyp(P.x-k.b.x,P.z-k.b.z)>260)k=null
}
// det alla behöver för att rita lastbilen: [x,z,a,fart,u,w,1 = bilen på flaket + 2 = Micke i hytten,väg]
function xl(){if(!k?.xl)return 0;const b=k.b;return [r2(b.x),r2(b.z),Math.round(b.a*1e3)/1e3,r2(k.v),r2(k.u),r2(k.w),(k.last?1:0)+(k.steg==='av'?0:2),b.roadId]}
const xlTvatta=m=>Array.isArray(m)&&m.length===8&&m.every(v=>Number.isFinite(+v))?m.map((v,i)=>{v=+v;const g=[2e4,2e4,1e3,20,1,1,3,1e4][i];v=Math.max(i<3||i===7?-g:0,Math.min(g,v));return i>5?Math.round(v):v}):0
// lastbilen är en vägg för den som går och kör (min egen, och de andras via KVM.mxar)
const lada=m=>({x:m[0],z:m[1],a:m[2],L:4.58,W:1.3,h:2.6,vx:m[3]*Math.cos(m[2]),vz:m[3]*Math.sin(m[2]),trailer:true})
const lador=()=>[xl(),...(globalThis.KVM?.mxar||[])].filter(Boolean).map(lada)
function ben(x,f=fig){for(const [h,kn,q] of f.legs){h.rotation.x=x===null?-1.42:Math.sin(x+(q>0?0:Math.PI))*.5;kn.rotation.x=x===null?1.3:Math.max(0,Math.sin(x+(q>0?0:Math.PI)+1.2))*.55}
 for(const [arm,q] of f.arms)arm.rotation.x=x===null?-1:Math.sin(x+(q>0?Math.PI:0))*.4}
function tick(dt){
 if(!k)return
 if(!fig&&globalThis.KVrider){fig=globalThis.KVnpc(true);fig.dress(KLADER)}
 if(k.xl)return tickXL(dt)
 if(k.steg==='kor'){
  if(P.park!==k.bil){k=null;if(fig)fig.g.visible=false;return}   // man tog bilen eller något annat medan hen körde
  const b=k.bil,kvar=k.hela-k.s,fram=hyp(P.x-b.x-Math.cos(b.a)*5,P.z-b.z-Math.sin(b.a)*5)<4.2
  const vill=fram?0:Math.min(FART,Math.sqrt(2*3.4*Math.max(0,kvar))+.35)
  k.v+=Math.max(-14*dt,Math.min(4*dt,vill-k.v));k.v=Math.max(0,k.v);k.s=Math.min(k.hela,k.s+k.v*dt);k.vanta=fram?k.vanta+dt:0
  Object.assign(b,stall(k.s));b.level=A.level(b)
  const h=A.hojd(b),nara=hyp(P.x-b.x,P.z-b.z)<200
  if(fig){fig.g.visible=nara;fig.g.scale.setScalar(.9);fig.g.position.set(b.x+Math.sin(b.a)*.38-Math.cos(b.a)*.15,h-.3,b.z-Math.cos(b.a)*.38-Math.sin(b.a)*.15);fig.g.rotation.y=Math.PI/2-b.a;ben(null)}
  if(kvar<.4||k.vanta>1.2){k.steg='ut';k.t=0;A.notify('Micke är här med bilen',3);A.sparad()
   const L=k.pts,x=b.x+Math.sin(b.a)*1.75,z=b.z-Math.cos(b.a)*1.75
   Object.assign(k,{x,z,g:b.a+Math.PI,sagt:false})}
  return}
 // framme: ställer sig vid förardörren, säger något och går tillbaka längs vägen
 k.t+=dt;if(!fig){k=null;return}
 fig.g.scale.setScalar(1)
 if(k.t<3.4){if(!k.sagt){k.sagt=true;sag(['Här är bilen. Nytvättad!','Varsågod! Kör försiktigt nu.','Här har du den. Jag går hem.','Tanken är full. Repa den inte!'][Math.random()*4|0])}
  ben(0);for(const [h,kn] of fig.legs)h.rotation.x=kn.rotation.x=0
  fig.g.rotation.y=Math.atan2(P.x-k.x,P.z-k.z)}
 else{k.x+=Math.cos(k.g)*1.5*dt;k.z+=Math.sin(k.g)*1.5*dt;fig.g.rotation.y=Math.PI/2-k.g;ben(k.t*7)}
 fig.g.visible=true;fig.g.position.set(k.x,globalThis.KVfoot?.(k.x,k.z)??0,k.z)
 if(k.t>26||hyp(P.x-k.x,P.z-k.z)>90){fig.g.visible=false;k=null}
}
// Kevin 0.156: andra spelares Micke. lage() skickas med spelarens läge (mk i world.js), visa() ritar hen hos de andra
// läge 0 = kör bilen, 1 = står och pratar, 2 = går hem
const r2=v=>Math.round(v*100)/100
function lage(){if(!k||!fig)return 0
 if(k.xl)return k.steg==='av'&&k.x!=null?[r2(k.x),r2(k.z),r2(fig.g.rotation.y),k.gar?2:1,0]:0
 if(k.steg==='kor')return [r2(k.bil.x),r2(k.bil.z),r2(k.bil.a),0,r2(k.v)]
 return [r2(k.x),r2(k.z),r2(k.t<3.4?fig.g.rotation.y:Math.PI/2-k.g),k.t<3.4?1:2,0]}
function visa(o,m,bil,dt){
 if(!m){if(o.mek)o.mek.g.visible=false;o.mekL=0;return}
 if(!o.mek){if(!globalThis.KVrider)return;o.mek=globalThis.KVnpc(true);o.mek.dress(KLADER);o.mekMun={g:o.mek.g,prat:2.15}}
 const f=o.mek,g=f.g;g.visible=true
 if(m[3]===0){const a=m[2];g.scale.setScalar(.9);g.position.set(bil.x+Math.sin(a)*.38-Math.cos(a)*.15,A.hojd({x:bil.x,z:bil.z,a,roadId:-1,level:0})-.3,bil.z-Math.cos(a)*.38-Math.sin(a)*.15);g.rotation.y=Math.PI/2-a;ben(null,f);o.mekL=m;return}
 g.scale.setScalar(1);const nu=o.mekL&&o.mekL[3]?1-Math.exp(-dt*10):1
 g.position.x+=(m[0]-g.position.x)*nu;g.position.z+=(m[1]-g.position.z)*nu;g.position.y=globalThis.KVfoot?.(g.position.x,g.position.z)??0
 g.rotation.y=m[2];o.mekT=(o.mekT||0)+dt
 if(m[3]===2)ben(o.mekT*7,f);else{ben(0,f);for(const [h,kn] of f.legs)h.rotation.x=kn.rotation.x=0}
 o.mekL=m
}
export const MEK={init(a){A=a;P=a.P;globalThis.KVMEK={lage,visa,ring,status,xl,xlTvatta,lador,KLADER,garage:a.garage,get ute(){return !!k},get pa(){return k?.steg==='kor'||!!k?.xl&&k.steg==='av'}}},tick}
