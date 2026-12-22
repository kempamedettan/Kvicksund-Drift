// William 0.182: reglerna för fisket. Hela texten finns i FISKEREGLER.md. Varje fisk i ARTER och LEG (fiske.js) kontrolleras när spelet
// startar. En fisk som bryter mot reglerna är inte med i spelet, och konsolen (F12) talar om vad som är fel.
export const REGLER={
 kr:[20,60],          // priset för brons
 vanlig:[5,30],       // hur ofta den nappar
 varde:[380,600],     // kr gånger vanlig: en dyr fisk måste vara ovanlig
 kg:[.01,15],v:[1,6],t:[.4,3],amp:[.3,.85],
 leg:{kr:500,kg:[10,35],v:[4,5.5],t:[.5,1.5],amp:[.65,.8]}}
const mellan=(v,[a,b])=>typeof v==='number'&&v>=a&&v<=b,par=(l,g)=>Array.isArray(l)&&l.length===2&&l[0]<l[1]&&l.every(v=>mellan(v,g))
export function fel(id,o,{VAR,bild,leg=false,platser=[]}){
 const R=REGLER,L=leg?R.leg:R,f=[]
 if(!/^[a-z]+$/.test(id))f.push('id får bara ha små bokstäver a–z')
 if(!o.n)f.push('n (namnet) saknas')
 if(!bild(id))f.push('bilden saknas i ART i fiskbild.js')
 if(leg?o.kr!==L.kr:!mellan(o.kr,R.kr))f.push('kr ska vara '+(leg?L.kr:R.kr.join('–')))
 if(!par(o.kg,L.kg))f.push('kg ska vara [minst, störst] inom '+L.kg.join('–'))
 if(!mellan(o.v,L.v))f.push('v ska vara '+L.v.join('–'))
 if(!par(o.t,L.t))f.push('t ska vara [kortast, längst] inom '+L.t.join('–'))
 if(!mellan(o.amp,L.amp))f.push('amp ska vara '+L.amp.join('–'))
 if(leg){
  if(!o.led)f.push('led (ledtråden i Fiskopedia) saknas')
  if(platser.filter(p=>p===id).length!==1)f.push('ska ha exakt en egen plats i LEGPLATS')
 }else{
  if(!o.om)f.push('om (texten i Fiskopedia) saknas')
  if(!mellan(o.vanlig,R.vanlig))f.push('vanlig ska vara '+R.vanlig.join('–'))
  if(!mellan(o.kr*o.vanlig,R.varde))f.push('kr × vanlig är '+o.kr*o.vanlig+', ska vara '+R.varde.join('–'))
  if(!Array.isArray(o.var)||!o.var.length||o.var.some(z=>!VAR[z]))f.push('var ska vara vatten som finns i VAR: '+Object.keys(VAR).join(', '))
  else if(o.var.includes('allt')&&o.var.length>1)f.push('"allt" ska stå ensamt i var')
 }
 return f}
export function granska({ARTER,LEG,VAR,LEGPLATS,bild}){
 const ut=[],platser=LEGPLATS.map(p=>p[0])
 for(const [lista,leg] of [[ARTER,false],[LEG,true]])for(const id of Object.keys(lista)){const f=LEG[id]&&!leg?['samma id finns i LEG']:fel(id,lista[id],{VAR,bild,leg,platser});if(f.length){ut.push(id+': '+f.join('; '));delete lista[id]}}
 for(const u of ut)console.error('Fiskeregler: '+u+' (se FISKEREGLER.md)')
 return ut}
