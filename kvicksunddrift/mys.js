// Oskar 0.249: det som gör Stensjöpärlan levande innanför tejpen (testband.js): löv på marken och löv som faller, stenar i gruset,
// rök ur skorstenarna, och ljud: vinden i löven, regn på plåttaken, en radio i ett fönster och steg i grus. Allt rör sig på grafikkortet.
// De mjuka skuggorna intill hus och buskar ligger i mark.js, gräset i natur.js. #gammalmys i adressen stänger av alltihop.
import * as T from './three.js'
import {pa as lovpa,visas,hog,lovtraden,mark,SIDA} from './lov.js'
import {inne} from './testband.js'
import {vid,MYS,kval} from './mark.js'
const {sin,cos,sqrt,PI,min,max,hypot,floor,random}=Math
export const pa=()=>MYS&&lovpa()
export const trad=[],rokar=[]   // fylls av stensjo.js: [x,z,höjd,färger] och [x,y,z]
const RADIO=[-20.5,-434]
const u={cT:{value:0},cVind:{value:.1},cDir:{value:new T.Vector2(1,0)},cSno:{value:0},cP:{value:new T.Vector4(0,0,1,0)},cLjus:{value:1},cRegn:{value:0}}
const VAR='uniform float cT,cVind,cSno;uniform vec2 cDir;uniform vec4 cP;\n'
const slump=f=>()=>(f=f*16807%2147483647)/2147483647

function yta(k,extra,o={}){const m=new T.MeshLambertMaterial({side:T.DoubleSide,...o});m.userData.nyckel='mys'+k
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=VAR+(k.startsWith('fall')?'attribute float fall;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 q=instanceMatrix[3].xyz;mat3 M=mat3(instanceMatrix);float n=fract(q.x*7.31+q.z*3.17);'+extra+'}\n#endif')}
 m.customProgramCacheKey=()=>'mys'+k;return m}
const form=(p,n)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals();g.userData={lov:true,mys:true};return g}
// ett löv: fyra trekanter, lätt vikt längs mitten
const lovform=()=>{const A=[0,0,-.5],B=[0,.02,.5],M=[0,-.03,.02],L=[-.33,.1,-.04],R=[.33,.1,-.04],p=[A,L,M,L,B,M,A,M,R,M,B,R].flat();return form(p,Array(12).fill([0,1,0]).flat())}
function lagg(scene,g,m,L,namn,extra=0,fri=false){
 const o=new T.InstancedMesh(g,m,L.length),d=new T.Object3D(),c=new T.Color();d.rotation.order='YXZ'
 L.forEach(([x,y,z,s,a,b,e,f,sy],i)=>{d.position.set(x,y,z);d.rotation.set(b,a,e);d.scale.set(s,s*(sy||1),s);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,c.set(f))})
 o.receiveShadow=namn!=='rok';o.matrixAutoUpdate=false;o.userData.ingenSno=true;o.name='mys-'+namn;if(fri)o.computeBoundingSphere();else hog(o);o.boundingSphere.radius+=extra;scene.add(o);return o}

const MARKLOV=`transformed*=1.-smoothstep(.15,.6,cSno);
float d=distance(q.xz,cP.xy),k=cP.w*(1.-smoothstep(cP.z*.35,cP.z,d)),b=smoothstep(.93,1.,sin(dot(q.xz,cDir)*.35-cT*1.3+n*2.))*cVind;
vec3 o=vec3((q.xz-cP.xy)/max(d,.2)*k*.5,0.).xzy;o.y=k*(.25+.75*n)*(.7+.3*sin(cT*11.+n*40.))+b*.1*n;o.xz+=cDir*b*.2;
float w=(k*3.+b*1.2)*sin(cT*9.+n*30.);transformed.xy=mat2(cos(w),-sin(w),sin(w),cos(w))*transformed.xy;transformed+=(o*M)/dot(M[0],M[0]);`
const FALLOV=`float t=fract(cT/(8.+6.*n)+n*13.),w=cT*(1.6+n*2.)+n*50.;
transformed*=(1.-smoothstep(.15,.6,cSno))*smoothstep(0.,.04,t)*(1.-smoothstep(.97,1.,t));
transformed.yz=mat2(cos(w),-sin(w),sin(w),cos(w))*transformed.yz;transformed.xy=mat2(cos(w*.7),-sin(w*.7),sin(w*.7),cos(w*.7))*transformed.xy;
vec3 o=vec3(sin(w)*.45,-fall*t,cos(w*.8)*.45);o.xz+=cDir*t*(.5+5.*cVind);transformed+=(o*M)/dot(M[0],M[0]);`

// ---- Oskar 0.262: löv på hela kartan när Grafik står på Hög. Under varje lövträd (lov.js) ligger löv, och några singlar ner.
// Skogens rutor om 48 m byggs en i taget, högst en och en halv millisekund per bild, och bara nära kameran
const LANGT=65,rutor=new Map(),HOST=[0xcb9330,0xd4a63a,0xbd7f2c,0x9a6a2c,0xb0702a];let jobb=null,ytor=null
const slapp=(id,scene)=>{for(const m of rutor.get(id)){scene.remove(m);m.dispose();m.geometry.dispose()}rutor.delete(id)}
function* bygglov(i,j,id,T0,scene){
 const R=slump(1+Math.abs(id*7919)%2147483000),L=[],F=[],fall=[],c=new T.Color(),far=k=>c.set(k).offsetHSL((R()-.5)*.035,(R()-.5)*.12,(R()-.5)*.13).getHex()
 for(const [x,z,h,C] of T0){
  const P=[...C,...HOST],ta=()=>far(P[floor(R()*P.length)]),rad=min(6.5,h*.55),n=min(330,rad*rad*8)|0
  for(let k=0;k<n;k++){const a=R()*2*PI,r=rad*R()**.62,X=x+cos(a)*r,Z=z+sin(a)*r,y=mark(X,Z),q=vid(X,Z),s=.1+R()*.08,v=R()*6.28,e=(R()-.5)*.9,f=(R()-.5)*.9,k2=ta(),up=.05+R()*.08;if(y>.15&&!q?.tak)L.push([X,y+up,Z,s,v,e,f,k2]);if(k%8===7)yield}
  const y0=mark(x,z);if(y0>.15)for(let k=0;k<5;k++){const a=R()*6.28,r=min(4,h*.3)*sqrt(R()),y=h*(.42+R()*.2);F.push([x+cos(a)*r,y0+y,z+sin(a)*r,.14+R()*.06,R()*6.28,0,0,ta()]);fall.push(y)}}
 const ut=[],m=(g,y,l,n,e)=>{const o=lagg(scene,g,y,l,n,e,true);o.still=true;o.userData.chunk=[(i+.5)*SIDA,(j+.5)*SIDA];ut.push(o)}
 if(L.length)m(lovform(),ytor[0],L,'skogslov',1)
 if(F.length){const g=lovform();g.setAttribute('fall',new T.InstancedBufferAttribute(new Float32Array(fall),1));m(g,ytor[1],F,'skogsfall',18)}
 rutor.set(id,ut)}
function skogslov(scene,cam){
 const {x,y,z}=cam.position
 if(!kval.hog){jobb=null;for(const id of [...rutor.keys()])slapp(id,scene);return}
 if(!ytor){const nara='transformed*=1.-smoothstep(52.,65.,distance(q.xz,cameraPosition.xz));\n';ytor=[yta('lovn',nara+MARKLOV),yta('falln',nara+FALLOV)]}
 const av=(i,j)=>hypot(max(i*SIDA-x,0,x-(i+1)*SIDA),max(j*SIDA-z,0,z-(j+1)*SIDA)),ci=floor(x/SIDA),cj=floor(z/SIDA)
 for(const id of [...rutor.keys()]){const i=Math.round(id/10000),j=id-i*10000;if(av(i,j)>LANGT+40)slapp(id,scene)}
 if(!jobb&&y<150){let b=null;for(let i=ci-2;i<=ci+2;i++)for(let j=cj-2;j<=cj+2;j++){const d=av(i,j),id=i*10000+j;if(d<LANGT+8&&!rutor.has(id)&&(!b||d<b.d))b={d,i,j,id}}
  if(b){const l=lovtraden(b.i,b.j);if(l&&!l.length)rutor.set(b.id,[]);else if(l)jobb=bygglov(b.i,b.j,b.id,l,scene)}}
 if(jobb){const t=performance.now();do if(jobb.next().done){jobb=null;break}while(performance.now()-t<1.5)}}

export function bygg(scene,H){
 if(!pa())return
 const R=slump(4711),far=c=>{const q=new T.Color(c);return q.offsetHSL((R()-.5)*.035,(R()-.5)*.12,(R()-.5)*.13).getHex()}
 // ---- löven på marken: under träden, i drivor mot kanterna och intill husen
 const L=[],lov=(x,z,C,hojd=0)=>{const q=vid(x,z);if(!q||q.tak||!inne(x,z))return false;const g=q.sort===1
  L.push([x,H(x,z)+(g?.05+R()*.09:.018+R()*.012)+hojd,z,.1+R()*.08,R()*6.28,(R()-.5)*(g?1.1:.35),(R()-.5)*(g?1.1:.35),far(C[floor(R()*C.length)])]);return true}
 for(const [x,z,h,C] of trad){const n=h*h*4.2
  for(let i=0;i<n;i++){const a=R()*2*PI,r=h*.62*R()**.62;lov(x+cos(a)*r,z+sin(a)*r,C)}
  if(h>5.3){const a=R()*6.28,X=x+cos(a)*1.7,Z=z+sin(a)*1.7;for(let i=0;i<110;i++){const v=R()*2*PI,r=.75*sqrt(R());lov(X+cos(v)*r,Z+sin(v)*r,C,.24*(1-r/.75)*R())}}}   // en krattad hög
 const ALLA=[0xcb9330,0xd4a63a,0xbd7f2c,0xb62f2d,0x9a6a2c]
 for(let i=0,n=0;i<60000&&n<1500;i++){const x=-72+R()*126,z=-480+R()*125,q=vid(x,z);if(!q||q.tak)continue
  let nar=9;for(const t of trad)nar=min(nar,hypot(t[0]-x,t[1]-z)/9);const p=(q.kant*.5+q.skugga*.55)*(1.25-nar*.115);if(R()<p*.5&&lov(x,z,ALLA))n++}
 lagg(scene,lovform(),yta('lov',MARKLOV),L,'lov')

 // ---- löv som singlar ner från träden
 const F=[],fall=[];for(const [x,z,h,C] of trad)for(let i=0;i<9;i++){const a=R()*6.28,r=h*.34*sqrt(R()),y=h*(.5+R()*.2);F.push([x+cos(a)*r,H(x,z)+y,z+sin(a)*r,.14+R()*.06,R()*6.28,0,0,far(C[i%C.length])]);fall.push(y)}
 const fg=lovform();fg.setAttribute('fall',new T.InstancedBufferAttribute(new Float32Array(fall),1))
 lagg(scene,fg,yta('fall',FALLOV),F,'fall',6)

 // ---- riktiga stenar i gruset, flest där gruset är tjockast. Ritas bara nära
 const S=[],STEN=[0xb3a994,0xc2b8a6,0xa39a8c,0xcbbd9f,0x98928a,0xbaa388]
 for(let i=0;i<260000&&S.length<6500;i++){const x=-98+R()*150,z=-568+R()*222,q=vid(x,z);if(!q||q.tak||q.kant<.3||q.sort===0||R()>q.kant*(q.sort===1?.45:1)||!inne(x,z))continue
  const s=.022+.055*R()**3.2;S.push([x,H(x,z)+s*.18+(q.sort===1?.012:.006),z,s,R()*6.28,(R()-.5)*.5,(R()-.5)*.5,far(STEN[floor(R()*6)]),.5+R()*.3])}
 const sg=new T.OctahedronGeometry(1,0);sg.deleteAttribute('uv');const sp=sg.attributes.position.array;for(let i=0;i<sp.length;i+=3){const k=1+.28*sin(sp[i]*5+sp[i+1]*3+sp[i+2]*7);sp[i]*=k;sp[i+2]*=k*.8}sg.computeVertexNormals();sg.userData={lov:true,mys:true}
 lagg(scene,sg,yta('sten','transformed*=(1.-smoothstep(24.,36.,distance(q.xz,cameraPosition.xz)))*(1.-smoothstep(.3,.8,cSno));',{side:T.FrontSide}),S,'sten')

 // ---- röken: mjuka bollar som stiger, växer och driver med vinden
 const PUFF=12,K=[],fas=[];rokar.forEach((p,i)=>{for(let j=0;j<PUFF;j++){K.push([p[0],p[1],p[2],1,0,0,0,0xffffff]);fas.push((j+i*.37)/PUFF)}})
 const rg=new T.PlaneGeometry(1,1);rg.userData={lov:true,mys:true};rg.setAttribute('fas',new T.InstancedBufferAttribute(new Float32Array(fas),1))
 const rm=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog)},
  vertexShader:`${VAR}attribute float fas;varying vec2 vU;varying float vA,vN;
#include <fog_pars_vertex>
void main(){vec3 q=instanceMatrix[3].xyz;float t=fract(cT/8.5+fas),n=fract(fas*7.7+floor(cT/8.5+fas)*.37);
q.y+=t*(5.6-2.4*cVind)+.1;q.xz+=cDir*(t*.5+t*t*(1.4+9.*cVind))+vec2(sin(cT*.6+t*5.+n*6.),cos(cT*.5+t*4.+n*6.))*.3*t;
float s=.6+2.3*t,a=n*6.28+cT*.12;vU=uv-.5;vN=n;vA=smoothstep(0.,.1,t)*pow(1.-t,1.25);vec4 mvPosition=viewMatrix*vec4(q,1.);mvPosition.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy*s;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform float cLjus,cRegn;varying vec2 vU;varying float vA,vN;
#include <common>
#include <fog_pars_fragment>
void main(){float r=length(vU),v=atan(vU.y,vU.x),b=.36+.05*sin(v*3.+vN*20.)+.035*sin(v*5.-vN*31.);float a=vA*(1.-smoothstep(b*.25,b,r))*(.8-.2*cRegn);if(a<.004)discard;
gl_FragColor=vec4(vec3(.86,.87,.89)*(.86+.3*vU.y)*cLjus,a);
#include <colorspace_fragment>
#include <fog_fragment>
}`});Object.assign(rm.uniforms,u)
 if(K.length){const o=lagg(scene,rg,rm,K,'rok',9);o.renderOrder=6}
 globalThis.KVmys={lov:L.length,sten:S.length,rok:rokar.length,u}}

// ---- ljuden
let lj=null,steg=0,nasta=0,not=0
const MEL=[64,67,69,72,71,67,64,62,60,64,67,69,67,64,62,-1,65,69,72,74,72,69,65,64,62,65,67,71,69,67,62,-1],BAS=[48,45,41,43]
function skapa(S){const ac=S.ac,N=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=N.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=random()*2-1
 const ut=ac.createGain();ut.gain.value=0;ut.connect(S.out)
 const brus=(typ,hz,q)=>{const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=N;n.loop=true;f.type=typ;f.frequency.value=hz;f.Q.value=q;g.gain.value=0;n.connect(f).connect(g).connect(ut);n.start(0,random()*2);return {f,g}}
 const rf=ac.createBiquadFilter(),rg=ac.createGain();rf.type='bandpass';rf.frequency.value=850;rf.Q.value=.6;rg.gain.value=0;rf.connect(rg).connect(ut)
 return {S,ac,N,ut,sus:brus('bandpass',2400,.45),regn:brus('bandpass',1500,.8),tak:brus('highpass',4200,.5),rf,rg}}
function knapp(l,hz,q,v,t,d){const n=l.ac.createBufferSource(),f=l.ac.createBiquadFilter(),g=l.ac.createGain();n.buffer=l.N;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);n.connect(f).connect(g).connect(l.ut);n.start(t,random()*2.5);n.stop(t+d+.02)}
function ton(l,m,typ,v,t,d){const o=l.ac.createOscillator(),g=l.ac.createGain();o.type=typ;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(.0004,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(l.rf);o.start(t);o.stop(t+d+.03)}
function ljud(P,dt,W,gatt){
 const S=globalThis.KVljud?.(),pa_=!!P&&visas()&&!P.aerial&&!P.shop&&!P.casino
 if(!S?.ac||!S.out||S.ac.state!=='running'){if(lj)lj.ut.gain.value=0;return}
 if(!lj||lj.S!==S){if(!pa_)return;lj=skapa(S);nasta=0}
 const l=lj,t=l.ac.currentTime,fot=!!P?.park;l.ut.gain.setTargetAtTime(pa_?fot?1:.4:0,t,.4);if(!pa_)return
 const by=.5+.5*sin(t*.37)*sin(t*.23+1),regn=W?.rain||0,v=W?.vind||0
 l.sus.g.gain.setTargetAtTime((.004+.035*v)*(.35+by)*(1-(W?.cover||0)*.6),t,.3);l.sus.f.frequency.setTargetAtTime(1900+1100*by,t,.4)
 l.regn.g.gain.setTargetAtTime(.02*regn,t,.4);l.tak.g.gain.setTargetAtTime(.009*regn,t,.4)
 if(regn>.08&&random()<dt*16*regn)knapp(l,1100+random()*2600,9,.05+.1*random(),t+random()*.05,.035+random()*.05)   // droppar på plåten
 // radion: en egen liten slinga, svagt genom ett fönster
 const nar=max(0,1-hypot(P.x-RADIO[0],P.z-RADIO[1])/26);l.rg.gain.setTargetAtTime(.16*nar**1.7,t,.2)
 if(nar>0){if(nasta<t)nasta=t+.05;while(nasta<t+.3){const i=not++%32,m=MEL[i];if(m>0)ton(l,m,'triangle',.3,nasta,.62);if(i%4===0){const b=BAS[(i>>3)%4];for(const k of [0,7,16])ton(l,b+k,'sine',.14,nasta,1.5)}nasta+=i%2?.27:.37}}
 // steg i grus
 if(fot&&gatt>0&&gatt<4){steg+=gatt;if(steg>.74){steg=0;const q=vid(P.x,P.z);if(q&&(q.kant>.35||q.sort===2)&&!(W?.cover>.4))for(let i=0;i<4;i++)knapp(l,1500+random()*2800,1.6,.05+.05*random(),t+i*.022+random()*.015,.05)}}}

let fx=0,fz=0,fart=0
export function tick(t,dt,P,natt,scene,cam){
 if(!pa())return
 const W=globalThis.KVVADER?.now,g=P?hypot(P.x-fx,P.z-fz):0;if(P){fx=P.x;fz=P.z}
 try{ljud(P,dt,W,g)}catch(e){if(!globalThis.KVmysfel)globalThis.KVmysfel=String(e)}   // ljudet får aldrig stoppa spelet
 if(cam)skogslov(scene,cam)
 if(!visas()&&!kval.hog)return
 const v=dt>0&&g<8?g/dt:0;fart+=(v-fart)*min(1,dt*(v>fart?8:1.6))
 u.cT.value=t%3400;u.cVind.value+=((W?.vind??.1)-u.cVind.value)*.02;const r=W?.rikt||0;u.cDir.value.set(cos(r),sin(r));u.cSno.value=W?.cover||0;u.cRegn.value=W?.rain||0;u.cLjus.value=1-.86*(natt||0)
 const fot=!!P?.park;u.cP.value.set(fx,fz,fot?.9:3.4,P?fot?min(.16,fart*.05):min(.95,fart*.055):0)}
