// William 0.263: fiskekartan. Den som har köpt den hos Lindström ser vattnen inringade på den stora kartan (M).
// Zonerna räknas ut från samma regel som fisket använder (omradet i fiske.js). Stranden räknas så här många rutor (20 m) ut i vattnet:
import {omradet,VAR} from './fiske.js'
import {kontur} from './storkarta.js'
const STRAND=5
export const FARG={avan:'#c58bff',nord:'#8be36a',syd:'#ffb04a',oppet:'#5cc8ff'}
// var namnen står: [vatten, x, z]
const NAMN=[['avan',-60,-3180],['nord',-2350,-1560],['syd',900,-330],['syd',-1150,700],['oppet',2050,-1050],['oppet',-2420,-820]]
// land: ritar allt land med fillRect/lineTo i kartans meter. Svarar med en Path2D per vatten
export function zoner(land,nx,nz,x0,z0){
 const cv=document.createElement('canvas');cv.width=nx;cv.height=nz;const c=cv.getContext('2d',{willReadFrequently:true});c.scale(1/20,1/20);c.translate(-x0,-z0);c.fillStyle='#fff';land(c)
 const px=c.getImageData(0,0,nx,nz).data,N=nx*nz,vat=new Uint8Array(N),d=new Uint8Array(N).fill(99),ko=[]
 for(let i=0;i<N;i++){vat[i]=px[i*4+3]<128?1:0;if(!vat[i]){d[i]=0;ko.push(i)}}
 const gr=i=>[i%nx?i-1:-1,i%nx<nx-1?i+1:-1,i-nx,i+nx]
 for(let h=0;h<ko.length;h++){const i=ko[h];if(d[i]>STRAND)continue;for(const j of gr(i))if(j>=0&&j<N&&d[j]===99){d[j]=d[i]+1;ko.push(j)}}
 const ID=['oppet','nord','syd','avan'],z=new Int8Array(N).fill(-1);let kant=[]
 for(let i=0;i<N;i++)if(vat[i]){const o=omradet(x0+(i%nx)*20+10,z0+floor(i/nx)*20+10);z[i]=ID.indexOf(o!=='avan'&&d[i]>STRAND?'oppet':o);kant.push(i)}
 // zonerna får gå in under stranden, så att det inte blir en glipa
 for(let v=0;v<3;v++){const ny=[];for(const i of kant)for(const j of gr(i))if(j>=0&&j<N&&z[j]<0){z[j]=z[i];ny.push(j)}kant=ny}
 const ut={};ID.forEach((id,k)=>{let m=new Float32Array(N);for(let i=0;i<N;i++)m[i]=z[i]===k?1:0
  for(let v=0;v<2;v++){const n=new Float32Array(N);for(let j=1;j<nz-1;j++)for(let i=1;i<nx-1;i++){const q=j*nx+i;n[q]=(m[q]*2+m[q-1]+m[q+1]+m[q-nx]+m[q+nx])/6}m=n}
  const p=ut[id]=new Path2D();for(const l of kontur(m,nx,nz,.5)){if(l.length<8)continue;l.forEach(([i,j],n)=>{const x=x0+i*20+10,y=z0+j*20+10;n?p.lineTo(x,y):p.moveTo(x,y)});p.closePath()}})
 return ut}
const {floor}=Math
export function ritaZoner(c,Z,px){for(const id of ['oppet','nord','syd','avan']){c.fillStyle=FARG[id]+(id==='oppet'?'1c':'66');c.fill(Z[id],'evenodd');if(id==='oppet')continue;c.strokeStyle=FARG[id];c.lineWidth=px(2.2);c.setLineDash([px(7),px(5)]);c.stroke(Z[id])}c.setLineDash([])}
export function ritaNamn(c,k,ox,oz){
 c.font='800 '+Math.min(24,13+k*30).toFixed(1)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=5
 for(const [id,x,z] of NAMN){const X=x*k+ox,Y=z*k+oz;if(X<-80||X>1040||Y<0||Y>1060)continue;const t='🎣 '+VAR[id].n;c.strokeStyle='#0c1922e6';c.strokeText(t,X,Y);c.fillStyle=FARG[id];c.fillText(t,X,Y)}
 c.textAlign='start';c.textBaseline='alphabetic'}
