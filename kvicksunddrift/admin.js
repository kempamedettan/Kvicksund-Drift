// Oskar 0.246: adminläget. Slås på och av med ett klick på batteriet uppe till höger på telefonen (.bat i world.js).
// Läget ger: Teleportera i kartan och Enter i fågelvyn (game.js), Dag och Natt i Väder-appen
// (vader.js) och Ställ klockan i Kalendern (world.js). Det sparas inte, så det är av igen när sidan laddas om.
// Klockan (KVT.skjut) är gemensam: värden skickar den med rummets inställningar (ti i world.js), och en gäst ber värden ändra den.
import {stall,speltid} from './kalender.js'
let hooked=false
const lyssna=()=>{const x=globalThis.KVM?.x;if(hooked||!x?.on)return;hooked=true
 x.on(d=>{if(d?.k!=='klocka'||globalThis.KVM?.isGuest)return;const v=+d.text;if(!Number.isFinite(v)||Math.abs(v)>1e14)return   // bara värden ändrar, de andra får tiden av värden
  KVT.skjut=v;globalThis.KVnote?.(d.name+' ställde klockan')})}
export const ADMIN={on:false,
 klocka(dag,h,m){if(!ADMIN.on)return
  dag??=(speltid().dygn+4)%7                         // utan dag: i dag
  const v=stall(dag,h,m),x=globalThis.KVM?.x
  if(globalThis.KVM?.isGuest){if(!x?.send('*','klocka',String(v))){globalThis.KVnote?.('Kunde inte ställa klockan');return}}
  KVT.skjut=v;globalThis.KVnote?.('Klockan är '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'))}}
globalThis.KVADMIN=ADMIN
const vanta=setInterval(()=>{lyssna();if(hooked)clearInterval(vanta)},1000)
addEventListener('click',e=>{if(!e.target?.closest?.('#kvp .bat'))return;e.preventDefault();e.stopPropagation();ADMIN.on=!ADMIN.on;globalThis.KVnote?.(ADMIN.on?'Admin på':'Admin av')},true)
