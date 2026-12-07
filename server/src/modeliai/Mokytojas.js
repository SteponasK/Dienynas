import { uzklausa, siandien } from '../db.js'

export const Mokytojas = {
  visi: () =>
    uzklausa(`SELECT n."id", n."vardas", n."pavardė" AS "pavarde" FROM "Mokytojas" m JOIN "Naudotojas" n ON n."id" = m."id" ORDER BY n."id"`),
  sukurti: (id, k) => uzklausa(`INSERT INTO "Mokytojas" ("įdarbinimoData", "id") VALUES ($2, $1)`, [id, siandien()], k),
  trinti: (id, k) => uzklausa(`DELETE FROM "Mokytojas" WHERE "id" = $1`, [id], k),
}
