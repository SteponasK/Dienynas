import jwt from 'jsonwebtoken'
import { config } from './config.js'
import { Naudotojas } from './modeliai/Naudotojas.js'

// Klaida, kurios tekstas rodomas naudotojui kaip klaidos pranešimas.
export class Klaida extends Error {
  constructor(tekstas, statusas = 400) {
    super(tekstas)
    this.statusas = statusas
  }
}

export const apvalkalas = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next)

// Formos patikra iš sekų diagramų: tuščia forma -> klaidos pranešimas.
export function tikrintiForma(forma, laukai) {
  const tusti = Object.entries(laukai).filter(([raktas]) => !String(forma?.[raktas] ?? '').trim())
  if (tusti.length) throw new Klaida(`Forma neužpildyta: ${tusti.map(([, pavadinimas]) => pavadinimas).join(', ')}`)
}

const SLAPUKAS = 'dienynas'
export const sukurtiSesija = (res, id) =>
  res.cookie(SLAPUKAS, jwt.sign({ id }, config.jwtPaslaptis, { expiresIn: '12h' }), { httpOnly: true, sameSite: 'lax' })
export const baigtiSesija = (res) => res.clearCookie(SLAPUKAS)

export const viesas = ({ maisa, ...n }) => n

export async function prisijunges(req, res, next) {
  try {
    const { id } = jwt.verify(req.cookies[SLAPUKAS] ?? '', config.jwtPaslaptis)
    const n = await Naudotojas.rastiPagalId(id)
    if (!n) throw new Error()
    req.naudotojas = viesas(n)
    next()
  } catch {
    next(new Klaida('Reikia prisijungti', 401))
  }
}

export const tik = (...tipai) => (req, res, next) =>
  tipai.includes(req.naudotojas.tipas) ? next() : next(new Klaida('Neturite teisių šiam veiksmui', 403))
