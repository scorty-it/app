# Scorty su Cloudflare, senza server

In alternativa a Docker su un server: stesso codice, nessun costo finché il traffico è basso.

```
Telefono (PWA) ──HTTPS──▶ Cloudflare ──┬── /        file statici (web/dist)
                                       └── /api/*   Worker ─▶ un Durable Object con l'API Fastify ──▶ Neon (PostgreSQL + PostGIS)
GitHub Actions, ogni giorno ── migrazioni, distributori, negozi ─────────────────────────────────────▶ Neon
```

- **Perché un Durable Object.** I limiti per IP, le cache e gli aggiornamenti in tempo reale stanno nella memoria di un processo solo. Un Worker normale ne ha tanti, un Durable Object uno.
- **Perché Neon.** Cloudflare non ha PostgreSQL, e le regole di distanza e la ricerca usano PostGIS, `pg_trgm` e `unaccent`. Va bene qualsiasi PostgreSQL che li abbia.
- **Perché GitHub Actions.** Scaricare e salvare migliaia di distributori non sta nei limiti del piano gratuito.

I file: `wrangler.jsonc`, `api/src/cloudflare.ts`, `api/src/manutenzione.ts`, `web/public/_headers` (le intestazioni del `Caddyfile`), `web/public/_redirects`, `.github/workflows/dati.yml`.

## Limiti del piano gratuito (dicembre 2026)

| Cosa | Limite | Per Scorty |
|---|---|---|
| Richieste a `/api` | 100.000 al giorno | I file statici non contano |
| Durable Object | 13.000 GB-s al giorno | Uno sempre acceso ne usa circa 11.060: nell'account non ce ne sta un secondo sempre acceso |
| Neon, calcolo | 100 ore-CU al mese | 400 ore a 0,25 CU. Si spegne dopo 5 minuti; il lavoro di ogni ora ne usa circa 15-20 |
| Neon, spazio e traffico | 1 GB e 5 GB al mese | |

Superato un limite il servizio si ferma fino al rinnovo, non si paga: durante uno sciopero vero può succedere, e allora si passa al piano a pagamento.

**Da controllare alla prima pubblicazione:** la documentazione di Cloudflare dà 30 secondi di CPU a richiesta ai Durable Object, ma 10 ms ai Worker gratuiti. `/api/mappa` a freddo ne usa circa 70 ms. Se risponde con l'errore 1102, il piano gratuito non basta.

## Prima pubblicazione

Servono Node.js 22, un account Cloudflare e uno Neon. I segreti si incollano solo nel terminale con `read -rs`, che non li mostra e non li lascia nella cronologia.

1. **Neon.** Crea un progetto con PostgreSQL 17 (la versione di `compose.yml`) nella regione di Francoforte. Non seguire la guida automatica di Neon (`neon init`, `neon deploy`): serve ad app non ancora collegate e può scrivere nel `.env` di sviluppo. In *Connect* clicca *Show password*, copia l'indirizzo `postgresql://…` e incollalo qui (il pooler non serve, si toglie da solo):
   ```sh
   read -rs URL_NEON && export URL_NEON="${URL_NEON/-pooler/}"
   ```
2. **Segreti.** Dalla cartella principale crea `.env.cloudflare` (è escluso da Git, e se esiste già non viene toccato):
   ```sh
   node -e '
   const u = new URL(process.env.URL_NEON.trim()), r = (n) => require("crypto").randomBytes(n).toString("hex")
   const v = { PGHOST: u.hostname, PGUSER: decodeURIComponent(u.username), PGPASSWORD: decodeURIComponent(u.password), PGDATABASE: u.pathname.slice(1), PGSSLMODE: "require", SEGRETO: r(32), ADMIN_PASSWORD: r(16) }
   if (Object.values(v).some((x) => !x || x.includes("*"))) throw new Error("indirizzo incompleto o password oscurata")
   require("fs").writeFileSync(".env.cloudflare", Object.entries(v).map(([k, x]) => k + "=" + x + "\n").join(""), { mode: 0o600, flag: "wx" })
   console.log("ok:", v.PGHOST)
   '
   unset URL_NEON
   ```
   Conserva `SEGRETO` e `ADMIN_PASSWORD` anche in un gestore di password. Se i dati vengono da un altro server, `SEGRETO` deve essere lo stesso di là. Per gli avvisi si aggiungono `TELEGRAM_TOKEN` e `TELEGRAM_CANALI`, come in `.env.example`.
3. **Database.** Crea le tabelle e scarica distributori e negozi (qualche minuto):
   ```sh
   (cd api && npm ci && node --env-file=../.env.cloudflare src/manutenzione.ts)
   ```
   A dicembre 2026 carica circa 6.000 distributori e 7.000 negozi. Se un download fallisce si può rilanciare.
4. **Accesso a Cloudflare.** Con un browser sullo stesso computer basta `npx wrangler@4 login`. Su un server senza browser, da [API Tokens](https://dash.cloudflare.com/profile/api-tokens) crea un token con il modello *Edit Cloudflare Workers*, lasciando i permessi proposti e mettendo una scadenza (serve solo per pubblicare), poi:
   ```sh
   read -rs CLOUDFLARE_API_TOKEN && export CLOUDFLARE_API_TOKEN
   npx wrangler@4 whoami   # deve mostrare l'account giusto
   ```
   In *Workers & Pages* non va creato niente. Se nell'account c'è già un Worker chiamato `scorty`, la pubblicazione lo sovrascrive.
5. **Sito e API.** Il nome del titolare è pubblico, nella pagina Privacy:
   ```sh
   (cd web && npm ci && VITE_TITOLARE="Nome Cognome" DOMINIO=scorty.it npm run build)
   npx wrangler@4 deploy --secrets-file .env.cloudflare
   ```
6. **Controllo** sull'indirizzo `….workers.dev` stampato alla fine, da ripetere dopo una decina di minuti di pausa:
   ```sh
   SITO=https://scorty.….workers.dev
   curl -s $SITO/api/salute; echo   # {"ok":true}
   for i in 1 2 3 4 5; do curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" $SITO/api/mappa; done   # sempre 200
   ```
   Poi dal telefono: la mappa si vede e una segnalazione va a buon fine.

Le volte dopo basta il punto 5, con un token ancora valido. Se ci sono migrazioni nuove, prima il punto 3.

## Dominio

L'ordine conta: un nameserver cambiato con DNSSEC ancora attivo blocca il dominio, posta compresa.

1. **Zona.** Aggiungi `scorty.it` a Cloudflare (piano Free) **senza cambiare ancora i nameserver**. Confronta i record con la zona del vecchio gestore: la scansione non li trova tutti, e per `scorty.it` mancavano le tre firme DKIM (`key1`, `key2` e `key3._domainkey`) e due SRV della posta. I record della posta vanno *DNS only*.
2. **DNSSEC.** Spegnilo dal registrar e aspetta che `dig DS scorty.it +short` non risponda più niente, poi ancora un'ora (il TTL del record).
3. **Nameserver.** Dal registrar metti i due di Cloudflare e aspetta che il dominio risulti *Active*: da pochi minuti a 24 ore.
4. **Worker.** Elimina il record A `@` del vecchio server, poi *Workers & Pages → scorty → Settings → Domains & Routes → Add → Custom Domain*: `scorty.it`.
5. **HTTPS.** Nella pagina del dominio, *SSL/TLS → Edge Certificates*: attiva *Always Use HTTPS*. Non compare se la cifratura in *SSL/TLS → Overview* è *Off*.
6. **`www`.** Record A `www` verso `192.0.2.1` (indirizzo finto) con il proxy attivo, e in *Rules → Redirect Rules* il modello *Redirect from WWW to root*, 301, tenendo i parametri.
7. ***Web Analytics*:** spento per il dominio. Cloudflare può inserire da solo il suo script, e Scorty non usa statistiche di terze parti.

Il sottodominio `workers.dev` è uno per tutto l'account: se lo cambi, l'indirizzo vecchio smette di funzionare e chi l'aveva aperto vede l'app salvata sul telefono, ma senza mappa.

## Aggiornamento giornaliero dei dati

`.github/workflows/dati.yml` parte solo dal ramo principale. In *Settings → Secrets and variables → Actions* servono `PGHOST`, `PGUSER`, `PGPASSWORD` e `PGDATABASE`; poi si prova a mano da *Actions → Dati del giorno → Run workflow*.

Nei repository pubblici GitHub sospende i lavori programmati dopo 60 giorni senza attività: avvisa per email e si riattivano dalla stessa pagina.

## Copie di sicurezza

Non sono automatiche: Neon gratuito torna indietro solo di 6 ore. A mano, con `pg_dump` della stessa versione del database (17) o più recente e le variabili di `.env.cloudflare`, senza i «Ci vado»:

```sh
(set -a; . ./.env.cloudflare; pg_dump -Fc --no-owner --exclude-table-data=ci_vado -f backups/scorty-$(date +%F).dump)
```

Mai negli *artifact* di GitHub: in un repository pubblico li può scaricare chiunque. Le copie si cancellano entro 6 mesi, come dice la pagina Privacy.

## Prova in locale

Con un PostgreSQL + PostGIS già avviato, `web/dist` costruito e in `.dev.vars` gli stessi nomi di `.env.cloudflare`, più `GIURISDIZIONE=` vuota: `npx wrangler@4 dev`.

## Differenze rispetto a Docker

- Se nessuno usa Scorty per un paio di minuti, i limiti per IP ripartono da zero. Quelli per telefono stanno nel database e non cambiano.
- La prima richiesta dopo una pausa aspetta che Neon si riaccenda.
- Un collegamento in tempo reale dura al massimo 10 minuti, poi il browser lo riapre.
- I log restano spenti: conterrebbero gli indirizzi delle richieste, con posizione e testo cercato. Gli errori si leggono dal vivo con `npx wrangler@4 tail`.
