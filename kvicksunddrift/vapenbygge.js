// Oskar 0.250: delarna man bygger egna vapen av, och siffrorna. Modellerna är vapenmodell.js, skotten vapenskott.js, menyn vapensmedja.js och
// kopplingen till spelet vapen.js. Vilka val som finns följer Loadout (2014): fyra stommar som har olika platser. Namn, siffror och modeller är våra.
//
// Ett bygge är en lista med tal: v[0] är stommen och resten ett val per plats i DELAR[stommen]. Listan blir ett enda tal (kod), och vapnets nummer
// online är BAS+kod. Därför kan alla räkna ut hur någon annans bygge ser ut och slår, utan att något mer skickas.
// Ordningen på platserna och valen ÄR koden: lägger man till, tar bort eller flyttar val blir sparade byggen något annat. Höj då VERSION.
const {min,max,round,floor}=Math
export const BAS=1000,VERSION=2

// skada i procent av livet per träff, m = räckvidd, takt = sekunder mellan skotten, rekyl 1 = vanlig, sikt = hur snabbt man får upp siktet,
// fart = meter i sekunden, r = hur stor smällen är, skott = [antal, pris] när man köper ammunition
export const STOMMAR=[
 {id:'gevar',n:'Gevär',text:'Kulor som träffar direkt. Blir allt från pistol till sniper',pris:2600,skada:24,m:180,takt:.11,mag:30,sprid:.014,ladda:2.1,rekyl:.9,sikt:1,skott:[60,170]},
 {id:'raket',n:'Raketkastare',text:'Allt som flyger, studsar, kryper och exploderar',pris:5200,skada:70,m:300,takt:.6,mag:1,sprid:.012,ladda:1.9,rekyl:1.7,sikt:.8,fart:46,r:3.4,skott:[10,220]},
 {id:'puls',n:'Pulskanon',text:'Långsamma energibollar som slår hårt',pris:3400,skada:26,m:150,takt:.15,mag:26,sprid:.012,ladda:1.9,rekyl:.6,sikt:1,fart:42,skott:[60,180]},
 {id:'strale',n:'Strålkanon',text:'En stråle som aldrig missar. Blir varm i stället för tom',pris:3900,skada:5.5,m:95,takt:.1,mag:42,sprid:.0015,ladda:2.4,rekyl:.06,sikt:1,varme:true}]

// tal på skada, m, takt, mag, sprid, ladda, rekyl, sikt, ljud, hoft, fart och r multipliceras med stommens. Resten är egenskaper som skotten läser
export const LADDNING=[
 {id:'slug',n:'Hårdslag',text:'Ren kraft. Mest skada direkt',pris:0,c:'#ffc861',skada:1.2},
 {id:'eld',n:'Eld',text:'Målet brinner i tre sekunder, raketer lämnar eld på marken',pris:900,c:'#ff5a1c',skada:.82,brand:.6},
 {id:'blixt',n:'Blixt',text:'Hoppar vidare till två till i närheten',pris:1100,c:'#4cc3ff',skada:.88,kedja:2},
 {id:'hela',n:'Läkande',text:'Ger liv till den du träffar i stället för att skada',pris:500,c:'#4dff78',hela:true},
 {id:'saft',n:'Saften',text:'Den du träffar springer fortare och skjuter hårdare i åtta sekunder',pris:900,c:'#ff4fd0',saft:true}]
const PIPA=[
 {id:'latt',n:'Lätt pipa',text:'Kort och kvick',pris:150,skada:.9,m:.7,sprid:1.25,takt:.9,sikt:1.3},
 {id:'strid',n:'Stridspipa',text:'Lagom till allt',pris:0},
 {id:'tung',n:'Tung pipa',text:'Fler skott och mindre rekyl, men trög',pris:700,skada:1.12,mag:1.6,sprid:1.15,rekyl:.75,sikt:.7},
 {id:'gatling',n:'Gatling',text:'Sex pipor som snurrar. Dubbla farten',pris:1600,takt:.5,skada:.62,mag:2.2,sprid:1.5,sikt:.62},
 {id:'hagel',n:'Hagelpipa',text:'Åtta skott på en gång',pris:900,kulor:8,skada:.34,sprid:3.6,m:.38,takt:3.2,mag:.3,rekyl:2.2},
 {id:'smal',n:'Smal hagelpipa',text:'Fem tajta skott som når längre',pris:1200,kulor:5,skada:.46,sprid:1.9,m:.6,takt:3,mag:.3,rekyl:2},
 {id:'bred',n:'Bred hagelpipa',text:'Fjorton skott rakt ut åt alla håll',pris:1100,kulor:14,skada:.27,sprid:7,m:.24,takt:3.6,mag:.25,rekyl:2.8,sikt:1.1},
 {id:'tyst',n:'Ljuddämpare',text:'Folk och polis hör dig knappt',pris:1100,skada:.92,ljud:.14,sprid:.9},
 {id:'sniper',n:'Prickskyttepipa',text:'Ett enda hårt skott, långt bort',pris:1800,skada:2.4,m:2.2,sprid:.15,takt:3.4,mag:.3,rekyl:2,sikt:.72},
 {id:'huvud',n:'Huvudjägare',text:'Svagare i kroppen, enorm skada i huvudet',pris:1700,skada:.82,sprid:.55,huvud:2.8}]
const RAKETPIPA=[
 {id:'bur',n:'Bur',text:'En raket i en öppen bur. Lätt att bära',pris:0,sikt:1.15},
 {id:'grov',n:'Grovt rör',text:'En enda jätteraket',pris:900,skada:1.4,r:1.35,ladda:1.35,sikt:.72,fart:.85},
 {id:'tuba',n:'Tuba',text:'Blåser ut raketer med ett härligt tut. Tre åt gången i magen',pris:1300,mag:3,skada:.8,ladda:1.4,fart:.8,tut:true},
 {id:'dubbel',n:'Dubbelpipa',text:'Två rör',pris:700,mag:2,skada:.85,ladda:1.15},
 {id:'tre',n:'Trepipa',text:'Tre rör',pris:1100,mag:3,skada:.74,ladda:1.3},
 {id:'fyra',n:'Fyrpipa',text:'Fyra rör',pris:1500,mag:4,skada:.66,ladda:1.45},
 {id:'fem',n:'Fempipa',text:'Fem rör',pris:2000,mag:5,skada:.6,ladda:1.6,sikt:.9},
 {id:'sex',n:'Sexpipa',text:'Sex rör. Snacka om att vara beredd',pris:2600,mag:6,skada:.55,ladda:1.75,sikt:.82}]
const VERKAN=[
 {id:'spräng',n:'Sprängdel',text:'En rejäl smäll',pris:0},
 {id:'kluster',n:'Kluster',text:'Smäller och kastar ut fyra små bomber',pris:900,skada:.72,r:.8,barn:4,barnk:.42,sprut:5},
 {id:'brett',n:'Brett kluster',text:'Åtta små bomber åt alla håll',pris:1500,skada:.55,r:.75,barn:8,barnk:.42,sprut:9},
 {id:'fyrkluster',n:'Fyrkluster',text:'Fyra stora bomber som var och en smäller ordentligt',pris:2200,skada:.55,r:.85,barn:4,barnk:.85,sprut:7},
 {id:'flak',n:'Luftvärn',text:'Smäller av sig själv när den flyger nära någon',pris:1300,skada:.78,r:1.25,flak:3}]
const RAKETGANG=[
 {id:'raket',n:'Raketmotor',text:'Rakt fram och allt fortare',pris:0},
 {id:'kast',n:'Kastad',text:'Flyger i en båge som en granat',pris:200,fart:.6,skada:1.08},
 {id:'morsare',n:'Mörsare',text:'Högt upp i luften och ner på andra sidan huset',pris:700,fart:.62,skada:1.25,r:1.2},
 {id:'skruv',n:'Korkskruv',text:'Snurrar genom luften. Svår att ducka för',pris:500,fart:.85},
 {id:'vag',n:'Våg',text:'Svänger fram och tillbaka hela vägen',pris:500,fart:.85},
 {id:'smidig',n:'Smidig',text:'Svänger av sig själv mot den som är närmast',pris:1700,fart:.7,skada:.85,sok:2.4},
 {id:'turbo',n:'Turbo',text:'Tvekar en halv sekund och sticker sedan iväg i dubbel fart',pris:900,fart:2.1},
 {id:'slo',n:'Superslö',text:'Går att springa ifrån, men smällen är enorm',pris:1200,fart:.13,skada:1.7,r:1.8},
 {id:'kryp',n:'Krypare',text:'Ramlar ner och rusar fram längs marken',pris:700,fart:.36,mark:true},
 {id:'superkryp',n:'Superkrypare',text:'Hoppar fram längs marken och jagar närmaste ben',pris:1600,fart:.5,mark:true,sok:3,skada:.9}]
const HOLJE=[
 {id:'hart',n:'Hårt hölje',text:'Stannar där det slår ner',pris:0},
 {id:'studs',n:'Studsboll',text:'Studsar runt på mark och väggar',pris:500,studs:5,tapp:.72},
 {id:'ater',n:'Återstuds',text:'Kastar sig bort från väggen, fortare än den kom',pris:800,studs:3,tapp:1.12},
 {id:'klister',n:'Klister',text:'Fastnar på väggar, bilar och folk',pris:900,klister:true}]
const TANDARE=[
 {id:'kontakt',n:'Vid träff',text:'Smäller direkt',pris:0},
 {id:'tid',n:'Tidsinställd',text:'Smäller efter två sekunder',pris:200,skada:1.12},
 {id:'hand',n:'För hand',text:'Du bestämmer: släpp knappen så smäller alla',pris:900,skada:1.1},
 {id:'nara',n:'Närhet',text:'Ligger kvar som en mina tills någon går förbi',pris:1400}]
const PULSGANG=[
 {id:'rak',n:'Rak puls',text:'Rakt fram',pris:0},
 {id:'smorgas',n:'Smörgåsar',text:'Studsar fram över mark och vatten som en platt sten',pris:500,hopp:true,skada:1.1},
 {id:'studs',n:'Studspuls',text:'Studsar fyra gånger runt hörnen',pris:700,studs:4,tapp:1},
 {id:'skruv',n:'Korkskruv',text:'Snurrar genom luften',pris:500},
 {id:'slo',n:'Långsam puls',text:'En stor trög boll med dubbel skada',pris:900,fart:.32,skada:1.9,stor:2.2,takt:1.5},
 {id:'bumerang',n:'Bumerang',text:'Går genom folk, vänder och kommer tillbaka',pris:1400,skada:.8,fart:.8},
 {id:'svav',n:'Svävare',text:'Stannar i luften och väntar på någon',pris:1500,skada:1.2,stor:1.4}]
const AVTRYCK=[
 {id:'auto',n:'Helautomat',text:'Håll in',pris:0,auto:true},
 {id:'enkel',n:'Ett skott i taget',text:'Ett hårdare och säkrare skott per klick',pris:0,skada:1.6,takt:1.7,sprid:.6,mag:.6},
 {id:'tva',n:'Tvåskottsskur',text:'Två snabba per klick',pris:300,skur:2,skada:1.25},
 {id:'tre',n:'Treskottsskur',text:'Tre snabba per klick',pris:400,skur:3,skada:1.2},
 {id:'snurr',n:'Varvare',text:'Börjar långsamt och slutar i en storm',pris:1000,auto:true,snurr:true,skada:.95,mag:1.3},
 {id:'ladd',n:'Laddskott',text:'Håll in, vänta och släpp. Upp till fyra gånger skadan',pris:1300,laddskott:true,takt:1.4,mag:.6},
 {id:'salva',n:'Salva',text:'Håll in för att samla upp till fem skott och släpp alla på en gång',pris:1500,salva:5}]
const MAGASIN=[
 {id:'std',n:'Standardmagasin',text:'Lagom',pris:0},
 {id:'losa',n:'Lösa patroner',text:'Laddas en och en. Du kan avbryta och skjuta mitt i',pris:300,styck:true,skada:1.08,mag:.8},
 {id:'cylinder',n:'Cylinderrepeter',text:'Ett skott, dra slutstycket, ett skott till. Dubbel skada',pris:900,skada:2.1,takt:3.2,mag:.4,sprid:.5},
 {id:'stor',n:'Trumma',text:'Dubbelt så många skott, tungt',pris:800,mag:2,ladda:1.5,sikt:.82}]
const KYLNING=[
 {id:'std',n:'Vanlig kylning',text:'Ventiler på sidan',pris:0},
 {id:'flans',n:'Kylflänsar',text:'Tål mycket mer värme',pris:700,mag:1.7,sikt:.88},
 {id:'vatska',n:'Vätskekylning',text:'Svalnar på nolltid',pris:1100,mag:1.15,ladda:.45}]
const SIKTE=[
 {id:'jarn',n:'Järnsikte',text:'Snabbast upp',pris:0,zoom:46,sikt:1.15},
 {id:'zoom',n:'Zoomsikte',text:'Tre gånger närmare',pris:400,zoom:24},
 {id:'kikare',n:'Långdistanssikte',text:'Kikare med åtta gångers zoom',pris:1000,zoom:10,kik:8,sikt:.8,sprid:.8},
 {id:'spana',n:'Spaningssikte',text:'De du siktar på märks ut och syns genom väggar i tio sekunder',pris:900,zoom:32,spana:true},
 {id:'rontgen',n:'Röntgensikte',text:'Se folk rakt genom husen när du siktar',pris:1600,zoom:32,rontgen:true},
 {id:'bio',n:'Bioskanner',text:'Visar hur mycket liv alla har kvar',pris:700,zoom:34,bio:true}]
const LASER={id:'laser',n:'Laserstyrning',text:'Skotten svänger mot det du pekar på',pris:1800,zoom:38,styr:'laser'}
const FJARR={id:'fjarr',n:'Fjärrstyrning',text:'Du åker med raketen och styr den med musen',pris:2400,zoom:40,styr:'fjarr',fart:.6}
const KOLV=[
 {id:'std',n:'Standardkolv',text:'Stadig',pris:0},
 {id:'alu',n:'Lättkolv',text:'Snabbare upp med siktet',pris:300,sikt:1.25,rekyl:1.15},
 {id:'kompakt',n:'Utan kolv',text:'Skjut lika bra när du springer',pris:400,sikt:1.35,rekyl:1.35,spring:true},
 {id:'damp',n:'Dämpad kolv',text:'Halva rekylen',pris:500,rekyl:.5,sikt:.92},
 {id:'stot',n:'Stötdämpare',text:'Dina egna smällar gör knappt ont men kastar dig dubbelt så högt',pris:900,stot:true,rekyl:.85},
 {id:'avgas',n:'Avgasrör',text:'Varje skott knuffar dig framåt',pris:800,avgas:true}]

// det som bara är för syns skull
export const FARGER=[['Kolsvart','#24272c'],['Stålgrå','#7d868d'],['Benvit','#ece4d2'],['Olivgrön','#5a6638'],['Ökensand','#c2a06c'],['Falurött','#a5301f'],['Brandgul','#ff8a1e'],['Svensk gul','#ffcd00'],['Sjöblå','#1f6fa8'],['Turkos','#17b8a6'],['Limegrön','#b8e62e'],['Rosa','#ff5fa8'],['Lila','#7b45d6'],['Guld','#ffc53d',1],['Krom','#e4ebf0',1],['Koppar','#e0794a',1]]
export const MONSTER=['Enfärgad','Kamouflage','Tiger','Polkagris','Rutigt','Leopard','Lågor','Prickar','Regnbåge','Galax']
export const SKEN=[['Som laddningen',''],['Vitt','#ffffff'],['Rött','#ff2d2d'],['Gult','#ffe02e'],['Grönt','#43ff5e'],['Turkost','#2effe6'],['Blått','#3d7bff'],['Lila','#b04dff']]
const PYNT=['Inget','Gummianka','Hajkäft','Discokula','Propeller','Vikingahorn','Dalahäst','Rosett','Surströmming','Blåljus']
const PYNTPRIS=[0,300,500,900,400,450,600,150,350,1200]
export const STORLEK=[{id:'mini',n:'Mini',text:'Ryms nästan i fickan',pris:0,k:.7,sikt:1.15,skada:.93},{id:'vanlig',n:'Vanlig',text:'Som den ska vara',pris:0,k:1},{id:'stor',n:'Stor',text:'Syns på håll',pris:300,k:1.35,sikt:.92,skada:1.04},{id:'jatte',n:'Löjligt stor',text:'Var tänkte du ens ställa den?',pris:900,k:1.8,sikt:.78,skada:1.08}]
const UTSIDA=[
 {id:'farg',n:'Färg',val:FARGER.map(([n,c])=>({n,c,pris:0}))},{id:'detalj',n:'Detaljfärg',val:FARGER.map(([n,c])=>({n,c,pris:0}))},{id:'monster',n:'Mönster',val:MONSTER.map((n,i)=>({n,pris:i?200:0}))},
 {id:'sken',n:'Skottens färg',val:SKEN.map(([n,c],i)=>({n,c,pris:i?100:0}))},{id:'pynt',n:'Pynt',val:PYNT.map((n,i)=>({n,pris:PYNTPRIS[i]}))},{id:'storlek',n:'Storlek',val:STORLEK}]
const S={id:'stomme',n:'Stomme',val:STOMMAR},P=(id,n,val)=>({id,n,val})
export const DELAR=[
 [S,P('laddning','Laddning',LADDNING),P('pipa','Pipa',PIPA),P('magasin','Magasin',MAGASIN),P('avtryck','Avtryckare',AVTRYCK),P('sikte','Sikte',SIKTE),P('kolv','Kolv',KOLV),...UTSIDA],
 [S,P('laddning','Laddning',LADDNING),P('pipa','Pipor',RAKETPIPA),P('verkan','Stridsspets',VERKAN),P('gang','Framdrivning',RAKETGANG),P('holje','Hölje',HOLJE),P('tandare','Tändare',TANDARE),P('avtryck','Avtryckare',AVTRYCK),P('sikte','Sikte',[...SIKTE,LASER,FJARR]),P('kolv','Kolv',KOLV),...UTSIDA],
 [S,P('laddning','Laddning',LADDNING),P('pipa','Pipa',PIPA),P('gang','Framdrivning',PULSGANG),P('magasin','Magasin',MAGASIN),P('avtryck','Avtryckare',AVTRYCK),P('sikte','Sikte',[...SIKTE,LASER]),P('kolv','Kolv',KOLV),...UTSIDA],
 [S,P('laddning','Laddning',LADDNING),P('pipa','Pipa',PIPA),P('magasin','Kylning',KYLNING),P('avtryck','Avtryckare',AVTRYCK),P('sikte','Sikte',SIKTE),P('kolv','Kolv',KOLV),...UTSIDA]]

const antal=DELAR.map(l=>l.slice(1).reduce((n,p)=>n*p.val.length,1)),START=antal.map((_,i)=>antal.slice(0,i).reduce((a,b)=>a+b,0))
export const ANTAL=antal.reduce((a,b)=>a+b,0)
export const platser=v=>DELAR[v[0]],nr=(v,id)=>DELAR[v[0]].findIndex(p=>p.id===id)
export const val=(v,id)=>{const i=nr(v,id);return i<0?null:DELAR[v[0]][i].val[v[i]]},vilken=(v,id)=>{const i=nr(v,id);return i<0?-1:v[i]}
export const koda=v=>START[v[0]]+DELAR[v[0]].reduce((n,p,i)=>i?n*p.val.length+v[i]:0,0)
export function avkoda(kod){let s=0;while(s<3&&kod>=START[s+1])s++;kod-=START[s];const v=[s];for(let i=DELAR[s].length-1;i>0;i--){const n=DELAR[s][i].val.length;v[i]=kod%n;kod=floor(kod/n)}return v}
export const giltig=kod=>Number.isSafeInteger(kod)&&kod>=0&&kod<ANTAL
// vanliga valet på varje plats, och ett bygge där bara det ovanliga står
const STD={pipa:{gevar:1,puls:1,strale:1},storlek:1,farg:3,avtryck:{raket:1}}
const std=(s,id)=>{const d=STD[id];return typeof d==='object'?d[STOMMAR[s].id]||0:d||0}
export function bygg(stomme,o={}){const s=STOMMAR.findIndex(q=>q.id===stomme);return DELAR[s].map((p,i)=>{if(!i)return s;const q=o[p.id];if(q==null)return std(s,p.id);const n=typeof q==='number'?q:p.val.findIndex(d=>d.id===q||d.n===q);if(n<0)throw Error(p.id+' '+q);return n})}
// byter stomme och behåller allt som går att flytta över
export const bytStomme=(v,s)=>DELAR[s].map((p,i)=>{if(!i)return s;const d=val(v,p.id),n=d?p.val.indexOf(d):-1;return n<0?std(s,p.id):n})

// färdiga förslag, så att man har något att utgå från
export const FORSLAG=[
 ['Tysta Tuva',bygg('gevar',{pipa:'sniper',magasin:'cylinder',avtryck:'enkel',sikte:'kikare',kolv:'damp',farg:'Olivgrön',monster:'Kamouflage',detalj:'Ökensand'})],
 ['Skolfröken',bygg('raket',{pipa:'sex',verkan:'fyrkluster',avtryck:'salva',gang:'skruv',farg:'Rosa',detalj:'Benvit',monster:'Prickar',pynt:'Rosett'})],
 ['Budfirman',bygg('raket',{pipa:'grov',sikte:'fjarr',gang:'raket',tandare:'hand',farg:'Svensk gul',detalj:'Sjöblå',monster:'Polkagris',pynt:'Propeller'})],
 ['Grannfejden',bygg('raket',{pipa:'tre',gang:'superkryp',holje:'klister',tandare:'nara',laddning:'eld',farg:'Falurött',detalj:'Benvit',pynt:'Dalahäst'})],
 ['Åskmoster',bygg('strale',{laddning:'blixt',avtryck:'snurr',magasin:'vatska',farg:'Krom',detalj:'Sjöblå',pynt:'Discokula'})],
 ['Distriktsläkaren',bygg('raket',{pipa:'fyra',laddning:'hela',gang:'kast',avtryck:'auto',farg:'Benvit',detalj:'Falurött',pynt:'Blåljus'})],
 ['Smörgåsbordet',bygg('puls',{gang:'smorgas',pipa:'bred',laddning:'saft',farg:'Limegrön',detalj:'Lila',monster:'Leopard',pynt:'Surströmming'})],
 ['Solstorm',bygg('puls',{gang:'bumerang',avtryck:'ladd',laddning:'eld',sikte:'laser',farg:'Kolsvart',detalj:'Brandgul',monster:'Lågor',pynt:'Vikingahorn'})],
 ['Tröskan',bygg('gevar',{pipa:'gatling',magasin:'stor',avtryck:'snurr',laddning:'eld',farg:'Guld',detalj:'Kolsvart',pynt:'Hajkäft',storlek:'stor'})],
 ['Lasersvärdet',bygg('strale',{pipa:'sniper',avtryck:'ladd',sikte:'rontgen',sken:'Rött',farg:'Kolsvart',detalj:'Krom',monster:'Galax'})]]

// ---------------------------------------------------------------- siffrorna. Samma form som raderna i VAPNEN (vapen.js), plus det som bara byggen har
const GANGER=['skada','m','takt','mag','sprid','ladda','rekyl','sikt','ljud','hoft','fart','r']
const cache=new Map()
// William 0.252: alla vapen kostar mindre och skadar mindre
const BILLIGARE=.6,SVAGARE=.7
export const pris=d=>round((d.pris||0)*BILLIGARE/5)*5
export function rakna(kod){
 if(cache.has(kod))return cache.get(kod)
 const v=avkoda(kod),B=STOMMAR[v[0]],w={...B,bygge:true,kod,id:'b'+kod,sort:B.id,typ:'gevar',kulor:1,ljud:1,hoft:1,zoom:46,huvud:1.5,stor:1,pris:0,fart:B.fart||0,r:B.r||0}
 platser(v).forEach((p,i)=>{const d=p.val[v[i]];w.pris+=pris(d);if(!i)return
  for(const k in d)if(GANGER.includes(k))w[k]*=d[k];else if(!['n','text','pris','c','id','k'].includes(k))w[k]=d[k]})
 for(const id of ['laddning','gang','verkan','holje','tandare'])w[id]=val(v,id)?.id||''
 w.c=SKEN[vilken(v,'sken')][1]||val(v,'laddning').c;w.klass=val(v,'storlek').k;w.snall=!!(w.hela||w.saft)
 if(!w.snall)w.skada*=SVAGARE
 w.skada=round(w.skada*10)/10;w.m=round(w.m);w.mag=max(w.salva?3:1,round(w.mag));w.takt=max(.045,round(w.takt*1000)/1000);w.ladda=round(w.ladda*100)/100;w.n=namn(v)
 if(cache.size>400)cache.clear();cache.set(kod,w);return w
}
// skada per sekund när alla skott träffar, utan omladdning
export const dps=w=>w.snall?0:w.skada*w.kulor*(1+(w.brand||0)+(w.barn||0)*(w.barnk||0)*.35)/(w.skur?w.takt*(w.skur*.55+1.2)/w.skur:w.laddskott?(w.takt+1.1)/4:w.salva?.24+w.takt/w.salva:w.snurr?w.takt*.6:w.takt)
// namnet andra ser, och förslaget i menyn
export function namn(v){
 const s=STOMMAR[v[0]].id,l=val(v,'laddning').id,p=val(v,'pipa').id,g=val(v,'gang')?.id,a=val(v,'avtryck').id
 const fram={slug:'',eld:'Eld',blixt:'Blixt',hela:'Läkar',saft:'Saft'}[l]
 const slut=s==='raket'?{slo:'sengångare',kryp:'krypare',superkryp:'jaktkrypare',morsare:'mörsare',kast:'granatkastare',smidig:'sökare',turbo:'turboraket',skruv:'skruvraket',vag:'ormraket'}[g]||'raketkastare'
  :s==='puls'?{bumerang:'bumerang',svav:'mina',smorgas:'smörgåskanon',studs:'studskanon',slo:'klump',skruv:'skruvpuls'}[g]||'pulskanon'
  :s==='strale'?{sniper:'lans',hagel:'prisma',bred:'prisma',smal:'prisma',gatling:'orkan'}[p]||'stråle'
  :{sniper:'sniper',hagel:'hagelbrakare',smal:'hagelbrakare',bred:'hagelbrakare',gatling:'gatling',tung:'kulspruta',latt:'k-pist',tyst:'viskare',huvud:'huvudjägare'}[p]||'karbin'
 const f=[];if(vilken(v,'storlek')===3)f.push('Enorm');if(p==='sex'||p==='fem')f.push(p==='sex'?'Sexpipig':'Fempipig');else if(p==='tuba')f.push('Tutande');if(a==='salva')f.push('Salv');
 const ord=(fram+slut);return ((f.length?f[0]==='Salv'?'Salv'+ord.toLowerCase():f[0]+' '+ord.toLowerCase():ord)).replace(/^./,c=>c.toUpperCase())
}

// ---------------------------------------------------------------- avtryckaren: hur många skott det blir av att hålla in. Används av spelet och provskjutningen
// tick svarar 0 (inget skott) eller hur starkt skottet är (1 = vanligt). antal är hur många som går samtidigt (salva). ned = knappen är nere,
// t i millisekunder, am = skott kvar, live = har man egna laddningar ute som väntar på att tändas för hand? tand blir sant när de ska smälla
export function mekanik(){
 let nasta=0,kvar=0,upp=0,forr=false,snurr=0,spar=false
 const o={antal:1,tand:false,get upp(){return upp},get snurr(){return snurr},nolla(t=0){nasta=t;kvar=upp=0;forr=spar=false;o.tand=false},
  tick(w,ned,t,dt,am=99,live=false){
   const ny=ned&&!forr,slapp=!ned&&forr;forr=ned;o.antal=1;o.tand=false
   if(w.tandare==='hand'&&live){if(w.laddskott||w.salva){if(ny){o.tand=true;spar=true}}else if(slapp)o.tand=true}
   if(spar){if(!ned)spar=false;return 0}
   snurr=w.snurr?max(0,min(1,snurr+(ned?dt/1.7:-dt/.8))):0
   if(w.skur){if(ny&&!kvar&&t>=nasta)kvar=w.skur;if(!kvar||t<nasta)return 0;kvar--;nasta=t+(kvar?w.takt*.55:w.takt*1.75)*1000;return 1}
   if(w.laddskott){if(ned){if(t>=nasta&&am>0)upp=min(1,upp+dt/1.1);else if(ny&&!am){return 1}return 0}if(!upp)return 0;const k=.5+3.5*upp**1.4;upp=0;nasta=t+w.takt*1000;return k}
   if(w.salva){if(ned){if(t>=nasta){if(!am)return ny?1:0;upp=min(min(w.salva,am)/w.salva,upp+dt/(.24*w.salva))}return 0}if(!upp)return 0;o.antal=max(1,round(upp*w.salva));upp=0;nasta=t+w.takt*1000;return 1}
   if(!(w.auto?ned:ny)||t<nasta)return 0
   nasta=t+w.takt*(w.snurr?1.9-1.45*snurr:1)*1000;return 1}}
 return o
}
