// William 0.272: Tommens tennisplan i änden av Enviksvägen, efter satellitbild och gatubild: asfalt i skogsbrynet, vita linjer, nät, ett högt nätstängsel
// och en grind mot gångvägen. Spelet är samma tennis som på padelbanan (tennis.js). mark(D) körs i game.js, plan(D,K) i platser.js.
import * as T from './three.js'
import {heightAt} from './terrain.js'
const {sin,cos,min,max,abs,hypot}=Math
export const PLAN={x:-346.5,z:-1581,a:-.41,y:3.35,L:32,B:17,vagg:[15.2,7.7]}   // mitt, riktning, golvets höjd, asfaltens längd och bredd, var stängslet stoppar bollen
const ca=cos(PLAN.a),sa=sin(PLAN.a),at=(f,r)=>[PLAN.x+ca*f-sa*r,PLAN.z+sa*f+ca*r],in_=(x,z)=>{const u=x-PLAN.x,v=z-PLAN.z;return [u*ca+v*sa,v*ca-u*sa]}
const GRIND=[-7,8.2],MJUK=9
export const GRINDPLATS=at(GRIND[0],GRIND[1]+1.6)
export function mark(D){
 const forr=D.bank,pa=D.pabank,ut=(x,z)=>{const [f,r]=in_(x,z);return hypot(max(0,abs(f)-PLAN.L/2-.6),max(0,abs(r)-PLAN.B/2-.6))},nara=(x,z)=>abs(x-PLAN.x)<32&&abs(z-PLAN.z)<32
 D.bank=(x,z,y)=>{if(forr)y=forr(x,z,y);if(!nara(x,z))return y;const t=min(1,ut(x,z)/MJUK);return y+(PLAN.y-.12-y)*(1-t*t*(3-2*t))}
 D.pabank=(x,z)=>!!pa?.(x,z)||nara(x,z)&&ut(x,z)<MJUK}
export function plan(D,K){
 const S=K.site(PLAN.x,PLAN.z,PLAN.a,PLAN.y,D),{b,solid,sign,light}=S,L2=PLAN.L/2,B2=PLAN.B/2,ASF=0x6f7276,VIT=0xf3f3ee,STAL=0x5d6a66
 const upptaget=(x,z)=>{const [f,r]=in_(x,z);return abs(f)<L2+2.5&&abs(r)<B2+3}
 D.trees=D.trees.filter(t=>!upptaget(t[0],t[1]));const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||upptaget(x,z)
 K.GLANTOR.push([at(-L2-2,-B2-2),at(L2+2,-B2-2),at(L2+2,B2+3),at(-L2-2,B2+3)])
 K.zon(PLAN.x,PLAN.z,300,()=>{
  b(0,0,-.2,PLAN.L,.4,PLAN.B,ASF);b(GRIND[0],B2+1.1,-.1,2.4,.2,2.4,0x9d988e)
  for(const [f,r,w,d] of [[4,-5,3.4,.05],[-6,3,.05,5],[9,2,5,.04],[-11,-4,.04,6]])b(f,r,.002,w,.006,d,0x5f6266)   // lagningar i asfalten
  const str=(f,r,w,d)=>b(f,r,.006,w,.012,d,VIT)
  for(const s of [-1,1]){str(s*9.97,0,.08,10);str(0,s*4.96,20,.06);str(s*6.98,0,.06,9.9);str(s*9.8,0,.3,.06);for(let i=0;i<20;i++)b(0,s*5.35,.55,.1,1.12,.1,STAL)}
  str(0,0,13.96,.06)
  // stängslet: stolpar och överliggare. Nätet är en egen yta i init
  const stolpe=(f,r)=>b(f,r,1.6,.07,3.2,.07,STAL)
  for(const s of [-1,1]){for(let i=0;i<=10;i++)stolpe(-L2+.3+i*(PLAN.L-.6)/10,s*(B2-.3));for(let i=1;i<5;i++)stolpe(s*(L2-.3),-B2+.3+i*(PLAN.B-.6)/5);b(0,s*(B2-.3),3.2,PLAN.L-.6,.06,.06,STAL);b(s*(L2-.3),0,3.2,.06,.06,PLAN.B-.6,STAL);solid(s*(L2-.3),0,.12,PLAN.B-.6)}
  solid(0,-B2+.3,PLAN.L-.6,.12)
  {const v=-L2+.3,g0=GRIND[0]-.7,g1=GRIND[0]+.7,h=L2-.3;solid((v+g0)/2,B2-.3,g0-v,.12);solid((g1+h)/2,B2-.3,h-g1,.12);for(const g of [g0,g1])stolpe(g,B2-.3);b(GRIND[0],B2-.3,2.2,1.4,.06,.06,STAL)}
  // bänkar, en papperskorg, bollar i ett hörn och en lampa
  for(const f of [-3.2,3.2]){b(f,-B2+1.1,.45,1.8,.06,.4,0x9a7748);for(const q of [-.7,.7])b(f+q,-B2+1.1,.22,.06,.44,.36,STAL);solid(f,-B2+1.1,1.8,.4)}
  b(0,-B2+1,.4,.4,.8,.4,0x3f5c43);for(let i=0;i<5;i++)b(13.6+(i*.37)%.9,-6.9+(i*.53)%.8,.04,.08,.08,.08,0xd7f03a)
  b(-L2+.8,B2-.8,2.6,.12,5.2,.12,STAL);b(-L2+1.2,B2-1.1,5.2,.7,.12,.3,0xd9dde0);light(-L2+1.4,B2-1.3,4.9,0xfff0cf,1.3)
  sign('TOMMENS TENNISPLAN',GRIND[0]+3.4,B2-.22,2.1,4.2,.62,0,'#1f5a3c','#f7f5ea')})}
// ---------- nätstängslet, tennisnätet och grinden, som öppnas när någon kommer
let grind=null,vinkel=0,A=null
export const TPLAN=globalThis.KVTPLAN={last:false,plats:GRINDPLATS,at,
 init(a){A=a},
 tick(dt,P){
  if(!A||!globalThis.KVscene)return;const nara=hypot(P.x-PLAN.x,P.z-PLAN.z)<330
  if(!grind){if(!nara)return;bygg()}
  grind.rot.visible=nara;if(!nara)return
  const [gx,gz]=at(...GRIND);let oppen=hypot(P.x-gx,P.z-gz)<3.4&&!!P.park;for(const o of globalThis.KVM?.x?.list||[])if(hypot((o.x??1e9)-gx,(o.z??1e9)-gz)<3.4)oppen=true
  if(TPLAN.last)oppen=false;if(TPLAN.oppen)oppen=true
  vinkel+=((oppen?1.75:0)-vinkel)*(1-Math.exp(-dt*6));grind.blad.rotation.y=vinkel;grind.las.visible=!!TPLAN.last}}
function bygg(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='#8fa09a';g.lineWidth=5;g.beginPath();for(const [a,b,d,e] of [[0,0,64,64],[64,0,0,64]]){g.moveTo(a,b);g.lineTo(d,e)}g.stroke()
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 const natmat=(rx,ry,col=0xffffff,op=.75)=>{const t=tex.clone();t.needsUpdate=true;t.repeat.set(rx,ry);return new T.MeshLambertMaterial({map:t,color:col,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false})}
 const rot=new T.Group();rot.position.set(PLAN.x,PLAN.y,PLAN.z);rot.rotation.y=-PLAN.a;globalThis.KVscene.add(rot)
 const yta=(f,r,l,h,y,tvar,m,p=rot)=>{const q=new T.Mesh(new T.PlaneGeometry(l,h),m);q.position.set(f,y,r);if(tvar)q.rotation.y=Math.PI/2;p.add(q);return q}
 const L2=PLAN.L/2-.3,B2=PLAN.B/2-.3,g0=GRIND[0]-.7,g1=GRIND[0]+.7,del=(a,b,r)=>yta((a+b)/2,r,b-a,3.2,1.6,false,natmat((b-a)*5,16))
 del(-L2,L2,-B2);del(-L2,g0,B2);del(g1,L2,B2);yta(GRIND[0],B2,1.4,1,2.7,false,natmat(7,5));for(const s of [-1,1])yta(s*L2,0,B2*2,3.2,1.6,true,natmat(B2*10,16))
 yta(0,0,10.7,1.0,.55,true,natmat(107,10,0x26302e,.8));const vit=new T.Mesh(new T.BoxGeometry(.07,.08,10.7),new T.MeshLambertMaterial({color:0xf6f6f2}));vit.position.y=1.08;rot.add(vit)
 const blad=new T.Group();blad.position.set(g0+.04,0,B2);rot.add(blad);yta(.65,0,1.26,2.1,1.08,false,natmat(6,10),blad)
 const stal=new T.MeshLambertMaterial({color:0x4d5a56});for(const [x,y,w,h] of [[.03,1.08,.05,2.14],[1.27,1.08,.05,2.14],[.65,.04,1.26,.05],[.65,2.14,1.26,.05],[.65,1.05,1.26,.04]]){const q=new T.Mesh(new T.BoxGeometry(w,h,.05),stal);q.position.set(x,y,0);blad.add(q)}
 const las=new T.Mesh(new T.BoxGeometry(.11,.13,.06),new T.MeshLambertMaterial({color:0xd8a72e}));las.position.set(1.2,1.0,.06);las.visible=false;blad.add(las)
 grind={rot,blad,las}}
