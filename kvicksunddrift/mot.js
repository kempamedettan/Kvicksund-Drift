// William 0.253: matcher mot botar och kompisar (tennis.js, basket.js och golfen). Här ligger menyn, inbjudningarna, resultatet mot varje
// kompis och allt som matcherna har gemensamt: rutorna på skärmen, tangenterna och kameran.
// En sport läggs in med MOT.sport(id,{rubrik,plats,info,nivaer,botar,borja}). borja({mot,namn,niva,vard,d}) startar matchen: mot = kompisens id
// eller null mot bot, niva 0–2, vard = den som bjöd in. Matchen är ett objekt {bild(dt,cam),tang(kod,ner),lamna()} som ges till MOT.igang.
const {min,max}=Math
const INBJUDAN=30e3   // så länge gäller en inbjudan
let A=null,P=null,match=null,lage=null,bjuden=null,skickad=null,kopplad=false,sist=0,escT=0
const SP={},tang={},X=()=>globalThis.KVM?.x,fri=q=>String(q).replace(/[<>&"]/g,'')
const nu=()=>performance.now(),klocka=()=>globalThis.KVM?.now?.()??Date.now()

// ---------- resultatet mot varje kompis: {tennis:{Kevin:[vinster,förluster]}}, sparas i webbläsaren hos båda
let bok={};try{const v=JSON.parse(localStorage.getItem('kvd.mot'));if(v&&typeof v==='object')bok=v}catch{}
const stall=(s,n)=>{const r=bok[s]?.[n];return Array.isArray(r)?r.map(v=>v|0):[0,0]}
const rad=(s,n)=>stall(s,n).join('–')
function spara(s,n,vann){const r=stall(s,n);r[vann?0:1]++;(bok[s]??={})[n]=r;try{localStorage.setItem('kvd.mot',JSON.stringify(bok))}catch{}return r}

// ---------- rutorna
const stil=document.createElement('style')
stil.textContent=`body.match :is(#tools,#hud,#kvp,#kvm-hud,#kvm-watch,#hotbar,#vstjarnor){display:none!important}
#mot,#motbjud{font-family:UI,system-ui,sans-serif;color:#fff}
#mot{position:fixed;inset:0;z-index:56;user-select:none;-webkit-user-select:none;touch-action:none}#mot[hidden],#mot [hidden],#motbjud[hidden]{display:none!important}
#mot button,#motbjud button{background:#16293a;border:1px solid #ffffff3d;color:#fff;border-radius:8px;padding:10px 15px;font:600 15px UI,sans-serif;text-transform:none;letter-spacing:0;cursor:pointer}
#mot button:hover,#motbjud button:hover{border-color:#d6ff36}#mot button:disabled{opacity:.45;cursor:default}#mot button.stor,#motbjud button.stor{background:#d6ff36;color:#10202e;border-color:#d6ff36}
#mot .ut{position:absolute;right:2.4vw;top:2.4vh;background:#0b1a28d9}
#mot .tavla{position:absolute;left:50%;top:2.2vh;transform:translateX(-50%);background:#0b1a28d9;border-radius:9px;padding:8px 6px;pointer-events:none}
#mot .tavla table{border-collapse:collapse;font-size:17px}#mot .tavla td{padding:3px 11px;text-align:center;font-variant-numeric:tabular-nums}#mot .tavla td:first-child{text-align:left;min-width:120px;font-weight:600;white-space:nowrap}#mot .tavla .tur td:first-child::after{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:#d6ff36;margin-left:8px;vertical-align:1px}#mot .tavla .po{color:#d6ff36;font-weight:700;min-width:30px}
#mot .sag{position:absolute;left:0;right:0;top:21vh;text-align:center;font:italic clamp(26px,5vh,46px)/1.15 Race,UI,sans-serif;text-shadow:0 2px 4px #000,0 0 18px #000a;pointer-events:none}
#mot .tips{position:absolute;left:0;right:0;bottom:3.4vh;text-align:center;font-size:clamp(14px,2.1vh,18px);text-shadow:0 1px 3px #000,0 0 10px #000;pointer-events:none}
#mot .ruta{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#0b1a28f2;border-radius:14px;padding:24px 28px;width:min(470px,90vw);max-height:86vh;overflow-y:auto;box-sizing:border-box}
#mot .ruta h3{font:italic 32px/1.15 Race,sans-serif;margin:0 0 6px;color:#d6ff36}#mot .ruta h4{font:600 15px UI,sans-serif;margin:18px 0 8px;color:#fff}#mot .ruta p{margin:0 0 4px;font-size:15px;line-height:1.45;color:#dbe4eb}#mot .rad{display:flex;flex-wrap:wrap;gap:8px}#mot .rad button{flex:1}
#mot .kompis{display:flex;align-items:center;gap:12px;padding:8px 0;border-top:1px solid #ffffff1f}#mot .kompis b{flex:1;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mot .kompis span{font-size:15px;color:#b9c7d3;font-variant-numeric:tabular-nums;white-space:nowrap}
#motbjud{position:fixed;left:50%;top:9vh;transform:translateX(-50%);z-index:57;background:#0b1a28f2;border-radius:12px;padding:14px 18px;width:min(400px,90vw);box-sizing:border-box;border-left:4px solid #d6ff36}#motbjud b{display:block;font-size:17px;margin-bottom:2px}#motbjud p{margin:0 0 10px;font-size:14px;color:#dbe4eb}#motbjud div{display:flex;gap:8px}`
document.head.append(stil)
const hud=document.createElement('div');hud.id='mot';hud.hidden=true
hud.innerHTML='<div class="tavla" hidden></div><button class="ut" type="button" hidden>Lämna matchen · Esc</button><div class="sag"></div><div class="tips"></div><div class="extra"></div><div class="ruta" hidden></div>'
const kort=document.createElement('div');kort.id='motbjud';kort.hidden=true;document.body.append(hud,kort)
const $=s=>hud.querySelector(s),ruta=$('.ruta')
const satt={tavla:'',sag:'',tips:''}
const text=(vad,t)=>{if(satt[vad]===t)return;satt[vad]=t;const e=$('.'+vad);if(vad==='tavla'){e.innerHTML=t;e.hidden=!t}else e.textContent=t}
let sagT=0
const sag=(t,s=1.6)=>{text('sag',t);sagT=nu()+s*1e3}

// ---------- in i och ut ur menyn och matchen
function in_(l){lage=l;hud.hidden=false;P.casino=true;P.vx=P.vz=P.walkV=0;P.emote=null;A.las();globalThis.KVP?.close?.()}
function ut(){lage=null;hud.hidden=true;ruta.hidden=true;P.casino=false;P.walkV=0;for(const k in tang)tang[k]=false;document.body.classList.remove('match');text('tavla','');text('sag','');text('tips','');$('.extra').innerHTML='';A.fri()}
function meny(id){
 const s=SP[id];if(!s||lage==='match'||P.casino&&!lage)return false
 in_('meny');ruta.hidden=false;$('.ut').hidden=true
 const L=X()?.list||[]
 ruta.innerHTML='<h3>'+s.rubrik+'</h3><p>'+s.info+'</p>'+(s.nivaer===false?'':'<h4>Mot bot</h4><div class="rad">'+['Lätt','Medel','Svår'].map((t,i)=>'<button data-bot="'+i+'">'+t+'</button>').join('')+'</div>')+'<h4>Mot kompisar</h4>'+
  (L.length?L.map(o=>{const [v,f]=stall(id,o.name);return '<div class="kompis"><b>'+fri(o.name)+'</b><span>'+(v||f?v+'–'+f:'Inte mötts än')+'</span><button data-mot="'+fri(o.id)+'">Bjud in</button></div>'}).join(''):'<p>Ingen annan är inne just nu.</p>')+
  '<div class="rad" style="margin-top:18px"><button data-stang>Stäng</button></div>'
 ruta.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return
  if('stang' in b.dataset)return stang()
  if(b.dataset.bot!=null)return borja(id,{mot:null,namn:s.botar?.[+b.dataset.bot]||'Bot',niva:+b.dataset.bot,vard:true,d:s.val?.()})
  if(b.dataset.mot){const o=(X()?.list||[]).find(o=>o.id===b.dataset.mot);if(!o)return;bjud(id,o,s.val?.());b.disabled=true;b.textContent='Väntar …'}}
 return true}
function stang(){if(lage!=='meny')return;ut();SP.golf?.stangd?.()}
function bjud(id,o,d){skickad={s:id,id:o.id,namn:o.name,t:nu(),d};X()?.send(o.id,'mot',JSON.stringify(['b',id,d??0]))}
function bjudNamn(id,vem,d){const q=(X()?.list||[]).find(q=>q.id===vem);if(!q)return A.notify('Din kompis har gått ut');bjud(id,q,d);A.notify('Inbjudan skickad till '+q.name)}
function borja(id,o){
 const s=SP[id];skickad=null;ruta.hidden=true;in_('match');document.body.classList.add('match');$('.ut').hidden=false;$('.extra').innerHTML='';text('sag','');text('tips','')
 A.tillFots();match=null;s.borja(o);if(match){match.sport=id;match.o=o}else if(!s.egen)ut();else ut()}
// matchen är slut. vann: true, false eller null (avbruten, räknas inte)
function slut(vann,mal,varfor=''){
 if(!match)return;const {o,sport}=match,s=SP[sport],r=o.mot&&vann!=null?spara(sport,o.namn,vann):null;match.klar=true
 ruta.hidden=false;$('.ut').hidden=true;text('sag','');text('tips','')
 ruta.innerHTML='<h3>'+(vann==null?'Matchen avbröts':vann?'Du vann!':fri(o.namn)+' vann')+'</h3><p>'+(mal?fri(mal)+'. ':'')+fri(varfor)+'</p>'+(r?'<p>Ställningen mellan dig och '+fri(o.namn)+' är '+r.join('–')+'.</p>':'')+
  '<div class="rad" style="margin-top:18px">'+(vann==null&&o.mot?'':'<button class="stor" data-igen>'+(o.mot?'Bjud på revansch':'Spela igen')+'</button>')+'<button data-stang>Klar</button></div>'
 ruta.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return
  if('igen' in b.dataset){if(o.mot){const q=(X()?.list||[]).find(q=>q.id===o.mot);if(!q){b.textContent='Har gått ut';b.disabled=true;return}bjud(sport,q,o.d);b.disabled=true;b.textContent='Väntar …'}else{avsluta();borja(sport,o)}}
  else avsluta()}}
function avsluta(){const m=match;match=null;m?.stad?.();if(lage)ut()}
function lamna(){   // Esc: frågar en gång till mitt i en match
 if(!match)return;if(match.klar)return avsluta()
 if(nu()-escT>3500){escT=nu();sag('Tryck Esc igen för att ge upp',3.4);return}
 escT=0;match.lamna?.();slut(match.o.mot?false:null,'','Du lämnade matchen.')}
$('.ut').onclick=lamna

// ---------- nätet: inbjudningar. Text = [sort,sport,val]: b bjud, j ja, n nej, u upptagen
function koppla(){const x=X();if(kopplad||!x?.on)return;kopplad=true
 x.on(d=>{if(d.k!=='mot')return;let a;try{a=JSON.parse(d.text)}catch{return}
  if(!Array.isArray(a)||!SP[a[1]])return
  const namn=String(d.name).slice(0,24),s=SP[a[1]]
  if(a[0]==='b'){if(!A.ledig()||bjuden||lage==='match'&&!match?.klar)return x.send(d.from,'mot',JSON.stringify(['u',a[1]]))
   bjuden={s:a[1],id:d.from,namn,d:a[2]||undefined,t:nu()};const r=stall(a[1],namn)
   kort.innerHTML='<b>'+fri(namn)+' vill spela '+s.namn+'</b><p>'+(r[0]||r[1]?'Ställningen är '+r.join('–')+'. ':'')+'Du flyttas till '+s.plats+'.</p><div><button class="stor" data-ja>Spela · Y</button><button data-nej>Nej · N</button></div>'
   kort.hidden=false;kort.onclick=e=>{const b=e.target.closest('button');if(b)svara('ja' in b.dataset)};A.pling?.()}
  else if(skickad?.id===d.from&&skickad.s===a[1]){const q=skickad
   if(a[0]==='j'){if(match)avsluta();borja(q.s,{mot:q.id,namn:q.namn,vard:true,d:q.d})}
   else{skickad=null;if(lage==='meny')meny(q.s);A.notify(q.namn+(a[0]==='u'?' är upptagen just nu':' vill inte spela just nu'))}}})}
function svara(ja){const b=bjuden;if(!b)return;bjuden=null;kort.hidden=true
 if(ja){const nej=A.kan();if(nej){A.notify(nej);ja=false}}
 X()?.send(b.id,'mot',JSON.stringify([ja?'j':'n',b.s]));if(!ja)return
 if(match)avsluta();else if(lage)ut();borja(b.s,{mot:b.id,namn:b.namn,vard:false,d:b.d})}

// ---------- tangenterna
const skriver=e=>/^(INPUT|TEXTAREA)$/.test(e.target?.tagName)
const KOD={ArrowUp:'KeyW',ArrowLeft:'KeyA',ArrowDown:'KeyS',ArrowRight:'KeyD'}
addEventListener('keydown',e=>{
 if(skriver(e))return
 if(bjuden&&!e.repeat&&(e.code==='KeyY'||e.code==='KeyN')&&!e.ctrlKey){e.stopImmediatePropagation();e.preventDefault();return svara(e.code==='KeyY')}
 if(!lage||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.code))return
 e.stopImmediatePropagation();if(/^(Space|Tab|Arrow)/.test(e.code))e.preventDefault()
 const k=KOD[e.code]||e.code;if(e.repeat)return;tang[k]=true
 if(k==='Escape')return lage==='meny'?stang():lamna()
 if(match&&!match.klar)match.tang?.(k,true)},true)
addEventListener('keyup',e=>{const k=KOD[e.code]||e.code;tang[k]=false;if(lage)e.stopImmediatePropagation();if(match&&!match.klar)match.tang?.(k,false)},true)
addEventListener('blur',()=>{for(const k in tang)tang[k]=false})
hud.addEventListener('pointerdown',e=>{if(match&&!match.klar&&!e.target.closest('button,.ruta')&&!e.button){hud.setPointerCapture?.(e.pointerId);match.tang?.('Mus',true)}})
hud.addEventListener('pointerup',e=>{if(match&&!match.klar&&!e.button)match.tang?.('Mus',false)})
hud.addEventListener('contextmenu',e=>e.preventDefault())

// ---------- varje bild (world.js, efter att kameran är satt)
function kamera(cam,menu){
 koppla();const t=nu(),dt=min(.1,(t-(sist||t))/1e3);sist=t
 if(bjuden&&t-bjuden.t>INBJUDAN){bjuden=null;kort.hidden=true}
 if(skickad&&t-skickad.t>INBJUDAN+4e3){const n=skickad.namn;skickad=null;A.notify(n+' svarade inte')}
 for(const s of Object.values(SP))s.alltid?.(dt)
 if(menu){if(lage&&!match)ut();return}
 if(sagT&&t>sagT){sagT=0;text('sag','')}
 if(match){if(A.dod()){const m=match;m.lamna?.();avsluta();return}
  if(match.o.mot&&!match.klar){const har=(X()?.list||[]).some(o=>o.id===match.o.mot);if(har||!match.borta)match.borta=t;else if(t-match.borta>7e3)return slut(null,'',match.o.namn+' tappade kontakten.')}
  match.bild(dt,cam)}}
// ljud: korta klanger som inte behöver filer
function ton(f,v,len,typ='triangle',till=.6){const S=A.ljud();if(!S?.ac||S.ac.state!=='running')return;const ac=S.ac,t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=typ;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*till,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+len);o.connect(g).connect(S.out);o.start(t);o.stop(t+len+.02)}

export const MOT=globalThis.KVMOT={init(a){A=a;P=a.P;globalThis.KVMOT_A=a},sport(id,o){SP[id]=o},meny,bjudNamn,stang,slut,spara,rad,stall,sag,text,fri,klocka,ton,tang,kamera,avsluta,extra:h=>{$('.extra').innerHTML=h},hitta:s=>$(s),
 igang(m){match=m},get match(){return match},get lage(){return lage},get A(){return A},
 label(){if(!P?.park||P.casino)return '';for(const s of Object.values(SP)){const l=s.label?.();if(l)return l}return ''},
 use(l){for(const [id,s] of Object.entries(SP))if(s.label?.()===l&&l)return meny(id);return false},
 net(){return match&&!match.klar?match.net?.()||0:0},
 tvatta:v=>Array.isArray(v)&&v.length<=14&&v.every(q=>Number.isFinite(+q)&&Math.abs(+q)<1e14)?v.map(Number):0,
 egen(b){for(const s of Object.values(SP))s.egenKropp?.(b)},annan(b,s,id){for(const q of Object.values(SP))q.annanKropp?.(b,s.f?s.mo:0,id)},
 svara,_test:{SP,get bjuden(){return bjuden}}}
