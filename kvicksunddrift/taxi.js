// William 0.169: taxiuppdragen. De gamla femton är borttagna. Listan är tom tills de trettio nya är skrivna, och så länge är taxitjänsten
// "under konstruktion": man kan ta ut en taxi på stationen och provköra den, men det finns inga kunder.
// Lägg till ett uppdrag så här (jobb.js sköter resten: priset, klockan, nivåerna och pengarna):
//  {id:'eget-namn', titel:'Det som syns i rutan', folk:[['Namn',ou('#jacka','#byxor')], ...],   // max fyra, alla syns i bilen hos alla spelare
//   fran:['Startplats i game.js'] eller {name,x,z}, till: samma, hej:'när de hoppar in', pa:['på vägen', ...], tack:'när de är framme'}
//  Valfritt: tid (1 = normal tid, 0.8 = bråttom), kr (fast pris, annars räknas det ut efter vägen), exakt:true (kunden står exakt på platsen)
export const ou=(t,b,s='#22262a',k=null,h='1.4',kr='176.80.1.1.0')=>[t,b,s,k,null,h,kr]
export const TJEJ='168.62.1.1.0.1.0.0.0',BARN='150.45.1.0.0'
export const TAXISC=[]
