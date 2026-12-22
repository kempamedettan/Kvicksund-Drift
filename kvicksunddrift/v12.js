// Tjuren V12 (Filip 1.42): kopplar in motorljudet i v12-ljud.js. game.js (audio) anropar v12(S,…) varje bildruta när man sitter i Tjuren.
// Går ljudmotorn inte att starta (gammal webbläsare) spelas spelets vanliga motorljud i stället, med siffrorna i ENGINES.
const VOL=.48
export function v12(S,use,rpm,load,gear,vol){
 const T=S.ac.currentTime
 if(use&&!S.v12){
  S.v12={node:null,gear:0,fel:!S.ac.audioWorklet}
  if(S.ac.audioWorklet)S.ac.audioWorklet.addModule(new URL('./v12-ljud.js',import.meta.url)).then(()=>{
   const n=new AudioWorkletNode(S.ac,'tjuren-v12',{numberOfInputs:0,outputChannelCount:[2]}),g=S.ac.createGain();g.gain.value=0
   n.connect(g).connect(S.cabin);S.v12.node=n;S.v12.gain=g}).catch(e=>{S.v12.fel=true;console.warn('V12-ljudet gick inte att starta',e)})
 }
 const V=S.v12;if(!V?.node)return !!use&&!!V&&!V.fel   // Filip 0.161: tyst medan ljudet laddas, i stället för det vanliga motorljudet
 const p=V.node.parameters
 if(use){p.get('rpm').setTargetAtTime(rpm,T,.012);p.get('load').setTargetAtTime(load,T,.01);if(gear!==V.gear){V.node.port.postMessage({gear,force:load>.5?.8:1});V.gear=gear}}
 V.gain.gain.setTargetAtTime(use?vol*VOL*(1+.9*Math.max(0,Math.min(1,(2500-rpm)/1500))):0,T,.04)
 // stängs av helt en stund efter att man klivit ur, så att det inte kostar något i de andra bilarna
 if(use&&vol>0)V.off=T+1;const on=T<(V.off||0)?1:0;if(on!==V.on){p.get('on').setValueAtTime(on,T);V.on=on}
 return use
}
