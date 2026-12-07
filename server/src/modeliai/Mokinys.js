import { uzklausa, viena, siandien } from '../db.js'

const SELECT = `
  SELECT n."id", n."vardas", n."pavardė" AS "pavarde", n."elektroninisPaštas" AS "email", ag."kodas" AS "klase",
         m."fk_AkademinėGrupėid" AS "grupeId", ag."fk_Mokytojasid" AS "klasesVadovasId"
  FROM "Mokinys" m JOIN "Naudotojas" n ON n."id" = m."id" JOIN "AkademinėGrupė" ag ON ag."id" = m."fk_AkademinėGrupėid"`

export const Mokinys = {
  visi: () => uzklausa(`${SELECT} ORDER BY ag."kodas", n."pavardė"`),
  rastiPagalId: (id) => viena(`${SELECT} WHERE n."id" = $1`, [id]),
  sukurti: async (id, grupeId, k) => {
    const { kodas } = await viena(`SELECT coalesce(max("mokinioKodas"), 1000) + 1 AS "kodas" FROM "Mokinys"`, [], k)
    await uzklausa(
      `INSERT INTO "Mokinys" ("mokinioKodas", "priėmimoData", "id", "fk_AkademinėGrupėid") VALUES ($1, $2, $3, $4)`,
      [kodas, siandien(), id, grupeId],
      k,
    )
  },
  keistiGrupe: (id, grupeId, k) => uzklausa(`UPDATE "Mokinys" SET "fk_AkademinėGrupėid" = $2 WHERE "id" = $1`, [id, grupeId], k),
  trinti: async (id, k) => {
    await uzklausa(`DELETE FROM "MokinioGlobejas" WHERE "fk_Mokinysid" = $1`, [id], k)
    await uzklausa(`DELETE FROM "Mokinys" WHERE "id" = $1`, [id], k)
  },
}
