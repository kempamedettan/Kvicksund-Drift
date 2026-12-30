// Oskar: Nyfors i Eskilstuna och början på smuggeluppdraget. Man pratar med Digge på perrongen i Kvicksund, tar tåget och kommer upp ur
// gångtunneln vid Tunnelplan på en egen karta: Östra Åsgatan med det långa huset med rött tak, de två höghusen och Loppis.
// Byggt efter foton och husens lägen i OpenStreetMap. Kartan ligger långt utanför Kvicksund (NX, NZ), som klubben, och byggs först när någon åker dit.
// Egna mått här: x åt höger i flygbilden (mot spåren), z nedåt längs gatan. Allt fast man krockar med står i MUR och läggs in vid start.
//
// plats(D, …) körs från prepare i platser.js (golven och krockytorna, även perrongen i Kvicksund). game.js: init, tick, label/use (E), walk, karta.
// Nätet: nf i myState = när mitt extratåg kommer (sekunder i rummets klocka), så att alla ser samma tåg. Uppdraget gäller bara den som pratade med Digge.
import * as T from './three.js'
import {groundAt} from './terrain.js'
import {geo as lovgeo} from './lov.js'
import {ladda as stamladda} from './stam.js'
import {TAGFILM,SX,SZ,DIGGE} from './tagfilm.js'
import {parka} from './parka.js'
import {affischer,AFF} from './rp.js'
import {BRAK} from './brak.js'
import {FORM as TUVA} from './grastuva.js'
const {sin,cos,PI,abs,min,max,floor,hypot,atan2,round}=Math
const NX=60,NZ=8300,Y=14
const X0=-101,X1=-3.5,Z0=64.6,Z1=227                 // så långt kan man gå
// till höger om tunneln: gatan fram till öppningen mellan långa huset och tegelhuset (Norra Brogatan), och 28 m in i den. Sedan är det stängsel.
// Tegelhuset finns inte i OpenStreetMap, men kvarterets gräns gör det. [x0, z0, x1, z1, bommarnas mitt längs stängslet]: framsidan är till höger om linjen sedd uppifrån
const TEGEL={x0:-128,x1:-70.9,z:66.8,djup:13,norr:-37,h:3.7,n:5},GRAND=-100.4,NORR=64
const STANGT=[[TEGEL.x1,NORR,-50.4,NORR,9.4],[GRAND,84.4,GRAND,TEGEL.z-2.2,9.2],[-24,98.6,-3.6,98.6,0]]
const fritt=(u,v)=>v>=99.6?u>-74:u<-73?u>GRAND+.45&&v>64.9&&(v<84.2||iFris(u,v)):u<-50.9&&v>NORR+.45||u>-52&&v>98.9&&u>-24
const START=[-25.5,104.2,PI],HEM=[-22.6,104.6]    // där man kommer upp ur tunneln, och där man går ner igen
// perrongen i Kvicksund (ritas i world.js): början, riktning, längd. f längs spåret, r bort från det
const PX=22.7,PZ=-108.65,PA=1.214,PL_=116,PH=.61,LUCKA=[28,36],KUB=[24.5,.6]
const per=(f,r)=>[PX+cos(PA)*f-sin(PA)*r,PZ+sin(PA)*f+cos(PA)*r]

// ---------------------------------------------------------------- husen: hörn, riktning längs fasaden, längd, djup. r = in i huset
const HUS64={x:-73.3,z:84,a:atan2(142.1,4.7),L:142.2,D:13.3}      // långa huset med rött tak (gatan på r=0)
const HUS7={x0:-38.4,x1:-24.2,z0:129.4,z1:207.7,n:7,rand:0x9dbbd2,balk:0x3a5ba6,tak:0x2f4f94}
const HUS8={x0:-38,x1:-21.7,z0:16,z1:92.7,n:8,rand:0xd9b7a6,balk:0xe9e7e2,tak:0x8d6a4a,m:'putsa',f:0xe8c98e}
const LOPPIS={x0:-48.6,x1:-38.4,z0:137,z1:150.7,h:4.1}
const HUSV=[{x0:-96.4,x1:-86.7,z0:84.4,z1:97.5,h:14.6,n:5,c:0x966252,m:'tegelr'},{x0:-121,x1:-96.4,z0:84.6,z1:98,h:25.6,n:9,c:0xc4b18e,m:'putsb'}]   // husen efter långa husets gavel
const B64=(f,r)=>[HUS64.x+cos(HUS64.a)*f-sin(HUS64.a)*r,HUS64.z+sin(HUS64.a)*f+cos(HUS64.a)*r]
// Nyfors frisör i långa husets gavel, med ett rum man går in i. s = längs gaveln från västra hörnet, i = in i huset. DORR = öppningen i s
const FRIS={L:7.1,D:7.2,DORR:[3.05,4.65]},FA=HUS64.a-PI/2,FB=(s,i)=>B64(i,HUS64.D-s)
const iFris=(u,v)=>{const [x,z]=FB(0,0),s=(u-x)*cos(FA)+(v-z)*sin(FA),i=(v-z)*cos(FA)-(u-x)*sin(FA);return s>.2&&s<FRIS.L-.1&&i>-.6&&i<FRIS.D-.1}
// portarna i långa huset (0 till 7 från norr): r = hur långt in, minus är ute på gatan. RP bor i den sista
const port=(i,r)=>B64((i+.375)*HUS64.L/8,r),MAL=port(7,-1.8)
// trapphuset i sista porten, och RP:s lägenhet två trappor upp till höger. s = längs huset från portens mitt, r = in i huset. Man går in med E.
// Två halva trappor per våning: den vänstra upp till vilplanet längst in, den högra tillbaka mot gatan. LEVEL (P.level) är höjden
const TR={F:7.375*HUS64.L/8,V:2.4,S:8.1,R0:.35,R1:6.6,T0:2.6,T1:5.2,H:2.7,DORR:[.95,1.85]},TW=(s,r)=>B64(TR.F+s,r)
const TL=(u,v)=>{const c=cos(HUS64.a),q=sin(HUS64.a),x=u-HUS64.x,z=v-HUS64.z;return [x*c+z*q-TR.F,z*c-x*q]},iTrapp=(u,v)=>{const [s,r]=TL(u,v);return s>-TR.V-.05&&s<TR.S+.05&&r>.3&&r<TR.R1+.05}
const MOB=[[5.3,6.05,2.5,1],[5.3,4.3,1.3,.75],[7.75,3.9,.6,2.4],[3.1,6.2,.8,.6],[3.35,4.35,1.2,1],[2.9,4.35,.3,2.1],[7.15,.6,1.5,.6],[4.25,.6,.4,.6],[5.35,2.05,1.9,.4]]   // soffan, bordet, köket, hyllan, bänken, stången, hantelstället, skivorna, stången på golvet: [s, r, bredd, djup]
function niva(u,v,l){const [s,r]=TL(u,v),{H,T0,T1}=TR;let b=null;const n=h=>{if(abs(h-l)<.6&&(b==null||abs(h-l)<abs(b-l)))b=h}
 if(s>TR.V){n(2*H);return b}if(r<=T0){n(0);n(H);n(2*H)}else for(const k of [0,1]){if(r>=T1)n(H*(k+.5));else n(s<0?H*k+H/2*(r-T0)/(T1-T0):H*(k+.5)+H/2*(T1-r)/(T1-T0))}return b}
function trappWalk(x,z){const u=x-NX,v=z-NZ,[s,r]=TL(u,v),l=A.P.level||0,m=.25;if(r<TR.R0+m||r>TR.R1-m||s<-TR.V+m||s>TR.S-m)return null
 if(s>TR.V-m&&s<TR.V+.1+m&&(r<TR.DORR[0]+.16||r>TR.DORR[1]-.16||l<2*TR.H-.3))return null
 if(abs(s)<.16&&r>TR.T0-.1&&r<TR.T1)return null;if(s>TR.V&&MOB.some(([a,b,w,d])=>abs(s-a)<w/2+.2&&abs(r-b)<d/2+.2))return null
 const h=niva(u,v,l);return h==null?null:{x,z,roadId:-1,level:h,under:false}}
// låga saker att ta skydd bakom, och att hoppa över: [x, z, längd, djup, vinkel, höjd]. De står inte i MUR, för då går det inte att hoppa
const LAGA=[[-61.6,157.5,1.75,.72,.35,.72],[-58.3,151.5,2.2,.56,0,.82],[-63.8,165.5,1.7,.72,-.5,.72],[-57.8,168.5,2.2,.56,.25,.82],[-64.4,181.2,1.3,.7,0,1.15],[-54.2,179.4,1.5,.75,0,1.1]]
const iLag=(b,x,z,m)=>{const c=cos(b[4]),s=sin(b[4]),dx=x-b[0],dz=z-b[1];return abs(dx*c+dz*s)<b[2]/2+m&&abs(dz*c-dx*s)<b[3]/2+m}
const lagt=(u,v)=>{const P=A.P,j=P.jumpY||0,b=BRAK.bilbox();return [...LAGA,b].some(q=>q&&iLag(q,u,v,.24)&&j<q[5]-.12&&!iLag(q,P.x-NX,P.z-NZ,.22))}
// gatans mitt och halva bredd
const GATA=[[-62.6,20],[-62.2,60],[-61.7,78],[-61.6,103],[-60.6,123],[-58.8,170],[-56.9,224],[-55.6,275]],GB=3.6
const gataX=z=>{for(let i=1;i<GATA.length;i++)if(z<=GATA[i][1]){const [a,b]=GATA[i-1],[c,d]=GATA[i];return a+(c-a)*(z-b)/(d-b)}return GATA.at(-1)[0]}
// bilarna: [x, z, vinkel, sort, nr]
const BILAR=[[-54.6,143,PI/2,'car',4],[-54.3,149.5,PI/2,'car',11],[-54,156,PI/2,'car',17],[-53.8,163,PI/2,'car',22],...[132,135,141,144,150,159,162,171,177,180,189,198,204].map((z,i)=>[-12.6,z,PI+(i%3-1)*.02,'car',30+i*3])]
const LYKTOR=[[-54.6,99.6],[-46,99.6],[-36,99.6],[-49,110.4],[-39,110.4],[-54.4,120.5],[-51.8,214],[-69.2,88.5],[-55.4,82],[-55.4,70.5]]     // svarta stolpar med vita glober
const GATLYSE=[[-56.8,62],[-55.7,134],[-54,172],[-52.4,206]]
// träden: [x, z, höjd, sort] 0 = lövträd, 1 = de röda på Tunnelplan
const TRAD=[[-51.5,113.5,6.2,1],[-43,115,5.8,1],[-34.5,114,5.2,1],[-47,121.5,7,0],[-40.5,124.5,7.5,0],
 ...[101,109,117,125,133].map((z,i)=>[-67.8+i*.18,z,8.6+i%3*.7,0]),...[128,137,147,156,166,176,186,196,206,215].map((z,i)=>[-7.6+i%2*.8,z,8+i%3*.9,0]),
 [-46.5,157,6.8,0],[-49,176,5.8,0],[-46,193,6.6,0],[-48.4,211.5,7.8,0],[-43,214,8.6,0],[-37,213,7.4,0],[-31,214.5,8,0],[-46,60,7,0],[-46.6,72,5.6,1],[-46,80,5.2,1],[-46.8,88,5.8,1],[-86,75.4,7.2,0],[-12,62,8,0],[-13,76,7.4,0],[-13.5,90,8.3,0]]
// ett staket eller en låg mur att krocka med: [x, z, längd, tjocklek, vinkel, höjd]
const MUR=(()=>{const m=[],hus=(x0,x1,z0,z1,h)=>m.push([(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,0,h])
 {const {L:l,D:d,DORR:[p,q]}=FRIS,k=(s,i,w,t,h=3)=>m.push([...FB(s,i),w,t,FA,h]);m.push([...B64((HUS64.L+d)/2,HUS64.D/2),HUS64.L-d,HUS64.D,HUS64.a,11.5]);k((l+HUS64.D)/2,d/2,HUS64.D-l,d,11.5)
  k(p/2,.1,p,.2);k((q+l)/2,.1,l-q,.2);k(.1,d/2,.2,d);for(const i of [1.7,3.5,5.3])k(1.3,i,.55,.55,1);k(6.1,1.9,.6,1.7,1.1);k(6.7,4.6,.5,1.9,.5);k(3.9,6.75,1.7,.8,1)}
 hus(HUS7.x0,HUS7.x1,HUS7.z0,HUS7.z1,21);hus(HUS8.x0,HUS8.x1,HUS8.z0,HUS8.z1,24);hus(LOPPIS.x0,LOPPIS.x1,LOPPIS.z0,LOPPIS.z1,4.2);for(const h of HUSV)hus(h.x0,h.x1,h.z0,h.z1,h.h);hus(TEGEL.x0,TEGEL.x1,TEGEL.z-TEGEL.djup,TEGEL.z-2.2,20);for(let i=0;i<8;i++)m.push([TEGEL.x1-.4-i*4.08,TEGEL.z-.35,.5,.5,0,3.7])
 for(const [x,z,a] of BILAR)m.push([x,z,4.4,1.8,a,1.4])
 for(const [x,z] of [...LYKTOR,...GATLYSE])m.push([x,z,.2,.2,0,4]);for(const [x,z] of TRAD)m.push([x,z,.45,.45,0,4])
 m.push([-17.3,111.9,10,.3,0,1.2],[-17.3,106.9,10,.3,0,1.2],[-12.3,109.4,.3,5,0,2.6])                          // tunnelns murar
 m.push([-49.9,177.5,.12,51,0,1.1],[-44.2,152,11.4,.12,0,1.1],[-44.2,203,11.4,.12,0,1.1])                      // trästaketet runt gården
 m.push([-52.6,115,.6,.6,0,1],[-50.4,81,1.1,34,0,1.4],[-38.2,98.6,28.4,2,0,1.5]);for(const [a,b,c,d] of STANGT)m.push([(a+c)/2,(b+d)/2,abs(c-a)||.3,abs(d-b)||.3,0,2.1]);m.push([-61.5,NORR+1.3,9.4,1.3,0,1.3],[GRAND+1.3,75.2,1.3,9.4,0,1.3]);return m})()

let A=null,G=null,V=null,U=null,gar=false,byggs=false,svart=null,ruta=null,kub=null,tid0=0
const nu=()=>(globalThis.KVM?.now?.()??Date.now())/1000
const scen=(x,z)=>abs(x-SX)<40&&abs(z-SZ)<40   // tåget i filmscenen (tagfilm.js)
const inne=(x,z)=>scen(x,z)||x-NX>X0-60&&x-NX<X1+60&&z-NZ>Z0-60&&z-NZ<Z1+60
const nere=()=>!!A&&!A.home()&&inne(A.P.x,A.P.z)

// ---------------------------------------------------------------- golven och krockytorna, vid start
export function plats(D,{addPad}){
 addPad(NX-35,NZ+138,0,240,300,Y);addPad(SX,SZ,0,90,90,Y)
 for(const [x,z,w,d,a,h] of MUR)D.fixtures.push([NX+x,NZ+z,w,d,a,h])
 // perrongen i Kvicksund: förut var den bara ritad och man sjönk ner i den
 {const [x,z]=per(57.9,0),n=D.fixtures.length;D.fixtures=D.fixtures.filter(q=>!(q[2]>110&&hypot(q[0]-x,q[1]-z)<2));if(D.fixtures.length!==n-1)console.warn('Perrongens gamla hinder hittades inte')}   // kartan hade ett hinder över hela perrongen
 const H=(f,r)=>groundAt(D,...per(f,r))
 for(let f=2;f<PL_;f+=4){const y=H(f,0)+PH,lut=(H(f+2,0)-H(f-2,0))/2;addPad(...per(f,0),PA,4.04,5.1,y-lut,y+lut)
  if(f<LUCKA[0]||f>LUCKA[1])D.fixtures.push([...per(f,2.42),4.04,.12,PA,1.9])}
 const m=(LUCKA[0]+LUCKA[1])/2;addPad(...per(m,3.85),PA+PI/2,2.7,LUCKA[1]-LUCKA[0]-.3,H(m,2.5)+PH,H(m,5.2)+.02)     // rampen upp
}
function walk(x,z){const u=x-NX,v=z-NZ;if(iTrapp(A.P.x-NX,A.P.z-NZ))return trappWalk(x,z)
 if(u<X0||u>X1||v<Z0||v>Z1||!fritt(u,v)||A.fast(x,z)||lagt(u,v)||BRAK.halls(u,v))return null
 return {x,z,roadId:-1,level:0,under:false}}

// ---------------------------------------------------------------- ytor och former
const YT={},H={};let bilder=0
function ytorna(){
 const tex=(f,farg)=>{const t=new T.Texture();t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(farg)t.colorSpace=T.SRGBColorSpace;bilder++
  new T.ImageBitmapLoader().setOptions({imageOrientation:'flipY'}).load('./'+f+'.jpg',b=>{t.image=b;t.flipY=false;t.needsUpdate=true;bilder--},undefined,()=>bilder--);return t}
 const L=(f,n,k=2.5)=>{const m=new T.MeshLambertMaterial({vertexColors:true,map:tex(f,true)});if(n){m.normalMap=tex(f+'-n');m.normalScale.set(n,n)}m.color.setScalar(k);return m}
 YT.panel=L('ica-panel',1.2);YT.puts=L('ica-betong',.5);YT.tra=L('ica-tra',1.1);YT.asfalt=L('mark-asfalt',0,4.4);YT.grus=L('mark-grus',0,4.4)
 // egna väggar för Nyfors (Poly Haven, CC0): slät puts, fläckig äldre puts, rött tegel och ljust tegel. Alla är gjorda lika ljusa så att färgen kommer från huset
 YT.putsa=L('nyf-puts',.9);YT.putsb=L('nyf-sliten',.7);YT.tegelr=L('nyf-tegelr',.9);YT.tegels=L('nyf-tegels',.9);YT.gras=L('nyf-gras',0)
 YT.plat=new T.MeshPhongMaterial({vertexColors:true,map:tex('ica-plat',true),normalMap:tex('ica-plat-n'),specular:0x2c3034,shininess:26});YT.plat.color.setScalar(2.5)
 YT.slat=new T.MeshPhongMaterial({vertexColors:true,specular:0x24272a,shininess:40})
 YT.tegel=L('hus-tegel',.7);YT.tegel.color.setRGB(2.5,3.6,5.6);YT.ruta=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.16,depthWrite:false})
 YT.ljus=new T.MeshBasicMaterial({vertexColors:true})
 const s=skyltar();YT.skylt=new T.MeshLambertMaterial({vertexColors:true,map:s,transparent:true,alphaTest:.02,emissive:0xffffff,emissiveMap:s,emissiveIntensity:.12,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 {const a=affischer();YT.affisch=new T.MeshLambertMaterial({vertexColors:true,map:a,emissive:0xffffff,emissiveMap:a,emissiveIntensity:.12,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
 // fönster: mörkt glas som speglar himlen, samma som på ICA (icabron.js). natt tänder en del av dem
 YT.glas=new T.MeshLambertMaterial({vertexColors:true});YT.natt={value:0};YT.glas.customProgramCacheKey=()=>'nyforsglas'
 YT.glas.onBeforeCompile=s=>{s.uniforms.natt=YT.natt;s.vertexShader='varying vec3 iW,iN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\niW=(modelMatrix*vec4(position,1.)).xyz;iN=normal;')
  s.fragmentShader='uniform float natt;varying vec3 iW,iN;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 v=normalize(iW-cameraPosition),n=normalize(iN),r=reflect(v,n);float fr=.2+.7*pow(1.-abs(dot(v,n)),3.);r.x+=sin(iW.y*3.1+iW.z*1.7)*.02;
vec3 him=mix(vec3(.12,.13,.12),mix(vec3(.62,.72,.8),vec3(.2,.38,.62),smoothstep(0.,.6,r.y)),smoothstep(-.12,.16,r.y));diffuseColor.rgb=mix(diffuseColor.rgb,him,fr*(1.-.8*natt));}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float k=fract(sin(dot(floor(vec3(iW.x*.33,iW.y*.357,iW.z*.33)),vec3(12.9,78.2,37.7)))*43758.5);totalEmissiveRadiance+=step(.58,k)*natt*mix(vec3(1.,.66,.3),vec3(1.,.85,.6),k)*.75;}`)}}
const SKALA={panel:.5,puts:.33,plat:.5,tra:.6,asfalt:.25,grus:.25,slat:1,glas:1,ruta:1,tegel:.4,ljus:1,skylt:1,affisch:1,putsa:.5,putsb:.17,tegelr:.55,tegels:.6,gras:.28}
const farg=new T.Color()
function yta(m,p,n,uv,c){const h=H[m]||(H[m]={P:[],N:[],U:[],C:[]});farg.set(c);for(const i of [0,1,2,0,2,3]){h.P.push(...p[i]);h.N.push(...n);h.U.push(...uv[i]);h.C.push(farg.r,farg.g,farg.b)}}
// ram: läget där f går längs vinkeln a, r åt sidan
const RAM={x:0,z:0,c:1,s:0},ram=(x=0,z=0,a=0)=>{RAM.x=x;RAM.z=z;RAM.c=cos(a);RAM.s=sin(a)}
const pk=(f,h,r)=>[RAM.x+RAM.c*f-RAM.s*r,h,RAM.z+RAM.s*f+RAM.c*r],nk=(f,h,r)=>[RAM.c*f-RAM.s*r,h,RAM.s*f+RAM.c*r]
let UTAN=false   // utan över- och undersida: huskroppen runt trapphuset, så att inga plan skär genom trappan
function lada(m,f,h,r,l,t,d,c){const k=SKALA[m],F=[f-l/2,f+l/2],Q=[h-t/2,h+t/2],R=[r-d/2,r+d/2]
 for(const s of [0,1]){const e=s?1:-1
  {const p=[[F[0],Q[0]],[F[1],Q[0]],[F[1],Q[1]],[F[0],Q[1]]];if(!s)p.reverse();yta(m,p.map(([a,b])=>pk(a,b,R[s])),nk(0,0,e),p.map(([a,b])=>[a*k,b*k]),c)}
  {const p=[[R[0],Q[0]],[R[1],Q[0]],[R[1],Q[1]],[R[0],Q[1]]];if(s)p.reverse();yta(m,p.map(([a,b])=>pk(F[s],b,a)),nk(e,0,0),p.map(([a,b])=>[a*k,b*k]),c)}
  if(!UTAN&&(s||Q[0]>.05)){const p=[[F[0],R[0]],[F[1],R[0]],[F[1],R[1]],[F[0],R[1]]];if(s)p.reverse();yta(m,p.map(([a,b])=>pk(a,Q[s],b)),[0,e,0],p.map(([a,b])=>[a*k,b*k]),c)}}}
// en platt bit mark: hörn i ordning, höjd
// vad som ligger överst i varje halvmeterruta: där det är gräs växer det tuvor (tuvorna)
const RX=-100,RZ=22,RB=200,RL=420,RAST={h:null,g:null}
function rastrera(m,l,h){if(!RAST.h){RAST.h=new Float32Array(RB*RL).fill(-9);RAST.g=new Uint8Array(RB*RL)}
 const X=l.map(q=>(q[0]-RX)*2),Z=l.map(q=>(q[2]-RZ)*2),x0=max(0,floor(min(...X))),x1=min(RB-1,floor(max(...X))),z0=max(0,floor(min(...Z))),z1=min(RL-1,floor(max(...Z)))
 for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const i=z*RB+x;if(h<RAST.h[i])continue;let inne=false;for(let a=0,b=l.length-1;a<l.length;b=a++)if((Z[a]>z+.5)!==(Z[b]>z+.5)&&x+.5<(X[b]-X[a])*(z+.5-Z[a])/(Z[b]-Z[a])+X[a])inne=!inne;if(inne){RAST.h[i]=h;RAST.g[i]=m==='gras'?1:0}}}
function mark(m,p,h,c){const k=SKALA[m],l=p.map(([x,z])=>pk(x,h,z));rastrera(m,l,h);const a=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]);if(a>0)l.reverse();yta(m,l,[0,1,0],l.map(q=>[q[0]*k,q[2]*k]),c)}
const rekt=(m,x0,z0,x1,z1,h,c)=>mark(m,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],h,c)
// skylt på en vägg: ut = åt vilket håll den tittar i r-led (±1)
function skylt(n,f,h,r,l,t,ut,m='skylt'){const [x,y,w,q]=(m==='affisch'?AFF:RUTA)[n],u=[x/1024,(x+w)/1024],v=[1-(y+q)/1024,1-y/1024],p=[[f-l/2*ut,h-t/2,r],[f+l/2*ut,h-t/2,r],[f+l/2*ut,h+t/2,r],[f-l/2*ut,h+t/2,r]];yta(m,p.map(q=>pk(...q)),nk(0,0,ut),[[u[0],v[0]],[u[1],v[0]],[u[1],v[1]],[u[0],v[1]]],0xffffff)}
const RUTA={}
function skyltar(){const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d')
 const ny=(n,x,y,w,h,bg,t,f,s)=>{RUTA[n]=[x,y,w,h];if(bg){c.fillStyle=bg;c.fillRect(x,y,w,h)}if(t){c.fillStyle=f;c.font='900 '+s+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x+w/2,y+h/2+2,w-16)}}
 ny('loppis',0,0,512,96,'#d8232a','LOPPIS','#1a1a1a',76);ny('l1',0,104,200,96,'#f3cf2a','LOPPIS','#1a1a1a',46);ny('l2',208,104,200,96,'#d8232a','LOPPIS','#1a1a1a',46);ny('l3',416,104,200,96,'#3f83c9','LOPPIS','#1a1a1a',46)
 c.save();ny('gata',0,208,512,80,'#1f4f9a');c.fillStyle='#fff';c.font='700 50px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('Östra Åsgatan',256,250);c.restore()
 ny('spar',0,296,512,96,'#163760');c.fillStyle='#fff';c.font='700 46px Arial';c.fillText('Eskilstuna C · Till spåren',256,346,490)
 // klottret: bara slingor och påhittade former
 RUTA.klotter=[0,410,1024,250];c.save();c.translate(0,410);c.lineCap=c.lineJoin='round';let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647
 for(const [x,y,w,f,l] of [[40,150,90,'#d8433a',5],[170,120,110,'#e0523f',4],[330,95,170,'#2f7fc4',11],[330,95,170,'#1b2f5c',3],[540,90,150,'#3a2f6b',5],[300,190,330,'#1f8f86',12],[300,190,330,'#12403f',3],[690,130,200,'#6a4b9c',6],[860,180,130,'#2456a8',9],[880,80,110,'#8a3f8f',4]]){c.strokeStyle=f;c.lineWidth=l;c.beginPath();c.moveTo(x,y);const n=5+floor(w/45);for(let i=1;i<=n;i++){const q=x+w*i/n;c.bezierCurveTo(q-w/n*1.2,y-50+R()*20,q+10*R(),y+45-R()*20,q,y-20+R()*36)}c.stroke()}c.restore()
 RUTA.fordon=[800,680,128,128];c.fillStyle='#c4231c';c.beginPath();c.arc(864,744,62,0,7);c.fill();c.fillStyle='#f3a72a';c.beginPath();c.arc(864,744,42,0,7);c.fill();ny('gul',800,820,160,124,'#f0b32c');c.fillStyle='#17191c';c.font='700 24px Arial';c.textAlign='center';for(const [i,q] of ['Gäller ej','cykel','varuleverans'].entries())c.fillText(q,880,850+i*32,150);ny('frisor',0,820,780,84,'#f7f6f2');c.fillStyle='#1d2126';c.textAlign='center';c.textBaseline='middle';c.font='700 60px Georgia,serif';c.fillText('Nyfors Frisör',390,864);ny('stangt',0,680,640,120,'#f6f5f0','AVSTÄNGT','#c4231c',88);RUTA.forbud=[660,680,128,128];c.fillStyle='#f3cf2a';c.beginPath();c.arc(724,744,62,0,7);c.fill();c.strokeStyle='#c4231c';c.lineWidth=15;c.beginPath();c.arc(724,744,54,0,7);c.moveTo(686,706);c.lineTo(762,782);c.stroke()
 c.fillStyle='#17191c';c.beginPath();c.arc(724,716,9,0,7);c.fill();c.fillRect(716,727,16,30);c.fillRect(715,755,7,24);c.fillRect(726,755,7,24)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

// ---------------------------------------------------------------- husen
const VIT=0xefeeea,KARM=0xf7f7f4,SVART=0x191b1e
// ett fönster på väggen r, åt hållet ut: karm, glas och en post i mitten
function fonster(f,h,r,ut,l,t,c=KARM,post=1){lada('slat',f,h,r+ut*.02,l+.14,t+.14,.08,c);lada('glas',f,h,r+ut*.05,l,t,.05,0x2b3338);for(let i=1;i<=post;i++)lada('slat',f-l/2+l*i/(post+1),h,r+ut*.06,.07,t,.06,c);lada('slat',f,h-t/2-.09,r+ut*.09,l+.2,.05,.2,0xd9dad8)}
function* langaHuset(){   // Östra Åsgatan: tre våningar puts i olika toner, källarfönster, röda plåtremsor mellan husen, rött plåttak
 const {x,z,a,L,D}=HUS64,N=8,l=L/N,TON=[   // [vägg, bottenvåning, färg, bottenvåningens färg, sockel]: varje hus har sin egen ton och yta
  ['puts','puts',0xcdb596,0xb99f80,0x6e5a5c],['putsa','tegelr',0xe0bd6c,0x8f5f50,0x5b4a48],['putsb','putsb',0xb9c0a0,0x97a284,0x565c54],['tegelr','tegelr',0x9a6656,0x85564a,0x55494a],
  ['putsa','putsa',0xe6dcc6,0xc9a57c,0x6a5b52],['putsb','tegels',0xd79a78,0xb08d72,0x5f4c49],['tegels','tegels',0xd3b27c,0xbd9862,0x5d534c],['putsa','putsb',0xa9b7bb,0x8b9aa0,0x4d5559]]
 const TAK=10.6;ram(x,z,a)
 for(let i=0;i<N;i++){const f0=i*l,m=f0+l/2,[Y1,Y2,c,c2,c3]=TON[i];UTAN=i===7
  if(i){lada('puts',m,.55,D/2,l,1.1,D+.08,c3);lada(Y2,m,2.5,D/2,l,2.8,D,c2)}
  else{const q=FRIS.D,w=D-FRIS.L;for(const [y,t,e,k] of [[.55,1.1,.04,0x6e5a5c],[2.5,2.8,0,c2]]){lada('puts',(l+q)/2,y,D/2,l-q,t,D+e*2,k);lada('puts',q/2,y,w/2-e/2,q,t,w+e,k)}}   // frisören har ett rum i hörnet
lada(Y1,m,(3.9+TAK)/2,D/2,l,TAK-3.9,D,c);UTAN=false
  for(const [r,e] of [[0,-1],[D,1]]){lada('slat',m,3.9,r+e*.03,l,.13,.1,0xe6ddcc);lada('slat',m,TAK-.22,r+e*.05,l,.26,.14,0xe9e1d2)}   // en list mellan våningarna och en under taket
  for(const [r,ut] of [[0,-1],[D,1]]){
   if(i)lada('plat',f0,TAK/2,r+ut*.06,.34,TAK,.14,0x9c4433);lada('slat',f0+.5,TAK/2,r+ut*.1,.1,TAK,.1,0xd8d3c6)
   for(let k=0;k<4;k++){const f=f0+l*(k+.5)/4,dorr=k===1&&ut<0
    for(let v=0;v<3;v++){const h=2.65+v*2.85;if(dorr&&!v)continue
     const s=k%2?1:-1;fonster(f+s*.62,h,r,ut,1.7,1.35);fonster(f-s*1.3,h,r,ut,.75,1.35,KARM,0);lada('tra',f-s*.6,h,r+ut*.05,.62,1.42,.07,0xf1efe9)}
    if(!dorr)fonster(f,.68,r,ut,1.5,.5)
    else{lada('puts',f,1.45,r+ut*.08,1.9,2.9,.2,0x6a4a44);lada('slat',f,1.3,r+ut*.17,1.25,2.45,.08,0x2a211f);lada('glas',f,1.55,r+ut*.2,.8,1.5,.05,0x1c2226);lada('puts',f,.08,r+ut*.7,2.2,.16,1.2,0x9a9792);lada('ljus',f,2.75,r+ut*.24,.3,.16,.1,0xffe9bd)}}}
  yield}
 // taket: två fall med ståndfalsad röd plåt, hängränna, solceller, skorstenar
 const ns=3.1,ut=.45,R0=-ut,R1=D+ut,M=D/2,lut=hypot(M+ut,ns),tk=0xc4503c
 for(const [r,e] of [[R0,-1],[R1,1]]){const p=[[0,TAK,r],[L,TAK,r],[L,TAK+ns,M],[0,TAK+ns,M]],q=e<0?p:[p[1],p[0],p[3],p[2]];yta('plat',(e<0?[q[1],q[0],q[3],q[2]]:[q[1],q[0],q[3],q[2]]).map(v=>pk(...v)),nk(0,(M+ut)/lut,e*ns/lut),[[L*.5,0],[0,0],[0,lut*.5],[L*.5,lut*.5]],tk)
  lada('slat',L/2,TAK-.02,r,L+.3,.16,.16,0xe9e4da)
  for(let f=.6;f<L;f+=.62*3){const n=6;for(let i=0;i<n;i++){const t=(i+.5)/n;lada('slat',f,TAK+ns*t+.03,r+(M-r)*t,.05,ns/n+.02,abs(M-r)/n,0xb34434)}}}
 for(const f of [0,L]){const s=f?1:-1,p=[[f,TAK,0],[f,TAK,D],[f,TAK+ns*.93,M],[f,TAK+ns*.93,M]];yta(f?'putsa':'puts',(s<0?p:[p[1],p[0],p[2],p[2]]).map(v=>pk(...v)),nk(s,0,0),[[0,0],[4,0],[2,1],[2,1]],f?0xa9b7bb:0xcdb596)
  for(let v=0;v<3;v++)for(const r of [3.5,9.8]){if(!f&&r>9)continue;const [X,,Q]=pk(f,0,r),sv=[RAM.x,RAM.z,RAM.c,RAM.s];ram(X,Q,a+PI/2);fonster(0,2.65+v*2.85,0,-s,1.3,1.35);[RAM.x,RAM.z,RAM.c,RAM.s]=sv}}
 for(let i=0;i<N;i++){const f=(i+.3)*l;lada('puts',f,TAK+ns+.3,M+.7,.9,1.3,.7,0xb5523f);lada('plat',f,TAK+ns+1,M+.7,1.05,.08,.85,0x33373b)
  if(i%2===0||i===5)for(let k=0;k<3;k++)for(let j=0;j<5;j++){const t=.28+k*.2;for(const q of [-.0])lada('slat',f+1.6+j*1.12,TAK+ns*t+.2,R0+(M-R0)*t,1.06,.06,1.25,0x1c2638)}}
 yield}
function* hoghus(o){   // vita korrugerade skivor, färgade band, balkonger med tak högst upp
 const L=o.z1-o.z0,D=o.x1-o.x0,FH=2.8,B=1.1,HH=B+o.n*FH+.5,bay=L/12
 ram(o.x0,o.z0,PI/2)   // f mot söder, r mot gatan (utåt), huset på r = -D…0
 lada('puts',L/2,B/2,-D/2,L-.1,B,D-.1,0xb9b6ae);lada(o.m||'panel',L/2,(B+HH)/2,-D/2,L,HH-B,D,o.f||VIT);lada('plat',L/2,HH+.05,-D/2,L+.3,.24,D+.3,0x30343a)
 lada('panel',L*.12,HH+1.2,-D/2,6,2.4,D*.6,VIT);lada('plat',L*.12,HH+2.45,-D/2,6.3,.14,D*.6+.3,0x30343a);lada('panel',L*.62,HH+.9,-D/2,5,1.8,D*.5,VIT)
 for(const [f,r] of [[L*.1,-D*.4],[L*.14,-D*.6]]){lada('slat',f,HH+4.2,r,.1,3.6,.1,0x8a9096);for(const h of [4.6,5.2])lada('slat',f,HH+h,r+.2,.22,1.1,.12,0xc9cdd0)}
 for(let i=0;i<9;i++)for(let k=0;k<4;k++)lada('slat',L*.26+i*2.4,HH+.42,-D*.2-k*2.1,2.2,.05,1.5,0x1b2433)
 yield
 for(const [r,ut] of [[0,1],[-D,-1]])for(let i=0;i<12;i++){const f=(i+.5)*bay,balk=i%2===(o.n===7?0:1)
  for(let v=0;v<o.n;v++){const h=B+v*FH+1.55
   if(balk){lada('panel',f,h-.2,r+ut*.03,3.5,FH,.05,v%2?0xe3e4e2:VIT);fonster(f-.55,h,r,ut,1.5,1.3);lada('glas',f+.95,h-.35,r+ut*.06,.8,2.05,.05,0x2b3338)
    if(!v&&ut>0&&i%4===(o.n===7?0:1)){lada('slat',f+.95,B/2+.75,r+ut*.1,1.3,2.5,.12,o.balk);lada('glas',f+.95,B/2+.85,r+ut*.17,.9,1.9,.04,0x1c2226);continue}
    const g=B+v*FH+.1;lada('puts',f,g,r+ut*.8,3.5,.16,1.6,0xd5d5d1);lada('panel',f,g+.55,r+ut*1.6,3.5,1.05,.07,o.balk);for(const s of [-1,1]){lada('panel',f+s*1.72,g+.55,r+ut*.8,.07,1.05,1.6,o.balk);lada('slat',f+s*1.72,g+1.35,r+ut*1.57,.06,2.6,.06,0xe6e6e3)}
    lada('slat',f,g+1.12,r+ut*1.6,3.56,.07,.12,0xf2f2ef);if((i*7+v*5)%4!==1)lada('glas',f,g+1.85,r+ut*1.58,3.4,1.35,.03,0x4a555b)
    if(v===o.n-1){lada('plat',f,g+FH+.02,r+ut*.95,3.9,.1,2.1,o.tak);lada('plat',f,g+FH-.12,r+ut*1.95,3.9,.32,.06,o.tak)}
   }else{lada('panel',f,h,r+ut*.03,bay-.2,1.5,.05,o.rand);fonster(f-bay*.24,h,r,ut,1.15,1.25,KARM,0);fonster(f+bay*.24,h,r,ut,1.15,1.25,KARM,0)}}
  if(i%4===3)yield}
 // gavlarna: två rader små fönster, och ett färgat band med breda
 for(const [z,ut] of [[o.z0,-1],[o.z1,1]]){ram(o.x0,z,0);for(let v=0;v<o.n;v++){const h=B+v*FH+1.55;fonster(D*.24,h,0,ut,1,1.25,KARM,0);fonster(D*.42,h,0,ut,1,1.25,KARM,0);lada('panel',D*.78,h,ut*.03,3.4,1.5,.05,o.rand);fonster(D*.78,h,0,ut,2.6,1.3,KARM,2)}lada('panel',D*.58,(B+HH)/2,ut*.12,.5,HH-B,.24,VIT)}
 yield}
function loppis(){const {x0,x1,z0,z1,h}=LOPPIS,l=z1-z0,d=x1-x0
 ram(0,0,0);lada('putsb',(x0+x1)/2,h/2,(z0+z1)/2,d,h,l,0xe2d9c6);lada('plat',(x0+x1)/2,h+.06,(z0+z1)/2,d+.3,.2,l+.3,0x55585c)
 skylt('loppis',(x0+x1)/2+.6,3.1,z0-.03,3.4,.62,-1);skylt('klotter',(x0+x1)/2,1.35,z0-.02,d-.3,2.2,-1)
 lada('slat',x0+2.6,3.7,z0-.32,.42,1.7,.42,0x6d7276);lada('slat',x0+2.6,2.95,z0-.2,.42,.42,.5,0x6d7276);lada('slat',x0+2.6,4.6,z0-.32,.7,.12,.7,0x4e5357)
 ram(x0,z0,PI/2);lada('puts',l*.4,.35,.06,6.4,.7,.16,0x8f8a7e);fonster(l*.4,1.75,0,1,6,1.9,0x5a5f63,3);for(const [n,k] of [['l1',-2],['l2',0],['l3',2]])skylt(n,l*.4+k,2.45,.12,1.7,.5,1)
 lada('slat',l*.8,1.2,.05,1.2,2.4,.1,0x5a5f63);lada('glas',l*.8,1.35,.1,.85,1.8,.04,0x1c2226);skylt('klotter',l*.4,.34,.15,6,.6,1)
 lada('plat',l*.4,3.05,.55,6.6,.08,1.1,0x3f4448)}

// ---------------------------------------------------------------- marken, Tunnelplan och allt smått
const LOV=[],obj=(g,...q)=>LOV.push([g,q])
const kub1=()=>globalThis.KVnyBoll||(globalThis.KVnyBoll=new T.IcosahedronGeometry(.5,1))
const busk=(x,h,z,w,l,c,v=0)=>obj(lovgeo('busk',kub1()),x,h,z,w,l,w,c,v)
function hack(x0,z0,x1,z1,h,c,b=1.1){const l=hypot(x1-x0,z1-z0),n=max(1,round(l/.75));for(let i=0;i<=n;i++){const t=i/n,j=sin(i*7.3+x0)*.12;busk(x0+(x1-x0)*t+j,h*.46,z0+(z1-z0)*t-j,b*(1+.15*sin(i*3.1)),h*(1+.12*sin(i*5.7)),c[i%c.length],i*2.4)}}
const BRUN=[0x7a4a3a,0x8a5642,0x6b4034,0x7f5b45],GRON=[0x55803c,0x638f45,0x4a7236]
function staket(x0,z0,x1,z1,c=0x7d5f45,h=1){const l=hypot(x1-x0,z1-z0);ram(x0,z0,atan2(z1-z0,x1-x0));for(const y of [.3,.8])lada('tra',l/2,y*h,0,l,.08,.05,c);for(let f=.1;f<l;f+=.24)lada('tra',f,.52*h,.05,.12,1*h,.03,c);for(let f=0;f<=l;f+=2.4)lada('tra',f,.55*h,-.05,.1,1.15*h,.1,c);ram()}
function* marken(){ram()
 rekt('gras',-330,-160,260,420,-.05,0x7f9a4c)                                    // gräs åt alla håll
 // gatan med kantsten och trottoarer
 const band=(m,a,b,h,c)=>{for(let i=1;i<GATA.length;i++){const [x,z]=GATA[i-1],[u,v]=GATA[i];mark(m,[[x+a,z],[u+a,v],[u+b,v],[x+b,z]],h,c)}}
 band('asfalt',-GB-3.2,GB+3.4,.005,0x8f8d8a);band('asfalt',-GB,GB,.02,0x77777a);band('puts',-GB-.24,-GB,.035,0xc4beb4);band('puts',GB,GB+.24,.035,0xc4beb4)
 // vid långa huset: gång närmast väggen och gräsplättar mot gatan
 {const v=(f,r)=>B64(f,-r);for(let i=0;i<16;i++){const f=i*HUS64.L/16,g=f+HUS64.L/16;mark('asfalt',[v(f,0),v(g,0),v(g,2.6),v(f,2.6)],.012,0x969390)}
  for(let i=0;i<8;i++){const f=i*17.8,z0=84+f+8,z1=84+f+17.8+3;if(z1>226)continue;const a=v(f+9,2.7),b=v(f+20.5,2.7);mark('gras',[a,b,[gataX(b[1])-GB-1,b[1]],[gataX(a[1])-GB-1,a[1]]],.03,0x86a548)}}
 yield
 // tvärgatan norrut, Tunnelplan med plattor, gången till tunneln
 rekt('asfalt',-73.4,64,-58,84,.03,0x85837f);rekt('asfalt',-130,64.5,-70.8,84.6,.012,0x7d7c7c)
 for(let x=-121;x<-73.6;x+=2.4)for(let z=66.9;z<84;z+=2.44)rekt('puts',x+.02,z+.02,x+2.37,z+2.41,.034,(x>-77||z<69.2)?0x8f7f7c:[0xa5a29c,0x9b9892,0xaeaaa3][abs(round(x*3+z*7))%3])
 rekt('gras',-49.9,64,-38.2,96.8,.026,0x84a247);rekt('asfalt',-58,96.5,-23,122,.008,0x8b8987)
 for(let x=-57;x<-13;x+=1.2)for(let z=100.8;z<107.4;z+=1.2)rekt('puts',x+.02,z+.02,x+1.17,z+1.17,.022,[0xb9b3a8,0xb0aa9f,0xc0bab0][abs(round(x*3+z*7))%3])
 rekt('puts',-23,96.5,-9,118,.012,0xa9a49a)
 for(const [a,b,c,d] of [[-53,108.2,-24,120],[-53,97,-40,99.9]]){rekt('grus',a,b,c,d,.03,0x5b4636);for(const [p,q,r,s] of [[a,b,c,b+.18],[a,d-.18,c,d],[a,b,a+.18,d],[c-.18,b,c,d]])lada('puts',(p+r)/2,.07,(q+s)/2,r-p,.14,s-q,0xb9b4aa)}
 yield
 // tunneln: låga murar, trappan som försvinner ner i mörkret, svart tak på stolpar, skylten
 for(const z of [106.9,111.9])lada('puts',-17.3,.55,z,10.2,1.1,.3,0xb7b1a6);lada('puts',-12.2,1.3,109.4,.3,2.6,5.2,0x8f8a82)
 for(let i=0;i<14;i++)rekt('slat',-22.2+i*.7,107.05,-21.55+i*.7,111.75,.035,new T.Color(0x8d8880).multiplyScalar(max(.02,1-i/8)**2).getHex());rekt('ljus',-13.2,107.05,-12.35,111.75,.036,0x020202);rekt('slat',-22.2,107.05,-12.3,111.75,.03,0x050505)
 lada('plat',-17.2,2.72,109.4,11.4,.12,6.2,SVART);for(let i=0;i<9;i++)lada('slat',-22.6+i*1.35,2.84,109.4,.08,.12,6.2,0x2a2e33);for(const x of [-22.4,-17.3,-12.5])for(const z of [106.9,111.9])lada('slat',x,1.35,z,.14,2.7,.14,SVART)
 ram(-22.95,109.4,PI/2);lada('slat',0,2.45,0,4.2,.55,.1,0x163760);skylt('spar',0,2.45,.07,4,.5,1);ram()
 // pergolan på torget och sandlådan för halkgrus
 lada('plat',-37,2.3,113.6,13,.1,3,SVART);for(const x of [-43,-39,-35,-31])for(const z of [112.4,114.8])lada('slat',x,1.15,z,.12,2.3,.12,SVART);for(const x of [-41,-37,-33]){lada('tra',x,.45,113.6,2,.08,.5,0x7a5a3e);lada('slat',x,.22,113.6,1.6,.4,.1,SVART)}
 lada('slat',-52.6,.4,115,1.4,.75,.9,0x66706b);lada('slat',-52.6,.85,115,1.5,.18,1,0x7d8883)
 yield
 hack(-52.4,99.4,-41,99.4,1.1,BRUN);hack(-52,109,-25,109,1.2,BRUN);hack(-52,111,-45,111,1.4,BRUN);hack(-51,118.6,-25,118.6,1.5,BRUN,1.4);hack(-40,97.6,-24,97.6,1.7,BRUN,1.5)
 hack(-50.4,65,-50.4,96.5,1.25,GRON,1.2)
 // gården framför blå höghuset: trästaket, häckar, gräs, sandlåda, bänk
 rekt('gras',-49.8,152,-38.5,203,.03,0x8cab4c);rekt('grus',-47.5,170,-41,178,.045,0xd3b98a);for(const [a,b,c,d] of [[-47.6,170,6.8,.2],[-47.6,178,6.8,.2]])lada('tra',a+c/2,.12,b,c,.24,d,0x8a6a4c)
 staket(-49.9,152,-49.9,203);staket(-49.9,152,-38.6,152);staket(-49.9,203,-38.6,203);hack(-49.1,154,-49.1,168,1.3,GRON);hack(-49.1,181,-49.1,201,1.3,GRON);hack(-41,162.5,-48,162.5,1,GRON);hack(-41,186,-48,186,1,GRON)
 for(const z of [166,190]){lada('tra',-42,.45,z,.5,.07,1.7,0x3f7d4a);lada('tra',-41.75,.78,z,.07,.42,1.7,0x3f7d4a);lada('slat',-42,.22,z,.4,.42,1.3,SVART)}
 rekt('asfalt',-50,126,-38.5,152,.006,0x8f8d8a);rekt('gras',-52.5,205,-24,219,.03,0x84a247);hack(-51.5,206,-51.5,216,1.2,GRON)
 yield
 // parkeringen på baksidan med infarten i söder
 rekt('asfalt',-23.8,122,-9.6,226,.012,0x737376);rekt('asfalt',-56,219,-9.6,226,.014,0x737376);for(let z=130.5;z<207;z+=3)rekt('puts',-15.1,z,-10,z+.1,.024,0xe8e6e0)
 rekt('gras',-9.6,98,-4,226,.02,0x76934a);rekt('gras',-55,24,-39,95,.02,0x84a247);rekt('gras',-21,24,-4,96,.02,0x84a247)
 // spåren bakom staketet
 rekt('grus',-3,-150,30,410,.02,0x8b857c);for(const x of [1.2,5.8,18.5]){for(const s of [-.72,.72])lada('slat',x+s,.12,130,.07,.14,560,0x8a7468);for(let z=20;z<250;z+=.75)lada('tra',x,.05,z,2.5,.1,.24,0x7b756c)}
 lada('puts',12.2,.3,130,6,.6,240,0xa9a69f);lada('puts',9.4,.62,130,.3,.04,240,0xf0ede4);lada('plat',12.2,4.2,120,5.2,.16,70,0x2c3036);for(let z=90;z<156;z+=8)lada('slat',12.2,2.3,z,.22,3.7,.22,0x59616a)
 yield
 // stängslet mot spåren, och avspärrningarna där området tar slut
 for(let z=40;z<232;z+=2.5){lada('slat',-3.4,.8,z,.06,1.6,.06,0x5d6468)}for(const h of [.1,.55,1.05,1.58])lada('slat',-3.4,h,136,.04,.04,192,0x6d757a)
 for(const [x0,x1,z] of [[-75,-3.6,48.3],[-75,-3.6,227.6]])for(let x=x0;x<x1;x+=2.6){lada('puts',x+1.25,.42,z,2.5,.84,.5,0xb5b1a8);lada('slat',x+1.25,1.5,z,2.5,.05,.04,0x9aa1a6);lada('slat',x+1.25,1.15,z,2.5,.05,.04,0x9aa1a6);lada('slat',x,1.2,z,.06,.8,.06,0x9aa1a6)}
 // träd bakom avspärrningarna så att gatan inte slutar i tomma intet
 for(let i=0;i<34;i++){const z=i<17?-6-i%3*9:250+i%3*9,x=-140+(i%17)*11;TRAD_BAK.push([x,z,9+i*7%5,0])}for(let i=0;i<22;i++)TRAD_BAK.push([44+i%3*9,-20+i*15,9+i*5%5,0]);for(let i=0;i<16;i++)TRAD_BAK.push([-108-i%2*12,104+i*11,8+i*3%4,0])
}
// byggstängsel med duk och skyltar där området tar slut (STANGT), och block med röda lampor och bommar där det är väg
function sparren(){const R=0xc4231c,V=0xf2f1ec
 for(const [x0,z0,x1,z1,mitt] of STANGT){const L=hypot(x1-x0,z1-z0),n=max(1,round(L/3.46)),s=L/n;ram(x0,z0,atan2(z1-z0,x1-x0))
  for(let i=0;i<n;i++){const x=i*s,m=x+s/2,g=i%3===1
   for(const f of [x+.05,x+s-.05])lada('slat',f,1.05,0,.05,2.1,.05,0x9aa1a6);for(const h of [.12,2.08])lada('slat',m,h,0,s-.06,.045,.045,0x9aa1a6)
   lada('slat',m,1.1,.02,s-.16,1.84,.02,g?0x2f7d53:0xe9e8e2);for(const k of [-.25,0,.25])lada('slat',m+k*s,1.1,.035,.02,1.84,.02,g?0x286b47:0xd3d2cb)
   lada('puts',x,.09,0,.7,.18,.26,0x55585b)
   if(i%3===0)skylt('stangt',m,1.45,.06,2.5,.47,1);if(i%3===2)skylt('forbud',m,1.4,.06,.8,.8,1)}
  if(!mitt)continue
  for(let k=-2;k<2;k++)lada('puts',mitt+(k+.5)*2.25,.42,1,2.15,.84,.55,0xb5b1a8)
  for(const q of [-2.6,0,2.6]){const x=mitt+q;for(const h of [.62,1.02])for(let k=0;k<8;k++)lada('slat',x-1.05+k*.3,h,1.75,.3,.2,.04,k%2?V:R);for(const f of [-1.05,1.05]){lada('slat',x+f,.6,1.72,.06,1.2,.06,0x7a8086);lada('puts',x+f,.05,1.72,.4,.1,.7,0x2f3235);lada('ljus',x+f,1.29,1.75,.13,.17,.1,0xff5a2a)}}}
 ram()}
// det gula tegelhuset: orange bottenvåning indragen bakom blågröna pelare, vita räcken, och en lång sida norrut längs gatan
function* tegelhuset(){const {x0,x1,z,djup,norr,h,n}=TEGEL,L=x1-x0,FH=2.85,HH=h+n*FH+.5,TG=0xc49a5c,TEAL=0x2f8f86,ORA=0xd9713a,bay=L/14
 ram(x1,z,PI)   // f västerut från hörnet, r norrut (in i huset). Framsidan har ut = -1
 lada('tegel',L/2,(h+HH)/2,djup/2,L,HH-h,djup,TG);lada('putsa',L/2,h/2,(djup+2.2)/2,L,h,djup-2.2,ORA);lada('puts',L/2,h+.02,1.15,L,.1,2.3,0xd9d2c4);lada('plat',L/2,HH+.06,djup/2-.1,L+.5,.16,djup+.6,0x5c6166)
 lada('puts',L/2,.35,2.14,L,.7,.14,0x7a4638)
 for(let i=0;i<14;i++){const f=(i+.5)*bay;if(i<8)lada('slat',.4+i*4.08,h/2,.35,.42,h,.42,TEAL);else lada('slat',.4+i*4.08,h/2,.35,.42,h,.42,0x2a7d76)
  if(i%4===2){lada('slat',f,1.25,2.12,1.3,2.5,.1,0x2a4f4b);lada('glas',f,1.4,2.05,.95,1.9,.05,0x1c2226)}else fonster(f,1.85,2.2,-1,2.6,1.7,0xe9e6df,2)
  for(let v=0;v<n;v++){const y=h+v*FH+1.5
   if(i%2){lada('slat',f,y-.05,-.02,3.1,2.5,.06,0x4a3d30);lada('glas',f+.7,y-.15,-.06,1.3,2.1,.04,0x2b3338);fonster(f-.75,y+.05,-.04,-1,1.2,1.3)
    const g=y-1.32;lada('puts',f,g,-.72,3.4,.16,1.5,0xcfcac0);lada('panel',f,g+.58,-1.45,3.4,1,.06,0xf0eee8);for(const s of [-1,1])lada('panel',f+s*1.68,g+.58,-.74,.06,1,1.45,0xf0eee8);lada('slat',f,g+1.13,-1.45,3.46,.06,.1,0x6f7478)}
   else{fonster(f-.85,y,0,-1,1.35,1.4);fonster(f+.95,y,0,-1,1.1,1.4,KARM,0)}}
  if(i%5===4)yield}
 // takvåningen, skorstenar och antenner
 lada('tegel',9,HH+1.3,djup/2+1,15,2.4,djup-5,TG);lada('plat',9,HH+2.6,djup/2+1,15.8,.2,djup-4.2,0x8d9499);for(const f of [4,7,10,13])fonster(f,HH+1.4,3.5,-1,1.4,1.2);for(const f of [5,8.5])lada('slat',f,HH+4.2,djup/2,.08,3.2,.08,0x8a9096)
 yield
 // sidan mot gatan
 const M=z-djup-norr;ram(x1,z,-PI/2);lada('tegel',djup+M/2,(HH+.0)/2,-djup/2,M,HH,djup,TG);lada('plat',djup+M/2,HH+.06,-djup/2,M,.16,djup+.5,0x5c6166);lada('puts',djup+M/2,1.7,.03,M,3.4,.08,0xb98a55)
 for(let i=0;i<25;i++){const f=2.4+i*4.05;if(f>djup+M-2)break;for(let v=0;v<n;v++)fonster(f,h+v*FH+1.5,0,1,i%3===1?1.1:1.8,1.4,KARM,i%3===1?0:1);if(i>3)fonster(f,1.9,.05,1,2,1.5,0x5a5f63,1);if(i%8===7)yield}
 // butiken vid hörnet: trappa, blå entré, vitt skärmtak och en rund grön skylt
 for(let i=0;i<4;i++)lada('puts',9,.09+i*.17,2.9-i*.36,5,.18,.4,0xa9a59c);lada('puts',9,.35,.8,8,.7,1.7,0xa39f96);lada('slat',9,2,.12,5.4,2.6,.12,0x2456a8);lada('glas',9,1.95,.2,3.6,2.3,.06,0x1c2a38);lada('plat',9,3.5,1.6,9.4,.34,3.2,0xf1f1ee);for(const f of [4.6,13.4])lada('slat',f,1.75,3,.12,3.5,.12,0xe6e6e3)
 for(const f of [5.6,12.4])lada('slat',f,1.2,1.6,.05,1,1.6,0x2456a8);ram()}
// frisören: skyltfönster och skylt mot öppningen, rummet innanför, och de inglasade balkongerna ovanför
function frisoren(){const {L,D,DORR:[p,q]}=FRIS,[x,z]=FB(0,0),BAS=0x5f4a4a,VG=0xefe9df,EK=0xb98a5a,KR=0xc3c8cb,ROSA=0xd98fa0;ram(x,z,FA)
 // fasaden
 lada('puts',.15,1.5,.1,.3,3,.24,BAS);lada('puts',L-.05,1.5,.1,.1,3,.24,BAS);lada('puts',L/2,3.4,.1,L,1,.2,0xcdb596)
 for(const [a,b] of [[.3,p],[q,L-.1]]){const m=(a+b)/2,w=b-a;lada('puts',m,.25,.1,w,.5,.24,BAS);lada('ruta',m,1.7,.08,w-.1,2.3,.02,0xbfd6dc);for(const h of [.54,2.86])lada('slat',m,h,.08,w,.09,.12,0xf4f4f1);for(let i=0;i<=2;i++)lada('slat',a+.04+(w-.08)*i/2,1.7,.08,.08,2.4,.12,0xf4f4f1)}
 lada('slat',(p+q)/2,2.55,.08,q-p,.08,.12,0xf4f4f1);lada('ruta',(p+q)/2,2.72,.08,q-p-.1,.28,.02,0xbfd6dc);lada('slat',(p+q)/2,2.9,.08,q-p,.1,.12,0xf4f4f1)
 {const [X,,Z]=pk(q-.03,0,.2);ram(X,Z,FA+PI/2-.12);lada('ruta',.68,1.25,0,1.3,2.4,.03,0xbfd6dc);for(const f of [.04,1.32])lada('slat',f,1.25,0,.08,2.45,.06,0xf4f4f1);for(const h of [.08,2.45])lada('slat',.68,h,0,1.3,.1,.06,0xf4f4f1);lada('slat',1.2,1.1,-.07,.05,.3,.05,KR);ram(x,z,FA)}   // dörren står öppen
 lada('slat',L/2,3.3,-.05,5.6,.62,.1,0xf7f6f2);skylt('frisor',L/2,3.3,-.11,5.4,.58,-1);lada('ljus',L/2,3.66,-.16,5.4,.04,.12,0xfff3d8)
 lada('puts',(p+q)/2,.03,-.35,1.9,.06,.7,0x9b9892)
 // golv, väggar och tak
 for(let i=0;i<24;i++)for(let k=0;k<3;k++)lada('tra',.35+i*.285,.03,.2+(k+.5)*2.32+(i%2?.0:0),.275,.06,2.3,[0xc39a6b,0xb88d5e,0xcaa273,0xbf9566][(i*5+k*3)%4])
 lada('puts',.24,1.55,D/2,.06,3,D,VG);lada('puts',L-.04,1.55,D/2,.06,3,D,VG);lada('puts',L/2,1.55,D-.05,L,3,.1,0xd9b9b4);lada('puts',L/2,3.05,D/2,L,.08,D,0xf4f2ec);lada('puts',L/2,1.45,.24,.01,.01,.01,VG)
 for(const f of [1.3,3.7,6]){lada('slat',f,2.96,D/2+.2,.2,.06,5.4,0xd9dcdd);lada('ljus',f,2.925,D/2+.2,.14,.02,5.3,0xfff6e2)}
 // tre platser med spegel, hylla och frisörstol
 for(const i of [1.7,3.5,5.3]){lada('slat',.3,1.62,i,.05,1.35,.95,0x2a2c2f);lada('glas',.33,1.62,i,.03,1.25,.85,0x9fb4bc);lada('ljus',.34,2.34,i,.05,.05,.8,0xfff3d8);lada('tra',.45,.86,i,.4,.05,1.1,EK)
  for(const [k,c,h] of [[-.4,0xd98fa0,.2],[-.3,0x3f83c9,.16],[-.2,0xe9e6df,.22],[.35,0x1d1f22,.12],[.43,0xe0b04a,.18]])lada('slat',.42,.89+h/2,i+k,.06,h,.06,c)
  lada('slat',1.3,.08,i,.55,.04,.55,KR);lada('slat',1.3,.27,i,.09,.4,.09,KR);lada('slat',1.32,.53,i,.52,.13,.54,0x1b1c1f);lada('slat',1.58,.9,i,.11,.72,.5,0x1b1c1f);lada('slat',1.6,1.33,i,.08,.18,.26,0x1b1c1f);for(const k of [-.31,.31]){lada('slat',1.32,.74,i+k,.4,.06,.07,0x1b1c1f);lada('slat',1.48,.64,i+k,.05,.2,.05,KR)}lada('slat',.98,.24,i,.26,.04,.4,KR)}
 // disken med kassan, bänken med tidningar och schamponeringen
 lada('puts',6.1,.55,1.9,.6,1.1,1.7,0xf0ece4);lada('tra',6.08,1.12,1.9,.72,.05,1.8,EK);lada('slat',5.79,.55,1.9,.02,.5,1.5,ROSA);lada('slat',6.15,1.32,1.55,.06,.32,.42,0x1d1f22);lada('slat',6.1,1.17,2.3,.2,.05,.14,0x2f3338);lada('slat',6,1.25,2.6,.14,.22,.14,0x7fae6a)
 lada('tra',6.7,.42,4.6,.5,.08,1.9,EK);for(const k of [-.8,.8])lada('slat',6.7,.2,4.6+k,.4,.4,.06,0x2a2c2f);lada('slat',6.93,.85,4.6,.06,.5,1.9,ROSA);for(const [k,c] of [[.2,0xd8433a],[.34,0x3f83c9],[.5,0xe7c23a]])lada('slat',6.66,.475+k*.03,4.6+k,.22,.02,.3,c)
 lada('slat',3.9,.42,6.8,1.7,.84,.7,0xf0f0ed);for(const k of [-.42,.42]){lada('slat',3.9+k,.9,6.72,.56,.14,.56,0xfafafa);lada('slat',3.9+k,.975,6.72,.42,.01,.42,0xc9d0d3);lada('slat',3.9+k,1.1,7,.05,.3,.05,KR);lada('slat',3.9+k,1.24,6.9,.05,.04,.24,KR)}
 // hyllan med flaskor, en palm och handdukar
 for(const h of [1.55,1.95,2.35]){lada('tra',5.9,h,6.98,1.7,.05,.28,EK);for(let k=0;k<9;k++)lada('slat',5.2+k*.17,h+.12+(k*7%3)*.02,6.98,.09,.2+(k*7%3)*.04,.09,[0xd98fa0,0xf0ece4,0x3f83c9,0x1d1f22,0xe0b04a,0x7fae6a][(k*5+round(h*10))%6])}
 for(let k=0;k<5;k++)lada('puts',2.4,1.5+k*.07,6.95,.42,.06,.28,k%2?0xf4f2ec:ROSA);lada('tra',2.4,1.45,6.95,.6,.05,.3,EK)
 lada('slat',5.35,.22,6.7,.36,.44,.36,0x8a5a44);{const [X,,Z]=pk(5.35,0,6.7);for(let k=0;k<7;k++)busk(X+cos(k*2.4)*.16,.75+k*.09,Z+sin(k*2.4)*.16,.34,.4,GRON[k%GRON.length],k)}
 // balkongerna i två våningar ovanför, med glas runt om
 for(const v of [0,1]){const g=4.05+v*2.85;for(const [f,w] of [[3.6,6.2]]){lada('puts',f,g,-.62,w,.18,1.3,0xb98f72);lada('puts',f,g+.55,-1.24,w,1.05,.08,0xbf9474);for(const s of [-1,1]){lada('puts',f+s*(w/2-.04),g+.55,-.62,.08,1.05,1.24,0xbf9474);lada('glas',f+s*(w/2-.04),g+1.72,-.62,.04,1.3,1.2,0x55636a)}
   lada('glas',f,g+1.72,-1.22,w-.1,1.3,.04,0x55636a);for(let k=0;k<=7;k++)lada('slat',f-w/2+.04+k*(w-.08)/7,g+1.72,-1.24,.05,1.32,.07,0x3b3f43);for(const h of [1.08,2.38])lada('slat',f,g+h,-1.24,w,.06,.09,0x3b3f43);lada('puts',f,g+2.5,-.62,w,.12,1.3,0xcdb596)}}
 ram()}
// en rund skiva med tjockleken t längs axeln ('f', 'h' eller 'r'): viktskivor, hantlar och burkar
function rund(m,f,h,r,rad,t,ax,c,c2=c,N=14){const P=(v,q,e)=>{const a=cos(v)*q,b=sin(v)*q,p=ax==='f'?[f+e,h+a,r+b]:ax==='r'?[f+a,h+b,r+e]:[f+a,h+e,r+b];return pk(...p)}
 const Q=(p,n,c)=>{const [a,b,d]=p,u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>d[i]-a[i]),x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(x[0]*n[0]+x[1]*n[1]+x[2]*n[2]<0)p.reverse();yta(m,p,n,[[0,0],[1,0],[1,1],[0,1]],c)}
 const o=pk(f,h,r),nor=(p,q)=>{const l=hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])||1;return [0,1,2].map(i=>(p[i]-q[i])/l)}
 for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI;Q([P(a,rad,-t/2),P(b,rad,-t/2),P(b,rad,t/2),P(a,rad,t/2)],nor(P((a+b)/2,rad,0),o),c)}
 for(const s of [-1,1]){const n=nor(P(0,0,s),o);for(let i=0;i<N;i+=2){const a=i/N*2*PI,k=2*PI/N;Q([P(0,0,s*t/2),P(a,rad,s*t/2),P(a+k,rad,s*t/2),P(a+2*k,rad,s*t/2)],n,c2)}}}
// skivstång längs ax med skivor [radie, tjocklek, färg] i varje ände, och en hantel
const LAST=[[.225,.045,0xb3261e],[.225,.045,0x1f4f9a],[.17,.035,0x1b1d20]]
function stang(f,h,r,ax,L=2.1,V=LAST){const g=(d,rad,t,c,c2)=>rund('slat',f+(ax==='f'?d:0),h,r+(ax==='r'?d:0),rad,t,ax,c,c2);g(0,.014,L*.66,0xb9bec2);for(const s of [-1,1]){g(s*L*.415,.025,L*.17,0xc9ced2);let d=L*.335;for(const [a,t,c] of V){d+=t/2;g(s*d,a,t,c,0x2a2c2f);d+=t/2+.004}}}
function hantel(f,h,r,ax,k=1,c=0x1b1d20){const g=(d,rad,t,c)=>rund('slat',f+(ax==='f'?d:0),h,r+(ax==='r'?d:0),rad*k,t*k,ax,c,0x33363a,10);g(0,.016,.16,0xb9bec2);for(const s of [-1,1]){g(s*.1*k,.06,.05,c);g(s*.14*k,.045,.03,c)}}
function trapphuset(){const {V,S,R1,T0,T1,H,DORR:[p,q]}=TR,[x,z]=TW(0,0),TOP=3*H,VG=0xe9e4d6,GR=0x8fa38a,GO=0xa9a49a,DO=0x7a4f33,KR=0xb9bec2;ram(x,z,HUS64.a)
 const M=(R1+.35)/2,vagg=(s,r0,r1,h0,h1,t=.1)=>{lada('putsa',s,(h0+h1)/2,(r0+r1)/2,t,h1-h0,r1-r0,VG)}
 // väggarna: grönt nertill på varje våning, vitt ovanför
 vagg(-V-.05,.25,R1+.1,-.1,TOP);vagg(V+.05,.25,p,-.1,TOP);vagg(V+.05,q,R1+.1,-.1,TOP);vagg(V+.05,p,q,-.1,2*H);vagg(V+.05,p,q,2*H+2.08,TOP)
 lada('putsa',0,TOP/2,.29,2*V+.2,TOP,.08,VG);lada('putsa',0,TOP/2,R1+.05,2*V+.2,TOP,.1,VG);lada('putsa',0,TOP+.04,M,2*V+.2,.1,R1,0xf4f2ec)
 for(const k of [0,1,2])for(const s of [-1,1]){if(s>0&&k===2){lada('putsa',s*(V-.005),2*H+.6,(.33+p)/2,.02,1.2,p-.33,GR);lada('putsa',s*(V-.005),2*H+.6,(q+T0)/2,.02,1.2,T0-q,GR)}else lada('putsa',s*(V-.005),k*H+.6,(.33+T0)/2,.02,1.2,T0-.33,GR)}
 for(const k of [0,1]){lada('putsa',0,k*H+H/2+.6,R1-.005,2*V,1.2,.02,GR);for(const s of [-1,1])lada('putsa',s*(V-.005),k*H+H/2+.6,(T1+R1)/2,.02,1.2,R1-T1,GR)}
 // golven och trappstegen
 lada('putsa',0,-.04,M,2*V,.1,R1,GO);for(const k of [1,2])lada('putsa',0,k*H-.09,(.3+T0)/2,2*V,.18,T0-.3,GO);for(const k of [0,1])lada('putsa',0,k*H+H/2-.09,(T1+R1)/2,2*V,.18,R1-T1,GO)
 const N=8,d=(T1-T0)/N,h=H/2/N;for(const k of [0,1])for(let i=0;i<N;i++){lada('putsa',-V/2-.03,k*H+h*(i+.5)-.1,T0+d*(i+.5),V-.1,h+.2,d+.02,i%2?0xb3aea3:GO);lada('putsa',V/2+.03,k*H+H/2+h*(i+.5)-.1,T1-d*(i+.5),V-.1,h+.2,d+.02,i%2?0xb3aea3:GO)}
 // räckena mitt i, och på översta planet
 for(const k of [0,1])for(let i=0;i<=N;i++){const r=T0+d*i,y=k*H+h*i,w=k*H+H-h*i;lada('slat',-.07,y+.45,r,.025,.95,.025,0x33373b);lada('slat',.07,w+.45,r,.025,.95,.025,0x33373b);if(i<N){lada('tra',-.07,y+h/2+.94,r+d/2,.05,h+.05,d+.02,DO);lada('tra',.07,w-h/2+.94,r+d/2,.05,h+.05,d+.02,DO)}}
 for(let i=0;i<=8;i++)lada('slat',-V+.1+i*(V-.15)/8,2*H+.45,T0-.03,.025,.95,.025,0x33373b);lada('tra',-V/2,2*H+.94,T0-.03,V,.05,.06,DO)
 // dörrarna: porten, och två på varje våning. RP:s står öppen
 lada('slat',0,1.15,.35,1.3,2.3,.05,0x2a211f);lada('glas',0,1.4,.385,.85,1.5,.02,0xa9c4d2);lada('slat',.52,1.05,.41,.05,.22,.05,KR)
 const c=(p+q)/2,dorr=(s,k)=>{const f=s*(V-.02);lada('slat',f,k*H+1.03,c,.05,2.1,1,0xf0ece2);lada('tra',f-s*.02,k*H+1,c,.05,2,.86,DO);lada('slat',f-s*.06,k*H+1,c+.34,.05,.05,.14,KR);lada('slat',f-s*.05,k*H+1.15,c,.02,.05,.22,KR);lada('slat',f-s*.05,k*H+1.5,c,.02,.05,.05,0x15171a)}
 for(const k of [0,1,2]){dorr(-1,k);if(k<2)dorr(1,k);lada('ljus',0,(k+1)*H-.23+(k===2?.17:0),1.4,.5,.05,.5,0xfff3d8);if(k<2)lada('ljus',0,k*H+H/2+2.1,R1-.05,.5,.2,.06,0xfff3d8)}
 for(const r of [p-.03,q+.03])lada('slat',V+.05,2*H+1.04,r,.16,2.12,.06,0xf0ece2);lada('slat',V+.05,2*H+2.09,c,.16,.06,q-p+.1,0xf0ece2);lada('tra',V+.17,2*H+1,q+.5,.05,2,.86,DO);lada('slat',V+.22,2*H+1,q+.83,.05,.05,.14,KR)   // uppslagen platt mot väggen, så att man ser hela rummet
 // de andras saker på planen
 lada('slat',-1.95,.32,2.25,.5,.04,.3,0x3d6fa8);lada('slat',-1.95,.6,2.4,.5,.5,.04,0x3d6fa8);for(const s of [-.2,.2])lada('slat',-1.95+s,.12,2.25,.05,.22,.3,0x1d1f22);lada('putsa',1.4,H+.02,.8,.8,.03,.5,0x5a4a3c);lada('putsa',2.1,2*H+.02,1.4,.5,.03,.8,0x2f3d55)
 // ---- RP:s lägenhet
 const g=2*H,A0=V+.1,L=S-A0,m=(A0+S)/2,W=0xd9d3c3,t=g+2.55,G=(y,h_)=>g+y+h_/2
 lada('putsa',m,t+.04,M,L+.1,.1,R1,0xf4f2ec);lada('putsa',S+.05,g+1.3,M,.1,2.7,R1,0x6f8290);lada('putsa',m,g+1.3,.29,L+.1,2.7,.08,W);lada('putsa',m,g+1.3,R1+.05,L+.1,2.7,.1,W)
 for(let i=0;i<19;i++)lada('tra',A0+(i+.5)*L/19,g-.04,M,L/19-.015,.1,R1,[0xb98a5a,0xc39a6b,0xad7f50][i%3])
 lada('putsa',5.3,g+.02,4.2,3,.02,2.4,0x7a2f35);lada('putsa',5.3,g+.026,4.2,2.6,.02,2,0xa8574f)
 lada('putsa',5.3,G(.12,.3),6.05,2.5,.3,.95,0x2f3f4c);lada('putsa',5.3,G(.4,.5),6.42,2.5,.5,.22,0x2f3f4c);for(const s of [-1.17,1.17])lada('putsa',5.3+s,G(.1,.55),6.05,.2,.55,.95,0x283641);for(const s of [-.55,.55])lada('putsa',5.3+s,G(.42,.14),5.95,1.02,.14,.75,0x3a4d5c);lada('putsa',4.5,G(.52,.36),6.2,.38,.36,.14,0xd98a3a)
 lada('tra',5.3,g+.44,4.3,1.3,.06,.75,0x8a5a36);for(const s of [-.55,.55])for(const r of [-.28,.28])lada('tra',5.3+s,g+.2,4.3+r,.07,.42,.07,0x6d4528);lada('slat',5.75,g+.53,4.45,.08,.11,.08,0xe7e2d5);lada('slat',5.62,g+.485,4.12,.22,.03,.05,0x15171a)
 lada('tra',5.3,g+.25,.62,1.9,.45,.42,0x5c3f2a);lada('slat',5.3,g+1.02,.6,1.5,.86,.06,0x101214);lada('glas',5.3,g+1.02,.64,1.42,.78,.01,0x35506a);lada('slat',5.3,g+.53,.6,.4,.1,.2,0x15171a)   // tv:n
 for(const s of [3.3,7.2]){lada('ljus',s,g+1.45,.345,.95,1.2,.02,0xbfd9ec);for(const e of [-.5,0,.5])lada('slat',s+e,g+1.45,.36,.06,1.3,.05,0xf4f4f1);for(const e of [-.63,.63])lada('slat',s,g+1.45+e,.36,1.06,.06,.05,0xf4f4f1);for(const e of [-.62,.62])lada('putsa',s+e,g+1.4,.4,.24,1.9,.05,0x8a6d4c)}
 lada('putsa',7.78,G(0,.88),3.9,.56,.88,2.4,0xe4e0d6);lada('tra',7.76,g+.9,3.9,.62,.05,2.44,0x9a6a40);for(let i=0;i<4;i++)lada('slat',7.49,g+.55,3+i*.62,.02,.03,.3,KR);lada('slat',7.76,g+.935,3.2,.5,.02,.55,0x15171a);lada('slat',7.8,g+.94,4.5,.4,.03,.5,KR)
 // proteinburkar på köksbänken, på hyllan och vid soffan
 for(const [s,h,r,k] of [[7.8,.925,3.7,1],[7.72,.925,3.95,.8],[7.85,.925,4.95,1],[2.95,1.7,6.3,1],[3.25,1.7,6.32,.85]]){rund('slat',s,g+h+.15*k,r,.11*k,.3*k,'h',0x15171a);rund('slat',s,g+h+.32*k,r,.1*k,.04*k,'h',0xc8281e);rund('slat',s,g+h+.09*k,r,.112*k,.1*k,'h',0xc8281e)}
 // bänken med skivstång i ställning, hantelställ under fönstret, skivor på hög och lutade mot väggen, hantlar här och där
 lada('slat',3.4,g+.43,4.35,1.15,.09,.3,0x8f1d1a);for(const s of [2.95,3.85])for(const r of [-.12,.12])lada('slat',s,g+.2,4.35+r,.06,.4,.05,0x1b1d20);for(const r of [-.5,.5]){lada('slat',2.86,g+.52,4.35+r,.06,1.04,.06,0x1b1d20);lada('slat',2.98,g+.03,4.35+r,.5,.06,.06,0x1b1d20);lada('slat',2.93,g+1.02,4.35+r,.12,.05,.05,0x1b1d20)}stang(2.92,g+1.08,4.35,'r')
 for(const y of [.28,.62])lada('slat',7.15,g+y,.68,1.5,.05,.3,0x1b1d20);for(const s of [6.44,7.86])lada('slat',s,g+.36,.68,.06,.72,.34,0x1b1d20);for(let i=0;i<5;i++)for(const y of [.28,.62])hantel(6.66+i*.25,g+y+.09,.68,'r',.95-i*.04,[0x1b1d20,0xb3261e,0x1f4f9a,0x1b1d20,0x2f7d53][i])
 for(let i=0;i<4;i++)rund('slat',4.25,g+.04+i*.05,.75,.225-.015*i,.045,'h',[0xb3261e,0x1f4f9a,0x1b1d20,0xf0b32c][i],0x2a2c2f);for(let i=0;i<3;i++)rund('slat',6.98+i*.06,g+.225,6.35-i*.02,.225,.045,'f',[0x1b1d20,0xb3261e,0x1f4f9a][i],0x2a2c2f)
 stang(5.35,g+.235,2.05,'f',1.9);hantel(4.45,g+.08,3.75,'f',1.15);hantel(4.3,g+.08,3.95,'f',1.15);hantel(6.35,g+.08,3.3,'r',1.2,0xb3261e);hantel(6.6,g+.08,5.2,'f',1.1);hantel(5.05,g+.53,4.2,'f',.8,0x1f4f9a)
 lada('tra',3.1,G(0,1.7),6.3,.8,1.7,.5,0x5c3f2a);for(const y of [.35,.8,1.25]){lada('slat',3.1,g+y+.17,6.04,.7,.36,.02,0x1b1410);for(let i=0;i<6;i++)lada('putsa',2.83+i*.1,g+y+.13,6.02,.07,.24+(i*3%4)*.02,.03,[0xb5523f,0x3f6f8a,0xe0b04a,0x4d6b45,0xe7e2d5][(i+round(y*4))%5])}
 lada('slat',m,t-.2,3.4,.03,.4,.03,0x15171a);lada('ljus',m,t-.42,3.4,.36,.2,.36,0xffe9bd)
 // affischerna: över soffan, över tv:n, och på långväggarna. Skivstänger hänger på krokar på väggen vid köket
 const aff=(n,f,h,r,k,ut)=>{lada('slat',f,g+h,r-ut*.012,.72*k+.05,1*k+.05,.02,0x17181b);skylt(n,f,g+h,r+ut*.004,.72*k,1*k,ut,'affisch')}
 for(const [i,s] of [3.95,4.85,5.75,6.65].entries())aff('a'+[0,2,1,3][i],s,1.72,R1-.03,1,-1);for(const [i,s] of [4.85,5.75].entries())aff('a'+[4,6][i],s,2.02,.36,.82,1);skylt('burk',7.8,g+1.3,.345,.01,.01,1,'affisch')
 const [ex,ez]=TW(S,0);ram(ex,ez,HUS64.a+PI/2);const D_=S-A0
 for(const [i,r] of [.95,1.85].entries())aff('a'+[5,7][i],r,1.65,.03,1,1);for(const [i,r] of [3.35,5.35].entries())aff('a'+[1,2][i],r,1.72,D_-.03,.95,-1);aff('a4',4.35,1.9,D_-.03,.8,-1)
 skylt('vimpel',4.2,g+2.33,.012,2.9,.38,1,'affisch')
 for(const [h,V] of [[1.42,LAST],[1.9,[[.17,.035,0x1b1d20],[.14,.03,0xb3261e]]]]){stang(4.2,g+h,.26,'f',2.3,V);for(const e of [-.55,.55]){lada('slat',4.2+e,g+h-.03,.13,.04,.05,.26,0x1b1d20);lada('slat',4.2+e,g+h+.02,.27,.04,.08,.03,0x1b1d20)}}
 ram()}
// husen till vänster i öppningen, efter långa husets gavel
function husenVast(){for(const o of HUSV){const L=o.x1-o.x0,D=o.z1-o.z0,FH=(o.h-3)/(o.n-1),N=round(L/3.2),bay=L/N;ram(o.x1,o.z0,PI)   // ut mot öppningen = r negativt, huset ligger åt söder
  const mur=(m,f,y,r,l,t,d,c)=>lada(m,f,y,r,l,t,d,c);mur(o.m,L/2,o.h/2+1.4,-D/2,L,o.h-2.8,D,o.c);mur('puts',L/2,1.45,-D/2,L+.04,2.9,D+.04,0x5f4a4a);mur('plat',L/2,o.h+.08,-D/2,L+.4,.2,D+.4,0x4a4e53)
  for(let i=0;i<N;i++){const f=(i+.5)*bay;if(i%3===1){lada('slat',f,1.3,.04,1.3,2.5,.1,0x3a3230);lada('glas',f,1.4,.1,1,2,.04,0x1c2226)}else fonster(f,1.6,.02,1,2.1,1.6,0xd8d3c8,1)
   for(let v=1;v<o.n;v++){const y=3+(v-1)*FH+1.45;if(i%3===0){const g=y-1.25;lada('glas',f,y+.1,.05,2.5,1.9,.05,0x39434a);lada('puts',f,g,.62,2.7,.16,1.3,0xb98f68);lada('puts',f,g+.6,1.24,2.7,1.05,.08,0xb98f68);for(const s of [-1,1])lada('puts',f+s*1.31,g+.6,.62,.08,1.05,1.3,0xb98f68);lada('slat',f,g+1.16,1.24,2.74,.06,.1,0x3b3f43)}
    else fonster(f,y,0,1,1.3,1.4)}}
  if(o.n>6){ram(o.x1,o.z0,PI/2);for(let v=5;v<o.n;v++)for(const f of [3,6.6,10.2])fonster(f,3+(v-1)*FH+1.45,-.0,-1,1.2,1.4)}}
 ram()
 // vägmärket vid gatan: förbjudet att köra, med en gul tilläggstavla
 lada('slat',-57.2,1.6,91,.07,3.2,.07,0x8a9096);skylt('fordon',-57.2,2.85,91.06,.72,.72,1);skylt('gul',-57.2,2.2,91.06,.72,.56,1);lada('slat',-57.2,2.85,91.03,.6,.6,.02,0x9aa1a6)
 // soptunnor som har vält, betongblock och två elskåp: skydd i eldstriden (brak.js)
 LAGA.forEach(([x,z,l,d,a,h],i)=>{ram(x,z,a);if(i===0||i===2){const c=i?0x2d5f3c:0x3b4046;lada('slat',.06,h/2,0,l-.2,h-.06,d,c);lada('slat',l/2-.04,h/2,0,.1,h+.03,d+.1,0x22262a);lada('slat',l/2+.18,.05,.1,.5,.06,d,c);for(const s of [-1,1])lada('slat',-l/2+.12,.14+(s>0?h-.28:0),d/2+.03,.24,.24,.07,0x15171a);for(const [f,r] of [[l/2+.55,.2],[l/2+.8,-.25],[l/2+.35,-.4]])lada('puts',f,.13,r,.34,.26,.3,0x1c1e21)}
  else if(h<1)lada('puts',0,h/2,0,l,h,d,0xb5b1a8);else{lada('slat',0,h/2,0,l,h,d,0x7f8a86);lada('slat',0,h+.02,0,l+.08,.05,d+.08,0x66706b);for(const s of [-1,1])lada('slat',s*l/4,h/2,d/2+.01,l/2-.08,h-.14,.02,0x8b9692)}});ram()
 // trädet i öppningen har svarta skyddsbågar
 for(const [x,z] of [[-86.6,74.8],[-85.4,74.8],[-86.6,76],[-85.4,76]])lada('slat',x,.6,z,.07,1.2,.07,SVART);rekt('grus',-86.9,74.5,-85.1,76.3,.045,0x4e463c)}
const TRAD_BAK=[]
function trad(x,z,h,s,i){const v=x*1.7%6.28,C=s?[0x9a4a48,0x8a3f45,0xa85a50]:[[0x6b9a48,0x5a8a40,0x7aa552],[0x7d9440,0x92a24a,0x6b8338],[0x5f9046,0x4c7836,0x6fa04c]][i%3],W=h*(s?.95:.72)
 obj(lovgeo('stam',new T.CylinderGeometry(.02,.03,1,6)),x,-.05,z,h*.98,h*.98,h*.98,s?0x4a3a34:0x6b5746,v);const n=s?8:11
 for(let k=0;k<n;k++){const t=k/(n-1),a=v+k*2.4,R=W*(k===n-1?0:.3-.13*t),d=W*(s?.34:.46-.1*t);obj(lovgeo('lov',kub1()),x+cos(a)*R,h*(.42+.46*t),z+sin(a)*R,d,d*.86,d,C[k%3],a)}}
function smatt(){ram()
 for(const [x,z] of LYKTOR){lada('slat',x,1.75,z,.11,3.5,.11,SVART);lada('slat',x,3.3,z,.9,.07,.07,SVART);for(const s of [-.45,.45])GLOB.push([x+s,3.58,z])}
 for(const [x,z] of GATLYSE){lada('slat',x,3.6,z,.14,7.2,.14,0x6b4a3e);lada('slat',x-.9,7.25,z,1.9,.09,.09,0x7a8086);lada('slat',x-1.9,7.2,z,.8,.12,.28,0x7a8086);lada('ljus',x-1.9,7.13,z,.6,.03,.2,0xfff0cf)}
 lada('slat',-55.2,1.3,124.6,.08,2.6,.08,0x7a8086);ram(-55.2,124.6,PI/2);lada('slat',0,2.5,0,1.5,.3,.05,0x1f4f9a);skylt('gata',0,2.5,.04,1.45,.26,1);skylt('gata',0,2.5,-.04,1.45,.26,-1);ram()
 for(const [x,z] of [[-65.2,150],[-53,110]]){lada('slat',x,.5,z,.07,1,.07,0x8a9096);lada('slat',x+.25,.75,z,.36,.6,.36,0x1d2024)}
 lada('slat',-52.4,.55,158,.75,1.1,.4,0x8f9691);[...TRAD,...TRAD_BAK].forEach((t,i)=>trad(...t,i))}
const GLOB=[]

// gräset: tuvor som vajar och böjer sig undan när man går genom dem, och små blommor. En grupp per 24 meter, så att bara det som är nära ritas
const TUVOR=[],vaj={t:{value:0},jag:{value:new T.Vector3()}}
function* tuvorna(){const P=[],N=[],C=[],bas=new T.Color(0x6f9040),topp=new T.Color(0xbcd878),c=new T.Color(),FORM=TUVA;for(let i=0;i<FORM.length;i+=3){P.push(FORM[i],FORM[i+1],FORM[i+2]);N.push(0,1,0);c.copy(bas).lerp(topp,FORM[i+1]);C.push(c.r,c.g,c.b)}
 const g=new T.BufferGeometry();for(const [n,q] of [['position',P],['normal',N],['color',C]])g.setAttribute(n,new T.Float32BufferAttribute(q,3))
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});mat.customProgramCacheKey=()=>'nyforsgras';mat.onBeforeCompile=s=>{s.uniforms.vt=vaj.t;s.uniforms.vj=vaj.jag;s.vertexShader='uniform float vt;uniform vec3 vj;\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
#endif
{float h=position.y*position.y;mvPosition.x+=(sin(vt*1.7+mvPosition.x*.55+mvPosition.z*.3)*.07+sin(vt*3.9+mvPosition.z*1.9)*.02)*h;mvPosition.z+=cos(vt*1.3+mvPosition.z*.6)*.045*h;vec2 d=mvPosition.xz-vj.xz;float q=max(0.,1.-length(d)/.75);mvPosition.xz+=normalize(d+.001)*q*.22*position.y;mvPosition.y*=1.-.55*q;}
mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)}
 const blom=new T.IcosahedronGeometry(.5,0),bmat=new T.MeshLambertMaterial(),o=new T.Object3D(),sl=k=>{const v=sin(k*127.1+3.7)*43758.5453;return v-floor(v)},TON=[0xffffff,0xe4f0c8,0xf0e6b4,0xcfe3b0],BF=[0xf6d23c,0xf6d23c,0xffffff,0xb48ad8]
 const hog=new Map(),fast=A?.fast,lagg=(x,z,b)=>{const k=floor((x-RX)/24)+','+floor((z-RZ)/24)+(b?'b':'');let l=hog.get(k);if(!l)hog.set(k,l=[]);l.push(b||[x,z])}
 for(let zz=0;zz<RL;zz++){for(let xx=0;xx<RB;xx++){const i=zz*RB+xx;if(!RAST.g[i])continue;const x=RX+(xx+.5)/2+(sl(i)-.5)*.5,z=RZ+(zz+.5)/2+(sl(i+.5)-.5)*.5,flack=sin(x*.42)*cos(z*.37)+sin(x*.13+z*.21);if(x>-3.8||z>227)continue
   if(sl(i+.2)>.78+.2*flack||fast?.(x+NX,z+NZ,.12))continue;lagg(x,z);if(flack>.5&&sl(i+.8)<.09)lagg(x,z,[x+.12,z+.1,BF[floor(sl(floor(x/5)*7+floor(z/5)*3)*4)]])}
  if(zz%16===15)yield}
 for(const [k,l] of hog){const b=k.endsWith('b'),m=new T.InstancedMesh(b?blom:g,b?bmat:mat,l.length);l.forEach(([x,z,f],i)=>{const h=.13+.2*sl(x*3.1+z);o.position.set(x,b?.2+.12*sl(x):.02,z);o.scale.set(b?.07:.42+.2*sl(z),b?.045:h,b?.07:.42+.2*sl(z));o.rotation.set(0,sl(x+z)*6.28,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(b?f:TON[floor(sl(x*.7+z*1.3)*4)]))})
  m.computeBoundingSphere();m.receiveShadow=true;m.name='nygras';TUVOR.push(m);G?.add(m);yield}
 RAST.h=RAST.g=null}
function* allt(){yield* marken();yield* langaHuset();yield* hoghus(HUS7);yield* hoghus(HUS8);loppis()
 husenVast();frisoren();trapphuset();yield;yield* tegelhuset()
 yield;smatt();sparren();yield* tuvorna()}
function* bygg(scene){
 ytorna();stamladda({});G=new T.Group();G.name='nyfors';G.position.set(NX,Y,NZ);G.visible=false
 yield* allt()
 for(const k in H){const h=H[k],g=new T.BufferGeometry();for(const [n,q,d] of [['position',h.P,3],['normal',h.N,3],['uv',h.U,2],['color',h.C,3]])g.setAttribute(n,new T.Float32BufferAttribute(q,d));delete H[k];g.computeBoundingSphere();const m=new T.Mesh(g,YT[k]);m.castShadow=k!=='ruta'&&k!=='ljus'&&k!=='skylt'&&k!=='affisch'&&k!=='asfalt'&&k!=='grus'&&k!=='gras';m.receiveShadow=k!=='ljus';G.add(m);yield}
 const hog=new Map(),o=new T.Object3D(),c=new T.Color();for(const [g,q] of LOV){let l=hog.get(g);if(!l)hog.set(g,l=[]);l.push(q)}LOV.length=0
 for(const [g,l] of hog){const m=new T.InstancedMesh(g,g.userData.mat||new T.MeshLambertMaterial(),l.length);l.forEach(([x,y,z,w,h,d,f,v],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,v,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(f))});m.castShadow=true;m.computeBoundingSphere();G.add(m);yield}
 {const m=new T.InstancedMesh(new T.IcosahedronGeometry(.24,2),V={glob:new T.MeshBasicMaterial({color:0xf4f2ea})}.glob,GLOB.length);GLOB.forEach((p,i)=>{o.position.set(...p);o.scale.setScalar(1);o.rotation.set(0,0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();G.add(m)}
 // bilarna är trafikens egna, och ett tåg står på stationen
 for(const [x,z,a,k,n] of BILAR){const r=globalThis.KVvrakModell?.(k,n);if(!r?.m)continue;r.m.removeFromParent();r.m.position.set(x,.02,z);r.m.rotation.set(0,-a-PI/2,0);G.add(r.m);yield}
 (globalThis.KVTAG?.vagnset?.()||[]).forEach(g=>{g.position.x=5.8;g.position.z+=95;G.add(g)})
 G.traverse(q=>{q.raycast=()=>{};q.userData.ingenSno=true;q.updateMatrix();q.matrixAutoUpdate=false})
 scene.add(G);G.updateMatrixWorld(true)}
let gen=null
function byggTick(){if(G&&!gen&&!byggs)return;if(!gen){gen=bygg(A.scene());byggs=true}const t=performance.now();while(performance.now()-t<(TAGFILM.pa?3:6))if(gen.next().done){gen=null;byggs=false;break}}

// ---------------------------------------------------------------- Digge på perrongen, det är han som ger uppdraget
function kubBygg(){const s=A.scene();if(!s)return
 const [x,z]=per(...KUB);kub={x,z,a:DV,r:null}
 // rampen upp från gången vid luckan i staketet
 const m=(LUCKA[0]+LUCKA[1])/2,[a,b]=per(m,2.55),[c,d]=per(m,5.2),y0=A.hojd(a,b)-.02,y1=A.hojd(c,d)-.02,l=hypot(2.65,y0-y1),r=new T.Mesh(new T.BoxGeometry(LUCKA[1]-LUCKA[0]-.3,.5,l),new T.MeshLambertMaterial({color:0x8f8e8a}))
 r.position.set((a+c)/2,(y0+y1)/2-.25,(b+d)/2);r.rotation.set(atan2(y0-y1,2.65),-PA,0,'YXZ');r.receiveShadow=true;r.userData.ingenSno=true;s.add(r)}

// DV = åt vilket håll han står när ingen är nära. Han byggs när du kommer till stationen och syns tills tåget har gått
const DV=PA+PI/2
function digge(t){const d=avst(kub.x,kub.z),syns=d<110&&(!U||U.steg==='tag')&&!A.home()&&!TAGFILM.pa
 if(!kub.r){if(!syns||!globalThis.KVrider)return;const r=kub.r=globalThis.KVrider();r.dress(DIGGE);r.prat=2.05;r.g.traverse(o=>{o.raycast=()=>{};o.userData.ingenSno=true})}
 const r=kub.r;r.g.visible=syns;if(!syns)return;if(!r.jacka){const M=globalThis.KVMANNE,m=M?.av(r.g);if(m?.nyckel)r.jacka=parka(m,M)||1}
 const mal=d<7&&d>.3?atan2(A.P.z-kub.z,A.P.x-kub.x):DV,v=atan2(sin(mal-kub.a),cos(mal-kub.a));kub.a+=v*min(1,(t-(kub.t||t))*4);kub.t=t
 globalThis.KVpose?.(r,kub.x,kub.z,A.hojd(kub.x,kub.z),PI/2-kub.a,0,0,0)}
function pratDigge(){const nej={t:'Inte nu',h:'',go:()=>A.stang()}
 A.val('Digge','"Tja. Läget? Jag står här och funderar på en grej."',[{t:'Behöver du hjälp? Jag kan lämna något åt dig',h:'',go:()=>A.val('Digge','"Menar du det? Jag har en påse som ska till en kille i Nyfors i Eskilstuna. Men det är inga snälla grabbar där."',[{t:'Jag lämnar den åt dig',h:'',go:()=>{A.stang();starta()}},nej])},nej])}

// ---------------------------------------------------------------- uppdraget: tåg → Nyfors → framme
const avst=(x,z)=>hypot(A.P.x-x,A.P.z-z)
const paPerrong=()=>{const dx=A.P.x-PX,dz=A.P.z-PZ,f=dx*cos(PA)+dz*sin(PA),r=dz*cos(PA)-dx*sin(PA);return f>-1&&f<PL_+1&&abs(r)<2.7}
function starta(){U={steg:'tag',t0:0};planera();A.notify('Ta tåget till Eskilstuna. Digge följer med ombord!',4)}
// beställer ett eget tåg om inget är på väg. De andra tågen får inte vara på stationen samtidigt
function planera(){const r=globalThis.KVTAG?.till_('mot Eskilstuna');if(r&&r.om<150){U.t0=0;return}U.t0=globalThis.KVTAG?.ledigt(nu()+38)||nu()+38}
const tagInne=()=>globalThis.KVTAG?.inne(1)
function label(){if(!A||!A.P.park||gar||A.P.talk)return ''
 const P=A.P
 if(inne(P.x,P.z))return hypot(P.x-NX-HEM[0],P.z-NZ-HEM[1])<2.6?'Ta tåget hem till Kvicksund':BRAK.label()||portLabel()
 if(!U&&kub&&avst(kub.x,kub.z)<2.4)return PRATA
 if(U?.steg==='tag'&&paPerrong()&&tagInne())return 'Kliv på tåget mot Eskilstuna'
 return ''}
// Digges påse på RP:s bord när den är lämnad
let pasen=null
function visaPase(pa){if(!pasen){if(!pa)return;const [u,v]=TW(5,4.3);pasen=new T.Mesh(new T.BoxGeometry(.2,.3,.13),new T.MeshLambertMaterial({color:0xb07a45}));pasen.position.set(NX+u,Y+2*TR.H+.62,NZ+v);pasen.raycast=()=>{};pasen.userData.ingenSno=true;A.scene().add(pasen)}pasen.visible=pa}
const PRATA='Prata med Digge',PIN='Gå in i trapphuset',PUT='Gå ut på gatan'
function portLabel(){const P=A.P,u=P.x-NX,v=P.z-NZ;if(iTrapp(u,v)){const [s,r]=TL(u,v);return (P.level||0)<.3&&r<1.5&&abs(s)<1.1?PUT:''}
 const [x,z]=port(7,-.8);return BRAK.ledig()&&hypot(u-x,v-z)<1.9?PIN:''}
function use(l){
 if(l===PIN||l===PUT){const inat=l===PIN,[u,v]=inat?TW(0,1):port(7,-1.5);flytta(NX+u,NZ+v,HUS64.a+(inat?PI/2:-PI/2));BRAK.hopp();return true}
 if(l===PRATA){pratDigge();return true}
 if(l==='Kliv på tåget mot Eskilstuna'){if(tagInne())aka(true);return true}
 if(l==='Ta tåget hem till Kvicksund'){aka(false);return true}
 return BRAK.use(l)}
function flytta(x,z,a){Object.assign(A.P,{x,z,a,roadId:-1,level:0,under:false,jumpY:0,jumpV:0,walkV:0,sideV:0,vx:0,vz:0,camA:0,look:0,emote:null,kbx:0,kbz:0,warp:true});A.stanna()}
// resan: utsikten från tåget medan kartan byggs
function resan(dit){if(!svart){const s=document.createElement('style');s.textContent=`#nyresa{position:fixed;inset:0;z-index:39;background:#0b0f14;opacity:0;pointer-events:none;transition:opacity .45s;overflow:hidden;color:#fff;font-family:Arial,sans-serif}#nyresa.on{opacity:1}#nyresa.tyst>*{visibility:hidden}
#nyresa .f{position:absolute;left:7%;right:7%;top:16%;height:52%;border-radius:26px;border:14px solid #cfd4d8;overflow:hidden;background:linear-gradient(#7fb0d8,#d8e6ee 62%,#6f8f4c 62%,#59773c)}
#nyresa .l{position:absolute;left:0;width:200%;height:100%;background-repeat:repeat-x;animation:nyresa linear infinite}#nyresa .a{bottom:30%;height:20%;background-image:radial-gradient(ellipse 60px 46px at 60px 100%,#4d6f42 98%,#0000),radial-gradient(ellipse 80px 60px at 190px 100%,#5b7d49 98%,#0000);background-size:260px 100%;animation-duration:9s}
#nyresa .b{bottom:0;height:62%;background-image:radial-gradient(ellipse 70px 90px at 130px 45%,#2f4f2e 98%,#0000),linear-gradient(90deg,#0000 124px,#4a3a2c 124px 136px,#0000 136px);background-size:520px 100%;animation-duration:2.6s}@keyframes nyresa{to{transform:translateX(-520px)}}
#nyresa b{position:absolute;left:0;right:0;bottom:15%;text-align:center;font-size:30px}#nyresa i{position:absolute;left:0;right:0;bottom:10%;text-align:center;font-style:normal;opacity:.75}`;document.head.append(s)
  svart=document.createElement('div');svart.id='nyresa';svart.innerHTML='<div class="f"><div class="l a"></div><div class="l b"></div></div><b></b><i></i>';document.body.append(svart)}
 svart.querySelector('b').textContent=dit?'Tåget mot Eskilstuna':'Tåget mot Kvicksund';svart.querySelector('i').textContent=dit?'Nästa station: Eskilstuna C':'Nästa station: Kvicksund';svart.classList.add('on')}
// till Eskilstuna: filmen med Digge (tagfilm.js) och sedan fram till Nyfors. Den som redan har sett den på samma uppdrag åker direkt
function filmen(){gar=true;const P=A.P;P.talk=true;A.stanna();resan(true);svart.classList.add('tyst');const x=P.x,z=P.z
 setTimeout(()=>{if(!P.park||hypot(P.x-x,P.z-z)>3||A.dod()){svart.classList.remove('on','tyst');P.talk=false;gar=false;return}
  flytta(SX+30,SZ-38,0);P.talk=true;TAGFILM.start(A,()=>{svart.classList.remove('tyst');svart.classList.add('on');P.talk=false;gar=false;U={steg:'tag',t0:0,sett:true};if(!A.har('v_glock'))A.ge('v_glock');aka(true)});svart.classList.remove('on')},550)}
function aka(dit){if(gar)return;if(dit&&!U?.sett){filmen();return}gar=true;const P=A.P;P.talk=true;A.stanna();resan(dit);const miss=U?.miss,x=P.x,z=P.z,klar=()=>{svart.classList.remove('on');P.talk=false;gar=false;A.cursor()}
 setTimeout(()=>{if(!P.park||hypot(P.x-x,P.z-z)>3||A.dod())return klar()
  if(dit){U={steg:'ga',t0:0,sett:true,pase:true};flytta(NX+START[0],NZ+START[1],START[2])}else{U=U?.steg==='framme'?null:U&&{steg:'tag',t0:0,sett:true};flytta(...per(KUB[0]+4,0),PA+PI/2);if(U)planera()}
  const t0=performance.now(),vanta=()=>{if(performance.now()-t0>(dit?900:3000)&&(!dit||!byggs&&G&&!bilder)||performance.now()-t0>20000){klar();A.notify(dit?'Eskilstuna C. Gå upp genom Tunnelplan och följ Östra Åsgatan':miss?'Uppdraget misslyckades. Prata med Digge för att försöka igen':'Tillbaka i Kvicksund',4)}else setTimeout(vanta,100)};vanta()},550)}
function rubrik(){if(!U)return null
 if(U.steg==='tag'){if(tagInne())return ['Kliv på tåget mot Eskilstuna',paPerrong()?'Tryck E':'Det står på perrongen'];const om=globalThis.KVTAG?.till_('mot Eskilstuna',true)?.om;return ['Vänta på tåget mot Eskilstuna',om<3600?'Kommer om '+max(1,Math.ceil(om))+' s':'']}
 if(U.steg==='ga')return BRAK.rubrik()
 return ['Påsen är lämnad hos RP','Ta tåget hem till Kvicksund']}
function visaRuta(){const r=A.home()||gar?null:rubrik();if(!ruta){if(!r)return;const s=document.createElement('style');s.textContent='#nyruta{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:6;padding:9px 18px;border-radius:12px;background:#0d1924d9;color:#fff;font:700 17px Arial,sans-serif;text-align:center;pointer-events:none}#nyruta[hidden]{display:none}#nyruta small{display:block;font-weight:400;font-size:13px;opacity:.8}';document.head.append(s);ruta=document.createElement('div');ruta.id='nyruta';ruta.innerHTML='<span></span><small></small>';document.body.append(ruta)}
 ruta.hidden=!r;if(r){const [a,b]=ruta.children;if(a.textContent!==r[0])a.textContent=r[0];if(b.textContent!==r[1])b.textContent=r[1]}}
export function tick(){if(!A)return
 if(!kub)kubBygg();const t=performance.now()/1000,P=A.P,har=nere()&&!!P.park;tid0=t
 if(kub)digge(t)
 if(har||gen)byggTick()
 if(U?.steg==='tag'&&!U.sett)TAGFILM.forbered(A)
 if(G)G.visible=har&&!TAGFILM.pa
 if(G&&har){vaj.t.value=t%3600;vaj.jag.value.set(P.x-NX,0,P.z-NZ);for(const m of TUVOR){const b=m.boundingSphere;m.visible=hypot(b.center.x-(P.x-NX),b.center.z-(P.z-NZ))-b.radius<62}}
 if(har&&V){const n=globalThis.KVT?.night||0;YT.natt.value=n;YT.ljus.color.setScalar(.7+.6*n);V.color.setScalar(.85+.6*n)}
 if(U&&!gar&&!A.home()){
  if(U.steg==='tag'){if(har)U.steg='ga';else if(A.dod())U=null;else if(U.t0&&nu()-U.t0>60||!U.t0&&!tagInne()&&!(globalThis.KVTAG?.till_('mot Eskilstuna')?.om<200))planera()}
  else if(!har){U=null;A.notify('Uppdraget avbröts. Prata med Digge på tågstationen',4)}
  else if(U.steg==='ga'&&BRAK.klar()){U.steg='framme';A.notify('Uppdraget klart! RP har fått påsen',4)}}
 BRAK.tick(U,har&&!gar)
 visaRuta()}
// extratåget: mitt eget, eller någon annans i rummet
export const extra=()=>{let b=U?.t0||0;const n=nu();if(!b||n-b>400)b=0;for(const o of globalThis.KVM?.spelare||[])if(o.nf&&n-o.nf<400&&(!b||o.nf<b))b=o.nf;return b}
// minikartan i Nyfors
function karta(rita){if(!nere())return rita()
 const c=document.getElementById('mini').getContext('2d'),P=A.P,s=1.9;c.save();c.fillStyle='#55683f';c.fillRect(0,0,360,360);c.translate(180,180);c.rotate(-P.a-PI/2);c.scale(s,s);c.translate(NX-P.x,NZ-P.z)
 const r=(f,a,b,d,e)=>{c.fillStyle=f;c.fillRect(a,b,d-a,e-b)};r('#6b655d',-3,-50,30,330);r('#8d8f92',-23.8,122,-9.6,226);r('#8d8f92',-56,219,-9.6,226);r('#a8a398',-58,97,-9,121)
 c.strokeStyle='#d5d7d8';c.lineWidth=7.2;c.beginPath();GATA.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke()
 r('#a8a398',-101,64,-58,84.4);for(const h of [HUS7,HUS8,LOPPIS,...HUSV,{x0:TEGEL.x0,x1:TEGEL.x1,z0:TEGEL.norr,z1:TEGEL.z}])r('#2d3742',h.x0,h.z0,h.x1,h.z1);c.fillStyle='#a84b3a';c.beginPath();[[0,0],[HUS64.L,0],[HUS64.L,HUS64.D],[0,HUS64.D]].forEach((q,i)=>{const p=B64(...q);i?c.lineTo(...p):c.moveTo(...p)});c.fill()
 c.fillStyle='#0a0d10a0';c.fillRect(-140,-60,136.4,NORR+60);c.fillRect(-140,NORR,140+GRAND,20.4);c.fillRect(-50.4,NORR,46.8,34.6);c.fillStyle='#e0453a';for(const [a,b,d,e] of STANGT)c.fillRect(min(a,d)-.7,min(b,e)-.7,abs(d-a)+1.4,abs(e-b)+1.4);{const m=U?.steg==='ga'?BRAK.mal():null;if(m){   // målet: en nål på minimappen, vid kanten när det ligger utanför. Ute på gatan syns ingenting
  const x=m[0]-(P.x-NX),z=m[1]-(P.z-NZ),d=hypot(x,z),R=78,f=d>R?R/d:1;c.save();c.translate(P.x-NX+x*f,P.z-NZ+z*f);c.rotate(P.a+PI/2);c.fillStyle='#ffd23f';c.strokeStyle='#1a1a1a';c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-5.5,-6,-5.5,-10);c.arc(0,-10,5.5,PI,0);c.quadraticCurveTo(5.5,-6,0,0);c.fill();c.stroke();c.fillStyle='#1a1a1a';c.beginPath();c.arc(0,-10,2,0,7);c.fill();c.restore()}c.fillStyle='#ff4136';for(const q of BRAK.act())if(!q.dold&&q.id!==4&&q.id<12&&q.hp>0&&U?.del<5&&U?.del>0){c.beginPath();c.arc(q.x,q.z,1.6,0,7);c.fill()}}c.restore()
 c.save();c.translate(180,180);c.fillStyle='#d8ff3e';c.strokeStyle='#10202b';c.lineWidth=3;c.beginPath();c.moveTo(0,-15);c.lineTo(11,13);c.lineTo(0,6);c.lineTo(-11,13);c.closePath();c.fill();c.stroke();c.restore()}
export const NYFORS=globalThis.KVNYFORS={TW,inomhus:()=>nere()&&(iFris(A.P.x-NX,A.P.z-NZ)||iTrapp(A.P.x-NX,A.P.z-NZ)),fris:(s,i)=>{const [x,z]=FB(s,i);return [x+NX,z+NZ]},plats,init:a=>{A=a;A.flytta=(u,v,k)=>flytta(NX+u,NZ+v,k);BRAK.init(a,{NX,NZ,Y,MUR,LAGA,port,iFris,iTrapp,TL,niva,plats:(s,r,h)=>{const [u,v]=TW(s,r);return new T.Vector3(NX+u,Y+2*TR.H+h,NZ+v)},RP:TW(4.1,2.9),dorr:TW(2.9,1.55),sida:TW(2.75,.95),miss:()=>{if(U?.steg==='ga'&&!gar){U={steg:'framme',miss:1};A.P.knock=0;A.P.emote=null;A.hela(1e3);aka(false)}},hem:()=>{if(U?.steg==='ga'||U?.steg==='framme'){U.steg='framme';aka(false)}},RPH:2*TR.H,pase:visaPase,MAL,VA:HUS64.a,UT:[FB(3.85,2.2),FB(3.85,-1.2),[-70.6,81.6],[-64.5,88]],IN:[[-64.5,88],[-70.6,81.6],FB(3.85,-1.2),FB(3.85,1.8),FB(2.5,3.5)]})},strid:()=>BRAK.strid(),slass:()=>BRAK.slass(),sikta:()=>BRAK.sikta(),slag:s=>BRAK.slag(s),skott:(...q)=>BRAK.skottet(...q),netb:()=>BRAK.net(),BRAK,tick,label,use,walk,inne,nere,karta,extra,net:()=>round(U?.t0||0),station:()=>{const [x,z]=per(KUB[0],0);return {x,z}},
 lage:()=>({U:U&&{...U},byggs,klar:!!G&&!byggs,bilder,trianglar:G?(()=>{let n=0;G.traverse(m=>{const g=m.geometry;if(g)n+=(g.index?.count??g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)});return n|0})():0}),NX,NZ,per,MAL,START}
