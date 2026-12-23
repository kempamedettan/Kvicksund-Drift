// SPOILERVARNING (Filip 0.200): här står hela berättelsen. Läs inte om du vill lösa det själv!
// Manuset: en funktion per scen. Korta repliker, en i taget. Bilderna beskrivs i sixtenfilm.js.
import {T,PI,sin,cos,atan2,hypot,min,max,random,A,P,G,V,S,klam,mjuk,sprit,LJUD,dunk,pling,bing,spara} from './sixtenbas.js'
import {avbryt,tystna,spela,filmar,film,kapitel,tona_,flamma,hall,nyFigur,fortsatt,slinga} from './sixtenfilm.js'
import * as Q from './sixtenpussel.js'
import {GRAV,GRAV2,SCHACK,KIOSK,LUCKA,KLOCKA,KY,HEMMA,LADA,KAJ,RX,RZ,POST,STIG,SAG,STUGA,VEGA,RING,RUM2,STENAR,tand,linje,VINSCH,DJUP,djupbat} from './sixtenplatser.js'
import {gubben,steg,ar,fig,be,L,klart,lista,kvar,ta,flytta,tona,upp2} from './sixten.js'
const m=(v,t,o)=>({v,t,...o}),ber=(t,o)=>({t,...o})
// spelarens märke en bit framför någon
const framfor=([x,z,a],d=1.75)=>[x+cos(a)*d,z+sin(a)*d,a+PI]
const sub=(f,r,h)=>()=>{const c=cos(L.a),s=sin(L.a);return [L.x+c*f-s*r,L.y+h,L.z+s*f+c*r,1]}
const BRO=[-15,3,-257]
// en båt med lykta på vattnet, längs en linje
const segla=(b,l,t,d)=>{const k=klam(t/d,0,1)*(l.length-1),i=min(l.length-2,k|0),f=k-i,x=l[i][0]+(l[i+1][0]-l[i][0])*f,z=l[i][1]+(l[i+1][1]-l[i][1])*f;b.visible=true;b.position.set(x,-.42+.05*sin(t*1.7),z);b.rotation.set(.04*sin(t*1.3),-atan2(l[i+1][1]-l[i][1],l[i+1][0]-l[i][0]),.02*sin(t))}
const K_=t=>{const n=t%3.4;return n<.7||n>1&&n<1.2||n>1.5&&n<2.2}   // K i morse: långt, kort, långt
const stugpunkt=(f,r)=>[STUGA[0]+f*cos(STUGA[2])-r*sin(STUGA[2]),STUGA[1]+f*sin(STUGA[2])+r*cos(STUGA[2])]

export const SC={
// ================================================================ KAPITEL 1
logg(){Q.las('Brovaktens loggbok',['3 maj. Maj-Britt kom med bullar.\nHon säger att jag är långsam.\nDet är bron som är långsam.','13 november. Sista passet i natt.\nFyrtioett år.\nJag har aldrig varit så nervös.',{f:0,t:'Efter det är sidorna tomma.\n\nPå skåpet hänger en spiral. "1 av 4. Fortsättning på baksidan av min sten."'}],'Ta med boken',()=>{
 const G_=V.signalljus;spela({natt:1,musik:'mystik',fritt:1,slut(){G_.visible=false;V.undervatten.visible=false;if(!A.har('sixbok'))A.ge('sixbok');steg('maj');kapitel(1,'Tomma tornet')},klipp:[
  {skylt:'Sex år tidigare',k:[64,7,-226],k2:[52,6,-236],m:[-7,11,-274,1],d:4.5,ljud:'vind'},
  {t:'Varje natt klockan tre blinkade lampan i tornet. Två gånger.',k:[14,5,-250,1],k2:[10,6,-253,1],m:[-7,14.6,-274,1],d:5.5,tick:t=>G_.visible=t>1&&t<1.6||t>2.2&&t<2.8},
  {t:'Natten till den 14 november blinkade den inte.',k:[14,5,-250,1],k2:[6,7,-255,1],m:[-7,14.6,-274,1],d:4.5,gor:()=>G_.visible=false},
  {skylt:'03.12',t:'Något gick under bron.',k:[26,2.2,-246,1],m:[2,.4,-258,1],m2:[-15,.4,-257,1],d:6,ljud:'hjarta',tick:t=>{V.undervatten.visible=true;V.undervatten.position.set(16-t*6,.12,-262+t*1.1)}}]})})},
maj(){const f=fig('maj');spela({vem:{maj:f},med:'maj',mark:framfor(HEMMA),musik:'sorg',slut:()=>{steg('harald')},klipp:[
  m('maj','Du har hans bok.',{pose:{maj:'hall'}}),m('du','Den låg kvar i tornet.'),m('maj','Allt ligger kvar. Kaffekoppen också.'),
  m('maj','Fyrtioett år satt han där uppe.',{pose:{maj:'peka'}}),m('maj','Varje natt klockan tre blinkade han. Två gånger.',{pose:{maj:'prata'}}),m('maj','En gång till mig. Den andra har han aldrig förklarat.',{bild:'nar'}),
  m('du','Och den natten?'),m('maj','Den natten var det mörkt.',{pose:{maj:'ledsen'},bild:'nar',d:3.6}),
  {val:[['Jag ska hitta honom.',[m('maj','Det sa polisen också.')]],['Tror du att han lever?',[m('maj','Jag kokar kaffe för två. Räcker det som svar?')]]]},
  m('maj','Han köpte en gravsten i förväg. Fråga Harald i Tumbo varför.',{pose:{maj:'hall'}})]})},
harald(){const f=fig('harald');spela({vem:{harald:f},med:'harald',mark:framfor([f.x,f.z,.75],1.8),sida:-1,musik:'sorg',slut:()=>steg('schack'),klipp:[
  m('harald','Ssch. Nej förresten. De klagar aldrig.'),m('du','Var ligger Sixten Broman?'),m('harald','Ingenstans. Stenen är tom.'),m('harald','Det är inte den första tomma jag har grävt.',{pose:{harald:'ledsen'},bild:'nar'}),
  {skylt:'November 1979',svart:1,d:1.2},
  {t:'Vi begravde en tom kista.',sepia:1,natt:0,dolj:true,rensa:1,ljud:'vind',gor(){V.kista.visible=true;V.gravgrupp.visible=false},in:{p:['prast',GRAV2[0]-1.7,GRAV2[1]+.9,.3,'armar'],a:['sixtenung',GRAV2[0]+1.25,GRAV2[1]+1.5,-2.8,'ledsen'],b:['sivung',GRAV2[0]+2.1,GRAV2[1]+2.1,-2.7,'ledsen'],c:['by1',GRAV2[0]-2.3,GRAV2[1]+2.1,-.6,'ledsen'],d:['svenbarn',GRAV2[0]+.3,GRAV2[1]+2.7,-1.6,'ledsen']},k:[GRAV2[0]+1.2,3.7,GRAV2[1]+5.8],k2:[GRAV2[0]+.8,3.2,GRAV2[1]+5.2],m:[GRAV2[0]-.2,.85,GRAV2[1]+1.3],d:5},
  {t:'Elof Broman. Nitton år. Sixtens lillebror.',k:[GRAV2[0]+.8,1.15,GRAV2[1]+2.5],k2:[GRAV2[0]+.4,1.0,GRAV2[1]+1.9],m:[GRAV2[0],.6,GRAV2[1]],d:4.6,rensa:1,gor:()=>V.kista.visible=false},
  {t:'Alla gick hem. Sixten stod kvar till morgonen.',rensa:1,in:{a:['sixtenung',GRAV2[0]+.2,GRAV2[1]+1.9,-PI/2,'ledsen']},k:[GRAV2[0]-3.0,1.2,GRAV2[1]+2.2],k2:[GRAV2[0]-4.6,1.5,GRAV2[1]+2.6],m:[GRAV2[0]+.1,1.1,GRAV2[1]+1.3],d:5.5},
  {svart:1,d:.6,sepia:0,rensa:1,alltid:1,gor(){V.gravgrupp.visible=true;V.kista.visible=false}},
  m('harald','Det pratar vi inte om.',{pose:{harald:'ansikte'},bild:'nar',d:3.4}),m('harald','Sixten och jag spelade schack i tornet. Han fick aldrig göra sitt sista drag.',{pose:{harald:'peka'}}),m('harald','Gör det åt honom. Sen pratar vi.')]})},
schack(){Q.schack(()=>{const f=fig('harald');spela({vem:{harald:f},med:'harald',sida:-1,musik:'varm',slut:()=>steg('sten'),klipp:[m('harald','Matt.',{bild:'nar',d:2.6}),m('du','Det måste han ha sett.'),m('harald','Han såg det för sju år sedan.',{pose:{harald:'ledsen'}}),m('harald','Han ville bara inte att det skulle ta slut.',{bild:'nar',d:4}),m('harald','Titta på hans sten. Baksidan. Och på den bredvid.',{pose:{harald:'peka'}})]})})},
sten(){Q.las('Baksidan',[{t:'En triangel med ett öga, djupt ristad.\n\n"2 av 4. Mer finns där barnen går in, uppe på det svarta. Ta bilen. Det syns bara i ljuset."'},{f:1}],'Ta fotot',()=>{S.f.sten=1;SC.stenar2()})},
sten2(){Q.las('Stenen bredvid','ELOF BROMAN 1960–1979\n\nLjuset är nytänt. Längst ner har någon ristat ett enda ord:\n\n"förlåt"','Res dig',()=>{S.f.sten2=1;SC.stenar2()})},
stenar2(){spara();if(S.f.sten&&S.f.sten2){A.notify('◬ Märke 2 av 4',4);steg('skola')}else A.notify(S.f.sten?'Titta på stenen bredvid också':'Titta på baksidan av Sixtens sten också',4)},
skola(){Q.las('Blixten',[{t:'Målad med vägfärg från bron. Den syns bara när lyktorna träffar den.\n\n"3 av 4. Resten tar jag på telefon. Kiosken där det luktar pizza."'},{f:2}],'Ta fotot',()=>{A.notify('⚡ Märke 3 av 4',4);steg('sven')})},
sven(){const f=fig('sven');const [x,z]=KIOSK;spela({vem:{sven:f},med:'sven',mark:framfor([f.x,f.z,.55]),slut:()=>{steg('ring')},klipp:[
  m('sven','Svara inte när den ringer. Regel nummer ett.',{pose:{sven:'ata'}}),m('du','Vems regel?'),m('sven','Sällskapet Öppen Bro. De röstade ut mig. Elva mot en.',{pose:{sven:'prata'}}),m('sven','Jag sa att märkena såg goda ut.',{bild:'nar'}),
  m('du','Kände du Elof?'),m('sven','Jag var åtta. Han brukade låna mig sin cykel.',{pose:{sven:'ledsen'},bild:'nar',d:4,musik:'sorg'}),
  {skylt:'14 november 1979',svart:1,d:1.2},
  {t:'De kom med facklor den natten.',sepia:'sepia(.45) saturate(.8) contrast(1.15)',natt:1,dolj:true,ljud:['folk','steg'],musik:'jakt',in:{s:['svenbarn',x+3.2,z+3.6,2.6,'std'],a:['disponent',x+15,z+10.5,PI,'std','fackla'],b:['by1',x+16.4,z+12,PI,'std','fackla'],c:['by2',x+17.2,z+9.4,PI,'std','fackla'],d:['by3',x+18.6,z+11,PI]},ga:{a:[x+5.3,z+4.6,4.6],b:[x+6.7,z+6.0,4.8],c:[x+7.2,z+3.6,5],d:[x+8.4,z+5.2,5]},k:[x+.6,1.0,z+2.6],k2:[x+1.4,1.2,z+2.7],m:[x+8,1.3,z+6.5],d:4.8},
  m('disponent','Vart tog han vägen, grabben?',{k:[x+3.1,1.2,z+5.0],k2:[x+3.4,1.2,z+4.9],m:[x+5.4,1.58,z+4.6],fov:44,titta:{a:'s'},gor:F=>F.vem.a.talar=1e9}),
  {t:'Och jag pekade.',pose:{s:'peka'},titta:{s:[x-20,z-4]},k:[x+1.4,1.15,z+3.0],k2:[x+1.7,1.12,z+3.1],m:[x+3.2,1.08,z+3.6],fov:40,d:4,ljud:'hjarta',gor:F=>F.vem.a.talar=0},
  {ga:{a:[x-9,z-1,3.2],b:[x-8,z+2,3.2],c:[x-8,z-3,3.2],d:[x-6,z+.6,3.2]},k:[x+6.5,2.4,z+6.4],m:[x+1,.9,z+2.4],d:3,ljud:['folk','steg']},
  {svart:1,d:.6,sepia:0,natt:0,rensa:1,musik:'sorg'},
  m('sven','Jag har inte pekat på något sedan dess.',{pose:{sven:'ledsen'},bild:'nar',d:4}),m('sven','Nu ringer den. Jag har aldrig varit här.',{pose:{sven:'std'},ljud:[],gor:()=>V.ringnu?.()})]})},
ring(){const t=S.kod.map(v=>['','ett','två','tre','fyra'][v]).join(' … ');Q.las('En röst i luren',['"… '+t+' …"\n\n"… Samma ordning som lapparna. Och glöm inte kv…"\n\nKlick.',{f:3,t:'I glaset är ett rutnät ristat. 4 av 4.'}],'Skriv upp siffrorna',()=>{A.notify('▦ Märke 4 av 4 · kartan ligger på baksidan av fotona',5);if(!A.har('sixbok'))A.ge('sixbok');steg('karta');setTimeout(()=>{if(!Q.oppen&&!P.talk&&P.park&&!filmar())Q.bok('led')},900)})},
karta(){Q.stang();A.notify('Kartan är hel · krysset sitter på holmen dit bara en träspång går',5);steg('lucka')},
// ================================================================ KAPITEL 2
lucka(){Q.las4(()=>{tona(()=>{flytta(RX+2.9,RZ+.5,PI);steg('borje');kapitel(2,'Sällskapet Öppen Bro')})})},
borje(){const f=fig('borje');spela({vem:{borje:f},med:'borje',rum:P_Y(),mark:framfor([f.x,f.z,.15],1.9),musik:'mystik',slut:()=>steg('strom'),klipp:[
  m('borje','Stopp! Händerna från potatisen!',{bild:'oss',pose:{borje:'upp'},namn:'Okänd man'}),m('du','Jag hade koden.'),m('borje','Då har de valt dig också.',{bild:'nar',pose:{borje:'prata'},namn:'Okänd man'}),m('borje','Börje. Ordförande. Lokförare. Vittne.',{pose:{borje:'std'}}),
  m('borje','Säkringen gick när du öppnade. Det gör den när de är nära.',{pose:{borje:'peka'}}),m('borje','Laga den, så ska du få se något.',{bild:'nar'})]})},
strom(){Q.strom(()=>{const f=fig('borje'),y=P_Y();spela({vem:{borje:f},med:'borje',rum:y,musik:'mystik',slut:()=>steg('radio'),klipp:[
  {k:[RX+2.6,1.7,RZ+1.6],m:[RX+.95,1.4,RZ-3.2],k2:[RX+1.6,1.6,RZ+.2],d:4.5,ljud:'klick',gor:()=>{V.strompa=1;S.f.strom=1;pling(660,.3)}},
  m('borje','Fyra märken. Ett ljus under bron.',{k:[RX-.2,1.5,RZ-1.1],k2:[RX+1.6,1.5,RZ-1.2],m:[RX+.4,1.5,RZ-3.3],m2:[RX+1.5,1.4,RZ-3.3],d:4.6}),
  m('borje','Folk säger att jag är tokig.',{pose:{borje:'ledsen'},bild:'nar'}),m('borje','Men jag har sett dem förut. Jag var nio.',{pose:{borje:'prata'},bild:'halv'}),
  {skylt:'1979',svart:1,d:1.2,gor:()=>V.svartrum=1},
  {t:'Det brann. Jag hittade inte ut.',sepia:'sepia(.35) contrast(1.2)',dolj:true,ljud:['eld','hjarta'],in:{b:['borjebarn',RX+.6,RZ+.9,PI,'kna',null,y]},k:[RX-1.4,.8,RZ+.2],k2:[RX-.9,.8,RZ+.4],m:[RX+.6,.6,RZ+.9],d:4.4,gor(){fig('borje').dold=1;V.rumseld.visible=true}},
  {t:'Då kom en gestalt av ljus.',in:{g:['elofung',RX-3.2,RZ+.4,0,'std','lykta',y]},ga:{g:[RX-.2,RZ+.8,3.4]},k:[RX+1.3,.9,RZ+1.2],m:[RX-1.6,1.2,RZ+.55],d:4.4,gor(F){F.vem.g.g.add(V.gloria);V.gloria.visible=true}},
  {t:'Den bar ut mig. Sedan var den borta.',pose:{g:'bara'},gor(F){V.gloria.visible=true;F.vem.b.x=RX+.05;F.vem.b.z=RZ+.8;F.vem.b.fy=y+.72;F.vem.b.y=y+.72;F.vem.b.pos='ligg'},ga:{g:[RX-3.4,RZ+.4,4.4],b:[RX-3.75,RZ+.4,4.4]},k:[RX+1.6,1.3,RZ+1.5],m:[RX-2,1.1,RZ+.5],d:4.6},
  {svart:1,d:.6,sepia:0,rensa:1,gor(){V.svartrum=0;V.gloria.visible=false;V.rumseld.visible=false;fig('borje').dold=0},alltid:1},
  m('borje','Far sa att jag hade drömt.',{pose:{borje:'ledsen'},bild:'nar',d:3.8}),m('borje','De sänder varje natt. Lyssna själv.',{pose:{borje:'peka'}})]})})},
radio(){Q.radio(()=>{const f=fig('borje');spela({vem:{borje:f},med:'borje',rum:P_Y(),musik:'mystik',slut:()=>steg('klocka'),klipp:[
  m('borje','K. Samma bokstav, varje natt i sex år.',{bild:'nar',pose:{borje:'prata'}}),m('du','Vad betyder det?'),m('borje','På sjön betyder K en enda sak.',{bild:'halv'}),m('borje','Jag vill tala med dig.',{bild:'nar',pose:{borje:'std'},d:4}),m('borje','Svara dem. Slå K på skeppsklockan vid Piren.',{pose:{borje:'peka'}}),m('borje','Och ta med något att äta. De verkar hungriga.',{pose:{borje:'prata'}})]})})},
gevar(){Q.las('Geväret på väggen','På kolven sitter en mässingsbricka:\n\n"Disponent E. Wahlgren, Kvicksunds såg"\n\nFars gevär, säger Börje. Avfyrat en enda gång.')},
lapp(){Q.las('Bevis 12','Ett avrivet papper i plast. Sixtens handstil:\n\n"Maj-Britt! Var snäll och köp med dig hem:"\n\nMed röd penna: "Saknar betydelse. /Börje"')},
vagg(){Q.las('Väggen',[{t:'Tefat, trådar och pilar.\n\nLängst ner en gul lapp: "Sven tror att det är mat. Sven får inte vara med längre."'},{f:4,t:'Bevis 9. "Två män och ett okänt föremål."'}])},
ytan(){   // ubåten kommer upp: filmen följer ubåtens egen klocka
 const s=[37.6,-242.9];spela({musik:'mystik',natt:1,mark:[s[0],s[1],-2.38],duY:KY,slut:()=>{steg('sixten');A.notify('Gå fram till räcket och tryck E för att kliva ombord',5)},klipp:[
  {k:[41,4.9,-239.6,1],k2:[40,4.6,-240.8,1],m:[33,1,-247,1],d:4,ljud:'hjarta'},{t:'Det blir alldeles tyst.',k:[28,1.1,-254,1],k2:[29,1.4,-253,1],m:[36,3,-243,1],d:4},{k:[24,1.3,-240,1],k2:[25,1.6,-241,1],m:[33,.6,-247,1],d:5,ljud:'vind',skak:.03},{vanta:()=>L.y>-.5,k:[27,1.0,-252.5,1],k2:[26,1.8,-253.5,1],m:[33.4,1.6,-246.6,1],d:4.6,ljud:'plask',skak:.06},
  {k:sub(-2.4,1.5,3.0),k2:sub(-1.6,1.1,3.0),m:sub(1.6,0,2.55),d:3,fov:40},m('sixten','Ring inte så hårt. Jag har huvudvärk.',{namn:'?',k:sub(-1.6,1.1,3.0),k2:sub(-1.2,.9,2.95),m:sub(1.6,0,2.6),fov:38,gor:()=>V.gub&&(V.gub.talar=performance.now()/1000+2.6)})]})},
// ================================================================ KAPITEL 3
sixten(){gubben();const f=V.gub,N=(t,o={})=>m('sixten',t,{k:sub(-1.0,.85,2.95),k2:sub(-.75,.75,2.9),m:sub(1.55,0,2.62),fov:38,...o}),D=(t,o={})=>m('du',t,{k:sub(1.0,-1.1,3.1),m:sub(-1.05,.3,2.25),fov:42,...o});spela({vem:{sixten:f},med:'sixten',musik:'varm',slut:()=>{steg('handla');kapitel(3,'Den som gick under bron');A.notify('🛒 Handla på ICA: '+lista(),7)},klipp:[
  {k:sub(-6.5,3.4,2.4),k2:sub(-5,2.8,2.5),m:sub(0,0,1.8),d:3},N('Äntligen! Är det du som har varorna?',{pose:{sixten:'prata'}}),D('Varorna?'),N('En bulle. En pizza med öga. Läsk. Choklad med rutor.',{pose:{sixten:'peka'}}),D('Var märkena en INKÖPSLISTA?'),
  N('Till Maj-Britt! Jag målade dem där hon brukar gå förbi.',{pose:{sixten:'prata'}}),D('Det har gått sex år, Sixten.'),N('Ja. Hon har väl haft fullt upp.',{pose:{sixten:'ledsen'},d:3.8}),
  {val:[['Hon tror att du är död.',[N('…',{d:2.4,pose:{sixten:'ansikte'}}),N('Då får jag nog förklara mig.')]],['Varför gick du inte hem?',[N('Jag kan inte. Inte än.',{pose:{sixten:'ledsen'},d:3.4})]]]},
  N('Handla först. Sen ska du få veta varför jag hoppade.',{pose:{sixten:'std'}})]})},
mat(){gubben();const f=V.gub,N=(t,o={})=>m('sixten',t,{k:sub(-1.0,.85,2.95),k2:sub(-.75,.75,2.9),m:sub(1.55,0,2.62),fov:38,...o});ta();spela({vem:{sixten:f},med:'sixten',musik:'varm',slut:()=>{S.f.mat=1;spara();be('ak')},klipp:[
  N('Är det färska bullar?',{pose:{sixten:'std'}}),{k:sub(-1.0,.85,2.95),m:sub(1.55,0,2.62),fov:36,d:2.6,pose:{sixten:'ata'},gor:()=>hall(f,'bulle')},N('Åh.',{d:2,pose:{sixten:'ata'}}),N('Håll i dig. Jag ska visa dig en sak.',{pose:{sixten:'std'}})]})},
sanning(){   // tillbakablicken 1979, medan ubåten glider under bron
 gubben();const f=V.gub,b=V.vegavatten,VAG=[[34,-268],[14,-264],[-15,-257],[-46,-247]],N=(t,o={})=>m('sixten',t,{k:sub(-1.0,.85,2.95),k2:sub(-.75,.75,2.9),m:sub(1.55,0,2.62),fov:38,...o});
 spela({vem:{sixten:f},med:'sixten',natt:1,musik:'sorg',fritt:1,slut(){b.visible=false;V.doljsub=0;V.signalljus.visible=false;klart('sixten');if(!A.har('sixnyckel'))A.ge('sixnyckel');steg('brev')},klipp:[
  N('Du undrar vem den andra blinkningen var till.',{pose:{sixten:'std'}}),
  {skylt:'14 november 1979',svart:1,d:1.3},
  {t:'Min lillebror Elof. Han hade byggt en egen båt.',vader:'regn',musik:'mystik',sepia:'sepia(.4) contrast(1.12)',dolj:true,k:[25,2.2,-255,1],k2:[20,1.8,-255.5,1],m:()=>[b.position.x-1,1.3,b.position.z,1],d:5.4,fov:38,ljud:'vind',gor(){V.doljsub=1;tand(b.lykta,true)},tick:t=>segla(b,VAG,t,20)},
  {t:'Hela byn jagade honom den natten.',in:{a:['disponent',37.2,-243.2,-2.2,'std','gevar',KY],b:['by1',38.9,-244.3,-2.3,'lyft','fackla',KY],c:['by2',36.0,-241.4,-2.2,'std','fackla',KY],d:['by3',40.0,-245.2,-2.3,'std','fackla',KY]},k:[31.5,3.4,-248.5,1],k2:[32,3.9,-248,1],m:[38,4.3,-243.2,1],d:4.8,ljud:'folk',tick:t=>segla(b,VAG,t+5.4,20)},
  {t:'Han blinkade till mig. Jag vill tala med dig.',k:[-3,1.7,-251.5,1],k2:[-6,1.6,-250.5,1],m:()=>[b.position.x,1.3,b.position.z,1],fov:38,d:5.6,tick(t){segla(b,VAG,t+8,20);const p=K_(t);if(p!==b.lykta.pa){tand(b.lykta,p);if(p)tona_(700,.12,.05)}}},
  {t:'Jag såg det. Och jag svarade inte.',k:[8,9,-262,1],k2:[4,11,-264,1],m:[-7,14.8,-274,1],d:5.4,gor(){V.signalljus.visible=false},tick(t){segla(b,VAG,t+10,20)}},
  {pose:{a:'sikta'},k:[35.2,4.5,-245.0,1],k2:[35.5,4.45,-244.8,1],m:[37.2,4.2,-243.2,1],fov:36,d:2.2,ljud:'hjarta',musik:'',tick:t=>segla(b,VAG,t+11,20)},
  {vit:1,ljud:'skott',k:[-9,1.6,-249.5,1],m:()=>[b.position.x,1.3,b.position.z,1],fov:36,d:.9,skak:.25,tick:t=>{segla(b,VAG,t+12.6,20);tand(b.lykta,t<.12)}},
  {t:'Sedan blev det mörkt.',k:[-9,1.6,-249.5,1],k2:[-6,2.4,-247,1],m:()=>[b.position.x,1.1,b.position.z,1],fov:40,d:5,musik:'sorg',tick:t=>segla(b,VAG,t+13.4,20)},
  {svart:1,d:.8,sepia:0,rensa:1,gor(){b.visible=false;V.doljsub=0}},
  N('Jag har blinkat åt honom varje natt sedan dess.',{pose:{sixten:'ledsen'}}),N('Och min sista natt svarade någon. Under bron.',{pose:{sixten:'prata'}}),
  {skylt:'Fyrtioett år senare',svart:1,d:1.4,musik:'spanning'},
  {t:'Ett ljus. Långt, kort, långt.',natt:1,dolj:true,k:[-1,12.5,-262,1],k2:[-1.6,12.9,-263,1],m:()=>[b.position.x,1,b.position.z,1],fov:34,d:4.4,ljud:'hjarta',gor(){V.doljsub=1},tick(t){segla(b,[[14,-262],[-15,-257],[-40,-249]],t+3,22);const p=K_(t);if(p!==b.lykta.pa){tand(b.lykta,p);if(p)tona_(700,.12,.05)}}},
  {t:'Den här gången väntade jag inte.',in:{s:['sixten',-4.6,-270.6,.9,'std',null,13.4]},k:[7,4.2,-255,1],k2:[6,3.2,-256,1],m:()=>{const q=film().vem.s;return [q.x,q.y+1,q.z,1]},fov:40,d:4.6,ljud:['vind','hjarta'],musik:'jakt',tick(t,dt,F){segla(b,[[14,-262],[-15,-257],[-40,-249]],t+7.4,22);const q=F.vem.s,k=max(0,t-1.7);if(k>0){q.pos='upp';q.x=-4.6+3.4*k;q.z=-270.6+3.6*k;q.y=max(-2.5,13.4+2.2*k-4.9*k*k);if(q.y<.1&&!F.plask){F.plask=1;LJUD.plask()}}}},
  {svart:1,d:1.2,rensa:1,musik:'sorg',alltid:1,gor(){b.visible=false;V.doljsub=0}},
  N('Så jag hoppade. Jag har letat i sex år.',{pose:{sixten:'ansikte'},d:4.2}),
  m('du','På havets botten?',{k:sub(1.0,-1.1,3.1),m:sub(-1.05,.3,2.25),fov:42}),N('Var annars letar man efter en drunknad?',{pose:{sixten:'ledsen'},d:4}),N('Ge Maj-Britt det här brevet. Nyckeln är till Elofs stuga.',{pose:{sixten:'std'}}),N('Jag har aldrig vågat gå dit.',{pose:{sixten:'ledsen'},d:3.4})]})},
brev(){const f=fig('maj'),[hx,hz]=HEMMA;Q.las('Brevet','Maj-Britt.\n\nJag såg ett ljus och hoppade.\nJag är dum, men inte död.\nLampan syns från vattnet.\n\nDin snigel','Titta på henne',()=>spela({vem:{maj:f},med:'maj',mark:framfor(HEMMA),musik:'sorg',slut:()=>{steg('siv');kapitel(4,'Skogen')},klipp:[
  {k:[hx-2.2,1.55,hz+.1],k2:[hx-1.6,1.55,hz+.3],m:[hx,1.4,hz],fov:38,d:3,pose:{maj:'hall'},gor:()=>hall(f,'brev')},m('maj','Han lever.',{pose:{maj:'ansikte'},bild:'nar',d:3.2}),m('maj','Fyrtio meter från mitt köksfönster.',{bild:'nar',d:3.8}),m('du','Den andra blinkningen var till Elof.'),m('maj','Elof …',{pose:{maj:'ledsen'},d:2.6}),m('maj','Då måste jag berätta en sak. Jag har aldrig sagt den högt.',{bild:'nar'}),
  {skylt:'14 november 1979',svart:1,d:1.2},
  {t:'Han stod här. Sotig. Livrädd.',sepia:'sepia(.45) saturate(.85) contrast(1.12)',natt:1,dolj:true,ljud:'knack',gor:()=>{f.g.visible=false;f.dold=1},in:{e:['elofung',hx-1.0,hz-2.4,1.2,'ansikte'],j:['majung',hx+.6,hz+.2,-2.2,'std','lykta']},ga:{j:[hx-.2,hz-1.0,1.6]},titta:{e:'j',j:'e'},k:[hx-4.2,1.5,hz+.4],k2:[hx-3.4,1.5,hz+.1],m:[hx-.6,1.1,hz-1.4],d:4.6},
  m('elofung','Jag tände det inte. Du måste tro mig.',{pa:'e',pose:{e:'prata'},k:()=>{const e=film().vem.e,q=film().vem.a||film().vem.m;return [e.x+1.25,1.55,e.z+1.0]},m:()=>{const e=film().vem.e;return [e.x,1.45,e.z]},fov:38}),
  {t:'Jag gav honom min lykta.',pose:{j:'hall',e:'hall'},k:[hx-2.6,1.3,hz-.2],m:[hx-.6,1.15,hz-1.7],fov:38,d:3.6,gor(F){hall(F.vem.j,null);hall(F.vem.e,'lykta')}},
  m('majung','Spring. Sixten tänder åt dig, det vet jag.',{pose:{j:'peka'},k:[hx-1.4,1.6,hz-2.1],m:[hx-.2,1.5,hz-1.0],fov:38}),
  {ga:{e:[hx-14,hz-6,3.2]},k:[hx+1.2,2.0,hz+.8],m:[hx-6,.9,hz-3.6],d:3.4,ljud:'steg'},
  {svart:1,d:.6,sepia:0,natt:0,rensa:1,gor:()=>{f.dold=0;f.g.visible=true}},
  m('maj','Han tände aldrig. Och de siktade på min lykta.',{pose:{maj:'ledsen'},bild:'nar',d:4.6}),m('maj','Jag sa det aldrig till Sixten.',{bild:'nar',d:3.4}),m('maj','Min syster Siv bar ut posten. Hon vet vägen till stugan.',{pose:{maj:'std'}}),m('maj','Hon står där skogsvägen svänger, långt västerut.',{pose:{maj:'peka'}})]}))},
// ================================================================ KAPITEL 4
siv(){const f=fig('siv');spela({vem:{siv:f},med:'siv',mark:framfor(POST),musik:'mystik',slut:()=>steg('stig'),klipp:[
  m('siv','Skogen är stängd.'),m('du','Skogar brukar inte vara stängda.'),m('siv','Den här borde vara det.',{bild:'nar'}),{k:[POST[0]+2.4,1.3,POST[1]+.6],m:[POST[0],1.2,POST[1]],fov:40,d:2.2,skylt:''},m('du','Jag har nyckeln.'),m('siv','Det där är Elofs nyckel.',{pose:{siv:'ansikte'},bild:'nar',d:3.4}),
  m('siv','Stigen har fyra gläntor. Tänd rätt djur, annars går du vilse.',{pose:{siv:'peka'}}),m('siv','Först den som ljuger. Sedan den som aldrig sover.',{bild:'nar',d:5}),m('siv','Sedan den som har bråttom. Sist den som bär skogen på huvudet.',{bild:'nar',d:5.4}),
  m('du','Vad har du i väskan?'),m('siv','Gammal post.',{pose:{siv:'ledsen'},bild:'nar',d:3})]})},
stigklar(){   // fjärde lyktan: jakten 1979
 const p=i=>V.stig[min(V.stig.length-1,i)],at=(i,o=0)=>[p(i).x,p(i).z+o],n=V.stig.length,a=(n*.22)|0,b=(n*.5)|0,c=(n*.8)|0,ka=(i,s,h)=>{const q=p(i),r=p(i+2),l=hypot(r.x-q.x,r.z-q.z)||1;return [q.x-(r.z-q.z)/l*s,h,q.z+(r.x-q.x)/l*s]}
 spela({natt:1,ljus:1.5,vader:'regn',musik:'jakt',slut(){V.stiglyktor.forEach(l=>tand(l,true));steg('sag');A.notify('Strax före huset går en smalare stig till vänster. Den leder till sågen',7)},klipp:[
  {skylt:'14 november 1979',sepia:'sepia(.4) contrast(1.15)',dolj:true,gor(){V.stiglyktor.forEach(l=>tand(l,false))},ljud:['steg','vind'],in:{e:['elofung',...at(a),0,'std','lykta']},ga:{e:[[...at(a+6),1.8],[...at(a+13),1.9],[...at(a+20),1.9]]},k:ka(a+15,1.8,1.0),m:()=>{const e=film().vem.e;return [e.x,1.25,e.z]},d:4.6},
  m('disponent','Där! Brandstiftaren!',{ljud:'folk',in:{d:['disponent',...at(a-2),0,'peka','gevar'],x:['by1',...at(a-4,1),0,'std','fackla'],y:['by2',...at(a-5,-1),0,'std','fackla'],z:['by3',...at(a-6,.4),0,'std','fackla'],w:['by4',...at(a-8,-.4),0,'std','fackla']},ga:{d:[...at(a+9),4.2],x:[...at(a+8,1),4.3],y:[...at(a+7,-1),4.3],z:[...at(a+6,.4),4.3],w:[...at(a+4,-.4),4.3]},k:ka(a+11,-1.3,1.1),m:[p(a+1).x,1.5,p(a+1).z],d:4.4}),
  m('elofung','Det var inte jag!',{pa:'e',st:{e:at(b)},ga:{e:[[...at(b+6),1.7],[...at(b+13),1.9]]},k:ka(b+13,1.5,1.4),m:()=>{const e=film().vem.e;return [e.x,1.4,e.z]},fov:38,d:3.4,ljud:'steg'}),
  {vit:1,ljud:'skott',k:ka(b+16,-1.6,.8),m:[p(b+11).x,1.2,p(b+11).z],d:1,skak:.3},
  {t:'Någon sköt i luften. Eller siktade fel.',st:{e:at(c-6)},gor(F){for(const k of ['d','x','y','z','w'])F.vem[k].g.visible=false},pose:{e:'kna'},k:ka(c-5,2.2,.7),k2:ka(c-5,1.8,.8),m:[p(c-6).x,.8,p(c-6).z],d:4.6,musik:'sorg',ljud:'hjarta'},
  {ga:{e:[...at(n-2),4.5]},pose:{e:'std'},k:ka(c-8,.6,1.7),m:[p(n-4).x,1.6,p(n-4).z],d:4},
  {svart:1,d:.6,sepia:0,rensa:1},
  {t:'Lyktorna längs stigen tänds, en efter en.',vader:'',musik:'varm',ljud:'klick',k:ka(c-4,.5,3.2),k2:ka(c+2,.5,3.0),m:[STUGA[0]+4,2,STUGA[1]],d:6,tick(t){V.stiglyktor.forEach((l,i)=>{if(!l.pa&&t>.3+i/V.stiglyktor.length*4.4){tand(l,true);tona_(520+i*40,.4,.06)}})}}]})},
sagsak(k){const T_={kling:['Klingan','Den stora klingan har rostat fast mitt i ett snitt.\n\nNågon har skrapat bort rosten runt årtalet: 1979.'],etui:['Cigarettetuiet','Silver, svart av sot. På locket är två bokstäver graverade:\n\nH.E.\n\nI Kvicksund rökte alla. Men bara en hette så.'],tag:['Leksakståget','Ett litet rött lok av trä.\n\nEtt barn var här inne när det brann.']}[k];Q.las(T_[0],k==='tag'?T_[1]:[T_[1]],'Lägg tillbaka',()=>{S.f['sag_'+k]=1;spara();if(S.f.sag_kling&&S.f.sag_etui&&S.f.sag_tag)SC.branden();else A.notify('Det ligger mer kvar här i ruinen',3)})},
branden(){const [X,Z]=SAG,y=V.sagY,hel=pa=>{V.saghel.visible=pa;V.sagruin.visible=!pa},eld=n=>V.eldar.forEach((e,i)=>e.visible=i<n);
 spela({natt:1,ljus:1.35,musik:'mystik',slut(){hel(false);S.f.branden=1;steg('stuga');A.notify('Stugan ligger där stigen tar slut. Du har nyckeln',5)},klipp:[
  {skylt:'14 november 1979',svart:1,d:1.4},
  {t:'Sent på kvällen, bakom sågen.',sepia:'sepia(.4) contrast(1.12)',dolj:true,gor(){hel(true);eld(0)},in:{h:['haraldung',X-2.2,Z+6.2,.6,'ata','cig']},k:[X-9,2.2,Z+14],k2:[X-7,2.0,Z+12.5],m:[X-1,1.8,Z+4],d:5,ljud:'vind'},
  {t:'En cigarett. Torrt spån.',k:[X-.5,1.35,Z+7.2],k2:[X-.9,.75,Z+6.7],m:[X-2.1,1.45,Z+6.2],m2:[X-1.5,.06,Z+5.0],fov:38,d:4.4,tick(t,dt,F){const h=F.vem.h,g=V.glod;if(h&&t>1.5&&h.hand){hall(h,null);h.pos='std'}g.visible=t>1.5;const k=klam((t-1.5)/.7,0,1);g.position.set(X-2.0+.5*k,A.mark(X-1.5,Z+5.0)+.06+1.15*(1-k*k),Z+6.1-1.1*k);g.scale.setScalar(.22+.5*klam((t-2.6)/1.8,0,1))}},
  {k:[X-3.8,.35,Z+6.8],m:[X-1.6,.5,Z+4.6],d:3,ljud:'eld',musik:'jakt',vader:'gnistor',tick:t=>eld(1+(t*3.4|0)),skak:.03},
  {t:'Han sprang.',ga:{h:[X-16,Z+16,3.4]},k:[X+2.4,1.8,Z+9],m:[X-6,1.2,Z+8],d:3,ljud:'steg',gor:()=>{eld(10);V.glod.visible=false}},
  {t:'Men någon var kvar där inne.',k:[X+1.5,1.4,Z+11.5],k2:[X+.8,1.4,Z+9.6],m:[X,1.5,Z+3.6],d:3.6,ljud:['eld','hjarta']},
  m('borjebarn','Hjälp!',{pa:'b',in:{b:['borjebarn',X+.4,Z+1.2,PI/2,'upp',null,y]},k:[X+.3,1.5,Z+6.4],k2:[X+.4,1.4,Z+5.2],m:[X+.4,1.3,Z+1.2],fov:36,d:2.4}),
  {t:'Elof sprang inte från elden.',in:{e:['elofung',X+11,Z+12,-2.4]},ga:{e:[[X+3,Z+7,1.8],[X+.8,Z+4,1.0]]},k:[X-3.6,1.5,Z+9.8],m:[X+6,1.3,Z+8],m2:[X+.8,1.4,Z+4],d:2.9,ljud:'steg'},
  {t:'Han sprang in i den.',ga:{e:[X+.6,Z+2.0,1.2]},k:[X+.6,1.2,Z+10],k2:[X+.6,1.2,Z+8.6],m:[X+.6,1.5,Z+3],d:3.6,ljud:'eld',musik:'sorg'},
  {st:{e:[X+.6,Z+2.2],b:[X+.6,Z+2.65,y+.7]},gor(F){const e=F.vem.e,b=F.vem.b;e.pos='bara';b.pos='ligg';b.ligg=1},ga:{e:[X+.6,Z+10.4,5],b:[X+.6,Z+10.85,5]},k:[X+2.6,1.1,Z+13.4],k2:[X+2.2,1.2,Z+13.8],m:[X+.6,1.3,Z+6],m2:[X+.6,1.2,Z+10.4],d:5,ljud:'eld',tick(t,dt,F){const b=F.vem.b,e=F.vem.e;b.g.position.set(e.x+.52,e.y+1.0,e.z+.40);b.g.rotation.set(-PI/2,PI/2,0,'YXZ')}},
  m('disponent','DU! Vad har du gjort?',{pa:'d',in:{d:['disponent',X+9,Z+15,-2.6,'peka','gevar'],x:['by1',X+10.4,Z+16.4,-2.6,'std','fackla'],w:['by2',X+11,Z+14.2,-2.6,'std','fackla']},st:{e:[X+.6,Z+9.6],b:[X+.9,Z+10.9]},pose:{e:'upp'},k:[X+6.4,1.4,Z+13.2],m:[X+9,1.55,Z+15],fov:40,d:3.4,ljud:'folk'}),
  {t:'Han såg en ung man, en eld, och sin son på marken.',k:[X+10.9,2.5,Z+17.0],k2:[X+10.4,2.4,Z+16.7],m:[X+1.4,.7,Z+10.2],fov:36,d:5},
  {t:'Resten av byn såg det han såg.',titta:{e:[X-20,Z-10]},pose:{e:'std'},ga:{e:[X-14,Z+8,4]},k:[X+3,1.6,Z+14.5],m:[X-3,1.2,Z+9.5],d:4.4,ljud:['steg','folk']},
  {svart:1,d:.8,sepia:0,rensa:1,alltid:1,gor(){hel(false);V.glod.visible=false}}]})},
stugin(){tona(()=>{flytta(RUM2.x+3.0,RUM2.z+1.2,PI);LJUD.dorr();if(ar('stuga')&&!S.f.stugin){S.f.stugin=1;spara();setTimeout(()=>{const y=P_Y();spela({rum:y,musik:'mystik',slut:()=>A.notify('Leta igenom stugan',4),klipp:[{k:[RUM2.x+3.2,1.9,RUM2.z+.6],k2:[RUM2.x+2.2,1.7,RUM2.z+1.0],m:[RUM2.x+.5,.8,RUM2.z-2.4],d:4.4,ljud:'eld'},{t:'Det brinner i spisen.',k:[RUM2.x+1.3,.8,RUM2.z-.9],k2:[RUM2.x+1.0,.75,RUM2.z-1.2],m:[RUM2.x+.5,.5,RUM2.z-2.4],fov:38,d:3.6},{t:'Och kaffet på bordet är varmt.',k:[RUM2.x+.6,1.35,RUM2.z+1.9],k2:[RUM2.x+.3,1.2,RUM2.z+1.6],m:[RUM2.x-.3,.8,RUM2.z+.8],fov:36,d:4},m('du','Någon bor här.',{k:[RUM2.x+1.4,1.6,RUM2.z+.9],m:[P.x,1.5,P.z],fov:38})]})},700)}})},
stugsak(k){const T_={sang:['Sängen','Bäddad. Under kudden ligger en lykta av plåt.\n\nDet är ett runt hål rakt igenom glaset.'],radio:['Radion','Den sänder av sig själv.\n\n– · –\n\nDet var härifrån. Alla nätter.'],alm:['Almanackan','Ett kryss för varje dag. Bunt efter bunt, sex år.\n\nBara den fjortonde är inringad.'],bild:['Fotot på väggen',[{f:6}]]}[k];Q.las(T_[0],T_[1],'Lägg tillbaka',()=>{S.f['st_'+k]=1;spara();const n=['sang','radio','alm','bild'].filter(q=>S.f['st_'+q]).length;if(n===4&&ar('stuga')){steg('dosa');A.notify('🎵 En speldosa på byrån började spela av sig själv',5);slinga('visan',9)}else if(ar('stuga'))A.notify(n+' av 4 saker hittade',3)})},
dosa(){Q.speldosa(()=>{const y=P_Y(),d=[RUM2.x+2.5,RUM2.z+2.5];spela({rum:y,musik:'visan',slut:()=>{steg('stenar');Q.bok('led')},klipp:[{k:[d[0]-1.1,1.9,d[1]-1.5],k2:[d[0]-.5,1.6,d[1]-1.1],m:[d[0],1.15,d[1]],fov:36,d:4,ljud:'klick',gor:()=>V.dosoppen=1},{t:'I locket ligger en stjärnkarta. Och en lapp.',k:[d[0]-.3,1.5,d[1]-1.0],k2:[d[0]-.2,1.45,d[1]-.9],m:[d[0],1.22,d[1]],fov:34,d:4.4},{t:'"Till S. Om du någonsin kommer. Stenarna på kullen minns vägen."',k:[d[0]-.2,1.45,d[1]-.9],m:[d[0],1.24,d[1]],fov:32,d:6}]})})},
stenarklar(){const [X,Z]=RING,h=V.hallpos,b=[VEGA[0],VEGA[1]];spela({natt:1,musik:'visan',fritt:1,slut(){V.pil.visible=false;steg('vega');A.notify('Ljuset pekade ner mot dalen, strax väster om stugan',5)},klipp:[
  {k:[X-12,7,Z+12],k2:[X-9,8,Z+11],m:[X,1,Z],d:5,tick(t){for(let i=0;i<6;i++)if(t>.4+i*.6)linje(i,[0,1,2,3,4,5][i],[1,2,3,4,5,2][i])}},
  {t:'Lyran. Den starkaste stjärnan heter Vega.',k:[X+.6,2.6,Z+1.6],k2:[X+.2,2.5,Z+.6],m:[X-2.6,2.3,Z-6],d:5},
  {k:[X+3.6,1.9,Z+3.8],m:[X,.3,Z+.6],d:4.4,ljud:'dorr',skak:.04,tick(t){V.hall.position.x=h[0]+mjuk(t/3)*1.05}},
  {t:'Ett ljus ur marken. Det pekar mot något.',k:[X+7,4,Z+9],k2:[X+8,5,Z+11],m:[X-1,5,Z-6],d:6,gor(){const p=V.pil,a=new T.Vector3(h[0],h[1]+.2,h[2]),e=new T.Vector3(b[0],A.mark(b[0],b[1])+16,b[1]),d=e.clone().sub(a),l=d.length();p.visible=true;p.position.copy(a).add(e).multiplyScalar(.5);p.scale.set(2.2,l,2.2);p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}}]})},
vega(){const [X,Z,a]=VEGA,w=(f,r)=>[X+f*cos(a)-r*sin(a),Z+f*sin(a)+r*cos(a)],k=(f,r,h)=>{const [x,z]=w(f,r);return [x,h,z]},b=V.vegavatten,VAT=[[-1690,470],[-1650,466],[-1600,470]];
 spela({natt:1,musik:'mystik',mark:[...w(-.4,3.4),a-PI/2],slut(){b.visible=false;S.f.vega=1;steg('siv2')},klipp:[
  {t:'En båt. Mitt i skogen.',k:k(-5.5,5,2.2),k2:k(-4.5,4.4,2.0),m:k(0,0,1.4),d:4.4},
  {k:k(4.5,4.2,2.2),k2:k(4.2,4.8,2.4),m:k(0,0,1.3),d:4,ljud:'vind',gor(){V.vega.visible=true},tick(t){const p=V.presenning,s=mjuk(t/2.6);p.position.y=A.mark(X,Z)+.55+s*.4-s*s*1.3;const [x,z]=w(-s*4.4,-s*1.6);p.position.x=x;p.position.z=z;p.scale.set(1-s*.35,1-s*.72,1-s*.2);S.f.pres=1}},
  {t:'Vega.',k:k(3.2,3.4,1.5),k2:k(2.6,2.9,1.45),m:k(1.3,.8,1.25),fov:38,d:3.4,musik:'visan',gor(){V.presenning.visible=false}},
  {t:'I ruffen ligger en bandspelare. "Till Sixten."',k:k(-1.2,3.0,2.1),k2:k(-.6,2.4,2.0),m:k(.4,0,1.5),d:4.6,ljud:'klick'},
  {skylt:'14 november 1979',svart:1,d:1.3},
  m('elof','Kulan tog lyktan. Den tog aldrig mig.',{namn:'Rösten på bandet',sepia:'sepia(.35) contrast(1.1)',dolj:true,fritt:1,k:[-1679,1.6,460,1],k2:[-1674,1.6,461,1],m:()=>[b.position.x,1.2,b.position.z,1],fov:40,d:5.4,ljud:'vind',gor:()=>tand(b.lykta,false),tick:t=>segla(b,VAT,t,40)}),
  m('elof','Jag låg stilla på durken tills jag inte hörde dem längre.',{namn:'Rösten på bandet',k:[-1668,1.5,460,1],k2:[-1662,2.2,457,1],m:()=>[b.position.x,1.1,b.position.z,1],fov:40,d:5.6,tick:t=>segla(b,VAT,t+5.4,40)}),
  {svart:1,d:.8,sepia:0,natt:1},
  m('elof','Jag blev fyrvaktare på Åland. Lustigt, va? En lampa var.',{namn:'Rösten på bandet',k:k(-.8,2.6,2.0),k2:k(-.4,2.2,1.95),m:k(.6,0,1.5),fov:38,d:5.4,dolj:false}),
  m('elof','Jag skrev varje jul. Du svarade aldrig.',{namn:'Rösten på bandet',k:k(.6,2.6,1.9),m:k(.7,0,1.5),fov:36,d:4.4}),
  m('elof','Så jag kom hem till din sista natt. Jag blinkade under bron.',{namn:'Rösten på bandet',k:k(1.6,2.8,1.8),m:k(.7,0,1.5),fov:36,d:5}),
  m('elof','Bron gick upp. Och du var borta.',{namn:'Rösten på bandet',k:k(2.6,3.0,1.8),k2:k(2.9,3.6,1.9),m:k(.7,0,1.4),fov:38,d:4.2}),
  m('elof','Jag letar efter dig i skogen, Sixten. Var letar du?',{namn:'Rösten på bandet',k:k(3.4,4.2,2.2),k2:k(4.2,5.4,3.2),m:k(0,0,1.2),d:5.6}),
  m('du','Han skrev varje jul. Vem tog breven?',{k:k(.5,1.7,1.65),m:k(-.4,3.4,1.5),fov:40})]})},
// ================================================================ KAPITEL 5
siv2(){const f=fig('siv');spela({vem:{siv:f},med:'siv',mark:framfor(POST),musik:'sorg',slut:()=>Q.remsor(()=>{steg('tavla');kapitel(5,'Sex tystnader');setTimeout(()=>{if(!P.talk)Q.bok('tavla')},4500)}),klipp:[
  m('du','Gammal post, sa du.'),m('siv','Jag visste att du skulle komma tillbaka.',{pose:{siv:'ledsen'},bild:'nar'}),{k:[POST[0]+1.9,1.2,POST[1]+.5],m:[POST[0],1.05,POST[1]],fov:36,d:2.8,pose:{siv:'hall'},gor:()=>hall(f,'bunt')},m('siv','Fyrtioen brev.',{bild:'nar',d:3}),
  m('siv','Han skrev: ge dem till Sixten när han inte är arg längre.',{pose:{siv:'hall'}}),m('siv','Men Sixten var aldrig arg. Han var ledsen.',{bild:'nar',d:4.4}),m('siv','Det ser likadant ut utifrån.',{bild:'nar',d:3.8,pose:{siv:'ledsen'}}),
  {val:[['Du kunde ha sagt något.',[m('siv','Varje år. Och varje år blev det svårare.',{pose:{siv:'ansikte'},d:4})]],['Du menade väl.',[m('siv','Det gjorde vi allihop. Det var det som var felet.',{d:4.2})]]]},
  m('siv','Det sista blev blött. Du får lägga ihop det själv.',{pose:{siv:'hall'}})]})},
tavla(){S.f.tavla=1;const y=P_Y(),h=(typ,t,o={})=>({t,rensa:1,in:{a:[typ,RX,RZ,PI/2,...(o.p||['ledsen',null]),y]},k:[RX+(o.s||.5),o.h||1.6,RZ+2.0],k2:[RX+(o.s||.5)*.6,o.h||1.6,RZ+1.6],m:[RX,(o.h||1.6)-.15,RZ],fov:38,d:o.d||3.8});spela({rum:y,natt:1,ljus:1.9,musik:'sorg',slut:()=>{V.svartrum=0;steg('duell');setTimeout(()=>SC.larm(),500)},klipp:[
  {svart:1,d:.8,dolj:true,sepia:'sepia(.5) contrast(1.15)',k:[RX,1.6,RZ+2],m:[RX,1.4,RZ],gor:()=>V.svartrum=1},h('haraldung','Harald tappade cigaretten. Och teg.'),h('majung','Maj-Britt gömde honom. Och teg.',{s:-.5}),h('svenbarn','Sven pekade. Han var åtta år.',{h:1.15}),h('disponent','Disponenten sköt. Han dog med det.',{s:-.5,p:['std','gevar']}),h('sivung','Siv sparade breven. Och teg.'),h('sixtenung','Sixten såg signalen. Och släckte lampan.',{s:-.5,d:4.4}),
  {svart:1,d:.7,rensa:1,sepia:0,k:[RX,1.6,RZ+2],m:[RX,1.4,RZ]},{t:'Ingen av dem menade illa.',svart:1,d:3.4,k:[RX,1.6,RZ+2],m:[RX,1.4,RZ]},{t:'Klockan tre varje natt brinner det i spisen. Han är kvar.',svart:1,d:4.6,k:[RX,1.6,RZ+2],m:[RX,1.4,RZ]}]})},
larm(){const y=P_Y();spela({rum:y,natt:1,ljus:1.6,musik:'spanning',slut(){V.visarum=0;A.notify('Skynda till sågen i skogen',6)},klipp:[
  {svart:1,d:1.6,ljud:'knack',gor:()=>{V.visarum=1}},m('sven','Det är Sven. Börje är borta.',{namn:'Sven i telefonen',k:[RX+2.6,1.9,RZ+1.6],k2:[RX+1.8,1.8,RZ+1.2],m:[RX-1.6,1.0,RZ-1.2],d:4}),
  m('sven','Siv sa till honom att Elof lever. Hon hann inte säga resten.',{namn:'Sven i telefonen',k:[RX-1.2,1.5,RZ-.2],k2:[RX-1.7,1.5,RZ-1.0],m:[RX-2.4,.9,RZ-3.0],d:5}),
  {t:'På väggen satt ett gevär.',k:[RX-2.2,1.7,RZ-.4],k2:[RX-3.2,1.75,RZ-.7],m:[RX-4.6,1.8,RZ-.9],fov:40,d:4.2,ljud:'hjarta'},m('sven','Han gick mot sågen.',{namn:'Sven i telefonen',k:[RX-3.2,1.75,RZ-.7],m:[RX-4.6,1.8,RZ-.9],fov:36,d:3})]})},
duell(){const f=fig('borje'),[X,Z]=SAG;if(S.f.duell)return SC.bevisa();spela({vem:{borje:f},med:'borje',natt:1,ljus:1.5,mark:[f.x+.5,f.z-5.6,PI/2],musik:'spanning',slut(){S.f.duell=1;spara();SC.bevisa()},klipp:[
  {k:[X-7,2.4,Z-10],k2:[X-5,2.0,Z-8.2],m:[f.x,1.2,f.z],d:4.2,ljud:'vind',gor:()=>hall(f,'gevar')},m('borje','Stå still!',{pose:{borje:'sikta'},min:{borje:'arg'},bild:'nar',d:2.2,ljud:'klick',skak:.05}),
  m('du','Det är jag, Börje.'),m('borje','Var är han?',{bild:'oss'}),m('borje','Han brände fars såg. Far blev aldrig sig själv igen.',{bild:'nar',d:4.4}),m('borje','I natt tar det slut.',{bild:'halv',d:3}),m('du','Du har bara hört halva.',{bild:'nar'}),m('borje','Säg resten då!',{bild:'nar',d:2.6,skak:.03})]})},
bevisa(){slinga('spanning');Q.bevis(()=>SC.duell2(),()=>SC.duellskott(),()=>tystna(1))},
duellskott(){const f=fig('borje');spela({vem:{borje:f},med:'borje',natt:1,ljus:1.5,slut:()=>A.notify('Han lyssnar inte. Försök igen',4),klipp:[{pose:{borje:'upp'},k:[f.x+2.2,1.2,f.z-2.8],m:[f.x,1.7,f.z],d:.8},{vit:1,ljud:'skott',skak:.4,k:[f.x+2.2,1.2,f.z-2.8],m:[f.x,1.9,f.z],d:1.4},m('borje','Nästa går inte i luften.',{pose:{borje:'sikta'},min:{borje:'arg'},bild:'nar'})]})},
duell2(){const f=fig('borje'),[X,Z]=SAG,bx=f.x,bz=f.z,ex=bx-.4,ez=bz-4.0,e=()=>film().vem.e,hel=pa=>{V.saghel.visible=pa;V.sagruin.visible=!pa};
 spela({vem:{borje:f},med:'borje',natt:1,ljus:1.5,mark:[bx+2.6,bz-4.2,2.2],musik:'spanning',slut(){hel(false);V.marklykta.visible=V.glod.visible=false;S.f.duell=0;steg('elof');A.notify('Elof går före till stugan',5)},klipp:[
  m('borje','Far sköt honom …',{pose:{borje:'ledsen'},min:{borje:'ledsen'},bild:'nar',d:3}),
  {t:'Någon kommer på stigen.',in:{e:['elof',ex-1.6,ez-9,PI/2,'std','lykta']},ga:{e:[ex,ez,4.4]},k:[bx+1.0,1.8,bz+1.8],k2:[bx+.8,1.7,bz+1.4],m:()=>[e().x,1.3,e().z],fov:42,d:4.4,ljud:'steg'},
  m('elof','Du har blivit stor, Börje.',{pa:'e',k:[ex+1.0,1.6,ez+1.9],m:[ex,1.48,ez],fov:36,d:3.6}),
  {pose:{borje:'sikta'},min:{borje:'radd'},k:[bx-.9,1.55,bz-2.1],k2:[bx-.7,1.55,bz-1.7],m:[bx,1.5,bz],fov:36,d:2.8,ljud:'hjarta',musik:'',skak:.03},
  {vit:1,ljud:'skott',skak:.6,k:[bx-.7,1.55,bz-1.7],m:[bx,1.5,bz],fov:36,d:.6},
  {svart:1,tona:.05,d:3.2,vader:'',gor(){hall(e(),null);const g=V.marklykta;g.position.set(ex+.75,A.mark(ex,ez)+.10,ez+1.0);g.visible=true;V.glod.position.copy(g.position);V.glod.scale.setScalar(.5);V.glod.visible=true}},
  {t:'Lyktan. Samma lykta.',tona:1.2,k:[ex+2.3,.60,ez+2.4],k2:[ex+1.8,.42,ez+2.0],m:[ex+.65,.16,ez+.85],fov:36,d:4.4},
  m('elof','Din far missade också.',{pa:'e',k:[ex+.9,1.35,ez+1.7],m:[ex,1.5,ez],fov:34,d:3.8,musik:'sorg'}),
  {pose:{borje:'kna'},min:{borje:'ledsen'},gor:()=>hall(f,null),k:[bx-1.6,1.0,bz-2.6],k2:[bx-1.4,.9,bz-2.2],m:[bx,.9,bz],d:3.2,ljud:'dorr'},m('borje','Jag höll på att … Jag höll på att bli han.',{pose:{borje:'kna'},k:[bx-.8,1.0,bz-1.7],m:[bx,1.0,bz],fov:36,d:4.6}),
  {t:'Elof plockade upp något ur askan.',ga:{e:[bx-.25,bz-1.15,3]},k:[bx+2.9,1.4,bz-2.6],m:()=>[e().x,1.0,e().z],d:3.8,ljud:'steg'},
  m('elof','Du glömde det här.',{pa:'e',gor:()=>hall(e(),'lok'),pose:{e:'hall'},titta:{e:'borje'},k:[bx+2.3,1.45,bz-1.7],k2:[bx+2.0,1.4,bz-1.6],m:[bx-.15,1.15,bz-.6],fov:40,d:3.6}),
  {skylt:'14 november 1979',svart:1,d:1.2,ljud:'eld'},
  {sepia:'sepia(.4) contrast(1.12)',vader:'gnistor',gor(){hel(true);V.eldar.forEach(q=>q.visible=true);f.dold=1;V.marklykta.visible=V.glod.visible=false;e().g.visible=false},in:{u:['elofung',X+.6,Z+2.4,PI/2,'bara'],w:['borjebarn',X+.6,Z+2.8,PI/2,'ligg']},ga:{u:[X+.6,Z+9.5,5]},k:[X+1.7,1.3,Z+12.4],m:()=>{const q=film().vem.u;return [q.x,1.3,q.z]},fov:38,d:5,ljud:'eld',tick(t,dt,F){const u=F.vem.u,w=F.vem.w;w.g.position.set(u.x+.52,u.y+1.0,u.z+.40);w.g.rotation.set(-PI/2,PI/2,0,'YXZ');w.x=u.x;w.z=u.z}},
  m('elofung','Titta på mig. Bara på mig.',{pa:'u',k:()=>{const q=film().vem.u;return [q.x+.5,1.45,q.z+1.9]},m:()=>{const q=film().vem.u;return [q.x,1.45,q.z]},fov:34,d:3.4,tick(t,dt,F){const u=F.vem.u,w=F.vem.w;w.g.position.set(u.x+.52,u.y+1.0,u.z+.40);w.g.rotation.set(-PI/2,PI/2,0,'YXZ')}}),
  {svart:1,d:.8,sepia:0,vader:'',alltid:1,gor(F){hel(false);f.dold=0;for(const k of ['u','w'])if(F?.vem[k])F.vem[k].g.visible=false;if(F?.vem.e)F.vem.e.g.visible=true}},
  m('borje','Det var du.',{k:[bx+1.3,1.05,bz-1.3],m:[bx,1.0,bz],fov:34,d:3}),m('borje','Hela tiden. Det var du.',{pose:{borje:'ansikte'},k:[bx+1.4,1.45,bz-1.4],m:[bx,1.42,bz],fov:34,d:3.4,musik:'visan'}),
  {pose:{borje:'kram',e:'kram'},ga:{e:[bx-.08,bz-.52,1]},k:[bx+2.6,1.6,bz-1.4],k2:[bx+2.2,1.7,bz-2.0],m:[bx-.05,1.25,bz-.3],fov:38,d:5.4},
  m('elof','Du var tung för att vara nio.',{pa:'e',pose:{e:'std',borje:'std'},ga:{e:[bx-.3,bz-1.3,1]},min:{e:'glad'},k:[bx+1.0,1.55,bz+.4],m:[bx-.3,1.48,bz-1.3],fov:38,d:3.6}),
  m('borje','Då finns de inte. Rymdvarelserna.',{min:{borje:'ledsen'},k:[bx-1.0,1.55,bz-1.9],m:[bx,1.48,bz],fov:38,d:3.6}),m('elof','Åk till Åland en fredag. Sen kan vi prata.',{pa:'e',k:[bx+1.0,1.55,bz+.4],m:[bx-.3,1.48,bz-1.3],fov:38,d:3.8,musik:'varm'})]})},
elof(){const f=fig('elof'),[x,z]=[f.x,f.z],an=STUGA[2],y=f.y;spela({vem:{elof:f},med:'elof',mark:[x+cos(an)*2.3,z+sin(an)*2.3,an+PI],natt:1,sida:-1,musik:'sorg',slut:()=>{steg('signal');kapitel(6,'Tolv över tre')},klipp:[
  {k:()=>[x+cos(an)*6,y+1.6-A.mark(x+cos(an)*6,z+sin(an)*6+2)+.4,z+sin(an)*6+2],m:()=>[x,y+1.1,z,1],d:3.6,pose:{elof:'lyft'},gor:()=>hall(f,'lykta')},
  m('elof','En fyrvaktare har alltid ett extra glas.',{bild:'nar',pose:{elof:'hall'},d:3.6}),m('elof','Du har läst min post.',{bild:'nar'}),m('du','Fyrtioen brev. De kom aldrig fram.'),m('elof','Inte ett enda?',{bild:'nar',pose:{elof:'std'},d:3.2}),m('elof','Och jag som trodde att han var arg.',{pose:{elof:'ledsen'},bild:'nar',d:4}),
  m('du','Han trodde att du var död.'),m('elof','Sex år har jag sagt godnatt till en tom bro.',{pose:{elof:'ledsen'},d:4.4}),
  {val:[['Han letar efter dig. Under vattnet.',[m('elof','Under …',{d:2.2,bild:'nar'}),m('elof','Den snigeln!',{pose:{elof:'upp'},bild:'nar',d:3})]],['Ni har letat på varsin sida av ytan.',[m('elof','Han där nere. Jag här uppe.',{bild:'nar',d:3.4}),m('elof','Typiskt oss.',{pose:{elof:'prata'},d:2.8})]]]},
  m('du','Kom med till bron.'),m('elof','Jag blinkade till honom en gång. Han släckte.',{pose:{elof:'ledsen'},bild:'nar',d:4.6}),m('elof','Tänd lampan i tornet. Låt den säga det han aldrig sa.',{pose:{elof:'peka'},d:4.8}),m('elof','Då kommer jag.',{bild:'nar',pose:{elof:'std'},d:3.4})]})},
signal(){const G_=V.signalljus,pa=v=>{G_.visible=v;if(v)tona_(620,.5,.08)},sv=V.svarsljus,kal=(s,t)=>{s.visible=K_(t-.5)&&t>.5&&t<3.4},slack=()=>{for(const q of [G_,sv,V.hemljus,V.subljus])q.visible=false;V.djup.visible=false},Dj=(f,h,r)=>[DJUP.x+f,V.djupy+h,DJUP.z+r,1],D=(t,o)=>m('sixten',t,{namn:'Sixten i radion',k:Dj(4.5,1.6,5.5),k2:Dj(3.6,1.3,4.6),m:Dj(1.2,1.2,0),fov:40,...o});
 const forst=S.f.kljus?[]:[{las:1,d:1e9,k:[14,17,-262,1],m:[-7,14.6,-274,1],fov:42,gor:()=>Q.signal(()=>{S.f.kljus=1;spara();fortsatt()},pa,()=>{slack();avbryt()})},
  {t:'– · –',k:[14,17,-262,1],k2:[9,16.4,-265,1],m:[-7,14.6,-274,1],d:4.2,tick(t){const p=K_(t);if(p!==G_.visible)pa(p)}},
  {t:'Långt borta i skogen tänds ett ljus.',k:[6,20,-280,1],m:[-120,16,-215,1],fov:34,d:5,tick:t=>kal(sv,t),musik:'visan'},
  {t:'I ett kök vid vattnet.',k:[52,4.6,-244,1],k2:[54,4.4,-243,1],m:[67.6,4.0,-239.9,1],fov:36,d:4.4,tick:t=>kal(V.hemljus,t)}];
 spela({natt:1,fritt:1,musik:'mystik',slut(){slack();steg('vinsch')},klipp:[...forst,
  {t:'Och under ytan.',k:[26,2.4,-240,1],k2:[27,2.2,-241,1],m:[33.2,0,-247,1],fov:42,d:4.4,tick:t=>V.subljus.visible=Q.SOS_(t),ljud:'hjarta',musik:'spanning'},
  {las:1,d:1e9,k:[27,2.2,-241,1],m:[33.2,0,-247,1],fov:42,gor:()=>Q.sos(()=>fortsatt(),v=>{V.subljus.visible=v;if(v)tona_(330,.12,.07)},()=>{slack();avbryt();A.notify('Tänd signallampan igen för att lyssna',4)})},
  {k:Dj(-11,6,11),k2:Dj(-8,4,9),m:Dj(0,0,0),d:5.5,vader:'bubblor',musik:'djup',gor(){V.subljus.visible=false;djupbat();V.djup.visible=true}},
  D('Elof … jag såg lampan.',{d:3.8}),D('Jag kommer inte upp. Jag sitter fast.',{k:Dj(-3.5,2.4,4.2),m:Dj(-2.4,.9,.3),d:4}),
  {t:'Stockkedjorna från sågen. De har legat där sedan elden.',k:Dj(5.5,2.2,2.6),k2:Dj(4.8,3.2,2.8),m:Dj(2.8,1.0,0),d:5},
  D('Det läcker lite.',{k:Dj(3.2,1.5,3.4),d:2.8}),D('Ganska mycket.',{k:Dj(2.8,1.4,3.0),d:2.8}),
  {t:'Sågens gamla vinsch står kvar på Piren.',vader:'',musik:'spanning',k:[VINSCH[0]-3.6,KY+1.9,VINSCH[1]+3.4,1],k2:[VINSCH[0]-2.6,KY+1.6,VINSCH[1]+2.6,1],m:[VINSCH[0]+.3,KY+.9,VINSCH[1],1],d:4.6,gor(){V.djup.visible=false}}]})},
vinsch(){gubben();const [X,Z,a]=VINSCH,y=KY,ca=cos(a),sa=sin(a),w=(f,r_)=>[X+ca*f-sa*r_,Z+sa*f+ca*r_],k=(f,r_,h)=>{const [x,z]=w(f,r_);return [x,y+h,z,1]},DR=[[-1.7,.12],[-2.5,-.12],[-3.3,.12],[-4.1,-.12],[-4.9,.12]],Dj=(f,h,r_)=>[DJUP.x+f,V.djupy+h,DJUP.z+r_,1];let vand=0;
 const kom=(l)=>{const F=film();if(!F)return;l.forEach(([n,typ,i],j)=>{const [x,z]=w(-11-j*1.2,1.5),[u,v]=w(...DR[i]);M_in(n,[typ,x,z,a,'std',null,y]);const f=F.vem[n];f.gm={l:[[u,v,2.2+j*.3]],i:0,x,z,t:performance.now()/1000};f.sedan='dra';f.sv=a})},M_in=(n,q)=>film().in({[n]:q});
 spela({vem:{maj:fig('maj')},med:'maj',natt:1,ljus:1.25,fritt:1,vader:'sno',musik:'spanning',mark:[...w(.1,1.25),a-PI/2],duY:y,slut(){V.djup.visible=false;V.trumma.rotation.z=0;steg('final');SC.final()},klipp:[
  {k:k(-3.8,2.6,2.4),k2:k(-3.0,2.0,2.0),m:k(.2,0,.9),d:4,ljud:'vind',st:{maj:[...w(-2.6,1.7),y]},gor(F){hall(F.vem.maj,null);F.vem.maj.v=a;F.vem.maj.min='radd'}},
  {t:'Den rör sig inte en millimeter.',k:k(1.9,2.2,1.7),m:k(.1,.8,1.3),fov:40,d:3.4,ljud:'dorr'},m('maj','Då drar vi tillsammans.',{pa:'maj',k:k(-1.2,2.4,1.6),m:k(-2.6,1.7,1.45),fov:36,d:3.2,min:{maj:'arg'}}),
  {las:1,d:1e9,k:t=>k(-3.4+1.2*sin(t*.12),3.6,2.5+.3*sin(t*.2)),m:k(-1.2,-.1,.75),fov:52,gor(F){const [u,v]=w(...DR[0]);F.vem.maj.x=u;F.vem.maj.z=v;F.vem.maj.pos='dra';F.vem.maj.v=a;
    Q.vinsch(r_=>{if(r_===1){kom([['sven','sven',1],['harald','harald',2]]);SC.ropa_('Sven','Flytta på er. Jag har ätit.')}else{kom([['borje','borje',3],['elof','elof',4]]);SC.ropa_('Börje','Det är sågens kedja. Då är det min också.')}},(v_,dt)=>{V.trumma.rotation.z-=v_*dt*1.4;for(const f of Object.values(film()?.vem||{}))f.drag=v_},()=>fortsatt(),()=>{V.trumma.rotation.z=0;avbryt()})}},
  {k:Dj(6.5,3.0,6),k2:Dj(6,4.4,6),m:Dj(1,.6,0),d:4.6,vader:'bubblor',musik:'jakt',skak:.12,ljud:'skott',gor(){djupbat();V.djup.visible=true;be('kom')},tick(t){const b=V.djupsub,q=max(0,t-.8);b.position.y=3.1+q*q*.75;b.rotation.z=-.08+.10*q;for(const c of V.djupked)c.position.y=-min(4,q*q*1.6)}},
  {t:'Den släppte!',vader:'sno',musik:'',k:k(-3.6,4.2,2.0),k2:k(-3.2,3.6,1.8),m:k(-2.8,0,1.2),fov:48,d:3,ljud:'folk',gor(F){V.djup.visible=false;V.djupsub.position.y=3.1;V.djupsub.rotation.z=-.08;for(const c of V.djupked)c.position.y=0;for(const f of Object.values(F.vem)){f.pos='upp';f.min='glad'}}}]})},
ropa_(vem,t){A.notify(vem+': "'+t+'"',4)},
final(){gubben()   // alla på Piren
 const F_=['maj','harald','siv','sven','borje'].reduce((o,k)=>(o[k]=fig(k),o),{}),e=fig('elof'),g=V.gub,y=KY,far=[53.3,-242.6],hit=[40.6,-242.6];F_.elof=e;F_.sixten=g;e.x=far[0];e.z=far[1];e.y=y;e.yfast=1;
 const c=(x,h,z)=>[x,y+h,z,1],N=(t,o={})=>m('sixten',t,{k:sub(-1.3,1.0,3.0),k2:sub(-1.0,.9,2.95),m:sub(1.55,0,2.6),fov:38,...o}),nar=(v,t,o={})=>{const f=F_[v];return m(v,t,{k:()=>c(f.x-1.25,1.5,f.z-.95),m:()=>c(f.x,1.48,f.z),fov:36,...o})};
 spela({vem:F_,natt:1,musik:'mystik',mark:[36.6,-240.0,-1.0],duY:KY,las_:1,slut(){V.sixland=0;S.f.sams=1;spara();A.notify('Kliv ombord, allihop',5)},klipp:[
  {k:c(48,3.2,-236.5),k2:c(46.5,2.9,-237.2),m:c(38,1.0,-242),d:4.6,ljud:'hjarta',gor:()=>{V.sixland=0}},
  nar('borje','Nu kommer han. Nu kommer han!',{pose:{borje:'upp'},d:3}),nar('sven','Undrar om de har med sig mat.',{pose:{sven:'ata'},d:3.2}),
  {vanta:()=>L.y>-.5&&!!V.gub?.g.visible,k:[26,1.6,-252,1],k2:[25,2.2,-253,1],m:[34,1.6,-246,1],d:6.2,ljud:['vind','plask'],skak:.05},
  N('Vad är det nu då? Har hon skrivit en egen lista?',{d:4.2}),{k:sub(-3.4,-1.6,3.2),m:c(41,1.2,-240.6),fov:46,d:2.6,musik:''},N('…',{d:2.2,pose:{sixten:'ledsen'}}),
  nar('maj','Fyrtio meter, Sixten.',{musik:'sorg',d:3.6}),N('Jag ville inte komma hem utan honom.',{pose:{sixten:'ledsen'},d:4.4}),nar('maj','Det behöver du inte.',{pose:{maj:'peka'},d:3.6}),
  {skylt:'',titta:{elof:'sixten'},k:c(49.4,1.6,-240.2),k2:c(50.2,1.55,-240.7),m:c(53.3,1.35,-242.6),fov:42,d:4,gor(){hall(e,'lykta')},pose:{elof:'lyft'},musik:'',ljud:'vind',tick(t){const p=K_(t);for(const l of e.hand?.ljus||[])l.visible=p}},
  {t:'Jag vill tala med dig.',k:c(51.3,1.5,-241.5),k2:c(51.6,1.5,-241.7),m:c(53.3,1.45,-242.6),fov:40,d:3.6,tick(t){const p=K_(t);for(const l of e.hand?.ljus||[])l.visible=p}},
  N('Elof?',{pose:{sixten:'std'},d:3,fov:32}),
  {t:'Fyrtiosju år för sent. Sixten svarar.',k:sub(-2.6,1.6,2.6),k2:sub(-2.0,1.3,2.7),m:sub(1.5,0,2.6),fov:38,d:5,pose:{sixten:'lyft'},gor(){hall(g,'lykta')},musik:'visan',tick(t){const p=K_(t);for(const l of g.hand?.ljus||[])l.visible=p}},
  {ga:{elof:[[47,-240.9,1.7],[44.2,-241.9,1.1],[...hit,1.6]]},pose:{elof:'std'},k:c(37.6,1.5,-239.2),k2:c(37.2,1.5,-239.8),m:()=>c(e.x,1.3,e.z),d:4.6,gor(){for(const l of e.hand?.ljus||[])l.visible=true}},
  {svart:1,d:.6,gor(){V.sixland=[hit[0]-.95,hit[1]-.35,.35,y];hall(g,null);hall(e,null);e.v=PI+.35}},
  {k:c(38.1,1.6,-241.5),k2:c(38.5,1.55,-241.7),m:c(40.1,1.35,-242.7),fov:40,d:3.6,pose:{elof:'std',sixten:'std'}},
  m('elof','Du svarade.',{k:c(38.9,1.6,-242.1),m:c(40.6,1.5,-242.6),fov:34,d:3.2}),m('sixten','Det tog en stund.',{k:c(40.1,1.6,-241.35),m:c(39.75,1.48,-242.9),fov:34,d:3.4}),
  {k:c(39.8,1.5,-239.9),k2:c(39.0,1.7,-239.5),m:c(40.1,1.3,-242.8),fov:38,d:5.6,musik:'finalen',pose:{elof:'kram',sixten:'kram'},tick(t){const l=V.sixland;if(l){const k=mjuk(t/1.4);l[0]=hit[0]-.95+.50*k;l[1]=hit[1]-.35+.18*k}}},
  nar('harald','Det var min cigarett, Elof.',{pose:{harald:'ledsen'},musik:'sorg',d:4}),m('elof','Jag vet. Du var tjugo.',{pose:{elof:'std',sixten:'std'},k:c(39.6,1.55,-241.2),m:c(40.6,1.5,-242.6),fov:36,d:3.6}),nar('sven','Och jag pekade.',{pose:{sven:'ledsen'},d:3}),m('elof','Cykeln är din. Den har alltid varit det.',{k:c(39.6,1.55,-241.2),m:c(40.6,1.5,-242.6),fov:36,d:3.8}),
  nar('borje','Jag sköt sönder din lykta.',{pose:{borje:'ledsen'},d:3.4}),m('elof','Jag börjar bli van.',{k:c(39.6,1.55,-241.2),m:c(40.6,1.5,-242.6),fov:36,d:3,min:{elof:'glad'}}),nar('borje','Jag har med mig potatis.',{d:3}),nar('sven','Det finns pizza.',{pose:{sven:'hall'},d:2.8,musik:'varm'}),
  m('sixten','Vad är klockan?',{k:c(39.5,1.6,-241.2),m:c(40.1,1.48,-242.8),fov:32,d:2.8}),m('elof','Fem över tre.',{k:c(39.0,1.6,-241.8),m:c(40.6,1.5,-242.6),fov:36,d:2.8}),m('sixten','Då hinner vi.',{k:c(43,2.0,-238.8),k2:c(44,2.4,-238),m:c(39.6,1.0,-243),d:4})]})},
slut(){gubben();const b=V.vegavatten;spela({vem:{sixten:V.gub},natt:1,musik:'finalen',fritt:1,slut(){b.visible=false;V.signalljus.visible=false;klart('sixten2');steg('klar');setTimeout(()=>Q.las('Alla tre',[{f:5,t:'Sixten tog kortet. Det är därför det är lite snett.\n\nSLUT'}],'Behåll fotot'),1200)},klipp:[
  {skylt:'03.12',k:sub(-5.2,2.2,2.6),k2:sub(-4.2,-1.6,2.8),m:sub(.6,0,2.2),d:5,tick:t=>V.signalljus.visible=t%2<1},
  m('elof','Det är lägre i tak än jag minns.',{k:sub(-2.0,1.6,2.6),m:sub(-.05,.28,2.35),fov:40}),m('sixten','Du har blivit längre.',{k:sub(-1.0,.95,2.95),m:sub(1.55,0,2.62),fov:38}),m('maj','Ni har blivit gamla, båda två.',{k:sub(-1.9,-1.4,2.6),m:sub(-.05,-.24,2.3),fov:40}),
  {k:[-46,3.4,-262,1],k2:[-58,6,-270,1],m:[-20,2.4,-256,1],m2:[-30,2.6,-252,1],d:7},
  {t:'Sex personer. Sex tystnader. En lampa som till slut svarade.',k:[-58,7,-272,1],k2:[-70,13,-284,1],m:[-24,5,-258,1],d:7},{skylt:'TOLV ÖVER TRE',svart:1,tona:1.2,d:4.6},
  ...[[[52,4.4,-262,1],[46,3.4,-259,1],0],[[20,2.2,-250,1],[17,2.6,-249,1],7.5],[[-46,3.4,-236,1],[-52,5,-233,1],15]].map(([k,k2,t0],i)=>({natt:0,musik:i?undefined:'eftertext',tona:1,k,k2,m:()=>[b.position.x,1.2,b.position.z,1],fov:44,d:7.5,rull:i?undefined:RULL,
   in:i?undefined:{s:['sixten',0,-900,0,'std',null,0],e:['elof',0,-900,0,'vink',null,0],mb:['maj',0,-900,0,'sitt',null,0]},gor(){V.doljsub=1;b.visible=true;tand(b.lykta,true);const f=V.gub;if(f)f.dold=1},tick(t,dt,F){segla(b,[[44,-259],[26,-264],[6,-262],[-18,-256],[-44,-247]],t+t0,26);const v=-b.rotation.y,c=cos(v),q=sin(v);[['s',-1.7,.1],['e',-.7,.42],['mb',-1.2,-.45]].forEach(([n,f,r_])=>{const g=F.vem[n];if(g){g.x=b.position.x+c*f-q*r_;g.z=b.position.z+q*f+c*r_;g.y=b.position.y+.55;g.v=v+(n==='e'?.8:0)}})}})),
  {svart:1,tona:1.4,d:2.2,rensa:1,alltid:1,gor(){V.doljsub=0;b.visible=false;if(V.gub)V.gub.dold=0}}]})},
// ---------------------------------------------------------------- sådant man kan hitta
sma(k){const T_={torn:['Jakttornet','I räcket är två namn ristade med kniv:\n\nSIXTEN + ELOF 1970\nINGA VUXNA'],bil:['Den rostiga bilen','I handskfacket ligger ett körkort.\n\nHarald Ek, 1979. Han lämnade bilen här och har aldrig kört sedan dess.'],hund:['En liten grav','SKUTT\nBästa hunden\n\nEn boll ligger kvar. Någon byter blommor här.'],mila:['Kolmilan','Kall sedan länge.\n\nNågon har bott här en vinter, innan stugan blev klar.'],cykel:['Cykeln','Röd och nyputsad, luft i däcken.\n\nPå sadeln sitter en lapp: "Till Sven".'],brunn:['Brunnen','En slant blänker där nere.\n\nPå kanten står det: "Önska inte. Fråga."'],lada:['Brevlådan','S & M-B BROMAN\n\nI fönstret lyser en lampa, fast det är mitt på dagen.']}[k];Q.las(T_[0],T_[1])}
}
const P_Y=()=>V.rum.position.y
const RULL=['DEN SOM GICK UNDER BRON','','Sixten Broman','har diskat varje dag sedan dess','Maj-Britt Broman','kokar kaffe för tre','Elof Broman','har fått ett ord till svar. Det var ett fult ord','Harald Ek','har tagit körkort igen','Sven Lind','cyklar','Börje Wahlgren','odlar potatis, inte teorier','Siv','bär ut allt','','Idé: Filip','','Den som teg','behövde inte göra det']
