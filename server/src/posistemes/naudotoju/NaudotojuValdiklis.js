import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import { config } from '../../config.js'
import { transakcija } from '../../db.js'
import { Klaida, tikrintiForma, sukurtiSesija, baigtiSesija, viesas } from '../../pagalba.js'
import { siustiLaiska } from '../../pastoServeris.js'
import { Naudotojas } from '../../modeliai/Naudotojas.js'
import { Administratorius } from '../../modeliai/Administratorius.js'
import { Mokytojas } from '../../modeliai/Mokytojas.js'
import { Mokinys } from '../../modeliai/Mokinys.js'
import { Globejas } from '../../modeliai/Globejas.js'
import { AkademineGrupe } from '../../modeliai/AkademineGrupe.js'
import { PamokosSesija } from '../../modeliai/PamokosSesija.js'
import { Pazymys } from '../../modeliai/Pazymys.js'
import { NamuDarbai } from '../../modeliai/NamuDarbai.js'
import { SocialineVeikla } from '../../modeliai/SocialineVeikla.js'
import { Zinute } from '../../modeliai/Zinute.js'
import { Dalykas, PazymioTipas, NaudotojoTipas, DIENOS, LAIKAI, SOC_VALANDU_NORMA, SocVeiklosStatusas } from '../../modeliai/isvardijimai.js'
import { uzklausa } from '../../db.js'

const ROLES = { Administratorius, Mokytojas, Mokinys, Globėjas: Globejas }
const NAUDOTOJO_LAUKAI = { vardas: 'Vardas', pavarde: 'Pavardė', email: 'El. paštas', telefonas: 'Telefono numeris', gimimoData: 'Gimimo data' }

// Mokinių, kurių duomenis naudotojas gali matyti, id: mokinys – save, globėjas – savo vaikus.
export async function matomiMokiniai(n) {
  if (n.tipas === 'Mokinys') return [n.id]
  if (n.tipas === 'Globėjas') return Globejas.vaikuIds(n.id)
  return null
}

export const NaudotojuValdiklis = {
  async konstantos(req, res) {
    const klases = (await AkademineGrupe.visos()).map((g) => g.kodas)
    res.json({ dalykai: Dalykas, pazymioTipai: PazymioTipas, tipai: NaudotojoTipas, dienos: DIENOS, laikai: LAIKAI, klases, socNorma: SOC_VALANDU_NORMA })
  },

  // PA „Prisijungti“
  async prisijungti(req, res) {
    tikrintiForma(req.body, { email: 'El. paštas', slaptazodis: 'Slaptažodis' })
    const n = await Naudotojas.rastiPagalPasta(req.body.email.trim())
    if (!n || !(await bcrypt.compare(req.body.slaptazodis, n.maisa))) throw new Klaida('Neteisingi prisijungimo duomenys', 401)
    await Naudotojas.pazymetiPrisijungima(n.id)
    sukurtiSesija(res, n.id)
    res.json({ naudotojas: viesas(n) })
  },
  async atsijungti(req, res) {
    baigtiSesija(res)
    res.json({ pranesimas: 'Atsijungta' })
  },
  async as(req, res) {
    res.json({ naudotojas: req.naudotojas })
  },

  // Pagrindinio lango suvestinė
  async pagrindinis(req, res) {
    const n = req.naudotojas
    const laiskai = ['Gauti laiškai', await Zinute.gautuKiekis(n.id), 'mail', 'sky']
    let rodikliai
    if (n.tipas === 'Administratorius') {
      rodikliai = [
        ['Naudotojai', await Naudotojas.kiekis(), 'users', 'violet'],
        ['Pamokos per savaitę', await PamokosSesija.kiekis(), 'calendar', 'emerald'],
        ['Klasės', (await AkademineGrupe.visos()).length, 'school', 'indigo'],
      ]
    } else if (n.tipas === 'Mokytojas') {
      const soc = await SocialineVeikla.mokytojo(n.id)
      rodikliai = [
        ['Įrašyti pažymiai', (await Pazymys.mokytojo(n.id)).length, 'award', 'amber'],
        ['Laukia patvirtinimo', soc.filter((s) => s.statusas === SocVeiklosStatusas.LAUKIA).length, 'heart', 'rose'],
        ['Namų darbai', (await NamuDarbai.mokytojo(n.id)).length, 'book', 'orange'],
      ]
    } else {
      const ids = await matomiMokiniai(n)
      const pazymiai = await Pazymys.mokiniu(ids)
      const vidurkis = pazymiai.length ? (pazymiai.reduce((a, p) => a + p.pazymys, 0) / pazymiai.length).toFixed(2).replace('.', ',') : '—'
      const valandos = (await SocialineVeikla.mokiniu(ids)).filter((s) => s.statusas === SocVeiklosStatusas.PATVIRTINTA).reduce((a, s) => a + s.valandos, 0)
      const klases = (await uzklausa(`SELECT DISTINCT ag."kodas" FROM "Mokinys" m JOIN "AkademinėGrupė" ag ON ag."id" = m."fk_AkademinėGrupėid" WHERE m."id" = ANY($1::int[])`, [ids])).map((r) => r.kodas)
      rodikliai = [
        ['Bendras vidurkis', vidurkis, 'trend', 'amber'],
        ['Soc. valandos', valandos, 'heart', 'rose'],
        ['Namų darbai', (await NamuDarbai.klasiu(klases)).length, 'book', 'orange'],
      ]
    }
    res.json({ rodikliai: [...rodikliai, laiskai] })
  },

  // PA „Keisti slaptažodį paštu“: el. pašto patikra ir nuorodos siuntimas el. pašto serveriui
  async siustiSlaptazodzioNuoroda(req, res) {
    tikrintiForma(req.body, { email: 'El. paštas' })
    const n = await Naudotojas.rastiPagalPasta(req.body.email.trim())
    if (!n) throw new Klaida('Naudotojas su tokiu el. paštu neegzistuoja', 404)
    const zetonas = jwt.sign({ id: n.id, tikslas: 'slaptazodis' }, config.jwtPaslaptis, { expiresIn: '30m' })
    const issiusta = await siustiLaiska({
      kam: n.email,
      tema: 'Slaptažodžio keitimas',
      tekstas: `Norėdami pakeisti slaptažodį, atidarykite nuorodą (galioja 30 min.):\n${config.klientoUrl}/#naujasSlaptazodis/${zetonas}`,
    })
    if (!issiusta) throw new Klaida('Nepavyko išsiųsti laiško: el. pašto serveris nepasiekiamas', 502)
    res.json({ pranesimas: 'Slaptažodžio keitimo forma išsiųsta el. paštu', email: n.email })
  },
  // PA „Keisti slaptažodį paštu“: naujo slaptažodžio išsaugojimas
  async nustatytiSlaptazodi(req, res) {
    tikrintiForma(req.body, { naujas: 'Naujas slaptažodis', pakartoti: 'Pakartokite slaptažodį' })
    let duomenys
    try {
      duomenys = jwt.verify(req.body.zetonas ?? '', config.jwtPaslaptis)
    } catch {
      throw new Klaida('Slaptažodžio keitimo nuoroda negalioja arba baigė galioti')
    }
    if (duomenys.tikslas !== 'slaptazodis') throw new Klaida('Slaptažodžio keitimo nuoroda negalioja arba baigė galioti')
    if (req.body.naujas.length < 4) throw new Klaida('Slaptažodis turi būti bent 4 simbolių')
    if (req.body.naujas !== req.body.pakartoti) throw new Klaida('Slaptažodžiai nesutampa')
    await Naudotojas.keistiSlaptazodi(duomenys.id, await bcrypt.hash(req.body.naujas, 10))
    res.json({ pranesimas: 'Slaptažodis sėkmingai pakeistas' })
  },

  // Naudotojų langas
  async sarasas(req, res) {
    res.json({ naudotojai: (await Naudotojas.visi()).map(viesas) })
  },
  async vienas(req, res) {
    const n = await Naudotojas.rastiPagalId(Number(req.params.id))
    if (!n) throw new Klaida('Naudotojas nerastas', 404)
    res.json({ naudotojas: viesas(n) })
  },
  async mokiniai(req, res) {
    res.json({ mokiniai: await Mokinys.visi() })
  },
  async mokytojai(req, res) {
    res.json({ mokytojai: await Mokytojas.visi() })
  },

  // PA „Registruoti naudotoją“
  async registruoti(req, res) {
    const f = req.body
    tikrintiForma(f, { ...NAUDOTOJO_LAUKAI, slapyvardis: 'Slapyvardis', tipas: 'Naudotojo tipas' })
    if (!ROLES[f.tipas]) throw new Klaida('Nežinomas naudotojo tipas')
    if (await Naudotojas.rastiPagalPasta(f.email.trim())) throw new Klaida('Naudotojas su tokiu el. paštu jau egzistuoja')
    if (await Naudotojas.rastiPagalSlapyvardi(f.slapyvardis.trim())) throw new Klaida('Toks slapyvardis jau užimtas')
    const grupe = f.tipas === 'Mokinys' ? await AkademineGrupe.rastiPagalKoda(f.klase) : null
    if (f.tipas === 'Mokinys' && !grupe) throw new Klaida('Mokiniui privaloma nurodyti klasę')
    const vaikas = f.tipas === 'Globėjas' && f.vaikasId ? await Mokinys.rastiPagalId(Number(f.vaikasId)) : null

    const laikinas = crypto.randomBytes(6).toString('base64url')
    const maisa = await bcrypt.hash(laikinas, 10)
    await transakcija(async (k) => {
      const { id } = await Naudotojas.sukurti({ ...f, email: f.email.trim(), slapyvardis: f.slapyvardis.trim(), maisa }, k)
      if (f.tipas === 'Mokinys') await Mokinys.sukurti(id, grupe.id, k)
      else await ROLES[f.tipas].sukurti(id, k)
      if (vaikas) await Globejas.priskirtiMokini(id, vaikas.id, k)
    })
    await siustiLaiska({
      kam: f.email.trim(),
      tema: 'Jūsų paskyra elektroniniame dienyne',
      tekstas: `Sveiki, ${f.vardas}!\nJums sukurta paskyra. Prisijungimo el. paštas: ${f.email.trim()}\nLaikinas slaptažodis: ${laikinas}\nPrisijungę pasikeiskite slaptažodį.`,
    })
    res.json({ pranesimas: 'Naujas naudotojas įrašytas į duomenų bazę, laikinas slaptažodis išsiųstas el. paštu' })
  },

  // PA „Redaguoti naudotoją“
  async redaguoti(req, res) {
    const id = Number(req.params.id)
    const f = req.body
    tikrintiForma(f, NAUDOTOJO_LAUKAI)
    const n = await Naudotojas.rastiPagalId(id)
    if (!n) throw new Klaida('Naudotojas nerastas', 404)
    const kitas = await Naudotojas.rastiPagalPasta(f.email.trim())
    if (kitas && kitas.id !== id) throw new Klaida('Naudotojas su tokiu el. paštu jau egzistuoja')
    const grupe = n.tipas === 'Mokinys' ? await AkademineGrupe.rastiPagalKoda(f.klase) : null
    if (n.tipas === 'Mokinys' && !grupe) throw new Klaida('Mokiniui privaloma nurodyti klasę')
    await transakcija(async (k) => {
      await Naudotojas.atnaujinti(id, { ...f, email: f.email.trim() }, k)
      if (grupe) await Mokinys.keistiGrupe(id, grupe.id, k)
    })
    res.json({ pranesimas: 'Naudotojo pakeitimai išsaugoti' })
  },

  // PA „Trinti naudotoją“ (vykdoma patvirtinus Patvirtinimo lange)
  async trinti(req, res) {
    const id = Number(req.params.id)
    if (id === req.naudotojas.id) throw new Klaida('Negalima ištrinti savęs')
    const n = await Naudotojas.rastiPagalId(id)
    if (!n) throw new Klaida('Naudotojas nerastas', 404)
    try {
      await transakcija(async (k) => {
        await Zinute.trintiNaudotojo(id, k)
        if (n.tipas === 'Mokinys') {
          for (const lentele of ['Pažymys', 'Lankomumas', 'SocialinėVeikla']) await uzklausa(`DELETE FROM "${lentele}" WHERE "fk_Mokinysid" = $1`, [id], k)
        }
        await ROLES[n.tipas].trinti(id, k)
        await Naudotojas.trinti(id, k)
      })
    } catch (e) {
      // 23503 – išorinio rakto pažeidimas: nuo naudotojo dar priklauso kiti įrašai
      if (e.code === '23503') throw new Klaida('Naudotojo ištrinti negalima, kol yra nuo jo priklausančių įrašų (pamokų, pažymių, klasių)', 409)
      throw e
    }
    res.json({ pranesimas: 'Naudotojas ištrintas iš duomenų bazės' })
  },
}
