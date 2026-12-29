// Oskar: vad som följer med Google-kontot. Måste importeras FÖRST i game.js: när en sparning har hämtats laddas sidan om, och då läggs den in här
// innan någon annan fil har hunnit läsa sina värden. Allt som heter kvd. följer med av sig självt, utom det som står i BARA_HAR.
const BARA_HAR=/^kvd\.(ljud|vol|grafik|light|damage|events|banbilar|minizoom|lagvy|fyrval|vader|tema|telljud|notiser|serverrek|grupp|gruppsett|gruppjag|foton.*|bakgrund.*|konto.*|.*\.\d+)$/   // inställningar, bilder och sådant som hör till enheten
const med=k=>k.startsWith('kvicksund.golf.')||k.startsWith('kvd.')&&!BARA_HAR.test(k)
export function packa(){const o={};for(const k of Object.keys(localStorage).filter(med).sort())o[k]=localStorage.getItem(k);return o}
// byt ut allt som följer med kontot mot o. meta = vilken sparning det är (konto.js)
function lagg(o,meta){for(const k of Object.keys(localStorage))if(med(k))localStorage.removeItem(k);for(const k in o)if(med(k)&&typeof o[k]==='string')localStorage.setItem(k,o[k]);localStorage.setItem('kvd.konto',JSON.stringify(meta))}
export function laggOchLaddaOm(o,meta){sessionStorage.setItem('kvd.konto.vantar',JSON.stringify({o,meta}));location.reload()}
try{const s=sessionStorage.getItem('kvd.konto.vantar');if(s){sessionStorage.removeItem('kvd.konto.vantar');const {o,meta}=JSON.parse(s),forr=packa();try{lagg(o,meta)}catch(e){lagg(forr,{...meta,nr:-1});console.warn('Sparningen fick inte plats',e)}}}catch(e){console.warn(e)}
