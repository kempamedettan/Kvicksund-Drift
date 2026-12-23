// Oskar 0.193: Vivica Ljung säljer lägenheter på Stensjöpärlan. Fem lägenheter, var och en med sitt nummer och sin dörr på gården.
// Man köper av Vivica (PRIS), får ett ledigt nummer och kommer in genom dörren med den siffran. Därinne kan man inreda (tavlan i hallen)
// och ställa saker man har köpt eller fått på hyllan (även pokaler från achievements). De andra kan hälsa på när ägaren är hemma.
//
// Skalet (väggar, kök, badrum) byggs av handelser.js efter Oskars planritning. Det byggs EN gång och flyttas till den lägenhet man är i,
// och möblerna ritas som några få hopslagna nät, så att det inte laggar. Lägenheterna ligger utanför kartan (PLATS).
// Sparas i kvd.lag. Nätet: 'lag' = [nummer, köpt, hemma], 'lagm' = möblerna, 'lagh' = hyllan, 'lagq' = skicka dina möbler.
// Ny möbel: en rad SIST i TYP (platsen i listan skickas över nätet). Ny sak på hyllan: allt i SAKER går, SAK3D ger den en egen form.
import * as T from './three.js'
const {cos,sin,atan2,hypot,PI,min,max,abs,exp,floor,round}=Math
const PRIS=500,ANTAL=5,MEST=60,RUTOR=20
// dörrarna på gården: [x, z, riktningen rakt ut, var den ligger]
const DORRAR=[[-19.49,-430.13,.984,-.175,'till höger när du kommer in på gården, i första huset'],[18.64,-414.92,-.941,.338,'till vänster när du kommer in på gården, i det långa huset'],[23.82,-397.43,-.967,.254,'till vänster på gården, längst in i det långa huset'],
 [-7.53,-386.92,.923,-.384,'till höger på gården, nästan längst in'],[-13.94,-405.34,.957,-.291,'till höger på gården, mitt emot sandlådan']]
const PLATS=n=>[280+40*n,6400]
// Vivicas runda på gården: [x, z, hur länge hon stannar]
const RUNDA=[[-14,-428,6],[-9.5,-408,0],[-3,-392,5],[10,-385,0],[17,-398,6],[12.5,-412,0],[8,-425,5],[-1,-434,0],[-9.5,-433.5,0],[-14,-436,0]],FART=1.15

let A=null,P=null,B=null   // B: byggdelarna från handelser.js
const nu=()=>performance.now(),X=()=>globalThis.KVM?.x,klocka=()=>(globalThis.KVM?.now?.()??Date.now())/1000,andra=()=>globalThis.KVM?.spelare||[]
const fritext=q=>String(q).replace(/[<>&"]/g,''),vrid=v=>atan2(sin(v),cos(v))

// ---------------------------------------------------------------- möblerna. del: [u, v, bredd, djup, höjd från, höjd till, färg, form]. Framsidan är mot +v. 'A' = färgen man väljer, form 'c' = rund, 'g' = lyser
const EK=0xb98d5c,VIT=0xf3f2ee,MORK=0x2a2d33,GRON=0x4f7a3d,STAL=0x9aa0a5
const TYGER=[0x55626e,0x7b3b34,0x3f5d7d,0x4f6b4a,0xd9a441,0x8a6fa0,0xe8e2d4,0x26282d],TRA=[0xb98d5c,0x5a3a26,0xf3f2ee,0x2a2d33,0x8a9a8c],MATT=[0xb8584a,0x3f5d7d,0x8c9299,0x4f6b4a,0xd9a441,0xe8dcc6,0x6a4a78]
const ben=(w,d,h,c=EK,t=.05)=>[-1,1].flatMap(i=>[-1,1].map(j=>[i*(w/2-.07),j*(d/2-.07),t,t,0,h,c]))
const soffa=w=>[[0,0,w,.88,.1,.42,'A'],[0,-.34,w,.2,.42,.84,'A'],...[-1,1].map(k=>[k*(w/2-.09),0,.18,.88,.1,.6,'A']),...(w>1.2?[-1,1].map(k=>[k*(w-.36)/4,.08,(w-.4)/2,.66,.42,.51,'A']):[[0,.08,w-.4,.66,.42,.51,'A']])]
const tavla=(w,h,rita)=>({w,d:.04,h,rita})
const TYP=[
 {id:'sakhylla',n:'Hylla för saker',i:'🏆',g:'Fast',w:1.6,d:.36,h:1.66,del:[[0,-.165,1.6,.03,0,1.66,VIT],...[-1,1].map(k=>[k*.785,0,.03,.36,0,1.66,'A']),...[.06,.42,.8,1.22,1.64].map(h=>[0,0,1.6,.36,h-.03,h,'A'])],f:TRA},
 {id:'soffa',n:'Soffa',i:'🛋️',g:'Möbler',w:2.1,d:.88,h:.84,del:soffa(2.1),f:TYGER},
 {id:'fatolj',n:'Fåtölj',i:'💺',g:'Möbler',w:.95,d:.88,h:.84,del:soffa(.95),f:TYGER},
 {id:'soffbord',n:'Soffbord',i:'🟫',g:'Möbler',w:1.1,d:.6,h:.43,yta:.43,del:[[0,0,1.1,.6,.38,.43,'A'],...ben(1.1,.6,.38,'A')],f:TRA},
 {id:'matbord',n:'Matbord',i:'🍽️',g:'Möbler',w:1.4,d:.8,h:.75,yta:.75,del:[[0,0,1.4,.8,.7,.75,'A'],...ben(1.4,.8,.7,'A')],f:TRA},
 {id:'stol',n:'Stol',i:'🪑',g:'Möbler',w:.44,d:.46,h:.92,del:[[0,.01,.44,.44,.43,.47,'A'],[0,-.2,.44,.04,.47,.92,'A'],...ben(.44,.44,.43,'A',.04)],f:TRA},
 {id:'sang',n:'Dubbelsäng',i:'🛏️',g:'Möbler',w:1.7,d:2.1,h:1.05,del:[[0,.02,1.7,2.06,.12,.36,EK],[0,.03,1.64,2,.36,.55,VIT],[0,.36,1.68,1.36,.55,.6,'A'],[0,-1.02,1.7,.06,.2,1.05,EK],...[-.42,.42].map(u=>[u,-.72,.66,.42,.55,.68,VIT])],f:TYGER},
 {id:'enkel',n:'Enkelsäng',i:'🛌',g:'Möbler',w:.95,d:2.05,h:.95,del:[[0,.02,.95,2,.12,.36,VIT],[0,.03,.9,1.95,.36,.53,VIT],[0,.36,.94,1.3,.53,.58,'A'],[0,-1,.95,.05,.2,.95,VIT],[0,-.7,.62,.4,.53,.65,VIT]],f:TYGER},
 {id:'sangbord',n:'Sängbord',i:'🗄️',g:'Möbler',w:.44,d:.4,h:.5,yta:.5,del:[[0,0,.44,.4,.08,.5,'A'],[0,.205,.36,.012,.3,.44,VIT],[0,.215,.08,.012,.36,.38,MORK]],f:TRA},
 {id:'bokhylla',n:'Bokhylla',i:'📚',g:'Möbler',w:.9,d:.3,h:1.9,yta:1.9,del:[[0,-.14,.9,.02,0,1.9,'A'],...[-1,1].map(k=>[k*.435,0,.03,.3,0,1.9,'A']),...[.06,.5,.94,1.38,1.9].map(h=>[0,0,.9,.3,h-.03,h,'A']),...Array.from({length:22},(_,i)=>[-.36+(i%6)*.075+(i>11?.12:0),.02,.055,.2,[.06,.5,.94,1.38][i/6|0],[.06,.5,.94,1.38][i/6|0]+.24+(i*7%5)*.025,[0xb0503f,0x3f5d7d,0xd9a441,0x4f6b4a,0xe8e2d4,0x26282d,0x8a6fa0][i%7]])],f:TRA},
 {id:'byra',n:'Byrå',i:'🧺',g:'Möbler',w:1,d:.46,h:.85,yta:.85,del:[[0,0,1,.46,.06,.85,'A'],...[.12,.37,.62].flatMap(h=>[[0,.235,.92,.012,h,h+.2,VIT],[-.22,.245,.1,.014,h+.09,h+.11,MORK],[.22,.245,.1,.014,h+.09,h+.11,MORK]])],f:TRA},
 {id:'tv',n:'Tv på bänk',i:'📺',g:'Möbler',w:1.6,d:.4,h:1.35,del:[[0,0,1.6,.4,.08,.42,'A'],[0,0,.4,.2,.42,.45,MORK],[0,-.02,.06,.04,.42,.55,MORK],[0,-.02,1.35,.05,.53,1.33,0x101114],[0,.008,1.29,.006,.56,1.3,0x24405c]],f:TRA},
 {id:'skrivbord',n:'Skrivbord med dator',i:'🖥️',g:'Möbler',w:1.3,d:.65,h:1.2,yta:.74,del:[[0,0,1.3,.65,.7,.74,'A'],...ben(1.3,.65,.7,STAL),[-.2,-.16,.2,.14,.74,.76,MORK],[-.2,-.18,.04,.03,.76,.86,MORK],[-.2,-.17,.62,.03,.84,1.2,0x101114],[-.2,-.152,.58,.004,.86,1.18,0x3a6ea5],[-.2,.1,.42,.14,.74,.755,MORK],[.12,.1,.06,.1,.74,.765,MORK]],f:TRA},
 {id:'kontor',n:'Kontorsstol',i:'💼',g:'Möbler',w:.56,d:.56,h:1.15,del:[[0,0,.5,.5,.44,.52,'A'],[0,-.22,.48,.07,.58,1.15,'A'],[0,0,.06,.06,.1,.44,STAL,'c'],[0,0,.54,.08,.04,.1,MORK],[0,0,.08,.54,.04,.1,MORK]],f:TYGER},
 {id:'garderob',n:'Garderob',i:'🚪',g:'Möbler',w:1.2,d:.58,h:2.05,del:[[0,0,1.2,.58,0,2.05,'A'],...[-1,1].flatMap(k=>[[k*.295,.295,.57,.014,.06,2,VIT],[k*.05,.31,.02,.02,.95,1.15,MORK]])],f:TRA},
 {id:'barbord',n:'Barbord',i:'🍸',g:'Möbler',w:.66,d:.66,h:1.05,yta:1.05,del:[[0,0,.66,.66,1.01,1.05,'A','c'],[0,0,.07,.07,.03,1.01,STAL,'c'],[0,0,.46,.46,0,.03,STAL,'c']],f:TRA},
 {id:'barstol',n:'Barstol',i:'🥃',g:'Möbler',w:.4,d:.4,h:.75,del:[[0,0,.38,.38,.68,.75,'A','c'],[0,0,.05,.05,.03,.68,STAL,'c'],[0,0,.36,.36,0,.03,STAL,'c'],[0,0,.28,.28,.28,.3,STAL,'c']],f:TYGER},
 {id:'mattaS',n:'Stor matta',i:'🟥',g:'Golv & ljus',sort:'matta',w:2.6,d:1.8,h:.016,del:[[0,0,2.6,1.8,0,.01,'A'],[0,0,2.4,1.6,.01,.013,0xf0e6d2],[0,0,2.2,1.4,.013,.016,'A']],f:MATT},
 {id:'mattaR',n:'Rund matta',i:'🔴',g:'Golv & ljus',sort:'matta',w:1.8,d:1.8,h:.016,del:[[0,0,1.8,1.8,0,.01,'A','c'],[0,0,1.5,1.5,.01,.013,0xf0e6d2,'c'],[0,0,1.2,1.2,.013,.016,'A','c']],f:MATT},
 {id:'mattaG',n:'Gångmatta',i:'🧶',g:'Golv & ljus',sort:'matta',w:.7,d:2.2,h:.014,del:[[0,0,.7,2.2,0,.01,'A'],...[-.9,-.6,-.3,0,.3,.6,.9].map(v=>[0,v,.7,.07,.01,.013,0xf0e6d2])],f:MATT},
 {id:'golvlampa',n:'Golvlampa',i:'💡',g:'Golv & ljus',w:.38,d:.38,h:1.65,del:[[0,0,.28,.28,0,.03,MORK,'c'],[0,0,.03,.03,.03,1.35,MORK,'c'],[0,0,.38,.38,1.33,1.65,0xffe9bd,'g']]},
 {id:'bordslampa',n:'Bordslampa',i:'🛎️',g:'Golv & ljus',sort:'liten',w:.24,d:.24,h:.42,del:[[0,0,.13,.13,0,.2,'A','c'],[0,0,.24,.24,.2,.42,0xffe9bd,'g']],f:TYGER},
 {id:'ljus',n:'Tre ljus',i:'🕯️',g:'Golv & ljus',sort:'liten',w:.3,d:.14,h:.26,del:[[0,0,.3,.14,0,.015,MORK],...[-.09,0,.09].flatMap((u,i)=>[[u,0,.05,.05,.015,.12+i*.04,VIT,'c'],[u,0,.018,.018,.13+i*.04,.17+i*.04,0xffc04a,'g']])]},
 {id:'palm',n:'Palm i kruka',i:'🌴',g:'Växter',w:.5,d:.5,h:1.6,del:[[0,0,.36,.36,0,.34,'A','c'],[0,0,.05,.05,.34,1.2,0x7a5a3a,'c'],[0,0,.95,.1,1.16,1.22,GRON],[0,0,.1,.95,1.2,1.26,GRON],[0,0,.6,.09,1.3,1.36,0x5f9048],[0,0,.09,.6,1.34,1.4,0x5f9048],[0,0,.1,.1,1.2,1.6,0x5f9048]],f:[0xd8d2c8,0xb8584a,0x2a2d33,0x3f5d7d]},
 {id:'buske',n:'Stor växt',i:'🪴',g:'Växter',w:.48,d:.48,h:1.15,del:[[0,0,.38,.38,0,.36,'A','c'],[0,0,.44,.44,.4,.8,GRON,'c'],[0,0,.32,.32,.78,1.15,0x5f9048,'c']],f:[0xd8d2c8,0xb8584a,0x2a2d33,0x3f5d7d]},
 {id:'kaktus',n:'Kaktus',i:'🌵',g:'Växter',sort:'liten',w:.2,d:.16,h:.34,del:[[0,0,.13,.13,0,.1,'A','c'],[0,0,.07,.07,.1,.34,GRON,'c'],[.06,0,.09,.04,.18,.22,GRON],[.09,0,.04,.04,.18,.29,GRON,'c']],f:[0xb8584a,0xd8d2c8,0x3f5d7d]},
 {id:'blommor',n:'Vas med blommor',i:'💐',g:'Växter',sort:'liten',w:.22,d:.22,h:.44,del:[[0,0,.1,.1,0,.2,'A','c'],...[[-.05,.02],[.05,.03],[0,-.05],[.02,.06],[-.03,-.03]].flatMap(([u,v],i)=>[[u*.7,v*.7,.012,.012,.18,.34+i*.015,GRON],[u,v,.07,.07,.33+i*.015,.39+i*.015,[0xe46aa5,0xf2c230,0xd8402f,0xf6f3ea,0x8a6fa0][i],'c']])],f:[0x9fc3d6,0xf3f2ee,0x3f5d7d]},
 {id:'bron',n:'Tavla: Kvicksundsbron',i:'🖼️',g:'Väggen',sort:'vagg',h0:1.25,...tavla(1.2,.75,c=>{let g=c.createLinearGradient(0,0,0,160);g.addColorStop(0,'#f2a65a');g.addColorStop(1,'#f9dfb8');c.fillStyle=g;c.fillRect(0,0,256,160);c.fillStyle='#4a7f96';c.fillRect(0,96,256,64);c.fillStyle='#39513f';c.fillRect(0,86,256,12);c.fillStyle='#fff3c8';c.beginPath();c.arc(190,58,15,0,7);c.fill();c.fillStyle='#3b4048';c.fillRect(0,80,256,6);for(let x=16;x<256;x+=34)c.fillRect(x,84,6,24);c.fillRect(104,30,7,56);c.fillRect(144,30,7,56);c.fillRect(100,28,56,6)})},
 {id:'alg',n:'Tavla: älgen',i:'🫎',g:'Väggen',sort:'vagg',h0:1.25,...tavla(.8,.8,c=>{c.fillStyle='#dfe7d8';c.fillRect(0,0,256,256);c.fillStyle='#47633f';for(let i=0;i<7;i++){c.beginPath();c.moveTo(i*42-8,190);c.lineTo(i*42+14,60+i%3*18);c.lineTo(i*42+36,190);c.fill()}c.fillStyle='#8a9a55';c.fillRect(0,186,256,70);c.fillStyle='#3f2a1c';c.fillRect(78,130,92,46);for(const x of [82,98,146,160])c.fillRect(x,170,9,48);c.fillRect(160,104,22,40);c.fillRect(170,100,40,22);c.lineWidth=7;c.strokeStyle='#b99a6b';for(const k of [-1,1]){c.beginPath();c.moveTo(178,102);c.quadraticCurveTo(178+k*26,96,178+k*34,70);c.moveTo(178+k*22,92);c.lineTo(178+k*18,70);c.stroke()}})},
 {id:'farg',n:'Tavla: färger',i:'🎨',g:'Väggen',sort:'vagg',h0:1.3,...tavla(.6,.8,c=>{c.fillStyle='#f4efe4';c.fillRect(0,0,192,256);[['#d8402f',60,80,46],['#1d4fb8',122,120,54],['#f2b90f',74,176,40],['#17181b',138,60,18],['#137a43',132,206,24]].forEach(([f,x,y,r])=>{c.fillStyle=f;c.globalAlpha=.88;c.beginPath();c.arc(x,y,r,0,7);c.fill()});c.globalAlpha=1})},
 {id:'affisch',n:'Affisch: Papa Jun',i:'🍹',g:'Väggen',sort:'vagg',h0:1.2,...tavla(.6,.9,c=>{c.fillStyle='#0f3d4a';c.fillRect(0,0,170,256);c.fillStyle='#ff7a2a';c.beginPath();c.arc(85,112,54,0,7);c.fill();c.fillStyle='#fff4da';c.beginPath();c.moveTo(50,84);c.lineTo(120,84);c.lineTo(85,140);c.fill();c.fillRect(82,138,6,40);c.fillRect(64,176,42,6);c.textAlign='center';c.font='bold 30px Arial';c.fillText('PAPA',85,38);c.fillText('JUN',85,222);c.font='13px Arial';c.fillText('Piren · Kvicksund',85,244)})},
 {id:'klocka',n:'Väggklocka',i:'🕒',g:'Väggen',sort:'vagg',h0:1.75,...tavla(.36,.36,c=>{c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#17181b';for(let i=0;i<12;i++)c.fillRect(64+48*cos(i*PI/6)-3,64+48*sin(i*PI/6)-3,6,6);c.lineCap='round';c.strokeStyle='#17181b';c.lineWidth=6;c.beginPath();c.moveTo(64,64);c.lineTo(88,56);c.stroke();c.lineWidth=4;c.beginPath();c.moveTo(64,64);c.lineTo(60,24);c.stroke()})},
 {id:'spegel',n:'Spegel',i:'🪞',g:'Väggen',sort:'vagg',h0:.7,w:.6,d:.04,h:1.2,del:[[0,0,.6,.04,0,1.2,'A'],[0,.021,.52,.004,.04,1.16,0xbcd3dc]],f:TRA},
 {id:'vagghylla',n:'Vägghylla',i:'📏',g:'Väggen',sort:'vagg',h0:1.4,w:.9,d:.24,h:.04,yta:.04,del:[[0,0,.9,.24,0,.04,'A']],f:TRA},
 {id:'hogtalare',n:'Högtalare',i:'🔊',g:'Kul',w:.32,d:.32,h:1.05,yta:1.05,del:[[0,0,.32,.32,0,1.05,'A'],[0,.162,.25,.01,.12,.42,0x55585f],[0,.162,.2,.01,.5,.7,0x55585f],[0,.162,.1,.01,.8,.9,0x55585f]],f:[MORK,0x5a3a26,VIT,0xb8584a]},
 {id:'gitarr',n:'Gitarr i ställ',i:'🎸',g:'Kul',w:.42,d:.3,h:1.1,del:[[0,.02,.4,.1,.1,.4,'A'],[0,.02,.3,.1,.4,.58,'A'],[0,.075,.1,.01,.36,.46,MORK],[0,.04,.05,.04,.58,1,0x5a3a26],[0,.04,.08,.04,1,1.1,0x2a2d33],[0,-.08,.36,.03,0,.03,MORK],[0,-.06,.03,.03,0,.4,MORK]],f:[0xc9803a,0xd8402f,0x26282d,0x3f5d7d,0xe8e2d4]},
 {id:'arkad',n:'Arkadspel',i:'🕹️',g:'Kul',w:.7,d:.75,h:1.75,del:[[0,-.06,.7,.62,0,.95,'A'],[0,.1,.7,.54,.88,.98,MORK],[0,-.2,.7,.34,.98,1.75,'A'],[0,-.02,.58,.02,1.02,1.46,0x3fd0c9,'k'],[0,.0,.66,.06,1.52,1.7,0xffd23f,'k'],[-.16,.24,.03,.03,.98,1.08,0xd8402f],...[.04,.13,.22].map((u,i)=>[u,.24,.05,.05,.98,1,[0xf2b90f,0x137a43,0x1d4fb8][i],'c'])],f:[0x8a2f6a,0x1d4fb8,0xd8402f,0x26282d]},
 {id:'hantlar',n:'Hantlar',i:'🏋️',g:'Kul',w:.5,d:.4,h:.16,del:[-.1,.1].flatMap(v=>[[0,v,.3,.03,.065,.095,STAL],[-.17,v,.1,.15,0,.16,'A'],[.17,v,.1,.15,0,.16,'A']]),f:[MORK,0xd8402f,0x1d4fb8]},
 {id:'kudde',n:'Golvkudde',i:'🟣',g:'Kul',sort:'liten',w:.6,d:.6,h:.2,del:[[0,0,.6,.6,0,.14,'A','c'],[0,0,.48,.48,.14,.2,'A','c']],f:TYGER}]
for(const t of TYP){t.sort||='golv';t.f||=[VIT];if(t.rita)t.del=[[0,0,t.w,.03,0,t.h,'A']],t.f=[MORK,EK,VIT]}
const TI=Object.fromEntries(TYP.map((t,i)=>[t.id,i])),GRUPPER=['Möbler','Golv & ljus','Växter','Väggen','Kul']

// ---------------------------------------------------------------- min lägenhet. m = möblerna [typ, u cm, v cm, vridning 0–23, färg], h = hyllans rutor
const tomH=()=>Array(RUTOR).fill(0)
const S={n:0,t:0,m:[],h:tomH(),v:0}
const START=()=>{const c=(id,x,y,r,f=0)=>{const [u,v]=B.px(x,y);return [TI[id],round(u*100),round(v*100),r,f]},[x1]=B.px(985,0),[,y1]=B.px(0,555),[x2]=B.px(1261,0)
 return [[TI.sakhylla,round(x1*100)-19,round(B.px(0,250)[1]*100),18,0],[TI.soffa,round(B.px(690,0)[0]*100),round(y1*100)-46,12,0],c('soffbord',690,430,0),[TI.sang,round(x2*100)-107,round(B.px(0,312)[1]*100),18,2],c('matbord',415,380,6),c('stol',415,290,0),c('stol',415,470,12)]}
const okMob=m=>Array.isArray(m)&&TYP[m[0]]&&[m[1],m[2]].every(v=>Number.isFinite(v)&&abs(v)<900)?[m[0],round(m[1]),round(m[2]),((m[3]|0)%24+24)%24,max(0,min(TYP[m[0]].f.length-1,m[4]|0))]:null
const okSak=id=>typeof id==='string'&&(!!A?.SAKER[id]||id.startsWith('ach_')&&!!globalThis.KVACH?.namn(id.slice(4)))?id:0
function las(){try{const d=JSON.parse(localStorage.getItem('kvd.lag')||'null');if(!d||!(d.n>=1&&d.n<=ANTAL))return
 S.n=d.n|0;S.t=+d.t||1;S.m=(d.m||[]).map(q=>Array.isArray(q)?okMob([TI[q[0]],...q.slice(1)]):null).filter(Boolean).slice(0,MEST);S.h=tomH().map((_,i)=>okSak(d.h?.[i]));if(!S.m.some(q=>q[0]===TI.sakhylla))S.m.unshift(START()[0])}catch(e){console.warn('Lägenheten gick inte att läsa',e)}}
function spara(){S.v++;sigM='';try{localStorage.setItem('kvd.lag',JSON.stringify({n:S.n,t:S.t,m:S.m.map(q=>[TYP[q[0]].id,...q.slice(1)]),h:S.h}))}catch{}}

// ---------------------------------------------------------------- nätet: vem som äger vilken lägenhet, och hur den ser ut
const AG=new Map(),fragat=new Set();let kopplad=false,sigN='',natT=0,sigM='',mT=0,forrId=''
const koda=l=>l.map(([t,u,v,r,c])=>t.toString(36).padStart(2,'0')+((u+900)/2|0).toString(36).padStart(2,'0')+((v+900)/2|0).toString(36).padStart(2,'0')+r.toString(36)+c.toString(36)).join('')
const avkoda=s=>(s.match(/.{8}/g)||[]).map(q=>okMob([parseInt(q.slice(0,2),36),parseInt(q.slice(2,4),36)*2-900,parseInt(q.slice(4,6),36)*2-900,parseInt(q[6],36),parseInt(q[7],36)])).filter(Boolean).slice(0,MEST)
function koppla(){const x=X();if(kopplad||!x?.on)return;kopplad=true
 x.on(d=>{let a;if(!/^lag[mhq]?$/.test(d.k))return
  if(d.k==='lagq'){if(d.to===X().me&&S.n){X().send(d.from,'lag',JSON.stringify([S.n,S.t,hemma()?1:0]));skickaAllt(d.from)}return}
  try{a=JSON.parse(d.text)}catch{return}if(!Array.isArray(a))return
  let o=AG.get(d.from);if(!o)AG.set(d.from,o={n:0,t:0,hemma:0,m:[],h:tomH(),v:0,del:[]});o.sedd=nu();o.namn=fritext(d.name||'').slice(0,24)
  if(d.k==='lag'){o.n=a[0]>=1&&a[0]<=ANTAL?a[0]|0:0;o.t=+a[1]||0;o.hemma=a[2]?1:0}
  if(d.k==='lagm'&&typeof a[2]==='string'&&a[1]<4&&a[0]<4){if(!a[0])o.del=[];o.del[a[0]]=a[2];if(a[0]===a[1]-1){o.m=avkoda(o.del.join(''));o.v++}}
  if(d.k==='lagh'&&Array.isArray(a[1])){for(let i=0;i<10;i++){const k=(a[0]?10:0)+i;o.h[k]=okSak(a[1][i])}o.v++}})}
function skickaAllt(till='*'){const x=X();if(!x?.me||!S.n)return
 const s=koda(S.m),n=max(1,Math.ceil(s.length/400));for(let i=0;i<n;i++)x.send(till,'lagm',JSON.stringify([i,n,s.slice(i*400,i*400+400)]))
 for(const k of [0,1])x.send(till,'lagh',JSON.stringify([k,S.h.slice(k*10,k*10+10)]))}
function nat(){
 koppla();const x=X(),t=nu();if(!x?.me)return AG.clear()
 const finns=new Set(x.list.map(o=>o.id));for(const [id,o] of AG){if(finns.has(id))o.sedd=t;else if(t-o.sedd>12000)AG.delete(id)}   // ett meddelande kan komma strax innan spelaren finns i listan
 for(const id of finns)if(!fragat.has(id)){fragat.add(id);if(!AG.has(id))x.send(id,'lagq','1')}   // den som är ny frågar direkt vad de andra äger
 // två som köpte samma nummer i olika rum: den som köpte sist får ett annat ledigt nummer, möblerna följer med
 if(S.n&&!iLag(P.x,P.z)&&!med)for(const [id,o] of AG)if(o.n===S.n&&(o.t<S.t||o.t===S.t&&id<x.me)){const l=lediga(true);if(l.length){S.n=l[0];spara();A.notify('Vivica Ljung: "Oj, den var visst dubbelbokad! Du har fått lägenhet nummer '+S.n+' i stället."',5)}break}
 const s=[S.n,S.t,hemma()?1:0].join(),lista=[...finns].sort().join();if(s+lista+x.me!==sigN||t>natT&&S.n){sigN=s+lista+x.me;natT=t+10000;x.send('*','lag',JSON.stringify([S.n,S.t,hemma()?1:0]))}
 if(S.n&&hemma()&&t>mT){const q=S.v+'|'+lista;if(q!==sigM){sigM=q;mT=t+900;if(finns.size)skickaAllt()}}}
const agare=n=>{let b=null;for(const [id,o] of AG)if(o.n===n&&(!b||o.hemma>b.hemma))b={id,...o,o};return b}
const lediga=(utanMig=false)=>{const l=[];for(let n=1;n<=ANTAL;n++)if(!agare(n)&&!(S.n===n))l.push(n);return l}
const iLag=(x,z)=>{for(let n=1;n<=ANTAL;n++){const [a,b]=PLATS(n);if(abs(x-a)<9&&abs(z-b)<7)return n}return 0}
const hemma=()=>!!S.n&&!!P?.park&&!A.home()&&iLag(P.x,P.z)===S.n
const inneN=()=>P?.park&&!A.home()?iLag(P.x,P.z):0
const vy=n=>n===S.n?S:agare(n)?.o||null

// ---------------------------------------------------------------- ytor: vad som får plats var
const rot=(r,u,v)=>{const a=r*PI/12,c=cos(a),s=sin(a);return [u*c+v*s,-u*s+v*c]}
const inI=([t,u,v,r],x,z,e=0)=>{const q=TYP[t],[a,b]=rot(24-r,x-u/100,z-v/100);return abs(a)<q.w/2+e&&abs(b)<q.d/2+e}
const horn=([t,u,v,r],e=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const [a,b]=rot(r,i*(TYP[t].w/2-e),j*(TYP[t].d/2-e));return [u/100+a,v/100+b]})
const krock=(a,b)=>{for(const p of [a,b])for(let i=0;i<2;i++){const nx=p[i+1][1]-p[i][1],nz=p[i][0]-p[i+1][0];let a0=9e9,a1=-9e9,b0=9e9,b1=-9e9;for(const [x,z] of a){const d=x*nx+z*nz;a0=min(a0,d);a1=max(a1,d)}for(const [x,z] of b){const d=x*nx+z*nz;b0=min(b0,d);b1=max(b1,d)}if(a1<=b0||b1<=a0)return false}return true}
const iRum=(x,z,alla)=>{for(let i=0;i<(alla?B.RUM.length:7);i++)if(B.inuti(x,z,B.RUM[i]))return true;return false}
const tatt=m=>TYP[m[0]].sort==='golv'   // tar plats på golvet
// höjden under en liten sak: det högsta bordet eller hyllan den står på
function under(m,l){let h=0;for(const q of l)if(q!==m&&TYP[q[0]].yta&&inI(q,m[1]/100,m[2]/100))h=max(h,(TYP[q[0]].h0||0)+TYP[q[0]].yta)
 for(const [x0,y0,x1,y1,,h1,,ig] of B.FAST){if(h1>1||h1<.5&&ig||h1>.95)continue;const [a,b]=B.px(x0,y0),[c,d]=B.px(x1,y1);if(m[1]/100>a&&m[1]/100<c&&m[2]/100>b&&m[2]/100<d)h=max(h,h1)}return h}
const VAKT=[()=>[...B.IN,.5],()=>[...B.px(905,790),.32]]   // håll fritt vid dörren och vid tavlan
function far(m,l){
 const t=TYP[m[0]],h=horn(m,.012),pts=[...h,[m[1]/100,m[2]/100]];for(let i=0;i<4;i++){const [a,b]=h[i],[c,d]=h[(i+1)%4],n=Math.ceil(hypot(c-a,d-b)/.2);for(let k=1;k<n;k++)pts.push([a+(c-a)*k/n,b+(d-b)*k/n])}
 if(t.sort==='liten')return iRum(m[1]/100,m[2]/100)
 if(t.sort==='vagg')return m.vagg!==false&&!l.some(q=>q!==m&&TYP[q[0]].sort==='vagg'&&krock(horn(m),horn(q))&&hojdKrock(t,TYP[q[0]]))
 if(!pts.every(([x,z])=>iRum(x,z)))return false
 if(!tatt(m))return true
 if(VAKT.some(f=>{const [u,v,r]=f();return inI(m,u,v,r)}))return false
 if(B.FH.some(([a,b,c,d])=>krock(h,[[a,b],[c,b],[c,d],[a,d]])))return false
 return !l.some(q=>q!==m&&tatt(q)&&krock(h,horn(q,.012)))}
const hojdKrock=(a,b)=>a.h0<b.h0+b.h&&b.h0<a.h0+a.h
// saker på väggen fäster på närmaste vägg i rummet
function motVagg(m,x,z){
 const t=TYP[m[0]];let b=null
 for(let i=0;i<7;i++){const p=B.RUM[i],i0=B.inuti(x,z,p);for(let k=0;k<p.length;k++){const [a,c]=p[k],[d,e]=p[(k+1)%p.length],l=hypot(d-a,e-c);if(l<t.w+.04)continue
  const ux=(d-a)/l,uz=(e-c)/l,s=max(t.w/2+.02,min(l-t.w/2-.02,(x-a)*ux+(z-c)*uz)),X_=a+ux*s,Z_=c+uz*s,D=hypot(x-X_,z-Z_)+(i0?0:.6);if(b&&D>=b.D)continue
  let nx=-uz,nz=ux;if(!B.inuti(X_+nx*.1,Z_+nz*.1,p)){nx=-nx;nz=-nz}
  b={D,x:X_+nx*(t.d/2+.004),z:Z_+nz*(t.d/2+.004),r:round(atan2(nx,nz)/(PI/12)),ok:[-1,0,1].every(q=>!iRum(X_+ux*q*t.w/2-nx*.09,Z_+uz*q*t.w/2-nz*.09,true))}}}
 if(b){m[1]=round(b.x*100);m[2]=round(b.z*100);m[3]=(b.r+24)%24;m.vagg=b.ok}}
function walk(x,z){const n=iLag(P.x,P.z),[a,b]=PLATS(n),u=x-a,v=z-b,d=vy(n);if(!B.fri(u,v,.2,B.FH))return null
 for(const m of d?.m||[])if(tatt(m)&&inI(m,u,v,.18)&&!inI(m,P.x-a,P.z-b,.17))return null
 return {x,z,roadId:-1,level:0,under:false}}

// ---------------------------------------------------------------- sakerna på hyllan
const burk=(c,c2)=>[[0,0,.1,.1,0,.19,c,'c'],[0,0,.085,.085,.19,.2,STAL,'c'],[0,.05,.05,.008,.05,.14,c2]]
const flaska=(c,e)=>[[0,0,.09,.09,0,.18,c,'c'],[0,0,.04,.04,.18,.29,c,'c'],[0,0,.096,.096,.05,.13,e,'c']]
const SAK3D={cola:burk(0xd8121f,VIT),energi:burk(0x111214,0xc4fc37),kex:[[0,0,.26,.06,0,.12,0xd8121f],[0,.032,.2,.006,.03,.09,VIT],[0,.036,.15,.004,.045,.075,0x6b3a1c]],pizza:[[0,0,.28,.04,0,.28,0xe9e2d0],[0,.022,.2,.006,.04,.24,0xd8402f,],[0,.026,.13,.004,.08,.2,0xf2c230]],bulle:[[0,0,.2,.2,0,.012,VIT,'c'],[0,0,.16,.16,.012,.07,0xa8662f,'c'],[0,0,.09,.09,.07,.09,0xc98a4a,'c']],
 godis:[[0,0,.16,.1,0,.2,0xf2a7c3],[0,.052,.11,.004,.05,.14,VIT],[0,0,.18,.03,.2,.23,0xe46aa5]],ol:flaska(0x6b3f16,0xf2c230),raket:[[0,0,.11,.11,0,.2,0xff7a2a,'c'],[0,0,.12,.12,.2,.215,0xfff4da,'c'],[.02,0,.012,.012,.2,.3,0xd8402f]],sorja:flaska(0x4f9a3d,VIT),myst:flaska(0x6a4a9a,0xe46aa5),nattsvart:flaska(0x17181b,0x55585f)}
const SKYLT=[[0,0,.12,.06,0,.02,MORK]],POKAL=[[0,0,.13,.13,0,.05,MORK,'c'],[0,0,.03,.03,.05,.13,0xe0b030,'c'],[0,0,.13,.13,.13,.27,0xf0c23c,'c'],[-.085,0,.05,.02,.16,.24,0xe0b030],[.085,0,.05,.02,.16,.24,0xe0b030]]
const namn=id=>id.startsWith('ach_')?'Pokal: '+globalThis.KVACH.namn(id.slice(4)):A.SAKER[id]?.n||id,ikon=id=>id.startsWith('ach_')?globalThis.KVACH.ikon?.(id.slice(4))||'🏆':A.SAKER[id]?.i||'📦'
const HYLLH=[1.22,.8,1.64,.42]   // ögonhöjd först
const ruta=i=>[-.62+.31*(i%5),.02,HYLLH[i/5|0]]

// ---------------------------------------------------------------- ritningen: allt i några få nät
const LADA=new T.BoxGeometry(1,1,1),CYL=new T.CylinderGeometry(.5,.5,1,18),TEX=new Map(),PLAN=new T.PlaneGeometry(1,1)
function duk(nyckel,w,h,f){let m=TEX.get(nyckel);if(!m){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h,()=>{m.map.needsUpdate=true});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;m=new T.MeshLambertMaterial({map:t,transparent:!nyckel.startsWith('typ')});TEX.set(nyckel,m)}return m}
const emoji=id=>duk('ik'+id,96,96,(c,w,h,klar)=>{const i=ikon(id);if(String(i).includes('<svg')){const b=new Image();b.onload=()=>{const k=min(92/(b.width||92),92/(b.height||60));c.drawImage(b,48-b.width*k/2,48-b.height*k/2,b.width*k,b.height*k);klar()};let s=String(i);if(!s.includes('xmlns'))s=s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');b.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}else{c.font='76px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(i,48,54)}})
function nat3(){   // en grupp som kan ritas om: tre instansnät (lådor, runda, lysande) och bilder
 B.skugga(LADA);const g=new T.Group(),N=[1500,500,120],mk=(geo,mat,n)=>{const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.count=0;m.raycast=()=>{};g.add(m);return m},bild=new T.Group();g.add(bild)
 const nt=[mk(LADA,new T.MeshLambertMaterial({vertexColors:true}),N[0]),mk(CYL,new T.MeshLambertMaterial(),N[1]),mk(CYL,new T.MeshBasicMaterial(),N[2]),mk(LADA,new T.MeshBasicMaterial(),40)],o=new T.Object3D(),c=new T.Color();N.push(40)
 return {g,rita(l,h){const n=[0,0,0,0];while(bild.children.length)bild.remove(bild.children[0])
  const lagg=(del,A_,x,y,z,r)=>{for(const [u,v,w,d,h0,h1,f,form] of del){const k=form==='c'?1:form==='g'?2:form==='k'?3:0;if(n[k]>=N[k])continue;const [a,b]=rot(r,u,v);o.position.set(x+a,y+(h0+h1)/2,z+b);o.rotation.set(0,r*PI/12,0);o.scale.set(w,h1-h0,d);o.updateMatrix();nt[k].setMatrixAt(n[k],o.matrix);nt[k].setColorAt(n[k]++,c.setHex(f==='A'?A_:f))}}
  const plan=(mat,w,hh,x,y,z,r,u,hy,v)=>{const m=new T.Mesh(PLAN,mat),[a,b]=rot(r,u,v);m.scale.set(w,hh,1);m.position.set(x+a,y+hy,z+b);m.rotation.y=r*PI/12;m.raycast=()=>{};bild.add(m)}
  l.forEach((m,i)=>{const t=TYP[m[0]],x=m[1]/100,z=m[2]/100,y=t.sort==='vagg'?t.h0:t.sort==='liten'?under(m,l):t.sort==='matta'?.003+i*.0006:0;lagg(t.del,t.f[m[4]],x,y,z,m[3])
   if(t.rita)plan(duk('typ'+t.id,t.id==='bron'?256:t.id==='alg'?256:t.id==='farg'?192:t.id==='affisch'?170:128,t.id==='bron'?160:t.id==='klocka'?128:256,t.rita),t.w-.06,t.h-.06,x,y,z,m[3],0,t.h/2,.0165)
   if(h&&t.id==='sakhylla')h.forEach((id,k)=>{if(!id)return;const [u,v,hy]=ruta(k),[a,b]=rot(m[3],u,v),ach=id.startsWith('ach_'),egen=ach?POKAL:SAK3D[id];lagg(egen||SKYLT,0,x+a,y+hy,z+b,m[3]);if(ach)plan(emoji(id),.1,.1,x,y,z,m[3],u,hy+.2,v+.07);else if(!egen)plan(emoji(id),.25,.25,x,y,z,m[3],u,hy+.145,v)})})
  nt.forEach((q,k)=>{q.count=n[k];q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true})}}}
let R=null,ritad=''
function byggRum(){
 const s=B.skal(0,0,false);R={...s,mob:nat3(),hall:nat3()};R.g.add(R.mob.g,R.hall.g)
 R.under=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xd6ff36,transparent:true,opacity:.45,depthWrite:false}));R.under.rotation.order='YXZ';R.under.visible=false;R.under.raycast=()=>{};R.g.add(R.under)
 // tavlan i hallen där man inreder
 const m=duk('typtavla',256,320,c=>{c.fillStyle='#1f4f7a';c.fillRect(0,0,256,320);c.strokeStyle='#ffffff30';for(let i=16;i<320;i+=16){c.beginPath();c.moveTo(0,i);c.lineTo(256,i);c.moveTo(i,0);c.lineTo(i,320);c.stroke()}c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(34,92,188,140);c.beginPath();c.moveTo(128,92);c.lineTo(128,170);c.moveTo(34,170);c.lineTo(104,170);c.moveTo(170,232);c.lineTo(170,180);c.lineTo(222,180);c.stroke();c.fillStyle='#fff';c.textAlign='center';c.font='bold 38px Arial';c.fillText('INRED',128,62);c.font='20px Arial';c.fillText('Tryck E',128,280)}),[u,v]=B.px(867,790),q=new T.Mesh(PLAN,m),k=new T.Mesh(LADA,new T.MeshLambertMaterial({color:VIT}))
 q.scale.set(.6,.75,1);q.position.set(u+.035,1.5,v);q.rotation.y=PI/2;k.scale.set(.03,.81,.66);k.position.set(u+.015,1.5,v);q.raycast=k.raycast=()=>{};R.g.add(q,k)}
function rum(){
 const n=inneN();if(!n){if(R)R.g.visible=false;ritad='';return}
 if(!R)byggRum();R.g.visible=true;const [x,z]=PLATS(n),d=vy(n);R.g.position.x=x;R.g.position.z=z;R.vg.scale.y=med?.typ==='inred'?.4:1;R.lg.visible=med?.typ!=='inred'
 const k=n+'|'+(d===S?'jag':agare(n)?.id)+'|'+(d?.v??'')+'|'+(med?.har?med.nr??'ny':'');if(k!==ritad){ritad=k;R.mob.rita((d?.m||[]).filter((_,i)=>!(med?.har&&med.nr===i)),d?.h)}
 if(d&&d!==S&&!d.m.length&&nu()>(d.fraga||0)){d.fraga=nu()+3000;const a=agare(n);if(a)X()?.send(a.id,'lagq','1')}}

// ---------------------------------------------------------------- inreda och hyllan: rutan på skärmen
let med=null   // {typ:'inred'|'hylla', ...}
const stil=document.createElement('style')
stil.textContent=`body.lagen :is(#tools,#hud,#kvp,#kvm-hud,#kvm-watch,#hotbar){display:none!important}
#lag{position:fixed;inset:0;z-index:55;font-family:UI,system-ui,sans-serif;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}#lag[hidden],#lag [hidden]{display:none!important}
#lag button{background:#0b1a28d9;border:1px solid #ffffff3d;color:#fff;border-radius:8px;padding:9px 14px;font:15px UI,system-ui,sans-serif;text-transform:none;letter-spacing:0;cursor:pointer}#lag button:hover{border-color:#d6ff36}#lag button:disabled{opacity:.4;cursor:default}#lag button:focus-visible{outline:2px solid #d6ff36}
#lag .topp{position:absolute;left:3vw;top:2.6vh;text-shadow:0 1px 4px #000;pointer-events:none}#lag .topp b{display:block;font:italic 28px/1.1 Race,sans-serif;color:#d6ff36}#lag .topp span{font-size:14px}
#lag .klar{position:absolute;right:3vw;top:2.6vh;background:#d6ff36;color:#10202e;border:0;font-weight:700}
#lag .kat{position:absolute;left:0;right:0;bottom:0;background:#0b1a28eb;padding:9px 2vw 12px}#lag .flik{display:flex;gap:6px;overflow-x:auto;margin-bottom:8px}#lag .flik button{padding:6px 12px;font-size:14px;white-space:nowrap}#lag .flik .on{background:#d6ff36;color:#10202e;border-color:#d6ff36}
#lag .val{display:flex;gap:8px;overflow-x:auto;touch-action:pan-x;scrollbar-width:thin;padding-bottom:3px}#lag .val button{flex:0 0 96px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 5px;font-size:12px;line-height:1.15;background:#ffffff12}#lag .val i{font-style:normal;font-size:27px;line-height:1.1}
#lag .kat{min-height:150px;box-sizing:border-box}#lag .verk{display:flex;gap:8px;align-items:center;justify-content:center;min-height:126px;white-space:nowrap}#lag .verk span{font-size:14px;padding:0 6px;max-width:30vw;overflow:hidden;text-overflow:ellipsis}#lag .verk .st{background:#d6ff36;color:#10202e;border:0;font-weight:700}#lag .verk .nej{color:#ff9a8a}
#lag .ruta{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(620px,94vw);max-height:90vh;overflow:auto;touch-action:pan-y;background:#0b1a28f2;border-radius:14px;padding:20px 22px}#lag h3{font:italic 28px/1.1 Race,sans-serif;color:#d6ff36;margin:0 0 4px}#lag h4{font:600 15px UI,sans-serif;margin:16px 0 7px;text-transform:none;letter-spacing:0}#lag .ruta p{margin:0;font-size:14px;color:#dbe4eb}
#lag .rut{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#lag .rut button{min-height:66px;padding:5px 3px;font-size:12px;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;overflow:hidden;background:#ffffff12;overflow-wrap:anywhere}#lag .rut i{font-style:normal;font-size:25px;line-height:1.1}#lag .rut .tom{opacity:.35;border-style:dashed;cursor:default}
@media(max-width:700px){#lag .verk{gap:5px}#lag .verk button{padding:8px 9px;font-size:13px}#lag .verk span{display:none}#lag .topp span{display:none}}`
document.head.append(stil)
const hud=document.createElement('div');hud.id='lag';hud.hidden=true
hud.innerHTML='<div class="topp"><b></b><span></span></div><button class="klar" type="button">Klar · Esc</button><div class="kat"><div class="flik"></div><div class="val"></div><div class="verk" hidden><span></span><button data-v="vrid" type="button">Vrid (R)</button><button data-v="farg" type="button">Färg (C)</button><button data-v="bort" type="button">Ta bort (X)</button><button class="st" data-v="stall" type="button">Ställ här</button></div></div><div class="ruta" hidden></div>'
document.body.append(hud)
const h$=s=>hud.querySelector(s);let flik=GRUPPER[0]
function katalog(){
 h$('.flik').innerHTML=GRUPPER.map(g=>'<button type="button" data-g="'+g.replace('&','&amp;')+'"'+(g===flik?' class="on"':'')+'>'+g.replace('&','&amp;')+'</button>').join('')
 h$('.val').innerHTML=TYP.map((t,i)=>t.g===flik?'<button type="button" data-t="'+i+'"><i>'+t.i+'</i>'+t.n+'</button>':'').join('')}
h$('.flik').onclick=e=>{const b=e.target.closest('button');if(b){flik=b.dataset.g;katalog();b.blur()}}
h$('.val').onclick=e=>{const b=e.target.closest('button');if(!b||med?.typ!=='inred')return;b.blur()
 if(S.m.length-(med.nr!=null?1:0)>=MEST)return A.notify('Det är fullt här inne · ta bort något först',3)
 slapp(true);med.har=[+b.dataset.t,round(med.x*100),round(med.z*100),0,0];med.nr=null;till(...B.px(745,300))}
h$('.klar').onclick=()=>ga()
h$('.verk').onclick=e=>{const b=e.target.closest('button');if(b){b.blur();verk(b.dataset.v)}}
function verk(v){const m=med?.har;if(!m)return
 if(v==='vrid'&&TYP[m[0]].sort!=='vagg'){m[3]=(m[3]+(med.skift?1:3))%24;till(med.px,med.pz)}
 if(v==='farg')m[4]=(m[4]+1)%TYP[m[0]].f.length
 if(v==='bort'){if(TYP[m[0]].id==='sakhylla')return A.notify('Hyllan går att flytta men inte ta bort',2.6);if(med.nr!=null)S.m.splice(med.nr,1);med.har=null;med.nr=null;spara()}
 if(v==='stall')stall()}
// flytta det man håller i till punkten, och till närmaste plats där det får plats
function till(x,z){const m=med.har;if(!m)return;med.px=x;med.pz=z;const l=S.m.filter((_,i)=>i!==med.nr),t=TYP[m[0]]
 if(t.sort==='vagg'){motVagg(m,x,z);med.ok=far(m,l);return}
 const s=t.sort==='liten'?1:5,U=round(x*100/s)*s,V=round(z*100/s)*s;m[1]=U;m[2]=V;med.ok=far(m,l);if(med.ok)return
 for(let d=5;d<=45;d+=5){let b=null;for(let i=0;i<16;i++){const c=cos(i*PI/8),q=sin(i*PI/8);m[1]=round(U+c*d);m[2]=round(V+q*d);if(far(m,l)){b=1;break}}if(b){med.ok=true;return}}m[1]=U;m[2]=V}
function stall(){const m=med.har;if(!m)return;if(!med.ok){A.notify('Det får inte plats där',1.8);return}
 const q=okMob(m);if(med.nr!=null)S.m[med.nr]=q;else S.m.push(q);med.har=null;med.nr=null;spara();A.knack?.()}
function slapp(tyst){if(med?.har){med.har=null;med.nr=null}}   // ångra: det man höll i står kvar där det stod
function oppna(typ){
 if(med||!hemma())return false;A.las?.();A.stanna();P.casino=true;const [cx,cz]=PLATS(S.n)
 med={typ,har:null,nr:null,x:-1.3,z:-.2,zoom:1,px:0,pz:0,kam:null,cx,cz};hud.hidden=false;document.body.classList.add('lagen');h$('.kat').hidden=typ!=='inred';h$('.ruta').hidden=typ==='inred';h$('.topp').hidden=h$('.klar').hidden=typ!=='inred'
 if(typ==='inred')katalog();else hyllRuta();return true}
function ga(){if(!med)return;med=null;hud.hidden=true;document.body.classList.remove('lagen');P.casino=false;A.stanna()
 // står man i en möbel nu flyttas man till dörren
 const n=iLag(P.x,P.z);if(n){const [a,b]=PLATS(n);if(S.m.some(m=>tatt(m)&&inI(m,P.x-a,P.z-b,.18)))B.flytta(a+B.IN[0],b+B.IN[1],-PI/2)}}
// hyllan: klicka på en sak för att ställa dit den, klicka på hyllan för att ta tillbaka den
function hyllRuta(){
 const e=h$('.ruta'),har=A.hotbar.map((s,i)=>s&&(!A.SAKER[s.id]?.behall||s.id.startsWith('fisk_'))?{id:s.id,n:s.n,i}:null).filter(Boolean),pok=(globalThis.KVACH?.klara?.()||[]).map(id=>'ach_'+id).filter(id=>!S.h.includes(id))
 const kn=(id,attr,n)=>'<button type="button" '+attr+'><i>'+ikon(id)+'</i>'+fritext(namn(id))+(n>1?' × '+n:'')+'</button>'
 e.innerHTML='<h3>Hyllan</h3><p>Ställ upp saker du har köpt eller fått. Alla som hälsar på ser dem.</p><h4>På hyllan</h4><div class="rut">'+[2,0,1,3].flatMap(r=>[0,1,2,3,4].map(k=>r*5+k)).map(i=>S.h[i]?kn(S.h[i],'data-h="'+i+'" title="Ta tillbaka"'):'<button type="button" class="tom" disabled>Tom</button>').join('')+'</div><h4>Det du har med dig</h4>'+(har.length||pok.length?'<div class="rut">'+har.map(q=>kn(q.id,'data-s="'+q.i+'"',q.n)).join('')+pok.map(id=>kn(id,'data-p="'+id+'"')).join('')+'</div>':'<p>Du har inget att ställa hit just nu. Köp till exempel en kexchoklad eller en energidryck på ICA. Klarar du ett achievement får du en pokal.</p>')+'<p style="margin-top:16px"><button type="button" data-ut>Klar · Esc</button></p>'}
h$('.ruta').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset
 if(d.ut!=null)return ga()
 if(d.h!=null){const id=S.h[+d.h];if(!id)return;if(!id.startsWith('ach_')){if(A.ge(id)<0)return A.notify('Dina fickor är fulla',2.4);A.sparaSaker()}S.h[+d.h]=0}
 else{const i=[5,6,7,8,9,0,1,2,3,4,10,11,12,13,14,15,16,17,18,19].map(k=>k<10?(k+5)%10:k).find(k=>!S.h[k]);if(i==null)return A.notify('Hyllan är full',2.4)
  if(d.p)S.h[i]=d.p;else{const s=A.hotbar[+d.s];if(!s)return hyllRuta();S.h[i]=s.id;if(--s.n<=0)A.hotbar[+d.s]=null;A.sparaSaker()}}
 spara();hyllRuta()}
// musen
const ray=new T.Raycaster(),mus=new T.Vector2();let kamN=null
const punkt=(e,h=0)=>{if(!kamN)return null;mus.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mus,kamN);const {origin:o,direction:d}=ray.ray,k=(R.g.position.y+h-o.y)/d.y;return k>0?[o.x+d.x*k-med.cx,o.z+d.z*k-med.cz]:null}
const hojd=(m,l)=>{const t=TYP[m[0]];return (t.sort==='vagg'?t.h0:t.sort==='liten'?under(m,l):0)+t.h}
function traff(e){let b=-1,bh=-1;S.m.forEach((m,i)=>{const t=TYP[m[0]],H=hojd(m,S.m);for(const h of [H,H-t.h/2,H-t.h]){const q=punkt(e,h);if(q&&inI(m,q[0],q[1],t.sort==='vagg'?.1:.02)&&H>bh){b=i;bh=H}}});return b}
let drag=null
hud.addEventListener('pointerdown',e=>{if(med?.typ!=='inred'||e.target!==hud)return;if(e.button===2)return slapp()
 if(med.har){if(e.pointerType==='mouse')stall();else{const q=punkt(e);if(q)till(...q)}return}
 const i=traff(e);if(i>=0){med.nr=i;med.har=[...S.m[i]];const q=punkt(e);med.ok=true;med.px=med.har[1]/100;med.pz=med.har[2]/100;med.ny=nu();return}
 drag={x:e.clientX,y:e.clientY}})
hud.addEventListener('pointermove',e=>{if(med?.typ!=='inred')return;med.skift=e.shiftKey
 if(drag){const k=med.dist*.83/innerHeight;med.x=max(-7,min(4,med.x-(e.clientX-drag.x)*k));med.z=max(-5,min(4.5,med.z-(e.clientY-drag.y)*k));drag={x:e.clientX,y:e.clientY};return}
 if(med.har&&e.target===hud&&(e.pointerType==='mouse'||e.buttons)){const t=TYP[med.har[0]],q=punkt(e,t.sort==='vagg'?t.h0+t.h/2:t.sort==='liten'?.5:0);if(q)till(...q)}})
// håller man inne och drar släpps möbeln när man släpper knappen
addEventListener('pointerup',e=>{drag=null;if(med?.har&&med.nr!=null&&med.ny&&e.pointerType==='mouse'&&nu()-med.ny>260&&e.target===hud)stall();if(med)med.ny=0})
hud.addEventListener('contextmenu',e=>e.preventDefault())
hud.addEventListener('wheel',e=>{if(med?.typ==='inred'&&e.target===hud)med.zoom=max(1,min(3.2,med.zoom*exp(-e.deltaY*.0012)))},{passive:true})
addEventListener('keydown',e=>{if(!med||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.code))return
 if(e.code==='Tab'||(e.code==='Enter'||e.code==='Space')&&e.target?.closest?.('#lag button')){e.stopImmediatePropagation();return}
 e.stopImmediatePropagation();if(/^(Space|Arrow)/.test(e.code))e.preventDefault();med.skift=e.shiftKey
 if(e.code==='Escape'||e.code==='KeyE'&&!e.repeat&&med.typ==='hylla'){if(med.har)slapp();else ga();return}
 if(e.code==='KeyR')verk('vrid');if(e.repeat)return
 if(e.code==='KeyC')verk('farg');if(/^(KeyX|Delete|Backspace)$/.test(e.code))verk('bort');if(e.code==='Enter'||e.code==='Space')verk('stall')},true)
// följkameran inne i lägenheten (C byter mellan den och förstaperson). Den glider mjukt närmare när en vägg är i vägen
const F={d:2,t:0,nara:false,inne:0,eye:false,hoga:null};try{F.eye=localStorage.getItem('kvd.lagvy')==='e'}catch{}
function vyval(n){   // samma vy nästa gång man går in
 if(!n){F.inne=0;return}if(globalThis.PL?.eye===null)return
 if(!F.inne){F.inne=n;P.eye=F.eye;if(!F.sagt){F.sagt=true;A.notify('C byter kamera inne i lägenheten',4)}return}
 if(!!P.eye!==F.eye&&!P.emote){F.eye=!!P.eye;try{localStorage.setItem('kvd.lagvy',F.eye?'e':'f')}catch{}}}
function folj(cam){
 const n=inneN();F.nara=false;if(!n||P.eye||P.aerial||P.junDown||!R||globalThis.KVM?.watchAt?.()){F.t=0;return}
 const t=nu(),dt=F.t?min(.1,(t-F.t)/1000):1,[cx,cz]=PLATS(n),v=P.a+(P.camA||0),c=cos(v),s=sin(v),d=vy(n),px=cam.position.x+c*P.chase-cx,pz=cam.position.z+s*P.chase-cz;F.t=t
 const lut=max(-.35,min(.95,.2+P.look*.75)),hoga=F.hoga||=B.FAST.filter(q=>q[5]>1.25).map(([a,b,e,f])=>[...B.px(a,b),...B.px(e,f)]),fri=(x,z)=>B.fri(x,z,.13,hoga)&&!(d?.m||[]).some(m=>TYP[m[0]].h>1.3&&tatt(m)&&inI(m,x,z,.1))
 let sida=.3;while(sida>.01&&!fri(px-s*sida,pz+c*sida))sida-=.1;sida=max(0,sida)
 const ax=px-s*sida,az=pz+c*sida;let l=.25;while(l<2.3&&fri(ax-c*(l+.1),az-s*(l+.1)))l+=.1
 F.d+=(l-F.d)*(1-exp(-dt*(l<F.d?16:4)));F.s=(F.s??sida)+(sida-(F.s??sida))*(1-exp(-dt*10));F.nara=F.d<.8
 const y=R.g.position.y,h=min(2.38,max(.35,1.6+sin(lut)*F.d)),x=cx+px-s*F.s,z=cz+pz+c*F.s
 cam.fov=70;cam.near=.05;cam.position.set(x-c*F.d,y+h,z-s*F.d);cam.up.set(0,1,0);cam.lookAt(x-c*F.d+c*3,y+h-3*Math.tan(lut),z-s*F.d+s*3);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
// kameran: rakt ovanifrån med lite lutning, väggarna är låga så länge. Anropas i world.js när kameran är satt
function kamera(cam){
 if(med?.typ!=='inred'){kamN=null;folj(cam);return}
 if(P.junDown||A.home()||inneN()!==S.n){ga();return}
 const tn=Math.tan(22.5*PI/180),bas=max(10.6/(2*tn)/.74,12.6/(2*tn*cam.aspect)),D=med.dist=bas/med.zoom,l=.2,y=R?R.g.position.y:0,mz=med.cz+med.z+D*.1,mx=med.cx+med.x
 cam.fov=45;cam.near=.1;cam.far=80;cam.position.set(mx,y+D*cos(l),mz+D*sin(l));cam.up.set(0,1,0);cam.lookAt(mx,y,mz);cam.updateProjectionMatrix();cam.updateMatrixWorld();kamN=cam
 const m=med.har;R.under.visible=!!m;R.hall.g.visible=!!m;h$('.verk').hidden=!m;h$('.flik').hidden=h$('.val').hidden=!!m
 h$('.topp b').textContent='Inred lägenhet '+S.n;h$('.topp span').textContent=m?'Klicka för att ställa ner · Esc ångrar':'Klicka på en möbel för att flytta den, eller välj en ny · hjulet zoomar'
 if(m){const t=TYP[m[0]],k=m.join()+med.ok;if(k!==med.hk){med.hk=k;const l=S.m.filter((_,i)=>i!==med.nr);R.hall.rita([m]);const h=t.sort==='liten'?under(m,l):0;R.hall.g.position.y=t.sort==='liten'?h-under(m,[m]):0;R.under.position.set(m[1]/100,(t.sort==='liten'?h:0)+.022,m[2]/100);R.under.rotation.set(-PI/2,m[3]*PI/12,0);R.under.scale.set(t.w+.12,max(.16,t.d)+.12,1);R.under.material.color.setHex(med.ok?0xd6ff36:0xff4030)}
  h$('.verk span').textContent=t.n;const s=h$('.verk .st');s.disabled=!med.ok;s.textContent=med.ok?'Ställ här':'Får inte plats';h$('[data-v=vrid]').hidden=t.sort==='vagg';h$('[data-v=farg]').hidden=t.f.length<2;h$('[data-v=bort]').hidden=t.id==='sakhylla'}}

// ---------------------------------------------------------------- Vivica Ljung
const V={b:null,s:0,x:RUNDA[0][0],z:RUNDA[0][1],a:0,k:0,fas:0,sag:0,hej:0,nr:0}
const VL=[0];RUNDA.forEach(([x,z],i)=>{const [u,w]=RUNDA[(i+1)%RUNDA.length];VL.push(VL[i]+hypot(u-x,w-z))})
const VH=VL[RUNDA.length],VT=VH/FART+RUNDA.reduce((s,q)=>s+q[2],0)
const mal=t=>{t%=VT;for(let i=0;i<RUNDA.length;i++){if(t<RUNDA[i][2])return VL[i];t-=RUNDA[i][2];const d=(VL[i+1]-VL[i])/FART;if(t<d)return VL[i]+t*FART;t-=d}return 0}
const paRunda=s=>{s=(s%VH+VH)%VH;let i=0;while(VL[i+1]<s)i++;const k=(s-VL[i])/(VL[i+1]-VL[i]),[x,z]=RUNDA[i],[u,w]=RUNDA[(i+1)%RUNDA.length];return [x+(u-x)*k,z+(w-z)*k,atan2(u-x,w-z)]}
const PRAT=['Hej på dig! Vilken fin dag!','Trivs du här på Stensjöpärlan?','Jag har lägenheter till salu, kom och prata!','Det är så mysigt här på gården!','Jag älskar det här området!']
function bitar(b){   // det glada leendet
 const m=(c,r,z,y)=>{const q=new T.Mesh(new T.CircleGeometry(r,18,PI,PI),new T.MeshBasicMaterial({color:c}));q.position.set(0,y,z);b.head.add(q)};m(0xb03a48,.052,.1565,-.062);m(0xffffff,.041,.158,-.066)}
function vivica(dt){
 const mt=mal(klocka()),d=hypot(P.x-V.x,P.z-V.z),lang=d>170||A.home();if(V.b)V.b.g.visible=!lang
 if(lang){V.s=mt;[V.x,V.z,V.a]=paRunda(mt);return}
 if(!V.b){if(!globalThis.KVrider)return;V.b=globalThis.KVrider();V.b.dress(['#e0567a','#23262e','#f2f2f2',null,null,'2.1','169.60.1.1.0.1.1.2.2']);V.b.g.rotation.order='YXZ';bitar(V.b);V.b.g.add(B.namnskylt('Vivica Ljung'));V.sidor={};for(const [a,x,y] of V.b.arms){const [k,u]=typeof x==='number'?[x,y]:[y,x];V.sidor[k]=[a,u]}}
 // hon stannar när någon till fots kommer fram, och vänder sig mot den
 let n=null,nd=3.4;for(const o of [...(P.park?[P]:[]),...andra().filter(o=>o.foot)]){const q=hypot(o.x-V.x,o.z-V.z);if(q<nd){nd=q;n=o}}
 const kvar=((mt-V.s)%VH+VH)%VH;let vill=0,rikt=V.a
 if(n)rikt=atan2(n.x-V.x,n.z-V.z)
 else if(kvar>.03&&kvar<VH-3){const v=kvar>1.5?2.6:FART,st=min(kvar,v*dt);V.s=(V.s+st)%VH;let r;[V.x,V.z,r]=paRunda(V.s);rikt=r;vill=v>2?1.35:.72}
 V.k+=(vill-V.k)*(1-exp(-dt*8));V.a+=vrid(rikt-V.a)*(1-exp(-dt*7));V.fas+=dt*(vill>1?9.5:6)
 const b=V.b,t=nu()/1000;b.g.position.set(V.x,A.golv(V.x,V.z),V.z);b.g.rotation.set(0,V.a,0);b.head.rotation.set(n?-.04:0,0,.05*sin(t*1.3))
 for(const [h,kn,s] of b.legs){h.rotation.set(V.k*(s*.45*sin(V.fas)-.05),0,0);kn.rotation.x=V.k*(.15+.65*max(0,s*cos(V.fas)))}
 for(const k of [-1,1]){const [a,u]=V.sidor[k];a.rotation.set(-k*V.k*.5*sin(V.fas),0,k*.1);u.rotation.set(-.2-V.k*.4,0,0)}
 if(d<9&&P.park&&nu()>V.sag){V.sag=nu()+12000;V.hej=nu()+1800;globalThis.KVspeak?.(b,PRAT[V.nr++%PRAT.length],3400)}
 if(nu()<V.hej){const [a,u]=V.sidor[-1];a.rotation.set(-.3,0,-2.35);u.rotation.set(-.35,0,.45*sin(t*11))}}
function prata(){
 const nej={t:'Hej då',h:'',go:A.stang},s=t=>'"'+t+'"'
 if(S.n)return A.val('Vivica Ljung',s('Hej granne! Trivs du? Du bor i lägenhet nummer '+S.n+', '+DORRAR[S.n-1][4]+'.'),[nej])
 const l=lediga();if(!l.length)return A.val('Vivica Ljung',s('Hej! Tyvärr, alla fem lägenheter är sålda just nu. Titta förbi en annan gång!'),[nej])
 const rad=A.kr()>=PRIS;A.val('Vivica Ljung',s('Hej, vad roligt att du kom förbi! Jag har '+(l.length>1?l.length+' lägenheter':'en lägenhet')+' ledig'+(l.length>1?'a':'')+' här på Stensjöpärlan. Du får inreda precis som du vill. Vill du köpa en?')+(rad?'':' Du har inte råd just nu.'),
  [{t:'🔑 Köp en lägenhet',h:PRIS+' kr',av:!rad,go:kop},{t:'Inte just nu',h:'',go:A.stang}])}
function kop(){
 const l=lediga();if(S.n||!l.length||A.kr()<PRIS)return prata()
 A.pengar(-PRIS);S.n=l[Math.random()*l.length|0];S.t=Date.now();S.m=START();S.h=tomH();spara();A.pling?.();globalThis.KVP?.note?.('VIVICA LJUNG · nu','Välkommen hem! Du har lägenhet nummer '+S.n+', '+DORRAR[S.n-1][4]+'.')
 A.val('Vivica Ljung','"Grattis! Du har fått lägenhet nummer '+S.n+'. Den ligger '+DORRAR[S.n-1][4]+'. Leta efter siffran '+S.n+' ovanför dörren. Tavlan i hallen använder du när du vill inreda. Välkommen hem!"',[{t:'Tack!',h:'',go:A.stang}])}

// ---------------------------------------------------------------- dörrarna och siffrorna ovanför dem
let skyltar=null
const vemBor=n=>S.n===n?'Din lägenhet':agare(n)?.namn||'Ledig'
function siffror(){
 if(!skyltar){if(!globalThis.KVscene)return;skyltar=DORRAR.map(([x,z,u,w])=>{const c=document.createElement('canvas');c.width=256;c.height=96;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(PLAN,new T.MeshLambertMaterial({map:t}));m.scale.set(.86,.32,1);m.position.set(x+u*.03,A.golv(x+u*.8,z+w*.8)+2.36,z+w*.03);m.rotation.y=atan2(u,w);m.raycast=()=>{};globalThis.KVscene.add(m);return {m,c,t,txt:''}})}
 skyltar.forEach((s,i)=>{const b=vemBor(i+1);if(s.txt===b)return;s.txt=b;const c=s.c.getContext('2d');c.fillStyle='#20304a';c.fillRect(0,0,256,96);c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(5,5,246,86);c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='center';c.font='bold 72px Arial';c.fillText(i+1,48,52);c.font='bold 27px Arial';c.fillText(b,164,50,160);s.t.needsUpdate=true})}
const utan=n=>{const [x,z,u,w]=DORRAR[n-1];return {x:x+u*1.7,z:z+w*1.7,a:atan2(w,u)}}
const vidDorr=()=>{for(let i=0;i<ANTAL;i++){const [x,z,u,w]=DORRAR[i];if(hypot(P.x-x-u*.8,P.z-z-w*.8)<1.15)return i+1}return 0}
function label(){
 if(med)return '';const n=iLag(P.x,P.z)
 if(n){const [a,b]=PLATS(n),u=P.x-a,v=P.z-b,l=[[hypot(u-B.IN[0],v-B.IN[1]),1.05,'Gå ut från lägenheten']]
  if(n===S.n){const [tu,tv]=B.px(885,790),q=S.m.find(m=>m[0]===TI.sakhylla);l.push([hypot(u-tu,v-tv),1,'Inred lägenheten']);if(q){const [f,g]=rot(q[3],0,.7);l.push([hypot(u-q[1]/100-f,v-q[2]/100-g),.95,'Ställ saker på hyllan'])}}
  return l.filter(q=>q[0]<q[1]).sort((a,b)=>a[0]-b[0])[0]?.[2]||''}
 const d=vidDorr();if(d){if(d===S.n)return 'Gå in i din lägenhet';const a=agare(d);return a?a.hemma?'Hälsa på '+a.namn:'Knacka på hos '+a.namn:'Lägenhet '+d+' är ledig'}
 return V.b?.g.visible&&hypot(P.x-V.x,P.z-V.z)<2.2?'Prata med Vivica Ljung':''}
function use(l){
 if(l==='Prata med Vivica Ljung'){V.sag=nu()+15000;prata();return true}
 if(l==='Inred lägenheten')return oppna('inred')
 if(l==='Ställ saker på hyllan')return oppna('hylla')
 if(l==='Gå ut från lägenheten'){const n=iLag(P.x,P.z);A.knack?.();B.tona(()=>{const q=utan(n);B.flytta(q.x,q.z,q.a)});return true}
 const d=vidDorr();if(!d)return false;A.knack?.()
 if(d===S.n||agare(d)?.hemma){const [a,b]=PLATS(d);B.tona(()=>B.flytta(a+B.IN[0],b+B.IN[1],-PI/2))}
 else if(agare(d))A.notify('Ingen öppnar · '+agare(d).namn+' är inte hemma',3)
 else A.notify(S.n?'Den är låst och ledig. Du bor i nummer '+S.n:'Den är låst och ledig · prata med Vivica Ljung på gården om du vill köpa den',4)
 return true}
let T0=0,nT=0
function tick(){
 if(!A||!globalThis.KVscene)return;const n=nu(),dt=min(.1,(n-(T0||n))/1000);T0=n
 if(n>nT){nT=n+250;nat();if(hypot(P.x,P.z+410)<200)siffror()}
 vivica(dt);rum();vyval(inneN())}
export const LAGENHET=globalThis.KVLAG={init(a,b){A=a;P=a.P;B=b;las()},tick,label,use,walk,iLag,kamera,PLATS,ANTAL,DORRAR,utan:()=>utan(iLag(P.x,P.z)),get nara(){return F.nara},get inreder(){return !!med},_t:{S,V,AG,TYP,TI,far,till,stall,oppna,ga,spara,RUNDA,mal,paRunda,agare,get med(){return med},get R(){return R},kop,START,koda,avkoda}}
