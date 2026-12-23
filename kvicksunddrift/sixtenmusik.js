// Musiken till mysteriet (Filip 0.201). Inga ljudfiler: allt spelas av små instrument som räknas fram här.
// slinga('sorg') spelar ett stycke tills nästa kommer, slinga('kapitel',6) i sex sekunder. stamning('skog') är det tysta ljudet runt om på en plats.
// Ett stycke: {bpm, takter:[ackord per takt], stamma:[[instrument, volym, noter per takt]]}. Noterna: 'A4/1 C5/.5 ./2' = ton/slag, punkt = paus.
import {lj,min,max,random,PI,sin,exp} from './sixtenbas.js'

const TON={C:-9,'C#':-8,D:-7,'D#':-6,E:-5,F:-4,'F#':-3,G:-2,'G#':-1,A:0,'A#':1,B:2}
export const hz=s=>{const m=s.match(/^([A-G]#?)(\d)$/);return 440*2**((TON[m[1]]+(m[2]-4)*12)/12)}
const ACK={Am:['A2','E3','A3','C4','E4'],F:['F2','C3','A3','C4','F4'],C:['C3','G3','C4','E4','G4'],G:['G2','D3','B3','D4','G4'],Dm:['D3','A3','D4','F4','A4'],Em:['E2','B2','G3','B3','E4'],E:['E2','B2','G#3','B3','E4'],E7:['E2','B2','G#3','D4','E4'],
 Fmaj:['F2','C3','A3','C4','E4'],Asus:['A2','E3','A3','D4','E4'],A:['A2','E3','A3','C#4','E4'],D:['D3','A3','D4','F#4','A4'],Bdim:['B2','F3','B3','D4','F4'],Gm:['G2','D3','G3','A#3','D4'],Cm:['C3','G3','C4','D#4','G4'],'A#':['A#2','F3','A#3','D4','F4'],'D#':['D#3','A#3','D#4','G4','A#4'],Esus:['E2','B2','A3','B3','E4']}
export const VISAN=['A4','C5','E5','D5','B4','A4']   // Vega-visan: speldosan, och slutet

// ---------------------------------------------------------------- rummet: en efterklang som räknas fram
const rum=new WeakMap()
function buss(c,ut){
 let r=rum.get(ut);if(r)return r
 const n=c.sampleRate*2.6|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let lp=0;for(let i=0;i<n;i++){const t=i/c.sampleRate;lp+=((random()*2-1)-lp)*(.55-.4*min(1,t/2.2));d[i]=lp*exp(-t*2.3)*(t<.012?t/.012:1)}}
 const k=c.createConvolver(),s=c.createGain(),m=c.createGain(),q=c.createDynamicsCompressor();k.buffer=b;s.gain.value=.55;m.gain.value=1;q.threshold.value=-14;q.ratio.value=3;q.attack.value=.02;q.release.value=.3
 k.connect(s).connect(m);m.connect(q).connect(ut);r={klang:k,torr:m};rum.set(ut,r);return r}

// ---------------------------------------------------------------- instrumenten: (c, ut, frekvens, tid, längd, volym)
const env=(c,ut,t,a,d,v,slapp)=>{const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);if(slapp){g.gain.setValueAtTime(v,t+max(a,d));g.gain.linearRampToValueAtTime(.0001,t+max(a,d)+slapp)}else g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(ut);return g}
const osc=(c,typ,f,t,s,ut,ned=0)=>{const o=c.createOscillator();o.type=typ;o.frequency.setValueAtTime(f,t);if(ned)o.detune.value=ned;o.connect(ut);o.start(t);o.stop(s);return o}
const filt=(c,typ,f,q,ut)=>{const l=c.createBiquadFilter();l.type=typ;l.frequency.value=f;l.Q.value=q;l.connect(ut);return l}
let brusB=null
const brus=(c,t,s,ut)=>{if(!brusB||brusB.sampleRate!==c.sampleRate){brusB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=brusB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1}const o=c.createBufferSource();o.buffer=brusB;o.loop=true;o.connect(ut);o.start(t,random());o.stop(s)}
const INS={
 piano(c,ut,f,t,d,v){const L=min(3.2,.9+260/f*1.1+d*.6),g=env(c,ut,t,.004,L,v),l=filt(c,'lowpass',min(7000,f*5+900),.3,g);osc(c,'triangle',f,t,t+L+.1,l);const h=env(c,l,t,.002,L*.4,.45);osc(c,'sine',f*2.003,t,t+L*.45,h);const k=env(c,g,t,.001,.035,.12);brus(c,t,t+.05,filt(c,'bandpass',1900,1,k))},
 dosa(c,ut,f,t,d,v){const g=env(c,ut,t,.002,1.7,v);osc(c,'sine',f*2,t,t+1.8,g);const h=env(c,ut,t,.001,.5,v*.32);osc(c,'sine',f*2*3.01,t,t+.55,h);const k=env(c,ut,t,.001,.14,v*.16);osc(c,'sine',f*2*6.27,t,t+.2,k)},
 strak(c,ut,f,t,d,v){const s=t+d+.7,g=env(c,ut,t,min(.45,d*.4),d,v*.42,.65),l=filt(c,'lowpass',min(3600,500+f*2.1),.5,g);const os=[-7,6,1].map((n,i)=>osc(c,i===2?'triangle':'sawtooth',f,t,s,l,n));const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=5.1;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(9,t+min(1,d));lf.connect(lg);for(const o of os)lg.connect(o.detune);lf.start(t);lf.stop(s)},
 cello(c,ut,f,t,d,v){const s=t+d+.4,g=env(c,ut,t,min(.14,d*.3),d,v*.62,.35),l=filt(c,'lowpass',min(2400,420+f*3.2),.9,g),os=[osc(c,'sawtooth',f,t,s,l,-3),osc(c,'sawtooth',f,t,s,l,4)];const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(14,t+min(.8,d*.8));lf.connect(lg);for(const o of os)lg.connect(o.detune);lf.start(t);lf.stop(s)},
 horn(c,ut,f,t,d,v){const s=t+d+.5,g=env(c,ut,t,min(.18,d*.4),d,v*.6,.4),l=filt(c,'lowpass',300,.8,g);l.frequency.setValueAtTime(300,t);l.frequency.linearRampToValueAtTime(min(2600,f*4.5),t+min(.4,d*.7));osc(c,'sawtooth',f,t,s,l,-4);osc(c,'square',f,t,s,l,3)},
 bas(c,ut,f,t,d,v){const g=env(c,ut,t,.02,d*1.05,v),l=filt(c,'lowpass',420,.4,g);osc(c,'triangle',f,t,t+d*1.1+.1,l);osc(c,'sine',f,t,t+d*1.1+.1,g)},
 knapp(c,ut,f,t,d,v){const g=env(c,ut,t,.003,.32,v),l=filt(c,'lowpass',f*4+500,1,g);osc(c,'sawtooth',f,t,t+.38,l)},      // pizzicato
 puka(c,ut,f,t,d,v){const g=env(c,ut,t,.004,.9,v),o=osc(c,'sine',f*1.7,t,t+1,g);o.frequency.exponentialRampToValueAtTime(f,t+.07);const h=env(c,ut,t,.001,.05,v*.5);brus(c,t,t+.07,filt(c,'lowpass',520,.5,h))},
 virvel(c,ut,f,t,d,v){const h=env(c,ut,t,.001,.09,v*.5);brus(c,t,t+.12,filt(c,'bandpass',1700,.6,h))},
 hatt(c,ut,f,t,d,v){const h=env(c,ut,t,.001,.035,v*.35);brus(c,t,t+.05,filt(c,'highpass',6200,.6,h))},
 drone(c,ut,f,t,d,v){const s=t+d+1.6,g=env(c,ut,t,min(1.5,d*.5),d,v*.5,1.5),l=filt(c,'lowpass',210,1.4,g);l.frequency.linearRampToValueAtTime(420,t+d*.6);l.frequency.linearRampToValueAtTime(190,t+d);for(const n of [-9,0,8])osc(c,'sawtooth',f,t,s,l,n)},
 sonar(c,ut,f,t,d,v){const g=env(c,ut,t,.004,1.6,v);osc(c,'sine',f,t,t+1.7,g)},
 klocka(c,ut,f,t,d,v){for(const [k,a,l] of [[1,1,2.8],[2.01,.5,2],[2.98,.34,1.4],[4.2,.2,.8]]){const g=env(c,ut,t,.002,l,v*a*.6);osc(c,'sine',f*k,t,t+l+.1,g)}}}

// ---------------------------------------------------------------- styckena
const arp=(a,m)=>a.split(' ').map(k=>{const q=ACK[k];return m.split(' ').map(n=>n==='.'?'./.5':q[+n]+'/.5').join(' ')})   // brutna ackord: tonernas nummer i ackordet, åttondelar
const lagga=(a,okt=0)=>a.split(' ').map(k=>ACK[k])
const V1=['A4/1 C5/1 E5/2','D5/1 B4/1 G4/2','A4/1 C5/1 F5/2','E5/1 D5/1 B4/2','A4/1 C5/1 E5/2','G5/1 E5/1 D5/2','C5/1 D5/1 E5/1 C5/1','B4/2 G#4/2']   // visan
const V2=['C5/1.5 D5/.5 E5/2','E5/1 D5/1 C5/1 D5/1','F5/1.5 E5/.5 D5/2','E5/3 ./1','A5/1.5 G5/.5 E5/2','G5/1 E5/1 D5/1 B4/1','C5/1 E5/1 D5/1 C5/1','A4/4']
const VA='Am G F E Am G F E'.split(' '),VB='Am C Dm E7 Am G F Am'
const LAT={
 sorg:{niva:0.55,bpm:66,takt:4,n:16,st:[['piano',.16,arp('Am F C G Dm Am E E7 Am F C G Dm E Am Am','0 2 3 4 3 2 3 2')],['strak',.10,'Am F C G Dm Am E E7 Am F C G Dm E Am Am'],['cello',.17,['./4','./4','E4/3 D4/1','B3/4','A3/2 C4/2','E4/4','D4/2 B3/2','G#3/4','A3/1 C4/1 E4/2','F4/2 E4/2','G4/3 E4/1','D4/4','F4/2 D4/2','E4/2 G#3/2','A3/4','./4']],['bas',.20,['A2/4','F2/4','C3/4','G2/4','D3/4','A2/4','E2/4','E2/4','A2/4','F2/4','C3/4','G2/4','D3/4','E2/4','A2/4','A2/4']]]},
 mystik:{niva:0.75,bpm:76,takt:4,n:8,st:[['drone',.22,['E2/4','E2/4','C2/4','C2/4','E2/4','E2/4','A#2/4','B2/4']],['dosa',.055,['./2 E4/1 B4/1','A#4/2 ./2','./2 E4/1 C5/1','B4/2 ./2','./1 G4/1 F#4/1 E4/1','A#4/3 ./1','./2 D5/1 C#5/1','B4/4']],['strak',.07,['./4','B3/4','G3/4','./4','./4','E4/4','D4/4','D#4/4']],['puka',.17,['E2/2 ./2','./4','C2/2 ./2','./4','E2/2 ./2','./4','A#2/2 ./2','B2/1 B2/1 ./2']]]},
 varm:{niva:0.95,bpm:92,takt:4,n:8,st:[['piano',.14,arp('C G Am F C G F G','2 4 3 4 2 4 3 4')],['knapp',.13,['C3/1 G3/1 C3/1 G3/1','G2/1 D3/1 G2/1 D3/1','A2/1 E3/1 A2/1 E3/1','F2/1 C3/1 F2/1 C3/1','C3/1 G3/1 C3/1 G3/1','G2/1 D3/1 G2/1 D3/1','F2/1 C3/1 F2/1 C3/1','G2/1 D3/1 G2/1 B2/1']],['cello',.12,['./4','./4','E4/2 C4/2','A3/4','./4','D4/1.5 B3/.5 G3/2','A3/2 C4/2','D4/4']],['dosa',.05,['E5/1 G5/1 E5/2','D5/2 B4/2','C5/1 E5/1 A5/2','G5/2 F5/2','E5/1 G5/1 C5/2','D5/2 ./2','F5/1 E5/1 C5/2','D5/4']]]},
 jakt:{niva:0.52,bpm:148,takt:4,n:8,st:[['cello',.17,Array.from({length:8},(_,i)=>[['A2','A2','C3','A2','A2','D#3','D3','C3'],['A2','A2','C3','A2','E3','D#3','D3','C3'],['F2','F2','A2','F2','F2','B2','A2','F2'],['E2','E2','G#2','E2','B2','A#2','A2','G#2']][i%4].map(n=>n+'/.5').join(' '))],['puka',.34,['A2/1 ./1 A2/.5 A2/.5 ./1','A2/1 ./1.5 A2/.5 A2/1','F2/1 ./1 F2/.5 F2/.5 ./1','E2/1 E2/1 E2/.5 E2/.5 E2/1','A2/1 ./1 A2/.5 A2/.5 ./1','A2/1 ./1.5 A2/.5 A2/1','F2/1 ./1 F2/.5 F2/.5 ./1','E2/.5 E2/.5 E2/.5 E2/.5 E2/1 E2/1']],['virvel',.16,Array(8).fill('./1 A4/1 ./1 A4/.5 A4/.5')],['hatt',.10,Array(8).fill('A4/.5 A4/.5 A4/.5 A4/.5 A4/.5 A4/.5 A4/.5 A4/.5')],['horn',.13,['./4','A3/3 C4/1','./4','B3/2 G#3/2','./4','E4/3 D#4/1','D4/2 C4/2','B3/4']],['strak',.08,['E4/4','D#4/4','D4/4','D4/4','E4/4','F4/4','F4/4','E4/4']]]},
 spanning:{niva:0.58,bpm:58,takt:4,n:8,st:[['puka',.42,Array(8).fill('E2/.4 E2/1.6 E2/.4 E2/1.6')],['drone',.26,['E2/4','E2/4','F2/4','F2/4','F#2/4','F#2/4','G2/4','G#2/4']],['strak',.075,['B4/4','B4/4','C5/4','C5/4','C#5/4','C#5/4','D5/4','D#5/4']],['knapp',.09,['./2 E3/.5 ./1.5','./2.5 A#3/.5 ./1','./2 F3/.5 ./1.5','./3 B3/.5 ./.5','./2 F#3/.5 ./1.5','./2.5 C4/.5 ./1','./2 G3/.5 ./1.5','./1 G#3/.5 ./.5 B3/.5 ./1.5']]]},
 djup:{niva:0.6,bpm:52,takt:4,n:8,st:[['drone',.30,['A1/4','A1/4','F1/4','F1/4','A1/4','A1/4','C2/4','B1/4']],['strak',.09,['E3/4','F3/4','E3/4','D#3/4','E3/4','G3/4','F3/4','E3/4']],['sonar',.085,['./2 E6/2','./4','./2 E6/2','./4','./2 E6/2','./4','./2 F6/2','./4']],['dosa',.04,['./4','./2 A4/1 C5/1','./4','./2 E5/2','./4','./2 D5/1 B4/1','./4','A4/4']]]},
 visan:{niva:0.95,bpm:84,takt:4,n:16,st:[['dosa',.085,[...V1,...V2]],['piano',.11,[...Array(4).fill('./4'),...arp('Am G F E','0 2 3 4 3 2 3 2'),...arp(VB,'0 2 3 4 3 2 3 2')]],['strak',.10,[...Array(8).fill('./4'),...lagga(VB)]],['bas',.16,[...Array(4).fill('./4'),'A2/4','G2/4','F2/4','E2/4','A2/4','C3/4','D3/4','E2/4','A2/4','G2/4','F2/4','A2/4']]]},
 finalen:{niva:0.62,bpm:88,takt:4,n:24,st:[['piano',.15,[...arp('Am G F E Am G F E','0 2 3 4 3 2 3 2'),...arp(VB,'0 2 4 3 4 2 3 2'),...arp('Am G F E Am G F A','0 2 4 3 4 2 3 2')]],['cello',.19,[...V1.map(t=>t.replace(/([A-G]#?)(\d)/g,(_,n,o)=>n+(o-1))),...Array(8).fill('./4'),...V1.slice(0,7).map(t=>t.replace(/([A-G]#?)(\d)/g,(_,n,o)=>n+(o-1))),'A3/4']],['strak',.12,[...lagga('Am G F E Am G F E '+VB+' Am G F E Am G F A')]],['strak',.11,[...Array(8).fill('./4'),...V2,...V1.slice(0,7),'C#5/4']],['horn',.13,[...Array(16).fill('./4'),'A3/4','G3/4','F3/4','E3/4','C4/4','B3/4','A3/4','A3/4']],['bas',.20,['A2','G2','F2','E2','A2','G2','F2','E2','A2','C3','D3','E2','A2','G2','F2','A2','A2','G2','F2','E2','A2','G2','F2','A2'].map(n=>n+'/4')],['puka',.26,[...Array(15).fill('./4'),'E2/1 E2/1 E2/.5 E2/.5 E2/1',...Array(8).fill('A2/2 E2/1 E2/1')]],['klocka',.06,[...Array(16).fill('./4'),'A4/4','./4','./4','./4','A4/4','./4','./4','A4/4']]]},
 eftertext:{niva:0.6,bpm:104,takt:4,n:16,st:[['piano',.15,arp('A E F# D A E D E A E F# D A E D A'.replace(/F#/g,'Dm').replace(/Dm/g,'D'),'0 3 2 4 3 2 4 3')],['knapp',.13,'A E D D A E D E A E D D A E D A'.split(' ').map(k=>{const q=ACK[k];return q[0]+'/1 '+q[1]+'/1 '+q[0]+'/1 '+q[1]+'/1'})],['strak',.10,'A E D D A E D E A E D D A E D A'],['cello',.17,['A3/1 C#4/1 E4/2','D4/1 B3/1 G#3/2','A3/1 C#4/1 F#4/2','E4/1 D4/1 A3/2','A3/1 C#4/1 E4/2','G#4/1 E4/1 B3/2','D4/1 F#4/1 A4/1 F#4/1','E4/4','E4/1.5 D4/.5 C#4/2','B3/2 E4/2','F#4/1.5 E4/.5 D4/2','A3/4','C#4/1 E4/1 A4/2','G#4/1 E4/1 B3/2','D4/1 C#4/1 B3/2','A3/4']],['hatt',.07,Array(16).fill('A4/.5 A4/.5 A4/.5 A4/.5 A4/.5 A4/.5 A4/.5 A4/.5')],['virvel',.07,Array(16).fill('./1 A4/1 ./1 A4/1')],['puka',.20,Array(16).fill('A2/1 ./1 A2/.5 A2/.5 ./1')]]},
 kapitel:{niva:0.75,bpm:72,takt:4,n:2,st:[['puka',.40,['A2/2 ./2','./4']],['horn',.14,['A3/2 E4/2','./4']],['strak',.13,'Am Fmaj'],['klocka',.09,['A4/4','E5/4']],['drone',.24,['A1/4','A1/4']]]}}
const FARDIG={}
function stycke(namn){   // gör om noterna till [slag, instrument, volym, [frekvenser], längd], en gång per stycke
 if(FARDIG[namn])return FARDIG[namn];const l=LAT[namn];if(!l)return null;const ut=[]
 for(const [ins,v,rader] of l.st){const r=typeof rader==='string'?lagga(rader):rader
  for(let i=0;i<l.n;i++){const q=r[i%r.length];let s=i*l.takt;if(Array.isArray(q)){for(const n of q.slice(1))ut.push([s,ins,v*.55,hz(n),l.takt]);continue}
   for(const x of q.split(' ')){const [n,d]=x.split('/');if(n!=='.')ut.push([s,ins,v,hz(n),+d]);s+=+d}}}
 ut.sort((a,b)=>a[0]-b[0]);return FARDIG[namn]={noter:ut,slag:l.n*l.takt,sek:60/l.bpm}}
export function lagg(c,ut,klang,namn,fran,till,t0){   // lägger ut noterna mellan två slag (används också när musiken provas utan ljud)
 const p=stycke(namn);for(const [s,ins,v,f,d] of p.noter)if(s>=fran&&s<till){const t=t0+(s-fran)*p.sek,g=c.createGain();g.gain.value=1;g.connect(ut);if(klang)g.connect(klang);INS[ins](c,g,f,t,d*p.sek,v*(.92+random()*.16));setTimeout(()=>{try{g.disconnect()}catch{}},(t-c.currentTime+d*p.sek+4.5)*1000)}
 return p}
let nu=null
export const spelar=()=>nu?.namn
export function slinga(namn,sek=0){
 if(nu&&nu.namn===namn&&!sek)return;tystna(.9);const s=lj(),p=stycke(namn);if(!s||!p)return
 const c=s.ac,b=buss(c,s.out),g=c.createGain(),k=c.createGain();g.gain.setValueAtTime(.0001,c.currentTime);g.gain.linearRampToValueAtTime(1.4*LAT[namn].niva,c.currentTime+.6);k.gain.setValueAtTime(.0001,c.currentTime);k.gain.linearRampToValueAtTime(.8*LAT[namn].niva,c.currentTime+.6);g.connect(b.torr);k.connect(b.klang)
 const m=nu={namn,c,g,k,slag:0,t:c.currentTime+.08,slut:sek?c.currentTime+sek:0}
 const fyll=()=>{if(nu!==m)return;if(m.slut&&c.currentTime>m.slut)return tystna(1.2);while(m.t<c.currentTime+1.1){const a=m.slag%p.slag;lagg(c,g,k,namn,a,a+1,m.t);m.slag++;m.t+=p.sek}m.h=setTimeout(fyll,250)};fyll()}
export function tystna(tid=.6){const m=nu;nu=null;if(!m)return;clearTimeout(m.h);for(const g of [m.g,m.k])try{g.gain.cancelScheduledValues(m.c.currentTime);g.gain.setTargetAtTime(0,m.c.currentTime,tid/2.2)}catch{}setTimeout(()=>{for(const g of [m.g,m.k])try{g.disconnect()}catch{}},tid*1000+5000)}
export function tona_(f,d=.5,v=.12){const s=lj();if(!s)return;const b=buss(s.ac,s.out),g=s.ac.createGain();g.connect(b.torr);g.connect(b.klang);INS.dosa(s.ac,g,(typeof f==='string'?hz(f):f)/2,s.ac.currentTime,d,v*1.2);setTimeout(()=>g.disconnect(),4000)}
export function stot(namn='puka',f=55,v=.5){const s=lj();if(!s)return;const b=buss(s.ac,s.out),g=s.ac.createGain();g.connect(b.torr);g.connect(b.klang);INS[namn](s.ac,g,f,s.ac.currentTime,1.6,v);setTimeout(()=>g.disconnect(),6000)}

// ---------------------------------------------------------------- stämningen på en plats: vind, uggla, eld, dropp, vågor
let st=null
const SLAG={
 skog(c,u,b){if(random()<.10){const t=c.currentTime+.1;for(const [n,l,f] of [[0,.35,392],[.55,.18,392],[.8,.5,370]]){const g=env(c,b,t+n,.06,l,.030);osc(c,'sine',f,t+n,t+n+l+.1,g)}}   // uggla
  if(random()<.16){const h=env(c,u,c.currentTime+.05,.002,.05,.10);brus(c,c.currentTime+.05,c.currentTime+.12,filt(c,'bandpass',900+random()*900,3,h))}},                          // en kvist
 stuga(c,u,b){for(let i=0;i<4;i++)if(random()<.7){const t=c.currentTime+random()*.9,h=env(c,u,t,.001,.03,.12*random());brus(c,t,t+.05,filt(c,'bandpass',1500+random()*2500,3,h))}
  const t=c.currentTime+.02,h=env(c,b,t,.001,.02,.05);brus(c,t,t+.03,filt(c,'bandpass',st.i%2?2600:2100,8,h))},                                                                     // elden och klockan
 bunker(c,u,b){if(random()<.22){const t=c.currentTime+.05,g=env(c,b,t,.002,.12,.10),o=osc(c,'sine',1500,t,t+.15,g);o.frequency.exponentialRampToValueAtTime(700,t+.1)}},              // dropp
 bod(c,u,b){if(st.i%3===0){const t=c.currentTime+.05,h=env(c,u,t,.5,1.2,.05);brus(c,t,t+1.9,filt(c,'lowpass',500,.4,h))}if(random()<.12){const t=c.currentTime,g=env(c,b,t,.08,.35,.03);osc(c,'sawtooth',95+random()*30,t,t+.5,filt(c,'bandpass',480,6,g))}},   // vågor och knak
 djup(c,u,b){if(random()<.5){const t=c.currentTime+random()*.5,g=env(c,b,t,.01,.09,.05),o=osc(c,'sine',300+random()*300,t,t+.12,g);o.frequency.exponentialRampToValueAtTime(900+random()*500,t+.09)}}}
const BOTTEN={skog:[330,.055],stuga:[170,.05],bunker:[95,.11],bod:[260,.05],djup:[110,.16]}
export function stamning(namn){   // anropas ofta, byter mjukt
 if((st?.namn||null)===(namn||null))return
 if(st){const q=st;st=null;clearInterval(q.h);try{q.g.gain.setTargetAtTime(0,q.c.currentTime,.5)}catch{}setTimeout(()=>{try{q.b.stop();q.g.disconnect();q.k.disconnect()}catch{}},3000)}
 if(!namn)return;const s=lj();if(!s)return;const c=s.ac,b=buss(c,s.out),g=c.createGain(),k=c.createGain(),[f,v]=BOTTEN[namn];g.gain.setValueAtTime(.0001,c.currentTime);g.gain.linearRampToValueAtTime(1,c.currentTime+1.5);g.connect(b.torr);g.connect(k);k.gain.value=.7;k.connect(b.klang)
 if(!brusB||brusB.sampleRate!==c.sampleRate)brus(c,c.currentTime,c.currentTime+.01,env(c,g,c.currentTime,.001,.005,.0001))
 const o=c.createBufferSource(),l=filt(c,namn==='bunker'||namn==='djup'?'lowpass':'bandpass',f,.7,g),vg=c.createGain(),lf=c.createOscillator(),lg=c.createGain();o.buffer=brusB;o.loop=true;vg.gain.value=v;lf.frequency.value=.13;lg.gain.value=v*.6;lf.connect(lg).connect(vg.gain);lf.start();o.connect(vg).connect(l);o.start()
 st={namn,c,g,k,b:{stop(){o.stop();lf.stop()}},i:0};st.h=setInterval(()=>{if(!st||!lj())return;st.i++;SLAG[namn]?.(c,g,k)},1000)}
export const _LAT=LAT,_stycke=stycke,_INS=INS,_buss=buss
