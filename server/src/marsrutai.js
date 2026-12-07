import { Router } from 'express'
import { apvalkalas, prisijunges, tik } from './pagalba.js'
import { NaudotojuValdiklis as N } from './posistemes/naudotoju/NaudotojuValdiklis.js'
import { PastoValdiklis as P } from './posistemes/naudotoju/PastoValdiklis.js'
import { TvarkarascioValdiklis as T } from './posistemes/naudotoju/TvarkarascioValdiklis.js'
import { SocVeiklosValdiklis as S } from './posistemes/mokiniu/SocVeiklosValdiklis.js'
import { NamuDarbuValdiklis as ND } from './posistemes/mokytoju/NamuDarbuValdiklis.js'
import { PazymiuValdiklis as PZ } from './posistemes/mokytoju/PazymiuValdiklis.js'
import { PamokosValdiklis as PM } from './posistemes/sistemosValdymo/PamokosValdiklis.js'

const r = Router()
const admin = tik('Administratorius')
const mokytojas = tik('Mokytojas')
const mokinys = tik('Mokinys')
const kelias = (metodas, url, ...grandine) => r[metodas](url, ...grandine.slice(0, -1), apvalkalas(grandine.at(-1)))

// Vieši (neprisijungusiam naudotojui)
kelias('get', '/konstantos', N.konstantos)
kelias('post', '/prisijungimas', N.prisijungti)
kelias('post', '/atsijungimas', N.atsijungti)
kelias('post', '/slaptazodis/nuoroda', N.siustiSlaptazodzioNuoroda)
kelias('post', '/slaptazodis/naujas', N.nustatytiSlaptazodi)

r.use(prisijunges)

// Naudotojų posistemė
kelias('get', '/as', N.as)
kelias('get', '/pagrindinis', N.pagrindinis)
kelias('get', '/zinutes', P.sarasas)
kelias('post', '/zinutes', P.siusti)
kelias('get', '/tvarkarastis', T.perziureti)
kelias('get', '/pazymiai', PZ.perziureti)
kelias('get', '/namu-darbai', ND.perziureti)
kelias('get', '/soc-veiklos', S.perziureti)

// Mokinių posistemė
kelias('get', '/soc-veiklos/:id', S.viena)
kelias('post', '/soc-veiklos', mokinys, S.kurti)
kelias('put', '/soc-veiklos/:id', mokinys, S.redaguoti)
kelias('delete', '/soc-veiklos/:id', mokinys, S.trinti)

// Mokytojų posistemė
kelias('post', '/soc-veiklos/:id/statusas', mokytojas, S.keistiStatusa)
kelias('get', '/pazymiu-forma', mokytojas, PZ.formosDuomenys)
kelias('get', '/pazymiai/:id', mokytojas, PZ.vienas)
kelias('post', '/pazymiai', mokytojas, PZ.kurti)
kelias('put', '/pazymiai/:id', mokytojas, PZ.redaguoti)
kelias('delete', '/pazymiai/:id', mokytojas, PZ.trinti)
kelias('get', '/namu-darbu-forma', mokytojas, ND.formosDuomenys)
kelias('get', '/namu-darbai/:id', mokytojas, ND.vienas)
kelias('post', '/namu-darbai', mokytojas, ND.kurti)
kelias('put', '/namu-darbai/:id', mokytojas, ND.redaguoti)
kelias('delete', '/namu-darbai/:id', mokytojas, ND.trinti)
kelias('post', '/namu-darbai/:id/priedai', mokytojas, ND.pridetiPrieda)
kelias('post', '/namu-darbai/:id/plagiatas', mokytojas, ND.tikrintiPlagiata)

// Sistemos valdymo posistemė
kelias('get', '/naudotojai', admin, N.sarasas)
kelias('get', '/naudotojai/:id', admin, N.vienas)
kelias('post', '/naudotojai', admin, N.registruoti)
kelias('put', '/naudotojai/:id', admin, N.redaguoti)
kelias('delete', '/naudotojai/:id', admin, N.trinti)
kelias('get', '/mokiniai', admin, N.mokiniai)
kelias('get', '/mokytojai', admin, N.mokytojai)
kelias('get', '/pamokos/:id', admin, T.pamoka)
kelias('post', '/pamokos', admin, PM.kurti)
kelias('put', '/pamokos/:id', admin, PM.redaguoti)
kelias('delete', '/pamokos/:id', admin, PM.trinti)
kelias('post', '/tvarkarastis/generuoti', admin, PM.generuoti)
kelias('post', '/pranesimai/pazymiai', admin, P.pranestiApiePazymius)
kelias('post', '/pranesimai/soc-veikla', admin, P.siustiSocPriminimus)

export default r
