// Oskar 0.250: modellerna till de egna vapnen. Varje plats i bygget har en funktion som lägger klossar, och allt slås ihop till ett enda nät.
// Meter, handen i origo, pipan mot +z, uppåt +y. Delarna och siffrorna står i vapenbygge.js.
import * as T from './three.js'
import {avkoda,rakna,val,vilken,platser,STOMMAR,FARGER} from './vapenbygge.js'
const {PI,sin,cos,min,max,round,abs}=Math

// yta: [metall, strävhet, tar mönster, lyser]
const Y={farg:[.15,.45,1,0],detalj:[.15,.45,0,0],stal:[.9,.34,0,0],svart:[.6,.5,0,0],plast:[0,.75,0,0],tra:[0,.6,0,0],glas:[.4,.08,0,0],ljus:[0,.4,0,.9],massing:[.95,.28,0,0],vit:[0,.5,0,0],rod:[0,.45,0,0],gul:[0,.4,0,0],bla:[0,.3,0,.9]}
const C={stal:'#b4bcc3',svart:'#43484f',plast:'#26292e',tra:'#9a5f2e',glas:'#2a4c78',massing:'#d5a441',vit:'#f3efe4',rod:'#c22f24',gul:'#ffd21f',bla:'#2f6dff'}
function lada(w,h,d,r){
 const g=new T.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,n=g.attributes.normal,q=[w/2,h/2,d/2];r=min(r,q[0]*.98,q[1]*.98,q[2]*.98)
 for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],e=[],c=[]
  a.forEach((x,k)=>{const s=x<0?-1:1,kant=abs(x)>.4;c[k]=s*(q[k]-r);e[k]=kant?s:0})
  const l=Math.hypot(...e)||1;p.setXYZ(i,c[0]+e[0]/l*r,c[1]+e[1]/l*r,c[2]+e[2]/l*r);n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}
 return g
}
class Klossar{
 constructor(f){this.f=f;this.l=[]}
 _(g,yta,x,y,z,rx=0,ry=0,rz=0,s){const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz));if(s)m.scale(new T.Vector3(...s));m.setPosition(x,y,z);this.l.push([g,yta,m]);return this}
 l_(yta,x,y,z,w,h,d,rx=0,r=.005,rz=0,ry=0){return this._(lada(w,h,d,r),yta,x,y,z,rx,ry,rz)}
 r(yta,x,y,z,r1,l,r2=r1,seg=20){const g=new T.CylinderGeometry(r2,r1,l,seg);g.rotateX(PI/2);return this._(g,yta,x,y,z+l/2)}   // rör längs z från z
 t(yta,x,y,z,r,l,rx=0,axel='x'){const g=new T.CylinderGeometry(r,r,l,16);if(axel==='x')g.rotateZ(PI/2);return this._(g,yta,x,y,z,rx)}
 ring(yta,x,y,z,r,tj){return this._(new T.TorusGeometry(r,tj,8,24),yta,x,y,z)}
 kula(yta,x,y,z,r,sx=1,sy=1,sz=1){return this._(new T.SphereGeometry(r,18,12),yta,x,y,z,0,0,0,[sx,sy,sz])}
 kon(yta,x,y,z,r,h,rx=0,rz=0,seg=14){return this._(new T.ConeGeometry(r,h,seg),yta,x,y,z,rx,0,rz)}
 ratt(yta,x,y,z,r1,r2,l){const pr=[[r2,0],[r1,0],[r1,l],[r2,l]].map(a=>new T.Vector2(...a)),g=new T.LatheGeometry([...pr,pr[0]],24);g.rotateX(PI/2);return this._(g,yta,x,y,z)}   // öppet rör med tjocklek
 klar(){
  let n=0,m=0;for(const [g] of this.l){n+=g.attributes.position.count;m+=g.index.count}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),F=new Float32Array(n*3),S=new Float32Array(n*4),I=new Uint32Array(m),v=new T.Vector3(),nm=new T.Matrix3();let i=0,j=0
  for(const [g,yta,M] of this.l){const p=g.attributes.position,q=g.attributes.normal,f=this.f,egen={farg:f[0],detalj:f[1],ljus:f[2]}[yta],c=new T.Color(egen||C[yta]),y=Y[yta].slice(),mt=yta==='farg'?f[3]:yta==='detalj'?f[4]:0;if(mt){y[0]=.95;y[1]=.2}nm.getNormalMatrix(M)
   for(let k=0;k<g.index.count;k++)I[j++]=g.index.getX(k)+i
   for(let k=0;k<p.count;k++,i++){v.fromBufferAttribute(p,k).applyMatrix4(M).toArray(P,i*3);v.fromBufferAttribute(q,k).applyMatrix3(nm).normalize().toArray(N,i*3);c.toArray(F,i*3);S.set(y,i*4)}g.dispose()}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('color',new T.BufferAttribute(F,3));G.setAttribute('yta',new T.BufferAttribute(S,4));G.setIndex(new T.BufferAttribute(I,1));G.computeBoundingSphere();return G}
}

// ---------------------------------------------------------------- fästena: var delarna sitter på varje stomme. x = halva bredden på stommen
const F={
 gevar:{y:.07,z:.3,l:.2,r:.016,x:.033,mag:[-.005,.13],kolv:[.055,-.12],skena:[.122,.05],tank:[.03,.23],av:[.045,-.02]},
 raket:{y:.115,z:.36,l:.2,r:.07,x:.075,mag:[0,.13],kolv:[.07,-.2],skena:[.205,.02],tank:[.0,.2],av:[.12,-.1]},
 puls:{y:.08,z:.32,l:.17,r:.022,x:.052,mag:[-.015,.13],kolv:[.06,-.14],skena:[.15,.03],tank:[.02,.24],av:[.06,-.06]},
 strale:{y:.08,z:.36,l:.2,r:.018,x:.04,mag:[-.005,.14],kolv:[.06,-.13],skena:[.138,.04],tank:[.02,.25],av:[.05,-.03]}}
const vem=v=>STOMMAR[v[0]].id,fast=v=>F[vem(v)]
const pipL=v=>{const a=fast(v),p=val(v,'pipa').id;return a.l*({latt:.5,strid:1,tung:1.25,gatling:1.6,hagel:1.35,smal:1.6,bred:.75,tyst:1.75,sniper:2.9,huvud:1.5}[p]??{bur:1.1,grov:1.35,tuba:1.7}[p]??1.15)}
export const mynningen=v=>(fast(v).z+pipL(v)+.02)*val(v,'storlek').k

const bygel=(k,z=.045)=>{k.l_('svart',0,-.022,z+.005,.012,.006,.075,0,.002);k.l_('svart',0,-.002,z+.04,.012,.042,.006,.1,.002);k.l_('ljus',0,.0,z-.002,.009,.03,.007,-.25,.002)}
const handtag=(k,y='plast')=>{k.l_(y,0,-.045,-.022,.042,.13,.056,.28,.016);for(let i=0;i<4;i++)k.l_('svart',0,-.02-i*.02,-.016-i*.0055,.044,.006,.05,.28,.002);bygel(k)}
const skruvar=(k,x,y,zz)=>{for(const z of zz)for(const s of [-1,1])k.t('stal',s*x,y,z,.0055,.005)}

const STOMME={
 gevar(k,a){k.l_('farg',0,.066,.045,.06,.088,.33,0,.02);k.l_('detalj',0,.072,.255,.066,.07,.12,0,.022);k.l_('svart',0,.016,.06,.046,.034,.26,0,.008);k.l_('svart',.031,.08,.06,.004,.028,.09,0,.0015);k.l_('stal',.034,.08,.03,.006,.018,.03,0,.002)
  for(let i=0;i<3;i++)for(const s of [-1,1])k.l_('svart',s*.0325,.072,.222+i*.03,.004,.038,.013,.35,.0015);k.l_('svart',0,.113,.04,.028,.01,.24,0,.003);for(let i=0;i<9;i++)k.l_('svart',0,.12,-.066+i*.027,.032,.007,.014,0,.002);skruvar(k,.0305,.04,[-.08,.14]);handtag(k)},
 raket(k,a){k.r('farg',0,a.y,-.2,.075,.56,.075,28);for(const z of [-.2,.02,.33])k.r('detalj',0,a.y,z,.082,.03,.082,28);k.r('svart',0,a.y,-.235,.062,.04,.07,28);k.l_('svart',0,.03,.05,.05,.05,.3,0,.012);k.l_('detalj',0,.195,.02,.04,.03,.2,0,.008);k.l_('farg',.08,.115,.16,.02,.07,.13,0,.008);k.l_('ljus',.0915,.13,.16,.003,.012,.09,0,.001);skruvar(k,.076,.09,[-.12,.09,.26]);k.l_('plast',0,-.0,.24,.04,.1,.045,-.1,.014);handtag(k)},
 puls(k,a){k.kula('farg',0,.085,-.03,.068,.86,1,1.5);k.l_('farg',0,.075,.12,.08,.095,.24,0,.034);k.kula('ljus',0,.09,.13,.044,1.02,1,1.3);for(const z of [.075,.13,.185])k.ring('detalj',0,.088,z,.052,.0075);k.l_('svart',0,.017,.06,.05,.03,.24,0,.01);k.r('detalj',0,.08,.235,.05,.09,.032);for(const s of [-1,1]){k.l_('detalj',s*.05,.11,-.06,.012,.05,.12,.3,.006);k.t('stal',s*.056,.085,-.03,.018,.01)}k.l_('svart',0,.146,.03,.026,.012,.16,0,.004);handtag(k)},
 strale(k,a){k.l_('farg',0,.075,-.01,.07,.1,.24,0,.03);for(const s of [-1,1]){k.l_('farg',s*.032,.08,.2,.016,.07,.24,0,.007);k.l_('detalj',s*.036,.08,.31,.022,.082,.045,0,.008)}k.r('ljus',0,.08,.1,.017,.24);for(let i=0;i<5;i++)k.ring('massing',0,.08,.13+i*.04,.022,.0042);k.l_('svart',0,.018,.1,.044,.03,.34,0,.01);k.l_('svart',0,.13,.05,.03,.014,.24,0,.004);k.l_('ljus',.0355,.09,-.03,.003,.01,.12,0,.001);k.l_('ljus',-.0355,.09,-.03,.003,.01,.12,0,.001);handtag(k)}}

function laddning(k,v,a,s){   // tanken med det som skjuts ut
 const id=val(v,'laddning').id,x=-a.x-.02,y=a.y+a.tank[0]*.3,z=.0+a.tank[1]*.15
 k.l_('svart',x+.014,y,z,.012,.03,.085,0,.004);k.r('ljus',x-.004,y,z-.045,.0185,.09);for(const q of [-.055,.035])k.r('stal',x-.004,y,z+q,.0215,.02)
 if(id==='slug'){k.kon('massing',x-.004,y,z+.075,.0165,.04,PI/2);k.r('massing',x-.004,y,z-.07,.012,.016)}
 if(id==='eld'){for(const q of [0,1,2])k.kon('ljus',x-.004+(q-1)*.012,y+.04+(q===1?.012:0),z+.0,.009,.042);k.l_('detalj',x-.004,y+.018,z,.044,.008,.05,0,.003)}
 if(id==='blixt'){for(const q of [-.03,.025]){k.t('massing',x-.004,y+.032,z+q,.0045,.03,0,'y');k.kula('ljus',x-.004,y+.052,z+q,.0105)}}
 if(id==='hela'){k.l_('vit',x-.024,y,z,.004,.034,.034,0,.0015);k.l_('rod',x-.0265,y,z,.003,.026,.0085,0,.001);k.l_('rod',x-.0265,y,z,.003,.0085,.026,0,.001)}
 if(id==='saft'){k.t('ljus',x-.004,y+.034,z,.014,.034,0,'y');k.t('vit',x-.004,y+.054,z,.0155,.008,0,'y');k.t('rod',x+.002,y+.075,z+.004,.003,.05,.3,'y')}
}

function pipa(k,v,a,s,y=a.y){
 const p=val(v,'pipa').id,l=pipL(v),z=a.z,r=a.r,sl=z+l
 if(s==='raket'){const n={dubbel:2,tre:3,fyra:4,fem:5,sex:6}[p]
  const spets=(x,Y_,q,zz)=>{k.r('detalj',x,Y_,zz-.05,q*.7,.05);k.kon('ljus',x,Y_,zz+q*.6,q*.7,q*1.3,PI/2)}
  if(p==='bur'){for(let i=0;i<6;i++){const u=i*PI/3+PI/6;k.r('stal',cos(u)*r*.95,y+sin(u)*r*.95,z-.02,.0065,l+.02,.0065,8)}for(const q of [.35,1])k.ratt('detalj',0,y,z+l*q-.02,r*1.12,r*.9,.022);spets(0,y,r*.92,sl-.05);return}
  if(p==='grov'){k.r('farg',0,y,z-.02,r*1.05,.07,r*1.5,28);k.ratt('farg',0,y,z+.045,r*1.5,r*1.3,l-.045);k.ratt('detalj',0,y,sl-.03,r*1.62,r*1.3,.04);spets(0,y,r*1.35,sl-.05);return}
  if(p==='tuba'){const pr=[];for(let i=0;i<=12;i++){const t=i/12;pr.push(new T.Vector2(r*(.62+1.55*t**3.2),t*l))}for(let i=12;i>=0;i--){const t=i/12;pr.push(new T.Vector2(r*(.62+1.55*t**3.2)-.007,t*l))}const g=new T.LatheGeometry(pr,30);g.rotateX(PI/2);k._(g,'massing',0,y,z);k.ring('massing',0,y,sl,r*2.16,.007);k._(new T.TorusGeometry(.055,.014,10,24),'massing',0,y-.1,z+.07,0,PI/2);for(let i=0;i<3;i++){k.t('stal',.03,y+.05,z+.03+i*.035,.011,.05,0,'y');k.t('vit',.03,y+.08,z+.03+i*.035,.013,.008,0,'y')}k.r('ljus',0,y,z+l*.45,r*.55,.01);return}
  const R={2:.5,3:.46,4:.42,5:.37,6:.35}[n]*.105*1.25,o=n===2?R*1.03:R/sin(PI/n)*1.02
  for(let i=0;i<n;i++){const u=i*2*PI/n+(n===2?0:PI/2),x=cos(u)*o,Y_=y+sin(u)*o;k.ratt('farg',x,Y_,z-.02,R,R*.82,l+.02);k.ratt('detalj',x,Y_,sl-.022,R*1.12,R*.82,.026);spets(x,Y_,R*.84,sl-.045);k.r('svart',x,Y_,z-.02,R*.9,.02)}
  if(n>4)k.r('stal',0,y,z-.01,R*.6,l+.02);k.ring('svart',0,y,z+l*.45,o+R*.98,.008);k.r('detalj',0,y,z-.045,.076,.03,o+R*.7);return}
 const puls=s==='puls',sl2=(yta='ljus')=>{if(puls){k.ring('detalj',0,y,sl,r*1.9,.006);k.r(yta,0,y,sl-.006,r*1.3,.006)}else if(s==='strale'){k.r('glas',0,y,sl-.004,r*1.15,.01,r*.5);k.ring('massing',0,y,sl,r*1.25,.0035)}else k.r('plast',0,y,sl-.003,r*.6,.004)}
 if(p==='latt'){k.r('stal',0,y,z-.04,r*1.1,l+.04);k.r('detalj',0,y,z,r*1.5,.025);sl2();return}
 if(p==='strid'){k.r('stal',0,y,z-.04,r*1.15,l+.04,r);k.r('svart',0,y,z+l*.68,r*1.45,l*.26);for(let i=0;i<3;i++)k.l_('plast',0,y,z+l*.73+i*.016,r*3,.007,.006,0,.002);sl2();return}
 if(p==='tung'){k.r('stal',0,y,z-.04,r*1.2,l+.04);k.ratt('svart',0,y,z,r*2,r*1.7,l*.72);for(let i=0;i<4;i++)for(let j=0;j<6;j++){const u=j*PI/3;k.kula('plast',cos(u)*r*1.95,y+sin(u)*r*1.95,z+l*(.1+i*.17),.0085)}k.r('stal',0,y,z+l*.8,r*1.7,l*.2,r*1.9);k.l_('svart',0,y+r*2.2,z+l*.3,.012,.02,.06,0,.004);sl2();return}
 if(p==='gatling'){for(let i=0;i<6;i++){const u=i*PI/3;k.r('stal',cos(u)*r*1.7,y+sin(u)*r*1.7,z-.01,r*.62,l+.01,r*.62,12);k.r(puls||s==='strale'?'ljus':'plast',cos(u)*r*1.7,y+sin(u)*r*1.7,sl-.002,r*.4,.003,r*.4,10)}k.r('svart',0,y,z-.01,r*.9,l*.96);for(const q of [.02,.5,.88])k.r('detalj',0,y,z+l*q,r*2.45,.02);return}
 if(p==='hagel'){for(const x of [-r*1.25,r*1.25]){k.r('stal',x,y,z-.04,r*1.2,l+.04);k.r(s==='gevar'?'plast':'ljus',x,y,sl-.002,r*.85,.004)}k.r('detalj',0,y-r*1.9,z+.02,r*1.7,l*.45);for(let i=0;i<5;i++)k.ring('svart',0,y-r*1.9,z+.035+i*l*.09,r*1.7,.003);return}
 if(p==='smal'){for(let i=0;i<5;i++){const u=i*2*PI/5+PI/2;k.r('stal',cos(u)*r*1.05,y+sin(u)*r*1.05,z-.03,r*.6,l+.03,r*.6,12);k.r(s==='gevar'?'plast':'ljus',cos(u)*r*1.05,y+sin(u)*r*1.05,sl-.002,r*.4,.003)}for(const q of [.1,.55,.92])k.r('detalj',0,y,z+l*q,r*1.85,.018);return}
 if(p==='bred'){k.r('stal',0,y,z-.04,r*1.4,l*.4+.04);const g=new T.CylinderGeometry(r*4.2,r*1.4,l*.62,28,1,true);g.rotateX(PI/2);k._(g,'massing',0,y,z+l*.69);const g2=new T.CylinderGeometry(r*3.9,r*1.2,l*.6,28);g2.rotateX(PI/2);k._(g2,s==='gevar'?'plast':'ljus',0,y,z+l*.685);k.ring('massing',0,y,sl,r*4.15,.005);k.r('detalj',0,y,z+l*.28,r*1.9,.025);return}
 if(p==='tyst'){const R=max(.026,r*1.75);k.r('stal',0,y,z-.04,r*1.1,l*.35+.04);k.r('svart',0,y,z+l*.25,r*1.2,.02,R);k.r('detalj',0,y,z+l*.25+.02,R,l*.72-.02);k.r('svart',0,y,z+l*.97,R,l*.03,R*.8);for(let i=0;i<5;i++)k.ring('svart',0,y,z+l*(.4+i*.11),R,.0022);k.r(s==='gevar'?'plast':'ljus',0,y,sl-.001,r*.7,.003);return}
 if(p==='sniper'){k.r('stal',0,y,z-.04,r*1.35,l+.02,r*.85);k.r('svart',0,y,z,r*2,.05,r*1.5);for(let i=0;i<6;i++){const u=i*PI/3;k.r('svart',cos(u)*r*1.05,y+sin(u)*r*1.05,z+l*.1,r*.28,l*.55,r*.2,8)}k.l_('detalj',0,y,sl-.035,r*4.2,r*2.4,.07,0,.006);for(let i=0;i<3;i++)k.l_('plast',0,y,sl-.056+i*.02,r*4.3,r*1.3,.008,0,.002);if(s!=='gevar'){for(let i=0;i<4;i++)k.ring('ljus',0,y,z+l*(.2+i*.17),r*1.8,.0035)}sl2();return}
 k.r('stal',0,y,z-.04,r*1.2,l+.04,r);k.l_('detalj',0,y,z+l*.45,r*2.7,r*3.6,l*.62,0,.01);for(const sd of [-1,1])k.kon('stal',sd*r*1.5,y,sl-.015,r*.7,.05,PI/2);k.kula('vit',0,y+r*2.5,z+l*.62,.021,1,.95,1.1);for(const sd of [-1,1])k.kula('plast',sd*.0085,y+r*2.5+.002,z+l*.62+.0195,.0062);k.l_('vit',0,y+r*2.5-.017,z+l*.62+.012,.018,.012,.016,0,.003);sl2()   // huvudjägaren: dödskallen är kornet
}

function magasin(k,v,a,s){
 const m=val(v,'magasin');if(!m)return
 const [y,z]=a.mag,id=m.id
 if(s==='strale'){   // kylningen
  if(id==='std')for(const q of [-1,1])for(let i=0;i<4;i++)k.l_('svart',q*.036,.055,-.09+i*.022,.004,.03,.01,.3,.001)
  if(id==='flans')for(let i=0;i<7;i++)k.l_('stal',0,.075,-.11+i*.022,.12,.13,.006,0,.002)
  if(id==='vatska'){for(const q of [-1,1]){k.r('bla',q*.05,.05,-.1,.02,.15);for(const e of [-.11,.045])k.r('stal',q*.05,.05,e,.023,.018);k._(new T.TorusGeometry(.05,.0065,8,16,PI),'rod',q*.05,.055,.1,0,PI/2)}}return}
 if(id==='std'){for(let i=0;i<4;i++)k.l_(s==='puls'?'ljus':'svart',0,y-.02-i*.027,z+i*i*.0035,.036,.032,.066,-i*.1,.006);k.l_('detalj',0,y-.125,z+.034,.044,.018,.076,-.36,.006)
  if(s==='puls')for(const q of [-1,1])k.l_('svart',q*.019,y-.06,z+.01,.005,.1,.02,-.16,.002)}
 if(id==='losa'){k.l_('svart',a.x+.006,.05,.03,.012,.05,.15,0,.004);for(let i=0;i<5;i++){k.t(s==='puls'?'ljus':'rod',a.x+.022,.058,-.03+i*.031,.012,.055,0,'y');k.t('massing',a.x+.022,.027,-.03+i*.031,.0125,.013,0,'y')}k.l_('svart',0,y-.01,z,.036,.02,.08,0,.006)}
 if(id==='cylinder'){const cy=.05,cz=.12;k.r('stal',0,cy,cz-.04,.052,.08);for(let i=0;i<6;i++){const u=i*PI/3;k.r('plast',cos(u)*.047,cy+sin(u)*.047,cz-.042,.0105,.084,.0105,10);k.r(s==='puls'?'ljus':'massing',cos(u+.52)*.034,cy+sin(u+.52)*.034,cz-.046,.0085,.008)}k.t('stal',a.x+.02,.09,-.04,.0075,.055);k.kula('detalj',a.x+.05,.085,-.04,.0165)}
 if(id==='stor'){k.l_('svart',0,y-.015,z,.036,.045,.06,0,.006);k.r('svart',0,y-.085,z-.036,.072,.072,.072,28);k.r('detalj',0,y-.085,z-.041,.045,.082,.045,24);for(let i=0;i<8;i++){const u=i*PI/4;k.r(s==='puls'?'ljus':'massing',cos(u)*.058,y-.085+sin(u)*.058,z-.039,.0085,.078,.0085,10)}}
}

function avtryck(k,v,a){   // en låda på sidan visar vilken avtryckare som sitter i
 const id=val(v,'avtryck').id,x=a.x+.004,y=a.av[0],z=a.av[1]-.03;if(id==='auto')return
 k.l_('svart',x,y,z,.018,.04,.06,0,.005);const X=x+.01
 if(id==='enkel')k.t('ljus',X,y,z,.011,.006)
 if(id==='tva'||id==='tre')for(let i=0;i<(id==='tva'?2:3);i++)k.t('ljus',X,y,z-.018+i*.018,.0068,.006)
 if(id==='snurr'){k.t('massing',X+.004,y,z,.026,.01);for(let i=0;i<8;i++){const u=i*PI/4;k.l_('massing',X+.004,y+sin(u)*.029,z+cos(u)*.029,.01,.009,.009,-u,.001)}k.t('stal',X+.01,y,z,.008,.01)}
 if(id==='ladd'){for(let i=0;i<4;i++)k.l_('ljus',X,y-.006+i*.003,z-.021+i*.014,.006,.012+i*.006,.008,0,.002);k._(new T.TorusGeometry(.026,.0045,8,14,PI),'rod',X,y+.02,z,0,PI/2)}
 if(id==='salva')for(let i=0;i<5;i++)k.t('rod',X+.004,y+(i%2?.009:-.009),z-.02+i*.01,.0062,.014)
}

function sikte(k,v,a,s){
 const id=val(v,'sikte').id,[y,z]=a.skena,h=y+.045
 if(id==='jarn'){k.l_('svart',0,y+.006,z-.06,.032,.016,.02,0,.004);for(const x of [-.011,.011])k.l_('svart',x,y+.021,z-.06,.0075,.018,.014,0,.002);k.l_('svart',0,y+.01,z+.12,.009,.03,.014,0,.003);k.kula('ljus',0,y+.026,z+.12,.0055);return}
 k.l_('svart',0,y+.005,z,.034,.016,.09,0,.004);k.l_('svart',0,y+.02,z,.02,.024,.05,0,.004)
 const ror=(r,l,R=r*1.3)=>{k.r('detalj',0,h,z-l*.4,r,l*.75);k.r('svart',0,h,z+l*.25,r,l*.1,R);k.r('svart',0,h,z+l*.35,R,l*.15);k.r('glas',0,h,z+l*.49,R*.86,.004);k.r('svart',0,h,z-l*.5,r*1.25,l*.14);k.r('glas',0,h,z-l*.508,r,.004)}
 if(id==='zoom'){ror(.02,.17,.027);k.t('svart',0,h+.024,z,.011,.016,0,'y')}
 if(id==='kikare'){ror(.021,.36,.036);k.t('svart',0,h+.026,z,.0115,.02,0,'y');k.t('svart',.028,h,z,.0115,.02);k.r('detalj',0,h,z+.17,.0375,.05);k.ring('massing',0,h,z-.12,.022,.003)}
 if(id==='spana'){k.l_('detalj',0,h+.004,z,.062,.044,.1,0,.012);for(const x of [-.016,.016]){k.r('svart',x,h+.004,z+.045,.0155,.03,.018);k.r('glas',x,h+.004,z+.073,.014,.004)}k.t('stal',.024,h+.06,z-.03,.002,.09,0,'y');k.kula('ljus',.024,h+.105,z-.03,.0065);k.l_('ljus',0,h+.004,z-.051,.04,.024,.002,0,.001)}
 if(id==='rontgen'){k.l_('farg',0,h+.012,z,.085,.07,.07,0,.016);k.l_('svart',0,h+.012,z-.034,.07,.054,.008,0,.006);k.l_('ljus',0,h+.012,z-.039,.058,.042,.003,0,.003);k.r('stal',0,h+.012,z+.03,.024,.03,.034);k.r('ljus',0,h+.012,z+.058,.024,.004);for(const x of [-.03,.03])k.l_('stal',x,h+.055,z,.006,.02,.006,0,.002);k.l_('stal',0,h+.066,z,.066,.006,.008,0,.002)}
 if(id==='bio'){k.l_('vit',0,h+.006,z,.066,.05,.06,0,.01);k.l_('plast',0,h+.008,z-.031,.054,.036,.004,0,.003);[[-.02,0,.012,0],[-.0095,.003,.013,.95],[-.002,.0,.026,-1.2],[.0065,-.002,.017,1.1],[.018,0,.014,0]].forEach(([x,q,l,rz])=>k.l_('ljus',x,h+.008+q,z-.0345,l,.0028,.002,0,.0006,rz));k.r('svart',0,h+.006,z+.028,.016,.025,.02);k.r('ljus',0,h+.006,z+.052,.014,.003);k.l_('rod',.0345,h+.006,z,.003,.026,.009,0,.001);k.l_('rod',.0345,h+.006,z,.003,.009,.026,0,.001)}
 if(id==='laser'){k.l_('detalj',0,h,z,.046,.042,.12,0,.01);k.r('svart',0,h,z+.055,.015,.03,.019);k.r('ljus',0,h,z+.083,.0125,.004);for(let i=0;i<4;i++)k.l_('svart',0,h+.022,z-.04+i*.02,.03,.005,.009,0,.002);k._(new T.TorusGeometry(.04,.004,8,14,PI),'rod',0,h-.006,z-.055)}
 if(id==='fjarr'){k.l_('svart',0,h+.02,z-.01,.12,.082,.03,.12,.01);k.l_('ljus',0,h+.021,z-.027,.104,.066,.003,.12,.003);for(const x of [-.045,.045]){k.t('stal',x,h+.1,z,.0022,.1,0,'y');k.kula('rod',x,h+.15,z,.0075)}k.t('svart',.03,h+.066,z-.008,.005,.028,0,'y');k.kula('rod',.03,h+.084,z-.008,.011)}
}

function kolv(k,v,a,s){
 const id=val(v,'kolv').id,[y,z]=a.kolv,L=.23
 if(id==='kompakt'){k.l_('detalj',0,y,z-.004,.045,.07,.018,0,.008);k._(new T.TorusGeometry(.02,.005,8,16),'stal',0,y-.035,z-.02,0,PI/2);return}
 if(id==='std'){k.l_('farg',0,y-.004,z-.045,.044,.062,.11,.12,.016);k.l_('farg',0,y-.03,z-L*.66,.052,.1,L*.72,.12,.02);k.l_('plast',0,y-.044,z-L-.008,.056,.13,.026,0,.01);return}
 if(id==='alu'){k.t('stal',0,y+.012,z-L/2,.008,L,PI/2,'y');k.t('stal',0,y-.05,z-L/2-.01,.007,L*.96,PI/2+.24,'y');k.l_('detalj',0,y+.022,z-L*.6,.028,.018,L*.48,0,.007);k.l_('svart',0,y-.03,z-L,.032,.13,.018,0,.007);for(const q of [.4,.7])k.t('stal',0,y-.02-q*.02,z-L*q,.005,.055,0,'y');return}
 if(id==='damp'||id==='stot'){const st=id==='stot';k.r('stal',0,y,z-L*.62,.016,L*.64);for(let i=0;i<(st?7:5);i++)k.ring(st?'rod':'svart',0,y,z-L*.1-i*L*(st?.072:.1),st?.027:.024,.006);k.l_('farg',0,y-.022,z-L*.8,.056,.12,L*.4,0,.018);k.l_('plast',0,y-.028,z-L-.014,.062,.145,.036,0,.014);if(st)for(const q of [-1,1]){k.r('stal',q*.034,y-.01,z-L*.62,.0065,L*.62);k.r('massing',q*.034,y-.01,z-L*.42,.0115,L*.34)}else k.l_('detalj',0,y+.043,z-L*.72,.04,.018,L*.5,0,.008);return}
 for(const q of [-1,1]){k.r('stal',q*.027,y+.006,z-L*.5,.0165,L*.52);k.r('stal',q*.027,y+.006,z-L*.78,.03,L*.3,.018);k.r('ljus',q*.027,y+.006,z-L*.79,.022,.006);k.ring('svart',q*.027,y+.006,z-L*.78,.03,.004)}k.l_('farg',0,y-.032,z-L*.42,.05,.05,L*.5,.1,.016);k.l_('plast',0,y-.05,z-L*.68,.05,.1,.022,0,.008)
}

function verkan(k,v,a){   // stridsspetsen visas som en reservraket på sidan
 const id=val(v,'verkan').id,h=val(v,'holje').id,t=val(v,'tandare').id,g=val(v,'gang').id,x=-.108,y=a.y-.012,z=.21
 k.l_('svart',-.082,y,z,.016,.024,.12,0,.004);k.r('vit',x,y,z-.08,.021,.15);k.r('detalj',x,y,z-.02,.0222,.02)
 if(id==='spräng')k.kon('rod',x,y,z+.095,.021,.05,PI/2);if(id==='flak'){k.kula('massing',x,y,z+.075,.022);for(let i=0;i<5;i++){const u=i*PI*.4;k.kon('stal',x+cos(u)*.024,y+sin(u)*.024,z+.078,.0055,.018,0,u-PI/2,8)}}
 if(id==='kluster'||id==='brett'||id==='fyrkluster'){const n=id==='brett'?8:4,R=id==='fyrkluster'?.0145:id==='brett'?.0088:.011;for(let i=0;i<n;i++){const u=i*2*PI/n;k.kula('rod',x+cos(u)*.0145,y+sin(u)*.0145,z+.078,R)}if(id==='brett')k.kula('rod',x,y,z+.09,.012)}
 if(h==='studs')for(const q of [-.055,0,.05])k.ring('ljus',x,y,z+q,.0235,.0055);if(h==='ater')for(let i=0;i<5;i++)k.ring('stal',x,y,z-.065+i*.012,.0225,.003);if(h==='klister')for(let i=0;i<7;i++)k.kula('ljus',x+cos(i*2.4)*.021,y+sin(i*2.4)*.021,z-.06+i*.019,.0085)
 if(t==='tid'){k.t('vit',x-.024,y+.004,z,.017,.008);k.l_('plast',x-.029,y+.009,z,.002,.012,.003,0,.0005);k.l_('rod',x-.029,y+.004,z+.005,.002,.003,.01,0,.0005)}if(t==='hand'){k.t('stal',x,y+.04,z-.05,.0018,.05,0,'y');k.kula('ljus',x,y+.066,z-.05,.0055)}if(t==='nara')for(const q of [-1,1])k.kon('gul',x-.012,y+q*.02,z+.045,.008,.014,0,q>0?0:PI)
 // fenorna i bak visar framdrivningen
 const hj=g==='kryp'||g==='superkryp';if(hj)for(const q of [-.055,.045]){k.t('plast',x,y-.024,z+q,.016,.052);if(g==='superkryp')k.t('ljus',x,y-.024,z+q,.008,.056)}
 else for(let i=0;i<4;i++){const u=i*PI/2+PI/4,vr=g==='skruv'?.6:0;k._(lada(.003,.034,.04,.001),g==='turbo'?'ljus':'rod',x+cos(u)*.027,y+sin(u)*.027,z-.07,0,vr,u-PI/2)}
 if(g==='slo')k.kula('gul',x,y+.034,z-.02,.014);if(g==='smidig')for(const q of [-1,1])k.kula('vit',x+q*.009,y+.02,z+.05,.0075)
}
function pulsgang(k,v,a){const g=val(v,'gang').id,y=a.y,z=a.z-.03;if(g==='rak')return
 if(g==='smorgas'){k._(new T.SphereGeometry(.034,18,10),'detalj',0,y-.075,z,0,0,0,[1,.3,1.3]);k.ring('svart',0,y-.05,z,.006,.02)}
 if(g==='studs')for(const x of [-.062,.062])k.kula('rod',x,y,z,.021)
 if(g==='skruv'){for(let i=0;i<22;i++){const u=i*.62;k.kula('massing',cos(u)*.05,y+sin(u)*.05,z-.03+i*.0045,.0068)}}
 if(g==='slo'){k.kula('ljus',0,y+.0,z+.02,.052,1,1,.7);k.ring('stal',0,y,z+.02,.054,.007)}
 if(g==='bumerang')for(const q of [-1,1])k.l_('tra',q*.052,y+.025,z-.01,.085,.02,.028,0,.008,q*.75)
 if(g==='svav')for(let i=0;i<3;i++){const u=i*2*PI/3+PI/2;k.l_('stal',cos(u)*.05,y+sin(u)*.05,z,.007,.05,.012,0,.003,u-PI/2);k.kula('ljus',cos(u)*.078,y+sin(u)*.078,z,.0105)}
}

const PYNTA=[null,
 k=>{k.kula('gul',0,.026,0,.032,1,.8,1.25);k.kula('gul',0,.066,.018,.022);k.kon('gul',0,.038,-.044,.013,.026,-1.1);k.l_('rod',0,.064,.043,.02,.007,.018,0,.003);for(const x of [-.0135,.0135])k.kula('plast',x,.073,.034,.0042)},
 (k,a)=>{const R=a.x+.004;for(const s of [-1,1]){k.kula('vit',s*R,.032,.03,.017,.5,1,1);k.kula('plast',s*(R+.0065),.032,.034,.0085,.5,1,1);k.l_('rod',s*R,-.03,.06,.004,.03,.1,.12,.002);for(let i=0;i<5;i++){k.kon('vit',s*(R+.001),-.02,.022+i*.019,.0085,.022,PI,0,6);k.kon('vit',s*(R+.001),-.044,.03+i*.019,.0075,.018,0,0,6)}}},
 k=>{k.t('stal',0,.012,0,.003,.03,0,'y');k.ring('stal',0,.026,0,.005,.002);const g=new T.IcosahedronGeometry(.038,2);g.setIndex([...Array(g.attributes.position.count).keys()]);k._(g,'spegel',0,.066,0)},
 (k,a,d)=>{if(d)return;k.t('stal',0,.02,0,.0045,.04,0,'y');k.kula('rod',0,.044,0,.009);for(const s of [-1,1])k.l_('gul',s*.055,.042,0,.1,.004,.022,.35*s,.0018)},
 (k,a)=>{k.r('massing',0,-.004,-.02,.022,.04);for(const s of [-1,1])for(let i=0;i<7;i++){const t=i/6,u=t*1.7;k.kula('vit',s*(.02+sin(u)*.062),.004+(1-cos(u))*.062,0,.0155*(1-t*.82))}},
 k=>{k.l_('rod',0,.056,-.004,.024,.034,.062,0,.012);for(const x of [-.007,.007])for(const z of [-.024,.018])k.l_('rod',x,.024,z,.0095,.04,.011,0,.004);k.l_('rod',0,.084,.026,.018,.044,.02,.45,.008);k.l_('rod',0,.1,.042,.016,.017,.032,.25,.006);k.l_('gul',0,.073,-.002,.026,.005,.026,0,.002);k.l_('bla',0,.052,.026,.025,.026,.005,0,.002);k.l_('vit',0,.052,-.005,.0252,.008,.05,0,.002);k.l_('gul',0,.093,.013,.006,.034,.006,.45,.002)},
 k=>{for(const s of [-1,1]){k.kula('rod',s*.03,.034,0,.024,1.15,.85,.55);k.l_('rod',s*.017,.0,.0,.014,.045,.006,0,.003,s*.45)}k.kula('rod',0,.034,.004,.0125);},
 k=>{k.t('gul',0,.034,0,.034,.03,0,'y');k.t('stal',0,.051,0,.035,.004,0,'y');k.t('stal',0,.018,0,.035,.004,0,'y');k.t('rod',0,.034,0,.0345,.012,0,'y');k.l_('stal',.004,.056,.0,.009,.003,.022,0,.001);for(const [x,z] of [[-.016,.01],[.016,-.012],[-.006,-.02]])k.kula('ljus',x,.062,z,.0055)},
 k=>{for(const [x,y] of [[-.024,'bla'],[.024,'rod']]){k.t('svart',x,.008,0,.018,.014,0,'y');k.t(y,x,.026,0,.015,.026,0,'y');k.kula(y,x,.039,0,.015)}k.l_('svart',0,.003,0,.086,.008,.034,0,.003)}]
Y.spegel=[1,.06,0,0];C.spegel='#eef4ff'
const pyntPlats=(v,a)=>vilken(v,'pynt')===2?[0,vem(v)==='raket'?.075:.052,a.z-.12]:[0,a.skena[0]+(vem(v)==='raket'?-.012:-.014)-(a.skena[0]-a.y)*.16,a.z-.045]

// ---------------------------------------------------------------- materialen: mönstret målas efter vapnets egna mått, i skuggaren
const MGLSL=`uniform vec3 f2;uniform int mo;varying vec4 vY;varying vec3 vO;
float hs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float br(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`
const MKOD=`float extraLjus=0.;if(vY.z>.5&&mo>0){float k=0.;vec3 q=vO;
 if(mo==1){float n=br(q*vec3(30.,34.,22.)+3.),m=br(q*vec3(26.,30.,18.)+19.);k=step(.56,n);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45,step(.58,m));}
 if(mo==2)k=step(.45,sin(q.z*95.+q.y*45.+br(q*36.)*5.)*.5+.5-abs(q.y-.05)*2.5);
 if(mo==3)k=step(.5,fract((q.z+q.y*.9)*17.));
 if(mo==4)k=mod(floor(q.z*45.)+floor(q.y*45.),2.);
 if(mo==5){float a=1.;vec2 g=vec2(q.z*38.,q.y*38.),b=floor(g);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 c=b+vec2(x,y);float h=hs(vec3(c,1.));a=min(a,length(g-c-.5-(vec2(h,hs(vec3(c,2.)))-.5)*.7)+br(vec3(g*2.4,3.))*.22);}k=step(a,.42)*step(.2,a);diffuseColor.rgb*=a<.2?.72:1.;}
 if(mo==6){float h=q.y*13.-.15+q.z*2.2+(br(vec3(q.z*42.,q.y*17.,1.))-.5)*1.5;k=step(h,.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.32,.02),step(h,.85));}
 if(mo==7){vec2 g=vec2(q.z*34.,q.y*34.);g.x+=mod(floor(g.y),2.)*.5;k=step(length(fract(g)-.5),.3);}
 if(mo==8){vec3 r=clamp(abs(mod(q.z*11.+q.y*5.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);diffuseColor.rgb=r*r*.9+.03;}
 if(mo==9){float n=br(q*16.),m=br(q*34.+7.);vec3 w=mix(vec3(.012,.01,.05),vec3(.2,.03,.36),smoothstep(.35,.8,n));w=mix(w,f2*.7,smoothstep(.55,.85,m)*.6);vec3 g=q*150.;float s=step(.965,hs(floor(g)))*step(length(fract(g)-.5),.42);diffuseColor.rgb=w+s;extraLjus=s*.8+.25;}
 diffuseColor.rgb=mix(diffuseColor.rgb,f2,k);}`
const mater=new Map()
function material(v,fin){
 const de=vilken(v,'detalj'),mo=vilken(v,'monster'),id=de+'.'+mo+(fin?'f':'');if(mater.has(id))return mater.get(id)
 const m=fin?new T.MeshStandardMaterial({vertexColors:true}):new T.MeshLambertMaterial({vertexColors:true}),u={f2:{value:new T.Color(FARGER[de][1])},mo:{value:mo}}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
  s.vertexShader='attribute vec4 yta;varying vec4 vY;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvY=yta;vO=position;')
  s.fragmentShader=MGLSL+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+MKOD).replace('#include <roughnessmap_fragment>','float roughnessFactor=vY.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vY.x;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(vY.w+extraLjus);')}
 m.customProgramCacheKey=()=>'vapenmodell'+(fin?1:0);mater.set(id,m);return m
}

// ---------------------------------------------------------------- hela vapnet
const GOR={stomme:(k,v,a,s)=>STOMME[s](k,a),laddning,pipa,magasin,avtryck,sikte,kolv,verkan,gang:(k,v,a,s)=>{if(s==='puls')pulsgang(k,v,a)}}
export const HARMODELL=['stomme','laddning','pipa','magasin','verkan','avtryck','sikte','kolv','pynt']   // de platser som syns som egna delar
// var varje plats sitter, för kameran och prickarna i smedjan
export function fasten(v){const a=fast(v),l=pipL(v),s=vem(v),k=val(v,'storlek').k,p=pyntPlats(v,a),o={stomme:[0,a.y,.02],laddning:[-a.x-.03,a.y+.01,.03],pipa:[0,a.y,a.z+l*.55],magasin:s==='strale'?[0,.06,-.05]:vilken(v,'magasin')===2?[0,.05,.12]:vilken(v,'magasin')===1?[a.x+.02,.05,.03]:[0,a.mag[0]-.06,a.mag[1]],avtryck:[a.x,a.av[0],a.av[1]-.03],sikte:[0,a.skena[0]+.045,a.skena[1]],kolv:[0,a.kolv[0]-.02,a.kolv[1]-.12],verkan:[-.11,a.y,.24],gang:s==='puls'?[0,a.y,a.z-.03]:[-.11,a.y,.13],holje:[-.11,a.y,.18],tandare:[-.11,a.y+.03,.2],pynt:[p[0],p[1]+.03,p[2]]}
 for(const i in o)o[i]=o[i].map(q=>q*k);return o}
// fin = blanka material (smedjan), delat = ett nät per plats så att delarna kan flyttas var för sig. Det som snurrar ligger alltid för sig i userData.snurr
export function byggModell(kod,{fin=false,delat=false}={}){
 const v=avkoda(kod),a=fast(v),s=vem(v),fa=FARGER[vilken(v,'farg')],de=FARGER[vilken(v,'detalj')],f=[fa[1],de[1],rakna(kod).c,fa[2],de[2]],m=material(v,fin),g=new T.Group()
 const nat=(k,namn)=>{if(!k.l.length)return null;const o=new T.Mesh(k.klar(),m);o.castShadow=true;o.frustumCulled=false;o.name=namn||'';o.userData.hem=o.position.clone();g.add(o);return o}
 const gat=val(v,'pipa').id==='gatling',hela=new Klossar(f)
 for(const p of platser(v)){const id=p.id,gor=GOR[id];if(!gor)continue
  if(id==='pipa'&&gat){const k=new Klossar(f);pipa(k,v,a,s,0);const o=nat(k,'pipa');o.position.y=a.y;o.userData.hem.copy(o.position);g.userData.snurr=o;continue}
  const k=delat?new Klossar(f):hela;gor(k,v,a,s);if(delat)nat(k,id)}
 if(!delat)nat(hela)
 const pn=vilken(v,'pynt');if(pn){const k=new Klossar(f);PYNTA[pn](k,a);const o=nat(k,'pynt');o.position.set(...pyntPlats(v,a));o.userData.hem.copy(o.position);if(pn===3||pn===4)g.userData.pynt=o}
 g.scale.setScalar(val(v,'storlek').k);g.userData.mynning=mynningen(v);g.userData.hojd=a.y*val(v,'storlek').k;g.userData.kasta=()=>g.traverse(o=>o.geometry?.dispose());return g
}
