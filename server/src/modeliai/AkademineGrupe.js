import { uzklausa, viena } from '../db.js'

export const AkademineGrupe = {
  visos: () => uzklausa(`SELECT "id", "kodas", "fk_Mokytojasid" AS "vadovasId" FROM "AkademinėGrupė" ORDER BY "kodas"`),
  rastiPagalKoda: (kodas, k) => viena(`SELECT "id", "kodas", "fk_Mokytojasid" AS "vadovasId" FROM "AkademinėGrupė" WHERE "kodas" = $1`, [kodas], k),
  sukurti: (kodas, metai, vadovasId, k) =>
    viena(`INSERT INTO "AkademinėGrupė" ("kodas", "akademiniaiMetai", "fk_Mokytojasid") VALUES ($1, $2, $3) RETURNING "id"`, [kodas, metai, vadovasId], k),
}
