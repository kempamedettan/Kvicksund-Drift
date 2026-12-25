// Kevin 0.208: militärkonvojen. En lastbil med släp och fyra eskortbilar kör väg 56 från avspärrningen vid Tumbo Husvagnar,
// genom Kvicksund och över bron till rondellen i norr. I båda ändar lyfter soldaterna undan avspärrningen och sätter tillbaka den.
// Var konvojen är räknas fram ur rummets klocka (som länsbussen), så den är på samma ställe hos alla utan att något skickas.
// Det enda som skickas är händelserna (kv): när någon får konvojen att stanna eller blir gripen.
// Modellerna kommer från Blender: blender/build_militar.py → militar-data.js. Ändra dem där.
import * as T from './three.js'
import {MILITAR} from './militar-data.js'
import {roadHeight,deck} from './terrain.js'
import {krocka} from './drive.js'
const {PI,sin,cos,min,max,abs,hypot,atan2,sqrt,floor}=Math,klamp=(v,a,b)=>max(a,min(b,v)),mjuk=v=>{v=klamp(v,0,1);return v*v*(3-2*v)}
export const VAR=600        // så många sekunder mellan konvojerna
export const STRAFF=300     // så många sekunder sitter man på Hällbyanstalten
const TAKT=.76,VARNA=8      // andel av hastighetsgränsen, sekunder man får stå i vägen
const GARD=[1855,3883],ANSTALT=[1745,3856]
// ordningen: avstånd bakom den första bilens mitt, halva längden, halva bredden, höjden
const BIL=[['jeep',0,2.35,.95,2.0],['pansar',13.5,3.2,1.2,2.6],['jeep',57.5,2.35,.95,2.0],['pansar',71,3.2,1.2,2.6]],LASS=30.5,SLUT=75
// avspärrningarna: punkten där konvojen kör igenom och mitten på de bitar som lyfts undan
export const SPARR=[{x:2933.2,z:4622,h:PI/2},{x:-875,z:-5092,h:PI/2}],BIT=4.7
const egenBit=(x,z)=>SPARR.some(s=>abs(z-s.z)<2&&abs(x-s.x)<BIT)

export function konvoj({P,D,nav,cars,trafik,notify,flytta,ut,tom,ljud,home,tyst,bilar,spara}){
 const N={hopp:0,pa:true},andra=()=>globalThis.KVM?.spelare||[]
 const nu=()=>(globalThis.KVM?.now?.()??Date.now())+N.hopp,pn=()=>performance.now()

 // ------------------------------------------------------------------ en bana: punkter var 2:a meter, fart och tid
 // pts = [x,z,gräns km/h,förskjutning åt höger], stopp = [[sträcka,sekunder]]
 function bana(pts,{takt=1,sido=2.1,acc=.9,broms=1.5,stopp=()=>[],start=0}){
  const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  const n=floor(L.at(-1)/2),g=[];let j=0
  for(let i=0;i<=n;i++){const s=i*2;while(j<L.length-2&&L[j+1]<s)j++;const f=(s-L[j])/max(1e-6,L[j+1]-L[j]),a=pts[j],b=pts[j+1];g.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,min(a[2],b[2]),f<.5?a[3]:b[3]])}
  const snitt=(k,r)=>g.map((_,i)=>{let v=0,m=0;for(let q=max(0,i-r);q<=min(n,i+r);q++){v+=g[q][k];m++}return v/m}),off=snitt(3,5),X=snitt(0,2),Z=snitt(1,2);X[0]=g[0][0];Z[0]=g[0][1]
  const h=i=>{const a=max(0,i-1),b=min(n,i+1);return atan2(Z[b]-Z[a],X[b]-X[a])}
  const p=g.map((_,i)=>{const a=h(i);return [X[i]-sin(a)*off[i],Z[i]+cos(a)*off[i]]})
  const cum=[0];for(let i=1;i<=n;i++)cum.push(cum[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
  const B={p,cum,n,len:cum[n]}
  B.ix=s=>{let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]>s)hi=m;else lo=m}return lo}
  B.at=s=>{const i=B.ix(s),f=(s-cum[i])/max(1e-6,cum[i+1]-cum[i]),a=p[i],b=p[i+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
  // vilken väg varje punkt ligger på (för broar och viadukter)
  B.vag=s=>{const i=B.ix(s);B.r??=[];if(B.r[i]!==undefined)return B.r[i];const [x,z]=p[i],a=h(i);let best=-1,bs=30
   D.roads.forEach(([q],id)=>{for(let k=1;k<q.length;k++){const [x1,z1]=q[k-1],[x2,z2]=q[k];if(min(x1,x2)-12>x||max(x1,x2)+12<x||min(z1,z2)-12>z||max(z1,z2)+12<z)continue
    const l=hypot(x2-x1,z2-z1)||1,t=klamp(((x-x1)*(x2-x1)+(z-z1)*(z2-z1))/l/l,0,1),d=hypot(x1+(x2-x1)*t-x,z1+(z2-z1)*t-z)+9*(1-abs(cos(atan2(z2-z1,x2-x1)-a)));if(d<bs){bs=d;best=id}}});return B.r[i]=best}
  // fordonets läge: två hjulaxlar på banan
  B.pose=(s,k=1.5)=>{const [x,z]=B.at(klamp(s+k,0,B.len)),[u,v]=B.at(klamp(s-k,0,B.len));return {x:(x+u)/2,z:(z+v)/2,a:atan2(z-v,x-u),road:B.vag(klamp(s,0,B.len))}}
  const st=stopp(B).map(([s,d])=>({i:B.ix(s),d})),V=p.map((_,i)=>{const a=p[max(0,i-4)],b=p[i],c=p[min(n,i+4)],w=atan2(c[1]-b[1],c[0]-b[0])-atan2(b[1]-a[1],b[0]-a[0]),kr=abs(atan2(sin(w),cos(w)))/8;return min(g[i][2]*takt/3.6,sqrt(sido/max(kr,.001)))})
  for(const q of st)V[q.i]=0;V[n]=0
  for(let i=1;i<=n;i++)V[i]=min(V[i],sqrt(V[i-1]**2+2*acc*(cum[i]-cum[i-1])));for(let i=n-1;i>=0;i--)V[i]=min(V[i],sqrt(V[i+1]**2+2*broms*(cum[i+1]-cum[i])))
  const t0=[0],i0=B.ix(start);let t=0;const vila=new Map(st.map(q=>[q.i,q.d]));B.stopp=[]
  for(let i=0;i<=n;i++){if(i>i0)t+=2*(cum[i]-cum[i-1])/max(.2,V[i]+V[i-1]);t0[i]=t;if(vila.has(i)){B.stopp.push({s:cum[i],t,d:vila.get(i)});t+=vila.get(i)}}
  B.tid=t;B.T=t0
  // sträckan efter t sekunder
  B.s=t=>{if(t<=0)return cum[i0];if(t>=B.tid)return B.len;let lo=i0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(t0[m]>t)hi=m;else lo=m}
   const u=t-t0[lo]-(vila.get(lo)||0);if(u<=0)return cum[lo];const d=2*(cum[hi]-cum[lo])/max(.2,V[lo]+V[hi]),f=min(1,u/d);return cum[lo]+(cum[hi]-cum[lo])*(V[lo]*2*f+(V[hi]-V[lo])*f*f)/max(1e-6,V[lo]+V[hi])}
  return B}
 // sträckan på banan närmast (x,z) mellan s0 och s1, och hur långt åt höger man är
 function nara(B,x,z,s0,s1){let b=1e9,m=0;for(let i=B.ix(max(0,s0)),e=B.ix(min(B.len,s1));i<=e;i++){const d=hypot(B.p[i][0]-x,B.p[i][1]-z);if(d<b){b=d;m=i}}
  const q=B.pose(B.cum[m]),dx=x-q.x,dz=z-q.z;return {s:B.cum[m]+dx*cos(q.a)+dz*sin(q.a),r:dz*cos(q.a)-dx*sin(q.a),a:q.a}}

 let B=null,vakt=null,broS=null
 function bygg(){
  // väg 56 norrut: trafikens egen körbana (rutt 1), plus bitarna utanför avspärrningarna
  const vag=(x,z,X,Z)=>D.roads.find(([p])=>hypot(p[0][0]-x,p[0][1]-z)<2&&hypot(p.at(-1)[0]-X,p.at(-1)[1]-Z)<2)?.[0]||[]
  const R=D.routes[1],nar=(x,z)=>R.reduce((b,p,i)=>{const d=hypot(p[0]-x,p[1]-z);return d<b[0]?[d,i]:b},[1e9,0])[1],bit=(p,g,o)=>p.map(([x,z])=>[x,z,g,o])
  let pts=[...bit(vag(3218.64,4915.54,3093.72,4906.3),70,0),...bit(vag(3093.72,4906.3,2939.45,4715.29),70,1.8),...bit(vag(2939.45,4715.29,2935.71,4583.24),60,0),...R.slice(nar(2935.71,4583.24),nar(-864.77,-5064.58)+1).map(p=>[p[0],p[1],p[2],p[3]||0]),...bit(vag(-864.77,-5064.58,-889.99,-5187.35),60,0),...bit(vag(-889.99,-5187.35,-883.79,-5890),80,1.8)]
  pts=pts.filter((q,i)=>!i||hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1])>.6);pts=pts.slice(0,pts.findIndex(q=>q[1]<-5660)+1||undefined)
  B=bana(pts,{takt:TAKT,start:SLUT+4,stopp:b=>{const l=[];for(const s of SPARR){let i=1;while(i<b.n&&!((b.p[i-1][1]-s.z)*(b.p[i][1]-s.z)<=0&&abs(b.p[i][0]-s.x)<12))i++;const v=s.s=b.cum[i];s.x0=b.p[i][0];l.push([v-11,16],[v+SLUT+6,12.5])}return l}})
  // Kevin 0.210: soldaterna sitter i bilarna, kliver ut genom dörrarna, lyfter undan avspärrningen och kliver in i de två sista bilarna.
  // l = [tid, x, z], fran/till = [bil, plats, dörr]. Tiderna är konvojens egen tid
  vakt=[];SPARR.forEach((q,n)=>{const [a,b]=[B.stopp[n*2],B.stopp[n*2+1]],pose=(s,i)=>B.pose(s-(i==='L'?LASS:BIL[i][1]))
   q.t=[a.t,b.t]
   const UT=n?[[1,2,'bv'],[1,3,'bv'],[1,4,'bh'],[0,1,'fh']]:[[1,5,'bv'],[0,2,'bv'],[0,3,'bh'],[1,6,'bh']],IN=n?[[3,4,'bv'],[3,5,'bv'],[3,6,'bh'],[3,7,'bh']]:[[2,2,'bv'],[3,2,'bv'],[3,3,'bh'],[2,3,'bh']]
   for(let i=0;i<4;i++){const f=(i-1.5)*2.5,bak=[q.x+f,q.z+1],sida=[q.x+Math.sign(f)*(abs(f)+8),q.z+2.7],[u,,ud]=UT[i],[v,,vd]=IN[i],k=ud==='bv'&&i===1&&n?.9:0,oa=pose(a.s,u),ob=pose(b.s,v),g=i<2?-1:1
    const ut=dorrVag(TYP(u),ud,oa),inn=dorrVag(TYP(v),vd,ob).reverse(),o3=pose(b.s,3),forbi=v===2?[punkt(o3,-4.4,g*2.4),punkt(o3,4.4,g*2.2)]:[]
    const l=[...takt([ut[0],ut[1]],a.t+.9+k,a.t+1.4+k),...takt([ut[1],ut[2],bak],a.t+1.4+k,a.t+6.2).slice(1),[a.t+6.6,...bak],[a.t+10.6,...sida],[b.t+.8,...sida],[b.t+4.8,...bak],...takt([bak,...forbi,inn[0],inn[1]],b.t+5.3,b.t+10.7),[b.t+11.2,...inn[2]]]
    vakt.push({n,l,fran:UT[i],till:IN[i],h:[hojdIn(TYP(u),ud),hojdIn(TYP(v),vd)]})}
   {const o=pose(a.s,'L'),[x,y,z]=dorrVag('lastbil','fh',o);vakt.push({n,L:true,l:[[a.t+1.6,...x],[a.t+2.1,...y],[a.t+3.4,...z],[a.t+9.5,...z],[a.t+10.8,...y],[a.t+11.3,...x]],fran:['L',1,'fh'],till:['L',1,'fh'],h:[1.1,1.1]})}})
 }
 const TYP=i=>i==='L'?'lastbil':BIL[i][0],punkt=(o,f,r)=>[o.x+cos(o.a)*f-sin(o.a)*r,o.z+sin(o.a)*f+cos(o.a)*r]
 // var man står när man kliver ut: på tröskeln, utanför dörren och bredvid den öppna dörren
 function dorrVag(typ,d,o){const s=d[1]==='v'?-1:1;if(typ==='pansar'&&d[0]==='b')return [punkt(o,-2.7,s*.3),punkt(o,-3.8,s*.35),punkt(o,-4.2,s*2.2)]
  const f=typ==='lastbil'?3.2:typ==='pansar'?.55:d[0]==='f'?.12:-.74,W=typ==='jeep'?.95:1.25;return [punkt(o,f,s*(W-.3)),punkt(o,f-.1,s*(W+.45)),punkt(o,f+(typ==='lastbil'?-.6:-.1),s*(W+1.25))]}
 const hojdIn=(typ,d)=>typ==='lastbil'?1.1:typ==='pansar'?.75:.35
 // tiderna mellan t0 och t1 fördelas efter hur långt det är mellan punkterna
 function takt(p,t0,t1){const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return p.map((q,i)=>[t0+(t1-t0)*L[i]/(L.at(-1)||1),...q])}
 const oppen=(q,t)=>mjuk((t-q.t[0]-6.6)/4)*(1-mjuk((t-q.t[1]-.8)/4))
 // Kevin 0.210: platserna i bilarna [x, sitsens höjd, z, vridning] (fram är -z). 0 = föraren, 1 = bredvid, resten bak
 const PLATS={jeep:[[-.42,.85,.27,0],[.42,.85,.27,0],[-.42,.85,1.17,0],[.42,.85,1.17,0]],pansar:[[-.52,1.23,-.28,0],[.52,1.23,-.28,0],[-.78,1.46,1.0,-PI/2],[.78,1.46,1.0,PI/2],[-.78,1.46,1.65,-PI/2],[.78,1.46,1.65,PI/2],[-.78,1.46,2.3,-PI/2],[.78,1.46,2.3,PI/2]],lastbil:[[-.62,1.47,-2.73,0],[.62,1.47,-2.73,0]]}
 const BORJAN={0:[0,1,2,3],1:[0,1,2,3,4,5,6],2:[0,1],3:[0,1],L:[0,1]}
 const glant=(t,a,b)=>mjuk((t-a)/.5)*(1-mjuk((t-b)/.6))
 // vilka som sitter i bil i just nu (u = konvojens tid) och hur öppna dörrarna är. Räknas ut, så det blir lika hos alla
 function laget(i,u,k,typ,resa){
  const sits=new Set(BORJAN[i]),d={};let fange=null;const upp=(n,v)=>{if(v>0)d[n]=max(d[n]||0,v)}
  for(const s of vakt){const a=s.l[0][0],b=s.l.at(-1)[0];if(s.fran[0]===i){if(u>=a&&!(s.L&&u>=b))sits.delete(s.fran[1]);upp(s.fran[2],glant(u,a-.55,a+1.5))}if(s.till[0]===i){if(u>=b)sits.add(s.till[1]);upp(s.till[2],glant(u,b-1.3,b+.15))}}
  const t=nu()/1000
  for(const e of H.values()){if(resa?e!==resa:e[2]!==k)continue;const w=t-e[0]/1000;if(w<0||!resa&&w>30)continue
   if(e[3]===1&&e[4]===i){if(!resa&&w<GR.slut+1){for(const n of [0,1]){if(w>=GR.ut&&w<GR.in)sits.delete(n);upp(n?'fh':'fv',max(glant(w,GR.ut-.55,GR.ut+1.2),glant(w,GR.in-1.1,GR.in+.1)))}upp('bv',glant(w,GR.dorr-1.2,GR.dorr+.6))}
    if(w>=GR.dorr+.3)fange=e}
   else if(e[3]===0&&i===0&&!resa){const st=stoppT(e);if(st)for(const n of [0,1])if(BORJAN[0].includes(n)&&(n===0||u<vakt.find(v=>v.fran[0]===0&&v.fran[1]===1).l[0][0])){if(w>=st[0]&&w<st[1])sits.delete(n);upp(n?'fh':'fv',max(glant(w,st[0]-.55,st[0]+1.2),glant(w,st[1]-1.1,st[1]+.1)))}}}
  if(fange){let p=2;while(sits.has(p)&&p<PLATS[typ].length-1)p++;sits.delete(p);return {sits,d,fange,p}}
  return {sits,d}}
 // gripandet i sekunder: soldaterna kliver ut, är framme, går tillbaka, den gripna kliver in, soldaterna sätter sig, bilen kör
 const GR={ut:1.6,fram:4.2,bak:5,dorr:9.4,in:11,slut:11.5}
 // när den första bilens soldater är ute och varnar [ut, in] i händelsens tid
 function stoppT(e){const d=e[1]?(e[1]-e[0])/1000:1e9;return d<1.9?null:[1.9,e[1]?max(d+1,4.6):1e9]}

 // ------------------------------------------------------------------ händelserna: [start, slut (0 = pågår), konvojens nummer, sort (0 stopp, 1 gripen), bil, x, z]
 const H=new Map(),mina=new Set()
 const forlust=(k,t)=>{   // hur många sekunder konvojen k har stått still för händelsernas skull
  const l=[...H.values()].filter(e=>e[2]===k).sort((a,b)=>a[0]-b[0]),m=[];for(const e of l){const a=e[0]/1000,b=max(a+1.7,(e[1]||e[0]+25000)/1000),q=m.at(-1);if(q&&a<q[1]+2.1)q[1]=max(q[1],b);else m.push([a,b])}
  let f=0;for(const [a,b] of m){if(t<=a)continue;const u=min(t,b)-a;f+=u<1.6?u*u/3.2:u-.8;if(t>b){const w=min(2,t-b);f+=w-w*w/4}}return f}
 const mjukT=new Map()
 function lista(){   // konvojerna som är ute just nu
  if(!B)bygg();const t=nu()/1000,l=[];if(!N.pa)return l
  for(let k=floor((t-B.tid-400)/VAR);k<=floor(t/VAR);k++){let u=t-k*VAR-forlust(k,t);if(u<0||u>=B.tid){mjukT.delete(k);continue}
   const v0=B.s(u+.1)-B.s(u-.1),rate=(forlust(k,t+.05)-forlust(k,t-.05))/.1,m=mjukT.get(k)||{u,t}
   // en händelse från en annan spelare kommer lite sent: rätta mjukt i stället för att hoppa
   const vant=m.u+(t-m.t)*(1-rate),fel=vant-u;u=!(abs(fel)<4)||t<m.t-4?u:u+fel*Math.exp(-max(0,t-m.t)*3);mjukT.set(k,{u,t});l.push({k,u,S:B.s(u),v:max(0,v0/.2*(1-rate)),stopp:rate>.02})}
  return l}
 const borta=k=>new Set([...H.values()].filter(e=>e[2]===k&&e[3]===1&&nu()>=e[1]).map(e=>e[4]))
 // alla fordon: {typ,x,z,a,v,road,...}
 let ram=-1,alla=[],kor=[]
 function fordon(){
  if(ram===(globalThis.KVram??0)&&pn()-fordon.t<8)return alla;ram=globalThis.KVram??0;fordon.t=pn();alla=[];kor=lista()
  for(const r of kor){const b=borta(r.k)
   BIL.forEach(([typ,o,L,W,h],i)=>{if(!b.has(i))alla.push({id:r.k+':'+i,typ,...B.pose(r.S-o),v:r.v,L,W,h,r,i,s:r.S-o})})
   const q=B.pose(r.S-LASS,2.2),kx=q.x-cos(q.a)*2,kz=q.z-sin(q.a)*2,[ax,az]=B.at(max(0,r.S-LASS-2-11.9)),a=atan2(kz-az,kx-ax)
   alla.push({id:r.k+':L',typ:'lastbil',...q,v:r.v,L:3.9,W:1.27,h:3,r,s:r.S-LASS},{id:r.k+':S',typ:'slap',x:kx,z:kz,a,road:B.vag(max(0,r.S-LASS-8)),v:r.v,L:7.2,W:1.5,h:1.02,mx:kx-cos(a)*7.2,mz:kz-sin(a)*7.2,r,s:r.S-LASS-9})}
  for(const e of H.values())if(e[3]===1){const f=fard(e);if(f)alla.push(f)}
  return alla}
 // bilen som kör den gripna till Hällby: samma väg hos alla, för den räknas ut från samma läge
 const farder=new Map()
 function fardBana(e){
  let f=farder.get(e[0]);if(f)return f;if(!B)bygg();const t=e[1]/1000,q=B.pose(B.s(t-e[2]*VAR-forlust(e[2],t))-BIL[e[4]][1]),r=nav.path(q.x,q.z,...ANSTALT),l=[[q.x,q.z,110,0]]
  for(const [x,z] of r?.pts||[])if(hypot(x-l.at(-1)[0],z-l.at(-1)[1])>3)l.push([x,z,110,1.7]);if(l.length<2)l.push([...ANSTALT,110,0])
  f=bana(l,{sido:5,acc:2.4,broms:3.5});farder.set(e[0],f);if(farder.size>12)farder.delete(farder.keys().next().value);return f}
 function fard(e){const t=(nu()-e[1])/1000;if(t<0||t>1500)return null;const f=fardBana(e);if(t>f.tid+10)return null
  const s=f.s(t),[typ,,L,W,h]=BIL[e[4]];return {id:'f'+e[0],res:e,typ,...f.pose(s),v:(f.s(t+.2)-s)/.2,L,W,h,kvar:f.len-s,klar:t>f.tid}}
 const lador=()=>N.pa?fordon().map(b=>({x:b.mx??b.x,z:b.mz??b.z,a:b.a,L:b.L,W:b.W,h:b.h,vx:b.v*cos(b.a),vz:b.v*sin(b.a),bus:deck(D,b.road,b.x,b.z),konv:b})):[]

 // ------------------------------------------------------------------ spelaren mot konvojen
 let hinder=null,fri=0,varningar=0,vilken=-1,paSlap=0,v0=[],senast=0,sagtT=0
 const ny=(k,typ,bil,langd)=>{const e=[Math.round(nu()),langd?Math.round(nu()+langd):0,k,typ,bil,Math.round(P.x*100)/100,Math.round(P.z*100)/100];H.set(e[0],e);mina.add(e[0]);return e}
 const upptagen=()=>P.boj||P.cell||P.jet||P.craft||P.bus||P.passenger||P.ship||P.swim||P.under||P.rag||P.gote||P.dack||P.shop||P.casino||P.golf||P.junDown||P.aerial||P.splash||home()||P.knock>0
 function grip(r,varfor){
  if(P.boj||P.cell)return
  const u=borta(r.k);let i=-1,b=1e9;for(const f of fordon())if(f.r?.k===r.k&&f.i>0&&!u.has(f.i)){const d=hypot(f.x-P.x,f.z-P.z);if(d<b){b=d;i=f.i}}
  if(i<0)i=3
  ut();tom();const e=ny(r.k,1,i,GR.slut*1000);if(hinder){hinder.e[1]=e[1];hinder=null}
  P.boj={who:'mil',name:'Militären',led:false,sedd:pn(),e,inne:false};Object.assign(P,{vx:0,vz:0,walkV:0,sideV:0,emote:null,punch:null,eye:false});globalThis.KVP?.close?.()
  notify(varfor+' · militären griper dig',5);signal(2)
 }
 function kolla(dt){
  const l=lista();if(!l.length||upptagen()){if(hinder){hinder.e[1]=Math.round(nu()+300);hinder=null}paSlap=0;v0=[];return}
  const iBil=!P.park,fart=hypot(P.vx||0,P.vz||0);v0.push([P.vx||0,P.vz||0]);if(v0.length>4)v0.shift()
  const min_=B.at(l[0].S)&&l.find(r=>{const [x,z]=B.at(r.S);return hypot(P.x-x,P.z-z)<150});if(!min_){if(hinder){hinder.e[1]=Math.round(nu()+300);hinder=null}return}
  const r=min_;if(vilken!==r.k){vilken=r.k;varningar=0}
  const q=nara(B,P.x,P.z,r.S-85,r.S+60),lv=deck(D,B.vag(klamp(q.s,0,B.len)),P.x,P.z);if(abs((P.level||0)-lv)>2)return
  // rammar jag någon av bilarna?
  if(iBil){const [vx,vz]=v0.reduce((a,b)=>hypot(...a)>hypot(...b)?a:b)
   if(hypot(vx,vz)>8)for(const b of lador()){if(!b.konv.r||hypot(vx-b.vx,vz-b.vz)<7||(b.x-P.x)*vx+(b.z-P.z)*vz<0)continue
    if(krocka({x:P.x,z:P.z,a:P.a,vx,vz,w:0,m:1400,L:2.45,W:1.05},{...b,w:0,m:9e3,L:b.L+.35,W:b.W+.15}))return grip(r,'Du körde på konvojen')}}
  // klättrar jag upp på släpet?
  const s=fordon().find(f=>f.r?.k===r.k&&f.typ==='slap');if(!iBil&&s){const dx=P.x-s.x,dz=P.z-s.z,f=dx*cos(s.a)+dz*sin(s.a),t=dz*cos(s.a)-dx*sin(s.a);if(f<0&&f>-14.8&&abs(t)<1.6&&(P.jumpY||0)>.7){if((paSlap+=dt)>2.5)return grip(r,'Du klättrade upp på släpet')}else paSlap=0}
  // står jag i vägen?
  const bred=1.4+(iBil?.95:.35),lang=iBil?2.3:.3,va=(P.vx||0)*cos(q.a)+(P.vz||0)*sin(q.a),nos=[0,13.5,LASS,57.5,71].map((o,i)=>r.S-o+[2.35,3.2,4.3,2.35,3.2][i])
  let i=-1;nos.forEach((n,j)=>{const g=q.s-lang-n;if(g>-1.5&&(!j||q.s<nos[j-1]-(j===3?21.5:6))&&(i<0||g<q.s-lang-nos[i]))i=j})
  const g=i<0?1e9:q.s-lang-nos[i]
  if(hinder){
   const kvar=abs(q.r)<bred+.5&&g<17&&g>-2
   if(kvar){fri=0;hinder.t+=dt;const sek=Math.ceil(VARNA-hinder.t);if(pn()-sagtT>900&&sek>0){sagtT=pn();notify('Militären: Flytta dig från vägen! '+sek,1.4)}if(hinder.t>VARNA)return grip(r,'Du stoppade konvojen')}
   else if((fri+=dt)>1){hinder.e[1]=Math.round(nu()+300);hinder=null;fri=0}
  }else if(r.v>.6&&!r.stopp&&abs(q.r)<bred&&g<r.v*1.15+4&&va<r.v-1.2){
   if(++varningar>3)return grip(r,'Du stoppade konvojen igen')
   hinder={e:ny(r.k,0,0,0),t:0};fri=0;sagtT=pn();notify('Militären: Flytta dig från vägen!',2.4);signal(1)}
 }
 // bilar jag har ställt i vägen flyttas till vägkanten av soldaterna
 let flyttT=0
 function flyttaBilar(){
  if(pn()<flyttT)return;flyttT=pn()+500
  for(const r of lista())for(const c of [P.park,...bilar()]){if(!c||c.gone||c.flak)continue;const [x,z]=B.at(r.S);if(hypot(c.x-x,c.z-z)>70)continue
   const q=nara(B,c.x,c.z,r.S,r.S+60);if(abs(q.r)<3&&q.s>r.S&&q.s<r.S+45&&abs((c.level||0)-deck(D,B.vag(q.s),c.x,c.z))<2){const d=(q.r<-1.2?-4.6:4.6)-q.r;c.x-=sin(q.a)*d;c.z+=cos(q.a)*d;c.a=q.a;spara();if(hypot(c.x-P.x,c.z-P.z)<200)notify('Soldaterna flyttade din bil till vägkanten',3)}}}
 // trafiken framför kör åt sidan. Värden kör trafiken, och en bil som ändå hamnar i en militärbil göms en stund hos alla
 function trafikTick(){
  if(!trafik())return;const F=fordon();if(!F.length)return;const guest=globalThis.KVM?.isGuest,L=lador()
  for(const o of cars){
   if(!guest)for(const r of kor){const [x,z]=B.at(r.S);if(abs(o.x-x)>130||abs(o.z-z)>130)continue;const q=nara(B,o.x,o.z,r.S-85,r.S+45);if(abs(q.r)<5&&cos(o.a-q.a)>.6&&q.s>r.S-SLUT-6&&q.s<r.S+40&&(o.mil>pn()||q.s>r.S+2&&(o.speed||0)<max(2,r.v+.6))){if(r.v>.5||o.mil>pn())o.mil=pn()+1200}}
   if(o.hideUntil>pn())continue
   for(const b of L){if(abs(b.x-o.x)>16||abs(b.z-o.z)>16)continue;if(krocka({x:o.x,z:o.z,a:o.a,vx:0,vz:0,w:0,m:1,L:o.front||2.1,W:(o.W||.9)-.2},{...b,W:b.W-.15,w:0,m:1})){o.hideUntil=pn()+1600;break}}
  }}

 // ------------------------------------------------------------------ gripen: soldaterna hämtar en, bilen kör till Hällby
 const gang=(l,t)=>{if(t<=l[0][0])return [l[0][1],l[0][2],null,0];for(let i=1;i<l.length;i++)if(t<l[i][0]){const [a,x,z]=l[i-1],[b,X,Z]=l[i],f=(t-a)/(b-a),d=hypot(X-x,Z-z);return [x+(X-x)*f,z+(Z-z)*f,d>.3?atan2(X-x,Z-z):null,d/(b-a)]}const e=l.at(-1);return [e[1],e[2],null,0]}
 function hamta(e,i){   // vägen för soldat i: ut genom framdörren, fram till den gripna, tillbaka till bakdörren och in igen
  if(!B)bygg();const t=(e[0]+1700)/1000,o=B.pose(B.s(t-e[2]*VAR-forlust(e[2],t))-BIL[e[4]][1]),typ=BIL[e[4]][0],s=i?1:-1,ut=dorrVag(typ,i?'fh':'fv',o),d=hypot(e[5]-o.x,e[6]-o.z)||1,nx=(e[5]-o.x)/d,nz=(e[6]-o.z)/d
  const mal=[e[5]-nx*.5-nz*.75*s,e[6]-nz*.5+nx*.75*s],bv=dorrVag(typ,'bv',o),fram=(e[5]-o.x)*cos(o.a)+(e[6]-o.z)*sin(o.a)>2?[punkt(o,BIL[e[4]][2]+.8,-2.6)]:[],W=BIL[e[4]][3]
  // den gripna leds av soldat 0 till bakdörren på vänster sida
  if(i===2)return [...takt([[e[5],e[6]],...fram,bv[2],bv[1]],GR.bak,GR.dorr),[GR.dorr+.4,...bv[0]]]
  if(!i)return [[GR.ut,...ut[0]],[GR.ut+.5,...ut[1]],...takt([ut[1],ut[2],mal],GR.ut+.5,GR.fram).slice(1),...takt([mal,...fram.map(()=>punkt(o,BIL[e[4]][2]+.8,-3.3)),punkt(o,typ==='jeep'?-1.5:-4.6,-W-1.9)],GR.bak,GR.dorr-.1),...takt([punkt(o,typ==='jeep'?-1.5:-4.6,-W-1.9),ut[2],ut[1]],GR.dorr,GR.in-.5),[GR.in,...ut[0]]]
  return [[GR.ut,...ut[0]],[GR.ut+.5,...ut[1]],...takt([ut[1],ut[2],mal],GR.ut+.5,GR.fram).slice(1),...takt([mal,...fram.map(()=>punkt(o,BIL[e[4]][2]+.8,2.2)),ut[2]],GR.bak,GR.dorr-.1),[GR.in-1.1,...ut[2]],[GR.in-.5,...ut[1]],[GR.in,...ut[0]]]}
 function fangTick(){
  const e=P.boj.e,t=(nu()-e[0])/1000;Object.assign(P,{walkV:0,sideV:0,jumpY:0,jumpV:0,eye:false});P.vx=P.vz=0
  if(t<GR.bak)return
  if(t<GR.dorr+.3){const [x,z,a,v]=gang(hamta(e,2),t);P.x=x;P.z=z;P.walkV=v;P.step=(P.step||0)+v*.05;if(a!=null)P.a=PI/2-a;P.level=deck(D,B.vag(nara(B,x,z,0,B.len).s),x,z);return}
  if(!P.boj.inne){P.boj.inne=true;P.camA=0;notify('Du körs till Hällbyanstalten',4)}
  const f=fard(e);if(!f){if(nu()>e[1])las();return}
  P.x=f.x;P.z=f.z;P.a=f.a;P.vx=f.v*cos(f.a);P.vz=f.v*sin(f.a);P.level=deck(D,f.road,f.x,f.z);P.roadId=f.road??-1;P.boj.kvar=f.kvar;if(f.klar)las()
 }
 let inne=false   // jag sitter på militärens straff
 function las(sek=STRAFF){P.boj=null;P.vx=P.vz=0;P.cell=pn()+sek*1000;inne=true;try{localStorage.setItem('kvd.hallby',String(Date.now()+sek*1000))}catch{}flytta(...GARD);notify('Du är inlåst på Hällbyanstalten',5)}
 addEventListener('keydown',ev=>{if(ev.code==='KeyE'&&!ev.repeat&&P.boj?.who==='mil'&&P.boj.inne&&nu()-P.boj.e[0]>13000&&!home()&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))las()})
 let ruta=null
 function visa(){
  const c=P.cell&&P.cell-pn(),b=P.boj?.who==='mil'&&P.boj.inne,text=home()?'':c>0?`HÄLLBYANSTALTEN<b>${floor(c/60000)}:${String(floor(c/1000)%60).padStart(2,'0')}</b>tills du är fri`:b?`TILL HÄLLBYANSTALTEN<b>${P.boj.kvar==null?'Kör strax':(P.boj.kvar/1000).toFixed(1).replace('.',',')+' km'}</b>${nu()-P.boj.e[0]>13000?'E · hoppa över resan':P.boj.kvar==null?'soldaterna sätter sig':'kvar'}`:''
  if(!ruta){if(!text)return;ruta=document.createElement('div');ruta.id='hallby';ruta.style.cssText='position:fixed;left:50%;top:92px;transform:translateX(-50%);padding:9px 22px;border-radius:10px;background:#0d1a22d9;border-top:3px solid #c4fc37;color:#dfeee6;font:700 12px system-ui,Arial;letter-spacing:.05em;text-align:center;pointer-events:none;z-index:6';document.body.append(ruta)}
  ruta.hidden=!text;if(text&&ruta.dataset.t!==text){ruta.dataset.t=text;ruta.innerHTML=text;ruta.querySelector('b').style.cssText='display:block;font-size:26px;letter-spacing:0'}
 }
 let last=false
 function tick(){
  const t=pn(),dt=min(.25,(t-(senast||t))/1000);senast=t
  for(const [id,e] of H)if(nu()-e[0]>45*60000||e[0]>nu()+60000)H.delete(id),mina.delete(id)
  if(!home()){
   if(!last&&!P.cell){last=true;const k=+(localStorage.getItem('kvd.hallby')||0)-Date.now();if(k>1000&&k<=STRAFF*1000)las(Math.ceil(k/1000))}   // laddade om sidan i fängelset
   if(inne&&!P.cell){inne=false;try{localStorage.removeItem('kvd.hallby')}catch{}}
   if(inne&&!P.rag&&hypot(P.x-GARD[0],P.z-GARD[1])>80){flytta(...GARD);notify('Du är inlåst',2)}
   kolla(dt);flyttaBilar();trafikTick()
  }else if(hinder){hinder.e[1]=Math.round(nu()+300);hinder=null}
  visa()
 }
 const LABEL='Ta stridsplanet'
 function vidSlapet(){if(!P.park||upptagen()||P.loan?.ride)return null
  for(const s of fordon())if(s.typ==='slap'&&s.v<3){const dx=P.x-s.x,dz=P.z-s.z,f=dx*cos(s.a)+dz*sin(s.a),t=dz*cos(s.a)-dx*sin(s.a);if(f<1&&f>-16&&abs(t)<4)return s}return null}
 const label=()=>vidSlapet()?LABEL:'',use=()=>{const s=vidSlapet();if(s)grip(s.r,'Du försökte ta planet')}
 // sekunder tills konvojen når broklaffarna (0 när den är på bron). Bron hålls stängd då (KB i world.js)
 function bro(){
  const K=globalThis.KB;if(!K?.local)return 1e9;if(!B)bygg()
  if(!broS){const l=B.p.map((q,i)=>{const [s,r]=K.local(...q);return s>K.klaff[0]-12&&s<K.klaff[1]+12&&abs(r)<9?i:-1}).filter(i=>i>=0);if(!l.length)return 1e9;broS=[B.cum[l[0]],B.cum[l.at(-1)],B.T[l[0]]]}
  let m=1e9;const t=nu()/1000;for(const r of lista())if(r.S<broS[0])m=min(m,broS[2]-r.u);else if(r.S-SLUT<broS[1])return 0
  return min(m,(floor(t/VAR)+1)*VAR-t+broS[2])}

 // ------------------------------------------------------------------ nätet
 const net=()=>H.size||P.boj?.inne?[[...H.values()].slice(-8),P.boj?.who==='mil'&&P.boj.inne?P.boj.e[0]:0]:0
 function tvatta(l){if(!Array.isArray(l)||!Array.isArray(l[0]))return 0
  return [l[0].slice(0,8).filter(e=>Array.isArray(e)&&e.length===7&&e.every(v=>Number.isFinite(v))&&e[0]>0&&(!e[1]||e[1]>=e[0]&&e[1]<e[0]+60000)).map(e=>[e[0],e[1],floor(e[2]),e[3]?1:0,klamp(floor(e[4]),0,3),klamp(e[5],-2e4,2e4),klamp(e[6],-2e4,2e4)]),Number.isFinite(l[1])&&l[1]>0?l[1]:0]}
 const klader=new Map()   // Kevin 0.210: kläderna på den som sitter gripen i bilen
 function annan(l,ou){if(!l)return;if(l[1]&&Array.isArray(ou)){klader.set(l[1],ou);if(klader.size>12)klader.delete(klader.keys().next().value)}for(const e of l[0]){const m=H.get(e[0]);if(!m){if(abs(nu()-e[0])<45*60000)H.set(e[0],e)}else if(!mina.has(e[0])&&e[1]&&e[1]!==m[1]&&(!m[1]||e[1]>m[1]))m[1]=e[1]}}

 // ------------------------------------------------------------------ allt som ritas
 const geon=new Map(),rigg=new Map(),folk=new Map();let mtr=null,bommar=null
 const av=(t,A)=>new A(Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer),C=new T.Color()
 function geo(del,vilka){const id=del+vilka;let g=geon.get(id);if(g!==undefined)return g;const S={g:['glass'],h:['head'],a:['amber'],t:['tail']},sk=Object.values(S).flat(),p=[],c=[],ix=[]
  for(const [k,[A,I]] of Object.entries(MILITAR[del])){if(vilka==='b'?sk.includes(k):!S[vilka].includes(k))continue;const v=av(A,Int16Array),n=p.length/3;C.set(MILITAR.colors[k]);for(let i=0;i<v.length;i+=3){p.push(v[i]*.001,v[i+1]*.001,v[i+2]*.001);c.push(C.r,C.g,C.b)}for(const i of av(I,Uint16Array))ix.push(i+n)}
  if(!ix.length)g=null;else{g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()}geon.set(id,g);return g}
 const O=new T.Object3D()
 function bygga(typ,scene){
  mtr??={b:new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:12,specular:0x1c2018,side:T.DoubleSide}),g:new T.MeshPhongMaterial({color:0x1b2d33,transparent:true,opacity:.36,shininess:90,specular:0x8fa4ac,flatShading:true,side:T.DoubleSide,depthWrite:false}),h:new T.MeshBasicMaterial({vertexColors:true}),a:new T.MeshBasicMaterial({color:0xffa22e}),t:new T.MeshBasicMaterial({color:0xa81420}),t2:new T.MeshBasicMaterial({color:0xff5a40})}
  const m=new T.Group();m.userData.ingenSno=true;let bak=null
  for(const v of 'bghat'){const g=geo(typ,v);if(!g)continue;const o=new T.Mesh(g,mtr[v]);o.castShadow=v==='b';o.receiveShadow=v==='b';if(v==='g')o.renderOrder=2;if(v==='t')bak=o;m.add(o)}
  const W=MILITAR.hjul_[typ],h=new T.InstancedMesh(geo('hjul','b'),mtr.b,W.length);h.castShadow=true;h.frustumCulled=false;m.add(h)
  const dorr={};for(const [n,x,z,s] of MILITAR.dorr_[typ]||[]){const d=new T.Group();d.position.set(x,0,z);for(const v of 'bg'){const g=geo(typ+'_'+n,v);if(!g)continue;const o=new T.Mesh(g,mtr[v]);o.castShadow=v==='b';o.receiveShadow=v==='b';if(v==='g')o.renderOrder=2;d.add(o)}d.userData.s=s*(typ==='pansar'&&n[0]==='b'?1.75:1.15);m.add(d);dorr[n]=d}
  if(typ==='slap'){const j=globalThis.KVJET?.kopia?.();if(j){j.position.set(0,1.02,9);m.add(j)}}
  scene.add(m);return {m,h,W,bak,dorr,typ,folk:[],sn:0}}
 function hjulen(r,dt,v,styr){r.sn-=v*dt;r.W.forEach(([x,z,q],i)=>{O.position.set(x,q,z);O.rotation.set(0,z<0&&r.styr?styr:0,0);if(x<0)O.rotation.y+=PI;O.rotation.order='YXZ';O.rotation.x=(x<0?-1:1)*r.sn/q;O.scale.setScalar(q);O.updateMatrix();r.h.setMatrixAt(i,O.matrix)});r.h.instanceMatrix.needsUpdate=true}
 // Kevin 0.210: sittande soldater. Gubben byggs som de andra i spelet och slås ihop till ett enda nät, så att en full bil inte kostar något
 const sitter=new Map();let sittM=null
 function sittande(n,kor,st){
  const id=n+(kor?'k':'')+(st?JSON.stringify(st):'');let g=sitter.get(id);if(g)return g;if(!globalThis.KVrider)return null
  const r=globalThis.KVrider(),p=[],q=[],c=[],nm=new T.Matrix3(),v=new T.Vector3();if(st)r.dress(st===1?undefined:st);else kla(r,n)
  r.g.parent?.remove(r.g);r.g.visible=true;r.g.position.set(0,0,0);r.g.rotation.set(0,PI,0)
  for(const [hip,knee,s] of r.legs){hip.rotation.set(-1.5,0,s*.06);knee.rotation.x=1.45}
  for(const w of r.arms){const [arm,s,b]=typeof w[1]==='number'?w:[w[0],w[2],w[1]];arm.rotation.set(kor?-.95:-.5,0,-s*(kor?.05:st?.3:.1));b.rotation.x=kor?-.5:-.9}
  r.head.rotation.y=kor||st?0:(n%3-1)*.35;r.g.updateMatrixWorld(true)
  const ta=(m,syns)=>{syns=syns&&m.visible;if(!syns)return;if(m.isMesh&&!m.material.map&&!Array.isArray(m.material)&&m.material.color){const f=m.geometry,a=f.attributes.position,b=f.attributes.normal,d=m.material.vertexColors&&f.attributes.color,k=m.material.color,ix=f.index;nm.getNormalMatrix(m.matrixWorld)
    for(let i=0,l=ix?ix.count:a.count;i<l;i++){const j=ix?ix.getX(i):i;v.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld);p.push(v.x,v.y-.79*r.g.scale.y,v.z);v.fromBufferAttribute(b,j).applyMatrix3(nm).normalize();q.push(v.x,v.y,v.z);c.push(k.r*(d?d.getX(j):1),k.g*(d?d.getY(j):1),k.b*(d?d.getZ(j):1))}}for(const b of m.children)ta(b,syns)}
  ta(r.g,true);g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeBoundingSphere()
  if(sitter.size>24){const k=[...sitter.keys()].find(k=>k.includes('['));if(k){sitter.get(k).dispose();sitter.delete(k)}}sitter.set(id,g);return g}
 function besattning(r,i,L,d){
  sittM??=new T.MeshLambertMaterial({vertexColors:true})
  PLATS[r.typ].forEach(([x,y,z,ry],n)=>{const f=L.fange&&L.p===n,vis=d<200&&(f||L.sits.has(n));let o=r.folk[n];if(!vis){if(o)o.visible=false;return}
   const e=L.fange,g=f?sittande(0,false,P.boj?.e===e?1:klader.get(e[0])||1):sittande(((i==='L'?4:i)*3+n*2)%6,!n);if(!g)return
   if(!o){o=r.folk[n]=new T.Mesh(g,sittM);o.position.set(x,y,z);o.rotation.y=ry;r.m.add(o)}o.geometry=g;o.visible=true})
  for(const n in r.dorr)r.dorr[n].rotation.y=r.dorr[n].userData.s*(L.d[n]||0)}
 function kla(r,n){
  r.dress(['#4c5a34','#3f5230','#17181a','#47512f','',n%3?'0.0':'1.1',['180.78.1.0.0','184.84.1.0.0','174.70.2.0.0'][n%3]]);r.g.userData.ingenSno=true
  const h=new T.Mesh(new T.SphereGeometry(.185,12,7,0,2*PI,0,PI*.56),new T.MeshLambertMaterial({color:0x3f4a2c}));h.position.set(0,.09,-.01);h.scale.set(1,1.02,1.14);r.head.add(h)
  const v=new T.Mesh(new T.BoxGeometry(.44,.42,.32),new T.MeshLambertMaterial({color:0x333c26}));v.position.set(0,1.2,0);r.g.add(v)}
 function soldat(id,scene){let r=folk.get(id);if(r)return r;if(!globalThis.KVrider||!globalThis.KVpose)return null
  r=globalThis.KVrider();kla(r,folk.size);scene.add(r.g);folk.set(id,r);return r}
 function stall(id,scene,x,z,y,a,v,dt){const r=soldat(id,scene);if(!r)return;r.anv=true;r.a??=a??0;if(a!=null)r.a+=atan2(sin(a-r.a),cos(a-r.a))*(1-Math.exp(-dt*10));r.f=(r.f||0)+v*dt*2.6;r.g.visible=true;KVpose(r,x,z,y,r.a,r.f,min(1,v/1.6),v>3?1:0,0);return r}
 function byggBommar(scene){
  const kub=new T.BoxGeometry(1,1,1),mm={};bommar=[]
  for(const q of SPARR)for(const [[x1,z1],[x2,z2]] of D.closures||[]){const a=atan2(z2-z1,x2-x1),l=hypot(x2-x1,z2-z1),n=Math.ceil(l/3),seg=l/n
   for(let i=0;i<n;i++){const x=x1+cos(a)*(i+.5)*seg,z=z1+sin(a)*(i+.5)*seg;if(!(abs(z-q.z)<2&&abs(x-q.x)<BIT))continue
    const g=new T.Group(),b=(f,y,w,h,d,c)=>{const o=new T.Mesh(kub,mm[c]??=new T.MeshLambertMaterial({color:c}));o.position.set(f,y,0);o.scale.set(w,h,d);o.castShadow=true;g.add(o)}
    for(let k=0;k<6;k++){const f=(k-2.5)*seg/6;b(f,1.02,seg/6+.005,.3,.07,k%2?0xffffff:0xd51f1a);b(f,.58,seg/6+.005,.22,.07,k%2?0xd51f1a:0xffffff)}
    for(const f of [.18-seg/2,seg/2-.18]){b(f,.62,.09,1.24,.09,0xeeeeee);b(f,.04,.18,.08,.9,0x2e3138);b(f,1.27,.17,.17,.17,0xffb21c)}
    if(i%2===0||n===1){b(0,1.75,.08,1.1,.08,0x9aa0a6);b(0,2.45,.78,.78,.05,0xd51f1a);b(0,2.45,.56,.56,.07,0xffffff)}
    g.rotation.y=-a;g.userData.ingenSno=true;scene.add(g);bommar.push({g,q,x,z,s:Math.sign(x-q.x)||1})}}}
 function rita(scene,HH,dt){   // HH(x,z,väg) = höjden på vägen
  const F=N.pa?fordon():[],t=nu()/1000;if(!bommar)byggBommar(scene)
  for(const r of rigg.values())r.anv=false;for(const r of folk.values())r.anv=false
  for(const b of F){if(abs(b.x-P.x)>520||abs(b.z-P.z)>520)continue
   let r=rigg.get(b.id);if(!r){r=bygga(b.typ,scene);r.styr=b.typ!=='slap';rigg.set(b.id,r)}r.anv=true;r.m.visible=!globalThis.KB?.gap(b.x,b.z)
   const c=cos(b.a),s=sin(b.a),h=(f,q)=>HH(b.x+c*f-s*q,b.z+s*f+c*q,b.road),k=b.typ==='slap'?[0,-12]:b.typ==='lastbil'?[2.3,-2]:[1.5,-1.5],y0=h(k[0],0),y1=h(k[1],0),l=k[0]-k[1]
   r.m.position.set(b.x,y0+(y1-y0)*k[0]/l+.03,b.z);r.m.rotation.set(atan2(y0-y1,l),-b.a-PI/2,atan2(h(0,.9)-h(0,-.9),1.8)*.8,'YXZ')
   const vr=r.fa==null?0:atan2(sin(b.a-r.fa),cos(b.a-r.fa));r.fa=b.a;r.st=(r.st||0)+(klamp(b.v>.5?-vr/max(.001,b.v*dt)*3.2:0,-.5,.5)-(r.st||0))*(1-Math.exp(-dt*6));hjulen(r,dt,b.v,r.st)
   if(PLATS[b.typ]){const e=b.res,i=e?e[4]:b.typ==='lastbil'?'L':b.i,k=e?e[2]:b.r.k,u=e?(e[0]+1700)/1000-k*VAR-forlust(k,(e[0]+1700)/1000):b.r.u;besattning(r,i,laget(i,u,k,b.typ,e),hypot(b.x-P.x,b.z-P.z))}   // Kevin 0.210
   if(r.bak){r.br=b.v<(r.fv??0)-.02||b.v<.3;r.fv=b.v;r.bak.material=r.br?mtr.t2:mtr.t}}
  if(mtr)mtr.a.color.setHex((t*1.6)%1<.5?0xffb545:0x6b3c0a)
  for(const [id,r] of rigg)if(!r.anv){scene.remove(r.m);r.h.dispose();rigg.delete(id)}
  // avspärrningarna och soldaterna
  for(const m of bommar){let u=0;for(const r of kor)u=max(u,oppen(m.q,r.u));const x=m.x+m.s*8*u,z=m.z+1.7*min(1,u*5),y=HH(x,z,-1)+.34*min(1,u*9)*min(1,(1-u)*9);m.g.position.set(x,y,z)}
  const kliv=(u,l,h)=>max(h[0]*(1-mjuk((u-l[0][0])/.5)),h[1]*mjuk((u-l.at(-1)[0]+.5)/.5))   // kliver ner från bilen och upp igen
  for(const r of kor){const ute=borta(r.k);vakt.forEach((s,i)=>{const l=s.l;if(r.u<l[0][0]||r.u>=l.at(-1)[0]||ute.has(s.fran[0]))return;const [x,z,a,v]=gang(l,r.u);if(hypot(x-P.x,z-P.z)>240)return;const q=SPARR[s.n],bar=!s.L&&(r.u>q.t[0]+6.4&&r.u<q.t[0]+10.7||r.u>q.t[1]+.7&&r.u<q.t[1]+5)
    const o=stall(r.k%2+'v'+i,scene,x,z,HH(x,z,-1)+kliv(r.u,l,s.h),bar?PI:a??PI,v,dt);if(o&&bar)for(const [arm,,e] of o.arms.map(w=>typeof w[1]==='number'?w:[w[0],w[2],w[1]])){arm.rotation.set(-1,0,0);e.rotation.set(-.5,0,0)}})}
  for(const e of H.values()){const u=t-e[0]/1000;if(u<0||!(e[3]===1?u<30:u<45))continue
   if(e[3]===1){if(u<GR.ut||u>=GR.in||hypot(e[5]-P.x,e[6]-P.z)>240)continue;const h=hojdIn(BIL[e[4]][0]);for(const i of [0,1]){const l=hamta(e,i),[x,z,a,v]=gang(l,u);stall(e[0]+'g'+i,scene,x,z,HH(x,z,B.vag(nara(B,x,z,0,B.len).s))+kliv(u,l,[h,h]),a??atan2(e[5]-x,e[6]-z),v,dt)}}
   else{const r=kor.find(r=>r.k===e[2]),st=stoppT(e);if(!r||!st||u<st[0]||u>=st[1])continue;const o=B.pose(r.S),L=laget(0,r.u,r.k,'jeep')
    for(const i of [-1,1]){if(L.sits.has(i>0?1:0)||i>0&&r.u>=vakt.find(v=>v.fran[0]===0&&v.fran[1]===1).l[0][0])continue
     const p=dorrVag('jeep',i<0?'fv':'fh',o),fr=punkt(o,2.7,i*1.8),b=min(st[1],1e6),l=[[st[0],...p[0]],[st[0]+.5,...p[1]],...takt([p[1],p[2],fr],st[0]+.5,st[0]+2).slice(1),...(b<1e6?[[max(st[0]+2.01,b-1.4),...fr],[b-.5,...p[1]],[b,...p[0]]]:[])],[x,z,a,v]=gang(l,u);if(hypot(x-P.x,z-P.z)>240)continue
     const q=stall(e[0]+'s'+i,scene,x,z,HH(x,z,o.road)+kliv(u,b<1e6?l:[...l,[1e9]],[.35,.35]),a??PI/2-o.a,v,dt);if(q&&v<.1){const a=q.arms.find(w=>(typeof w[1]==='number'?w[1]:w[2])<0);a[0].rotation.set(-1.5,0,0);(typeof a[1]==='number'?a[2]:a[1]).rotation.set(-.1,0,0)}}}}
  for(const [id,r] of folk)if(!r.anv){r.g.visible=false;if(folk.size>14){scene.remove(r.g);folk.delete(id)}}
  motor(F)
 }
 // sitter man i militärbilen ser man den utifrån
 let vink=null
 function kamera(cam){if(!P.boj?.inne){vink=null;return}vink=vink==null?P.a:vink+atan2(sin(P.a-vink),cos(P.a-vink))*.06
  const a=vink+(P.camA||0),y=roadHeight(D,P.roadId??-1,P.x,P.z),h=4+(P.look||0)*6;cam.position.set(P.x-cos(a)*11,y+max(1.2,h),P.z-sin(a)*11);cam.lookAt(P.x,y+1.7,P.z)}

 // ------------------------------------------------------------------ ljudet: dieselmotorerna och tutan
 let M=null
 function motor(F){
  const S=ljud(),ac=S?.ac;if(!ac||!S.out)return;let d=1e9,v=0,tung=1;for(const b of F){const q=hypot(b.x-P.x,b.z-P.z);if(q<d){d=q;v=b.v;tung=b.typ==='lastbil'||b.typ==='slap'?0:b.typ==='jeep'?1:.5}}
  if(!M){if(d>120)return;const n=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),q=n.getChannelData(0);let w=0;for(let i=0;i<q.length;i++){w=(w+.03*(Math.random()*2-1))/1.03;q[i]=w*4}
   const br=ac.createBufferSource(),o=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),gb=ac.createGain(),go=ac.createGain();br.buffer=n;br.loop=true;o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=260;gb.gain.value=1.1;go.gain.value=.3;g.gain.value=0
   br.connect(gb).connect(f);o.connect(go);o2.connect(go);go.connect(f);f.connect(g).connect(S.out);br.start();o.start();o2.start();M={o,o2,f,g}}
  const t=ac.currentTime,vol=tyst()||d>160?0:.34/(1+(d/13)**2),r=34+tung*16+(v*4.2)%26+min(1,v/3)*10;M.g.gain.setTargetAtTime(vol,t,.12);M.o.frequency.setTargetAtTime(r,t,.15);M.o2.frequency.setTargetAtTime(r*.503,t,.15);M.f.frequency.setTargetAtTime((P.park?300:210)+v*9,t,.2)}
 function signal(n){const S=ljud(),ac=S?.ac;if(!ac||!S.out||tyst())return;for(let i=0;i<n;i++)for(const f of [185,233]){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.55;o.type='sawtooth';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09,t+.03);g.gain.setValueAtTime(.09,t+.36);g.gain.linearRampToValueAtTime(.0001,t+.44);o.connect(g).connect(S.out);o.start(t);o.stop(t+.46)}}

 return Object.assign(N,{tick,label,use,LABEL,lador,fordon,lista,fangTick,rita,kamera,net,tvatta,annan,bro,egenBit,VAR,get B(){if(!B)bygg();return B},H,grip})
}
