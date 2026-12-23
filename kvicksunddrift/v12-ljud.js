// Tjuren V12:s motorljud (Filip 1.42). Räknas fram direkt i webbläsaren, ingen inspelning: varje tändning, avgasernas brus,
// ekot från marken och väggarna, växlingarna och smällarna. Översatt från Filips eget Unreal-spel. Styrs av v12.js.
// Körs i en egen ljudtråd (AudioWorklet), så att det inte hackar när spelet ritar.
const PULL=[-17.3,-21.2,-18,-28.9,-25.1,-16.3,-22.4,-21.5,-20.7,-19.6,-15.9,3.6,-18.6,-19.3,-16.4,-25,-25.6,-18.9,-24.4,-26.4,-23.2,-24.8,-20.4,-7,-25.4,-25.8,-20.1,-29,-28.1,-25.3,-28.6,-30,-27.1,-27.6,-26.2,-16.3,-29.5,-29.9,-24.9,-31.7,-31,-27.9,-32,-32.2,-30.1,-30.2,-28.6,-21.4,-32.7,-32.4,-27.4,-33.4,-33.8,-30.2,-34.3,-33.1,-31.8,-31.7,-31,-25.8,-33,-33.1,-29.4,-32.7,-33.1,-31.7,-34,-33.7,-33.1,-33.5,-32.6,-28.5],LIFT=[-20,-18,-14.4,-30.4,-28.3,-18,-26.1,-16.7,-17.6,-18.4,-16.6,-3,-19.5,-16.3,-12.5,-15,-18.6,-7.1,-18.4,-20.4,-16.7,-19.1,-22.2,-9.5,-22.1,-25.7,-23.3,-22.7,-25.5,-22.4,-25.6,-26.8,-23.6,-26.1,-27,-17,-25.6,-29.1,-24.6,-29.2,-30.2,-25.2,-31.4,-32.4,-34.5,-34,-34.5,-29.5,-36.2,-34.6,-30.8,-34.3,-37.7,-31,-36.1,-36,-38,-36.6,-37.6,-31.2,-39.4,-40.8,-36.9,-41.3,-42.8,-37,-41.9,-41.9,-40.3,-39.8,-41,-38],PIPE=[-6,-6,-6,-6,-6,-6,-6,-5.2,-4.4,-3.9,-3.1,-2.1,-1.7,-2.4,-3.8,-5.3,-6.3,-6.7,-6.4,-5.5,-4.8,-4.2,-3.6,-3.1,-2.9,-2.7,-2.5,-2.4,-2.3,-1.9,-1.2,-0.5,-0.1,0.3,0.5,-0.2,-2.3,-5.9,-10,-13.5,-15.7,-16.7,-17,-16.7,-16.2,-15.8],ORD_IDLE=[-26.9,-23.7,-21,-17.3,-17.5,-14.1,-16.9,-17.8,-18.8,-18.7,-17.9,-5.4,-19,-21.1,-19.4,-19.5,-19.3,-15.3,-20.6,-22.2,-23.3,-22.1,-17.9,-7.3,-19.1,-21.2,-29.4,-31.3,-31.1,-27.4,-30.2,-27.4,-29.8,-35.8,-36,-29.7,-37,-38.6,-39,-37.4,-39.3,-37.2,-40.5,-42.8,-43.9,-44.9,-43.4,-38.3,-43.8,-44.6,-44.3,-45.6,-43.7,-31.6,-33.6,-34.9,-34.6,-34.8,-35.5,-33.5,-35.8,-36.9,-36.9,-35.9,-36.8,-35.9,-37.2,-35.1,-34.2,-34.1,-32.2,-27.6],NOI_IDLE=[-18.9,-18.9,-18.9,-18.9,-18.9,-18.9,-10.9,-21.7,-25.5,-30.5,-21.8,-22.4,-17,-14.4,-19.1,-17.9,-15.4,-26.9,-19.5,-16.9,-35.5,-44.1,-58.7,-60],BAND=[50,62,79,99,125,157,198,250,315,397,500,630,794,1000,1260,1587,2000,2520,3175,4000,5040,6350,8000,10079]   // nivåer i dB: gas, gassläpp, avgasrör, tomgång, brusband (Hz)
const PI2=Math.PI*2,SR=sampleRate,exp=Math.exp,sin=Math.sin,min=Math.min,max=Math.max,c01=x=>x<0?0:x>1?1:x
class Biquad{
 constructor(){this.b0=1;this.b1=this.b2=this.a1=this.a2=this.x1=this.x2=this.y1=this.y2=0}
 band(f,q){const w=PI2*f/SR,a=sin(w)/(2*q),n=1+a;this.b0=a/n;this.b1=0;this.b2=-a/n;this.a1=-2*Math.cos(w)/n;this.a2=(1-a)/n;return this}
 low(f,q){const w=PI2*f/SR,c=Math.cos(w),a=sin(w)/(2*q),n=1+a;this.b0=(1-c)/2/n;this.b1=(1-c)/n;this.b2=this.b0;this.a1=-2*c/n;this.a2=(1-a)/n;return this}
 high(f,q){const w=PI2*f/SR,c=Math.cos(w),a=sin(w)/(2*q),n=1+a;this.b0=(1+c)/2/n;this.b1=-(1+c)/n;this.b2=this.b0;this.a1=-2*c/n;this.a2=(1-a)/n;return this}
 go(x){const y=this.b0*x+this.b1*this.x1+this.b2*this.x2-this.a1*this.y1-this.a2*this.y2;this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y;return y}
}
const TAIL=[1423,1867,2269,2741]
// Varvstoppet (Filip 0.190): tändningen bryts i 75 ms, varvet faller, tar fart igen och slår i på nytt, ungefär sju gånger i sekunden.
// Samma studs som i Filips Unreal-spel. läge 1 = sladd (smäller de flesta gångerna), 2 = W + S (smäller hårdare, varje gång). Räknas här så att det går jämnt även om spelet hackar.
class Varvstopp{
 constructor(){this.red=this.lage=this.rpm=this.t=this.hoppat=0;this.pa=false}
 varv(m,rpm,load,n){
  if(!this.lage||load<.5||rpm<this.red*.88&&!this.pa){this.pa=false;this.t=0;this.rpm=rpm;return rpm}
  const dt=n/sampleRate;this.pa=true
  if(this.t>0){this.t-=dt;this.rpm-=7600*dt}
  else{this.rpm+=9000*dt;if(this.rpm>this.red-40){this.t=.075;const r=Math.random();if(this.lage>1||++this.hoppat>=2||r>.55){this.hoppat=0;m.stopp(this.lage>1?1.15+.6*r:.75+.6*r);if(this.lage>1&&r>.35)m.eftersmall(.5+.5*r)}else m.stopp(0)}}
  return this.rpm=Math.min(this.red,Math.max(this.red-700,this.rpm))}
}
class V12 extends AudioWorkletProcessor{
 static get parameterDescriptors(){return [{name:'rpm',defaultValue:1000,minValue:0,maxValue:12000,automationRate:'k-rate'},{name:'load',defaultValue:0,minValue:0,maxValue:1,automationRate:'k-rate'},{name:'on',defaultValue:0,minValue:0,maxValue:1,automationRate:'k-rate'}]}
 constructor(){
  super()
  this.seed=4711;this.rev=0;this.rpm=1000;this.load=0;this.now=0;this.fz=0;this.fireT=this.fire=1;this.gas=this.gasS=0;this.gasT=1.7;this.hot=this.hunt=0
  this.blipT=9;this.blipA=0;this.cutT=9;this.cutLen=.085;this.barkT=9;this.barkA=this.bark1=this.bark2=0;this.flat=.3;this.rough=.1;this.spit=.5;this.idleMix=1;this.lfo=0
  this.l=[0,0,0,0];this.ctl=0;this.gear=1;this.lastFire=-1;this.lc=0;this.bi=0;this.ti=[0,0,0,0];this.tl=[0,0,0,0];this.dl=new Float64Array(6);this.e=new Float64Array(6);this.o=[0,0,0,0]
  this.A=new Float64Array(72);this.dA=new Float64Array(72);this.At=new Float64Array(72);this.G=new Float64Array(24);this.dG=new Float64Array(24);this.g=new Float64Array(24)
  this.pc=new Float64Array(72);this.ps=new Float64Array(72)
  for(let k=0;k<72;k++){const o=(k+1)*.5,ph=o%6===0?-.35*o/6:PI2*(this.rnd()*.5+.5);this.pc[k]=Math.cos(ph);this.ps[k]=sin(ph)}   // tändtonen och dess övertoner ligger i fas
  this.nb=BAND.map(f=>new Biquad().band(f,4.32));this.nrm=BAND.map(f=>1/Math.sqrt(1/3*1.5707963*f/4.32/(SR*.5)))
  const two=f=>[f(0),f(1)];this.hp=two(()=>new Biquad().high(42,.7));this.lo=two(()=>new Biquad().low(9500,.65));this.nl=two(c=>new Biquad().low(4300,c?1.1:.55));this.pl=new Biquad().low(5200,.7)
  this.buf=new Float32Array(4096);this.tail=TAIL.map(n=>new Float32Array(n));this.q=Array.from({length:16},()=>({at:-1}));this.S=SR/1000
  this.v=new Varvstopp();this.dyk=1
  this.port.onmessage=e=>{if(e.data.gear)this.shift(e.data.gear,e.data.force??1);if(e.data.lage!=null){this.v.lage=e.data.lage;this.v.red=e.data.red}}
 }
 rnd(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/2147483648-1}
 stopp(a){this.cutT=0;this.cutLen=.055;if(a>0)this.pop(.012,a*.8,(this.sm=!this.sm)?0:1)}   // Filip 0.190: varannan smäll är vass, varannan dov
 eftersmall(a){this.pop(.052,a*.8,2)}
 shift(g,force){
  if(g===this.gear)return
  const down=g<this.gear,s=c01((this.rpm-2200)/3800);this.gear=g
  if(down&&this.rpm>2300){   // nedväxling: smäll, varvet hoppar upp, vrål och några knaster
   this.blipT=0;this.blipA=(.5+.5*force)*(.55+.45*s);this.pop(.004,.6*this.blipA,0)
   let t=.44;for(let i=0,n=1+Math.floor((this.rnd()*.5+.5)*2.99*s);i<n;i++){t+=.05+.1*(this.rnd()*.5+.5);this.pop(t,(.22+.26*(this.rnd()*.5+.5))*this.blipA,2)}}
  if(!down&&this.rpm>3800&&this.load>.4){this.cutT=0;this.cutLen=.085;this.barkT=0;this.barkA=(.45+.55*this.load)*(.4+.6*s);this.pop(.022,.42*this.barkA,1);this.pop(.075+.03*this.rnd(),.3*this.barkA,1)}
 }
 // sort 0: nedväxlingens smäll, 1: dov duns (uppväxling), 2: litet torrt knaster
 pop(delay,a,kind){
  if(a<.02)return
  const b=this.q.find(b=>b.at<0);if(!b)return
  const r=this.rnd()*.5+.5,r2=this.rnd()*.5+.5,F=(f,q)=>new Biquad().band(f,q)
  b.at=this.now+delay;b.a=a;b.kind=kind;b.ph=0
  b.f0=F(kind===1?150+90*r:kind===0?190+110*r:165+120*r,1.1);b.f1=F(kind===1?340+150*r2:kind===0?430+230*r2:390+260*r2,1);b.f2=F(kind===2?950+500*r:1150+600*r,.8);b.lp=new Biquad().low(kind===0?2600:1900,.6)
  b.g0=kind===2?3.6:4;b.g1=kind===1?1.5:2.5;b.g2=kind===1?.2:kind===0?.55:.45
  b.t1=kind===2?.015+.01*r:kind===0?.024+.01*r:.026;b.t2=kind===2?.06:.075;b.t3=.016+.024*r2;b.a3=kind===1?0:.35+.35*(this.rnd()*.5+.5)
 }
 pops(dt){
  let s=0
  for(const b of this.q){if(b.at<0||this.now<b.at)continue
   const t=this.now-b.at;if(t>.36){b.at=-1;continue}
   const rise=min(1,t/.0016),u=t-b.t3;let e=rise*(exp(-t/b.t1)+.24*exp(-t/b.t2));if(u>0)e+=b.a3*min(1,u/.003)*exp(-u/b.t1)
   const x=e*this.rnd();b.ph+=PI2*(62+75*exp(-t/.03))*dt
   s+=b.a*(b.kind===2?1.8:b.kind===0?1.35:1.25)*b.lp.go(b.f0.go(x)*b.g0+b.f1.go(x)*b.g1+b.f2.go(x)*b.g2+sin(b.ph)*rise*exp(-t/.045)*(b.kind===2?.27:.34))}
  return this.pl.go(s)
 }
 control(roar){   // 750 gånger i sekunden: hur starka tonerna och bruset ska vara just nu
  const rpm=this.rpm,idle=c01((1500-rpm)/450),l=c01(this.load),hi=c01((rpm-2500)/6000),At=this.At,g=this.g;this.idleMix=idle
  const on=.058+.235*(.5+.5*hi)*(.6+.4*l),off=.036+.05*hi,lvl=(1-idle)*(off+(on-off)*l**.8)*(1+.32*roar)+idle*(.055+.03*l),hz=rpm/60
  let p=0
  for(let k=0;k<72;k++){const f=hz*(k+1)*.5;if(f>14000){At[k]=0;continue}
   const pp=min(44.999,max(0,(Math.log2(f)-5.906891)/.167074)),i=pp|0
   let d=LIFT[k]+(PULL[k]-LIFT[k])*l+PIPE[i]+(PIPE[i+1]-PIPE[i])*(pp-i);if(k%12!==11)d+=2.5*roar;const a=10**(d/20);p+=a*a;At[k]=a}
  p=1/Math.sqrt(p+1e-9)
  const c0=c01((rpm-3400)/3300),clean=c0*c0*(3-2*c0),nn=10**(((-19.5+5.5*l*l-8.5*(1-clean)*l*(1-.6*roar))+7*roar*(1-.5*l)+2*c01((rpm-6500)/2000)*l)/20)*.72
  let gs=0
  for(let b=0;b<24;b++){const f=BAND[b],fc=l*1500+(1-l)*900;let d=f<160?-14:f<450?-7:f<4200?0:-14.4*Math.log2(f/4200);if(f>fc)d-=8*Math.log2(f/fc);d-=3.5*roar*max(0,Math.log2(f/900));g[b]=10**(d/20);gs+=g[b]*g[b]}
  gs=1/Math.sqrt(gs)
  for(let k=0;k<72;k++){const run=1.4142136*lvl*At[k]*p,id=1.4142136*lvl*10**(ORD_IDLE[k]/20);this.dA[k]=(run*(1-idle)+id*idle-this.A[k])/64}
  for(let b=0;b<24;b++){const run=lvl*nn*g[b]*gs*this.nrm[b]*1.9,id=lvl*10**((NOI_IDLE[b]-10)/20)*this.nrm[b]*(BAND[b]>2500?.75:1)/.95;this.dG[b]=(run*(1-idle)+id*idle-this.G[b])/64}
  this.rough=(.36*(.12+.88*clean)*(.55+.45*l)+.08*roar)*(1-idle)+.02*idle;this.flat=.25+.35*(1-clean);this.flat+=(1-this.flat)*idle;this.spit=.3+.5*clean
 }
 process(_,[out],P){
  if(P.on[0]<.5)return true   // ingen Tjuren igång: kostar ingenting
  const L=out[0],R=out[1]||L,dt=1/SR,wantLoad=P.load[0],wantRpm=this.v.varv(this,P.rpm[0],wantLoad,L.length),{A,dA,G,dG,nb,pc,ps,buf,tail,ti,tl,dl,e,o,l,S}=this
  for(let n0=0;n0<L.length;n0++){
   this.now+=dt;this.blipT+=dt;this.cutT+=dt;this.barkT+=dt
   let tRpm=wantRpm,tLoad=wantLoad,bl=0,roar=0,over=0
   if(this.blipT<1.1){const t=this.blipT,a=this.blipA
    bl=(t<.05?0:t<.1?(t-.05)/.05:t<.34?1:max(0,1-(t-.34)/.14))*a
    over=(t<.05?-.02*t/.05:t<.19?-.02+.19*(t-.05)/.14:.17*exp(-(t-.19)/.13))*a
    roar=(t<.06?0:t<.12?(t-.06)/.06:t<.36?1:exp(-(t-.36)/.19))*a}
   tLoad=max(tLoad,.85*bl);if(this.cutT<this.cutLen)tLoad=0
   if(tLoad>.5&&this.rpm>4500){if(this.hot<1)this.hot+=dt*1.5}   // gassläpp på högt varv: några spridda knaster
   else if(tLoad<.12&&this.hot>0){
    if(this.hot>.35&&this.blipT>.9&&this.cutT>.25){const s=min(1,(this.rpm-3000)/4000);if(s>0){let t=.1;for(let i=0,n=1+Math.floor((this.rnd()*.5+.5)*2.5);i<n;i++){t+=.1+.22*(this.rnd()*.5+.5);this.pop(t,(.2+.25*(this.rnd()*.5+.5))*s,2)}}}
    if(this.cutT>.25)this.hot=0}
   this.hunt+=(this.rnd()*1200-this.hunt)*.0001;tRpm=(tRpm+this.hunt*c01((1400-tRpm)/400))*(1+over)
   this.rpm+=(tRpm-this.rpm)*(this.blipT<.5?.0022:.001);this.load+=(tLoad-this.load)*(tLoad<this.load?.006:.004)
   if(--this.ctl<=0){this.ctl=64;this.control(roar)}
   const hz=this.rpm/60;this.rev+=hz*dt;if(this.rev>=2)this.rev-=2
   const fi=(this.rev*6)|0   // sex tändningar per varv, var och en lite olika stark
   if(fi!==this.lastFire){this.lastFire=fi;const rn=this.rnd();this.fireT=1+this.rough*(rn-.55*this.fz);this.fz=rn;this.gas=this.gasT*(1+this.spit*this.rnd())}
   const fr=min(.5,hz*6*dt);this.fire+=(this.fireT-this.fire)*min(1,fr*2.5);this.gas-=this.gas*min(1,fr*1.7);this.gasS+=(this.gas-this.gasS)*min(1,fr*9)
   // 72 toner: vinkeln vrids stegvis i stället för 72 anrop till sin
   const w=PI2*this.rev*.5,c1=Math.cos(w),s1=sin(w);let c=c1,s=s1,h=0
   for(let k=0;k<72;k++){A[k]+=dA[k];h+=A[k]*(s*pc[k]+c*ps[k]);const t=c*c1-s*s1;s=s*c1+c*s1;c=t}
   const ex=this.rnd()*(this.flat+(1-this.flat)*this.gasS);let n=0
   for(let b=0;b<24;b++){G[b]+=dG[b];n+=nb[b].go(ex)*G[b]}
   n=this.nl[1].go(this.nl[0].go(n))
   let v=h*this.fire+n
   if(this.barkT<.3){const q=min(1,this.barkT/.012)*exp(-this.barkT/.075);this.bark1+=(this.rnd()*(.35+this.gasS)-this.bark1)*.075;this.bark2+=(this.bark1-this.bark2)*.075;v+=(this.bark1-this.bark2*.55)*q*this.barkA*1.05}
   // Filip 0.191: i varvstoppet dyker motorn medan tändningen är bruten, så att smällen hörs ensam
   const mal=this.v.pa?this.cutT<.075?.10:this.v.lage>1?.62:.8:1;this.dyk+=(mal-this.dyk)*(mal<this.dyk?.012:.006);v*=this.dyk
   v+=this.pops(dt)*(this.v.pa?1.7:1);v=Math.tanh(v*1.25)/1.25
   // ljudets vägar till örat: rakt, via marken, två väggar och en kort efterklang
   const bi=this.bi;buf[bi]=v;this.lfo+=dt
   if(--this.lc<=0){this.lc=32;const f=this.lfo,t0=[1.15+.4*sin(f*1.3)+.2*sin(f*3.1),1.45+.45*sin(f*1.1+1)+.2*sin(f*2.7+2),5.3+1.1*sin(f*.43+2),7.1+1.3*sin(f*.37+.5),17+1.5*sin(f*.29),22+1.8*sin(f*.23+3)];for(let i=0;i<6;i++)dl[i]+=(t0[i]*S-dl[i])*(dl[i]===0?1:.05)}
   for(let i=0;i<6;i++){const p=dl[i],a=p|0,u=p-a;e[i]=buf[(bi-a)&4095]*(1-u)+buf[(bi-a-1)&4095]*u}
   this.bi=(bi+1)&4095
   const rm=1-.6*this.idleMix;l[0]+=(e[2]-l[0])*.35;l[1]+=(e[3]-l[1])*.35;l[2]+=(e[4]-l[2])*.25;l[3]+=(e[5]-l[3])*.25
   let a=v+rm*(.5*e[0]+.26*l[0]+.16*l[3]),b=v+rm*(.5*e[1]+.26*l[1]+.16*l[2])
   for(let i=0;i<4;i++)o[i]=tail[i][ti[i]];const sum=.5*(o[0]+o[1]+o[2]+o[3])
   for(let i=0;i<4;i++){tl[i]+=((o[i]-sum)*.7-tl[i])*.32;tail[i][ti[i]]=tl[i]+v*.5;if(++ti[i]>=TAIL[i])ti[i]=0}
   a+=rm*.2*(o[0]-o[2]);b+=rm*.2*(o[1]-o[3])
   L[n0]=Math.tanh(this.lo[0].go(this.hp[0].go(a*.86))*.95)/.95;R[n0]=Math.tanh(this.lo[1].go(this.hp[1].go(b*.86))*.95)/.95
  }
  return true
 }
}
registerProcessor('tjuren-v12',V12)
