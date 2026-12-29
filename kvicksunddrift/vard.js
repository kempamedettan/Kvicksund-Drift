// William 0.252: dödsskärmen och vårdcentralen. Dör man blir skärmen svartvit och kameran åker ut. Sedan vaknar man på vårdcentralen
// i norra änden av Odd Jenny's hus, går ut genom dörren och ens personliga bil står utanför.
import * as T from './three.js'
const {cos,sin,atan2,PI,min,max,hypot,exp}=Math,nu=()=>performance.now()
const TID=5200,UT=4200                       // så länge dödsskärmen och vägen ut varar (ms)
const DORR=1.6                               // dörrens plats i sidled på gaveln
let A=null,P=null,dod=null,film=null,ruta=null,blad=null,hus=null
const huset=()=>hus||=globalThis.KVkarta?.houses.find(o=>o[5]===23)
export const vid=(f,r)=>{const [x,z,,,a]=huset();return [x+cos(a)*f-sin(a)*r,z+sin(a)*f+cos(a)*r]}
const vagg=()=>-huset()[2]/2
function stil(){
 const s=document.createElement('style');s.textContent=`#dodsruta{position:fixed;inset:0;z-index:28;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transition:opacity .25s;backdrop-filter:grayscale(1) contrast(1.15) brightness(.82);background:radial-gradient(circle,#0000 35%,#000a)}#dodsruta.pa{opacity:1}
#dodsruta b{font:italic 900 min(19vw,250px)/1 Race,Arial Black,Arial;letter-spacing:.01em;color:#c7332b;-webkit-text-stroke:3px #1a0403;text-shadow:0 0 40px #000;opacity:0;transform:scale(2.6)}#dodsruta.slag b{opacity:1;transform:scale(1);transition:transform .32s cubic-bezier(.2,1.5,.5,1),opacity .12s}#dodsruta span{font:700 24px Arial;color:#fff;text-shadow:0 2px 8px #000;opacity:0;transition:opacity .4s .3s}#dodsruta.slag span{opacity:1}
#dodssvart{position:fixed;inset:0;z-index:29;background:#000;opacity:0;pointer-events:none;transition:opacity .45s}#dodssvart.pa{opacity:1}body.dodsfilm #hud>*{visibility:hidden}`
 document.head.append(s);const d=document.createElement('div');d.id='dodsruta';d.innerHTML='<b>WASTED</b><span></span>';const v=document.createElement('div');v.id='dodssvart';document.body.append(d,v);ruta={d,v}
}
function duns(t,f,v){const S=A.ljud(),ac=S?.ac;if(!ac||!S.out)return;t+=ac.currentTime;const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.32,t+.5);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+1.1);o.connect(g).connect(S.out);o.start(t);o.stop(t+1.15)}
function dog(text){
 if(!ruta)stil();dod={t:nu(),cam:null};ruta.d.querySelector('span').textContent=text||'';ruta.d.className='pa';document.body.classList.add('dodsfilm')
 duns(0,95,.5);duns(.55,85,.55);duns(1.1,75,.85);setTimeout(()=>dod&&ruta.d.classList.add('slag'),1100);setTimeout(()=>dod&&ruta.v.classList.add('pa'),TID-480)
}
function vakna(text){   // kallas av game.js när man har flyttats till dörren
 dod=null;ruta.d.className='';document.body.classList.remove('dodsfilm');film={t:nu(),text};setTimeout(()=>ruta.v.classList.remove('pa'),160)
}
const start=()=>{const [x,z]=vid(vagg()+.9,DORR);return [x,z,huset()[4]+PI]}
// bilplatserna utanför, längs den lilla vägen bakom huset
const bilplatser=()=>[[-12.2,-4.6],[-12.2,7.4],[-12.4,-10.4],[-10,11.5]].map(([f,r])=>{const [x,z]=vid(f,r);return {x,z,a:huset()[4]+PI/2}})
function gang(dt){   // i stället för walkTick medan man går ut. Svarar true så länge filmen pågår
 if(!film)return false
 const k=(nu()-film.t)/UT,f=vagg()+.9-6.2*min(1,max(0,(k-.12)/.8)),[x,z]=vid(f,DORR),v=k>.12&&k<.92?1.5:0
 P.x=x;P.z=z;P.a=huset()[4]+PI;P.camA=0;P.look=0;P.vx=cos(P.a)*v;P.vz=sin(P.a)*v;P.walkV=v;P.sideV=0;P.step+=v*dt*3.6
 if(k>=1){film=null;P.vx=P.vz=P.walkV=0;P.warp=true;return false}
 if(film.text&&k>.3){A.notify(film.text,4);film.text=''}
 return true
}
function kamera(cam){   // sist i bildrutan: dödsskärmen backar kameran, filmen tittar på dörren utifrån
 if(blad&&huset()){const k=film?(nu()-film.t)/UT:1,o=film?min(1,k/.13)*(1-max(0,min(1,(k-.55)/.2))):0;blad.rotation.y=-huset()[4]-o*1.75}
 if(dod){const s=(nu()-dod.t)/1000;if(!dod.cam)dod.cam={p:cam.position.clone(),m:new T.Vector3(P.x,A.jag()+.7,P.z)}
  const {p,m}=dod.cam,d=p.clone().sub(m);d.y=max(d.y,.8);const l=max(2.5,d.length());d.normalize();const k=1-exp(-s*.55)
  let bort=.6;for(const till=l+k*13;bort<till;bort+=.35){const q=m.clone().addScaledVector(d,bort+.4);if(globalThis.KVsolid?.(q.x,q.z,q.y))break}   // inte in i ett hus
  cam.position.copy(m).addScaledVector(d,bort);cam.position.y=max(cam.position.y+k*4,A.hojd(cam.position.x,cam.position.z)+.8)
  cam.lookAt(m);cam.fov=61+k*8;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
 else if(film){const k=(nu()-film.t)/UT,[x,z]=vid(vagg()-9-k*.6,DORR-3.8),[u,v]=vid(vagg()-.6-3.4*k,DORR),y=A.golv(x,z);cam.position.set(x,y+1.75+k*.25,z);cam.lookAt(u,A.golv(u,v)+1.35,v);cam.fov=54;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
}
// dörrbladet som svänger upp (resten av gaveln byggs i world.js, huvudstyp 23)
function byggDorr(){
 if(blad||!globalThis.KVscene||!huset())return
 blad=new T.Group();const m=new T.Mesh(new T.BoxGeometry(.06,2.06,1.02),new T.MeshLambertMaterial({color:0x2f7f8c})),g=new T.Mesh(new T.BoxGeometry(.07,1.05,.62),new T.MeshLambertMaterial({color:0xbfdde4})),h=new T.Mesh(new T.BoxGeometry(.16,.05,.16),new T.MeshLambertMaterial({color:0xd9dde0}))
 m.position.set(0,1.03,.51);g.position.set(0,1.32,.51);h.position.set(0,1,.92);blad.add(m,g,h);const [x,z]=vid(vagg()-.09,DORR-.51);blad.position.set(x,A.golv(...vid(vagg()-1,DORR)),z);blad.rotation.y=-huset()[4];globalThis.KVscene.add(blad)
}
export const VARD=globalThis.KVVARD={init(a){A=a;P=a.P},dog,vakna,start,bilplatser,gang,frame(cam){if(!A)return;if(!blad)byggDorr();kamera(cam)},TID,DORR,get film(){return !!film},get dod(){return !!dod}}
