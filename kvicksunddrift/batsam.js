// William 0.220: Båt-Sams baksida, gjord om från grunden: en ren asfaltsplan med numrerade platser för båtsläpen, betongramp med räfflor,
// port med skylt, jetski-hyra, spolplatta, belysning och livboj. Släpen själva finns i battrailer.js, båtarna i batar.js.
export const PLAN=[[-138,-1285],[-104,-1285],[-104,-1249],[-119,-1243.6],[-138,-1243.6]]
// det man inte kan köra igenom: [x,z,längd,bredd,a]
export const FAST=[[-101.6,-1262,3.6,4.2,0],[-140.6,-1277.6,.4,.4,0],[-125.4,-1277.6,.4,.4,0],[-105,-1247.2,.5,.5,0],[-139.6,-1266,.35,.35,0],[-103.4,-1280.5,1.2,3.4,0]]
// William 0.236: båtupplaget och platserna framför butiken. Varje båt står på ett riktigt släp som går att koppla (battrailer.js).
// Raderna står rygg mot rygg med en körgång mellan dragen: [z, första x, antal, nos (1 = söderut, -1 = norrut), sorterna i tur och ordning]
export const UPPLAG=[]
{const M=['liten','liten','eka','liten','jetski','liten'],S=['stor','liten','segel','liten','stor','liten','segel','eka']
 const rad=(z,x,n,nos,typer,lut=.0693)=>{for(let i=0;i<n;i++)UPPLAG.push([typer[i%typer.length],x+i*3.93,z+i*3.93*lut,nos*1.64])}
 rad(-1295,-216,12,1,M);rad(-1279.4,-207.8,8,-1,M);rad(-1272.2,-208.8,8,1,['liten','eka','liten','liten']);rad(-1255.3,-226,16,-1,M);rad(-1245.6,-227,14,1,S)
 rad(-1283,-162,6,1,M);rad(-1280.3,-122.7,2,1,['liten'])
 rad(-1424.3,-207.8,6,1,['liten','jetski','liten','eka'],-.0716);rad(-1408.3,-206.8,6,-1,['liten','eka','liten','liten','jetski','liten'],-.0716)}
export function batsam({frame,box,beam,H,PLATSER}){
 const INK=0x22303a,VIT=0xf6f4ec,BLA=0x124670,ROD=0xc93a2c,GUL=0xf0b43a,STAL=0x8f989c
 // rampen: betong med räfflor och en låg kant på sidorna
 for(let z=-1250;z<-1235;z+=.62)beam(-133,z,0,0,0,.075,7.6,.05,.13,0x8d8b82)
 for(const k of [-1,1])for(let n=0;n<6;n++){const x=-133+k*4.2,z=-1249+n*2.4;box(x,H(x,z)+.14,z,.28,.3,2.36,n%2?VIT:GUL)}
 for(const k of [-1,1])for(let n=0;n<3;n++){const x=-133+k*4.6,z=-1233+n*4.9;box(x,.34,z,.17,1.6,.17,INK);box(x,1,z,.28,.52,.28,k>0?0x19cd86:0xeb5338);box(x,1.28,z,.28,.09,.28,VIT)}
 for(const k of [-1,1])for(let n=0;n<5;n++)beam(-133,-1272,Math.PI/2,n*4.4,k*2.4,.074,2.4,.033,.13,0xf9ebb4)
 // porten in till rampen
 {const m=frame(-133,-1277.6,0);for(const k of [-1,1]){m.b(k*7.6,0,2.6,.3,5.2,.3,INK);m.b(k*7.6,0,.25,.6,.5,.6,0x9a978c)}
  m.b(0,0,5.1,15.5,.16,.2,INK);for(const k of [-1,1])m.sign('BÅT-SAM  ·  RAMP OCH SLÄP',0,k*.13,4.45,10.6,1.05,k>0?0:2,'#124670','#ffffff')}
 // platserna för släpen: vita linjer och nummer
 PLATSER.filter(p=>p[1]>-120&&p[2]>-1279).forEach(([typ,x,z,a],i)=>{const L={stor:9.4,segel:8.8,liten:6.4,eka:4.3,jetski:3.3}[typ],W={stor:2.1,segel:2.05,liten:1.8,eka:1.5,jetski:1.35}[typ];for(const k of [-1,1])beam(x,z,a,0,k*W,.08,L+1.2,.03,.1,VIT);beam(x,z,a,-L/2-.6,0,.08,.1,.03,W*2,VIT)})
 // jetski-hyran: ett litet randigt hus med disk, västar på en ställning och flaggor
 {const m=frame(-101.6,-1262,Math.PI);m.b(0,0,1.25,3.6,2.5,4.2,0xf4efe0);for(let i=-2;i<=2;i++)m.b(1.82,i*.84,1.25,.04,2.5,.42,i%2?ROD:0xf4efe0);m.b(.2,0,2.62,4.6,.16,4.9,ROD);m.b(1.86,0,1.55,.06,1.1,2.4,0x223a48);m.b(2.05,0,1,.5,.1,2.8,0xb98a5c)
  m.sign('JETSKI',2.55,0,3.2,3.4,.9,1,'#c93a2c','#ffffff');m.b(2.4,0,2.86,.1,.5,3.2,INK)
  for(const k of [-1,1])m.b(2.1,k*2.9,1.1,.07,2.2,.07,INK);m.b(2.1,2.9,2.1,.07,.07,1.6,INK);for(let i=0;i<4;i++)m.b(2.1,2.3+i*.4,1.7,.16,.6,.32,[ROD,GUL,0x2b7fbf,0x3aa35b][i])}
 for(const [x,z,c] of [[-104.6,-1254.6,ROD],[-104.6,-1269.6,0x2b7fbf]]){box(x,H(x,z)+1.7,z,.06,3.4,.06,STAL);box(x,H(x,z)+2.3,z+.33,.03,2,.6,c);box(x,H(x,z)+2.3,z+.33,.035,.35,.6,VIT)}
 // spolplattan med stolpe och slang
 {const m=frame(-105,-1247.2,0);m.b(0,0,.7,.3,1.4,.3,0x2b7fbf);m.b(0,.17,1.05,.18,.26,.05,VIT);m.b(-.2,0,.55,.12,.5,.5,INK);m.sign('SPOLA AV BÅTEN',0,.02,1.75,1.7,.36,1,'#124670','#ffffff');m.sign('SPOLA AV BÅTEN',0,-.02,1.75,1.7,.36,3,'#124670','#ffffff')}
 // livbojen vid huset och en hylla med bojar och fendrar
 {const x=-139.6,z=-1266,y=H(x,z);box(x,y+.9,z,.12,1.8,.12,VIT);for(let i=0;i<10;i++){const a=i*Math.PI/5;box(x+.09,y+1.45+Math.sin(a)*.3,z+Math.cos(a)*.3,.1,.17,.17,i%5<3?ROD:VIT)}}
 {const m=frame(-103.4,-1280.5,0);for(const h of [.4,1.1,1.8])m.b(0,0,h,1.1,.07,3.4,0x9b7446);for(const k of [-1,1])for(const f of [-1,1])m.b(f*.5,k*1.65,.95,.08,1.9,.08,INK);for(let i=0;i<5;i++){m.s(0,-1.3+i*.65,.68,.5,.5,.5,[ROD,GUL,VIT][i%3]);m.b(0,-1.3+i*.65,1.38,.7,.44,.3,[0x2b7fbf,VIT,INK][i%3])}}
}
