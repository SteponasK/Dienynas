import pg from 'pg'
import { config } from './config.js'

// date ir time stulpeliai grąžinami kaip tekstas (YYYY-MM-DD, HH:MM:SS), kad nekeistų laiko juostos.
pg.types.setTypeParser(1082, (v) => v)
pg.types.setTypeParser(1083, (v) => v)

export const pool = new pg.Pool({ connectionString: config.dbUrl })

export const uzklausa = (sql, params, klientas = pool) => klientas.query(sql, params).then((r) => r.rows)
export const viena = (sql, params, klientas = pool) => uzklausa(sql, params, klientas).then((r) => r[0] ?? null)

export async function transakcija(fn) {
  const klientas = await pool.connect()
  try {
    await klientas.query('BEGIN')
    const rezultatas = await fn(klientas)
    await klientas.query('COMMIT')
    return rezultatas
  } catch (e) {
    await klientas.query('ROLLBACK')
    throw e
  } finally {
    klientas.release()
  }
}

export const siandien = () => new Date().toISOString().slice(0, 10)
