// William 0.239: Navet och Azitas Salong är riktiga rum i det långa huset vid stationen (huset av sort 21). Man öppnar dörren (E) och går in.
// platser.js bygger rummen (butiker), world.js ritar huset runt om (hålet är RUM här nere), life.js ställer dit personalen och figuren man
// klär på (butikFigur), world.js filmar (butikKamera) och game.js öppnar menyerna (BUTIK.label, dress och salon).
// f = längs huset (åt höger när man står i butiken och tittar inåt huset är f = -), r = inåt, gatan ligger åt minus r. h = uppåt från golvet.
const {cos,sin,hypot,PI,atan2,max,min,abs}=Math
export const GOLV=.36,RUM={f0:-15,f1:5.1,r1:1.75,h:3.16,mitt:-6.2}   // rummens hål i huset: från gaveln till Navets högra vägg, r1 = väggen längst in
const HUS=[96.1,-56.5,1.479,30.2,8.35]
export const at=(f,r)=>[HUS[0]+cos(HUS[2])*f-sin(HUS[2])*r,HUS[1]+sin(HUS[2])*f+cos(HUS[2])*r]
const lokal=(x,z)=>{const u=x-HUS[0],v=z-HUS[1],c=cos(HUS[2]),s=sin(HUS[2]);return [u*c+v*s,v*c-u*s]}
// ställen på Navet: del = numret i fields i game.js (0 tröja, 1 byxor, 2 skor, 3 keps). f = mitten av stället
const STALL=[{del:0,f:-4.2,n:'tröjstället',skylt:'TRÖJOR'},{del:1,f:-1.1,n:'byxstället',skylt:'BYXOR'},{del:2,f:1.8,n:'skostället',skylt:'SKOR'},{del:3,f:4.1,n:'kepsstället',skylt:'KEPSAR'}]
const STOL=[-12.9,-10.4,-7.9],STOLR=.35
const FARG=[0xe3dfd1,0xb5462e,0x35598c,0x3f7d4e,0xe0b03c,0x5c4a86,0x23262b,0xd9759a]
export const BUTIK={
 // var man står: {typ:'navet',del} eller {typ:'azitas',i}
 har(P){if(!P.park||P.doorSeq||P.shop||P.level>1)return null
  const [f,r]=lokal(P.x,P.z);if(f<RUM.f0||f>RUM.f1||r>RUM.r1||r<-4.1)return null
  if(f>RUM.mitt){if(r<-.9)return null;let b=null;for(const s of STALL)if(abs(f-s.f)<1.35&&(!b||abs(f-s.f)<abs(f-b.f)))b=s;return b&&{typ:'navet',del:b.del,s:b}}
  let b=-1;STOL.forEach((s,i)=>{if(hypot(f-s,r-STOLR)<1.5&&(b<0||abs(f-s)<abs(f-STOL[b])))b=i});return b<0?null:{typ:'azitas',i:b}},
 label(P){const q=BUTIK.har(P);return !q?'':q.typ==='navet'?'Välj från '+q.s.n:'Sätt dig i frisörstolen'},
 inne(x,z){const [f,r]=lokal(x,z);return f>RUM.f0&&f<RUM.f1&&r<RUM.r1&&r>-4.1?f>RUM.mitt?'navet':'azitas':''},
 // ställ spelaren rätt när menyn öppnas. zoom: vad kameran tittar på (se SIKTE)
 borja(P,q){P.hemPlats=[P.x,P.z,P.a];P.vx=P.vz=P.walkV=P.sideV=0
  if(q.typ==='navet'){const [x,z]=at(q.s.f,-.25);P.shopAt={x,z,mot:HUS[2]-PI/2,sikte:['troja','byxor','skor','huvud'][q.del],sitt:false};P.x=x;P.z=z}
  else{const [x,z]=at(STOL[q.i],STOLR);P.shopAt={x,z,mot:HUS[2]+PI/2,sikte:'huvud',sitt:true,i:q.i};P.x=x;P.z=z}
  P.a=P.shopAt.mot},
 // Azitas flikar: frisyren sitter man i stolen för, resten står man upp för
 flik(P,f){const s=P.shopAt;if(!s||s.i==null)return;const sitt=f==='fris',[x,z]=sitt?at(STOL[s.i],STOLR):at(min(-8.6,max(-12.2,STOL[s.i])),-.6);Object.assign(s,{x,z,sitt,mot:HUS[2]+(sitt?PI/2:-PI/2),sikte:sitt?'huvud':'hela'});P.x=x;P.z=z;P.a=s.mot
  P.emote=sitt?{id:6,t0:performance.now()}:null},
 sluta(P){if(!P.shopAt)return;P.shopAt=null;P.emote=null;if(P.hemPlats)[P.x,P.z,P.a]=P.hemPlats;P.hemPlats=null;P.walkV=P.sideV=0},
 y:0,at
}
// avstånd, höjd (meter över golvet) att titta på, synfält
const SIKTE={troja:[1.75,1.28,38],byxor:[1.9,.62,38],skor:[1.35,.16,40],huvud:[1.12,1.62,36],hela:[2.75,.95,46]}
let mjuk=null
export function butikKamera(cam,P,dt,T){
 const s=P.shopAt,[d,h0,fov]=SIKTE[s.sikte]||SIKTE.hela,k=P.langd||1,h=h0*k-(s.sitt?.43:0),dx=cos(s.mot),dz=sin(s.mot),far=max(d,d*.86/cam.aspect)*(s.sikte==='hela'?k:1)
 const ut=.43*far*cam.aspect*Math.tan(fov*PI/360),rx=-(-dz),rz=-dx   // höger sett från kameran, som tittar mot -d
 const y=BUTIK.y,m=[s.x+dx*far-rx*ut,y+h+(s.sikte==='skor'?.5:s.sikte==='byxor'?.35:.08),s.z+dz*far-rz*ut,s.x-rx*ut,y+h,s.z-rz*ut,fov]
 if(!mjuk||mjuk.s!==s)mjuk={s,v:m.slice()};const q=1-Math.exp(-dt*7);m.forEach((v,i)=>mjuk.v[i]+=(v-mjuk.v[i])*q)
 cam.position.set(mjuk.v[0],mjuk.v[1],mjuk.v[2]);cam.lookAt(mjuk.v[3],mjuk.v[4],mjuk.v[5]);cam.fov=mjuk.v[6]
}
// personalen: life.js skapar figurerna. Azita går mellan stolen och disken, den på Navet står i kassan
export function butikFolk({person,slump,pose,speak,klipp}){
 const A=slump(person(41,false,true),41),N=slump(person(23,false,true),23);let forra='',svar=0
 return (P,t)=>{
  const nara=hypot(P.x-HUS[0],P.z-HUS[1])<60;A.g.visible=N.g.visible=nara;if(!nara)return
  const s=P.shopAt,klipper=s?.sitt,i=klipper?s.i:1,[ax,az]=klipper?at(STOL[i]+.62,-.12):at(-7,-1.9),av=klipper?atan2(s.x-ax,s.z-az):PI/2-(HUS[2]+PI)
  pose(A,ax,az,BUTIK.y,av,0,0,0);if(klipper)for(const [arm,k,e] of A.arms){arm.rotation.x=-1.25-.1*sin(t*5+k);e.rotation.x=-.75+.15*sin(t*6+k)}
  const [nx,nz]=at(4.45,-2.6);pose(N,nx,nz,BUTIK.y,PI/2-(HUS[2]+PI),0,0,0)
  const inne=BUTIK.inne(P.x,P.z);if(inne!==forra){if(inne&&P.park&&t>svar){svar=t+12;speak(inne==='navet'?N:A,inne==='navet'?'Hej och välkommen! Kolla runt vid ställen.':'Hej hej! Slå dig ner i stolen, så fixar vi till dig.',4200)}forra=inne}}
}

export function butiker(D,{site,heightAt,labels}){
 const h=D.houses.find(o=>o[5]===21);if(!h)return
 h.open=true
 const [x,z,a,L,W]=HUS,y0=heightAt(D,x,z)+GOLV,S=site(x,z,a,y0,D),{b,cyl,wall,door,pad,room,light,sign,solid,glass,glow}=S,{f0,f1,r1,mitt}=RUM
 BUTIK.y=y0
 const H=RUM.h-GOLV,FR=-W/2+.1,SV=0x23262b,VIT=0xf3efe6,MASS=0xc9a063,KROM=0xc9ccd0
 // resten av huset är massivt: baksidan, delen till höger och gaveln
 solid((-L/2+f1)/2,(r1+W/2)/2,f1+L/2,W/2-r1);solid((f1+L/2)/2,0,L/2-f1,W);solid(-L/2+.05,0,.1,W)
 // golv, trappsteg utanför dörrarna och tak
 for(const [u,v,c] of [[f0,mitt,0xe7ddd6],[mitt,f1,0xa9805a]]){b((u+v)/2,(FR+r1)/2,-.03,v-u,.07,r1-FR,c);b((u+v)/2,(FR+r1)/2,H-.02,v-u,.05,r1-FR,0xfaf8f3);pad((u+v)/2,(-W/2+r1)/2,v-u,r1+W/2,0);room((u+v)/2,(FR+r1)/2,v-u-.3,r1-FR-.3)}
 for(let f=mitt+.4;f<f1;f+=.42)b(f,(FR+r1)/2,.007,.014,.004,r1-FR,0x8d6946)
 for(let f=f0;f<mitt;f+=.8)b(f,(FR+r1)/2,.007,.014,.004,r1-FR,0xcbbdb4);for(let r=FR;r<r1;r+=.8)b((f0+mitt)/2,r,.007,mitt-f0,.004,.014,0xcbbdb4)
 for(const [f,w] of [[-10.55,1.9],[-.35,1.9]]){const g=S.ground(f,-W/2-.75),t=min(-.04,g/2);b(f,-W/2-.42,t-.2,w,.4,.85,0x9d9790);pad(f,-W/2-.42,w,.86,t);if(g<-.3)pad(f,-W/2-1.1,w,.6,g*.75)}
 // skyltfönster och dörrar mot gatan
 wall(mitt,FR,f1,FR,H,0x213d39,[[-5.5,-1.75,.35,2.5],[-1.05,.35,0,2.25,'dorr'],[1.05,4.7,.35,2.5]],VIT,-1,.2,0xffefd7)
 wall(f0,FR,mitt,FR,H,0x272d36,[[-14.2,-11.75,.35,2.5],[-11.25,-9.85,0,2.25,'dorr'],[-9.35,-6.9,.35,2.5]],0xf6ebe4,-1,.2,0xffe2c4)
 door(-1.05,FR,true,1.4,2.2,0x173a34,1,MASS,'glas');door(-11.25,FR,true,1.4,2.2,0x3a2835,1,MASS,'glas')
 // innerväggar
 b(mitt,(FR+r1)/2,H/2,.16,H,r1-FR,VIT);solid(mitt,(FR+r1)/2,.2,r1-FR)
 b((mitt+f1)/2,r1-.03,H/2,f1-mitt,H,.06,0xe9e2d2);b((f0+mitt)/2,r1-.03,H/2,mitt-f0,H,.06,0xf1dfd8);b(f0+.03,(FR+r1)/2,H/2,.06,H,r1-FR,0xf1dfd8);b(f1-.03,(FR+r1)/2,H/2,.06,H,r1-FR,0xe9e2d2)
 for(const [u,v] of [[f0,mitt],[mitt,f1]])b((u+v)/2,r1-.08,.06,v-u,.12,.04,0xffffff)
 // ---- NAVET: ett ställ per plagg längs väggen
 const skylt=(t,f)=>{b(f,r1-.09,2.42,1.7,.36,.05,0x163a34);sign(t,f,r1-.125,2.42,1.6,.3,2,'#163a34','#fff1d2')}
 const galge=(f,h,c,byxa)=>{b(f,r1-.55,h+.03,.02,.06,.02,KROM);if(byxa){for(const k of [-1,1])b(f,r1-.55+k*.09,h-.42,.07,.78,.15,c);b(f,r1-.55,h-.04,.075,.1,.34,c)}
  else{b(f,r1-.55,h-.34,.08,.6,.44,c);for(const k of [-1,1])b(f,r1-.55+k*.27,h-.16,.075,.26,.16,c,k*.5)}}
 for(const [i,s] of STALL.entries()){skylt(s.skylt,s.f)
  if(i<2){for(const k of [-1,1]){b(s.f+k*1.15,r1-.55,.85,.05,1.7,.05,SV);b(s.f+k*1.15,r1-.55,.03,.08,.06,.6,SV)}b(s.f,r1-.55,1.69,2.35,.045,.045,KROM);b(s.f,r1-.55,.14,2.3,.03,.03,SV);solid(s.f,r1-.5,2.4,.75)
   for(let k=0;k<11;k++)galge(s.f-1+k*.2,1.66,FARG[(k*3+i*2)%8],i===1)
  }else{const w=i===2?2.2:1.5;for(let q=0;q<4;q++){b(s.f,r1-.3,.35+q*.48,w,.04,.42,MASS)
    for(let k=0,n=i===2?5:3;k<n;k++){const f=s.f-w/2+(k+.5)*w/n,c=FARG[(k*2+q*3+i)%8],y=.37+q*.48
     if(i===2)for(const e of [-.07,.07]){b(f+e,r1-.32,y+.05,.095,.09,.28,c);b(f+e,r1-.26,y+.12,.095,.08,.13,c);b(f+e,r1-.32,y+.012,.105,.025,.3,0xffffff)}
     else{S.s(f,r1-.3,y+.09,.25,.2,.26,c);b(f,r1-.5,y+.05,.2,.02,.17,c)}}}
   for(const k of [-1,1])b(s.f+k*w/2,r1-.3,.95,.04,1.9,.42,0x8d6946);solid(s.f,r1-.28,w+.05,.5)}}
 // speglar, kassan, en skyltdocka i varje fönster och en matta
 for(const f of [-2.62,.32]){b(f,r1-.09,1.2,.46,1.7,.04,MASS);b(f,r1-.115,1.2,.38,1.62,.02,0xb9d3da)}
 b(3.7,-2.6,.5,.6,1,1.9,0x8d6946);b(3.7,-2.6,1.02,.7,.05,2,VIT);solid(3.7,-2.6,.7,2);b(3.75,-2.2,1.16,.3,.24,.34,SV);b(3.68,-2.2,1.32,.04,.26,.36,SV)
 for(const [f,c,d,s] of [[-4.7,0xc5714c,0x35598c,0],[-2.6,0xf5ebd2,0x23262b,1],[1.8,0x3f7d4e,0xc9a063,0]]){b(f,-3.55,.05,.7,.1,.7,0xffffff);solid(f,-3.55,.6,.6);for(const k of [-1,1])b(f+k*.1,-3.55,.52,.15,.85,.17,d);b(f,-3.55,1.2,.42,.56,.24,c);for(const k of [-1,1])b(f+k*.27,-3.55,1.18,.12,.6,.15,c);S.s(f,-3.55,1.64,.25,.3,.26,0xe9e2d8);if(s)b(f,-3.55,1.79,.28,.06,.3,c)}
 b(-.35,-2.4,.012,1.7,.012,2.2,0x163a34);b(-.35,-2.4,.016,1.5,.012,2,0xc5714c)
 cyl(-.6,-.95,.35,.3,.05,MASS);cyl(-.6,-.95,.17,.05,.34,SV);solid(-.6,-.95,.4,.4)
 // ---- AZITAS: tre stolar framför var sin spegel
 for(const [i,f] of STOL.entries()){
  cyl(f,STOLR,.03,.3,.05,KROM);cyl(f,STOLR,.22,.06,.36,KROM);b(f,STOLR,.43,.56,.1,.54,0x2a2a2e);b(f,STOLR-.3,.78,.54,.66,.1,0x2a2a2e);b(f,STOLR-.33,1.2,.3,.16,.08,0x2a2a2e);for(const k of [-1,1])b(f+k*.33,STOLR-.02,.66,.07,.06,.46,0x2a2a2e);b(f,STOLR+.42,.16,.4,.04,.2,KROM)
  solid(f,STOLR,.45,.45)
  b(f,r1-.09,1.42,1.16,1.4,.05,MASS);b(f,r1-.125,1.42,1.06,1.3,.02,0xb9d3da);for(const k of [-1,1])for(let q=0;q<5;q++)glow(f+k*.54,r1-.14,.9+q*.26,.06,.06,.04,0xfff3cf)
  b(f,r1-.2,.66,1.3,.05,.36,VIT);solid(f,r1-.18,1.3,.34)
  for(let q=0;q<4;q++)cyl(f-.45+q*.13,r1-.16,.77,.035,.17,[0xe46aa5,0x2f6fd0,0xffffff,0xd6b04a][(q+i)%4]);b(f+.35,r1-.2,.7,.2,.03,.1,SV)}
 // disken, solglasögonen, väntsoffan och en växt
 b(-7.2,-2.7,.5,1.2,1,.5,0x724451);b(-7.2,-2.7,1.02,1.3,.05,.6,VIT);solid(-7.2,-2.7,1.3,.6);b(-7,-2.7,1.15,.3,.22,.03,SV)
 b(-14.6,-1.9,.75,.35,1.5,.9,VIT);for(let q=0;q<4;q++)for(const k of [-.25,.1]){b(-14.41,-1.9+k,.5+q*.28,.02,.06,.09,SV);b(-14.41,-1.9+k+.13,.5+q*.28,.02,.06,.09,SV)}solid(-14.6,-1.9,.4,.95);sign('SOLGLASÖGON',-14.4,-1.9,1.38,.8,.14,1,'#724451','#ffe2c4')
 b(-13.1,-3.55,.25,1.9,.3,.6,0xa8576b);b(-13.1,-3.82,.55,1.9,.5,.12,0xa8576b);solid(-13.1,-3.6,1.9,.65)
 cyl(-6.7,-3.6,.2,.18,.4,0x33363b);S.s(-6.7,-3.6,.85,.6,.95,.6,0x4b7a45);solid(-6.7,-3.6,.4,.4)
 sign('AZITAS',(f0+mitt)/2,r1-.08,2.48,1.6,.42,2,'#372835','#ffe2c4')
 // lampor
 for(const f of [-13,-10.5,-8,-4.6,-1.2,2.6]){for(const r of [-2.4,.1]){b(f,r,H-.06,1.3,.05,.2,0xe5e2da);glow(f,r,H-.095,1.2,.02,.14,0xfffaf0)}}
 light(-10.5,-1,2.3,0xffe9d2,1.1);light(-.6,-1,2.3,0xffefd8,1.1)
}
