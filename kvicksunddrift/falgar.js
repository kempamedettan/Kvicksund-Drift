// William 0.222: nio fälgar som går att ha på alla bilar med vanliga hjul (sorten falgtyp i KVKIT, world.js). 0 = bilens egna.
// Fälgen ligger utanpå däckets sida: x utåt, däcket slutar vid x = 0,152 och fälgen har radien 0,26. Hjulen är symmetriska runt x-axeln.
// Vita ytor får fälgens färg, mörka ytor (hålen) förblir mörka. Ny fälg: ett namn sist och en funktion på samma plats. Högst tio.
export const FALGAR=['Original','Tio ekrar','Nätfälg','Fyrblad','Djup skål','Turbin','Stålfälg','Delade ekrar','Slät skiva','Diamant']
const {cos,sin,PI,hypot}=Math,TAU=PI*2,VIT=[1,1,1],MORK=[.09,.1,.12],GRA=[.62,.64,.68]
function bygg(){
 const p=[],c=[],tri=(a,b,d,f)=>{p.push(...a,...b,...d);for(let i=0;i<3;i++)c.push(...f)}
 // en form i hjulets plan, L = [[y,z],...] motsols sett utifrån, mellan djupen x0 och x1 (listan kan ha egen höjd per punkt: [y,z,x])
 const platta=(L,x0,x1,f)=>{const T=L.map(q=>[q[2]??x1,q[0],q[1]]),B=L.map(q=>[x0,q[0],q[1]]);for(let i=1;i<L.length-1;i++)tri(T[0],T[i],T[i+1],f);for(let i=0;i<L.length;i++){const j=(i+1)%L.length;tri(B[i],B[j],T[j],f);tri(B[i],T[j],T[i],f)}}
 // varv: [[radie, x],...] inifrån och ut
 const varv=(K,f,n=28)=>{for(let i=1;i<K.length;i++)for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU,q=(r,x,v)=>[x,r*cos(v),r*sin(v)],A=q(K[i-1][0],K[i-1][1],a),B=q(K[i][0],K[i][1],a),C=q(K[i][0],K[i][1],b),D=q(K[i-1][0],K[i-1][1],b);tri(A,B,C,f);if(K[i-1][0]>0)tri(A,C,D,f)}}
 const pol=(r,v)=>[r*cos(v),r*sin(v)]
 // en eker från radien a till b med bredden u vid navet och w ytterst. sned = hur mycket den vrids utåt
 const eker=(v,a,b,u,w,x0,x1,f=VIT,sned=0,x2=x1)=>{const d=(r,s,o,x)=>[r*cos(v+o)-s*sin(v+o),r*sin(v+o)+s*cos(v+o),x];platta([d(a,-u/2,0,x1),d(b,-w/2,sned,x2),d(b,w/2,sned,x2),d(a,u/2,0,x1)],x0,x1,f)}
 return {p,c,tri,platta,varv,pol,eker,
  kant:(inre=.222,djup=.158)=>{varv([[inre,djup],[inre+.008,.17],[.25,.172],[.262,.153]],VIT);varv([[0,djup-.002],[inre+.002,djup-.002]],MORK)},
  nav:(r=.045,x=.182)=>{varv([[0,x],[r*.8,x],[r,x-.006],[r,.156]],GRA,16)},
  mutter:(n,r)=>{for(let i=0;i<n;i++){const [y,z]=pol(r,i/n*TAU);platta([0,1,2,3,4,5].map(k=>[y+.0085*cos(k*PI/3),z+.0085*sin(k*PI/3)]),.156,.183,GRA)}}}
}
const RIT=[null,
 b=>{b.kant();for(let i=0;i<10;i++)b.eker(i*TAU/10,.03,.228,.024,.02,.156,.176);b.nav(.05)},
 b=>{b.kant(.226);for(let i=0;i<14;i++)for(const s of [-1,1])b.eker(i*TAU/14,.05,.23,.012,.011,.156,.173,VIT,s*.42);b.varv([[0,.174],[.062,.174],[.068,.157]],VIT);b.nav(.03);b.mutter(5,.05)},
 b=>{b.kant();for(let i=0;i<4;i++)b.eker(i*TAU/4,.0,.229,.1,.075,.156,.177);b.varv([[0,.18],[.066,.18],[.075,.157]],VIT);b.nav(.036,.188);b.mutter(5,.053)},
 b=>{b.varv([[.155,.153],[.17,.156],[.235,.172],[.25,.176],[.262,.153]],VIT);b.varv([[0,.1525],[.158,.1535]],MORK);for(let i=0;i<5;i++)b.eker(i*TAU/5,0,.158,.05,.038,.1525,.162);b.nav(.036,.17);for(let i=0;i<20;i++){const [y,z]=b.pol(.165,i/20*TAU);b.platta([[y-.005,z-.005],[y+.005,z-.005],[y+.005,z+.005],[y-.005,z+.005]],.153,.165,GRA)}},
 b=>{b.kant();for(let i=0;i<9;i++)b.eker(i*TAU/9,.04,.229,.03,.052,.156,.18,VIT,.55,.166);b.varv([[0,.181],[.055,.181],[.062,.157]],VIT);b.nav(.03,.187)},
 b=>{b.varv([[0,.166],[.07,.166],[.095,.16],[.2,.164],[.222,.158],[.236,.172],[.25,.172],[.262,.153]],VIT);for(let i=0;i<8;i++){const [y,z]=b.pol(.152,i/8*TAU);b.varv([],VIT);const L=[];for(let k=0;k<12;k++)L.push([y+.027*cos(k/12*TAU),z+.027*sin(k/12*TAU)]);b.platta(L,.156,.1645,MORK)}b.nav(.04,.18);b.mutter(5,.06)},
 b=>{b.kant();for(let i=0;i<5;i++)for(const s of [-1,1])b.eker(i*TAU/5+s*.05,.03,.229,.026,.026,.156,.176,VIT,s*.14);b.varv([[0,.179],[.052,.179],[.06,.157]],VIT);b.nav(.03,.186);b.mutter(5,.043)},
 b=>{b.varv([[0,.181],[.06,.18],[.2,.17],[.246,.17],[.262,.153]],VIT,32);for(let i=0;i<10;i++)b.eker(i*TAU/10+.1,.14,.212,.007,.015,.156,.1765,MORK,.12);b.nav(.032,.187)},
 b=>{b.kant(.226);for(let i=0;i<6;i++){const v=i*TAU/6,q=(r,o,x)=>[r*cos(v+o),r*sin(v+o),x];for(const s of [-1,1]){const L=[q(.03,0,.184),q(.13,s*.34,.17),q(.229,s*.14,.17),q(.229,0,.178)];b.platta(s>0?[L[0],L[3],L[2],L[1]]:L,.156,.176,s>0?VIT:[.86,.87,.9])}}b.varv([[0,.187],[.034,.187],[.042,.157]],GRA,16)}]
const klar=[]
export function falgGeo(T,n){
 if(klar[n])return klar[n];const b=bygg();RIT[n](b);const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.computeVertexNormals();g.computeBoundingSphere();return klar[n]=g}
export const falgNat=T=>{const m=new T.Mesh(falgGeo(T,1),new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:90,specular:0x666a70}));m.name='nyfalg';m.visible=false;return m}
