import { uzklausa } from '../db.js'

export const Administratorius = {
  sukurti: (id, k) => uzklausa(`INSERT INTO "Administratorius" ("id") VALUES ($1)`, [id], k),
  trinti: (id, k) => uzklausa(`DELETE FROM "Administratorius" WHERE "id" = $1`, [id], k),
}
