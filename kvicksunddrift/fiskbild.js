// William 0.161: fiskarna i inventoryt. De målas bildpunkt för bildpunkt: kroppens form (ryggens och bukens kurva), färgen från
// rygg till buk, fjällen, mönstret och ljuset. Fenorna får strålar. Fisken tittar åt vänster. Svaret är en bild som <img>.
const W=288,H=180,{sin,cos,PI,min,max,abs,hypot,floor,sqrt}=Math
const hex=c=>[c>>16,c>>8&255,c&255],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*max(0,min(1,t)))
// punkterna [andel av längden, halva höjden i bildpunkter] med mjuka kurvor emellan
const kurva=P=>t=>{let i=1;while(i<P.length-1&&t>P[i][0])i++;const [a,b]=P[i-1],[c,d]=P[i],u=max(0,min(1,(t-a)/(c-a)));return b+(d-b)*(u*u*(3-2*u)*.5+u*.5)}
const brus=(x,y)=>{const f=(a,b)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)},i=floor(x),j=floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return (f(i,j)*(1-s)+f(i+1,j)*s)*(1-t)+(f(i,j+1)*(1-s)+f(i+1,j+1)*s)*t}
// x0–x1: nos till stjärtrot, y: mittlinjen. topp/buk: kurvor. farg: [rygg, sida, buk]. fjall: storlek. fenor: [punkter, färg, strålar från, till]
const ART={
 mort:{x0:14,x1:226,y:90,topp:[[0,2],[.06,13],[.2,29],[.42,39],[.7,25],[1,9]],buk:[[0,3],[.08,14],[.25,30],[.45,36],[.7,24],[1,9]],farg:[0x4d6473,0xc3d0d6,0xf6f7f2],glans:.55,fjall:9.5,oga:[.075,-5,7,0xd8402a],gal:.2,mun:[-.5,.05],
  fenor:[[[[112,55],[128,18],[142,22],[156,60]],0x8b6a55],[[[160,113],[176,146],[190,138],[196,108]],0xd9512f],[[[104,124],[108,152],[126,146],[128,122]],0xd9512f],[[[70,108],[84,128],[104,124],[84,104]],0xd98a4a,1]],stjart:[0xa8674a,34,.55]},
 abborre:{x0:12,x1:226,y:92,topp:[[0,2],[.07,14],[.2,32],[.36,43],[.65,27],[1,9]],buk:[[0,4],[.1,16],[.3,29],[.5,31],[.72,21],[1,9]],farg:[0x33471f,0x9fa14a,0xf3ecd0],glans:.35,fjall:7,oga:[.095,-6,7,0xe0a52a],gal:.25,mun:[0,.085],
  monster:(u,v)=>{const b=[.26,.38,.5,.62,.73,.84].reduce((m,c,i)=>max(m,1-abs(u-c-.012*v)/(.021+(i%2)*.004)),0);return [0x1f2d16,max(0,min(1,b*1.6))*.82*(v<.55?1:max(0,1-(v-.55)*3))]},
  fenor:[[[[70,58],[78,20],[96,8],[118,16],[136,34],[140,58]],0x5d6b3c,2],[[[146,62],[152,30],[168,38],[178,70]],0x7d8a44],[[[156,116],[168,144],[184,134],[188,108]],0xe2482a],[[[92,120],[96,150],[114,146],[116,121]],0xe2482a],[[[74,108],[92,128],[110,118],[88,102]],0xe0a052,1]],stjart:[0xe0502c,33,.4]},
 braxen:{x0:18,x1:222,y:88,topp:[[0,2],[.07,12],[.2,34],[.4,62],[.66,36],[1,9]],buk:[[0,4],[.1,16],[.28,40],[.46,50],[.66,38],[1,9]],farg:[0x4f4024,0xb08a45,0xe9d9a8],glans:.5,fjall:11,oga:[.085,-5,7,0xe2c65a],gal:.2,mun:[.25,.045],
  fenor:[[[[116,30],[130,-2],[142,8],[156,46]],0x5a4a35],[[[128,134],[146,166],[160,148],[204,102]],0x5a4a35],[[[92,134],[98,162],[116,156],[116,136]],0x66523a],[[[68,108],[86,134],[104,128],[84,104]],0x7b633f,1]],stjart:[0x55452f,42,.65]},
 gos:{x0:8,x1:228,y:92,topp:[[0,2],[.08,11],[.2,21],[.38,28],[.68,20],[1,8]],buk:[[0,4],[.1,13],[.28,22],[.45,24],[.7,17],[1,8]],farg:[0x48523f,0xa9aa88,0xf2efe0],glans:.35,fjall:5.5,oga:[.1,-5,8,0xcfd6a0,1],gal:.25,mun:[.05,.12],
  monster:(u,v)=>{const b=max(0,sin(u*44+brus(u*9,v*2)*3.2))**2*(v<.35?1:max(0,1-(v-.35)*2.4));return [0x2c3528,b*.62*(u>.2?1:0)]},
  fenor:[[[[76,70],[82,34],[104,26],[128,38],[136,72]],0x6d745c,2],[[[144,72],[152,42],[176,50],[196,82]],0x767c62,3],[[[156,110],[166,136],[182,128],[186,104]],0xb9a98a],[[[86,114],[90,140],[108,136],[110,113]],0xc4b392],[[[72,104],[88,122],[106,114],[86,100]],0xb09f7a,1]],stjart:[0x7a7c62,31,.45]},
 gadda:{x0:4,x1:232,y:92,topp:[[0,1.5],[.1,5],[.2,13],[.34,20],[.6,21],[.8,15],[1,7]],buk:[[0,3],[.1,8],[.22,17],[.4,23],[.62,21],[.8,14],[1,7]],farg:[0x2f4a22,0x6f8a3c,0xefe8c8],glans:.3,fjall:4.6,oga:[.155,-8,6.5,0xf0c52e],gal:.28,mun:[.12,.13],
  monster:(u,v)=>{if(u<.2)return [0,0];const r=floor((v+1)*4.2),k=(u*23+(r%2)*.5)%1-.5,q=((v+1)*4.2)%1-.5,n=brus(u*40,v*6);return [0xd9dc92,max(0,min(1,(.34-hypot(k*.72,q))*7+n*.4-.2))*.85*(v<.62?1:0)]},
  fenor:[[[[168,75],[182,42],[200,46],[210,80]],0x8c6233,4],[[[172,109],[184,140],[200,134],[208,103]],0x9a5c2c,4],[[[118,113],[126,138],[142,132],[140,111]],0xa0703a],[[[72,106],[86,126],[102,118],[86,103]],0xa67a42,1]],stjart:[0x8a5a2c,34,.6]},
 lax:{x0:8,x1:230,y:90,topp:[[0,2],[.07,11],[.2,24],[.42,33],[.7,22],[1,8]],buk:[[0,3],[.08,12],[.25,27],[.45,33],[.7,22],[1,8]],farg:[0x39505f,0xc9d3d8,0xfaf8f3],glans:.6,fjall:4.4,oga:[.085,-5,6.5,0xe6d9a0],gal:.21,mun:[.1,.09],   // Filip 0.176
  monster:(u,v)=>{const n=brus(u*46,v*9+3),k=n>.74&&v<.12&&u>.05?1:0;return [0x18222b,k*.85]},
  fenor:[[[[104,60],[116,24],[132,30],[146,64]],0x5a6b78],[[[186,72],[194,56],[202,60],[204,76]],0x6d7c86],[[[164,112],[178,140],[192,132],[198,102]],0x97a4ab],[[[108,121],[112,146],[128,140],[130,119]],0x97a4ab],[[[70,106],[84,126],[104,120],[84,102]],0x8794a0,1]],stjart:[0x55646f,35,.42]},
 gammel:{x0:2,x1:232,y:92,topp:[[0,2],[.1,8],[.2,19],[.34,29],[.6,30],[.8,20],[1,9]],buk:[[0,4],[.1,12],[.22,25],[.42,36],[.62,31],[.8,19],[1,9]],farg:[0x14281c,0x4f6630,0xd9cf9c],glans:.34,fjall:5.2,oga:[.155,-10,7.5,0xffb516],gal:.29,mun:[.14,.15],tander:1,
  monster:(u,v)=>{if(u<.2)return [0,0];const r=floor((v+1)*4),k=(u*17+(r%2)*.5)%1-.5,q=((v+1)*4)%1-.5,n=brus(u*30,v*5);return [0xe2c95c,max(0,min(1,(.36-hypot(k*.7,q))*7+n*.5-.25))*.9*(v<.66?1:0)]},
  fenor:[[[[166,68],[182,24],[204,32],[212,76]],0x7d3b22,4],[[[170,116],[186,156],[204,146],[210,106]],0x8b3a20,4],[[[116,124],[124,156],[144,148],[142,122]],0x8f4a28],[[[70,112],[86,138],[106,128],[88,107]],0x98582f,1]],stjart:[0x7a3820,44,.6]}}
function fena(c,P,farg,typ=0){   // mjuk kontur, genomskinligare mot kanten, med strålar från fästet
 const [a,...m]=P,b=m.pop(),[r,g,bl]=hex(farg),my=m.reduce((s,q)=>s+q[1],0)/m.length,gr=c.createLinearGradient(0,(a[1]+b[1])/2,0,my)
 gr.addColorStop(0,`rgba(${r*.62|0},${g*.62|0},${bl*.62|0},1)`);gr.addColorStop(1,`rgba(${min(255,r*1.15)|0},${min(255,g*1.15)|0},${min(255,bl*1.15)|0},.82)`)
 c.beginPath();c.moveTo(...a);if(typ===2){for(let i=0;i<m.length;i++){const q=m[i],n=m[i+1]||b;c.lineTo(...q);c.lineTo((q[0]+n[0])/2,(q[1]+n[1])/2+5)}c.lineTo(...b)}
 else{let q=a;for(const n of [...m,b]){c.quadraticCurveTo(q[0]+(n[0]-q[0])*.35,q[1]+(n[1]-q[1])*.75,...n);q=n}}
 c.closePath();c.fillStyle=gr;c.fill();c.save();c.clip()
 const n=typ===2?11:13;for(let i=0;i<=n;i++){const t=i/n,k=t*m.length,j=min(m.length-1,floor(k)),q=m[j],w=m[j+1]||b,f=k-j,x=q[0]+(w[0]-q[0])*f,y=q[1]+(w[1]-q[1])*f
  c.strokeStyle=`rgba(${r*.4|0},${g*.4|0},${bl*.4|0},.55)`;c.lineWidth=typ===2?1.7:1;c.beginPath();c.moveTo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);c.lineTo(x,y);c.stroke()}
 if(typ===4){c.fillStyle='rgba(20,14,8,.45)';for(let i=0;i<9;i++){c.beginPath();c.ellipse(a[0]+(b[0]-a[0])*brus(i*3.1,1),my+(a[1]-my)*brus(i*2.3,7),3.6,2.2,.4,0,7);c.fill()}}
 c.restore();c.strokeStyle=`rgba(${r*.35|0},${g*.35|0},${bl*.35|0},.7)`;c.lineWidth=1;c.stroke()}
function mala(art){
 const S=ART[art],cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),top=kurva(S.topp),buk=kurva(S.buk),L=S.x1-S.x0
 // stjärten och fenorna bakom kroppen
 {const [f,h,g]=S.stjart,x=S.x1-6,y=S.y;for(const s of [-1,1])fena(c,[[x,y-s*1],[x+22,y+s*h*.78],[x+52,y+s*h],[x+52-22*g,y+s*h*.32],[x+4,y+s*7]],f)}
 for(const [P,f,t] of S.fenor)if(t!==1)fena(c,P,f,t)
 const im=c.getImageData(0,0,W,H),d=im.data,[ry,si,bu]=S.farg.map(hex)
 for(let x=S.x0;x<=S.x1;x++){const u=(x-S.x0)/L,T=top(u),B=buk(u)
  for(let y=floor(S.y-T-1);y<=S.y+B+1;y++){const dy=y-S.y,v=dy<0?dy/T:dy/B,kant=min(1,(1-abs(v))*(dy<0?T:B));if(kant<=0)continue
   let k=v<-.15?mix(ry,si,(v+1)/.85*.9):v<.3?mix(mix(ry,si,.9),si,(v+.15)/.45):mix(si,bu,(v-.3)/.5)
   const huvud=u<S.gal,f=S.fjall
   // fjällen: förskjutna rader av bågar, minst synliga mot buken
   if(!huvud){const rad=floor(y/(f*.52)),q=((x+(rad%2)*f*.5)%f)/f-.5,p=(y%(f*.52))/(f*.52)-.5,b=hypot(q*1.5+.32,p*1.1);k=k.map(z=>z*(b>.68?.8:b<.34?1.1:1))
    if(abs(v+.12-.1*sin(u*PI))<.028&&x%4<3)k=k.map(z=>z*.62)}   // sidolinjen
   else k=mix(k,ry,.16+.12*brus(x*.12,y*.12)).map(z=>z*(.94+.1*brus(x*.35,y*.35)))
   if(S.monster){const [m,a]=S.monster(u,v);if(a>0)k=mix(k,hex(m),a)}
   // ljuset uppifrån: rund kropp, blänk på ryggsidan, mörkare längst ner
   const n=sqrt(max(0,1-v*v)),ljus=.5+.52*max(0,n*.62-v*.55)+.1*n,bl=max(0,1-abs(v+.42)/.2)**2*S.glans*(.55+.45*brus(x*.09,y*.3))
   k=k.map(z=>min(255,z*ljus*1.12+bl*165))
   if(huvud){const g=abs(hypot((u-S.gal*.35)/(S.gal*.63),v*.86)-1);if(g<.06&&u>S.gal*.5)k=k.map(z=>z*(.45+g*7))}   // gällocket
   const i=(y*W+x)*4;d[i]=d[i]*(1-kant)+k[0]*kant;d[i+1]=d[i+1]*(1-kant)+k[1]*kant;d[i+2]=d[i+2]*(1-kant)+k[2]*kant;d[i+3]=max(d[i+3],kant*255)}}
 c.putImageData(im,0,0)
 for(const [P,f,t] of S.fenor)if(t===1)fena(c,P,f,1)
 // munnen och tänderna
 {const [lut,l]=S.mun,x=S.x0+2,y=S.y+1.5,X=S.x0+L*l,Y=y+lut*L*l*.5+2;c.strokeStyle='rgba(18,14,12,.85)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)/2,y+1,X,Y);c.stroke()
  if(S.tander){c.fillStyle='#f2ecd8';for(let i=1;i<7;i++){const q=x+(X-x)*i/7.2,w=y+(Y-y)*i/7.2;c.beginPath();c.moveTo(q-1.6,w);c.lineTo(q,w+(i%2?6:4));c.lineTo(q+1.6,w);c.fill()}}}
 {const [u,y,r,f,glas]=S.oga,x=S.x0+L*u,Y=S.y+y,[a,b,g]=hex(f);c.fillStyle='rgba(15,14,12,.55)';c.beginPath();c.arc(x,Y,r+1.3,0,7);c.fill()
  const q=c.createRadialGradient(x,Y,r*.3,x,Y,r);q.addColorStop(0,`rgb(${a*.7|0},${b*.7|0},${g*.7|0})`);q.addColorStop(1,`rgb(${a},${b},${g})`);c.fillStyle=q;c.beginPath();c.arc(x,Y,r,0,7);c.fill()
  c.fillStyle=glas?'#8f9a86':'#0b0b0c';c.beginPath();c.arc(x,Y,r*.52,0,7);c.fill();c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.arc(x-r*.28,Y-r*.34,r*.2,0,7);c.fill()}
 return cv}
const klara={}
export function fiskbild(art,stjarna){
 const b=klara[art]??=mala(art),cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=7;c.shadowOffsetY=4;c.drawImage(b,0,0);c.shadowColor='transparent'
 if(stjarna){c.translate(254,146);c.beginPath();for(let i=0;i<10;i++){const r=i%2?11:26,a=-PI/2+i*PI/5;c.lineTo(cos(a)*r,sin(a)*r)}c.closePath();c.fillStyle=stjarna;c.fill();c.lineWidth=5;c.strokeStyle='#0b1d27';c.stroke()}
 return '<img class="fsk" alt="" src="'+cv.toDataURL()+'">'}
