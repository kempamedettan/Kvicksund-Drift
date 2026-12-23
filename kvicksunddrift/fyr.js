// SPOILERVARNING (Filip): här ligger hela den andra berättelsen. Vill du uppleva den i spelet, läs inte vidare!
//
//
//
//
//
//
// Fyren på Kattskär: ett uppdrag för en spelare i taget, fast alla kan spela det samtidigt. Det börjar när Tolv över tre är klar.
// Den här filen är det enda som ligger ute i världen: dörrarna, bänken, båthuset, ledtrådarna och sparningen. Allt syns bara för den
// som har uppdraget. Rummen och minnena ligger i fyrspel.js och hämtas först när man öppnar en dörr. De är egna små världar med egen
// bild, så inget av dem skickas till andra och inget i Kvicksund ändras. Kroppen står i ett stängt rum så länge, så att ingen kan nå den.
import * as T from './three.js'
import {nyFigur,stallning,TYP,SAK} from './sixtenfilm.js'
import {UT} from './sixtenbas.js'
import {VAL} from './fyrbas.js'
import {stat,STEG} from './fyrstat.js'
import {MAL,MALTIPS,EFTER} from './fyrmanus.js'
const {PI,sin,cos,hypot,atan2,random,min,max,round}=Math
const BELONING=8000          // kronor första gången man blir klar (tillfällig siffra)
const TITEL='Fyrvaktare'
let fritt=0   // musen släpps när ett rum stängs. Då ska spelet inte tro att man tryckte på paus
let A=null,P=null,G=null,Y=null,q=null,spel=null,laddar=null,gang=false,hem=null,kort=null,kortT=0,klocka=0,las=0
// ---------------------------------------------------------------- platserna: [x, z, hur nära, vart dörren vetter]
const DORR={
 signe:{p:[-88,-199.5],n:[-1,0],r:2.6,rum:'kaj',t:()=>ar('signe')?'Prata med kvinnan på bänken':'Prata med Signe'},
 arvid:{p:[-187.2,-1338.95],n:[-.695,-.72],r:4.2,rum:'verkstad',t:()=>'Gå in i verkstaden'},
 majken:{p:[37.62,-61.32],n:[-.937,.35],r:3.4,rum:'museum',t:()=>'Gå in i telegrafmuseet'},
 ragnar:{p:[-83.4,-203.35],n:[0,1],r:2.8,rum:'bathus',t:()=>'Gå in i båthuset'},
 henrik:{p:[114.5,-1962.5],n:[0,-1],r:2.8,rum:'kontor',t:()=>'Gå in på kontoret'},
 ulla:{p:[78.6,-69.55],n:[.32,.947],r:2.8,rum:'arkiv',t:()=>'Gå ner i arkivet'},
 vera:{p:[-21.05,-441.4],n:[1,0],r:3.6,rum:'rum12',t:()=>'Knacka på rum 12'},
 katt:{p:[-71.6,-188],n:[0,1],r:4,rum:'katt',t:()=>'Åk till Kattskär'}}
const HUS=[-85.9,-210,-80.9,-203.4]     // båthusets väggar
const ar=s=>q?.d.steg===s,upplast=()=>!!q&&(globalThis.KVachHas?.('sixten2')||q.nr()>0||q.d.bel),fran=s=>q&&q.nr()>=STEG.indexOf(s)
const LISTA={signe:'signe',arvid:'arvid',m_rask:'arvid',arvid2:'arvid',majken:'majken',m_tora:'majken',majken2:'majken',ragnar:'ragnar',m_josef:'ragnar',ragnar2:'ragnar',henrik:'henrik',m_sterner:'henrik',henrik2:'henrik',ulla:'ulla',m_notarie:'ulla',ulla2:'ulla',vera:'vera',m_ingrid:'vera',vera2:'vera',katt:'katt',m_elof:'katt',katt2:'katt',slut:'slut',klar:'klar'}
const kap=()=>LISTA[q.d.steg],var_=()=>DORR[kap()==='slut'||kap()==='klar'?'signe':kap()]
// ---------------------------------------------------------------- det som syns i världen
const L=(c,o={})=>new T.MeshLambertMaterial({color:c,...o}),bit=(p,x,y,z,w,h,d,c,ry=0,rx=0)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==='number'?L(c):c);m.position.set(x,y,z);m.rotation.set(rx,ry,0);p.add(m);return m}
function skylt(t,w,h,bak='#1e2d3a',farg='#f0ead6',px=92){const c=document.createElement('canvas');c.width=1024;c.height=round(1024*h/w);const x=c.getContext('2d');x.fillStyle=bak;x.fillRect(0,0,c.width,c.height);x.strokeStyle=farg;x.lineWidth=8;x.strokeRect(14,14,c.width-28,c.height-28);x.fillStyle=farg;x.textAlign='center';x.textBaseline='middle';x.font='bold '+px+'px Georgia';x.fillText(t,512,c.height/2+4,940);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:m}))}
function dorr(g,farg,glas){bit(g,0,1.04,.02,1.02,2.12,.06,0xd8d2c0);bit(g,0,1.02,.05,.88,2.0,.05,farg);if(glas)bit(g,0,1.42,.08,.56,.66,.02,0x9fb6bc);else for(const y of [.55,1.45])bit(g,0,y,.08,.62,.62,.02,farg);bit(g,.33,1.0,.10,.05,.05,.06,0xc79a4a)}
const vaxl={}
function bygg(){
 Y=new T.Group();Y.name='fyren';Y.visible=false;G.add(Y);const plats=(k,p=DORR[k].p,n=DORR[k].n)=>{const g=new T.Group();g.position.set(p[0]+n[0]*.04,A.mark(p[0]+n[0]*.9,p[1]+n[1]*.9),p[1]+n[1]*.04);g.rotation.y=atan2(n[0],n[1]);Y.add(g);return vaxl[k]=g}
 // bänken i småbåtshamnen, och paketet i hennes knä
 {const g=plats('signe');for(let i=0;i<3;i++)bit(g,0,.45,-.13+i*.135,1.9,.04,.12,0x8a4a30);for(let i=0;i<2;i++)bit(g,0,.66+i*.17,-.27-i*.03,1.9,.11,.03,0x8a4a30);for(const x of [-.82,.82]){bit(g,x,.22,.12,.06,.45,.06,0x2a2c2e);bit(g,x,.47,-.25,.06,.95,.06,0x2a2c2e)}bit(g,.40,.60,.30,.36,.07,.27,0x27324a);bit(g,-.35,.61,0,.10,.28,.10,0x8a2f25);bit(g,-.08,.52,0,.08,.09,.08,0x3a6a7a);g.bank=1}
 {const g=plats('arvid'),b=new T.Group();b.position.set(-1.75,0,.75);b.rotation.y=.25;g.add(b);bit(b,0,.62,-.03,1.02,.72,.05,0x14100c,0,-.12);bit(b,0,.5,-.22,1.0,1.0,.04,0x3a2c20,0,.18);const s=skylt('RASKS MOTOR',.96,.34,'#2a241c','#e8c46a',120);s.position.set(0,.72,.012);s.rotation.x=-.12;b.add(s);const t=skylt('Motorer · Propellrar · Råd',.96,.20,'#2a241c','#e8dcc0',70);t.position.set(0,.44,.045);t.rotation.x=-.12;b.add(t)}
 {const g=plats('majken');dorr(g,0x6e7d68,1);const s=skylt('TELEGRAFMUSEUM',1.9,.32,'#5a2a22','#f4e6c0',96);s.position.set(0,2.42,.08);g.add(s)}
 {const g=plats('henrik');dorr(g,0x2a2c30,1);const s=skylt('STERNER & SÖNER',1.7,.28,'#1c1c20','#d8b45a',88);s.position.set(0,2.38,.08);g.add(s)}
 {const g=plats('ulla');dorr(g,0x4a3626);const s=skylt('ARKIV',.9,.26,'#2a241c','#e8dcc0',150);s.position.set(0,2.36,.08);g.add(s)}
 {const g=plats('vera');const s=skylt('12',.26,.26,'#f4eedd','#22303c',620);s.position.set(.75,1.62,.06);g.add(s);const m=new T.Sprite(new T.SpriteMaterial({map:sken(),color:0xffc870,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.scale.setScalar(2.4);m.position.set(1.7,1.5,.2);g.add(m);g.lampa=m}
 // det gröna båthuset. Det finns bara för den som letar efter det
 {const g=vaxl.ragnar=new T.Group(),[x0,z0,x1,z1]=HUS,w=x1-x0,d=z1-z0,y=min(A.mark(x0,z0),A.mark(x1,z0),A.mark(x0,z1),A.mark(x1,z1))-.15,H=2.7;g.position.set((x0+x1)/2,y,(z0+z1)/2);Y.add(g);bit(g,0,H/2,0,w,H,d,0x3d6650);for(let i=-5;i<=5;i++)for(const k of [-1,1])bit(g,i*w/11,H/2,k*(d/2+.02),.04,H,.03,0x2f5040);const f=new T.Shape();f.moveTo(-w/2,0);f.lineTo(w/2,0);f.lineTo(0,1.7);f.closePath();const gv=new T.Mesh(new T.ExtrudeGeometry(f,{depth:d,bevelEnabled:false}),L(0x3d6650));gv.position.set(0,H,-d/2);g.add(gv);const lu=atan2(1.7,w/2),tl=hypot(1.7,w/2)+.35;for(const k of [-1,1]){const t=bit(g,k*(w/4+.09),H+.85-.05,0,tl,.09,d+.6,0x33373a);t.rotation.z=-k*lu}const dg=new T.Group();dg.position.set(0,.15,d/2);g.add(dg);dorr(dg,0x2c4a3a);const s=skylt('MÅSEN',1.3,.3,'#e9e6da','#17334a',150);s.position.set(0,2.45,.08);dg.add(s);bit(g,-1.6,1.45,d/2+.02,.8,.8,.05,0xe6e0d0);bit(g,-1.6,1.45,d/2+.05,.66,.66,.03,0x2a3a42)}
 {const g=plats('katt',[-70.2,-190.2]);bit(g,0,.95,0,.09,1.9,.09,0x5a4a3a);const s=skylt('KATTSKÄR',1.1,.26,'#7a1f16','#fff1d0',150);s.position.set(0,1.62,.07);g.add(s);bit(g,0,1.62,.02,1.16,.32,.05,0x5a1a12)}
 TYP.fyrsigne={k:['#47553f','#33363c','#2a2226',null,null,'9.4','165.66.1.0.0.1.0.1.1'],ton:235}}
let skT=null;const sken=()=>{if(skT)return skT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.2,'#ffffff88');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64);return skT=new T.CanvasTexture(c)}
let signe=null,sagt=6
// stormlyktan i handen: på en själv och på andra som bär en
function lyktan(w,pa){if(!w)return;if(!pa){if(w.lykta)w.lykta.visible=false;return}if(!w.lykta){const q=w.arms?.find(a=>(typeof a[1]==='number'?a[1]:a[2])<0),f=q&&(typeof q[1]==='number'?q[2]:q[1]);if(!f?.add)return;w.lykta=SAK.lykta();w.lykta.position.set(0,-.56,.06);f.add(w.lykta)}w.lykta.visible=true}
function frame(dt){
 if(!P||!Y||FYR.minne)return;lyktan(globalThis.KVgubbe,FYR.lykta&&P.park&&!gang);const v=upplast()&&!A.home();Y.visible=v;if(!v){if(signe)signe.g.visible=false;return}
 klocka+=dt;const n=performance.now()/1000,i=s=>fran(s)
 vaxl.signe.visible=!['katt','m_elof','katt2'].includes(q.d.steg);for(const k of ['arvid','majken','ragnar','henrik','ulla','vera'])vaxl[k].visible=i(k);vaxl.katt.visible=kap()==='katt';vaxl.vera.lampa.material.opacity=.75+.05*sin(n*3)
 const b=DORR.signe.p,d=hypot(P.x-b[0],P.z-b[1]);if(globalThis.KVrider&&d<130&&vaxl.signe.visible){if(!signe){signe=nyFigur('fyrsigne');G.add(signe.g);signe.pos='sitt'}const f=signe,g=vaxl.signe;f.g.visible=true;f.g.position.set(b[0]+.02,g.position.y+.02-(f.ner||0)+.02,b[1]+.40);f.g.rotation.set(0,-PI/2,0);let a=atan2(P.x-b[0],P.z-b[1])+PI/2;a=atan2(sin(a),cos(a));f.head.rotation.y+=((d<5&&Math.abs(a)<1.3?a:0)-f.head.rotation.y)*min(1,dt*3);if(d<60)stallning(f,n,dt)
  if(ar('signe')&&d<16&&!gang&&(sagt-=dt)<0){sagt=17+random()*8;globalThis.KVspeak?.(f.mun,['Fjortonde november nittonhundratjugotre.','Vind nordväst, storm.','Allt väl. Allt väl. Allt väl.'][(random()*3)|0],4200)}}else if(signe)signe.g.visible=false
 if(!gang&&P.park&&q.d.steg!=='klar'){las+=dt;q.d.tid+=dt;if(las>20){las=0;q.spara()}}}
// ---------------------------------------------------------------- E
let hittad=null
function label(bil){hittad=null;if(!P?.park||!G||A.home()||gang||bil||!upplast())return '';let bast=9
 for(const k in DORR){const o=DORR[k];if(k==='signe'?!vaxl.signe.visible:k==='katt'?kap()!=='katt':!fran(k))continue;const x=o.p[0]+o.n[0]*.8,z=o.p[1]+o.n[1]*.8,d=hypot(P.x-x,P.z-z);if(d<o.r&&d<bast){bast=d;hittad=k}}
 return hittad?DORR[hittad].t():''}
function use(l){if(!l||!hittad||l!==DORR[hittad].t())return false;const k=hittad;oppna(k);return true}
// ---------------------------------------------------------------- att gå in, och komma ut igen
const ladda=()=>laddar||(laddar=import('./fyrspel.js').then(m=>spel=m).catch(e=>{laddar=null;throw e}))
function kladd(){const s=(P.style?.length&&!P.jet?P.style:null)||globalThis.KVOUTFIT||[],h=c=>typeof c==='string'&&/^#[0-9a-f]{6}/i.test(c)?parseInt(c.slice(1,7),16):null,H=[0x3a2a1c,0x5a3a22,0x8a5a32,0xb98a4e,0xd8b878,0xa8482a,0x1c1816,0x6a6a6e,0xc9c4b8,0xe8e4da];VAL.gestalt={rock:h(s[0])??0xe3dfd1,byxa:h(s[1])??0x34383c,mossa:h(s[3]),har:H[(parseInt(String(s[5]||'0').split('.')[1])||0)%10]}}
async function oppna(k,val){
 if(gang)return;gang=true;A.stanna();const s=svart();await s.in_();let m;try{m=await ladda()}catch(e){console.error(e);await s.ut();gang=false;A.notify('Det gick inte att öppna just nu. Kolla nätet och försök igen',4);return}
 kladd();VAL.hand=q.d.hand;VAL.marke=q.d.marke;try{const a=JSON.parse(localStorage.getItem('kvd.fyrval')||'{}');for(const k of ['lugn','vaxla','stor','lasbar'])if(a[k]!=null)VAL[k]=a[k]}catch{}
 hem={x:P.x,z:P.z,a:P.a,level:P.level||0,roadId:P.roadId??-1};A.gom();tyst(true);FYR.minne=true
 let slutet=null;try{slutet=await m.spela(val||k,q,{efter:p=>[...(EFTER[p][q.d.slut]||[]),...EFTER[p].alla],bakom:()=>s.bort()})}catch(e){console.error(e)}
 FYR.minne=false;fritt=performance.now()+900;try{localStorage.setItem('kvd.fyrval',JSON.stringify({lugn:VAL.lugn,vaxla:VAL.vaxla,stor:VAL.stor,lasbar:VAL.lasbar}))}catch{}
 const till=slutet?.nyss==='katt2'?{x:-72.4,z:-187.4,a:2.4,level:0,roadId:-1}:hem;s.nu();tyst(false);A.hem(till);q.spara();await s.ut();gang=false
 if(slutet?.nytt)setTimeout(()=>nytt(slutet),700)}
function nytt(s){
 if(q.har('vaktschema')&&!A.har('fyrbok')&&A.ge('fyrbok')<0)A.notify('Fyrjournalen får inte plats i fickorna. Släng något och prata med Signe igen',5)
 if(q.d.steg==='klar')return firande();visaKort()}
function firande(){
 globalThis.KVach?.('fyren');if(!q.d.bel){q.d.bel=1;q.spara();if(A.ge('stormlykta')<0)A.notify('Stormlyktan får inte plats i fickorna. Signe spar den åt dig',5);setTimeout(()=>{A.pengar(BELONING);A.notify('+'+BELONING+' kr · Titel: '+TITEL,5)},5200)}
 kolla();setTimeout(visaKort,9500)}
function kolla(){if(q.d.steg!=='klar'&&!q.d.bel)return;let t=0;const ge=id=>{if(!globalThis.KVachHas?.(id)){setTimeout(()=>globalThis.KVach?.(id),t+=5200)}};if(q.alla())ge('fyralla');if(q.d.framl.length>=7)ge('fyrtrappa');if(q.d.val.signe==='sagt')ge('fyrlykta')}
function svart(){const e=document.createElement('div');e.style.cssText='position:fixed;inset:0;background:#000;z-index:79;opacity:0;transition:opacity .4s;pointer-events:none';document.body.append(e);const v=ms=>new Promise(r=>setTimeout(r,ms));return {async in_(){e.offsetHeight;e.style.opacity=1;await v(430)},bort(){e.style.display='none'},nu(){e.style.display='';e.style.transition='none';e.style.opacity=1},async ut(){e.offsetHeight;e.style.transition='opacity .7s';await v(120);e.style.opacity=0;await v(720);e.remove()}}}
// ljudet ute i världen tystnar så länge. Rummen och minnena har en egen väg ut
let nod=null;function tyst(pa){const s=A.ljud();if(!s?.ac||!s.out)return;const v=globalThis.KVVOL?.v??.8,n=s.ac.currentTime;if(!nod||nod.context!==s.ac){nod=s.ac.createGain();nod.connect(s.ac.destination)}nod.gain.value=v;s.out.gain.cancelScheduledValues(n);s.out.gain.setTargetAtTime(pa?0:v,n,pa?.12:.5);if(pa)UT.o=nod;else setTimeout(()=>{if(!FYR.minne)UT.o=null},900)}
// ---------------------------------------------------------------- ledtråden, tipset och vägen
const text=()=>MAL[kap()];let tips=0
function visaKort(){if(A.home()||gang)return;if(!kort){const st=document.createElement('style');st.textContent='#fyrkort{position:fixed;left:50%;top:86px;transform:translate(-50%,-16px);z-index:19;box-sizing:border-box;width:min(88vw,470px);padding:13px 18px 12px;background:#e9dfc6;color:#241c13;border-radius:4px;box-shadow:0 10px 34px #0009;font:17px/1.35 Georgia,serif;opacity:0;transition:opacity .4s,transform .4s;pointer-events:none}#fyrkort.pa{opacity:1;transform:translate(-50%,0)}#fyrkort b{display:block;font-style:italic;color:#6b4a22;margin-bottom:3px}#fyrkort small{display:block;margin-top:7px;font-size:13.5px;color:#6b4a22}';document.head.append(st);kort=document.createElement('div');kort.id='fyrkort';kort.setAttribute('role','status');kort.innerHTML='<b></b><span></span><small></small>';document.body.append(kort)}
 kort.children[0].textContent=ar('klar')?'Fyren på Kattskär':'Ny ledtråd';kort.children[1].textContent=text();kort.children[2].textContent=ar('klar')?MALTIPS.klar[0]:'Tips, karta och allt du vet finns i fyrjournalen.';kort.classList.add('pa');clearTimeout(kortT);kortT=setTimeout(()=>kort.classList.remove('pa'),9500)}
function vagen(){const o=var_(),d=hypot(o.p[0]-P.x,o.p[1]-P.z);if(!A.visa?.({name:'Ledtråden',x:o.p[0]+o.n[0]*3,z:o.p[1]+o.n[1]*3,framme:'Här är det'}))A.notify('Kartan är upptagen av ett jobb. Avsluta det först',4);else A.notify('Vägen visas på kartan · '+(d>950?(d/1000).toFixed(1).replace('.',',')+' km':round(d/10)*10+' m'),4)}
async function bok(){if(gang||!upplast())return;try{await ladda()}catch{return A.notify('Det gick inte att öppna just nu',3)}VAL.hand=q.d.hand;VAL.marke=q.d.marke;kladd();A.stanna()
 spel.varldsbok(q,{mal:text,tips:()=>{const l=MALTIPS[kap()];return l[min(l.length-1,tips++)]},vag:ar('klar')?null:vagen,stang:A.stang,minne:k=>oppna(null,'m_'+k),om:()=>{q.nolla();setTimeout(visaKort,400)},upp:A.stang,klar:ar('klar'),titel:q.d.bel?TITEL:''})}
export const FYR=globalThis.KVFYR={minne:false,lykta:false,tand(){this.lykta=!this.lykta;A.notify(this.lykta?'Lyktan är tänd. Den syns hela vägen':'Lyktan är släckt',3)},net:()=>FYR.lykta?1:0,annan:(w,s)=>lyktan(w,!!s.ly&&!!s.f),label,use,frame,bok,
 init(a){A=a;P=a.P;q=stat({las:()=>JSON.parse(localStorage.getItem('kvd.fyr')||'null'),skriv:d=>localStorage.setItem('kvd.fyr',JSON.stringify(d))});q.mal=text},
 bygg(scene){G=scene;try{bygg()}catch(e){console.error(e)}},
 hinder:(x,z)=>!!P?.park&&fran('ragnar')&&x>HUS[0]-.3&&x<HUS[2]+.3&&z>HUS[1]-.3&&z<HUS[3]+.3,
 kolla:()=>{if(q)kolla()},
 get hur(){return !upplast()?'Något lyser ute på Mälaren. Men först måste Tolv över tre vara klar.':text()+(ar('klar')?'':'<br><br><b>Tips:</b> '+MALTIPS[kap()][0])},
 get kvar(){return q?q.d.bevis.length+q.d.fynd.length+' av 20':''},get steg(){return q?.d.steg},
 last:()=>FYR.minne||performance.now()<fritt,
 _:{get q(){return q},oppna,DORR,vaxl:()=>vaxl,till:s=>{q.d.steg=s;q.spara()}}}
