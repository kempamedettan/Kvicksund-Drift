// Oskar 0.244: Tegelvikens skola efter gatubilder, modellerad i Blender (bygg-tegelvikenskola.py, tegelvikenskola-data.js).
// Tegellängorna 3-13 i D.wings ritas här i stället för i world.js (som hoppar över dem när D.skola är satt). Krockytorna är de gamla (D.houses).
// Entréhuset, kaféets fasad och idrottshallen är Anderssons och ritas som förut i world.js och platser.js.
import {heightAt} from './terrain.js'
import {SKOLA} from './tegelvikenskola-data.js'
const {cos,sin,hypot}=Math
const avkoda=(t,A)=>new A(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer)
const PANNA=[1133.6,163.72,-.055],KIOSK=[[989,229.6,-.28],[1066.6,229,-.285],[1095.6,213.6,.75]]
export function tegelvikenskola(D,K){
 D.skola=true
 const rita=(namn,x,z,a)=>{const y=heightAt(D,x,z),c=cos(a),s=sin(a)
  for(const [farg,[P,I]] of Object.entries(SKOLA[namn])){const v=avkoda(P,Int16Array),ut=[];for(const i of avkoda(I,Uint16Array)){const f=v[i*3]*.001,h=v[i*3+1]*.001,r=v[i*3+2]*.001;ut.push(x+c*f-s*r,y+h,z+s*f+c*r)}K.POLY.push([+farg,ut])}
  return K.site(x,z,a,y,D)}
 // panncentralen stod som en vanlig villa
 const [px,pz,pa]=PANNA,nara=(x,z,m=10)=>hypot(x-px,z-pz)<m
 for(const h of D.houses)if(nara(h[0],h[1],1))h.gone=true
 for(const e of D.entries)if(nara(...e[0],13))e.gone=true
 D.fences=D.fences.filter(([[x,z],[X,Z]])=>!nara((x+X)/2,(z+Z)/2,24))
 const inuti=(P,x,z)=>{let i=false;for(let j=0,k=P.length-1;j<P.length;k=j++){const [a,b]=P[j],[c,d]=P[k];if(b>z!==d>z&&x<(c-a)*(z-b)/(d-b)+a)i=!i}return i}
 for(const P of D.yards)if(inuti(P,px,pz))P.utan=true
 const upptaget=(x,z)=>nara(x,z,13)||KIOSK.some(q=>hypot(x-q[0],z-q[1])<3)
 D.trees=D.trees.filter(t=>!upptaget(t[0],t[1]));const forr=D.noTree;D.noTree=(x,z)=>!!forr?.(x,z)||upptaget(x,z)
 K.area([[-9.5,-9.5],[9.5,-9.5],[9.5,9.5],[-9.5,9.5]].map(([f,r])=>K.pt(px,pz,pa,f,r)),.035,0x8d887e)
 K.zon(1035,195,520,()=>{
  for(let i=3;i<14;i++){const [x,z,,,a]=D.wings[i];rita('w'+i,x,z,a)}
  for(const [x,z,a] of KIOSK)rita('kiosk',x,z,a).solid(0,0,3.3,3.3)
  const S=rita('panna',px,pz,pa);for(const u of [-1,1]){S.solid(0,u*8,16.2,.3);S.solid(u*8,0,.3,16.2)}S.solid(-.6,-3,4.8,4.8);S.solid(-.25,2.2,10.5,5.6);S.solid(4.6,-3.6,1.3,1.3)
  // stenarna vid kiosken och de vita betongstöden längs infarten till panncentralen
  {const [x,z]=KIOSK[0],T=K.site(x,z,0,heightAt(D,x,z),D);for(const [f,r,q] of [[-2.6,-.4,1.1],[-3.3,.7,.8],[-2.4,1.2,.9]]){T.s(f,r,q*.3,q*1.3,q*.9,q,0x9b9890);T.solid(f,r,q,q*.8)}}
  for(let i=0;i<6;i++){const [x,z]=K.pt(px,pz,pa,-8+i*2.6,-11.5),T=K.site(x,z,pa,heightAt(D,x,z),D);T.b(0,0,.32,2.3,.75,.45,0xe4e2da);T.solid(0,0,2.3,.45)}
 })
}
