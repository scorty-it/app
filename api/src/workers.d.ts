// Solo quello che usa cloudflare.ts, per non aggiungere @cloudflare/workers-types.
declare module 'cloudflare:workers' {
  export class DurableObject {
    constructor(ctx: unknown, env: unknown)
  }
}
declare module 'cloudflare:node' {
  export function handleAsNodeRequest(porta: number, richiesta: Request): Promise<Response>
}
