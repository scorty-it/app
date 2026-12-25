// Scorty su Cloudflare (docs/cloudflare.md): la stessa API di server.ts, dentro un solo Durable Object.
// Uno solo di proposito: i limiti per IP, le cache e i collegati a /api/eventi stanno in memoria, come nel processo Node.
// L'aggiornamento dei distributori e dei negozi, i confini e le migrazioni non girano qui ma in manutenzione.ts.
import { DurableObject } from 'cloudflare:workers'
import { handleAsNodeRequest } from 'cloudflare:node'
import { costruisciApp } from './app.ts'
import { configAvvisi } from './avvisi.ts'
import { pool } from './db.ts'
import { pulisci } from './pulizia.ts'

const PORTA = 3000 // non è una porta vera: dice a handleAsNodeRequest quale server usare
const segreto = process.env.SEGRETO ?? ''
if (segreto.length < 32) throw new Error('SEGRETO mancante o troppo corto (almeno 32 caratteri)')

// All'avvio e non alla prima richiesta: Fastify compila rotte e controlli con new Function, che Workers permette solo qui.
const app = costruisciApp({
  segreto, passwordAdmin: process.env.ADMIN_PASSWORD, avvisi: configAvvisi(process.env), registro: false,
  durataEventi: 10 * 60 * 1000,
})
// Solo gli errori, e solo il messaggio: niente richiesta, quindi niente IP né posizione. Si leggono con `wrangler tail`.
app.log.error = (cosa: unknown, testo?: string) => {
  const e = (cosa as { err?: Error })?.err ?? cosa
  console.error(testo ?? '', e instanceof Error ? e.message : '')
}
// Senza await: qui Workers non lo ammette. Finisce comunque prima della prima richiesta, perché non aspetta né rete né timer.
app.ready((e) => { if (e) console.error('avvio fallito:', e.message) })
app.server.listen(PORTA)
// Il database gratuito si addormenta e chiude i collegamenti fermi: il pool ne apre altri, ma senza questo l'errore ferma tutto.
pool.on('error', (e) => console.error('collegamento al database chiuso:', e.message))

export class Api extends DurableObject {
  fetch(richiesta: Request) {
    return handleAsNodeRequest(PORTA, richiesta)
  }

  // Ogni ora: la conservazione dei dati scritta nella pagina Privacy e la fotografia dell'andamento.
  async ogniOra() {
    const esiti = await Promise.allSettled([pulisci(), app.fotografaProvince()])
    for (const e of esiti) if (e.status === 'rejected') console.error('lavoro orario fallito:', (e.reason as Error).message)
  }
}

interface Oggetti {
  getByName(nome: string): Api
}
interface Ambiente {
  API: Oggetti & { jurisdiction(quale: string): Oggetti }
  GIURISDIZIONE?: string
}
// Con GIURISDIZIONE=eu (wrangler.jsonc) il server e quello che tiene in memoria restano nell'Unione Europea.
// Vuota solo in locale: `wrangler dev` non la conosce.
const api = (env: Ambiente) => (env.GIURISDIZIONE ? env.API.jurisdiction(env.GIURISDIZIONE) : env.API).getByName('unico')

export default {
  fetch(richiesta: Request, env: Ambiente) {
    // Fastify legge l'IP da X-Forwarded-For, che chi chiama può inventare: vale solo quello visto da Cloudflare.
    const r = new Request(richiesta)
    r.headers.set('x-forwarded-for', richiesta.headers.get('cf-connecting-ip') ?? '')
    return api(env).fetch(r)
  },
  scheduled: (_: unknown, env: Ambiente) => api(env).ogniOra(),
}
