// William 0.180: bilden till fiskeminispelet. Allt ritas i en liten duk med stora pixlar, som i ett gammalt tv-spel.
// spelbild() ger {el,rita(kamp,t)}. kamp kommer från fiske.js: y (fisken 0–1), p och falt (fältet), fyll (mätaren), inne, ryck, varn, a (arten).
import {fiskpixel} from './fiskbild.js'
const W=78,H=148,{sin,cos,floor,max,min,random,PI}=Math,VX=9,VY=9,VW=38,VH=130   // vattnet
export function spelbild(){
 const el=document.createElement('canvas');el.width=W;el.height=H;const c=el.getContext('2d');c.imageSmoothingEnabled=false
 const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(floor(x),floor(y),w,h)}
 // bakgrunden ritas en gång: träramen, vattnet i trappsteg med rutmönster mellan färgerna, botten med stenar
 const bak=document.createElement('canvas');bak.width=W;bak.height=H
 {const b=bak.getContext('2d'),r=(x,y,w,h,f)=>{b.fillStyle=f;b.fillRect(x,y,w,h)}
  r(1,0,W-2,H,'#2a1710');r(0,1,W,H-2,'#2a1710');r(1,1,W-2,H-2,'#a5673a');r(2,2,W-4,1,'#d99a5c');r(2,2,1,H-4,'#d99a5c');r(2,H-3,W-4,1,'#6d3f22');r(W-3,2,1,H-4,'#6d3f22')
  for(let y=5;y<H-5;y+=9)for(let x=4;x<W-4;x+=3)if((x*7+y*13)%11<4)r(x,y+(x*5)%4,2,1,'#8b5430')
  for(const [x,y] of [[4,4],[W-6,4],[4,H-6],[W-6,H-6]]){r(x,y,2,2,'#e8c06a');r(x+1,y+1,1,1,'#7a5320')}
  r(VX-2,VY-2,VW+4,VH+4,'#2a1710');r(VX-1,VY-1,VW+2,VH+2,'#5c3a20')
  const F=['#6fd0dc','#4fb6cf','#3a9ac0','#2c7eae','#23659a','#1c4f83','#173e6b'],n=F.length,h=VH/n
  for(let i=0;i<n;i++){r(VX,VY+floor(i*h),VW,Math.ceil(h),F[i]);if(i)for(let x=0;x<VW;x++)for(let d=0;d<3;d++)if((x+d)%2===0)r(VX+x,VY+floor(i*h)+(d-2),1,1,d<2?F[i]:F[i-1])}
  for(let x=0;x<VW;x++){const t=4+floor(2*sin(x*.4)+1.5*sin(x*.9));r(VX+x,VY+VH-t,1,t,'#c2a35e');r(VX+x,VY+VH-t,1,1,'#e6cc85')}
  for(const [x,w,f] of [[3,6,'#5e6a78'],[24,8,'#4d5866']]){r(VX+x,VY+VH-7,w,4,f);r(VX+x+1,VY+VH-8,w-2,1,'#8d9aa8')}
  r(56,VY-2,11,VH+4,'#2a1710');r(57,VY-1,9,VH+2,'#1b1420')}
 const bub=Array.from({length:9},(_,i)=>({x:4+(i*13)%30,y:random()*VH,v:7+i*1.7})),plask=[]
 let art='',fisk=null,spegel=null,vand=1,forraY=0,x=0
 const vand0=f=>{const q=document.createElement('canvas');q.width=f.width;q.height=f.height;const d=q.getContext('2d');d.translate(f.width,0);d.scale(-1,1);d.drawImage(f,0,0);return q}
 return {el,rita(k,t,dt){
  if(art!==k.a){art=k.a;fisk=fiskpixel(k.a);spegel=vand0(fisk);x=0}
  const skak=k.ryck>0?floor(random()*3)-1:0;c.clearRect(0,0,W,H);c.save();c.translate(skak,0);c.drawImage(bak,0,0)
  c.save();c.beginPath();c.rect(VX,VY,VW,VH);c.clip()
  // ljusstrålar och sjögräs
  c.globalAlpha=.13;for(let i=0;i<3;i++){const s=floor(6*sin(t*.5+i*2));for(let y=0;y<70;y+=2)R(VX+5+i*12+s+y*.18,VY+y,5-i,2,'#ffffff')}c.globalAlpha=1
  for(const [q,h,f] of [[4,30,'#2f8f5a'],[8,20,'#237548'],[31,34,'#2f8f5a'],[27,17,'#237548']])for(let y=0;y<h;y+=2)R(VX+q+Math.round(sin(t*1.6+y*.16+q)*y*.09),VY+VH-4-y,y>h-5?1:2,2,f)
  for(const b of bub){b.y-=b.v*dt*(k.ryck>0?2.4:1);if(b.y<0){b.y=VH;b.x=3+random()*32}R(VX+b.x+sin(t*3+b.v)*1.4,VY+b.y,2,2,'#bdf0f7');R(VX+b.x+sin(t*3+b.v)*1.4,VY+b.y,1,1,'#ffffff')}
  // fältet
  const fy=VY+VH-(k.p+k.falt)*VH,fh=max(8,floor(k.falt*VH)),L=k.inne?['#d8ff6a','#8fe03a','#4f9c22']:['#b9d58a','#7fa850','#4b6f2e'];c.globalAlpha=.8
  R(VX+1,fy+1,VW-2,fh-2,L[1]);c.globalAlpha=1;R(VX+2,fy,VW-4,1,L[2]);R(VX+2,fy+fh-1,VW-4,1,L[2]);R(VX,fy+2,1,fh-4,L[2]);R(VX+VW-1,fy+2,1,fh-4,L[2]);R(VX+2,fy+1,VW-4,2,L[0]);R(VX+2,fy+3,1,fh-6,L[0]);R(VX+2,fy+fh-4,VW-4,2,L[2])
  // linan och fisken
  x+=((k.ryck>0?6*sin(t*31):3*sin(t*2.3))-x)*min(1,dt*12);const Y=VY+VH-k.y*VH,X=VX+VW/2+x;if(Math.abs(k.y-forraY)>.004)vand=k.ryck>0?(sin(t*14)>0?1:-1):vand;if(sin(t*.8+k.y*3)>.995)vand=-vand;forraY=k.y
  for(let y=VY;y<Y-4;y+=1)R(X+(vand>0?-9:9)*(y-VY)/(Y-VY)+sin(y*.12+t*9)*(k.inne?.5:1.6),y,1,1,'#e9f6ff')
  c.save();c.translate(floor(X),floor(Y));c.rotate((k.varn>0?.12*sin(t*50):0)+max(-.5,min(.5,(k.mal-k.y)*(vand>0?1:-1)*1.2)));c.drawImage(vand>0?fisk:spegel,-16,-10);c.restore()
  if(k.ryck>0&&random()<.6)plask.push({x:X-VX+(random()-.5)*24,y:Y-VY+(random()-.5)*14,v:(random()-.5)*50,w:-20-random()*30,t:.4})
  for(let i=plask.length;i--;){const q=plask[i];q.t-=dt;q.x+=q.v*dt;q.y+=q.w*dt;q.w+=90*dt;if(q.t<0){plask.splice(i,1);continue}R(VX+q.x,VY+q.y,q.t>.2?2:1,q.t>.2?2:1,'#eafcff')}
  if(k.varn>0){const e=X+(vand>0?-13:11),h=Y-18;R(e-1,h-1,5,12,'#2a1710');R(e,h,3,6,'#ffdf3a');R(e,h+8,3,2,'#ffdf3a')}
  c.restore()
  // mätaren: små rutor som tänds nerifrån
  const n=26,på=Math.round(max(0,min(1,k.fyll))*n);for(let i=0;i<n;i++){const f=i/n,y=VY+VH-5-i*5,v=i<på;R(58,y,7,4,v?(f<.25?'#e8452f':f<.5?'#f5a02a':f<.75?'#e9e046':'#69d84a'):'#33283a');if(v)R(58,y,7,1,'#ffffff66')}
  // rullen på sidan
  const a=t*(k.ryck>0?-26:k.inne?9:2),cy=H/2;R(68,cy-7,8,14,'#2a1710');R(69,cy-6,6,12,'#9fb0bd');R(70,cy-5,4,10,'#d5e0e6');R(71+Math.round(cos(a)*2),cy-1+Math.round(sin(a)*4),2,2,'#2a1710')
  c.restore()}}}
