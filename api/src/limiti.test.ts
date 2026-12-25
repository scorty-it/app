import assert from 'node:assert/strict'
import { test } from 'node:test'
import { creaLimite } from './limiti.ts'

test('il limite vale per chiave e riparte quando la finestra è passata', () => {
  const ora = Date.now()
  const limite = creaLimite(2, 60_000)
  assert.deepEqual([limite('a', ora), limite('a', ora), limite('a', ora), limite('b', ora)], [true, true, false, true])
  // Oltre i 10 minuti parte anche la pulizia delle chiavi vecchie.
  assert.equal(limite('a', ora + 11 * 60_000), true)
})
