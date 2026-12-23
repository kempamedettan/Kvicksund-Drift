// Egna motorljud: Tjuren V12 (Filip 1.42, v12-ljud.js) och Horisont GT (Filip 0.189, rb26-ljud.js). game.js (audio) anropar v12(S,…) varje bildruta.
// Går ljudmotorn inte att starta (gammal webbläsare) spelas spelets vanliga motorljud i stället, med siffrorna i ENGINES.
// use = E.v12 i ENGINES: true är Tjurens V12, 'rb26' är Horisontens raka sexa. S.motorer = de ljud som har startats, S.v12 = det som låter nu.
// Höj LJUDV när en ljudfil ändras. Filerna hämtas först när man sätter sig i bilen, så Ctrl+F5 räcker inte: utan ny adress spelas den gamla i upp till tio minuter
const LJUDV='0.191'
const SORT={v12:['v12-ljud.js','tjuren-v12',.48,.9],rb26:['rb26-ljud.js','horisont-rb26',.24,1.2]}   // fil, namn, volym, extra volym på tomgång
// stopp: 0 = inget, 1 = sladd, 2 = W + S (burnout). Då slår motorn i varvstoppet (red) och smäller
export function v12(S,use,rpm,load,gear,vol,stopp=0,red=8000){
 const T=S.ac.currentTime,typ=use===true?'v12':use
 if(use&&S.v12?.typ!==typ){
  if(S.v12?.node)stilla(S.v12,T)   // bytte bil: den förra motorn tystnar
  S.motorer??={};S.v12=S.motorer[typ]
  if(!S.v12){const V=S.v12=S.motorer[typ]={typ,node:null,gear:0,fel:!S.ac.audioWorklet}
   if(S.ac.audioWorklet)S.ac.audioWorklet.addModule(new URL('./'+SORT[typ][0]+'?v='+LJUDV,import.meta.url)).then(()=>{
    const n=new AudioWorkletNode(S.ac,SORT[typ][1],{numberOfInputs:0,outputChannelCount:[2]}),g=S.ac.createGain();g.gain.value=0
    n.connect(g).connect(S.cabin);V.node=n;V.gain=g}).catch(e=>{V.fel=true;console.warn('V12-ljudet gick inte att starta',e)})}
 }
 const V=S.v12;if(!V?.node)return !!use&&!!V&&!V.fel   // Filip 0.161: tyst medan ljudet laddas, i stället för det vanliga motorljudet
 const p=V.node.parameters,[,,VOL,TOM]=SORT[V.typ]
 if(use){p.get('rpm').setTargetAtTime(rpm,T,.012);p.get('load').setTargetAtTime(load,T,.01);if(gear!==V.gear){V.node.port.postMessage({gear,force:load>.5?.8:1});V.gear=gear}
  if(stopp)V.stT=T+.18;const lage=stopp||(T<(V.stT||0)?V.lage||0:0);if(lage!==V.lage){V.node.port.postMessage({lage,red});V.lage=lage}}   // en kort stund kvar, så att det inte hackar när däcken får fäste ett ögonblick
 V.gain.gain.setTargetAtTime(use?vol*VOL*(1+TOM*Math.max(0,Math.min(1,(2500-rpm)/1500))):0,T,.04)
 // stängs av helt en stund efter att man klivit ur, så att det inte kostar något i de andra bilarna
 if(use&&vol>0)V.off=T+1;const on=T<(V.off||0)?1:0;if(on!==V.on){p.get('on').setValueAtTime(on,T);V.on=on}
 return !!use
}
function stilla(V,T){V.gain.gain.setTargetAtTime(0,T,.03);V.node.parameters.get('on').setValueAtTime(0,T+.2);V.on=0;V.off=0}
