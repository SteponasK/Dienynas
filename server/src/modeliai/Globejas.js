import { uzklausa } from '../db.js'

// Lentelės "Globėjas" ir "MokinioGlobejas" (daug-su-daug ryšys tarp mokinių ir globėjų).
export const Globejas = {
  sukurti: (id, k) => uzklausa(`INSERT INTO "Globėjas" ("id") VALUES ($1)`, [id], k),
  trinti: async (id, k) => {
    await uzklausa(`DELETE FROM "MokinioGlobejas" WHERE "fk_Globėjasid" = $1`, [id], k)
    await uzklausa(`DELETE FROM "Globėjas" WHERE "id" = $1`, [id], k)
  },
  priskirtiMokini: (globejasId, mokinysId, k) =>
    uzklausa(`INSERT INTO "MokinioGlobejas" ("fk_Mokinysid", "fk_Globėjasid") VALUES ($2, $1)`, [globejasId, mokinysId], k),
  vaikuIds: (globejasId) =>
    uzklausa(`SELECT "fk_Mokinysid" AS "id" FROM "MokinioGlobejas" WHERE "fk_Globėjasid" = $1`, [globejasId]).then((r) => r.map((x) => x.id)),
  mokinioGlobejuPastai: (mokinysId) =>
    uzklausa(
      `SELECT n."elektroninisPaštas" AS "email" FROM "MokinioGlobejas" mg JOIN "Naudotojas" n ON n."id" = mg."fk_Globėjasid" WHERE mg."fk_Mokinysid" = $1`,
      [mokinysId],
    ).then((r) => r.map((x) => x.email)),
}
