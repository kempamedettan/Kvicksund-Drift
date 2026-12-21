// Kevin 0.61: det hemliga casinot i det röda garaget (huset byggs i platser.js, game.js öppnar spelen med E).
// Sex spel med riktiga regler: roulette (europeisk, en nolla), lyckohjulet (Big Six, 54 fält), blackjack (6 kortlekar,
// dealern står på 17, blackjack betalar 3:2, dubbla, dela, försäkring), baccarat (Punto Banco med tredjekortsreglerna),
// enarmad bandit (3 hjul) och videopoker (Jacks or Better 9/6).
// Pengarna är spelets plånbok: globalThis.KVCASH = {get(), add(n)} från game.js.
// Öppna: KVCASINO.open('roulette' | 'hjulet' | 'blackjack' | 'baccarat' | 'bandit1' | 'bandit2' | 'poker'). Stäng: Esc eller knappen.

const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n}   // slump 0..n-1 (krypto, som en riktig RNG)
const cash=()=>globalThis.KVCASH?.get()??0
const pay=n=>globalThis.KVCASH?.add(n)
const kr=n=>n.toLocaleString('sv-SE')+' kr'
const CHIPS=[10,25,50,100,500]
const wait=ms=>new Promise(r=>setTimeout(r,ms))

// ---- lyckohjulet: 54 fält (24 × 1, 15 × 2, 7 × 5, 4 × 10, 2 × 20, joker och Kvicksund). Betalar som på kasinon: 1:1 … 40:1
const WHEEL_KINDS={'1':{c:'#e8b923',p:1},'2':{c:'#2f6fd6',p:2},'5':{c:'#8e44c9',p:5},'10':{c:'#2e9e4f',p:10},'20':{c:'#e2672a',p:20},'J':{c:'#c8202e',p:40,t:'JOKER'},'K':{c:'#1b1b1b',p:40,t:'KVICK'}}
const WHEEL_ORDER=('1 2 1 5 1 2 1 10 1 2 1 5 1 2 1 20 1 2 1 5 1 2 1 10 2 J 1 2 1 5 1 2 1 10 1 2 1 5 1 2 1 20 1 2 5 1 2 10 1 2 5 1 2 K').split(' ')
globalThis.KVWHEEL=WHEEL_ORDER.map(k=>({k,c:WHEEL_KINDS[k].c,t:WHEEL_KINDS[k].t||k}))

// ---- kortlekar
const SUITS=['♠','♥','♦','♣'],RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
function shoe(decks){const s=[];for(let d=0;d<decks;d++)for(const su of SUITS)for(const r of RANKS)s.push({r,s:su});for(let i=s.length-1;i>0;i--){const j=rnd(i+1);[s[i],s[j]]=[s[j],s[i]]}return s}
const cardHTML=(c,hidden,i=0)=>hidden?`<div class="kc back" style="--d:${i}"></div>`:`<div class="kc${c.s==='♥'||c.s==='♦'?' red':''}" style="--d:${i}"><b>${c.r}</b><i>${c.s}</i><u>${c.s}</u></div>`

// ---- utseendet
const css=`
#casino{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:radial-gradient(#160c10e0,#050304f4);font-family:UI,system-ui,sans-serif;color:#f6efd9}
#casino[hidden]{display:none}
#casino .box{position:relative;width:min(980px,96vw);max-height:94vh;overflow:auto;background:radial-gradient(ellipse at 50% 30%,#1f7a47,#0f4a2a 70%,#0a3520);border:3px solid #c9a24a;border-radius:22px;box-shadow:0 20px 70px #000c,inset 0 0 60px #0007;padding:18px 22px 20px}
#casino h2{margin:0;font:clamp(26px,4vh,38px) Race,serif;letter-spacing:.04em;color:#f3d98b;text-shadow:0 2px 0 #3a2a08}
#casino .top{display:flex;align-items:center;gap:14px;margin-bottom:10px}
#casino .wallet{margin-left:auto;background:#0009;border:1px solid #c9a24a88;border-radius:10px;padding:6px 14px;font-size:20px;color:#d6ff36}
#casino .x{background:#0008;color:#fff;border:1px solid #fff5;border-radius:9px;padding:8px 14px;font-size:15px;cursor:pointer}
#casino .rules{font-size:13px;color:#d8e8d8;opacity:.85;margin:4px 0 10px;line-height:1.35}
#casino .msg{min-height:30px;text-align:center;font-size:21px;font-weight:bold;color:#fff6c8;margin:8px 0;text-shadow:0 2px 4px #000}
#casino .msg.win{color:#d6ff36}#casino .msg.lose{color:#ff9a8a}
#casino .chips{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:8px 0}
#casino .chip{width:54px;height:54px;border-radius:50%;border:5px dashed #fff;font:bold 15px UI,sans-serif;color:#fff;cursor:pointer;box-shadow:0 3px 6px #0008;display:flex;align-items:center;justify-content:center}
#casino .chip.on{outline:3px solid #d6ff36;outline-offset:3px;transform:translateY(-3px)}
#casino .c10{background:#2f6fd6}#casino .c25{background:#2e9e4f}#casino .c50{background:#c8202e}#casino .c100{background:#1b1b1b}#casino .c500{background:#8e44c9}
#casino .btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px}
#casino .btn{background:linear-gradient(#f3d98b,#c9a24a);color:#2a1a04;border:0;border-radius:10px;padding:11px 20px;font:bold 17px UI,sans-serif;cursor:pointer;box-shadow:0 3px 0 #7a5a18}
#casino .btn.alt{background:linear-gradient(#3b4a40,#25302a);color:#fff;box-shadow:0 3px 0 #111}
#casino .btn:disabled{opacity:.4;cursor:default}
#casino .stake{display:inline-block;min-width:44px;padding:3px 8px;border-radius:12px;background:#000a;color:#ffe9a0;font-size:14px;font-weight:bold}
/* roulette */
#casino .rl{display:grid;grid-template-columns:52px repeat(12,1fr) 54px;gap:3px;user-select:none}
#casino .rl div{position:relative;border:1px solid #f1e6c066;border-radius:4px;text-align:center;padding:9px 0;cursor:pointer;font-weight:bold;font-size:15px}
#casino .rl div:hover{outline:2px solid #d6ff36}
#casino .rl .r{background:#b81d2a}#casino .rl .k{background:#141619}#casino .rl .z{background:#1d8a4a;grid-row:span 3;display:flex;align-items:center;justify-content:center;font-size:20px}
#casino .rl .o{background:#0d3d23}#casino .rl .hit{outline:3px solid #fff;box-shadow:0 0 14px #fff}
#casino .rl i{position:absolute;right:-4px;top:-7px;z-index:2;font-style:normal;min-width:22px;padding:2px 4px;border-radius:11px;background:#ffe066;color:#222;font-size:11px;border:2px solid #fff}
#casino .wheelwrap{display:flex;gap:18px;align-items:center;justify-content:center;margin:6px 0}
#casino canvas{max-width:100%}
#casino .hist{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;max-width:240px}
#casino .hist span{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:bold}
/* timern (gemensamma bord) */
#casino .timer{display:flex;align-items:center;gap:12px;background:#0008;border:1px solid #c9a24a66;border-radius:12px;padding:8px 14px;margin:4px 0}
#casino .timer b{font-size:19px;color:#d6ff36;min-width:250px}#casino .timer.close b,#casino .timer.spin b{color:#ffcf5a}#casino .timer.show b{color:#fff}
#casino .timer .bar{flex:1;height:8px;background:#fff2;border-radius:4px;overflow:hidden}#casino .timer .bar i{display:block;height:100%;background:linear-gradient(90deg,#d6ff36,#7bd84a);transition:width .2s linear}
#casino .ob{position:absolute;left:-5px;top:-8px;z-index:2;text-decoration:none;min-width:22px;padding:2px 5px;border-radius:11px;background:#62c8ff;color:#06233a;font-size:11px;font-weight:bold;border:2px solid #fff;box-shadow:0 2px 4px #0006;pointer-events:auto}
#casino .peers{font-size:14px;color:#f3d98b;text-align:center;min-height:18px;margin:2px 0}
#casino .shut{opacity:.55;filter:saturate(.6)}
/* lyckohjulet */
#casino .bets{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin:8px 0}
#casino .bets div{border-radius:10px;padding:8px 4px;text-align:center;cursor:pointer;border:2px solid #fff4;position:relative}
#casino .bets div:hover{border-color:#d6ff36}
#casino .bets b{display:block;font-size:20px}#casino .bets small{opacity:.9}
/* kort */
#casino .hand{display:flex;gap:8px;justify-content:center;min-height:118px;align-items:center;flex-wrap:wrap}
#casino .kc{width:76px;height:108px;background:#fdfbf4;border-radius:8px;color:#16181b;position:relative;box-shadow:0 4px 10px #0007;animation:kdeal .35s calc(var(--d)*.12s) both}
#casino .kc.red{color:#c8202e}
#casino .kc b{position:absolute;left:7px;top:4px;font-size:22px}#casino .kc i{position:absolute;right:7px;bottom:2px;font-size:22px;font-style:normal}
#casino .kc u{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:40px;text-decoration:none}
#casino .kc.back{background:repeating-linear-gradient(45deg,#8c1222 0 7px,#a8283a 7px 14px);border:4px solid #fff}
#casino .kc.held{outline:4px solid #d6ff36;transform:translateY(-8px)}
@keyframes kdeal{from{opacity:0;transform:translate(60px,-40px) rotate(8deg)}to{opacity:1}}
#casino .lbl{text-align:center;font-size:15px;color:#f3d98b;margin:6px 0 2px;letter-spacing:.05em}
#casino .hands{display:flex;gap:26px;justify-content:center;flex-wrap:wrap}
#casino .hands>div.act{outline:2px dashed #d6ff36;border-radius:12px;padding:4px}
/* bandit */
#casino .reels{display:flex;gap:12px;justify-content:center;margin:12px 0}
#casino .reel{width:120px;height:150px;overflow:hidden;background:linear-gradient(#ddd,#fff 30%,#fff 70%,#ccc);border:4px solid #c9a24a;border-radius:12px;position:relative}
#casino .reel div{position:absolute;left:0;right:0;text-align:center;font-size:72px;line-height:150px}
#casino .pay{display:grid;grid-template-columns:repeat(4,auto);gap:3px 18px;justify-content:center;font-size:15px;background:#0006;border-radius:10px;padding:8px 14px;margin:6px auto;width:max-content;max-width:100%}
#casino .hold{display:flex;gap:8px;justify-content:center}#casino .hold span{width:76px;text-align:center;font-weight:bold;color:#d6ff36;height:20px}
@media(max-width:700px){#casino .rl{grid-template-columns:34px repeat(12,1fr) 40px}#casino .rl div{font-size:11px;padding:6px 0}#casino .kc{width:56px;height:80px}#casino .kc u{font-size:28px}#casino .bets{grid-template-columns:repeat(4,1fr)}}
`
const root=document.createElement('div');root.id='casino';root.hidden=true
root.innerHTML='<style>'+css+'</style><div class="box"><div class="top"><h2></h2><div class="wallet"></div><button class="x">Lämna bordet (Esc)</button></div><div class="body"></div></div>'
document.body.append(root)
const $=s=>root.querySelector(s),body=$('.body')
let current=null,busy=false,chip=10
function wallet(){$('.wallet').textContent='Plånbok: '+kr(cash())}
function chipRow(){return '<div class="chips">'+CHIPS.map(c=>`<div class="chip c${c}${c===chip?' on':''}" data-chip="${c}">${c}</div>`).join('')+'</div>'}
function hookChips(){body.querySelectorAll('[data-chip]').forEach(e=>e.onclick=()=>{chip=+e.dataset.chip;body.querySelectorAll('[data-chip]').forEach(k=>k.classList.toggle('on',+k.dataset.chip===chip))})}
function say(t,kind=''){const m=body.querySelector('.msg');if(m){m.textContent=t;m.className='msg '+kind}}
// lägg en marker: pengarna dras direkt, som när man lägger marker på bordet
function stake(n){if(cash()<n){say('Du har inte råd med det · '+kr(cash())+' kvar','lose');return false}pay(-n);wallet();return true}

// =====================================================================  GEMENSAM TIMER (roulette och lyckohjulet)
// Kevin 0.61: alla i samma rum ser samma runda. Ingen spelare styr när det snurrar: klockan (KVM.now, rättad mot värden) delar in
// tiden i rundor: insatser → "inga fler insatser" → snurr → resultat. Värden (eller den som spelar ensam) slumpar resultatet
// när insatserna har stängt och skickar det med världsläget (KVCASINO.pack/unpack i world.js).
const now=()=>globalThis.KVM?.now?.()??Date.now()
const ROUND={roulette:{bet:25000,close:2500,spin:6500,show:6000},hjulet:{bet:20000,close:2500,spin:7000,show:5500}}
const LEN=g=>{const r=ROUND[g];return r.bet+r.close+r.spin+r.show}
function phase(g,t=now()){
 const r=ROUND[g],L=LEN(g),n=Math.floor(t/L),k=t-n*L,a=r.bet,b=a+r.close,c=b+r.spin
 const p=k<a?'bet':k<b?'close':k<c?'spin':'show'
 return {n,p,left:(p==='bet'?a:p==='close'?b:p==='spin'?c:L)-k,spinK:p==='spin'?(k-b)/r.spin:p==='show'?1:0,end:n*L+c}
}
const RES={roulette:new Map(),hjulet:new Map()}
const isHost=()=>!globalThis.KVM?.isGuest
const newResult=g=>g==='roulette'?rnd(37):rnd(54)*100+20+rnd(61)   // roulette: fack 0–36 i hjulets ordning. hjulet: fält*100 + var i fältet (20–80 %)
// resultatet för runda n. Bara när insatserna har stängt. En gäst som inte har hört något från värden slumpar själv efter en stund.
function result(g,n,make=true){
 let v=RES[g].get(n);if(v!=null||!make)return v
 const ph=phase(g),closed=n<ph.n||ph.p!=='bet'
 if(closed&&(isHost()||n<ph.n||ph.p==='show'||ph.spinK>.25)){v=newResult(g);RES[g].set(n,v);for(const k of RES[g].keys())if(k<n-8)RES[g].delete(k)}
 return v
}
const TAU=2*Math.PI,mod=(a,m)=>((a%m)+m)%m
// roulettehjulet snurrar jämnt hela tiden (medsols på skärmen), kulan åt andra hållet tills den stannar i facket
const rlAng=t=>mod(t/1000*.55,TAU)
function rlBall(t=now()){
 const ph=phase('roulette',t)
 if(ph.p==='spin'){const v=result('roulette',ph.n),e=1-Math.pow(1-ph.spinK,3)
  if(v==null)return {a:-t/1000*9,r:0}
  return {a:rlAng(ph.end)+(v+.5)/37*TAU+(1-e)*TAU*7,r:Math.max(0,(e-.7)/.3)}}
 const v=result('roulette',ph.p==='show'?ph.n:ph.n-1,false)
 return v==null?null:{a:rlAng(t)+(v+.5)/37*TAU,r:1}
}
// lyckohjulet står still mellan rundorna och snurrar fyra–fem varv in på det nya fältet (pekaren överst)
const whRest=v=>v==null?0:-(Math.floor(v/100)+(v%100)/100)/54*TAU
function whAng(t=now()){
 const ph=phase('hjulet',t)
 if(ph.p==='show')return whRest(result('hjulet',ph.n,false))
 const prev=whRest(result('hjulet',ph.n-1,false))
 if(ph.p!=='spin')return prev
 const v=result('hjulet',ph.n);if(v==null)return prev+t/1000*4
 const e=1-Math.pow(1-ph.spinK,4);return prev+(mod(whRest(v)-prev,TAU)+TAU*4)*e
}
const secs=ms=>Math.max(0,Math.ceil(ms/1000))
const PHASE_TXT={roulette:{bet:'Lägg era insatser',close:'Inga fler insatser!',spin:'Kulan rullar …',show:'Resultat'},hjulet:{bet:'Lägg era insatser',close:'Inga fler insatser!',spin:'Hjulet snurrar …',show:'Resultat'}}
function timerHTML(g){othersSig='';return `<div class="timer"><b></b><span></span><div class="bar"><i></i></div></div><div class="peers"></div>`}
// Kevin 0.62: de andras marker syns på bordet medan de spelar (blå bricka med summan, namnen när man håller musen över)
let othersSig=''
function othersTick(g){
 const list=(globalThis.KVM?.table||[]).filter(p=>p[1]===(g==='roulette'?1:2)),at={}
 for(const [name,,,bets] of list)for(const [k,v] of Object.entries(bets||{})){const o=at[k]||(at[k]={sum:0,who:[]});o.sum+=v;o.who.push(name+' '+kr(v))}
 const sig=JSON.stringify(at);if(sig===othersSig)return;othersSig=sig
 body.querySelectorAll('.ob').forEach(e=>e.remove())
 for(const [k,o] of Object.entries(at)){const cell=body.querySelector(`[data-bet="${k}"]`);if(!cell)continue
  const s=document.createElement('s');s.className='ob';s.textContent=o.sum;s.title=o.who.join(' · ');cell.append(s)}
}
function timerTick(g){
 const ph=phase(g),t=body.querySelector('.timer');if(!t)return
 const r=ROUND[g],txt=PHASE_TXT[g][ph.p]+(ph.p==='bet'?' · '+secs(ph.left)+' s':'')
 const b=t.querySelector('b');if(b.textContent!==txt)b.textContent=txt
 t.className='timer '+ph.p
 t.querySelector('i').style.width=(ph.p==='bet'?ph.left/r.bet*100:0)+'%'
 const list=(globalThis.KVM?.table||[]).filter(p=>p[1]===(g==='roulette'?1:2))
 const pe=body.querySelector('.peers'),h=list.length?'Vid bordet: '+list.map(p=>p[0]+(p[2]?' ('+kr(p[2])+')':'')).join(' · ')+(list.some(p=>p[2])?' · blå marker är deras':''):''
 if(pe.textContent!==h)pe.textContent=h
 othersTick(g)
}

// =====================================================================  ROULETTE
const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
const ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
// vilka nummer varje insats täcker och vad den betalar (x till 1)
function rlBet(key){
 if(/^n\d+$/.test(key))return {nums:[+key.slice(1)],p:35,name:key.slice(1)}
 const R=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
 const all=R(1,36)
 const T={d1:[R(1,12),2,'1–12'],d2:[R(13,24),2,'13–24'],d3:[R(25,36),2,'25–36'],c1:[all.filter(n=>n%3===1),2,'Kolumn 1'],c2:[all.filter(n=>n%3===2),2,'Kolumn 2'],c3:[all.filter(n=>n%3===0),2,'Kolumn 3'],
  lo:[R(1,18),1,'1–18'],hi:[R(19,36),1,'19–36'],ev:[all.filter(n=>n%2===0),1,'Jämn'],od:[all.filter(n=>n%2),1,'Udda'],re:[all.filter(n=>RED.has(n)),1,'Röd'],bl:[all.filter(n=>!RED.has(n)),1,'Svart']}[key]
 return {nums:T[0],p:T[1],name:T[2]}
}
const sumOf=o=>Object.values(o).reduce((a,b)=>a+b,0)
const rl={bets:{},round:null,last:{},hist:[],seen:null,msg:null,ph:''}
const numColor=n=>n===0?'#1d8a4a':RED.has(n)?'#b81d2a':'#141619'
function roulette(){
 const cell=(k,cls,t)=>`<div class="${cls}" data-bet="${k}">${t}${rl.bets[k]?'<i>'+rl.bets[k]+'</i>':''}</div>`
 let grid=cell('n0','z','0')
 for(let row=0;row<3;row++){for(let c=0;c<12;c++){const n=c*3+3-row;grid+=cell('n'+n,RED.has(n)?'r':'k',n)}grid+=cell('c'+(3-row),'o','2:1')}
 grid+='<div style="visibility:hidden"></div>'+['d1','d2','d3'].map((k,i)=>cell(k,'o',['1–12','13–24','25–36'][i]).replace('<div','<div style="grid-column:span 4"')).join('')+'<div style="visibility:hidden"></div>'
 grid+='<div style="visibility:hidden"></div>'+[['lo','1–18','o'],['ev','JÄMN','o'],['re','RÖD','r'],['bl','SVART','k'],['od','UDDA','o'],['hi','19–36','o']].map(([k,t,c])=>cell(k,c,t).replace('<div','<div style="grid-column:span 2"')).join('')+'<div style="visibility:hidden"></div>'
 const total=sumOf(rl.bets),open=phase('roulette').p==='bet'
 body.innerHTML=`<div class="rules">Europeisk roulette med en nolla. Bordet är gemensamt: alla i casinot spelar på samma hjul, och det snurrar av sig självt när tiden för insatser är slut. Klicka på bordet för att lägga marker (högerklick tar bort). Ett nummer betalar 35 till 1, dussin och kolumner 2 till 1, röd/svart, udda/jämn och 1–18/19–36 betalar 1 till 1. Kommer nollan förlorar alla yttre insatser.</div>
 ${timerHTML('roulette')}
 <div class="wheelwrap"><canvas width="250" height="250"></canvas><div class="hist">${rl.hist.map(n=>`<span style="background:${numColor(n)}">${n}</span>`).join('')}</div></div>
 <div class="msg"></div><div class="rl${open?'':' shut'}">${grid}</div>${chipRow()}
 <div class="btns"><span class="stake">Din insats: ${kr(total)}</span><button class="btn alt" data-a="clear" ${open&&total?'':'disabled'}>Ta tillbaka</button><button class="btn alt" data-a="again" ${open&&!total&&sumOf(rl.last)?'':'disabled'}>Samma igen</button><button class="btn alt" data-a="double" ${open&&total?'':'disabled'}>Dubbla</button></div>`
 if(rl.msg)say(...rl.msg)
 hookChips();timerTick('roulette');drawRl(body.querySelector('canvas'))
 const mine=n=>{const ph=phase('roulette');if(ph.p!=='bet'){say('Inga fler insatser · vänta på nästa runda');return false}rl.round=ph.n;return true}
 body.querySelectorAll('[data-bet]').forEach(e=>{
  e.onclick=()=>{if(!mine())return;if(stake(chip)){rl.bets[e.dataset.bet]=(rl.bets[e.dataset.bet]||0)+chip;rl.msg=null;roulette()}}
  e.oncontextmenu=ev=>{ev.preventDefault();if(!mine())return;const v=rl.bets[e.dataset.bet];if(v){pay(v);delete rl.bets[e.dataset.bet];wallet();roulette()}}
 })
 body.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{if(!mine())return;const a=e.dataset.a
  if(a==='clear'){pay(total);rl.bets={};wallet();roulette()}
  if(a==='again'){const need=sumOf(rl.last);if(stake(need)){rl.bets={...rl.last};roulette()}}
  if(a==='double'){if(stake(total)){for(const k in rl.bets)rl.bets[k]*=2;roulette()}}
 })
}
function drawRl(c,t=now()){
 if(!c)return
 const g=c.getContext('2d'),w=c.width,m=w/2,R=m-6,ang=rlAng(t)
 g.clearRect(0,0,w,w);g.fillStyle='#4a2c18';g.beginPath();g.arc(m,m,R,0,7);g.fill()
 for(let i=0;i<37;i++){const t0=ang+i/37*TAU,t1=t0+TAU/37,n=ORDER[i]
  g.fillStyle=numColor(n);g.beginPath();g.moveTo(m,m);g.arc(m,m,R-14,t0,t1);g.fill()
  g.save();g.translate(m,m);g.rotate((t0+t1)/2+Math.PI/2);g.fillStyle='#fff';g.font='bold 11px sans-serif';g.textAlign='center';g.fillText(n,0,-R+28);g.restore()}
 g.fillStyle='#7a5a30';g.beginPath();g.arc(m,m,R*.55,0,7);g.fill();g.fillStyle='#c9a24a';g.beginPath();g.arc(m,m,R*.14,0,7);g.fill()
 for(let k=0;k<4;k++){g.save();g.translate(m,m);g.rotate(ang+k*Math.PI/2);g.fillStyle='#c9a24a';g.fillRect(-3,-R*.5,6,R*.36);g.restore()}
 const b=rlBall(t);if(b){const rr=(R-8)-b.r*(R-8-(R-36));g.fillStyle='#fff';g.strokeStyle='#0006';g.beginPath();g.arc(m+Math.cos(b.a)*rr,m+Math.sin(b.a)*rr,6,0,7);g.fill();g.stroke()}
}
function rlSettle(v){
 const n=ORDER[v],total=sumOf(rl.bets);let win=0
 for(const [k,s] of Object.entries(rl.bets)){const b=rlBet(k);if(b.nums.includes(n))win+=s*(b.p+1)}
 rl.last={...rl.bets};rl.bets={};rl.round=null
 if(win)pay(win);wallet()
 return win?[`Utbetalning ${kr(win)} (insats ${kr(total)}${win>total?', vinst '+kr(win-total):''})`,win>=total?'win':'lose']:[`Ingen vinst (insats ${kr(total)})`,'lose']
}

// =====================================================================  LYCKOHJULET
const wh={bets:{},round:null,hist:[],seen:null,msg:null,ph:''}
function hjulet(){
 const total=sumOf(wh.bets),open=phase('hjulet').p==='bet'
 const count=k=>WHEEL_ORDER.filter(x=>x===k).length
 body.innerHTML=`<div class="rules">Lyckohjulet har 54 fält och är gemensamt för alla i casinot. Det snurrar av sig självt när tiden för insatser är slut. Satsa på ett eller flera fält. Vinner du får du tillbaka insatsen plus det fältet betalar: 1 betalar 1 till 1, 2 betalar 2 till 1, 5 → 5 till 1, 10 → 10 till 1, 20 → 20 till 1, Joker och Kvick betalar 40 till 1.</div>
 ${timerHTML('hjulet')}
 <div class="wheelwrap"><canvas width="300" height="300"></canvas><div class="hist">${wh.hist.map(k=>`<span style="background:${WHEEL_KINDS[k].c}">${k}</span>`).join('')}</div></div>
 <div class="msg"></div>
 <div class="bets${open?'':' shut'}">${Object.entries(WHEEL_KINDS).map(([k,v])=>`<div data-bet="${k}" style="background:${v.c}"><b>${v.t||k}</b><small>${v.p}:1 · ${count(k)} fält</small>${wh.bets[k]?`<br><span class="stake">${kr(wh.bets[k])}</span>`:''}</div>`).join('')}</div>
 ${chipRow()}<div class="btns"><span class="stake">Din insats: ${kr(total)}</span><button class="btn alt" data-a="clear" ${open&&total?'':'disabled'}>Ta tillbaka</button></div>`
 if(wh.msg)say(...wh.msg)
 hookChips();timerTick('hjulet');drawWh(body.querySelector('canvas'))
 body.querySelectorAll('[data-bet]').forEach(e=>e.onclick=()=>{const ph=phase('hjulet');if(ph.p!=='bet')return say('Inga fler insatser · vänta på nästa runda');wh.round=ph.n
  if(stake(chip)){wh.bets[e.dataset.bet]=(wh.bets[e.dataset.bet]||0)+chip;wh.msg=null;hjulet()}})
 body.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{if(phase('hjulet').p!=='bet')return
  if(e.dataset.a==='clear'){pay(total);wh.bets={};wallet();hjulet()}})
}
function drawWh(c,t=now()){
 if(!c)return
 const g=c.getContext('2d'),w=c.width,m=w/2,R=m-10,n=WHEEL_ORDER.length,ang=whAng(t)
 g.clearRect(0,0,w,w);g.fillStyle='#c9a24a';g.beginPath();g.arc(m,m,R+6,0,7);g.fill()
 for(let i=0;i<n;i++){const k=WHEEL_ORDER[i],t0=ang+i/n*TAU-Math.PI/2,t1=t0+TAU/n
  g.fillStyle=WHEEL_KINDS[k].c;g.beginPath();g.moveTo(m,m);g.arc(m,m,R,t0,t1);g.fill();g.strokeStyle='#f4e3b0';g.lineWidth=1;g.stroke()
  g.save();g.translate(m,m);g.rotate((t0+t1)/2+Math.PI/2);g.fillStyle='#fff';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText(k==='J'?'JOK':k==='K'?'KVI':k,0,-R+16);g.restore()}
 g.fillStyle='#2a1a10';g.beginPath();g.arc(m,m,R*.2,0,7);g.fill()
 g.fillStyle='#fff';g.beginPath();g.moveTo(m-11,2);g.lineTo(m+11,2);g.lineTo(m,24);g.fill();g.strokeStyle='#333';g.stroke()   // pekaren överst
}
function whSettle(v){
 const k=WHEEL_ORDER[Math.floor(v/100)],total=sumOf(wh.bets),s=wh.bets[k]||0,win=s?s*(WHEEL_KINDS[k].p+1):0
 wh.bets={};wh.round=null
 if(win)pay(win);wallet()
 return win?[`Utbetalning ${kr(win)} (insats ${kr(total)}${win>total?', vinst '+kr(win-total):''})`,win>=total?'win':'lose']:[`Ingen vinst (insats ${kr(total)})`,'lose']
}
// var 150:e ms (även när bordet är stängt): historik, utbetalning och att skärmen följer rundan
function sharedTick(){
 for(const [g,st,settle,name,redraw] of [['roulette',rl,rlSettle,v=>{const n=ORDER[v];return n+' '+(n===0?'grön':RED.has(n)?'röd':'svart')},roulette],['hjulet',wh,whSettle,v=>{const k=WHEEL_ORDER[Math.floor(v/100)];return 'Hjulet stannade på '+(WHEEL_KINDS[k].t||k)},hjulet]]){
  const ph=phase(g),open=current===g&&!root.hidden
  // mina insatser betalas ut när kulan/hjulet har stannat
  let msg=null
  if(sumOf(st.bets)&&st.round!=null&&(st.round<ph.n||ph.p==='show')){const v=result(g,st.round);if(v!=null){const r=settle(v);msg=[name(v)+' · '+r[0],r[1]]}}
  else if(st.round!=null&&!sumOf(st.bets))st.round=null
  const seenN=ph.p==='show'?ph.n:null
  if(seenN!=null&&st.seen!==seenN){const v=result(g,seenN);if(v!=null){st.seen=seenN
   st.hist=[g==='roulette'?ORDER[v]:WHEEL_ORDER[Math.floor(v/100)],...st.hist].slice(0,14)
   st.msg=msg||[name(v),'']}}
  else if(msg)st.msg=msg
  if(ph.p==='bet'&&st.ph!=='bet'&&st.ph)st.msg=null
  if(st.ph!==ph.p){st.ph=ph.p;if(open)redraw()}
  else if(msg&&open)redraw()
 }
}
setInterval(sharedTick,150)
function anim(){
 if(!root.hidden&&(current==='roulette'||current==='hjulet')){timerTick(current);(current==='roulette'?drawRl:drawWh)(body.querySelector('canvas'))}
 requestAnimationFrame(anim)
}
requestAnimationFrame(anim)

// =====================================================================  BLACKJACK
const bj={shoe:shoe(6),bet:0,hands:[],dealer:[],active:0,phase:'bet',ins:0,lastBet:0}
const bjVal=c=>c.r==='A'?11:['J','Q','K','10'].includes(c.r)?10:+c.r
function bjTotal(cards){let t=0,a=0;for(const c of cards){t+=bjVal(c);if(c.r==='A')a++}while(t>21&&a){t-=10;a--}return {t,soft:a>0}}
const isBJ=h=>h.cards.length===2&&bjTotal(h.cards).t===21&&!h.split
function draw(){if(bj.shoe.length<78){bj.shoe=shoe(6);say('Ny blandad sko med 6 kortlekar')}return bj.shoe.pop()}
function blackjack(msg){
 const dealerShow=bj.phase==='dealer'||bj.phase==='done'
 const dt=bjTotal(dealerShow?bj.dealer:bj.dealer.slice(0,1))
 const handsHTML=bj.hands.map((h,i)=>`<div class="${i===bj.active&&bj.phase==='play'?'act':''}"><div class="hand">${h.cards.map((c,j)=>cardHTML(c,false,j)).join('')}</div><div class="lbl">${h.cards.length?bjTotal(h.cards).t+(bjTotal(h.cards).soft&&bjTotal(h.cards).t<21?' (mjuk)':''):''} · insats ${kr(h.bet)}${h.res?' · '+h.res:''}</div></div>`).join('')
 body.innerHTML=`<div class="rules">Sex kortlekar. Kom så nära 21 som möjligt utan att gå över. Klädda kort är värda 10, ess 1 eller 11. Blackjack (ess + tiovärt kort) betalar 3 till 2, vanlig vinst 1 till 1, lika är oavgjort. Dealern tittar efter blackjack, måste ta kort på 16 och stanna på alla 17. Du får dubbla på två kort och dela ett par en gång.</div>
 <div class="lbl">DEALERN${bj.dealer.length?' · '+dt.t:''}</div><div class="hand">${bj.dealer.map((c,j)=>cardHTML(c,j===1&&!dealerShow,j)).join('')}</div>
 <div class="msg"></div><div class="hands">${handsHTML||'<div class="hand"></div>'}</div>
 ${bj.phase==='bet'||bj.phase==='done'?chipRow():''}<div class="btns">${btns()}</div>`
 if(msg)say(...msg)
 hookChips()
 body.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>bjAct(e.dataset.a))
}
function btns(){
 const h=bj.hands[bj.active]
 if(bj.phase==='bet'||bj.phase==='done')return `<span class="stake">Insats: ${kr(bj.bet)}</span><button class="btn alt" data-a="add">Lägg ${chip} kr</button><button class="btn alt" data-a="clear">Ta tillbaka</button><button class="btn alt" data-a="rebet">Samma igen</button><button class="btn" data-a="deal" ${bj.bet?'':'disabled'}>Dela ut</button>`
 if(bj.phase==='ins')return `<span class="stake">Dealern visar ess</span><button class="btn" data-a="insY">Försäkring (${kr(Math.floor(bj.hands[0].bet/2))})</button><button class="btn alt" data-a="insN">Nej tack</button>`
 if(bj.phase==='play'){
  const two=h.cards.length===2,canSplit=two&&bj.hands.length===1&&bjVal(h.cards[0])===bjVal(h.cards[1])&&cash()>=h.bet
  return `<button class="btn" data-a="hit">Kort</button><button class="btn" data-a="stand">Stanna</button><button class="btn alt" data-a="double" ${two&&cash()>=h.bet?'':'disabled'}>Dubbla</button><button class="btn alt" data-a="split" ${canSplit?'':'disabled'}>Dela</button>`
 }
 return ''
}
async function bjAct(a){
 if(busy)return
 const h=bj.hands[bj.active]
 if(a==='add'){if(bj.phase==='done'){bj.hands=[];bj.dealer=[];bj.phase='bet'}if(stake(chip)){bj.bet+=chip;blackjack()}return}
 if(a==='clear'){pay(bj.bet);bj.bet=0;wallet();if(bj.phase==='done'){bj.hands=[];bj.dealer=[];bj.phase='bet'}return blackjack()}
 if(a==='rebet'){if(bj.phase==='done'){bj.hands=[];bj.dealer=[];bj.phase='bet'}if(bj.bet)return blackjack(['Ta tillbaka markerna först']);if(!bj.lastBet)return blackjack(['Ingen förra omgång']);if(stake(bj.lastBet)){bj.bet=bj.lastBet;blackjack()}return}
 if(a==='deal'){
  if(!bj.bet)return
  bj.lastBet=bj.bet;bj.hands=[{cards:[draw()],bet:bj.bet}];bj.dealer=[draw()];bj.hands[0].cards.push(draw());bj.dealer.push(draw());bj.bet=0;bj.active=0;bj.ins=0
  if(bj.dealer[0].r==='A'&&cash()>=Math.floor(bj.hands[0].bet/2)&&!isBJ(bj.hands[0])){bj.phase='ins';return blackjack(['Försäkring? Betalar 2 till 1 om dealern har blackjack'])}
  return bjPeek()
 }
 if(a==='insY'||a==='insN'){if(a==='insY'){const v=Math.floor(bj.hands[0].bet/2);if(stake(v))bj.ins=v}return bjPeek()}
 if(bj.phase!=='play')return
 if(a==='hit'){h.cards.push(draw());const t=bjTotal(h.cards).t;if(t>21){h.res='Över 21';h.done=true;return next()}if(t===21){h.done=true;return next()}return blackjack()}
 if(a==='stand'){h.done=true;return next()}
 if(a==='double'){if(h.cards.length!==2||!stake(h.bet))return;h.bet*=2;h.doubled=true;h.cards.push(draw());if(bjTotal(h.cards).t>21)h.res='Över 21';h.done=true;return next()}
 if(a==='split'){if(!stake(h.bet))return
  const aces=h.cards[0].r==='A',b={cards:[h.cards.pop()],bet:h.bet,split:true};h.split=true
  h.cards.push(draw());b.cards.push(draw());bj.hands.push(b)
  if(aces){h.done=b.done=true;bj.phase='play';return next('Delade ess får ett kort var')}   // delade ess: ett kort var
  if(bjTotal(h.cards).t===21)h.done=true
  return next()
 }
}
async function bjPeek(){
 // dealern tittar på dolda kortet när den visar ess eller tiovärt kort
 const up=bjVal(bj.dealer[0]),dealerBJ=bjTotal(bj.dealer).t===21,p=bj.hands[0]
 if(bj.ins){if(dealerBJ){pay(bj.ins*3);wallet()}}
 if((up>=10)&&dealerBJ){bj.phase='done';const r=isBJ(p)?(pay(p.bet),'Lika · båda har blackjack'):'Dealern har blackjack';p.res=r;wallet();return blackjack([r+(bj.ins?' · försäkringen betalade '+kr(bj.ins*3):''),isBJ(p)?'':'lose'])}
 if(bj.ins)say('Dealern har inte blackjack · försäkringen förlorad')
 if(isBJ(p)){bj.phase='done';const w=p.bet+Math.floor(p.bet*1.5);pay(w);wallet();p.res='Blackjack!';return blackjack(['Blackjack! Du vinner '+kr(w-p.bet),'win'])}
 bj.phase='play';blackjack(bj.ins?['Ingen blackjack hos dealern · försäkringen förlorad']:null)
}
async function next(note){
 while(bj.active<bj.hands.length&&bj.hands[bj.active].done)bj.active++
 if(bj.active<bj.hands.length){const h=bj.hands[bj.active];if(h.cards.length===1){h.cards.push(draw());if(bjTotal(h.cards).t===21)h.done=true}return bj.hands[bj.active].done?next(note):blackjack(note?[note]:null)}
 // dealern spelar om någon hand fortfarande lever
 bj.phase='dealer';busy=true;blackjack()
 if(bj.hands.some(h=>bjTotal(h.cards).t<=21)){
  while(bjTotal(bj.dealer).t<17){await wait(650);bj.dealer.push(draw());blackjack()}
 }
 await wait(400)
 const d=bjTotal(bj.dealer).t;let net=0,parts=[]
 for(const h of bj.hands){const t=bjTotal(h.cards).t
  if(t>21){h.res='Över 21 · förlust';net-=h.bet}
  else if(d>21||t>d){pay(h.bet*2);h.res='Vinst';net+=h.bet}
  else if(t===d){pay(h.bet);h.res='Lika'}
  else{h.res='Förlust';net-=h.bet}}
 busy=false;bj.phase='done';wallet()
 blackjack([(d>21?'Dealern går över 21 · ':'Dealern har '+d+' · ')+(net>0?'Du vinner '+kr(net):net<0?'Du förlorar '+kr(-net):'Oavgjort'),net>0?'win':net<0?'lose':''])
}

// =====================================================================  BACCARAT
const bc={shoe:shoe(8),bets:{},p:[],b:[],hist:[]}
const bcVal=c=>['10','J','Q','K'].includes(c.r)?0:c.r==='A'?1:+c.r
const bcTot=h=>h.reduce((s,c)=>s+bcVal(c),0)%10
function baccarat(msg){
 const total=Object.values(bc.bets).reduce((a,b)=>a+b,0)
 const spot=(k,name,pays,col)=>`<div data-bet="${k}" style="background:${col}"><b>${name}</b><small>${pays}</small>${bc.bets[k]?`<br><span class="stake">${kr(bc.bets[k])}</span>`:''}</div>`
 body.innerHTML=`<div class="rules">Punto Banco med 8 kortlekar. Satsa på vilken hand som kommer närmast 9: Spelare betalar 1 till 1, Bank 19 till 20 (5 % provision), Oavgjort 8 till 1. Blir det oavgjort får du tillbaka insatser på Spelare och Bank. Ess = 1, klädda kort och tior = 0, bara entalssiffran räknas. Tredje kortet dras enligt de vanliga reglerna.</div>
 <div class="hands"><div><div class="lbl">SPELARE${bc.p.length?' · '+bcTot(bc.p):''}</div><div class="hand">${bc.p.map((c,i)=>cardHTML(c,false,i)).join('')}</div></div><div><div class="lbl">BANK${bc.b.length?' · '+bcTot(bc.b):''}</div><div class="hand">${bc.b.map((c,i)=>cardHTML(c,false,i)).join('')}</div></div></div>
 <div class="msg"></div><div class="bets" style="grid-template-columns:repeat(3,1fr)">${spot('p','SPELARE','1:1','#1f4f8a')}${spot('t','OAVGJORT','8:1','#1d6b3a')}${spot('b','BANK','19:20','#8a1f2a')}</div>
 ${chipRow()}<div class="btns"><span class="stake">Insats: ${kr(total)}</span><button class="btn alt" data-a="clear">Ta tillbaka</button><button class="btn" data-a="deal">Dela ut</button></div>
 <div class="hist" style="max-width:none;margin-top:8px">${bc.hist.map(k=>`<span style="background:${k==='p'?'#1f4f8a':k==='b'?'#8a1f2a':'#1d6b3a'}">${k==='p'?'S':k==='b'?'B':'O'}</span>`).join('')}</div>`
 if(msg)say(...msg)
 hookChips()
 body.querySelectorAll('[data-bet]').forEach(e=>e.onclick=()=>{if(busy)return;if(stake(chip)){bc.bets[e.dataset.bet]=(bc.bets[e.dataset.bet]||0)+chip;bc.p=[];bc.b=[];baccarat()}})
 body.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{if(busy)return
  if(e.dataset.a==='clear'){pay(total);bc.bets={};wallet();baccarat()}
  if(e.dataset.a==='deal')dealBc()})
}
// tredjekortsreglerna: spelaren drar på 0–5; banken drar beroende på sin summa och spelarens tredje kort
function bankerDraws(b,p3){
 if(p3==null)return b<=5
 if(b<=2)return true
 if(b===3)return p3!==8
 if(b===4)return p3>=2&&p3<=7
 if(b===5)return p3>=4&&p3<=7
 if(b===6)return p3===6||p3===7
 return false
}
async function dealBc(){
 const total=Object.values(bc.bets).reduce((a,b)=>a+b,0)
 if(!total)return say('Lägg en insats först')
 busy=true;body.querySelectorAll('.btn').forEach(b=>b.disabled=true)
 if(bc.shoe.length<20){bc.shoe=shoe(8)}
 const d=()=>bc.shoe.pop()
 bc.p=[d()];bc.b=[d()];bc.p.push(d());bc.b.push(d());baccarat();await wait(900)
 let p=bcTot(bc.p),b=bcTot(bc.b),p3=null
 if(p<8&&b<8){
  if(p<=5){bc.p.push(d());p3=bcVal(bc.p[2]);p=bcTot(bc.p);baccarat();await wait(800)}
  if(bankerDraws(b,p3)){bc.b.push(d());b=bcTot(bc.b);baccarat();await wait(800)}
 }
 const res=p>b?'p':b>p?'b':'t'
 let back=0
 if(res==='t'){back+=(bc.bets.t||0)*9+(bc.bets.p||0)+(bc.bets.b||0)}
 else if(res==='p')back+=(bc.bets.p||0)*2
 else back+=(bc.bets.b||0)+Math.floor((bc.bets.b||0)*.95)
 if(back)pay(back)
 bc.hist=[res,...bc.hist].slice(0,30);bc.bets={};busy=false;wallet()
 const net=back-total
 baccarat([`${res==='p'?'Spelaren vinner':res==='b'?'Banken vinner':'Oavgjort'} ${p} mot ${b}`+(net>0?` · Du vinner ${kr(net)}`:net<0?` · Du förlorar ${kr(-net)}`:' · Insatsen tillbaka'),net>0?'win':net<0?'lose':''])
}

// =====================================================================  ENARMAD BANDIT
// Varje hjul har 20 lägen: 6 körsbär, 4 citroner, 4 apelsiner, 3 klockor, 2 stjärnor och en sjua. Återbetalning ca 92 %.
const STRIP=['🍒','🍋','🍊','🔔','🍒','⭐','🍋','🍊','🍒','7️⃣','🔔','🍒','🍋','🍊','⭐','🍒','🔔','🍋','🍊','🍒']
const PAYS=[['7️⃣7️⃣7️⃣',500],['⭐⭐⭐',100],['🔔🔔🔔',40],['🍊🍊🍊',20],['🍋🍋🍋',15],['🍒🍒🍒',8],['🍒🍒 (två första)',2]]
const sl={bet:10,pos:[0,9,3],auto:false}
function bandit(){
 body.innerHTML=`<div class="rules">Tre hjul. Dra i spaken (eller tryck Snurra). Tre lika på raken vinner, och två körsbär på de två första hjulen ger dubbla insatsen tillbaka. Vinsten är insatsen gånger talet i tabellen.</div>
 <div class="reels">${[0,1,2].map(i=>`<div class="reel"><div>${STRIP[sl.pos[i]]}</div></div>`).join('')}</div>
 <div class="msg"></div>
 <div class="pay">${PAYS.map(([s,p])=>`<span>${s}</span><b>× ${p}</b>`).join('')}</div>
 <div class="btns"><span class="stake">Insats per snurr</span>${[10,25,50,100].map(v=>`<button class="btn ${v===sl.bet?'':'alt'}" data-bet="${v}">${v} kr</button>`).join('')}<button class="btn" data-a="spin">Snurra</button></div>`
 body.querySelectorAll('[data-bet]').forEach(e=>e.onclick=()=>{if(busy)return;sl.bet=+e.dataset.bet;bandit()})
 body.querySelector('[data-a]').onclick=spinSlot
}
async function spinSlot(){
 if(busy)return
 if(!stake(sl.bet))return
 busy=true;say('Snurrar …');body.querySelectorAll('.btn').forEach(b=>b.disabled=true)
 const res=[rnd(20),rnd(20),rnd(20)],reels=[...body.querySelectorAll('.reel div')]
 const t0=performance.now(),stopAt=[900,1500,2100]
 await new Promise(done=>{const step=t=>{const el=t-t0;let all=true
  reels.forEach((r,i)=>{if(el<stopAt[i]){all=false;r.textContent=STRIP[Math.floor(el/60+i*7)%20];r.style.transform=`translateY(${(el/3)%30-15}px)`}else{r.textContent=STRIP[res[i]];r.style.transform=''}})
  if(all)done();else requestAnimationFrame(step)};requestAnimationFrame(step)})
 sl.pos=res
 const s=res.map(i=>STRIP[i]);let mult=0
 if(s[0]===s[1]&&s[1]===s[2])mult={'7️⃣':500,'⭐':100,'🔔':40,'🍊':20,'🍋':15,'🍒':8}[s[0]]
 else if(s[0]==='🍒'&&s[1]==='🍒')mult=2
 const win=sl.bet*mult
 if(win)pay(win);wallet();busy=false
 body.querySelectorAll('.btn').forEach(b=>b.disabled=false)
 say(win?`${s.join(' ')} · Du vinner ${kr(win)}!`:`${s.join(' ')} · Ingen vinst`,win?'win':'lose')
}

// =====================================================================  VIDEOPOKER (Jacks or Better 9/6)
const VP=[['Royal flush',250],['Färgstege',50],['Fyrtal',25],['Kåk',9],['Färg',6],['Stege',4],['Triss',3],['Två par',2],['Knektar eller bättre',1]]
const vp={deck:[],cards:[],held:[false,false,false,false,false],bet:10,phase:'bet'}
function vpRank(cards){
 const v=cards.map(c=>RANKS.indexOf(c.r)+1).map(n=>n===1?14:n).sort((a,b)=>a-b)
 const flush=cards.every(c=>c.s===cards[0].s)
 const uniq=[...new Set(v)],wheel=uniq.length===5&&v.join()==='2,3,4,5,14'
 const straight=uniq.length===5&&(v[4]-v[0]===4||wheel)
 const counts=Object.values(v.reduce((m,n)=>(m[n]=(m[n]||0)+1,m),{})).sort((a,b)=>b-a)
 if(straight&&flush&&v[0]===10)return 0
 if(straight&&flush)return 1
 if(counts[0]===4)return 2
 if(counts[0]===3&&counts[1]===2)return 3
 if(flush)return 4
 if(straight)return 5
 if(counts[0]===3)return 6
 if(counts[0]===2&&counts[1]===2)return 7
 if(counts[0]===2){const pair=+Object.entries(v.reduce((m,n)=>(m[n]=(m[n]||0)+1,m),{})).find(([,c])=>c===2)[0];if(pair>=11)return 8}
 return -1
}
function poker(msg){
 body.innerHTML=`<div class="rules">Du får fem kort. Klicka på korten du vill behålla och tryck Byt – de andra byts ut en gång. Lägsta vinsten är ett par knektar eller bättre. Vinsten är insatsen gånger talet i tabellen.</div>
 <div class="pay">${VP.map(([n,p],i)=>`<span style="${vp.phase==='done'&&vpRank(vp.cards)===i?'color:#d6ff36;font-weight:bold':''}">${n}</span><b>× ${p}</b>`).join('')}</div>
 <div class="hand">${vp.cards.length?vp.cards.map((c,i)=>cardHTML(c,false,i).replace('class="kc','data-i="'+i+'" class="kc'+(vp.held[i]?' held':''))).join(''):''}</div>
 <div class="hold">${vp.cards.map((c,i)=>`<span>${vp.held[i]?'BEHÅLL':''}</span>`).join('')}</div>
 <div class="msg"></div>
 <div class="btns">${vp.phase==='hold'?'<button class="btn" data-a="draw">Byt kort</button>':`<span class="stake">Insats</span>${[10,25,50,100].map(v=>`<button class="btn ${v===vp.bet?'':'alt'}" data-bet="${v}">${v} kr</button>`).join('')}<button class="btn" data-a="deal">Dela ut</button>`}</div>`
 if(msg)say(...msg)
 body.querySelectorAll('[data-bet]').forEach(e=>e.onclick=()=>{vp.bet=+e.dataset.bet;poker()})
 body.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{if(vp.phase!=='hold')return;vp.held[+e.dataset.i]=!vp.held[+e.dataset.i];poker()})
 body.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{
  if(e.dataset.a==='deal'){if(!stake(vp.bet))return;vp.deck=shoe(1);vp.cards=vp.deck.splice(0,5);vp.held=[false,false,false,false,false];vp.phase='hold';const r=vpRank(vp.cards);poker([r>=0?'Du har redan '+VP[r][0].toLowerCase()+' · välj kort att behålla':'Välj kort att behålla'])}
  if(e.dataset.a==='draw'){vp.cards=vp.cards.map((c,i)=>vp.held[i]?c:vp.deck.shift());vp.phase='done';const r=vpRank(vp.cards),win=r>=0?vp.bet*VP[r][1]:0;if(win)pay(win);wallet();vp.held=[false,false,false,false,false];poker([r>=0?`${VP[r][0]} · Du vinner ${kr(win)}!`:'Ingen vinst',r>=0?'win':'lose'])}
 })
}

// =====================================================================  öppna och stänga
const GAMES={roulette:['Roulette',roulette],hjulet:['Lyckohjulet',hjulet],blackjack:['Blackjack',blackjack],baccarat:['Baccarat',baccarat],bandit1:['Enarmad bandit',bandit],bandit2:['Enarmad bandit',bandit],poker:['Videopoker',poker]}
function refundTable(){
 // lämnar man mitt i en omgång får man tillbaka marker som ligger på bordet (men inte en hand som redan är utdelad)
 const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)
 // gemensamma bord: insatserna går att ta tillbaka så länge rundan tar emot insatser
 for(const [g,st] of [['roulette',rl],['hjulet',wh]])if(current===g&&phase(g).p==='bet'&&st.round===phase(g).n){pay(sum(st.bets));st.bets={};st.round=null}
 if(current==='baccarat'&&!busy){pay(sum(bc.bets));bc.bets={}}
 if(current==='blackjack'&&(bj.phase==='bet'||bj.phase==='done')){pay(bj.bet);bj.bet=0}
}
globalThis.KVCASINO={
 get isOpen(){return !root.hidden},
 names:Object.fromEntries(Object.entries(GAMES).map(([k,v])=>[k,v[0]])),
 open(game){
  if(!GAMES[game])return
  current=game;root.hidden=false;$('h2').textContent=GAMES[game][0];wallet()
  // blackjackhanden som var klar börjar om
  if(game==='blackjack'&&bj.phase==='done'){bj.hands=[];bj.dealer=[];bj.phase='bet'}
  GAMES[game][1]()
 },
 close(){
  if(root.hidden)return
  if(busy)return say('Vänta tills omgången är klar')
  for(const [g,st] of [['roulette',rl],['hjulet',wh]])if(current===g&&sumOf(st.bets)&&phase(g).p!=='bet')return say(g==='roulette'?'Vänta tills kulan har stannat':'Vänta tills hjulet har stannat')
  if(current==='blackjack'&&['play','ins'].includes(bj.phase))return say('Spela klart handen först')
  if(current==='poker'&&vp.phase==='hold')return say('Byt kort först')
  refundTable();root.hidden=true;current=null;globalThis.KVCASINO.onclose?.()
 },
 onclose:null,
 // Kevin 0.61: nätet. pack (värden): de senaste stängda rundornas resultat. unpack (gäst): ta emot dem. me: vilket bord jag sitter vid och min insats.
 pack(){const o=[];for(const g of ['roulette','hjulet']){const ph=phase(g),n=ph.p==='bet'?ph.n-1:ph.n,v=result(g,n);o.push(n,v??-1)}return o},
 unpack(d){if(!Array.isArray(d)||d.length!==4)return
  [['roulette',d[0],d[1],37],['hjulet',d[2],d[3],5400]].forEach(([g,n,v,max])=>{n=Math.floor(+n);v=Math.floor(+v)
   if(!Number.isFinite(n)||!Number.isFinite(v)||v<0||v>=max||Math.abs(n-phase(g).n)>3)return
   if(g==='hjulet'&&(v%100<20||v%100>80))return
   RES[g].set(n,v)})},
 me(){if(root.hidden||!(current==='roulette'||current==='hjulet'))return 0;const b=(current==='roulette'?rl:wh).bets;return [current==='roulette'?1:2,sumOf(b),b]},   // Kevin 0.62: med var markerna ligger
 // för 3D-rummet: roulettehjulets och lyckohjulets vinkel just nu (samma för alla)
 angles(){const t=now();return {rl:rlAng(t),wh:whAng(t)}},
 // för test: regler som går att kontrollera utan att spela
 _test:{rlBet,bjTotal,bcTot,bankerDraws,vpRank,WHEEL_ORDER,ORDER,STRIP,phase,result,RES,ROUND,state:{bj,bc,vp,rl,wh,sl}}
}
$('.x').onclick=()=>globalThis.KVCASINO.close()
