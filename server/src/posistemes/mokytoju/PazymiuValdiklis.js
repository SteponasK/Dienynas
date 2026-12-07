import { Klaida, tikrintiForma } from '../../pagalba.js'
import { pranestiApiePazymi } from '../../pranesimai.js'
import { Mokinys } from '../../modeliai/Mokinys.js'
import { Pamoka } from '../../modeliai/Pamoka.js'
import { PamokosSesija } from '../../modeliai/PamokosSesija.js'
import { Pazymys } from '../../modeliai/Pazymys.js'
import { PazymioTipas } from '../../modeliai/isvardijimai.js'
import { matomiMokiniai } from '../naudotoju/NaudotojuValdiklis.js'

// Pažymio validumo patikra iš PA „Kurti pažymį“ / „Redaguoti pažymį“ sekų diagramų.
async function tikrintiPazymi(f, mokytojasId, isskyrusId) {
  tikrintiForma(f, { mokinysId: 'Mokinys', dalykas: 'Dalykas', pazymys: 'Pažymys', data: 'Data' })
  const reiksme = Number(f.pazymys)
  if (!Number.isInteger(reiksme) || reiksme < 1 || reiksme > 10) throw new Klaida('Pažymys turi būti sveikasis skaičius nuo 1 iki 10')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.data) || Number.isNaN(Date.parse(f.data))) throw new Klaida('Neteisinga data')
  if (f.tipas && !PazymioTipas.includes(f.tipas)) throw new Klaida('Nežinomas pažymio tipas')
  const mokinys = await Mokinys.rastiPagalId(Number(f.mokinysId))
  if (!mokinys) throw new Klaida('Tokio mokinio nėra')
  const pamoka = await Pamoka.rasti(f.dalykas, mokinys.grupeId, mokytojasId)
  if (!pamoka) throw new Klaida(`${mokinys.klase} klasei dalyko „${f.dalykas}“ nedėstote`)
  if (await Pazymys.yraTaSavaite(mokinys.id, pamoka.id, f.data, isskyrusId)) throw new Klaida('Per savaitę viršytas 1 pažymio limitas: šio dalyko pažymys mokiniui tą savaitę jau įrašytas')
  const sesijos = await PamokosSesija.pamokosSesijos(pamoka.id)
  const dienosNr = (new Date(f.data + 'T00:00:00Z').getUTCDay() + 6) % 7
  const sesija = sesijos.find((s) => s.dienosNr === dienosNr) ?? sesijos[0]
  return { pazymys: reiksme, data: f.data, tipas: f.tipas, mokinysId: mokinys.id, sesijaId: sesija.id, mokytojasId, dalykas: f.dalykas }
}

async function savas(req) {
  const p = await Pazymys.rastiPagalId(Number(req.params.id))
  if (!p) throw new Klaida('Pažymys nerastas', 404)
  if (p.mokytojasId !== req.naudotojas.id) throw new Klaida('Galite keisti tik savo įrašytus pažymius', 403)
  return p
}

export const PazymiuValdiklis = {
  // PA „Peržiūrėti pažymius“ ir vidurkių skaičiavimas
  async perziureti(req, res) {
    const n = req.naudotojas
    const ids = await matomiMokiniai(n)
    const pazymiai = ids ? await Pazymys.mokiniu(ids) : n.tipas === 'Mokytojas' ? await Pazymys.mokytojo(n.id) : await Pazymys.visi()
    const grupes = new Map()
    for (const p of pazymiai) {
      const raktas = `${p.mokinysId}|${p.dalykas}`
      if (!grupes.has(raktas)) grupes.set(raktas, { mokinysId: p.mokinysId, mokinys: `${p.mokinioVardas} ${p.mokinioPavarde}`, dalykas: p.dalykas, suma: 0, kiekis: 0 })
      const g = grupes.get(raktas)
      g.suma += p.pazymys
      g.kiekis++
    }
    const vidurkiai = [...grupes.values()].map(({ suma, ...g }) => ({ ...g, vidurkis: suma / g.kiekis }))
    res.json({ pazymiai, vidurkiai })
  },
  async vienas(req, res) {
    res.json({ pazymys: await savas(req) })
  },
  // Pažymių formos pasirinkimai: mokytojo dėstomi dalykai ir mokiniai
  async formosDuomenys(req, res) {
    res.json({ dalykai: await Pamoka.mokytojoDalykai(req.naudotojas.id), mokiniai: await Mokinys.visi() })
  },

  // PA „Kurti pažymį“
  async kurti(req, res) {
    const d = await tikrintiPazymi(req.body, req.naudotojas.id)
    await Pazymys.sukurti(d)
    await pranestiApiePazymi(d.mokinysId, d.dalykas, d.pazymys, d.data)
    res.json({ pranesimas: 'Pažymys sėkmingai išsaugotas, pranešimas išsiųstas mokiniui ir tėvams' })
  },

  // PA „Redaguoti pažymį“
  async redaguoti(req, res) {
    const senas = await savas(req)
    await Pazymys.atnaujinti(senas.id, await tikrintiPazymi(req.body, req.naudotojas.id, senas.id))
    res.json({ pranesimas: 'Pažymio pakeitimai išsaugoti' })
  },

  // PA „Trinti pažymį“ (vykdoma patvirtinus Patvirtinimo lange)
  async trinti(req, res) {
    const p = await savas(req)
    await Pazymys.trinti(p.id)
    res.json({ pranesimas: 'Pažymys ištrintas iš duomenų bazės' })
  },
}
