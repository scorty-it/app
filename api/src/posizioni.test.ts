import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stessoPosto } from './posizioni.ts'

// Casi veri dell'anagrafe del Ministero (ottobre 2026): coppie di distributori con le stesse coordinate.
const p = (indirizzo: string | null, comune: string | null) => ({ indirizzo, comune })

test('vie diverse alle stesse coordinate sono posti diversi: al massimo uno dei due è davvero lì', () => {
  assert.equal(stessoPosto(p('Via Via Orazio Snc 80122, Napoli (Na)', 'Napoli'), p('Via Via Petrarca 135 80122, Napoli (Na) 135', 'Napoli')), false)
  assert.equal(stessoPosto(p('Via Francesco Cilea 280', 'Napoli'), p('Delle Repubbliche Marinare', 'Napoli')), false)
  assert.equal(stessoPosto(p('Trabucco', 'Palermo'), p('Galatea 34', 'Palermo')), false)
  assert.equal(stessoPosto(p('Via Mottola 28', 'Noci'), p('Via Indipendenza 45', 'Alberobello')), false)
})

test('comuni diversi e un indirizzo senza nome di via: posti diversi', () => {
  assert.equal(stessoPosto(p('S.S.113 Km 201+328', 'Campofelice di Roccella'), p('Trabucco', 'Palermo')), false)
  assert.equal(stessoPosto(p('Ss106', 'Palagiano'), p('Ss106', 'Ginosa')), false)
  assert.equal(stessoPosto(p('Viale San Vito 31', 'Circello'), p('Strada Statale 118, Km 77+640,', 'Santo Stefano Quisquina')), false)
})

test('la stessa via scritta in modi diversi è lo stesso posto: un doppione della fonte, la posizione è giusta', () => {
  assert.equal(stessoPosto(p('Via Uditore 14', 'Palermo'), p('Via Uditore 14/p', 'Palermo')), true)
  assert.equal(stessoPosto(p('Via Emanuele Gianturco 78', 'Napoli'), p('Via E.Gianturco 114', 'Napoli')), true)
  assert.equal(stessoPosto(p('Camillo Cucca 392', 'Brusciano'), p('Via C. Cucca', 'Brusciano')), true)
  assert.equal(stessoPosto(p('Via Due Fontane C.Da Palmintelli 13', 'Caltanissetta'), p('Via Due Fontane', 'Caltanissetta')), true)
  assert.equal(stessoPosto(p('Autostrada A2 Autostrada del Mediterraneo, Km. 147,600, Dir. Salerno', 'Lauria'), p('Autostrada A2 Autostrada del Mediterraneo, Km. 147,600, Dir. Reggio Calabria', 'Lauria')), true)
  // Il centro commerciale sta su due comuni: conta la via.
  assert.equal(stessoPosto(p('Strada Provinciale Trentola Parete', 'Trentola Ducenta'), p('SP Trentola Parete C/o Centro Comm Jambo', 'Lusciano')), true)
})

test('nello stesso comune un indirizzo senza nome di via (solo strada e chilometro) ha il beneficio del dubbio', () => {
  assert.equal(stessoPosto(p('100 di Gioia del Colle, Km. 9+600, Taranto', 'Capurso'), p('Statale 100 Km 9,560', 'Capurso')), true)
  assert.equal(stessoPosto(p(null, 'Capurso'), p('Via Roma 1', 'Capurso')), true)
})
