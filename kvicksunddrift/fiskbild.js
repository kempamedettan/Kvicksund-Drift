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
// William 0.180: de nya fiskarna. Samma målare, andra former, färger och mönster
const prick=(rader,tat,storlek,farg,till=.6,fran=.18)=>(u,v)=>{if(u<fran)return [0,0];const r=floor((v+1)*rader),k=u*tat+(r%2)*.5+brus(r*7.3,floor(u*tat))*.5,q=((v+1)*rader)%1-.5;return [farg,max(0,min(1,(storlek-hypot((k%1-.5)*.8,q))*9))*.85*(v<till?1:0)]}
Object.assign(ART,{
 sutare:{x0:14,x1:222,y:90,topp:[[0,3],[.08,15],[.22,32],[.42,42],[.7,30],[1,17]],buk:[[0,4],[.1,17],[.28,32],[.48,38],[.72,27],[1,16]],farg:[0x2c3a1c,0x6d7a2e,0xd2b45c],glans:.42,fjall:4,oga:[.1,-6,5,0xe0482a],gal:.23,mun:[-.1,.04],
  fenor:[[[[104,52],[116,16],[136,12],[152,30],[152,56]],0x37431f],[[[152,114],[164,148],[182,144],[190,108]],0x37431f],[[[96,122],[98,156],[118,154],[122,124]],0x3c4822],[[[66,108],[78,136],[102,132],[84,104]],0x46532a,1]],stjart:[0x36421e,33,.12]},
 sarv:{x0:16,x1:224,y:90,topp:[[0,2],[.07,13],[.2,31],[.42,46],[.7,28],[1,9]],buk:[[0,4],[.08,16],[.25,36],[.46,45],[.7,28],[1,9]],farg:[0x6a5a24,0xe0b64e,0xf8ecc4],glans:.6,fjall:11,oga:[.08,-5,7,0xf0a52a],gal:.2,mun:[-.7,.045],
  fenor:[[[[126,50],[142,14],[156,22],[168,58]],0xb0472c],[[[156,118],[172,152],[188,142],[196,106]],0xe04226],[[[102,132],[106,160],[126,152],[128,128]],0xe04226],[[[68,110],[82,132],[102,126],[84,104]],0xd9702f,1]],stjart:[0xd2502c,37,.55]},
 gers:{x0:34,x1:214,y:92,topp:[[0,3],[.08,15],[.2,27],[.36,32],[.65,20],[1,8]],buk:[[0,5],[.1,16],[.28,23],[.5,23],[.72,16],[1,7]],farg:[0x5a4a28,0xb09a5a,0xf0e8cc],glans:.3,fjall:6,oga:[.13,-8,9.5,0xb7a6d8],gal:.27,mun:[.05,.07],monster:prick(6,17,.24,0x3d3018,.4,.1),
  fenor:[[[[78,66],[84,28],[102,20],[124,28],[140,48],[164,40],[176,74]],0x8f7c4a,2],[[[148,112],[158,136],[172,128],[176,106]],0xb09c6c],[[[92,114],[96,140],[112,136],[114,114]],0xbba778],[[[80,106],[94,126],[110,118],[94,102]],0xb8a070,1]],stjart:[0x9a8752,28,.35]},
 id:{x0:8,x1:228,y:90,topp:[[0,2],[.08,14],[.2,27],[.42,37],[.7,24],[1,10]],buk:[[0,4],[.08,15],[.25,29],[.45,34],[.7,23],[1,10]],farg:[0x3b4148,0xb4a878,0xf2ecd8],glans:.55,fjall:7.5,oga:[.075,-6,6.5,0xe6c14a],gal:.21,mun:[-.1,.055],
  fenor:[[[[112,56],[124,20],[140,26],[154,62]],0x5a5048],[[[158,112],[172,146],[188,138],[196,106]],0xc4402a],[[[104,122],[108,152],[126,146],[128,120]],0xc4402a],[[[68,108],[84,130],[104,124],[84,103]],0xb8663a,1]],stjart:[0x70463a,36,.5]},
 lake:{x0:10,x1:232,y:92,topp:[[0,3],[.08,14],[.2,22],[.4,20],[.7,13],[1,5]],buk:[[0,6],[.09,16],[.22,24],[.42,22],[.7,13],[1,5]],farg:[0x3a2f1c,0x8a7442,0xe6d9b0],glans:.22,fjall:2.4,oga:[.1,-9,5,0xd8c27a],gal:.24,mun:[.1,.1],
  monster:(u,v)=>[0x2a2012,max(0,min(1,(brus(u*26,v*3.4)-.5)*4.5))*.75*(v<.5?1:0)],
  fenor:[[[[92,72],[100,56],[116,58],[122,74]],0x6b5730],[[[126,74],[136,56],[170,58],[204,66],[222,86]],0x6b5730,4],[[[124,110],[136,130],[172,128],[204,118],[222,96]],0x7a6538,4],[[[62,112],[58,134],[70,130],[78,114]],0x9a8450],[[[74,100],[88,122],[106,112],[88,96]],0x7d6838,1]],stjart:[0x6b5730,17,.02]},
 ruda:{x0:20,x1:220,y:90,topp:[[0,2],[.07,15],[.2,38],[.42,56],[.68,38],[1,13]],buk:[[0,4],[.09,18],[.26,42],[.48,50],[.7,34],[1,12]],farg:[0x5a3f14,0xc48a2a,0xf0cf7a],glans:.55,fjall:12,oga:[.095,-5,6.5,0xd8a838],gal:.23,mun:[-.3,.04],
  fenor:[[[[96,40],[106,8],[134,10],[160,28],[172,56]],0x6b4a1c],[[[156,120],[168,150],[184,142],[190,108]],0x8a5a20],[[[96,134],[100,162],[120,156],[122,134]],0x8a5a20],[[[70,110],[84,136],[106,128],[86,104]],0x9a6a2a,1]],stjart:[0x7a5220,36,.3]},
 asp:{x0:4,x1:228,y:92,topp:[[0,2],[.1,10],[.22,19],[.42,25],[.7,17],[1,8]],buk:[[0,5],[.1,13],[.25,22],[.45,27],[.7,18],[1,8]],farg:[0x2c4250,0xc2ced4,0xf8faf8],glans:.75,fjall:5,oga:[.1,-5,5.5,0xe8d27a],gal:.24,mun:[-.35,.12],
  fenor:[[[[116,68],[130,24],[142,32],[154,72]],0x4a5a66],[[[158,108],[170,142],[182,128],[198,104]],0x9a5a4a],[[[108,118],[114,144],[130,136],[130,116]],0x9a6a5a],[[[70,104],[88,126],[106,118],[86,100]],0x8a9298,1]],stjart:[0x50606c,40,.72]},
 sikloja:{x0:22,x1:220,y:92,topp:[[0,1.5],[.1,8],[.25,15],[.45,18],[.72,12],[1,6]],buk:[[0,3],[.1,10],[.25,17],[.45,20],[.72,13],[1,6]],farg:[0x1f5a5a,0xc8dce2,0xffffff],glans:.95,fjall:6,oga:[.09,-3,6,0xe6ecef],gal:.2,mun:[-1,.05],
  fenor:[[[[106,76],[118,44],[130,50],[138,78]],0x5a7a80],[[[184,82],[192,70],[199,74],[196,86]],0x6a868a],[[[158,104],[166,126],[178,118],[186,100]],0xa8bcc2],[[[108,110],[114,130],[126,124],[126,109]],0xa8bcc2],[[[72,100],[86,116],[100,110],[84,97]],0xb2c4c8,1]],stjart:[0x56767c,31,.7]},
 nors:{x0:22,x1:222,y:92,topp:[[0,1.5],[.1,8],[.25,12],[.45,14],[.72,10],[1,5]],buk:[[0,4],[.1,10],[.25,13],[.45,15],[.72,10],[1,5]],farg:[0x6f8450,0xe4d8d2,0xfdf6f4],glans:.85,fjall:5,oga:[.1,-3,6.5,0xdfe6ea],gal:.21,mun:[-.1,.11],tander:1,
  monster:(u,v)=>[0xb9c8f4,max(0,1-abs(v+.12)/.16)*.75],
  fenor:[[[[112,80],[122,54],[134,58],[140,82]],0xaab08c],[[[186,84],[194,73],[200,77],[198,88]],0xaab08c],[[[156,102],[166,122],[180,114],[188,98]],0xc8c4b4],[[[112,106],[118,124],[128,118],[128,105]],0xc8c4b4],[[[72,99],[86,113],[98,107],[84,96]],0xd0ccbc,1]],stjart:[0x9aa07c,28,.7]},
 oring:{x0:8,x1:226,y:91,topp:[[0,2],[.08,12],[.2,23],[.42,31],[.7,21],[1,12]],buk:[[0,5],[.09,15],[.24,26],[.45,31],[.7,21],[1,12]],farg:[0x3e4a34,0xb09a5a,0xf4e6c0],glans:.5,fjall:3.6,oga:[.1,-5,6.5,0xe0b040],gal:.23,mun:[0,.13],
  monster:(u,v)=>{const a=prick(6.5,15,.2,0x1c1a14,.35,.06)(u,v),b=prick(4,9,.17,0xd8361e,.5,.3)(u+.03,v+.12);return b[1]>.2?b:a},
  fenor:[[[[104,62],[114,28],[132,30],[142,66]],0x5c5a3a,4],[[[186,72],[194,58],[203,62],[200,78]],0xa8542c],[[[156,112],[166,140],[180,130],[188,106]],0xb07a48],[[[108,120],[114,144],[130,136],[130,118]],0xb07a48],[[[70,106],[86,128],[104,120],[86,102]],0xb08a50,1]],stjart:[0x6a6038,34,.2]}})
ART.gammelgos={...ART.gos,topp:[[0,3],[.08,14],[.2,27],[.38,37],[.68,27],[1,11]],buk:[[0,5],[.1,17],[.28,30],[.45,33],[.7,23],[1,10]],farg:[0x20281f,0x7d8a5c,0xe6ddb4],oga:[.1,-7,9.5,0xf2f6c4,1],mun:[.1,.14],tander:1,
 monster:(u,v)=>{const b=max(0,sin(u*36+brus(u*9,v*2)*3.2))**2*(v<.4?1:max(0,1-(v-.4)*2.4));return [0x141a10,b*.8*(u>.2?1:0)]},
 fenor:[[[[76,62],[80,16],[104,6],[130,20],[138,64]],0x4c5638,2],[[[144,64],[152,28],[178,38],[198,78]],0x565f3e,3],[[[156,116],[166,150],[184,140],[188,106]],0x9a8560],[[[86,122],[90,154],[112,148],[114,120]],0xa08a62],[[[72,106],[88,130],[108,120],[88,102]],0x907c54,1]],stjart:[0x545a3a,42,.45]}
// William 0.263: fem egna fiskar i varje vatten
const randig=(antal,farg,styrka=.7,till=.7)=>(u,v)=>[farg,max(0,sin(u*antal+v*.6))**6*styrka*(u>.18&&v<till?1:0)]
Object.assign(ART,{
 benloja:{...ART.sikloja,topp:[[0,1.5],[.1,6],[.25,10],[.45,12],[.72,9],[1,4]],buk:[[0,3],[.1,9],[.25,16],[.45,19],[.72,12],[1,4]],farg:[0x3d6f4c,0xdfe8ea,0xffffff],mun:[-1.4,.05],stjart:[0x9fb0a8,24,.6]},
 bjorkna:{...ART.braxen,x0:34,x1:214,topp:[[0,2],[.07,11],[.2,29],[.4,50],[.66,30],[1,9]],buk:[[0,4],[.1,15],[.28,34],[.46,42],[.66,31],[1,9]],farg:[0x5a6a72,0xd2d8d8,0xf8f6ee],oga:[.1,-5,9,0xe8ddb0],fenor:ART.braxen.fenor.map(([p,,t],i)=>[p,i>1?0xc4634a:0x68747a,t]),stjart:[0x68747a,36,.6]},
 farna:{...ART.id,topp:[[0,4],[.08,17],[.2,27],[.42,31],[.7,24],[1,12]],buk:[[0,5],[.08,17],[.25,28],[.45,31],[.7,24],[1,12]],farg:[0x3a3a2a,0xb9a468,0xf6eed2],fjall:11,mun:[.05,.09],stjart:[0x3c3a34,36,.3]},
 stensimpa:{...ART.gers,topp:[[0,6],[.08,22],[.2,32],[.34,27],[.6,14],[1,6]],buk:[[0,8],[.08,20],[.22,25],[.42,20],[.7,12],[1,5]],farg:[0x3a3020,0x7d6a44,0xd9ccaa],glans:.12,fjall:2.6,gal:.33,oga:[.15,-17,7,0xe0a040],mun:[.1,.16],monster:prick(5,8,.4,0x241c10,.6,.05),fenor:ART.gers.fenor.map(([p,,t])=>[p,0x7a6844,t]),stjart:[0x7a6844,20,.05]},
 vimma:{...ART.id,topp:[[0,5],[.07,14],[.2,25],[.42,33],[.7,21],[1,9]],buk:[[0,2],[.08,11],[.25,27],[.45,33],[.7,21],[1,9]],farg:[0x26313e,0xa9b6be,0xf4e2c4],mun:[1.6,.05],fenor:ART.id.fenor.map(([p,,t],i)=>[p,i?0xe0862e:0x39434c,t]),stjart:[0x39434c,40,.65]},
 karp:{...ART.ruda,x0:8,x1:226,topp:[[0,4],[.08,18],[.2,36],[.42,50],[.7,34],[1,14]],buk:[[0,6],[.1,20],[.26,36],[.48,42],[.72,30],[1,13]],farg:[0x4a3a16,0xb58a34,0xf0dca0],fjall:17,mun:[.5,.07],oga:[.1,-6,5.5,0xd8a838],stjart:[0x8a4a22,42,.5]},
 faren:{...ART.braxen,x0:22,x1:222,topp:[[0,2],[.08,10],[.22,24],[.42,33],[.68,20],[1,7]],buk:[[0,4],[.1,14],[.28,30],[.46,36],[.68,28],[1,7]],farg:[0x24505a,0xd6e4e4,0xfcfcf8],glans:.85,fjall:7,oga:[.09,-4,8,0xf0e6b0],stjart:[0x5c7076,40,.72]},
 nissoga:{...ART.lake,x0:18,x1:228,topp:[[0,3],[.06,9],[.2,12],[.5,12],[.8,10],[1,7]],buk:[[0,4],[.06,10],[.2,12],[.5,12],[.8,10],[1,7]],farg:[0x8a6a3a,0xdcbf86,0xfaf0d4],fjall:2,oga:[.06,-5,3.4,0xe0a040],gal:.13,mun:[.3,.04],monster:(u,v)=>[0x3e2a14,abs(v+.05)<.32&&((u*15)%1)<.6&&u>.12?.8:abs(v+.75)<.2&&((u*18)%1)<.5?.6:0],
  fenor:[[[[112,82],[118,62],[132,64],[138,82]],0xcaa86a],[[[164,100],[170,116],[182,112],[186,100]],0xcaa86a],[[[52,100],[60,114],[72,110],[66,98]],0xcaa86a,1]],stjart:[0xcaa86a,17,.05]},
 al:{...ART.lake,x0:4,x1:252,topp:[[0,3],[.05,9],[.14,14],[.4,14],[.75,10],[1,2]],buk:[[0,4],[.05,9],[.14,14],[.4,15],[.75,10],[1,2]],farg:[0x1c2218,0x5a5a30,0xe8dca0],glans:.5,fjall:2,oga:[.045,-4,3.6,0xd8b040],gal:.12,mun:[.1,.05],monster:null,
  fenor:[[[[96,80],[130,66],[200,70],[250,86]],0x2c3020],[[[124,104],[160,116],[214,110],[250,96]],0x5a5630],[[[36,98],[46,112],[58,108],[48,96]],0x3c3e24,1]],stjart:[0x2c3020,7,.02]},
 festfisk:{...ART.abborre,topp:[[0,3],[.08,19],[.22,36],[.4,42],[.68,28],[1,10]],farg:[0xd81e8c,0xff8a3a,0xffe45a],glans:.8,fjall:9,oga:[.12,-8,10,0x46e0ff],mun:[-1.1,.1],hatt:1,monster:randig(34,0x35d0ff,.95,1.1),
  fenor:ART.abborre.fenor.map(([p,,t],i)=>[p,[0x7a3cff,0x35d0ff,0x46e06a,0xff3c6a,0xffe04a][i%5],t]),stjart:[0x7a3cff,40,.6]}})
// den ena som inte är en fisk
ART.baver={x0:16,x1:206,y:92,topp:[[0,8],[.06,20],[.14,30],[.24,31],[.42,46],[.68,48],[.9,30],[1,8]],buk:[[0,8],[.08,19],[.2,26],[.42,40],[.7,43],[.9,30],[1,10]],farg:[0x3e2413,0x7d4e2a,0xb08452],glans:.14,pals:1,oga:[.13,-13,4.6,0x1a100a],gal:0,mun:[.2,.09],fenor:[],stjart:null}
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
 if(!S.stjart){c.save();c.translate(236,100);c.rotate(.12);const g=c.createLinearGradient(0,-24,0,24);g.addColorStop(0,'#6a5a4e');g.addColorStop(1,'#2e2621');c.beginPath();c.ellipse(0,0,46,23,0,0,7);c.fillStyle=g;c.fill();c.clip();c.strokeStyle='rgba(18,12,8,.55)';c.lineWidth=1.3;for(let i=-90;i<90;i+=8)for(const k of [-1,1]){c.beginPath();c.moveTo(i,-30);c.lineTo(i+k*42,30);c.stroke()}c.restore()}
 else{const [f,h,g]=S.stjart,x=S.x1-6,y=S.y;for(const s of [-1,1])fena(c,[[x,y-s*1],[x+22,y+s*h*.78],[x+52,y+s*h],[x+52-22*g,y+s*h*.32],[x+4,y+s*7]],f)}
 for(const [P,f,t] of S.fenor)if(t!==1)fena(c,P,f,t)
 const im=c.getImageData(0,0,W,H),d=im.data,[ry,si,bu]=S.farg.map(hex)
 for(let x=S.x0;x<=S.x1;x++){const u=(x-S.x0)/L,T=top(u),B=buk(u)
  for(let y=floor(S.y-T-1);y<=S.y+B+1;y++){const dy=y-S.y,v=dy<0?dy/T:dy/B,kant=min(1,(1-abs(v))*(dy<0?T:B));if(kant<=0)continue
   let k=v<-.15?mix(ry,si,(v+1)/.85*.9):v<.3?mix(mix(ry,si,.9),si,(v+.15)/.45):mix(si,bu,(v-.3)/.5)
   const huvud=u<S.gal,f=S.fjall
   // fjällen: förskjutna rader av bågar, minst synliga mot buken
   if(S.pals){const n=brus(x*.75+y*.25,y*.13+x*.03),m=brus(x*.16,y*.1);k=k.map(z=>z*(.72+.36*n+.22*m))}   // päls
   else if(!huvud){const rad=floor(y/(f*.52)),q=((x+(rad%2)*f*.5)%f)/f-.5,p=(y%(f*.52))/(f*.52)-.5,b=hypot(q*1.5+.32,p*1.1);k=k.map(z=>z*(b>.68?.8:b<.34?1.1:1))
    if(abs(v+.12-.1*sin(u*PI))<.028&&x%4<3)k=k.map(z=>z*.62)}   // sidolinjen
   else k=mix(k,ry,.16+.12*brus(x*.12,y*.12)).map(z=>z*(.94+.1*brus(x*.35,y*.35)))
   if(S.monster){const [m,a]=S.monster(u,v);if(a>0)k=mix(k,hex(m),a)}
   // ljuset uppifrån: rund kropp, blänk på ryggsidan, mörkare längst ner
   const n=sqrt(max(0,1-v*v)),ljus=.5+.52*max(0,n*.62-v*.55)+.1*n,bl=max(0,1-abs(v+.42)/.2)**2*S.glans*(.55+.45*brus(x*.09,y*.3))
   k=k.map(z=>min(255,z*ljus*1.12+bl*165))
   if(huvud&&!S.pals){const g=abs(hypot((u-S.gal*.35)/(S.gal*.63),v*.86)-1);if(g<.06&&u>S.gal*.5)k=k.map(z=>z*(.45+g*7))}   // gällocket
   const i=(y*W+x)*4;d[i]=d[i]*(1-kant)+k[0]*kant;d[i+1]=d[i+1]*(1-kant)+k[1]*kant;d[i+2]=d[i+2]*(1-kant)+k[2]*kant;d[i+3]=max(d[i+3],kant*255)}}
 c.putImageData(im,0,0)
 for(const [P,f,t] of S.fenor)if(t===1)fena(c,P,f,1)
 // munnen och tänderna
 {const [lut,l]=S.mun,x=S.x0+2,y=S.y+1.5,X=S.x0+L*l,Y=y+lut*L*l*.5+2;c.strokeStyle='rgba(18,14,12,.85)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)/2,y+1,X,Y);c.stroke()
  if(S.tander){c.fillStyle='#f2ecd8';for(let i=1;i<7;i++){const q=x+(X-x)*i/7.2,w=y+(Y-y)*i/7.2;c.beginPath();c.moveTo(q-1.6,w);c.lineTo(q,w+(i%2?6:4));c.lineTo(q+1.6,w);c.fill()}}}
 if(S.pals){   // öronen, tassarna och framtänderna
  const el=(x,y,a,b,v,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,v,0,7);c.fill()}
  el(62,62,9,8,0,'#3a2112');el(63,64,5,4.5,0,'#8a5c40');el(17,84,6,5,.2,'#1d120c');el(14,83,1.6,1.2,0,'#6b5040')
  for(const [x,y,l] of [[78,128,1],[158,134,1.35]]){el(x,y,15*l,7*l,.25,'#35200f');for(let i=0;i<4;i++)el(x-12*l+i*3.4,y+3+i*1.6*l,4.5*l,1.7*l,.5,'#241509')}
  c.fillStyle='#f0a63c';c.strokeStyle='#7a4a10';c.lineWidth=.8;for(const x of [21,26.5]){c.beginPath();c.rect(x,95,5,12);c.fill();c.stroke()}
  c.strokeStyle='rgba(240,230,210,.55)';c.lineWidth=.8;for(const q of [-6,0,6]){c.beginPath();c.moveTo(26,88);c.quadraticCurveTo(40,90+q,54,90+q*1.7);c.stroke()}}
 {const [u,y,r,f,glas]=S.oga,x=S.x0+L*u,Y=S.y+y,[a,b,g]=hex(f);c.fillStyle='rgba(15,14,12,.55)';c.beginPath();c.arc(x,Y,r+1.3,0,7);c.fill()
  const q=c.createRadialGradient(x,Y,r*.3,x,Y,r);q.addColorStop(0,`rgb(${a*.7|0},${b*.7|0},${g*.7|0})`);q.addColorStop(1,`rgb(${a},${b},${g})`);c.fillStyle=q;c.beginPath();c.arc(x,Y,r,0,7);c.fill()
  c.fillStyle=glas?'#8f9a86':'#0b0b0c';c.beginPath();c.arc(x,Y,r*.52,0,7);c.fill();c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.arc(x-r*.28,Y-r*.34,r*.2,0,7);c.fill()}
 if(S.hatt){const x=S.x0+L*.27,y=S.y-top(.27)+5,h=48;c.save();c.translate(x,y);c.rotate(-.16);c.beginPath();c.moveTo(-23,0);c.lineTo(0,-h);c.lineTo(23,0);c.quadraticCurveTo(0,9,-23,0);c.fillStyle='#ffd21f';c.fill();c.save();c.clip();c.lineWidth=8;for(let i=0;i<5;i++){c.strokeStyle=['#e8327c','#2aa8ff'][i%2];c.beginPath();c.moveTo(-34,2-i*15);c.lineTo(34,-14-i*15);c.stroke()}c.restore();c.strokeStyle='#5a2a10';c.lineWidth=1.4;c.stroke();for(let i=0;i<9;i++){c.fillStyle=['#ffffff','#ff5a9a','#46e0ff'][i%3];c.beginPath();c.arc(Math.cos(i*.7)*7,-h+Math.sin(i*.7)*7,4.6,0,7);c.fill()}c.restore()}
 return cv}
const klara={}
export const harBild=art=>!!ART[art]   // William 0.182: till kontrollen i fiskregler.js
export const fiskduk=art=>klara[art]??=mala(art)
// en mörkgrå skugga av fisken, till fiskar man inte har fångat (Fiskopedia)
export function fiskskugga(art){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.drawImage(fiskduk(art),0,0);c.globalCompositeOperation='source-in';c.fillStyle='#3a4047';c.fillRect(0,0,W,H);return cv.toDataURL()}
// en liten pixlad fisk till minispelet: varje ruta är medelfärgen, i få färger, med mörk kontur
export function fiskpixel(art,w=30,h=19){
 const cv=document.createElement('canvas');cv.width=w+2;cv.height=h+2;const c=cv.getContext('2d',{willReadFrequently:true});c.imageSmoothingQuality='high';c.drawImage(fiskduk(art),1,1,w,h)
 const im=c.getImageData(0,0,w+2,h+2),d=im.data,ut=new Uint8ClampedArray(d),pa=(x,y)=>x>=0&&y>=0&&x<w+2&&y<h+2&&d[(y*(w+2)+x)*4+3]>110
 for(let y=0;y<h+2;y++)for(let x=0;x<w+2;x++){const i=(y*(w+2)+x)*4;if(pa(x,y)){for(let k=0;k<3;k++)ut[i+k]=min(255,floor(min(255,d[i+k]*1.18+8)/26)*26+10);ut[i+3]=255}
  else if(pa(x-1,y)||pa(x+1,y)||pa(x,y-1)||pa(x,y+1)){ut[i]=16;ut[i+1]=22;ut[i+2]=34;ut[i+3]=255}else ut[i+3]=0}
 im.data.set(ut);c.putImageData(im,0,0);return cv}
export function fiskbild(art,stjarna){
 const b=klara[art]??=mala(art),cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=7;c.shadowOffsetY=4;c.drawImage(b,0,0);c.shadowColor='transparent'
 if(stjarna){c.translate(254,146);c.beginPath();for(let i=0;i<10;i++){const r=i%2?11:26,a=-PI/2+i*PI/5;c.lineTo(cos(a)*r,sin(a)*r)}c.closePath();c.fillStyle=stjarna;c.fill();c.lineWidth=5;c.strokeStyle='#0b1d27';c.stroke()}
 return '<img class="fsk" alt="" src="'+cv.toDataURL()+'">'}
