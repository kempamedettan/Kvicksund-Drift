// William 0.240: vapnen och vapenhandlaren i Markus garage. Alla siffror ligger överst. Vapnen är saker i hotbaren (VAPENSAKER läggs in i
// SAKER i game.js). Skotten träffar direkt (ingen kula som flyger), strecket i luften är bara för syns skull.
//
// Online: vp i spelarens läge = [vapnets nummer, hur högt man siktar, skottets nummer, x, y, z där skottet slog ner]. Den som skjuter eller slår
// avgör träffen. Meddelandet 'vapen': 's nr del' till den som blev träffad, 'n fotgängare nr vx vz' till alla när en fotgängare träffas
// När någon dör går 'kill' till alla (KVdied i world.js, William 0.269). Oskar 0.250: egna byggen skickar 's nr flaggor styrka knuffX knuffY knuffZ' (flaggor: 1 sitter
// i bil, 2 bara följdskada) och 't' när man tänder sina laddningar för hand. Det som flyger räknar alla ut själva från vp (vapenskott.js).
import * as T from './three.js'
import {BAS,VERSION,FORSLAG,koda,giltig,rakna,mekanik} from './vapenbygge.js'   // Oskar 0.250: egenbyggda vapen
import {byggModell} from './vapenmodell.js'
import {motor,marken} from './vapenskott.js'
const {PI,sin,cos,min,max,abs,hypot,exp,atan2,random,round}=Math,klamp=(v,a,b)=>max(a,min(b,v))

// skada i procent av livet (så att fem skott med Glocken alltid räcker, vilken level man än har), m = hur långt det når, takt = sekunder mellan skotten, mag = skott i magasinet, sprid = hur mycket det spretar, zoom = kamerans synfält när man siktar,
// skott = [antal, pris] när man köper ammunition. Ordningen är vapnets nummer online: lägg nya sist.
export const VAPNEN=[null,
 {id:'v_knog',n:'Knogjärn',typ:'nar',pris:70,skada:10,m:1.7,takt:.36,text:'Slår hårdare än bara nävarna'},
 {id:'v_kniv',n:'Kniv',typ:'nar',pris:110,skada:24,m:1.8,takt:.5,text:'Fem hugg räcker'},
 {id:'v_tra',n:'Basebollträ',typ:'nar',pris:90,skada:20,m:2.2,takt:.72,text:'Når längst. Rakt i skallen'},
 {id:'v_glock',n:'Glock',typ:'pistol',pris:540,skada:14,m:90,takt:.17,mag:17,sprid:.011,ladda:1.4,zoom:44,skott:[34,35],text:'Pålitlig pistol'},
 {id:'v_deagle',n:'Desert Eagle',typ:'pistol',pris:1140,skada:29,m:110,takt:.45,mag:7,sprid:.013,ladda:1.7,zoom:42,skott:[14,55],text:'Tung pistol som sparkar rejält'},
 {id:'v_mac',n:'Mac 10',typ:'pistol',pris:1440,skada:9,m:60,takt:.065,mag:30,sprid:.034,ladda:1.8,zoom:46,auto:true,skott:[60,65],text:'Håll in för att spruta. Spretar mycket'},
 {id:'v_ak',n:'AK 47',typ:'gevar',pris:2880,skada:18,m:180,takt:.1,mag:30,sprid:.016,ladda:2.2,zoom:36,auto:true,skott:[60,110],text:'Automatkarbin för långt håll'},
 {id:'v_kar',n:'KAR 98K',typ:'gevar',pris:2520,skada:50,m:350,takt:1.35,mag:5,sprid:.003,ladda:2.6,zoom:24,skott:[10,70],text:'Repetergevär. Två träffar räcker'},
 {id:'v_awp',n:'AWP',typ:'gevar',pris:5340,skada:70,m:500,takt:1.6,mag:5,sprid:.001,ladda:3.2,zoom:13,skott:[10,130],text:'Prickskyttegevär. Två träffar räcker, från hur långt håll som helst'},
 {id:'v_golf',n:'Golfklubba',typ:'nar',pris:210,skada:21,m:2.3,takt:.75,ach:'hio',text:'Bara för den som gjort en hole in one'}]
// William 0.269: alla vapen är låsta tills vidare. Sätt VAPENLAS till false för att öppna affären och smedjan igen (?vapen i adressen öppnar på den egna datorn, för tester)
export const VAPENLAS=!(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]vapen\b/.test(location.search))
const LASTEXT='På grund av rådande omständigheter har vi varit tvungna att låsa alla vapen.'
const LAS=2.6          // så nära måste någon vara för att man ska gå fram och slå just den (räckvidden plus ungefär en meter)
const BILSKYDD=.5      // så stor del av skadan som når den som sitter i en bil
const HANDLARE=[-1015.3,-1576.1,.6458,5.75,10.5]   // Markus hus och garagets mitt (samma tal som i platser.js)
// Oskar 0.250: egna byggen. De ligger på tre platser (v_eget1–3 i hotbaren) och har nummer BAS+kod, så att alla kan räkna ut dem
let byggen=[null,null,null];try{const q=JSON.parse(localStorage.getItem('kvd.byggen')||'null');if(q?.v===VERSION&&Array.isArray(q.l))byggen=byggen.map((_,i)=>{const s=q.l[i];return s&&giltig(s.kod)&&typeof s.namn==='string'?{kod:s.kod,namn:s.namn.slice(0,22)}:null})}catch{}
const vap=n=>VAPNEN[n]||(n>=BAS&&giltig(n-BAS)?rakna(n-BAS):undefined),egetNr=id=>/^v_eget[1-3]$/.test(id)?+id.slice(6)-1:-1
const nrAv=id=>{const e=egetNr(id);return e<0?VAPNEN.findIndex(v=>v&&v.id===id):byggen[e]?BAS+byggen[e].kod:0}

let hotId='',klickat=false;const mek=mekanik()   // vilken sak i hotbaren som är framme, och avtryckaren på egna byggen
let A=null,P=null,nr=0,sikte=false,avtryck=false,sikteK=0,nastaT=0,laddT=0,skottNr=0,skottTill=[0,0,0],slagT=null,kam=null,sparkY=0,lyss=false,hud=null,rott=0
const nu=()=>performance.now(),X=()=>globalThis.KVM?.x,scen=()=>globalThis.KVscene,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// ammunitionen: id → [i magasinet, i fickan]
let amm={};try{const v=JSON.parse(localStorage.getItem('kvd.ammo')||'{}');for(const w of VAPNEN)if(w?.mag&&Array.isArray(v[w.id]))amm[w.id]=[klamp(v[w.id][0]|0,0,w.mag),klamp(v[w.id][1]|0,0,999)]
 for(const s of byggen){const w=s&&rakna(s.kod),q=w&&v[w.id];if(Array.isArray(q))amm[w.id]=[klamp(q[0]|0,0,w.mag),klamp(q[1]|0,0,999)]}}catch{}
const ammo=w=>amm[w.id]||=[w.mag,w.varme?0:w.mag],spara=()=>{try{localStorage.setItem('kvd.ammo',JSON.stringify(amm))}catch{}}

// ---------------------------------------------------------------- modellerna: handen i origo, pipan mot +z, uppåt +y
const mats={},mat=c=>mats[c]||=new T.MeshLambertMaterial({color:c}),KUB=new T.BoxGeometry(1,1,1),ROR=new T.CylinderGeometry(.5,.5,1,10)
const SV=0x1c1e22,ST=0x3b3f45,TR=0x8a5230,TRL=0xb98246,SI=0xb9bec4,OL=0x4d5a3a
function modell(n){
 if(n>=BAS)return byggModell(n-BAS)
 const g=new T.Group(),b=(x,y,z,w,h,d,c,rx=0)=>{const m=new T.Mesh(KUB,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.x=rx;g.add(m);return m},
  r=(x,y,z,rad,l,c,rx=PI/2)=>{const m=new T.Mesh(ROR,mat(c));m.position.set(x,y,z);m.scale.set(rad*2,l,rad*2);m.rotation.x=rx;g.add(m);return m},id=vap(n)?.id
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
function rita(kod){   // kod: bara bilden av ett eget bygge
 const R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true}),W=300,H=130;R.setSize(W,H,false)
 const s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,.01,10);s.add(new T.HemisphereLight(0xffffff,0x9aa4b0,2.6));const l=new T.DirectionalLight(0xffffff,2.2);l.position.set(2,3,1);s.add(l)
 const alla=kod!=null?[[rakna(kod),BAS+kod]]:VAPNEN.map((v,i)=>[v,i])
 alla.forEach(([v,i])=>{if(!v)return;const m=modell(i);m.rotation.y=.0;s.add(m);const B=new T.Box3().setFromObject(m),o=B.getCenter(V()),z=B.getSize(V()),h=max(z.y*.62,z.z*.55*H/W,.05)
  c.top=h;c.bottom=-h;c.left=-h*W/H;c.right=h*W/H;c.updateProjectionMatrix();c.position.set(o.x-3,o.y+.5,o.z);c.lookAt(o);R.render(s,c);bilder[v.id]=R.domElement.toDataURL();s.remove(m)})
 R.dispose();R.forceContextLoss()
}
const bild=id=>{const e=egetNr(id);if(e>=0){const s=byggen[e];if(!s)return '';id='b'+s.kod;if(!bilder[id])try{rita(s.kod)}catch{}return bilder[id]||''}if(!bilder[id])try{rita()}catch{}return bilder[id]||''}
const IMG=id=>'<img alt="" style="width:46px;height:20px;object-fit:contain;vertical-align:middle" src="'+bild(id)+'">',tvattaNamn=s=>String(s).replace(/[&<>"]/g,'')
export const VAPENSAKER=Object.fromEntries(VAPNEN.filter(Boolean).map(v=>[v.id,{n:v.n,v:'Dra',behall:true,vapen:true,get i(){return '<img alt="" style="width:46px;height:20px;object-fit:contain;vertical-align:middle" src="'+bild(v.id)+'">'},use:()=>vaxla(v.id)}]))
for(const i of [0,1,2]){const id='v_eget'+(i+1);VAPENSAKER[id]={get n(){return tvattaNamn(byggen[i]?.namn||'Eget vapen')},v:'Dra',behall:true,vapen:true,get i(){return IMG(id)},use:()=>vaxla(id)}}   // Oskar 0.250

// ---------------------------------------------------------------- dra och stoppa undan
const kan=()=>nr>0&&A.kan()&&!P.swim&&!P.passenger&&!P.bus&&!P.jet&&!P.vaska&&!P.talk&&!P.cell
function undan(){hamtaSkott();if(!nr)return;nr=0;sikte=avtryck=false;laddT=0;slagT=null;A.rita()}
// Oskar: i eldstriden i Nyfors har man en pistol till låns, även när vapnen är låsta. Tomt id = lämna tillbaka den
let lanad=0,egna=null
function lana(id){
 if(!id){if(lanad){amm[VAPNEN[lanad].id]=egna;lanad=0;undan();spara()}return}
 const n=nrAv(id);if(n<1)return;const w=vap(n),a=ammo(w);if(!lanad){egna=[...a];lanad=n;a[0]=w.mag}a[1]=w.mag*3   // skotten i väskan tar inte slut
 if(nr||!A.kan())return;nr=n;hotId=id;klickat=false;laddT=0;nastaT=nu()+250;A.rita()}
function vaxla(id){
 if(VAPENLAS){A.notify(LASTEXT);return}
 const n=nrAv(id);if(!n)return;if(nr===n&&hotId===id){undan();return}
 if(!A.kan()||P.swim){A.notify('Kliv ur först · vapen använder man till fots');return}
 A.spoUndan();nr=n;hotId=id;klickat=false;mek.nolla(nu()+250);laddT=0;slagT=null;avtryck=false;nastaT=nu()+250;const w=vap(n);A.rita()
 A.notify(w.mag?w.n+' · högerklick siktar, vänsterklick skjuter, R laddar om':w.n+' framme · klicka för att slå',3)
}
const laddTid=w=>w.ladda*1000*(w.styck?1.25/w.mag:1)   // lösa patroner laddas en och en
function ladda(){
 const w=vap(nr);if(!w?.mag||laddT||!kan())return false
 const a=ammo(w);if(a[0]>=w.mag)return true
 if(!a[1]&&!w.varme){A.notify(w.bygge?'Slut på skott · köp mer av smeden hos Tommen':'Slut på skott · köp mer av vapenhandlaren');return true}
 laddT=nu()+laddTid(w);klack(420);return true
}

// ---------------------------------------------------------------- ljuden
let brus=null,banLjud=null   // banLjud: smedjans eget ljud när man öppnar den från startsidan
// Oskar: pistolerna låter som en riktig inspelning (ljud/pistol.wav, en Walther PPQ ur Free Firearm Sound Library, CC0). Tills den är laddad, och för andra vapen, används bruset i pang
const SKOTT={}   // fil → ljudet. AK:n har sin egen inspelning ur samma samling (AK-47)
const skottFil=w=>w.bygge?null:w.id==='v_ak'?'ak':w.typ==='pistol'?'pistol':null
function hamtaSkott(){const ac=(A.ljud()||banLjud)?.ac;if(ac)for(const f of ['pistol','ak'])hamta1(ac,f)}
function hamta1(ac,fil){const q=SKOTT[fil]||={buf:null,vid:0};if(q.buf||nu()<q.vid)return;q.vid=nu()+15000;fetch('ljud/'+fil+'.wav').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>{q.buf=b}).catch(()=>{})}
function pang(w,p,k=1){
 const S=A.ljud()||banLjud,ac=S?.ac;if(!ac||!S.out)return
 if(!brus){brus=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=brus.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}
 const d=hypot(p.x-P.x,p.z-P.z),sk=w.skada*(w.kulor||1),tung=sk>60?1:sk>35?.6:sk>22?.4:.15,t=ac.currentTime+min(1.5,d/340),v=(.26+tung*.3)*k/(1+(d/60)**2),l=.16+tung*.5;if(v<.003)return
 if(w.bygge&&(w.tut||w.sort==='puls'||w.sort==='strale'))return ton(S,w,t,v,k)
 const fil=skottFil(w);if(fil){hamtaSkott();const skottBuf=SKOTT[fil].buf;if(skottBuf){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=skottBuf;n.playbackRate.value=(fil==='pistol'&&tung>.3?.82:1)*(.96+random()*.08);f.type='lowpass';f.frequency.value=max(900,16000/(1+(d/45)**2));g.gain.value=min(1,v*1.7)
  n.connect(f).connect(g).connect(S.out);n.start(t);return}}
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=brus;f.type='lowpass';f.frequency.setValueAtTime(5200-tung*2200,t);f.frequency.exponentialRampToValueAtTime(240,t+l)
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+l);n.connect(f).connect(g).connect(S.out);n.start(t,random()*.4);n.stop(t+l+.03)
}
// Oskar 0.250: pulser piper nedåt, strålar surrar och tuban tutar
function ton(S,w,t,v,k){
 const ac=S.ac,o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter(),l=w.tut?.42:w.sort==='strale'?.12:.17;f.type='lowpass';f.frequency.value=w.tut?900:3200;o.type=w.tut?'sawtooth':w.sort==='strale'?'sawtooth':'square'
 const h=w.tut?[98,116,131][random()*3|0]:w.sort==='strale'?150+random()*14:760/(w.stor||1);o.frequency.setValueAtTime(h,t);if(!w.tut&&w.sort!=='strale')o.frequency.exponentialRampToValueAtTime(h*.22,t+l)
 g.gain.setValueAtTime(.0004,t);g.gain.exponentialRampToValueAtTime(max(.001,v*(w.tut?.8:.32)),t+(w.tut?.05:.008));g.gain.exponentialRampToValueAtTime(.0004,t+l);o.connect(f).connect(g).connect(S.out);o.start(t);o.stop(t+l+.02)
}
// det som händer när skotten är framme. d = avståndet dit
function dan(sort,d,w,r=2){
 const S=A.ljud()||banLjud,ac=S?.ac;if(!ac||!S.out)return;const t=ac.currentTime+min(1.5,d/340),v=1/(1+(d/(sort==='smäll'?70:16))**2);if(v<.01)return;const g=ac.createGain();g.connect(S.out)
 if(sort==='smäll'){if(!brus)return;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),l=.35+min(1.4,r*.16),st=w.snall?.16:.42;n.buffer=brus;f.type='lowpass';f.frequency.setValueAtTime(w.snall?2600:1500,t);f.frequency.exponentialRampToValueAtTime(70,t+l);g.gain.setValueAtTime(v*st*min(1.3,.5+r*.16),t);g.gain.exponentialRampToValueAtTime(.0004,t+l);n.connect(f).connect(g);n.start(t,random()*.3,l+.05);return}
 const o=ac.createOscillator(),[a,b,l]=sort==='studs'?[210,420,.09]:sort==='klick'?[900,500,.05]:[520,90,.12];o.type=sort==='studs'?'sine':'square';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+l);g.gain.setValueAtTime(v*(sort==='studs'?.12:.035),t);g.gain.exponentialRampToValueAtTime(.0004,t+l);o.connect(g);o.start(t);o.stop(t+l+.01)
}
function klack(f){const S=A.ljud()||banLjud,ac=S?.ac;if(!ac||!S.out)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0005,t+.05);o.connect(g).connect(S.out);o.start(t);o.stop(t+.06)}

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
const cyl=(o,d,x,y,z,r,h,langst,lag=.2)=>{const l=d.x*d.x+d.z*d.z||1e-9,t=lag?((x-o.x)*d.x+(z-o.z)*d.z)/l:max(1e-4,((x-o.x)*d.x+(z-o.z)*d.z)/l);if(t<lag||t>langst||hypot(o.x+d.x*t-x,o.z+d.z*t-z)>r)return 0;const Y=o.y+d.y*t;return Y>y-.05&&Y<y+h?t:0}
export function traffa(o,d,langst,start=0,tj=0){   // det första strålen träffar: {t,sort:'spelare'|'bil'|'folk'|'mur',…}. Oskar 0.250: tj = tjockleken på det som flyger, då är strålen kort
 const mur=tj?fritt2(o,d,langst):fritt(o,d,langst,start),lag=tj?0:.2;let b={t:mur,sort:mur<langst?'mur':'luft'}
 for(const q of globalThis.KVM?.spelare||[])if(q.foot){const t=cyl(o,d,q.x,q.y,q.z,.38+tj,q.du?1.4:1.9,b.t,lag);if(t>start&&t<b.t)b={t,sort:'spelare',id:q.id,namn:q.name,huvud:o.y+d.y*t-q.y>(q.du?1.05:1.5)}}
 for(const r of globalThis.KVM?.rides||[])if(r.who&&!r.empty){const y=globalThis.KVfoot?.(r.x,r.z,1e3)??A.hojd(r.x,r.z);const t=cyl(o,d,r.x,min(y,o.y+2),r.z,1.15+tj,1.7,b.t,lag);if(t>start&&t<b.t)b={t,sort:'bil',id:r.who,namn:r.name||'spelaren'}}
 if(A.trafik())A.cars.forEach((c,nr)=>{if(abs(c.x-o.x)>langst+3||c.hideUntil>nu())return;const t=cyl(o,d,c.x,A.hojd(c.x,c.z),c.z,1.05+tj,1.5,b.t,lag);if(t>start&&t<b.t)b={t,sort:'trafik',c,nr}})
 const f=globalThis.KVskottFolk?.(o,d,b.t,start);if(f&&f.t<b.t)b={...f,slag:f.sort,sort:'folk',huvud:f.h>1.5}
 const e=globalThis.KVSNUT?.traff?.(o,d,b.t,start);if(e&&e.t<b.t)b={...e,sort:'snut'}
 const y=globalThis.KVNYFORS?.skott?.(o,d,b.t,start);if(y&&y.t<b.t)b=y   // Oskar: eldstriden i Nyfors (brak.js)
 return b
}
function skjut(){
 const w=vap(nr),t=nu();if(!w?.mag||!kan()||laddT||t<nastaT||!kam)return
 const a=ammo(w);if(!a[0]){nastaT=t+350;if(a[1])ladda();else{klack(900);A.notify('Slut på skott · köp mer av vapenhandlaren')}return}
 a[0]--;nastaT=t+w.takt*1000;P.emote=null
 const d=V(0,0,-1).applyQuaternion(kam.quaternion),o=kam.position.clone(),s=lanad?0:w.sprid*(sikteK>.7?.45:1)*(1+min(1,hypot(P.vx||0,P.vz||0)/4))   // lånepistolen skjuter rakt på siktet
 d.x+=(random()-.5)*2*s;d.y+=(random()-.5)*2*s;d.z+=(random()-.5)*2*s;d.normalize()
 const start=max(.2,(P.x-o.x)*d.x+(P.z-o.z)*d.z+.25),q=traffa(o,d,w.m,start),till=o.clone().addScaledVector(d,q.t)
 // står det något mellan pipan och det man siktar på (ett hörn) slår skottet ner där
 const m=axel(),e=till.clone().sub(m),l=e.length();e.normalize();const vag=fritt(m,e,l-.35);let slut=till,tr=q
 if(vag<l-.6&&tr.sort!=='nyfors'){slut=m.clone().addScaledVector(e,vag);tr={sort:'mur'}}
 skottNr=skottNr%9999+1;skottTill=[slut.x,slut.y,slut.z];streck(m,slut,tr.sort==='spelare'||tr.sort==='folk'||tr.sort==='snut'||tr.sort==='nyfors');pang(w,m)
 sparkY+=(.012+w.skada*.0007)*(lanad?.3:1);P.look=klamp(P.look-(.006+w.skada*.0005)*(w.auto?.6:1)*(lanad?.12:1),-1.2,.6)
 traff(w,nr,tr,d);skram(w);if(!a[0]&&a[1])setTimeout(ladda,260)
}
let kryssT=0
// ---------------------------------------------------------------- Oskar 0.250: egna byggen. Skotten flyger i vapenskott.js, här är världen de flyger i
const stenAt=(x,y,z)=>A.hojd(x,z)>y+.02&&!(globalThis.KVfoot?.(x,z,y+.5)<y)||!!globalThis.KVsolid?.(x,z,y),sten=(x,y,z)=>stenAt(x,y,z)||A.vat(x,z)&&y<A.yta(x,z)
function fritt2(o,d,langst){const n=Math.ceil(langst/.2);for(let i=1;i<=n;i++){const t=langst*i/n;if(sten(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t))return max(0,t-langst/n)}return langst}
// de parkerade bilarna stoppar skotten (KVsolid känner bara hus och staket)
let parkL=[],parkT_=0
const parkerade=()=>{const t=nu();if(t-parkT_>400){parkT_=t;parkL=(globalThis.KVPARK?.()||[]).filter(e=>hypot(e.x-P.x,e.z-P.z)<230)}return parkL}
function stral(o,d,langst,start=0,tj=0){let b=traffa(o,d,langst,start,tj);for(const e of parkerade()){if(hypot(e.x-o.x,e.z-o.z)>b.t+3)continue;const t=cyl(o,d,e.x,A.hojd(e.x,e.z)+(e.level||0),e.z,1.15+tj,1.4,b.t,tj?0:.2);if(t>start&&t<b.t)b={t,sort:'mur'}}return b}
let saftT=0,spanade=new Map(),markena=null,egetT=0,hjalpT=0
const spelaren=id=>(globalThis.KVM?.spelare||[]).find(q=>q.id===id)
const M=motor({
 scen,stral,golv:(x,z,y)=>max(globalThis.KVfoot?.(x,z,y)??A.hojd(x,z),A.vat(x,z)?A.yta(x,z):-1e9),
 vand(p,d){for(const c of parkerade())if(hypot(p.x-c.x,p.z-c.z)<1.7&&abs(p.y-A.hojd(c.x,c.z)-(c.level||0)-.7)<1){const n=V(p.x-c.x,0,p.z-c.z).normalize();return d.clone().reflect(n)}
  const e=d.clone(),f=.45,X_=sten(p.x+Math.sign(d.x)*f,p.y+.05,p.z),Z_=sten(p.x,p.y+.05,p.z+Math.sign(d.z)*f);if(X_)e.x*=-1;if(Z_)e.z*=-1;if(!X_&&!Z_)e.y=d.y>0?-d.y:-d.y||.05;return e},
 nara(x,y,z,m,f){for(const q of globalThis.KVM?.spelare||[])if(q.foot&&hypot(q.x-x,q.z-z)<m&&abs(q.y+1-y)<m+1)f({sort:'spelare',id:q.id},q.x,q.y,q.z)
  globalThis.KVfolkNara?.(x,z,m,(slag,n,X,Y,Z)=>{if(abs(Y+1-y)<m+1)f({sort:'folk',slag,nr:n},X,Y,Z)});globalThis.KVSNUT?.nara?.(x,z,m,(o,X,Y,Z)=>{if(abs(Y+1-y)<m+1)f({...o,sort:'snut'},X,Y,Z)})},
 ge:traffBygge,plats(q){if(q==='jag')return [P.x,foten(),P.z];if(typeof q==='string'||q.sort==='spelare'||q.sort==='bil'){const s=spelaren(q.id||q);return s?[s.x,s.y,s.z]:null}
  if(q.sort==='trafik')return q.c.hideUntil>nu()?null:[q.c.x,A.hojd(q.c.x,q.c.z),q.c.z];if(q.sort==='folk'){let u=null;globalThis.KVfolkNara?.(P.x,P.z,300,(s,n,x,y,z)=>{if(s===q.slag&&n===q.nr)u=[x,y,z]});return u}return null},
 // mina egna smällar: de skadar, men de kastar mig också i luften (raketskutt)
 sjalv(w,p,r,k){if(!P.park||A.home()||P.passenger||P.jet||P.bus)return;const x=P.x-p.x,y=foten()+.9-p.y,z=P.z-p.z,l=hypot(x,y,z);if(l>r)return;const u=1-l/r;if(w.snall){gott(w,k*(.35+.65*u));return}
  knuffad(x/(l||1)*(4+9*u),(3.5+4.5*u)*(w.stot?1.6:1),z/(l||1)*(4+9*u));rott=max(rott,.5);A.skada(w.skada*k*.4*(.35+.65*u)*(w.stot?.25:1)*A.liv()/100,'sprängde sig själv')},
 bil(p,w,k){if(w.sort==='raket'&&!w.snall&&w.skada*k>=18&&globalThis.KVRPG?.PAKOPPLAD)globalThis.KVRPG.nara(p.x,p.y,p.z)},   // en stor smäll intill en bil gör vrak av den, men bara när RPG:n är påslagen (PAKOPPLAD i rpg.js), för den ritar vraken och skickar dem till andra
 ljud:(sort,p,w,r)=>dan(sort,hypot(p.x-P.x,p.z-P.z),w,r),
 mal(id){if(id!=null){const q=andras.get(id);return q?.p?V(...q.p):null}if(!kam)return null;const d=V(0,0,-1).applyQuaternion(kam.quaternion),s=M.aker();if(s)return s.x.clone().addScaledVector(d,30);const st=max(.2,(P.x-kam.position.x)*d.x+(P.z-kam.position.z)*d.z+.25);return kam.position.clone().addScaledVector(d,traffa(kam.position,d,220,st).t)}
})
function knuffad(vx,vy,vz){P.kbx=klamp((P.kbx||0)+vx*2.2,-34,34);P.kbz=klamp((P.kbz||0)+vz*2.2,-34,34);if(!P.swim){P.jumpV=klamp(max(P.jumpV||0,0)+vy,0,13);P.jumpY=max(P.jumpY||0,(P.roofY||0)+.02)}}
// läkande skott och Saften
function gott(w,k){if(w.hela){A.hela(w.skada*k*A.liv()/100);if(nu()-hjalpT>2500)A.notify('Du blev läkt',1.4)}else{P.energi=max(P.energi||0,8);if(nu()>saftT)A.notify('Saft! Snabbare och starkare i åtta sekunder',2);saftT=nu()+8000}hjalpT=nu()}
function skjutBygge(w,k){
 const t=nu(),a=ammo(w);if(!kam)return
 if(a[0]<1){if(t<nastaT)return;nastaT=t+350;if(a[1]||w.varme)ladda();else{klack(900);A.notify('Slut på skott · köp mer av smeden hos Tommen')}return}
 const n=min(mek.antal,Math.floor(a[0]));a[0]-=n;P.emote=null;egetT=t
 const duk=P.duck?.7:1,s=w.sprid*(sikteK>.7?.45:1)*duk*(1+(w.spring?0:min(1,hypot(P.vx||0,P.vz||0)/4)))+(n>1?.035:0),m=axel(),o=kam.position,d=V(0,0,-1).applyQuaternion(kam.quaternion),start=max(.2,(P.x-o.x)*d.x+(P.z-o.z)*d.z+.25)
 // står det något mellan pipan och det man siktar på (ett hörn) slår skottet ner där
 const hinder=p=>{const e=p.clone().sub(m),l=e.length();e.normalize();const vag=fritt(m,e,l-.35);return vag<l-.6?m.clone().addScaledVector(e,vag):null}
 for(let i=0;i<n;i++){skottNr=skottNr%9999+1;const p=M.skjut({w,o:o.clone(),q:kam.quaternion,m,k:k*(t<saftT?1.35:1),spr:s,start,fro:skottNr,hinder});if(p)skottTill=[p.x,p.y,p.z]}
 pang(w,m,w.ljud)
 const kraft=(.006+w.skada*w.kulor*.0004)*w.rekyl*(w.auto?.55:1)*duk*Math.sqrt(k);sparkY+=min(.2,.004+kraft*.8);P.look=klamp(P.look-min(.14,kraft),-1.2,.6)
 if(w.avgas)knuffad(d.x*min(8,1+w.takt*6),d.y>.1||P.jumpY>.1?min(4,w.takt*4):0,d.z*min(8,1+w.takt*6))
 if(!w.snall){globalThis.KVskram?.(P.x,P.z,(w.skada*w.kulor>60?45:32)*min(1.3,w.ljud));if(w.ljud>.3)globalThis.KVbrott?.('skott',P.x,P.z)}
 if(a[0]<1&&(a[1]||w.varme)&&w.tandare!=='hand')setTimeout(ladda,260)
}
// ett mål får k gånger skadan. o = {knuff:[x,y,z], ren: bara följdskada (blixt, eld på marken)}
function traffBygge(w,q,k,d,o={}){
 const n=BAS+w.kod;k=round(k*100)/100;kryssT=nu();const F=o.knuff?' '+o.knuff.map(v=>round(klamp(v,-20,20)*10)/10).join(' '):'',tung=globalThis.KVRPG?.PAKOPPLAD&&w.sort==='raket'&&o.knuff&&!w.snall&&w.skada*k>=18
 if(q.sort==='bil'&&tung){globalThis.KVRPG.bil('s'+q.id,q.t);return}
 if(q.sort==='spelare'||q.sort==='bil')X()?.send(q.id,'vapen','s '+n+' '+((q.sort==='bil'?1:0)+(o.ren?2:0)+(q.huvud&&!o.ren?4:0))+' '+k+F)   // den som blev träffad räknar själv ut skadan och elden
 else if(q.sort==='trafik'){if(tung)globalThis.KVRPG.bil('t'+q.nr);else if(!w.snall){globalThis.KVbrott?.('bil',q.c.x,q.c.z);klack(240)}}
 else if(!w.snall){const e=f=>{if(w.brand&&!o.ren)for(const i of [1,2,3])setTimeout(()=>f(w.skada*k*w.brand/3),i*1000)}
  if(q.sort==='folk'){folkSkada(q,round(w.skada*k*10)/10,n,d);e(s=>folkSkada(q,round(s*10)/10,n,{x:0,z:0}))}
  else if(q.sort==='snut'&&q.skada){q.skada(w.skada*k);e(s=>q.skada(s))}}
}
// siktena som visar mer än ögat ser: spaning, röntgen och bioskannern
function markTick(cam,menu){
 const w=vap(nr),t=nu(),pa=w?.bygge&&kan()&&!menu&&(w.spana||w.rontgen||w.bio),l=[];if(!pa&&!spanade.size){if(markena)markena([],cam);return}
 const lagg=(id,x,y,z,namn,liv)=>{const s=V(x,y+1.1,z).project(cam),mitt=s.z<1&&hypot(s.x*cam.aspect,s.y)<.16;if(pa&&sikteK>.6){if(w.spana&&mitt)spanade.set(id,t+10000);if(w.rontgen)l.push({x,y,z,sort:'rontgen'});if(w.bio)l.push({x,y,z,sort:'bio',liv,namn})}if(spanade.get(id)>t)l.push({x,y,z,sort:'spana',namn:(namn?namn+' · ':'')+round(hypot(x-P.x,z-P.z))+' m'})}
 for(const q of globalThis.KVM?.spelare||[])if(q.foot)lagg('s'+q.id,q.x,q.y,q.z,tvattaNamn(q.name||''),q.hv||100)
 globalThis.KVfolkNara?.(P.x,P.z,130,(s,n,x,y,z)=>lagg(s+n,x,y,z,'',globalThis.KVfolkLiv?.(s,n)??100));for(const [i,u] of spanade)if(u<t)spanade.delete(i)
 if(!markena){const e=document.createElement('div');e.style.cssText='position:fixed;inset:0;z-index:3;pointer-events:none';document.getElementById('hud').append(e);markena=marken(e)}markena(l,cam)
}
function traff(w,n,q,d){
 if(q.sort==='spelare'||q.sort==='bil'){X()?.send(q.id,'vapen','s '+n+' '+((q.sort==='bil'?1:0)+(q.huvud?4:0)));kryssT=nu();return true}
 if(q.sort==='folk'){kryssT=nu();folkSkada(q,w.skada,n,d);return true}
 if(q.sort==='snut'||q.sort==='nyfors'){kryssT=nu();q.skada(w.skada);return true}
 if(q.sort==='trafik'){globalThis.KVbrott?.('bil',q.c.x,q.c.z);klack(240)}
 return false
}
function folkSkada(q,skada,n,d){   // q från KVskottFolk: {slag:'w'|'c'|'p',nr}
 const F=[d.x,d.z].map(v=>round(v*100)/100)
 const dog=globalThis.KVfolkSkada?.(q.slag,q.nr,skada,...F)
 X()?.send('*','vapen','n '+q.slag+q.nr+' '+skada+' '+F.join(' '))
 globalThis.KVbrott?.(dog?'dod':'skada',P.x,P.z)
}
function skram(w){if(globalThis.KVNYFORS?.strid?.())return;globalThis.KVskram?.(P.x,P.z,w.mag&&w.skada>60?45:32);globalThis.KVbrott?.('skott',P.x,P.z)}

// ---------------------------------------------------------------- slagen. Den närmaste framför en blir träffad
function narmast(m=LAS,fram=-1){   // fram: hur rakt framför man måste ha den (cosinus)
 let b=null;const y=foten(),prova=(o,x,Y,z)=>{const d=hypot(x-P.x,z-P.z);if(d>m||abs(Y-y)>1.4)return;let k=(x-P.x)*cos(P.a)+(z-P.z)*sin(P.a);if(d>.3&&k/d<fram)return;const v=d-(d>.2?k/d:1)*.5;if(!b||v<b.v)b={...o,x,z,d,v}}
 for(const q of globalThis.KVM?.spelare||[])if(q.foot)prova({sort:'spelare',id:q.id},q.x,q.y,q.z)
 globalThis.KVfolkNara?.(P.x,P.z,m+.5,(slag,n,x,Y,z)=>prova({sort:'folk',slag,nr:n},x,Y,z))
 globalThis.KVSNUT?.nara?.(P.x,P.z,m+.5,(o,x,Y,z)=>prova({...o,sort:'snut'},x,Y,z))
 return b
}
// Oskar 0.276: ingen låsning. Man vänds inte och dras inte mot någon, slaget tar den närmaste av dem man har framför sig.
// Används också av de vanliga slagen (punchClick i game.js)
const las=(m=LAS)=>narmast(m,.5)
function sla(){
 const w=vap(nr),t=nu();if(t<nastaT)return
 const cam=P.a+(P.camA||0);P.a=cam;P.camA=0;const m=las(w.m+.35)
 nastaT=t+w.takt*1000;P.hand=-1;P.punch={side:-1,t0:t,done:true};P.punchAt=t;P.emote=null;A.sus();slagT={t:t+(w.takt>.6?210:130),m,n:nr}
}
function slagTick(){
 if(!slagT||nu()<slagT.t)return
 const {m,n}=slagT,w=vap(n);slagT=null;if(!w)return
 const q=narmast(w.m+.35,.5);if(!q||m&&q.id!==m.id&&q.nr!==m.nr&&q.d>w.m)return
 A.duns();traff(w,n,q,{x:cos(P.a),y:0,z:sin(P.a)})
}

// ---------------------------------------------------------------- att bli träffad
function lyssna(){
 if(lyss||!X()?.on)return;lyss=true
 X().on(d=>{
  if(d.k!=='vapen'||d.from===X().me||VAPENLAS)return
  const q=String(d.text||'').split(' ')
  if(q[0]==='s'&&d.to===X().me){const w=vap(+q[1]),s=(globalThis.KVM?.spelare||[]).find(s=>s.id===d.from);if(!w||!s||!w.fart&&hypot(s.x-P.x,s.z-P.z)>w.m+25)return
   const fl=q[2]|0,k=w.bygge?klamp(+q[3]||1,0,min(60,w.kulor*w.huvud*5.5)):1,kropp=w.skada*k*(P.park?1:BILSKYDD);if(w.snall){if(!A.dod())gott(w,k);return}
   if(w.brand&&!(fl&2))for(const i of [1,2,3])setTimeout(()=>{if(!A.home()&&!A.dod()&&!P.golf&&!P.casino&&!P.shop&&!P.garage&&!P.cell){rott=max(rott,.6);A.skada(kropp*w.brand/3*A.liv()/100,'brann upp')}},i*1000)
   aj(kropp,(d.name||'Någon')+(w.mag?' sköt dig':' slog dig'),+q[1],s,!!(fl&4));const f=q.slice(4,7).map(Number);if(f.length===3&&f.every(Number.isFinite)&&P.park&&!A.dod()&&!A.home()&&!P.passenger){const g=f.map(v=>klamp(v,-14,14));if(kropp>38)A.kasta(g[0],g[2],g[1]);else knuffad(...g)}}
  else if(q[0]==='t')M.tand(d.from)
  else if(q[0]==='n'&&q.length===5){const v=q.slice(2).map(Number);if(/^[wcp]/.test(q[1])&&v.every(Number.isFinite))globalThis.KVfolkSkada?.(q[1][0],q[1].slice(1),klamp(v[0],0,100),klamp(v[1],-1,1),klamp(v[2],-1,1),true)}
 })
}
function aj(skada,why,n,fran,huvud){
 if(A.home()||P.golf||P.casino||P.shop||P.garage||P.cell||A.dod())return
 rott=1;P.hurt=nu();P.hurtSide=random()<.5?-1:1;if(P.park){P.emote=null;A.duns()}
 P.senast={av:fran?.name||'Någon',sort:n,huvud,t:nu()};A.skada(skada*A.liv()/100,why);if(A.dod())undan()
}

// ---------------------------------------------------------------- kameran: över högra axeln, närmare när man siktar
function kamera(cam,x,y,z,a,dt){
 const w=vap(nr);{const s=w?.styr==='fjarr'&&kan()&&!P.aerial?M.aker():null;if(s){   // Oskar 0.250: man åker med raketen
  const v=a+(P.camA||0),lut=klamp(-P.look*1.25,-1.3,1.4),c=cos(v),s_=sin(v),cl=cos(lut),sl=sin(lut);cam.position.set(s.x.x-c*cl*1.8,s.x.y-sl*1.8+.5,s.x.z-s_*cl*1.8);cam.lookAt(cam.position.x+c*cl,cam.position.y+sl,cam.position.z+s_*cl);cam.fov=78;return true}}
 if(!w?.mag||!kan()||P.eye||P.aerial)return false
 sikteK+=((sikte&&!laddT?1:0)-sikteK)*(1-exp(-dt*12*(w.sikt||1)));sparkY*=exp(-dt*9)
 const v=a+(P.camA||0),k=(P.langd||1)*(P.krymp||1),lut=klamp(-P.look*.95+.05,-.85,1.15)+sparkY,c=cos(v),s=sin(v),cl=cos(lut),sl=sin(lut)
 const fram=max(0,2.7-1.35*sikteK),ut=.86-.3*sikteK;let bak=0
 const bx=x-s*ut*.6,by=y+(1.62-.34*(P.duckQ||0))*k,bz=z+c*ut*.6
 for(let t=.15;t<=fram+.01;t+=.15){const X=bx-c*cl*t-s*ut*.4*t/fram,Y=by-sl*t,Z=bz-s*cl*t+c*ut*.4*t/fram;if(globalThis.KVsolid?.(X,Z,Y)||A.hojd(X,Z)>Y-.15)break;bak=t}
 const u=bak/max(.01,fram);cam.position.set(bx-c*cl*bak-s*ut*.4*u,by-sl*bak,bz-s*cl*bak+c*ut*.4*u)
 cam.lookAt(cam.position.x+c*cl,cam.position.y+sl,cam.position.z+s*cl);cam.fov=62+(w.zoom-62)*sikteK
 return true
}
const kans=()=>nr&&vap(nr)?.mag&&kan()?1-.94*sikteK*(1-(vap(nr).zoom-5)/57):1   // musen går långsammare ju mer man zoomar in

// ---------------------------------------------------------------- vapnet i handen, på mig och de andra
const armar=b=>b.arms.map(a=>typeof a[1]==='number'?[a[0],a[2],a[1]]:a)   // life.js och world.js har olika ordning: [arm,underarm,sida]
function hall(b,n,lut,slagSek,laddar){
 if(b.vapen&&b.vapen.nr!==n){b.vapen.g.parent.remove(b.vapen.g);b.vapen.g.userData.kasta?.();b.vapen=null}
 if(!n)return
 {const u=b.vapen?.nr===n&&b.vapen.g.userData;if(u?.snurr&&nu()-(b.vapenT||0)<260)u.snurr.rotation.z+=.45;if(u?.pynt)u.pynt.rotation.y+=.05}
 const w=vap(n),l=armar(b),[o,u]=l.find(a=>a[2]<0),[O,U]=l.find(a=>a[2]>0)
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
 b.vapenT=egetT;if(visa||b.vapen)hall(b,visa,lutning(),P.punch?(nu()-P.punch.t0)/1000:null,laddT>0)
}
const andras=new Map()
function annan(namn,b,s,id=namn){
 const p=VAPENLAS&&!s.nb?0:s.vp,visa=p&&s.f&&!s.em&&!s.ra&&!s.sw&&!s.ph?p[0]:0
 if(visa||b.vapen)hall(b,visa,p?p[1]:0,s.pu?(globalThis.KVM.now()-s.pu[1])/1000:null,p?.[6])
 if(!p||!s.f)return
 const f=andras.get(id)?.n;andras.set(id,{n:p[2],p:[p[3],p[4],p[5]]});if(f==null||f===p[2]||!p[2])return
 const w=vap(p[0]);if(!w?.mag)return
 const g=b.g,y=g.rotation.y,f2=s.du?1.27:.62,m=V(g.position.x+sin(y)*f2-cos(y)*.24,g.position.y+(s.du?1.19:1.36),g.position.z+cos(y)*f2+sin(y)*.24);const t=V(p[3],p[4],p[5]);b.vapenT=nu();pang(w,m,w.ljud||1)
 if(w.bygge){const fler=w.fart?klamp((p[2]-f+9999)%9999,1,5):1;for(let i=0;i<fler;i++)M.annan(w,m,t,p[2]-i,id);return}   // Oskar 0.250: alla skott sedan förra läget
 streck(m,t,false)
 for(let i=1;i<min(8,w.kulor||1);i++){const l=m.distanceTo(t)*w.sprid*2;streck(m,V(t.x+(random()-.5)*l,t.y+(random()-.5)*l,t.z+(random()-.5)*l),false,true)}
}
const r2=v=>round(v*100)/100
const net=()=>{if(nr&&M.antal&&vap(nr)?.styr){const m=M.skott.some(s=>s.egen)&&M_mal();if(m)skottTill=[m.x,m.y,m.z]}return nr&&P.park?[nr,r2(lutning()),skottNr,...skottTill.map(r2),laddT?1:0]:0},M_mal=()=>{const s=M.aker(),d=kam&&V(0,0,-1).applyQuaternion(kam.quaternion);if(!d)return null;if(s)return s.x.clone().addScaledVector(d,30);return kam.position.clone().addScaledVector(d,traffa(kam.position,d,220,max(.2,(P.x-kam.position.x)*d.x+(P.z-kam.position.z)*d.z+.25)).t)}
function tvatta(p){if(!Array.isArray(p)||p.length!==7||!p.every(v=>Number.isFinite(+v))||!vap(p[0]))return 0
 return [Math.trunc(+p[0]),klamp(+p[1],-1,1.2),klamp(p[2]|0,0,9999),klamp(+p[3],-2e4,2e4),klamp(+p[4],-200,3e3),klamp(+p[5],-2e4,2e4),p[6]?1:0]}

// ---------------------------------------------------------------- korset, ammunitionen och det röda i kanten när man blir träffad
function byggHud(){
 const st=document.createElement('style');st.textContent=`#vkik{position:fixed;inset:0;z-index:3;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 0 37vh,#050707 37.4vh)}#vkik:before,#vkik:after{content:'';position:absolute;background:#111}#vkik:before{left:50%;width:2px;margin-left:-1px;top:13vh;bottom:13vh}#vkik:after{top:50%;height:2px;margin-top:-1px;left:calc(50% - 37vh);right:calc(50% - 37vh)}#vkik[hidden],#vupp[hidden]{display:none}
#vupp{position:fixed;left:50%;top:calc(50% + 34px);width:90px;margin-left:-45px;height:7px;z-index:4;background:#0008;border-radius:4px;overflow:hidden;pointer-events:none}#vupp i{display:block;height:100%;width:0;background:#ffb13d}
#vaffar .smed{display:flex;width:100%;align-items:center;gap:16px;margin:14px 0 4px;padding:14px 18px;border:0;border-radius:12px;background:#ffb13d;color:#1c1405;text-align:left;cursor:pointer;font:15px Arial;text-transform:none;letter-spacing:0}#vaffar .smed b{font:italic 30px Race,Arial;white-space:nowrap}#vkors{position:fixed;left:50%;top:50%;width:0;height:0;z-index:4;pointer-events:none}#vkors[hidden],#vammo[hidden]{display:none}
#vkors i{position:absolute;background:#fff;box-shadow:0 0 2px #000}#vkors i:nth-child(1){left:-1px;top:calc(-9px - var(--s));width:2px;height:9px}#vkors i:nth-child(2){left:-1px;top:var(--s);width:2px;height:9px}#vkors i:nth-child(3){top:-1px;left:calc(-9px - var(--s));width:9px;height:2px}#vkors i:nth-child(4){top:-1px;left:var(--s);width:9px;height:2px}
#vkors.traff i{background:#ff4a3d}#vkors.rund i{display:none}#vkors.rund:after{content:'';position:absolute;left:-5px;top:-5px;width:6px;height:6px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 2px #000,inset 0 0 2px #000}#vkors.rund.traff:after{border-color:#ff4a3d}#vammo{position:fixed;right:2.2vw;top:92px;z-index:4;pointer-events:none;color:#fff;text-align:right;font:700 15px Arial;text-shadow:0 2px 6px #000}#vammo b{display:block;font:italic 40px Race,Arial;line-height:1;color:#d6ff36}#vammo b small{font-size:22px;color:#fff}
#vrott{position:fixed;inset:0;z-index:3;pointer-events:none;box-shadow:inset 0 0 160px 50px #c4101a;opacity:0}
#vaffar{position:fixed;inset:0;z-index:31;display:flex;align-items:center;justify-content:center;background:#080a06b8}#vaffar[hidden]{display:none}#vaffar .vb{width:min(95vw,1040px);max-height:92vh;overflow:auto;background:#171b14f7;border:1px solid #ffffff26;border-radius:16px;padding:18px 24px;color:#fff;font:15px Arial}
#vaffar h2{margin:0;display:flex;align-items:center;gap:16px;font:italic 40px Race,Arial;color:#ffb13d}#vaffar h2 span{margin-left:auto;font:700 18px Arial;color:#d6ff36}#vaffar h2 button{border:0;background:none;color:#fff;font:24px Arial;cursor:pointer}#vaffar h3{margin:14px 0 8px;font:700 14px Arial;color:#b9c0ad}
#vaffar .vg{display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:10px}#vaffar .vk{background:#ffffff0d;border:1px solid #ffffff1f;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:5px}#vaffar .vk img{width:100%;height:74px;object-fit:contain}#vaffar .vk.last img{filter:brightness(0) opacity(.5)}
#vaffar .lasskylt{margin:16px 0;padding:18px 22px;background:#f6d046;color:#1c1405;border:4px solid #1c1405;border-radius:10px;font:700 21px/1.35 Arial;text-align:center}#vaffar .vk b{font-size:17px}#vaffar .vk p{margin:0;color:#c5cbbb;font-size:13px;min-height:32px}#vaffar .st{display:grid;grid-template-columns:62px 1fr;gap:3px 8px;align-items:center;font-size:12px;color:#b9c0ad}#vaffar .st i{height:6px;border-radius:3px;background:#ffffff1c;overflow:hidden}#vaffar .st u{display:block;height:100%;background:#ffb13d}
#vaffar .vk button{padding:9px;border:0;border-radius:8px;background:#ffb13d;color:#1c1405;font:700 14px Arial;cursor:pointer}#vaffar .vk button.am{background:#3a4131;color:#fff}#vaffar .vk button:disabled{background:#ffffff1a;color:#ffffff80;cursor:default}`
 document.head.append(st);const e=(id,h='')=>{const d=document.createElement('div');d.id=id;d.innerHTML=h;d.hidden=true;return d}
 hud={kors:e('vkors','<i></i><i></i><i></i><i></i>'),ammo:e('vammo'),rott:e('vrott'),kik:e('vkik'),upp:e('vupp','<i></i>'),affar:e('vaffar','<div class="vb"></div>')};hud.rott.hidden=false
 const H=document.getElementById('hud');H.append(hud.kik,hud.kors,hud.upp,hud.ammo,hud.rott);document.body.append(hud.affar);hud.affar.onclick=q=>{if(q.target===hud.affar)stang()}
}
let forraT=''
function hudTick(dt){
 if(!hud)byggHud()
 const w=vap(nr),skj=!!w?.mag&&kan();const kik=skj&&!!w.kik&&sikteK>.85&&!P.eye;hud.kik.hidden=!kik;hud.kors.hidden=!skj||kik;hud.ammo.hidden=!skj;{const u=mek.upp||(w?.snurr&&mek.snurr>.02?mek.snurr:0);hud.upp.hidden=!skj||!u;if(u)hud.upp.firstChild.style.width=u*100+'%'}
 if(skj){hud.kors.style.setProperty('--s',round(5+w.sprid*420*(1-.6*sikteK)+sparkY*160)+'px');hud.kors.className=(nu()-kryssT<160?'traff':'')+(lanad?' rund':'');const a=ammo(w),namn=w.bygge?VAPENSAKER[hotId]?.n||w.n:w.n,t=w.varme?namn+'<b>'+(laddT?'svalnar':round((1-a[0]/w.mag)*100)+'°')+'</b>':M.live()?namn+'<b>'+(w.salva||w.laddskott?'klicka!':'släpp!')+'</b>':laddT&&!w.styck?namn+'<b>laddar</b>':namn+'<b>'+Math.floor(a[0])+'<small> / '+a[1]+'</small></b>';if(t!==forraT)hud.ammo.innerHTML=forraT=t}
 rott=max(0,rott-dt*1.6);hud.rott.style.opacity=(rott*.75).toFixed(2)
}

// ---------------------------------------------------------------- vapenhandlaren: killen i jaktkläder, disken och menyn
let gubbe=null,port=null,sagt=0,oppen=false,y0=0,portK=0
const at=(f,r)=>{const [x,z,a,F,R]=HANDLARE,u=F+f,v=R+r;return [x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v]}
const DISK=[.75,-.35],LABEL='Titta på vapnen'
const nara=()=>{if(!P.park||A.home()||P.passenger)return false;const [x,z]=at(...DISK);return hypot(P.x-x,P.z-z)<1.7}
// Oskar 0.250: de egenbyggda vapnen säljs av smeden hemma hos Tommen (rummet och platserna: handelser.js), inte i garaget
let smed=null,smedSagt=0,hosSmed=false
const SMEDLABEL='Bygg eget vapen',naraSmed=()=>{const s=globalThis.KVHANDELSER?.SMED;return !!s&&!!P.park&&!A.home()&&!P.passenger&&hypot(P.x-s.x-s.kund[0],P.z-s.z-s.kund[1])<1.5}
const label=()=>oppen?'':nara()?LABEL:naraSmed()?SMEDLABEL:''
function use(l){if(l!==LABEL&&l!==SMEDLABEL)return false;hosSmed=l===SMEDLABEL;oppna();return true}
// skylten om att vapnen är låsta: en gul skiva med text, framsidan mot +z
function lasSkylt(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#1c1405';g.fillRect(0,0,1024,512);g.fillStyle='#f6d046';g.fillRect(18,18,988,476);g.fillStyle='#1c1405';g.textAlign='center'
 g.font='bold 92px Arial';g.fillText('VAPNEN ÄR LÅSTA',512,128);g.font='bold 56px Arial';['På grund av rådande','omständigheter har vi varit','tvungna att låsa alla vapen.'].forEach((t,i)=>g.fillText(t,512,238+i*82))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.5,.75),new T.MeshBasicMaterial({map:t}));m.raycast=()=>{};return m
}
function byggSmed(s){
 const g=new T.Group(),b=globalThis.KVnpc(),y=A.golv(s.x+s.plats[0],s.z+s.plats[1]);b.dress(['#2f3338','#26313f','#171614','#c4472f','','6.0','182.92.1.0.0'])
 b.g.visible=true; b.g.position.set(s.x+s.plats[0],y,s.z+s.plats[1]);b.g.rotation.y=PI/2;g.add(b.g)
 // väggen bakom: en skiva med ett vapen av varje stomme
 const v=new T.Group(),lada=(w,h,d,c,x,y,z)=>{const m=new T.Mesh(KUB,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);v.add(m)};v.position.set(s.x+s.vagg[0],y,s.z+s.vagg[1]);v.rotation.y=s.vagg[2];lada(.05,1.25,3,0x3c2f22,.03,1.6,0);lada(.07,.06,3.06,0x8a5f3a,.035,2.25,0);lada(.07,.06,3.06,0x8a5f3a,.035,.95,0)
 for(let i=0;i<4;i++){const f=FORSLAG.find(f=>f[1][0]===i);if(!f)continue;const m=byggModell(koda(f[1])),q=new T.Box3().setFromObject(m),l=q.getSize(V()),c=q.getCenter(V()),k=min(1.05/l.z,.5/l.y),h=new T.Group();m.position.sub(c);h.add(m);h.scale.setScalar(k);h.position.set(.08+l.x*k/2,i<2?1.95:1.32,i%2?.88:-.88);v.add(h)}
 if(VAPENLAS){const q=lasSkylt();q.position.set(.13,1.6,0);q.rotation.y=PI/2;v.add(q)}
 g.add(v);g.traverse(o=>{o.raycast=()=>{}});scen().add(g);return {g,b}
}
function smedTick(){
 const s=globalThis.KVHANDELSER?.SMED,har=!!s&&!!globalThis.KVHANDELSER.fest();if(!smed){if(!har||!scen()||!globalThis.KVrider)return;smed=byggSmed(s)}
 smed.g.visible=har;if(!har)return
 const v=atan2(P.x-s.x-s.plats[0],P.z-s.z-s.plats[1])-PI/2;smed.b.head.rotation.y=klamp(atan2(sin(v),cos(v)),-.9,.9)
 if(naraSmed()&&(!smedSagt||nu()-smedSagt>90000)){smedSagt=nu();sagSmed(VAPENLAS?LASTEXT:'Säg vad du vill ha, så bygger jag det.')}
}
const sagSmed=t=>smed&&globalThis.KVspeak?.(smed.b,t,4200)
function oppna(){if(!hud)byggHud();oppen=true;P.vaska=true;A.las();hud.affar.hidden=false;meny()}
function stang(){if(!oppen)return;oppen=false;P.vaska=false;hud.affar.hidden=true;A.fri()}
function meny(){
 const box=hud.affar.firstChild,kr=A.kr(),kort=(w,i)=>{const har=A.har(w.id),last=w.ach&&!A.ach(w.ach),a=w.mag&&ammo(w),st=(n,v)=>'<span>'+n+'</span><i><u style="width:'+round(klamp(v,.04,1)*100)+'%"></u></i>'
  return '<div class="vk'+(last?' last':'')+'"><img alt="" src="'+bild(w.id)+'"><b>'+w.n+'</b><p>'+(last?'Låst · låses upp med ett hemligt achievement':w.text)+'</p><div class="st">'+st('Skada',w.skada/100)+st('Räckvidd',w.mag?Math.sqrt(w.m/500):w.m/40)+st('Snabbhet',min(1,.13/w.takt))+'</div>'+
   '<button data-kop="'+i+'"'+(har||last||kr<w.pris?' disabled':'')+'>'+(har?'Köpt':last?'Låst':w.pris+' kr')+'</button>'+(w.mag&&har?'<button class="am" data-am="'+i+'"'+(kr<w.skott[1]?' disabled':'')+'>'+w.skott[0]+' skott · '+w.skott[1]+' kr (du har '+(a[0]+a[1])+')</button>':'')+'</div>'}
 if(VAPENLAS){box.innerHTML='<h2>'+(hosSmed?'Smedjan är stängd':'Vapnen är låsta')+'<button title="Stäng" style="margin-left:auto">✕</button></h2><div class="lasskylt">🔒 '+LASTEXT+'</div>'+(hosSmed?'':'<div class="vg">'+VAPNEN.map(w=>w?'<div class="vk last"><img alt="" src="'+bild(w.id)+'"><b>'+w.n+'</b><button disabled>🔒 Låst</button></div>':'').join('')+'</div>');box.querySelector('h2 button').onclick=stang;return}
 const del=(t,typ)=>'<h3>'+t+'</h3><div class="vg">'+VAPNEN.map((w,i)=>w&&w.typ===typ?kort(w,i):'').join('')+'</div>'
 const egna=byggen.map((s,i)=>{const id='v_eget'+(i+1);if(!s||!A.har(id))return '';const w=rakna(s.kod),a=ammo(w);return '<div class="vk"><img alt="" src="'+bild(id)+'"><b>'+tvattaNamn(s.namn)+'</b><p>'+w.n+'</p>'+(w.varme?'<p>Behöver inga skott, bara svalna</p></div>':'')+(w.varme?'':'<button class="am" data-eam="'+i+'"'+(kr<w.skott[1]?' disabled':'')+'>'+w.skott[0]+' skott · '+w.skott[1]+' kr (du har '+(Math.floor(a[0])+a[1])+')</button></div>')}).join('')
 box.innerHTML='<h2>'+(hosSmed?'Vad ska vi bygga?':'Vad ska du få lov att vara?')+'<span>'+kr+' kr</span><button title="Stäng">✕</button></h2>'+(hosSmed?'<button class="smed"><b>Bygg eget vapen</b><span>Raketer som kryper, strålar som läker, sniper eller gatling. Provskjut innan du betalar.</span></button>'+(egna?'<h3>Dina byggen</h3><div class="vg">'+egna+'</div>':''):del('Närstrid','nar')+del('Pistoler','pistol')+del('Gevär','gevar'))
 box.querySelector('h2 button').onclick=stang;if(hosSmed)box.querySelector('.smed').onclick=()=>smedja()
 for(const b of box.querySelectorAll('[data-eam]'))b.onclick=()=>{const w=rakna(byggen[+b.dataset.eam].kod);if(A.kr()<w.skott[1])return;A.pengar(-w.skott[1]);const a=ammo(w);a[1]=min(999,a[1]+w.skott[0]);spara();klack(620);meny()}
 for(const b of box.querySelectorAll('[data-kop]'))b.onclick=()=>{const w=VAPNEN[+b.dataset.kop];if(A.har(w.id)||A.kr()<w.pris)return;const i=A.ge(w.id);if(i<0){A.notify('Du har ingen plats för mer');return}
  A.pengar(-w.pris);if(w.mag){amm[w.id]=[w.mag,w.mag*2];spara()}klack(700);sag('Bra val. '+w.n+' är din.');A.notify(w.n+' · −'+w.pris+' kr · '+(i<6?'tryck '+(i+1):'öppna inventoryt (I)')+' för att dra',3.4);meny()}
 for(const b of box.querySelectorAll('[data-am]'))b.onclick=()=>{const w=VAPNEN[+b.dataset.am];if(A.kr()<w.skott[1])return;A.pengar(-w.skott[1]);const a=ammo(w);a[1]=min(999,a[1]+w.skott[0]);spara();klack(620);meny()}
}
// ---------------------------------------------------------------- Oskar 0.250: smedjan (vapensmedja.js) hämtas först när man öppnar den
let hamtar=false
const bygPris=(i,kod)=>{const s=byggen[i];return max(0,rakna(kod).pris-(s&&A.har('v_eget'+(i+1))?rakna(s.kod).pris:0))}   // man betalar mellanskillnaden
async function smedja(){
 if(VAPENLAS){A.notify(LASTEXT);return}
 if(hamtar)return;hamtar=true
 try{const m=await import('./vapensmedja.js');if(A.home()&&!banLjud)try{const ac=new AudioContext(),out=ac.createGain();out.gain.value=.5;out.connect(ac.destination);banLjud={ac,out}}catch{}
  m.oppna({kr:()=>A.kr(),platser:()=>byggen.map((s,i)=>s&&A.har('v_eget'+(i+1))?s:null),pang:(w,k)=>pang(w,P,w.ljud*min(1.5,k)),klack,ljud:dan,
   pris(i,kod){const s=byggen[i],har=s&&A.har('v_eget'+(i+1)),pris=bygPris(i,kod);if(har&&s.kod===kod)return {pris:0,kan:true,klar:true}
    if(A.home())return {pris,kan:false,varfor:'Här kan du bygga, provskjuta och spara ritningar. Vapnet köper du sedan av smeden hemma hos Tommen i Stensjöpärlan.'}
    return {pris,kan:A.kr()>=pris,varfor:A.kr()<pris?'Du har '+A.kr()+' kr. Spara ritningen så länge.':''}},
   kop(i,kod,namn){const id='v_eget'+(i+1),s=byggen[i],har=s&&A.har(id),pris=bygPris(i,kod);if(har&&s.kod===kod){s.namn=namn;sparaByggen();A.rita();return 'Nu heter den '+namn+'.'}
    if(A.home()||A.kr()<pris)return '';if(hotId===id)undan()
    const w=rakna(kod),gam=har?amm['b'+s.kod]:null;byggen[i]={kod,namn}
    if(!har&&A.ge(id)<0){byggen[i]=s;return 'Du har ingen plats för mer i fickorna.'}
    if(gam&&!byggen.some(q=>q&&q.kod===s.kod))delete amm['b'+s.kod];amm[w.id]=[w.mag,max(w.mag*2,gam?gam[0]+gam[1]-w.mag:0)];spara();sparaByggen();if(pris)A.pengar(-pris);A.rita();klack(700);sagSmed(namn+'. Den blev fin!');return namn+' är klar och ligger i din hotbar.'},
   stangd(){if(oppen)meny()}})
 }catch(e){console.error(e);A.notify('Smedjan gick inte att öppna')}finally{hamtar=false}
}
const sparaByggen=()=>{try{localStorage.setItem('kvd.byggen',JSON.stringify({v:VERSION,l:byggen}))}catch{}}
const sag=t=>gubbe&&globalThis.KVspeak?.(gubbe,t,4200)
function byggHandlare(){
 const s=scen();if(!s||!globalThis.KVrider)return
 gubbe=globalThis.KVnpc();gubbe.dress(['#46552f','#3b4527','#2b2019','#ff7a1f','','13.0','186.96.1.0.0'])
 const [x,z]=at(2.15,-.35);y0=A.golv(x,z);gubbe.g.position.set(x,y0,z);gubbe.g.rotation.y=PI/2-(HANDLARE[2]+PI);s.add(gubbe.g)
 if(VAPENLAS){const q=lasSkylt(),[a,b]=at(2.72,-.35);q.position.set(a,y0+2.3,b);q.rotation.y=-PI/2-HANDLARE[2];s.add(q)}
 port=new T.Group();const m=new T.MeshLambertMaterial({color:0xf4f3ee}),k=new T.MeshLambertMaterial({color:0xd2d2cc});for(let i=0;i<6;i++){const q=new T.Mesh(KUB,i%2?k:m);q.position.y=.18+i*.36;q.scale.set(.06,.355,5);port.add(q)}
 const [px,pz]=at(-3.74,0);port.position.set(px,y0,pz);port.rotation.y=-HANDLARE[2];s.add(port)
}
function handlareTick(dt){
 smedTick();if(oppen&&hosSmed&&!naraSmed())stang()
 const d=hypot(P.x-HANDLARE[0],P.z-HANDLARE[1]);if(!gubbe){if(d<220)byggHandlare();return}
 gubbe.g.visible=port.visible=d<220;if(d>220)return
 const [px,pz]=at(-3.7,0),folk=[P,...(globalThis.KVM?.spelare||[])];const oppna=folk.some(q=>hypot(q.x-px,q.z-pz)<8.5)
 portK+=klamp((oppna?1:0)-portK,-dt*.8,dt*.8);const lyft=portK*2.16;port.children.forEach((q,i)=>{const h=.18+i*.36+lyft,o=max(0,h-2.12);q.position.set(o>0?.1+o:0,min(h,2.24),0);q.rotation.z=o>0?PI/2:0})   // sektionerna rullar in under taket
 const [gx,gz]=[gubbe.g.position.x,gubbe.g.position.z],l=hypot(P.x-gx,P.z-gz);if(l<7){const v=atan2(P.x-gx,P.z-gz)-gubbe.g.rotation.y;gubbe.g.rotation.y+=atan2(sin(v),cos(v))*min(1,dt*4)}
 const [ix,iz]=at(0,0);if(P.park&&hypot(P.x-ix,P.z-iz)<4&&portK>.5){if(!sagt||nu()-sagt>90000)sag(VAPENLAS?LASTEXT:'Tjena grabben, vad ska du få lov att vara?');sagt=nu()}
 if(oppen&&!(hosSmed?naraSmed():nara()))stang()
}

// ---------------------------------------------------------------- varje bildruta, när kameran står rätt (world.js)
let sist=0
function frame(cam,menu){
 if(!A)return
 kam=cam;const t=nu(),dt=min(.1,(t-(sist||t))/1000);sist=t;lyssna();cam.updateMatrixWorld()
 if(nr&&(!lanad&&!A.har(hotId)||A.polis()))undan()
 if(nr&&!P.park)undan()
 const w=vap(nr);if(!kan()){sikte=avtryck=false}
 if(w?.mag&&kan()&&P.camA){const k=1-exp(-dt*14),v=P.camA*k;P.a+=v;P.camA-=v;if(abs(P.camA)<.002)P.camA=0}   // gubben vänder sig dit man siktar
 if(laddT&&t>=laddT){laddT=0;if(w?.varme)ammo(w)[0]=w.mag;else if(w?.styck){const a=ammo(w);if(a[1]&&a[0]<w.mag){a[0]++;a[1]--;klack(520);if(a[1]&&a[0]<w.mag)laddT=t+laddTid(w);else{spara();klack(640)}}}else if(w?.mag){const a=ammo(w),n=min(w.mag-a[0],a[1]);a[0]+=n;a[1]-=n;spara();klack(640)}}
 if(w?.bygge){const a=ammo(w);if(w.varme&&!laddT&&t-egetT>450)a[0]=min(w.mag,a[0]+dt*w.mag/w.ladda*.7)
  if(laddT&&w.styck&&a[0]>=1&&(avtryck||klickat))laddT=0
  if(!kan()||laddT&&!M.live())mek.nolla(t+60);else{const k=mek.tick(w,avtryck||klickat,t,dt,Math.floor(a[0]),M.live());if(mek.tand){M.tand();X()?.send('*','vapen','t')}if(k&&!laddT)skjutBygge(w,k)}
  if(a[0]<1&&!laddT&&!M.live()&&!M.aker()&&!mek.upp&&t-egetT>300&&(a[1]||w.varme))ladda();klickat=false}
 else if(w?.auto&&avtryck)skjut()
 slagTick();sparTick(dt);M.tick(dt);markTick(cam,menu);if(!menu)hudTick(dt);handlareTick(dt)
}
// musen: höger knapp siktar. Vänster knapp går hit också när höger redan är nere (då skickar webbläsaren inget nytt klick till spelet)
addEventListener('mousedown',e=>{if(!nr||!kan()||!A.last())return;if(e.button===2)sikte=true;if(e.button===0&&vap(nr).mag){avtryck=true;if(vap(nr).bygge)klickat=true;else skjut()}})
addEventListener('mouseup',e=>{if(e.button===2)sikte=false;if(e.button===0){avtryck=false;spara()}})
addEventListener('contextmenu',e=>{if(nr)e.preventDefault()})
function klick(){   // vänsterklick till fots (punchClick i game.js). Svarar true när vapnet tog hand om det
 if(!nr||!kan())return false
 if(!vap(nr).mag)sla();else if(!A.last()){if(vap(nr).bygge)klickat=true;else skjut()}   // pekskärm
 return true
}

export const VAPEN=globalThis.KVVAPEN={
 init(a){A=a;P=a.P},frame,kamera,kans,klick,las,undan,lana,ladda,label,use,egen,annan,net,tvatta,aj,streck,pang,modell,hall,fritt,VAPNEN,stang,bildNr:n=>{const w=vap(n);if(!w)return '';if(n<BAS)return bild(w.id);const k='b'+(n-BAS);if(!bilder[k])try{rita(n-BAS)}catch{}return bilder[k]||''},
 vald:id=>nr>0&&hotId===id,vap,smedja,get meny(){return oppen},get nr(){return nr},get sikte(){return sikteK},at,
 _test:{M,skjutBygge,get kam(){return kam},get byggen(){return byggen},set avtryck(v){avtryck=v},skjut,sla,set sikte(v){sikte=v},get port(){return portK},narmast,traffa}}
