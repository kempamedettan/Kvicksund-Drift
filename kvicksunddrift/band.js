// Kevin 1.17: bandets spellista på Papa Jun. Vilken låt som spelas räknas ut från klockan, så att alla hör samma låt på samma ställe.
// Ny låt: lägg ljudfilen i ljud/ och en rad här (len = längden i sekunder, gain = volymen). Bara musik man får använda fritt.
// Groovy Goblins är av Ragnar Random (CC0). De andra är gamla låtar utan upphovsrätt, inspelade av ett eget syntat rockband.
export const SONGS=[
 {name:'Groovy Goblins',by:'Ragnar Random',file:'band-groovy-goblins.ogg',len:59.31,gain:.4},
 {name:'When the Saints Go Marching In',file:'band-when-the-saints-go-marching-in.ogg',len:74.5,gain:.46},
 {name:'Drunken Sailor',file:'band-drunken-sailor.ogg',len:97.7,gain:.46},
 {name:'Oh! Susanna',file:'band-oh-susanna.ogg',len:77.8,gain:.46},
 {name:'Till glädjen',by:'Beethoven',file:'band-till-gladjen.ogg',len:87.7,gain:.46},
 {name:'Greensleeves',file:'band-greensleeves.ogg',len:123.8,gain:.46},
 {name:'Auld Lang Syne',file:'band-auld-lang-syne.ogg',len:114.2,gain:.46},
 {name:'Jingle Bells',jul:true,file:'band-jingle-bells.ogg',len:71.5,gain:.46}   // bara i december
]
const PAUS=3   // sekunder tyst mellan låtarna
// låten som spelas vid tiden ms, hur långt in i den man är, och vad som kommer sen
export function current(ms){
 const jul=new Date(ms).getMonth()===11,l=SONGS.filter(s=>jul||!s.jul)
 let t=ms/1000%l.reduce((a,s)=>a+s.len+PAUS,0)
 for(let i=0;i<l.length;i++){const d=l[i].len+PAUS;if(t<d)return {song:l[i],at:t,left:d-t,next:l[(i+1)%l.length]};t-=d}
 return {song:l[0],at:0,left:l[0].len+PAUS,next:l[1]}
}
