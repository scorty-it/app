# Registro delle attività di trattamento

Registro tenuto ai sensi dell’art. 30, paragrafo 1, del Regolamento (UE) 2016/679 (GDPR) per il servizio **Scorty** (https://scorty.it).
Va aggiornato a ogni cambiamento di cosa si tratta, perché o per quanto tempo.

Ultimo aggiornamento: 25 dicembre 2026 (passaggio da OVHcloud a Cloudflare e Neon; vale da quando il sito è pubblicato lì).

## Titolare del trattamento (art. 30(1)(a))

- **Titolare:** la persona indicata nella pagina Privacy di https://scorty.it, che gestisce Scorty come progetto personale, indipendente e senza scopo di lucro.
- **Contatto:** info@scorty.it
- **Responsabile della protezione dei dati (DPO):** non designato. Non è obbligatorio: Scorty non è un ente pubblico, non monitora le persone in modo regolare e sistematico su larga scala e non tratta categorie particolari di dati (art. 37(1)).
- **Rappresentante nell’Unione:** non necessario, perché il titolare è nell’Unione.

## Trattamenti

| # | Trattamento e finalità (art. 30(1)(b)) | Base giuridica | Persone interessate e dati (art. 30(1)(c)) | Conservazione (art. 30(1)(f)) |
|---|---|---|---|---|
| 1 | **Segnalazioni e conferme.** Mostrare dove c’è carburante; contare quante persone diverse confermano uno stato. | Legittimo interesse a offrire un servizio di informazione civica affidabile (art. 6(1)(f)) | Chi usa il sito: identificativo anonimo del dispositivo; segnalazioni, conferme e code con orario e distributore o negozio | L’identificativo viene tolto dalle segnalazioni dopo 30 giorni; le segnalazioni restano in forma anonima |
| 2 | **Verifica della distanza.** Controllare che chi segnala o dice «Ci vado» sia vicino al punto (distributore o negozio); mostrare i punti intorno. | Legittimo interesse (art. 6(1)(f)) | Chi usa il sito: posizione del telefono, oppure centro della mappa | Non conservata: usata solo per il calcolo e poi scartata |
| 3 | **Prevenzione degli abusi.** Limitare le richieste, registrare comportamenti anomali, bloccare i dispositivi che abusano. | Legittimo interesse (art. 6(1)(f)) | Chi usa il sito: indirizzo IP; identificativo del dispositivo; dettagli dell’anomalia (per esempio la distanza dal punto) | IP: solo nella memoria del server, entro circa un’ora. Anomalie: 30 giorni |
| 4 | **Aperture delle schede.** Indicare «vista da N persone» e stimare le code in aumento. | Legittimo interesse (art. 6(1)(f)) | Chi usa il sito: identificativo del dispositivo e punto aperto (distributore o negozio) | 24 ore |
| 5 | **Statistiche aggregate.** Contare visite, visitatori unici, ricerche e segnalazioni per giorno, e le visite arrivate dai link che pubblichiamo o che si condividono dall’app. | Legittimo interesse a migliorare il servizio (art. 6(1)(f)) | Chi usa il sito: un’impronta del giorno calcolata dall’identificativo del dispositivo con il segreto del server (dal 22/10/2026; prima l’identificativo stesso), solo per contare i dispositivi diversi del giorno. Non si ricollega al dispositivo né alle sue segnalazioni, e il giorno dopo cambia. L’etichetta del link da cui si arriva (`?da=whatsapp`, dal 22/10/2026) non è un dato personale: la sceglie chi pubblica il link, o è fissa nei link che l’app fa condividere (`zona`, `bollettino`, `pdf`, dal 22/10/2026), e si somma subito al conteggio del giorno senza legarsi alla visita. Anche il dominio del sito che incorpora il widget delle province (per esempio `ilmattino.it`, dal referrer, dal 22/10/2026) non è un dato personale: si somma alle aperture del giorno per quel sito, senza identificativi né cookie | Impronta: fino a fine giornata, poi resta solo il numero. Etichette: solo come numeri per giorno |
| 6 | **Ricerca di indirizzi.** Trovare luoghi e indirizzi. | Legittimo interesse (art. 6(1)(f)) | Chi usa il sito: testo cercato; centro della mappa arrotondato a circa 10 km, inviato a Photon per preferire i risultati vicini (dal 23/10/2026; prima con la precisione mandata dall’app, circa 100 m) | Non conservati |
| 7 | **Richieste di correzione e contatti.** Correggere i dati di un distributore; rispondere a gestori e utenti. | Legittimo interesse (art. 6(1)(f)) | Utenti e gestori: messaggio, marchio, contatto facoltativo (email o telefono) | 90 giorni dopo la chiusura della richiesta |
| 8 | **Copie di sicurezza.** Recuperare i dati dopo un guasto. | Legittimo interesse e obbligo di sicurezza (art. 32) | Tutti i dati dei trattamenti 1, 3, 4 e 7 presenti nel database al momento della copia; i «Ci vado» (trattamento 9) sono esclusi | Copie fatte a mano dal titolare, cancellate entro 6 mesi; Neon conserva inoltre le ultime 6 ore di modifiche |
| 9 | **Intenzioni «Ci vado».** Stimare le code che crescono e i beni che potrebbero finire, da chi dice di essere in arrivo. | Legittimo interesse (art. 6(1)(f)) | Chi usa il sito: identificativo anonimo del dispositivo, punto, beni (per i negozi) e ora | 24 ore. Escluse dalle copie di sicurezza e mai nei dati aperti |

**Dati non personali.** Ogni ora si salva, per ogni provincia, l’andamento usato dal bollettino: quanti comuni sono senza carburante e quanti distributori hanno ciascun colore; per la spesa, quanti comuni sono senza almeno un bene, quanti di questi sono confermati (almeno due persone d’accordo) e, bene per bene, i comuni confermati, più quanti negozi hanno notizie (dal 23/10/2026; serve a distinguere «nessuna notizia dai negozi» da «nessun comune senza beni»). Dall’andamento nascono gli avvisi a enti e redazioni (dal 22/10/2026), che parlano di carburante e spesa insieme, salvati per la pausa tra un avviso e l’altro e per il feed RSS: provincia, ora e numeri, e dal 23/10/2026 anche i numeri per bene e quanti negozi avevano notizie. Sono soli conteggi, senza alcun dato delle persone, quindi non sono un trattamento di dati personali; si tengono un anno. Gli avvisi si pubblicano nei canali Telegram delle regioni e nei feed: Scorty non raccoglie iscrizioni e non sa chi li segue (su Telegram vale la privacy di Telegram).

Non si trattano categorie particolari di dati (art. 9) né dati su condanne e reati (art. 10). Non si fanno profilazione né decisioni automatizzate con effetti giuridici (art. 22).

## Destinatari (art. 30(1)(d))

- **Cloudflare, Inc.:** distribuisce il sito ed esegue il server. È responsabile del trattamento (art. 28) per tutti i dati sopra, che passano da lì, e riceve l’indirizzo IP di chi visita il sito. *Da verificare dal titolare: accordo sul trattamento dei dati e sua versione.*
- **Neon:** ospita il database (regione di Francoforte). È responsabile del trattamento (art. 28) per i dati conservati. *Da verificare dal titolare: società contraente, accordo sul trattamento dei dati e sua versione.*
- **GitHub:** esegue ogni giorno l’aggiornamento di distributori e negozi. Ha le credenziali del database, ma il lavoro non legge né copia dati delle persone.
- **OpenFreeMap:** fornisce le tessere della mappa di base. Il browser di chi usa il sito le scarica direttamente, quindi OpenFreeMap riceve l’indirizzo IP come ogni sito visitato. Scorty non gli invia dati.
- **Photon (komoot):** riceve dal server di Scorty il testo delle ricerche di indirizzi e una zona di circa 10 km intorno al centro della mappa, senza l’IP di chi cerca.
- **Pubblico:** le segnalazioni esportate come dati aperti (CSV e GeoJSON, licenza ODbL) non contengono alcun identificativo del dispositivo.

## Trasferimenti fuori dall’Unione (art. 30(1)(e))

Il server gira nella giurisdizione UE di Cloudflare e il database è a Francoforte. Le richieste però passano dal nodo di Cloudflare più vicino a chi visita, e Cloudflare e Neon sono società statunitensi. *Da verificare dal titolare: garanzie per il trasferimento (Data Privacy Framework o clausole contrattuali tipo).* *Da verificare: dove si trovano i server di OpenFreeMap e di Photon.*

## Misure di sicurezza (art. 30(1)(g), art. 32)

- **Minimizzazione:** niente account, identificativo anonimo, posizione mai conservata, IP solo in memoria, testo delle ricerche non salvato, nei log solo metodo e indirizzo della richiesta.
- **Cancellazione automatica:** secondo i tempi della tabella (`api/src/pulizia.ts`, ogni ora).
- **Connessioni:** solo HTTPS, con certificato rinnovato automaticamente e intestazioni di sicurezza (HSTS, CSP).
- **Server:** nessuna macchina da amministrare; i log di Cloudflare per l’API sono spenti (`wrangler.jsonc`).
- **Database:** raggiungibile solo con password e connessione cifrata (TLS). Password e segreti stanno tra i segreti di Cloudflare e di GitHub, mai nel codice.
- **Pannello di moderazione:** protetto da password, con tentativi sbagliati limitati.
- **Controlli:** regole anti-abuso e conservazione dei dati verificate da test automatici a ogni modifica.
- **Copie di sicurezza:** a mano (`docs/cloudflare.md`). Sul server precedente la prova di ripristino (`scripts/prova-ripristino.sh`) è riuscita il 22 ottobre 2026: tutte le tabelle coincidono. Va ripetuta periodicamente.
