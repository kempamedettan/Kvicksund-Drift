import './kontolagg.js'   // Oskar: måste stå först, lägger in kontots sparning innan något annat läser den
import {KONTO} from './konto.js'
import {nygubbe} from './nygubbe.js'   // Oskar: gör din gubbe vid första inloggningen
import * as BAND from './band.js'
import {stenLador,vidSten} from './tegelgarden.js'   // Oskar 0.245: stora stenen på skolgården
import {golfControls} from './golf.js'
import {MOT} from './mot.js'
import {TENNIS} from './tennis.js'
import {BASKET} from './basket.js'
import {flight,controls,suspension,hit,fleet,advanceTraffic,tumbling,units,VIKT,knuffa,krocka,KLASS,farKora,TRAIL,BERG} from './drive.js'
import './ragdoll.js'
import './tjanstebilar.js'   // William 0.169
import {bygg as byggBro} from './bro.js'
import {plan as garagePlan} from './garagelangan.js'   // Oskar 0.232
import {sodrahojd} from './sodrahojd.js'   // Oskar 0.237
import {mark as gardMark} from './ramsjo.js'   // William 0.175   // William 0.170
import {TAK} from './tak.js'
import {OLLEB} from './ollebat.js'   // Oskar 0.194: Olles båt vid Stensjöpärlan
import {FYR} from './fyr.js'   // Filip 0.202: en berättelse till. Läs inte filen om du vill uppleva den själv
import {SIXTEN} from './sixten.js'   // Filip 0.197: ett mysterium. Läs inte filen om du vill lösa det själv
import {GOTE} from './gote.js'   // Filip 0.176: Götes fiskebåt vid Gösholmen
import {FISKE,FISKSAKER} from './fiske.js'   // William 0.160: fisket och inventoryt
import {damm} from './damm.js'
import {STRAND} from './strand.js'   // William 0.157: strandkanterna
import {TAXI,AKERI} from './tjansteplatser.js'   // William 0.181
import {storkarta} from './storkarta.js'   // William 0.182
import {PLAN as SLAPPLAN,FAST as SLAPFAST,UPPLAG} from './batsam.js'
import {BTR} from './battrailer.js'   // William 0.220: båtar på släp
import {BAT} from './batar.js'   // William 0.180: båtarna man kan ta
import {hamnPlatser} from './hamnen.js'
import {civil,sort} from './trafikbilar.js'
import {parkerade,rutor,harIbland} from './parkerade.js'   // William 0.149
import {garage,points,vehicles} from './garage.js'
import {v12} from './v12.js'
import {subway,groundAt,heightAt,deck,roadHeight,trafficRoad} from './terrain.js'
import {world} from './world.js'
import {prepare as preparePlaces,hemHus} from './platser.js'
import * as T from './three.js'
import {HEMLIG} from './grondal.js'   // Kevin 1.37: den hemliga husbilen i Gröndal
import {forbered as nyaVagar} from './vagar.js'   // Oskar 0.246
import {ADMIN} from './admin.js'   // Oskar 0.246
import {gronska} from './gronska.js'
import {KR} from './krossbart.js'   // William 0.218: skyltar, stolpar, brevlådor och buskar som går sönder
import {tomter} from './tomter.js'   // William 1.08: buskar och staket längs tomtgränserna
import {stridsplan,glanta} from './stridsplan.js'
import {konvoj} from './konvoj.js'   // Kevin 0.208: militärkonvojen
import {uppdragsHus,uppdragsFarg} from './uppdragshus.js'   // William 0.274
import {sodrahus,byggHus} from './sodrahus.js'   // Isak 1.14: husen i södra Kvicksund
import {TUMBOHUS,TUMBOBORT} from './tumbohus.js'   // Isak 1.35: husen mellan Kvicksund och Gröndal
import {rattaHojder} from './hojder.js'   // William 0.266
import {NYHUS,NYBORT,nyaTomter} from './nyckelhus.js'   // William 0.277: resten av husen på Nyckelön och i södra Kvicksund
import {RASHUS,RASBORT} from './rasholmshus.js'   // William 0.265: husen längs Rasholmsvägen
import {TORN} from './brotorn.js'   // Isak 1.13: tornet på Kvicksundsbron
import {KLUBB} from './klubb.js'   // Isak 1.09: klubben under skjulet
import {JOBB,EKONOMI} from './jobb.js'   // Andersson 1.39: alla jobb (lastbil, paketbud, taxi)
import {MEK} from './mekaniker.js'   // William 0.154: mekanikern som kör fram bilen
import {NYFORS} from './nyfors.js'   // Oskar: Nyfors och smuggeluppdraget
import {HANDELSER} from './handelser.js'   // Oskar 0.192: händelserna på Stensjöpärlan
import {CORAL} from './missions.js'   // Oskar 0.192: Hampus Nemi och Coral Ivory
import {FOLK,GRILLKROCK} from './folk.js'   // William 0.255
import {PAPAJUN} from './papajun.js'   // William 0.271
import {POTTSKAR,POTTKROCK} from './pottskar.js'   // William 0.270
import {LOPGANG} from './lopgang.js'
import {HIMLEN} from './himlen.js'
import {TPLAN,mark as tennisMark} from './tennisplan.js'
import {HAST,HASTSPEC} from './hast.js'   // William 0.272
import {FEST,golv as festgolv} from './fest.js'   // William 0.263: hemmafesten hos William
import {WATZ,KROCK} from './perwatz.js'   // Andersson 1.41: Per Watz och elskåpen
import {SR,raceInit,RACEPLATS} from './streetrace.js'   // William 0.230: street racing
import {MACK} from './mack.js'   // William 0.235: bensinmacken som kan explodera
import {BILHALL,bilInit} from './bilhall.js'   // William 0.229: Bilsalongen
import {SKROT} from './skrot.js'   // Kevin 0.195: bilskroten
import {VERK,verkTick,tutaNu} from './verkstad.js'   // William 0.222
import {GARAGE} from './icagarage.js'   // William 0.163
import {RPG} from './rpg.js'   // Oskar 0.230
import {SNUT} from './snut.js'   // William 0.252: poliserna som jagar en
import {VARD} from './vard.js'
import {SEDLAR} from './sedlar.js'
import {POLIS,POLISBIL,polisSpec} from './polis.js'   // Andersson 1.41: polisen
import {BOSTAD} from './hus.js'   // Oskar 0.184: husköp
import {HOPP} from './stensjohopp.js'   // William 0.226
import {GRUPP} from './gruppen.js'   // William 0.205: Kvicksundsgruppen
import {gangvagar,SITTER} from './avkast.js'   // William 0.225
import {BOTER} from './boter.js'   // Oskar 0.177: fartböter, poliser vid vägen och Mailkorg
import {BUTIK} from './butiker.js'   // William 0.239
import {VAPEN,VAPENSAKER,VAPENLAS} from './vapen.js'   // William 0.240
import {karaktar} from './karaktar.js'   // Andersson 1.33: karaktären på Azitas
import './vader.js'   // Kevin 1.11: vädret (KVVADER)
import {jord} from './speedway.js'   // Kevin 1.43
import {BANA,KVNPC,BANKNAPP} from './racebana.js'   // Kevin 1.40: Eskilstuna Track & Resort och NPC-bilarna
import './casino.js'   // Kevin 0.61: det hemliga casinot (KVCASINO)
// Kevin: större karta. Norrut hela Nyckelövägen fram till väg 252 (bara höger mot rondellen vid 56:an),
// söderut hela väg 56 till Cpl Gröndal och E20 västerut till väg U 552 vid Broby.
// kx.json skrivs av Kevins karta/bygg_karta.py (OpenStreetMap, Microsofts byggnader, Copernicus-höjder). Ändra inte den för hand.
const $=id=>document.getElementById(id),[D,KX]=await Promise.all(['karta.json','kx.json'].map(async f=>(await fetch(f)).json())),KM=(()=>{
const [x0,z0,nx,nz]=KX.grid,O=KX.old
const pip=(x,z,p)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
// Höjder: ett större rutnät, kompisens höjder läggs in i mitten
const old=D.elev,oi=(O[0]-x0)/20,oj=(O[1]-z0)/20,elev=[]
for(let j=0;j<=nz;j++)elev.push(new Array(nx+1).fill(18))
for(const [i0,j0,w,h,b64] of KX.blocks){const s=atob(b64)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*2;let v=s.charCodeAt(k)|s.charCodeAt(k+1)<<8;if(v>32767)v-=65536;elev[j0+j][i0+i]=v}}
for(let j=0;j<old.length;j++)for(let i=0;i<old[j].length;i++)elev[oj+j][oi+i]=old[j][i]
D.elev=elev;if(!/gamlahojder/.test(location.search))rattaHojder(elev,oi,oj)   // William 0.266
// Land- och skogsrutor
const unb=(s,n)=>{const b=atob(s),a=new Uint8Array(n);for(let k=0;k<n;k++)a[k]=b.charCodeAt(k>>3)>>(k&7)&1;return a}
const solid=unb(KX.solid,nx*nz),wood=unb(KX.wood,nx*nz),oc=atob(D.solidCells),ow=atob(D.cover),ON=old[0].length-1,OZ=old.length-1
for(let j=0;j<OZ;j++)for(let i=0;i<ON;i++){const n=j*ON+i,m=(oj+j)*nx+oi+i;solid[m]=oc.charCodeAt(n>>3)>>(n%8)&1;wood[m]=ow.charCodeAt(n>>3)>>(n%8)&1}
D.grid={x0,z0,nx,nz,solid,wood};globalThis.KVkarta=D
D.mark=(x,z)=>{const b=D.bank;D.bank=null;const y=groundAt(D,x,z);D.bank=b;return y};byggBro(D);gardMark(D);tennisMark(D);sodrahojd(D);garagePlan(D);damm(D)   // D.mark: marken utan banken
// Strandbitar (rutor som är delvis land), indexerade per ruta för vattentestet
const oldLand=D.land.slice(),coastAt=new Map()
for(const p of KX.coast){let sx=0,sz=0;for(const q of p){sx+=q[0];sz+=q[1]}
 const k=Math.floor((sz/p.length-z0)/20)*nx+Math.floor((sx/p.length-x0)/20);if(!coastAt.has(k))coastAt.set(k,[]);coastAt.get(k).push(p)}
D.coast.push(...KX.coast)
// Sandkanten mot vattnet ritas längs D.land: strandlinjerna läggs in som platta "fram och tillbaka"-slingor (ingen yta)
for(const l of KX.shore)D.land.push(l.concat(l.slice(1,-1).reverse()))
D.fields.push(...KX.fields);D.meadows=KX.meadows
// Kevin 1.40: vägen genom depån vid racingbanan är en öppen asfaltplan på flygbilden, så bara infarten är kvar
for(const r of KX.roads){const i=r[0].findIndex(([x,z])=>Math.hypot(x-2937,z-3906)<2);if(i>0&&Math.hypot(r[0].at(-1)[0]-3095,r[0].at(-1)[1]-3809)<3){r[0].splice(i+1);if(Array.isArray(r[6]))r[6].splice(i)}}
D.roads.push(...KX.roads);D.junctions.push(...KX.junctions);D.houses.push(...KX.houses);D.trees.push(...KX.trees)
D.rail.push(...KX.rail);D.train.push(...KX.train);D.pine2=KX.pine
D.routes[0]=KX.routes[0];D.routes[1]=KX.routes[1]
// Avspärrningar: bilen krockar med dem (som med hus) och de ritas som rödvita bommar
D.closures=KX.closures
// Eskilstuna Track & Resort: banan och depån räknas som asfalt (grepp som på väg), väggar, räcken och hus går inte att köra igenom.
// Ytorna markeras med race så att spelets vanliga parkeringsfärg inte ritas på dem (17-racingbana.js ritar dem i stället).
{const R=Object.assign(KX.race,BANA,{blds:KX.race.blds.filter(b=>b[5].startsWith('lakt')).concat([[3049.8,3807,15.5,13,-.52,'torn']])})   // Kevin 1.43: huvudhuset, hallen och tälten har egna väggar (resorthus.js)   // Kevin 1.40: banan efter Lantmäteriets flygbild (racebana.js)
 for(const k of ['main','kart','skid','pad'])for(const p of R[k]){p.race=k;D.parks.push(p)}
 const wall=(l,w)=>{for(let i=1;i<l.length;i++){const [x1,z1]=l[i-1],[x2,z2]=l[i],L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.ceil(L/4))
  for(let k=0;k<n;k++){const f=(k+.5)/n;D.fixtures.push([x1+(x2-x1)*f,z1+(z2-z1)*f,L/n+.2,w,Math.atan2(z2-z1,x2-x1)])}}}
 for(const l of R.walls)wall(l,.7);for(const l of R.armco)wall(l,.5);for(const l of R.fence)wall(l,.3);for(const l of R.dack)wall(l,.6);for(const l of R.plast)wall(l,.6)
 for(const p of R.betong){p.race='betong';D.parks.push(p)}
 for(const [x,z,L,W,a] of R.blds)D.fixtures.push([x,z,L,W,a])
 globalThis.KVRACE=R}
// Båt-Sams båtupplag söder om verkstaden: grusplan med stängsel runt båtarna och fler båtar på bockar (19-batsam.js ritar).
// Läget efter OpenStreetMap (verkstaden och Småbåtsvägen) och satellitbilder. Infarten från Småbåtsvägen vid verkstaden är öppen.
// Gilliniels 0.168: Nätet följer insidan av Småbåtsvägen. Grinden står öppen längs butiken.
{const fence=[[-204.2,-1325.3],[-207.7,-1321.5],[-221.5,-1290.5],[-229.8,-1270],[-232.7,-1252.5],[-233.2,-1237],[-233,-1228],[-172,-1228],[-152,-1266],[-118,-1272],[-104,-1281],[-116,-1292],[-138,-1305]]
 const yard=[...fence,[-139.5,-1307.1],[-154.7,-1292.6],[-160.8,-1299.2],[-166.9,-1296.2],[-197.3,-1328.8]],boats=UPPLAG
 // Infarten till båtrampen (släpet står vid x -133) är öppen: varken stängsel eller båtar i vägen
 const ramp=(x,z)=>Math.abs(x+133)<9&&z>-1300&&z<-1220||x>-150&&x<-103&&z>-1286&&z<-1230   // William 0.220: hela planen är öppen
 for(const p of D.parks)if(p[0][0]===-207&&p[0][1]===-1327)p.race='batsam'
 yard.race='batsam';D.parks.push(yard);const plan=SLAPPLAN.map(p=>[...p]);plan.race='batsam';D.parks.push(plan);D.fixtures.push(...SLAPFAST)   // William 0.220: planen vid rampen (batsam.js)
 D.berths=[];D.fixtures=D.fixtures.filter(q=>q[2]!==7||q[3]!==2.64)   // William 0.236: båtarna är riktiga släp nu (UPPLAG i batsam.js)
 const gates=[[[-197.9,-1328.35],[-193.2,-1323.2]]]
 for(const path of [fence,...gates])for(let i=1;i<path.length;i++){const [x1,z1]=path[i-1],[x2,z2]=path[i],L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.ceil(L/4))
  for(let k=0;k<n;k++){const f=(k+.5)/n,x=x1+(x2-x1)*f,z=z1+(z2-z1)*f;if(!ramp(x,z))D.fixtures.push([x,z,L/n+.2,.3,Math.atan2(z2-z1,x2-x1)])}}
 globalThis.KVBS={fence,yard,boats,ramp,gates}}
// Kvicksund Padel vid vattnet (world.js ritar): staketet runt banan går inte att köra igenom, med en ingång på landsidan
{const x=155.8,z=-216.9,a=.03,c=Math.cos(a),s=Math.sin(a),at=(f,r)=>[x+c*f-s*r,z+s*f+c*r]
 D.fixtures.push([...at(0,5),20.4,.3,a],[...at(-5.75,-5),8.9,.3,a],[...at(5.75,-5),8.9,.3,a],[...at(-10,0),.3,10.4,a],[...at(10,0),.3,10.4,a])}
for(const [[x1,z1],[x2,z2]] of KX.closures){const a=Math.atan2(z2-z1,x2-x1),l=Math.hypot(x2-x1,z2-z1),n=Math.ceil(l/3)
 for(let i=0;i<n;i++){const f=(i+.5)/n;D.fixtures.push([x1+(x2-x1)*f,z1+(z2-z1)*f,l/n,1.1,a])}}
// Minikartan: skala (px per meter) så att bilden inte blir för stor för mobiler
const ms=.38,W=nx*20,H=nz*20
// Stora kartan i menyn visar området man kan köra i
const bx0=-4470,bx1=3410,bz0=-5870,bz1=5450,bs=Math.min(960/(bx1-bx0),1060/(bz1-bz0)),box=(960-(bx1-bx0)*bs)/2,boz=(1060-(bz1-bz0)*bs)/2
const inOld=n=>{const i=n%nx,j=(n-i)/nx;return i>=oi&&i<oi+ON&&j>=oj&&j<oj+OZ}
// Kevin 1.16: vägen ner till Stora Ekeby (lastbilsjobbet) hör till kartan, förut tog den slut 250 m före målet
KX.drive.push([[-1760,-5430],[-1760,-5860],[-1290,-5860],[-1290,-5430]])
const KM={x0,z0,W,H,ms,starts:KX.starts,labels:KX.labels,
 // utanför vägarna man får köra på
 edge:(x,z)=>!KX.drive.some(p=>pip(x,z,p))||KX.nodrive.some(p=>pip(x,z,p)),
 // i vattnet? (kompisens del testas som förut)
 wet:(x,z)=>{
  if(D.damm(x,z))return true   // William 0.180: golfdammarna
  if(x>=O[0]&&x<O[2]&&z>=O[1]&&z<O[3])return !oldLand.some(p=>pip(x,z,p))
  const i=Math.floor((x-x0)/20),j=Math.floor((z-z0)/20);if(i<0||j<0||i>=nx||j>=nz)return true
  const n=j*nx+i;if(solid[n])return false
  return !(coastAt.get(n)||[]).some(p=>pip(x,z,p))},
 land(ctx,path){ctx.fillStyle='#5b605c';for(let n=0;n<nx*nz;n++)if(solid[n]&&!inOld(n))ctx.fillRect(x0+n%nx*20,z0+Math.floor(n/nx)*20,20.6,20.6)
  for(const p of KX.coast)path(p,'#5b605c')},
 woods(ctx){for(let n=0;n<nx*nz;n++)if(wood[n])ctx.fillRect(x0+n%nx*20,z0+Math.floor(n/nx)*20,20,20)},
 // zoom: (ux,uy) är mitten av det man ser, i hela kartans bildpunkter (960×1060), zoom 1 = hela kartan
 bigX:x=>480+(box+(x-bx0)*bs-BV.ux)*BV.zoom,bigZ:z=>530+(boz+(z-bz0)*bs-BV.uy)*BV.zoom,
 bigInv:(fx,fy)=>[((fx*960-480)/BV.zoom+BV.ux-box)/bs+bx0,((fy*1060-530)/BV.zoom+BV.uy-boz)/bs+bz0],
 // William 0.182: ritas som vektorer (storkarta.js), med så många bildpunkter som skärmen har
 bigDraw(c){const h=c.canvas.getBoundingClientRect().height,S=Math.round(Math.max(1,Math.min(2,h*(globalThis.devicePixelRatio||1)/1060))*4)/4
  if(c.canvas.width!==960*S){c.canvas.width=960*S;c.canvas.height=1060*S}
  bigRita??=storkarta({D,KX,BV,solid,wood,nx,nz,x0,z0,inOld,land:oldLand,bs,box,boz,bx0,bz0,bx1,bz1,om:bigRedraw});bigRita(c,S);KM.rita=bigRita},
 mini(c,map,P){const k=ms/.5;c.drawImage(map,(P.x-x0)*ms-155*k,(P.z-z0)*ms-155*k,310*k,310*k,-263.5,-263.5,527,527)}}
let bigRita=null
const BV={zoom:1,ux:480,uy:530},MAXZOOM=130   // William 0.182: längst in ser man ungefär ICA:s parkering
KM.view=BV
// håll vyn inom kartan
function bvClamp(){BV.zoom=Math.max(1,Math.min(MAXZOOM,BV.zoom));const hw=480/BV.zoom,hh=530/BV.zoom
 BV.ux=Math.max(hw,Math.min(960-hw,BV.ux));BV.uy=Math.max(hh,Math.min(1060-hh,BV.uy))}
// rita om kartan (KM.redraw sätts av spelet: samma ritning som när man väljer startplats), högst en gång per bildruta
let redrawQueued=false
function bigRedraw(){if(redrawQueued)return;redrawQueued=true;requestAnimationFrame(()=>{redrawQueued=false;KM.redraw?.()})}
// scroll zoomar runt muspekaren, dra med musen flyttar kartan när den är inzoomad (ett drag väljer ingen startplats)
{const cv=document.getElementById('big'),panel=document.getElementById('panel')
 const at=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)/b.width*960,(e.clientY-b.top)/b.height*1060]}
 if(cv){
  cv.addEventListener('wheel',e=>{e.preventDefault()
   const [px,py]=at(e),wx=(px-480)/BV.zoom+BV.ux,wy=(py-530)/BV.zoom+BV.uy
   // scrollsteget i bildpunkter oavsett mus/pekplatta (rader och sidor räknas om), varje hack ca 30 % zoom
   const d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?600:1)||-e.deltaX
   BV.zoom*=Math.exp(-Math.max(-300,Math.min(300,d))*.0026);bvClamp()
   BV.ux=wx-(px-480)/BV.zoom;BV.uy=wy-(py-530)/BV.zoom;bvClamp();bigRedraw()},{passive:false})
  let drag=null,moved=false
  cv.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag=at(e);moved=false})
  addEventListener('pointermove',e=>{if(!drag)return;const p=at(e),dx=p[0]-drag[0],dy=p[1]-drag[1]
   if(!moved&&Math.hypot(dx,dy)<6)return
   moved=true;BV.ux-=dx/BV.zoom;BV.uy-=dy/BV.zoom;drag=p;bvClamp();bigRedraw()})
  addEventListener('pointerup',()=>{drag=null})
  if(panel)panel.addEventListener('click',e=>{if(moved&&e.target===cv){e.stopImmediatePropagation();moved=false}},true)
  cv.addEventListener('dblclick',e=>{BV.zoom=1;bvClamp();bigRedraw()})}}
// på breda skärmar: kartan fyller panelens höjd och listan bredvid blir lika hög (den rullar)
{const st=document.createElement('style')
 st.textContent='@media(min-aspect-ratio:4/5) and (min-width:700px){#big{width:min(80vh,58vw);height:calc(min(80vh,58vw)*1.1042);border-radius:12px 0 0 12px}#panel aside{max-height:calc(min(80vh,58vw)*1.1042);box-sizing:border-box}}'
 document.head.appendChild(st)}
globalThis.KM=KM
return KM

})(),PI=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),cos=Math.cos,sin=Math.sin
;for(const [x,z,v] of [[40,-270,200],[60,-270,150],[80,-270,100],[40,-250,240],[60,-250,200],[80,-250,150],[100,-250,110],[40,-230,310],[60,-230,300],[80,-230,285],[100,-230,250],[120,-230,230]])D.elev[(z-D.grid.z0)/20][(x-D.grid.x0)/20]=v
// Marken vid Piren och gång- och cykeltunneln under Kvicksundsbron (sakerna ritas i 03-piren.js).
// Ett eget höjdnät med 2,5 m rutor för x -40..100, z -290..-150 (heightAt läser D.pf där).
// Från flygfoto och Street View: stenstrand mot vattnet väster om huset, huset och den inhägnade gården ligger
// lågt (ca 2,4 m över sjön), gräset sluttar upp mot vägen, och cykelvägen går ner under bron i en tunnel
// precis norr om brofästet (golvet ca 0,55 m över sjön). Vägen, cykelfältet på bron och järnvägen ligger kvar
// på sin höjd ovanför tunneln (D.tun lägger tillbaka det som grävts bort, för väg 10, cykelfält 2 och spåret).
;(()=>{
 // Kevin 0.37: rutorna är 1,25 m (förut 2,5 m) så att slänter och kanter vid tunneln och stranden blir jämna
 const X0=-40,Z0=-290,NX=112,NZ=112,ST=1.25
 const sm=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
 // Brons koordinater (samma som 01-kvicksundsbron.js): s längs bron från södra fästet, r åt öster
 const S0=[9.79,-187.56],A=-1.92865,ca=Math.cos(A),sa=Math.sin(A)
 const sr=(x,z)=>{const dx=x-S0[0],dz=z-S0[1];return [dx*ca+dz*sa,-dx*sa+dz*ca]}
 const inF=(s,r)=>s>-3&&s<30&&r>-15.5&&r<12.5          // under bron/järnvägsbron
 const SLOT=[2.5,8.1]                                      // tunnelns spår i marken (väggarna står vid s 0–3 och 7,6–8,1)
 // remsan av mark under broarna ute över vattnet behålls som den är (annars blir det spetsar ner i vattnet)
 const inBand=(s,r)=>s>=10.6&&s<90&&r>-19&&r<16
 const inside=(x,z,p)=>{let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[q,t]=p[j];if((v>z)!=(t>z)&&x<(q-u)*(z-v)/(t-v)+u)b=!b}return b}
 // avstånd till en linje (polyline): [avstånd, sträcka längs linjen, sida (+1 = höger om färdriktningen åt +z-hållet)]
 function line(x,z,P){let best=1e9,bt=0,side=1,acc=0
  for(let i=1;i<P.length;i++){const [ax,az]=P[i-1],[bx,bz]=P[i],ux=bx-ax,uz=bz-az,l=Math.hypot(ux,uz)
   let t=((x-ax)*ux+(z-az)*uz)/(l*l);t=Math.max(0,Math.min(1,t));const ex=x-ax-t*ux,ez=z-az-t*uz,d=Math.hypot(ex,ez)
   if(d<best){best=d;bt=acc+t*l;side=(-uz*ex+ux*ez)>=0?1:-1}acc+=l}
  return [best,bt,side]}
 const polyDist=(x,z,p)=>{const [d]=line(x,z,[...p,p[0]]);return inside(x,z,p)?-d:d}
 // Cykelvägen (D.cycles[0] från OpenStreetMap) med två extra punkter vid tunnelns mynningar
 // Kevin 0.37: norra delen följer den ritade cykelvägen ända från järnvägen (z -150), så att backen ner mot tunneln
 // blir lång och jämn (ca 11 %) i stället för att störta 3 m på de sista 5 metrarna.
 const PATH=[[-0.3,-150.7],[-4.3,-159.8],[-8.29,-168.89],[-9.93,-173.58],[-10.73,-177.45],[-10.39,-180.38],[-8.94,-182.97],[-6.93,-185.17],[-5.24,-186.13],
  [19.6,-195.87],[37.4,-202.85],[40.26,-203.5],[48.1,-204.2],[63.3,-206.2],[65.5,-205.9],[73.1,-204.9]]
 const MOUTH=8,WALL=12                                     // tunnelns västra mynning, och där stödmuren slutar (vid 48.1,-204.2)
 const HP=[...Array(MOUTH).fill(null),.55,.55,2.5,2.75,3.3,4.2,4.35,null]
 const CUM=[0];for(let i=1;i<PATH.length;i++)CUM.push(CUM[i-1]+Math.hypot(PATH[i][0]-PATH[i-1][0],PATH[i][1]-PATH[i-1][1]))
 const LEN=CUM.at(-1)
 const base=(x,z)=>heightAt(D,x,z)
 HP[0]=base(...PATH[0]);HP[HP.length-1]=base(...PATH.at(-1))
 // Kevin 0.64: där grusvägen till Piren korsar cykelvägen låg marken 0,8 m för lågt, så bilen studsade innan rampen. Nu i höjd med vägen.
 for(const i of [13,14])HP[i]=base(...PATH[i])
 // jämn backe (mjuk i båda ändarna) från starten ner till mynningen
 for(let i=1;i<MOUTH;i++){const f=1-CUM[i]/CUM[MOUTH];HP[i]=.55+(HP[0]-.55)*f*f*(3-2*f)}
 const prof=t=>{for(let i=1;i<CUM.length;i++)if(t<=CUM[i]){const f=(t-CUM[i-1])/(CUM[i]-CUM[i-1]);return HP[i-1]+(HP[i]-HP[i-1])*f}return HP.at(-1)}
 // Stängslet runt gården vid huset (OpenStreetMap), grinden är sträckan från sista till första punkten
 const FENCE=[[33.5,-211.4],[26.1,-227.5],[36.3,-231.9],[44.1,-216.3],[41.9,-215.3]]
 // Strandlinjen från flygfoto (land på östra/södra sidan)
 const SHORE=[[18.2,-199.8],[20.5,-206.5],[21.8,-212],[21.2,-219],[20.6,-225],[21.4,-231.5],[23.6,-235.8],[27.5,-238.6],[33.5,-238.9],[40.4,-246],[52,-250.8],[57.5,-241.5],[58.5,-246],[66,-251.5]]
 const LAND=[...SHORE,[100,-251],[100,-170],[18,-170]]
 // Väster om järnvägen: banken runt spåret, cykelvägen längs stranden och vattnet i väster (flygfoto)
 const RAIL=[[-0.6,-183.5],[33.1,-93]]
 const WSH=[[-15.2,-150],[-14.8,-165],[-14.4,-178],[-14,-185],[-11.5,-190.5],[-6.5,-193.2],[0,-195]]
 const LANDW=[...WSH,[3,-195],[3,-150]]
 function design(x,z,noPath=false){
  const b=base(x,z);let h=b
  const [s,r]=sr(x,z),F=inF(s,r)
  if(F){if(s>SLOT[0]&&s<SLOT[1])h=.55;return h}
  if(inBand(s,r))return h
  if(x>-40&&x<3&&z>-196&&z<-156){
   // Kevin 0.37: sjön här är grund (högst 1,6 m) och botten går mjukt upp mot kanterna av området, där spelets
   // vanliga mark tar vid. Förut var det en fyrkantig grop, 13–15 m djup, med lodräta väggar runt om.
   const [dr]=line(x,z,RAIL),[dw]=line(x,z,WSH),land=inside(x,z,LANDW)
   let m=4.85-Math.max(0,dr-3.2)*.6;m=Math.min(m,land?-.9+.55*dw:Math.max(-1.6,-.9-.3*dw))
   const wz=sm(-156,-170,z)*sm(-40,-24,x)*Math.max(sm(-196,-184,z),sm(-20,-10,x));h=h*(1-wz)+m*wz
  }
  if(x>12&&x<58&&z<-196&&z>-258){
   const wE=sm(38,48,x),T=2.55+2.25*sm(-201,-196,z)
   h=T*(1-wE)+h*wE
   const wC=1-sm(0,3.5,polyDist(x,z,FENCE));h=h*(1-wC)+1.15*wC
   // Kevin 0.37: vattnet vid Piren är grunt (högst 1,6 m)
   // och botten går mjukt upp mot norr,
   // i stället för en 8 m djup grop med tvära kanter
   const [d]=line(x,z,SHORE),land=inside(x,z,LAND),hs=Math.min(h,land?-.9+.55*d:Math.max(-1.6,-.9-.3*d)),ws=(1-sm(50,57,x))*sm(13,16.5,r)*sm(-258,-246,z)   // r: avstånd ut från brovallen, vattnet går in under bron
   h=h+(hs-h)*ws
  }
  // Kevin 0.64: en jämn infart genom grinden ner till gården och huset i sluttningen
  {const dx=x-37.7,dz=z+213.35,k=dx*.42+dz*.907,q=Math.abs(dx*.907-dz*.42),w=sm(6,3.6,q)*sm(11.5,9,k)*sm(-7,-5,k)
   if(w>0)h+=(1.15+1.7*Math.max(0,Math.min(1,(k+4.5)/14))-h)*w}
  if(noPath)return h
  const [d,t,side]=line(x,z,PATH)
  if(d<16){const P=prof(t),w=sm(0,5,t)*sm(0,5,LEN-t),half=1.7,k=side>0?2.5:t<CUM[MOUTH]?.3:.7   // Kevin 0.37: flack slänt på norra sidan (stödmuren står på den andra)
   const flat=side>0?2.5:half   // Kevin 0.37: plant fram till stödmuren (som står 2,1–2,45 m ut), slänten börjar bakom den
   const hn=d<flat?P:h>P?Math.min(h,P+(d-flat)*k):Math.max(h,P-(d-flat)*k)
   h+=(hn-h)*w}
  return h
 }
 const pf=[],pb=[]
 for(let j=0;j<=NZ;j++){const a=[],u=[];pf.push(a);pb.push(u)
  for(let i=0;i<=NX;i++){const x=X0+i*ST,z=Z0+j*ST,b=base(x,z)
   // kanterna på nätet följer den vanliga marken så att det inte blir någon skarv
   const wR=sm(0,6,Math.min(x-X0,X0+NX*ST-x,z-Z0,Z0+NZ*ST-z))
   const h=b+(design(x,z)-b)*wR
   a.push(h*100);u.push(b*100)}}
 // Kevin 0.37: jämna ut marken väster om bron (rännor och toppar mellan viken, cykelvägen och brofästet)
 // och stranden vid Piren. Marken under broarna, cykelvägen, gården och huset rörs inte.
 {const keep=(x,z)=>{const [s,r]=sr(x,z);return inF(s,r)||inBand(s,r)&&r>-14.5||line(x,z,PATH)[0]<2.4||polyDist(x,z,FENCE)<4}   // brovallens västra kant jämnas (inget trappsteg), vägen, cykelfältet och spåret ligger kvar
  const west=(x,z)=>x<=5&&z>=-200,piren=(x,z,j,i)=>x>=8&&x<=58&&z>=-262&&z<=-194&&sr(x,z)[1]>19   // vid bron går vallen rakt ner i vattnet som förut
  const zone=pf.map((row,j)=>row.map((v,i)=>{const x=X0+i*ST,z=Z0+j*ST;return (west(x,z)||piren(x,z,j,i))&&!keep(x,z)}))
  for(let it=0;it<16;it++){const old=pf.map(r=>r.slice())
   for(let j=1;j<NZ;j++)for(let i=1;i<NX;i++){if(!zone[j][i])continue
    let sum=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)sum+=old[j+dj][i+di];pf[j][i]=sum/9}}}
 const lerp=(G,x,z)=>{let u=(x-X0)/ST,v=(z-Z0)/ST,i=Math.min(u|0,NX-1),j=Math.min(v|0,NZ-1),row=G[j],next=G[j+1];u-=i;v-=j
  return .01*(u>=v?(1-u)*row[i]+(u-v)*row[i+1]+v*next[i+1]:(1-v)*row[i]+(v-u)*next[i]+u*next[i+1])}
 D.pf=pf;D.pfS=ST
 // golvet i tunneln är helt plant (räknas exakt, inte från rutnätet)
 // Kevin 1.11: golvet fortsätter 0,7 m in under den tjocka västra väggen (s 0–3). Förut nådde cykelbanans kant dit
 // och lades på väggens höjd, så att en brun kil stack upp genom vägen inne i tunneln.
 D.pt=(x,z)=>{const [s,r]=sr(x,z);return s>SLOT[0]-.7&&s<SLOT[1]&&r>-15.5&&r<12.5?.55:null}
 // spelets egen mark ritas inte i tunneln och mellan tunneln och vattnet under bron (03-piren.js lägger golvet)
 // Kevin 1.11: inte heller i viken nedanför stationen (väster om järnvägen). Där låg den grova marken kvar under den fina
 // och stack ut som platta sandspetsar över vattnet. Där är det bara vatten (stranden ritas av den fina marken).
 D.hideFace=(a,b,c)=>{const x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3;if(x>-42&&x<-15.5&&z>-198&&z<-160)return true
  if(x<-22||x>30||z<-216||z>-168)return false
  const [s,r]=sr(x,z);return s>0&&s<10.6&&r>-15.5&&r<12.5}
 // vägen, cykelfältet och spåret ovanpå tunneln: lägg tillbaka det som grävts bort
 // Kevin 1.11: även cykelbana 4 (-6), som svänger av mot Piren precis vid brofästet. Förut föll bilen ner i tunneln där.
 D.tun=(id,x,z)=>{if(id<0&&id!==-4&&id!==-6&&id!==-99)return 0   // alla vanliga vägar (inte bara väg 10) läggs tillbaka över tunneln
  if(x<-22||x>30||z<-216||z>-168)return 0
  const [s,r]=sr(x,z);return inF(s,r)?Math.max(0,lerp(pb,x,z)-heightAt(D,x,z)):0}
 // trafikbilar som kör över tunneln ska ligga på bron
 // Kevin: hela området ovanför tunneln räknas som bron, inte bara där marken redan är bortgrävd under bilens mitt.
 // Annars mättes höjden under nosen eller bakdelen från tunnelns golv vid kanterna och bilarna dök ner i marken.
 globalThis.KVTUN=(x,z)=>{if(x<=-22||x>=30||z<=-216||z>=-168)return false;const [s,r]=sr(x,z);return inF(s,r)}
 // med i D.decks (utan lyft) så att spelet ritar väg 10 och cykelfält 2 på sin egen höjd
 D.decks.push([8,-192,0,1,40,[10],[2,4]])
 // huset vid Piren ritas om i 03-piren.js: ta bort kompisens och lägg till ett hinder i samma läge
 for(const h of D.houses)if(Math.abs(h[0]-36.75)<.2&&Math.abs(h[1]+229.12)<.2)h.gone=true
 // Kevin 0.64: det röda huset bakom ICA och poolen precis bredvid 56:an finns inte på riktigt
 D.trees=D.trees.filter(t=>Math.hypot(t[0]-37.8,t[1]+211.1)>3)   // Kevin 0.64: trädet stod mitt i grindhålet
 for(const h of D.houses)if(Math.abs(h[0]-65.35)<.2&&Math.abs(h[1]+90.56)<.2)h.gone=true
 {const i=D.pools.findIndex(p=>Math.abs(p[0]+71)<1&&Math.abs(p[1]+433.7)<1);if(i>=0)D.pools.splice(i,1)}
// Kevin: vanliga hus som står inuti varandra (kartdata som överlappar) – det mindre huset tas bort,
// annars sticker väggar och tak igenom varandra.
{const gen=D.houses.filter((h,i)=>!h.gone&&!D.ny?.[i]&&h[5]!==1&&!(h[5]>=10)),cell=new Map()
 const corners=([x,z,w,d,a])=>{const c=Math.cos(a),s=Math.sin(a);return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([f,r])=>[x+c*f-s*r,z+s*f+c*r])}
 const depth=(p,q)=>{let m=1e9;for(const P of [p,q])for(const k of [1,3]){let ux=P[k][0]-P[0][0],uz=P[k][1]-P[0][1],L=Math.hypot(ux,uz);ux/=L;uz/=L
  const A=p.map(([x,z])=>x*ux+z*uz),B=q.map(([x,z])=>x*ux+z*uz),o=Math.min(Math.max(...A),Math.max(...B))-Math.max(Math.min(...A),Math.min(...B))
  if(o<=0)return 0;m=Math.min(m,o)}return m}
 gen.sort((p,q)=>q[2]*q[3]-p[2]*p[3])
 for(const h of gen){const c=corners(h),gx=Math.floor(h[0]/40),gz=Math.floor(h[1]/40);let hit=false
  for(let i=gx-2;i<=gx+2&&!hit;i++)for(let j=gz-2;j<=gz+2&&!hit;j++)for(const o of cell.get(i*10000+j)||[])if(depth(c,o.c)>.3){hit=true;break}
  if(hit){h.gone=h.dubbel=true;continue}
  const k=gx*10000+gz;if(!cell.has(k))cell.set(k,[]);cell.get(k).push({c})}}
 D.fixtures.push([36.75,-229.12,6.6,4.5,1.1105])
 for(let i=0;i<FENCE.length-1;i++){const [x,z]=FENCE[i],[X,Z]=FENCE[i+1]   // Kevin 0.64: grinden (sista sträckan) står öppen
  D.fixtures.push([(x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),.25,Math.atan2(Z-z,X-x)])}
 globalThis.KVPIR={sr,inF,SLOT,line,inside,polyDist,PATH,prof,LEN,CUM,WALL,FENCE,SHORE,LAND,
  // William 0.96: taket över tunneln är fast mark (samma höjd som marken var innan tunneln grävdes)
  top:(x,z)=>KVTUN(x,z)?lerp(pb,x,z):null,
  // kameran stannar under taket när bilen är i tunneln
  under(x,z){const [s,r]=sr(x,z);return s>2&&s<8.6&&r>-19&&r<16},
  // rutor som 03-piren.js ritar mark på själv (med egna färger)
  pre:(x,z)=>design(x,z,true),
  zone(x,z){const [s,r]=sr(x,z);if(inF(s,r))return 0
   if(inBand(s,r)||s>-3&&s<30&&r>-19&&r<16&&s>8)return 0
   if(x>=12&&x<=44&&z>=-248&&z<=-196)return 1
   if(x>=-15.5&&x<=3&&z>=-196&&z<=-158)return 1
   const [d,t]=line(x,z,PATH);return d<9&&t>3&&t<CUM[WALL]?1:0}}
})()
const H=(x,z)=>heightAt(D,x,z)
let P={};globalThis.KVPLAYER=P;let home=true,paused=false,far=0,selected=0,save,road,clock=0,message=0,playing=false,keys={},sound=null
// Oskar 0.250: en lånad bil har sin egen skada (P.loan.dmg). Förut följde den egna bilens skada med, så var den sprängd gick alla bilar man tog bara i 60
{let egen={front:0,rear:0,left:0,right:0};Object.defineProperty(P,'dmg',{enumerable:true,configurable:true,get:()=>P.loan?P.loan.dmg||={front:0,rear:0,left:0,right:0}:egen,set(d){if(P.loan)P.loan.dmg=d;else egen=d}})}
// Kevin: trafikbilarna kör alltid vidare i stället för att försvinna vid slutet av sin rutt:
//  - vid slutet svänger de in på en annan väg som går förbi, eller vänder (U-sväng) in på rutten åt andra hållet
//  - går det inte (kartans kant) flyttas bilen bara när ingen spelare är i närheten
// Slumpvisa bilar svänger in på ICA Näras parkering vid bron (föraren kliver ur och går in i butiken) eller till OKQ8
// och tankar. Efter ärendet får bilen ett nytt utseende och kör ut på en slumpvis väg, så det är olika bilar varje gång.
// Värden (eller den som spelar ensam) bestämmer; gästerna får bilarnas lägen via KVM (12-tillsammans.js).
const KVTR=(()=>{
 let R=null,cars0=null
 const rnd=()=>Math.random()
 const hyp=Math.hypot,ang=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))
 // ---- platser. ICA: parkeringsrutor i en rad (rutans mitt, nosen mot norr), gången söder om dem, entrén vid den röda fasaden
 const ICA={name:'ica',gate:[60,-174],door:[58.3,-144.1],
  spot:i=>{if(i>=14)return ICA.extra[i-14];const cx=38.5+2.563*i,cz=-153.6-.849*i;return {x:cx,z:cz,a:-1.89,ax:cx+.314*4,az:cz+.949*4}},
  n:14,extra:[],start:[0,1,3,5,6,7],fast:new Set(),aisle:[-.949,.315],west:[30.5,-164.5],east:[[75.5,-179],[77,-168]],
  // Isak 1.29: på riktigt finns ingen infart från väster: man kör avfarten förbi hållplatsen och svänger in vid Tumbovägen
  in:[[34.2,-167.1],[52.7,-174.8],[63,-179.9],[72.5,-177.5],[77,-168]],out:[[77.5,-170],[71.5,-182.8],[61,-183.4],[50.9,-179.1],[32.4,-171.3]],used:new Set()}
 // OKQ8: två platser under pumptaket (bilen står öst–väst, nosen mot väster)
 const OKQ={name:'okq8',gate:[-205,-1357],
  spot:i=>({x:-227.3,z:i?-1374.3:-1368.6,a:Math.PI}),n:2,used:new Set()}
 // William 0.151: Papa Jun. Bilen svänger in från Tumbovägen, föraren går upp på terrassen, beställer i tikibaren och sätter sig
 const JUN={name:'jun',gate:[86,-150],first:true,S:[],spot:i=>JUN.S[i],n:0,used:new Set(),
  seats:[-9.65,-1.7,1.92],taken:new Set(),P:(f,r)=>{const q=globalThis.KVJUN,c=Math.cos(q.a),s=Math.sin(q.a);return [q.x+c*f-s*r,q.z+s*f+c*r]}}
 globalThis.KVJUNSTOLAR=JUN   // William 0.255: spelaren kan också sitta (folk.js)
 const LOTS=[ICA,OKQ,JUN]
 // ---- rutterna: start, slut, vad som går att svänga in på vid slutet, och var rutterna passerar parkeringarna
 function pose(r,t){const d={t:Math.max(.01,Math.min(r.length-.01,t)),ratio:1};r.place(d);return d}
 function init(cars){
  cars0=cars;R=[]
  JUN.S=rutor(D).filter(([x,z])=>x>80&&x<104&&z>-172&&z<-126).filter(([x,z])=>!PARK.some(e=>hyp(e.hem[0]-x,e.hem[1]-z)<1.6)).map(([x,z,a])=>({x,z,a:Math.cos(a)>0?a:a+Math.PI}));JUN.n=JUN.S.length
  for(const e of ICAP)ICA.fast.add(e.ruta)   // William 0.149: rutor med parkerade bilar
  for(const i of ICA.start)ICA.fast.add(i)   // Kevin 0.159: rutorna där man börjar spelet står alltid tomma
  for(const i of ICA.fast)ICA.used.add(i)
  for(const o of cars)if(!R[o.index])R[o.index]={place:o.place,length:o.length,i:o.index}
  for(const r of R){if(!r)continue
   r.samples=[];for(let t=1;t<r.length-1;t+=3){const p=pose(r,t);r.samples.push([t,p.x,p.z,p.a])}
   r.start=pose(r,.5);r.end=pose(r,r.length-.5)}
  for(const r of R){if(!r)continue
   r.join=[];r.uturn=null
   for(const q of R){if(!q||q===r)continue
    let best=null
    for(const [t,x,z,a] of q.samples){const d=hyp(x-r.end.x,z-r.end.z);if(d<14&&ang(a,r.end.a)<1.6&&(!best||d<best.d))best={q,t,d}}
    if(best)r.join.push(best)
    if(hyp(q.start.x-r.end.x,q.start.z-r.end.z)<15&&ang(q.start.a,r.end.a)<1.6)r.join.push({q,t:.5,d:hyp(q.start.x-r.end.x,q.start.z-r.end.z)})
    else if(hyp(q.start.x-r.end.x,q.start.z-r.end.z)<16)r.uturn={q,t:4}
   }
   // parkeringarna: var rutten går förbi (närmaste punkten inom 26 m)
   r.lots=[]
   for(const L of LOTS){let best=null
    for(const [t,x,z,a] of r.samples){const d=hyp(x-L.gate[0],z-L.gate[1]);if(d<26&&(!best||!L.first&&d<best.d))best={L,t,d}}
    // William 0.98: 56:an går förbi ICA:s västra infart. Bilar därifrån svänger också in (lite mer sällan, det är många).
    if(!best&&L===ICA)for(const [t,x,z] of r.samples){const d=hyp(x-ICA.west[0],z-ICA.west[1]);if(d<16&&(!best||d<best.d))best={L,t,d,big:true}}
    if(best)r.lots.push(best)}
  }
  // utfarter från parkeringarna: punkter på rutter som går förbi
  for(const L of LOTS){L.exits=[]
   for(const r of R)if(r)for(const p of r.lots)if(p.L===L&&L!==JUN&&p.t<r.length-40)L.exits.push({q:r,t:p.t+6})
   if(L===ICA)for(const r of R)if(r&&r.samples){let best=null;for(const [t,x,z] of r.samples){const d=hyp(x-ICA.west[0],z-ICA.west[1]);if(d<22&&(!best||d<best.d))best={q:r,t:t+4,d}}if(best&&best.t<r.length-40)L.exits.push(best)}}
 }
 // ---- kurvor: mjuka banor genom punkter, med given riktning i början och slutet
 function curve(pts,a0,a1){
  const out=[]
  for(let i=0;i<pts.length-1;i++){
   const p0=pts[i],p1=pts[i+1],l=hyp(p1[0]-p0[0],p1[1]-p0[1]),k=l*.42
   const t0=i===0&&a0!=null?[Math.cos(a0),Math.sin(a0)]:dirOf(pts[i-1]||p0,p1)
   const t1=i===pts.length-2&&a1!=null?[Math.cos(a1),Math.sin(a1)]:dirOf(p0,pts[i+2]||p1)
   const c1=[p0[0]+t0[0]*k,p0[1]+t0[1]*k],c2=[p1[0]-t1[0]*k,p1[1]-t1[1]*k]
   const n=Math.max(2,Math.ceil(l/.4))
   for(let j=i?1:0;j<=n;j++){const u=j/n,v=1-u
    out.push([v*v*v*p0[0]+3*v*v*u*c1[0]+3*v*u*u*c2[0]+u*u*u*p1[0],v*v*v*p0[1]+3*v*v*u*c1[1]+3*v*u*u*c2[1]+u*u*u*p1[1]])}
  }
  let s=0;out[0][2]=0;for(let i=1;i<out.length;i++){s+=hyp(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]);out[i][2]=s}
  return out
 }
 function dirOf(a,b){const l=hyp(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 function leg(pts,a0,a1,rev=false,vmax=5){return {c:curve(pts,a0,a1),s:0,rev,vmax}}
 // ---- spelarna (för att inte flytta bilar där någon ser)
 function players(ME){const l=[[ME.x,ME.z]];for(const p of globalThis.KVM?.spots||[])l.push(p);return l}
 const seen=(ME,x,z,r)=>players(ME).some(([u,v])=>hyp(u-x,v-z)<r)
 // ---- en bil lämnar rutten: följer sina etapper och gör sedan det som står i then
 function start(o,legs,then){o.busy={legs,then,k:0};o.lot=true;o.dodge=0;o.dodgeTo=null}
 function moveLeg(o,dt){
  const b=o.busy,L=b.legs[b.k];if(!L)return true
  const c=L.c,len=c[c.length-1][2],left=len-L.s
  const want=Math.min(L.vmax*(L.rev?.45:1),o.vaj??99,Math.sqrt(2*2.4*Math.max(0,left))+.5)
  o.speed=Math.max(0,(o.speed||0)+Math.max(-6*dt,Math.min(2.4*dt,want-(o.speed||0))))
  o.braking=want<o.speed-.5
  L.s=Math.min(len,L.s+o.speed*dt)
  let i=1;while(i<c.length-1&&c[i][2]<L.s)i++
  const p=c[i-1],q=c[i],u=(L.s-p[2])/Math.max(1e-6,q[2]-p[2])
  o.x=p[0]+(q[0]-p[0])*u;o.z=p[1]+(q[1]-p[1])*u
  const a=Math.atan2(q[1]-p[1],q[0]-p[0])+(L.rev?Math.PI:0)
  if(q[2]-p[2]>1e-4)o.a=a
  if(L.s>=len-.02){b.k++;if(!b.legs[b.k])return true}
  return false
 }
 function rejoin(o,q,t){
  o.index=q.i;o.place=q.place;o.length=q.length;o.t=t;o.busy=null;o.lot=false;o.cool=0;o.wait=0
  o.speed=Math.max(o.speed||0,4)
 }
 // vägen från där bilen står till en punkt på en rutt
 function toRoute(o,q,t,via=[]){const p=pose(q,t);return leg([[o.x,o.z],...via,[p.x,p.z]],o.a,p.a)}
 // ---- slutet av en rutt
 function end(o,cars,ME){
  if(!R)init(cars)
  const r=R[o.index];if(!r)return false
  // ICA vid bron: rutt 9 slutar vid parkeringen – ofta svänger bilen in
  if((!o.kind||o.kind==='car')&&r.lots.some(p=>p.L===ICA&&p.t>r.length-60)&&rnd()<.7&&errand(o,ICA))return true
  const opts=r.join.filter(j=>j.q.length-j.t>60&&farKora(o.kind,KLASS[j.q.i],j.q.i))   // William 0.147
  if(opts.length&&(!r.uturn||rnd()<.75)){
   const j=opts[Math.floor(rnd()*opts.length)],p=pose(j.q,j.t+10)
   start(o,[leg([[o.x,o.z],[p.x,p.z]],o.a,p.a)],()=>rejoin(o,j.q,j.t+10));return true
  }
  if(r.uturn&&o.kind!=='truck'){   // U-sväng: en båge över till körfältet åt andra hållet
   const q=r.uturn.q,p=pose(q,r.uturn.t),f=[Math.cos(o.a),Math.sin(o.a)],mx=(o.x+p.x)/2+f[0]*5,mz=(o.z+p.z)/2+f[1]*5
   start(o,[leg([[o.x,o.z],[mx,mz],[p.x,p.z]],o.a,p.a,false,3.2)],()=>rejoin(o,q,r.uturn.t));return true
  }
  // Kevin 0.161: lastbilarna från Tumbovägen blev stående i en hög utanför ICA. Nu svänger de vänster, kör avfarten ner och ut på 56:an
  if(o.kind==='truck'&&hyp(o.x-71.4,o.z+185.7)<14){
   let b=null;for(const q of R)if(q&&farKora('truck',KLASS[q.i],q.i)&&q!==r)for(const [t,x,z] of q.samples){const d=hyp(x-13,z+188);if(d<9&&t<q.length-300&&(!b||d<b.d))b={q,t,d}}
   if(b){const p=pose(b.q,b.t);start(o,[leg([[o.x,o.z],[66.2,-188.3],[58.5,-183.6],[50.9,-179.4],[34,-171.9],[p.x,p.z]],o.a,p.a,false,5.5)],()=>rejoin(o,b.q,b.t));return true}
  }
  // ingenstans att ta vägen: vänta tills ingen ser, flytta sedan bilen till en väg långt från alla spelare
  o.busy={wait:0};o.speed=0;return true
 }
 function teleport(o,ME){
  for(let n=0;n<40;n++){
   const r=R[Math.floor(rnd()*R.length)];if(!r||r.length<400||!farKora(o.kind,KLASS[r.i],r.i)||o.kind==='truck'&&rnd()>r.length/9000)continue   // Kevin 0.195: lastbilarna sprids efter hur långa vägarna är, så att de inte samlas på de korta
   const t=40+rnd()*(r.length-120),p=pose(r,t)
   if(seen(ME,p.x,p.z,320)||o.kind==='truck'&&(P.cars||[]).some(q=>q!==o&&hyp(q.x-p.x,q.z-p.z)<45))continue   // Kevin 0.195: aldrig ovanpå ett annat fordon
   o.look=Math.floor(rnd()*997);rejoin(o,r,t);o.place(o);return true
  }
  return false
 }
 // ---- ärenden: ICA (föraren handlar) och OKQ8 (föraren tankar)
 function errand(o,L,ruta){
  if(L===ICA&&ruta==null&&stangt())return false   // Kevin 0.159: ICA har stängt på natten
  let free=[...Array(L.n).keys()].filter(i=>!L.used.has(i))
  if(L===JUN)free=globalThis.KVJUN?free.filter(i=>{const s=L.spot(i),d=(s.x-o.x)*Math.cos(o.a)+(s.z-o.z)*Math.sin(o.a);return d>9&&d<48}):[]
  if(ruta==null&&!free.length)return false
  const i=ruta??free[Math.floor(rnd()*free.length)],s=L.spot(i);L.used.add(i)
  let legs
  if(L===JUN){
   const k=6.8,w=[s.x-Math.cos(s.a)*k-Math.cos(o.a)*5.5,s.z-Math.sin(s.a)*k-Math.sin(o.a)*5.5]
   legs=[leg([[o.x,o.z],w,[s.x,s.z]],o.a,s.a,false,4.5)]
  }else if(L===ICA){
   const fromWest=hyp(o.x-ICA.west[0],o.z-ICA.west[1])<hyp(o.x-ICA.east[0][0],o.z-ICA.east[0][1])
   const aw=ICA.aisle,before=[s.ax-aw[0]*6,s.az-aw[1]*6]
   const via=fromWest?ICA.in:ICA.east
   legs=[leg([[o.x,o.z],...via,before,[s.ax,s.az],[s.x,s.z]],o.a,s.a,false,4.5)]
  }else{
   legs=[leg([[o.x,o.z],[-208,-1361],[s.x+11,s.z],[s.x,s.z]],o.a,s.a,false,4.5)]
  }
  start(o,legs,()=>park(o,L,i))
  return true
 }
 function park(o,L,i,ut){
  const s=L.spot(i),lx=Math.sin(o.a),lz=-Math.cos(o.a)   // förarsidan (vänster)
  o.speed=0;o.braking=false
  const W={x:o.x+lx*1.25,z:o.z+lz*1.25,a:o.a,walk:0,car:[o.x+lx*1.25,o.z+lz*1.25]}
  o.walker=W
  // William 0.98: föraren går verkligen in i butiken: till en hylla, sedan till kassan, och ut igen
  if(L===ICA){const h=ICA.house||(ICA.house=D.houses.find(o=>o[5]===1)),D2=(f,r)=>[h[0]-Math.cos(h[4])*f-Math.sin(h[4])*r,h[1]-Math.sin(h[4])*f+Math.cos(h[4])*r]   // Isak 1.29: spegelvänd butik
   // Isak 1.31: in genom slussens vänstra dörr, till en hylla och tillbaka, sedan kassan och ut genom den högra dörren
  const nav=[-.4,-9.7],ut=[3.7,-9.7],shelf=[[[-.6,-12.7],[-6,-12.65]],[nav,[-7,-9.5]],[nav,[2.4,-10.4]],[nav,ut,[3.5,-7],[3.6,-4.35],[1,-4.35]],[nav,[-4.2,-9.6],[-4.2,-6.8],[-7,-6.85]]][Math.floor(rnd()*5)]
  const go=l=>l.map(p=>({to:D2(...p)}))
   W.plan=h?[{to:ICA.door},{to:D2(5.9,-19.6)},{to:D2(3.2,-17.4)},...go([[3.2,-14.8],[3.2,-13.1],[-.5,-13.1],...shelf]),{stand:6+rnd()*12,face:rnd()*6.28},...go([...shelf.slice(0,-1).reverse(),nav,[5.2,-9.7],[5.3,-7.9]]),{stand:4+rnd()*3,face:Math.atan2(...(([a,b],[c,d])=>[d-b,c-a])(D2(5.3,-7.9),D2(7.55,-7.9)))},...go([[5.3,-10.4],[6.3,-11.3],[6.3,-13.1],[3.2,-13.1]]),{to:D2(3.2,-17.4)},{to:ICA.door},{to:W.car}]
    :[{to:ICA.door},{inside:12+rnd()*22},{to:W.car}]}
  else if(L===JUN){
   // bakom bilen, norrut längs raden, runt häcken, uppför trappan, till baren och till en ledig stol
   const J=(f,r)=>({to:JUN.P(f,r)}),b=[s.x-Math.cos(s.a)*3.3,s.z-Math.sin(s.a)*3.3],hit=[{to:b},{to:[81.4,-168.9]},{to:[88.9,-174.2]},{to:[93.9,-176.3]},J(-12.52,-3.9),J(-12.52,-7.6),J(-11.6,-8.6),J(-10.2,-9.6)]
   const fri=JUN.seats.map((f,i)=>i).filter(i=>!JUN.taken.has(i)),pl=fri.length?fri[Math.floor(rnd()*fri.length)]:-1,ja=globalThis.KVJUN.a;W.seat=pl;if(pl>=0)JUN.taken.add(pl)
   const f=JUN.seats[pl],bort=hit.slice().reverse()
   W.plan=[...hit,J(5.2,-9.6),J(5.3,-11.9),{stand:5+rnd()*4,face:ja},{glas:1},...(pl>=0?[J(5.2,-9.6),J(f,-9.6),J(f,-11.5),{sit:45+rnd()*70,at:JUN.P(f,-12.37),face:ja},{glas:0},J(f,-11.5),J(f,-9.6)]:[{stand:12+rnd()*15,face:ja+2.4},{glas:0},J(5.2,-9.6)]),...bort,{to:W.car}]
  }
  else{const pump=[o.x+lx*1.25+Math.cos(o.a)*-.9,o.z+lz*1.25+Math.sin(o.a)*-.9];W.plan=[{to:pump},{stand:10+rnd()*10,face:o.a+Math.PI/2},{to:W.car}]}
  // Kevin 0.159: bilar som hör hemma på ICA. På morgonen går föraren bara in, på kvällen kommer föraren ut och kör hem
  if(o.hem){const k=W.plan.findIndex(s=>s.stand!=null||s.inside!=null);W.plan=W.plan.slice(0,k+1)}
  else if(ut){const k=W.plan.findIndex(s=>s.stand!=null),f=W.plan[k-1]?.to;if(f){W.x=f[0];W.z=f[1];W.plan=W.plan.slice(k)}}
  o.busy={park:{L,i},k:0}
 }
 // Kevin 0.159: på natten har ICA stängt. De parkerade bilarna (ICAP) kör hem en i taget och kommer tillbaka på morgonen, och en
 // del av trafiken åker hem och sover. Bara värden bestämmer. hemma = numren på bilarna som är borta, skickas med världsläget (ib).
 const ute=globalThis.KVICABORTA=new Set();let natT=0,sagt=false
 const ledig=(o,ME,r)=>(!o.kind||o.kind==='car')&&!o.busy&&!o.lot&&!o.knuff&&!o.hem&&!(o.polis>performance.now())&&!seen(ME,o.x,o.z,r)
 function stangt(){const K=globalThis.KVT;if(!K)return false
  if(K.mode==='real'){const d=new Date(K.at??Date.now()),h=d.getHours()+d.getMinutes()/60;return h<7.5||h>=20}   // öppettiderna på skylten
  return K.night>.5}
 function natt(dt,ME,cars){
  if(!R)init(cars)
  const stang=stangt();natT-=dt
  if(!sagt){sagt=true;if(stang)for(const e of ICAP)ute.add(e.traffic);parkT=-1}
  for(const o of cars)if(o.hem&&((o.hem.t+=dt)>180||o.look!==o.hem.e.traffic||stang&&!o.busy))o.hem=null
  if(natT>0)return
  natT=2.5+rnd()*3
  // trafiken: två av fem bilar är hemma på natten
  let n=0
  for(let i=0;i<cars.length&&n<4;i++){const o=cars[i];if(i%5>1||o.index===16)continue
   if(stang){if(!o.busy&&!o.lot&&!o.knuff&&!o.hem&&!seen(ME,o.x,o.z,350)){o.busy={sover:true};o.lot=true;o.speed=0;o.x=o.z=9e4;n++}}
   else if(o.busy?.sover&&teleport(o,ME))n++}
  if(stang){   // en bil åker hem
   const e=ICAP.find(e=>!ute.has(e.traffic));if(!e)return
   if(!parkHemma.finns(e)){ute.add(e.traffic);parkT=-1;return}   // någon har tagit den
   const o=cars.find(o=>ledig(o,ME,350));if(!o)return
   ute.add(e.traffic);parkT=-1
   o.look=e.traffic;o.x=e.x;o.z=e.z;o.a=e.a;o.lot=true;o.dodge=0;o.dodgeTo=null
   if(hyp(e.x-e.hem[0],e.z-e.hem[1])>.8){[e.x,e.z,e.a]=e.hem;o.x=e.x;o.z=e.z;o.a=e.a}
   park(o,ICA,e.ruta,true)
  }else{   // en bil kommer tillbaka
   const e=ICAP.find(e=>ute.has(e.traffic)&&!cars.some(o=>o.hem?.e===e));if(!e)return
   const o=cars.find(o=>ledig(o,ME,350));if(!o)return
   const l=[];for(const r of R)if(r)for(const p of r.lots)if(p.L===ICA&&p.t>340){const t=Math.max(5,p.t-430),q=pose(r,t);if(!seen(ME,q.x,q.z,320))l.push([r,t])}
   if(!l.length)return
   const [r,t]=l[Math.floor(rnd()*l.length)];rejoin(o,r,t);o.look=e.traffic;o.hem={e,t:0};o.rolled=null;o.place(o)
  }
 }
 function walkTick(o,dt){
  const W=o.walker,st=W.plan[0]
  if(!st){return true}
  if(st.to){
   const dx=st.to[0]-W.x,dz=st.to[1]-W.z,d=hyp(dx,dz)
   if(d<.15){W.plan.shift();W.walk=0;return false}
   const v=Math.min(1.45,d/dt);W.x+=dx/d*v*dt;W.z+=dz/d*v*dt;W.a=Math.atan2(dz,dx);W.walk=1;W.hidden=false
  }else if(st.inside!=null){W.hidden=true;W.walk=0;if((st.inside-=dt)<=0)W.plan.shift()}
  else if(st.glas!=null){W.glas=st.glas;W.plan.shift()}
  else if(st.sit!=null){W.walk=2;[W.x,W.z]=st.at;W.a=st.face;if((st.sit-=dt)<=0){W.walk=0;W.plan.shift()}}
  else if(st.stand!=null){W.walk=0;W.a=st.face;if((st.stand-=dt)<=0)W.plan.shift()}
  return false
 }
 function leave(o){
  const {L,i}=o.busy.park
  if(o.hem){const e=o.hem.e;[e.x,e.z,e.a]=e.hem;e.moving=false;ute.delete(e.traffic);parkT=-1;o.hem=null;o.walker=null;o.busy={wait:0};o.lot=true;o.x=o.z=9e4;return}   // Kevin 0.159: nu står den parkerad igen
  if(!L.fast?.has(i))L.used.delete(i);if(L===JUN)JUN.taken.delete(o.walker?.seat);o.walker=null
  if(L===JUN){   // backar ut på vägen och kör vidare åt något håll
   const s=L.spot(i),l=[];for(const r of R)if(r&&r.lots.some(p=>p.L===JUN)){let b=null;for(const [t,x,z,a] of r.samples){const d=hyp(x-s.x,z-s.z);if(!b||d<b.d)b={q:r,t,d,a}}if(b.d<14&&b.t+16<r.length-3)l.push(b)}
   if(!l.length){o.busy={wait:0};return}
   const e=l[Math.floor(rnd()*l.length)],p=pose(e.q,e.t+16),m=pose(e.q,Math.max(1,e.t-2))
   start(o,[leg([[o.x,o.z],[m.x,m.z]],o.a+Math.PI,m.a+Math.PI,true,2.2),leg([[m.x,m.z],[p.x,p.z]],m.a,p.a,false,4.5)],()=>rejoin(o,e.q,e.t+16));return
  }
  const exits=L.exits.length?L.exits:[];if(!exits.length){o.busy={wait:0};return}
  const e=exits[Math.floor(rnd()*exits.length)],p=pose(e.q,e.t)
  let legs
  if(L===ICA){
   const s=L.spot(i),aw=ICA.aisle,back=[s.ax+aw[0]*2.5,s.az+aw[1]*2.5]
   const goWest=hyp(p.x-ICA.west[0],p.z-ICA.west[1])<hyp(p.x-ICA.east[0][0],p.z-ICA.east[0][1])
   legs=[leg([[o.x,o.z],back],o.a+Math.PI,Math.atan2(aw[1],aw[0]),true,2.2)]
   const here=legs[0].c.at(-1)
   legs.push(goWest?leg([[here[0],here[1]],[s.ax-aw[0]*5,s.az-aw[1]*5],...ICA.out,[p.x,p.z]],Math.atan2(-aw[1],-aw[0]),p.a,false,4.5)
                   :leg([[here[0],here[1]],[s.ax-aw[0]*5,s.az-aw[1]*5],ICA.east[1],ICA.east[0],[p.x,p.z]],Math.atan2(-aw[1],-aw[0]),p.a,false,4.5))
  }else{
   legs=[leg([[o.x,o.z],[-241,-1370],[-245,-1359],[p.x,p.z]],o.a,p.a,false,4.5)]
  }
  start(o,legs,()=>rejoin(o,e.q,e.t))
 }
 // ---- anropas för varje bil innan spelet flyttar den. true = bilen sköts här just nu.
 // 0 = fritt, 1 = ett fordon framför, 2 = en spelare. Långa fordon har flera punkter. För ett fordon som står kvar väntar den 20 s och kör sedan ändå, annars blir det en hög igen
 function hinder(o,ME,cars){
  const c=Math.cos(o.a),s=Math.sin(o.a),nara=(x,z)=>{const u=x-o.x,v=z-o.z,f=u*c+v*s;return f>1&&f<11.5&&Math.abs(v*c-u*s)<2.7}
  const lang=q=>[-.8,0,.8].some(k=>nara(q.x+Math.cos(q.a)*q.L*k,q.z+Math.sin(q.a)*q.L*k))
  if(players(ME).some(q=>nara(...q)))return 2
  for(const e of KVCARS.concat(globalThis.KVM?.leftRemote||[]))if(nara(e.x,e.z)||e.traffic===BERG&&lang(KVBERG.lada(e.x,e.z,e.a,e.tb||0)))return 1
  if(ME.park&&!ME.park.gone&&(nara(ME.park.x,ME.park.z)||KVBERG.kor()&&lang(KVBERG.lada(ME.park.x,ME.park.z,ME.park.a,KVBERG.rel()))))return 1
  for(const q of cars)if(q!==o&&Math.abs(q.x-o.x)<30&&Math.abs(q.z-o.z)<30&&!(q.hideUntil>performance.now())&&units(q).some(lang))return 1
  return 0
 }
 function busy(o,dt,ME,cars){
  if(!R)init(cars)
  const b=o.busy
  if(!b){
   if(o.lot){o.lot=false;o.walker=null}   // Kevin 0.156: stod parkerad hos den förra värden
   if(o.kind&&!['car','pickup','van'].includes(o.kind))return false   // William 0.79: bara personbilar svänger in (0.98: och pickuper och skåpbilar)
   // går rutten förbi en parkering? slå en gång per förbifart om bilen svänger in
   const r=R[o.index];if(!r)return false
   for(const p of r.lots){
    if(o.t>p.t-1&&o.t<p.t+6){
     if(o.hem){if(p.L===ICA&&errand(o,ICA,o.hem.e.ruta))return true;continue}
     const key=p.L.name+o.index+Math.round(p.t)
     if(o.rolled===key)continue
     o.rolled=key
     if(rnd()<(p.big?.1:p.L===ICA?.3:p.L===JUN?.45:.3)&&errand(o,p.L))return true
    }
   }
   return false
  }
  if(b.sover){o.x=o.z=9e4;o.speed=0;return true}
  if(b.wait!=null){
   b.wait+=dt;o.speed=0
   b.lange=(b.lange||0)+dt   // Kevin 0.195: en lastbil väntar högst 20 s vid vägens slut, även om någon ser, så att det aldrig blir en kö
   if(b.wait>1){b.wait=0;if(!seen(ME,o.x,o.z,260)||b.lange>20&&(o.kind==='truck'||!seen(ME,o.x,o.z,90)))teleport(o,ME)}
   return true
  }
  if(b.park){if(!o.walker?.plan||walkTick(o,dt))leave(o);return true}   // Kevin 0.156: tog man över som värd saknades föraren och spelet stannade
  if(o.kind==='truck'){   // Kevin 0.161: lastbilen väntar om något står i vägen i svängen
   const L=b.legs[b.k],v=L?.vmax,h=L?hinder(o,ME,cars):0;b.kvar=h?(b.kvar||0)+dt:0
   if(L&&(h===2||h===1&&b.kvar<20))L.vmax=0
   const klar=moveLeg(o,dt);if(L)L.vmax=v
   if(klar){const then=b.then;o.busy=null;then?.();if(!o.busy){o.lot=false;o.place(o)}}
   return true
  }
  if(moveLeg(o,dt)){const then=b.then;o.busy=null;then?.();if(!o.busy&&o.lot){o.lot=false}if(!o.busy)o.place(o)}
  return true
 }
 // ---- gubbarna som går till butiken (ritas hos alla; hos gästerna kommer läget från värden)
 const pool=[],FORARST=[0,1,2,3].map(i=>[,,,,,,`200.88.1.${i}.${i%3}`])   // Oskar 0.276: förarna är mannekänger i Grafik Hög. 200 cm ger samma längd som förut, för de sitter också
 let lastT=performance.now()
 function draw(P,scene){
  const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now
  const PK=globalThis.KVD?.parts;if(!PK||!P.traffic){for(const w of pool)w.g.visible=false;return}
  let n=0
  for(const o of P.cars){
   const W=o.walker;if(!W||W.hidden||hyp(W.x-P.x,W.z-P.z)>300)continue
   let w=pool[n];if(!w){w=PK.person(scene);w.g.scale.setScalar(.92);w.ph=0;pool.push(w)}
   n++;w.g.visible=true
   {const h=(o.look??P.cars.indexOf(o))*7+13;const st=globalThis.KVnpcSt?.(FORARST[h%4]),kl=h+(st===FORARST[h%4]?0:.5);if(w.kl!==kl&&globalThis.KVdressable){w.kl=kl;if(!w.dress)KVdressable(w)   // William 0.151: olika kläder på olika förare
    const c=(l,k)=>l[Math.floor(h/k)%l.length];w.dress([c(['#3a5f8a','#a8423a','#d9b34a','#4c7a5a','#e5e2da','#6b4a78','#2b2f36','#d47a3c'],1),c(['#29354a','#594e42','#1f2329','#7a7362'],3),c(['#e8edeb','#2a2320','#8a2c2c'],5),h%3?null:c(['#22262c','#a8423a','#3a5f8a'],7),,,kl===h?undefined:st[6]])}}
   W.y=globalThis.KVfoot?.(W.x,W.z,W.y??(globalThis.KVTRH?.(W.x,W.z)??0)+1.2)??0;const sit=W.walk===2;w.g.position.set(W.x,W.y+(sit?.545-.874*.92:0),W.z);w.g.rotation.y=-W.a+Math.PI/2
   const st=W.walk===1?1:0;w.ph+=dt*st*7
   for(const [hip,knee,kk] of w.legs){hip.rotation.x=st*(kk*.45*Math.sin(w.ph)-.05);knee.rotation.x=st*(.15+.65*Math.max(0,kk*Math.cos(w.ph)))}
   for(const [arm,fore,kk] of w.arms){arm.rotation.set(-kk*st*.55*Math.sin(w.ph),0,-kk*.05);fore.rotation.x=-.25-st*.5}
   if(sit)for(const [hip,knee,kk] of w.legs){hip.rotation.x=-1.5;knee.rotation.x=1.48}
   if(!w.glas){w.glas=new T.Mesh(new T.CylinderGeometry(.045,.035,.15,8),new T.MeshLambertMaterial({color:0xff7a2a}));w.arms[1][1].add(w.glas);w.glas.position.set(0,-.35,.06)}
   w.glas.visible=sit||!!W.glas
   if(w.glas.visible){const c=(now/1000+n*2)%6,q=sit?Math.max(0,Math.sin(Math.min(1,c/2)*Math.PI)):0,[arm,fore]=w.arms[1];arm.rotation.set(-.6-.5*q,0,0);fore.rotation.x=-.9-.95*q;w.glas.rotation.x=1.5+1.1*q}
  }
  for(let i=n;i<pool.length;i++)pool[i].g.visible=false
 }
 // nätet: värden skickar bilens läge när den inte följer en rutt, och gubben
 function pack(o){
  const r=v=>Math.round(v*100)/100
  return o.busy||o.lot?[r(o.x),r(o.z),r(o.a),o.walker&&!o.walker.hidden?[r(o.walker.x),r(o.walker.z),r(o.walker.a),o.walker.walk|0,o.walker.glas?1:0]:0]:0   // Kevin 0.156: glaset syns för alla
 }
 function unpack(o,b,dt){
  if(!b){if(o.lot){o.lot=false;o.walker=null}return false}
  const k=Math.min(1,dt*6)
  if(!o.lot||hyp(b[0]-o.x,b[1]-o.z)>12){o.x=b[0];o.z=b[1];o.a=b[2]}
  else{o.x+=(b[0]-o.x)*k;o.z+=(b[1]-o.z)*k;let da=Math.atan2(Math.sin(b[2]-o.a),Math.cos(b[2]-o.a));o.a+=da*k}
  o.lot=true
  if(Array.isArray(b[3])){const w=b[3];if(!o.walker||o.walker.hidden)o.walker={x:w[0],z:w[1],a:w[2],walk:w[3]};else{o.walker.x+=(w[0]-o.walker.x)*k;o.walker.z+=(w[1]-o.walker.z)*k;o.walker.a=w[2];o.walker.walk=w[3]}o.walker.glas=w[4]||0}
  else o.walker=null
  return true
 }
 // rutten (index) ändras när bilen byter väg – gästen byter också
 function setRoute(o,i){if(!R||!R[i]||o.index===i)return;const q=R[i];o.index=i;o.place=q.place;o.length=q.length}
 // William 0.146: en påkörd bil kör tillbaka till sin väg, en bit längre fram. Står den för långt bort väntar den tills ingen ser.
 function back(o){
  if(!R)init(cars0||P.cars);const r=R[o.index];o.walkerSeat=o.walker?.seat;o.walker=null;o.hem=null;if(o.busy?.park){if(!o.busy.park.L.fast?.has(o.busy.park.i))o.busy.park.L.used.delete(o.busy.park.i);JUN.taken.delete(o.walkerSeat)}o.busy=null
  if(!r){o.busy={wait:0};return}
  let best=null;for(const [t,x,z] of r.samples){const d=hyp(x-o.x,z-o.z);if(!best||d<best.d)best={t,d}}
  if(best.d>22||best.t>r.length-45){o.lot=true;o.busy={wait:0};return}
  const t=best.t+10+best.d,p=pose(r,t);start(o,[leg([[o.x,o.z],[p.x,p.z]],o.a,p.a,false,4)],()=>rejoin(o,r,t))
 }
 return {natt,stangt,start:()=>ICA.start.map(i=>ICA.spot(i)),spot:i=>ICA.spot(i),extra:ICA.extra,
  borta:()=>[...ute],bortaIn(l){sagt=true;if(l.length===ute.size&&l.every(i=>ute.has(i)))return;ute.clear();for(const i of l)ute.add(i);parkT=-1},
  back,errand:(o,n)=>errand(o,LOTS[n]),busy,end,draw,pack,unpack,setRoute,init,get routes(){return R}}
})()
globalThis.KVTR=KVTR
globalThis.KVnivaSkild=(o,p,b,q)=>{const h=(o,[x,z])=>deck(D,trafficRoad({x,z,index:o.index,lot:o.lot}),x,z);return Math.abs(h(o,p)-h(b,q))>2.5}   // Kevin 0.209: är bilarna på olika höjd (bro över väg)? Till väjningen i drive.js
// Körfält: där rutten går mitt på vägen läggs bilarna mitt i sitt körfält – mitt på körbanan om den bara har ett,
// i det högra om den har två eller fler. Antalet körfält räknas från vägens bredd (ca 3,5 m per körfält).
function KVlanes(D){
 const cells=new Map(),key=(x,z)=>Math.floor(x/40)*100000+Math.floor(z/40)
 for(const [id,[p,w,name,main,dirt,bridge]] of D.roads.entries())for(let i=1;i<p.length;i++){
  const [x,z]=p[i-1],[X,Z]=p[i],u=X-x,v=Z-z,l=u*u+v*v;if(!l)continue
  const s={x,z,u,v,l,w}
  for(let a=Math.floor(Math.min(x,X)/40);a<=Math.floor(Math.max(x,X)/40);a++)for(let b=Math.floor(Math.min(z,Z)/40);b<=Math.floor(Math.max(z,Z)/40);b++){const k=a*100000+b;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s)}
 }
 let moved=0
 for(const r of D.routes)for(let i=0;i<r.length;i++){
  const q=r[i],both=Math.abs(q[3])>.3   // kompisens rutter: sidoläge = väg åt båda hållen (rutten går på mittlinjen)
  const n=r[Math.min(r.length-1,i+1)],m=r[Math.max(0,i-1)],da=Math.atan2(n[1]-m[1],n[0]-m[0])
  // körfältet gäller biten fram till nästa punkt: mät vägens bredd mitt på biten (inte i skarven där vägbitar möts)
  const mx=i<r.length-1?(q[0]+n[0])/2:q[0],mz=i<r.length-1?(q[1]+n[1])/2:q[1]
  const find=(px,pz)=>{let best=null
   for(const s of cells.get(key(px,pz))||[]){
    const t=Math.max(0,Math.min(1,((px-s.x)*s.u+(pz-s.z)*s.v)/s.l)),d=Math.hypot(px-s.x-t*s.u,pz-s.z-t*s.v)
    const al=Math.abs((s.u*Math.cos(da)+s.v*Math.sin(da))/Math.sqrt(s.l))
    if(d<2.5&&al>.85&&(!best||d<best.d))best={d,w:s.w}
   }
   return best}
  const best=find(mx,mz)||find(q[0],q[1])
  if(!best)continue
  // ett körfält: mitt på körbanan; två eller fler: mitt i det högra körfältet (på vanliga vägar åt båda hållen blir det
  // mitt i den egna vägbanehalvan). Smala körbanor (under ca 6,4 m) räknas som ett körfält.
  // På vägar åt båda hållen räknas körfälten i den egna halvan.
  const W=both?best.w/2:best.w,lanes=Math.max(1,Math.floor((W+.6)/3.5))
  q[3]=both?W-W/lanes/2:W/2-W/lanes/2;moved++
 }
 return moved
}
// William 0.147: nya rutter åt båda hållen. Väg 939, väg 940 och hela Tumbovägen (lastbilar får köra där) och småvägar.
{const V=(namn,klass,...ids)=>{let pts=[]
  for(const id of ids){const r=D.roads[id];if(!r||r[2]!==namn)return   // kartan har ändrats: hoppa över
   let p=r[0].map((q,i)=>[q[0],q[1],r[6]?.[Math.min(i,r[6].length-1)]||(klass==='liten'?30:namn==='Tumbovägen'?50:70)])
   const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
   if(!pts.length&&ids.length>1){const n=D.roads[ids[1]][0],e=q=>Math.min(d(q,n[0]),d(q,n.at(-1)));if(e(p[0])<e(p.at(-1)))p.reverse()}
   else if(pts.length&&d(p[0],pts.at(-1))>d(p.at(-1),pts.at(-1)))p.reverse()
   pts.push(...p.filter((q,i)=>i||!pts.length||d(q,pts.at(-1))>.5))}
  for(const p of [pts,pts.slice().reverse()]){KLASS[D.routes.length]=klass;D.routes.push(p.map(q=>[q[0],q[1],q[2],1.52]))}}
 V('Väg 939','lv',719,649,793,825,791);V('Väg 940','lv',797,792,529,537,538);V('Tumbovägen','lv',176,134)
 V('Strandvägen','liten',19);V('Lyckåsvägen','liten',43);V('Paradisvägen','liten',71);V('Saltholmsvägen','liten',77)
 V('Sikvägen','liten',152);V('Slättvägen','liten',195,196);V('Klockarvägen','liten',186,798);V('Ringvägen','liten',29)}
KVlanes(D)
const POANG=false   // William 0.232: driftpoängen (Forza) är gömd och räknas inte. Sätt true för att få tillbaka den
const score=points(),cars=fleet(D)
garage(P,$)
let traffic=true,humps=false,trafficTick=0

P.cars=cars;P.traffic=traffic;P.humps=humps;P.day=0;P.nextBird=38
const grid=new Map()
function cell(x,z){return Math.floor(x/64)*1000+Math.floor(z/64)}
function add(x,z,X,Z,item){for(let i=Math.floor((x-8)/64);i<=Math.floor((X+8)/64);i++)for(let j=Math.floor((z-8)/64);j<=Math.floor((Z+8)/64);j++){let k=i*1000+j;if(!grid.has(k))grid.set(k,{r:[],b:[],rail:[],c:[]});grid.get(k)[item.kind].push(item)}}
// Platser: Isaks hus, Gösholmen, bryggor, KSK, Stora Kullen, Tegelviken, Tumbo vägskäl och fordonen.
const PL=preparePlaces(D,{wet:(x,z)=>KM.wet(x,z)})
STRAND.init(D,(x,z)=>KM.wet(x,z));D.sandpa=STRAND.sand   // William 0.157, 0.223
glanta(D)   // Kevin 0.178
BAT.init({P,D,hamn:hamnPlatser(),mark:(x,z)=>heightAt(D,x,z),hojd:()=>heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0),keys:()=>keys,fri:()=>!home&&$('overlay').hidden&&!globalThis.KVP?.isOpen,ljud:()=>sound,small:()=>punchSound(true),notify:(t,s=2)=>{notify(t);message=s},   // William 0.180
 stopp:(x,z,r)=>CORAL.vagg(x,z,r)||rockHit(x,z,r)||bridgeHit(x,z,r)||Math.abs(x)>=2990||z>=2622||z<=-4280||landStopp(x,z,r)||KVHAMN.brygga(x,z,r)||GOTE.inne(x,z)||OLLEB.inne(x,z)||z< -1092&&z> -1270&&x> -197&&x< -20&&harbor.some(b=>{const dx=x-b.x,dz=z-b.z,h=Math.max(0,Math.abs(dx*b.c+dz*b.s)-b.w),k=Math.max(0,Math.abs(dz*b.c-dx*b.s)-b.d);return h*h+k*k<r*r})})
BTR.init({P,fler:UPPLAG,tow:()=>tow(),lang(){far=1},notify:(t,s=2)=>{notify(t);message=s}})   // William 0.220
uppdragsHus(D)   // William 0.274
sodrahus(D)   // Isak 1.14: efter platser.js, så att våra egna hus får stå kvar som de är
byggHus(D,TUMBOHUS,TUMBOBORT,3000)   // Isak 1.35
byggHus(D,RASHUS,RASBORT,5000);uppdragsFarg(D)   // William 0.265
hemHus(D)   // Oskar 0.184
byggHus(D,NYHUS,NYBORT,9000);nyaTomter(D)   // William 0.277: sist, så att alla hus som redan är byggda får stå som de är
KM.labels=[...KM.labels,...PL.labels]

nyaVagar(D)   // Oskar 0.246: mjuka vägar (vagar.js), slat = den mjuka linjen
let segments=[]
for(let [id,[p,w,name,main,dirt,bridge,limits]] of D.roads.entries()){const slat=D.roads[id].slat;if(slat){p=slat;limits=slat.map(()=>limits[0])}
for(let i=1;i<p.length;i++){
 let [x,z]=p[i-1],[X,Z]=p[i],u=X-x,v=Z-z,l=u*u+v*v
 if(!l)continue
 let s={kind:'r',id,x,z,u,v,l,w,name,main,dirt,bridge,limit:limits[i-1]}
 segments.push(s);add(Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z),s)}}
// Isak 0.50: gång- och cykelbanorna går att köra bil på. De ligger i en egen lista (c), så att trafiken och
// startplatserna inte använder dem. Lagret är detsamma som när de ritas i world.js (-i-2), så cykelbroarna vid
// Trafikplatsen och Tumbo (D.decks) bär bilen i stället för att den kör rakt igenom dem. Hoppas över: cykelväg 0
// (Kevins tunnel vid Piren, lager -2 är Grilltunneln), 3 (samma sträcka som Grilltunneln), 29 (ritas inte) och
// cykelfält som bara är målade på vägen.
for(let [i,[p,lane,bridge,loose]] of D.cycles.entries()){
 // Kevin 1.11: cykelbanan över klaffen (29) ritas av bron i world.js men räknas nu som väg, förut stannade bilen tvärt där
 if(lane||i===0||i===3)continue
 for(let j=1;j<p.length;j++){
  let [x,z]=p[j-1],[X,Z]=p[j],u=X-x,v=Z-z,l=u*u+v*v
  if(!l)continue
  add(Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z),{kind:'c',id:-i-2,x,z,u,v,l,w:2.75,name:'Gång- och cykelbana',main:false,dirt:!!loose,bridge:!!bridge,limit:0,cycle:true})
 }
}
// Do not collide with the empty courtyard of a multi-wing house.
// Isak 0.54: hus man kan gå in i (open, till exempel ICA Nära Bron) ritas som vanligt men krockar via väggarna i platser.js
const outlines=D.houses.flatMap((o,i)=>o.gone||o.open?[]:D.ny?.[i]?.parts||[o])
// Hinder har en höjd (h): flyger bilen högre än så över marken krockar den inte. Hus är ca 6,5 m höga,
// andra fasta saker 4 m om inget annat sägs (det sjätte talet i D.fixtures, till exempel räcken på 1,3 m).
for(let [x,z,w,d,a] of outlines){let m=Math.hypot(w,d)/2;add(x-m,z-m,x+m,z+m,{kind:'b',x,z,w:w/2,d:d/2,c:cos(a),s:sin(a),h:6.5})}
// William 0.146: hustaken (tak.js). Bara ytor som hör till hus och liknande räknas, inte broar och skyltar över vägen.
{const inne=(x,z)=>{for(const b of grid.get(cell(x,z))?.b||[]){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx*b.c+dz*b.s)<b.w+1.6&&Math.abs(dz*b.c-dx*b.s)<b.d+1.6)return true}return false}
 TAK.init(D,(x,z)=>!vidSten(x,z)&&(inne(x,z)||!(grid.get(cell(x,z))?.r||[]).some(s=>{const t=clamp(((x-s.x)*s.u+(z-s.z)*s.v)/s.l,0,1);return Math.hypot(x-s.x-t*s.u,z-s.z-t*s.v)<s.w/2+2})&&!KM.wet(x,z)))}   // Oskar 0.245: stora stenen är inget tak
D.fixtures.push(...GRILLKROCK,...POTTKROCK);D.fixtures.push(...KROCK)   // Andersson 1.41: elskåpen
for(let q of D.fixtures){let [x,z,w,d,a,h]=q,m=Math.hypot(w,d)/2;add(x-m,z-m,x+m,z+m,{kind:'b',x,z,w:w/2,d:d/2,c:cos(a),s:sin(a),h:h||4,fast:q.fast,hopp:q.hopp})}
for(let [[x,z],[X,Z],id] of D.rails){
 let u=X-x,v=Z-z,l=u*u+v*v
 add(Math.min(x,X),Math.min(z,Z),Math.max(x,X),Math.max(z,Z),{kind:'rail',x,z,u,v,l,id})
}
// Kevin 1.11: abs = bilens höjd över havet förra bildrutan. Över cykeltunneln vid bron lyfts vägen och cykelbanan 4,3 m
// på en meter (marken är bortgrävd under dem). I fart tappade bilen då cykelbanan och föll ner i tunneln. Där jämförs
// i stället höjden över havet, så att den som kör ovanpå stannar uppe och den som kör i tunneln stannar nere.
function nearest(x,z,list=segments,angle=null,level=null,abs=null){
 let best=Infinity,res,tun=abs!=null&&globalThis.KVTUN?.(x,z),ground=tun?heightAt(D,x,z):0
 for(let s of list){
 let t=clamp(((x-s.x)*s.u+(z-s.z)*s.v)/s.l,0,1),X=s.x+t*s.u,Z=s.z+t*s.v,dist=Math.hypot(x-X,z-Z)
 if(level!=null){const dk=deck(D,s.id,x,z);if(Math.abs(dk-level)>1.65&&!(tun&&Math.abs(ground+dk-abs)<1.2))continue}
 // Prefer the road the car follows while crossing a side street.
 let rank=dist
 if(angle!==null&&level!==null&&dist<s.w/2+.4){
  const alignment=Math.abs((s.u*cos(angle)+s.v*sin(angle))/Math.sqrt(s.l))
  rank+=2.32*(1-alignment)
 }
 if(rank<best-1e-5||(Math.abs(rank-best)<1e-5&&s.main&&!res?.s.main)){best=rank;let a=Math.atan2(s.v,s.u);if(angle!=null&&cos(angle-a)<0)a+=PI
 res={x:X,z:Z,a,dist,s}}}
 return res}
function inside(x,z,p){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[r,t]=p[j];if((v>z)!=(t>z)&&x<(r-u)*(z-v)/(t-v)+u)b=!b}return b}
const parks=D.parks.map(p=>[p,Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))])
function parking(x,z){return HOPP.plat(x,z)||parks.some(([p,l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b&&inside(x,z,p))}
let starts=[['ICA Nära · parkeringen',38.5,-153.6,-1.89],['ICA Nära',55.5,-152.3,1.22],['Nyckelövägen',-813.34,-1574.15,-2.502],['Rasholmsvägen',629.25,-1566.81,-.2],['Väsbyvägen',-152.3,499.13,.462],['Mellansundet',-2048.48,-3552.58,1.94],
 ['Slänten vid 56:an',-125.64,-552.14,-1.915],['Grillen · Pizzerian',-261,-1034,-1.84],['Båt-Sam verkstad',-197,-1355,1.04],['Trafikplatsen',708.1,412.45,1.936],['Under bron',598,453,.344],['Papa Jun',82,-171,-.28],['Tumbo kyrka',1114,2602,2.09]]
starts.push(['OKQ8',-212,-1362,-2.51],['Båt-Sam butik',-192.7,-1344.6,.8196],['Gym 1337',102,-98,2.36],['Sjögrävning',106,-31,-2.12],["Odd Jennys",113,-203,-.62],['Kvicksund Padel',145,-200.6,.155],['VÅG Båtuthyrning',119,-225,.12],['Kvicksund Golf',1601,638,-.26])
const ridge=starts.length
starts.push(['Krönet på Nyckelövägen',-908.1,-1643.24,.645])
starts.push(...PL.friendStarts)   // grabbarnas hus (platser.js)
const trapStart=starts.length
starts.push(['Fartkamera 56',-175.91,-715.11,-1.7695])
const places=starts.length
starts.push(['Pottskärs badplats',-567,-170.53,-3.11],['Sanda badplats',-1532,-2159,2.117],['Tegelviken',929,193,1.10],['Båt-Sam båtgård',-219,-1274,-.052])
const newPlaces=starts.length
starts.push(['Kvicksund station',15,-74,.59],['Tunneln under bron',46,-204,2.818],['Stensjöpärlan',-14.12,-455.38,.71],['Piren',65.6,-210,-2.137],['Heidelberg Materials',479,208,.51],['Sedenborgs',-791,-1564,-1.75],['Azitas salong',108,-54,-2.08])
const extras=starts.length
starts.push(['Navet',106,-57.7,3.05],['Kyrkan',86,-55.5,-.091],['Grilltunneln',-263.65,-995.69,.79],['Båt-Sam · Släp',-133,-1270,-PI/2],['Båt-Sam · Jetskis',-124,-1262,PI/2],['Golfbil',1601,638,1.27],['Moppe',54,-158,-.37])
// Partition each shoreline into 32 m strips for fast ray crossings at boat speed.
const shoreBands=new Map()
for(const ring of D.land){
 const byBand=new Map()
 for(let j=ring.length-1,i=0;i<ring.length;j=i++){
  let [x,z]=ring[j],[u,v]=ring[i]
  if(v===z)continue
  for(let k=Math.floor(Math.min(z,v)/32);k<=Math.floor(Math.max(z,v)/32);k++){
   if(!byBand.has(k))byBand.set(k,[])
   byBand.get(k).push([x,z,u,v])
  }
 }
 for(const [k,edges] of byBand){
  if(!shoreBands.has(k))shoreBands.set(k,[])
  shoreBands.get(k).push(edges)
 }
}
// Oskar 0.206: en båt kan glida upp på stranden, men inte i klippor och kajer, upp på höjder eller in i hus, träd, bryggor och vägar
STRAND.torr=onShore
function landStopp(x,z,r=.5){
 const vag=nearest(x,z,grid.get(cell(x,z))?.r||[]),pa=!!vag&&vag.dist<vag.s.w/2+r+.3
 if(!onShore(x,z))return STRAND.mark(x,z)>1.9||pa&&vag.dist<vag.s.w/2&&roadHeight(D,vag.s.id,x,z)<2   // låga vägbankar tvärs över vattnet
 return STRAND.fast(x,z)||heightAt(D,x,z)>1.9||solidAt(x,z,r)||!!PL.walk(x,z)||KM.edge(x,z)||pa
}
function onShore(x,z){
 for(let ring of shoreBands.get(Math.floor(z/32))||[]){
  let inRing=false
  for(let [a,b,u,v]of ring)if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inRing=!inRing
  if(inRing)return true
 }
 return false
}
starts.push(['Kvicksunds förskola',-472,-1484,-.052])
const villas=starts.length
starts.push(['Nyckelövägen · Villorna',-425.84,-1278.56,2.88],['Nyckelövägen · Norr',-1550.42,-2281.88,-2.83],['Nyckelövägen · Sundet',-2067.7,-3498.89,-.59])
const lakeside=starts.length
starts.push(['Norra kanalen',-2170,-3592.5,.139],['Vargholmen',2406,-769,.42],['Nyckelön runt',93,-356,2.52])
const lakeEnd=starts.length
// Kevin: de nya platserna på den större kartan (fyra vägar och racingbanan)
starts.push(...KM.starts)
function district(){
 if(P.x>2210&&P.z< -570&&P.z> -1050)return 'Vargholmen'
 if(marinaDistance(2165.94,-493.87)<130)return 'Kattskär'
 if(P.z< -2770){
  if(marinaDistance(-855,-3351)<130)return 'Vid 56:an'
  if(marinaDistance(-2072,-3573)<62)return 'Nyckelövägen'
  if(marinaDistance(-310,-3079)<210)return 'Bockholmen'
  return 'Norra kanalen'
 }
 if(marinaDistance(-32,-299)<168)return 'Kvicksundsbron'
 if(marinaDistance(-118,-1210)<130)return 'Båt-Sam'
 if(marinaDistance(951,-2010)<260)return 'Rasholmen'
 if(marinaDistance(-2580,-3350)<290)return 'Galtholmen'
 return 'Mälaren'
}
// Use visible collision radii for the large stones. Reeds and floating vegetation are soft.
const rockGrid=new Map()
for(const stone of D.lake.stones){
 const [x,z,r]=stone
 for(let i=Math.floor((x-r-2)/64);i<=Math.floor((x+r+2)/64);i++)
  for(let j=Math.floor((z-r-2)/64);j<=Math.floor((z+r+2)/64);j++){
   const k=i*1000+j
   if(!rockGrid.has(k))rockGrid.set(k,[])
   rockGrid.get(k).push(stone)
  }
}
function rockHit(x,z,r){
 for(let [u,v,w] of rockGrid.get(cell(x,z))||[])if((x-u)**2+(z-v)**2<(w+r)**2)return true
 return false
}
function bridgeHit(x,z,r){
 if(Math.abs(x+32)>130||Math.abs(z+299)>106)return false
 const c=cos(1.211),s=sin(1.211),f=(x+31.55)*c+(z+299)*s,k=(z+299)*c-(x+31.55)*s
 if([25,-25,68,-71,99].some(u=>Math.abs(f-u)<2.57+r)&&(Math.abs(k+1.82)<8.88+r||Math.abs(k-10.78)<3.39+r))return true
 for(const wall of D.lake.walls)for(let i=1;i<wall.length;i++){
  const [u,v]=wall[i-1],[a,b]=wall[i],dx=a-u,dz=b-v,t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz),0,1)
  if(Math.hypot(x-u-t*dx,z-v-t*dz)<.66+r)return true
 }
 return false
}
const customIndex=starts.length
const sights=[[-595,-173,61,2.76],[-1548,-2142,90,2.17],[1008,214,171,1.68],[-467,-1377,49,1.34],[-194,-1275,58,2.79],[41,-61,82,2.94],[7,-191,65,1.18],[1,-415,107,1.08],[58,-225,53,-.74],[550,267,183,-.83],[-811,-1635,96,1.08],[93,-75,45,.1],[98,-57,34,.04],[92,-56,35,3.14],[-220,-953,58,1.9],[-133,-1240,82,-.88],[-110,-1222,75,-.42],[1601,638,56,.66],[54,-158,41,.24],[-446,-1485,46,.2],[-473,-1285,65,-.67],[-1585,-2290,61,.17],[-2036,-3511,53,1.3],[-2115,-3585,130,2.2],[2535,-800,235,2.84],[-32,-299,112,-.8],[-204,-1414,76,.99],[-28,-291,132,-.52]]
function closestView(){
 let local=-1,closest=6
 for(let i=places;i<lakeEnd;i++){
  const [,x,z]=starts[i],d=Math.hypot(P.x-x,P.z-z)
  if(d<closest){closest=d;local=i-places}
 }
 if(local>=0)return sights[local]
 if(P.z< -212&&P.z> -353&&Math.abs(P.x-.374*(P.z+214))<15)return sights.at(-1)
 let target=sights.find(([x,z,r])=>Math.hypot(P.x-x,P.z-z)<r*.83)
 return target||[P.x,P.z,47,P.a+Math.PI]
}
function aerial(){
 P.dragging=false;P.zoom=1;P.aerial=P.aerial?null:[...closestView()]
 P.orbit=P.look=0;P.warp=true
 if(P.aerial){if(!P.airTime)P.vx=P.vz=P.yaw=0;keys={};notify('Fågelvy · WASD för att flyga')}
 else notify(P.park?'Till fots':'Körläge')
}
// OSM 1730033103. The roadside camera faces south, the timed crossing is northbound.
const trap={x:-203.315,z:-866.17,a:-1.73,road:9,best:0,time:0,armed:true,dist:0}
try{trap.best=clamp(parseInt(localStorage.getItem('kvd.radar56'))||0,0,350)}catch{}
const radarPosition=(x,z)=>(x-trap.x)*cos(trap.a)+(z-trap.z)*sin(trap.a)
function radarCheck(x,z,dt){
 if(SR.aktiv)return   // William 0.230: inga böter och inget rekord i en lånad racebil
 trap.time=Math.max(0,trap.time-dt)
 if(P.park||P.splash||P.aerial)return
 const d=radarPosition(P.x,P.z)
 if(d< -20)trap.armed=true
 if(!trap.armed||d<0||d>2||radarPosition(x,z)>=0||P.roadId!==trap.road)return
 const side=(P.z-trap.z)*cos(trap.a)-(P.x-trap.x)*sin(trap.a)
 const along=P.vx*cos(trap.a)+P.vz*sin(trap.a),speed=Math.hypot(P.vx,P.vz)
 if(side< -9.65||side>-.92||along<Math.max(1.3,speed*.62)||P.airTime>.12)return
 trap.armed=false;trap.speed=Math.round(speed*3.6);trap.time=5.5
 BOTER.matt('Fartkameran',trap.speed,nearest(P.x,P.z)?.s.limit,'Riksväg 56')   // Oskar 0.177
 trap.record=trap.speed>trap.best
 if(trap.record){
  const was=trap.best>=MISSION
  trap.best=trap.speed
  try{localStorage.setItem('kvd.radar56',String(trap.best))}catch{}
  if(!was&&trap.best>=MISSION){giveXP(1000);globalThis.KVach?.('speed')}   // William 1.07: nu ett achievement
 }
}
// Kevin 0.43: uppdrag på höger sida – kom upp i 280 km/h i fartkameran så låses Sidvind GT (elbilen) upp
const CAR_COST=20   // Kevin 1.17: vad en ny bil kostar när ens egen har blivit snodd
const MISSION=270,mission={done:0}   // William 1.07: sänkt från 280
// Lastbilsjobbet från 0.74 ligger sedan 1.39 i jobb.js tillsammans med de andra jobben.
// William 0.75: XP och level. XP får man bara av uppdrag (lastbilsjobben och fartkameran), inte av att drifta.
// Varje level kräver ca 7 % mer än den förra (Kevin), så level 90–100 kräver lika mycket som 1–90. Maxlevel 100.
const LV_MAX=100,lvNeed=l=>Math.round(100*1.07166**(l-1))
let xp=0;try{xp=Math.max(0,Math.floor(+localStorage.getItem('kvd.xp')||0))}catch{}
let lvlXp=-1
function levelOf(x){let l=1;while(l<LV_MAX&&x>=lvNeed(l)){x-=lvNeed(l);l++}return {l,into:x,need:l<LV_MAX?lvNeed(l):0}}
function giveXP(n){const before=levelOf(xp).l;xp+=n;try{localStorage.setItem('kvd.xp',String(xp))}catch{}
 const now=levelOf(xp).l;if(now>before)setTimeout(()=>{notify('Level '+now+'! Du har nu '+hpMax()+' HP och '+stMax()+' stamina');message=3},2200)}
globalThis.KVSTATS={get lv(){return levelOf(xp).l},get xp(){return xp},get pg(){return junCash},get sc(){return globalThis.KVRLEVEL?.lv||0},levelOf,lvNeed}
// Poängtavlan: håll in Tab. Alla som är online med namn, level, pengar och score (bästa enskilda drift).
const boardEl=document.createElement('div');boardEl.id='board';boardEl.hidden=true;document.body.appendChild(boardEl)
{const st=document.createElement('style');st.textContent=`#board{position:fixed;left:50%;top:14vh;transform:translateX(-50%);z-index:30;min-width:min(560px,92vw);background:#091927f0;border-top:4px solid #c4fc37;border-radius:6px;padding:14px 18px;color:#fff;font:15px UI,Arial;box-shadow:0 18px 60px #0009;pointer-events:none}
#board h3{margin:0 0 8px;font:24px Race,Arial;color:#c4fc37;letter-spacing:.04em}#board table{width:100%;border-collapse:collapse}
#board th{color:#9fb4c0;font-weight:600;text-align:left;padding:4px 8px;border-bottom:1px solid #ffffff22}#board td{padding:6px 8px;border-bottom:1px solid #ffffff12}
#board td.n,#board th.n{text-align:right}#board tr.me td{color:#eaff9a}#board .ad{margin-left:8px;padding:2px 7px;border-radius:9px;background:#ffd34a;color:#1b1600;font:700 11px Arial;white-space:nowrap}#board .on{display:inline-block;width:13px;height:13px;border-radius:50%;background:#c0392b;margin-left:6px}#board .on.pa{background:#3ddc5a;box-shadow:0 0 9px #3ddc5a}#board h3 small.st{display:inline;margin-left:8px;font:600 14px UI,Arial;letter-spacing:0}#board small{display:block;margin-top:8px;color:#9fb4c0}`;document.head.appendChild(st)}
let boardOn=false
function boardDraw(){
 const me=levelOf(xp),rows=(globalThis.KVM?.board||[{me:true,po:POLIS.pa,n:'Du',tj:globalThis.KVTJANST?.stallning?.(),lv:me.l,pg:junCash,sc:globalThis.KVRLEVEL?.lv||0}]).slice().sort((a,b)=>b.lv-a.lv||b.sc-a.sc)
 const tj=v=>[15,30,5].map((m,i)=>{const n=Math.min(m,v?.[i]??(i===2?1:0));return `<td class="n${n>=m?' guld':''}">${n}/${m}</td>`}).join('')   // William 0.181: lastbil, taxi och fiske, guld när man är klar
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
 boardEl.innerHTML='<h3>KVICKSUND ONLINE <i class="on'+(globalThis.KVM?.online?' pa':'')+'"></i><small class="st">'+(globalThis.KVM?.online?'Du är online':'Du är inte uppkopplad')+'</small></h3><table><tr><th>Namn</th><th class="n">Level</th><th class="n">Pengar</th><th class="n">Racing</th><th class="n">Lastbil</th><th class="n">Taxi</th><th class="n">Fiske</th></tr>'+
  rows.map(r=>`<tr${r.me?' class="me"':''}><td>${esc(r.n)}${r.me?' (du)':''}${r.ad?'<span class="ad">👑 Admin</span>':''}${r.po?'<span class="ad po">👮 Carlsburgs högra hand</span>':''}</td><td class="n">${r.lv}</td><td class="n">${r.pg} kr</td><td class="n${r.sc>=30?' guld':''}">${Math.min(30,r.sc)}/30</td>${tj(r.tj)}</tr>`).join('')+'</table>'+
  `<small>Level ${me.l}${me.need?' · '+me.into+' / '+me.need+' XP till nästa':' · max'} · XP får du av uppdrag</small>`
}
function board(on){boardOn=on;boardEl.hidden=!on;if(on)boardDraw()}
setInterval(()=>{if(boardOn)boardDraw()},500)
addEventListener('keyup',e=>{if(e.code==='Tab'&&boardOn)board(false)})
addEventListener('blur',()=>{if(boardOn)board(false)})
// Vägnätet som en graf: varje punkt på en väg är en nod och vägbitarna är kanter. Vägar som slutar nära en annan väg kopplas ihop.
const nav=globalThis.KVNAV=(()=>{
 const id=new Map(),xs=[],zs=[],adj=[]
 const node=(x,z)=>{const k=Math.round(x*2)+','+Math.round(z*2);let i=id.get(k);if(i==null){i=xs.length;id.set(k,i);xs.push(x);zs.push(z);adj.push([])}return i}
 const link=(a,b,one)=>{if(a===b)return;const l=Math.hypot(xs[a]-xs[b],zs[a]-zs[b]);adj[a].push(b,l);if(!one)adj[b].push(a,l)}
 // Kevin 1.11: 56:an och E20 har ofta två smala körbanor bredvid varandra. Varje sådan är enkelriktad (åt hållet den är ritad),
 // annars körde bussen (och GPS:en) på fel körbana och hamnade vid mitträcket.
 const big=D.roads.map((r,i)=>({i,p:r[0],w:r[1]})).filter(r=>/Riksväg 56|E20|E 20/.test(D.roads[r.i][2]||''))
 const one=new Set(big.filter(r=>r.w<=6.5&&r.p.length>1).filter(r=>{const k=r.p.length>>1,a=r.p[Math.max(0,k-1)],b=r.p[Math.min(r.p.length-1,k)],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,h=Math.atan2(b[1]-a[1],b[0]-a[0])
  return big.some(o=>o!==r&&o.p.some((q,j)=>{if(!j)return false;const [x1,z1]=o.p[j-1],[x2,z2]=q,L=Math.hypot(x2-x1,z2-z1)||1,t=Math.max(0,Math.min(1,((mx-x1)*(x2-x1)+(mz-z1)*(z2-z1))/L/L)),d=Math.hypot(x1+(x2-x1)*t-mx,z1+(z2-z1)*t-mz)
   return d>4&&d<40&&Math.cos(Math.atan2(z2-z1,x2-x1)-h)<-.9}))}).map(r=>r.i))
 const ends=[]
 for(const [ri,[p]] of D.roads.entries()){let last=-1;for(let i=0;i<p.length;i++){const n=node(p[i][0],p[i][1]);if(last>=0)link(last,n,one.has(ri));last=n}
  if(p.length>1)ends.push(node(p[0][0],p[0][1]),last)}
 // lösa ändar: koppla till närmaste punkt på en annan väg inom 8 m (i ett rutnät så att det går fort)
 const cellOf=(x,z)=>Math.floor(x/16)*100000+Math.floor(z/16),cells=new Map()
 for(let i=0;i<xs.length;i++){const k=cellOf(xs[i],zs[i]);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i)}
 const around=(x,z,f)=>{const cx=Math.floor(x/16),cz=Math.floor(z/16);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const i of cells.get((cx+a)*100000+cz+b)||[])f(i)}
 for(const e of ends){if(adj[e].length>2)continue;let best=-1,bd=64
  around(xs[e],zs[e],i=>{if(i===e||adj[e].includes(i))return;const d=(xs[i]-xs[e])**2+(zs[i]-zs[e])**2;if(d<bd){bd=d;best=i}});if(best>=0)link(e,best)}
 const near=(x,z)=>{let best=0,bd=Infinity;for(let i=0;i<xs.length;i++){const d=(xs[i]-x)**2+(zs[i]-z)**2;if(d<bd){bd=d;best=i}}return best}
 // kortaste vägen (Dijkstra med en enkel heap). Svarar med punkterna och längden i meter.
 function path(x0,z0,x1,z1){
  const s=near(x0,z0),t=near(x1,z1),n=xs.length,dist=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),H=[];dist[s]=0
  const push=(d,i)=>{H.push([d,i]);let k=H.length-1;while(k){const p=(k-1)>>1;if(H[p][0]<=H[k][0])break;[H[p],H[k]]=[H[k],H[p]];k=p}}
  const pop=()=>{const top=H[0],last=H.pop();if(H.length){H[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<H.length&&H[l][0]<H[m][0])m=l;if(r<H.length&&H[r][0]<H[m][0])m=r;if(m===k)break;[H[m],H[k]]=[H[k],H[m]];k=m}}return top}
  push(0,s)
  while(H.length){const [d,i]=pop();if(d>dist[i])continue;if(i===t)break
   const A=adj[i];for(let j=0;j<A.length;j+=2){const v=A[j],nd=d+A[j+1];if(nd<dist[v]){dist[v]=nd;prev[v]=i;push(nd,v)}}}
  if(dist[t]===Infinity)return null
  const pts=[];for(let i=t;i>=0;i=prev[i])pts.push([xs[i],zs[i]])
  return {pts:pts.reverse(),len:dist[t]}
 }
 return {path,count:()=>xs.length}
})()
for(const n=D.routes.length,k=(gangvagar(D,nav),D.routes.length),i=[n];i[0]<k;i[0]++)KLASS[i[0]]='gang'   // William 0.225: mopedgängen
fleet(D,D.routes.findIndex((r,i)=>KLASS[i]==='gang'),cars)
// William 0.86: länsbussen (linje 61). En buss går från rondellen vid Gröndal var 5:e minut: upp till ICA, in vid ICA,
// till Tegelvikens skola, sedan genom Tumbo förbi Tumbo kyrka och tillbaka mot Eskilstuna, och ett varv i rondellen.
// Var bussen är räknas fram ur klockan (Date.now), så den är på samma ställe hos alla utan att något skickas.
const KVBUS=globalThis.KVBUS=(()=>{
 const GR=[2921,4559,25.5],EVERY=300,V=15,ACC=1.1,DWELL=10,LANE=1.8
 const STOPS=[['Gröndal',2898,4540],['Kvicksund ICA',50.6,-174.5],['Södra Kvicksundsvägen',369.6,2.6],['Tegelvikens skola',929,193],['Tumbo kyrka',1114,2602],['Tumbo vägskäl',1164,2980]]
 const WAY=[[50.6,-174.5],[369.6,2.6],[929,193],[1114,2602],[1164,2980]]
 let pts=null,cum=null,stops=null,legs=null,total=0
 function build(){
  // ett varv i rondellen (moturs), sedan vägnätet mellan hållplatserna och tillbaka till rondellen
  const ring=[];for(let k=0;k<=24;k++){const t=-Math.PI/2+k/24*2*Math.PI;ring.push([GR[0]+GR[2]*Math.cos(t),GR[1]-GR[2]*Math.sin(t)])}
  let p=[...ring],cur=ring.at(-1)
  for(const [x,z] of [...WAY,[GR[0],GR[1]+GR[2]]]){const r=nav.path(cur[0],cur[1],x,z);if(r)p.push(...r.pts);cur=p.at(-1)}
  p.push(...ring.slice(0,7))
  // högra körfältet
  const q=[];for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],h=Math.atan2(b[1]-a[1],b[0]-a[0]);q.push([p[i][0]-Math.sin(h)*LANE,p[i][1]+Math.cos(h)*LANE])}
  pts=q.filter((v,i)=>!i||Math.hypot(v[0]-q[i-1][0],v[1]-q[i-1][1])>.5);cum=[0]
  // vilken väg varje punkt ligger på (för broar och viadukter): närmaste väg som går åt samma håll
  for(let i=0;i<pts.length;i++){const [x,z]=pts[i],b=pts[Math.min(pts.length-1,i+1)],a=pts[Math.max(0,i-1)],h=Math.atan2(b[1]-a[1],b[0]-a[0]);let best=-1,bs=1e9
   D.roads.forEach(([p],id)=>{for(let j=1;j<p.length;j++){const [x1,z1]=p[j-1],[x2,z2]=p[j];if(Math.min(x1,x2)-12>x||Math.max(x1,x2)+12<x||Math.min(z1,z2)-12>z||Math.max(z1,z2)+12<z)continue
     const L=Math.hypot(x2-x1,z2-z1)||1,t=Math.max(0,Math.min(1,((x-x1)*(x2-x1)+(z-z1)*(z2-z1))/L/L)),d=Math.hypot(x1+(x2-x1)*t-x,z1+(z2-z1)*t-z)+9*(1-Math.abs(Math.cos(Math.atan2(z2-z1,x2-x1)-h)))
     if(d<bs){bs=d;best=id}}})
   pts[i][2]=best};for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  // hållplatserna i ordning längs vägen (första stället efter förra hållplatsen där bussen är närmast)
  stops=[];let from=0
  for(const [name,x,z] of STOPS){let best=-1,bd=40
   for(let i=from;i<pts.length;i++){const d=Math.hypot(pts[i][0]-x,pts[i][1]-z);if(d<bd){bd=d;best=i}}
   if(best>=0){stops.push({name,s:cum[best]});from=best}}
  stops.push({name:'Gröndal',s:cum.at(-1),end:true})
  // tiderna: kör med jämn fart V, accelererar och bromsar med ACC, står DWELL s vid varje hållplats
  legs=[];let t=0,s0=0
  for(const st of stops){const L=st.s-s0;if(L>1){const ta=V/ACC,da=V*V/ACC,T=L>=da?L/V+ta:2*Math.sqrt(L/ACC);legs.push({t0:t,T,s0,L});t+=T}
   st.t=t;if(!st.end){legs.push({t0:t,T:DWELL,s0:st.s,L:0,dwell:st});t+=DWELL};s0=st.s}
  total=t
 }
 function sAt(t){   // sträcka längs rutten efter t sekunder
  for(const l of legs){if(t>l.t0+l.T)continue;const u=t-l.t0;if(!l.L)return l.s0
   const ta=V/ACC,da=V*V/ACC
   if(l.L>=da){if(u<ta)return l.s0+.5*ACC*u*u;if(u>l.T-ta){const w=l.T-u;return l.s0+l.L-.5*ACC*w*w}return l.s0+.5*V*ta+V*(u-ta)}
   const h=l.T/2;return u<h?l.s0+.5*ACC*u*u:l.s0+l.L-.5*ACC*(l.T-u)**2}
  return cum.at(-1)
 }
 function pose(s){let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]>s)hi=m;else lo=m}
  const a=pts[lo],b=pts[hi],f=(s-cum[lo])/Math.max(1e-6,cum[hi]-cum[lo]);return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0]),f<.5?a[2]:b[2]]}
 const now=()=>(globalThis.KVM?.now?.()??Date.now())/1000   // Kevin 0.156: bussen följer rummets klocka
 // bussarna som är ute just nu: {id,x,z,a,v,at (hållplatsen den står vid)}
 function list(){if(!pts)build();const T=now(),l=[]
  for(let k=Math.floor((T-total)/EVERY);k<=Math.floor(T/EVERY);k++){const t=T-k*EVERY;if(t<0||t>=total)continue
   const s=sAt(t),[x,z,,road]=pose(Math.min(s+1.5,cum.at(-1))),[x0,z0]=pose(Math.max(0,s-1.5)),v=(sAt(t+.2)-s)/.2
   const at=legs.find(g=>g.dwell&&t>=g.t0&&t<g.t0+g.T)?.dwell?.name||null
   l.push({id:k,x:(x+x0)/2,z:(z+z0)/2,a:Math.atan2(z-z0,x-x0),v,at,road})}
  return l}
 // nästa avgångar från en hållplats: sekunder kvar och klockslag
 function next(i,n=3){if(!pts)build();const st=stops[i],T=now(),out=[];let k=Math.ceil((T-st.t)/EVERY)
  while(out.length<n){const at=k*EVERY+st.t;if(at>=T)out.push({in:at-T,at:new Date(at*1000)});k++}return out}
 // William 0.92: sätena i bussen (f framåt från mitten, r åt höger) och vilka som har en passagerare (samma för alla)
 const SEATS=[];for(let f=3.4;f>=-4.7;f-=1.0)for(const r of [-.72,.72])SEATS.push([+f.toFixed(2),r])
 const busy=(id,i)=>((i*7+id*3)%5)<2
 const DOOR=[5.0,1.3]
 return {list,next,SEATS,busy,DOOR,get stops(){if(!pts)build();return stops.filter(s=>!s.end)},get total(){if(!pts)build();return total},get route(){if(!pts)build();return pts},LINE:'61'}
})()
function missionUI(dt,hide){
 const el=$('mission');if(!el)return
 KONV.tick();POLIS.tick();WATZ.tick();CORAL.tick();HANDELSER.tick();NYFORS.tick()   // Andersson 1.41
 GRUPP.tick();BOTER.tick()   // Oskar 0.177
 BOSTAD.tick()   // Oskar 0.184
 if(JOBB.ui(el,dt,hide))return
 el.hidden=true;return   // William 1.07: uppdraget står i achievements-appen i stället
 const ok=trap.best>=MISSION
 if(mission.done>0)mission.done-=dt
 el.hidden=hide||ok&&mission.done<=0
 if(el.hidden)return
 el.classList.toggle('done',ok)
 $('missionText').textContent=ok?'Klart! Sidvind GT går att köpa':'Kom upp i '+MISSION+' km/h i fartkameran'
 $('missionBar').style.width=Math.min(100,trap.best/MISSION*100)+'%'
 $('missionInfo').textContent=ok?'Köp den i Bilsalongen':(trap.best?'Ditt rekord: '+trap.best+' km/h':'Inget rekord än')+' · Belöning: Sidvind GT'
}
function parkedDistance(){const q=KLUBB.nere()?KLUBB.skjul():HANDELSER.nere()?HANDELSER.vid():SIXTEN.nere()?SIXTEN.vid():NYFORS.nere()?NYFORS.station():P;return P.park?Math.hypot(P.park.x-q.x,P.park.z-q.z):Infinity}   // Isak 1.09: nere i klubben mäts det från skjulet
// William 0.79: alla fordon som lådor {x,z,a,L,W,h}: trafiken (o = trafikbilen) och de andra spelarnas bilar
function rideBoxes(){
 const l=[]
 for(const b of SNUT.lador())if(Math.abs(b.x-P.x)<40&&Math.abs(b.z-P.z)<40)l.push(b)   // William 0.252: polisbilarna som jagar
 if(traffic)for(const o of cars){if(Math.abs(o.x-P.x)>40||Math.abs(o.z-P.z)>40||o.hideUntil>performance.now())continue;for(const u of units(o))l.push(u)}
 for(const r of globalThis.KVM?.rides||[])if(Math.abs(r.x-P.x)<40&&Math.abs(r.z-P.z)<40)l.push(r)
 for(const b of globalThis.KVMEK?.lador()||[])if(Math.abs(b.x-P.x)<40&&Math.abs(b.z-P.z)<40)l.push(b)   // Kevin 0.198: Mickes Mälaren XL
 if(KVNPC.near)for(const o of KVNPC.cars)if(Math.abs(o.x-P.x)<40&&Math.abs(o.z-P.z)<40)l.push(o)   // Kevin 1.40: NPC-bilarna på racingbanan
 for(const b of KVBUS.list())if(Math.abs(b.x-P.x)<40&&Math.abs(b.z-P.z)<40)l.push({x:b.x,z:b.z,a:b.a,L:6.1,W:1.28,h:3.2,vx:b.v*cos(b.a),vz:b.v*sin(b.a),bus:deck(D,b.road,b.x,b.z)})   // William 0.86: länsbussen
 for(const e of KVCARS.concat(remoteLeft()))if(Math.abs(e.x-P.x)<40&&Math.abs(e.z-P.z)<40){const t=e.traffic!=null   // William 0.82: bilar man har lämnat (0.83: även de andras)
  l.push({x:e.x,z:e.z,a:e.a,L:t&&!KVTJANST.ar(e.traffic)&&e.traffic!==HUSBIL&&e.traffic!==POLISBIL&&e.traffic!==BERG?2.13:2.13*e.spec[8]+.05,W:t&&!KVTJANST.ar(e.traffic)&&e.traffic!==HUSBIL&&e.traffic!==BERG?.92:.95*e.spec[10],h:t&&!KVTJANST.ar(e.traffic)&&e.traffic!==HUSBIL&&e.traffic!==BERG?1.45:e.m===8?3.1:1.4*e.spec[9],vx:0,vz:0,left:e});if(e.traffic===BERG)l.push({...KVBERG.lada(e.x,e.z,e.a,e.tb||0),vx:0,vz:0,left:e})}
 for(const w of RPG.vrak())if(Math.abs(w.x-P.x)<40&&Math.abs(w.z-P.z)<40)l.push({x:w.x,z:w.z,a:w.a,L:w.L,W:w.W,h:1.4,vx:0,vz:0,trailer:true})   // Oskar 0.230: bilvrak
 for(const b of KONV.lador())if(Math.abs(b.x-P.x)<40&&Math.abs(b.z-P.z)<40)l.push(b)   // Kevin 0.208: militärkonvojen
 {const b=KVJET.lada();if(b&&Math.abs(b.x-P.x)<40&&Math.abs(b.z-P.z)<40)l.push(b)}   // Kevin 0.178
 for(const v of PL.rides){   // William 0.161: cyklar, mopeder, gokartar, golfbilen och traktorn har också en hitbox
  if(v.remote||v.flak||P.loan?.ride===v||Math.abs(v.x-P.x)>40||Math.abs(v.z-P.z)>40)continue
  const [L,W,h]=v.typ===9?[1.15,.36,1.6]:RIDEMATT[v.kind];l.push({x:v.x,z:v.z,a:v.a,L,W,h,vx:v.vx||0,vz:v.vz||0,ride:v})}
 return l
}
const RIDEMATT={1:[1.25,.6,1.8],2:[.95,.32,1.1],3:[1.9,1,2.4],4:[.95,.65,.6],5:[.88,.26,1.1]},RIDEVIKT={1:420,2:110,3:3200,4:170,5:18}
// till fots: alla fordon man kan gå in i eller stå på, med nivån de står på (null = samma som min)
const KVJET=globalThis.KVJET=stridsplan({P,D,notify:t=>{notify(t);message=4},die:t=>die(t),walk:(x,z)=>{wb=walkBoxes();walkUp=0;return walkSurface(x,z,true)},wet:(x,z)=>KM.wet(x,z),clock:()=>globalThis.KVM?.now?.()||Date.now()})   // Kevin 0.178
function walkBoxes(){
 const l=[]
 for(const u of rideBoxes())l.push({...u,level:u.o?deck(D,trafficRoad(u.o),u.x,u.z):u.left?u.left.level||0:u.bus!=null?u.bus:null})
 if(P.loan&&!P.loan.stolen&&!P.loan.ride)l.push({...P.loan.park,L:2.3,W:1.0,h:1.45*P.loan.spec[9]})
 if(P.park&&!P.park.flak&&!P.loan?.ride&&!P.small)l.push({...P.park,L:2.13*P.spec[8]+.05,W:.95*P.spec[10],h:P.model===8&&!P.loan?3.1:1.4*P.spec[9]})
 if(P.park&&KVBERG.kor())l.push({...KVBERG.lada(P.park.x,P.park.z,P.park.a,KVBERG.rel()),level:P.park.level})   // Kevin 0.161
 {const F=globalThis.KVTAXISLAP?.lada();if(F)l.push(F)}   // William 0.275: vagnen på skolgården
 // Kevin 1.11: lastbilens släp (kopplat eller parkerat) går inte att gå igenom, och man kan stå på det
 {const S=globalThis.KVSLAP;if(S){const add=(x,z,b,o)=>{const m=o?TRAIL.mid:S.mid??4.8;l.push({x:x-cos(b)*m,z:z-sin(b)*m,a:b,L:o?TRAIL.L:S.half??5.8,W:1.3,h:3.9,level:null})}
  if(S.hooked&&P.park&&KVTJANST.drar())add(S.hx,S.hz,S.b,S.olle)
  for(const q of S.list)if(q.on&&!q.ghost&&Math.hypot(q.x-P.x,q.z-P.z)<30)add(q.x,q.z,q.b,q.olle)}}   // Kevin 1.16: alla släp som står still
 l.push(...stenLador(P.x,P.z))   // Oskar 0.245
 return l
}
let wb=[],walkUp=0
// taket man står på (0 = marken)
function roofAt(x,z){let h=0,top=null;for(const b of wb)if(b.h>h&&(b.level==null||Math.abs(b.level-P.level)<1.5)&&inBody(x,z,b,b.W,b.L)){h=b.h;top=b}return {h,top}}
function inBody(x,z,b,w,d){
 let dx=x-b.x,dz=z-b.z
 return Math.abs(dx*cos(b.a)+dz*sin(b.a))<d&&Math.abs(dz*cos(b.a)-dx*sin(b.a))<w
}
function nearDoor(){
 if(!P.park||P.park.flak||parkedDistance()>(KVBERG.kor()||KVTJANST.lastbil(P.loan?.id)?4.6:P.model===5&&!P.loan&&!P.small?5:3.8)||Math.abs(P.level-P.park.level)>1.1)return false
 return true
}
// William 0.96: när tågbrons klaff är uppfälld är den en vägg (förut körde och gick man rakt igenom den och ramlade ner).
// Samma mått som tågbron i platser.js och world.js.
function trainLeaf(){
 if(!(globalThis.KB?.leaf>.04)||P.craft||P.ship)return null   // båtarna åker under den
 const S=[9.79,-187.56],A=-1.92865,m=(79+148.2)/2,r=-11.14+.00146*m
 return {x:S[0]+Math.cos(A)*m-Math.sin(A)*r,z:S[1]+Math.sin(A)*m+Math.cos(A)*r,w:(148.2-79)/2,d:2.3,c:Math.cos(A),s:Math.sin(A),h:99}
}
// William 1.00: blomkrukan mitt framför ICA:s entré. Bred nog att bilar inte kommer förbi, men man kan gå runt den.
function icaPot(){
 if(icaPot.b!==undefined)return icaPot.b
 const h=D.houses.find(o=>o[5]===1);if(!h)return icaPot.b=null
 const [x,z,w,d,a]=h,f=-3.2,r=-d/2-3.5
 return icaPot.b={x:x+cos(a)*f-sin(a)*r,z:z+sin(a)*f+cos(a)*r,w:1.3,d:.5,c:cos(a),s:sin(a),h:1.3}
}
function solidAt(x,z,extra=.27){
 {const B=icaPot();if(B){const dx=x-B.x,dz=z-B.z;if(Math.abs(dx*B.c+dz*B.s)<B.w+extra&&Math.abs(dz*B.c-dx*B.s)<B.d+extra)return true}}
 const TL=trainLeaf();if(TL){const dx=x-TL.x,dz=z-TL.z;if(Math.abs(dx*TL.c+dz*TL.s)<TL.w+extra&&Math.abs(dz*TL.c-dx*TL.s)<TL.d+extra)return true}
 const list=grid.get(cell(x,z))
 if(!MACK.iHal(x,z)&&KR.stoppar(x,z,extra))return true   // William 0.218: lyktstolpar och små träd
 for(let b of list?.b||[]){
  let dx=x-b.x,dz=z-b.z
  if(MACK.borta&&MACK.ar(b)||b.hopp&&HAST.pa(P))continue   // William 0.235, 0.272: hästen hoppar över staketen
  if(b.r){if(dx*dx+dz*dz<(b.r+extra)**2)return true;continue}   // William 0.218: runda stenar
  if(Math.abs(dx*b.c+dz*b.s)<b.w+extra&&Math.abs(dz*b.c-dx*b.s)<b.d+extra)return true
 }
 return false
}
// Träden får en stam som man krockar med (inte de som står på eller precis vid en väg)
// Är (x,z) inne i en tågvagn (17 x 3 m, plus pad)? Svarar med riktningen ut från vagnen och tågets fart.
function trainHit(x,z,pad=.4){
 for(const t of globalThis.KVTRAINBOX||[]){const dx=x-t.x,dz=z-t.z;if(dx*dx+dz*dz>200)continue
  const f=dx*t.cx+dz*t.cz,r=-dx*t.cz+dz*t.cx
  if(Math.abs(f)<8.5+pad&&Math.abs(r)<1.55+pad){const s=r<0?-1:1;return {nx:-t.cz*s,nz:t.cx*s,cx:t.cx,cz:t.cz,v:t.v}}}
 return null}
globalThis.KVtrainHit=trainHit
globalThis.KVtree=(x,z)=>{const r=nearest(x,z,grid.get(cell(x,z))?.r||[],null,0);if(r&&r.dist<r.s.w/2+1)return
 add(x-1,z-1,x+1,z+1,{kind:'b',x,z,w:.3,d:.3,c:1,s:0})}
function passageHere(x,z){return x>-272&&x< -195&&z>-1004&&z< -942}
function openCut(p){return p.z< -600?Math.abs(p.x+219.55-.106*(p.z+954))>6.28:Math.abs((p.x-7)*.931-(p.z+191)*.365+2.5)>16}
// Kevin 0.64: ombord på Coral Ivory. P.ship = var båten var förra bildrutan. Allt på däcket följer med när båten rör sig.
function shipCarry(){
 const S=globalThis.KVS;if(!P.ship)return
 if(!S?.active){P.ship=null;const s=starts.find(q=>q[0]==='Piren');warp(...s.slice(1));notify('Coral Ivory har lämnat Kvicksund – du är tillbaka vid Piren');return}
 const q=S.pose(),o=P.ship,da=Math.atan2(sin(q.a-o.a),cos(q.a-o.a)),c=cos(da),s=sin(da)
 const mv=(X,Z)=>{const dx=X-o.x,dz=Z-o.z;return [q.x+dx*c-dz*s,q.z+dx*s+dz*c]}
 const obj=e=>{if(e){[e.x,e.z]=mv(e.x,e.z);if(e.a!=null)e.a+=da}}
 obj(P);if(P.park&&Math.hypot(P.park.x-o.x,P.park.z-o.z)<44)obj(P.park);if(P.foot){obj(P.foot);if(P.foot.door)P.foot.door=mv(...P.foot.door)}
 if(P.doorSeq){obj(P.doorSeq.q);if(P.doorSeq.u!=null)[P.doorSeq.u,P.doorSeq.v]=mv(P.doorSeq.u,P.doorSeq.v)}
 P.ship=q
}
// bilen kör på däcket: relingen, containrarna och överbyggnaden stoppar den
function shipDrive(dt){
 const S=globalThis.KVS
 let [a,vx,vz]=controls(P,keys,dt,0,0,0),x=P.x+vx*dt,z=P.z+vz*dt
 suspension(P,dt,null,0);P.day+=dt
 if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}}
 const p=S.pose(),c=cos(p.a),s=sin(p.a),th=a-p.a,ef=2.25*Math.abs(cos(th))+.95*Math.abs(sin(th)),er=2.25*Math.abs(sin(th))+.95*Math.abs(cos(th))
 let [f,r]=S.local(x,z);const f9=f,r9=r;[f,r]=CORAL.bil(f,r,ef,er);let vf=vx*c+vz*s,vr=vz*c-vx*s
 if(f!==f9){if(Math.abs(vf)>2.5)score.crash();vf*=-.2}if(r!==r9){if(Math.abs(vr)>2.5)score.crash();vr*=-.15}
 const F=clamp(f,S.FREE[0]+ef,S.FREE[1]-ef),R=clamp(r,-5.65+er,5.65-er),hard=Math.max(F!==f?Math.abs(vf):0,R!==r?Math.abs(vr):0)
 if(F!==f)vf*=-.2;if(R!==r)vr*=-.15
 if(hard>2.5&&!(P.clearance>1.5)){score.crash();hit(P,Math.min(14,hard),F!==f?-Math.sign(f-F)*c:Math.sign(r-R)*s,F!==f?-Math.sign(f-F)*s:-Math.sign(r-R)*c,0)}
 x=p.x+F*c-R*s;z=p.z+F*s+R*c;vx=vf*c-vr*s;vz=vf*s+vr*c
 road=null;Object.assign(P,{x,z,a,vx,vz,roadId:-1,level:0,under:false,onCycle:false})
 flight(P,dt,()=>S.DECK);tumbling(P,dt)
}
// William 0.180: båtarnas däck. undefined = ingen båt i närheten, då gäller de vanliga reglerna
function batWalk(x,z){
 if(P.ship||P.gote||!P.park||!BAT.nara(x,z))return undefined
 const nu=heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0),pa=(b,u,v)=>({x:u,z:v,roadId:-1,level:BAT.hojd(b)-heightAt(D,u,v),under:false,strand:true,djupt:false,dack:b})
 const b=BAT.dack(x,z)
 if(P.dack){
  if(b)return b===P.dack||Math.abs(BAT.hojd(b)-nu)<.9||nu>BAT.hojd(b)?pa(b,x,z):null
  const q=BAT.ut(P.dack,x,z);if(!q)return null   // ruffen, ratten och annat som står i vägen
  const c=BAT.dack(...q);if(c&&c!==P.dack)return pa(c,...q)   // över till båten bredvid
  if(BAT.skrov(...q))return null
  const d=P.dack,l=P.level;P.dack=null;P.strand=false;{const g=BAT.grund(d);P.level=.72-heightAt(D,P.x,P.z);if(g>.05)P.level=clamp(BAT.hojd(d)-heightAt(D,P.x,P.z),-.8,.8)}const s=walkSurface(...q,true)||P.jumpY>.2&&STRAND.vat(...q)&&{x:q[0],z:q[1],roadId:-1,level:Math.max(STRAND.botten(...q),-1.2)-heightAt(D,...q),under:false,strand:true,djupt:STRAND.botten(...q)<STRAND.DJUP}||null;P.dack=d;P.level=l;P.strand=true
  return s&&(!s.djupt||P.jumpY>.2)&&heightAt(D,s.x,s.z)+s.level-nu<.9?s:null}
 if(P.swim)return BAT.skrov(x,z)&&!BAT.skrov(P.x,P.z)?null:undefined
 if(b)return nu>BAT.hojd(b)-.6?pa(b,x,z):null
 if(BAT.skrov(x,z)||STRAND.vat(x,z)&&!PL.walk(x,z)){   // ett kliv från bryggan över relingen
  const l=Math.hypot(x-P.x,z-P.z)||1;for(const k of [.5,.8,1.1]){const u=P.x+(x-P.x)/l*k,v=P.z+(z-P.z)/l*k,c=BAT.dack(u,v);if(c&&nu>BAT.hojd(c)-.6)return pa(c,u,v)}
  if(BAT.skrov(x,z))return nu>(BAT.grund(BAT.skrov(x,z))>.05?BAT.hojd(BAT.skrov(x,z))+.7:1.4)?undefined:null}
 return undefined}
function walkSurface(x,z,exit=false){
 if(P.park&&!P.ship&&CORAL.vagg(x,z)&&heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0)<4.3)return null   // Oskar 0.192: skrovet
 {const q=batWalk(x,z);if(q!==undefined)return q}
 if(P.park&&NYFORS.inne(P.x,P.z))return NYFORS.walk(x,z)
 if(P.park&&HANDELSER.inne(P.x,P.z))return HANDELSER.walk(x,z)   // Oskar 0.192
 if(FYR.hinder(x,z))return null   // Filip 0.202
 if(P.park&&SIXTEN.inne(P.x,P.z))return SIXTEN.walk(x,z)   // Filip 0.197
 if(P.park&&HANDELSER.stopp(x,z))return null
 if(P.park&&KLUBB.inne(P.x,P.z))return KLUBB.walk(x,z)   // Isak 1.09
 {const q=TORN.walk(x,z,P,heightAt(D,P.x,P.z)+(P.level||0),KM.wet);if(q!==undefined)return q}   // Isak 1.13
 if(P.ship){
  if(!globalThis.KVS?.active)return null
  if(P.park&&!P.park.flak&&inBody(x,z,P.park,1.04*P.spec[10]+.28,2.38*P.spec[8]+.25))return null
  return CORAL.walk(x,z)   // Oskar 0.192
 }
 const paTak=walkUp>1.2&&takOver(x,z,heightAt(D,x,z)+walkUp,.75)!=null   // William 0.146: går på ett hustak
 if(KM.edge(x,z)||globalThis.KB?.gap(x,z)||!paTak&&(solidAt(x,z)&&!PL.over(x,z)&&!vidSten(x,z)||PL.blocked(x,z))||trainHit(x,z,.3))return null
 if(paTak)return {x,z,roadId:-1,level:0,under:false}
 const list=grid.get(cell(x,z)),ner=!!(P.strand||P.swim)&&!!P.park,nu=heightAt(D,P.x,P.z)+(P.level||0),land=()=>!STRAND.vat(x,z)||PL.walk(x,z)||!ner&&TORN.gang(x,z,P)   // Isak 1.13: gångvägen över bron, förut föll man igenom den
 const sub=passageHere(x,z)?subway(D,x,z):null
 let under=sub&&(P.under||sub.depth<.17&&sub.dist<2.48)
 if(under&&sub.dist>2.42){if(sub.depth>.11)return null;under=false}
 if(sub&&!under&&sub.depth>.25&&sub.dist<3.12&&openCut(sub))return null
 let r=under?null:nearest(x,z,list?.r||[],null,P.level)
 // William 0.157: ner = man vadar eller simmar, nu = höjden över sjön där man står. En bro ovanför räknas då inte.
 const on=r&&r.dist<r.s.w*.5+.15&&!(ner&&STRAND.vat(x,z)&&roadHeight(D,r.s.id,x,z)-nu>.9)
 let id=under?-2:on?r.s.id:-1
 let level=deck(D,id,x,z),tunOK=false
 // William 0.96: över tunneln vid Piren går man på taket om man kommer uppifrån, och på golvet om man är nere i tunneln.
 // Höjden jämförs här i meter över sjön, eftersom marken under taket är bortgrävd.
 if(!under){const top=globalThis.KVPIR?.top(x,z);if(top!=null){const hg=heightAt(D,x,z),cur=heightAt(D,P.x,P.z)+(P.level||0)
  if(top>hg+level+.3&&cur>top-2.2)level=top-hg   // uppe: taket. Nere i tunneln (mer än 2 m under taket): golvet
  tunOK=Math.abs(hg+level-cur)<(exit?.85:.4)}}
 const sjo=!under&&!on&&!land()&&!(tunOK&&level>.3)
 if(ner&&!sjo){if(heightAt(D,x,z)+level-nu>(P.swim?2.4:1.1))return null}   // upp ur vattnet: strand, brygga eller låg kaj
 else if(!sjo&&!tunOK&&Math.abs(level-P.level)>(exit?.85:.22))return null
 if(sjo){
  // William 0.157: sandbotten sluttar ner i vattnet (strand.js). Man vadar till knäna och simmar när det blir djupare.
  if(P.ship||P.park&&P.level>1.5&&!ner&&P.roadId>=0)return null   // inte ut genom broräcket
  const b=STRAND.botten(x,z),yta=D.yta(x,z);if(exit&&b<yta-.3||ner&&b-nu>1.1&&!P.swim)return null
  return {x,z,roadId:-1,level:Math.max(b,yta-1.2)-heightAt(D,x,z),under:false,strand:true,djupt:b<yta+STRAND.DJUP}}
 for(let b of list?.rail||[]){
  if(walkUp>.72||Math.abs(deck(D,b.id,x,z)-level)>1.25)continue   // William 0.79: man kan hoppa över vägräcket
  let dx=x-b.x,dz=z-b.z,u=clamp((dx*b.u+dz*b.v)/b.l,0,1)
  if(Math.hypot(dx-b.u*u,dz-b.v*u)<.39)return null
 }
 if(walkUp<1.5&&BTR.krock(x,z,level,.22)&&!BTR.krock(P.x,P.z,P.level,.22))return null   // William 0.220
 // William 0.79: fordonen. Är man uppe i luften (hopp) eller står på ett tak högre än fordonet går man över det.
 for(const b of wb)if(walkUp<b.h-.12&&(b.level==null||Math.abs(b.level-level)<1.5)&&inBody(x,z,b,b.W+.2,b.L+.28))return null   // William 0.88: man kommer närmare bilen
 return {x,z,roadId:id,level,under:!!under}
}
// Andersson 1.41: under ett jobb går det inte att teleportera (kartan, flygvyn, fartkameran och tillbaka till bilen på långt håll)
function jobbSparr(){
 if(P.cell||P.boj?.who==='mil'){notify('Du är gripen');message=2;return true}   // Kevin 0.208
 if(!JOBB.aktiv)return false
 notify('Du har ett jobb · avsluta det i appen Jobb för att teleportera');message=3;return true
}
function returnToCar(){
 if(P.junDown)return
 if(P.boj||P.cell)return   // Andersson 1.41: gripen
 P.jumpY=P.jumpV=P.roofY=0;P.roofOn=null
 let car=P.park
 if(!car)return
 P.onTak=!!car.tak;P.altitude=car.tak?TAK.at(car.x,car.z)??0:roadHeight(D,car.roadId??-1,car.x,car.z);delete car.coast
 far=car.far
 Object.assign(P,{...car,strand:false,djupt:false,swim:false,simOff:0,park:null,eye:false,step:0,vx:0,vz:0,warp:true,look:0,orbit:0,aerial:null,dragging:false})
 road=nearest(P.x,P.z,segments,P.a,P.level)
 keys={};clock=0;notify('Tillbaka i bilen')
}
function door(){
 P.duck=false
 if(P.bail)return
 if(P.bus)return carUse(action())
 if(P.jet)return KVJET.ur()   // Kevin 0.178
 if(P.craft==='Vattenskoter')return carUse('Till Båt-Sam')
 if(P.boj){notify('Du har handbojor på dig');return}
 if(P.passenger){getOut();return}   // William 0.87
 if(P.park&&!home&&!P.doorSeq&&$('overlay').hidden){const l=bilLabel();if(CARL.includes(l))return carUse(l)}   // William 0.88: alla bilsaker på F
 if(home||P.doorSeq||P.loan&&P.departed&&P.day-P.departed.at<.82||P.craft||P.splash||P.aerial||!$('overlay').hidden)return
 if(P.park){
  if(nearDoor())climbIn()
  return
 }
 if(P.airTime&&(P.clearance||0)>.35)return bail()   // William 0.145: hoppa ur i luften
 if(Math.hypot(P.vx,P.vz)>.85){if((P.small||P.loan?.ride)&&Math.hypot(P.vx,P.vz)<5){notify('Stanna först');return}return bail()}   // William 0.85: hoppa ur i farten
 let {x,z,a,roadId,level,under}=P
 if(P.onTak){const f=[-1,1].map(s=>[x-s*1.8*sin(a),z+s*1.8*cos(a)]).find(p=>TAK.at(...p)!=null)||[x,z];stepOut({x:f[0],z:f[1],roadId:-1,level:0,under:false},far);return}   // William 0.146: kliver ur på taket
 wb=walkBoxes();walkUp=0
 // Prefer the driver's side. Check across the door swing as well as the landing.
 for(let f of KVBERG.kor()||KVTJANST.lastbil(P.loan?.id)?[1.7,.28,-.85]:P.model===5&&!P.small&&!P.loan?[3.1,2.2,.28,-.85]:[.28,-.85,1.42])   // Kevin 0.152: bärgningsbilens dörr sitter långt fram
 for(let sign of [-1,1]){
  let spot=r=>walkSurface(x+cos(a)*f-sign*r*sin(a),z+sin(a)*f+sign*r*cos(a),true)
  let q=spot(Math.max(1.11,1.79*P.spec[10]))
  if(!q||!spot(1.2))continue
  // Kevin: förardörren öppnas och gubben kliver ut (inte moppe, golfbil, traktor eller lånad bil)
  if(f===.28&&sign<0&&!P.small&&!P.loan&&P.model!==8&&P.model!==5){
   P.doorSeq={t:0,mode:'out',q,far};far=0
   P.foot={x,z,a:a-PI/2,door:[q.x,q.z],anim:0,road:roadId,level}
   Object.assign(P,{vx:0,vz:0,gas:false,stop:false,slip:false,dragging:false,look:0,orbit:0});keys={}
   return
  }
  stepOut(q,far);return
 }
 notify('För trångt här. Prova längre fram.')
}
function stepOut(q,seat){
 let {x,z,a,roadId,level,under}=P
 {
  P.park={x,z,a,far:seat,roadId,level,under,tak:!!P.onTak};const tk=P.onTak&&TAK.at(q.x,q.z);P.onTak=false
  if(tk!=null&&tk!==false)P.jumpY=tk-roadHeight(D,q.roadId??-1,q.x,q.z)
  Object.assign(P,{...q,eye:false,camA:0,step:0,walkV:0,warp:true,dragging:false,vx:0,vz:0,steer:0,wheel:0,yaw:0,lean:0,dive:0,heave:0,shake:0,front:0,back:0,bumpPitch:0,look:0,orbit:0,gas:false,stop:false,slip:false,bird:0,grade:0,airTime:0,clearance:0,vertical:0,peak:0,tumble:null})
  far=0;road=null;keys={};clock=0;trap.time=0
  notify('Till fots')
 }
}
// William 0.85: hoppa ur bilen i farten. William 0.145: gubben har exakt samma fart som bilen, även uppåt när bilen är i
// luften, och blir en ragdoll (ragdoll.js). Under 50 km/h på marken kliver man ut och glider en bit på fötterna.
// Bilen rullar eller flyger vidare utan förare och stannar.
function bail(){
 const {x,z,a}=P,vx=P.vx,vz=P.vz,sp=Math.hypot(vx,vz),up=P.airTime?P.vertical||0:0,lift=P.airTime?P.clearance||0:0,air=lift>.35
 wb=walkBoxes();walkUp=0
 const X=x+1.35*sin(a),Z=z-1.35*cos(a),mild=!air&&sp*3.6<50&&!P.small
 const q=!air&&(walkSurface(X,Z,true)||walkSurface(x,z,true))||(air||!solidAt(X,Z)?{x:X,z:Z,roadId:P.roadId,level:P.level,under:P.under}:null)
 if(!q){notify('För trångt för att hoppa ur här');return}
 stepOut(q,far)
 P.park.coast={vx,vz};if(air)Object.assign(P.park.coast,{vy:up,y:roadHeight(D,P.park.roadId,x,z)+lift})
 P.a=a
 if(mild){P.bail={t:0,vx:vx+sin(a)*.8,vz:vz-cos(a)*.8,mild:true};notify('Hoppade ur i farten');message=2;return}
 startRag({vx:vx+sin(a)*1.6,vy:up+(air?.6:1.4),vz:vz-cos(a)*1.6,y:lift,why:air?'hoppade ur i luften':'hoppade ur i farten'})
 notify(air?'Hoppade ur i luften!':'Hoppade ur i '+Math.round(sp*3.6)+' km/h!');message=2
}
// gubben som har hoppat ur i låg fart: glider på fötterna (styrs inte av tangenterna)
function bailTick(dt){
 const B=P.bail,sp=Math.hypot(B.vx,B.vz);B.t+=dt
 P.jumpY=0;const d=Math.max(0,sp-(4+sp*.9)*dt);if(sp>0){B.vx*=d/sp;B.vz*=d/sp};P.walkV=0;if(d<=.05){P.bail=null;P.vx=P.vz=0;return}
 walkUp=P.jumpY
 const u=P.x+B.vx*dt,v=P.z+B.vz*dt
 const next=walkSurface(u,v)||walkSurface(u,P.z)||walkSurface(P.x,v)
 if(next)Object.assign(P,next);else{B.vx*=-.2;B.vz*=-.2}   // in i något: studsa av
 P.vx=B.vx;P.vz=B.vz
}
// ===== William 0.145: ragdoll för spelaren =====
// Marken under en punkt på höjden y (meter över sjön): mark, väg eller bro, fordonstak. Svarar {h,id,level}.
const takOver=(x,z,y,m=.6)=>{const t=TAK.at(x,z);return t!=null&&y>t-m?t:null}   // taket under en punkt på höjden y
function footing(x,z,y){
 const base=heightAt(D,x,z);let best={h:base,id:-1,level:0}
 if(STRAND.vat(x,z)&&!PL.walk(x,z)){const b=Math.max(-1.2,STRAND.botten(x,z));best={h:b,id:-1,level:b-base,strand:true,djupt:b<STRAND.DJUP}}   // William 0.157
 for(const s of grid.get(cell(x,z))?.r||[]){
  const t=clamp(((x-s.x)*s.u+(z-s.z)*s.v)/s.l,0,1);if(Math.hypot(x-s.x-t*s.u,z-s.z-t*s.v)>s.w/2+.2)continue
  const l=deck(D,s.id,x,z),h=base+l;if(h<=y+.6&&(h>best.h||best.id<0&&h>=best.h))best={h,id:s.id,level:l}}
 {const q=P.ship?null:BAT.golv(x,z);if(q&&q.h<=y+.6&&q.h>best.h)best={h:q.h,id:-1,level:q.h-base,strand:true,djupt:false,dack:q.b}}   // William 0.180
 return best
}
globalThis.KVfoot=(x,z,y)=>Math.max(footing(x,z,y).h,takOver(x,z,y,.7)??-1e9)
const vaggHojd=(x,z,y)=>{   // vägg eller hus på den höjden?
 for(const b of grid.get(cell(x,z))?.b||[]){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx*b.c+dz*b.s)<b.w+.12&&Math.abs(dz*b.c-dx*b.s)<b.d+.12&&y<(b.h===6.5?Math.min(TAK.at(x,z)??1e9,heightAt(D,x,z)+12)-.75:heightAt(D,x,z)+(b.h??6.5)))return true}
 return false}
globalThis.KVsolid=vaggHojd
const ragEnv={
 ground:(x,z,y)=>{let h=footing(x,z,y).h;{const t=takOver(x,z,y,.7);if(t>h)h=t}
  for(const b of wb){const t=heightAt(D,x,z)+(b.level||0)+b.h;if(y>t-.45&&t>h&&inBody(x,z,b,b.W,b.L))h=t}
  return h},
 solid:(x,z,y)=>vaggHojd(x,z,y)||!!trainHit(x,z,.1)||P.rag?.sim?.t>.7&&wb.some(b=>y<heightAt(D,x,z)+(b.level||0)+b.h-.45&&inBody(x,z,b,b.W,b.L)),
 impact:(v,R)=>{const r=P.rag;if(!r)return
  if(v>5&&performance.now()-(r.small||0)>350){r.small=performance.now();punchSound(true)
   if(r.why)damage(Math.min(70,(v-5)*(r.hit?1.6:4.2)),r.why)}}}
// o: vx,vy,vz (m/s), y = höjd över marken, hit = påkörd, why = står i dödsmeddelandet
function startRag(o){
 if(!P.park||P.rag||P.ship)return false
 P.eye=false;P.emote=null;P.punch=null;P.bail=null;P.swim=false;P.getup=null;P.kbx=P.kbz=0;P.walkV=P.sideV=0;P.hurt=0
 wb=walkBoxes()
 P.rag={hit:!!o.hit,why:o.why||'',t0:performance.now(),v:[o.vx,o.vy,o.vz].map(n=>Math.round(n*100)/100),
  sim:globalThis.KVragPlayer(P,heightAt(D,P.x,P.z)+(P.level||0)+(o.y??(P.jumpY||0)),o)}
 return true
}
function ragTick(dt){
 const r=P.rag,R=r.sim
 wb=walkBoxes();R.step(dt,ragEnv)
 const ox=P.x,oz=P.z,f=footing(R.x,R.z,R.y)
 // över hela taket på en bil eller i luften: höjden läggs i jumpY så att kameran och de andra spelarna ser rätt höjd
 P.x=R.x;P.z=R.z;P.roadId=f.id;P.level=f.level;P.strand=!!f.strand;P.djupt=!!f.djupt;P.dack=f.dack||null;P.under=false;P.jumpY=Math.max(0,R.y-.2-f.h);P.jumpV=0;P.roofY=0
 P.vx=(P.x-ox)/Math.max(dt,1e-3);P.vz=(P.z-oz)/Math.max(dt,1e-3);P.chase=5.4
 // skrapsår: den som glider fort på asfalten tar skada en gång
 if(R.landed&&!r.scraped){r.scraped=true;const kmh=Math.hypot(P.vx,P.vz)*3.6;if(r.why&&!r.hit)damage(Math.min(45,Math.max(0,(kmh-35)*.4)),r.why)}
 if(f.djupt&&R.y<.35+D.yta(P.x,P.z)){P.yta=D.yta(P.x,P.z);P.rag=null;R.end().blend(1);P.jumpY=0;P.swim=true;P.a=PI/2-R.yaw();return}   // landade i sjön
 if(KM.edge(P.x,P.z)){P.rag=null;R.end().blend(1);const bil=minPlats();if(P.loan){slappLanat();if(P.loan)originalCar()}tillFots(save.x,save.z,save.a,bil);return}
 if(R.still>(r.hit?1.3:.8)&&!deadUntil){
  const was=P.a;P.a=PI/2-R.yaw();P.camA=(P.camA||0)+was-P.a
  P.getup=R.end();P.rag=null;P.knock=Math.max(P.knock||0,.85);P.vx=P.vz=0
  const s=wb.filter(b=>inBody(P.x,P.z,b,b.W,b.L)).map(b=>b.h).sort((p,q)=>q-p)[0]
  const tk=takOver(P.x,P.z,R.y,.9);P.jumpY=tk!=null&&tk-f.h>.8?tk-f.h:s&&P.jumpY>s-.5?s:0
  ragSafe=performance.now()+1500}
}
// påkörd av trafiken, bussen, en bil på racingbanan eller tåget medan man går
let ragSafe=0
function runOver(){
 if(P.rag||P.boj||P.bus||P.jet||P.gote||P.passenger||P.doorSeq||P.ship||performance.now()<ragSafe)return false
 for(const b of wb){
  if(b.who||b.left||b.trailer)continue   // de andra spelarnas bilar skickar 'bump' själva
  const kn=b.o?.knuff,vx=kn?kn.vx:b.o?b.o.speed*cos(b.a):b.vx||0,vz=kn?kn.vz:b.o?b.o.speed*sin(b.a):b.vz||0,sp=Math.hypot(vx,vz)
  if(sp<2.6||(P.jumpY||0)>b.h-.35||b.level!=null&&Math.abs(b.level-P.level)>1.5||!inBody(P.x,P.z,b,b.W+.3,b.L+.35))continue
  const dx=P.x-b.x,dz=P.z-b.z,side=dz*cos(b.a)-dx*sin(b.a)>=0?1:-1
  if((dx*vx+dz*vz)/sp<0&&Math.abs(dz*cos(b.a)-dx*sin(b.a))<b.W*.8)continue   // bakom
  if(b.o)b.o.speed*=b.h>2.5?.92:.6
  return hitByCar(vx-sin(b.a)*side*sp*.22,vz+cos(b.a)*side*sp*.22,'påkörd')}
 const t=trainHit(P.x,P.z,.45)
 if(t&&t.v>3&&!P.under)return hitByCar(t.cx*t.v+t.nx*4,t.cz*t.v+t.nz*4,'påkörd av tåget')
 return false
}
function hitByCar(vx,vz,why){
 const sp=Math.hypot(vx,vz);punchSound(true)
 startRag({hit:true,vx:vx*.85,vz:vz*.85,vy:1.5+sp*.15,why})
 damage(Math.min(75,6+sp*1.9),why);P.shake=1;return true
}
// slängs av moppen, golfbilen eller fyrhjulingen i en hård krock (P.kastad sätts i KVDdent)
function throwOff(){
 const k=P.kastad;P.kastad=null
 if(!k||P.park||!P.small||P.small===3)return
 const lift=P.airTime?P.clearance||0:0;wb=walkBoxes();stepOut({x:P.x,z:P.z,roadId:P.roadId,level:P.level,under:false},far)
 P.park.coast={vx:-k.vx*.15,vz:-k.vz*.15};startRag({vx:k.vx*.8,vz:k.vz*.8,vy:2.2+k.force*.12,y:lift+.35,why:'vurpade'})
 notify('Du flög av!');message=2
}
// bilen man hoppade ur rullar vidare och stannar. William 0.145: är den i luften flyger den klart först.
function coastTick(dt){
 const c=P.park?.coast;if(!c)return
 const q=P.park
 if(c.y!=null){
  q.x+=c.vx*dt;q.z+=c.vz*dt;c.y+=c.vy*dt;c.vy-=9.81*dt
  const f=footing(q.x,q.z,c.y);{const t=takOver(q.x,q.z,c.y,1.3);q.tak=t!=null&&t>f.h+.5;if(q.tak)f.h=t}
  const wall=vaggHojd(q.x,q.z,c.y+.4);if(wall){q.x-=c.vx*dt;q.z-=c.vz*dt;c.vx*=-.3;c.vz*=-.3}
  q.roadId=f.id;q.level=f.level;q.lift=Math.max(0,c.y-f.h)
  if(c.y<=f.h){if(c.vy<-4){c.y=f.h;c.vy*=-.28}else{delete c.y;delete q.lift}}
  return}
 const sp=Math.hypot(c.vx,c.vz),d=Math.max(0,sp-4.5*dt)
 if(d<=0){delete q.coast;return}
 c.vx*=d/sp;c.vz*=d/sp
 const nx=q.x+c.vx*dt,nz=q.z+c.vz*dt,L=grid.get(cell(nx,nz))?.b||[]
 for(const b of L){const dx=nx-b.x,dz=nz-b.z;if(Math.abs(dx*b.c+dz*b.s)<b.w+1.1&&Math.abs(dz*b.c-dx*b.s)<b.d+1.1){delete q.coast;return}}
 q.x=nx;q.z=nz;if(q.roadId>=0)q.level=deck(D,q.roadId,nx,nz)
}
// Kevin: kliva in – gubben går fram till förardörren, dörren öppnas och han sätter sig
function climbIn(){
 const c=P.park,r=Math.max(1.11,1.79*P.spec[10])
 wb=walkBoxes();walkUp=0
 const u=c.x+cos(c.a)*.28+r*sin(c.a),v=c.z+sin(c.a)*.28-r*cos(c.a)
 if(P.small||P.loan||P.model===8||P.model===5||c.tak||!walkSurface(u,v,true)){returnToCar();return}
 P.doorSeq={t:0,mode:'in',walk:true,u,v};P.eye=false;keys={}
}
function doorTick(dt){
 const S=P.doorSeq,turn=(w,k)=>Math.atan2(sin(w),cos(w))*(1-Math.exp(-dt*k))
 S.t+=dt;P.day+=dt;P.gas=P.stop=P.slip=false
 if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}}
 const F=P.foot
 if(S.mode==='out'){
  P.vx=P.vz=0;P.doorOpen=S.t<1.2?1:0
  if(F)F.anim=clamp((S.t-.28)/.85,0,1)
  if(S.t>1.5){P.foot=null;P.doorSeq=null;P.doorOpen=0;stepOut(S.q,S.far)}
  return
 }
 const c=P.park
 if(!c){P.doorSeq=null;P.foot=null;P.doorOpen=0;return}
 if(S.walk){
  let dx=S.u-P.x,dz=S.v-P.z,d=Math.hypot(dx,dz)
  if(d<.05||S.t>3){
   S.walk=false;S.t=0;P.x=S.u;P.z=S.v;P.vx=P.vz=0;P.walkV=0
   P.foot={x:S.u,z:S.v,a:P.a,door:[S.u,S.v],anim:1,road:c.roadId,level:c.level}
  }else{
   let st=Math.min(d,2.1*dt);P.x+=dx/d*st;P.z+=dz/d*st;P.vx=dx/d*2.1;P.vz=dz/d*2.1;P.walkV=2.1
   P.step+=st*4.03;P.a+=turn(Math.atan2(dz,dx)-P.a,12)
  }
  return
 }
 P.vx=P.vz=0;P.doorOpen=S.t<1.25?1:0
 if(S.t<.32){F.a+=turn(c.a-PI/2-F.a,14);F.anim=1}else F.anim=1-clamp((S.t-.32)/.85,0,1)
 if(S.t>1.25){P.foot=null;P.doorSeq=null;P.doorOpen=0;returnToCar()}
}
// Oskar 0.273: staminan är dubblad, 200 från början (ungefär 20 sekunders sprint).
// William 0.182: level 1 har 100 HP och 100 stamina. Varje level ger 1 HP och 1 stamina: level 15 har 115 av varje. Staminan används
// effektivare ju mer man har tränat på gymmet (gymTotal). Båda visas som halvmånar runt minikartan.
const VIT={hp:100,st:200,hurtAt:-1e9,tired:false}
// William 0.94: grundstats. 100 HP, 100 stamina (= ungefär 10 sekunders sprint), slag som skadar 5, grundfart 100 %.
// Gymmet gör staminan effektivare och slagen hårdare.
const BASE={hp:100,st:200,dmg:5,speed:100}
const lvBonus=()=>{const l=globalThis.KVSTATS?.lv||1;return l>1?l:0},stMax=()=>BASE.st+lvBonus()
const hpMax=()=>Math.round((BASE.hp+lvBonus())*(1+(typeof buffs==='function'?buffs().hp:0)/100))
const fitness=()=>1+Math.min(2,gymTotal/200)
const strength=()=>Math.round((BASE.dmg+Math.min(5,Math.floor(gymTotal/150)))*(1+(typeof buffs==='function'?buffs().str:0)/100))
globalThis.KVstats=()=>({lv:globalThis.KVSTATS?.lv||1,hp:Math.round(VIT.hp),hpMax:hpMax(),st:Math.round(VIT.st),stMax:stMax(),sprint:(stMax()/(10/fitness())).toFixed(1),dmg:strength(),speed:BASE.speed,reps:gymTotal,fit:fitness()})
function damage(n,why){
 if(n<=0||home)return
 if(globalThis.KVcandy?.())n*=.4   // William 1.05: candy trip: man tål mycket mer
 VIT.hp=Math.max(0,VIT.hp-n);VIT.hurtAt=performance.now()
 if(VIT.hp<=0)die(why)   // William 1.00: nerslagen = död, man vaknar på ICA-parkeringen
}
globalThis.KVdamage=damage
// William 1.00: man dör när livet tar slut. Gubben ligger kvar en stund, sedan börjar man om på ICA-parkeringen.
let deadUntil=0,dodAvPolis=false
const DODPRIS={del:.25,max:250,paus:300}   // William 0.240: så mycket av pengarna tappar man när man dör. 0.252: högst en gång var femte minut (paus i sekunder)
function die(why){
 if(deadUntil)return
 const tapp=SEDLAR.far(DODPRIS.paus)?Math.min(DODPRIS.max,Math.floor(junCash*DODPRIS.del)):0;if(tapp>0){junCash-=tapp;SEDLAR.tappa(tapp);saveWallet();globalThis.KVP?.note?.('Banken','−'+tapp+' kr · du dog')}   // William 0.240
 VAPEN.undan()
 deadUntil=performance.now()+VARD.TID;dodAvPolis=SNUT.av()
 VARD.dog((dodAvPolis?'Polisen tog dig':why?why.charAt(0).toUpperCase()+why.slice(1):'')+(tapp?' · −'+tapp+' kr':''))
 P.knock=Math.max(P.knock||0,VARD.TID/1000);P.emote={id:10,t0:performance.now()};P.punch=null
 globalThis.KVdied?.(why,dodAvPolis)
}
function deadTick(){
 if(!deadUntil||performance.now()<deadUntil)return
 deadUntil=0;P.knock=0;P.emote=null;VIT.hp=hpMax();VIT.st=stMax();P.flat=0;P.swim=false
 const polis=dodAvPolis;dodAvPolis=false;SNUT.slut()
 // William 0.252: man vaknar på vårdcentralen vid Odd Jenny's, går ut genom dörren och den personliga bilen står utanför
 respawnAt(['Vårdcentralen',...VARD.start()],'');P.lost='hemma';ingenKopia();stallStartbil(VARD.bilplatser())
 VARD.vakna('Ja du, du dog'+(polis?' av polisen':''))
}
// William 1.00: startplatsen är en slumpad ruta på ICA:s parkering, nosen mot bron
function icaSpawn(){if(P.lost)return ['ICA Nära · entrén',55.5+Math.random()*5,-147.4-Math.random()*.8,-1.89]   // William 0.154: till fots framför dörrarna
 // Kevin 0.159: bara rutor som NPC-bilarna aldrig använder, och helst en där ingen annan står
 const l=KVTR.start(),bilar=KVCARS.concat(globalThis.KVM?.leftRemote||[],(globalThis.KVM?.spots||[]).map(q=>({x:q[0],z:q[1]})),globalThis.KVM?.rides||[],cars),fri=l.filter(s=>!bilar.some(e=>Math.hypot(e.x-s.x,e.z-s.z)<2.4))
 const v=fri.length?fri:l,s=v[Math.floor(Math.random()*v.length)];return ['ICA Nära · parkeringen',s.x,s.z,s.a]}
// William 0.154: ställ ut allt man kör och börja till fots. Bilen står kvar där den stod, och Micke kan hämta den.
function slappBil(){
 if(P.loan?.ride){const c=P.loan.park;originalCar();P.park=c&&!c.gone&&c.x<1e5?c:borta()}
 else if(P.craft)P.park=P.dock||borta()
 else if(!P.park&&!P.small&&!P.passenger&&!P.bus&&!P.jet)P.park={x:P.x,z:P.z,a:P.a,roadId:P.roadId,level:P.level||0,under:!!P.under,far:0}
 if(P.small){leaveRide();P.park=borta()}
 if(P.park&&!P.park.gone)leaveCar()
 if(P.loan)originalCar()
 egenIgen();P.lost||='hemma'
}
function respawnAt(s,text){
 if(P.salon)salon(false);else if(P.shop)dress(false)
 slappBil();if(s[0]==='Hemma'){tillFots(s[1],s[2],s[3]);notify(text);message=3;return}   // Oskar 0.187
 if(/^ICA/.test(s[0]))s=icaSpawn()
 warp(...s.slice(1));if(/^ICA/.test(s[0])&&P.lost==='hemma'){ingenKopia();stallStartbil()}notify(text);message=3}   // William 0.234: den personliga bilen står där
function vitalsTick(dt,running){
 const max=hpMax();VIT.hp=Math.min(VIT.hp,max)
 if(performance.now()-VIT.hurtAt>6000)VIT.hp=Math.min(max,VIT.hp+dt*2)
 if(running){VIT.st=Math.max(0,VIT.st-dt*10/fitness());if(VIT.st<=0)VIT.tired=true}
 else if(P.swim&&P.park){}
 else VIT.st=Math.min(stMax(),VIT.st+dt*(P.park?10:16)*Math.sqrt(fitness()))
 if(VIT.tired&&VIT.st>25)VIT.tired=false
}
function walkTick(dt){
 if(VARD.gang(dt)){vitalsTick(dt,false);P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}   // William 0.252: ut ur vårdcentralen
 // Andersson 0.63: nedslagen: man ligger kvar en stund och kan inte gå, vända eller hoppa
 if(CORAL.klattrar(dt)){vitalsTick(dt,false);P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}   // Oskar 0.192
 const down=P.knock>0
 if(down){P.knock-=dt;if(P.knock<=0){P.knock=0;if([10,18,19,20,21,22,23,24].includes(P.emote?.id))P.emote=null}}
 punchTick()
 coastTick(dt)
 if(P.jet){KVJET.folj();P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,KVJET.trafikP(),trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}   // Kevin 0.178
 if(P.bus){busTick();P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}   // William 0.92
 if(P.gote){(P.gote.motor||(P.gote.olle?OLLEB:GOTE)).tur(dt);P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}   // Filip 0.176: på Götes båt
 if(P.dack&&P.sits&&!P.rag){BAT.sitter(dt);vitalsTick(dt,false);P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}   // William 0.180
 if(P.passenger){passengerTick();P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};if(P.passenger)return}
 if(P.boj){if(P.boj.who==='mil')KONV.fangTick(dt);else POLIS.bojTick(dt);P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}   // Andersson 1.41: gripen av polisen
 if(P.rag){ragTick(dt);P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}   // William 0.145
 if(P.bail){bailTick(dt);P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}}return}   // William 0.85
 const still=down||FISKE.las()||P.vaska   // William 0.160: står still när man kastar och drar upp fisk
 const drive=still?0:Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
 // William 0.88: A och D går åt sidan (piltangenterna vänder fortfarande)
 const turn=still?0:Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft),side=still?0:Number(!!keys.KeyD)-Number(!!keys.KeyA)
 P.a+=turn*dt*2.52
 // Kevin 0.38: när man går vänder sig gubben mjukt mot kamerans håll (kameran står still under tiden)
 P.camA=Math.atan2(sin(P.camA||0),cos(P.camA||0))
 if((drive||side)&&P.camA){const k=P.camA*(1-Math.exp(-dt*7));P.a+=k;P.camA-=k}
 // Isak 0.54: sockerkick (dricka från ICA): springer 25 % fortare en stund
 if(P.kick>0)P.kick=Math.max(0,P.kick-dt)
 if(P.energi>0)P.energi=Math.max(0,P.energi-dt)   // Isak 1.31: energidryck, 50 % fortare (colans 25 % läggs inte ovanpå)
 const kick=P.energi>0?1.5:1,socker=P.kick>0&&kick===1?1.25:1
 // Oskar 0.242: Z duckar. Man reser sig med Z igen, eller genom att springa, hoppa eller hamna i vattnet
 if(P.rull){if(down||P.swim||performance.now()-P.rull.t0>KVMANNE.RULL.tid*1000){P.rull=null;if(ctrlHall&&!down&&canEmote()&&!P.swim)ctrlDuck=P.duck=true}else keys.Space=false}   // håller man Ctrl fortsätter man ducka efteråt
 if(P.duck&&(down||P.swim||keys.Space||keys.ShiftLeft||keys.ShiftRight))P.duck=false
 P.duckQ=(P.duckQ||0)+((P.duck||P.rull?1:0)-(P.duckQ||0))*(1-Math.exp(-dt*10))
 const smyg=1-.55*P.duckQ
 const sprint=!!(keys.ShiftLeft||keys.ShiftRight)&&!VIT.tired&&!down,running=sprint&&(drive>0||side!==0)   // William 0.93: springa tar stamina
 vitalsTick(dt,running)
 const boost=1+buffs().spd/100   // William 1.04: full eller candy trip
 const run=achHas('jump')?1.2:1   // William 1.07: parkbänkshoppet
 const swim=!!P.swim,simf=VIT.tired?1:1.9,target=swim?(drive<0?-.6:drive*1.25*simf):drive<0?-1.63*smyg:smyg*drive*boost*kick*(sprint?5.3*run*socker:2.06)   // William 1.03: simma långsamt
 // William 0.79: fordonen är lådor man kan hoppa upp på. Står man på ett tak åker man med fordonet.
 wb=walkBoxes();if(runOver())return
 let roof=roofAt(P.x,P.z)
 if(roof.top&&(P.jumpY||0)<=roof.h+.05){const t=roof.top
  const mx=t.o?t.o.speed*cos(t.o.a):t.vx||0,mz=t.o?t.o.speed*sin(t.o.a):t.vz||0
  if(mx||mz){const nx=P.x+mx*dt,nz=P.z+mz*dt;P.x=nx;P.z=nz}}
 let floor=roofAt(P.x,P.z).h
 {const gh=heightAt(D,P.x,P.z)+(P.level||0),t=(P.jumpY||0)>1.2?takOver(P.x,P.z,gh+P.jumpY,.9):null,was=P.husTak;P.husTak=t!=null&&t-gh>floor
  if(P.husTak){floor=t-gh;if(P.jumpY<floor||was&&!(P.jumpV>0)&&P.jumpY-floor<.5){P.jumpY=floor;P.jumpV=0}}}   // William 0.146: hustak
 // hopp: mellanslag när gubben står på marken eller på ett tak
 if(keys.Space&&!still&&!swim&&(P.jumpY||0)<=floor+.02&&!P.jumpHeld){P.jumpV=4.3*(P.hopp||1);P.jumpY=floor+.001}
 P.jumpHeld=!!keys.Space
 if(P.jumpY>floor||P.jumpV>0){P.jumpY+=P.jumpV*dt;P.jumpV-=9.81*dt;if(P.jumpY<=floor){const v=-P.jumpV;P.jumpY=floor;P.jumpV=0;if(P.sten>1.5&&floor<.5&&v>6){P.sten=0;startRag({vx:P.vx||0,vy:-1,vz:P.vz||0,y:.1});damage(12,'ramlade från stora stenen');return}   // Oskar 0.245
  if(v>9&&!swim&&!P.djupt){startRag({vx:P.vx||0,vy:-1,vz:P.vz||0,y:floor+.1});damage(Math.min(70,(v-8)*7),'föll från hög höjd');return}}}
 if(!P.jumpV&&(P.jumpY||0)<=floor)P.sten=floor?roofAt(P.x,P.z).top?.sten||0:0   // Oskar 0.245: står man på stora stenen?
 P.roofY=floor;P.roofOn=floor&&(P.jumpY||0)<=floor+.05?roofAt(P.x,P.z).top?.o||null:null
 P.walkV+=(target-P.walkV)*(1-Math.exp(-dt*15))
 const sideT=side*(swim?.8*simf:smyg*(sprint?4.2*socker:1.9)*kick*(1+KLUBB.fart()/100))*(drive?.75:1)
 P.sideV=(P.sideV||0)+(sideT-(P.sideV||0))*(1-Math.exp(-dt*15))
 if(DRUNK.n&&!swim){const t=performance.now()/1000,k=Math.min(1,DRUNK.n/6);P.sideV+=Math.sin(t*1.7)*Math.sin(t*.6)*1.4*k*dt*8*Math.min(1,Math.abs(P.walkV)+.3);P.a+=Math.sin(t*.9)*.5*k*dt}   // William 1.04: full: vinglar
 if(P.rull){const R=KVMANNE.RULL,t=(performance.now()-P.rull.t0)/1000/R.tid*R.slut,f=t<R.mark?R.fart:R.ut,d=P.rull.a-P.a;P.walkV=f*cos(d);P.sideV=f*sin(d)}   // Oskar: rullningen har sin egen fart och riktning
 walkUp=P.jumpY||0
 let x=P.x,z=P.z,u=x+(P.walkV*cos(P.a)-P.sideV*sin(P.a)+(P.kbx||0))*dt,v=z+(P.walkV*sin(P.a)+P.sideV*cos(P.a)+(P.kbz||0))*dt
 if(P.punch?.steg&&!(performance.now()-P.hurt<600)){const p=P.punch,k=p.steg*Math.min(1,(performance.now()-p.t0)/100),d=k-p.gatt;p.gatt=k;u+=cos(P.a)*d;v+=sin(P.a)*d}   // Oskar 0.282: steget in i slaget
 if(P.kbx||P.kbz){const f=Math.exp(-dt*7);P.kbx*=f;P.kbz*=f;if(Math.hypot(P.kbx,P.kbz)<.05)P.kbx=P.kbz=0}   // Andersson 0.63: knuffen när man blir träffad
 let next=walkSurface(u,v)||walkSurface(u,z)||walkSurface(x,v)
 // i luften mot ett fordon som inte är för högt: klättra upp på det (biltak ja, buss och lastbil bara från ett annat tak)
 if(!next&&P.jumpY>floor+.02)for(const b of wb){
  if(b.h<=walkUp+.12||b.h-P.jumpY>1.05||b.level!=null&&Math.abs(b.level-P.level)>1.5||!inBody(u,v,b,b.W+.32,b.L+.45))continue
  const c=cos(b.a),s=sin(b.a),dx=u-b.x,dz=v-b.z,f=clamp(dx*c+dz*s,-b.L+.2,b.L-.2),r=clamp(dz*c-dx*s,-b.W+.2,b.W-.2)
  walkUp=99;const up=walkSurface(b.x+f*c-r*s,b.z+f*s+r*c);walkUp=P.jumpY
  if(up){Object.assign(P,up);P.jumpY=b.h;P.jumpV=0;next=up;break}
 }
 if(next){
  const fore=heightAt(D,x,z)+(P.level||0)+(P.jumpY||0),sam=P.swim
  Object.assign(P,next);if(next.overbord){delete P.overbord;CORAL.av()}P.strand=!!next.strand;P.djupt=!!next.djupt;P.yta=P.strand?D.yta(P.x,P.z)||globalThis.KVSJO?.hojd(P.x,P.z)||0:0;P.dack=next.dack||null
  // William 0.157: utför en brygga eller kaj faller man ner i vattnet i stället för att hoppa dit direkt
  const nh=heightAt(D,P.x,P.z)+(P.level||0);if(P.strand&&!sam&&fore-nh-(P.jumpY||0)>.45)P.jumpY=fore-nh
  P.swim=P.strand&&P.djupt&&(P.jumpY||0)<.65
  if(P.swim){P.jumpY=0;P.jumpV=0}
  if(P.swim!==!!sam)P.simOff=(P.simOff||0)+fore-(P.swim?P.yta-1.2:nh+(P.jumpY||0))}
 P.simOff=Math.abs(P.simOff||0)>.01?P.simOff*Math.exp(-dt*5):0   // kameran glider mellan att gå och att simma
 if(P.swim){P.swimPh=(P.swimPh||0)+dt*(Math.hypot(P.walkV,P.sideV||0)>.2?4.2:1.6)
  // William 0.180: simma tar lite stamina och man drunknar inte. Med stamina simmar man fortare, och ligger man still kommer den tillbaka
  if(Math.hypot(P.walkV,P.sideV||0)>.35){VIT.st=Math.max(0,VIT.st-dt*100/150/Math.sqrt(fitness()));if(VIT.st<=0)VIT.tired=true}else VIT.st=Math.min(stMax(),VIT.st+dt*7)
  P.swimNote=1}else P.swimNote=0
 P.vx=(P.x-x)/dt;P.vz=(P.z-z)/dt
 const dist=Math.hypot(P.x-x,P.z-z)
 P.step+=dist*(P.walkV<0?-1:1)*(4.03-1.84*clamp((Math.hypot(P.walkV,P.sideV||0)-2)/3.3,0,1))
 P.day+=dt
 if(traffic){
  trafficTick+=dt
  if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}
 }
 road=null
 if(POANG)score.tick(P,[],dt,false,D)
 // Keep the chase camera on the accessible side of walls.
 P.chase=4.75
 for(let t=.42;t<=4.75;t+=.28){
  let X=P.x-t*cos(P.a+(P.camA||0)),Z=P.z-t*sin(P.a+(P.camA||0))
  if(solidAt(X,Z,.13)||P.under&&subway(D,X,Z).dist>2.53){P.chase=Math.max(.16,t-.36);break}
 }
 P.chase=CORAL.kamera(P.chase)   // Oskar 0.192
 if(KVLAG.iLag(P.x,P.z))P.chase=1.2   // Oskar 0.193: lägenheten har en egen följkamera (lagenhet.js), den får inte hoppa till förstaperson
}

// Marina actions are local to the slipway. A quick travel reset brings the rig home.
function ride(kind){
 if(!P.small)P.regular=P.spec
 P.small=kind;far=0
 P.spec=kind===5&&P.loan?.ride?.typ===9?[...HASTSPEC]:kind===5?['Cykel','Trampas',2.5,29,1.2,.3,1.7,.1,.35,.8,.4]:kind===4?['Gokart','Bensin',9.4,86,1.5,1.5,1.25,.12,.42,.42,.66]:kind===1?['Golfbil','El',4.15,32,1.28,.18,1.16,.65,.51,.89,.64]:kind===3?['Traktor','Diesel',3.6,38,1.4,.1,.85,1.25,.78,1.3,.95]:['Moppe','50 cc',5.38,51,1.09,.75,1.44,.41,.42,.71,.39]
 notify(kind===5&&P.loan?.ride?.typ===9?'Häst · rid med W':kind===5?'Cykel · trampa med W':kind===4?'Gokart · Eskilstuna Track & Resort':kind===1?'Golfbil · El':kind===3?'Traktor · Watts gård':'Moppe · ICA')
}
function leaveRide(){
 if(P.small){P.spec=P.regular;P.small=0}
}
function nearbyCar(){
 if(P.loan?.ride||!P.park||!traffic||P.under||P.rig?.hook)return null
 let found=null,dist=4.8
 for(let o of cars){
  let d=marinaDistance(o.x,o.z)
  if(o.kind==='truck')d=Math.max(0,marinaDistance(o.x+cos(o.a)*1.7,o.z+sin(o.a)*1.7)-.4)   // Kevin 0.161: Berglunds lastbilar går att ta, vid hytten
  if(d<dist&&o.speed<5&&(!o.kind||o.kind==='car'||o.kind==='truck')&&Math.abs(deck(D,trafficRoad(o),o.x,o.z)-P.level)<1.1){found=o;dist=d}
 }
 return found
}
function originalCar(){
 if(!P.loan)return
 // Fordonet du lånade (golfbil, moppe, traktor) står kvar där du lämnade det.
 if(P.loan.ride){const v=P.loan.ride,s=P.park||P;Object.assign(v,{x:s.x,z:s.z,a:s.a});P.small=0}
 P.spec=P.loan.spec;P.loan=null
}
// Spela tillsammans: någon annan tog golfbilen, moppen eller traktorn som jag hade ställt av. Då är jag till fots
// vid min egen bil igen (den står kvar där jag lämnade den).
globalThis.KVlostRide=v=>{
 if(P.loan?.ride!==v)return
 const L=P.loan;P.small=0;P.spec=L.spec;P.loan=null
 if(L.park)P.park=L.park
 notify('Någon tog '+(v.kind===1?'golfbilen':v.kind===3?'traktorn':v.kind===4?'gokarten':v.typ===9?'hästen':v.kind===5?'cykeln':'mopeden'))
}
function takeRide(v){
 slappFram()
 Object.assign(v,{ts:Math.round(globalThis.KVM?.now?.()??Date.now()),mine:true,remote:null,owner:null})
 const spot={x:v.x,z:v.z,a:v.a,roadId:-1,level:0,under:false,far:0}
 if(P.loan?.ride){const o=P.loan.ride,s=P.park;Object.assign(o,{x:s.x,z:s.z,a:s.a});P.loan.ride=v;P.spec=P.loan.spec;P.small=0}
 else{
  // Kevin 1.24: kom man i en tagen trafikbil ställs den ut. Förut byttes den mot en kopia av den egna bilen.
  const own=P.loan?.stolen?P.loan.spec:null
  if(own){leaveCar();P.loan=null;P.spec=own;P.park=borta()}
  P.loan={id:-1,spec:P.spec,park:P.park,ride:v}
 }
 ride(v.kind);P.park=spot;returnToCar()
 notify(P.spec[0]+' · Kliv av med F')
}
function changeCar(o){
 if(!o){
  let q=P.loan.park
  originalCar();P.park=q;returnToCar();return
 }
 const id=cars.indexOf(o),{x,z,a}=o
 const roadId=trafficRoad(o),level=deck(D,roadId,x,z)
 wb=walkBoxes().filter(b=>b.o!==o);walkUp=0
 // Exit on the driver's side where possible. Test both directions along the verge.
 let trail=[],side=-1,best=-1
 let ref=nearest(x,z,grid.get(cell(x,z))?.r||[],a,level)
 for(let sign of [-1,1])for(let dir of [1,-1]){
  let route=[],u=x,v=z,heading=ref?.a??a,dist=0,edge=false
  let offset=ref?(x-ref.x)*-sin(heading)+(z-ref.z)*cos(heading):0
  let verge=Math.abs(cos(heading-a))<.65?Math.sign(offset)||sign:sign
  let width=verge===sign&&Math.abs(cos(heading-a))>.65?clamp((ref?.s.w||6)*.5+1.12-sign*offset,2.42,8.75):2.44
  for(let i=0;i<148;i++){
   let step=i===0?1.69:.49
   if(i===0||dist<width){
    step=Math.min(step,width-dist)
    u-=sign*step*sin(a);v+=sign*step*cos(a)
   }else{
    let rd=nearest(u,v,grid.get(cell(u,v))?.r||[],heading,level)
    if(rd&&rd.dist<rd.s.w*.5+3){
     let turn=Math.atan2(sin(rd.a-heading),cos(rd.a-heading))
     heading+=clamp(turn,-.085,.085)
     let offset=(u-rd.x)*-sin(heading)+(v-rd.z)*cos(heading)
     let adjust=edge?0:clamp(rd.s.w*.5+1.12-verge*offset,-.23,.23)
     u-=verge*adjust*sin(heading);v+=verge*adjust*cos(heading)
    }
    u+=dir*step*cos(heading);v+=dir*step*sin(heading)
   }
   let spot=walkSurface(u,v,true)
   if(!spot||i&&Math.abs(spot.level-route.at(-1)[2])>.25){
    if(i>2&&dist<width){
     ;[u,v]=route.at(-1);width=dist;edge=true;continue
    }
    break
   }
   if(i&&ref&&dist>width+5){
    let rd=nearest(u,v,grid.get(cell(u,v))?.r||[],heading,level)
    if(rd&&rd.dist<rd.s.w*.5-(edge?1.1:.16))break
   }
   let prev=route.at(-1)
   route.push([u,v,spot.level,prev?prev[3]+Math.hypot(u-prev[0],v-prev[1]):0])
   dist+=step
  }
  let merit=route.length+(sign<0&&route.length>10?23:0)
  if(merit>best){trail=route;side=sign;best=merit}
 }
 if(trail.length<2){notify('Ingen plats vid dörren');return}
 P.departed={trail,at:P.day,side,a,x,z,level}
 // William 0.79: bilen du tar blir din, och R tar dig inte tillbaka till den gamla. Föraren blir stående utan bil.
 // William 0.82: den gamla bilen står kvar där du lämnade den, som en egen sak i världen (KVCARS)
 if(upptagen('t'+id))return
 slappFram();const spec=P.loan?.spec||P.spec
 leaveCar()   // Kevin 1.24: är min egen bil snodd är den det även när jag kör en trafikbil (P.lost ligger kvar)
 const berg=o.kind==='truck',rel=berg?units(o)[1].a-a:0
 P.loan={id:berg?BERG:id,spec,park:{x:1e6,z:1e6,a:0,roadId:-1,level:0,under:false,far:0},stolen:true}
 P.spec=civil(id)
 if(berg)P.spec=bergSpec()
 P.park={x,z,a,roadId,level,under:false,far:0}
 if(berg)KVBERG.satt(rel)
 stolenSlot(o);claim('t'+id)
 // William 0.88: spelar man ihop styr värden trafiken. Säg till alla att bilen är tagen, annars står den kvar hos värden (dubblett).
 globalThis.KVM?.x.send('*','steal',String(id));o.hideUntil=performance.now()+4000
 returnToCar();save={x,z,a}
 notify('Föraren  ·  Hallå!');message=2.3
}
// William 0.82: bilen och människan är två olika saker. Varje bil man har lämnat står kvar i världen som en egen
// sak (KVCARS) med eget utseende, egen skada och eget läge, och gubben kan kliva in i vilken som helst av dem (E).
// Bilen man sitter i (eller just klev ur, P.park) är spelarens aktiva bil; byter man bil ställs den förra ut i KVCARS.
// Personbilar från trafiken som man har tagit står kvar som trafikbilar (traffic = deras utseende).
const KVCARS=globalThis.KVCARS=[],CARS_MAX=8
let carSeq=1
// Kevin 0.183: varje spelare har ett eget ägarnummer (AG), och varje spelarbil bär sin ägares (ag). Förut kändes den egna bilen igen
// på modell + skylt, och eftersom alla börjar med KVD 056 blandades bilarna ihop. P.fram = jag kör en annan spelares bil
// {ag, lost: hur min egen bil hade det, gammal: ägaren har hämtat ut en ny}. P.model, P.tint och P.reg är då den bilens.
let AG='';try{AG=localStorage.getItem('kvd.agare')||''}catch{}
if(!/^[a-z0-9]{10}$/.test(AG)){AG=[...crypto.getRandomValues(new Uint8Array(10))].map(b=>(b%36).toString(36)).join('');try{localStorage.setItem('kvd.agare',AG)}catch{}}
{const bas=AG,prova=n=>navigator.locks?.request('kvd-agare-'+n,{ifAvailable:true},l=>{if(!l){if(n<8)prova(n+1);return}   // två flikar i samma webbläsare är två spelare
 if(n>1){AG=bas+n;for(let i=KVCARS.length-1;i>=0;i--)if(KVCARS[i].traffic==null&&KVCARS[i].ag===bas)KVCARS.splice(i,1)}return new Promise(()=>{})}).catch(()=>{});prova(1)}
const bilAg=globalThis.KVag=()=>P.fram?P.fram.ag:AG
const newUid=()=>[...crypto.getRandomValues(new Uint8Array(5))].map(b=>(b%36).toString(36)).join('')
try{for(const e of JSON.parse(localStorage.getItem('kvd.bilar')||'[]'))if(e&&e.traffic!==POLISBIL&&!(KVTJANST.ar(e.traffic)&&!KVTJANST.oppen(e.traffic))&&Number.isFinite(e.x)&&Number.isFinite(e.z)&&Array.isArray(e.spec)){e.id=carSeq++;e.uid||=newUid();if(e.traffic==null){e.ag??=(e.m|0)===(P.model|0)&&e.r===P.reg?AG:'';if(e.ag!==AG||KVCARS.some(q=>q.traffic==null&&q.ag===AG))continue}   // Kevin 0.183: andras bilar sparas inte
 if(e.traffic==null&&e.m===5)e.spec=vehicles[5];KVCARS.push(e)}}catch{}
// William 0.83: personbilarna i trafiken (samma som när man tar en bil från en förare)
// Kevin 1.37: den hemliga husbilen i Gröndal. Den är en trafikbil med ett eget nummer (HUSBIL), så att den går att köra, lämna
// och se online som andra tagna bilar. Den står på sin plats så länge ingen i spelet har den.
const HUSBIL=globalThis.KVHUSBILID=4999,husbilSpec=()=>['Husbil','Hemligt fordon',6.2,118,.94,.6,.8,1.35,1.6,2.05,1.2]
const husbilen={id:'husbil',uid:'husbil',traffic:HUSBIL,x:HEMLIG[0],z:HEMLIG[1],a:HEMLIG[2],roadId:-1,level:0,under:false,far:0,spec:husbilSpec()}
const husbilHemma=globalThis.KVhusbil=()=>P.loan?.id===HUSBIL||laster().some(b=>b[0]===1&&b[1]===HUSBIL)||KVCARS.some(e=>e.traffic===HUSBIL)||globalThis.KVM?.harLan?.(HUSBIL)||(globalThis.KVM?.leftRemote||[]).some(e=>e.traffic===HUSBIL)?[]:[husbilen]
// William 0.149: de parkerade bilarna (parkerade.js). En bil står på sin plats så länge ingen har den.
const PARK=parkerade(D,starts.map(s=>[s[1],s[2]])).map(e=>({...e,spec:civilSpec(e.traffic)}))
// Kevin 0.159: de som står på ICA:s parkering åker hem på natten (KVTR.natt). ruta 0–13 = raden vid vägen, 14– = vid fasaden
const ICAP=PARK.filter(e=>{let k=-1;for(let i=0;i<14;i++){const s=KVTR.spot(i);if(Math.hypot(s.x-e.x,s.z-e.z)<1.6)k=i}
 if(k<0&&e.x>46&&e.x<79&&e.z>-154&&e.z<-140){const a=1.22;k=14+KVTR.extra.push({x:e.x,z:e.z,a,ax:e.x-Math.cos(a)*6,az:e.z-Math.sin(a)*6})-1}
 if(k<0)return false
 const s=KVTR.spot(k);e.ruta=k;[e.x,e.z,e.a]=e.hem=[s.x,s.z,s.a];return true})
let parkNu=[],parkT=-1
const parkHemma=globalThis.KVPARK=()=>{const t=performance.now();if(t<parkT)return parkNu;parkT=t+150
 const borta=new Set();for(const l of laster())if(l[0]===1)borta.add(l[1]);if(P.loan)borta.add(P.loan.id);for(const e of KVCARS)borta.add(e.traffic);for(const e of globalThis.KVM?.leftRemote||[])borta.add(e.traffic);for(const id of globalThis.KVM?.lanade?.()||[])borta.add(id)
 return parkNu=PARK.filter(e=>Math.abs(e.x-P.x)<330&&Math.abs(e.z-P.z)<330&&!borta.has(e.traffic)&&!KVICABORTA.has(e.traffic)&&harIbland(e)&&!(e.sprangd>t))}
parkHemma.finns=e=>{const n=P.x,m=P.z;P.x=e.x;P.z=e.z;parkT=-1;const l=parkHemma().includes(e);P.x=n;P.z=m;parkT=-1;return l}
// Kevin 0.161: Berglunds lastbil när en spelare har tagit den. Släpet hänger alltid på. KVBERG.rel = hur släpet är vridet mot dragbilen
const bergSpec=()=>['Berglunds Åkeri','Lastbil med släp',6.6,92,1.05,.3,.55,1.25,1.41,2.6,1.3]
const KVBERG=globalThis.KVBERG=(()=>{let b=0,x=0,z=0
 const kor=()=>P.loan?.id===BERG,v=u=>Math.atan2(sin(u),cos(u))
 const krok=q=>[q.x-cos(q.a)*TRAIL.hitch,q.z-sin(q.a)*TRAIL.hitch]
 const satt=(rel,q=P.park||P)=>{b=q.a+rel;const [u,w]=krok(q);x=u-cos(b)*TRAIL.ax;z=w-sin(b)*TRAIL.ax}
 const lada=(x,z,a,rel)=>{const [u,w]=krok({x,z,a}),b=a+rel;return {x:u-cos(b)*TRAIL.mid,z:w-sin(b)*TRAIL.mid,a:b,L:TRAIL.L,W:TRAIL.W,h:TRAIL.h}}
 // släpet dras efter dragbilen. Det kan inte vikas mer än 80 grader
 function tick(){if(!kor())return;const q=P.park||P,[u,w]=krok(q);if(Math.hypot(u-x,w-z)>TRAIL.ax+4)return satt(0,q)
  b=q.a+clamp(v(Math.atan2(w-z,u-x)-q.a),-1.4,1.4);x=u-cos(b)*TRAIL.ax;z=w-sin(b)*TRAIL.ax}
 return {kor,satt,lada,tick,rel:()=>v(b-(P.park||P).a),get tow(){return {x,z}}}})()
function civilSpec(id){if(id===BERG)return bergSpec();if(KVTJANST.ar(id))return [...KVTJANST.spec[id]]   // William 0.169
 if(id===HUSBIL)return husbilSpec();if(id===POLISBIL)return polisSpec()
 return civil(id)}   // William 0.277: siffrorna ligger i trafikbilar.js
// William 0.83: de andra spelarnas lämnade bilar (från KVM.leftRemote) som bilar man kan kliva in i
// William 1.00: knuffade parkerade bilar glider en bit och stannar. Mina egna flyttas direkt (KVCARS). Kompisarnas
// flyttas här hos mig (leftPush) och ägaren får det nya läget ('nudge'), så att alla ser bilen där den hamnade.
const leftPush=new Map()
function shoveLeft(e,vx,vz,dw){
 let t=e
 if(e===husbilen||e.traffic===BERG||KVTJANST.lastbil(e.traffic))return   // Kevin 1.37: tung och står med handbromsen i
 if(e.who){const k=e.who+e.uid;t=leftPush.get(k);if(!t){t={x:e.x,z:e.z,a:e.a,who:e.who,uid:e.uid,traffic:e.traffic,m:e.m,spec:e.spec,level:e.level||0,vx:0,vz:0,va:0};leftPush.set(k,t)}}
 const lim=e.m===8?.4:1
 t.vx=(t.vx||0)+vx*lim;t.vz=(t.vz||0)+vz*lim;t.va=clamp((t.va||0)+dw,-5,5);t.moving=true;t.sent=0
}
// William 0.161: en bil som står (lämnad eller parkerad) som kropp för krockarna
const stillKropp=e=>{const t=e.who?leftPush.get(e.who+e.uid):e,egen=e.traffic==null,lang=e.traffic===HUSBIL||KVTJANST.lastbil(e.traffic)
 return {e,x:e.x,z:e.z,a:e.a,vx:t?.vx||0,vz:t?.vz||0,w:t?.va||0,m:lang?1e6:egen?[1250,1300,1950,1200,1750,7500,1280,2050,9500,1450][e.m]||1400:1500,L:egen||lang?2.13*e.spec[8]+.05:2.13,W:egen||lang?.95*e.spec[10]:.92,knuff:(vx,vz,w)=>shoveLeft(e,vx,vz,w)}}
const nivaNara=(a,b)=>Math.abs((a.level||0)-(b.level||0))<1.5
// alla stillastående bilar runt en punkt. flyttade() = parkerade bilar som någon har knuffat ut ur sin ruta
const KVstillbilar=globalThis.KVstillbilar=(x,z,r=14)=>KVCARS.concat(remoteLeft()).filter(e=>Math.abs(e.x-x)<r&&Math.abs(e.z-z)<r&&!e.tak).map(stillKropp).concat(RPG.kroppar(x,z,r))
KVstillbilar.flyttade=()=>parkHemma().filter(e=>e.ts).concat(RPG.vrak())
function leftTick(dt){
 const k=Math.exp(-dt*1.5)
 const step=(t,own,e)=>{if(!t.moving)return
  const nx=t.x+t.vx*dt,nz=t.z+t.vz*dt
  if(!solidAt(nx,nz,.9)){t.x=nx;t.z=nz}else{t.vx*=-.3;t.vz*=-.3}
  t.a+=t.va*dt;t.vx*=k;t.vz*=k;t.va*=k
  // William 0.161: glider den in i en annan bil knuffas den också
  const A={...stillKropp(e),x:t.x,z:t.z,a:t.a,vx:t.vx,vz:t.vz,w:t.va}
  for(const B of KVstillbilar(t.x,t.z,9)){if(B.e===e||B.e.uid===e.uid&&B.e.who===e.who||!nivaNara(B.e,e))continue;const r=krocka(A,B);if(r?.d)B.knuff(...r.d)}
  if(traffic)for(const o of cars){if(Math.abs(o.x-t.x)>16||Math.abs(o.z-t.z)>16||o.hideUntil>performance.now())continue
   for(const u of units(o)){const K=o.knuff,f=o.speed||0,r=krocka(A,{x:u.x,z:u.z,a:u.a,vx:K?K.vx:f*cos(u.a),vz:K?K.vz:f*sin(u.a),w:K?K.w:0,m:VIKT[o.kind]||1400,L:u.L,W:u.W})
    if(r?.d&&!u.tr&&Math.hypot(r.d[0],r.d[1])>.4){if(globalThis.KVM?.isGuest)knuffGast(o,...r.d);else knuffa(o,...r.d)}}}
  if(!solidAt(A.x,A.z,.6)){t.x=A.x;t.z=A.z}
  t.vx=A.vx;t.vz=A.vz;t.va=clamp(A.w,-5,5)
  if(e.park)flyttad(e)
  if(Math.hypot(t.vx,t.vz)<.08&&Math.abs(t.va)<.02){t.moving=false;t.vx=t.vz=t.va=0
   if(e.park);else if(own)saveCars();else{t.until=performance.now()+15000;globalThis.KVM?.x.send(t.who,'nudge',JSON.stringify([t.uid,+t.x.toFixed(2),+t.z.toFixed(2),+t.a.toFixed(3)]))}}}
 for(const v of PL.rides)if(v.vx||v.vz||v.va){   // knuffade cyklar och mopeder
  const nx=v.x+v.vx*dt,nz=v.z+v.vz*dt,f=Math.exp(-dt*2.2);if(solidAt(nx,nz,.5)){v.vx*=-.3;v.vz*=-.3}else{v.x=nx;v.z=nz}
  v.a+=(v.va||0)*dt;v.vx*=f;v.vz*=f;v.va=(v.va||0)*f;v.ts=Math.max(natTid(),v.ts+1);if(Math.hypot(v.vx,v.vz)<.08)v.vx=v.vz=v.va=0}
 for(const e of KVCARS)step(e,true,e)
 for(const e of PARK)if(e.moving)step(e,true,e)
 for(const [key,t] of leftPush){step(t,false,{...t,traffic:t.traffic,spec:t.spec});if(!t.moving&&performance.now()>t.until)leftPush.delete(key)}
}
// William 0.161: en parkerad bil som någon har knuffat står på samma plats hos alla. Den som knuffade sist skickar läget
// (pk i myState), och den senaste tiden vinner.
const natTid=()=>Math.round(globalThis.KVM?.now?.()??Date.now())
function flyttad(e){e.ts=Math.max(natTid(),(e.ts||0)+1);e.jag=true}
globalThis.KVparkNet={
 ut:()=>PARK.filter(e=>e.jag).sort((a,b)=>b.ts-a.ts).slice(0,12).map(e=>[e.traffic,+e.x.toFixed(2),+e.z.toFixed(2),+e.a.toFixed(3),e.ts]),
 in(l){for(const [nr,x,z,a,ts] of l){const e=PARK.find(e=>e.traffic===nr);if(!e||ts<=(e.ts||0)||ts>natTid()+5000)continue
  if(e.moving&&e.jag&&ts-e.ts<400)continue
  Object.assign(e,{x,z,a,ts,jag:false,moving:false,vx:0,vz:0,va:0});parkT=-1}}}
globalThis.KVnudged=text=>{try{const [uid,x,z,a]=JSON.parse(text),e=KVCARS.find(e=>e.uid===uid);if(!e||![x,z,a].every(Number.isFinite))return
 if(Math.hypot(e.x-x,e.z-z)>12)return;e.x=x;e.z=z;e.a=a;saveCars()}catch{}}
// William 0.235: en tagen trafikbil som har stått stilla på samma plats i fem minuter försvinner (när man inte står precis bredvid)
const KVARTID=300;let gamlaT=0
function gamlaBilar(dt){
 {const q=P.park;if(q&&(q.vx||q.vz)){const x=q.x+q.vx*dt,z=q.z+q.vz*dt,k=Math.exp(-dt*1.8);if(solidAt(x,z,.9))q.vx=q.vz=0;else{q.x=x;q.z=z;q.a+=(q.va||0)*dt;q.vx*=k;q.vz*=k;q.va=(q.va||0)*k;if(Math.hypot(q.vx,q.vz)<.1)q.vx=q.vz=q.va=0}}}   // min egen bil har blivit puttad av trafiken
 if((gamlaT+=dt)<2)return;const steg=gamlaT;gamlaT=0;let bort=false
 for(let i=KVCARS.length-1;i>=0;i--){const e=KVCARS[i];if(e.traffic==null||e.traffic===HUSBIL||e.traffic===BERG||e.traffic===POLISBIL||KVTJANST.ar(e.traffic)||e.b||e.tak)continue
  if(!e.sx||Math.hypot(e.x-e.sx,e.z-e.sz)>1){e.sx=e.x;e.sz=e.z;e.stod=0;continue}
  e.stod=(e.stod||0)+steg;if(e.stod>KVARTID&&Math.hypot(P.x-e.x,P.z-e.z)>12){KVCARS.splice(i,1);bort=true}}
 if(bort)saveCars()}
function remoteLeft(){return (globalThis.KVM?.leftRemote||[]).filter(e=>!takenUids.has(e.who+e.uid)).map(e=>{const t=leftPush.get(e.who+e.uid);return t?{...e,x:t.x,z:t.z,a:t.a}:e}).map(e=>({...e,spec:e.traffic>=0?civilSpec(e.traffic):vehicles[e.m]||vehicles[0],traffic:e.traffic>=0?e.traffic:null})).concat(husbilHemma(),parkHemma())}
const takenUids=globalThis.KVtakenUids=new Set();globalThis.KVVEH=vehicles
// någon annan klev in i en av mina lämnade bilar: den är inte min längre
globalThis.KVtaken=(uid,name)=>{const i=KVCARS.findIndex(e=>e.uid===uid);if(i<0)return
 const e=KVCARS[i];KVCARS.splice(i,1);saveCars()
 if(!minBil(e))return   // William 0.161: en vanlig trafikbil är ingens
 if(P.fram)P.fram.lost=true;else P.lost=true
 notify((name||'Någon')+' tog din '+e.spec[0])}
// Filip 0.161, Kevin 0.183: när man lämnar en annan spelares bil är det ens egen bil (den man valt i garaget) som gäller igen
function egenIgen(){
 if(!P.fram)return
 P.lost=P.fram.lost;P.fram=null;KVKIT.lan=null;globalThis.KVegenBil?.();P.dmg={front:0,rear:0,left:0,right:0}}
// ställ ut den andres bil och gå tillbaka till min egen
function slappFram(){
 if(!P.fram||P.loan)return
 leaveCar();egenIgen();P.park=borta();hittaMin();if(P.park.gone)P.lost||='hemma'
}
// jag sätter mig i en spelarbil e: {m,c,r,k,ag,dmg eller dm}, b = det som står på flaket
function taSpelarbil(e,b){
 const lost=P.fram?P.fram.lost:P.lost,min=e.ag===AG,d=e.dmg||(Array.isArray(e.dm)?{front:e.dm[0],rear:e.dm[1],left:e.dm[2],right:e.dm[3]}:null)
 P.loan=null;P.flak=null;tagLast(b)
 P.fram=min?null:{ag:e.ag||'',lost,gammal:!!e.gammal};KVKIT.lan=min?null:KVKIT.ok(e.k)?e.k:KVKIT.DEF
 P.lost=false;P.model=e.m|0;P.tint=e.c||P.tint;P.reg=e.r||P.reg;P.spec=(min?KVGARAGE.spec(P.model,P.tint):vehicles[P.model])||vehicles[0];P.dmg=d?{...d}:{front:0,rear:0,left:0,right:0}
 if(min)ingenKopia()
}
// en annan spelare har hämtat ut sin personliga bil: gamla exemplar av den försvinner, så att var och en bara har en
globalThis.KVegen=ag=>{
 if(!/^[a-z0-9]{10,12}$/.test(ag)||ag===AG)return
 let n=0;for(const e of KVCARS)if(e.b?.[0]===0&&e.b[6]===ag){e.b=null;n++}
 for(let i=KVCARS.length-1;i>=0;i--)if(KVCARS[i].traffic==null&&KVCARS[i].ag===ag){const [e]=KVCARS.splice(i,1);if(e.b)laggNer(e.b,e);n++}
 if(n)saveCars()
 if(P.last?.[0]===0&&P.last[6]===ag)tagLast(null)
 if(P.fram?.ag===ag){if(P.park&&!P.doorSeq){P.park=borta();egenIgen();hittaMin()}else P.fram.gammal=true}   // kör man den just nu får man köra klart
}
setInterval(()=>{const n=KVCARS.length;for(let i=n-1;i>=0;i--)if(KVCARS[i].gammal&&Math.hypot(KVCARS[i].x-P.x,KVCARS[i].z-P.z)>60)KVCARS.splice(i,1);if(KVCARS.length<n)saveCars()},1000)
function saveCars(){try{localStorage.setItem('kvd.bilar',JSON.stringify(KVCARS.map(({id,...e})=>e.b?.[0]===3?{...e,b:null}:e)))}catch{}}
// bilen jag har nu (den jag klev ur, P.park) som en sak i världen
function carHere(){
 const s=P.park,pose={tak:!!s.tak,x:s.x,z:s.z,a:s.a,roadId:s.roadId,level:s.level||0,under:!!s.under,far:s.far||0}
 if(P.loan)return {...pose,id:carSeq++,uid:newUid(),traffic:P.loan.id,spec:P.spec,...(P.loan.id===BERG?{tb:KVBERG.rel()}:{})}
 return {...pose,b:P.last||null,id:carSeq++,uid:newUid(),...(P.fram?.gammal?{ag:'',gammal:true}:{ag:bilAg()}),m:P.model,c:P.tint,r:P.reg,k:globalThis.KVKIT?.code?.()||'',spec:P.spec,dmg:{...P.dmg}}
}
// Kevin 1.24: en bil som inte finns någonstans (snodd), och städning av dubbletter: får jag tillbaka min egen bil utan
// att gå till den (garaget, ny start, omladdning) ska den inte också stå kvar där jag lämnade den.
const borta=()=>({x:1e6,z:1e6,a:0,roadId:-1,level:0,under:false,far:0,gone:true})
const minBil=e=>e.traffic==null&&e.ag===AG   // Kevin 0.183: ägaren avgör, inte modell och skylt
function ingenKopia(){let n=0;for(const e of KVCARS)if(e.b&&e.b[0]===0&&e.b[6]===AG){e.b=null;n++}   // Kevin 0.152: inte heller på ett flak
 for(let i=KVCARS.length-1;i>=0;i--)if(minBil(KVCARS[i])){const [e]=KVCARS.splice(i,1);if(e.b)laggNer(e.b,e);n++}if(n)saveCars()
 if(P.last?.[0]===0&&P.last[6]===AG)tagLast(null)
 globalThis.KVM?.x.send('*','egen',AG)}   // Kevin 0.183: de andra tar bort sina exemplar av min bil
function leaveCar(){   // ställ ut bilen jag klev ur i världen
 if(!P.park||P.park.gone||P.loan?.ride||P.small)return
 KVCARS.push(carHere());while(KVCARS.length>CARS_MAX)KVCARS.splice(Math.max(0,KVCARS.findIndex(e=>!minBil(e))),1);saveCars()   // William 0.161: aldrig den egna bilen
 if(!P.loan){P.last=null;P.flak=null}   // Kevin 0.152: det som står på flaket följer med bärgningsbilen
}
// William 0.161: ett taget fordon (NPC-bil, cykel, moppe ...) är bara lånat medan man kör det. När man har klivit ur står det
// kvar i världen, och den egna bilen är åter den man "har": bara den syns på kartan och är den Micke kommer med.
function slappLanat(){
 if(P.fram&&!P.loan){   // Kevin 0.183: en annan spelares bil är också bara lånad medan man kör den
  if(!P.park||P.small||P.doorSeq||P.foot||P.bail||P.rag||P.flak||P.park.coast||P.model===5&&Math.hypot(P.park.x-P.x,P.park.z-P.z)<25||P.model===8&&globalThis.KVSLAP?.hooked)return
  return slappFram()}
 if(!P.loan||!P.park||P.doorSeq||P.foot||P.bail||P.rag||P.park.coast||P.departed&&P.day-P.departed.at<.9||P.loan.id===POLISBIL&&!P.loan.ride||KVTJANST.lastbil(P.loan.id)&&globalThis.KVSLAP?.hooked)return   // William 0.169: med släpet på hör dragbilen kvar till föraren
 if(P.loan.ride){const c=P.loan.park;originalCar();P.park=c&&!c.gone&&Math.abs(c.x)<1e5?c:borta()}
 else{leaveCar();originalCar();P.park=borta()}
 hittaMin()
}
// står den egna bilen ute i världen är den P.park igen
function hittaMin(){
 if(!P.park?.gone||P.loan)return
 const i=KVCARS.findIndex(minBil);if(i<0)return
 const [e]=KVCARS.splice(i,1);saveCars();P.lost=false
 P.park={x:e.x,z:e.z,a:e.a,roadId:e.roadId??-1,level:e.level||0,under:!!e.under,far:e.far||0,tak:!!e.tak};if(e.dmg)P.dmg={...e.dmg};tagLast(e.b)
}
// var den egna bilen står just nu (kartan), eller null när man sitter i den
function minPlats(){
 if(P.fram&&!P.loan)return KVCARS.find(minBil)||null
 if(!P.loan)return P.park||P.dock||null
 if(P.loan.ride&&P.loan.park&&!P.loan.park.gone&&Math.abs(P.loan.park.x)<1e5)return P.loan.park
 return KVCARS.find(minBil)||null
}
// till fots på en plats, med den egna bilen kvar där den står
function tillFots(x,z,a,bil){const l=P.lost;P.lost=l||'ute';warp(x,z,a);P.lost=l;P.park=bil&&!bil.gone&&Math.abs(bil.x)<1e5?bil:borta();hittaMin()}
// efter ett plask eller vid kartans kant (förut också R): upp på vägen igen
function tillbaka(){
 if(P.craft)return moor()
 if(P.park)return
 if(P.loan?.ride){const v=P.loan.ride,c=P.loan.park,s={...save};originalCar();Object.assign(v,s);tillFots(s.x-sin(s.a)*1.6,s.z+cos(s.a)*1.6,s.a,c);return}
 warp(save.x,save.z,save.a)
}
// William 0.161: sitter fordonet fast (gasar men kommer ingenstans på 5 sekunder) ställs det på en väg en bit bort och kopplas loss
const FAST={x:0,z:0,t:0,vila:0}
function fastnat(dt){
 const gas=keys.KeyW||keys.KeyS||keys.ArrowUp||keys.ArrowDown
 if(P.flak||P.talk||P.airTime||P.tumble||P.passenger||keys.Space||Math.hypot(P.x-FAST.x,P.z-FAST.z)>1){FAST.x=P.x;FAST.z=P.z;FAST.t=FAST.vila=0;return false}
 if(gas){FAST.t+=dt;FAST.vila=0}else if((FAST.vila+=dt)>2)FAST.t=0
 if(FAST.t<5)return false
 FAST.t=0;const {x,z,a,roadId,level}=P
 const fri=(u,v)=>!solidAt(u,v,1.3)&&!KM.wet(u,v)&&!rideBoxes().some(b=>Math.hypot(b.x-u,b.z-v)<b.L+2.6)
 let ny=null
 for(let r=14;r<150&&!ny;r+=12)for(let i=0;i<10&&!ny;i++){const v=i*PI/5+.3,q=nearest(x+cos(v)*r,z+sin(v)*r,bilVagar??=segments.filter(s=>!s.cycle&&!s.bridge));if(!q||Math.hypot(q.x-x,q.z-z)<9)continue
  const u=q.x-sin(q.a)*q.s.w*.24,w=q.z+cos(q.a)*q.s.w*.24;if(fri(u,w))ny={x:u,z:w,a:q.a,roadId:q.s.id,level:deck(D,q.s.id,u,w),under:false,far:0}}
 if(!ny)return false
 wb=walkBoxes();walkUp=0
 let jag=null;for(const r of [1.8,2.6,3.6,5])for(const f of [0,-2,2]){for(const s of [-1,1]){jag||=walkSurface(x+cos(a)*f+s*r*sin(a),z+sin(a)*f-s*r*cos(a),true)}}
 const m=ny;jag||=walkSurface(m.x-sin(m.a)*2.6,m.z+cos(m.a)*2.6,true)||{x:m.x-sin(m.a)*2.6,z:m.z+cos(m.a)*2.6,roadId:m.roadId,level:m.level,under:false}
 stepOut(jag,far);P.park=ny
 notify('Det satt fast · '+(P.loan||P.small?'fordonet':'bilen')+' står på vägen '+Math.round(Math.hypot(ny.x-x,ny.z-z))+' m bort');message=3.5
 return true
}
// William 0.87: en bil som en annan spelare sitter i (eller just har klivit ur). Förarsidan: Ta bilen (föraren åker ut).
// Passagerarsidan: Sätt dig bredvid. En tom bil tar man alltid.
// trafikbilen som togs: platsen i trafiken får en ny bil (annan färg) långt fram, så att samma bil inte finns två gånger
function stolenSlot(o){
 o.t=(o.t+Math.min(400,o.length*.48))%o.length;o.look=(o.look??cars.indexOf(o))+1
 o.place(o);o.speed=o.target;o.pass=null
}
const stolenAt=new Map()
// William 0.97: tar två spelare samma bil samtidigt får bara den som hann först behålla den (förut fick båda en kopia).
// Den som tar en bil säger till alla vilken bil och när. Kommer ett tidigare anspråk på samma bil åker man ut.
const claims=new Map(),andras=new Map()   // Kevin 1.24: andras = bilar som någon annan nyss har tagit
function upptagen(key){if(performance.now()-(andras.get(key)??-1e9)>3000)return false;notify('Någon hann före och tog bilen');message=2;return true}
function claim(key){claims.clear();const t=Math.round(globalThis.KVM?.now?.()??Date.now());claims.set(key,t);globalThis.KVM?.x.send('*','claim',JSON.stringify([key,t]))}
globalThis.KVclaim=(text,name,from)=>{let k,t;try{[k,t]=JSON.parse(text)}catch{return}
 if(typeof k!=='string'||!Number.isFinite(t))return
 andras.set(k,performance.now());if(andras.size>200)andras.delete(andras.keys().next().value)
 const mine=claims.get(k);if(mine==null||Math.abs(t-mine)>8000)return
 if(t<mine||t===mine&&String(from)<String(globalThis.KVM?.x.me)){claims.delete(k);globalThis.KVkicked('kick',name);notify((name||'Någon')+' hann före och tog bilen');message=2.5}}
// William 0.97: röda knappen bakom Papa Jun. Tar bort alla lämnade bilar och ställer tillbaka trafiken och folket.
// Level, pengar och XP rörs inte.
globalThis.KVresetWorld=name=>{
 KVCARS.length=0;saveCars();for(const e of PARK){[e.x,e.z,e.a]=e.hem;e.moving=e.jag=false;e.ts=0}takenUids.clear();claims.clear();stolenAt.clear()
 for(const o of cars){o.hideUntil=0;o.pass=null;delete o.look;o.place?.(o)}
 globalThis.KVlifeReset?.();BTR.nollstall();BAT.hemma();BTR.nollstall()
 notify((name?name+' tryckte på':'Du tryckte på')+' den röda knappen · bilar och NPC:er är återställda');message=3
}
globalThis.KVstolen=id=>{const o=cars[id];if(!o||performance.now()-(stolenAt.get(id)||-1e9)<5000)return;stolenAt.set(id,performance.now());stolenSlot(o)}
// William 0.89: kör man på en fotgängare tappar bilen lite fart; över 60 km/h stänker det rött på rutan
globalThis.KVhitPed=sp=>{SNUT.brott(sp>10?'dod':'skada',P.x,P.z);const k=Math.max(.75,1-1.6/Math.max(sp,1));P.vx*=k;P.vz*=k;P.shake=Math.max(P.shake||0,.35)}
globalThis.KVsplat=()=>{
 P.vx*=.9;P.vz*=.9;P.shake=Math.max(P.shake||0,.6)
 let el=document.getElementById('splat')
 if(!el){el=document.createElement('div');el.id='splat';el.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:5;transition:opacity 2.6s ease-in;opacity:0';document.body.appendChild(el)}
 let bg=[];for(let i=0;i<14;i++){const x=20+Math.random()*60,y=12+Math.random()*50,r=1+Math.random()*(i<4?5:2.4)
  bg.push(`radial-gradient(circle at ${x}% ${y}%,rgba(150,8,16,.85) ${r*.6}%,rgba(150,8,16,.5) ${r}%,transparent ${r*1.25}%)`)}
 el.style.background=bg.join(',');el.style.transition='none';el.style.opacity='1'
 clearTimeout(el.tm);el.tm=setTimeout(()=>{el.style.transition='opacity 2.6s ease-in';el.style.opacity='0'},1400)
 notify('Splatt!')
}
// William 0.89: kör man på en annan spelare som går puttas hen iväg (i hög fart ramlar hen med kullerbyttor)
let bumpAt=new Map()
function bumpPlayers(){
 if(P.park||P.small||P.craft)return
 const sp=Math.hypot(P.vx,P.vz);if(sp<2)return
 const c=cos(P.a),s=sin(P.a)
 for(const w of globalThis.KVM?.walkersRemote||[]){const dx=w.x-P.x,dz=w.z-P.z,f=dx*c+dz*s,r=dz*c-dx*s
  if(Math.abs(f)>2.4||Math.abs(r)>1.2||performance.now()-(bumpAt.get(w.who)||0)<1500)continue
  bumpAt.set(w.who,performance.now())
  const side=r>=0?1:-1
  globalThis.KVM.x.send(w.who,'bump',JSON.stringify([+(P.vx-s*side*sp*.3).toFixed(2),+(P.vz+c*side*sp*.3).toFixed(2)]))
  const k=Math.max(.8,1-1.2/sp);P.vx*=k;P.vz*=k}
}
globalThis.KVbumped=(text,name)=>{
 let v;try{v=JSON.parse(text)}catch{return};if(!Array.isArray(v))return
 const vx=Math.max(-60,Math.min(60,+v[0]||0)),vz=Math.max(-60,Math.min(60,+v[1]||0)),sp=Math.hypot(vx,vz)
 if(!P.park||P.passenger||P.bail||P.craft||P.bus)return
 // William 0.94: man blir tillplattad mot marken och ligger kvar 2–3 sekunder, och tar högst 20 i skada
 if(P.rag)return
 if(sp>3)startRag({hit:true,vx:vx*.85,vz:vz*.85,vy:1.5+sp*.15,why:'påkörd'})   // William 0.145: ragdoll   // Kevin 1.11: ramlar omkull i stället för att plattas till (såg ut som att man blev jätteliten)
 else{P.kbx=vx*.8;P.kbz=vz*.8;P.hurt=performance.now();P.hurtSide=1}
 P.senast={av:name||'Någon',sort:'bil',t:performance.now()};damage(Math.min(75,5+sp*1.9),'påkörd')
 notify((name||'Någon')+' körde på dig!')
}
// William 0.92: gå på länsbussen när den står vid en hållplats (E vid framdörren), sitt på ett ledigt säte, E kliver av
const busAt=(b,f,r)=>[b.x+cos(b.a)*f-sin(b.a)*r,b.z+sin(b.a)*f+cos(b.a)*r]
function busNear(){
 if(!P.park||P.bus||P.jet||P.passenger||P.bail)return null
 for(const b of KVBUS.list()){if(b.v>.6)continue;const [x,z]=busAt(b,...KVBUS.DOOR);if(Math.hypot(P.x-x,P.z-z)<2.8)return b}
 return null
}
function boardBus(b){
 const free=KVBUS.SEATS.map((s,i)=>i).filter(i=>!KVBUS.busy(b.id,i))
 const taken=new Set((globalThis.KVM?.busRiders||[]).filter(q=>q[0]===b.id).map(q=>q[1]))
 const i=free.find(i=>!taken.has(i))??free[0]
 P.bus={id:b.id,seat:i};P.walkV=P.sideV=0;P.jumpY=0
 notify('Du sitter på bussen, linje 61  ·  E kliver av');message=2.5
}
function busTick(){
 const b=KVBUS.list().find(q=>q.id===P.bus.id)
 if(!b){offBus(null);return}
 const [f,r]=KVBUS.SEATS[P.bus.seat],[x,z]=busAt(b,f,r)
 P.x=x;P.z=z;P.a=b.a;P.vx=b.v*cos(b.a);P.vz=b.v*sin(b.a);P.level=deck(D,b.road,x,z);P.walkV=0;P.jumpY=0
}
function offBus(b){
 P.bus=null;P.vx=P.vz=0
 if(b){const [x,z]=busAt(b,KVBUS.DOOR[0],KVBUS.DOOR[1]+1.3);wb=walkBoxes();walkUp=0;const q=walkSurface(x,z,true);if(q)Object.assign(P,q);else{P.x=x;P.z=z}}
 else{wb=walkBoxes();walkUp=0;const q=walkSurface(P.x+1.6,P.z,true);if(q)Object.assign(P,q)}
 notify('Klev av bussen')
}
function nearbyRemote(){
 if(!P.park||P.passenger||P.loan?.ride||P.small||P.under||P.bail)return null
 let best=null,d0=3.6
 for(const r of globalThis.KVM?.rides||[]){if(r.small&&!r.berg||!r.who)continue
  // Kevin 0.161: Berglunds lastbil tar man vid hytten, på förarsidan om någon sitter i
  if(r.berg&&!r.empty&&(P.x-r.x)*sin(r.a)-(P.z-r.z)*cos(r.a)<=0)continue
  const d=r.berg?Math.hypot(P.x-r.x-cos(r.a)*1.7,P.z-r.z-sin(r.a)*1.7)-.4:Math.hypot(P.x-r.x,P.z-r.z);if(d<d0){best=r;d0=d}}
 if(best)best.side=best.empty?1:(P.x-best.x)*sin(best.a)-(P.z-best.z)*cos(best.a)   // > 0: förarsidan
 return best
}
function takeRemote(R){
 if(upptagen('r'+R.who))return
 leaveCar();egenIgen();claim('r'+R.who)
 const own=P.loan?P.loan.spec:P.spec
 globalThis.KVM?.x.send(R.who,R.empty?'grab':'kick',R.berg?'':R.ag||'')
 if(R.berg){P.loan={id:BERG,spec:own,park:{x:1e6,z:1e6,a:0,roadId:-1,level:0,under:false,far:0},stolen:true};P.spec=bergSpec()}   // Kevin 0.161
 else taSpelarbil(R,R.bl)
 P.park={x:R.x,z:R.z,a:R.a,roadId:P.roadId??-1,level:P.level||0,under:false,far:0}
 if(R.berg)KVBERG.satt(R.rel)
 save={x:R.x,z:R.z,a:R.a}
 notify(R.empty?'Du tog '+(R.name||'någons')+' bil':'Du slängde ut '+(R.name||'föraren')+' och tog bilen');message=2
 climbIn()
}
function sitBeside(R){
 P.passenger={who:R.who,name:R.name,ag:R.ag||''};P.walkV=0;P.jumpY=0
 globalThis.KVM?.x.send(R.who,'pass','')
 notify('Du sitter bredvid '+(R.name||'föraren')+'  ·  F kliver ur');message=2
}
// William 0.236: passageraren hör till bilen, inte till föraren. Kliver föraren ur, eller tar någon annan över ratten, sitter man kvar i samma bil.
function minSkjuts(){
 const p=P.passenger;if(!p)return null
 const l=(globalThis.KVM?.rides||[]).filter(r=>r.who&&!r.small||r.berg),R=l.find(r=>r.who===p.who&&(!p.ag||r.ag===p.ag))||p.ag&&l.find(r=>r.ag===p.ag)
 if(R){if(R.who!==p.who){p.who=R.who;p.name=R.name}p.lc=null;return R}
 const e=p.ag&&remoteLeft().concat(KVCARS).find(e=>e.traffic==null&&e.ag===p.ag&&Math.hypot(e.x-P.x,e.z-P.z)<30)   // föraren har lämnat bilen och har en annan nu
 if(e){p.lc=e.uid||'x';return {x:e.x,z:e.z,a:e.a,vx:0,vz:0,empty:true,level:e.level||0}}
 return null
}
function passengerTick(){   // följ med i bilen, på passagerarplatsen
 const p=P.passenger,R=minSkjuts()
 if(!R){if(P.boj||(p.borta=(p.borta||0)+1)>25)getOut();return}   // en kort lucka i nätet räknas inte
 p.borta=0
 if(!!R.empty!==!!p.tom){p.tom=!!R.empty;if(p.tom&&!P.boj){notify((p.name||'Föraren')+' klev ur · du sitter kvar  ·  F kliver ur');message=3}}
 P.x=R.x-sin(R.a)*.42;P.z=R.z+cos(R.a)*.42;P.a=R.a;P.walkV=0;P.jumpY=0;P.vx=R.vx;P.vz=R.vz
 P.level=R.level??Math.max(0,R.y-heightAt(D,R.x,R.z));if(P.level<.12)P.level=0
 P.under=false;P.strand=P.swim=P.djupt=false;P.roadId=nearRoad(R.x,R.z,P.level)
}
const nearRoad=(x,z,lv)=>{const r=nearest(x,z,grid.get(cell(x,z))?.r||[],null,lv);return r&&r.dist<r.s.w*.5+.15?r.s.id:-1}
function getOut(){   // man hamnar bredvid bilen, där den är nu
 const R=minSkjuts(),x=R?R.x:P.x,z=R?R.z:P.z,a=R?R.a:P.a,L=R?.L>3?1.4:1
 P.passenger=null;P.vx=P.vz=0
 wb=walkBoxes();walkUp=0
 const at=(f,r)=>[x+cos(a)*f*L-sin(a)*r*L,z+sin(a)*f*L+cos(a)*r*L]
 let q=null;for(const [f,r] of [[0,1.55],[0,-1.55],[-2.9,0],[2.9,0],[0,2.4],[0,-2.4]]){q=walkSurface(...at(f,r),true);if(q)break}
 if(q)Object.assign(P,q);else{const [u,v]=at(0,1.55);P.x=u;P.z=v}
 P.a=a;notify('Klev ur')
}
// någon annan tog bilen jag sitter i (kick), tog min tomma bil (grab) eller satte sig bredvid mig (pass)
globalThis.KVkicked=(k,name,ag)=>{
 // Kevin 0.183: ag = vems bil det gäller. Har jag redan klivit ur den står den bland de lämnade bilarna, och min egen ska inte försvinna
 if(ag&&ag!==bilAg()&&k!=='pass'){const i=KVCARS.findIndex(e=>e.traffic==null&&e.ag===ag);if(i>=0){KVCARS.splice(i,1);saveCars()}return}
 if(k==='pass'){if(!P.park)notify((name||'Någon')+' satte sig bredvid dig');return}
 // Kevin 1.24: bilen är alltid borta när någon har tagit den. Förut struntade spelet i det om man just klev i eller ur,
 // var i menyn eller åkte moped, och då hade båda bilen.
 if(P.garage)$('done').click()
 if(P.loan?.ride){if(P.loan.park?.gone)return;P.loan.park=borta();P.lost=true;P.last=P.flak=null;notify((name||'Någon')+' tog din bil');message=3;return}
 if(P.small||P.craft||P.park?.gone)return
 P.doorSeq=null;P.foot=null;P.doorOpen=0
 if(!P.park){
  if(Math.hypot(P.vx,P.vz)>.85&&!P.airTime)bail()
  else{wb=walkBoxes();walkUp=0;const q=walkSurface(P.x+1.4*sin(P.a),P.z-1.4*cos(P.a),true)||walkSurface(P.x,P.z,true)||{x:P.x,z:P.z};stepOut(q,far)}
 }
 if(P.loan||P.fram){   // Kevin 0.183: det var inte min egen bil, så den är inte snodd
  if(P.loan){P.spec=P.loan.spec;P.loan=null}
  egenIgen();P.last=P.flak=null;P.park=borta();hittaMin();if(P.park.gone)P.lost||='hemma'
  notify((name||'Någon')+(k==='kick'?' slängde ut dig och tog bilen':' tog bilen'));message=3;return}
 P.park=borta();P.lost=true;P.last=P.flak=null
 notify((name||'Någon')+(k==='kick'?' slängde ut dig och tog bilen':' tog '+(P.lost===true?'din bil':'bilen'))+(P.lost===true?' · ring Micke i telefonen, en ny kostar '+CAR_COST+' kr':' · ring Micke så kör han fram din egen'));message=4
}
function nearbyLeft(){
 if(!P.park||P.loan?.ride||P.small||P.under)return null
 let best=null,d0=3.6
 for(const e of KVCARS.concat(remoteLeft())){const d=Math.hypot(P.x-e.x,P.z-e.z)-(e.traffic===HUSBIL||e.traffic===BERG||KVTJANST.lastbil(e.traffic)||e.traffic==null&&e.m===5?1.3:0);if(d<d0&&Math.abs((e.level||0)-P.level)<1.1){best=e;d0=d}}
 return best
}
function enterLeft(e){
 if(!e||upptagen(e===husbilen?'uhusbil':e.park?'u'+e.uid:'u'+(e.who||globalThis.KVM?.x.me)+e.uid))return
 leaveCar();egenIgen()
 const own=P.loan?P.loan.spec:P.spec   // min egen bils egenskaper (för garaget)
 if(e.who){takenUids.add(e.who+e.uid);globalThis.KVM?.x.send(e.who,'take',e.uid);claim('u'+e.who+e.uid);notify('Du tog '+(e.name||'någons')+' bil')}   // William 0.83: någon annans bil
 else if(e===husbilen){claim('uhusbil');notify('Du hittade den hemliga husbilen!');message=4}
 else if(e.park){parkT=-1;claim('u'+e.uid);notify('Du tog en parkerad bil · '+e.spec[0]);message=3}   // William 0.149
 else{const i=KVCARS.indexOf(e);if(i>=0)KVCARS.splice(i,1);saveCars();claim('u'+globalThis.KVM?.x.me+e.uid)}
 if(e.traffic!=null){P.loan={id:e.traffic,spec:own,park:{x:1e6,z:1e6,a:0,roadId:-1,level:0,under:false,far:0},stolen:true};P.spec=e.spec}
 else taSpelarbil(e,e.b)
 P.park={x:e.x,z:e.z,a:e.a,roadId:e.roadId,level:e.level||0,under:!!e.under,far:e.far||0}
 if(e.traffic===BERG)KVBERG.satt(e.tb||0)   // Kevin 0.161
 save={x:e.x,z:e.z,a:e.a}
 climbIn()
}
// Kevin 0.152: bärgningsbilen (bil 5). Flaket fälls ner, fordonet bakom dras upp med vinschen och flaket fälls upp igen.
// P.last = det som står på flaket: [sort, nr, färg, skylt, tillval, skador]. Sort 0 = spelarbil (nr = modell), 1 = trafikbil
// (nr = utseende), 2 = gokart, moppe, golfbil eller traktor (nr i PL.rides). En lämnad bärgningsbil har sin last i e.b.
// P.flak = {mode, u: 0 uppe–1 nere, w: 0 på flaket–1 på marken bakom, mix: 0 där fordonet stod–1 rakt bakom, from: där det stod}.
// Allt skickas till de andra (bl i myState), så att alla ser samma sak.
const FLAKBAK=11.34   // meter bakom bilens mitt där fordonet står innan det dras upp
const laster=()=>[P.last,...KVCARS.map(e=>e.b),...(globalThis.KVM?.lasterRemote||[])].filter(b=>b&&b[0]>=0)
const lastNamn=b=>b[0]===3?'stridsplanet':b[0]===2?PL.rides[b[1]]?.name||['','Golfbil','Moppe','Traktor','Gokart'][PL.rides[b[1]]?.kind]||'fordonet':b[0]===1?(b[1]===HUSBIL?'husbilen':civilSpec(b[1])[0]):vehicles[b[1]]?.[0]||'Bilen'
const flakBil=()=>P.model!==5||P.loan||P.small||P.craft||P.passenger||P.bus||P.jet||P.bail||P.doorSeq||P.golf||P.shop||P.airTime||P.onTak||P.park?.tak?null:P.park?P.park.gone?null:P.park:P
const bakom=(q,d=FLAKBAK)=>({x:q.x-cos(q.a)*d,z:q.z-sin(q.a)*d,a:q.a})
function sparaLast(){try{P.last&&P.last[0]!==3?localStorage.setItem('kvd.flak',JSON.stringify(P.last)):localStorage.removeItem('kvd.flak')}catch{}}
// jag tar över en bärgningsbil: lasten är min nu
function tagLast(b){P.last=Array.isArray(b)&&b[0]>=0?b.length>10?[...b.slice(0,5),null,b[11]||'']:b.slice(0,7):null;   // Kevin 0.183: [6] = ägaren
 sparaLast()
 const v=P.last?.[0]===2&&PL.rides[P.last[1]];if(v)Object.assign(v,{ts:Math.round(globalThis.KVM?.now?.()??Date.now()),mine:true,remote:null,owner:null})}
// ställ ner lasten på marken
function laggNer(b,q){
 const s={x:q.x,z:q.z,a:q.a,roadId:q.roadId??-1,level:q.level||0,under:false,far:0}
 if(b[0]===3)return KVJET.stall(s.x,s.z,s.a)   // Kevin 0.198
 if(b[0]===2){const v=PL.rides[b[1]];if(v)Object.assign(v,{x:s.x,z:s.z,a:s.a,flak:false,ts:Math.round(globalThis.KVM?.now?.()??Date.now()),mine:true,remote:null,owner:null});return}
 KVCARS.push(b[0]===1?{...s,id:carSeq++,uid:newUid(),traffic:b[1],spec:civilSpec(b[1])}:{...s,id:carSeq++,uid:newUid(),ag:b.length>10?b[11]||'':b[6]||'',m:b[1],c:b[2],r:b[3],k:b[4],spec:vehicles[b[1]]||vehicles[0],dmg:b[5]?.front!=null?b[5]:undefined})
 while(KVCARS.length>CARS_MAX)KVCARS.shift();saveCars()
}
// fordonet som står närmast bakom bärgningsbilen (inte lastbilen och inte en annan bärgningsbil)
function flakMal(q){
 const s=bakom(q);let best=null,d0=4.8
 const prova=(x,z,o)=>{const d=Math.hypot(x-s.x,z-s.z);if(d<d0){d0=d;best=o}}
 for(const e of KVCARS.concat(remoteLeft()))if((e.traffic!=null?e.traffic!==POLISBIL&&e.traffic!==BERG&&!KVTJANST.lastbil(e.traffic):e.m!==8&&e.m!==5)&&!e.tak&&Math.abs((e.level||0)-(q.level||0))<1.1)prova(e.x,e.z,{typ:'bil',e,b:e.traffic!=null?[1,e.traffic,'#ed3925','','']:[0,e.m,e.c,e.r,e.k||'',e.dmg,e.ag||'']})
 PL.rides.forEach((v,i)=>{if(!v.remote&&!v.flak&&P.loan?.ride!==v)prova(v.x,v.z,{typ:'ride',v,b:[2,i,'#ed3925','','']})})
 for(const r of globalThis.KVM?.rides||[])if(r.who&&r.empty&&!r.small&&r.m!==8&&r.m!==5)prova(r.x,r.z,{typ:'kompis',e:r,b:[0,r.m,r.c||'#ed3925',r.r||'',r.k||'',null,r.ag||'']})
 {const j=KVJET.kan(),d=j?Math.hypot(j.x-s.x,j.z-s.z):9;if(d<7&&Math.abs(heightAt(D,j.x,j.z)-heightAt(D,q.x,q.z))<4&&d-2.2<d0){d0=d-2.2;best={typ:'jet',e:j,b:[3,0,'#ed3925','','']}}}   // Kevin 0.198
 if(traffic)for(const o of cars)if((!o.kind||o.kind==='car')&&o.speed<5&&!o.knuff&&!(o.hideUntil>performance.now()))prova(o.x,o.z,{typ:'trafik',e:o,b:[1,cars.indexOf(o),'#ed3925','','']})
 return best
}
function lastaPa(m){
 const e=m.e||m.v,from={x:e.x,z:e.z,a:e.a}
 if(m.typ==='bil'){
  if(upptagen(e===husbilen?'uhusbil':e.park?'u'+e.uid:'u'+(e.who||globalThis.KVM?.x.me)+e.uid))return
  if(e.park){parkT=-1;claim('u'+e.uid)}   // Williams parkerade bilar
  else if(e.who){takenUids.add(e.who+e.uid);globalThis.KVM?.x.send(e.who,'take',e.uid);claim('u'+e.who+e.uid)}
  else if(e===husbilen)claim('uhusbil')
  else{KVCARS.splice(KVCARS.indexOf(e),1);saveCars();claim('u'+globalThis.KVM?.x.me+e.uid)}
 }else if(m.typ==='kompis'){if(upptagen('r'+e.who))return;claim('r'+e.who);globalThis.KVM?.x.send(e.who,'grab',e.ag||'')}
 else if(m.typ==='trafik'){const id=m.b[1];if(upptagen('t'+id))return;stolenSlot(e);claim('t'+id);globalThis.KVM?.x.send('*','steal',String(id));e.hideUntil=performance.now()+4000}
 // vänd rätt väg: fordonet dras upp med nosen eller bakdelen först, det som är närmast
 tagLast(m.b);P.flak={mode:'upp',u:P.flak?.u||0,w:1,mix:0,from}
 notify('Lastar upp '+lastNamn(m.b));message=2
}
function flakLabel(){
 // man kör något annat och står bakom en bärgningsbil: kör upp på flaket
 const u=uppPa();if(u)return 'Kör upp på flaket'
 const q=flakBil();if(!q)return ''
 if(P.park){const dx=P.x-q.x,dz=P.z-q.z,f=dx*cos(q.a)+dz*sin(q.a),r=dz*cos(q.a)-dx*sin(q.a);if(f>-1.5||f<-15||Math.abs(r)>3.8)return ''}
 else if(Math.hypot(P.vx,P.vz)>1.1)return ''
 if(P.flak&&(P.flak.mode!=='ner'||P.flak.u<1))return ''
 if(P.last)return 'Lasta av '+lastNamn(P.last)
 const m=flakMal(q);if(m)return 'Lasta upp '+lastNamn(m.b)
 return P.flak?'Fäll upp flaket':'Fäll ner flaket'
}
function flakUse(label){
 if(label==='Kör upp på flaket'){korUpp(uppPa());return true}
 if(label==='Fäll ner flaket'){P.flak={mode:'ner',u:0,w:0,mix:1};return true}
 if(label==='Fäll upp flaket'){if(P.flak)P.flak.mode='stang';return true}
 if(label.startsWith('Lasta av ')){
  const q=flakBil();if(!q||!P.last)return true
  const jet=P.last[0]===3   // Kevin 0.198: vingarna tar mer plats
  if((jet?[8,12,16.5]:[9.3,11.3,13.2]).some(d=>{const s=bakom(q,d);return solidAt(s.x,s.z,jet?2.6:.9)})||rideBoxes().some(b=>{const s=bakom(q);return Math.hypot(b.x-s.x,b.z-s.z)<3.6})||PL.rides.some(v=>{const s=bakom(q);return !v.flak&&!v.remote&&Math.hypot(v.x-s.x,v.z-s.z)<2.6})){notify('Det är inte fritt bakom flaket');message=2;return true}
  P.flak={mode:'av',u:P.flak?.u||0,w:0,mix:1};return true}
 if(label.startsWith('Lasta upp ')){const q=flakBil(),m=q&&!P.last&&flakMal(q);if(m)lastaPa(m);return true}
 return false
}
// bärgningsbilen man kan köra upp på med det man kör just nu
function uppPa(){
 if(P.park||P.craft||P.passenger||P.bus||P.jet||P.doorSeq||P.airTime||Math.hypot(P.vx,P.vz)>4||!P.loan&&(P.model===8||P.model===5)||(P.loan?.id===POLISBIL||KVTJANST.lastbil(P.loan?.id))&&!P.loan.ride)return null
 const nara=q=>{const s=bakom(q);return Math.hypot(P.x-s.x,P.z-s.z)<4.8&&Math.abs((q.level||0)-(P.level||0))<1.1}
 if(P.loan?.ride&&P.model===5&&!P.last&&!P.loan.park?.gone&&nara(P.loan.park))return P.loan.park
 return KVCARS.find(e=>e.traffic==null&&e.m===5&&!e.b&&nara(e))||null
}
function korUpp(e){
 if(!e)return
 const h={x:P.x,z:P.z,a:P.a,roadId:P.roadId??-1,level:P.level||0,under:!!P.under,far:0},v=P.loan?.ride
 if(v){const L=P.loan;Object.assign(v,{x:h.x,z:h.z,a:h.a});P.small=0;P.spec=L.spec;P.loan=null;P.park=L.park;P.vx=P.vz=0
  if(e===L.park)returnToCar();else enterLeft(e)
 }else{P.park=h;P.vx=P.vz=0;enterLeft(e)}
 if(P.model!==5||P.loan)return
 const m=flakMal(P.park||P);if(m&&!P.last)lastaPa(m)
}
let flakStart=false,flakNot=0
function flakTick(dt){
 if(!flakStart){flakStart=true;if(P.model===5&&!P.last)try{const b=JSON.parse(localStorage.getItem('kvd.flak')||'null');if(Array.isArray(b)&&(b[0]===2?PL.rides[b[1]]:b[0]===1?b[1]>=0:vehicles[b[1]]&&/^#[0-9a-f]{6}$/i.test(b[2])))tagLast(b)}catch{}}
 // bytte man bil i garaget ställs lasten ner där man är
 if(P.last&&P.model!==5){const b=P.last,q=P.loan?P.loan.park:P.park||P;tagLast(null);P.flak=null;laggNer(b,bakom(q&&!q.gone&&Math.abs(q.x)<1e5?q:P,7.5))}
 if(P.last?.[0]===3&&KVJET.J.vem)tagLast(null)   // Kevin 0.198: någon hann sätta sig i det
 const pa=new Set(laster().filter(b=>b[0]===2).map(b=>b[1]));PL.rides.forEach((v,i)=>{v.flak=pa.has(i)})
 {const q=P.loan?P.loan.park:P.park||P,v=P.last?.[0]===2&&PL.rides[P.last[1]];if(v&&q&&Math.abs(q.x)<1e5){v.x=q.x;v.z=q.z;v.a=q.a}}
 const F=P.flak;if(!F)return
 const mot=(k,m,t)=>{const s=dt/t;F[k]+=clamp(m-F[k],-s,s);return Math.abs(F[k]-m)<1e-6}
 if(F.mode==='ner')mot('u',1,1.9)
 else if(F.mode==='stang'){if(mot('u',0,1.9))P.flak=null}
 else if(F.mode==='upp'){const m=mot('mix',1,1);if(mot('u',1,1.9)&&m&&mot('w',0,2.8))F.mode='stang'}
 else if(F.mode==='av'&&mot('u',1,1.9)&&mot('w',1,2.4)){
  const q=P.loan?P.loan.park:P.park||P,b=P.last;F.mode='stang'
  if(b){tagLast(null);laggNer(b,{...bakom(q),roadId:q.roadId,level:q.level});notify('Lastade av '+lastNamn(b));message=2}}
}
// Kevin 0.195: fordonet jag sitter i åker in i pressen på skroten. Jag kliver ut bredvid och har min egen bil igen, där den står
function tillSkroten(){
 const s=P.loan?.id===BERG?2.4:1.6,L=P.loan;P.vx=P.vz=0;wb=walkBoxes();walkUp=0
 const q=walkSurface(P.x+s*sin(P.a),P.z-s*cos(P.a),true)||walkSurface(P.x-s*sin(P.a),P.z+s*cos(P.a),true)||walkSurface(P.x,P.z,true)||{x:P.x,z:P.z}
 stepOut(q,far);P.small=0;P.flak=null
 if(L){P.spec=L.spec;P.loan=null}
 if(L?.ride&&L.park){P.park=L.park;return}
 egenIgen();tagLast(null);P.park=borta();hittaMin();if(P.park.gone)P.lost||='hemma'
}
function flakStill(dt){
 P.vx=P.vz=0;P.gas=P.stop=P.slip=false;P.day+=dt
 if((keys.KeyW||keys.ArrowUp||keys.KeyS||keys.ArrowDown)&&performance.now()>flakNot){flakNot=performance.now()+2500;notify(P.flak.mode==='ner'?'Fäll upp flaket först (E)':'Vänta tills flaket är uppe');message=1.5}
 if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}}
}
function marinaDistance(x,z){return Math.hypot(P.x-x,P.z-z)}
const harbor=[
 ...D.marina.docks.map(([x,z,X,Z])=>[(x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x),Math.hypot(X-x,Z-z)/2,.97]),
 ...[-1,1].flatMap(k=>[0,1,2].map(n=>[-133+k*4.6,-1233+n*4.9,0,.1,.1]))   // William 0.220: bredare ränna
].map(([x,z,a,w,d])=>({x,z,c:cos(a),s:sin(a),w,d}))
// Gilliniels 0.50: Barkassan gäller en spelsession och påverkar inte driftpoängen.
const junPrice=75,junOrder='Köp Kvicksundsraketen · '+junPrice+' kr'
// Gilliniels 0.52: Varje köp har en egen minut kvar, även efter nästa beställning.
let junCash=500
// Kevin 0.61: pengarna sparas i webbläsaren (kvd.pengar), så att man inte får tillbaka det man spenderat när man laddar om.
// 500 kr gäller bara första gången. Hotbaren sparas på samma sätt (kvd.hotbar), se saveWallet.
try{const v=+localStorage.getItem('kvd.pengar');if(localStorage.getItem('kvd.pengar')!==null&&Number.isFinite(v)&&v>=0)junCash=Math.floor(v)}catch{}
// Kevin 0.55: plånboken syns alltid (#cash) och man får 10 kr varannan minut man spelar
let cashT=0,cashFlash=0
const junDrinks=[],junDialog=$('junDeath')
P.junTime=P.junSway=P.junDown=0
// William 1.04: fyllan. Varje öl eller Kvicksundsraket stackar (DRUNK.n): sneare, fullare, och starkare. Man klarar
// mellan 4 och 10 (slumpas när man börjar dricka) innan man stupar. Då blir det blackout: man somnar in och vaknar på
// en slumpad gata, och har sedan bakis en stund (ljusare och lite snurrigt). Solglasögon från Azitas tar bort bakisen.
const DRUNK={n:0,t:0,limit:0,hic:3,hang:0},BOOZE_T=150
function drink(kind){
 if(!DRUNK.n)DRUNK.limit=4+Math.floor(Math.random()*7)
 DRUNK.n++;DRUNK.t=BOOZE_T;DRUNK.hang=0
 VIT.st=stMax();VIT.tired=false;VIT.hp=Math.min(hpMax(),VIT.hp+15)
 globalThis.KVmixed?.('drunk')
 if(DRUNK.n>=DRUNK.limit)return junFall()
 notify((kind==='ol'?'En kall öl':'Kvicksundsraketen')+' · skål! · du känner dig återhämtad');message=2.6
}
// plusen man får av att vara full (och senare av candy trip): procent styrka, fart och liv
function buffs(){const n=Math.min(6,DRUNK.n),c=globalThis.KVcandy?.()||0;return {str:n*10+c*40,spd:n*5+c*40+KLUBB.fart(),hp:n*10+c*50}}
function drunkTick(dt){
 if(DRUNK.t>0){DRUNK.t-=dt;if(DRUNK.t<=0){DRUNK.t=0;DRUNK.n=0;notify('Fyllan har gått över')}}
 const n=DRUNK.n,k=Math.min(1,n/6)
 P.junTime=DRUNK.t;P.junSway=n?Math.min(1,.18+.16*n)*Math.min(1,DRUNK.t/8):0
 const t=performance.now()/1000
 // full bakom ratten: bilen drar åt sidorna
 if(n&&!P.park&&!P.craft&&!P.splash){const sp=Math.hypot(P.vx||0,P.vz||0);P.a+=Math.sin(t*.83)*Math.sin(t*.31+1)*.16*k*dt*Math.min(1,sp/8)}
 // hicka och gröna bubblor från två öl
 if(n>=2){DRUNK.hic-=dt;if(DRUNK.hic<=0){DRUNK.hic=3+Math.random()*(9-n);notify('*hick*');message=1;globalThis.KVbubbles?.(4+n*2);P.hicAt=performance.now()}}
 if(DRUNK.hang>0){DRUNK.hang=Math.max(0,DRUNK.hang-dt);if(!DRUNK.hang)notify('Bakisen har gått över')}
 P.hangK=DRUNK.hang>0?Math.min(1,DRUNK.hang/10):0
}
function randomStreet(){
 for(let k=0;k<80;k++){const s=segments[Math.floor(Math.random()*segments.length)];if(!s||s.bridge||s.dirt)continue
  const t=.2+Math.random()*.6,x=s.x+s.u*t,z=s.z+s.v*t;if(KM.edge(x,z))continue;return [x,z,Math.atan2(s.v,s.u)]}
 return icaSpawn().slice(1)
}
function junFall(){
 junDrinks.length=0;DRUNK.n=0;DRUNK.t=0
 P.junTime=P.junSway=P.vx=P.vz=P.walkV=P.step=0
 P.a=PL.junFallAngle(P);P.junDown=3.4;P.eye=false;P.chase=3
 P.emote={id:10,t0:performance.now()}
 keys={};message=0;$('note').textContent=''
 emoteMenu(false);globalThis.KVP?.close();unlockMouse();cursorState()
 $('blackout').classList.add('on');notify('Du stupar …');message=3;GRUPP.handelse('full')
}
function junRespawn(){
 if(!P.junDown||P.junDown>4)return
 P.junDown=0;P.emote=null;cursorState()
 // vaknar på en slumpad gata bredvid bilen, liggande, och reser sig
 warp(...randomStreet())
 const s=Math.sin(P.a),c=Math.cos(P.a)
 P.park={x:P.x,z:P.z,a:P.a,roadId:P.roadId,level:P.level,under:false,far}
 P.x+=-s*2.4;P.z+=c*2.4;P.eye=false;P.step=0;P.vx=P.vz=P.walkV=0;P.camA=0
 P.knock=2.8;P.emote={id:10,t0:performance.now()}
 setTimeout(()=>$('blackout').classList.remove('on'),300)
 setTimeout(()=>{notify('"Vad fuck hände precis?"');message=3.2},2600)
 if(glassOn==='sun'){DRUNK.hang=0;setTimeout(()=>notify('Solglasögonen räddade dig från bakisen'),6000)}
 else{DRUNK.hang=150;setTimeout(()=>notify('Du är bakis · solen sticker i ögonen'),6000)}
}
junDialog.oncancel=e=>e.preventDefault()
$('junRespawn').onclick=junRespawn
addEventListener('keydown',e=>{
 if(!P.junDown)return
 e.preventDefault();e.stopImmediatePropagation()
 if(!e.repeat&&(e.code==='Enter'||e.code==='Space'))junRespawn()
},true)
// ===== SAKER OCH HOTBAREN (Isak 0.56) =====
// REGEL: allt man kan ha med sig (mat, dricka, Kvicksundsraketen, framöver t.ex. cigaretter) skrivs in HÄR i SAKER,
// med en rad per sak. Ge saken till spelaren med giveItem('id'). Då hamnar den i hotbaren nere i mitten, och man
// använder den med sifferknapparna 1–6 eller ett klick. Saken förbrukas (försvinner) när man använder den.
//  n: namn  ·  k: kort namn i rutan (valfritt)  ·  i: ikon  ·  v: vad man gör (Drick, Ät, Rök …)  ·  use: vad som händer (valfritt)
//  Utan use: drycker ger sockerkick (springa fortare i 30 s), annat säger bara "Mums!".
// Exempel på en ny sak:  cigg:{n:'Cigarett',i:'🚬',v:'Rök',use:()=>notify('Hostar …')},
const SAKER={
 cola:{n:'Coca-Cola',k:'Cola',i:'🥤',v:'Drick'},
 energi:{n:'Energidryck',k:'Energi',i:'⚡',v:'Drick',use:()=>{P.energi=45;notify('Energikick! Du går och springer 50 % fortare i 45 sekunder');message=2.6}},   // Isak 1.31: från kylen på ICA
 pizza:{n:'Fryspizza',i:'🍕',v:'Ät'},
 kex:{n:'Kexchoklad',k:'Kex',i:'🍫',v:'Ät'},   // Oskar 0.193: från hyllan med snacks på ICA
 bulle:{n:'Kanelbulle',k:'Bulle',i:'🥐',v:'Ät'},
 godis:{n:'Lösgodis',i:'🍬',v:'Ät'},
 prulle:{n:'P-rulle',i:'🎞️',v:'Titta på',behall:true,use:()=>{notify('Hampus filmer · lämna dem till honom vid Stensjöpärlan');message=2.6}},   // Oskar 0.192
 sixnyckel:{n:'Rostig nyckel',k:'Nyckel',i:'🗝️',v:'Titta på',behall:true,use:()=>notify('En rostig nyckel. På brickan står det: E')},   // Filip 0.200
 fyrbok:{n:'Fyrjournalen',k:'Journal',i:'📖',v:'Läs',behall:true,use:()=>FYR.bok()},stormlykta:{n:'Stormlykta',k:'Lykta',i:'🏮',v:'Tänd',behall:true,use:()=>FYR.tand()},   // Filip 0.202
 sixbok:{n:'Sixtens anteckningsbok',k:'Bok',i:'📓',v:'Läs',behall:true,use:()=>SIXTEN.bok()},   // Filip 0.197
 nummer:{n:'Telefonnummer',k:'Nummer',i:'📝',v:'Läs',behall:true,use:()=>{notify('Ett telefonnummer · ge det till Hampus vid Stensjöpärlan');message=2.6}},
 raket:{n:'Kvicksundsraketen',k:'Raket',i:'🍹',v:'Drick',use:drinkRaket},
 glv:{n:'Vaniljglass',k:'Vanilj',i:'🍦',v:'Ät',use:()=>glass()},glj:{n:'Jordgubbsglass',k:'Jordgubb',i:'🍦',v:'Ät',use:()=>glass()},glc:{n:'Chokladglass',k:'Choklad',i:'🍦',v:'Ät',use:()=>glass()},glp:{n:'Päronglass',k:'Päron',i:'🍦',v:'Ät',use:()=>glass()},   // William 0.255: Odd Jenny's
 ol:{n:'Öl',i:'🍺',v:'Drick',use:()=>drink('ol')},   // William 1.04: Tikibaren
 weed:{n:'Weed',i:'🌿',v:'Rök',use:()=>smokeWeed()},   // Isak 0.67: köps i skjulet i skogen
 // Isak 1.09: säljs bara på IBIS Clubhouse under skjulet, effekterna är slumpade (klubb.js)
 sorja:{n:'Grön sörja',k:'Sörja',i:'🧉',v:'Drick',use:()=>KLUBB.drick('sorja')},
 myst:{n:'Mystisk drink',k:'Mystisk',i:'🧪',v:'Drick',use:()=>KLUBB.drick('myst')},
 nattsvart:{n:'Nattsvart shot',k:'Nattsvart',i:'🖤',v:'Drick',use:()=>KLUBB.drick('nattsvart')},
 ...RPG.PAKOPPLAD&&{rpg:{n:'RPG',i:'🚀',v:'Ta fram',behall:true,use:()=>RPG.vaxla()}},   // Oskar 0.230: i Grillens förråd. Slås på och av överst i rpg.js
 svamp:{n:'Svamp',i:'🍄',v:'Ät',use:()=>eatShroom()},   // William 1.05: samma snubbe
 ...VAPENSAKER,   // William 0.240: vapnen från Markus garage (vapen.js)
 ...FISKSAKER,   // William 0.160: fiskar, spön och beten (fiske.js). behall = saken försvinner inte när man använder den
}
// William 1.04: raketen och ölen har samma effekt (drink ovan). Gilliniels gamla regel (tre inom 60 s) är borta.
function glass(){VIT.hp=Math.min(hpMax(),VIT.hp+12);notify('Mums! · +12 hälsa');message=2.4}
function drinkRaket(){drink('raket')}
globalThis.KVdrink=drink
globalThis.KVuse=id=>SAKER[id]?.use?.()   // för tester i konsolen
const HOT=6,STACK=9,VASKA=18,hotbar=Array(HOT+VASKA).fill(null)   // varje ruta: {id,n} eller null. De sex första är hotbaren, resten inventoryt (William 0.160)
// får sakerna i listan plats? (samma sak staplas upp till STACK i en ruta)
function hotFits(ids){
 const b=hotbar.map(s=>s&&{...s})
 for(const id of ids){
  const s=b.find(s=>s&&s.id===id&&s.n<STACK)
  if(s){s.n++;continue}
  const i=b.indexOf(null);if(i<0)return false
  b[i]={id,n:1}
 }
 return true
}
const tangent=i=>i<HOT?'tryck '+(i+1):'öppna inventoryt (I)'
function giveItem(id){
 if(!SAKER[id]||VAPENLAS&&SAKER[id].vapen||!hotFits([id]))return -1   // William 0.269: vapnen är låsta
 let i=SAKER[id].vapen?-1:hotbar.findIndex(s=>s&&s.id===id&&s.n<STACK)
 if(i>=0)hotbar[i].n++;else{i=hotbar.indexOf(null);hotbar[i]={id,n:1}}
 drawHotbar();return i
}
function useSlot(i){
 if(!home&&$('overlay').hidden&&!P.junDown&&POLIS.siffra(i))return   // Andersson 1.41: polisbältet
 const s=hotbar[i]
 if(!s||home||P.junDown||!$('overlay').hidden)return
 const t=SAKER[s.id]
 if(/^spo/.test(s.id))VAPEN.undan()   // William 0.240
 if(/^spo/.test(s.id))RPG.undan()   // Oskar 0.230
 if(t.behall)return t.use(i)
 FOLK.ata(s.id)   // William 0.255: syns i handen
 if(--s.n<=0)hotbar[i]=null
 drawHotbar()
 if(t.use)return t.use()
 if(t.v==='Drick'){P.kick=30;notify('Ahh! '+t.n+' · sockerkick, du springer fortare en stund')}else notify('Mums! '+t.n)
 message=2.4
}
const hotEl=$('hotbar')
for(let i=0;i<=HOT;i++){const b=document.createElement('button');b.onclick=e=>{e.stopPropagation();useSlot(i)};hotEl.append(b)}
function drawHotbar(){
 const bal=POLIS.balte,sju=hotEl.children[HOT];sju.hidden=!POLIS.pa;sju.className='full';sju.innerHTML='<kbd>7</kbd><i>'+(bal?'🎒':'👮')+'</i><span>'+(bal?'Mina saker':'Polisbälte')+'</span>'
 if(bal){hotEl.hidden=false;bal.forEach((v,i)=>{const b=hotEl.children[i];b.className='full'+(v.vald?' vald':'')+(v.bla?' bla':'');b.title=v.n;b.innerHTML='<kbd>'+(i+1)+'</kbd><i>'+v.i+'</i><span>'+v.n+'</span>'});return}
 hotEl.hidden=!POLIS.pa&&!hotbar.some(Boolean)   // Isak 0.57: hotbaren syns bara när man har något i den
 FISKE.ritaVaska()
 hotbar.slice(0,HOT).forEach((s,i)=>{
  const b=hotEl.children[i],t=s&&SAKER[s.id]
  b.className=t?'full'+(FISKE.vald(s.id)||RPG.vald(s.id)||VAPEN.vald(s.id)?' vald':''):''
  b.title=t?t.v+' '+t.n.toLowerCase()+' ('+(i+1)+')':''
  b.innerHTML='<kbd>'+(i+1)+'</kbd>'+(t?'<i>'+t.i+'</i><span>'+(t.k||t.n)+'</span>'+(s.n>1?'<b>'+s.n+'</b>':'')+(globalThis.KVobetalt?.(s.id)?'<em>obetald</em>':''):'')
 })
}
// Kevin 0.61: hotbaren sparas också, så att köpta saker finns kvar efter en omladdning
try{const v=JSON.parse(localStorage.getItem('kvd.hotbar')||'null');if(Array.isArray(v))v.slice(0,HOT+VASKA).forEach((s,i)=>{if(s&&SAKER[s.id]&&s.n>0&&!(VAPENLAS&&SAKER[s.id].vapen))hotbar[i]={id:s.id,n:Math.min(STACK,Math.floor(s.n))}})}catch{}
let savedWallet=''
// William 0.269: det man har tagit på ICA men inte betalat sparas inte, så att man inte kan ladda om sidan och få det gratis
function utanObetalt(){const l=globalThis.KVobetalt?.()||[];if(!l.length)return hotbar;const b=hotbar.map(s=>s&&{...s});for(const id of l){const i=b.findIndex(s=>s?.id===id);if(i>=0&&--b[i].n<=0)b[i]=null}return b}
function saveWallet(){const spar=JSON.stringify(utanObetalt()),v=junCash+'|'+spar;if(v===savedWallet)return;savedWallet=v
 try{localStorage.setItem('kvd.pengar',String(junCash));localStorage.setItem('kvd.hotbar',spar)}catch{}}
addEventListener('pagehide',saveWallet)
drawHotbar()
// Isak 0.54: ICA Nära Bron. Man tar varor i butiken (korgen), betalar hos ICA-Jocke i kassan och då hamnar de i
// hotbaren. Pengarna är samma plånbok som på Papa Jun (junCash). Var man står i butiken: PL.ica(P) i platser.js.
// Isak 0.58: paket kommer bara när man har beställt något i telefonens shop (MERCH längre ner). Ollkens Åkeri levererar
// efter 1–2 minuter, telefonen plingar, och man hämtar paketet vid paketdisken. Då tar man på sig plagget direkt.
// ICAV: pris och hur varan heter i knappen. Namn och ikon finns i SAKER.
const ICAV={cola:[15,'en Coca-Cola'],energi:[15,'en energidryck'],pizza:[45,'en fryspizza'],bulle:[12,'en kanelbulle'],godis:[25,'lösgodis'],kex:[12,'en kexchoklad']}
// t: egen speltid i sekunder (P.day följer värdens klocka online och kan hoppa). orders: beställt men inte framme,
// parcels: framme på ICA och väntar på att hämtas. Varje paket: {id (i MERCH), color (i fabrics), due, code}
const ica={korg:[],orders:[],parcels:[],t:0,last:0,was:false}
P.kick=P.energi=0
// Kevin 1.40: allt man har handlat för i kassan räknas ihop. Vid 1000 kr låses ICA-lacken upp (achievementet Stammis)
const ICAMAL=1000;let icaKopt=0;try{icaKopt=Math.max(0,parseInt(localStorage.getItem('kvd.ica'))||0)}catch{}
globalThis.KVica=()=>icaKopt
// William 0.269: varorna hamnar direkt i inventoryt, så många som får plats, men är obetalda (ica.korg) tills man betalar hos ICA-Jocke.
// Går man ut ändå ropar han. Kommer man inte tillbaka (TJUV) ringer han polisen.
const TJUV={sek:12,m:24}   // sekunder man har på sig, och meter från dörren
globalThis.KVobetalt=id=>id?ica.korg.filter(k=>k===id).length:ica.korg
function icaTillbaka(){for(const id of ica.korg){const i=hotbar.findIndex(s=>s?.id===id);if(i>=0&&--hotbar[i].n<=0)hotbar[i]=null}ica.korg=[];ica.rop=0;ica.varnad=false;drawHotbar()}
function icaRop(text,skicka){const q=PL.icaPunkt(3.2,-(PL.icaDjup||16)-.6);if(q){const o=ica.mun||={g:new T.Object3D(),prat:0};o.g.visible=true;o.g.position.set(q[0],heightAt(D,...q)+2.5,q[1]);o.g.updateMatrixWorld();globalThis.KVspeak?.(o,text,5200)}if(skicka)globalThis.KVM?.x?.send('*','icarop',text)}
const korgSum=()=>ica.korg.reduce((s,k)=>s+ICAV[k][0],0)
function icaLabel(){
 const q=PL.ica(P);if(!q)return ''
 const z=q.zone
 if(ICAV[z])return 'Ta '+ICAV[z][1]+' · '+ICAV[z][0]+' kr'
 if(z==='kassa'&&ica.korg.length&&junCash>=korgSum())return 'Betala '+korgSum()+' kr'
 if(z==='kassa'&&ica.korg.length&&junCash<korgSum())return 'Lämna tillbaka varorna'
 if(z==='paket'&&ica.parcels.length)return ica.parcels.length>1?'Hämta paketen ('+ica.parcels.length+')':'Hämta paketet'
 return ''
}
function icaUse(label){
 if(label.startsWith('Ta ')&&label.endsWith(' kr')){const z=PL.ica(P)?.zone;if(!ICAV[z])return false;if(giveItem(z)<0){notify('Du har ingen plats för mer');return true}ica.korg.push(z);drawHotbar();notify(SAKER[z].n+' · obetald · betala hos ICA-Jocke i kassan');return true}
 if(label==='Lämna tillbaka varorna'){icaTillbaka();notify('ICA-Jocke: Ingen fara, jag ställer tillbaka dem.');return true}
 if(label.startsWith('Betala ')){const sum=korgSum();junCash-=sum;ica.korg=[];ica.rop=0;ica.varnad=false;drawHotbar()
  icaKopt+=sum;try{localStorage.setItem('kvd.ica',icaKopt)}catch{}
  notify('ICA-Jocke: Tack för handeln! −'+sum+' kr'+(achHas('ica')||icaKopt>=ICAMAL?'':' · '+icaKopt+' av '+ICAMAL+' kr till ICA-lacken'));message=2.6;if(icaKopt>=ICAMAL)globalThis.KVach('ica');return true}
 if(label.startsWith('Hämta paket')){
  const got=ica.parcels.splice(0)
  for(const p of got)wearMerch(p.id,p.color)
  notify('ICA-Jocke: Varsågod! Från Ollkens Åkeri: '+got.map(p=>MERCH.find(m=>m.id===p.id)?.n||'ett paket').join(', ')+' · du tog på dig det direkt');message=3.5;return true}
 return false
}
function icaTick(){
 const inne=!!PL.ica(P)
 if(inne&&!ica.was)notify('ICA-Jocke: Hej och välkommen till ICA Nära Bron!')
 if(ica.korg.length&&!inne){
  const [ix,iz]=PL.icaPunkt(3.2,-8)||[P.x,P.z],d=Math.hypot(P.x-ix,P.z-iz),t=performance.now()
  if(home||deadUntil||!ica.rop&&!ica.was&&d>90)icaTillbaka()   // startsidan, död eller flyttad härifrån: varorna står kvar i butiken
  else if(!ica.rop){
   if(ica.varnad)ica.rop=1;else{ica.rop=t;ica.varnad=true;const s='Hallå, du måste betala för det där! Kom tillbaka genast, annars ringer jag polisen!';notify('ICA-Jocke: "'+s+'"');message=4.5;icaRop(s,true)}}
  if(ica.rop&&(t-ica.rop>TJUV.sek*1000||d>TJUV.m+8)){ica.korg=[];ica.rop=0;ica.varnad=false;drawHotbar();icaRop('Nu ringer jag polisen!',true);notify('ICA-Jocke har ringt polisen');message=3;SNUT.brott('snatt',P.x,P.z)}
 }
 if(inne&&ica.rop){ica.rop=0;notify('ICA-Jocke: Tack. Betala i kassan, så är vi vänner igen.');message=3}
 ica.was=inne
 const now=performance.now()/1000;ica.t+=Math.min(.5,ica.last?now-ica.last:0);ica.last=now
 // ett beställt paket är framme: notis på telefonen från Ollkens Åkeri
 for(const o of ica.orders.filter(o=>ica.t>=o.due)){
  ica.orders.splice(ica.orders.indexOf(o),1);ica.parcels.push(o)
  globalThis.KVP?.note?.('OLLKENS ÅKERI · nu','Ditt paket har kommit! '+MERCH.find(m=>m.id===o.id).n+'. Hämta det vid paketdisken på ICA Nära Bron. Kod '+o.code)
  notify('Paket från Ollkens Åkeri · hämta på ICA Nära Bron')
 }
}
function icaInfo(){
 if(P.energi>0&&P.park)return 'Energikick · '+Math.ceil(P.energi)+' s'
 if(P.kick>0&&P.park)return 'Sockerkick · '+Math.ceil(P.kick)+' s'
 const q=PL.ica(P);if(!q)return ''
 const names=ica.korg.length?ica.korg.length+(ica.korg.length>1?' obetalda varor · ':' obetald vara · ')+korgSum()+' kr':''
 if(q.zone==='kassa'&&ica.korg.length&&junCash<korgSum())return 'Kassa · '+junCash+' kr · För lite pengar'
 if(q.zone==='paket'&&!ica.parcels.length)return ica.orders.length?'Ollkens Åkeri · Ditt paket är på väg':'Ollkens Åkeri · Inga paket · beställ i telefonens shop'
 return 'ICA Nära Bron · '+junCash+' kr'+(names?' · '+names:'')
}
// ===== Isak 0.68: skjulet i skogen vid Väg 940 ("Tumbo-easteregg" i patchnoterna, lowkey som casinot) =====
// platser.js bygger skjulet och säljaren (PL.skjul säger var man står). Weed kostar 50 kr och hamnar i hotbaren.
// Röker man blir man hög i 30 s (P.highK tonar in och ut). Spelet går i vanlig fart (Isak 0.70: ingen slowmotion, det ska
// bara kännas så): färgerna glöder, allt ljud får massor av reverb (skjulVerb) och kameran gungar och zoomar långsamt in
// och ut (world.js). Vid bordet kan man sätta sig, dricka och käka snacks.
// Högtalaren spelar dov hiphop (skjulMusic) som bara hörs nära skjulet, dovare utanför väggarna.
const WEED=50,DRINKS=['en Pucko','en Monster','en Loka','en burk Cola']
const skj={was:false,sit:-1,snack:false,drink:0,filter:'',bus:null,next:0,step:0,verb:null}
P.high=P.highK=0
// William 1.05: weed stackar (ju fler, desto mer fejdad) och man blir glad
let weedN=0
function smokeWeed(){weedN=P.high>0?weedN+1:1;P.high=Math.min(150,(P.high>0?P.high:0)+45)
 notify(['Yeah! 🌿','Yippie!','Nice … allt är så nice','Haha, yeah yeah'][Math.floor(Math.random()*4)]+(weedN>1?' · hög ×'+weedN:''));message=2.8;globalThis.KVmixed?.('high')}
// William 1.05: svamp: saker expanderar, går in och ut och blir knasiga. Varje svamp kan ge en dålig tripp.
const SHROOM={t:0,n:0},BAD={t:0,next:0,face:0}
function eatShroom(){SHROOM.n=SHROOM.t>0?SHROOM.n+1:1;SHROOM.t=Math.min(180,(SHROOM.t>0?SHROOM.t:0)+60)
 notify('Du äter svampen … vänta lite');message=2.6;globalThis.KVmixed?.('high')
 if(Math.random()<.2){BAD.t=Math.max(BAD.t,45);BAD.next=performance.now()+6000;setTimeout(()=>{notify('You\'re having a bad trip');message=3;globalThis.KVach?.('bad')},4000)}}
let candyOn=false
globalThis.KVcandy=()=>candyOn?1:0
globalThis.KVfx=()=>{const l=[];if(candyOn)l.push('🍭 CANDY TRIP');if(P.high>0)l.push('🌿 Hög'+(weedN>1?' ×'+weedN:'')+' · '+Math.ceil(P.high)+' s');if(SHROOM.t>0)l.push('🍄 Svamp'+(SHROOM.n>1?' ×'+SHROOM.n:'')+' · '+Math.ceil(SHROOM.t)+' s');return l}
// William 1.06: fyllot vid Papa Jun säger saker när man går förbi
const DRUNK_SAY=['Någon som vill hyra tennisbanan?','Var jag med Olles mamma i kväll?','Frugan säger att jag borde åka hem snart …','Barnen har lämnat mig.','Jag spelade bort hela barnens pengar på kasinot.','Jag bara älskar Papa Jun!','Bojkotta oljebaren!','En till raket, sen går jag hem. Lovar.','Jag var ganska bra på tennis förr, vet du.','Vem har flyttat bron?']
const drunkGuy={near:false,next:0,bub:0,i:Math.floor(Math.random()*10)}
function drunkGuyTick(){
 const at=globalThis.KVdrunkAt;if(!at||home||globalThis.KVTOMMEN)return
 const d=Math.hypot(P.x-at[0],P.z-at[1]),now=performance.now()
 if(now>drunkGuy.bub&&d<60){drunkGuy.bub=now+2500+Math.random()*2500;globalThis.KVbubblesAt?.(globalThis.KVdrunkGuy,5)}
 if(d<6&&P.park&&now>drunkGuy.next){drunkGuy.next=now+9000+Math.random()*5000;globalThis.KVspeak?.(globalThis.KVdrunkGuy,DRUNK_SAY[drunkGuy.i++%DRUNK_SAY.length],4600)}   // William 0.150: pratbubbla
}
function tripTick(dt){
 drunkGuyTick()
 if(SHROOM.t>0){SHROOM.t=Math.max(0,SHROOM.t-dt);if(!SHROOM.t){SHROOM.n=0;notify('Svampen har gått ur')}}
 if(BAD.t>0){BAD.t=Math.max(0,BAD.t-dt)}
 const c=DRUNK.n>0&&(P.high>0||SHROOM.t>0)
 if(c&&!candyOn){notify('🍭 CANDY TRIP! Du är helt deli');message=3.5;globalThis.KVach?.('candy')}
 if(!c&&candyOn)notify('Candy trippen är över')
 candyOn=c
 // bad trip: skrämmande ansikten som hoppar fram ibland, knaster på skärmen
 const now=performance.now()
 if(BAD.t>0&&!P.junDown&&now>BAD.next){BAD.next=now+5000+Math.random()*9000;BAD.face=now;globalThis.KVscare?.()}
 const fx=$('trip'),noise=$('static'),k=Math.min(1,BAD.t/5)
 if(BAD.t>0){noise.hidden=false;const c2=noise.getContext('2d'),W=noise.width=160,H=noise.height=100,im=c2.createImageData(W,H)
  for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}c2.putImageData(im,0,0);noise.style.opacity=(.12+.1*Math.random())*k}
 else noise.hidden=true
 const on=now-BAD.face<450&&BAD.t>0;fx.hidden=!on
 // svamp: bilden andas in och ut
 const st=SHROOM.t>0?Math.min(1,SHROOM.t/6)*(.6+.25*Math.min(3,SHROOM.n)):0,t=now/1000
 $('view').style.transform=st?'scale('+(1+.05*st*Math.sin(t*1.3)).toFixed(3)+','+(1+.05*st*Math.sin(t*1.1+1)).toFixed(3)+') skewX('+(4*st*Math.sin(t*.7)).toFixed(2)+'deg)':''
 P.shroomK=st;P.badK=BAD.t>0?k:0
}
// ansiktet som hoppar fram under en dålig tripp (ritas en gång)
{const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d')
 c.fillStyle='#0b0606';c.fillRect(0,0,512,512);c.fillStyle='#1d1010';c.beginPath();c.ellipse(256,270,190,230,0,0,2*PI);c.fill()
 c.fillStyle='#ff1e12';for(const k of [-1,1]){c.beginPath();c.ellipse(256+k*80,210,46,24,k*.35,0,2*PI);c.fill()}
 c.fillStyle='#000';for(const k of [-1,1]){c.beginPath();c.arc(256+k*80,210,10,0,2*PI);c.fill()}
 c.fillStyle='#e8e0c8';for(let i=0;i<9;i++){c.beginPath();c.moveTo(150+i*24,350);c.lineTo(162+i*24,410+(i%2)*18);c.lineTo(174+i*24,350);c.fill()}
 c.strokeStyle='#3a1414';c.lineWidth=14;c.beginPath();c.moveTo(130,140);c.lineTo(220,175);c.moveTo(382,140);c.lineTo(292,175);c.stroke()
 $('trip').style.backgroundImage='url('+cv.toDataURL()+')'}
// William 0.218: ljudet när en skylt, stolpe, tunna eller buske går sönder
KR.ljud=(k,v)=>{const S=sound;if(!S?.ac||!S.out)return;const ac=S.ac,t=ac.currentTime,brus=(typ,hz,q,styrka,langd)=>{const n=ac.sampleRate*langd|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type=typ;f.frequency.value=hz;f.Q.value=q;g.gain.value=styrka*v;s.connect(f).connect(g).connect(S.out);s.start(t)}
 const ton=(hz,styrka,langd)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.7,t+langd);g.gain.setValueAtTime(styrka*v,t);g.gain.exponentialRampToValueAtTime(.001,t+langd);o.connect(g).connect(S.out);o.start(t);o.stop(t+langd)}
 if(k==='buske')brus('highpass',2600,.5,.16,.35)
 else if(k==='pinne'){brus('bandpass',1500,2,.3,.09);ton(240,.12,.08)}
 else if(k==='trad'||k==='staket'){brus('lowpass',900,1,.7,.4);ton(90,.4,.25)}
 else{brus('bandpass',2100,5,.45,.3);ton(k==='lykta'?140:430,k==='lykta'?.4:.16,.4);ton(k==='tunna'?170:910,.08,.35)}}
globalThis.KVscare=()=>{const S=sound;if(!S?.ac||!S.out)return;const ac=S.ac,n=ac.sampleRate*.5|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0)
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)
 const src=ac.createBufferSource(),f=ac.createBiquadFilter(),gn=ac.createGain();src.buffer=b;f.type='bandpass';f.frequency.value=900;f.Q.value=2;gn.gain.value=.9
 src.connect(f).connect(gn).connect(S.out);src.start()}
// reverb på allt ljud: huvudvolymen (sound.out) skickas också genom ett långt eko (3,5 s) som bara hörs när man är hög
function skjulVerb(k){
 const S=sound;if(!S?.ac||!S.out)return
 if(!skj.verb){if(!k)return
  const ac=S.ac,n=ac.sampleRate*3.5|0,ir=ac.createBuffer(2,n,ac.sampleRate)
  for(let ch=0;ch<2;ch++){const c=ir.getChannelData(ch);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}
  const conv=ac.createConvolver(),wet=ac.createGain();conv.buffer=ir;wet.gain.value=0
  S.out.connect(conv);conv.connect(wet).connect(ac.destination);skj.verb={wet}}
 skj.verb.wet.gain.setTargetAtTime(1.5*k,S.ac.currentTime,.15)
}
// William 1.05: en liten pratmeny när man köper något av någon (snubben i skjulet, bartendern i Tikibaren)
function talk(who,say,items,buy){
 P.talk=true;keys={};P.vx=P.vz=P.walkV=0;unlockMouse();cursorState()
 $('talkWho').textContent=who;$('talkSay').textContent=say
 const draw=()=>{$('talkList').innerHTML=items.map((q,i)=>'<button data-i="'+i+'"'+(junCash<q.pris?' disabled':'')+'><span>'+q.i+' '+q.n+'</span><b>'+q.pris+' kr</b></button>').join('')+'<small>Plånbok: '+junCash+' kr</small>'
  for(const b of $('talkList').querySelectorAll('[data-i]'))b.onclick=()=>{buy(items[+b.dataset.i]);draw()}}
 draw();$('talk').hidden=false
}
// Andersson 1.39: samma ruta med svar att välja mellan: [{t: text, h: text till höger, go}]
function talkVal(who,say,val){
 talk(who,say,[],()=>{})
 $('talkList').innerHTML=val.map((v,i)=>'<button data-i="'+i+'"'+(v.av?' disabled':'')+'><span>'+v.t+'</span><b>'+v.h+'</b></button>').join('')
 for(const b of $('talkList').querySelectorAll('[data-i]'))b.onclick=()=>val[+b.dataset.i].go()
}
function talkClose(){if(!P.talk)return;P.talk=false;$('talk').hidden=true;cursorState()}
$('talkX').onclick=talkClose
addEventListener('keydown',e=>{if(P.talk&&(e.code==='Escape'||e.code==='KeyE'&&!e.repeat)){e.preventDefault();e.stopImmediatePropagation();talkClose()}},true)
function buyItem(q,who){
 if(junCash<q.pris){notify(who+': "Du har inte råd, bror."');return}
 const i=giveItem(q.id);if(i<0){notify(who+': "Dina fickor är fulla."');return}
 junCash-=q.pris;saveWallet();notify(q.n+' · −'+q.pris+' kr · '+tangent(i)+' för att '+({Drick:'dricka',Rök:'röka',Ät:'äta'}[SAKER[q.id].v]||'använda'));message=2.6
}
const SVAMP=80
// Isak 1.09: klubben får det den behöver härifrån
// Andersson 1.41: polisen (polis.js) får det den behöver härifrån
globalThis.KVljud=()=>home||!playing?null:sound   // William 0.224: tågen
const KONV=globalThis.KVKONV=konvoj({P,D,nav,cars,trafik:()=>traffic,notify:(t,s=2.6)=>{notify(t);message=s},ljud:()=>sound,home:()=>home,tyst:()=>home||!playing,bilar:()=>KVCARS,spara:()=>saveCars(),tom:()=>{keys={}},
 ut:()=>{if(!P.park||P.small||P.loan)slappBil()},flytta:(x,z)=>{wb=walkBoxes();walkUp=0;Object.assign(P,walkSurface(x,z,true)||{x,z,roadId:-1,level:0,under:false});P.jumpY=P.jumpV=0;P.warp=true}})   // Kevin 0.208: militärkonvojen
POLIS.init({P,cars,home:()=>home,dold:()=>home||!$('overlay').hidden,trafik:()=>traffic,ljud:()=>sound,nearest:(x,z)=>nearest(x,z),hojd:(x,z)=>heightAt(D,x,z),
 kan:()=>canPunch(),notify:(t,s=2.6)=>{notify(t);message=s},val:talkVal,stang:talkClose,rita:()=>drawHotbar(),lon:()=>EKONOMI.polis.min,jobb:JOBB.polis,tom:()=>{keys={}},kliv:()=>getOut(),
 // en plats i höger vägkant nära (x,z), och en plats att stå på bredvid vägen
 vagkant(x,z){const r=nearest(x,z,segments.filter(s=>!s.cycle)),k=r.s.w/2-1.1;return {x:r.x-sin(r.a)*k,z:r.z+cos(r.a)*k,a:r.a}},
 fri(x,z,a){for(const d of [2.6,3.4,4.4,-5,-6.5,-8]){const u=x-sin(a)*d,v=z+cos(a)*d;if(walkSurface(u,v,true)&&!KM.wet(u,v))return [u,v]}return [x-sin(a)*2.6,z+cos(a)*2.6]},
 stallUt(x,z,a){KVCARS.push({id:carSeq++,uid:newUid(),traffic:POLISBIL,x,z,a,roadId:-1,level:0,under:false,far:0,spec:polisSpec()});while(KVCARS.length>CARS_MAX)KVCARS.shift();saveCars()},
 taBort(){for(let i=KVCARS.length-1;i>=0;i--)if(KVCARS[i].traffic===POLISBIL)KVCARS.splice(i,1);saveCars();if(P.loan?.id===POLISBIL&&P.park)P.park=borta()},
 flytta(x,z,mjukt){wb=walkBoxes();const q=walkSurface(x,z,!mjukt)||(mjukt?null:{x,z,roadId:-1,level:0,under:false});if(q){Object.assign(P,q);P.jumpY=P.jumpV=0}}})
{const a={P,nu:()=>globalThis.KVM?.now?.()??Date.now(),keys:()=>keys,home:()=>home,ljud:()=>sound,pa:()=>playing&&!home&&$('overlay').hidden,mark:(x,z)=>heightAt(D,x,z),val:talkVal,stang:talkClose,notify:(t,s=2.6)=>{notify(t);message=s},fiskeLas:()=>FISKE.las(),harSpo:()=>FISKE.harSpo(),tagSpo:()=>FISKE.lana(),kr:()=>junCash,pengar:n=>{junCash+=n;saveWallet()},
 stall(x,z){wb=walkBoxes();walkUp=0;P.vx=P.vz=P.walkV=0;const q=walkSurface(x,z,true);if(q)Object.assign(P,q);else{P.x=x;P.z=z;P.level=0}},ljud2:()=>{}}
 GOTE.init(a);OLLEB.init(a)
 SIXTEN.init({...a,visa:m=>JOBB.gps(m),stang:talkClose,stanna(){keys={};P.vx=P.vz=P.walkV=P.sideV=0;cursorState()},vat:(x,z)=>KM.wet(x,z),har:id=>hotbar.some(s=>s?.id===id),antal:id=>hotbar.reduce((n,s)=>n+(s?.id===id?s.n:0),0),ge:id=>{const i=giveItem(id);saveWallet();return i},ta(id,n){for(let i=0;i<hotbar.length&&n>0;i++)if(hotbar[i]?.id===id){const k=Math.min(n,hotbar[i].n);n-=k;if((hotbar[i].n-=k)<=0)hotbar[i]=null}drawHotbar();saveWallet()}})
 FYR.init({...a,visa:m=>JOBB.gps(m),stanna(){keys={};P.vx=P.vz=P.walkV=P.sideV=0;unlockMouse();cursorState()},stang:talkClose,har:id=>hotbar.some(s=>s?.id===id),ge:id=>{const i=giveItem(id);saveWallet();return i},
  gom(){SIXTEN.gom();keys={}},hem(h){Object.assign(P,{x:h.x,z:h.z,a:h.a,level:h.level,roadId:h.roadId,under:false,jumpY:0,jumpV:0,walkV:0,sideV:0,vx:0,vz:0,kbx:0,kbz:0,warp:true});wb=walkBoxes();keys={};cursorState()}});setTimeout(()=>FYR.kolla(),9000)}   // Filip 0.202, 0.197   // Filip 0.176
FISKE.init({P,damm:(x,z)=>D.damm(x,z),bat:()=>P.dack||P.gote,batDack:(x,z)=>!!BAT.skrov(x,z),hotbar,SAKER,STACK,home:()=>home,ge:giveItem,rita:()=>drawHotbar(),anvand:i=>useSlot(i),kr:()=>junCash,pengar:n=>{junCash+=n;saveWallet()},kan:()=>friHand(),ljud:()=>sound,val:talkVal,hojd:()=>heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0),
 vatten:(x,z)=>FEST.pool(x,z)||KM.wet(x,z)&&!PL.walk(x,z)&&STRAND.botten(x,z)<D.yta(x,z)-.12&&!GOTE.inne(x,z)&&!OLLEB.inne(x,z),notify:(t,s=2.6)=>{notify(t);message=s},oppna(pa){if(pa){keys={};P.walkV=P.sideV=0;unlockMouse()}cursorState()}})   // William 0.160
BOSTAD.init({P,vagar:()=>D.roads,husen:()=>D.houses,privata:()=>PL.friendStarts.map(q=>[q[1],q[2]]),hojd:(x,z)=>heightAt(D,x,z),kr:()=>junCash,pengar:n=>{junCash+=n;saveWallet()},
 notify:(t,s=2.6)=>{notify(t);message=s},val:talkVal,stang:talkClose,hela:()=>{VIT.hp=hpMax();VIT.st=BASE.st;VIT.tired=false},visa:m=>JOBB.gps(m),hem:()=>D.hem,
 // Oskar 0.187: husen som någon i rummet äger, med ägarens namn: [x,z,adress,ägare]
 karta(l){for(let i=POIS.length-1;i>=0;i--)if(POIS[i][0]==='hus')POIS.splice(i,1);for(const [x,z,namn,ag] of l)POIS.push(['hus',x,z,namn,ag])},
 rutor:()=>D.bilruta,
 tomtkant:(x,z)=>D.yards.filter(p=>Math.abs(p[0][0]-x)<150&&Math.abs(p[0][1]-z)<150).flatMap(p=>p.map((q,i)=>[q,p[(i+1)%p.length]])),   // där tomter.js sätter häckar och staket
 fri:(x,z,kant=[])=>![...D.fences,...kant].some(([[u,v],[U,V]])=>{const l=(U-u)**2+(V-v)**2||1,t=clamp(((x-u)*(U-u)+(z-v)*(V-v))/l,0,1);return Math.hypot(x-u-(U-u)*t,z-v-(V-v)*t)<1})&&!solidAt(x,z,.3)&&!KM.wet(x,z)&&!PL.walk(x,z)&&(q=>!q||q.dist>q.s.w/2+.15)(nearest(x,z)),
 // ställer den egna bilen i rutan q {x,z,a}. Svarar med texten om det inte går
 bil(q){
  if(JOBB.aktiv)return 'Avsluta jobbet först'
  if(!P.park||P.doorSeq||P.passenger||P.bus||P.jet||P.cell||P.boj)return 'Det går inte just nu'
  if(KVCARS.filter(e=>!minBil(e)).concat(remoteLeft(),globalThis.KVM?.rides||[]).some(e=>Math.hypot(e.x-q.x,e.z-q.z)<3.6))return 'Det står en annan bil i rutan'
  if((P.fram?P.fram.lost:P.lost)===true){if(junCash<CAR_COST)return 'Din bil är snodd. En ny kostar '+CAR_COST+' kr';junCash-=CAR_COST;saveWallet()}
  slappBil();P.lost=false;ingenKopia();repair();P.park={x:q.x,z:q.z,a:q.a,roadId:-1,level:0,under:false,far:0};saveCars();return ''},
 bilNara(q){const b=minPlats();return !!b&&!b.gone&&Math.hypot(b.x-q.x,b.z-q.z)<3}})
GRUPP.init({P,home:()=>home,gata:(x,z)=>nearest(x,z)?.s.name||''})   // William 0.205
BOTER.init({P,home:()=>home,ursakt:()=>POLIS.bla,nearest:(x,z)=>nearest(x,z,segments.filter(s=>!s.cycle&&!s.bridge&&s.limit)),hojd:(x,z)=>heightAt(D,x,z),
 kr:()=>junCash,pengar:n=>{junCash+=n;saveWallet()},notify:(t,s=2.6)=>{notify(t);message=s}})
// William 0.240: vapnen (vapen.js)
const inneNu=()=>!!(P.shop||P.salon||P.golf||P.casino||P.cell||P.boj||P.garage||P.junDown||P.jet||KLUBB.nere()||HANDELSER.nere()||SIXTEN.nere()||NYFORS.nere())
SNUT.init({P,cars,units,home:()=>home,trafik:()=>traffic,ljud:()=>playing&&!home?sound:null,notify:(t,s=2.6)=>{notify(t);message=s},hojd:(x,z)=>heightAt(D,x,z),vat:(x,z)=>KM.wet(x,z),
 jag:()=>heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0),dod:()=>!!deadUntil||VARD.film,tjanst:()=>!!POLIS.pa,inne:inneNu,natt:()=>globalThis.KVT?.night||0,knuffa:(o,...d)=>globalThis.KVM?.isGuest?knuffGast(o,...d):knuffa(o,...d)})
VARD.init({P,ljud:()=>playing&&!home?sound:null,notify:(t,s=2.6)=>{notify(t);message=s},hojd:(x,z)=>heightAt(D,x,z),golv:(x,z)=>D.pads?.(x,z,1e9)??heightAt(D,x,z),jag:()=>heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0)})
// William 0.253: matcher mot botar och kompisar. kan() säger varför man inte kan börja just nu, tillFots() kliver ur bilen där den står
MOT.init({P,ljud:()=>playing&&!home?sound:null,notify:(t,s=2.6)=>{notify(t);message=s},hojd:(x,z)=>heightAt(D,x,z),dod:()=>!!deadUntil,las(){keys={};unlockMouse();cursorState()},fri(){keys={};P.casino=false;cursorState()},
 ledig:()=>!home&&!deadUntil&&!(P.casino&&!MOT.lage),
 kan(){return deadUntil||P.junDown||P.rag||P.knock>0||P.boj||P.cell?'Det går inte just nu':P.loan||P.small||P.craft||P.swim||P.dack||P.passenger||P.bus||P.jet||P.gote||P.ship?'Kliv av det du åker först':P.shop||P.salon||P.golf||P.garage||(P.casino&&!MOT.lage)||KLUBB.nere()||HANDELSER.nere()||SIXTEN.nere()||NYFORS.nere()?'Gå ut först':''},
 tillFots(){if(!P.park)P.park={x:P.x,z:P.z,a:P.a,roadId:P.roadId??-1,level:P.level||0,under:!!P.under,far:0};P.duck=false;P.foot=null},
 res(x,z,y=null,a=null){P.x=x;P.z=z;P.vx=P.vz=P.walkV=0;P.jumpY=P.jumpV=0;P.level=y==null?0:y-heightAt(D,x,z);P.roadId=-1;if(a!=null)P.a=a;P.warp=true}})
TENNIS.init(MOT.A);BASKET.init(MOT.A)
PAPAJUN.init({...MOT.A,home:()=>home,pengar:n=>{junCash+=n;saveWallet()}})   // William 0.271: pizzajobbet
MOT.sport('golf',{rubrik:'Golf mot kompisar',namn:'golf',plats:'golfbanan',info:'Ni går rundan du har valt samtidigt, på var sin skärm. Den som har minst antal slag vinner.',nivaer:false,egen:true,val:()=>golfUI.val(),
 borja(o){if(!P.golf){MOT.A.res(1601,632,null);setTimeout(()=>{openGolf();golfUI.starta(o)},120)}else golfUI.starta(o)}})
SEDLAR.init({P,home:()=>home,dod:()=>!!deadUntil,ljud:()=>playing&&!home?sound:null,notify:(t,s=2.6)=>{notify(t);message=s},jag:()=>heightAt(D,P.x,P.z)+(P.level||0),pengar:n=>{junCash+=n;saveWallet()}})
VAPEN.init({P,cars,home:()=>home,trafik:()=>traffic,ljud:()=>playing&&!home?sound:null,notify:(t,s=2.6)=>{notify(t);message=s},kan:()=>canPunch(),rita:()=>drawHotbar(),hojd:(x,z)=>heightAt(D,x,z),
 jag:()=>heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0),golv:(x,z)=>D.pads?.(x,z,1e9)??heightAt(D,x,z),har:id=>hotbar.some(s=>s?.id===id),ge:id=>{const i=giveItem(id);saveWallet();return i},kr:()=>junCash,pengar:n=>{junCash+=n;saveWallet()},
 spoUndan(){const s=hotbar.find(s=>s&&/^spo/.test(s.id)&&FISKE.vald(s.id));if(s)SAKER[s.id].use();RPG.undan()},polis:()=>!!POLIS.balte,last:()=>mouseLocked(),las(){keys={};unlockMouse();cursorState()},fri(){keys={};cursorState()},
 vat:(x,z)=>KM.wet(x,z),yta:(x,z)=>D.yta(x,z),kasta:(vx,vz,vy)=>startRag({hit:true,vx,vz,vy,why:'sprängd'}),hela:n=>{if(!deadUntil)VIT.hp=Math.min(hpMax(),VIT.hp+n)},   // Oskar 0.250: egna byggen
 skada:damage,liv:()=>hpMax(),dod:()=>!!deadUntil,sus:()=>punchSound(false),duns:()=>punchSound(true),ach:id=>!!achHas(id)})
// Oskar 0.230: RPG:n
RPG.init({P,cars,home:()=>home,trafik:()=>traffic,ljud:()=>playing&&!home?sound:null,notify:(t,s=2.6)=>{notify(t);message=s},kan:()=>canPunch(),rita:()=>drawHotbar(),
 hojd:(x,z)=>heightAt(D,x,z),yta:(x,z)=>D.yta(x,z),vat:(x,z)=>KM.wet(x,z),jag:()=>heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0),bilHojd:o=>roadHeight(D,trafficRoad(o),o.x,o.z),
 har:id=>hotbar.some(s=>s?.id===id),ge:id=>{const i=giveItem(id);saveWallet();return i},spoUndan(){const s=hotbar.find(s=>s&&/^spo/.test(s.id)&&FISKE.vald(s.id));if(s)SAKER[s.id].use()},
 modell:(sort,nr)=>globalThis.KVvrakModell(sort,nr),jobbil:nr=>KVTJANST.lastbil(nr),parkNy(){parkT=-1},kasta:(vx,vz,vy)=>startRag({hit:true,vx,vz,vy,why:'sprängd'}),skada:damage,kliv:()=>getOut(),
 // en trafikbil sprängdes: rutan i trafiken får en ny bil längre bort, som när någon tar bilen
 trafikBort(i){const o=cars[i];if(!o)return;o.hideUntil=performance.now()+4000;if(globalThis.KVM?.isGuest)return
  KVTR.back(o);o.knuff=o.busy=o.walker=o.pass=null;o.lot=false;o.dodge=0;o.dodgeTo=null;stolenSlot(o)},
 minLamnade(e,bort){const i=KVCARS.findIndex(q=>q.uid===e.uid);if(i<0)return;if(bort)KVCARS.splice(i,1);else if(e.traffic==null)KVCARS[i].dmg={front:1,rear:1,left:1,right:1};saveCars()},
 // min bil träffades. Sitter jag i den flyger jag ut och dör. Svarar med numret på en tagen trafikbil, som blir ett vrak, annars -1
 minBil(){
  if(home||P.craft||P.bus||P.jet||P.passenger)return -1
  const helt={front:1,rear:1,left:1,right:1};if(P.park){if(!P.loan)P.dmg=helt;return -1}
  const vx=P.vx,vz=P.vz;let nr=-1
  if(P.small){P.kastad={vx,vz,force:20};throwOff()}
  else{if(!P.loan)P.dmg=helt
   stepOut({x:P.x,z:P.z,roadId:P.roadId,level:P.level,under:false},far)
   if(P.loan&&!P.loan.ride&&!KVTJANST.lastbil(P.loan.id)){nr=P.loan.id;originalCar();P.park=borta();hittaMin()}
   startRag({hit:true,vx:vx*.4,vz:vz*.4,vy:8,y:1.2,why:'sprängd'})}
  damage(999,'sprängd');return nr},
 // smällen knuffar trafiken runt omkring
 knuffa(x,z,r){if(!traffic||globalThis.KVM?.isGuest)return;for(const o of cars){const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d>r||d<.5||o.hideUntil>performance.now())continue
  const k=9*(1-d/r)*(o.kind==='truck'?.15:1);knuffa(o,dx/d*k,dz/d*k,(Math.random()-.5)*k*.4)}}})
// William 0.235: macken. small = tryckvågen
MACK.init({P,D,notify:(t,s=2.6)=>{notify(t);message=s},small(x,z,y,r,dod){
 globalThis.KVspranger?.(x,z,y,r)
 if(traffic&&!globalThis.KVM?.isGuest)for(const o of cars){const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d>r||d<.5||o.hideUntil>performance.now())continue;const k=20*(1-d/r)*(o.kind==='truck'?.25:1);knuffa(o,dx/d*k,dz/d*k,(Math.random()-.5)*k*.35)}
 for(const e of KVCARS){const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz)||1;if(d<r&&!e.tak)shoveLeft(e,dx/d*18*(1-d/r),dz/d*18*(1-d/r),(Math.random()-.5)*4)}
 const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz)||1;if(home||d>r||P.bus||P.jet||P.passenger)return
 const s=1-d/r,u=dx/d,v=dz/d
 if(d<dod){if(P.park){startRag({hit:true,vx:u*16,vz:v*16,vy:11,why:'sprängd'});damage(999,'sprängd')}else RPG.minBil()}
 else if(P.park){startRag({hit:true,vx:u*(4+14*s),vz:v*(4+14*s),vy:3+8*s,why:'sprängd'});damage(8+60*s,'sprängd')}
 else{P.vx+=u*20*s;P.vz+=v*20*s;hit(P,20*s,u,v,0);P.airTime=.001;P.vertical=2+8*s;P.altitude=roadHeight(D,P.roadId,P.x,P.z);P.peak=0;damage(50*s,'sprängd')}}})
// Oskar 0.192
CORAL.init({P,...JOBB.hampus,home:()=>home,mark:(x,z)=>heightAt(D,x,z),notify:(t,s=2.6)=>{notify(t);message=s},val:talkVal,stang:talkClose,tom:()=>{keys={}},ragdoll:o=>startRag(o),slagljud:()=>punchSound(true),larm:()=>punchSound(false),
 upp:()=>(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),gar:(x,z)=>!!walkSurface(x,z,true),golv:(x,z)=>{const h=heightAt(D,x,z);return D.pads?.(x,z,h)??h},knack:()=>punchSound(true,.5),stall:(x,z,a)=>{keys={};tillFots(x,z,a,P.park)},har:id=>hotbar.some(s=>s?.id===id),ge:id=>{const i=giveItem(id);saveWallet();return i},ta(id){hotbar.forEach((s,i)=>{if(s?.id===id)hotbar[i]=null});drawHotbar();saveWallet()},
 traffad:(namn,x,z,side)=>gotHit(namn,x,z,side),bilBorta(){if(P.loan)originalCar();P.park=borta();P.lost||='hemma'}})
HANDELSER.init({P,las:()=>unlockMouse(),hotbar,SAKER,ge:giveItem,sparaSaker(){drawHotbar();saveWallet()},kr:()=>junCash,pengar:n=>{junCash+=n;saveWallet()},val:talkVal,stang:talkClose,notify:(t,s=2.6)=>{notify(t);message=s},home:()=>home,golv:(x,z)=>{const h=heightAt(D,x,z);return D.pads?.(x,z,h)??h},knack:()=>punchSound(true,.3),stanna(){keys={};P.vx=P.vz=P.walkV=P.sideV=0;cursorState()}})
WATZ.init({P,...JOBB.watz,ljud:()=>sound,hojd:(x,z)=>heightAt(D,x,z),notify:(t,s=2.6)=>{notify(t);message=s},val:talkVal,stang:talkClose})
// William 0.230: street racing. Racebilen är en lånad bil (P.fram) med ett eget märke, så att den egna bilen står kvar där den står och racebilen aldrig blir kvar i världen
{let ag='',mus=()=>{unlockMouse();cursorState()};const stada=()=>{let n=0;for(let i=KVCARS.length-1;i>=0;i--)if(/^race/.test(KVCARS[i].ag||'')){KVCARS.splice(i,1);n++}if(n)saveCars()}
raceInit({P,nav,home:()=>home,ljud:()=>sound,notify:(t,s=2.6)=>{notify(t);message=s},
 vag:(x,z,a)=>{const r=nearest(x,z,segments.filter(s=>!s.cycle),a);return {w:r?.s.w||6,y:r?roadHeight(D,r.s.id,x,z):heightAt(D,x,z)}},
 prat(pa){P.talk=pa;keys={};if(pa){P.vx=P.vz=P.walkV=0;mus()}else cursorState()},
 starta(m,c,x,z,a){if(JOBB.aktiv)return 'Avsluta jobbet först'
  if(!P.park||P.doorSeq||P.passenger||P.bus||P.jet||P.cell||P.boj)return 'Det går inte just nu'
  slappBil();egenIgen();warp(x,z,a);ag='race'+Math.random().toString(36).slice(2,10).padEnd(8,'0');taSpelarbil({m,c,r:'RACE',k:KVKIT.DEF,ag});P.park=null;P.warp=true;keys={};return ''},
 kor:()=>P.fram?.ag===ag,
 flytta(x,z,a){const k=keys;warp(x,z,a);P.dmg={front:0,rear:0,left:0,right:0};keys=k},
 slut(x,z,a){if(P.fram?.ag===ag){egenIgen();tillFots(x,z,a,null)}stada();keys={}}})}
// William 0.229: Bilsalongen. ut = ställer den köpta bilen utanför porten. Svarar med texten om det inte går
bilInit({P,kr:()=>junCash,val:talkVal,stang:talkClose,notify:(t,s=2.6)=>{notify(t);message=s},
 ut(m,q){if(JOBB.aktiv)return 'Avsluta jobbet först. Ring Micke sen, så kör hen fram bilen'
  if(!P.park||P.doorSeq||P.passenger||P.bus||P.jet||P.cell||P.boj)return 'Det går inte just nu. Ring Micke, så kör hen fram bilen'
  slappBil();P.lost=false;ingenKopia();KVGARAGE.valj(m);KVGARAGE.personligBil(m);repair();P.park={x:q.x,z:q.z,a:q.a,roadId:-1,level:0,under:false,far:0};saveCars();return ''}})
JOBB.init({ljud:()=>sound,
 // William 0.228: den egna bilen ställs på (x,z,a), till exempel vid taxistationen när man är klar. false = det gick inte
 egen(x,z,a){if(P.fram||P.loan?.ride||P.small||P.doorSeq||P.craft)return false
  const m=minPlats();if(m&&Math.hypot(m.x-x,m.z-z)<45)return false
  const s={x,z,a,roadId:-1,level:0,under:false,far:0}
  if(P.loan){ingenKopia();KVCARS.push({...s,id:carSeq++,uid:newUid(),ag:bilAg(),m:P.model,c:P.tint,r:P.reg,k:globalThis.KVKIT?.code?.()||'',spec:P.loan.spec,dmg:{front:0,rear:0,left:0,right:0}});P.lost=false;saveCars();return true}
  if(!P.park)return false
  P.lost=false;ingenKopia();P.dmg={front:0,rear:0,left:0,right:0};P.park=s;saveCars();return true},
 P,nav,civil:id=>id>=0&&id!==HUSBIL&&id!==POLISBIL&&id!==BERG&&(id>=5000||!!cars[id]&&(!cars[id].kind||cars[id].kind==='car')),home:()=>home,starts:()=>starts,nearest:(x,z)=>nearest(x,z),gar:(x,z)=>!!walkSurface(x,z,true),hojd:(x,z)=>heightAt(D,x,z),
 zon:()=>PL.ica(P)?.zone,kr:()=>junCash,pengar:n=>{junCash+=n;saveWallet()},xp:giveXP,notify:(t,s=2.6)=>{notify(t);message=s},val:talkVal,stang:talkClose,
 // William 0.169: tjänstens bilar. stall = ställ ut, bort = ta bort (sitter man i den kliver man ur bredvid)
 stall(id,x,z,a){for(let i=KVCARS.length-1;i>=0;i--)if(KVCARS[i].traffic===id)KVCARS.splice(i,1)
  while(KVCARS.length>=CARS_MAX)KVCARS.splice(Math.max(0,KVCARS.findIndex(e=>!minBil(e))),1)
  KVCARS.push({id:carSeq++,uid:newUid(),traffic:id,x,z,a,roadId:-1,level:0,under:false,far:0,spec:civilSpec(id)});saveCars()},
 bort(id){for(let i=KVCARS.length-1;i>=0;i--)if(KVCARS[i].traffic===id)KVCARS.splice(i,1);saveCars()
  if(P.loan?.id!==id||P.loan.ride)return
  if(!P.park){const {x,z,a}=P;wb=[];let q=null;for(const [f,r] of [[1.7,-2.4],[1.7,2.4],[0,-3],[0,3],[0,0]])if(q=walkSurface(x+cos(a)*f-r*sin(a),z+sin(a)*f+r*cos(a),true))break
   stepOut(q||{x,z,roadId:-1,level:0,under:false},far)}
  originalCar();P.park=borta();hittaMin()}})
// William 0.169: en upplåst taxi eller dragbil tas ut i garaget. Den egna bilen blir kvar där inne.
globalThis.KVtjanstUt=id=>{
 if(!garUte||!KVTJANST.oppen(id))return false
 garUte=false;menu(false)
 P.loan={id,spec:P.spec,park:borta(),stolen:true};P.spec=civilSpec(id);P.warp=true;P.lost='hemma';ingenKopia();notify(P.spec[0]+' är framkörd');message=3;return true}
{const a={P,home:()=>home,hojd:(x,z)=>heightAt(D,x,z),yta:(x,z)=>D.yta(x,z),ljud:()=>playing&&!home?sound:null};POTTSKAR.init(a);LOPGANG.init(a);HAST.init(a);TPLAN.init(a);HIMLEN.init(a)}   // William 0.270
festgolv(D,groundAt);FEST.init({P,home:()=>home,hojd:(x,z)=>heightAt(D,x,z),ljud:()=>playing&&!home?sound:null})
FOLK.init({P,home:()=>home,starts:()=>starts,hojd:(x,z)=>heightAt(D,x,z),notify:(t,s=2.6)=>{notify(t);message=s},val:talkVal,stang:talkClose,kr:()=>junCash,pengar:n=>{junCash+=n;saveWallet()},
 handla:(vem,sager,l)=>talk(vem,sager,l,q=>buyItem(q,vem)),har:id=>hotbar.reduce((n,s)=>n+(s?.id===id?s.n:0),0),ta(id,n){for(let i=0;i<hotbar.length&&n>0;i++){const s=hotbar[i];if(s?.id!==id)continue;const k=Math.min(n,s.n);s.n-=k;n-=k;if(!s.n)hotbar[i]=null}drawHotbar();saveWallet()},
 hela:n=>{VIT.hp=Math.min(hpMax(),VIT.hp+n)},drick:k=>drink(k),zon:()=>PL.ica(P)?.zone||'',icarop:t=>icaRop(t),vapen:()=>VAPEN.nr>0,gar:()=>!!(keys.KeyW||keys.KeyS||keys.ArrowUp||keys.ArrowDown||keys.Space),...JOBB.folk})   // William 0.255
NYFORS.init({P,home:()=>home,val:talkVal,stang:talkClose,skada:damage,hela:n=>{if(!deadUntil)VIT.hp=Math.min(hpMax(),VIT.hp+n)},har:id=>hotbar.some(s=>s?.id===id),ge:id=>{const i=giveItem(id);saveWallet();return i},dod:()=>!!deadUntil,scene:()=>globalThis.KVscene,hojd:(x,z)=>heightAt(D,x,z),fast:(x,z)=>solidAt(x,z),notify:(t,s=2.6)=>{notify(t);message=s},cursor:()=>cursorState(),
 stanna(){keys={};P.vx=P.vz=P.walkV=P.sideV=0;cursorState();emoteMenu(false);globalThis.KVP?.close?.()}})   // Oskar
KLUBB.init({P,home:()=>home,sound:()=>sound,playing:()=>playing,cursor:()=>cursorState(),talk,buyItem,die,
 notify:(t,s=2.6)=>{notify(t);message=s},pengar:n=>{junCash+=n;saveWallet()},hela:()=>{VIT.hp=hpMax();VIT.st=stMax();VIT.tired=false},
 vakna:t=>respawnAt(['',...randomStreet()],t),
 stanna(){keys={};P.vx=P.vz=P.walkV=P.sideV=0;unlockMouse();cursorState();emoteMenu(false);globalThis.KVP?.close?.()}})
function skjulLabel(){
 if(skj.sit>=0)return skj.snack?'Käka lite snacks':'Ta en dricka'
 const q=PL.skjul?.(P);if(!q?.zone)return ''
 return q.zone==='saljare'?'Prata med snubben':'Sätt dig'
}
function skjulUse(label){
 if(label==='Prata med snubben'){   // William 1.05: weed eller svamp
  talk('Snubben','"Yo. Vad behöver du, bror?"',[{id:'weed',n:'Weed',i:'🌿',pris:WEED},{id:'svamp',n:'Svamp',i:'🍄',pris:SVAMP}],q=>buyItem(q,'Snubben'));return true}
 if(label==='Sätt dig'){
  const i=+(PL.skjul(P)?.zone||'').slice(4),s=PL.skjulSeat?.(i);if(!s)return false
  P.x=s.x;P.z=s.z;P.a=s.a;P.vx=P.vz=P.walkV=0;P.camA=0;keys={};P.emote={id:6,t0:performance.now()};skj.sit=i
  notify('Du satte dig vid bordet · W för att resa dig');message=2.4;return true}
 if(label==='Ta en dricka'){notify('Du tog '+DRINKS[skj.drink++%DRINKS.length]+' ur kylboxen · ahh');skj.snack=true;message=2.4;return true}
 if(label==='Käka lite snacks'){notify('Du käkade lite chips ur skålen · mums');skj.snack=false;message=2.4;return true}
 return false
}
function skjulTick(dt){
 // reser sig när man går eller när något annat tar över
 if(skj.sit>=0&&(!P.park||P.emote?.id!==6||keys.KeyW||keys.KeyS||keys.ArrowUp||keys.ArrowDown||keys.Space)){skj.sit=-1;if(P.emote?.id===6)P.emote=null}
 const inne=!!PL.skjul?.(P)
 if(inne&&!skj.was){notify('Snubben: "Yo. Läget?"');globalThis.KVach?.('dealer')}
 skj.was=inne
 // hög: tonar in på 2 s och ut de sista 4 s
 if(P.high>0){P.high=Math.max(0,P.high-dt);if(!P.high)notify('Ruset har gått över')}
 P.highK+=((P.high>0?Math.min(1,P.high/4):0)-P.highK)*Math.min(1,dt*1.5)
 if(P.highK<.002)P.highK=0
 // Isak 1.09: fler förstärker varandra. highN glider mjukt mot antalet, highPh är var i gungningen man är (snabbare med fler)
 P.highN=P.highK?(P.highN||1)+(weedN-(P.highN||1))*Math.min(1,dt):0;P.highPh=P.highK?(P.highPh||0)+dt*(1+.14*(Math.min(6,P.highN)-1)):0
 KLUBB.tick(dt)
 const k=P.highK,t=performance.now()/1000
 const kk=Math.min(1.6,k*(1+.25*Math.max(0,weedN-1)))   // William 1.05: mer weed, mer fejdad
 let f=kk?'saturate('+(1+.8*kk).toFixed(2)+') blur('+(Math.max(0,kk-1)*1.2).toFixed(1)+'px) contrast('+(1+.08*k).toFixed(2)+') hue-rotate('+(k*(22+14*Math.min(5,Math.max(0,weedN-1)))*Math.sin(t*.35)).toFixed(1)+'deg)':''
 if(P.shroomK)f+=' hue-rotate('+(P.shroomK*160*Math.sin(t*.5)).toFixed(0)+'deg) saturate('+(1+P.shroomK).toFixed(2)+')'
 if(P.badK)f+=' grayscale('+P.badK.toFixed(2)+') contrast('+(1+.5*P.badK).toFixed(2)+')'
 if(P.hangK)f+=' brightness('+(1+.2*P.hangK).toFixed(2)+') saturate('+(1-.2*P.hangK).toFixed(2)+')'   // William 1.04: bakis, solen sticker
 if(f!==skj.filter){skj.filter=f;$('view').style.filter=f}
 skjulVerb(k);skjulMusic();tripTick(dt)
 {const bv=bandMusic(),sp=PL.skjulSpeaker?.(),sd=sp?Math.hypot(P.x-sp[0],P.z-sp[2]):999;themeMusic(KLUBB.nere()?1:HANDELSER.nere()?1:Math.min(1,bv*1.5+(sd<30?1:0)))}   // William 1.06
}
// dov hiphop i 86 bpm: bastrumma, virvel, hihat, mjuka ackord och bas, allt byggt med Web Audio
const CHORDS=[[220,261.6,329.6,392,493.9],[174.6,220,261.6,329.6],[146.8,174.6,220,261.6,329.6],[164.8,207.7,246.9,293.7]],ROOTS=[110,87.3,73.4,82.4]
function skjulMusic(){
 const S=sound,sp=PL.skjulSpeaker?.();if(!S?.ac||!sp)return
 const ac=S.ac,d=Math.hypot(P.x-sp[0],P.z-sp[2]),inne=!!PL.skjul?.(P)
 const vol=!playing||home||d>26?0:Math.min(1,(26-d)/20)**2*(inne?1:.6)
 if(!skj.bus){if(!vol)return
  const g=ac.createGain(),lp=ac.createBiquadFilter();g.gain.value=0;lp.type='lowpass';lp.frequency.value=700;g.connect(lp).connect(S.out)
  const N=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),c=N.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1
  skj.bus={g,lp,N}}
 const B=skj.bus,now=ac.currentTime
 B.g.gain.setTargetAtTime(vol*.55,now,.2);B.lp.frequency.setTargetAtTime(inne?4800:620,now,.25)
 if(!vol&&B.g.gain.value<.003){skj.next=0;return}
 const spb=60/86/4
 if(skj.next<now)skj.next=now+.05
 while(skj.next<now+.3){beatStep(B,skj.step,skj.next+(skj.step%2?spb*.18:0),spb);skj.next+=spb;skj.step=(skj.step+1)%64}
}
// ===== William 1.06: musik. Livebandet på Papa Jun och en väldigt tyst temamelodi för hela spelet. =====
// Båda byggs med Web Audio som skj-musiken ovan. Temat går långsamt genom åtta ackord (två takter var) och melodin
// slumpas fram ton för ton längs skalan, så den låter likadan men aldrig upprepar sig exakt.
const band={bus:null,src:null,song:null},theme={bus:null,next:0,step:0,deg:4}
function musicBus(gain,lpf){const ac=sound.ac,g=ac.createGain(),lp=ac.createBiquadFilter();g.gain.value=0;lp.type='lowpass';lp.frequency.value=lpf;g.connect(lp).connect(sound.out)
 const N=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),c=N.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1
 return {g,lp,N}}
// Kevin 1.17: bandet har en spellista (band.js) och byter låt. Alla hör samma låt på samma ställe, för låten räknas ut från klockan.
const bandBuf=new Map()   // låt -> {buf} (högst två sparas: den som spelas och nästa)
function bandLoad(q,ac){
 if(bandBuf.has(q))return bandBuf.get(q)
 const e={buf:null};bandBuf.set(q,e)
 fetch('ljud/'+q.file).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(b=>{e.buf=b}).catch(()=>{setTimeout(()=>{if(bandBuf.get(q)===e)bandBuf.delete(q)},15000)})
 return e
}
function bandMusic(){
 const S=sound,sp=globalThis.KVstage;if(!S?.ac||!sp)return 0
 const ac=S.ac,d=Math.hypot(P.x-sp[0],P.z-sp[1]),kv=1+.7*(globalThis.KVT?.night||0),inn=PAPAJUN.inne(P.x,P.z)&&P.park?.6:1,vol=!playing||home||P.shop||P.casino&&!globalThis.KVPIZZA?.pa||d>90*kv?0:inn*.24/(1+(d/(14*kv))**2)*Math.min(1,(90*kv-d)/25)   /* William 0.271: på kvällen hörs bandet längre bort */   // Kevin 1.17: tydligt på parkeringen utanför, svagt vid Piren (35 m) och ICA (40–55 m)
 if(!band.bus){if(!vol)return 0;band.bus=musicBus(0,2600)}
 const B=band.bus,now=ac.currentTime
 B.g.gain.setTargetAtTime(vol,now,.3);B.lp.frequency.setTargetAtTime(Math.max(1300,6500-Math.max(0,d-14)*200),now,.3)   // dovare ju längre bort
 const stop=()=>{if(band.src){try{band.src.stop()}catch(e){}band.src=band.song=null}}
 if(!vol&&B.g.gain.value<.001){stop();return 0}
 const c=BAND.current((globalThis.KVM?.now?.()??Date.now())+(globalThis.KVbandHopp||0))
 if(band.song&&band.song!==c.song)stop()
 if(!band.song){
  const e=bandLoad(c.song,ac)
  if(e.buf){
   band.song=c.song
   if(c.at<e.buf.duration){const src=ac.createBufferSource(),g=ac.createGain();src.buffer=e.buf;g.gain.value=c.song.gain||1;src.connect(g).connect(B.g);src.start(0,c.at);band.src=src}
  }
 }else if(c.left<25)bandLoad(c.next,ac)   // nästa låt görs klar i god tid
 for(const q of bandBuf.keys())if(q!==c.song&&q!==c.next)bandBuf.delete(q)
 // Kevin 1.40: låten står på tv:n vid högtalaren (junBand i platser.js) i stället för som text
 return vol&&d<65?1:0   // 1 = temamelodin tystnar
}
const TH_CH=[[0,2,4],[5,7,9],[3,5,7],[4,6,8],[0,2,4],[5,7,9],[1,3,5],[4,6,8]]   // skalsteg i D-dur
const TH_SCALE=[146.8,164.8,185,196,220,246.9,277.2,293.7,329.6,370,392,440,493.9,587.3]
function themeMusic(duck){
 const S=sound;if(!S?.ac)return
 const ac=S.ac,vol=!playing||home||P.casino||!globalThis.KVtema?0:.22*(1-duck)   // Kevin 1.19: av/på i telefonens Inställningar
 if(!theme.bus){if(!vol)return;theme.bus=musicBus(0,1600)}
 const B=theme.bus,now=ac.currentTime
 B.g.gain.setTargetAtTime(vol,now,globalThis.KVtema?1.2:.15)
 if(!vol&&B.g.gain.value<.003){theme.next=0;return}
 const spb=60/66/2   // åttondelar i 66 bpm
 if(theme.next<now)theme.next=now+.1
 while(theme.next<now+.6){themeStep(B,theme.step,theme.next,spb);theme.next+=spb;theme.step++}
}
function themeStep(B,s,t,spb){
 const ac=sound.ac,i=s%8,ch=TH_CH[Math.floor(s/16)%8]
 const tone=(f,peak,len,type='sine',a=.04)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(B.g);o.start(t);o.stop(t+len+.05)}
 // mjuk matta: ackordet varannan takt
 if(s%16===0)for(const d of ch){tone(TH_SCALE[d]/2,.05,spb*16,'triangle',1.2)}
 // melodin: ett litet slumpat steg upp eller ner, ibland en paus, landar ofta på en ackordton
 if(i%2===0||Math.random()<.25){
  if(Math.random()<.22)return
  theme.deg+=[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]
  if(Math.random()<.35)theme.deg=ch[Math.floor(Math.random()*3)]+(theme.deg>7?7:0)
  theme.deg=Math.max(2,Math.min(13,theme.deg))
  tone(TH_SCALE[theme.deg],.09,spb*(i%4===0?3.2:1.8),'sine',.02)
  tone(TH_SCALE[theme.deg]*2,.015,spb*1.2,'sine',.01)}
}
function beatStep(B,s,t,spb){
 const ac=sound.ac,i=s%16,bar=s>>4
 const env=(node,peak,len)=>{const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.005);g.gain.exponentialRampToValueAtTime(.001,t+len);node.connect(g).connect(B.g);return g}
 const osc=(type,f)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;return o}
 const noise=()=>{const n=ac.createBufferSource();n.buffer=B.N;return n}
 const filt=(type,f)=>{const q=ac.createBiquadFilter();q.type=type;q.frequency.value=f;return q}
 if(i===0||i===10||i===7&&bar%2){const o=osc('sine',120);o.frequency.exponentialRampToValueAtTime(42,t+.13);env(o,1,.4);o.start(t);o.stop(t+.45)}
 if(i===4||i===12){const n=noise(),q=filt('bandpass',1700);n.connect(q);env(q,.45,.2);n.start(t,Math.random()*.5);n.stop(t+.22)
  const o=osc('triangle',190);env(o,.25,.1);o.start(t);o.stop(t+.12)}
 if(i%2===0){const n=noise(),q=filt('highpass',7000);n.connect(q);env(q,i%4?.08:.12,.045);n.start(t,Math.random()*.5);n.stop(t+.06)}
 if(i===0){const L=spb*16*.95
  for(const f of CHORDS[bar%4])for(const det of [-5,5]){const o=osc('triangle',f);o.detune.value=det;const q=filt('lowpass',1100);o.connect(q)
   const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+L);q.connect(g).connect(B.g);o.start(t);o.stop(t+L+.05)}}
 if(i===0||i===10){const o=osc('sine',ROOTS[bar%4]);env(o,.55,spb*5);o.start(t);o.stop(t+spb*5+.05)}
}
// ===== Kevin 0.79: Gym 1337 (Tumbovägen 4 bakom ICA). platser.js bygger gymmet och maskinerna (PL.gym säger vid vilken
// maskin man står). E vid en maskin: man ställer sig på rätt plats, kameran går ut till tredjeperson och gubben tränar
// (emote 11–17 i life.js, syns online). Reps räknas medan man håller på. W, S eller mellanslag för att sluta.
const gymS={on:-1,t0:0,reps:0,was:false}
let gymTotal=0;try{gymTotal=+localStorage.getItem('kvd.gymreps')||0}catch(e){}
const gymCap=n=>n[0].toUpperCase()+n.slice(1)
function gymLabel(){
 if(gymS.on>=0)return 'Sluta träna'
 const q=PL.gym?.(P);if(!q||q.spot<0)return ''
 return 'Träna · '+PL.gymSpot(q.spot).name
}
function gymStop(){
 if(gymS.on<0)return
 gymS.on=-1;if(P.emote?.id>=11&&P.emote?.id<=17)P.emote=null
 if(PL.eye!==null)P.eye=true
 try{localStorage.setItem('kvd.gymreps',String(gymTotal))}catch(e){}
}
function gymUse(label){
 if(label==='Sluta träna'){gymStop();return true}
 if(!label.startsWith('Träna · '))return false
 const q=PL.gym?.(P),s=q&&q.spot>=0&&PL.gymSpot(q.spot);if(!s)return false
 P.x=s.x;P.z=s.z;P.a=s.a;P.vx=P.vz=P.walkV=0;P.camA=0;keys={};emoteMenu(false)
 P.emote={id:s.id,t0:performance.now()};gymS.on=q.spot;gymS.t0=performance.now();gymS.reps=0;P.eye=false
 notify(gymCap(s.name)+' · W för att sluta');message=2.4;return true
}
function gymTick(){
 if(gymS.on>=0){
  const s=PL.gymSpot(gymS.on)
  if(!s||!P.park||P.emote?.id!==s.id||keys.KeyW||keys.KeyS||keys.ArrowUp||keys.ArrowDown||keys.Space){gymStop();return}
  const n=Math.floor((performance.now()-gymS.t0)/1000/s.rep)
  if(n>gymS.reps){gymTotal+=n-gymS.reps;gymS.reps=n;if(n%10===0)notify(n+' reps · '+['Bra jobbat!','Snyggt!','Lätt match!','1337!'][(n/10-1)%4]);message=1.6}
 }
 const inne=!!PL.gym?.(P)
 if(inne&&!gymS.was)notify('Välkommen till 1337 Health & Fitness · gå fram till en maskin och tryck E')
 if(!inne&&gymS.was)gymStop()
 gymS.was=inne
}
function gymInfo(){
 if(gymS.on>=0){const s=PL.gymSpot(gymS.on);return 'Gym 1337 · '+gymCap(s.name)+' · '+gymS.reps+' reps · totalt '+gymTotal}
 return PL.gym?.(P)?'Gym 1337 · Health & Fitness · '+gymTotal+' reps totalt':''
}
// Kevin 0.61: det hemliga casinot i det röda garaget (platser.js bygger det, casino.js har spelen).
// Spelen använder samma plånbok (junCash) via KVCASH. Medan ett spel är öppet står man still (P.casino).
globalThis.KVCASH={get:()=>junCash,add:n=>{junCash=Math.max(0,Math.round(junCash+n))}}
const casino={was:false}
function casinoLabel(){const q=PL.casino?.(P);if(q?.zone==='bord')return 'Sätt dig vid blackjackbordet';return q?.zone?'Spela '+KVCASINO.names[q.zone].toLowerCase():''}
function casinoUse(label){
 const q=PL.casino?.(P);if(!q?.zone||label!==casinoLabel())return false
 keys={};P.casino=true;P.vx=P.vz=P.walkV=0;unlockMouse();emoteMenu(false);globalThis.KVP?.close?.()
 if(q.zone==='bord'){KVBJ.onclose=()=>{P.casino=false;keys={};cursorState()};if(!KVBJ.satt(P))P.casino=false;cursorState();return true}   // Filip 0.158: riktigt bord, ingen meny
 KVCASINO.onclose=()=>{P.casino=false;keys={};cursorState()}
 KVCASINO.open(q.zone);cursorState();return true
}
function casinoTick(){
 const inne=!!PL.casino?.(P)
 if(inne&&!casino.was)notify('Välkommen till Kvicksunds hemliga casino · gå fram till ett bord och tryck E')
 casino.was=inne
}
function action(bil){   // bil: bara F-knappens saker, utan bärgningsbilens flak
 if(P.junDown||P.aerial||P.splash||P.shop||P.casino||P.boj)return ''
 {const l=KVJET.label();if(l||P.jet)return l}   // Kevin 0.178
 if(!bil){const l=KONV.label();if(l)return l}   // Kevin 0.208
 if(P.craft)return 'Till Båt-Sam'
 if(!bil&&banKnapp())return KVNPC.on?'Töm racingbanan på bilar':'Släpp ut bilarna på banan'
 if(!bil){const l=CORAL.label()||HANDELSER.label();if(l)return l}   // Oskar 0.192
 {const l=BAT.label();if(l)return l}   // William 0.180
 if(PL.atJunBar(P))return 'Prata med bartendern'   // William 1.05: öl eller Kvicksundsraketen
 {const l=SIXTEN.label(bil)||FYR.label(bil)||OLLEB.label(bil)||GOTE.label(bil);if(l||P.gote)return l}   // Filip 0.176
 if(!bil){const l=RPG.label();if(l)return l}   // Oskar 0.230
 if(FISKE.nara())return 'Prata med Lindström'   // William 0.160
 {const l=FOLK.label();if(l)return l}   // William 0.255
 if(!bil){const l=PAPAJUN.label();if(l)return l}   // William 0.271
 if(!bil){const l=NYFORS.label();if(l)return l}   // Oskar
 {const l=icaLabel();if(l)return l}
 {const l=JOBB.label();if(l)return l}   // Andersson 1.39
 {const l=BOSTAD.label();if(l)return l}   // Oskar 0.184
 {const l=casinoLabel();if(l)return l}
 {const l=KLUBB.label(P);if(l)return l}   // Isak 1.09
 {const l=skjulLabel();if(l)return l}   // Isak 0.67
 {const l=gymLabel();if(l)return l}   // Kevin 0.79
 if(P.park&&!(P.loan&&!P.loan.ride)){const l=PL.label(P);if(l)return l}
 if(P.park&&!P.foot&&globalThis.KVgang?.near(P))return 'Prata med kidsen'   // Isak 0.66
 if((P.park||Math.hypot(P.vx,P.vz)<1&&!P.airTime)&&
    (marinaDistance(1601,638)<32||P.x>1575&&D.course.holes.some(h=>marinaDistance(...h.tee)<14)))return 'Spela golf'
 {const l=VAPEN.label();if(l)return l}   // William 0.240
 {const l=MOT.label();if(l)return l}   // William 0.253
 {const l=BUTIK.label(P);if(l)return l}   // William 0.239: ställen på Navet och stolarna på Azitas
 if(P.park&&globalThis.KVresetSpot&&marinaDistance(...KVresetSpot)<2.2)return 'Tryck på den röda knappen'   // William 0.97
 if(P.park&&P.loan&&marinaDistance(P.loan.park.x,P.loan.park.z)<3.8&&Math.abs(P.level-P.loan.park.level)<1.1)return 'Din egen bil'
 if(!bil){const l=SR.label();if(l)return l}   // William 0.230: street racing
 if(!bil){const l=globalThis.KVBILAR?.label();if(l)return l}   // William 0.229: Bilsalongen
 if(!bil){const l=SKROT.label();if(l)return l}   // Kevin 0.195: bilskroten
 if(!bil){const l=flakLabel();if(l)return l}   // Kevin 0.152
 if(P.passenger)return 'Kliv ur'
 if(P.bus)return KVBUS.list().find(q=>q.id===P.bus.id)?.v<.6?'Kliv av bussen':'Bussen kör'
 if(busNear())return 'Gå på bussen'
 {const R=nearbyRemote();if(R)return R.side>0?'Ta bilen':'Sätt dig bredvid'}   // William 0.87
 if(P.park&&!P.park.gone&&!P.loan&&!P.small&&nearDoor())return 'Kliv in'   // William 0.88: min egen bil
 if(nearbyLeft())return 'Kliv in'   // William 0.82: en bil man har lämnat
 if(nearbyCar())return 'Ta bilen'
 if(P.park||Math.hypot(P.vx,P.vz)>1.1||P.airTime)return ''
 // William 0.73: lastbilens släp. Backa så att lastbilens koppling hamnar vid släpets främre ände, rakt framför släpet.
 if(KVTJANST.drar()){const S=globalThis.KVSLAP
  if(S?.hooked)return 'Koppla loss släpet'
  if(S?.near(P.a))return 'Koppla släpet'}
 return P.small?'':BTR.label()   // William 0.220: båtsläpen
}
// Test the trailer separately from the towing vehicle, including the stern and bow.
// William 0.73: lastbilens kopplade släp på bilens läge (x,z,a): räkna ut var släpet hamnar (samma som towTrailer i world.js)
// och prova punkter längs det mot husen och de fasta sakerna. I luften över dem (hus 6,5 m, annat sin höjd) tar det inte i.
function slapBlocked(x,z,a){
 const B=KVBERG.kor()&&!P.park,S=B?{of:[-TRAIL.hitch,0],tow:KVBERG.tow,mid:TRAIL.mid,half:TRAIL.L}:globalThis.KVSLAP?.olle?{...KVSLAP,of:KVSLAP.of,tow:KVSLAP.tow,hooked:KVSLAP.hooked,mid:TRAIL.mid,half:TRAIL.L}:globalThis.KVSLAP   // Kevin 0.161: även Berglunds släp
 if(!B&&(!S?.hooked||!S.of||P.park||!KVTJANST.drar()))return 0
 const hx=x+cos(a)*S.of[0]-sin(a)*S.of[1],hz=z+sin(a)*S.of[0]+cos(a)*S.of[1]
 let dx=S.tow.x-hx,dz=S.tow.z-hz,d=Math.hypot(dx,dz)||1;dx/=d;dz/=d
 const over=P.clearance||0
 let n=0
 for(let k=2.5;k<=S.mid+S.half-.5;k+=1.6){
  const u=hx+dx*k,v=hz+dz*k,list=grid.get(cell(u,v))
  for(let b of list?.b||[]){
   if(over>b.h)continue
 if((P.airTime||P.onTak)&&b.h===6.5){const t=TAK.at(x,z);if(P.onTak||t!=null&&P.altitude>t-1.3)continue}   // William 0.146: ovanför taket
   let ex=u-b.x,ez=v-b.z,h=Math.max(0,Math.abs(ex*b.c+ez*b.s)-b.w),q=Math.max(0,Math.abs(ez*b.c-ex*b.s)-b.d)
   if(h*h+q*q<1.25*1.25)n+=1.25-Math.sqrt(h*h+q*q)   // hur djupt in punkten är
  }
 }
 return n
}
function trailerBlocked(x,z,a,id){
 let c=cos(a),s=sin(a)
 const lang=P.rig.L/2-.9,br=Math.min(1.35,P.rig.W/2)   // William 0.220: släpen är olika långa
 for(let k of [-1,-.6,-.2,.2,.6,1]){
  let f=k*lang,u=x+c*f,v=z+s*f,r=k===1?br*.88:br,list=grid.get(cell(u,v))
  for(let b of list?.b||[]){
   let dx=u-b.x,dz=v-b.z
   let h=Math.max(0,Math.abs(dx*b.c+dz*b.s)-b.w),k=Math.max(0,Math.abs(dz*b.c-dx*b.s)-b.d)
   if(h*h+k*k<r*r)return true
  }
  for(let b of list?.rail||[]){
   if(Math.abs(deck(D,b.id,u,v)-deck(D,id,u,v))>1.55)continue
   let dx=u-b.x,dz=v-b.z,t=clamp((dx*b.u+dz*b.v)/b.l,0,1)
   if(Math.hypot(dx-b.u*t,dz-b.v*t)<r+.11)return true
  }
 }
 return false
}
function tow(tvinga){
 let r=P.rig
 if(!r.hook||P.park||P.craft)return true
 let x=P.x-2.25*cos(P.a),z=P.z-2.25*sin(P.a)
 let b=Math.atan2(z-r.z,x-r.x)
 let a=P.a+clamp(Math.atan2(sin(b-P.a),cos(b-P.a)),-1.03,1.03)
 x-=r.H*cos(a);z-=r.H*sin(a)
 let delta=Math.atan2(sin(a-r.a),cos(a-r.a))
 let steps=Math.max(1,Math.ceil((Math.hypot(x-r.x,z-r.z)+3*Math.abs(delta))/.42))
 for(let i=1;i<=steps;i++){
  let t=i/steps
  if(!tvinga&&trailerBlocked(r.x+t*(x-r.x),r.z+t*(z-r.z),r.a+t*delta,P.roadId))return false
 }
 Object.assign(r,{x,z,a,id:P.roadId})
 return true
}
function seaGuide(){
 if(marinaDistance(-84.75,-1239.9)<16)return 'Båt-Sam · Sjömack'
 if(P.craft==='Vattenskoter')return P.precise?'Lågfart · '+district():district()
 return district()
}
function moor(){
 let c=P.dock
 if(!c)return
 warp(c.x,c.z,c.a);far=c.far;keys={};clock=0
 notify('Tillbaka vid Båt-Sam')
}
// William 0.88: F är bilknappen (kliv in, ta bilen, sätt dig bredvid, kliv ur), E är för allt annat
// William 0.232: knappen vid racingbanan slår av och på bilarna där, för alla i rummet
const banKnapp=()=>P.park&&!P.splash&&Math.hypot(P.x-BANKNAPP.x,P.z-BANKNAPP.z)<3.2
function banTryck(){KVNPC.on=!KVNPC.on;KVNPC.tryckt=performance.now();globalThis.KVM?.x.send('*','banb',KVNPC.on?'1':'0');notify(KVNPC.on?'Bilarna är på väg ut på banan':'Bilarna kör av banan, den är din')}
const CARL=[...BAT.LABELS,'Kliv av ubåten','Kliv av båten','Kliv in','Kliv i planet','Kliv ur planet','Ta bilen','Sätt dig bredvid','Kliv ur','Din egen bil','Gå på bussen','Kliv av bussen','Bussen kör','Kör vattenskoter','Till Båt-Sam','Sno cykeln','Ta golfbilen','Ta mopeden','Ta traktorn','Ta gokarten']
function carUse(label){
 if(BAT.LABELS.includes(label)){keys={};return BAT.use(label)}   // William 0.180
 if(label===KVJET.LABEL)return KVJET.kliv()
 if(label==='Kliv ur planet')return KVJET.ur()
 if(label==='Kliv av ubåten')return SIXTEN.av()   // Filip 0.197
 if(label==='Kliv av båten')return (P.gote?.olle?OLLEB:GOTE).av()   // Filip 0.176
 if(label==='Kliv ur')return getOut()
 if(label==='Sätt dig bredvid'){const R=nearbyRemote();if(R)return sitBeside(R)}
 if(label==='Ta bilen'){const R=nearbyRemote();if(R)return takeRemote(R);return changeCar(nearbyCar())}
 if(label==='Kliv in'){const e=nearbyLeft();if(P.park&&!P.park.gone&&!P.loan&&nearDoor()&&(!e||parkedDistance()<Math.hypot(P.x-e.x,P.z-e.z)))return climbIn();return enterLeft(e)}
 if(label==='Din egen bil')return changeCar(null)
 if(label==='Kör vattenskoter')return interact(true)
 if(label==='Till Båt-Sam')return moor()
 if(label==='Gå på bussen'){const b=busNear();return b&&boardBus(b)}
 if(label==='Kliv av bussen')return offBus(KVBUS.list().find(q=>q.id===P.bus?.id))
 if(label==='Bussen kör')return notify('Vänta tills bussen stannar vid nästa hållplats')
 PL.use(label,P,takeRide)
}
// det F gör just nu. Står man vid både en dörr och ett fordon tar F fordonet
function bilLabel(){
 const l=action(true);if(CARL.includes(l)||!P.park)return l
 const v=PL.ride(P);if(v)return (v.typ===9?'Rid på ':v.kind===5?'Sno ':'Ta ')+v.name
 const R=nearbyRemote();if(R)return R.side>0?'Ta bilen':'Sätt dig bredvid'
 if(!P.park.gone&&!P.loan&&nearDoor()||nearbyLeft())return 'Kliv in'
 return nearbyCar()?'Ta bilen':l
}
function interact(bil){
 const label=action()
 if(label===KONV.LABEL&&!home){keys={};return KONV.use()}   // Kevin 0.208
 if(!bil&&!home&&banKnapp()&&/racingbanan|på banan/.test(label)){keys={};return banTryck()}
 if(!bil&&CARL.includes(label))return carUse(label)   // knappen på skärmen; E-tangenten går inte hit (se keydown)
 if(home||!label||!$('overlay').hidden)return
 keys={};clock=0
 if(P.craft)return moor()
 if(BTR.use(label))return   // William 0.220
 if(label==='Prata med bartendern'){talk('Bartendern','"Tjo! Vad vill du köpa?"',[{id:'ol',n:'Öl',i:'🍺',pris:45},{id:'raket',n:'Kvicksundsraketen',i:'🍹',pris:junPrice}],q=>buyItem(q,'Bartendern'));return}
 if(label===junOrder){
  // Isak 0.56: raketen hamnar i hotbaren, man dricker den med sifferknappen (drinkRaket)
  const i=giveItem('raket');if(i<0)return
  junCash-=junPrice
  notify('Kvicksundsraketen · −'+junPrice+' kr · '+tangent(i)+' för att dricka');message=2.6
  return
 }
 if(NYFORS.use(label))return
 if(CORAL.use(label)||HANDELSER.use(label))return   // Oskar 0.192
 if(FOLK.use(label)||PAPAJUN.use(label))return   // William 0.255, 0.271
 if(SIXTEN.use(label)||FYR.use(label)||OLLEB.use(label)||GOTE.use(label))return   // Filip 0.176
 if(RPG.use(label))return   // Oskar 0.230
 if(label==='Prata med Lindström')return FISKE.lind()
 if(SR.use(label))return   // William 0.230
 if(globalThis.KVBILAR?.use(label))return   // William 0.229
 if(SKROT.use(label))return   // Kevin 0.195
 if(flakUse(label))return   // Kevin 0.152
 if(icaUse(label)||JOBB.use(label))return
 if(BOSTAD.use(label))return   // Oskar 0.184
 if(label==='Koppla släpet'){const q=KVSLAP.near(P.a);if(q){KVSLAP.take(q);notify('Släpet är kopplat');JOBB.kopplat()}return}
 if(label==='Koppla loss släpet'){JOBB.kopplaLoss();return}
 if(KLUBB.use(label))return   // Isak 1.09
 if(skjulUse(label))return   // Isak 0.67
 if(gymUse(label))return   // Kevin 0.79
 if(label==='Prata med kidsen'){globalThis.KVgang.talk(P);return}
 if(casinoUse(label))return
 if(label==='Spela golf')return openGolf()
 if(label&&label===BUTIK.label(P)){const q=BUTIK.har(P);BUTIK.borja(P,q);return q.typ==='azitas'?salon(true):dress(true,false,q.del)}   // William 0.239
 if(label==='Tryck på den röda knappen'){globalThis.KVM?.x.send('*','reset','');return KVresetWorld()}   // William 0.97
 if(label==='Kliv in')return enterLeft(nearbyLeft())
 if(label==='Kliv ur'&&P.passenger)return getOut()
 if(label==='Gå på bussen'){const b=busNear();if(b)return boardBus(b)}
 if(label==='Kliv av bussen')return offBus(KVBUS.list().find(q=>q.id===P.bus?.id))
 if(label==='Bussen kör')return notify('Vänta tills bussen stannar vid nästa hållplats')
 if(label==='Sätt dig bredvid'){const R=nearbyRemote();if(R)return sitBeside(R)}
 if(label==='Ta bilen'){const R=nearbyRemote();if(R)return takeRemote(R)}
 if(label==='Ta bilen')return changeCar(nearbyCar())
 if(label==='Din egen bil')return changeCar(null)
 if(VAPEN.use(label)||MOT.use(label))return   // William 0.240, 0.253
 if(PL.use(label,P,takeRide))return

}
function sail(dt){
 const jet=P.craft==='Vattenskoter'
 P.precise=!!(keys.ShiftLeft||keys.ShiftRight)
 P.day+=dt
 if(traffic){trafficTick+=dt;if(trafficTick>=.04){advanceTraffic(cars,P,trafficTick,null);trafficTick=0}}
 const oldHeading=P.a
 const fwd=keys.KeyW||keys.ArrowUp,back=keys.KeyS||keys.ArrowDown
 let turn=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 P.gas=!!fwd;P.stop=!!back
 let speed=P.throttle,top=jet?29:22
 const luft=P.bathopp?.luft>.08   // Oskar 0.204: i luften tar varken propeller eller roder
 P.launch=Math.max(0,P.launch-dt)
 // Oskar 0.206: uppe på sanden tar propellern inte. S i en stund: båten kanar ut igen
 const grund=luft||P.launch?0:P.bathopp?.grund||0,fast=grund>.5
 if(grund<.01){P.strandad=P.loss=0;P.lossUt=null}
 else if(grund>.3&&Math.abs(speed)>3&&!P.strandad){P.strandad=2;BAT.plums(P.x,P.z,Math.min(5,Math.abs(speed)*.3))}
 speed+=dt*(luft||fast?0:keys.Space?-speed*4:back?(speed>0?-13:-4):fwd?(jet?10:6.7):0)
 speed*=Math.exp(-dt*(luft?.05:fwd||back?.12:.69))
 if(P.precise&&speed>7.5)speed=Math.max(7.5,speed-dt*21)
 speed=clamp(speed,-4,top)
 if(grund)speed=KVSJO.skrap(speed,grund,dt)
 P.steer+=(turn-P.steer)*(1-Math.exp(-dt*5.7))
 P.a+=P.steer*dt*(luft?.3:1-.9*grund)*(P.precise?.67:1)*(jet?1.83:1.04)*(speed<-.4?-1:1)*(.46+Math.min(.54,Math.abs(speed)*.13))
 let mix=1-Math.exp(-dt*(luft?.6:grund>.1?14:jet?5.8:3.3))
 P.vx+=(cos(P.a)*speed-P.vx)*mix;P.vz+=(sin(P.a)*speed-P.vz)*mix
 let x=P.x+P.vx*dt,z=P.z+P.vz*dt
 const strandad=Math.abs(speed)<.6&&(fast||back&&grund>.015)
 if(strandad){speed=0;P.vx=P.vz=0;x=P.x;z=P.z
  if(P.strandad!==1&&fast){P.strandad=1;notify('Du har fastnat på land · håll S för att ta dig loss');message=4}
  P.loss=back?(P.loss||0)+dt:0}
 // Circle chain across the hull against rotated piers and moored boats.
 const radius=jet?.56:1.09
 let contactNote='Strand eller brygga'
 function blocked(u,v){
  if(rockHit(u,v,radius)){contactNote='Sten';return true}
  if(BAT.krock(u,v,radius)){contactNote='Båt';return true}   // William 0.160, 0.180
  if(KVHAMN.brygga(u,v,radius))return true
  if(bridgeHit(u,v,radius)){contactNote='Brostöd';return true}
  if(Math.abs(u)>=2990||v>=2622||v<=-4280||landStopp(u,v,radius))return true
  if(v< -1092&&v> -1270&&u> -197&&u< -20){
   for(let b of harbor){
    let dx=u-b.x,dz=v-b.z
    let h=Math.max(0,Math.abs(dx*b.c+dz*b.s)-b.w),k=Math.max(0,Math.abs(dz*b.c-dx*b.s)-b.d)
    if(h*h+k*k<radius*radius)return true
   }
  }
  return false
 }
 function contact(x,z,a){
  let dx=(jet?1.12:2.03)*cos(a),dz=(jet?1.12:2.03)*sin(a)
  return blocked(x,z)||blocked(x+dx,z+dz)||blocked(x-dx,z-dz)
 }
 if(strandad&&P.loss>1.1){
  const d=Math.min(4,1.5+(P.loss-1.1)*.9)*dt,i=contact(P.x,P.z,P.a),fri=a=>a!=null&&(i||!contact(P.x+cos(a)*d,P.z+sin(a)*d,P.a))
  if(!fri(P.lossUt)){const l=STRAND.utat(P.x,P.z,P.a,jet?3.3:5.6);P.lossUt=l.find(fri)??l[0]}
  if(P.lossUt!=null){x+=cos(P.lossUt)*d;z+=sin(P.lossUt)*d}
 }
 if(!strandad&&contact(x,z,P.a)){
  if(contact(P.x,P.z,P.a))P.a=oldHeading
  speed=0;P.vx=P.vz=0
 }else{
  P.x=x;P.z=z
 }
 P.bathopp=P.launch||P.winch?null:globalThis.KVSJO?.hopp?.(P.bathopp,P.x,P.z,P.a,jet?3.3:5.6,jet?1.3:2.3,Math.hypot(P.vx,P.vz)*(speed<0?-1:1),dt)||null
 if(P.bathopp?.small>1.6&&!P.bathopp.grund)speed*=1-Math.min(.16,P.bathopp.small*.022)
 P.throttle=speed;P.lean=P.steer*Math.min(.39,Math.abs(speed)*.025)*(jet?1:.4)
}

// William 0.223: för djupt för en bil. Sandkanten och det grunda vattnet närmast stranden går att köra på
const forDjupt=(x,z)=>KM.wet(x,z)&&!PL.walk(x,z)&&!((STRAND.sand(x,z)??-9)>-.5)
function warp(x,z,a){
 if(P.loan&&!P.loan.stolen){originalCar();if(!P.lost)ingenKopia()}leaveRide();P.departed=null
 if(P.dock)far=P.dock.far
 BAT.av();P.gote=null;P.ship=null;P.craft=null;P.dock=null;P.waterStart=null;P.precise=false;P.chart=true;BTR.slapp();P.launch=P.winch=0
 if(P.park)far=P.park.far
 if(P.doorSeq?.mode==='out')far=P.doorSeq.far
 P.doorSeq=null;P.foot=null;P.doorOpen=0
 P.park=null;P.eye=false;trap.time=0;trap.armed=true
 if(P.rag)P.rag.sim.end().blend(1);Object.assign(P,{strand:false,djupt:false,swim:false,simOff:0,rag:null,onTak:false,husTak:false,tapp:null,getup:null,bail:null,kastad:null,tumble:null,kast:null,jumpY:0});Object.assign(P,{x,z,a,airTime:0,clearance:0,altitude:0,vertical:0,peak:0,landed:0,recover:0,aerial:null,vx:0,vz:0,steer:0,slip:false,stop:false,warp:true,yaw:0,grip:0,steerRate:0,wheel:0,shake:0,lean:0,leanRate:0,dive:0,diveRate:0,heave:0,heaveRate:0,bumpPitch:0,bumpPitchRate:0,distance:0,front:0,back:0,lift:0,gas:false,slide:0,grade:0})
 for(let o of cars)if(Math.hypot(o.x-x,o.z-z)<12){o.t=(o.t+65)%o.length;o.place(o)}
 P.under=false;P.onCycle=false
 if(Math.hypot(x-15,z+74)<1)P.arrival=P.day
 road=nearest(x,z,segments,a)
 P.roadId=road&&road.dist<=road.s.w/2+1.6?road.s.id:-1;P.level=deck(D,P.roadId,x,z);P.splash=P.bird=0;P.look=P.orbit=0;P.dragging=false
 score.clear();for(let o of cars)o.pass=null
 if(P.lost&&!P.loan)Object.assign(P,{walkV:0,sideV:0,step:0,camA:0})   // William 0.155: gångfarten måste ha ett startvärde, annars går det inte att gå
 if(P.lost&&!P.loan)P.park=borta()   // Kevin 1.24: är bilen snodd får man inte tillbaka den av att dö eller börja om
 save={x,z,a};message=0;$('note').textContent=''
 if(starts.slice(lakeside,lakeEnd).some(q=>q[1]===x&&q[2]===z)){
  // The actual car remains by the marina even for a start out on the lake.
  P.dock={x:-116,z:-1249,a:PI/2,far:0,level:0,roadId:-1}
  if(P.park?.gone)P.park=null
  P.waterStart=[x,z,a];P.craft='Vattenskoter';P.throttle=0
  P.level=0;P.roadId=-1;road=null;far=0;keys={}
 }
}
// William 0.181: den gröna texten mitt på skärmen är borta. Småprat visas inte alls. Det man måste veta (uppdrag, pengar, hur något
// styrs) står i en liten ruta nere vid hotbaren. Vilka som går med och lämnar står i rutan under pengarna (vem i world.js).
const TYST=/splat|plask!|bommen|gick sönder|^(fågelvy|du tog |till fots|körläge|tillbaka|klev |hoppade ur|du flög av|du dog|föraren  |du stupar|hostar|\*hick|bakisen|du är bakis|"vad fuck|fyllan|svampen har|ruset har|candy trippen|energikick|ahh|mums|släpet tog i|bilen (är rejält|fick)|översikt|följkamera|förstaperson|förarplats|kameran följer|kartans kant|yeah|yippie|nice|haha|du slängde ut|en kall öl|kvicksundsraketen · skål|du satte dig|emote|du käkade|någon körde|musen styr|klicka i spelet|ny frisyr|ombord)/i
function notify(t){message=1.6;$('note').textContent=TYST.test(t)?'':t}
// Kevin: spelet fortsätter köras när man tabbar ut (bara pausknappen/Esc pausar), även när fliken är dold.
// Rör man inte tangentbordet eller musen på 15 sekunder byter kameran till filmiska vinklar runt bilen
// (eller gubben), och knapparna tonas bort. Första knapptryck eller musrörelse tar tillbaka vanliga kameran.
const KVC=(()=>{
 const IDLE=15000,SHOT=7
 let last=performance.now(),active=false,start=0,loopFn=null,pending=false
 // ---- loopen: requestAnimationFrame när fliken syns, en timer i en worker när den är dold
 // (eller när webbläsaren slutar ge bildrutor fast fliken räknas som synlig, t.ex. ett fönster bakom ett annat –
 // viktigt när man spelar tillsammans, annars står ens bil still för de andra)
 let lastFrame=performance.now()
 function next(fn){
  loopFn=fn
  if(document.hidden||pending)return
  pending=true;requestAnimationFrame(t=>{pending=false;lastFrame=performance.now();fn(t)})
 }
 let ticking=false
 function bgTick(){
  const now=performance.now()
  if(!loopFn||ticking||(!document.hidden&&now-lastFrame<250))return
  ticking=true;try{loopFn(now)}finally{ticking=false}
 }
 try{
  const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'],{type:'text/javascript'})))
  w.onmessage=bgTick
 }catch(e){setInterval(bgTick,33)}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&loopFn)next(loopFn)})
 // ---- filmkameran
 const st=document.createElement('style')
 st.textContent='#hud,#tools{transition:opacity .8s}body.kvc-film #hud,body.kvc-film #tools{opacity:0;pointer-events:none}'
 document.head.appendChild(st)
 function wake(){last=performance.now();if(active){active=false;document.body.classList.remove('kvc-film');P.warp=true}}
 for(const ev of ['keydown','pointerdown','wheel','touchstart'])window.addEventListener(ev,wake,{capture:true,passive:true})
 window.addEventListener('pointermove',e=>{if(e.movementX||e.movementY)wake()},{capture:true,passive:true})
 function on(){
  let ok=!home&&$('overlay').hidden&&!P.garage&&!P.aerial&&!P.splash&&!P.doorSeq
  if(!ok){if(active)wake();last=performance.now();return false}
  if(!active&&!globalThis.KVP?.isOpen&&performance.now()-last>IDLE){active=true;start=performance.now();document.body.classList.add('kvc-film')}
  return active
 }
 const V=(x,y,z)=>({x,y,z}),ray=new T.Raycaster(),rv=new T.Vector3(),rd=new T.Vector3()
 // en vinkel: var kameran står och vart den tittar, vid förloppet s (0..1)
 function pose(kind,side,s,Tg,ang,F,H){
  let fx=Math.cos(ang),fz=Math.sin(ang),rx=-fz,rz=fx,px,py,pz,L=Tg,fov=42
  switch(kind){
   case 0:   // lågt snett framifrån, kameran glider åt sidan
    px=Tg.x+fx*5.5+rx*side*(3.6-2.4*s);pz=Tg.z+fz*5.5+rz*side*(3.6-2.4*s);py=Tg.y-.35;fov=40;break
   case 1: { // långsam cirkel runt bilen
    let o=ang+side*(.5+s*1.3);px=Tg.x+Math.cos(o)*7.2;pz=Tg.z+Math.sin(o)*7.2;py=Tg.y+1.5;fov=44;break}
   case 2: { // längs sidan i ögonhöjd, från fronten mot bakänden (högt nog att se över räcken)
    let d=2.8-5.6*s;px=Tg.x+rx*side*5.2+fx*d;pz=Tg.z+rz*side*5.2+fz*d;py=Tg.y+.75
    L=V(Tg.x+fx*d*.45,Tg.y,Tg.z+fz*d*.45);fov=34;break}
   case 3: { // kranåkning uppåt bakifrån
    let o=ang+Math.PI+side*.7;px=Tg.x+Math.cos(o)*9.5;pz=Tg.z+Math.sin(o)*9.5;py=Tg.y+.8+6*s*s*(3-2*s);fov=50;break}
   case 4: { // närbild på framhjulet
    let wx=Tg.x+fx*1.45+rx*side*.9,wz=Tg.z+fz*1.45+rz*side*.9,wy=Tg.y-.3
    if(F){wx=Tg.x;wz=Tg.z;wy=Tg.y}
    let d=1.7-.9*s;px=wx+rx*side*1.9+fx*d;pz=wz+rz*side*1.9+fz*d;py=wy+.05;L=V(wx,wy,wz);fov=38;break}
   default: { // tele bakifrån, långt ifrån
    let o=ang+Math.PI+side*.32,d=17-4*s;px=Tg.x+Math.cos(o)*d;pz=Tg.z+Math.sin(o)*d;py=Tg.y+.55;fov=22}
  }
  return {px,py:Math.max(py,H(px,pz)+.3),pz,L,fov}
 }
 // Kevin 1.40: bara det som finns nära bilen letas igenom (förut hela kartan, och då hackade det till när man stod stilla)
 let naraL=[],naraT=0
 function nara(scene,Tg){
  if(performance.now()-naraT<250)return naraL
  naraT=performance.now()
  return naraL=scene.children.filter(o=>{
   if(!o.visible)return false
   if(o.still){const s=o.boundingSphere||o.geometry.boundingSphere;return !s||Math.hypot(s.center.x-Tg.x,s.center.z-Tg.z)<s.radius+30}
   return !o.isGroup||!o.position.lengthSq()||Math.hypot(o.position.x-Tg.x,o.position.z-Tg.z)<60})
 }
 // står något (en annan bil, ett hus, ett träd) mellan kameran och bilen?
 function blocked(scene,p,Tg){
  rv.set(p.px,p.py,p.pz);rd.set(Tg.x-p.px,Tg.y-p.py,Tg.z-p.pz)
  let d=rd.length();if(d<3)return false
  // trafikbilar: står någon nära linjen mellan kameran och bilen?
  if(P.traffic&&P.cars){
   let ux=rd.x/d,uz=rd.z/d
   for(let o of P.cars){
    let ox=o.x-p.px,oz=o.z-p.pz,along=ox*ux+oz*uz
    if(along<-1.5||along>d-2.4)continue
    if(Math.abs(ox*uz-oz*ux)<2.3)return true
   }
  }
  // båda hållen: ytor syns bara från ena sidan, så ett räcke eller en vägg kan annars missas
  ray.camera||=new T.PerspectiveCamera()   // Kevin 0.198: namnskyltarna (sprites) kräver en kamera, annars kraschar strålen
  const hit=()=>ray.intersectObjects(nara(scene,Tg),true).some(h=>h.object.visible!==false&&!h.object.isSprite)
  rd.normalize();ray.set(rv,rd);ray.near=.2;ray.far=d-2.7
  if(hit())return true
  ray.set(rv.set(Tg.x,Tg.y,Tg.z),rd.negate());ray.near=2.7;ray.far=d-.05
  return hit()
 }
 let plan={k:-1,kind:0,side:1}
 function choose(k,scene,Tg,ang,F,H){
  let pref=k%2?-1:1
  for(let n=0;n<6;n++){
   let kind=(k+n)%6
   for(let side of [pref,-pref]){
    let ok=[0,.5,1].every(s=>!blocked(scene,pose(kind,side,s,Tg,ang,F,H),Tg))
    if(ok)return {k,kind,side}
   }
  }
  return {k,kind:k%6,side:pref}
 }
 function cam(c,P,x,h,z,a,t,dt,H,scene){
  if(!on())return
  let F=P.foot,Tg,ang
  if(F){Tg=V(F.x,(F.y??h)+1,F.z);ang=F.a}else{Tg=V(x,h+.65,z);ang=a}
  let el=(performance.now()-start)/1000,k=Math.floor(el/SHOT),s=(el%SHOT)/SHOT
  if(plan.k!==k||plan.start!==start){plan=scene?choose(k,scene,Tg,ang,F,H):{k,kind:k%6,side:k%2?-1:1};plan.start=start;plan.checked=performance.now()}
  let p=pose(plan.kind,plan.side,s,Tg,ang,F,H)
  // skyms bilen mitt i en vinkel (t.ex. av en trafikbil som kör förbi): klipp till nästa vinkel
  if(scene&&performance.now()-(plan.checked||0)>400){
   plan.checked=performance.now()
   if(blocked(scene,p,Tg)){start-=(SHOT-s*SHOT);plan.k=-1;return cam(c,P,x,h,z,a,t,dt,H,scene)}
  }
  c.near=.12;c.fov=p.fov;c.up.set(0,1,0);c.position.set(p.px,p.py,p.pz);c.lookAt(p.L.x,p.L.y,p.L.z)
 }
 return {next,cam,wake,get active(){return active}}
})()
globalThis.KVC=KVC
// Kevin: skador som går att slå av/på, och att kliva ur bilen och gå runt.
let damageOn=false
P.dmg={front:0,rear:0,left:0,right:0};P.doorOpen=0
function dmgTotal(d=P.dmg){return Math.min(1,(d.front+d.rear+d.left+d.right)/2.2)}
function repair(){P.dmg={front:0,rear:0,left:0,right:0}}
function damageSetting(){option('damage',damageOn,'Skador');if(!damageOn)repair()}
$('damage').onclick=()=>{damageOn=!damageOn;try{localStorage.setItem('kvd.damage',damageOn?'1':'0')}catch(e){}damageSetting()}
damageSetting()
$('done').addEventListener('click',repair)
// Kevin: slumphändelser (t.ex. ett fartyg genom Kvicksundsbron). I ett rum bestämmer bara värden.
let eventsOn=true

const KVEV=globalThis.KVEV={on:eventsOn}
function eventSetting(){option('events',eventsOn,'Slumphändelser');KVEV.on=eventsOn}
$('events').onclick=()=>{eventsOn=!eventsOn;try{localStorage.setItem('kvd.events',eventsOn?'1':'0')}catch(e){}eventSetting()}
eventSetting()
globalThis.KVnote=t=>notify(t)
globalThis.KVDdent=(Q,force,nx,nz)=>{
 if(Q===P&&(P.small===1||P.small===2||P.small===5)&&!P.park&&force>(P.small===2?7.5:5.5))P.kastad={force,vx:P.vx,vz:P.vz}   // William 0.145: slängs av i en hård krock
 if(!damageOn||Q!==P||force<3.2||P.foot)return
 let amt=Math.min(.3,(force-3.2)*.03)*VERK.SKYDD(),c=Math.cos(P.a),s=Math.sin(P.a),fwd=-(c*nx+s*nz),side=-(-s*nx+c*nz),d=P.dmg,before=dmgTotal()
 d.front=Math.min(1,d.front+amt*Math.max(0,fwd));d.rear=Math.min(1,d.rear+amt*Math.max(0,-fwd))
 d.right=Math.min(1,d.right+amt*Math.max(0,side));d.left=Math.min(1,d.left+amt*Math.max(0,-side))
 let after=dmgTotal()
 if(before<.6&&after>=.6)notify('Bilen är rejält kvaddad – Kvickan Customs lagar den')
 else if(before<.25&&after>=.25)notify('Bilen fick en buckla')
}
// Ljus: Dag, Natt, Dygn (standard, 20 min dag + 10 min natt) eller Riktig tid (klockan i Kvicksund)
const lightModes=['day','night','cycle','real'],lightNames={day:'Dag',night:'Natt',cycle:'Dygn 20+10 min',real:'Riktig tid'}
let lightMode='cycle'   // Kevin 0.212: dygn 20+10 är standard
// William 0.232: inga inställningar längre. Trafik och händelser är alltid på, skador och spelgupp av, och ljuset är dygnet 20+10
function timeSetting(){
 globalThis.KVLIGHT=lightMode   // Kevin: sparat ljusläge gäller även om världen byggs efter detta
 if(globalThis.KVT){KVT.mode=lightMode;KVT.real=true}
 const b=$('realtime');b.textContent='Ljus: '+lightNames[lightMode];b.setAttribute('aria-pressed',String(lightMode!=='day'))
}
$('realtime').onclick=()=>{lightMode=lightModes[(lightModes.indexOf(lightMode)+1)%4];try{localStorage.setItem('kvd.light',lightMode)}catch(e){}timeSetting()}
timeSetting()
// William 0.146: krock mellan två bilar, som i ett racingspel. Bilarna har vikt och kontaktpunkten avgör: puttar man på någons
// högra bakdel åker bakdelen åt vänster, den tappar grepp och kan snurra ut. Ingenting är skriptat, allt kommer ur stöten.
const minVikt=()=>KVBERG.kor()||KVTJANST.lastbil(P.loan?.id)?9500:P.loan&&!P.loan.ride?VIKT[(cars[P.loan.id]||{}).kind]||1500:P.small===1?420:P.small===2?230:P.small===3?3200:P.small===4?210:P.small===5?95:[1250,1300,1950,1200,1750,7500,1280,2050,9500,1450][P.model]||1400
function stot(u,o,x,z,a,vx,vz){
 const c=cos(u.a),s=sin(u.a),seg=Math.max(0,u.L-u.W),R=u.W+.95
 let hitBest=null
 for(const arm of [-1.45,-.7,0,.7,1.45]){
  const dx=x+arm*cos(a)-u.x,dz=z+arm*sin(a)-u.z,b=clamp(dx*c+dz*s,-seg,seg),nx=dx-b*c,nz=dz-b*s,d=Math.hypot(nx,nz)
  if(d>=R||d<1e-5)continue
  if(!hitBest||R-d>hitBest.in)hitBest={in:R-d,nx:nx/d,nz:nz/d,arm,b}
 }
 if(!hitBest)return null
 const {nx,nz,arm,b}=hitBest,K=u.o?u.o.knuff:null
 score.crash();if(u.o)o.pass=null
 const left=u.left,kan=!!u.o||!!left,M=u.o?VIKT[u.o.kind]*(u.tr?1.6:1)||1400:u.bus!=null?13000:left?left.m===8||left.traffic===BERG||KVTJANST.lastbil(left.traffic)?9500:left.m===5?7500:1500:u.ride?u.ride.typ===9?520:RIDEVIKT[u.ride.kind]:u.h>2.5?9500:1400,m=minVikt()
 x+=nx*hitBest.in;z+=nz*hitBest.in
 const ovx=K?K.vx:u.o?u.o.speed*c:left?left.vx||0:u.vx||0,ovz=K?K.vz:u.o?u.o.speed*s:left?left.vz||0:u.vz||0,ow=K?K.w:0
 // kontaktpunkten: på den andra bilens sida. r1 och r2 = från varje bils mitt till punkten
 const px=u.x+b*c+nx*u.W,pz=u.z+b*s+nz*u.W,r1x=px-x,r1z=pz-z,r2x=px-u.x,r2z=pz-u.z
 const w1=P.yaw||0,rvx=(vx-w1*r1z)-(ovx-ow*r2z),rvz=(vz+w1*r1x)-(ovz+ow*r2x),vn=rvx*nx+rvz*nz
 if(vn<0){
  const I1=m*2.1,I2=M*Math.max(1.3,u.L*u.L*.33),t1=r1x*nz-r1z*nx,t2=r2x*nz-r2z*nx
  const j=-1.18*vn/(1/m+1/M+t1*t1/I1+t2*t2/I2)
  // friktionen mellan plåtarna drar med sig bilarna längs sidan
  const tx=-nz,tz=nx,vt=rvx*tx+rvz*tz,jt=clamp(-vt/(1/m+1/M),-.22*j,.22*j)
  const Jx=nx*j+tx*jt,Jz=nz*j+tz*jt
  vx+=Jx/m;vz+=Jz/m;P.yaw=clamp(w1+(r1x*Jz-r1z*Jx)/I1,-5,5)
  // tappat grepp: den ände som blev puttad i sidled släpper
  const lat=Math.abs(-sin(a)*nx+cos(a)*nz),tap=Math.min(1,Math.hypot(Jx,Jz)/m/4.5*lat)
  if(tap>.08){const T=P.tapp||(P.tapp={f:0,b:0});if(arm<=0)T.b=Math.max(T.b,tap);if(arm>=0)T.f=Math.max(T.f,tap*.8)}
  if(!o.cool){hit(P,Math.min(-vn,j/m*1.3),nx,nz,arm,true);o.cool=.3}
  const dvx=-Jx/M,dvz=-Jz/M,dw=-(r2x*Jz-r2z*Jx)/I2
  if(u.o&&!u.tr){if(K||Math.hypot(dvx,dvz)>.9||Math.abs(dw)>.35){
    if(SITTER[u.o.kind]&&Math.hypot(dvx,dvz)>3.2)globalThis.KVAV?.kast(cars.indexOf(u.o),clamp(ovx+dvx*.8,-34,34),clamp(ovz+dvz*.8,-34,34),true)   // William 0.225: flyger av
    if(globalThis.KVM?.isGuest)knuffGast(u.o,dvx,dvz,dw);else knuffa(u.o,dvx,dvz,dw)}
   else u.o.speed=clamp(u.o.speed+dvx*c+dvz*s,0,34)}
  else if(left)shoveLeft(left,dvx,dvz,dw)
  else if(u.snut)u.snut.knuff(dvx,dvz,dw)
  else if(u.ride){const v=u.ride,q=Math.min(1,24/(Math.hypot(dvx,dvz)||1));v.vx=(v.vx||0)+dvx*q;v.vz=(v.vz||0)+dvz*q;v.va=clamp((v.va||0)+dw,-6,6);Object.assign(v,{ts:natTid(),mine:true,remote:null,owner:null})}
 }
 return [x,z,[vx,vz]]
}
// gästen i ett rum bestämmer inte över trafiken: värden får stöten och skickar tillbaka vart bilen åkte
const knuffSamlat=new Map()
function knuffGast(o,vx,vz,w){const i=cars.indexOf(o),q=knuffSamlat.get(i)||[0,0,0];q[0]+=vx;q[1]+=vz;q[2]+=w;knuffSamlat.set(i,q)
 if(knuffSamlat.size===1)setTimeout(()=>{for(const [i,q] of knuffSamlat)globalThis.KVM?.x.send('*','knuff',JSON.stringify([i,...q.map(v=>+v.toFixed(2))]));knuffSamlat.clear()},60)}
globalThis.KVknuff=text=>{if(globalThis.KVM?.isGuest)return;try{const [i,vx,vz,w]=JSON.parse(text);if(cars[i]&&[vx,vz,w].every(Number.isFinite))knuffa(cars[i],clamp(vx,-40,40),clamp(vz,-40,40),clamp(w,-5,5))}catch{}}
function update(dt){
 // Gilliniels 0.171: Sluta burna även när föraren lämnar bilen.
 P.burnout=false
 if(P.park||P.airTime||P.craft||P.doorSeq||P.splash)keys.rull=0
 globalThis.KB?.tick(dt)
 if(P.junDown){
  if(P.junDown<=dt){junRespawn();return}
  P.junDown-=dt
  $('junRespawn').disabled=P.junDown>4
  const sec=Math.ceil(P.junDown)
  if($('junSeconds').textContent!==String(sec))$('junSeconds').textContent=sec
  return
 }
 // Filip 0.165: trafiken och världens klocka går vidare medan man sitter i casinot eller på Azitas. Förut stod allt stilla, och för alla i
 // rummet om det var värden som satt där.
 if(P.shop||P.casino){P.day+=dt;if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}};return}
 // Gilliniels 0.50: Effekten följer spelaren även vid bilbyte och tonar ut på slutet.
 drunkTick(dt)
 if(P.splash){
  P.splash+=dt;P.day+=dt
  P.x+=P.vx*dt;P.z+=P.vz*dt;P.vx*=Math.exp(-dt*2.3);P.vz*=Math.exp(-dt*2.3)
  if(P.splash>2.25){tillbaka();repair()}
  return
 }
 if(P.aerial){
  // Kevin: WASD flyger åt det håll kameran tittar, även när musen har vridit den (P.orbit)
  const A=P.aerial,size=A[2]||47,ang=(A[3]||0)+(P.orbit||0)
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)
  let up=(keys.KeyE?1:0)-(keys.KeyQ?1:0),step=(18+size*1.1)*(keys.ShiftLeft||keys.ShiftRight?3:1)*dt
  A[0]=clamp(A[0]+step*(-f*Math.cos(ang)+side*Math.sin(ang)),KM.x0,KM.x0+KM.W)
  A[1]=clamp(A[1]+step*(-f*Math.sin(ang)-side*Math.cos(ang)),KM.z0,KM.z0+KM.H)
  if(up)P.zoom=clamp((P.zoom||1)*Math.exp(up*dt*1.3),.31,12)
  // Kevin: trafiken fortsätter köra medan man tittar i fågelvyn
  if(traffic){trafficTick+=dt;if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}}
  P.day+=dt;P.gas=false;P.slip=false;return
 }
 // Kevin: kameran stannar där man tittade tills man börjar köra, sedan glider den mjukt tillbaka bakom bilen
 const camGo=clamp((Math.hypot(P.vx||0,P.vz||0)-1.2)/4,0,1)
 if(!P.dragging&&camGo>0){
  const k=Math.exp(-dt*(far===2?6.6:5.7)*camGo);P.look*=k;P.orbit*=k
 }
 shipCarry();BTR.tick(dt);BAT.tick(dt)
 if(P.doorSeq)return doorTick(dt)
 if(P.craft)return sail(dt)
 if(P.ship&&!P.park)return shipDrive(dt)
 if(!SR.aktiv){if(!P.park&&fastnat(dt))return   // William 0.230: under ett race sköter streetrace.js det (R = senaste porten)
 slappLanat()}
 if(P.park)return walkTick(dt)
 if(P.loan&&P.departed&&P.day-P.departed.at<.82){P.day+=dt;return}
 if(P.kastad){throwOff();return}
 if(P.flak&&P.model===5&&!P.loan)return flakStill(dt)   // Kevin 0.152: bärgningsbilen står still när flaket är nere
 bumpPlayers()   // William 0.89
 vitalsTick(dt,false)
 let oldX=P.x,oldZ=P.z,oldA=P.a
 let {x,z,a,vx,vz}=P,list=grid.get(cell(x,z)),r=nearest(x,z,list?.r||[],a,P.level,P.absY)
 if(!r&&P.level<1.6)r=nearest(x,z,list?.r||[],a,0)
 // Isak 0.50: gång- och cykelbanan. Bilen följer cykelbanan när den står på den och ingen väg på samma höjd är under
 // bilen, när cykelbanan ligger högre än vägen (cykelbron går över vägen), eller när bilen redan kör på cykelbanan
 // (så att den inte hoppar över till vägbron precis bredvid).
 const cyc=nearest(x,z,list?.c||[],a,P.level,P.absY)
 if(cyc&&cyc.dist<cyc.s.w/2+1.2&&(!r||P.onCycle||r.dist>r.s.w/2+.3||deck(D,cyc.s.id,x,z)>deck(D,r.s.id,x,z)+.5))r=cyc
 let sub=passageHere(x,z)?subway(D,x,z):null
 if(!sub||sub.dist>4)P.under=false
 else if(sub.depth<.37&&sub.dist<2.8)P.under=true
 if(P.under){
  let dir=sub.angle+(cos(a-sub.angle)<0?PI:0)
  r={...sub,a:dir,s:{id:-2,w:5.72,name:'Grilltunneln',limit:0}}
  if(sub.depth<.02&&sub.dist>2.3)P.under=false
 }
 const wasCycle=P.onCycle,fallFrom=P.level
 if(r&&r.dist<r.s.w*.5+1.6)P.roadId=r.s.id
 else if(P.level<.4||wasCycle)P.roadId=-1
 P.onCycle=!!r?.s.cycle&&P.roadId===r.s.id
 P.level=deck(D,P.roadId,x,z);P.absY=heightAt(D,x,z)+P.level
 // Isak 0.50: kör man av kanten på en upphöjd cykelbana faller bilen ner i stället för att sväva kvar
 if(wasCycle&&!P.onCycle&&fallFrom-P.level>.6&&!P.airTime){P.airTime=.001;P.altitude=heightAt(D,x,z)+fallFrom;P.vertical=0;P.peak=0}
 // Klaffarna på Kvicksundsbron: ramp när de är lite uppe, vägg när de är helt uppe, vatten i öppningen
 const liftAt=(u,v)=>{const l=globalThis.KB?.lift(u,v);return l==null?0:typeof l==='number'?l:l.h}
 let Y=(u,v)=>roadHeight(D,P.roadId,u,v)+liftAt(u,v)
 // William 0.146: i luften över ett hus, eller redan uppe på taket: taket är marken
 if(P.airTime||P.onTak){const g0=Y;Y=(u,v)=>{const y=g0(u,v),t=TAK.at(u,v);return t!=null&&t>y+.5&&P.altitude>t-1.3?t:y}}
 {const on=!!(P.airTime||P.onTak)&&(t=>t!=null&&t>roadHeight(D,P.roadId,x,z)+.5&&P.altitude>t-1.3)(TAK.at(x,z))
  if(P.onTak&&!on&&!P.airTime){P.airTime=.001;P.vertical=0;P.peak=0;P.launchPitch=0;P.clearance=Math.max(0,P.altitude-Y(x,z))}   // körde ut över takkanten
  P.onTak=on}
 road=r
 let track=r&&r.dist<=r.s.w*.5+.8
 let grass=track||parking(x,z)?0:r?clamp((r.dist-r.s.w*.5-.8)/3,0,1):1
 if(P.small===1&&x>1580&&x<2365&&z>360&&z<1070)grass*=.26
 if(grass>.3&&jord(x,z))grass=.3   // Kevin 1.43: speedwaybanornas jord bromsar mindre än gräs, men är hal
 if(P.onTak)grass=0
 let grade=(Y(x+cos(a)*3,z+sin(a)*3)-Y(x-cos(a)*3,z-sin(a)*3))/6
 let drag=(r?.s.dirt?.092:0)+grass*.38
 if(P.onTak)grade=clamp(grade,-1,1)
 ;[a,vx,vz]=controls(P,deadUntil?{Space:true}:keys,dt,grade,drag,grass)
 if(P.kast){const K=P.kast;K.t+=dt;const u=K.t/K.T
  if(u>=1||P.airTime>0&&!P.tumble)P.kast=null
  else{const k=1-u,m=clamp((u-.12)/.4,0,1),dx=K.sx*(1-m)+K.fx*m,dz=K.sz*(1-m)+K.fz*m,l=Math.hypot(dx,dz)||1,v=K.v*(1-.45*u);vx=dx/l*v;vz=dz/l*v;a+=K.w*k*dt;P.yaw=K.w*k*.6}}
 if(P.onTak&&!P.airTime){const e=.8,sx=clamp((Y(x+e,z)-Y(x-e,z))/(2*e),-1.2,1.2),sz=clamp((Y(x,z+e)-Y(x,z-e))/(2*e),-1.2,1.2),l=Math.hypot(sx,sz),k=l>.2?9.81*(1-.2/l)*dt:0;vx-=sx*k;vz-=sz*k}   // glider på branta tak
 if(P.rig.hook){
  let s=Math.hypot(vx,vz),k=Math.min(1,(vx*cos(a)+vz*sin(a)<0?4.7:23)/Math.max(.01,s))
  vx*=k;vz*=k
  if(Math.abs(x+133)<4&&z>=-1238.5&&vz>0){vx=vz=0;P.yaw=0}
 }
 let speed=Math.hypot(vx,vz)
 suspension(P,dt,humps?D.allBumps:D.realBumps,Math.max(grass,r?.s.dirt?.48:0))
 P.day+=dt
 if(traffic){
  trafficTick+=dt
  if(trafficTick>=.025){advanceTraffic(cars,P,trafficTick,humps?D.allBumps:D.realBumps);trafficTick=0}
 }
 x+=vx*dt;z+=vz*dt
 // William 0.235: ingen studs bakåt. Kraften framåt finns kvar: bilen vrids runt det den slår i och glider vidare åt sidan.
 // smal = 1 för stolpar, träd och runda stenar, .4 för väggar och räcken
 function repel(nx,nz,over,arm=0,smal=.4,racke=false){
  x+=nx*over;z+=nz*over;const impact=vx*nx+vz*nz;if(impact>=0)return
  const F=-impact;if(F>1.5)score.crash()
  hit(P,F,nx,nz,arm,false,racke);vx-=nx*impact*1.04;vz-=nz*impact*1.04
  if(F>4&&arm&&!P.under&&!P.kast){
   const tx=-nz,tz=nx,vt=vx*tx+vz*tz,sida=Math.abs(vt)>.6?Math.sign(vt):P.steer&&Math.abs(P.steer)>.1?Math.sign(P.steer)*Math.sign(-tx*sin(a)+tz*cos(a)||1):Math.random()<.5?-1:1
   const rakt=Math.abs(nx*cos(a)+nz*sin(a)),q=F*rakt*smal   // rakt: bara när nosen eller bakdelen tar smällen
   // P.kast: en kort stund styr smällen bilen i stället för däcken. Först åt sidan, sedan runt hindret och framåt igen
   if(q>2.5){const sp=Math.hypot(vx,vz),fart=Math.min(24,Math.hypot(vt,F*rakt*(smal===1?.6:.28))),r=Math.hypot(vx-nx*F,vz-nz*F)||1
    P.kast={t:0,T:clamp(.3+q*.036,.35,1.15),v:fart,sx:tx*sida,sz:tz*sida,fx:smal===1?(vx-nx*F)/r:tx*sida,fz:smal===1?(vz-nz*F)/r:tz*sida,
     w:-Math.sign(-tx*sin(a)+tz*cos(a))*sida*Math.sign(arm)*Math.min(5.4,1.1+q*.19)}
    P.tapp={f:Math.max(P.tapp?.f||0,Math.min(.9,q/12)),b:Math.max(P.tapp?.b||0,Math.min(1,q/11))}}
  }}
 if(sub&&sub.depth>.12){
  for(let f of [-1.12,1.12,0]){
   let X=x+cos(a)*f,Z=z+sin(a)*f,p=subway(D,X,Z)
   if(p.depth<.08||p.dist<.001)continue
   let over=P.under?p.dist-1.84:3.72-p.dist
   if(over>0&&(P.under||p.depth>1&&openCut(p))){
    let m=(P.under?1:-1)/p.dist
    repel((p.x-X)*m,(p.z-Z)*m,over,f)
   }
  }
 }
 // Capsules against mapped rails. Height prevents collisions under bridges.
 // Vägräcken är bara ca 0,9 m höga: i luften ovanför dem flyger bilen över
 const over=P.clearance||0
 const onPath=(u,v)=>(list?.c||[]).some(s=>{const t=clamp(((u-s.x)*s.u+(v-s.z)*s.v)/s.l,0,1);return Math.hypot(u-s.x-t*s.u,v-s.z-t*s.v)<1.6})
 for(let bar of list?.rail||[]){
  if(Math.abs(deck(D,bar.id,x,z)-P.level)>1.55||over>.9&&!P.tumble)continue   // William 0.255: bara riktiga hopp går över räcket, inte en bil som har fått en smäll
  for(let f of [-1.23,1.23,0]){
   let dx=x+f*cos(a)-bar.x,dz=z+f*sin(a)-bar.z,t=clamp((dx*bar.u+dz*bar.v)/bar.l,0,1)
   // Isak 0.50: på cykelbanan krockar bilen inte med räcken som ligger mitt på cykelbanan
   // (i kartdatan hör cykelbrons räcken ibland till vägen bredvid, till exempel vid Trafikplatsen)
   if(P.onCycle&&onPath(bar.x+bar.u*t,bar.z+bar.v*t))continue
   dx-=bar.u*t;dz-=bar.v*t
   let d=Math.hypot(dx,dz),radius=.97*P.spec[10]+.105
   if(d<radius&&d>.0001)repel(dx/d,dz/d,radius-d,f,.4,true)
  }
 }
 if((over<=.9||P.tumble)&&(P.level>.65||PL.railed(r?.s.id))&&r&&r.dist>r.s.w*.5-.91&&r.dist<r.s.w*.5+2&&!D.junctions.some(([X,Z,g])=>Math.hypot(X-x,Z-z)<g)){
  let dx=r.x-x,dz=r.z-z,d=Math.hypot(dx,dz)
  if(d>r.s.w*.5-.91)repel(dx/d,dz/d,d-r.s.w*.5+.91,0,.4,true)
 }
 // William 0.218: skyltar och buskar går sönder, lyktstolpar och små träd står emot tills man kör riktigt fort
 let kross;[vx,vz,kross]=MACK.iHal(x,z)?[vx,vz,[]]:KR.kor(P,x,z,a,vx,vz)
 for(const g of kross)for(const i of [-1.23*P.spec[8],0,1.23*P.spec[8]]){const dx=x+i*cos(a)-g.x,dz=z+i*sin(a)-g.z,d=Math.hypot(dx,dz),R=g.r+.9*P.spec[10];if(d<R&&d>.001)repel(dx/d,dz/d,R-d,i,1)}
 const slapBox=(globalThis.KVSLAP?.boxes||[]).filter(b=>Math.abs(x-b.x)<16&&Math.abs(z-b.z)<16)   // William 0.73: parkerat släp (Kevin 1.16: alla fyra)
  .map(b=>KVTJANST.lastbil(P.loan?.id)&&b.w===TRAIL.L&&cos(P.a-b.b)>.9&&Math.abs((z-b.z)*b.c-(x-b.x)*b.s)<1.3&&(x-b.x)*b.c+(z-b.z)*b.s>5.6?{...b,x:b.x-b.c*1.25,z:b.z-b.s*1.25,w:b.w-1.25}:b)   // William 0.169: dragbilen får backa in under släpets framkant
 {const TL=trainLeaf();if(TL&&Math.abs(x-TL.x)<45&&Math.abs(z-TL.z)<45)slapBox.push(TL)}   // William 0.96: tågbrons klaff när den är uppe
 {const B=icaPot();if(B&&Math.abs(x-B.x)<14&&Math.abs(z-B.z)<14)slapBox.push(B)}   // William 1.00: blomkrukan vid ICA
 for(let b of (list?.b||[]).concat(slapBox)){
 if(over>b.h&&!(P.tumble&&b.h<2)||b.hopp&&HAST.pa(P)||MACK.borta&&MACK.ar(b))continue
 for(let i of [-1.23*P.spec[8],1.23*P.spec[8]]){
 let dx=x+i*cos(a)-b.x,dz=z+i*sin(a)-b.z,u=dx*b.c+dz*b.s,v=dz*b.c-dx*b.s
 if(b.r){const d=Math.hypot(dx,dz),R=b.r+.9*P.spec[10];if(d<R&&d>.001)repel(dx/d,dz/d,R-d,i,1);continue}
 let extra=.94*P.spec[10],du=b.w+extra-Math.abs(u),dv=b.d+extra-Math.abs(v)
 if(du>0&&dv>0){
 const nx=du<dv?b.c*Math.sign(u):-b.s*Math.sign(v),nz=du<dv?b.s*Math.sign(u):b.c*Math.sign(v)
 if(-(vx*nx+vz*nz)>MACK.FART&&MACK.ar(b))MACK.antand()
 repel(nx,nz,Math.min(du,dv),i,Math.max(b.w,b.d)<.9?1:.4,b.h<2&&Math.max(b.w,b.d)>.9)}}}
 // William 0.220: båtsläpen som står, och de som andra drar
 if(!(P.clearance>1.6))for(const i of [-1.4,0,1.4]){const q=BTR.stot(x+i*cos(a),z+i*sin(a),P.level,.85);if(q)repel(q[0],q[1],q[2],i)}
 if(P.loan&&Math.abs(P.level-P.loan.park.level)<1.55){
  let q=P.loan.park
  for(let i of [-1.23,0,1.23])for(let f of [-1.23,0,1.23]){
   let dx=x+i*cos(a)-q.x-f*cos(q.a),dz=z+i*sin(a)-q.z-f*sin(q.a),d=Math.hypot(dx,dz)
   if(d>.001&&d<1.88)repel(dx/d,dz/d,1.88-d,i)
  }
 }
 // William 0.79: trafiken och de andra spelarnas bilar. Varje del är en egen låda: bilen, bussen, moppen,
 // lastbilen och släpet var för sig. Bussar och lastbilar är tunga och tappar nästan ingen fart.
 for(const u of rideBoxes()){
  const o=u.o||u
  if(Math.abs(x-u.x)>u.L+4||Math.abs(z-u.z)>u.L+4||P.clearance>u.h+.2)continue
  if(u.o&&Math.abs(deck(D,trafficRoad(u.o),x,z)-P.level)>1.65)continue
  if(u.bus!=null&&Math.abs(u.bus-P.level)>1.65)continue
  const [nx,nz,vv]=stot(u,o,x,z,a,vx,vz)||[]
  if(nx==null)continue
  x=nx;z=nz;[vx,vz]=vv
 }
 // Tåget: vagnarna går inte att köra igenom. Bilen studsar av och får med sig lite av tågets fart.
 {const t=trainHit(x,z,1.1);if(t&&!(P.clearance>4)){const sp=Math.hypot(vx,vz),rel=(vx-t.cx*t.v)*t.nx+(vz-t.cz*t.v)*t.nz
  if(sp>5||t.v>3){score.crash();hit(P,Math.max(sp,t.v)*.5,t.nx,t.nz,0)}
  x=oldX;z=oldZ;if(trainHit(x,z,1.1)){x+=t.nx*.6;z+=t.nz*.6}
  if(rel<0){vx-=rel*1.3*t.nx;vz-=rel*1.3*t.nz}vx+=t.cx*t.v*.35;vz+=t.cz*t.v*.35}}
 // Hopprampen på Piren: ut över den höga kanten i fart så flyger bilen iväg med rampens lutning
 {const was=PL.ramp?.(oldX,oldZ),sp=Math.hypot(vx,vz)
  if(was&&!P.airTime&&sp>8&&was.f>was.w*.5&&vx*was.c+vz*was.s>sp*.6&&!PL.ramp(x,z)){
   P.airTime=.001;P.altitude=Y(oldX,oldZ);P.vertical=Math.min(was.max||17,sp*Math.tan(was.ang));P.launchPitch=was.ang;P.peak=0;if(was.hopp)benchJump.h=8;else benchJump.t=5
  }}
 // Kvicksundsbrons klaffar
 {const KBb=globalThis.KB,was=KBb?.leafInfo?.(oldX,oldZ),now=KBb?.leafInfo?.(x,z),sp=Math.hypot(vx,vz)
  if(was&&!was.gap&&!was.wall&&!P.airTime&&sp>8&&(!now||now.gap)&&was.h>.05){
   // ut över kanten på en flack klaff: bilen hoppar iväg med klaffens lutning
   P.airTime=.001;P.altitude=Y(oldX,oldZ);P.vertical=Math.min(15,sp*Math.tan(was.ang));P.launchPitch=was.ang;P.peak=0
  }else if(was&&was.wall&&!(P.clearance>.5)){
   // klaffen reser sig under bilen: den glider tillbaka ner mot vägen
   x=oldX+was.hx*.25;z=oldZ+was.hz*.25;vx=was.hx*Math.max(4,sp*.3);vz=was.hz*Math.max(4,sp*.3)
  }else if(now&&!now.gap&&(now.wall&&!(P.clearance>now.h)||P.airTime>0&&P.altitude<Y(x,z)-.8)){
   // rakt in i en brant klaff, eller i luften in i klaffen på andra sidan: studsa tillbaka
   if(sp>6){score.crash();hit(P,sp*.5,-cos(a),-sin(a),0)}
   x=oldX;z=oldZ;vx*=-.25;vz*=-.25
  }}
 Object.assign(P,{x,z,a,vx,vz})
 // William 0.181: tar släpet i något bromsar det, men man sitter aldrig fast. Gasar man drar man loss det sakta.
 const segt=()=>{const v=Math.hypot(P.vx,P.vz),k=v>2.4?Math.max(2.4,v*Math.exp(-dt*9))/v:1;if(v>7)score.crash()
  Object.assign(P,{x:oldX+(P.x-oldX)*Math.min(1,k),z:oldZ+(P.z-oldZ)*Math.min(1,k),vx:P.vx*k,vz:P.vz*k});x=P.x;z=P.z}
 if(!tow()){segt();tow(true)}
 // William 0.73: lastbilens kopplade släp kan inte köra igenom hus och fasta saker
 if(slapBlocked(x,z,a)>slapBlocked(oldX,oldZ,oldA))segt()
 P.rig.level=deck(D,P.rig.id,P.rig.x,P.rig.z)
 // Kevin 0.64: Coral Ivory. Kommer bilen flygande in över lastdäcket är man ombord, annars slår den i skrovet.
 if(globalThis.KVS?.on(P.x,P.z)){
  const [f]=KVS.local(P.x,P.z)
  if(P.airTime>0&&P.altitude>KVS.DECK+(P.vertical<0?8:4))return flight(P,dt,Y)   // högt över båten: flyger förbi
  if(P.airTime>0&&P.altitude>KVS.DECK-1.4&&f>KVS.FREE[0]&&f<KVS.FREE[1]&&!P.rig.hook){P.ship=KVS.pose();notify('Ombord på Coral Ivory!');globalThis.KVach?.('coral');return}
  const h=Math.hypot(P.vx,P.vz);if(h>3){score.crash();hit(P,Math.min(14,h*.6),-cos(P.a),-sin(P.a),0)}
  P.x=oldX;P.z=oldZ;P.vx*=-.25;P.vz*=-.25
 }
 flight(P,dt,Y);tumbling(P,dt)
 // Stegring på moppen: håll in vänster Shift i fart så lyfter framhjulet (Ctrl går inte, Ctrl+W stänger fliken)
 {const want=P.small===2&&!P.park&&!P.airTime&&keys.ShiftLeft&&speed>1.5?Math.min(1.05,.5+speed*.045):0,w=P.wheelie||0
  P.wheelie=w+(want-w)*(1-Math.exp(-dt*(want>w?2.6:4.5)));if(P.wheelie<.002)P.wheelie=0}
 radarCheck(oldX,oldZ,dt)
 if(POANG)score.tick(P,traffic?cars:[],dt,track&&!P.airTime&&!r.s.dirt,D)
 if(P.bird>0){
  P.bird+=dt
  if(P.bird>1.17&&!P.flap){P.flap=true;P.shake=Math.max(P.shake,.75)}
  if(P.bird>2.75)P.bird=0
 }else if(false&&P.day>=P.nextBird&&speed>15&&track&&P.level<.3){   // William 0.232: ingen fågel kraschar in i rutan längre
  P.nextBird=P.day+96+Math.random()*65;P.flap=false;P.bird=.001
 }
 if(track&&!P.airTime&&!P.under&&P.level<.2&&r.dist<r.s.w*.35&&!r.s.bridge&&speed>2)save={x:r.x,z:r.z,a:r.a}
 if(KM.edge(x,z)){tillbaka();notify('Kartans kant')}
 else if(globalThis.KB?.gap(x,z)&&!(P.clearance>.4)){
  P.splash=.001;P.yta=0;P.entry=Y(x,z);P.gas=P.slip=false;score.crash();notify('Plask! Bron var öppen')
 }
 // Strandkanten är fast sand: hjulen får doppas i vattnet, plask först när hela bilen är ute i vattnet
 // golv ovanför vattnet (piren, tågbron, bryggor) räknas inte som vatten
 else if(!track&&!(P.clearance>.4)&&forDjupt(x,z)&&[[2.2,0],[-2.2,0],[0,1.6],[0,-1.6]].every(([f,r])=>forDjupt(x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r))){
  P.splash=.001;P.yta=D.yta(x,z);P.entry=Y(x,z)+P.clearance;P.gas=P.slip=false;score.crash();notify('Plask!')
 }
}
KM.hus=[...outlines,...D.houses.filter(o=>o.open&&!o.gone||o.hem)]   // William 0.182: husen på stora kartan
let map=document.createElement('canvas');map.width=Math.ceil(KM.W*KM.ms);map.height=Math.ceil(KM.H*KM.ms)
const ctx=map.getContext('2d')
// William 0.99: kartan som GTA 5:s radar: mörkgrått land, grå vägar, dov blå sjö, mörkgröna skogar och mörka hus
const MC={water:'#35546f',land:'#2e3337',wood:'#2c4632',meadow:'#3b5638',field:'#45573a',sand:'#8f8565',park:'#3a3f43',house:'#454b50',open:'#5d646a',rail:'#1a1d1f',main:'#c3c7ca',road:'#8b9096',dirt:'#a3a08f'}
ctx.scale(KM.ms,KM.ms);ctx.translate(-KM.x0,-KM.z0);ctx.fillStyle=MC.water;ctx.fillRect(KM.x0,KM.z0,KM.W,KM.H)
function path(p,c,w=0){ctx.beginPath();for(let [x,z] of p)ctx.lineTo(x,z);if(w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}}
for(let p of D.land)path(p,MC.land)
KM.land(ctx,path)
ctx.fillStyle=MC.wood
KM.woods(ctx)
for(let p of D.meadows||[])path(p,MC.meadow)
for(let p of D.fields)path(p,MC.field)
for(let [p,k] of D.golf)path(p,['#4f8a4f','#66a85a','#8fd26a',MC.water,'#e0cd94','#7ec667'][k])
path([[1624,646],[1828,649],[1836,733],[1624,739]],'#7fb35a')
for(let p of D.sand)path(p,MC.sand)
path(D.pier,'#e7ede3',3)
for(let [x,z,X,Z] of D.marina.docks)path([[x,z],[X,Z]],'#f7e0b0',3)
for(let p of D.parks)path(p,MC.park)
// Isak 0.54: hus man kan gå in i (open) syns också på kartan
for(let [x,z,w,d,a,type] of [...outlines,...D.houses.filter(o=>o.open&&!o.gone||o.hem)]){ctx.save();ctx.translate(x,z);ctx.rotate(a);ctx.fillStyle=type===1||type>=10?MC.open:MC.house;ctx.fillRect(-w/2,-d/2,w,d);ctx.restore()}
for(let p of D.rail)path(p,MC.rail,6)
for(let [p,w,n,m,d] of D.roads)path(p,m?MC.main:d?MC.dirt:MC.road,m?16:d?5:9)
// William 0.90: platser på kartan med små symboler
// William 0.99: egna ritade symboler som i GTA 5 (vita med svart kant): korg, öl, skola, båt, kyrka, flagga, hantel, tröja, sax, tennis
const POIS=[['basket',60,-146,'ICA'],['beer',65.6,-210,'Piren'],['school',929,193,'Tegelvikens skola'],['boat',-197,-1355,'Båt-Sam'],
 ['shirt',100.9,-56.9,'Navet'],['scissors',101.3,-67.2,'Azitas Salong'],['tennis',145,-200.6,'Kvicksund Padel'],['tennis',-346.5,-1581,'Tommens tennisplan'],
 ['church',1073,2675,'Tumbo kyrka'],['church',86,-55.5,'Kyrkan'],['golf',1601,638,'Golfbanan']]
POIS.push(['fishrod',KVLIND.x,KVLIND.z,'Lindströms fiske'],['boat',-78,-196,'Småbåtshamnen'],['boat',...GOTE.BRYGGA,'Götes fiskebåt'],['boat',...OLLEB.BRYGGA,'Olles båt'])   // William 0.160
POIS.push(['taxi',TAXI.x,TAXI.z,'Taxistationen'],['lastbil',AKERI.x,AKERI.z,'Olles åkeri'])   // William 0.181
POIS.push(['flagga',RACEPLATS.x,RACEPLATS.z,'Street racing'])   // William 0.230
POIS.push(['bilhall',...BILHALL.port,'Bilsalongen'])   // William 0.229
if(KVSKROT.plats)POIS.push(['skrot',KVSKROT.plats.x,KVSKROT.plats.z,'Bilskroten'])   // Kevin 0.195
POIS.push(['basketboll',1050,268.5,'Basketplanen'])   // William 0.270
POIS.push(['vapen',...VAPEN.at(0,0),'Vapenhandlaren'])   // William 0.252
if(globalThis.KVGAR)POIS.push(['garage',KVGAR.x,KVGAR.z,'Kvickan Customs'])
{const h=D.houses.find(o=>o[5]===20);if(h)POIS.push(['gym',h[0],h[1],'Gymmet'])}
// Varje symbol ritas i en ruta -1..1. Först en tjock svart kant, sedan vitt ovanpå, som GTA:s ikoner.
const GLYPH={
 basketboll(c){c.save();c.beginPath();c.arc(0,0,.82,0,2*PI);c.fill();if(c.fillStyle==='#ffffff'){c.fillStyle='#ff8a2a';c.beginPath();c.arc(0,0,.72,0,2*PI);c.fill();c.strokeStyle='#0b0d0f';c.lineWidth=.11;c.beginPath();c.moveTo(-.72,0);c.lineTo(.72,0);c.moveTo(0,-.72);c.lineTo(0,.72);c.stroke();for(const s of [-1,1]){c.beginPath();c.arc(s*.95,0,.62,s<0?-.85:PI-.85,s<0?.85:PI+.85);c.stroke()}}c.restore()},   // William 0.270
 vapen(c){c.beginPath();c.moveTo(-.95,-.6);c.lineTo(.8,-.6);c.lineTo(.95,-.42);c.lineTo(.95,-.12);c.lineTo(.62,-.08);c.lineTo(.86,.78);c.lineTo(.3,.78);c.lineTo(.1,.12);c.lineTo(-.95,.0);c.closePath();c.fill();c.lineWidth=.1;c.beginPath();c.arc(-.06,.18,.2,-.3,PI+.2);c.stroke()},   // William 0.252: pistolen
 hus(c){c.beginPath();c.moveTo(-.9,-.05);c.lineTo(0,-.85);c.lineTo(.9,-.05);c.lineTo(.62,-.05);c.lineTo(.62,.8);c.lineTo(-.62,.8);c.lineTo(-.62,-.05);c.closePath();c.fill()},
 basket(c){c.beginPath();c.moveTo(-.8,-.15);c.lineTo(.8,-.15);c.lineTo(.55,.75);c.lineTo(-.55,.75);c.closePath();c.fill()
  c.beginPath();c.arc(0,-.2,.5,PI,0);c.stroke()},
 beer(c){c.fillRect(-.5,-.45,.75,1.2);c.beginPath();c.arc(-.12,-.5,.42,PI,0);c.fill();c.lineWidth=.2;c.beginPath();c.arc(.3,.15,.3,-PI/2,PI/2);c.stroke()},
 school(c){c.beginPath();c.moveTo(-.95,-.25);c.lineTo(0,-.7);c.lineTo(.95,-.25);c.lineTo(0,.2);c.closePath();c.fill()
  c.beginPath();c.moveTo(-.55,0);c.lineTo(-.55,.5);c.quadraticCurveTo(0,.85,.55,.5);c.lineTo(.55,0);c.fill();c.lineWidth=.12;c.beginPath();c.moveTo(.8,-.25);c.lineTo(.8,.5);c.stroke()},
 boat(c){c.beginPath();c.moveTo(-.9,.25);c.lineTo(.9,.25);c.lineTo(.55,.75);c.lineTo(-.6,.75);c.closePath();c.fill()
  c.beginPath();c.moveTo(-.05,.1);c.lineTo(-.05,-.85);c.lineTo(.6,.1);c.closePath();c.fill();c.beginPath();c.moveTo(-.2,.1);c.lineTo(-.2,-.6);c.lineTo(-.65,.1);c.closePath();c.fill()},
 church(c){c.fillRect(-.14,-.9,.28,1.7);c.fillRect(-.55,-.5,1.1,.28)},
 golf(c){c.lineWidth=.16;c.beginPath();c.moveTo(-.4,.8);c.lineTo(-.4,-.85);c.stroke();c.beginPath();c.moveTo(-.4,-.85);c.lineTo(.7,-.5);c.lineTo(-.4,-.15);c.closePath();c.fill()
  c.beginPath();c.ellipse(-.1,.8,.55,.14,0,0,2*PI);c.fill()},
 garage(c){c.beginPath();c.moveTo(-.75,-.1);c.quadraticCurveTo(-.7,-.35,-.45,-.35);c.lineTo(.05,-.35);c.quadraticCurveTo(.3,-.35,.35,-.1);c.lineTo(.35,.9);c.lineTo(-.75,.9);c.closePath();c.fill();c.fillRect(-.48,-.55,.56,.14);c.fillRect(-.33,-.8,.26,.2);for(const [x,y] of [[.3,-.7],[.58,-.85],[.58,-.55],[.86,-.95],[.86,-.7],[.86,-.42]]){c.beginPath();c.arc(x,y,.1,0,7);c.fill()}},   // sprayburk
 // Kevin 0.195: pressen på skroten: två plattor och en hoptryckt bil
 // William 0.229: Bilsalongen: en bil med en prislapp över
 flagga(c){c.fillRect(-.8,-.95,.16,1.95);const f=c.fillStyle;for(let i=0;i<4;i++)for(let j=0;j<3;j++){if((i+j)%2)continue;c.fillRect(-.6+i*.38,-.92+j*.38,.38,.38)}c.lineWidth=.07;c.strokeStyle=f;c.strokeRect(-.6,-.92,1.52,1.14)},   // William 0.230: rutig flagga
 bilhall(c){c.beginPath();c.moveTo(-.95,.55);c.lineTo(-.95,.15);c.lineTo(-.6,.02);c.lineTo(-.32,-.35);c.lineTo(.36,-.35);c.lineTo(.62,.02);c.lineTo(.95,.15);c.lineTo(.95,.55);c.closePath();c.fill();for(const x of [-.5,.5]){c.beginPath();c.arc(x,.58,.24,0,7);c.fill()}c.fillRect(-.3,-.95,.6,.42)},
 skrot(c){c.fillRect(-.85,-.8,1.7,.3);c.fillRect(-.15,-.55,.3,.3);c.fillRect(-.85,.5,1.7,.3);c.fillRect(-.6,-.1,1.2,.42);c.fillRect(-.35,-.28,.7,.25)},
 taxi(c){c.fillRect(-.85,-.1,1.7,.5);c.beginPath();c.moveTo(-.55,-.1);c.lineTo(-.35,-.5);c.lineTo(.35,-.5);c.lineTo(.55,-.1);c.closePath();c.fill();c.fillRect(-.22,-.78,.44,.2);for(const x of [-.48,.48]){c.beginPath();c.arc(x,.45,.2,0,2*PI);c.fill()}},
 lastbil(c){c.fillRect(-.95,-.55,1.2,.85);c.beginPath();c.moveTo(.33,-.3);c.lineTo(.68,-.3);c.lineTo(.95,.02);c.lineTo(.95,.3);c.lineTo(.33,.3);c.closePath();c.fill();for(const x of [-.6,-.12,.62]){c.beginPath();c.arc(x,.42,.19,0,2*PI);c.fill()}},
 fishrod(c){c.lineWidth=.15;c.beginPath();c.moveTo(-.85,.85);c.lineTo(.45,-.85);c.stroke();c.lineWidth=.08;c.beginPath();c.moveTo(.45,-.85);c.quadraticCurveTo(.85,-.2,.6,.35);c.stroke();c.beginPath();c.arc(-.42,.42,.2,0,2*PI);c.fill()
  c.lineWidth=.12;c.beginPath();c.arc(.45,.38,.17,0,PI);c.stroke()},
 gym(c){c.fillRect(-.55,-.1,1.1,.2);for(const k of [-1,1]){c.fillRect(k*.55-.12,-.45,.24,.9);c.fillRect(k*.82-.1,-.3,.2,.6)}},
 shirt(c){c.beginPath();c.moveTo(-.3,-.75);c.quadraticCurveTo(0,-.5,.3,-.75);c.lineTo(.9,-.4);c.lineTo(.7,0);c.lineTo(.5,-.1);c.lineTo(.5,.8);c.lineTo(-.5,.8);c.lineTo(-.5,-.1);c.lineTo(-.7,0);c.lineTo(-.9,-.4);c.closePath();c.fill()},
 scissors(c){c.lineWidth=.16;c.beginPath();c.moveTo(-.45,.35);c.lineTo(.6,-.8);c.moveTo(.45,.35);c.lineTo(-.6,-.8);c.stroke()
  for(const k of [-1,1]){c.beginPath();c.arc(k*.48,.55,.25,0,2*PI);c.stroke()}},
 tennis(c){c.beginPath();c.ellipse(-.15,-.25,.45,.55,-.6,0,2*PI);c.fill();c.lineWidth=.2;c.beginPath();c.moveTo(.1,.15);c.lineTo(.6,.8);c.stroke();c.beginPath();c.arc(.6,-.55,.2,0,2*PI);c.fill()},
}
function poi(c,x,y,icon,s){const f=GLYPH[icon];if(!f)return
 c.save();c.shadowBlur=0;c.translate(x,y);const k=s*.5;c.scale(k,k);c.lineCap=c.lineJoin='round'
 // svart kant: samma figur tjockare under
 for(const pass of [0,1]){c.save();c.fillStyle=c.strokeStyle=pass?'#ffffff':'#0b0d0f';c.lineWidth=.16
  if(!pass){c.shadowColor='#0b0d0f';c.shadowBlur=0;for(const [dx,dy] of [[-.1,0],[.1,0],[0,-.1],[0,.1],[-.07,-.07],[.07,.07],[-.07,.07],[.07,-.07]]){c.save();c.translate(dx,dy);f(c);c.restore()}}
  else f(c)
  c.restore()}
 c.restore()}
// Oskar 0.187: vem som äger huset, under husikonen
function agarNamn(c,x,y,namn,s){c.save();c.shadowBlur=0;c.font='bold '+s+'px UI';c.textAlign='center';c.lineWidth=s*.3;c.lineJoin='round';c.strokeStyle='#0b1a22';c.strokeText(namn,x,y+s*2.2);c.fillStyle='#fff';c.fillText(namn,x,y+s*2.2);c.restore()}
function mapSymbol(c,x,z,kind,size){
 c.save();c.translate(x,z);c.scale(size,size)
 c.fillStyle='#0a1a29';c.beginPath();c.arc(0,0,1.12,0,2*PI);c.fill()
 c.fillStyle=kind?'#52e0fa':'#ffb144';c.beginPath();c.arc(0,0,.98,0,2*PI);c.fill()
 c.fillStyle='#0a1a29';c.fillRect(-.65,-.33,1.3,.81)
 if(kind){   // William 1.02: ens bil är en liten bil från sidan (förut såg den ut som en väska)
  c.fillStyle='#52e0fa';c.fillRect(-.66,-.34,1.32,.82)
  c.fillStyle='#0a1a29';c.beginPath();c.moveTo(-.68,.28);c.lineTo(-.68,-.02);c.lineTo(-.36,-.1);c.lineTo(-.2,-.42);c.lineTo(.3,-.42);c.lineTo(.48,-.1);c.lineTo(.7,-.04);c.lineTo(.7,.28);c.closePath();c.fill()
  c.fillStyle='#52e0fa';c.beginPath();c.moveTo(-.14,-.33);c.lineTo(.04,-.33);c.lineTo(.04,-.12);c.lineTo(-.27,-.12);c.closePath();c.moveTo(.12,-.33);c.lineTo(.26,-.33);c.lineTo(.38,-.12);c.lineTo(.12,-.12);c.closePath();c.fill()
  for(const k of [-.38,.4]){c.fillStyle='#0a1a29';c.beginPath();c.arc(k,.3,.17,0,2*PI);c.fill();c.fillStyle='#52e0fa';c.beginPath();c.arc(k,.3,.06,0,2*PI);c.fill()}}
 else{c.fillRect(-.34,-.53,.68,.26);c.fillStyle='#ffb144';c.beginPath();c.arc(0,.05,.31,0,2*PI);c.fill()}
 c.restore()
}
function pin(c,x,z,a){c.save();c.translate(x,z);c.rotate(a);c.beginPath();c.moveTo(20,0);c.lineTo(-14,-13);c.lineTo(-7,0);c.lineTo(-14,13);c.closePath();c.fillStyle='#d6ff36';c.strokeStyle='#122536';c.lineWidth=5;c.stroke();c.fill();c.restore()}
function routeInk(c,X,Z,wide){
 c.save();c.lineJoin='round';c.lineCap='round'
 for(let [i,path] of [D.lake.loop,D.lake.feeder,D.lake.varg].entries()){
  c.beginPath()
  for(let j=0;j<path.length;j++){
   let [x,z]=path[j];if(j)c.lineTo(X(x),Z(z));else c.moveTo(X(x),Z(z))
  }
  c.setLineDash([]);c.lineWidth=wide?8:7;c.strokeStyle='#073448';c.stroke()
  c.setLineDash(i?[6,8]:[]);c.lineWidth=wide?4.7:3.6;c.strokeStyle=i?'#fff1c6':'#57fff1';c.stroke()
 }
 c.restore()
}
// De andra spelarna som prickar på minikartan och stora kartan, med namn. Färgen följer namnet.
const DOTC=['#ff4fd8','#3ee0ff','#ffd23e','#9bff4a','#ff8a3e','#b98bff','#ff5050','#4affc3']
function dotColor(n){let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))>>>0;return DOTC[h%DOTC.length]}
function dot(c,x,z,name,size){
 c.save();c.shadowColor='#0b1a22';c.shadowBlur=size*.6
 c.beginPath();c.arc(x,z,size,0,PI*2);c.fillStyle=dotColor(name);c.fill()
 c.shadowBlur=0;c.lineWidth=size*.32;c.strokeStyle='#fff';c.stroke()
 c.font='bold '+Math.round(size*1.5)+'px UI';c.textAlign='center';c.lineWidth=size*.45;c.strokeStyle='#0b1a22';c.lineJoin='round'
 c.strokeText(name,x,z-size*1.6);c.fillStyle='#fff';c.fillText(name,x,z-size*1.6);c.restore()}
// Kevin 0.40: den som är utanför minikartan visas som en pil i cirkelns kant som pekar åt deras håll, med namnet innanför
function arrow(c,x,z,b,name,size){
 c.save();c.translate(x,z);c.rotate(b);c.shadowColor='#0b1a22';c.shadowBlur=size*.6
 c.beginPath();c.moveTo(size*1.1,0);c.lineTo(-size*.8,-size*.85);c.lineTo(-size*.35,0);c.lineTo(-size*.8,size*.85);c.closePath()
 c.fillStyle=dotColor(name);c.fill();c.shadowBlur=0;c.lineWidth=size*.25;c.lineJoin='round';c.strokeStyle='#fff';c.stroke();c.restore()
 c.save();c.font='bold '+Math.round(size*1)+'px UI';c.textAlign='center';c.textBaseline='middle';c.lineWidth=size*.4;c.strokeStyle='#0b1a22';c.lineJoin='round'
 const tx=x-Math.cos(b)*size*2.4,tz=z-Math.sin(b)*size*2.4;c.strokeText(name,tx,tz);c.fillStyle='#fff';c.fillText(name,tx,tz);c.restore()}
// William 0.93: zooma minikartan med + och − bredvid den, och hälsa (vänster halvmåne) och stamina (höger) runt den
let miniZoom=1;try{miniZoom=+localStorage.getItem('kvd.minizoom')||1}catch{}
const vitUI=(()=>{
 const S=document.createElement('style');S.textContent=`#vit{position:absolute;bottom:6vh;left:3vw;width:clamp(138px,17vw,224px);aspect-ratio:1;pointer-events:none;overflow:visible}
#vit svg{position:absolute;inset:-9%;width:118%;height:118%;overflow:visible}
#mz{position:absolute;left:calc(3vw + clamp(138px,17vw,224px) + 6px);bottom:calc(6vh + clamp(138px,17vw,224px) - 64px);display:flex;flex-direction:column;gap:6px;pointer-events:auto}
#mz button{width:28px;height:28px;border-radius:50%;border:2px solid #fff9;background:#0d1b26cc;color:#fff;font:700 17px Arial;line-height:1;cursor:pointer;padding:0}
#mz button:hover{background:#1c3a4d}`;document.head.appendChild(S)
 const v=document.createElement('div');v.id='vit'
 const arc=(a0,a1)=>{const r=56,p=a=>[60+r*Math.cos(a),60+r*Math.sin(a)];const [x0,y0]=p(a0),[x1,y1]=p(a1);return `M${x0} ${y0} A${r} ${r} 0 0 ${a1>a0?1:0} ${x1} ${y1}`}
 // hälsan: vänster sida nerifrån och upp; staminan: höger sida nerifrån och upp
 const hp=arc(Math.PI*.62,Math.PI*1.38),st=arc(Math.PI*.38,-Math.PI*.38)
 v.innerHTML=`<svg viewBox="0 0 120 120"><path d="${hp}" stroke="#0b1a22aa" stroke-width="7" fill="none" stroke-linecap="round"/><path id="vhp" d="${hp}" stroke="#5be36b" stroke-width="5" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100"/>
<path d="${st}" stroke="#0b1a22aa" stroke-width="7" fill="none" stroke-linecap="round"/><path id="vst" d="${st}" stroke="#4fc3ff" stroke-width="5" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100"/></svg>`
 const z=document.createElement('div');z.id='mz';z.innerHTML='<button title="Zooma in">+</button><button title="Zooma ut">−</button>'
 const set=k=>{miniZoom=Math.max(.45,Math.min(2.6,miniZoom*k));try{localStorage.setItem('kvd.minizoom',String(miniZoom))}catch{}}
 z.children[0].onclick=e=>{e.stopPropagation();set(1.3)};z.children[1].onclick=e=>{e.stopPropagation();set(1/1.3)}
 $('mini').after(v,z)
 const hpEl=v.querySelector('#vhp'),stEl=v.querySelector('#vst')
 // Kevin 0.193: om kartan är dold kollas tre gånger i sekunden (det tvingade webbläsaren att räkna om sidan), och ringarna ändras bara när värdet gör det
 let kollT=0,forra=''
 return ()=>{const h=VIT.hp/hpMax()*100,s=VIT.st/stMax()*100,nu=performance.now()
  if(nu-kollT>300||$('mini').hidden!==v.hidden){kollT=nu;v.hidden=z.hidden=$('mini').hidden||getComputedStyle($('mini')).display==='none'}
  const ny=h.toFixed(1)+' '+s.toFixed(1)+VIT.tired;if(ny===forra)return;forra=ny
  hpEl.setAttribute('stroke-dasharray',h.toFixed(1)+' 100');hpEl.setAttribute('stroke',h<30?'#ff5a4a':h<60?'#ffc23d':'#5be36b')
  stEl.setAttribute('stroke-dasharray',s.toFixed(1)+' 100');stEl.setAttribute('stroke',VIT.tired?'#8aa4b3':'#4fc3ff')}
})()
let miniT=0
function mini(){
 vitUI()
 let c=$('mini').getContext('2d'),scale=(P.craft?(P.z< -2760?2.16:1.04):.85)*miniZoom
 c.save();c.fillStyle='#133b48';c.fillRect(0,0,360,360);c.translate(180,180);c.rotate(-P.a-PI/2)
 let extent=263.5/scale
 c.drawImage(map,(P.x-KM.x0-extent)*KM.ms,(P.z-KM.z0-extent)*KM.ms,2*extent*KM.ms,2*extent*KM.ms,-263.5,-263.5,527,527)
 if(P.craft){
  if(marinaDistance(-84.75,-1239.9)<155){
   let u=(-84.75-P.x)*scale,v=(-1239.9-P.z)*scale
   c.save();c.translate(u,v);c.rotate(P.a+PI/2)
   c.fillStyle='#f9c149';c.fillRect(-12,-13,24,26);c.fillStyle='#123441';c.fillRect(-8,-9,16,10);c.fillRect(12,-5,4,13);c.fillRect(9,5,7,4)
   c.restore()
  }
  if(P.chart)routeInk(c,x=>(x-P.x)*scale,z=>(z-P.z)*scale,false)
  for(let [x,z,r]of D.lake.stones)if(Math.abs(P.x-x)*scale<182&&Math.abs(P.z-z)*scale<182){
   c.fillStyle='#ffe2a6';c.beginPath();c.arc((x-P.x)*scale,(z-P.z)*scale,Math.max(3,r*scale),0,PI*2);c.fill()
  }
 }else if(humps){c.fillStyle='#ffb12b';for(let [x,z] of D.bumps){c.beginPath();c.arc((x-P.x)*scale,(z-P.z)*scale,5,0,PI*2);c.fill()}}
 // William 0.74: jobbets GPS-rutt
 const RUTT=SR.rutt||JOBB.rutt,MAL=SR.mal||JOBB.mal   // William 0.230
 if(RUTT&&!P.craft){c.save();c.lineJoin=c.lineCap='round';c.beginPath()
  RUTT.forEach(([x,z],i)=>{const u=(x-P.x)*scale,v=(z-P.z)*scale;if(i)c.lineTo(u,v);else c.moveTo(u,v)})
  c.lineWidth=10;c.strokeStyle='#073448';c.stroke();c.lineWidth=5.5;c.strokeStyle='#c4fc37';c.stroke();c.restore()}
 c.restore()
 if(MAL&&!P.craft){const dx=MAL.x-P.x,dz=MAL.z-P.z,b=Math.atan2(dz,dx)-P.a-PI/2,r=scale*Math.hypot(dx,dz)
  if(r>150)arrow(c,180+154*cos(b),180+154*sin(b),b,MAL.name,16);else mapSymbol(c,180+r*cos(b),180+r*sin(b),false,19)}
 // de andra spelarna; den som är utanför minikartan hamnar vid kanten åt rätt håll
 for(const [x,z,name] of globalThis.KVM?.dots||[]){
  let dx=x-P.x,dz=z-P.z,b=Math.atan2(dz,dx)-P.a-PI/2,r=scale*Math.hypot(dx,dz)
  if(r>150)arrow(c,180+154*cos(b),180+154*sin(b),b,name,16);else dot(c,180+r*cos(b),180+r*sin(b),name,11)
 }
 SNUT.karta(c,scale);SEDLAR.karta(c,scale)   // William 0.252
 for(let item of [trap,minPlats()])if(item&&!item.gone){
  let dx=item.x-P.x,dz=item.z-P.z,d=Math.hypot(dx,dz)
  if(item===trap&&(d>223||P.craft))continue
  let b=Math.atan2(dz,dx)-P.a-PI/2,r=clamp(scale*d,31,151)
  mapSymbol(c,180+r*cos(b),180+r*sin(b),item!==trap,17)
 }
 for(const [icon,x,z,,ag] of POIS){const dx=x-P.x,dz=z-P.z,r=scale*Math.hypot(dx,dz);if(r>146)continue
  const b=Math.atan2(dz,dx)-P.a-PI/2;poi(c,180+r*cos(b),180+r*sin(b),icon,40);if(ag)agarNamn(c,180+r*cos(b),180+r*sin(b),ag,15)}
 pin(c,180,180,-PI/2)}
let opts=[]
const groups=['Vägar','Företag','Platser','Sjö']
let activeGroup=-1
function filterStarts(kind){
 activeGroup=kind
 for(let [i,b] of opts.entries()){
  let shop=[1,7,8,11].includes(i)||i>=13&&i!==ridge&&i!==trapStart
  b.hidden=i>=lakeEnd&&i<customIndex?kind!==-1&&(i<lakeEnd+4?0:2)!==kind:kind===3?!(i>=lakeside||i===extras+3||i===extras+4):kind!==-1&&(i===extras+2||i>=villas&&i<lakeside?0:i>extras&&i!==extras+3?2:i>=newPlaces+4?1:i>=places?2:Number(shop))!==kind
 }
 document.querySelectorAll('#groups button').forEach((b,j)=>b.classList.toggle('active',kind===j-1))
}
function pick(i){selected=i;opts.forEach((b,j)=>b.classList.toggle('active',i===j))
 $('desc').textContent=i>=lakeside&&i<lakeEnd?'Starta på vattenskoter. Följ den turkosa linjen runt Nyckelön eller gör en avstickare längs en streckad linje.':'Klicka var du vill på kartan, så visar GPS:en vägen dit.'
 let c=$('big').getContext('2d');KM.bigDraw(c,map)
 let X=KM.bigX,Z=KM.bigZ
 if((i>=lakeside&&i<lakeEnd||i===extras+4||i===extras+3||P.craft)&&P.chart)routeInk(c,X,Z,true)
 c.fillStyle='#fff';c.font='34px UI';c.shadowColor='#14262c';c.shadowBlur=6
 // Områden (stora namn) syns när kartan är utzoomad och tonar bort när man zoomar in.
 // Då tonar husen och landmärkena in i stället, så att kartan inte blir rörig.
 {const zm=KM.view?.zoom||1,big=n=>['NYCKELÖN','SÖDRA KVICKSUND','Mälaren','Tumbo','STORA EKEBY','GRÖNDAL','BROBY','E20'].includes(n)
  const area=Math.max(0,Math.min(1,(2.4-zm)/.8)),spot=Math.max(0,Math.min(1,(zm-1.35)/.6))
  for(let [n,x,z] of [['NYCKELÖN',-1250,-2330],['SÖDRA KVICKSUND',-760,1170],['Mälaren',1390,-1400],['Tumbo',1260,2280],...KM.labels]){
   const a=big(n)?area:spot;if(a<=0)continue
   c.globalAlpha=a;c.font=big(n)?'34px UI':'24px UI';c.fillText(n,X(x),Z(z))}
  c.globalAlpha=1;c.font='34px UI'}
 for(let [j,[name,x,z]] of starts.entries()){if(j!==i)continue;c.beginPath();c.arc(X(x),Z(z),i===j?19:8,0,PI*2);c.fillStyle=i===j?'#d6ff36':'white';c.fill()}
 if(humps){c.fillStyle='#ffb12b';for(let [x,z] of D.bumps){c.beginPath();c.arc(X(x),Z(z),5,0,PI*2);c.fill()}}
 c.shadowBlur=0
 {const zm=KM.view?.zoom||1;for(const [icon,x,z,,ag] of POIS){const s=Math.min(52,36+zm*4);poi(c,X(x),Z(z),icon,s);if(ag)agarNamn(c,X(x),Z(z),ag,18)}}
 SEDLAR.stor(c,X,Z)   // William 0.270: tappade pengar
 mapSymbol(c,X(trap.x),Z(trap.z),false,21)
 {const q=minPlats();if(q&&!q.gone)mapSymbol(c,X(q.x),Z(q.z),true,20)}   // William 0.161: bara den egna bilen
 for(const [x,z,name] of globalThis.KVM?.dots||[])dot(c,X(x),Z(z),name,13)
 pin(c,X(P.x),Z(P.z),P.a)
 let [n,x,z]=starts[i];c.font='bold 27px UI';let w=c.measureText(n).width+25,u=clamp(X(x)-w/2,4,955-w),v=Z(z)>75?Z(z)-65:Z(z)+20;c.fillStyle='#122536';c.fillRect(u,v,w,41);c.fillStyle='white';c.fillText(n,u+12,v+30)}
KM.redraw=()=>pick(selected)
// William 0.182: legenden uppe till vänster på kartan: vad symbolerna betyder
const LEGEND=[['pin','Du'],['bil','Din bil'],['basket','Mataffär'],['beer','Restaurang'],['fishrod','Fiskbutik'],['boat','Båtar'],['golf','Golfbana'],['tennis','Padel och tennis'],['basketboll','Basketplan'],['gym','Gym'],['school','Skola'],['church','Kyrka'],['shirt','Kläder'],['scissors','Frisör'],['hus','Ägt hus'],['garage','Kvickan Customs'],['vapen','Vapenhandlare'],['taxi','Taxistation'],['lastbil','Åkeri'],['flagga','Street racing'],['bilhall','Bilhandlare'],['skrot','Bilskrot'],['kamera','Fartkamera']]
function legenden(){
 if($('legend'))return
 const l=document.createElement('div');l.id='legend';l.innerHTML='<b>Legend</b>'
 for(const [i,t] of LEGEND){const r=document.createElement('div'),v=document.createElement('canvas');v.width=v.height=44;const c=v.getContext('2d')
  if(i==='pin'){c.translate(20,22);c.scale(.8,.8);pin(c,0,0,-PI/2)}else if(i==='bil'||i==='kamera')mapSymbol(c,22,22,i==='bil',16);else poi(c,22,22,i,36)
  r.append(v,t);l.append(r)}
 $('panel').append(l)}
let tabs=document.createElement('div');tabs.id='groups';$('go').before(tabs)
;['Alla',...groups].forEach((name,j)=>{
 let b=document.createElement('button');b.textContent=name;tabs.appendChild(b)
 b.onclick=()=>{filterStarts(j-1);if(j===4){pick(lakeside);document.querySelector('aside').scrollTop=0}else if(!opts[selected]||opts[selected].hidden)pick(opts.findIndex(o=>!o.hidden))}
})
starts.forEach(([n],i)=>{let b=document.createElement('button');b.textContent=n;$('go').before(b);opts.push(b);b.onclick=()=>pick(i)})
filterStarts(-1)
// Startplats: klicka fritt på kartan (listorna med vägar, företag och platser är borttagna).
tabs.hidden=true;opts.forEach(b=>b.hidden=true)
$('big').onclick=e=>{let b=e.target.getBoundingClientRect(),[x,z]=KM.bigInv((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height),r=nearest(x,z);starts[customIndex]=[r.s.name||'Egen startplats',r.x,r.z,r.a];pick(customIndex)}
function option(id,enabled,label){
 let b=$(id);b.setAttribute('aria-pressed',String(enabled));b.textContent=label+(enabled?' på':' av')
}
function settings(){
 option('traffic',traffic,'Trafik');option('humps',humps,'Spelgupp')
 option('banbilar',KVNPC.on,'Bilar på racingbanan')   // Kevin 1.40
 P.traffic=traffic;P.humps=humps
}
$('traffic').onclick=()=>{traffic=!traffic;settings()}
$('humps').onclick=()=>{humps=!humps;settings()}
$('banbilar').onclick=()=>{KVNPC.on=!KVNPC.on;try{localStorage.setItem('kvd.banbilar',KVNPC.on?'1':'0')}catch{}settings()}
settings()
function show(src=false){P.dragging=false;keys={};$('overlay').hidden=false;$('go').textContent='Sätt GPS hit';$('go').hidden=home;$('tpHit').hidden=home||!ADMIN.on;$('big').hidden=document.querySelector('aside').hidden=src;$('src').hidden=!src;legenden();$('legend').hidden=src;if(!src)pick(selected)}
$('info').onclick=()=>show(true);$('close').onclick=()=>$('overlay').hidden=true
KONTO.init({hemma:()=>home,laddat:()=>!$('start').disabled,gubbe:f=>GUBBE.oppna(f)})   // Oskar: Google-kontot
$('choose').hidden=true;$('garageBtn').hidden=true   // William 0.223: ingen startplats att välja, och garaget öppnas bara vid ICA
$('choose').onclick=$('mapbtn').onclick=$('mini').onclick=()=>show()

function menu(on){
 if(P.garage){P.gar.tvinga=true;$('done').click()}home=on;keys={};$('home').hidden=!on;for(let n of ['hud','mapbtn','pause'])$(n).hidden=on
 $('overlay').hidden=true;P.warp=true;clock=0
 
 if(on){P.dragging=false;P.aerial=null;P.orbit=P.look=0}
}
let startTips=true
$('start').onclick=()=>{let kvar=false;if(startTips&&startBil&&P.park===startBil&&!(kvar=tillSist()))stallStartbil();menu(false);if(startTips){startTips=false;if(P.park!==startBil||P.lost)notify('Ring Micke i telefonen (P) så kör mekanikern fram din bil');else notify(kvar?'Du är där du var sist. Din '+P.spec[0]+' står bredvid':'Din '+P.spec[0]+' står på ICA-parkeringen');message=7}}
$('pause').onclick=()=>menu(true)
// William 0.223: det går inte att byta plats på kartan längre. Klicka på kartan för att få en GPS-rutt dit i stället.
$('go').onclick=()=>{const [n,x,z]=starts[selected];$('overlay').hidden=true
 if(JOBB.gps({name:n,x,z}))notify('GPS: '+n);else notify('Avsluta jobbet först');message=3}
// Oskar 0.246: i adminläget (admin.js) går det att teleportera igen, med bilen om man sitter i den och annars till fots
function tpTill(x,z,a,namn){
 if(!ADMIN.on||home||jobbSparr())return false
 if(P.passenger||P.bus||P.jet||P.gote||P.ship||P.golf||P.casino||P.shop||P.salon||P.garage||P.under||P.rag||P.bail||P.doorSeq||P.junDown||P.knock>0||deadUntil){notify('Det går inte att teleportera just nu');message=3;return false}
 if(P.park)tillFots(x,z,a,P.park);else warp(x,z,a)
 keys={};notify('Teleporterad: '+namn);message=3;return true}
$('tpHit').onclick=()=>{const [n,x,z,a]=starts[selected];$('overlay').hidden=true;tpTill(x,z,a||0,n)}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
// Kevin: nytt motorljud. Sund 56 och Pilen RS har V8, Sidvind GT är elbil (0.43), Viken diesel, Gnistan trecylindrig och bärgningsbilen en stor diesel.
// Varvtalet räknas fram från farten och en femväxlad låda. Inget vindljud i förarplatsen eller till fots.
const KARTMOTOR={cyl:2,idle:1700,red:9800,half:.3,sub:.1,lope:.25,drive:3.2,tone:620,toneRpm:.16,ex:.1,clat:.05,vol:.08,pops:false}   // Kevin 1.43: gokartens lilla motor
const ENGINES=[
 {cyl:8,idle:820,red:6600,half:.5,sub:.55,lope:.5,drive:2.6,tone:240,toneRpm:.13,ex:.16,clat:0,vol:.13,pops:true},
 {cyl:8,idle:950,red:7400,half:.38,sub:.4,lope:.36,drive:3,tone:320,toneRpm:.16,ex:.18,clat:0,vol:.12,pops:true},
 {cyl:4,idle:760,red:4300,half:.18,sub:.35,lope:.14,drive:1.8,tone:170,toneRpm:.1,ex:.07,clat:.16,vol:.12,pops:false},
 {cyl:3,idle:980,red:6600,half:.42,sub:0,lope:.3,drive:3.4,tone:520,toneRpm:.24,ex:.08,clat:.03,vol:.09,pops:false},
 {cyl:16,idle:400,red:9000,half:.15,sub:.3,lope:0,drive:1.1,tone:1400,toneRpm:.25,ex:0,clat:0,vol:.07,pops:false,ev:true},   // Kevin 0.43: Sidvind GT – elmotor, ingen växellåda
 {cyl:6,idle:640,red:3000,half:.4,sub:.55,lope:.16,drive:1.6,tone:170,toneRpm:.09,ex:.09,clat:.2,vol:.13,pops:false},   // Kevin 0.152: bärgningsbilen, dieselmotor
 // Backastigens bilar: Sund WR (rally, fyrcylindrig turbo) och Bryggan V8 (pickup)
 {cyl:4,idle:900,red:7600,half:.3,sub:.2,lope:.2,drive:3.2,tone:420,toneRpm:.2,ex:.12,clat:.02,vol:.11,pops:true},
 {cyl:8,idle:700,red:5600,half:.6,sub:.65,lope:.6,drive:2.4,tone:200,toneRpm:.11,ex:.18,clat:0,vol:.13,pops:false},
 // Kevin: lastbilen – stor sexcylindrig diesel
 {cyl:6,idle:600,red:2600,half:.5,sub:.7,lope:.2,drive:1.6,tone:140,toneRpm:.08,ex:.1,clat:.22,vol:.14,pops:false},
 // Filip 1.42: Tjuren V12. Den egna bilen låter genom v12.js (egen ljudmotor), siffrorna här gäller andras bilar på avstånd
 // William 0.180: skåpbilen (efter Tjuren) låter som en liten diesel
 {cyl:12,idle:1000,red:8600,half:.12,sub:.16,lope:.04,drive:2.2,tone:620,toneRpm:.3,ex:.1,clat:0,vol:.11,pops:true,v12:true,G:[.2,.31,.44,.58,.72,.87,1.02]}];ENGINES.push({...ENGINES[2],idle:820,vol:ENGINES[2].vol*.8},
 {cyl:6,idle:900,red:8000,half:.2,sub:.2,lope:.05,drive:2.4,tone:420,toneRpm:.24,ex:.12,clat:0,vol:.11,pops:true,v12:'rb26',G:[.21,.34,.48,.63,.81,1.02]})   // Filip 0.189: Horisont GT, rak sexa med dubbelturbo (rb26-ljud.js)
   // G: utväxlingarna, sju växlar i stället för fem
// Filip 0.161: motorljudet följer fordonet man sitter i, inte bilen man äger. Förut lät en trafikbil, moppe eller traktor som ens egen bil
// (hade man Tjuren lät allt som en V12). Samma nyckel för en själv (audio) och för de andra (engine i world.js).
const CIVILMOTOR={cyl:4,idle:780,red:5600,half:.2,sub:.32,lope:.1,drive:1.7,tone:220,toneRpm:.11,ex:.07,clat:.03,vol:.1,pops:false}
const SMAMOTOR={1:{...ENGINES[4],vol:.04},2:{cyl:1,idle:1500,red:8200,half:.3,sub:.15,lope:.25,drive:2.6,tone:480,toneRpm:.15,ex:.1,clat:.04,vol:.07,pops:false},3:{...ENGINES[5],red:2400},4:KARTMOTOR,5:{...KARTMOTOR,vol:0}}
const KVmotor=globalThis.KVmotor={
 nyckel:(modell,lan=-1,litet=0)=>litet?'liten'+litet:lan>=0?KVTJANST.ar(lan)?'t'+lan:lan===BERG?8:lan===HUSBIL||sort(lan)==='suv'||sort(lan)==='bjork'?'diesel':'civil':modell|0,
 siffror:k=>typeof k==='number'?ENGINES[k]||ENGINES[0]:k[0]==='t'?KVTJANST.ljud[k.slice(1)]:k==='diesel'?ENGINES[2]:SMAMOTOR[+k.slice(5)]||CIVILMOTOR}
// Kevin: volymreglage (sparas) och ljud av/på som gäller allt ljud i spelet, även telefonens notiser
const KVVOL=globalThis.KVVOL={v:.8,on:()=>playing&&!home&&!paused&&$('overlay').hidden}
try{const v=parseFloat(localStorage.getItem('kvd.vol'));if(v>=0&&v<=1)KVVOL.v=v}catch(e){}
$('volume').value=Math.round(KVVOL.v*100)
$('volume').oninput=e=>{KVVOL.v=e.target.value/100;try{localStorage.setItem('kvd.vol',String(KVVOL.v))}catch(_){}if(sound)sound.out.gain.setTargetAtTime(KVVOL.v,sound.ac.currentTime,.03)}
$('volume').onchange=e=>e.target.blur()
// Kevin: när spelet är pausat (menyn öppen) eller ljudet är av tystnar allt ljud, och kommer tillbaka när man spelar igen
setInterval(()=>{if(!sound)return;const run=KVVOL.on(),st=sound.ac.state
 if(run&&st==='suspended')sound.ac.resume();else if(!run&&st==='running')sound.ac.suspend()},150)
$('mute').onclick=()=>{
 if(!sound){
  let ac=new AudioContext(),out=ac.createGain(),N=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),arr=N.getChannelData(0)
  for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
  out.gain.value=KVVOL.v;out.connect(ac.destination)
  let noise=()=>{let n=ac.createBufferSource();n.buffer=N;n.loop=true;n.start();return n}
  let filter=(type,f,q=1)=>{let b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b}
  let amp=v=>{let g=ac.createGain();g.gain.value=v;return g}
  let osc=type=>{let o=ac.createOscillator();o.type=type;o.start();return o}
  let fire=osc('sawtooth'),half=osc('square'),sub=osc('sine'),lfo=osc('sine')
  let gFire=amp(.6),gHalf=amp(.4),gSub=amp(.5),mix=amp(1),lopeAmt=amp(.3)
  fire.connect(gFire).connect(mix);half.connect(gHalf).connect(mix);sub.connect(gSub).connect(mix);lfo.connect(lopeAmt).connect(mix.gain)
  let exBand=filter('bandpass',200,.8),gEx=amp(.1);noise().connect(exBand).connect(gEx).connect(mix)
  let shaper=ac.createWaveShaper(),tone=filter('lowpass',500,1.4),eng=amp(0),cabin=filter('lowpass',16000,.7)
  mix.connect(shaper).connect(tone).connect(eng).connect(cabin).connect(out)
  let gClat=amp(0),clMod=amp(0);noise().connect(filter('bandpass',3000,1.6)).connect(gClat).connect(eng);fire.connect(clMod).connect(gClat.gain)
  // Baksmällar: mörka, korta smällar (lågpassat brus + en dov ton) i stället för ljust brus som lät som radiobrus
  let gPop=amp(0),popTone=osc('sine'),gPopTone=amp(0);noise().connect(filter('lowpass',520,.9)).connect(gPop).connect(cabin)
  popTone.frequency.value=72;popTone.connect(gPopTone).connect(cabin)
  let gTyre=amp(0);noise().connect(filter('bandpass',1650,6)).connect(gTyre).connect(out)
  let wLow=filter('lowpass',420,.6),gWind=amp(0);noise().connect(wLow).connect(gWind).connect(out)
  sound={ac,out,gain:eng,fire,half,sub,lfo,gHalf,gSub,lopeAmt,mix,exBand,gEx,gClat,clMod,shaper,tone,eng,cabin,gPop,gPopTone,gTyre,popAt:0,gWind,wLow,rpm:800,gear:0,model:-1,last:0,was:false,miss:0,shift:0}
 }
 playing=!playing;sound.ac.resume();$('mute').classList.toggle('on',playing)
 try{localStorage.setItem('kvd.ljud',playing?'1':'0')}catch(_){}}
// Ljudet på eller av sparas (kvd.ljud). Var det på slås det på igen vid första klicket eller tangenten,
// till exempel på "Kör nu" (webbläsaren tillåter inte ljud innan man har klickat eller tryckt på något).
{let want=false;try{want=localStorage.getItem('kvd.ljud')==='1'}catch(_){}
 if(want){const first=e=>{removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true)
   if(!playing&&!$('mute').contains(e.target))$('mute').click()}
  addEventListener('pointerdown',first,true);addEventListener('keydown',first,true)}}
function shapeCurve(k){let c=new Float32Array(512);for(let i=0;i<512;i++){let x=i/255.5-1;c[i]=Math.tanh(k*x)/Math.tanh(k)}return c}
function audio(s=0){if(!sound)return
 let S=sound,ac=S.ac,T=ac.currentTime,dt=Math.min(.1,Math.max(0,T-S.last));S.last=T
 const mod=KVmotor.nyckel(P.model,P.loan&&!P.loan.ride?P.loan.id:-1,P.small);let E=KVmotor.siffror(mod)   // Kevin 1.43, Filip 0.161
 if(S.model!==mod){S.model=mod;S.shaper.curve=shapeCurve(E.drive);S.gHalf.gain.value=E.half;S.gSub.gain.value=E.sub;S.lopeAmt.gain.value=E.lope*.5;S.mix.gain.value=1-E.lope*.5;S.gEx.gain.value=E.ex;S.gClat.gain.value=E.clat;S.clMod.gain.value=E.clat;S.rpm=E.idle}
 // Backastigen: till fots (P.park) är motorn avstängd, i båten finns ingen förarplats
 let live=playing&&$('overlay').hidden,foot=!!P.foot||!!P.park||P.small===5,cab=far===2&&!foot&&!P.aerial&&!P.craft&&!P.golf
 let gas=!foot&&!home&&!P.splash&&!P.doorSeq&&!P.aerial&&!!(keys.KeyW||keys.ArrowUp)   // fågelvyn: W flyger, bilen gasar inte
 let v=Math.abs(s),top=(P.spec?.[3]||175)/3.6,G=E.G||[.26,.42,.6,.8,1.02],rpmAt=k=>E.red*.97*v/(top*G[k])
 let g=Math.min(S.gear,G.length-1)
 while(g<G.length-1&&rpmAt(g)>E.red*.9)g++
 while(g>0&&rpmAt(g-1)<E.red*.68)g--
 if(E.ev)g=4   // elbil: en enda utväxling, tonen stiger jämnt med farten
 if(g!==S.gear){S.shift=g>S.gear?.16:.08;S.gear=g}
 let want=E.ev?E.idle+(E.red-E.idle)*Math.min(1,v/top):Math.max(E.idle,rpmAt(g))
 if(!E.ev&&gas&&g===0&&v<top*G[0]*.6)want=Math.max(want,E.idle+(E.red*.5-E.idle)*(.6+.4*Math.min(1,v/4)))
 if(gas&&P.slip&&!E.ev)want=Math.min(E.red,want+E.red*.16)
 if(P.burnout&&gas)want=E.red*.91
 const stopp=E.v12&&gas?(P.burnout?2:P.slip?1:0):0;if(stopp)want=E.red   // Filip 0.190: Tjuren och Horisont GT går upp i varvstoppet när man bränner däck eller sladdar
 if(P.splash)want=E.idle*.6
 S.rpm+=(want-S.rpm)*(1-Math.exp(-dt*(want>S.rpm?(gas?6:3):4)))
 if(S.shift>0)S.shift-=dt
 P.rpm=stopp&&S.rpm>E.red*.9?E.red*(.93+.07*Math.abs(Math.sin(T*22))):S.rpm;P.rpmMax=E.red
 let d=P.dmg,dmg=d?Math.min(1,(d.front+d.rear+d.left+d.right)/2.2):0
 if(dmg>.4&&Math.random()<dt*dmg*5)S.miss=.07
 if(S.miss>0)S.miss-=dt
 let fire=S.rpm/60*E.cyl/2
 S.fire.frequency.setTargetAtTime(fire,T,.03);S.half.frequency.setTargetAtTime(fire/2,T,.03);S.sub.frequency.setTargetAtTime(fire/4,T,.03)
 S.lfo.frequency.setTargetAtTime(S.rpm/120,T,.05);S.exBand.frequency.setTargetAtTime(fire*2.2,T,.05)
 let load=gas?(S.shift>0?.35:1):.32
 S.tone.frequency.setTargetAtTime(E.tone+S.rpm*E.toneRpm*(.55+load*.6),T,.05)
 let vol=E.vol*(.55+.45*load)*(.8+.4*S.rpm/E.red)*(S.miss>0?.25:1)*(E.ev?Math.min(1,.15+v/12):1)   // elbilen är nästan tyst när den står still
 if(P.park||P.golf||P.shop)vol=0
 else if(P.foot){let r=Math.hypot(P.foot.x-P.x,P.foot.z-P.z);vol*=1.4/(1+r*r*.06)}
 // Filip 1.42: Tjuren V12 har en egen ljudmotor (v12.js). Då tystnar det vanliga motorljudet och de vanliga smällarna.
 const own=(E.v12||S.v12)&&v12(S,E.v12,S.rpm,gas?1:0,g+1,live?vol/E.vol/(.55+.45*load)/(.8+.4*S.rpm/E.red):0,stopp,E.red)
 S.eng.gain.setTargetAtTime(live&&!own?vol:0,T,.04)
 S.cabin.frequency.setTargetAtTime(cab?1250:foot?3000:16000,T,.1)
 // Släpper man gasen på högt varv kommer ibland 1–3 dova smällar som klingar av mjukt (inga hårda klick)
 if(E.pops&&!own&&live&&S.was&&!gas&&S.rpm>E.red*.62&&T>S.popAt&&Math.random()<.6){
  S.popAt=T+1.2;let t0=T+.08
  for(let i=0,n=1+Math.floor(Math.random()*3);i<n;i++){t0+=.07+Math.random()*.16;let k=(.5+Math.random()*.5)*(cab?.6:1)
   S.gPop.gain.setTargetAtTime(.22*k,t0,.004);S.gPop.gain.setTargetAtTime(0,t0+.012,.03)
   S.gPopTone.gain.setTargetAtTime(.09*k,t0,.004);S.gPopTone.gain.setTargetAtTime(0,t0+.012,.05)}
 }
 S.was=gas
 S.gTyre.gain.setTargetAtTime(live&&!foot&&!home&&(P.slip||P.burnout)?(P.burnout ? .065 : Math.min(.07,v*.004))*(cab?.6:1):0,T,.06)
 S.wLow.frequency.setTargetAtTime(300+v*22,T,.2)
 S.gWind.gain.setTargetAtTime(live&&!home&&!cab&&!foot&&!P.aerial?Math.min(.045,(v/44)**2*.045):0,T,.2)
}
function cameraMode(){
 if(P.craft){far=far?0:1;P.aerial=null;P.look=P.orbit=0;return}
 if(P.small&&!P.park){far=far?0:1;P.aerial=null;P.look=P.orbit=0;notify(far?'Översikt':'Följkamera');return}   // Kevin 1.43: gäller även gokart och fordon man tar ute på kartan
 if(P.park){P.eye=!P.eye;P.aerial=null;P.look=0;P.dragging=false;notify(P.eye?'Förstaperson':'Följkamera');return}
 P.dragging=false;P.aerial=null;far=(far+1)%3;P.warp=true;P.orbit=P.look=0;notify(['Följkamera','Översikt','Förarplats'][far])}
$('camera').onclick=cameraMode
$('air').onclick=()=>{if(!home&&!P.splash)aerial()}
viewZoom()
function viewZoom(){
 $('view').addEventListener('wheel',e=>{
  if(!P.aerial||home||!$('overlay').hidden)return
  e.preventDefault();P.zoom=Math.max(.31,Math.min(1.38,(P.zoom||1)*Math.exp(e.deltaY*.0011)))
 },{passive:false})
}
let view=$('view'),anchor=null,lookIdle,lockTold=false,hoverTold=false,edge=0,lastMove=0,ctrl=false
const mouseLocked=()=>document.pointerLockElement===view
const bigMap=()=>{let b=$('big');return !!(b&&b.offsetParent)}
const canLook=()=>!home&&!globalThis.KVFYR?.last?.()&&!P.junDown&&!P.talk&&!P.vaska&&!P.splash&&!P.garage&&!P.golf&&!P.shop&&!P.casino&&$('overlay').hidden&&!bigMap()&&!globalThis.KVP?.isOpen&&$('emotes')?.hidden!==false   // Kevin 1.17: emote-menyn räknas som en meny, så att musen är fri och spelet inte pausar
{let st=document.createElement('style')
 st.textContent='body.kv-nocur,body.kv-nocur *{cursor:none!important}body.kv-ctrl #view{cursor:default!important}'
 document.head.appendChild(st)}
// Kevin 0.183: med telefonen uppe är muspekaren fri, men man kan ändå se sig omkring.
// Kevin 0.193: kameran snurrar bara medan man håller in vänsterklick utanför telefonen
const telUppe=()=>!!globalThis.KVP?.isOpen&&!home&&!P.junDown&&!P.talk&&!P.vaska&&!P.splash&&!P.garage&&!P.golf&&!P.shop&&!P.casino&&$('overlay').hidden&&!bigMap()&&$('emotes')?.hidden!==false
let telDrag=false
const telTitt=e=>{if(!(e.buttons&1))telDrag=false;return telUppe()&&(e.pointerType!=='mouse'||telDrag)}
function cursorState(){document.body.classList.toggle('kv-nocur',canLook()&&!ctrl);document.body.classList.toggle('kv-ctrl',ctrl)}
let lockOk=false,lockFails=0,lockTry=0,deniedTold=false,selfExit=false
function lockMouse(){
 if(!view.requestPointerLock||mouseLocked())return
 lockTry=performance.now()
 try{let r=view.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(err){}
}
function unlockMouse(){if(mouseLocked()){selfExit=true;document.exitPointerLock()}}
// webbläsaren nekar låset (t.ex. panelen i Claude): säg det en gång, men fortsätt försöka vid nästa klick/tangent
document.addEventListener('pointerlockerror',()=>{
 lockFails++
 if(!lockOk&&lockFails>=2&&!deniedTold){deniedTold=true;notify('Webbläsaren låter inte spelet låsa musen här – öppna spelet i Chrome eller Edge')}
})
// lås musen så fort spelet körs och webbläsaren räknar det som en användarhandling (klick eller knapptryck)
function autoLock(force){
 if(!canLook()||ctrl||mouseLocked()||document.hidden)return
 if(!force&&performance.now()-lockTry<400)return
 let ua=navigator.userActivation
 if(ua&&!ua.isActive)return
 lockMouse()
}
addEventListener('keydown',e=>{if(e.key!=='Alt'&&e.key!=='Escape'&&!e.altKey)autoLock(true)})
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.altKey&&!ctrl)autoLock(true)})
addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&!e.altKey&&!ctrl)setTimeout(()=>autoLock(true),30)})
// Alt medan musen är låst: låset behålls (webbläsaren låter inte spelet låsa om utan ett nytt klick om Alt hållits
// länge) och spelet ritar en egen muspekare som flyttas med musen. Klick med den trycker på knappen under pekaren.
// Utan lås (där webbläsaren nekar det) visas den vanliga pekaren som förut.
const vcur=document.createElement('div')
vcur.style.cssText='position:fixed;left:0;top:0;width:22px;height:22px;pointer-events:none;z-index:2147483647;display:none'
vcur.innerHTML='<svg width="22" height="22" viewBox="0 0 22 22"><path d="M2 1 L2 18 L6.5 13.8 L9.6 20.6 L12.6 19.2 L9.6 12.6 L15.6 12.6 Z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>'
document.body.appendChild(vcur)
let vx=innerWidth/2,vy=innerHeight/2,vOn=false,vHover=null,vDown=null,realX=null,realY=null
{let st=document.createElement('style');st.textContent='.kv-vhover{filter:brightness(1.25)}';document.head.appendChild(st)}
function vTarget(){let t=document.elementFromPoint(vx,vy);return t&&t!==view&&t!==document.body&&t!==document.documentElement?t:null}
function vHoverSet(){let t=vTarget(),b=t&&t.closest('button,a,input,select,label,[role=button]');if(b!==vHover){vHover?.classList.remove('kv-vhover');b?.classList.add('kv-vhover');vHover=b}}
function vShow(on){
 vOn=on;vcur.style.display=on?'block':'none'
 if(on){if(realX!=null){vx=realX;vy=realY;realX=null}vcur.style.transform=`translate(${vx-2}px,${vy-1}px)`;vHoverSet()}
 else{vHover?.classList.remove('kv-vhover');vHover=null;vDown=null}
}
function vMove(dx,dy){
 vx=clamp(vx+dx,0,innerWidth-1);vy=clamp(vy+dy,0,innerHeight-1)
 vcur.style.transform=`translate(${vx-2}px,${vy-1}px)`;vHoverSet()
}
function vFire(t,type,e){
 const C=type.startsWith('pointer')&&globalThis.PointerEvent?PointerEvent:MouseEvent
 t.dispatchEvent(new C(type,{bubbles:true,cancelable:true,composed:true,clientX:vx,clientY:vy,screenX:vx,screenY:vy,button:e.button,buttons:e.buttons,altKey:true,pointerType:'mouse',pointerId:1,isPrimary:true,view:window}))
}
const vMode=e=>vOn&&e.isTrusted&&mouseLocked()&&(!e.pointerType||e.pointerType==='mouse')
addEventListener('pointerdown',e=>{if(!vMode(e))return;e.stopPropagation();e.preventDefault();const t=vTarget();vDown=t;if(t){vFire(t,'pointerdown',e);vFire(t,'mousedown',e)}},true)
addEventListener('pointerup',e=>{if(!vMode(e))return;e.stopPropagation();e.preventDefault();const t=vTarget()
 if(t){vFire(t,'pointerup',e);vFire(t,'mouseup',e)
  if(vDown&&(t===vDown||vDown.contains(t)||t.contains(vDown))){const c=t.closest('button,a,input,select,label,[role=button]')||t;if(/^(INPUT|SELECT|TEXTAREA)$/.test(c.tagName))c.focus();c.click()}}
 vDown=null},true)
for(const ev of ['mousedown','mouseup','click','dblclick','contextmenu'])addEventListener(ev,e=>{if(vMode(e)){e.stopPropagation();e.preventDefault()}},true)
function setCtrl(on){
 if(on===ctrl)return
 ctrl=on;edge=0
 if(on){if(mouseLocked())vShow(true)}
 else{vShow(false);if(canLook()&&!mouseLocked())lockMouse()}   // släpp Alt: tillbaka till kamerastyrning
 cursorState()
}
// Alt: preventDefault så att webbläsaren inte hoppar till sin meny när Alt släpps
// Alt (även AltGr): visa pekaren så länge den hålls in. Varje tangent- och musklick stämmer av mot e.altKey,
// så att ett missat släpp (t.ex. Alt+Tab) inte lämnar spelet fast i fel läge.
const isAlt=e=>e.key==='Alt'||e.key==='AltGraph'||e.code==='AltLeft'||e.code==='AltRight'
addEventListener('keydown',e=>{if(isAlt(e)){e.preventDefault();setCtrl(true)}else if(ctrl&&!e.altKey)setCtrl(false)},true)
addEventListener('keyup',e=>{if(isAlt(e)){e.preventDefault();setCtrl(false)}},true)
for(const ev of ['pointerdown','mousedown','wheel'])addEventListener(ev,e=>{if(e.pointerType&&e.pointerType!=='mouse')return;if(e.altKey!==ctrl)setCtrl(e.altKey)},true)
addEventListener('blur',()=>{setCtrl(false);edge=0})
document.addEventListener('visibilitychange',()=>{if(document.hidden)setCtrl(false)})
// släpps Alt efter mer än några sekunder låter webbläsaren inte spelet låsa musen direkt: lås vid nästa klick i stället
document.addEventListener('pointerlockerror',()=>{if(lockOk&&!ctrl&&canLook()&&!lockTold2){lockTold2=true;notify('Klicka i spelet så styr musen kameran igen')}})
let lockTold2=false
const UPP=-1.25,uppMin=()=>P.aerial?-.32:UPP   // Kevin 0.196: hur högt man kan titta (P.look), nästan rakt upp. Fågelvyn är som förut
function lookBy(dx,dy){
 P.dragging=true;clearTimeout(lookIdle)
 lookIdle=setTimeout(()=>{if(!anchor&&!edge)P.dragging=false},900)
 // Backastigen: till fots vrider musen gubben (och kameran bakom honom)
 // Kevin 0.38: i följkameran snurrar musen bara kameran runt gubben (P.camA); i förstaperson vrids gubben som förut
 if(P.jet){P.camA=clamp((P.camA||0)+dx*.004,-3.1,3.1);P.look=clamp(P.look+dy*.0028,-.8,.8);return}   // Kevin 0.178: ser sig omkring från planet
 if(P.park&&!P.aerial&&KVLAG.iLag(P.x,P.z)){if(P.eye)P.a+=dx*.003;else P.camA=(P.camA||0)+dx*.003;P.look=clamp(P.look+dy*.0028,UPP,1.1);return}   // Oskar 0.193: lugnare mus och mer upp och ner inne i lägenheten
 if(P.park&&!P.aerial){{const k=VAPEN.kans();dx*=k;dy*=k}if(P.eye||P.closeCam)P.a+=dx*.0042;else P.camA=(P.camA||0)+dx*.0042;P.look=clamp(P.look+dy*.0028,UPP,.44);return}
 P.orbit+=dx*.0042
 P.look=clamp(P.look+dy*.0028,uppMin(),.93)
 if(!P.aerial&&!P.foot&&far===2)P.orbit=clamp(P.orbit,-1.52,1.52)
}
function endDrag(){
 if(!anchor)return
 anchor=null;P.dragging=false;P.orbit=Math.atan2(sin(P.orbit),cos(P.orbit))
}
view.onpointerdown=e=>{
 if(P.golf)return
 if(home||e.button!==0||P.splash)return
 if(e.pointerType==='mouse'){if(!e.altKey&&!ctrl){if(telUppe()){telDrag=true;return}lockMouse();punchClick()}return}   // Andersson 0.63: vänsterklick slår när man går  // musen styr redan utan knapp
 // pekskärm: dra med fingret
 try{view.setPointerCapture(e.pointerId)}catch(err){}
 P.dragging=true;anchor=[e.clientX,e.clientY,P.orbit,P.look];tap=[e.clientX,e.clientY,performance.now()]
}
function dragMove(e){
 if(e.pointerType==='mouse')setCtrl(e.altKey)   // håller koll även om tangenttrycket missades
 if(e.pointerType==='mouse'&&!mouseLocked()){realX=e.clientX;realY=e.clientY}
 if(vOn&&mouseLocked()){vMove(e.movementX||0,e.movementY||0);return}   // Alt med låst mus: spelets egen pekare
 if(!canLook()&&!telTitt(e)){edge=0;return}
 if(anchor){
  if(e.pointerType==='mouse'&&!(e.buttons&1)){endDrag();return}
  if(P.park&&!P.aerial){if(P.eye||P.closeCam)P.a+=(e.clientX-anchor[0])*.005;else P.camA=(P.camA||0)+(e.clientX-anchor[0])*.005;{const g=KVLAG.iLag(P.x,P.z)?1.1:.44;P.look=clamp(P.look+(e.clientY-anchor[1])*.003,UPP,g)}anchor[0]=e.clientX;anchor[1]=e.clientY;return}
  P.orbit=anchor[2]+(e.clientX-anchor[0])*.008
  P.look=clamp(anchor[3]+(e.clientY-anchor[1])*.005,uppMin(),.93)
  if(!P.aerial&&!P.foot&&far===2)P.orbit=clamp(P.orbit,-1.52,1.52)
  return
 }
 if(e.pointerType!=='mouse'||ctrl){edge=0;return}   // Alt: pekaren är till för knappar
 if(mouseLocked()){edge=0;lookBy(e.movementX,e.movementY);return}
 let dx=e.movementX||0,dy=e.movementY||0
 if(Math.abs(dx)>120||Math.abs(dy)>120)return   // pekaren hoppade in i fönstret
 lastMove=performance.now()
 if(dx||dy){lookBy(dx*1.25,dy*1.25);if(!hoverTold&&!lockTold&&!telUppe()){hoverTold=true;notify('Musen styr kameran · håll Alt för muspekaren')}}
 let k=telUppe()?.5:e.clientX/innerWidth
 edge=k<.06?-(1-k/.06):k>.94?(k-.94)/.06:0
}
function edgeTurn(){
 // pekaren vid vänster/höger kant: fortsätt vrida, men bara medan pekaren är kvar i spelet
 if(edge&&!ctrl&&canLook()&&!mouseLocked()&&performance.now()-lastMove<4000)lookBy(edge*(P.park&&KVLAG.iLag(P.x,P.z)?5:9),0)
 requestAnimationFrame(edgeTurn)
}
requestAnimationFrame(edgeTurn)
view.onpointermove=null
window.addEventListener('pointermove',dragMove)
window.addEventListener('pointerup',e=>{if(tap&&e.pointerType!=='mouse'&&performance.now()-tap[2]<300&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<12)punchClick();tap=null})   // Andersson 0.63: ett kort tryck på pekskärm slår
window.addEventListener('pointerup',endDrag)
window.addEventListener('pointercancel',endDrag)
document.documentElement.addEventListener('pointerleave',()=>{edge=0})
view.onlostpointercapture=null
document.addEventListener('pointerlockchange',()=>{
 if(!mouseLocked()&&vOn)vShow(false)   // låset släpptes (t.ex. paus via knappen): den vanliga pekaren tar över
 if(mouseLocked()&&ctrl&&!vOn)vShow(true)
 if(mouseLocked())lockOk=true
 else{
  // musen släpptes utan att det var Alt eller spelet självt (Esc i webbläsaren): pausa,
  // så att musen bara är fri när man håller Alt eller har pausat. Att tabba ut pausar inte.
  let self=selfExit;selfExit=false
  if(!self&&!ctrl&&canLook()&&!document.hidden&&document.hasFocus())setTimeout(()=>{if(canLook()&&!mouseLocked())menu(true)},60)
 }
 if(mouseLocked()){endDrag();edge=0;if(!lockTold){lockTold=true;notify('Musen styr kameran · Alt visar muspekaren · Esc släpper')}}
 else{clearTimeout(lookIdle);P.dragging=false;P.orbit=Math.atan2(sin(P.orbit),cos(P.orbit))}
})
setInterval(()=>{
 autoLock()
 if(mouseLocked()&&(home||!$('overlay').hidden||P.garage||P.golf||P.shop||P.casino||bigMap()||globalThis.KVP?.isOpen||!$('emotes').hidden))unlockMouse()
 if(vOn&&!mouseLocked())vShow(false)
 cursorState()
},150)
const fabrics=[['Benvit','#e3dfd1'],['Grafit','#34383c'],['Sand','#b39b7a'],['Denim','#406180'],['Oliv','#535f40'],['Vinröd','#893b40'],['Marinblå','#203047'],['Svart','#17191c']]
const fields=['jumper','jeans','trainers','cap']
let look=[0,1,0,8]
try{let v=JSON.parse(localStorage.getItem('kvd.look'));if(Array.isArray(v)&&v.length===4&&v.every((n,i)=>Number.isInteger(n)&&n>=0&&n<(i===3?9:8)))look=v}catch{}
// ===== MERCH-SHOPPEN I TELEFONEN (Isak 0.58) =====
// Kläder man köper i telefonens app "Merch". part: 0 tröja, 1 byxor, 2 skor, 3 keps (samma ordning som fields).
// id är också trycket (PRINTS i life.js). Man väljer färg bland fabrics. Ollkens Åkeri levererar till ICA (ica.orders).
// Köpta plagg sparas i kvd.merch, trycken man har på sig i kvd.prints. Trycken skickas online som P.style[4].
const MERCH=[
 {id:'olken',part:0,n:'Tröja "I ❤️ Ollken"',pris:100,i:'👕'},
 {id:'kv',part:0,n:'Tröja "I ❤️ Kvicksund"',pris:100,i:'👕'},
 // William 1.07: KVD-tröjan, byxorna, skorna och kepsen är borta. Låsta saker från achievements-appen:
 {id:'weed',part:0,n:'Tröja "Weed"',pris:100,i:'🌿',lock:'dealer',color:4},
 {id:'hippie',part:-1,n:'Hippieglasögon',pris:100,i:'🕶️',lock:'candy'},
 {id:'googly',part:-1,n:'Googly eyes-glasögon',pris:100,i:'👀',lock:'bad'},
]
let owned=[],prints=['','','','']
try{const o=JSON.parse(localStorage.getItem('kvd.merch'));if(Array.isArray(o))owned=o.filter(id=>MERCH.some(m=>m.id===id))}catch{}
try{const p=JSON.parse(localStorage.getItem('kvd.prints'));if(Array.isArray(p)&&p.length===4)prints=p.map((id,i)=>owned.includes(id)&&MERCH.find(m=>m.id===id).part===i?id:'')}catch{}
const partNames=['Tröjtryck','Byxtryck','Skotryck','Kepstryck']
// ===== William 1.07: ACHIEVEMENTS (appen "Achievements" i telefonen) =====
// Uppgifter som låser upp saker. Klarade sparas i kvd.ach. KVach(id) klarar en (anropas där det händer i spelet).
const ACH=[
 {id:'speed',i:'📸',n:'Fartdåre',how:'Kör förbi fartkameran på Kvicksundsvägen i '+MISSION+' km/h.',gives:'Du får köpa Sidvind GT i Bilsalongen'},
 {id:'coral',i:'🚢',n:'Ombord!',how:'Landa bilen på lastdäcket på Coral Ivory.',gives:'Coral Ivory-lacken till Pilen RS'},
 {id:'dealer',i:'🌿',n:'Känner en kille',how:'Hitta snubben i skjulet i skogen vid Tumbo.',gives:'Tröjan "Weed" i merch-appen'},
 {id:'candy',i:'🍭',n:'Candy trip',how:'Var full och hög på samma gång.',gives:'Hippieglasögon i merch-appen'},
 {id:'bad',i:'👹',n:'Bad trip',how:'Ha otur med svampen.',gives:'Googly eyes-glasögon i merch-appen'},
 {id:'isak',i:'🕺',n:'Hemma hos Isak',how:'Åk hem till Isaks stuga och dansa.',gives:'RB1-lackeringen till alla bilar'},   // Isak 1.38
 {id:'ica',i:'🛒',n:'Stammis',get how(){return 'Handla för totalt '+ICAMAL+' kr på ICA. Du har handlat för '+Math.min(ICAMAL,icaKopt)+' kr.'},gives:'ICA-lacken till Pilen RS'},   // Kevin 1.40
 {id:'icalast',i:'🚚',n:'Åkarn',get how(){return 'Kör '+10+' leveranser med lastbilen. Du har kört '+Math.min(10,globalThis.KVleveranser?.()||0)+'.'},gives:'ICA-lacken till lastbilen'},
 {id:'gammel',i:'🐟',n:'Du fångade den',how:'Något stort sägs simma runt i Kvicksund. Fråga dem som fiskar.',gives:'Något hemligt till Pilen RS hos Kvickan Customs'},   // William 0.160
 {id:'fiskopedia',i:'🐠',n:'Fiskopedia',how:'Klara ut hela Fiskopedia i mobilen: alla stjärnor på alla fiskar.',gives:'Något hemligt. Fråga Micke'},   // William 0.180
 {id:'festfisk',i:'🎉',n:'Festprissen',how:'Hemligt. Alla är på festen, även någon du inte väntar dig.',gives:'Något hemligt till Pilen RS hos Kvickan Customs'},   // William 0.263
 {id:'sixten',i:'👁️',n:'Den som gick under bron',get how(){return SIXTEN.hur},gives:'En rostig nyckel'},
 {id:'sixten2',i:'🕯️',n:'Tolv över tre',get how(){return (KVachHas('sixten')||SIXTEN.steg?'':'Fortsätter där Den som gick under bron slutar.<br>')+SIXTEN.hur},gives:'Något som kommer när man ringer'},   // Filip 0.197: texten är alltid den senaste ledtråden
 {id:'fyren',i:'🏮',n:'Avlösningen',get how(){return FYR.hur},gives:'En stormlykta och titeln Fyrvaktare'},{id:'fyralla',i:'🗂️',n:'Alla ljög om samma natt',get how(){return 'Hitta alla bevis och fynd i Fyren på Kattskär. Du har '+(FYR.kvar||'0 av 20')+'.'},gives:'Hela sanningen'},
 {id:'fyrtrappa',i:'👤',n:'Någon stod i trappan',how:'Hemligt. Titta noga.',gives:'Ett svar'},{id:'fyrlykta',i:'🕯️',n:'Lyktan syntes hela vägen',how:'Hemligt. Säg det han behöver höra.',gives:'Lite frid'},   // Filip 0.202
 {id:'fageln',i:'🐦',n:'Fågeln',how:'Hemligt. Flyg långt och landa mjukt.',gives:'En hemlig lack till Pilen RS'},   // William 0.226
 {id:'fiskmax',i:'🌊',n:'Mästerfiskaren',get how(){return 'Nå högsta fiskelevel. Du är på level '+(globalThis.KVFISKE?.lv||1)+' av 5.'},gives:'Lacken Mälaren till Pilen RS'},   // William 0.238, lackerna finns i lacker.js
 {id:'last15',i:'🚛',n:'Olles bästa förare',get how(){return 'Kör 15 lastbilsuppdrag åt Olles åkeri. Du har kört '+Math.min(15,globalThis.KVleveranser?.()||0)+'.'},gives:'Åkerilacken till Pilen RS'},
 {id:'taxi30',i:'🚕',n:'Kör på!',get how(){return 'Nå taxilevel 30: ett uppdrag är en level. Du är på '+Math.min(30,globalThis.KVtaxiresor?.()||0)+'.'},gives:'Taxilacken till Pilen RS'},
 {id:'jump',i:'🪂',n:'Parkbänkshoppet',how:'Hoppa från bordet på Piren och landa på gräset vid Stensjöpärlan inom fem sekunder.',gives:'20 % snabbare springfart, för alltid'},
 {id:'hio',i:'⛳',n:'Hole in one',how:'Slå i bollen på första slaget på golfbanan.',gives:'Golfklubban hos vapenhandlaren'},   // William 0.253
 {id:'wanted',i:'🚨',n:'Most Wanted',how:'Ha tre stjärnor i fem minuter och överlev.',gives:'Polislacken till Pilen RS'},   // William 0.252
 {id:'alla',i:'🏆',n:'The Completionist',get how(){const n=ACH.length-1;return 'Få alla andra achievements. Du har '+Math.min(n,achDone.filter(i=>i!=='alla').length)+' av '+n+'.'},gives:'Guldlacken till Pilen RS och nyckeln till ett jetplan'},   // sist. Nya achievements räknas med av sig själva
]
let achDone=[];try{const a=JSON.parse(localStorage.getItem('kvd.ach')||'[]');if(Array.isArray(a))achDone=a.filter(id=>ACH.some(q=>q.id===id))}catch{}
const achHas=id=>achDone.includes(id),allaAndra=()=>ACH.every(a=>a.id==='alla'||achHas(a.id))
if(achHas('alla')&&!allaAndra())achDone=achDone.filter(i=>i!=='alla')   // William 0.238: det har kommit nya att ta
if(trap.best>=MISSION&&!achHas('speed'))achDone.push('speed')
globalThis.KVach=id=>{
 const a=ACH.find(a=>a.id===id);if(!a||achHas(id))return
 achDone.push(id);try{localStorage.setItem('kvd.ach',JSON.stringify(achDone))}catch{}
 notify('🏆 Achievement: '+a.n+' · låste upp '+(a.gives.startsWith('ICA')?a.gives:a.gives.charAt(0).toLowerCase()+a.gives.slice(1)));message=4.5
 globalThis.KVM?.ach?.(id)   // William 0.182: alla ser det i rutan uppe till vänster
 globalThis.KVGARAGE?.refresh();globalThis.KVKIT?.rita();globalThis.KVP?.note?.('ACHIEVEMENTS · nu','🏆 '+a.n+' · '+a.gives)
 if(id!=='alla'&&allaAndra())setTimeout(()=>globalThis.KVach('alla'),6000)
}
globalThis.KVachHas=achHas
// William 0.160: enklare lista. Det man har kvar står överst, ett tryck visar hur man gör och vad man får.
let achOppen=''
globalThis.KVACH={namn:id=>ACH.find(a=>a.id===id)?.n,ikon:id=>ACH.find(a=>a.id===id)?.i,klara:()=>[...achDone],draw(list){
 const rad=a=>{const ok=achHas(a.id);return '<div class="mrow ach'+(ok?' ok':'')+(achOppen===a.id?' on':'')+'" data-id="'+a.id+'"><div class="mico" style="background:'+(ok?'#ffe27a':'#e4e4ea')+'">'+(ok?a.i:'🔒')+'</div><div class="minfo"><div class="n">'+a.n+'</div><div class="s">'+(ok?'✓ Klar':'Tryck för att se hur')+'</div></div><div class="pil">›</div><div class="mer"><b>Så här gör du</b>'+a.how+'<b>'+(ok?'Du fick':'Du får')+'</b>'+a.gives+'</div></div>'}
 const kvar=ACH.filter(a=>!achHas(a.id)),klara=ACH.filter(a=>achHas(a.id))
 list.innerHTML='<div class="mtop"><b>'+klara.length+' av '+ACH.length+'</b> klarade<div class="achbar"><i style="width:'+klara.length/ACH.length*100+'%"></i></div></div>'+(kvar.length?'<div class="achdel">Kvar att klara</div>'+kvar.map(rad).join(''):'')+(klara.length?'<div class="achdel">Klara</div>'+klara.map(rad).join(''):'')
 list.onclick=e=>{const r=e.target.closest('.ach');if(!r)return;achOppen=achOppen===r.dataset.id?'':r.dataset.id;for(const q of list.querySelectorAll('.ach'))q.classList.toggle('on',q.dataset.id===achOppen)}
}}
// parkbänkshoppet: först bordet på Piren (i farten), sedan gräset vid Stensjöpärlan inom fem sekunder
// Kevin 1.25: tiden startar när bilen lämnar bordet (tick), och hela stranden vid Stensjöpärlan räknas. Förut räknades
// bara gräset nära husen, och dit når man inte: bilen landar vid vattnet.
// Isak 1.38: dansa (Dansa eller Flossa) på Isaks tomt eller inne i huset i en och en halv sekund
const ISAKTOMT=[[-1203,-1364],[-1177,-1313],[-1136,-1316],[-1126,-1350],[-1150,-1371],[-1186,-1377]]
function isakDans(){
 if(achHas('isak')||!P.park||!P.emote||P.emote.id!==1&&P.emote.id!==9||performance.now()-P.emote.t0<1500)return
 let inne=false;ISAKTOMT.forEach(([x,z],i)=>{const [u,w]=ISAKTOMT[(i+5)%6];if(z>P.z!==w>P.z&&P.x<(u-x)*(P.z-z)/(w-z)+x)inne=!inne})
 if(inne)globalThis.KVach('isak')
}
const benchJump={t:0}
let achT=0
function achTick(dt){
 if((achT-=dt)<0){achT=2;if((globalThis.KVFISKE?.lv||0)>=5)globalThis.KVach('fiskmax');if((globalThis.KVleveranser?.()||0)>=15)globalThis.KVach('last15');if((globalThis.KVtaxiresor?.()||0)>=30)globalThis.KVach('taxi30')}
 if(benchJump.h>0){benchJump.h-=dt   // William 0.226: från hoppet vid Stensjöpärlan
  if(P.onTak&&!(P.airTime>0)&&!P.park&&!achHas('fageln')){const h=D.houses.find(o=>o[5]===1),dx=P.x-h[0],dz=P.z-h[1],c=Math.cos(h[4]),s=Math.sin(h[4]);if(Math.abs(dx*c+dz*s)<h[2]/2+5&&Math.abs(dz*c-dx*s)<h[3]/2+5){benchJump.h=0;globalThis.KVach('fageln')}}}
 if(achHas('jump')||P.park)return
 if(benchJump.t>0)benchJump.t-=dt
 if(benchJump.t>0&&!(P.airTime>0)&&P.z<-345&&P.z>-520&&Math.abs(P.x+10)<90&&!KM.wet?.(P.x,P.z)){benchJump.t=0;globalThis.KVach('jump')}
}
// provrummet på Navet: ett val per plagg man har köpt merch till
function drawPrintPick(){
 const box=$('printPick');if(!box)return
 box.innerHTML=''
 partNames.forEach((name,part)=>{
  const mine=MERCH.filter(m=>m.part===part&&owned.includes(m.id));if(!mine.length)return
  const l=document.createElement('label');l.textContent=name
  const s=document.createElement('select');s.id='print'+part
  s.innerHTML='<option value="">Inget tryck</option>'+mine.map(m=>'<option value="'+m.id+'">'+m.n.replace(/^\S+ /,'')+'</option>').join('')
  s.value=prints[part];s.onchange=fit;l.append(s);box.append(l)
 })
}
const printNow=()=>prints.map((id,i)=>$('print'+i)&&P.shop?$('print'+i).value:id)
function fit(){
 P.style=fields.map(k=>fabrics[$(k).selectedIndex]?.[1]||null)
 P.style.push(printNow().join('.'))
 P.style.push((P.salon?hairPick:hair||'0.0')+glassCode())   // William 0.99: frisyren från Azitas (st[5] = "frisyr.färg.glasögon")
 P.style.push(kropp||'180.78.1.0.0')   // Andersson 1.33: kroppen från Azitas (st[6] = "längd.vikt.axlar.hud.skägg")
 if(P.shop&&!P.salon){const n=fields.filter((k,i)=>$(k).selectedIndex!==look[i]).length;$('lookCost').textContent=n?n+' plagg · '+n*100+' kr (du har '+junCash+' kr)':'Tryck på en färg för att prova'}
}
function saveMerch(){try{localStorage.setItem('kvd.merch',JSON.stringify(owned));localStorage.setItem('kvd.prints',JSON.stringify(prints));localStorage.setItem('kvd.look',JSON.stringify(look))}catch{}}
// paketet är hämtat: ta på plagget direkt
function wearMerch(id,color){
 const m=MERCH.find(m=>m.id===id);if(!m)return
 if(m.part<0){if(!glassOwned.includes(id))glassOwned.push(id);glassOn=id;saveGlasses();fit();return}   // William 1.07: glasögon
 if(!owned.includes(id))owned.push(id)
 look[m.part]=color;prints[m.part]=id;saveMerch()
 fields.forEach((k,i)=>$(k).selectedIndex=look[i]);drawPrintPick();fit()
}
const shopColor={}
globalThis.KVSHOP={draw(list){
 const row=m=>{const c=shopColor[m.id]??m.color??0,locked=m.lock&&!achHas(m.lock),glass=m.part<0
  if(locked){const a=ACH.find(a=>a.id===m.lock)
   return '<div class="mrow locked"><div class="mico" style="background:#d9d9de">🔒</div><div class="minfo"><div class="n">'+m.n+'</div><div class="lk">Låses upp med achievementet '+a.n+'</div></div><button disabled>Låst</button></div>'}
  const have=glass&&glassOwned.includes(m.id)
  return '<div class="mrow"><div class="mico" style="background:'+(glass?'#fff4c2':fabrics[c][1])+'">'+m.i+'</div><div class="minfo"><div class="n">'+m.n+'</div>'+
   (glass?'<div class="lk">Väljs sedan i frisörstolen på Azitas</div>':'<div class="dots">'+fabrics.map(([n,h],j)=>'<i title="'+n+'" data-m="'+m.id+'" data-c="'+j+'" style="background:'+h+'"'+(j===c?' class="on"':'')+'></i>').join('')+'</div>')+'</div>'+
   '<button data-buy="'+m.id+'"'+(junCash<m.pris||have?' disabled':'')+'>'+(have?'Köpt':m.pris+' kr')+'</button></div>'}
 const way=ica.orders.length?'<div class="mnote">📦 '+ica.orders.length+' på väg med Ollkens Åkeri</div>':ica.parcels.length?'<div class="mnote">📦 Hämta på ICA Nära Bron</div>':''
 list.innerHTML='<div class="mtop">Plånbok: <b>'+junCash+' kr</b></div>'+way+MERCH.map(row).join('')+'<div class="mfoot">Levereras av Ollkens Åkeri till ICA Nära Bron, 1–2 min</div>'
 for(const d of list.querySelectorAll('[data-c]'))d.onclick=()=>{shopColor[d.dataset.m]=+d.dataset.c;this.draw(list)}
 for(const b of list.querySelectorAll('[data-buy]'))b.onclick=()=>{
  const m=MERCH.find(m=>m.id===b.dataset.buy);if(junCash<m.pris)return
  junCash-=m.pris
  ica.orders.push({id:m.id,color:shopColor[m.id]??m.color??0,due:ica.t+60+Math.random()*60,code:1000+Math.floor(Math.random()*9000)})
  notify('Beställt: '+m.n+' · −'+m.pris+' kr · Ollkens Åkeri levererar till ICA');this.draw(list)}
}}
for(let [i,k]of fields.entries()){
 $(k).innerHTML=fabrics.map(([n])=>'<option>'+n+'</option>').join('')+(i===3?'<option>Utan keps</option>':'')
 $(k).selectedIndex=look[i];$(k).onchange=fit
}
fit()
// William 0.99: Azitas Salong. Sätt dig i stolen och välj frisyr och färg, 100 kr per klippning.
const HAIRS=['Kort','Rakad','Lång','Tuppkam','Afro','Hästsvans','Lugg','Lockigt','Page','Knut','Flätor','Mittbena','Hockeyfrilla','Bakåtslick','Dreads','Lockar','Två knutar','Sidfläta','Lång med lugg','Flattop','Flint','Undercut'],HAIRCOL=[['Brun','#553320'],['Svart','#1f1b1a'],['Blond','#d8b45a'],['Röd','#b5461f'],['Grå','#9a9a98'],['Blå','#2f6fd0'],['Rosa','#e46aa5']]
// Andersson 1.36: vilka frisyrer som visas först för manlig och kvinnlig. Knappen "Visa alla" tar fram resten.
var HAIRKON=[[0,1,13,21,19,3,12,20,11,6,7,4,14,2,9],[2,18,15,8,11,5,17,10,9,16,6,7,4,14,0,1]],hairAlla=false
var hair='0.0',hairPick='0.0';try{const v=localStorage.getItem('kvd.hair');if(/^\d{1,2}\.\d$/.test(v||'')&&HAIRS[+v.split('.')[0]])hair=v}catch{}
// Andersson 1.33: kroppen väljs gratis på Azitas (fliken Kropp i karaktar.js, ritas i bodyOn i life.js)
var kropp='180.78.1.0.0';try{const v=localStorage.getItem('kvd.kropp');if(/^\d{3}\.\d{2,3}(\.\d){3}((\.\d){4,5})?$/.test(v||''))kropp=v}catch{}
// William 1.04: glasögon. Solglasögon köps på Azitas (inga bakis). Fler låses upp med achievements (merch-appen).
var GLASSES=[{id:'',n:'Inga'},{id:'sun',n:'Solglasögon',pris:150},{id:'hippie',n:'Hippieglasögon'},{id:'googly',n:'Googly eyes'}]
var glassOwned=[],glassOn=''
try{const o=JSON.parse(localStorage.getItem('kvd.glasses')||'[]');if(Array.isArray(o))glassOwned=o.filter(id=>GLASSES.some(g=>g.id===id));const w=localStorage.getItem('kvd.glassOn')||'';if(glassOwned.includes(w))glassOn=w}catch{}
function saveGlasses(){try{localStorage.setItem('kvd.glasses',JSON.stringify(glassOwned));localStorage.setItem('kvd.glassOn',glassOn)}catch{}}
function glassCode(){return '.'+(GLASSES?Math.max(0,GLASSES.findIndex(g=>g.id===glassOn)):0)}
function hairDraw(){
 const [s,c]=hairPick.split('.').map(Number)
 const forst=HAIRKON[kropp.split('.')[5]==='1'?1:0],visas=hairAlla?HAIRS.map((n,i)=>i):forst.includes(s)?forst:[...forst,s]
 $('hairStyles').innerHTML=visas.map(i=>'<button data-s="'+i+'"'+(i===s?' class="on"':'')+'>'+HAIRS[i]+'</button>').join('')+'<button id="hairAlla">'+(hairAlla?'Visa färre':'Visa alla '+HAIRS.length)+'</button>'
 $('hairCols').innerHTML=HAIRCOL.map(([n,hx],i)=>'<i title="'+n+'" data-c="'+i+'" style="background:'+hx+'"'+(i===c?' class="on"':'')+'></i>').join('')
 $('hairAlla').onclick=()=>{hairAlla=!hairAlla;hairDraw()}
 for(const b of $('hairStyles').querySelectorAll('[data-s]'))b.onclick=()=>{hairPick=b.dataset.s+'.'+c;hairDraw();fit()}
 for(const b of $('hairCols').children)b.onclick=()=>{hairPick=s+'.'+b.dataset.c;hairDraw();fit()}
 // William 1.04: solglasögonstället
 $('glassRow').innerHTML=GLASSES.filter(q=>!q.id||q.id==='sun'||glassOwned.includes(q.id)).map(q=>'<button data-g="'+q.id+'"'+(q.id===glassOn?' class="on"':'')+'>'+q.n+(q.pris&&!glassOwned.includes(q.id)?' · '+q.pris+' kr':'')+'</button>').join('')
 for(const b of $('glassRow').children)b.onclick=()=>{const q=GLASSES.find(q=>q.id===b.dataset.g)
  if(q.pris&&!glassOwned.includes(q.id)){if(junCash<q.pris){notify('Du har inte råd · '+q.pris+' kr');return}junCash-=q.pris;saveWallet();glassOwned.push(q.id);notify(q.n+' · −'+q.pris+' kr · ingen bakis när du har dem på dig')}
  glassOn=q.id;saveGlasses();hairDraw();fit()}
 $('hairCost').textContent=hairPick===hair?'Din frisyr nu: '+HAIRS[s]+', '+HAIRCOL[c][0].toLowerCase():'100 kr (du har '+junCash+' kr)'
}
function salon(open,save=false){
 if(save&&hairPick!==hair){if(junCash<100){notify('Du har inte råd · klippningen kostar 100 kr');return}
  junCash-=100;saveWallet();hair=hairPick;try{localStorage.setItem('kvd.hair',hair)}catch{}notify('Ny frisyr · −100 kr')}
 keys={};P.dragging=false;P.shop=open;P.salon=open;P.turntable=-.16;hairPick=hair
 $('salon').hidden=!open;$('hud').classList.toggle('shopOn',open)
 if(open){hairDraw();KARAKTAR.oppna()}fit()   // Andersson 1.33: karaktären
 if(!open)BUTIK.sluta(P)
}
$('hairOK').onclick=()=>salon(false,true)
$('hairExit').onclick=()=>salon(false)
$('hairTurn').onclick=()=>P.turntable+=Math.PI/2
let klader=0
// William 0.239: bara det man står vid. Färgerna är rutor att trycka på, och trycken man har köpt syns under
function kladDraw(){
 const n=['Tröjor','Byxor','Skor','Kepsar'][klader],k=$(fields[klader]),l=klader===3?[...fabrics,['Utan keps',null]]:fabrics;$('kladNamn').textContent=n.toUpperCase()
 $('kladVal').innerHTML=l.map(([t,c],i)=>'<button data-i="'+i+'" class="'+(i===k.selectedIndex?'on':'')+'"><i style="background:'+(c||'repeating-linear-gradient(45deg,#fff3 0 4px,transparent 4px 8px)')+'"></i>'+t+(i===look[klader]?' <small>har på dig</small>':'')+'</button>').join('')
 for(const b of $('kladVal').children)b.onclick=()=>{k.selectedIndex=+b.dataset.i;kladDraw();fit()}
 fields.forEach((f,i)=>{const p=$('print'+i);if(p)p.closest('label').hidden=i!==klader})
}
function dress(open,saveLook=false,del=0){   // del: vilket ställ man står vid (William 0.239)
 if(saveLook){   // William 0.99: varje nytt plagg kostar 100 kr
  const n=fields.filter((k,i)=>$(k).selectedIndex!==look[i]).length
  if(junCash<n*100){notify('Du har inte råd · '+n+' plagg kostar '+n*100+' kr');return}
  if(n){junCash-=n*100;saveWallet();notify(n+' plagg · −'+n*100+' kr')}
  look=fields.map(k=>$(k).selectedIndex)
  prints=printNow()   // Isak 0.58: trycken från merch-shoppen
  saveMerch()
 }
 keys={};P.dragging=false;P.shop=open;P.turntable=-.16
 $('boutique').hidden=!open;$('hud').classList.toggle('shopOn',open)
 klader=del;fields.forEach((k,i)=>$(k).selectedIndex=look[i]);drawPrintPick();if(!open)BUTIK.sluta(P);fit();if(open)kladDraw()
}
// Andersson 1.33: karaktären på Azitas (karaktar.js): flikarna Stats, Stil och Achievements bredvid Frisyr
const KARAKTAR=karaktar(P,{
 stats(){const s=globalThis.KVstats(),hopp=achHas('jump')
  return {...s,namn:globalThis.KVM?.board?.[0]?.n||'Du',level:levelOf(xp),hopp,fart:Math.round((100+buffs().spd)*(hopp?1.2:1)),drift:score.s.bestDrift||0,pengar:junCash}},
 stil:()=>['Tröja','Byxor','Skor','Keps'].map((del,i)=>({i,del,namn:fabrics[look[i]]?.[0]||'Ingen',farg:fabrics[look[i]]?.[1],valt:prints[i],
  tryck:MERCH.filter(m=>m.part===i&&owned.includes(m.id)).map(m=>[m.id,m.n.replace(/^\S+ /,'').replaceAll('"','')])})),
 flik:f=>BUTIK.flik(P,f),   // William 0.239
 kropp:()=>kropp,
 valjKropp(k){const byt=k.split('.')[5]!==kropp.split('.')[5];kropp=k;if(byt){hairAlla=false;hairDraw()}try{localStorage.setItem('kvd.kropp',k)}catch{}fit()},
 achievements:()=>ACH.map(a=>({...a,klar:achHas(a.id)})),
 valjTryck(i,id){if(id&&!owned.includes(id))return;prints[i]=id;saveMerch();drawPrintPick();fit()}
})
// Oskar: gör din gubbe (nygubbe.js)
const GUBBE=nygubbe(P,{tyger:fabrics,frisyrer:HAIRS,harfarger:HAIRCOL,forst:kv=>HAIRKON[kv],las:()=>({kropp,hair,look:[...look]}),
 prova(v){kropp=v.kropp;hair=hairPick=v.hair;look=[...v.look];fields.forEach((k,i)=>$(k).selectedIndex=look[i]);drawPrintPick();fit()},
 spara(){try{localStorage.setItem('kvd.kropp',kropp);localStorage.setItem('kvd.hair',hair)}catch{}saveMerch()}})
fit()   // Andersson 1.33: sparad frisyr och kropp syns direkt när spelet startar
$('outfitOK').onclick=()=>dress(false,true)
$('outfitExit').onclick=()=>dress(false)
$('rotateLook').onclick=()=>P.turntable+=Math.PI/2

$('use').onclick=interact
let bilVagar=null
const openGarage=$('garageBtn').onclick
// Kevin 1.17: blir bilen snodd (P.lost) kan man hämta ut en ny i garaget för CAR_COST kr. Den ställs på närmaste väg.
// Frågan visas i en egen ruta, för texterna i spelet syns inte på startsidan.
const carBox=document.createElement('div');carBox.id='carBox';carBox.hidden=true
{const st=document.createElement('style');st.textContent=`#carBox{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:#05101acc}#carBox[hidden]{display:none}
#carBox div{width:min(400px,92vw);background:#0d1924;border-top:4px solid #d6ff36;border-radius:8px;padding:20px 22px;color:#fff;font:16px UI,Arial;box-shadow:0 18px 60px #0009}
#carBox h3{margin:0 0 8px;font:26px Race,Arial;color:#d6ff36}#carBox p{margin:0 0 16px;line-height:1.4}
#carBox button{font:inherit;cursor:pointer;border:0;border-radius:6px;padding:10px 16px;margin-right:8px;background:#1d3446;color:#fff}#carBox button.main{background:#d6ff36;color:#0b1720}#carBox button:disabled{opacity:.45;cursor:default}`
 document.head.appendChild(st);document.body.appendChild(carBox)}
// William 0.154: man väljer bil i garaget. William 0.163: det ligger i ICAs baksida (icagarage.js).
let garUte=false
const GAR=()=>globalThis.KVGAR
// William 0.234: Kvickan Customs. När nosen på min egen bil når porten rullar bilen in av sig själv. garArm: först när man har varit en bit
// utanför porten kan det hända igen, så att man inte åker in direkt när man lämnar
let garArm=true
function verkNos(){
 const G=GAR();if(!G||home||P.garage||P.park||P.small||P.craft||P.passenger||P.bus||P.jet||P.doorSeq||P.rag||P.bail||P.foot||P.golf||P.boj||P.tumble||SR.aktiv)return
 const L=P.model===8||P.model===5?4.4:2.2,q=KVICAGAR.port(P.x+cos(P.a)*L,P.z+sin(P.a)*L)
 if(!q||q>.8){if(!q||q>2.5)garArm=true;return}
 if(!garArm||cos(P.a-G.a)>-.4)return
 garArm=false
 if(P.loan||P.fram){notify('Kvickan Customs tar bara emot din egen bil');message=3;return}
 if(JOBB.aktiv){notify('Avsluta jobbet först');message=3;return}
 repair();keys={}
 if(P.model===8||P.model===5)P.vx=P.vz=P.yaw=0   // för långa för rummet: de visas i studion och står kvar utanför
 else{const fullt=q=>KVCARS.concat(remoteLeft(),globalThis.KVM?.rides||[],globalThis.KVM?.spelare||[]).some(e=>Math.hypot(e.x-q.x,e.z-q.z)<3.4),B=[...G.rutor].reverse().find(q=>!fullt(q))||G.rutor[1];warp(B.x,B.z,G.a)}
 unlockMouse();menu(true);garUte=true;openGarage()
}
// en fråga med två knappar mitt på skärmen
globalThis.KVfraga=(rubrik,text,ja,nej,fn)=>{
 carBox.innerHTML=`<div><h3></h3><p></p><button class="main"></button><button class="no"></button></div>`
 carBox.querySelector('h3').textContent=rubrik;carBox.querySelector('p').textContent=text
 const [a,b]=carBox.querySelectorAll('button');a.textContent=nej;b.textContent=ja
 a.onclick=()=>{carBox.hidden=true};b.onclick=()=>{carBox.hidden=true;fn()};carBox.hidden=false}
function tillGaraget(){const G=GAR();if(G&&!JOBB.gps({name:'Kvickan Customs',x:G.utanfor.x,z:G.utanfor.z,framme:'Framme · kör in med nosen genom porten'}))notify('Avsluta jobbet först');else notify('GPS: Kvickan Customs')}
SKROT.init({T,P,notify:(t,s=3)=>{notify(t);message=s},namn:lastNamn,flak:()=>1.24,ljud:()=>sound,
 far:b=>b[0]===2||b[0]===1&&b[1]!==HUSBIL&&b[1]!==POLISBIL&&!KVTJANST.ar(b[1]),bort:pa=>{if(pa)tagLast(null);else tillSkroten()}})
GARAGE.init({T});VERK.ljudInit({ljud:()=>sound});MEK.init({P,nav,pris:0,ute:()=>KVCARS.some(minBil),kr:()=>junCash,garage:()=>tillGaraget(),sparad:()=>saveCars(),
 vag:(x,z)=>nearest(x,z,bilVagar??=segments.filter(s=>!s.cycle&&!s.bridge)),hinder:q=>[3.4,0,-3.4].some(f=>solidAt(q.x+cos(q.a)*f,q.z+sin(q.a)*f,1))||KVCARS.concat(remoteLeft(),globalThis.KVM?.rides||[]).some(e=>Math.hypot(e.x-q.x,e.z-q.z)<4.4),   // Kevin 0.198
 level:b=>deck(D,b.roadId,b.x,b.z),hojd:b=>roadHeight(D,b.roadId,b.x,b.z),
 upptagen:()=>P.boj||P.cell?'Du sitter ju hos polisen. Ring när du är ute.':P.craft||P.swim||P.ship||P.dack?'Jag kan inte köra bil på vattnet!':P.passenger||P.bus||P.jet||P.gote?'Kliv av först, så kommer jag.':P.under||P.casino||P.shop?'Gå ut först, så att jag hittar dig.':'',
 hamta:(pris,i)=>{if(pris){junCash-=pris;saveWallet()}slappBil();P.lost=false;ingenKopia();KVGARAGE.valj(i);KVGARAGE.personligBil(i);repair()},notify:(t,s=2.6)=>{notify(t);message=s}})
$('done').addEventListener('click',()=>{if(P.garage)return;if(!P.loan)ingenKopia();if(garUte){garUte=false;menu(false)}})   // Kevin 1.24   // William 0.84
// Kevin: kugghjulet i startmenyn visar/döljer de mindre valen (trafik, spelgupp, skador, ljus, slumphändelser)
$('helpBtn').onclick=()=>$('help').hidden=false;$('helpX').onclick=()=>$('help').hidden=true;$('help').onclick=e=>{if(e.target===$('help'))$('help').hidden=true}   // William 0.232
// Kevin 0.49: emotes till fots – X öppnar menyn, välj med 1–0 eller musen. Man slutar när man går.
const canEmote=()=>!P.jet&&!home&&!!P.park&&!P.craft&&!P.golf&&!P.shop&&!P.foot&&$('overlay').hidden
// Andersson 0.63: slåss med vänster musknapp när man går (pekskärm: ett kort tryck). Handen växlar mellan höger och vänster för varje slag.
// Gubben vänder sig först dit kameran tittar. Träffen avgörs i KVM.punch (world.js) och skickas till den som blev träffad,
// som knuffas bakåt. Tre träffar inom 6 sekunder slår ner en, och då ligger man kvar i 3 sekunder.
let tap=null
const friHand=()=>canEmote()&&!P.aerial&&!P.junDown&&!(P.knock>0)&&!P.boj,canPunch=()=>friHand()&&!globalThis.KVP?.isOpen   // Kevin 0.195: man kan fiska med telefonen uppe, men inte slåss
function punchClick(){
 if(!canPunch())return
 if(!NYFORS.slass()){   // Oskar: i slagsmålet i Nyfors är det nävarna som gäller
 if(RPG.klick())return   // Oskar 0.230
 if(VAPEN.klick())return   // William 0.240
 if(FISKE.klick())return   // William 0.160: spöet
 if(POLIS.klick())return   // Andersson 1.41: taser, batong
 }
 const now=performance.now();if(now-(P.punchAt||0)<300)return
 if(P.camA){P.a+=P.camA;P.camA=0}
 const br=NYFORS.slass(),mal=br?NYFORS.sikta():VAPEN.las()   // Oskar 0.276: den närmaste framför en. Gubben vänds inte och dras inte dit
 P.hand=P.hand===-1?1:-1
 const spark=!br&&sparkLage(mal),fram=mal?(mal.x-P.x)*cos(P.a)+(mal.z-P.z)*sin(P.a):0
 // Oskar 0.282: ett kort steg rakt fram, dit man redan är vänd, så att näven når fram. Man vrids inte mot någon
 P.punch={side:P.hand*(spark?2:1),t0:now,done:false,steg:spark||P.ship?0:mal?clamp(fram-NAVE,0,.8):.15,gatt:0};P.punchAt=now;P.emote=null;emoteMenu(false)
 punchSound(false)
}
// Oskar 0.248: står man bredvid något (en bil, en vägg, ett träd) och ingen går att slå blir slaget en spark. Den som sitter på
// en cykel eller moppe sparkas av. Man sparkar dit man är vänd. Svarar om det blir en spark.
const SPARKT=.24,NAVE=.8,SLAGT=.12   // NAVE = så nära den andra man står när näven träffar (life.js mäter samma), SLAGT = när armen är ute
function sparkSak(){   // {x,z,bil}: närmaste punkten på det man når med foten
 let b=null;const y=P.jumpY||0;wb=walkBoxes()
 for(const q of wb){if(q.h<y+.35||q.level!=null&&Math.abs(q.level-(P.level||0))>1.2)continue
  const c=cos(q.a),s=sin(q.a),dx=P.x-q.x,dz=P.z-q.z,f=clamp(dx*c+dz*s,-q.L,q.L),r=clamp(dz*c-dx*s,-q.W,q.W),x=q.x+f*c-r*s,z=q.z+f*s+r*c,d=Math.hypot(x-P.x,z-P.z)
  if(d<.02||d>1||((x-P.x)*cos(P.a)+(z-P.z)*sin(P.a))/d<.4)continue
  if(!b||d<b.d)b={x,z,d,bil:!q.sten}}
 if(b)return b
 for(const d of [.35,.6,.85]){const x=P.x+cos(P.a)*d,z=P.z+sin(P.a)*d;if(solidAt(x,z,0))return {x,z,d,bil:false}}
 return null}
function sparkLage(mal){
 if(P.ship||P.swim||(P.roofY||0)<(P.jumpY||0)-.6)return false
 const c=mal?.sort==='folk'&&mal.slag==='c'||!mal?globalThis.KVsparkCyklist?.(P,true):null,m=globalThis.KVM?.spark?.(true)
 if(c||m){if(c)SNUT.brott('skada',P.x,P.z);return true}
 if(mal&&mal.d<1.9||globalThis.KVpunchWalker?.(P.x,P.z,P.a,heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0),1,true))return false
 return !!sparkSak()}
function sparkTraff(){
 if(globalThis.KVsparkCyklist?.(P)||globalThis.KVM?.spark?.()){punchSound(true);return}
 const s=sparkSak();if(s)sparkSound(s.bil)}
// den som sitter på en cykel eller moppe och blir sparkad av en annan spelare
globalThis.KVsparkad=(namn,x,z)=>{
 if(home||P.park||P.small!==2&&P.small!==5)return
 const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);if(d>4)return
 const nx=d>.05?dx/d:1,nz=d>.05?dz/d:0
 P.kastad={vx:(P.vx||0)*.6+nx*5,vz:(P.vz||0)*.6+nz*5,force:8};throwOff();punchSound(true);notify(namn+' sparkade av dig');message=2;damage(8)}
function punchTick(){
 const p=P.punch;if(!p)return
 const t=(performance.now()-p.t0)/1000
 if(Math.abs(p.side)===2){if(!p.done&&t>=SPARKT){p.done=true;sparkTraff()}if(t>.7)P.punch=null;return}   // Oskar 0.248
 if(!p.done&&t>=SLAGT){p.done=true   // Andersson 0.63: först andra spelare, annars fotgängarna (life.js)
  if(NYFORS.slag(p.side)||globalThis.KVM?.punch?.(p.side)||globalThis.KVpunchWalker?.(P.x,P.z,P.a,heightAt(D,P.x,P.z)+(P.level||0)+(P.jumpY||0),p.side)&&(SNUT.brott('skada',P.x,P.z),true)||SNUT.slag(P.x,P.z,P.a)||CORAL.slag(p.side))punchSound(true)}
 if(t>.42)P.punch=null
}
function gotHit(name,x,z,side=-1){
 if(home||!P.park||P.craft||P.golf||P.shop||P.foot||P.junDown||P.knock>0)return
 const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);if(d>3)return   // för långt bort: ett gammalt slag
 const nx=d>.05?dx/d:-cos(P.a),nz=d>.05?dz/d:-sin(P.a),now=performance.now()
 P.kbx=nx*3.2;P.kbz=nz*3.2;P.hurt=now;P.hurtSide=(side>0?1:-1)*(nx*cos(P.a)+nz*sin(P.a)>0?2:1);P.emote=null;punchSound(true)   // Oskar 0.248: 2 = bakifrån
 P.hits=(P.hits||[]).filter(t=>now-t<6000);P.hits.push(now)
 if(P.hits.length>=3){P.hits=[];P.knock=3;P.kbx*=.5;P.kbz*=.5;P.punch=null;P.emote={id:Math.abs(P.hurtSide)===2?18:10,t0:now,langd:3};notify(name+' slog ner dig');P.senast={av:name,sort:'nave',t:now};damage(22);return}
 notify(name+' slog dig');P.senast={av:name,sort:'nave',t:now};damage(5)
}
globalThis.KVgotHit=gotHit
// Isak 0.66: kidsgänget på Södra Kvicksundsvägen (life.js). Står man still när de hunnit ikapp slår de ner en och tar
// hälften av pengarna (minst 20 kr, aldrig mer än man har). Svarar hur mycket de tog.
globalThis.KVgangRob=(x,z)=>{
 if(home||!P.park||P.foot||P.knock>0)return -1
 const now=performance.now(),d=Math.hypot(P.x-x,P.z-z)||1
 P.kbx=(P.x-x)/d*2.4;P.kbz=(P.z-z)/d*2.4;P.hurt=now;P.hurtSide=-1;P.hits=[];P.knock=3;P.punch=null;P.emote={id:P.kbx*cos(P.a)+P.kbz*sin(P.a)>0?18:10,t0:now,langd:3};punchSound(true);P.senast={av:'Kidsen',sort:'nave',t:now};damage(20)
 const take=Math.min(junCash,Math.max(20,Math.floor(junCash/2)))
 junCash-=take;saveWallet()
 notify(take?'Kidsen slog ner dig och tog '+take+' kr':'Kidsen slog ner dig, men du hade inga pengar');message=3.2
 if(take)globalThis.KVP?.note?.('Banken','−'+take+' kr · rånad av kidsgänget på Södra Kvicksundsvägen')
 return take
}
globalThis.KVgangSay=t=>{notify(t);message=2}
// Andersson 0.63: där fotgängare som flyr eller slåss inte kan gå (hus och vatten), för steer i life.js
globalThis.KVbilBlocked=(x,z)=>solidAt(x,z,.7)||KM.wet(x,z)&&!(grid.get(cell(x,z))?.r||[]).some(s=>{const t=clamp(((x-s.x)*s.u+(z-s.z)*s.v)/s.l,0,1);return Math.hypot(x-s.x-t*s.u,z-s.z-t*s.v)<s.w/2+.3})   // William 0.146: en påkörd bil på bron stannar vid räcket
globalThis.KVnpcBlocked=(x,z)=>solidAt(x,z,.15)||KM.wet(x,z)&&!PL.walk(x,z)
// kort ljud: ett sus när man slår, en duns när det träffar
function punchSound(hit,k=1){   // Kevin 0.156: k = styrkan, svagare för slag en bit bort
 const S=sound;if(!S?.ac||!S.out)return
 const ac=S.ac,t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain()
 o.type=hit?'triangle':'sine';o.frequency.setValueAtTime(hit?170:520,t);o.frequency.exponentialRampToValueAtTime(hit?48:200,t+(hit?.16:.09))
 g.gain.setValueAtTime((hit?.55:.07)*k,t);g.gain.exponentialRampToValueAtTime(.001,t+(hit?.2:.1))
 o.connect(g).connect(S.out);o.start(t);o.stop(t+.22)
}
function sparkSound(bil){   // Oskar 0.248: foten mot plåt, eller en dov duns mot en vägg
 punchSound(true,bil?.8:.6);const S=sound;if(!bil||!S?.ac||!S.out)return
 const ac=S.ac,t=ac.currentTime
 for(const [f,v,l] of [[196,.2,.22],[463,.11,.16],[821,.06,.1]]){const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.setValueAtTime(f*1.05,t);o.frequency.exponentialRampToValueAtTime(f*.94,t+l)
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(S.out);o.start(t);o.stop(t+l+.02)}}
globalThis.KVslagljud=(hit,k)=>{if(playing&&!home)punchSound(hit,k)}
function emoteMenu(on){const m=$('emotes');if(!m)return;m.hidden=!on;if(on)unlockMouse();cursorState()}   // Kevin 1.17: spelet släpper musen självt, annars trodde det att man tryckte Esc och gick till startsidan
function startEmote(i){emoteMenu(false);if(!canEmote())return;P.emote={id:i,t0:performance.now()};keys={};P.duck=false;notify(globalThis.KVEMOTES?.[i]||'Emote')}
{const m=$('emotes');(globalThis.KVEMOTES||['Vinka','Dansa','Jubla','Klappa','Tumme upp','Peka','Sitta','Armhävningar','Facepalm','Flossa']).forEach((n,i)=>{
 const b=document.createElement('button');b.innerHTML='<kbd>'+(i+1)%10+'</kbd>'+n;b.onclick=()=>startEmote(i);m.append(b)})}
window.onkeydown=e=>{
 if(!carBox.hidden){if(e.code==='Escape')carBox.hidden=true;return}   // Kevin 1.17
 if(P.golf)return golfUI.key(e,true)
 if(P.casino&&(globalThis.KVBJ?.sitter||globalThis.KVBILJ?.sitter||globalThis.KVLAG?.inreder))return   // Filip 0.158: bjbord.js tar tangenterna
 if(P.casino){if(e.code==='Escape')KVCASINO.close();return}   // Kevin 0.61
 if(P.salon){if(e.code==='Escape')salon(false);return}   // Andersson 1.33: Esc går ut från Azitas (förut stängdes bara Navet)
 if(P.shop){
  if(e.code==='Escape')dress(false)
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON')dress(false,true)
  return
 }
 if(P.garage&&VERK.rullar){VERK.hoppa();e.preventDefault();return}
 if(P.garage){if(e.code==='Escape'&&VERK.bak())return;if(e.code==='Escape'||e.code==='Enter'&&e.target?.tagName!=='BUTTON')$('done').click();return}   // Kevin 1.22: Enter på en knapp trycker på knappen
 let k=e.code;if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(k))e.preventDefault()
 if(k==='Tab'&&!e.target?.closest?.('input,textarea'))e.preventDefault()   // Kevin 1.16: även när man håller in Tab, annars hoppade webbläsaren runt mellan knapparna
 if(e.repeat){
  if(!home&&$('overlay').hidden&&['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k))keys[k]=true
  return
 }
 if(VAPEN.meny){if(k==='Escape')VAPEN.stang();return}   // William 0.240
 if(k==='KeyR'&&VAPEN.nr&&!home&&!e.target?.closest?.('input,textarea')&&VAPEN.ladda())return
 if(P.vaska){if(k==='Escape'||k==='KeyI')FISKE.vaska(false);return}   // William 0.160: inventoryt
 if(k==='KeyI'&&!home&&$('overlay').hidden&&!e.target?.closest?.('input,textarea')){FISKE.vaska(true);return}
 if(!$('help').hidden){if(k==='Escape')$('help').hidden=true;return}
 if(k==='Escape'&&!$('emotes').hidden){emoteMenu(false);return}   // Kevin 1.17
 if(k==='Escape'){if(!$('overlay').hidden)$('close').click();else if(!home)menu(true);return}
 if(k==='KeyH'&&!home&&$('overlay').hidden&&!e.repeat){tutaNu();return}   // William 0.222


 if(k==='Enter'&&P.aerial&&ADMIN.on&&!home&&$('overlay').hidden&&!e.target?.closest?.('input,textarea')){const [u,v]=P.aerial,r=nearest(u,v,segments);if(r&&r.dist<80)tpTill(r.x,r.z,r.a,r.s.name||'vägen');else{notify('Ingen väg i närheten');message=3}return}   // Oskar 0.246
 if(k==='KeyM'){if($('overlay').hidden)show();else $('close').click();return}
 if(!$('overlay').hidden){if(k==='Enter'&&$('src').hidden)$('go').click();return}
 if(home&&['Enter','KeyW','ArrowUp','Space'].includes(k))menu(false)
 if(P.jet&&!home&&!['KeyF','KeyC','KeyP','Tab'].includes(k)){pedal(k,true);return}   // Kevin 0.178: Q och E lutar planet
 if((P.knock>0||P.boj)&&/^Key[EFRX]$/.test(k))return   // Andersson 0.63: nedslagen: vänta tills du är uppe igen
 if(k==='KeyX'&&!e.target?.closest?.('input,textarea')){if(!home&&!P.park&&!P.craft&&!P.golf&&!P.shop)notify('Kliv ur bilen med F först · emotes gör man till fots');emoteMenu(canEmote()&&$('emotes').hidden);return}
 if(!$('emotes').hidden&&/^Digit\d$/.test(k)){startEmote((+k.slice(5)+9)%10);return}
 if(k==='Tab'&&!e.target?.closest?.('input,textarea')){e.preventDefault();if(!e.repeat)board(true);return}   // William 0.75: poängtavlan
 if(!home&&$('emotes').hidden&&/^Digit[1-7]$/.test(k)&&!e.target?.closest?.('input,textarea')){useSlot(+k.slice(5)-1);return}   // Isak 0.56: hotbaren
 if(!$('emotes').hidden&&!canEmote())emoteMenu(false)
 if(!home&&k==='KeyE'&&!CARL.includes(action()))interact()
 if(!home&&k==='KeyF')door()
 if(k==='KeyZ'&&!home&&!e.target?.closest?.('input,textarea')){if(P.rull||(keys.ShiftLeft||keys.ShiftRight)&&rulla())return;ctrlDuck=false;if(P.duck)P.duck=false;else if(canEmote()&&!P.swim){P.duck=true;P.emote=null}return}   // Oskar 0.242
 if(k==='KeyJ'&&!home&&!e.repeat&&!e.target?.closest?.('input,textarea')&&JOBB.avbryt())return   // Andersson 1.41: avbryt jobbet
 if(!home&&k==='KeyJ'&&trap.time>0)retryTrap()
 if(k==='KeyN'&&!home&&P.craft){toggleRoute();return}
 if(k==='KeyV'&&!home&&!P.splash)aerial()
 if(k==='KeyC'&&!home)cameraMode()

 if(k==='KeyL'&&!home&&!e.target?.closest?.('input,textarea')&&POLIS.vaxlaBla())return   // Andersson 1.41: blåljus (B är bron)

 pedal(k,true)}
// Gilliniels 0.172: Fånga även korta bromstryck mellan två bildrutor.
function pedal(k,down){
 if(k==='KeyS'||k==='ArrowDown'){
  if(down&&!keys[k]&&(keys.KeyW||keys.ArrowUp)&&!P.park&&!P.airTime&&P.vx*cos(P.a)+P.vz*sin(P.a)>1){
   keys.bromsTid=performance.now();keys.rull=1.1
  }
  if(!down&&performance.now()-keys.bromsTid>250)keys.rull=0
 }
 keys[k]=down
}
window.onkeyup=e=>{if(P.golf)return golfUI.key(e,false);if(!e.repeat)pedal(e.code,false)}
window.onblur=()=>{if(P.golf)return golfUI.blur();if(P.shop)return;keys={};P.dragging=false}
// Oskar: Ctrl duckar så länge man håller in den, men bara i helskärm. Där kan webbläsaren (Chrome och Edge) låsa W, T och N åt spelet,
// så att Ctrl+W går framåt i stället för att stänga fliken. Esc låses inte, den lämnar helskärm som vanligt.
// Utan låset går Ctrl+W inte att stoppa. Då frågar webbläsaren först, men bara om Ctrl hålls in mitt i spelet.
let ctrlLas=false,ctrlNere=false,ctrlDuck=false
const ctrlSkriv=e=>!!e.target?.closest?.('input,textarea'),ctrlFull=()=>!!document.fullscreenElement||matchMedia('(display-mode: fullscreen)').matches
let ctrlHall=false,ctrlTid=0
// Oskar: rulla åt det håll man går. Bara mannekängen kan, den vanliga gubben duckar som förut
function rulla(){
 const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),s=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 if(!f&&!s||P.rull||!canEmote()||P.swim||P.rag||P.knock>0||P.dack||(P.jumpY||0)>(P.roofY||0)+.05||!globalThis.KVMANNE?.har(globalThis.KVgubbe?.g))return false
 P.rull={t0:performance.now(),a:P.a+(P.camA||0)+Math.atan2(s,f)};P.duck=ctrlDuck=false;P.emote=P.punch=null;return true
}
function ctrlSlapp(){ctrlNere=ctrlHall=false;if(ctrlDuck){ctrlDuck=false;P.duck=false}}
document.addEventListener('fullscreenchange',()=>{
 ctrlSlapp();ctrlLas=false
 if(document.fullscreenElement)navigator.keyboard?.lock?.(['KeyW','KeyT','KeyN']).then(()=>{if(!document.fullscreenElement)return;ctrlLas=true;if(!home)notify('Håll in Ctrl för att ducka')},()=>{if(!home)notify('Webbläsaren låste inte tangentbordet, så Ctrl+W kan stänga fliken')})
 else navigator.keyboard?.unlock?.()
})
addEventListener('keydown',e=>{
 if(e.code==='F11'&&document.fullscreenEnabled){e.preventDefault();if(!e.repeat)$('full').click();return}   // F11 ger samma helskärm som knappen, annars går tangenterna inte att låsa
 if(isAlt(e)){ctrlSlapp();return}   // AltGr skickar Ctrl först
 if(e.key==='Control'||e.key==='Meta')ctrlNere=true
 else if(!e.ctrlKey&&!e.metaKey||e.code==='KeyR'||e.code==='F5')ctrlNere=false   // omladdning ska inte fråga
 if(!ctrlFull()||ctrlSkriv(e))return
 if(e.key==='Control'){if(e.repeat)return;const n=performance.now(),dubbel=n-ctrlTid<350;ctrlTid=dubbel?0:n;ctrlHall=true;if(dubbel&&rulla()||P.rull)return   // Ctrl två gånger = rulla
  if(!P.duck&&canEmote()&&!P.swim){ctrlDuck=P.duck=true;P.emote=null}}
 else if(e.ctrlKey&&/^(Key|Digit|Space)/.test(e.code))e.preventDefault()
},true)
addEventListener('keyup',e=>{if(e.key==='Control'||e.key==='Meta')ctrlSlapp()},true)
addEventListener('blur',ctrlSlapp)
addEventListener('beforeunload',e=>{if(ctrlNere&&!home){ctrlNere=false;e.preventDefault();e.returnValue=''}})
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pedal(b.dataset.key,true);b.classList.add('active')}
 b.onlostpointercapture=()=>{pedal(b.dataset.key,false);b.classList.remove('active')};b.oncontextmenu=e=>e.preventDefault()}
P.lost='hemma'   // William 0.154: man börjar till fots och bilen står i garaget
starts[0]=icaSpawn();warp(...(BOSTAD.start()||starts[0]).slice(1));ingenKopia()   // Oskar 0.187: man börjar vid sitt hus om man äger ett
// William 0.221: den personliga bilen (den man senast ringde Micke efter) står på ICA-parkeringen, i den lediga ruta som är närmast dörrarna,
// och man står vänd mot den. Rutan väljs om när man trycker på Starta, för först då vet man var de andra har ställt sina bilar.
let startBil=null
function stallStartbil(vid){   // vid: egna platser att välja mellan (vårdcentralen), annars ICA-parkeringen
 const l=vid||KVTR.start().sort((a,b)=>Math.hypot(a.x-58,a.z+147)-Math.hypot(b.x-58,b.z+147)),M=globalThis.KVM,bilar=KVCARS.concat(remoteLeft(),(M?.spots||[]).map(q=>({x:q[0],z:q[1]})),M?.rides||[],M?.spelare||[],cars)
 const s=l.find(s=>!bilar.some(e=>Math.hypot(e.x-s.x,e.z-s.z)<2.6));if(!s)return
 P.park=startBil={x:s.x,z:s.z,a:s.a,roadId:-1,level:0,under:false,far:0};P.lost=false
 if(!vid&&Math.hypot(P.x-58,P.z+147)<8){P.a=Math.atan2(s.z-P.z,s.x-P.x);P.warp=true}
}
stallStartbil()
// William 0.234: spelet minns var man var. Laddar man om sidan står man där igen, med sin bil bredvid sig
let platsT=3
function minnsPlats(dt){
 if((platsT-=dt)>0)return;platsT=2
 if(P.craft||P.dock||P.passenger||P.bus||P.jet||P.gote||P.ship||P.golf||P.swim||P.splash||P.casino||P.shop||P.salon||P.under||P.boj||P.cell||P.rag||P.bail||P.airTime||P.aerial||P.onTak||P.knock>0||SR.aktiv||deadUntil||(P.level||0)>.4||KM.wet?.(P.x,P.z))return
 const m=P.loan||P.fram||P.small?minPlats():P.park&&!P.park.gone?P.park:P.park?null:P
 try{localStorage.setItem('kvd.plats',JSON.stringify([P.x,P.z,P.a,...(m?[m.x,m.z,m.a]:[])].map(v=>Math.round(v*100)/100)))}catch{}
}
// en plats för bilen nära (x,z): fri från väggar, andra bilar och vatten, och helst inte mitt på vägen
function bilPlats(x,z,a0){
 const L=P.model===8||P.model===5?4:1.9,y0=heightAt(D,x,z),M=globalThis.KVM,bilar=KVCARS.concat(remoteLeft(),M?.rides||[],cars);let bast=null,b0=1e9
 for(let r=3;r<=22;r+=1.6)for(let i=0;i<16;i++){const u=x+cos(i*PI/8)*r,w=z+sin(i*PI/8)*r,v=nearest(u,w,bilVagar??=segments.filter(s=>!s.cycle&&!s.bridge)),a=v&&v.dist<12?v.a:a0
  const p=r+(v&&v.dist<(v.s.w||6)/2-1.2?9:0)+Math.abs(heightAt(D,u,w)-y0)*6;if(p>=b0||KM.wet?.(u,w))continue
  if([-1,0,1].some(k=>solidAt(u+cos(a)*k*L,w+sin(a)*k*L,1.05)||KM.wet?.(u+cos(a)*k*L,w+sin(a)*k*L))||bilar.some(e=>Math.hypot(e.x-u,e.z-w)<(L>3?6:3.4)))continue
  b0=p;bast={x:u,z:w,a}}
 return bast}
function tillSist(){
 let q=null;try{q=JSON.parse(localStorage.getItem('kvd.plats'))}catch{}
 if(!Array.isArray(q)||!q.every(v=>Number.isFinite(v)&&Math.abs(v)<2e4)||q.length<3||KM.wet?.(q[0],q[1]))return false
 const [x,z,a,u,w,b]=q,sam=u!=null&&Math.hypot(u-x,w-z)<1.5   // satt man i bilen står bilen där och man själv bredvid
 let p=null
 if(u!=null&&Math.hypot(u-x,w-z)<30&&!KVCARS.concat(remoteLeft(),globalThis.KVM?.rides||[]).some(e=>Math.hypot(e.x-u,e.z-w)<3))p={x:u,z:w,a:b}
 p||=bilPlats(x,z,a);if(!p)return false
 let X=x,Z=z;if(sam||Math.hypot(p.x-x,p.z-z)<1.6)for(const [f,r] of [[0,-1.9],[0,1.9],[-3.4,0],[3.6,0]]){X=p.x+cos(p.a)*f-sin(p.a)*r;Z=p.z+sin(p.a)*f+cos(p.a)*r;if(!solidAt(X,Z,.35))break}
 P.lost=false;startBil={x:p.x,z:p.z,a:p.a,roadId:-1,level:0,under:false,far:0};tillFots(X,Z,a,startBil);P.lost=false;return true
}
function topDown(P,menu){
 const cv=$('view');cv.width=innerWidth;cv.height=innerHeight;let c=cv.getContext('2d')
 if(P.golf){
  const g=P.golf,[x,z]=g.ball
  c.translate(cv.width/2,cv.height*.63);c.rotate(-g.aim-PI/2);let scale=innerHeight/Math.max(28,g.dist*2.7);c.scale(scale,scale);c.translate(-x,-z)
  c.drawImage(map,KM.x0,KM.z0,KM.W,KM.H)
  for(let [p,color] of [[g.hole.pin,'#ff4328'],[g.end,'#deff32'],[g.ball,'white']]){
   c.beginPath();c.arc(...p,7/scale,0,2*PI);c.fillStyle=color;c.fill()
  }
  return
 }
 c.fillStyle='#13516a';c.fillRect(0,0,cv.width,cv.height);c.translate(cv.width*(menu?.7:.5),cv.height*.65);c.rotate(-P.a-PI/2);c.scale(4,4);c.translate(-P.x,-P.z);c.drawImage(map,KM.x0,KM.z0,KM.W,KM.H)
 c.translate(P.x,P.z);c.rotate(P.a);c.fillStyle='#ed3c22';c.fillRect(-6,-3,12,6);c.fillStyle='#1b2b34';c.fillRect(-2,-2.6,5,5.2)}
// Kevins delar i world.js (spela tillsammans, telefonen, förarplatsen) läser och ändrar spelets inställningar.
// I Kevins version låg allt i en enda fil. Här delas de via globalThis så att world.js kan nå dem.
globalThis.$=$
for(const [n,get,set] of [['P',()=>P],['home',()=>home],['playing',()=>playing],['keys',()=>keys],['sound',()=>sound],['cars',()=>cars],
 ['traffic',()=>traffic,v=>traffic=v],['humps',()=>humps,v=>humps=v],['trafficTick',()=>trafficTick,v=>trafficTick=v],
 ['damageOn',()=>damageOn,v=>damageOn=v],['eventsOn',()=>eventsOn,v=>eventsOn=v],['lightMode',()=>lightMode,v=>lightMode=v]])
 Object.defineProperty(globalThis,n,{get,set:set||(()=>{}),configurable:true})
Object.assign(globalThis,{notify,settings,damageSetting,eventSetting,timeSetting,lightModes,lightNames,ENGINES,KARTMOTOR,KVv12:v12,shapeCurve,advanceTraffic})
let draw
try{draw=world($('view'),D);D.padsOn=true
 // William 0.218: runda krockytor på stenarna, och mjuka buskar i stället för väggar
 try{const bort=KR.start(P,(x,z)=>grid.get(cell(x,z))?.b,add,D.lake?.stones);for(const g of grid.values())if(g.b.some(b=>bort.has(b)))g.b=g.b.filter(b=>!bort.has(b))
  KR.small=(P,sp)=>{score.crash();hit(P,Math.min(20,sp*.4),-cos(P.a),-sin(P.a),0)}}catch(e){console.error(e)}
 // William 1.08: tomtgränserna. Vägar (och gång- och cykelbanor), vatten och hus hoppas över.
 try{const onRoad=(x,z)=>{const g=grid.get(cell(x,z));if(!g)return false
   for(const s of g.r.concat(g.c)){const t=Math.max(0,Math.min(1,((x-s.x)*s.u+(z-s.z)*s.v)/s.l)),dx=s.x+s.u*t-x,dz=s.z+s.v*t-z;if(dx*dx+dz*dz<(s.w/2+1.6)**2)return true}
   return false}
  const t0=performance.now()
  globalThis.KVtomter=tomter({T,D,scene:globalThis.KVscene,height:(x,z)=>heightAt(D,x,z),blocked:(x,z)=>onRoad(x,z)||solidAt(x,z)||!!D.noTree?.(x,z),wet:(x,z)=>KM.wet(x,z),
   onHit:fence=>{if(fence)globalThis.KVscare?.()}})
  // William 0.219: små vilda buskar på gräset längs vägarna
  const t1=performance.now(),nb=gronska({D,scene:globalThis.KVscene,mat:KR.mat,H:(x,z)=>heightAt(D,x,z),blocked:(x,z)=>onRoad(x,z)||solidAt(x,z)||!!D.noTree?.(x,z),wet:(x,z)=>KM.wet(x,z)})
  console.log('tomter',Math.round(t1-t0)+' ms, buskar',Math.round(performance.now()-t1)+' ms',nb.join('/'))}catch(e){console.error(e)}}catch(e){console.error(e);let replacement=document.createElement('canvas');$('view').replaceWith(replacement);replacement.id='view';draw=topDown;$('eyebrow').textContent='2D-läge · WebGL saknas'}
$('ready').textContent='Gå online';$('start').disabled=false
const doorButton=$('door'),radarUI=$('radar')
doorButton.onclick=door
function retryTrap(){
}
$('retry').hidden=true   // William 0.223: ingen förflyttning tillbaka till kameran
function toggleRoute(){
 P.chart=!P.chart;notify(P.chart?'Sjörutt på':'Sjörutt av')
}
$('chart').onclick=toggleRoute
function updateMode(speed){
 $('chart').hidden=!P.craft||!!P.aerial
 $('chart').setAttribute('aria-pressed',String(P.chart))
 $('chart').textContent='N · Sjörutt '+(P.chart?'på':'av')
 let onFoot=!!P.park
 let label=action()
 $('use').hidden=!label;$('use').textContent=label?(CARL.includes(label)?'F · ':'E · ')+label:''
 $('hud').classList.toggle('onSea',!!P.craft)
 const hint=P.small&&!P.park&&!(P.loan&&!P.loan.ride)?P.spec[0]:P.loan&&!P.park&&!P.craft?P.spec[0]+'':P.craft?seaGuide():P.rig.hook&&!P.park?BTR.hint():P.x<92.7&&marinaDistance(90,-56)<9?'Kyrkan · Bakom Navet':!P.park&&marinaDistance(101,-57)<10?'Navet · Kliv ur med F':P.park&&marinaDistance(101,-57)<15&&!BUTIK.inne(P.x,P.z)?'Navet · Gå till den gröna entrén':''
 const atBar=PL.atJunBar(P)
 const barInfo=atBar?'Tikibar · '+junCash+' kr'+(junCash<junPrice?' · För lite pengar':!hotFits(['raket'])?' · Hotbaren är full':''):''
 const warning=false
 icaTick();casinoTick();skjulTick(Math.min(.25,(performance.now()-(skj.t||performance.now()))/1000));skj.t=performance.now();gymTick()
 const info=P.junDown?'':warning?'En till inom '+Math.ceil(junDrinks[0])+' s och du dör · '+junCash+' kr':barInfo||gymInfo()||icaInfo()||hint
 $('activity').hidden=!info||!!P.aerial;$('activity').textContent=info
 {const b=buffs(),tags=[]   // William 1.04: uppe till vänster syns vad man är påverkad av
  if(DRUNK.n)tags.push('🍺 Full ×'+DRUNK.n+' · '+Math.ceil(DRUNK.t)+' s')
  if(globalThis.KVfx)tags.push(...globalThis.KVfx())
  tags.push(...KLUBB.lista())
  if(b.str)tags.push('💪 +'+b.str+'% styrka');if(b.spd)tags.push('🦶 '+(b.spd>0?'+':'')+b.spd+'% fart');if(b.hp)tags.push('❤️ +'+b.hp+'% HP')
  if(DRUNK.hang)tags.push('🥴 Bakis · '+Math.ceil(DRUNK.hang)+' s')
  const s=home?'':tags.join('\n');if($('buffs').textContent!==s)$('buffs').textContent=s;$('buffs').hidden=!s}
 $('hud').classList.toggle('walking',onFoot)
 doorButton.hidden=SR.aktiv||!!P.craft||!!P.aerial||!!P.splash||!onFoot&&(speed>.85||P.airTime>0)
 const close=nearDoor()
 const smallRide=P.small&&!(P.loan&&!P.loan.ride)
 doorButton.hidden||=onFoot&&(!close||!!label)   // William 0.232: står "Kliv in" redan i den andra knappen behövs inte den här
 $('doorLabel').textContent=onFoot?'Kliv in':P.small&&!(P.loan&&!P.loan.ride)?'Kliv av':'Kliv ur'
 doorButton.onclick=door
 $('doorKey').textContent='F'
 // William 0.232: ingen "Bilen · 9 m"
 if($('run').textContent!==(onFoot?'Spring':'Sladd')){
  $('run').textContent=onFoot?'Spring':'Sladd'
  $('forward').textContent=onFoot?'Gå':'Gas';$('reverse').textContent=onFoot?'Backa':'Broms'
 }
 let remain=-radarPosition(P.x,P.z),result=trap.time>0
 let near=remain>=-6&&remain<315&&P.roadId===9&&cos(P.a-trap.a)>.4
 radarUI.hidden=onFoot||!!P.aerial||!!P.splash||!result&&!near
 missionUI(Math.min(.1,Math.max(0,(performance.now()-(mission.t||performance.now()))/1000)),!!P.aerial||!!P.craft||!!P.golf);mission.t=performance.now()
 $('flash').style.opacity=trap.time>5.28?Math.max(0,(trap.time-5.28)*1.48):0
 if(radarUI.hidden)return
 radarUI.classList.toggle('record',result&&trap.record)
 $('radarTitle').textContent=result?trap.record?'Nytt rekord':'Uppmätt fart':'Fartkamera · 56'
 $('radarValue').textContent=result?trap.speed+' km/h':Math.max(0,Math.round(remain))+' m'
 $('radarBest').textContent=trap.best?'Rekord '+trap.best+' km/h':'Inget rekord än'
 $('retry').hidden=!result
}

const golfUI=golfControls(D,H,$,P,()=>{
 golfUI.blur();P.golf=null;keys={};P.warp=true;clock=0
 $('golf').hidden=true;document.body.classList.remove('golfing')
})
function openGolf(){
 unlockMouse();emoteMenu(false);globalThis.KVP?.close?.()   // Kevin 0.64: musen var fortfarande låst, så det gick inte att klicka på Starta rundan
 keys={};P.dragging=false;message=0
 if(sound)sound.gain.gain.value=sound.wind.gain.value=0
 document.body.classList.add('golfing');$('golf').hidden=false
 golfUI.start()
}
// Kevin 0.193: texten i rutan skrivs bara när den ändras
const TEXTER={};function TEXT(id,v){v=String(v);if(TEXTER[id]!==v){TEXTER[id]=v;$(id).textContent=v}}
let lastMenu=0,t0=performance.now()
let mapT=0
function loop(t){
 // Andersson 1.27: t kommer ibland från requestAnimationFrame (när bildrutan började) och ibland från reservtimern
 // (performance.now()), och kan då vara mindre än förra t. Då blev dt negativt, och vädret i vader.js gick åt fel håll
 // tills dimman blev mörkröd. Tiden får inte gå baklänges.
 t=Math.max(t,t0);let dt=Math.min(.32,(t-t0)*.001);t0=t
 if(globalThis.KVSMEDJA?.oppen){KVSMEDJA.frame();globalThis.KVM?.hostIdle(dt);KVC.next(loop);return}   // Oskar 0.250: vapensmedjan ritar sin egen bild
 if(P.golf){
  golfUI.update(dt);draw(P,false,dt,far);golfUI.paint();P.warp=false
  KVC.next(loop);return
 }
 if(home||!$('overlay').hidden)globalThis.KVM?.hostIdle(dt)
 // stora kartan ritas om två gånger i sekunden när andra spelare är med, så att deras prickar rör sig
 if(!$('overlay').hidden&&globalThis.KVM?.dots?.length&&t-mapT>500){mapT=t;KM.redraw?.()}
 if($('overlay').hidden){
 if(home&&P.garage){verkTick(dt);GARAGE.tick(P,dt)}   // William 0.222
 if(!home){clock+=dt
 for(let rem=dt;rem>0;rem-=.009)update(Math.min(.009,rem))
 let speed=Math.hypot(P.vx,P.vz)
 updateMode(speed)
 const limit=road&&road.dist<=road.s.w/2+1.6?road.s.limit:0
 let s=score.s
 if(POANG){$('points').hidden=false;TEXT('sum',s.total.toLocaleString('sv-SE')+' P');TEXT('best','REKORD  '+s.best.toLocaleString('sv-SE'))
 $('chain').hidden=!s.raw&&s.toast<=0
 TEXT('combo',s.raw?s.raw+' × '+Number(s.mult.toFixed(2)).toLocaleString('sv-SE'):'')
 TEXT('event',s.tag)
 $('chain').style.setProperty('--pct',Math.max(0,s.time/3.3*100)+'%')}
 $('hud').classList.toggle('skyview',!!P.aerial)

 $('hud').classList.toggle('cabin',far===2&&!P.splash&&!P.aerial)
 TEXT('limit',limit||'–')
 $('limit').classList.toggle('over',!!limit&&Math.round(speed*3.6)>limit)
 $('limit').title=limit?'Hastighetsgräns '+limit+' km/h':'Uppgift saknas'
 const knop=!!P.craft;if(knop!==loop.knop){loop.knop=knop;const e=$('num').parentElement;for(const n of e.childNodes)if(/^\s*(km\/h|knop)\s*$/i.test(n.textContent))n.textContent=knop?'knop':'km/h'}   // William 0.255: på sjön visas farten i knop
 TEXT('num',Math.round(speed*(knop?1.944:3.6)));$('bar').style.setProperty('--s',Math.min(100,speed*2.15)+'%')
 // höjden sparas: tågbrons golv över cykeltunneln gäller bara den som kommer uppifrån (platser.js)
 P.alt=H(P.x,P.z)+P.level
 $('drive').classList.toggle('on',!!P.gas)
 KVBERG.tick();TAK.tick();if(!home){MEK.tick(dt);GARAGE.tick(P,dt);verkNos();minnsPlats(dt);SKROT.tick(P,dt);globalThis.KVBILAR?.tick(dt,P);MACK.tick(dt);gamlaBilar(dt);SR.tick(dt);flakTick(dt);leftTick(dt);deadTick();achTick(dt);isakDans();FOLK.tick(dt);FEST.tick(dt);POTTSKAR.tick();HAST.tick(P);TPLAN.tick(dt,P);LOPGANG.tick();HIMLEN.tick();PAPAJUN.tick();FISKE.tick(dt);KR.tick(dt);globalThis.KVtomter?.(P,dt,!P.park&&!P.craft&&!P.splash)}
 if(!home&&!P.junDown){cashT+=dt;if(cashT>=120){cashT-=120;junCash+=10;cashFlash=2.5}}
 cashFlash=Math.max(0,cashFlash-dt)
 saveWallet()
 // Kevin 1.16: liten levelmätare ovanför pengarna
 if(lvlXp!==xp){lvlXp=xp;const l=levelOf(xp);$('lvlT').textContent='Level '+l.l;$('lvlB').style.width=(l.need?Math.round(l.into/l.need*100):100)+'%';$('lvl').title=l.need?l.into+' / '+l.need+' XP till nästa level':'Högsta level'}
 const cashTxt=junCash+' kr'+(cashFlash?'   +10':'')
 if($('cash').textContent!==cashTxt){$('cash').textContent=cashTxt;$('cash').classList.toggle('plus',cashFlash>0)}

 message-=dt;if(message<0&&$('note').textContent)$('note').textContent=''
 if(P.warp||t-miniT>32){miniT=t;KLUBB.karta(()=>HANDELSER.karta(()=>SIXTEN.karta(()=>NYFORS.karta(mini))))}}   // Kevin 1.40: minikartan ritas 30 gånger i sekunden, det räcker
 if(!home||P.garage||P.skapar||t-lastMenu>67||P.warp){draw(P,home,dt,far);lastMenu=t}P.warp=false}
 audio(Math.hypot(P.vx,P.vz));KVC.next(loop)}
KVC.next(loop)
