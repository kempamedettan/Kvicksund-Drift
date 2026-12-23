// Fyren (Filip): kör kapitlen. Rummen, minnena och bilden hämtas först när man öppnar en dörr, så att spelet startar lika snabbt som förut.
import {VAL} from './fyrbas.js'
import {kor,rot} from './fyrkor.js'
import {STEG,MINNEN} from './fyrstat.js'
import {knapp} from './fyrrum.js'
import {bok} from './fyrjournal.js'
import {intro,vemar,VEM} from './fyrintro.js'
import {visa,stang} from './sixtenpussel.js'
import {CSS as TYPSNITT} from './fyrtyp.js'
import {kaj} from './fyrkaj.js'
import {verkstad} from './fyrverkstad.js'
import {museum} from './fyrmuseum.js'
import {bathus} from './fyrbathus.js'
import {kontor} from './fyrkontor.js'
import {arkiv} from './fyrarkiv.js'
import {rum12} from './fyrrum12.js'
import {katt} from './fyrkatt.js'
import {slut} from './fyrslut.js'
import {rask} from './fyrrask.js'
import {tora} from './fyrtora.js'
import {josef} from './fyrjosef.js'
import {sterner} from './fyrsterner.js'
import {notarie} from './fyrnotarie.js'
import {ingrid} from './fyringrid.js'
import {elof} from './fyrelof.js'
const MIN={rask,tora,josef,sterner,notarie,ingrid,elof},BLEK=[0,.15,.3,.45,.6,.8,1]
// steget: [rummet, läget]
const SCEN={signe:[kaj,'mot'],arvid:[verkstad,'mot'],arvid2:[verkstad,'efter'],majken:[museum,'mot'],majken2:[museum,'efter'],ragnar:[bathus,'mot'],ragnar2:[bathus,'efter'],henrik:[kontor,'mot'],henrik2:[kontor,'efter'],ulla:[arkiv,'mot'],ulla2:[arkiv,'efter'],vera:[rum12,'mot'],vera2:[rum12,'efter'],katt:[katt,'mot'],katt2:[katt,'efter'],slut:[slut,'mot']}
const RUM={signe:kaj,arvid:verkstad,majken:museum,ragnar:bathus,henrik:kontor,ulla:arkiv,vera:rum12}
let typ=null
const typsnitt=()=>typ||(typ=(async()=>{const s=document.createElement('style');s.textContent=TYPSNITT;document.head.append(s);await Promise.race([Promise.all([...['Caveat','Homemade Apple','La Belle Aurore','Cedarville Cursive','IM Fell DW Pica'].map(f=>`48px "${f}"`),'italic 48px "IM Fell DW Pica"'].map(f=>document.fonts.load(f,'åäöÅÄÖabc'))),new Promise(r=>setTimeout(r,4000))])})())
export async function spela(k,q,{efter,bakom}){
 await typsnitt();rot().style.setProperty('--stor',VAL.stor)
 const minne=(id,o,klar)=>{const i=MINNEN.indexOf(id);vemar(VEM[id],()=>{bakom();kor(MIN[id],{nr:i+1,blek:BLEK[i],...o,klar})})}
 // ett minne till, från journalen
 if(k.startsWith('m_')){const id=k.slice(2);return new Promise(r=>minne(id,{},m=>{if(m.fardig&&((m.sett||0)>=.5||id==='elof'))q.framling(id);if(m.fardig&&id==='elof'&&m.svar===1)q.satt('signe','sagt');r({nytt:m.fardig&&q.d.bel})}))}
 // hälsa på någon man redan har träffat
 const s=q.d.steg,mitt=s===k||s.replace(/2$/,'')===k||STEG[STEG.indexOf(s)-1]===k&&s.startsWith('m_')||k==='signe'&&s==='slut'
 if(!mitt){return new Promise(r=>{kor(RUM[k],{q,rum:1,lage:s==='klar'?'epilog':'kvar',efter:s==='klar'?efter(k):[],klar:()=>r(null)});bakom()})}
 if(s==='signe'&&!q.d.intro){await new Promise(r=>intro(()=>{q.d.intro=1;q.spara();r()}))}
 return new Promise(r=>{let nytt=false,nyss=null
  const nasta=()=>{const s=q.d.steg
   if(s.startsWith('m_')){const id=s.slice(2);return minne(id,{q},m=>{if(!m.fardig)return r({nytt,nyss});if(!q.d.klara.includes(id))q.d.klara.push(id);if((m.sett||0)>=.5||id==='elof')q.framling(id);if(id==='elof'&&m.svar===1)q.satt('signe','sagt');nytt=true;nyss=s;q.till(STEG[STEG.indexOf(s)+1]);nasta()})}
   kor(SCEN[s][0],{q,rum:1,lage:SCEN[s][1],klar:m=>{if(!m.fardig)return r({nytt,nyss});nytt=true;nyss=s;const n=m.nasta;q.till(n);if(n.startsWith('m_')||n===STEG[STEG.indexOf(s)+1]&&/2$/.test(n))nasta();else r({nytt,nyss})}});bakom()}
  nasta()})}
// journalen ute i världen, i samma ram som Sixtens anteckningsbok
export async function varldsbok(q,o){await typsnitt();const a=visa('fyrbok','<div class="fyrram"></div>','fyrark');a.querySelector('.x').onclick=()=>stang();const d=a.querySelector('.fyrram')
 bok(d,q,()=>stang(),{minne:k=>{stang();o.minne(k)},under(b){const u=document.createElement('div');u.className='under';if(o.titel){const t=document.createElement('p');t.className='mal';t.textContent='Titel: '+o.titel;b.append(t)}const svar=document.createElement('p');svar.className='mal';svar.setAttribute('aria-live','polite')
  if(o.vag){u.append(knapp('Ge mig ett tips',()=>{svar.textContent=o.tips()}),knapp('Visa vägen på kartan',()=>{stang();o.vag()}))}
  if(o.klar){const n=knapp('Spela om hela berättelsen',()=>{if(!n.sakert){n.sakert=1;n.textContent='Säkert? Fynden finns kvar. Tryck igen';return}stang();o.om()});u.append(n)}
  b.append(u,svar)}})}
