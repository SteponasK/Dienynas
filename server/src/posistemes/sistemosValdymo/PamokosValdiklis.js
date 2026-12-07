import { transakcija } from '../../db.js'
import { Klaida, tikrintiForma } from '../../pagalba.js'
import { AkademineGrupe } from '../../modeliai/AkademineGrupe.js'
import { Mokytojas } from '../../modeliai/Mokytojas.js'
import { Pamoka } from '../../modeliai/Pamoka.js'
import { PamokosSesija } from '../../modeliai/PamokosSesija.js'
import { Tvarkarastis } from '../../modeliai/Tvarkarastis.js'
import { Dalykas, DIENOS, LAIKAI, PAMOKU_PER_DIENA } from '../../modeliai/isvardijimai.js'

const PAMOKOS_LAUKAI = { dalykas: 'Dalykas', klase: 'Klasė', mokytojasId: 'Mokytojas', kabinetas: 'Kabinetas', diena: 'Savaitės diena', laikas: 'Laikas' }

// Pamokos formos patikra: laukai užpildyti, klasė ir mokytojas tuo laiku laisvi.
async function tikrintiPamoka(f, isskyrusId, k) {
  tikrintiForma(f, PAMOKOS_LAUKAI)
  if (!Dalykas.includes(f.dalykas) || !DIENOS.includes(f.diena) || !LAIKAI.includes(f.laikas)) throw new Klaida('Neteisingi pamokos duomenys')
  const grupe = await AkademineGrupe.rastiPagalKoda(f.klase, k)
  if (!grupe) throw new Klaida('Tokios klasės nėra')
  const mokytojasId = Number(f.mokytojasId)
  if (!(await Mokytojas.visi()).some((m) => m.id === mokytojasId)) throw new Klaida('Tokio mokytojo nėra')
  const tuoLaiku = (await PamokosSesija.visos(k)).filter((s) => s.id !== isskyrusId && s.diena === f.diena && s.laikas === f.laikas)
  if (tuoLaiku.some((s) => s.grupeId === grupe.id)) throw new Klaida('Šiuo laiku klasė jau turi pamoką')
  if (tuoLaiku.some((s) => s.mokytojasId === mokytojasId)) throw new Klaida('Šiuo laiku mokytojas jau veda pamoką kitai klasei')
  const tvarkarastis = await Tvarkarastis.grupes(grupe, k)
  const pamoka = await Pamoka.rastiArbaSukurti(f.dalykas, grupe.id, mokytojasId, k)
  return { diena: f.diena, laikas: f.laikas, kabinetas: f.kabinetas.trim(), galiojaNuo: tvarkarastis.galiojaNuo, tvarkarastisId: tvarkarastis.id, pamokaId: pamoka.id }
}

// Tvarkaraščio sudarymas pagal PA „Generuoti tvarkaraštį“ sekų diagramą:
// einama per darbo dienas; dienoje ne daugiau kaip 7 pamokos; tas pats dalykas per dieną kartojasi ne daugiau kaip vieną kartą;
// jei dalykas netinka (kartojasi arba jo mokytojas tuo laiku užimtas), parenkamas kitas; tada pereinama į kitą dieną.
export function sudarytiTvarkarasti(kiekiai, uzimta = () => false) {
  const like = { ...kiekiai }
  const viso = () => Object.values(like).reduce((a, b) => a + b, 0)
  const pamokos = []
  DIENOS.forEach((diena, d) => {
    const kvota = Math.min(PAMOKU_PER_DIENA, Math.ceil(viso() / (DIENOS.length - d)))
    const dienoje = []
    for (const laikas of LAIKAI) {
      if (dienoje.length >= kvota) break
      const tinka = (dalykas, kartu) => like[dalykas] > 0 && dienoje.filter((x) => x === dalykas).length <= kartu && !uzimta(dalykas, diena, laikas)
      const pagalLikuti = Object.keys(like).sort((a, b) => like[b] - like[a])
      const dalykas = pagalLikuti.find((x) => tinka(x, 0)) ?? pagalLikuti.find((x) => tinka(x, 1))
      if (!dalykas) continue
      dienoje.push(dalykas)
      like[dalykas]--
      pamokos.push({ dalykas, diena, laikas })
    }
  })
  return { pamokos, neitraukta: viso() }
}

export const PamokosValdiklis = {
  // PA „Kurti pamoką“
  async kurti(req, res) {
    await transakcija(async (k) => PamokosSesija.sukurti(await tikrintiPamoka(req.body, null, k), k))
    res.json({ pranesimas: 'Nauja pamoka išsaugota' })
  },

  // PA „Redaguoti pamoką“
  async redaguoti(req, res) {
    const id = Number(req.params.id)
    if (!(await PamokosSesija.rastiPagalId(id))) throw new Klaida('Pamoka nerasta', 404)
    await transakcija(async (k) => {
      await PamokosSesija.atnaujinti(id, await tikrintiPamoka(req.body, id, k), k)
      await Pamoka.trintiBeSesiju(k)
    })
    res.json({ pranesimas: 'Pamokos pakeitimai išsaugoti' })
  },

  // PA „Trinti pamoką“ (vykdoma patvirtinus Patvirtinimo lange)
  async trinti(req, res) {
    const id = Number(req.params.id)
    if (!(await PamokosSesija.rastiPagalId(id))) throw new Klaida('Pamoka nerasta', 404)
    await transakcija(async (k) => {
      await PamokosSesija.trinti([id], k)
      await Pamoka.trintiBeSesiju(k)
    })
    res.json({ pranesimas: 'Pamoka ištrinta iš duomenų bazės' })
  },

  // PA „Generuoti tvarkaraštį“
  async generuoti(req, res) {
    const f = req.body
    const kiekiai = Object.fromEntries(Dalykas.map((d) => [d, Math.max(0, Math.floor(Number(f.kiekiai?.[d]) || 0))]).filter(([, n]) => n > 0))
    const viso = Object.values(kiekiai).reduce((a, b) => a + b, 0)
    if (!String(f.klase ?? '').trim() || viso === 0) throw new Klaida('Forma neužpildyta: nurodykite klasę ir bent vieno dalyko pamokų skaičių per savaitę')
    if (viso > DIENOS.length * PAMOKU_PER_DIENA) throw new Klaida(`Per daug pamokų: per savaitę telpa ne daugiau kaip ${DIENOS.length * PAMOKU_PER_DIENA}`)
    const grupe = await AkademineGrupe.rastiPagalKoda(f.klase)
    if (!grupe) throw new Klaida('Tokios klasės nėra')

    const rezultatas = await transakcija(async (k) => {
      const visos = await PamokosSesija.visos(k)
      const kitu = visos.filter((s) => s.grupeId !== grupe.id)
      const numatytasis = (await Mokytojas.visi())[0]?.id
      const mokytojai = {}
      for (const d of Object.keys(kiekiai)) mokytojai[d] = (await Pamoka.dalykoMokytojasId(d, grupe.id, k)) ?? numatytasis
      if (Object.values(mokytojai).some((m) => !m)) throw new Klaida('Sistemoje nėra mokytojų')
      const uzimta = (dalykas, diena, laikas) => kitu.some((s) => s.mokytojasId === mokytojai[dalykas] && s.diena === diena && s.laikas === laikas)

      const r = sudarytiTvarkarasti(kiekiai, uzimta)
      const tvarkarastis = await Tvarkarastis.grupes(grupe, k)
      for (const p of r.pamokos) {
        const pamoka = await Pamoka.rastiArbaSukurti(p.dalykas, grupe.id, mokytojai[p.dalykas], k)
        const kabinetas = String(101 + LAIKAI.indexOf(p.laikas) + 100 * (grupe.id % 3))
        await PamokosSesija.sukurti({ ...p, kabinetas, galiojaNuo: tvarkarastis.galiojaNuo, tvarkarastisId: tvarkarastis.id, pamokaId: pamoka.id }, k)
      }
      // Senasis klasės tvarkaraštis pašalinamas tik įrašius naująjį, kad pažymiai ir namų darbai persikeltų į naujas sesijas.
      await PamokosSesija.trinti(visos.filter((s) => s.grupeId === grupe.id).map((s) => s.id), k)
      await Pamoka.trintiBeSesiju(k)
      return r
    })
    const pastaba = rezultatas.neitraukta ? ` Neįtraukta pamokų: ${rezultatas.neitraukta} (mokytojai užimti arba nebeliko vietos).` : ''
    res.json({ pranesimas: `Tvarkaraštis ${f.klase} klasei sėkmingai sugeneruotas (${rezultatas.pamokos.length} pamokos).${pastaba}` })
  },
}
