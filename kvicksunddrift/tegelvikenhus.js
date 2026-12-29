// Oskar 0.243: husen på Tegelviken (Ringvägen), Sundbyviksvägen och Gäddvägen efter gatubilder, modellerade i Blender (bygg-tegelviken.py, tegelviken-data.js).
// Körs i platser.js efter sodravillor. Husen ersätter de vanliga husen på samma plats. Skolan och Anderssons hus är byggda sedan tidigare och rörs inte.
import {heightAt} from './terrain.js'
import {HUSEN} from './tegelviken-data.js'
const {cos,sin,hypot,PI}=Math
const avkoda=(t,A)=>new A(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer)
const VIT=0xf2f0e8,ASF=0x5f6166,GRUS=0x9a9184,STEN=0x8f6a5c,PLATTA=0x9c968c
// [modell, gamla husets plats i kartan (eller null), x, z, vinkel, kollisioner [f,r,bredd,djup], infarter [f,r,riktning,bredd,färg], mot gatan [sort, från f/r, till f/r]]
// riktning: 'r' = ut från långsidan r-, 'R' = ut från r+, 'f' = ut från gaveln f+. Första talet i golv: 'g' = golvet i höjd med marken framför porten.
const RING=[
 ['rv_vit',[1065.85,107.03],1065.85,107.03,.0347,[[0,0,14.1,8.6]],[[0,-5.8,'r',1.4,PLATTA]],null],
 ['rv_funkis',[984.1,90.26],984.1,90.26,3.4673,[[0,1.2,22.6,10.8],[-6.4,-4.5,9.8,4.2]],[],null],
 ['rv_terra',[948.66,71.35],948.66,71.35,-2.6974,[[0,0,19.2,11.2]],[[4.8,-5.6,'r',6.4,ASF]],null],
 ['rv_beige',[923.1,120.87],923.1,120.87,-.0345,[[0,0,23.4,9.4],[7,6,6.8,3]],[[.6,-4.7,'r',2,PLATTA]],['buskar',-11,-2]],
 ['rv_rod',[866.09,114.3],866.09,114.3,-.0496,[[0,0,14.9,8.6],[0,-5.2,3.8,1.9]],[[0,-6.2,'r',1.6,PLATTA]],['hack',-8.5,8.5,0x4c7a3a,1.3]],
 ['rv_souterrang',[822.2,116.12],822.2,116.12,1.9791,[[0,0,13.2,12]],[[4.1,-6,'r',3.6,ASF]],null,'g']]
const SUND=[
 ['sb_gragron',[1131.95,100.22],1131.95,100.22,1.5877,[[0,.2,13.4,9],[-4.7,5.5,3.4,1.6],[.1,-5.5,6.6,2.4]],[[1.5,-7.6,'r',1.8,PLATTA]],['stenkant',-7,8]],
 ['sb_vit',[1134.27,54.77],1134.27,54.77,1.5967,[[0,0,12.6,9],[0,-5.4,5.4,1.8]],[[0,-7,'r',1.8,GRUS]],['hack',-8,8,0x4a7a38,1.05]],
 ['sb_gra',[1126.99,28.04],1126.99,28.04,1.5862,[[0,0,13.2,9],[0,-5.4,3.4,1.8]],[[0,-6.2,'r',1.6,PLATTA]],null],
 ['sb_gragarage',null,1136.2,38,.0231,[[0,2.2,7.8,4],[-3.8,-2,.2,4.4]],[[3.9,0,'f',8,ASF]],null,'g'],
 ['sb_gul',[1136.17,6.63],1136.17,6.63,1.5956,[[0,0,12.6,9],[0,-5.4,5.4,1.8]],[[0,-7,'r',1.8,GRUS]],['hack',-7,7.5,0x3f6f33,1.1]],
 ['sb_gulgarage',[1136.33,-7.8],1136.33,-7.8,.0211,[[0,-1.9,10.4,4.4],[-5.1,2.2,.2,3.8]],[[5.2,0,'f',7.4,GRUS]],null,'g'],
 ['sb_rod',[1139.24,-24.94],1139.24,-24.94,1.5914,[[0,0,12.6,9],[0,-5.4,5.4,1.8]],[[0,-7,'r',1.6,PLATTA]],['plank',-7.5,8]],
 ['sb_morkgron',[1176.33,97.08],1176.33,97.08,PI,[[0,0,12.2,8],[1.4,-5.8,6,3.6]],[[6.1,1.5,'f',5,ASF]],['spjal',2,11]],
 ['sb_morkgarage',[1158.43,103.67],1159.6,104.6,-1.532,[[0,0,10,5.4]],[[5,0,'f',4,ASF]],null,'g'],
 ['sb_bla',[1170.38,73.52],1170.38,73.52,.0246+PI,[[4.8,2.5,14.1,9.4],[-6.9,0,9.8,16]],[[11.8,1.8,'f',9,ASF]],['spjal',-10,-3.4]],
 ['sb_tegel',[1171.15,38.86],1171.15,38.86,.0231+PI,[[3.9,.1,9.8,16.7],[-5,1.9,8.1,10.2]],[[8.8,1.4,'f',1.8,PLATTA]],['hack',-13,10,0x3d6a30,1.75]],
 ['sb_tegel2',[1182.53,9.86],1182.53,9.86,-1.5562,[[0,4,19.6,9.5],[.8,-4.7,10,8]],[[.8,-8.7,'r',1.8,PLATTA]],['tuja',-9,7]],
 ['sb_tegelgarage',[1172.07,-6.59],1172.07,-6.59,.026+PI,[[0,0,11.4,8.7]],[[5.7,0,'f',5.4,ASF]],null,'g'],
 ['sb_storrod',[1173.14,-22.53],1173.14,-22.53,3.1683,[[0,0,12.6,9.1],[7.2,.9,1.9,3.2]],[[8.3,0,'f',9,GRUS]],['block',-9,-5]],
 ['sb_rodgarage',[1158.74,-32.55],1159.4,-33.4,1.6006,[[0,0,7.7,8.2]],[[3.9,0,'s',7,GRUS]],null,'g'],
 ['sb_andgul',[1131.49,-53.76],1131.49,-53.76,-.1609,[[0,0,11.9,9]],[],null],
 ['sb_andgarage',null,1141,-58,1.41,[[0,0,7.8,5.5]],[[3.9,0,'s',4,ASF]],null,'g'],
 ['sb_dubbelgarage',[1152.76,-66.29],1154.6,-68.6,1.5255,[[0,0,13,8.2]],[[6.5,0,'s',7,STEN]],null,'g'],
 ['sb_gullang',[1174.98,-63.87],1175.6,-63.87,2.9834,[[0,0,18.6,8.6],[-5.6,6.3,7.3,4]],[],null]]
const GADD=[
 ['gv_tegel1',[784.46,217.08],784.46,217.08,.7606+PI,[[0,0,14.9,9.2]],[[4.4,-4.6,'r',6.4,ASF]],['mur',-7.4,.8]],
 ['gv_tegel2',[763.27,196.3],763.27,196.3,.765+PI,[[0,0,17,9]],[[7.2,-4.5,'r',2.6,ASF]],null],
 ['gv_gul',[745.16,178.69],745.16,178.69,-2.3835,[[0,0,14,10],[8.95,-.3,3.9,6.6],[4,-5.8,3,1.6]],[[8.6,-3.6,'r',5.6,PLATTA]],['hack',-8.5,5.2,0x4d7f3a,1.5]],
 ['gv_gra',[724.52,159.67],724.52,159.67,.7489+PI,[[0,0,14.8,9.1],[-3.4,-5.4,2.2,1.8]],[[9.3,-4.4,'r',4.4,STEN]],['stenkant',-8.5,6.8]],
 ['gv_balkong',[708.05,135.33],708.05,135.33,3.8568,[[0,1.7,15.2,9],[5.25,-4.5,4.7,3.4]],[[4.9,-6.2,'r',4.6,ASF]],['mur',-9,2.2]],
 ['gv_ljus',[687.72,116.39],687.72,116.39,-2.3453,[[0,0,15,9.3]],[[-5.6,-4.7,'r',4,ASF]],['hack',-3,9.5,0x47763a,1.2]],
 ['gv_garage',[737.83,221.99],737.83,221.99,-.821,[[-2,0,9.3,9.6],[4.65,.5,4.1,9]],[[4.65,5.1,'k',4,ASF]],null],
 ['gv_tegelgavel',[712.28,204.9],712.28,204.9,-.7938,[[0,0,13.4,9],[-1.6,6.4,.2,3.6]],[[5,6.5,'f',4,ASF]],['spjal',-9.5,4.2]],
 ['gv_vit',[695.52,183.04],695.52,183.04,-.8081,[[0,0,14.2,10.4]],[[4.9,5.3,'k',3.4,ASF]],['mur',-7.4,5]],
 ['gv_rod',[674.28,163],674.28,163,-.8025,[[0,0,13.6,9.4],[-1.5,-6.4,.2,3.6]],[[5,-6.6,'f',4,PLATTA]],['berberis',-4,8]],
 ['gv_elva',[652.9,146.25],652.9,146.25,2.4035+PI,[[0,0,20.2,10.4],[6.2,7.3,6,4.2]],[[9.2,7.3,'f',4,ASF]],['hack',-7.5,4.8,0x37602c,1.35]],
 ['gv_vandplan',[636.74,117.6],636.74,117.6,-.4235,[[0,.2,16,8.2]],[[8,-1.6,'f',3.8,ASF]],['spjal',.9,6]]]
const ALLA=[...RING,...SUND,...GADD]
export function tegelvikenhus(D,K){
 const p=(q,f,r)=>[q[2]+cos(q[4])*f-sin(q[4])*r,q[3]+sin(q[4])*f+cos(q[4])*r]
 for(const q of ALLA)if(q[1])for(const h of D.houses)if(hypot(h[0]-q[1][0],h[1]-q[1][1])<.3)h.gone=true
 const inne=(x,z,m)=>ALLA.some(q=>{const u=x-q[2],v=z-q[3],f=u*cos(q[4])+v*sin(q[4]),r=v*cos(q[4])-u*sin(q[4]);return q[5].some(([a,b,w,d])=>Math.abs(f-a)<w/2+m&&Math.abs(r-b)<d/2+m)})
 // gatorna husen ligger vid
 const VAGAR=D.roads.filter(r=>/^(Gäddvägen|Ringvägen|Sundbyviksvägen)$/.test(r[2]||r[1]||''))
 const narvag=(x,z)=>{let b=1e9,ut=null;for(const r of VAGAR){const v=r[0];for(let i=1;i<v.length;i++){const [X,Z]=v[i-1],u=v[i][0]-X,q=v[i][1]-Z,L=u*u+q*q||1,t=Math.max(0,Math.min(1,((x-X)*u+(z-Z)*q)/L)),d=hypot(x-X-u*t,z-Z-q*t)-r[1]/2;if(d<b){b=d;ut=[d,X+u*t,Z+q*t,r[1]/2,Math.atan2(q,u)]}}}return ut}
 // ---- infarterna: från porten rakt ut till vägkanten, i små rutor som följer marken. 'k' går ut åt sidan och sedan fram till vägen, 's' är en kort plan framför porten
 const INF=[]
 const rutor=(A,v,l,w,c)=>{const n=Math.max(1,Math.ceil(l/2.2)),m=Math.max(1,Math.ceil(w/2.6)),P=(s,t)=>[A[0]+cos(v)*s-sin(v)*t,A[1]+sin(v)*s+cos(v)*t]
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=l*i/n,b=l*(i+1)/n,d=-w/2+w*j/m,e=-w/2+w*(j+1)/m;K.area([P(a,d),P(b,d),P(b,e),P(a,e)],.04,c)}
  K.GLANTOR.push([P(0,-w/2),P(l,-w/2),P(l,w/2),P(0,w/2)]);const e=[A,P(l+1,0),w];e.gone=e.oppen=true;D.entries.push(e);INF.push([...A,v,l,w])}
 const tillvag=(A,v)=>{for(let s=0;s<45;s+=.4)if(narvag(A[0]+cos(v)*s,A[1]+sin(v)*s)[0]<.1)return s;return 7}
 // tomterna: de slumpade staketen, gångarna och häckarna byts mot de riktiga
 const inuti=(P,x,z)=>{let i=false;for(let j=0,k=P.length-1;j<P.length;k=j++){const [a,b]=P[j],[c,d]=P[k];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)i=!i}return i}
 for(const P of D.yards)if(ALLA.some(q=>inuti(P,q[2],q[3])))P.utan=true
 D.fences=D.fences.filter(([[x,z],[X,Z]])=>hypot((x+X)/2-1134.62,(z+Z)/2-76.59)<11||!ALLA.some(q=>q[1]&&hypot((x+X)/2-q[2],(z+Z)/2-q[3])<21.5))
 for(const e of D.entries)if(ALLA.some(q=>q[1]&&hypot(e[0][0]-q[1][0],e[0][1]-q[1][1])<13&&!(hypot(e[0][0]-1134.62,e[0][1]-76.59)<9)))e.gone=true
 for(const q of ALLA)for(const [f,r,rikt,w,c] of q[6]){
  const A=p(q,f,r),v=q[4]+(rikt==='r'?-PI/2:rikt==='R'||rikt==='k'?PI/2:0)
  if(rikt==='s'){rutor(A,v,6,w,c);continue}
  if(rikt==='k'){rutor(A,v,5,w,c);const B=p(q,f-w/2,r+2.5);rutor(B,q[4],tillvag(B,q[4]),5,c);continue}
  rutor(A,v,tillvag(A,v),w,c)}
 const paInfart=(x,z,m)=>INF.some(([a,b,v,l,w])=>{const u=x-a,q=z-b,s=u*cos(v)+q*sin(v),t=q*cos(v)-u*sin(v);return s>-1&&s<l+3&&Math.abs(t)<w/2+m})
 D.fences=D.fences.filter(([[x,z],[X,Z]])=>{for(let i=0;i<=6;i++)if(paInfart(x+(X-x)*i/6,z+(Z-z)*i/6,.4))return false;return true})
 D.trees=D.trees.filter(t=>!inne(t[0],t[1],1.8)&&!paInfart(t[0],t[1],.8));const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||inne(x,z,1.8)||paInfart(x,z,.8)
 // ---- husen
 const hus=q=>{const [namn,,x,z,a,hinder,inf]=q,g=q[8]==='g'
  let y=-1e9
  if(g){const [f,r,rikt,w]=inf[0];for(const t of [-w/2,0,w/2]){const [u,v]=rikt==='r'?p(q,f+t,r-.3):p(q,f+.3,r+t);y=Math.max(y,heightAt(D,u,v)+.07)}}
  else for(const [f,r,w,d] of hinder)y=Math.max(y,K.span(D,...p(q,f,r),a,w,d)[1]+.12)
  q.y=y;const c=cos(a),s=sin(a)
  for(const [farg,[P,I]] of Object.entries(HUSEN[namn])){const v=avkoda(P,Int16Array),ut=[];for(const i of avkoda(I,Uint16Array)){const f=v[i*3]*.001,h=v[i*3+1]*.001,r=v[i*3+2]*.001;ut.push(x+c*f-s*r,y+h,z+s*f+c*r)}K.POLY.push([+farg,ut])}
  const S=K.site(x,z,a,y,D);for(const h of hinder)S.solid(...h)}
 const los=(x,z,v)=>K.site(x,z,v,heightAt(D,x,z),D)
 // ---- det som står mot gatan: följer vägkanten framför huset och lämnar öppet för infarterna
 const kant=q=>{const m=q[7];if(!m)return
  const [sort,A,B,farg,hojd]=m,gavel=/^(gv_(tegelgavel|vit|rod|elva|vandplan)|sb_(morkgron|bla|tegel|storrod))$/.test(q[0]),steg=sort==='spjal'?1.6:sort==='tuja'?1.3:1.5,n=Math.round((B-A)/steg),l=(B-A)/n
  for(let i=0;i<n;i++){
   const t=A+(i+.5)*l,P=gavel?p(q,9,t):p(q,t,-7),w=narvag(...P);if(!w)continue
   const d=w[0]+w[3]||1,ut=w[3]+(sort==='tuja'?2:sort==='hack'||sort==='berberis'||sort==='buskar'?1.7:1.1),x=w[1]+(P[0]-w[1])/d*ut,z=w[2]+(P[1]-w[2])/d*ut
   if(paInfart(x,z,l/2+.25)||inne(x,z,.7)||D.junctions.some(j=>hypot(j[0]-x,j[1]-z)<j[2]+2))continue
   const T=los(x,z,w[4]),j=i*7%5
   if(sort==='hack'){T.b(0,0,hojd/2-.1,l+.08,hojd+.2,1.05,i%2?farg:farg+0x030503);T.solid(0,0,l,1)}
   if(sort==='berberis'){T.s(0,0,.5,l+.7,1.15,1.3,[0x5b2f31,0x6a3a33,0x4b6a35][i%3]);T.s(.4,.2,.75,.9,.7,.9,[0x74403a,0x55703a,0x5b2f31][i%3]);T.solid(0,0,l,.9)}
   if(sort==='buskar'){T.s(0,0,.55,2,1.3+j*.1,1.5,[0x4f7f3c,0x5d8a45,0x47763a][i%3]);T.solid(0,0,l,.9)}
   if(sort==='tuja'){const h=2.3+.25*sin(i*2.1);T.b(0,0,h*.45,1.34,h*.9,1.15,i%2?0x2f5a2a:0x35622f);T.s(0,0,h*.88,1.5,.8,1.3,0x3a6a33);T.solid(0,0,l,1.1)}
   if(sort==='mur'){T.b(0,0,.35,l+.03,1.3,.24,0xf0efe9);T.b(0,0,1.04,l+.04,.1,.34,0x26272a);T.b(0,0,-.02,l+.03,.3,.28,0x26272a);T.solid(0,0,l,.35)}
   if(sort==='stenkant'){T.b(0,0,.12,l+.03,.62,.4,i%2?0x8b877e:0x7f7b73);for(const f of [-.45,0,.45])T.s(f,.3,.42,.5,.3,.42,i%2?0xa19c92:0x928e85);T.solid(0,0,l,.4)}
   if(sort==='block'){T.s(0,0,.22,1.3,.8,.95,i%2?0x8a857c:0x98938a);T.solid(0,0,1.1,.8)}
   if(sort==='spjal'){for(const y of [.35,.8])T.b(0,0,y,l+.02,.07,.05,VIT);for(let k=0;k<8;k++)T.b(-l/2+(k+.5)*l/8,.04,.55,.11,.95,.03,VIT);T.b(-l/2,0,.55,.12,1.2,.12,VIT);T.solid(0,0,l,.2)}
   if(sort==='plank'){for(const y of [.45,.85])T.b(0,0,y,l+.02,.16,.05,VIT);T.b(-l/2,.05,.5,.12,1.15,.12,VIT);T.solid(0,0,l,.2)}}}
 const brevlada=(q,f,r,c=0x2c2e31)=>{const [x,z]=p(q,f,r),T=los(x,z,q[4]);T.b(0,0,.6,.34,1.2,.34,c);T.b(0,0,1.22,.4,.08,.4,0x222427);T.solid(0,0,.34,.34)}
 const pelartuja=(q,f,r,h)=>{const [x,z]=p(q,f,r),T=los(x,z,0);T.s(0,0,h*.4,1.5,h*.85,1.5,0x2c5228);T.s(0,0,h*.7,1.05,h*.65,1.05,0x33602e);T.solid(0,0,1,1)}
 const gran=(q,f,r,h)=>{const [x,z]=p(q,f,r),T=los(x,z,f);T.cyl(0,0,h*.2,.16,h*.5,0x5d4634);for(const [y,b] of [[.24,.5],[.42,.42],[.6,.32],[.76,.22],[.9,.12]])T.s(0,0,h*y,h*b,h*.24,h*b,y>.5?0x2c5531:0x264b2b);T.solid(0,0,.5,.5)}
 const Q=n=>ALLA.find(q=>q[0]===n)
 K.zon(940,100,480,()=>{for(const q of RING){hus(q);kant(q)}
  for(const [f,h] of [[-7.5,6.5],[-4.4,7.6],[3.4,7],[6.4,8]])gran(Q('rv_vit'),f,-7.4-(f&1),h)   // granarna framför vita huset
  pelartuja(Q('rv_rod'),-9.4,-4,3.4)})
 K.zon(1155,20,480,()=>{for(const q of SUND){hus(q);kant(q)}
  brevlada(Q('sb_gul'),2.2,-10,VIT);brevlada(Q('sb_rod'),2.2,-8.4,VIT);brevlada(Q('sb_morkgron'),17,6.4,0x5a6166)
  pelartuja(Q('sb_morkgarage'),6.4,2.9,3.2)})
 K.zon(715,165,480,()=>{for(const q of GADD){hus(q);kant(q)}
  for(const f of [-7.6,-6.1,-4.6])pelartuja(Q('gv_balkong'),f,-7.6,4.8)
  pelartuja(Q('gv_tegel2'),-3.7,-7,4.4);pelartuja(Q('gv_tegelgavel'),8.6,-7,3.6);pelartuja(Q('gv_vit'),3,-7.6,4.2);pelartuja(Q('gv_garage'),9.4,-6.4,4.4)
  brevlada(Q('gv_tegel2'),3.4,-9.6);brevlada(Q('gv_vit'),9.6,-6.9)
  // lyktorna på muren vid tegelhuset längst ner
  for(const f of [-7,-3,.4]){const [x,z]=p(Q('gv_tegel1'),f,-7),w=narvag(x,z),d=w[0]+w[3],T=los(w[1]+(x-w[1])/d*(w[3]+1.1),w[2]+(z-w[2])/d*(w[3]+1.1),w[4]);T.b(0,0,1.18,.08,.25,.08,0x1f2022);T.b(0,0,1.42,.24,.3,.24,0xe9dfb8);T.b(0,0,1.6,.32,.07,.32,0x1f2022)}})
}
