import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { config } from '../../config.js'
import { transakcija, uzklausa } from '../../db.js'
import { Klaida, tikrintiForma } from '../../pagalba.js'
import { tikrintiPlagiata } from '../../plagiatoSistema.js'
import { AkademineGrupe } from '../../modeliai/AkademineGrupe.js'
import { NamuDarbai } from '../../modeliai/NamuDarbai.js'
import { Pamoka } from '../../modeliai/Pamoka.js'
import { PamokosSesija } from '../../modeliai/PamokosSesija.js'
import { Priedas } from '../../modeliai/Priedas.js'
import { matomiMokiniai } from '../naudotoju/NaudotojuValdiklis.js'

// Namų darbų formos patikra iš PA „Kurti namų darbus“ / „Redaguoti namų darbus“ sekų diagramų.
async function tikrintiNamuDarbus(f, mokytojasId) {
  tikrintiForma(f, { dalykas: 'Dalykas', klase: 'Klasė', uzduotis: 'Užduotis', terminas: 'Terminas' })
  if (f.uzduotis.length > 255) throw new Klaida('Užduoties aprašymas negali būti ilgesnis nei 255 simboliai')
  if (Number.isNaN(Date.parse(f.terminas))) throw new Klaida('Neteisingas terminas')
  const grupe = await AkademineGrupe.rastiPagalKoda(f.klase)
  const pamoka = grupe && (await Pamoka.rasti(f.dalykas, grupe.id, mokytojasId))
  if (!pamoka) throw new Klaida(`${f.klase} klasei dalyko „${f.dalykas}“ nedėstote`)
  const [sesija] = await PamokosSesija.pamokosSesijos(pamoka.id)
  return { uzduotis: f.uzduotis.trim(), terminas: f.terminas, sesijaId: sesija.id, mokytojasId }
}

async function savas(req) {
  const nd = await NamuDarbai.rastiPagalId(Number(req.params.id))
  if (!nd) throw new Klaida('Namų darbai nerasti', 404)
  if (nd.mokytojasId !== req.naudotojas.id) throw new Klaida('Galite keisti tik savo užduotus namų darbus', 403)
  return nd
}

export const NamuDarbuValdiklis = {
  // PA „Peržiūrėti namų darbus“
  async perziureti(req, res) {
    const n = req.naudotojas
    const ids = await matomiMokiniai(n)
    if (ids) {
      const klases = (await uzklausa(`SELECT DISTINCT ag."kodas" FROM "Mokinys" m JOIN "AkademinėGrupė" ag ON ag."id" = m."fk_AkademinėGrupėid" WHERE m."id" = ANY($1::int[])`, [ids])).map((r) => r.kodas)
      return res.json({ namuDarbai: await NamuDarbai.klasiu(klases) })
    }
    res.json({ namuDarbai: n.tipas === 'Mokytojas' ? await NamuDarbai.mokytojo(n.id) : await NamuDarbai.visi() })
  },
  async vienas(req, res) {
    const nd = await savas(req)
    res.json({ namuDarbai: nd, priedai: await Priedas.namuDarbu(nd.id) })
  },
  async formosDuomenys(req, res) {
    res.json({ dalykai: await Pamoka.mokytojoDalykai(req.naudotojas.id) })
  },

  // PA „Kurti namų darbus“
  async kurti(req, res) {
    await NamuDarbai.sukurti(await tikrintiNamuDarbus(req.body, req.naudotojas.id))
    res.json({ pranesimas: 'Namų darbai išsaugoti' })
  },

  // PA „Redaguoti namų darbus“
  async redaguoti(req, res) {
    const nd = await savas(req)
    await NamuDarbai.atnaujinti(nd.id, await tikrintiNamuDarbus(req.body, req.naudotojas.id))
    res.json({ pranesimas: 'Namų darbų pakeitimai išsaugoti' })
  },

  // PA „Trinti namų darbus“ (vykdoma patvirtinus Patvirtinimo lange)
  async trinti(req, res) {
    const nd = await savas(req)
    const priedai = await Priedas.namuDarbu(nd.id)
    await transakcija(async (k) => {
      await Priedas.trintiNamuDarbu(nd.id, k)
      await NamuDarbai.trinti(nd.id, k)
    })
    await Promise.all(priedai.map((p) => fs.rm(p.takas, { force: true })))
    res.json({ pranesimas: 'Namų darbai ištrinti iš duomenų bazės' })
  },

  // Mokinio darbo (tekstinio failo) prisegimas prie namų darbų
  async pridetiPrieda(req, res) {
    const nd = await savas(req)
    tikrintiForma(req.body, { pavadinimas: 'Failo pavadinimas', turinys: 'Failo turinys' })
    await fs.mkdir(config.priedaiDir, { recursive: true })
    const takas = path.join(config.priedaiDir, `${crypto.randomUUID()}.txt`)
    await fs.writeFile(takas, req.body.turinys, 'utf8')
    await Priedas.sukurti(nd.id, path.basename(req.body.pavadinimas).slice(0, 255), takas)
    res.json({ pranesimas: 'Priedas įkeltas' })
  },

  // PA „Namų darbų plagiato tikrinimas“: priedai perduodami plagiato tikrinimo sistemai
  async tikrintiPlagiata(req, res) {
    const nd = await savas(req)
    const priedai = await Priedas.namuDarbu(nd.id)
    if (priedai.length < 2) throw new Klaida('Plagiatui tikrinti reikia bent dviejų prisegtų darbų')
    const dokumentai = await Promise.all(priedai.map(async (p) => ({ pavadinimas: p.pavadinimas, tekstas: await fs.readFile(p.takas, 'utf8') })))
    res.json({ pranesimas: 'Plagiato patikra atlikta', rezultatai: tikrintiPlagiata(dokumentai) })
  },
}
