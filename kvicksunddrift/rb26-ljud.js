// Horisont GT:s motorljud (Filip 0.189): en rak sexa på 2,6 liter med två turbo, som RB26 i en Skyline. Räknas fram direkt
// i webbläsaren, ingen inspelning: varje tändning, turbinernas vissling, luften som blåses ut när man släpper gasen och
// smällarna. Översatt rad för rad från Filips eget Unreal-spel (VDEngineSoundRB26.h). Körs i en egen ljudtråd och styrs av v12.js.
const PI2=6.2831853,SR=sampleRate,{exp,sin,cos,min,max,abs,floor,sqrt,tanh,log2}=Math,c01=x=>x<0?0:x>1?1:x
class Biquad{
 constructor(){this.b0=1;this.b1=this.b2=this.a1=this.a2=this.x1=this.x2=this.y1=this.y2=0}
 band(f,q){const w=6.283185307*f/SR,a=sin(w)/(2*q),n=1+a;this.b0=a/n;this.b1=0;this.b2=-a/n;this.a1=-2*cos(w)/n;this.a2=(1-a)/n;return this}
 low(f,q){const w=6.283185307*f/SR,c=cos(w),a=sin(w)/(2*q),n=1+a;this.b0=(1-c)/2/n;this.b1=(1-c)/n;this.b2=this.b0;this.a1=-2*c/n;this.a2=(1-a)/n;return this}
 high(f,q){const w=6.283185307*f/SR,c=cos(w),a=sin(w)/(2*q),n=1+a;this.b0=(1+c)/2/n;this.b1=-(1+c)/n;this.b2=this.b0;this.a1=-2*c/n;this.a2=(1-a)/n;return this}
 go(x){const y=this.b0*x+this.b1*this.x1+this.b2*this.x2-this.a1*this.y1-this.a2*this.y2;this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y;return y}
}
class Ror{   // ett öppet avgasrör: ett fördröjt, dämpat och omvänt eko
 constructor(ms,g,k){this.d=new Float64Array(512);this.i=0;this.lp=0;this.n=min(512,floor(ms*.001*SR)+1);this.g=g;this.k=k}
 go(x){const e=this.d[this.i];this.lp+=(e-this.lp)*this.k;const y=x-this.lp*this.g;this.d[this.i]=y;this.i=(this.i+1)%this.n;return y}
}
const two=f=>[f(0),f(1)],BAND=[50,62,79,99,125,157,198,250,315,397,500,630,794,1000,1260,1587,2000,2520,3175,4000,5040,6350,8000,10079]
// ---------- tomgången (samma som i Unreal-spelet): uppmätta tonstyrkor och brus, i tiondels dB, per 500 varv från 1000
const TON=[[-226,-168,-182,-235,-179,-160,-143,-163,-96,-61,-140,106,-145,-128,-155,-135,-199,-179,-236,-211,-210,-79,-92,34,-88,-89,-166,-167,-189,-169,-202,-191,-202,-157,-154,-117,-178,-183,-179,-194,-187,-164,-199,-197,-165,-164,-172,-149,-186,-185,-197,-194,-200,-285,-292,-293,-353,-346,-341,-332,-340,-338,-348,-361,-361,-357,-367,-299,-297,-301,-301,-243],[-323,-265,-279,-332,-276,-257,-240,-260,-193,-158,-237,9,-242,-225,-252,-232,-296,-276,-333,-308,-307,-176,-189,-63,-185,-186,-263,-264,-286,-266,-299,-288,-299,-254,-251,-214,-275,-280,-276,-291,-284,-261,-296,-294,-262,-261,-269,-246,-283,-282,-294,-291,-297,-382,-389,-390,-450,-443,-438,-429,-437,-435,-445,-458,-458,-454,-464,-396,-394,-398,-398,-340],[-343,-285,-299,-352,-296,-277,-260,-280,-213,-178,-257,-11,-262,-245,-272,-252,-316,-296,-353,-328,-327,-196,-209,-83,-205,-206,-283,-284,-306,-286,-319,-308,-319,-274,-271,-234,-295,-300,-296,-311,-304,-281,-316,-314,-282,-281,-289,-266,-303,-302,-314,-311,-317,-402,-409,-410,-470,-463,-458,-449,-457,-455,-465,-478,-478,-474,-484,-416,-414,-418,-418,-360],[-323,-265,-279,-332,-276,-257,-240,-260,-193,-158,-237,9,-242,-225,-252,-232,-296,-276,-333,-308,-307,-176,-189,-63,-185,-186,-263,-264,-286,-266,-299,-288,-299,-254,-251,-214,-275,-280,-276,-291,-284,-261,-296,-294,-262,-261,-269,-246,-283,-282,-294,-291,-297,-382,-389,-390,-450,-443,-438,-429,-437,-435,-445,-458,-458,-454,-464,-396,-394,-398,-398,-340],[-249,-227,-263,-220,-222,-180,-198,-188,-142,-142,-163,-22,-182,-173,-186,-199,-221,-170,-225,-226,-221,-174,-168,-8,-167,-171,-219,-222,-273,-253,-313,-313,-328,-305,-314,-288,-332,-329,-316,-319,-332,-327,-336,-322,-225,-208,-214,-167,-229,-237,-246,-234,-253,-277,-285,-287,-423,-411,-427,-410,-427,-428,-424,-424,-419,-405,-419,-393,-414,-406,-412,-291],[-266,-210,-233,-214,-201,-166,-250,-215,-211,-207,-190,-34,-139,-142,-144,-209,-192,-127,-209,-227,-260,-206,-224,-43,-165,-174,-261,-227,-282,-261,-386,-404,-407,-361,-375,-303,-382,-378,-329,-338,-334,-305,-294,-281,-262,-236,-242,-168,-267,-281,-294,-285,-309,-321,-354,-342,-403,-390,-388,-364,-394,-359,-373,-371,-370,-338,-375,-343,-348,-351,-340,-260],[-220,-239,-180,-218,-159,-206,-265,-231,-287,-190,-198,-33,-208,-235,-234,-259,-276,-236,-244,-223,-251,-163,-155,-75,-195,-229,-442,-409,-452,-418,-485,-453,-471,-355,-341,-272,-339,-337,-346,-334,-360,-333,-219,-214,-227,-215,-223,-108,-204,-226,-236,-233,-270,-349,-357,-333,-353,-349,-341,-267,-331,-315,-339,-334,-350,-323,-335,-238,-274,-280,-280,-220],[-219,-262,-210,-217,-181,-284,-313,-297,-290,-139,-103,-36,-269,-276,-245,-334,-325,-346,-213,-208,-152,-105,-70,-94,-314,-345,-456,-478,-474,-376,-424,-408,-353,-304,-302,-182,-310,-366,-360,-369,-379,-333,-335,-327,-278,-334,-338,-250,-310,-337,-321,-345,-331,-344,-375,-354,-338,-376,-376,-267,-334,-328,-309,-360,-353,-353,-357,-318,-282,-347,-331,-298],[-431,-349,-260,-306,-252,-228,-286,-280,-251,-200,-182,-2,-166,-191,-171,-368,-413,-383,-381,-313,-262,-152,-150,-113,-208,-195,-272,-287,-289,-253,-284,-287,-262,-244,-231,-122,-248,-278,-231,-262,-277,-254,-325,-317,-312,-313,-291,-212,-295,-310,-283,-305,-310,-300,-312,-347,-310,-335,-314,-263,-307,-300,-292,-323,-309,-297,-317,-302,-292,-270,-277,-275]],TOFF=[[-431,-313,-310,-336,-332,-201,-282,-261,-251,-280,-234,4,-176,-208,-229,-252,-276,-263,-288,-286,-272,-410,-397,-342,-420,-420,-225,-225,-197,-167,-209,-178,-150,-45,-33,-49,-115,-117,-103,-131,-129,-104,-59,-54,-79,-66,-63,-60,-65,-98,-118,-100,-101,-242,-263,-259,-275,-274,-274,-266,-268,-270,-286,-279,-279,-267,-273,-329,-325,-336,-315,-343],[-431,-313,-310,-336,-332,-201,-282,-261,-251,-280,-244,-6,-186,-178,-180,-203,-267,-270,-294,-293,-278,-333,-325,-270,-347,-347,-267,-267,-197,-166,-208,-177,-149,-107,-95,-177,-243,-245,-231,-259,-257,-233,-263,-258,-324,-311,-309,-306,-311,-344,-364,-345,-346,-374,-395,-392,-401,-400,-401,-393,-394,-396,-413,-406,-406,-394,-400,-414,-409,-420,-399,-439],[-431,-313,-310,-336,-332,-201,-282,-261,-242,-270,-262,-24,-204,-160,-181,-205,-337,-324,-349,-347,-333,-276,-263,-207,-285,-285,-279,-280,-252,-221,-263,-232,-204,-180,-168,-184,-250,-252,-238,-266,-264,-239,-310,-305,-329,-316,-314,-310,-316,-349,-369,-350,-351,-362,-382,-379,-395,-394,-394,-386,-388,-390,-406,-399,-399,-387,-393,-375,-370,-381,-360,-388],[-401,-222,-285,-302,-235,-213,-223,-276,-216,-158,-188,11,-234,-297,-324,-349,-374,-367,-398,-407,-381,-230,-210,-129,-206,-219,-269,-280,-298,-294,-303,-292,-316,-279,-277,-260,-289,-289,-297,-293,-291,-297,-207,-223,-207,-191,-209,-208,-223,-254,-247,-250,-230,-403,-416,-404,-443,-443,-422,-444,-430,-454,-451,-463,-445,-465,-448,-468,-450,-463,-463,-435],[-287,-224,-325,-257,-207,-182,-190,-272,-174,-142,-174,-113,-199,-225,-250,-290,-308,-233,-267,-321,-293,-220,-237,-45,-190,-170,-192,-223,-265,-235,-405,-393,-395,-386,-370,-352,-415,-393,-328,-310,-343,-342,-327,-301,-262,-266,-261,-206,-249,-285,-277,-293,-296,-347,-346,-355,-406,-415,-422,-409,-437,-409,-400,-408,-395,-403,-402,-434,-418,-432,-414,-335],[-460,-391,-381,-346,-325,-272,-233,-277,-228,-282,-248,-77,-212,-169,-150,-232,-280,-215,-255,-362,-321,-323,-352,-87,-97,-55,-204,-158,-222,-168,-614,-616,-653,-600,-599,-530,-607,-602,-391,-379,-376,-301,-361,-333,-334,-320,-313,-186,-306,-308,-351,-321,-332,-375,-399,-417,-464,-446,-438,-371,-407,-339,-327,-335,-329,-335,-326,-280,-264,-256,-259,-206],[-390,-401,-322,-300,-254,-240,-255,-309,-305,-290,-248,-103,-294,-305,-258,-274,-301,-218,-270,-301,-314,-211,-174,-55,-146,-127,-365,-314,-397,-343,-529,-523,-538,-403,-410,-350,-389,-394,-324,-331,-379,-305,-297,-248,-249,-313,-289,-162,-243,-314,-251,-275,-295,-354,-431,-440,-399,-430,-412,-313,-347,-379,-368,-363,-385,-329,-381,-257,-229,-269,-265,-188],[-432,-417,-366,-459,-261,-199,-273,-285,-366,-221,-124,-101,-373,-329,-90,-189,-183,-176,-195,-191,-143,-86,-110,-197,-253,-203,-303,-337,-336,-302,-317,-349,-349,-256,-282,-236,-286,-268,-294,-276,-330,-329,-311,-293,-349,-343,-367,-297,-314,-326,-328,-352,-344,-357,-360,-341,-360,-363,-361,-297,-290,-329,-341,-344,-350,-342,-346,-311,-307,-303,-337,-358],[-425,-400,-373,-426,-278,-197,-296,-264,-252,-259,-180,-8,-192,-227,-141,-235,-224,-211,-251,-214,-199,-190,-199,-132,-195,-222,-279,-302,-300,-295,-336,-336,-334,-259,-278,-207,-271,-280,-279,-268,-302,-305,-367,-356,-370,-375,-381,-333,-333,-337,-342,-349,-356,-331,-347,-330,-329,-343,-371,-316,-349,-338,-352,-359,-375,-352,-386,-355,-377,-359,-369,-380]],BON=[[-345,-345,-345,-345,-345,-345,-265,-175,61,62,-33,-35,-132,-380,-427,-437,-455,-437,-356,-462,-600,-600,-600,-600],[-187,-187,-187,-187,-187,-187,-107,-148,-143,-43,-140,-160,-199,-276,-414,-313,-406,-431,-305,-512,-600,-600,-600,-600],[-162,-162,-162,-162,-162,-162,-82,-74,-292,-146,-133,-121,-196,-170,-273,-157,-208,-237,-158,-295,-500,-600,-600,-600],[-206,-206,-206,-206,-206,-206,-126,-106,-243,-205,-87,-162,-175,-174,-253,-238,-236,-253,-181,-295,-273,-489,-600,-600],[-216,-216,-216,-216,-216,-216,-136,-124,-163,-119,-109,-89,-156,-216,-116,-259,-173,-239,-250,-253,-246,-473,-600,-600],[-300,-300,-300,-300,-300,-300,-220,-173,-210,-74,-123,-148,-85,-309,-154,-199,-169,-237,-262,-214,-240,-486,-600,-600],[-275,-275,-275,-275,-275,-275,-195,-227,-270,-96,-201,-245,-24,-393,-219,-107,-203,-165,-206,-153,-190,-356,-600,-600],[-241,-241,-241,-241,-241,-241,-161,-304,-262,-47,-228,-264,-25,-296,-225,-191,-238,-195,-166,-171,-224,-318,-600,-600],[-395,-395,-395,-395,-395,-395,-315,-311,-273,-213,-166,-201,-288,-119,-164,-131,-160,-156,-123,-124,-225,-340,-563,-592]],BOFF=[[-269,-269,-269,-269,-269,-269,-189,-61,-6,100,-80,-112,-222,-398,-435,-377,-451,-353,-318,-269,-600,-600,-600,-600],[-183,-183,-183,-183,-183,-183,-103,-82,-143,-9,-160,-198,-293,-364,-397,-311,-438,-419,-375,-342,-600,-600,-600,-600],[-168,-168,-168,-168,-168,-168,-88,-65,-267,-183,-125,-122,-245,-193,-238,-182,-225,-234,-172,-273,-583,-600,-600,-600],[-240,-240,-240,-240,-240,-240,-160,-38,-296,-283,-65,-179,-199,-96,-256,-301,-255,-232,-145,-335,-356,-600,-600,-600],[-292,-292,-292,-292,-292,-292,-212,-104,-190,-192,-120,-118,-131,-251,-221,-290,-191,-265,-239,-277,-353,-600,-600,-600],[-304,-304,-304,-304,-304,-304,-224,-289,-244,-140,-205,-294,32,-510,-230,-205,-123,-248,-194,-187,-308,-596,-600,-600],[-293,-293,-293,-293,-293,-293,-213,-267,-289,-112,-328,-272,-1,-453,-225,-93,-231,-156,-149,-184,-177,-352,-526,-550],[-363,-363,-363,-363,-363,-363,-283,-244,-401,-161,-294,-140,-38,-220,-177,-159,-239,-168,-140,-207,-208,-276,-341,-361],[-392,-392,-392,-392,-392,-392,-312,-281,-312,-246,-193,-143,-154,-162,-199,-159,-234,-219,-188,-203,-271,-423,-519,-575]],TOM=[-269,-237,-210,-173,-175,-141,-169,-178,-188,-187,-179,-54,-190,-211,-194,-195,-193,-153,-206,-222,-233,-221,-179,-73,-191,-212,-294,-313,-311,-274,-302,-274,-298,-358,-360,-297,-370,-386,-390,-374,-393,-372,-405,-428,-439,-449,-434,-383,-438,-446,-443,-456,-437,-316,-336,-349,-346,-348,-355,-335,-358,-369,-369,-359,-368,-359,-372,-351,-342,-341,-322,-276],BTOM=[-189,-189,-189,-189,-189,-189,-109,-217,-255,-305,-218,-224,-170,-144,-191,-179,-154,-269,-195,-169,-355,-441,-587,-600]
class Tomgang{
 constructor(){
  this.seed=777;this.rev=0;this.rpm=this.sRpm=1000;this.load=this.lift=this.hunt=0;this.lastFire=0;this.fireAmp=this.fireLP=1;this.t1=this.t2=this.a1=this.a2=0;this.rough=.15;this.pdep=.3;this.ctl=0
  this.pc=new Float64Array(72);this.ps=new Float64Array(72);this.A=new Float64Array(72);this.At=new Float64Array(72);this.dA=new Float64Array(72);this.G=new Float64Array(24);this.Gt=new Float64Array(24);this.dG=new Float64Array(24)
  for(let k=0;k<72;k++){const p=PI2*(this.rnd()*.5+.5);this.pc[k]=cos(p);this.ps[k]=sin(p)}
  this.L=BAND.map(f=>new Biquad().band(f,4.32));this.R=BAND.map(f=>new Biquad().band(f*1.01,4.32));this.nrm=BAND.map(f=>1/sqrt(1/3*(1.5707963*f/4.32)/(SR*.5)))
  this.hp=two(()=>new Biquad().high(38,.7));this.lo=two(()=>new Biquad().low(14000,.6));this.nl=[0,0,0,0].map(()=>new Biquad().low(6500,.7));this.l=this.r=0}
 rnd(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/2147483648-1}
 control(rpm){
  const r=min(max((rpm-1000)/500,0),7.999),i=floor(r),u=r-i,idle=c01((1500-rpm)/450),l=c01(this.load),hi=c01((rpm-2500)/6000)
  const on=.05+.18*(.45+.55*hi)*(.6+.4*l)*(1-.35*this.lift*c01((6000-rpm)/3000)),off=.04+.07*hi,lvl=(1-idle)*(off+(on-off)*l)+idle*(.055+.03*l),hz=rpm/60
  for(let k=0;k<72;k++){if(hz*(k+1)*.5>15000){this.At[k]=0;continue}
   const a=TON[i][k]*(1-u)+TON[i+1][k]*u,b=TOFF[i][k]*(1-u)+TOFF[i+1][k]*u;let d=b+(a-b)*l;d=d*(1-idle)+TOM[k]*idle;this.At[k]=1.4142136*lvl*10**(d/200)}
  const low=c01((5200-rpm)/3200)*l*(1-idle);this.pdep=.3+.4*low
  for(let b=0;b<24;b++){const f=BAND[b],a=BON[i][b]*(1-u)+BON[i+1][b]*u,c=BOFF[i][b]*(1-u)+BOFF[i+1][b]*u;let d=c+(a-c)*l;d=(d*(1-idle)+(BTOM[b]-100)*idle)/10
   d-=low*(3+12*c01(log2(f/600)/2.5));d-=6*c01(log2(f/2500));const q=min(1,l*1.8)
   this.Gt[b]=lvl*10**(d/20)*this.nrm[b]/.794*(idle+(1-idle)*(.1+.9*q))*(1-.8*c01(log2(f/1260))*(1-idle)*q)}
  this.rough=.02+.01*l+.005*idle
  for(let k=0;k<72;k++)this.dA[k]=(this.At[k]-this.A[k])/64;for(let b=0;b<24;b++)this.dG[b]=(this.Gt[b]-this.G[b])/64}
 step(tRpm,tLoad){
  this.hunt+=(this.rnd()*1200-this.hunt)*.0001;tRpm+=this.hunt*c01((1400-tRpm)/400)
  this.rpm+=(tRpm-this.rpm)*.001;this.lift+=(c01((tLoad-.15)/.5)-this.lift)*.00012;this.sRpm=this.rpm+this.lift*max(0,6200-this.rpm)*.62;this.load+=(tLoad-this.load)*.004
  if(--this.ctl<=0){this.ctl=64;this.control(this.sRpm)}
  const hz=this.sRpm/60;this.rev+=hz/SR;if(this.rev>=2)this.rev-=2
  const fp=floor(this.rev*6);if(fp!==this.lastFire)this.fireAmp=1+this.rough*this.rnd();this.lastFire=fp
  this.fireLP+=(this.fireAmp-this.fireLP)*min(1,hz*18/SR)
  const ja=.0035619;this.t1+=(this.rnd()-this.t1)*ja;this.t2+=(this.t1-this.t2)*ja;this.a1+=(this.rnd()-this.a1)*ja*1.4;this.a2+=(this.a1-this.a2)*ja*1.4
  const mid=min(1,this.load*1.25)*c01((6600-this.rpm)/1600)*c01((this.rpm-1250)/400),w=PI2*(this.rev+.009*mid*this.t2*57.5),{A,dA,G,dG,L,R,pc,ps,nl}=this
  // 72 toner: vinkeln vrids stegvis i stället för 72 anrop till sin
  const c1=cos(w*.5),s1=sin(w*.5);let c=c1,s=s1,h=0
  for(let k=0;k<72;k++){A[k]+=dA[k];if(A[k]>0)h+=A[k]*(s*pc[k]+c*ps[k]);const t=c*c1-s*s1;s=s*c1+c*s1;c=t}
  h*=this.fireLP*(1+.22*mid*this.a2*48)
  const p=.5+.5*cos(w*6),pulse=1-this.pdep+this.pdep*p*p*p;let a=0,b=0
  for(let k=0;k<24;k++){G[k]+=dG[k];a+=L[k].go(this.rnd())*G[k];b+=R[k].go(this.rnd())*G[k]}
  a=nl[1].go(nl[0].go(a))*pulse*this.fireLP;b=nl[3].go(nl[2].go(b))*pulse*this.fireLP
  this.l=tanh(this.lo[0].go(this.hp[0].go(h+a))*.9)/.9;this.r=tanh(this.lo[1].go(this.hp[1].go(h*.97+b))*.9)/.9;this.rnd();this.rnd();this.rnd()}
}
// ---------- själva motorn
const K=[.0015,17,.40355,.96197,.29469,.22801,.2,.0019,.32538,2.55,.0046,1.496,.1,.4,.05,.92,1.1006,.016,.99356,.22]
const TB=[.047,.042,.21,.07,1.7,.55]   // vissling, luftbrus, luften som släpps ut, fladder, smällar, hur mycket turbinerna dämpar
const TAND=[0,240,480,360,600,120],OJAMN=[.05,-.04,.03,-.05,.02,-.03]   // tändföljd 1-5-3-6-2-4
export class RB26{
 constructor(){
  this.seed=24680;this.ang=0;this.rpm=900;this.load=0;this.hiss=0;this.now=0;this.dc=[0,0];this.tlp=[0,0]
  this.t=new Float64Array(6).fill(9);this.amp=new Float64Array(6).fill(1);this.pl=new Float64Array(6)
  this.hd=[.95,1.02,.98,1,.94,1.04].map(l=>new Ror(l*K[2],K[4],.42));this.ex=two(b=>new Ror((b?3.05:2.9)*K[3],K[5],.3));this.tail=two(b=>new Ror(b?1.8:1.74,.42,K[6]))
  const B=(f,q)=>new Biquad().band(f,q);this.f1=two(()=>B(210,.8));this.f2=two(b=>B(b?470:450,.9));this.f3=two(b=>B(b?1300:1220,.9));this.f4=two(b=>B(b?3300:3100,.8))
  this.hp=two(()=>new Biquad().high(40,.7));this.lo=two(()=>new Biquad().low(7200,.6));this.in1=B(520,2.2);this.in2=B(1350,2.6);this.nb=B(3300,.7);this.nb2=B(850,.45)
  this.wh1=B(1900,.8);this.wh2=B(3800,1);this.bov1=B(1900,.8);this.bov2=B(4200,.9);this.fl1=B(900,.9)
  this.q=Array.from({length:8},()=>({at:-1,a:0,l1:0,l2:0,ph:0,b:0}));this.blipA=1;this.lastB=-9;this.blipT=this.cutT=9;this.wasLoad=this.heat=0;this.modT=0
  this.echo=new Float64Array(4096);this.elp=0;this.ei=0;this.ip=[0,1.3,2.1,4.2];this.ia=[1,1,1,1];this.hunt=0;this.tick=0;this.gear=1
  this.lage=0;this.dyk=1;this.boost=this.shaft=this.wp1=this.wp2=this.bovA=this.flA=this.flP=this.peak=this.lastLoad=0;this.bovT=this.flT=9;this.tom=new Tomgang();this.tomOff=9}
 rnd(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/2147483648-1}
 bang(delay,a){for(const b of this.q)if(b.at<0){b.at=this.now+delay;b.a=a;b.l1=b.l2=b.ph=0;b.b=this.rnd()>0?1:0;return}}
 stopp(a){this.cutT=0;if(a>0)this.bang(.012,a*TB[4]*.62)}   // varvstoppet: tändningen bryts, och ibland smäller det
 eftersmall(a){this.bang(.052,a*TB[4]*.62)}
 shift(g,force=1){
  if(g===this.gear)return;const down=g<this.gear&&g>0,up=g>this.gear&&this.gear>0;this.gear=g
  if(down&&this.rpm>2300){this.blipT=0;this.blipA=.3+.7*force;const h=min(1,this.rpm/5600)*force*TB[4];if(force>.45&&this.now-this.lastB>.8){this.lastB=this.now;const d=.22+.04*this.rnd();this.bang(d,h*(.85+.2*this.rnd()))}}
  if(up&&this.rpm>4800&&this.load>.5){this.cutT=0;if(this.boost>.4){this.bovT=0;this.bovA=this.boost}this.bang(.03,(.5+.12*this.rnd())*TB[4])}}
 kor(L,R,wantRpm,wantLoad){
  const dt=1/SR,{t,amp,pl,hd,q,ip,ia}=this,rnd=()=>{this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/2147483648-1}
  for(let n0=0;n0<L.length;n0++){
   let tRpm=wantRpm,tLoad=wantLoad,blip=0;this.now+=dt;this.blipT+=dt;this.cutT+=dt;this.bovT+=dt;this.flT+=dt;const bt=this.blipT
   if(bt<.34){blip=bt<.03?bt/.03:bt<.17?1:max(0,1-(bt-.17)/.14);tLoad=max(tLoad,this.blipA*blip*blip*(3-2*blip));tRpm*=1+.03*blip}
   if(this.cutT<.07)tLoad=.02
   this.heat+=((tLoad>.4?1:0)-this.heat)*dt*1.4;if(tLoad>.5&&bt>.34)this.wasLoad=1
   if(this.wasLoad>0&&tLoad<.12&&bt>.34&&this.cutT>.2){this.wasLoad=0   // man släpper gasen: några enstaka smällar
    if(this.rpm>3400){const h=min(1,.45+this.heat)*min(1,this.rpm/6000)*TB[4];let d=.14+.06*rnd();this.bang(d,h*(.85+.15*rnd()));d=.5+.12*rnd();this.bang(d,h*(.7+.2*rnd()));if(rnd()>-.2){d=1.05+.25*rnd();this.bang(d,h*(.6+.2*rnd()))}}}
   for(const b of q)if(b.at>this.now&&(this.rpm<2600||tLoad>.35&&bt>.34&&this.cutT>.07))b.at=-1
   this.modT-=dt;if(this.modT<0){this.modT=.02+.03*(rnd()*.5+.5);rnd()}
   this.hunt+=(rnd()*1700-this.hunt)*.00012;tRpm+=this.hunt*c01((1400-tRpm)/400)
   const rpm=this.rpm+=(tRpm-this.rpm)*(bt<.3?.00055:.002),load=this.load+=(tLoad-this.load)*.0045
   // turbon: trycket byggs upp med gas över ungefär 2500 varv och försvinner snabbt när man släpper
   const want=c01((rpm-2300)/2600)*c01((load-.15)/.6);this.boost+=(want-this.boost)*(want>this.boost?dt*(.6+1.4*rpm/8000):dt*7);const boost=this.boost;this.peak=max(this.peak*(1-dt*.8),boost)
   this.shaft+=(max(boost,.05+.08*rpm/8000)-this.shaft)*(boost>this.shaft?dt*2.2:dt*1.4);const shaft=this.shaft
   if(this.lastLoad>.45&&load<.3&&this.peak>.35&&this.bovT>.5&&this.cutT>.15){this.bovT=0;this.bovA=this.peak;this.flT=0;this.flA=this.peak;this.flP=0}
   this.lastLoad=load
   const hz=rpm/60,dA=hz*360/SR,hi=c01((rpm-3000)/5000),idle=c01((2500-rpm)/1400);this.ang+=dA;if(this.ang>=720)this.ang-=720;const ang=this.ang
   let b0=0,b1=0,intake=0,env=0;const tau=max(K[0]*.4,min(K[0]*(1+.6*idle),K[1]/(360*hz)))
   for(let c=0;c<6;c++){
    let a=ang-TAND[c];if(a<0)a+=720
    if(a<dA){t[c]=0;amp[c]=1+rnd()*(K[12]+.08*(1-load)+.1*idle)+OJAMN[c]+(c<3?1:-1)*K[13]*(.3+.7*idle+.3*(1-load));pl[c]=load;this.tick=1}
    const x=t[c]/tau,p=x<12?amp[c]*x*exp(1-x):0;t[c]+=dt
    const bite=x<3?amp[c]*exp(-x*2.2)*K[14]:0,v=hd[c].go((p+bite*(.35+.65*load))*(.34+.66*pl[c]));if(c<3)b0+=v;else b1+=v;env+=p
    const i=a-360;if(i>0&&i<230)intake-=sin(i*3.14159265/230)}
   const n=rnd();this.hiss+=(n-this.hiss)*.5;let g0=0,g1=0
   for(const b of q)if(b.at>=0&&this.now>=b.at){const u=this.now-b.at;if(u>.22){b.at=-1;continue}
    b.l1+=(rnd()-b.l1)*.034;b.l2+=(b.l1-b.l2)*.15;b.ph+=PI2*(85+90*exp(-u/.028))*dt;const v=b.a*min(1,u/.0015)*(.8*exp(-u/.018)+.2*exp(-u/.06))*(b.l2*7+1.05*sin(b.ph));if(b.b)g1+=v;else g0+=v}
   const sm=exp(-PI2*(5200-TB[5]*3400*shaft)/SR),va=(b,x,g)=>{this.tlp[b]=this.tlp[b]*sm+x*(1-sm);this.dc[b]+=(this.tlp[b]-this.dc[b])*.003;return this.tail[b].go(this.ex[b].go(this.tlp[b]-this.dc[b]+this.hiss*env*K[19]*(.3+load)*(.4+hi)+g*.5))}
   const o0=va(0,b0,g0),o1=va(1,b1,g1),drive=(.55+.9*load+.35*hi)*K[16],up=1+3*(1-hi)*(1-load)
   const form=(b,s)=>{s=s*K[11]+this.f1[b].go(s)*(K[7]*(1-.5*hi))+this.f2[b].go(s)*K[8]+this.f3[b].go(s)*(K[9]*(.5+.8*hi)*(1-K[18]*idle))+this.f4[b].go(s)*(K[10]*(1-K[18]*idle)*(.35+.9*hi*(.4+.6*load)));return this.lo[b].go(this.hp[b].go(tanh(s*drive)+.1*tanh(s*drive*3)*load))}
   const v0=form(0,(o0+K[15]*o1)*up),v1=form(1,(o1+K[15]*o0)*up),q0=tanh(g0*1.2),q1=tanh(g1*1.2)
   const id=intake*(.15+.85*load),howl=(this.in1.go(id)*.55+this.in2.go(id)*1.2)*(.25+hi)*load*K[17],ar=ang*.0174532925,nn=this.nb.go(n),mech=(sin(ar*11.5)*.5+sin(ar*23)*.25)*(.003+.008*hi)+nn*(.005+.012*hi)
   const wf=450+3100*tanh(shaft*6400/3100);this.wp1+=wf/SR;if(this.wp1>1)this.wp1-=1;this.wp2+=wf*1.031/SR;if(this.wp2>1)this.wp2-=1
   const sw=tanh(shaft*1.6)/.9216685544,w1=this.wh1.go(n),whis=(sin(this.wp1*PI2)+.7*sin(this.wp2*PI2)+.22*sin(this.wp1*12.566371))*sw*sqrt(sw)*(.45+.55*load)*TB[0],whoosh=(w1*.7+this.wh2.go(n)*.5)*boost*(.3+.7*load)*TB[1]
   let bov=0,flu=0
   if(this.bovT<.6)bov=(this.bov1.go(n)*.8+this.bov2.go(n)*.6)*min(1,this.bovT/.004)*exp(-this.bovT/.16)*this.bovA*TB[2]
   if(this.flT<.55){this.flP+=(17+9*this.flT)*dt;const ph=this.flP-floor(this.flP),e=exp(-this.flT/.2)*this.flA*(ph<.45?sin(ph/.45*3.14159265):0);flu=(this.fl1.go(n)*1.3+w1*.6)*e*TB[3]}
   const g=(.34+.28*load+.14*hi)*(1-.4*(1-idle)*(1-min(1,load*2.2))),tu=whis+whoosh+bov+flu;let l=v0*g+howl*.3+mech+tu,r=v1*g+howl*.3+mech+tu*.96
   const duck=1-.35*min(1,abs(g0)+abs(g1)),es=this.echo[this.ei];this.elp+=(es-this.elp)*.1;this.echo[this.ei]=q0+q1;this.ei=(this.ei+1)%3300
   // Filip 0.191: i varvstoppet dyker motorn medan tändningen är bruten, så att smällen hörs ensam
   const mal=this.lage?this.cutT<.075?.10:.8:1;this.dyk+=(mal-this.dyk)*(mal<this.dyk?.012:.006);const sma=this.lage?2:1
   l=l*duck*this.dyk+(q0*.6+q1*.5+this.elp*.1)*sma;r=r*duck*this.dyk+(q1*.6+q0*.5+this.elp*.13)*sma
   if(idle>.01){let z=0;for(let k=0;k<4;k++){ip[k]+=PI2*[1.5,3,4.5,6][k]*hz*dt;if(ip[k]>PI2)ip[k]-=PI2;ia[k]+=(1+rnd()*9-ia[k])*.0006;z+=sin(ip[k])*[.8,.85,.55,.45][k]*max(.2,ia[k])}
    this.tick*=.9965;const iz=(z*.03+nn*this.tick*.026+this.nb2.go(n)*(.25+this.tick)*.085+this.hiss*.003)*idle*(1+.8*load);l+=iz;r+=iz*.94}
   rnd()
   const im=c01((1750-rpm)/550)
   if(im>0){const vr=tRpm*1.1111;if(this.tomOff>.3)this.tom.rpm=this.tom.sRpm=vr;this.tomOff=0;this.tom.step(vr,tLoad);l=l*(1-im)+this.tom.l*1.8*im;r=r*(1-im)+this.tom.r*1.8*im}else this.tomOff+=dt
   L[n0]=tanh(l*1.1);R[n0]=tanh(r*1.1)}
 }
}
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
registerProcessor('horisont-rb26',class extends AudioWorkletProcessor{
 static get parameterDescriptors(){return [['rpm',900,12000],['load',0,1],['on',0,1]].map(([name,defaultValue,maxValue])=>({name,defaultValue,minValue:0,maxValue,automationRate:'k-rate'}))}
 constructor(){super();this.m=new RB26();this.v=new Varvstopp();this.port.onmessage=e=>{if(e.data.gear)this.m.shift(e.data.gear,e.data.force??1);if(e.data.lage!=null){this.v.lage=e.data.lage;this.v.red=e.data.red}}}
 process(_,[out],P){if(P.on[0]>=.5){const varv=this.v.varv(this.m,P.rpm[0],P.load[0],out[0].length);this.m.lage=this.v.pa?this.v.lage:0;this.m.kor(out[0],out[1]||out[0],varv,P.load[0])}return true}   // ingen Horisont igång: kostar ingenting
})
