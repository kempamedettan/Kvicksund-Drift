// William 0.271: pizzajobbet på Papa Jun. Ett pass är tre minuter: gäster kommer till disken, man bakar det de vill ha och lämnar ut.
// Allt ritas på en egen duk i ett rutnät på 1280 × 720. PIZZA.borja(klar) startar passet, klar(kronor) anropas när det är slut.
const {sin,cos,PI,min,max,abs,hypot,floor,random,round}=Math
// ---------- allt som går att ställa in
const PASS=180,PLATSER=3                               // sekunder per pass, gäster vid disken samtidigt
const LON=[5,13],DRICKS=4,DRICKSVID=.93                 // kr för en dålig och en perfekt pizza, dricks, och hur bra den måste vara för dricks
const TALAMOD=[78,56],PAUS=[17,11]                     // sekunder gästen väntar, och mellan gästerna (i början och i slutet av passet)
const UGN=15,KLAR=[.62,.84],BRAND=1.25                 // sekunder i ugnen till 1,0, det gröna fältet, och när den brinner upp
const R=150,BX=560,BY=498                              // pizzans radie och plats på bänken
const VAROR=[{id:'sas',n:'Tomatsås',f:'#c8341f'},{id:'ost',n:'Ost',f:'#f3dc8a'},{id:'skinka',n:'Skinka',f:'#e58a92'},{id:'champ',n:'Champinjon',f:'#d9c8a6'},{id:'ananas',n:'Ananas',f:'#f2d24a'},{id:'raka',n:'Räkor',f:'#f0967a'},{id:'lok',n:'Rödlök',f:'#b06ac0'},{id:'oliv',n:'Oliver',f:'#3d4a2a'}]
const MENY=[['Margherita',{}],['Vesuvio',{skinka:6}],['Funghi',{champ:6}],['Hawaii',{skinka:4,ananas:5}],['Capricciosa',{skinka:5,champ:5}],['Räkfrossan',{raka:7}],['Båthamnen',{raka:5,lok:3}],['Södra udden',{oliv:6,lok:4}],['Mälarens bästa',{raka:4,champ:4,lok:3}],['Papas special',{skinka:4,champ:4,oliv:4}],['Åttagradersbacken',{ananas:4,lok:3,skinka:3}]]
const HUDF=['#e6b184','#c6845a','#86543a','#f0c8a0','#e2a276'],HARF=['#563421','#211d1c','#e0b04a','#b9b3a8','#8a3a1c','#2a1c14'],TROJF=['#2f6fb0','#c2474f','#3f7d4e','#8a4cff','#d8a23a','#23262b','#e8743b']
const TACK=['Perfekt!','Mums, tack!','Precis som jag ville ha den!'],OK=['Tack, det duger.','Ja, den går att äta.'],DALIG=['Vad är det här?','Hm. Var det här min?','Jag är inte arg, bara besviken.']
let A=null,cv=null,c=null,G=null,klart=null,raf=0,sist=0,skala=1,ox=0,oy=0
const nytt=()=>({top:[],sas:new Set(),ost:new Set(),penslar:[],bak:0}),id=i=>VAROR.findIndex(v=>v.id===i)
const pip=(f,l=.09,v=.06,typ='triangle',f1=f)=>{const S=A.ljud?.(),a=S?.ac;if(!a||!S.out)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=typ;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f1,t+l);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(S.out);o.start(t);o.stop(t+l+.02)}

// ---------- rutorna på pizzan: hur mycket som är täckt av sås och ost
const CELL=[];for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(hypot(i,j)*22<R-24)CELL.push([i*22,j*22])
const tackt=s=>min(1,s.size/CELL.length/.88)
function betyg(p,o){   // 0–1 och vad som drog ner mest
 let ratt=0,n=0,fel=0;const har={};for(const t of p.top)har[t[0]]=(har[t[0]]||0)+1
 for(const [k,v] of Object.entries(o)){n++;ratt+=max(0,1-max(0,abs((har[k]||0)-v)-.5)/v)}for(const k in har)if(!(k in o))fel+=min(1,har[k]/3)
 const fyll=max(0,(n?ratt/n:1)-fel*.5),bas=(tackt(p.sas)+tackt(p.ost))/2,bak=p.bak<KLAR[0]?max(0,1-(KLAR[0]-p.bak)/.5):p.bak<=KLAR[1]?1:max(0,1-(p.bak-KLAR[1])/.35)
 const varst=[[fyll,'fel fyllning'],[bas,'för lite sås eller ost'],[bak,p.bak<KLAR[0]?'för blek':'för hårt gräddad']].sort((a,b)=>a[0]-b[0])[0];return {v:fyll*.45+bas*.2+bak*.35,varst:varst[0]<.85?varst[1]:''}}

// ---------- ritandet
const ruta=(x,y,w,h,r,f,s)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.stroke()}}
const text=(t,x,y,s,f='#fff',al='left',v='600')=>{c.font=v+' '+s+'px UI,system-ui,sans-serif';c.textAlign=al;c.fillStyle=f;c.fillText(t,x,y)}
function bit(k,x,y,v,s=1){   // en bit fyllning
 c.save();c.translate(x,y);c.rotate(v);c.scale(s,s);c.lineWidth=2
 if(k==='skinka'){ruta(-15,-10,30,20,5,'#e58a92','#c56a76');c.fillStyle='#f3b3b8';c.fillRect(-9,-3,18,3)}
 else if(k==='champ'){c.fillStyle='#e6d8ba';c.strokeStyle='#a8906a';c.beginPath();c.arc(0,-2,14,PI,0);c.lineTo(5,2);c.lineTo(5,13);c.lineTo(-5,13);c.lineTo(-5,2);c.closePath();c.fill();c.stroke()}
 else if(k==='ananas'){c.fillStyle='#f6d94e';c.strokeStyle='#d0a42a';c.beginPath();c.moveTo(-13,10);c.lineTo(-6,-11);c.lineTo(6,-11);c.lineTo(13,10);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(-4,8);c.lineTo(-2,-8);c.moveTo(4,8);c.lineTo(2,-8);c.stroke()}
 else if(k==='raka'){c.strokeStyle='#f08a6c';c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(0,0,10,.5,4.6);c.stroke();c.strokeStyle='#fbd0bd';c.lineWidth=2;for(let i=0;i<4;i++){const q=1+i*.9;c.beginPath();c.moveTo(cos(q)*6,sin(q)*6);c.lineTo(cos(q)*14,sin(q)*14);c.stroke()}}
 else if(k==='lok'){c.strokeStyle='#a454b6';c.lineWidth=4;c.beginPath();c.arc(0,4,14,PI*1.05,PI*1.95);c.stroke();c.strokeStyle='#e4c4ec';c.lineWidth=2;c.beginPath();c.arc(0,4,10,PI*1.05,PI*1.95);c.stroke()}
 else if(k==='oliv'){c.strokeStyle='#3d4a2a';c.lineWidth=7;c.beginPath();c.arc(0,0,8,0,7);c.stroke()}
 else if(k==='sas'){c.fillStyle='#c8341f';c.beginPath();c.arc(0,0,14,0,7);c.fill();c.fillStyle='#e8634a';c.beginPath();c.arc(-4,-4,4,0,7);c.fill()}
 else if(k==='ost'){c.fillStyle='#f3dc8a';c.strokeStyle='#d0a94a';c.beginPath();c.moveTo(-15,8);c.lineTo(13,-9);c.lineTo(15,8);c.closePath();c.fill();c.stroke()}
 c.restore()}
function pizza(p,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);const b=p.bak
 c.fillStyle='#0003';c.beginPath();c.ellipse(4,8,R+4,R+2,0,0,7);c.fill()
 const kant=b<.3?'#f0e0bd':b<.62?'#e8c78a':b<.88?'#d39a4e':b<1.1?'#8a5426':'#2c1c14';c.fillStyle=kant;c.beginPath();for(let i=0;i<=40;i++){const v=i/40*2*PI,r=R+2.5*sin(i*1.9)+2*sin(i*3.1);c.lineTo(cos(v)*r,sin(v)*r)}c.fill()
 c.fillStyle=b<.3?'#f7ecd2':b<.88?'#efd6a0':'#9a6a3c';c.beginPath();c.arc(0,0,R-16,0,7);c.fill();c.save();c.beginPath();c.arc(0,0,R-17,0,7);c.clip()
 for(const [k,X,Y,v] of p.penslar)if(k==='sas'){c.fillStyle='#c8341f';c.beginPath();c.arc(X,Y,31,0,7);c.fill()}
 for(const [k,X,Y,v] of p.penslar)if(k==='ost'){c.strokeStyle=v>.5?'#f7e6a4':'#efd070';c.lineWidth=5;c.lineCap='round';for(let i=0;i<5;i++){const q=v*9+i*1.3,u=X+cos(q*3)*19,w=Y+sin(q*2.3)*19;c.beginPath();c.moveTo(u,w);c.lineTo(u+cos(q)*14,w+sin(q)*14);c.stroke()}if(b>.35){c.fillStyle='rgba(246,214,120,'+min(.5,(b-.35)*.9)+')';c.beginPath();c.arc(X,Y,26,0,7);c.fill()}}
 c.restore();for(const [k,X,Y,v] of p.top)bit(k,X,Y,v,1.12)
 if(b>.5){c.fillStyle='rgba('+(b<.88?'150,84,20,'+(b-.5)*.45:'24,12,6,'+min(.88,.17+(b-.88)*2))+')';c.beginPath();c.arc(0,0,R-3,0,7);c.fill()}
 c.restore()}
function gubbe(k,x,y,t){
 const arg=k.tid/k.tal,gung=2*sin(t*2+k.nr);c.save();c.translate(x,y+gung)
 ruta(-46,50,92,80,12,k.troja);ruta(-34,-32,68,78,8,k.hud);ruta(-38,-44,76,k.lang?26:24,7,k.har);if(k.lang){ruta(-42,-34,14,84,6,k.har);ruta(28,-34,14,84,6,k.har)}
 for(const e of [-1,1]){c.fillStyle='#fff';c.fillRect(e*15-8,-4,16,11);c.fillStyle='#1c1a22';c.fillRect(e*15-3+2*sin(t*.7+k.nr),-3,7,10);c.fillStyle=k.har;c.save();c.translate(e*15,-11);c.rotate(e*(arg<.35?.35:arg<.6?.1:-.08));c.fillRect(-10,-2,20,4);c.restore()}
 c.strokeStyle='#7a3a34';c.lineWidth=4;c.lineCap='round';c.beginPath();const m=k.sagt?k.nojd:arg>.6?1:arg>.35?0:-1;c.moveTo(-12,28);c.quadraticCurveTo(0,28+m*9,12,28);c.stroke();c.restore()}
function rita(t){
 const W=1280,H=720;c.setTransform(1,0,0,1,0,0);c.fillStyle='#120c0a';c.fillRect(0,0,cv.width,cv.height);c.setTransform(skala,0,0,skala,ox,oy);c.save();c.beginPath();c.rect(0,0,W,H);c.clip()
 // väggen, lampslingan och disken
 let g=c.createLinearGradient(0,0,0,300);g.addColorStop(0,'#5a3324');g.addColorStop(1,'#8a5236');c.fillStyle=g;c.fillRect(0,0,W,300);c.fillStyle='#0002';for(let i=0;i<7;i++)for(let j=0;j<12;j++)c.fillRect(j*118+(i%2)*59-40,i*44+60,112,2);c.strokeStyle='#2a1a14';c.lineWidth=3;c.beginPath();for(let x=0;x<=W;x+=8)c.lineTo(x,58+16*abs(sin(x/160*PI)));c.stroke()
 for(let x=16;x<W;x+=32){const y=64+16*abs(sin(x/160*PI)),q=.75+.25*sin(t*3+x);c.fillStyle='rgba(255,200,110,'+.22*q+')';c.beginPath();c.arc(x,y,15,0,7);c.fill();c.fillStyle='#ffe2a0';c.beginPath();c.arc(x,y,5,0,7);c.fill()}
 for(let i=0;i<PLATSER;i++){const k=G.kunder[i];if(!k)continue;const x=150+i*300;gubbe(k,x-52,170,t)
  if(k.sagt){ruta(x+2,112,170,64,12,'#fff');c.font='600 16px UI,sans-serif';const o=k.sagt.split(' '),r=[''];for(const q of o)if(c.measureText(r.at(-1)+q).width>146)r.push(q+' ');else r[r.length-1]+=q+' ';r.slice(0,2).forEach((q,j)=>text(q,x+14,(r.length>1?138:150)+j*21,16,'#1c2430'));continue}
  const vald=G.bricka.length&&G.valdBricka>=0;c.lineWidth=3;ruta(x+4,94,176,164,8,'#fffbef',vald?'#d6ff36':'#c9b48a');text(k.namn,x+16,120,18,'#7a2f2a','left','700');let y=144;const l=Object.entries(k.order);if(!l.length)text('Bara sås och ost',x+16,y,15,'#4a4034');for(const [q,n] of l){bit(q,x+28,y-3,0,.68);text(n+' '+VAROR[id(q)].n.toLowerCase(),x+48,y+2,16,'#2c2620');y+=27}
  const a=max(0,k.tid/k.tal);ruta(x+16,236,152,10,5,'#ddd0b0');ruta(x+16,236,max(6,152*a),10,5,a>.5?'#4aa84f':a>.25?'#e0a22a':'#cf3a2a')}
 g=c.createLinearGradient(0,270,0,720);g.addColorStop(0,'#d9c6a2');g.addColorStop(1,'#b99a6c');c.fillStyle='#7a2f2a';c.fillRect(0,262,W,20);c.fillStyle=g;c.fillRect(0,282,W,438);c.fillStyle='#0000000d';for(let y=310;y<720;y+=34)c.fillRect(0,y,W,2)
 // varorna
 VAROR.forEach((v,i)=>{const [x,y]=lada(i),p=G.verktyg===i;c.lineWidth=p?5:2;ruta(x,y,150,86,10,p?'#fff6dc':'#8f9aa1',p?'#203570':'#5f6a72');ruta(x+8,y+8,134,48,6,v.f);for(let j=0;j<5;j++)bit(v.id,x+26+j*25,y+32+(j%2?6:-4),j*1.3,.8);text(v.n,x+12,y+76,16,p?'#203570':'#fff');text(String(i+1),x+138,y+76,14,p?'#203570':'#ffffffb0','right')})
 // brädan och pizzan
 ruta(BX-R-34,BY-R-34,2*R+68,2*R+68,26,'#a8743f');ruta(BX-R-26,BY-R-26,2*R+52,2*R+52,20,'#c08a50');pizza(G.p,BX,BY,1)
 knapp(BX-R-26,684,170,32,'Börja om','kasta',G.p.penslar.length||G.p.top.length);knapp(BX+R+26-190,684,190,32,'In i ugnen →','ugn',G.p.penslar.length&&G.ugn.some(q=>!q),1)
 // ugnen: två luckor
 ruta(806,300,214,404,14,'#8a4a34');c.fillStyle='#0002';for(let i=0;i<9;i++)for(let j=0;j<4;j++)c.fillRect(812+j*52+(i%2)*20,308+i*44,46,2);text('STENUGN',913,330,20,'#ffcf8a','center','700')
 for(let i=0;i<2;i++){const y=344+i*178,q=G.ugn[i];ruta(824,y,178,132,[60,60,8,8],'#1c1310');c.save();c.beginPath();c.roundRect(824,y,178,132,[60,60,8,8]);c.clip();for(let j=0;j<7;j++){const h=26+16*sin(t*7+j*2+i);c.fillStyle=j%2?'#ff8a2a':'#ffc24a';c.beginPath();c.moveTo(824+j*28,y+132);c.quadraticCurveTo(836+j*28,y+132-h*1.6,850+j*28,y+132);c.fill()}if(q)pizza(q,913,y+68,.36);c.restore()
  if(q){ruta(832,y+138,162,15,7,'#3a241b');c.fillStyle='#4aa84f';c.fillRect(832+162*KLAR[0]/BRAND,y+138,162*(KLAR[1]-KLAR[0])/BRAND,15);c.fillStyle='#fff';c.fillRect(832+158*min(1,q.bak/BRAND),y+134,5,23);if(q.bak>=KLAR[0]&&q.bak<=KLAR[1]&&sin(t*9)>0)text('TA UT!',913,y+26,18,'#d6ff36','center','700')}}
 // brickorna
 text('Klara pizzor',1048,330,19,'#4a3420','left','700');for(let i=0;i<3;i++){const y=344+i*120,q=G.bricka[i],p=q&&G.valdBricka===i;c.lineWidth=p?5:2;ruta(1048,y,204,110,12,q?'#e9edf0':'#e9edf066',p?'#203570':'#8f9aa1');if(q){pizza(q,1104,y+55,.32);text(p?'Klicka på':'Klicka för',1160,y+50,14,'#203570');text(p?'en gäst':'att ta den',1160,y+70,14,'#203570')}}
 // tid och pengar
 const s=max(0,G.tid),V=min(1,G.tid/PASS);ruta(1046,14,214,44,10,'#0b1a28d9');text(floor(s/60)+':'+String(floor(s%60)).padStart(2,'0'),1064,44,24,s<20?'#ff7a5a':'#fff','left','700');text(G.kr+' kr',1244,44,24,'#d6ff36','right','700');knapp(20,14,150,34,'Sluta · Esc','sluta',1)
 for(const q of G.flyt){c.globalAlpha=min(1,q.t);c.font='700 26px UI,system-ui,sans-serif';c.textAlign='center';c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#1a100c';c.strokeText(q.s,q.x,q.y-(1.6-q.t)*30);c.fillStyle=q.f;c.fillText(q.s,q.x,q.y-(1.6-q.t)*30);c.globalAlpha=1}
 if(G.tips&&!G.start){ruta(BX-216,290,432,34,10,'#0b1a28d9');text(G.tips,BX,315,17,'#fff','center')}
 // pekaren bär på varan
 if(!G.start&&!G.slut&&G.mus&&G.verktyg>=0&&hypot(G.mus[0]-BX,G.mus[1]-BY)<R+30)bit(VAROR[G.verktyg].id,G.mus[0],G.mus[1],0,1.25)
 if(G.start||G.slut)kort();c.restore()}
let knappar=[]
function knapp(x,y,w,h,t,vad,pa,stor){c.lineWidth=2;ruta(x,y,w,h,8,!pa?'#7d8a94':stor?'#d6ff36':'#16293a',stor?'#10202e':'#ffffff3d');text(t,x+w/2,y+h/2+6,17,!pa?'#c9d2d8':stor?'#10202e':'#fff','center');if(pa)knappar.push([x,y,w,h,vad])}
const lada=i=>[20+(i%2)*162,300+floor(i/2)*100]
function kort(){
 c.fillStyle='#0009';c.fillRect(0,0,1280,720);knappar=[];ruta(370,130,540,460,18,'#0b1a28f7');c.fillStyle='#d6ff36';c.font='italic 40px Race,UI,sans-serif';c.textAlign='left'
 if(G.start){c.fillText('Köket på Papa Jun',408,190);['1  Gästerna beställer vid disken. Läs lappen.','2  Välj sås och dra över degen. Gör likadant med osten.','3  Välj fyllning och klicka ut rätt antal bitar.','4  In i ugnen. Ta ut den när strecket är i det gröna.','5  Klicka på den klara pizzan och sedan på gästen.'].forEach((t,i)=>text(t,408,240+i*36,18,'#dbe4eb'));text('Ett pass är tre minuter. Bra pizzor ger mer betalt.',408,442,18,'#fff');if(rekord)text('Ditt bästa pass: '+rekord+' kr',408,472,18,'#d6ff36');knapp(408,510,220,48,'Börja passet','kor',1,1);knapp(648,510,220,48,'Inte nu','stang',1)}
 else{const n=G.ut.length,m=n?G.ut.reduce((a,b)=>a+b,0)/n:0;c.fillText('Passet är slut',408,190);[['Serverade pizzor',n],['Gäster som gick',G.gick],['Snittbetyg',n?round(m*100)+' av 100':'–'],['Dricks',G.dricks+' kr'],['Du tjänade',G.kr+' kr']].forEach(([a,b],i)=>{text(a,408,250+i*40,20,'#dbe4eb');text(String(b),868,250+i*40,20,i===4?'#d6ff36':'#fff','right','700')});if(G.nyttRekord)text('Nytt rekord!',408,474,22,'#d6ff36','left','700');knapp(408,510,220,48,'Klar','stang',1,1)}}

// ---------- spelets gång
let rekord=0;try{rekord=+localStorage.getItem('kvd.pizza')|0}catch{}
const flyt=(s,x,y,f='#fff')=>G.flyt.push({s,x,y,f,t:1.6})
function nyGast(){const plats=[0,1,2].filter(i=>!G.kunder[i]);if(!plats.length)return;const u=1-G.tid/PASS,i=plats[floor(random()*plats.length)],n=G.nr++,val=MENY.slice(n<2?0:1,n<2?3:min(MENY.length,5+floor(u*9))),[namn,order]=val[floor(random()*val.length)],tal=TALAMOD[0]+(TALAMOD[1]-TALAMOD[0])*u
 G.kunder[i]={nr:n,namn,order,tal,tid:tal,hud:HUDF[floor(random()*5)],har:HARF[floor(random()*6)],troja:TROJF[floor(random()*7)],lang:random()<.5};pip(880,.12,.05,'sine',1180)}
function servera(i){const k=G.kunder[i],b=G.bricka[G.valdBricka];if(!k||k.sagt||!b)return
 G.bricka.splice(G.valdBricka,1);G.valdBricka=G.bricka.length-1;const q=betyg(b,k.order),v=max(0,min(1,q.v*.88+.12*min(1,k.tid/k.tal*1.6))),d=v>=DRICKSVID?DRICKS:0,kr=v<.3?0:round(LON[0]+(LON[1]-LON[0])*(v-.3)/.7)+d
 G.kr+=kr;G.dricks+=d;G.ut.push(v);k.nojd=v>.8?1:v>.5?0:-1;const l=v>.8?TACK:v>.5?OK:DALIG;k.sagt=q.varst&&v<.86?(v>.5?'Tack. Lite ':'Den är ')+q.varst+(v>.5?', men okej.':'!'):l[floor(random()*l.length)];k.bort=2.4;flyt(kr?'+'+kr+' kr'+(d?' med dricks':''):'Ingen betalning',150+i*300,126,kr?'#d6ff36':'#ff9a7a');v>.5?(pip(660,.1,.07),setTimeout(()=>pip(990,.16,.07),90)):pip(200,.25,.07,'sawtooth',120)}
function pensla(x,y){const v=VAROR[G.verktyg]?.id,X=x-BX,Y=y-BY;if((v!=='sas'&&v!=='ost')||hypot(X,Y)>R-10)return;const f=G.sistP;if(f&&hypot(f[0]-X,f[1]-Y)<13)return;G.sistP=[X,Y];if(G.p.penslar.length<500)G.p.penslar.push([v,X,Y,random()]);for(const [i,q] of CELL.entries())if(hypot(q[0]-X,q[1]-Y)<33)G.p[v].add(i)}
function ner(x,y){
 for(const [X,Y,w,h,v] of knappar)if(x>X&&x<X+w&&y>Y&&y<Y+h)return tryck(v)
 if(G.start||G.slut)return
 for(let i=0;i<VAROR.length;i++){const [X,Y]=lada(i);if(x>X&&x<X+150&&y>Y&&y<Y+86){G.verktyg=i;pip(520,.05,.04);return}}
 for(let i=0;i<2;i++){const Y=344+i*178;if(x>824&&x<1002&&y>Y&&y<Y+156&&G.ugn[i]){if(G.bricka.length>=3)return tips('Lämna ut en pizza först, det är fullt på brickorna');G.bricka.push(G.ugn[i]);G.ugn[i]=null;G.valdBricka=G.bricka.length-1;pip(740,.12,.06);return}}
 for(let i=0;i<3;i++){const Y=344+i*120;if(x>1048&&x<1252&&y>Y&&y<Y+110&&G.bricka[i]){G.valdBricka=i;return}}
 for(let i=0;i<PLATSER;i++){const X=150+i*300;if(x>X-110&&x<X+184&&y>84&&y<262&&G.kunder[i])return G.bricka.length?servera(i):tips('Du har ingen klar pizza än')}
 if(hypot(x-BX,y-BY)<R-14){const v=VAROR[G.verktyg]?.id;if(!v)return tips('Välj sås, ost eller fyllning till vänster');G.sistP=null;G.drar=true;if(v==='sas'||v==='ost')pensla(x,y);else if(G.p.top.length<40){G.p.top.push([v,x-BX,y-BY,random()*6]);pip(300+random()*60,.05,.05)}}}
const tips=t=>{G.tips=t;G.tipsT=2.6}
function tryck(v){
 if(v==='kor'){G.start=false;nyGast();tips('Välj tomatsåsen och dra över degen')}
 else if(v==='stang')stang();else if(v==='sluta')avsluta()
 else if(v==='kasta')G.p=nytt()
 else if(v==='ugn'){const i=G.ugn.findIndex(q=>!q);if(i<0)return;G.ugn[i]=G.p;G.p=nytt();pip(180,.3,.06,'sawtooth',90)}}
function avsluta(){if(G.slut)return;if(G.start)return stang();G.slut=true;if(G.kr>rekord){rekord=G.kr;G.nyttRekord=true;try{localStorage.setItem('kvd.pizza',String(rekord))}catch{}}pip(520,.4,.07,'triangle',260)}
function steg(dt){
 if(G.start||G.slut)return;G.tid-=dt;const u=1-G.tid/PASS;if((G.nasta-=dt)<=0&&G.tid>22){nyGast();G.nasta=PAUS[0]+(PAUS[1]-PAUS[0])*u}if(!G.kunder.some(Boolean)&&G.nasta>3&&G.tid>22)G.nasta=3
 for(let i=0;i<PLATSER;i++){const k=G.kunder[i];if(!k)continue;if(k.sagt){if((k.bort-=dt)<=0)G.kunder[i]=null}else if((k.tid-=dt)<=0){k.sagt='Nej, nu går jag någon annanstans!';k.nojd=-1;k.bort=2.2;G.gick++;pip(180,.3,.07,'sawtooth',110)}}
 G.ugn.forEach((q,i)=>{if(!q)return;const f=q.bak;q.bak+=dt/UGN;if(f<KLAR[0]&&q.bak>=KLAR[0])pip(1240,.2,.07,'sine');if(q.bak>BRAND){G.ugn[i]=null;flyt('Den brann upp!',913,420+i*178,'#ff9a7a');pip(140,.4,.08,'sawtooth',60)}})
 if(G.tips&&(G.tipsT-=dt)<=0)G.tips='';G.flyt=G.flyt.filter(q=>(q.t-=dt)>0)
 if(G.tid<=0||G.tid<20&&G.tid>0&&!G.kunder.some(Boolean)&&G.tid<=22)avsluta()}
function bild(nu){if(!G)return;const dt=min(.1,(nu-sist)/1000||0);sist=nu;if(A.dod?.()){G.kr=0;return stang()}knappar=[];steg(dt);matt();rita(nu/1000);cv.style.cursor=!G.start&&!G.slut&&G.mus&&hypot(G.mus[0]-BX,G.mus[1]-BY)<R?'none':'pointer';raf=requestAnimationFrame(bild)}
function matt(){const q=min(2,devicePixelRatio||1),w=round(innerWidth*q),h=round(innerHeight*q);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}skala=min(w/1280,h/720);ox=(w-1280*skala)/2;oy=(h-720*skala)/2}
const till=e=>{const q=cv.width/innerWidth;return [(e.clientX*q-ox)/skala,(e.clientY*q-oy)/skala]}
function tang(e){if(!G)return;if(/^(F\d+|Tab)$/.test(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(e.type!=='keydown'||e.repeat)return;if(e.code==='Escape')return G.slut?stang():avsluta();const n=/^(?:Digit|Numpad)([1-8])$/.exec(e.code);if(n&&!G.start&&!G.slut)G.verktyg=n[1]-1;if((e.code==='Enter'||e.code==='Space'))tryck(G.start?'kor':G.slut?'stang':G.p.penslar.length?'ugn':'')}
function bygg(){
 cv=document.createElement('canvas');cv.id='pizzajobb';cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:58;touch-action:none;user-select:none';c=cv.getContext('2d')
 cv.addEventListener('pointerdown',e=>{if(!G)return;e.preventDefault();e.stopPropagation();cv.setPointerCapture?.(e.pointerId);G.mus=till(e);ner(...G.mus)});cv.addEventListener('pointermove',e=>{if(!G)return;G.mus=till(e);if(G.drar)pensla(...G.mus)})
 for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,()=>{if(G)G.drar=false});for(const n of ['keydown','keyup'])addEventListener(n,tang,true)}
function stang(){const kr=G?.kr||0;cancelAnimationFrame(raf);G=null;cv.remove();A.fri();klart?.(kr);klart=null}
export const PIZZA=globalThis.KVPIZZA={init(a){A=a},get pa(){return !!G},
 borja(klar){if(G)return;if(!cv)bygg();klart=klar;G={start:true,slut:false,tid:PASS,nasta:PAUS[0],nr:0,kunder:[null,null,null],p:nytt(),ugn:[null,null],bricka:[],valdBricka:-1,verktyg:0,kr:0,dricks:0,ut:[],gick:0,flyt:[],mus:null,drar:false,tips:'',tipsT:0};A.P.casino=true;A.P.vx=A.P.vz=0;A.las();document.body.append(cv);sist=performance.now();raf=requestAnimationFrame(bild)},
 _:{get G(){return G},betyg,ner,pensla,stang,tryck,CELL}}
