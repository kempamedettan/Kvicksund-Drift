// Oskar: svart vinterparka med pälskantad luva till mannekängen (m2m.js). Digge har den i filmen på tåget (tagfilm.js).
// Allt ritas i figurens viloläge (armarna rakt ut åt sidorna, meter) och sitter fast på samma skelett, så jackan följer med i varje rörelse.
import * as T from './three.js'
const {sin,cos,PI,min,max,abs,sign}=Math
const SVART=[0x1c1d21,0x1f2025,0x141518],LADER=0x0d0d0f,SILVER=0xb9bec2,GUL=0xe0a63a
const slump=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)}
// tyg = [färgen, varannan ring, sömmarna]. Ungdomarna i Nyfors har samma jacka i andra färger (brak.js)
export function parka(m,{ben,skiva},[SV,SV2,SVM]=SVART){
 const P=[],C=[],I=[],W=[],c=new T.Color(),k0=m.r.matt?.arm||1
 // en punkt: läge, färg, ben (eller två ben med lika stor del)
 const punkt=(p,f,b)=>{c.set(f);P.push(...p);C.push(c.r,c.g,c.b);const [a,d]=[].concat(b);I.push(ben(a),d?ben(d):0,0,0);W.push(d?.5:1,d?.5:0,0,0)}
 const tri=(a,b,d,f,x,y=x,z=x)=>{punkt(a,f,x);punkt(b,f,y);punkt(d,f,z)}
 // rör av ringar: [[punkter], ben, färg]
 const ror=R=>{for(let i=0;i<R.length-1;i++){const [A,x,f]=R[i],[B,y]=R[i+1],n=A.length;for(let j=0;j<n;j++){const q=(j+1)%n;tri(A[j],B[j],B[q],f,x,y,y);tri(A[j],B[q],A[q],f,x,y,x)}}}
 const lock=(A,b,f,vand)=>{const m=[0,1,2].map(i=>A.reduce((s,p)=>s+p[i],0)/A.length);A.forEach((p,j)=>{const q=A[(j+1)%A.length];vand?tri(m,q,p,f,b):tri(m,p,q,f,b)})}
 const kub=new T.BoxGeometry(1,1,1).toNonIndexed().attributes.position,e=new T.Euler(),v=new T.Vector3()
 const lada=(x,y,z,w,h,d,f,b,rx=0,ry=0,rz=0)=>{e.set(rx,ry,rz);for(let i=0;i<36;i++){v.fromBufferAttribute(kub,i);v.set(v.x*w,v.y*h,v.z*d).applyEuler(e);punkt([v.x+x,v.y+y,v.z+z],f,b)}}
 // ---- kroppen: vadderade ringar efter figurens egen form
 const N=16,yta=y=>{const [w,a,b]=skiva(m,y);return [w+.034,a+.04,b+.034]},supe=(a,p)=>{const s=sin(a),q=cos(a);return [sign(s)*abs(s)**p,sign(q)*abs(q)**p]}
 const benet=y=>y<1.03?'pelvis':y<1.14?'spine_01':y<1.23?'spine_02':'spine_03'
 const ring=(y,ut=0,sk=1)=>{const [w,a,b]=yta(y);return Array.from({length:N},(_,j)=>{const [s,q]=supe(j/N*2*PI,.55);return [s*(w+ut)*sk,y,-.02+(q>0?q*(a+ut):q*(b+ut))*sk]})}
 const H=[[.845,.024],[.86,.03],[.95,.02],[1.02,.006],[1.05,.012],[1.13,.004],[1.2,.012],[1.27,.004],[1.35,.006],[1.42,-.004,.98],[1.465,-.01,.86],[1.5,-.02,.62]].map(([y,u,s],i)=>[ring(y,u,s),benet(y),i%2?SV:SV2]);ror(H);lock(H[0][0],'pelvis',SVM,true)
 // fickor och annat läggs på framsidan: F ger ytans djup
 const F=(x,y,ut=0)=>{const [w,a]=yta(y),t=min(.999,abs(x)/w);return -.02+(a+.006)*(1-t**3.64)**(1/3.64)+ut}
 const fram=(x,y,w,h,d,f,rz=0,ut=0)=>lada(x,y,F(x,y,ut),w,h,d,f,benet(y),0,Math.atan2(F(x-.02,y)-F(x+.02,y),.04),rz)
 for(let y=.875;y<1.43;y+=.05)fram(0,y,.085,.052,.02,SV2);for(let y=.875;y<1.43;y+=.05)fram(.044,y,.004,.052,.022,SVM)   // slån över dragkedjan
 fram(.012,.872,.018,.018,.03,SILVER)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)fram(s*(.115+i*.008),1.225-i*.032,.012,.036,.022,SVM,s*.24)                       // sneda handfickor
  fram(s*.108,1.252,.034,.04,.026,LADER,s*.2);fram(s*.142,1.1,.006,.05,.03,LADER)
  fram(s*.122,.985,.105,.075,.026,SV2);fram(s*.122,1.015,.112,.036,.034,SV,s*-.06);fram(s*.082,1.012,.022,.026,.042,LADER)}   // nederfickor med lock
 fram(-.118,1.352,.095,.034,.03,SV2);fram(-.118,1.334,.095,.004,.032,SVM)                                 // bröstfickans lock
 fram(.082,1.362,.036,.042,.026,LADER);for(let i=0;i<4;i++)fram(.082+i*.006,1.335-i*.03,.007,.034,.022,0x3a3c40,.18);fram(.08,1.29,.016,.05,.036,LADER);fram(.08,1.312,.012,.01,.044,SILVER)
 // gult band med karbinhake på höger bröst och en liten gul hälla på vänster
 for(let i=0;i<5;i++)fram(-.072-i*.002,1.392-i*.028,.03,.03,.034+i*.001,GUL,-.05);fram(-.07,1.424,.022,.042,.044,SILVER,.1);fram(-.07,1.4,.034,.01,.046,SILVER);fram(.07,1.43,.04,.014,.04,GUL,-.15);fram(.094,1.428,.014,.018,.044,SILVER)
 // ---- ärmarna
 for(const [s,n] of [[1,'l'],[-1,'r']]){const u='upperarm_'+n,l='lowerarm_'+n,a=(x,ry,rz)=>Array.from({length:12},(_,j)=>{const [p,q]=supe(j/12*2*PI,.75);return [s*x,1.482+p*ry*k0,-.068+(s>0?-q:q)*rz*k0]})
  ror([[a(.115,.06,.07),'spine_03',SV],[a(.15,.092,.108),['spine_03',u],SV],[a(.2,.104,.118),u,SV2],[a(.27,.098,.114),u,SV],[a(.34,.1,.113),u,SV2],[a(.41,.092,.106),u,SV],[a(.47,.094,.104),[u,l],SV2],[a(.53,.088,.098),l,SV],[a(.6,.092,.1),l,SV2],[a(.67,.086,.095),l,SV],[a(.715,.088,.096),l,SVM],[a(.716,.068,.077),l,SVM],[a(.73,.071,.08),l,SV2],[a(.742,.068,.077),l,SVM],[a(.756,.071,.08),l,SV2],[a(.768,.067,.076),l,SVM]])
  // jackans skört över låren när man sitter
  const t='thigh_'+n,b=(y,w,d)=>Array.from({length:12},(_,j)=>{const [p,q]=supe(j/12*2*PI,.6);return [s*.1+p*w,y,.004+q*d]})
  const L=m.r.matt?.leg||1,sk=[[b(.7,.112*L,.122*L),t,SVM],[b(.715,.116*L,.126*L),t,SV],[b(.8,.112*L,.124*L),t,SV2],[b(.88,.1*L,.115*L),t,SV]];ror(sk);lock(sk[0][0],t,SVM,true)}
 // fickan på vänster ärm
 lada(.345,1.482+.104*k0,-.05,.12,.026,.1,SV2,'upperarm_l');lada(.29,1.482+.112*k0,-.05,.03,.028,.05,LADER,'upperarm_l');lada(.325,1.482+.121*k0,-.03,.05,.012,.014,LADER,'upperarm_l',0,.3)
 // ---- kragen, luvan och pälsen. a = 0 är rakt fram, PI är bak
 const varv=(a,r,h)=>{const b=(1-cos(a))/2;return [sin(a)*(.168+.022*b)*r,1.462+.075*b+h,-.028+cos(a)*(.15+.045*b)*r]}
 const krage=h=>Array.from({length:16},(_,j)=>varv(j/16*2*PI,h?.8:.72,h?.02:-.05));ror([[krage(0),'spine_03',SVM],[krage(1),'spine_03',SV2]])
 for(const [x,y,z,w,h,d] of [[0,1.45,-.215,.3,.2,.11],[0,1.37,-.215,.21,.11,.09],[0,1.52,-.2,.24,.07,.08]]){const G=new T.IcosahedronGeometry(.5,1),q=G.attributes.position;for(let i=0;i<q.count;i++)punkt([x+q.getX(i)*w,y+q.getY(i)*h,z+q.getZ(i)*d],(i/3|0)%2?SV:SV2,'spine_03')}
 const PALS=[0xcbb791,0xb59c74,0xe2d5ba,0x9b835f,0xd6c5a2,0x7a654a,0xbfa880],oppen=.5,dir=new T.Vector3(),q1=new T.Vector3(),q2=new T.Vector3()
 for(let i=0;i<46;i++){const a=oppen+(2*PI-2*oppen)*i/45,p=varv(a,1,0);lada(p[0],p[1],p[2],.062,.058,.062,0xa38b67,'spine_03',a,a,0)}
 for(let i=0;i<430;i++){const a=oppen-.05+(2*PI-2*oppen+.1)*slump(i),t=slump(i+.31)*2*PI,p=varv(a,1,0)
  // tofsen pekar ut från ringen, mest utåt och uppåt
  dir.set(sin(a)*cos(t),sin(t),cos(a)*cos(t)).normalize();const l=(.05+.04*slump(i+.7))*(dir.y>.2||cos(t)>-.3?1:.6);q1.set(slump(i+.1)-.5,slump(i+.2)-.5,slump(i+.4)-.5).cross(dir).normalize().multiplyScalar(.0135);q2.crossVectors(dir,q1).normalize().multiplyScalar(.0135)
  const b=[p[0]+dir.x*.022,p[1]+dir.y*.022,p[2]+dir.z*.022],o=[b[0]+dir.x*l+(slump(i+.5)-.5)*.02,b[1]+dir.y*l+(slump(i+.6)-.5)*.02-.008,b[2]+dir.z*l],r=[0,1,2].map(j=>{const u=cos(j*2.094),w=sin(j*2.094);return [b[0]+q1.x*u+q2.x*w,b[1]+q1.y*u+q2.y*w,b[2]+q1.z*u+q2.z*w]}),f=PALS[i%7]
  for(let j=0;j<3;j++)tri(r[j],r[(j+1)%3],o,f,'spine_03')}
 const g=new T.BufferGeometry();for(const [n,a,k] of [['position',P,3],['color',C,3],['skinWeight',W,4]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(I,4));g.computeVertexNormals()
 const n=new T.SkinnedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x060607}));n.bindMode='detached';n.bind(m.sk,new T.Matrix4());n.castShadow=true;n.frustumCulled=false;g.boundingSphere=n.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4);n.raycast=()=>{};n.userData.ingenSno=true
 m.r.g.add(n);return n}
