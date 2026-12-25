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

Servono Node.js 22, un account Cloudflare e uno Neon.

1. **Neon.** Crea un progetto con PostgreSQL 17 nella regione di Francoforte. Dai dati di collegamento prendi l'indirizzo **diretto**, senza `-pooler`.
2. **Segreti.** Crea `.env.cloudflare` nella cartella principale (è escluso da Git):
   ```sh
   PGHOST=ep-….eu-central-1.aws.neon.tech
   PGUSER=…
   PGPASSWORD=…
   PGDATABASE=…
   PGSSLMODE=require
   SEGRETO=…          # openssl rand -hex 32; se i dati vengono da un altro server, lo stesso di là
   ADMIN_PASSWORD=…   # openssl rand -base64 18
   ```
   Per gli avvisi si aggiungono `TELEGRAM_TOKEN` e `TELEGRAM_CANALI`, come in `.env.example`.
3. **Database.** Crea le tabelle e scarica distributori e negozi (qualche minuto):
   ```sh
   cd api && npm ci && node --env-file=../.env.cloudflare src/manutenzione.ts && cd ..
   ```
4. **Sito e API.**
   ```sh
   (cd web && npm ci && VITE_TITOLARE="Nome Cognome" DOMINIO=scorty.it npm run build)
   npx wrangler@4 login
   npx wrangler@4 deploy --secrets-file .env.cloudflare
   ```
5. **Controllo** sull'indirizzo `….workers.dev` stampato alla fine: `/api/salute` risponde `{"ok":true}`, `/api/mappa` risponde 200, la mappa si vede e una segnalazione va a buon fine.

Le volte dopo basta il punto 4, senza `login`. Se ci sono migrazioni nuove, prima il punto 3.

## Dominio

1. Aggiungi `scorty.it` a Cloudflare (piano Free) e **controlla che abbia copiato tutti i record DNS, soprattutto quelli della posta (MX, SPF, DKIM)**. Poi cambia i nameserver dal registrar.
2. Togli i record A/AAAA del vecchio server e in *Workers → scorty → Settings → Domains & Routes* aggiungi `scorty.it` come dominio.
3. *SSL/TLS → Edge Certificates*: attiva *Always Use HTTPS*.
4. *Rules → Redirect Rules*: da `www.scorty.it` a `https://scorty.it`, permanente, tenendo percorso e parametri (serve un record DNS `www` con il proxy attivo).
5. *Web Analytics*: spento per il dominio. Cloudflare può inserire da solo il suo script, e Scorty non usa statistiche di terze parti.

## Aggiornamento giornaliero dei dati

`.github/workflows/dati.yml` parte solo dal ramo principale. In *Settings → Secrets and variables → Actions* servono `PGHOST`, `PGUSER`, `PGPASSWORD` e `PGDATABASE`; poi si prova a mano da *Actions → Dati del giorno → Run workflow*.

Nei repository pubblici GitHub sospende i lavori programmati dopo 60 giorni senza attività: avvisa per email e si riattivano dalla stessa pagina.

## Copie di sicurezza

Non sono automatiche: Neon gratuito torna indietro solo di 6 ore. A mano, con `pg_dump` 17 e le variabili di `.env.cloudflare`, senza i «Ci vado»:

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
