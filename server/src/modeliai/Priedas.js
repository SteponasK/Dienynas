import { uzklausa, viena, siandien } from '../db.js'

export const Priedas = {
  namuDarbu: (namuDarbaiId) =>
    uzklausa(`SELECT "id", "failoPavadinimas" AS "pavadinimas", "failoTakas" AS "takas", "įkėlimoData" AS "data" FROM "Priedas" WHERE "fk_NamųDarbaiid" = $1 ORDER BY "id"`, [namuDarbaiId]),
  sukurti: (namuDarbaiId, pavadinimas, takas) =>
    viena(
      `INSERT INTO "Priedas" ("failoPavadinimas", "failoTakas", "įkėlimoData", "fk_NamųDarbaiid") VALUES ($1, $2, $3, $4) RETURNING "id"`,
      [pavadinimas, takas, siandien(), namuDarbaiId],
    ),
  trintiNamuDarbu: (namuDarbaiId, k) => uzklausa(`DELETE FROM "Priedas" WHERE "fk_NamųDarbaiid" = $1`, [namuDarbaiId], k),
}
