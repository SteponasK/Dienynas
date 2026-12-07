// Sukuria duomenų bazės lenteles pagal schema.sql ir įrašo testinius duomenis.
// Paleidimas: npm run db:reset (visi esami duomenys ištrinami).
import fs from 'node:fs/promises'
import bcrypt from 'bcryptjs'
import { pool, uzklausa, viena } from '../src/db.js'
import { Naudotojas } from '../src/modeliai/Naudotojas.js'
import { Administratorius } from '../src/modeliai/Administratorius.js'
import { Mokytojas } from '../src/modeliai/Mokytojas.js'
import { Mokinys } from '../src/modeliai/Mokinys.js'
import { Globejas } from '../src/modeliai/Globejas.js'
import { AkademineGrupe } from '../src/modeliai/AkademineGrupe.js'
import { Tvarkarastis } from '../src/modeliai/Tvarkarastis.js'
import { Pamoka } from '../src/modeliai/Pamoka.js'
import { PamokosSesija } from '../src/modeliai/PamokosSesija.js'
import { Pazymys } from '../src/modeliai/Pazymys.js'
import { NamuDarbai } from '../src/modeliai/NamuDarbai.js'
import { SocialineVeikla } from '../src/modeliai/SocialineVeikla.js'
import { Zinute } from '../src/modeliai/Zinute.js'
import { SocVeiklosStatusas } from '../src/modeliai/isvardijimai.js'
import { sudarytiTvarkarasti } from '../src/posistemes/sistemosValdymo/PamokosValdiklis.js'

const LENTELES = ['Žinutė', 'SocialinėVeikla', 'Priedas', 'NamųDarbai', 'Pažymys', 'Lankomumas', 'PamokosSesija', 'Pamoka', 'Tvarkaraštis', 'MokinioGlobejas', 'Mokinys', 'AkademinėGrupė', 'Globėjas', 'Mokytojas', 'Administratorius', 'Naudotojas']

const dienuAtgal = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10)

export async function atstatyti() {
  for (const l of LENTELES) await uzklausa(`DROP TABLE IF EXISTS "${l}" CASCADE`)
  await pool.query(await fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8'))

  // Visų testinių paskyrų slaptažodis: demo
  const maisa = await bcrypt.hash('demo', 10)
  const naujas = async (vardas, pavarde, slapyvardis, telefonas, gimimoData) =>
    (await Naudotojas.sukurti({ vardas, pavarde, slapyvardis, maisa, email: `${slapyvardis}@mokykla.lt`, telefonas, gimimoData })).id

  const admin = await naujas('Admin', 'Adminas', 'admin', '+37060000001', '1985-03-12')
  await Administratorius.sukurti(admin)
  const jonas = await naujas('Jonas', 'Jonaitis', 'jonas', '+37060000002', '1980-06-01')
  const laura = await naujas('Laura', 'Mockutė', 'laura', '+37060000003', '1988-09-23')
  await Mokytojas.sukurti(jonas)
  await Mokytojas.sukurti(laura)

  const grupes = {}
  for (const [kodas, vadovas] of [['5a', laura], ['6b', laura], ['7a', jonas], ['8c', laura]]) {
    grupes[kodas] = { id: (await AkademineGrupe.sukurti(kodas, 2026, vadovas)).id, kodas }
  }

  const ona = await naujas('Ona', 'Petraitė', 'ona', '+37060000004', '2013-02-14')
  const tomas = await naujas('Tomas', 'Kairys', 'tomas', '+37060000005', '2013-07-30')
  const egle = await naujas('Eglė', 'Rimkutė', 'egle', '+37060000006', '2012-11-05')
  await Mokinys.sukurti(ona, grupes['7a'].id)
  await Mokinys.sukurti(tomas, grupes['7a'].id)
  await Mokinys.sukurti(egle, grupes['8c'].id)

  const rasa = await naujas('Rasa', 'Petraitienė', 'rasa', '+37060000007', '1984-04-18')
  await Globejas.sukurti(rasa)
  await Globejas.priskirtiMokini(rasa, ona)

  // Tvarkaraščiai 7a ir 8c klasėms sudaromi tuo pačiu algoritmu, kurį naudoja PA „Generuoti tvarkaraštį“.
  const mokytojai = { Matematika: jonas, Fizika: jonas, 'Lietuvių k.': laura, 'Anglų k.': laura, Istorija: laura }
  const uzimti = []
  for (const [kodas, kiekiai] of [
    ['7a', { Matematika: 4, 'Lietuvių k.': 4, 'Anglų k.': 3, Istorija: 2, Fizika: 2 }],
    ['8c', { Matematika: 4, 'Lietuvių k.': 3, 'Anglų k.': 3, Istorija: 2, Fizika: 3 }],
  ]) {
    const grupe = grupes[kodas]
    const tvarkarastis = await Tvarkarastis.grupes(grupe)
    const uzimta = (dalykas, diena, laikas) => uzimti.some((u) => u.mokytojas === mokytojai[dalykas] && u.diena === diena && u.laikas === laikas)
    const { pamokos } = sudarytiTvarkarasti(kiekiai, uzimta)
    for (const [i, p] of pamokos.entries()) {
      const pamoka = await Pamoka.rastiArbaSukurti(p.dalykas, grupe.id, mokytojai[p.dalykas])
      await PamokosSesija.sukurti({ ...p, kabinetas: String((kodas === '7a' ? 101 : 201) + (i % 5)), galiojaNuo: tvarkarastis.galiojaNuo, tvarkarastisId: tvarkarastis.id, pamokaId: pamoka.id })
      uzimti.push({ mokytojas: mokytojai[p.dalykas], diena: p.diena, laikas: p.laikas })
    }
  }

  const sesija = async (dalykas, kodas) =>
    (await viena(
      `SELECT s."id" FROM "PamokosSesija" s JOIN "Pamoka" p ON p."id" = s."fk_Pamokaid" WHERE p."dalykas" = $1 AND p."fk_AkademinėGrupėid" = $2 ORDER BY s."id" LIMIT 1`,
      [dalykas, grupes[kodas].id],
    )).id

  for (const [mokinysId, dalykas, kodas, pazymys, pries, tipas] of [
    [ona, 'Matematika', '7a', 9, 12, null],
    [ona, 'Matematika', '7a', 8, 19, 'Kontrolinis darbas'],
    [ona, 'Istorija', '7a', 10, 10, null],
    [tomas, 'Matematika', '7a', 7, 12, null],
    [egle, 'Fizika', '8c', 6, 11, 'Savarankiškas darbas'],
  ]) {
    await Pazymys.sukurti({ pazymys, data: dienuAtgal(pries), tipas, mokinysId, sesijaId: await sesija(dalykas, kodas), mokytojasId: mokytojai[dalykas] })
  }

  for (const [dalykas, kodas, uzduotis, po] of [
    ['Matematika', '7a', 'Uždaviniai 45–52 psl.', 3],
    ['Istorija', '7a', 'Referatas apie LDK', 7],
    ['Fizika', '8c', 'Laboratorinio darbo ataskaita', 5],
  ]) {
    await NamuDarbai.sukurti({ uzduotis, terminas: dienuAtgal(-po), sesijaId: await sesija(dalykas, kodas), mokytojasId: mokytojai[dalykas] })
  }

  const soc = async (mokinysId, vadovas, pavadinimas, pries, valandos, patvirtinta) => {
    const { id } = await SocialineVeikla.sukurti({ pavadinimas, data: dienuAtgal(pries), valandos, mokinysId, mokytojasId: vadovas })
    if (patvirtinta) await SocialineVeikla.keistiStatusa(id, SocVeiklosStatusas.PATVIRTINTA)
  }
  await soc(ona, jonas, 'Savanorystė gyvūnų prieglaudoje', 20, 4, false)
  await soc(ona, jonas, 'Mokyklos renginio organizavimas', 40, 3, true)
  await soc(tomas, jonas, 'Aplinkos tvarkymas', 15, 2, false)

  for (const [nuoId, kamId, tema, tekstas] of [
    [admin, jonas, 'Tėvų susirinkimas', 'Susirinkimas vyks kitą ketvirtadienį 18 val.'],
    [ona, jonas, 'Klausimas dėl namų darbų', 'Ar 52 uždavinys irgi privalomas?'],
    [jonas, ona, 'Re: Klausimas dėl namų darbų', 'Taip, visi uždaviniai privalomi.'],
    [laura, admin, 'Kabineto keitimas', 'Prašau trečiadienį skirti 204 kabinetą.'],
  ]) {
    await Zinute.sukurti({ tema, tekstas, nuoId, kamId })
  }
}

export const arTuscia = async () => !(await viena(`SELECT to_regclass('"Naudotojas"') AS "t"`)).t

if (process.argv[1] === new URL(import.meta.url).pathname) {
  await atstatyti()
  console.log('Duomenų bazė atstatyta. Testinių paskyrų slaptažodis: demo')
  await pool.end()
}
