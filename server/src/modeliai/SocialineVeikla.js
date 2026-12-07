import { uzklausa, viena, siandien } from '../db.js'
import { SocVeiklosStatusas } from './isvardijimai.js'

const SELECT = `
  SELECT sv."id", sv."pavadinimas", sv."veiklosData" AS "data", sv."valandos", sv."SocialActivityStatus" AS "statusas",
         sv."fk_Mokinysid" AS "mokinysId", sv."fk_Mokytojasid" AS "mokytojasId",
         n."vardas" AS "mokinioVardas", n."pavardė" AS "mokinioPavarde", ag."kodas" AS "klase"
  FROM "SocialinėVeikla" sv
  JOIN "Naudotojas" n ON n."id" = sv."fk_Mokinysid"
  JOIN "Mokinys" m ON m."id" = sv."fk_Mokinysid"
  JOIN "AkademinėGrupė" ag ON ag."id" = m."fk_AkademinėGrupėid"`

export const SocialineVeikla = {
  visos: () => uzklausa(`${SELECT} ORDER BY sv."veiklosData" DESC`),
  mokiniu: (ids) => uzklausa(`${SELECT} WHERE sv."fk_Mokinysid" = ANY($1::int[]) ORDER BY sv."veiklosData" DESC`, [ids]),
  mokytojo: (id) => uzklausa(`${SELECT} WHERE sv."fk_Mokytojasid" = $1 ORDER BY sv."veiklosData" DESC`, [id]),
  rastiPagalId: (id) => viena(`${SELECT} WHERE sv."id" = $1`, [id]),
  sukurti: (d) =>
    viena(
      `INSERT INTO "SocialinėVeikla" ("pavadinimas", "veiklosData", "valandos", "sukūrimoData", "SocialActivityStatus", "fk_Mokytojasid", "fk_Mokinysid")
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING "id"`,
      [d.pavadinimas, d.data, d.valandos, siandien(), SocVeiklosStatusas.LAUKIA, d.mokytojasId, d.mokinysId],
    ),
  // Pakeista veikla vėl laukia patvirtinimo.
  atnaujinti: (id, d) =>
    uzklausa(
      `UPDATE "SocialinėVeikla" SET "pavadinimas" = $2, "veiklosData" = $3, "valandos" = $4, "SocialActivityStatus" = $5, "patvirtinimoData" = NULL WHERE "id" = $1`,
      [id, d.pavadinimas, d.data, d.valandos, SocVeiklosStatusas.LAUKIA],
    ),
  keistiStatusa: (id, statusas) =>
    uzklausa(`UPDATE "SocialinėVeikla" SET "SocialActivityStatus" = $2, "patvirtinimoData" = $3 WHERE "id" = $1`, [
      id,
      statusas,
      statusas === SocVeiklosStatusas.PATVIRTINTA ? siandien() : null,
    ]),
  trinti: (id) => uzklausa(`DELETE FROM "SocialinėVeikla" WHERE "id" = $1`, [id]),
  // Kiekvieno mokinio patvirtintų valandų suma (priminimams).
  patvirtintosValandos: () =>
    uzklausa(
      `SELECT n."id", n."vardas", n."elektroninisPaštas" AS "email",
              coalesce(sum(sv."valandos") FILTER (WHERE sv."SocialActivityStatus" = $1), 0)::int AS "valandos"
       FROM "Mokinys" m JOIN "Naudotojas" n ON n."id" = m."id" LEFT JOIN "SocialinėVeikla" sv ON sv."fk_Mokinysid" = m."id"
       GROUP BY n."id", n."vardas", n."elektroninisPaštas"`,
      [SocVeiklosStatusas.PATVIRTINTA],
    ),
}
