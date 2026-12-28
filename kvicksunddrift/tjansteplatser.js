// William 0.169: platserna där man startar taxi- och lastbilsuppdragen.
// akeri(D,K): Olles åkeri vid Tumbovägen (byggnaden och gården). taxistation(D,K): taxistationen i Kvicksund.
// Båda körs i platser.js. Punkterna som jobb.js och world.js behöver räknas ut här, så att allt flyttar med om platsen flyttas.
import {heightAt} from './terrain.js'
const {PI,sin,cos,min,max}=Math
const punkt=([x,z,a])=>(f,r)=>[x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r]

// ---------------------------------------------------------------- Olles åkeri. f = från hallen ut på gården, r = från riksvägen inåt
const A=[425.26,325.43,-2.5713],ap=punkt(A),SPAR=[23.5,28.1,32.7,37.3,41.9,46.5]   // William 0.181: sex platser
export const OLLESLAP=SPAR.map(f=>[...ap(f,1.5),A[2]+PI/2])   // släpens kopplingar (x, z, riktning)
export const AKERI={namn:'Olles åkeri',x:ap(28,10)[0],z:ap(28,10)[1],start:ap(18.2,-6.6),egen:[...ap(24,20),A[2]],
 ute:SPAR.map(f=>[...ap(f,10.5),A[2]+PI/2]),   // här ställs dragbilen, mitt framför släpet
 pa:(x,z)=>{const dx=x-A[0],dz=z-A[1],f=dx*cos(A[2])+dz*sin(A[2]),r=dz*cos(A[2])-dx*sin(A[2]);return f>15&&f<56&&r>-16&&r<30}}
// ---------------------------------------------------------------- taxistationen. f = längs infarten från vägen, r = höger
const B=[673.14,642.25,.77],bp=punkt(B)
export const TAXI={namn:'Taxistationen i Kvicksund',x:bp(4,0)[0],z:bp(4,0)[1],start:bp(10,2.6),egen:[...bp(18.5,-7.6),B[2]+PI/2],ute:[9.5,14,18.5].map(f=>[...bp(f,-7.6),B[2]+PI/2])}

// mark som följer backen: rutor på höjden över marken
function matta(D,K,S,f0,f1,r0,r1,h,c,st=2){
 const H=(f,r)=>{const [x,z]=S.P(f,r);return [x,heightAt(D,x,z)+h,z]},p=[],n=Math.ceil((f1-f0)/st),m=Math.ceil((r1-r0)/st)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=f0+(f1-f0)*i/n,b=f0+(f1-f0)*(i+1)/n,u=r0+(r1-r0)*j/m,v=r0+(r1-r0)*(j+1)/m
  p.push(...H(a,u),...H(a,v),...H(b,v),...H(a,u),...H(b,v),...H(b,u))}
 K.POLY.push([c,p])
}
const bort=(D,l)=>{for(const h of D.houses)if(l.some(([x,z])=>Math.abs(h[0]-x)<.2&&Math.abs(h[1]-z)<.2))h.gone=true}
const ram=(S,f0,f1,r0,r1)=>[[f0,r0],[f1,r0],[f1,r1],[f0,r1]].map(q=>S.P(...q))

export function akeri(D,K){
 bort(D,[[425.26,325.43],[417.84,285.83],[391.87,313.14],[440.81,296.54]])
 // William 0.181: huset står i backen i stället för att sväva: hallen och delen mot gården har var sin golvhöjd, och grunden går ner i marken
 const [x,z,a]=A,mark=l=>l.map(q=>heightAt(D,...ap(...q))),Y0=Math.max(...mark([[16.8,0],[16.8,-3]]))+.1,S=K.site(x,z,a,Y0,D),HALL=K.site(x,z,a,Math.max(...mark([[-3.4,13.4]]))+.05,D),{b,cyl,solid,sign,roof,win,glow,light}=S
 AKERI.tavla=[...S.P(11.4,9.12),heightAt(D,...ap(11.4,9.4))+1.95,-a]
 const PLAT=0xd9dcdd,RAND=0xb9bec1,SVART=0x1f2226,BLA=0x123f6b,GUL=0xffd12e,GOLV=0x8d8f90,G=(f,r,h=0)=>S.ground(f,r,h)
 K.GLANTOR.push(ram(S,-20,58,-20,32))
 K.zon(x,z,520,()=>{
  matta(D,K,S,16.4,56,-15,28,.05,0x9b958a);matta(D,K,S,17,50.5,-12.5,8,.085,0x6d7073);matta(D,K,S,-17,16.4,13,17,.05,0x9b958a)
  // stora hallen: låg gavel mot riksvägen, liggande plåt, svarta lister och åkeriets blågula band runt om
  {const {b,cyl,solid,sign,roof,win}=HALL;b(-5,0,-1.2,22,2.4,26,0x6f7376);b(-5,0,3.1,22,6.2,26,PLAT);solid(-5,0,22,26)
  for(let h=.5;h<6;h+=.5){for(const s of [-1,1])b(-5,s*13.015,h,22,.035,.03,RAND);b(-16.015,0,h,.03,.035,26,RAND);b(6.015,0,h,.03,.035,26,RAND)}
  roof(-5,0,6.2,27,23.2,1.9,0,0,0x2b2e33,PLAT,PI/2)
  for(const s of [-1,1]){for(const k of [-1,1]){const w=11.65;b(-5+k*w/2,s*13.45,7.18,w*1.02,.34,.12,SVART,0,k*-.162)}b(-5,s*13.02,4.62,22.1,.62,.05,BLA);b(-5,s*13.03,4.22,22.1,.14,.05,GUL)}
  b(-16.03,0,4.62,.05,.62,26.1,BLA);b(-16.04,0,4.22,.05,.14,26.1,GUL);b(6.03,0,5.7,.05,.5,26.1,BLA)
  for(const s of [-1,1])for(const f of [-16,6])b(f,s*13,3.1,.2,6.2,.2,SVART)
  // gavelfönstret, dörren och fönstren mot riksvägen
  b(-5,-13.05,6.9,1.6,.8,.06,0x30363c);b(-9.4,-13.06,1.05,1.0,2.1,.08,0x5b6065);b(-9.4,-13.1,1.5,.5,.6,.04,0x8fb0c0);win(false,-13,-12,1.1,2.1,1.4,-1);win(false,-13,2,1.1,2.1,1.6,-1)
  sign('OLLES ÅKERI',-4,-13.12,5.6,8.6,1.35,2,'#123f6b','#ffd12e')
  // portarna i gaveln inåt
  for(const f of [-11,-3.4]){b(f,13.06,2.15,4.4,4.3,.1,0xe8e9e8);for(let h=.55;h<4.2;h+=.55)b(f,13.12,h,4.3,.03,.02,0xb4b8ba);b(f,13.13,2.45,3.4,.36,.03,0x57707e);for(const s of [-1,1]){b(f+s*2.3,13.2,2.2,.16,4.4,.2,GUL);cyl(f+s*2.45,13.7,.5,.1,1,GUL)}}
  sign('OLLES ÅKERI',-5,13.14,5.5,7.4,1.15,0,'#123f6b','#ffd12e')
  // trappan till dörren mot riksvägen, och ventilerna på taket
  for(let i=0;i<5;i++)b(-9.4,-13.35-i*.3,-.1-i*.2-.6,1.7,1.2,.32,0x8d8f90)
  for(const [f,r] of [[-9,-6],[-1,5],[-8,7]]){cyl(f,r,7.9,.32,1,0x8b9196);cyl(f,r,8.45,.45,.12,SVART)}}
  // låga delen mot gården: två portar, kontoret och skylten
  b(11.2,0,2.45,10.4,4.9,18,PLAT);b(11.2,0,-1,10.4,2,18,0x6f7376);solid(11.2,0,10.4,18);b(11.25,0,5.02,10.7,.26,18.4,SVART);b(11.2,0,5.17,10.1,.06,17.8,0x2b2e33)
  for(let h=.5;h<4.8;h+=.5){b(16.415,0,h,.03,.035,18,RAND);for(const s of [-1,1])b(11.2,s*9.015,h,10.4,.035,.03,RAND)}
  b(16.43,0,4.6,.05,.42,18.05,BLA);b(16.44,0,4.34,.05,.1,18.05,GUL);for(const s of [-1,1])b(11.2,s*9.03,4.6,10.4,.42,.05,BLA)
  for(const [i,r] of [-1.2,4.9].entries()){b(16.46,r,2.05,.1,4.1,4.2,0xe8e9e8);for(let h=.5;h<4;h+=.5)b(16.52,r,h,.02,.03,4.1,0xb4b8ba);b(16.53,r,2.3,.03,.34,3.2,0x57707e);for(const s of [-1,1]){b(16.55,r+s*2.2,2.1,.2,4.2,.16,GUL);cyl(17.1,r+s*2.35,G(17.1,r+s*2.35,.5),.1,1,GUL)}
   sign(String(i+1),16.57,r+1.55,3.65,.55,.55,1,'#123f6b','#ffffff')}
  b(16.47,-6.6,1.1,.1,2.2,1.1,0x24282d);b(16.53,-6.6,1.3,.03,1.5,.8,0x7fa3b4);b(16.57,-6.2,1.05,.05,.3,.05,0xc9ced2);b(17.2,-6.6,2.55,1.5,.1,2.0,BLA);b(17.1,-6.6,-.42,1.2,.8,1.6,GOLV)
  win(true,16.4,-8.1,1.0,2.1,1.1,1);for(const f of [8.5,11.2,13.9])win(false,-9,f,1.0,2.1,1.7,-1)
  sign('KONTOR',16.6,-6.6,2.92,1.9,.42,1,'#ffd12e','#123f6b');sign('STARTA LASTBILSUPPDRAG HÄR',16.6,-6.6,3.42,3.6,.42,1,'#123f6b','#ffffff')
  // stor skylt på taket mot gården
  for(const r of [-3.6,3.6])b(15.6,r,5.9,.14,1.7,.14,SVART);b(15.7,0,6.5,.16,1.75,10.4,SVART);sign('OLLES ÅKERI',15.8,0,6.5,10.1,1.55,1,'#123f6b','#ffd12e');sign('OLLES ÅKERI',15.6,0,6.5,10.1,1.55,3,'#123f6b','#ffd12e')
  for(const r of [-4.2,1.8,7.6]){glow(16.7,r,4.25,.16,.1,.7,0xfff1c8);light(17.4,r,3.9,0xffe2ae,1.1)}
  // ventiler och skorsten på taket
  b(9,-4,5.6,1.6,.8,1.2,0xa9afb3);b(12.5,5,5.6,1.2,.8,1.2,0xa9afb3)
  // rutorna där släpen och dragbilen står
  for(const [i,f] of SPAR.entries()){for(const s of [-1,1])matta(D,K,S,f+s*2.3-.06,f+s*2.3+.06,-11.5,6.6,.1,0xf2f2ea,3);const [u,v]=[f,-12.4];b(u,v,G(u,v,.12),3.4,.22,.3,GUL);b(u,v-.5,G(u,v,.7),.6,1.4,.06,BLA);sign(String(i+1),u,v-.46,G(u,v,1.05),.5,.5,0,'#123f6b','#ffd12e')}
  // stängslet mot riksvägen
  for(let f=-17;f<56;f+=3){const h=G(f,-15.5);cyl(f,-15.5,h+.9,.045,1.8,0x7d868b);if(f<53){const m=G(f+1.5,-15.5);for(const q of [.3,.75,1.2,1.7])b(f+1.5,-15.5,m+q,3.02,.03,.03,0x98a1a6)}}
  D.fixtures.push([...S.P(19,-15.5),71,.2,a])
  // gården: containrar, pallar, däck, dieselpump, flaggstång och lampor
  for(const [f,r,c,t] of [[54,-8,0x9c3b2b,'KVK 204'],[54,-1.2,BLA,'OLLES ÅKERI']]){const h=G(f,r);b(f,r,h+1.3,2.44,2.6,6.1,c);for(let k=-2.8;k<3;k+=.4)for(const s of [-1,1])b(f+s*1.235,r+k,h+1.3,.05,2.3,.14,c);b(f,r,h+2.62,2.5,.06,6.16,SVART);sign(t,f-1.28,r,h+1.7,4,.8,3,c===BLA?'#123f6b':'#9c3b2b','#ffffff');solid(f,r,2.5,6.1)}
  for(const [f,r,n] of [[19,11.5,5],[20.6,11.7,3],[19.1,13.2,7]]){const h=G(f,r);for(let i=0;i<n;i++){b(f,r,h+.08+i*.15,1.2,.03,.8,0xb58d5b);for(const k of [-.3,0,.3])b(f,r+k,h+.03+i*.15,1.2,.08,.1,0x99713f)}solid(f,r,1.2,.8)}
  for(const [f,r,n] of [[18.2,-11.5,4],[19.5,-11.8,3],[18.7,-12.8,2]]){const h=G(f,r);for(let i=0;i<n;i++){cyl(f,r,h+.16+i*.31,.52,.29,0x17181a);cyl(f,r,h+.31+i*.31,.27,.012,0x9ba1a5)}solid(f,r,1,1)}
  {const f=52,r=13,h=G(f,r);b(f,r,h+.1,2,.2,3.2,GOLV);b(f,r,h+.95,.7,1.5,1.0,GUL);b(f-.37,r,h+1.25,.03,.5,.7,0x20262b);cyl(f,r+1.9,h+1.2,.75,2.2,0xe9ebea);sign('DIESEL',f-.4,r,h+.7,.8,.24,3,'#123f6b','#ffffff');solid(f,r+.6,1.4,3.6)}
  {const f=19.5,r=-9.6,h=G(f,r);cyl(f,r,h+4.5,.05,9,0xf0f0ee);S.s(f,r,h+9.05,.16,.16,.16,GUL);b(f,r+.75,h+8.2,.03,.95,1.5,BLA);b(f,r+.75,h+8.2,.034,.2,1.5,GUL);b(f,r+.5,h+8.2,.034,.95,.2,GUL)}
  for(const [f,r] of [[21,-14.6],[41,-14.6],[51.8,7.6]]){const h=G(f,r);cyl(f,r,h+3.4,.08,6.8,0x5b646b);b(f,r+(r<0?.7:0)-(r>0?.6:0),h+6.8,.3,.12,1.5,0x3a4147);glow(f,r+(r<0?1:-.9),h+6.72,.24,.05,.7,0xfff3cf);light(f,r+(r<0?1.4:-1.4),h+6.3,0xffe8bd,1.6);solid(f,r,.3,.3)}
  // skylten vid infarten från Tumbovägen
  {const f=40.6,r=26.5,h=G(f,r);for(const k of [-1.7,1.7])b(f,r+k,h+1.5,.16,3,.16,SVART);b(f,r,h+2.5,.18,1.7,4,BLA);b(f,r,h+1.58,.2,.14,4,GUL);for(const s of [1,3])sign('OLLES ÅKERI',f+(s===1?.11:-.11),r,h+2.55,3.8,1.3,s,'#123f6b','#ffd12e');solid(f,r,.4,3.8)}
 // whiteboarden på väggen mot infarten: ramen ritas här, texten ritas av jobb.js (var och en ser sitt eget)
 {const y=AKERI.tavla[2]-Y0;S.b(11.4,9.06,y,6.3,2.9,.06,0x3a4046);S.b(11.4,9.13,y-1.5,6.1,.05,.16,0xb9bec1);for(const [f,c] of [[9.4,0xc8372d],[9.7,0x235db0],[10,0x2f9e55]])S.b(f,9.15,y-1.45,.2,.05,.05,c)}
 })
 K.labels.push(['Olles åkeri',AKERI.x,AKERI.z])
}

export function taxistation(D,K){
 bort(D,[[693.03,661.56]])
 const [x,z,a]=B,RED=0x8c2f28,VIT=0xf4f2ea,TEGEL=0xb9603c,BRUN=0x6d4c37,GUL=0xffd21f
 const S0=K.site(x,z,a,0,D);K.GLANTOR.push(ram(S0,-3,36,-14,11))
 K.zon(...S0.P(14,0),420,()=>{
  const G=(f,r,h=0)=>heightAt(D,...S0.P(f,r))+h
  matta(D,K,S0,-2,31,-2.6,2.9,.05,0xa39b8c);matta(D,K,S0,6.5,21.5,-12.5,-2.6,.05,0xa39b8c);matta(D,K,S0,21,31,2.9,9,.05,0xa39b8c)
  // boden vid infarten: rött trä, vita knutar, brunt tegeltak och tegelskorsten. Här sitter växeln
  {const y=max(G(6,3.6),G(14,3.6),G(6,8.6),G(14,8.6))+.05,S=K.site(x,z,a,y,D),{b,solid,roof,win,sign}=S
   b(10,6.1,-.5,8,1,5,0x7f7a72);b(10,6.1,1.25,8,2.5,5,RED);solid(10,6.1,8,5);for(let f=6.2;f<14;f+=.42)for(const r of [3.585,8.615])b(f,r,1.25,.07,2.5,.03,0x7a2822);for(let r=3.8;r<8.6;r+=.42)for(const f of [5.985,14.015])b(f,r,1.25,.03,2.5,.07,0x7a2822)
   for(const f of [6,14])for(const r of [3.6,8.6])b(f,r,1.25,.18,2.5,.18,VIT)
   roof(10,6.1,2.45,9,6.2,1.75,0,0,BRUN,RED);for(const s of [-1,1])b(10,6.1+s*3.08,2.42,9,.16,.06,VIT);for(let i=0;i<8;i++)for(const s of [-1,1])b(10,6.1+s*(2.9-i*.36),2.6+i*.203,9,.05,.07,0x5b3e2c)
   b(12.4,6.1,4.4,.75,1.3,.75,0xa24d36);b(12.4,6.1,5.08,.9,.12,.9,0x55504b)
   b(10,3.55,1.03,1,2.06,.08,VIT);b(10,3.5,1.0,.82,1.9,.06,0x2f5d46);b(10,3.46,1.5,.5,.6,.03,0x9dbccb);b(10,3.1,.02,1.5,.12,.9,0x8d8579)
   win(false,3.6,7.7,1,1.9,1.1,-1,1);win(false,3.6,12.3,1,1.9,1.1,-1,1)
   sign('TAXI KVICKSUND',10,3.28,2.62,4.4,.62,2,'#ffd21f','#14181c');b(10,3.33,2.62,4.6,.78,.06,0x14181c);sign('STARTA TAXIUPPDRAG HÄR',10,3.5,2.2,2.2,.2,2,'#14181c','#ffffff')
   // lysande taxiskylt på nocken
   b(8.6,6.1,4.62,.1,.5,.1,0x2a2f35);b(8.6,6.1,5.1,2.0,.72,.34,GUL);for(const [s,r] of [[2,5.92],[0,6.28]])sign('TAXI',8.6,r,5.1,1.9,.66,s,'#ffd21f','#14181c');S.light(10,2.6,2.6,0xffdca0,1.2)
   // klockan, bänken och blommorna
   b(6.9,3.2,.45,1.6,.07,.42,0x9a7448);for(const f of [6.3,7.5])b(f,3.2,.22,.08,.44,.36,0x4b4f52)
   for(const [f,c] of [[8.9,0xe0567a],[11.2,0xf0c53a]]){S.cyl(f,3.2,.2,.22,.4,0x9b5a3c);for(let i=0;i<6;i++)S.s(f+cos(i)*.13,3.2+sin(i)*.13,.5+.05*(i%2),.16,.16,.16,i%2?c:0x4a7a36)}}
  // boningshuset: rött med oranget tegeltak, vit veranda och två skorstenar
  {const y=max(...[[23,-7],[33,-7],[23,2],[33,2]].map(q=>G(...q)))+.12,S=K.site(x,z,a,y,D),{b,solid,roof,win}=S,f=28.4,r=-3.2
   b(f,r,-.5,10.4,1.2,8.4,0x8a8680);b(f,r,2.6,10,5.2,8,RED);solid(f,r,10,8);for(let k=-4.8;k<5;k+=.44)for(const s of [-1,1])b(f+k,r+s*4.015,2.6,.07,5.2,.03,0x7a2822);for(let k=-3.8;k<4;k+=.44)for(const s of [-1,1])b(f+s*5.015,r+k,2.6,.03,5.2,.07,0x7a2822)
   for(const p of [-5,5])for(const q of [-4,4])b(f+p,r+q,2.6,.2,5.2,.2,VIT);b(f,r,2.62,10.1,.12,8.1,VIT)
   roof(f,r,5.1,11.2,9.6,3.1,0,0,TEGEL,RED);for(const s of [-1,1])b(f,r+s*4.76,5.06,11.2,.18,.07,VIT);for(let i=0;i<11;i++)for(const s of [-1,1])b(f,r+s*(4.55-i*.42),5.28+i*.271,11.2,.05,.07,0x9b4d2f)
   for(const p of [-2.4,2.6]){b(f+p,r,8.3,.7,1.5,.7,0x9c4a34);b(f+p,r,9.05,.84,.1,.84,0x4f4a45)}
   for(const q of [-2.4,2.4])for(const h of [.95,3.45])win(true,f-5,r+q,h,h+1.35,1.15,-1,1);win(true,f-5,r,3.45,4.8,1.0,-1,1);for(const p of [-3,0,3])for(const h of [.95,3.45])for(const s of [-1,1])win(false,r+s*4,f+p,h,h+1.35,1.15,s,1)
   // verandan mot infarten
   b(f-6.2,r,.02,2.4,.16,3.2,0xa88a62);for(const q of [-1.5,1.5]){b(f-7.3,r+q,1.3,.12,2.5,.12,VIT);b(f-6.2,r+q,.85,2.2,.06,.06,VIT);for(let k=-1;k<=1;k+=.25)b(f-6.2+k,r+q,.5,.04,.7,.04,VIT)}
   b(f-6.2,r,2.64,2.7,.12,3.7,TEGEL);b(f-5.05,r,1.05,.08,2.1,1,VIT);b(f-5.1,r,1.0,.06,1.9,.82,0x2f5d46);b(f-7.6,r,-.1,.5,.14,1.6,0x9b9a94);S.light(f-6.2,r,2.3,0xffd9a8,1)}
  // rutorna där taxibilarna ställs, taxistolpen vid vägen, brevlådan, staketet och lampan
  for(const [i,f] of [9.5,14,18.5].entries()){for(const s of [-1,1])matta(D,K,S0,f+s*2.15-.05,f+s*2.15+.05,-10.6,-4.4,.09,0xf4e9b0,3);const S=K.site(x,z,a,G(f,-11.4),D);S.b(f,-11.4,.16,1.9,.12,.2,GUL);S.b(f,-11.9,.7,.06,1.4,.06,0x2a2f35);S.sign('TAXI '+(i+1),f,-11.84,1.3,1.1,.36,0,'#ffd21f','#14181c')}
  {const S=K.site(x,z,a,G(1.5,-4.4),D);S.cyl(1.5,-4.4,1.5,.07,3,0x2a2f35);S.b(1.5,-4.4,2.75,.14,.75,1.7,GUL);for(const s of [1,3])S.sign('TAXI',1.5+(s===1?.09:-.09),-4.4,2.75,1.6,.66,s,'#ffd21f','#14181c');S.solid(1.5,-4.4,.3,.3);S.light(1.5,-3.6,2.6,0xffdf9a,.8)}
  {const S=K.site(x,z,a,G(3.4,3.6),D);K.kross('brev',...S.P(3.4,3.6),()=>{S.b(3.4,3.6,.5,.08,1,.08,0x5b4630);S.b(3.4,3.6,1.12,.44,.34,.3,0xe9e9e4);S.b(3.4,3.6,1.31,.48,.05,.34,0x2f5d46)})}
  for(let f=22;f<35;f+=1.6){const h=G(f,-12.6);S0.b(f,-12.6,h+.5,.1,1,.1,VIT);if(f<33.4){const m=G(f+.8,-12.6);for(const q of [.4,.85])S0.b(f+.8,-12.6,m+q,1.6,.09,.04,VIT)}}
  {const S=K.site(x,z,a,G(4,-13),D);S.cyl(6,-13,2.6,.06,5.2,0x8b9398);S.b(6,-12.5,5.2,.16,.1,1.1,0x6b7378);S.glow(6,-12.2,5.14,.14,.05,.6,0xfff3cf);S.light(6,-11.8,4.9,0xffe8bd,1.4)}
 })
 K.labels.push(['Taxistationen',TAXI.x,TAXI.z])
}

// William 0.170: gatan fram till taxistationen, efter gatuvyn: asfaltplan och brunt plankstaket vid första huset, granar bakom,
// höga häckar med smala infarter, elskåp, lövskog och sedan en öppen äng mot järnvägen, stenar i slänten. s = meter in på gatan, r = höger
export function gata(D,K){
 const p=D.roads[295][0],L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 const at=(s,r)=>{let i=1;while(i<p.length-1&&s>L[i])i++;const [a,b]=p[i-1],[c,d]=p[i],l=L[i]-L[i-1],u=(c-a)/l,v=(d-b)/l,f=s-L[i-1];return [a+u*f-v*r,b+v*f+u*r,Math.atan2(v,u)]}
 const band=(s0,s1,r0,r1)=>{const q=[];for(let s=s0;s<=s1;s+=4)q.push(at(s,r0).slice(0,2));for(let s=s1;s>=s0;s-=4)q.push(at(s,r1).slice(0,2));return q}
 K.GLANTOR.push(band(6,118,-5.5,6.5),band(84,118,-22,-4),band(22,48,2.5,16),band(48,72,6,11),[[588,626],[604,630],[596,652],[580,646]])
 {const plan=band(20,49,1,17);D.fences=D.fences.filter(([[x,z],[X,Z]])=>!K.pip((x+X)/2,(z+Z)/2,plan))}   // de påhittade häckarna på asfaltplanen
 const GRON=[0x3f6b34,0x47753a,0x386030],BRUN=0x3b2a20,ELSK=0x3d5a48
 K.zon(620,632,420,()=>{
  const S=K.site(620,632,0,0,D),h=(x,z)=>heightAt(D,x,z),B=(s,r,y,w,q,d,c,vrid=0)=>{const [x,z,a]=at(s,r);K.site(x,z,a+vrid,h(x,z),D).b(0,0,y,w,q,d,c)}
  // asfaltplanen vid första huset, lagd som rutor efter backen
  {const q=[];for(let s=25;s<47;s+=2)for(let r=2.6;r<13;r+=2){const P=(a,b)=>{const [x,z]=at(a,b);return [x,h(x,z)+.055,z]},[a,b,c,d]=[P(s,r),P(s,r+2),P(s+2,r+2),P(s+2,r)];q.push(...a,...b,...c,...a,...c,...d)}K.POLY.push([0x5d5f64,q])}
  // brunt plankstaket med tre brädor
  for(let s=49;s<74;s+=2.5){B(s,5.4,.6,.14,1.2,.14,BRUN);if(s<71.5)for(const y of [.35,.7,1.05]){const [x,z,a]=at(s+1.25,5.4);K.site(x,z,a,h(x,z),D).b(0,0,y,2.55,.16,.05,BRUN)}}
  for(let s=50;s<73;s+=5){const [x,z,a]=at(s,5.4);D.fixtures.push([x,z,5,.3,a,1.2])}
  // höga tujahäckar mot gatan med plats för infarterna
  for(const [s0,s1] of [[75.5,80.5],[85,96.5]])for(let s=s0;s<s1;s+=1.1){const [x,z,a]=at(s+.5,5.3),k=Math.sin(s*7.3)*.12,T=K.site(x,z,a,h(x,z),D);T.b(0,0,.95+k/2,1.2,1.9+k,1.25+k,GRON[Math.floor(s*3)%3]);T.s(0,0,1.85+k,1.3,.5,1.2,GRON[Math.floor(s*5)%3]);if(s+1.1>=s1||Math.floor(s-s0)%4===0)D.fixtures.push([x,z,4.4,1.2,a,2.1])}
  // elskåp, soptunnor och brevlådor vid infarterna
  for(const [s,r] of [[47.6,5.2],[82.2,5.6]]){B(s,r,.6,.8,1.2,.42,ELSK);B(s,r,1.22,.86,.06,.48,0x2f4638)}
  for(const s of [82.0,97.6]){K.kross('tunna',...at(s+.9,4.7).slice(0,2),()=>{B(s+.9,4.7,.52,.55,1.0,.6,0x2f5c3f);B(s+.9,4.7,1.05,.6,.07,.66,0x274d35)});K.kross('brev',...at(s+1.8,4.6).slice(0,2),()=>{B(s+1.8,4.6,.5,.08,1,.08,0x5b4630);B(s+1.8,4.6,1.12,.42,.32,.3,0xe9e9e4)})}
  // gatlampor på höger sida, grusig kant mot skogen
  for(const s of [20,51,83]){const [x,z,a]=at(s,4.6),T=K.site(x,z,a,h(x,z),D);T.cyl(0,0,3,.07,6,0x8b9398);T.b(0,-.6,6,.16,.1,1.3,0x6b7378);T.glow(0,-1,5.94,.14,.05,.6,0xfff3cf);T.light(0,-1.4,5.6,0xffe8bd,1.4);D.fixtures.push([x,z,.3,.3,a])}
  // stenarna i slänten strax före taxistationen
  for(let i=0;i<22;i++){const [x,z,a]=at(99.5+i*.62,5.2+Math.sin(i*2.7)*.9),k=.35+.28*Math.abs(Math.sin(i*4.1)),T=K.site(x,z,a+i,h(x,z),D);T.s(0,0,k*.3,k*1.7,k,k*1.3,i%3?0x8b857c:0x9d968a)}
  // ängen mot järnvägen: höga tuvor och blommor
  for(let i=0;i<70;i++){const [x,z]=at(85+(i*7.7)%33,-5-(i*3.1)%15),T=K.site(x,z,i,h(x,z),D);T.b(0,0,.16,.05,.34,.3,i%3?0x7c9a48:0x93aa55);if(i%4===0)T.s(0,0,.38,.1,.1,.1,i%8?0xf2f0e6:0xe8c84a)}
 })
}
