// I lavori pesanti di Scorty su Cloudflare (docs/cloudflare.md), che là non hanno tempo di calcolo: li fa GitHub ogni
// giorno (.github/workflows/dati.yml), o chi pubblica dal suo computer. Con Docker li fa già server.ts.
// Uso: PGHOST=… PGUSER=… PGPASSWORD=… PGDATABASE=… PGSSLMODE=require node src/manutenzione.ts
import { db, pool } from './db.ts'
import { aggiornaDistributori } from './distributori.ts'
import { migra } from './migra.ts'
import { aggiornaNegozi } from './negozi.ts'
import { caricaConfini } from './territorio.ts'

// Le migrazioni prima di tutto: se falliscono ci si ferma. Il resto è indipendente, come in server.ts.
await migra(pool)
for (const [nome, lavoro] of Object.entries({ confini: caricaConfini, distributori: aggiornaDistributori, negozi: aggiornaNegozi })) {
  try {
    await lavoro()
  } catch (e) {
    console.error(`${nome}: ${(e as Error).message}`)
    process.exitCode = 1 // GitHub avvisa per email chi ha creato il lavoro
  }
}
await db.destroy()
