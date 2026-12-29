// Andersson 1.33: karaktären på Azitas. Lägger flikarna Frisyr, Kropp, Stil, Stats och Achievements i salongens ruta (#salonBox).
// Fliken Frisyr är salongen som den var (hairDraw i game.js). De andra flikarna ritas här.
// Allt som hör till spelet kommer från game.js i `spel`: stats(), stil(), achievements(), kropp(), valjTryck(), valjKropp().
const CSS=`
#salon{cursor:grab}#salon:active{cursor:grabbing}
#salonBox{cursor:default;width:min(420px,46vw);height:min(690px,92vh);max-height:none;overflow:hidden;display:flex;flex-direction:column;padding:clamp(12px,2vw,24px)}
#salonBox>p{margin:4px 0 10px}#salonBox>:is(#hairOK,.twist,.cost,h2,p){flex:none}
#kkLv{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:15px;color:#e8d6dc}#kkLv b{font-size:20px;color:#fff;overflow-wrap:anywhere}#kkLv span{text-align:right}
.kkBar{height:7px;margin-top:7px;border-radius:4px;background:#ffffff1f;overflow:hidden}.kkBar i{display:block;height:100%;border-radius:4px}
#kkKon{display:flex;gap:6px;margin-top:10px}#salonBox #kkKon button{flex:1;margin:0;padding:8px 4px;font-size:16px}
#kkTabs{display:flex;margin-top:8px;border-bottom:1px solid #ffe2c433}
#kkTabs button{flex:1 1 auto;padding:10px 4px;border:0;border-bottom:3px solid transparent;background:none;color:#e8d6dc;font:15px UI,Arial;cursor:pointer}
#kkTabs button[aria-selected=true]{color:#fff;border-color:#ffe2c4;background:#ffffff0d}
#kkFris,#kkKropp,#kkBody{flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;scrollbar-width:thin;padding-right:4px}:is(#kkFris,#kkBody) *{touch-action:pan-y}
#kkKropp label{display:block;padding:10px 0;font-size:18px}#kkKropp label span{display:flex;justify-content:space-between}#kkKropp label b{font-variant-numeric:tabular-nums}
#kkKropp input{width:100%;height:28px;margin:4px 0 0;accent-color:#ffe2c4;cursor:pointer}
#salonBox .pick button.kkHud{width:30px;height:30px;padding:0;border-radius:50%;border:2px solid #fff6}#salonBox .pick button.kkHud.on{border-color:#fff;box-shadow:0 0 0 2px #ffe2c4}
.kkRow{padding:10px 0;border-bottom:1px solid #ffffff17}.kkRow:last-child{border:0}
.kkRow>div:first-child{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:18px}
.kkRow small{display:block;margin-top:4px;font-size:14px;line-height:1.35;color:#d3bfc7}.kkRow b{font-variant-numeric:tabular-nums;text-align:right}
.kkDot{display:inline-block;width:15px;height:15px;margin-right:8px;border-radius:50%;border:1px solid #fff8;vertical-align:-2px}
.kkIco{margin-right:9px;font-style:normal}.kkRow .pick{margin-top:8px}.kkLast{opacity:.65}
body:has(#salon:not([hidden])) :is(#tools,#pause,#mapbtn,#camera,#air,#reset,#kvp,#kvm-hud,#kvm-watch){display:none!important}
#salonBox button:focus-visible{outline:2px solid #fff;outline-offset:-2px}
@media(max-width:740px){#salon{padding:8px}#salonBox{width:54vw}#salonBox h2{font-size:34px}#kkTabs button{font-size:13px;padding:8px 2px}.kkRow>div:first-child{font-size:15px}#kkLv{display:block}#kkLv span{display:block;text-align:left}}
@media(max-width:480px){#kkTabs{flex-wrap:wrap}#salonBox>p{display:none}#salonBox #kkKon button{font-size:13px;padding:8px 2px}#kkTabs button{padding:7px 5px}}
@media(max-height:480px){#salonBox{height:96vh;padding:8px 14px}#salonBox>:is(h2,p),#kkLv,#kkXp{display:none}#kkTabs{margin-top:4px}#kkTabs button{padding:6px 2px;font-size:13px}#kkKon{margin-top:0}#salonBox #kkKon button{padding:5px;font-size:14px}#kkKropp label{padding:4px 0;font-size:15px}#salonBox>.twist{margin-top:6px}#salonBox>:is(#hairOK,.twist) button,#salonBox>#hairOK{padding-top:6px;padding-bottom:6px;min-height:0}}
`
const FLIKAR=[['fris','Frisyr'],['kropp','Kropp'],['stil','Stil'],['stats','Stats'],['ach','Achievements']]
// Kroppen är texten "längd.vikt.axlar.hud.skägg.kön.figur.smink.örhängen" (kön 0 = manlig, 1 = kvinnlig). Gamla sparningar har bara de fem första. Hudfärgerna är samma lista som SKIN i life.js.
// Oskar 0.237: sist kommer ".modell" (0 = vanlig, 1 = mannekängen från Mesh2Motion, m2m.js).
export const STANDARD=['180.78.1.0.0.0.0.0.0.0','168.63.1.0.0.1.1.1.0.0'],MODELL=['Vanlig','Mannekäng'],KON=['Manlig','Kvinnlig'],
 FIGUR=[['Normal','Atletisk','Muskulös'],['Rak','Timglas','Päron','Atletisk']],SMINK=['Inget','Naturligt','Rött läppstift','Fest'],RINGAR=['Inga','Stift','Ringar','Hängande'],
 AXLAR=['Smala','Normala','Breda'],SKAGG=['Inget','Mustasch','Getskägg','Helskägg','Långt'],
 HUD=[['Mellanljus','#e6b184'],['Ljus','#f3cfae'],['Solbränd','#c6845a'],['Brun','#a8683f'],['Mörkbrun','#86543a'],['Mörk','#5a3524'],['Mannekäng','#f1aa60']]
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const tal=n=>Math.round(n).toLocaleString('sv-SE')
const bar=(v,max,c)=>'<div class="kkBar"><i style="width:'+Math.max(0,Math.min(100,max?v/max*100:100)).toFixed(1)+'%;background:'+c+'"></i></div>'
const row=(n,v,extra='',cls='')=>'<div class="kkRow '+cls+'"><div><span>'+n+'</span><b>'+v+'</b></div>'+extra+'</div>'
const small=t=>'<small>'+t+'</small>'

export function karaktar(P,spel){
 const $=id=>document.getElementById(id),salon=$('salon'),box=$('salonBox')
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st)
 // Salongens egna delar hamnar i fliken Frisyr. Vrid och Gå ut ligger kvar längst ned i alla flikar.
 const fris=document.createElement('div');fris.id='kkFris'
 const twist=box.querySelector('.twist'),klipp=[$('hairCost'),$('hairOK')]
 for(const n of [...box.children])if(n.matches('.sh,.pick'))fris.append(n)
 const top=document.createElement('div')
 top.innerHTML='<div id="kkLv"></div><div id="kkXp"></div><div id="kkKon" class="pick" role="group" aria-label="Manlig eller kvinnlig">'+KON.map((n,j)=>'<button data-kon="'+j+'">'+n+'</button>').join('')+'</div><div id="kkTabs" role="tablist">'+FLIKAR.map(([id,n])=>'<button role="tab" data-f="'+id+'">'+n+'</button>').join('')+'</div>'
 const body=document.createElement('div');body.id='kkBody'
 const kr=document.createElement('div');kr.id='kkKropp'
 const val=(i,l)=>'<div class="pick" data-i="'+i+'">'+l.map((n,j)=>'<button data-v="'+j+'">'+n+'</button>').join('')+'</div>'
 kr.innerHTML='<b class="sh">Modell</b>'+val(9,MODELL)+'<small id="kkManne">Mannekängen har egna rörelser när den står, går, springer, hoppar och dansar. Kläder, frisyr och kropp väljer du som vanligt.</small>'+
  '<label><span>Längd<b id="kkCm"></b></span><input type="range" data-i="0" min="150" max="210"></label>'+
  '<div id="kkMer"><label><span>Vikt<b id="kkKg"></b></span><input type="range" data-i="1" min="45" max="160"></label>'+
  FIGUR.map((l,j)=>'<div data-bara="'+j+'"><b class="sh">Figur</b>'+val(6,l)+'</div>').join('')+
  '<b class="sh">Axlar</b>'+val(2,AXLAR)+
  '<div data-bara="0"><b class="sh">Skägg</b>'+val(4,SKAGG)+'</div><div data-bara="1"><b class="sh">Smink</b>'+val(7,SMINK)+'</div>'+
  '<b class="sh">Örhängen</b>'+val(8,RINGAR)+
  '<b class="sh">Hudfärg</b><div class="pick" data-i="3">'+HUD.map(([n,c],j)=>'<button class="kkHud" data-v="'+j+'" title="'+n+'" aria-label="'+n+'" style="background:'+c+'"></button>').join('')+'</div></div>'+
  '<b class="sh">Börja om</b><div class="pick"><button id="kkNoll">Standardkropp</button></div>'
 const falt=()=>{const k=spel.kropp().split('.');while(k.length<10)k.push('0');return k}
 function kroppRita(){
  const k=falt()
  for(const b of $('kkKon').children){const on=b.dataset.kon===k[5];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
  for(const n of kr.querySelectorAll('[data-bara]'))n.hidden=n.dataset.bara!==k[5]
  $('kkManne').hidden=k[9]!=='1'
  $('kkCm').textContent=k[0]+' cm';$('kkKg').textContent=k[1]+' kg'
  for(const n of kr.querySelectorAll('input'))n.value=k[n.dataset.i]
  for(const b of kr.querySelectorAll('[data-v]')){const on=b.dataset.v===k[b.parentNode.dataset.i];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 }
 const satt=(i,v)=>{const k=falt();k[i]=v;spel.valjKropp(k.join('.'));kroppRita()}
 // Manlig och kvinnlig sparas var för sig, så att man kan byta fram och tillbaka utan att tappa sina val. Hudfärgen följer med.
 function bytKon(v){
  const k=falt();if(k[5]===v)return
  let spar={};try{spar=JSON.parse(localStorage.getItem('kvd.kroppar')||'{}')||{}}catch{}
  spar[k[5]]=k.join('.');try{localStorage.setItem('kvd.kroppar',JSON.stringify(spar))}catch{}
  const ny=(typeof spar[v]==='string'&&/^\d{3}\.\d{2,3}(\.\d){7,8}$/.test(spar[v])?spar[v]:STANDARD[v]).split('.')
  ny[3]=k[3];ny[5]=v;ny[9]=k[9];spel.valjKropp(ny.join('.'));kroppRita()
 }
 kr.oninput=e=>satt(e.target.dataset.i,e.target.value)
 kr.onclick=e=>{const b=e.target.closest('button');if(!b)return
  if(b.id==='kkNoll'){const k=falt(),ny=STANDARD[k[5]].split('.');ny[9]=k[9];spel.valjKropp(ny.join('.'));kroppRita()}else satt(b.parentNode.dataset.i,b.dataset.v)}
 box.querySelector('p').after(top,fris,kr,body)
 box.append(klipp[0],twist,klipp[1])
 $('kkKon').onclick=e=>{const v=e.target.dataset.kon;if(v)bytKon(v)}
 let flik='fris',shown='',drag=null

 const sidor={
  fris:()=>'',kropp:()=>'',
  stats(){
   const s=spel.stats()
   return row('Hälsa',s.hp+' / '+s.hpMax,bar(s.hp,s.hpMax,'#5be36b')+small('+1 för varje level'))+
    row('Stamina',s.st+' / '+s.stMax,bar(s.st,s.stMax,'#4fc3ff')+small('+1 för varje level. Räcker till '+String(s.sprint).replace('.',',')+' s sprint. Gymmet gör att den räcker längre'))+
    row('Styrka',s.dmg+' skada per slag',small('Slå hårdare genom att träna på Gym 1337'))+
    row('Springfart',s.fart+' %',s.hopp?small('+20 % från Parkbänkshoppet'):'')+
    row('Gym',tal(s.reps)+' reps')+row('Bästa drift',tal(s.drift)+' P')+row('Pengar',tal(s.pengar)+' kr')
  },
  stil(){
   const dot=(n,c)=>(c?'<i class="kkDot" style="background:'+c+'"></i>':'')+esc(n)
   return spel.stil().map(p=>row(p.del,dot(p.namn,p.farg),p.tryck.length?'<div class="pick">'+[['','Inget tryck'],...p.tryck].map(([id,n])=>
     '<button data-del="'+p.i+'" data-tryck="'+esc(id)+'" class="'+(id===p.valt?'on':'')+'" aria-pressed="'+(id===p.valt)+'">'+esc(n)+'</button>').join('')+'</div>':'')).join('')+
    row('Nya kläder','',small('Kläder köper du på Navet och tröjor med tryck i telefonens merch-app'))
  },
  ach(){
   const l=spel.achievements(),n=l.filter(a=>a.klar).length
   return row('Klarade',n+' av '+l.length,bar(n,l.length,'#ffe2c4'))+
    l.map(a=>row('<span><i class="kkIco">'+(a.klar?a.i:'🔒')+'</i>'+esc(a.n)+'</span>',a.klar?'Klar':'',small(esc(a.how)+'<br>Ger: '+esc(a.gives)),a.klar?'':'kkLast')).join('')
  }
 }
 function draw(){
  const s=spel.stats(),l=s.level
  // Rita bara om när något har ändrats, annars tappar knapparna fokus
  const html=sidor[flik](),key=flik+s.namn+l.l+'/'+l.into+html
  if(key===shown)return
  shown=key
  $('kkLv').innerHTML='<b>'+esc(s.namn)+' · Level '+l.l+'</b><span>'+(l.need?tal(l.into)+' / '+tal(l.need)+' XP':'Högsta level')+'</span>'
  $('kkXp').innerHTML=bar(l.into,l.need,'#ffe2c4')
  for(const b of $('kkTabs').children)b.setAttribute('aria-selected',b.dataset.f===flik)
  fris.hidden=flik!=='fris';kr.hidden=flik!=='kropp';body.hidden=!fris.hidden||!kr.hidden
  for(const n of klipp)n.hidden=fris.hidden
  body.innerHTML=html
 }
 function visa(f){flik=f;spel.flik?.(f);kroppRita();draw();body.scrollTop=0}
 $('kkTabs').onclick=e=>{const f=e.target.dataset.f;if(f)visa(f)}
 body.onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return
  spel.valjTryck(+d.del,d.tryck);draw()
  for(const k of body.querySelectorAll('button'))if(k.dataset.tryck===d.tryck&&k.dataset.del===d.del)k.focus()}
 // dra utanför rutan för att vrida gubben
 salon.onpointerdown=e=>{if(e.target===salon){drag=e.clientX;salon.setPointerCapture(e.pointerId)}}
 salon.onpointermove=e=>{if(drag!==null){P.turntable+=(e.clientX-drag)*.01;drag=e.clientX}}
 salon.onpointerup=salon.onpointercancel=()=>drag=null
 setInterval(()=>{if(!salon.hidden)draw()},400)
 return {oppna(){shown='';drag=null;fris.scrollTop=0;visa('fris')}}
}
