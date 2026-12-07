import { siustiLaiska } from './pastoServeris.js'
import { Globejas } from './modeliai/Globejas.js'
import { Mokinys } from './modeliai/Mokinys.js'
import { Pazymys } from './modeliai/Pazymys.js'
import { SocialineVeikla } from './modeliai/SocialineVeikla.js'
import { SOC_VALANDU_NORMA } from './modeliai/isvardijimai.js'

const mokinioAdresatai = async (mokinys) => [mokinys.email, ...(await Globejas.mokinioGlobejuPastai(mokinys.id))]

// Funkcija „Pranešti apie pažymius“: laiškas mokiniui ir jo globėjams.
export async function pranestiApiePazymi(mokinysId, dalykas, pazymys, data) {
  const mokinys = await Mokinys.rastiPagalId(mokinysId)
  for (const kam of await mokinioAdresatai(mokinys)) {
    await siustiLaiska({ kam, tema: `Naujas pažymys: ${dalykas}`, tekstas: `${mokinys.vardas} ${mokinys.pavarde} gavo ${dalyko(dalykas)} pažymį ${pazymys} (${data}).` })
  }
}
const dalyko = (d) => `dalyko „${d}“`

// Šios savaitės pažymių suvestinė kiekvienam mokiniui ir jo globėjams. Grąžina išsiųstų laiškų skaičių.
export async function siustiSavaitesPazymius() {
  const pagalMokini = new Map()
  for (const p of await Pazymys.savaitesPazymiai()) {
    if (!pagalMokini.has(p.mokinysId)) pagalMokini.set(p.mokinysId, [])
    pagalMokini.get(p.mokinysId).push(`${p.dalykas}: ${p.pazymys} (${p.data})`)
  }
  let issiusta = 0
  for (const [mokinysId, eilutes] of pagalMokini) {
    const mokinys = await Mokinys.rastiPagalId(mokinysId)
    for (const kam of await mokinioAdresatai(mokinys)) {
      if (await siustiLaiska({ kam, tema: 'Šios savaitės pažymiai', tekstas: `${mokinys.vardas} ${mokinys.pavarde} šią savaitę gavo pažymius:\n${eilutes.join('\n')}` })) issiusta++
    }
  }
  return issiusta
}

// Funkcija „Soc. veiklos priminimų siuntimas“: primenama mokiniams, nesurinkusiems privalomos valandų normos.
export async function siustiSocVeiklosPriminimus() {
  let issiusta = 0
  for (const m of await SocialineVeikla.patvirtintosValandos()) {
    if (m.valandos >= SOC_VALANDU_NORMA) continue
    for (const kam of [m.email, ...(await Globejas.mokinioGlobejuPastai(m.id))]) {
      const tekstas = `${m.vardas} turi ${m.valandos} iš ${SOC_VALANDU_NORMA} privalomų socialinės veiklos valandų. Trūksta ${SOC_VALANDU_NORMA - m.valandos} val.`
      if (await siustiLaiska({ kam, tema: 'Priminimas apie socialinę veiklą', tekstas })) issiusta++
    }
  }
  return issiusta
}
