# Google-kontot

Spelaren loggar in med Google på startsidan och framstegen sparas i Firebase.

## Firebase

Projektet heter Kvicksunds Drift (`kvicksunds-drift`) och ligger på Oskars Google-konto, på gratisnivån (Spark). Google-inloggningen är påslagen, `kempamedettan.github.io` och `localhost` är godkända adresser, och reglerna är publicerade 29 december 2026.

- Ändras `firestore.rules` måste hela filen klistras in och publiceras på <https://console.firebase.google.com> under Firestore Database → Rules. Det sker inte av sig självt.
- Inställningarna står i `FIREBASE` i `moln.js`. De får ligga öppet, det är reglerna som skyddar. En "service account"-nyckel får aldrig ligga i spelet.
- Sätts `FIREBASE` till `null` försvinner knappen.

## Så fungerar det

- Allt i webbläsarens minne som heter `kvd.` följer med av sig självt. Undantagen (ljud, grafik, bilder, gruppen) står i `BARA_HAR` i `kontolagg.js`. En ny inställning som bara gäller enheten läggs till där.
- Sparas varje minut om något har ändrats, och när fliken göms.
- Varje sparning har ett nummer som ökar med ett. Har en annan enhet hunnit före får spelaren besked i stället för att något skrivs över.
- Finns det framsteg på båda ställena får spelaren välja. Den andra sparas undan på enheten.

## Prova utan Firebase

Kör `python prov-moln.py` och öppna `http://localhost:8123/?molntest=anna` och `http://127.0.0.1:8123/?molntest=anna`. De räknas som två enheter. Ett annat namn än anna är ett annat konto.
