// Fyren (Filip): vad spelaren har gjort. En enda liten sparfil per spelare, bara lokalt. Inget av detta skickas till andra.
import {VAL} from './fyrbas.js'
import {BEVIS,LOST,FYND} from './fyrmanus.js'
export const STEG=['signe','arvid','m_rask','arvid2','majken','m_tora','majken2','ragnar','m_josef','ragnar2','henrik','m_sterner','henrik2','ulla','m_notarie','ulla2','vera','m_ingrid','vera2','katt','m_elof','katt2','slut','klar']
export const MINNEN=['rask','tora','josef','sterner','notarie','ingrid','elof']
const tom=()=>({v:1,steg:'signe',hand:0,marke:0,morse:null,klipp:null,bevis:[],lost:[],fynd:[],val:{},sedd:{},sido:[],rader:[],framl:[],klara:[],slut:null,tid:0,bel:0})
export function stat({las=()=>null,skriv=()=>{},handelse=()=>{}}={}){
 let d=tom();try{const a=las();if(a&&a.v===1&&STEG.includes(a.steg))d={...tom(),...a}}catch{}
 const q={get d(){return d},handelse,spara(){try{skriv(d)}catch{}},nr:()=>STEG.indexOf(d.steg),efter:s=>STEG.indexOf(d.steg)>STEG.indexOf(s),nolla(allt){const g=d;d=tom();if(!allt){d.hand=g.hand;d.marke=g.marke;d.fynd=g.fynd;d.framl=g.framl;d.bel=g.bel;d.varv=(g.varv||0)+1}VAL.hand=d.hand;VAL.marke=d.marke;q.spara()},
  till(s){if(STEG.indexOf(s)>STEG.indexOf(d.steg)){d.steg=s;q.spara();handelse('steg',s)}},
  bevis(id){const l=BEVIS[id]?d.bevis:d.lost;if(!l.includes(id)){l.push(id);q.spara();handelse('bevis',id);return true}},
  fynd(id){if(!d.fynd.includes(id)){d.fynd.push(id);q.spara();handelse('fynd',id);return true}},
  har:id=>d.bevis.includes(id)||d.lost.includes(id)||d.fynd.includes(id),
  satt(k,v){d.val[k]=v;q.spara()},sido(id){if(!d.sido.includes(id)){d.sido.push(id);q.spara()}},titta(id){if(id)d.sedd[id]=(d.sedd[id]||0)+1},
  rad(t){d.rader.push(t);q.spara()},framling(id){if(!d.framl.includes(id)){d.framl.push(id);q.spara();handelse('framling',id)}},
  // villkor i manuset: 'val.arvid=sant', 'val.arvid', '!bevis.remsa', 'sido.vera', 'slut=tala'. & betyder och
  ar(s){return s.split('&').every(v=>{v=v.trim();const n=v[0]==='!';if(n)v=v.slice(1);const [k,ar]=v.split('='),[a,b]=k.split('.');let x=a==='val'?d.val[b]:a==='bevis'||a==='fynd'||a==='lost'?(q.har(b)?1:undefined):a==='sido'?(d.sido.includes(b)?1:undefined):a==='sedd'?d.sedd[b]:d[a];const r=ar==null?!!x:String(x)===ar;return n?!r:r})},
  alla:()=>d.bevis.length>=Object.keys(BEVIS).length&&d.fynd.length>=Object.keys(FYND).length}
 VAL.hand=d.hand;VAL.marke=d.marke;return q}
