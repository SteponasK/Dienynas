import { Klaida } from '../../pagalba.js'
import { AkademineGrupe } from '../../modeliai/AkademineGrupe.js'
import { Mokinys } from '../../modeliai/Mokinys.js'
import { PamokosSesija } from '../../modeliai/PamokosSesija.js'
import { matomiMokiniai } from './NaudotojuValdiklis.js'

export const TvarkarascioValdiklis = {
  // PA „Peržiūrėti tvarkaraštį“: mokinys ir globėjas mato tik savo klasių tvarkaraščius
  async perziureti(req, res) {
    const ids = await matomiMokiniai(req.naudotojas)
    let klases = (await AkademineGrupe.visos()).map((g) => g.kodas)
    if (ids) {
      const savos = new Set((await Promise.all(ids.map((id) => Mokinys.rastiPagalId(id)))).map((m) => m.klase))
      klases = klases.filter((k) => savos.has(k))
    }
    // Nepasirinkus klasės, mokytojui rodoma pirmoji klasė, kuriai jis veda pamokas.
    const sava = req.naudotojas.tipas === 'Mokytojas' ? (await PamokosSesija.visos()).find((s) => s.mokytojasId === req.naudotojas.id)?.klase : null
    const klase = klases.includes(req.query.klase) ? req.query.klase : (sava ?? klases[0])
    const grupe = klase && (await AkademineGrupe.rastiPagalKoda(klase))
    if (!grupe) return res.json({ klases, klase: null, pamokos: [] })
    res.json({ klases, klase, pamokos: await PamokosSesija.grupes(grupe.id) })
  },
  async pamoka(req, res) {
    const p = await PamokosSesija.rastiPagalId(Number(req.params.id))
    if (!p) throw new Klaida('Pamoka nerasta', 404)
    res.json({ pamoka: p })
  },
}
