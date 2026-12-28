// William 0.157: strandkanterna. Runt all mark finns en hel botten som sluttar från gräskanten ner i vattnet, så att man kan gå på
// sanden, vada ut till knäna och sedan börja simma. Samma botten ritas (rita, anropas i world.js) och går att stå på (botten).
// D.land är strandlinjerna. Höjden är meter över sjön: 0 = vattenytan. Djupare än DJUP simmar man.
import {groundAt,heightAt} from './terrain.js'
const C=12,NA=11,rutor=new Map(),kanter=[],torra=new Map(),key=(i,j)=>i*100000+j
export const DJUP=-.55
// William 0.235: stenskoningen runt Stensjöpärlan (samma linje som LAND i stensjostrand.js). Man står och kör ovanpå stenarna
const STEN=[[43.07,-458.59],[61.07,-416.09],[55.78,-362.52],[48.76,-353.66],[37.68,-348.87],[-22,-338.94]],STENH=.36
const stensatt=(x,z)=>x>-24&&x<64&&z>-461&&z<-336&&!(z>-430.5&&z<-396.8&&x>50)&&STEN.some(([a,b],i)=>{if(!i)return false;const [c,d]=STEN[i-1],u=a-c,v=b-d,t=klamp(((x-c)*u+(z-d)*v)/(u*u+v*v),0,1);return Math.hypot(x-c-u*t,z-d-v*t)<1.6})
let D=null,vatten=null
const klamp=(v,a,b)=>v<a?a:v>b?b:v
const kanal=(u,v)=>v<-2760&&u>-2290&&u<690
const bredd=(g,kan)=>kan?1.38:3+Math.min(4,g)
const finmark=(x,z)=>x>=-40&&x<100&&z>=-290&&z<-150   // Kevins fina mark vid Piren har redan en riktig botten
const hoppa=(u,v)=>v<-166&&v>-200&&u<22&&u>-42        // där är marken omgjord ända ner i vattnet. William 0.180: bara vid brofästet, längre in fattades strandkanten helt mot småbåtshamnen
export const STRAND=globalThis.KVSTRAND={DJUP,kanter,
 init(d,wet){D=d;vatten=wet
  for(const p of D.land){const rad=[]
   for(let k=0;k<p.length;k++){
    const [x,z]=p[k],[X,Z]=p[(k+1)%p.length],l=Math.hypot(X-x,Z-z),u=(x+X)/2,v=(z+Z)/2
    if(l<.01)continue
    if(v>2629||v<-4289||Math.abs(u)>2999){rad.push(null);continue}   // den gamla kartans kant är ingen strand
    // vilken sida är vatten?
    const nx=-(Z-z)/l,nz=(X-x)/l,a=wet(u+nx*.8,v+nz*.8),b=wet(u-nx*.8,v-nz*.8),s=a&&!b?1:b&&!a?-1:0
    if(!s){rad.push(null);continue}
    const n=Math.max(1,Math.ceil(l/8))
    for(let i=0;i<n;i++){const ax=x+(X-x)*i/n,az=z+(Z-z)*i/n,bx=x+(X-x)*(i+1)/n,bz=z+(Z-z)*(i+1)/n
     const e={ax,az,ux:bx-ax,uz:bz-az,g0:Math.max(.1,groundAt(D,ax,az)),g1:Math.max(.1,groundAt(D,bx,bz)),kan:kanal(u,v),nx:nx*s,nz:nz*s,s,sten:stensatt((ax+bx)/2,(az+bz)/2)}
     if(hoppa((ax+bx)/2,(az+bz)/2)){rad.push(null);continue}
     rad.push(e)
     for(let g=Math.floor((Math.min(ax,bx)-NA)/C);g<=Math.floor((Math.max(ax,bx)+NA)/C);g++)for(let h=Math.floor((Math.min(az,bz)-NA)/C);h<=Math.floor((Math.max(az,bz)+NA)/C);h++){
      const q=key(g,h);if(!rutor.has(q))rutor.set(q,[]);rutor.get(q).push(e)}}}
   kanter.push(rad)}
 },
 // i vattnet? Samma svar som KM.wet men snabbare: långt från stranden räcker det att fråga en gång per ruta
 vat(x,z){if(D.damm(x,z))return true
  const q=key(Math.floor(x/C),Math.floor(z/C));if(rutor.has(q)||finmark(x,z))return vatten(x,z)
  let t=torra.get(q);if(t===undefined)torra.set(q,t=vatten(x,z));return t},
 // bottens höjd ute i vattnet
 botten(x,z){
  if(D.damm(x,z))return groundAt(D,x,z)   // William 0.180
  let y=-1.9   // Filip 0.200: utanför räcket vid Piren låg en osynlig ås i vattnet, där gäller bara strandkanten
  if(finmark(x,z)&&!(x>21&&x<52&&z<-236)){const g=groundAt(D,x,z);if(g<1.2)y=Math.max(y,g)}
  for(const e of rutor.get(key(Math.floor(x/C),Math.floor(z/C)))||[]){
   const t=klamp(((x-e.ax)*e.ux+(z-e.az)*e.uz)/(e.ux*e.ux+e.uz*e.uz),0,1),d=Math.hypot(x-e.ax-t*e.ux,z-e.az-t*e.uz);if(d>NA)continue
   const g=e.g0+(e.g1-e.g0)*t,w=bredd(g,e.kan),h=e.sten&&d<w+.7?Math.max(.04,g+(.04-g)*d/w)+STENH*Math.min(1,d/.8):d<w?g+(-.1-g)*d/w:-.1-(d-w)*.17
   if(h>y)y=h}
  return y
 },
 // William 0.223: sanden man kan köra på: höjden om det är vått men inte ute på djupt vatten, annars null
 sand(x,z){const q=key(Math.floor(x/C),Math.floor(z/C));if(!rutor.has(q)||hoppa(x,z)||kanal(x,z)||!vatten(x,z)||D.damm(x,z))return null
  const h=STRAND.botten(x,z);return h>-1?h:null},
 // Oskar 0.206: marken under en båt, i meter över sjön: sanden, botten eller gräset. torr(x,z) sätts av game.js och säger var det är land.
 // fast: kajer, kanalens klippor och rampen vid Båt-Sam. Där stannar båtarna mot kanten som förut
 torr:()=>false,
 fast:(x,z)=>kanal(x,z)||finmark(x,z)||hoppa(x,z)||Math.abs(x+133)<14&&z>-1300&&z<-1200,
 mark(x,z){if(STRAND.fast(x,z))return -1.9;return STRAND.torr(x,z)?heightAt(D,x,z):rutor.has(key(Math.floor(x/C),Math.floor(z/C)))?STRAND.botten(x,z):-1.9},
 // riktningarna dit en strandad båt (fören åt a, längd L) flyter igen, den kortaste vägen först
 utat(x,z,a,L){const l=[],f=Math.cos(a)*L*.4,g=Math.sin(a)*L*.4,k=L>5?-.36:-.25
  for(let r=1;r<44&&l.length<5;r+=1.5)for(let i=0;i<16;i++){const v=a+Math.PI+i*Math.PI/8;if(l.includes(v))continue
   const u=x+Math.cos(v)*r,w=z+Math.sin(v)*r;if([0,-1,1].every(n=>STRAND.mark(u+n*f,w+n*g)<k&&!STRAND.torr(u+n*f,w+n*g)))l.push(v)}
  return l},
 // ut(a,b,c,färg): ritar sanden längs varje kant (gräset -> vattnet -> botten) och en solfjäder i varje utåthörn, så att det aldrig blir hål
 rita(ut){
  const SAND=0xbba477,VAT=0xa08c62
  const rader=(x,z,g,nx,nz,kan)=>{const w=bredd(g,kan);return [[x,g-.04,z],[x+nx*w,-.1,z+nz*w],[x+nx*(w+4),-.78,z+nz*(w+4)]]}
  const mellan=(p,q,kan)=>{for(let i=0;i<2;i++){if(kan&&!i)continue;const f=i?VAT:SAND;ut(p[i],q[i],p[i+1],f);ut(p[i+1],q[i],q[i+1],f)}}
  const kil=(p,q)=>mellan(p,q,false)
  for(const rad of kanter)for(let k=0;k<rad.length;k++){
   const e=rad[k],f=rad[(k+1)%rad.length];if(!e)continue
   const bx=e.ax+e.ux,bz=e.az+e.uz
   mellan(rader(e.ax,e.az,e.g0,e.nx,e.nz,e.kan),rader(bx,bz,e.g1,e.nx,e.nz,e.kan),e.kan)
   if(!f||Math.abs(f.ax-bx)>.01||Math.abs(f.az-bz)>.01)continue
   let v=Math.atan2(e.nx*f.nz-e.nz*f.nx,e.nx*f.nx+e.nz*f.nz)
   if(Math.abs(v)<.02||v*e.s>0)continue   // inåthörn: sandremsorna går redan omlott
   const n=Math.max(1,Math.ceil(Math.abs(v)/.5)),vrid=t=>{const c=Math.cos(v*t),s=Math.sin(v*t);return rader(bx,bz,e.g1,e.nx*c-e.nz*s,e.nx*s+e.nz*c,e.kan)}
   for(let i=0;i<n;i++)kil(vrid(i/n),vrid((i+1)/n))}
 }}
