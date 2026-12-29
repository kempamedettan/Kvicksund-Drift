// Oskar: Google-kontot. Framstegen sparas i molnet (moln.js) och följer med till andra datorer och mobiler. Vad som följer med står i kontolagg.js.
// kvd.konto = {uid,nr,h,osp}: vilken sparning den här enheten bygger på, ett kontrolltal på det som senast sparades, och om något har hänt som inte kom upp.
import {packa,laggOchLaddaOm} from './kontolagg.js'
import {FIREBASE,firebaseMoln,latsasMoln} from './moln.js'
const TAKT=60000,MAXBYTE=900000   // hur ofta det sparas, och Firestores gräns för en sparning
const prov=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&new URLSearchParams(location.search).get('molntest')
const las=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},satt=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
let ENHET=las('kvd.konto.enhet');if(typeof ENHET!=='string')satt('kvd.konto.enhet',ENHET=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>(b%36).toString(36)).join(''))
const meta=()=>las('kvd.konto'),hash=o=>{let h=5381;for(const k in o)if(k!=='kvd.plats'&&k!=='kvd.flak')for(const c of k+'='+o[k]+';')h=(h*33^c.codePointAt(0))>>>0;return h}   // var man står räknas inte som en ändring
let A={},M=null,vem=null,klar=false,paus=false,sista='',slutaFolja=null,rot=null,lage='',klick=false,fragar=false,kollar=null,senast=0

// ---------------------------------------------------------------- spara
const las_=f=>navigator.locks?navigator.locks.request('kvd-konto',f):f()   // två flikar i samma webbläsare turas om
async function spara(tvinga){
 if(!vem||!klar||paus)return false
 return las_(async()=>{
  const m=meta(),o=packa(),h=hash(o);if(!m||m.uid!==vem?.uid)return false;if(!tvinga&&h===m.h)return true
  const data=JSON.stringify(o);if(new TextEncoder().encode(data).length>MAXBYTE){visa('Sparningen är för stor för kontot. Den finns kvar här på enheten.');return false}
  try{const nr=await M.skriv(m.uid,m.nr,{enhet:ENHET,data});if(nr==null){tagen();return false}
   satt('kvd.konto',{uid:m.uid,nr,h});senast=Date.now();visa();return true
  }catch(e){satt('kvd.konto',{...m,osp:1});visa('Kunde inte spara på kontot just nu. Spelet försöker igen om en stund.');return false}})
}
function tick(){const m=meta();if(m&&(!klar||paus)&&!fragar&&!kollar&&!m.osp&&hash(packa())!==m.h)satt('kvd.konto',{...m,osp:1});spara()}   // spelat utan inloggning eller kontakt: kom ihåg att det finns något osparat

// ---------------------------------------------------------------- vilken sparning gäller?
const FRAMSTEG=['xp','ach','jobb','hus','byggen','ritningar','kopta','fiske','gymreps','merch','hampus','race','record','drift','racetid','tj','sixten4','radar56','varv','tvarv','mail']
const tom=o=>!FRAMSTEG.some(k=>/[1-9]|true|\["|\[\{/.test((o['kvd.'+k]||'').replace(/"(v":\d+|lv":1\b)/g,'')))&&!(+o['kvd.pengar']>1500)   // versionsnummer, nollor och tomma listor skrivs redan när spelet startar
const tolka=d=>{try{const o=JSON.parse(d.data);return o&&typeof o==='object'?o:null}catch{return null}}
function reserv(o){if(!tom(o))satt('kvd.konto.reserv',{tid:Date.now(),o})}   // den som valdes bort finns kvar på enheten
function hamta(d){   // lägg in kontots sparning och ladda om
 const o=tolka(d);if(!o){visa('Sparningen på kontot gick inte att läsa. Inget har ändrats.');return}
 const gor=()=>{reserv(packa());laggOchLaddaOm(o,{uid:vem.uid,nr:d.nr,h:hash(o)})}
 if(A.hemma()||klick)gor();else fraga('Det finns en nyare sparning','Kontot har en nyare sparning än den här enheten. Spelet laddas om när du hämtar den.',[['Hämta den',gor],['Fortsätt utan att spara',pausa]])
}
function bytTill(){const r=las('kvd.konto.reserv');fraga('Byta sparning?','Det du har nu sparas undan, så att du kan byta tillbaka.',[['<b>Den undansparade</b>'+kort(r.o,r.tid),()=>{reserv(packa());laggOchLaddaOm(r.o,{uid:vem.uid,nr:meta().nr,h:0})}],['<b>Behåll den du har</b>'+kort(packa()),()=>oppna()]])}
const pausa=()=>{paus=true;visa()}
function kolla(){return kollar||=kolla_().finally(()=>{kollar=null})}
async function kolla_(){
 const jag=vem;klar=false;paus=false;visa('Hämtar din sparning …');let d;try{d=await M.las(jag.uid)}catch{visa('Fick ingen kontakt med kontot. Du kan spela ändå, och spelet försöker igen.');setTimeout(()=>{if(vem===jag&&!klar&&!fragar)kolla()},20000);return}
 if(vem!==jag)return
 const m=meta(),o=packa(),h=hash(o),samma=m?.uid===jag.uid,egen=nr=>{satt('kvd.konto',{uid:jag.uid,nr,h:0});borja()}
 if(!d){
  if(samma&&m.nr>0&&!klick){visa();return M.loggaUt()}   // raderad från en annan enhet
  if(m&&!samma&&!tom(o))return fraga('Vad ska kontot börja med?','Framstegen på den här enheten hör till ett annat konto. '+jag.epost+' har ingen sparning än.',[['Börja från början',()=>{reserv(o);laggOchLaddaOm({},{uid:jag.uid,nr:0,h:0})}],['Ta med det som finns här',()=>egen(0)]])
  return egen(0)
 }
 const c=tolka(d);if(samma&&d.nr===m.nr)return borja(d.enhet!==ENHET)
 if(c&&hash(c)===h){satt('kvd.konto',{uid:jag.uid,nr:d.nr,h});return borja(d.enhet!==ENHET)}
 if(samma?!m.osp:tom(o))return hamta(d)   // inget viktigt här som inte finns på kontot
 if(!c)return visa('Sparningen på kontot gick inte att läsa. Inget har ändrats.')
 fraga('Vilken sparning vill du ha?','Både kontot och den här enheten har framsteg. Den du inte väljer sparas undan på den här enheten.',[
  ['<b>Från kontot</b>'+kort(c,d.tid),()=>hamta(d)],['<b>Från den här enheten</b>'+kort(o),()=>{reserv(c);egen(d.nr)}]])
}
const kort=(o,tid)=>{let n=0;try{n=JSON.parse(o['kvd.bilar']||'[]').length}catch{}let v=0;try{v=JSON.parse(o['kvd.byggen']||'{}').l?.filter(Boolean).length||0}catch{}
 const t=tid?.toMillis?.()??tid;return '<small>'+(+o['kvd.pengar']||0).toLocaleString('sv-SE')+' kr · '+(+o['kvd.xp']||0).toLocaleString('sv-SE')+' XP'+(n?' · '+n+(n===1?' bil ute':' bilar ute'):'')+(v?' · '+v+' egna vapen':'')+'<br>'+(t?'Sparad '+new Date(t).toLocaleString('sv-SE',{dateStyle:'medium',timeStyle:'short'}):'Som det är nu')+'</small>'}
async function borja(ta=true){const jag=vem;klar=true;klick=false;visa();await spara(ta);if(vem!==jag||!klar)return;slutaFolja?.();slutaFolja=M.folj(vem.uid,d=>{const m=meta();if(!klar||paus)return;if(!d){if(m?.nr>0){klar=false;M.loggaUt()}}else if(d.enhet!==ENHET&&d.nr>(m?.nr??0))tagen()});gubbe()}
// Oskar: första gången man loggar in får man göra sin gubbe (nygubbe.js), så fort spelet har laddat och man är kvar på startsidan
function gubbe(){if(!vem||!klar||paus||fragar||localStorage.getItem('kvd.figur')||!A.hemma())return;if(!A.laddat())return void setTimeout(gubbe,400);if(rot)rot.hidden=true;A.gubbe(()=>spara())}
function tagen(){if(paus||fragar)return;paus=true;visa();fraga('Du spelar på en annan enhet','Kontot används nu på en annan dator eller mobil. Bara en i taget kan spara.',[['Spela här i stället',()=>{klick=true;kolla()}],['Fortsätt utan att spara',pausa]])}

// ---------------------------------------------------------------- knappen och rutan
const CSS=`#konto{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:#07132199;padding:12px}#konto[hidden]{display:none}#konto>div{position:relative;width:min(520px,100%);max-height:92vh;overflow-y:auto;background:#0c1a26f8;border:1px solid #ffffff24;border-top:5px solid #d6ff36;border-radius:12px;padding:20px 24px 22px;font:16px/1.45 UI,Arial;touch-action:pan-y}
#konto h2{font:italic 34px/1.05 Race;margin:0 44px 10px 0;color:#d6ff36}#konto p{margin:0 0 12px}#konto .rad{display:grid;gap:8px}#konto button{display:block;width:100%;text-align:left;text-transform:none;letter-spacing:0;background:#1b3042;border:1px solid #ffffff2b;min-height:48px;padding:10px 16px;font:600 17px UI,Arial}#konto button:hover{background:#28465f}#konto button:focus-visible{outline:3px solid #d6ff36;outline-offset:2px}#konto button:disabled{opacity:.55;cursor:default}
#konto .rad button:first-child{background:#d6ff36;color:#101927;border-color:#d6ff36}#konto .rad button:first-child:hover{background:#e6ff80}#konto button b{display:block}#konto small{display:block;font:14px/1.4 UI,Arial}#konto .x{position:absolute;right:12px;top:12px;width:44px;min-height:44px;padding:0;text-align:center;background:none;border:0}#konto .lage{color:#ffd98a;min-height:1.4em}`
function byggRot(){if(rot)return;const s=document.createElement('style');s.textContent=CSS;document.head.append(s);rot=document.createElement('div');rot.id='konto';rot.hidden=true;rot.setAttribute('role','dialog');rot.setAttribute('aria-modal','true');document.body.append(rot)
 for(const e of ['pointerdown','pointerup','mousedown','mouseup','click','wheel','touchstart','pointermove','mousemove'])rot.addEventListener(e,q=>q.stopPropagation(),{passive:true})
 addEventListener('keydown',e=>{if(rot.hidden)return;e.stopImmediatePropagation();if(e.code==='Escape'&&!fragar){e.preventDefault();rot.hidden=true}},true)}
function ruta(rubrik,html,knappar,kryss){byggRot();if(document.pointerLockElement)document.exitPointerLock();rot.innerHTML='<div><h2>'+rubrik+'</h2>'+html+'<div class="rad">'+knappar.map((k,i)=>'<button data-i="'+i+'"'+(k[2]?' disabled':'')+'>'+k[0]+'</button>').join('')+'</div>'+(kryss?'<button class="x" aria-label="Stäng">✕</button>':'')+'</div>'
 rot.setAttribute('aria-label',rubrik);rot.hidden=false;rot.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>knappar[+b.dataset.i][1](b));if(kryss)rot.querySelector('.x').onclick=()=>{rot.hidden=true};rot.querySelector('.rad button:not(:disabled)')?.focus()}
function fraga(rubrik,text,knappar){fragar=true;visa();ruta(rubrik,'<p>'+esc(text)+'</p>',knappar.map(([t,f])=>[t,()=>{fragar=false;rot.hidden=true;f()}]))}
function visa(t){if(t!==undefined||klar)lage=t||'';const b=document.getElementById('kontoBtn');if(b)b.textContent=vem?'Konto':'Logga in';if(rot&&!rot.hidden&&!fragar&&rot.dataset.vy==='konto'){if(rot.dataset.typ===typ())rot.querySelector('.lage').textContent=text();else oppna()}}
const typ=()=>[!!vem,klar,paus,!!M].join(),text=()=>!vem?lage:lage||(paus?'Sparar inte: kontot används på en annan enhet.':klar?senast?'Sparat '+new Date(senast).toLocaleTimeString('sv-SE',{timeStyle:'short'}):'Allt är sparat.':'Hämtar din sparning …')
async function starta(){if(M)return M;M=prov?latsasMoln(prov):await firebaseMoln(FIREBASE);M.vem(u=>{const forr=vem;if(u?.uid===forr?.uid&&forr)return;vem=u;satt('kvd.konto.inne',!!u);if(!u){slutaFolja?.();slutaFolja=null;klar=paus=false;lage=sista;sista='';visa(lage)}else kolla()});return M}
export function oppna(){
 if(fragar)return;byggRot();rot.dataset.vy='konto';rot.dataset.typ=typ()
 if(vem){
  return ruta('KONTO','<p>Inloggad som <b>'+esc(vem.epost)+'</b>. Bara du ser det.</p><p class="lage" role="status">'+esc(text())+'</p>',[[paus?'Spela här i stället':'Spara nu',()=>paus?(klick=true,kolla()):klar?spara(true):kolla()],
   ...(las('kvd.konto.reserv')?.o&&klar&&!paus?[['Byt till den undansparade',bytTill]]:[]),['Logga ut',async()=>{await spara();await M.loggaUt()}],['Radera sparningen på kontot',async b=>{if(!b.dataset.saker){b.dataset.saker=1;b.textContent='Tryck igen för att radera. Det går inte att ångra.';return}
    try{klar=false;slutaFolja?.();await M.radera(vem.uid);satt('kvd.konto',null);sista='Sparningen på kontot är raderad. Framstegen finns kvar på den här enheten.';await M.loggaUt()}catch{klar=true;sista='';visa('Det gick inte att radera. Försök igen.')}}]],true)}
 ruta('SPARA PÅ DITT KONTO','<p>Logga in med Google så följer pengar, bilar, hus, kläder, uppdrag och vapen med till andra datorer och mobiler. Du kan spela utan konto också.</p><p>De andra spelarna ser bara ditt spelnamn. Sparningen ligger hos Google Firebase och går att radera när du vill.</p><p class="lage" role="status">'+esc(lage)+'</p>',
  [[M?'Fortsätt med Google':'Laddar …',async()=>{klick=true;try{await M.loggaIn()}catch(e){klick=false;const k=e?.code||'';visa(/popup-closed|cancelled/.test(k)?'Inloggningen avbröts.':/popup-blocked/.test(k)?'Webbläsaren stoppade Googles ruta. Tillåt popup-fönster och försök igen.':/unauthorized-domain/.test(k)?'Den här adressen är inte godkänd i Firebase än.':'Det gick inte att logga in. Försök igen.')}},!M]],true)
 if(!M)starta().then(()=>{if(!rot.hidden&&!vem)oppna()},()=>{M=null;lage='Fick ingen kontakt med Google.';if(!rot.hidden)rot.querySelector('.lage').textContent=lage})   // Googles kod hämtas först när man öppnar rutan
}
// a = {hemma(),laddat(),gubbe(klart)}
export const KONTO=globalThis.KVKONTO={init(a){A=a;const b=document.getElementById('kontoBtn');if(!b||!prov&&(!FIREBASE||location.protocol==='file:'))return;b.hidden=false;b.onclick=oppna
 setInterval(tick,prov?3000:TAKT);document.addEventListener('visibilitychange',()=>{if(document.hidden)spara()});if(las('kvd.konto.inne'))starta().catch(()=>{M=null})},
 _test:{spara,packa,meta,get lage(){return {vem,klar,paus,fragar,lage}}}}
