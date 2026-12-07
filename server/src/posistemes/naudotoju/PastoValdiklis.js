import { Klaida, tikrintiForma } from '../../pagalba.js'
import { siustiLaiska } from '../../pastoServeris.js'
import { siustiSavaitesPazymius, siustiSocVeiklosPriminimus } from '../../pranesimai.js'
import { Naudotojas } from '../../modeliai/Naudotojas.js'
import { Zinute } from '../../modeliai/Zinute.js'

export const PastoValdiklis = {
  // PA „Peržiūrėti paštą“ / „Peržiūrėti žinutes“
  async sarasas(req, res) {
    const id = req.naudotojas.id
    res.json({ gauti: await Zinute.gautos(id), issiusti: await Zinute.issiustos(id) })
  },

  // PA „Siųsti žinutes“: formos ir adresato patikra, išsaugojimas ir perdavimas el. pašto serveriui
  async siusti(req, res) {
    const f = req.body
    tikrintiForma(f, { kam: 'Gavėjo el. paštas', tema: 'Tema', tekstas: 'Žinutė' })
    if (f.tema.length > 255 || f.tekstas.length > 255) throw new Klaida('Tema ir žinutė negali būti ilgesnės nei 255 simboliai')
    const gavejas = await Naudotojas.rastiPagalPasta(f.kam.trim())
    if (!gavejas) throw new Klaida('Adresatas neegzistuoja')
    await Zinute.sukurti({ tema: f.tema, tekstas: f.tekstas, nuoId: req.naudotojas.id, kamId: gavejas.id })
    await siustiLaiska({ kam: gavejas.email, tema: f.tema, tekstas: `${req.naudotojas.vardas} ${req.naudotojas.pavarde} (${req.naudotojas.email}) rašo:\n\n${f.tekstas}` })
    res.json({ pranesimas: 'Laiškas išsiųstas' })
  },

  // PA „Pranešti apie pažymius“ (administratorius paleidžia rankiniu būdu; taip pat vykdoma automatiškai)
  async pranestiApiePazymius(req, res) {
    res.json({ pranesimas: `Pažymių pranešimai išsiųsti (${await siustiSavaitesPazymius()} laišk.)` })
  },
  // PA „Soc. veiklos priminimų siuntimas“
  async siustiSocPriminimus(req, res) {
    res.json({ pranesimas: `Soc. veiklos priminimai išsiųsti (${await siustiSocVeiklosPriminimus()} laišk.)` })
  },
}
