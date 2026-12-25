// Fyren (Filip): det som alla kapitel i nutid delar på: detaljer, fynd, bevis, himmel och ljus.
import {T,PI,sin,cos,min,max,abs,hypot,random,klam,mjuk,lin,mot,slump,VAL,I,stal,nat,lada,ror,glod,duk,figur,YTA} from './fyrbas.js'
import {LJUD,matta,ton,tema} from './fyrljud.js'
import {rot} from './fyrkor.js'
import {D,FYND,BEVIS,LOST,NAMN} from './fyrmanus.js'
import {sak,las,samtal,person,gora,vand,borjaminnas} from './fyrrum.js'
import {fyndblad} from './fyrjournal.js'
import {glasogon,aldre} from './fyrsaker.js'
export function kapitel(m,id){m.q=m.o.q;m.d=D[id];m.lage=m.o.lage||'mot';m.gor={};m.nr=min(7,m.q.d.klara.length);borjaminnas(m,id);return m.q}
// en detalj: {namn, fore, efter}. efter gäller när minnet är spelat
export const det=(m,id,o,r,namn,fore,efter,mer={})=>sak(m,{id,...(Array.isArray(o)?{p:o}:{o}),r,namn,gor:g=>{const e=m.lage!=='mot'&&efter;const l=[].concat(e||fore);return [l[min(l.length-1,g-1)]]},...mer})
// en liten rad längst upp när något nytt ligger i journalen
export function notis(t){const u=rot();if(!u.notis){u.notis=document.createElement('div');u.notis.style.cssText='position:absolute;left:50%;top:22px;transform:translateX(-50%);font:italic 19px Georgia,serif;color:#fff1cf;background:#05070ab0;padding:8px 20px;border-radius:5px;opacity:0;transition:opacity .5s;pointer-events:none;text-align:center;max-width:86vw';u.append(u.notis)}u.notis.textContent=t;u.notis.style.opacity=1;clearTimeout(u.notis.h);u.notis.h=setTimeout(()=>u.notis.style.opacity=0,3600)}
export function* fynd(m,id){yield*las(m,fyndblad(id));if(m.q.fynd(id)){ton('G5',{d:.5,v:.05});ton('B5',{d:.7,v:.05,nar:.12});notis('Nytt i journalen: '+FYND[id].t)}}
export const fyndsak=(m,id,o,r,namn,mer={})=>sak(m,{id:'f_'+id,...(Array.isArray(o)?{p:o}:{o}),r,namn,gor:()=>fynd(m,id),...mer})
export function bevis(m,id){if(m.q.bevis(id)){tema('piano',.09);notis('Nytt bevis: '+(BEVIS[id]||LOST[id]).t)}}
// ett samtal man kan ta när man vill, en gång var
export function* sido(m,k){const l=m.d.sido,n=Object.keys(l).find(x=>!m.q.d.sido.includes(k+'.'+x));if(n){m.q.sido(k+'.'+n);yield*samtal(m,l[n]);return true}return false}
const har_=(f,farg,l=1)=>{const M=stal({color:farg,roughness:.95}),p=nat(new T.SphereGeometry(.128,24,16,0,PI*2,0,PI*.62),M,0,.118,-.030,f.huvud,-.55);p.scale.set(.98,1.05,1);for(const k of [-1,1]){const q=nat(new T.SphereGeometry(.052,14,12),M,k*.096,.075,-.020,f.huvud);q.scale.set(.55,1.35*l,1.1)}const n=nat(new T.SphereGeometry(.10,18,12),M,0,.045,-.062,f.huvud);n.scale.set(1.0,.85*l,.62);return f}
export const folkfigur={
 S:()=>har_(aldre(figur({knappar:false,hud:0xdcb095,rock:0x47553f,byxa:0x33363c,har:0xd9d5cc,krage:0xb5852e})),0xd9d5cc,.9),
 A:()=>aldre(figur({knappar:false,hud:0xd2a283,rock:0x35506e,byxa:0x2f3f55,har:0xa9a49a,skagg:0xb4aea2,krage:0x8a3a2a})),
 M:()=>har_(glasogon(aldre(figur({knappar:false,hud:0xdcae92,rock:0x7a3344,kjol:0x2d3a4a,har:0xa88f70,krage:0xe8e0cf}))),0xa88f70,1),
 R:()=>aldre(figur({knappar:false,hud:0xd58f72,rock:0xc7a13c,byxa:0x2b3a52,har:0xc9c4b8,skagg:0xd0cabd,mossa:0x20303f,krage:0x33506a,s:1.06})),
 H:()=>figur({knappar:false,hud:0xd8ab8e,rock:0x2b313d,byxa:0x262a33,har:0x6b6258,krage:0xf0ece2,s:1.03}),
 U:()=>glasogon(aldre(figur({knappar:false,hud:0xd9ab90,rock:0x5d6b62,kjol:0x4a4238,har:0x9a948a,krage:0xe2dac6,s:.97}))),
 V:()=>har_(aldre(figur({knappar:false,hud:0xdfb49b,rock:0x8a97b4,byxa:0x54586a,har:0xece8e0,krage:0xf2ecdf,s:.94})),0xece8e0,.8)}
// himlen utomhus
export function himmel(m,{topp='#74899a',mitt='#b9c1bd',ner='#d8d2bf',moln='#ffffff',sol,r=700}={}){const t=duk(1024,512,(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H/2);g.addColorStop(0,topp);g.addColorStop(.68,mitt);g.addColorStop(1,ner);c.fillStyle=g;c.fillRect(0,0,W,H);const s=slump(67);for(let i=0;i<150;i++){const y=H*.12+H*.38*s(),k=y/(H/2);c.globalAlpha=.03+.07*s();c.fillStyle=s()<.62?moln:topp;c.beginPath();const x=s()*W,w=30+150*s()*k;for(const q of [-W,0,W])c.ellipse(x+q,y,w,4+16*s()*(1.1-k*.8),0,0,7);c.fill()}c.globalAlpha=1;if(sol){const [x,y,f]=sol;const q=c.createRadialGradient(x*W,y*H,0,x*W,y*H,190);q.addColorStop(0,f);q.addColorStop(.1,f+'99');q.addColorStop(1,f+'00');c.fillStyle=q;c.fillRect(0,0,W,H/2+2)}});const o=new T.Mesh(new T.SphereGeometry(r,48,24),new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,depthWrite:false}));o.renderOrder=-10;m.scene.add(o);m.vid(()=>o.position.copy(m.cam.position));return o}
export const hall3=function*(m,tid,f){let k=0,s=0;m.tipsnu=1;m.tips('Håll knappen');yield()=>I.ner;while(k<1){if(I.ner){k=min(1,k+m.dt/tid);s+=m.dt;if(s>.3){s=0;f.ljud?.(k)}}(f.k||f)(mjuk(k));yield}m.tips('');m.tipsnu=0}
export {samtal,person,sak,las,gora,vand}
