import { Klaida, tikrintiForma } from '../../pagalba.js'
import { Mokinys } from '../../modeliai/Mokinys.js'
import { SocialineVeikla } from '../../modeliai/SocialineVeikla.js'
import { SocVeiklosStatusas } from '../../modeliai/isvardijimai.js'
import { matomiMokiniai } from '../naudotoju/NaudotojuValdiklis.js'

// Soc. veiklos formos patikra iš PA „Kurti soc. veiklą“ / „Redaguoti soc. veiklą“ sekų diagramų.
function tikrintiVeikla(f) {
  tikrintiForma(f, { pavadinimas: 'Veiklos pavadinimas', data: 'Data', valandos: 'Valandų skaičius' })
  const valandos = Number(f.valandos)
  if (!Number.isInteger(valandos) || valandos <= 0) throw new Klaida('Valandų skaičius turi būti teigiamas sveikasis skaičius')
  if (Number.isNaN(Date.parse(f.data))) throw new Klaida('Neteisinga data')
  if (f.pavadinimas.length > 255) throw new Klaida('Pavadinimas negali būti ilgesnis nei 255 simboliai')
  return { pavadinimas: f.pavadinimas.trim(), data: f.data, valandos }
}

async function rasti(req) {
  const v = await SocialineVeikla.rastiPagalId(Number(req.params.id))
  if (!v) throw new Klaida('Soc. veikla nerasta', 404)
  return v
}
async function sava(req) {
  const v = await rasti(req)
  if (v.mokinysId !== req.naudotojas.id) throw new Klaida('Galite keisti tik savo soc. veiklas', 403)
  return v
}

export const SocVeiklosValdiklis = {
  // PA „Peržiūrėti soc. veiklas“
  async perziureti(req, res) {
    const n = req.naudotojas
    const ids = await matomiMokiniai(n)
    const veiklos = ids ? await SocialineVeikla.mokiniu(ids) : n.tipas === 'Mokytojas' ? await SocialineVeikla.mokytojo(n.id) : await SocialineVeikla.visos()
    res.json({ veiklos })
  },
  async viena(req, res) {
    const v = await rasti(req)
    const n = req.naudotojas
    if ((n.tipas === 'Mokinys' && v.mokinysId !== n.id) || (n.tipas === 'Mokytojas' && v.mokytojasId !== n.id)) throw new Klaida('Neturite teisių šiai soc. veiklai', 403)
    res.json({ veikla: v })
  },

  // PA „Kurti soc. veiklą“: veiklą tvirtins mokinio klasės vadovas
  async kurti(req, res) {
    const d = tikrintiVeikla(req.body)
    const mokinys = await Mokinys.rastiPagalId(req.naudotojas.id)
    await SocialineVeikla.sukurti({ ...d, mokinysId: mokinys.id, mokytojasId: mokinys.klasesVadovasId })
    res.json({ pranesimas: 'Soc. veikla išsaugota ir laukia patvirtinimo' })
  },

  // PA „Redaguoti soc. veiklą“
  async redaguoti(req, res) {
    const v = await sava(req)
    await SocialineVeikla.atnaujinti(v.id, tikrintiVeikla(req.body))
    res.json({ pranesimas: 'Soc. veiklos pakeitimai išsaugoti' })
  },

  // PA „Trinti soc. veiklą“ (vykdoma patvirtinus Patvirtinimo lange)
  async trinti(req, res) {
    const v = await sava(req)
    await SocialineVeikla.trinti(v.id)
    res.json({ pranesimas: 'Soc. veikla ištrinta iš duomenų bazės' })
  },

  // PA „Patvirtinti soc. veiklą“: mokytojas veiklą patvirtina arba atmeta
  async keistiStatusa(req, res) {
    const v = await rasti(req)
    if (v.mokytojasId !== req.naudotojas.id) throw new Klaida('Šią soc. veiklą tvirtina kitas mokytojas', 403)
    const statusas = req.body.statusas
    if (![SocVeiklosStatusas.PATVIRTINTA, SocVeiklosStatusas.ATMESTA].includes(statusas)) throw new Klaida('Neteisingas statusas')
    await SocialineVeikla.keistiStatusa(v.id, statusas)
    res.json({ pranesimas: `Soc. veiklos statusas pakeistas į „${statusas}“` })
  },
}
