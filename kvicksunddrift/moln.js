// Oskar: molnet bakom Google-kontot. Två stycken med samma knappar: Firebase på riktigt, och ett låtsasmoln (prov-moln.py) att prova mot.
// Klistra in inställningarna från Firebase här (Projektinställningar → Dina appar → firebaseConfig). De får ligga öppet, reglerna i firestore.rules
// är det som skyddar. Så länge det står null syns ingen kontoknapp i spelet.
export const FIREBASE={apiKey:'AIzaSyDlhwkgPkqGRzKyCr1X2XIuvn6STeN4xAs',authDomain:'kvicksunds-drift.firebaseapp.com',projectId:'kvicksunds-drift',appId:'1:11473946074:web:8ced22e30c47d0451cace3'}
const SDK='https://www.gstatic.com/firebasejs/12.7.0/firebase-'

// vem(cb) = inloggad {uid,epost} eller null. las = hela sparningen eller null. skriv svarar med det nya numret, eller null om någon annan hann före
export async function firebaseMoln(cfg){
 const [a,b,c]=await Promise.all(['app','auth','firestore'].map(n=>import(SDK+n+'.js'))),app=a.initializeApp(cfg),auth=b.getAuth(app),db=c.getFirestore(app),ref=uid=>c.doc(db,'sparningar',uid)
 auth.languageCode='sv'
 return {
  vem:cb=>b.onAuthStateChanged(auth,u=>cb(u&&{uid:u.uid,epost:u.email||''})),
  loggaIn:()=>{const g=new b.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});return b.signInWithPopup(auth,g)},
  loggaUt:()=>b.signOut(auth),
  async las(uid){const s=await c.getDocFromServer(ref(uid));return s.exists()?s.data():null},
  skriv:(uid,nr,d)=>c.runTransaction(db,async t=>{const s=await t.get(ref(uid));if((s.exists()?s.data().nr:0)!==nr)return null;t.set(ref(uid),{v:1,nr:nr+1,enhet:d.enhet,data:d.data,tid:c.serverTimestamp()});return nr+1}),
  folj:(uid,cb)=>c.onSnapshot(ref(uid),s=>{if(!s.metadata.hasPendingWrites&&!s.metadata.fromCache)cb(s.exists()?s.data():null)},()=>{}),
  radera:uid=>c.deleteDoc(ref(uid))}
}

// låtsasmolnet: http://localhost:8123/?molntest=anna loggar in som anna. Bara på den egna datorn
export function latsasMoln(namn){
 const U='http://'+location.hostname+':8124/sparningar/',lyss=[],K='kvd.konto.latsas';let inne=localStorage.getItem(K)
 const jag=()=>inne?{uid:inne,epost:inne+'@exempel.se'}:null,sag=()=>lyss.forEach(f=>f(jag())),be=async(uid,m='GET',d)=>{const r=await fetch(U+uid,{method:m,headers:{'X-Uid':inne||''},body:d&&JSON.stringify(d)});if(r.status===403)throw Object.assign(new Error('nekad'),{code:'permission-denied'});if(!r.ok)throw new Error('moln '+r.status);return r.json()}
 return {
  vem(cb){lyss.push(cb);setTimeout(()=>cb(jag()))},
  async loggaIn(){inne=namn;localStorage.setItem(K,namn);sag()},async loggaUt(){inne=null;localStorage.removeItem(K);sag()},
  las:uid=>be(uid),async skriv(uid,nr,d){const s=await be(uid);if((s?s.nr:0)!==nr)return null;await be(uid,'PUT',{v:1,nr:nr+1,...d});return nr+1},
  folj(uid,cb){let f;const t=setInterval(async()=>{try{const d=await be(uid),n=d?d.nr:0;if(n!==f){f=n;cb(d)}}catch{}},1000);return ()=>clearInterval(t)},
  radera:uid=>be(uid,'DELETE')}
}
