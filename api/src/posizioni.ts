// Il Ministero a volte dà a più distributori le stesse coordinate: spesso lo stesso gestore che copia la posizione da un
// impianto all'altro (a Napoli sei IP di vie diverse in un punto solo, in Sicilia due impianti a 400 km di distanza).
// Al massimo uno di loro è davvero lì, e non si può sapere quale: hanno la posizione incerta. Non stanno sulla mappa e
// non si segnalano (le regole sul posto contano i metri dal distributore), ma si trovano con la ricerca. Si ricalcola a
// ogni avvio e a ogni aggiornamento: quando la fonte corregge le coordinate, il distributore torna normale da solo.
import { sql } from 'kysely'
import { db } from './db.ts'

export const STESSE_COORDINATE = 5 // metri: due distributori veri non stanno così vicini

// Parole che non distinguono una via dall'altra.
const GENERICHE = new Set([
  'viale', 'vico', 'vicolo', 'piazza', 'piazzale', 'largo', 'corso', 'strada', 'statale', 'provinciale', 'prov', 'comunale',
  'regionale', 'autostrada', 'contrada', 'localita', 'frazione', 'fraz', 'traversa', 'della', 'delle', 'dello', 'degli', 'angolo', 'presso',
])

// I nomi della via: "Via Via Petrarca 135 80122, Napoli (Na)" → petrarca; "S.S.113 Km 201+328" → nessuno.
function paroleVia(indirizzo: string | null) {
  const via = (indirizzo ?? '').split(/[,(]/)[0].normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  return new Set(via.split(/[^a-z]+/).filter((p) => p.length >= 4 && !GENERICHE.has(p)))
}

type Luogo = { indirizzo: string | null; comune: string | null }

// Due record alle stesse coordinate sono lo stesso posto (un doppione della fonte, la posizione è giusta) se le vie hanno
// un nome in comune. Nello stesso comune un indirizzo senza nome di via (solo strada e chilometro) ha il beneficio del dubbio.
export function stessoPosto(a: Luogo, b: Luogo) {
  const pa = paroleVia(a.indirizzo)
  const pb = paroleVia(b.indirizzo)
  if ([...pa].some((p) => pb.has(p))) return true
  return a.comune === b.comune && (!pa.size || !pb.size)
}

// Segna i distributori attivi con la posizione incerta e toglie il segno agli altri. Restituisce quanti sono.
export async function segnaPosizioniIncerte() {
  const { rows } = await sql<{ a: number; b: number; ia: string | null; ca: string | null; ib: string | null; cb: string | null }>`
    select p.id as a, p.indirizzo as ia, p.comune as ca, q.id as b, q.indirizzo as ib, q.comune as cb
    from punti p join punti q on p.id < q.id and ST_DWithin(p.geom, q.geom, ${STESSE_COORDINATE})
    where p.attivo and q.attivo and p.tipo = 'distributore' and q.tipo = 'distributore'
  `.execute(db)
  const incerti = new Set<number>()
  for (const r of rows) {
    if (!stessoPosto({ indirizzo: r.ia, comune: r.ca }, { indirizzo: r.ib, comune: r.cb })) incerti.add(r.a).add(r.b)
  }
  const ids = [...incerti]
  await sql`
    update punti set posizione_incerta = (id = any(${ids}))
    where tipo = 'distributore' and posizione_incerta <> (id = any(${ids}))
  `.execute(db)
  return ids.length
}
