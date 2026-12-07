import test from 'node:test'
import assert from 'node:assert/strict'
import { sudarytiTvarkarasti } from '../src/posistemes/sistemosValdymo/PamokosValdiklis.js'
import { tikrintiPlagiata } from '../src/plagiatoSistema.js'

test('tvarkaraštis: įtraukiamos visos pamokos, dienoje ne daugiau kaip 7 ir dalykas kartojasi ne daugiau kaip kartą', () => {
  const { pamokos, neitraukta } = sudarytiTvarkarasti({ Matematika: 5, 'Lietuvių k.': 5, 'Anglų k.': 3, Istorija: 2, Fizika: 2 })
  assert.equal(pamokos.length, 17)
  assert.equal(neitraukta, 0)
  const pagalDiena = Object.groupBy(pamokos, (p) => p.diena)
  for (const dienos of Object.values(pagalDiena)) {
    assert.ok(dienos.length <= 7)
    for (const kiekis of Object.values(Object.groupBy(dienos, (p) => p.dalykas))) assert.ok(kiekis.length <= 2)
    assert.equal(new Set(dienos.map((p) => p.laikas)).size, dienos.length)
  }
})

test('tvarkaraštis: kai mokytojas užimtas, pamoka tuo laiku neįrašoma', () => {
  const uzimta = (dalykas, diena, laikas) => dalykas === 'Fizika' && diena === 'Pirmadienis' && laikas === '08:00'
  const { pamokos } = sudarytiTvarkarasti({ Fizika: 1 }, uzimta)
  assert.deepEqual(pamokos, [{ dalykas: 'Fizika', diena: 'Pirmadienis', laikas: '08:55' }])
})

test('plagiatas: vienodi tekstai sutampa 100 %, skirtingi – 0 %', () => {
  const a = 'Lietuvos Didžioji Kunigaikštystė buvo viena didžiausių Europos valstybių'
  const r = tikrintiPlagiata([
    { pavadinimas: 'a.txt', tekstas: a },
    { pavadinimas: 'b.txt', tekstas: a },
    { pavadinimas: 'c.txt', tekstas: 'Visai kitas darbas apie fizikos dėsnius ir judėjimą erdvėje' },
  ])
  assert.deepEqual(r[0], { pirmas: 'a.txt', antras: 'b.txt', sutapimas: 100 })
  assert.equal(r.find((x) => x.antras === 'c.txt').sutapimas, 0)
})
