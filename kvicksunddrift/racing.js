// William 0.221: racinglevel. Alla börjar på 0 och kan komma upp i 30: tio race med en till tre stjärnor var, och racinglevel är alla
// stjärnor ihop. Racen ritar William upp senare. När ett race är kört: KVRLEVEL.klar('racets id', stjärnor). Bara bästa resultatet räknas.
//
// Här ligger alla siffror för vad bilarna kostar och vilken racinglevel de kräver (ekonomin är tillfällig).
export const RACE_MAX=30
export const BILPRIS={1:1500,2:500,3:1000,4:1000,5:1000,6:1500,7:750,9:1500,11:1500}   // bil -> kronor. Bil 0 (Sund 56) har alla från början
export const BILRACE={11:15,6:20,9:25}   // bil -> racinglevel som krävs för att få köpa den
const KEY='kvd.race';let stj={}
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in s)if([1,2,3].includes(s[k])&&Object.keys(stj).length<10)stj[k.slice(0,20)]=s[k]}catch{}
export const RACE=globalThis.KVRLEVEL={max:RACE_MAX,get lv(){return Math.min(RACE_MAX,Object.values(stj).reduce((a,b)=>a+b,0))},stjarnor:id=>stj[id]||0,
 klar(id,n){n=Math.max(0,Math.min(3,Math.round(n)));if(n<=(stj[id]||0))return false;stj[id]=n;try{localStorage.setItem(KEY,JSON.stringify(stj))}catch{};globalThis.KVGARAGE?.refresh?.();return true}}
