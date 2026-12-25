// Limite di richieste per chiave (di solito l'IP) in una finestra scorrevole.
// Solo in memoria: niente su disco, e una chiave sparisce quando la finestra è passata.
export function creaLimite(max: number, finestraMs: number) {
  const colpi = new Map<string, number[]>()
  // Niente timer: su Cloudflare non si può crearne all'avvio, e uno sempre attivo terrebbe acceso il server (cloudflare.ts).
  let pulito = 0
  const svuota = (ora: number) => {
    if (ora - pulito < 10 * 60 * 1000) return
    pulito = ora
    for (const [k, v] of colpi) if (v[v.length - 1] <= ora - finestraMs) colpi.delete(k)
  }

  return (chiave: string, ora = Date.now()) => {
    svuota(ora)
    const recenti = (colpi.get(chiave) ?? []).filter((t) => t > ora - finestraMs)
    const ok = recenti.length < max
    if (ok) recenti.push(ora)
    colpi.set(chiave, recenti)
    return ok
  }
}
