// William 0.240: vapnen och vapenhandlaren i Markus garage. Alla siffror ligger överst. Vapnen är saker i hotbaren (VAPENSAKER läggs in i
// SAKER i game.js). Skotten träffar direkt (ingen kula som flyger), strecket i luften är bara för syns skull.
//
// Online: vp i spelarens läge = [vapnets nummer, hur högt man siktar, skottets nummer, x, y, z där skottet slog ner]. Den som skjuter eller slår
// avgör träffen. Meddelandet 'vapen': 's nr del' till den som blev träffad, 'n fotgängare nr vx vz' till alla när en fotgängare träffas
// och 'd nr namn' till alla när en spelare dör av ett vapen.
import * as T from './three.js'
const {PI,sin,cos,min,max,abs,hypot,exp,atan2,random,round}=Math,klamp=(v,a,b)=>max(a,min(b,v))

// skada i procent av livet (så att fem skott med Glocken alltid räcker, vilken level man än har), m = hur långt det når, takt = sekunder mellan skotten, mag = skott i magasinet, sprid = hur mycket det spretar, zoom = kamerans synfält när man siktar,
// skott = [antal, pris] när man köper ammunition. Ordningen är vapnets nummer online: lägg nya sist.
export const VAPNEN=[null,
 {id:'v_knog',n:'Knogjärn',typ:'nar',pris:120,skada:14,m:1.7,takt:.36,text:'Slår hårdare än bara nävarna'},
 {id:'v_kniv',n:'Kniv',typ:'nar',pris:180,skada:34,m:1.8,takt:.5,text:'Tre hugg räcker'},
 {id:'v_tra',n:'Basebollträ',typ:'nar',pris:150,skada:28,m:2.2,takt:.72,text:'Når längst. Rakt i skallen'},
 {id:'v_glock',n:'Glock',typ:'pistol',pris:900,skada:20,m:90,takt:.17,mag:17,sprid:.011,ladda:1.4,zoom:44,skott:[34,60],text:'Pålitlig pistol'},
 {id:'v_deagle',n:'Desert Eagle',typ:'pistol',pris:1900,skada:42,m:110,takt:.45,mag:7,sprid:.013,ladda:1.7,zoom:42,skott:[14,90],text:'Tung pistol som sparkar rejält'},
 {id:'v_mac',n:'Mac 10',typ:'pistol',pris:2400,skada:13,m:60,takt:.065,mag:30,sprid:.034,ladda:1.8,zoom:46,auto:true,skott:[60,110],text:'Håll in för att spruta. Spretar mycket'},
 {id:'v_ak',n:'AK 47',typ:'gevar',pris:4800,skada:25,m:180,takt:.1,mag:30,sprid:.016,ladda:2.2,zoom:36,auto:true,skott:[60,180],text:'Automatkarbin för långt håll'},
 {id:'v_kar',n:'KAR 98K',typ:'gevar',pris:4200,skada:72,m:350,takt:1.35,mag:5,sprid:.003,ladda:2.6,zoom:24,skott:[10,120],text:'Repetergevär. Två träffar räcker'},
 {id:'v_awp',n:'AWP',typ:'gevar',pris:8900,skada:100,m:500,takt:1.6,mag:5,sprid:.001,ladda:3.2,zoom:13,skott:[10,220],text:'Prickskyttegevär. En träff räcker'},
 {id:'v_golf',n:'Golfklubba',typ:'nar',pris:350,skada:30,m:2.3,takt:.75,ach:'hio',text:'Bara för den som gjort en hole in one'}]
const LAS=2.6          // så nära måste någon vara för att man ska gå fram och slå just den (räckvidden plus ungefär en meter)
const BILSKYDD=.5      // så stor del av skadan som når den som sitter i en bil
const HANDLARE=[-1015.3,-1576.1,.6458,5.75,10.5]   // Markus hus och garagets mitt (samma tal som i platser.js)
const nrAv=id=>VAPNEN.findIndex(v=>v&&v.id===id)

let A=null,P=null,nr=0,sikte=false,avtryck=false,sikteK=0,nastaT=0,laddT=0,skottNr=0,skottTill=[0,0,0],slagT=null,kam=null,sparkY=0,lyss=false,hud=null,rott=0
const nu=()=>performance.now(),X=()=>globalThis.KVM?.x,scen=()=>globalThis.KVscene,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// ammunitionen: id → [i magasinet, i fickan]
let amm={};try{const v=JSON.parse(localStorage.getItem('kvd.ammo')||'{}');for(const w of VAPNEN)if(w?.mag&&Array.isArray(v[w.id]))amm[w.id]=[klamp(v[w.id][0]|0,0,w.mag),klamp(v[w.id][1]|0,0,999)]}catch{}
const ammo=w=>amm[w.id]||=[w.mag,w.mag],spara=()=>{try{localStorage.setItem('kvd.ammo',JSON.stringify(amm))}catch{}}

// ---------------------------------------------------------------- modellerna: handen i origo, pipan mot +z, uppåt +y
const mats={},mat=c=>mats[c]||=new T.MeshLambertMaterial({color:c}),KUB=new T.BoxGeometry(1,1,1),ROR=new T.CylinderGeometry(.5,.5,1,10)
const SV=0x1c1e22,ST=0x3b3f45,TR=0x8a5230,TRL=0xb98246,SI=0xb9bec4,OL=0x4d5a3a
function modell(n){
 const g=new T.Group(),b=(x,y,z,w,h,d,c,rx=0)=>{const m=new T.Mesh(KUB,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.x=rx;g.add(m);return m},
  r=(x,y,z,rad,l,c,rx=PI/2)=>{const m=new T.Mesh(ROR,mat(c));m.position.set(x,y,z);m.scale.set(rad*2,l,rad*2);m.rotation.x=rx;g.add(m);return m},id=VAPNEN[n]?.id
 let mynning=.3
 if(id==='v_knog')for(const x of [-.045,-.015,.015,.045]){r(x,0,.05,.021,.03,SI,0);b(x,.0,.075,.022,.03,.02,SI)}
 if(id==='v_kniv'){b(0,0,0,.03,.035,.13,0x2a1d14);b(0,0,.07,.034,.06,.015,ST);b(0,.004,.17,.01,.04,.19,SI);b(0,.012,.275,.01,.022,.04,SI)}
 if(id==='v_tra'){r(0,0,-.02,.018,.26,SV);r(0,0,-.16,.028,.025,TR);r(0,0,.22,.022,.26,TRL);r(0,0,.42,.031,.2,TRL);r(0,0,.62,.038,.24,TRL)}
 if(id==='v_golf'){r(0,0,0,.016,.26,SV);r(0,0,.4,.008,.62,SI);b(.035,-.01,.72,.1,.05,.035,SI)}
 if(id==='v_glock'){b(0,.052,.075,.034,.042,.2,SV);b(0,.026,.07,.032,.02,.17,ST);b(0,-.03,-.005,.032,.11,.05,SV,.2);b(0,.0,.055,.008,.03,.05,SV);b(0,.077,.165,.006,.008,.01,SI);b(0,.077,-.015,.02,.008,.01,SI);mynning=.18}
 if(id==='v_deagle'){b(0,.06,.1,.042,.055,.27,SI);b(0,.028,.09,.038,.026,.22,0x9aa0a6);b(0,-.035,-.005,.036,.125,.06,SV,.18);b(0,.0,.065,.009,.036,.06,0x9aa0a6);b(0,.092,.1,.014,.012,.24,0x9aa0a6);mynning=.24}
 if(id==='v_mac'){b(0,.055,.05,.05,.075,.26,ST);r(0,.055,.22,.017,.1,SV);b(0,-.05,0,.04,.14,.05,SV);b(0,-.19,0,.03,.17,.036,ST);b(0,.0,.06,.009,.036,.05,SV);b(0,.1,.05,.016,.02,.03,SV);mynning=.28}
 if(id==='v_ak'){b(0,.055,.08,.045,.075,.3,ST);b(0,.1,.05,.036,.025,.22,SV);b(0,.05,.33,.05,.06,.22,TR);r(0,.092,.34,.014,.22,TR);r(0,.055,.55,.011,.28,SV);b(0,.09,.62,.01,.06,.014,SV);b(0,-.03,-.03,.036,.11,.045,TR,.25)
  for(let i=0;i<4;i++)b(0,-.02-i*.05,.13+i*i*.009,.03,.062,.06,SV,-.12-i*.13);b(0,.03,-.16,.04,.07,.2,TR,.12);b(0,.005,-.29,.042,.12,.08,TR,.12);mynning=.7}
 if(id==='v_kar'){b(0,.02,.2,.045,.05,.72,TR);b(0,-.01,-.1,.042,.07,.18,TR,.2);b(0,-.04,-.27,.045,.12,.22,TR,.12);r(0,.06,.48,.013,.62,SV);b(0,.06,.08,.036,.04,.2,ST);r(.035,.065,.02,.008,.06,SI,0);b(.055,.05,.02,.02,.02,.02,SI);r(0,.115,.1,.018,.22,SV);b(0,.09,.16,.012,.03,.02,SV);b(0,.09,.03,.012,.03,.02,SV);mynning=.8}
 if(id==='v_awp'){b(0,.03,.08,.055,.09,.5,OL);b(0,-.045,-.03,.038,.11,.05,OL,.2);b(0,.01,-.25,.05,.12,.3,OL);b(0,.075,-.24,.04,.03,.16,OL);r(0,.075,.58,.016,.66,SV);r(0,.075,.92,.024,.08,SV);b(0,-.045,.13,.034,.08,.09,SV);r(0,.145,.1,.024,.3,SV);r(0,.145,.26,.032,.06,SV);r(0,.145,-.06,.029,.05,SV);b(0,.11,.16,.014,.04,.025,SV);b(0,.11,.03,.014,.04,.025,SV);for(const k of [-1,1])b(k*.03,-.06,.36,.012,.16,.012,SV);mynning=.97}
 g.traverse(o=>o.frustumCulled=false);g.userData.mynning=mynning;return g
}
// bilderna i menyn och hotbaren ritas av modellerna en gång
const bilder={}
function rita(){
 const R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),W=300,H=130;R.setSize(W,H,false)
 const s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,.01,10);s.add(new T.HemisphereLight(0xffffff,0x9aa4b0,2.6));const l=new T.DirectionalLight(0xffffff,2.2);l.position.set(2,3,1);s.add(l)
 VAPNEN.forEach((v,i)=>{if(!v)return;const m=modell(i);m.rotation.y=.0;s.add(m);const B=new T.Box3().setFromObject(m),o=B.getCenter(V()),z=B.getSize(V()),h=max(z.y*.62,z.z*.55*H/W,.05)
  c.top=h;c.bottom=-h;c.left=-h*W/H;c.right=h*W/H;c.updateProjectionMatrix();c.position.set(o.x-3,o.y+.5,o.z);c.lookAt(o);R.render(s,c);bilder[v.id]=R.domElement.toDataURL();s.remove(m)})
 R.dispose();R.forceContextLoss()
}
const bild=id=>{if(!bilder[id])try{rita()}catch{}return bilder[id]||''}
export const VAPENSAKER=Object.fromEntries(VAPNEN.filter(Boolean).map(v=>[v.id,{n:v.n,v:'Dra',behall:true,vapen:true,get i(){return '<img alt="" style="width:46px;height:20px;object-fit:contain;vertical-align:middle" src="'+bild(v.id)+'">'},use:()=>vaxla(v.id)}]))

// ---------------------------------------------------------------- dra och stoppa undan
const kan=()=>nr>0&&A.kan()&&!P.swim&&!P.passenger&&!P.bus&&!P.jet&&!P.vaska&&!P.talk&&!P.cell
function undan(){if(!nr)return;nr=0;sikte=avtryck=false;laddT=0;slagT=null;A.rita()}
function vaxla(id){
 const n=nrAv(id);if(nr===n){undan();return}
 if(!A.kan()||P.swim){A.notify('Kliv ur först · vapen använder man till fots');return}
 A.spoUndan();nr=n;laddT=0;slagT=null;avtryck=false;nastaT=nu()+250;const w=VAPNEN[n];A.rita()
 A.notify(w.mag?w.n+' · högerklick siktar, vänsterklick skjuter, R laddar om':w.n+' framme · klicka för att slå',3)
}
function ladda(){
 const w=VAPNEN[nr];if(!w?.mag||laddT||!kan())return false
 const a=ammo(w);if(a[0]>=w.mag)return true
 if(!a[1]){A.notify('Slut på skott · köp mer av vapenhandlaren');return true}
 laddT=nu()+w.ladda*1000;klack(420);return true
}

// ---------------------------------------------------------------- ljuden
let brus=null
function pang(w,p,k=1){
 const S=A.ljud(),ac=S?.ac;if(!ac||!S.out)return
 if(!brus){brus=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=brus.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}
 const d=hypot(p.x-P.x,p.z-P.z),tung=w.skada>60?1:w.skada>35?.6:w.skada>22?.4:.15,t=ac.currentTime+min(1.5,d/340),v=(.26+tung*.3)*k/(1+(d/60)**2),l=.16+tung*.5;if(v<.003)return
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=brus;f.type='lowpass';f.frequency.setValueAtTime(5200-tung*2200,t);f.frequency.exponentialRampToValueAtTime(240,t+l)
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+l);n.connect(f).connect(g).connect(S.out);n.start(t,random()*.4);n.stop(t+l+.03)
}
function klack(f){const S=A.ljud(),ac=S?.ac;if(!ac||!S.out)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0005,t+.05);o.connect(g).connect(S.out);o.start(t);o.stop(t+.06)}

// ---------------------------------------------------------------- strecken, mynningsflammorna och dammet där det slår ner
const spar=[]
function streck(fran,till,traff){
 const s=scen();if(!s)return
 const d=V().subVectors(till,fran),l=d.length();if(l<.3)return
 const m=new T.Mesh(KUB,new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.75,depthWrite:false}));m.position.copy(fran).addScaledVector(d,.5);m.scale.set(.014,.014,l);m.lookAt(till);s.add(m)
 const f=new T.Mesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xffc24a,transparent:true,depthWrite:false}));f.position.copy(fran);f.scale.setScalar(.09+random()*.05);s.add(f)
 const p=new T.Mesh(KUB,new T.MeshBasicMaterial({color:traff?0xd9382e:0xc9bfae,transparent:true,depthWrite:false}));p.position.copy(till);p.scale.setScalar(.1);s.add(p)
 spar.push({t:0,m,f,p})
}
function sparTick(dt){
 for(let i=spar.length-1;i>=0;i--){const q=spar[i];q.t+=dt;q.m.material.opacity=max(0,.75-q.t*9);q.f.visible=q.t<.045;q.p.scale.setScalar(.1+q.t*.7);q.p.material.opacity=max(0,1-q.t*3.4);q.p.rotation.set(q.t*5,q.t*7,0)
  if(q.t>.32){for(const o of [q.m,q.f,q.p]){scen().remove(o);o.material.dispose()}q.f.geometry.dispose();spar.splice(i,1)}}
}

// ---------------------------------------------------------------- skotten
const foten=()=>A.jag(),axel=()=>V(P.x+cos(P.a)*.62-sin(P.a)*.24,foten()+(1.36-.34*(P.duckQ||0))*(P.langd||1)*(P.krymp||1),P.z+sin(P.a)*.62+cos(P.a)*.24)
// hur långt strålen o+d*t går innan mark, hus eller bil stoppar den
function fritt(o,d,langst,start=0){
 for(let t=max(.3,start);t<langst;t+=t<40?.3:.7){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y>90)return langst;if(A.hojd(x,z)>y+.02&&!(globalThis.KVfoot?.(x,z,y+.5)<y)||globalThis.KVsolid?.(x,z,y))return t}
 return langst}
const cyl=(o,d,x,y,z,r,h,langst)=>{const l=d.x*d.x+d.z*d.z||1e-9,t=((x-o.x)*d.x+(z-o.z)*d.z)/l;if(t<.2||t>langst||hypot(o.x+d.x*t-x,o.z+d.z*t-z)>r)return 0;const Y=o.y+d.y*t;return Y>y-.05&&Y<y+h?t:0}
export function traffa(o,d,langst,start=0,egen=true){   // det första strålen träffar: {t,sort:'spelare'|'bil'|'folk'|'mur',…}
 const mur=fritt(o,d,langst,start);let b={t:mur,sort:mur<langst?'mur':'luft'}
 for(const q of globalThis.KVM?.spelare||[])if(q.foot){const t=cyl(o,d,q.x,q.y,q.z,.38,q.du?1.4:1.9,b.t);if(t>start&&t<b.t)b={t,sort:'spelare',id:q.id,namn:q.name}}
 for(const r of globalThis.KVM?.rides||[])if(r.who&&!r.empty){const y=globalThis.KVfoot?.(r.x,r.z,1e3)??A.hojd(r.x,r.z);const t=cyl(o,d,r.x,min(y,o.y+2),r.z,1.15,1.7,b.t);if(t>start&&t<b.t)b={t,sort:'bil',id:r.who,namn:r.name||'spelaren'}}
 if(A.trafik())for(const c of A.cars){if(abs(c.x-P.x)>langst||c.hideUntil>nu())continue;const t=cyl(o,d,c.x,A.hojd(c.x,c.z),c.z,1.05,1.5,b.t);if(t>start&&t<b.t)b={t,sort:'trafik',c}}
 const f=globalThis.KVskottFolk?.(o,d,b.t,start);if(f&&f.t<b.t)b={...f,slag:f.sort,sort:'folk'}
 const e=globalThis.KVSNUT?.traff?.(o,d,b.t,start);if(e&&e.t<b.t)b={...e,sort:'snut'}
 return b
}
function skjut(){
 const w=VAPNEN[nr],t=nu();if(!w?.mag||!kan()||laddT||t<nastaT||!kam)return
 const a=ammo(w);if(!a[0]){nastaT=t+350;if(a[1])ladda();else{klack(900);A.notify('Slut på skott · köp mer av vapenhandlaren')}return}
 a[0]--;nastaT=t+w.takt*1000;P.emote=null
 const d=V(0,0,-1).applyQuaternion(kam.quaternion),o=kam.position.clone(),s=w.sprid*(sikteK>.7?.45:1)*(1+min(1,hypot(P.vx||0,P.vz||0)/4))
 d.x+=(random()-.5)*2*s;d.y+=(random()-.5)*2*s;d.z+=(random()-.5)*2*s;d.normalize()
 const start=max(.2,(P.x-o.x)*d.x+(P.z-o.z)*d.z+.25),q=traffa(o,d,w.m,start),till=o.clone().addScaledVector(d,q.t)
 // står det något mellan pipan och det man siktar på (ett hörn) slår skottet ner där
 const m=axel(),e=till.clone().sub(m),l=e.length();e.normalize();const vag=fritt(m,e,l-.35);let slut=till,tr=q
 if(vag<l-.6){slut=m.clone().addScaledVector(e,vag);tr={sort:'mur'}}
 skottNr=skottNr%9999+1;skottTill=[slut.x,slut.y,slut.z];streck(m,slut,tr.sort==='spelare'||tr.sort==='folk'||tr.sort==='snut');pang(w,m)
 sparkY+=.012+w.skada*.0007;P.look=klamp(P.look-(.006+w.skada*.0005)*(w.auto?.6:1),-1.2,.6)
 traff(w,nr,tr,d);skram(w);if(!a[0]&&a[1])setTimeout(ladda,260)
}
let kryssT=0
function traff(w,n,q,d){
 if(q.sort==='spelare'||q.sort==='bil'){X()?.send(q.id,'vapen','s '+n+' '+(q.sort==='bil'?1:0));kryssT=nu();return true}
 if(q.sort==='folk'){kryssT=nu();folkSkada(q,w.skada,n,d);return true}
 if(q.sort==='snut'){kryssT=nu();q.skada(w.skada);return true}
 if(q.sort==='trafik'){globalThis.KVbrott?.('bil',q.c.x,q.c.z);klack(240)}
 return false
}
function folkSkada(q,skada,n,d){   // q från KVskottFolk: {slag:'w'|'c'|'p',nr}
 const F=[d.x,d.z].map(v=>round(v*100)/100)
 const dog=globalThis.KVfolkSkada?.(q.slag,q.nr,skada,...F)
 X()?.send('*','vapen','n '+q.slag+q.nr+' '+skada+' '+F.join(' '))
 globalThis.KVbrott?.(dog?'dod':'skada',P.x,P.z)
}
function skram(w){globalThis.KVskram?.(P.x,P.z,w.mag&&w.skada>60?45:32);globalThis.KVbrott?.('skott',P.x,P.z)}

// ---------------------------------------------------------------- slagen. Är någon inom ungefär en meter går man fram och slår just den
function narmast(m=LAS){
 let b=null;const y=foten(),prova=(o,x,Y,z)=>{const d=hypot(x-P.x,z-P.z);if(d>m||abs(Y-y)>1.4)return;let k=(x-P.x)*cos(P.a)+(z-P.z)*sin(P.a);const v=d-(d>.2?k/d:1)*.5;if(!b||v<b.v)b={...o,x,z,d,v}}
 for(const q of globalThis.KVM?.spelare||[])if(q.foot)prova({sort:'spelare',id:q.id},q.x,q.y,q.z)
 globalThis.KVfolkNara?.(P.x,P.z,m+.5,(slag,n,x,Y,z)=>prova({sort:'folk',slag,nr:n},x,Y,z))
 globalThis.KVSNUT?.nara?.(P.x,P.z,m+.5,(o,x,Y,z)=>prova({...o,sort:'snut'},x,Y,z))
 return b
}
// vänder sig mot den närmaste och tar ett steg fram. Används också av de vanliga slagen (punchClick i game.js)
function las(m=LAS,stanna=.95){
 const b=narmast(m);if(!b)return null
 // Oskar 0.246: bara gubben vänder sig, kameran står kvar åt samma håll. I förstaperson siktar man själv
 const v=atan2(b.z-P.z,b.x-P.x),av=atan2(sin(v-P.a),cos(v-P.a));if(P.eye&&abs(av)>1)return b
 if(!P.eye){const cam=P.a+(P.camA||0);P.a=v;P.camA=atan2(sin(cam-v),cos(cam-v))}
 const l=b.d-stanna;if(l>.05){P.kbx=cos(v)*l*7;P.kbz=sin(v)*l*7}
 return b
}
function sla(){
 const w=VAPNEN[nr],t=nu();if(t<nastaT)return
 const cam=P.a+(P.camA||0);P.a=cam;P.camA=0;const m=las(w.m+.6,min(1.15,w.m-.7))
 nastaT=t+w.takt*1000;P.hand=-1;P.punch={side:-1,t0:t,done:true};P.punchAt=t;P.emote=null;A.sus();slagT={t:t+(w.takt>.6?210:130),m,n:nr}
}
function slagTick(){
 if(!slagT||nu()<slagT.t)return
 const {m,n}=slagT,w=VAPNEN[n];slagT=null;if(!w)return
 const q=narmast(w.m+.35);if(!q||m&&q.id!==m.id&&q.nr!==m.nr&&q.d>w.m)return
 A.duns();traff(w,n,q,{x:cos(P.a),y:0,z:sin(P.a)})
}

// ---------------------------------------------------------------- att bli träffad
function lyssna(){
 if(lyss||!X()?.on)return;lyss=true
 X().on(d=>{
  if(d.k!=='vapen'||d.from===X().me)return
  const q=String(d.text||'').split(' ')
  if(q[0]==='s'&&d.to===X().me){const w=VAPNEN[+q[1]],s=(globalThis.KVM?.spelare||[]).find(s=>s.id===d.from);if(!w||!s||hypot(s.x-P.x,s.z-P.z)>w.m+25)return
   aj(w.skada*(P.park?1:BILSKYDD),(d.name||'Någon')+(w.mag?' sköt dig':' slog dig'),+q[1],s)}
  else if(q[0]==='n'&&q.length===5){const v=q.slice(2).map(Number);if(/^[wcp]/.test(q[1])&&v.every(Number.isFinite))globalThis.KVfolkSkada?.(q[1][0],q[1].slice(1),klamp(v[0],0,100),klamp(v[1],-1,1),klamp(v[2],-1,1),true)}
  else if(q[0]==='d'){const w=VAPNEN[+q[1]],n=q.slice(2).join(' ').slice(0,24);if(w)A.notify((d.name||'Någon')+' dog · '+n+' · '+w.n,3)}
 })
}
function aj(skada,why,n,fran){
 if(A.home()||P.golf||P.casino||P.shop||P.garage||P.cell||A.dod())return
 rott=1;P.hurt=nu();P.hurtSide=random()<.5?-1:1;if(P.park){P.emote=null;A.duns()}
 A.skada(skada*A.liv()/100,why);if(A.dod()){X()?.send('*','vapen','d '+n+' '+(fran?.name||'Någon'));undan()}
}

// ---------------------------------------------------------------- kameran: över högra axeln, närmare när man siktar
function kamera(cam,x,y,z,a,dt){
 const w=VAPNEN[nr];if(!w?.mag||!kan()||P.eye||P.aerial)return false
 sikteK+=((sikte&&!laddT?1:0)-sikteK)*(1-exp(-dt*12));sparkY*=exp(-dt*9)
 const v=a+(P.camA||0),k=(P.langd||1)*(P.krymp||1),lut=klamp(-P.look*.95+.05,-.85,1.15)+sparkY,c=cos(v),s=sin(v),cl=cos(lut),sl=sin(lut)
 const fram=max(0,2.7-1.35*sikteK),ut=.86-.3*sikteK;let bak=0
 const bx=x-s*ut*.6,by=y+(1.62-.34*(P.duckQ||0))*k,bz=z+c*ut*.6
 for(let t=.15;t<=fram+.01;t+=.15){const X=bx-c*cl*t-s*ut*.4*t/fram,Y=by-sl*t,Z=bz-s*cl*t+c*ut*.4*t/fram;if(globalThis.KVsolid?.(X,Z,Y)||A.hojd(X,Z)>Y-.15)break;bak=t}
 const u=bak/max(.01,fram);cam.position.set(bx-c*cl*bak-s*ut*.4*u,by-sl*bak,bz-s*cl*bak+c*ut*.4*u)
 cam.lookAt(cam.position.x+c*cl,cam.position.y+sl,cam.position.z+s*cl);cam.fov=62+(w.zoom-62)*sikteK
 return true
}
const kans=()=>nr&&VAPNEN[nr]?.mag&&kan()?1-.94*sikteK*(1-(VAPNEN[nr].zoom-5)/57):1   // musen går långsammare ju mer man zoomar in

// ---------------------------------------------------------------- vapnet i handen, på mig och de andra
const armar=b=>b.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a)   // life.js och world.js har olika ordning: [arm,underarm,sida]
function hall(b,n,lut,slagSek,laddar){
 if(b.vapen&&b.vapen.nr!==n){b.vapen.g.parent.remove(b.vapen.g);b.vapen=null}
 if(!n)return
 const w=VAPNEN[n],l=armar(b),[o,u]=l.find(a=>a[2]<0),[O,U]=l.find(a=>a[2]>0)
 if(!b.vapen){const g=modell(n);g.rotation.x=PI/2;g.position.set(0,-.31,.01);u.add(g);b.vapen={nr:n,g}}
 if(!w.mag){
  const lang=w.takt>.6
  if(slagSek!=null&&slagSek<.45){const t=slagSek/.45
   if(lang){const k=t<.3?t/.3:1-(t-.3)/.4;o.rotation.set(t<.3?-2.75*k:-2.75+min(1,(t-.3)/.22)*1.9,0,.1);u.rotation.set(t<.3?-1.1*k:-1.1+min(1,(t-.3)/.22)*.95,0,0);O.rotation.set(o.rotation.x*.85,-.5,-.1);U.rotation.set(-.6,0,0)}   // över huvudet och rakt ner
   else if(w.id==='v_kniv'){const k=sin(min(1,t*1.5)*PI);o.rotation.set(-.9-.75*k,0,.25*(1-k));u.rotation.set(-1.25+1.15*k,0,0)}}   // hugger rakt fram
  else{o.rotation.set(lang?-.75:-.45,0,.05);u.rotation.set(lang?-1.05:-1,0,0)}
  b.vapen.g.rotation.x=lang?PI/2-.9:PI/2;return}
 if(w.typ==='pistol'){o.rotation.set(-1.52-lut,.06,.05);u.rotation.set(-.05,0,0);O.rotation.set(-1.4-lut,-.52,-.1);U.rotation.set(-.28,0,0)}
 else{o.rotation.set(-.72-lut*.8,.1,.02);u.rotation.set(-.86-lut*.2,0,0);O.rotation.set(-1.2-lut,-.42,-.05);U.rotation.set(-.42,0,0)}
 if(laddar){O.rotation.set(-.9+.25*sin(nu()/110),-.55,-.1);U.rotation.set(-1.15,0,0);o.rotation.x+=.35}
 const bal=klamp(b.g?.rotation.x||0,0,.6);o.rotation.x-=bal;O.rotation.x-=bal   // Oskar: ryggen lutar när man duckar, men vapnet pekar dit man siktar
}
const lutning=()=>klamp(-P.look*.95+.05,-.85,1.15)
function egen(b){
 const visa=nr&&P.park&&!P.swim&&!P.passenger&&!P.bus&&!P.jet&&!P.emote&&!P.rag&&!(P.knock>0)&&!P.boj&&!P.golf&&!P.shop&&!globalThis.KVP?.isOpen?nr:0
 if(visa||b.vapen)hall(b,visa,lutning(),P.punch?(nu()-P.punch.t0)/1000:null,laddT>0)
}
const andras=new Map()
function annan(id,b,s){
 const p=s.vp,visa=p&&s.f&&!s.em&&!s.ra&&!s.sw&&!s.ph?p[0]:0
 if(visa||b.vapen)hall(b,visa,p?p[1]:0,s.pu?(globalThis.KVM.now()-s.pu[1])/1000:null,p?.[6])
 if(!p||!s.f)return
 const f=andras.get(id);andras.set(id,p[2]);if(f==null||f===p[2]||!p[2])return
 const w=VAPNEN[p[0]];if(!w?.mag)return
 const g=b.g,y=g.rotation.y,f2=s.du?1.27:.62,m=V(g.position.x+sin(y)*f2-cos(y)*.24,g.position.y+(s.du?1.19:1.36),g.position.z+cos(y)*f2+sin(y)*.24);streck(m,V(p[3],p[4],p[5]),false);pang(w,m)
}
const r2=v=>round(v*100)/100
const net=()=>nr&&P.park?[nr,r2(lutning()),skottNr,...skottTill.map(r2),laddT?1:0]:0
function tvatta(p){if(!Array.isArray(p)||p.length!==7||!p.every(v=>Number.isFinite(+v))||!VAPNEN[p[0]])return 0
 return [p[0]|0,klamp(+p[1],-1,1.2),klamp(p[2]|0,0,9999),klamp(+p[3],-2e4,2e4),klamp(+p[4],-200,3e3),klamp(+p[5],-2e4,2e4),p[6]?1:0]}

// ---------------------------------------------------------------- korset, ammunitionen och det röda i kanten när man blir träffad
function byggHud(){
 const st=document.createElement('style');st.textContent=`#vkors{position:fixed;left:50%;top:50%;width:0;height:0;z-index:4;pointer-events:none}#vkors[hidden],#vammo[hidden]{display:none}
#vkors i{position:absolute;background:#fff;box-shadow:0 0 2px #000}#vkors i:nth-child(1){left:-1px;top:calc(-9px - var(--s));width:2px;height:9px}#vkors i:nth-child(2){left:-1px;top:var(--s);width:2px;height:9px}#vkors i:nth-child(3){top:-1px;left:calc(-9px - var(--s));width:9px;height:2px}#vkors i:nth-child(4){top:-1px;left:var(--s);width:9px;height:2px}
#vkors.traff i{background:#ff4a3d}#vammo{position:fixed;right:2.2vw;top:92px;z-index:4;pointer-events:none;color:#fff;text-align:right;font:700 15px Arial;text-shadow:0 2px 6px #000}#vammo b{display:block;font:italic 40px Race,Arial;line-height:1;color:#d6ff36}#vammo b small{font-size:22px;color:#fff}
#vrott{position:fixed;inset:0;z-index:3;pointer-events:none;box-shadow:inset 0 0 160px 50px #c4101a;opacity:0}
#vaffar{position:fixed;inset:0;z-index:31;display:flex;align-items:center;justify-content:center;background:#080a06b8}#vaffar[hidden]{display:none}#vaffar .vb{width:min(95vw,1040px);max-height:92vh;overflow:auto;background:#171b14f7;border:1px solid #ffffff26;border-radius:16px;padding:18px 24px;color:#fff;font:15px Arial}
#vaffar h2{margin:0;display:flex;align-items:center;gap:16px;font:italic 40px Race,Arial;color:#ffb13d}#vaffar h2 span{margin-left:auto;font:700 18px Arial;color:#d6ff36}#vaffar h2 button{border:0;background:none;color:#fff;font:24px Arial;cursor:pointer}#vaffar h3{margin:14px 0 8px;font:700 14px Arial;color:#b9c0ad}
#vaffar .vg{display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:10px}#vaffar .vk{background:#ffffff0d;border:1px solid #ffffff1f;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:5px}#vaffar .vk img{width:100%;height:74px;object-fit:contain}#vaffar .vk.last img{filter:brightness(0) opacity(.5)}
#vaffar .vk b{font-size:17px}#vaffar .vk p{margin:0;color:#c5cbbb;font-size:13px;min-height:32px}#vaffar .st{display:grid;grid-template-columns:62px 1fr;gap:3px 8px;align-items:center;font-size:12px;color:#b9c0ad}#vaffar .st i{height:6px;border-radius:3px;background:#ffffff1c;overflow:hidden}#vaffar .st u{display:block;height:100%;background:#ffb13d}
#vaffar .vk button{padding:9px;border:0;border-radius:8px;background:#ffb13d;color:#1c1405;font:700 14px Arial;cursor:pointer}#vaffar .vk button.am{background:#3a4131;color:#fff}#vaffar .vk button:disabled{background:#ffffff1a;color:#ffffff80;cursor:default}`
 document.head.append(st);const e=(id,h='')=>{const d=document.createElement('div');d.id=id;d.innerHTML=h;d.hidden=true;return d}
 hud={kors:e('vkors','<i></i><i></i><i></i><i></i>'),ammo:e('vammo'),rott:e('vrott'),affar:e('vaffar','<div class="vb"></div>')};hud.rott.hidden=false
 const H=document.getElementById('hud');H.append(hud.kors,hud.ammo,hud.rott);document.body.append(hud.affar);hud.affar.onclick=q=>{if(q.target===hud.affar)stang()}
}
let forraT=''
function hudTick(dt){
 if(!hud)byggHud()
 const w=VAPNEN[nr],skj=!!w?.mag&&kan();hud.kors.hidden=!skj;hud.ammo.hidden=!skj
 if(skj){hud.kors.style.setProperty('--s',round(5+w.sprid*420*(1-.6*sikteK)+sparkY*160)+'px');hud.kors.className=nu()-kryssT<160?'traff':'';const a=ammo(w),t=laddT?w.n+'<b>laddar</b>':w.n+'<b>'+a[0]+'<small> / '+a[1]+'</small></b>';if(t!==forraT)hud.ammo.innerHTML=forraT=t}
 rott=max(0,rott-dt*1.6);hud.rott.style.opacity=(rott*.75).toFixed(2)
}

// ---------------------------------------------------------------- vapenhandlaren: killen i jaktkläder, disken och menyn
let gubbe=null,port=null,sagt=0,oppen=false,y0=0,portK=0
const at=(f,r)=>{const [x,z,a,F,R]=HANDLARE,u=F+f,v=R+r;return [x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v]}
const DISK=[.75,-.35],LABEL='Titta på vapnen'
const nara=()=>{if(!P.park||A.home()||P.passenger)return false;const [x,z]=at(...DISK);return hypot(P.x-x,P.z-z)<1.7}
const label=()=>oppen?'':nara()?LABEL:''
function use(l){if(l!==LABEL)return false;oppna();return true}
function oppna(){if(!hud)byggHud();oppen=true;P.vaska=true;A.las();hud.affar.hidden=false;meny()}
function stang(){if(!oppen)return;oppen=false;P.vaska=false;hud.affar.hidden=true;A.fri()}
function meny(){
 const box=hud.affar.firstChild,kr=A.kr(),kort=(w,i)=>{const har=A.har(w.id),last=w.ach&&!A.ach(w.ach),a=w.mag&&ammo(w),st=(n,v)=>'<span>'+n+'</span><i><u style="width:'+round(klamp(v,.04,1)*100)+'%"></u></i>'
  return '<div class="vk'+(last?' last':'')+'"><img alt="" src="'+bild(w.id)+'"><b>'+w.n+'</b><p>'+(last?'Låst · låses upp med ett hemligt achievement':w.text)+'</p><div class="st">'+st('Skada',w.skada/100)+st('Räckvidd',w.mag?Math.sqrt(w.m/500):w.m/40)+st('Snabbhet',min(1,.13/w.takt))+'</div>'+
   '<button data-kop="'+i+'"'+(har||last||kr<w.pris?' disabled':'')+'>'+(har?'Köpt':last?'Låst':w.pris+' kr')+'</button>'+(w.mag&&har?'<button class="am" data-am="'+i+'"'+(kr<w.skott[1]?' disabled':'')+'>'+w.skott[0]+' skott · '+w.skott[1]+' kr (du har '+(a[0]+a[1])+')</button>':'')+'</div>'}
 const del=(t,typ)=>'<h3>'+t+'</h3><div class="vg">'+VAPNEN.map((w,i)=>w&&w.typ===typ?kort(w,i):'').join('')+'</div>'
 box.innerHTML='<h2>Vad ska du få lov att vara?<span>'+kr+' kr</span><button title="Stäng">✕</button></h2>'+del('Närstrid','nar')+del('Pistoler','pistol')+del('Gevär','gevar')
 box.querySelector('h2 button').onclick=stang
 for(const b of box.querySelectorAll('[data-kop]'))b.onclick=()=>{const w=VAPNEN[+b.dataset.kop];if(A.har(w.id)||A.kr()<w.pris)return;const i=A.ge(w.id);if(i<0){A.notify('Du har ingen plats för mer');return}
  A.pengar(-w.pris);if(w.mag){amm[w.id]=[w.mag,w.mag*2];spara()}klack(700);sag('Bra val. '+w.n+' är din.');A.notify(w.n+' · −'+w.pris+' kr · '+(i<6?'tryck '+(i+1):'öppna inventoryt (I)')+' för att dra',3.4);meny()}
 for(const b of box.querySelectorAll('[data-am]'))b.onclick=()=>{const w=VAPNEN[+b.dataset.am];if(A.kr()<w.skott[1])return;A.pengar(-w.skott[1]);const a=ammo(w);a[1]=min(999,a[1]+w.skott[0]);spara();klack(620);meny()}
}
const sag=t=>gubbe&&globalThis.KVspeak?.(gubbe,t,4200)
function byggHandlare(){
 const s=scen();if(!s||!globalThis.KVrider)return
 gubbe=globalThis.KVrider();gubbe.dress(['#46552f','#3b4527','#2b2019','#ff7a1f','','13.0','186.96.1.0.0'])
 const [x,z]=at(2.15,-.35);y0=A.golv(x,z);gubbe.g.position.set(x,y0,z);gubbe.g.rotation.y=PI/2-(HANDLARE[2]+PI);s.add(gubbe.g)
 port=new T.Group();const m=new T.MeshLambertMaterial({color:0xf4f3ee}),k=new T.MeshLambertMaterial({color:0xd2d2cc});for(let i=0;i<6;i++){const q=new T.Mesh(KUB,i%2?k:m);q.position.y=.18+i*.36;q.scale.set(.06,.355,5);port.add(q)}
 const [px,pz]=at(-3.74,0);port.position.set(px,y0,pz);port.rotation.y=-HANDLARE[2];s.add(port)
}
function handlareTick(dt){
 const d=hypot(P.x-HANDLARE[0],P.z-HANDLARE[1]);if(!gubbe){if(d<220)byggHandlare();return}
 gubbe.g.visible=port.visible=d<220;if(d>220)return
 const [px,pz]=at(-3.7,0),folk=[P,...(globalThis.KVM?.spelare||[])];const oppna=folk.some(q=>hypot(q.x-px,q.z-pz)<8.5)
 portK+=klamp((oppna?1:0)-portK,-dt*.8,dt*.8);const lyft=portK*2.16;port.children.forEach((q,i)=>{const h=.18+i*.36+lyft,o=max(0,h-2.12);q.position.set(o>0?.1+o:0,min(h,2.24),0);q.rotation.z=o>0?PI/2:0})   // sektionerna rullar in under taket
 const [gx,gz]=[gubbe.g.position.x,gubbe.g.position.z],l=hypot(P.x-gx,P.z-gz);if(l<7){const v=atan2(P.x-gx,P.z-gz)-gubbe.g.rotation.y;gubbe.g.rotation.y+=atan2(sin(v),cos(v))*min(1,dt*4)}
 const [ix,iz]=at(0,0);if(P.park&&hypot(P.x-ix,P.z-iz)<4&&portK>.5){if(!sagt||nu()-sagt>90000)sag('Tjena grabben, vad ska du få lov att vara?');sagt=nu()}
 if(oppen&&!nara())stang()
}

// ---------------------------------------------------------------- varje bildruta, när kameran står rätt (world.js)
let sist=0
function frame(cam,menu){
 if(!A)return
 kam=cam;const t=nu(),dt=min(.1,(t-(sist||t))/1000);sist=t;lyssna();cam.updateMatrixWorld()
 if(nr&&(!A.har(VAPNEN[nr].id)||A.polis()))undan()
 if(nr&&!P.park)undan()
 const w=VAPNEN[nr];if(!kan()){sikte=avtryck=false}
 if(w?.mag&&kan()&&P.camA){const k=1-exp(-dt*14),v=P.camA*k;P.a+=v;P.camA-=v;if(abs(P.camA)<.002)P.camA=0}   // gubben vänder sig dit man siktar
 if(laddT&&t>=laddT){laddT=0;if(w?.mag){const a=ammo(w),n=min(w.mag-a[0],a[1]);a[0]+=n;a[1]-=n;spara();klack(640)}}
 if(w?.auto&&avtryck)skjut()
 slagTick();sparTick(dt);if(!menu)hudTick(dt);handlareTick(dt)
}
// musen: höger knapp siktar. Vänster knapp går hit också när höger redan är nere (då skickar webbläsaren inget nytt klick till spelet)
addEventListener('mousedown',e=>{if(!nr||!kan()||!A.last())return;if(e.button===2)sikte=true;if(e.button===0&&VAPNEN[nr].mag){avtryck=true;skjut()}})
addEventListener('mouseup',e=>{if(e.button===2)sikte=false;if(e.button===0){avtryck=false;spara()}})
addEventListener('contextmenu',e=>{if(nr)e.preventDefault()})
function klick(){   // vänsterklick till fots (punchClick i game.js). Svarar true när vapnet tog hand om det
 if(!nr||!kan())return false
 if(!VAPNEN[nr].mag)sla();else if(!A.last())skjut()   // pekskärm
 return true
}

export const VAPEN=globalThis.KVVAPEN={
 init(a){A=a;P=a.P},frame,kamera,kans,klick,las,undan,ladda,label,use,egen,annan,net,tvatta,aj,streck,pang,modell,hall,fritt,VAPNEN,stang,
 vald:id=>nr>0&&VAPNEN[nr].id===id,get meny(){return oppen},get nr(){return nr},get sikte(){return sikteK},at,
 _test:{skjut,sla,set sikte(v){sikte=v},get port(){return portK},narmast,traffa}}
