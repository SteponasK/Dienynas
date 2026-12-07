import { uzklausa, viena, siandien } from '../db.js'

// Naudotojo tipas nustatomas pagal tai, kurioje rolės lentelėje yra jo id.
const SELECT = `
  SELECT n."id", n."vardas", n."pavardė" AS "pavarde", n."slapyvardis", n."elektroninisPaštas" AS "email",
         n."telefonoNumeris" AS "telefonas", n."gimimoData", n."slaptažodžioMaiša" AS "maisa",
         CASE WHEN a."id" IS NOT NULL THEN 'Administratorius' WHEN mt."id" IS NOT NULL THEN 'Mokytojas'
              WHEN mk."id" IS NOT NULL THEN 'Mokinys' WHEN g."id" IS NOT NULL THEN 'Globėjas' END AS "tipas",
         ag."kodas" AS "klase"
  FROM "Naudotojas" n
  LEFT JOIN "Administratorius" a ON a."id" = n."id"
  LEFT JOIN "Mokytojas" mt ON mt."id" = n."id"
  LEFT JOIN "Mokinys" mk ON mk."id" = n."id"
  LEFT JOIN "Globėjas" g ON g."id" = n."id"
  LEFT JOIN "AkademinėGrupė" ag ON ag."id" = mk."fk_AkademinėGrupėid"`

export const Naudotojas = {
  visi: () => uzklausa(`${SELECT} ORDER BY n."pavardė", n."vardas"`),
  rastiPagalId: (id, k) => viena(`${SELECT} WHERE n."id" = $1`, [id], k),
  rastiPagalPasta: (email, k) => viena(`${SELECT} WHERE lower(n."elektroninisPaštas") = lower($1)`, [email], k),
  rastiPagalSlapyvardi: (slapyvardis, k) => viena(`${SELECT} WHERE n."slapyvardis" = $1`, [slapyvardis], k),

  sukurti: (d, k) =>
    viena(
      `INSERT INTO "Naudotojas" ("vardas", "pavardė", "slapyvardis", "slaptažodžioMaiša", "elektroninisPaštas",
         "telefonoNumeris", "gimimoData", "atnaujinimoData", "sukūrimoData", "paskutinioPrisijungimoData")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8, $8) RETURNING "id"`,
      [d.vardas, d.pavarde, d.slapyvardis, d.maisa, d.email, d.telefonas, d.gimimoData, siandien()],
      k,
    ),
  atnaujinti: (id, d, k) =>
    uzklausa(
      `UPDATE "Naudotojas" SET "vardas" = $2, "pavardė" = $3, "elektroninisPaštas" = $4, "telefonoNumeris" = $5,
         "gimimoData" = $6, "atnaujinimoData" = $7 WHERE "id" = $1`,
      [id, d.vardas, d.pavarde, d.email, d.telefonas, d.gimimoData, siandien()],
      k,
    ),
  keistiSlaptazodi: (id, maisa) =>
    uzklausa(`UPDATE "Naudotojas" SET "slaptažodžioMaiša" = $2, "atnaujinimoData" = $3 WHERE "id" = $1`, [id, maisa, siandien()]),
  pazymetiPrisijungima: (id) =>
    uzklausa(`UPDATE "Naudotojas" SET "paskutinioPrisijungimoData" = $2 WHERE "id" = $1`, [id, siandien()]),
  trinti: (id, k) => uzklausa(`DELETE FROM "Naudotojas" WHERE "id" = $1`, [id], k),
  kiekis: () => viena(`SELECT count(*)::int AS "n" FROM "Naudotojas"`).then((r) => r.n),
}
