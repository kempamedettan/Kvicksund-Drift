// William 0.154: den personliga bilen. Man börjar till fots. Micke är mekanikern man ringer i telefonen: hen kör fram bilen på
// närmaste väg, kliver ur och går därifrån. Vilken bil det är väljer man i garaget (platser.js bygger det, game.js öppnar det).
// P.lost: false = bilen står ute någonstans, 'hemma' = den står i garaget, true = någon har snott den (kostar A.pris).
const FART=15,KLADER=['#e08a1e','#27405e','#22262a','#1c3f7a',null,'0.1','181.86.1.1.0']
let A=null,P=null,k=null,fig=null   // k: leveransen {pts,s,hela,v,steg,t}
const mun={g:null,prat:2.15}
const hyp=Math.hypot,sag=t=>{mun.g=fig?.g;if(mun.g)globalThis.KVspeak?.(mun,t,4200)}
// Kevin 0.183: kör jag en annan spelares bil (P.fram) är det ändå min egen bil Micke pratar om
const snodd=()=>(P.fram?P.fram.lost:P.lost)===true
function status(){
 if(k?.steg==='kor')return 'På väg med bilen · '+Math.max(10,Math.round((k.hela-k.s)/10)*10)+' m kvar'
 if(snodd())return 'Din bil är snodd · en ny kostar '+A.pris+' kr'
 if(P.lost)return A.ute()?'Din bil står kvar där du lämnade den':'Din bil står i garaget'
 if(P.loan?.ride)return 'Mekaniker'
 if(!P.park&&!P.loan&&!P.fram)return 'Du sitter i din bil'
 return 'Mekaniker'
}
// punkten s meter in på rutten
function punkt(s){
 const L=k.pts;let i=1
 for(;i<L.length-1&&s>k.m[i];i++);
 const [x,z]=L[i-1],[u,v]=L[i],l=k.m[i]-k.m[i-1]||1,t=Math.max(0,Math.min(1,(s-k.m[i-1])/l))
 return [x+(u-x)*t,z+(v-z)*t]
}
function stall(s){
 const [x,z]=punkt(s),[u,v]=punkt(Math.min(k.hela,s+5)),[g,h]=punkt(Math.max(0,s-3)),a=Math.atan2(v-h,u-g),q=A.vag(x,z),b=(q?.s.w||6)/2
 const ut=Math.min(1.7,b*.5)+(Math.max(0,b-1.1)-Math.min(1.7,b*.5))*Math.max(0,1-(k.hela-s)/16)   // högra körfältet, och in mot kanten på slutet
 return {x:x-Math.sin(a)*ut,z:z+Math.cos(a)*ut,a,roadId:q&&q.dist<9?q.s.id:-1}
}
function ring(){
 if(k?.steg==='kor')return 'Lugn, jag är på väg!'
 const nej=A.upptagen();if(nej)return nej
 if(!P.park)return P.loan||P.fram||P.small?'Kliv ur det du kör först, så kommer jag med din bil.':'Du sitter ju i bilen!'
 if(!P.lost&&!P.loan&&!P.fram&&!P.park.gone&&hyp(P.park.x-P.x,P.park.z-P.z)<35)return 'Den står ju precis där borta!'
 if(snodd()&&A.kr()<A.pris)return 'Någon har snott din bil. En ny kostar '+A.pris+' kr, och så mycket har du inte.'
 const v=A.vag(P.x,P.z);if(!v||v.dist>120)return 'Dit kan jag inte köra. Gå till en väg och ring igen.'
 let bast=null
 for(let i=0;i<10;i++){   // en väg en bit bort, helst dit man inte tittar
  const b=P.a+Math.PI+(i%2?-1:1)*i*.34,r=i<5?150:95,q=A.vag(P.x+Math.cos(b)*r,P.z+Math.sin(b)*r);if(!q||q.dist>60)continue
  const n=A.nav.path(q.x,q.z,v.x,v.z);if(!n||n.len<45||n.len>480||n.pts.length<2)continue
  if(!bast||Math.abs(n.len-160)<Math.abs(bast.len-160))bast=n
  if(bast.len<240)break}
 const pts=bast?bast.pts.map(p=>[p[0],p[1]]):[[v.x-Math.cos(v.a)*30,v.z-Math.sin(v.a)*30],[v.x,v.z]]
 if(hyp(pts.at(-1)[0]-v.x,pts.at(-1)[1]-v.z)>1)pts.push([v.x,v.z])
 const m=[0];for(let i=1;i<pts.length;i++)m.push(m[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 const ny=snodd();A.hamta(ny?A.pris:0)
 k={pts,m,hela:m.at(-1),s:0,v:8,steg:'kor',t:0,vanta:0}
 P.park={...stall(0),level:0,under:false,far:0};k.bil=P.park
 return ny?'Jag har fixat fram en ny åt dig. Kommer om en stund!':'Självklart! Jag hämtar bilen och kör fram den. Stanna där du är.'
}
function ben(x,f=fig){for(const [h,kn,q] of f.legs){h.rotation.x=x===null?-1.42:Math.sin(x+(q>0?0:Math.PI))*.5;kn.rotation.x=x===null?1.3:Math.max(0,Math.sin(x+(q>0?0:Math.PI)+1.2))*.55}
 for(const [arm,q] of f.arms)arm.rotation.x=x===null?-1:Math.sin(x+(q>0?Math.PI:0))*.4}
function tick(dt){
 if(!k)return
 if(!fig&&globalThis.KVrider){fig=globalThis.KVrider();fig.dress(KLADER)}
 if(k.steg==='kor'){
  if(P.park!==k.bil){k=null;if(fig)fig.g.visible=false;return}   // man tog bilen eller något annat medan hen körde
  const b=k.bil,kvar=k.hela-k.s,fram=hyp(P.x-b.x-Math.cos(b.a)*5,P.z-b.z-Math.sin(b.a)*5)<4.2
  const vill=fram?0:Math.min(FART,Math.sqrt(2*3.4*Math.max(0,kvar))+.35)
  k.v+=Math.max(-14*dt,Math.min(4*dt,vill-k.v));k.v=Math.max(0,k.v);k.s=Math.min(k.hela,k.s+k.v*dt);k.vanta=fram?k.vanta+dt:0
  Object.assign(b,stall(k.s));b.level=A.level(b)
  const h=A.hojd(b),nara=hyp(P.x-b.x,P.z-b.z)<200
  if(fig){fig.g.visible=nara;fig.g.scale.setScalar(.9);fig.g.position.set(b.x+Math.sin(b.a)*.38-Math.cos(b.a)*.15,h-.3,b.z-Math.cos(b.a)*.38-Math.sin(b.a)*.15);fig.g.rotation.y=Math.PI/2-b.a;ben(null)}
  if(kvar<.4||k.vanta>1.2){k.steg='ut';k.t=0;A.notify('Micke är här med bilen',3);A.sparad()
   const L=k.pts,x=b.x+Math.sin(b.a)*1.75,z=b.z-Math.cos(b.a)*1.75
   Object.assign(k,{x,z,g:b.a+Math.PI,sagt:false})}
  return}
 // framme: ställer sig vid förardörren, säger något och går tillbaka längs vägen
 k.t+=dt;if(!fig){k=null;return}
 fig.g.scale.setScalar(1)
 if(k.t<3.4){if(!k.sagt){k.sagt=true;sag(['Här är bilen. Nytvättad!','Varsågod! Kör försiktigt nu.','Här har du den. Jag går hem.','Tanken är full. Repa den inte!'][Math.random()*4|0])}
  ben(0);for(const [h,kn] of fig.legs)h.rotation.x=kn.rotation.x=0
  fig.g.rotation.y=Math.atan2(P.x-k.x,P.z-k.z)}
 else{k.x+=Math.cos(k.g)*1.5*dt;k.z+=Math.sin(k.g)*1.5*dt;fig.g.rotation.y=Math.PI/2-k.g;ben(k.t*7)}
 fig.g.visible=true;fig.g.position.set(k.x,globalThis.KVfoot?.(k.x,k.z)??0,k.z)
 if(k.t>26||hyp(P.x-k.x,P.z-k.z)>90){fig.g.visible=false;k=null}
}
// Kevin 0.156: andra spelares Micke. lage() skickas med spelarens läge (mk i world.js), visa() ritar hen hos de andra
// läge 0 = kör bilen, 1 = står och pratar, 2 = går hem
const r2=v=>Math.round(v*100)/100
function lage(){if(!k||!fig)return 0
 if(k.steg==='kor')return [r2(k.bil.x),r2(k.bil.z),r2(k.bil.a),0,r2(k.v)]
 return [r2(k.x),r2(k.z),r2(k.t<3.4?fig.g.rotation.y:Math.PI/2-k.g),k.t<3.4?1:2,0]}
function visa(o,m,bil,dt){
 if(!m){if(o.mek)o.mek.g.visible=false;o.mekL=0;return}
 if(!o.mek){if(!globalThis.KVrider)return;o.mek=globalThis.KVrider();o.mek.dress(KLADER);o.mekMun={g:o.mek.g,prat:2.15}}
 const f=o.mek,g=f.g;g.visible=true
 if(m[3]===0){const a=m[2];g.scale.setScalar(.9);g.position.set(bil.x+Math.sin(a)*.38-Math.cos(a)*.15,A.hojd({x:bil.x,z:bil.z,a,roadId:-1,level:0})-.3,bil.z-Math.cos(a)*.38-Math.sin(a)*.15);g.rotation.y=Math.PI/2-a;ben(null,f);o.mekL=m;return}
 g.scale.setScalar(1);const nu=o.mekL&&o.mekL[3]?1-Math.exp(-dt*10):1
 g.position.x+=(m[0]-g.position.x)*nu;g.position.z+=(m[1]-g.position.z)*nu;g.position.y=globalThis.KVfoot?.(g.position.x,g.position.z)??0
 g.rotation.y=m[2];o.mekT=(o.mekT||0)+dt
 if(m[3]===2)ben(o.mekT*7,f);else{ben(0,f);for(const [h,kn] of f.legs)h.rotation.x=kn.rotation.x=0}
 o.mekL=m
}
export const MEK={init(a){A=a;P=a.P;globalThis.KVMEK={lage,visa,ring,status,garage:a.garage,get pa(){return k?.steg==='kor'}}},tick}
